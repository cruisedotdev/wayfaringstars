// The staircase (Agnes Khan's horror; docs/khan/HORROR17.md). Nobody’s. She only has to go down one floor (ui/khan/deck/stairs.js).
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.stairs', title: 'TONIGHT', sub: 'Dorm B, the stairs', card: true,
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
        'You can’t sleep next to that. The garbage cans are on the first floor, so you put your coat on over your pajamas and take it down there.',
      ]),
      'player: It’s one floor. I’ll be back in two minutes.',
      { widget: 'stairs', spec: { seed, why, bot: (r) => ({ still: r() < 0.7, tried: Math.floor(r() * 3) }) },
        done: (c, res) => [
          { fx: 'silence' },
          ...(why === 'water' ? ['The kitchen’s right behind the door, and the light’s on. You let the water run until it’s cold, and you drink two glasses of it standing up.'] : ['The garbage cans are right behind the door, where they always are. You drop the carton in and you wipe your hand on your coat.']),
          res?.still ? 'Your knees are shaking. You stood there and let them go past you, and you didn’t make a sound.' : 'Your knees are shaking. You sit down on the floor until they stop.',
          'You have to go back up after that, because it’s the only way to your bed. It’s one floor. The steps are still wet, and you walk next to the footprints.',
          ...((res?.tried || 0) >= 2 ? ['You don’t try any of the doors.'] : []),
          'It’s sixteen minutes past two when you lie down.',
        ] },
    ];
  },
};
