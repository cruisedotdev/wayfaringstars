// The sea upstairs (Agnes Khan's horror; docs/khan/HORROR18.md). Godolphin’s. It's raining in her room, and only on her bed, so she goes
// up to see what's leaking (ui/khan/deck/sea.js). When she's got somewhere else to live by now, she's only there to get the last of her things.
import { night, home } from '../act1.js';
import { hor, seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.sea', title: 'A LEAK', sub: 'Twenty to four', card: true,
  finds: { chair: 'One of the chairs from the game, standing in the sand by itself. It was facing the water.', kettle: 'A kettle in a room that was lying on its side. It was still warm.' },
  beats: (ctx) => {
    const at = home(ctx); const own = at.room === 'dorm' && at.mine; const given = hor(ctx.game).given || [];
    return [
      ...night(ctx, 'It’s coming through the ceiling'),
      own ? 'You wake up because your feet are wet.' : 'You went to get the last of your things out of your old room tonight. By the time that you’d packed, the last bus had gone, so you slept there. You wake up because your feet are wet.',
      'It’s raining on your bed. You put your washbowl under it, and the bowl’s full before you’ve got your robe on.',
      'There’s nothing upstairs but storage. Somebody must have left a tap running up there.',
      { widget: 'sea', spec: { seed: seedOf(ctx.game, 'sea'), look: { given, otherBed: given.includes('luft') || !at.mine ? 'stripped' : 'made' }, bot: (r) => ({ way: r() < 0.5 ? 'plug' : 'ladder' }) }, done: (c, res) => [
        { fx: 'silence' },
        res?.way === 'plug' ? 'Your ceiling’s only damp now. You did that! You pulled a plug over the biggest drain in the world, and you can’t tell anybody, because they’d send you to the nurse.' : res?.way === 'ladder' ? 'Your ceiling’s only damp now. You didn’t even touch the plug, and it stopped anyway.' : 'You don’t remember going back down. You’re in your room, and it’s stopped.',
        'The bowl’s still on your bed, and there’s a starfish in it.',
        'You poke it with a pencil. It takes hold of the pencil, so you let it keep that.',
        'player: Fine. You can stay until tomorrow.',
        'You put the bowl on the floor, and you turn your mattress over, and you sleep on the dry side.',
        'In the morning there’s only water in the bowl. Your pencil’s gone, and there’s sand between your toes.',
      ] },
    ];
  },
};
