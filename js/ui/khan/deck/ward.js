// The long ward (Agnes Khan's horror; docs/khan/HORROR17.md §5). She wakes up in the first bed, and she's the only one there who hasn't got a chart.
//
//   wardWidget(io, spec)   spec: { seed, past: [{ night, text: [] }], tonight, next: [{ night, text: [] }], bot, fallback } → { way: 'take' | 'lie' | null }
//   wardText(io, spec)     the same in words
//   past and next are what a nurse has written about each night of this run (content/…/deck/ward.js). It's all true.
//
// It's one piece for maze.js, and it's a ring (ward_kit.js). She doesn't go around in it. Her x and z are flat, like everywhere else, and every bay's put where it'd be if she were standing
// at the bottom, so the floor's always level under her, and it goes up in front of her and behind her. If she keeps going, she gets back to her own bed from the other side.
// How far up the ring she can see (S.far) starts small. Her eyes get used to it while she's walking, and a lot faster when she looks up.
import { h, clear, btn, win } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { flatWhisper } from '../whisper.js';
import { clamp, bearing, dist } from '../view.js';
import { TAU, mix, st, dicer, shuffled, h2, solid } from './tank_kit.js';
import { N, BAY, AROUND, HALF, ROW, FOOT, SHUT, TABLE, put, materials, floors, shell, near, far, things, cartAt, deskAt, chartAt } from './ward_kit.js';

const wrapB = (b) => ((b % N) + N) % N; const DESK = N / 2; const KINDS = ['a', 'shut', 'mine', 'bed1', 'desk'];
const BED = { x: -3.95, z: ROW, eye: 0.98 }; const UPAT = { x: -1.75, z: ROW }; const number = (b, s, z) => wrapB(b) * 4 + (z > 0 ? 0 : 2) + (s < 0 ? 1 : 2);

// ── what's on the other beds ──
const OTHERS = ['Slept.', 'Slept well.', 'Asked for a second pillow.', 'Wouldn’t eat the pear.', 'Ate half of her rice.', 'Asked what day it was.', 'Homesick.', 'Wants to know when she can run again.', 'Talked in her sleep. I couldn’t make out any of it.', 'Went home. Left her slippers here.', 'Cried a little, and then she was fine.', 'Wanted the window open. It doesn’t open.', 'Asked for her mother.', 'Can’t sleep on her back.', 'Moved to a bed by the window.', 'Lost a tooth.', 'Had a visitor. I didn’t see who it was.', 'Wouldn’t give the thermometer back.', 'Read all night.', 'Walked in her sleep. Came back by herself.'];
const RING = ['Says that the floor isn’t level.', 'Dropped an apple, and it rolled back to her.', 'Wants to know who’s got the bed above hers.', 'Went for a walk. Came back from the other side.'];
const plan = (spec) => {
  const r = dicer((spec.seed || 1) % 100003 + 71); const past = spec.past || []; const k = past.length + 1; const at = new Map(); past.forEach((p, i) => { let b = Math.round((i + 1) * N / k); while (b <= 0 || b === DESK || at.has(b)) b += 1; at.set(wrapB(b), p); });
  const lines = shuffled(OTHERS, r); const ring = shuffled(RING, r); const seed = Math.floor(r() * 9999);
  const side = r() < 0.72 ? 1 : 0; const from = side ? DESK + 3 + Math.floor(r() * 4) : 5 + Math.floor(r() * 3); const upto = side ? N - 4 : DESK - 3;
  return { at, seed, shut: (b) => b >= from && b <= upto && !at.has(b), other: (n) => (n % 9 === 4 ? [ring[(n / 9 | 0) % ring.length]] : [lines[n % lines.length], ...(h2(n, 5, seed) > 0.55 ? [lines[(n * 7 + 3) % lines.length]] : [])].filter((v, i, l) => l.indexOf(v) === i)) };
};

// ── a chart, up close ──
const bars = (n) => h('span', { style: `display:inline-block;height:.62em;width:${n}em;background:#15151a;vertical-align:baseline`, 'aria-label': 'crossed out' });
const HAND = 'font-family:\'Reenie Beanie\',cursive;font-size:clamp(22px,3.1vh,29px);line-height:1.05;letter-spacing:.3px';
function sheetOf(head, rows, small = false) {
  return h('div', { role: 'document', style: `position:relative;box-sizing:border-box;width:min(${small ? 620 : 440}px,86vw);max-height:100%;overflow:auto;pointer-events:auto;padding:${small ? 26 : 34}px 26px ${small ? 14 : 22}px;background:#d9d9d3;color:#15151a;box-shadow:0 0 0 7px #35332f,0 0 0 8px #000` },
    h('div', { style: 'position:absolute;left:50%;top:0;width:96px;height:16px;margin-left:-48px;background:#55555a;border:1px solid #15151a;border-top:0' }),
    h('div', { style: 'font-family:var(--pixel);font-size:19px;line-height:1.35;border-bottom:1px solid #15151a;padding-bottom:6px;margin-bottom:8px' }, ...head.map((l) => h('div', ...[].concat(l)))),
    ...rows.map(([a, l]) => h('div', { style: `display:flex;gap:12px;padding:${small ? 3 : 7}px 0;border-bottom:1px solid #a9a9a2` }, a ? h('span', { style: 'font-family:var(--pixel);font-size:18px;flex:0 0 66px;line-height:1.5' }, a) : null, h('span', { style: small ? HAND.replace('clamp(22px,3.1vh,29px)', 'clamp(19px,3vh,28px)') : HAND }, l))));
}
const chartOf = (n, p) => (p ? sheetOf([['Name  ', bars(6)], `Room 214     Bed ${n}`], [[`Night ${p.night}`, p.text.join(' ')]]) : null);
const other = (n, l) => sheetOf([['Name  ', bars(4 + n % 4)], `Bed ${n}`], l.map((t) => [null, t]));
const last = (spec) => sheetOf([['Name  ', bars(6)], 'Room 214     Bed 1'], [['Tonight', 'Got out of bed. Went for a walk. Read this.'], ...(spec.next || []).map((p) => [`Night ${p.night}`, p.text.join(' ')])], true);
const listOf = () => sheetOf(['Ward list'], [['Bed 1', 'Room 214. Out of bed. I’ve got her chart, and I’ll hang it up when I’ve finished writing.'], ...[2, 3, 4, 5].map((n) => [`Bed ${n}`, bars(5 + (n * 7) % 5)])]);
const over = (el) => h('div', { 'aria-live': 'polite', style: 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:26px 12px 50px;box-sizing:border-box;pointer-events:none;z-index:3' }, el);

// ───────────────────────── the ward ─────────────────────────
function ward(E, spec, res) {
  const { G } = E; const plot = plan(spec); const kindOf = (b) => (b === 0 ? 'bed1' : b === DESK ? 'desk' : plot.at.has(b) ? 'mine' : plot.shut(b) ? 'shut' : 'a');
  const S = { items: [], walls: [], lights: [], env: { amb: 0.3, fogK: 0.004, fogC: 0.02, fogS: 0.004 }, sound: 'tile', ports: { in: { x: 70, z: 0, ry: Math.PI, w: 1, h: 2 } }, next: {}, inside: (x) => Math.abs(x) < HALF };
  const air = { fogK: 0.0045, dark: 0 }; const add = (it, o = {}) => { Object.assign(it, { air, on: false }, o); S.items.push(it); return it; }; const copy = (it, o) => add({ ...it }, o); const made = {}; const todo = []; const bays = []; let extra = null;
  for (let i = 0; i < 4; i++) todo.push(() => { floors(); }); for (const k of KINDS) todo.push(() => { made[k] = { shell: shell(G, k) }; }, () => { made[k].near = near(G, k); }, () => { made[k].far = far(G, k); });
  todo.push(() => { made.things = things(G); }, () => { extra = { desk: add(deskAt(G)), cart: add(cartAt(G)), chart: add(chartAt(G)) }; });
  todo.push(() => {
    for (let b = 0; b < N; b++) { const M = made[kindOf(b)]; const B = { b, shell: copy(M.shell), near: copy(M.near), far: copy(M.far), small: [] };
      for (const s of [-1, 1]) for (const z of [ROW, -ROW]) { const n = number(b, s, z); const q = h2(n, 3, plot.seed); if (q > 0.78 || kindOf(b) === 'shut') continue; const i = Math.floor(q / 0.78 * made.things.length); const w = z - TABLE.dz; B.small.push({ it: copy(made.things[i]), x: s * (TABLE.x - 0.06 * h2(n, 8, 1)), y: TABLE.y, z: w + 0.12 * (h2(n, 6, 2) - 0.5), ry: h2(n, 9, 4) * TAU }); }
      bays.push(B); }
    for (const it of S.items) if (!it.seg) E.G.warm({ items: [it] });
  });
  // Items that are made while it's loading have to belong to the piece, too.
  let known = 0; const claim = () => { const l = S.items.splice(known); for (const it of l) E.add(S, it); known = S.items.length; };
  S.more = (ms) => { const t = performance.now(); while (todo.length && performance.now() - t < ms) { todo.shift()(); claim(); } return !todo.length; };

  // ── where everything is ──
  let here = null; const V = { phase: 'lie', far: 0, most: 0, hung: false, open: null, job: null, idle: 0, mark: 0, saw: 0, cart: { on: false, b: 0, t: 0, x: 3.25 } };
  const walls = (c) => { const l = [solid(-HALF - 0.6, -HALF, -c * BAY - 24, -c * BAY + 24), solid(HALF, HALF + 0.6, -c * BAY - 24, -c * BAY + 24)]; for (let i = c - 3; i <= c + 3; i++) { const z0 = -i * BAY; if (plot.shut(wrapB(i))) { for (const s of [-1, 1]) l.push(solid(s * HALF, s * (SHUT - 0.06), z0 - BAY / 2, z0 + BAY / 2)); continue; } for (const s of [-1, 1]) for (const z of [ROW, -ROW]) l.push(solid(s * HALF, s * FOOT, z0 + z - 0.48, z0 + z + 0.48), solid(s * HALF, s * 4.12, z0 + z - TABLE.dz - 0.21, z0 + z - TABLE.dz + 0.21), solid(s * HALF, s * 4.1, z0 + z - ROW - 0.16, z0 + z - ROW + 0.16)); if (wrapB(i) === DESK) l.push(solid(-0.78, 0.78, z0 - 0.42, z0 + 0.42)); if (V.cart.on && i === V.cart.b) l.push(solid(V.cart.x - 0.45, V.cart.x + 0.45, z0 - 0.3, z0 + 0.3)); } return l; };
  const wall = (E2, c = Math.round(-E2.cam.z / BAY)) => { here = c; S.walls = V.phase === 'lie' || V.job ? [] : walls(c); E2.rewall(); };
  const show = (F) => {
    const { cam } = F; const reach = mix(0.44, 3.9, V.far); const dim = (th) => 1 - st(reach * 0.62, reach, Math.abs(th)); const mid = -cam.z / BAY;
    for (const B of bays) {
      let d = B.b - mid; d -= Math.round(d / N) * N; const th = d * BAY / (AROUND / TAU); const k = dim(th); const m = put(th, cam.z); const vis = k > 0.015; const a = Math.abs(d * BAY); const g = clamp((a - 13) / 4, 0, 1); const tint = [k, k, k];
      Object.assign(B.shell, { on: vis, tint }); B.shell.m = m; Object.assign(B.near, { on: vis && g < 1, tint, gone: g }); B.near.m = m; Object.assign(B.far, { on: vis && g > 0, tint }); B.far.m = m; for (const q of B.small) { q.it.on = vis && g < 1; if (q.it.on) { q.it.gone = g; q.it.tint = tint; q.it.m = put(th, cam.z, q.x, q.y, q.z, q.ry); } }
      if (B.b === DESK) { extra.desk.on = vis; extra.desk.tint = [Math.max(k, 0.02), k, k].map(() => k); extra.desk.m = m; } if (!B.b) { extra.chart.on = vis && V.hung; extra.chart.tint = tint; extra.chart.m = m; }
      if (B.b === wrapB(V.cart.b)) { extra.cart.on = vis && V.cart.on; extra.cart.tint = tint; if (V.cart.on) extra.cart.m = put(th, cam.z, V.cart.x, 0, 0, Math.PI / 2); }
    }
  };
  S.eye = () => (V.phase === 'lie' ? BED.eye : V.job?.eye ?? 1.5); S.live = (F) => { if (bays.length) show(F); };
  const said = new Set(); const say = (F, id, when, ...l) => { if (!when || said.has(id)) return; said.add(id); F.W.say(...l); };

  // ── reading ──
  const shut = (F) => { V.open?.el.remove(); V.open = null; F.go(); snd.play('clipboard', { v: 0.5, take: 1 }); };
  const read = (F, el, what) => { F.offer(null); F.stop(); snd.play('clipboard', { v: 0.7, take: 0 }); V.open = { el: over(el), what, t: 0 }; F.root.append(V.open.el); };
  const leave = (F, way) => { res.way = way; V.open.el.remove(); V.open = null; F.offer(null); if (way === 'take') { snd.play('clipboard', { v: 0.6, take: 1 }); F.end(res, 1600); return; } snd.play('bedspring', { v: 0.6 }); V.job = { kind: 'down', t: 0, secs: F.calm ? 1.6 : 3.4, x: F.cam.x, z: F.cam.z, yaw: F.cam.yaw, pitch: F.cam.pitch, eye: 1.5, bz: BED.z - Math.round(-F.cam.z / AROUND) * AROUND }; wall(F); };
  const nearBed = (F) => { const { cam } = F; let best = null; const c = Math.round(-cam.z / BAY); for (let i = c - 1; i <= c + 1; i++) for (const s of [-1, 1]) for (const z of [ROW, -ROW]) { if (plot.shut(wrapB(i))) continue; const q = [s * FOOT, -i * BAY + z]; const d = dist(cam, ...q); if (d > 1.75 || Math.abs(bearing(cam, ...q)) > 0.75) continue; const w = d + Math.abs(bearing(cam, ...q)); if (!best || w < best.w) best = { w, b: i, s, z }; } return best; };

  S.step = (F, dt) => {
    const { cam } = F; V.saw += ((cam.pitch > 0.42 && V.phase !== 'lie' ? 1 : 0) - V.saw) * Math.min(1, dt * 2); V.far = clamp(V.far + dt * (V.saw > 0.5 ? 0.13 : V.far < 0.13 * st(12, 24, V.most) + 0.47 * st(50, 105, V.most) ? 0.035 : 0), 0, 1);
    if (V.phase === 'lie' && !V.job) { if (!V.init) { V.init = true; F.stop(); wall(F); } if (F.t > 1.6) F.offer('GET UP', () => { F.offer(null); snd.play('bedspring', { v: 0.7 }); V.job = { kind: 'up', t: 0, secs: F.calm ? 1.2 : 2.6, x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch, eye: BED.eye }; V.phase = 'up'; }); return; }
    if (V.job) {
      const j = V.job; j.t += dt; const k = clamp(j.t / j.secs, 0, 1); const e = k * k * (3 - 2 * k); const turn = (to, a) => { cam.yaw = j.yaw + Math.atan2(Math.sin(to - j.yaw), Math.cos(to - j.yaw)) * a; };
      if (j.kind === 'up') { cam.x = mix(j.x, UPAT.x, st(0.25, 1, k)); cam.z = mix(j.z, UPAT.z, e); j.eye = mix(BED.eye, 1.5, st(0.1, 0.85, k)); turn(0.55, st(0.3, 1, k)); cam.pitch = mix(j.pitch, -0.04, e); if (k >= 1) { V.job = null; V.phase = 'walk'; wall(F); F.go(); } }
      else { cam.x = mix(j.x, BED.x, st(0, 0.85, k)); cam.z = mix(j.z, j.bz, st(0, 0.5, k)); j.eye = mix(1.5, BED.eye, st(0.2, 0.9, k)); turn(Math.PI / 2, st(0, 0.7, k)); cam.pitch = mix(j.pitch, 1.5, st(0.35, 1, k)); V.far = Math.max(V.far, k); if (j.t > j.secs + 2.6 && !j.end) { j.end = true; F.end(res, 2000); } }
      return;
    }
    const way = -cam.z; V.most = Math.max(V.most, Math.abs(way)); const c = Math.round(way / BAY); if (c !== here) wall(F, c); const back = Math.abs(way - Math.round(way / AROUND) * AROUND);
    if (!V.hung && (V.listed || V.most > AROUND * 0.55) && back > 24) V.hung = true;
    if (Math.abs(way - V.mark) > 6) { V.mark = way; V.idle = 0; } else if (!V.open) V.idle += dt;
    say(F, 'room', S.t > 5.2, 'This isn’t my room.'); say(F, 'none', S.t > 11 && !V.hung, 'Everybody’s got a chart but me.'); say(F, 'lost', V.idle > 32, V.hung ? 'It has to be on my bed by now.' : 'There has to be a nurse somewhere.'); say(F, 'mine', V.hung && back < 9, 'That’s my bed. I was just in it.');
    // The trolley: it's been standing between two beds all along, and it goes across to the other side.
    const T = V.cart; if (!T.on && V.most > 26) { const d = Math.sign(way) || 1; T.b = c + d * 4; T.z = -T.b * BAY; T.on = kindOf(wrapB(T.b)) === 'a'; T.t = 0; }
    if (T.on && !T.done) { const far2 = Math.hypot(cam.x - T.x, cam.z - T.z); T.t += dt; if (T.t > 1 && far2 > 2.6) { T.v = Math.min(0.72, (T.v || 0) + dt * 0.5); } else T.v = Math.max(0, (T.v || 0) - dt * 2); if (T.x < -2.5) T.v = Math.max(0.05, 0.72 * (T.x + 3.3)); T.x -= T.v * dt; F.d.roll.set({ v: 0.55 * (T.v / 0.72) * st(30, 5, far2) + 0.0001 }); if (T.x < -3.2) { T.done = true; F.d.roll.set({ v: 0 }); } if (Math.abs(T.b - c) < 3) wall(F, c); }
    if (V.open) { V.open.t += dt; if (V.open.what === 'last') { if (V.open.t > 1.2) F.offer('TAKE IT WITH YOU', () => leave(F, 'take'), 'LIE DOWN', () => leave(F, 'lie')); say(F, 'know', V.open.t > 7, 'They can’t know that.'); } else F.offer('PUT IT BACK', () => { const w = V.open.what; shut(F); if (w === 'mine') { V.read = (V.read || 0) + 1; say(F, 'did', V.read === 1, 'That’s me. I did that.'); say(F, 'who', V.read === 3, 'Who’s been writing this down?'); } if (w === 'list') { V.listed = true; say(F, 'first', true, 'Bed 1. That’s the one I got out of.'); } }); return; }
    if (wrapB(c) === DESK && Math.hypot(cam.x, cam.z + c * BAY) < 1.9 && Math.abs(bearing(cam, 0, -c * BAY)) < 0.9) { F.offer('READ THE LIST', () => read(F, listOf(), 'list')); return; }
    const q = nearBed(F); if (!q) { F.offer(null); return; } const b = wrapB(q.b); const n = number(b, q.s, q.z); const first = q.s < 0 && q.z > 0;
    if (n === 1) { if (V.hung) F.offer('READ YOUR CHART', () => read(F, last(spec), 'last')); else F.offer(null); return; }
    F.offer('READ THE CHART', () => { const p = first ? plot.at.get(b) : null; read(F, p ? chartOf(n, p) : other(n, plot.other(n)), p ? 'mine' : 'other'); });
  };
  S.V = V; S.plot = plot; return S;
}

export function wardWidget(io, spec) {
  const res = { way: null };
  return maze(io, spec, {
    label: 'A hospital ward at night. There are beds on both sides of it, and the moon’s in the windows.', start: 'ward', segs: { ward: (E) => { materials(E.G); return ward(E, spec, res); } }, all: [], speed: 1.75, barefoot: true, from: { x: BED.x, z: BED.z, y: BED.eye, yaw: Math.PI / 2, pitch: 0.62 },
    begin(E) { drone.set(null, 2); snd.ready('ward', 'clipboard', 'bedspring', 'trolley', 'tile'); const l = snd.loop('ward', { v: 0.4 }); E.d.roll = snd.loop('trolley', { v: 0 }); E.V.onEnd(() => { l.stop(0.8); E.d.roll.stop(0.3); }); },
    step(E) { if (E.t > 460) E.end(res, 1200); },
  });
}

// ───────────────────────── in words ─────────────────────────
export function wardText(io, spec = {}) {
  const plot = plan(spec); const mine = [...plot.at].sort((a, b) => a[0] - b[0]); const res = { way: null };
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const box = h('div'); root.append(box); drone.cut(); snd.ready('clipboard', 'bedspring'); box.append(win('THE WARD', [say, acts])); const loop = snd.loop('ward', { v: 0.4 }); const end = (way) => { res.way = way; loop.stop(0.8); clear(io.stage); resolve(res); };
    const show = (t, whisper, ...bs) => { clear(say); clear(acts); say.append(...[].concat(t).map((q) => (typeof q === 'string' ? h('p', q) : h('div', { style: 'padding:10px 8px' }, q))), ...(whisper ? [flatWhisper(whisper)] : [])); acts.append(...bs.map(([b, f]) => btn(b, f, { cls: 'pixel' }))); }; const paper = (f) => { snd.play('clipboard', { v: 0.7, take: 0 }); f(); };
    const mineAt = (i, then) => { const q = mine[i]; if (!q) { then(); return; } paper(() => show(chartOf(number(q[0], -1, 1), q[1]), ['That’s me. I did that.', 'Who’s been writing this down?'][i] || null, ['PUT IT BACK', then])); };
    const home = () => show(['The next bed has its blanket thrown back, and there’s a dent in the pillow. You’ve been walking in a straight line, and it’s the bed that you got out of.', 'There’s a chart on it now.'], null, ['READ YOUR CHART', () => paper(() => show(last(spec), 'They can’t know that.', ['TAKE IT WITH YOU', () => end('take')], ['LIE DOWN', () => { snd.play('bedspring', { v: 0.6 }); show('You lie down and pull the blanket up. There are beds on the other side of the lamp, a long way up, and all of them have been made.', null, ['CLOSE YOUR EYES', () => end('lie')]); }]))]);
    const list = () => paper(() => show(listOf(), 'Bed 1. That’s the one I got out of.', ['KEEP WALKING', () => mineAt(Math.max(2, mine.length - 1), home)]));
    const desk = () => show(['The floor goes up in front of you, and the beds go up with it. It’s always level where you’re standing, and when you look back it goes up behind you, too.', 'There’s a desk in the aisle with a lamp on. The tea on it’s still warm.'], null, ['READ THE LIST', list]);
    const cart = () => show('A long way down the aisle a trolley comes out from between two beds. It rolls across, and it stops on the other side. Nobody’s pushing it.', null, ['KEEP WALKING', () => mineAt(1, desk)]);
    show('You’re in a hospital bed. It’s night, and there’s moonlight in the windows.', null, ['GET UP', () => { snd.play('bedspring', { v: 0.7 }); show('It’s a long room with beds down both sides. They’ve all been made, and there’s a chart hanging on every one of them except yours. A bit further on the moon’s shining on a bed that somebody’s slept in.', 'Everybody’s got a chart but me.', ['READ A CHART', () => mineAt(0, cart)]); }]);
  });
}
