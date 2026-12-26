// How the last night goes (Agnes Khan; docs/khan/HORROR16.md §2, HORROR17.md §3): where the light gets in, how far it's come, and who's knocking. Nothing's drawn in here.
//
// It's light, then a knock, then light, then a knock, three times, and then light until it's morning. It's never both at once. T.phase is 'light', 'come' (she's on her way up),
// 'here' (she's at the door) or 'rest' (she's gone, and it leaves Khan alone for a moment). While somebody's there nothing new comes loose, and wherever it's still open it only crawls.
// keep.js has her room in 3D and the version in words, and both of them ask this.
//
//   tide(spec, { rand, on }) → T
//     spec: { room, given, other, weak, broke, soft, knocks: [{ id, real }], wait, secs }   wait: how long she stays at the door, in seconds
//       other: 'made' if there's another blanket. broke: how many of their rules she broke, and that's how far in it starts. soft: Gentler horror
//     on(kind, …)        'open' leak · 'shut' leak, thing · 'come' 'here' 'soon' 'go' knock · 'round' which one · 'last' · 'end' res
//   T.step(dt, { x, z })   once a frame, with where she's standing
//   T.push(id, dt)       she's holding the light back at that place. When it's all the way back, whatever she's carrying stays there
//   T.take(id) · T.drop(x, z)   one thing at a time
//   T.send() · T.open()         while somebody's there: she sends her away, or she opens the door. T.aside: what's under the door has been pulled out of the way of the paper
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

// How long the light goes on for each time, in seconds: before each of the three knocks, and then until it's morning.
export const ROUNDS = [46, 52, 58, 36];
const CRAWL = 0.0045; // meters in a second, while there's somebody at the door
const KNEEL = [0, 1.35]; // where she has to be to push something under it
export function tide(spec, { rand = Math.random, on = () => {} } = {}) {
  const P = PLANS[spec.room] || PLANS.dorm; const soft = !!spec.soft; const broke = clamp(spec.broke || 0, 0, 6); const slow = spec.weak ? WEAK : 1; const pace = soft ? 1 : spec.pace || 1; const SUM = ROUNDS.reduce((a, b) => a + b, 0); const LEN = spec.secs || SUM; const K = LEN / SUM; const len = ROUNDS.map((s) => s * K); const LAST = LEN - len[3]; const given = spec.given || []; const wait = spec.wait || (soft ? 300 : 130);
  const rnd = (a, b) => a + rand() * (b - a); const log = []; const sent = [];

  // ── what there is to hold it back with ──
  const things = {}; for (const [id, at] of Object.entries(P.things)) if (!given.includes(id) && (id !== 'blanket2' || spec.other === 'made')) things[id] = { id, at: 'home', pos: at };
  if (!given.includes('rosary')) things.rosary = { id: 'rosary', at: 'wrist', pos: null };

  // What she's given away isn't there to use, and it's harder without that, but never hopeless. bare: her own hands hold it longer. mild: it's a little slower. pause: it leaves her more time before the next one comes loose.
  const lack = clamp((Object.keys(P.things).length + 1 - Object.keys(things).length) / 4, 0, 1); const bare = 1 + 0.25 * lack; const mild = (P === PLANS.kitchen ? 0.97 : 1) - 0.05 * lack - (spec.weak ? 0.04 : 0) - 0.006 * broke; const pause = 1 + 0.15 * lack + (spec.weak ? 0.1 : 0);

  // ── where it comes in. The door's first, and then the others, in no order that she could know: one more in the first round, one in the second and two in the third ──
  const mid = Object.keys(P.leaks).filter((k) => k !== 'door' && k !== 'wall'); for (let i = mid.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [mid[i], mid[j]] = [mid[j], mid[i]]; }
  const NEW = [[['door', 1.5], [mid[0], 25]], [[mid[1], 5]], [[mid[2], 5], ['wall', 27]], []]; const when = {}; NEW.forEach((l, i) => l.forEach(([id, t]) => { when[id] = [i, t * K * (soft ? 1.15 : 1) + (t > 2 ? rnd(-2, 2) * K : 0)]; }));
  const leaks = Object.entries(P.leaks).map(([id, q]) => ({ ...q, id, on: false, open: false, r: 0, b: 0, base: 0, peak: 0, hold: 0, had: 0, set: 0, n: 0, t: 0, wear: 1, thing: null, away: false, pushed: 0, still: 0 })); const by = Object.fromEntries(leaks.map((L) => [L.id, L]));
  by.door.b = by.door.base = 0.1 + 0.05 * broke; if (things.photo) { things.photo.at = 'wall'; by.wall.thing = 'photo'; }

  // ── the floor ──
  const cells = []; const [x0, x1, z0, z1] = P.bounds; for (let x = x0; x <= x1 + 0.001; x += 0.1) for (let z = z0; z <= z1 + 0.001; z += 0.1) { if (P.full.some(([a, b, w, d]) => Math.abs(x - a) < w + 0.2 && Math.abs(z - b) < d + 0.2)) continue; cells.push({ x, z, k: 1 + WOB * wob(x, z), d: leaks.map((L) => from(L, x, 0, z)) }); }
  const count = () => { let n = 0; for (const c of cells) { let ok = 1; for (let i = 0; i < leaks.length; i++) if (c.d[i] - leaks[i].r * c.k < 0.08) { ok = 0; break; } n += ok; } return n / cells.length; };
  const nearest = (x, z) => { const k = 1 + WOB * wob(x, z); let e = 9; let L = null; for (const q of leaks) { if (q.r <= 0.002) continue; const d = from(q, x, 0, z) - q.r * k; if (d < e) { e = d; L = q; } } return [e, L]; };

  let over = false; let counted = 0; let at = 0; let next = 0; const plan = (spec.knocks || []).slice(0, 3).map((k, i) => ({ ...k, i, state: 'wait', t: 0 })); // at: how long this round's been going on. next: how long the break is
  const end = (res) => { if (over) return; over = true; on('end', { ...res, sent, log }); };
  const T = {
    t: 0, LEN, LAST, ROUNDS: len, plan: P, leaks, by, things, hand: null, free: 1, inside: 0, deep: 0, knock: null, sent, log, soft, phase: 'light', round: 0, aside: false, get over() { return over; }, get last() { return T.round === 3; }, get left() { return T.phase === 'light' ? len[T.round] - at : 0; },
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
      const L = by[id]; if (!L || over || !T.can(L)) return false; const w = T.with(L); if (L.open && !L.pushed) L.b = Math.max(L.b, L.base + (soft ? 0.1 : 0.22) * Math.max(0, L.peak - L.base - 0.4)); L.pushed = 0.25;
      L.r = Math.max(L.b, L.r - dt * (w ? 0.6 : 0.5) / slow); if (L.r > L.b + 0.015) return false; L.set += dt; if (L.set < (w ? 0.75 : 0.5) * slow) return false;
      // It's in place.
      if (w && w === T.hand) { if (L.thing && L.thing !== w) { const o = things[L.thing]; o.at = o.id === 'rosary' ? 'wrist' : 'floor'; o.pos = [L.stand[0], 0.05, L.stand[1]]; } T.hand = null; } if (w) { L.thing = w; things[w].at = id; }
      L.open = false; L.set = 0; L.pushed = 0; L.n += 1; L.had = L.hold = (w ? L.fit[w][0] : L.bare[0] * bare) * L.wear * (soft ? 1.35 : 1) * mix(1, 0.7, clamp(T.t / LAST, 0, 1)) * (T.last ? 0.36 * pause : 1) * rnd(0.9, 1.1) / pace; L.wear = Math.max(0.6, L.wear * 0.93); on('shut', L, w); return true;
    },
    // Somebody's at the door.
    send() { const k = T.knock; if (!k || k.state !== 'here' || over) return false; leave(k); return true; },
    open() { const k = T.knock; if (!k || k.state !== 'here' || over) return false; end({ open: k.id }); return true; },
    stop() { over = true; },
    step(dt, me) {
      if (over) return; const lit = T.phase === 'light'; if (lit) { T.t += dt; at += dt; }
      const { t } = T; const u = clamp(t / LAST, 0, 1); const { last } = T; const tired = mix(0.8, 1, clamp((T.free - 0.1) / 0.5, 0, 1));
      const [e, S] = nearest(me.x, me.z); const inn = e < -0.05; T.inside = inn && lit ? T.inside + dt : Math.max(0, T.inside - dt * 2.5); T.deep = -e;
      for (const L of leaks) {
        if (!L.on) { const w = when[L.id]; if (!lit || T.round < w[0] || (T.round === w[0] && at < w[1])) continue; L.on = true; L.hold = L.thing ? 0.01 : 0; }
        if (lit) L.t += dt; if (L.pushed > 0) { L.pushed -= dt; if (L.pushed <= 0) { L.pushed = 0; L.set = 0; } }
        // A little of it stays wherever it's been, and that's more the longer it goes on.
        if (lit && !soft) { const more = dt * pace * mild * (last ? 0.007 : 0.003 + 8e-05 * broke) * (L.t > 14 ? 1 : 0); L.b += more; L.base += more; }
        if (!L.open) { if (lit) L.hold -= dt; L.r += clamp(L.b - L.r, -0.3 * dt, 0.05 * dt); if (lit && L.hold <= 0) { L.open = true; L.base = L.b; L.peak = L.r; L.away = false; L.still = 1.1; on('open', L); } continue; }
        if (L.pushed > 0) continue;
        if (!lit) {
          // It leaves her enough room to get down on the floor by the door, and it goes a long way back when they've gone.
          const room = Math.max(L.b, from(L, KNEEL[0], 0, KNEEL[1]) - 0.45); if (L.r > room) L.r -= Math.min(L.r - room, 0.4 * dt); else if (T.phase === 'rest') L.r = Math.max(L.b, L.r - 0.11 * dt); else if (T.phase === 'here') L.r = Math.min(room, L.r + (soft ? 0.5 : 1) * CRAWL * dt); L.peak = Math.max(L.b, L.r); continue;
        }
        if (L.still > 0) L.still -= dt;
        let v = (soft ? 0.6 : 1) * pace * mild * tired * (0.03 + 0.021 * u + (last ? 0.006 : 0)) * (L.still > 0 ? 0.5 : 1); if (inn && L === S) { v += soft ? 0.03 : 0.08; if (!soft) { L.b += dt * 0.015; L.base += dt * 0.015; } }
        L.r += v * dt; L.peak = Math.max(L.peak, L.r); if (!L.away && L.r > L.base + 0.75) { L.away = true; log.push(L.id); }
      }
      phases(dt); counted -= dt; if (counted <= 0) { counted = 0.2; T.free = count(); }
      if (T.phase === 'light' && !over && (T.free < 0.045 || T.inside > 10)) end({ floor: true });
    },
  };
  // ── the three of them ──
  const to = (phase) => { T.phase = phase; at = 0; };
  const leave = (k) => { if (k.state === 'gone') return; k.state = 'gone'; sent.push(k.id); T.knock = null; T.aside = false; next = 9; to('rest'); on('go', k); };
  function phases(dt) {
    if (T.phase === 'light') {
      if (at < len[T.round]) return; if (T.last) { end({ shut: true }); return; }
      const k = plan[T.round]; if (!k) { begin(); return; } k.state = 'come'; k.t = 0; T.knock = k; to('come'); on('come', k); return;
    }
    if (T.phase === 'rest') { next -= dt; if (next <= 0) begin(); return; }
    const k = T.knock; k.t += dt; if (T.phase === 'come' && k.t > 3) { k.state = 'here'; k.t = 0; to('here'); on('here', k); return; }
    if (T.phase === 'here') { if (!k.soon && k.t > wait - 30) { k.soon = true; on('soon', k); } if (k.t > wait) leave(k); }
  }
  // The light again. What she's put up holds for a few seconds more at the least, and in the last one all of it comes loose, one after the other.
  function begin() {
    T.round += 1; to('light'); for (const [i, L] of leaks.entries()) { if (!L.on) continue; L.hold = T.last ? Math.min(L.hold, 1.5 + i * 2.4 * pause) : Math.max(L.hold, 4 + i * 1.5); } if (T.last) { for (const [i, L] of leaks.entries()) if (!L.on) { L.on = true; L.hold = 1.5 + i * 2.4 * pause; } on('last'); } else on('round', T.round);
  }
  return T;
}
