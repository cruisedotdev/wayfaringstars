// Ending resolution check: builds a minimal end-of-career state for each ending and confirms
// resolveEnding() picks it (i.e. no ending is shadowed by a higher-priority one), then plays
// each ending scene headlessly to make sure it runs. Run: node tools/endings.mjs
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { resolveEnding } from '../js/engine/progression.js';
import { playEvent } from '../js/engine/scenes.js';

const content = buildContent();
const g1 = (n) => Array.from({ length: n }, (_, i) => ({ place: 1, grade: 'G1', cy: 3, name: `G1 #${i + 1}`, year: 2004 }));

// Scenario per ending: a function that mutates a fresh state into that ending's shape.
const SCENARIOS = {
  eureka_luft: {
    'luft.end.lost': (s) => { s.m.alcohol = 95; },
    'luft.end.canon': (s, g) => { swapSilence(s); g.bond('khan').romance = true; g.bond('konig').bond = 70; s.career.hail = 'free'; s.career.races.push(...g1(3)); s.career.peak.world = 2; },
    'luft.end.rail': (s) => { s.flags.zKilled = true; },
    'luft.end.tyrant': (s, g) => { s.career.hail = 'house'; s.flags.crownTaken = true; s.flags.zHitKonig = true; g.bond('khan').rstage = 3; },
    'luft.end.usurper': (s, g) => { s.career.hail = 'house'; Object.assign(g.bond('konig'), { rivalry: 80, bond: 10 }); s.flags.beatKonigG1 = 1; s.m.honor = 70; s.career.races.push(...g1(2)); },
    'luft.end.duchess': (s, g) => { s.career.hail = 'house'; s.m.adaptation = 80; s.m.honor = 80; g.bond('konig').bond = 60; },
    'luft.end.acknowledged': (s, g) => { s.career.hail = 'house'; s.m.adaptation = 80; s.m.honor = 65; g.bond('khan').romance = true; },
    'luft.end.wiped': (s) => { swapSilence(s); s.career.peak.world = 120; },
    'luft.end.summit': (s) => { s.career.hail = 'tracen'; s.flags.worldNo1 = true; s.career.peak.world = 1; },
    'luft.end.gray': (s) => { s.career.hail = 'tracen'; },
  },
  // König (paths/zugzwang_konig/mech.js endCareer sets endBy / failWhy, then resolves).
  zugzwang_konig: {
    'konig.end.checkmated': (s) => { s.flags.endBy = 'crown'; s.flags.luftEnd = 'crown'; s.flags.crownLost = true; },
    'konig.end.kaiser': (s) => { s.flags.endBy = 'war'; s.flags.warOn = true; s.flags.warEnd = 'german'; s.flags.venusLeft = true; },
    'konig.end.forgiven': (s) => { s.flags.endBy = 'war'; s.flags.warOn = true; s.flags.warEnd = 'peace'; s.flags.venusSaved = true; },
    'konig.end.penitent': (s) => { s.flags.endBy = 'war'; s.flags.warOn = true; s.flags.warEnd = 'french'; s.flags.venusLeft = true; },
    'konig.end.cruel': (s) => { s.flags.endBy = 'ninety'; s.m.hBeowulf = 96; s.flags.zRoute = 'leash'; s.flags.zWithKonig = true; s.flags.crowned = true; },
    'konig.end.canon': (s) => { s.flags.endBy = 'ninety'; s.flags.luftEnd = 'canon'; s.flags.luftHail = 'free'; s.flags.zRoute = 'rehab'; s.flags.schoolExposed = true; s.flags.partner = 'caviar'; s.flags.crowned = true; },
    'konig.end.uniter': (s) => { s.flags.endBy = 'ninety'; s.flags.luftEnd = 'home'; s.flags.luftHail = 'house'; s.flags.crowned = true; },
    'konig.end.ungovernable': (s) => { s.flags.endBy = 'fail'; s.flags.failWhy = 'deadline'; s.flags.partner = 'venus'; s.career.rank.world = 1; s.flags.crowned = true; },
    'konig.end.broken': (s) => { s.flags.endBy = 'fail'; s.flags.failWhy = 'alcohol'; s.m.alcohol = 92; },
  },
  // Agnes Khan (paths/agnes_khan/mech.js endChecks, war_mech.js finish, horror_mech.js finish).
  agnes_khan: {
    'khan.end.canon': (s, g) => { s.flags.endBy = 'canon'; s.flags.oath = 'luft'; s.flags.oathRank = 1; g.bond('luft').rivalry = 90; },
    'khan.end.vessel': (s) => { s.flags.endBy = 'vessel'; s.flags.horror = 1; s.flags.oath = 'flight'; s.flags.oathRank = 1; },
    'khan.end.vanity': (s) => { s.flags.endBy = 'vanity'; s.flags.worldNo1 = true; },
    'khan.end.war.won': (s) => { s.flags.endBy = 'war'; s.flags.war = 1; s.flags.warEnd = 'won'; s.flags.judge_luft = 'converted'; },
    'khan.end.war.martyr': (s) => { s.flags.endBy = 'war'; s.flags.war = 1; s.flags.warEnd = 'martyr'; },
    'khan.end.war.asan': (s) => { s.flags.endBy = 'war'; s.flags.war = 1; s.flags.warEnd = 'asan'; s.flags.judge_luft = 'prison'; },
    'khan.end.clairvoyance': (s) => { s.flags.endBy = 'horror'; s.flags.horror = 1; s.flags.horrorEnd = 'clairvoyance'; s.flags.oath = 'flora'; s.flags.cameFor = 'flight'; },
    'khan.end.psychosis': (s, g) => { s.flags.endBy = 'horror'; s.flags.horror = 1; s.flags.horrorEnd = 'psychosis'; g.bond('zange').rstage = 3; },
    'khan.end.godolphin': (s, g) => { s.flags.endBy = 'deadline'; s.m.gGodolphin = 100; g.bond('luft').rstage = 3; },
    'khan.end.byerley': (s) => { s.flags.endBy = 'deadline'; s.m.gByerley = 100; },
    'khan.end.offerance': (s, g) => { s.flags.endBy = 'deadline'; s.flags.oath = 'caviar'; s.flags.oathRank = 12; g.bond('luft').rstage = 3; },
  },
};

function swapSilence(s) { s.traits = s.traits.filter((t) => t !== 'hyperacusis'); s.traits.push('silence'); }

const io = new Proxy({}, { get: (_, k) => (k === 'choose' ? async () => 0 : async () => {}) });
let fails = 0;
for (const [pid, endings] of Object.entries(SCENARIOS)) {
  const path = content.paths[pid];
  for (const e of path.endings) if (!endings[e.id]) { console.log(`  ✖ ${e.id}: no scenario`); fails++; }
  for (const [id, setup] of Object.entries(endings)) {
    const game = Game.create(content, pid, 7);
    const s = game.state;
    if (pid === 'eureka_luft') s.traits.push('hyperacusis');
    s.time.phase = 'post'; s.career.peak = { region: 40, nation: 80, continent: 150, world: 40 };
    setup(s, game);
    const got = resolveEnding(game);
    const ev = content.eventIndex[got];
    let played = 'ok';
    try { await playEvent(game, io, { ...ev, isEnding: true }); } catch (err) { played = err.message; }
    const ok = got === id && played === 'ok';
    if (!ok) fails++;
    console.log(`  ${ok ? '✓' : '✖'} ${id.padEnd(24)} → ${got}${played !== 'ok' ? ` (scene error: ${played})` : ''}`);
  }
}
console.log(fails ? `\n${fails} problem(s).` : '\nAll endings resolve and play.');
process.exitCode = fails ? 1 : 0;
