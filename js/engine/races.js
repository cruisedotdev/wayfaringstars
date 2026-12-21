// Race catalogue: real graded races + AU races + generated class races (debut/maiden/1-win/OP),
// and the player's entry eligibility.
import { SeededRNG } from './rng.js';
import { turnOf } from './calendar.js';
import { needsEntry, entryFor, lateFee } from './entries.js';

const KANTO = ['Tokyo', 'Nakayama', 'Fukushima', 'Niigata'];
const COUNTRY_CIRCUIT = {
  UK: 'EU', France: 'EU', Ireland: 'EU', Germany: 'EU',
  USA: 'US', Australia: 'OC', UAE: 'AS', 'Hong Kong': 'AS', Singapore: 'AS',
  Japan: 'JP', JP: 'JP', EU: 'EU', US: 'US', OC: 'OC', AS: 'AS',
  'United States': 'US', 'United Kingdom': 'EU', England: 'EU', Scotland: 'EU', Italy: 'EU', Spain: 'EU', Sweden: 'EU',
  Netherlands: 'EU', Belgium: 'EU', Switzerland: 'EU', Austria: 'EU', Canada: 'US', Mexico: 'US',
  'New Zealand': 'OC', Korea: 'AS', 'South Korea': 'AS', China: 'AS', Macau: 'AS', Qatar: 'AS', 'Saudi Arabia': 'AS', Bahrain: 'AS', India: 'AS',
};

// The five circuits the world runs. A career is based in one (config.home.circuit, Japan by
// default): races elsewhere are "international", racers elsewhere are abroad.
export const CIRCUITS = { JP: 'Japan', EU: 'Europe', US: 'America', OC: 'Oceania', AS: 'Asia' };
export const circuitOfCountry = (country) => COUNTRY_CIRCUIT[country] || 'EU';
export const homeCircuit = (cfg) => cfg?.home?.circuit || 'JP';
// Racecourses generated races (debuts, maidens, class races) are held at, outside Japan.
export const HOME_COURSES = {
  EU: ['Longchamp', 'Chantilly', 'Deauville', 'Saint-Cloud', 'Ascot', 'Newmarket', 'York', 'Leopardstown', 'Baden-Baden'],
  US: ['Belmont Park', 'Churchill Downs', 'Saratoga', 'Santa Anita', 'Keeneland', 'Del Mar', 'Gulfstream Park', 'Aqueduct'],
  OC: ['Flemington', 'Randwick', 'Caulfield', 'Rosehill', 'Moonee Valley', 'Ellerslie'],
  AS: ['Sha Tin', 'Happy Valley', 'Kranji', 'Meydan', 'Seoul', 'Busan'],
};
// Where a race is: its country's circuit; with no country, the circuit it was given (the game's own
// Japanese races) or else the career's home.
function raceCircuit(r, home) {
  if (r.country) return circuitOfCountry(r.country);
  if (r.intl && !r.circuit) return 'EU';
  return r.circuit || home;
}
const NOISE = { debut: 1, maiden: 1, allowance: 1, OP: 1.5, G3: 2, G2: 2.5, G1: 3 };

// Which courses hold meetings in which month (approximate JRA rotation), for generated races.
const MEETS = {
  1: ['Nakayama', 'Kyoto'], 2: ['Tokyo', 'Kyoto', 'Kokura'], 3: ['Nakayama', 'Hanshin', 'Chukyo'],
  4: ['Nakayama', 'Hanshin', 'Fukushima'], 5: ['Tokyo', 'Kyoto', 'Niigata'], 6: ['Tokyo', 'Hanshin', 'Fukushima'],
  7: ['Fukushima', 'Hanshin', 'Hakodate', 'Kokura'], 8: ['Niigata', 'Kokura', 'Sapporo'], 9: ['Nakayama', 'Hanshin', 'Sapporo'],
  10: ['Tokyo', 'Kyoto', 'Niigata'], 11: ['Tokyo', 'Kyoto', 'Fukushima'], 12: ['Nakayama', 'Hanshin', 'Chukyo'],
};
const OP_NAMES = ['Lantern', 'Kingfisher', 'Ashen Moon', 'Hazel', 'Ferryman', 'Whitecap', 'Cicada', 'Harvest Moon', 'Paper Crane',
  'Snowmelt', 'Ginkgo', 'Lighthouse', 'Wisteria', 'Night Heron', 'First Frost', 'Tidewater', 'Cormorant', 'Bellflower'];

// Distance category from metres. Race roles hang off these four, so they stay engine-side.
export function distCat(distance) {
  if (distance <= 1400) return 'sprint';
  if (distance <= 1800) return 'mile';
  if (distance <= 2400) return 'medium';
  return 'long';
}

export function prepareRace(r, home = 'JP') {
  const circuit = raceCircuit(r, home);
  const intl = circuit !== home;
  return {
    ...r,
    intl,
    kind: 'graded',
    distCat: distCat(r.distance),
    turn: turnOf(r.month, r.half),
    circuit,
    region: circuit === 'JP' ? (KANTO.includes(r.course) ? 'kanto' : 'kansai') : null,
    // Race data flags: `marquee` (the biggest crowds), `theme` (a cast id whose song always plays).
    noise: r.marquee ? 4 : NOISE[r.grade],
    marquee: !!r.marquee,
  };
}

export function buildCalendar(list, home = 'JP') {
  const byTurn = Array.from({ length: 24 }, () => []);
  const byId = {};
  for (const raw of list) {
    const r = prepareRace(raw, home);
    if (byId[r.id]) throw new Error(`Duplicate race id ${r.id}`);
    byId[r.id] = r;
    byTurn[r.turn].push(r);
  }
  for (const t of byTurn) t.sort((a, b) => gradeRank(a.grade) - gradeRank(b.grade));
  return { byTurn, byId };
}

export function gradeRank(g) {
  return { G1: 0, G2: 1, G3: 2, OP: 3, allowance: 4, maiden: 5, debut: 6 }[g] ?? 9;
}

export function agesOk(ages, cy) {
  if (ages === '2yo') return cy === 1;
  if (ages === '3yo') return cy === 2;
  if (ages === '3yo+') return cy >= 2;
  if (ages === '4yo+') return cy >= 3;
  return true;
}

export function agesText(ages) {
  return { '2yo': 'Junior', '3yo': 'Classic', '3yo+': 'Classic+', '4yo+': 'Senior' }[ages] || ages;
}

// Generated class races for a given calendar slot. Deterministic per (year, turn). Outside Japan
// they're held at the home circuit's courses (home.courses, or HOME_COURSES).
export function classRaces(calYear, turn, cy, home = null) {
  const hc = home?.circuit || 'JP';
  const courses = hc === 'JP' ? null : (home.courses?.length ? home.courses : HOME_COURSES[hc]);
  const rng = new SeededRNG(`class-${calYear}-${turn}`);
  const month = Math.floor(turn / 2) + 1;
  const half = turn % 2 === 0 ? 'early' : 'late';
  const out = [];
  const mk = (kind, grade, label, dists) => {
    const course = rng.pick(courses || MEETS[month]);
    const surface = rng.next() < 0.72 ? 'turf' : 'dirt';
    const distance = rng.pick(dists);
    const name = kind === 'OP' ? `${rng.pick(OP_NAMES)} Stakes` : `${label} · ${course}`;
    out.push(prepareGenerated({ id: `${kind}-${calYear}-${turn}-${out.length}`, name, grade, kind, month, half, course, surface, distance,
      ages: kind === 'debut' || kind === 'maiden' ? 'any' : (cy === 1 ? '2yo' : 'any') }, hc));
  };
  const junior = cy === 1;
  if ((junior && turn >= 11) || (cy === 2 && turn <= 5)) {
    mk('debut', 'debut', 'Make Debut', [1200, 1400, 1600, 1800]);
    mk('debut', 'debut', 'Make Debut', [1600, 1800, 2000]);
  }
  if ((junior && turn >= 12) || (cy === 2 && turn <= 17)) mk('maiden', 'maiden', 'Maiden', [1200, 1400, 1600, 1800, 2000]);
  if (!junior || turn >= 13) mk('allowance', 'allowance', '1-Win Class', [1200, 1400, 1600, 1800, 2000, 2200, 2400]);
  if (!junior || turn >= 15) mk('OP', 'OP', 'Open', [1400, 1600, 1800, 2000, 2200, 2400, 2500]);
  return out;
}

function prepareGenerated(r, hc = 'JP') {
  return {
    ...r, intl: false, generated: true, distCat: distCat(r.distance), turn: turnOf(r.month, r.half),
    circuit: hc, region: hc === 'JP' ? (KANTO.includes(r.course) ? 'kanto' : 'kansai') : null, noise: NOISE[r.grade], marquee: false,
  };
}

// All races the player could see this turn (eligible or not), graded first.
export function racesThisTurn(game) {
  const s = game.state;
  const { turn, year, careerYear } = s.time;
  const graded = game.content.calendar.byTurn[turn];
  return [...graded, ...classRaces(year, turn, careerYear, game.content.config.home)];
}

export function effectiveRenown(game) {
  const s = game.state;
  const E = game.content.config.eligibility;
  let r = s.m.renown + s.m.standing * E.standingWeight;
  if (s.time.phase === 'program') r += E.programSponsorship;
  if (s.time.phase === 'post') r += E.hailBonus[s.career.hail || 'solo'] ?? 0;
  return Math.round(r);
}

export function travelCost(game, race) {
  if (!race.intl) return 0;
  // Entered by someone else (an assigned entry): they pay the trip.
  if ((game.state.career.entries || []).some((e) => e.assigned && e.raceId === race.id && e.year === game.state.time.year)) return 0;
  // path.travelCost(game, race) → a number (¥) or null to fall through (König: the house books it).
  const own = game.path.travelCost?.(game, race);
  if (own != null) return own;
  const hail = game.state.career.hail;
  if (hail === 'tracen') return 0;
  if (hail === 'house' && race.circuit === 'EU') return 0;
  return 800000;
}

// opts.cy: judge for a projected career year (entries for next year).
// opts.forEntry: checking whether she may register, not whether she can run today.
// opts.late: she's paying the supplementary fee to run without an entry.
export function eligibility(game, race, opts = {}) {
  const s = game.state;
  const cy = opts.cy ?? s.time.careerYear;
  const E = game.content.config.eligibility;
  const wins = game.countWins('any');
  if (s.injury && !opts.forEntry) return { ok: false, reason: `Injured (${s.injury.name})` };
  // path.intlInProgram(game, race) → true lets her fly out during the Program (König, with House Auzmuerzer).
  if (race.intl && s.time.phase !== 'post' && !opts.forEntry && !game.path.intlInProgram?.(game, race)) return { ok: false, reason: game.path.intlReason?.(game, race) || 'International races open after the Program' };
  // path.raceLock(game, race) → a reason she can't run anything now (König: home for the funeral).
  const lock = !opts.forEntry && game.path.raceLock?.(game, race);
  if (lock) return { ok: false, reason: lock };
  if (race.kind === 'debut') return s.career.debuted ? { ok: false, reason: 'Already debuted' } : { ok: true };
  if (race.kind === 'maiden') {
    if (!s.career.debuted) return { ok: false, reason: 'Debut first' };
    return wins === 0 ? { ok: true } : { ok: false, reason: 'Already won' };
  }
  if (!s.career.debuted) return { ok: false, reason: 'Debut first' };
  if (wins === 0) return { ok: false, reason: 'Win a race first' };
  if (race.kind === 'allowance') return wins <= 2 || s.m.renown < 2500 ? { ok: true } : { ok: false, reason: 'You’ve outgrown this class' };
  if (!agesOk(race.ages, cy)) return { ok: false, reason: `${agesText(race.ages)} runners only` };
  const entered = !opts.forEntry && needsEntry(race) && entryFor(game, race);
  if (!entered) {
    const eff = effectiveRenown(game);
    const gate = race.intl ? E.intl : E[race.grade];
    const need = cy === 1 && gate.junior ? gate.junior : gate.renown;
    if (eff < need) return { ok: false, reason: `Needs ${need} renown (you have ${eff})`, need, eff };
  }
  if (opts.forEntry) return { ok: true };
  const cost = travelCost(game, race);
  if (cost && s.m.money < cost) return { ok: false, reason: `Can’t afford travel (¥${cost.toLocaleString()})` };
  if (needsEntry(race) && !entered) {
    const fee = lateFee(game, race);
    if (!opts.late) return { ok: false, late: true, fee, cost, reason: `Not entered. Late entry ¥${fee.toLocaleString()}` };
    if (s.m.money < fee + cost) return { ok: false, reason: `Late entry costs ¥${fee.toLocaleString()} (you have ¥${Math.max(0, s.m.money).toLocaleString()})` };
    return { ok: true, cost, fee, late: true };
  }
  return { ok: true, cost, entered: !!entered };
}
