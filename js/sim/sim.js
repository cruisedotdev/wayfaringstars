// Simulate careers with the bot (PLAN §5.6), and fast-forward a game to a date (§5.5 Test). Runs
// anywhere the engine does: Node (tools/disc.mjs), or a Web Worker in the editor (simworker.js).
import { Game } from '../engine/game.js';
import { runGame } from '../engine/flow.js';
import { BotIO, mulberry } from './bot.js';

// One bot career. Returns what the report needs; a crash is caught and placed (event + line).
export async function simOne(world, pathId, seed, { strong = false } = {}) {
  const saved = Math.random;
  Math.random = mulberry(seed * 7919);
  const where = { event: null, line: null };
  let game;
  let io;
  try {
    game = Game.create(world, pathId, seed);
    io = new BotIO(game, mulberry(seed), { noqte: true, strong });
    const { sceneStart, line } = io;
    io.sceneStart = async (m) => { where.event = m.id; where.line = null; return sceneStart.call(io, m); };
    io.line = async (l) => { where.line = l?.text ?? null; return line.call(io, l); };
    await runGame(game, io);
    return summary(game, io, seed, world);
  } catch (e) {
    const out = game ? summary(game, io, seed, world) : { seed };
    out.crash = { msg: String(e?.message || e), stack: String(e?.stack || '').split('\n').slice(0, 6).join('\n'), event: where.event, line: where.line, date: game ? game.dateShort() : '' };
    return out;
  } finally {
    Math.random = saved;
  }
}

function summary(game, io, seed, world) {
  const s = game.state;
  const races = s.career.races || [];
  return {
    seed,
    ending: s.ending || s.pendingEnding || null,
    date: game.dateShort(),
    phase: s.time.phase,
    races: races.length,
    wins: races.filter((r) => r.place === 1).length,
    reviews: io?.stats.reviews || [],
    peak: s.career.peak?.world ?? null,
    maxStress: Math.round(io?.stats.maxStress || 0),
    maxDebt: Math.round(io?.stats.maxDebt || 0),
    money: Math.round(s.m.money || 0),
    seen: Object.keys(s.seen).filter((k) => world.eventIndex[k]?.path === s.pathId),
  };
}

// Many careers, one after another; onGame(result, i) after each (progress).
export async function simulate(world, pathId, { games = 20, seed = 1, onGame } = {}) {
  const results = [];
  for (let i = 0; i < games; i++) {
    const r = await simOne(world, pathId, seed + i);
    results.push(r);
    await onGame?.(r, i);
  }
  return report(world, pathId, results);
}

const median = (xs) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };

export function report(world, pathId, results) {
  const endings = {};
  for (const r of results) if (!r.crash) endings[r.ending || '(none)'] = (endings[r.ending || '(none)'] || 0) + 1;
  const path = world.paths[pathId];
  const own = [...(path.events || []), ...(path.endings || [])].map((e) => e.id);
  const seen = new Set(results.flatMap((r) => r.seen || []));
  const reviews = results.flatMap((r) => r.reviews || []);
  return {
    games: results.length,
    results,
    crashes: results.filter((r) => r.crash),
    endings,
    endingsNever: (path.endings || []).map((e) => e.id).filter((id) => !endings[id]),
    eventsNever: own.filter((id) => !seen.has(id) && !(path.endings || []).some((e) => e.id === id)),
    reviewPass: reviews.length ? reviews.filter(Boolean).length / reviews.length : null,
    peak: median(results.filter((r) => r.peak != null).map((r) => r.peak)),
    maxStress: median(results.map((r) => r.maxStress || 0)),
    money: median(results.map((r) => r.money || 0)),
    maxDebt: median(results.map((r) => r.maxDebt || 0)),
    wins: median(results.map((r) => r.wins || 0)),
    races: median(results.map((r) => r.races || 0)),
  };
}

// Play the bot until the hub of a given date, and return the state there (a save, in effect).
// target: { careerYear, turn } (or { absTurn }); { phase: 'pre' } is the very start.
// Returns { state, reached } — reached false if the career ended first (state is the last one).
export async function fastForward(world, pathId, target, { seed = 1, onTurn } = {}) {
  const saved = Math.random;
  Math.random = mulberry(seed * 7919);
  const game = Game.create(world, pathId, seed);
  const io = new BotIO(game, mulberry(seed), { noqte: true });
  const STOP = {};
  const hub = io.hub.bind(io);
  const goal = target.absTurn ?? null;
  io.hub = async (model) => {
    const t = game.state.time;
    // By career year and turn (target.careerYear, target.turn), or an absolute turn.
    const at = goal != null ? game.state.absTurn >= goal : t.phase !== 'pre' && (t.careerYear > target.careerYear || (t.careerYear === target.careerYear && t.turn >= target.turn));
    if (at) throw STOP;
    await onTurn?.(game);
    return hub(model);
  };
  try {
    if (!(target.phase === 'pre')) await runGame(game, io);
    return { state: JSON.parse(JSON.stringify(game.state)), reached: false };
  } catch (e) {
    if (e !== STOP) throw e;
    return { state: JSON.parse(JSON.stringify(game.state)), reached: true };
  } finally {
    Math.random = saved;
  }
}
