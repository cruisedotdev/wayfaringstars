// Test saves for König's career: plays bot games and keeps the state at the start of chosen turns,
// as .wfs files the game imports (IMPORT → SAVES → choose file). What each one is for is in
// tools/saves/konig/README.md. Rebuild them after content changes:
//
//   node tools/konig-saves.mjs            writes tools/saves/konig/*.wfs
//
// Each save is a start-of-turn autosave, so loading it plays that turn from the top. A few are
// nudged (named in `tweak`), so the thing they test is one click away.
import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { runGame } from '../js/engine/flow.js';
import { BotIO, mulberry } from './bot.mjs';
import * as C from '../js/content/paths/zugzwang_konig/committee.js';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'saves', 'konig');
const content = buildContent();
const at = (s, year, turn) => s.time.year === year && s.time.turn === turn;
const PROLOGUE = content.paths.zugzwang_konig.prologue.length;
const goals = (s) => (s.kp?.goals || []).filter((g) => g.year === s.time.year);

// Seeds the bot plays the way these saves need: MAIN runs every year to a good ending (Caviar,
// crowned); LEASH puts Zange on the leash (the war's way in); FAIL misses 2004's minimum; REHAB
// takes Zange in to make her better. All three say no to Heinrich's offer, so the war comes the way the
// saves need it. `guard` keeps a run alive past the minimums and Pressure (the
// saves test scenes, not the balance): the houses held 3 over the year's minimum, Pressure under 60.
const RUNS = [
  { seed: 50514, guard: true, cap: 84, pick: { 'Heinrich is waiting.': /^“No/ }, saves: [
    { file: '01-2002-01-program-start', note: 'The last prologue scene, then Early January 2002: Tracen, the cohort, the houses’ first races.', when: (s) => s.time.phase === 'pre' && s.time.pre === PROLOGUE - 1 },
    { file: '02-2002-first-house-race', note: 'Three turns before the first house race: both warnings, then race day.', when: (s) => s.time.year === 2002 && s.time.phase === 'program' && goals(s).some((g) => g.turn - s.time.turn === 3) },
    { file: '03-2002-12-year-minimum', note: 'Early December 2002: the 55% minimum at Late December.', when: (s) => at(s, 2002, 22) },
    { file: '04-2003-07-mother', note: 'Early July 2003: the fax in Late July, the funeral, the succession.', when: (s) => at(s, 2003, 12) },
    { file: '05-2003-08-succession-attack', note: 'Late August 2003: the succession, then the Star Exchange Cup (Zange) and the hospital.', when: (s) => at(s, 2003, 15) },
    { file: '06-2003-10-vote', note: 'Early October 2003, Head of Estate, rating 0: the vote of no confidence.', when: (s) => at(s, 2003, 18),
      tweak: (s) => { for (const h of C.HOUSES) s.m[h.meter] = h.major ? 62 : 49; } },
    { file: '18-2002-venus-phone', note: 'Venus met at a race: Socialize → Venus is a phone call now (BY PHONE), and her mail starts.', when: (s) => s.time.phase === 'program' && !!s.seen['konig.venus.race.first'] },
    { file: '23-2002-parcae-meet', note: 'Early February 2002: Parcae in the data room, this turn or the next. Then Socialize → Parcae.', when: (s) => at(s, 2002, 2) && !s.seen['konig.parcae.meet'] },
    { file: '24-parcae-hint', note: 'A house race this turn, Parcae at 41: race it, and THE READ shows his hint before every move, with three or four squares marked in green, one of them right. (Or Socialize with him first: the earpiece scene, where he says he’ll help.)', when: (s) => s.time.phase === 'program' && !!s.flags.parcaeMet && goals(s).some((g) => g.turn === s.time.turn && !g.status),
      tweak: (s) => { const b = (s.bonds.parcae ||= { bond: 0, rivalry: 0 }); b.met = true; b.bond = 41; } },
    { file: '25-parcae-answer', note: 'A house race this turn, Parcae at 81: race it, and in THE READ he tells you every move and marks the one square. (Or Socialize with him first: the scene where he stops hinting.)', when: (s) => s.time.phase === 'program' && s.time.year === 2003 && !!s.flags.parcaeMet && goals(s).some((g) => g.turn === s.time.turn && !g.status),
      tweak: (s) => { const b = (s.bonds.parcae ||= { bond: 0, rivalry: 0 }); b.met = true; b.bond = 81; } },
    { file: '27-parcae-two-squares', note: 'A house race in the second half of 2003, Parcae at 61: in THE READ his hint, and only two squares marked in green, one of them right.', when: (s) => s.time.phase === 'program' && s.time.year === 2003 && s.time.turn >= 13 && !!s.flags.parcaeMet && goals(s).some((g) => g.turn === s.time.turn && !g.status),
      tweak: (s) => { const b = (s.bonds.parcae ||= { bond: 0, rivalry: 0 }); b.met = true; b.bond = 61; } },
    { file: '19-2003-pressure-48', note: 'Early March 2003, Pressure set to 48: the next point over 50 plays the heartbeat, and races and the room get worse.', when: (s) => at(s, 2003, 4),
      tweak: (s) => { s.m.pressure = 48; } },
    { file: '07-2004-06-romance', note: 'Early June 2004: Caviar, Room 216, dates.', when: (s) => at(s, 2004, 10) },
    { file: '08-2004-12-graduation', note: 'Early December 2004: the 72% minimum, Lüft’s verdict, graduation, the coronation.', when: (s) => at(s, 2004, 22) },
    { file: '16-2004-12-failing', note: 'Early December 2004, pulled under the 72% minimum (to 68): the warning, then the fall at Late December.', when: (s) => at(s, 2004, 22),
      tweak: (s) => { const avg = C.average({ state: s }); for (const h of C.HOUSES) s.m[h.meter] = Math.max(0, s.m[h.meter] - (avg - 68)); } },
    { file: '09-2005-01-home', note: 'Early January 2005, back in Bavaria: the grave, the Institute, European house races.', when: (s) => s.time.phase === 'post' && at(s, 2005, 0) },
    { file: '26-2005-parcae-home', note: 'Early March 2005, home, Parcae at 60: he followed her to Bavaria. Socialize → Parcae on the house computer.', when: (s) => s.time.phase === 'post' && at(s, 2005, 4),
      tweak: (s) => { const b = (s.bonds.parcae ||= { bond: 0, rivalry: 0 }); b.met = true; b.bond = 60; s.flags.parcaeMet = true; } },
    { file: '22-beowulf-offer', note: 'Late February 2005, House Beowulf set to 88: this turn Heinrich offers to get Venus out of the way (say no and he asks again in six months).', when: (s) => s.time.phase === 'post' && at(s, 2005, 3) && !s.flags.warOn,
      tweak: (s) => { s.m.hBeowulf = 88; } },
    { file: '10-2005-04-king-george', note: 'Before the summer of 2005: Müller’s tapes on Venus, then the King George.', when: (s) => s.time.year === 2005 && s.time.phase === 'post' && s.time.turn >= 6 && !s.seen['konig.post.film'] },
    { file: '11-2006-05-deadline', note: 'Early May 2006: three turns to the 95% deadline (Late June).', when: (s) => at(s, 2006, 8) },
  ] },
  { seed: 10920, guard: true, cap: 84, pick: { 'What do you do with her?': /^Keep her/, 'Venus is still in there.': /^Go to the car/, 'Heinrich is waiting.': /^“No/ }, saves: [
    { file: '12-zange-admit', note: 'Zange found: next turn, Room 6 and the choice (rehab, leash, or neither).', when: (s) => s.flags.zSearch === 4 && !s.seen['konig.zange.admit'] },
    { file: '13-2005-war-order', note: 'Zange on the leash in Bavaria. Socialize with her (half the time she asks for a name), say Venus: the war.', when: (s) => s.time.phase === 'post' && s.flags.crowned && s.flags.zWithKonig && s.seen['konig.zange.director'] && s.time.year === 2005 && s.time.turn >= 2,
      tweak: (s) => { const b = (s.bonds.venus ||= { bond: 0, rivalry: 0 }); b.met = true; b.rivalry = 75; s.m.pressure = Math.max(55, s.m.pressure ?? 0); },
      // …and the run itself says Venus, so the next two saves exist.
      then: (s) => { s.flags.zTarget = 'venus'; s.flags.warStage = 1; s.queue.push({ id: 'konig.zange.hit', at: s.absTurn + 1 }, { id: 'konig.war.talks1', at: s.absTurn + 2 }); } },
    { file: '14-war-strasbourg', note: 'The talks have failed: next turn, Strasbourg. Go back for Venus, or go to the car. The massacre’s music starts with the shooting, and the war’s comes in when it ends.', when: (s) => s.seen['konig.war.press'] && !s.seen['konig.war.strasbourg'] },
    { file: '15-war-month-3', note: 'Three months into the war: the War Map, funding, the front, the wire in THIS MORNING. The war’s music plays under everything (and makes way for a racer’s theme).', when: (s) => s.flags.warOn && !s.flags.warEnd && s.absTurn - s.flags.warStartAbs >= 6 && s.time.turn % 2 === 1 },
    { file: '20-war-at-reims', note: 'The front at 99: the next good turn takes Reims, then the aftermath (terms, The Hague, Frankfurt, the parade) and the Kaiser.', when: (s) => s.flags.warOn && !s.flags.warEnd && s.absTurn - s.flags.warStartAbs >= 6 && s.time.turn % 2 === 1,
      tweak: (s) => { s.m.front = 99; } },
  ] },
  { seed: 74271, guard: true, cap: 84, pick: { 'What do you do with her?': /^Get her out/ }, saves: [
    { file: '17-zange-rehab', note: 'Zange taken in to get better: house rules, the phone, the laundry, Car 4.', when: (s) => s.flags.zRoute === 'rehab' },
  ] },
];

class Done extends Error {}

async function play(run) {
  const g = Game.create(content, 'zugzwang_konig', run.seed, {});
  const io = new BotIO(g, mulberry(run.seed), {});
  const todo = [...run.saves];
  // `pick`: steer a choice by its prompt (Zange's route), so the run goes where its saves are.
  const ch = io.choose.bind(io);
  io.choose = async (q) => {
    const re = run.pick?.[q.prompt];
    const i = re ? q.options.findIndex((o) => !o.locked && re.test(o.text)) : -1;
    return i >= 0 ? i : ch(q);
  };
  const out = [];
  const cp = io.checkpoint.bind(io);
  io.checkpoint = async () => {
    await cp();
    const s = g.state;
    if (run.guard && s.time.phase !== 'pre' && s.time.year < (run.guardUntil ?? 9999)) {
      const min = (C.yearMinimum({ state: s, path: g.path }) ?? 0) + 3;
      const avg = C.average({ state: s });
      if (avg < min) for (const h of C.HOUSES) s.m[h.meter] = Math.min(100, (s.m[h.meter] ?? 0) + (min - avg));
      if ((s.m.pressure ?? 0) > 60) s.m.pressure = 60;
      // (`cap`: after the Program, short of the 95 that ends it, so the deadline save exists.)
      const after = C.average({ state: s });
      if (run.cap && s.time.phase === 'post' && after > run.cap) for (const h of C.HOUSES) s.m[h.meter] -= after - run.cap;
    }
    if (s.time.step !== 'start' && s.time.phase !== 'pre') return;
    for (const sv of [...todo]) {
      let hit = false;
      try { hit = sv.when(s); } catch { hit = false; }
      if (!hit) continue;
      todo.splice(todo.indexOf(sv), 1);
      const copy = JSON.parse(JSON.stringify(s));
      copy.notices = [{ text: `TEST SAVE ${sv.file}: ${sv.note}`, kind: 'big' }];
      sv.tweak?.(copy);
      out.push({ ...sv, state: copy, date: g.dateShort() });
      sv.then?.(s);
    }
    if (!todo.length) throw new Done();
  };
  try { await runGame(g, io); } catch (e) { if (!(e instanceof Done)) throw e; }
  for (const sv of todo) console.log(`  missed ${sv.file} (seed ${run.seed} ended ${g.state.ending} ${g.dateShort()})`);
  return out;
}

mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.wfs')) unlinkSync(join(OUT, f));
for (const run of RUNS) {
  for (const sv of await play(run)) {
    const code = 'WS1:' + gzipSync(Buffer.from(JSON.stringify(sv.state))).toString('base64');
    writeFileSync(join(OUT, `${sv.file}.wfs`), code);
    console.log(`${sv.file}.wfs  ${sv.date}  avg ${C.average({ state: sv.state }).toFixed(1)}  ${Math.round(code.length / 1024)} KB`);
  }
}
