// Goes through the lost and found for 240 seeds, without a browser: node tools/umbrella-check.mjs
//
// Her umbrella has to be on its rail, with nothing in front of it, and the way out can't have a pillar, a rack or a wall in it. She has to be able to walk to everything, too. It's the real hall and the real shelves
// that are asked, so when somebody moves something in there, this knows.
const pixels = new Uint8ClampedArray(4 * 1024 * 512); const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'dataset' ? {} : k === 'data' ? pixels : any()), apply: () => any(), set: () => true, construct: () => any() });
Object.assign(globalThis, { document: any(), window: globalThis, addEventListener() {}, removeEventListener() {}, localStorage: any(), location: { search: '' }, matchMedia: () => ({ matches: false }) });
const { hall, AISLE, LONG, RAILS, W, rowZ, bayX, doorAt, PILLARS } = await import('../js/ui/khan/deck/umbrella_hall.js'); const { aisles, DEPTH, N } = await import('../js/ui/khan/deck/umbrella_aisles.js'); const { slipOf, monthAt, kindOf, orderOf, tagsOf, MONTHS, ROWS } = await import('../js/ui/khan/deck/umbrella_words.js'); const { DW, DH } = await import('../js/ui/khan/halls.js'); const { free } = await import('../js/ui/khan/view.js');

const G = { mesh: (m, o) => ({ made: m, ...o }), warm() {}, canvas: any() }; const ME = 0.24; const STEP = 0.2; let bad = 0; const no = (seed, what) => { bad += 1; if (bad < 20) console.log(`seed ${seed}: ${what}`); };
// Everywhere that she can get to from x, z.
const reach = (walls, x, z) => { const on = new Set(); const key = (i, j) => i * 10000 + j; const q = [[Math.round(x / STEP), Math.round(z / STEP)]]; on.add(key(...q[0])); while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (on.has(k) || Math.abs(j + b) > 400) continue; const [u, v] = [(i + a) * STEP, (j + b) * STEP]; if (v > 0 || !free(u, v, walls, ME)) continue; on.add(k); q.push([i + a, j + b]); } } return (u, v, near) => { const n = Math.ceil(near / STEP); const [i, j] = [Math.round(u / STEP), Math.round(v / STEP)]; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (on.has(key(i + a, j + b)) && Math.hypot((i + a) * STEP - u, (j + b) * STEP - v) <= near) return true; return false; }; };
// Whether anything that's been made goes through a box.
const through = (items, [x0, x1, y0, y1, z0, z1]) => { for (const it of items) { if (!it.made?.parts) continue; const [ox, oy, oz] = it.m ? [it.m[12], it.m[13], it.m[14]] : [0, 0, 0]; if (it.decal) continue; for (const [mat, l] of it.made.parts) for (let i = 0; i < l.length; i += 27) { const X = [l[i], l[i + 9], l[i + 18]]; const Y = [l[i + 1], l[i + 10], l[i + 19]]; const Z = [l[i + 2], l[i + 11], l[i + 20]]; if (Math.max(...X) + ox > x0 && Math.min(...X) + ox < x1 && Math.max(...Y) + oy > y0 && Math.min(...Y) + oy < y1 && Math.max(...Z) + oz > z0 && Math.min(...Z) + oz < z1) return mat; } } return null; };

const seen = new Map(); let spots = 0;
for (let seed = 1; seed <= 240; seed++) {
  // What's written down has to lead to where it is.
  const year = 2004 + seed % 5; const slip = slipOf(seed, year); const kind = kindOf(seed); if (slip.years[slip.row] !== slip.year || new Set(slip.years).size !== ROWS || slip.years.some((y, i) => i && y >= slip.years[i - 1])) no(seed, `the years on the rows are wrong: ${slip.years}`); if (MONTHS[monthAt(slip, slip.side, slip.slot)] !== slip.month) no(seed, 'it’s under the wrong month');
  // ── the hall ──
  const S = hall(G, { ...slip, kind, seed }); const Z = S.spot; if (!Number.isFinite(Z.x) || Z.hook == null) { no(seed, 'there’s no place for it on the rail'); continue; }
  if (Z.y !== RAILS[0] || Z.z !== rowZ(slip.row)) no(seed, 'it isn’t on the rail of its row'); const ax = Math.abs(Z.x); if (ax < AISLE || ax > LONG || Math.sign(Z.x) !== slip.side) no(seed, 'it’s past the end of the rail'); if (Math.abs(ax - bayX(1, slip.slot)) > 1.5) no(seed, 'it’s under the wrong plate'); for (let p = AISLE; p <= LONG + 0.01; p += 4.5) if (Math.abs(ax - p) < 0.25) no(seed, 'it’s in a post');
  const [d0, d1] = [Z.doorZ - DW / 2 - ME, Z.doorZ + DW / 2 + ME]; for (const p of PILLARS) if (p + 0.28 > d0 && p - 0.28 < d1) no(seed, 'there’s a pillar in the way out'); if (Z.doorZ !== doorAt(slip.row) || Z.doorX !== slip.side * W) no(seed, 'the way out isn’t at the end of her row'); for (const w of S.walls) if (w.hw > 0.1 && w.hw < W && Math.abs(Z.doorX - slip.side * 0.5 - w.x) < w.hw + 0.3 && Math.abs(Z.doorZ - w.z) < w.hd + DW / 2) no(seed, 'something’s standing in front of the way out');
  // The ones that look the same are only built and walked through the one time, because it takes a while.
  const key = `${slip.row} ${slip.side}`; const built = seen.has(key); if (!built) seen.set(key, reach(S.walls, 0, -0.6)); const to = seen.get(key); if (!to(Z.x, Z.z + 0.7, 0.3) || !to(Z.x, Z.z - 0.7, 0.3)) no(seed, 'she can’t get to it'); if (!to(Z.doorX - slip.side * 0.5, Z.doorZ, 0.25)) no(seed, 'she can’t get to the way out');
  if (!built) {
    while (!S.more(1e9)); const s = slip.side; const xs = [s * (W - 1.1), s * (W - 0.05)].sort((a, b) => a - b); const hit = through(S.items, [...xs, 0.25, DH - 0.12, Z.doorZ - DW / 2 + 0.06, Z.doorZ + DW / 2 - 0.06]); if (hit) no(seed, `there’s ${hit} in the way out`);
    if (Math.hypot(S.mine.m[12] - Z.x, S.mine.m[13] - Z.y, S.mine.m[14] - Z.z) > 1e-3) no(seed, 'it’s been put somewhere else'); if (S.own.some((q) => Math.abs(q.x - Z.x) < 0.85)) no(seed, 'there’s another one in the same place'); const front = through(S.items.filter((it) => it !== S.mine && it !== S.hat), [Z.x - 0.09, Z.x + 0.09, 1.3, 2.05, Z.z - 0.9, Z.z + 0.9]); if (front) no(seed, `there’s ${front} in front of it`);
  }
  // ── the shelves ──
  const E0 = { G, calm: false, add: (Q, it) => Q.items.push(it), d: {} }; const T = aisles(E0, { seed, slip, kind, tags: tagsOf({ year, slip, kind }), order: orderOf(seed) }); const go = reach([...T.walls, { x: 0, z: -DEPTH - 0.4, hw: 3, hd: 0.2, ry: 0 }], 0, -0.4);
  if (!go(0, -DEPTH + 0.3, 0.3)) no(seed, 'she can’t get to the end of the shelves'); if (new Set(T.K).size !== N) no(seed, 'one of the aisles is in there twice'); for (const p of T.pts) { spots += 1; if (!go(p.x, p.z, 1.3)) no(seed, `she can’t get to ${p.id}`); }
}
console.log(bad ? `${bad} things are wrong` : `OK: 240 seeds, ${seen.size} different halls, and ${spots} things on the shelves that she can get to`); process.exit(bad ? 1 : 0);
