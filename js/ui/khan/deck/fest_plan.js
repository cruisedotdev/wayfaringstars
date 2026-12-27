// How the festival's laid out (Agnes Khan's horror; docs/khan/HORROR18.md): which stalls are where, which lanes are shut, what's hers and where it's got to. fest.js builds it, and nothing here knows about 3D.
//
//   plan(seed, given) → { side, stalls, spots, five, shut, all, … }     The same seed's always the same festival. given: the ids of what she's put on their table already
//   route(shut, from, to) → [node]    the way from one node to another, with those lanes shut, or null       nodeAt(P, x, z) → the one she's closest to
//   check(P)                          throws if there's anything that she can't get to, with any of the lanes that are ever shut (tools can call it for a lot of seeds)
//
// It's three lanes going away from the gate (XS) and four across them (ZS). In between there are blocks of stalls, back to back with an alley through the middle. One block's the yard with the drum tower, and one's the shrine.
// A node's a place to stand: n for where two lanes cross, h for one stall's width of a lane that goes across, and m for the middle of one that goes away from the gate, which is where the alleys come out.
export const XS = [-13, 0, 13]; export const ZS = [-5, -13.4, -21.8, -30.2]; export const HALF = 2; // half as wide as a lane is
const PI = Math.PI;
export const small = (s) => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// What's hers. lies: where it is when nobody's got it for a prize · at: which of the games it can be won at
export const THINGS = {
  pillow: { name: 'pillow', lies: 'alley', at: ['cork'] }, clock: { name: 'alarm clock', lies: 'alley', at: ['cork', 'rings'] }, boot: { name: 'boot', lies: 'mats', at: ['cork'] }, bowl: { name: 'bowl', lies: 'mats', at: ['scoop', 'rings'] },
  rosary: { name: 'rosary', lies: 'shrine', at: ['scoop'] }, drum: { name: 'drum', lies: 'tower', at: [] }, letters: { name: 'letters', lies: 'shrine', at: [] }, photo: { name: 'photograph', lies: 'masks', at: ['rings'] },
  labels: { name: 'label maker', lies: 'counter', at: ['rings', 'cork'] }, statue: { name: 'goddess', lies: 'path', at: ['scoop', 'cork', 'rings'] }, medal: { name: 'medal', lies: 'masks', at: [] },
};
export const FOOD = ['noodles', 'balls', 'skewers', 'corn', 'apples', 'drinks', 'floss', 'pinwheels', 'windbells', 'ice']; export const GAMES = ['rings', 'cork', 'scoop']; const MINE = ['clocks', 'pillows', 'boots', 'bowls'];

const n = (i, j) => `n${i}${j}`; const hh = (c, j, k) => `h${c}${j}${k}`; const mm = (i, r) => `m${i}${r}`;
export function where(id) { const [a, b, c] = [+id[1], +id[2], +id[3]]; return id[0] === 'n' ? [XS[a], ZS[b]] : id[0] === 'h' ? [XS[a] + 3.5 + 3 * c, ZS[b]] : id[0] === 'm' ? [XS[a], (ZS[b] + ZS[b + 1]) / 2] : null; }
// Every way from one node to the next. can: something could stand across it, and where, and how it's turned.
function ways(side) {
  const [D, S] = [side, 1 - side]; const l = []; const put = (a, b, can = null) => l.push({ id: `${a}-${b}`, a, b, can });
  for (let j = 0; j < 4; j++) for (let c = 0; c < 2; c++) { if (j === 3 && c === S) continue; const yard = c === D && (j === 1 || j === 2); const L = [n(c, j), hh(c, j, 0), hh(c, j, 1), hh(c, j, 2), n(c + 1, j)]; for (let k = 0; k < 4; k++) put(L[k], L[k + 1], !yard && (k === 1 || k === 2) ? { x: XS[c] + 2 + 3 * k, z: ZS[j], ry: PI / 2 } : null); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { put(n(i, r), mm(i, r), { x: XS[i], z: ZS[r] - 2.55, ry: 0 }); put(mm(i, r), n(i, r + 1), { x: XS[i], z: ZS[r + 1] + 2.55, ry: 0 }); }
  for (const [c, r] of [[0, 0], [1, 0], [0, 1], [1, 1], [D, 2]]) put(mm(c, r), mm(c + 1, r));
  // The shrine's got one way in, and it's from the lane in the middle.
  l.push({ id: 'shrine', a: 'shrine', b: mm(1, 2), can: null }); l.push({ id: 'path', a: 'path', b: n(0, 1), can: null }); return l;
}
export function route(P, shut, from, to) { const next = new Map(); for (const w of P.ways) if (!shut.includes(w.id)) for (const [a, b] of [[w.a, w.b], [w.b, w.a]]) (next.get(a) || next.set(a, []).get(a)).push(b); const was = new Map([[from, null]]); const q = [from]; while (q.length) { const a = q.shift(); if (a === to) { const l = []; for (let e = a; e; e = was.get(e)) l.unshift(e); return l; } for (const b of next.get(a) || []) if (!was.has(b)) { was.set(b, a); q.push(b); } } return null; }
export const nodesOf = (P) => [...new Set(P.ways.flatMap((w) => [w.a, w.b]))];
const joined = (P, shut) => nodesOf(P).every((a) => route(P, shut, n(1, 0), a));
// Behind the stalls it's one of the two ends of the alley, and not the lane on the other side of the wall.
export function nodeAt(P, x, z) { if (x < XS[0] - 2.2) return 'path'; if (P.shrine.in(x, z)) return 'shrine'; const back = XS.every((a) => Math.abs(x - a) > HALF) && ZS.slice(1).some((c, i) => Math.abs(z - (c + ZS[i]) / 2) < 1.2); let best = null; for (const a of nodesOf(P)) { const w = where(a); if (!w || (back && a[0] !== 'm')) continue; const d = Math.hypot(w[0] - x, w[1] - z); if (!best || d < best.d) best = { a, d }; } return best.a; }

export function plan(seed, given = []) {
  const r = small(seed * 31 + 7); const mixed = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
  const side = r() < 0.5 ? 0 : 1; const S = 1 - side; const P = { seed, side, ways: ways(side) }; const x0 = XS[S] + 2; const inner = S ? x0 : x0 + 9; // the edge of the shrine that's next to the lane in the middle
  P.drum = { x: XS[side] + 6.5, z: -17.6 }; P.shrine = { x0, x1: x0 + 9, z0: -32.2, z1: -23.8, door: { x: inner, z: -26, ry: S ? -PI / 2 : PI / 2 }, in: (x, z) => x > x0 && x < x0 + 9 && z < -23.8 && z > -33 };

  // ── the stalls ── Which way one's facing is which lane it's on. node: where she'd stand to look at it.
  const stalls = []; const add = (a, c, ry, node, o = {}) => stalls.push({ id: stalls.length, a, c, ry, node, tone: Math.floor(r() * 4), seed: Math.floor(r() * 30), kind: null, ...o });
  for (let c = 0; c < 2; c++) for (let row = 0; row < 3; row++) { if ((row === 1 && c === side) || (row === 2 && c === S)) continue; for (let k = 0; k < 3; k++) { add(XS[c] + 3.5 + 3 * k, ZS[row] - 2, 0, hh(c, row, k)); add(XS[c] + 3.5 + 3 * k, ZS[row + 1] + 2, PI, hh(c, row + 1, k)); } }
  // Around the outside. By the gate, along both sides, and at the far end.
  for (const e of [-1, 1]) for (let k = 0; k < 3; k++) add(e * (4.9 + 3 * k), -3, PI, hh(e < 0 ? 0 : 1, 0, e < 0 ? 2 - k : k), { edge: true });
  for (const e of [-1, 1]) for (const [z, j] of [[-7.3, 'm0'], [-10.4, 'm0'], [-16.6, 'm1'], [-19.7, 'm1'], [-25, 'm2'], [-28.1, 'm2'], ...(e > 0 ? [[-13.5, 'n1']] : []), [-22.3, 'n2']]) add(e * 15, z, e < 0 ? PI / 2 : -PI / 2, j[0] === 'm' ? mm(e < 0 ? 0 : 2, +j[1]) : n(e < 0 ? 0 : 2, +j[1]), { edge: true });
  for (let k = 0; k < 3; k++) add(XS[side] + 3.5 + 3 * k, -32.2, 0, hh(side, 3, k), { edge: true });

  // ── what's shut ── A lane at a time, for as long as she can still get everywhere. It's one way first, and it's another after she's found two of them, and after three, and after four.
  const can = mixed(P.ways.filter((w) => w.can)); const near = new Set([`${n(1, 0)}-${mm(1, 0)}`]); let shut = []; for (const w of can) { if (shut.length >= 7) break; if (near.has(w.id) || shut.some((q) => P.ways.find((e) => e.id === q).can && Math.hypot(P.ways.find((e) => e.id === q).can.x - w.can.x, P.ways.find((e) => e.id === q).can.z - w.can.z) < 5)) continue; if (joined(P, [...shut, w.id])) shut.push(w.id); }
  // Right behind her there's a stall across the way, so she has to go to one side or the other from the start.
  if (joined(P, [...shut, `${n(1, 0)}-${mm(1, 0)}`])) shut.push(`${n(1, 0)}-${mm(1, 0)}`);
  P.shut = [shut]; for (let s = 1; s < 4; s++) { const was = P.shut[s - 1]; const open = mixed(was).slice(0, 2); let now = was.filter((q) => !open.includes(q)); for (const w of mixed(can)) { if (now.length >= was.length) break; if (was.includes(w.id) || now.includes(w.id) || near.has(w.id)) continue; if (joined(P, [...now, w.id])) now = [...now, w.id]; } P.shut.push(now); }
  P.all = [...new Set(P.shut.flat())].map((id, i) => { const w = P.ways.find((q) => q.id === id); return { ...w.can, id, kind: w.can.ry ? ['curtain', 'bamboo'][i % 2] : ['curtain', 'bamboo', 'curtain', 'mikoshi'][i % 4] }; }); { let had = false; for (const q of P.all) if (q.kind === 'mikoshi') { if (had) q.kind = 'curtain'; had = true; } }

  // ── what's hers ── Two of them are lying around somewhere, and three can be won. What she's given away already comes first.
  const mine = given.map((g) => (g.startsWith('medal') ? 'medal' : g)).filter((g, i, l) => THINGS[g] && l.indexOf(g) === i); const rest = mixed(Object.keys(THINGS).filter((k) => k !== 'medal' && !mine.includes(k))); const order = [...mixed(mine).slice(0, 2), ...rest];
  const five = []; for (const k of order) { if (five.length >= 2) break; if (five.some((q) => THINGS[q.id].lies === THINGS[k].lies)) continue; five.push({ id: k, lies: THINGS[k].lies }); }
  const left = mixed(order.filter((k) => !five.some((q) => q.id === k))); const games = mixed(GAMES); const won = (i, used) => { if (i === 3) return used; for (const k of left) if (!used.includes(k) && THINGS[k].at.includes(games[i])) { const q = won(i + 1, [...used, k]); if (q) return q; } return null; }; won(0, []).forEach((id, i) => five.push({ id, game: games[i] }));

  // ── where the games are ── In different parts of it, and never right by the gate.
  const far = (a) => route(P, shut, n(1, 0), a).length; const free = mixed(stalls.filter((s) => far(s.node) > 4)); const take = (ok) => { const i = free.findIndex(ok); return i < 0 ? null : free.splice(i, 1)[0]; }; const apart = (s, l, d) => l.every((q) => Math.hypot(q.a - s.a, q.c - s.c) > d); const put = [];
  for (const g of five.filter((q) => q.game)) { const s = take((q) => !q.edge && apart(q, put, 11)) || take((q) => !q.edge && apart(q, put, 6)) || take((q) => apart(q, put, 3)); s.kind = g.game; s.has = g.id; g.stall = s.id; put.push(s); }
  const special = (kind, ok = () => true) => { const s = take((q) => ok(q) && apart(q, put, 5)) || take(ok) || take(() => true); s.kind = kind; put.push(s); return s; };
  P.masks = special('masks').id; P.fish = special('fish').id;
  { const s = special('mats', (q) => q.edge && Math.abs(q.a) === 15); P.mats = s.id; } { const s = stalls.find((q) => q.edge && q.c === -3 && !q.kind); s.kind = 'noodles'; s.keep = true; P.keep = s.id; } { const s = special('counter', (q) => !q.edge); s.kind = 'apples'; P.counter = s.id; }
  // Everything else is food and toys, and next to each other they're never the same.
  let kinds = []; let last = ''; for (const s of stalls) { if (s.kind) continue; if (!kinds.length) kinds = mixed(FOOD); if (kinds[0] === last) kinds.push(kinds.shift()); s.kind = last = kinds.shift(); if (s.edge && r() < 0.36) s.kind = r() < 0.5 ? 'closed' : 'fence'; }
  // The ones that sell something of hers later on. They're spread out.
  P.turned = []; for (const s of mixed(stalls.filter((q) => !q.keep && FOOD.includes(q.kind) && q.id !== P.counter))) { if (P.turned.length >= 3) break; if (P.turned.every((t) => Math.hypot(stalls[t.id].a - s.a, stalls[t.id].c - s.c) > 6)) { s.turns = MINE[P.turned.length % 4]; P.turned.push({ id: s.id, to: s.turns }); } }
  // Which alley it's lying in, for the pillow and the clock.
  P.alley = (() => { const l = [[0, 0], [1, 0], [S, 1], [side, 2]]; const [c, row] = l[Math.floor(r() * l.length)]; return { c, row, x: XS[c] + 6.5, z: (ZS[row] + ZS[row + 1]) / 2, node: mm(c, row) }; })(); P.alleys = [[0, 0], [1, 0], [S, 1], [side, 2]].map(([c, row]) => ({ c, row, x: XS[c] + 6.5, z: (ZS[row] + ZS[row + 1]) / 2 }));
  for (const f of five) f.node = f.game ? stalls[f.stall].node : { alley: P.alley.node, mats: stalls[P.mats].node, shrine: 'shrine', tower: hh(side, 1, 1), masks: stalls[P.masks].node, counter: stalls[P.counter].node, path: 'path' }[f.lies];
  P.stalls = stalls; P.five = mixed(five); P.given = mine; return P;
}
export function check(P) {
  const need = (ok, what) => { if (!ok) throw new Error(`fest ${P.seed}: ${what}`); }; need(P.five.length === 5 && new Set(P.five.map((f) => f.id)).size === 5, 'five things'); need(P.stalls.every((s) => s.kind), 'a stall with nothing in it');
  P.shut.forEach((s, i) => { need(joined(P, s), `shut off with ${i}`); need(!i || s.join() !== P.shut[i - 1].join(), `nothing moved at ${i}`); for (const f of P.five) need(route(P, s, n(1, 0), f.node), `no way to ${f.id}`); }); need(!P.given.length || P.five.some((f) => P.given.includes(f.id)), 'nothing that she gave away'); return P.shut.map((s) => s.length);
}
