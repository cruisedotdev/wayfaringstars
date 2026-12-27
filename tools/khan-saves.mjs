// Test saves for Agnes Khan's career: plays bot games and keeps the state at the start of chosen turns,
// as .wfs files the game imports (IMPORT → SAVES → choose file). What each one is for is in
// tools/saves/khan/README.md. Rebuild them after content changes:
//
//   node tools/khan-saves.mjs            writes tools/saves/khan/*.wfs (the runs play side by side)
//
// Each save is a start-of-turn autosave, so loading it plays that turn from the top. Most are nudged
// (`tweak`), so the thing they test is one click away.
import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { runGame } from '../js/engine/flow.js';
import { BotIO, mulberry } from './bot.mjs';
import { CLASSIC, CARDS } from '../js/content/paths/agnes_khan/horror/deal.js';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'saves', 'khan');
const content = buildContent();
// The yearly review can't throw these runs out of the Program, so the graduation and the saves after it exist.
content.paths.agnes_khan.noProgramReview = true;
const PROLOGUE = content.paths.agnes_khan.prologue.length;
const at = (s, year, turn) => s.time.phase !== 'pre' && s.time.year === year && s.time.turn === turn;
const from = (s, year, turn) => s.time.phase !== 'pre' && (s.time.year - year) * 24 + s.time.turn - turn >= 0;
const bond = (s, id, b, r) => { const x = (s.bonds[id] ||= { bond: 0, rivalry: 0 }); x.met = true; if (b != null) x.bond = b; if (r != null) x.rivalry = r; return x; };
const push = (s, id, o) => Object.assign(((s.kh ||= {}).push ||= {})[id] ||= { strain: 0, drive: 0, used: {}, last: -9, broke: 0 }, o);
// Zange never came with her.
const alone = (s) => { for (const k of ['zWithKhan', 'zTried', 'z_home', 'z_church', 'dormD']) delete s.flags[k]; s.bonds.zange = { ...(s.bonds.zange || {}), bond: 0, rivalry: 0, met: false }; s.queue = s.queue.filter((q) => !q.id.startsWith('khan.zange')); };
const soon = (s, id) => s.queue.push({ id, at: s.absTurn });
const calm = (s) => { s.m.energy = Math.max(s.m.energy, 80); s.m.stress = Math.min(s.m.stress, 25); s.injury = null; };

// `guard`: these runs are for testing scenes, not the balance. Heresy is held under 35 (so no run falls
// into the horror by itself) and she stays in the Program (standing, money), unless a save turns it off.
export // The horror, one save for each night (docs/khan/HORROR2.md 4).
const NIGHTS = [
  'The horror, night 1, in the order that the nights were in before they got shuffled: get up, open your door, get the first tape from the other end of the corridor, and put it in. You can look around while it’s on, and the arrow keys pick an answer. Leave the tab while it’s playing. Let a question run out.',
  'Night 2: the second tape, and two mails. Your own door won’t be the way you left it.',
  'Night 3: the third tape, and its correction: listen to what she says and read what’s written. Then a visit.',
  'A normal day with three invitations in it, the first minute before bed (fill the bowl, or don’t), and then night 4: somebody else’s career. Your own saves are in the list.',
  'Night 5: the empty academy. The buttons start to knock. Rest the mouse on one for four seconds.',
  'Race day: you’re under the stands and you can’t find the way out to the track. It’s different every time you load it. There’s a rule in it, a place where you pick the dark way or the lit one, and the archive. Then it’s an ordinary race, and the evening, and night 6: the race that nobody else has come to. (36-horror-race-alone goes straight to that one.)',
  'The school counselor comes to see her with a form, and there’s a report on the desk. Tell the truth three times out of five and it helps on the last night. Then night 7: EATEN and SLEPT. Wash, and your browser asks for the camera.',
  'The left turn: run until it’s too tight, and then turn around. Then night 8: a longer corridor, the A/V room, and the fourth tape. Look behind you while it’s on, early and late. Then the letter (type anything), and something to read.',
  'A Sunday with nothing wrong with it, a walk to the konbini for milk (34-horror-milk goes straight to that), and then night 9: PRAY. Your mouse is recorded until you open the mail. Then it breaks.',
  'Night 10: it plays itself, with your mouse from night 9. Hold on to the pointer, or hold Space. Afterwards, scroll to the bottom of the log.',
  'The evening, and night 11: the hallway. (35-horror-hallway goes straight to it.)',
  'A Wednesday that somebody else is having instead of you, and the canteen afterwards: follow whoever’s in your seat. Then night 12, the blizzard: take one thing out of your room, open your door, and find the table and the pump. (37-horror-blizzard goes straight to it.)',
  'A drink of water: every door’s bigger than the last one. Then night 13: two things, the walk to your house, and home over the lake. (38-horror-lake goes straight to it.)',
  'Night 14, and the Friday before it, because you’ve given Flight away. Then three things, the village with nobody in it, and the church. Turn around when you’re told to, or don’t. (39-horror-church goes straight to it.)',
  'Night 15, the last one. Keep the light out of your room, and do what it says at the top. It stops three times, because somebody’s knocking. Write to her, and see if she keeps all four rules. It’s a different three each time you load it.',
];

const RUNS = [
  { name: 'luft', seed: 31007, bot: { strong: true, oath: 'luft', god: 'byerley' }, guard: true, hold: () => false, saves: [
    { file: '01-2002-01-program-start', note: 'The last prologue scene (Room 214), then Early January 2002.', when: (s) => s.time.phase === 'pre' && s.time.pre === PROLOGUE - 1 },
    { file: '02-2002-01-first-dream', note: 'Early January 2002. The first night is the first dream.', any: true, when: (s) => at(s, 2002, 0) },
    { file: '03-2002-02-first-command', note: 'Late February 2002: Eejee’s first command. Obey it or don’t.', when: (s) => at(s, 2002, 3) },
    { file: '04-2002-05-rosebud-breaking', note: 'Rosebud’s about to break. Push her hard and she does. Leave her alone and she runs the Yasuda Kinen in June.', when: (s) => at(s, 2002, 9),
      tweak: (s) => { bond(s, 'rosebud', null, 42); push(s, 'rosebud', { strain: 90 }); calm(s); } },
    { file: '05-2002-10-praetor-tenno-sho', note: 'Late October 2002. Praetor hates you enough: she wins the autumn Tennō Shō this month unless you break her.', when: (s) => at(s, 2002, 19) && !s.flags.sunriseEnd,
      tweak: (s) => { bond(s, 'sunrise', null, 60); push(s, 'sunrise', { strain: 70 }); calm(s); } },
    { file: '06-2003-01-the-oath', note: 'Early January 2003: go to bed, and tonight they ask you who it’s going to be.', when: (s) => at(s, 2003, 0) && !s.flags.oath, tweak: calm },
    { file: '10-2004-luft-romance', note: 'Lüft likes you and can’t stand you (bond 78, rivalry 48). Spend time with her until you can tell her.', when: (s) => at(s, 2004, 2),
      tweak: (s) => { const b = bond(s, 'luft', 78, 48); b.rstage = Math.max(1, b.rstage || 0); delete s.flags.luftShutOut; delete s.flags.dormD; bond(s, 'zange').rstage = 0; calm(s); } },
    { file: '13-2004-first-break', note: 'Your oath is Lüft, and she’s about to break for the first time. Push her.', when: (s) => at(s, 2004, 6) && !s.flags.oathOut,
      tweak: (s) => { bond(s, 'luft', null, 80); push(s, 'luft', { strain: 96, broke: 0 }); s.flags.oathOut = false; s.flags.oathLost = false; calm(s); } },
    { file: '14-second-break', note: 'She came back once. She’s about to break again, and that time she doesn’t come back.', when: (s) => at(s, 2004, 14) && !s.flags.oathOut,
      tweak: (s) => { bond(s, 'luft', null, 88); push(s, 'luft', { strain: 96, broke: 1 }); s.flags.oathBroken = 1; s.flags.oathOut = false; s.flags.oathLost = false; calm(s); } },
  ] },
  { name: 'rank', seed: 42021, bot: { strong: true, oath: 'flight', god: 'byerley' }, guard: true, saves: [
    { file: '15-darley-nearly-chosen', note: 'The red light at 97. One more dream with her, and what she wants from you after that.', when: (s) => at(s, 2004, 8), tweak: (s) => { s.m.gDarley = 97; s.m.gGodolphin = 30; s.m.gByerley = 30; calm(s); } },
    { file: '16-godolphin-nearly-chosen', note: 'The blue light at 97. One more dream with her. (At the last day with somebody you love, this is an ending.)', when: (s) => at(s, 2004, 9), tweak: (s) => { s.m.gGodolphin = 97; s.m.gDarley = 30; s.m.gByerley = 30; calm(s); } },
    { file: '17-byerley-nearly-chosen', note: 'The amber light at 97. One more dream with her. (At the last day, this is an ending.)', when: (s) => at(s, 2004, 11), tweak: (s) => { s.m.gByerley = 97; s.m.gDarley = 30; s.m.gGodolphin = 30; calm(s); } },
    { file: '18-the-prophecy', note: 'Darley’s chosen you: tonight, the prophecy. Say yes and it’s the Holy War. Say no and she never looks at you again.', when: (s) => at(s, 2004, 12), tweak: (s) => { s.m.gDarley = 100; delete s.flags.prophecyRefused; calm(s); } },
    { file: '20-expelled', note: 'What you did to people has a file with your name on it. This turn, the Director. Then expulsion, and the church.', when: (s) => at(s, 2004, 13),
      tweak: (s) => { s.flags.trouble = 92; s.flags.cruelties = Math.max(9, s.flags.cruelties || 0); s.m.standing = -80; s.unguarded = true; } },
    { file: '21-one-win-from-no1', note: 'Your rival’s number 2 in the world, and she’s racing. The next good result ends the run (Canon).', when: (s) => from(s, 2004, 16) && s.flags.oathRank <= 3 && s.flags.oathRank > 1 && !s.flags.oathOut },
  ] },
  { name: 'late', seed: 97003, bot: { strong: true, oath: 'flora', god: 'byerley' }, guard: true, hold: () => false, saves: [
    { file: '19-2004-12-graduation', note: 'Early December 2004: the last weeks, graduation, and where you go after it.', when: (s) => at(s, 2004, 22) && s.time.phase === 'program' },
    { file: '32-2005-10-last-months', note: 'Early October 2005, and nobody’s first yet. Three months to the last day.', when: (s) => at(s, 2005, 18), tweak: (s) => { calm(s); } },
    { file: '33-2005-12-the-last-day', note: 'Late December 2005, the last day. No canon, no war: the rite (Offerance), unless a goddess has chosen you.', when: (s) => at(s, 2005, 23), tweak: (s) => { for (const g of ['gDarley', 'gGodolphin', 'gByerley']) s.m[g] = Math.min(s.m[g], 90); } },
  ] },
  { name: 'zange', seed: 53077, bot: { strong: true, oath: 'caviar', god: 'godolphin' }, guard: true, zange: 'win', saves: [
    { file: '07-2003-zange-interrogation', note: 'Late April 2003. Zange’s in the room by the river. Go up, and it’s one hard Charisma check, and you only get it once.', when: (s) => at(s, 2003, 7),
      tweak: (s) => { alone(s); for (const n of [1, 2, 3]) s.seen[`khan.zange.seen${n}`] ||= s.absTurn - 1; s.flags.zSeen = true; soon(s, 'khan.zange.room'); calm(s); } },
    { file: '09-2003-zange-turned', note: 'Zange’s with you now. She does what you tell her, and she doesn’t know yet that no is a word.', when: (s) => s.flags.zWithKhan && from(s, 2003, 14), tweak: calm },
    { file: '11-2004-zange-romance', note: 'Dormitory D, Early October 2004. Zange has learned to say no. (Hands and kisses.)', when: (s) => at(s, 2004, 18) && s.flags.zWithKhan,
      tweak: (s) => { const b = bond(s, 'zange', 80); b.rstage = Math.max(1, b.rstage || 0); s.flags.dormD = true; s.flags.zLearnedNo = true; s.flags.zKeitai = true; bond(s, 'luft').rstage = 0; calm(s); } },
    // Both of them (love.js). The stairs are settled, and it's this turn.
    ...[['zange-confesses', 3, 2, 'You’re with Lüft, and Zange’s got something to say about it. Talk your way into both (Charisma), or stay with Lüft.', 'khan.poly.zange'],
      ['luft-confesses', 2, 3, 'You’re with Zange, and Lüft’s at the door. Talk your way into both (Charisma), or stay with Zange.', 'khan.poly.luft'],
      ['both-of-them', 3, 3, 'You’re with Lüft and Zange. The scenes, evenings, dates and mail for all three of you. In a turn or two you’ll see Lüft and Zange holding hands, and you can push them together or keep them apart.', 'khan.poly.people']].map(([file, l, z, note, id]) => ({
      file: `11-2004-${file}`, note, when: (s) => at(s, 2004, 18) && s.flags.zWithKhan,
      tweak: (s) => { Object.assign(bond(s, 'luft', 80, 40), { rstage: l, romance: l >= 3, rstageAt: s.absTurn - 8 }); Object.assign(bond(s, 'zange', 80), { rstage: z, romance: z >= 3, rstageAt: s.absTurn - 8 });
        Object.assign(s.flags, { zLearnedNo: true, zKeitai: true, zStairs: 'told', dormD: z >= 3 }); for (const k of ['luftShutOut', 'k_poly']) delete s.flags[k]; s.seen['khan.zange.stairs.visit'] = s.absTurn - 9; soon(s, id); calm(s); } })),
    { file: '12-2004-the-stairs', note: 'Early May 2004. Zange tells you that she’s the one who pushed Lüft down the stairs. Tell Lüft, or hide it.', when: (s) => at(s, 2004, 8) && s.flags.zWithKhan,
      tweak: (s) => { for (const k of ['zStairs', 'z_toldLuft', 'z_late', 'luftShutOut']) delete s.flags[k]; for (const k of Object.keys(s.seen)) if (k.startsWith('khan.zange.stairs')) delete s.seen[k];
        bond(s, 'zange', 60); bond(s, 'luft', 45, 30); s.queue = s.queue.filter((q) => !q.id.startsWith('khan.zange.stairs')); soon(s, 'khan.zange.stairs'); calm(s); } },
  ] },
  { name: 'attack', seed: 64013, bot: { strong: true, oath: 'flora', god: 'byerley' }, guard: true, zange: 'lose', saves: [
    { file: '08-2003-09-the-attack', note: 'Early September 2003, and you never turned Zange. Lüft runs at Nakayama this turn.', when: (s) => at(s, 2003, 16), tweak: (s) => { alone(s); s.flags.zSeen = true; s.flags.zTried = true; } },
  ] },
  { name: 'war', seed: 75011, bot: { strong: true, oath: 'luft', god: 'darley' }, guard: true, war: true, saves: [
    { file: '22-war-start', note: 'The Holy War, first turn: the war map. Pick a place, and give one order a turn.', when: (s) => s.flags.war && s.kh.war },
    { file: '23-war-the-judging', note: 'January 2005. One of the people closest to you is waiting to be judged. Go to her.', when: (s) => s.flags.war && from(s, 2005, 0) },
    { file: '24-war-one-house-left', note: 'Three of the four houses have fallen, and the last one’s ready. Strike.', when: (s) => s.flags.war && from(s, 2005, 4),
      tweak: (s) => { const w = s.kh.war; for (const h of ['agnes', 'tracen', 'versailles']) { w.falls[h] = s.absTurn - 1; s.flags[`fell_${h}`] = true; } delete w.falls.bayern; delete s.flags.fell_bayern; w.faith.bavaria = 80; w.at = 'bavaria'; w.danger = 20; s.flags.warFell = 3; } },
    { file: '25-war-high-danger', note: 'They’re at the door (danger 96). One more loud order and it’s over, unless you hide.', when: (s) => s.flags.war && from(s, 2005, 3), tweak: (s) => { s.kh.war.danger = 96; s.flags.warDanger = 96; } },
  ] },
  { name: 'horror', seed: 86017, bot: { strong: true, oath: 'caviar', god: 'byerley' }, guard: true, saves: [
    { file: '26-heresy-warning', note: 'Heresy at 85: the last warning, this turn.', when: (s) => at(s, 2004, 3), tweak: (s) => { s.m.heresy = 86; s.unguarded = true; } },
    { file: '27-heresy-95', note: 'Heresy at 95. Drink, bet, or ignore Eejee, and it comes. Pray, and it doesn’t.', when: (s) => at(s, 2004, 4), tweak: (s) => { s.m.heresy = 95; s.unguarded = true; for (const n of [1, 2, 3]) s.seen[`khan.warn.${n}`] ||= 1; } },
    { file: '00-horror-only', note: 'For people who only want to play the horror. It isn’t a test save, and it’s the one to hand out. A few pages tell the player about the world, Khan and the goddesses, and then they confirm and the first night starts.', quiet: true, when: (s) => at(s, 2004, 5), tweak: (s) => { horror(s); delete s.kh.test; s.flags.horrorOnly = 1; } },
    // A run of its own for each of the goddesses, and one that remembers another one.
    ...[['darley', 'Darley'], ['godolphin', 'Godolphin'], ['byerley', 'Byerley']].map(([by, name], i) => ({
      file: `4${i}-horror-${by}-run`, note: `The first night of ${/s$/.test(name) ? `${name}’` : `${name}’s`} run. The nights are shuffled, and they’re different every time you load it.`, when: (s) => at(s, 2004, 5), tweak: (s) => { horror(s); s.kh.test = { by }; },
    })),
    { file: '43-horror-second-run', note: 'The first night, as if you’d played it before. The last time was Darley’s, and you let Flora in, and she wasn’t real. They bring that up, there are pages in your own handwriting under your pillow, and on the last night they try Flora first.', when: (s) => at(s, 2004, 5),
      tweak: (s) => { horror(s); s.kh.test = { mem: { runs: 1, by: { darley: 1 }, seen: Object.fromEntries(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n11', 'n14', 'n15', 'late', 'd1', 'd2', 'milk'].map((id) => [id, 1])), last: { by: 'darley', how: 'psychosis', real: 'luft', let: 'flora', sentReal: true, given: ['drum', 'photo', 'flight'], broke: 3, truth: false, milk: { n: 3, of: 11 }, nights: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n11', 'n14', 'n15', 'd1', 'd2', 'milk'] } } }; } },
    ...NIGHTS.map((note, i) => ({
      file: `28-horror-night-${String(i + 1).padStart(2, '0')}`, note, when: i ? (s) => s.kh?.hor?.night === i : (s) => at(s, 2004, 5), ...(i ? {} : { then: horror }),
      // Lüft, Flora and Flight love her, and they're not on the table, so there's always somebody to come.
      tweak: i === 13 ? (s) => { kept(s); s.kh.hor.given.push('flight'); s.bonds.flight.bond = Math.min(s.bonds.flight.bond, 20); } : i ? kept : horror,
    })),
    // One for each of the nights that were added later. They're in the place of the seventh.
    ...[
      ['race-indoors', 'turf', 'darley', 'Straight to the race that goes indoors.'],
      ['festival', 'fest', 'darley', 'Straight to the festival.'],
      ['musical-chairs', 'chairs', 'darley', 'Straight to musical chairs.'],
      ['treasure-hunt', 'hunt', 'darley', 'Straight to the treasure hunt.'],
      ['ghost-stories', 'story', 'darley', 'Straight to the ghost stories.'],
      ['aquarium', 'tank', 'godolphin', 'Straight to the aquarium.'],
      ['sea-upstairs', 'sea', 'godolphin', 'Straight to the sea upstairs.'],
      ['long-ward', 'ward', 'godolphin', 'Straight to the long ward.'],
      ['humming', 'lullaby', 'godolphin', 'Straight to the humming.'],
      ['exam', 'exam', 'byerley', 'Straight to the exam.'],
      ['fire-drill', 'drill', 'byerley', 'Straight to the fire drill.'],
      ['trench', 'trench', 'byerley', 'Straight to the trench. Three of its six events are in it, and they’re different every time you load it.'],
      ['staircase', 'stairs', null, 'Straight to the staircase.'],
      ['lost-and-found', 'umbrella', null, 'Straight to lost and found.'],
      ['day-before-the-fair', 'fair', null, 'Straight to the day before the fair.'],
    ].map((l, i) => [...l, 44 + i]).filter(([, id]) => CARDS[id]).map(([file, id, by, note, no]) => ({ file: `${no}-horror-${file}`, note, when: (s) => s.kh?.hor?.night === 6, tweak: (s) => { kept(s); s.kh.hor.deal = { ...CLASSIC, by, n: CLASSIC.n.map((x) => (x === 'n7' ? id : x)), x: {} }; (s.kh.hor.days ||= []).push('e7'); } })),
    { file: '34-horror-milk', note: 'Straight to the milk run: two streets to the konbini at three in the morning, buy a carton, and walk home. The way home’s different whenever you load it. There’s a van in the parking lot on about half of them.', when: (s) => s.kh?.hor?.night === 8,
      tweak: (s) => { kept(s); (s.kh.hor.days ||= []).push('d2'); } },
    { file: '35-horror-hallway', note: 'Straight to night 11, and the hallway. It’s different every time you load it: how long it is, what’s in it, how much goes wrong, and whether there’s a morning in the middle of it. Some of them have the long dark part with the lamp, so load it again if yours doesn’t. Let go of the mouse in there (Esc), and take it to the top right.', when: (s) => s.kh?.hor?.night === 10,
      tweak: (s) => { kept(s); (s.kh.hor.days ||= []).push('late', 'e11'); } },
    { file: '36-horror-race-alone', note: 'Straight to the race on night 6. Look back four times, and look at what’s past the hedge when you do. Or don’t look, and slow down until she catches up.', when: (s) => s.kh?.hor?.night === 5,
      tweak: (s) => { kept(s); (s.kh.hor.days ||= []).push('late', 'e6'); } },
    { file: '37-horror-blizzard', note: 'Straight to night 12, the blizzard.', when: (s) => s.kh?.hor?.night === 11,
      tweak: (s) => { kept(s); (s.kh.hor.days ||= []).push('late', 'd4', 'e12'); } },
    { file: '38-horror-lake', note: 'Straight to night 13: your house, and home over the lake.', when: (s) => s.kh?.hor?.night === 12,
      tweak: (s) => { kept(s); (s.kh.hor.days ||= []).push('late', 'big', 'e13'); } },
    { file: '39-horror-church', note: 'Straight to night 14: the village with nobody in it, and the church.', when: (s) => s.kh?.hor?.night === 13,
      tweak: (s) => { kept(s); (s.kh.hor.days ||= []).push('late', 'd3', 'e14'); } },
    { file: '29-horror-the-door-good', note: 'The last night, with everything done right: you gave little away and kept every rule, so there’s a lot in your room to hold the light back with. One of the three knocks is real. Open the door to her for Clairvoyance.', when: (s) => s.kh?.hor?.night === 14,
      tweak: (s) => { kept(s); Object.assign(s.kh.hor, { broke: 0, mem: { told: ['It’s only a building.'], obeyed: 0, orders: 0, held: 24 }, eye: 3, quiz: 6, truth: true, answered: true, letter: true, said: true, form: 5, told: 'luft', milk: { n: 11, of: 11, last: true }, given: s.kh.hor.given.filter((x) => !['letters', 'photo', 'rosary', 'drum', 'labels'].includes(x)) }); } },
    { file: '30-horror-the-door-bad', note: 'The last night, with everything done wrong: you gave your things away and broke every rule, so the light starts a long way into your room. Open the door to the wrong one, or run out of floor.', when: (s) => s.kh?.hor?.night === 14,
      tweak: (s) => { kept(s); Object.assign(s.kh.hor, { broke: 6, eye: 0, quiz: 0, truth: false, answered: false, form: 0, milk: { n: 2, of: 11, last: false }, given: ['letters', 'photo', 'rosary', 'drum', 'labels'] }); } },
    { file: '31-horror-nobody-comes', note: 'The last night, and there’s nobody left who’d come for you. All three knocks are theirs. Hold out until morning.', when: (s) => s.kh?.hor?.night === 14,
      tweak: (s) => { for (const id of Object.keys(s.bonds)) s.bonds[id].bond = Math.min(s.bonds[id].bond, 20); s.flags.love = s.flags.love && null; Object.assign(s.kh.hor, { form: 0 }); } },
    { file: '31-horror-only-the-counselor', note: 'The last night, and all your friends have stopped coming, but you told the school counselor the truth. One of the three knocks is hers.', when: (s) => s.kh?.hor?.night === 14,
      tweak: (s) => { for (const id of Object.keys(s.bonds)) s.bonds[id].bond = Math.min(s.bonds[id].bond, 20); s.flags.love = s.flags.love && null; Object.assign(s.kh.hor, { form: 5, said: true, truth: true, milk: { n: 11, of: 11, last: true } }); } },
  ] },
];
// Somebody could still come for her, whatever the bot put on the table.
function kept(s) {
  for (const id of ['luft', 'flora', 'flight']) bond(s, id, 82);
  if (s.kh.hor) s.kh.hor.given = s.kh.hor.given.filter((x) => !s.bonds[x]);
}
// The nights are dealt in a different order every time (horror/deal.js). These saves are for finding a certain night, so they've got the
// old order, unless it says something else. What's dealt is up to the browser that loads it, for the ones that start at the first night.
function horror(s) {
  (s.kh ||= {}).test = { classic: true };
  s.m.heresy = 100; s.flags.horror = 1; s.flags.horrorAt = s.absTurn; s.unguarded = true;
  for (const id of ['luft', 'flora', 'flight']) bond(s, id, 82);
}

class Done extends Error {}

async function play(run) {
  const g = Game.create(content, 'agnes_khan', run.seed, {});
  const io = new BotIO(g, mulberry(run.seed), run.bot || {});
  const todo = [...run.saves];
  const ch = io.choose.bind(io);
  io.choose = async (q) => {
    const open = q.options.map((o, i) => ({ o, i })).filter((x) => !x.o.locked);
    // The war's run accepts the prophecy, and nobody else does.
    if (/prophec|kneel/i.test(`${q.prompt}`) || (g.state.m.gDarley >= 100 && !g.state.flags.war && open.some((x) => /^“?(Yes|No)/.test(x.o.text)))) {
      const yes = open.find((x) => /^“?Yes/.test(x.o.text)); const no = open.find((x) => /^“?No/.test(x.o.text));
      if (yes && no) return (run.war ? yes : no).i;
    }
    return ch(q);
  };
  const out = [];
  const cp = io.checkpoint.bind(io);
  io.checkpoint = async () => {
    await cp();
    const s = g.state;
    if (run.guard && s.time.phase !== 'pre' && !s.unguarded && !s.flags.war && !s.flags.horror) {
      s.m.heresy = Math.min(s.m.heresy, 35);
      if (!run.war && s.m.gDarley > 90) s.m.gDarley = 90;
      s.flags.trouble = Math.min(s.flags.trouble || 0, 20);
      s.m.money = Math.max(s.m.money, 60000);
      if (s.career.status === 'program') s.m.standing = Math.max(s.m.standing ?? 0, 20);
      // Late enough in the run for the last-day saves, without a canon ending in the way.
      const o = s.flags.oath;
      if (o && run.hold && !run.hold(s)) { const p = push(s, o, {}); p.drive = Math.min(p.drive, 0.1); }
    }
    // The war's run: Darley's sure of her by August 2004, her rival isn't first before that, and nobody
    // catches her (or wins it) before the saves are made.
    if (run.war && s.time.phase !== 'pre') {
      if (from(s, 2004, 14) && !s.flags.war) s.m.gDarley = 100;
      if (s.flags.oath && !s.flags.war) { const p = push(s, s.flags.oath, {}); p.drive = Math.min(p.drive, 0.12); }
      if (s.flags.war && s.kh.war) { s.kh.war.danger = Math.min(s.kh.war.danger, 55); s.kh.war.faith.bavaria = Math.min(s.kh.war.faith.bavaria, 50); }
    }
    const start = s.time.step === 'start' || s.time.phase === 'pre' || s.flags.war || s.flags.horror;
    for (const sv of [...todo]) {
      if (!start && !sv.any) continue;
      let hit = false;
      try { hit = sv.when(s, g); } catch { hit = false; }
      if (!hit) continue;
      todo.splice(todo.indexOf(sv), 1);
      const copy = JSON.parse(JSON.stringify(s));
      copy.notices = sv.quiet ? [] : [{ text: `TEST SAVE ${sv.file}: ${sv.note}`, kind: 'big' }];
      sv.tweak?.(copy);
      delete copy.unguarded; if (copy.kh?.hor) delete copy.kh.hor.run; // so it's something else every time it's loaded
      out.push({ ...sv, state: copy, date: g.dateShort() });
      sv.then?.(s);
    }
    if (!todo.length) throw new Done();
  };
  try { await runGame(g, io); } catch (e) { if (!(e instanceof Done)) throw e; }
  for (const sv of todo) { console.log(`  missed ${sv.file} (${run.name}, seed ${run.seed} ended ${g.state.ending} ${g.dateShort()})`); process.exitCode = 1; }
  return out;
}

const README = `# Khan test saves

Start-of-turn saves along Agnes Khan's career, for testing. Each one plays its turn from the top when it
loads, and a toast says which save it is.

**Load one:** title screen → IMPORT → SAVES → choose the \`.wfs\` file → pick a slot. Add \`?dev\` to the URL
for the dev panel (backtick key).

The bot played these runs and made most of the story choices at random. They're kept alive on purpose: Heresy
is held under 35, nobody fails the yearly review, and the bullying doesn't get her expelled, except where the
save is about that. Most are nudged so the thing they test is one click away. They're for testing scenes, not
the balance.

Rebuild them (and this table) after content changes with \`node tools/khan-saves.mjs\`.

| Save | Date | What to test | State |
|---|---|---|---|
`;
const only = (process.argv.find((a) => a.startsWith('--run=')) || '').split('=')[1];
if (!only) {
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT)) if (/^\d\d-.*\.wfs$/.test(f)) unlinkSync(join(OUT, f));
  const rows = [];
  await Promise.all(RUNS.map((r) => new Promise((ok) => {
    const c = spawn(process.execPath, [fileURLToPath(import.meta.url), `--run=${r.name}`], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    c.stdout.on('data', (d) => { out += d; });
    c.on('close', (code) => { if (code) process.exitCode = 1; for (const l of out.split('\n')) { if (l.startsWith('ROW ')) rows.push(JSON.parse(l.slice(4))); else if (l.trim()) console.log(l); } ok(); });
  })));
  rows.sort((a, b) => a.file.localeCompare(b.file));
  for (const x of rows) console.log(`${x.file}.wfs  ${x.date}  ${x.state}  ${x.kb} KB`);
  writeFileSync(join(OUT, 'README.md'), README + rows.map((x) => `| ${x.file} | ${x.date} | ${x.note} | ${x.state} |`).join('\n') + '\n');
} else {
  mkdirSync(OUT, { recursive: true });
  const run = RUNS.find((r) => r.name === only);
  for (const sv of await play(run)) {
    const code = 'WS1:' + gzipSync(Buffer.from(JSON.stringify(sv.state))).toString('base64');
    writeFileSync(join(OUT, `${sv.file}.wfs`), code);
    const s = sv.state;
    const state = [s.flags.oath ? `oath ${s.flags.oath}${s.flags.oathRank ? ` #${s.flags.oathRank}` : ''}` : null, `Heresy ${Math.round(s.m.heresy)}`, s.flags.war ? `war, danger ${Math.round(s.kh.war.danger)}` : null, s.flags.horror ? `night ${(s.kh.hor?.night ?? 0) + 1}` : null].filter(Boolean).join(', ');
    console.log(`ROW ${JSON.stringify({ file: sv.file, date: sv.date, note: sv.note, state, kb: Math.round(code.length / 1024) })}`);
  }
}
