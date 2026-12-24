// Hub actions: what the player can do with a turn, previews, and their resolution.
import { traitFactor } from './traitparts.js';
import { SeededRNG } from './rng.js';
import { applyEffects } from './effects.js';
import { evalCond, describeCond } from './conditions.js';
import { racesThisTurn, eligibility } from './races.js';
import { fieldFor, runnerFromNpc, oddsFor } from './world.js';
import { adaptLevel } from './qte.js';
import { ruleEffects, foldMeters } from './rules.js';
import { fromPool, eventById } from './events.js';
import { playEvent, fmt } from './scenes.js';
import { clamp, ordinal, fmtMoney } from './util.js';
import { morningTrainMult, morningFail } from './life.js';
import { stressTierOf, presence, retireYear, castIs } from './conditions.js';
import { upcomingEntries, register, withdraw, assignedToday } from './entries.js';
import { shopModel, buy, sendHome, repayDebt, giftable } from './economy.js';
import { giveGift } from './evening.js';
import { suspect } from './vice.js';
import { refuseChance, refusalEvent } from './castsim.js';
import { difficultyOf, noRoofs } from './difficulty.js';

const FACILITY = {
  speed: { name: 'Sprint Track', noise: 1, lines: ['Gate drills, to stop yourself from flinching.', 'Flying 200-meter sprints down the home straight.'] },
  stamina: { name: 'Pool & Long Loop', noise: 2, lines: ['Lengths in the pool, fifty meters at a time.', 'Two laps of the long loop behind the dorms.'] },
  strength: { name: 'Hill & Weights', noise: 1.5, lines: ['Hill repeats up the bank behind the track.', 'Squats and deadlifts in the weight room.'] },
  willpower: { name: 'The Wall', noise: 0.5, lines: ['Wall sits, held until you shake.', 'Cold-water drills, where you sit in an ice bath up to your ribs.'] },
  intelligence: { name: 'Film Room', noise: 0, lines: ['Race tape, frame by frame. The runners look strong.', 'Pace charts and positioning.'] },
  charisma: { name: 'Media Room', noise: 2, lines: ['Mock press conferences, with a first-year playing the reporter. She kind of sucks at it.', 'A fan event where you realize you have a surprising amount of oshi-admirers.'] },
};
export const FACILITIES = FACILITY;

function support(game) {
  const s = game.state;
  if (s.time.phase === 'program') return 'program';
  if (s.career.hail) return s.career.hail;
  return 'solo';
}

function failChance(game) {
  const s = game.state;
  let p = s.m.energy < 50 ? ((50 - s.m.energy) / 50) * 0.55 : 0;
  const tier = stressTierOf(game);
  if (tier === 'strained') p += 0.05;
  if (tier === 'breaking') p += 0.1;
  p += morningFail(game);
  if (game.content.traitParts) p *= traitFactor(game, 'trainFail');
  if (game.path.failScale) p *= game.path.failScale(game);
  return clamp(p, 0, 0.9);
}

// Training gain multiplier from stress: steady 1, frayed .97, strained .92, breaking .85.
function stressTrainMult(game) {
  return { frayed: 0.97, strained: 0.92, breaking: 0.85 }[stressTierOf(game)] ?? 1;
}

// Which met characters are training at which facility this turn (deterministic per turn).
// Friendship level for a bond value (config.friendship.levels): name, training bonus, and whether
// training beside her counts as friendship training.
export function friendLevel(game, bond) {
  const L = game.content.config.friendship?.levels || [{ min: 0, name: '', train: bond / 250 }];
  let i = 0;
  for (let k = 0; k < L.length; k++) if (bond >= L[k].min) i = k;
  return { lv: i, ...L[i] };
}

// Who turns up to train beside you this turn: anyone you've met who races and is around. Away from
// a stable (expelled, or hailing nobody) she trains on public tracks, and only friends come out.
export function partnersThisTurn(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return {};
  const offGrounds = s.time.phase === 'post' && !['tracen', 'house'].includes(s.career.hail);
  const friendMin = game.content.config.friendship?.levels?.[2]?.min ?? 40;
  const rng = new SeededRNG(`partners-${s.seed}-${s.absTurn}`);
  const out = {};
  for (const [id, b] of Object.entries(s.bonds)) {
    const c = game.content.cast[id];
    if (!b.met || !c?.racer || c.noSocial || castIs(game, id, 'loner') || id === s.speaker) continue;
    const npc = s.world.npcs[id];
    const ra = retireYear(game, id);
    if (!npc || npc.ret || (npc.out && s.time.year < npc.out) || (ra && s.time.year > ra) || !presence(game, id).here) continue;
    if (offGrounds && b.bond < friendMin) continue;
    // A path can make someone turn up more, and favor one facility (path.partnerBias → { chance, stat, weight }).
    const bias = game.path.partnerBias?.(game, id) || null;
    if (rng.next() < (bias?.chance ?? (offGrounds ? 0.35 : 0.55))) {
      const f = bias?.stat && rng.next() < (bias.weight ?? 0.6) ? bias.stat : rng.pick(game.content.statIds);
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
  const stressMult = stressTrainMult(game) * morningTrainMult(game);
  const levels = (partners || []).map((id) => ({ id, ...friendLevel(game, game.bond(id).bond) }));
  const partnerBonus = levels.reduce((a, l) => a + l.train, 0);
  const friendship = levels.some((l) => l.friendship);
  // Difficulty (content/difficulty.js) and the path's own pace (path.trainMult; König trains easily).
  const mult = supMult * moodMult * stressMult * (1 + Math.min(0.6, partnerBonus)) * (difficultyOf(game).train ?? 1) * (typeof game.path.trainMult === 'function' ? game.path.trainMult(game, { stat, friendship, partners: partners || [] }) : game.path.trainMult ?? 1);
  const gains = { [stat]: [Math.round(T.main[0] * mult), Math.round(T.main[1] * mult)] };
  for (const [k, v] of Object.entries(T.secondary[stat] || {})) gains[k] = [Math.round(v * mult) + (friendship ? 3 : 0), Math.round(v * mult) + (friendship ? 3 : 0)];
  let energy = T.energy[stat];
  // A disc's modular traits (engine/traitparts.js): per-stat gain and energy cost.
  if (game.content.traitParts) {
    for (const k of Object.keys(gains)) { const f = traitFactor(game, 'statGain', k); if (f !== 1) gains[k] = gains[k].map((x) => Math.round(x * f)); }
    energy = Math.round(energy * traitFactor(game, 'trainEnergy'));
  }
  const cost = sup === 'solo' && !broke ? T.soloCost : 0;
  return { stat, name: game.content.statById[stat].name, facility: FACILITY[stat].name, gains, mult, energy, fail: failChance(game), partners: partners || [], levels, partnerBonus: Math.min(0.6, partnerBonus), friendship, cost, rough: broke };
}

export function hubModel(game) {
  const s = game.state;
  const partners = partnersThisTurn(game);
  const races = racesThisTurn(game).map((r) => ({ race: r, elig: eligibility(game, r) }));
  const actions = [];
  const injured = !!s.injury;
  actions.push({
    id: 'train', label: 'Train', desc: 'Train your main stats.',
    locked: injured, reason: injured ? `Injured (${s.injury.name})` : null,
    options: game.content.statIds.map((k) => trainPreview(game, k, partners[k])),
  });
  actions.push({ id: 'rest', label: 'Rest', desc: 'Restores energy, lowers stress.' });
  const socialList = Object.entries(s.bonds)
    .filter(([id, b]) => b.met && game.content.cast[id] && id !== s.speaker && !game.content.cast[id].noSocial)
    .map(([id, b]) => {
      const pr = presence(game, id);
      const gate = game.path.socialGate?.[id];
      // socialGate.<id>.call: while she's away, a phone call instead (König and Venus; the scenes
      // are the social:<id> pool's, which check `here`).
      const call = !pr.here && !!gate?.call && evalCond(gate.call, game.ctx());
      const away = !pr.here && !call;
      const gateOk = !gate || call || evalCond(gate.req, game.ctx());
      return { id, name: game.name(id), bond: b.bond, rivalry: b.rivalry, romance: b.romance, rstage: b.rstage ?? 0, color: game.content.cast[id].color, refuse: refuseChance(game, id), call: call || undefined,
        locked: away || !gateOk, reason: away ? pr.reason : (!gateOk ? (gate.reason || describeCond(gate.req, game) || 'Unavailable') : null) };
    });
  actions.push({ id: 'social', label: 'Socialize', desc: 'Spend the turn with someone.', options: socialList, gifts: giftable(game), locked: !socialList.length, reason: socialList.length ? null : 'You don’t know anyone yet' });
  actions.push({
    id: 'outing', label: 'Go Out', desc: 'Leave for a while.',
    options: [
      { id: 'quiet', label: 'Somewhere quiet', desc: 'A shrine, the riverbank or the library. Lowers stress the most. ¥1,000.' },
      { id: 'town', label: 'Into town', desc: 'Arcades, cafés and karaoke. Lowers stress. ¥6,000.' },
      // The bar only turns up once she drinks (config.drinkOptionAt); sober, she walks past it.
      { id: 'night', label: 'The night district', desc: s.m.alcohol >= (game.content.config.drinkOptionAt ?? 20) ? 'Bars and betting halls. Easy to find trouble here.' : 'Betting halls and bars. Easy to find trouble here.' },
    ],
  });
  actions.push({ id: 'race', label: 'Race', desc: 'Enter a race this turn.', options: races, locked: !races.some((r) => r.elig.ok), reason: races.some((r) => r.elig.ok) ? null : 'Nothing you can enter this turn' });
  actions.push({ id: 'work', label: 'Work a Shift', desc: 'Earn some money. Costs energy, raises stress.' });
  const camp = campModel(game);
  if (camp) actions.push(camp);
  actions.push({ id: 'clinic', label: 'Clinic', desc: injured ? 'Heals your injury 2 turns faster. Lowers stress.' : 'Only helpful when injured.' , cost: s.time.phase === 'program' ? 0 : 15000 });
  for (const a of game.path.actions || []) {
    const ok = !a.req || evalCond(a.req, game.ctx());
    if (a.hide && !ok) continue;
    actions.push({ id: `path:${a.id}`, label: a.label, desc: a.desc, locked: !ok, reason: ok ? null : describeCond(a.req, game) });
  }
  if (s.time.phase === 'post' && !game.path.noRetire) actions.push({ id: 'retire', label: 'Retire', desc: 'Stop racing for good. This ends the game.' });
  // path.hideActions: day actions this career doesn't have (König doesn't work shifts).
  if (game.path.hideActions) for (const id of game.path.hideActions) { const i = actions.findIndex((x) => x.id === id); if (i >= 0) actions.splice(i, 1); }
  // Race day for a race she was entered for by someone else (König: the house's race): if she can
  // run it, that's the day. Free actions (entries, money, a bet) stay open.
  const due = assignedToday(game);
  const dueOpt = due && races.find((r) => r.race.id === due.raceId);
  if (dueOpt?.elig.ok) {
    const why = `Race day: the ${due.name}. ${due.assigned} entered you.`;
    for (const a of actions) if (a.id !== 'race') { a.locked = true; a.reason = why; }
    for (const r of races) if (r !== dueOpt) r.elig = { ok: false, reason: `${due.assigned} entered you for the ${due.name}` };
  }
  const betRaces = s.bet ? [] : game.content.calendar.byTurn[s.time.turn].filter((r) => r.grade !== 'G3' || r.marquee);
  const entries = s.time.phase === 'pre' ? [] : upcomingEntries(game);
  const shop = shopModel(game);
  return { actions, partners, betAvailable: betRaces.length > 0 && !s.bet, betRaces, currentBet: s.bet, entries, shop };
}

// ───────────────────────── resolution ─────────────────────────

// A summer camp abroad: after the Program, June to August, once a year.
function campModel(game) {
  const s = game.state;
  const camps = game.content.config.camps;
  if (!camps?.length || s.time.phase !== 'post' || s.injury) return null;
  const month = Math.floor(s.time.turn / 2) + 1;
  if (month < 6 || month > 8 || s.flags.campYear === s.time.year) return null;
  const options = camps.map((c) => ({ ...c, afford: s.m.money >= c.cost }));
  return { id: 'camp', label: 'Summer Camp', desc: noRoofs(game) ? 'Trains two stats hard.' : 'Raises two stat ceilings.', options, locked: !options.some((o) => o.afford), reason: 'You can’t afford a camp' };
}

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
      let friendEv = null;
      if (pv.cost) eff.m.money = -pv.cost;
      if (rng.next() < pv.fail) {
        eff.m.energy = -Math.round(pv.energy / 2);
        eff.mood = -1;
        text = 'Halfway through, your legs stop listening. Fuck.';
        if (s.m.energy < 25 && rng.next() < 0.4) eff.injury = { name: rng.pick(['Pulled hamstring', 'Shin splints', 'Twisted ankle', 'Strained calf']), turns: rng.int(2, 4) };
        // Path mechanics (canon: Fracture for Lüft): a `trainFail` hook's { m } and the `trainFail`
        // rules' `m` are summed into this turn's effects.
        const extra = game.path.hooks?.trainFail?.(game, { injured: !!eff.injury });
        if (extra?.m) for (const [k, v] of Object.entries(extra.m)) eff.m[k] = (eff.m[k] || 0) + v;
        foldMeters(eff.m, ruleEffects(game, 'trainFail', {}, { injured: !!eff.injury, stat: sel.stat }));
      } else {
        for (const [k, [lo, hi]] of Object.entries(pv.gains)) eff.stats[k] = rng.int(lo, hi);
        eff.m.energy = -pv.energy;
        if (partners.length) {
          eff.bond = Object.fromEntries(partners.map((id) => [id, pv.friendship ? 4 : 3]));
          text += ` ${partners.map((id) => game.name(id)).join(' and ')} ${partners.length > 1 ? 'train' : 'trains'} beside you.`;
          // Friendship training: someone you trust sets the pace, and it shows.
          if (pv.friendship) {
            eff.m.stress = (eff.m.stress || 0) - 4;
            const best = pv.levels.filter((l) => l.friendship).map((l) => l.id);
            friendEv = fromPool(game, ['train:friend'], { stat: sel.stat, target: best[0] });
            if (friendEv) friendEv = { ev: friendEv, target: best[0] };
            else text += ` ${game.name(best[0])} won’t let you quit on a rep, and you don’t.`;
          }
        }
        if (pv.rough) text += ' You can’t pay for the facility, so you train on the riverbank instead.';
      }
      const noise = noiseStress(game, f.noise);
      if (noise) { eff.m.stress = (eff.m.stress || 0) + noise; text += ' ' + (f.noise >= 2 ? 'The noise in here never lets up.' : 'Every clang lands right behind your eyes.'); }
      await vignette(game, io, `TRAINING · ${f.name.toUpperCase()}`, text, eff);
      if (friendEv) await playEvent(game, io, friendEv.ev, { stat: sel.stat, target: friendEv.target });
      else if (rng.next() < 0.22) await poolEvent(game, io, ['train', `train:${sel.stat}`], { stat: sel.stat });
      return;
    }
    case 'rest': {
      // Rest wears thin if it's all you do, and it barely touches stress once she's strained.
      const streak = s.restStreak || 0;
      const fade = [1, 0.66, 0.4, 0.25][Math.min(3, streak)];
      const tier = stressTierOf(game);
      const strained = tier === 'strained' || tier === 'breaking';
      const panels = s.owned?.panels ? 1.25 : 1;
      const eff = { m: { energy: Math.round(rng.int(45, 60) * (strained ? 0.75 : 1)), stress: -Math.round(12 * fade * (strained ? 0.6 : 1) * panels) } };
      if (rng.next() < 0.35 && !strained) eff.mood = 1;
      const lines = strained
        ? ['You lie awake. The ceiling has a crack in it and you follow it for hours.', 'You lie awake and listen to the building. You don’t sleep so much as stop moving.']
        : streak >= 2
          ? ['Another day in bed. It’s stopped working like it did the first time.', 'You sleep, wake, sleep. Repetition.']
          : ['You sleep straight through the afternoon with the blanket over your head.', 'You do nothing all day, and it helps more than you expected.', 'You lie on the floor with the lights off and the curtains shut.'];
      await vignette(game, io, 'REST', rng.pick(lines), eff);
      if (rng.next() < 0.25) await poolEvent(game, io, 'rest');
      return;
    }
    case 'social': {
      const id = sel.target;
      const cha = s.stats.charisma;
      const at = s.time.phase === 'post' && s.career.hail !== 'tracen' ? 0.6 : 1;
      const gain = Math.round(rng.int(6, 10) * (1 + cha / 700) * at);
      // A strong enough rival can turn you away. The turn's gone either way; the gift stays in your bag.
      if (rng.next() < refuseChance(game, id)) {
        await playEvent(game, io, refusalEvent(game, id), { target: id });
        const lines = applyEffects({ m: { ...(game.content.config.rivalry?.refuseCost || {}) } }, game.ctx());
        if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
        game.log(`${game.name(id)} wouldn’t see you.`);
        return;
      }
      // On the phone, the gift stays in the bag.
      if (sel.gift && !presence(game, id).here) await io.notify(`You can’t hand ${game.name(id)} anything over the phone. It stays in your bag.`);
      else if (sel.gift) await giveGift(game, io, id, sel.gift);
      const ev = fromPool(game, `social:${id}`, { target: id });
      // Time with someone only lowers stress if she trusts them.
      const trusted = game.bond(id).bond >= (game.content.config.stress?.trustBond ?? 40);
      const eff = { bond: { [id]: gain }, m: { stress: trusted ? -8 : 0 } };
      if (rng.next() < 0.4) eff.mood = 1;
      if (s.morning?.id === 'hungover' && rng.next() < 0.35) suspect(game, id, 1);
      if (ev) {
        await playEvent(game, io, ev, { target: id });
        // A scene can cancel the usual gain (you went looking for her and didn't find her).
        if (s.flags._noSocialGain) { delete s.flags._noSocialGain; return; }
        const lines = applyEffects(eff, game.ctx());
        if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
      } else {
        await vignette(game, io, `TIME WITH ${game.content.cast[id].short || game.name(id).toUpperCase()}`, pickChatter(game, id), eff);
      }
      return;
    }
    case 'outing': {
      const dest = sel.dest;
      const cost = { quiet: 1000, town: 6000, night: 9000 }[dest];
      const eff = { m: { energy: 12, stress: dest === 'quiet' ? -16 : dest === 'town' ? -11 : -8, money: -cost } };
      const ev = fromPool(game, [`outing:${dest}`, dest === 'quiet' ? null : 'outing'].filter(Boolean), { dest });
      if (ev) {
        await playEvent(game, io, ev, { dest });
        await io.notify(applyEffects(eff, game.ctx()).map((l) => l.text).join(' · '));
      } else {
        await vignette(game, io, `OUT · ${dest.toUpperCase()}`, { quiet: 'You walk until the city thins out.', town: 'You drift through the shopping arcade and spend more than you meant to.', night: 'The night district smells like fryer oil and spilled beer.' }[dest], eff);
      }
      return;
    }
    case 'camp': {
      const c = (game.content.config.camps || []).find((x) => x.id === sel.camp);
      if (!c || s.m.money < c.cost) return;
      s.flags.campYear = s.time.year;
      const [lo, hi] = game.content.config.campGain;
      const eff = { m: { money: -c.cost, energy: -30 }, roofs: {}, stats: {} };
      for (const k of c.stats) { eff.roofs[k] = game.content.config.campRoofs; }
      const lines = applyEffects({ roofs: eff.roofs }, game.ctx());
      for (const k of c.stats) eff.stats[k] = rng.int(lo, hi);
      delete eff.roofs;
      const ev = await poolEvent(game, io, `camp:${c.id}`, { camp: c.id });
      await vignette(game, io, `CAMP · ${c.name.toUpperCase()}`, ev ? null : `Two weeks at ${c.name}. ${c.desc}`, eff);
      if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
      game.log(`Summer camp: ${c.name}.`);
      return;
    }
    case 'work': {
      let pay = s.time.phase === 'program' ? rng.int(25, 40) * 1000 : rng.int(40, 70) * 1000;
      if (game.content.traitParts) pay = Math.round(pay * traitFactor(game, 'workPay') / 100) * 100;
      await vignette(game, io, 'A SHIFT', rng.pick(['Stocking shelves at the konbini, the all-night convenience store, until midnight.', 'Washing dishes behind a ramen counter.', 'Hauling crates of ice and mackerel at the fish market before dawn.']), { m: { money: pay, energy: -15, stress: 5 } });
      if (rng.next() < 0.2) await poolEvent(game, io, 'work');
      return;
    }
    case 'clinic': {
      const fee = s.time.phase === 'program' ? 0 : 15000;
      const eff = { m: { money: -fee, stress: -10 } };
      let text = 'The doctors here are rude.';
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
      await runRace(sel.race, { late: !!sel.late });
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
        // An action can be only a scene (a.event: an event id; König's House Business).
        if (a.text || eff) await vignette(game, io, a.title || a.label.toUpperCase(), typeof a.text === 'function' ? a.text(game) : a.text, eff);
        if (a.event) await playEvent(game, io, eventById(game, a.event));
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
  const adapt = adaptLevel(game) / 100;
  const plugs = s.owned?.earplugs ? 0.5 : 1;
  return Math.round(level * 3 * (1 - adapt * 0.85) * plugs);
}

// Idle social lines: conditional ones (wins that echo, romance stage…) are preferred when they apply.
export function pickChatter(game, id) {
  const ctx = game.ctx({ target: id });
  const list = (game.content.cast[id]?.chatter || []).filter((c) => typeof c === 'string' || !c.when || evalCond(c.when, ctx));
  const special = list.filter((c) => typeof c !== 'string');
  const pool = special.length && game.rng.next() < 0.65 ? special : list;
  if (!pool.length) return `You spend the afternoon with ${game.name(id)}.`;
  const c = pool[Math.floor(game.rng.next() * pool.length)];
  return fmt(typeof c === 'string' ? c : c.text, ctx);
}

// ───────────────────────── free actions (don't use the turn) ─────────────────────────
// sel: { action: 'free', op: 'register'|'withdraw'|'buy'|'sendHome'|'repay', ... } → summary text
export function freeAction(game, sel) {
  switch (sel.op) {
    case 'register': return register(game, sel.raceId, sel.year) ? `Entered: ${game.content.calendar.byId[sel.raceId]?.name}.` : null;
    case 'withdraw': return withdraw(game, sel.raceId, sel.year) ? `Withdrawn: ${game.content.calendar.byId[sel.raceId]?.name}.` : null;
    case 'buy': { const l = buy(game, sel.item); return l.length ? l.map((x) => x.text).join(' · ') : null; }
    case 'sendHome': { const l = sendHome(game, sel.idx); return l.length ? l.map((x) => x.text).join(' · ') : null; }
    case 'repay': { const paid = repayDebt(game, sel.amount); return paid ? `Paid ${fmtMoney(paid)} off your debt.` : null; }
    default: return null;
  }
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
