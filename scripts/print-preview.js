// =====================================================
// 🖨️ หน้าตัวอย่างก่อนพิมพ์ (Print Preview) สำหรับโน้ตที่สร้างด้วย thm.js
// ใช้: <script src="../scripts/print-preview.js"></script>  (วางหลัง thm.js)
//   - กด Ctrl+P (หรือ ⌘+P) เพื่อเปิดหน้าตัวอย่าง / กด Ctrl+P อีกครั้งในหน้าตัวอย่างเพื่อพิมพ์จริง
//   - เลือกกระดาษ A4/A5 แนวตั้ง/แนวนอน จำนวนคอลัมน์ ขนาดโน้ต จัดซ้าย/กลาง/ขวา/เต็ม ระยะขอบ
//   - คลิกบรรทัดในหน้ากระดาษแล้วกด Enter เพื่อเคาะเลื่อนลง 1 บรรทัด, Backspace เลื่อนกลับ
//     Ctrl+Enter ขึ้นคอลัมน์ใหม่, Shift+Enter ขึ้นหน้าใหม่, ↑ ↓ เลือกบรรทัดก่อน/ถัดไป
//   - การตั้งค่าและการเคาะบรรทัดบันทึกไว้ในเครื่อง (localStorage) แยกตามหน้า
// =====================================================
(function () {
  const KEY = 'printPreview:' + location.pathname;
  const PAPER = { A4: [210, 297], A5: [148, 210] };
  const LINE_EM = 1.7; // ความสูง 1 บรรทัดว่าง (em ของขนาดโน้ต)

  const DEFAULTS = {
    paper: 'A4', orient: 'portrait', cols: 1, font: 20, align: 'center', margin: 12,
    noteAlign: 'left', noteGap: 0,
    header: true, headerText: '', pageNo: true, lineNo: true, zoom: 0, breaks: {}
  };
  let st = load();
  let items = [];
  let sel = -1;
  let root = null, sheetsEl = null, zoomEl = null, pageStyle = null;

  function load() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    return Object.assign({}, DEFAULTS, s, { breaks: s.breaks || {} });
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  // ---------- ข้อความหัวเรื่อง: ข้อความระหว่าง <hr> อันแรกกับอันที่สอง ----------
  function pageHeading() {
    const hrs = document.querySelectorAll('body > hr');
    let t = '';
    if (hrs.length >= 2) {
      for (let n = hrs[0].nextSibling; n && n !== hrs[1]; n = n.nextSibling) {
        if (n.nodeType === 3) t += n.textContent.trim() + ' ';
      }
    }
    return t.trim();
  }

  // ---------- เก็บรายการชื่อเพลงและแถวโน้ตจาก #thm ----------
  function collect() {
    const thm = document.getElementById('thm');
    const out = [];
    let t = 0, pendPage = false;
    (function walk(nodes) {
      for (const n of nodes) {
        if (n.nodeType !== 1) continue;
        const tag = n.tagName;
        if (tag === 'A' && n.name) {
          out.push({ type: 'title', html: n.innerHTML, keep: true, page: pendPage });
          pendPage = false;
        } else if (tag === 'TABLE') {
          t++;
          for (const tr of n.rows) {
            const label = tr.cells.length === 1 && !!tr.querySelector('small');
            const back = tr.textContent.includes('กลับต้น'); // ติดกับบรรทัดก่อนหน้าเสมอ
            out.push({ type: 'row', table: t, tr, keep: label, keepPrev: back, page: pendPage });
            pendPage = false;
          }
        } else if (tag === 'PAGE') {
          pendPage = true;
          walk(n.childNodes);
        } else {
          walk(n.childNodes);
        }
      }
    })(thm ? thm.childNodes : []);
    return out;
  }

  // ---------- สร้างหน้าต่างตัวอย่าง ----------
  function build() {
    const css = document.createElement('style');
    css.textContent = `
#ppRoot{position:fixed;inset:0;z-index:2147483000;display:flex;background:#6b6b6b;font:14px/1.4 system-ui,'Sarabun',sans-serif;color:#222}
#ppRoot[hidden]{display:none!important}
#ppRoot .pp-bar{width:270px;flex:none;overflow:auto;background:#f4f4f4;border-right:1px solid #bbb;padding:12px 14px;box-sizing:border-box}
#ppRoot .pp-bar h3{margin:0 0 8px;font-size:17px;display:flex;justify-content:space-between;align-items:center}
#ppRoot .pp-sec{border-top:1px solid #ddd;padding:8px 0}
#ppRoot .pp-sec>b{display:block;font-size:12px;color:#666;margin-bottom:5px}
#ppRoot .pp-seg{display:flex;flex-wrap:wrap;gap:4px}
#ppRoot .pp-seg button,#ppRoot .pp-btn{border:1px solid #aaa;background:#fff;border-radius:6px;padding:4px 9px;cursor:pointer;font:inherit;color:#222}
#ppRoot .pp-seg button.on{background:#2f6fde;border-color:#2f6fde;color:#fff}
#ppRoot .pp-btn:disabled{opacity:.4;cursor:default}
#ppRoot .pp-btn.primary{background:#2f6fde;border-color:#2f6fde;color:#fff;font-weight:bold;padding:7px 12px}
#ppRoot .pp-row{display:flex;align-items:center;gap:8px;margin:3px 0}
#ppRoot .pp-row input[type=range]{flex:1;min-width:0}
#ppRoot .pp-row input[type=text]{flex:1;min-width:0;padding:3px 5px;font:inherit}
#ppRoot .pp-hint{font-size:12px;color:#666;line-height:1.5}
#ppRoot .pp-hint kbd{background:#fff;border:1px solid #bbb;border-radius:3px;padding:0 3px;font-size:11px}
#ppRoot .pp-main{flex:1;overflow:auto;padding:20px}
#ppRoot .pp-zoom{margin:0 auto;overflow:hidden}
#ppRoot .pp-sheets{transform-origin:0 0;width:max-content}
.pp-sheet{background:#fff;color:#000;box-shadow:0 2px 12px rgba(0,0,0,.45);margin:0 auto 20px;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative}
.pp-head{text-align:center;font-weight:bold;font-size:calc(var(--pp-font) * 1.15);margin-bottom:.4em;flex:none}
.pp-body{flex:1;min-height:0;display:flex;gap:7mm}
.pp-col{flex:1 1 0;min-width:0;height:100%;overflow:hidden}
.pp-ln .pp-col{padding-left:calc(var(--pp-font) * 1.2)}
.pp-foot{flex:none;text-align:center;font-size:11px;padding-top:2mm}
.pp-title{font-weight:bold;font-size:calc(var(--pp-font) * 1.05);margin:.5em 0 .15em;cursor:pointer}
.pp-col>.pp-title:first-child{margin-top:0}
.pp-sheet table{border-collapse:collapse;font-size:var(--pp-font)!important;color:#000!important;background:transparent!important}
.pp-sheet td{font-size:var(--pp-font)!important;color:inherit!important;background:transparent!important;border-color:#000!important;cursor:pointer}
.pp-a-left table{width:auto!important;margin-right:auto}
.pp-a-center table{width:auto!important;margin:0 auto}
.pp-a-right table{width:auto!important;margin-left:auto}
.pp-a-full table{width:100%!important}
.pp-n-left tr:not(.pp-label) td{text-align:left!important}
.pp-n-center tr:not(.pp-label) td{text-align:center!important;padding-left:calc(1px + var(--pp-gap))!important}
.pp-n-right tr:not(.pp-label) td{text-align:right!important}
.pp-sheet tr:not(.pp-label) td{letter-spacing:var(--pp-gap)}
.pp-sheet tr.pp-back td{text-align:right!important;padding-right:0!important}
.pp-a-center .pp-title{text-align:center}.pp-a-right .pp-title{text-align:right}
.pp-ln td[data-line]{position:relative}
.pp-ln td[data-line]::before{content:attr(data-line);position:absolute;right:100%;top:50%;transform:translateY(-50%);margin-right:.35em;font-size:.55em;opacity:.55;white-space:nowrap;letter-spacing:0}
.pp-space{background:repeating-linear-gradient(45deg,transparent 0 6px,rgba(47,111,222,.12) 6px 12px)}
.pp-sel{outline:2px solid #2f6fde!important;outline-offset:-1px}
.pp-space.pp-sel{outline-style:dashed!important}
.pp-wide{box-shadow:inset -3px 0 0 #e33}
@media (max-width:700px){#ppRoot{flex-direction:column}#ppRoot .pp-bar{width:auto;max-height:42vh;border-right:0;border-bottom:1px solid #bbb}}
@media print{
  body.pp-open>*:not(#ppRoot){display:none!important}
  body.pp-open{margin:0!important;padding:0!important;background:#fff!important;font-size:0!important;line-height:0!important}
  #ppRoot{position:static!important;display:block!important;background:none!important}
  #ppRoot .pp-bar{display:none!important}
  #ppRoot .pp-main{overflow:visible!important;padding:0!important}
  #ppRoot .pp-zoom{width:auto!important;height:auto!important;overflow:visible!important}
  #ppRoot .pp-sheets{transform:none!important}
  .pp-sheet{margin:0!important;box-shadow:none!important;break-after:page}
  .pp-sheet:last-child{break-after:auto}
  .pp-sel{outline:none!important}.pp-space{background:none!important}.pp-wide{box-shadow:none!important}
}`;
    document.head.appendChild(css);

    root = document.createElement('div');
    root.id = 'ppRoot';
    root.hidden = true;
    root.innerHTML = `
<div class="pp-bar">
  <h3>🖨️ ตัวอย่างก่อนพิมพ์ <button class="pp-btn" data-act="close" title="ปิด (Esc)">✕</button></h3>
  <div class="pp-row" style="margin-bottom:8px"><button class="pp-btn primary" data-act="print" style="flex:1">🖨️ พิมพ์ (Ctrl+P)</button></div>
  <div class="pp-sec"><b>กระดาษ</b>
    <div class="pp-seg" data-k="paper"><button data-v="A4">A4</button><button data-v="A5">A5</button></div>
    <div class="pp-seg" data-k="orient" style="margin-top:4px"><button data-v="portrait">▯ แนวตั้ง</button><button data-v="landscape">▭ แนวนอน</button></div>
  </div>
  <div class="pp-sec"><b>จำนวนคอลัมน์</b>
    <div class="pp-seg" data-k="cols" data-num><button data-v="1">1</button><button data-v="2">2</button><button data-v="3">3</button><button data-v="4">4</button></div>
  </div>
  <div class="pp-sec"><b>ขนาดตัวโน้ต</b>
    <div class="pp-row"><input type="range" min="8" max="40" step="1" data-k="font"><span data-show="font"></span>px</div>
  </div>
  <div class="pp-sec"><b>จัดตาราง</b>
    <div class="pp-seg" data-k="align"><button data-v="left">⇤ ซ้าย</button><button data-v="center">↔ กลาง</button><button data-v="right">⇥ ขวา</button><button data-v="full">▭ เต็ม</button></div>
  </div>
  <div class="pp-sec"><b>จัดตัวโน้ตในห้อง</b>
    <div class="pp-seg" data-k="noteAlign"><button data-v="left">⇤ ซ้าย</button><button data-v="center">↔ กลาง</button><button data-v="right">⇥ ขวา</button></div>
    <div class="pp-row" style="margin-top:4px">ระยะห่างโน้ต <input type="range" min="0" max="1" step="0.05" data-k="noteGap"><span data-show="noteGap"></span></div>
  </div>
  <div class="pp-sec"><b>ระยะขอบกระดาษ</b>
    <div class="pp-row"><input type="range" min="4" max="30" step="1" data-k="margin"><span data-show="margin"></span>mm</div>
  </div>
  <div class="pp-sec"><b>แสดง</b>
    <div class="pp-row"><label><input type="checkbox" data-k="header"> หัวกระดาษ</label></div>
    <div class="pp-row"><input type="text" data-k="headerText" placeholder="ข้อความหัวกระดาษ"></div>
    <div class="pp-row"><label><input type="checkbox" data-k="pageNo"> เลขหน้า</label> <label><input type="checkbox" data-k="lineNo"> เลขบรรทัด</label></div>
  </div>
  <div class="pp-sec"><b>บรรทัดที่เลือก <span data-show="sel"></span></b>
    <div class="pp-seg">
      <button class="pp-btn" data-act="down" title="Enter">↵ เคาะลง</button>
      <button class="pp-btn" data-act="up" title="Backspace">⌫ เคาะขึ้น</button>
      <button class="pp-btn" data-act="col" title="Ctrl+Enter">⇥ ขึ้นคอลัมน์ใหม่</button>
      <button class="pp-btn" data-act="page" title="Shift+Enter">📄 ขึ้นหน้าใหม่</button>
    </div>
    <div class="pp-hint" style="margin-top:6px">คลิกบรรทัดหรือชื่อเพลงบนกระดาษเพื่อเลือก แล้วกด
      <kbd>Enter</kbd> เคาะลง · <kbd>Backspace</kbd> เคาะขึ้น · <kbd>Ctrl+Enter</kbd> คอลัมน์ใหม่ ·
      <kbd>Shift+Enter</kbd> หน้าใหม่ · <kbd>↑</kbd><kbd>↓</kbd> เลือกบรรทัด</div>
    <div class="pp-row" style="margin-top:6px"><button class="pp-btn" data-act="reset" style="flex:1">↺ ล้างการเคาะบรรทัดทั้งหมด</button></div>
  </div>
  <div class="pp-sec"><b>ซูมหน้าจอ</b>
    <div class="pp-row"><input type="range" min="25" max="200" step="5" data-k="zoom"><span data-show="zoom"></span>%
      <button class="pp-btn" data-act="fit">พอดีจอ</button></div>
    <div class="pp-hint"><span data-show="pages"></span> · ขอบแดงด้านขวา = ตารางกว้างเกินคอลัมน์ ลองลดขนาดโน้ตหรือจำนวนคอลัมน์</div>
  </div>
</div>
<div class="pp-main"><div class="pp-zoom"><div class="pp-sheets"></div></div></div>`;
    document.body.appendChild(root);
    sheetsEl = root.querySelector('.pp-sheets');
    zoomEl = root.querySelector('.pp-zoom');

    // ปุ่มตัวเลือก
    root.querySelectorAll('.pp-seg[data-k]').forEach(seg => {
      seg.addEventListener('click', e => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        st[seg.dataset.k] = 'num' in seg.dataset ? +b.dataset.v : b.dataset.v;
        changed();
      });
    });
    root.querySelectorAll('input[data-k]').forEach(inp => {
      const ev = inp.type === 'range' || inp.type === 'text' ? 'input' : 'change';
      inp.addEventListener(ev, () => {
        const k = inp.dataset.k;
        st[k] = inp.type === 'checkbox' ? inp.checked : inp.type === 'range' ? +inp.value : inp.value;
        if (k === 'zoom') { applyZoom(); syncUI(); save(); } else changed();
      });
    });
    root.querySelector('.pp-bar').addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (b) act(b.dataset.act);
    });
    sheetsEl.addEventListener('click', e => {
      const n = e.target.closest('[data-idx]');
      select(n ? +n.dataset.idx : -1);
    });
  }

  function act(a) {
    if (a === 'close') return close();
    if (a === 'print') return doPrint();
    if (a === 'fit') { st.zoom = 0; applyZoom(); syncUI(); save(); return; }
    if (a === 'reset') { st.breaks = {}; return changed(); }
    if (sel < 0) return;
    const b = st.breaks[sel] || {};
    if (a === 'down') b.blank = (b.blank || 0) + 1;
    if (a === 'up') {
      if (b.blank > 0) b.blank--;
      else if (b.brk) delete b.brk;
    }
    if (a === 'col') b.brk = b.brk === 'col' ? '' : 'col';
    if (a === 'page') b.brk = b.brk === 'page' ? '' : 'page';
    if (!b.blank) delete b.blank;
    if (!b.brk) delete b.brk;
    if (Object.keys(b).length) st.breaks[sel] = b; else delete st.breaks[sel];
    changed();
  }

  function changed() { save(); layout(); syncUI(); }

  function syncUI() {
    root.querySelectorAll('.pp-seg[data-k]').forEach(seg => {
      seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', String(st[seg.dataset.k]) === b.dataset.v));
    });
    root.querySelectorAll('input[data-k]').forEach(inp => {
      const k = inp.dataset.k;
      if (inp.type === 'checkbox') inp.checked = !!st[k];
      else if (k === 'zoom') inp.value = Math.round(currentZoom() * 100);
      else if (document.activeElement !== inp) inp.value = st[k];
    });
    const show = (k, v) => { const el = root.querySelector(`[data-show="${k}"]`); if (el) el.textContent = v; };
    show('font', st.font);
    show('margin', st.margin);
    show('noteGap', st.noteGap ? '+' + Math.round(st.noteGap * 100) + '%' : 'ปกติ');
    show('zoom', Math.round(currentZoom() * 100));
    show('pages', 'ทั้งหมด ' + sheetsEl.children.length + ' หน้า');
    const b = st.breaks[sel] || {};
    show('sel', sel < 0 ? '(ยังไม่ได้เลือก)' :
      [b.blank ? `เคาะ ${b.blank} บรรทัด` : '', b.brk === 'col' ? 'คอลัมน์ใหม่' : '', b.brk === 'page' ? 'หน้าใหม่' : '']
        .filter(Boolean).join(' · '));
    root.querySelectorAll('[data-act=down],[data-act=up],[data-act=col],[data-act=page]').forEach(btn => (btn.disabled = sel < 0));
  }

  // ---------- จัดหน้า ----------
  function dims() {
    const [a, b] = PAPER[st.paper] || PAPER.A4;
    return st.orient === 'landscape' ? [b, a] : [a, b];
  }

  function layout() {
    const [w, h] = dims();
    sheetsEl.innerHTML = '';
    sheetsEl.style.setProperty('--pp-font', st.font + 'px');
    sheetsEl.style.setProperty('--pp-gap', (st.noteGap || 0) + 'em');
    const cls = 'pp-sheet pp-a-' + st.align + ' pp-n-' + (st.noteAlign || 'left') + (st.lineNo ? ' pp-ln' : '');
    const headText = (st.headerText || '').trim() || pageHeading();

    let sheet, cols, col, colIdx, placed, pageHas;
    const newPage = () => {
      sheet = document.createElement('div');
      sheet.className = cls;
      Object.assign(sheet.style, { width: w + 'mm', height: h + 'mm', padding: st.margin + 'mm' });
      if (st.header && headText && !sheetsEl.children.length) {
        const hd = document.createElement('div');
        hd.className = 'pp-head';
        hd.textContent = headText;
        sheet.appendChild(hd);
      }
      const body = document.createElement('div');
      body.className = 'pp-body';
      cols = [];
      for (let i = 0; i < st.cols; i++) {
        const c = document.createElement('div');
        c.className = 'pp-col';
        body.appendChild(c);
        cols.push(c);
      }
      sheet.appendChild(body);
      if (st.pageNo) {
        const ft = document.createElement('div');
        ft.className = 'pp-foot';
        ft.textContent = ' '; // จองความสูงไว้ก่อนใส่เลขหน้า
        sheet.appendChild(ft);
      }
      sheetsEl.appendChild(sheet);
      colIdx = 0; col = cols[0]; placed = []; pageHas = false;
    };
    const nextCol = () => {
      if (++colIdx >= cols.length) newPage();
      else { col = cols[colIdx]; placed = []; }
    };
    const render = idx => {
      const it = items[idx], b = st.breaks[idx] || {}, nodes = [];
      if (b.blank > 0) {
        const sp = document.createElement('div');
        sp.className = 'pp-space';
        sp.style.height = (b.blank * LINE_EM) + 'em';
        sp.style.fontSize = 'var(--pp-font)';
        sp.dataset.idx = idx;
        col.appendChild(sp);
        nodes.push(sp);
      }
      if (it.type === 'title') {
        const d = document.createElement('div');
        d.className = 'pp-title';
        d.innerHTML = it.html;
        d.dataset.idx = idx;
        col.appendChild(d);
        nodes.push(d);
      } else {
        let tb = col.lastElementChild;
        if (!(tb && tb.tagName === 'TABLE' && tb.dataset.t == it.table)) {
          tb = document.createElement('table');
          tb.dataset.t = it.table;
          tb.appendChild(document.createElement('tbody'));
          col.appendChild(tb);
          nodes.push(tb);
        }
        const tr = it.tr.cloneNode(true);
        tr.dataset.idx = idx;
        if (it.keepPrev) tr.classList.add('pp-back'); // แถวกลับต้น
        if (it.keep || it.keepPrev) tr.classList.add('pp-label'); // หัวข้อท่อน / กลับต้น ไม่ต้องจัดตาม
        tb.tBodies[0].appendChild(tr);
        nodes.push(tr);
      }
      pageHas = true;
      return nodes;
    };
    const overflow = () => col.scrollHeight > col.clientHeight + 1;

    newPage();
    items.forEach((it, idx) => {
      const brk = (st.breaks[idx] && st.breaks[idx].brk) || (it.page ? 'page' : '');
      if (brk === 'page' && pageHas) newPage();
      else if (brk === 'col' && placed.length) nextCol();

      placed.push({ idx, keep: it.keep, nodes: render(idx) });
      if (overflow() && placed.length > 1) {
        // ย้ายไปคอลัมน์ถัดไป พร้อมชื่อเพลง/หัวข้อท่อนที่อยู่ท้ายคอลัมน์ (ไม่ให้หัวข้อค้างอยู่ตัวเดียว)
        let start = placed.length - 1;
        if (items[placed[start].idx].keepPrev && start > 1) start--;
        while (start > 0 && placed[start - 1].keep) start--;
        if (start === 0) start = placed.length - 1;
        const moving = placed.splice(start);
        moving.slice().reverse().forEach(p => p.nodes.slice().reverse().forEach(n => n.remove()));
        nextCol();
        moving.forEach(p => { p.nodes = render(p.idx); placed.push(p); });
      }
    });

    // เลขหน้า และเตือนตารางกว้างเกินคอลัมน์
    const total = sheetsEl.children.length;
    [...sheetsEl.children].forEach((s, i) => {
      const ft = s.querySelector('.pp-foot');
      if (ft) ft.textContent = total > 1 ? `${i + 1} / ${total}` : ' ';
      s.querySelectorAll('.pp-col').forEach(c => c.classList.toggle('pp-wide', c.scrollWidth > c.clientWidth + 1));
    });
    markSel();
    applyZoom();
    updatePageRule();
  }

  function markSel() {
    sheetsEl.querySelectorAll('.pp-sel').forEach(n => n.classList.remove('pp-sel'));
    if (sel < 0) return;
    const nodes = sheetsEl.querySelectorAll(`[data-idx="${sel}"]`);
    nodes.forEach(n => n.classList.add('pp-sel'));
    return nodes;
  }

  function select(i, scroll) {
    sel = i;
    const nodes = markSel();
    if (scroll && nodes && nodes.length) nodes[nodes.length - 1].scrollIntoView({ block: 'nearest' });
    syncUI();
  }

  // ---------- ซูมหน้าจอ / ขนาดกระดาษตอนพิมพ์ ----------
  function currentZoom() {
    if (st.zoom > 0) return st.zoom / 100;
    const main = root.querySelector('.pp-main');
    const sheetPx = dims()[0] * 96 / 25.4;
    return Math.max(0.25, Math.min(1.5, (main.clientWidth - 40) / sheetPx));
  }
  // ซูมด้วย transform (ไม่กระทบการจัดหน้า) แล้วกำหนดขนาดกรอบให้เลื่อนดูได้พอดี
  function applyZoom() {
    const z = currentZoom();
    sheetsEl.style.transform = 'scale(' + z + ')';
    zoomEl.style.width = sheetsEl.offsetWidth * z + 'px';
    zoomEl.style.height = sheetsEl.offsetHeight * z + 'px';
  }

  function updatePageRule() {
    if (!pageStyle) {
      pageStyle = document.createElement('style');
      document.head.appendChild(pageStyle);
    }
    const [w, h] = dims();
    // ตอนพิมพ์ลดความสูงแผ่นลง 0.5mm (เอาจากขอบล่าง พื้นที่เนื้อหาเท่าเดิม) กันหน้าว่างเกินมา 1 หน้า
    pageStyle.textContent = `@page{size:${w}mm ${h}mm;margin:0}` +
      `@media print{.pp-sheet{height:${h - 0.5}mm!important;padding-bottom:${st.margin - 0.5}mm!important}}`;
  }

  // ---------- เปิด / ปิด / พิมพ์ ----------
  function open() {
    if (!root) build();
    items = collect();
    if (sel >= items.length) sel = -1;
    root.hidden = false;
    document.body.classList.add('pp-open');
    layout();
    syncUI();
    // ฟอนต์เว็บโหลดเสร็จทีหลังจะทำให้แถวสูงขึ้น จึงจัดหน้าใหม่อีกครั้ง
    if (document.fonts) document.fonts.ready.then(() => { if (isOpen()) { layout(); syncUI(); } });
  }
  let fontTimer = 0;
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => {
    clearTimeout(fontTimer);
    fontTimer = setTimeout(() => { if (isOpen()) { layout(); syncUI(); } }, 100);
  });
  function close() {
    root.hidden = true;
    document.body.classList.remove('pp-open');
    if (pageStyle) { pageStyle.remove(); pageStyle = null; }
  }
  function doPrint() {
    updatePageRule();
    window.print();
  }
  const isOpen = () => root && !root.hidden;

  document.addEventListener('keydown', e => {
    // e.code ดูตำแหน่งปุ่ม จึงใช้ได้แม้แป้นพิมพ์เป็นภาษาไทย (e.key จะเป็น 'ย')
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.code === 'KeyP' || e.key === 'p' || e.key === 'P')) {
      e.preventDefault();
      isOpen() ? doPrint() : open();
      return;
    }
    if (!isOpen()) return;
    const tgt = e.target;
    // ช่องกรอก/แถบเลื่อน/ช่องติ๊ก ใช้ปุ่มเองตามปกติ, Enter บนปุ่มให้กดปุ่มนั้นตามปกติ
    const typing = tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT');
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    if (typing) return;
    if (e.key === 'Enter' && tgt && tgt.tagName === 'BUTTON') return;
    if (e.key === 'Enter' && sel >= 0) {
      e.preventDefault();
      act(e.ctrlKey || e.metaKey ? 'col' : e.shiftKey ? 'page' : 'down');
    } else if (e.key === 'Backspace' && sel >= 0) {
      e.preventDefault();
      act('up');
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
      e.preventDefault();
      const d = e.key === 'ArrowDown' ? 1 : -1;
      select(sel < 0 ? 0 : Math.max(0, Math.min(items.length - 1, sel + d)), true);
    }
  }, true);

  window.addEventListener('resize', () => { if (isOpen() && !st.zoom) { applyZoom(); syncUI(); } });
})();
