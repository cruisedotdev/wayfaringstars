// The main loop. UI-agnostic: everything visible goes through the `io` adapter, so the same flow
// drives the browser and the headless simulator (tools/sim.mjs).
//
// io contract (all async):
//   sceneStart(meta) sceneEnd(meta) line(l) art(a) card(c) effects(lines) check(c) choose({prompt, options}) → index
//   notify(text)  checkpoint()  hub(model) → selection
//   raceStart(view, paddock)  raceDecision(view, options) → tacticId  racePhase(view, lines)  raceResult(result, summary)
//   review(model)  ending(model)
import { playEvent } from './scenes.js';
import { turnStartEvents, triggered, eventById, fromPool } from './events.js';
import { hubModel, performAction, placeBet, settleBet } from './actions.js';
import { RaceSim } from './racesim.js';
import { fieldFor, runnerFromNpc, simulateWorldTurn } from './world.js';
import { applyRaceResult, programReview, rollYear, inheritanceSources, inheritanceEffects, updateRanks, resolveEnding, careerSummary } from './progression.js';
import { applyEffects } from './effects.js';
import { evalCond } from './conditions.js';
import { eligibility, travelCost } from './races.js';
import { ordinal } from './util.js';

export async function runGame(game, io) {
  const s = game.state;
  let guard = 0;
  while (!s.pendingEnding && s.time.phase !== 'ended' && guard++ < 5000) {
    if (s.time.phase === 'pre') await prologueTurn(game, io);
    else await careerTurn(game, io);
  }
  await finish(game, io);
}

async function prologueTurn(game, io) {
  const s = game.state;
  const ids = game.path.prologue;
  await io.checkpoint();
  const ev = eventById(game, ids[s.time.pre]);
  await playEvent(game, io, ev, { prologue: s.time.pre + 1, prologueTotal: ids.length });
  s.time.pre += 1;
  if (s.time.pre >= ids.length) {
    s.time.phase = 'program';
    s.time.step = 'start';
    s.career.status = 'program';
  }
}

async function careerTurn(game, io) {
  const s = game.state;
  if (s.time.step === 'start') {
    await beginTurn(game, io);
    if (s.pendingEnding) return;
    s.time.step = 'hub';
  }
  // Hub loop: free actions (bets) keep you here; anything else spends the turn.
  for (;;) {
    await io.checkpoint();
    const sel = await io.hub(hubModel(game));
    if (sel.action === 'bet') {
      const lines = placeBet(game, sel.raceId, sel.runnerId, sel.stake);
      await io.notify(lines.map((l) => l.text).join(' · '));
      continue;
    }
    s.time.step = 'acting';
    await performAction(game, io, sel, (race) => runRace(game, io, race));
    break;
  }
  if (s.flags.retiredEarly) { s.pendingEnding = resolveEnding(game); return; }
  if (s.pendingEnding) return;
  await endTurn(game, io);
}

async function beginTurn(game, io) {
  const s = game.state;
  const cfg = game.content.config;
  // Monthly stipend.
  if (s.time.turn % 2 === 0) {
    const st = cfg.stipend[s.time.phase === 'program' ? 'program' : (s.career.hail || 'solo')] || 0;
    if (st) game.addMeter('money', st);
  }
  game.addMeter('energy', 5);
  game.addMeter('stress', -2);
  // Inheritance moments: each program year's first turn, and the first post-stage turn after hailing.
  if (s.time.turn === 0 && s.time.phase === 'program') await inheritance(game, io);
  if (s.time.phase === 'post' && s.career.hail && !s.flags._hailInherited) { s.flags._hailInherited = true; await inheritance(game, io); }
  if (game.path.hooks?.turnStart) {
    const lines = applyEffects(game.path.hooks.turnStart(game), game.ctx());
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
  }
  for (const ev of turnStartEvents(game)) {
    await playEvent(game, io, ev);
    if (s.pendingEnding) return;
  }
  // Cravings.
  for (const vice of ['alcohol', 'gambling']) {
    const v = s.m[vice] || 0;
    if (v < 25) continue;
    const p = v / 220 + s.m.stress / 450;
    if (game.rng.next() < p) {
      const ev = fromPool(game, `craving:${vice}`);
      if (ev) { await playEvent(game, io, ev); if (s.pendingEnding) return; }
    }
  }
}

async function inheritance(game, io) {
  const sources = inheritanceSources(game);
  if (!sources.length) return;
  const { eff, rows } = inheritanceEffects(game, sources);
  if (!rows.length) return;
  const custom = triggered(game, 'inheritance', { rows }, 1)[0];
  if (custom) await playEvent(game, io, custom, { rows });
  await io.sceneStart({ id: 'sys.inheritance', title: 'INHERITANCE', sub: rows.map((r) => r.ancestor.name).join(' · '), card: true, kind: 'system' });
  for (const r of rows) {
    await io.line({ text: `${r.ancestor.name}: ${r.ancestor.note}`, style: 'narr' });
    if (r.strength < 1) await io.line({ text: `The bond is ${r.strength < 0.4 ? 'faint' : r.strength < 0.8 ? 'strained' : 'strong'} (${Math.round(r.strength * 100)}%).`, style: 'dim' });
  }
  await io.effects(applyEffects(eff, game.ctx()));
  await io.sceneEnd({});
}

export async function runRace(game, io, race) {
  const s = game.state;
  const el = eligibility(game, race);
  if (!el.ok) { await io.notify(`Can't enter: ${el.reason}`); return; }
  const cost = travelCost(game, race);
  if (cost) game.addMeter('money', -cost);
  const size = { G1: 16, G2: 14, G3: 14 }[race.grade] || (race.kind === 'debut' ? 10 : 12);
  const ids = fieldFor(game, race).slice(0, size - 1);
  const field = ids.map((id) => runnerFromNpc(game, s.world.npcs[id]));
  const me = {
    id: 'player', name: s.name, isPlayer: true, house: s.house, cast: false,
    stats: { ...s.stats }, apt: s.apt, style: s.style, traits: s.traits.slice(), color: game.speaker(s.speaker)?.color,
  };
  const rng = game.rng;
  field.splice(rng.int(0, field.length), 0, me);
  const extra = { race, fieldIds: ids };
  for (const ev of triggered(game, 'race_before', extra, 1)) await playEvent(game, io, ev, extra);
  if (s.pendingEnding) return;
  const sim = new RaceSim(game, race, field, `race-${s.seed}-${s.absTurn}-${race.id}`);
  await io.raceStart(sim.view(), sim.paddock());
  const tactics = [];
  while (!sim.done) {
    const choice = await io.raceDecision(sim.view(), sim.options());
    tactics.push(choice);
    const lines = sim.step(choice);
    await io.racePhase(sim.view(), lines);
  }
  const result = sim.result();
  const summary = applyRaceResult(game, race, result, tactics);
  s.lastPlayerRun = race.generated ? null : { raceId: race.id, result: result.order.map((r) => ({ id: r.isPlayer ? 'player' : r.id, name: r.name, place: r.place, gapM: r.behindM })) };
  await io.raceResult(result, summary);
  const after = { race, lastRace: summary.rec };
  for (const ev of triggered(game, 'race_after', after, 1)) await playEvent(game, io, ev, after);
}

async function endTurn(game, io) {
  const s = game.state;
  // Injury recovery.
  if (s.injury) {
    s.injury.turns -= 1;
    if (s.injury.turns <= 0) { game.notice(`Recovered from ${s.injury.name}.`); s.injury = null; }
  }
  // The world races.
  const pr = s.lastPlayerRun ? { race: game.content.calendar.byId[s.lastPlayerRun.raceId], result: s.lastPlayerRun.result } : null;
  s.lastPlayerRun = null;
  const news = simulateWorldTurn(game, pr);
  for (const n of news) if (n.cast || n.winnerId === 'player') game.log(`${n.race}: ${n.winner} wins.`);
  const bet = settleBet(game);
  if (bet && !bet.refunded) {
    await io.notify(bet.won ? `BET: ${bet.runnerName} wins the ${bet.raceName}! +¥${bet.payout.toLocaleString()}` : `BET: ${bet.runnerName} finished ${bet.place > 90 ? 'nowhere' : ordinal(bet.place)}. You lose ¥${bet.stake.toLocaleString()}.`);
    const ev = fromPool(game, bet.won ? 'bet:won' : 'bet:lost', { bet });
    if (ev) await playEvent(game, io, ev, { bet });
  }
  const climbs = updateRanks(game);
  for (const c of climbs) {
    const ev = triggered(game, c.summit ? 'summit' : 'tier', { climb: c }, 1)[0];
    if (ev) await playEvent(game, io, ev, { climb: c });
  }
  if (game.path.hooks?.turnEnd) applyEffects(game.path.hooks.turnEnd(game), game.ctx());
  if (s.pendingEnding) return;
  if (s.time.turn === game.content.config.turnsPerYear - 1) {
    await yearEnd(game, io);
    if (s.pendingEnding) return;
  } else {
    s.time.turn += 1;
  }
  s.absTurn += 1;
  s.time.step = 'start';
  await io.checkpoint();
}

async function yearEnd(game, io) {
  const s = game.state;
  const cfg = game.content.config;
  for (const ev of triggered(game, 'year_end', {}, 2)) { await playEvent(game, io, ev); if (s.pendingEnding) return; }
  if (s.time.phase === 'program') {
    const rev = programReview(game);
    s.career.reviews.push({ year: rev.year, pass: rev.pass, items: rev.items });
    await io.review({ ...rev, kind: 'program' });
    if (!rev.pass) {
      s.career.status = 'solo';
      s.time.phase = 'post';
      s.flags.expelled = true;
      const ev = triggered(game, 'expelled', {}, 1)[0];
      if (ev) await playEvent(game, io, ev);
    } else if (rev.year >= cfg.programYears) {
      s.career.status = 'graduate';
      const ev = triggered(game, 'graduation', {}, 1)[0];
      if (ev) await playEvent(game, io, ev);
      if (!s.career.hail) await hailChoice(game, io);
      s.time.phase = 'post';
    } else {
      s.time.programYear += 1;
    }
  } else if (s.time.phase === 'post') {
    const forced = s.age + 1 >= cfg.aging.forcedRetireAge;
    const idx = forced ? 1 : await io.review({ kind: 'post', year: s.time.careerYear, summary: careerSummary(game), forced });
    if (idx === 1) {
      const ev = triggered(game, 'retire', {}, 1)[0];
      if (ev) await playEvent(game, io, ev);
      s.pendingEnding = resolveEnding(game);
      return;
    }
  }
  const lines = rollYear(game);
  if (lines.length) await io.notify(`NEW YEAR ${s.time.year}: ${lines.map((l) => l.text).join(' · ')}`);
}

async function hailChoice(game, io) {
  const s = game.state;
  const ctx = game.ctx();
  const house = game.content.houses[s.house];
  const base = [
    { id: 'house', text: `Hail ${house?.name || 'your old bloodline'} and run under your family’s name again.`, hint: 'House inheritance · stipend · European support' },
    { id: 'tracen', text: 'Hail Tracen and make the academy your bloodline.', hint: 'Eclipse’s inheritance · best training · travel covered' },
  ];
  const extra = (game.path.hailOptions || []).filter((o) => !o.if || evalCond(o.if, ctx));
  const opts = [...base.filter((b) => !(game.path.hailOptions || []).some((o) => o.replaces === b.id && (!o.if || evalCond(o.if, ctx)))), ...extra];
  await io.sceneStart({ id: 'sys.hail', title: 'THE HAILING', sub: 'Graduation · WS Program', card: true, kind: 'system' });
  await io.line({ text: 'The three years are over. Now you choose whose name you run under.', style: 'narr' });
  const idx = await io.choose({ prompt: 'Whom do you hail?', options: opts.map((o) => ({ text: o.text, hint: o.hint, locked: o.req ? !evalCond(o.req, ctx) : false })) });
  const pick = opts[idx];
  s.career.hail = pick.hail || pick.id;
  if (pick.do) await io.effects(applyEffects(pick.do, ctx));
  if (pick.then) await playEvent(game, io, eventById(game, pick.then));
  await io.sceneEnd({});
}

async function finish(game, io) {
  const s = game.state;
  const id = s.pendingEnding || resolveEnding(game);
  s.ending = id;
  s.time.phase = 'ended';
  const ev = game.content.eventIndex[id] || game.content.eventIndex['generic.end'];
  const ending = (game.path.endings || []).find((e) => e.id === id) || game.content.eventIndex['generic.end'];
  await playEvent(game, io, { ...ev, isEnding: true }, { isEnding: true });
  await io.checkpoint();
  await io.ending({ id, title: ending.title, tier: ending.tier, summary: careerSummary(game), total: (game.path.endings || []).length });
}
