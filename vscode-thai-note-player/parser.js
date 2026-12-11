// =====================================================
// ตัวแยกโน้ตดนตรีไทย (รูปแบบเดียวกับ scripts/thm.js)
//   1-7 = ด ร ม ฟ ซ ล ท , 8 = ดํ (1*) , 9 = รํ (2*)
//   *  = เสียงสูง (คูณ octave)   .  = เสียงต่ำ
//   -  = ลากเสียง/เว้น 1 ช่อง
//   [66] = โน้ตตัวเล็ก (สะบัด) เล่นเร็วก่อนโน้ตถัดไป
//   /3 /(12) /+ \+ \๑ $ f + = o t v ^ { } q  = เครื่องหมายประกอบ (ข้าม)
//   บรรทัดที่ขึ้นต้นด้วย ( เช่น (ชื่อเพลง) ([ท่อน]) และ // , next = ข้าม
// แต่ละกลุ่มที่คั่นด้วยช่องว่าง = 1 ห้อง (เวลาเท่ากัน แบ่งตามจำนวนช่องในห้อง)
// =====================================================

const THAI_NOTE = { 'ด': 1, 'ร': 2, 'ม': 3, 'ฟ': 4, 'ซ': 5, 'ล': 6, 'ท': 7 };
const THAI_DIGIT = '๐๑๒๓๔๕๖๗๘๙';

/**
 * @param {string} text  ข้อความโน้ต
 * @param {number} baseOffset  offset ของข้อความในเอกสาร (ใช้ไฮไลต์)
 * @returns {Array<Array<{kind:'note'|'hold'|'grace', degree?:number, octave?:number, start:number, end:number}>>}
 *          รายการห้อง แต่ละห้องคือรายการช่อง
 */
function parseBars(text, baseOffset = 0) {
  const bars = [];
  const lineRe = /[^\n]*\n?/g;
  let m;
  while ((m = lineRe.exec(text)) && m[0].length) {
    const lineStart = m.index;
    let line = m[0].replace(/\r?\n$/, '');
    // ตัดแท็ก HTML ออกโดยแทนด้วยช่องว่าง (คง offset ไว้)
    line = line.replace(/<!--|-->|<[^>]*>/g, s => ' '.repeat(s.length));
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('(') || trimmed.startsWith('//') || trimmed === 'next') continue;
    // บรรทัดที่มีอักษรไทยอื่นนอกจากตัวโน้ต = ข้อความ ไม่ใช่โน้ตไทย
    const thaiLetters = !/[฀-๿]/.test(line.replace(/[ดรมฟซลทํฺ๐-๙]/g, ''));

    const groupRe = /\S+/g;
    let g;
    while ((g = groupRe.exec(line))) {
      const slots = parseGroup(g[0], baseOffset + lineStart + g.index, thaiLetters);
      if (slots.some(s => s.kind !== 'grace')) bars.push(slots);
    }
  }
  return bars;
}

function parseGroup(s, off, thaiLetters) {
  const slots = [];
  let grace = false;
  let i = 0;
  const last = () => slots[slots.length - 1];

  while (i < s.length) {
    const c = s[i];
    let degree = 0, octave = 0;

    if (c >= '1' && c <= '9') {
      degree = +c;
      if (degree === 8) { degree = 1; octave = 1; }
      if (degree === 9) { degree = 2; octave = 1; }
    } else if (thaiLetters && THAI_NOTE[c]) {
      degree = THAI_NOTE[c];
    }

    if (degree) {
      const start = i++;
      // เครื่องหมายเสียงสูง/ต่ำต่อท้าย
      while (i < s.length && '*.ํฺ'.includes(s[i])) {
        octave += (s[i] === '*' || s[i] === 'ํ') ? 1 : -1;
        i++;
      }
      slots.push({ kind: grace ? 'grace' : 'note', degree, octave, start: off + start, end: off + i });
      continue;
    }

    if (c === '-') {
      slots.push({ kind: 'hold', start: off + i, end: off + i + 1 });
      i++;
    } else if (c === '[') { grace = true; i++; }
    else if (c === ']') { grace = false; i++; }
    else if (c === '/' || c === '\\') {
      // เลขนิ้ว/สายประกอบ: /3 /(12) /+ /iii \+ \๑ \0
      i++;
      if (s[i] === '(') { const close = s.indexOf(')', i); i = close < 0 ? s.length : close + 1; }
      else if (s[i] === 'i') { while (s[i] === 'i') i++; }
      else if (i < s.length && (/[0-9+estf]/.test(s[i]) || THAI_DIGIT.includes(s[i]) || 'ชกน'.includes(s[i]))) i++;
    } else {
      // + = o t v ^ { } q $ f % และอักขระอื่น ๆ: ข้าม
      if (thaiLetters && c === 'ํ' && last() && last().kind !== 'hold') { last().octave++; last().end = off + i + 1; }
      i++;
    }
  }
  return slots;
}

/**
 * แปลงเป็นลำดับเหตุการณ์ที่มีเวลา
 * @param bars ผลจาก parseBars
 * @param {{secondsPerBar:number, graceSeconds:number}} opt
 */
function toEvents(bars, opt) {
  const events = [];
  let t = 0;
  for (const bar of bars) {
    const main = bar.filter(s => s.kind !== 'grace');
    const slotDur = opt.secondsPerBar / main.length;
    let pendingGrace = [];
    for (const s of bar) {
      if (s.kind === 'grace') { pendingGrace.push(s); continue; }
      if (pendingGrace.length) {
        // โน้ตสะบัด: เล่นก่อนจังหวะของโน้ตหลัก
        const g = Math.min(opt.graceSeconds, slotDur / (pendingGrace.length + 1));
        pendingGrace.forEach((gs, k) => {
          events.push({ t: Math.max(0, t - g * (pendingGrace.length - k)), dur: g, degree: gs.degree, octave: gs.octave, start: gs.start, end: gs.end, grace: true });
        });
        pendingGrace = [];
      }
      if (s.kind === 'note') {
        events.push({ t, dur: slotDur, degree: s.degree, octave: s.octave, start: s.start, end: s.end });
      } else {
        // ลากเสียงโน้ตก่อนหน้า
        const prev = events[events.length - 1];
        if (prev && !prev.grace && Math.abs(prev.t + prev.dur - t) < 1e-6) prev.dur += slotDur;
      }
      t += slotDur;
    }
  }
  events.sort((a, b) => a.t - b.t);
  return { events, total: t };
}

module.exports = { parseBars, toEvents };
