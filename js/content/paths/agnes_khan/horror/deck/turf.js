// The race that goes indoors (Agnes Khan's horror; docs/khan/HORROR18.md §4). Darley’s.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

// Where she was when they caught up with her, the way that the board has it.
const AT = { foyer: 'by the shoe shelves', up: 'on the stairs', pool: 'in the swimming pool', chairs: 'in front of the stand', gym: 'in the gym', plain: 'in the gate', o1: 'on the ceiling', dorm: 'outside her own room', big: 'on the last bend', big2: 'on the last bend' };
export default {
  id: 'khan.hor.turf', title: 'TONIGHT', sub: 'The academy’s own course', card: true,
  finds: { shoes: 'Your own running shoes, on the shelf by the door. You had them on.', card: 'The card for the race. You were number 1, and the other eleven didn’t have names.', clipboard: 'A clipboard on the foot of your bed. “Bed 214. Khan, A. Ran in the corridors. There’s grass in her bed.”' },
  beats: (ctx) => [
    ...night(ctx, 'They’re all away but one'),
    'There’s a trial race tonight. It’s only twelve girls on the academy’s own course, on the grass, with the lights on, but there’s a list for it, and your name’s been on that for two weeks.',
    'You’re almost happy about it. A race is a race, and you know what to do in one.',
    'You’re in the first stall, next to the rail. The others have gone in already, and you can’t see any of them from in here. You say good evening to number two, and you don’t get an answer.',
    'There’s a 1 on the stall over your head. There’s supposed to be one on your shirt, too, and they’ve forgotten to give it to you.',
    'player: Hey! I haven’t got a number!',
    'The loudspeaker on the stand crackles.',
    { widget: 'turf', spec: { seed: seedOf(ctx.game, 'turf'), own: home(ctx).room === 'dorm', bot: (r) => (r() < 0.72 ? { how: 'won', by: 3 + Math.floor(r() * 8), wrong: 1, obeyed: 16, took: 480 } : { how: 'lost', by: 0, wrong: 2, obeyed: 6, took: 320, at: Object.keys(AT)[Math.floor(r() * 9)] }) },
      done: (c, res) => { const own = home(c).room === 'dorm'; const by = res?.by || 1; return res?.how === 'lost' ? [
        { fx: 'silence' },
        'You wake up in your bed. You’re lying on your front, and you’ve got both hands on the back of your head.',
        { text: '12th of 12 · AGNES KHAN', style: 'sys' },
        `That’s on the board downstairs. There’s a note next to it, and it says that you fell over ${AT[res.at] || 'in the corridor'}.`,
        'player: I didn’t fall over! They ran over me!',
        'There’s a bruise between your shoulders. You have to use two mirrors to see it. It’s from a shoe, and you can count the nails.',
        { text: 'You look at all of the shoes on the shelf by the door before you go to class. They’re clean.', style: 'dim' },
      ] : [
        { fx: 'silence' },
        own ? 'You lie down in your kit, with your shoes on, and you’re asleep before you’ve got the blanket over you.' : 'It’s your old bed, from when you still lived here. You lie down on it in your kit, with your shoes on, and you’re asleep before you’ve got the blanket over you.',
        '--',
        { text: '1st of 12 · AGNES KHAN', style: 'sys' },
        `That’s on the board downstairs in the morning. It says that you won by ${by === 1 ? 'a length' : `${by} lengths`}. The other eleven lines are empty.`,
        'player: Then who the fuck was I running away from?',
        own ? 'There’s grass in your sheets when you make your bed. It’s been cut, and it’s still wet.' : 'You wake up where you live now, and there’s grass in your sheets. It’s been cut, and it’s still wet.',
        'You go out and have a look at the corridor. The floor’s clean, and it’s dry.',
        { text: 'You only find the number when you take your shirt off. It’s pinned to the back of it, and it’s a 1.', style: 'dim' },
      ]; } },
  ],
};
