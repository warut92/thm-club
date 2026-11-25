/*
 * สร้าง Story แบบ Instagram — ชมรมดนตรีไทย ชสว.
 * ทำงานในเบราว์เซอร์ทั้งหมด (ไม่ต้องมี server)
 * ผืนงานจริงขนาด 1080 x 1920 วาดด้วย Canvas 2D
 */
'use strict';
(() => {

// ===========================================================================
// ค่าคงที่
// ===========================================================================
const W = 1080, H = 1920;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cv = $('#cv');
const ctx = cv.getContext('2d');
const mctx = document.createElement('canvas').getContext('2d'); // ใช้วัดขนาดข้อความ

const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const UIF = (w, s) => `${w} ${s}px "Kanit", ${EMOJI_FONT}`;

const FONTS = [
  { id: 'Kanit', w: 600 }, { id: 'Prompt', w: 700 }, { id: 'Sarabun', w: 700 },
  { id: 'Mitr', w: 500 }, { id: 'Bai Jamjuree', w: 600 }, { id: 'Itim', w: 400 },
  { id: 'Sriracha', w: 400 }, { id: 'Mali', w: 600 }, { id: 'Chonburi', w: 400 },
  { id: 'Pattaya', w: 400 }, { id: 'Charm', w: 700 }, { id: 'Noto Serif Thai', w: 700 },
];
const fontOf = id => FONTS.find(f => f.id === id) || FONTS[0];

const COLORS = ['#ffffff', '#000000', '#3897f0', '#70c050', '#fdcb5c', '#fd8d32', '#ed4956', '#d10869',
  '#a307ba', '#262626', '#8e8e8e', '#c7c7c7', '#ffd5e5', '#c9f0ff', '#d4a017', '#7b1e1e', '#1f6f43', '#5b3a1a'];
const GRADIENTS = [
  ['#feda75', '#d62976'], ['#4f5bd5', '#962fbf'], ['#fa7e1e', '#d62976'], ['#00c6ff', '#0072ff'],
  ['#11998e', '#38ef7d'], ['#f7971e', '#ffd200'], ['#ee0979', '#ff6a00'], ['#141e30', '#243b55'],
  ['#8e2de2', '#4a00e0'], ['#ffecd2', '#fcb69f'], ['#a1c4fd', '#c2e9fb'], ['#232526', '#414345'],
  ['#7b1e1e', '#d4a017'], ['#0f2027', '#2c5364'], ['#ff9a9e', '#fecfef'], ['#43cea2', '#185a9d'],
];
const IG = ['#feda75', '#fa7e1e', '#d62976', '#962fbf', '#4f5bd5'];

const TH_M = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const TH_MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const TH_D = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

const EMOJI = {
  'ยอดนิยม': '😀 😂 🥰 😍 😎 🤩 🥳 😭 😅 😊 🙏 👍 👏 🙌 💪 🔥 ✨ 💯 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💖 💕',
  'ดนตรี': '🎵 🎶 🎼 🎹 🥁 🪘 🎷 🎺 🎸 🪕 🎻 🪇 🪈 🎤 🎧 📯 🔔 🎙️ 📻 🎚️ 🎛️',
  'หน้าตา': '😃 😄 😁 😆 🤣 🙂 😉 😇 🤗 🤭 🤫 🤔 😐 😴 😮 😲 🥺 😢 😤 😡 🤯 😱 🤠 🥸 🤓 😈 👻 💀 🤖 👽',
  'มือ': '👋 🤚 ✋ 🖐️ 👌 🤌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👊 ✊ 🤛 🤜 🫶 🤝 ✍️ 💅',
  'ไทย': '🇹🇭 🐘 🛕 🪷 🥭 🍚 🌶️ 🍜 🛺 🏯 🎎 🪭 🏮 🙏',
  'ธรรมชาติ': '🌸 🌼 🌻 🌺 🌷 🌹 🍀 🌿 🌳 🌴 🌈 ☀️ 🌙 ⭐ 🌟 ⚡ ☁️ 🌧️ ❄️ 🌊 🐶 🐱 🐰 🐻 🐼 🐨 🐯 🦁 🐸 🐧 🦋 🐝',
  'อาหาร': '🍎 🍓 🍉 🍌 🍇 🍑 🍍 🥥 🍕 🍔 🍟 🌭 🍿 🍩 🍪 🎂 🍰 🧁 🍫 🍬 🍭 🧋 ☕ 🍵 🥤 🍦',
  'กิจกรรม': '🎉 🎊 🎈 🎁 🏆 🥇 🥈 🥉 🏅 🎯 🎮 🎨 🎭 🎬 📸 📚 ✏️ 📝 📌 📍 📅 ⏰ ⏳ 💡 🚀 ✈️ 🏫 🎓',
  'สัญลักษณ์': '✅ ❌ ⭕ ❗ ❓ ‼️ ⁉️ 💬 💭 🔆 ➡️ ⬅️ ⬆️ ⬇️ ↗️ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🔺 🔻 ♥️ ⭐',
};

const PRESETS = {
  normal: { name: 'ปกติ' },
  bw: { name: 'ขาวดำ', sat: -100, c: 10 },
  vintage: { name: 'วินเทจ', sepia: .45, c: -10, sat: -20, b: 5 },
  warm: { name: 'อบอุ่น', t: 35, sat: 10 },
  cool: { name: 'เย็น', t: -35, sat: 5 },
  vivid: { name: 'สดใส', sat: 40, c: 12 },
  drama: { name: 'ดราม่า', c: 35, sat: -20, b: -6 },
  fade: { name: 'ซีดจาง', c: -25, b: 10, sat: -25 },
};

// จำนวนสไตล์ที่กดสลับได้ของแต่ละชนิด
const STYLE_COUNT = { text: 4, location: 4, mention: 4, hashtag: 4, link: 4, datetime: 4, poll: 2, question: 4, countdown: 3, image: 5 };
const TYPE_NAME = {
  text: 'ข้อความ', emoji: 'อีโมจิ', location: 'ตำแหน่ง', mention: 'กล่าวถึง', hashtag: 'แฮชแท็ก', link: 'ลิงก์',
  datetime: 'วันที่/เวลา', poll: 'โพล', question: 'คำถาม', countdown: 'นับถอยหลัง', image: 'รูปภาพ',
};

const ICONS = {
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>',
  layers: '<path d="m12 2-10 5 10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  layout: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9L9.6 3.9A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/>',
  send: '<path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  pipette: '<path d="m2 22 1-1h3l9-9M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>',
  flip: '<path d="M3 2v6h6M21 12A9 9 0 0 0 6 5.3L3 8M21 22v-6h-6M3 12a9 9 0 0 0 15 6.7l3-2.7"/>',
  alignleft: '<path d="M3 6h18M3 12h12M3 18h16"/>',
  aligncenter: '<path d="M3 6h18M6 12h12M4 18h16"/>',
  alignright: '<path d="M3 6h18M9 12h12M5 18h16"/>',
  front: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  back: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 11c0-5-4.5-9-10-9Z"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  brush: '<path d="m9.1 11.9 8-8.1a2.8 2.8 0 1 1 4.1 4L13.1 16"/><path d="M7.1 14.9c-1.7 0-3 1.4-3 3 0 1.4-2.5 1.6-2 2.1 1.1 1.1 2.5 2 4 2 2.2 0 4-1.8 4-4a3 3 0 0 0-3-3.1Z"/>',
  highlighter: '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
  eraser: '<path d="m7 21-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21M22 21H7M5 11l9 9"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;

// ===========================================================================
// ฟังก์ชันช่วย
// ===========================================================================
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const pad2 = n => String(n).padStart(2, '0');
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const isTyping = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName);

function hexRgb(h) {
  h = String(h).replace('#', '');
  if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const n = parseInt(h, 16) || 0;
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
const rgbHex = (r, g, b) => '#' + [r, g, b].map(v => pad2(v.toString(16))).join('');
const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
const lum = h => { const [r, g, b] = hexRgb(h); return 0.299 * r + 0.587 * g + 0.114 * b; };
const contrast = h => lum(h) > 165 ? '#111111' : '#ffffff';

function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function igGrad(c, x0, y0, x1, y1, stops = IG) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
function shadow(c, blur = 24, y = 6, a = .22) {
  c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur; c.shadowOffsetY = y;
}
function noShadow(c) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; }

const segmenter = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
// ตัดบรรทัดอัตโนมัติ (รองรับภาษาไทยที่ไม่มีเว้นวรรคด้วย Intl.Segmenter)
function wrap(c, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = segmenter ? [...segmenter.segment(para)].map(s => s.segment) : Array.from(para);
    let line = '';
    for (const w of words) {
      const t = line + w;
      if (line && c.measureText(t).width > maxW) {
        out.push(line.trimEnd());
        line = w.trimStart();
        // คำเดียวยาวเกินบรรทัด → ตัดทีละตัวอักษร
        while (c.measureText(line).width > maxW && line.length > 1) {
          let i = line.length - 1;
          while (i > 1 && c.measureText(line.slice(0, i)).width > maxW) i--;
          out.push(line.slice(0, i)); line = line.slice(i);
        }
      } else line = t;
    }
    out.push(line);
  }
  return out;
}
function fit(c, text, maxW) {
  if (c.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && c.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}
function toLocalInput(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
const fromLocalInput = v => { const t = new Date(v).getTime(); return isNaN(t) ? Date.now() : t; };
function dayAt(addDays, h, m) { const d = new Date(); d.setDate(d.getDate() + addDays); d.setHours(h, m, 0, 0); return d.getTime(); }
const thaiDate = d => `${d.getDate()} ${TH_M[d.getMonth()]} ${d.getFullYear() + 543}`;
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`; };

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
const canvasBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

let toastT;
function toast(msg, ms = 2400) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}
function busy(msg) {
  const b = $('#busy');
  if (msg == null) { b.hidden = true; return; }
  b.hidden = false; $('p', b).textContent = msg;
}
function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// ===========================================================================
// IndexedDB (ฉบับร่าง + สติกเกอร์ของฉัน)
// ===========================================================================
const idb = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('thm-story', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('drafts', { keyPath: 'id' });
      r.result.createObjectStore('stickers', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      const req = fn(t.objectStore(store));
      t.oncomplete = () => res(req && req.result);
      t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  };
  return {
    put: (s, v) => tx(s, 'readwrite', o => o.put(v)),
    get: (s, k) => tx(s, 'readonly', o => o.get(k)),
    all: s => tx(s, 'readonly', o => o.getAll()),
    del: (s, k) => tx(s, 'readwrite', o => o.delete(k)),
  };
})();

// ===========================================================================
// Assets (รูป / วิดีโอ)
// ===========================================================================
const assets = {};

function avgColor(img, y0, y1) {
  const c = makeCanvas(8, 8), x = c.getContext('2d');
  x.drawImage(img, 0, y0 * (img.naturalHeight || img.height), img.naturalWidth || img.width,
    Math.max(1, (y1 - y0) * (img.naturalHeight || img.height)), 0, 0, 8, 8);
  const d = x.getImageData(0, 0, 8, 8).data;
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4;
  return rgbHex(Math.round(r / n * .8), Math.round(g / n * .8), Math.round(b / n * .8));
}

async function registerImage(src, id = uid()) {
  if (assets[id]) return id;
  const el = await loadImg(src);
  assets[id] = { kind: 'image', src, el, w: el.naturalWidth, h: el.naturalHeight, top: avgColor(el, 0, .15), bottom: avgColor(el, .85, 1) };
  return id;
}
async function imageFromBlob(blob, { maxSide = 2400, png } = {}) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImg(url);
    const s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const c = makeCanvas(Math.round(img.naturalWidth * s), Math.round(img.naturalHeight * s));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const usePng = png ?? /png|webp|gif|svg/.test(blob.type);
    return c.toDataURL(usePng ? 'image/png' : 'image/jpeg', .92);
  } finally { URL.revokeObjectURL(url); }
}
async function registerVideo(blob, id = uid(), duration) {
  if (assets[id]) return id;
  const url = URL.createObjectURL(blob);
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
  v.src = url;
  await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('video')); });
  const d = isFinite(v.duration) ? v.duration : duration;
  assets[id] = { kind: 'video', blob, url, el: v, w: v.videoWidth, h: v.videoHeight, duration: d, top: '#111', bottom: '#111' };
  return id;
}

// ===========================================================================
// สถานะ + ประวัติ (undo / redo)
// ===========================================================================
const defaultFilter = () => ({ preset: 'normal', b: 0, c: 0, s: 0, t: 0 });
const defaultBg = () => ({ type: 'gradient', color: '#262626', grad: ['#4f5bd5', '#962fbf'], assetId: null, x: W / 2, y: H / 2, scale: 1, rot: 0, filter: defaultFilter() });
const blankState = () => ({ bg: defaultBg(), elements: [], strokes: [] });

let state = blankState();
let selected = null;
let mode = 'main';
let hist = [], hi = -1;
let currentDraftId = null;

const serialize = (st = state) => JSON.stringify(st);
const isMediaBg = () => state.bg.type === 'image' || state.bg.type === 'video';
const hasContent = () => state.elements.length > 0 || state.strokes.length > 0 || isMediaBg();

function commit() {
  const s = serialize();
  if (hist[hi] === s) return;
  hist = hist.slice(0, hi + 1);
  hist.push(s);
  if (hist.length > 80) hist.shift();
  hi = hist.length - 1;
  afterChange();
  scheduleAutosave();
}
function restore(s) {
  const selId = selected?.id;
  state = JSON.parse(s);
  selected = state.elements.find(e => e.id === selId) || null;
  drawDirty = true;
  syncVideos();
  afterChange();
}
function undo() { if (hi > 0) { hi--; restore(hist[hi]); scheduleAutosave(); } }
function redo() { if (hi < hist.length - 1) { hi++; restore(hist[hi]); scheduleAutosave(); } }
function resetHistory() { hist = []; hi = -1; commit(); }
function afterChange() {
  $('#btnUndo').disabled = hi <= 0;
  $('#btnRedo').disabled = hi >= hist.length - 1;
  $('#dUndo').disabled = hi <= 0;
  $('#emptyHint').hidden = hasContent() || mode !== 'main' || state.bg.type !== 'gradient' || JSON.stringify(state.bg.grad) !== JSON.stringify(defaultBg().grad);
  updateCtxBar();
  requestRender();
}
// เล่นเฉพาะวิดีโอที่เป็นพื้นหลังอยู่
function syncVideos() {
  for (const [id, a] of Object.entries(assets)) {
    if (a.kind !== 'video') continue;
    if (state.bg.type === 'video' && state.bg.assetId === id) a.el.play().catch(() => {});
    else a.el.pause();
  }
}

// ===========================================================================
// ฟิลเตอร์
// ===========================================================================
function filterParams(f) {
  const p = PRESETS[f.preset] || {};
  return { b: (p.b || 0) + f.b, c: (p.c || 0) + f.c, sat: (p.sat || 0) + f.s, t: (p.t || 0) + f.t, sepia: p.sepia || 0 };
}
const isIdentity = p => !p.b && !p.c && !p.sat && !p.t && !p.sepia;
function applyPixels(d, p) {
  const bm = 1 + p.b / 100, cm = 1 + p.c / 100, sm = Math.max(0, 1 + p.sat / 100), tw = p.t * .5, sp = p.sepia;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] * bm, g = d[i + 1] * bm, b = d[i + 2] * bm;
    r = (r - 128) * cm + 128; g = (g - 128) * cm + 128; b = (b - 128) * cm + 128;
    const l = .299 * r + .587 * g + .114 * b;
    r = l + (r - l) * sm; g = l + (g - l) * sm; b = l + (b - l) * sm;
    if (sp) {
      const sr = .393 * r + .769 * g + .189 * b, sg = .349 * r + .686 * g + .168 * b, sb = .272 * r + .534 * g + .131 * b;
      r += (sr - r) * sp; g += (sg - g) * sp; b += (sb - b) * sp;
    }
    d[i] = r + tw; d[i + 1] = g + tw * .15; d[i + 2] = b - tw;
  }
}
function cssFilter(p) {
  return `brightness(${1 + p.b / 100}) contrast(${1 + p.c / 100}) saturate(${Math.max(0, 1 + p.sat / 100)}) sepia(${clamp(p.sepia + Math.max(0, p.t) / 160, 0, 1)}) hue-rotate(${p.t < 0 ? p.t * .3 : 0}deg)`;
}
const filtCache = { key: null, canvas: null };
function bgSource(st) {
  const a = assets[st.bg.assetId];
  if (!a) return null;
  if (a.kind === 'video') return a.el;
  const p = filterParams(st.bg.filter);
  if (isIdentity(p)) return a.el;
  const key = st.bg.assetId + JSON.stringify(p);
  if (filtCache.key !== key) {
    const c = makeCanvas(a.w, a.h), x = c.getContext('2d');
    x.drawImage(a.el, 0, 0);
    const id = x.getImageData(0, 0, a.w, a.h);
    applyPixels(id.data, p);
    x.putImageData(id, 0, 0);
    filtCache.key = key; filtCache.canvas = c;
  }
  return filtCache.canvas;
}

// ===========================================================================
// ชนิดขององค์ประกอบ: measure() คืนขนาด, draw() วาดโดยมีจุดศูนย์กลางที่ (0,0)
// ===========================================================================
function pillMeasure(c, text, size = 64) {
  c.font = UIF(600, size);
  const tw = c.measureText(text).width;
  return { w: tw + size * 1.1, h: size * 1.75, size, font: c.font, text };
}
function pillDraw(c, m, style) {
  const s = style % 5;
  const g = igGrad(c, -m.w / 2, 0, m.w / 2, 0);
  const bg = [ '#ffffff', g, 'rgba(255,255,255,.25)', '#111111', '#ffffff' ][s];
  const fg = [ g, '#ffffff', '#ffffff', '#ffffff', '#111111' ][s];
  c.save();
  if (s !== 2) shadow(c);
  c.fillStyle = bg; c.beginPath(); rr(c, -m.w / 2, -m.h / 2, m.w, m.h, m.size * .4); c.fill();
  noShadow(c);
  if (s === 2) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); }
  c.restore();
  c.font = m.font; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = fg; c.fillText(m.text, 0, m.size * .05);
}
const pillLabel = el => ({
  location: '📍 ' + el.text,
  mention: '@' + el.text,
  hashtag: '#' + el.text,
  link: '🔗 ' + (el.text || String(el.url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')).slice(0, 34),
}[el.type]);
const pillType = { measure: (c, el) => pillMeasure(c, pillLabel(el)), draw: (c, el, m) => pillDraw(c, m, el.style) };

const TYPES = {
  text: {
    measure(c, el) {
      const f = fontOf(el.font);
      c.font = `${f.w} ${el.size}px "${f.id}", ${EMOJI_FONT}`;
      const lines = wrap(c, el.text || ' ', 920);
      const widths = lines.map(l => c.measureText(l || ' ').width);
      const pad = el.size * .32, lh = el.size * 1.32;
      return { w: Math.max(...widths) + pad * 2, h: lines.length * lh + pad * .6, lines, widths, pad, lh, font: c.font };
    },
    draw(c, el, m) {
      const s = el.style % 4;
      const top = -m.h / 2 + m.pad * .3;
      const tx = el.align === 'left' ? -m.w / 2 + m.pad : el.align === 'right' ? m.w / 2 - m.pad : 0;
      if (s === 1 || s === 2) {
        c.fillStyle = s === 1 ? el.color : rgba(el.color, .55);
        c.beginPath();
        m.lines.forEach((l, i) => {
          if (!l.trim()) return;
          const lw = m.widths[i] + m.pad * 2;
          const x0 = el.align === 'left' ? -m.w / 2 : el.align === 'right' ? m.w / 2 - lw : -lw / 2;
          rr(c, x0, top + i * m.lh - m.lh * .03, lw, m.lh * 1.06, el.size * .28);
        });
        c.fill();
      }
      c.font = m.font; c.textAlign = el.align; c.textBaseline = 'middle';
      const fg = (s === 1 || s === 2) ? contrast(el.color) : el.color;
      m.lines.forEach((l, i) => {
        const y = top + i * m.lh + m.lh / 2 + el.size * .04;
        if (s === 3) {
          c.lineJoin = 'round'; c.lineWidth = el.size * .16; c.strokeStyle = contrast(el.color);
          c.strokeText(l, tx, y);
        }
        c.fillStyle = fg; c.fillText(l, tx, y);
      });
    },
  },

  emoji: {
    measure(c, el) {
      c.font = `${el.size}px ${EMOJI_FONT}`;
      return { w: c.measureText(el.char).width + 10, h: el.size * 1.2, font: c.font };
    },
    draw(c, el, m) {
      c.font = m.font; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(el.char, 0, el.size * .06);
    },
  },

  location: pillType, mention: pillType, hashtag: pillType, link: pillType,

  datetime: {
    measure(c, el) {
      const d = new Date(el.ts), s = el.style % 4;
      if (s === 0) { c.font = UIF(700, 210); const t = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; return { w: c.measureText(t).width + 40, h: 250, t }; }
      if (s === 1) return { w: 380, h: 430 };
      if (s === 2) return pillMeasure(c, '🗓️ ' + thaiDate(d), 62);
      c.font = UIF(700, 150);
      const t = 'วัน' + TH_D[d.getDay()];
      return { w: Math.max(c.measureText(t).width, 420) + 40, h: 300, t };
    },
    draw(c, el, m) {
      const d = new Date(el.ts), s = el.style % 4;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (s === 0) {
        c.font = UIF(700, 210); shadow(c, 24, 4, .35); c.fillStyle = '#fff'; c.fillText(m.t, 0, 12); return;
      }
      if (s === 1) {
        shadow(c); c.fillStyle = '#fff'; c.beginPath(); rr(c, -190, -215, 380, 430, 48); c.fill(); noShadow(c);
        c.save(); c.clip(); c.fillStyle = '#ed4956'; c.fillRect(-190, -215, 380, 112); c.restore();
        c.fillStyle = '#fff'; c.font = UIF(600, 54); c.fillText(`${TH_MS[d.getMonth()]} ${d.getFullYear() + 543}`, 0, -157);
        c.fillStyle = '#111'; c.font = UIF(700, 190); c.fillText(d.getDate(), 0, 22);
        c.fillStyle = '#8e8e8e'; c.font = UIF(500, 50); c.fillText('วัน' + TH_D[d.getDay()], 0, 160);
        return;
      }
      if (s === 2) { pillDraw(c, m, 4); return; }
      c.font = UIF(700, 150); c.lineJoin = 'round';
      c.lineWidth = 16; c.strokeStyle = '#fff'; c.strokeText(m.t, 0, -40);
      c.fillStyle = igGrad(c, -m.w / 2, 0, m.w / 2, 0); c.fillText(m.t, 0, -40);
      c.font = UIF(600, 54); shadow(c, 14, 2, .4); c.fillStyle = '#fff'; c.fillText(thaiDate(d), 0, 95);
    },
  },

  poll: {
    measure(c, el) {
      c.font = UIF(700, 60);
      const q = el.question ? wrap(c, el.question, 760) : [];
      const qh = q.length ? q.length * 76 + 34 : 0;
      return { w: 840, h: qh + 200, q, qh };
    },
    draw(c, el, m) {
      const dark = el.style % 2 === 1;
      const top = -m.h / 2;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (m.q.length) {
        c.font = UIF(700, 60); c.lineJoin = 'round';
        m.q.forEach((l, i) => {
          const y = top + 38 + i * 76;
          c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeText(l, 0, y);
          c.fillStyle = '#fff'; c.fillText(l, 0, y);
        });
      }
      const y0 = top + m.qh;
      shadow(c); c.fillStyle = dark ? '#1c1c1e' : '#fff';
      c.beginPath(); rr(c, -420, y0, 840, 200, 36); c.fill(); noShadow(c);
      c.fillStyle = dark ? '#3a3a3c' : '#e6e6e6'; c.fillRect(-1.5, y0 + 30, 3, 140);
      c.font = UIF(700, 62);
      const ga = c.createLinearGradient(-400, 0, -20, 0); ga.addColorStop(0, '#00c6ff'); ga.addColorStop(1, '#0072ff');
      const gb = c.createLinearGradient(20, 0, 400, 0); gb.addColorStop(0, '#fa7e1e'); gb.addColorStop(1, '#d62976');
      c.fillStyle = ga; c.fillText(fit(c, el.a || 'ใช่', 360), -210, y0 + 104);
      c.fillStyle = gb; c.fillText(fit(c, el.b || 'ไม่', 360), 210, y0 + 104);
    },
  },

  question: {
    measure(c, el) {
      c.font = UIF(700, 56);
      const q = wrap(c, el.question || 'ถามอะไรก็ได้', 660);
      const head = 60 + q.length * 70 + 36;
      return { w: 760, h: head + 150, q, head };
    },
    draw(c, el, m) {
      const s = el.style % 4, top = -m.h / 2;
      shadow(c); c.fillStyle = '#fff'; c.beginPath(); rr(c, -380, top, 760, m.h, 44); c.fill(); noShadow(c);
      c.save(); c.clip();
      c.fillStyle = [igGrad(c, -380, 0, 380, 0), '#3897f0', '#111', igGrad(c, -380, 0, 380, 0, ['#11998e', '#38ef7d'])][s];
      c.fillRect(-380, top, 760, m.head);
      c.restore();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = UIF(700, 56); c.fillStyle = '#fff';
      m.q.forEach((l, i) => c.fillText(l, 0, top + 60 + i * 70 + 4));
      c.fillStyle = '#efefef'; c.beginPath(); rr(c, -330, top + m.head + 26, 660, 98, 26); c.fill();
      c.fillStyle = '#9a9a9a'; c.font = UIF(500, 44); c.fillText(fit(c, el.placeholder || 'พิมพ์คำตอบ...', 600), 0, top + m.head + 76);
    },
  },

  countdown: {
    measure(c, el) {
      c.font = UIF(700, 60);
      const t = wrap(c, el.title || 'นับถอยหลัง', 680);
      const th = t.length * 74;
      return { w: 780, h: 60 + th + 56 + 210 + 44, t, th };
    },
    draw(c, el, m) {
      const s = el.style % 3, top = -m.h / 2;
      const bg = [igGrad(c, -390, top, 390, -top), '#ffffff', '#111111'][s];
      const fg = ['#fff', '#262626', '#fff'][s];
      const box = ['rgba(255,255,255,.22)', '#f2f2f2', '#2a2a2a'][s];
      shadow(c); c.fillStyle = bg; c.beginPath(); rr(c, -390, top, 780, m.h, 44); c.fill(); noShadow(c);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = fg; c.font = UIF(700, 60);
      m.t.forEach((l, i) => c.fillText(l, 0, top + 70 + i * 74));
      const d = new Date(el.target);
      c.globalAlpha = .75; c.font = UIF(500, 38);
      c.fillText(`${d.getDate()} ${TH_MS[d.getMonth()]} ${d.getFullYear() + 543} · ${pad2(d.getHours())}:${pad2(d.getMinutes())} น.`, 0, top + 52 + m.th + 22);
      c.globalAlpha = 1;
      const y0 = top + 60 + m.th + 56;
      let diff = Math.max(0, el.target - Date.now());
      if (diff <= 0) {
        c.font = UIF(700, 80); c.fillStyle = fg; c.fillText('ถึงเวลาแล้ว! 🎉', 0, y0 + 100); return;
      }
      const dd = Math.floor(diff / 864e5); diff -= dd * 864e5;
      const hh = Math.floor(diff / 36e5); diff -= hh * 36e5;
      const mm = Math.floor(diff / 6e4);
      [[dd, 'วัน'], [hh, 'ชั่วโมง'], [mm, 'นาที']].forEach(([v, lbl], i) => {
        const x = (i - 1) * 230;
        c.fillStyle = box; c.beginPath(); rr(c, x - 100, y0, 200, 150, 26); c.fill();
        c.fillStyle = s === 1 ? igGrad(c, x - 80, 0, x + 80, 0) : fg;
        c.font = UIF(700, 96); c.fillText(pad2(v), x, y0 + 80);
        c.fillStyle = fg; c.globalAlpha = .8; c.font = UIF(500, 36); c.fillText(lbl, x, y0 + 188); c.globalAlpha = 1;
      });
    },
  },

  image: {
    measure(c, el) {
      const a = assets[el.assetId];
      const aw = a ? a.w : 400, ah = a ? a.h : 400;
      const k = 560 / Math.max(aw, ah);
      const iw = aw * k, ih = ah * k, f = el.style % 5;
      if (f === 1) return { w: iw + 36, h: ih + 36, iw, ih };
      if (f === 3) { const d = Math.min(iw, ih); return { w: d + 24, h: d + 24, iw, ih, d }; }
      if (f === 4) return { w: iw + 48, h: ih + 150, iw, ih };
      return { w: iw, h: ih, iw, ih };
    },
    draw(c, el, m) {
      const a = assets[el.assetId], f = el.style % 5;
      const img = a ? a.el : null;
      const put = (x, y, w, h) => img ? c.drawImage(img, x, y, w, h) : (c.fillStyle = '#555', c.fillRect(x, y, w, h));
      if (f === 0) { put(-m.iw / 2, -m.ih / 2, m.iw, m.ih); return; }
      if (f === 1 || f === 4) {
        shadow(c, 30, 8, .3); c.fillStyle = '#fff'; c.fillRect(-m.w / 2, -m.h / 2, m.w, m.h); noShadow(c);
        put(-m.iw / 2, -m.h / 2 + (f === 1 ? 18 : 24), m.iw, m.ih); return;
      }
      if (f === 2) {
        c.save(); shadow(c, 30, 8, .3); c.beginPath(); rr(c, -m.iw / 2, -m.ih / 2, m.iw, m.ih, 48); c.fillStyle = '#fff'; c.fill(); noShadow(c);
        c.clip(); put(-m.iw / 2, -m.ih / 2, m.iw, m.ih); c.restore(); return;
      }
      // วงกลม
      c.save(); shadow(c, 30, 8, .3); c.beginPath(); c.arc(0, 0, m.w / 2, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); noShadow(c);
      c.beginPath(); c.arc(0, 0, m.d / 2, 0, Math.PI * 2); c.clip();
      put(-m.iw / 2, -m.ih / 2, m.iw, m.ih); c.restore();
    },
  },
};

const measure = el => (TYPES[el.type] || TYPES.emoji).measure(mctx, el);
function drawElement(c, el, alpha = 1) {
  const t = TYPES[el.type]; if (!t) return;
  const m = t.measure(c, el);
  c.save();
  c.translate(el.x, el.y); c.rotate(el.rot); c.scale(el.scale, el.scale);
  c.globalAlpha = alpha;
  t.draw(c, el, m);
  c.restore();
}

// ===========================================================================
// ชั้นภาพวาด
// ===========================================================================
const drawLayer = makeCanvas(W, H), dl = drawLayer.getContext('2d');
const liveLayer = makeCanvas(W, H), ll = liveLayer.getContext('2d');
let drawDirty = true, curStroke = null, drawPointer = null;
const draw = { tool: 'pen', color: '#ffffff', size: 14 };

function strokePath(c, p) {
  c.beginPath();
  const n = p.length / 2;
  c.moveTo(p[0], p[1]);
  if (n === 1) { c.lineTo(p[0] + .1, p[1]); return; }
  for (let i = 1; i < n - 1; i++) {
    const x = p[i * 2], y = p[i * 2 + 1];
    c.quadraticCurveTo(x, y, (x + p[i * 2 + 2]) / 2, (y + p[i * 2 + 3]) / 2);
  }
  c.lineTo(p[p.length - 2], p[p.length - 1]);
}
function drawStroke(c, s) {
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  strokePath(c, s.pts);
  c.strokeStyle = s.color;
  switch (s.tool) {
    case 'pen': c.lineWidth = s.size; c.stroke(); break;
    case 'marker': c.lineCap = 'square'; c.globalAlpha = .88; c.lineWidth = s.size * 1.7; c.stroke(); break;
    case 'highlight': c.lineCap = 'butt'; c.globalAlpha = .4; c.lineWidth = s.size * 2.6; c.stroke(); break;
    case 'neon':
      c.shadowColor = s.color; c.shadowBlur = s.size * 2.4; c.lineWidth = s.size * 1.3; c.stroke();
      c.shadowBlur = s.size; c.stroke();
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = s.size * .45; c.stroke();
      break;
    case 'eraser': c.globalCompositeOperation = 'destination-out'; c.lineWidth = s.size * 2.4; c.strokeStyle = '#000'; c.stroke(); break;
  }
  c.restore();
}
function getDrawLayer() {
  if (drawDirty) {
    dl.clearRect(0, 0, W, H);
    for (const s of state.strokes) drawStroke(dl, s);
    drawDirty = false;
  }
  if (!curStroke) return drawLayer;
  ll.clearRect(0, 0, W, H);
  ll.drawImage(drawLayer, 0, 0);
  drawStroke(ll, curStroke);
  return liveLayer;
}

// ===========================================================================
// การวาดฉาก
// ===========================================================================
let editingEl = null, exporting = false, guides = { v: false, h: false }, trashHot = false;
const pxr = () => W / cv.getBoundingClientRect().width;

function drawBg(c, st) {
  const bg = st.bg;
  if (bg.type === 'color') { c.fillStyle = bg.color; c.fillRect(0, 0, W, H); return; }
  if (bg.type === 'gradient') {
    const g = c.createLinearGradient(0, 0, W * .35, H);
    g.addColorStop(0, bg.grad[0]); g.addColorStop(1, bg.grad[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H); return;
  }
  const a = assets[bg.assetId];
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, a?.top || '#222'); g.addColorStop(1, a?.bottom || '#111');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (!a || !a.w) return;
  const src = bgSource(st);
  const base = Math.max(W / a.w, H / a.h);
  c.save();
  c.translate(bg.x, bg.y); c.rotate(bg.rot); c.scale(base * bg.scale, base * bg.scale);
  if (a.kind === 'video') { const p = filterParams(bg.filter); if (!isIdentity(p)) c.filter = cssFilter(p); }
  c.drawImage(src, -a.w / 2, -a.h / 2, a.w, a.h);
  c.restore();
}
function renderScene(c, st = state, { ui = false } = {}) {
  c.save();
  c.clearRect(0, 0, W, H);
  drawBg(c, st);
  if (st === state) c.drawImage(getDrawLayer(), 0, 0);
  else if (st.strokes.length) {
    const l = makeCanvas(W, H), lx = l.getContext('2d');
    st.strokes.forEach(s => drawStroke(lx, s)); c.drawImage(l, 0, 0);
  }
  for (const el of st.elements) {
    if (st === state && el === editingEl) continue;
    drawElement(c, el, ui && el === selected && trashHot ? .4 : 1);
  }
  if (ui) drawUI(c);
  c.restore();
}
function drawUI(c) {
  const k = pxr();
  c.save();
  c.strokeStyle = '#00d2ff'; c.lineWidth = 2 * k;
  if (guides.v) { c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); }
  if (guides.h) { c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); }
  c.restore();
  if (selected && mode === 'main' && !trashHot) {
    const el = selected, m = measure(el), pad = 10 * k;
    const w = m.w * el.scale + pad * 2, h = m.h * el.scale + pad * 2;
    c.save();
    c.translate(el.x, el.y); c.rotate(el.rot);
    c.setLineDash([8 * k, 6 * k]); c.lineWidth = 1.6 * k; c.strokeStyle = 'rgba(255,255,255,.95)';
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 3 * k;
    c.strokeRect(-w / 2, -h / 2, w, h);
    c.setLineDash([]);
    // ปุ่มหมุน/ย่อขยาย
    c.beginPath(); c.arc(w / 2, h / 2, 11 * k, 0, Math.PI * 2);
    c.fillStyle = '#fff'; c.fill();
    c.shadowBlur = 0; c.strokeStyle = '#3897f0'; c.lineWidth = 2.2 * k;
    c.beginPath(); c.arc(w / 2, h / 2, 5.5 * k, -Math.PI * .1, Math.PI * 1.4); c.stroke();
    c.restore();
  }
}

let needRender = true;
function requestRender() { needRender = true; }
function loop() {
  const vid = state.bg.type === 'video';
  if (vid && !exporting) { const a = assets[state.bg.assetId]; if (a && a.el.paused) a.el.play().catch(() => {}); }
  if (needRender || vid) {
    needRender = false;
    renderScene(ctx, state, { ui: !exporting });
  }
  requestAnimationFrame(loop);
}
setInterval(() => { if (state.elements.some(e => e.type === 'countdown')) requestRender(); }, 20000);

// ===========================================================================
// การจับ ลาก ย่อ หมุน
// ===========================================================================
function toCanvas(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function localPoint(el, p) {
  const dx = p.x - el.x, dy = p.y - el.y, co = Math.cos(-el.rot), si = Math.sin(-el.rot);
  return { x: (dx * co - dy * si) / el.scale, y: (dx * si + dy * co) / el.scale };
}
function hitEl(el, p, pad = 0) {
  const m = measure(el), l = localPoint(el, p), pd = pad / el.scale;
  return Math.abs(l.x) <= m.w / 2 + pd && Math.abs(l.y) <= m.h / 2 + pd;
}
function elementAt(p) {
  const pad = 8 * pxr();
  for (let i = state.elements.length - 1; i >= 0; i--) if (hitEl(state.elements[i], p, pad)) return state.elements[i];
  return null;
}
function handlePos(el) {
  const m = measure(el), pad = 10 * pxr();
  const lx = m.w * el.scale / 2 + pad, ly = m.h * el.scale / 2 + pad;
  const co = Math.cos(el.rot), si = Math.sin(el.rot);
  return { x: el.x + lx * co - ly * si, y: el.y + lx * si + ly * co };
}
const hitHandle = (el, p) => dist(handlePos(el), p) < 24 * pxr();
const objOf = t => t === 'bg' ? state.bg : t;
const posOf = t => { const o = objOf(t); return { x: o.x, y: o.y, scale: o.scale, rot: o.rot }; };
function snapPos(o) {
  const th = 12 * pxr();
  guides.v = Math.abs(o.x - W / 2) < th; if (guides.v) o.x = W / 2;
  guides.h = Math.abs(o.y - H / 2) < th; if (guides.h) o.y = H / 2;
}
function snapRot(r) {
  const deg = r * 180 / Math.PI, n = Math.round(deg / 90) * 90;
  return Math.abs(deg - n) < 4 ? n * Math.PI / 180 : r;
}
const scaleLimits = t => t === 'bg' ? [.3, 8] : [.12, 10];

const pointers = new Map();
let gesture = null;

cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  const p = toCanvas(e);
  if (picker) { pickAt(p); return; }
  if (mode === 'draw') {
    if (curStroke) return;
    try { cv.setPointerCapture(e.pointerId); } catch { }
    drawPointer = e.pointerId;
    curStroke = { tool: draw.tool, color: draw.color, size: draw.size, pts: [r1(p.x), r1(p.y)] };
    requestRender(); return;
  }
  if (mode !== 'main') return;
  try { cv.setPointerCapture(e.pointerId); } catch { }
  pointers.set(e.pointerId, p);
  if (pointers.size === 1) {
    const was = selected;
    if (selected && hitHandle(selected, p)) {
      gesture = { kind: 'handle', target: selected, orig: posOf(selected), l0: dist(p, selected), a0: angle(selected, p), moved: true };
    } else {
      const hit = elementAt(p);
      selected = hit;
      gesture = { kind: 'drag', target: hit || (isMediaBg() ? 'bg' : null), start: p, orig: null, moved: false, wasSelected: !!hit && hit === was };
      if (gesture.target) gesture.orig = posOf(gesture.target);
    }
  } else if (pointers.size === 2) {
    const target = gesture?.target || (isMediaBg() ? 'bg' : null);
    if (target) {
      const [a, b] = [...pointers.values()];
      gesture = { kind: 'pinch', target, d0: dist(a, b), a0: angle(a, b), m0: mid(a, b), orig: posOf(target), moved: true };
    }
  }
  $('#ctxBar').hidden = true;
  requestRender();
});

cv.addEventListener('pointermove', e => {
  if (picker) return;
  if (mode === 'draw') {
    if (!curStroke || e.pointerId !== drawPointer) return;
    const p = toCanvas(e), pts = curStroke.pts;
    if (Math.hypot(p.x - pts[pts.length - 2], p.y - pts[pts.length - 1]) > 2) { pts.push(r1(p.x), r1(p.y)); requestRender(); }
    return;
  }
  if (!pointers.has(e.pointerId)) return;
  const p = toCanvas(e);
  pointers.set(e.pointerId, p);
  if (!gesture || !gesture.target) return;
  const o = objOf(gesture.target);
  const [smin, smax] = scaleLimits(gesture.target);
  if (gesture.kind === 'drag') {
    const dx = p.x - gesture.start.x, dy = p.y - gesture.start.y;
    if (!gesture.moved && Math.hypot(dx, dy) < 8 * pxr()) return;
    gesture.moved = true;
    o.x = gesture.orig.x + dx; o.y = gesture.orig.y + dy;
    if (gesture.target !== 'bg') { snapPos(o); updateTrash(e); }
  } else if (gesture.kind === 'pinch') {
    const [a, b] = [...pointers.values()];
    const m = mid(a, b);
    o.scale = clamp(gesture.orig.scale * dist(a, b) / gesture.d0, smin, smax);
    o.rot = snapRot(gesture.orig.rot + angle(a, b) - gesture.a0);
    o.x = gesture.orig.x + m.x - gesture.m0.x; o.y = gesture.orig.y + m.y - gesture.m0.y;
    if (gesture.target !== 'bg') snapPos(o);
  } else if (gesture.kind === 'handle') {
    o.scale = clamp(gesture.orig.scale * dist(p, o) / gesture.l0, smin, smax);
    o.rot = snapRot(gesture.orig.rot + angle(o, p) - gesture.a0);
  }
  requestRender();
});

function endPointer(e) {
  if (mode === 'draw') {
    if (curStroke && e.pointerId === drawPointer) {
      state.strokes.push(curStroke);
      drawStroke(dl, curStroke);
      curStroke = null; drawPointer = null;
      commit();
    }
    return;
  }
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId);
  if (!gesture) return;
  if (gesture.kind === 'pinch' && pointers.size === 1) {
    const p = [...pointers.values()][0];
    gesture = { kind: 'drag', target: gesture.target, start: p, orig: posOf(gesture.target), moved: true };
    return;
  }
  if (pointers.size > 0) return;
  const g = gesture; gesture = null;
  guides = { v: false, h: false };
  if (g.kind === 'drag' && !g.moved) {
    // แตะ
    const el = g.target && g.target !== 'bg' ? g.target : null;
    if (el && el.type === 'text') openText(el);
    else if (el && g.wasSelected && STYLE_COUNT[el.type]) cycleStyle(el);
  } else if (g.target) {
    if (trashHot && g.target !== 'bg') removeEl(g.target);
    commit();
  }
  trashHot = false;
  $('#trash').hidden = true; $('#trash').classList.remove('hot');
  updateCtxBar(); requestRender();
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', endPointer);

function updateTrash(e) {
  const t = $('#trash');
  t.hidden = false;
  const r = t.getBoundingClientRect();
  const hot = e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 30;
  if (hot !== trashHot) { trashHot = hot; t.classList.toggle('hot', hot); if (hot && navigator.vibrate) navigator.vibrate(12); }
}

// ล้อเมาส์: ซูม / Shift = หมุน
let wheelT;
cv.addEventListener('wheel', e => {
  if (mode !== 'main') return;
  const target = selected || (isMediaBg() ? 'bg' : null);
  if (!target) return;
  e.preventDefault();
  const o = objOf(target), [smin, smax] = scaleLimits(target);
  if (e.shiftKey) o.rot = snapRot(o.rot + (e.deltaY || e.deltaX) * .003);
  else o.scale = clamp(o.scale * Math.exp(-e.deltaY * .0015), smin, smax);
  requestRender(); $('#ctxBar').hidden = true;
  clearTimeout(wheelT); wheelT = setTimeout(() => { commit(); updateCtxBar(); }, 350);
}, { passive: false });

// ===========================================================================
// จัดการองค์ประกอบ
// ===========================================================================
function addEl(props, { select = true } = {}) {
  const el = { id: uid(), x: W / 2, y: H / 2, scale: 1, rot: 0, style: 0, ...props };
  state.elements.push(el);
  if (select) selected = el;
  commit();
  return el;
}
function removeEl(el) {
  state.elements = state.elements.filter(e => e !== el);
  if (selected === el) selected = null;
}
function cycleStyle(el) {
  el.style = ((el.style || 0) + 1) % (STYLE_COUNT[el.type] || 1);
  commit();
}
function toFront(el) { removeEl(el); state.elements.push(el); selected = el; commit(); }
function toBack(el) { removeEl(el); state.elements.unshift(el); selected = el; commit(); }
function duplicate(el) {
  const c = JSON.parse(JSON.stringify(el));
  c.id = uid(); c.x = clamp(el.x + 50, 0, W); c.y = clamp(el.y + 50, 0, H);
  state.elements.push(c); selected = c; commit();
}

function updateCtxBar() {
  const bar = $('#ctxBar');
  if (!selected || mode !== 'main' || gesture || !state.elements.includes(selected)) { bar.hidden = true; return; }
  const el = selected;
  const btn = (ic, label, fn, cls = '') => ({ ic, label, fn, cls });
  const items = [];
  if (EDITORS[el.type] || el.type === 'text') items.push(btn('edit', 'แก้ไข', () => el.type === 'text' ? openText(el) : editSticker(el)));
  if (STYLE_COUNT[el.type]) items.push(btn('palette', el.type === 'image' ? 'กรอบ' : 'สไตล์', () => cycleStyle(el)));
  if (el.type === 'image') {
    items.push(btn('scissors', 'ลบพื้นหลัง', () => cutImageEl(el)));
    items.push(btn('star', 'เก็บสติกเกอร์', () => saveToMyStickers(el)));
  }
  items.push(btn('front', 'หน้าสุด', () => toFront(el)));
  items.push(btn('back', 'หลังสุด', () => toBack(el)));
  items.push(btn('copy', 'สำเนา', () => duplicate(el)));
  items.push(btn('trash', 'ลบ', () => { removeEl(el); commit(); }, 'danger'));
  bar.innerHTML = '';
  for (const it of items) {
    const b = document.createElement('button');
    b.className = it.cls; b.innerHTML = icon(it.ic) + `<span>${it.label}</span>`;
    b.onclick = it.fn;
    bar.append(b);
  }
  bar.hidden = false;
}

// ===========================================================================
// ดูดสี
// ===========================================================================
let picker = null;
function startPick(cb) {
  picker = cb;
  document.body.classList.add('picking');
  $('#pickHint').hidden = false;
}
function stopPick() {
  picker = null;
  document.body.classList.remove('picking');
  $('#pickHint').hidden = true;
}
function pickAt(p) {
  const c = makeCanvas(W, H), x = c.getContext('2d');
  const saved = editingEl; editingEl = null;
  renderScene(x, state, { ui: false });
  editingEl = saved;
  const d = x.getImageData(clamp(Math.round(p.x), 0, W - 1), clamp(Math.round(p.y), 0, H - 1), 1, 1).data;
  const cb = picker; stopPick();
  cb(rgbHex(d[0], d[1], d[2]));
}
$('#pickCancel').onclick = stopPick;

// ===========================================================================
// โหมด
// ===========================================================================
function setMode(m) {
  mode = m;
  $('#mainUI').hidden = m !== 'main';
  $('#textUI').hidden = m !== 'text';
  $('#drawUI').hidden = m !== 'draw';
  if (m !== 'main') selected = null;
  afterChange();
}

// ===========================================================================
// ข้อความ
// ===========================================================================
const tInput = $('#tInput');
const lastText = { font: 'Kanit', color: '#ffffff', style: 0, align: 'center', size: 96 };
let textDraft = null;

function openText(el) {
  closeSheets();
  editingEl = el || null;
  textDraft = el ? { ...el } : { type: 'text', text: '', ...lastText, x: W / 2, y: H * .42, scale: 1, rot: 0 };
  setMode('text');
  tInput.value = textDraft.text;
  $('#tSize').value = textDraft.size;
  applyTextStyle();
  setTimeout(() => { tInput.focus(); tInput.setSelectionRange(tInput.value.length, tInput.value.length); }, 30);
}
function applyTextStyle() {
  const d = textDraft, f = fontOf(d.font), s = d.style % 4;
  const k = cv.getBoundingClientRect().width / W * clamp(d.scale || 1, .6, 1.4);
  const fs = d.size * k;
  Object.assign(tInput.style, {
    fontFamily: `"${f.id}", ${EMOJI_FONT}`, fontWeight: f.w, fontSize: fs + 'px', lineHeight: 1.32,
    textAlign: d.align, color: s === 1 || s === 2 ? contrast(d.color) : d.color,
    background: s === 1 ? d.color : s === 2 ? rgba(d.color, .55) : 'transparent',
    padding: `${fs * .15}px ${fs * .32}px`, borderRadius: fs * .28 + 'px',
    width: `min(${(920 + d.size * .64) * k + 4}px, 100%)`,
    webkitTextStroke: s === 3 ? `${fs * .1}px ${contrast(d.color)}` : '0',
    textShadow: s === 0 ? '0 1px 4px rgba(0,0,0,.25)' : 'none',
  });
  autosize();
  $('#tStyle .aa').className = 'aa boxed s' + s;
  $('#tAlign').innerHTML = icon('align' + d.align);
  $$('#tFonts .chip').forEach(c => c.classList.toggle('on', c.dataset.font === d.font));
  $$('#tColors .sw[data-c]').forEach(c => c.classList.toggle('on', c.dataset.c === d.color));
}
function autosize() { tInput.style.height = 'auto'; tInput.style.height = tInput.scrollHeight + 'px'; }
tInput.addEventListener('input', autosize);

function closeText() {
  if (mode !== 'text') return;
  const text = tInput.value.replace(/\s+$/, '');
  const d = textDraft;
  Object.assign(lastText, { font: d.font, color: d.color, style: d.style, align: d.align, size: d.size });
  const el = editingEl;
  editingEl = null; textDraft = null;
  tInput.blur();
  setMode('main');
  if (el) {
    if (!text) removeEl(el);
    else { Object.assign(el, { text, font: d.font, color: d.color, style: d.style, align: d.align, size: d.size }); selected = el; }
    commit();
  } else if (text) {
    addEl({ type: 'text', text, font: d.font, color: d.color, style: d.style, align: d.align, size: d.size, x: W / 2, y: H * .42 });
  }
}
$('#tDone').onclick = closeText;
$('#textUI').addEventListener('pointerdown', e => { if (e.target.id === 'textUI' || e.target.id === 'tWrap') { e.preventDefault(); closeText(); } });
$('#tStyle').onclick = () => { textDraft.style = (textDraft.style + 1) % 4; applyTextStyle(); };
$('#tAlign').onclick = () => {
  const order = ['center', 'left', 'right'];
  textDraft.align = order[(order.indexOf(textDraft.align) + 1) % 3]; applyTextStyle();
};
$('#tSize').addEventListener('input', e => { textDraft.size = +e.target.value; applyTextStyle(); });
$('#tPick').onclick = () => startPick(c => { textDraft.color = c; applyTextStyle(); });

function buildSwatches(box, onPick, getCur, withPicker = true) {
  box.innerHTML = '';
  if (withPicker) {
    const pk = document.createElement('button');
    pk.className = 'sw sw-pick'; pk.title = 'ดูดสีจากภาพ'; pk.innerHTML = icon('pipette');
    pk.onclick = () => startPick(c => onPick(c));
    box.append(pk);
  }
  const cu = document.createElement('label');
  cu.className = 'sw sw-custom'; cu.title = 'เลือกสีเอง';
  cu.innerHTML = '<input type="color">';
  const ci = cu.querySelector('input');
  ci.addEventListener('focus', () => { ci.value = getCur?.() || '#ffffff'; });
  ci.addEventListener('input', () => onPick(ci.value));
  box.append(cu);
  for (const c of COLORS) {
    const b = document.createElement('button');
    b.className = 'sw'; b.style.background = c; b.dataset.c = c; b.title = c;
    b.onclick = () => onPick(c);
    box.append(b);
  }
}

// ===========================================================================
// วาด
// ===========================================================================
const DRAW_TOOLS = [['pen', 'pen', 'ปากกา'], ['brush', 'marker', 'มาร์กเกอร์'], ['highlighter', 'highlight', 'ปากกาเน้นข้อความ'], ['zap', 'neon', 'นีออน'], ['eraser', 'eraser', 'ยางลบ']];
function openDraw() {
  closeSheets();
  setMode('draw');
  updateDrawUI();
}
function updateDrawUI() {
  $$('#dTools button').forEach(b => b.classList.toggle('on', b.dataset.tool === draw.tool));
  $$('#dColors .sw[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === draw.color));
  $('#dSize').value = draw.size;
}
$('#dDone').onclick = () => setMode('main');
$('#dUndo').onclick = undo;
$('#dSize').addEventListener('input', e => { draw.size = +e.target.value; });

// ===========================================================================
// Bottom sheets
// ===========================================================================
function openSheet(id) {
  closeSheets(false);
  $('#scrim').hidden = false;
  $('#' + id).classList.add('open');
}
function closeSheets(hideScrim = true) {
  $$('.sheet.open').forEach(s => s.classList.remove('open'));
  if (hideScrim) $('#scrim').hidden = true;
  $('#myGrid').classList.remove('managing');
}
$('#scrim').onclick = () => closeSheets();

// ===========================================================================
// Modal: ฟอร์ม / ยืนยัน
// ===========================================================================
let modalResolve = null;
function form(title, fields, okLabel = 'ตกลง', { danger = false } = {}) {
  return new Promise(res => {
    if (modalResolve) modalResolve(null);
    modalResolve = res;
    $('#modalTitle').textContent = title;
    const body = $('#modalBody'); body.innerHTML = '';
    for (const f of fields) {
      if (f.type === 'p') { const p = document.createElement('p'); p.textContent = f.text; body.append(p); continue; }
      const lab = document.createElement('label'); lab.className = 'field';
      lab.append(f.label || '');
      const inp = document.createElement(f.type === 'textarea' ? 'textarea' : 'input');
      if (f.type !== 'textarea') inp.type = f.type || 'text';
      inp.name = f.key; inp.value = f.value ?? ''; inp.placeholder = f.placeholder || '';
      if (f.max) inp.maxLength = f.max;
      if (f.type === 'textarea') inp.rows = 3;
      lab.append(inp); body.append(lab);
    }
    $('#modalOk').textContent = okLabel;
    $('#modalOk').classList.toggle('danger', danger);
    $('#modal').hidden = false;
    const first = body.querySelector('input,textarea');
    if (first) setTimeout(() => first.focus(), 50);
  });
}
function closeModal(val) {
  $('#modal').hidden = true;
  const r = modalResolve; modalResolve = null;
  r && r(val);
}
$('#modalForm').addEventListener('submit', e => {
  e.preventDefault();
  const out = {};
  $$('#modalBody [name]').forEach(i => { out[i.name] = i.value.trim(); });
  closeModal(out);
});
$('#modalCancel').onclick = () => closeModal(null);
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closeModal(null); });
const ask = async (title, msg, okLabel = 'ตกลง', danger = false) => !!(await form(title, [{ type: 'p', text: msg }], okLabel, { danger }));

// ===========================================================================
// สติกเกอร์
// ===========================================================================
const EDITORS = {
  location: { title: 'ตำแหน่ง', fields: [{ key: 'text', label: 'ชื่อสถานที่', placeholder: 'เช่น ห้องดนตรีไทย', max: 40 }] },
  mention: { title: 'กล่าวถึง', fields: [{ key: 'text', label: 'ชื่อผู้ใช้', placeholder: 'username', max: 30 }] },
  hashtag: { title: 'แฮชแท็ก', fields: [{ key: 'text', label: 'แฮชแท็ก', placeholder: 'ชมรมดนตรีไทย', max: 40 }] },
  link: { title: 'ลิงก์', fields: [{ key: 'url', label: 'URL', placeholder: 'https://...', type: 'url' }, { key: 'text', label: 'ข้อความที่แสดง (ไม่บังคับ)', max: 34 }] },
  datetime: { title: 'วันที่ / เวลา', fields: [{ key: 'ts', label: 'วันที่และเวลา', type: 'datetime-local' }] },
  poll: { title: 'โพล', fields: [{ key: 'question', label: 'คำถาม (ไม่บังคับ)', placeholder: 'ถามอะไรสักอย่าง...', max: 80 }, { key: 'a', label: 'ตัวเลือก 1', placeholder: 'ใช่', max: 24 }, { key: 'b', label: 'ตัวเลือก 2', placeholder: 'ไม่', max: 24 }] },
  question: { title: 'คำถาม', fields: [{ key: 'question', label: 'คำถาม', placeholder: 'ถามอะไรก็ได้', max: 80 }, { key: 'placeholder', label: 'ข้อความในช่องตอบ', placeholder: 'พิมพ์คำตอบ...', max: 40 }] },
  countdown: { title: 'นับถอยหลัง', fields: [{ key: 'title', label: 'ชื่อกิจกรรม', placeholder: 'งานแสดงดนตรีไทย', max: 60 }, { key: 'target', label: 'วันและเวลาสิ้นสุด', type: 'datetime-local' }] },
};
const STICKER_DEFAULTS = {
  location: () => ({ text: '' }), mention: () => ({ text: '' }), hashtag: () => ({ text: '' }),
  link: () => ({ url: '', text: '' }), datetime: () => ({ ts: Date.now() }),
  poll: () => ({ question: '', a: 'ใช่', b: 'ไม่' }), question: () => ({ question: 'ถามอะไรก็ได้', placeholder: 'พิมพ์คำตอบ...' }),
  countdown: () => ({ title: '', target: dayAt(1, 18, 0) }),
};
const isDtKey = k => k === 'ts' || k === 'target';

async function stickerForm(type, data) {
  const ed = EDITORS[type];
  const fields = ed.fields.map(f => ({ ...f, value: isDtKey(f.key) ? toLocalInput(data[f.key]) : (data[f.key] ?? '') }));
  const v = await form(ed.title, fields);
  if (!v) return null;
  for (const k of Object.keys(v)) if (isDtKey(k)) v[k] = fromLocalInput(v[k]);
  if (type === 'mention') v.text = v.text.replace(/^@+/, '').replace(/\s+/g, '');
  if (type === 'hashtag') v.text = v.text.replace(/^#+/, '').replace(/\s+/g, '');
  if (type === 'link' && v.url && !/^[a-z]+:\/\//i.test(v.url)) v.url = 'https://' + v.url;
  if (['location', 'mention', 'hashtag'].includes(type) && !v.text) { toast('กรุณาใส่ข้อความ'); return null; }
  if (type === 'link' && !v.url) { toast('กรุณาใส่ URL'); return null; }
  if (type === 'question' && !v.question) v.question = 'ถามอะไรก็ได้';
  if (type === 'countdown' && !v.title) v.title = 'นับถอยหลัง';
  return v;
}
async function newSticker(type) {
  closeSheets();
  if (type === 'photo') { $('#filePhoto').click(); return; }
  const v = await stickerForm(type, STICKER_DEFAULTS[type]());
  if (v) addEl({ type, ...v });
}
async function editSticker(el) {
  const v = await stickerForm(el.type, el);
  if (v) { Object.assign(el, v); commit(); }
}
function addEmoji(ch) {
  closeSheets();
  addEl({ type: 'emoji', char: ch, size: 220, x: W / 2 + (Math.random() - .5) * 200, y: H / 2 + (Math.random() - .5) * 300 });
}

// รูปภาพเป็นสติกเกอร์
async function addPhotoSticker(blob) {
  busy('กำลังเตรียมรูป...');
  try {
    const png = /png|webp|gif|svg/.test(blob.type);
    const src = await imageFromBlob(blob, { maxSide: 1400 });
    const id = await registerImage(src);
    addEl({ type: 'image', assetId: id, style: png ? 0 : 1 });
  } catch { toast('เปิดไฟล์รูปไม่ได้'); }
  busy(null);
}
$('#filePhoto').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) addPhotoSticker(f); });

// ลบพื้นหลังสีเรียบ (flood fill จากขอบภาพ)
async function removeBgSrc(src, tol = 42) {
  const img = await loadImg(src);
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = makeCanvas(w, h), x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const id = x.getImageData(0, 0, w, h), d = id.data;
  // สีอ้างอิง = ค่าเฉลี่ยมุมทั้งสี่
  let rr_ = 0, gg = 0, bb = 0, n = 0;
  for (const [cx, cy] of [[0, 0], [w - 4, 0], [0, h - 4], [w - 4, h - 4]])
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) {
      const i = ((cy + yy) * w + cx + xx) * 4;
      if (i < 0 || i >= d.length) continue;
      rr_ += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++;
    }
  rr_ /= n; gg /= n; bb /= n;
  const diff = i => Math.hypot(d[i] - rr_, d[i + 1] - gg, d[i + 2] - bb);
  const removed = new Uint8Array(w * h), seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
  let sp = 0;
  const push = p => { if (!seen[p]) { seen[p] = 1; stack[sp++] = p; } };
  for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
  for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1); }
  let count = 0;
  while (sp) {
    const p = stack[--sp], i = p * 4;
    if (d[i + 3] > 10 && diff(i) > tol) continue;
    removed[p] = 1; count++;
    const px = p % w;
    if (px > 0) push(p - 1);
    if (px < w - 1) push(p + 1);
    if (p >= w) push(p - w);
    if (p < w * (h - 1)) push(p + w);
  }
  if (count < w * h * .02) return null;
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (removed[p]) { d[i + 3] = 0; continue; }
    const px = p % w;
    const edge = (px > 0 && removed[p - 1]) || (px < w - 1 && removed[p + 1]) || (p >= w && removed[p - w]) || (p < w * (h - 1) && removed[p + w]);
    if (edge) { const df = diff(i); if (df < tol * 1.9) d[i + 3] = Math.round(d[i + 3] * clamp((df - tol) / (tol * .9), .15, 1)); }
  }
  x.putImageData(id, 0, 0);
  // ตัดขอบใสออก
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (d[(yy * w + xx) * 4 + 3] > 8) {
    if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy;
  }
  if (x1 < 0) return null;
  const o = makeCanvas(x1 - x0 + 1, y1 - y0 + 1);
  o.getContext('2d').drawImage(c, -x0, -y0);
  return o.toDataURL('image/png');
}
async function cutImageEl(el) {
  const a = assets[el.assetId]; if (!a) return;
  busy('กำลังลบพื้นหลัง...');
  await new Promise(r => setTimeout(r, 30));
  try {
    const out = await removeBgSrc(a.src);
    if (!out) toast('ลบได้เฉพาะรูปที่พื้นหลังเป็นสีเรียบ ๆ');
    else { el.assetId = await registerImage(out); el.style = 0; commit(); toast('ลบพื้นหลังแล้ว (กดย้อนกลับได้)'); }
  } catch { toast('ลบพื้นหลังไม่สำเร็จ'); }
  busy(null);
}

// สติกเกอร์ของฉัน (เก็บใน IndexedDB ใช้ซ้ำได้)
async function refreshMyStickers() {
  const g = $('#myGrid');
  let list = [];
  try { list = (await idb.all('stickers')).sort((a, b) => b.created - a.created); } catch { }
  g.innerHTML = '';
  if (!list.length) { g.innerHTML = '<div class="my-empty">ยังไม่มี — กด “+ เพิ่มรูปเป็นสติกเกอร์” เพื่อเก็บรูป (PNG พื้นใสจะสวยที่สุด) ไว้ใช้ซ้ำ</div>'; return; }
  for (const s of list) {
    const it = document.createElement('div');
    it.className = 'item'; it.title = 'แตะเพื่อเพิ่ม';
    it.innerHTML = `<img alt=""><button class="del" title="ลบ">✕</button>`;
    it.querySelector('img').src = s.src;
    it.onclick = async e => {
      if (e.target.closest('.del')) {
        e.stopPropagation();
        await idb.del('stickers', s.id); refreshMyStickers(); return;
      }
      if (g.classList.contains('managing')) return;
      const id = await registerImage(s.src, 'st_' + s.id);
      closeSheets();
      addEl({ type: 'image', assetId: id, style: 0 });
    };
    g.append(it);
  }
}
async function addMyStickers(files) {
  const auto = $('#myAutoCut').checked;
  busy('กำลังเพิ่มสติกเกอร์...');
  let ok = 0;
  for (const f of files) {
    try {
      let src = await imageFromBlob(f, { maxSide: 900, png: true });
      if (auto) src = (await removeBgSrc(src)) || src;
      await idb.put('stickers', { id: uid(), src, created: Date.now() });
      ok++;
    } catch { }
  }
  busy(null);
  await refreshMyStickers();
  toast(ok ? `เพิ่มสติกเกอร์ ${ok} รูปแล้ว แตะเพื่อใช้งาน` : 'เพิ่มสติกเกอร์ไม่สำเร็จ');
}
async function saveToMyStickers(el) {
  const a = assets[el.assetId]; if (!a) return;
  try {
    let src = a.src;
    if (!/^data:image\/png/.test(src)) src = await imageFromBlob(await (await fetch(src)).blob(), { maxSide: 900, png: true });
    await idb.put('stickers', { id: uid(), src, created: Date.now() });
    toast('เก็บไว้ใน “สติกเกอร์ของฉัน” แล้ว');
    refreshMyStickers();
  } catch { toast('บันทึกไม่สำเร็จ'); }
}
$('#myAdd').onclick = () => $('#fileMy').click();
$('#fileMy').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) addMyStickers(fs); });
$('#myManage').onclick = () => {
  const g = $('#myGrid'); g.classList.toggle('managing');
  $('#myManage').textContent = g.classList.contains('managing') ? 'เสร็จ' : 'จัดการ';
};
try { $('#myAutoCut').checked = localStorage.getItem('story-autocut') === '1'; } catch { }
$('#myAutoCut').addEventListener('change', e => { try { localStorage.setItem('story-autocut', e.target.checked ? '1' : '0'); } catch { } });

function buildStickerSheet() {
  const types = [['📍', 'ตำแหน่ง', 'location'], ['@', 'กล่าวถึง', 'mention'], ['#', 'แฮชแท็ก', 'hashtag'],
    ['🕒', 'วันที่/เวลา', 'datetime'], ['📊', 'โพล', 'poll'], ['❓', 'คำถาม', 'question'],
    ['🔗', 'ลิงก์', 'link'], ['⏳', 'นับถอยหลัง', 'countdown'], ['🖼️', 'รูปภาพ', 'photo']];
  const box = $('#stkTypes');
  for (const [e, label, t] of types) {
    const b = document.createElement('button');
    b.className = 'stk-btn'; b.innerHTML = `<span class="e">${e}</span>${label}`;
    b.onclick = () => newSticker(t);
    box.append(b);
  }
  const tabs = $('#emojiTabs'), grid = $('#emojiGrid');
  const show = cat => {
    $$('.chip', tabs).forEach(c => c.classList.toggle('on', c.dataset.cat === cat));
    grid.innerHTML = '';
    for (const ch of EMOJI[cat].split(' ')) {
      const b = document.createElement('button'); b.textContent = ch; b.onclick = () => addEmoji(ch); grid.append(b);
    }
  };
  for (const cat of Object.keys(EMOJI)) {
    const c = document.createElement('button'); c.className = 'chip'; c.textContent = cat; c.dataset.cat = cat;
    c.onclick = () => show(cat); tabs.append(c);
  }
  show('ยอดนิยม');
}

// ===========================================================================
// พื้นหลัง
// ===========================================================================
function setBgAsset(id) {
  const a = assets[id];
  state.bg = { ...state.bg, type: a.kind, assetId: id, x: W / 2, y: H / 2, scale: 1, rot: 0, filter: defaultFilter() };
  selected = null;
  syncVideos();
  if (a.kind === 'video' && a.duration > 60) toast('วิดีโอยาวเกิน 60 วินาที ตอนบันทึกจะตัดเหลือ 60 วินาทีแรก', 3500);
  commit();
}
async function loadBgFile(file) {
  busy(file.type.startsWith('video') ? 'กำลังโหลดวิดีโอ...' : 'กำลังโหลดรูป...');
  try {
    if (file.type.startsWith('video')) setBgAsset(await registerVideo(file));
    else setBgAsset(await registerImage(await imageFromBlob(file)));
  } catch { toast('เปิดไฟล์นี้ไม่ได้'); }
  busy(null);
}
$('#fileBg').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) { closeSheets(); loadBgFile(f); } });

function setBgColor(c) { state.bg = { ...state.bg, type: 'color', color: c }; syncVideos(); commit(); markBgSheet(); }
function setBgGrad(g) { state.bg = { ...state.bg, type: 'gradient', grad: g }; syncVideos(); commit(); markBgSheet(); }
function markBgSheet() {
  $$('#bgColors .sw[data-c]').forEach(b => b.classList.toggle('on', state.bg.type === 'color' && b.dataset.c === state.bg.color));
  $$('#bgGrads button').forEach(b => b.classList.toggle('on', state.bg.type === 'gradient' && b.dataset.g === state.bg.grad.join()));
}
function buildBgSheet() {
  buildSwatches($('#bgColors'), setBgColor, () => state.bg.color, false);
  const gg = $('#bgGrads');
  for (const g of GRADIENTS) {
    const b = document.createElement('button');
    b.style.background = `linear-gradient(160deg, ${g[0]}, ${g[1]})`; b.dataset.g = g.join();
    b.onclick = () => setBgGrad(g);
    gg.append(b);
  }
  $('#gradApply').onclick = () => setBgGrad([$('#gradA').value, $('#gradB').value]);
  $('#bgGallery').onclick = () => $('#fileBg').click();
  $('#bgCamera').onclick = () => { closeSheets(); openCamera(); };
  $('#bgReset').onclick = () => {
    if (!isMediaBg()) { toast('ยังไม่มีรูปพื้นหลัง'); return; }
    Object.assign(state.bg, { x: W / 2, y: H / 2, scale: 1, rot: 0 }); commit();
  };
}

// ===========================================================================
// ฟิลเตอร์ (sheet)
// ===========================================================================
const fIds = { b: '#fB', c: '#fC', s: '#fS', t: '#fT' };
function openFilter() {
  if (!isMediaBg()) { toast('เลือกรูปหรือวิดีโอเป็นพื้นหลังก่อน จึงจะใช้ฟิลเตอร์ได้'); return; }
  openSheet('sheetFilter');
  buildPresetThumbs();
  syncFilterUI();
}
function buildPresetThumbs() {
  const box = $('#fPresets'); box.innerHTML = '';
  const a = assets[state.bg.assetId]; if (!a) return;
  const tw = 124, th = 220;
  const base = makeCanvas(tw, th), bx = base.getContext('2d');
  const s = Math.max(tw / a.w, th / a.h);
  bx.drawImage(a.el, (tw - a.w * s) / 2, (th - a.h * s) / 2, a.w * s, a.h * s);
  const src = bx.getImageData(0, 0, tw, th);
  for (const [key, pr] of Object.entries(PRESETS)) {
    const wrap_ = document.createElement('button');
    wrap_.className = 'preset'; wrap_.dataset.p = key;
    const c = makeCanvas(tw, th), x = c.getContext('2d');
    const d = new ImageData(new Uint8ClampedArray(src.data), tw, th);
    applyPixels(d.data, filterParams({ ...defaultFilter(), preset: key }));
    x.putImageData(d, 0, 0);
    wrap_.append(c, pr.name);
    wrap_.onclick = () => { state.bg.filter.preset = key; syncFilterUI(); requestRender(); commit(); };
    box.append(wrap_);
  }
}
function syncFilterUI() {
  const f = state.bg.filter;
  $$('#fPresets .preset').forEach(p => p.classList.toggle('on', p.dataset.p === f.preset));
  for (const [k, sel] of Object.entries(fIds)) { $(sel).value = f[k]; $(sel).nextElementSibling.textContent = f[k]; }
}
for (const [k, sel] of Object.entries(fIds)) {
  $(sel).addEventListener('input', e => { state.bg.filter[k] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; requestRender(); });
  $(sel).addEventListener('change', commit);
}
$('#fReset').onclick = () => { state.bg.filter = defaultFilter(); syncFilterUI(); commit(); };

// ===========================================================================
// เทมเพลต
// ===========================================================================
const T = (type, props) => ({ id: uid(), x: W / 2, y: H / 2, scale: 1, rot: 0, style: 0, ...props, type });
const gradBg = g => ({ ...defaultBg(), type: 'gradient', grad: g });
const TX = (text, font, size, color, y, extra = {}) => T('text', { text, font, size, color, style: 0, align: 'center', y, ...extra });
const TEMPLATES = [
  { name: 'ประกาศนัดซ้อม', make: () => ({ bg: gradBg(['#7b1e1e', '#d4a017']), strokes: [], elements: [
    T('emoji', { char: '🎼', size: 230, y: 420, rot: -.12 }),
    TX('ประกาศ!', 'Chonburi', 160, '#fff4c2', 660),
    TX('นัดซ้อมดนตรีไทย', 'Kanit', 92, '#fff4c2', 860, { style: 1 }),
    T('datetime', { ts: dayAt(1, 16, 30), style: 2, y: 1060 }),
    T('location', { text: 'ห้องดนตรีไทย', y: 1220 }),
    TX('มาให้ตรงเวลานะ 🙏', 'Itim', 74, '#ffffff', 1430),
  ] }) },
  { name: 'นับถอยหลังการแสดง', make: () => ({ bg: gradBg(['#141e30', '#243b55']), strokes: [], elements: [
    T('emoji', { char: '🪕', size: 200, y: 400, rot: .15 }),
    TX('การแสดงดนตรีไทย', 'Charm', 128, '#f5d76e', 620),
    T('countdown', { title: 'งานแสดงประจำปี', target: dayAt(7, 18, 0), y: 1000 }),
    T('hashtag', { text: 'ชมรมดนตรีไทย', style: 1, y: 1420 }),
  ] }) },
  { name: 'เพลงประจำสัปดาห์', make: () => ({ bg: gradBg(['#11998e', '#38ef7d']), strokes: [], elements: [
    TX('เพลงประจำสัปดาห์', 'Mitr', 84, '#ffffff', 560),
    TX('ลาวดวงเดือน', 'Kanit', 150, '#ffffff', 780, { style: 1, rot: -.05 }),
    T('emoji', { char: '🎵', size: 170, x: 860, y: 370, rot: .15 }),
    T('emoji', { char: '🎶', size: 150, x: 190, y: 960, rot: -.12 }),
    TX('ฝึกให้คล่องก่อนวันศุกร์นะ', 'Sriracha', 70, '#ffffff', 1140),
  ] }) },
  { name: 'ถาม-ตอบ', make: () => ({ bg: gradBg(['#4f5bd5', '#962fbf']), strokes: [], elements: [
    TX('ส่งคำถามมาได้เลย 💬', 'Kanit', 84, '#ffffff', 600),
    T('question', { question: 'อยากเรียนเครื่องดนตรีไทยชิ้นไหน?', placeholder: 'พิมพ์คำตอบ...', y: 920 }),
    T('mention', { text: 'thm.club', style: 0, y: 1300 }),
  ] }) },
  { name: 'โหวตเพลง', make: () => ({ bg: gradBg(['#f7971e', '#ffd200']), strokes: [], elements: [
    T('emoji', { char: '🗳️', size: 200, y: 470 }),
    TX('โหวตเพลงที่จะเล่น\nในงานโรงเรียน', 'Kanit', 88, '#3b1d00', 720),
    T('poll', { question: '', a: 'ลาวดวงเดือน', b: 'ค้างคาวกินกล้วย', y: 1010 }),
  ] }) },
  { name: 'คำคม', make: () => ({ bg: { ...defaultBg(), type: 'color', color: '#f4ecd8' }, strokes: [], elements: [
    T('emoji', { char: '🪷', size: 170, y: 640 }),
    TX('“ดนตรีไทย\nคือมรดกของแผ่นดิน”', 'Noto Serif Thai', 92, '#5b3a1a', 900),
    TX('— ชมรมดนตรีไทย ชสว.', 'Sarabun', 54, '#8a6d4b', 1130),
  ] }) },
];
async function openTemplates() {
  openSheet('sheetTemplate');
  const g = $('#tplGrid');
  if (g.childElementCount) return;
  await fontsReady;
  const full = makeCanvas(W, H), fx = full.getContext('2d');
  for (const t of TEMPLATES) {
    renderScene(fx, t.make());
    const th = makeCanvas(270, 480); th.getContext('2d').drawImage(full, 0, 0, 270, 480);
    const b = document.createElement('button');
    b.className = 'tcard';
    b.innerHTML = `<span class="thumb" style="background-image:url(${th.toDataURL('image/jpeg', .85)})"></span><span>${t.name}</span>`;
    b.onclick = async () => {
      if (hasContent() && !(await ask('ใช้เทมเพลตนี้?', 'งานที่ทำอยู่จะถูกแทนที่ (กดย้อนกลับได้)', 'ใช้เทมเพลต'))) return;
      closeSheets();
      state = t.make(); selected = null; drawDirty = true; syncVideos();
      commit();
    };
    g.append(b);
  }
}

// ===========================================================================
// ฉบับร่าง
// ===========================================================================
function usedAssetIds(st) {
  const s = new Set();
  if ((st.bg.type === 'image' || st.bg.type === 'video') && st.bg.assetId) s.add(st.bg.assetId);
  st.elements.forEach(e => e.type === 'image' && e.assetId && s.add(e.assetId));
  return [...s];
}
function packAssets(st) {
  const out = {};
  for (const id of usedAssetIds(st)) {
    const a = assets[id]; if (!a) continue;
    out[id] = a.kind === 'image' ? { kind: 'image', src: a.src } : { kind: 'video', blob: a.blob, duration: a.duration };
  }
  return out;
}
async function unpackAssets(rec) {
  for (const [id, a] of Object.entries(rec || {})) {
    try {
      if (a.kind === 'image') await registerImage(a.src, id);
      else await registerVideo(a.blob, id, a.duration);
    } catch { }
  }
}
function thumbOf() {
  const full = makeCanvas(W, H);
  const saved = selected; selected = null;
  renderScene(full.getContext('2d'));
  selected = saved;
  const t = makeCanvas(216, 384); t.getContext('2d').drawImage(full, 0, 0, 216, 384);
  return t.toDataURL('image/jpeg', .8);
}
function draftName() {
  const t = state.elements.find(e => e.type === 'text');
  return t ? t.text.split('\n')[0].slice(0, 30) : 'ไม่มีชื่อ';
}
async function saveDraft(asNew = false) {
  if (!hasContent()) { toast('ยังไม่มีอะไรให้บันทึก'); return; }
  if (asNew || !currentDraftId) currentDraftId = uid();
  try {
    await idb.put('drafts', { id: currentDraftId, name: draftName(), updated: Date.now(), thumb: thumbOf(), state: serialize(), assets: packAssets(state) });
    toast('บันทึกร่างแล้ว');
    if ($('#sheetDrafts').classList.contains('open')) refreshDrafts();
  } catch { toast('บันทึกไม่สำเร็จ (พื้นที่เก็บข้อมูลอาจเต็ม)'); }
}
async function loadDraftRecord(rec) {
  busy('กำลังเปิดฉบับร่าง...');
  await unpackAssets(rec.assets);
  state = JSON.parse(rec.state);
  selected = null; drawDirty = true;
  syncVideos(); resetHistory();
  busy(null);
}
async function refreshDrafts() {
  const g = $('#draftGrid');
  let list = [];
  try { list = (await idb.all('drafts')).filter(d => d.id !== '__autosave').sort((a, b) => b.updated - a.updated); } catch { }
  g.innerHTML = '';
  if (!list.length) { g.innerHTML = '<div class="empty">ยังไม่มีฉบับร่าง<br>กดปุ่ม 🔖 ด้านล่างเพื่อบันทึกงาน</div>'; return; }
  for (const d of list) {
    const c = document.createElement('div');
    c.className = 'tcard';
    const dt = new Date(d.updated);
    c.innerHTML = `<span class="thumb"></span><span class="nm"></span><span class="meta">${dt.getDate()} ${TH_MS[dt.getMonth()]} ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}${d.id === currentDraftId ? ' · กำลังแก้ไข' : ''}</span>
      <span class="acts"><button class="mini-btn" data-a="open">เปิด</button><button class="mini-btn ghost" data-a="del">ลบ</button></span>`;
    $('.thumb', c).style.backgroundImage = `url(${d.thumb})`;
    $('.nm', c).textContent = d.name;
    $('[data-a=open]', c).onclick = async () => {
      if (hasContent() && d.id !== currentDraftId && !(await ask('เปิดฉบับร่าง?', 'งานที่ยังไม่ได้บันทึกจะหายไป', 'เปิด'))) return;
      closeSheets();
      currentDraftId = d.id;
      await loadDraftRecord(d);
    };
    $('[data-a=del]', c).onclick = async () => {
      if (!(await ask('ลบฉบับร่างนี้?', `“${d.name}” จะถูกลบถาวร`, 'ลบ', true))) return;
      await idb.del('drafts', d.id);
      if (currentDraftId === d.id) currentDraftId = null;
      refreshDrafts();
    };
    g.append(c);
  }
}
$('#draftSaveNew').onclick = () => saveDraft(true);

let autosaveT;
function scheduleAutosave() {
  clearTimeout(autosaveT);
  autosaveT = setTimeout(async () => {
    try {
      if (!hasContent()) { await idb.del('drafts', '__autosave'); return; }
      await idb.put('drafts', { id: '__autosave', currentDraftId, updated: Date.now(), state: serialize(), assets: packAssets(state) });
    } catch { }
  }, 1500);
}

// ===========================================================================
// ส่งออก / แชร์
// ===========================================================================
function exportCanvas() {
  const c = makeCanvas(W, H);
  const saved = selected; selected = null;
  renderScene(c.getContext('2d'));
  selected = saved;
  return c;
}
function pickMime() {
  const list = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return list.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
}
async function exportVideo() {
  const a = assets[state.bg.assetId];
  if (!a || a.kind !== 'video') return null;
  if (!window.MediaRecorder || !cv.captureStream) { toast('เบราว์เซอร์นี้บันทึกวิดีโอไม่ได้'); return null; }
  const mime = pickMime();
  const v = a.el;
  const stream = cv.captureStream(30);
  try {
    if (!a.audioDest) {
      const AC = window.AudioContext || window.webkitAudioContext;
      a.ac = new AC();
      a.audioDest = a.ac.createMediaStreamDestination();
      a.ac.createMediaElementSource(v).connect(a.audioDest);
    }
    await a.ac.resume();
    a.audioDest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    v.muted = false;
  } catch { }
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8e6 } : undefined);
  const chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const stopped = new Promise(r => rec.onstop = r);
  const saved = selected; selected = null; exporting = true;
  v.pause(); v.loop = false;
  try { v.currentTime = 0; await new Promise(r => { v.onseeked = r; setTimeout(r, 800); }); } catch { }
  const dur = Math.min(60, isFinite(v.duration) && v.duration > 0 ? v.duration : (a.duration || 60));
  rec.start(250);
  await v.play().catch(() => {});
  await new Promise(res => {
    const t0 = performance.now();
    const iv = setInterval(() => {
      const el = Math.max(v.currentTime, 0);
      busy(`กำลังบันทึกวิดีโอ... ${Math.min(100, Math.round(el / dur * 100))}%`);
      if (el >= dur - .05 || v.ended || performance.now() - t0 > dur * 1000 + 3000) { clearInterval(iv); res(); }
    }, 200);
  });
  rec.stop(); await stopped;
  v.muted = true; v.loop = true; v.play().catch(() => {});
  exporting = false; selected = saved; requestRender();
  stream.getVideoTracks().forEach(t => t.stop());
  return new Blob(chunks, { type: (rec.mimeType || mime || 'video/webm').split(';')[0] });
}
const extOf = blob => /mp4/.test(blob.type) ? 'mp4' : /webm/.test(blob.type) ? 'webm' : /jpeg/.test(blob.type) ? 'jpg' : 'png';

async function doDownload(kind) {
  closeSheets();
  if (kind === 'video') {
    busy('กำลังเตรียมวิดีโอ...');
    const b = await exportVideo(); busy(null);
    if (b) { downloadBlob(b, `story-${stamp()}.${extOf(b)}`); toast('ดาวน์โหลดวิดีโอแล้ว'); }
    return;
  }
  const b = await canvasBlob(exportCanvas(), kind === 'jpg' ? 'image/jpeg' : 'image/png', .93);
  downloadBlob(b, `story-${stamp()}.${extOf(b)}`);
  toast('ดาวน์โหลดรูปแล้ว');
}
async function shareBlob(blob) {
  const file = new File([blob], `story-${stamp()}.${extOf(blob)}`, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Story' }); return; }
    catch (e) {
      if (e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') {
        // หมดสิทธิ์ user gesture (เช่น หลังบันทึกวิดีโอนาน) → ให้กดอีกครั้ง
        if (await ask('ไฟล์พร้อมแล้ว', 'กดแชร์เพื่อส่งต่อไปยังแอปอื่น', 'แชร์')) return shareBlob(blob);
        return;
      }
    }
  }
  downloadBlob(blob, file.name);
  toast('อุปกรณ์นี้แชร์ตรงไม่ได้ จึงดาวน์โหลดไฟล์ให้แทน', 3200);
}
async function doShare() {
  if (state.bg.type === 'video') {
    busy('กำลังเตรียมวิดีโอ...');
    const b = await exportVideo(); busy(null);
    if (b) shareBlob(b);
    return;
  }
  shareBlob(await canvasBlob(exportCanvas(), 'image/png'));
}
$$('[data-dl]').forEach(b => b.onclick = () => doDownload(b.dataset.dl));

// ===========================================================================
// กล้อง
// ===========================================================================
const cam = { stream: null, facing: 'environment', mode: 'photo', rec: null, chunks: [], t0: 0, timer: null };
async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) { toast('อุปกรณ์/เบราว์เซอร์นี้ใช้กล้องไม่ได้ (ต้องเปิดผ่าน https)'); return; }
  $('#camera').hidden = false;
  await startCam();
}
async function startCam() {
  stopCamStream();
  const video = { facingMode: cam.facing, width: { ideal: 1920 }, height: { ideal: 1080 } };
  try {
    cam.stream = await navigator.mediaDevices.getUserMedia({ video, audio: cam.mode === 'video' });
  } catch {
    try { cam.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false }); }
    catch { toast('เปิดกล้องไม่ได้ กรุณาอนุญาตการใช้กล้อง'); closeCamera(); return; }
  }
  const v = $('#camVideo');
  v.srcObject = cam.stream;
  v.classList.toggle('mirror', cam.facing === 'user');
  v.play().catch(() => {});
}
function stopCamStream() { cam.stream?.getTracks().forEach(t => t.stop()); cam.stream = null; }
function closeCamera() {
  if (cam.rec && cam.rec.state === 'recording') { cam.discard = true; cam.rec.stop(); }
  stopCamStream();
  clearInterval(cam.timer); $('#camTimer').textContent = '';
  $('#camShutter').classList.remove('rec');
  $('#camera').hidden = true;
}
$('#camClose').onclick = closeCamera;
$('#camFlip').onclick = () => { cam.facing = cam.facing === 'user' ? 'environment' : 'user'; startCam(); };
$$('.cam-modes button').forEach(b => b.onclick = () => {
  if (cam.rec && cam.rec.state === 'recording') return;
  cam.mode = b.dataset.m;
  $$('.cam-modes button').forEach(x => x.classList.toggle('on', x === b));
  $('#camShutter').classList.toggle('video', cam.mode === 'video');
  startCam();
});
$('#camShutter').onclick = async () => {
  const v = $('#camVideo');
  if (!cam.stream || !v.videoWidth) return;
  if (cam.mode === 'photo') {
    const c = makeCanvas(v.videoWidth, v.videoHeight), x = c.getContext('2d');
    if (cam.facing === 'user') { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(v, 0, 0);
    closeCamera();
    setBgAsset(await registerImage(c.toDataURL('image/jpeg', .92)));
    return;
  }
  // วิดีโอ: กดเริ่ม / กดหยุด
  if (cam.rec && cam.rec.state === 'recording') { cam.rec.stop(); return; }
  if (!window.MediaRecorder) { toast('เบราว์เซอร์นี้อัดวิดีโอไม่ได้'); return; }
  const mime = pickMime();
  cam.rec = new MediaRecorder(cam.stream, mime ? { mimeType: mime } : undefined);
  cam.chunks = []; cam.discard = false;
  cam.rec.ondataavailable = e => e.data.size && cam.chunks.push(e.data);
  cam.rec.onstop = async () => {
    const dur = (performance.now() - cam.t0) / 1000;
    clearInterval(cam.timer);
    if (cam.discard) return;
    const blob = new Blob(cam.chunks, { type: (cam.rec.mimeType || 'video/webm').split(';')[0] });
    closeCamera();
    try { setBgAsset(await registerVideo(blob, uid(), dur)); } catch { toast('เปิดวิดีโอไม่ได้'); }
  };
  cam.rec.start(250);
  cam.t0 = performance.now();
  $('#camShutter').classList.add('rec');
  cam.timer = setInterval(() => {
    const s = Math.floor((performance.now() - cam.t0) / 1000);
    $('#camTimer').textContent = `● ${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
    if (s >= 60) cam.rec.stop();
  }, 250);
};

// ===========================================================================
// ปุ่มหลัก + คีย์ลัด + ลากวาง/วาง
// ===========================================================================
const ACTIONS = {
  text: () => openText(null),
  sticker: () => { openSheet('sheetSticker'); refreshMyStickers(); },
  draw: openDraw,
  filter: openFilter,
  bg: () => { openSheet('sheetBg'); markBgSheet(); },
  template: openTemplates,
  drafts: () => { openSheet('sheetDrafts'); refreshDrafts(); },
};
$$('[data-act]').forEach(b => b.onclick = () => ACTIONS[b.dataset.act]());
$('#btnUndo').onclick = undo;
$('#btnRedo').onclick = redo;
$('#btnNew').onclick = async () => {
  if (hasContent() && !(await ask('เริ่มใหม่?', 'งานที่ยังไม่ได้บันทึกจะหายไป', 'เริ่มใหม่', true))) return;
  state = blankState(); selected = null; drawDirty = true; currentDraftId = null;
  syncVideos(); resetHistory();
};
$('#btnCamera').onclick = openCamera;
$('#btnGallery').onclick = () => $('#fileBg').click();
$('#btnSaveDraft').onclick = () => saveDraft(false);
$('#btnDownload').onclick = () => { $('#dlVideo').hidden = state.bg.type !== 'video'; openSheet('sheetDownload'); };
$('#btnShare').onclick = doShare;

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (picker) return stopPick();
    if (!$('#modal').hidden) return closeModal(null);
    if ($('.sheet.open')) return closeSheets();
    if (mode === 'text') return closeText();
    if (mode === 'draw') return setMode('main');
    selected = null; updateCtxBar(); requestRender(); return;
  }
  if (mode === 'text' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); closeText(); return; }
  if (isTyping()) return;
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
  else if (mod && e.key.toLowerCase() === 'd' && selected) { e.preventDefault(); duplicate(selected); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && selected && mode === 'main') { e.preventDefault(); removeEl(selected); commit(); }
  else if (mode === 'main' && selected && e.key.startsWith('Arrow')) {
    e.preventDefault();
    const s = e.shiftKey ? 20 : 4;
    if (e.key === 'ArrowLeft') selected.x -= s; if (e.key === 'ArrowRight') selected.x += s;
    if (e.key === 'ArrowUp') selected.y -= s; if (e.key === 'ArrowDown') selected.y += s;
    requestRender(); clearTimeout(wheelT); wheelT = setTimeout(commit, 400);
  }
});
document.addEventListener('paste', e => {
  if (isTyping()) return;
  const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
  if (!item) return;
  e.preventDefault();
  const f = item.getAsFile();
  if (isMediaBg()) addPhotoSticker(f); else loadBgFile(f);
});
const frame = $('#frame');
frame.addEventListener('dragover', e => e.preventDefault());
frame.addEventListener('drop', e => {
  e.preventDefault();
  const f = e.dataTransfer.files[0]; if (!f) return;
  if (f.type.startsWith('video')) loadBgFile(f);
  else if (f.type.startsWith('image')) {
    if (isMediaBg()) { addPhotoSticker(f); toast('เพิ่มเป็นสติกเกอร์แล้ว'); } else loadBgFile(f);
  }
});
window.addEventListener('resize', () => { if (mode === 'text') applyTextStyle(); requestRender(); });

// ===========================================================================
// เริ่มต้น
// ===========================================================================
let fontsReady;
function preloadFonts() {
  fontsReady = new Promise(res => {
    const go = () => Promise.all([
      ...FONTS.map(f => document.fonts.load(`${f.w} 40px "${f.id}"`, 'กขabc')),
      ...[400, 500, 600, 700].map(w => document.fonts.load(`${w} 40px "Kanit"`, 'กขabc')),
    ]).catch(() => {}).then(() => { requestRender(); res(); });
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  });
  document.fonts?.addEventListener?.('loadingdone', requestRender);
}

function init() {
  $$('[data-icon]').forEach(b => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)));
  $('#btnShare').insertAdjacentHTML('beforeend', icon('send'));

  // ฟอนต์ + สีของโหมดข้อความ
  const fb = $('#tFonts');
  for (const f of FONTS) {
    const b = document.createElement('button');
    b.className = 'chip'; b.textContent = f.id === 'Noto Serif Thai' ? 'Serif' : f.id; b.dataset.font = f.id;
    b.style.fontFamily = `"${f.id}"`; b.style.fontWeight = f.w;
    b.onclick = () => { textDraft.font = f.id; applyTextStyle(); document.fonts.load(`${f.w} 40px "${f.id}"`, 'กข').then(requestRender); };
    fb.append(b);
  }
  buildSwatches($('#tColors'), c => { textDraft.color = c; applyTextStyle(); }, () => textDraft?.color);

  // เครื่องมือวาด
  const tb = $('#dTools');
  for (const [ic, tool, label] of DRAW_TOOLS) {
    const b = document.createElement('button');
    b.dataset.tool = tool; b.title = label; b.innerHTML = icon(ic);
    b.onclick = () => { draw.tool = tool; updateDrawUI(); };
    tb.append(b);
  }
  buildSwatches($('#dColors'), c => { draw.color = c; if (draw.tool === 'eraser') draw.tool = 'pen'; updateDrawUI(); }, () => draw.color);

  buildStickerSheet();
  buildBgSheet();
  preloadFonts();
  resetHistory();
  requestAnimationFrame(loop);

  // กู้งานล่าสุดที่บันทึกอัตโนมัติ
  idb.get('drafts', '__autosave').then(async rec => {
    if (!rec || hasContent()) return;
    await loadDraftRecord(rec);
    currentDraftId = rec.currentDraftId || null;
    toast('เปิดงานล่าสุดที่ทำค้างไว้แล้ว');
  }).catch(() => {});
}
init();

})();
