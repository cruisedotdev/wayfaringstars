// The festival (Agnes Khan's horror; docs/khan/HORROR17.md). Darley’s. js/ui/khan/deck/fest.js is the lane with the stalls. She comes home with something of hers, and she’s still got the first one.
import { night, season, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

const BACK = {
  clock: ['You put the alarm clock down on the shelf, next to your alarm clock.', 'They’re both ticking, and one of them’s a little ahead. You try to remember which one was here first.'],
  pillow: ['Your pillow’s on your bed, so you put the other one next to it. They’ve got the same stain in the same corner.', 'You sleep on the floor with your coat under your head.'],
  boot: ['Your boots are by the door, both of them. You stand the third one next to them.', 'It’s a left one. You look inside it, and there’s your label.'],
  bowl: ['The bowl’s on the altar where you left it this morning. You hold the other one next to it, and it’s chipped in the same place.', 'You pour half of the milk into it. You don’t know who it’s for, but it’d be rude to leave it empty.'],
  rosary: ['Your beads are hanging on their nail. You lay the other ones down on the bed and count them, and it’s the right number, and it’s your knot at the end.', 'You wash your hands afterward.'],
};

export default {
  id: 'khan.hor.fest', title: 'TONIGHT', sub: '{date}', card: true,
  beats: (ctx) => [
    ...night(ctx, 'There’s a festival'),
    { fx: 'snd', name: 'matsuri', v: 0.18, pan: -0.5 },
    'It’s almost midnight and you can hear drums. There’s a flute with them, and it keeps playing the same eight notes.',
    'You open the window. You can’t see anything out there, but somebody’s frying noodles.',
    season(ctx) === 'winter' ? 'It’s freezing, and festivals are in the summer.' : season(ctx) === 'summer' ? 'Nobody told you there was one. You’d have said no, but they could’ve asked.' : 'They only have them in the summer here.',
    'player: I’m going to tell them to keep it down.',
    home(ctx).room === 'dorm' ? 'You haven’t eaten since yesterday. You put your boots on and go down there.' : 'The priestess is asleep. You haven’t eaten since yesterday, so you put your boots on and go down there.',
    { widget: 'fest', spec: { seed: seedOf(ctx.game, 'fest'), bot: () => ({ won: 'clock' }) }, done: (c, res) => {
      const won = res?.won; const cold = season(c) === 'winter';
      return [
        { fx: 'silence' },
        won ? 'You can still hear the drums on the stairs. When you’ve shut your door you can’t.' : 'You go home without anything, and you shut your door, and you can’t hear the drums any more.',
        ...(won ? BACK[won] : ['Your things are all here. You go around the room and touch each of them.']),
        won ? 'darley: You won, little lamb! You were so good at it!' : 'darley: You didn’t want any of them? I picked them out myself!',
        cold ? 'There’s ice on the inside of your window. It was warm down there, and your coat still smells of fried noodles.' : 'Your coat smells of fried noodles, and you never got to eat any.',
      ];
    } },
  ],
};
