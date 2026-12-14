// Headless playtester: plays full games through the real engine with a heuristic bot.
// Catches crashes and gives a rough balance readout.
//   node tools/sim.mjs [games=20] [--verbose] [--random] [--seed=N]
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { runGame } from '../js/engine/flow.js';
import { scoreStats, fieldFor, runnerFromNpc } from '../js/engine/world.js';
import { STAT_IDS } from '../js/content/stats.js';
import { qteOn, qteWindow } from '../js/engine/qte.js';

const args = process.argv.slice(2);
const N = parseInt(args.find((a) => /^\d+$/.test(a)) || '20', 10);
const VERBOSE = args.includes('--verbose');
const RANDOM = args.includes('--random');
const STRONG = args.includes('--strong');
const NOQTE = args.includes('--noqte'); // headless quicktime events: no answer, so no effects (A/B)
const DRINKY = /drink|bottle|mouthful|\bcan\b|beer|sake|schnapps|whisk|pour|swig|glass|coins|bet|ticket|stake/i;
const SEED = parseInt((args.find((a) => a.startsWith('--seed=')) || '').split('=')[1] || '0', 10);
const PATH = (args.find((a) => a.startsWith('--path=')) || '--path=eureka_luft').split('=')[1];

class BotIO {
  constructor(game, rnd) {
    this.g = game;
    this.rnd = rnd;
    this.stats = { races: 0, wins: 0, yearSnapshots: [], reviews: [], events: {}, choices: 0, lastRaceTurn: -9, evenings: {}, invites: 0, recaps: 0, free: 0, late: 0, maxDebt: 0, maxStress: 0, breaking: 0 };
    this.freeTurn = -1; this.freeCount = 0;
  }
  r() { return this.rnd(); }
  async sceneStart(m) {
    this.stats.events[m.id] = (this.stats.events[m.id] || 0) + 1;
    if (m.id === 'luft.adapt.2') this.stats.adaptedAt = this.g.dateShort();
    if (VERBOSE && m.kind !== 'action') console.log(`  [scene] ${m.title}`);
  }
  // A player at a noise quicktime event: a few looks at the wave and the quietest of them, and now
  // and then the timing to hit a dead-quiet gap. --strong looks harder; --random presses blind.
  async qte(spec) {
    if (NOQTE) return undefined;
    if (VERBOSE) console.log(`    ~ ${spec.caption}`);
    (this.stats.qteBy ||= {})[spec.id] = (this.stats.qteBy[spec.id] || 0) + 1;
    if (this.g.state.time.phase !== 'pre') { const w = qteWindow(this.g); (this.stats.qteWin ||= {})[w] = (this.stats.qteWin[w] || 0) + 1; }
    const { wave } = spec;
    const slices = Math.floor(spec.ms / wave.barMs);
    if (!RANDOM && this.r() < (STRONG ? 0.1 : 0.04)) return { level: 0.03 };
    let best = 1;
    for (let i = 0, k = RANDOM ? 1 : STRONG ? 4 : 2; i < k; i++) best = Math.min(best, wave.bars[wave.behind + Math.floor(this.r() * slices)]);
    return { level: Math.max(0.1, best) };
  }
  async sceneEnd() {}
  async line() {}
  async art() {}
  async card() {}
  async effects() {}
  async check() {}
  async notify(t) { if (VERBOSE) console.log(`  · ${t}`); }
  async checkpoint() {
    JSON.stringify(this.g.state);
    // Two-month windows that end with quicktime events still on (for the pacing readout).
    const s = this.g.state;
    if (s.time.phase !== 'pre' && s.time.phase !== 'ended' && qteOn(this.g) && (s.time.turn + 1) % 4 === 0 && s.time.step === 'evening') (this.stats.qteWins ||= new Set()).add(qteWindow(this.g));
  }
  async choose({ options }) {
    this.stats.choices++;
    const open = options.map((o, i) => ({ o, i })).filter((x) => !x.o.locked);
    if (RANDOM) return open[Math.floor(this.r() * open.length)].i;
    // Prefer options with good odds, else random.
    let good = open.filter((x) => x.o.odds == null || x.o.odds > 0.5);
    // --strong turns down the bottle when it has any other choice.
    if (STRONG) { const dry = (good.length ? good : open).filter((x) => !DRINKY.test(x.o.text || '')); if (dry.length) good = dry; }
    const pool = good.length ? good : open;
    return pool[Math.floor(this.r() * pool.length)].i;
  }
  // Free actions (entries, shop, money): a few per turn, then a real action.
  free(model) {
    const s = this.g.state;
    if (this.freeTurn !== s.absTurn) { this.freeTurn = s.absTurn; this.freeCount = 0; }
    if (this.freeCount >= 4) return null;
    const go = (sel) => { this.freeCount++; this.stats.free++; return { action: 'free', ...sel }; };
    const myScore = (r) => scoreStats(s.stats, s.apt, r.distCat, r.surface);
    // Enter any open G1/G2 that looks winnable (a player planning ahead), up to 3 in hand.
    const held = s.career.entries.length;
    if (held < 3) {
      const cands = (model.entries || []).filter((e) => !e.entered && e.open && !e.block && e.elig?.ok && !(this.skipEntry ||= new Set()).has(`${e.race.id}-${e.year}`));
      for (const e of cands) {
        this.skipEntry.add(`${e.race.id}-${e.year}`);
        if (this.pickRace([e.race])) return go({ op: 'register', raceId: e.race.id, year: e.year });
      }
    }
    const shop = model.shop;
    if (shop) {
      const want = ['earplugs', 'shoes', 'panels'].find((id) => { const r = shop.rows.find((x) => x.id === id); return r && !r.owned && r.afford && s.m.money > r.price + 150000; });
      if (want) return go({ op: 'buy', item: want });
      if (shop.debt > 0 && s.m.money > 60000) return go({ op: 'repay', amount: Math.min(shop.debt, s.m.money - 40000) });
      const gift = shop.rows.find((x) => x.kind === 'gift' && x.afford && ['incense', 'mandarins'].includes(x.id));
      if (gift && !s.inv[gift.id] && s.m.money > 60000 && this.r() < 0.25) return go({ op: 'buy', item: gift.id });
      if (shop.home?.length && s.m.money > 400000 && this.r() < 0.2) return go({ op: 'sendHome', idx: 0 });
    }
    return null;
  }
  async evening(model) {
    const s = this.g.state;
    const opt = (id) => model.options.find((o) => o.id === id && !o.locked);
    let sel;
    if (model.invites.length && this.r() < 0.65) sel = { action: 'invite', idx: Math.floor(this.r() * model.invites.length) };
    else if (opt('date') && opt('date').places.some((p) => p.afford) && this.r() < 0.35) {
      const pl = opt('date').places.filter((p) => p.afford);
      sel = { action: 'date', target: opt('date').target, place: pl[Math.floor(this.r() * pl.length)].id };
    } else if (opt('trouble') && this.r() < 0.25) sel = { action: 'trouble' };
    else if (model.withdrawal && this.r() < 0.6) sel = { action: 'drink', where: 'room' };
    else if (!STRONG && s.m.alcohol >= 30 && this.r() < 0.25) sel = { action: 'drink', where: 'machine' };
    else if (s.m.energy < 50 || (STRONG && s.m.stress >= 50)) sel = { action: 'sleep' };
    else if (opt('visit') && this.r() < 0.45) {
      const v = opt('visit');
      const open = v.people.filter((p) => !p.locked);
      const p = open.find((x) => x.id === 'khan' && this.r() < 0.5) || open[Math.floor(this.r() * open.length)];
      if (p?.canMove && this.r() < 0.5) sel = { action: 'visit', target: p.id, move: true };
      else {
        const gift = v.gifts?.[0];
        sel = { action: 'visit', target: p.id, gift: gift && this.r() < 0.5 ? gift.id : undefined };
      }
    } else if (opt('call') && this.r() < 0.2) sel = { action: 'call' };
    else if (opt('introduce') && this.r() < 0.3) { const ps = opt('introduce').pairs; const pr = ps[Math.floor(this.r() * ps.length)]; sel = { action: 'introduce', a: pr.a, b: pr.b }; }
    else sel = { action: 'sleep' };
    if (model.invites.length) this.stats.invites += model.invites.length;
    this.stats.evenings[sel.action] = (this.stats.evenings[sel.action] || 0) + 1;
    return sel;
  }
  async recap() { this.stats.recaps++; }
  async hub(model) {
    const s = this.g.state;
    const act = (id) => model.actions.find((a) => a.id === id);
    this.stats.maxDebt = Math.max(this.stats.maxDebt, s.m.debt || 0);
    this.stats.maxStress = Math.max(this.stats.maxStress, s.m.stress);
    if (s.m.stress >= 80) this.stats.breaking++;
    // Separate close calls: each time stress climbs to 90+ after having been below 70.
    if (s.m.stress >= 90 && !this._hot) { this._hot = true; this.stats.spikes = (this.stats.spikes || 0) + 1; }
    else if (s.m.stress < 70) this._hot = false;
    if (!RANDOM) { const f = this.free(model); if (f) return f; }
    if (RANDOM) {
      const opts = model.actions.filter((a) => !a.locked && a.id !== 'retire');
      const a = opts[Math.floor(this.r() * opts.length)];
      return this.expand(a);
    }
    if (s.injury) return { action: s.m.money > 20000 || s.time.phase === 'program' ? 'clinic' : 'rest' };
    // Race if a winnable race is available and we haven't raced in the last turn.
    const race = act('race');
    const entered = !race.locked && race.options.find((o) => o.elig.ok && s.career.entries.some((e) => e.raceId === o.race.id && e.year === s.time.year));
    if (entered && !s.injury) { this.stats.lastRaceTurn = s.absTurn; return { action: 'race', race: entered.race }; }
    if (!race.locked && s.absTurn - this.stats.lastRaceTurn >= 2 && s.m.energy >= 45) {
      const best = this.pickRace(race.options.filter((o) => o.elig.ok).map((o) => o.race));
      if (best) { this.stats.lastRaceTurn = s.absTurn; return { action: 'race', race: best }; }
      const late = race.options.filter((o) => !o.elig.ok && o.elig.late && s.m.money > (o.elig.fee || 0) + 200000).map((o) => o.race);
      const lb = late.length && this.r() < 0.5 ? this.pickRace(late) : null;
      if (lb) { this.stats.lastRaceTurn = s.absTurn; this.stats.late++; return { action: 'race', race: lb, late: true }; }
    }
    if (s.m.energy < 45) return { action: 'rest' };
    if (s.m.stress > (STRONG ? 55 : 65)) return { action: 'outing', dest: 'quiet' };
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
    const camp = act('camp');
    if (camp && !camp.locked) {
      const ok = camp.options.filter((o) => o.afford && s.m.money > o.cost + 250000);
      if (ok.length) return { action: 'camp', camp: ok[Math.floor(this.r() * ok.length)].id };
    }
    // Train the stat furthest below its target share.
    // --strong plays the way a good player does: train toward the ceilings, not a fixed shape.
    const target = { speed: 1.1, stamina: 1.0, strength: 0.95, willpower: 0.85, intelligence: 0.85, charisma: 0.45 };
    const train = act('train').options;
    let bestStat = null; let bestScore = -1e9;
    for (const o of train) {
      const gap = STRONG ? (s.roofs[o.stat] - s.stats[o.stat]) * (o.stat === 'charisma' ? 0.4 : 1) + (o.friendship ? 60 : 0) : target[o.stat] * 800 - s.stats[o.stat];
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
      case 'camp': { const o = a.options.filter((x) => x.afford); return o.length ? { action: 'camp', camp: o[0].id } : { action: 'rest' }; }
      case 'race': { const o = a.options.filter((x) => x.elig.ok); return o.length ? { action: 'race', race: o[Math.floor(this.r() * o.length)].race } : { action: 'rest' }; }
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
