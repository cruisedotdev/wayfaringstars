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
// What's in here is waiting for somebody, and tonight they're all coming to get it. In the first half that's only somebody who's heard from one of the first three, and bags that have been touched. Whoever's one aisle ahead of her
// has got a wet umbrella, and puts it down at the end of each aisle to have both hands free (AHEAD). At MID it's telephones or clocks, and only the ones that are there do anything: one of them rings, and somebody's at the counter,
// or they all stop. The light goes off at LIGHT. After that half of the gloves have been collected, and then everything (GONE), and from there on the lamps go out behind her. The last bed's as long as she is, and it's got a tag on it.
// How long it's been quiet decides whether it happens at all (E.d.rest in umbrella.js).
export const BAGS = 3; export const AHEAD = [4, 5, 12]; export const MID = 8; export const LIGHT = 11; export const GONE = 13; export const LETTERS = 14;
export const orderOf = (seed) => { const r = dice(seed + 77); r(); return ['coats', ...mix(r, ['shoes', 'boxes']), 'bags', ...mix(r, ['cases', 'books']), ...mix(r, ['glasses', 'keys']), ...mix(r, ['phones', 'clocks']), ...mix(r, ['teeth', 'canes']), 'gloves', 'gone', 'letters', 'places']; };
// What there is to hear when somebody's in that one and she's in the one before it.
export const HEARD = {
  shoes: 'Somebody picks up a shoe in the next aisle, and puts it down again.', boxes: 'A cardboard box scrapes along a shelf in the next aisle.', bags: 'Buckles are being undone in the next aisle.',
};
export const TOUCHED = 'The bags on the low hooks are still swinging, and one of them’s open.'; export const DARK = 'The light goes off in the next aisle.'; export const HUSH = 'It goes quiet in the next aisle.';
export const WET = ['There’s a wet umbrella hanging at the end of this aisle. It hasn’t got a tag.', 'It’s hanging at the end of this one now.', 'The wet umbrella’s at the end of this one, too.']; export const WARM = 'The handle’s still warm.';
export const PHONE = { ring: 'One of the phones is ringing.', on: 'There’s nobody there. Then somebody rings a bell on the other end, and you can hear it ring at the counter, too.', off: 'The phone stops ringing, and somebody rings the bell at the counter.' };
export const CLOCKS = { tick: 'You can hear all of them ticking.', stop: 'All of the clocks stop.' }; export const BEHIND = 'The light goes off in the aisle that you’ve just come out of.';
export const SAYS = {
  slip: 'I lost it two weeks ago. I was four in 1989!', hello: 'Hey! Do you work here?', caramel: 'They gave me one of these.', wet: 'It’s still wet.', back: 'I’m not leaving without it.', here: 'Hey! I’m over here!', up: 'I’m up here.', phone: 'Hello? This isn’t my phone!',
};
export const PA = { found: '“An umbrella has been handed in. Would its owner please come to the counter?”', girl: '“We’ve got a little girl here. She’s about four, she’s wearing a straw hat, and she says that her name’s Agnes. Would her mother please come to the counter?”' };
export const HOME = 'Go home. There’s a door at the end of the row for 1989.';
export const END = {
  run: 'Somebody’s running. They’re coming from the back of the hall.', hat: 'They stop right across from you. The straw hat’s picked up off the rail, and it turns around. There’s nobody holding it.', gap: 'They stop right across from you. The small umbrellas are pushed apart, and there’s nobody behind them.', on: 'They sigh, and then they go on to the counter.',
  bell: 'Somebody’s ringing the bell at the counter, again and again.', done: 'The bell stops when you come in. There’s another line in the ledger.',
};

export const AGAIN = '11:46. The same girl. Tonight.';
export const tagsOf = ({ slip, kind }) => ({
  slip: { t: LOOKS[kind], when: slip.date, where: 'On a train', n: 'Still wet.', says: SAYS.slip },
  ledger: { t: 'What they’ve lost, and when', when: '11:02. One glove, last week.', where: '11:17. A trumpet, on Sunday.', n: `11:31. ${slip.date}. The rest of that line’s wet, and it can’t be read. They haven’t signed out.`, plain: true },
  signed: { t: 'The last two lines', when: `11:31. A girl, four. ${slip.date}.`, where: 'Collected at 12:04.', n: '', plain: true, says: 'Good. Go home, then.' },
  // The bell's been rung while she was between the shelves, and there's one more line. It's also what's under the last two when she goes home (umbrella.js).
  again: { t: 'The last two lines', when: `11:31. ${slip.date}. The rest of that line’s wet.`, where: AGAIN, n: 'They haven’t signed out.', plain: true, says: 'There was nobody here!' },
  gone: { t: 'Hat, felt, for a man', when: 'March 3, 1962', where: 'Platform 2', n: 'Collected tonight, at 11:49.', says: 'Who comes back for a hat after forty years?' },
  me: { t: 'A girl. It says Agnes Khan on the inside of her coat.', when: 'Tonight', where: 'Between the shelves', n: 'Somebody’s coming for her.', says: 'I’m not lost! I came here by myself!' },
  raincoat: { t: 'Raincoat, yellow, for a child', when: slip.date, where: 'Platform 1', n: '' },
  mine: { t: 'School bag. It says Agnes Khan on the inside.', when: 'Tomorrow, at twenty past seven in the morning', where: 'On the crossing in front of the station', n: '', says: 'My bag’s in my room. I saw it when I left.' },
  mask: { t: 'Bag, with a gas mask in it', when: 'October 26, 1917', where: 'In a ditch on the road to Ypres', n: 'The mask’s been used.', says: 'That’s not even the same railway.' },
  form: { t: 'A girl. She’s four. She’s got dark hair and a straw hat.', when: slip.date, where: 'Fuchū Station, platform 1', n: 'There’s one of these in every slot on the bottom row, and the ink’s wet on this one.', lost: true },
  hat: { t: 'Girl, about four, in a straw hat. She says that her name’s Agnes.', when: slip.date, where: 'Platform 1, by herself', n: 'Not collected.', says: 'I was collected! She came and got me!' },
});
