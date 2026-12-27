// What's written down in the lost and found (Agnes Khan's horror; docs/khan/HORROR18.md): the slip, the ledger, the tags, and what there is to hear. umbrella.js has the place and the version in words, and
// both of them get it from here. There's nothing in here that needs a browser, so tools/umbrella-check.mjs can use it.
//
//   dice(seed)               the same one as in stairs_kit.js
//   slipOf(seed, year)       → { row, side, slot, flip, year, month, day, date, years }. where hers is, and what's on the slip. years: which year each row is
//   orderOf(seed)            → which of the aisles comes when
//   tagsOf(R)                → { id: { t, when, where, n, says } }. says: what Khan whispers when she's read it
//
// Somebody's looking for a girl who's four. It's Khan, when she was that old, and nobody says so. Whatever they've touched is low down, and it's all from the same day.
export const dice = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mix = (r, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const ROWS = 21; export const THEN = 1989; // the summer that she was in Japan with her mother
export function slipOf(seed, year = 2004) {
  const r = dice(seed + 31); r(); const back = Math.max(3, year - THEN); let row = Math.min(back, 13 + Math.floor(r() * 4)); if (row > 7 && row < 13) row = 7; /* the rows in the middle are shorter */ const m = 6 + Math.floor(r() * 2); const day = 3 + Math.floor(r() * 25); const flip = r() < 0.5; const late = r() < 0.5 ? 1 : -1; const slot = flip ? 11 - m : m - 6;
  // One row for each year, only that some of them are missing. Past hers they go back faster and faster.
  const years = Array.from({ length: ROWS }, (_, i) => (i <= row ? year - Math.round(back * i / row) : THEN - Math.round((i - row) * 2 + (i - row) ** 2 * 1.4)));
  return { row, side: late, late, slot, flip, year: THEN, month: MONTHS[m], day, date: `${MONTHS[m]} ${day}, ${THEN}`, years };
}
// Which month is over a bay, going out from the middle. flip: December's next to the aisle.
export const monthAt = (slip, side, k) => (side === slip.late ? 6 : 0) + (slip.flip ? 5 - k : k);
export const kindOf = (seed) => { const r = dice(seed + 63); r(); return ['plastic', 'black', 'ears'][Math.floor(r() * 3)]; };
export const HERS = { plastic: 'the clear one with your name on the handle', black: 'the black one with the scratched handle', ears: 'the small one with the ears' };
export const LOOKS = { plastic: 'Umbrella, clear. There’s a name on the handle.', black: 'Umbrella, black. The handle’s scratched.', ears: 'Umbrella, for a child. It’s got ears.' };
export const goalOf = (kind) => `Find your umbrella. It’s ${HERS[kind]}, and it’s still wet.`;

// ── the aisles ──
export const orderOf = (seed) => { const r = dice(seed + 77); r(); return [...mix(r, ['coats', 'shoes', 'boxes']), ...mix(r, ['phones', 'glasses', 'bags']), ...mix(r, ['teeth', 'canes']), 'letters', 'places']; };
export const SIGN = { coats: 'COATS AND HATS', shoes: 'SHOES, ONE OF EACH', boxes: 'BOXES', phones: 'TELEPHONES', glasses: 'GLASSES', bags: 'SCHOOL BAGS', teeth: 'TEETH AND RINGS', canes: 'CANES AND LEGS', letters: 'NEVER SENT', places: 'NOT COLLECTED' };
// What there is to hear when somebody's in that one and she's in the one before it.
export const HEARD = {
  coats: 'Hangers are sliding along a rail in the next aisle.', shoes: 'Somebody picks up a shoe in the next aisle, and puts it down again.', boxes: 'A cardboard box scrapes along a shelf in the next aisle.', phones: 'Somebody’s pushing buttons in the next aisle.',
  glasses: 'Somebody folds up a pair of glasses in the next aisle.', bags: 'Buckles are being undone in the next aisle.', teeth: 'Glass clinks in the next aisle.', canes: 'Something wooden knocks along a rail in the next aisle.', letters: 'Somebody’s writing in the next aisle.', places: 'Somebody sighs in the next aisle.',
};
// And what's left of it when she gets there.
export const LEFT = {
  coats: 'The small coats on the low rail are still swinging.', shoes: 'There’s a small shoe on the floor, and it’s still rocking.', boxes: 'One of the boxes on the bottom shelf is still moving.', phones: 'One of the phones is ringing. It stops when you get close to it.',
  glasses: 'All of them are standing with their arms open, and they’re facing the aisle.', bags: 'The bags on the low hooks are still swinging, and one of them’s open.', teeth: 'The water’s still moving in one of the cups on the bottom shelf.', canes: 'The canes are knocking against each other, one after the other, all the way down the aisle.',
  letters: 'There’s a pencil rolling along the bottom shelf.', places: 'There’s a blanket on every shelf, with a pillow, a cup and a tag. They’re all made up for children.',
};
export const SAYS = {
  down: 'It said B2 upstairs.', slip: 'I lost it two weeks ago. Learn to write a date.', young: 'I was four in 1989!', ledger: 'It’s the same date in the ledger and on my slip.', hello: 'Hey! Do you work here?', low: 'They’re only going through the low ones.', cord: 'I didn’t touch that one.', glasses: 'They weren’t facing me before.', phone: 'Hello? You left your phone here.',
  places: 'They gave me one of those.', far: (y) => `I’m in ${y}. It’s further in.`, near: 'It’s in here somewhere.', wet: 'It’s still wet.', out: 'There’s a door at the end of this row.', back: 'I’m not leaving without it.', tag: 'I don’t want to know who that belongs to.', up: 'I’m up here.', mom: 'She came and got me. I remember it.',
};
export const PA = { found: '“An umbrella has been handed in. Would its owner please come to the counter on B3?”', girl: '“We’ve got a little girl here. She’s about four, she’s wearing a straw hat, and she says that her name’s Agnes. Would her mother please come to the counter?”' };

export const tagsOf = ({ year, slip, kind }) => ({
  slip: { t: LOOKS[kind], when: slip.date, where: 'On a train', n: 'Still wet.' },
  ledger: { t: 'What they’ve lost, and when', when: '11:02. One glove, last week.', where: '11:17. A trumpet, on Sunday.', n: `11:31. ${slip.date}. The rest of that line’s wet, and it can’t be read. They haven’t signed out.`, plain: true },
  coat: { t: 'Coat, gray, medium', when: `February 2, ${year - 1}`, where: 'Keiō Line, third car', n: 'The owner came in. She said that it wasn’t hers anymore.' },
  raincoat: { t: 'Raincoat, yellow, for a child', when: slip.date, where: 'Platform 1', n: '' },
  heel: { t: 'Shoe, left, 24 centimeters', when: `March 3, ${year - 1}`, where: 'Stairs to the north exit', n: 'The right one hasn’t been reported.', says: 'How do you lose one shoe and keep walking?' },
  small: { t: 'Shoe, right, 15 centimeters', when: slip.date, where: 'Platform 1', n: '' },
  box: { t: 'Box, taped shut', when: `November 19, ${year - 6}`, where: 'On a luggage rack', n: 'He’s asked us not to open it.', says: 'Who did? The box?' },
  phone: { t: 'Telephone, silver', when: 'Tonight', where: 'On the stairs behind the counter', n: 'It rings every few minutes.' },
  frames: { t: 'Glasses, brown', when: `May 14, ${year - 1}`, where: 'On a bench on platform 2', n: 'If you put them away facing the wall, they’ve turned around in the morning.' },
  mine: { t: 'School bag. It says Agnes Khan on the inside.', when: 'Tomorrow, at twenty past seven in the morning', where: 'On the crossing in front of the station', n: '', says: 'My bag’s in my room. I saw it when I left.' },
  teeth: { t: 'Teeth, upper and lower', when: 'October 3, 2031', where: 'Platform 6', n: 'Fuchū Station has got four platforms.', says: 'Brush them, then.' },
  ring: { t: 'Wedding ring', when: 'June 11, 1971', where: 'Last car, on a hand that was holding the strap', n: 'We only keep the ring.' },
  leg: { t: 'Leg, left, below the knee', when: 'April 8, 1996', where: 'Platform 3', n: 'He walked onto the train without it.' },
  mask: { t: 'Bag, with a gas mask in it', when: 'October 26, 1917', where: 'In a ditch on the road to Ypres', n: 'The mask’s been used.', says: 'That’s not even the same railway.' },
  form: { t: 'A girl. She’s four. She’s got dark hair and a straw hat.', when: slip.date, where: 'Fuchū Station, platform 1', n: 'There’s one of these in every slot on the bottom row. They’re all in the same handwriting, and the ink’s wet on this one.', says: 'Somebody’s lost their kid.', lost: true },
  boy: { t: 'Boy, about six', when: 'December 24, 1958', where: 'Asleep on the last train', n: 'Collected the same night.' },
  big: { t: 'Umbrella', when: 'Tonight', where: 'Here', n: 'It doesn’t fit on a rack.', says: SAYS.tag },
  hat: { t: 'Girl, about four, in a straw hat. She says that her name’s Agnes.', when: slip.date, where: 'Platform 1, by herself', n: 'Not collected.', says: 'I was collected! She came and got me!' },
});
