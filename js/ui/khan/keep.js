// The last night, up to when it's decided (Agnes Khan; docs/khan/HORROR16.md §2, HORROR17.md §3). She keeps the light out of her room. It comes in at five places, and each one can be stopped with
// something that she has to go and get, and it comes loose again. Wherever the light's gotten to she can't stand. It stops three times, because somebody's knocking, and she can write to whoever it is under
// the door (notes.js). Anybody real keeps all four of the rules off the tapes, and the others don't, so she can always be sure if she asks. What to do next is at the top of the screen the entire night.
//
//   keepWidget(io, spec)   → { open: id } | { floor: true } | { shut: true }, and { sent: [ids], log: [places] } with any of them. After the first two the page is left black (body.kd-black)
//   keepText(io, spec)     the same thing without 3D
//     spec: { room, given, other, look, weak, broke, soft, knocks: [visitor] }   knocks: horror/ask.js. sent: who knocked and wasn't let in. log: 'door', 'window', 'tv', 'wardrobe',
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
import { notesPanel, sheet } from './notes.js';
import { mat4 } from './gl.js';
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
const SAYS = {
  all: [[0.2, 'You can sit down if you’re tired. It doesn’t hurt.'], [0.44, 'We’ve been in here every night, you know. You slept through it.'], [0.66, 'It’s a very small room to make all this trouble over.'], [0.93, 'Come and stand with us. You’re so tired.']],
  darley: [[0.2, 'You can sit down if you’re tired! It doesn’t hurt.'], [0.44, 'We’ve been in here every night, little lamb. You slept through it.'], [0.66, 'It’s such a small room! I don’t know why you’re making all this trouble over it.'], [0.93, 'Come and stand with us. It’s nearly over, and you’ve been so much fun.']],
  godolphin: [[0.2, 'You can sit down if you’re tired, dear. It doesn’t hurt.'], [0.44, 'We’ve been in here every night, dear. I used to pull your blanket up.'], [0.66, 'It’s only a room. You don’t need it any more.'], [0.93, 'Come and stand with us, dear. You’re so tired.']],
  byerley: [[0.2, 'You’ve been on your feet for a long time, greenhorn. You’re allowed to sit down.'], [0.44, 'We’ve been in here every night. You didn’t wake up once.'], [0.66, 'I’ve held worse rooms than this one, and I gave all of them up in the end.'], [0.93, 'That’s enough now. Come and stand with us.']],
};
// Whose run it is (deal.js): she's the one who's talking, and it's in her color.
const saying = (spec) => [SAYS[spec.by] || SAYS.all, spec.by ? `whisper.by-${spec.by}` : 'whisper'];
const coming = (room) => (room === 'kitchen' ? 'Somebody’s walking through the church.' : 'Somebody’s coming up the hall.');
const CHOSE = (res) => (res.open ? 'You opened the door.' : res.floor ? 'There was nowhere left to stand.' : 'You didn’t open it.');
const HOLD = () => (coarse() ? 'keep your finger on the button' : 'hold F');
// What she's got to do now. where(x, z): which way that is, or nothing if there's no telling (without 3D).
export function todo(T, room, where = () => '') {
  const { by } = T; const to = (L) => { const w = where(L.c[0], L.c[2]); return w ? `, ${w}` : ''; }; const hold = HOLD();
  if (T.phase === 'come') return 'Somebody’s coming to your door.'; if (T.phase === 'here') return `Somebody’s at the door${to(by.door)}. Go over there and write to her.`; if (T.phase === 'rest') return 'She’s gone. You’ve got a moment before the light comes back.';
  if (T.inside > 0.4) return 'You’re standing in the light. Get out of it!';
  // The first one's step by step.
  if (!by.door.n) { const b = T.things.blanket; if (T.hand && by.door.fit[T.hand]) return `Take ${NAMES[T.hand]} to the door${to(by.door)}, and ${hold} until the light’s gone.`; const w = where(b.pos[0], b.pos[2]); return `There’s light coming in under the door. Get the blanket off your ${room === 'kitchen' ? 'bench' : 'bed'}${w ? `, ${w}` : ''}. Go to it and ${hold}.`; }
  const open = T.leaks.filter((L) => L.on && L.open).sort((a, b) => b.r - a.r); const first = T.last ? 'It’s nearly morning. ' : ''; if (!open.length) return `${first}It’s dark everywhere. Keep looking around.`;
  const [a, b] = open; return `${first}${loose(a, room)}${to(a)}. Go there and ${hold}.${b ? ` Then it’s ${b.name}${to(b)}.` : ''}`;
}
// In the corridor, up to the door or away from it.
export function steps(up) { for (let i = 0; i < 6; i++) { const k = up ? i / 5 : 1 - i / 5; snd.play('floor', { v: 0.22 + 0.55 * k, at: i * 0.46 + (i % 2) * 0.04, pan: up ? 0.6 * (1 - k) : -0.6 * (1 - k), far: true, rate: i % 2 ? 0.94 : 1 }); } }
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

    const R = inRoom(io, root, V, P, { yaw: kitchen ? -2.5 : Math.PI + 0.35, pitch: 0.05, speed: plan.weak ? 1.3 : 1.5, keys: [['F', 'hold it down to do something']] }); const { cam, S, C } = R; V.nerve = null; const dim = 1 / BRIGHT; G.fx.lift = BRIGHT;
    // One lamp for each place that it comes in at, right in front of it. The other one's only so that she can see her hands, and it's gone by the time that all five are on (gl.js has room for five).
    const lamps = T.leaks.map((L) => { const [x, y, z] = L.c; const [ox, oz] = [clamp(L.stand[0] - x, -0.45, 0.45), clamp(L.stand[1] - z, -0.45, 0.45)]; return { x: x + ox, y: Math.max(0.3, y), z: z + oz, i: 0, k: 0.42, r: 0.16, glow: 0, air: 0, bounce: 0.2, L }; });
    const fill = { x: 0, y: 1.9, z: 0, i: 0, k: 0.3, fill: true }; lamps.push(fill); const white = { at: new Float32Array(24), half: new Float32Array(24) }; Object.assign(R.scene, { lights: lamps, env: { ...P.env, amb: DARK[0] * dim, dusk: 1, fogK: 0.004, fogC: 0, fogS: 0, white } });

    // ── what she's holding down ──
    const keep = { f: false, on: null, k: 0, spent: false }; const press = (id, on) => { if (!on) { keep.on = null; keep.spent = false; keep.k = 0; } keep[id] = on; };
    const big = (key, id) => { const fill = h('i', { 'aria-hidden': 'true' }); const text = h('span'); const el = h(`button.btn.pixel.last-b.${id}`, { type: 'button', 'data-dwell': 'no' }, fill, coarse() ? null : h('b', { 'aria-hidden': 'true' }, key), text); el.hidden = true; const up = () => press(id, false); el.addEventListener('pointerdown', (e) => { e.preventDefault(); press(id, true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, up); el.addEventListener('contextmenu', (e) => e.preventDefault()); return { el, set(label, k = 0) { el.hidden = !label; if (label && text.textContent !== label) text.textContent = label; fill.style.width = `${(clamp(k, 0, 1) * 100).toFixed(1)}%`; } }; };
    const doF = big('F', 'f'); const pair = h('div.last-do', doF.el); const how = h('div.last-how', { 'aria-live': 'polite' }); const panel = h('div.k3-talk'); root.append(pair, how, panel);
    const on = (t, n, f) => { t.addEventListener(n, f); V.onEnd(() => t.removeEventListener(n, f)); }; const typing = (e) => modalOpen() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select');
    on(document, 'keydown', (e) => { if (e.repeat || typing(e)) return; if (e.code === 'KeyF') press('f', true); }); on(document, 'keyup', (e) => { if (e.code === 'KeyF') press('f', false); }); on(window, 'blur', () => press('f', false));
    on(document, 'mousedown', (e) => { if (!e.button && document.pointerLockElement === V.cv) press('f', true); }); on(document, 'mouseup', (e) => { if (!e.button) press('f', false); });

    // ── what it sounds like ──
    snd.ready('knock', 'floor', 'bare', 'slide', 'writing', 'curtain', 'tapoff', 'lean', 'creak', 'inside', 'hum', 'thump', 'press', 'switch'); const beds = { warm: snd.loop('hum', { v: 0.0001, rate: 0.5 }), air: snd.loop('inside', { v: 0.05, rate: 0.55 }) }; if (kitchen) beds.tap = snd.loop('tap', { v: 0.0001 }); V.onEnd(() => { for (const k in beds) beds[k].stop(0.5); }); drone.duck(0.5, 3);
    const pan = (L) => panOf(bearing(cam, L.c[0], L.c[2])); const FREED = { door: ['slide', 0.4, 0.8], window: ['curtain', 0.45, 0.9], tv: ['switch', 0.4, 0.8], wardrobe: ['creak', 0.4, 1.1], tap: ['drip', 0.6, 1], wall: ['press', 0.5, 0.7] }; const FIXED = { door: ['slide', 0.6, 1], window: ['curtain', 0.6, 1.05], tv: ['switch', 0.6, 1], wardrobe: ['lean', 0.4, 1.2], tap: ['tapoff', 0.7, 1], wall: ['press', 0.7, 0.9] }; const noise = ([n, v, rate], L) => snd.play(n, { v, rate, pan: pan(L) });
    const missed = new Set(); let said = 0; const [says, hers] = saying(spec); const later = (l, o) => { S.say(l, o); };
    const ON = {
      open(L) { noise(FREED[L.id], L); },
      shut(L, w) { L.shutAt = T.t; noise(FIXED[L.id], L); const q = WANT[L.id]; if (!w && q && plan.given.includes(q) && !missed.has(q) && !T.last) { missed.add(q); later(MISSED[q], { ms: 5200, cls: 'whisper' }); } },
      come() { steps(true); later(coming(room), { ms: 3400 }); }, here(k) { k.next = 0; k.count = 0; }, soon() { talk?.draw(); if (!down) later('She isn’t going to wait for much longer.', { ms: 4200 }); }, go() { if (down && by.door.thing) snd.play('slide', { v: 0.5, rate: 0.75 }); rise(); steps(false); later('You hear her walk away.', { ms: 3600 }); for (const x of papers) x.gone = true; },
      last() { for (const L of T.leaks) L.wasOpen = L.open; later('It’s coming in everywhere!', { ms: 3600 }); }, end: (res) => finish(res),
    };
    // Three times, and then she waits. Once there's something on the floor she only does it when she's been left standing there.
    const knocking = (k, dt) => { k.next -= dt; if (k.next > 0 || down) return; const d = Math.hypot(cam.x, cam.z - 2.5); snd.knock(3, { v: clamp(1.05 - d * 0.1, 0.45, 1), pan: panOf(bearing(cam, 0, 2.5)) }); k.next = 6 + 3 * Math.random() + (k.count > 1 ? 5 : 0); k.count += 1; };

    // ── writing to her ──
    // She gets down on the floor by the door, and the notes come up. Everything that's gone under it stays where it is until whoever it was has left.
    const Z1 = 2.5; let down = null; let talk = null; let glide = null; const pages = Array.from({ length: 10 }, (_, i) => ({ ...(i ? null : sheet(G)) })); for (let i = 1; i < pages.length; i++) pages[i] = { ...pages[0] }; const mine = sheet(G, 'page'); P.items.push(...pages, mine); const papers = []; let out = null;
    const lay = (x, dt) => { x.t = calm ? 9 : x.t + dt; const k = clamp(x.t / 0.52, 0, 1); const q = x.dir > 0 ? 1 - (1 - k) ** 3 : k * k; const a = Z1 + 0.12; const z = x.dir > 0 ? a + (x.z - a) * q : x.z + (a - x.z) * q; x.m.on = !(x.dir < 0 && k >= 1); x.m.m = mat4.at(x.x, 0.012, z, x.ry * (x.dir > 0 ? q : 1 - q)); return k >= 1; };
    const comes = () => { const m = pages.find((q) => !papers.some((x) => x.m === q)) || papers.shift().m; const i = papers.length; papers.push({ m, x: 0.2 - (i % 4) * 0.14, z: Z1 - 0.4 - (i % 3) * 0.085, ry: 0.4 - (i * 0.9) % 1.1, t: 0, dir: 1 }); };
    const move = (to, secs, then) => { glide = { t: 0, secs: calm ? 0.01 : secs, from: { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }, to: { ...to, yaw: cam.yaw + wrap(to.yaw - cam.yaw) }, then }; };
    const kneel = () => {
      const k = T.knock; if (down || !k || k.state !== 'here' || over) return; down = { was: { x: cam.x, y: cam.y, z: Math.min(cam.z, Z1 - 0.75), pitch: Math.max(cam.pitch, -0.25) }, locked: document.pointerLockElement === V.cv }; C.walk = C.look = false; C.release(); R.walk.stop(); T.aside = true; if (by.door.thing) snd.play('slide', { v: 0.5, rate: 0.7 }); doF.set(null); S.clear();
      move({ x: 0.02, y: 0.84, z: Z1 - 1.3, yaw: Math.PI, pitch: -0.98 }, 0.5, () => {
        if (!down || T.knock !== k) return; talk = notesPanel(k, { out: () => { out = { m: mine, x: 0.03, z: Z1 - 0.36, ry: 0.25, t: 0, dir: -1 }; }, back: comes, late: () => !!k.soon, record: (t) => io.record({ s: 'dim', t }), up: () => rise(), open: () => T.open(), send: () => T.send() });
        clear(panel).append(talk.el); panel.classList.add('up'); R.side.classList.add('off'); panel.scrollTop = 0; });
    };
    const rise = () => { if (!down) return; const { was, locked } = down; talk?.stop(); talk = null; panel.classList.remove('up'); R.side.classList.remove('off'); if (over) { down = null; return; } move({ ...was, yaw: Math.PI }, 0.45, () => { down = null; C.walk = C.look = true; if (locked) { try { V.cv.requestPointerLock?.()?.catch?.(() => {}); } catch { /* she can click */ } } }); };

    // ── what's in front of her ──
    const angle = (x, y, z) => { const d = Math.hypot(x - cam.x, z - cam.z); return [Math.abs(bearing(cam, x, z)), Math.abs(Math.atan2(y - cam.y, Math.max(0.35, d)) - cam.pitch), d]; };
    const choose = () => {
      let best = null; if (T.knock?.state === 'here' && T.near(by.door, cam.x, cam.z) && Math.abs(bearing(cam, 0, 2.5)) < 1.1) return { ask: true, s: 0 }; const see = (o, a, b, plus) => { const s = a + b * 0.45 + plus; if (!best || s < best.s) best = { ...o, s }; };
      for (const L of T.leaks) { if (!T.can(L) || !T.near(L, cam.x, cam.z)) continue; const [a, b] = angle(...L.aim); if (a < 0.95) see({ L }, a, b, 0); }
      // Not the thing that she's only just put there, and none of them once it's coming in everywhere.
      for (const q of Object.values(T.things)) { if (q.at === 'hand' || q.at === 'wrist') continue; const L = by[q.at]; if (L && (L.open || T.last || T.t - (L.shutAt || 0) < 3)) continue; const p = L ? L.aim : q.pos; const [a, b, d] = angle(...p); if (d > (L ? 1.3 : 1.45) || a > (L ? 0.4 : 0.7) || b > 0.8) continue; see({ q }, a, b, L ? 0.7 : T.hand ? 0.3 : 0.12); }
      return best;
    };
    const label = (o) => (o.ask ? 'WRITE TO HER' : o.L ? T.label(o.L) : `TAKE ${NAMES[o.q.id].toUpperCase()}`);
    const hands = (dt) => {
      if (!R.up || over || down) { doF.set(null); return; }
      if (!keep.f) keep.on = null; if (!keep.on && !keep.spent) { const o = choose(); if (keep.f && o?.ask) { keep.spent = true; kneel(); return; } if (keep.f && o) { keep.on = o; keep.k = 0; if (o.L) snd.play('press', { v: 0.25, rate: 0.7 }); } keep.show = o; }
      const o = keep.on; if (o?.q) { keep.k += dt / (0.55 * (plan.weak ? WEAK : 1)); if (keep.k >= 1) { const was = T.hand; if (T.take(o.q.id, cam.x + Math.sin(cam.yaw) * 0.3, cam.z - Math.cos(cam.yaw) * 0.3)) { if (was) B.dropped(was); snd.play('slide', { v: 0.35, rate: 1.35 }); } keep.spent = true; keep.on = null; keep.show = null; } }
      if (o?.L) {
        const { L } = o; let done = T.push(L.id, dt); keep.k = clamp(1 - (L.r - L.b) / Math.max(0.12, L.peak - L.b), 0, 1) * 0.72 + clamp(L.set / (0.75 * (plan.weak ? WEAK : 1)), 0, 1) * 0.28; if (!done && !T.can(L)) done = true;
        if (done) { keep.spent = true; keep.on = null; keep.show = null; }
      }
      const s = keep.on || keep.show; doF.set(s ? label(s) : null, keep.on ? keep.k : 0); C.slow = keep.on ? 0 : 1;
    };

    // ── how it ends ──
    const finish = async (res) => {
      if (over) return; over = true; doF.set(null); pair.remove(); how.remove(); glide = null; rise(); down = null; R.keys.remove(); C.walk = false; C.slow = 1; press('f', false); if (!(res.shut)) { C.look = false; C.release(); R.side.remove(); C.pad.remove(); } io.record({ s: 'chosen', t: CHOSE(res) }); ending = { res, t: 0, from: { yaw: cam.yaw, pitch: cam.pitch, x: cam.x, y: cam.y, z: cam.z } }; S.clear();
      if (res.open) { for (const k in beds) beds[k].stop(1.2); snd.play('open', { v: 0.6 }); snd.play('creak', { v: 0.6, at: 0.5 }); await sleep(2300); } else if (res.floor) { beds.air.stop(1.5); beds.tap?.stop(0.8); await sleep(4700); for (const k in beds) beds[k].stop(1); await sleep(1200); } else await sleep(11500);
      if (!root.isConnected) return; if (res.shut) { R.over = false; R.end(() => resolve(res), 900); return; } R.over = true; if (await black(io, root, V)) resolve(res);
    };
    // The door only opens as far as her hand, and it's white behind it whoever's there. She's on the side of the handle, or she wouldn't see past the edge of it.
    const after = (dt) => {
      const e = ending; e.t += dt; const { t } = e;
      if (e.res.open) { const u = calm ? 1 : ease(t / 0.9); cam.yaw = wrap(e.from.yaw + wrap(Math.PI - 0.2 - e.from.yaw) * u); cam.pitch = e.from.pitch * (1 - u); cam.x = e.from.x + (-0.62 - e.from.x) * u; cam.y = e.from.y + (1.5 - e.from.y) * u; cam.z = e.from.z + (1.6 - e.from.z) * u; P.under.who.show(0); const k = ease((t - 0.7) / 1.7) * 0.13; if (k > 0) { P.leaves.open(k, true); P.leaves.items[3].gain = 3; } }
      if (e.res.floor) { for (const L of T.leaks) L.r += dt * (0.12 + t * 0.2); for (const it of P.items) if (it.keep === true) it.keep = 0.4; }
      if (e.res.shut) {
        // It's gone, and what was over the window comes down by itself. It's only gray out there.
        const w = by.window; if (t > 2.6 && !e.fell) { e.fell = true; w.open = true; w.pushed = 0; if (w.thing || !kitchen) snd.play('curtain', { v: 0.4, rate: 0.8, pan: pan(w) }); } if (!calm && t > 2 && t < 6 && !C.f && !C.s && !C.turn) cam.yaw = wrap(cam.yaw + clamp(bearing(cam, w.aim[0], w.aim[2]), -1.1, 1.1) * dt * 1.3 * ease((t - 2) / 0.8)); if (calm && t > 2.6 && !e.told) { e.told = true; later(`It’s getting light at the window, ${way(cam, w.c[0], w.c[2])}.`); }
        const d = ease((t - 2.4) / 7); for (const L of T.leaks) L.r = Math.max(0, L.r - dt * (0.1 + L.r * 0.55)); pane.on = d > 0; pane.gain = 0.34 * d; e.day = d; if (water) water.on = false; }
    };

    // ── one frame ──
    let drawn = 0; const late = { x: 0, y: 0, yaw: 0, pitch: 0 }; let feet = 0; let beat = 0; let ask = 0;
    const show = (dt, now) => {
      const u = clamp(T.t / T.LAST, 0, 1); const lost = ending?.res.floor ? ease(ending.t / 4) : 0; white.half.set([calm ? 0 : (now / 1000) % 3000, 1.1 * lost, lost, ending?.res.floor ? ease((ending.t - 4.5) / 1.3) : 0], 20);
      T.leaks.forEach((L, i) => { const q = ease(Math.min(1, L.r / 0.16)); white.at.set([...L.c, L.r > 0.004 ? L.r : 0], i * 4); white.half.set([...L.h.map((v) => v * (L.id === 'door' ? 1 : q)), Math.abs(L.c[0]) > 1.5 ? 1 : 0], i * 4); const day = ending?.day || 0; const l = lamps[i]; l.i = (L.r > 0.004 ? 0.12 + 0.95 * Math.min(1.5, L.r) + (L.id === 'door' ? 0.15 : 0) : 0) * dim * 1.5 + (L.id === 'window' ? 2.6 * day * dim : 0); }); fill.i = Math.max(0, 0.34 - 0.3 * T.leaks.reduce((a, L, i) => a + lamps[i].i, 0));
      R.scene.env.amb = (DARK[0] + (DARK[1] - DARK[0]) * u + 0.05 * (ending?.day || 0)) * dim; P.under.strip.gain = by.door.r > 0.01 || by.door.b > 0 ? 1.4 : 0.3; P.under.strip.on = !(ending?.res.open && ending.t > 0.7);
      if (water) water.on = by.tap.on && by.tap.open && !ending?.day;
      const w = by.window; const shut = !kitchen && w.on && !w.open && !w.thing ? 1 : w.on && w.open && w.pushed > 0 && !T.with(w) ? clamp(1 - (w.r - w.b) / Math.max(0.05, w.peak - w.b), 0, 1) * 0.94 : 0; drawn += clamp(shut - drawn, -dt * 2.6, dt * 1.7); B.curtains(clamp(drawn, 0, 1));
      const k = T.knock; const want = k?.state === 'here' && !over ? 1 : 0; feet = clamp(feet + Math.sign(want - feet) * dt / 1.7, 0, 1); if (k?.state === 'here') { const s = k.t; const shift = Math.sin(s * 0.9 + k.i) + 0.6 * Math.sin(s * 0.37 + 1); P.under.who.at(0.03 - 0.05 * k.i + 0.035 * (calm ? 0 : clamp(shift * 1.6, -1, 1)), 0.072 + 0.008 * Math.sin(s * 0.6)); } P.under.who.show(ease(feet) * 0.96);
      for (const x of papers) lay(x, dt); if (out && lay(out, dt)) out = null; if (papers[0]?.gone && !down && R.unseen(0, Z1 - 0.5)) { for (const x of papers) if (x.gone) x.m.on = false; papers.splice(0, papers.length, ...papers.filter((x) => !x.gone)); } // while she isn't looking
      const eye = V.body ? V.body.pose() : cam; const [dy, dp] = [wrap(cam.yaw - late.yaw), cam.pitch - late.pitch]; late.yaw = cam.yaw; late.pitch = cam.pitch; const f = 1 - Math.exp(-dt * 7); late.x = clamp(late.x - (Math.abs(dy) < 0.5 ? dy : 0) * 0.16, -0.07, 0.07) * (1 - f); late.y = clamp(late.y - dp * 0.12, -0.05, 0.05) * (1 - f); B.step(dt, (over && ending.res.open) || down ? null : eye, V.body?.off, late);
      const near = clamp(1 - T.edge(cam.x, cam.z) / 1.4, 0, 1); const inn = clamp(T.inside * 1.6, 0, 1); beds.warm.set({ v: over ? (ending.res.floor ? 0.6 : 0.02) : 0.02 + 0.16 * near * near + 0.34 * inn }); beds.air.set({ v: 0.05 * (1 - inn) + 0.1 * u * (1 - inn) }); beds.tap?.set({ v: water?.on ? 0.5 * (1 - 0.8 * inn) : 0.0001, pan: pan(by.tap) });
      G.frame(R.scene, now);
    };
    V.loop((dt, now) => {
      if (plan.weak && !calm) cam.roll = Math.sin(now / 1700) * 0.035 + Math.sin(now / 730) * 0.01;
      if (over) { if (ending.res.shut) R.step(dt, now); after(dt); show(dt, now); return; }
      if (glide) { const g = glide; g.t += dt; const k = ease(g.t / g.secs); for (const a of ['x', 'y', 'z', 'yaw', 'pitch']) cam[a] = g.from[a] + (g.to[a] - g.from[a]) * k; if (g.t >= g.secs) { cam.yaw = wrap(cam.yaw); glide = null; g.then?.(); } } else if (!down) R.step(dt, now);
      ask -= dt; if (ask <= 0) { ask = 0.15; const t = !R.up ? 'There’s light coming in under the door. Get up.' : down ? null : todo(T, room, (x, z) => way(cam, x, z)); if (how.dataset.t !== (t || '')) { how.dataset.t = t || ''; clear(how); if (t) how.append(t); } }
      if (!R.up) { show(dt, now); return; }
      hands(dt); if (over) { show(dt, now); return; } T.step(dt, cam); if (over) { show(dt, now); return; }
      const k = T.knock; if (k?.state === 'here') { if (!k.wrote && k.t > 1.6) { k.wrote = true; snd.play('slide', { v: 0.9 }); comes(); } knocking(k, dt); }
      // It's warm in there, and it'd like her to stay.
      if (T.inside > 0.15 && T.phase === 'light' && !calm && !plan.soft) { const L = T.source(cam.x, cam.z); if (L) { const [x, z] = [L.stand[0] - cam.x, L.stand[1] - cam.z]; const d = Math.hypot(x, z); if (d > 0.3) { cam.x += x / d * 0.2 * dt; cam.z += z / d * 0.2 * dt; } } }
      if (said < says.length && T.t > says[said][0] * T.LEN && S.quiet > 4200 && T.phase === 'light') { if (!(plan.soft && said === 3)) later(says[said][1], { ms: 5600, cls: hers }); said += 1; }
      if (T.free < 0.4 || T.last) { beat -= dt; if (beat <= 0) { beat = 0.86 + T.free * 0.9; drone.thump(0.3 + 0.3 * (1 - T.free)); } }
      show(dt, now);
    });
    V.lost = () => { if (!over) { over = true; T.stop(); resolve(instead()); } else if (ending && !ending.res.shut) { /* the rest of it still happens (finish) */ } };
    G.warm(R.scene); B.step(0, cam, null);
    if (window.WFS?.test) window.WFS.walk = { keep: true, cam, P, C, V, G, B, R, T, scene: R.scene, getUp: R.getUp, press, choose, kneel, rise, lamps, get talk() { return talk; }, get down() { return down; }, get over() { return over; }, get ending() { return ending; } };
  });
}

// ───────────────────────── in words ─────────────────────────
// Her room from above, and what she could do next. Nothing happens until she's picked something, and then it takes as long as it takes, and the light goes on in the meantime.
const SHORT = 118; // it's a shorter night, since nobody has to find her way around in it
const SECS = 5.5; // how much faster it's shown than it goes
const EACH = 8; // how long it takes to get an answer
export function keepText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'last-text'); const plan = { ...night(spec), secs: SHORT, pace: 1.7 }; const { room } = plan; const calm = still(); let over = false; let res = null; let run = null; let raf = 0; let last = performance.now(); let talk = null; const lines = [];
    const T = tide(plan, { on: (kind, ...a) => ON[kind]?.(...a) }); const by = T.by; const me = { x: T.plan.bed[0], z: T.plan.bed[1] }; const missed = new Set(); let said = 0; const [says, hers] = saying(spec); const speed = plan.weak ? 1.4 : 1.6;
    const say = (t) => { if (lines[lines.length - 1] === t) return; lines.push(t); clear(log); log.append(...lines.slice(-4).map((x, i, l) => h(i === l.length - 1 ? 'p.new' : 'p', x))); };
    const ON = {
      open(L) { if (T.last) return; say(L.id === 'door' && !L.n ? 'There’s light coming in under your door.' : `${loose(L, room)}.`); }, shut(L, w) { const q = WANT[L.id]; if (!w && q && plan.given.includes(q) && !missed.has(q)) { missed.add(q); say(MISSED[q]); } },
      come() { steps(true); say(coming(room)); run && (run.stop = true); }, here() { say('Somebody’s knocking, and there’s a piece of paper coming in under the door.'); snd.knock(3, { v: 0.8 }); snd.play('slide', { v: 0.9, at: 1.6 }); run && (run.stop = true); }, soon() { say('She isn’t going to wait for much longer.'); }, go() { talk?.stop(); talk = null; steps(false); say('You hear her walk away.'); }, last() { say('It’s coming in everywhere, and nothing holds it for long now.'); }, end(q) { over = true; res = q; talk?.stop(); },
    };
    const map = h('canvas.last-map', { role: 'img' }); const log = h('div.last-log', { 'aria-live': 'polite' }); const how = h('div.last-how.in'); const list = h('div.last-list'); const foot = h('div.kh-ends'); root.append(h('div.last-top', map, log), how, list, foot);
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
    const walk = (x, z, dt) => { const d = Math.hypot(x - me.x, z - me.z); if (d < 0.05) return true; const s = Math.min(d, speed * dt); const [nx, nz] = [me.x + (x - me.x) / d * s, me.z + (z - me.z) / d * s]; if (T.edge(nx, nz) < 0.05 && T.edge(nx, nz) < T.edge(me.x, me.z)) return true; me.x = nx; me.z = nz; return false; };
    // The light's come as far as she is, and she goes backward.
    const back = (dt) => { if (T.edge(me.x, me.z) > 0.1) return; let best = null; let e0 = T.edge(me.x, me.z); const [x0, x1, z0, z1] = T.plan.bounds; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const [x, z] = [me.x + Math.cos(a) * 0.3, me.z + Math.sin(a) * 0.3]; if (x < x0 || x > x1 || z < z0 || z > z1) continue; const e = T.edge(x, z); if (e > e0) { e0 = e; best = [x, z]; } } if (best) { const k = speed * dt / 0.3; me.x += (best[0] - me.x) * k; me.z += (best[1] - me.z) * k; } };
    const fix = (L, w) => { const jobs = []; const q = w && T.things[w]; if (q && w !== 'rosary' && q.at !== 'hand' && q.at !== L.id) { const p = q.pos || by[q.at]?.aim; jobs.push({ to: [p[0], p[2]], near: 1.2, then: (dt, j) => { j.k = (j.k || 0) + dt; if (j.k < 0.6) return false; T.take(w, me.x, me.z); return true; } }); } jobs.push({ to: L.stand, L, then: (dt, j) => { j.k = (j.k || 0) + dt; if (!w && T.hand && L.fit[T.hand]) T.drop(me.x, me.z); return T.push(L.id, dt) || !T.can(L) || j.k > 9; } }); return jobs; };
    const step = (dt) => {
      T.step(dt, me); if (over) return; back(dt); if (!run) return; run.t += dt; const j = run.jobs[0]; if (!j || run.stop && !j.k || run.t > 16) { run = null; return; }
      const near = j.L ? T.near(j.L, me.x, me.z) : Math.hypot(j.to[0] - me.x, j.to[1] - me.z) < (j.near || 0.2); if (!near && !j.on) { if (walk(...j.to, dt) && !(j.L ? T.near(j.L, me.x, me.z) : Math.hypot(j.to[0] - me.x, j.to[1] - me.z) < (j.near || 0.2) + 0.5)) { say('You can’t get to it. The light’s in the way.'); run = null; } return; }
      j.on = true; if (j.then(dt, j)) { run.jobs.shift(); if (!run.jobs.length) run = null; }
    };
    const tell = (L) => (!L.on ? null : L.open ? (L.r > 1 ? 'The light’s a long way into the room.' : L.r > 0.4 ? 'Light’s coming in.' : 'It’s starting to come in.') : L.thing ? `${NAMES[L.thing][0].toUpperCase()}${NAMES[L.thing].slice(1)}${L.thing === 'letters' ? ' are' : '’s'} in the way.` : 'It’s dark.');
    const draw = () => {
      if (over) return; clear(list); clear(foot); clear(how); const k = T.phase === 'here' ? T.knock : null; const off = !!run || T.phase === 'come' || T.phase === 'rest';
      // Whoever it is, and what she's been asked. The light only goes on while she's writing.
      if (k) { talk ||= notesPanel(k, { late: () => !!k.soon, record: (t) => io.record({ s: 'dim', t }), out: () => go('', [{ to: [me.x, me.z], then: (dt, j) => { j.k = (j.k || 0) + dt; return j.k > EACH; } }]), open: () => { T.open(); paint(); end(); }, send: () => { T.send(); draw(); } }); const fresh = !talk.shown; talk.shown = true; list.append(talk.el); if (fresh) talk.el.scrollIntoView?.({ block: 'nearest' }); return; }
      const now = T.phase === 'light' ? todo(T, room) : null; if (now) how.append(now.replace(/ Go (there|to it) and [^.]*\./, ''));
      for (const L of T.leaks) {
        const t = tell(L); if (!t) continue; const row = h(`div.last-row${L.open ? '.open' : ''}`, h('div.last-name', h('b', L.name[0].toUpperCase() + L.name.slice(1)), h('span', t))); const acts = h('div.last-acts');
        if (L.open) { const own = Object.keys(L.fit).filter((id) => { const q = T.things[id]; return q && (q.at === L.id || q.at === 'home' || q.at === 'floor' || q.at === 'hand' || q.at === 'wrist'); }); const names = new Set(); for (const id of own) { const text = L.thing === id ? L.back : L.fit[id][1]; if (names.has(text)) continue; names.add(text); acts.append(btn(text, () => go(text, fix(L, id)), { cls: 'pixel', disabled: off })); } acts.append(btn(L.bare[1], () => go(L.bare[1], fix(L, null)), { cls: 'pixel', disabled: off })); }
        row.append(acts); list.append(row);
      }
      foot.append(btn('WAIT', () => go('WAIT', [{ to: [me.x, me.z], then: (dt, j) => { j.k = (j.k || 0) + dt; return j.k > 4; } }]), { cls: 'pixel', disabled: off })); foot.append(h('span.dim', off ? '…' : 'Everything that you do takes time.'));
    };
    let ended = false; const end = async () => { if (ended) return; ended = true; io.record({ s: 'chosen', t: CHOSE(res) }); clear(list); clear(foot); if (res.open) { snd.play('open', { v: 0.6 }); snd.play('creak', { v: 0.6, at: 0.5 }); await sleep(1900); } else if (res.floor) { say('There’s no floor left to stand on.'); await sleep(2600); } else { say('It’s getting light outside, and it’s only morning.'); await sleep(3600); } if (!root.isConnected) return; if (res.shut) { clear(io.stage); resolve(res); } else if (await black(io, root, null)) resolve(res); };
    let was = false; let phase = ''; const loop = (now) => {
      if (!root.isConnected) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; if (document.hidden || modalOpen()) { raf = requestAnimationFrame(loop); return; }
      const quiet = T.phase === 'come' || T.phase === 'rest'; if (run || quiet) { for (let left = dt * SECS * (calm ? 1.6 : 1); left > 0 && (run || T.phase === 'come' || T.phase === 'rest') && !over; left -= 0.05) step(0.05); paint(); if (said < says.length && T.t > says[said][0] * T.LEN && T.phase === 'light') { if (!(plan.soft && said === 3)) say(says[said][1]); said += 1; } if (over) { paint(); end(); return; } }
      if (was !== !!run || phase !== T.phase) { was = !!run; phase = T.phase; if (phase !== 'here' || !talk) draw(); else talk.draw(); } raf = requestAnimationFrame(loop);
    };
    for (let i = 0; i < 50 && !by.door.open; i++) T.step(0.1, me); paint(); draw(); raf = requestAnimationFrame(loop); snd.ready('knock', 'open', 'creak');
    if (window.WFS?.test) window.WFS.walk = { keep: true, text: true, T, me, go, fix, get run() { return run; }, get over() { return over; } };
  });
}
