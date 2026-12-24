// What Agnes Khan's Psychosis ending leaves behind (docs/khan/HORROR2.md 11): the title screen, the menus,
// and small things in any career that comes after it. It fades over three careers, and Clairvoyance ends it.
//
//   haunt.level() → 3 (the menus, and the next career), 2, 1, 0
//
// Eejee only ever says the four things she had left to say. Nothing here changes a stat, a choice, an ending
// or a save, and nothing stands in front of a control. It's off in Gentler horror and in test runs.
// Its own key is wfs.haunt in localStorage: { at: which Psychosis, n: careers begun since }.
import { h, toast } from '../dom.js';
import { codex } from '../store.js';
import { snd } from './snd.js';
import { outside } from './outside.js';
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
function lend(node, to, ms, el = null) {
  if (!node || node.data === to) return false;
  const was = node.data;
  node.data = to; el?.classList.add('kw-said');
  setTimeout(() => { if (node.data === to) node.data = was; el?.classList.remove('kw-said'); }, ms);
  return true;
}
const textOf = (el) => { if (!el) return null; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim()) return w.currentNode; return null; };

// ───────────────────────── the title ─────────────────────────
let near = 0; // how close the light has come, 0–6: a step every time they look away from this screen
function title(root, { menu, sky }) {
  const lv = level();
  if (!lv) { near = 0; return; }
  const light = h('div.kw-light', { 'aria-hidden': 'true' });
  sky.after(light);
  const place = () => {
    const k = lv >= 2 ? near : 0;
    const size = 6 + (lv >= 3 ? 1.7 : 1) * k ** 2;
    Object.assign(light.style, { width: `${size}px`, height: `${size}px`, left: `calc(${68 - k * 5}% - ${size / 2}px)`, top: `calc(${17 + k * 6}% - ${size / 2}px)` });
  };
  place();
  setTimeout(() => light.classList.add('on'), 1800);
  const look = () => {
    if (!root.isConnected) { document.removeEventListener('visibilitychange', look); return; }
    if (!document.hidden && level() >= 2) { near = Math.min(6, near + 1); place(); }
  };
  document.addEventListener('visibilitychange', look);
  if (lv < 2) return;
  // In the sky, in the same glyphs, for a few seconds.
  const word = h('div.kw-word', { 'aria-hidden': 'true' });
  light.after(word);
  const every = lv === 3 ? 9000 : 21000;
  const say = () => {
    if (!root.isConnected) return;
    if (!document.hidden && level()) {
      if (lv === 3 && Math.random() < 0.45) {
        // A menu label, long enough to read. The button still does what it did, and its tooltip says so.
        const b = pick([...menu.querySelectorAll('.btn')]);
        const n = textOf(b);
        if (n && !b.matches(':hover, :focus-visible')) { if (!b.title) b.title = n.data; lend(n, pick(SAYS), 1700, b); }
      } else {
        word.textContent = pick(SAYS);
        // On the sky's own grid of letters, clear of the logo and the menu.
        word.style.left = `${Math.round((8 + Math.random() * 46) / 100 * root.clientWidth / 7.8) * 7.8}px`;
        word.style.top = `${Math.round((12 + Math.random() * 36) / 100 * root.clientHeight / 13) * 13}px`;
        word.classList.add('on');
        setTimeout(() => word.classList.remove('on'), 4200);
      }
    }
    setTimeout(say, every * (0.6 + Math.random()));
  };
  setTimeout(say, 5000);
}
const logo = () => { const lv = level(); return { cls: lv === 3 ? '.lights' : '', word: lv === 3 ? 'LIGHTS' : 'STARS', tagline: lv >= 2 ? 'Have you eaten?' : '' }; };

// ───────────────────────── the other screens ─────────────────────────
// The record wall: her record's lamp is on, and it's yellow. A title you look at for long says something else.
function wall(items) {
  const lv = level();
  if (lv < 2) return;
  for (const it of items) {
    if (it.p.id === 'agnes_khan') it.slot.classList.add('kw-lit');
    if (lv < 3) continue;
    const span = it.plac.querySelector('span');
    let t = 0;
    it.slot.addEventListener('pointerenter', () => { clearTimeout(t); t = setTimeout(() => { if (Math.random() < 0.5) lend(textOf(span), pick(SAYS), 1600, span); }, 1500); });
    it.slot.addEventListener('pointerleave', () => clearTimeout(t));
  }
}
// One line that reads as something else for a few seconds, on a screen that's just opened.
function one(root, sel, min, say = SAYS) {
  if (level() < min || !root) return;
  setTimeout(() => {
    if (!root.isConnected) return;
    const el = pick([...root.querySelectorAll(sel)]);
    lend(textOf(el), pick(say), 2600);
  }, 1100 + Math.random() * 1500);
}
const codexView = (root) => one(root, '.codex-grid .locked .faint', 2);
const load = (root) => one(root, '.stack .win > .dim', 2);
// Never Gentler horror's own label: that's the way out of all this.
const options = (root) => { if (level() >= 3) one(root, '.setting:not([data-key="gentle"]) > span:first-child', 3); };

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
  level, began, logo, title, wall, codex: codexView, load, options, hub, line,
  hubs: Object.keys(HUBS),
  force: (io, id) => HUBS[id]?.(io),
  // The tab, while they're looking at another one.
  install() {
    let was = null;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (!outside.tabOn && was == null && level() === 3 && Math.random() < 0.6) { was = document.title; document.title = pick(SAYS); } } else if (was != null) { document.title = was; was = null; }
    });
  },
  stop() { hookSound('haunt', null); stageGone = null; hubKey = null; },
};
