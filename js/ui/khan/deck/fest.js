// The festival (Agnes Khan's horror; docs/khan/HORROR18.md). Darley's. She's heard it from her window, and she's gone down there, and the gate shuts behind her. There are five hooks on it, and she's got a list with five things on it, all of them from her own room.
// It's a maze of lanes with stalls on both sides. Three of the five are prizes, and the other two are lying around. When all of them hang on the gate, it opens. She can't lose, and there's nobody there.
//
//   festWidget(io, spec) → { found: [id], hung, gave, ate, secs }     spec: { seed, given: [ids that she's put on their table], bot, fallback }
//                              gave: the first one she found that she'd already given away, or null     ate: she had some noodles
//   festText(io, spec)         the same thing without 3D (fest_words.js)
//
// fest_plan.js is where everything goes, fest_place.js builds it, and the games are in fest_games.js. Most of it's only a maze. What happens by itself is all in here, one thing at a time, and it asks may() first:
//   from the start   the drums stop when she gets near them. A few more of the masks have turned to the front each time she's been somewhere else
//   two found        some lanes are shut that weren't, and the other way around. Somebody's lost a child, over the loudspeaker
//   three            three of the stalls are selling her things        four   other lanes again, and the drums don't come back
//   five             the lanterns go out, except for the ones on the way back, and the drums start again behind her
import { h, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { gentle, bearing, dist, wrap } from '../view.js';
import { out } from '../glance.js';
import { goal } from '../goal.js';
import { pa } from '../pa.js';
import { recall } from '../recall.js';
import { plan, route, nodeAt, where } from './fest_plan.js';
import { mix, clamp, ease } from './fest_kit.js';
import { POOL } from './fest_stalls.js';
import { PLAY } from './fest_games.js';
import { build, GATE, START, PART } from './fest_place.js';
import { MINE, PA } from './fest_words.js';
export { festText } from './fest_words.js';

const PI = Math.PI;
const one = (v, takes, o = {}) => ({ file: 'fest18', v, takes, ...o }); snd.add({ festgravel: one(0.8, [[0.1, 0.26], [0.51, 0.3], [0.96, 0.26], [1.37, 0.32], [1.84, 0.32], [2.31, 0.36], [2.82, 0.3], [3.27, 0.4]], { step: true }), festlamp: one(0.8, [[3.82, 0.5], [4.47, 0.4], [5.02, 0.75]]), festtear: one(0.7, [[5.92, 0.55]]), festthrow: one(0.6, [[6.62, 0.3]]), festhang: one(0.75, [[7.07, 0.55], [7.77, 0.2]]), festtaiko: one(0.9, [[8.12, 11.2]], { loop: [8.22, 19.22] }) });

// ───────────────────────── the list ─────────────────────────
function paper(E, five, hung) {
  const el = h('div.fest-list', { 'aria-live': 'polite' }, h('p.fest-top', 'hang these on the gate'), h('ol', five.map((f) => h('li', f.name.toLowerCase())))); el.classList.add('away'); const btn1 = btn(matchMedia('(pointer: coarse)').matches ? 'LIST' : 'LIST (L)', () => { btn1.blur(); show(!up); }, { cls: 'pixel' }); E.root.append(el); E.root.querySelector('.k3-btns')?.prepend(btn1);
  let up = false; let left = 0; const show = (on, secs = 0) => { up = on; left = secs; el.classList.toggle('away', !on); }; const key = (e) => { if (e.code === 'KeyL' && !e.repeat && !e.ctrlKey && !e.metaKey) show(!up); }; document.addEventListener('keydown', key); E.V.onEnd(() => document.removeEventListener('keydown', key));
  return { show, step(dt) { if (left > 0 && (left -= dt) <= 0) show(false); }, mark() { [...el.querySelectorAll('li')].forEach((li, i) => { li.classList.toggle('got', !!five[i].got); li.classList.toggle('up', hung(five[i])); }); }, get up() { return up; } };
}

// ───────────────────────── the night ─────────────────────────
export async function festWidget(io, spec) {
  const P = plan(spec.seed || 1, spec.given || []);
  return maze(io, spec, {
    label: 'A gate at night with five empty hooks on it, and behind it there are lanes with stalls and paper lanterns. Nobody’s there.', start: 'fest', from: START, speed: 1.75, glass: { x: -1.25, z: -0.55 },
    segs: { fest: (E) => { const s = build(E, spec, P); s.sound = (x, z) => (P.shrine.in(x, z) ? 'festgravel' : 'sand'); s.step = (_, dt, now) => night(E, s, dt, now); return s; } },
    begin(E) {
      const F = E.cur.fest; const D = E.d; Object.assign(D, { found: [], hung: 0, last: 0, queue: [], said: {}, quiet: 0, mus: 0, rest: 30, res: () => ({ found: D.found.map((f) => f.id), hung: D.hung, gave: D.gave || null, ate: !!D.ate, secs: Math.round(E.t) }) });
      drone.set(null, 2); snd.ready('matsuri', 'insects', 'generator', 'cork', 'tin', 'rings', 'plop', 'creak', 'rattle', 'chime', 'windbell', 'festgravel', 'festlamp', 'festtear', 'festthrow', 'festhang', 'festtaiko'); const L = D.loops = { bugs: snd.loop('insects', { v: 0.3 }), music: snd.loop('matsuri', { v: 0.12 }), gen: snd.loop('generator', { v: 0.25 }), taiko: null }; E.V.onEnd(() => { for (const k in L) L[k]?.stop?.(0.6); });
      const dot = h('div.fest-dot'); dot.hidden = true; E.root.append(dot); D.dot = dot; D.goal = goal(E); D.pa = pa(E); D.list = paper(E, P.five, (f) => F.hooks.some((q) => q.f === f && q.full));
      // Once the mouse is hers, a click does the same as the button, as long as she's playing something.
      const click = (e) => { if (!e.button && document.pointerLockElement === E.V.cv) { const g = D.play; if (g && ready(g)) PLAY[g.kind].act(E, g); } }; document.addEventListener('mousedown', click); E.V.onEnd(() => document.removeEventListener('mousedown', click));
    },
  });
}
// One thing at a time (HORROR18.md §8). Whatever happens by itself only gets to when the last thing's been over for 20 seconds, or 10 on the way back, and after a few of them it's 45. If it doesn't get to, it waits, or it's left out. What she does herself never waits.
const may = (E) => E.t > E.d.rest && !E.d.play; const took = (E, secs, gap = E.d.end ? 10 : 20) => { const at = E.t + secs + gap; E.d.rest = gap > 10 ? Math.max(E.d.rest, at) : at; };
const say = (E, k, ...l) => { if (E.d.said[k]) return false; E.d.said[k] = true; E.W.say(...l); return true; };
const pan = (E, x, z) => clamp(0.8 * Math.sin(bearing(E.cam, x, z)), -0.8, 0.8);
const facing = (E, x, z, far, wide) => { const d = dist(E.cam, x, z); return d < far && (d < 0.35 || Math.abs(bearing(E.cam, x, z)) < wide) ? d : 0; };

function night(E, s, dt) {
  const { cam } = E; const D = E.d; const F = s.fest; const { P } = F; const soft = gentle(); D.list.step(dt); D.goal.step(dt); D.pa.step(dt); if (D.goal.text === null && E.t > 1.2) { D.goal.set('Find the five things on the list, and hang them on the gate.'); D.list.show(true, 9); E.W.say('That’s my handwriting, and I didn’t write it.'); took(E, 9, 45); }
  // ── what moves by itself ──
  if ((D.cull = (D.cull || 0) + 1) % 6 === 1) F.cull(cam);
  const [sky, mount] = F.back; sky.m = mount.m = mat4.at(cam.x, 0, cam.z); F.steam.step(cam, E.t, E.calm); if (!E.calm) for (const f of F.live) f(E.t); for (const g of F.games) if (g.kind === 'scoop' && dist(cam, g.s.a, g.s.c) < 16) PLAY.scoop.idle(E, g, dt);
  { const { x, y, z, l, flame } = s.candle; const f = E.calm ? 1 : 1 + 0.09 * Math.sin(E.t * 9.1) * Math.sin(E.t * 2.3) + 0.05 * Math.sin(E.t * 17); flame.m = mat4.at(x + 0.005, y + 0.208, z, 0, E.calm ? 0 : 0.05 * Math.sin(E.t * 2.1), E.calm ? 0 : 0.07 * Math.sin(E.t * 1.7), f); l.i = l.i0 * f; }
  for (const q of F.hooks) if (q.full && q.t < 4) { q.t += dt; q.swing(E.calm ? 0 : 0.42 * Math.exp(-q.t * 1.3) * Math.sin(q.t * 5.2)); }
  // The path goes on. Every time she's gone far enough she's put back by exactly one piece of it, and one piece looks like the next.
  if (cam.x < -27.5 && Math.abs(wrap(cam.yaw + PI / 2)) < 0.75) cam.x += PART;
  // ── what there is to hear ── The drums are always somewhere else.
  { const d = dist(cam, P.drum.x, P.drum.z); if (!D.near && d < 8.6) { D.near = true; if (!D.stops && !D.quiet && may(E)) { D.stops = true; D.mus = 0; D.stick = 1; E.S.say('[The drums stop.]', { ms: 2600 }); took(E, 2.6); } } else if (D.near && d > 13.5) D.near = false; const v = D.near || D.quiet ? 0 : 0.1 + 0.2 * clamp(1 - (d - 8) / 26, 0, 1); D.mus += (v - D.mus) * (1 - Math.exp(-dt * 0.7)); D.loops.music?.set({ v: D.mus, pan: pan(E, P.drum.x, P.drum.z) }); D.loops.gen?.set({ v: D.quiet ? 0 : 0.34 / (1 + 0.12 * dist(cam, 3, -0.6) ** 2), pan: pan(E, 3, -0.6) }); D.loops.bugs?.set({ v: D.quiet ? 0 : 0.3 });
    // The sticks are still swinging a little.
    if (D.stick > 0) { D.stick -= dt / 9; F.sticks.forEach((it, i) => it.swing(D.stick <= 0 ? 0 : 0.5 * D.stick ** 1.6 * Math.sin(E.t * 5.6 + i * 1.9) * (E.calm ? 0.3 : 1))); } }
  watched(E, s, dt); shifting(E, s, dt); if (D.end) ending(E, s, dt);
  if (cam.x < -20 && may(E) && say(E, 'hill', 'There isn’t a mountain in Fuchū.')) took(E, 3);
  // ── the gate ──
  if (D.open) { const k = (E.t - D.open) / 2.2; if (k < 1.1) F.swing(ease(k)); if (cam.z > 1.55) { E.end(D.res()); return; } } else if (E.t > (soft ? 780 : 900) && may(E)) { opened(E, s); say(E, 'late', 'The gate’s open. I heard it.'); took(E, 3); } if (E.t > 1140) { E.end(D.res()); return; }
  // Someone's put a lantern up for her, if she hasn't found anything for a while. After a while longer the prizes come closer by themselves.
  const left = P.five.filter((f) => !f.got); const idle = E.t - D.last; if (left.length && idle > (soft ? 75 : 120) && may(E) && !F.beacons.some((b) => b.on && !b.f.got)) { const b = F.beacons.filter((q) => !q.f.got).sort((p, q) => dist(cam, p.x, p.z) - dist(cam, q.x, q.z))[0]; b.on = true; b.k = 0; say(E, 'beacon', 'There’s a light on over there, up on a pole.'); took(E, 3); } if (idle > 270) for (const g of F.games) if (!g.close && !g.f?.got && g !== D.play && !P.five.find((f) => f.g === g).got && dist(cam, g.s.a, g.s.c) > 7) { g.close = true; PLAY[g.kind].near(g); }
  for (const b of F.beacons) { if (b.k == null) continue; b.k = clamp(b.k + (b.on && !b.f.got ? dt / 0.5 : -dt), 0, 1); b.light.i = 0.9 * b.k; for (let i = 0; i < 3; i++) b.lamp.tint[i] = 0.06 + 1.1 * b.k; }
  // ── what she can do ──
  const g = D.play; if (g) { play(E, s, g, dt); return; } if (D.glance) { const e = D.glance; e.t += dt; const k = 1 - Math.exp(-dt * 5); const far = dist(cam, e.q.a, GATE - 0.2); cam.yaw += wrap(Math.PI - Math.atan2(e.q.a - cam.x, GATE - 0.2 - cam.z) - cam.yaw) * k; cam.pitch += (Math.atan2(1.86 - cam.y, far) - cam.pitch) * k; if (e.t > 0.75) D.glance = null; } if (D.lift > 0) { D.lift -= dt; cam.pitch += (-0.04 - cam.pitch) * (1 - Math.exp(-dt * 4)); }
  if (E.over) return; const o = choices(E, s); if (o) E.offer(...o); else E.offer(null);
}

// Everything that she can do from where she is, and only the first of them.
function choices(E, s) {
  const { cam } = E; const D = E.d; const F = s.fest; const { P } = F; const at = Math.abs(wrap(cam.yaw - PI)) < 0.95;
  if (cam.z > -2.9 && Math.abs(cam.x) < 1.9 && at && !D.open) { const f = D.found.filter((q) => !F.hooks.find((k) => k.f === q).full).pop(); if (f) return [`HANG UP THE ${f.name}`, () => hang(E, s, f)]; if (cam.z > -0.95) return ['OPEN THE GATE', () => { snd.play('rattle', { v: 0.6, take: 1 }); E.S.say(D.tried ? 'It’s still shut. Some of the hooks are still empty.' : 'It’s shut. There isn’t a lock on it, only the hooks.', { ms: 3600 }); took(E, 4); D.tried = true; D.list.show(true, 5); }]; }
  let best = null; const put = (d, l) => { if (d && (!best || d < best.d)) best = { d, l }; };
  for (const f of F.lying) { if (f.got) continue; const d = facing(E, f.at[0], f.at[2], 2.05, 0.6); if (d) put(d * 0.5, [`TAKE THE ${f.name}`, () => found(E, s, f)]); }
  for (const f of P.five) { const g = f.g; if (!g || f.got) continue; const [a, c] = g.W.in(cam.x, cam.z); const w = Math.abs(wrap(cam.yaw + g.s.ry)); if (Math.abs(a) < 1.3 && c > -0.1 && c < 1.75 && w < 1) put(c * 0.5 + 0.01, [PLAY[g.kind].go, () => begin(E, g)]); }
  { const { x, z } = s.candle; if (!D.candle) put(facing(E, x, z, 2.2, 0.5) * 0.9, ['LOOK AT THE CANDLE', () => { D.candle = true; recall.find('fest', 'candle'); E.W.say('That’s one of ours. It’s from the common room.'); took(E, 3); }]); }
  { const q = F.stalls[P.masks]; if (D.turned >= F.faces.length && F.faces.length && !D.masks) put(facing(E, ...q.W.at(0, 0, 0).filter((_, i) => i !== 1), 2.4, 0.7), ['LOOK AT THE MASKS', () => { D.masks = true; recall.find('fest', 'masks'); E.W.say('What? Have I got something on my face?'); took(E, 3); }]); }
  { const q = F.stalls[P.keep]; const [a, c] = q.W.in(cam.x, cam.z); if (!D.ate && Math.abs(a) < 1 && c > -0.1 && c < 1.4 && Math.abs(wrap(cam.yaw + q.ry)) < 0.9) put(c + 0.5, ['EAT SOME NOODLES', () => { D.ate = true; E.W.say('They’re good, actually. I’m not paying for them.'); took(E, 3); }]); }
  return best?.l;
}

// ── what she's found ──
function found(E, s, f) {
  const D = E.d; const F = s.fest; if (f.got) return; f.got = true; D.found.push(f); D.last = E.t; if (f.th) for (const it of f.th.items) it.on = false; if (f.cords) f.cords.on = false; if (f.g) f.g.hers.show(false); snd.play('chime', { v: 0.3 }); hold(E, s); D.list.mark(); D.list.show(true, 5.5); D.goal.got(); const n = D.found.length;
  const gave = (P0(s).given || []).includes(f.id); if (gave && !D.gave) { D.gave = f.id; recall.find('fest', 'gave'); } E.W.drop(); E.W.say(gave ? 'I gave this away. I put it on their table myself.' : MINE[f.id]); took(E, 5, { 1: 45, 5: 10 }[n]);
  if (n === 5) { D.end = E.t; D.goal.set('Go back to the gate, and hang up everything that’s on the list.'); }
}
const P0 = (s) => s.fest.P;
function hold(E, s) { const F = s.fest; const f = E.d.found.filter((q) => !F.hooks.find((k) => k.f === q).full).pop(); if (!f) { E.carry(null); return; } const th = f.g ? f.g.thing : f.th; E.carry(th.items.map((it) => ({ ...it, m: null, tint: [2.1, 2.1, 2.1] })), th.hand); }
function hang(E, s, f) {
  const D = E.d; const F = s.fest; const q = F.hooks.find((k) => k.f === f); q.full = true; q.t = 0; for (const [it] of q.its) it.on = true; D.hung += 1; D.glance = { t: 0, q }; D.last = Math.max(D.last, E.t - 40); snd.play('festhang', { v: 0.6, pan: pan(E, q.a, GATE) }); D.list.mark(); hold(E, s); D.goal.got();
  took(E, 2); if (D.hung === 5) { opened(E, s); D.goal.set('Go home.'); D.pa.say('darley', PA.over, { ms: 8000 }); took(E, 8); }
}
function opened(E, s) { const D = E.d; if (D.open) return; D.open = E.t; s.walls.splice(s.walls.indexOf(s.fest.shutter), 1); E.rewall(); snd.play('creak', { v: 0.45, pan: pan(E, 0, GATE), rate: 0.8 }); snd.play('gate', { v: 0.35, pan: pan(E, 0, GATE), at: 0.3 }); }

// ── what's different when she looks back ──
// t: { box or boxes, seen, off }. → true when it's been out of the picture for long enough, and she'd seen it before that.
const unseen = (E, t, boxes, dt, after = 0.34) => { if (out(E, boxes)) { t.off = (t.off || 0) + dt; return t.off > after; } t.off = 0; t.seen = (t.seen || 0) + dt; return false; };
function watched(E, s, dt) {
  const { cam } = E; const D = E.d; const F = s.fest; const { P } = F; D.W ||= {};
  // The masks. They hang there turned to the side, and there are eight more turned to the front whenever she's been looking at something else for a while. They stay like that.
  { const q = F.stalls[P.masks]; const [x, , z] = q.W.at(0, 0, -0.5); const d = dist(cam, x, z); const t = D.W; D.turned ??= 0; if (d < 17 && unseen(E, t, [[x - 1.5, x + 1.5, 0.8, 2.2, z - 1.5, z + 1.5]], d < 9 ? dt : 0) && t.seen > 0.5 && D.turned < F.faces.length && may(E)) { t.seen = 0; for (const f of F.faces.filter((e) => !e.me).slice(0, 8)) { f.me = true; f.set(0); D.turned += 1; } took(E, 0); } }
  // The fish only swim around.
  { const q = F.stalls[P.fish]; if (dist(cam, q.a, q.c) < 15) for (const f of F.fish) { f.t = (f.t ?? f.n * 3.1) + dt; const u = f.t * (0.16 + 0.02 * (f.n % 4)); const pos = (v) => [0.86 * Math.sin(v + f.n), POOL.c + 0.27 * Math.sin(v * 1.7 + f.n * 2.2)]; const [a, c] = pos(u); const [a2, c2] = pos(u + 0.02); f.it.m = mat4.mul(mat4.at(...q.W.at(a, POOL.y - 0.035 + 0.004 * Math.sin(f.t * 1.3 + f.n), c), q.ry + Math.atan2(a2 - a, c2 - c)), mat4.at(0, 0, 0, E.calm ? 0 : 0.12 * Math.sin(E.t * 6 + f.n))); } }
}
function shifting(E, s, dt) {
  const { cam } = E; const D = E.d; const F = s.fest; const { P } = F; const n = D.found.length; const step = n < 2 ? 0 : n < 4 ? 1 : 2; if (!step) return;
  // Somebody's lost, and later on the drums don't come back.
  if (may(E) && n < 5 && !D.said.lost) { D.said.lost = true; D.pa.say('darley', PA.lost, { ms: 9000 }); took(E, 9); } else if (may(E) && n === 4 && !D.quiet) { D.quiet = E.t; E.S.say('[It’s gone quiet.]', { ms: 2600 }); took(E, 2.6, 45); }
  D.tick = (D.tick || 0) + 1; if (D.tick % 3) return; const want = P.shut[step];
  // One lane's open, and another one's shut. They all go in one pass, and only the ones that she can't see, and never so that she couldn't get to the gate, or to what's left.
  let did = false; if (may(E)) for (const q of F.closers) { const on = want.includes(q.id); if (on === q.on || dist(cam, q.x, q.z) < 4.5 || !out(E, [q.box])) continue; if (on) { const shut = [...F.closers.filter((o) => o.on).map((o) => o.id), q.id]; const me = nodeAt(P, cam.x, cam.z); if (![...P.five.filter((f) => !f.got).map((f) => f.node), 'n10'].every((to) => route(P, shut, me, to))) continue; } q.on = on; q.it.on = on; if (on) { s.walls.push(q.wall); q.fresh = true; } else s.walls.splice(s.walls.indexOf(q.wall), 1); did = true; } if (did) { E.rewall(); took(E, 0); }
  if (may(E)) for (const q of F.closers) if (q.fresh && q.on && facing(E, q.x, q.z, 4.2, 0.5) && say(E, 'shut', 'I came through here before.')) took(E, 3);
  // Three of the stalls, one after the other.
  if (n >= 3 && !D.end) for (const w of F.swaps) if (!w.on && may(E) && dist(cam, w.q.a, w.q.c) > 3.5 && out(E, [w.box])) { w.do(); took(E, 0); } if (may(E)) for (const w of F.swaps) if (w.on && facing(E, w.q.a, w.q.c, 2.8, 0.6) && say(E, 'sell', { clocks: 'I’ve only got one of these.', pillows: 'How many of my pillows have they got?', boots: 'They’re all left ones.', bowls: 'They’re all chipped in the same place.' }[w.q.turns])) took(E, 3);
}
// The lanterns go out from the far end, one part after the other, until there's only the way back. After that they go out behind her, without a sound. If she goes another way they come on again in front of her, so she's never in the dark without knowing where to go.
function ending(E, s, dt) {
  const { cam } = E; const D = E.d; const F = s.fest; const { P } = F; const soft = gentle(); const t = E.t - D.end; const me = nodeAt(P, cam.x, cam.z); const low = soft ? 0.3 : 0.07; const shut = F.closers.filter((q) => q.on).map((q) => q.id);
  if (!D.kept && !may(E)) return; if (me !== D.me || !D.kept) { D.me = me; const way = route(P, shut, me, 'n10') || ['n10']; const keep = new Set(['n10', F.sec(cam.x, cam.z), ...way.map(F.short)]); D.kept ||= new Set([...F.parts.keys()]); const off = [...D.kept].filter((id) => !keep.has(id)); const far = (id) => { const b = F.parts.get(id).box; return Math.hypot((b[0] + b[1]) / 2, (b[2] + b[3]) / 2); }; off.sort((a, b) => far(b) - far(a)); D.queue = [...D.queue.filter((id) => !keep.has(id)), ...off]; D.kept = new Set([...keep].filter((id) => F.parts.has(id))); for (const id of D.kept) F.parts.get(id).to = 1; }
  if (D.queue.length && t > (D.next || 0)) { const q = F.parts.get(D.queue.shift()); D.next = t + (soft ? 0.8 : 0.42); q.to = low; const b = q.box; const [x, z] = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2]; if (!D.swept && !D.open) { snd.play('festlamp', { v: 0.75 / (1 + 0.05 * dist(cam, x, z)), pan: pan(E, x, z) }); took(E, 0); D.swept = !D.queue.length; } }
  for (const q of F.parts.values()) if (q.k !== q.to) { q.k = Math.abs(q.k - q.to) < 0.02 ? q.to : q.to + (q.k - q.to) * Math.exp(-dt * (soft ? 2.5 : 11)); F.dim(q); }
  // The drums again. They're behind her, and they're getting closer, and when she turns around there's nothing.
  if (soft || D.open || (!D.loops.taiko && (!D.swept || !may(E)))) { if (D.open && D.loops.taiko) { D.loops.taiko.stop(1.2); D.loops.taiko = null; } return; } const way = route(P, shut, me, 'n10') || []; const nx = way.length > 1 ? where(way[1]) || [0, -5] : [0, 0]; const back = Math.abs(bearing(cam, nx[0], nx[1])); if (!D.loops.taiko) D.loops.taiko = snd.loop('festtaiko', { v: 0 }); D.hear ??= 1; if (back > 1.75) { if (D.hear > 0.3 && D.beat > 0.12) say(E, 'behind', 'I can hear you, you know.') || E.S.say('[The drums stop.]', { ms: 2200 }); D.hear = -2.2; D.beat = 0; } else D.hear = Math.min(1, D.hear + dt / 2); D.beat = D.hear > 0 ? Math.min(0.62, (D.beat || 0) + dt * 0.022) : 0; D.loops.taiko?.set({ v: Math.max(0, D.hear) * D.beat, pan: 0 }); if (D.beat > 0.14) { if (!D.said.behind2) { D.said.behind2 = true; E.S.say('[Drums, behind her.]', { ms: 3000 }); } }
}

// ── playing something ──
const ready = (g) => g.in > 0.75 && !g.fly && !g.turn;
function begin(E, g) { const Q = PLAY[g.kind]; E.C.walk = false; E.carry(null); E.d.play = g; g.dot = E.d.dot; g.in = 0; g.from = { x: E.cam.x, z: E.cam.z, yaw: E.cam.yaw, pitch: E.cam.pitch }; Q.start(E, g); E.W.drop(); }
function leave(E, s) { const g = E.d.play; if (!g) return; PLAY[g.kind].stop(E, g); E.carry(null); g.fly = null; g.turn = null; E.d.play = null; E.C.walk = true; E.offer(null); E.d.lift = 1; hold(E, s); took(E, 0); }
function play(E, s, g, dt) {
  const Q = PLAY[g.kind]; const { cam } = E; g.in += dt; const [x, , z] = g.W.at(0, 0, Q.stand); const k = ease(g.in / 0.7); if (g.in < 0.75) { cam.x = mix(g.from.x, x, k); cam.z = mix(g.from.z, z, k); cam.yaw = g.from.yaw + wrap(-g.s.ry - g.from.yaw) * k; cam.pitch = mix(g.from.pitch, Q.pitch, k); } else { cam.x = x; cam.z = z; }
  const w = wrap(cam.yaw + g.s.ry); if (g.turn) { const T = g.turn; T.t += dt; const side = g.kind === 'scoop'; const q = ease(T.t / 0.55) * (1 - ease((T.t - 0.95) / 0.55)); cam.yaw = -g.s.ry + (side ? 1.95 * q : wrap(T.yaw + g.s.ry) * (1 - q)); cam.pitch = side ? mix(Q.pitch, -0.6, q) : mix(g.kind === 'cork' ? (T.t < 0.9 ? T.pitch : -0.3) : Q.pitch, -1.35, q); if (T.t > 0.72 && !g.close) { g.close = true; Q.near(g); snd.play('scrape', { v: 0.22, take: 2 }); } if (T.t > 1.5) { g.turn = null; E.W.say('It was further away than that.'); } }
  else if (g.in >= 0.75) { const [wide, tall] = Q.look || [0.62, null]; const lim = Q.free ? wide : 0.3; cam.yaw = -g.s.ry + clamp(w, -lim, lim); cam.pitch = tall ? clamp(cam.pitch, tall, Q.look[2]) : clamp(cam.pitch, Q.pitch - 0.4, Q.pitch + 0.4); }
  if (Q.step(E, g, dt)) { const f = s.fest.P.five.find((q) => q.g === g); leave(E, s); found(E, s, f); return; } if (ready(g)) E.offer(Q.name, () => Q.act(E, g), 'PUT IT DOWN', () => leave(E, s)); else E.offer(null);
}
