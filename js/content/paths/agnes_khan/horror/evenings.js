// The minute before bed, from the fourth night to the fourteenth (ui/khan/evening.js, docs/khan/HORROR7.md). She
// fills a bowl with milk for the three of them, the way she always has, and she lies down. In the morning it's
// been drunk. She's the one who drinks it, asleep, and nobody tells her so until the last night (act4.js).
//
// What's in the bowl goes by how many evenings there have been. What's different about the room is dealt (deal.js, e), and what she
// thinks when she comes in goes by what she's done that day. In a second run there can be a page under her pillow, too (deal.js, notes).
import { hor, dealOf, dice } from '../horror_mech.js';
import { warnOf, isWinter } from './deal.js';
import { home } from './act1.js';

// look: what's different in her room (places.js dorm, kitchen). It's never mentioned. flat: the same thing for the version without 3D, as one more thing to look at.
const LOOK = {
  bed: { look: { boots: 'bed' }, flat: { boots: 'They’re standing next to your bed with the toes up against it.' } },
  marks: { look: { marks: true }, flat: { chair: 'There’s chalk on the floor around the legs. The chair’s a bit to the left of it.' } },
  down: { look: { otherBed: 'down' }, flat: { bed: 'The covers have been turned down.' } },
  four: { look: { figures: 4 }, flat: { shelf: 'There’s the First one, and the Second one, and the Third one, and a small one.' } },
  small: { look: { small: true }, flat: { coat: 'There’s your coat, and there’s a small coat.' } },
  mirror: { look: {}, mirror: true, flat: { room: 'The bed’s on the left when you come in.' } },
  long: { look: { long: 1.3 }, drops: true, flat: { floor: 'There’s milk on it, in drops. It’s quite a long way to the door.' } },
  one: { look: { boots: 'one' }, flat: { boots: 'There’s one of them.' } },
  blind: { look: { window: 'none' }, flat: { wall: 'There’s the curtain, and there’s the wall behind it.' } },
  box: { look: { box: true }, flat: { box: 'There’s a wooden box next to the door, with its lid shut.' } },
  two: { look: { window: 'door' }, flat: { door: 'There are two of them.' } },
};
// empty: the bowl, when she gets to it. fill: once she's filled it. sees: what she thinks of something else in there.
const EVE = {
  4: { empty: 'The bowl’s empty. They’ve drunk all of it.', fill: 'You fill it right up to the top. You do that for them every night.', sees: { drum: 'You ought to play it. You’ll do it tomorrow.' } },
  5: { empty: 'It’s empty again. They must like this kind.', fill: 'You fill it up.', sees: { letters: 'There’s a new one. You haven’t opened it yet.' } },
  6: { empty: 'They’ve licked it clean.', fill: 'You fill it up.', sees: { window: 'There’s a light on across the road.' } },
  7: { empty: 'It’s empty. You’re glad that somebody’s eating.', fill: 'You fill it up.', sees: { photo: 'Flora had just told you a joke. You didn’t get it until you were on the train.' } },
  8: { empty: 'It’s empty. There’s a thumbprint on the side of it.', fill: 'You fill it up. Your hand shakes, and some of it goes on the shelf.', sees: { letters: 'You owe her about twenty letters.' } },
  9: { empty: 'It’s empty. It’s still a bit wet at the bottom.', fill: 'You fill it up.', sees: { drum: 'You ought to play it. You’ll do it tomorrow.' } },
  10: { empty: 'It’s empty. There’s a drop of it on the shelf.', fill: 'You fill it up.', sees: { photo: 'You and Flora. You can’t remember the joke.' } },
  11: { empty: 'It’s empty. There’s milk on the outside of it, too.', fill: 'You fill it up.', sees: { window: 'You look for the lights. They aren’t there.' } },
  12: { empty: 'There’s a hair stuck to the rim. It’s long, and it’s black.', fill: 'You take the hair out, and you fill it up.', sees: { letters: 'You read the last one again. She says that the goats are fat.' } },
  13: { empty: 'It’s empty. You can still taste it.', fill: 'You fill it up.', sees: { drum: 'You put your hand flat on it, so that it won’t make a noise.' } },
  14: { empty: 'It’s empty.', fill: 'You fill it up. That’s the end of the carton.', sees: { stove: 'Somebody’s cleaned it out.' } },
};
// She didn't fill it last night, so there wasn't anything for her to get up for.
const DRY = ['It’s dry. You never filled it.', 'It’s dry. You get dizzy when you look down into it.', 'It’s dry. You had to hold on to the shelf.'];

// What she's just come in from. Nothing in particular: one of PLAIN.
const AFTER = {
  d1: 'It’s still Thursday. You’ve got a minute before bed.', late: 'Your knee hurts when you bend it.', form: 'She said that you should try to get some sleep.', bend: 'You’re home. Your legs won’t stop shaking.', d2: 'You can still smell the onions on your hands.',
  milk: 'Your fingers are still cold from the carton.', d4: 'You’ve hung your good del back up.', big: 'You shut the door behind you. It’s the normal size.', d3: 'You’ve swept the floor, and you’ve put the broom away.',
};
const PLAIN = ['You’ve brushed your teeth twice, because you couldn’t remember if you’d done it.', 'There isn’t much left to tidy up.', 'You had crackers for dinner, standing up.', 'You’ve written today’s date on the back of your hand, so that you won’t have to ask anybody.', 'You’ve locked the door, and you’ve gone back to check it.', 'You washed your hair tonight. It took you an hour.', 'You’ve put on two pairs of socks.'];
function first(game, n) {
  const H = hor(game); const D = dealOf(game); const day = [...(D.x[n] || []), 'd3'].filter((id) => H.days.includes(id) && (id !== 'd3' || (n === 14 && H.days.at(-1) === 'd3'))).at(-1);
  if (day && AFTER[day]) return AFTER[day]; if (D.n[n - 2] === 'n10') return 'You’ve been up since four.'; if (D.n[n - 1] === 'n11' && isWinter(H.at[n - 1])) return 'It’s been snowing since lunch.';
  const r = dice(game, 'evening'); const l = PLAIN.map((t) => [r(), t]).sort((a, b) => a[0] - b[0]); return l[n % l.length][1];
}
// A page out of her own notebook, about something that's still to come. It's true.
const FOUND = ['There’s something stiff in your pillowcase. It’s a page out of your notebook, and it’s in your handwriting. You don’t remember writing it.', 'There’s another page in your pillowcase.', 'There’s a page in your pillowcase again.'];
function page(game, n) {
  const D = dealOf(game); const t = D.notes[n] && warnOf(D.notes[n]); if (!t) return []; const k = Object.keys(D.notes).filter((s) => Number(s) < n).length;
  return [FOUND[Math.min(k, FOUND.length - 1)], { text: t, style: 'hand' }, k ? null : 'player: When did I do that?', { choice: [{ text: 'Put it back.' }] }].filter(Boolean); // (a button, so that nobody goes past it with Instant text)
}

export const EVENINGS = Object.entries(EVE).map(([key, e]) => ({
  id: `khan.hor.e${key}`, title: 'BEFORE BED', card: false,
  beats: (ctx) => {
    const n = Number(key); const g = ctx.game; const H = hor(g); const at = home(ctx); const gave = (id) => H.given.includes(id); const M = H.milk; const dry = M.of > 0 && !M.last; const L = LOOK[dealOf(g).e[n]] || LOOK.marks;
    const sees = Object.fromEntries(Object.entries(e.sees).filter(([k]) => !gave(k))); const dumplings = H.days.includes('d2') && (dealOf(g).x[n] || []).includes('d2');
    return [
      { fx: 'horror', on: true }, { fx: 'lost', n },
      { widget: 'evening', spec: {
        n, room: at.room, look: { given: H.given, otherBed: gave('luft') ? 'stripped' : 'made', bowl: 'ring', ...L.look }, mirror: L.mirror, drops: L.drops && !dry, first: first(g, n),
        empty: dry ? DRY[Math.min(DRY.length - 1, M.of - M.n - 1)] : e.empty, fill: dumplings ? 'You fill it up. You tell them about the dumplings.' : e.fill, sees, flat: L.flat, bot: (r) => ({ filled: r() < 0.7 }),
      }, done: (c, res) => { const m = hor(c.game).milk; m.of += 1; m.last = !!res?.filled; if (m.last) m.n += 1; return page(c.game, n); } },
    ];
  },
}));
