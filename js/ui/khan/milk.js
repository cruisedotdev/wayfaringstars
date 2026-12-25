// She's out of milk (Agnes Khan's horror, docs/khan/HORROR12.md). It's summer, and it's three in the morning. She goes out by the
// front gate, down two streets to the konbini, and buys a carton. Then she walks home, and they aren't the streets that she came by. Every time that
// it ought to be the dormitory it's the konbini again, and the town's started to look for a girl who went out to buy milk.
//
// There are three pieces for maze.js. The way there and the way home are each one long piece (town.js), and the shop's between them. While she's in
// the shop, the way there is taken away, and the way home's put in its place. What she can see of it from in there is the same in both.
//
//   milkRoute(rand, o)   what's on the way home: { list, look(C), back }. o: { loops, soft, places }. It's never the same twice
//   search.js            the loudspeakers, the windows, and the van
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { konbini as inside } from './street.js';
import { town, plan, street, flip } from './town.js';
import { dorm, konbini } from './ends.js';
import { search, roads, LIGHTS } from './search.js';
import { railway, roadwork, flats, underpass, board } from './spots.js';
import { canal, park, lot, alley } from './spots2.js';
import { gentle, clamp } from './view.js';

const SAYS = { out: 'I’ll be back in ten minutes.', unpaid: 'I haven’t paid for it.', paid: 'There’s nobody here to pay.', back: 'I’ve turned the wrong way.' };
const HAS = ['vend', 'bike', 'trash', 'pots', 'cones', 'truck'];
export const PLACES = { railway, roadwork, flats, underpass, canal, park, lot, alley };

// ───────────────────────── which way it is ─────────────────────────
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)); const mixed = (r, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
// The two streets on the way there. The second one's the first one on the way home, too.
const FIRST = { seed: 31, len: 20, turn: 'left', has: ['vend', 'bike'], horn: false }; const SECOND = { seed: 47, len: 19, turn: 'right', has: ['pots'], horn: true, first: 1 };
// The board from the road work, on another street, where nobody's working on anything. There's only the helmet on it.
const again = (P) => { let D = null; const s = P.turn === 'right' ? 1 : -1; return { ...P, again: true, * build(B) { yield* P.build(B); D = yield* board(B, -s * 0.5, P.N + 0.46, 0, { there: false }); }, step(E, dt) { D?.step(E, dt); } }; };
export const there = () => plan([dorm({}), street(FIRST), street(SECOND), konbini({ dead: true })]);
export function milkRoute(rand = Math.random, { loops = null, soft = false, places = null } = {}) {
  const times = loops ?? (soft ? 2 : 2 + (rand() < 0.45 ? 1 : 0)); const left = places || mixed(rand, Object.keys(PLACES)); if (!places) { const at = left.indexOf('roadwork'); if (at > 2 && at < 6) { const to = Math.floor(rand() * 3); [left[at], left[to]] = [left[to], left[at]]; } } let blocks = times === 3 ? [2, 1, 1, 1] : [2, 2, 1]; if (soft) blocks = [1, 1, 1];
  for (let n = 0; n < 60; n++) {
    // It always turns the one way and then the other, so it never comes back to where it's been.
    let way = 0; const flipped = rand() < 0.5; const turn = () => { way ^= 1; return (way === 1) === flipped ? 'left' : 'right'; }; const list = [konbini({ start: true }), flip(street(SECOND))]; const back = []; let k = 0; let had = null; let lone = 0; let since = -9;
    const st = (o = {}) => { const [a, b] = mixed(rand, HAS.filter((q) => q !== had)); had = a; const len = int(rand, 18, 23); lone += 1; since += 1; if (since === 2) { list.push(again(street({ seed: int(rand, 1, 9e5), len, turn: turn(), has: [], horn: true, mirror: false, ...o }))); return; } list.push(street({ seed: int(rand, 1, 9e5), len, turn: turn(), has: rand() < 0.6 ? [a, b] : [a], horn: lone % 2 === 0, ...o })); };
    // Its own corner decides which way the first one has to turn.
    way = flipped ? 1 : 0; blocks.forEach((many, b) => {
      st(); for (let i = 0; i < many; i++) { const name = left[k++ % Math.max(1, left.length)]; if (name) { const P = PLACES[name]({ seed: int(rand, 1, 9e5), turn: 'left' }); if (name === 'roadwork') since = 0; if (P.straight) list.push(P); else list.push(PLACES[name]({ seed: P.seed, turn: turn() })); } st(); } if (b < blocks.length - 1) st();
      if (b < blocks.length - 1) { back.push(list.length); list.push(konbini({ seed: int(rand, 1, 9e5), turn: turn(), paper: b === 0 ? 0.35 : 1, has: rand() < 0.5 ? ['bike'] : [] })); }
    }); list.push(dorm({ home: true, turn: turn() === 'left' ? 'right' : 'left' }));
    const chain = plan(list); if (!chain) continue; if (n < 40 && roads(chain).length < 2) continue; const total = chain.len; const F = (C) => C.s0 / total;
    return { list, chain, back, names: list.map((P) => P.name), look(C) { const f = F(C); return { posters: C.i < 2 || C.P.name === 'dorm' ? 0 : f < 0.33 ? 1 : f < 0.62 ? 2 : 3, open: C.P.name === 'dorm' ? 0 : clamp((f - 0.4) * 2.1, 0, 0.95), porch: f < 0.55 ? 0.28 : 0.45, hide: C.P.name === 'street' && C.i > 1 }; } };
  }
  return null;
}

export function milkWidget(io, spec = {}) {
  const rand = spec.rand || Math.random; const go = there(); const R = milkRoute(rand, { loops: spec.loops, soft: gentle(), places: spec.places }); const state = { milk: false, paid: false }; const run = { said: new Set(), late: 0, n: 0, over: false }; let bed = null; let frogs = null; let out = 0; let Q = null; let home = null; let coming = null; let croak = 1;
  const say = (E, k, wait = 0) => { if (run.said.has(k)) return; run.said.add(k); if (wait) run.late = { k, t: wait }; else E.W.say(SAYS[k]); };
  const shops = (chain) => chain.secs.filter((C) => C.P.port).map((C) => ({ C, port: ((q) => ({ ...C.P.port, x: q.x, z: q.z, ry: C.P.port.ry + C.T.ry }))(at(C, C.P.port.x, C.P.port.z)) })); const at = (C, x, z) => { const [c, s] = [Math.cos(C.T.ry), Math.sin(C.T.ry)]; return { x: C.T.x + c * x + s * z, z: C.T.z - s * x + c * z }; };
  const piece = (chain, o) => (E) => { const l = shops(chain); const ports = {}; l.forEach((q, i) => { ports[i ? `shop${i}` : 'in'] = q.port; }); const S = town(E.G, { chain, ports, around: () => l[0].port, ...o }, E); S.shops = l.map((q, i) => ({ ...q, name: i ? `shop${i}` : 'in' })); Object.defineProperty(S, 'front', { get: () => S.shops.find((q) => S.links?.[q.name])?.C.P.glass || null }); if (o.home) coming = S; return S; };
  go.secs[0].P.on = null; const front = dorm({ on: (w, E) => { if (w === 'out') say(E, 'out'); } }); go.secs[0].P = front;
  // The gate doesn't open until they've found her.
  const last = R.chain.secs[R.chain.secs.length - 1]; const gate = R.list[R.list.length - 1]; const own = dorm({ home: true, turn: gate.turn, ready: () => run.found, on: (w, E) => { if (w === 'home' && !run.over) { run.over = true; E.end(null, 2200); } } }); last.P = own;
  const segs = {
    there: piece(go, { at: 0, next: { in: ['kon', 'in'] }, look: () => ({ porch: 0.35 }) }),
    kon: (E) => { const s = inside(E.G, { mode: 'street', state, on: (w, E2, it) => { if (w === 'paid') { say(E2, 'paid', 1.6); if (E2.cur.links.in?.seg.id === 'there') E2.swap(E2.cur, 'in', 'home', 'in'); } else if (w === 'taken') E2.carry([it], { at: [0.27, -0.45, -0.68], k: 1.35, ry: -0.35, rx: 0.06 }); else if (w === 'unpaid' && E2.t - (run.asked ?? -99) > 11) { run.asked = E2.t; E2.W.say(SAYS.unpaid); } } }, E); s.next = { in: ['there', 'in'] }; return s; },
    home: piece(R.chain, { at: 0, home: true, look: R.look,
      step(S, E, dt) { home = S; Q ||= search(S, { E, rand, say: (t) => E.W.say(t), vans: spec.vans, last: () => { run.found = true; } }); Q.step(E, dt); S.sky?.step(E, dt, { lights: Q.stage >= LIGHTS, faces: S.s > R.chain.len * 0.55 }); },
      moved(S, E, C) {
        // The shop's inside goes along to whichever of them she's near. It's the same one every time.
        const q = S.shops.find((x) => Math.abs(x.C.i - C.i) <= 1); if (q && !S.links[q.name]) { for (const x of S.shops) if (S.links[x.name]) E.seal(S, x.name); E.swap(S, q.name, 'kon', 'in'); } if (C.P.name === 'konbini' && C.i && !run.said.has('back')) say(E, 'back', 2.2); if (C.P.name === 'konbini') run.n = S.shops.findIndex((x) => x.C === C);
      } }),
  };
  const M = { label: 'It’s three in the morning, and it’s warm, and all the houses are dark.', start: 'there', speed: 1.85, segs, all: ['kon', 'home'], from: { ...front.start },
    begin(E) { drone.set(null, 2); bed = snd.loop('night', { v: 0.0001 }); frogs = snd.loop('frogs', { v: 0.0001 }); E.V.onEnd(() => { bed?.stop(0.8); frogs?.stop(0.8); }); spec.test?.({ E, run, state, R }); },
    step(E, dt) {
      if (window.WFS?.test && window.WFS.walk) window.WFS.walk.milk ||= { run, state, R, get Q() { return Q; }, get home() { return home; } };
      E.scene.env.dark = 46; if (coming && E.cur !== coming) coming.pre(4); const inShop = E.cur.id === 'kon'; const f = home && E.cur === home ? clamp(home.s / R.chain.len, 0, 1) : 0; for (const it of E.carried || []) { const to = inShop ? 1 : 0.5; const k = it.tint?.[0] ?? 1; const v = k + (to - k) * (1 - Math.exp(-dt * 3)); it.tint = [v, v, v]; }
      // It's an ordinary summer night, and there are frogs. On the way home there are fewer and fewer of them, until they've found her.
      const quiet = home?.hushed ? 0 : 1; out += ((inShop ? 0.12 : 1) * quiet - out) * (1 - Math.exp(-dt * (quiet ? 1.6 : 9))); const want = run.found ? 1 : clamp(1 - f * 1.7, 0, 1); croak += (want - croak) * (1 - Math.exp(-dt * (run.found ? 0.7 : 0.4))); bed?.set({ v: Math.max(0.0001, 0.2 * out * (0.45 + 0.55 * croak)) }); frogs?.set({ v: Math.max(0.0001, 0.26 * out * croak) });
      if (run.late && (run.late.t -= dt) <= 0) { const { k } = run.late; run.late = 0; E.W.say(SAYS[k]); }
    } };
  return maze(io, spec, M);
}

// ───────────────────────── in words ─────────────────────────
// Where there's no 3D. It's the same walk, and what's on it is up to chance there, too.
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
  van: ['A van comes around the corner behind you with its lights on, slowly, and there are loudspeakers on its roof. You step into somebody’s gateway and wait until it’s gone past. There’s nobody at the wheel.', 'WALK', 'van'],
  shop2: ['It’s the konbini again. They’ve put the same sheet of paper on the inside of all of the windows, and you can’t see in. The door won’t stop opening.', 'WALK', 'shopbell'],
  lights: ['They want everybody to put their lights on. You go past a house, and a window comes on behind you, and then the next one does.', 'WALK', 'switch'],
  street: ['They’ve said which street she’s on.', 'WALK', 'pachime'],
  home: ['You turn the corner, and it’s the dormitory. The chime plays one more time. They found her. After a while the frogs start again.', 'GO IN', 'pachime'],
};
const SPOTS = [
  ['The barrier’s down at the railroad crossing, and the bell’s ringing. You wait for the train. It doesn’t come, and the barrier goes up again.', 'WALK', 'crossing'],
  ['There’s road work, and a board in front of it with a helmet on it. There’s a black rectangle where the worker ought to be. When you look back at it, there’s only the helmet.', 'WALK', 'floor'],
  ['You walk along the front of an apartment block. One of the doors on the fourth floor is open. The next time that you look up, there are two.', 'WALK', 'floor'],
  ['The street goes down under the railroad. You can hear your own steps in there, and they’re late. When you stop, there are two more.', 'WALK', 'tile'],
  ['The frogs along the canal stop when you come near them, and they start again when you’ve gone past. Then they stop behind you, too, and it’s coming closer.', 'WALK', 'frogs'],
  ['The phone in the booth by the playground starts to ring when you’ve nearly gone past it. It stops when you go up to it.', 'WALK', 'phone'],
  ['There’s a car in the parking lot with its engine running and all of its doors open. When you look back they’re shut.', 'WALK', 'idle'],
  ['The alley gets so narrow that you have to go through the last of it sideways. Somebody’s television is on behind one of the windows. It goes off when you’re next to it.', 'WALK', 'floor'],
];
export function milkText(io, spec = {}) {
  return new Promise((resolve) => {
    const rand = spec.rand || Math.random; const [a, b, c] = mixed(rand, SPOTS); const P = PAGES; const pages = [P.gate, P.there, P.shop, P.pay, P.first, a, P.poster, P.shop1, P.coat, b, P.van, P.milk, P.doors, P.shop2, P.lights, c, P.street, P.home]; let n = 0;
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THREE IN THE MORNING', [say, acts])); drone.set(null, 2); const bed = snd.loop('night', { v: 0.2 });
    const show = () => { const p = pages[n]; if (!p) { bed?.stop(0.6); clear(io.stage); resolve(null); return; } clear(say); clear(acts); snd.play(p[2], { v: 0.7 }); say.append(h('p', p[0])); acts.append(btn(p[1], () => { n += 1; if (p === P.shop) snd.play('fridgedoor', { v: 0.7 }); show(); }, { cls: 'pixel' })); };
    show();
  });
}
