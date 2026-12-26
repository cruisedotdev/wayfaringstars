// A rule, on one of her walks (Agnes Khan's horror; docs/khan/HORROR16.md): it's put up over the whole screen, one word at a time, and the
// goddesses say it. After that she only hears her heart, until it's over or until she's broken it. What it costs her is on the last night.
//
//   rules(E) → R               E: { V, cam, C, root } and maze.js's mood, if there is one
//   R.give(kind, o) → bool     'back' 'run' 'stop' 'down' 'light'. false: there's one already
//     secs: how long it lasts · until(): over as soon as this is true · ahead(): the way that she's going, for 'back' (0 is -z)
//     lit(): is she standing in some light, for 'light' · broken(kind): the lamps are out right now, so anything can be moved · kept(kind)
//   R.step(dt) · R.stop() · R.on (the kind, or null) · R.broke · R.kept
//   flatRule(kind)             the same words, for a page with no 3D
//
// Each word's up for more than half a second, so it's never more than two changes in a second. In Gentler horror they're smaller, nobody says them, and
// the lamps stay on. The place gives back { broke: R.broke }, and horror_mech.js (rulesBroken) puts it away for the last night.
import { h, clear } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';

export const RULES = { back: ['DON’T', 'LOOK', 'BACK'], run: ['DON’T', 'RUN'], stop: ['DON’T', 'STOP'], down: ['DON’T', 'LOOK', 'DOWN'], light: ['KEEP', 'TO', 'THE', 'LIGHT'] };
const TOLD = ['YOU', 'WERE', 'TOLD']; const TAKE = ['DON’T', 'LOOK', 'BACK', 'RUN', 'STOP', 'DOWN', 'KEEP', 'TO', 'THE', 'LIGHT', 'YOU', 'WERE', 'TOLD', 'GOOD'];
const EACH = 0.62; const LASTS = 1.5; const GRACE = 1.6; const DARK = 2.6;
const LONG = { back: 0.3, run: 0.45, stop: 1.8, down: 0.35, light: 1.5 }; // how long she can do it for, in seconds
const gentle = () => document.body.classList.contains('gentle'); const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const flatRule = (kind) => h('p.k3-ruled', RULES[kind].join(' '));

export function rules(E) {
  const { cam, C } = E; const box = h('div.k3-rule', { 'aria-hidden': 'true' }); const read = h('div.k3-read', { 'aria-live': 'assertive' }); box.hidden = true; E.root.append(box, read); snd.ready('rules', 'inside');
  let now = null; let words = null; let bed = null; let beat = 0; let lamp = null;
  const show = (w, small) => {
    clear(box); if (!w) { box.hidden = true; return; } const [W, H] = [E.root.clientWidth || 900, E.root.clientHeight || 560]; const size = Math.min((W * 2.3) / Math.max(3.6, w.length), H * 0.86) * (small ? 0.3 : 1);
    box.className = `k3-rule${small ? ' small' : ''}${still() ? ' calm' : ''}`; box.append(h('b', { style: { fontSize: `${Math.round(size)}px` } }, w)); box.hidden = false;
  };
  const say = (list, { each = EACH, last = LASTS, small = gentle(), v = 1, then = null } = {}) => { words = { list, i: -1, t: 0, each, last, small, v, then }; read.textContent = list.join(' '); };
  const talk = (dt) => {
    if (!words) return; const w = words; w.t -= dt; if (w.t > 0) return; w.i += 1;
    if (w.i >= w.list.length) { words = null; show(null); w.then?.(); return; }
    w.t = w.i === w.list.length - 1 ? w.last : w.each; show(w.list[w.i], w.small); if (!gentle()) snd.play('rules', { take: TAKE.indexOf(w.list[w.i]), v: w.v });
  };
  const over = (how) => { const n = now; now = null; bed?.stop(how === 'kept' ? 3 : 0.15); bed = null; drone.duck(1, how === 'kept' ? 3 : 5); return n; };
  const does = { back: (n) => Math.abs(wrap(cam.yaw - n.ahead())) > 2, run: () => C.run && !!(C.f || C.s), stop: () => !C.f && !C.s, down: () => cam.pitch < -0.55, light: (n) => !n.lit() };
  const R = {
    broke: 0, kept: 0, get on() { return now?.kind || null; }, get busy() { return !!now || !!words || !!lamp; }, get bad() { return now ? clamp(now.bad / LONG[now.kind], 0, 1) : 0; },
    give(kind, { secs = 24, until = null, ahead = () => 0, lit = () => true, broken = null, kept = null } = {}) {
      if (R.busy) return false; now = { kind, secs, until, ahead, lit, broken, kept, t: 0, bad: 0, live: false }; beat = 0; drone.duck(0.12, 0.8); bed = gentle() ? null : snd.loop('inside', { v: 0.001, rate: 0.55 });
      say(RULES[kind], { then: () => { if (now) now.live = true; } }); return true;
    },
    step(dt) {
      talk(dt);
      if (lamp) { lamp.t += dt; if (E.mood) E.mood.lamp = lamp.t < DARK ? 0 : clamp((lamp.t - DARK) / 1.4, 0, 1) * lamp.was; if (!lamp.done && lamp.t > 0.5) { lamp.done = true; lamp.f?.(); } if (lamp.t > DARK + 1.4) { if (E.mood) E.mood.lamp = lamp.was; lamp = null; } }
      const n = now; if (!n || !n.live) return; n.t += dt; const u = clamp(n.t / n.secs, 0, 1); const k = clamp(n.bad / LONG[n.kind], 0, 1);
      beat -= dt; if (beat <= 0) { beat = 1.02 - 0.3 * u - 0.28 * k; snd.play('heart', { v: 0.5 + 0.35 * u + 0.25 * k }); } bed?.set({ v: 0.12 + 0.5 * u });
      if (n.t > GRACE) n.bad = does[n.kind](n) ? n.bad + dt : Math.max(0, n.bad - dt * 1.5);
      if (n.bad >= LONG[n.kind]) {
        R.broke += 1; over('broken'); if (!gentle()) { snd.play('clunk', { v: 0.9 }); lamp = { t: 0, was: E.mood?.lamp ?? 1, f: () => n.broken?.(n.kind), done: false }; E.V.body?.scare?.(0.8); } else n.broken?.(n.kind);
        say(TOLD, { each: 0.56, last: 1.1 }); return;
      }
      if (n.until ? n.until() || n.t > n.secs * 3 : n.t >= n.secs) { R.kept += 1; over('kept'); say(['GOOD'], { last: 1.2, small: true, v: 0.4 }); n.kept?.(n.kind); }
    },
    stop() { bed?.stop(0.2); if (now) drone.duck(1, 1); now = words = bed = null; box.remove(); read.remove(); },
  };
  E.V.onEnd(() => R.stop()); if (window.WFS?.test) window.WFS.rule = R; return R;
}
