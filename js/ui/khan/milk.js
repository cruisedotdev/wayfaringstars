// She's out of milk (Agnes Khan's horror, docs/khan/HORROR12.md). It's summer, and it's three in the morning. She goes out by the
// front gate, down two streets to the konbini, and buys a carton. Then she walks home, and they aren't the streets that she came by. Every time that
// it ought to be the dormitory it's the konbini again, and the town's started to look for a girl who went out to buy milk.
//
// There are three pieces for maze.js. The way there and the way home are each one long piece (town.js), and the shop's between them. While she's in
// the shop, the way there is taken away, and the way home's put in its place. What she can see of it from in there is the same in both.
//
//   milkRoute(rand, o)   what's on the way home: { list, look(C), back }. o: { loops, soft, places, odd }. It's never the same twice
//   astray.js            the streets that don't make sense, and what's different when she looks again. bends.js: the ones that aren't straight
//                        o.frights: { dog, can, crossing }, what fright.js has dealt. fr: where they are, [[what, goes, meters], …]
//   behind.js            the street where she mustn't look back. fork.js: a dark way and a lit one, and both of them get her home
//   search.js            the loudspeakers and the windows. van.js: the van that's parked in the parking lot, on about half of the nights
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { konbini as inside } from './street.js';
import { town, plan, street, flip } from './town.js';
import { dorm, konbini } from './ends.js';
import { search, LIGHTS } from './search.js';
import { railway, roadwork, flats, underpass, board } from './spots.js';
import { canal, park, lot, alley } from './spots2.js';
import { shut, longer, shorter, around, face, FACES, glance, restless } from './astray.js';
import { bend, snake, circle, vault } from './bends.js';
import { dog, can } from './beside.js';
import { deal } from './fright.js';
import { behind } from './behind.js';
import { fork } from './fork.js';
import { rules, flatRule } from './rule.js';
import { join } from './maze.js';
import { lay } from './lay.js';
import { gentle, clamp, ease, wrap } from './view.js';

const SAYS = { out: 'I’ll be back in ten minutes.', unpaid: 'I haven’t paid for it.', paid: 'There’s nobody here to pay.', back: 'I’ve turned the wrong way.' };
const HAS = ['vend', 'bike', 'trash', 'pots', 'cones', 'truck'];
export const PLACES = { railway, roadwork, flats, underpass, canal, park, lot, alley }; export const ODD = { shut, longer, shorter, around }; const CURVES = { bend, snake, circle, vault };

// ───────────────────────── which way it is ─────────────────────────
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)); const mixed = (r, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
// The two streets on the way there. The second one's the first one on the way home, too.
const FIRST = { seed: 31, len: 20, turn: 'left', has: ['vend', 'bike'], horn: false }; const SECOND = { seed: 47, len: 19, turn: 'right', has: ['pots'], horn: true, first: 1 };
// The board from the road work, on another street, where nobody's working on anything. There's only the helmet on it.
const again = (P) => { let D = null; const s = P.turn === 'right' ? 1 : -1; return { ...P, again: true, * build(B) { yield* P.build(B); D = yield* board(B, -s * 0.5, P.N + 0.46, 0, { there: false }); }, step(E, dt, me, C) { P.step?.(E, dt, me, C); D?.step(E, dt); } }; };
export const there = () => plan([dorm({}), street(FIRST), street(SECOND), konbini({ dead: true })]);
// What comes after what. K: the konbini. P: one of the places. S: an ordinary street. G: one where something's different when she looks again, only a little at first. C: it isn't straight.
// F: something's in her way. O: a street that doesn't make sense, and R is one that won't stay the same. For the first minute there's nothing wrong with any of it.
// B: she mustn't look back, and it's right after the first konbini, because that's what's behind her. Y: there are two ways, and it's never right after
// a konbini, because the longer one would go through the shop on every other corner.
const WAYS = { 2: 'PGPCKBPFYKGOPOR', 3: 'PGCKBGFKPYKOPOR', soft: 'SPGKBPSYKOS' };
export function milkRoute(rand = Math.random, { loops = null, soft = false, places = null, odd = null, parked = null, frights = {}, tries = 0 } = {}) {
  const times = loops ?? (soft ? 2 : 2 + (rand() < 0.45 ? 1 : 0)); const order = [...(soft ? WAYS.soft : WAYS[times] || WAYS[2])]; const many = order.filter((q) => q === 'P').length; let left = null; const loud = Object.keys(frights).filter((k) => frights[k]); const van = parked ?? rand() < 0.5; // whether it's parked there is settled first, so that nothing else has got a say in it
  const deal = () => { left = places || mixed(rand, Object.keys(PLACES)); if (places) return; const swap = (a, b) => { [left[a], left[b]] = [left[b], left[a]]; }; const l = left.indexOf('lot'); if (van ? l >= many : l < many && rand() < 0.45) swap(l, van ? Math.floor(rand() * many) : many + Math.floor(rand() * (left.length - many))); const at = left.indexOf('roadwork'); if (at > 1 && at < 6) swap(at, Math.floor(rand() * 2)); if (van && loud.length) { const e = !frights.can && rand() < 0.5 ? 0 : many - 1; swap(left.indexOf('lot'), e); if (frights.crossing) { swap(left.indexOf('railway'), e ? Math.floor(rand() * 2) : many - 1 - Math.floor(rand() * 2)); return; } } if ('crossing' in frights) { const c = left.indexOf('railway'); if (c < 1 || c >= many) { let to = 1 + Math.floor(rand() * (many - 1)); if (left[to] === 'lot' && van) to = to > 1 ? to - 1 : to + 1; swap(c, to); } } };
  const nobody = Math.floor(rand() * times); // the one with the door that opens for nobody
  // What can go off is never close to anything else that does, or to the van, or to the street with the rule. If it can't be done it's only standing there.
  const APART = 125; const VAN = 225; const CALM = 55; const over = 'crossing' in frights; const cross = () => (over && !places ? { sudden: frights.crossing } : {}); let good = 0;
  for (let n = 0; n < 400; n++) {
    deal();
    // It always turns the one way and then the other, so it never comes back to where it's been.
    let way = 0; const flipped = rand() < 0.5; const turn = () => { way ^= 1; return (way === 1) === flipped ? 'left' : 'right'; }; const list = [konbini({ start: true }), flip(street(SECOND))]; const back = []; let had = null; let lone = 0; const seed = () => int(rand, 1, 9e5); const next = { P: 0, G: 0, C: 0, F: 0, O: 0 };
    const small = mixed(rand, ['pole', 'window', 'mirror']); const big = mixed(rand, ['mirrored', 'higher']); const curves = mixed(rand, Object.keys(CURVES)); const faces = mixed(rand, FACES); const odds = odd || mixed(rand, Object.keys(ODD)); let work = -9; let board = false;
    const st = (o = {}) => { const [a, b] = mixed(rand, HAS.filter((q) => q !== had)); had = a; lone += 1; return street({ seed: seed(), len: int(rand, 18, 22), turn: turn(), has: rand() < 0.6 ? [a, b] : [a], horn: lone % 2 === 0, ...o }); };
    // Its own corner decides which way the first one has to turn.
    way = flipped ? 1 : 0; const one = (what, i) => {
      // There's no lamp on the corner before one of the odd ones, so that no light gets through what's there later.
      const o = order[i + 1] === 'O' ? { lamp: false, mid: true } : {}; const here = list.length; const sign = !board && here > work + 1 && work > 0 && (what === 'S' || what === 'G'); if (sign) { board = true; Object.assign(o, { has: [], horn: true, mirror: false }); }
      if (what === 'S') { const P = st(o); return sign ? again(P) : P; }
      if (what === 'G') { const g = next.G++; const l = g ? big : small; const q = l[g ? (g - 1) % 2 : sign && l[0] === 'mirror' ? 1 : 0]; const P = glance(st({ ...o, ...(q === 'mirror' ? { mirror: false } : {}) }), q); return sign ? again(P) : P; }
      if (what === 'P') { const name = left[next.P++ % Math.max(1, left.length)]; if (name) { const P = PLACES[name]({ seed: seed(), turn: 'left', ...(name === 'railway' ? cross() : {}) }); if (name === 'roadwork') work = here; return P.straight ? P : PLACES[name]({ seed: P.seed, turn: turn() }); } return null; }
      if (what === 'C') { const name = curves[next.C++ % curves.length]; const straight = name === 'snake' || (name === 'circle' && rand() < 0.4); return CURVES[name]({ seed: seed(), turn: straight ? (name === 'snake' ? (rand() < 0.5 ? 'left' : 'right') : null) : turn() }); }
      if (what === 'B') return behind({ seed: seed(), turn: turn() }); if (what === 'Y') return fork({ seed: seed(), turn: turn() });
      if (what === 'F') return face({ seed: seed(), turn: turn(), what: faces[next.F++] }); if (what === 'O') return ODD[odds[next.O++ % odds.length]]({ seed: seed(), turn: turn() }); if (what === 'R') return restless({ seed: seed(), turn: turn(), len: int(rand, 21, 24) });
      if (what === 'K') { const b = back.length; back.push(here); return konbini({ seed: seed(), turn: turn(), paper: b === 0 ? 0.35 : 1, nobody: b === nobody, has: rand() < 0.5 ? ['bike'] : [] }); }
      return dorm({ home: true, turn: turn() === 'left' ? 'right' : 'left' });
    };
    // One after the other, and what doesn't fit is made again, and then something else goes there. When nothing does, the one before it has to change.
    // What the van, the crossing and the road work need is settled in deal(), so those stay where they are.
    const other = (what) => { const swap = (l, a, b) => { [l[a], l[b]] = [l[b], l[a]]; }; const free = (name) => name !== 'lot' && name !== 'roadwork' && !(over && name === 'railway'); const from = (l, a) => { const b = a + 1 + Math.floor(rand() * (l.length - a - 1)); if (b < l.length && free(l[a]) && free(l[b])) swap(l, a, b); }; if (what === 'P' && !places) from(left, next.P); if (what === 'C') from(curves, next.C); if (what === 'O' && !odd) from(odds, next.O); };
    const L = lay(list); const was = []; let steps = 0; let i = 0;
    while (i <= order.length && steps++ < 120) {
      const k = was[i] ||= { way, had, lone, work, board, next: { ...next }, back: back.length, n: list.length, t: 0 }; ({ way, had, lone, work, board } = k); Object.assign(next, k.next); back.length = k.back; list.length = k.n; L.cut(k.n);
      if (k.t++ > 5) { was.length = i; if (!i) break; i -= 1; continue; } if (k.t > 2) other(order[i]);
      const P = one(order[i], i); if (P && !L.put(P)) continue; if (P) list.push(P); i += 1; was.length = i;
    }
    if (i <= order.length) continue;
    // The gate and the drinks machine go into ordinary streets. The machine's in the first part, while all of the others are still humming.
    const free = list.map((P, i) => i).filter((i) => list[i].name === 'street' && i > 1 && !list[i].again); const put = (k, f, l) => { if (!(k in frights) || !l.length) return; const i = l[Math.floor(rand() * l.length)]; free.splice(free.indexOf(i), 1); list[i] = f(list[i], frights[k]); }; put('can', can, free.filter((i) => i < 6)); put('dog', dog, free.filter((i) => list[i - 1].name !== 'fork'));
    const all = lay(list); if (!all.ok) continue; const total = all.len; const F = (C) => C.s0 / total; good += 1; const lot = list.find((P) => P.name === 'lot'); const stands = !!lot && van; const mid = (P) => { const C = all.secs[list.indexOf(P)]; return C.s0 + C.len / 2; };
    const bad = []; { const on = []; for (const P of list) { if (!P.goes) continue; const m = mid(P); if ((stands && Math.abs(mid(lot) - m) < VAN) || Math.abs(mid(list.find((q) => q.name === 'behind')) - m) < CALM || on.some((q) => Math.abs(q - m) < APART)) bad.push(P); else on.push(m); } } if (bad.length && good < 12) continue; for (const P of bad) P.mute = true;
    const chain = plan(list); if (!chain) continue; // the houses, too
    if (lot) lot.parked = stands; const fr = list.filter((P) => P.fright).map((P) => [P.fright, !!P.goes && !P.mute, Math.round(mid(P))]);
    return { list, chain, back, fr, names: list.map((P) => P.name), look(C) { const f = F(C); return { posters: C.i < 2 || C.P.name === 'dorm' ? 0 : f < 0.33 ? 1 : f < 0.62 ? 2 : 3, open: C.P.name === 'dorm' ? 0 : clamp((f - 0.4) * 2.1, 0, 0.95), porch: f < 0.55 ? 0.28 : 0.45, hide: C.P.name === 'street' && C.i > 1 }; } };
  }
  return tries < 4 ? milkRoute(rand, { loops, soft, places, odd, parked: tries > 1 ? false : parked, frights, tries: tries + 1 }) : null; // that only happens when nearly all of what's big has to be in it
}

export function milkWidget(io, spec = {}) {
  const rand = spec.rand || Math.random; const go = there(); const R = milkRoute(rand, { loops: spec.loops, soft: gentle(), places: spec.places, odd: spec.odd, parked: spec.parked, frights: spec.frights || deal('milk', rand) }); snd.ready('dog', 'puddle'); const state = { milk: false, paid: false }; const run = { said: new Set(), late: 0, n: 0, over: false }; let bed = null; let frogs = null; let out = 0; let Q = null; let home = null; let coming = null; let croak = 1; let air = 1;
  const say = (E, k, wait = 0) => { if (run.said.has(k)) return; run.said.add(k); if (wait) run.late = { k, t: wait }; else E.W.say(SAYS[k]); };
  const shops = (chain) => chain.secs.filter((C) => C.P.port).map((C) => ({ C, port: ((q) => ({ ...C.P.port, x: q.x, z: q.z, ry: C.P.port.ry + C.T.ry }))(at(C, C.P.port.x, C.P.port.z)) })); const at = (C, x, z) => { const [c, s] = [Math.cos(C.T.ry), Math.sin(C.T.ry)]; return { x: C.T.x + c * x + s * z, z: C.T.z - s * x + c * z }; };
  const piece = (chain, o) => (E) => { const l = shops(chain); const ports = {}; l.forEach((q, i) => { ports[i ? `shop${i}` : 'in'] = q.port; }); const S = town(E.G, { chain, ports, around: () => l[0].port, ...o }, E); S.shops = l.map((q, i) => ({ ...q, name: i ? `shop${i}` : 'in' })); Object.defineProperty(S, 'front', { get: () => S.shops.find((q) => S.links?.[q.name])?.C.P.glass || null }); if (o.home) coming = S; return S; };
  go.secs[0].P.on = null; const front = dorm({ on: (w, E) => { if (w === 'out') say(E, 'out'); } }); go.secs[0].P = front;
  // The gate doesn't open until they've found her.
  // The rule. While it's on, and in the alley, nobody reads anything out. If she looks back it's black for a moment, and she's in the shop, and she hasn't got any milk.
  const place = (n) => R.chain.secs.find((C) => C.P.name === n); const [rule, two] = [place('behind'), place('fork')]; let L = null; let held = false;
  const ahead = (E) => { let best = 0; let d = 9; for (const q of [-1.5, 0.5, 2.5]) { const { yaw } = home.point(clamp(home.s + q, 0, R.chain.len)); const a = Math.abs(wrap(E.cam.yaw - yaw)); if (a < d) { d = a; best = yaw; } } return best; };
  const quiet = (E) => { const s = home.s; const on = (!run.told && s > rule.s0 - 34 && s < rule.s0 + rule.len) || two.P.inside || (!two.P.went && s > two.s0 - 26 && s < two.s0 + 11); if (on && !home.alarm) { home.alarm = held = true; } else if (!on && held) { home.alarm = held = false; } };
  const again = (E, dt) => {
    const { root, cam, C } = E; const t0 = run.again; const t = run.again += dt; const at = (a) => t0 < a && t >= a; const soft = gentle() ? 0.7 : 0; if (t0 <= 0.001) { C.walk = false; root.classList.add('k3-black', ...(soft ? [] : ['k3-now'])); }
    if (at(0.35 + soft)) snd.play('shopdoor', { v: 0.6 });
    if (at(0.6 + soft)) { const q = home.shops.find((x) => x.C.i === rule.i - 1); state.milk = state.paid = false; E.carry(null); rule.P.over(E); if (!home.links[q.name]) { for (const x of home.shops) if (home.links[x.name]) E.seal(home, x.name); E.swap(home, q.name, 'kon', 'in'); } home.links[q.name].seg.fresh(E); q.C.P.glass?.reset(); const p = join(q.port, { x: 1.3, z: -1.25, ry: 0 }); Object.assign(cam, { x: p.x, z: p.z, yaw: wrap(-0.24 - q.port.ry), pitch: -0.05 }); }
    if (at(1.5 + soft)) { root.classList.remove('k3-black', 'k3-now'); C.walk = true; run.again = 0; run.told = true; }
  };
  const last = R.chain.secs[R.chain.secs.length - 1]; const gate = R.list[R.list.length - 1]; const own = dorm({ home: true, turn: gate.turn, ready: () => run.found, on: (w, E) => { if (w === 'home' && !run.over) { run.over = true; E.end({ broke: L?.broke || 0, way: two.P.went }, 2200); } } }); last.P = own;
  // The shop's inside goes along to whichever of them she's near. It's the same one every time. From most of the fork there are houses in the way, so there it waits for the last corner.
  const near = (S, E, C) => { if (C === two && !two.P.last) return; const q = S.shops.find((x) => Math.abs(x.C.i - C.i) <= 1); if (q && !S.links[q.name]) { for (const x of S.shops) if (S.links[x.name]) E.seal(S, x.name); E.swap(S, q.name, 'kon', 'in'); } };
  const segs = {
    there: piece(go, { at: 0, next: { in: ['kon', 'in'] }, look: () => ({ porch: 0.35 }) }),
    kon: (E) => { const s = inside(E.G, { mode: 'street', state, on: (w, E2, it) => { if (w === 'paid') { say(E2, 'paid', 1.6); if (E2.cur.links.in?.seg.id === 'there') E2.swap(E2.cur, 'in', 'home', 'in'); } else if (w === 'taken') E2.carry([it], { at: [0.27, -0.45, -0.68], k: 1.35, ry: -0.35, rx: 0.06 }); else if (w === 'unpaid' && E2.t - (run.asked ?? -99) > 11) { run.asked = E2.t; E2.W.say(SAYS.unpaid); } } }, E); s.next = { in: ['there', 'in'] }; return s; },
    home: piece(R.chain, { at: 0, home: true, look: R.look,
      step(S, E, dt) { home = S; if (S.secs[S.i] === two) near(S, E, two); Q ||= search(S, { E, rand, say: (t) => E.W.say(t), last: () => { run.found = true; } }); quiet(E); Q.step(E, dt); S.sky?.step(E, dt, { lights: Q.stage >= LIGHTS, faces: S.s > R.chain.len * 0.55 }); },
      moved(S, E, C) {
        near(S, E, C); if (C.P.name === 'konbini' && C.i && !run.said.has('back')) say(E, 'back', 2.2); if (C.P.name === 'konbini') run.n = S.shops.findIndex((x) => x.C === C);
      } }),
  };
  const M = { label: 'It’s three in the morning, and it’s warm, and all the houses are dark.', start: 'there', speed: 1.85, segs, all: ['kon', 'home'], from: { ...front.start }, glass: front.glass,
    begin(E) { drone.set(null, 2); bed = snd.loop('night', { v: 0.0001 }); frogs = snd.loop('frogs', { v: 0.0001 }); L = rules(E); rule.P.tell = { R: L, ahead: () => ahead(E), wait: () => (home.alarm && !held) || !!home.wake || !Q || Q.busy, sent: () => { run.again = 0.001; } }; E.V.onEnd(() => { bed?.stop(0.8); frogs?.stop(0.8); }); spec.test?.({ E, run, state, R }); },
    step(E, dt) {
      L.step(dt); if (run.again) again(E, dt); if (L.kept) run.told = true;
      if (window.WFS?.test && window.WFS.walk) window.WFS.walk.milk ||= { run, state, R, get Q() { return Q; }, get home() { return home; } };
      E.scene.env.dark = 46; if (coming && E.cur !== coming) coming.pre(4); const inShop = E.cur.id === 'kon'; const f = home && E.cur === home ? clamp(home.s / R.chain.len, 0, 1) : run.f || 0; run.f = f; for (const it of E.carried || []) { const to = inShop ? 1 : 0.5; const k = it.tint?.[0] ?? 1; const v = k + (to - k) * (1 - Math.exp(-dt * 3)); it.tint = [v, v, v]; }
      // It's an ordinary summer night. On the way home it gets quieter and quieter: first there aren't any frogs, and then there's nothing else out there, either. Then all of
      // the machines stop humming, and in the end she can't even hear her own steps. That's until they've found her.
      const gone = (a, b) => (run.found ? 1 : 1 - ease(clamp((f - a) / (b - a), 0, 1))); const go = (k, to, s = 0.5) => k + (to - k) * (1 - Math.exp(-dt * s)); out = go(out, inShop ? 0.12 : 1, 1.6); croak = go(croak, gone(0.05, 0.22)); air = go(air, gone(0.26, 0.42)); if (home) { home.hum = go(home.hum ?? 1, gone(0.6, 0.72)); home.steps = f < 0.7 ? 1 : Math.min(home.steps ?? 1, 1 - ease(clamp((f - 0.7) / 0.15, 0, 1))); }
      bed?.set({ v: Math.max(0.0001, 0.2 * out * air) }); frogs?.set({ v: Math.max(0.0001, 0.26 * out * croak) });
      if (run.late && (run.late.t -= dt) <= 0) { const { k } = run.late; run.late = 0; E.W.say(SAYS[k]); }
    } };
  return maze(io, spec, M);
}

// ───────────────────────── in words ─────────────────────────
// Where there's no 3D. It's the same walk, and what's on it is up to chance there, too. A page with `acts` has more than one button, and each of them says what comes next.
const PAGES = {
  gate: ['You go out through the gate. It’s three in the morning, and it’s warm, and all the houses are dark. There are frogs somewhere behind them.', 'WALK', 'gate'],
  there: ['There’s a drinks machine humming, and a bicycle that somebody’s left against a wall. It’s only two streets.', 'WALK', 'floor'],
  shop: ['The konbini’s so bright that it hurts. There isn’t anybody behind the counter.', 'TAKE THE MILK', 'shopbell'],
  pay: ['You put the money down on the tray. You wait for a while, but nobody comes for it.', 'GO HOME', 'coins'],
  first: ['A chime plays from the loudspeakers on the poles, and then somebody reads something out. They’re too far off to understand all of it. A girl didn’t come home tonight. You hope that they find her.', 'WALK', 'pachime'],
  poster: ['There’s a sheet of paper taped to a wall, and then there’s one on every wall. There’s a black rectangle where the picture ought to be.', 'WALK', 'floor'],
  shop1: ['You turn the last corner, and it’s the konbini. You must have gone the wrong way. The door opens while you’re walking past, and it plays its jingle, and it shuts again. Nobody’s gone in or come out.', 'WALK', 'shopbell'],
  coat: ['The loudspeakers play the chime again. She’s got a coat on, and pajamas under it. You’ve got a coat like that.', 'WALK', 'pachime'],
  milk: ['She went out to buy milk. You’re not missing.', 'WALK', 'pachime'],
  doors: ['All of the front doors on this street are open a little. It’s dark inside, and everybody’s shoes are lined up on the step with their toes to the street.', 'WALK', 'floor'],
  van: ['There’s a van with loudspeakers on its roof in the parking lot, and its lights are off. You’ve only just gone past it when the alarm goes off. It takes a while until the battery’s empty. When you look back one of the doors is open, and the light’s on inside, and both seats are empty.', 'WALK', 'horn'],
  shop2: ['It’s the konbini again. They’ve put the same sheet of paper on the inside of all of the windows, and you can’t see in. You can’t hear anything in there, either.', 'WALK', 'shopbell'],
  lights: ['They want everybody to put their lights on. You go past a house, and a window comes on behind you, and then the next one does.', 'WALK', 'switch'],
  floors: ['There’s a house with two floors on the corner. You look down at your milk for a second, and when you look up again it’s got three.', 'WALK', 'floor'],
  shut: ['You turn a corner, and there’s a house standing across the whole street. You turn around, and now there’s a wall where you came in. But there’s another street right next to you, and you’re sure that there was a house there before.', 'WALK', 'floor'],
  open: ['You turn a corner, and there’s a house standing across the whole street, so you turn around. There’s another street right next to you now, and you’re sure that there was a house there before.', 'WALK', 'floor'],
  four: ['You turn left four times, and you’re back at the same drinks machine. The street that you came in by isn’t there anymore.', 'WALK', 'vend'],
  street: ['They’ve said which street she’s on.', 'WALK', 'pachime'],
  home: ['You turn the corner, and it’s the dormitory. The chime plays one more time. They found her. After a while the frogs start again.', 'GO IN', 'pachime'],
};
// The rule, right after the first konbini.
const LOOKED = [
  { told: true, say: 'The konbini’s standing across the whole street, right behind you, and the door’s open. All of the lamps go out.', acts: [['GO ON']], sound: 'clunk' },
  ['You’re in the konbini. You haven’t got the milk anymore. It’s in the fridge.', 'TAKE THE MILK', 'shopdoor'],
  ['You put the money down on the tray again.', 'GO HOME', 'coins'],
  ['It’s the same street, and there’s nothing on it this time.', 'WALK', 'floor'],
];
const KEPT = ['You turn the corner, and the light’s gone. You can’t hear it anymore, either.', 'WALK', 'floor'];
const RULE = { rule: 'back', say: 'There’s a long street after the konbini. You’ve gone about ten steps when the jingle plays again. It’s behind you, and there’s light on the road in front of you.', sound: 'shopbell', acts: [
  ['KEEP WALKING', () => [{ say: 'It plays again, and it’s a lot closer. You can feel the cold air coming out of the door.', sound: 'shopbell', acts: [['KEEP WALKING', () => [KEPT]], ['LOOK BACK', () => LOOKED]] }]], ['LOOK BACK', () => LOOKED]] };
// Two ways home. The one's twice as far as the other.
const FORK = { say: 'There are two ways to go here. Straight on there’s an alley between the houses. It’s black in there, but you can see a drinks machine at the other end, and it isn’t far. The street’s got lamps, and it goes all the way around the houses.', sound: 'vend', acts: [
  ['GO THROUGH THE ALLEY', () => [['You can’t see your own hands. Something’s breathing in front of you, very slowly. You keep walking, and it stops when you’re next to it.', 'WALK', 'breath'], gentle() ? ['You come out next to the drinks machine.', 'WALK', 'vend'] : ['It starts again, and now it’s behind you. You come out next to the drinks machine. It stays in there, and you can still hear it from the corner.', 'WALK', 'breath']], 'dark'],
  ['STAY ON THE STREET', () => [['You go past a lot of gates, and you turn two corners. It takes a while, and then you’re at the drinks machine.', 'WALK', 'vend']], 'lit']] };
const SPOTS = [
  ['The barrier’s down at the railroad crossing, and the bell’s ringing. You wait for the train. It doesn’t come, and the barrier goes up again.', 'WALK', 'crossing'],
  ['There’s road work, and a board in front of it with a helmet on it. There’s a black rectangle where the worker ought to be. When you look back at it, there’s only the helmet.', 'WALK', 'floor'],
  ['You walk along the front of an apartment block. One of the doors on the fourth floor is open. The next time that you look up, there are two.', 'WALK', 'floor'],
  ['The street goes down under the railroad. You can hear your own steps in there, and they’re late. When you stop, there are two more.', 'WALK', 'tile'],
  ['The frogs along the canal stop when you come near them, and they start again when you’ve gone past. Then they stop behind you, too, and it’s coming closer.', 'WALK', 'frogs'],
  ['The phone in the booth by the playground starts to ring when you’ve nearly gone past it. It stops when you go up to it.', 'WALK', 'phone'],
  ['There’s a car in the parking lot with its engine running and all of its doors open. When you look back they’re shut.', 'WALK', 'idle'],
  ['The alley gets so narrow that you have to go through the last of it sideways. Somebody’s television is on behind one of the windows. It goes off when you’re next to it.', 'WALK', 'floor'],
  // What can go off next to her (fright.js). It's there first, and then, about half of the time, there's the other page.
  ['There’s a bowl in front of somebody’s gate, and a chain that goes under it. Something’s pulling on the chain from the other side.', 'WALK', 'dogchain', ['Something runs into the gate when you’re right next to it, and it barks at you until you’ve turned the corner. You can’t see it.', 'WALK', 'dog']],
  ['There’s something wrong with the drinks machine on this street. It buzzes, and its light keeps going down.', 'WALK', 'vend', ['You’ve just gone past it when a can falls down inside of it. It makes you jump.', 'WALK', 'candrop']],
  ['The barrier’s up at the railroad crossing, and it’s dark along the line both ways.', 'WALK', 'floor', ['You’re in the middle of the tracks when the bell starts, right next to you. You hurry, and the barriers come down behind you. Then there’s a train, so close that you can feel it on your back. All of the lights are on in it, and all of the seats are empty.', 'WALK', 'crossing']],
];
export function milkText(io, spec = {}) {
  return new Promise((resolve) => {
    const rand = spec.rand || Math.random; const parked = rand() < 0.5; const rails = rand() < 0.5; const loud = new Set(); const [a, b, c] = mixed(rand, SPOTS.filter((p) => (!parked || p[2] !== 'idle') && (p[2] === 'crossing' ? rails : p[3]?.[2] === 'crossing' ? !rails : true))).slice(0, 3).map((p) => { if (!p[3] || loud.size > 1 || rand() < 0.5) return [p]; loud.add(p[3]); return [p, p[3]]; }); const P = PAGES; const pages = [P.gate, P.there, P.shop, P.pay, P.first, ...a, P.poster, P.shop1, RULE, P.coat, P.floors, ...b, ...(parked ? [P.van] : []), P.milk, gentle() ? P.open : P.shut, P.doors, P.shop2, FORK, P.lights, ...c.slice(0, 1), ...(gentle() ? [] : [P.four]), P.street, P.home]; let n = 0; const res = { broke: 0, way: 'lit' };
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THREE IN THE MORNING', [say, acts])); drone.set(null, 2); const bed = snd.loop('night', { v: 0.2 });
    const several = (p) => { if (p.told) { res.broke = 1; say.append(h('p.k3-ruled', 'YOU WERE TOLD')); } if (p.rule) say.append(flatRule(p.rule)); if (!(p.told && gentle())) snd.play(p.sound, { v: 0.7 }); say.append(h('p', p.say)); for (const [label, then, way] of p.acts) acts.append(btn(label, () => { if (way) res.way = way; if (then) pages.splice(n + 1, 0, ...then()); n += 1; show(); }, { cls: 'pixel' })); };
    const show = () => { const p = pages[n]; if (!p) { bed?.stop(0.6); clear(io.stage); resolve(res); return; } clear(say); clear(acts); if (p.say) { several(p); return; } snd.play(p[2], { v: loud.has(p) && gentle() ? 0.2 : 0.7 }); say.append(h('p', p[0])); acts.append(btn(p[1], () => { n += 1; if (p === P.shop) snd.play('fridgedoor', { v: 0.7 }); show(); }, { cls: 'pixel' })); };
    show();
  });
}
