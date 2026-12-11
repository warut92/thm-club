const vscode = require('vscode');
const { parseBars, toEvents } = require('./parser');

let panel = null;          // webview ที่ใช้เล่นเสียง (Web Audio)
let panelReady = null;     // Promise ที่ resolve เมื่อ webview พร้อม
let current = null;        // { doc, events } ของการเล่นปัจจุบัน
let decoration = null;

function activate(context) {
  decoration = vscode.window.createTextEditorDecorationType({
    backgroundColor: new vscode.ThemeColor('editor.findMatchHighlightBackground'),
    border: '1px solid',
    borderColor: new vscode.ThemeColor('editorCursor.foreground'),
    borderRadius: '2px'
  });

  context.subscriptions.push(
    decoration,
    vscode.commands.registerCommand('thaiNotePlayer.playSelection', () => playSelection(context, false)),
    vscode.commands.registerCommand('thaiNotePlayer.playSelectionLoop', () => playSelection(context, true)),
    vscode.commands.registerCommand('thaiNotePlayer.stop', stop),
    vscode.commands.registerCommand('thaiNotePlayer.togglePlay', () =>
      current ? stop() : playSelection(context, false))
  );
}

async function playSelection(context, loop) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;
  const doc = editor.document;

  // ไม่ได้เลือกอะไร = เล่นบรรทัดปัจจุบัน
  const ranges = editor.selections
    .map(sel => sel.isEmpty ? doc.lineAt(sel.active.line).range : sel)
    .sort((a, b) => a.start.compareTo(b.start));

  let bars = [];
  for (const r of ranges) bars = bars.concat(parseBars(doc.getText(r), doc.offsetAt(r.start)));

  if (!bars.length) {
    vscode.window.showWarningMessage('ไม่พบโน้ตในส่วนที่เลือก');
    return;
  }

  const cfg = vscode.workspace.getConfiguration('thaiNotePlayer');
  const tempo = cfg.get('tempo', 60);
  const { events, total } = toEvents(bars, { secondsPerBar: 60 / tempo, graceSeconds: 0.06 });

  const base = cfg.get('baseFrequency', 230.3) * Math.pow(2, cfg.get('octaveShift', 1));
  const tuning = cfg.get('tuning', 'thai');
  const WESTERN = [0, 2, 4, 5, 7, 9, 11];
  const freqOf = e => tuning === 'western'
    ? base * Math.pow(2, e.octave + WESTERN[e.degree - 1] / 12)
    : base * Math.pow(2, e.octave + (e.degree - 1) / 7);   // ระบบเสียงไทย 7 เสียงเท่า

  current = { doc, events };
  await ensurePanel(context);
  panel.webview.postMessage({
    type: 'play',
    loop,
    total,
    tempo,
    sound: cfg.get('sound', 'pluck'),
    volume: cfg.get('volume', 0.5),
    events: events.map((e, i) => ({ i, t: e.t, dur: e.dur, freq: freqOf(e), grace: !!e.grace, label: labelOf(e) }))
  });
}

function labelOf(e) {
  return 'ดรมฟซลท'[e.degree - 1] + (e.octave > 0 ? 'ํ'.repeat(e.octave) : e.octave < 0 ? 'ฺ'.repeat(-e.octave) : '');
}

function stop() {
  if (panel) panel.webview.postMessage({ type: 'stop' });
  clearHighlight();
  current = null;
}

function highlight(i) {
  if (!current) return;
  const e = current.events[i];
  if (!e) return;
  const range = new vscode.Range(current.doc.positionAt(e.start), current.doc.positionAt(e.end));
  for (const ed of vscode.window.visibleTextEditors) {
    if (ed.document !== current.doc) continue;
    ed.setDecorations(decoration, [range]);
    if (vscode.workspace.getConfiguration('thaiNotePlayer').get('followPlayback', true)) {
      ed.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
    }
  }
}

function clearHighlight() {
  for (const ed of vscode.window.visibleTextEditors) ed.setDecorations(decoration, []);
}

function ensurePanel(context) {
  if (panel) {
    if (!panel.visible) panel.reveal(vscode.ViewColumn.Beside, true);
    return panelReady;
  }
  panel = vscode.window.createWebviewPanel(
    'thaiNotePlayer', '🎵 เล่นโน้ตไทย',
    { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
    { enableScripts: true, retainContextWhenHidden: true }
  );
  let resolveReady;
  panelReady = new Promise(r => (resolveReady = r));
  panel.webview.html = webviewHtml();
  panel.webview.onDidReceiveMessage(msg => {
    if (msg.type === 'ready') resolveReady();
    else if (msg.type === 'note') highlight(msg.i);
    else if (msg.type === 'ended') { clearHighlight(); current = null; }
    else if (msg.type === 'tempo') {
      vscode.workspace.getConfiguration('thaiNotePlayer').update('tempo', msg.value, vscode.ConfigurationTarget.Global);
    }
  }, null, context.subscriptions);
  panel.onDidDispose(() => { panel = null; panelReady = null; clearHighlight(); current = null; }, null, context.subscriptions);
  return panelReady;
}

function webviewHtml() {
  const nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);
  return /* html */ `<!DOCTYPE html>
<html lang="th"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 12px 16px; }
  #now { font-size: 64px; line-height: 1.2; min-height: 80px; text-align: center; }
  #status { opacity: .8; text-align: center; margin-bottom: 12px; }
  .row { display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; margin: 8px 0; }
  button { background: var(--vscode-button-background); color: var(--vscode-button-foreground); border: 0; padding: 6px 14px; border-radius: 3px; cursor: pointer; font-size: 14px; }
  button:hover { background: var(--vscode-button-hoverBackground); }
  #bar { height: 4px; background: var(--vscode-progressBar-background); width: 0; transition: width .1s linear; }
  .hint { font-size: 12px; opacity: .65; margin-top: 16px; line-height: 1.6; }
  #resume[hidden] { display: none; }
</style></head>
<body>
  <div id="bar"></div>
  <div id="now">♪</div>
  <div id="status">เลือกโน้ตในไฟล์ แล้วคลิกขวา → ▶ เล่นโน้ตที่เลือก</div>
  <div class="row">
    <button id="resume" hidden>🔊 คลิกเพื่อเปิดเสียง</button>
    <button id="replay">▶ เล่นซ้ำ</button>
    <button id="stop">⏹ หยุด</button>
  </div>
  <div class="row">
    ความเร็ว <button id="slower">−</button> <b id="tempo">60</b> ห้อง/นาที <button id="faster">+</button>
  </div>
  <div class="hint">
    คีย์ลัด: <b>Ctrl+Alt+P</b> เล่น/หยุด · เลือกหลายช่วงได้ (Alt+คลิก) · ไม่เลือก = เล่นบรรทัดที่เคอร์เซอร์อยู่<br>
    ความเร็วที่ปรับจะมีผลในการเล่นครั้งถัดไป
  </div>
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  const $ = id => document.getElementById(id);
  let ctx = null, master = null, nodes = [], timers = [], last = null, tempo = 60, startedAt = 0, raf = 0;

  function audio() {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createDynamicsCompressor();
      master.connect(ctx.destination);
    }
    return ctx;
  }

  function voice(freq, t, dur, sound, vol) {
    const c = audio();
    const g = c.createGain();
    g.connect(master);
    const oscs = [];
    if (sound === 'pluck') {
      // เสียงดีด/ตี (คล้ายขิม จะเข้): โทนหลัก + ฮาร์มอนิก แล้วค่อย ๆ จางลง
      [[1, 1, 'triangle'], [2, 0.35, 'sine'], [3, 0.12, 'sine']].forEach(([mul, amp, type]) => {
        const o = c.createOscillator(); const og = c.createGain();
        o.type = type; o.frequency.value = freq * mul; og.gain.value = amp;
        o.connect(og); og.connect(g); oscs.push(o);
      });
      const decay = Math.max(dur, 0.25) + 0.6;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.15);
      g.gain.exponentialRampToValueAtTime(0.0005, t + decay);
      oscs.forEach(o => { o.start(t); o.stop(t + decay + 0.05); });
    } else {
      // เสียงยาว (คล้ายซอ ขลุ่ย)
      const o = c.createOscillator(); o.type = sound === 'sine' ? 'sine' : 'triangle';
      o.frequency.value = freq; o.connect(g); oscs.push(o);
      const end = t + dur;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * 0.8, t + 0.02);
      g.gain.setValueAtTime(vol * 0.7, Math.max(t + 0.03, end - 0.03));
      g.gain.linearRampToValueAtTime(0, end);
      o.start(t); o.stop(end + 0.02);
    }
    nodes.push(...oscs);
  }

  function stopAll(silent) {
    timers.forEach(clearTimeout); timers = [];
    cancelAnimationFrame(raf);
    nodes.forEach(n => { try { n.stop(); } catch (e) {} }); nodes = [];
    $('bar').style.width = '0';
    if (!silent) { $('status').textContent = 'หยุดแล้ว'; vscode.postMessage({ type: 'ended' }); }
  }

  async function play(msg) {
    stopAll(true);
    last = msg;
    const c = audio();
    try { await c.resume(); } catch (e) {}
    if (c.state !== 'running') {
      $('resume').hidden = false;
      $('status').textContent = 'เบราว์เซอร์ปิดเสียงอยู่ — กดปุ่มเพื่อเปิดเสียง';
      return;
    }
    $('resume').hidden = true;
    const t0 = c.currentTime + 0.08;
    startedAt = t0;
    msg.events.forEach(e => {
      voice(e.freq, t0 + e.t, e.dur, msg.sound, e.grace ? msg.volume * 0.7 : msg.volume);
      timers.push(setTimeout(() => {
        $('now').textContent = e.label;
        vscode.postMessage({ type: 'note', i: e.i });
      }, (t0 - c.currentTime + e.t) * 1000));
    });
    const bars = Math.round(msg.total * msg.tempo / 60);
    $('status').textContent = 'กำลังเล่น ' + bars + ' ห้อง' + (msg.loop ? ' (วนซ้ำ)' : '');
    const tick = () => {
      $('bar').style.width = Math.min(100, (c.currentTime - t0) / msg.total * 100) + '%';
      raf = requestAnimationFrame(tick);
    };
    tick();
    timers.push(setTimeout(() => {
      if (msg.loop) return play(msg);
      stopAll(true);
      $('status').textContent = 'เล่นจบแล้ว';
      vscode.postMessage({ type: 'ended' });
    }, (t0 - c.currentTime + msg.total) * 1000 + 50));
  }

  function setTempo(v) {
    tempo = Math.max(10, Math.min(240, v));
    $('tempo').textContent = tempo;
    vscode.postMessage({ type: 'tempo', value: tempo });
  }

  window.addEventListener('message', ev => {
    const msg = ev.data;
    if (msg.type === 'play') { tempo = msg.tempo; $('tempo').textContent = tempo; play(msg); }
    if (msg.type === 'stop') stopAll(true), $('status').textContent = 'หยุดแล้ว';
  });
  $('stop').onclick = () => stopAll(false);
  $('replay').onclick = () => last && play(last);
  $('resume').onclick = () => last && play(last);
  $('slower').onclick = () => setTempo(tempo - 5);
  $('faster').onclick = () => setTempo(tempo + 5);
  vscode.postMessage({ type: 'ready' });
</script>
</body></html>`;
}

function deactivate() {}

module.exports = { activate, deactivate };
