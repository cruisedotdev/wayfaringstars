// Which nights a run gets, and in what order (Agnes Khan's horror; docs/khan/HORROR17.md §4). It's dealt once, on the first
// night, and it stays in the save (kh.hor.deal), so loading a save again never changes it.
//
//   dealOut({ at, rand, mem, who, by }) → deal      at: the half-month of each night (horror_mech.js) · rand: () => 0…1 · by: a goddess, for the test saves
//                                                    mem: what's kept from the runs before this one (ui/khan/recall.js), or null · who(id): her name
//   deal  { by, n: [15 ids], x: { night: [ids] }, e: { night: look }, say: { night: text }, notes: { night: id }, first }
//     by     the goddess whose run it is, or null (the first run, or a save from before there was a deck)
//     n      what each night is · x   what comes before it on the same day · e   what's different about her room that evening (evenings.js)
//     say    something that the goddess says to her when it begins · notes   a page in her own handwriting, about something that's coming
//     first  who they pretend to be when they knock for the first time on the last night
//
// The first run is always CLASSIC, and it's nobody's. It's shuffled once a run has been finished in this browser (mem.last).
// The first tape, the hallway, the church and the last night are in every run. What hasn't been seen yet is dealt first.
export const NIGHTS = 15;
export const GODS = ['darley', 'godolphin', 'byerley'];
export const TINT = { darley: '#ff6f6f', godolphin: '#7fb6ff', byerley: '#d99a3c' };
export const GOD = { darley: 'Darley', godolphin: 'Godolphin', byerley: 'Byerley' };

// lo, hi   the first and the last night that it can be · after   these come first, if they're in it · need   it can't be in it without them
// read     there's more to read than to walk through, so there are never three of them in a row · next   the night after it belongs to it
// long     it takes seven minutes or more, and there are never more than LONG of those in a run
// day      what comes before it on the same day · by   whose it is. Nobody else's run has it · warn   what the page in her own handwriting says
const N = (lo, hi, o = {}) => ({ lo, hi, after: [], need: [], ...o });
export const CARDS = {
  n2: N(2, 4, { warn: 'You’ll get two mails at the same time. The one that wants something from you is real.' }),
  n3: N(3, 6, { after: ['n2'], need: ['n2'] }),
  n4: N(4, 11, { after: ['n3'], need: ['n3'], read: true, warn: 'The girl on the tapes had Room 214 before you did.' }),
  n5: N(2, 10, { read: true, warn: 'One day you’ll wake up and there won’t be anybody here. It’s only for a day.' }),
  n6: N(4, 13, { after: ['n5'], day: ['late'], warn: 'You’re the only one in that race. Don’t look behind you.' }),
  n7: N(4, 13, { after: ['n5'], need: ['n5'], read: true, warn: 'Don’t go and wash your face.' }),
  n8: N(4, 13, { after: ['n5', 'n2', 'n3', 'n4'], warn: 'There’s a fourth tape. Don’t turn around while it’s on.' }),
  n9: N(5, 11, { after: ['n5', 'n2', 'n3'], need: ['n5'], next: 'n10', read: true, warn: 'Your phone’s under the mattress.' }),
  n11: N(6, 11, { warn: 'It’s only the corridor, but it’s a lot longer than it was. When you get to the hole, stay close to the wall.' }),
  n12: N(6, 13, { warn: 'You won’t be able to see anything in the snow. Stand still, and listen for the pump.' }),
  n13: N(7, 13, { after: ['n12'], warn: 'When you’re in the box, keep the lid shut until he’s gone.' }),
};
// Fifteen more (docs/khan/HORROR17.md §5; deck/).
const MORE = {
  turf: N(2, 12, { long: true, by: 'darley', warn: 'Follow the rail. It goes through the school.' }),
  fest: N(2, 13, { long: true, by: 'darley', warn: 'Everything on the list is yours. Hang all five of them on the gate, and it opens.' }),
  chairs: N(4, 13, { by: 'darley', warn: 'When the music stops, sit down. There’s always one left, and it’s the one that doesn’t creak.' }),
  hunt: N(2, 12, { by: 'darley', warn: 'Look at the drawing, and then look at where you are.' }),
  story: N(5, 13, { read: true, by: 'darley', warn: 'You have to finish the last story. Give it a good ending.' }),
  tank: N(2, 13, { long: true, by: 'godolphin', warn: 'That tank isn’t empty.' }),
  sea: N(2, 13, { by: 'godolphin', warn: 'It’s coming through the ceiling. Go upstairs and pull the plug.' }),
  ward: N(5, 13, { by: 'godolphin', warn: 'Your bed’s number 214. Keep going the way that the numbers go up.' }),
  lullaby: N(2, 13, { by: 'godolphin', warn: 'When she stops humming, stand still.' }),
  exam: N(5, 13, { long: true, after: ['n2', 'n3'], read: true, by: 'byerley', warn: 'You can’t study for it. It’s all about you.' }),
  drill: N(2, 13, { long: true, by: 'byerley', warn: 'There isn’t a fire. Follow the man on the signs anyway.' }),
  trench: N(3, 13, { long: true, by: 'byerley', warn: 'Read the message before you hand it over.' }),
  stairs: N(2, 13, { warn: 'Stand still on the stairs, and let them go past you.' }),
  umbrella: N(2, 13, { long: true, warn: 'Yours is still wet.' }),
  fair: N(2, 12, { long: true, warn: 'Knock on the walls. You can hear which ones are real.' }),
};
Object.assign(CARDS, MORE);
export const DAYS = {
  d1: N(3, 9), d2: N(4, 12, { warn: 'Have a nice time on Sunday. Eat as much as you can.' }), form: N(5, 12, { after: ['n2', 'n3'], warn: 'The counselor’s real. Tell her the truth.' }),
  d4: N(5, 13, { warn: 'Somebody’s going to be in your seat on Wednesday.' }), bend: N(3, 12, { warn: 'If it gets too narrow, you can turn around.' }), milk: N(5, 13, { warn: 'The konbini’s two streets away. It’s the way home that takes so long.' }),
  big: N(5, 13, { winter: true, warn: 'The handles get higher. Keep going.' }),
};
const LAST = { n14: { warn: 'There’s somebody behind you in the church. You don’t have to turn around.' }, n15: { warn: 'Ask every one of them about all four of the rules. I didn’t.' } };
const LONG = 4; const EACH = 5; // EACH: of the days and strange places, in one run
const SOLO = ['n1', 'n10', 'n14', 'n15', 'late', 'd3']; // the ones that aren't in the two lists above
export const ALL = [...SOLO, ...Object.keys(CARDS), ...Object.keys(DAYS)];
export const warnOf = (id) => (CARDS[id] || DAYS[id] || LAST[id])?.warn || null;

// The first run, and a save from before there was a deck: the order that it's always been in.
// (A save that's from before race day was moved still has it before the eleventh.)
export const CLASSIC = {
  by: null, n: Array.from({ length: NIGHTS }, (_, i) => `n${i + 1}`), x: { 4: ['d1'], 6: ['late'], 7: ['form'], 8: ['bend'], 9: ['d2', 'milk'], 11: ['late'], 12: ['d4'], 13: ['big'] },
  e: { 4: 'bed', 5: 'marks', 6: 'down', 7: 'four', 8: 'small', 9: 'mirror', 10: 'long', 11: 'one', 12: 'blind', 13: 'box', 14: 'two' }, say: {}, notes: {}, first: null,
};
const LOOKS = Object.values(CLASSIC.e); const LOOK_OF = { n12: 'blind', n13: 'box' };

const shuffled = (l, r) => l.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
export const isWinter = (abs) => abs % 24 >= 22 || abs % 24 < 4;

export function dealOut({ at, rand: r, mem = null, who = (id) => id, by = null }) {
  if (!mem?.last && !by) return CLASSIC;
  const seen = (id) => mem?.seen?.[id] || 0; const last = mem?.last || null; const had = new Set(last?.nights || []); const again = !!last;
  // Whoever's had the fewest goes next, and it's never the same one twice in a row.
  if (!by) { const l = shuffled(GODS.filter((g) => g !== last?.by), r); by = l.sort((a, b) => (mem?.by?.[a] || 0) - (mem?.by?.[b] || 0))[0]; }
  const rank = (list) => Object.keys(list).filter((id) => !list[id].by || list[id].by === by).map((id) => ({ id, k: r() + 1.2 * Math.min(3, seen(id)) + (had.has(id) ? 1 : 0) - (list[id].by ? 0.7 : 0) })).sort((a, b) => a.k - b.k).map((o) => o.id);

  // Which of them: twelve nights, and one of those is the hallway.
  const size = (id) => (CARDS[id].next ? 2 : 1); const deps = (id) => [...CARDS[id].need.flatMap(deps), id];
  const choose = () => {
    const got = new Set(['n11']); let left = NIGHTS - 4; const take = (id) => { const l = deps(id).filter((x) => !got.has(x)); const c = l.reduce((a, x) => a + size(x), 0); if (!l.length || c > left || [...got, ...l].filter((x) => CARDS[x]?.long).length > LONG) return; l.forEach((x) => got.add(x)); left -= c; };
    rank(CARDS).forEach(take); return left ? null : [...got];
  };
  // And in what order.
  const place = (ids) => {
    const hall = CARDS.n11.lo + Math.floor(r() * (CARDS.n11.hi - CARDS.n11.lo + 1)); // the hallway's as likely to be early as late
    const n = ['n1']; const left = new Set(ids); const fits = (id, s) => { const c = CARDS[id]; return s >= c.lo && s <= c.hi && (id === 'n11' ? s === hall : s !== hall && !(c.next && s + 1 === hall)) && !c.after.some((a) => left.has(a)) && !(c.read && s > 3 && isRead(n[s - 2]) && isRead(n[s - 3])); }; const isRead = (id) => !!CARDS[id]?.read || id === 'n10';
    while (n.length < NIGHTS - 2) { const s = n.length + 1; const l = [...left].filter((id) => fits(id, s)); if (!l.length) return null; const now = l.filter((id) => CARDS[id].hi === s); const id = now.length ? now[0] : l[Math.floor(r() * l.length)]; left.delete(id); n.push(id); if (CARDS[id].next) n.push(CARDS[id].next); }
    return n.length === NIGHTS - 2 && !left.size ? [...n, 'n14', 'n15'] : null;
  };
  let n = null; for (let i = 0; i < 400 && !n; i++) { const ids = choose(); for (let k = 0; ids && k < 60 && !n; k++) n = place(ids); } if (!n) return { ...CLASSIC, by };
  const night = (id) => n.indexOf(id) + 1;

  // The days in between. There's never more than one of them before the same night, and none on race day or in the middle of the ninth and tenth.
  const x = {}; for (const id of n) if (CARDS[id]?.day) x[night(id)] = [...CARDS[id].day];
  const spread = (ids) => { const y = {}; for (const id of shuffled(ids, r)) { const c = DAYS[id]; const l = []; for (let s = c.lo; s <= c.hi; s++) if (!x[s] && !y[s] && n[s - 1] !== 'n10' && !(n[s - 1] === 'n11' && n[s - 2] === 'n10') && (!c.winter || isWinter(at[s - 1])) && c.after.every((a) => night(a) < s)) l.push(s); if (!l.length) return null; y[l[Math.floor(r() * l.length)]] = [id]; } return y; };
  const days = rank(DAYS); for (let k = EACH, y = null; k > 0 && !y; k--) for (let i = 0; i < 60 && !y; i++) if ((y = spread(days.slice(0, k)))) Object.assign(x, y);

  // Her room in the evening.
  const looks = shuffled(LOOKS.filter((q) => !Object.values(LOOK_OF).includes(q)), r); const e = {}; const spare = shuffled(Object.entries(LOOK_OF).filter(([id]) => !n.includes(id)).map((q) => q[1]), r);
  for (let s = 4; s < NIGHTS; s++) e[s] = LOOK_OF[n[s - 1]] || looks.pop() || spare.pop() || 'marks';

  // What she says, and what she remembers.
  const say = {}; const free = shuffled([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], r).filter((s) => n[s - 1] !== 'n10'); say[2] = OPEN[by]; const lines = shuffled(SAYS[by], r); const mine = again ? shuffled(recalled(by, mem, who), r).slice(0, 3) : [];
  if (mine.length) say[2] = mine.shift(); for (const t of mine) say[free.shift()] = t; for (const t of lines.slice(0, 4)) say[free.shift()] = t;

  // Somebody was here: one about the last night, one about something else that's always in it, and one or two about whatever else is coming.
  const notes = {}; if (again) {
    const put = (id) => { const w = Object.keys(x).find((s) => x[s].includes(id)); const s = Number(w) || night(id); const l = [s - 1, s - 2, w ? 0 : s].filter((q) => q >= 4 && q < NIGHTS && !notes[q]); if (!s || !warnOf(id) || !l.length) return false; notes[l[0]] = id; return true; };
    put('n15'); put(r() < 0.5 ? 'n11' : 'n14'); let k = 0; for (const id of shuffled([...n.slice(3, 13), ...Object.values(x).flat()].filter((q) => q !== 'n11'), r)) if (k < 2 && put(id)) k += 1;
  }
  return { by, n, x, e, say, notes, first: last?.let || null };
}

// ───────────────────────── what she says ─────────────────────────
// It's only there in her color when a night begins. There's no name on it, and Khan doesn't answer.
const OPEN = {
  darley: 'It’s my turn, little lamb! I asked the other two, and they said yes.',
  godolphin: 'It’s only me this time, dear. The other two are letting me look after you.',
  byerley: 'You’re mine now, greenhorn. The other two were too soft on you.',
};
const SAYS = {
  darley: ['You’re still up! Good. I’m not tired, either.', 'I’ve thought of something for us to do tonight. You’re going to love it.', 'You’re doing so well, little lamb. I’d have given up by now.', 'Don’t tell Byerley about this one. She said that it was too much.', 'You looked right at me yesterday, and you didn’t see me. I nearly laughed.', 'I can’t wait for you to see the next one.'],
  godolphin: ['You don’t have to sleep if you don’t want to, dear.', 'I’ve been sitting with you for a while. You talk in your sleep.', 'You’ve got cold hands, dear. I held on to them for a bit.', 'It’s going to be a quiet one. I thought that you’d like that.', 'You left your shoes outside, dear, so I brought them in.', 'You cried a little last night. I didn’t tell the others.'],
  byerley: ['On your feet. It’s time.', 'You were late last night. I’ve written it down.', 'There’s nothing wrong with your legs. I’ve checked them.', 'That was a poor effort yesterday, so we’re going again.', 'Sit up straight when I’m talking to you.', 'You’ve got nine minutes to feel sorry for yourself, and then you’re getting up.'],
};
// What really happened the last time that somebody played it (mem.last: horror_mech.js, summary).
const TIMES = { 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth' };
const THING = { letters: 'your grandmother’s letters', photo: 'the photograph from over your bed', rosary: 'your rosary', drum: 'your drum', labels: 'your label maker' };
function recalled(by, mem, who) {
  const l = mem.last; const D = (a, b, c) => ({ darley: a, godolphin: b, byerley: c })[by]; const out = [];
  const let_ = l.let && who(l.let); const real = l.real && who(l.real); const gave = (l.given || []).map((id) => THING[id]).filter(Boolean)[0]; const gone = (l.given || []).find((id) => !THING[id] && !/^medal/.test(id));
  if (l.how === 'clairvoyance' && real) out.push(D(`You went home with ${real} last time. We let you, and now you’re back!`, `You went home with ${real} last time, dear. I was happy for you. It didn’t last, did it?`, `You walked out of here with ${real} last time. That won’t happen twice.`));
  else if (let_) out.push(D(`You opened the door for ${let_} last time. That was me! I did her voice.`, `You opened the door for ${let_} last time, dear. It wasn’t her. I’m sorry about that.`, `You opened the door for ${let_} last time without checking. Do it properly.`));
  else if (l.how === 'psychosis') out.push(D('You ran out of floor last time. You were so close!', 'We got all the way across your floor last time, dear. You looked very tired.', 'You lost the entire floor last time. I expect better.'));
  else if (l.how === 'offerance') out.push(D('You wouldn’t open the door for anybody last time. You’re no fun!', 'You didn’t open the door for anybody last time, dear. It must have been lonely.', 'You held that door until morning last time. You’ll have to do it again.'));
  if (l.sentReal && real) out.push(D(`You sent ${real} away last time, and it was really her! I couldn’t believe it.`, `You sent ${real} away last time, dear. She waited on the stairs for you.`, `You sent ${real} away last time. That was a mistake.`));
  if (gave) out.push(D(`You gave us ${gave} last time, and here you are with ${gave === THING.letters ? 'them' : 'it'} again!`, `You gave us ${gave} last time, dear. I put ${gave === THING.letters ? 'them' : 'it'} back for you.`, `You handed over ${gave} last time. I’ll be wanting ${gave === THING.letters ? 'them' : 'it'} again.`));
  if (gone) out.push(D(`You wrote ${who(gone)}’s name down for us last time. Does she know?`, `You gave us ${who(gone)} last time, dear. She doesn’t remember it.`, `You gave up ${who(gone)} last time. It took you less than a minute.`));
  if (l.broke > 1) out.push(D(`You broke ${l.broke} of our rules last time. I was counting!`, `You broke ${l.broke} of our rules last time, dear. They were there to help you.`, `You broke ${l.broke} rules last time. I’ve still got the list.`)); else if (l.broke === 0) out.push(D('You kept all of our rules last time. Let’s see if you can do it again!', 'You kept every rule last time, dear. I was proud of you.', 'You kept every rule last time. Don’t get comfortable.'));
  if (l.truth === false) out.push(D('You never turned around in the church last time. You missed it!', 'You wouldn’t turn around in the church last time, dear. You can this time, if you’d like to.', 'You wouldn’t turn around in the church last time. You’ll get another chance.'));
  if (l.milk?.of > 5 && l.milk.n * 2 < l.milk.of) out.push(D('You kept forgetting the milk last time.', 'You forgot about the milk last time, dear. You got so thin.', 'You didn’t fill that bowl last time. Fill it.'));
  if (l.by && l.by !== by) out.push(D(`${GOD[l.by]} did the last one. Mine’s better!`, `${GOD[l.by]} had you last time, dear. I’ll be gentler than she was.`, `${GOD[l.by]} had you last time, and it shows.`));
  const k = TIMES[(mem.runs || 0) + 1]; if (k) out.push(D(`This is the ${k} time that you’ve done this with us!`, `This is the ${k} time, dear. You keep coming back.`, `This is your ${k} time. You should know the way by now.`));
  return out;
}
