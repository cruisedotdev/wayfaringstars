// Eejee's commands (docs/khan/PLAN.md §1, 26–36): now and then one button on the hub, or one option in a
// scene, is lit yellow with words popping in and out of it. Obeying pleases Eejee and the goddess who
// asked; ignoring it does the opposite and raises Heresy. Nothing says which goddess it was.
//
// A command: { id, god, kind: 'ordinary' | 'cruel' | 'cost' | 'help', sel, when(game), words, ok, no, do }
//   sel   what lights up: { action, stat | target | dest } (the hub) or { evening: id } (the evening)
//   ok/no the note when she's obeyed or ignored · do  extra effects of obeying
import { SeededRNG } from '../../../engine/rng.js';
import { presence } from '../../../engine/conditions.js';
import { friendLevel, partnersThisTurn } from '../../../engine/actions.js';
import { GOD, kh, target, tier, oathOf } from './mech.js';

const here = (game, id) => !!game.state.bonds[id]?.met && presence(game, id).here;
const train = (stat, words, extra = {}) => ({ id: `train.${stat}`, god: 'byerley', kind: 'ordinary', sel: { action: 'train', stat }, when: (g) => !g.state.injury && g.state.m.energy >= 35, words, ...extra });
const see = (id, words, extra = {}) => ({ id: `see.${id}`, god: 'godolphin', kind: 'ordinary', sel: { action: 'social', target: id }, when: (g) => here(g, id) && !(g.path.socialGate?.[id] && id === 'zange' && !g.state.flags.zWithKhan), words, ...extra });

const atChurch = (g) => !!g.state.flags.churchFound && g.state.flags.kHome !== 'steppe';
export const COMMANDS = [
  // ── ordinary things ──
  train('speed', ['Run.', 'Eejee says run.', 'Your legs. Now.', 'The First wants to see you run.']),
  train('stamina', ['Longer.', 'Again. Again.', 'Eejee tells me this is the way.', 'Don’t stop at the wall.']),
  train('strength', ['Carry it.', 'Up the hill.', 'Eejee points at the hill.', 'Make the body worthy.']),
  train('willpower', ['Hold it.', 'Longer than it hurts.', 'Sit in the cold.', 'This is prayer too.']),
  train('intelligence', ['Watch her race.', 'Look closer.', 'Eejee says learn them.', 'Know who you’re facing.']),
  train('charisma', ['Speak.', 'They have to listen to you.', 'Louder.', 'Eejee likes your voice.']),
  see('flora', ['She misses you.', 'Go and see your cousin.', 'Family.', 'Eejee points down the hall.']),
  see('flight', ['Go and look at the wings.', 'Family.', 'She’s alone again.', 'Eejee says go.']),
  see('luft', ['Look at her.', 'Go to her.', 'Eejee says she’s awake.', 'She needs you there.'], { when: (g) => here(g, 'luft') }),
  see('caviar', ['She’s afraid. Go.', 'Eejee says be kind.', 'Next door.', 'Knock.']),
  see('eejee', ['Stay with me.', '..!', 'Sit down. Sit with Eejee.', 'Just us.'], { god: 'godolphin' }),
  see('trainer', ['Listen to the old woman.', 'Go to Hisame-sama.', 'Eejee says learn.', 'She sees more than she says.'], { god: 'byerley' }),
  { id: 'rest', god: 'byerley', kind: 'ordinary', sel: { action: 'rest' }, when: (g) => g.state.m.energy < 60, words: ['Lie down.', 'The body is hers. Rest it.', 'Eejee says sleep.', 'Enough.'] },
  { id: 'out.quiet', god: 'darley', kind: 'ordinary', sel: { action: 'outing', dest: 'quiet' }, when: () => true, words: ['Outside.', 'Go where it’s green.', 'Eejee wants the wind.', 'Come and see the sky.'] },
  { id: 'out.town', god: 'darley', kind: 'ordinary', sel: { action: 'outing', dest: 'town' }, when: (g) => g.state.m.money > 15000, words: ['Go and live a little.', 'Go where the people are.', 'Eejee says town.', 'They should see you.'] },
  { id: 'church', god: 'godolphin', kind: 'ordinary', sel: { action: 'path:church' }, when: (g) => atChurch(g), words: ['Fuchū.', 'Come and pray.', 'Eejee tells me this is the way.', 'The candles are lit.'] },
  { id: 'race', god: 'darley', kind: 'ordinary', sel: { action: 'race' }, when: (g, m) => m.raceOpen && g.state.m.energy >= 50, words: ['Run for us.', 'Today.', 'Eejee says today.', 'The gate’s open.'] },
  { id: 'eve.sleep', god: 'byerley', kind: 'ordinary', sel: { evening: 'sleep' }, when: () => true, words: ['Bed.', 'Early.', 'She’s waiting for you.', 'Close your eyes.'] },
  { id: 'eve.call', god: 'godolphin', kind: 'ordinary', sel: { evening: 'call' }, when: () => true, words: ['Call Emee.', 'She’s old. Call her.', 'Eejee says call home.', 'Now.'] },
  { id: 'eve.visit', god: 'godolphin', kind: 'ordinary', sel: { evening: 'visit' }, when: (g) => Object.entries(g.state.bonds).some(([id, b]) => b.met && id !== 'eejee' && here(g, id)), words: ['Don’t sit here alone.', 'Go and knock.', 'Eejee says somebody’s up.', 'Go.'] },

  // ── cruel things ──
  { id: 'push', god: 'darley', kind: 'cruel', weight: 26, sel: { action: 'path:push' }, when: (g) => !!target(g), words: ['Make her hate you.', 'She can take it.', 'Push.', 'Eejee says she’s getting soft.', 'It’s for her.'], ok: 'The light gets so bright you have to squint. They’re proud of you.', no: 'You let her have a nice day. The light goes out.' },
  { id: 'push.b', god: 'byerley', kind: 'cruel', weight: 16, sel: { action: 'path:push' }, when: (g) => !!target(g) && g.bond(target(g)).rivalry < 70, words: ['She’s slacking.', 'Harder.', 'Discipline her.', 'She’ll thank you.', 'Push.'], ok: 'Something behind you stands up straight. You did well.', no: 'You were told to push her, and you didn’t.' },

  // ── things that cost you ──
  { id: 'vigil', god: 'byerley', kind: 'cost', weight: 12, sel: { evening: 'path:vigil' }, when: (g) => g.state.m.energy >= 30 && g.state.flags.churchFound && (g.state.flags.chu_stopped !== 'vigil' || !kh(g).vigils.some((t) => g.state.absTurn - t < 2)), words: ['Stay awake for us.', 'All night.', 'On your knees.', 'Eejee says don’t sleep.'] },
  { id: 'alms', god: 'godolphin', kind: 'cost', weight: 9, sel: { action: 'path:church' }, when: (g) => atChurch(g) && g.state.m.money >= 60000, words: ['Bring your purse.', 'It isn’t your money.', 'Give it back to us.', 'All of it?'], ok: 'You empty your purse into the box before you do anything else.', do: { m: { money: -30000 } } },
  { id: 'fast', god: 'byerley', kind: 'cost', weight: 10, sel: { action: 'train', stat: 'willpower' }, when: (g) => g.state.m.energy >= 55, words: ['Don’t eat today.', 'Empty is clean.', 'Hold it.', 'Eejee says you don’t need it.'], ok: 'You trained on nothing but water. Your hands shake until dark, and the light doesn’t leave you once.', do: { m: { energy: -14, stress: 3 }, stats: { willpower: 8 } } },
  { id: 'cold', god: 'darley', kind: 'cost', weight: 8, sel: { action: 'outing', dest: 'quiet' }, when: (g) => [0, 1, 2, 11].includes(Math.floor(g.state.time.turn / 2)), words: ['Leave your coat.', 'Feel it.', 'The steppe was colder.', 'Eejee says go as you are.'], ok: 'You leave your coat on the hook and walk until you can’t feel your ears.', do: { m: { energy: -10, stress: 2 } } },

  // ── things that really help ──
  { id: 'help.friend', god: 'godolphin', kind: 'help', weight: 16, sel: (g) => { const p = friendAt(g); return p ? { action: 'train', stat: p } : null; }, when: (g) => !g.state.injury && g.state.m.energy >= 40 && !!friendAt(g), words: ['Not alone today.', 'Somebody’s there who likes you.', 'Eejee says this one.', 'Go on.'], ok: 'You wouldn’t have picked it yourself. It was the right place to be.', do: { m: { energy: 6, stress: -4 } } },
  { id: 'help.rest', god: 'byerley', kind: 'help', weight: 30, sel: { action: 'rest' }, when: (g) => g.state.m.energy < 35, words: ['You’ll get hurt.', 'Please lie down.', 'Not today.', 'Eejee’s in front of the door.'], ok: 'You sleep like a stone, and wake up with the blanket pulled up to your chin. You didn’t do that.', do: { m: { energy: 14 } } },
  { id: 'help.calm', god: 'godolphin', kind: 'help', weight: 26, sel: { action: 'outing', dest: 'quiet' }, when: (g) => g.state.m.stress >= 55, words: ['You’re shaking.', 'Come outside.', 'Breathe.', 'Eejee’s got your hand.'], ok: 'The light walks next to you the whole way, on the side where the road is.', do: { m: { stress: -10 } } },
  { id: 'help.race', god: 'darley', kind: 'help', weight: 14, sel: { action: 'race' }, when: (g, m) => m.raceOpen && g.state.m.energy >= 60, words: ['Yours.', 'Nobody’s ready but you.', 'Eejee’s laughing.', 'Go!'], ok: 'They were laughing the entire way round, just out of sight.', do: { mood: 1, m: { money: 40000 } } },
];

// The first facility where somebody close is training today.
function friendAt(game) {
  const ps = partnersThisTurn(game);
  for (const [stat, ids] of Object.entries(ps)) if (ids.some((id) => friendLevel(game, game.bond(id).bond).lv >= 2)) return stat;
  return null;
}

const CHANCE = { 2002: 1 / 6, 2003: 1 / 4, 2004: 1 / 3, 2005: 1 / 2 };

// Once at the start of each turn (hooks.turnStart). A command stands until the day, or the evening, is spent.
export function rollCommand(game) {
  const s = game.state;
  const k = kh(game);
  k.cmd = null;
  if (s.time.phase === 'pre' || s.flags.war || s.flags.horror || s.absTurn < 3) return null;
  const rng = new SeededRNG(`eejee-${s.seed}-${s.absTurn}`);
  // Refused once, Darley asks for nothing nice anymore (PLAN 4); a high Heresy makes them ask more.
  const p = (CHANCE[s.time.year] ?? 0.5) * ((s.m.heresy ?? 0) >= 65 ? 1.35 : 1);
  if (s.absTurn !== 3 && rng.next() >= p) return null;
  const m = { raceOpen: game.content.calendar.byTurn[s.time.turn].length > 0 && !s.injury && s.career.entries.some((e) => e.year === s.time.year && game.content.calendar.byId[e.raceId] && game.content.calendar.byTurn[s.time.turn].some((r) => r.id === e.raceId)) };
  const list = COMMANDS.map((c) => ({ c, sel: typeof c.sel === 'function' ? c.sel(game) : c.sel }))
    .filter(({ c, sel }) => sel && c.id !== k.lastCmd && c.when(game, m));
  if (!list.length) return null;
  const tot = list.reduce((a, { c }) => a + (c.weight ?? 7), 0);
  let r = rng.next() * tot;
  let pick = list[list.length - 1];
  for (const x of list) { r -= x.c.weight ?? 7; if (r <= 0) { pick = x; break; } }
  k.cmd = { id: pick.c.id, god: pick.c.god, sel: pick.sel, abs: s.absTurn };
  k.lastCmd = pick.c.id;
  return k.cmd;
}
export const command = (game) => { const c = game.state.kh?.cmd; return c && c.abs === game.state.absTurn ? c : null; };
const defOf = (id) => COMMANDS.find((c) => c.id === id);

// path.shimmerAt(game, sel) → the words over the button, or null.
export function shimmerAt(game, sel) {
  const c = command(game);
  if (!c) return null;
  const w = defOf(c.id)?.words || ['..!'];
  if (sel.evening) return c.sel.evening === sel.evening ? w : null;
  if (!c.sel.action || c.sel.action !== sel.action) return null;
  if (sel.open) return w;
  return matches(c.sel, sel) ? w : null;
}
const matches = (want, sel) => ['stat', 'target', 'dest'].every((k) => want[k] == null || want[k] === sel[k]);

// What obeying or ignoring does, wherever it was asked (a button, a scene). `size` scales it.
export function verdict(game, god, obeyed, size = 1, extra = null) {
  const k = kh(game);
  const s = game.state;
  k[obeyed ? 'obeyed' : 'ignored'] += 1;
  s.flags.eejeeObeyed = k.obeyed;
  s.flags.eejeeIgnored = k.ignored;
  const m = GOD[god]?.m;
  const eff = obeyed
    ? { m: { heresy: -3 * size, ...(m ? { [m]: 1.6 * size } : {}) }, bond: { eejee: Math.round(3 * size) } }
    : { m: { heresy: Math.round((s.time.year >= 2004 ? 7 : 5) * size), ...(m ? { [m]: -2.4 * size } : {}) }, bond: { eejee: -Math.round(3 * size) } };
  return extra && obeyed ? [extra, eff] : eff;
}

const OK = ['Eejee’s light goes soft, and follows you around for the rest of the day.', 'The light settles on your shoulder. They’re happy with you.', 'The yellow at the edge of your eye warms up, and stays.'];
const NO = ['The light goes out. You can feel them looking at you.', 'You act like you didn’t see it. The room gets a little colder.', 'Eejee keeps pointing for a while, then stops.'];
const line = (game, list) => list[(game.state.absTurn + game.state.seed) % list.length];

function settle(game, c, obeyed) {
  const d = defOf(c.id) || {};
  kh(game).cmd = null;
  const eff = verdict(game, c.god, obeyed, d.kind === 'cruel' || d.kind === 'cost' ? 1.2 : 1, d.do);
  return [{ note: (obeyed ? d.ok : d.no) || line(game, obeyed ? OK : NO) }, ...[].concat(eff)];
}
// hooks.afterAction
export function afterAction(game, sel) {
  const c = command(game);
  if (!c || !c.sel.action) return null;
  return settle(game, c, c.sel.action === sel.action && matches(c.sel, sel));
}
// The evening's command, settled before the dream (rites.js night). → effects or null
export function afterEvening(game, ev) {
  const c = command(game);
  if (!c?.sel.evening || !ev) return null;
  return settle(game, c, ev.action === c.sel.evening || (c.sel.evening === 'visit' && ['invite', 'date'].includes(ev.action)));
}

// A choice option with `eejee: 'darley'` (or another goddess, or true) is the one they want.
export function eejeeWords(game, o) {
  if (Array.isArray(o.words)) return o.words;
  return { darley: ['Do it.', 'Be brave.', 'Eejee’s smiling.', 'This one.'], godolphin: ['This is love.', 'Eejee says so.', 'Trust me.', 'This one.'], byerley: ['Obey.', 'That’s an order.', 'Stand up straight.', 'This one.'] }[o.eejee] || ['..!', 'This one.', 'Eejee tells me this is the way.'];
}
export function onEejee(game, o, obeyed) {
  return verdict(game, typeof o.eejee === 'string' ? o.eejee : null, obeyed, 1);
}
export const eejeeMood = (game) => {
  const b = game.bond('eejee').bond;
  return b >= 80 ? 'Eejee’s light is warm, and very close' : b >= 55 ? 'Eejee’s light is steady' : b >= 30 ? 'Eejee’s light comes and goes' : 'Eejee’s light is thin';
};
export { tier, oathOf };
