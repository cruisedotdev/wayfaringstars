// Plays the scenes for Khan with Lüft, with Zange, and with both of them: node tools/khan-love-check.mjs [--read]
//
// Each confrontation has to turn up when it should and only then, and each of its three outcomes has to leave the
// right people together. The same goes for Lüft and Zange as a couple. Then everything in love.js that can come up is
// played in each home, and every ending with one of them, both of them, and the couple. --read prints it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { evalCond } from '../js/engine/conditions.js';
import { eventById } from '../js/engine/events.js';
import { playEvent } from '../js/engine/scenes.js';
import { eveningModel } from '../js/engine/evening.js';
import { BotIO, mulberry } from './bot.mjs';
import love from '../js/content/paths/agnes_khan/love.js';
import { COUPLE } from '../js/content/paths/agnes_khan/mech.js';
import { startWar } from '../js/content/paths/agnes_khan/war_mech.js';

const READ = process.argv.includes('--read');
const content = buildContent();
const SAVE = gunzipSync(Buffer.from(readFileSync(new URL('./saves/khan/11-2004-zange-romance.wfs', import.meta.url), 'utf8').slice(4), 'base64')).toString();

// A game in October 2004, with these two stages. home: 'dorm' (D, with Zange), 'steppe' or 'church'.
function start(luft, zange, home = 'dorm', change = () => {}) {
  const g = new Game(content, JSON.parse(SAVE));
  const s = g.state;
  for (const k of ['oath', 'oathOut', 'oathLost', 'oathAfter', 'luftShutOut', 'k_poly', 'expelled', 'z_church', 'kHome', 'lzFate', 'lzPushed', 'lzBlocked', 'lzTogether', 'lzBroken', 'lzAt']) delete s.flags[k];
  Object.assign(s.flags, { zWithKhan: true, zLearnedNo: true, zStairs: 'told', dormD: home === 'dorm' });
  Object.assign(s.seen, { 'khan.zange.stairs.visit': 1, 'khan.zange.wages': 1 });
  Object.assign(g.bond('luft'), { met: true, bond: 80, rivalry: 40, rstage: luft, romance: luft >= 3, rstageAt: 0 });
  Object.assign(g.bond('zange'), { met: true, bond: 80, rstage: zange, romance: zange >= 3, rstageAt: 0 });
  if (home !== 'dorm') { s.time.phase = 'post'; s.time.year = 2005; s.time.turn = 8; s.flags.kHome = home; }
  s.queue = [];
  change(s, g);
  return g;
}
const printed = new Set();
const can = (g, id, extra = {}) => evalCond(eventById(g, id).when, g.ctx(extra));
const stages = (g) => [g.bond('luft').rstage, g.bond('zange').rstage];

// Plays it, picking option `pick`. roll: what the die says for a check.
async function play(g, ev, { pick = 0, roll, extra = {}, seed = 1 } = {}) {
  const io = new BotIO(g, mulberry(seed));
  const said = [];
  const page = [`── ${ev.id} · ${ev.title}`];
  io.line = async (l) => { said.push(l.text); page.push(l.speaker ? `${l.speaker.short || l.speaker.name}: ${l.text}` : `${l.style === 'dim' ? '~ ' : ''}${l.text}`); };
  io.choose = async ({ options }) => { const i = Math.min(pick, options.length - 1); page.push(`> ${options[i].text}${options[i].odds != null ? ` (${Math.round(options[i].odds * 100)}%)` : ''}`); return i; };
  const next = g.rng.next.bind(g.rng);
  if (roll != null) g.rng.next = () => roll;
  await playEvent(g, io, ev, extra);
  g.rng.next = next;
  const text = page.join('\n  ');
  if (READ && !printed.has(text)) { printed.add(text); console.log(`${text}\n`); }
  assert(said.length, `${ev.id} says nothing`);
  g.said = said;
  for (const t of said) assert(!/undefined|\[object|NaN|—/.test(t), `${ev.id}: ${t}`);
  return g;
}

// ── when they turn up ──
const A = 'khan.poly.zange'; const B = 'khan.poly.luft';
assert(can(start(3, 1), A)); assert(can(start(3, 2), A)); assert(can(start(3, 2, 'steppe'), A));
assert(can(start(1, 3), B)); assert(can(start(2, 4), B)); assert(can(start(2, 3, 'church'), B));
assert(!can(start(3, 0), A)); assert(!can(start(2, 2), A)); assert(!can(start(3, 3), A)); assert(!can(start(2, 2), B)); assert(!can(start(3, 3), B));
assert(!can(start(2, 3, 'steppe'), B), 'Lüft is in Japan');
assert(!can(start(3, 1, 'dorm', (s, g) => { g.bond('zange').bond = 50; }), A), 'they hardly know each other');
assert(!can(start(3, 2, 'dorm', (s) => { s.flags.oath = 'luft'; s.flags.oathOut = true; }), A), 'her leg is broken');
assert(!can(start(2, 3, 'dorm', (s) => { s.flags.oath = 'luft'; }), B), 'she’s the one who’s being pushed');
for (const [l, z, id] of [[3, 2, A], [2, 3, B]]) {
  assert(!can(start(l, z, 'dorm', (s) => { delete s.seen['khan.zange.stairs.visit']; }), id), 'the stairs were hidden');
  for (const how of ['yes', 'no', 'stay']) assert(!can(start(l, z, 'dorm', (s) => { s.flags.k_poly = how; }), id), 'it only happens one time');
}

// ── how they end ──
for (const [l, z, id, homes] of [[3, 2, A, ['dorm', 'steppe', 'church']], [2, 3, B, ['dorm', 'church']]]) for (const home of homes) {
  const ev = (g) => eventById(g, id);
  let g = start(l, z, home); await play(g, ev(g), { pick: 0, roll: 0 });
  assert.deepEqual(stages(g), [3, 3]); assert.equal(g.state.flags.k_poly, 'yes'); assert.equal(g.state.queue.length, 0);
  g = start(l, z, home); await play(g, ev(g), { pick: 0, roll: 0.999 });
  assert.deepEqual(stages(g), l === 3 ? [3, 1] : [1, 3]); assert.equal(g.state.flags.k_poly, 'no'); assert.equal(g.state.queue[0].id, 'khan.poly.sorry'); assert(can(g, 'khan.poly.sorry'));
  g = start(l, z, home); await play(g, ev(g), { pick: 1 });
  assert.deepEqual(stages(g), l === 3 ? [3, 1] : [1, 3]); assert.equal(g.state.flags.k_poly, 'stay'); assert.equal(g.state.queue.length, 0);
}

// ── Lüft and Zange ──
const lz = (flags, ago = 9, home) => start(3, 3, home, (s) => Object.assign(s.flags, flags, { lzAt: s.absTurn - ago }));
const couple = (g) => evalCond(COUPLE, g.ctx());
const [N, T, S, Q, X] = ['notice', 'together', 'stall', 'break', 'after'].map((x) => `khan.lz.${x}`);
const UP = { lzFate: 'together', lzTogether: true };
assert(can(lz({}), N)); assert(!can(lz({}, 1), N), 'a bit after, not at once'); assert(!can(start(3, 2), N)); assert(!can(lz({ lzFate: 'apart' }), N));
{ // the way there starts with the talk
  const g = start(3, 2); await play(g, eventById(g, A), { pick: 0, roll: 0 }); assert.equal(g.state.flags.lzAt, g.state.absTurn); assert(!can(g, N));
}
for (const home of ['dorm', 'steppe', 'church']) {
  const after = async (id, flags, pick, seed) => { const g = lz(flags, 9, home); assert(can(g, id), `${id} in ${home}`); if (seed) g.state.rng = seed * 104729; await play(g, eventById(g, id), { pick, seed }); return g; };
  let g = await after(N, {}, 0); assert.equal(g.state.flags.lzFate, 'together'); assert(!can(g, T)); g.state.flags.lzAt -= 1; assert(can(g, T), 'pushed: the next turn');
  const toss = new Set(); for (let seed = 1; seed <= 20; seed++) { g = await after(N, {}, 1, seed); toss.add(g.state.flags.lzFate); g.state.flags.lzAt -= 1; assert(!can(g, T) && !can(g, S)); }
  assert.deepEqual([...toss].sort(), ['apart', 'together'], 'left alone, it can go either way');
  g = await after(N, {}, 2); assert.equal(g.state.flags.lzFate, 'apart'); assert(g.state.flags.lzBlocked);
  for (const pick of [0, 1]) { g = await after(T, { lzFate: 'together' }, pick); assert(couple(g)); assert(!can(g, S)); }
  for (const lzBlocked of [false, true]) {
    g = await after(S, { lzFate: 'apart', lzBlocked }, 0); assert.equal(g.state.flags.lzFate, 'together'); assert(!g.state.flags.lzBlocked);
    for (const pick of [1, 2]) { g = await after(S, { lzFate: 'apart', lzBlocked }, pick); assert.equal(g.state.flags.lzFate, 'apart'); assert(!couple(g)); }
  }
  for (const pick of [0, 1]) { g = await after(Q, UP, pick); assert(couple(g)); assert.equal(g.state.queue.length, 0); }
  g = await after(Q, UP, 2); assert(!couple(g)); assert.deepEqual(stages(g), [3, 3]); assert.equal(g.state.queue[0].id, X); assert(can(g, X));
  g = await after(X, { ...UP, lzBroken: true }, 0); assert(couple(g), 'she owned up');
  g = await after(X, { ...UP, lzBroken: true }, 1); assert(!couple(g));
}

// ── dates ──
const date = (g) => eveningModel(g).options.find((o) => o.id === 'date');
assert.equal(date(start(2, 2)), undefined);
assert.deepEqual(date(start(3, 1)).partners, ['luft']); assert.deepEqual(date(start(1, 3)).partners, ['zange']); assert.deepEqual(date(start(3, 3)).partners, ['luft', 'zange']);

// ── the rest ──
const seen = new Set([A, B]);
for (const home of ['dorm', 'steppe', 'church']) for (const [l, z] of [[3, 1], [1, 3], [3, 3]]) for (const ev of love.events) {
  if (ev.id === A || ev.id === B) continue;
  const fresh = (way) => start(l, z, home, (s) => { s.flags.k_poly = 'no'; Object.assign(s.flags, way); for (const id of ['khan.love.l.eggs', 'khan.poly.people', 'khan.poly.emee']) s.seen[id] = 1; });
  // How things are between Lüft and Zange.
  const ways = ev.id.startsWith('khan.lz.') ? [{}, { lzFate: 'together' }, { lzFate: 'together', lzPushed: true }, { lzFate: 'apart' }, { lzFate: 'apart', lzBlocked: true }, UP, { ...UP, lzBroken: true }] : ev.id === 'khan.poly.steady' ? [{}, UP] : [{}];
  const extras = ev.pool === 'date' ? ['luft', 'zange'].map((target) => ({ target, date: { id: 'aquarium', name: 'The aquarium' } })) : [{}];
  for (const way of ways) for (const extra of extras.filter((x) => can(fresh(way), ev.id, x))) for (let pick = 0; pick < 3; pick++) for (let seed = 1; seed <= 8; seed++) {
    const g = fresh(way); g.state.rng = seed * 104729;
    seen.add(ev.id); await play(g, ev, { pick, extra, seed, roll: undefined });
    if (ev.id === 'khan.poly.steady') assert.deepEqual(stages(g), [4, 4]);
  }
}
const missed = love.events.filter((e) => !seen.has(e.id)).map((e) => e.id);
assert.deepEqual(missed, [], 'these never come up');
// ── the endings ──
// Wherever one partner changes an ending, both of them have to, and so does the couple.
const ENDS = {
  canon: { oath: 'luft', oathRank: 1 }, vessel: { oath: 'flight', oathRank: 1 }, vanity: {}, godolphin: {}, byerley: {}, offerance: {}, psychosis: {},
  clairvoyance: { cameFor: 'luft' }, 'clairvoyance ': { cameFor: 'zange' }, 'war.won': { judge_luft: 'converted', judge_zange: 'converted' }, 'war.won ': { judge_luft: 'converted', judge_zange: 'exile' }, 'war.won  ': { judge_luft: 'exile', judge_zange: 'converted' },
  'war.martyr': {}, 'war.asan': { judge_luft: 'exile', judge_zange: 'exile' }, 'war.asan ': { judge_luft: 'prison', judge_zange: 'converted' },
};
const SAME = ['war.won ', 'war.won  ', 'war.martyr', 'war.asan ']; // the couple reads the same as both
for (const [name, flags] of Object.entries(ENDS)) for (const home of ['dorm', 'steppe']) {
  const ev = content.paths.agnes_khan.endings.find((e) => e.id === `khan.end.${name.trim()}`);
  const read = async (l, z, more = {}) => { const g = start(l, z, home, (s) => Object.assign(s.flags, flags, more)); await play(g, { ...ev, id: ev.id }); return g.said.join('\n'); };
  const [none, luft, zange, both, two, split] = [await read(0, 0), await read(3, 0), await read(0, 3), await read(3, 3), await read(3, 3, UP), await read(3, 3, { ...UP, lzBroken: true })];
  // (With both of them converted, it's the Judgement that's in it, whoever she's with.)
  if (name !== 'war.won') assert(both !== none && both !== luft && both !== zange, `${name}: both of them reads like one`);
  assert(/Lüft/.test(both) && /Zange|pale jacket/.test(both) || name === 'psychosis', `${name}: one of them’s missing`);
  assert.equal(two === both, SAME.includes(name), `${name}: the couple`);
  assert.equal(split, both, `${name}: they broke up`);
}

// ── the rest of her career ──
// These name whoever she's with, too.
const OTHERS = [['khan.post.f.lover', {}], ['khan.post.whose', {}], ['khan.zange.december', {}], ['khan.war.leave', { war_from: '214' }], ['khan.war.t.mail', { war_from: '214' }],
  ['khan.war.judge.luft', {}], ['khan.war.judge.luft', { judge_zange: 'exile' }], ['khan.war.judge.zange', { judge_luft: 'prison' }]];
for (const [id, flags] of OTHERS) for (const pick of [0, 1]) {
  const read = async (l, z, more = {}) => {
    const g = start(l, z, 'dorm', (s, x) => { Object.assign(s.flags, flags, more); if (id.includes('.war.')) startWar(x.ctx()); });
    await play(g, eventById(g, id), { pick }); return g.said.join('\n');
  };
  const [luft, zange, both, two] = [await read(3, 0), await read(0, 3), await read(3, 3), await read(3, 3, UP)];
  assert(both !== luft && both !== zange, `${id}: both of them reads like one`);
  assert.equal(two === both, id.startsWith('khan.post.'), `${id}: the couple`);
}

console.log(`OK: ${love.events.length} scenes, both confrontations, Lüft and Zange together and apart, and ${Object.keys(ENDS).length} endings`);
