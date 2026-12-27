// The humming (Agnes Khan's horror; docs/khan/HORROR17.md, HORROR18.md). Godolphin's. It's in the wall by her bed, and she follows it until she's on the other side of that wall. If it's kept her (how: 'lost'), it's been her the whole time, and everybody's awake.
import { night, home } from '../act1.js';
import { seedOf, dice, had } from '../../horror_mech.js';

export default {
  id: 'khan.hor.lullaby', title: 'TONIGHT', sub: 'Twenty to three', card: true,
  finds: { radio: 'A radio, inside the wall. There weren’t any batteries in it.', fish: 'A fish as long as your arm. It went by behind a hole in the wall, through somebody’s bedroom.', sock: 'Your other sock, inside the wall. Somebody had washed it.' },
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
      { widget: 'lullaby', spec: { seed: seedOf(ctx.game, 'lullaby'), away, bot: (q) => (q() < 0.72 ? { how: 'won', back: Math.floor(q() * 4) } : { how: 'lost', back: 4 }) },
        done: (c, res) => { const gone = home(c).room === 'kitchen'; return res?.how === 'lost' ? [
          { fx: 'silence' },
          gone ? 'Somebody’s banging on the wall. It’s the priestess, with the handle of a broom, and you’re in your bed in the back room with the light on.' : 'Everybody’s banging on the walls. You’re in your bed with the light on, and you can hear the girls next door, and the ones across the hall, and somebody upstairs with a shoe.',
          gone ? '“Agnes,” she says through the wall. “Please.”' : '“Khan!” It’s coming from all of them. “Shut up!”',
          'player: What? I was asleep!',
          gone ? 'She says that you’ve been humming for two hours. It’s lovely, but it’s twenty to five in the morning, and she’s got to be up at six.' : 'They say that you’ve been humming for two hours. It’s lovely, but it’s twenty to five in the morning, and it’s been getting louder.',
          'player: That wasn’t me!',
          'You put your hand over your mouth to be sure, and it’s quiet. You keep it there until you can hear that they’ve gone back to bed.',
          { text: 'Your throat hurts. There’s plaster under your fingernails, and you’ve only got one sock on.', style: 'dim' },
        ] : [
          { fx: 'silence' },
          'You’re in bed. You’ve got plaster in your hair, and there are splinters in your sleeve.',
          'You lie down with your back to the wall. After a while it starts again, very quietly, and you can feel it between your shoulder blades.',
          'player: You’re flat.',
          'It stops. Then it goes back and does that part again.',
          'You’re nearly asleep when you notice that you’re singing along. You know all of the words.',
        ]; } },
    ].filter(Boolean);
  },
};
