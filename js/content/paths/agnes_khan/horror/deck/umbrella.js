// Lost and found (Agnes Khan's horror; docs/khan/HORROR17.md). Nobody’s. Her umbrella’s been under the station for two weeks (ui/khan/deck/umbrella.js).
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

const HERS = {
  plastic: 'It was a clear one from the convenience store, and you’d written your name on the handle.',
  black: 'It was the black one with the scratched handle. It’s older than you are.',
  ears: 'It was the one with the ears on it. They only had children’s ones left when you bought it.',
};
export default {
  id: 'khan.hor.umbrella', title: 'TONIGHT', sub: 'Fuchū Station', card: true,
  beats: (ctx) => {
    const seed = seedOf(ctx.game, 'umbrella'); const kind = ['plastic', 'black', 'ears'][seed % 3]; const H = home(ctx); const year = ctx.game.state.time.year;
    return [
      ...night(ctx, 'Lost property'),
      'You left your umbrella on the train two weeks ago, and it hasn’t rained since then.',
      HERS[kind],
      'There was a postcard from the railway in the mail today. They’ve found it, and you’re supposed to come and get it before the last train.',
      ...(H.mine ? [] : ['They sent it to Room 214, so somebody must’ve told them where you used to live.']),
      'player: They’ve got a counter for that? Fine. I like that umbrella.',
      'It’s twenty to twelve when you get to the station. The gates are open, and the man who should be sitting next to them isn’t there.',
      { widget: 'umbrella', spec: { seed, year, kind, bot: () => ({ found: true, kind, date: 'May 9, 1967', year: 1967 }) },
        done: (c, res) => [
          { fx: 'silence' },
          ...(res?.found !== false ? [
            'The stairs behind the door come up next to the ticket gates. You turn around, and it’s a closet with a mop in it.',
            'It’s raining outside. It’s coming down so hard that you can’t see the other side of the street.',
            kind === 'ears' ? 'You put up your umbrella, with the ears and everything, and you walk home under it.' : 'You put up your umbrella and you walk home under it.',
            `The tag’s still on the handle. ${res?.date || 'It'}${res?.date ? '. It’s in your handwriting.' : ' is in your handwriting.'}`,
          ] : [
            'You find some stairs, and they come up next to the ticket gates. You haven’t got your umbrella.',
            'It’s raining outside, and you’re wet to the skin by the time you’re home.',
          ]),
          'You hang your coat over the radiator, and you listen to it drip until you fall asleep.',
        ] },
    ];
  },
};
