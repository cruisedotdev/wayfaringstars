// Addiction mechanics: drinking, hangovers, withdrawal, getting caught, hijacked turns.
//
// Any rise in the alcohol meter outside the prologue counts as a drink (effects.js calls onDrink),
// so every existing scene that pours a drink feeds hangovers and resets the dry streak. Nothing
// lowers alcohol on its own: it comes down through dry turns, resisting, help, and the quitting arc.
import { withdrawalStage } from './conditions.js';
import { checkChance, presence, retireYear, castIs } from './conditions.js';
import { reaction } from './blocks.js';

export function onDrink(game, amount) {
  const s = game.state;
  if (s.time.phase === 'pre') return;
  const v = s.vice;
  // Drinking again after a real dry stretch, or at all after rock bottom, is a relapse.
  if (v.dry >= 4 || (v.dry >= 1 && (s.flags.rockBottom || 0) >= 1 && !v.drankSinceBottom)) {
    v.relapses = (v.relapses || 0) + 1;
    s.flags.relapses = v.relapses;
    s.flags.relapsePending = true;
  }
  if ((s.flags.rockBottom || 0) >= 1) v.drankSinceBottom = true;
  v.drankToday = true;
  v.dry = 0;
  v.lastDrink = s.absTurn;
  s.hangover = Math.min(3, (s.hangover || 0) + (amount >= 14 ? 2 : 1));
}

// Turn start: withdrawal bites if she's Dependent and went a turn without.
export function withdrawalTick(game) {
  const s = game.state;
  const stage = withdrawalStage(s);
  if (!stage) return null;
  const cap = stage === 2 ? 75 : stage === 3 ? 80 : 100;
  const stress = [0, 2, 5, 4][stage];
  game.addMeter('stress', stress);
  if (s.m.energy > cap) s.m.energy = cap;
  return { stage, cap, stress, label: ['', 'Shaky hands', 'The sweats', 'Climbing out'][stage] };
}

// Turn end: count dry turns, wear the hangover off, and let a long dry stretch do its work.
export function viceTurnEnd(game) {
  const s = game.state;
  const v = s.vice;
  const notes = [];
  if (!v.drankToday) {
    v.dry += 1;
    v.peakDry = Math.max(v.peakDry || 0, v.dry);
    if (s.m.alcohol >= 60 && v.dry % 6 === 0) {
      // Every six dry turns at this level the hold loosens; the first time is "the other side".
      game.addMeter('alcohol', -20);
      if (v.dry === 6) {
        s.flags.otherSide = (s.flags.otherSide || 0) + 1;
        s.flags.otherSideNew = true;
        notes.push('Three months without a drink. You finally recover.');
      } else notes.push('Still dry. The shaking comes less often now.');
    } else if (s.m.alcohol > 0 && s.m.alcohol < 60 && v.dry % 4 === 0) {
      game.addMeter('alcohol', -4);
      notes.push('Two more months dry. The thirst is a little quieter.');
    }
  }
  // A hangover lasts one morning; a heavy one leaves a little behind.
  if (!v.drankToday) s.hangover = Math.max(0, (s.hangover || 0) - 2);
  return notes;
}

// Who notices a drink. `where`: room | machine | bar | race | hungover. Returns ids that noticed.
// Retired and moved away (path.goneAfterRetire): nobody to notice anything.
export function goneAway(game, id) {
  if (castIs(game, id, 'global')) return false;
  const ra = retireYear(game, id);
  return !!(ra && game.state.time.year > ra && game.path.goneAfterRetire?.includes(id));
}

export function noticeRolls(game, where, extraIds = []) {
  const s = game.state;
  const table = game.content.noticeTable?.[where] || {};
  const out = [];
  const rng = game.rng;
  for (const [id, p0] of Object.entries(table)) {
    const b = s.bonds[id];
    if (!b?.met || !game.content.cast[id] || goneAway(game, id) || !presence(game, id).here) continue;
    let p = typeof p0 === 'function' ? p0(game) : p0;
    // A partner notices more (world.noticeBoost: { castId: { rstage, mult, max } }).
    const nb = game.content.noticeBoost?.[id];
    if (nb && (b.rstage ?? 0) >= nb.rstage) p = Math.min(nb.max ?? 0.95, p * nb.mult);
    if (rng.next() < p) out.push(id);
  }
  for (const id of extraIds) if (!out.includes(id) && s.bonds[id]?.met && !goneAway(game, id) && presence(game, id).here && rng.next() < 0.35) out.push(id);
  return out;
}

export function suspect(game, ids, n = 1) {
  const s = game.state;
  const lines = [];
  for (const id of [].concat(ids)) {
    s.suspicion[id] = (s.suspicion[id] || 0) + n;
    lines.push({ text: `${game.content.cast[id]?.short || game.name(id)} noticed`, tone: 'down' });
  }
  return lines;
}

// Hijacked turns: at Dependent and above, a craving can take the day the player picked.
export function hijackChance(game, sel) {
  const s = game.state;
  if (s.time.phase === 'pre') return 0;
  if (!['train', 'social', 'outing', 'work'].includes(sel.action) && !String(sel.action).startsWith('path:')) return 0;
  if (s.m.alcohol < 60 || s.vice.drankToday) return 0;
  return Math.min(0.45, 0.1 + (s.m.alcohol - 60) / 160 + s.m.stress / 600);
}

const DO_WHAT = { train: 'train', social: 'see someone', outing: 'go out', work: 'work a shift' };

// Plays the hijack scene. Returns true when the craving takes the turn.
export async function hijack(game, io, sel, applyEffects) {
  const s = game.state;
  const meant = DO_WHAT[sel.action] || 'do something else';
  const dc = 360 + Math.round((s.m.alcohol - 60) * 2);
  const odds = checkChance(s.stats.willpower, dc, 70);
  await io.sceneStart({ id: 'sys.hijack', title: 'YOU MEANT TO', sub: 'A craving', card: false, kind: 'system' });
  await io.line({ text: `You meant to ${meant} today.`, style: 'narr' });
  await io.line({ text: 'Instead you’re standing in front of the beer machine behind Dormitory B with a fistful of hundred-yen coins, and you don’t remember walking here.', style: 'dim' });
  const breathe = s.stats.willpower >= 500;
  const idx = await io.choose({ prompt: null, options: [
    { text: 'Turn around and go back.', odds, checkLabel: 'Willpower' },
    { text: 'Breathe it down, one count at a time.', locked: !breathe, reason: breathe ? null : 'Willpower B', hint: breathe ? 'Always works. Costs energy.' : null },
    { text: 'Feed it the coins.' },
  ] });
  let took = false;
  if (idx === 0) {
    const ok = game.rng.next() < odds;
    await io.check({ label: 'Willpower', chance: odds, success: ok });
    if (ok) {
      await io.line({ text: 'You put the coins back in your pocket. Your hand doesn’t want to let go of them.', style: 'narr' });
      await io.effects(applyEffects({ stats: { willpower: 4 }, m: { stress: 4 } }, game.ctx()));
    } else took = true;
  } else if (idx === 1) {
    await io.line({ text: 'In for four, hold for four, out for eight.', style: 'narr' });
    await io.effects(applyEffects({ m: { energy: -12, stress: 2 } }, game.ctx()));
  } else took = true;
  if (took) {
    await io.line({ text: 'The first can goes down right there at the machine, cold enough to hurt your gums. You stop counting after that.', style: 'narr' });
    await io.effects(applyEffects({ m: { alcohol: 8, stress: -6, energy: -10, money: -3000 } }, game.ctx()));
    game.log(`A craving took the day. You meant to ${meant}.`);
  }
  await io.sceneEnd({});
  return took;
}

// Before the gate: a drink muffles the noise. Returns true if she drank.
export async function raceDayDrink(game, io, race, applyEffects) {
  const s = game.state;
  const sensitive = s.traits.some((t) => game.content.traits[t]?.race?.noiseSensitivity) && !s.traits.some((t) => game.content.traits[t]?.race?.noiseImmune);
  if (!sensitive || s.m.alcohol < 20) return false;
  await io.sceneStart({ id: 'sys.flask', title: 'THE FLASK', sub: race.name, card: false, kind: 'system' });
  await io.line({ text: 'The stand is filling up. You can already hear it in your teeth.', style: 'narr' });
  await io.line({ text: 'There’s a flask in the side pocket of your bag, full of cheap shōchū, which is basically Japanese vodka. It would help the noise problem.', style: 'dim' });
  const idx = await io.choose({ prompt: null, options: [
    { text: 'Two mouthfuls.', hint: 'Much less noise this race. Someone might notice.' },
    { text: 'Leave it in the bag.' },
  ] });
  let drank = false;
  if (idx === 0) {
    drank = true;
    s.raceDrink = true;
    await io.line({ text: 'It burns going down, then it’s warm, then it’s quiet, and the whole crowd seems to take a few steps back from you.', style: 'narr' });
    const lines = applyEffects({ m: { alcohol: 6 } }, game.ctx());
    const seen = noticeRolls(game, 'race');
    if (seen.length) {
      lines.push(...suspect(game, seen, 2));
      lines.push(...applyEffects({ m: { standing: -2, ...reaction(game, 'raceDrinkSeen') } }, game.ctx()));
      game.log(`Seen drinking before the ${race.name}.`);
    }
    await io.effects(lines);
  } else {
    await io.line({ text: 'You zip the pocket shut and keep your hand on it until they call you to the gate.', style: 'narr' });
    await io.effects(applyEffects({ stats: { willpower: 2 } }, game.ctx()));
  }
  await io.sceneEnd({});
  return drank;
}
