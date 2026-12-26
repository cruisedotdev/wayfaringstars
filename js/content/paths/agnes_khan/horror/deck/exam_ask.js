// The questions in the exam (Agnes Khan's horror; docs/khan/HORROR17.md). They're all about her, and they come out of the save.
//
//   paper(ctx, rand) → [{ id, kind, q, right, opts: [4], her, why }]     twelve of them. her: what somebody at the door says, for the ones about the rules. why: what it says next to a wrong answer to one of those
//
// Three are about the rules at the door (ask.js), with something that somebody who isn't real would say. The other nine are about her races, her people, these nights, and where she comes from.
// Each question gives back { q, right, wrong } or null, if there isn't enough in this save to ask it. None of the wrong answers can ever be right, too.
import { hor, THINGS } from '../../horror_mech.js';
import { ASK, RULES } from '../ask.js';

const NUM = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
const NTH = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth'];
const word = (n) => NUM[n] || String(n); const nth = (n) => NTH[n] || `Number ${n}`; const low = (t) => t.toLowerCase();
const shuffled = (l, r) => l.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
// Three other numbers that are close to it.
const near = (n, r, { min = 0, max = 99, by = [1, 2, 3, 4] } = {}) => shuffled(by.flatMap((d) => [n - d, n + d]).filter((x) => x >= min && x <= max && x !== n), r).slice(0, 3);
const races = (c) => c.game.state.career?.races || []; const wins = (c) => races(c).filter((x) => x.place === 1);
const COURSES = ['Tokyo', 'Nakayama', 'Kyoto', 'Hanshin', 'Chukyo', 'Sapporo', 'Hakodate', 'Fukushima', 'Niigata', 'Kokura'];
const RACES = ['Arima Kinen', 'Japan Cup', 'Takarazuka Kinen', 'Yasuda Kinen', 'Mile Championship', 'February Stakes', 'Sprinters Stakes', 'Nikkei Sho'];
const GIRLS = ['flora', 'flight', 'luft', 'konig', 'caviar', 'manowar', 'reddesire', 'zange', 'rosebud', 'sunrise'];
const people = (c) => GIRLS.filter((id) => c.game.state.bonds[id]?.met && c.game.content.cast[id]); const nameOf = (c) => (id) => c.game.name(id);
// The one that's a good way ahead of all of the others, or null.
const top = (l, by, { least, lead }) => { const s = [...l].sort((a, b) => by(b) - by(a)); return s.length > 3 && by(s[0]) >= least && by(s[0]) - by(s[1]) >= lead ? s : null; };
const PLAIN = (n) => n && !/·/.test(n);

// What each of the nights was, in one line.
export const DID = {
  n1: 'You watched the first tape.', n2: 'You watched the second tape.', n3: 'You watched the third tape.', n4: 'You were the girl who had Room 214 before you.', n5: 'You woke up, and the school was empty.', n6: 'You ran a race that nobody else was in.', n11: 'You walked down the corridor with one boot on.',
  turf: 'You ran a race that went through the school.', fest: 'You went to a festival.', chairs: 'You played musical chairs.', hunt: 'You went on a treasure hunt.', story: 'You told a ghost story.', tank: 'You went to an aquarium.', sea: 'You found a beach upstairs.', ward: 'You woke up in a hospital bed.',
  lullaby: 'You followed somebody who was humming.', drill: 'You did a fire drill.', wait: 'You took a number and waited.', stairs: 'You went down a lot of stairs.', umbrella: 'You went to get your umbrella.', fair: 'You got lost in a school fair.',
};

const Q = {
  // ── her races ──
  ran: { kind: 'race', f: (c, r) => { const n = races(c).length; return n ? { q: 'How many races have you run?', right: word(n), wrong: near(n, r, { min: 1 }).map(word) } : null; } },
  won: { kind: 'race', f: (c, r) => { if (!races(c).length) return null; const n = wins(c).length; return { q: 'How many races have you won?', right: word(n), wrong: near(n, r, { max: Math.max(4, races(c).length) }).map(word) }; } },
  first: { kind: 'race', f: (c, r) => { const x = races(c)[0]; return x?.place > 0 ? { q: 'Where did you finish in your first race?', right: nth(x.place), wrong: near(x.place, r, { min: 1, max: Math.max(5, x.field || 12) }).map(nth) } : null; } },
  last: { kind: 'race', f: (c, r) => { const l = races(c); const x = l[l.length - 1]; return l.length > 1 && x.place > 0 ? { q: 'Where did you finish in your last race?', right: nth(x.place), wrong: near(x.place, r, { min: 1, max: Math.max(5, x.field || 12) }).map(nth) } : null; } },
  where: { kind: 'race', f: (c, r) => { const x = races(c)[0]; return COURSES.includes(x?.course) ? { q: 'Where did you run your first race?', right: x.course, wrong: shuffled(COURSES.filter((q) => q !== x.course), r).slice(0, 3) } : null; } },
  took: { kind: 'race', f: (c, r) => { const i = races(c).findIndex((x) => x.place === 1); return i >= 0 ? { q: 'How many races did it take you to win one?', right: word(i + 1), wrong: near(i + 1, r, { min: 1 }).map(word) } : null; } },
  lastwin: { kind: 'race', f: (c, r) => { const w = wins(c); const x = w[w.length - 1]; if (!x || !PLAIN(x.name)) return null; const had = new Set(w.map((q) => q.name)); const lost = [...new Set(races(c).filter((q) => PLAIN(q.name) && !had.has(q.name)).map((q) => q.name))]; const more = RACES.filter((n) => !had.has(n) && !lost.includes(n)); return { q: 'What’s the last race that you won?', right: x.name, wrong: [...shuffled(lost, r).slice(0, 2), ...shuffled(more, r)].slice(0, 3) }; } },
  beat: { kind: 'race', f: (c, r) => { const l = shuffled(races(c).filter((x) => PLAIN(x.name) && x.place > 1 && Object.values(x.cast || {}).filter((p) => p > 0 && p < x.place).length === 1), r); const x = l[0]; if (!x || races(c).filter((q) => q.name === x.name).length > 1) return null; const id = Object.keys(x.cast).find((k) => x.cast[k] > 0 && x.cast[k] < x.place); const not = people(c).filter((k) => !x.cast[k]); return not.length > 2 && c.game.content.cast[id] ? { q: `Who beat you in the ${x.name}?`, right: nameOf(c)(id), wrong: shuffled(not, r).slice(0, 3).map(nameOf(c)) } : null; } },
  dirt: { kind: 'race', f: (c, r) => { const n = races(c).filter((x) => x.surface === 'dirt').length; return n && races(c).length > 3 ? { q: 'How many of your races were on dirt?', right: word(n), wrong: near(n, r, { max: races(c).length }).map(word) } : null; } },
  lastplace: { kind: 'race', f: (c, r) => { const n = races(c).filter((x) => x.place === 2).length; return n && races(c).length > 3 ? { q: 'How many times have you been second?', right: word(n), wrong: near(n, r, { max: Math.max(4, races(c).length) }).map(word) } : null; } },
  // ── her people ──
  rival: { kind: 'people', f: (c, r) => { const s = top(people(c), (id) => c.game.state.bonds[id].rivalry || 0, { least: 35, lead: 6 }); return s ? { q: 'Who’s your biggest rival?', right: nameOf(c)(s[0]), wrong: shuffled(s.slice(1), r).slice(0, 3).map(nameOf(c)) } : null; } },
  likes: { kind: 'people', f: (c, r) => { const s = top(people(c), (id) => c.game.state.bonds[id].bond || 0, { least: 50, lead: 6 }); return s ? { q: 'Which of these girls likes you the most?', right: nameOf(c)(s[0]), wrong: shuffled(s.slice(1), r).slice(0, 3).map(nameOf(c)) } : null; } },
  oath: { kind: 'people', f: (c, r) => { const id = c.game.state.flags.oath; const l = people(c).filter((q) => q !== id); return id && c.game.content.cast[id] && l.length > 2 ? { q: 'Who did you swear to take to the top of the world?', right: nameOf(c)(id), wrong: shuffled(l, r).slice(0, 3).map(nameOf(c)) } : null; } },
  // ── these nights ──
  gave: { kind: 'night', f: (c, r) => { const { given } = hor(c.game); const g = shuffled(Object.keys(THINGS).filter((id) => given.includes(id)), r)[0]; const not = [...Object.keys(THINGS).filter((id) => !given.includes(id)).map((id) => THINGS[id].label), 'Your boots', 'Your winter coat', 'Your cup']; return g ? { q: 'Which of these did you give away?', right: THINGS[g].label, wrong: shuffled(not, r).slice(0, 3) } : null; } },
  // Never the one that's just been, and never one that was the same as another.
  did: { kind: 'night', f: (c, r) => { const H = hor(c.game); const n = (H.deal?.n || []).slice(0, H.night); const l = n.map((id, i) => [id, i + 1]).filter(([id, i]) => DID[id] && i < H.night); const [id, i] = shuffled(l, r)[0] || []; if (!id) return null; const other = shuffled(l.filter((x) => x[0] !== id), r).slice(0, 2).map((x) => x[0]); const more = shuffled(Object.keys(DID).filter((k) => !n.includes(k)), r); return { q: `What did you do on the ${low(NTH[i])} night?`, right: DID[id], wrong: [...other, ...more].slice(0, 3).map((k) => DID[k]) }; } },
  bowl: { kind: 'night', f: (c, r) => { const M = hor(c.game).milk || {}; return M.of > 1 ? { q: 'How many times have you filled the bowl?', right: word(M.n), wrong: near(M.n, r, { max: Math.max(4, M.of + 1), by: [1, 2, 3] }).map(word) } : null; } },
  // ── where she comes from ──
  emee: { kind: 'home', f: (c, r) => ({ q: 'How old is your grandmother?', right: 'Eighty', wrong: shuffled(['Seventy-three', 'Seventy-six', 'Seventy-nine', 'Eighty-two', 'Eighty-five'], r).slice(0, 3) }) },
  six: { kind: 'home', f: (c, r) => ({ q: 'How old were you when your grandmother came and got you?', right: 'Six', wrong: shuffled(['Four', 'Five', 'Seven', 'Eight'], r).slice(0, 3) }) },
  frog: { kind: 'home', f: (c, r) => ({ q: 'Why did you bite Flora?', right: 'She took your frog.', wrong: shuffled(['She took your drum.', 'She sat on your bed.', 'She called you short.', 'She pulled your ear.'], r).slice(0, 3) }) },
  town: { kind: 'home', f: (c, r) => ({ q: 'How do you spell the name of your town?', right: 'Mörön', wrong: shuffled(['Mörrön', 'Möröm', 'Morön', 'Mörun'], r).slice(0, 3) }) },
  drum: { kind: 'home', f: (c, r) => ({ q: 'Who made your drum?', right: 'Your grandmother', wrong: shuffled(['Your father', 'Your mother', 'A man in Mörön', 'You did'], r).slice(0, 3) }) },
};

// What somebody at the door says, and only one of the rules is broken in it. [the question in ask.js, which of the bad answers, whose it is]
const SAID = {
  1: [['time', 1], ['ate', 1], ['came', 0], ['socks', 1], ['snow', 0]], 2: [['met', 0, 'flora'], ['met', 0, 'caviar'], ['met', 0, 'reddesire'], ['met', 0, 'counselor']],
  3: [['want', 1], ['want', 2], ['shut', 0], ['owe', 0]], 4: [['dream', 0], ['dream', 1], ['mitten', 0], ['father', 0]],
};
const WHY = { 1: 'She didn’t answer what you asked.', 2: 'She got all of it right, and nobody remembers it that well.', 3: 'She doesn’t want anything.', 4: 'You’ve never told anybody about that.' };
export function doors(c, r) {
  return shuffled([1, 2, 3, 4], r).slice(0, 3).map((n) => {
    const ok = SAID[n].filter(([, , who]) => !who || who === 'counselor' || c.game.state.bonds[who]?.met); const [id, i, who] = ok[Math.floor(r() * ok.length)]; const a = ASK.find((x) => x.id === id); const said = who ? a.bad[who][i] : a.bad[i]; const rule = (k) => RULES[k - 1].t;
    return { id: `rule${n}`, kind: 'rule', q: 'Somebody’s at your door. Which rule is she breaking?', her: [a.q, said], right: rule(n), opts: [1, 2, 3, 4].map(rule), why: WHY[n] };
  });
}
export function asked(c, id, r) { const o = Q[id].f(c, r); if (!o || new Set([o.right, ...o.wrong]).size < 4) return null; return { id, kind: Q[id].kind, q: o.q, right: o.right, opts: o.wrong }; }
export const IDS = Object.keys(Q);

export function paper(c, r) {
  const all = shuffled(IDS, r).map((id) => asked(c, id, r)).filter(Boolean); const of = (k) => all.filter((x) => x.kind === k); const got = [...of('night').slice(0, 2), ...of('people').slice(0, 2), ...of('race').slice(0, 4)];
  for (const x of [...of('home'), ...all]) if (got.length < 9 && !got.includes(x)) got.push(x);
  // Numbers go in order, and everything else is mixed up.
  const val = (t) => { const i = NUM.indexOf(t); return i >= 0 ? i : NTH.indexOf(t); }; const lay = (x) => { const l = [x.right, ...x.opts]; return { ...x, opts: l.every((t) => val(t) >= 0) ? l.sort((a, b) => val(a) - val(b)) : shuffled(l, r) }; };
  // The easy ones about racing are first. The ones about the door are the fourth, the seventh and the eleventh.
  const mine = shuffled(got, r).map(lay); const i = mine.findIndex((x) => x.kind === 'race'); if (i > 0) mine.unshift(...mine.splice(i, 1)); const D = doors(c, r); mine.splice(3, 0, D[0]); mine.splice(6, 0, D[1]); mine.splice(10, 0, D[2]); return mine;
}
