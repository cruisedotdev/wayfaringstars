// Golden harness: canon must play the same. Plays a fixed set of bot games on Lüft's career and
// records a digest at every checkpoint (stats, roofs, apts, traits, meters, flags, bonds, events
// seen, races run, career standing, world top 20, and a hash of everything the io was shown). A
// later run compares against the recording and names the first checkpoint and field that differ.
//
//   node tools/golden.mjs            compare against tools/golden/ (exit 1 on any difference)
//   node tools/golden.mjs --update   re-record (only after every difference is explained)
//   node tools/golden.mjs --only=strong-1000 --verbose   one game, print every differing field
//
// Strictness: exact. Every recorded field must match at every checkpoint.
// Math.random is replaced by a seeded generator per game, so text picks are reproducible too.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { runGame } from '../js/engine/flow.js';
import { standings } from '../js/engine/world.js';
import { BotIO, mulberry } from './bot.mjs';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'golden');
const args = process.argv.slice(2);
const UPDATE = args.includes('--update');
const VERBOSE = args.includes('--verbose');
const ONLY = (args.find((a) => a.startsWith('--only=')) || '').split('=')[1];

// The suite: long careers (strong bot), early losses (default bot), and chaos (random bot).
// Chosen from sim runs so the endings differ: gray, wiped, rail, lost (Program and solo), and one
// graduate (the only one in 80 strong seeds).
const SUITE = [
  { name: 'strong-1000', seed: 1000, opts: { strong: true } },
  { name: 'strong-88109', seed: 88109, opts: { strong: true } },
  { name: 'strong-96028', seed: 96028, opts: { strong: true } },
  { name: 'strong-151461', seed: 151461, opts: { strong: true } },
  { name: 'strong-135623', seed: 135623, opts: { strong: true } },
  { name: 'strong-32676', seed: 32676, opts: { strong: true } },
  { name: 'strong-159380', seed: 159380, opts: { strong: true } }, // passes the Program, hails Tracen
  { name: 'default-1000', seed: 1000, opts: {} },
  { name: 'default-88109', seed: 88109, opts: {} },
  { name: 'random-4242', seed: 4242, opts: { random: true } },
  { name: 'random-777', seed: 777, opts: { random: true } },
];

const h = (x) => createHash('sha1').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 12);

// Records everything the engine shows the player, hashed per checkpoint.
class GoldenIO extends BotIO {
  constructor(game, rnd, opts) { super(game, rnd, opts); this.stream = []; this.digests = []; this.prev = {}; this.topT = null; this.top = null; }
  log(kind, x) { this.stream.push(kind + ':' + JSON.stringify(x ?? null)); }
  async sceneStart(m) { this.log('scene', [m.id, m.title, m.kind]); return super.sceneStart(m); }
  async sceneEnd(m) { this.log('sceneEnd', m?.id); return super.sceneEnd(m); }
  async line(l) { this.log('line', l); return super.line(l); }
  async art(a) { this.log('art', a); return super.art(a); }
  async card(c) { this.log('card', c); return super.card(c); }
  async effects(l) { this.log('fx', l); return super.effects(l); }
  async check(c) { this.log('check', c); return super.check(c); }
  async notify(t) { this.log('notify', t); return super.notify(t); }
  async choose(m) { const r = await super.choose(m); this.log('choose', [m.prompt, m.options.map((o) => [o.text, !!o.locked, o.odds ?? null]), r]); return r; }
  async qte(spec) { const r = await super.qte(spec); this.log('qte', [spec.id, spec.caption, r]); return r; }
  async hub(m) { const r = await super.hub(m); this.log('hub', [m.actions.map((a) => [a.id, !!a.locked]), r.race ? { ...r, race: r.race.id } : r]); return r; }
  async evening(m) { const r = await super.evening(m); this.log('evening', [m.options.map((o) => [o.id, !!o.locked]), m.invites.length, r]); return r; }
  async recap(m) { this.log('recap', m); return super.recap(m); }
  async raceStart(v) { this.log('raceStart', null); return super.raceStart(v); }
  async raceDecision(v, o) { const r = await super.raceDecision(v, o); this.log('tactic', [o.map((x) => [x.id, !!x.locked]), r]); return r; }
  async racePhase(v, lines) { this.log('racePhase', lines); return super.racePhase(v, lines); }
  async raceResult(res, sum) { this.log('raceResult', res.order.map((r) => [r.id ?? r.name, r.place])); return super.raceResult(res, sum); }
  async review(m) { const r = await super.review(m); this.log('review', [m.kind, m.pass ?? null, r]); return r; }
  async ending(m) { this.log('ending', m.id); return super.ending(m); }
  async checkpoint() {
    await super.checkpoint();
    this.digests.push(this.digest());
  }
  digest() {
    const s = this.g.state;
    const t = s.time;
    if (s.world && s.time.phase !== 'pre' && this.topT !== s.world.t) {
      this.topT = s.world.t;
      this.top = standings(this.g, 'world').slice(0, 20).map((r) => `${r.id}:${r.pts}`);
    }
    const full = {
      at: `${t.phase}|${t.year}|${t.turn}|${t.careerYear}|${t.pre}|${t.step}|${s.absTurn}`,
      io: h(this.stream.join('\n')),
      stats: s.stats, roofs: s.roofs, apt: s.apt, style: s.style, traits: s.traits,
      m: s.m, flags: s.flags, bonds: s.bonds,
      seen: Object.keys(s.seen).sort(),
      queue: s.queue, inj: s.injury,
      races: s.career.races.length, last: s.career.races.at(-1) || null,
      career: { status: s.career.status, hail: s.career.hail, tier: s.career.tier, rank: s.career.rank, peak: s.career.peak },
      top: this.top, rng: s.rng,
      cast: h(s.cast), inbox: s.inbox.length, mail: s.mailSeq, diary: s.diary.length, ending: s.pendingEnding || s.ending || null,
    };
    this.stream = [];
    // Delta: store only fields that changed since the last checkpoint (seen as a list of new ids).
    const d = {};
    for (const [k, v] of Object.entries(full)) {
      const j = JSON.stringify(v);
      if (this.prev[k] !== j) { d[k] = k === 'seen' ? { add: v.filter((x) => !this.prevSeen?.has(x)), n: v.length } : JSON.parse(j); this.prev[k] = j; }
    }
    this.prevSeen = new Set(full.seen);
    return d;
  }
}

// Rebuilds full digests from the stored deltas.
function expand(deltas) {
  const out = []; let cur = {}; let seen = [];
  for (const d of deltas) {
    cur = { ...cur };
    for (const [k, v] of Object.entries(d)) {
      if (k === 'seen') { seen = [...seen, ...v.add]; cur.seen = { n: v.n, h: h([...seen].sort()) }; }
      else cur[k] = v;
    }
    out.push(cur);
  }
  return out;
}

function diffFields(a, b, path = '', out = []) {
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffFields(a[k], b[k], path ? `${path}.${k}` : k, out);
  } else out.push({ path, want: a, got: b });
  return out;
}

async function play(c, content) {
  const realRandom = Math.random;
  Math.random = mulberry(c.seed ^ 0x5eed5);
  try {
    const game = Game.create(content, 'eureka_luft', c.seed);
    const io = new GoldenIO(game, mulberry(c.seed ^ 0xabcdef), c.opts);
    let crash = null;
    try { await runGame(game, io); } catch (e) { crash = String(e.stack || e).split('\n').slice(0, 3).join(' | '); }
    io.digests.push({ final: { ending: game.state.ending, crash, date: game.dateShort() } });
    for (const id of Object.keys(game.state.seen)) COVER.add(id);
    return io.digests;
  } finally { Math.random = realRandom; }
}

const content = buildContent();
const COVER = new Set();
if (UPDATE) mkdirSync(DIR, { recursive: true });
let bad = 0;
const t0 = Date.now();
for (const c of SUITE) {
  if (ONLY && c.name !== ONLY) continue;
  const got = await play(c, content);
  const file = join(DIR, `${c.name}.json.gz`);
  const fin = got.at(-1).final;
  if (UPDATE) {
    writeFileSync(file, gzipSync(JSON.stringify(got)));
    console.log(`recorded ${c.name}: ${got.length - 1} checkpoints · ${fin.ending} at ${fin.date}${fin.crash ? ' · CRASH ' + fin.crash : ''}`);
    continue;
  }
  if (!existsSync(file)) { console.log(`✖ ${c.name}: no recording (run with --update)`); bad++; continue; }
  const want = JSON.parse(gunzipSync(readFileSync(file)).toString());
  const A = expand(want); const B = expand(got);
  let first = -1;
  for (let i = 0; i < Math.max(A.length, B.length); i++) if (JSON.stringify(A[i]) !== JSON.stringify(B[i])) { first = i; break; }
  if (first < 0) { console.log(`✓ ${c.name}: ${got.length - 1} checkpoints · ${fin.ending}`); continue; }
  bad++;
  const diffs = diffFields(A[first] || {}, B[first] || {});
  console.log(`✖ ${c.name}: first difference at checkpoint ${first}/${A.length - 1} (${(A[first] || A.at(-1)).at || 'final'})`);
  for (const d of diffs.slice(0, VERBOSE ? 200 : 8)) console.log(`    ${d.path}: want ${JSON.stringify(d.want)?.slice(0, 160)} · got ${JSON.stringify(d.got)?.slice(0, 160)}`);
  if (!VERBOSE && diffs.length > 8) console.log(`    … ${diffs.length - 8} more (--verbose)`);
  console.log(`    recorded ending ${JSON.stringify(want.at(-1).final)} · now ${JSON.stringify(fin)}`);
}
if (args.includes('--coverage')) {
  const all = Object.keys(content.eventIndex);
  const by = {};
  for (const id of all) { const k = id.split('.').slice(0, 2).join('.'); (by[k] ||= [0, 0])[1]++; if (COVER.has(id)) by[k][0]++; }
  console.log(`coverage: ${all.filter((id) => COVER.has(id)).length}/${all.length} events seen`);
  console.log(Object.entries(by).map(([k, [a, b]]) => `${k} ${a}/${b}`).join(' · '));
}
console.log(`\n${bad ? `✖ ${bad} game(s) differ` : '✓ canon plays the same'} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
if (bad) process.exitCode = 1;
