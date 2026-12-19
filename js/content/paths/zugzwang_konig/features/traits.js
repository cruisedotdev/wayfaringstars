// Zugzwang König, round three (docs/konig/PLAN.md §5, 144): the traits she can earn. (Beloved of the
// Institute is features/institute.js's.) How each is earned is checked at the end of every turn:
//   Grandmaster   8 motions won                    she sees how every house will vote (committee.js back())
//   Cold Blood    12 clean heartbeats               fewer, slower heartbeats (index.js heart.calm)
//   Hollow        4 turns in a row at Pressure 90+  Pressure can't end her, no heartbeats (heart.off),
//                                                   bonds and relief at half; lifts under Pressure 40
//   Feared        ruling hard, 4 times (kp.hard: leverage spent, orders to Zange, the leash)
//                                                   houses under 25% stop voting against her; House
//                                                   Business gives less (committee.js / mech.js)
//   Sleepless     6 nights out in 12 turns          some days one more action (path.extraAction);
//                                                   stress never under 25; lifts after 8 turns with no night out
import { SeededRNG } from '../../../../engine/rng.js';

const has = (game, id) => game.state.traits.includes(id);

export const traitDefs = {
  k_grandmaster: {
    name: 'Grandmaster',
    kind: 'gift',
    desc: 'You’ve won enough votes to read the room like a board. Before every motion you see how each house will vote.',
  },
  k_coldblood: {
    name: 'Cold Blood',
    kind: 'gift',
    desc: 'Your heart doesn’t run away from you any more. Heartbeats come slower, with fewer beats.',
  },
  k_hollow: {
    name: 'Hollow',
    kind: 'scar',
    desc: 'You sat at the edge long enough that you stopped feeling it. Pressure can’t break you and your heart stays quiet, but bonds grow half as fast and nothing eases you more than half as much. It lifts if Pressure ever gets under 40.',
    mods: { bondGain: 0.5, relief: { pressure: 0.5, stress: 0.5 } },
  },
  k_feared: {
    name: 'Feared',
    kind: 'scar',
    desc: 'The houses have seen what you do to people who cross you. Houses under 25% no longer vote against you, but House Business gets you less.',
  },
  k_sleepless: {
    name: 'Sleepless',
    kind: 'scar',
    desc: 'You’ve stopped sleeping properly. Some days you get one more thing done, but your stress never drops under 25. It goes after eight turns without a night out.',
  },
};

// How hard she's ruled: leverage spent (features/intrigue.js adds to kp.hard), the people she's had
// Zange put out of racing, Zange on the leash.
export function hardness(game) {
  const s = game.state;
  const sics = Object.keys(s.flags).filter((k) => k.startsWith('sic_') && s.flags[k]).length;
  return (s.kp?.hard || 0) + sics + (s.flags.zWithKonig ? 1 : 0);
}

function grant(game, id, text) {
  const s = game.state;
  if (has(game, id)) return null;
  game.notice(`${traitDefs[id].name}. ${text}`, 'big');
  return { traits: { add: [id] } };
}
function lift(game, id, text) {
  if (!has(game, id)) return null;
  game.notice(text, 'good');
  return { traits: { remove: [id] } };
}

function turnEnd(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return null;
  const kp = (s.kp ||= {});
  const out = { traits: { add: [], remove: [] } };
  const take = (e) => { if (!e) return; out.traits.add.push(...(e.traits.add || [])); out.traits.remove.push(...(e.traits.remove || [])); };
  // Grandmaster.
  const won = (kp.motions || []).filter((m) => m.won).length;
  if (won >= 8) take(grant(game, 'k_grandmaster', 'Eight motions carried. From now on you see how each house will vote before you choose a side.'));
  // Cold Blood.
  if ((s.heart?.clean || 0) >= 12) take(grant(game, 'k_coldblood', 'Twelve clean heartbeats. They come slower now, and fewer.'));
  // Hollow: four turns running at 90+.
  const p = s.m.pressure ?? 0;
  kp.hollowRun = p >= 90 ? (kp.hollowRun || 0) + 1 : 0;
  if (kp.hollowRun >= 4) take(grant(game, 'k_hollow', 'You’ve been at the edge for two months and you can’t feel it any more.'));
  if (has(game, 'k_hollow') && p < 40) take(lift(game, 'k_hollow', 'Hollow lifts. You can feel things again, and it’s worse than you remembered.'));
  // Feared.
  if (hardness(game) >= 4) take(grant(game, 'k_feared', 'The houses have stopped arguing with you to your face.'));
  // Sleepless: the nights out (afterAction counts them).
  const nights = (kp.nights || []).filter((t) => s.absTurn - t < 12);
  kp.nights = nights;
  if (nights.length >= 6) take(grant(game, 'k_sleepless', 'Six nights out in six months. You don’t really sleep any more.'));
  if (has(game, 'k_sleepless') && !nights.some((t) => s.absTurn - t < 8)) take(lift(game, 'k_sleepless', 'Sleepless lifts. You slept nine hours last night.'));
  if (has(game, 'k_sleepless') && (s.m.stress ?? 0) < 25) s.m.stress = 25;
  if (!out.traits.add.length && !out.traits.remove.length) return null;
  return out;
}

function afterAction(game, sel) {
  const s = game.state;
  if (sel.action === 'outing' && sel.dest === 'night') (s.kp ||= {}).nights = [...(s.kp.nights || []), s.absTurn];
  return null;
}

export default {
  traitDefs,
  hooks: { turnEnd, afterAction },
  rules: [
    // Hollow: Pressure can't end her (before the end checks).
    { id: 'konig.trait.hollowFloor', trigger: 'turnEnd', quiet: true, when: { all: [{ trait: 'k_hollow' }, { meter: 'pressure', gte: 100 }] }, do: { fn: (ctx) => { ctx.game.state.m.pressure = 99; } } },
  ],
  // Sleepless: one more action on about a third of days.
  extraAction: (game) => has(game, 'k_sleepless') && new SeededRNG(`sleepless-${game.state.seed}-${game.state.absTurn}`).next() < 0.35,
};
