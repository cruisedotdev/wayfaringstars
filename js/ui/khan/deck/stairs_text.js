// What's said on the staircase, and the staircase in words (Agnes Khan's horror; docs/khan/HORROR18.md). stairs.js is the one that can be walked.
//
//   SAYS: Khan, and she whispers it     TELLS: what there is to hear and to see, for whoever can't     GOALS: what's at the top of the screen     stairsText(io, spec) → { still, tried }
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { stage } from '../nights.js';
import { flatWhisper } from '../whisper.js';
import { flatGoal } from '../goal.js';
import { recall } from '../recall.js';
import { plan, floorsTo, LAMP, HALL, END } from './stairs_plan.js';

export const SAYS = {
  kitchen: 'Who locks a fucking kitchen?', brick: 'Who the fuck bricks up a door?', call: 'That’s this staircase.', drop: 'Hey! You dropped something!', big: 'Oh, fuck off.',
};
export const TELLS = {
  first: 'There are steps above you. They come down whenever yours do.', stop: 'You stop, and they stop. It takes them one more step.', wait: 'They’ve stopped again.', by: 'They go past you, and on down.', line: 'Somebody’s going down some stairs on the other end. They’re barefoot.',
  rope: 'A bag’s coming down the gap on a rope.', rise: 'Somebody’s coming up the stairs.', next: 'They’ve stopped right next to you, and they’ve put something down.', locked: 'It’s locked.',
};
const Floors = (n) => (n === 1 ? 'One floor' : `${n} floors`);
export const GOALS = {
  water: 'Go down to the kitchen. It’s one floor.', carton: 'Take the milk down to the garbage. It’s one floor.', stand: 'Stand still, and let them go past you.', hall: 'Go on down to the kitchen.', door: 'Open the kitchen door.',
  light: (n) => `Go down to the light. ${Floors(n)} to go.`, on: (n) => `Go on down to the kitchen. ${Floors(n)} to go.`,
};

// ───────────────────────── in words ─────────────────────────
const SKY = { up: 'There’s a window, and it’s snowing out there. The snow’s going up.', sun: 'There’s a window, and the sun’s shining in. There’s a clothesline out there. It’s a quarter past two at night.', rain: 'There’s a window, and it’s pouring. It was twenty below when you went to bed.', buried: 'There’s a window, and there’s snow behind it almost all the way up.' };
export function stairsText(io, spec = {}) {
  return new Promise((resolve) => {
    const R = plan(spec.seed || 1); const why = spec.why === 'carton' ? 'carton' : 'water'; const root = stage(io, 'room'); const top = h('div'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(top, win('THE STAIRS', [say, acts])); const res = { still: false, tried: 0 }; let stood = 0;
    const W = (k) => flatWhisper(SAYS[k]); const step = (v = 0.6, n = 'stairsfoot') => snd.play(n, { v }); const show = (goal, lines, list) => { clear(top); clear(say); clear(acts); const g = flatGoal(goal); if (g) top.append(g); say.append(...lines.filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...list.filter(Boolean).map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const light = (i) => GOALS.light(floorsTo(R, i, i < LAMP ? LAMP : END)); const num = (i) => (R.num[i] == null ? 'There’s a white square next to the door, and there’s no number on it.' : `The number next to the door is ${R.num[i]}${R.turned === i ? ', and it’s upside down' : ''}.`);
    const brick = (goal, on) => [res.tried ? 'TRY THIS DOOR, TOO' : 'TRY THE DOOR', () => { res.tried += 1; recall.find('stairs', 'brick'); snd.play('open', { v: 0.7 }); show(goal, ['It opens. There’s a meter of floor behind it, and then there’s a brick wall.', W('brick')], [['GO DOWN', on]]); }];
    // One floor after the other. go(k): the k-th of these.
    const go = (k) => { snd.play('stairsbare', { v: 0.5 }); scenes[k](() => go(k + 1)); }; const past = (goal, before, waits, by, after, next) => show(goal, before, [['STAND STILL', () => { stood += 1; step(0.5); show(goal, waits, [['KEEP STANDING STILL', () => { step(0.9); show(null, by, [['GO DOWN', next]]); }]]); }], ['GO DOWN', () => { step(0.9); show(null, after, [['GO DOWN', next]]); }]]);
    const scenes = [
      (on) => show(GOALS[why], ['You’re on the stairs, on the second floor. You didn’t put any shoes on for one floor, and the steps are cold.', 'There’s a folding gate across the stairs that go up, and it’s shut for the night. You lean over the rail. There’s a light on at the bottom.'], [['GO DOWN', on]]),
      (on) => show(GOALS[why], ['The number next to the door is 1, and this is the kitchen. It’s dark behind the glass.', 'There’s a piece of cardboard taped up next to it. Somebody’s drawn a pot on it, and an arrow that goes on down the stairs.'], [['TRY THE DOOR', () => { res.tried += 1; snd.play('rattle', { v: 0.6, take: 1 }); show(light(2), [W('kitchen')], [['GO DOWN', on]]); }], ['GO DOWN', on]]),
      (on) => show(light(4), [num(4), TELLS.first], [['GO DOWN', on], ['STAND STILL', () => { step(0.4); show(light(4), [TELLS.stop], [['GO DOWN', on]]); }]]),
      (on) => past(GOALS.stand, ['The steps above you start again without you, and they’re coming down.'], ['You put your back against the wall. They’re coming down one step at a time, and they’re barefoot, too.'], ['They go past you, and on down. You could have touched them, and you couldn’t see anybody.'], ['They don’t wait for you. They come down faster than you do, and they go past you on the stairs. You can’t see anybody.'], on),
      (on) => show(light(6), [num(6), 'The banister on the last flight was made of wood, with a big round knob on it. The rest of them are iron.'], [['GO DOWN', on], R.brick === 6 && brick(light(6), on)]),
      (on) => show(light(8), ['There’s a carpet on the next landing, and there’s a telephone on the wall. You can’t hear your own feet on the carpet.'], [['PICK UP THE PHONE', () => { recall.find('stairs', 'phone'); snd.play('handset', { v: 0.9, take: 0 }); show(light(8), [TELLS.line, 'They stop when you’re about to say something.', W('call')], [['HANG UP', on]]); }], ['GO DOWN', on]]),
      (on) => show(GOALS.on(4), ['This is the bottom. There’s a desk lamp on two crates here, and somebody’s left it on. There’s a doorway next to it, and there are more stairs behind that.'], [['GO DOWN', on]]),
      (on) => show(GOALS.on(3), ['It’s a narrow staircase with wallpaper, and it goes around a wall. One flight’s so steep that you hold on to the rail with both hands. The next one’s so shallow that you keep stepping too far.'], [['GO DOWN', on]]),
      (on) => show(GOALS.on(2), ['A mandarin comes down the stairs, one step after the other. It rolls past your feet, and it stops at the bottom.', W('drop')], [['GO DOWN', on]]),
      (on) => show(GOALS.on(1), ['The next flight goes up. There’s a door at the top of it.'], [['OPEN THE DOOR', on]]),
      (on) => { snd.play('open', { v: 0.6 }); show(GOALS.hall, ['It’s somebody’s hallway. There’s a lamp on, and there’s another door.'], [['LOOK AROUND', () => show(GOALS.hall, ['There are pencil lines on the wall, one for each birthday. The last one’s over the top of the door.', 'There are two pairs of shoes on the floor. You put your foot next to one of them, and it’s your size.'], [['OPEN THE OTHER DOOR', on]])], ['OPEN THE OTHER DOOR', on]]); },
      (on) => show(light(HALL), ['You’re at the top of a huge staircase. You could drive a car down the gap in the middle. There’s a light at the bottom, and it’s a long way down.', W('big')], [['GO DOWN', on]]),
      (on) => show(light(20), [num(20), SKY[R.panes[19]]], [['GO DOWN', on], R.brick === 20 && brick(light(20), on)]),
      (on) => show(light(22), [SKY[R.panes[21]], TELLS.rope], [['LOOK AT THE BAG', () => { recall.find('stairs', 'bag'); show(light(22), ['It’s a shopping net. There are six mandarins in it, and a carton of milk. It goes on down without you.'], [['GO DOWN', on]]); }], ['GO DOWN', on]]),
      (on) => show(light(24), [num(24), SKY[R.panes[23]]], [['GO DOWN', on], R.brick === 24 && brick(light(24), on)]),
      (on) => show(light(27), ['There’s a window here with a curtain, and a rubber plant, and an ordinary night outside.'], [['GO DOWN', on]]),
      (on) => past(GOALS.stand, ['The lamp at the bottom goes off. Then the one above it goes off, and the one above that, until there’s only yours, and it isn’t much.', TELLS.rise], ['The steps come up to you, one at a time. They’ve stopped right next to you, and they’ve put something down. You can hear the bag.'], ['After a while they pick it up again, and they go on up.', 'The lamps come back on, one floor at a time.'], ['You go down to meet them, and they go past you in the dark, and on up.', 'The lamps come back on, one floor at a time.'], on),
      () => show(GOALS.door, ['The number next to the door is 1, and there’s light behind the glass.', 'There’s a bag on the floor next to it, with a rope on it that goes all the way up. It’s a shopping net, with six mandarins in it, and a carton of milk.'], [['OPEN THE DOOR', () => { recall.find('stairs', 'bag'); snd.play('open', { v: 0.8 }); res.still = stood > 1; clear(io.stage); resolve(res); }]]),
    ];
    scenes[0](() => go(1));
  });
}
