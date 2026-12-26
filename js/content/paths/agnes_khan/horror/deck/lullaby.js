// The humming (Agnes Khan's horror; docs/khan/HORROR17.md). Godolphin's. It's in the wall by her bed, and she follows it until she's on the other side of that wall.
import { night, home } from '../act1.js';
import { seedOf, dice, had } from '../../horror_mech.js';

export default {
  id: 'khan.hor.lullaby', title: 'TONIGHT', sub: 'Twenty to three', card: true,
  beats: (ctx) => {
    const away = home(ctx).room === 'kitchen'; const r = dice(ctx.game, 'lullaby lines'); const one = (l) => l[Math.floor(r() * l.length)];
    return [
      ...night(ctx, 'You know this one'),
      away ? 'The stove’s out, so the priestess has put you in the back room for tonight.' : null,
      'Somebody’s humming.',
      one(['You think that it’s the pipes, and then it gets to the second line.', 'You think that it’s somebody’s radio, but there aren’t any ads.', 'You think that you’re doing it yourself. You put your hand over your mouth, and it goes on.']),
      'It’s coming out of the wall next to your bed. When you put your palm on the plaster, you can feel it buzz.',
      'You’ve known this tune since before you could talk. You don’t know who you got it from.',
      had(ctx.game, 'story') ? 'If this is one of those girls with the candles, she’s going to be sorry.' : null,
      'It starts moving along the wall, toward the door. You get up and go after it.',
      { widget: 'lullaby', spec: { seed: seedOf(ctx.game, 'lullaby'), away, bot: (q) => ({ back: q() < 0.4 ? 1 : 0 }) } },
      { fx: 'silence' },
      'You’re in bed. You’ve got plaster in your hair, and there are splinters in your sleeve.',
      'You lie down with your back to the wall. After a while it starts again, very quietly, and you can feel it between your shoulder blades.',
      'player: You’re flat.',
      'It stops. Then it goes back and does that part again.',
      'You’re nearly asleep when you notice that you’re singing along. You know all of the words.',
    ].filter(Boolean);
  },
};
