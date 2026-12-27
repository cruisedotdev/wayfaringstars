// The aquarium (Agnes Khan's horror; docs/khan/HORROR17.md §5, HORROR18.md). It's after closing time, and the shop at the other end of it has got her student card. It only goes one way.
//
//   tankWidget(io, spec)   spec: { seed, bot, fallback, dorm } → { card: she's got it, long: how many seconds she was next to the long tank, kept: 'knock' | 'waited', ate, read: [which signs] }
//   tankText(io, spec)     the same in words
//
// Pieces for maze.js, in this order: the ticket hall, three places in any order (small tanks · touch pools · jellyfish), the shop that's closed (tank_halls.js), a tunnel, stairs around a tank, the filters,
// a hall with her own things in it (tank_below.js), a corner, the long tank, another corner, a room with a window in its floor, her own tank from the outside, where the food's made, her own tank from the
// inside, the shop (tank_deep.js), and the corridor at home.
//
// Three things hold it together. The fish know first: they all look one way, or they leave, and a few seconds later something happens. It's always true, and nothing in here happens without it (omen in tank_set.js;
// where there's nothing alive it's the soft ones in the shop, and the ones that are painted on the wall). There's less glass in each hall, and it's wetter each time. And she's the one that's in the tank.
//
// It's slow (HORROR18.md §8). Only one thing happens at a time, and nothing starts until it's been quiet for twenty seconds, or for ten near the end (calm). If she's gone before then, it doesn't happen.
// There's nobody in here: no visitors, no shadows and no breathing. The ones that come to look at her are fish.
//
// Almost everything's blue, and there are hardly any lamps: the light's painted on (bake in stands.js), and it moves because the net that comes through the water does (Net in tank_kit.js). The animals are in tank_life.js.
import { h, clear, btn, win } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { make } from '../gear.js';
import { at } from '../models.js';
import { lampsOf } from '../stands.js';
import { hall, leaf, doorway, DW, DH } from '../halls.js';
import { flatWhisper } from '../whisper.js';
import { glances } from '../glance.js';
import { goal, flatGoal } from '../goal.js';
import { pa, flatPa } from '../pa.js';
import { recall } from '../recall.js';
import { still } from '../shimmer.js';
import { bearing, dist, gentle, panOf } from '../view.js';
import { dicer, shuffled, sheet, solid, Net } from './tank_kit.js';
import { AIR, BLUE, OW, OH, IN, materials, mine, omen, wallAt } from './tank_set.js';
import { foyer, windows, touch, jellies, closed, star } from './tank_halls.js';
import { tunnel, stairs, filters, things } from './tank_below.js';
import { long, plan, well, visit, staff, kept, shop, CARD, PEN, DRY } from './tank_deep.js';
import { SIGN } from './tank_signs.js';
export { star };

// Real recordings (README has where they're from), one after the other in one file.
snd.add({ tankclick: { file: 'tank18', v: 0.7, takes: [[0.1, 0.13], [0.38, 0.13], [0.66, 0.2]] }, tankclack: { file: 'tank18', v: 0.8, takes: [[1.01, 0.8]] }, tankcreak: { file: 'tank18', v: 0.6, takes: [[1.96, 1.9], [4.01, 1.6], [5.76, 1.6], [7.51, 1.4], [9.06, 2.9]] }, tankdip: { file: 'tank18', v: 0.6, takes: [[12.11, 1.4], [13.66, 1.3]] }, tankslop: { file: 'tank18', v: 0.7, takes: [[15.11, 2.3], [17.56, 1.6]] }, tankshutter: { file: 'tank18', v: 0.7, takes: [[19.31, 4]] }, tankdown: { file: 'tank18', v: 0.7, takes: [[23.46, 5.2]] }, tankup: { file: 'tank18', v: 0.7, takes: [[28.81, 2.6]] }, tankdrum: { file: 'tank18', v: 0.8, takes: [[31.56, 1.5]] }, tankpalm: { file: 'tank18', v: 0.5, takes: [[33.21, 0.8]] }, tankheart: { file: 'tank18', v: 0.9, takes: [[34.16, 0.74], [35.05, 0.74]] }, tankfruit: { file: 'tank18', v: 0.6, takes: [[35.94, 0.4]] }, tankpeel: { file: 'tank18', v: 0.5, takes: [[36.49, 2.6], [39.24, 2.6]] }, tankknock: { file: 'tank18', v: 0.8, takes: [[41.96, 1.6]] }, tankfill: { file: 'tank18', v: 0.5, takes: [[43.71, 8]] } });
const CARDGOAL = 'Get your card from the shop.'; const OUTGOAL = 'Get out of the tank.';

// A corner that's dark, so there's never anything of the one place to be seen from the next. door: there's one on the way in.
function elbow(G, side, glow = [0.3, 0.3], door = false) {
  materials(G); const [W, H] = [OW / 2, OH]; const [Z0, Z1] = [-1.5, -1.5 - OW]; const m = make(); const L = lampsOf(0.012); L.push({ x: 0, y: 1.5, z: 0.3, i: door ? 0 : glow[0], k: 0.4 }, { x: side * (W + 0.3), y: 1.5, z: (Z0 + Z1) / 2, i: glow[1], k: 0.4 }); const S = { items: [], people: [], env: { ...AIR }, sound: 'puddle' };
  sheet(m, 'tk-carpet', (u, v) => [u, 0, -v], [-W, W], [0, -Z1], [0, 1, 0]); sheet(m, 'tk-wall', (u, v) => [u, H, -v], [-W, W], [0, -Z1], [0, -1, 0], { sh: 0.45 }); wallAt(m, (u, v, c) => [-side * (W - c), v, -u], [0, -Z1], H, [side, 0, 0]); wallAt(m, (u, v, c) => [side * (W - c), v, -u], [0, -Z0], H, [-side, 0, 0]); wallAt(m, (u, v, c) => [u, v, Z1 + c], [-W, W], H, [0, 0, 1]);
  S.ports = { in: door ? { x: 0, z: 0, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false } } : IN(), out: { x: side * W, z: (Z0 + Z1) / 2, ry: -side * Math.PI / 2, w: OW, h: OH } }; if (door) { wallAt(m, (u, v, c) => [u, v, -0.03 - c], [-W, W], H, [0, 0, -1], { holes: [[-DW / 2, DW / 2, 0, DH]] }); doorway(m, 0, -0.03, Math.PI, { w: DW, h: DH }); S.items.push(leaf(G, S.ports.in, { x: 0, z: 0, ry: 0 }, { mat: 'gray' })); }
  S.items.push(mine(G, m, L)); S.lights = [{ x: side * W * 0.7, y: 1.5, z: (Z0 + Z1) / 2, i: 0.12, k: 0.5, c: BLUE, fill: true }]; S.walls = [solid(-side * W, -side * (W + 0.3), Z1, 0), solid(side * W, side * (W + 0.3), Z0, 0), solid(-W - 0.3, W + 0.3, Z1 - 0.3, Z1), ...(door ? [solid(-W, -DW / 2, -0.06, 0.05), solid(DW / 2, W, -0.06, 0.05)] : [])]; return S;
}

// ───────────────────────── all of it ─────────────────────────
export function orderOf(seed) { const r = dicer(seed + 3); r(); return { three: shuffled(['windows', 'touch', 'jellies'], r), extra: ['crates', 'bench', 'pool'][Math.floor(r() * 3)], sides: [1, 1, 1].map(() => (r() < 0.5 ? -1 : 1)) }; }
export const lineOf = (seed, dorm) => ['foyer', ...orderOf(seed).three, 'closed', 'tunnel', 'stairs', 'filters', 'things', 'turn1', 'long', 'turn2', 'well', 'visit', 'staff', 'kept', 'shop', ...(dorm === false ? [] : ['home'])];
const HUM = { foyer: 0.12, touch: 0.2, jellies: 0.18, closed: 0.12, tunnel: 0.26, stairs: 0.3, filters: 0.75, things: 0.2, turn1: 0.3, long: 0.4, turn2: 0.4, well: 0.42, visit: 0.24, staff: 0.18, kept: 0.05, shop: 0.12, home: 0 };
const AIRY = { windows: 0.3, touch: 0.16, jellies: 0.2, tunnel: 0.34, stairs: 0.24, foyer: 0.08, long: 0.05, well: 0.08, filters: 0.1 };

// What a sign says, up close, for anybody who can't read it off of the wall.
export const wordsOf = (T) => [h('b', T.t), T.sub && h('i', T.sub), ...(T.rows || []).map((l) => h('p', l)), T.foot && h('u', T.foot)].filter(Boolean);
function reader(E) { const el = h('div.tank-sign', { 'aria-live': 'polite' }); el.hidden = true; E.root.append(el); E.V.onEnd(() => el.remove()); let on = null; return { get on() { return on; }, show(q) { if (q === on) return; on = q; el.hidden = !q; if (q) el.replaceChildren(...wordsOf(q.T)); } }; }

export function tankWidget(io, spec) {
  const seed = (spec.seed || 1) % 100003; const { three, extra, sides } = orderOf(seed); const line = lineOf(seed, spec.dorm); const res = { card: false, long: 0, kept: null, ate: false, read: [] }; const soft = gentle();
  const to = (id) => { const i = line.indexOf(id); return { ...(i && id !== 'shop' ? { in: [line[i - 1], 'out'] } : {}), ...(i < line.length - 1 && id !== 'kept' ? { out: line[i + 1] } : {}) }; }; // the way out of her tank is the way into it, and it goes somewhere else then
  const glass = Object.fromEntries(three.map((q, i) => [q, 60 - i * 10])); let read = null; let aim = null; let god = null;
  // One thing at a time. calm: it's been quiet for long enough. busy: something's going on, and it takes this many seconds.
  const LATE = ['turn2', 'well', 'visit', 'staff', 'kept', 'shop', 'home']; const calm = (E) => E.t - (E.d.busy ?? -99) > (LATE.includes(E.cur.id) ? 10 : 20); const busy = (E, s) => { E.d.busy = Math.max(E.d.busy ?? 0, E.t + s); };
  const whisper = (E, ...l) => { busy(E, 3); E.W.say(...l); }; const say = (E, id, when, ...l) => { if (!when || E.d.said?.has(id) || !calm(E)) return; (E.d.said ||= new Set()).add(id); whisper(E, ...l); };
  const tell = (E, l, ms = 4200) => { busy(E, ms / 1000); E.S.say(l, { ms }); }; const later = (E, s, fn) => (E.d.later ||= []).push([E.t + s, fn, E.cur]);
  const fear = (s, o) => omen(s, { ...o, when: (E) => calm(E) && o.when(E), sign: (E) => { busy(E, (o.lead || 4) + 3); o.sign?.(E); }, do: (E) => { busy(E, o.long || 3); o.do(E); } }); // the fish, and then whatever it is. long: how many seconds that takes
  const near = (E, x, z, r, wide = 0.95) => dist(E.cam, x, z) < r && Math.abs(bearing(E.cam, x, z)) < wide; const pan = (E, x, z) => panOf(bearing(E.cam, x, z));
  const creak = (E, v = 0.4, more = {}) => snd.play('tankcreak', { v, pan: (Math.random() - 0.5) * 1.4, rate: 0.85 + Math.random() * 0.25, ...more });
  // A door that she goes home through, or outside.
  const goes = (s, label) => ({ x: s.ports.out.x, z: s.ports.out.z, r: 1.5, label, fn: (E) => { E.stop(); E.unlatch(s.ports.out.door); later(E, 0.9, () => E.end(res, 900)); E.d.off = true; } });

  const place = {
    foyer: (E) => { const s = foyer(E.G, seed); const { step } = s; s.step = (F, dt) => { step(F, dt); say(F, 'hello', F.t > 1.6, 'Hello? You called me about my card.'); }; return s; },
    windows: (E) => { const s = windows(E.G, seed, glass.windows); fear(s, { when: (F) => F.cam.z < -8, way: Math.PI, do: (F) => { for (let i = 0; i < 4; i++) snd.play('tankclick', { v: 0.5, far: 1500, at: i * 0.16, pan: pan(F, 0, 0) }); snd.play('tankclack', { v: 0.55, far: 1500, at: 0.7, pan: pan(F, 0, 0) }); tell(F, 'The turnstile clicks, back in the ticket hall.'); } }); return s; },
    touch: (E) => {
      const s = touch(E.G, seed, glass.touch, sides[0]); /* dip: where she'd put it in. (hand is taken: it's a light that maze.js puts next to her.) */ s.acts = [{ get x() { return s.dip?.x; }, get z() { return s.dip?.z; }, r: 9, label: 'PUT YOUR HAND IN', when: () => s.dip && !s.felt, fn: (F) => { const q = s.dip; s.felt = q.p; q.p.at = q.to; q.p.out = q.out; q.p.want = 1; busy(F, 4); snd.play('tankdip', { v: 0.5 }); later(F, 3.4, () => whisper(F, 'It’s warm. Aren’t you supposed to be cold?')); later(F, 7.5, () => { q.p.want = 0; }); } }];
      s.step = (F, dt) => { s.dip = null; for (const p of s.pools) { p.come += ((p.want || 0) - p.come) * (1 - Math.exp(-dt * 1.4)); const [dx, dz] = [F.cam.x - p.x, F.cam.z - p.z]; const a = Math.atan2(dz / p.b, dx / p.a); const [ex, ez] = p.E(a); if (dist(F.cam, ex, ez) < 0.8 && Math.abs(bearing(F.cam, p.x, p.z)) < 1) { const l = Math.hypot(ex - F.cam.x, ez - F.cam.z) || 1; const out = [(F.cam.x - ex) / l, (F.cam.z - ez) / l]; s.dip = { p, x: ex, z: ez, out, to: [ex - out[0] * 0.34, ez - out[1] * 0.34] }; } } }; const { fresh } = s; s.fresh = () => { fresh(); s.felt = null; for (const p of s.pools) p.want = 0; };
      fear(s, { when: (F) => F.cam.z < -5.2 && !s.pools.some((p) => p.want), way: () => -sides[0] * Math.PI / 2, do: (F) => { s.rock(); snd.play('tankslop', { v: 0.45, at: 0.5 }); tell(F, 'The water in both of the pools slops over the edge.'); } }); return s;
    },
    jellies: (E) => {
      const s = jellies(E.G, seed, glass.jellies, sides[1]); s.step = (F) => { if (s.gate && !s.shut.on && F.unseen('in', 1.2)) { s.shut.on = true; F.seal(s, 'in'); } }; const { fresh } = s; s.fresh = () => { fresh(); s.gate = false; };
      fear(s, { when: (F) => dist(F.cam, 0, 0) > 3.4, way: 0, do: (F) => { s.gate = true; creak(F, 0.35, { far: 1200 }); tell(F, 'Something heavy slides shut, close by.'); } }); return s;
    },
    closed: (E) => { // the soft ones turn around while she isn't looking, and then the shutter comes down
      const s = closed(E.G, seed, 30, sides[2]); const g = glances([{ box: s.flock, saw: 1.0, when: calm, do: (F) => { busy(F, 9); s.face(true); s.away = 0; } }]); s.step = (F, dt) => { g.step.call(s, F, dt); if (s.away != null && !s.down) { s.away += dt; if (s.away > 4) { s.down = true; s.lower(); snd.play('tankshutter', { v: 0.5 / (1 + dist(F.cam, 0, -7.5) * 0.12), pan: pan(F, -sides[2] * 1.9, -7.6) }); tell(F, 'The shutter goes down the rest of the way.'); } } }; const { fresh } = s; s.fresh = () => { fresh(); g.fresh(); s.away = null; s.down = false; }; return s;
    },
    tunnel: (E) => { const s = tunnel(E.G, seed); fear(s, { when: (F) => F.cam.z < -9, way: 0, leave: true, last: 15, long: 19, do: () => { s.pass(); snd.play('deep', { v: 0.42, rate: 0.72, far: 900 }); } }); return s; },
    stairs: (E) => {
      const s = stairs(E.G, seed); s.step = (F) => { say(F, 'floors', s.where() > 0.4, 'This building’s got two floors. I saw it from the street.'); };
      if (!soft) fear(s, { when: () => s.where() > 0.2 && s.where() < 0.7, way: 0, lead: 4.6, last: 7, long: 8, sign: () => { s.rise = true; }, do: () => { s.douse(); }, then: () => { s.rise = false; } }); return s;
    },
    filters: (E) => {
      const s = filters(E.G, seed); const D = s.ports.out.door; for (const q of s.signs) if (q.key === 'log') Object.assign(q, { label: 'READ THE LOG', find: 'log', after: (F) => whisper(F, 'Who wrote this? I’m not a pet.') });
      s.acts = [{ x: s.panel.x, z: s.panel.z, r: 1.5, label: 'TURN THE PUMPS BACK ON', when: () => s.off, fn: (F) => { s.off = false; D.shy = false; busy(F, 3); aim.got(); snd.play('switch', { v: 0.7 }); snd.play('tankup', { v: 0.6, at: 0.15 }); } }];
      fear(s, { when: (F) => F.cam.z < -5 && F.cam.z > -13.5 && !(D.k > 0.01), way: -Math.PI / 2, last: 9, sign: () => { D.shy = true; }, do: (F) => { s.off = true; snd.play('tankdown', { v: 0.6 }); tell(F, 'Both of the pumps stop.'); } }); return s;
    },
    things: (E) => { // the painted ones turn around while she isn't looking, and then her drum
      const s = things(E.G, seed); const g = glances([{ box: s.wall, saw: 1.2, when: (F) => calm(F) && F.cam.z < -6.5 && F.cam.z > -17, do: (F) => { busy(F, 7); s.flip(true); s.turned = 0; } }]); s.step = (F, dt) => { say(F, 'milk', near(F, -2.6, -9.6, 2.8), 'Those are my boots. I’m wearing my boots.'); g.step.call(s, F, dt); if (s.turned != null && !s.beaten) { s.turned += dt; if (s.turned > 4) { s.beaten = true; s.beat(); snd.play('tankdrum', { v: 0.45, pan: pan(F, -2.6, -4.2), far: 1600 }); tell(F, 'Your drum beats once, behind the glass.'); } } }; const { fresh } = s; s.fresh = () => { fresh(); g.fresh(); s.turned = null; s.beaten = false; }; return s;
    },
    turn1: (E) => elbow(E.G, 1, [0.24, 0.42], true), turn2: (E) => elbow(E.G, 1, [0.42, 0.2]),
    long: (E) => { // most of a minute of nothing, and then the small ones leave. After that it's only as much as she wants it to be
      const s = long(E, seed); s.acts = [{ get x() { return s.pane?.[0]; }, get z() { return s.pane?.[1]; }, r: 9, wide: 1.1, label: 'PUT YOUR HAND ON THE GLASS', when: () => s.pane && !s.felt, fn: (F) => { s.felt = true; aim.got(); F.d.calm = 1; s.slow = 0.12; busy(F, 26); snd.play('tankpalm', { v: 0.4 }); later(F, 3, () => whisper(F, 'Oh.', 'You’re just big.')); later(F, 10, () => { for (let i = 0; i < 4; i++) snd.play('tankheart', { v: 0.55 - i * 0.05, at: i * 3.9, rate: 0.5, far: 500 }); tell(F, 'There’s a beat in the glass, about one every four seconds.', 5200); }); later(F, 26, () => { s.slow = 1; }); } }]; const { fresh } = s; s.fresh = (F) => { fresh?.(F); s.felt = false; s.pane = null; };
      s.step = (F, dt) => { res.long += dt; const m = s.where(F.cam); say(F, 'empty', m > 12 && m < 24, 'This one’s empty.'); s.pane = m > 80 && m < 156 && s.out(F.cam) > 0.72 ? [60 - 62.4 * Math.cos(m / 60), -62.4 * Math.sin(m / 60)] : null; if (s.pane && Math.abs(bearing(F.cam, ...s.pane)) > 1.1) s.pane = null; };
      fear(s, { when: (F) => s.where(F.cam) > 76, way: (F) => s.where(F.cam) / 60 + Math.PI, leave: true, last: 9999, do: () => { snd.play('deep', { v: 0.4, pan: -0.5, far: 900, rate: 0.85 }); } }); return s;
    },
    well: (E) => { const s = well(E.G, seed, extra); if (!soft) fear(s, { when: (F) => s.over(F.cam.x, F.cam.z), way: Math.PI, leave: true, lead: 3.4, last: 8, do: (F) => { s.slow = 0; creak(F, 0.4); tell(F, 'It stops, right under the glass.'); }, then: () => { s.slow = 1; } }); return s; },
    visit: (E) => { const s = visit(E.G, seed); s.step = (F) => { say(F, 'mine', near(F, -2.9, -4.75, 3.6), 'Who’s this one for?'); }; return s; },
    staff: (E) => staff(E.G, seed),
    kept: (E) => {
      const s = kept(E.G, seed); const front = () => [E.cam.x, -PEN.d]; const go = (F, how) => { if (s.left) return; s.left = F.t; res.kept = how; s.part(how === 'knock'); F.offer(null); later(F, 9, () => { s.level = DRY; s.leak = 0; F.swap(s, 'in', 'shop'); const K = s.ports.in.door; K.shy = false; K.locked = false; K.stay = true; F.unlatch(K, 1, 0.5); aim.set(CARDGOAL); tell(F, 'The door opens behind you.'); }); };
      s.landed = () => { snd.play('tankfruit', { v: 0.45 }); };
      s.acts = [{ get x() { return front()[0]; }, get z() { return front()[1]; }, r: 1.1, wide: 1.1, label: 'KNOCK ON THE GLASS', when: () => s.secs > 52 && !s.left, fn: (F) => { snd.play('tankknock', { v: 0.7 }); go(F, 'knock'); later(F, 2.4, () => whisper(F, 'It’s louder in here than it is out there.')); } },
        { get x() { return s.fruit.x; }, get z() { return s.fruit.z; }, r: 1.25, wide: 1.2, label: 'EAT IT', label2: 'LEAVE IT', when: () => s.fruit.on && s.fruit.t > 2.2 && !s.fed && !s.left, fn: (F) => { s.fed = s.secs; res.ate = true; recall.find('tank', 'mandarin'); s.eaten(); snd.play('tankpeel', { v: 0.45 }); later(F, 3, () => whisper(F, 'It’s a good one. I hate that.')); }, fn2: (F) => { s.fed = s.secs; whisper(F, 'I’m not hungry.'); } }];
      s.step = (F, dt) => {
        if (!s.began) { if (F.cam.z < -1.25) { s.began = true; s.secs = 0; const K = s.ports.in.door; F.shut(K, { v: 0.42, secs: 0.9 }); K.locked = true; K.shy = true; aim.set(OUTGOAL); later(F, 1.8, () => whisper(F, 'This isn’t the shop.')); } return; }
        s.secs += dt; const T = s.secs; const once = (k, when, fn) => { if (when && !s.did.has(k)) { s.did.add(k); if (!s.left) fn(); } };
        // First it leaks, at one seam and then at two more, and then it comes up, and that takes most of a minute. The glass cracks while it does, a bit more each time, and there's nothing between that but waiting. It never breaks. Then the fish come in, and they look at her.
        const crack = (n, t) => { s.crack = n; const p = pan(F, -1.9, -PEN.d); snd.play('frozen', { v: 0.3 + n * 0.06, rate: 1.35 - n * 0.06, take: n - 1, pan: p }); creak(F, 0.18 + n * 0.05, { at: 0.7, pan: p }); tell(F, t); };
        once('leak', T > 10, () => { s.leak = 1; snd.play('drip', { v: 0.45 }); tell(F, 'Water’s running down the outside of the glass, from the seam at the top.'); }); once('leak2', T > 22, () => { s.leak = 3; snd.play('drip', { v: 0.4, pan: 0.5 }); snd.play('drip', { v: 0.4, pan: -0.4, at: 0.9 }); tell(F, 'It’s coming in at two more places now.'); });
        once('water', T > 34, () => { s.level = PEN.hi - 0.1; snd.play('tankfill', { v: 0.3 }); tell(F, 'There’s water on the floor on the other side of the glass, and it’s coming up.'); });
        once('crack1', T > 49, () => crack(1, 'Something cracks. There’s a crack in the corner of the glass, down by the sand.')); once('crack2', T > 62, () => crack(2, 'The crack gets longer, and a little water comes through it.')); once('crack3', T > 76, () => crack(3, 'It cracks again. It’s as high as your chest now.'));
        once('come', T > 90, () => { s.come(); }); once('god', T > 102, () => { god.say('godolphin', 'Everybody’s come to see you, dear.'); }); once('crack4', T > 114, () => crack(4, 'The crack goes all the way to the middle of the glass, and then it stops.')); once('drop', T > 127, () => { s.drop(); snd.play('clunk', { v: 0.22, rate: 1.3 }); tell(F, 'A hatch opens in the ceiling, and a mandarin drops in.'); });
        once('tired', T > (s.fed ? Math.max(146, s.fed + 16) : 168), () => { god.say('godolphin', 'That’s all for tonight, everybody. She’s tired.'); go(F, 'waited'); });
      }; const { fresh } = s; s.fresh = () => { fresh(); s.did = new Set(); s.secs = 0; s.began = s.left = s.fed = null; }; return s;
    },
    shop: (E) => { const s = shop(E.G, seed); s.acts = [{ x: CARD.x - 0.1, z: CARD.z, r: 1.6, wide: 1.1, label: 'TAKE YOUR CARD', when: () => !res.card, fn: (F) => { res.card = true; s.card.on = false; snd.play('slide', { v: 0.35 }); whisper(F, 'There. That’s all that I wanted.'); aim.set('Go home.'); } }]; if (spec.dorm === false) { s.ports.out.door.shy = true; s.acts.push(goes(s, 'GO OUTSIDE')); } s.step = (F) => { say(F, 'card', !res.card && s.t > 20, 'It’s on the counter, by the lamp.'); }; return s; },
    home: (E) => { const s = hall(E.G, { len: 9.4, end: 'door', mouth: 'door', shoes: 'out', lit: [1, 0], doors: 1, seed: 40 + seed % 9, hand: 0.2 }); s.ports.out.door.shy = true; s.acts = [goes(s, 'GO IN')]; return s; },
  };
  const segs = Object.fromEntries(line.map((id) => [id, (E) => { const s = place[id](E); s.next = to(id); return s; }]));
  // One thing at a time can be offered, and it's whatever's closest in front of her: something to do before something to read.
  const offers = (E) => {
    const s = E.cur; if (E.d.off || !E.C.walk) { E.offer(null); return; } let best = null; for (const a of s.acts || []) if ((!a.when || a.when(E)) && a.x != null && near(E, a.x, a.z, a.r, a.wide)) best ||= a; if (best) { read.show(null); E.offer(best.label, () => { E.offer(null); best.fn(E); }, best.label2, best.fn2 && (() => { E.offer(null); best.fn2(E); })); return; }
    let sign = null; let d = 99; for (const q of s.signs || []) { const e = dist(E.cam, q.x, q.z); if (e < q.r && e < d && Math.abs(bearing(E.cam, q.x, q.z)) < 0.75 && (q.any || (E.cam.x - q.x) * q.nx + (E.cam.z - q.z) * q.nz > 0.15) && Math.abs(E.cam.y - q.y) < 1.2) { sign = q; d = e; } }
    if (read.on && read.on !== sign && (!s.signs?.includes(read.on) || dist(E.cam, read.on.x, read.on.z) > read.on.r + 0.5 || sign)) read.show(null);
    if (read.on) E.offer('DONE READING', () => { read.show(null); }); else if (sign) E.offer(sign.label || 'READ THE SIGN', () => { read.show(sign); if (!res.read.includes(sign.key)) res.read.push(sign.key); if (sign.find) recall.find('tank', sign.find); sign.after?.(E); }); else E.offer(null);
  };
  return maze(io, spec, {
    label: 'An aquarium at night. Almost all of the light in it comes out of the tanks, and it’s blue.', start: spec.start || 'foyer', segs, all: line.filter((id) => id !== (spec.start || 'foyer')), speed: 1.4, from: { x: 0.35, z: -0.9 },
    begin(E) { drone.set(null, 2); Net.ready(); read = reader(E); aim = goal(E); god = pa(E); aim.set(CARDGOAL); snd.ready('tankclick', 'tankdrum', 'deep', 'tile', 'puddle', 'slide', 'handle', 'open', 'shut', 'drip'); const l = E.d.loops = { pump: snd.loop('pumproom', { v: 0.3 }), air: snd.loop('bubbles', { v: 0 }), run: snd.loop('runoff', { v: 0 }) }; E.V.onEnd(() => { for (const k in l) l[k].stop(0.5); }); },
    step(E, dt) {
      Net.step(E.t); aim.step(dt); god.step(dt); const id = E.cur.id; const d = E.d; const go = (k, v, q = 0.7) => { d[k] = (d[k] ?? 0) + (v - (d[k] ?? 0)) * (1 - Math.exp(-dt * q)); return d[k]; }; const off = id === 'filters' && E.cur.off;
      d.loops.air.set({ v: go('air', off ? 0 : id === 'kept' ? 0.22 * E.cur.wet : AIRY[id] || 0) }); d.loops.run.set({ v: go('run', id === 'kept' ? 0.05 * E.cur.leak * (1 - E.cur.wet) + 0.012 * E.cur.crack : 0) }); d.loops.pump.set({ v: go('hum', off ? 0 : (HUM[id] ?? 0.22) * (d.calm && (id === 'long' || id === 'turn2') ? 0.45 : 1), off ? 2.5 : 0.7) });
      if (d.later) for (let i = d.later.length - 1; i >= 0; i--) { const [t, fn, s] = d.later[i]; if (s !== E.cur) d.later.splice(i, 1); else if (E.t >= t) { d.later.splice(i, 1); fn(); } } if (!E.over) offers(E);
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const PART = { folds: 'There’s a fold in it that’s taller than you are, and it opens, and then it shuts again. There’s another one behind it.', lights: 'There’s a row of little lights in it, and they go on one after the other, all the way along.', shells: 'There are barnacles on it.' };
export function tankText(io, spec = {}) {
  const seed = (spec.seed || 1) % 100003; const { three } = orderOf(seed); const [first] = plan(seed)[0]; const res = { card: false, long: 0, kept: null, ate: false, read: [] }; const soft = gentle();
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE AQUARIUM', [say, acts])); drone.cut();
    // o: { w: what Khan whispers, god: what comes over the loudspeakers, goal, signs: [[label, the sign, its key, which find it is, what she whispers after it]] }. A sign can be read, and then she's back where she was.
    const show = (t, o, ...bs) => {
      const draw = () => { clear(say); clear(acts); if (o.goal) { const g = flatGoal(o.goal); if (g) say.append(g); } say.append(...[].concat(t).map((l) => h('p', l)), ...(o.god ? [flatPa('godolphin', o.god)] : []), ...[].concat(o.w || []).map((l) => flatWhisper(l)));
        acts.append(...(o.signs || []).map(([b, T, key, find, w]) => btn(b, () => { if (!res.read.includes(key)) res.read.push(key); if (find) recall.find('tank', find); clear(say); clear(acts); say.append(h('div.tank-sign.flat', ...wordsOf(T)), ...(w ? [flatWhisper(w)] : [])); acts.append(btn('DONE READING', draw, { cls: 'pixel' })); }, { cls: 'pixel' })), ...bs.map(([b, f]) => btn(b, f, { cls: 'pixel' }))); }; draw();
    };
    const end = () => { clear(io.stage); resolve(res); };
    // ── the end of it ──
    const home = () => (spec.dorm === false ? end() : show('The door at the back of the shop goes to the corridor outside your room. You don’t stop to think about that.', { goal: res.card ? 'Go home.' : null }, ['GO IN', end]));
    const shopIn = () => show('It’s the shop this time. There’s a lamp on the counter, and your card’s lying under it.', {}, ['TAKE YOUR CARD', () => { res.card = true; show('It’s yours. You look bored in the picture.', { w: 'There. That’s all that I wanted.' }, ['LEAVE', home]); }], ['LEAVE IT THERE', home]);
    // ── in the tank ──
    const free = (t, o) => show(t, o, ['WAIT', () => show('The water goes down on the other side of the glass. The door behind you opens by itself.', { goal: CARDGOAL }, ['GO OUT THROUGH THE DOOR', shopIn])]);
    const knock = () => { res.kept = 'knock'; snd.play('tankknock', { v: 0.7 }); free('You knock on the glass three times. All of the fish leave at once, out through the door that they came in by.', { w: 'It’s louder in here than it is out there.' }); };
    const wait = () => { res.kept = 'waited'; free('You sit down on the sand and you wait. After a while the fish turn around and swim out through the door again, one after the other.', { god: 'That’s all for tonight, everybody. She’s tired.' }); };
    const after = (t, o) => show(t, o, ['KNOCK ON THE GLASS', knock], ['SIT DOWN AND WAIT', wait]);
    const fruit = () => show(['The crack goes all the way to the middle of the glass, right in front of you, and then it stops.', 'A hatch opens in the ceiling, and a mandarin drops in. It rolls across the sand to your foot.'], {}, ['EAT IT', () => { res.ate = true; recall.find('tank', 'mandarin'); after('You peel it and you eat it. None of the fish move.', { w: 'It’s a good one. I hate that.' }); }], ['LEAVE IT', () => after('You push it away with your foot.', { w: 'I’m not hungry.' })], ['KNOCK ON THE GLASS', knock]);
    const come = () => show('Some fish swim in through the door on the other side, past the bench. They stop in front of the glass, and all of them turn and look at you.', { god: 'Everybody’s come to see you, dear.' }, ['STAND STILL', () => { ice(4); fruit(); }], ['KNOCK ON THE GLASS', knock]);
    const ice = (n) => snd.play('frozen', { v: 0.3 + n * 0.06, rate: 1.35 - n * 0.06, take: n - 1 });
    const longer = () => { ice(3); show(['The water’s over your head out there, and the crack gets longer. For a long time nothing happens, and then it cracks again. It’s as high as your chest now.', 'A little water comes through it, and runs down into the sand.'], {}, ['KEEP WATCHING', come]); };
    const cracks = () => { ice(1); show(['It’s over the bench when something cracks.', 'There’s a crack in the corner of the glass, down by the sand. It’s about as long as your arm.'], {}, ['KEEP WATCHING', longer]); };
    const comesUp = () => { snd.play('tankfill', { v: 0.3 }); show(['It’s coming in at two more places now. It runs down the glass, and it stands on the floor on the other side.', 'Then it comes up, very slowly.'], {}, ['KEEP WATCHING', cracks]); };
    const rises = () => { snd.play('drip', { v: 0.45 }); show(['For a while nothing happens at all.', 'Then water starts to run down the outside of the glass. It’s coming in at the seam at the top.'], {}, ['KEEP WATCHING', comesUp]); };
    const inside = () => show(['The door clicks shut behind you. There’s sand on the floor, and somebody’s painted the steppe on the walls. Your drum’s here, and so are your boots, and there’s a blanket.', 'The fourth wall’s made of glass. On the other side of it there’s an empty bench, and nobody’s there.'], { goal: OUTGOAL, w: 'This isn’t the shop.' }, ['LOOK AT THE GLASS', rises]);
    const staffIn = () => show('There’s a passage where they get the food ready, with a steel counter and buckets, and a box of mandarins by itself. Over the door at the other end it says TO THE SHOP.', {}, ['GO THROUGH THE DOOR', inside]);
    const visitIn = () => show(['The next tank’s got no water in it, and there’s nobody in there. There’s sand, and hills and a tent painted on the walls, and a blanket, and your drum.', 'There’s a bench in front of it, and somebody’s left a school bag on it.'], { w: 'Who’s this one for?', signs: [['READ THE SIGN', SIGN.her, 'her'], ['READ THE TAG ON THE BAG', SIGN.bag, 'bag', 'bag']] }, ['GO THROUGH THE DOOR AT THE END', staffIn]);
    // ── the big one ──
    const wellIn = () => show('There’s a window in the floor of the next room, and it’s going past down there as well.', {}, ['WALK AROUND IT', visitIn], ['WALK OVER IT', soft ? visitIn : () => show('The small fish under the floor all leave. A few seconds later it stops, right under you, and the glass creaks. Then it goes on.', {}, ['GET OFF THE GLASS', visitIn])]);
    const palm = () => { res.long += 20; show('The glass is warm. It slows down on the other side of your hand, until it’s hardly moving. There’s a beat in the glass, about one every four seconds, and you stand there for five of them.', { w: ['Oh.', 'You’re just big.'] }, ['KEEP WALKING', wellIn]); };
    const look = () => { res.long += 30; show(['It’s going by from the right to the left, about as fast as somebody pushing a cart. It isn’t a wall.', PART[first]], {}, ['PUT YOUR HAND ON THE GLASS', palm], ['KEEP WALKING', wellIn]); };
    const moves = () => { res.long += 20; show('All of the fish that came along with you turn around and leave. A few seconds later you see that the wall at the back of the tank’s moving.', {}, ['STAND STILL', look], ['KEEP WALKING', wellIn]); };
    const along = () => { res.long += 40; show('You walk next to it for a minute. It’s quiet, and the light moves on the floor. A few fish have come along with you.', {}, ['KEEP WALKING', moves]); };
    const longIn = () => { res.long += 20; show('The next tank goes around a long bend. There’s sand in it, and some stones, and a plain wall at the back.', { w: 'This one’s empty.' }, ['KEEP WALKING', along]); };
    // ── what they didn't say anything about ──
    const beats = () => show('You look back. The fish that are painted on the wall were swimming the other way before. Then your drum beats once, behind the glass.', {}, ['GO THROUGH THE DOOR AT THE END', longIn]);
    const thingsIn = () => show('There are three tanks without any water in them. Your drum’s in the first one, on a stand. Your boots are in the second one, next to a bowl of milk. There’s only sand in the third one, and the light’s on.', { w: 'Those are my boots. I’m wearing my boots.' }, ['KEEP GOING', beats]);
    const off = () => show('In the small tank the pufferfish turns to look at the pipes. A few seconds later both of the pumps stop, and most of the lights go out. There’s a green button next to the door at the end, and the door won’t open.', {}, ['TURN THE PUMPS BACK ON', () => { snd.play('switch', { v: 0.6 }); show('The pumps start again, one after the other.', {}, ['GO THROUGH THE DOOR', thingsIn]); }]);
    const filtersIn = () => show('This is where the water gets cleaned. There are three big filters, and two pumps, and pipes everywhere, and it’s loud. A pufferfish has a small tank to himself. There’s a clipboard on the wall.', { signs: [['READ THE LOG', SIGN.log, 'log', 'log', 'Who wrote this? I’m not a pet.']] }, ['KEEP GOING', off]);
    const dark = () => show(soft ? 'You go on down. There’s more of it every time that you think you’re at the bottom.' : 'All of the fish go up, and the sunfish goes up with them. A few seconds later the lights go out from the bottom up. The one that’s next to you stays on.', { w: 'This building’s got two floors. I saw it from the street.' }, ['GO THROUGH THE DOOR AT THE BOTTOM', filtersIn]);
    const stairsIn = () => show('The stairs go down and around a tank that’s as high as a house. There’s a sunfish in it, and she stays level with you.', { signs: [['READ THE SIGN', SIGN.deep, 'deep']] }, ['KEEP GOING DOWN', dark]);
    const over = () => show('All of the fish leave, the way that you’re going. A few seconds later it gets dark. Something goes over the top of the tunnel from behind you, and it takes twenty seconds to go by.', {}, ['KEEP GOING', stairsIn], ['WAIT UNTIL IT’S GONE', stairsIn]);
    const tunnelIn = () => show('There’s a glass tunnel, and there’s water over you and on both sides of you and under the floor. A ray swims along the top of it, and you can see its belly.', {}, ['KEEP GOING', over]);
    const closedIn = () => show('There’s a shop, but it’s closed. The shutter’s halfway down, and there’s a light on. The window’s full of soft fish, and all of them are looking at the way in.', {}, ['KEEP GOING', () => show('You look back when you’re past it. All of the soft fish have turned around, and they’re looking at the shutter. A few seconds later it goes down the rest of the way.', {}, ['KEEP GOING', tunnelIn])]);
    // ── the first three ──
    const places = {
      windows: (go) => show('There are six windows, three down each side. In one of the tanks there are eels standing in the sand like grass, and they all go down into it when you come up to them.', {}, ['KEEP GOING', () => show('All of the fish turn around at the same time, and they look back the way that you came. A few seconds later the turnstile clicks, back in the ticket hall.', {}, ['KEEP GOING', go])]),
      touch: (go) => { const on2 = () => show('All of the rays lie down on the same side of the pools. A few seconds later the water slops over the edge.', {}, ['KEEP GOING', go]); show('There are two low pools that you’re allowed to put your hand in. There are starfish in them, and rays that go around and around along the edge.', {}, ['PUT YOUR HAND IN', () => { snd.play('tankdip', { v: 0.5 }); show('You put two fingers in the water. One of the rays comes over, and it stops under them.', { w: 'It’s warm. Aren’t you supposed to be cold?' }, ['TAKE YOUR HAND OUT', on2]); }], ['KEEP GOING', on2]); },
      jellies: (go) => show('There’s a glass column in the middle of a round room, and there are jellyfish going up and down in it.', {}, ['KEEP GOING', () => show('All of them stop, and they sink to the bottom. A few seconds later something heavy slides shut. When you look back there’s a wall where the way in was.', {}, ['KEEP GOING', go])]),
    };
    const go = (i) => (i > 2 ? closedIn() : places[three[i]](() => go(i + 1)));
    show('It’s dark in the ticket hall, and the shutter’s down over the desk. The turnstile still works. The only light comes out of the tanks, and it’s blue.', { goal: CARDGOAL, w: 'Hello? You called me about my card.' }, ['GO THROUGH THE TURNSTILE', () => { snd.play('turnstile', { v: 0.6 }); go(0); }]);
  });
}
