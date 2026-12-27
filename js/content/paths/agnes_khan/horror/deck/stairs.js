// The staircase (Agnes Khan's horror; docs/khan/HORROR18.md). Nobody’s. She only has to go down one floor (ui/khan/deck/stairs.js).
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.stairs', title: 'TONIGHT', sub: 'Dorm B, the stairs', card: true,
  finds: { man: 'The running man from the emergency exits, over a door with bricks behind it.', phone: 'A telephone on the stairs. Somebody barefoot was on the other end.', bag: 'Six mandarins and a carton of milk in a net, coming down on a rope.' },
  beats: (ctx) => {
    const seed = seedOf(ctx.game, 'stairs'); const why = seed % 2 ? 'water' : 'carton'; const H = home(ctx);
    return [
      ...night(ctx, 'Going down'),
      ...(H.mine ? [] : ['You wake up in Room 214. You don’t live in Room 214 any more.']),
      ...(why === 'water' ? [
        H.mine ? 'You wake up at ten past two, and you’re so thirsty that your tongue sticks to your teeth.' : 'It’s ten past two, and you’re so thirsty that your tongue sticks to your teeth.',
        'The water on this floor has been brown since Monday, so you’ll have to go down to the kitchen.',
        'You take your glass with you. There’s still some milk in the bottom of it.',
      ] : [
        H.mine ? 'You wake up at ten past two because something in your room smells.' : 'It’s ten past two, and something in here smells.',
        'It’s a carton of milk. You left it on the radiator, and you don’t want to know when that was.',
        'You can’t sleep next to that. The garbage can’s in the kitchen, on the first floor, so you pick the carton up with two fingers.',
      ]),
      'You can’t find your slippers in the dark, and you’re not going to put boots on for that.',
      'player: It’s one floor. I’ll be back in two minutes.',
      { widget: 'stairs', spec: { seed, why, bot: (r) => ({ still: r() < 0.7, tried: Math.floor(r() * 3) }) },
        done: (c, res) => [
          { fx: 'silence' },
          why === 'water' ? 'It’s only the kitchen, and the light’s on. You let the water run until it’s cold, and you drink two glasses of it standing up.' : 'It’s only the kitchen, and the light’s on. You drop the carton in the garbage can, and you wash your hands twice.',
          res?.still ? 'Your knees are shaking. You stood there and let them go past you, and you didn’t make a sound.' : 'Your knees are shaking. You sit down on the floor until they stop.',
          'Somebody’s mopped in here, and now your feet are wet.',
          'You have to go back up after that, because it’s the only way to your bed. The bag’s still at the bottom of the stairs, and nobody’s come to get it, so you take it with you.',
          'player: Finders keepers!',
          'It’s one floor. You hold on to the rail, and you put the bag down once because it’s heavy. A mandarin falls out, and you have to go and get it.',
          ...((res?.tried || 0) >= 2 ? ['You don’t try any of the doors.'] : []),
          'It’s sixteen minutes past two when you lie down.',
        ] },
    ];
  },
};
