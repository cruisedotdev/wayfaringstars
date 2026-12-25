// What's on the way, on the eleventh night (doors.js; docs/khan/HORROR9.md). It's picked again every time she goes out there,
// so nobody can tell anybody else what's behind the next door.
//
//   route(rand) → { nodes, scare }     nodes: [{ id, kind, o, act, p, way, next, out }]
//
// p: how many of them come before it. way: the port that she leaves by. next: what's through each of them (maze.js).
// scare: the id of the one that has something behind the door at the end of it. There's one in each route.
//
//   act 1   the dormitory, and the stairs going down           act 3   outside, and the rooms that are too big
//   act 2   the school                                         act 4   her own corridor, and the stairs going up
//
// Two of them are joined by a door, or a sliding one (`din` and `dout`), or there's nothing between them (`mouth: 'open'`).

// These have the kind of door that goes into the wall, if whatever's on the other side of it can have one, too.
const SCHOOL = new Set(['passage', 'classroom', 'nurse', 'science', 'music', 'library']);
const EITHER = new Set([...SCHOOL, 'hall', 'wash', 'twin', 'sheets', 'chairs', 'rattle']);
const OUTSIDE = new Set(['greenhouse', 'yard', 'roof', 'arcade', 'openHall', 'out']);

export function route(rand = Math.random) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const one = (l) => l[Math.floor(rand() * l.length)]; const half = () => rand() < 0.5;
  const some = (n, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q.slice(0, n); };
  const nodes = []; let act = 1; const add = (kind, o = {}) => { const n = { kind, o, act, id: `${kind}${nodes.length}`, way: o.way || 'out' }; nodes.push(n); return n; };

  // ── corridors with nothing much in them ──
  const bag = some(8, ['behind', 'behind', 'knock', 'knock', 'ajar', 'none', 'none', 'none']); const trick = () => bag.pop() || 'none';
  const plain = (len, o = {}) => ({ len, seed: int(1, 400), shoes: one(['out', 'in', 'in', null]), lit: one([[1, 0], [0, 1], [1, 0, 1], [1, 1, 0]]), trick: trick(), ...o });
  const GROUPS = {
    corner: () => { add('hall', plain(int(6, 9), { way: one(['left', 'right']) })); add('hall', plain(int(7, 11), { mouth: 'open' })); },
    // It goes two ways, and either of them's all right.
    tee: () => { add('hall', plain(int(7, 10), { way: 'both' })); add('hall', plain(int(7, 10), { mouth: 'open' })); add('hall', plain(int(7, 10), { mouth: 'open' })).alt = true; },
    nest: () => { const n = int(3, 6); for (let i = 0; i < n; i++) add('hall', { len: 1.12, doors: 0, bulb: true, things: false, reach: 0.95, seed: 20 + i, small: true }); },
    // The same way every time, and each of them's shorter. It'd have to go through itself.
    lefts: () => { const n = int(4, 6); const way = one(['left', 'right']); for (let i = 0; i < n; i++) add('hall', { len: 9.6 - i * 6 / (n - 1), ...(i < n - 1 ? { way } : {}), mouth: i ? 'open' : 'door', doors: i < n - 2 ? 1 : 0, shoes: 'in', lit: [i % 2 ? 0 : 1, 1], hand: 0.15, seed: 40 + i }); },
    downs: () => stairs(int(3, 6), false), ups: () => stairs(int(2, 4), true),
  };
  const stairs = (n, up) => { for (let i = 0; i < n; i++) add('flight', { up, mouth: i ? null : 'door', end: i === n - 1 ? 'door' : 'turn' }); };
  const put = (...l) => { for (const k of l) if (GROUPS[k]) GROUPS[k](); else add(k); };

  // ── the dormitory ──
  const turn = one(['left', 'right']); add('start', { way: turn }); add('phone', { way: turn, mouth: 'open' }); add('off', { mouth: 'open' });
  const first = some(6, ['line', 'nest', 'change', 'wash', 'low', 'away', 'rattle']); const odd = one(['own', 'over']); first.splice(int(1, 4), 0, one(['corner', 'tee'])); first.splice(int(2, 6), 0, odd); put(...first, 'downs');
  // ── the school ──
  act = 2; const lessons = some(4, ['scrape', 'up', 'them', 'drawn']); const room = (k) => add(k, k === 'classroom' ? { what: lessons.pop(), flip: half(), seed: int(1, 90) } : {}); const passage = () => add('passage', { len: int(14, 19), lit: one([[1, 0, 0], [1, 0, 1], [0, 1, 0]]), sink: true, seed: int(1, 90) });
  const rooms = some(6, ['classroom', 'nurse', ...some(3, ['science', 'music', 'library', 'lockers', 'gym']), one(['chairs', 'twin', 'sheets'])]); if (half()) rooms.splice(int(1, 6), 0, 'classroom'); const mid = int(3, 4); passage(); rooms.forEach((k, i) => { if (i === mid) passage(); room(k); });
  // ── outside, and then not ──
  act = 3; const outer = some(4, ['greenhouse', ...some(3, ['yard', 'roof', 'arcade', 'openHall'])]); const inner = some(3, ['pool', 'lamps', 'vast', 'turn']); outer.forEach((k, i) => put(k, ...(inner[i] ? [inner[i]] : []))); put('corner');
  // ── back again ──
  act = 4; put('home', 'lefts'); if (odd === 'own' && half()) put('over'); put('past'); add('crowd', { mouth: 'open' }); put('ups', 'out', 'burnt');

  // ── how they go together ──
  const main = nodes.filter((n) => !n.alt); main.forEach((n, i) => { n.p = i; n.out = OUTSIDE.has(n.kind); });
  main.forEach((n, i) => { const to = main[i + 1]; if (!to) { n.next = {}; return; } n.next = n.way === 'both' ? { left: to.id, right: nodes[nodes.indexOf(to) + 1].id } : { [n.way === 'out' && n.kind === 'past' ? 'left' : n.way]: to.id };
    if (to.o.mouth !== 'open') { const slides = (n.way === 'out' && EITHER.has(n.kind)) && EITHER.has(to.kind) && !n.o.small && !to.o.small && (SCHOOL.has(n.kind) || SCHOOL.has(to.kind)); n.o.dout = to.o.din = slides ? 'slide' : 'door'; } });
  for (const [i, n] of nodes.entries()) if (n.alt) { const a = nodes[i - 1]; Object.assign(n, { p: a.p, out: a.out, next: { ...a.next } }); n.o.dout = a.o.dout; }
  // Her own door, most of the time. There's always a long one after it, so there's somewhere for it to come from.
  const homeAt = main.findIndex((n) => n.kind === 'home'); let end = homeAt + 1; while (main[end].way !== 'out') end += 1; const scare = one([main[homeAt], main[homeAt], main[homeAt - 1], main[end]]);
  return { nodes, main, scare: scare.id, at: scare.p };
}
