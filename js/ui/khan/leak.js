// Before the horror (docs/khan/HORROR2.md 18): from Heresy 40, small things in Agnes Khan's career are wrong
// for a moment. They look like bugs, and nothing ever explains them. Rare at 40, common by 85, one to a
// screen at most, and each of them once in a career (a few, twice).
//
// They're drawn on top of what's there and taken off again. No state, choice, price or odds is ever changed
// or shown wrong for longer than a glance, and the game's own random numbers are never touched.
//
// Hooks: leak.screen() a new scene · leak.hub(io) · leak.topbar(io, bar) · leak.line(io, el) ·
// leak.choices(io, box) · leak.log(io, body) · leak.mail(io) · leak.stop()
import { h, sleep, toast } from '../dom.js';
import { sfx } from '../sfx.js';
import { turnDate } from '../../engine/calendar.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { hookSound, text as slipText } from './wrong.js';

const KEY = 'wfs.leaks';
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function on(io) {
  const g = io?.game; const s = g?.state;
  return !!s && s.pathId === 'agnes_khan' && !io.app.test && s.time.phase !== 'pre' && s.time.phase !== 'ended' && !s.pendingEnding
    && !s.flags.war && !s.flags.horror && (s.m.heresy || 0) >= 40 && !document.body.classList.contains('gentle');
}
// Every chance below is a share of this: about 0.08 at 40, 0.6 at 85.
const how = (io) => 0.08 + 0.52 * Math.min(1, Math.max(0, (io.game.state.m.heresy - 40) / 45)) ** 1.25;

// Which ones this career has had: in memory, and in the tab's own storage in case the page is reloaded.
let mem = null;
function had(io) {
  const key = `${io.app.slot}:${io.game.state.seed}`;
  if (mem?.key !== key) {
    let old = null;
    try { old = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* start over */ }
    mem = old?.key === key ? old : { key, n: {} };
  }
  return mem.n;
}
function note(io, id) { had(io)[id] = (had(io)[id] || 0) + 1; try { sessionStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* memory will do */ } }

let used = false;        // this screen has had its one
let turnKey = null;
const timers = new Set();
const after = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

// ── small tools ──
// Two letters in the middle of a word change places.
export function swap(t) {
  const words = [...String(t).matchAll(/\p{L}{5,}/gu)];
  if (!words.length) return t;
  const w = pick(words); const c = [...w[0]];
  const can = c.map((_, i) => i).filter((i) => i > 0 && i < c.length - 2 && c[i] !== c[i + 1]); // never the ends
  if (!can.length) return t;
  const at = pick(can);
  [c[at], c[at + 1]] = [c[at + 1], c[at]];
  return t.slice(0, w.index) + c.join('') + t.slice(w.index + w[0].length);
}
// Say something else in a text node for a while. One at a time, so it always gets its own words back.
const lent = new WeakSet();
function lend(node, to, ms) {
  if (!node || node.data === to || lent.has(node)) return false;
  const was = node.data;
  node.data = to;
  lent.add(node);
  const back = () => { if (node.data === to) node.data = was; lent.delete(node); };
  if (ms) after(ms, back);
  return back;
}
const textOf = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim()) return w.currentNode; return null; };
const winOf = (stage, title) => [...stage.querySelectorAll('.win')].find((w) => textOf(w.querySelector('.wt') || w)?.data.trim() === title);
const flash = (cls, ms) => { document.body.classList.add(cls); after(ms, () => document.body.classList.remove(cls)); return true; };

// ── the things ── { id, at, max?, do(io, el) → false if there was nothing to do it to }
const THINGS = [
  // the top bar
  { id: 'name', at: 'topbar', do: (io, bar) => { const n = textOf(bar.querySelector('.when')); return n && lend(n, n.data.replace(io.game.state.name, swap(io.game.state.name)), 9000); } },
  { id: 'date', at: 'topbar', do: (io, bar) => { const n = textOf(bar.querySelector('.when')); return n && /Early|Late/.test(n.data) && lend(n, n.data.replace(/Early|Late/, 'Mid'), 12000); } },
  { id: 'year', at: 'topbar', do: (io, bar) => { const n = textOf(bar.querySelector('.when')); return n && lend(n, n.data.replace(/20(\d)(\d)$/, '2$1$2'), 8000); } },
  { id: 'saved', at: 'topbar', do: (io, bar) => { const b = [...bar.querySelectorAll('.btn')].find((x) => x.textContent === 'LOG'); return b && lend(textOf(b), 'LOG (1)', 7000); } },
  { id: 'tab', at: 'topbar', max: 2, do: () => { if (/\(1\)/.test(document.title)) return false; const was = document.title; document.title = `(1) ${was}`; after(20000, () => { if (document.title === `(1) ${was}`) document.title = was; }); return true; } },
  // the hub
  { id: 'stat', at: 'hub', max: 2, do: (io, st) => { const n = textOf(pick([...st.querySelectorAll('.statgrid .v')]) || st); if (!n || !/^\d{2,}$/.test(n.data)) return false; const d = Number(n.data); return lend(n, String(d % 10 === 9 ? d - 1 : d + 1), 2600); } },
  { id: 'age', at: 'hub', do: (io, st) => { const w = winOf(st, 'STATUS'); const k = [...(w?.querySelectorAll('.kv .k') || [])].find((x) => x.textContent === 'Age'); const n = k && textOf(k.nextElementSibling); return n && lend(n, '6', 2200); } },
  { id: 'nobody', at: 'hub', do: (io, st) => { const n = textOf(st.querySelector('.bond-row > span') || document.createElement('i')); return n && lend(n, '\u00a0', 5000); } },
  { id: 'bond2', at: 'hub', do: (io, st) => { const r = st.querySelector('.bond-row'); if (!r) return false; const c = r.cloneNode(true); c.inert = true; r.after(c); after(6000, () => c.remove()); return true; } },
  { id: 'logline', at: 'hub', do: (io, st) => { const l = st.querySelector('.log'); if (!l) return false; const g = io.game; const el = h('div', h('span.d', g.dateShort()), 'You got up.'); l.prepend(el); after(11000, () => el.remove()); return true; } },
  { id: 'calendar', at: 'hub', do: (io, st) => { const r = [...st.querySelectorAll('.cal-row .d')]; const n = r.length > 2 && textOf(r[2]); return n && lend(n, r[1].textContent, 6000); } },
  { id: 'rank', at: 'hub', do: (io, st) => { const p = st.querySelector('.rank-row.me .p'); const n = p && textOf(p); return n && lend(n, '0', 3000); } },
  { id: 'action', at: 'hub', max: 2, do: (io, st) => { const n = textOf(pick([...st.querySelectorAll('.actions-grid .btn:not(:disabled) .al')].filter((x) => /\p{L}{5}/u.test(x.textContent))) || document.createElement('i')); if (!n) return false; const back = lend(n, swap(n.data), 0); if (!back) return false; n.parentElement.closest('.btn').addEventListener('pointerenter', back, { once: true }); after(15000, back); return true; } },
  { id: 'hint', at: 'hub', do: (io, st) => { const p = st.querySelector('.panel > p.dim'); if (!p) return false; const c = p.cloneNode(true); p.after(c); after(9000, () => c.remove()); return true; } },
  { id: 'blank', at: 'hub', do: () => { after(1800, () => toast('\u00a0')); return true; } },
  { id: 'undefined', at: 'hub', do: () => { after(2400, () => toast('undefined')); return true; } },
  { id: 'knock', at: 'hub', max: 2, do: (io, st) => { const mark = st.firstElementChild; after(24000 + Math.random() * 20000, () => { if (mark?.isConnected && !document.hidden) snd.knock(3, { far: true, pan: pick([-0.8, 0.8]), v: 0.9 }); }); return true; } },
  { id: 'sag', at: 'hub', max: 2, do: () => { if (!drone.name) return false; after(3000 + Math.random() * 9000, () => drone.sag(-260, 1.5)); return true; } },
  { id: 'font', at: 'hub', do: () => { after(1200, () => flash('kw-nofont', 520)); return true; } },
  { id: 'lines', at: 'hub', do: () => { after(2000, () => flash('kw-nolines', 650)); return true; } },
  { id: 'cursor', at: 'hub', do: () => { after(2600, () => flash('kw-nocursor', 800)); return true; } },
  // a line of a scene
  { id: 'twice', at: 'line', do: (io, el) => { if (!el.classList.contains('narr')) return false; const c = el.cloneNode(true); el.after(c); return true; } },
  { id: 'stop', at: 'line', do: (io) => { const n = io.skipBtn && textOf(io.skipBtn); return n && lend(n, 'STOP »', 9000); } },
  { id: 'letters', at: 'line', max: 2, do: (io, el) => { slipText(el, 700, 0.08); return true; } },
  { id: 'who', at: 'line', do: (io, el) => { const n = el.classList.contains('say') && textOf(el.querySelector('.who')); return n && lend(n, 'undefined', 1500); } },
  { id: 'go', at: 'line', do: () => { const n = document.querySelector('body > .adv'); return n && lend(textOf(n), 'CONTINUE?', 0); } },
  // choices: two letters, right again as soon as the pointer's on it
  { id: 'choice', at: 'choices', max: 2, do: (io, box) => { const b = pick([...box.querySelectorAll('.btn:not(:disabled):not(.inner-lock)')]); const n = b && [...b.childNodes].find((x) => x.nodeType === 3 && x.data.trim().length > 6); if (!n) return false; const back = lend(n, swap(n.data), 0); if (!back) return false; for (const ev of ['pointerenter', 'focus']) b.addEventListener(ev, back, { once: true }); after(8000, back); return true; } },
  // the buttons' sounds, for the next press or the next few buttons
  { id: 'late', at: 'any', max: 2, do: () => { hookSound('leak', (n) => { if (n !== 'click' && n !== 'select') return false; hookSound('leak', null); setTimeout(() => sfx.play(n), 430); return true; }); return true; } },
  { id: 'mute', at: 'any', max: 2, do: () => { hookSound('leak', (n) => n === 'hover'); after(7000, () => hookSound('leak', null)); return true; } },
  { id: 'double', at: 'any', do: () => { hookSound('leak', (n) => { if (n !== 'click' && n !== 'select') return false; hookSound('leak', null); sfx.play(n); setTimeout(() => sfx.play(n, { gap: 0 }), 170); return true; }); return true; } },
  // windows
  { id: 'log', at: 'log', do: (io, body) => { const l = body.querySelector('.log'); const rows = l?.querySelectorAll('.logrow'); if (!rows || rows.length < 3) return false; l.insertBefore(h('div.logrow', h('span.d', io.game.dateShort()), 'You opened the door.'), rows[2]); return true; } },
  { id: 'letter', at: 'mail', do: (io, box) => { const n = textOf(box.querySelector('.mail-from .dim') || document.createElement('i')); if (!n) return false; const t = io.game.state.time; const next = (t.turn + 1) % 24; return lend(n, `  ${turnDate(next).short} ${t.year + (io.game.state.yearOffset || 0) + (next ? 0 : 1)}`, 0); } },
];

// Something small, if it's time for one. `share`: this place's part of the chance.
function maybe(io, at, el, share = 1) {
  if (used || !on(io) || Math.random() > how(io) * share) return;
  const n = had(io);
  const list = THINGS.filter((t) => (t.at === at || (t.at === 'any' && (at === 'hub' || at === 'line'))) && (n[t.id] || 0) < (t.max || 1));
  // The first one that has something to take hold of.
  for (const t of list.sort(() => Math.random() - 0.5)) {
    let did = false;
    try { did = t.do(io, el); } catch (e) { console.warn('leak', t.id, e); }
    if (did) { used = true; note(io, t.id); return; }
  }
}

export const leak = {
  things: THINGS.map((t) => t.id),
  screen() { used = false; },
  hub(io) {
    if (turnKey !== io.game.state.absTurn) { turnKey = io.game.state.absTurn; used = false; }
    maybe(io, 'hub', io.stage, 0.75);
  },
  topbar(io, bar) { maybe(io, 'topbar', bar, 0.05); },
  line(io, el) { maybe(io, 'line', el, 0.03); },
  choices(io, box) { maybe(io, 'choices', box, 0.12); },
  log(io, body) { maybe(io, 'log', body, 0.6); },
  async mail(io) { await sleep(0); const box = document.querySelector('#modal-root .mail'); if (box) maybe(io, 'mail', box, 0.5); },
  // For checks: do one now, whatever the odds.
  force(io, id, el) { return THINGS.find((t) => t.id === id)?.do(io, el); },
  stop() {
    for (const t of timers) clearTimeout(t);
    timers.clear();
    hookSound('leak', null);
    document.body.classList.remove('kw-nofont', 'kw-nolines', 'kw-nocursor');
    if (/^\(1\) /.test(document.title)) document.title = document.title.slice(4);
    used = false; turnKey = null;
  },
};
