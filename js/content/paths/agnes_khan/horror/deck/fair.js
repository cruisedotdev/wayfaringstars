// The day before the fair (Agnes Khan's horror; docs/khan/HORROR18.md). Nobody's. She's gone back for her jacket, and the school's half decorated, and then it's all cardboard, and so's the street. At the end she's in
// her own room, wherever that is by now, and she knocks on the wall next to her bed, and it's a wall.
import { night, season, home } from '../act1.js';
import { seedOf, hor } from '../../horror_mech.js';

export default {
  id: 'khan.hor.fair', title: 'TONIGHT', sub: '{date}', card: true,
  finds: { paper: 'An entrance exam with your name on it, pinned to the back of a set. 31 out of 200.', tape: 'The school band, on a tape. It always stops in the same place.', model: 'The school, made out of shoeboxes, and a little cardboard girl who’s going home.' },
  beats: (ctx) => { const at = home(ctx); const { expelled } = ctx.game.state.flags; return [
    ...night(ctx, 'Tonight'),
    expelled ? 'Tomorrow’s the school fair. You’ve been expelled, but they needed people who can paint, and they haven’t said anything about it. You’ve been painting since three, and it’s almost ten now, and you’re the last one out.' : 'Tomorrow’s the school fair. You’ve been painting since three, and it’s almost ten now, and you’re the last one out.',
    season(ctx) === 'summer' ? 'You’re at the gate when it starts to rain. Your jacket’s still upstairs, in the art room.' : 'You’re at the gate when you notice how cold you are. Your jacket’s still upstairs, in the art room.',
    'They’ve joined all of the classrooms together for tomorrow, so you have to go through the others to get to it.',
    'player: The lights are still on. It’s only a jacket.',
    { widget: 'fair', spec: { seed: seedOf(ctx.game, 'fair'), room: at.room, look: { otherBed: (hor(ctx.game).given || []).includes('luft') || !at.mine ? 'stripped' : 'made' }, bot: () => null }, done: at.room === 'kitchen' ? [
      'You sit down on the bench by the stove. There’s gray paint on your knuckles.',
      'player: I was painting with blue.',
      { prompt: 'There’s a wall behind the bench.', choice: [
        { text: 'KNOCK ON IT', then: [{ fx: 'snd', name: 'knock', v: 0.5, rate: 0.72 }, 'It’s a wall. You knock on it again, higher up, and then next to the window, and then on the floor.', 'The priestess opens the door in her nightgown.', 'priestess: Is somebody there?', 'player: I’m testing your wall!', 'priestess: And?', 'player: It’s a good wall!', 'She looks at the wall, and then she looks at you, and she goes back to bed. She leaves the door open.'] },
        { text: 'GO TO SLEEP', then: ['You lie down with your back against it. It’s cold, and it doesn’t move.', 'You leave the light on.'] },
      ] },
    ] : [
      'You sit down on your bed. There’s gray paint on your knuckles.',
      'player: I was painting with blue.',
      { prompt: 'There’s a wall next to the bed.', choice: [
        { text: 'KNOCK ON IT', then: [{ fx: 'snd', name: 'knock', v: 0.5, rate: 0.72 }, 'It’s a wall. You knock on it again, higher up, and then next to the window, and then on the floor.', { fx: 'snd', name: 'thump', v: 0.7 }, 'Somebody hits it from the other side, twice, and yells at you to shut the fuck up.', 'player: You shut up! I’m checking if you’re real!', 'You get told where you can put your checking. It takes her a while, and you listen to all of it with your ear on the wall.'] },
        { text: 'GO TO SLEEP', then: ['You lie down with your back against it. It’s cold, and it doesn’t move.', 'You leave the light on.'] },
      ] },
    ] },
    { fx: 'silence' },
  ]; },
};
