// The horror's own bugs (docs/khan/HORROR2.md 9, 10, 19): buttons that knock, buttons that press
// themselves, a top bar that says the wrong thing, letters that slip, and a crash that isn't one.
//
//   wrong.night(n)        how wrong the interface is tonight (0: not at all)      wrong.stop()
//   wrong.buttons(mode)   'normal' | 'knock' | 'silent', or null to go back to tonight's own mix
//   wrong.text(el, ms)    letters in an element go wrong, and come back
//   wrong.smear(ms)       the page smears and tears for a moment
//   wrong.line(io, el)    a line of the story that's just come up (webio.js)
//   wrong.crash(io, { message, lines }), wrong.restart(io), wrong.slots(io)   → when they're over
//
// What it can never do: change a save, a setting or a choice; stop the top bar from working (a press can be
// refused once, and the next one always goes through); press a button in the top bar, in a window, or one
// marked data-dwell="no". OPTIONS → Gentler horror leaves nothing of this but the words.
import { h, clear, win, btn, modal, modalOpen, sleep, toast } from '../dom.js';
import { sfx } from '../sfx.js';
import { slotMeta, SLOTS } from '../store.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { outside } from './outside.js';

const gentle = () => document.body.classList.contains('gentle');
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ── one hook on the game's sounds, shared (this file, leak.js, haunt.js). First to say true wins. ──
const hooks = new Map();
export function hookSound(id, fn) {
  if (fn) hooks.set(id, fn); else hooks.delete(id);
  sfx.hook = hooks.size ? (name) => { for (const f of hooks.values()) if (f(name)) return true; return false; } : null;
}

// ───────────────────────── tonight ─────────────────────────
// [normal, knock, silent] · label: how often a top bar label is wrong · refuse: how often a first press is
const NIGHTS = {
  2: { mix: [1, 0, 0], label: 0, refuse: 0.25 }, 3: { mix: [0.85, 0, 0.15], label: 0.12, refuse: 0 },
  4: { mix: [0.85, 0, 0.15], label: 0.15, refuse: 0.4 }, 5: { mix: [0.35, 0.55, 0.1], label: 0.2, refuse: 0 },
  6: { mix: [0.45, 0.25, 0.3], label: 0.2, refuse: 0.4 }, 7: { mix: [0.3, 0.45, 0.25], label: 0.3, refuse: 0 },
  8: { mix: [0.45, 0.3, 0.25], label: 0.25, refuse: 0.5 }, 9: { mix: [0.2, 0.5, 0.3], label: 0.45, refuse: 0.6 },
  10: { mix: [0.25, 0.25, 0.5], label: 0.4, refuse: 0 }, 11: { mix: [0.15, 0.6, 0.25], label: 0.4, refuse: 0.4 },
  12: { mix: [0.4, 0.25, 0.35], label: 0.3, refuse: 0 }, 13: { mix: [0.35, 0.3, 0.35], label: 0.35, refuse: 0.4 },
  14: { mix: [0.2, 0.3, 0.5], label: 0.4, refuse: 0 }, 15: { mix: [0.2, 0.5, 0.3], label: 0.5, refuse: 0 },
};
let night = 0;
let forced = null;
let mode = 'normal';
let modeUntil = 0;
const later = new Set();   // timers to drop on stop()
const after = (ms, fn) => { const t = setTimeout(() => { later.delete(t); fn(); }, ms); later.add(t); return t; };

function modeNow() {
  if (gentle()) return 'normal';
  if (forced) return forced;
  if (!night) return 'normal';
  const t = performance.now();
  if (t > modeUntil) {
    const r = Math.random(); const [a, b] = (NIGHTS[night] || NIGHTS[2]).mix;
    mode = r < a ? 'normal' : r < a + b ? 'knock' : 'silent';
    modeUntil = t + 14000 + Math.random() * 22000;
  }
  return mode;
}
let backAt = 0;
function buttonSound(name) {
  if (!['click', 'select', 'hover', 'open', 'close'].includes(name)) return false;
  const m = modeNow();
  if (m === 'normal') return false;
  if (m === 'silent' || name === 'hover') return true;
  if (name === 'open' || name === 'close') return false;
  snd.knock(1, { v: 0.8 });
  const t = performance.now();
  if (t > backAt && Math.random() < 0.16) {
    backAt = t + 25000;
    after(900 + Math.random() * 1500, () => snd.knock(Math.random() < 0.6 ? 2 : 3, { far: true, v: 1, pan: pick([-0.85, 0.85]) }));
  }
  return true;
}

// ───────────────────────── a button you've rested on too long ─────────────────────────
const HOLD = 3500;
const NOT = /^\W*(delete|overwrite|reset|retire|return|quit|import|export|download|save|load|options|menu|editor|auto|skip|buy|sell)\b/i;
export function mayDwell(b) {
  if (!b?.matches?.('.btn') || b.disabled || b.getAttribute('aria-disabled') === 'true') return false;
  if (!b.closest('#stage') || b.closest('#topbar, #modal-root, .story-tools, .kh-ends, [data-dwell="no"]')) return false;
  return !NOT.test(b.textContent.trim());
}
let dw = null; // { b, t0, el, armed }
const undwell = () => { dw?.el?.remove(); if (dw) cancelAnimationFrame(dw.raf); dw = null; };
const dwellOn = () => night >= 5 && !gentle();
function dwellStep() {
  const d = dw;
  if (!d) return;
  if (!d.b.isConnected || modalOpen() || document.hidden || !dwellOn() || !mayDwell(d.b)) { undwell(); return; }
  const k = (performance.now() - d.t0) / HOLD;
  if (k > 0.2) {
    if (!d.el) { d.el = h('div.kw-dwell', { 'aria-hidden': 'true' }); document.body.append(d.el); }
    const r = d.b.getBoundingClientRect();
    Object.assign(d.el.style, { left: `${r.left}px`, top: `${r.bottom - 3}px`, width: `${(r.width * Math.min(1, (k - 0.2) / 0.8)).toFixed(1)}px` });
  }
  if (k >= 1) {
    const { b } = d;
    undwell();
    spent = b;
    snd.knock(1, { v: 0.9 });
    b.click();
    return;
  }
  d.raf = requestAnimationFrame(dwellStep);
}
let spent = null; // pressed itself just now: they have to leave it first
document.addEventListener('pointermove', (e) => {
  if (!dwellOn() || e.pointerType !== 'mouse') { if (dw) undwell(); return; }
  const b = e.target.closest?.('.btn') || null;
  if (b !== spent) spent = null;
  // It only starts from a move they made on it, so a button that turns up under a still pointer is safe.
  if (dw && dw.b !== b) undwell();
  if (!dw && b && b !== spent && !modalOpen() && mayDwell(b)) { dw = { b, t0: performance.now(), el: null, raf: 0 }; dw.raf = requestAnimationFrame(dwellStep); }
}, { passive: true });
document.addEventListener('pointerdown', undwell, { passive: true, capture: true });
document.addEventListener('pointerleave', undwell);
document.addEventListener('keydown', undwell, { passive: true, capture: true });

// ───────────────────────── the top bar ─────────────────────────
const LABELS = { MENU: ['STAY'], SAVE: ['SHE KNOWS'], OPTIONS: ['NO'], LOG: ['WE SAW'], DIARY: ['OURS'] };
const DATES = ['Early January 1992', 'Late January 1992', 'Late December 2005', 'Today'];
const REFUSALS = ['You’re not finished.', 'Stay a little longer.', 'You only just got here.', 'Who’d look after her?'];
let refusals = 0;       // so far, in this route
let refusedNight = 0;   // the night of the last one
let pass = false;       // the last press was refused: the next one always goes through

export function topbar(io, bar) {
  if (!night || gentle()) return;
  const N = NIGHTS[night];
  if (!N) return;
  for (const b of bar.querySelectorAll('.menu .btn')) {
    const real = b.textContent.trim();
    const to = LABELS[real];
    if (!to || Math.random() > N.label * 0.5) continue;
    // What it really does stays in the tooltip, and is what a screen reader says.
    if (!b.title) b.title = real;
    b.setAttribute('aria-label', real);
    b.dataset.real = real;
    b.textContent = pick(to);
  }
  const when = bar.querySelector('.when');
  if (when && Math.random() < N.label * 0.4) { when.dataset.real = when.textContent; when.textContent = `${io.game.state.name} · ${pick(DATES)}`; }
}
function refuse(e) {
  const b = e.target.closest?.('#topbar .btn');
  if (!b || !night || gentle()) return;
  if (pass) { pass = false; return; }
  const N = NIGHTS[night];
  if (!N || refusals >= 5 || refusedNight === night || Math.random() > N.refuse) return;
  refusals += 1; refusedNight = night; pass = true;
  e.preventDefault(); e.stopImmediatePropagation();
  snd.knock(2, { far: true, pan: pick([-0.8, 0.8]) });
  const line = pick(REFUSALS);
  const when = document.querySelector('#topbar .when');
  if (when?.offsetParent) { when.dataset.real ??= when.textContent; when.textContent = line; after(3200, () => { if (when.textContent === line) when.textContent = when.dataset.real; }); } else toast(line);
}
document.addEventListener('click', refuse, true);

// ───────────────────────── a hang ─────────────────────────
// Once a night on some nights, a choice doesn't seem to do anything. Everything on the page has stopped. Then
// it goes through, and it's the one that they pressed.
const HANGS = [6, 8, 10, 13];
let hung = 0;          // the night of the last one
let through = null;    // the press that's on its way through
function hang(e) {
  const b = e.target.closest?.('.choices .btn');
  if (!b || b === through || b.disabled || gentle() || hung === night || !HANGS.includes(night) || Math.random() > 0.6) return;
  hung = night;
  e.preventDefault(); e.stopImmediatePropagation();
  document.body.classList.add('kw-hang');
  drone.sag(-90, 1.6);
  after(1700, () => { document.body.classList.remove('kw-hang'); through = b; if (b.isConnected) b.click(); through = null; });
}
document.addEventListener('click', hang, true);

// ───────────────────────── a line of the story ─────────────────────────
let lineAt = 0;
export function line(io, el) {
  // Somebody who's been given away: a name, or what she says, with a bar over it.
  if (el.textContent.includes('█')) bars(el);
  if (night < 3 || gentle() || io.skip) return;
  // Three nights before the end the game starts to get one of the names right.
  const who = night >= 12 && el.querySelector('.who');
  if (who && who.textContent === 'EEJEE' && Math.random() < 0.45) { who.textContent = 'MOTHER'; after(420, () => { who.textContent = 'EEJEE'; }); return; }
  const t = performance.now();
  if (t > lineAt && Math.random() < 0.02 + night * 0.006) { lineAt = t + 22000; text(el, 1100, 0.12); }
}

function bars(el) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = [];
  while (walk.nextNode()) if (walk.currentNode.data.includes('█')) nodes.push(walk.currentNode);
  for (const n of nodes) n.replaceWith(...n.data.split(/(█+)/).filter(Boolean).map((t) => (t[0] === '█' ? h('span.kh-bar', { 'aria-label': 'blank' }, t) : t)));
}

// ───────────────────────── letters ─────────────────────────
// el's own letters change places with others and come back. Only text is touched: buttons keep working.
export async function text(el, ms = 1400, amount = 0.14) {
  if (!el) return;
  const nodes = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) if (walk.currentNode.data.trim().length > 1) nodes.push({ n: walk.currentNode, was: walk.currentNode.data, now: walk.currentNode.data });
  const pool = nodes.map((x) => x.was).join('').replace(/\s/g, '') || 'x';
  const slip = (t, k) => [...t].map((c) => (/\s/.test(c) || Math.random() > k ? c : pool[Math.floor(Math.random() * pool.length)])).join('');
  const put = (x, t) => { if (x.n.isConnected && x.n.data === x.now) { x.n.data = t; x.now = t; } };
  const steps = still() ? 1 : Math.max(1, Math.round(ms / 340)); // three changes a second, and no more
  for (let i = 0; i < steps; i++) {
    for (const x of nodes) put(x, slip(x.was, amount * (1 - Math.abs(i / steps - 0.4))));
    await sleep(ms / steps);
  }
  for (const x of nodes) put(x, x.was);
}

// ───────────────────────── the page ─────────────────────────
// Two copies of the page, each cut into bands that slide sideways over the real one. The real page doesn't
// move, and it's still there underneath.
export async function smear(ms = 900) {
  if (gentle() || still()) return;
  const frame = document.getElementById('frame');
  if (!frame || document.querySelector('.kw-smear')) return;
  snd.play('glitch', { v: 0.7 });
  const at = document.getElementById('stage')?.scrollTop || 0;
  const made = [0, 1].map(() => {
    const c = frame.cloneNode(true);
    c.classList.add('kw-smear'); c.inert = true; c.setAttribute('aria-hidden', 'true');
    c.querySelector('#toasts')?.remove(); c.querySelector('#modal-root')?.remove();
    // A copied canvas is blank: give it back what was on it.
    const from = frame.querySelectorAll('canvas');
    c.querySelectorAll('canvas').forEach((x, i) => { try { x.getContext('2d')?.drawImage(from[i], 0, 0); } catch { /* it stays blank */ } });
    return c;
  });
  document.body.append(...made);
  for (const c of made) { const s = c.querySelector('#stage'); if (s) s.scrollTop = at; }
  const steps = Math.max(1, Math.round(ms / 340));
  for (let i = 0; i < steps; i++) {
    made.forEach((c, k) => {
      const cuts = []; let y = Math.random() * 14;
      while (y < 100) { const t = 1.5 + Math.random() * 9; cuts.push(`0 ${y}%, 100% ${y}%, 100% ${y + t}%, 0 ${y + t}%, 0 ${y}%`); y += t + 5 + Math.random() * 16; }
      c.style.clipPath = `polygon(0 0, ${cuts.join(', 0 0, ')}, 0 0)`;
      c.style.setProperty('--dx', `${((k ? -1 : 1) * (14 + Math.random() * 70) * (0.4 + i / steps)).toFixed(0)}px`);
      c.style.setProperty('--sk', `${((Math.random() - 0.5) * 5).toFixed(1)}deg`);
      c.style.setProperty('--sy', (1 + Math.random() * 0.16).toFixed(2));
    });
    await sleep(ms / steps);
  }
  for (const c of made) c.remove();
}

// ───────────────────────── a crash ─────────────────────────
// The game's own crash window (main.js crashReport), word for word, with something else in the box. What it
// says about the autosave is true: the night was saved when it started.
export async function crash(io, { message = 'she is still here', lines = [] } = {}) {
  if (gentle()) return;
  const t = io.game.state.time;
  await smear(500);
  drone.cut();
  await modal((close) => win('SOMETHING BROKE', [
    h('p', 'The engine hit an error. Your last autosave (start of this turn) is safe in its slot. If you report this, include the text below.'),
    h('textarea', { readonly: true, 'data-pretend': '' }, `Error: ${String(message).replace(/^Error: /, '')}\n${lines.map((l) => `    at ${l}`).join('\n')}\n\npath=${io.game.state.pathId} phase=${t.phase} year=${t.year} turn=${t.turn} step=${t.step}`),
    h('div.actions', btn('Back to title', () => close(), { cls: 'on' })),
  ]), { dismissable: false });
}

// A cold start: black, and then what a game says while it's getting up. About three seconds.
export async function restart(io) {
  if (gentle()) return;
  drone.cut();
  const el = h('div.kw-boot', { 'aria-hidden': 'true' });
  document.body.append(el);
  try {
    await sleep(1000);
    snd.play('switch');
    const rows = [`WAYFARING STARS v${io.app?.version || ''}`, 'Loading content', 'Loading saves', 'Loading Agnes Khan', 'Loading Agnes Khan', 'Loading Agnes Khan'];
    for (const [i, r] of rows.entries()) { el.append(h('div', r)); await sleep(i < 3 ? 260 : 420); }
    clear(el);
    await sleep(320);
  } finally { el.remove(); }
}

// LOAD, as it really looks, except that hers read Empty. for a few seconds. It only draws: nothing here can
// load, delete or write a slot, and BACK puts the names back before it lets go.
export function slots(io, { ms = 4500, into = io.stage } = {}) {
  return new Promise((resolve) => {
    const meta = slotMeta(); const D = io.app?.content?.difficulty || {};
    const mine = (m) => m?.pathId === 'agnes_khan';
    const row = (n, m) => win(`SLOT ${n}`, m ? [
      h('div.row', h('span.grow', h('b', m.name), h('span.dim', `${m.disc ? ` · ${m.disc}` : ''}${D[m.diff] ? ` · ${D[m.diff].label}` : ''} · ${m.label}${m.ended ? ' · ENDED' : ''}`)), h('span.dim', new Date(m.updated).toLocaleString())),
    ] : h('span.dim', 'Empty.'));
    let back = gentle();
    const list = h('div.stack');
    const draw = () => { clear(list); for (let n = 1; n <= SLOTS; n++) list.append(row(n, !back && mine(meta[n]) ? null : meta[n])); };
    const restore = () => { if (back) return; back = true; if (list.isConnected) { snd.play('switch'); draw(); } };
    let leaving = false;
    const b = btn('← BACK', async () => { if (leaving) return; leaving = true; if (!back) { restore(); await sleep(1100); } clear(into).append(...was); into.scrollTop = top; resolve(); }, { cls: 'small' });
    const was = [...into.childNodes]; const top = into.scrollTop; // the night goes on where it was
    clear(into);
    into.append(h('div.page', h('div.row', b), h('h2', 'LOAD'), list));
    draw();
    if (!back) setTimeout(restore, ms);
  });
}

export const wrong = {
  get tonight() { return night; },
  night(n) {
    if (n === night) return;
    night = gentle() ? 0 : n || 0;
    forced = null; undwell(); // `pass` stays: a press refused last night still goes through tonight
    modeUntil = 0;
    if (night === 5) { mode = 'knock'; modeUntil = performance.now() + 40000; } // the first time, so it's noticed
    hookSound('wrong', night ? buttonSound : null);
  },
  buttons(m) { forced = m || null; modeUntil = 0; hookSound('wrong', night || forced ? buttonSound : null); },
  topbar, line, text, smear, crash, restart, slots,
  stop() {
    night = 0; forced = null; pass = false; refusals = 0; refusedNight = 0; hung = 0;
    document.body.classList.remove('kw-hang');
    undwell();
    hookSound('wrong', null);
    for (const t of later) clearTimeout(t);
    later.clear();
    for (const x of document.querySelectorAll('#topbar [data-real]')) x.textContent = x.dataset.real;
    document.querySelectorAll('.kw-smear, .kw-boot, .kw-dwell').forEach((x) => x.remove());
  },
};

// For ui/khan/stage.js: what a scene's { fx } beats can ask for. The ones that take time need `wait: true`.
export const WRONG_FX = {
  wrong(io, a) { wrong.night(a.n); io.renderTopbar?.(); },
  buttons(io, a) { wrong.buttons(a.mode); },
  crash: (io, a) => crash(io, a),
  restart: (io) => restart(io),
  smear: (io, a) => smear(a.ms),
  clip(io, a) { outside.clip(a.line); },
};
