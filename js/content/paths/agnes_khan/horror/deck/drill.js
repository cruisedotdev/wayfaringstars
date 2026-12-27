// The fire drill (Agnes Khan's horror; docs/khan/HORROR18.md). Byerley’s. She follows the man on the signs to the assembly point (ui/khan/deck/drill.js), and in the morning there's a list.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.drill', title: 'TONIGHT', sub: '{date}', card: true,
  finds: { plan: 'A plan of the building, on a wall behind a door. “You were here.”', flat: 'A cardboard door from the school fair, leaning on a wall where a door should’ve been. It had a wooden brace on its back.', rules: 'The rules for a fire drill. There were six of them, and they all said RUN.' },
  beats: (ctx) => { const H = home(ctx); const dorm = H.room === 'dorm'; return [
    ...night(ctx, 'One is missing'),
    'You’re asleep for once, and then a bell goes off right over your head.',
    'It’s the fire bell. You’ve got your coat on before you’re awake, and you put the back of your hand on the door like they taught you to. It’s cold.',
    'player: Oh, fuck off. It’s ten past three!',
    dorm ? 'You can’t smell any smoke. You open the door anyway, because you’re a good girl, and because somebody’s going to be standing out there with a list.' : 'There isn’t a fire bell here. You open the kitchen door, and it’s the corridor in the dormitory, with all of the lights on.',
    { widget: 'drill', spec: { seed: seedOf(ctx.game, 'drill'), bot: (r) => { const there = r() < 0.72; return { how: there ? 'there' : 'lost', quick: Math.floor(r() * 5), of: 5, stood: there }; } },
      done: (c, res) => (res?.how === 'lost' ? [
        { fx: 'silence' },
        'You find your own door on the first try, and you’re back in bed before you’ve got your coat off.',
        '--',
        'There’s a list on the notice board in the morning. It’s got everybody in the school on it, and there’s a check mark next to each name but one.',
        { text: 'KHAN, A. · MISSING', style: 'sys' },
        'You say good morning to three people on the stairs, and they walk past you. The fourth one jumps.',
        'player: I’m right here!',
        '“You weren’t there last night,” she says. “They called you three times.”',
        'You ask her what she means, and she’s already forgotten. She wants to know if you’ve done the math homework.',
        { text: 'Somebody’s crossed the word out by lunch, in pencil. You can still read it.', style: 'dim' },
      ] : [
        { fx: 'silence' },
        ...(res?.how === 'enough' || res?.stood === false ? ['You turn around, and the first door that you try is your own. You’re back in bed before you’ve got your coat off.'] : [`You go back up, and it takes you ${dorm ? 'a minute and a half' : 'less than a minute'}. There’s only one flight of stairs.`]),
        '--',
        'There’s a list on the notice board in the morning. It’s got everybody in the school on it, and there’s a check mark next to each name.',
        res?.stood === false ? 'Yours has got one, too, and you didn’t even get there.' : 'Yours has got a check mark, too.',
        'At the bottom it says that one was missing. It doesn’t say who.',
        'You ask three people in the canteen how they liked the fire drill, and they ask you what fire drill.',
        'player: So who’s missing?',
        ...(res?.of && res.quick === res.of ? [{ text: 'Somebody’s written “good time” next to yours, in pencil.', style: 'dim' }] : []),
      ]) },
  ]; },
};
