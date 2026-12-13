// Headless playtester: plays full games through the real engine with a heuristic bot.
// Catches crashes and gives a rough balance readout.
//   node tools/sim.mjs [games=20] [--verbose] [--random] [--seed=N]
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { runGame } from '../js/engine/flow.js';
import { scoreStats, fieldFor, runnerFromNpc } from '../js/engine/world.js';
import { STAT_IDS } from '../js/content/stats.js';

const args = process.argv.slice(2);
const N = parseInt(args.find((a) => /^\d+$/.test(a)) || '20', 10);
const VERBOSE = args.includes('--verbose');
const RANDOM = args.includes('--random');
const SEED = parseInt((args.find((a) => a.startsWith('--seed=')) || '').split('=')[1] || '0', 10);
const PATH = (args.find((a) => a.startsWith('--path=')) || '--path=eureka_luft').split('=')[1];

class BotIO {
  constructor(game, rnd) {
    this.g = game;
    this.rnd = rnd;
    this.stats = { races: 0, wins: 0, yearSnapshots: [], reviews: [], events: {}, choices: 0, lastRaceTurn: -9 };
  }
  r() { return this.rnd(); }
  async sceneStart(m) { this.stats.events[m.id] = (this.stats.events[m.id] || 0) + 1; if (VERBOSE && m.kind !== 'action') console.log(`  [scene] ${m.title}`); }
  async sceneEnd() {}
  async line(l) { if (VERBOSE && l.style === 'noise') console.log(`    ${l.text}`); }
  async art() {}
  async card() {}
  async effects() {}
  async check() {}
  async notify(t) { if (VERBOSE) console.log(`  · ${t}`); }
  async checkpoint() { JSON.stringify(this.g.state); }
  async choose({ options }) {
    this.stats.choices++;
    const open = options.map((o, i) => ({ o, i })).filter((x) => !x.o.locked);
    if (RANDOM) return open[Math.floor(this.r() * open.length)].i;
    // Prefer options with good odds, else random.
    const good = open.filter((x) => x.o.odds == null || x.o.odds > 0.5);
    const pool = good.length ? good : open;
    return pool[Math.floor(this.r() * pool.length)].i;
  }
  async hub(model) {
    const s = this.g.state;
    const act = (id) => model.actions.find((a) => a.id === id);
    if (RANDOM) {
      const opts = model.actions.filter((a) => !a.locked && a.id !== 'retire');
      const a = opts[Math.floor(this.r() * opts.length)];
      return this.expand(a);
    }
    if (s.injury) return { action: s.m.money > 20000 || s.time.phase === 'program' ? 'clinic' : 'rest' };
    // Race if a winnable race is available and we haven't raced in the last turn.
    const race = act('race');
    if (!race.locked && s.absTurn - this.stats.lastRaceTurn >= 2 && s.m.energy >= 45) {
      const best = this.pickRace(race.options.filter((o) => o.elig.ok).map((o) => o.race));
      if (best) { this.stats.lastRaceTurn = s.absTurn; return { action: 'race', race: best }; }
    }
    if (s.m.energy < 45) return { action: 'rest' };
    if (s.m.stress > 65) return { action: 'outing', dest: 'quiet' };
    const therapy = model.actions.find((a) => a.id === 'path:therapy');
    if (therapy && !therapy.locked && this.r() < 0.15) return { action: 'path:therapy' };
    const social = act('social');
    if (!social.locked && this.r() < 0.16) {
      const open = social.options.filter((o) => !o.locked);
      const khan = open.find((o) => o.id === 'khan');
      const target = khan && this.r() < 0.6 ? khan : open[Math.floor(this.r() * open.length)];
      if (target) return { action: 'social', target: target.id };
    }
    if (s.time.phase === 'post' && s.career.hail === null && s.m.money < 15000) return { action: 'work' };
    // Train the stat furthest below its target share.
    const target = { speed: 1.1, stamina: 1.0, strength: 0.95, willpower: 0.85, intelligence: 0.85, charisma: 0.45 };
    const train = act('train').options;
    let bestStat = null; let bestScore = -1e9;
    for (const o of train) {
      const gap = target[o.stat] * 800 - s.stats[o.stat];
      const room = s.roofs[o.stat] - s.stats[o.stat];
      const sc = room <= 5 ? -1e6 : gap + o.partners.length * 40;
      if (sc > bestScore) { bestScore = sc; bestStat = o.stat; }
    }
    return { action: 'train', stat: bestStat };
  }
  expand(a) {
    switch (a.id) {
      case 'train': return { action: 'train', stat: STAT_IDS[Math.floor(this.r() * 6)] };
      case 'social': { const o = a.options.filter((x) => !x.locked); return o.length ? { action: 'social', target: o[0].id } : { action: 'rest' }; }
      case 'outing': return { action: 'outing', dest: ['quiet', 'town', 'night'][Math.floor(this.r() * 3)] };
      case 'race': { const o = a.options.filter((x) => x.elig.ok); return { action: 'race', race: o[Math.floor(this.r() * o.length)].race }; }
      default: return { action: a.id };
    }
  }
  pickRace(races) {
    const g = this.g;
    const s = g.state;
    let best = null; let bestVal = -1;
    const myScore = (r) => scoreStats(s.stats, s.apt, r.distCat, r.surface);
    const gradeVal = { G1: 10, G2: 6, G3: 4, OP: 2, allowance: 1.5, maiden: 1.2, debut: 1.2 };
    for (const r of races) {
      const ids = fieldFor(g, r).slice(0, 13);
      const scores = ids.map((id) => { const x = runnerFromNpc(g, s.world.npcs[id]); return scoreStats(x.stats, x.apt, r.distCat, r.surface); }).sort((a, b) => b - a);
      const mine = myScore(r);
      const rank = scores.filter((x) => x > mine).length + 1;
      const val = (rank === 1 ? 1 : rank <= 3 ? 0.5 : rank <= 5 ? 0.15 : 0) * gradeVal[r.grade];
      if (val > bestVal) { bestVal = val; best = r; }
    }
    return bestVal >= 0.5 ? best : null;
  }
  async raceStart() { this.stats.races++; }
  async raceDecision(view, options) {
    const open = options.filter((o) => !o.locked);
    if (RANDOM) return open[Math.floor(this.r() * open.length)].id;
    const seg = view.nextSegment.id;
    const s = this.g.state;
    const pref = {
      gate: ['focus'],
      early: { front: ['lead'], stalker: ['stalk'], closer: ['settle'], deep: ['save'] }[s.style],
      middle: ['slip', 'hold'],
      corner: s.stats.intelligence > 450 ? ['gap', 'hold'] : ['wide'],
      spurt: ['allout'],
    }[seg];
    for (const p of pref) if (open.find((o) => o.id === p)) return p;
    return open[0].id;
  }
  async racePhase() {}
  async raceResult(result) {
    const me = result.order.find((r) => r.isPlayer);
    if (me.place === 1) this.stats.wins++;
    if (VERBOSE) console.log(`  RACE ${this.g.state.career.races.at(-1).name} [${this.g.state.career.races.at(-1).grade}] → ${me.place}/${result.order.length}`);
  }
  async review(m) {
    const s = this.g.state;
    if (m.kind === 'program') {
      this.stats.reviews.push(m.pass);
      this.stats.yearSnapshots.push({ y: m.year, stats: { ...s.stats }, pass: m.pass, wins: m.summary.wins, graded: m.summary.gradedWins, g1: m.summary.g1Wins });
      return 0;
    }
    return s.time.careerYear >= 6 ? 1 : 0;
  }
  async ending(m) { this.stats.ending = m.id; }
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const content = buildContent();
const results = [];
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const seed = SEED || (1000 + i * 7919);
  const game = Game.create(content, PATH, seed);
  const io = new BotIO(game, mulberry(seed ^ 0xabcdef));
  try {
    await runGame(game, io);
  } catch (e) {
    console.error(`\n✖ game ${i} (seed ${seed}) crashed at ${game.dateShort()} [${game.state.time.phase}]:`, e.stack);
    process.exitCode = 1;
    continue;
  }
  const s = game.state;
  results.push({ seed, ending: s.ending, races: io.stats.races, wins: io.stats.wins, reviews: io.stats.reviews, snaps: io.stats.yearSnapshots,
    g1: s.career.races.filter((r) => r.place === 1 && r.grade === 'G1').length, peak: s.career.peak, years: s.time.careerYear, hail: s.career.hail, status: s.career.status,
    y1: s.career.races.filter((x) => x.cy === 1).map((x) => ({ grade: x.grade, dist: x.distance, place: x.place })),
    deaf: s.traits.includes('silence'), khan: !!s.bonds.khan?.romance, konig: s.bonds.konig, honor: s.m.honor, alcohol: s.m.alcohol, money: s.m.money, size: JSON.stringify(s).length });
  if (VERBOSE || N <= 3) console.log(`game ${i}: ${s.ending} · years ${s.time.careerYear} · races ${io.stats.races} wins ${io.stats.wins} G1 ${results.at(-1).g1} · reviews ${io.stats.reviews.map((p) => (p ? '✓' : '✗')).join('')} · peak world ${s.career.peak.world} · save ${(results.at(-1).size / 1024).toFixed(0)}KB`);
}
const dt = ((Date.now() - t0) / 1000).toFixed(1);
const count = (f) => results.filter(f).length;
console.log(`\n${results.length}/${N} games completed in ${dt}s`);
const endings = {};
for (const r of results) endings[r.ending] = (endings[r.ending] || 0) + 1;
console.log('endings:', endings);
for (let y = 0; y < 3; y++) {
  const ys = results.map((r) => r.snaps[y]).filter(Boolean);
  if (!ys.length) continue;
  const avg = (k) => Math.round(ys.reduce((a, x) => a + x.stats[k], 0) / ys.length);
  console.log(`year ${y + 1}: reached ${ys.length}, passed ${ys.filter((x) => x.pass).length} · avg wins ${(ys.reduce((a, x) => a + x.wins, 0) / ys.length).toFixed(1)} graded ${(ys.reduce((a, x) => a + x.graded, 0) / ys.length).toFixed(1)} · stats ${STAT_IDS.map((k) => `${k.slice(0, 3)} ${avg(k)}`).join(' ')}`);
}
console.log(`avg races ${(results.reduce((a, r) => a + r.races, 0) / results.length).toFixed(1)} · avg wins ${(results.reduce((a, r) => a + r.wins, 0) / results.length).toFixed(1)} · G1 winners ${count((r) => r.g1 > 0)} · deaf ${count((r) => r.deaf)} · khan ${count((r) => r.khan)} · world top10 ${count((r) => r.peak.world <= 10)} · avg save ${(results.reduce((a, r) => a + r.size, 0) / results.length / 1024).toFixed(0)}KB`);
if (args.includes('--y1')) {
  for (const r of results) console.log(`seed ${r.seed}: ${r.y1.map((x) => `${x.grade}:${x.dist}:${x.place}`).join(' ')}`);
}
if (args.includes('--peaks')) {
  for (const r of results) console.log(`seed ${r.seed}: ${r.status}/${r.hail} peak ${JSON.stringify(r.peak)} G1 ${r.g1} ending ${r.ending}`);
}
