// Advance registration for G1s and G2s. Entries close `lead` turns before race day (G1 two months,
// G2 one). The wait wears on her: every turn she is entered, stress rises as the day gets closer.
// Missed the deadline? A supplementary (late) entry costs a share of the winner's prize.
// An assigned entry (`assigned`: who made it; König's house races) was made for her: it goes in
// whatever the deadline, she can't withdraw, her travel is paid, and on its day it's the only thing
// she does (actions.js hubModel).
import { eligibility } from './races.js';

export function needsEntry(race) {
  return !race.generated && (race.grade === 'G1' || race.grade === 'G2');
}

function cfg(game) { return game.content.config.registration; }

export function lateFee(game, race) {
  const c = cfg(game)[race.grade];
  if (!c) return 0;
  const prize = game.content.config.rewards[race.grade]?.prize?.[0] ?? 0;
  return Math.round((prize * c.supplementary * (race.intl ? 1.5 : 1)) / 10000) * 10000;
}

export function entryFor(game, race, year = game.state.time.year) {
  return (game.state.career.entries || []).find((e) => e.raceId === race.id && e.year === year) || null;
}

// The entry list: G1/G2s in the next `window` turns (crossing into next year if need be).
export function upcomingEntries(game) {
  const s = game.state;
  const C = cfg(game);
  const out = [];
  for (let d = 1; d <= C.window; d++) {
    const abs = s.time.turn + d;
    const yOff = Math.floor(abs / 24);
    const turn = abs % 24;
    const year = s.time.year + yOff;
    const cy = s.time.careerYear + yOff;
    const phaseAt = s.time.phase === 'program' && yOff > 0 && s.time.programYear >= game.content.config.programYears ? 'post' : s.time.phase;
    for (const race of game.content.calendar.byTurn[turn]) {
      if (!needsEntry(race)) continue;
      if (race.intl && phaseAt !== 'post') continue;
      const lead = C[race.grade].lead;
      const entry = entryFor(game, race, year);
      const el = eligibility(game, race, { cy, forEntry: true });
      const block = entry ? null : entryBlock(game, race, year);
      out.push({
        race, year, turn, cy, turnsAway: d, entry, entered: !!entry, assigned: entry?.assigned || null,
        open: d >= lead, lead, block,
        elig: el,
        fee: lateFee(game, race),
      });
    }
  }
  return out;
}

// Why an entry can't be made right now (or null if it can).
export function entryBlock(game, race, year) {
  const s = game.state;
  const away = (year - s.time.year) * 24 + race.turn - s.time.turn;
  if (away < (cfg(game)[race.grade]?.lead ?? 0)) return 'Entries closed';
  const clash = s.career.entries.find((e) => e.year === year && e.turn === race.turn && e.raceId !== race.id);
  if (clash) return `Entered for the ${clash.name} that weekend`;
  return null;
}

export function register(game, raceId, year) {
  const s = game.state;
  const race = game.content.calendar.byId[raceId];
  if (!race || entryFor(game, race, year) || entryBlock(game, race, year)) return false;
  s.career.entries.push({ raceId, year, turn: race.turn, name: race.name, grade: race.grade, at: s.absTurn });
  game.log(`Entered for the ${race.name} (${race.grade}, ${year}).`);
  return true;
}

// Someone else enters her (`by`, e.g. 'House Beowulf'). Replaces her own entry that weekend, without
// a penalty: it wasn't her call. → a note when it replaced one, else null.
export function assign(game, raceId, year, by) {
  const s = game.state;
  const race = game.content.calendar.byId[raceId];
  if (!race) return null;
  const have = entryFor(game, race, year);
  if (have) { have.assigned = by; return null; }
  let note = null;
  const i = s.career.entries.findIndex((e) => e.year === year && e.turn === race.turn && !e.assigned);
  if (i >= 0) {
    const old = s.career.entries.splice(i, 1)[0];
    note = `${by} entered you for the ${race.name}. Your entry for the ${old.name} that weekend is withdrawn.`;
    game.log(`Withdrawn from the ${old.name}: ${by} entered you for the ${race.name}.`);
  }
  s.career.entries.push({ raceId, year, turn: race.turn, name: race.name, grade: race.grade, at: s.absTurn, assigned: by });
  game.log(`${by} entered you for the ${race.name} (${race.grade}, ${year}).`);
  return note;
}

// The assigned entry on today's card, or null.
export function assignedToday(game) {
  const s = game.state;
  return (s.career.entries || []).find((e) => e.assigned && e.year === s.time.year && e.turn === s.time.turn) || null;
}

export function withdraw(game, raceId, year) {
  const s = game.state;
  const i = s.career.entries.findIndex((e) => e.raceId === raceId && e.year === year);
  if (i < 0 || s.career.entries[i].assigned) return false;
  const e = s.career.entries[i];
  s.career.entries.splice(i, 1);
  const away = (e.year - s.time.year) * 24 + e.turn - s.time.turn;
  const lead = cfg(game)[e.grade]?.lead ?? 0;
  if (away < lead) {
    game.addMeter('standing', cfg(game).withdraw.standing);
    game.log(`Withdrew from the ${e.name} after entries closed.`);
  } else game.log(`Withdrew from the ${e.name}.`);
  return true;
}

// Turn start: the dread of the days you're entered for. Returns [{ name, d, stress }].
export function dreadTick(game) {
  const s = game.state;
  const C = cfg(game);
  const out = [];
  for (const e of s.career.entries) {
    const away = (e.year - s.time.year) * 24 + e.turn - s.time.turn;
    const table = C[e.grade]?.dread || [];
    if (away < 0 || away >= table.length) continue;
    const st = table[away];
    if (!st) continue;
    game.addMeter('stress', st);
    out.push({ name: e.name, away, stress: st });
  }
  return out;
}

// Turn end: an entry for today that wasn't run is a scratch. Also drops stale entries.
export function scratchCheck(game, ranRaceId) {
  const s = game.state;
  const C = cfg(game);
  const notes = [];
  s.career.entries = s.career.entries.filter((e) => {
    const away = (e.year - s.time.year) * 24 + e.turn - s.time.turn;
    if (away > 0) return true;
    if (away === 0 && e.raceId !== ranRaceId) {
      // An assigned race the career itself closed to her (path.raceLock: König, a race in France at
      // war) is called off, not scratched.
      const lock = e.assigned && game.path.raceLock?.(game, game.content.calendar.byId[e.raceId]);
      if (lock) {
        notes.push(`Withdrawn from the ${e.name}: ${lock}.`);
        game.log(`Withdrawn from the ${e.name} (${lock}).`);
        return false;
      }
      if (s.injury) {
        notes.push(`Withdrawn from the ${e.name} on medical grounds.`);
        game.log(`Withdrawn from the ${e.name} (injured).`);
        return false;
      }
      game.addMeter('standing', C.scratch.standing);
      game.addMeter('stress', C.scratch.stress);
      notes.push(`Scratched from the ${e.name}. Sucks.`);
      game.log(`Scratched from the ${e.name}.`);
    }
    return false;
  });
  return notes;
}
