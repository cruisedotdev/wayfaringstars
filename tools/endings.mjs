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
    s.traits.push('hyperacusis');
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
