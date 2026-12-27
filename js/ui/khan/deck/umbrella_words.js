// What's written down in the lost and found (Agnes Khan's horror; docs/khan/HORROR18.md): the slip, the ledger, the tags, and what there is to hear. umbrella.js has the place and the version in words, and
// both of them get it from here. There's nothing in here that needs a browser, so tools/umbrella-check.mjs can use it.
//
//   dice(seed)               the same one as in stairs_kit.js
//   slipOf(seed, year)       → { row, side, slot, year, month, day, date, years }. where hers is, and what's on the slip. years: which year each row is
//   orderOf(seed)            → which of the aisles comes when
//   tagsOf(R)                → { id: { t, when, where, n, says } }. says: what Khan whispers when she's read it
//
// Somebody's looking for a girl who's four. It's Khan, when she was that old, and nobody says so. Whatever they've touched is low down, and it's all from the same day.
export const dice = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mix = (r, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const ROWS = 21; export const THEN = 1989; // the summer that she was in Japan with her mother
export function slipOf(seed, year = 2004) {
  const r = dice(seed + 31); r(); const back = Math.max(3, year - THEN); let row = Math.min(back, 13 + Math.floor(r() * 4)); if (row > 7 && row < 13) row = 7; /* the rows in the middle are shorter */ const m = 6 + Math.floor(r() * 2); const day = 3 + Math.floor(r() * 25); const side = r() < 0.5 ? 1 : -1; const slot = Math.floor(r() * 6);
  // One row for each year, only that some of them are missing. Past hers they go back faster and faster.
  const years = Array.from({ length: ROWS }, (_, i) => (i <= row ? year - Math.round(back * i / row) : THEN - Math.round((i - row) * 2 + (i - row) ** 2 * 1.4)));
  return { row, side, slot, year: THEN, month: MONTHS[m], day, date: `${MONTHS[m]} ${day}, ${THEN}`, years };
}
export const kindOf = (seed) => { const r = dice(seed + 63); r(); return ['plastic', 'black', 'ears'][Math.floor(r() * 3)]; };
export const HERS = { plastic: 'the clear one with your name on the handle', black: 'the black one with the scratched handle', ears: 'the small one with the ears' };
export const LOOKS = { plastic: 'Umbrella, clear. There’s a name on the handle.', black: 'Umbrella, black. The handle’s scratched.', ears: 'Umbrella, for a child. It’s got ears.' };
export const goalOf = (kind) => `Find your umbrella. It’s ${HERS[kind]}, and it’s still wet.`;

// ── the aisles ──
// Something happens in four of them at most: somebody's heard from one of the first three, the bags have been touched, the light goes off at LIGHT, and there's a caramel in the last one. There's nothing in the others except for
// what people have lost, and that's a long way between the bags and the light. How long it's been quiet decides whether it happens at all (E.d.rest in umbrella.js).
export const BAGS = 3; export const LIGHT = 7; export const LETTERS = 8;
export const orderOf = (seed) => { const r = dice(seed + 77); r(); return ['coats', ...mix(r, ['shoes', 'boxes']), 'bags', ...mix(r, ['phones', 'glasses']), ...mix(r, ['teeth', 'canes']), 'letters', 'places']; };
// What there is to hear when somebody's in that one and she's in the one before it.
export const HEARD = {
  shoes: 'Somebody picks up a shoe in the next aisle, and puts it down again.', boxes: 'A cardboard box scrapes along a shelf in the next aisle.', bags: 'Buckles are being undone in the next aisle.',
};
export const TOUCHED = 'The bags on the low hooks are still swinging, and one of them’s open.'; export const DARK = 'The light goes off in the next aisle.'; export const HUSH = 'It goes quiet in the next aisle.';
export const SAYS = {
  slip: 'I lost it two weeks ago. I was four in 1989!', hello: 'Hey! Do you work here?', caramel: 'They gave me one of these.', wet: 'It’s still wet.', back: 'I’m not leaving without it.', here: 'Hey! I’m over here!', up: 'I’m up here.',
};
export const PA = { found: '“An umbrella has been handed in. Would its owner please come to the counter?”', girl: '“We’ve got a little girl here. She’s about four, she’s wearing a straw hat, and she says that her name’s Agnes. Would her mother please come to the counter?”' };
export const HOME = 'Go home. There’s a door at the end of the row for 1989.';
export const END = {
  run: 'Somebody’s running. They’re coming from the back of the hall.', hat: 'They stop right across from you. The straw hat’s picked up off the rail, and it turns around. There’s nobody holding it.', gap: 'They stop right across from you. The small umbrellas are pushed apart, and there’s nobody behind them.', on: 'They sigh, and then they go on to the counter.',
  bell: 'Somebody’s ringing the bell at the counter, again and again.', done: 'The bell stops when you come in. There’s another line in the ledger.',
};

export const tagsOf = ({ slip, kind }) => ({
  slip: { t: LOOKS[kind], when: slip.date, where: 'On a train', n: 'Still wet.', says: SAYS.slip },
  ledger: { t: 'What they’ve lost, and when', when: '11:02. One glove, last week.', where: '11:17. A trumpet, on Sunday.', n: `11:31. ${slip.date}. The rest of that line’s wet, and it can’t be read. They haven’t signed out.`, plain: true },
  signed: { t: 'The last two lines', when: `11:31. A girl, four. ${slip.date}.`, where: 'Collected at 12:04.', n: '', plain: true, says: 'Good. Go home, then.' },
  raincoat: { t: 'Raincoat, yellow, for a child', when: slip.date, where: 'Platform 1', n: '' },
  mine: { t: 'School bag. It says Agnes Khan on the inside.', when: 'Tomorrow, at twenty past seven in the morning', where: 'On the crossing in front of the station', n: '', says: 'My bag’s in my room. I saw it when I left.' },
  mask: { t: 'Bag, with a gas mask in it', when: 'October 26, 1917', where: 'In a ditch on the road to Ypres', n: 'The mask’s been used.', says: 'That’s not even the same railway.' },
  form: { t: 'A girl. She’s four. She’s got dark hair and a straw hat.', when: slip.date, where: 'Fuchū Station, platform 1', n: 'There’s one of these in every slot on the bottom row, and the ink’s wet on this one.', lost: true },
  hat: { t: 'Girl, about four, in a straw hat. She says that her name’s Agnes.', when: slip.date, where: 'Platform 1, by herself', n: 'Not collected.', says: 'I was collected! She came and got me!' },
});
