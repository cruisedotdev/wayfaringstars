// Places that make no sense, in between the nights (docs/khan/HORROR7.md, HORROR8.md). Khan's the only one talking in them, in
// whispers. There's a bend that doesn't end (ui/khan/bend.js), a corridor where every door's bigger than the last one
// (ui/khan/toobig.js), going out for milk (ui/khan/milk.js), and not finding the way out to the track (ui/khan/late.js). The last
// two are only ordinary things that go on for too long, and nobody says anything about it afterwards. When they come is up to
// deal.js. Race day is always on the day of the race that nobody else comes to (act2.js, n6), and the big doors are always in winter,
// because it snows at the end of them. The other three belong to nights of their own: the log at the end of n10, the wrong doors in
// n11 (act2.js), and the canteen on Wednesday (days.js).
import { hor, rulesBroken } from '../horror_mech.js';

export const STRANGE = [
  {
    id: 'khan.hor.bend', title: 'THE LEFT TURN', sub: 'Ten to five', card: true,
    beats: (ctx) => [
      { fx: 'horror', on: true }, { fx: 'lost', n: hor(ctx.game).night }, { fx: 'tab', away: 'It’s left-handed' },
      { fx: 'hum', bed: 'empty', secs: 5 },
      'You’ve been lying there since two, so you get up, and you put your running shoes on, and you go down to the track.',
      'You haven’t trained in weeks. You’re so stiff that you have to go down the steps sideways.',
      'You could always do this, though. You can’t sing, and you can’t cook, and you can’t make people like you, but you’ve always been able to run in a circle.',
      'You hang your jacket over the rail, and you put your bottle on the post next to it. Then you start at the timing gate, and it beeps.',
      { widget: 'bend', spec: { bot: () => null } },
      { fx: 'silence' },
      'The gate beeps, and it puts your time up. It’s fifty-one minutes.',
      'You’ve done one lap. The best that you’ve ever done it in is a minute and fifty.',
      'There’s skin off both of your shoulders, and there are bits of hedge in your hair.',
      'eejee: ..!',
      'player: I went the wrong way. That’s all that I did.',
      'You don’t know how you’d go the wrong way around a circle.',
    ],
  },
  {
    id: 'khan.hor.milk', title: 'MILK', sub: 'Ten past three', card: true,
    beats: (ctx) => [
      { fx: 'horror', on: true }, { fx: 'lost', n: hor(ctx.game).night }, { fx: 'tab' },
      { fx: 'silence' },
      'There isn’t any milk left for the bowl.',
      'You can’t sleep, so you put your coat on over your pajamas, and you take five hundred yen out of the drawer.',
      'The konbini’s open all night. It’s only two streets away.',
      { widget: 'milk', spec: { bot: (r) => ({ broke: r() < 0.4 ? 1 : 0, way: r() < 0.5 ? 'dark' : 'lit' }) }, done: (c, res) => { rulesBroken(c, res); return []; } },
      { fx: 'silence' },
      'You put the carton on the shelf, and you go to bed.',
    ],
  },
  // It's white at the end of the tunnel, and then it's a race, and there's nothing the matter with it (ui/khan/double.js). The race that nobody else comes to
  // is on the same night (act2.js).
  {
    id: 'khan.hor.late', title: 'RACE DAY', sub: 'Under the stands', card: true,
    beats: (ctx) => [
      { fx: 'horror', on: true }, { fx: 'lost', n: hor(ctx.game).night }, { fx: 'tab' },
      { fx: 'silence' },
      'You’re running today. You’ve got your silks on, and you’ve done your shoes up twice.',
      'Everybody else has gone out already. You only sat down for a minute.',
      { widget: 'late', spec: { bot: (r) => ({ broke: r() < 0.4 ? 1 : 0 }) }, done: (c, res) => { rulesBroken(c, res); return []; } },
      { fx: 'horror', on: false }, { fx: 'tab' },
      { widget: 'anyrace', spec: { bot: () => null } },
      'You get changed, and you take the train home with your silks in a plastic bag. Nobody said that you were late.',
    ],
  },
  {
    id: 'khan.hor.big', title: 'A DRINK OF WATER', sub: 'Ten past three', card: true,
    beats: (ctx) => [
      { fx: 'horror', on: true }, { fx: 'lost', n: hor(ctx.game).night }, { fx: 'tab', away: 'It’s only a door' },
      { fx: 'hum', bed: 'empty', secs: 5 },
      'You’re so thirsty that your tongue’s stuck to your teeth.',
      'The tap’s at the end of the corridor. It’s twenty-six steps, and there’s one door in the way.',
      { widget: 'toobig', spec: { bot: () => null } },
      { fx: 'silence' },
      'You’re sitting in the snow in your pajamas.',
      'You’ve said it now. You said it out loud, and nobody’s come to take you away. Nobody heard you.',
      'eejee: ...',
      'player: Did you know?',
      'eejee: ...',
      'They’ve known for months. They didn’t know how to tell you.',
      '--',
      'You go back in through the front doors, and up the stairs. All of the handles are where they always are.',
      { fx: 'jingle', n: 5 },
      'You’re humming. You’ve gone up a whole flight of stairs before you work out what it is. It’s the music off the tapes.',
      'You never got your water.',
      { do: { fn: (c) => { hor(c.game).said = true; } }, silent: true },
    ],
  },
];
