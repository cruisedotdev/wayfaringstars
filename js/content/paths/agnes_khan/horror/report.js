// The report on the counselor's desk (docs/khan/HORROR16.md 2): what's in it, and what it goes on to say. It's played by
// js/ui/khan/report.js, after the form.
//
//   reportOf(game)     [{ h } | { t }]   a heading or a line, from the top of the report down to the form
//   leftOver(game)     lines from the save that it hasn't used, for further down
//   liveLines(o)       (at) => text      what it writes while she's reading it (at: see below)
//
// Everything in it is true. It comes out of the save, or it's been measured while she was playing (`noted`, by the wrapper in
// report.js, and `asked`, by the form). If something isn't there, the line isn't either: an old save, or one with next to nothing in it,
// only gets a shorter report. It's always about the student. It never guesses, and it says nothing about anybody at a computer.
import { MONTHS } from '../../../../engine/calendar.js';
import { ordinal } from '../../../../engine/util.js';
import { itemDef } from '../../../../engine/economy.js';
import { hor, had } from '../horror_mech.js';
import { home } from './act1.js';

const num = (n, d = 0) => (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${num(n)} times`);
const of = (n, one, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;
export const secs = (s) => { const r = Math.round(s * 10) / 10; return r === 1 ? '1 second' : `${num(r, r < 60 && r % 1 ? 1 : 0)} seconds`; };
export const long = (s) => { const n = Math.round(s); const m = Math.floor(n / 60); const q = n % 60; return m ? `${of(m, 'minute')}${q ? ` and ${of(q, 'second')}` : ''}` : of(n, 'second'); };
const list = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth'];
// A turn, counted from the start of 2002: 'late March 2004'.
const when = (abs) => `${abs % 2 ? 'late' : 'early'} ${MONTHS[Math.floor((abs % 24) / 2)]} ${2002 + Math.floor(abs / 24)}`;
const LONG = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
// The same thing out of a short date in the save ('E·JAN 2002').
const dated = (d) => { const m = /^([EL])·([A-Z]{3}) (\d{4})$/i.exec(d || ''); const i = m && LONG[up(m[2].toLowerCase())]; return m && i != null ? `${m[1].toUpperCase() === 'L' ? 'late' : 'early'} ${MONTHS[i]} ${m[3]}` : null; };
const quote = (t) => `“${String(t).trim().replace(/“/g, '‘').replace(/”/g, '’')}”`;
const bare = (t) => String(t).trim().replace(/^“([^“”]*)”$/, '$1');
const plainSaid = (t) => String(t).replace(/ · [^·”]*$/, '');
const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const some = (l, n, r) => { const k = l.map((x, i) => [x, i]); while (k.length > n) k.splice(Math.floor(r() * k.length), 1); return k.map((x) => x[0]); };

const STATS = ['speed', 'stamina', 'strength', 'willpower', 'intelligence', 'charisma'];
// What she's done to the girls she's pushed (year1.js, caviar.js, rival_luft.js), the way a report would put it. `her` is the girl.
const DID = {
  second: (her) => `She talked to ${her} about second place.`, watch: (her) => `She stood on the finish line until ${her} got there.`, praise: (her) => `She congratulated ${her}.`,
  marker: (her) => `She wrote SECOND on ${her}’s things.`, ease: (her) => `She raced ${her}, and she let her win.`, mother: (her) => `She told ${her} what her mother had said.`, say: (her) => `She made ${her} say it out loud.`,
  ring: (her) => `She brought ${her}’s mother into it.`, alone: (her) => `She left ${her} alone that day.`, sing: (her) => `She followed ${her} around, singing.`, correct: (her) => `She corrected ${her}.`, way: (her) => `She stood in ${her}’s way.`,
  trainers: (her) => `She told ${her} which trainer had left.`, name: (her) => `She called ${her} by her Second Name.`, stick: (her) => `She asked ${her} about the girl with the stick.`, hit: (her) => `She let ${her} hit her.`,
  write: (her) => `She read ${her} a letter from the girl with the stick.`, bag: (her) => `She held the punching bag for ${her}.`, slot: (her) => `She took ${her}’s six o’clock slot.`, entry: (her) => `She entered ${her} in a longer race.`,
  cheer: (her) => `She announced ${her} in public.`, laps: (her) => `She made ${her} run past her limit.`, lamp: (her) => `She took ${her}’s lamp.`, cameras: (her) => `She told the photographers where ${her} was.`, phone: (her) => `She took the phone at nine, so that ${her} couldn’t use it.`,
  parents: (her) => `She told ${her} that her parents didn’t miss her.`, lsplits: (her) => `She sent ${her} her own splits.`, lchallenge: (her) => `She dared ${her} in the newspaper.`, lnight: () => 'She rang the dorm at night.', lhome: (her) => `She wrote to ${her}’s parents.`,
  milo: (her) => `She left a phone card for ${her}.`, lcard: (her) => `She sent ${her} a phone card.`, ice: (her) => `She put ice on ${her}’s legs and left.`, drum: (her) => `She drummed at ${her}.`, heels: (her) => `She ran at ${her}’s heels.`, board: (her) => `She put ${her}’s times up on the board.`,
  insult: (her) => `She insulted ${her}.`, ear: (her) => `She hurt ${her}’s ears.`, boots: (her) => `She went after ${her}’s boots.`, sister: (her) => `She told ${her} what König would have done.`, bottle: (her) => `She stopped ${her} from drinking.`, awake: (her) => `She kept ${her} awake.`,
  letter: (her) => `She used ${her}’s stepmother.`, plugs: (her) => `She took ${her}’s earplugs.`, sleep: (her) => `She let ${her} rest.`, food: (her) => `She gave ${her} something to eat.`,
};
// Her cousins have lists of their own (flight.js, flora.js), and some of the names in them mean something else there.
const COUSINS = {
  flight: {
    drum: () => 'She drummed at Agnes Flight’s door.', wrong: () => 'She shouted the wrong splits at Agnes Flight.', laugh: () => 'She laughed at Agnes Flight’s wing.', gate: () => 'She drummed outside the gates.', laugh_out: () => 'She laughed at Agnes Flight’s test flight.', follow: () => 'She followed Agnes Flight all the way home.',
    pray: () => 'She prayed over Agnes Flight in front of people.', heels: () => 'She ran on Agnes Flight’s heels for a session.', tachyon: () => 'She told Agnes Flight that it should have been Tachyon.', tsukuba: () => 'She read Agnes Flight the letter from Tsukuba.', alone: () => 'She asked Agnes Flight who had come to see her that week.',
    wing: () => 'She broke one of Agnes Flight’s wings.', log: () => 'She read Agnes Flight’s logbook out in the cafeteria.', friend: () => 'She scared off Agnes Flight’s new friend.', truth: () => 'She told Agnes Flight why they all leave.', smash: () => 'She broke what Agnes Flight was carrying.', rest: () => 'She left Agnes Flight alone that week.', food: () => 'She left food at Agnes Flight’s door.',
    lt_times: () => 'She wrote to Agnes Flight about her times.', lt_pray: () => 'She wrote Agnes Flight a very long prayer.', lt_parcel: () => 'She sent Agnes Flight something insulting.', lt_father: () => 'She wrote to Agnes Flight’s father.', lt_sister: () => 'She wrote to Agnes Flight about Tachyon.', lt_who: () => 'She asked Agnes Flight who she eats with.', lt_truth: () => 'She told Agnes Flight why they all leave.', lt_none: () => 'She wrote to Agnes Flight, and she didn’t send it.',
  },
  flora: {
    split: () => 'She shouted Agnes Flora’s time at her.', refuse: () => 'She threw away what Agnes Flora gave her.', sermon: () => 'She preached at Agnes Flora about waste.', labels: () => 'She labeled Agnes Flora’s plants with her losses.', pots: () => 'She ruined Agnes Flora’s plants.', little: () => 'She told the first-years that Agnes Flora was finished.', sisters: () => 'She brought up Agnes Flora’s sisters.',
    practice: () => 'She told Agnes Flora that she had been her mother’s practice.', boots: () => 'She took Agnes Flora’s mother’s boots.', rest: () => 'She left Agnes Flora alone.', sit: () => 'She ate dinner with Agnes Flora.', 'letter.times': () => 'She wrote and told Agnes Flora that she was lazy.', 'letter.mandarin': () => 'She sent Agnes Flora’s parcel back unopened.', 'call.sisters': () => 'She rang Agnes Flora about Flight.',
    'letter.first': () => 'She wrote to the first-years about Agnes Flora.', 'letter.mother': () => 'She wrote to Agnes Flora’s mother.', 'letter.kind': () => 'She sent Agnes Flora something nice.',
  },
};
const did = (id, k) => (COUSINS[id] ? COUSINS[id][k] : DID[k]);
const PUSHED = { rosebud: 'Rosebud', sunrise: 'Praetor' };
// The things she's looked at in her own room, by what they're called in the rooms' own lists.
const SEEN = { photo: 'the photograph', letters: 'the letters', shelf: 'the shelf', drum: 'the drum', window: 'the window', stove: 'the stove', bed: 'the other bed', boots: 'her boots', chair: 'the chair', coat: 'the coats', door: 'the door', wall: 'the wall', floor: 'the floor', box: 'the box', radiator: 'the radiator', card: 'the race card', aprons: 'the aprons', cups: 'the cups', tv: 'the television', tapes: 'the tapes', board: 'the board', blinds: 'the blinds' };
const EMEE = { no: 'She said that there hadn’t been any.', lie: 'She made something up.', silent: 'She looked at her soup, and she didn’t answer.' };
// What she's told about her dreams and her orders isn't in here. The school only knows that she did it.

export function reportOf(game) {
  const s = game.state; const H = hor(game); const F = s.flags || {}; const at = home({ game }); const seen = (id) => !!s.seen?.[id]; const r = mulberry((s.seed || 1) ^ 0x5e7);
  const L = []; const h = (t) => L.push({ h: t }); const t = (...l) => { for (const x of l) if (x) L.push({ t: x }); }; const now = s.absTurn || 0; const noted = Array.isArray(H.noted) ? H.noted : [];
  const names = (id) => PUSHED[id] || game.name(id);

  h('STUDENT'); t(`${s.name || 'Agnes Khan'}${s.age ? `, ${s.age} years old` : ''}.`);
  t(at.room === 'kitchen' ? 'She sleeps next to the stove in a church kitchen.' : at.mine ? 'She sleeps in Room 214, Dormitory B.' : F.dormD ? 'She sleeps in Dormitory D.' : null);

  h('ATTENDANCE'); const half = now; const y = Math.floor(half / 24); const m = Math.floor((half % 24) / 2);
  t(`The student joined the Program in ${when(0)}.${y || m ? ` That was ${list([y ? of(y, 'year') : null, m ? of(m, 'month') : null].filter(Boolean))} ago.` : ''}`);
  if (F.expelled) t('She was expelled.');
  if (F.horrorAt != null && F.horrorAt < now) t(`Nothing has been entered under training since ${when(F.horrorAt)}.`);

  const races = (s.career?.races || []).filter((q) => q && q.name); h('RESULTS');
  if (!races.length) t('She hasn’t been in a race.');
  else {
    const won = races.filter((q) => q.place === 1).length; t(`She has been in ${of(races.length, 'race')}. She won ${won ? (won === races.length ? (won === 1 ? 'it' : 'all of them') : num(won)) : 'none of them'}.`);
    if (races.length > 9) t('These are the last 8.');
    for (const q of races.slice(races.length > 9 ? -8 : 0)) {
      const place = q.place ? `${ordinal(q.place)}${q.field ? ` of ${q.field}` : ''}` : 'She didn’t finish'; const name = String(q.name).split(' · ')[0]; const abs = q.abs ?? (q.year - 2002) * 24 + q.turn;
      t(`${up(when(abs))}. ${name}${q.course ? `, ${q.course}` : ''}${q.distance ? `, ${num(q.distance)} m${q.surface ? ` on ${q.surface}` : ''}` : ''}. ${place}${q.place > 1 && q.behindM > 0 ? `, ${num(q.behindM, 2)} m behind the winner` : ''}.`);
    }
    const ran = races.reduce((a, q) => a + (q.distance || 0), 0); const lost = races.reduce((a, q) => a + (q.place > 1 && q.behindM > 0 ? q.behindM : 0), 0);
    if (races.length > 1) t(`Added up, that’s ${num(ran)} m of racing${lost ? `, and ${num(lost, 2)} m behind the winners` : ''}.`);
  }
  const first = s.career?.startStats; if (first && s.stats) for (const k of STATS) if (first[k] != null && s.stats[k] != null) t(first[k] === s.stats[k] ? `${up(k)} was ${num(first[k])} on the first day, and it still is.` : `${up(k)} was ${num(first[k])} on the first day. It’s ${num(s.stats[k])} now.`);
  if (seen('khan.life.maths')) t('She got 11 out of 100 in math.');

  h('MEALS'); const had = L.length;
  if (seen('khan.life.piles')) t('She divides her money into three piles on stipend day. There isn’t much in the one for food.');
  if (seen('khan.flora.table')) t('She cooked for the Agnes table in 2002, and she set off the smoke alarm twice. She hadn’t eaten since that Tuesday.');
  if (H.milk?.of) t(`There’s a bowl for milk on her shelf. She filled it on ${H.milk.of === 1 ? (H.milk.n ? 'the one evening that it was empty' : 'none of the evenings so far') : H.milk.n >= H.milk.of ? `all of the last ${H.milk.of} evenings` : H.milk.n ? `${num(H.milk.n)} of the last ${H.milk.of} evenings` : `none of the last ${H.milk.of} evenings`}.`);
  if (L.length === had) t('There’s nothing here.');

  h('CONTACT'); const talk = L.length; const inbox = (s.inbox || []).filter((q) => q?.from && s.cast !== undefined && game.name(q.from));
  const by = {}; for (const q of inbox) { const b = (by[q.from] ||= { n: 0, un: 0 }); b.n += 1; if (!q.read) { b.un += 1; b.last = q; } }
  for (const [id, b] of Object.entries(by).sort((a, c) => c[1].n - a[1].n).slice(0, 3)) t(`There ${b.n === 1 ? 'is' : 'are'} ${of(b.n, 'message')} from ${game.name(id)} in her inbox. ${b.un === 0 ? `She has opened ${b.n === 1 ? 'it' : 'all of them'}.` : b.un === b.n ? `She hasn’t opened ${b.n === 1 ? 'it' : 'any of them'}.` : `She hasn’t opened ${num(b.un)} of them.`}`);
  const un = by.flora?.last || Object.values(by).filter((b) => b.last && b.last.text.length < 170).sort((a, c) => c.un - a.un)[0]?.last;
  if (un && un.text.length < 200) t(`The last one from ${game.name(un.from)} that she hasn’t opened says ${quote(un.text)}`);
  if (F.flo_letIn || F.flo_sentAway) t(F.flo_letIn && F.flo_sentAway ? `She has let Agnes Flora look after her ${times(F.flo_letIn)}, and she has sent her away ${times(F.flo_sentAway)}.` : F.flo_letIn ? `She has let Agnes Flora look after her ${times(F.flo_letIn)}.` : `Agnes Flora has come to look after her, and she has sent her away ${times(F.flo_sentAway)}.`);
  if (F.fl_thursday) t(F.fl_thursday === 'yes' ? 'Agnes Flight cleared a stool for her on a Thursday at seven o’clock, and she came.' : 'Agnes Flight cleared a stool for her on a Thursday at seven o’clock, and she didn’t come.');
  const gifts = s.giftLog || {}; const item = (id) => (itemDef(game, id)?.name || 'something').toLowerCase();
  for (const [id, l] of Object.entries(gifts).filter(([, l]) => l?.length).sort((a, c) => c[1].length - a[1].length).slice(0, 3)) {
    const c = {}; for (const q of l) c[item(q)] = (c[item(q)] || 0) + 1; const what = list(Object.entries(c).slice(0, 4).map(([k, n]) => `${k} ${times(n)}`));
    t(id === 'eejee' ? `She has bought ${what} for somebody called Eejee. There’s no student with that name.` : `She has given ${game.name(id)} ${what}.`);
  }
  if (L.length === talk) t('There’s nothing here.');

  const push = Object.entries(s.kh?.push || {}).map(([id, p]) => ({ id, l: Object.entries(p?.used || {}).flatMap(([k, a]) => (a || []).map((abs) => ({ k, abs }))).filter((q) => did(id, q.k)).sort((a, b) => a.abs - b.abs) })).filter((p) => p.l.length);
  h('CONDUCT'); const con = L.length;
  if (push.length) {
    t(`She has talked to ${push.length === 1 ? 'one other student' : `${num(push.length)} other students`} about their running.`);
    const each = push.length > 2 ? 2 : 4; for (const p of push) { t(`${names(p.id)}, ${times(p.l.length)}.`); for (const q of some(p.l, each, r)) t(`${up(when(q.abs))}. ${did(p.id, q.k)(names(p.id) === 'Black Caviar' ? 'Caviar' : names(p.id))}`); }
  }
  if (F.oath && F.oathAt != null && s.bonds?.[F.oath]) t(`She swore in ${when(F.oathAt)} that ${game.name(F.oath)} would be the best in the world.`);
  if (seen('khan.tr.list')) t('There’s a list of the girls she has talked to on the back of a door in the second-floor toilets. Each of them has a check mark or a cross next to her name.');
  if (seen('khan.life.shower')) t('The second floor has asked her in writing to stop singing.');
  const C = s.kh?.church || {}; const went = [C.pray ? `prayed ${times(C.pray)}` : null, C.work ? `worked ${times(C.work)}` : null, C.offer ? `left money ${times(C.offer)}` : null, C.preach ? `preached ${times(C.preach)}` : null].filter(Boolean); if (went.length) t(`She has ${list(went)} at the church.`);
  if (L.length === con) t('There’s nothing here.');

  // From here on it's things that a school wouldn't have.
  const odd = [
    seen('khan.life.labels') ? 'She has a label maker. It cost ¥2,400. She labeled her left boot and her right boot with it.' : null,
    seen('khan.life.piles') ? 'She wrote down that she owes a girl on the first floor ¥400 for an umbrella.' : null,
    seen('khan.life.lost') ? 'She gave back everything that was in the lost property box. A cloth bag with a bell on it was left over.' : null,
    seen('khan.life.quake') ? 'She slept in her boots on the night of the earthquake. She came outside with three goddesses in her pillowcase.' : null,
    seen('khan.tr.suitcase') ? 'She carried an empty suitcase from the gate to the dormitory for another girl’s mother. The mother thanked her three times on the way.' : null,
    seen('khan.cav.oath.mum') ? 'The phone in the lobby rang at twenty past nine. She was the only one near it.' : null,
    (s.kh?.obeyed || 0) + (s.kh?.ignored || 0) > 0 ? `She has been told to do something ${times((s.kh.obeyed || 0) + (s.kh.ignored || 0))}. She ${s.kh.obeyed ? `did it ${times(s.kh.obeyed)}` : 'didn’t do it'}. It doesn’t say here who told her.` : null,
    s.m?.money != null ? `She has ¥${num(s.m.money)}.` : null,
    EMEE[F.pro_emee] ? `When she was six, her grandmother asked her what her mother’s last words were. ${EMEE[F.pro_emee]}` : null,
  ].filter(Boolean);
  if (odd.length) { h('OTHER'); t(...odd); }

  const diary = (s.diary || []).filter((d) => d?.text && dated(d.date));
  if (diary.length) {
    h('HER DIARY'); t(`She keeps a diary. There ${diary.length === 1 ? 'is 1 entry' : `are ${num(diary.length)} entries`} in it.`); const count = {}; for (const d of diary) count[d.text] = (count[d.text] || 0) + 1; const most = Object.entries(count).filter(([x]) => x.length < 150).sort((a, b) => b[1] - a[1])[0]; const last = diary.at(-1);
    const used = new Set([last.text, most?.[1] > 1 ? most[0] : null]); for (const d of some(diary.filter((q) => !used.has(q.text) && q.text.length < 170), 3, r)) t(`${up(dated(d.date))}. ${quote(d.text)}`);
    if (most?.[1] > 1) t(`She has written this one ${times(most[1])}. ${quote(most[0])}`);
    if (diary.length > 1) t(`The last one is from ${dated(last.date)}. ${quote(last.text)}`);
  }
  const said = []; for (const b of s.backlog || []) if (dated(b.date) && b.title !== 'MONDAY') for (const l of b.lines || []) if (l.s === 'chosen' && /^“/.test(l.t || '') && l.t.length < 130) said.push([dated(b.date), plainSaid(l.t)]);
  if (said.length) { h('THINGS SHE HAS SAID'); for (const [d, q] of some(said, 5, r)) t(`${up(d)}. ${q}`); }

  h('AT NIGHT'); const gone = Math.min(H.night || 0, NTH.length); const nights = (H.at || []).slice(0, gone);
  if (gone) t(`This part covers ${of(gone, 'night')}. The first one was in ${when(nights[0])}${gone > 1 && nights[gone - 1] !== nights[0] ? `, and the ${NTH[gone - 1]} was in ${when(nights[gone - 1])}` : ''}.`); else t('There’s nothing here yet.');
  const looks = (q) => { const l = (q.at || []).map((k) => SEEN[k]).filter(Boolean); return l.length ? ` She looked at ${list(l)}.` : ''; };
  const tapes = noted.filter((q) => q.w === 'tapenight'); const right = H.quiz || 0;
  for (const q of tapes) t(`On the ${NTH[q.n - 1]} night she was up for ${long(q.s)}.${looks(q)}${q.asked ? ` The tape asked her ${of(q.asked, 'question')}, and she got ${q.right ? (q.right === q.asked ? (q.asked === 1 ? 'it' : 'all of them') : num(q.right)) : 'none of them'} right.` : ''}${q.late ? ` She was too slow for ${q.late === 1 ? 'one of them' : `${num(q.late)} of them`}.` : ''}`);
  const three = ['n1', 'n2', 'n3'].filter((id) => had(game, id)).length; if (!tapes.length && three) t(`She has watched ${of(three, 'tape')}. She got ${right ? of(right, 'question') : 'none of the questions'} right.`);
  for (const q of noted.filter((x) => x.w === 'evening')) t(`Before the ${NTH[q.n - 1]} night she was in her room for ${long(q.s)} before she lay down.${looks(q)} ${q.filled ? 'She filled the bowl.' : 'She didn’t fill the bowl.'}`);
  for (const q of noted.filter((x) => x.w === 'late')) t(`On race day she was under the stands for ${long(q.s)}. She was told not to do one thing${q.broke ? ', and she did it' : ', and she didn’t do it'}.`);
  for (const q of noted.filter((x) => x.w === 'norace')) t(`On the ${NTH[q.n - 1]} night she raced on her own for ${long(q.s)}. ${q.looks ? `She looked behind her ${times(q.looks)}.` : 'She didn’t look behind her.'}`);
  if (H.broke && !noted.some((x) => x.w === 'late')) t(`She was told not to do something ${H.broke === 1 ? 'on race day' : `${num(H.broke)} times`}, and she did it.`);

  h('THE FORM'); t('The counselor knocked at seven minutes to ten.', 'She looked at the counselor’s shoes from under the door before she opened it.');
  for (const q of H.asked || []) t(`She was asked ${quote(q.q)} She said ${quote(bare(q.a))} It took her ${secs(q.s)}.${q.from ? ` She was on ${quote(bare(q.from))} for ${secs(q.on)} first.` : ''}`);
  t('She was asked if her feet were wet. They were dry.', 'There are four questions on the form.');
  t((H.form || 0) >= 3 ? 'She slept until four o’clock. She didn’t dream.' : 'She sat on the floor for the rest of the day.');
  return L;
}
// A page that's in the save and wasn't used above comes up again much further down.
export function leftOver(game, used = []) {
  const s = game.state; const gone = used.map((l) => l.t || '').join(' '); const r = mulberry((s.seed || 1) ^ 0x91b); const out = [];
  for (const d of s.diary || []) if (d?.text && dated(d.date) && d.text.length < 190 && !gone.includes(quote(d.text))) out.push(`Her diary for ${dated(d.date)} says ${quote(d.text)}`);
  for (const q of s.inbox || []) if (q?.text && dated(q.date) && !q.read && q.text.length < 160 && !gone.includes(quote(q.text)) && game.name(q.from)) out.push(`${game.name(q.from)} wrote to her in ${dated(q.date)}. ${quote(q.text)} She hasn’t opened it.`);
  const l = [...new Set(out)]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l;
}

// The part that's about now. at: { n, dt, all, batch, alone, slow, back, idle, away, parts }
//   n      which line this is, from the top · dt  seconds since the line before it · all  seconds since she picked it up · batch  how many lines came with it at once
//   alone  how long the counselor's been gone · slow  { t, s, n }, the line that she's spent the longest on · parts  [{ h, s, n }], how long each part took her
//   back   { to, s, times }, when she's gone back up and come down again · idle  seconds that she'd stopped for before she went on · away  seconds that the page was out of sight
// The first few come in order. After that it's a log, and whatever she's just done goes before anything else.
export function liveLines({ left = [], picked = 0 } = {}) {
  let i = 0; let told = 0; let deep = 0; const facts = left.slice(); let slowest = null; let run = 0; const pace = [];
  const first = [
    () => 'She came to the counselor’s office to have the form stamped.',
    () => 'The counselor went next door to get the stamp.',
    () => (picked > 0.2 ? `The student was on her own for ${secs(picked)}. Then she picked up this report.` : 'The student was on her own, and she picked up this report.'),
    (a) => { const p = a.parts.find((q) => q.h === 'RESULTS'); return p ? (p.s < 2 ? 'She went past her results.' : `She read her results in ${long(p.s)}.`) : null; },
    (a) => { const p = a.parts.filter((q) => q.n && q.h !== 'RESULTS').sort((x, y) => y.s / y.n - x.s / x.n)[0]; return p?.s >= 2 ? `She was slowest over the part called ${p.h}. That took her ${long(p.s)}.` : null; },
    (a) => (a.slow && a.slow.s > 1.5 ? (a.slow.t.length < 130 ? `She stopped for ${secs(a.slow.s)} at the line that says ${quote(a.slow.t)}` : `She stopped for ${secs(a.slow.s)} at line ${num(a.slow.n)}.`) : null),
    (a) => (a.ups ? `She has gone back up ${times(a.ups)}.` : 'She hasn’t gone back up.'),
    (a) => `She has read ${num(a.n - 1)} lines. It has taken her ${long(a.all)}.`,
    () => 'She is reading this line.',
    (a) => `It took her ${secs(a.dt)} to get from that line to this one.`,
  ];
  const plain = (a) => `Line ${num(a.n)}. ${secs(a.dt)}.`;
  const log = [plain, (a) => `This is line ${num(a.n)}.`, plain, (a) => `It took her ${secs(a.dt)} to get here.`, plain, plain, () => 'She is still reading.', plain, (a) => `She read that one in ${secs(a.dt)}.`, plain, plain, plain, (a) => `She is at line ${num(a.n)}.`, plain, plain, (a) => `That was ${secs(a.dt)}.`, plain, plain, plain];
  return (a) => {
    pace.push(a.dt); if (pace.length > 4) pace.shift(); const fast = pace.length > 3 && pace.reduce((x, y) => x + y, 0) / pace.length < 0.15; run = fast ? run + 1 : 0;
    // What she's just done.
    if (a.away) return `She looked away from it for ${secs(a.away)}.`;
    if (a.back) return `She went back up to line ${num(a.back.to)}, and she was gone for ${secs(a.back.s)}.`;
    if (a.idle) return `She went on after ${secs(a.idle)}.`;
    // She's flicking through it. There's only the number, and nothing that's worth reading is used up.
    if (fast) return run === 6 ? 'She is going faster now.' : `Line ${num(a.n)}.`;
    if (i < first.length) { while (i < first.length) { const x = first[i++](a); if (x) return x; } }
    told += 1;
    if (a.slow && a.slow.t !== slowest && a.slow.s > 6 && told > 6) { slowest = a.slow.t; return `She has spent the longest on line ${num(a.slow.n)}. That was ${secs(a.slow.s)}.`; }
    if (told % 23 === 9) return `The counselor has been gone for ${long(a.alone)}.`;
    if (told % 31 === 0) return `She has read ${num(a.n - 1)} lines. It has taken her ${long(a.all)}.`;
    if (told % 13 === 6 && facts.length) return facts.shift();
    deep += 1; return a.dt < 0.05 ? `Line ${num(a.n)}.` : log[deep % log.length](a);
  };
}
// She isn't scrolling. How long that's been (s), what it writes then, and nothing more after the last one.
export const WAITING = [[4, (n) => `She has stopped at line ${num(n)}.`], [9, () => 'She is still there. That’s 9 seconds.'], [20, () => 'That’s 20 seconds.'], [45, () => 'She hasn’t put it down.'], [90, () => 'She is still holding it. That’s a minute and a half.']];
// Gentler horror: it ends before it gets to now.
export const LAST = 'That’s the end of the report.';
