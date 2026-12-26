// The day before the fair (Agnes Khan's horror; docs/khan/HORROR17.md §5). Nobody's. She's gone back for her jacket, and the school's full of cardboard. At the end she's in her own room,
// and she knocks on the wall next to her bed. When she's got somewhere else to live by now, it's her old one.
import { night, season, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.fair', title: 'TONIGHT', sub: '{date}', card: true,
  beats: (ctx) => [
    ...night(ctx, 'Tonight'),
    ctx.game.state.flags.expelled ? 'Tomorrow’s the school fair. You’ve been expelled, but they needed people who can paint, and they haven’t said anything about it. You’ve been painting since three, and it’s almost ten now, and you’re the last one out.' : 'Tomorrow’s the school fair. You’ve been painting since three, and it’s almost ten now, and you’re the last one out.',
    season(ctx) === 'summer' ? 'You’re at the gate when it starts to rain. Your jacket’s still upstairs.' : 'You’re at the gate when you notice how cold you are. Your jacket’s still upstairs.',
    'They’ve joined all of the classrooms together for tomorrow, so you have to go through the others to get to it.',
    'player: The lights are still on. It’s only a jacket.',
    { widget: 'fair', spec: { seed: seedOf(ctx.game, 'fair'), bot: () => null }, done: (c) => [
      'You hang your jacket up and sit down on your bed. There’s gray paint on your knuckles.',
      ...(home(c).mine ? [] : ['It’s your old bed, in Room 214. You don’t live here any more, but you went up the stairs without thinking about it.']),
      'player: I was painting with blue.',
      { prompt: 'There’s a wall next to the bed.', choice: [
        { text: 'KNOCK ON IT', then: [{ fx: 'snd', name: 'cardknock', v: 0.9 }, 'It sounds the way the corridor did, and the wall moves a little.', 'You move the pillow to the other end of the bed.'] },
        { text: 'GO TO SLEEP', then: ['You lie down with your back against it. When you breathe in, it moves.'] },
      ] },
    ] },
    { fx: 'silence' },
  ],
};
