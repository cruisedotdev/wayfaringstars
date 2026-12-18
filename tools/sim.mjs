// Headless playtester: plays full games through the real engine with a heuristic bot.
// Catches crashes and gives a rough balance readout.
//   node tools/sim.mjs [games=20] [--verbose] [--random] [--seed=N] [--path=id] [--difficulty=easy|standard|dynamic]
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { runGame } from '../js/engine/flow.js';
import { STAT_IDS } from '../js/content/stats.js';
import { BotIO, mulberry } from './bot.mjs';

const args = process.argv.slice(2);
const N = parseInt(args.find((a) => /^\d+$/.test(a)) || '20', 10);
const VERBOSE = args.includes('--verbose');
const RANDOM = args.includes('--random');
const STRONG = args.includes('--strong');
const NOQTE = args.includes('--noqte'); // headless quicktime events: no answer, so no effects (A/B)
const SEED = parseInt((args.find((a) => a.startsWith('--seed=')) || '').split('=')[1] || '0', 10);
const PATH = (args.find((a) => a.startsWith('--path=')) || '--path=eureka_luft').split('=')[1];
const DIFF = (args.find((a) => a.startsWith('--difficulty=')) || '--difficulty=standard').split('=')[1];

const content = buildContent();
const results = [];
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const seed = SEED || (1000 + i * 7919);
  const game = Game.create(content, PATH, seed, { difficulty: DIFF });
  const io = new BotIO(game, mulberry(seed ^ 0xabcdef), { verbose: VERBOSE, random: RANDOM, strong: STRONG, noqte: NOQTE });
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
    deaf: s.traits.includes('silence'), summit: s.flags.worldNo1 ? s.flags.worldNo1At : null, peakWorld: s.career.peak?.world, scalps: Object.keys(s.flags).filter((k) => k.startsWith('scalp_')).map((k) => `${k.slice(6)}×${s.flags[k]}`).join(','), endYear: s.time.year, stretches: s.stretch?.n || 0, khan: !!s.bonds.khan?.romance, rstage: s.bonds.khan?.rstage ?? 0, io: io.stats, mail: s.inbox.length, mailRate: (s.mailSeq || 0) / Math.max(1, s.absTurn), mailBy: s.inbox.reduce((a, m) => { a[m.from] = (a[m.from] || 0) + 1; return a; }, {}), worth: s.m.worth, diary: s.diary.length, adaptedAt: io.stats.adaptedAt || '-', adaptEnd: Math.round(s.m.adaptation ?? 0), qte: s.qte || null, konig: s.bonds.konig, honor: s.m.honor, alcohol: s.m.alcohol, money: s.m.money, size: JSON.stringify(s).length });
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
{
  const sum = (f) => results.reduce((a, r) => a + f(r), 0);
  const eve = {};
  for (const r of results) for (const [k, v] of Object.entries(r.io.evenings)) eve[k] = (eve[k] || 0) + v;
  const mb = {};
  for (const r of results) for (const [k, v] of Object.entries(r.mailBy || {})) mb[k] = (mb[k] || 0) + v;
  console.log(`mail/turn ${(sum((r) => r.mailRate) / results.length).toFixed(2)} · last-60 senders ${JSON.stringify(mb)}`);
  console.log(`evenings ${JSON.stringify(eve)} · invites ${sum((r) => r.io.invites)} · free actions ${sum((r) => r.io.free)} · late entries ${sum((r) => r.io.late)} · recaps ${sum((r) => r.io.recaps)}`);
  console.log(`summits ${results.filter((r) => r.summit).length}/${results.length} ${results.filter((r) => r.summit).map((r) => r.summit).join(', ')} · peak world ${results.map((r) => r.peakWorld ?? '—').join(',')} · end years ${results.map((r) => r.endYear).join(',')} · stretches avg ${(sum((r) => r.stretches) / results.length).toFixed(1)}`);
  console.log(`scalps ${results.map((r) => r.scalps || '-').join(' | ')}`);
  {
    const q = { n: 0, perfect: 0, quiet: 0, loud: 0, peak: 0 };
    for (const r of results) if (r.qte) for (const k of Object.keys(q)) q[k] += r.qte[k] || 0;
    const pc = (k) => `${Math.round((q[k] / Math.max(1, q.n)) * 100)}%`;
    const by = {};
    for (const r of results) for (const [k, v] of Object.entries(r.io.qteBy || {})) by[k] = (by[k] || 0) + v;
    if (args.includes('--qte')) console.log('quicktime sources', Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / results.length).toFixed(2)}`).join(' · '));
    const dist = {};
    for (const r of results) for (const w of r.io.qteWins || []) { const n = Math.min(3, r.io.qteWin?.[w] || 0); dist[n] = (dist[n] || 0) + 1; }
    console.log(`quicktime per two-month window (while on): ${Object.entries(dist).sort().map(([n, c]) => `${n === '3' ? '3+' : n}×${c}`).join(' ')}`);
    console.log(`quicktime ${(q.n / results.length).toFixed(1)}/game · perfect ${pc('perfect')} quiet ${pc('quiet')} loud ${pc('loud')} peak ${pc('peak')} · adapted at ${results.map((r) => r.adaptedAt).join(',')} · end adaptation ${results.map((r) => r.adaptEnd).join(',')}`);
  }
  console.log(`khan stages ${results.map((r) => r.rstage).join(',')} · max debt ${results.map((r) => (r.hail || r.status) + ":" + Math.round(r.io.maxDebt / 1000) + "k").join(",")} · breaking turns avg ${(sum((r) => r.io.breaking) / results.length).toFixed(1)} · max stress avg ${Math.round(sum((r) => r.io.maxStress) / results.length)} · 90+ spikes ${results.map((r) => r.io.spikes || 0).join(',')} · end alcohol ${results.map((r) => r.alcohol).join(',')} · worth ${results.map((r) => r.worth).join(',')} · mail ${results.map((r) => r.mail).join(',')} · diary ${results.map((r) => r.diary).join(',')}`);
}
if (args.includes('--y1')) {
  for (const r of results) console.log(`seed ${r.seed}: ${r.y1.map((x) => `${x.grade}:${x.dist}:${x.place}`).join(' ')}`);
}
if (args.includes('--peaks')) {
  for (const r of results) console.log(`seed ${r.seed}: ${r.status}/${r.hail} peak ${JSON.stringify(r.peak)} G1 ${r.g1} ending ${r.ending}`);
}
