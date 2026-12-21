// The chess read (engine/chess.js): a real board. Click a piece and then a square, or drag it there.
// Her side is at the bottom. A wrong move shows, then goes back (one retry); the defence answers on
// its own. With the hint (Intelligence over 950) she can ask once a move. With a helper (König's
// Parcae, spec.helper) his line comes up on its own before each of her moves, in his colour, glitching
// in: the hint, or at 'answer' the move itself. He marks squares on the board in it too
// (spec.helper.marks of them, one where the move goes), flickering.
import { h } from './dom.js';
import { ChessPuzzle } from '../engine/chess.js';
import { sqName, san } from '../engine/chessrules.js';

// Solid glyphs for both sides (coloured by CSS); \uFE0E keeps them text, not emoji.
const GLYPH = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
const glyph = (p) => `${GLYPH[p.toUpperCase()]}\uFE0E`;
const SIDE = { w: 'White', b: 'Black' };

export function chessWidget(spec) {
  const P = spec.puzzle;
  const pz = new ChessPuzzle({ ...P }, { retries: spec.retries ?? 1 });
  const flip = pz.side === 'b';
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  const widget = { el: null, promise, label: '', tone: '' };

  let sel = null;          // selected square
  let last = null;         // { from, to } of the last move shown
  let bad = null;          // { from, to } of a wrong move being shown
  let busy = false;        // a reply or a wrong move is playing out
  let hintUsedAt = -1;     // the ply a hint was used at
  let hints = 0;
  let promoAsk = null;     // { from, to } waiting for a piece
  let view = null;         // a position to show instead of the real one (a wrong move, her move before the reply)

  const sub = h('div.chess-sub', spec.sub || '');
  const task = h('div.chess-task');
  const msg = h('div.chess-msg', { role: 'status', 'aria-live': 'polite' });
  const moves = h('div.chess-moves');
  const board = h('div.chess-board', { role: 'grid', 'aria-label': 'Chess board' });
  const helper = spec.helper || null;
  const hintBtn = spec.hint && !helper ? h('button.btn.small.chess-hint', { type: 'button', onclick: () => doHint() }, 'HINT') : null;
  const foot = h('div.chess-foot', hintBtn);
  const res = h('div.chess-res');
  const help = h('div.chess-helper', { 'aria-live': 'polite' });
  const el = h('div.chess', { style: helper?.color ? `--helper:${helper.color}` : '' }, h('div.chess-title', spec.title || 'THE READ'), sub, task, h('div.chess-wrap', board, h('div.chess-side', moves, help, msg, foot)), res);
  widget.el = el;

  const squares = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const r = flip ? row : 7 - row;
      const f = flip ? 7 - col : col;
      const i = r * 8 + f;
      const cell = h(`div.cb-sq.${(r + f) % 2 ? 'lt' : 'dk'}`, { 'data-sq': i, role: 'gridcell', 'aria-label': sqName(i) });
      if (col === 0) cell.append(h('span.cb-rank', String(r + 1)));
      if (row === 7) cell.append(h('span.cb-file', 'abcdefgh'[f]));
      cell.addEventListener('pointerdown', (e) => down(e, i));
      squares[i] = cell;
      board.append(cell);
    }
  }

  const left = () => pz.left;
  const setTask = () => {
    task.replaceChildren(
      h('span.chess-n', `${SIDE[pz.side]} to move. Mate in ${P.n}.`),
      h('span.chess-left', pz.done ? '' : ` ${left()} move${left() === 1 ? '' : 's'} left · ${pz.retries - pz.wrong} retr${pz.retries - pz.wrong === 1 ? 'y' : 'ies'}`));
  };
  // The helper's marked squares for this move (shown while it's hers to make).
  let marks = { ply: -1, sq: [] };
  const render = () => {
    const b = (view || pz.pos).b;
    const marked = helper && !pz.done && !view && marks.ply === pz.ply ? marks.sq : [];
    const targets = sel != null && !view ? pz.targets(sel).map((m) => m.to) : [];
    for (let i = 0; i < 64; i++) {
      const c = squares[i];
      for (const k of ['sel', 'tgt', 'cap', 'last', 'bad', 'mine', 'ghint']) c.classList.remove(k);
      c.querySelector('.pc')?.remove();
      const p = b[i];
      if (p) c.append(h(`span.pc.${p === p.toUpperCase() ? 'w' : 'b'}`, glyph(p)));
      if (p && (p === p.toUpperCase() ? 'w' : 'b') === pz.side && !pz.done && !busy) c.classList.add('mine');
      if (i === sel) c.classList.add('sel');
      if (targets.includes(i)) c.classList.add(p ? 'cap' : 'tgt');
      if (last && (i === last.from || i === last.to)) c.classList.add('last');
      if (bad && (i === bad.from || i === bad.to)) c.classList.add('bad');
      if (marked.includes(i)) c.classList.add('ghint');
    }
    // The moves so far, numbered from the puzzle's start.
    const list = [];
    let n = 1;
    (view && !bad ? pz.history.slice(0, -1) : pz.history).forEach((x, k) => {
      if (k === 0 && x.side === 'b') list.push(h('span.mv-n', `${n}…`));
      else if (x.side === 'w') list.push(h('span.mv-n', `${n}.`));
      list.push(h(`span.mv${x.side === pz.side ? '.me' : ''}`, x.san));
      if (x.side === 'b') n++;
    });
    moves.replaceChildren(...list);
    if (hintBtn) hintBtn.disabled = pz.done || busy || hintUsedAt === pz.ply;
    setTask();
  };
  const say = (text, tone = '') => { msg.className = `chess-msg${tone ? ' ' + tone : ''}`; msg.textContent = text; };

  function tryMove(from, to, promo = '') {
    const opts = pz.targets(from).filter((m) => m.to === to);
    if (!opts.length) return false;
    if (opts.some((m) => m.promo) && !promo) { askPromo(from, to, opts); return true; }
    const m = opts.find((x) => (x.promo || '') === promo) || opts[0];
    sel = null;
    const before = pz.pos.b.slice();
    const out = pz.play(m);
    if (out.retry || out.failed) {
      // Show the wrong move, then put it back.
      busy = true;
      const shown = before.slice();
      shown[m.to] = m.promo || shown[m.from];
      shown[m.from] = '';
      bad = { from: m.from, to: m.to };
      view = { b: shown };
      render();
      say(out.failed ? `${out.san}. That isn’t it.` : `${out.san}. Not that. One more try.`, 'down');
      setTimeout(() => {
        view = null;
        bad = null;
        busy = false;
        render();
        if (out.failed) finish();
      }, 900);
      return true;
    }
    last = { from: m.from, to: m.to };
    say('');
    if (out.solved) { finish(); return true; }
    if (out.reply) {
      busy = true;
      view = pz.mid;
      render();
      setTimeout(() => {
        view = null;
        last = { from: out.reply.from, to: out.reply.to };
        busy = false;
        render();
        helperSay();
      }, 550);
    }
    return true;
  }

  function askPromo(from, to, opts) {
    promoAsk = { from, to };
    const white = pz.side === 'w';
    const pick = h('div.chess-promo', h('span.dim', 'Promote to'), ...['Q', 'R', 'B', 'N'].map((t) => {
      const p = white ? t : t.toLowerCase();
      return h('button.btn.small', { type: 'button', title: { Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight' }[t], onclick: () => { pick.remove(); promoAsk = null; tryMove(from, to, p); } }, h(`span.pc.${white ? 'w' : 'b'}`, glyph(p)));
    }));
    void opts;
    foot.append(pick);
  }

  // Click: select, then click a target. Drag: a ghost piece follows the pointer.
  let drag = null;
  function down(e, i) {
    if (pz.done || busy || promoAsk) return;
    const p = pz.pos.b[i];
    const mine = p && (p === p.toUpperCase() ? 'w' : 'b') === pz.side;
    if (sel != null && !mine) { if (!tryMove(sel, i)) { sel = null; render(); } return; }
    if (!mine) { sel = null; render(); return; }
    if (sel === i) { sel = null; render(); return; }
    sel = i;
    render();
    e.preventDefault();
    const ghost = h(`span.pc.ghost.${pz.side}`, glyph(p));
    drag = { from: i, ghost, moved: false, x: e.clientX, y: e.clientY };
    const move = (ev) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 6) return;
      if (!drag.moved) { drag.moved = true; document.body.append(ghost); squares[i].classList.add('lifted'); }
      ghost.style.left = `${ev.clientX}px`;
      ghost.style.top = `${ev.clientY}px`;
    };
    const up = (ev) => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      const d = drag;
      drag = null;
      ghost.remove();
      squares[i].classList.remove('lifted');
      if (!d?.moved) return;
      const at = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.cb-sq');
      const to = at ? Number(at.dataset.sq) : -1;
      if (to < 0 || to === d.from || !tryMove(d.from, to)) { sel = d.from; render(); }
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  function doHint() {
    const t = pz.hint();
    if (!t) return;
    hints++;
    hintUsedAt = pz.ply;
    say(t, 'hint');
    render();
  }

  // The helper's line for this move: the hint, or the move. It glitches in, then settles.
  let helpAt = -1;
  let glitch = null;
  const NOISE = '#%&@$*/\\|<>?!=+~01';
  function helperSay() {
    if (!helper || pz.done || helpAt === pz.ply) return;
    helpAt = pz.ply;
    const pool = (helper.lines?.[helper.mode] || []).filter(Boolean);
    const m = pz.answer();
    const fill = helper.mode === 'answer' ? (m ? san(pz.pos, m) : '') : pz.hint();
    if (!fill) return;
    if (helper.marks) { marks = { ply: pz.ply, sq: pz.marks(helper.marks, helper.seed || 0) }; render(); }
    const key = helper.mode === 'answer' ? '{move}' : '{hint}';
    const tpl = pool.length ? pool[(pz.ply + (helper.seed || 0)) % pool.length] : key;
    const text = `${helper.name || ''}${helper.name ? ': ' : ''}${tpl.replace(key, fill)}`;
    clearInterval(glitch);
    help.classList.remove('on');
    void help.offsetWidth;
    help.classList.add('on');
    let k = 0;
    const steps = 9;
    glitch = setInterval(() => {
      k++;
      const done = Math.floor((text.length * k) / steps);
      help.textContent = text.slice(0, done) + [...text.slice(done)].map((c) => (c === ' ' ? ' ' : NOISE[Math.floor(Math.random() * NOISE.length)])).join('');
      if (k >= steps) { clearInterval(glitch); help.textContent = text; }
    }, 45);
  }

  function finish() {
    clearInterval(glitch);
    help.textContent = '';
    help.classList.remove('on');
    render();
    el.classList.add('done', pz.solved ? 't-up' : 't-down');
    widget.label = pz.solved ? 'SOLVED' : 'NOT SOLVED';
    widget.tone = pz.solved ? 'up' : 'down';
    sub.textContent = pz.solved ? spec.passText : spec.failText;
    sub.classList.add('said');
    const lineText = (P.line || []).length ? `The line: ${formatLine(P.line, pz.side)}` : '';
    res.replaceChildren(...[
      h('div.chess-out', pz.solved ? 'SOLVED' : 'NOT SOLVED'),
      P.name ? h('div.chess-src', P.name) : null,
      !pz.solved && lineText ? h('div.chess-line', lineText) : null,
      h('button.btn.chess-go', { type: 'button', onclick: () => resolve({ solved: pz.solved, tries: pz.wrong + 1, hints }) }, 'CONTINUE'),
    ].filter(Boolean));
    say('');
    res.querySelector('.chess-go').focus();
  }

  widget.start = () => {
    render();
    say(spec.first ? 'Click a piece, then a square. Or drag it.' : '');
    helperSay();
  };
  return widget;
}

function formatLine(line, side) {
  const out = [];
  let n = 1;
  line.forEach((m, k) => {
    const white = side === 'w' ? k % 2 === 0 : k % 2 === 1;
    if (k === 0 && !white) out.push(`${n}…${m}`);
    else if (white) out.push(`${n}.${m}`);
    else { out.push(m); }
    if (!white) n++;
  });
  return out.join(' ');
}
