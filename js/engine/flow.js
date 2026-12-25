// The main loop. UI-agnostic: everything visible goes through the `io` adapter, so the same flow
// drives the browser and the headless simulator (tools/sim.mjs).
//
// io contract (all async):
//   sceneStart(meta) sceneEnd(meta) line(l) card(c) effects(lines) check(c) choose({prompt, options}) → index
//   notify(text)  checkpoint()  hub(model) → selection  evening(model) → selection  recap(model)
//   raceStart(view, paddock)  raceDecision(view, options) → tacticId  racePhase(view, lines, {part})  raceResult(result, summary)
//   qte(spec) → { t } (ms into the wave) | { level } | { timeout: true }   (see engine/qte.js)
//   review(model)  ending(model)
//
// A career turn: turn start (money, morning, withdrawal, dread, the cast's own turns, events,
// cravings) → hub (free actions, then one day action) → evening → turn end (world, bets, vices,
// debt, diary, month-end recap, year end).
import { setupComponents, runComponents } from './components.js';
import { traitFactor } from './traitparts.js';
import { playEvent, fmt } from './scenes.js';
import { turnStartEvents, triggered, eventById, fromPool } from './events.js';
import { hubModel, performAction, placeBet, settleBet, freeAction } from './actions.js';
import { RaceSim } from './racesim.js';
import { fieldFor, runnerFromNpc, simulateWorldTurn } from './world.js';
import { applyRaceResult, programReview, judgeDueGoals, goalWarnings, rollYear, inheritanceSources, inheritanceEffects, updateRanks, resolveEnding, careerSummary } from './progression.js';
import { applyEffects } from './effects.js';
import { evalCond, checkChance, stressTierOf } from './conditions.js';
import { eligibility, travelCost } from './races.js';
import { ordinal, fmtMoney } from './util.js';
import { rollMorning, lingerTick, checkMilestones, drainCards, recapStart, recapModel, recapNote, writeDiary } from './life.js';
import { withdrawalTick, viceTurnEnd, hijackChance, hijack, raceDayDrink } from './vice.js';
import { monthlyMoney, sweepDebt } from './economy.js';
import { dreadTick, scratchCheck, entryFor, needsEntry } from './entries.js';
import { simulateCast, castRaceResults } from './castsim.js';
import { romanceTick } from './romance.js';
import { eveningModel, performEvening } from './evening.js';
import { unreadMail } from './inbox.js';
import { qteDue, qteShort, qteConfig, noiseQte } from './qte.js';
import { heartAmbient, heartRace } from './heart.js';
import { chessRead } from './chess.js';
import { reaction } from './blocks.js';
import { fireRules, watchRules } from './rules.js';

export async function runGame(game, io) {
  const s = game.state;
  // A disc's advanced components: compiled once per load, then their 'init' (engine/components.js).
  if (setupComponents(game)) await runComponents(game, io, 'init');
  let guard = 0;
  while (!s.pendingEnding && s.time.phase !== 'ended' && guard++ < 5000) {
    if (s.time.phase === 'pre') await prologueTurn(game, io);
    else await careerTurn(game, io);
  }
  await finish(game, io);
}

async function prologueTurn(game, io) {
  const s = game.state;
  const ids = game.path.prologue || [];
  await io.checkpoint();
  if (s.time.pre < ids.length) {
    const ev = eventById(game, ids[s.time.pre]);
    await playEvent(game, io, ev, { prologue: s.time.pre + 1, prologueTotal: ids.length });
    s.time.pre += 1;
  }
  if (s.time.pre >= ids.length) {
    s.time.phase = 'program';
    s.time.step = 'start';
    s.career.status = 'program';
    careerStartLevels(game);
  }
}

// path.careerStart.level: { meter: level } puts a vice meter inside that level's band when the
// Program starts, whatever the prologue did. Levels count from 0 (stats.js: with five levels,
// level 2 is 40–59). The prologue's value still decides where in the band she lands, so the
// prologue choices keep some weight. Set directly, not through effects: it isn't a drink.
function careerStartLevels(game) {
  const want = game.path.careerStart?.level;
  if (!want) return;
  const s = game.state;
  for (const [k, lv] of Object.entries(want)) {
    const def = game.meterDef(k);
    if (!def?.levels) continue;
    const width = (def.max - def.min) / def.levels.length;
    const lo = def.min + lv * width;
    const hi = Math.min(def.max, lo + width - 1);
    const v = s.m[k] ?? 0;
    s.m[k] = Math.round(lo + (hi - lo) * Math.max(0, Math.min(1, (v - def.min) / (def.max - def.min))));
  }
}

async function careerTurn(game, io) {
  const s = game.state;
  // path.turnMode(game) → null, or a function (game, io, tools) that plays this whole turn its own way
  // (Agnes Khan: the Holy War and the horror have their own hub). Canon careers without one never ask.
  const mode = game.path.turnMode?.(game);
  if (mode) { await mode(game, io, { endTurn, skipTurn, drainCards, beginTurn }); return; }
  if (s.time.step === 'start') {
    await beginTurn(game, io);
    if (s.pendingEnding) return;
    // Goals coming due (3 turns out, then 1): a toast now, and a line in THIS MORNING all turn.
    s.goalWarns = goalWarnings(game);
    for (const w of s.goalWarns) game.notice(w, 'big');
    s.time.step = 'hub';
  }
  if (s.time.step !== 'evening' && s.time.step !== 'night') {
    // A scene can take the day away (`lose: 'day'`, e.g. depression keeping her in bed).
    if (s.lostDay === s.absTurn) {
      s.restStreak = 0;
      await io.notify('You lost the day.');
    } else
    // Hub loop: free actions (bets, entries, shop, money) keep you here; anything else spends the day.
    for (;;) {
      await io.checkpoint();
      const sel = await io.hub(hubModel(game));
      if (sel.action === 'bet') {
        const lines = placeBet(game, sel.raceId, sel.runnerId, sel.stake);
        await io.notify(lines.map((l) => l.text).join(' · '));
        continue;
      }
      if (sel.action === 'free') {
        const t = freeAction(game, sel);
        if (t) await io.notify(t);
        continue;
      }
      s.time.step = 'acting';
      s.restStreak = sel.action === 'rest' ? (s.restStreak || 0) + 1 : 0;
      const p = hijackChance(game, sel);
      const took = p > 0 && game.rng.next() < p ? await hijack(game, io, sel, applyEffects) : false;
      if (!took) await performAction(game, io, sel, (race, opts) => runRace(game, io, race, opts));
      // The action moment (rules on `action:<id>`, e.g. modular traits). Canon has none.
      if (!took && !s.pendingEnding) await fireRules(game, io, `action:${sel.action}`, {}, { action: sel.action, stat: sel.stat || null });
      // path.hooks.afterAction(game, sel) → effects, shown as a note (König: the houses watch who she spends her days with).
      if (!took && !s.pendingEnding && game.path.hooks?.afterAction) {
        const lines = applyEffects(game.path.hooks.afterAction(game, sel) || {}, game.ctx());
        if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
      }
      // path.extraAction(game) → true: the day isn't over yet, one more action (once a turn; never
      // after a race or a rest). König: Sleepless. Canon has none.
      if (!took && !s.pendingEnding && sel.action !== 'race' && sel.action !== 'rest' && s.extraAt !== s.absTurn && game.path.extraAction?.(game)) {
        s.extraAt = s.absTurn;
        await io.notify(game.path.extraActionText || 'The day isn’t over yet.');
        continue;
      }
      break;
    }
    if (s.flags.retiredEarly) { s.pendingEnding = resolveEnding(game); return; }
    if (s.pendingEnding) return;
    checkMilestones(game);
    await drainCards(game, io);
    s.time.step = 'evening';
    await io.checkpoint();
  }
  // The evening.
  if (io.evening && s.time.step !== 'night') {
    const sel = await io.evening(eveningModel(game));
    await performEvening(game, io, sel);
    if (s.pendingEnding) return;
    checkMilestones(game);
    await drainCards(game, io);
    // path.night(game, evening) → the event for tonight's dream, or null (Agnes Khan). Its own step, so a
    // reload in the night comes back to the night.
    if (game.path.night) { s.evening = { action: sel.action, id: sel.target || sel.where || sel.option || null }; s.time.step = 'night'; await io.checkpoint(); }
  }
  if (game.path.night) {
    const ev = game.path.night(game, s.evening || null);
    if (ev) await playEvent(game, io, ev);
    if (s.pendingEnding) return;
    await drainCards(game, io);
  }
  // Quicktime pacing: a two-month window ending this turn with none yet gets an everyday noise.
  if (qteShort(game)) {
    const ev = fromPool(game, 'noise:ambient');
    if (ev) { await playEvent(game, io, ev); if (s.pendingEnding) return; }
  }
  await endTurn(game, io);
}

async function beginTurn(game, io) {
  const s = game.state;
  const notes = [];
  s.vice.drankToday = false;
  // Monthly: stipend, rent and interest; a fresh page for the month-end recap.
  if (s.time.turn % 2 === 0) {
    const money = monthlyMoney(game);
    if (money) notes.push(money);
    // A clean month (no standing lost in it) earns a little back, up to a modest cap.
    const SC = game.content.config.standing;
    if (SC?.cleanMonth && s.time.phase !== 'pre' && s.absTurn - (s.flags._standingHitAt ?? -99) > 2 && s.m.standing < SC.cleanMonthCap) {
      game.addMeter('standing', SC.cleanMonth);
      notes.push(`A clean month: standing +${SC.cleanMonth}.`);
    }
    recapStart(game);
  }
  game.addMeter('energy', 5);
  const wd = withdrawalTick(game);
  if (wd) notes.push(`${wd.label}: stress +${wd.stress}${wd.cap < 100 ? `, energy capped at ${wd.cap}` : ''}.`);
  rollMorning(game);
  const lg = lingerTick(game);
  if (lg) notes.push(`${lg.labels.join(' · ')}: stress +${lg.total}.`);
  for (const d of dreadTick(game)) notes.push(d.away === 0 ? `Race day: the ${d.name}. Stress +${d.stress}.` : `The ${d.name} is ${d.away === 1 ? 'next turn' : `${d.away} turns away`}. Stress +${d.stress}.`);
  romanceTick(game);
  const stretch = stretchTick(game);
  if (stretch) notes.push(stretch);
  const cast = simulateCast(game);
  if (s.invites.length) notes.push(`Tonight: ${s.invites.map((iv) => game.name(iv.from)).join(' and ')} asked for you.`);
  if (cast.mails) notes.push(`✉ ${unreadMail(s)} unread mail.`);
  s.turnNotes = notes;
  // Inheritance moments: each program year's first turn, and the first post-stage turn after hailing.
  if (s.time.turn === 0 && s.time.phase === 'program') await inheritance(game, io);
  if (s.time.phase === 'post' && s.career.hail && !s.flags._hailInherited) { s.flags._hailInherited = true; await inheritance(game, io); }
  if (game.path.hooks?.turnStart) {
    const lines = applyEffects(game.path.hooks.turnStart(game), game.ctx());
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
  }
  await fireRules(game, io, 'turnStart');
  await watchRules(game, io);
  if (s.pendingEnding) return;
  // The heartbeat (path.heart): the meter crossed a line, or it's high (engine/heart.js).
  await heartAmbient(game, io);
  if (s.pendingEnding) return;
  // A letter back from home, a couple of turns after sending money.
  if (s.flags.homeReplyAt && s.flags.homeReplyAt <= s.absTurn) {
    s.flags.homeReplyAt = 0;
    const ev = fromPool(game, 'home:letter');
    if (ev) { await playEvent(game, io, ev); if (s.pendingEnding) return; }
  }
  // A bad stretch that started this turn gets its scene.
  if (s.stretch && s.stretch.from === s.absTurn) {
    const ev = fromPool(game, 'stretch:start');
    if (ev) { await playEvent(game, io, ev); if (s.pendingEnding) return; }
  }
  for (const ev of turnStartEvents(game)) {
    await playEvent(game, io, ev);
    if (s.pendingEnding) return;
  }
  // Canon cameos: a small chance each turn of one item from pool 'canon', so a run sees some of
  // them and never all (config.canon.chance; the items themselves are once-only).
  const canon = game.content.config.canon;
  if (canon && s.time.phase !== 'pre' && game.rng.next() < canon.chance) {
    const ev = fromPool(game, 'canon');
    if (ev) { await playEvent(game, io, ev); if (s.pendingEnding) return; }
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
  checkMilestones(game);
  await drainCards(game, io);
}

// Bad stretches: a few turns where everything weighs more. Starts at random (after the
// prologue), costs stress every turn it lasts, and blunts relief (game.scaleGain).
function stretchTick(game) {
  const s = game.state;
  const base = game.content.config.stress?.stretch;
  if (!base || s.time.phase === 'pre') return null;
  // The debut year is already hard enough with Depressed: stretches come less often and lighter.
  const S = s.time.phase === 'program' && s.time.careerYear === 1 ? { ...base, ...(base.firstYear || {}) } : base;
  if (game.inStretch()) {
    game.addMeter('stress', S.perTurn);
    return `A bad stretch: stress +${game.scaleGain('stress', S.perTurn)}.`;
  }
  const last = s.stretch?.until ?? -99;
  if (s.absTurn - last < S.gap || game.rng.next() >= S.chance) return null;
  const n = game.rng.int(S.turns[0], S.turns[1]);
  s.stretch = { from: s.absTurn, until: s.absTurn + n - 1, n: (s.stretch?.n || 0) + 1 };
  s.flags.stretchStart = s.absTurn;
  game.addMeter('stress', S.perTurn);
  return `A bad stretch starts. Stress +${game.scaleGain('stress', S.perTurn)}, and nothing helps.`;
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

// Stats the player actually brings to the gate today: hangover, a drink, shoes, a prayer.
function raceDayStats(game, race = null) {
  const s = game.state;
  const st = { ...s.stats };
  let noise = 1;
  const labels = [];
  const mult = (k, v) => { st[k] = Math.round(st[k] * v); };
  const mr = s.morning?.mods?.race;
  if (mr?.stats) for (const k of Object.keys(st)) mult(k, mr.stats);
  if (mr?.noise) noise *= mr.noise;
  if (s.raceDrink) { for (const k of ['speed', 'intelligence', 'strength']) mult(k, 0.95); noise *= 0.4; labels.push('a drink'); }
  if (s.owned?.shoes) { mult('speed', 1.025); mult('strength', 1.015); }
  if (s.owned?.earplugs) noise *= 0.88;
  if (game.content.traitParts) for (const k of Object.keys(st)) { const f = traitFactor(game, 'raceStat', k); if (f !== 1) mult(k, f); }
  // path.raceDayMods(game, race) → { stats: { k: × }, noise, labels } (König: what the houses give her).
  const pm = game.path.raceDayMods?.(game, race);
  if (pm) {
    for (const [k, v] of Object.entries(pm.stats || {})) mult(k, v);
    if (pm.noise) noise *= pm.noise;
    labels.push(...(pm.labels || []));
  }
  if (s.raceMods) {
    for (const [k, v] of Object.entries(s.raceMods.stats || {})) mult(k, v);
    noise *= s.raceMods.noise ?? 1;
    labels.push(...(s.raceMods.labels || []));
  }
  return { stats: st, noise, labels };
}

export async function runRace(game, io, race, opts = {}) {
  const s = game.state;
  const el = eligibility(game, race, { late: !!opts.late });
  if (!el.ok) { await io.notify(`Can’t enter: ${el.reason}`); return; }
  // At the gate, her heart (path.heart.raceBefore; engine/heart.js).
  await heartRace(game, io, race);
  // At breaking point, she might not make it into the gate at all.
  if (stressTierOf(game) === 'breaking') {
    const odds = checkChance(s.stats.willpower, 420, 70);
    const ok = game.rng.next() < odds;
    await io.sceneStart({ id: 'sys.refuse', title: 'THE GATE', sub: race.name, card: false, kind: 'system' });
    await io.line({ text: 'A gate attendant is holding your gate open. There’s a line of girls staring at you.', style: 'narr' });
    await io.check({ label: 'Willpower', chance: odds, success: ok });
    if (!ok) {
      await io.line({ text: 'Your legs won’t take you in. You just stand there, shaking, until two attendants walk you off the track.', style: 'narr' });
      await io.effects(applyEffects({ m: { standing: -3, stress: 5, ...reaction(game, 'gateRefusal') } }, game.ctx()));
      await io.sceneEnd({});
      game.log(`Wouldn’t go into the gate for the ${race.name}.`);
      s.ranRaceId = race.id; // already paid for it in standing; no second penalty as a scratch
      return;
    }
    await io.line({ text: 'You go in. You don’t know how.', style: 'narr' });
    await io.sceneEnd({});
  }
  if (el.fee) { game.addMeter('money', -el.fee); game.log(`Supplementary entry for the ${race.name}: ${fmtMoney(el.fee)}.`); }
  const cost = travelCost(game, race);
  if (cost) game.addMeter('money', -cost);
  s.ranRaceId = race.id;
  await fireRules(game, io, 'raceBefore', { race }, { raceId: race.id, grade: race.grade });
  const size = { G1: 16, G2: 14, G3: 14 }[race.grade] || (race.kind === 'debut' ? 10 : 12);
  const ids = fieldFor(game, race).slice(0, size - 1);
  // A path can break into this race (path.raceInterrupt → { event, at, runner }): `runner` joins the
  // field whatever the race, and at segment `at` the event plays and the player is out (DNF).
  const intr = game.path.raceInterrupt?.(game, race) || null;
  if (intr?.runner && s.world.npcs[intr.runner] && !ids.includes(intr.runner)) {
    if (ids.length >= size - 1) ids.pop();
    ids.splice(game.rng.int(0, ids.length), 0, intr.runner);
  }
  const field = ids.map((id) => runnerFromNpc(game, s.world.npcs[id]));
  // The planted runner shouldn't stand out in the paddock: she runs on the field's median stats.
  const plant = intr?.runner && field.find((r) => r.id === intr.runner);
  if (plant) {
    plant.cast = false;
    plant.color = null;
    const others = field.filter((r) => r !== plant);
    for (const k of Object.keys(plant.stats)) {
      const v = others.map((r) => r.stats[k]).sort((x, y) => x - y);
      if (v.length) plant.stats[k] = v[Math.floor(v.length / 2)];
    }
  }
  const extra = { race, fieldIds: ids };
  for (const ev of triggered(game, 'race_before', extra, 1)) await playEvent(game, io, ev, extra);
  if (s.pendingEnding) return;
  // path.fieldMods(game, race, field): last changes to the others before the gate (Agnes Khan: her rival
  // runs harder with her behind her).
  game.path.fieldMods?.(game, race, field);
  await raceDayDrink(game, io, race, applyEffects);
  const day = raceDayStats(game, race);
  const me = {
    id: 'player', name: s.name, isPlayer: true, house: s.house, cast: false,
    stats: day.stats, baseStats: { ...s.stats }, noiseMult: day.noise, raceLabels: day.labels,
    apt: s.apt, style: s.style, traits: s.traits.slice(), color: game.speaker(s.speaker)?.color,
  };
  const rng = game.rng;
  field.splice(rng.int(0, field.length), 0, me);
  const sim = new RaceSim(game, race, field, `race-${s.seed}-${s.absTurn}-${race.id}`);
  // The chess read (path.chess; engine/chess.js): a puzzle before the paddock. Canon has none.
  await chessRead(game, io, race, sim);
  await io.raceStart(sim.view(), sim.paddock());
  const tactics = [];
  let qtes = 0;
  let dnf = false;
  let intrLive = intr;
  while (!sim.done) {
    if (intrLive && sim.seg >= (intr.at ?? 3)) {
      // Broken off mid-race: the scene plays, and the rest of the race runs without her. A scene can
      // let her race on instead (flag `_raceGoesOn`), or end the game (an ending).
      await io.raceAbort?.();
      await playEvent(game, io, eventById(game, intr.event), extra);
      if (s.pendingEnding) return;
      if (s.flags._raceGoesOn) {
        delete s.flags._raceGoesOn;
        intrLive = null;
        await io.raceResume?.(sim.view());
        continue;
      }
      dnf = true;
      while (!sim.done) { const o = sim.options().find((x) => !x.locked); sim.stepStart(o.id); sim.stepFinish(); }
      break;
    }
    const choice = await io.raceDecision(sim.view(), sim.options());
    tactics.push(choice);
    const head = sim.stepStart(choice);
    // The first noise hit of a graded race can be a quicktime event (if the two-month window has
    // room); its result sizes the hit. Every other hit resolves on its own.
    if (sim.pendingNoise && qtes < 1 && (race.noise ?? 1) >= qteConfig(game).raceMinNoise && qteDue(game)) {
      qtes += 1;
      await io.racePhase(sim.view(), head, { part: 'head' });
      const tier = await noiseQte(game, io, sim.pendingNoise.caption, { where: 'race' });
      const rest = sim.stepFinish(tier ? qteConfig(game).race[tier] : 1, !!tier);
      await io.racePhase(sim.view(), rest, { part: 'rest' });
    } else {
      const lines = head.concat(sim.stepFinish());
      await io.racePhase(sim.view(), lines);
    }
  }
  let result = sim.result();
  if (dnf) {
    // Did not finish: last, whatever the sim says.
    // Did not finish: last, whatever the sim says. The planted runner is disqualified, just ahead of her.
    const me = result.order.find((r) => r.isPlayer);
    const dq = result.order.find((r) => r.id === intr.runner);
    const rest = result.order.filter((r) => !r.isPlayer && r !== dq);
    const tail = rest.at(-1)?.behindM ?? 0;
    const order = [...rest, ...(dq ? [{ ...dq, behindM: tail + 50, marginM: 50, dq: true }] : []), { ...me, behindM: tail + 60, marginM: 60, dnf: true }].map((r, i) => ({ ...r, place: i + 1 }));
    result = { ...result, order, dnf: true };
  }
  // Test mode (editor): the next race result forced to a place. Never set outside a test.
  if (game.testForce?.place && !dnf) {
    const want = Math.max(1, Math.min(result.order.length, game.testForce.place));
    game.testForce = null;
    const me = result.order.find((r) => r.isPlayer);
    const rest = result.order.filter((r) => !r.isPlayer);
    rest.splice(want - 1, 0, me);
    result = { ...result, order: rest.map((r, i) => ({ ...r, place: i + 1, behindM: i === 0 ? 0 : (r.behindM || i * 0.5) })) };
  }
  const summary = applyRaceResult(game, race, result, tactics);
  if (dnf) summary.rec.dnf = true;
  s.lastPlayerRun = race.generated ? null : { raceId: race.id, result: result.order.map((r) => ({ id: r.isPlayer ? 'player' : r.id, name: r.name, place: r.place, gapM: r.behindM })) };
  s.raceDrink = false;
  s.raceMods = null;
  // Entry fulfilled.
  s.career.entries = s.career.entries.filter((e) => !(e.raceId === race.id && e.year === s.time.year));
  recapNote(game, dnf ? `${race.name}: did not finish.` : `${race.name}: ${ordinal(summary.rec.place)} of ${summary.rec.field}.`);
  if (dnf) {
    game.log(`${race.name}: did not finish.`);
    await io.notify(['Did not finish.', ...summary.lines.map((l) => l.text)].join(' · '));
  } else await io.raceResult(result, summary);
  await tacticAftermath(game, io, tactics);
  {
    const r = summary.rec;
    await fireRules(game, io, 'raceResult', { race, lastRace: r }, { raceId: race.id, grade: race.grade, place: r.place, won: r.place === 1, field: r.field, dnf: !!dnf });
    if (s.pendingEnding) return;
  }
  // Broken off mid-race: the story already said what happened; no papers, no scalps.
  if (dnf) return;
  // First time beating one of the world's top five: her scene (trigger 'scalp', gated on the
  // `scalp_<id>` flag the result just set).
  if (summary.rec.newScalps?.length) {
    for (const ev of triggered(game, 'scalp', { lastRace: summary.rec }, summary.rec.newScalps.length)) await playEvent(game, io, ev, { lastRace: summary.rec });
    if (s.pendingEnding) return;
  }
  const after = { race, lastRace: summary.rec };
  for (const ev of triggered(game, 'race_after', after, 1)) await playEvent(game, io, ev, after);
  if (s.pendingEnding) return;
  // Afterthoughts: small unbilled scenes (the papers, the inner voice on a hollow win…).
  const echo = fromPool(game, 'race:after', after);
  if (echo) await playEvent(game, io, echo, after);
}

// After a lost ticket: the urge to win it back, with a bigger stake each time.
async function chase(game, io, lost) {
  const s = game.state;
  let stake = Math.max(2000, lost * 2);
  let down = lost;
  for (let round = 0; round < 5; round++) {
    const odds = +(2.2 + game.rng.next() * 2.6).toFixed(1);
    const venue = game.rng.pick(['Kokura', 'Niigata', 'Fukushima', 'Hakodate', 'Chukyo', 'Sapporo']);
    const race = game.rng.int(6, 12);
    await io.sceneStart({ id: 'sys.chase', title: 'WIN IT BACK', sub: `Race ${race} at ${venue}`, card: false, kind: 'system' });
    await io.line({ text: round === 0 ? `The next race is already on another screen: race ${race} at ${venue}. The favorite is ${odds} to one.` : `Race ${race} at ${venue}. The favorite is ${odds} to one. You’re down ${fmtMoney(down)} tonight.`, style: 'narr' });
    if (s.m.money < stake) await io.line({ text: 'You don’t have it. The man at the window will take an IOU.', style: 'dim' });
    const idx = await io.choose({ prompt: null, options: [
      { text: `Win it back: ${fmtMoney(stake)} on the favorite.`, hint: `Pays ${fmtMoney(Math.round(stake * odds))} if she wins.` },
      { text: 'Walk away.' },
    ] });
    if (idx === 1) {
      await io.effects(applyEffects({ stats: { willpower: 3 } }, game.ctx()));
      await io.sceneEnd({});
      return;
    }
    game.addMeter('money', -stake);
    const won = game.rng.next() < 0.82 / odds;
    const eff = { m: { gambling: 3 + Math.min(8, Math.floor(stake / 40000)) } };
    if (won) {
      eff.m.money = Math.round(stake * odds);
      eff.mood = 1;
      await io.line({ text: 'She wins. You were right.', style: 'narr' });
      await io.effects(applyEffects(eff, game.ctx()));
      game.log(`Won it back at ${venue}: +${fmtMoney(eff.m.money)}.`);
      await io.sceneEnd({});
      return;
    }
    eff.m.stress = 4;
    await io.line({ text: game.rng.pick(['She finishes fourth.', 'She misses the break and never gets into the race.', 'Beaten a neck.', 'She fades with 200 meters to go.']), style: 'narr' });
    await io.effects(applyEffects(eff, game.ctx()));
    game.log(`Chased it at ${venue} and lost ${fmtMoney(stake)}.`);
    await io.sceneEnd({});
    down += stake;
    stake *= 2;
  }
}

// opts.quiet (a path's own turn mode): the world still races and the calendar still moves, but the
// ordinary month (vices, debt, diary, the recap) is left out.
async function endTurn(game, io, opts = {}) {
  const s = game.state;
  // Injury recovery.
  if (s.injury) {
    s.injury.turns -= 1;
    if (s.injury.turns <= 0) { game.notice(`Recovered from ${s.injury.name}.`); s.injury = null; }
  }
  for (const n of scratchCheck(game, s.ranRaceId)) await io.notify(n);
  s.ranRaceId = null;
  // The world races.
  const pr = s.lastPlayerRun ? { race: game.content.calendar.byId[s.lastPlayerRun.raceId], result: s.lastPlayerRun.result } : null;
  s.lastPlayerRun = null;
  const news = simulateWorldTurn(game, pr);
  castRaceResults(game, news.castResults || []);
  // path.hooks.worldResults(game, results): what the named cast did on the track, before the ranks move.
  game.path.hooks?.worldResults?.(game, news.castResults || []);
  for (const n of news) if (n.cast || n.winnerId === 'player') game.log(`${n.race}: ${n.winner} wins.`);
  const bet = settleBet(game);
  if (bet && !bet.refunded) {
    await io.notify(bet.won ? `BET: ${bet.runnerName} wins the ${bet.raceName}! +¥${bet.payout.toLocaleString()}` : `BET: ${bet.runnerName} finished ${bet.place > 90 ? 'nowhere' : ordinal(bet.place)}. You lose ¥${bet.stake.toLocaleString()}.`);
    const ev = fromPool(game, bet.won ? 'bet:won' : 'bet:lost', { bet });
    if (ev) await playEvent(game, io, ev, { bet });
    if (!bet.won) await chase(game, io, bet.stake);
  }
  const climbs = updateRanks(game);
  // World-rank marks after the Program: every roof rises for each one crossed. Only the best mark
  // crossed this turn gets its scene, and none if she went all the way to No.1.
  const marks = climbs.filter((c) => c.mark);
  if (marks.length) {
    const W = game.content.config.world;
    const lines = applyEffects({ roofs: { all: W.markRoofs * marks.length } }, game.ctx());
    const best = Math.min(...marks.map((c) => c.mark));
    game.notice(`WORLD TOP ${best}. ${lines.map((l) => l.text).join(' · ')}`, 'big');
    if (!climbs.some((c) => c.summit)) {
      const ev = triggered(game, 'rankmark', { mark: best }, 1)[0];
      if (ev) await playEvent(game, io, ev, { mark: best });
      await fireRules(game, io, 'rankMark', { mark: best }, { mark: best });
    }
  }
  for (const c of climbs) {
    if (c.mark) continue;
    const ev = triggered(game, c.summit ? 'summit' : 'tier', { climb: c }, 1)[0];
    if (ev) await playEvent(game, io, ev, { climb: c });
    // World No.1 is the end of the road: the game closes on it.
    if (c.summit) await fireRules(game, io, 'summit');
    // (A disc can keep going past it: goals.winCondition 'none' → config.world.summitEnds false.)
    if (c.summit && game.content.config.world?.summitEnds !== false) {
      s.flags.summitEnd = true;
      if (!s.pendingEnding) s.pendingEnding = resolveEnding(game);
      return;
    }
  }
  const W = game.content.config.world;
  if (W && s.time.phase === 'post') {
    // The weight of the top: stress each turn once you're near it.
    const wr = s.career.rank.world ?? 9999;
    const p = W.pressure.find((x) => wr <= x.rank);
    if (p) game.addMeter('stress', p.stress);
    // The roofs keep rising slowly through the year.
    if (s.time.turn % 2 === 1 && W.trickle) applyEffects({ roofs: { all: W.trickle } }, game.ctx());
  }
  if (game.path.hooks?.turnEnd) applyEffects(game.path.hooks.turnEnd(game), game.ctx());
  await fireRules(game, io, 'turnEnd');
  await watchRules(game, io);
  if (!opts.quiet) {
    for (const n of viceTurnEnd(game)) await io.notify(n);
    const short = sweepDebt(game);
    if (short) await io.notify(short);
    writeDiary(game, fmt);
  }
  s.invites = [];
  if (s.pendingEnding) return;
  // Month end: rules, then the recap.
  if (s.time.turn % 2 === 1) {
    await fireRules(game, io, 'monthEnd');
    if (s.pendingEnding) return;
  }
  if (s.time.turn % 2 === 1 && io.recap && !opts.quiet) {
    const m = recapModel(game);
    if (m) await io.recap(m);
  }
  // Program goals with a deadline before Late December are judged as their turn ends.
  if (await dueGoals(game, io)) { if (s.pendingEnding) return; }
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

// A half-month that goes by unseen (a path's turn mode): the world races, the ranks move, the year
// rolls over, and nothing else happens. The caller checks for endings.
export function skipTurn(game) {
  const s = game.state;
  const news = simulateWorldTurn(game, null);
  castRaceResults(game, news.castResults || []);
  game.path.hooks?.worldResults?.(game, news.castResults || []);
  updateRanks(game);
  if (game.path.hooks?.turnEnd) applyEffects(game.path.hooks.turnEnd(game), game.ctx());
  if (s.time.turn === game.content.config.turnsPerYear - 1) rollYear(game);
  else s.time.turn += 1;
  s.absTurn += 1;
  s.notices.length = 0;
}

// Out of the Program: she races on alone.
async function expel(game, io) {
  const s = game.state;
  s.career.status = 'solo';
  s.time.phase = 'post';
  s.flags.expelled = true;
  const ev = triggered(game, 'expelled', {}, 1)[0];
  if (ev) await playEvent(game, io, ev);
  await fireRules(game, io, 'expelled');
}

// Goals due this turn (goals.program items with `due`): a met one is noted; a missed one is a
// review on the spot, and she's out. → true if she was expelled.
async function dueGoals(game, io) {
  const s = game.state;
  if (game.path.noProgramReview) return false;
  const due = judgeDueGoals(game);
  if (!due.length) return false;
  for (const g of due.filter((x) => x.ok)) await io.notify(`PROGRAM GOAL MET: ${g.label}`);
  const missed = due.filter((x) => !x.ok);
  if (!missed.length) return false;
  const rev = programReview(game);
  s.career.reviews.push({ year: rev.year, pass: false, items: due, due: due[0].dueLabel });
  await io.review({ ...rev, kind: 'program', items: due, pass: false, due: due[0].dueLabel });
  await expel(game, io);
  return true;
}

async function yearEnd(game, io) {
  const s = game.state;
  const cfg = game.content.config;
  for (const ev of triggered(game, 'year_end', {}, 2)) { await playEvent(game, io, ev); if (s.pendingEnding) return; }
  await fireRules(game, io, 'yearEnd');
  if (s.pendingEnding) return;
  if (s.time.phase === 'program') {
    // path.noProgramReview: nobody reviews her (canon: König, Seat 1; the house can't be expelled).
    const rev = game.path.noProgramReview ? { year: s.time.programYear, pass: true, items: [] } : programReview(game);
    s.career.reviews.push({ year: rev.year, pass: rev.pass, items: rev.items });
    if (!game.path.noProgramReview) await io.review({ ...rev, kind: 'program' });
    if (!rev.pass) {
      await expel(game, io);
    } else if (rev.year >= cfg.programYears) {
      s.career.status = 'graduate';
      const ev = triggered(game, 'graduation', {}, 1)[0];
      if (ev) await playEvent(game, io, ev);
      await fireRules(game, io, 'graduation');
      if (!s.career.hail) { await hailChoice(game, io); await fireRules(game, io, 'hail', {}, { hail: s.career.hail }); }
      s.time.phase = 'post';
    } else {
      s.time.programYear += 1;
    }
  } else if (s.time.phase === 'post') {
    const forced = s.age + 1 >= cfg.aging.forcedRetireAge;
    // path.noRetire: the career only ends through its endings (canon: König can't walk away).
    const idx = game.path.noRetire && !forced ? 0 : forced ? 1 : await io.review({ kind: 'post', year: s.time.careerYear, summary: careerSummary(game), forced });
    if (idx === 1) {
      const ev = triggered(game, 'retire', {}, 1)[0];
      if (ev) await playEvent(game, io, ev);
      await fireRules(game, io, 'retire');
      s.pendingEnding = resolveEnding(game);
      return;
    }
  }
  const lines = rollYear(game);
  if (lines.length) await io.notify(`NEW YEAR ${s.time.year}: ${lines.map((l) => l.text).join(' · ')}`);
}

// Tactics with a cost after the line (content/tactics.js `after`; canon: the reckless moves bring
// the stewards, or cost her legs). Checked in catalogue order, each tactic once.
async function tacticAftermath(game, io, tactics) {
  const lines = [];
  const done = new Set();
  for (const seg of Object.values(game.content.tactics)) {
    for (const t of seg) {
      const a = t.after;
      if (!a || done.has(t.id) || !tactics.includes(t.id)) continue;
      done.add(t.id);
      if (a.chance != null && !(game.rng.next() < a.chance)) continue;
      const eff = { m: { ...(a.m || {}), ...(a.reaction ? reaction(game, a.reaction) : {}) } };
      if (a.injury && game.rng.next() < a.injury.chance) eff.injury = { name: a.injury.name, turns: a.injury.turns };
      if (a.note) lines.push(a.note);
      lines.push(...applyEffects(eff, game.ctx()).map((l) => l.text));
    }
  }
  if (lines.length) await io.notify(lines.join(' · '));
}

async function hailChoice(game, io) {
  const s = game.state;
  const ctx = game.ctx();
  const house = game.content.houses[s.house];
  const base = [
    { id: 'house', text: `Hail ${house?.name || 'your old bloodline'} and run under your family’s name again.`, hint: 'House inheritance · stipend · European travel covered' },
    { id: 'tracen', text: 'Hail Tracen and make the academy your bloodline.', hint: 'Eclipse’s inheritance · stipend · best training · all travel covered' },
  ];
  // A disc's own school (path.school, from its academies) stands where Tracen does.
  const school = game.path.school;
  if (school) base[1] = { id: 'tracen', text: school.hailText || `Hail ${school.short || school.name} and make the academy your bloodline.`, hint: school.hailHint || 'The school’s inheritance · stipend · best training · all travel covered', tag: `${school.short || school.name} Alumna`, name: school.name };
  const extra = (game.path.hailOptions || []).filter((o) => !o.if || evalCond(o.if, ctx));
  // No house to go back to (a disc protagonist with house 'none'): no house option.
  if (!house || s.house === 'none') base.splice(0, 1);
  const opts = [...base.filter((b) => !(game.path.hailOptions || []).some((o) => o.replaces === b.id && (!o.if || evalCond(o.if, ctx)))), ...extra];
  await io.sceneStart({ id: 'sys.hail', title: 'THE HAILING', sub: 'Graduation · WS Program', card: true, kind: 'system' });
  await io.line({ text: 'The three years are over. Now comes the hailing. This is important. You stand up in front of everyone and say, out loud, whose name you’ll run under from now on.', style: 'narr' });
  // A path can take the choice away (path.hailForced → hail id and a reason): only that one is open.
  const forced = game.path.hailForced?.(game) || null;
  const idx = await io.choose({ prompt: 'Whom do you hail?', options: opts.map((o) => {
    const id = o.hail || o.id;
    if (forced) return { text: o.text, hint: id === forced.hail ? o.hint : forced.reason, locked: id !== forced.hail, reason: id === forced.hail ? null : forced.reason };
    return { text: o.text, hint: o.hint, locked: o.req ? !evalCond(o.req, ctx) : false };
  }) });
  const pick = opts[idx];
  s.career.hail = pick.hail || pick.id;
  // Names to show for it (a disc's school or academy); canon has none.
  if (pick.tag) s.career.hailTag = pick.tag;
  if (pick.name) s.career.hailName = pick.name;
  game.path.onHail?.(game, s.career.hail);
  // Running under a name again: the house or the academy vouches for you.
  const hs = (game.path.hailStanding || game.content.config.standing?.hail || {})[s.career.hail];
  if (hs) await io.effects(applyEffects({ m: { standing: hs } }, ctx));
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
