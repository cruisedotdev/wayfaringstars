// The NPC world: ~550 racers across five circuits, plus the named cast. Every turn the world
// runs its own graded races (quick-sim) so the leaderboard moves whether or not you race.
import { SeededRNG } from './rng.js';
import { agesOk, homeCircuit } from './races.js';
import { clamp } from './util.js';
import { retireYear, castIs } from './conditions.js';
import { rivalFactor, difficultyOf } from './difficulty.js';

const CURVE = [0.56, 0.76, 0.9, 0.98, 1.0, 0.97, 0.93, 0.88, 0.83, 0.78, 0.72];
export function curve(cyFloat) {
  const c = clamp(cyFloat, 1, CURVE.length);
  const i = Math.floor(c) - 1;
  const f = c - Math.floor(c);
  return CURVE[i] + (CURVE[Math.min(i + 1, CURVE.length - 1)] - CURVE[i]) * f;
}

// elite: generational talents per circuit (talent ~830–930). They make the top twenty; the world's
// top five are the named stars in cast.js (`racer.star`), who sit above them.
const POOLS = {
  JP: { size: 220, juniors: 52, turf: 0.75, elite: 4 },
  EU: { size: 110, juniors: 26, turf: 0.96, elite: 4 },
  US: { size: 100, juniors: 24, turf: 0.3, elite: 3 },
  OC: { size: 60, juniors: 14, turf: 0.92, elite: 2 },
  AS: { size: 50, juniors: 12, turf: 0.85, elite: 1 },
};
const eliteTalent = (rng) => clamp(Math.round(rng.normal(875, 28)), 830, 930);
const CY_DIST = [0.25, 0.23, 0.19, 0.14, 0.11, 0.08];

const SPECIALTY = {
  sprint: { shape: { speed: 1.08, stamina: 0.8, strength: 1.07, willpower: 0.97, intelligence: 0.98, charisma: 1 }, apt: { sprint: 'A', mile: 'B', medium: 'D', long: 'F' }, styles: ['front', 'stalker', 'stalker', 'closer'] },
  mile: { shape: { speed: 1.05, stamina: 0.92, strength: 1.03, willpower: 0.98, intelligence: 1.0, charisma: 1 }, apt: { sprint: 'C', mile: 'A', medium: 'B', long: 'E' }, styles: ['front', 'stalker', 'closer', 'closer'] },
  medium: { shape: { speed: 1.0, stamina: 1.02, strength: 0.99, willpower: 1.0, intelligence: 1.01, charisma: 1 }, apt: { sprint: 'E', mile: 'B', medium: 'A', long: 'B' }, styles: ['front', 'stalker', 'closer', 'deep'] },
  long: { shape: { speed: 0.94, stamina: 1.1, strength: 0.96, willpower: 1.04, intelligence: 1.0, charisma: 1 }, apt: { sprint: 'G', mile: 'D', medium: 'B', long: 'A' }, styles: ['stalker', 'closer', 'deep', 'deep'] },
};

const W = {
  sprint: { speed: 0.42, strength: 0.3, stamina: 0.06, willpower: 0.1, intelligence: 0.12 },
  mile: { speed: 0.38, strength: 0.25, stamina: 0.15, willpower: 0.1, intelligence: 0.12 },
  medium: { speed: 0.32, strength: 0.2, stamina: 0.26, willpower: 0.1, intelligence: 0.12 },
  long: { speed: 0.25, strength: 0.15, stamina: 0.38, willpower: 0.12, intelligence: 0.1 },
};

const FIELD_SIZE = { G1: 16, G2: 14, G3: 14, OP: 12, allowance: 12, maiden: 12, debut: 10 };
const WINDOW = { G1: [0, 0.22], G2: [0.06, 0.4], G3: [0.15, 0.55], OP: [0.3, 0.75], allowance: [0.45, 0.95], maiden: [0.35, 1], debut: [0.2, 1] };

// ───────────────────────── creation ─────────────────────────

export function initWorld(game) {
  const s = game.state;
  const rng = new SeededRNG(`world-${s.seed}`);
  const w = { t: 0, seq: 0, npcs: {}, news: [], fields: {}, fieldsT: -1 };
  s.world = w;
  for (const [circuit, pool] of Object.entries(POOLS)) {
    for (let i = 0; i < pool.size; i++) {
      const cy = pickCy(rng);
      addNpc(game, makeNpc(game, rng, circuit, cy, i < pool.elite ? eliteTalent(rng) : undefined));
    }
  }
  // The named cast.
  addCastNpcs(s, game.content);
  // Named world racers outside the cast (canon: the Königsstätten knights). They retire late.
  for (const k of game.content.knights) {
    const npc = makeNpc(game, rng, 'EU', rng.int(3, 5), k.talent);
    npc.n = k.name; npc.h = k.house; npc.st = k.style; npc.tr = [...(k.traits || [])]; npc.knight = true;
    addNpc(game, npc);
  }
  prewarm(game, rng);
}

// The named cast as world NPCs. Also run on load, so cast added after a save was made turn up.
export function addCastNpcs(s, content) {
  const w = s.world;
  if (!w) return;
  for (const [id, c] of Object.entries(content.cast)) {
    if (!c.racer || id === s.speaker || w.npcs[id]) continue;
    const r = c.racer;
    w.npcs[id] = {
      id, n: c.name, h: c.house, cast: true,
      c: circuitFor(c, s.time.year, homeCircuit(content.config)), r: 'kanto',
      cy: r.cy2002 + (s.time.year - 2002), peak: r.peak, apt: r.apt, st: r.style, tr: r.traits || [],
      pts: [], last: -99, wins: {}, ret: false,
    };
  }
}

function circuitFor(c, year, home = 'JP') {
  const map = c.racer.circuit || {};
  return map[year] || map.default || home;
}

function pickCy(rng) {
  let r = rng.next();
  for (let i = 0; i < CY_DIST.length; i++) { r -= CY_DIST[i]; if (r <= 0) return i + 1; }
  return 6;
}

function nameFor(game, rng, circuit) {
  const used = game.state.world.usedNames || (game.state.world.usedNames = {});
  for (let tries = 0; tries < 30; tries++) {
    let name;
    const scion = Object.entries(game.content.houseScions).filter(([, v]) => v.circuit === circuit);
    let house = 'none';
    if (scion.length && rng.next() < 0.12) {
      const [hid, sc] = rng.pick(scion);
      name = `${sc.prefix} ${rng.pick(sc.b)}`;
      house = hid;
    } else {
      const parts = game.content.nameParts[circuit];
      name = `${rng.pick(parts.a)} ${rng.pick(parts.b)}`;
    }
    if (!used[name]) { used[name] = 1; return { name, house }; }
  }
  return { name: `Runner No. ${game.state.world.seq}`, house: 'none' };
}

function makeNpc(game, rng, circuit, cy, talentOverride) {
  const pool = POOLS[circuit];
  const spec = rng.pick(['sprint', 'mile', 'mile', 'medium', 'medium', 'medium', 'long']);
  const S = SPECIALTY[spec];
  const tal = talentOverride ?? clamp(Math.round(rng.normal(565, 100)), 320, 840);
  const shape = {};
  for (const k of game.content.statIds) shape[k] = +(S.shape[k] * (1 + rng.normal(0, 0.05))).toFixed(3);
  const turf = rng.next() < pool.turf;
  const { name, house } = nameFor(game, rng, circuit);
  return {
    id: `n${game.state.world.seq++}`, n: name, h: house, c: circuit,
    r: circuit === 'JP' ? (rng.next() < 0.5 ? 'kanto' : 'kansai') : null,
    cy, tal, sh: shape,
    apt: { turf: turf ? 'A' : rng.pick(['D', 'E']), dirt: turf ? rng.pick(['D', 'E', 'F']) : 'A', ...S.apt },
    st: rng.pick(S.styles), tr: [], pts: [], last: -99, wins: {}, ret: false,
  };
}

function addNpc(game, npc) { game.state.world.npcs[npc.id] = npc; }

function prewarm(game, rng) {
  // Give established racers a believable last-season points haul so the board isn't empty on day one.
  const w = game.state.world;
  for (const npc of Object.values(w.npcs)) {
    if (npc.cy < 2) continue;
    const sc = npcScore(game, npc, 'medium', 'turf', npc.cy - 0.5);
    const best = Math.max(sc, npcScore(game, npc, 'mile', npc.apt.turf === 'A' ? 'turf' : 'dirt', npc.cy - 0.5));
    const pts = Math.max(0, Math.round(((best - 430) / 2.2) * rng.range(0.4, 1.4)));
    if (pts > 0) npc.pts.push([-6, pts]);
  }
}

// ───────────────────────── stats & scoring ─────────────────────────

// The world's top five don't fade on the usual curve: from their fifth season they hold their
// peak, and after the Program they keep getting a little better every year.
export function starOf(game, npc) {
  return npc?.cast ? game.content.cast[npc.id]?.racer?.star || null : null;
}
function starForm(game, cyFloat) {
  if (cyFloat < 5) return curve(cyFloat);
  return 1 + Math.min(0.03, 0.008 * Math.max(0, game.state.time.year - 2005));
}

// `star: false` skips the top five's form (field scoring has always used the plain curve).
export function npcStats(npc, cyFloat, game, { star = true } = {}) {
  const c = star && starOf(game, npc) ? starForm(game, cyFloat) : curve(cyFloat);
  const out = {};
  const ids = game.content.statIds;
  if (npc.peak) for (const k of ids) out[k] = Math.round(npc.peak[k] * c);
  else for (const k of ids) out[k] = Math.round(npc.tal * npc.sh[k] * c);
  return out;
}

export function cyNow(game, npc) {
  return npc.cy + game.state.time.turn / 24;
}

export function scoreStats(game, stats, apt, distCat, surface) {
  const w = W[distCat];
  const APT = game.content.apt;
  let sc = 0;
  for (const k in w) sc += w[k] * stats[k];
  return sc * (APT[apt[surface]] ?? 0.8) * (APT[apt[distCat]] ?? 0.8);
}

function npcScore(game, npc, distCat, surface, cyFloat) {
  return scoreStats(game, npcStats(npc, cyFloat, game, { star: false }), npc.apt, distCat, surface);
}

export function rollingPoints(list, now, window) {
  let p = 0;
  for (const [t, v] of list) if (t > now - window) p += v;
  return p;
}

// ───────────────────────── fields ─────────────────────────

function castWantsRace(game, npc, race) {
  const c = game.content.cast[npc.id];
  const sch = c?.racer?.schedule || {};
  const year = game.state.time.year;
  const list = sch[year];
  if (list) return list.includes(race.id);
  // A path can enter someone it controls (path.castWantsRace → true/false, or null to fall through).
  const want = game.path.castWantsRace?.(game, npc.id, race);
  if (want != null) return want;
  // Auto-schedule after scripted years: enter fitting G1s on their circuit.
  if (race.grade !== 'G1' || !sch.auto) return false;
  const fit = (game.content.apt[npc.apt[race.surface]] ?? 0) * (game.content.apt[npc.apt[race.distCat]] ?? 0);
  if (fit < 0.95) return false;
  return new SeededRNG(`auto-${game.state.seed}-${npc.id}-${year}-${race.id}`).next() < sch.auto;
}

function starTravels(game, npc, race) {
  if (!starOf(game, npc) || race.grade !== 'G1' || !race.marquee || game.state.time.year < 2005) return false;
  const fit = (game.content.apt[npc.apt[race.surface]] ?? 0) * (game.content.apt[npc.apt[race.distCat]] ?? 0);
  if (fit < 0.95) return false;
  return new SeededRNG(`travel-${game.state.seed}-${npc.id}-${game.state.time.year}-${race.id}`).next() < 0.35;
}

function active(game, npc) {
  if (npc.ret) return false;
  // Sidelined (badly hurt): out of every field and off the board until the year `out`.
  if (npc.out && game.state.time.year < npc.out) return false;
  // Hurt for a few months by the leaderboard drift (driftMonth).
  if (npc.hurtT && game.state.world.t < npc.hurtT) return false;
  if (npc.cast) {
    const ra = retireYear(game, npc.id);
    if (ra && game.state.time.year > ra) return false;
  }
  return true;
}


export function fieldFor(game, race, excludeIds = []) {
  const s = game.state;
  const w = s.world;
  if (w.fieldsT !== w.t) { w.fields = {}; w.fieldsT = w.t; }
  const key = race.id;
  if (w.fields[key]) return w.fields[key].filter((id) => !excludeIds.includes(id));
  const rng = new SeededRNG(`field-${s.seed}-${w.t}-${race.id}`);
  const size = FIELD_SIZE[race.grade] || 12;
  const chosen = [];
  const all = Object.values(w.npcs).filter((n) => active(game, n));
  // Scheduled cast first. The world's top five also travel for the big international G1s
  // (marquee races) after the Program years, wherever they're run.
  for (const n of all) {
    if (!n.cast || !agesOk(race.ages, n.cy)) continue;
    if (n.c === race.circuit && castWantsRace(game, n, race)) chosen.push(n.id);
    else if (starTravels(game, n, race)) chosen.push(n.id);
    // A path can send someone abroad for a race (path.castTravels; König's career: Venus to Japan).
    else if (game.path.castTravels?.(game, n.id, race)) chosen.push(n.id);
  }
  // Pool of regular NPCs.
  const cyMatch = (n) => {
    if (race.generated) {
      if (race.kind === 'debut' || race.kind === 'maiden') return n.cy === s.time.careerYear && n.cy <= 2;
      return n.cy === s.time.careerYear || (s.time.careerYear >= 3 && n.cy >= 3);
    }
    return agesOk(race.ages, n.cy);
  };
  const pool = all.filter((n) => !n.cast && cyMatch(n) && (n.c === race.circuit || (race.intl && n.tal > 740 && rng.next() < 0.08)));
  const scored = pool.map((n) => ({ n, sc: npcScore(game, n, race.distCat, race.surface, cyNow(game, n)) }))
    .sort((a, b) => b.sc - a.sc);
  let [lo, hi] = WINDOW[race.grade] || [0.3, 0.9];
  // Age-restricted G2/G3s: the very best save themselves for the G1s (juniors for December, classics for the Derby/Oaks/St Leger).
  if (race.grade === 'G2' || race.grade === 'G3') {
    const soft = race.ages === '2yo' ? 0.09 : race.ages === '3yo' ? 0.07 : 0;
    lo += soft; hi = Math.min(1, hi + soft * 1.2);
  }
  let band = scored.slice(Math.floor(lo * scored.length), Math.max(Math.ceil(hi * scored.length), Math.floor(lo * scored.length) + size + 4));
  band = band.filter(({ n }) => w.t - n.last >= 2 || rng.next() < 0.25);
  const picks = rng.shuffle(band);
  for (const { n } of picks) {
    if (chosen.length >= size) break;
    if (!chosen.includes(n.id)) chosen.push(n.id);
  }
  w.fields[key] = chosen;
  return chosen.filter((id) => !excludeIds.includes(id));
}

// Runner objects for the race simulator / quick sim.
export function runnerFromNpc(game, npc) {
  let stats = npcStats(npc, cyNow(game, npc), game);
  // Difficulty (content/difficulty.js): every rival is scaled the same, so it only changes how they
  // measure up against you; world races between NPCs come out the same.
  // `push`: what a path has made of her (Agnes Khan pushing her rival), on top of everything else.
  const f = rivalFactor(game) * (npc.f ?? 1) * (npc.push ?? 1);
  if (f !== 1) stats = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, Math.round(v * f)]));
  return {
    id: npc.id, name: npc.n, house: npc.h, cast: !!npc.cast, knight: !!npc.knight,
    stats, apt: npc.apt, style: npc.st, traits: npc.tr || [],
    color: npc.cast ? game.content.cast[npc.id]?.color : null,
  };
}

// ───────────────────────── odds (betting & paddock) ─────────────────────────

export function oddsFor(game, race, runners) {
  const scores = runners.map((r) => scoreStats(game, r.stats, r.apt, race.distCat, race.surface));
  const tau = 14;
  const max = Math.max(...scores);
  const ex = scores.map((sc) => Math.exp((sc - max) / tau));
  const tot = ex.reduce((a, b) => a + b, 0);
  return runners.map((r, i) => {
    const p = ex[i] / tot;
    return { id: r.id, p, odds: clamp(+(0.8 / p).toFixed(1), 1.2, 250) };
  });
}

// ───────────────────────── quick simulation ─────────────────────────

export function quickResult(game, race, runners, rngKey) {
  const rng = new SeededRNG(rngKey);
  const perf = runners.map((r) => {
    let sc = scoreStats(game, r.stats, r.apt, race.distCat, race.surface);
    if (race.grade === 'G1') {
      const big = r.traits.includes('showboat') ? 0.012 : r.traits.includes('reluctant') ? -0.006 : 0;
      sc *= 1 + big;
    }
    return { r, perf: sc * (1 + rng.normal(0, 0.03)) };
  });
  perf.sort((a, b) => b.perf - a.perf);
  return perf.map((p, i) => ({ id: p.r.id, name: p.r.name, place: i + 1, gapM: i === 0 ? 0 : Math.max(0.1, (perf[0].perf - p.perf) * 0.35) }));
}

function applyScript(game, race, result) {
  const sc = game.content.worldScript.find((x) => x.year === game.state.time.year && x.race === race.id);
  if (!sc) return result;
  const ids = result.map((x) => x.id);
  if (!sc.order.every((id) => ids.includes(id))) return result;
  const rest = result.filter((x) => !sc.order.includes(x.id));
  const fixed = sc.order.map((id) => result.find((x) => x.id === id));
  const out = [...fixed, ...rest].map((x, i) => ({ ...x, place: i + 1 }));
  out[1].gapM = sc.gapM ?? 9.6; // default four lengths
  return out;
}

function award(game, race, result, mult = 1) {
  const s = game.state;
  const w = s.world;
  const table = game.content.config.rewards[race.grade]?.points || [];
  for (const row of result) {
    const p = Math.round((table[row.place - 1] || 0) * mult * (race.intl ? game.content.config.intlPointsMult : 1));
    if (row.id === 'player') continue; // the player's own points are handled in progression
    const npc = w.npcs[row.id];
    if (!npc) continue;
    npc.last = w.t;
    if (p > 0) npc.pts.push([w.t, p]);
    if (row.place === 1) npc.wins[race.grade] = (npc.wins[race.grade] || 0) + 1;
  }
}

// ───────────────────────── drift ─────────────────────────
// Once a month every racer outside the world's top five has her form move a little (npc.f, a
// multiplier on her stats in races), so the board shifts on its own. Now and then something bigger
// happens to someone near the top: a breakout, a slump, an injury that keeps her out for a few
// months, and her comeback. Those make a short news line. Difficulty `drift` scales all of it
// (Dynamic: ×2, and the top five below No.1 wobble a little: world.wobble). Seeded per month, so
// it never touches the save's own random stream.
const DRIFT = { swing: 0.018, keep: 0.6, cap: 0.07, event: 0.035, near: 40 };

function driftNews(game, text) {
  const s = game.state;
  const w = s.world;
  w.news = [{ t: w.t, year: s.time.year, turn: s.time.turn, text, drift: true }, ...w.news].slice(0, 40);
}

export function driftMonth(game) {
  const s = game.state;
  const w = s.world;
  const d = difficultyOf(game).drift ?? 1;
  if (!(d > 0)) return;
  const rng = new SeededRNG(`drift-${s.seed}-${w.t}`);
  const top = new Set(standings(game, 'world').slice(0, DRIFT.near).map((r) => r.id));
  const cap = DRIFT.cap * d;
  for (const npc of Object.values(w.npcs)) {
    if (npc.ret || starOf(game, npc)) continue;
    // Back from an injury.
    if (npc.hurtT && w.t >= npc.hurtT) {
      delete npc.hurtT;
      npc.f = 1 + cap * 0.4;
      if (top.has(npc.id) || npc.cast) driftNews(game, `${npc.n} is back from injury.`);
      continue;
    }
    // (The oath's own runner, world.lift: her form is the path's business.)
    if (npc.hurtT || w.lift?.id === npc.id) continue;
    let f = 1 + ((npc.f ?? 1) - 1) * DRIFT.keep + rng.normal(0, DRIFT.swing * d);
    const near = top.has(npc.id);
    if (near && rng.next() < DRIFT.event * d) {
      const roll = rng.next();
      if (roll < 0.4) { f = 1 + cap; driftNews(game, `${npc.n} is in the form of her life.`); }
      else if (roll < 0.8) { f = 1 - cap; driftNews(game, `${npc.n} is in a slump.`); }
      else {
        const months = rng.int(2, 5);
        npc.hurtT = w.t + months * 2;
        driftNews(game, `${npc.n} is hurt and out for ${months} months.`);
      }
    }
    f = clamp(f, 1 - cap, 1 + cap);
    npc.f = Math.round(f * 1000) / 1000;
  }
  // Dynamic: the top five below No.1 swap places now and then.
  if (difficultyOf(game).starWobble) {
    w.wobble ||= {};
    for (const [id, c] of Object.entries(game.content.cast)) {
      if (!c.racer?.star || c.racer.star.rank === 1 || !w.npcs[id]) continue;
      const prev = w.wobble[id] ?? 1;
      w.wobble[id] = Math.round(clamp(1 + (prev - 1) * 0.7 + rng.normal(0, 0.025), 0.9, 1.1) * 1000) / 1000;
    }
  }
}

// Runs every graded race on this turn's calendar (plus pseudo-races abroad) and awards points.
// `playerRun` = { race, result } if the player raced a graded race this turn.
export function simulateWorldTurn(game, playerRun) {
  const s = game.state;
  const w = s.world;
  if (w.t % 2 === 0) driftMonth(game);
  const news = [];
  const castResults = [];
  const races = game.content.calendar.byTurn[s.time.turn];
  for (const race of races) {
    let result;
    if (playerRun && playerRun.race.id === race.id) {
      result = playerRun.result;
    } else {
      const ids = fieldFor(game, race);
      if (ids.length < 4) continue;
      const runners = ids.map((id) => runnerFromNpc(game, w.npcs[id]));
      result = quickResult(game, race, runners, `q-${s.seed}-${w.t}-${race.id}`);
      result = applyScript(game, race, result);
      // path.fixResult(game, race, result) → a new order, or null (Agnes Khan: the two of 2002).
      result = game.path.fixResult?.(game, race, result) || result;
    }
    award(game, race, result);
    for (const row of result) if (w.npcs[row.id]?.cast) castResults.push({ id: row.id, race: race.name, raceId: race.id, grade: race.grade, place: row.place, field: result.length });
    if (race.grade === 'G1') {
      const win = result[0];
      news.push({ t: w.t, year: s.time.year, turn: s.time.turn, race: race.name, winner: win.id === 'player' ? s.name : win.name, winnerId: win.id, second: result[1]?.name, cast: !!w.npcs[win.id]?.cast });
    }
    if (game.state.bet && game.state.bet.raceId === race.id) game.state.bet.result = result;
  }
  // Pseudo graded races on foreign circuits keep their rankings alive.
  const rng = new SeededRNG(`pseudo-${s.seed}-${w.t}`);
  for (const circuit of ['EU', 'US', 'OC', 'AS']) {
    for (const [grade, p] of [['G1', 0.3], ['G2', 0.45], ['G3', 1]]) {
      if (rng.next() > p) continue;
      const pseudo = { id: `pseudo-${circuit}-${grade}-${w.t}`, grade, ages: '3yo+', circuit, distCat: rng.pick(['mile', 'medium', 'medium', 'long', 'sprint']), surface: circuit === 'US' ? 'dirt' : 'turf', intl: false };
      const ids = fieldFor(game, pseudo);
      if (ids.length < 4) continue;
      const runners = ids.map((id) => runnerFromNpc(game, w.npcs[id]));
      award(game, pseudo, quickResult(game, pseudo, runners, `pq-${s.seed}-${pseudo.id}`));
    }
  }
  w.news = [...news, ...w.news].slice(0, 40);
  w.t += 1;
  news.castResults = castResults;
  return news;
}

// ───────────────────────── year rollover ─────────────────────────

export function worldNewYear(game) {
  const s = game.state;
  const w = s.world;
  const rng = new SeededRNG(`newyear-${s.seed}-${s.time.year}`);
  const counts = {};
  for (const npc of Object.values(w.npcs)) {
    if (npc.ret) continue;
    npc.cy += 1;
    npc.pts = npc.pts.filter(([t]) => t > w.t - 30);
    if (w.dents) w.dents = w.dents.filter(([t]) => t > w.t - 30);
    if (npc.cast) {
      npc.c = game.path.circuitFor?.(game, npc.id) || circuitFor(game.content.cast[npc.id], s.time.year);
      continue;
    }
    const retire = npc.knight ? npc.cy > 9 : (npc.cy > 8 || (npc.cy > 5 && rng.next() < 0.35));
    if (retire) { npc.ret = true; continue; }
    counts[npc.c] = (counts[npc.c] || 0) + 1;
  }
  // Drop long-retired records to keep saves small.
  for (const [id, npc] of Object.entries(w.npcs)) if (npc.ret && !npc.cast && npc.pts.length === 0) delete w.npcs[id];
  for (const [circuit, pool] of Object.entries(POOLS)) {
    const missing = Math.max(pool.juniors, pool.size - (counts[circuit] || 0));
    for (let i = 0; i < missing; i++) {
      const elite = i === 0 && rng.next() < pool.elite / 5;
      addNpc(game, makeNpc(game, rng, circuit, 1, elite ? eliteTalent(rng) : undefined));
    }
  }
}

// ───────────────────────── standings ─────────────────────────

// Which circuits count as "the continent" for a career based in each one.
const CONTINENT = { JP: ['JP', 'AS'], AS: ['AS', 'JP'], EU: ['EU', 'AS'], US: ['US', 'OC'], OC: ['OC', 'AS'] };
// Generated racers outside Japan have no region: half of a circuit (by id) counts as hers, and the
// named cast always does.
const halfOf = (id) => { let x = 0; for (const ch of String(id)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x % 2 === 0; };

export function tierFilter(tierId, home = 'JP') {
  switch (tierId) {
    case 'region': return home === 'JP' ? (n) => n.c === 'JP' && n.r === 'kanto' : (n) => n.c === home && (n.cast || halfOf(n.id));
    case 'nation': return (n) => n.c === home;
    case 'continent': { const set = CONTINENT[home] || [home]; return (n) => set.includes(n.c); }
    default: return () => true;
  }
}

// A star's ranking points after the Program: her own results, but never below the standing her
// name carries (`star.floor`, rising a little each year), less whatever the player has taken off
// her by beating her head to head this past year (`world.dents`).
export function starPoints(game, npc, raw) {
  const st = starOf(game, npc);
  const s = game.state;
  if (!st) return raw;
  // A star who was taken out (`crippled`) has lost the name that kept her up there.
  if (npc.crippled) return raw;
  const w = s.world;
  const win = game.content.config.rollingWindow;
  const dent = (w.dents || []).reduce((a, [t, id, v]) => a + (id === npc.id && t > w.t - win ? v : 0), 0);
  let floor = st.floor * floorYear(s.time.year);
  // Dynamic difficulty: the four below No.1 wobble a little, never past No.1's own floor.
  const wob = w.wobble?.[npc.id];
  if (wob && st.rank > 1) floor = Math.min(floor * wob, topFloor(game) * 0.99);
  return Math.max(0, Math.round(Math.max(raw, floor) - dent));
}

// The standing floor's growth by year (0.7× in 2002 … 1.0× in 2005 … 1.08× from 2009).
function floorYear(y) {
  return y < 2005 ? Math.max(0.6, 0.9 - 0.1 * (2004 - y)) : 1 + 0.02 * Math.min(4, y - 2005);
}

// No.1's floor this year: the rank-1 star's, or the player's own (path.playerStar) when she is No.1.
function topFloor(game) {
  const ps = game.path.playerStar;
  if (ps) return ps.floor * floorYear(game.state.time.year);
  const one = Object.values(game.content.cast).find((c) => c.racer?.star?.rank === 1);
  return (one?.racer.star.floor ?? 1500) * floorYear(game.state.time.year);
}

// The player's own ranking points. A path whose protagonist is already one of the world's names
// (path.playerStar, canon: König) keeps a standing floor like the stars do, less whatever her
// losses have dented it this past year (world.playerDents: [t, points]).
export function playerPoints(game) {
  const s = game.state;
  const w = s.world;
  const win = game.content.config.rollingWindow;
  const raw = rollingPoints(s.career.pts, w.t, win);
  const ps = game.path.playerStar;
  if (!ps) return raw;
  const dent = (w.playerDents || []).reduce((a, [t, v]) => a + (t > w.t - win ? v : 0), 0);
  return Math.max(0, Math.round(Math.max(raw, ps.floor * floorYear(s.time.year)) - dent));
}

// One runner outside the five who may pass them (world.lift = { id, beat: { star: world turn } }; set
// only by a path, Agnes Khan's oath): she needs the points, and to have finished ahead of a star head to
// head within the last year to stand above her. Until then she stops just under that star.
function liftRival(game, rows, ceil) {
  const w = game.state.world;
  const me = rows.find((r) => r.id === w.lift.id);
  if (!me) return;
  const win = game.content.config.rollingWindow;
  let cap = Infinity;
  for (const r of rows) {
    if (!r.star || (w.lift.beat?.[r.id] ?? -999) > w.t - win) continue;
    cap = Math.min(cap, r.pts - 1);
  }
  me.pts = Math.max(0, Math.min(me.pts, cap === Infinity ? me.pts : Math.max(cap, Math.min(ceil, me.pts))));
}

export function standings(game, tierId) {
  const s = game.state;
  const w = s.world;
  const win = game.content.config.rollingWindow;
  const home = homeCircuit(game.content.config);
  const f = tierFilter(tierId, home);
  const rows = [];
  // The world's top five stay the top five (v2.1.3): nobody else's points go past 97% of the
  // lowest standing floor among the five still racing. Only the player can break in, by her own
  // results.
  const floors = Object.values(w.npcs).filter((n) => starOf(game, n) && !n.crippled && active(game, n)).map((n) => starPoints(game, n, 0));
  const ceil = floors.length ? Math.floor(Math.min(...floors) * 0.97) : Infinity;
  for (const npc of Object.values(w.npcs)) {
    if (!active(game, npc) || !f(npc)) continue;
    if (npc.cast && castIs(game, npc.id, 'unranked')) continue;
    let pts = starPoints(game, npc, rollingPoints(npc.pts, w.t, win));
    // (The oath rival, world.lift: past the five, one at a time; see liftRival below.)
    if (!starOf(game, npc) && w.lift?.id !== npc.id) pts = Math.min(pts, ceil);
    if (pts <= 0 && !npc.cast) continue;
    rows.push({ id: npc.id, name: npc.n, house: npc.h, circuit: npc.c, pts, cast: !!npc.cast, star: starOf(game, npc)?.rank || null });
  }
  if (w.lift) liftRival(game, rows, ceil);
  rows.push({ id: 'player', name: s.name, house: s.house, circuit: home, pts: playerPoints(game), player: true });
  rows.sort((a, b) => b.pts - a.pts || (a.player ? -1 : 1));
  rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}
