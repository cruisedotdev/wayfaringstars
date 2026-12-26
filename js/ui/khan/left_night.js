// Night 14, for outside_door.js: the village where everybody just left (left.js), the church with their coats in it (coats.js), and who's behind her (edge.js).
// Agnes Khan's horror; docs/khan/HORROR16.md.
//
//   leftWidget(io, spec)      her room, the village, the church and the picture → { given, looks, turned }      leftText   the same without WebGL: it's only { looks, turned }
//   leftBack(io, spec)        after the pages: she's a few steps from her door, it's open, and she goes to bed. The village is burnt again      leftBackText
//   pictureWidget(io, spec)   the picture out of the church, once it's finished coming up. spec.fire: she turned around
//   churchShot()              what church.png is made of, if she took that picture in this session
//
// Nobody tells her where to go. There's one way through, and if she hasn't got any further for a while, Eejee's light goes on ahead of her.
import { h, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { stage } from './nights.js';
import { photo, picture, W as PW, H as PH } from './picture.js';
import { nightOut } from './outside_door.js';
import { blizzard } from './blizzard.js';
import { left, TURN } from './left.js';
import { edge, tear, GONE, SEEN, TORN } from './edge.js';
import { gentle, wrap, clamp, dist, free, supported3d, open3d } from './view.js';

// The way through, as far as the church.
const WAY = [[1, -9], [10, -14], [22, -14.5], [34, -15], [35, -26], [22, -28], [6, -28], [-10, -28], [-26, -29], [-30, -39], [-22, -47], [-12, -50.5]];
// In seconds since the picture: when she's behind you, when the lamp across from there goes out, when Eejee goes around there, when they ask you to look, and when you're taken away.
const HER = { comes: 8, dark: 13, light: 19, says: 29, again: 55, ends: 90 };
const PIC = 'A picture of a window in a wooden wall, from outside. There’s fire behind it and over it, and there’s something in it.';
let shots = null; // the church window, from outside: { then, fire, out }

// The camera's in front of the church, and she isn't. The window's the same one.
function develop(G, P, sc) {
  const c = { fov: 1.02, ...P.shot }; const take = (cam, flash, more = []) => G.shot({ ...sc, items: [...P.items.filter((i) => i.on !== false), ...more], lights: P.lights, hand: null, env: { ...P.env, keep: null }, cam }, PW, PH, { flash }); const step = (k) => ({ ...c, x: c.x + Math.sin(c.yaw) * k, z: c.z - Math.cos(c.yaw) * k });
  const on = P.items.map((i) => i.on); P.live({ x: c.x, z: c.z, yaw: c.yaw }, 0, { quiet: true, calm: true }); P.her.on = false;
  shots = { then: P.burning(() => take(c, 0.02)), fire: P.burning(() => take(step(1.5), 0.02), true, true) };
  // She's outside in this one, and she's nearer.
  P.her.on = true; const q = step(1.9); P.her.face = [q.x + Math.cos(c.yaw) * 0.55, P.ground(q.x, q.z) - 0.04, q.z + Math.sin(c.yaw) * 0.55]; shots.out = P.burning(() => take(c, 0.02), false); P.her.on = false; P.items.forEach((i, k) => { i.on = on[k]; }); return shots.then;
}

function night() {
  const T = { way: 0, best: 1e9, since: 0, led: false, inside: 0, box: null, t: 0, ref: null, yaw: 0, spin: 0 };
  // It doesn't snow in the houses, or in the church.
  const roof = (W) => { const { cam, scene } = W.E; const { P } = W; if (!T.boxes) { const at = P.church.at(0, 5); T.boxes = [{ x: at.x, z: at.z, ry: TURN, hw: 3.15, hd: 5.05 }, ...P.houses.map((H) => ({ x: H.x, z: H.z, ry: H.ry, hw: H.w / 2, hd: H.d / 2 }))]; let door = null; Object.defineProperty(scene.env, 'keep', { configurable: true, enumerable: true, get: () => door || T.box, set(v) { door = v; } }); } let d = 1e9; for (const b of T.boxes) { const q = dist(cam, b.x, b.z) - b.hd; if (q < d) { d = q; T.box = b; } } return d; };
  const lead = (W) => {
    const { E } = W; const { cam } = E; if (T.inside) return; const [x, z] = WAY[T.way]; const d = dist(cam, x, z);
    if (d < 5) { if (T.way < WAY.length - 1) { T.way += 1; T.best = 1e9; } T.since = E.t; if (T.led) { T.led = false; W.lamp.to = null; } return; } for (let i = WAY.length - 1; i > T.way; i--) if (dist(cam, ...WAY[i]) < 5) { T.way = i; T.best = 1e9; return; }
    if (d < T.best - 3) { T.best = d; T.since = E.t; } if (E.t - T.since > 40 && !T.led) { T.led = true; W.once('ahead', 'Eejee’s gone on a little way ahead.'); }
    if (T.led) { const k = Math.min(1, 4.5 / d); const [a, b] = [cam.x + (x - cam.x) * k, cam.z + (z - cam.z) * k]; if (!W.lamp.to || dist(cam, W.lamp.to[0], W.lamp.to[2]) < 2.4 || dist(cam, W.lamp.to[0], W.lamp.to[2]) > 9) W.lamp.to = [a, W.P.ground(a, b) + 1.15, b]; }
  };
  // How far away there's room for somebody, that way.
  const room = (W, yaw) => { const { cam, cur } = W.E; let d = 1.2; while (d < 2.1 && free(cam.x + Math.sin(yaw) * (d + 0.1), cam.z - Math.cos(yaw) * (d + 0.1), cur.walls, 0.1)) d += 0.1; return d; };

  // The lamps in there go down to a third, and it takes them so long that she won't see it.
  const dim = (W, t) => { const k = clamp(1 - (t - 1.5) / 15, 0.34, 1); for (const l of T.lamps) l.i = l.i0 * k; W.lamp.i = Math.min(W.lamp.i, 0.45 + 0.95 * clamp(1 - t / 8, 0, 1)); };
  // She's looking at the window, and nobody lets her walk away from it. It's quiet. It's a while before there's anybody.
  const quiet = (W, dt) => {
    const { E, P } = W; const { cam } = E; const t = W.t; const v = wrap(cam.yaw - T.yaw) / Math.max(dt, 0.001); T.yaw = cam.yaw; T.spin += (v - T.spin) * (1 - Math.exp(-dt * 12));
    if (t > 4.6) W.once('sleeve', 'They’ve still got hold of your sleeve.', { ms: 5200 }); dim(W, t); if (t < HER.comes) return;
    if (T.ref == null) { if (Math.abs(T.spin) > 0.25) return; T.ref = cam.yaw; } const off = wrap(cam.yaw - T.ref); T.t += dt; const s = T.t + HER.comes;
    if (Math.abs(off) > 0.85) { turned(W, Math.sign(Math.abs(T.spin) > 0.5 ? T.spin : off)); return; }
    // There's a house with its lamp on that she can see through the window. Somebody puts it out.
    if (s > HER.dark && !T.dark) { T.dark = true; for (const it of P.across.items) for (const b of it.batches) if (b.mat === 'cotton~') b.mat = 'black'; }
    if (s > HER.light) { W.once('behind', 'Eejee’s gone around behind you.'); const y = T.ref + Math.PI; W.lamp.to = [cam.x + Math.sin(y) * 2.5, cam.y - 0.2, cam.z - Math.cos(y) * 2.5]; } if (s > HER.says) W.once('look', 'They want you to turn around.'); if (s > HER.again) W.once('look2', 'Turn around.');
    if (s > HER.ends && W.once('ends', 'They’re pulling you back.')) T.ends = E.t; if (T.ends && E.t - T.ends > 1.7) { P.done(); W.end({ turned: false }); }
  };
  const turned = (W, side) => {
    const { E, P } = W; const { root, V, scene } = E; if (T.over) return; T.over = true; E.C.look = false; E.S.clear(); P.done(); root.classList.remove('holding'); root.classList.add('left-on');
    const black = async () => { root.classList.add('k3-black', 'k3-now'); snd.mute(true); await sleep(1300); snd.mute(false); W.end({ turned: true }); }; V.onEnd(() => snd.mute(false));
    if (gentle()) { W.say('She’s behind you.', { ms: 1500 }); setTimeout(black, 1600); return; }
    const cam = { ...V.body.pose() }; const S = edge({ G: E.G, scene, cam, her: P.her, box: V.box, cv: V.cv, side, spin: T.spin, dist: room(W, cam.yaw + side * 0.75), burn: P.burn, calm: E.calm }); let t = 0; let hung = false; T.edge = S;
    W.hold((dt, now) => { if (T.gone) return; const was = t; t += Math.min(dt, 0.05); if (was < SEEN && t >= SEEN) { snd.hush(1, 0.01); snd.scream('church'); } if (!hung && t >= TORN) { hung = true; snd.hush(0, 0.01); snd.stuck(GONE - TORN + 0.05); } T.clock = t; if (S.at(t, now)) { T.gone = true; black().then(() => S.stop()); } });
  };

  return {
    label: 'a village at night. The houses have their lamps on.', test: T,
    place(E) { const P = left(E.G); T.P = P; T.lamps = P.lights.filter((l) => P.inChurch(l.x, l.z)); for (const l of T.lamps) l.i0 = l.i; P.then = () => develop(E.G, P, E.scene); return P; },
    camera: { near: 3.4, flash: 0.02, close: true, alt: PIC, long: 3200, wrong: () => 'There’s nobody in it.' },
    begin(W) { Object.assign(W.weather, { snow: 520, blow: [0.05, 0, 0.08], wind: 0.05 }); snd.ready('scream', 'creak'); },
    laid(W) { T.since = W.E.t; W.camera(false); },
    step(W, dt) {
      const { E, P } = W; const { cam } = E; if (E.cur.id !== 'out' || T.over) return; P.live(cam, dt, { calm: E.calm, quiet: W.at === 'took' }); const d = roof(W); const inn = P.inChurch(cam.x, cam.z, 0.1); W.weather.wind = inn || W.at === 'took' ? 0 : P.bare(cam.x, cam.z) ? 0.02 : 0.05;
      if (W.at === 'laid') {
        if (W.t > 3.4) W.once('ask', 'They don’t ask you to look at anything tonight.', { ms: 4600 }); if (W.t > 9) W.once('pull', 'Eejee’s pulling at your sleeve. They’ve never done that before.', { ms: 6200 }); lead(W);
        T.inside = inn ? T.inside + dt : T.inside * 0.98; W.camera(inn); if (inn && T.inside > 9) { const a = P.church.O(0, 1.35, 0.55); W.lamp.to = a; W.once('window', 'They’re waiting under the window.'); } else if (T.lit && !inn) W.lamp.to = null; T.lit = inn && T.inside > 9;
      }
      // It's light enough in there. Eejee's light goes down next to a house.
      if (W.at === 'took') quiet(W, dt); else W.lamp.i += ((d < 1.8 ? 0.55 : 1.4) - W.lamp.i) * (1 - Math.exp(-dt * 1.6));
    },
    took(W) { const { E } = W; E.C.walk = false; W.say('You put it inside your shirt.', { ms: 3600 }); W.camera(false); setTimeout(() => E.root.classList.remove('holding'), 300); snd.hush(0, 1.6); drone.duck(0, 1.6); T.yaw = E.cam.yaw; W.E.V.onEnd(() => { snd.hush(1, 0.5); drone.duck(1, 2); }); W.lamp.to = null; },
  };
}
export const leftWidget = (io, spec) => { shots = null; return nightOut(io, spec, night()); };

// ───────────────────────── back to bed ─────────────────────────
// The pages are over. It's the village that she knows, and her door's the only light in it.
export function leftBack(io, spec) {
  const B = blizzard({}); let put = false;
  return nightOut(io, { ...spec, have: [], need: 0 }, {
    label: 'a burnt village at night.', place: B.place,
    begin(W) { const { E } = W; const p = E.cur.ports.in; W.S.high = null; E.cur.walls = W.S.walls; E.rewall(); Object.assign(W.weather, { snow: 420, blow: [-0.2, 0, 0.1], fog: 0.036, haze: 0.15, wind: 0.05, dark: 0, high: 0, glim: 0.16 }); W.door.open(); W.D.k = 1; Object.assign(E.cam, { x: p.x, z: p.z + 0.6, yaw: Math.PI, pitch: 0 }); E.root.classList.add('k3-black', 'k3-now'); },
    step(W) { const { E } = W; if (put || E.cur.id !== 'out') return; put = true; Object.assign(E.cam, { x: -2.6, z: -12.5, yaw: 2.62, pitch: -0.05 }); W.S.last = null; W.go(); E.C.look = true; setTimeout(() => E.root.classList.remove('k3-black', 'k3-now'), 500); },
  });
}

// ───────────────────────── the picture ─────────────────────────
function again() { const V = open3d('A church window.'); if (!V) return; V.G.box = { w: 640, h: 400 }; const P = left(V.G); develop(V.G, P, { items: P.items, lights: P.lights, env: P.env }); V.close(); }
export async function pictureWidget(io, spec) {
  if (!shots && supported3d()) again(); if (!shots) return spec.fallback ? spec.fallback(io, spec) : null;
  const root = stage(io, 'photo'); const pic = photo(spec.fire ? shots.fire : shots.then, spec.fire ? 'A picture of a church on fire. Somebody’s halfway out of the window, holding up a lamp.' : PIC); root.append(h('div.kh-photo.big', pic.el));
  await pic.develop(spec.fire ? 0.3 : 0.62, 1, gentle() ? 2500 : spec.fire ? 6500 : 3500); if (!root.isConnected) return null;
  await io.waitAdvance('CONTINUE', true); clear(io.stage); return null;
}
export const churchShot = () => shots?.out || null;

// ───────────────────────── without WebGL ─────────────────────────
// Each page of it: what she sees, and what the button says.
const WORDS = [
  [['Your door opens, and there’s snow outside. It shuts behind you.', 'It’s the village, and it isn’t burned. The lamps are on in the houses, and there’s smoke coming out of the pipes. The only footprints are the ones that you’ve just made.', 'Eejee’s pulling at your sleeve. They’ve never done that before.'], 'GO WITH THEM'],
  [['The first door’s open, and you look in.', 'There’s soup on the table in six bowls, and it’s steaming. A spoon’s standing in one of them. One of the chairs has been pushed back further than the others.', 'There’s a row of hooks by the door with nothing on them.'], 'GO ON'],
  [['In the next one the radio’s lit up, and somebody’s cards are lying face down on the table in four hands.', 'There’s a bath on the floor of the house after that. The water’s still moving. Small wet footprints go from there to the step, and they stop at the step.', 'The hooks by the door are empty.'], 'GO ON'],
  [['A kettle’s boiling on a stove, and nobody’s taking it off.', 'Across from it there’s a sewing machine with half a sleeve in it. Its wheel’s still turning when you come in, and you watch it until it stops.', 'The handle of the pump’s on its way down. In the square a ball rolls up against a wall and stays there.'], 'GO INTO THE CHURCH'],
  [['The candles are burning. There are coats in here.', 'They’re on hooks along both of the walls, and over the backs of the pews, and over the rail in front. Some of them have got boots under them. The biggest one’s about the size that your father was. The smallest one’s for somebody who couldn’t walk yet.', 'You count them. You count them again from the other side, and it’s ninety-four both times.'], 'GO UP TO THE WINDOW'],
];
const page = (io) => { const root = stage(io, 'room'); const out = h('div.kh-say', { 'aria-live': 'polite' }); const row = h('div.actions'); root.append(out, row); return { root, say: (l) => { clear(out); out.append(...l.map((t) => h('p', t))); }, add: (el) => out.append(el), ask: (l) => new Promise((r) => { clear(row); row.append(...l.map((t, i) => btn(t, () => { clear(row); r(i); }, { cls: 'pixel' }))); }), rest: () => clear(row) }; };
export async function leftText(io) {
  const p = page(io); for (const [l, b] of WORDS) { p.say(l); await p.ask([b]); if (!p.root.isConnected) return null; }
  p.say(['There’s nothing out there but snow. They want a picture of it anyway.']); await p.ask(['TAKE A PICTURE']); const pic = picture('church'); p.say(['You wait for it to come up.']); p.add(h('div.kh-photo', pic.el)); await pic.develop(0, 0.62, 6000); if (!p.root.isConnected) return null;
  await p.ask(['PUT IT INSIDE YOUR SHIRT']); drone.duck(0, 1.6); let turned = false;
  for (const l of [['You can’t hear anything. You can’t hear the candles, and you can’t hear yourself breathing.', 'They’ve still got hold of your sleeve.'], ['Eejee’s gone around behind you.'], ['They want you to turn around.'], ['Turn around.']]) { p.say(l); await sleep(1400); if (await p.ask(['TURN AROUND', 'KEEP LOOKING AT THE WINDOW']) === 0) { turned = true; break; } if (!p.root.isConnected) return null; }
  if (turned) await flat(p); else { p.say(['They’re pulling you back.']); await sleep(1700); } drone.duck(1, 2); clear(io.stage); return { looks: 1, turned };
}
// The same two seconds, as a drawing.
async function flat(p) {
  if (gentle()) { p.say(['She’s behind you.']); await sleep(1600); return; }
  const frame = document.getElementById('frame') || document.body; const c = h('canvas.k3-hung'); c.width = PW * 4; c.height = PH * 4; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const her = () => { g.fillStyle = '#000'; g.fillRect(c.width * 0.86, c.height * 0.22, c.width, c.height); }; const box = h('div.left-over', { 'aria-hidden': 'true' }, c);
  g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, c.width, c.height); her(); frame.append(box); snd.ready('scream'); await sleep(SEEN * 1000); const fire = picture('burning'); fire.full(); g.drawImage(fire.el, 0, 0, c.width, c.height); her(); snd.scream('church'); await sleep((TORN - SEEN) * 1000);
  if (!still()) { snd.stuck(GONE - TORN + 0.05); const S = tear(c, 1); box.append(S.el); const t0 = performance.now(); await new Promise((r) => { const f = () => { const u = (performance.now() - t0) / 1000 / (GONE - TORN); if (u >= 1 || !box.isConnected) { r(); return; } S.at(u); requestAnimationFrame(f); }; f(); }); }
  box.replaceChildren(); snd.mute(true); await sleep(1300); snd.mute(false); box.remove();
}
export async function leftBackText(io) {
  const p = page(io); p.say(['Your door’s open, and the light’s on in there. The houses are burned down again.']); await p.ask(['GO IN']); p.say(['You shut it behind you. There’s some snow on the floor.']); await p.ask(['GO TO BED']); clear(io.stage); return null;
}
