// Hub actions: what the player can do with a turn, previews, and their resolution.
import { STATS, STAT_IDS, statById } from '../content/stats.js';
import { SeededRNG } from './rng.js';
import { applyEffects } from './effects.js';
import { evalCond, describeCond } from './conditions.js';
import { racesThisTurn, eligibility } from './races.js';
import { fieldFor, runnerFromNpc, oddsFor } from './world.js';
import { fromPool } from './events.js';
import { playEvent } from './scenes.js';
import { clamp, ordinal } from './util.js';

const FACILITY = {
  speed: { name: 'Sprint Track', noise: 1, lines: ['Gate drills until the bell stops making you flinch.', 'Flying 200-metre sprints, timed to the tenth of a second.'] },
  stamina: { name: 'Pool & Long Loop', noise: 2, lines: ['Lengths in the pool, with the echo bouncing off the tiles.', 'Two laps of the long loop behind the dorms, then a third.'] },
  strength: { name: 'Hill & Weights', noise: 1.5, lines: ['Hill repeats until your thighs shake.', 'Squats and deadlifts in the weight room.'] },
  willpower: { name: 'The Wall', noise: 0.5, lines: ['Wall sits, held until you shake and then a minute longer.', 'Cold-water drills. You count backwards from a hundred.'] },
  intelligence: { name: 'Film Room', noise: 0, lines: ['Race tape, frame by frame, looking for the moment the winner found her gap.', 'Pace charts and positioning maps until your eyes ache.'] },
  charisma: { name: 'Media Room', noise: 2, lines: ['Mock press conferences. You practise smiling, and you practise not answering.', 'A fan event, and a long line of people who want to shake your hand.'] },
};
export const FACILITIES = FACILITY;

function support(game) {
  const s = game.state;
  if (s.time.phase === 'program') return 'program';
  if (s.career.hail) return s.career.hail;
  return 'solo';
}

function atTracen(game) {
  const s = game.state;
  return s.time.phase === 'program' || s.career.hail === 'tracen';
}

function failChance(game) {
  const s = game.state;
  let p = s.m.energy < 50 ? ((50 - s.m.energy) / 50) * 0.55 : 0;
  if (s.m.stress > 70) p += 0.05;
  return clamp(p, 0, 0.9);
}

// Which met characters are training at which facility this turn (deterministic per turn).
export function partnersThisTurn(game) {
  const s = game.state;
  if (!atTracen(game)) return {};
  const rng = new SeededRNG(`partners-${s.seed}-${s.absTurn}`);
  const out = {};
  for (const [id, b] of Object.entries(s.bonds)) {
    const c = game.content.cast[id];
    if (!b.met || !c?.racer) continue;
    const npc = s.world.npcs[id];
    if (!npc || npc.c !== 'JP' || npc.ret) continue;
    if (rng.next() < 0.55) {
      const f = rng.pick(STAT_IDS);
      (out[f] ||= []).push(id);
    }
  }
  return out;
}

function trainPreview(game, stat, partners) {
  const s = game.state;
  const T = game.content.config.training;
  const sup = support(game);
  const broke = sup === 'solo' && s.m.money < T.soloCost;
  const supMult = T.support[broke ? 'rough' : sup];
  const moodMult = T.moodMult[String(s.m.mood)];
  const stressMult = s.m.stress > 70 ? 0.9 : 1;
  const partnerBonus = (partners || []).reduce((a, id) => a + game.bond(id).bond / 250, 0);
  const mult = supMult * moodMult * stressMult * (1 + Math.min(0.5, partnerBonus));
  const gains = { [stat]: [Math.round(T.main[0] * mult), Math.round(T.main[1] * mult)] };
  for (const [k, v] of Object.entries(T.secondary[stat] || {})) gains[k] = [Math.round(v * mult), Math.round(v * mult)];
  const cost = sup === 'solo' && !broke ? T.soloCost : 0;
  return { stat, name: statById[stat].name, facility: FACILITY[stat].name, gains, mult, energy: T.energy[stat], fail: failChance(game), partners: partners || [], cost, rough: broke };
}

export function hubModel(game) {
  const s = game.state;
  const partners = partnersThisTurn(game);
  const races = racesThisTurn(game).map((r) => ({ race: r, elig: eligibility(game, r) }));
  const actions = [];
  const injured = !!s.injury;
  actions.push({
    id: 'train', label: 'Train', desc: 'Pick a facility and work on one stat.',
    locked: injured, reason: injured ? `Injured (${s.injury.name})` : null,
    options: STAT_IDS.map((k) => trainPreview(game, k, partners[k])),
  });
  actions.push({ id: 'rest', label: 'Rest', desc: 'Sleep it off. Restores energy, lowers stress.' });
  const socialList = Object.entries(s.bonds)
    .filter(([id, b]) => b.met && game.content.cast[id] && id !== s.speaker && !game.content.cast[id].noSocial)
    .map(([id, b]) => {
      const npc = s.world.npcs[id];
      const away = npc && !npc.ret && npc.c !== 'JP' && s.time.phase !== 'pre';
      const gate = game.path.socialGate?.[id];
      const gateOk = !gate || evalCond(gate.req, game.ctx());
      return { id, name: game.name(id), bond: b.bond, rivalry: b.rivalry, romance: b.romance, color: game.content.cast[id].color,
        locked: away || !gateOk, reason: away ? 'Abroad' : (!gateOk ? (gate.reason || describeCond(gate.req, game) || 'Unavailable') : null) };
    });
  actions.push({ id: 'social', label: 'Socialize', desc: 'Spend the turn with someone. Charisma helps.', options: socialList, locked: !socialList.length, reason: socialList.length ? null : 'You don’t know anyone yet' });
  actions.push({
    id: 'outing', label: 'Go Out', desc: 'Leave the grounds for a while.',
    options: [
      { id: 'quiet', label: 'Somewhere quiet', desc: 'A shrine, the riverbank or the library.' },
      { id: 'town', label: 'Into town', desc: 'Arcades, cafés and karaoke.' },
      { id: 'night', label: 'The night district', desc: 'Bars, betting halls and pachinko. Easy to find trouble here.' },
    ],
  });
  actions.push({ id: 'race', label: 'Race', desc: 'Enter a race this turn.', options: races, locked: !races.some((r) => r.elig.ok), reason: races.some((r) => r.elig.ok) ? null : 'Nothing you can enter this turn' });
  actions.push({ id: 'work', label: 'Work a Shift', desc: 'Earn some money. Costs energy.' });
  actions.push({ id: 'clinic', label: 'Clinic', desc: injured ? 'Treat your injury faster.' : 'Physio, and a room where nobody talks.' , cost: s.time.phase === 'program' ? 0 : 15000 });
  for (const a of game.path.actions || []) {
    const ok = !a.req || evalCond(a.req, game.ctx());
    if (a.hide && !ok) continue;
    actions.push({ id: `path:${a.id}`, label: a.label, desc: a.desc, locked: !ok, reason: ok ? null : describeCond(a.req, game) });
  }
  if (s.time.phase === 'post') actions.push({ id: 'retire', label: 'Retire', desc: 'Stop racing for good. This ends the game.' });
  const betRaces = s.bet ? [] : game.content.calendar.byTurn[s.time.turn].filter((r) => r.grade !== 'G3' || r.marquee);
  return { actions, partners, betAvailable: betRaces.length > 0 && !s.bet, betRaces, currentBet: s.bet };
}

// ───────────────────────── resolution ─────────────────────────

async function vignette(game, io, title, text, eff, kind = 'action') {
  await io.sceneStart({ id: `act.${title}`, title, card: false, kind });
  if (text) await io.line({ text, style: 'narr' });
  const lines = applyEffects(eff, game.ctx());
  if (lines.length) await io.effects(lines);
  await io.sceneEnd({});
}

async function poolEvent(game, io, pool, extra) {
  const ev = fromPool(game, pool, extra);
  if (ev) await playEvent(game, io, ev, extra);
  return ev;
}

export async function performAction(game, io, sel, runRace) {
  const s = game.state;
  const T = game.content.config.training;
  const rng = game.rng;
  switch (sel.action) {
    case 'train': {
      const partners = partnersThisTurn(game)[sel.stat] || [];
      const pv = trainPreview(game, sel.stat, partners);
      const f = FACILITY[sel.stat];
      const eff = { m: {}, stats: {} };
      let text = rng.pick(f.lines);
      if (pv.cost) eff.m.money = -pv.cost;
      if (rng.next() < pv.fail) {
        eff.m.energy = -Math.round(pv.energy / 2);
        eff.mood = -1;
        text = 'Halfway through, your body gives out and the session falls apart.';
        if (s.m.energy < 25 && rng.next() < 0.4) eff.injury = { name: rng.pick(['Pulled hamstring', 'Shin splints', 'Twisted ankle', 'Strained calf']), turns: rng.int(2, 4) };
      } else {
        for (const [k, [lo, hi]] of Object.entries(pv.gains)) eff.stats[k] = rng.int(lo, hi);
        eff.m.energy = -pv.energy;
        if (partners.length) {
          eff.bond = Object.fromEntries(partners.map((id) => [id, 3]));
          text += ` ${partners.map((id) => game.name(id)).join(' and ')} ${partners.length > 1 ? 'train' : 'trains'} beside you.`;
        }
        if (pv.rough) text += ' You can’t pay for the facility, so you train on the riverbank instead.';
      }
      const noise = noiseStress(game, f.noise);
      if (noise) { eff.m.stress = (eff.m.stress || 0) + noise; text += ' ' + (f.noise >= 2 ? 'The noise in here gets under your skin.' : 'Every clang lands right behind your eyes.'); }
      await vignette(game, io, `TRAINING · ${f.name.toUpperCase()}`, text, eff);
      if (rng.next() < 0.22) await poolEvent(game, io, ['train', `train:${sel.stat}`], { stat: sel.stat });
      return;
    }
    case 'rest': {
      const eff = { m: { energy: rng.int(45, 60), stress: -12 } };
      if (rng.next() < 0.35) eff.mood = 1;
      await vignette(game, io, 'REST', rng.pick(['You sleep through the afternoon. Nobody knocks.', 'You do nothing all day, and it helps more than you expected.', 'You lie on the floor with the lights off and let the building hum.']), eff);
      if (rng.next() < 0.25) await poolEvent(game, io, 'rest');
      return;
    }
    case 'social': {
      const id = sel.target;
      const cha = s.stats.charisma;
      const at = s.time.phase === 'post' && s.career.hail !== 'tracen' ? 0.6 : 1;
      const gain = Math.round(rng.int(6, 10) * (1 + cha / 700) * at);
      const ev = fromPool(game, `social:${id}`, { target: id });
      const eff = { bond: { [id]: gain }, m: { stress: -8 } };
      if (rng.next() < 0.4) eff.mood = 1;
      if (ev) {
        await playEvent(game, io, ev, { target: id });
        const lines = applyEffects(eff, game.ctx());
        await io.notify(lines.map((l) => l.text).join(' · '));
      } else {
        const chatter = game.content.cast[id].chatter || [`You spend the afternoon with ${game.name(id)}.`];
        await vignette(game, io, `TIME WITH ${game.content.cast[id].short || game.name(id).toUpperCase()}`, rng.pick(chatter), eff);
      }
      return;
    }
    case 'outing': {
      const dest = sel.dest;
      const cost = { quiet: 1000, town: 6000, night: 9000 }[dest];
      const eff = { m: { energy: 12, stress: dest === 'quiet' ? -20 : dest === 'town' ? -15 : -10, money: -cost } };
      const ev = fromPool(game, [`outing:${dest}`, dest === 'quiet' ? null : 'outing'].filter(Boolean), { dest });
      if (ev) {
        await playEvent(game, io, ev, { dest });
        await io.notify(applyEffects(eff, game.ctx()).map((l) => l.text).join(' · '));
      } else {
        await vignette(game, io, `OUT · ${dest.toUpperCase()}`, { quiet: 'You walk until the city thins out.', town: 'You drift through the shopping arcade.', night: 'The night district smells of fryer oil and spilled beer.' }[dest], eff);
      }
      return;
    }
    case 'work': {
      const pay = s.time.phase === 'program' ? rng.int(25, 40) * 1000 : rng.int(40, 70) * 1000;
      await vignette(game, io, 'A SHIFT', rng.pick(['Stocking shelves at a konbini until midnight.', 'Washing dishes behind a ramen counter.', 'Hauling crates at the fish market before dawn.']), { m: { money: pay, energy: -15, stress: 5 } });
      if (rng.next() < 0.2) await poolEvent(game, io, 'work');
      return;
    }
    case 'clinic': {
      const fee = s.time.phase === 'program' ? 0 : 15000;
      const eff = { m: { money: -fee, stress: -10 } };
      let text = 'Ice, ultrasound and a doctor who never looks up from the chart.';
      if (s.injury) {
        s.injury.turns -= 2;
        if (s.injury.turns <= 0) { eff.heal = true; text += ' You’re cleared.'; }
        else text += ` The ${s.injury.name.toLowerCase()} needs ${s.injury.turns} more turn${s.injury.turns === 1 ? '' : 's'}.`;
      } else { eff.m.energy = 10; eff.m.stress = -20; }
      await vignette(game, io, 'CLINIC', text, eff);
      if (rng.next() < 0.3) await poolEvent(game, io, 'clinic');
      return;
    }
    case 'race': {
      await runRace(sel.race);
      return;
    }
    case 'retire': {
      game.state.flags.retiredEarly = true;
      return;
    }
    default: {
      if (sel.action.startsWith('path:')) {
        const a = game.path.actions.find((x) => `path:${x.id}` === sel.action);
        const eff = typeof a.effects === 'function' ? a.effects(game) : a.effects;
        await vignette(game, io, a.title || a.label.toUpperCase(), typeof a.text === 'function' ? a.text(game) : a.text, eff);
        if (a.pool) await poolEvent(game, io, a.pool);
        return;
      }
      throw new Error(`Unknown action ${sel.action}`);
    }
  }
}

function noiseStress(game, level) {
  const s = game.state;
  if (!level || !s.traits.some((t) => game.content.traits[t]?.race?.noiseSensitivity) || s.traits.some((t) => game.content.traits[t]?.race?.noiseImmune)) return 0;
  const adapt = (s.m.adaptation ?? 0) / 100;
  return Math.round(level * 3 * (1 - adapt * 0.85));
}

// ───────────────────────── betting (free action) ─────────────────────────

export function betBoard(game, raceId) {
  const race = game.content.calendar.byId[raceId];
  const ids = fieldFor(game, race);
  const runners = ids.map((id) => runnerFromNpc(game, game.state.world.npcs[id]));
  const odds = oddsFor(game, race, runners);
  return { race, runners: runners.map((r, i) => ({ id: r.id, name: r.name, cast: r.cast, color: r.color, odds: odds[i].odds })).sort((a, b) => a.odds - b.odds) };
}

export function placeBet(game, raceId, runnerId, stake) {
  const s = game.state;
  const board = betBoard(game, raceId);
  const row = board.runners.find((r) => r.id === runnerId);
  s.bet = { raceId, raceName: board.race.name, runnerId, runnerName: row.name, stake, odds: row.odds };
  const lines = applyEffects({ m: { money: -stake, gambling: 4 + Math.min(10, Math.floor(stake / 20000)) } }, game.ctx());
  game.log(`Bet ¥${stake.toLocaleString()} on ${row.name} (${row.odds}×) in the ${board.race.name}.`);
  return lines;
}

export function settleBet(game) {
  const s = game.state;
  const b = s.bet;
  if (!b) return null;
  s.bet = null;
  if (!b.result) { game.addMeter('money', b.stake); return { refunded: true, ...b }; }
  const place = b.result.find((r) => r.id === b.runnerId)?.place ?? 99;
  const won = place === 1;
  const payout = won ? Math.round(b.stake * b.odds) : 0;
  if (won) game.addMeter('money', payout);
  game.addMeter('gambling', won ? 6 : 2);
  game.log(won ? `Your bet on ${b.runnerName} came in: +¥${payout.toLocaleString()}.` : `${b.runnerName} finished ${ordinal(place)}. The ticket is worthless now.`);
  return { ...b, won, payout, place };
}
