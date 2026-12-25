// Small frights (docs/khan/HORROR14.md §2). It's always something ordinary that she can see or hear beforehand: a shutter that's stuck, a locker that rattles, a chain
// that goes under a gate. It goes off when she's just gone past it, and that's all there is to it. There's never anybody there, and nothing's different afterwards.
//
//   deal(walk, rand) → { what: true | false }    which ones are out there on this walk. true: it goes off. false: it's there, and it doesn't. Up to two of them go off
//   ready(E, secs)      has it been long enough since the last one, and since the van's alarm?
//   bang(E, what, name, x, z, o)                 the noise (or null, if it's making its own), from there, and what it does to her. o: { v, take, kick: { y, f, pitch, roll }, scare, at: secs until it hits }
//
// The ones that somebody hasn't had yet come first, and when they've had all of them they can come back. That's remembered in wfs.frights in localStorage, and nothing else is:
// { race: [what, …], hall: […], milk: […] }. In test runs it isn't. With the gentler horror they're all there, but they're quiet, and nothing pushes her.
import { snd } from './snd.js';
import { gentle, clamp, bearing, dist, panOf } from './view.js';

export const WALKS = { race: ['shutter', 'speaker', 'chairs'], hall: ['piano', 'locker'], milk: ['dog', 'can', 'crossing'] };
const KEY = 'wfs.frights'; const SAME = { race: 0.5, hall: 0.6, milk: 0.5 }; // how many of the others are out there anyway, so that about half of what she sees doesn't do anything
const testing = () => new URLSearchParams(location.search).has('test') || !!window.WFS?.test;
let own = {}; const read = () => { if (testing()) return own; try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return own; } };
const mixed = (l, r) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };

export function deal(walk, rand = Math.random, had = read()[walk] || []) {
  const all = WALKS[walk]; let left = all.filter((k) => !had.includes(k)); if (!left.length) left = all.filter((k) => k !== had[had.length - 1]);
  const q = rand(); const goes = mixed(left, rand).slice(0, q < 0.27 ? 0 : q < 0.77 ? 1 : 2); const out = {};
  for (const k of all) if (goes.includes(k)) out[k] = true; else if (rand() < SAME[walk]) out[k] = false; return out;
}
export function had(what) {
  const walk = Object.keys(WALKS).find((k) => WALKS[k].includes(what)); const all = read(); const was = (all[walk] || []).filter((k) => k !== what); all[walk] = was.length >= WALKS[walk].length - 1 ? [what] : [...was, what];
  own = all; if (testing()) return; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* it'll be new again next time */ }
}
export const ready = (E, secs = 70) => E.t - (E.fright ?? -999) > secs && E.t - (E.alarm ?? -999) > 120;
export function bang(E, what, name, x, z, { v = 1, take, kick = null, scare = 1, at = 0, rate = 1 } = {}) {
  const soft = gentle(); E.fright = E.t; had(what); const d = dist(E.cam, x, z); if (name) snd.play(name, { v: v * (soft ? 0.22 : 1), take, rate, pan: panOf(bearing(E.cam, x, z)) * clamp(d / 3, 0, 1) });
  if (window.WFS?.test) (window.WFS.bangs ||= []).push([what, +E.t.toFixed(1)]); if (soft) return; const hit = () => { if (!E.V.alive || E.over) return; const e = bearing(E.cam, x, z) > 0 ? -1 : 1; if (kick) E.V.body.kick({ ...kick, roll: e * (kick.roll || 0) }); E.V.body.scare(scare); }; if (at) setTimeout(hit, at * 1000); else hit();
}
