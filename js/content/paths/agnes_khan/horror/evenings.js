// The minute before bed, from the fourth night to the fourteenth (ui/khan/evening.js, docs/khan/HORROR7.md). She
// fills a bowl with milk for the three of them, the way she always has, and she lies down. In the morning it's
// been drunk. She's the one who drinks it, asleep, and nobody tells her so until the last night (act3.js).
//
//   look    what's different in her room this time (places.js dorm, kitchen). It's never mentioned
//   flat    the same thing for the version without 3D: one more thing to look at
//   empty   the bowl, when she gets to it. `fill` once she's filled it
import { hor } from '../horror_mech.js';
import { home } from './act1.js';

const EVE = {
  4: { look: { boots: 'bed' }, first: 'It’s still Thursday. You’ve got a minute before bed.', empty: 'The bowl’s empty. They’ve drunk all of it.', fill: 'You fill it right up to the top. You do that for them every night.', sees: { drum: 'You ought to play it. You’ll do it tomorrow.' },
    flat: { boots: 'They’re standing next to your bed with the toes up against it.' } },
  5: { look: { marks: true }, first: 'You’ve brushed your teeth twice, because you couldn’t remember if you’d done it.', empty: 'It’s empty again. They must like this kind.', fill: 'You fill it up.', sees: { letters: 'There’s a new one. You haven’t opened it yet.' },
    flat: { chair: 'There’s chalk on the floor around the legs. The chair’s a bit to the left of it.' } },
  6: { look: { otherBed: 'down' }, first: 'Your knee hurts when you bend it.', empty: 'They’ve licked it clean.', fill: 'You fill it up.', sees: { window: 'There’s a light on across the road.' },
    flat: { bed: 'The covers have been turned down.' } },
  7: { look: { figures: 4 }, first: 'She said that you should try to get some sleep.', empty: 'It’s empty. You’re glad that somebody’s eating.', fill: 'You fill it up.', sees: { photo: 'Flora had just told you a joke. You didn’t get it until you were on the train.' },
    flat: { shelf: 'There’s the First one, and the Second one, and the Third one, and a small one.' } },
  8: { look: { small: true }, first: 'You’re home. Your legs won’t stop shaking.', empty: 'It’s empty. There’s a thumbprint on the side of it.', fill: 'You fill it up. Your hand shakes, and some of it goes on the shelf.', sees: { letters: 'You owe her about twenty letters.' },
    flat: { coat: 'There’s your coat, and there’s a small coat.' } },
  9: { look: {}, mirror: true, first: 'You can still smell the onions on your hands.', empty: 'It’s empty. It’s still a bit wet at the bottom.', fill: 'You fill it up. You tell them about the dumplings.', sees: { drum: 'You ought to play it. You’ll do it tomorrow.' },
    flat: { room: 'The bed’s on the left when you come in.' } },
  10: { look: { long: 1.3 }, drops: true, first: 'You’ve been up since four.', empty: 'It’s empty. There’s a drop of it on the floor.', fill: 'You fill it up.', sees: { photo: 'You and Flora. You can’t remember the joke.' },
    flat: { floor: 'There’s milk on it, in drops. It’s quite a long way to the door.' } },
  11: { look: { boots: 'one' }, first: 'It’s been snowing since lunch.', empty: 'It’s empty. There’s milk on the outside of it, too.', fill: 'You fill it up.', sees: { window: 'It’s coming down so thick that you can’t see the road.' },
    flat: { boots: 'There’s one of them.' } },
  12: { look: { window: 'none' }, first: 'You’ve hung your good del back up.', empty: 'There’s a hair stuck to the rim. It’s long, and it’s black.', fill: 'You take the hair out, and you fill it up.', sees: { letters: 'You read the last one again. She says that the goats are fat.' },
    flat: { wall: 'There’s the curtain, and there’s the wall behind it.' } },
  13: { look: { box: true }, first: 'You shut the door behind you. It’s the normal size.', empty: 'It’s empty. You can still taste it.', fill: 'You fill it up.', sees: { drum: 'You put your hand flat on it, so that it won’t make a noise.' },
    flat: { box: 'There’s a wooden box next to the door, with its lid shut.' } },
  14: { look: { window: 'door' }, first: 'There isn’t much left to tidy up.', empty: 'It’s empty.', fill: 'You fill it up. That’s the end of the carton.', sees: { stove: 'Somebody’s cleaned it out.' },
    flat: { door: 'There are two of them.' } },
};
// She didn't fill it last night, so there wasn't anything for her to get up for.
const DRY = ['It’s dry. You never filled it.', 'It’s dry. You get dizzy when you look down into it.', 'It’s dry. You had to hold on to the shelf.'];

export const EVENINGS = Object.entries(EVE).map(([n, e]) => ({
  id: `khan.hor.e${n}`, title: 'BEFORE BED', card: false,
  beats: (ctx) => {
    const H = hor(ctx.game); const at = home(ctx); const gave = (id) => H.given.includes(id); const M = H.milk; const dry = M.of > 0 && !M.last;
    const sees = Object.fromEntries(Object.entries(e.sees).filter(([k]) => !gave(k)));
    return [
      { fx: 'horror', on: true }, { fx: 'lost', n: Number(n) },
      { widget: 'evening', spec: {
        n: Number(n), room: at.room, look: { given: H.given, otherBed: gave('luft') ? 'stripped' : 'made', bowl: 'ring', ...e.look }, mirror: e.mirror, drops: e.drops && !dry, first: e.first,
        empty: dry ? DRY[Math.min(DRY.length - 1, M.of - M.n - 1)] : e.empty, fill: e.fill, sees, flat: e.flat, bot: (r) => ({ filled: r() < 0.7 }),
      }, done: (c, res) => { const m = hor(c.game).milk; m.of += 1; m.last = !!res?.filled; if (m.last) m.n += 1; return []; } },
    ];
  },
}));
