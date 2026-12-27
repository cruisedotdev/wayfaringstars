// Musical chairs (Agnes Khan's horror; docs/khan/HORROR17.md, HORROR18.md). Darley’s.
import { night, home } from '../act1.js';
import { seedOf, had } from '../../horror_mech.js';

export default {
  id: 'khan.hor.chairs', title: 'TONIGHT', sub: 'The assembly hall', card: true,
  finds: { line: 'A white line and the number 27, painted on the floor under the chairs.', plug: 'The loudspeaker’s plug, lying on the floor.' },
  beats: (ctx) => {
    const away = home(ctx).room === 'kitchen'; const f = ctx.game.state.flags;
    return [
      ...night(ctx, 'Please sit down'),
      away ? 'There’s only cold water at the church, so you’ve come over to the Academy for a shower, and somebody’s locked the gate while you were in it. You lie down on a sofa in the staff corridor. There’s music playing somewhere.' : 'You’ve been in bed since ten, and somebody’s playing music downstairs.',
      had(ctx.game, 'n1') ? 'It’s the jingle from the tapes. It gets to the end and starts again.' : 'It’s a jingle, about ten seconds of it. It gets to the end and starts again.',
      away ? 'It’s coming from the assembly hall, two doors down.' : 'It’s coming out of the assembly hall. They hang the loudspeaker in there for the big races, and somebody must have left it on.',
      f.expelled ? 'They threw you out of here, so you shouldn’t be making any noise. You put up with it for an hour.' : 'You put up with it for an hour. You’ve got a run at six.',
      'So you go to switch it off, without your boots, because it won’t take a minute.',
      { widget: 'chairs', spec: { seed: seedOf(ctx.game, 'chairs'), bot: () => null } },
      { fx: 'silence' },
      away ? 'You open them again, and you’re sitting on the bench by the stove in Fuchū.' : 'You open them again, and you’re sitting on the edge of your bed.',
      'You can’t have climbed down. You’d remember that.',
      away ? 'It’s an ordinary bench. Your feet don’t touch the floor.' : 'It’s an ordinary bed. Your feet don’t touch the floor.',
      'Then they do, and the boards are cold.',
      'You put your hand on the place next to you before you lie down, to see if it’s warm.',
    ];
  },
};
