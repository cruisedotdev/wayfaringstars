// A night with a tape, all of it in one go (Agnes Khan's horror, docs/khan/HORROR11.md). She's in bed with the television on. She gets up,
// opens her door, goes and gets the tape from the other end of the corridor, brings it back, puts it in, and sits down on the floor
// in front of it. She can look around while it's on, and she can't get up until it's over. Nothing's cut and nothing's told.
// Before it goes in she has to turn the light off, with the switch next to the door. From then on there's only what comes off of the tape (shine.js).
//
//   tapeNightWidget(io, { no, title, pages, room, look, clock, sees, odd, hint, more }) → { right, asked, late, backs }
//     odd: 'door' | 'lamp' | 'longer'   what isn't right about the way back, on one of the first three nights (content's odd_night.js)
//     more: the last one. She's in Room 214, the corridor's longer, and the television's in the A/V room at the other end of it
//
// Her own room never changes. There's never anything behind her while she's watching, except on the last tape: the door's
// open a little. The tape's the one from tape.js, laid over the glass, and its answers are on the player's own screen.
import { h, modalOpen } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { mesh, tapeBox } from './places.js';
import { ROOMS } from './rooms.js';
import { hall, leaf, DW, DH } from './halls.js';
import { tapeWidget } from './tape.js';
import { KEYS, wrap, clamp, ease, bearing, dist, steps } from './view.js';

const IDLE = { l: 0.3, r: 0.3, blue: 1 }; // there's nothing in it, and the screen's blue
const PART = 4.7; // the corridor comes in pieces with one light and two doors each, so another one can go in where nobody would see it
const SIT = 0.56; const LOW = 0.86; // how far from the glass she sits, and how high her eyes are

// One of the rooms, with her door in it for real.
function chamber(G, kind, look, clock) {
  const P = ROOMS[kind](G, { ...look, exit: [DW, DH] }); const [x0, x1, z0, z1] = P.bounds; const Z1 = z1 + 0.3; const D = P.door.x;
  if (clock) P.clock?.set(...clock); const port = { x: D, z: Z1, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false, locked: false, shy: true } };
  const [a, b, c] = [x0 - 0.24, x1 + 0.24, z0 - 0.24]; const T = 0.3; const side = (l, r) => ({ x: (l + r) / 2, z: Z1 - 0.03, hw: (r - l) / 2, hd: 0.03, ry: 0 });
  const walls = [...P.walls, { x: a - T, z: (c + Z1) / 2, hw: T, hd: (Z1 - c) / 2, ry: 0 }, { x: b + T, z: (c + Z1) / 2, hw: T, hd: (Z1 - c) / 2, ry: 0 }, { x: (a + b) / 2, z: c - T, hw: (b - a) / 2, hd: T, ry: 0 }, side(a - T, D - DW / 2 - 0.02), side(D + DW / 2 + 0.02, b + T)];
  return { P, items: [...P.items, leaf(G, port, { x: D, z: Z1, ry: Math.PI })], walls, lights: P.lights, env: P.env, ports: { in: port }, sound: 'floor' };
}

export function tapeNightWidget(io, spec) {
  const kind = spec.more ? 'dorm' : spec.room; const watch = spec.more ? 'av' : 'home'; const { odd } = spec;
  const N = { state: 'bed', has: false, t0: 0, low: 0, page: -1, told: 0, seen: new Set(), off: !odd, lit: { ...IDLE }, dark: 0 }; // dark: when she turned the light off
  let tape = null; let on = null; // on: the tape while it's playing
  const parts = (E, o) => hall(E.G, { len: PART, end: 'open', mouth: 'open', shoes: kind === 'kitchen' ? null : 'out', lit: [1], tubes: 1, hand: 0.2, things: true, ...o });
  const segs = {
    home(E) { const s = chamber(E.G, kind, { ...spec.look, tv: !spec.more }, spec.clock); s.next = { in: ['near', 'in'] }; s.eye = eye; return s; },
    near(E) { const s = parts(E, { mouth: 'door', seed: 21 }); s.ports.in.door = { k: 0, open: false, locked: false, shy: true }; s.next = { in: ['home', 'in'], out: spec.more ? 'm1' : 'far' }; return s; },
    far(E) { const s = parts(E, { end: 'wall', seed: 23 }); tape = put(E, s, 0.12, -PART + 0.7); s.next = { in: ['near', 'out'] }; return s; },
    mid(E) { const s = parts(E, { seed: 26 }); s.next = { in: ['near', 'out'], out: 'far' }; return s; },
    m1(E) { const s = parts(E, { seed: 31 }); s.next = { in: ['near', 'out'], out: 'm2' }; return s; },
    m2(E) { const s = parts(E, { seed: 34, lit: [0] }); s.next = { in: ['m1', 'out'], out: 'm3' }; return s; },
    m3(E) { const s = parts(E, { seed: 37, lit: [0] }); s.next = { in: ['m2', 'out'], out: 'end' }; return s; },
    // The A/V room's door, with the light of the television under it.
    end(E) {
      const s = parts(E, { end: 'door', seed: 41, lit: [0] }); s.ports.out.door.shy = true; tape = put(E, s, 0.34, -PART + 1.25); const q = mesh(); q.quad('screen', [-DW / 2, 0.006, -PART + 0.02], [DW / 2, 0.006, -PART + 0.02], [DW / 2, 0.02, -PART + 0.006], [-DW / 2, 0.02, -PART + 0.006]);
      const line = E.G.mesh(q, { tint: [0.9, 0.95, 1], gain: 1.8 }); const glow = { x: 0, y: 0.1, z: -PART + 0.3, i: 0.7, k: 2 }; s.items.push(line); s.lights.push(glow); const lamp = { x: 0, y: 2.2, z: -PART / 2, i: 0 }; s.lights.push(lamp); s.fresh = () => { lamp.i = 0; }; s.lamp = (v) => { lamp.i = v; }; s.live = () => { const shut = s.ports.out.door.k < 0.02; line.on = shut; glow.i = shut ? 0.7 : 0; }; s.next = { in: ['m3', 'out'], out: 'av' }; return s;
    },
    av(E) { const s = chamber(E.G, 'av', {}); s.next = { in: ['end', 'out'] }; s.eye = eye; return s; },
  };
  const all = spec.more ? ['near', 'm1', 'm2', 'm3', 'end', 'av'] : ['near', 'far', ...(odd === 'longer' ? ['mid'] : [])];
  // How high her eyes are: lying down, getting up, on her feet, or on the floor.
  const eye = () => N.high ?? 1.5;
  const put = (E, s, x, z) => { const it = tapeBox(E.G); it.m = mat4.at(x, 0.014, z, 0.3); it.at = { x, z }; s.items.push(it); return it; };

  return maze(io, spec, {
    label: 'Your room at night, and the corridor outside it.', start: 'home', speed: 1.75, all, segs, from: { x: 0, y: 1, z: 0 },
    begin(E) {
      snd.ready('floor', 'open', 'handle', 'book', 'tapeIn', 'tapeOut', 'wallswitch'); steps.left = 0; const { P } = E.cur; const { cam, C } = E; N.walls = E.cur.walls; E.cur.walls = []; E.rewall(); N.high = P.bedAt.y;
      Object.assign(cam, { x: P.bedAt.x, y: P.bedAt.y, z: P.bedAt.z, yaw: Math.PI + 0.35, pitch: 0.08 }); C.walk = false; N.now = 0;
      N.up = () => { if (N.state !== 'bed') return; N.state = 'rise'; N.t0 = E.t; E.offer(null); snd.play('seat', { v: 0.4 }); };
      const wake = (e) => { if (!modalOpen() && KEYS[e.code] && !['tl', 'tr', 'run'].includes(KEYS[e.code])) N.up(); }; document.addEventListener('keydown', wake); E.V.onEnd(() => document.removeEventListener('keydown', wake)); C.pad.addEventListener('pointerdown', N.up);
    },
    step(E, dt, now) {
      if (window.WFS?.test && window.WFS.walk) window.WFS.walk.night ||= { N, spec, get tape() { return tape; }, get on() { return on; } };
      const { cam, cur } = E; const at = (x, z, far, wide = 0.9) => dist(cam, x, z) < far && Math.abs(bearing(cam, x, z)) < wide; const { P } = cur; const tv = P?.tv; let offer = null;
      // The television's light is whatever's on the screen. It takes her eyes a moment when the other one goes off.
      if (tv) { const to = on?.lit || IDLE; const k = 1 - Math.exp(-dt * (E.calm ? 2.5 : 8)); for (const q in IDLE) N.lit[q] += (to[q] - N.lit[q]) * k; const q = (E.calm ? 1 : 1 + 0.03 * Math.sin(now * 0.0021) + 0.02 * Math.sin(now * 0.013)) * (N.dark ? 0.5 + 0.5 * ease((E.t - N.dark) / 2.6) : 1); tv.shine(N.lit.l * q, N.lit.r * q, N.lit.blue, N.dark ? 1 : 0); tv.screen.gain = on ? 0 : 1.4 * q; }
      if (N.state === 'bed') { if (E.t > 1) offer = ['GET UP', N.up]; if (E.t > 2.4 && !N.heard) { N.heard = 1; snd.play('book', { v: 0.35, far: true, pan: Math.sin(bearing(cam, P.door.x, P.door.z)) * 0.7 }); } if (E.t > 4.2) E.W.say(spec.hint); if (E.t > 24) E.W.say('I should get up.'); }
      else if (N.state === 'rise') {
        const k = ease((E.t - N.t0) / 1.6); cam.x = P.bedAt.x + (P.up.x - P.bedAt.x) * k; cam.z = P.bedAt.z + (P.up.z - P.bedAt.z) * k; N.high = P.bedAt.y + (1.5 - P.bedAt.y) * k; if (k >= 1) { N.state = 'up'; N.high = 1.5; cur.walls = N.walls; E.rewall(); E.go(); }
      } else if (N.state === 'up') {
        // Her door, or the A/V room's. It stays open while she's out there, and once she's got the tape she pulls it shut behind her.
        const D = cur.ports.in.door || cur.ports.out?.door; const p = cur.ports.in.door ? cur.ports.in : cur.ports.out; if (D && !D.open && at(p.x, p.z, 1.65)) offer = ['OPEN THE DOOR', () => { E.offer(null); E.unlatch(D); D.stay = true; }]; if (D?.open && N.has && cur.id === watch && D.k > 0.5 && p.z - cam.z > 0.75) { D.stay = false; E.shut(D, { secs: 0.55, v: 0.6 }); }
        const L = (cur.id === 'far' || cur.id === 'end') && !N.has && tape.at; if (L && at(L.x, L.z, 1.5)) offer = ['PICK IT UP', () => { N.has = true; N.got = E.t; tape.on = false; E.offer(null); snd.play('book', { v: 0.4 }); E.carry([tape], HAND); if (spec.took) E.W.say(spec.took); }];
        // It doesn't go in before the light's off.
        const sw = tv && N.has && cur.id === watch && !N.dark && P.switchAt; if (sw && at(sw.x, sw.z, 1.5, 0.75)) offer = ['TURN THE LIGHT OFF', () => lightOff(E)];
        if (tv && N.has && cur.id === watch && at(tv.at.x, tv.at.z, 1.5, 0.8)) { if (N.dark) offer = ['PUT IT IN', () => sit(E)]; else if (E.t - (N.bright ?? -99) > 11 && !E.W.busy) { N.bright = E.t; N.told = 0; E.W.say('I can’t see it with the light on.'); } }
        // What's different on the way back is different before she's turned around.
        if (N.has && !N.off && cur.id === 'far' && E.unseen('in')) wrong(E);
        // What she thinks of the things in her room.
        if (P?.see && spec.sees && cur.id === (spec.more ? 'av' : 'home') && E.S.quiet > 1500 && !E.W.busy) { const see = { ...P.see, tv: tv && [tv.at.x, 0.94, tv.at.z, 2] }; for (const k in spec.sees) { const v = see[k]; if (N.seen.has(k) || !v) continue; const [x, y, z, far] = v; const d = dist(cam, x, z); if (d > far || Math.abs(bearing(cam, x, z)) > 0.34 || Math.abs(Math.atan2(y - cam.y, d) - cam.pitch) > 0.42) continue; N.seen.add(k); E.S.say(spec.sees[k]); break; } }
        // If she's been a while about it, she tells herself.
        N.told += dt; if (N.has !== N.had) { N.had = N.has; N.told = 0; } if (N.told > 30) { N.told = 0; E.W.say(...(N.has ? [cur.id === watch && !N.dark ? 'The switch is next to the door.' : spec.more && cur.id !== watch ? 'There’s a television in the A/V room.' : 'It goes in the television.'] : ['It’s at the other end of the corridor.'])); }
        if (spec.more && N.has && cur.id === 'home') E.W.say('I haven’t got a television any more.');
      } else if (N.state === 'sit') {
        // Down onto the floor, and then it's only the television.
        const k = ease((E.t - N.t0) / 1.9); const { to, was } = N; cam.x = was.x + (to.x - was.x) * k; cam.z = was.z + (to.z - was.z) * k; N.high = 1.5 + (LOW - 1.5) * k; cam.yaw = wrap(was.yaw + wrap(to.yaw - was.yaw) * k); cam.pitch = was.pitch + (to.pitch - was.pitch) * k; cam.fov = was.fov + (to.fov - was.fov) * k;
        if (k >= 1) { N.state = 'watch'; E.C.look = true; on = screen(E, tv); play(E); }
      } else if (N.state === 'watch') {
        on?.place(); const D = cur.ports.in.door;
        // The last one. It's shut behind her, and then it isn't.
        if (spec.more) { const away = Math.abs(bearing(E.V.body.eye, P.door.x, P.door.z)) > 1.35; if (N.page < spec.pages.length * 0.4) { if (away && !D.shut) Object.assign(D, { k: 0, open: false, turn: 0, stay: false }); } else if (away && D.k < 0.1) { D.k = 0.2; cur.links.in?.seg.lamp?.(1.7); } }
      }
      if (offer) E.offer(...offer); else E.offer(null);
    },
  });

  function lightOff(E) {
    const { P } = E.cur; N.dark = E.t; N.told = 0; E.offer(null); snd.play('wallswitch', { v: 0.9, pan: Math.sin(bearing(E.cam, P.switchAt.x, P.switchAt.z)) * 0.5 });
    for (const l of P.lights) if (!P.tv.lights.includes(l)) l.i = 0; E.cur.env = { ...E.cur.env, amb: 0.01 };
  }
  function sit(E) {
    const { cam } = E; const { tv } = E.cur.P; snd.play('tapeIn', { v: 0.7 }); E.offer(null); E.carry(null); E.stop(); E.C.look = false; E.cur.walls = []; E.rewall(); E.S.clear(); E.W.drop(); E.root.classList.add('tn-down');
    const c = tv.glass.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]); const [u, v] = [tv.front.x - tv.at.x, tv.front.z - tv.at.z]; const l = Math.hypot(u, v);
    const x = c[0] + u / l * SIT; const z = c[2] + v / l * SIT; const wide = E.V.cv.width / Math.max(1, E.V.cv.height); N.state = 'sit'; N.t0 = E.t; N.was = { ...cam };
    N.to = { x, z, yaw: Math.atan2(c[0] - x, -(c[2] - z)), pitch: Math.atan2(c[1] - LOW, SIT), fov: 2 * Math.atan(Math.max(Math.tan(0.44), 0.201 / SIT / (wide * 0.93))) };
  }
  async function play(E) {
    const res = await tapeWidget(io, { no: spec.no, title: spec.title, pages: spec.pages, seen: spec.seen, on }); on?.close(); on = null; if (E.over) return; drone.set(null, 1.5);
    await new Promise((r) => setTimeout(r, 1500)); E.end(res, 900);
  }
  function wrong(E) {
    const { cur } = E; const near = cur.links.in?.seg; if (near?.id !== 'near') return; N.off = true;
    if (odd === 'door') Object.assign(near.ports.in.door, { k: 0, open: false, t: 0, turn: 0, stay: false });
    else if (odd === 'lamp') { for (const l of near.lights) { l.set?.(0); l.i = 0; } }
    else { const mid = E.make('mid'); E.link(cur, 'in', mid, 'out'); E.link(mid, 'in', near, 'out'); }
  }
  // The tape, laid over the glass from where her eyes are, and the answers, which aren't on it.
  function screen(E, tv) {
    const { V } = E; const root = h('div.kh-w.tape.tn-tv'); const pick = h('div.tn-asks', { hidden: true }); E.root.append(root, pick); let list = []; let sel = 0; let size = 0;
    const mark = (n) => { sel = (n + list.length) % list.length; list.forEach((b, i) => { b.classList.toggle('sel', i === sel); b.setAttribute('aria-current', String(i === sel)); }); };
    const key = (e) => { if (pick.hidden || modalOpen() || e.ctrlKey || e.metaKey || e.altKey) return; const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[e.key]; const yes = ['Enter', ' '].includes(e.key) || e.code === 'KeyF'; if (!step && !yes) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (step) { mark(sel + step); snd.play('press', { v: 0.25 }); } else list[sel].click(); };
    window.addEventListener('keydown', key, true); V.onEnd(() => window.removeEventListener('keydown', key, true));
    const see = () => {
      const c = V.body.eye; const { width: w, height: hh } = V.cv.getBoundingClientRect(); const f = 1 / Math.tan(c.fov / 2); const [sy, cy, sp, cp, sr, cr] = [Math.sin(c.yaw), Math.cos(c.yaw), Math.sin(c.pitch), Math.cos(c.pitch), Math.sin(c.roll || 0), Math.cos(c.roll || 0)]; const out = [];
      for (const [x, y, z] of tv.glass) { const [dx, dy, dz] = [x - c.x, y - c.y, z - c.z]; const ahead = dx * sy - dz * cy; const [a, b, d] = [dx * cy + dz * sy, dy * cp - ahead * sp, ahead * cp + dy * sp]; if (d < 0.06) return null; const [u, v] = [a * cr + b * sr, b * cr - a * sr]; out.push([(u / d * f * hh / w + 1) / 2 * w, (1 - v / d * f) / 2 * hh]); }
      return out;
    };
    return {
      root, lit: { ...IDLE }, asks: { show(l, bar) { list = l; pick.replaceChildren(...l, bar, h('div.tn-how', { 'aria-hidden': 'true' }, '↑ ↓ to pick, ENTER to answer')); pick.hidden = false; mark(0); }, hide() { pick.hidden = true; pick.replaceChildren(); list = []; } },
      page(i) { N.page = Math.max(N.page, i); },
      place() {
        const q = see(); if (!q) { root.style.visibility = 'hidden'; return; } root.style.visibility = '';
        if (!size) { const wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); size = Math.round(clamp(wide / 0.92, 420, 860)); root.style.width = `${size}px`; root.style.height = `${Math.round(size * 0.8)}px`; }
        root.style.transform = over(size, Math.round(size * 0.8), q);
      },
      fit() { size = 0; }, close() { root.remove(); pick.remove(); },
    };
  }
}
const HAND = { at: [0.24, -0.27, -0.6], k: 1.3, ry: 0.35, rx: 0.95 };

// The transform that puts a w by t box onto these four corners (top left, top right, bottom right, bottom left).
export function over(w, t, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const [a1, a2, a3] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3]; const [b1, b2, b3] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3]; const d = a1 * b2 - a2 * b1 || 1e-9; const g = (a3 * b2 - a2 * b3) / d; const k = (a1 * b3 - a3 * b1) / d;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / t, (y3 - y0 + k * y3) / t, 0, k / t, 0, 0, 1, 0, x0, y0, 0, 1].map((n) => +n.toFixed(9)).join(',')})`;
}
