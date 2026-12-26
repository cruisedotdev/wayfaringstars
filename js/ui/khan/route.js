// What's on the way, on the eleventh night (doors.js; docs/khan/HORROR9.md and HORROR10.md). It's picked again every time she goes
// out there, so nobody can tell anybody else what's behind the next door, or how much of it there is.
//
//   route(rand, o) → { nodes, main, heat, who, cut, nerves }. o.frights: { piano, locker }, what fright.js has dealt
//
//   nodes   [{ id, kind, o, p, area, way, next, out, odd, who }]. p: how many come before it. way: the port that she leaves by.
//           next: what's through each of them (maze.js). odd: something's wrong in there. who: there's somebody in it. fright, goes: see slam.js
//   heat    0 to 1, how much this one leaves her alone. Some of them are nearly empty, and some hardly let go of her
//   who     the one place with somebody in it, or null. There's never more than one of them on the way
//   cut     the id of the one that she wakes up at the end of, or null (horror/act2.js has the morning)
//   nerves  [{ at, what, … }]: what goes on over the top of it (nerves.js), and from which one on
//
// Four of them are there every time, once, and always about as far along (MARKS; docs/khan/HORROR16.md): the pool with no water in it, a dark way or a lit one, the
// place where the building's been cut open, and the canteen, where there's a rule. Whatever's like the last thing (KIN) doesn't come right after it.
//
// It's between six and twelve minutes long, by SECS. Two of them are joined by a door, or a sliding one (`din` and `dout`), or there's
// nothing between them (`mouth: 'open'`).

// These have the kind of door that goes into the wall, if whatever's on the other side of it can have one, too.
const SCHOOL = new Set(['passage', 'classroom', 'nurse', 'science', 'music', 'library']);
const EITHER = new Set([...SCHOOL, 'hall', 'wash', 'twin', 'sheets', 'chairs', 'rattle', 'racket', 'job']);
export const OUTSIDE = new Set(['greenhouse', 'yard', 'roof', 'arcade', 'openHall', 'out', 'grandstand']);
// About how many seconds somebody's in one of them.
export const SECS = { start: 11, phone: 37, off: 9, hall: 6, line: 11, change: 17, wash: 8, low: 9, away: 13, rattle: 11, own: 7, over: 11, turn: 18, flight: 4.2, passage: 12, classroom: 9, nurse: 9, science: 9, music: 9, library: 9, lockers: 11, gym: 13, chairs: 7, twin: 12, sheets: 13, greenhouse: 11, yard: 14, roof: 13, arcade: 13, openHall: 12, pool: 18, split: 6, around: 6.5, dim: 14, shaft: 34, mess: 27, lost: 8, lamps: 27, vast: 22, elevator: 26, laundry: 9, bathhouse: 13, staffroom: 9, grandstand: 24, konbini: 14, den: 24, gates: 9, racket: 62, keepshut: 48, hold: 36, job: 24, count: 9, asking: 12, carry: 105, home: 10, past: 11, crowd: 10, out: 19, burnt: 11 };
// What's enough by itself, so there's never one of these right after another one.
const HARD = new Set(['racket', 'keepshut', 'hold', 'job', 'carry', 'count', 'phone', 'gates', 'pool', 'split', 'around', 'dim', 'shaft', 'mess', 'lost']);
const MARKS = new Set(['pool', 'split', 'shaft', 'mess']);
// What each of them's about. Two that have something in common aren't next to each other.
const KIN = { pool: 'huge water', shaft: 'huge', vast: 'huge light', gym: 'huge', split: 'light', mess: 'light', lamps: 'light', carry: 'light', bathhouse: 'water', wash: 'water', gates: 'doors', keepshut: 'doors', racket: 'doors', rattle: 'doors', nest: 'doors', hold: 'doors', turn: 'tilt', over: 'tilt' };
const kin = (a, b) => !!KIN[a] && !!KIN[b] && KIN[a].split(' ').some((t) => KIN[b].split(' ').includes(t));

// Where each of the frights is.
const HOME = { piano: 'music', locker: 'lockers' };

export function route(rand = Math.random, { heat = null, who: only, cut: wake = null, secs = null, frights = {} } = {}) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const one = (l) => l[Math.floor(rand() * l.length)]; const half = () => rand() < 0.5;
  const some = (n, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q.slice(0, n); };
  const hot = heat ?? rand(); let long = secs ?? 292 + rand() * 262; const nodes = []; let area = 'dorm'; let sum = 0;
  const add = (kind, o = {}) => { const n = { kind, o, area, id: `${kind}${nodes.length}`, way: o.way || 'out', odd: false }; nodes.push(n); n.t = sum; n.secs = (SECS[kind] || 9) + (kind === 'gates' ? o.n * 0.75 : 0) - (o.small ? 4 : 0) + (kind === 'hall' && o.len > 8 ? 1.5 : 0); if (!o.alt) sum += n.secs; return n; };

  // ── corridors with nothing much in them ──
  const plain = (len, o = {}) => ({ len, seed: int(1, 400), shoes: one(['out', 'in', 'in', null]), lit: one([[1, 0], [0, 1], [1, 0, 1], [1, 1, 0], [1]]), ...o });
  const stairs = (n, up) => { for (let i = 0; i < n; i++) add('flight', { up, mouth: i ? null : 'door', end: i === n - 1 ? 'door' : 'turn' }); };
  const lessons = some(4, ['scrape', 'up', 'drawn', 'scrape']); const things = some(2, ['sink', 'dial']);
  const GROUPS = {
    hall: () => add('hall', plain(int(5, 14))),
    corner: () => { add('hall', plain(int(6, 9), { way: one(['left', 'right']) })); add('hall', plain(int(7, 11), { mouth: 'open' })); },
    corners: () => { const n = int(2, 4); for (let i = 0; i < n; i++) add('hall', plain(int(4, 9), { way: one(['left', 'right']), mouth: i ? 'open' : 'door' })); add('hall', plain(int(5, 9), { mouth: 'open' })); },
    // It goes two ways (ways.js). One of them's dark and short, the other one's lit and goes around, and either of them's all right.
    split: () => { const dark = one(['left', 'right']); add('split', { way: 'both', dark, seed: int(1, 400) }); for (let n = 0; n < 3; n++) add('around', { n, mouth: 'open', turn: dark, ...(n < 2 ? { way: dark } : {}) }); add('dim', { mouth: 'open', alt: true }).alt = true; },
    // Where she is afterwards, if she's broken the rule in there. It comes out at the same place.
    mess: () => { const n = add('mess', {}); const turn = one(['left', 'right']); const l = add('lost', { n: 0, alt: true, way: turn, turn }); add('lost', { n: 1, alt: true, mouth: 'open' }).alt = l.alt = true; n.o.lost = l.id; },
    nest: () => { const n = int(2, 5); for (let i = 0; i < n; i++) add('hall', { len: 1.12, doors: 0, bulb: true, things: false, reach: 0.95, seed: 20 + i, small: true }); },
    // The same way every time, and each of them's shorter. It'd have to go through itself.
    lefts: () => { const n = int(4, 5); const way = one(['left', 'right']); for (let i = 0; i < n; i++) add('hall', { len: 9.6 - i * 6 / (n - 1), ...(i < n - 1 ? { way } : {}), mouth: i ? 'open' : 'door', doors: i < n - 2 ? 1 : 0, shoes: 'in', lit: [i % 2 ? 0 : 1, 1], hand: 0.15, seed: 40 + i }); },
    // Three to thirty of them, and nobody can tell how many from the first few. In some, one of them doesn't shut. In some, they're open before she gets there.
    gates: () => { const n = rand() < 0.28 ? int(17, 30) : rand() < 0.5 ? int(3, 6) : int(7, 16); const q = rand(); add('gates', { n, gap: 1.18 + rand() * 0.75, seed: int(1, 400), stays: q < 0.24 && n > 4 ? int(1, n - 3) : null, ahead: q > 0.76 && n > 5 ? int(2, n - 4) : null }); },
    downs: () => stairs(int(1, 5), false), upstairs: () => stairs(int(1, 3), true), ups: () => stairs(int(2, 4), true),
    passage: () => add('passage', { len: int(12, 19), lit: one([[1, 0, 0], [1, 0, 1], [0, 1, 0]]), sink: half(), seed: int(1, 90) }),
    classroom: () => add('classroom', { what: lessons.pop() || 'none', flip: half(), seed: int(1, 90) }),
    phone: () => { const way = one(['left', 'right']); add('phone', { way, mouth: 'door' }); add('off', { mouth: 'open' }); },
    count: () => { add('count', {}); add('asking', {}); add('count', { again: true }); }, job: () => add('job', { what: things.pop() || 'sink' }), carry: () => add('carry', { seed: int(1, 9999) }), keepshut: () => add('keepshut', { again: Math.round(3 + hot * 5) }), racket: () => add('racket', { most: Math.round(8 + hot * 6) }), hold: () => add('hold', { seed: int(1, 90) }),
  };
  const SEEDED = new Set(['greenhouse', 'yard', 'roof', 'arcade', 'openHall', 'laundry', 'bathhouse', 'staffroom', 'grandstand', 'konbini', 'elevator', 'den', 'shaft']);
  const put = (...l) => { for (const k of l) if (GROUPS[k]) GROUPS[k](); else add(k, SEEDED.has(k) ? { seed: int(1, 400), ...(k === 'konbini' ? { mode: 'hall' } : {}) } : {}); };

  // ── which way it goes ──
  // The places are in no order at all, a few at a time from each, and it's as long as it's going to be. Between them there are
  // corridors with nothing in them, so that she can never tell from the last one what the next one's going to be like.
  const AREAS = {
    dorm: some(11, ['line', 'nest', 'change', 'wash', 'low', 'away', 'rattle', 'over', 'corner', 'corners', 'twin']),
    school: some(9, ['classroom', 'nurse', 'science', 'music', 'library', 'lockers', 'gym', 'chairs', 'classroom']),
    outside: some(5, ['greenhouse', 'yard', 'roof', 'arcade', 'openHall']), big: some(4, ['lamps', 'vast', 'turn', 'sheets']), building: some(5, ['elevator', 'laundry', 'bathhouse', 'staffroom', 'downs']), away: ['konbini'],
  };
  // What can go off behind her has its own room, and it's somewhere in the first half or somewhere in the second. If she's going to wake up halfway, the one that goes off is in the first.
  const ends = wake ?? rand() < 0.5; const loud = Object.keys(frights).filter((k) => HOME[k]); if (rand() < 0.5) loud.reverse(); if (ends) loud.sort((a, b) => frights[b] - frights[a]); const early = loud.length > 1 || ends || rand() < 0.5; const slots = loud.map((k, i) => [k, i || !early ? 0.56 + rand() * 0.18 : 0.2 + rand() * 0.18]);
  if (loud.length) AREAS.school = AREAS.school.filter((k) => !loud.some((f) => HOME[f] === k));
  const last = 88; const strain = some(6, ['racket', 'keepshut', 'hold', 'job', 'count', 'carry']); const much = Math.round(hot * 4.4 + rand() * 0.8); const hard = strain.slice(0, much); if (hard.includes('carry') && secs == null) long += 85; // the one with the lamp's a long one, and the rest of it's only a bit shorter for that
  if (hot > 0.72 && !hard.includes('job')) hard.push('job'); const doors = hot < 0.2 ? int(0, 1) : int(1, 3); for (let i = 0; i < doors; i++) hard.push('gates'); if (rand() < 0.5) hard.push('den'); const cost = (l) => l.reduce((s, k) => s + (SECS[k] || 9) + (k === 'count' ? 21 : k === 'gates' ? 9 : 0), 0);
  // What's always there comes first: the way back, the four of them with a corridor on each side, the telephone, and what goes off. The ones that don't leave her alone get most of what's left, and no more than that.
  const always = last + 130 + 60 + slots.length * 22; const due = some(hard.length, hard); while (due.length && cost(due) > Math.max(48, (long - always) * 0.85)) due.splice(int(0, due.length - 1), 1); const extra = cost(due); const every = Math.max(1, (long - always - extra) / (due.length + 1));
  const marks = [[0.17 + rand() * 0.07, 'pool'], [0.45 + rand() * 0.05, 'split'], [0.73 + rand() * 0.06, 'shaft'], [rand() < 0.5 ? 0.31 + rand() * 0.04 : 0.89, 'mess']].sort((a, b) => a[0] - b[0]);
  // The last one in there that's all right after what's just been, and before the next one that's always there. If there isn't one, it's the last one.
  const pick = (l) => { const next = marks.length && long * marks[0][0] - sum < 40 ? marks[0][1] : null; let i = l.length - 1; while (i >= 0 && (kin(l[i], was) || kin(l[i], next))) i--; return l.splice(i < 0 ? l.length - 1 : i, 1)[0]; };
  add('start', { way: one(['left', 'right']) }); add('hall', plain(int(6, 10), { mouth: 'open' })); let next = every * (0.55 + rand() * 0.6); let called = false; let prev = 'dorm'; let was = null; let dry = 0;
  while ((sum < long - last || marks.length || slots.length || due.length) && dry < 40) {
    // The telephone's always on the way somewhere, in the first half.
    if (!called && sum > long * (0.08 + rand() * 0.3)) { area = 'dorm'; put('phone'); called = true; was = 'phone'; continue; }
    // With an ordinary corridor before it, and one after it.
    if (marks.length && sum > long * marks[0][0] && !HARD.has(was)) { const [, k] = marks.shift(); if (nodes[nodes.length - 1].kind !== 'hall') { area = 'dorm'; put('hall'); } area = 'big'; put(k); was = k; if (k !== 'split') { area = 'dorm'; put('hall'); } continue; }
    if (due.length && sum > next && !HARD.has(was)) { const k = pick(due); area = 'building'; put(k); was = k; next = sum + every * (0.6 + rand() * 0.8); continue; }
    if (slots.length && sum > long * slots[0][1] && !HARD.has(was)) { const [k] = slots.shift(); area = 'school'; put('passage'); Object.assign(add(HOME[k], {}), { fright: k, goes: frights[k] }); prev = 'school'; was = HOME[k]; continue; }
    const open = Object.keys(AREAS).filter((a) => AREAS[a].length); if (!open.length) { area = 'dorm'; put('corner'); dry += 1; continue; } area = open.includes(prev) && rand() < (prev === 'big' ? 0.7 : 0.62) ? prev : one(open.includes('big') ? [...open, 'big', 'big'] : open); if (area === 'school' && (prev !== 'school' || rand() < 0.22)) put('passage'); prev = area;
    const k = pick(AREAS[area]); if (OUTSIDE.has(k) && OUTSIDE.has(nodes[nodes.length - 1].kind)) { area = 'dorm'; put('hall'); area = prev; } put(k); was = k; if (rand() < 0.3) { area = 'dorm'; put(one(['hall', 'hall', 'corner'])); }
  }
  if (!called) { area = 'dorm'; put('phone'); }
  // ── back again ──
  area = 'back'; if (OUTSIDE.has(nodes[nodes.length - 1].kind) || nodes[nodes.length - 1].kind === 'hall') stairs(int(1, 2), false); put('home', 'lefts'); add('crowd', {}); put('ups', 'out', 'burnt');

  // ── what's wrong with it ──
  const main0 = nodes.filter((n) => !n.alt); let trick = null; for (const n of main0) n.odd = rand() < 0.16 + hot * 0.42 && !n.fright; for (const n of main0) if (n.kind === 'hall' && !n.o.small && n.o.len > 6 && n.area !== 'back') { const by = MARKS.has(main0[main0.indexOf(n) + 1]?.kind) || HARD.has(main0[main0.indexOf(n) - 1]?.kind); let k = by || !n.odd ? 'none' : one(['behind', 'knock', 'ajar', 'one', 'shoes', 'one', 'shoes']); if (k === trick && k !== 'none') k = one(['behind', 'knock', 'ajar', 'one', 'shoes'].filter((q) => q !== k)); n.o.trick = k; if (k !== 'none') trick = k; }
  // There's somebody in one of them, or there isn't anybody. Most of these are easy to walk past without seeing.
  const HIDE = ['twin', 'library', 'greenhouse', 'line', 'classroom', 'lamps', 'hall']; const spots = main0.filter((n) => HIDE.includes(n.kind) && n.area !== 'back' && !(n.kind === 'hall' && (n.o.small || n.o.len < 9 || n.way !== 'out' || MARKS.has(main0[main0.indexOf(n) + 1]?.kind) || HARD.has(main0[main0.indexOf(n) - 1]?.kind))) && !n.o.alt); const who = only === null || (only == null && rand() < 0.36) || !spots.length ? null : one(spots); if (who) { who.who = true; who.odd = true; if (who.kind === 'classroom') who.o.what = 'them'; if (who.kind === 'hall') who.o.trick = 'none'; }
  // One of them leads to one that isn't there.
  const cut = ends ? (() => { const l = main0.map((n, i) => [n, i]).filter(([n, i]) => i > main0.length * 0.44 && i < main0.length * 0.78 && n.way === 'out' && n.kind === 'hall' && !n.o.small && main0[i + 1]?.o.mouth !== 'open' && !HARD.has(main0[i + 1]?.kind) ); const quiet = l.filter(([, i]) => !MARKS.has(main0[i - 1]?.kind)); return l.length ? one(quiet.length ? quiet : l)[0] : null; })() : null; if (cut) Object.assign(cut, { kind: 'bed', o: { mouth: cut.o.mouth || 'door' }, odd: false, who: false });

  // ── how they go together ──
  const main = main0; main.forEach((n, i) => { n.p = i; n.out = OUTSIDE.has(n.kind); });
  main.forEach((n, i) => { const to = main[i + 1]; if (!to) { n.next = {}; return; } n.next = n.way === 'both' ? { [n.o.dark === 'left' ? 'right' : 'left']: to.id, [n.o.dark]: nodes.find((q, j) => j > nodes.indexOf(n) && q.kind === 'dim').id } : { [n.way]: to.id };
    if (to.o.mouth !== 'open') { const slides = (n.way === 'out' && EITHER.has(n.kind)) && EITHER.has(to.kind) && !n.o.small && !to.o.small && (SCHOOL.has(n.kind) || SCHOOL.has(to.kind)); n.o.dout = to.o.din = slides ? 'slide' : 'door'; } });
  // The ones that she might not go through come out at the same place as whichever one they're instead of.
  for (const [i, n] of nodes.entries()) if (n.alt) { let j = i; while (nodes[j].alt) j -= 1; const a = nodes[j]; Object.assign(n, { p: a.p, out: a.out, next: n.kind === 'lost' && !n.o.n ? { [n.way]: nodes[i + 1].id } : { ...a.next } }); n.o.dout = n.way === 'out' ? a.o.dout : 'door'; if (n.kind === 'lost') n.o.din = 'door'; }

  // ── and what goes on over the top of it ──
  // at: a share of the way. They don't run into each other, or into the ones that are enough by themselves.
  // How long each of them goes on for: the orders and the clock have to be over a while before the rule's put up, and before any of the others that are there every time.
  const lasts = (q) => ({ orders: (q.n || 0) * 4.3, count: q.secs || 0, self: 17 }[q.what]); const clear = (i, q) => main.every((n) => !MARKS.has(n.kind) || main[i].t > n.t + (n.kind === 'split' ? 26 : n.secs) || main[i].t + lasts(q) * 1.15 + (n.kind === 'mess' ? 16 : 4) < n.t);
  const nerves = []; const L = main.length; const free = (i) => i > 1 && i < L - 8 && !HARD.has(main[i].kind) && !HARD.has(main[i + 1]?.kind) && !['asking', 'den', 'bed', 'elevator'].includes(main[i].kind) && !main[i].who && !main[i].fright && !main[i + 1]?.fright && nerves.every((q) => Math.abs(q.at - i) > 3); const where = (a, b, q) => { const l = []; for (let i = Math.floor(L * a); i < L * b; i++) if (free(i) && clear(i, q)) l.push(i); return l.length ? one(l) : -1; }; const plan = (p, a, b, q) => { if (rand() > p) return false; const at = where(a, b, q); if (at < 0) return false; nerves.push({ at, ...q }); return true; };
  if (plan(0.2 + hot * 0.55, 0.1, 0.55, { what: 'count', secs: int(24, 70) })) plan(0.72, 0.5, 0.95, { what: 'count', secs: int(20, 45), dark: true });
  plan(0.12 + hot * 0.7, 0.15, 0.85, { what: 'orders', n: int(7, 13) }); const talks = Math.round(hot * 3 + rand()); for (let i = 0; i < talks; i++) plan(1, 0.1 + i * 0.2, 0.4 + i * 0.2, { what: 'self' });
  nerves.sort((a, b) => a.at - b.at); return { nodes, main, heat: hot, who: who?.id || null, cut: cut?.id || null, nerves, secs: Math.round(sum), body: Math.round(rand() * (0.6 + hot * 2.2)), step: rand() < 0.35 + hot * 0.35 ? int(1, 2) : 0 };
}
