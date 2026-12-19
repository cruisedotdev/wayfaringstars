// The chess read and the move (engine/chess.js).
//
// chessWidget: the field as a board in the story pane. A file per gate (1, the rail, at the left), a
// rank per running style; the player's ♚, the favorites ♛ ♜ ♝ ♞, the rest ♟. Under it the scouting
// note (its runner's square is outlined), then the picks: an opening (1–3) and a runner to mark
// (4–7), and READ IT (Enter) or NO READ (0). The rules sit under HOW TO READ (open the first time).
// Graded at once (the same solveBoard the engine uses): the right picks get a ✓.
//
// moveWidget: one press, in the race's DECISION window. A marker runs along the bar; press (Space,
// Enter, ↑, W, or a tap anywhere on the race) as it crosses the bracket. Early or late is shown as
// it lands. The clock pauses while a modal is open or the tab is hidden, as the heartbeat's does.
import { h, modalOpen } from './dom.js';
import { gradeRead, gradeMove } from '../engine/chess.js';
import { sfx } from './sfx.js';

// Text presentation (U+FE0E), so no platform draws the pawn as an emoji.
const GLYPH = { K: '♚\uFE0E', Q: '♛\uFE0E', R: '♜\uFE0E', B: '♝\uFE0E', N: '♞\uFE0E', P: '♟\uFE0E' };
const ARM_MS = 300;
// Text with the chess glyphs in it (the legend, the rules): the glyphs drawn at a readable size.
const withGlyphs = (t) => String(t).split(/([♚♛♜♝♞♟])/).map((x, i) => (i % 2 ? h('span.pc.inl', `${x}\uFE0E`) : x));

export function chessWidget(spec, stage) {
  const files = Math.max(...spec.pieces.map((p) => p.gate));
  const byId = Object.fromEntries(spec.pieces.map((p) => [p.id, p]));
  const styleOf = Object.fromEntries(spec.styles.map((s) => [s.id, s]));
  const squares = {};
  const cells = [h('span.cb-corner', 'GATE')];
  for (let g = 1; g <= files; g++) cells.push(h('span.cb-g', String(g)));
  spec.styles.forEach((st, row) => {
    cells.push(h('span.cb-rank', { title: st.name }, st.short));
    for (let g = 1; g <= files; g++) {
      const p = spec.pieces.find((x) => x.gate === g && x.style === st.id);
      const cls = `span.cb-sq.${(row + g) % 2 ? 'dk' : 'lt'}${g < spec.me.gate ? '.in' : ''}${p ? '.has' : ''}${p?.me ? '.me' : ''}${p && spec.note?.target === p.id ? '.noted' : ''}`;
      const el = h(cls, p ? { title: `Gate ${p.gate} · ${p.me ? 'You' : p.name} · ${st.name} · ${p.odds}×` } : null,
        p ? h(`span.pc.p-${p.piece}`, GLYPH[p.piece]) : null);
      if (p) squares[p.id] = el;
      cells.push(el);
    }
  });
  const board = h('div.chess-board', { style: { '--files': String(files) }, role: 'img', 'aria-label': boardLabel(spec, styleOf) }, cells);

  let opening = null;
  let mark = null;
  let over = false;
  const res = h('div.chess-res', { role: 'status' });
  const key = (k) => h('span.k', k);
  const oBtns = spec.openings.map((o, i) => h('button.btn.cb-pick', { type: 'button', 'data-sfx': 'none', onclick: () => pickOpening(o.id) },
    key(String(i + 1)), o.label, o.desc ? h('span.meta', o.desc) : null));
  const mBtns = spec.marks.map((id, i) => {
    const p = byId[id];
    return h('button.btn.cb-pick', { type: 'button', 'data-sfx': 'none', onclick: () => pickMark(id) },
      key(String(i + 4)), h(`span.pc.p-${p.piece}`, GLYPH[p.piece]), ' ', p.name, h('span.meta', `${styleOf[p.style]?.short || p.style} · gate ${p.gate}`));
  });
  const go = h('button.btn.pixel.on.cb-go', { type: 'button', 'data-sfx': 'none', disabled: true, onclick: () => finish({ opening, mark }) }, 'READ IT');
  const none = h('button.btn.pixel.cb-none', { type: 'button', 'data-sfx': 'none', onclick: () => finish({ skip: true }) }, 'NO READ');
  const help = h(`div.chess-help${spec.first ? '.open' : ''}`, h('ul', spec.help.map((t) => h('li', withGlyphs(t)))));
  const helpBtn = h('button.btn.small.cb-helpbtn', { type: 'button', 'aria-expanded': spec.first ? 'true' : 'false',
    onclick: () => { const open = help.classList.toggle('open'); helpBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); } }, 'HOW TO READ');
  const el = h('div.chess',
    h('div.chess-cap', h('span', `The field · ${spec.pieces.length} runners`), helpBtn),
    board,
    spec.legend ? h('div.chess-legend', withGlyphs(spec.legend)) : null,
    h('div.chess-note', spec.noteFrom ? h('b', spec.noteFrom) : null, spec.noteFrom ? ' ' : null, spec.noteText),
    help,
    h('div.chess-q', 'OPENING'), h('div.chess-opts', oBtns),
    h('div.chess-q', 'MARK'), h('div.chess-opts.marks', mBtns),
    h('div.chess-foot', none, go),
    res);

  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  const widget = { el, promise, label: '', tone: '' };

  const refresh = () => {
    spec.openings.forEach((o, i) => oBtns[i].classList.toggle('on', o.id === opening));
    spec.marks.forEach((id, i) => { mBtns[i].classList.toggle('on', id === mark); squares[id]?.classList.toggle('marked', id === mark); });
    go.disabled = !(opening && mark);
  };
  function pickOpening(id) { if (over) return; opening = id; sfx.play('tock'); refresh(); }
  function pickMark(id) { if (over) return; mark = id; sfx.play('tock'); refresh(); }
  function finish(pick) {
    if (over) return;
    over = true;
    document.removeEventListener('keydown', onKey, true);
    for (const b of [...oBtns, ...mBtns, go, none]) b.disabled = true;
    if (pick.skip) {
      widget.label = 'NO READ';
      widget.tone = 'info';
      sfx.play('select');
    } else {
      const { grade, answer } = gradeRead(spec, pick);
      widget.label = (spec.grades[grade] || grade).toUpperCase();
      widget.tone = grade === 'right' || grade === 'half' ? 'up' : 'down';
      spec.openings.forEach((o, i) => oBtns[i].classList.toggle('right', o.id === answer.opening));
      spec.marks.forEach((id, i) => mBtns[i].classList.toggle('right', id === answer.mark));
      sfx.play(grade === 'right' ? 'checkOk' : grade === 'half' ? 'select' : 'checkFail');
    }
    el.classList.add('done', `t-${widget.tone}`);
    res.textContent = widget.label;
    resolve(pick);
  }
  const onKey = (e) => {
    if (over || modalOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = parseInt(e.key, 10);
    let used = true;
    if (n >= 1 && n <= spec.openings.length) pickOpening(spec.openings[n - 1].id);
    else if (n >= 4 && n < 4 + spec.marks.length) pickMark(spec.marks[n - 4]);
    else if (e.key === '0') finish({ skip: true });
    else if (e.key === 'Enter' && opening && mark && !e.target.closest?.('button')) finish({ opening, mark });
    else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); }
  };
  widget.start = () => { document.addEventListener('keydown', onKey, true); };
  return widget;
}

// For screen readers: the board as a sentence per rank.
function boardLabel(spec, styleOf) {
  const name = { K: 'you', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
  return spec.styles.map((st) => {
    const on = spec.pieces.filter((p) => p.style === st.id).sort((a, b) => a.gate - b.gate);
    return `${styleOf[st.id].name}: ${on.length ? on.map((p) => `${name[p.piece]} at gate ${p.gate}`).join(', ') : 'none'}.`;
  }).join(' ');
}

// ── the move ──
const HEIGHT = 96;
const COL = { line: '#cfcfcf', dim: '#4a4a4a', ghost: '#1c1c1c', fg: '#e8e8e8', hit: '#d4f2cc', miss: '#ffb3a6', win: '#141414' };
const GO = new Set([' ', 'enter', 'arrowup', 'w']);
const LABEL = { clean: 'CLEAN', early: 'TOO EARLY', late: 'TOO LATE' };

export function moveWidget(spec, stage) {
  const canvas = h('canvas.move-box', { height: HEIGHT, 'aria-hidden': 'true' });
  const res = h('div.move-res', { role: 'status' });
  const hint = spec.first
    ? 'Press Space (or tap) as the ◆ crosses the bracket. In it: race stats up to the line. Early: down. Late: the read’s bonus is lost.'
    : 'Space · Enter · ↑ · tap';
  const el = h('div.move', h('div.move-cap', spec.caption), canvas, h('div.move-foot', hint), res);

  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  let t = 0;
  let last = 0;
  let raf = 0;
  let over = false;
  let pressed = null;   // ms into the move, or null
  let out = null;
  const widget = { el, promise, label: '', tone: '' };
  const g = canvas.getContext('2d');
  let W = 520;
  const fit = () => {
    const dpr = window.devicePixelRatio || 1;
    W = Math.max(220, canvas.clientWidth || el.clientWidth || 520);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(HEIGHT * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const x0 = 22;
  const xAt = (ms) => x0 + Math.max(0, Math.min(1, (ms - spec.lead) / spec.travel)) * (W - 2 * x0);

  const diamond = (x, y, r) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); };
  const draw = (now) => {
    const mid = HEIGHT / 2 + 6;
    g.clearRect(0, 0, W, HEIGHT);
    // The bracket: where a press springs the plan.
    const a = xAt(spec.center - spec.win);
    const b = xAt(spec.center + spec.win);
    g.fillStyle = COL.win;
    g.fillRect(a, mid - 24, b - a, 48);
    g.strokeStyle = out ? (out === 'clean' ? COL.hit : COL.dim) : COL.line;
    g.lineWidth = 3;
    g.lineCap = 'square';
    g.beginPath();
    g.moveTo(a + 7, mid - 24); g.lineTo(a, mid - 24); g.lineTo(a, mid + 24); g.lineTo(a + 7, mid + 24);
    g.moveTo(b - 7, mid - 24); g.lineTo(b, mid - 24); g.lineTo(b, mid + 24); g.lineTo(b - 7, mid + 24);
    g.stroke();
    // The track.
    g.fillStyle = COL.ghost;
    g.fillRect(x0, mid - 1, W - 2 * x0, 2);
    const at = pressed ?? now;
    const x = xAt(at);
    g.fillStyle = COL.dim;
    g.fillRect(x0, mid - 1, x - x0, 2);
    g.font = '12px "DejaVu Sans Mono", monospace';
    g.textAlign = 'left';
    g.fillText('TURN', x0, 16);
    g.textAlign = 'right';
    g.fillText('STRAIGHT', W - x0, 16);
    // The marker: waits at the start, then runs; stops where it was pressed.
    const ready = now < spec.lead && pressed == null;
    const col = out ? (out === 'clean' ? COL.hit : COL.miss) : COL.fg;
    if (!ready && pressed == null) {
      for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.28 - i * 0.07; diamond(x - i * 10, mid, 9); g.fillStyle = col; g.fill(); }
      g.globalAlpha = 1;
    }
    g.globalAlpha = ready ? 0.45 + 0.4 * Math.abs(Math.sin(now / 160)) : 1;
    diamond(x, mid, out === 'clean' ? 12 : 10);
    g.fillStyle = col;
    g.fill();
    g.globalAlpha = 1;
  };

  const finish = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey, true);
    stage.removeEventListener('pointerdown', onPoint, true);
    document.removeEventListener('visibilitychange', onVis);
    out ||= gradeMove(spec, pressed);
    widget.label = LABEL[out];
    widget.tone = out === 'clean' ? 'up' : 'down';
    if (pressed == null) sfx.play('heartMiss');
    draw(spec.ms);
    el.classList.add('done', out === 'clean' ? 't-clean' : 't-miss');
    res.textContent = widget.label;
    // A moment to see where it landed.
    setTimeout(() => resolve({ t: pressed }), 450);
  };
  const press = () => {
    if (over || pressed != null || t < ARM_MS || modalOpen()) return;
    pressed = t + (last ? Math.max(0, Math.min(50, performance.now() - last)) : 0);
    out = gradeMove(spec, pressed);
    sfx.play(out === 'clean' ? 'qtePerfect' : 'heartMiss');
    finish();
  };
  const onKey = (e) => {
    if (modalOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!GO.has(e.key.toLowerCase())) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) press();
  };
  const onPoint = (e) => {
    if (e.button !== 0 || e.target.closest('button, a, input, select, textarea')) return;
    e.stopPropagation();
    press();
  };
  const onVis = () => { last = 0; };
  const frame = (now) => {
    if (over) return;
    if (last && !modalOpen()) t += Math.min(100, now - last);
    last = now;
    if (t >= spec.ms) { finish(); return; }
    draw(t);
    raf = requestAnimationFrame(frame);
  };
  widget.start = () => {
    fit();
    draw(0);
    document.addEventListener('keydown', onKey, true);
    stage.addEventListener('pointerdown', onPoint, true);
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);
  };
  return widget;
}
