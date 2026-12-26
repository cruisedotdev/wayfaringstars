// The staircase (Agnes Khan's horror; docs/khan/HORROR17.md §5). She's only going down one floor. After two of them there's somebody else on the stairs, a few floors up, who's
// going down, too, and who stops whenever she does, one step later. There's never anything to see of them: the handrail shakes up there, a lamp gets darker for a
// moment, and where they've been the steps are wet.
//
//   stairsWidget(io, spec) → { still, tried }     spec: { seed, why: 'water' | 'carton', fallback }. still: she stood there and let them go past, and it wasn't only that they'd had enough
//   stairsText(io, spec)   the same thing in words
//
// What gets her out is standing still. When she's done that for long enough (HOLD), they come all the way down, past her, and on. From there on she's the one who's behind, the numbers
// go down the way they ought to, and there's a door on the first floor. If she never thinks of it, they stop waiting after a while (LATE) and go past her anyway.
//
// There's one floor (stairs_well.js), and it's drawn as often as anybody could see it. `lap` is how many of them she's gone down. Where somebody is on the stairs is how many steps
// down it is (along(), spot()), hers and theirs.
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze, move } from '../maze.js';
import { mat4 } from '../gl.js';
import { mesh } from '../places.js';
import { at as put } from '../models.js';
import { milkCarton } from '../indoors.js';
import { standing } from '../glass.js';
import { door, thing } from '../stands.js';
import { flatWhisper } from '../whisper.js';
import { clamp, ease, bearing, dist, panOf, gentle } from '../view.js';
import { dice, pick, ready, aside, light, paint } from './stairs_kit.js';
import { well, where, along, spot, part, H, X, GAP, D1, FAR, ZL, PER } from './stairs_well.js';

const Y0 = 300; // how high up the first landing is. The haze is thicker close to the ground (gl.js), and there isn't any ground here
const HOLD = 17; const LATE = 215; const OUT = 455; // in seconds
const FULL = [-4, 4]; const DEEP = 38; // how many floors up and down are drawn with everything on them, and how many there are in the end
// What it says on the landings on the way down. The first one's where she lives. null: there's no number there. After the last one it starts again from the third.
const NUMBERS = [[2, 1, 1, 1, 3, 12, null, 1, 7, 40, null], [2, 2, 2, 1, 4, 11, null, 2, 9, 2, null], [2, 1, 2, 1, 2, 23, null, 5, 1, 18, null], [2, 1, 1, 6, 6, 6, null, 13, 1, 1, null]];
// How wide and how deep half of it is, and how far it's from the wall. They stand on the half landings, and she's got to get around them.
const THINGS = [['bins', 0.98, 0.24, 0], ['folded', 0.3, 0.3, 0], ['crates', 0.62, 0.26, 0], ['stool', 0.24, 0.24, 0.24]];
const SAYS = {
  water: { start: 'I only want some water.', go: 'I still want my water.' }, carton: { start: 'I’m only taking this down to the garbage.', go: 'I still have to get rid of this.' },
  again: 'I was just on this one.', wrong: 'That isn’t right. It’s only got four floors.', first: 'Somebody else can’t sleep, either.', up: 'Stop that!', brick: 'Who the fuck bricks up a door?', past: 'Go past me, then. Go on.', hint: 'If I stand still, they’ll have to go past me.', over: 'That was it. That was the first floor.',
};
const TELLS = {
  first: 'There are steps above you. Somebody’s going down, a few floors up.', stop: 'You stop, and they stop. It takes them one more step.', go: 'You go on, and they go on.', up: 'You go up, and they go up.', locked: 'It’s locked.', come: 'They’re coming down.', wait: 'They’ve stopped again.', near: 'They’re on the flight above you.', by: 'They go past you, and on down.', below: 'You stop, and they’ve stopped already.',
};

// What's on each floor. up: what it says over the one that she came from, and nobody's going to see much of that.
function plan(seed) {
  const r = dice(seed); const nums = pick(r, NUMBERS); const lane = r() < 0.5 ? 1 : -1; const from = 1 + Math.floor(r() * 2); const at = new Map();
  const stuff = (n) => { const q = dice(seed + 77 * (n ?? 99)); q(); return q() < 0.72 ? pick(q, THINGS) : null; }; // the same number, the same things
  return { from: from * PER + 6, lane, gap: 58 + Math.floor(r() * 18), num: (k) => (k < 0 ? 3 : k < nums.length ? nums[k] : nums[2 + (k - 2) % (nums.length - 2)]), stuff: (k) => { if (!at.has(k)) at.set(k, stuff(k < 0 ? 3 : k < nums.length ? nums[k] : k)); return at.get(k); } };
}

function stairwell(E, spec) {
  const { G } = E; ready(G); const { cam } = E; const R = plan(spec.seed || 1); const S0 = SAYS[spec.why] || SAYS.water; const soft = gentle(); const calm = E.calm; const A = aside(E.W, E.S);
  const W = well(G); const items = []; const own = (it, more) => { const q = { ...it, ...more }; items.push(q); return q; };
  // ── the floors ──
  // Each slot is a floor that's so many above or below hers.
  const near = []; const far = []; for (let s = FULL[0]; s <= FULL[1]; s++) { const port = { x: 0, z: 0, ry: Math.PI }; const at = { x: 0, y: 0, z: 0, ry: Math.PI }; const leaf = door(G, port, at); leaf.leaf = null; leaf.cast = leaf.hand.cast = false; items.push(leaf, leaf.hand); near.push({ s, body: own(W.floor), rail: own(W.rail), front: own(W.front), exit: own(W.exit, { on: false }), num: own(W.number(R.num(0)), { on: false }), at, leaf, things: THINGS.map(([n]) => own(thing(G, n), { on: false, cast: false })) }); }
  for (let s = -DEEP; s <= DEEP; s++) if (s < FULL[0] || s > FULL[1]) far.push({ s, body: own(W.far, { on: false }), rail: own(W.farRail, { on: false }), lamps: own(W.glows, { on: false }) });
  for (const n of [1, 2, 3]) W.number(n); for (let k = 0; k < 12; k++) if (R.num(k) != null) W.number(R.num(k));
  const wet = G.prints(420, 'bare'); items.push(wet);
  const LEAF = light(W.L, 0, 1.2, -0.12, W.clear, 1.5); const THING = [light(W.L, 0, 0.5 - H / 2, -ZL + 0.4, W.clear, 1.1)];
  // ── who's where ──
  let lap = 0; let was = 'landing'; const me = { p: 0, dp: 0, v: 0, still: 0, moved: 0, up: false, falls: 0 }; const T = { mode: 'none', p: 0, gap: R.gap, next: [], shake: 0, wait: 0, step: 0, foot: 0, said: 0, since: 0, begun: 0, freed: 0 }; const doors = new Map(); const nums = new Map(); let exit = null; let tried = 0; let lean = [0, 0]; let done = false; let deepT = 0; let dark = 15; const res = { still: false, tried: 0 };
  const D = (k) => { if (!doors.has(k)) doors.set(k, { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, q: 1, shut: 0, push: 0, secs: 0.9, brick: false }); return doors.get(k); };
  const num = (k) => (exit != null && k >= exit - 2 ? Math.max(1, exit + 1 - k) : nums.has(k) ? nums.get(k) : R.num(k));
  // Which floor she's on goes by which way she's come. It's looked at every time that somebody asks how high the floor is under her.
  const cross = (x, z) => { const w = part(x, z); if (w !== was) { if (was === 'on' && w === 'landing') { lap += 1; changed(); } else if (was === 'landing' && w === 'on') { lap -= 1; changed(); } was = w; } };
  const ground = (x, z) => { if (x === cam.x && z === cam.z) cross(x, z); return Y0 + where(x, z, lap); };
  const base = [{ x: X + 0.1, z: -ZL / 2, hw: 0.1, hd: ZL / 2 + 0.2, ry: 0 }, { x: -X - 0.1, z: -ZL / 2, hw: 0.1, hd: ZL / 2 + 0.2, ry: 0 }, { x: 0, z: 0.1, hw: X + 0.2, hd: 0.1, ry: 0 }, { x: 0, z: -ZL - 0.1, hw: X + 0.2, hd: 0.1, ry: 0 }, { x: 0, z: -(D1 + FAR) / 2, hw: GAP + 0.06, hd: (FAR - D1) / 2 + 0.02, ry: 0 }];
  const block = { x: 0, z: -ZL + 0.2, hw: 0.5, hd: 0.24, ry: 0 }; const walls = [...base]; const lights = [-1, 0].flatMap((k) => [[0, 2.36, -0.3, 1.2], [0, -H / 2 + 2.22, -ZL + 0.3, 1.1], [0, -0.1, -D1 - 0.24, 0.7], [0, -H / 2 - 0.1, -FAR + 0.24, 0.7]].map(([x, y, z, i], n) => ({ x, y: 0, z, i, i0: i, k: 0.34, far: 30, cast: false, dy: y - k * H, key: `${k}${n}` })));
  function changed() {
    for (const q of near) {
      const k = lap + q.s; const y = Y0 - k * H; const m = mat4.at(0, y, 0); q.body.m = q.front.m = q.exit.m = m; q.y = y; q.k = k; q.at.y = y; const n = num(k); if (n != null) { const it = W.number(n); q.num.vb = it.vb; q.num.batches = it.batches; q.num.ball = it.ball; q.num.m = m; } q.num.on = n != null; const out = exit != null && k >= exit; q.exit.on = out; q.front.on = !out;
      const t = R.stuff(k); q.things.forEach((it, i) => { it.on = !!t && t[0] === THINGS[i][0]; if (it.on) it.m = mat4.at(t[0] === 'crates' ? 0.1 : 0, y - H / 2, -ZL + 0.02 + t[3], 0); });
    }
    for (const q of far) { q.y = Y0 - (lap + q.s) * H; q.body.m = q.lamps.m = mat4.at(0, q.y, 0); }
    const t = R.stuff(lap); walls.length = base.length; if (t) { block.hw = t[1]; block.hd = t[2] + t[3]; block.z = -ZL + t[2]; walls.push({ ...block }); } for (const l of lights) l.y = Y0 - lap * H + l.dy; E.rewall?.();
  }
  // ── their feet ──
  const say = (k, again) => A.tell(TELLS[k], again); const whisper = (k) => A.whisper(SAYS[k] || S0[k]);
  // One of their feet comes down, dp steps further on.
  const tread = (dp, still = false) => {
    T.p += dp; T.foot ^= 1; T.shake = 1; const c = spot(T.p); const far = Math.abs(T.p - me.p) * 0.16; const v = (soft ? 0.55 : 0.85) * clamp(1.25 / (1 + far * 0.2), 0.08, 1); if (T.mode === 'none') return;
    snd.play('stairwell', { v, pan: panOf(bearing(cam, c.x, c.z)) * clamp(1.4 - far * 0.08, 0.3, 1), rate: 0.94 + Math.random() * 0.08, far: far > 1.5 ? clamp(5200 - far * 420, 900, 5200) : false }); if (far < 4 && T.foot && !still) snd.play('handrail', { v: 0.3 * clamp(1.4 - far * 0.25, 0, 1), pan: panOf(bearing(cam, 0, -2.7)) });
  };
  const print = (p) => { const e = Math.round(p) % 2 ? 1 : -1; const c = spot(p, R.side); const [s, k] = [Math.sin(c.yaw), Math.cos(c.yaw)]; wet.add(c.x + k * e * 0.09, Y0 + c.y + 0.006, c.z + s * e * 0.09, c.yaw, 0.115, 0.27, e < 0, 1.5); };
  let printed = null; const prints = () => { if (printed == null) return; while (printed < T.p) { printed += 1; print(printed); } };
  // They're with her: a moment after each of her steps there's one of theirs, and when she's stopped there's one more.
  const together = (dt) => {
    for (const q of T.next) q.at -= dt; while (T.next.length && T.next[0].at <= 0) { const q = T.next.shift(); if (T.mode === 'above' || T.mode === 'below') tread(q.dp, q.last); }
    if (me.still > 0.45 && T.owes) { T.owes = false; if (T.mode === 'above') { T.next.push({ at: 0.32, dp: 1, last: true }); if (T.since > 2) { say('stop'); T.stopped = true; } } else if (T.mode === 'below' && T.since > 4) say('below'); }
  };
  const start = (mode) => { T.mode = mode; T.since = 0; T.next.length = 0; };
  // Her numbers go down properly from here: three, two, one. The next landing keeps what it's got if she could have seen it already.
  const free = () => { const k = lap + (was === 'half' || was === 'on' ? 1 : 0); for (let i = k - 8; i <= k; i++) nums.set(i, R.num(i)); exit = k + 3; T.freed = E.t; res.still = !T.late; changed(); };
  const pass = (dt) => {
    // They come down two steps at a time until they're close, and then one at a time.
    const d = me.p - T.p; const by = d < 0; if (!T.late && me.moved > 0.35 && !by && d > 5) { T.mode = 'above'; T.since = 0; T.owes = false; T.hold = 6; T.gap = d; say('wait', true); return; }
    T.step -= dt; if (T.step > 0) return; const slow = Math.abs(d) < PER * 0.8; const dp = slow ? 1 : T.late ? 3 : 2; T.step = slow ? (T.late ? 1 / Math.max(2.3, me.v * 1.35) : 0.43) : 0.47; tread(dp); if (d < PER * 0.75 && printed == null) { printed = T.p - 1; R.side = Math.abs(cam.x) > 1.42 ? 1.12 : 1.78; }
    if (d < 13 && d > 3) say('near'); if (by && T.freed === 0) { free(); say('by'); } if (d < -PER * 2.2) { start('below'); T.gap = d; }
  };
  const beat = (o) => { me.falls += 1; me.up = me.dp < 0; const dp = me.p - (me.at ?? me.p); me.at = me.p; if (T.mode === 'above' || T.mode === 'below') { T.owes = true; const lag = T.mode === 'above' ? 0.24 : 0.02; if (Math.abs(dp) > 0.3) { T.next.push({ at: lag, dp }); T.steps = (T.steps || 0) + 1; if (T.stopped && T.steps > 2) { T.stopped = false; say('go'); } if (dp < -0.5 && T.mode === 'above') { say('up'); if ((T.ups = (T.ups || 0) + 1) > 3) whisper('up'); } } } };

  const S = {
    items, walls, ports: { in: { x: 0, z: 0.4, ry: Math.PI, w: 0.4, h: 0.4 } }, lights, people: [], sound: 'stairwell', env: { amb: 0.05, fogK: 0.011, fogC: 0.05, fogS: 0.012, snow: 0 }, ground, A, them: T, me, R, get lap() { return lap; }, get exit() { return exit; }, res,
    enter() { changed(); const f = E.V.body.fall; E.V.body.fall = function fall(o) { beat(o); return f.call(this, o); };
      // She leans over the rail when she looks down the gap, or up it.
      const keep = E.V.body.keep; E.V.body.keep = (eye, c) => { keep?.(eye, c); eye.x += lean[0]; eye.z += lean[1]; const l = Math.hypot(...lean) / 0.62; eye.pitch = clamp(eye.pitch * (1 + 0.22 * Math.min(1, l)), -1.5, 1.5); }; A.whisper(S0.start); },
    step(_, dt) {
      const p = along(cam.x, cam.z, lap); me.dp = p - me.p; const went = Math.abs(me.dp); me.v += (went / Math.max(dt, 0.001) - me.v) * Math.min(1, dt * 2); me.p = p; const moving = E.C.f || E.C.s || went > 0.004; me.still = moving ? 0 : me.still + dt; me.moved = moving ? me.moved + dt : 0; E.C.slow = was === 'down' || was === 'on' ? 0.76 : 1; T.since += dt; T.shake *= Math.exp(-dt * 4.4); A.step();
      // ── what they do ──
      if (T.mode === 'none' && T.freed === 0 && p > R.from && me.moved > 0.4) { start('above'); T.p = p - T.gap; T.begun = E.t; T.hold = HOLD; say('first'); whisper('first'); }
      const long = T.begun ? E.t - T.begun : 0; if (T.mode === 'above' || T.mode === 'below') together(dt);
      if (T.mode === 'above') {
        T.gap = p - T.p; T.late = long > LATE; if (long > 48 && me.moved > 1) whisper('past'); if (long > 84) { whisper('hint'); T.hold = Math.min(T.hold, 9); }
        if (me.still > T.hold || T.late) { start('pass'); T.step = 0.2; say('come', T.hold < 7); }
      } else if (T.mode === 'pass') { pass(dt); prints(); } else if (T.mode === 'below') { prints(); if (me.still > 11) A.whisper(S0.go); }
      // ── the lamps, and the rail ──
      const n = ease(1.25 - Math.abs(T.p - p) / 22); const bump = (d) => Math.exp(-((d / 1.7) ** 2)); const on = T.mode !== 'none'; const all = on && !(soft && n > 0) ? bump(((T.p + 6.5) % 13 + 13) % 13 - 6.5) : 0;
      const tint = (k) => { if (!on) return 1; const d = bump(T.p - k * PER) + bump(T.p - k * PER - 13); return 1 - (soft ? 0.5 : 0.78) * Math.min(1, d) * (1 - n) - 0.42 * all * n; };
      const shake = calm ? 0 : T.shake * Math.sin(E.t * 41); const swing = (k) => { if (!shake || !on) return 0; const d = Math.abs(T.p - (k + 0.5) * PER) / PER; return shake * (n > 0.4 ? 0.0055 * n * (d < 1.3 ? 1 : 0) : 0.034 * clamp(1.15 - d, 0, 1)); };
      for (const q of near) { const t = tint(q.k); const c = [t, t, t]; q.body.tint = q.front.tint = q.num.tint = c; const s = swing(q.k); q.rail.m = mat4.at(s, q.y, s * 0.4); q.rail.tint = c; const Dk = doors.get(q.k); if (Dk) move(Dk, dt); q.leaf.place(Dk ? Dk.k : 0, Dk ? Dk.turn : 0); q.leaf.tint = q.leaf.hand.tint = LEAF.map((v) => v * t); for (const it of q.things) if (it.on) it.tint = THING[0].map((v) => v * t); }
      for (const l of lights) l.i = l.i0 * (1 - 0.42 * all * n);
      // How far down there are lamps. They come on for them, one floor after the other, and that's only so that nothing's there all of a sudden.
      if (T.freed) { deepT += dt; dark = 15 + 95 * ease((deepT - 3) / 24); } E.scene.env.dark = dark; const see = Math.ceil(dark / H) + 1; for (const q of far) { q.body.on = q.rail.on = q.lamps.on = Math.abs(q.s) <= see; if (q.body.on) { q.rail.m = mat4.at(0, q.y, 0); const u = tint(lap + q.s); q.lamps.tint = [u, u, u]; const t = u * (1 - 0.6 * clamp((Math.abs(lap + q.s - p / PER) - 3.4) / 9, 0, 1)); q.body.tint = q.rail.tint = [t, t, t]; } }
      // ── leaning ──
      { const [sx, sz] = [Math.sin(cam.yaw), -Math.cos(cam.yaw)]; const k = ease((Math.abs(cam.pitch) - 0.42) / 0.4); const gx = clamp(cam.x, -GAP + 0.25, GAP - 0.25) - cam.x; const gz = clamp(cam.z, -FAR + 0.25, -D1 - 0.25) - cam.z; const l = Math.hypot(gx, gz) || 1; const to = l < 0.85 && (gx * sx + gz * sz) / l > 0.35 ? k * Math.min(1, 0.62 / l) : 0; const e = 1 - Math.exp(-dt * 5); lean = [lean[0] + (gx * to - lean[0]) * e, lean[1] + (gz * to - lean[1]) * e]; }
      // ── the numbers, and the doors ──
      if (was === 'landing' && lap > 0 && T.freed === 0) { const a = R.num(lap); if (a != null && a === R.num(lap - 1)) whisper('again'); if (a > 4) whisper('wrong'); }
      if (done) { if (E.t > done) { done = Infinity; res.tried = tried; E.end(res, 1200); } return; } const d = dist(cam, 0, 0); const facing = Math.abs(bearing(cam, 0, 0.2)) < 0.9; const Q = D(lap); const out = exit != null && lap >= exit;
      if (out && lap > exit) whisper('over');
      if (was === 'landing' && d < 1.5 && facing && !Q.open && !Q.jig) {
        if (out) E.offer('OPEN THE DOOR', () => { done = E.t + 1.5; E.offer(null); Q.secs = 1.1; E.unlatch(Q, 1, 0.8); });
        else if (!Q.tried) E.offer('TRY THE DOOR', () => { E.offer(null); tried += 1; Q.tried = true; if (tried === 2) { E.unlatch(Q, 1, 0.8); whisper('brick'); } else { Q.jig = 0.001; snd.play('rattle', { v: 0.7, take: 1 }); say('locked', true); } }); else E.offer(null);
      } else E.offer(null);
      if (E.t > OUT) done = 0.01;
    },
  };
  changed(); return S;
}

export function stairsWidget(io, spec) {
  return maze(io, spec, {
    label: 'A stairwell.', start: 'well', speed: 1.5, from: { x: 1.0, z: -0.7, yaw: -0.12, pitch: -0.18 }, segs: { well: (E) => stairwell(E, spec) }, glass: null,
    begin(E) {
      drone.set(null, 2); E.d.bed = snd.loop('inside', { v: 0.42 }); snd.ready('stairwell', 'handrail', 'farslam', 'tile', 'rattle', 'handle', 'open'); E.V.onEnd(() => E.d.bed?.stop(0.5));
if (spec.why === 'carton') { const m = mesh(); milkCarton(m, put(0, 0, 0)); paint(m, Object.assign([{ x: 0.5, y: 0.7, z: 0.5, i: 0.9, k: 0.2 }], { amb: 0.12 })); E.carry([E.G.mesh(m)], { at: [0.27, -0.36, -0.6], k: 1, ry: 0.5 }); } else E.carry([standing(E.G, 0.05)], { at: [0.27, -0.35, -0.6], k: 0.8, ry: 0.3 });
    },
  });
}

// ───────────────────────── in words ─────────────────────────
export function stairsText(io, spec = {}) {
  return new Promise((resolve) => {
    const R = plan(spec.seed || 1); const S0 = SAYS[spec.why] || SAYS.water; const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE STAIRS', [say, acts])); const res = { still: false, tried: 0 };
    let lap = 0; let waits = 0; let turns = 0; let exit = null; const doors = new Set(); const from = R.from > PER * 1.5 ? 2 : 1;
    const show = (lines, list) => { clear(say); clear(acts); say.append(...lines.filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...list.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); }; const W = (k) => flatWhisper(SAYS[k] || S0[k]);
    const num = (k) => (exit != null ? Math.max(1, exit + 1 - k) : R.num(k)); const sign = (k) => (num(k) == null ? 'There’s a white square next to the door, and there’s no number on it.' : `The number next to the door is ${num(k)}.`);
    const step = (v = 0.5) => snd.play('stairwell', { v, far: v < 0.4 ? 1500 : false });
    const floor = (lines) => {
      const there = lap >= from && exit == null; const list = [['GO DOWN', down]]; if (there) list.push(['GO UP', up]); if (exit != null && lap >= exit) list.unshift(['OPEN THE DOOR', out]); else if (!doors.has(lap)) list.push(['TRY THE DOOR', attempt]); if (there) list.push(['STAND STILL', still]);
      show([sign(lap), ...lines], list);
    };
    const down = () => { lap += 1; turns += 1; waits = 0; step(0.8); if (exit != null) { floor([lap === exit ? 'There’s light under the door.' : 'There are wet footprints on the steps, and they go on down.']); return; }
      if (turns > 8) { past(false); return; }
      floor([lap === from ? TELLS.first : lap > from ? (turns % 2 ? 'You can hear them, a few floors up. Their feet come down just after yours do.' : 'You look up the gap in the middle. The handrail’s shaking, three floors up, and one of the lamps gets dark for a moment.') : null, lap === from ? W('first') : num(lap) > 4 ? W('wrong') : num(lap) != null && num(lap) === num(lap - 1) ? W('again') : null, turns > 5 ? W('hint') : turns > 3 ? W('past') : null]); };
    const up = () => { lap -= 1; turns += 1; step(0.3); if (lap < from) lap = from; floor([TELLS.up, W('up')]); };
    const attempt = () => { doors.add(lap); res.tried += 1; if (res.tried === 2) { snd.play('open', { v: 0.7 }); floor(['It opens. There’s a meter of floor behind it, and then there’s a brick wall.', W('brick')]); } else { snd.play('rattle', { v: 0.6, take: 1 }); floor([TELLS.locked]); } };
    const still = () => { waits += 1; turns += 0.5; if (waits === 1) { step(0.25); floor(['You stop, and they stop. It takes them one more step.', 'You hold on to the handrail, and you listen. They’re up there, and they’re listening, too.']); } else past(true); };
    const past = (mine) => { res.still = mine; exit = lap + 3; step(0.4); show([mine ? 'You go on standing there. After a while they start again without you.' : 'They don’t stop this time when you do. They’re coming down faster than you are.', 'They come down two floors, and you count the steps. Then they’re on the flight above you, and the handrail’s shaking under your hand.'], [['LET THEM PAST', () => { step(0.9); show(['You put your back against the wall. The lamp over you gets dark for a moment, and it’s cold, and somebody goes past you, one step at a time.', 'There’s nobody there. The steps are wet where they’ve been.', 'You look down the gap after them. The lamps go on down there, one under the other, until they’re too small to count.'], [['GO DOWN', () => { lap += 1; step(0.8); floor(['When you stop, they’ve stopped already.']); }]]); }]]); };
    const out = () => { snd.play('open', { v: 0.8 }); clear(io.stage); resolve(res); };
    show([sign(0), flatWhisper(S0.start)], [['GO DOWN', down]]);
  });
}
