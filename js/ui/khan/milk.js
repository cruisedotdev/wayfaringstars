// She's out of milk (Agnes Khan's horror, docs/khan/HORROR10.md). It's the first week of June, and it's three in the morning. She goes out by the
// front gate, down four streets to the konbini, and buys a carton. On the way home it's the konbini again where the dormitory ought to be, two to
// five times, and then it's the dormitory.
//
// It's a ring. Going out it's dorm → l1 → l2 → l3 → l4 → shop, and she walks home through the same streets the other way. The last corner (HOME) is
// at the dormitory's end of l1, and the konbini's street has got the very same corner at its far end. So l1 can have either of them around it, and
// it's made up its mind before she's near enough to see. Behind her, the corner that she's come around has a dead end after it.
//
// Everything's the same each time, except for one small thing, some of the times (WRONG, street.js). Nothing says so.
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { dormGate, lane, shopfront, konbini, cornerOf, hums, WRONG } from './street.js';
import { clamp } from './view.js';

const SAYS = { out: 'It’s five minutes there and five minutes back.', unpaid: 'I haven’t paid for it.', paid: 'There’s nobody here to pay.', second: 'I’ve turned the wrong way.', fourth: 'I live here. I know where I live.' };
const some = (l) => l[Math.floor(Math.random() * l.length)];
const LOOPS = (spec) => spec?.loops ?? 2 + Math.floor(Math.random() * 4);

// The corners. HOME's the one that's by the dormitory, and by the konbini. There's a window with a light on at LIT.
const HOME = cornerOf({ turn: 'right', seed: 7, a: 4, na: 4.4, walls: ['block', 'hedge', 'plaster', 'block'], kinds: ['old', 'new', 'new'] });
const LIT = cornerOf({ turn: 'left', seed: 21, glow: [0, 1], walls: ['plaster', 'block', 'hedge', 'rails'], kinds: ['new', 'old', 'new'] });
const DARK = cornerOf({ turn: 'right', seed: 33, off: true, walls: ['rails', 'plaster', 'block', 'hedge'], kinds: ['new', 'new', 'old'] });
const DEEP = cornerOf({ turn: 'left', seed: 46, walls: ['hedge', 'block', 'block', 'plaster'], kinds: ['old', 'new', 'new'] });
const LAST = cornerOf({ turn: 'left', seed: 58, b: 4, walls: ['block', 'rails', 'plaster', 'block'], kinds: ['new', 'old', 'new'] });
const BACK = cornerOf({ turn: 'left', seed: 64 });
const LANES = {
  l1: { len: 17.5, end: 'left', seed: 2, from: HOME, to: LIT, has: { left: ['pots'], right: ['vend'] }, kinds: ['block', 'plaster', 'hedge'] },
  l2: { len: 18.5, end: 'right', seed: 3, from: LIT, to: DARK, mirror: true, has: { left: ['gate'], right: ['truck'] }, kinds: ['plaster', 'hedge', 'block'] },
  l3: { len: 18, end: 'left', seed: 5, from: DARK, to: DEEP, has: { left: ['garage'], right: ['shrine'] }, kinds: ['hedge', 'block', 'block'] },
  l4: { len: 17.5, end: 'left', seed: 9, from: DEEP, to: LAST, has: { left: ['trash', 'gap', 'bike'], right: ['pots'] }, kinds: ['block', 'plaster', 'rails'] },
  l5: { len: 12, end: 'wall', seed: 11, from: HOME, to: BACK, has: { left: [], right: ['pots'] }, kinds: ['block', 'hedge'] },
};

export function milkWidget(io, spec = {}) {
  const loops = LOOPS(spec); const state = { milk: false, paid: false }; const run = { n: 0, picked: 0, wrong: null, had: [], said: new Set(), late: 0, last: false, log: [] }; let bed = null; let hum = null; let out = 0; let level = 0;
  const now = () => run.wrong; const say = (E, k, wait = 0) => { if (run.said.has(k)) return; run.said.add(k); if (wait) run.late = { k, t: wait }; else E.W.say(SAYS[k]); };
  // What's different on the next way home. Nothing is, the first time, and it's never the same thing twice.
  const pick = () => { if (run.picked > run.n) return; run.picked = run.n + 1; const at = run.picked; const p = spec.wrong ? 1 : at < 2 ? 0 : at === 2 ? 0.4 : 0.72; const rest = WRONG.filter((k) => !run.had.includes(k)); run.wrong = spec.wrong?.[at - 1] ?? (rest.length && Math.random() < p ? some(rest) : null); if (run.wrong) run.had.push(run.wrong); run.log.push(run.wrong); };
  const street = (id) => (E) => { const s = lane(E.G, { ...LANES[id], now }, E); s.next = { in: { l1: ['dorm', 'out'], l2: ['l1', 'out'], l3: ['l2', 'out'], l4: ['l3', 'out'], l5: ['shop', 'out'] }[id], ...(id === 'l5' ? {} : { out: { l1: 'l2', l2: 'l3', l3: 'l4', l4: 'shop' }[id] }) }; const { fresh, enter } = s;
    s.fresh = (E2) => { fresh(E2); if (id === 'l1') s.next.in = state.paid && run.n < loops ? ['shop', 'out'] : ['dorm', 'out']; };
    s.enter = (E2, from) => { enter(E2, from); if (!state.paid || from !== 'out') return; if (id === 'l2' && run.n < loops) pick(); if (id === 'l3' && run.n >= loops) run.last = true; }; return s; };
  const segs = {
    dorm: (E) => { const s = dormGate(E.G, { to: HOME, now, home: () => state.paid, on: (w, E2) => { if (w === 'out' && !state.paid) say(E2, 'out'); else if (w === 'home') E2.end(null, 1700); } }, E); s.next = { out: 'l1' }; return s; },
    l1: street('l1'), l2: street('l2'), l3: street('l3'), l4: street('l4'), l5: street('l5'),
    shop: (E) => { const s = shopfront(E.G, { from: LAST, to: HOME, now }, E); s.next = { in: ['l4', 'out'], out: 'l5', shop: 'kon' }; const { fresh, enter, step } = s;
      s.fresh = (E2) => { fresh(E2); s.told = s.turned = false; };
      s.enter = (E2, from) => { enter(E2, from); if (from !== 'out' || s.told || s.links.out?.seg.id !== 'l1') return; s.told = true; run.n += 1; if (run.n === 1) say(E2, 'second', 2.6); else if (run.n === 3 && run.n < loops) say(E2, 'fourth', 2.6); };
      // Once she's gone far enough past the corner that she can't see around it, there's nothing that way.
      s.step = (E2, dt, t) => { step(E2, dt, t); if (s.told && !s.turned && E2.cam.z > -14 && E2.unseen('out')) { s.turned = true; E2.swap(s, 'out', 'l5', 'in'); } }; return s; },
    kon: (E) => { const s = konbini(E.G, { mode: 'street', state, now, on: (w, E2, it) => { if (w === 'paid') say(E2, 'paid', 1.6); else if (w === 'taken') E2.carry([it], { at: [0.27, -0.45, -0.68], k: 1.35, ry: -0.35, rx: 0.06 }); else if (w === 'unpaid' && E2.t - (run.asked ?? -99) > 11) { run.asked = E2.t; E2.W.say(SAYS.unpaid); } } }, E); s.next = { in: ['shop', 'shop'] }; return s; },
  };
  const M = { label: 'It’s three in the morning, and it’s warm, and all the houses are dark except for one.', start: 'dorm', speed: 1.85, segs, all: ['l1', 'l2', 'l3', 'l4', 'shop', 'kon', 'l5', 'l1', 'l2', 'l3', 'l4', 'shop', 'kon', 'dorm'], from: { x: -7.6, z: -6.2, yaw: Math.PI / 2 },
    begin(E) { drone.set(null, 2); bed = snd.loop('night', { v: 0.0001 }); hum = snd.loop('vend', { v: 0.0001 }); E.V.onEnd(() => { bed?.stop(0.8); hum?.stop(0.4); }); spec.test?.({ E, run, state, loops }); },
    step(E, dt) {
      if (window.WFS?.test && window.WFS.walk) window.WFS.walk.milk ||= { run, state, loops };
      // The night's as quiet as it can be. It's quieter in the shop, and the last time that she walks home it goes away altogether.
      const inside = E.cur.id === 'kon'; for (const it of E.carried || []) { const to = inside ? 1 : 0.5; const k = (it.tint?.[0] ?? 1); const v = k + (to - k) * (1 - Math.exp(-dt * 3)); it.tint = [v, v, v]; } // it's as bright as where she is out += ((inside ? 0.12 : 1) - out) * (1 - Math.exp(-dt * 4)); if (run.last) level = Math.max(0, level - dt / 20); else level = Math.min(1, level + dt / 3); bed?.set({ v: Math.max(0.0001, 0.2 * out * level) });
      const q = hums(E); hum?.set({ v: q ? Math.max(0.0001, 0.42 / (1 + (q.d / 2.2) ** 2) * out) : 0.0001, pan: clamp(q?.pan || 0, -0.8, 0.8) });
      if (run.late && (run.late.t -= dt) <= 0) { const { k } = run.late; run.late = 0; E.W.say(SAYS[k]); }
    } };
  return maze(io, spec, M);
}

// ───────────────────────── in words ─────────────────────────
// Where there's no 3D. She comes back to it as many times as she would have.
const PAGES = {
  gate: ['You go out through the gate. It’s three in the morning, and it’s warm, and all the houses are dark except for one.', 'WALK', 'gate'],
  there: ['There’s a drinks machine humming at the corner. You go past it, and past the mirror on its pole, and past somebody’s bicycle.', 'WALK', 'floor'],
  shop: ['The konbini’s so bright that it hurts. There isn’t anybody behind the counter.', 'TAKE THE MILK', 'shopbell'],
  pay: ['You put the money down on the tray. You wait for a while, but nobody comes for it.', 'GO HOME', 'coins'],
  first: ['You go past the bicycle, and the mirror, and the drinks machine. You turn the last corner, and it’s the konbini.', 'WALK', 'floor'],
  again: [['You go past the bicycle, and the mirror, and the drinks machine, and you turn the corner. It’s the konbini.', 'WALK', 'floor'], ['The bicycle’s facing the other way. You’re nearly sure that it is. You turn the corner, and it’s the konbini.', 'WALK', 'floor'], ['Your money’s still on the tray. You can see it from out here.', 'WALK', 'floor']],
  home: ['You turn the corner, and it’s the dormitory.', 'GO IN', 'floor'],
};
export function milkText(io, spec = {}) {
  return new Promise((resolve) => {
    const loops = LOOPS(spec); const pages = [PAGES.gate, PAGES.there, PAGES.shop, PAGES.pay, PAGES.first, ...Array.from({ length: Math.max(0, loops - 1) }, (_, i) => PAGES.again[i % 3]), PAGES.home]; let n = 0;
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THREE IN THE MORNING', [say, acts])); drone.set(null, 2); const bed = snd.loop('night', { v: 0.2 });
    const show = () => { const p = pages[n]; if (!p) { bed?.stop(0.6); clear(io.stage); resolve(null); return; } clear(say); clear(acts); snd.play(p[2], { v: 0.7 }); if (n === pages.length - 2) bed?.stop(6); say.append(h('p', p[0])); acts.append(btn(p[1], () => { n += 1; if (p === PAGES.shop) snd.play('fridgedoor', { v: 0.7 }); show(); }, { cls: 'pixel' })); };
    show();
  });
}
