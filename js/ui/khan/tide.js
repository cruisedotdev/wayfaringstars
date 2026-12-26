// How the last night goes (Agnes Khan; docs/khan/HORROR16.md §2): where the light gets in, how far it's come, and who's knocking. Nothing's drawn in here.
// keep.js has her room in 3D and the version in words, and both of them ask this.
//
//   tide(spec, { rand, on }) → T
//     spec: { room, given, other, weak, broke, soft, knocks: [{ id, real, feet, tired, steps, echo }], secs }
//       other: 'made' if there's another blanket. broke: how many of their rules she broke, and that's how far in it starts. soft: Gentler horror
//     on(kind, …)        'open' leak · 'shut' leak, thing · 'last' · 'come' 'here' 'go' knock · 'end' res
//   T.step(dt, { x, z })   once a frame, with where she's standing
//   T.push(id, dt)       she's holding the light back at that place. When it's all the way back, whatever she's carrying stays there
//   T.take(id) · T.drop(x, z)   one thing at a time
//   T.shut(dt) · T.open()       while somebody's knocking: she's holding the door shut, or she opens it
//   T.edge(x, z)         how many meters it is from there to the light, and less than nothing is in it
//   T.free               how much of the floor's left, from 0 to 1
//
// A place is where it comes in: a box in the room, from its middle (c) and half as big (h). r is how far the light's come from there, in meters, and b is how far
// it doesn't go back any more. That goes up when she's late, and a little all night long. gl.js works out the same edge for each dot (env.white), so WOB and TALL
// have to be the same in both.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const mix = (a, b, k) => a + (b - a) * k;
export const WEAK = 1.25; // how much longer everything takes when she's weak
export const TALL = 0.62; // up and down it doesn't go as fast
const WOB = 0.16; export const wob = (x, z) => 0.55 * Math.sin(x * 2.3 + 1.7 * Math.sin(z * 1.1) + 0.6) + 0.3 * Math.sin(z * 3.7 - x * 1.9 + 2.1) + 0.15 * Math.sin(x * 7.1 + z * 5.3);

// what it's called · what she has to do there with a thing, and how many seconds that lasts to begin with · with only her hands (`bare`)
const DOOR = { name: 'the door', c: [0, 0.02, 2.5], h: [0.44, 0, 0], stand: [0, 1.7], aim: [0, 0.1, 2.45], arm: 1.25, bare: [9, 'HOLD IT BACK WITH YOUR FEET'], back: 'PUSH IT BACK UNDER THE DOOR', fit: { blanket: [46, 'PUT THE BLANKET UNDER THE DOOR'], blanket2: [46, 'PUT THE BLANKET UNDER THE DOOR'], coat: [34, 'PUT YOUR COAT UNDER THE DOOR'], pillow: [22, 'PUT THE PILLOW UNDER THE DOOR'], apron: [24, 'PUT THE APRON UNDER THE DOOR'], apron2: [24, 'PUT THE APRON UNDER THE DOOR'] } };
export const PLANS = {
  dorm: {
    bounds: [-1.9, 1.9, -2.45, 2.2], full: [[1.63, -1.45, 0.55, 1.05], [-1.63, -1.45, 0.55, 1.05], [0, -2.6, 0.68, 0.14], [0.86, -2.3, 0.17, 0.17], [0, -2.18, 0.36, 0.26], [1.83, 0.95, 0.32, 0.57], [-1.91, 0.5, 0.25, 0.47], [-1.85, 1.75, 0.28, 0.475], [1.28, 1.02, 0.2, 0.2]],
    size: [2.15, -2.7, 2.5], bed: [0.6, -0.75],
    leaks: {
      door: DOOR,
      window: { name: 'the window', c: [0, 1.55, -2.7], h: [0.6, 0.5, 0], stand: [0.62, -1.65], aim: [0, 1.75, -2.6], arm: 1.4, bare: [20, 'PULL THE CURTAINS SHUT'], back: 'HANG IT BACK UP', fit: { coat: [46, 'HANG YOUR COAT OVER THE WINDOW'], blanket: [44, 'HANG THE BLANKET OVER THE WINDOW'], blanket2: [44, 'HANG THE BLANKET OVER THE WINDOW'] } },
      tv: { name: 'the television', c: [-0.045, 0.94, -1.96], h: [0.2, 0.16, 0], stand: [-0.1, -1.35], aim: [-0.04, 0.94, -1.96], arm: 1.1, bare: [16, 'TURN THE TELEVISION OFF'], back: 'PUT IT BACK OVER THE SCREEN', fit: { drum: [52, 'PUT THE DRUM IN FRONT OF THE SCREEN'], coat: [36, 'THROW YOUR COAT OVER THE TELEVISION'], blanket: [38, 'THROW THE BLANKET OVER THE TELEVISION'], blanket2: [38, 'THROW THE BLANKET OVER THE TELEVISION'], pillow: [22, 'PUT THE PILLOW IN FRONT OF THE SCREEN'] } },
      wardrobe: { name: 'the wardrobe', c: [-1.575, 1.0, 1.75], h: [0, 0.86, 0], stand: [-0.95, 1.7], aim: [-1.57, 1.05, 1.75], arm: 1.1, bare: [13, 'PUSH THE WARDROBE SHUT'], back: 'PUSH IT BACK INTO THE CRACK', fit: { rosary: [52, 'HANG YOUR ROSARY OVER THE HANDLES'], letters: [38, 'STUFF THE LETTERS INTO THE CRACK'], pillow: [20, 'PUSH THE PILLOW INTO THE CRACK'], coat: [26, 'STUFF YOUR COAT INTO THE CRACK'] } },
      wall: { name: 'the hole over your bed', c: [2.15, 1.62, -1.5], h: [0, 0, 0], stand: [0.82, -1.5], aim: [2.15, 1.62, -1.5], arm: 1.6, bare: [8, 'PUT YOUR HAND OVER THE HOLE'], back: 'PUT IT BACK OVER THE HOLE', fit: { photo: [56, 'HANG THE PHOTOGRAPH OVER THE HOLE'], drum: [38, 'HANG THE DRUM OVER THE HOLE'], letters: [38, 'STUFF THE LETTERS INTO THE HOLE'], pillow: [24, 'STUFF THE PILLOW INTO THE HOLE'] } },
    },
    things: { blanket: [1.6, 0.6, -1.2], blanket2: [-1.6, 0.6, -1.2], pillow: [1.6, 0.6, -2.1], coat: [2.05, 1.3, 1.85], drum: [-1.91, 0.85, 0.3], letters: [2.0, 0.78, 1.36], photo: [2.1, 1.62, -1.5] },
  },
  kitchen: {
    bounds: [-2.15, 2.15, -2.25, 2.2], full: [[0, -2.08, 0.35, 0.28], [0.62, -1.98, 0.14, 0.14], [2.04, -0.9, 0.33, 0.97], [-2.04, -0.9, 0.33, 0.97], [0.95, 0.75, 0.42, 0.52], [-2.12, 1.35, 0.3, 0.67], [-1.32, -1.98, 0.36, 0.26], [0.28, 0.75, 0.2, 0.2]],
    size: [2.4, -2.5, 2.5], bed: [1.3, -0.95],
    leaks: {
      door: DOOR,
      window: { name: 'the window', c: [2.4, 1.55, -0.9], h: [0, 0.34, 0.4], stand: [1.35, -0.9], aim: [2.36, 1.6, -0.9], arm: 1.35, bare: [8, 'HOLD YOUR HANDS OVER THE WINDOW'], back: 'HANG IT BACK UP', fit: { apron: [42, 'HANG THE APRON OVER THE WINDOW'], apron2: [42, 'HANG THE APRON OVER THE WINDOW'], blanket: [46, 'HANG THE BLANKET OVER THE WINDOW'], blanket2: [46, 'HANG THE BLANKET OVER THE WINDOW'] } },
      tv: { name: 'the television', c: [-1.256, 0.94, -1.77], h: [0.15, 0.16, 0.08], stand: [-0.95, -1.15], aim: [-1.25, 0.94, -1.77], arm: 1.1, bare: [16, 'TURN THE TELEVISION OFF'], back: 'PUT IT BACK OVER THE SCREEN', fit: { drum: [52, 'PUT THE DRUM IN FRONT OF THE SCREEN'], blanket: [38, 'THROW THE BLANKET OVER THE TELEVISION'], blanket2: [38, 'THROW THE BLANKET OVER THE TELEVISION'], apron: [30, 'THROW THE APRON OVER THE TELEVISION'], apron2: [30, 'THROW THE APRON OVER THE TELEVISION'], pillow: [22, 'PUT THE PILLOW IN FRONT OF THE SCREEN'] } },
      tap: { name: 'the tap', c: [-2.12, 0.82, 1.6], h: [0.12, 0.05, 0.16], stand: [-1.45, 1.6], aim: [-2.18, 1.0, 1.6], arm: 1.15, bare: [17, 'TURN THE TAP OFF'], back: 'STUFF IT BACK IN', fit: { rosary: [52, 'HANG YOUR ROSARY OVER THE TAP'], apron: [34, 'STUFF THE APRON INTO THE SINK'], apron2: [34, 'STUFF THE APRON INTO THE SINK'], letters: [24, 'STUFF THE LETTERS INTO THE TAP'], pillow: [28, 'PUSH THE PILLOW INTO THE SINK'] } },
      wall: { name: 'the hole over your bench', c: [2.4, 1.35, -1.75], h: [0, 0, 0], stand: [1.35, -1.75], aim: [2.4, 1.35, -1.75], arm: 1.4, bare: [8, 'PUT YOUR HAND OVER THE HOLE'], back: 'PUT IT BACK OVER THE HOLE', fit: { photo: [56, 'HANG THE PHOTOGRAPH OVER THE HOLE'], drum: [38, 'HANG THE DRUM OVER THE HOLE'], letters: [38, 'STUFF THE LETTERS INTO THE HOLE'], pillow: [24, 'STUFF THE PILLOW INTO THE HOLE'] } },
    },
    things: { blanket: [2.04, 0.56, -0.6], blanket2: [-2.04, 0.56, -0.6], pillow: [2.04, 0.56, -1.6], apron: [2.3, 1.35, 1.55], apron2: [2.3, 1.35, 1.88], drum: [-1.0, 1.55, -2.42], letters: [0.74, 0.78, 1.08], photo: [2.36, 1.35, -1.75] },
  },
};
export const NAMES = { blanket: 'the blanket', blanket2: 'the other blanket', pillow: 'the pillow', coat: 'your coat', apron: 'an apron', apron2: 'another apron', drum: 'your drum', letters: 'the letters', photo: 'the photograph', rosary: 'your rosary' };

// How far from a place to somewhere, the way that the light goes. y: how high.
export const from = (L, x, y, z) => Math.hypot(Math.max(0, Math.abs(x - L.c[0]) - L.h[0]), TALL * Math.max(0, Math.abs(y - L.c[1]) - L.h[1]), Math.max(0, Math.abs(z - L.c[2]) - L.h[2]));
const flat = (L, x, z) => Math.hypot(Math.max(0, Math.abs(x - L.c[0]) - L.h[0]), Math.max(0, Math.abs(z - L.c[2]) - L.h[2]));

export function tide(spec, { rand = Math.random, on = () => {} } = {}) {
  const P = PLANS[spec.room] || PLANS.dorm; const soft = !!spec.soft; const broke = clamp(spec.broke || 0, 0, 6); const slow = spec.weak ? WEAK : 1; const pace = soft ? 1 : spec.pace || 1; const LEN = spec.secs || 312; const K = LEN / 312; const LAST = LEN - 58 * K; const given = spec.given || [];
  const rnd = (a, b) => a + rand() * (b - a); const log = []; const sent = [];

  // ── what there is to hold it back with ──
  const things = {}; for (const [id, at] of Object.entries(P.things)) if (!given.includes(id) && (id !== 'blanket2' || spec.other === 'made')) things[id] = { id, at: 'home', pos: at };
  if (!given.includes('rosary')) things.rosary = { id: 'rosary', at: 'wrist', pos: null };

  // What she's given away isn't there to use, and it's harder without that, but never hopeless. bare: her own hands hold it longer. mild: it's a little slower. pause: it leaves her more time before the next one comes loose.
  const lack = clamp((Object.keys(P.things).length + 1 - Object.keys(things).length) / 4, 0, 1); const bare = 1 + 0.25 * lack; const mild = (P === PLANS.kitchen ? 0.97 : 1) - 0.05 * lack - (spec.weak ? 0.04 : 0) - 0.006 * broke; const pause = 1 + 0.15 * lack + (spec.weak ? 0.1 : 0);

  // ── where it comes in. The door's first, and then the others, in no order that she could know ──
  const mid = Object.keys(P.leaks).filter((k) => k !== 'door' && k !== 'wall'); for (let i = mid.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [mid[i], mid[j]] = [mid[j], mid[i]]; }
  const early = 1 - broke * 0.02; const when = { door: 2 }; mid.forEach((k, i) => { when[k] = ([30, 58, 92][i] * early * (soft ? 1.15 : 1) + rnd(-3, 3)) * K; }); when.wall = 128 * early * (soft ? 1.15 : 1) * K;
  const leaks = Object.entries(P.leaks).map(([id, q]) => ({ ...q, id, when: when[id], on: false, open: false, r: 0, b: 0, base: 0, peak: 0, hold: 0, had: 0, set: 0, n: 0, wear: 1, thing: null, away: false, pushed: 0, still: 0 })); const by = Object.fromEntries(leaks.map((L) => [L.id, L]));
  by.door.b = by.door.base = 0.1 + 0.06 * broke; if (things.photo) { things.photo.at = 'wall'; by.wall.thing = 'photo'; }

  // ── the floor ──
  const cells = []; const [x0, x1, z0, z1] = P.bounds; for (let x = x0; x <= x1 + 0.001; x += 0.1) for (let z = z0; z <= z1 + 0.001; z += 0.1) { if (P.full.some(([a, b, w, d]) => Math.abs(x - a) < w + 0.2 && Math.abs(z - b) < d + 0.2)) continue; cells.push({ x, z, k: 1 + WOB * wob(x, z), d: leaks.map((L) => from(L, x, 0, z)) }); }
  const count = () => { let n = 0; for (const c of cells) { let ok = 1; for (let i = 0; i < leaks.length; i++) if (c.d[i] - leaks[i].r * c.k < 0.08) { ok = 0; break; } n += ok; } return n / cells.length; };
  const nearest = (x, z) => { const k = 1 + WOB * wob(x, z); let e = 9; let L = null; for (const q of leaks) { if (q.r <= 0.002) continue; const d = from(q, x, 0, z) - q.r * k; if (d < e) { e = d; L = q; } } return [e, L]; };

  let over = false; let counted = 0; const plan = (spec.knocks || []).slice(0, 3).map((k, i) => ({ ...k, i, at: [84 * K, 166 * K, LAST + 11 * K][i] + rnd(-4, 4) * K, long: rnd(24, 28) * Math.max(K, 0.7), state: 'wait', t: 0, held: 0 }));
  const end = (res) => { if (over) return; over = true; on('end', { ...res, sent, log }); };
  const T = {
    t: 0, LEN, LAST, plan: P, leaks, by, things, hand: null, free: 1, inside: 0, deep: 0, knock: null, sent, log, soft, get over() { return over; }, get last() { return T.t >= LAST; }, late: false,
    edge: (x, z) => nearest(x, z)[0], source: (x, z) => nearest(x, z)[1], flat,
    fits: (L, id) => !!(id && L.fit[id]),
    // What she'd use there: what's in her hand, or what's still lying there, or her rosary, or nothing.
    with(L) { return T.fits(L, T.hand) ? T.hand : L.thing || (T.hand == null && things.rosary?.at === 'wrist' && L.fit.rosary ? 'rosary' : null); },
    // It's open, or she's got something in her hand that's better than what's there now.
    can(L) { return L.on && (L.open || (T.fits(L, T.hand) && L.fit[T.hand][0] > (L.thing ? L.fit[L.thing][0] : L.bare[0]))); },
    label(L) { const w = T.with(L); return !w ? L.bare[1] : L.thing === w && T.hand !== w ? L.back : L.fit[w][1]; },
    // Near enough to do something about it, wherever the light's got to.
    near(L, x, z) { return flat(L, x, z) - Math.max(0, L.r - 0.25) < L.arm; },
    take(id, x, z) { const q = things[id]; if (!q || over || T.hand === id) return false; if (T.hand) T.drop(x, z); const L = by[q.at]; if (L && L.thing === id) { L.thing = null; if (!L.open && L.on) L.hold = Math.min(L.hold, 1.2); } q.at = 'hand'; T.hand = id; return true; },
    drop(x, z) { const q = things[T.hand]; if (!q) return; T.hand = null; q.at = q.id === 'rosary' ? 'wrist' : 'floor'; q.pos = [x, 0.05, z]; },
    push(id, dt) {
      const L = by[id]; if (!L || over || !T.can(L)) return false; const w = T.with(L); if (L.open && !L.pushed) L.b = Math.max(L.b, L.base + (soft ? 0.1 : 0.3) * Math.max(0, L.peak - L.base - 0.4)); L.pushed = 0.25;
      L.r = Math.max(L.b, L.r - dt * (w ? 0.52 : 0.44) / slow); if (L.r > L.b + 0.015) return false; L.set += dt; if (L.set < (w ? 0.75 : 0.5) * slow) return false;
      // It's in place.
      if (w && w === T.hand) { if (L.thing && L.thing !== w) { const o = things[L.thing]; o.at = o.id === 'rosary' ? 'wrist' : 'floor'; o.pos = [L.stand[0], 0.05, L.stand[1]]; } T.hand = null; } if (w) { L.thing = w; things[w].at = id; }
      L.open = false; L.set = 0; L.pushed = 0; L.n += 1; L.had = L.hold = (w ? L.fit[w][0] : L.bare[0] * bare) * L.wear * (soft ? 1.35 : 1) * mix(1, 0.62, clamp(T.t / LAST, 0, 1)) * (T.last ? 0.315 * pause : 1) * rnd(0.88, 1.12) / pace; L.wear = Math.max(0.5, L.wear * 0.9); on('shut', L, w); return true;
    },
    // Somebody's knocking.
    shut(dt) { const k = T.knock; if (!k || k.state !== 'here' || over) return; k.held += dt; k.holding = 0.25; T.push('door', dt); if (k.held > 4.6 * (spec.weak ? 1.25 : 1)) leave(k); },
    open() { const k = T.knock; if (!k || k.state !== 'here' || over) return false; end({ open: k.id }); return true; },
    stop() { over = true; },
    step(dt, me) {
      if (over) return; T.t += dt; const { t } = T; const u = clamp(t / LAST, 0, 1); const last = t >= LAST; const tired = mix(0.85, 1, clamp((T.free - 0.1) / 0.5, 0, 1)); if (last && !T.late) { T.late = true; for (const [i, L] of leaks.entries()) { L.on = true; if (!L.open) L.hold = Math.min(L.hold, 0.6 + i * 1.6 * pause); } on('last'); }
      const [e, S] = nearest(me.x, me.z); const inn = e < -0.05; T.inside = inn ? T.inside + dt : Math.max(0, T.inside - dt * 2.5); T.deep = -e;
      for (const L of leaks) {
        if (!L.on) { if (t < L.when) continue; L.on = true; L.hold = 0; if (L.thing) { L.hold = 0.01; } }
        if (L.pushed > 0) { L.pushed -= dt; if (L.pushed <= 0) { L.pushed = 0; L.set = 0; } }
        // A little of it stays wherever it's been, and that's more the longer it goes on.
        if (!soft) { const more = dt * pace * mild * (last ? 0.009 : 0.0036 + 8e-05 * broke) * (t - L.when > 14 ? 1 : 0); L.b += more; L.base += more; }
        if (!L.open) { L.hold -= dt; L.r += clamp(L.b - L.r, -0.3 * dt, 0.05 * dt); if (L.hold <= 0) { L.open = true; L.base = L.b; L.peak = L.r; L.away = false; L.still = 1.1; on('open', L); } continue; }
        if (L.pushed > 0) continue;
        if (L.still > 0) L.still -= dt; const k = L.id === 'door' && T.knock?.state === 'here' ? (T.knock.real ? 0.75 : 1.25) : 1;
        let v = (soft ? 0.6 : 1) * pace * mild * tired * (0.03 + 0.023 * u + (last ? 0.007 : 0)) * k * (L.still > 0 ? 0.5 : 1); if (inn && L === S) { v += soft ? 0.03 : 0.11; if (!soft) { L.b += dt * 0.022; L.base += dt * 0.022; } }
        L.r += v * dt; L.peak = Math.max(L.peak, L.r); if (!L.away && L.r > L.base + 0.75) { L.away = true; log.push(L.id); }
      }
      knocks(dt); counted -= dt; if (counted <= 0) { counted = 0.2; T.free = count(); }
      if (T.free < 0.045 || T.inside > 10) { end({ floor: true }); return; } if (t >= LEN) { const k = T.knock; if (k?.state === 'here' && !sent.includes(k.id)) sent.push(k.id); end({ shut: true }); }
    },
  };
  // ── the three of them ──
  const leave = (k) => { if (k.state === 'gone') return; k.state = 'gone'; sent.push(k.id); T.knock = null; const L = by.door; if (!L.open) L.hold = Math.min(L.hold, 14); on('go', k); };
  function knocks(dt) {
    const k = T.knock || plan.find((q) => q.state === 'wait' && T.t >= q.at); if (!k) return; k.t += dt; if (k.holding > 0) k.holding -= dt;
    if (k.state === 'wait') { k.state = 'come'; k.t = 0; T.knock = k; on('come', k); return; }
    if (k.state === 'come' && k.t > 3) {
      // Two of the others come loose while there's somebody at the door.
      k.state = 'here'; k.t = 0; on('here', k); const rest = leaks.filter((L) => L.id !== 'door' && (L.on || L.when - T.t < 30)); const need = 2 - rest.filter((L) => L.open).length; rest.filter((L) => !L.open).sort((a, b) => a.hold - b.hold).slice(0, Math.max(0, need)).forEach((L, i) => { L.on = true; L.when = Math.min(L.when, T.t); L.hold = Math.min(L.hold, 0.8 + i * 2.6 * pause); }); by.door.hold = Math.min(by.door.hold, 1.6); return;
    }
    if (k.state === 'here' && k.t > k.long) leave(k);
  }
  return T;
}
