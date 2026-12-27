// Lost and found (Agnes Khan's horror; docs/khan/HORROR18.md). She left her umbrella on the train. The sign says that the counter's one floor further down, and when she's there the next one says
// the same thing. There's nobody at the counter, and the slip's been filled in already, with a date from when she was four. Then there are ten aisles with what other people have lost, and behind
// them there's a hall with a row for every year.
//
//   umbrellaWidget(io, spec) → { found, kind, date, year, called, back, bag }     spec: { seed, year, kind, fallback }. year: what year it is. called: she's told them where she is. back: she's gone out past the counter. bag: she's read the tag on the school bag
//   umbrellaText(io, spec)   the same thing in words
//
// Somebody else has signed in before her, and they've lost something on the same day. It's a girl who's four, in a straw hat, and her name's Agnes. umbrella_words.js has everything that's written down, umbrella_aisles.js
// has the shelves, umbrella_hall.js has the hall, and umbrella_things.js has what's in them. tools/umbrella-check.mjs goes through all of it for 240 seeds
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze, move } from '../maze.js';
import { goal, flatGoal } from '../goal.js';
import { recall } from '../recall.js';
import { mat4 } from '../gl.js';
import { at as put, cord } from '../models.js';
import { deskLamp } from '../indoors.js';
import { turned, block as beveled } from '../shape.js';
import { make, tunnel, stair, ends, strip, flat, wall, block, bake, lampsOf, hazy, door, shadow, thing, put as stand } from '../stands.js';
import { flatWhisper } from '../whisper.js';
import { clamp, ease, bearing, dist, panOf, gentle } from '../view.js';
import { ready, aside, paint } from './stairs_kit.js';
import { hall, mine_, rowZ, peekAt, AISLE, LONG, CENTER } from './umbrella_hall.js';
import { aisles } from './umbrella_aisles.js';
import { words, line } from './umbrella_things.js';
import { dice, slipOf, kindOf, orderOf, tagsOf, monthAt, goalOf, HERS, SAYS, PA, SIGN, HEARD, LEFT, MONTHS, ROWS } from './umbrella_words.js';

const secs = (from, long, more) => ({ file: 'umbrella18', takes: [[from, long]], ...more });
snd.add({
  umbHang: { file: 'umbrella18', v: 0.8, takes: [[0.1, 1.0], [1.22, 0.8], [2.14, 0.7], [2.96, 0.55], [3.63, 0.55], [4.3, 0.92]] }, umbBox: { file: 'umbrella18', v: 0.8, takes: [[12.66, 0.75], [13.53, 0.42], [14.07, 0.45], [14.64, 0.46], [15.22, 0.36]] },
  umbSlide: { file: 'umbrella18', v: 0.8, takes: [[15.7, 0.85], [16.67, 0.72], [17.51, 0.82], [18.45, 1.0]] }, umbSigh: { file: 'umbrella18', v: 0.7, takes: [[19.57, 1.05], [20.74, 0.75]] }, umbCord: { file: 'umbrella18', v: 0.7, takes: [[21.61, 0.66], [22.39, 0.68], [23.19, 0.72], [24.03, 0.68]] },
  umbRun: secs(24.83, 13.9, { v: 0.9, loop: [24.83, 38.7] }), umbStep: { file: 'umbrella18', v: 0.8, takes: [[38.85, 0.3], [39.27, 0.3], [39.69, 0.3], [40.11, 0.3], [40.53, 0.3], [40.95, 0.3], [41.37, 0.3], [41.79, 0.26], [42.17, 0.28], [42.57, 0.28]] }, umbBuzz: secs(42.97, 4, { v: 0.8, loop: [42.97, 46.97] }),
  umbPencil: secs(47.09, 1.9, { v: 0.6 }), umbBuckle: { file: 'umbrella18', v: 0.7, takes: [[49.11, 1.2], [50.43, 0.76], [51.31, 1.0], [52.43, 1.05]] }, umbGlass: { file: 'umbrella18', v: 0.6, takes: [[53.6, 0.4], [54.12, 0.34], [54.58, 0.42], [55.12, 0.62], [55.86, 4.3]] }, umbShoe: { file: 'umbrella18', v: 0.8, takes: [[60.28, 0.5], [60.9, 0.46], [61.48, 0.34], [61.94, 0.34], [62.4, 0.32]] },
});

// ───────────────────────── what's on a tag ─────────────────────────
// The slip's got a drawing of it, so it's easy to see which one's hers.
const DRAWN = { plastic: '<path d="M50 14v84M50 98c0 12 16 12 16 0"/><path d="M14 52C18 24 36 14 50 14s32 10 36 38c-6-6-12-6-18 0-6-6-12-6-18 0-6-6-12-6-18 0-6-6-12-6-18 0Z"/><path d="M32 52C34 30 44 18 50 14c6 4 16 16 18 38"/><path d="M60 94h13" stroke-width="5"/>', black: '<path d="M50 14v84M50 98c0 12 16 12 16 0"/><path d="M14 52C18 24 36 14 50 14s32 10 36 38c-6-6-12-6-18 0-6-6-12-6-18 0-6-6-12-6-18 0-6-6-12-6-18 0Z" fill="currentColor"/><path d="M63 101l5 3M66 97l3 5"/>', ears: '<path d="M50 20v66M50 86c0 10 13 10 13 0"/><path d="M20 54C22 32 38 20 50 20s28 12 30 34c-5-5-10-5-15 0-5-5-10-5-15 0-5-5-10-5-15 0-5-5-10-5-15 0Z"/><path d="M28 30L24 10l18 12M72 30l4-20-18 12"/>' };
const drawn = (kind) => { const el = h('span.umbrella-drawn', { role: 'img', 'aria-label': `A drawing of it. It’s ${HERS[kind]}.` }); el.innerHTML = `<svg viewBox="0 0 100 116" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DRAWN[kind]}</svg>`; return el; };
const tagEl = (g, kind) => h(`div.umbrella-card${g.plain ? '.plain' : ''}`, h('p.umbrella-what', g.t), kind ? drawn(kind) : null, ...(g.plain ? [h('p', g.when), h('p', g.where)] : [h('p', h('b', g.lost ? 'LOST ' : 'FOUND '), g.when), h('p', h('b', 'WHERE '), g.where)]), g.n ? h('p', g.n) : null);
const inWords = (g, kind) => tagEl(g, kind);
// It stays up until she's read it and walked on, or for two and a half times as long as it takes to read.
function cards(E, R) {
  const box = h('div.umbrella-cards', { 'aria-live': 'polite' }); E.root.append(box); E.V.onEnd(() => box.remove()); let up = null;
  return { show(id, kind) { const g = R.tags[id]; box.replaceChildren(tagEl(g, kind)); up = { t: 0, min: 1.6 + (g.t + g.when + g.where + g.n).length * 0.05, x: E.cam.x, z: E.cam.z, says: g.says, seg: E.cur }; }, hide() { box.replaceChildren(); up = null; }, get up() { return !!up; },
    step(dt) { if (!up) return; up.t += dt; if (up.says && up.t > up.min * 0.75) { E.d.A.whisper(up.says); up.says = null; } if (up.seg !== E.cur && up.t > 1 || up.t > up.min * 2.5 || up.t > up.min && Math.hypot(E.cam.x - up.x, E.cam.z - up.z) > 0.7) this.hide(); } };
}

// ───────────────────────── the counter ─────────────────────────
function counter(G, R) {
  ready(G); const m = make(); const L = lampsOf(0.05); const [w, H, N] = [3, 2.7, -5.4]; const items = []; const walls = [block(-w - 0.2, -w, N, 0.1), block(w, w + 0.2, N, 0.1)]; const E0 = ends(G, m, N, -w, w, H, { mouth: 'door', end: 'none', skin: 'block' }); walls.push(...E0.walls);
  for (const s of [-1, 1]) wall(m, (u, y) => [s * w, y, -u], [0, -N], H, [-s, 0, 0], { skin: 'block' }); wall(m, (u, y) => [u, y, N], [-w, w], H, [0, 0, 1], { skin: 'block', holes: [[-1.1, 1.1, 0, 2.4]] }); walls.push(block(-w, -1.1, N - 0.1, N), block(1.1, w, N - 0.1, N)); flat(m, 'screed', -w, w, 0, N, 0, 1); flat(m, 'concrete', -w, w, 0, N, H, -1, { sh: 0.75 }); for (const s of [-1, 1]) m.box('iron', s * 1.13, 1.2, N + 0.03, 0.07, 2.4, 0.08, { sh: 1.6 }); m.box('iron', 0, 2.43, N + 0.03, 2.34, 0.07, 0.08, { sh: 1.6 });
  strip(m, L, -1.2, H, -1.3, { i: 2.3, k: 0.36, guard: false }); L.push({ x: 0.1, y: 1.36, z: -2.4, i: 1.5, k: 0.9 });
  // The counter goes from the left wall to the flap, and the flap's up.
  const z = -2.5; const x1 = 1.15; const O = put(0, 0, 0); m.box('wood', (-w + x1) / 2, 0.5, z, x1 + w, 1.0, 0.5, { sh: 0.85, foot: 0.55, faces: 'nsew' }); for (let x = -w + 0.5; x < x1; x += 0.72) { m.box('dark', x, 0.5, z + 0.252, 0.014, 0.86, 0.004, { sh: 2, faces: 's' }); beveled(m, 'wood', O, 0.6, 0.66, 0.012, { a: x + 0.36 > x1 - 0.3 ? x - 0.36 : x + 0.36, b: 0.52, c: z + 0.256, r: 0.005, sh: 1 }); }
  beveled(m, 'varnish', O, x1 + w + 0.06, 0.045, 0.62, { a: (-w + x1) / 2, b: 1.02, c: z, r: 0.01, sh: 1.25 }); m.box('wood', 2.72, 0.5, z, 0.56, 1.0, 0.5, { sh: 0.85, foot: 0.55, faces: 'nsew' }); beveled(m, 'varnish', O, 0.6, 0.045, 0.62, { a: 2.72, b: 1.02, c: z, r: 0.01, sh: 1.25 }); beveled(m, 'varnish', O, 0.045, 1.12, 0.6, { a: 2.4, b: 1.6, c: z, r: 0.01, sh: 1.15 }); for (const e of [-1, 1]) m.box('brass', 2.415, 1.046, z + e * 0.2, 0.05, 0.012, 0.06, { sh: 1.6 }); walls.push(block(-w, x1 + 0.03, z - 0.31, z + 0.31), block(2.4, w, z - 0.31, z + 0.31));
  deskLamp(m, put(0.1, 1.043, z - 0.12, 0.5)); const B = put(-0.55, 1.043, z + 0.08); turned(m, 'wood', B, [[0, 0.062], [0.012, 0.062], [0.016, 0.056]], { seg: 22, sh: 1.2, caps: '1' }); turned(m, 'dark', B, [[0.016, 0.05], [0.024, 0.048]], { seg: 20, sh: 3, caps: '1' }); turned(m, 'chrome', B, [[0.025, 0.046], [0.03, 0.0465], [0.045, 0.042], [0.06, 0.029], [0.067, 0.012], [0.068, 0.006], [0.078, 0.0055], [0.079, 0.009], [0.083, 0.008], [0.084, 0.0004]], { seg: 22, sh: 1.6 });
  // The ledger's open, there's a pencil on a string next to it, and it's wet where somebody's leaned on the counter.
  { const L0 = put(-1.42, 1.043, z + 0.06, 0.06); const page = (u, s) => [s * u * 0.235, 0.012 + 0.017 * Math.sin(Math.min(1, u * 1.35) * Math.PI) ** 0.8 * (1 - u * 0.35), 0]; beveled(m, 'leather', L0, 0.5, 0.009, 0.36, { b: 0.0045, r: 0.003, sh: 1.6 }); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const [a, b] = [page(i / 8, s), page((i + 1) / 8, s)]; const q = (p, c) => L0(p[0], p[1], c); m.quad('white', ...(s > 0 ? [q(a, 0.168), q(b, 0.168), q(b, -0.168), q(a, -0.168)] : [q(b, 0.168), q(a, 0.168), q(a, -0.168), q(b, -0.168)]), { sh: 1.15 }); m.quad('paper', L0(a[0], 0.009, 0.168), L0(b[0], 0.009, 0.168), L0(...b.slice(0, 2), 0.168), L0(...a.slice(0, 2), 0.168), { sh: 0.8 }); } m.quad('paper', L0(s * 0.235, 0.009, 0.168 * s), L0(s * 0.235, 0.009, -0.168 * s), L0(s * 0.235, page(1, s)[1], -0.168 * s), L0(s * 0.235, page(1, s)[1], 0.168 * s), { sh: 0.8 });
      const last = s > 0 ? 4 : 13; for (let j = 0; j < last; j++) for (const [u0, u1] of [[0.12, 0.26], [0.32, 0.32 + 0.16 + 0.2 * ((j * 7) % 5) / 4], [0.78, s > 0 && j === last - 1 ? 0.78 : 0.92]]) { if (u1 - u0 < 0.01) continue; const c = -0.14 + j * 0.0215; const f = (u, d) => { const p = page(u, s); return L0(p[0], p[1] + 0.0012, c + d); }; const [p, q] = s > 0 ? [u0, u1] : [u1, u0]; m.quad('dark', f(p, 0.003), f(q, 0.003), f(q, -0.003), f(p, -0.003), { sh: 3 }); } }
    m.tube('varnish', ...L0(0.33, 0.005, 0.05), 0.0042, 0.15, { axis: 'z', seg: 6, sh: 2.2, ry: 0.4 }); cord(m, 'rope', [[0.3, 0.006, -0.02], [0.36, 0.003, -0.08], [0.3, 0.003, -0.13], [0.24, 0.006, -0.16]].map((q) => L0(...q)), 0.0016, { sh: 1.2, n: 3 }); }
  // What's in here, in numbers.
  words('umbposter', ['UMBRELLAS HANDED IN LAST YEAR', '300,118', 'UMBRELLAS COLLECTED', '3,702', 'WE KEEP EVERYTHING FOR THREE MONTHS.']); { const T = put(-w + 0.02, 1.72, -1.28, Math.PI / 2); m.box('dark', -w + 0.012, 1.72, -1.28, 0.02, 1.13, 1.78, { sh: 2, faces: 'nsewtb' }); for (let i = 0; i < 5; i++) line(m, (a, b, c) => T(a, b + 0.42 - i * 0.21, c + 0.004), 'umbposter', i, 5, 1.7, 0.21); }
  // Pigeonholes on the back wall, on both sides of the way in, with a few things in them that aren't umbrellas.
  const r = dice(R.seed + 3); for (const s of [-1, 1]) { const [a, b] = [1.35, 2.85]; const c = s * (a + b) / 2; for (let i = 0; i <= 4; i++) m.box('wood', c, 0.35 + i * 0.42, N + 0.16, b - a, 0.022, 0.3, { sh: 1, faces: 'nstb' }); for (let i = 0; i <= 3; i++) m.box('wood', s * (a + i * 0.5), 1.19, N + 0.16, 0.022, 1.7, 0.3, { sh: 0.9 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const v = r(); if (v < 0.4) continue; const [hh, ww] = [0.1 + 0.2 * r(), 0.16 + 0.2 * r()]; m.box(v < 0.6 ? 'card' : v < 0.75 ? 'cloth' : v < 0.9 ? 'leather' : 'linen', s * (a + 0.25 + j * 0.5), 0.362 + i * 0.42 + hh / 2, N + 0.15, ww, hh, 0.2, { sh: 0.9, ry: (r() - 0.5) * 0.4 }); m.box('white', s * (a + 0.25 + j * 0.5), 0.38 + i * 0.42 + hh * 0.5, N + 0.262, 0.05, 0.03, 0.002, { sh: 1, faces: 's' }); } walls.push(block(s > 0 ? a - 0.02 : -b, s > 0 ? b : -a + 0.02, N, N + 0.33)); }
  const S = { ...E0, people: [], sound: 'tile', env: { amb: 0.05, fogK: 0.012, fogC: 0.04, fogS: 0.012, snow: 0 } };
  const paper = (q, P) => { q.quad('white', P(-0.05, 0, 0.075), P(0.05, 0, 0.075), P(0.05, 0, -0.075), P(-0.05, 0, -0.075), { sh: 1.35 }); for (let i = 0; i < 5; i++) { const l = [0.03, 0.036, 0.026, 0.038, 0.018][i]; q.quad('dark', P(-0.038, 0.0008, -0.04 + i * 0.022), P(-0.038 + l * 2, 0.0008, -0.04 + i * 0.022), P(-0.038 + l * 2, 0.0008, -0.048 + i * 0.022), P(-0.038, 0.0008, -0.048 + i * 0.022), { sh: 3 }); } return q; };
  const P0 = [0.78, 1.0445, z + 0.12]; const lie = G.mesh(bake(paper(make(), put(...P0, 0.2)), L)); { const q = paper(make(), put(0, 0, 0, 0, Math.PI / 2 - 0.3)); S.slip = G.mesh(paint(q, Object.assign([{ x: 0.2, y: 0.5, z: 0.6, i: 0.8, k: 0.3 }], { amb: 0.2 }))); } items.push(...E0.leaves, G.mesh(bake(m, L)), lie, stand(thing(G, 'cartons'), L, -2.45, -4.2, Math.PI / 2, { h: 0.7 })); walls.push(block(-w, -1.95, -4.8, -3.6)); { const d = make(); shadow(d, -2.4, -4.2, 1.2, 1.4); shadow(d, -0.9, z, 4.6, 1.1, { k: 0.6 }); items.push(G.mesh(d, { decal: true })); }
  { const d = make(); const dot = (x, y, z0, q) => { for (let i = 0; i < 12; i++) { const [a, b] = [i / 12 * Math.PI * 2, (i + 1) / 12 * Math.PI * 2]; const f = (t) => [x + Math.cos(t) * q * (1 + 0.14 * Math.sin(t * 3 + x * 9)), y, z0 + Math.sin(t) * q]; d.tri('shade', [x, y, z0], f(a), f(b), [0.5, 0.5], [0.5, 0.42], [0.5, 0.42], 1.4); } }; dot(-1.06, 1.0445, z + 0.2, 0.032); dot(-1.0, 1.0446, z + 0.24, 0.018); dot(-1.12, 1.0444, z + 0.25, 0.022); let [a, b] = [0.1, -0.4]; for (let i = 0; i < 30 && b > N; i++) { a += (1.75 - a) * 0.12 + (r() - 0.5) * 0.12; b -= 0.12 + r() * 0.2; dot(a, 0.0035, b, 0.012 + r() ** 3 * 0.05); } items.push(G.mesh(d, { decal: true })); }
  let rang = 0; let signed = false; const took = (E) => { if (E.d.slip) return; E.d.slip = true; lie.on = false; E.carry([S.slip], { at: [0.2, -0.2, -0.5], k: 1, ry: 0.15 }); snd.play('unfold', { v: 0.4, take: 1 }); E.d.slipCard(); E.d.A.whisper(SAYS.slip); E.d.A.whisper(SAYS.young); both(E); E.d.goal.set(goalOf(R.kind)); }; const both = (E) => { if (E.d.slip && E.d.ledger) E.d.A.whisper(SAYS.ledger); };
  const see = [[-1.42, 'ledger'], [-0.55, 'bell'], [0.78, 'slip']];
  return Object.assign(S, { items, walls, ports: { in: E0.ports.in, out: { x: 0, z: N, ry: 0, w: 2.2, h: 2.4 } }, lights: hazy(L, 8).map((l) => ({ ...l, cast: false })), next: { out: 'shelves' },
    enter(E) { if (!E.d.ringing) return; E.d.ringing = false; signed = true; E.d.A.tell('The bell stops when you come in. There’s nobody at the counter, and somebody’s written another line in the ledger.'); E.d.A.whisper('Good. Go home, then.'); },
    step(E, dt) {
      E.d.A.step(); E.d.tick(dt); const { cam } = E; if (!E.d.slip && cam.z < z) took(E); if (dist(cam, -w, -1.28) < 2.3 && Math.abs(bearing(cam, -w, -1.28)) < 0.6) { E.d.A.tell('The board says that 300,118 umbrellas were handed in last year, and 3,702 of them were collected.'); E.d.A.whisper('3,703.'); }
      // Whichever of the three she's looking at.
      let b = null; for (const [x, id] of see) { const a = Math.abs(bearing(cam, x, z + 0.1)); if (dist(cam, x, z) < 1.75 && a < 0.7 && (id !== 'slip' || !E.d.slip) && (id !== 'bell' || rang < 2) && (!b || a < b.a)) b = { a, id }; }
      if (!b) { E.offer(E.d.slip ? 'READ THE SLIP' : null, () => E.d.slipCard()); return; }
      if (b.id === 'slip') E.offer('TAKE THE SLIP', () => took(E)); else if (b.id === 'ledger') E.offer('READ THE LEDGER', () => { snd.play('pageturn', { v: 0.25, take: 1 }); E.d.card(signed ? 'signed' : 'ledger'); E.d.ledger = true; both(E); }); else E.offer('RING THE BELL', () => { rang += 1; snd.play('deskbell', { v: 0.55, take: 0, pan: panOf(bearing(cam, -0.55, z)) }); E.d.A.tell('Nobody comes.'); });
    }, leave(E) { E.offer(null); if (E.cam.z < z) took(E); } });
}

// ───────────────────────── on the way down ─────────────────────────
// A board on the wall of a tunnel: an arrow, and lines. What it says comes up on the screen when she's close to it.
function board(G, S, at, text, hint) {
  const q = make(); const P = put(...at, 0, 0, 0.78); const b = (x, y, w, h2, mat, sh, d) => q.quad(mat, P(x - w / 2, y - h2 / 2, d), P(x + w / 2, y - h2 / 2, d), P(x + w / 2, y + h2 / 2, d), P(x - w / 2, y + h2 / 2, d), { sh }); q.box('dark', ...P(0, 0, 0.012), Math.abs(Math.cos(at[3])) > 0.5 ? 1.01 : 0.03, 0.33, Math.abs(Math.cos(at[3])) > 0.5 ? 0.03 : 1.01, { sh: 2, faces: 'nsewtb' }); b(0, 0, 1.24, 0.36, 'white', 1.05, 0.03); b(-0.1, 0.06, 0.66, 0.06, 'dark', 3, 0.033); b(-0.22, -0.06, 0.42, 0.045, 'dark', 3, 0.033);
  const A = [[0.42, 0.13], [0.42, -0.02], [0.35, -0.02], [0.455, -0.14], [0.56, -0.02], [0.49, -0.02], [0.49, 0.13]].map(([x, y]) => P(x, y, 0.033)); for (const [i, j, k] of [[0, 1, 5], [0, 5, 6], [2, 3, 4]]) q.tri('dark', A[i], A[j], A[k], [0, 0], [0.1, 0], [0, 0.1], 3);
  S.items.push(G.mesh(paint(q, Object.assign([{ x: at[0] * 0.3, y: 2.3, z: at[2] + 0.4, i: 1.2, k: 0.25 }], { amb: 0.12 })), { cast: false })); const f = S.step; S.step = (E, dt, now) => { f?.call(S, E, dt, now); E.d.A.step(); E.d.tick(dt); if (dist(E.cam, at[0], at[2]) < 3.4) { E.d.A.tell(text); if (hint) E.d.A.whisper(hint); } }; return S;
}

// ───────────────────────── the hall ─────────────────────────
const HALF = ['January to June', 'July to December']; const FINALE = { hat: 'The straw hat’s picked up off the rail, and it turns around. There’s nobody holding it.', gap: 'The small umbrellas are pushed apart, down where the face of a four-year-old would be. There’s nobody behind them.', on: 'They sigh, and then they go on to the counter.' };
function place(E0, R) {
  const { G } = E0; ready(G); const S = hall(G, { ...R.slip, kind: R.kind, seed: R.seed }); const Z = S.spot; const { slip } = R; const calm = E0.calm; const soft = gentle(); let has = false; let sway = 0; let train = 7; let on = 0; let t = 0; let out = 0; let shown = ''; let drop = 3; let told = 0; let hat = 0; let rock = 0; const more = S.more; S.far = (v) => { for (const it of S.items) it.away = v; }; S.more = (ms) => { const done = more(ms, E0); if (done) S.far(true); return done; };
  // The door that goes back up.
  const at = { x: Z.doorX, y: 0, z: Z.doorZ, ry: -Z.side * Math.PI / 2 }; const leaf = door(G, { x: at.x, z: at.z, ry: at.ry }, at); leaf.leaf = null; leaf.tint = leaf.hand.tint = [0.8, 0.8, 0.8]; const D = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, q: 1, shut: 0, push: 0, secs: 1.1 };
  { const m = make(); const P = (a, y, c) => [Z.doorX + Z.side * c, y, Z.doorZ + a]; const L = Object.assign([{ x: Z.doorX + Z.side * 1.2, y: 2.3, z: Z.doorZ, i: 1.6, k: 0.2 }], { amb: 0.08 }); const q = (mat, p, n, sh) => m.quad(mat, ...p.map((v) => P(...v)), { sh, n }); for (const s of [-1, 1]) q('block', [[s * 0.5, 0, 0], [s * 0.5, 0, 2.6], [s * 0.5, 2.5, 2.6], [s * 0.5, 2.5, 0]], null, 1); for (let i = 0; i < 7; i++) { const [y, c] = [i * 0.17, 0.7 + i * 0.27]; q('concrete', [[-0.5, y, c], [0.5, y, c], [0.5, y + 0.17, c], [-0.5, y + 0.17, c]], null, 0.6); q('screed', [[-0.5, y + 0.17, c], [0.5, y + 0.17, c], [0.5, y + 0.17, c + 0.27], [-0.5, y + 0.17, c + 0.27]], null, 1); } q('screed', [[-0.5, 0, 0], [0.5, 0, 0], [0.5, 0, 0.7], [-0.5, 0, 0.7]], null, 1); q('concrete', [[-0.5, 2.5, 0], [0.5, 2.5, 0], [0.5, 2.5, 2.6], [-0.5, 2.5, 2.6]], null, 0.7); q('block', [[-0.5, 0, 2.6], [0.5, 0, 2.6], [0.5, 2.5, 2.6], [-0.5, 2.5, 2.6]], null, 1); m.two = [...m.parts.values()].map((l) => [l, 0, l.length]); S.items.push(leaf, leaf.hand, G.mesh(paint(m, L), { cast: false })); S.known = S.items.length; }
  const half = (s) => HALF[s === slip.late ? 1 : 0];
  // The sign that she's closest to: the end of a row, or the plate over her head.
  const sign = (E) => {
    const { cam } = E; const i = Math.round((rowZ(0) - cam.z) / (rowZ(0) - rowZ(1))); const ax = Math.abs(cam.x); const s = cam.x < 0 ? -1 : 1; const lookX = Math.sin(cam.yaw); if (i < 0 || i >= ROWS) return '';
    if (ax < AISLE + 0.6 || (ax < AISLE + 5 && Math.abs(cam.z - CENTER) < 5.2)) { if (Math.abs(lookX) < 0.45) return `${slip.years[i]}.`; const e = lookX < 0 ? -1 : 1; return `${slip.years[i]}, ${half(e)}.`; }
    if (ax > LONG) return ''; const k = clamp(Math.floor((ax - AISLE) / 3), 0, 5); if (cam.z > rowZ(0) + 0.3) return ''; return `${MONTHS[monthAt(slip, s, k)]}.`;
  };
  // ── whoever's been looking ──
  // They come from the back of the hall, along the wall, and then down the other side of her rack to the counter. at(u): where they are after u meters.
  let run = null; const LANE = 1.05; const START = 13; const path = (s) => { const [x0, z0, x1] = [Z.side * (LONG + 0.7), Z.z + s * LANE, Z.side * 1.3]; const L1 = START; const L2 = L1 + LONG + 0.7 - 1.3; const L3 = L2 - z0; return { L2, L3, at: (u) => (u < L1 ? [x0, z0 - (L1 - u)] : u < L2 ? [x0 - Z.side * (u - L1), z0] : [x1 * Math.max(0, 1 - (u - L2) / 4), Math.min(0, z0 + (u - L2))]), on: (u) => u >= L1 && u <= L2 }; };
  const finale = (E, dt) => {
    const { cam } = E; const A = E.d.A; if (!run) { if ((hat && t > hat + 6.5) || t > has + 20) { run = { ph: 'pa', t: 0, u: 0, called: 0 }; snd.play('pachime', { v: soft ? 0.25 : 0.4, take: 1, far: 2400 }); } return; } run.t += dt;
    if (run.ph === 'pa') { if (run.t > 5.4 && !run.said) { run.said = 1; snd.play('pavoice', { v: soft ? 0.25 : 0.4, take: 2, far: 2400 }); E.S.say(PA.girl, { ms: 9000 }); } if (run.t > 14.6) { Object.assign(run, { ph: 'run', t: 0, side: cam.z > Z.z ? -1 : 1, v: 4.3 }); run.way = path(run.side); run.snd = snd.loop('umbRun', { v: 0.02, far: 3200 }); A.tell('Somebody’s running. They’re coming from the back of the hall.'); } return; }
    if (run.ph === 'bell') return; const W2 = run.way; const p = W2.at(run.u); const d = dist(cam, ...p); const loud = (soft ? 0.5 : 0.85) * clamp(3.2 / (1.4 + d), 0.03, 1);
    if (run.ph === 'stop') {
      const k = ease((run.t - 1) / 1.1) * (1 - ease((run.t - 8.2) / 1)); S.part(run.at, k); if (run.hat) S.lift(k, run.side); if (run.t > 0.9 && !run.n) { run.n = 1; snd.play('umbHang', { v: soft ? 0.18 : 0.3, pan: panOf(bearing(cam, ...p)), take: 1, rate: 0.9 }); A.tell(run.hat ? FINALE.hat : FINALE.gap); }
      if (run.t > 5.6 && run.n === 1) { run.n = 2; A.whisper(SAYS.up); } if (run.t > 9.4) { S.part(null, 0); if (run.hat) S.lift(0, 1); snd.play('umbSigh', { v: 0.5, pan: panOf(bearing(cam, ...p)) }); A.tell(FINALE.on); Object.assign(run, { ph: 'run', v: 2.1, called: 3, step: 0.5 }); } return;
    }
    const was = run.u; run.u += run.v * dt; if (W2.on(run.u) && !calm) S.brush(p[0], t); run.snd?.set({ v: loud, pan: panOf(bearing(cam, ...p)) });
    if (run.step != null && (run.step -= dt) <= 0) { run.step = 0.46; snd.play('umbStep', { v: loud * 0.9, pan: panOf(bearing(cam, ...p)) }); }
    if (run.called === 1 && W2.on(run.u) && !run.stop) { run.hat = Math.abs(cam.x - Z.x) < 2.2 && Math.abs(p[0]) > Math.abs(Z.x); run.stop = run.hat ? Math.abs(Z.x) : peekAt(Z.hook, Math.abs(cam.x), Math.abs(p[0])); } if (run.stop && Math.abs(p[0]) <= run.stop + 0.04) { run.at = run.stop * Z.side; run.stop = 0; Object.assign(run, { ph: 'stop', t: 0, n: 0, called: 2 }); run.snd.stop(0.08); run.snd = null; A.drop(); A.tell('They stop, right across from you.'); return; }
    if (!run.past && W2.on(run.u) && Math.abs(p[0]) < Math.abs(cam.x) + 0.3 && !run.called) { run.past = 1; A.tell(calm ? 'They run past you on the other side of the rack.' : 'They run past you on the other side of the rack, and they knock all of the umbrellas out of the way.'); }
    if (was < W2.L2 && run.u >= W2.L2 && !run.called) A.tell('They’re running to the counter.');
    if (run.u >= W2.L3) { run.snd?.stop(0.6); run.ph = 'bell'; run.step = null; E.d.ringing = true; E.d.goal.set('Go home.'); A.tell('Somebody’s ringing the bell at the counter, and they don’t stop.'); A.whisper(SAYS.mom); A.whisper(SAYS.out); }
  };
  const take = (E) => { has = t; E.d.has = true; S.mine.on = false; E.carry([S.held], { at: [0.3, 0.1, -0.62], k: 0.86, ry: 0.4, rx: -0.25 }); snd.play('umbshut', { v: 0.3, take: 0 }); for (const n of [0, 1, 2]) snd.play('drip', { v: 0.4, at: n * 0.23 }); E.d.A.drop(); E.d.A.whisper(SAYS.wet); E.d.A.tell('There’s a child’s straw hat next to it, with a tag of its own.'); E.d.goal.clear(); on = 0; train = Infinity; E.d.bed?.set({ v: 0.12 }); };
  const S1 = Object.assign(S, { ports: { in: { x: 0, z: 0, ry: Math.PI, w: 2.2, h: 2.4 } }, people: [], sound: 'tile', env: { amb: 0.04, fogK: 0.0105, fogC: 0.035, fogS: 0.006, snow: 0 },
    info: () => ({ sway, train, shown, has, run: run && { ph: run.ph, u: run.u, called: run.called, t: run.t }, hat, t }),
    enter(E) { S.far(false); E.d.goal.got(); if (!t) E.d.A.tell('It’s quiet in here. It’s all umbrellas, and there’s a year at the end of each row.'); },
    leave(E) { E.offer(null); run?.snd?.stop(0.3); if (run && run.ph !== 'bell' && run.ph !== 'pa') { run.ph = 'bell'; E.d.ringing = true; E.d.goal.set('Go home.'); } },
    step(E, dt) {
      const { cam } = E; t += dt; const A = E.d.A; A.step(); E.d.tick(dt); const near = Math.hypot(cam.x - Z.x, cam.z - Z.z);
      // ── a train goes over, once, and it's quiet after that ──
      train -= dt; if (train <= 0) { train = Infinity; on = 14; snd.play('overhead', { v: soft ? 0.4 : 0.6 }); A.tell(calm ? 'A train goes over.' : 'A train goes over, and all of them swing a little.'); } if (on > 0) on -= dt; const go = on > 0 ? ease((14 - on) / 4) * ease(on / 7) : 0; sway += ((calm ? 0 : go * 0.055) - sway) * Math.min(1, dt * 1.5); if (sway < 0.0004) sway = 0; S.tick(E, t, sway);
      // ── the one on the floor ──
      const [ox, oz] = S.openAt; const od = dist(cam, ox, oz); if (!rock && od < 11) { rock = t; } if (rock && t - rock < 16) { const u = t - rock; const a = calm ? 0 : 0.16 * Math.exp(-u / 5) * Math.sin(u * 3.1); S.open.m = mat4.at(ox, Math.abs(a) * 0.2, oz, 0.6, 0, a); } if (od < 5.5) { A.tell(calm ? 'There’s a child’s umbrella on the floor, and it’s open.' : 'There’s a child’s umbrella open on the floor, and it’s still rocking.'); }
      // ── what's said ──
      const now = sign(E); if (now && now !== shown && !A.busy && !run) { shown = now; E.S.say(now, { ms: now.length < 6 ? 1500 : 2400 }); }
      if (!has && dist(cam, 0, CENTER) < 4.6) A.tell('The drops stop here. It’s the handle of an umbrella, and it’s as thick as a tree. The ceiling’s the rest of it.');
      if (!has) { if (near < 8) { drop -= dt; if (drop <= 0) { drop = 1.9; snd.play('drip', { v: 0.6 * clamp(1.6 / (1 + near * 0.5), 0, 1), pan: panOf(bearing(cam, Z.x, Z.z)) }); if (near < 5) A.tell('Something’s dripping.'); } } if (t > 35) A.whisper(SAYS.far(slip.year)); if (t > 100 && t > told + 24) { told = t; const dz = cam.z - Z.z; const lr = Z.side < 0 ? 'left' : 'right'; E.S.say(Math.abs(dz) < 1.7 ? `The dripping’s in this row, on the ${lr} as you come in.` : dz > 0 ? 'You can hear dripping, and it’s coming from further in.' : 'You can hear dripping, and it’s coming from closer to the entrance.', { ms: 4600 }); } }
      if (has && !out) finale(E, dt);
      // ── what she can do ──
      if (out) { move(D, dt); leaf.place(D.k, D.turn); if (t > out) { out = Infinity; E.end(E.d.result({ found: !!has, called: run?.called > 1 }), 1100); } return; }
      E.d.called = run?.called > 1; const d = dist(cam, Z.doorX, Z.doorZ); const facing = Math.abs(bearing(cam, Z.x, Z.z)) < 1.1;
      if (!has && near < 1.5 && facing) E.offer('TAKE YOUR UMBRELLA', () => take(E)); else if (!has && dist(cam, -0.6, CENTER + 0.6) < 2.6 && Math.abs(bearing(cam, -0.6, CENTER + 0.4)) < 0.7) E.offer('READ THE TAG', () => E.d.card('big'));
      else if (has && !hat && !run && near < 1.8 && facing) E.offer('READ THE TAG', () => { hat = t; snd.play('pageturn', { v: 0.2, take: 2 }); E.d.card('hat'); recall.find('umbrella', 'hat'); });
      else if (has && run && !run.called && !run.past && (run.said || run.ph === 'run') && Math.abs(cam.x) > AISLE - 0.5) E.offer('CALL OUT', () => { run.called = 1; E.W.say('Hey! I’m over here!'); });
      else if (d < 1.7 && Math.abs(bearing(cam, Z.doorX, Z.doorZ)) < 0.9 && run?.ph === 'bell') E.offer('GO UP', () => { E.offer(null); out = t + 1.5; E.unlatch(D, 1, 0.7); }); else { if (d < 1.7 && !has) A.whisper(SAYS.back); if (!has) E.offer('READ THE SLIP', () => E.d.slipCard()); else E.offer(null); }
      if (E.d.clock > 1080) { E.d.clock = -1e9; out = 0.01; }
    } });
  { const m = make(); mine_(m, R.kind); S1.held = G.mesh(paint(m, Object.assign([{ x: 0.5, y: 0.5, z: 0.8, i: R.kind === 'black' ? 4 : 3, k: 0.2 }], { amb: 0.3 }))); }
  return S1;
}

// ───────────────────────── all of it ─────────────────────────
const setup = (spec) => { const seed = spec.seed || 1; const year = spec.year || 2004; const slip = slipOf(seed, year); const kind = spec.kind || kindOf(seed); const tags = tagsOf({ year, slip, kind }); tags.signed = { t: 'The last two lines', when: `11:31. A girl, four. ${slip.date}.`, where: 'Collected at 12:04.', n: '', plain: true }; return { seed, year, slip, kind, tags, order: orderOf(seed) }; };
export function umbrellaWidget(io, spec) {
  const R = setup(spec); const { seed } = R; const r = dice(seed + 9); r(); const turn = r() < 0.5 ? 1 : -1; const turn2 = r() < 0.5 ? 1 : -1; const [l1, l2] = [10 + Math.floor(r() * 4), 6.5 + Math.floor(r() * 3)]; const skin = r() < 0.5 ? 'tiled' : 'block'; const lamp = r() < 0.6 ? 'strip' : 'cage'; const next = (S, id) => { S.next = { out: id }; return S; };
  return maze(io, spec, {
    label: 'A station, a long way down.', start: 'pass', speed: 1.75, from: { x: 0.2, z: -1.4, yaw: 0, pitch: -0.02 }, glass: null,
    segs: {
      pass: (E) => board(E.G, next(tunnel(E.G, { len: l1, mouth: 'door', end: 'door', skin, lamp, seed, day: false }), 'one'), [-1.17, 1.95, -l1 + 0.02, 0], 'LOST PROPERTY, B2. The arrow points down.'),
      one: (E) => next(stair(E.G, { up: false, turn, day: false, skin, seed }), 'mid'),
      mid: (E) => { const S = board(E.G, next(tunnel(E.G, { len: l2, mouth: 'door', end: 'door', skin: 'block', lamp: 'cage', seed: seed + 2, day: false }), 'two'), [1.17, 1.95, -l2 + 0.02, 0], 'LOST PROPERTY, B3. The arrow points down.', SAYS.down); const f = S.enter; S.enter = (E1, from) => { f?.call(S, E1, from); if (E1.d.called2 || E1.d.has) return; E1.d.called2 = true; snd.play('pachime', { v: 0.35, take: 0, far: 2400 }); snd.play('pavoice', { v: 0.35, take: 1, far: 2400, at: 4.6 }); E1.d.A.tell(PA.found); }; return S; },
      // When she's got it, she can go back this way as well, and the stairs are the end of it.
      two: (E) => { const S = next(stair(E.G, { up: false, turn: turn2, day: false, skin: 'raw', seed: seed + 4 }), 'desk'); const f = S.step; S.step = (E1, dt, now) => { f?.call(S, E1, dt, now); E1.d.tick(dt); if (E1.d.has && !E1.over) E1.end(E1.d.result({ found: true, called: !!E1.d.called, back: true }), 1100); }; return S; },
      desk: (E) => counter(E.G, R), shelves: (E) => aisles(E, R), hall: (E) => place(E, R),
    }, all: ['pass', 'one', 'mid', 'two', 'desk', 'shelves', 'hall'],
    begin(E) {
      drone.set(null, 2); E.d.A = aside(E.W, E.S); E.d.goal = goal(E); E.d.goal.set('Find the lost and found.'); const C = cards(E, R); E.d.card = (id) => { E.d.bag ||= id === 'mine'; C.show(id); }; E.d.slipCard = () => { snd.play('pageturn', { v: 0.18, take: 2 }); C.show('slip', R.kind); }; E.d.result = (o) => ({ kind: R.kind, date: R.slip.date, year: R.slip.year, bag: !!E.d.bag, ...o }); E.d.clock = 0; let bell = 0;
      // What goes on wherever she is: the goal, the tag that she's reading, and the bell at the counter.
      E.d.tick = (dt) => { E.d.clock += dt; E.d.goal.step(dt); C.step(dt); if (E.d.ringing && (bell -= dt) <= 0) { bell = 0.7 + Math.random() * 1.5; const hall1 = E.cur.id === 'hall'; snd.play('deskbell', { v: (gentle() ? 0.6 : 1) * (hall1 ? 0.2 : 0.42), take: Math.random() < 0.5 ? 0 : 1, far: hall1 ? 1500 : 2600, pan: panOf(bearing(E.cam, 0, 6)) }); } };
      E.d.bed = snd.loop('inside', { v: 0.4 }); snd.ready('overhead', 'unfold', 'umbshut', 'deskbell', 'drip', 'pageturn', 'tile', 'open', 'handle', 'umbHang', 'pachime', 'pavoice', 'writing', 'handset', 'line'); E.V.onEnd(() => { E.d.bed?.stop(0.5); E.d.buzz?.stop(0.2); });
    },
  });
}

// ───────────────────────── in words ─────────────────────────
// What there is in each of the aisles: which tags she can read, and what else she can do in there.
const READS = { coats: ['raincoat', 'coat'], shoes: ['small', 'heel'], boxes: ['box'], phones: ['phone'], glasses: ['frames'], bags: ['mine'], teeth: ['teeth', 'ring'], canes: ['leg', 'mask'], letters: ['form'], places: ['boy'] };
const SEEN = {
  coats: 'They’re on two rails, and the low one’s only got small coats on it.', shoes: 'They’ve been sorted by size, and they go down to the ones that are for a baby.', boxes: 'They’re cardboard, and all of them have got tags.', phones: 'They’re standing up in rows, with a tag on each.',
  glasses: 'There are hundreds of them.', bags: 'They’re on hooks, and they’ve got names on the inside.', teeth: 'The teeth are in cups with water in them. There’s a board over them with wedding rings on hooks.', canes: 'The canes are on a rail, and there are crutches and legs under them.', letters: 'It’s letters in pigeonholes. They’ve got stamps on them, and they’ve never been mailed.', places: 'It’s beds.',
};
export function umbrellaText(io, spec = {}) {
  return new Promise((resolve) => {
    const R = setup(spec); const { seed, slip, kind, tags, order } = R; const r = dice(seed + 9); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('LOST PROPERTY', [say, acts])); let aim = 'Find the lost and found.'; const W2 = flatWhisper; const drip = () => snd.play('drip', { v: 0.5 });
    const show = (lines, list) => { clear(say); clear(acts); say.append(...[flatGoal(aim), ...lines].filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...list.filter(Boolean).map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const finish = (o) => { clear(io.stage); resolve({ kind, date: slip.date, year: slip.year, bag: did.has('mine'), ...o }); }; const tag = (id) => [inWords(tags[id], id === 'slip' ? kind : null), tags[id].says ? W2(tags[id].says) : null];
    const start = () => show(['There’s a sign on the tiles. LOST PROPERTY, B2. The arrow points down.'], [['GO DOWN', () => { snd.play('tile', { v: 0.5 }); snd.play('pachime', { v: 0.3, take: 0, far: 2400 }); show(['There’s nothing on B2 except for a hallway and another sign. LOST PROPERTY, B3. The arrow points down.', W2(SAYS.down), PA.found], [['GO DOWN', () => desk()]]); }]]);
    const did = new Set();
    const desk = (more = []) => show(more.length ? more : ['There’s a counter with a lamp, a bell and a ledger on it. The flap’s up, and there’s nobody there. The counter’s wet in one place, and there are drops on the floor that go around it and in.', 'The board on the wall says that 300,118 umbrellas were handed in last year, and 3,702 of them were collected.', 'There’s a slip of paper, too, and it’s been filled in already.'], [!did.has('bell') && ['RING THE BELL', () => { did.add('bell'); snd.play('deskbell', { v: 0.55, take: 0 }); desk(['It’s a loud bell. Nobody comes.']); }], !did.has('ledger') && ['READ THE LEDGER', () => { did.add('ledger'); desk(tag('ledger')); }], ['TAKE THE SLIP', () => { snd.play('unfold', { v: 0.4, take: 1 }); aim = goalOf(kind); show([...tag('slip'), W2(SAYS.slip), W2(SAYS.young), did.has('ledger') ? W2(SAYS.ledger) : null], [['GO IN', () => aisle(0)]]); }]]);
    // ── the shelves ──
    let called = false; const dark = 4 + Math.floor(r() * 2);
    const aisle = (i, more = null, lit = false) => {
      const k = order[i]; const on = [i === 9 ? 'GO THROUGH' : 'GO ON', () => (i === 9 ? years() : aisle(i + 1))]; const next = order[i + 1];
      if (i === dark && !lit) { show(['The light goes off in the next aisle just before you get there. It’s dark, and there’s a cord hanging down.'], [['PULL THE CORD', () => { snd.play('umbCord', { v: 0.6 }); aisle(i, null, true); }]]); return; }
      const read = READS[k].filter((id) => !did.has(id)).map((id) => [id === 'form' ? 'READ IT' : READS[k].length > 1 ? `READ THE ${{ raincoat: 'SMALL COAT', coat: 'GRAY COAT', small: 'SMALL SHOE', heel: 'BIG SHOE', teeth: 'TEETH', ring: 'RING', leg: 'LEG', mask: 'CANVAS BAG' }[id]}’S TAG` : 'READ THE TAG', () => { did.add(id); snd.play('pageturn', { v: 0.2, take: 2 }); const f = { mine: 'bag', mask: 'mask' }[id]; if (f) recall.find('umbrella', f); aisle(i, tag(id), true); }]);
      const list = [...read, k === 'phones' && !did.has('answer') && ['ANSWER IT', () => { did.add('answer'); snd.play('handset', { v: 0.5, take: 0 }); snd.play('umbSigh', { v: 0.5, far: 1100, take: 1 }); aisle(i, [W2(SAYS.phone), 'Somebody’s breathing. It’s coming out of the phone, and it’s coming from the next aisle.', 'They hang up.'], true); }], i > 0 && i < 8 && !called && ['CALL OUT', () => { called = true; snd.play('umbSigh', { v: 0.6, far: 2600 }); aisle(i, [W2(SAYS.hello), 'It goes quiet in the next aisle.', 'Somebody sighs, and then they go on looking.'], true); }], on];
      if (more) { show(more, list); return; } if (i === 0) snd.play('umbHang', { v: 0.4 });
      show([`${SIGN[k]}.`, SEEN[k], i ? null : 'There are drops of water on the floor, and they go down the aisle.', LEFT[k], k === 'phones' ? 'Another one starts, on the bottom shelf.' : null, k === 'glasses' ? 'You look back from the end of the aisle, and all of them are facing you.' : null, k === 'glasses' ? W2(SAYS.glasses) : null, k === 'places' ? 'The blanket on one of the low ones has been pushed back. There’s a caramel next to the cup, and somebody’s taken the tag off the string.' : null, k === 'places' ? W2(SAYS.places) : null, i === dark ? 'There’s another click, and the light goes off in the aisle that you just came out of.' : null, i === dark ? W2(SAYS.cord) : null, i === 3 ? W2(SAYS.low) : null, next ? HEARD[next] : 'It’s quiet in the next one.'], list);
    };
    // ── the hall ──
    const near = [slip.row - 4 - Math.floor(r() * 3), slip.row, slip.row + 2 + Math.floor(r() * 2)].map((i) => clamp(i, 0, ROWS - 1)).filter((i, n, l) => l.indexOf(i) === n);
    const years = (no) => show([no || 'It’s a hall, and it’s all umbrellas. They hang from rails with a tag on each of them, and there’s a year at the end of each row.', no ? null : 'There’s a child’s umbrella open on the floor, and it’s still rocking.', `The slip says ${slip.date}. The drops go straight on, down the middle.`], near.map((i) => [`${slip.years[i]}`, () => (i === slip.row ? middle() : years(`They’re from ${slip.years[i]}. ${i < slip.row ? 'Yours has to be further in.' : 'They’re made of paper. You’ve gone too far.'}`))]));
    const middle = () => { snd.play('overhead', { v: 0.5 }); show(['On the way there you have to go around something in the middle of the hall. It’s the handle of an umbrella, and it’s as thick as a tree. The ceiling’s the rest of it. The drops stop here.', 'A train goes over, and thousands of umbrellas swing a little.'], [['READ THE TAG', () => show(tag('big'), [['GO ON', () => half()]])], ['GO ON', () => half()]]); };
    const half = (no) => show([no || `This is the row for ${slip.year}. The ones on the low rail are small, and they’ve got ears.`, `The slip says ${slip.date}.`], HALF.map((n, i) => [n.toUpperCase(), () => ((slip.side === slip.late) === !!i ? find() : half(`You read the tags as far as ${i ? 'December' : 'June'}, and none of them are yours.`))]));
    const find = () => { drip(); show([`Something’s dripping under the plate for ${slip.month}.`, `It’s your umbrella, ${HERS[kind]}. It’s got a piece of the rail to itself, and there’s a puddle under it.`], [['TAKE YOUR UMBRELLA', () => { snd.play('umbshut', { v: 0.3, take: 0 }); aim = null; show(['The handle’s cold, and water runs down your sleeve.', W2(SAYS.wet), 'There’s a child’s straw hat next to it, with a tag of its own.'], [['READ THE TAG', () => { recall.find('umbrella', 'hat'); show(tag('hat'), [['PUT IT BACK', () => girl()]]); }], ['LEAVE IT', () => girl()]]); }]]); };
    const girl = () => { snd.play('pachime', { v: 0.35, take: 1, far: 2400 }); show(['There’s a chime, a long way off, and then a voice.', PA.girl, 'Somebody starts running at the back of the hall. They’re coming down the other side of your rack.'], [['CALL OUT', () => { snd.play('umbHang', { v: 0.3 }); show([W2('Hey! I’m over here!'), 'They stop, right across from you.', FINALE.hat, W2(SAYS.up), FINALE.on], [['WAIT', () => ringing(true)]]); }], ['LET THEM GO BY', () => { show(['They run past you, and all of the umbrellas get knocked out of the way.'], [['WAIT', () => ringing(false)]]); }]]); };
    const ringing = (told) => { snd.play('deskbell', { v: 0.3, take: 0, far: 1500 }); snd.play('deskbell', { v: 0.3, take: 1, far: 1500, at: 1.2 }); aim = 'Go home.'; show(['Somebody’s ringing the bell at the counter, and they don’t stop.', W2(SAYS.mom), 'There’s a door at the end of this row, with stairs behind it.'], [['GO UP', () => finish({ found: true, called: told })], ['GO BACK TO THE COUNTER', () => { snd.play('pageturn', { v: 0.25, take: 1 }); show(['The bell stops when you come in. There’s nobody at the counter, and somebody’s written another line in the ledger.', inWords(tags.signed), W2('Good. Go home, then.')], [['GO UP', () => finish({ found: true, called: told, back: true })]]); }]]); };
    start();
  });
}
