// Lost and found (Agnes Khan's horror; docs/khan/HORROR18.md). Nobody’s. Her umbrella’s in the lost and found under the station, and somebody’s looking for a girl who’s four (ui/khan/deck/umbrella.js).
// It’s her that they’re looking for, from the time that she got lost there. She remembers that before she goes in, and nobody says it after that.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';
import { slipOf, kindOf } from '../../../../../ui/khan/deck/umbrella_words.js';

const HERS = {
  plastic: 'It was a clear one from the convenience store, and you’d written your name on the handle.',
  black: 'It was the black one with the scratched handle. It’s older than you are.',
  ears: 'It was the one with the ears on it. They only had children’s ones left when you bought it.',
};
export default {
  id: 'khan.hor.umbrella', title: 'TONIGHT', sub: 'Fuchū Station', card: true,
  finds: { hat: 'A child’s straw hat, on the rail next to your umbrella. “Girl, about four. She says that her name’s Agnes.”', mask: 'A bag with a gas mask in it, from 1917. “In a ditch on the road to Ypres.”', bag: 'A school bag with your name on the inside. They’re going to find it tomorrow.' },
  beats: (ctx) => {
    const seed = seedOf(ctx.game, 'umbrella'); const kind = kindOf(seed); const H = home(ctx); const year = ctx.game.state.time.year; const { date } = slipOf(seed, year);
    return [
      ...night(ctx, 'Lost property'),
      'You left your umbrella on the train two weeks ago, and it hasn’t rained since then.',
      HERS[kind],
      'There was a postcard from the railway in the mail today. They’ve found it, and you’re supposed to come and get it before the last train.',
      ...(H.mine ? [] : ['They sent it to Room 214, so somebody must’ve told them where you used to live.']),
      'You got lost at that station when you were four. You and your mother were on your way up to the farm in Chitose, and you had a day in Tokyo first. A man in a cap sat you up on the counter and gave you a caramel, and then your mother came and got you.',
      'player: If they’ve still got caramels, I’m taking two.',
      'It’s twenty to twelve when you get there. The gates are open, and the man who should be sitting next to them isn’t there.',
      { widget: 'umbrella', spec: { seed, year, bot: (r) => ({ found: true, kind, date, year: 1989, called: r() < 0.5, back: r() < 0.3, bag: r() < 0.5, me: r() < 0.5 }) },
        done: (c, res) => [
          { fx: 'silence' },
          ...(res?.found !== false ? [
            res?.back ? 'You go back out the way that you came in. The stairs come up next to the ticket gates, and when you turn around there’s a closet behind you with a mop in it.' : 'The stairs behind the door come up next to the ticket gates. You turn around, and it’s a closet with a mop in it.',
            'It’s raining outside. It’s coming down so hard that you can’t see the other side of the street.',
            kind === 'ears' ? 'You put up your umbrella, with the ears and everything, and you walk home under it.' : 'You put up your umbrella and you walk home under it.',
            `The tag’s still on the handle. It says ${res?.date || date}.`,
          ] : [
            'You find some stairs, and they come up next to the ticket gates. You haven’t got your umbrella.',
            'It’s raining outside, and you’re wet to the skin by the time you’re home.',
          ]),
          'You hang your coat over the radiator, and you listen to it drip until you fall asleep.',
          ...(res?.me ? ['There’s a tag pinned to the collar of your coat in the morning. It says that somebody’s collected you, and it doesn’t say who.'] : []),
          ...(res?.found === false ? [] : res?.called || res?.back ? [
            `There’s a child’s straw hat hanging on ${H.door} in the morning. The tag says that she was collected last night, at four minutes past twelve.`,
          ] : [
            'Your phone rings before breakfast, and it’s the station. Somebody was ringing the bell at the lost and found all night, and they’d like to know whether you’ve lost a child.',
            'player: No! I lost an umbrella!',
          ]),
          ...(res?.bag ? ['You don’t leave until half past seven, because of what it said on that school bag. There’s glass all over the crossing in front of the station, and a policeman’s sending everybody around it.'] : []),
        ] },
    ];
  },
};
