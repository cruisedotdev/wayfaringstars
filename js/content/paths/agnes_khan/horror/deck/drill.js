// The fire drill (Agnes Khan's horror; docs/khan/HORROR17.md). Byerley’s. She follows the man on the signs to the assembly point (ui/khan/deck/drill.js), and in the morning there's a list.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.drill', title: 'TONIGHT', sub: '{date}', card: true,
  beats: (ctx) => { const H = home(ctx); const dorm = H.room === 'dorm'; return [
    ...night(ctx, 'One is missing'),
    'You’re asleep for once, and then a bell goes off right over your head.',
    'It’s the fire bell. You’ve got your coat on before you’re awake, and you put the back of your hand on the door like they taught you to. It’s cold.',
    'player: Oh, fuck off. It’s ten past three!',
    dorm ? 'You can’t smell any smoke. You open the door anyway, because you’re a good girl, and because somebody’s going to be standing out there with a list.' : 'There isn’t a fire bell here. You open the kitchen door, and it’s the corridor in the dormitory, with all of the lights on.',
    { widget: 'drill', spec: { seed: seedOf(ctx.game, 'drill'), bot: (r) => ({ quick: Math.floor(r() * 3), of: 3, stood: r() < 0.9 }) },
      done: (c, res) => [
        { fx: 'silence' },
        ...(res?.stood === false ? ['You turn around, and the first door that you try is your own. You’re back in bed before you’ve got your coat off.'] : [`You go back up, and it takes you ${dorm ? 'a minute and a half' : 'less than a minute'}. There’s only one flight of stairs.`]),
        '--',
        'There’s a list on the notice board in the morning. It’s got everybody in the school on it, and there’s a check mark next to each name.',
        res?.stood === false ? 'Yours has got one, too, and you didn’t even get there.' : 'Yours has got a check mark, too.',
        'At the bottom it says that one was missing. It doesn’t say who.',
        'You ask three people in the canteen how they liked the fire drill, and they ask you what fire drill.',
        'player: So who’s missing?',
        ...(res?.of && res.quick === res.of ? [{ text: 'Somebody’s written “good time” next to yours, in pencil.', style: 'dim' }] : []),
      ] },
  ]; },
};
