// The last night, up to when it's decided (Agnes Khan; docs/khan/HORROR16.md §2). She keeps the light out of her room. It comes in at five places, and each one can be stopped with
// something that she has to go and get, and it comes loose again. Wherever the light's gotten to she can't stand. Three times somebody knocks, and she can't be sure which one of them's real.
//
//   keepWidget(io, spec)   → { open: id } | { floor: true } | { shut: true }, and { sent: [ids], log: [places] } with any of them. After the first two the page is left black (body.kd-black)
//   keepText(io, spec)     the same thing without 3D
//     spec: { room, given, other, look, weak, broke, soft, knocks: [{ id, real, feet, tired, steps, pace }] }   sent: who knocked and wasn't let in. log: 'door', 'window', 'tv', 'wardrobe',
//           'tap', 'wall', each time that one of them got away from her, in order
//
// The rules are in tide.js, and what she's holding it back with is in bundles.js. gl.js draws the light itself (env.white): there's no picture of it anywhere, it's where nothing's been drawn.
import { h, clear, btn, modalOpen, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { stage } from './nights.js';
import { mesh } from './places.js';
import { ROOMS, inRoom, way } from './rooms.js';
import { tide, NAMES, WEAK } from './tide.js';
import { bundles, hole } from './bundles.js';
import { gentle, wrap, clamp, ease, bearing, panOf, supported3d, open3d, coarse } from './view.js';

const BRIGHT = 1.45; // the picture's this much lighter tonight, so that white is white, with no dots in it, and everything else has that much less light
const DARK = [0.34, 0.2]; // how much light there is by itself, from the start to the last minute

// ───────────────────────── what's said ─────────────────────────
// When one comes loose and she can't see it. first: the first time. thing: what was in the way of it. bare: she only used her hands.
const LOOSE = {
  door: { bare: 'There’s light under the door again', thing: { default: 'It’s pushed @ away from the door' } },
  window: { first: 'There’s light at the window', bare: { dorm: 'The curtains have come open', kitchen: 'There’s light at the window again' }, thing: { default: '^’s come down off the window' } },
  tv: { first: 'The television’s on', bare: 'The television’s on again', thing: { default: '^’s come down off the television' } },
  wardrobe: { first: 'There’s light in the wardrobe', bare: 'The wardrobe’s come open', thing: { default: '^’s fallen down by the wardrobe', letters: 'The letters have come out of the wardrobe' } },
  tap: { first: 'The tap’s running', bare: 'The tap’s running again', thing: { default: '^’s come out of the sink', rosary: 'Your rosary’s come off the tap' } },
  wall: { first: 'There’s a hole in the wall over your bed, and light’s coming through it', bare: 'There’s light in the hole again', thing: { default: '^’s fallen down off the wall', letters: 'The letters have come out of the hole', photo: 'The photograph’s fallen down off the wall' } },
};
export function loose(L, room) { const q = LOOSE[L.id]; const n = L.thing && NAMES[L.thing].replace(/^an(other)? /, 'the '); if (!L.n && !L.thing && q.first) return q.first; if (!n) return typeof q.bare === 'string' ? q.bare : q.bare[room]; return (q.thing[L.thing] || q.thing.default).replace('@', n).replace('^', n[0].toUpperCase() + n.slice(1)).replace('letters’s', 'letters have'); }
// What would've held it, if she hadn't given it away. Each one's only said once.
const MISSED = { rosary: 'Your rosary would’ve held that. You gave it to us.', photo: 'There used to be a photograph over it. We’ve got it now.', drum: 'Your drum would’ve gone in front of that. It’s down here with us.' };
const WANT = { wardrobe: 'rosary', tap: 'rosary', wall: 'photo', tv: 'drum' };
// What they've got to say about it, and when, as a share of the night.
const SAYS = [[0.2, 'You can sit down if you’re tired. It doesn’t hurt.'], [0.44, 'We’ve been in here every night, you know. You slept through it.'], [0.66, 'It’s a very small room to make all this trouble over.'], [0.93, 'Come and stand with us. You’re so tired.']];
const HEARD = { tired: 'Somebody knocks twice, and it’s a while before she knocks again.', echo: 'There’s a knock every time you take a step.', even: 'Somebody knocks four times, and then four times again.', plain: 'Somebody’s knocking.' };
const ofKnock = (k) => HEARD[k.pace || (k.tired ? 'tired' : 'plain')];
const coming = (room) => (room === 'kitchen' ? 'Somebody’s walking through the church.' : 'Somebody’s coming up the hall.');
const going = (k) => (k.steps ? 'Whoever it is walks away.' : 'The knocking’s stopped.');
const CHOSE = (res) => (res.open ? 'You opened the door.' : res.floor ? 'There was nowhere left to stand.' : 'You didn’t open it.');
// In the corridor, up to the door or away from it.
function steps(up) { for (let i = 0; i < 6; i++) { const k = up ? i / 5 : 1 - i / 5; snd.play('floor', { v: 0.22 + 0.55 * k, at: i * 0.46 + (i % 2) * 0.04, pan: up ? 0.6 * (1 - k) : -0.6 * (1 - k), far: true, rate: i % 2 ? 0.94 : 1 }); } }
const night = (spec) => ({ room: spec.room === 'kitchen' ? 'kitchen' : 'dorm', given: spec.given || [], other: spec.other, weak: spec.weak, broke: spec.broke || 0, soft: gentle(), knocks: spec.knocks });
// The page stays black and nothing's playing. What's seen next isn't in here.
async function black(io, root, V) { root.classList.add('k3-black'); drone.cut(); await sleep(620); if (!root.isConnected) return false; document.body.classList.add('kd-black'); V?.close(); clear(io.stage); await sleep(700); return true; }

// ───────────────────────── in her room ─────────────────────────
export function keepWidget(io, spec) {
  const instead = () => (spec.fallback || keepText)(io, spec);
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('Your room at night. White light’s coming in, and wherever it’s gotten to there’s nothing to see.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const plan = night(spec); const { room } = plan; const kitchen = room === 'kitchen'; const P = ROOMS[room](G, { ...spec.look, given: plan.given, otherBed: spec.other || 'stripped', loose: true, tv: true, gap: true, clock: false });
    let over = false; let ending = null; const T = tide(plan, { on: (kind, ...a) => ON[kind]?.(...a) }); const B = bundles(G, P, T); B.sway = !calm; const by = T.by;
    const more = mesh(); hole(more, ...(kitchen ? [2.396, 1.35, -1.75] : [2.146, 1.62, -1.5]), -Math.PI / 2); P.items.push(...B.items, G.mesh(more)); if (!kitchen) for (const it of B.items.slice(-2)) it.keep = 0.45; // the curtains
    // Water, and what's outside when it's morning. They've got their own light.
    const lit = (make, o = {}) => { const m = mesh(); make(m); const it = G.mesh(m, { lone: true, on: false, cast: false, keep: true, ...o }); P.items.push(it); return it; };
    const water = kitchen ? lit((m) => m.box('white', -2.19, 0.885, 1.6, 0.013, 0.31, 0.013, { faces: 'nsew', sh: 4 })) : null;
    const pane = lit((m) => (kitchen ? m.box('white', 2.388, 1.55, -0.9, 0.86, 0.76, 0.002, { ry: -Math.PI / 2, faces: 's', sh: 3 }) : m.box('white', 0, 1.55, -2.684, 1.26, 1.1, 0.002, { faces: 's', sh: 3 })), { gain: 0 });
    Object.assign(P.tv.screen, { tint: [1, 1, 1], gain: 0.02 }); for (const it of P.leaves.items) it.keep = 0.95; for (const it of P.under.items) if (it !== P.under.strip) it.keep = true; for (const q of ['curtain0', 'curtain1']) if (P.loose[q]) P.loose[q].keep = 0.45; if (P.loose.photo) P.loose.photo.keep = true;

    const R = inRoom(io, root, V, P, { yaw: kitchen ? -2.5 : Math.PI + 0.35, pitch: 0.05, speed: plan.weak ? 1.3 : 1.5, keys: [['F', 'hold it down']] }); const { cam, S, C } = R; V.nerve = null; const dim = 1 / BRIGHT; G.fx.lift = BRIGHT;
    // One lamp for each place that it comes in at, right in front of it. The other one's only so that she can see her hands, and it's gone by the time that all five are on (gl.js has room for five).
    const lamps = T.leaks.map((L) => { const [x, y, z] = L.c; const [ox, oz] = [clamp(L.stand[0] - x, -0.45, 0.45), clamp(L.stand[1] - z, -0.45, 0.45)]; return { x: x + ox, y: Math.max(0.3, y), z: z + oz, i: 0, k: 0.42, r: 0.16, glow: 0, air: 0, bounce: 0.2, L }; });
    const fill = { x: 0, y: 1.9, z: 0, i: 0, k: 0.3, fill: true }; lamps.push(fill); const white = { at: new Float32Array(24), half: new Float32Array(24) }; Object.assign(R.scene, { lights: lamps, env: { ...P.env, amb: DARK[0] * dim, dusk: 1, fogK: 0.004, fogC: 0, fogS: 0, white } });

    // ── what she's holding down ──
    const keep = { f: false, r: false, on: null, k: 0, spent: false, knob: 0 }; const press = (id, on) => { if (id === 'f' && !on) { keep.on = null; keep.spent = false; keep.k = 0; } if (id === 'r' && !on) keep.knob = 0; keep[id] = on; };
    const big = (key, id) => { const fill = h('i', { 'aria-hidden': 'true' }); const text = h('span'); const el = h(`button.btn.pixel.last-b.${id}`, { type: 'button', 'data-dwell': 'no' }, fill, coarse() ? null : h('b', { 'aria-hidden': 'true' }, key), text); el.hidden = true; const up = () => press(id, false); el.addEventListener('pointerdown', (e) => { e.preventDefault(); press(id, true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, up); el.addEventListener('contextmenu', (e) => e.preventDefault()); return { el, set(label, k = 0) { el.hidden = !label; if (label && text.textContent !== label) text.textContent = label; fill.style.width = `${(clamp(k, 0, 1) * 100).toFixed(1)}%`; } }; };
    const doF = big('F', 'f'); const doR = big('R', 'r'); const pair = h('div.last-do', doR.el, doF.el); root.append(pair);
    const on = (t, n, f) => { t.addEventListener(n, f); V.onEnd(() => t.removeEventListener(n, f)); }; const typing = (e) => modalOpen() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select');
    on(document, 'keydown', (e) => { if (e.repeat || typing(e)) return; if (e.code === 'KeyF') press('f', true); if (e.code === 'KeyR') press('r', true); }); on(document, 'keyup', (e) => { if (e.code === 'KeyF') press('f', false); if (e.code === 'KeyR') press('r', false); }); on(window, 'blur', () => { press('f', false); press('r', false); });
    on(document, 'mousedown', (e) => { if (!e.button && document.pointerLockElement === V.cv) press('f', true); }); on(document, 'mouseup', (e) => { if (!e.button) press('f', false); });

    // ── what it sounds like ──
    snd.ready('knock', 'floor', 'bare', 'slide', 'curtain', 'tapoff', 'lean', 'handle', 'creak', 'inside', 'hum', 'thump', 'press', 'switch'); const beds = { warm: snd.loop('hum', { v: 0.0001, rate: 0.5 }), air: snd.loop('inside', { v: 0.05, rate: 0.55 }) }; if (kitchen) beds.tap = snd.loop('tap', { v: 0.0001 }); V.onEnd(() => { for (const k in beds) beds[k].stop(0.5); }); drone.duck(0.5, 3);
    const pan = (L) => panOf(bearing(cam, L.c[0], L.c[2])); const FREED = { door: ['slide', 0.4, 0.8], window: ['curtain', 0.45, 0.9], tv: ['switch', 0.4, 0.8], wardrobe: ['creak', 0.4, 1.1], tap: ['drip', 0.6, 1], wall: ['press', 0.5, 0.7] }; const FIXED = { door: ['slide', 0.6, 1], window: ['curtain', 0.6, 1.05], tv: ['switch', 0.6, 1], wardrobe: ['lean', 0.4, 1.2], tap: ['tapoff', 0.7, 1], wall: ['press', 0.7, 0.9] }; const noise = ([n, v, rate], L) => snd.play(n, { v, rate, pan: pan(L) });
    const missed = new Set(); let said = 0; const later = (l, o) => { S.say(l, o); };
    const ON = {
      open(L) { noise(FREED[L.id], L); if (T.last || (L.id === 'door' && !L.n)) return; if (Math.abs(bearing(cam, L.c[0], L.c[2])) > 0.72 && !(T.knock && S.quiet < 2600)) later(`${loose(L, room)}, ${way(cam, L.c[0], L.c[2])}.`, { ms: 3800 }); },
      shut(L, w) { L.shutAt = T.t; noise(FIXED[L.id], L); const q = WANT[L.id]; if (!w && q && plan.given.includes(q) && !missed.has(q) && !T.knock && !T.last) { missed.add(q); later(MISSED[q], { ms: 5200, cls: 'whisper' }); } },
      come(k) { if (k.steps) { steps(true); later(coming(room), { ms: 3400 }); } }, here(k) { k.next = 0; k.count = 0; }, go(k) { if (k.steps) steps(false); later(going(k), { ms: 3600 }); },
      last() { for (const L of T.leaks) L.wasOpen = L.open; }, end: (res) => finish(res),
    };
    // Four at a time, and always the same · whenever she takes a step · the way that somebody does who's been on her feet for too long · the way that anybody does.
    const knocking = (k, dt) => {
      const d = Math.hypot(cam.x, cam.z - 2.5); const v = clamp(1.05 - d * 0.1, 0.45, 1); const at = { pan: panOf(bearing(cam, 0, 2.5)) }; k.next -= dt; const say = () => { if (!k.count++) later(ofKnock(k), { ms: 5200 }); };
      if (k.pace === 'echo') { if (k.feetAt == null) k.feetAt = R.walk.n; if (R.walk.n !== k.feetAt) { k.feetAt = R.walk.n; snd.knock(1, { ...at, v }); say(); k.next = 9; } else if (k.next <= 0) { snd.knock(1, { ...at, v }); k.next = 9; } return; }
      if (k.next > 0) return; say(); if (k.pace === 'even') { for (let i = 0; i < 4; i++) snd.knock(1, { ...at, v, at: i * 0.5 }); k.next = 4; } else if (k.tired) { snd.knock(1, { ...at, v: v * 0.8, rate: 0.95 }); snd.knock(1, { ...at, v: v * 0.62, rate: 0.93, at: 0.62 + 0.3 * Math.random() }); k.next = 5 + 3.4 * Math.random(); if (k.count > 1 && k.count % 2) snd.play('lean', { v: 0.28, rate: 0.9, ...at }); } else { snd.knock(3, { ...at, v }); k.next = 4.4 + 1.9 * Math.random(); } k.count += 1;
    };

    // ── what's in front of her ──
    const angle = (x, y, z) => { const d = Math.hypot(x - cam.x, z - cam.z); return [Math.abs(bearing(cam, x, z)), Math.abs(Math.atan2(y - cam.y, Math.max(0.35, d)) - cam.pitch), d]; };
    const choose = () => {
      let best = null; const k = T.knock?.state === 'here'; const see = (o, a, b, plus) => { const s = a + b * 0.45 + plus; if (!best || s < best.s) best = { ...o, s }; };
      for (const L of T.leaks) { if (!(T.can(L) || (k && L.id === 'door')) || !T.near(L, cam.x, cam.z)) continue; const [a, b] = angle(...L.aim); if (a < 0.95) see({ L }, a, b, 0); }
      // Not the thing that she's only just put there, and none of them once it's coming in everywhere.
      for (const q of Object.values(T.things)) { if (q.at === 'hand' || q.at === 'wrist') continue; const L = by[q.at]; if (L && (L.open || T.last || T.t - (L.shutAt || 0) < 3)) continue; const p = L ? L.aim : q.pos; const [a, b, d] = angle(...p); if (d > (L ? 1.3 : 1.45) || a > (L ? 0.4 : 0.7) || b > 0.8) continue; see({ q }, a, b, L ? 0.7 : T.hand ? 0.3 : 0.12); }
      return best;
    };
    const label = (o) => (o.L ? (o.L.id === 'door' && T.knock?.state === 'here' ? 'HOLD THE DOOR SHUT' : T.label(o.L)) : `TAKE ${NAMES[o.q.id].toUpperCase()}`);
    const hands = (dt) => {
      if (!R.up || over) { doF.set(null); doR.set(null); return; }
      if (!keep.f) keep.on = null; if (!keep.on && !keep.spent) { const o = choose(); if (keep.f && o) { keep.on = o; keep.k = 0; if (o.L) snd.play('press', { v: 0.25, rate: 0.7 }); } keep.show = o; }
      const o = keep.on; if (o?.q) { keep.k += dt / (0.55 * (plan.weak ? WEAK : 1)); if (keep.k >= 1) { const was = T.hand; if (T.take(o.q.id, cam.x + Math.sin(cam.yaw) * 0.3, cam.z - Math.cos(cam.yaw) * 0.3)) { if (was) B.dropped(was); snd.play('slide', { v: 0.35, rate: 1.35 }); } keep.spent = true; keep.on = null; keep.show = null; } }
      if (o?.L) {
        const { L } = o; const k = T.knock?.state === 'here' && L.id === 'door'; let done = false;
        if (k) { const was = L.open; T.shut(dt); keep.k = T.knock ? T.knock.held / 4.6 : 1; keep.lean = (keep.lean || 0) - dt; if (keep.lean <= 0) { keep.lean = 1.7; snd.play('lean', { v: 0.5, pan: pan(L) }); } done = !T.knock || (!was && false); } else { done = T.push(L.id, dt); keep.k = clamp(1 - (L.r - L.b) / Math.max(0.12, L.peak - L.b), 0, 1) * 0.72 + clamp(L.set / (0.75 * (plan.weak ? WEAK : 1)), 0, 1) * 0.28; if (!done && !T.can(L)) done = true; }
        if (done) { keep.spent = true; keep.on = null; keep.show = null; }
      }
      const s = keep.on || keep.show; doF.set(s ? label(s) : null, keep.on ? keep.k : 0); C.slow = keep.on || (keep.r && !doR.el.hidden) ? 0 : 1;
      const at = T.knock?.state === 'here' && T.near(by.door, cam.x, cam.z) && Math.abs(bearing(cam, 0, 2.5)) < 1.05; if (!at) keep.knob = 0; else if (keep.r) { if (!keep.knob) snd.play('handle', { v: 0.6 }); keep.knob += dt / 1.4; } doR.set(at ? 'OPEN IT' : null, keep.knob); if (at && keep.knob >= 1) T.open();
    };

    // ── how it ends ──
    const finish = async (res) => {
      if (over) return; over = true; doF.set(null); doR.set(null); pair.remove(); R.keys.remove(); C.walk = false; C.slow = 1; press('f', false); press('r', false); if (!(res.shut)) { C.look = false; C.release(); R.side.remove(); C.pad.remove(); } io.record({ s: 'chosen', t: CHOSE(res) }); ending = { res, t: 0, from: { yaw: cam.yaw, pitch: cam.pitch, x: cam.x, z: cam.z } }; S.clear();
      if (res.open) { for (const k in beds) beds[k].stop(1.2); snd.play('open', { v: 0.6 }); snd.play('creak', { v: 0.6, at: 0.5 }); await sleep(2300); } else if (res.floor) { beds.air.stop(1.5); beds.tap?.stop(0.8); await sleep(4700); for (const k in beds) beds[k].stop(1); await sleep(1200); } else await sleep(11500);
      if (!root.isConnected) return; if (res.shut) { R.over = false; R.end(() => resolve(res), 900); return; } R.over = true; if (await black(io, root, V)) resolve(res);
    };
    // The door only opens as far as her hand, and it's white behind it whoever's there. She's on the side of the handle, or she wouldn't see past the edge of it.
    const after = (dt) => {
      const e = ending; e.t += dt; const { t } = e;
      if (e.res.open) { const u = calm ? 1 : ease(t / 0.9); cam.yaw = wrap(e.from.yaw + wrap(Math.PI - 0.2 - e.from.yaw) * u); cam.pitch = e.from.pitch * (1 - u); cam.x = e.from.x + (-0.62 - e.from.x) * u; cam.z = e.from.z + (1.6 - e.from.z) * u; P.under.who.show(0); const k = ease((t - 0.7) / 1.7) * 0.13; if (k > 0) { P.leaves.open(k, true); P.leaves.items[3].gain = 3; } }
      if (e.res.floor) { for (const L of T.leaks) L.r += dt * (0.12 + t * 0.2); for (const it of P.items) if (it.keep === true) it.keep = 0.4; }
      if (e.res.shut) {
        // It's gone, and what was over the window comes down by itself. It's only gray out there.
        const w = by.window; if (t > 2.6 && !e.fell) { e.fell = true; w.open = true; w.pushed = 0; if (w.thing || !kitchen) snd.play('curtain', { v: 0.4, rate: 0.8, pan: pan(w) }); } if (!calm && t > 2 && t < 6 && !C.f && !C.s && !C.turn) cam.yaw = wrap(cam.yaw + clamp(bearing(cam, w.aim[0], w.aim[2]), -1.1, 1.1) * dt * 1.3 * ease((t - 2) / 0.8)); if (calm && t > 2.6 && !e.told) { e.told = true; later(`It’s getting light at the window, ${way(cam, w.c[0], w.c[2])}.`); }
        const d = ease((t - 2.4) / 7); for (const L of T.leaks) L.r = Math.max(0, L.r - dt * (0.1 + L.r * 0.55)); pane.on = d > 0; pane.gain = 0.34 * d; e.day = d; if (water) water.on = false; }
    };

    // ── one frame ──
    let drawn = 0; const late = { x: 0, y: 0, yaw: 0, pitch: 0 }; let feet = 0; let beat = 0; let told = 0;
    const show = (dt, now) => {
      const u = clamp(T.t / T.LAST, 0, 1); const lost = ending?.res.floor ? ease(ending.t / 4) : 0; white.half.set([calm ? 0 : (now / 1000) % 3000, 1.1 * lost, lost, ending?.res.floor ? ease((ending.t - 4.5) / 1.3) : 0], 20);
      T.leaks.forEach((L, i) => { const q = ease(Math.min(1, L.r / 0.16)); white.at.set([...L.c, L.r > 0.004 ? L.r : 0], i * 4); white.half.set([...L.h.map((v) => v * (L.id === 'door' ? 1 : q)), Math.abs(L.c[0]) > 1.5 ? 1 : 0], i * 4); const day = ending?.day || 0; const l = lamps[i]; l.i = (L.r > 0.004 ? 0.12 + 0.95 * Math.min(1.5, L.r) + (L.id === 'door' ? 0.15 : 0) : 0) * dim * 1.5 + (L.id === 'window' ? 2.6 * day * dim : 0); }); fill.i = Math.max(0, 0.34 - 0.3 * T.leaks.reduce((a, L, i) => a + lamps[i].i, 0));
      R.scene.env.amb = (DARK[0] + (DARK[1] - DARK[0]) * u + 0.05 * (ending?.day || 0)) * dim; P.under.strip.gain = by.door.r > 0.01 || by.door.b > 0 ? 1.4 : 0.3; P.under.strip.on = !(ending?.res.open && ending.t > 0.7);
      if (water) water.on = by.tap.on && by.tap.open && !ending?.day;
      const w = by.window; const shut = !kitchen && w.on && !w.open && !w.thing ? 1 : w.on && w.open && w.pushed > 0 && !T.with(w) ? clamp(1 - (w.r - w.b) / Math.max(0.05, w.peak - w.b), 0, 1) * 0.94 : 0; drawn += clamp(shut - drawn, -dt * 2.6, dt * 1.7); B.curtains(clamp(drawn, 0, 1));
      const k = T.knock; const want = k?.state === 'here' && k.feet && !over ? 1 : 0; feet = clamp(feet + Math.sign(want - feet) * dt / 1.7, 0, 1); if (feet > 0 && k?.feet) { const s = k.t; const shift = Math.sin(s * 0.9) + 0.6 * Math.sin(s * 0.37 + 1); P.under.who.at(0.03 + 0.035 * (calm ? 0 : clamp(shift * 1.6, -1, 1)), 0.072 + 0.008 * Math.sin(s * 0.6)); } P.under.who.show(ease(feet) * 0.96);
      const eye = V.body ? V.body.pose() : cam; const [dy, dp] = [wrap(cam.yaw - late.yaw), cam.pitch - late.pitch]; late.yaw = cam.yaw; late.pitch = cam.pitch; const f = 1 - Math.exp(-dt * 7); late.x = clamp(late.x - (Math.abs(dy) < 0.5 ? dy : 0) * 0.16, -0.07, 0.07) * (1 - f); late.y = clamp(late.y - dp * 0.12, -0.05, 0.05) * (1 - f); B.step(dt, over && ending.res.open ? null : eye, V.body?.off, late);
      const near = clamp(1 - T.edge(cam.x, cam.z) / 1.4, 0, 1); const inn = clamp(T.inside * 1.6, 0, 1); beds.warm.set({ v: over ? (ending.res.floor ? 0.6 : 0.02) : 0.02 + 0.16 * near * near + 0.34 * inn }); beds.air.set({ v: 0.05 * (1 - inn) + 0.1 * u * (1 - inn) }); beds.tap?.set({ v: water?.on ? 0.5 * (1 - 0.8 * inn) : 0.0001, pan: pan(by.tap) });
      G.frame(R.scene, now);
    };
    V.loop((dt, now) => {
      if (plan.weak && !calm) cam.roll = Math.sin(now / 1700) * 0.035 + Math.sin(now / 730) * 0.01;
      if (over) { if (ending.res.shut) R.step(dt, now); after(dt); show(dt, now); return; }
      R.step(dt, now); if (!R.up) { show(dt, now); return; }
      if (!told) { told = 1; later(`There’s light coming in under the door. Get the blanket off your ${kitchen ? 'bench' : 'bed'} and put it down there. ${coarse() ? 'Keep your finger on the button' : 'Hold F'} until it’s done.`, { ms: 9500 }); }
      hands(dt); if (over) { show(dt, now); return; } T.step(dt, cam); if (over) { show(dt, now); return; }
      const k = T.knock; if (k?.state === 'here') knocking(k, dt);
      // It's warm in there, and it'd like her to stay.
      if (T.inside > 0.15 && !calm && !plan.soft) { const L = T.source(cam.x, cam.z); if (L) { const [x, z] = [L.stand[0] - cam.x, L.stand[1] - cam.z]; const d = Math.hypot(x, z); if (d > 0.3) { cam.x += x / d * 0.2 * dt; cam.z += z / d * 0.2 * dt; } } }
      if (said < SAYS.length && T.t > SAYS[said][0] * T.LEN && S.quiet > 4200 && !k) { if (!(plan.soft && said === 3)) later(SAYS[said][1], { ms: 5600, cls: 'whisper' }); said += 1; }
      if (T.free < 0.4 || T.last) { beat -= dt; if (beat <= 0) { beat = 0.86 + T.free * 0.9; drone.thump(0.3 + 0.3 * (1 - T.free)); } }
      show(dt, now);
    });
    V.lost = () => { if (!over) { over = true; T.stop(); resolve(instead()); } else if (ending && !ending.res.shut) { /* the rest of it still happens (finish) */ } };
    G.warm(R.scene); B.step(0, cam, null);
    if (window.WFS?.test) window.WFS.walk = { keep: true, cam, P, C, V, G, B, R, T, scene: R.scene, getUp: R.getUp, press, choose, lamps, get over() { return over; }, get ending() { return ending; } };
  });
}

// ───────────────────────── in words ─────────────────────────
// Her room from above, and what she could do next. Nothing happens until she's picked something, and then it takes as long as it takes, and the light goes on in the meantime.
const SHORT = 176; // it's a shorter night, since nobody has to find her way around in it
const SECS = 5.5; // how much faster it's shown than it goes
export function keepText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'last-text'); const plan = { ...night(spec), secs: SHORT, pace: 1.8 }; const { room } = plan; const calm = still(); let over = false; let res = null; let run = null; let raf = 0; let last = performance.now(); let feetAt = 0; const lines = [];
    const T = tide(plan, { on: (kind, ...a) => ON[kind]?.(...a) }); const by = T.by; const me = { x: T.plan.bed[0], z: T.plan.bed[1] }; const missed = new Set(); let said = 0; const speed = plan.weak ? 1.4 : 1.6;
    const say = (t) => { if (lines[lines.length - 1] === t) return; lines.push(t); clear(log); log.append(...lines.slice(-4).map((x, i, l) => h(i === l.length - 1 ? 'p.new' : 'p', x))); };
    const ON = {
      open(L) { if (T.last) return; say(L.id === 'door' && !L.n ? 'There’s light coming in under your door.' : `${loose(L, room)}.`); }, shut(L, w) { const q = WANT[L.id]; if (!w && q && plan.given.includes(q) && !missed.has(q)) { missed.add(q); say(MISSED[q]); } },
      come(k) { if (k.steps) say(coming(room)); }, here(k) { say(k.pace === 'echo' ? 'There’s a knock, and then there’s another one when you take a step. When you stand still it stops.' : ofKnock(k)); snd.knock(k.pace === 'even' ? 4 : k.tired ? 2 : 3, { v: 0.7 }); if (k.feet) say('Somebody’s feet are in the light under the door. She moves them a little.'); run && (run.stop = true); }, go(k) { say(going(k)); }, last() { say('It’s coming in everywhere, and nothing holds it for long now.'); }, end(q) { over = true; res = q; },
    };
    const map = h('canvas.last-map', { role: 'img' }); const log = h('div.last-log', { 'aria-live': 'polite' }); const list = h('div.last-list'); const foot = h('div.kh-ends'); root.append(h('div.last-top', map, log), list, foot);
    // ── from above ──
    const [W, Z0, Z1] = T.plan.size; const PX = 26; const g = map.getContext('2d'); const mw = map.width = Math.round(W * 2 * PX) + 8; const mh = map.height = Math.round((Z1 - Z0) * PX) + 8; const at = (x, z) => [(x + W) * PX + 4, (z - Z0) * PX + 4];
    const paint = () => {
      g.fillStyle = '#000'; g.fillRect(0, 0, mw, mh); const D = g.getImageData(4, 4, mw - 8, mh - 8);
      for (let j = 0; j < D.height; j++) for (let i = 0; i < D.width; i++) { const e = T.edge(i / PX - W, j / PX + Z0); const v = e < 0 ? 255 : (i + j) % 2 && e < 0.12 ? 150 : 0; const o = (j * D.width + i) * 4; D.data[o] = D.data[o + 1] = D.data[o + 2] = v; } g.putImageData(D, 4, 4);
      g.strokeStyle = '#8a8a8a'; g.lineWidth = 1; for (const [x, z, w, d] of T.plan.full) { const [a, b] = at(x - w, z - d); g.strokeRect(Math.round(a) + 0.5, Math.round(b) + 0.5, Math.round(w * 2 * PX), Math.round(d * 2 * PX)); } g.strokeStyle = '#d8d8d8'; g.strokeRect(3.5, 3.5, mw - 7, mh - 7);
      const [x, y] = at(me.x, me.z); g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); map.setAttribute('aria-label', `Your room from above. ${T.free > 0.85 ? 'Nearly all of the floor’s dark.' : T.free > 0.6 ? 'More than half of the floor’s still dark.' : T.free > 0.3 ? 'Less than half of the floor’s still dark.' : 'There’s hardly any dark floor left.'}`);
    };
    // ── what she does ── job: { to: [x, z], then() → true once that's done }, one after the other
    const go = (label, jobs) => { if (run || over) return; run = { label, jobs, t: 0 }; draw(); was = true; }; // it could be over again before the next frame
    const walk = (x, z, dt) => { const d = Math.hypot(x - me.x, z - me.z); if (d < 0.05) return true; const s = Math.min(d, speed * dt); const [nx, nz] = [me.x + (x - me.x) / d * s, me.z + (z - me.z) / d * s]; if (T.edge(nx, nz) < 0.05 && T.edge(nx, nz) < T.edge(me.x, me.z)) return true; me.x = nx; me.z = nz; feetAt += s; return false; };
    // The light's come as far as she is, and she goes backward.
    const back = (dt) => { if (T.edge(me.x, me.z) > 0.1) return; let best = null; let e0 = T.edge(me.x, me.z); const [x0, x1, z0, z1] = T.plan.bounds; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const [x, z] = [me.x + Math.cos(a) * 0.3, me.z + Math.sin(a) * 0.3]; if (x < x0 || x > x1 || z < z0 || z > z1) continue; const e = T.edge(x, z); if (e > e0) { e0 = e; best = [x, z]; } } if (best) { const k = speed * dt / 0.3; me.x += (best[0] - me.x) * k; me.z += (best[1] - me.z) * k; } };
    const fix = (L, w) => { const jobs = []; const q = w && T.things[w]; if (q && w !== 'rosary' && q.at !== 'hand' && q.at !== L.id) { const p = q.pos || by[q.at]?.aim; jobs.push({ to: [p[0], p[2]], near: 1.2, then: (dt, j) => { j.k = (j.k || 0) + dt; if (j.k < 0.6) return false; T.take(w, me.x, me.z); return true; } }); } jobs.push({ to: L.stand, L, then: (dt, j) => { j.k = (j.k || 0) + dt; if (!w && T.hand && L.fit[T.hand]) T.drop(me.x, me.z); if (L.id === 'door' && T.knock?.state === 'here') { T.shut(dt); return !T.knock || !L.open; } return T.push(L.id, dt) || !T.can(L) || j.k > 9; } }); return jobs; };
    const step = (dt) => {
      T.step(dt, me); if (over) return; back(dt); if (!run) return; run.t += dt; const j = run.jobs[0]; if (!j || run.stop && !j.k || run.t > 16) { run = null; return; }
      const near = j.L ? T.near(j.L, me.x, me.z) : Math.hypot(j.to[0] - me.x, j.to[1] - me.z) < (j.near || 0.2); if (!near && !j.on) { if (walk(...j.to, dt) && !(j.L ? T.near(j.L, me.x, me.z) : Math.hypot(j.to[0] - me.x, j.to[1] - me.z) < (j.near || 0.2) + 0.5)) { say('You can’t get to it. The light’s in the way.'); run = null; } return; }
      j.on = true; if (j.then(dt, j)) { run.jobs.shift(); if (!run.jobs.length) run = null; }
    };
    const tell = (L) => (!L.on ? null : L.open ? (L.r > 1 ? 'The light’s a long way into the room.' : L.r > 0.4 ? 'Light’s coming in.' : 'It’s starting to come in.') : L.thing ? `${NAMES[L.thing][0].toUpperCase()}${NAMES[L.thing].slice(1)}${L.thing === 'letters' ? ' are' : '’s'} in the way.` : 'It’s dark.');
    const draw = () => {
      if (over) return; clear(list); clear(foot); const k = T.knock?.state === 'here' ? T.knock : null; const off = !!run;
      for (const L of T.leaks) {
        const t = tell(L); if (!t) continue; const row = h(`div.last-row${L.open ? '.open' : ''}`, h('div.last-name', h('b', L.name[0].toUpperCase() + L.name.slice(1)), h('span', t))); const acts = h('div.last-acts');
        if (L.id === 'door' && k) { acts.append(btn('OPEN IT', () => { if (!run) go('OPEN IT', [{ to: L.stand, L, then: () => { T.open(); return true; } }]); }, { cls: 'pixel on', disabled: off }), btn('HOLD THE DOOR SHUT', () => go('', fix(L, null)), { cls: 'pixel', disabled: off })); }
        else if (L.open) { const own = Object.keys(L.fit).filter((id) => { const q = T.things[id]; return q && (q.at === L.id || q.at === 'home' || q.at === 'floor' || q.at === 'hand' || q.at === 'wrist'); }); const names = new Set(); for (const id of own) { const text = L.thing === id ? L.back : L.fit[id][1]; if (names.has(text)) continue; names.add(text); acts.append(btn(text, () => go(text, fix(L, id)), { cls: 'pixel', disabled: off })); } acts.append(btn(L.bare[1], () => go(L.bare[1], fix(L, null)), { cls: 'pixel', disabled: off })); }
        row.append(acts); list.append(row);
      }
      foot.append(btn('WAIT', () => go('WAIT', [{ to: [me.x, me.z], then: (dt, j) => { j.k = (j.k || 0) + dt; return j.k > 4; } }]), { cls: 'pixel', disabled: off })); foot.append(h('span.dim', off ? '…' : 'Everything that you do takes time.'));
    };
    const end = async () => { io.record({ s: 'chosen', t: CHOSE(res) }); clear(list); clear(foot); if (res.open) { snd.play('open', { v: 0.6 }); snd.play('creak', { v: 0.6, at: 0.5 }); await sleep(1900); } else if (res.floor) { say('There’s no floor left to stand on.'); await sleep(2600); } else { say('It’s getting light outside, and it’s only morning.'); await sleep(3600); } if (!root.isConnected) return; if (res.shut) { clear(io.stage); resolve(res); } else if (await black(io, root, null)) resolve(res); };
    let was = false; const loop = (now) => {
      if (!root.isConnected) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; if (document.hidden || modalOpen()) { raf = requestAnimationFrame(loop); return; }
      if (run) { for (let left = dt * SECS * (calm ? 1.6 : 1); left > 0 && run && !over; left -= 0.05) step(0.05); paint(); if (said < SAYS.length && T.t > SAYS[said][0] * T.LEN && !T.knock) { if (!(plan.soft && said === 3)) say(SAYS[said][1]); said += 1; } if (over) { paint(); end(); return; } }
      if (was !== !!run) { was = !!run; draw(); } raf = requestAnimationFrame(loop);
    };
    for (let i = 0; i < 50 && !by.door.open; i++) T.step(0.1, me); paint(); draw(); raf = requestAnimationFrame(loop); snd.ready('knock', 'open', 'creak');
    if (window.WFS?.test) window.WFS.walk = { keep: true, text: true, T, me, go, fix, get run() { return run; }, get over() { return over; } };
  });
}
