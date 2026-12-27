// The festival (Agnes Khan's horror; docs/khan/HORROR18.md). Darley’s. js/ui/khan/deck/fest.js is the maze of stalls. She’s got to find five things from her own room and hang them on the gate, and when she’s home again they’re all where they always are.
import { night, season, home } from '../act1.js';
import { hor, seedOf, PEOPLE } from '../../horror_mech.js';

// Where each of them is when she gets back.
const HOME = {
  pillow: 'Your pillow’s on your bed. You put your face on it, and it’s warm.', clock: 'The alarm clock’s on the shelf. It’s five minutes slow.', boot: 'You’ve got both of your boots on. You look down to make sure.', bowl: 'The bowl’s on the altar, and the milk’s still in it.', rosary: 'Your beads are on your wrist. You count them, and it’s the right number.',
  drum: 'Your drum’s on the wall.', letters: 'Your grandmother’s letters are in their box, and they’re all there.', photo: 'The photograph’s hanging over your bed, and it’s straight.', labels: 'Your label maker’s in the drawer where you looked for it last week.', statue: 'The third goddess is on the altar with the other two. There’s mud on her feet.', medal: 'Your medal’s on its nail.',
};
// And what isn’t there, since she put it on their table.
const GONE = {
  drum: 'Your drum isn’t there. You gave it to them, and you had it in your hands an hour ago.', letters: 'Your grandmother’s letters aren’t there. You gave them away, and you had them in your hands an hour ago.', photo: 'There’s a pale square on the wall over your bed. You gave the photograph to them, and you had it in your hands an hour ago.',
  rosary: 'Your beads aren’t there. You gave them away, and you had them in your hands an hour ago.', labels: 'Your label maker isn’t there. You gave it to them, and you had it in your hands an hour ago.', medal: 'There’s an empty nail where your medal was. You gave it to them, and you had it in your hands an hour ago.',
};

export default {
  id: 'khan.hor.fest', title: 'TONIGHT', sub: '{date}', card: true,
  finds: { candle: 'One of the candles from the ghost stories. It was burning on the step of the shrine.', masks: 'A stall full of masks, and by the end all of them were turned to the front.', gave: 'Something that you’d already given to them. It was at the festival, and you hung it on the gate.' },
  beats: (ctx) => [
    ...night(ctx, 'There’s a festival'),
    { fx: 'snd', name: 'matsuri', v: 0.18, pan: -0.5 },
    'It’s almost midnight and you can hear drums. There’s a flute with them, and it keeps playing the same eight notes.',
    'You open the window. You can’t see anything out there, but somebody’s frying noodles.',
    season(ctx) === 'winter' ? 'It’s freezing, and festivals are in the summer.' : season(ctx) === 'summer' ? 'Nobody told you there was one. You’d have said no, but they could’ve asked.' : 'They only have them in the summer here.',
    'player: I’m going to tell them to keep it down.',
    home(ctx).room === 'dorm' ? 'You haven’t eaten since yesterday. You put your boots on and go down there.' : 'The priestess is asleep. You haven’t eaten since yesterday, so you put your boots on and go down there.',
    { widget: 'fest', spec: { seed: seedOf(ctx.game, 'fest'), given: hor(ctx.game).given.filter((id) => !PEOPLE.includes(id)), bot: () => ({ found: ['clock', 'pillow', 'bowl', 'rosary', 'statue'], hung: 5, gave: null, ate: false }) }, done: (c, res) => {
      const found = res?.found || []; const gave = res?.gave || null; const here = found.filter((id) => id !== gave && HOME[id]).slice(0, 2); const cold = season(c) === 'winter';
      return [
        { fx: 'silence' },
        found.length ? 'You left all of it hanging on the gate. You can still hear the drums on the stairs, and when you’ve shut your door you can’t.' : 'You go home without anything, and you shut your door, and you can’t hear the drums any more.',
        found.length ? 'You go around your room with the list in your hand.' : 'Your things are all here. You go around the room and touch each of them.',
        ...here.map((id) => HOME[id]),
        ...(here.length ? ['There’s a loop of string on each of them, the right size for a hook, and it’s your knot.'] : []),
        ...(gave && GONE[gave] ? [GONE[gave]] : []),
        found.length === 5 ? 'darley: You found all of it, little lamb! You were so good at it!' : found.length ? 'darley: You didn’t find all of it! That’s all right. We’ll keep the rest!' : 'darley: You didn’t want any of it? I picked it all out myself!',
        ...(res?.ate ? ['darley: And you ate something! I made those noodles for you!'] : []),
        cold ? 'There’s ice on the inside of your window. It was warm down there, and your coat still smells of fried noodles.' : res?.ate ? 'Your coat smells of fried noodles, and for once you aren’t hungry.' : 'Your coat smells of fried noodles, and you never got to eat any.',
      ];
    } },
  ],
};
