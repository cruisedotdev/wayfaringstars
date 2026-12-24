// What Agnes Khan's Psychosis ending leaves behind (docs/khan/HORROR3.md): small things in any career that
// comes after it. It fades over three careers, and Clairvoyance ends it. The title screen and the menus are
// left alone.
//
//   haunt.level() → 3 (the next career), 2, 1, 0
//
// Eejee only ever says the four things she had left to say. Nothing here changes a stat, a choice, an ending
// or a save, and nothing stands in front of a control. It's off in Gentler horror and in test runs.
// Its own key is wfs.haunt in localStorage: { at: which Psychosis, n: careers begun since }.
import { h, toast } from '../dom.js';
import { codex } from '../store.js';
import { snd } from './snd.js';
import { hookSound } from './wrong.js';

export const SAYS = ['Have you eaten?', 'Are you hurt?', 'Put your boots on.', 'It’s nearly dark.'];
const KEY = 'wfs.haunt';
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const testRun = new URLSearchParams(location.search).has('test');

const psychosis = () => {
  const c = codex().agnes_khan || {};
  const p = c['khan.end.psychosis']; const cure = c['khan.end.clairvoyance'];
  return p && !((cure?.last || 0) >= (p.last || 1)) ? p.last || 1 : 0;
};
function count(at) { try { const v = JSON.parse(localStorage.getItem(KEY)); return v?.at === at ? v.n || 0 : 0; } catch { return 0; } }

function level() {
  if (testRun || document.body.classList.contains('gentle')) return 0;
  const at = psychosis();
  if (!at) return 0;
  const n = count(at);                      // careers begun since it happened
  return Math.max(0, n <= 1 ? 3 : 4 - n);   // 0 and 1: 3 · 2: 2 · 3: 1 · after that it's gone
}
// A new career begins (main.js).
function began() {
  const at = psychosis();
  if (!at || testRun) return;
  try { localStorage.setItem(KEY, JSON.stringify({ at, n: count(at) + 1 })); } catch { /* it stays as it is */ }
}

// Say something else for a moment. A label only goes back if nobody's changed it since.
function lend(node, to, ms) {
  if (!node || node.data === to) return false;
  const was = node.data;
  node.data = to;
  setTimeout(() => { if (node.data === to) node.data = was; }, ms);
  return true;
}
const textOf = (el) => { if (!el) return null; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim()) return w.currentNode; return null; };

// ───────────────────────── in a career ─────────────────────────
// Any career, Khan's too. How many, by level, and how likely at each hub or line.
const MOST = { 3: 14, 2: 6, 1: 2 };
const HUB = { 3: 0.34, 2: 0.13, 1: 0.05 };
const LINE = { 3: 0.006, 2: 0.0025, 1: 0.0008 };
let mem = null;
function budget(io, spend = false) {
  const key = `${io.app.slot}:${io.game.state.seed}`;
  if (mem?.key !== key) { let old = null; try { old = JSON.parse(sessionStorage.getItem('wfs.haunted')); } catch { /* none */ } mem = old?.key === key ? old : { key, n: 0, last: null }; }
  if (spend) { mem.n += 1; try { sessionStorage.setItem('wfs.haunted', JSON.stringify(mem)); } catch { /* memory will do */ } }
  return (MOST[level()] || 0) - mem.n;
}
const quiet = (io) => {
  const s = io.game?.state;
  return !s || io.app.test || s.flags?.horror || s.flags?.war || s.time.phase === 'ended' || s.pendingEnding || !level()
    || (s.time.phase === 'pre' && !(s.time.pre > 0)) || document.body.matches('.khan-horror, .khan-dream');
};
let hubKey = null; let stageGone = null;

const HUBS = {
  toast: () => { setTimeout(() => { if (level()) toast(pick(SAYS)); }, 1600 + Math.random() * 5000); return true; },
  hint: (io) => lend(textOf(io.stage.querySelector('.panel > p.dim')), 'Have you eaten?', 4200),
  lamp: (io) => { const w = pick([...io.stage.querySelectorAll('.hub > .col > .win')]); if (!w) return false; const l = h('i.kw-lamp', { 'aria-hidden': 'true' }); if (getComputedStyle(w).position === 'static') w.classList.add('kw-lamp-at'); w.append(l); setTimeout(() => l.classList.add('on'), 700); setTimeout(() => l.classList.remove('on'), 9000); setTimeout(() => l.remove(), 11500); return true; },
  log: (io) => { const l = io.stage.querySelector('.log'); if (!l) return false; const el = h('div', h('span.d', io.game.dateShort()), pick(SAYS)); l.prepend(el); setTimeout(() => el.remove(), 8000); return true; },
  date: (io) => { const n = textOf(document.querySelector('#topbar .when')); return n && lend(n, 'It’s nearly dark.', 2800); },
  sound: () => { hookSound('haunt', (n) => { if (n !== 'click' && n !== 'select') return false; hookSound('haunt', null); snd.play(pick(['bare', 'switch', 'creak']), { v: 0.9, pan: pick([-0.8, 0.8]) }); return true; }); return true; },
  steps: () => { setTimeout(() => { if (level()) for (let i = 0; i < 4; i++) snd.play('bare', { v: 0.6, far: true, at: i * 0.42, pan: -0.8 + i * 0.35 }); }, 7000); return true; },
};
function hub(io) {
  if (quiet(io) || hubKey === io.game.state.absTurn) return;
  hubKey = io.game.state.absTurn;
  if (budget(io) <= 0 || Math.random() > HUB[level()]) return;
  const ids = Object.keys(HUBS).filter((k) => k !== mem.last).sort(() => Math.random() - 0.5);
  for (const id of ids) { let did = false; try { did = HUBS[id](io); } catch (e) { console.warn('haunt', id, e); } if (did) { mem.last = id; budget(io, true); return; } }
}
// A line that's gone when you look again: it goes with the next line. It isn't in the LOG either.
function line(io, el) {
  if (stageGone) { stageGone.remove(); stageGone = null; }
  if (quiet(io) || Math.random() > LINE[level()] || budget(io) <= 0) return;
  stageGone = h('div.ln.dim', { 'aria-hidden': 'true' }, pick(SAYS));
  el.after(stageGone);
  budget(io, true);
}

export const haunt = {
  level, began, hub, line,
  hubs: Object.keys(HUBS),
  force: (io, id) => HUBS[id]?.(io),
  stop() { hookSound('haunt', null); stageGone = null; hubKey = null; },
};
