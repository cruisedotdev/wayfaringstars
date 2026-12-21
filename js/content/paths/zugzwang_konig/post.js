// Zugzwang König's career: after the Program. Bavaria, in person, as Head of Estate (docs/konig/
// BRIEF.md §5 I). The grave and the coronation are mother.js; Lüft's crown bid at the 2005
// Krönungsrennen is luft.js; the war is war.js. Everything here waits for the coronation (`crowned`)
// and stays out of the war (`warOn`), except Moka taking House Linder, which happens either way.
//
//   home      the first morning at her mother's desk (opens the rest)
//   linder    Anselm hands House Linder to Moka (January 2005, or after a recall)
//   season    Ottokar's timetable for the European season
//   the committee across the table: papers (Fritz), kitchens (Schulz), film (Müller), doctors
//   (Asche), guard (Beowulf), squire (an oath to keep or let go), table (Lüft at the long table)
//   zange.*   Zange at the Institute (rehab or leash); caviar.oath (Caviar swears the oath)
//   venus.letter   Versailles writes after the Arc
//   deadline.*     the 95 by Late June 2006: January, the spring, the last weeks
//   races     race_before / race_after: the King George (Venus by a neck in canon), Baden, the
//             Krönungsrennen as the house's own race, the Arc (König by half a length in canon),
//             and any other G1 she wins or loses after the Program
//
// Flags set here: mokaHead (Moka is Head of House Linder), bellsMoved (five o'clock bells for
// Caviar's oath), squire ('kept' | 'released' | 'held'), kgDone / arcDone ('won' | 'lost').
import * as C from './committee.js';

const POST = { phase: 'post' };
const PEACE = { notFlag: 'warOn' };
const HOME = { all: [POST, PEACE, { flag: 'crowned' }] };
const AFTER_HOME = { all: [HOME, { seen: 'konig.post.home' }] };
const LUFT_HOME = { all: [{ flag: 'luftHail', eq: 'house' }, { here: 'luft' }, { notFlag: 'luftShutOut' }] };
const CAVIAR = { all: [{ flag: 'partner', eq: 'caviar' }, { here: 'caviar' }] };
// Lüft's crown bid: luft.js has that Krönungsrennen.
const CROWN_RUN = { all: [{ flag: 'luftEnd', eq: 'crown' }, { calYear: 2005 }] };

const KG = 'king-george-vi-and-queen-elizabeth-stakes';
const ARC = 'prix-de-larc-de-triomphe';
const BADEN = 'grosser-preis-von-baden';
const KRONE = 'konigsstatten-kronungsrennen';
const BIG = [KG, ARC, BADEN, KRONE];
// Venus runs the Arc every year and wins it, unless König did (she can run it from Japan).
const wonArc = (ctx, y) => ctx.game.state.career.races.some((r) => r.raceId === ARC && r.year === y && r.place === 1);
const venusArc = (ctx) => [2002, 2003, 2004].find((y) => !wonArc(ctx, y));

// ── race results, in words ──
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth',
  'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth'];
const ord = (n) => ORD[n - 1] || `${n}th`;
const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
// A gap in meters, the way the papers say it.
function byText(m) {
  const L = (m || 0) / 2.4;
  if (L < 0.05) return 'a nose, in a photo';
  if (L < 0.1) return 'a nose';
  if (L < 0.2) return 'a short head';
  if (L < 0.3) return 'a head';
  if (L < 0.45) return 'a neck';
  if (L < 0.65) return 'half a length';
  if (L < 0.9) return 'three-quarters of a length';
  if (L < 1.25) return 'a length';
  if (L < 1.75) return 'a length and a half';
  if (L >= 10) return 'a distance';
  const n = Math.round(L);
  return `${WORDS[n] || n} lengths`;
}
// The race she just ran: her place, who won, by how much, where Venus and Lüft finished.
function res(ctx) {
  const s = ctx.game.state;
  const rec = ctx.lastRace || s.career.races.at(-1) || {};
  const run = s.lastPlayerRun && s.lastPlayerRun.raceId === rec.raceId ? s.lastPlayerRun.result : [];
  const first = run.find((r) => r.place === 1);
  const second = run.find((r) => r.place === 2);
  const me = run.find((r) => r.id === 'player');
  const gap = rec.place === 1 ? (second ? second.gapM : 0) : (me ? me.gapM : rec.behindM);
  return {
    place: rec.place || 1,
    won: rec.place === 1,
    winner: first && first.id !== 'player' ? first.id : null,
    winnerName: first && first.id !== 'player' ? first.name : 'Somebody',
    second: second ? second.id : null,
    by: byText(gap),
    venus: rec.cast?.venus ?? null,
    luft: rec.cast?.luft ?? null,
  };
}
const flagIs = (ctx, k, v) => ctx.game.state.flags[k] === v;
const luftHome = (ctx) => { const f = ctx.game.state.flags; return f.luftHail === 'house' && !f.luftShutOut; };
const luftWrites = (ctx) => { const s = ctx.game.state; return !!s.bonds.luft?.met && (s.bonds.luft?.bond ?? 0) >= 40 && !s.flags.luftShutOut && s.flags.luftHail !== 'house'; };

// ═════════════════════════ AT HOME ═════════════════════════
const HOUSE = [
  {
    id: 'konig.post.home', trigger: 'turn', group: 'kPost', priority: 50,
    when: HOME,
    title: 'HEAD OF ESTATE', sub: 'The Institute · your mother’s study',
    beats: [
      'The Institute wakes at 04:30 with two bells, and then every steel-soled boot in the house hits the stone. It’s the Königsstätten Akademi, the house’s school, and everyone in the house just calls it the Institute. You’ve heard those bells every morning of your life, except for three years in Japan.',
      'You’re up before the bells, the same as always. After the yard you go up to your mother’s study.',
      'Since the fax at 03:12 you’ve run the house from a dorm room in Tokyo, by phone and by fax, with Caviar asleep in the other bed. Now you run it from her desk, where all of them can see your face.',
      'There are eight folders on it, one from every house on the committee, squared up in a row. A ninth on top, from the committee secretary, lists what’s in the other eight.',
      'You sit down in her chair. It’s too low for you. She was a head shorter.',
      'At five past five the secretary knocks.',
      'secretary: Head of Estate. The first folder is House Beowulf’s. They’d like an answer today.',
      'player: On what?',
      'secretary: Everything in it.',
      { prompt: 'Eight folders.', choice: [
        { text: 'Read all eight before breakfast.', do: { stats: { intelligence: 3 }, m: { stress: 3, honor: 1 } },
          then: ['You finish the last one at twenty to eight with cold coffee and a headache. You know more about the laundry than you ever wanted to. You answer Beowulf’s by nine.'] },
        { text: 'Get the chair raised first.', do: { m: { hSchulz: 2, stress: -2 } },
          then: ['Walburga Schulz’s staff put blocks under the legs of the chair. It takes them twenty minutes, and the whole house knows about it by lunch.', 'It’s the right height now. You read the folders.'] },
        { text: 'Send for the committee. All of them, today.', do: { m: { honor: 2, stress: 4, hBeowulf: 1, hFritz: 1, hLinder: 1, hMuller: 1, hAsche: 1, hSchulz: 1, hAuz: 1, hGeriat: 1 } },
          then: ['They come, all eight, at eleven. There aren’t enough chairs in the study, so they stand around the desk in their good coats while you go through the folders with them one at a time, out loud.', 'It takes until four. Nobody complains, at least not to your face.'] },
      ] },
    ],
  },
  {
    // Moka takes the house (PLAN §1, 105). Plays at war too, after a recall.
    id: 'konig.post.linder', trigger: 'turn', group: 'kPost', priority: 48,
    when: { all: [POST, { flag: 'crowned' }, { any: [{ seen: 'konig.post.home' }, { flag: 'warOn' }] }] },
    title: 'HOUSE LINDER', sub: 'The Institute · the study',
    beats: [
      'Anselm Linder wants to see you. He comes up the stairs to the study slowly, one hand on the rail, and he’s brought his son.',
      'Anselm is Head of House Linder, the training house. The Linder contract to train the house’s racers is four generations old. His son Moka was your trainer at Tracen for three years, at the rail every morning with the brass stopwatch.',
      { if: { flag: 'warOn' }, then: ['There’s a war on. Anselm says he’d rather hand his house over now, while there’s still a house to hand.'] },
      'anselm: My knees are finished, Head of Estate. I’d like to give the house to Moka. Today, if you’ll sign it.',
      'linder: Father.',
      'anselm: He’ll tell you he isn’t ready. He’s been telling me that since he was nineteen.',
      'anselm: He’s adequate. He’ll do.',
      'He doesn’t look at Moka while he says it, and Moka doesn’t look at him. They’re both red to the ears. For a Linder, that’s about as proud as it gets.',
      { prompt: 'The paper is on the desk.', choice: [
        { text: 'Sign it.', do: { m: { hLinder: 6 }, bond: { linder: 3 }, flags: { mokaHead: true } },
          then: ['You sign. Anselm shakes your hand, and then, after a second, his son’s.'] },
        { text: '“Do you want it, Linder?”', do: { m: { hLinder: 5 }, bond: { linder: 5 }, flags: { mokaHead: true } },
          then: [
            'linder: It is not a question of want, Head of Estate.',
            'player: I asked.',
            'linder: I… Yes. I want it. I’ve– I have wanted it since I was nineteen.',
            'You sign. Anselm makes a noise in his throat that could be a laugh, and looks out the window for a while.',
          ] },
        { text: '“Will you still time me?”', do: { m: { hLinder: 4 }, bond: { linder: 4 }, stats: { willpower: 2 }, flags: { mokaHead: true } },
          then: ['linder: Every morning. That is not negotiable.', 'player: Then sign here.', 'He signs, then you do.'] },
      ] },
      'At the next session there’s a new name card at the Linder seat in the long room. Moka sits behind it with his notebook open on the table, the same way he stands at the rail.',
      'Anselm sits in the visitors’ chairs at the back. Halfway through the session, in front of everyone, he says, “Sit up straight, boy.”',
    ],
  },
  {
    id: 'konig.post.season', trigger: 'turn', group: 'kPost', priority: 44,
    when: { all: [AFTER_HOME, { calYear: 2005 }, { month: [1, 2, 3, 4] }] },
    title: 'THE SEASON', sub: 'House Auzmuerzer',
    beats: [
      'Ottokar Auzmuerzer has brought the season. It’s on graph paper, in four colors of ink, taped together into a strip as long as the desk.',
      'His house runs the cars, the planes, the trunks and every uniform in the Institute. If you race in England, House Auzmuerzer gets you to England, with your boots, on time.',
      'ottokar: The King George, at Newbury this year, not Ascot. Ascot is being rebuilt. A nightmare for the trunks. Then Baden-Baden. Then the Krönungsrennen, here. Then Longchamp, for the Arc.',
      'ottokar: Four races, three countries, nine flights. I’ve accounted for weather.',
      'player: Venus Paques?',
      'ottokar: Entered at Newbury and Longchamp. Her people fly from Orly. They’re always late.',
      'He says it like it’s the worst thing he knows about her.',
      { prompt: 'He holds out a pen.', choice: [
        { text: 'Sign it as it is.', do: { m: { hAuz: 3 } },
          then: ['ottokar: Thank you. Nobody signs it as it is. Your mother moved the Arc flight every year.'] },
        { text: 'Ask for buses, so the squires can come to Baden and the Krönungsrennen. (Treasury −€20k)', req: { meter: 'treasury', gte: 20 }, lockText: 'The treasury can’t cover it.',
          do: { m: { hAuz: 2, honor: 2, treasury: -20 }, flags: { squireBuses: true } },
          then: ['ottokar: Two buses. Forty-four seats each. I’ll need a week. And a list of names, in alphabetical order, Head of Estate, not the way your secretary does it.'] },
      ] },
    ],
  },
  {
    id: 'konig.post.papers', trigger: 'turn', group: 'kPost', priority: 40,
    when: { all: [AFTER_HOME, { seen: 'konig.post.season' }, { month: [3, 4, 5, 6] }] },
    title: 'MONDAY', sub: 'House Fritz',
    beats: [
      'Margarethe Fritz brings the papers to the study herself every Monday at six, already marked up in pencil. Her house does politics and the press, and she’s always read everything before you’ve heard of it.',
      'margarethe: Good morning. The Süddeutsche likes you. Bild doesn’t, but Bild doesn’t like anyone. Le Figaro has you on page nine, under Venus Paques. We’ll fix that.',
      'margarethe: And there’s a man from a Munich magazine who wants an interview. Twenty minutes. He wants to know what it’s like, being Head of Estate at your age.',
      'player: Is this required?',
      'margarethe: Nothing is required. Some things are wise.',
      'player: What if I don’t say anything?',
      'margarethe: Then he writes what he likes.',
      'player: A quote seems stupid. I’m not telling him how I race.',
      { prompt: 'She waits, pencil up.', choice: [
        { text: 'Give him his twenty minutes.', do: { m: { hFritz: 4, stress: 3 }, stats: { charisma: 2 } },
          then: ['You give him twenty minutes and four sentences. He prints all four of them in a box, in bold, next to a photograph of you in the yard.', 'Margarethe calls it a triumph. She sends the clipping to every house on the committee.'] },
        { text: 'Send Margarethe instead.', do: { m: { hFritz: 2 } },
          then: ['She gives him an hour and a half. He prints a whole page, and most of it is about House Fritz.'] },
        { text: '“No.”', do: { m: { hFritz: -3, stress: -2 } },
          then: ['margarethe: Then I’ll tell him you were training.', 'player: I will be training.'] },
      ] },
    ],
  },
  {
    id: 'konig.post.kitchens', trigger: 'turn', group: 'kPost', priority: 40,
    when: { all: [AFTER_HOME, { month: [5, 6, 7, 8, 9, 10] }] },
    title: 'THE DRAIN', sub: 'House Schulz · the kitchens',
    beats: [
      'Walburga Schulz wants you in the kitchens. Not the study. The kitchens.',
      'House Schulz runs the kitchens, the stables, the laundry and the staff, everybody who keeps the Institute running and never gets a seat at the long table. Except her, and she makes sure they know it.',
      'It’s four in the afternoon and the big ovens are going. Walburga is standing by the back door in an apron, arms folded, next to a hole in the floor where the drain used to be.',
      'walburga: The drain went on Tuesday. It went in your mother’s time too, twice. Both times the committee voted to patch it, because a new one costs money and the committee doesn’t eat down here.',
      'walburga: Forty thousand to do it properly. I’m asking you, not them. You roast your own coffee, I’ve smelled it on the stairs. You know what a kitchen is.',
      { prompt: 'Walburga waits.', choice: [
        { text: 'Pay for it. (Treasury −€40k)', req: { meter: 'treasury', gte: 40 }, lockText: 'The treasury can’t cover it.',
          do: { m: { hSchulz: 6, treasury: -40 } },
          then: ['walburga: Good. I’ll tell them it was you. They should know who to thank.'] },
        { text: 'Put it to the committee.', do: { m: { hSchulz: -2 } },
          then: ['It goes to the committee. They vote to patch it, seven to one.', 'walburga: Thank you, Head of Estate.', 'She doesn’t mean it.'] },
        { text: 'Pick up a bucket.', do: { m: { hSchulz: 4, hGeriat: -2, energy: -10 } },
          then: [
            'You take off your jacket and carry buckets with the kitchen staff for an hour, ducking under the door frame every trip.',
            'walburga: Your mother did that once. In nineteen-ninety-one. We still talk about it.',
            'Hedwig Geriat hears about it before supper and sends up a note about dignity. It’s two pages long.',
          ] },
      ] },
    ],
  },
  {
    // Before the King George.
    id: 'konig.post.film', trigger: 'turn', group: 'kPost', priority: 42,
    when: { all: [AFTER_HOME, { calYear: 2005 }, { month: [5, 6, 7] }, { turn: { lte: 12 } }] },
    title: 'THIRTY-ONE', sub: 'House Müller · the chess room',
    beats: [
      'Konrad Müller has had every race Venus Paques has run since 2002 put on tape, and he’s brought all of them up to the chess room on a trolley.',
      'House Müller keeps the debuffing codex: how a König takes a field apart from the front. Where to sit, when to go, and how to make the girl behind you stop believing she can.',
      'konrad: Thirty-one races. I’ve drawn every one.',
      (ctx) => [venusArc(ctx)
        ? `He unrolls a diagram across board twenty: the Arc of ${venusArc(ctx)}, every runner a little circle with an arrow, and Venus a red circle that doesn’t move until the very end.`
        : 'He unrolls a diagram across board twenty: the King George of 2004, every runner a little circle with an arrow, and Venus a red circle that doesn’t move until the very end.'],
      'konrad: Here. And here. Look. She doesn’t look at you. Not once, in thirty-one races. The Gaze needs somebody looking back. She never looks back.',
      'player: She’s looking at the stand. She waves.',
      'konrad: Yes. It’s very irritating. It isn’t in the codex.',
      { prompt: 'Thirty-one tapes.', choice: [
        { text: 'Watch all thirty-one.', do: { stats: { intelligence: 6 }, m: { stress: 4, hMuller: 4 } },
          then: ['It takes you three nights. On the third you fall asleep in the chair with the fan going and the tape still running, and Konrad writes “committed” in his notes. Somebody tells you.'] },
        { text: 'Watch the one on the board. Just that one.', do: { stats: { intelligence: 3 }, m: { hMuller: 2 } },
          then: ['You watch her win it by three lengths. You watch it four times. She waves every time.'] },
        { text: '“I know how she runs.”', do: { m: { hMuller: -2, worth: 1 } },
          then: ['konrad: Of course, Head of Estate. I’ll leave the trolley.', 'He leaves the trolley.'] },
      ] },
    ],
  },
  {
    id: 'konig.post.squire', trigger: 'turn', group: 'kPost', priority: 42,
    when: { all: [AFTER_HOME, { month: [4, 5, 6] }] },
    title: 'RELEASE', sub: 'The study · five in the morning',
    beats: [
      'A squire is waiting outside the study at five in the morning in her steel-soled boots, with a brace on her left knee and her oath card in her hand.',
      'Every squire swears the oath to the Head of Estate, to keep the house’s code and train under her until she releases them. The codex can release a squire from the house. Only the Head can release her from the oath.',
      'whisper1: My knee’s gone, Head of Estate. The Asche doctors say two years before I run on it, and maybe not then. The codex says a squire who can’t finish is released.',
      'whisper1: I’d like you to do it now. Please. Before the committee does it in front of everyone.',
      'She’s fourteen, about. She’s holding the card so hard it’s bent.',
      'Your mother had this choice once, with your sister. The codex let Lüft go from the house, and your mother kept her oath anyway, and never gave it back.',
      { prompt: 'The card is bent in her hand.', choice: [
        { text: 'Release her from the house. Keep her oath.', do: { m: { hGeriat: -2, hSchulz: 2, honor: 2, worth: 1 }, flags: { squire: 'kept' } },
          then: [
            'player: The codex releases you from the house. I keep your oath. You’re still mine to answer for.',
            'She doesn’t understand it. You didn’t either, at her age.',
            { if: LUFT_HOME, then: ['Lüft hears about it by dinner. She doesn’t say anything. She passes you the salt without being asked, and you both know exactly why.'] },
          ] },
        { text: 'Release her. Oath and all.', do: { m: { hGeriat: 2, worth: -1 }, flags: { squire: 'released' } },
          then: ['player: You are released.', 'She thanks you and goes. She’s on a train home by noon, and her name comes out of the register that afternoon in red ink.'] },
        { text: 'Keep her. Send her to the doctors and to Linder. (Treasury −€15k)', req: { meter: 'treasury', gte: 15 }, lockText: 'The treasury can’t cover it.',
          do: { m: { treasury: -15, hAsche: 2, hLinder: 2, hGeriat: -3 }, flags: { squire: 'held' } },
          then: [
            'player: Two years, then. I’ll wait. Go and see Linder.',
            'Hedwig Geriat sends a note before lunch with the part of the codex you’ve just ignored copied out by hand, underlined twice.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.post.table', trigger: 'turn', group: 'kPost', priority: 46,
    when: { all: [AFTER_HOME, LUFT_HOME, { seen: 'konig.post.linder' }, { month: [2, 3, 4, 5, 6, 7, 8] }] },
    title: 'THE LONG ROOM', sub: 'A chair for the Duchess',
    beats: [
      'You’ve put a chair for Lüft at the long table, on your right.',
      'She hasn’t sat at this table since the house released her. Every head of house here was at the table the day it did.',
      'Hedwig Geriat sees the chair before she sees Lüft.',
      'hedwig: Head of Estate. Forgive an old woman. Whose chair is that?',
      'player: My sister’s.',
      'hedwig: The register says she has no seat. The register says she has no house. I’m only reading what it says.',
      'Lüft leans down and says it quietly, in German, just to you.',
      'luft: I can stand. It’s fine, Koni’.',
      { prompt: 'Eight heads of house are waiting to see what you do.', choice: [
        { text: '“Sit down, Eureka.”', do: { m: { hGeriat: -4, hBeowulf: -3, honor: -1 }, bond: { luft: 6 } },
          then: ['She sits. She keeps her eyes on the agenda for three hours, with her hands under the table where nobody can see them shake. Hedwig Geriat doesn’t look at her once.'] },
        { text: 'Let her stand behind your chair.', do: { m: { hGeriat: 1 }, bond: { luft: 1 }, rivalry: { luft: 2 } },
          then: ['She stands behind your chair for three hours. It’s the right move for the room. It feels like shit anyway.'] },
        { text: '“Then she can have mine.”', do: { m: { hGeriat: -6, hBeowulf: -4, hSchulz: 2, honor: -2 }, bond: { luft: 8 } },
          then: [
            'You stand up and pull your chair out for her.',
            'luft: Dude. What are you doing?',
            'player: Sit.',
            'She sits. You stand behind her for the whole session, a head taller than everyone at the table, and nobody in the long room can look anywhere else.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.post.guard', trigger: 'turn', group: 'kPost', priority: 38,
    when: { all: [AFTER_HOME, { month: [7, 8, 9, 10, 11] }] },
    title: 'THE GATE', sub: 'House Beowulf',
    beats: [
      'Heinrich Beowulf wants six more guards on the gate. He tells you standing up. He doesn’t sit down in the study, ever.',
      'House Beowulf runs security, the knights and the guard. It also owns the satellite school, the one behind the Institute with no name on its gate.',
      { if: { flag: 'schoolExposed' }, then: ['Or it did, until you shut it.'] },
      'heinrich: Six. Armed. The gate, the yard, the track. Your mother had four.',
      'player: Why?',
      'heinrich: Because you’re young and you win. People who lose to you have brothers.',
      { if: { all: [{ flag: 'zWithKonig' }, { flag: 'zRoute', eq: 'leash' }] }, then: ['He looks at Zange by the door, once, and back at you.', 'heinrich: She’s worth ten of my guard. Keep her close.'] },
      { prompt: 'Six guards.', choice: [
        { text: 'Pay for six. (Treasury −€30k)', req: { meter: 'treasury', gte: 30 }, lockText: 'The treasury can’t cover it.',
          do: { m: { hBeowulf: 5, treasury: -30 } },
          then: ['heinrich: Good.', 'There are six new men on the gate by Friday. They salute you every time you go past, even when you go past four times.'] },
        { text: '“Two.” (Treasury −€10k)', req: { meter: 'treasury', gte: 10 }, lockText: 'The treasury can’t cover it.',
          do: { m: { hBeowulf: 1, treasury: -10 } },
          then: ['heinrich: Two is a number, Head of Estate. It isn’t an answer.', 'He takes the two.'] },
        { text: '“No.”', do: { m: { hBeowulf: -4 } },
          then: ['heinrich: As you like.', 'He goes. From then on there are four men on the gate, and every one of them is looking the other way when you come in.'] },
      ] },
    ],
  },
  {
    id: 'konig.post.doctors', trigger: 'turn', group: 'kPost', priority: 38,
    when: { all: [AFTER_HOME, { month: [9, 10, 11, 12, 1, 2] }] },
    title: 'THE FILE', sub: 'House Asche · the infirmary',
    beats: [
      'Ilse Asche wants you in the infirmary at seven for the yearly check. Her house runs the school, the doctors and the library, and she does the Head of Estate herself.',
      'She weighs you, measures you, takes blood, and listens to your chest for a full minute without saying a word.',
      'ilse: 186.2. You’ve stopped growing. Good.',
      'ilse: You sleep four hours.',
      'player: Four and a half.',
      'ilse: With a fan.',
      'player: Yes.',
      'ilse: Your mother slept four, every year I knew her. I told her every year it wasn’t enough.',
      'She writes something in the file.',
      'ilse: Now I’ve told you. It’s in the file. That way it’s been said.',
      { prompt: 'She closes the file.', choice: [
        { text: 'Sleep six hours. Try it for a month.', do: { m: { stress: -6, energy: 10, hAsche: 3 } },
          then: ['You try. You set the fan on low and go up at ten. Most nights you get five, and you’re a little less angry at breakfast. Ilse writes that down too.'] },
        { text: '“Four and a half is fine.”', do: { m: { hAsche: -1 } },
          then: ['ilse: Noted.', 'She writes “noted” in the file. You can read it upside down.'] },
      ] },
    ],
  },
];

// ═════════════════════════ THE PEOPLE AT HOME ═════════════════════════
const PEOPLE = [
  {
    // Caviar swears the oath (Lüft's career has this morning from the other side: luft.kc.post.bells).
    id: 'konig.post.caviar.oath', trigger: 'turn', group: 'kPost', priority: 47,
    when: { all: [AFTER_HOME, CAVIAR, { calYear: 2005 }, { month: [1, 2, 3, 4] }] },
    title: 'FIVE O’CLOCK', sub: 'The training yard',
    beats: [
      'Everyone who hails the house swears the oath out loud in the training yard at dawn. At half past four that’s in front of the whole yard.',
      'Caviar has been sick twice this week thinking about it. She’s been practicing the German over the phone to her dad.',
      'caviar: The whole yard? All of them? Watching? Sorry. Sorry, I know. It’s fine. It’s fine!',
      { prompt: 'The bells are at half past four, and have been since 1948.', choice: [
        { text: 'Move the bells to five. Today only.', do: { m: { hGeriat: -3 }, bond: { caviar: 5 }, flags: { bellsMoved: true } },
          then: [
            'You pin one note to the chapel door at midnight, in your square handwriting: bells at five, today only.',
            'caviar: You can’t move the bells!',
            'player: I’m Head of Estate. They’re my bells.',
          ] },
        { text: 'Leave the bells.', do: { m: { hGeriat: 1 } },
          then: ['You leave them. Caviar nods too many times and doesn’t sleep.'] },
      ] },
      { if: { flag: 'bellsMoved' },
        then: ['At ten to five the yard is empty and dark. It’s just you, and Caviar in a coat down to her ankles, shaking.'],
        else: ['At half past four the yard fills up. Caviar stands in the middle of it in a coat down to her ankles, shaking, with the whole yard staring at the Australian.'] },
      { if: LUFT_HOME,
        then: ['Lüft steps up beside her to answer for her, the way somebody has to, and Caviar grabs a fistful of her sleeve.', 'luft: I answer for her.'],
        else: ['Linder steps up beside her to answer for her, the way somebody has to.', 'linder: I answer for her.', 'He says it a little too fast. He must have been practicing since four.'] },
      'Caviar says the oath in German. Her accent is pure Victoria. She doesn’t get a single word wrong.',
      'player: I hold your oath. I answer for you.',
      'Then one more word, which isn’t in the oath.',
      'player: Good.',
      { if: { flag: 'bellsMoved' }, then: ['At five the bells ring, and the squires come out into the yard, and it’s already over.', 'By breakfast Hedwig Geriat has sent you four pages about the bells. You fold them up and wedge them under the short leg of the table at board twenty.'] },
      { do: { bond: { caviar: 3 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.post.zange.village', trigger: 'turn', group: 'kPost', priority: 36, chance: 0.5,
    when: { all: [AFTER_HOME, { flag: 'zWithKonig' }, { flag: 'zRoute', eq: 'rehab' }] },
    title: 'THE VILLAGE', sub: 'Zange',
    beats: [
      'Zange is outside the study with her hands behind her back. She’s been there since before the bells, and she doesn’t say anything until you look up.',
      'zange: I go to the village? Today. Frau Pichler at the kiosk has the magazine with you in it. I want to buy.',
      'player: You don’t have to ask me.',
      'zange: I know. You say this. I ask anyway. Is better.',
      { prompt: 'She waits.', choice: [
        { text: 'Go with her.', do: { bond: { zange: 4 }, m: { stress: -3, energy: -5 } },
          then: [
            'You walk the two kilometers to the village with her. She walks one step behind you the whole way, and you stop twice so she has to walk next to you.',
            'Frau Pichler nearly drops the change when the Head of Estate ducks in under her door frame. Zange buys three copies of the magazine.',
            'zange: One for me. One for keep. One for if I lose one.',
          ] },
        { text: '“Go. Buy one for me too.”', do: { bond: { zange: 2 } },
          then: ['She comes back at noon with two copies, out of breath. She ran both ways. She puts yours on the desk and stands there until you open it.'] },
        { text: 'Tell her to stop asking.', do: { bond: { zange: -1 } },
          then: ['zange: Yes.', 'She doesn’t move.', 'zange: …I go to the village?', 'You tell her yes.'] },
      ] },
    ],
  },
  {
    id: 'konig.post.zange.door', trigger: 'turn', group: 'kPost', priority: 36, chance: 0.5,
    when: { all: [AFTER_HOME, { flag: 'zWithKonig' }, { flag: 'zRoute', eq: 'leash' }] },
    title: 'THE CORRIDOR', sub: 'Zange',
    beats: [
      'Zange sleeps on a cot in the corridor outside your room on the top floor. You didn’t tell her to. Nobody did.',
      'She’s sitting up on it when you come up at eleven, in the dark, with her hands behind her back.',
      'zange: The house is safe tonight.',
      'player: I’m not the house.',
      'zange: Yes. You are the house.',
      'She says it the way the squires say the oath. It makes your skin crawl.',
      { prompt: 'She’s waiting for an order.', choice: [
        { text: 'Tell her to go to bed. A real bed.', do: { bond: { zange: 2 } },
          then: ['zange: Yes.', 'She picks up the cot and carries it to the far end of the corridor, ten meters further. That’s as far as she’ll go.'] },
        { text: 'Leave her there.', do: { m: { hBeowulf: 1, worth: -1 } },
          then: ['You shut the door. You can hear her breathing through it for an hour, until you put the fan on.'] },
      ] },
    ],
  },
  {
    // Versailles writes after the Arc (Lüft's career saw these land on the hall table: luft.post.kv.again).
    id: 'konig.post.venus.letter', trigger: 'turn', group: 'kPost', priority: 36,
    when: { all: [AFTER_HOME, { seen: 'konig.post.arc.won' }, { not: { flag: 'partner', eq: 'venus' } }] },
    title: 'VERSAILLES', sub: 'A letter on the hall table',
    beats: [
      'A letter comes from Versailles: thick cream paper with a gold edge, and a sun drawn on the back in colored pencil.',
      'It’s from Venus Paques. You know without opening it what’s in it. She’s asked you the same thing at every race since you were both in Japan.',
      { prompt: 'It’s on the hall table.', choice: [
        { text: 'Leave it there.', do: { m: { stress: 1 } },
          then: ['You leave it on the hall table for nine days. You look at it every morning on the way to the yard. On the tenth day you put it in your breast pocket, still sealed.'] },
        { text: 'Open it at breakfast.', do: { bond: { venus: 2 } },
          then: [
            'You open it with the butter knife.',
            '~ “You were wonderful at Longchamp!! Will you teach me? I will come to Bavaria. I will bring my own boots. Please please please. V.”',
            'She’s underlined two of the pleases.',
            { if: LUFT_HOME, then: ['luft: She wants lessons.', 'player: She always wants lessons.', 'luft: Are you going to answer it?', 'player: No.'] },
            'You read it again before you go down to the yard.',
          ] },
        { text: 'Write back.', do: { bond: { venus: 3 }, rivalry: { venus: -2 } },
          then: ['You write back. It takes you twenty minutes to decide what to put, and then you put one word.', '~ “No. Z.”', 'A month later Venus tells L’Équipe, the French sports paper, that she’s had it framed. She says it’s the nicest letter anyone has ever sent her.'] },
      ] },
    ],
  },
];

// ═════════════════════════ THE DEADLINE ═════════════════════════
// A 95 average by Late June 2006 (committee.js DEADLINE), or the run ends (mech.js endChecks).
const HEAD_LINE = {
  beowulf: () => ['heinrich: You want my vote. My knights want new boots and a second firing range. You know what it costs.'],
  fritz: () => ['margarethe: I like you, Head of Estate. I like House Fritz more. The press office in Munich has wanted a new floor since your mother’s time. Give me the floor and you have my house.'],
  linder: (g) => (g.state.flags.mokaHead
    ? ['linder: House Linder is with you, Head of Estate. The trainers are not. They want the new surface on the training track. They have wanted it for eleven years.']
    : ['anselm: The trainers want the new surface on the training track. I’ve asked for eleven years. I’m tired of asking.']),
  muller: () => ['konrad: The codex needs a new edition. Six years of races since the last one. Printing, binding, a translator for the French chapters. I’ve costed it to the pfennig. To the cent. I keep doing that.'],
  asche: () => ['ilse: My doctors are owed eleven months of equipment. I have the list. It’s alphabetical.'],
  schulz: () => ['walburga: My people have had one raise since your grandmother sat in that chair, and your mother gave it to them. I’d like the next one from you.'],
  auzmuerzer: () => ['ottokar: The new uniforms. You said spring. It is spring. It has been spring for nineteen days.'],
  geriat: () => ['hedwig: The archive roof leaks over the oldest registers, Head of Estate. Brecher’s own hand. I put the buckets under it myself. At my age.'],
};
const DEADLINE = [
  {
    id: 'konig.post.deadline.new', trigger: 'turn', group: 'kPost', priority: 55,
    when: { all: [HOME, { calYear: 2006 }, { turn: { lte: 1 } }] },
    title: 'SIX MONTHS', sub: 'January 2006',
    beats: (ctx) => {
      const avg = C.average(ctx.game);
      const need = Math.max(0, C.NINETY - avg);
      const t = ctx.game.state.time;
      const n = 2 + (t.year - 2002) * 24 + t.turn;
      return [
        'In January the committee secretary pins a calendar to the study wall without being asked. Late June is circled in red.',
        `The average of the eight houses stands at ${avg.toFixed(1)}%. You need ninety-five by the end of June. The day you get there, it’s over: the house is yours for good. ${need <= 6 ? 'It’s close.' : need <= 15 ? 'It’s a long way.' : 'It’s a very long way.'}`,
        'If you don’t make it, the committee votes House König out of the head seat, and the house goes to whichever of the eight wants it most.',
        'The same morning your grandmother’s move comes down from the headmistress’s study on a postcard, one move every two weeks, the way it has since you left for Japan. Under the move there’s a second line, for the first time ever.',
        `~ “${n}. ...Rd8. Six months. Z. K.”`,
        { prompt: 'The calendar is on the wall.', choice: [
          { text: 'Leave it up.', do: { stats: { willpower: 3 }, m: { pressure: 3 } },
            then: ['You leave it up. Every morning before the bells you cross off the day, and count what’s left.'] },
          { text: 'Take it down.', do: { m: { stress: -3 } },
            then: ['You take it down and put it in the drawer. The next morning the secretary has put up a new one. You leave that one.'] },
        ] },
      ];
    },
  },
  {
    id: 'konig.post.deadline.spring', trigger: 'turn', group: 'kPost', priority: 55,
    when: { all: [HOME, { calYear: 2006 }, { month: [3, 4, 5] }] },
    title: 'THE LOWEST HOUSE', sub: 'Spring 2006',
    beats: (ctx) => {
      const g = ctx.game;
      const s = g.state;
      const avg = C.average(g);
      const low = C.HOUSES.slice().sort((a, b) => (s.m[a.meter] ?? 0) - (s.m[b.meter] ?? 0))[0];
      const v = Math.round(s.m[low.meter] ?? 0);
      const head = low.id === 'linder' && !s.flags.mokaHead ? 'Anselm Linder' : low.id === 'linder' ? 'Moka Linder' : g.name(low.head);
      return [
        `The average stands at ${avg.toFixed(1)}%. The secretary has crossed off every week on the calendar since January, in pencil, very neatly.`,
        `The house dragging it down is ${low.name}, at ${v}. You go and see ${head} yourself.`,
        ...HEAD_LINE[low.id](g),
        { prompt: 'What do you give them?', choice: [
          { text: 'What they’re asking for. (Treasury −€60k)', req: { meter: 'treasury', gte: 60 }, lockText: 'The treasury can’t cover it.',
            do: { m: { [low.meter]: 8, treasury: -60 } },
            then: ['You sign for it there and then. It’s done by the end of the month, and the next session, for the first time this year, they vote with you.'] },
          { text: 'Promise it for July.', do: { m: { [low.meter]: 4, pressure: 4 } },
            then: ['player: July. You have my word.', 'It buys you a little. July is after the deadline, and you both know it.'] },
          { text: '“No.”', do: { m: { [low.meter]: -2, stress: -2 } },
            then: ['You say no and go back to the study. You’ll have to find the points somewhere else.'] },
        ] },
      ];
    },
  },
  {
    id: 'konig.post.deadline.june', trigger: 'turn', group: 'kPost', priority: 55,
    when: { all: [HOME, { calYear: 2006 }, { turn: 10 }] },
    title: 'THREE WEEKS', sub: 'June 2006',
    beats: (ctx) => {
      const g = ctx.game;
      const f = g.state.flags;
      const avg = C.average(g);
      const short = Math.max(0, C.NINETY - avg);
      const who = luftHome(ctx)
        ? ['Lüft comes in without knocking with two mugs of your coffee. She’s made it wrong. You drink all of it.', 'luft: Go to bed, Koni’.']
        : f.partner === 'caviar'
          ? ['Caviar is asleep on the couch under the window, with her lamp on, because she said she’d wait up.']
          : (g.state.bonds.linder?.bond ?? 0) >= 40
            ? ['Linder is in the chair by the door with his notebook shut. He saw the light under the door and won’t go to bed until you do.', 'linder: It is two in the morning, Head of Estate.']
            : ['The only sound in the study is the fan.'];
      return [
        'It’s two in the morning, and you’re at your mother’s desk with a sheet of graph paper, one column for every house, working out where every point is going to come from.',
        `The average stands at ${avg.toFixed(1)}%. Late June is three weeks off.`,
        '<3 Your heart is going fast. You haven’t moved in an hour.',
        ...who,
        short > 0
          ? `player: ${short.toFixed(1)} points short. Eight houses. Three weeks.`
          : 'player: Eight houses. Three weeks.',
        { prompt: 'The graph paper is full.', choice: [
          { text: 'Go to bed.', do: { m: { stress: -4 } },
            then: ['You go to bed. You don’t sleep much, but you lie there with the fan on and your eyes shut, and that’s something.'] },
          { text: 'Do the sums again.', do: { stats: { intelligence: 3 }, m: { stress: 4, pressure: 2 } },
            then: ['You do them again. They come out the same. You do them a third time, and they come out the same, and the bells go.'] },
        ] },
      ];
    },
  },
];

// ═════════════════════════ THE EUROPEAN SEASON ═════════════════════════
const RACES = [
  {
    id: 'konig.post.kg.before', trigger: 'race_before', priority: 30,
    when: { all: [POST, PEACE, { raceId: KG }, { inField: 'venus' }] },
    title: 'NEWBURY', sub: 'The King George',
    beats: [
      { if: { calYear: 2005 }, then: ['They run the King George at Newbury this year, while Ascot is rebuilt. It’s England’s big summer race, 2,400 meters on grass.'] },
      'You’ve raced her in Germany and in Japan. Every time, before and after, she asked you to teach her.',
      'In the paddock she finds you in about four seconds.',
      { if: { flag: 'partner', eq: 'venus' },
        then: [
          'She can’t kiss you here. She squeezes your hand under the rail instead, hard, for exactly as long as the photographers are looking the other way.',
          'venus: Don’t let me win because you like me.',
          'player: I don’t.',
          'venus: Don’t like me, or don’t let me win?',
          'player: Go to your gate.',
        ],
        else: [
          'She says it in German, in her thick French accent, loud enough that the stewards turn around.',
          'venus: König! Hallo! It’s so good to race you here, in Europe..! Will you teach me? After? One lesson. I’ll carry your boots.',
          'player: No.',
          'venus: After the Arc, then!',
          'She beams at you like you said yes, and goes to shake hands with every other runner in the paddock.',
        ] },
      { do: { rivalry: { venus: 2 } }, silent: true },
    ],
  },
  {
    id: 'konig.post.kg.lost', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: KG }, { lastRace: { won: false } }] },
    title: 'THE KING GEORGE', sub: 'Newbury',
    beats: (ctx) => {
      const r = res(ctx);
      const out = [];
      if (r.winner === 'venus') {
        out.push('You go to the front from the gate, the way the house taught you. Venus sits two lengths behind you the whole way around, grinning.',
          `With 200 meters to go she comes to you, and you’ve got nothing left to answer her with. Venus Paques wins it by ${r.by}.`,
          'She thanks everyone within reach on the way back: her trainer, a steward, the man with the microphone. Then she comes and finds you.',
          flagIs(ctx, 'partner', 'venus')
            ? 'venus: Was that all right? Are you angry? You’re angry. I’m sorry. I’m not sorry. It was the best race of my whole life!'
            : 'venus: That was the best race of my whole life! Will you teach me now? Please?',
          flagIs(ctx, 'partner', 'venus') ? 'player: I’m not angry.' : 'player: No.');
      } else {
        out.push(`${r.winnerName} wins the King George. You’re ${ord(r.place)}.`);
        if (r.venus) out.push(`Venus Paques is ${ord(r.venus)}. She finds you afterwards and tells you you were wonderful.`);
      }
      out.push('--');
      if (luftHome(ctx) && r.winner === 'venus') {
        out.push('You fly home on Monday and go straight to the chess room on the second floor. You set up board twenty and play both sides.',
          'At midnight Lüft leans in the doorway. You don’t look up.',
          'player: She enjoys it.',
          'luft: What, winning?',
          'player: All of it. Losing, even. She loses and she laughs, and then she waves at the stand. Who waves?',
          'luft: Normal people wave, dude.',
          'player: Then normal people are stupid. Sit down. Play.');
      } else if (luftWrites(ctx)) {
        out.push('That evening you mail your sister from the hotel.',
          `~ “${ord(r.place).charAt(0).toUpperCase() + ord(r.place).slice(1)}.”`);
        if (r.winner === 'venus') out.push('Ten minutes later, another one.', '~ “She asked again.”');
        out.push('She mails back “you ok?” almost at once. You lie there with the keitai on your chest and don’t answer it.');
      } else if (flagIs(ctx, 'partner', 'caviar')) {
        out.push('Caviar sits on the end of the hotel bed and reads you the English papers out loud, skipping the bad bits, and apologizing for every one she can’t skip.');
      } else {
        out.push('Linder is waiting at the hotel with the notebook open. He doesn’t say anything about the last 200 meters.');
      }
      out.push({ prompt: 'That night.', choice: [
        { text: 'Watch the tape.', do: { stats: { intelligence: 3 }, m: { stress: 3 } },
          then: ['You watch the last 400 meters eleven times. She waits for you every time. You know she’ll do it again at Longchamp.'] },
        { text: 'Go to bed. Bells at half past four.', do: { m: { stress: -3 } },
          then: ['You go to bed with the fan on. You don’t sleep much.'] },
      ] });
      out.push({ do: { rivalry: { venus: 3 }, flags: { kgDone: 'lost' } }, silent: true });
      return out;
    },
  },
  {
    id: 'konig.post.kg.won', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: KG }, { lastRace: { won: true } }] },
    title: 'THE KING GEORGE', sub: 'Newbury',
    beats: (ctx) => {
      const r = res(ctx);
      const out = ['You go to the front from the gate and nobody gets near you.'];
      if (r.second === 'venus') {
        out.push(`With 200 meters to go Venus Paques comes for you, and this time she doesn’t get there. You win by ${r.by}.`,
          'Venus is laughing before she’s stopped running. She thanks you first, before her own trainer, pumping your hand in both of hers.',
          'venus: Again! At Longchamp! And then will you teach me?',
          'player: No.');
      } else {
        out.push(`You win the King George by ${r.by}.`);
        if (r.venus) out.push(`Venus Paques is ${ord(r.venus)}. She’s the first to congratulate you.`);
      }
      out.push('--', 'Margarethe Fritz rings the hotel before you’ve got your boots off.',
        'margarethe: Every paper in Munich has it on the front page tomorrow. I’ve seen the proofs. The French ones lead with Venus Paques and put you in the second paragraph.',
        'player: Send me the French ones.',
        { do: { m: { worth: 1, stress: -3 }, rivalry: { venus: 2 }, flags: { kgDone: 'won' } } });
      return out;
    },
  },
  {
    id: 'konig.post.baden.won', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: BADEN }, { lastRace: { won: true } }] },
    title: 'BADEN-BADEN', sub: 'The Grosser Preis von Baden',
    beats: (ctx) => {
      const r = res(ctx);
      const out = [];
      out.push(`You win the Grosser Preis von Baden by ${r.by}, from the front, never headed.`);
      if (ctx.game.state.flags.squireBuses) out.push('Two buses of squires came up from the Institute for it. When you cross the line, eighty-eight pairs of steel soles stamp on the concrete under the stand, and the people standing near them move away.');
      if (r.luft === 2) out.push('Lüft is second. She comes over afterwards, out of breath, and knocks her shoulder into yours, the way she did after races in the yard when you were both small.');
      out.push('On Monday a card comes from House Geriat, in a very old, very careful hand.');
      if (r.luft && r.luft <= 3) {
        out.push('~ “A German race, won by the blood. As it should be. H. G.”',
          `It doesn’t mention your sister, who was ${ord(r.luft)}.`);
        out.push({ prompt: 'The card is on the desk.', choice: [
          { text: 'Put it in the drawer.', then: ['It goes in the drawer.'] },
          { text: 'Write back: “Write to my sister too.”', do: { m: { hGeriat: -2 }, bond: { luft: 2 } },
            then: ['Hedwig Geriat doesn’t write to your sister. She doesn’t write to you again for a month, either.'] },
        ] });
      } else {
        out.push('~ “A German race, won by the blood. As it should be. H. G.”', 'You put it in the drawer.');
      }
      out.push({ do: { m: { honor: 1, stress: -2 } } });
      return out;
    },
  },
  {
    id: 'konig.post.baden.lost', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: BADEN }, { lastRace: { won: false } }] },
    title: 'BADEN-BADEN', sub: 'The Grosser Preis von Baden',
    beats: (ctx) => {
      const r = res(ctx);
      const out = [];
      if (r.winner === 'luft') {
        out.push(`Your sister wins the Grosser Preis von Baden, by ${r.by}. You’re ${ord(r.place)}.`,
          'She comes off the track looking for you before anyone else, and stops a few meters away like she isn’t sure she’s allowed to be happy about it.',
          'player: You went early.',
          'luft: And?',
          'player: And it worked.');
      } else {
        out.push(`${r.winnerName} wins the Grosser Preis von Baden. You’re ${ord(r.place)}.`);
      }
      if (ctx.game.state.flags.squireBuses) out.push('The squires go quiet on the buses home. Somebody on the second bus starts the house song, and nobody joins in, and she stops.');
      out.push('On Monday a card comes from House Geriat, in a very old, very careful hand.', '~ “A German race. H. G.”',
        { do: { m: { stress: 4 } } });
      return out;
    },
  },
  {
    // The house's own race. In 2005 Lüft may have asked for the crown on it: luft.js plays that one.
    id: 'konig.post.krone.before', trigger: 'race_before', priority: 30,
    when: { all: [POST, PEACE, { raceId: KRONE }, { not: CROWN_RUN }] },
    title: 'THE CORONATION RACE', sub: 'Galopprennbahn Königsstätten',
    beats: [
      'The Krönungsrennen is the Coronation Race, 2,400 meters on the house’s own track, the Galopprennbahn, which Königsstätten built in 1966. It’s the house’s race, and the whole house comes: every squire, every knight, every head of house.',
      'When you walk out, the squires stamp their steel soles all at once. You feel it come up through the turf into your boots.',
      'The committee sits in the front row of the stand in house colors. Ottokar Auzmuerzer has the day’s timetable on a clipboard, and he’s already upset that the parade is four minutes late.',
      { if: { inField: 'luft' }, then: [
        'Your sister is in the gate next to yours. Nothing rides on it. It’s just a race, the two of you on the house track, the way it was when you were small.',
        'luft: Don’t go easy on me, Koni’.',
        'player: I never have.',
      ] },
      { if: CAVIAR, then: ['Caviar is in the stand between Walburga Schulz and a squire, holding a sapphire-and-gold flag the wrong way up. Walburga turns it the right way up for her.'] },
      { do: { m: { stress: -2 } }, silent: true },
    ],
  },
  {
    id: 'konig.post.krone.won', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: KRONE }, { lastRace: { won: true } }, { notFlag: 'crownRun' }] },
    title: 'THE KRÖNUNGSRENNEN', sub: 'Galopprennbahn Königsstätten',
    beats: (ctx) => {
      const r = res(ctx);
      const out = [`You win the Krönungsrennen on the house track by ${r.by}, and the house stamps for you until the stand shakes.`,
        'The committee comes down to the winner’s circle in order of precedence: Heinrich Beowulf first, Hedwig Geriat last, on her stick, slowly.'];
      if (r.luft) out.push(`Lüft is ${ord(r.luft)}. She finds you in the crush and doesn’t say anything. She just stands next to you while the committee comes down.`);
      out.push('Linder has the splits in his notebook before you’ve pulled up. He shows you the page without a word. There isn’t a single question mark on it.',
        { do: { m: { honor: 2, stress: -3 } } });
      return out;
    },
  },
  {
    id: 'konig.post.krone.lost', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: KRONE }, { lastRace: { won: false } }, { notFlag: 'crownRun' }] },
    title: 'THE KRÖNUNGSRENNEN', sub: 'Galopprennbahn Königsstätten',
    beats: (ctx) => {
      const r = res(ctx);
      const out = [];
      if (r.winner === 'luft') {
        out.push('Your sister wins the Krönungsrennen. On the house track, in front of the whole house.',
          `It’s by ${r.by}. You’re ${ord(r.place)}.`,
          'The committee doesn’t know whether it’s allowed to clap. Walburga Schulz claps first. Then the squires. Then, slowly, everyone except Hedwig Geriat.',
          { prompt: 'Lüft is standing in the winner’s circle looking for you.', choice: [
            { text: 'Go to her before anyone else does.', do: { bond: { luft: 5 }, m: { honor: -1 } },
              then: ['You get there before the committee does.', 'player: …Good. That was good, Eureka.', 'She doesn’t say anything. She’s grinning so hard it looks like it hurts.'] },
            { text: 'Shake her hand, in front of the committee.', do: { bond: { luft: 2 }, rivalry: { luft: 3 } },
              then: ['You shake her hand, the way the codex says the loser does. The house watches you do it.', 'Her hand is shaking. So is yours, a little.'] },
          ] });
      } else {
        out.push(`${r.winnerName} wins the Krönungsrennen, on the Königsstätten track, in front of the whole house. You’re ${ord(r.place)}.`,
          'The squires stop stamping all at once. You can hear the bunting on the rail.',
          'Hedwig Geriat leaves before the presentation.',
          'That evening a note comes from Heinrich Beowulf, two words long.',
          '~ “The house saw.”',
          { do: { m: { stress: 6, pressure: 4 } } });
      }
      return out;
    },
  },
  {
    id: 'konig.post.arc.won', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: ARC }, { lastRace: { won: true } }] },
    title: 'LONGCHAMP', sub: 'The Arc',
    beats: (ctx) => {
      const r = res(ctx);
      const venusP = flagIs(ctx, 'partner', 'venus');
      const out = ['The Arc is the biggest race in Europe, 2,400 meters at Longchamp on the first Sunday in October. You go to the front from the gate, like always.'];
      if (r.second === 'venus') {
        out.push(ctx.game.state.flags.kgDone === 'lost'
          ? 'With 200 meters to go Venus comes to you, the same as at Newbury. This time you’ve got something left.'
          : 'With 200 meters to go Venus comes for you, and you go again.',
        'She runs the last 200 meters looking at your back.',
        `You win the Arc by ${r.by}.`);
      } else {
        out.push(`You win the Arc by ${r.by}.`);
        if (r.venus) out.push(`Venus Paques is ${ord(r.venus)}.`);
      }
      if (r.venus) out.push('Venus pulls up laughing. She throws both arms around you in front of fifty thousand French people, and you let her.',
        venusP ? 'venus: (into your shoulder) You were wonderful. I hate you. You were wonderful.' : 'venus: You were wonderful! Now I really want lessons.');
      out.push('--');
      if (!r.venus) {
        // Venus wasn't in it: no one to laugh, just the trophy.
        out.push('That night you sit on the hotel fire stairs with the trophy on the step beside you, and wait to feel it. Nothing comes.',
          flagIs(ctx, 'partner', 'caviar')
            ? 'Caviar finds you there at one in the morning, in her pajamas, with a flashlight. She doesn’t ask. She sits down on the step and leans her head on your arm until you get up.'
            : 'Linder finds you there at two. He sits two steps down, with his notebook shut, and doesn’t say anything until you get up.');
      } else if (venusP) {
        out.push('She knocks on your hotel room door at one in the morning, still in her silks, still smiling.',
          'venus: You won! Why do you look like that?',
          'player: You lost. And you laughed.',
          'venus: Of course I laughed! I got to run the Arc next to you. What else would I do?',
          'player: I won and I… I felt nothing. I checked.',
          'She stops smiling. She sits down on the end of the bed and takes your hand in both of hers, and holds it, and doesn’t say anything for a long while, which you’ve never once seen her do.',
          'venus: Then next time I win, and you can watch me, and see how it’s done.',
          { do: { bond: { venus: 5 }, m: { worth: 2, stress: -5 } } });
      } else if (luftHome(ctx)) {
        out.push('You get home on Monday. That night you sit halfway up the east stairs in the dark, with the trophy on the step beside you. These are the forty-one steps your sister was pushed down. She never sits on them.',
          'She comes and finds you anyway, and sits down one step below you.',
          'player: She laughed.',
          'luft: She lost, though.',
          'player: She laughed anyway. She lost to me, and she laughed, and hugged me, and asked again. She was the happiest person on the whole course. I won and I… I felt nothing. I checked.',
          'player: The yard. The frost.',
          'player: You liked the sound.',
          'When you were small, before the stairs, the two of you raced the length of the yard at half past four on winter mornings, and your steel soles rang on the frozen stones, and you both laughed the whole way.',
          'luft: So did you. You laughed louder.',
          'player: Yes.',
          'You turn the trophy a quarter turn on the step, and back.',
          'player: When did I stop? I remember everything. I don’t remember that.',
          'luft: Come down to the yard with me. Half past four.',
          { prompt: 'The timer light on the landing goes out. Neither of you gets up for it.', choice: [
            { text: '“It’s cold.”', do: { bond: { luft: 5 }, m: { worth: 3, stress: -5 } },
              then: [
                'luft: It was always cold. You used to steal my scarf.',
                'player: Borrow.',
                'At half past four you’re in the yard before her. You run the length of it once on the frost, and your steel soles ring on the stones, and at the far end you’re smiling. You can feel it.',
                'luft: Holy shit. Koni’. You’re smiling.',
                'player: Again.',
              ] },
            { text: '“Go to bed. Bells at half past four.”', do: { m: { stress: -1 } },
              then: ['She goes. You stay on the stairs until the bells.'] },
          ] });
      } else if (flagIs(ctx, 'partner', 'caviar')) {
        out.push('That night you sit on the hotel fire stairs with the trophy on the step beside you, and wait to feel it.',
          'Caviar finds you at one in the morning, in her pajamas, with a flashlight.',
          'caviar: Sorry. You weren’t in bed. I got worried. Sorry.',
          'player: She laughed.',
          'caviar: Venus?',
          'player: She lost, and she laughed. I won, and I felt nothing. I checked.',
          'Caviar sits down on the step and leans her head on your arm. She doesn’t try to fix it. She stays until you get up.',
          { do: { bond: { caviar: 4 }, m: { stress: -4 } } });
      } else if (luftWrites(ctx)) {
        out.push('That night you sit on the hotel fire stairs with the trophy on the step beside you, and wait to feel it. Nothing comes.',
          'You mail your sister.', '~ “Won.”',
          'An hour later, another.', '~ “She lost. She laughed.”',
          'Then, just before six:', '~ “We used to.”',
          'She knows what you mean. The yard at half past four in winter, when you were small, racing on the frost with your steel soles ringing, both of you laughing so hard you could barely run.',
          { do: { bond: { luft: 3 } } });
      } else {
        out.push('That night you sit on the hotel fire stairs with the trophy on the step beside you, and wait to feel it. Nothing comes.',
          'Venus lost, and she laughed. She was the happiest person on the whole course, and you won, and you feel nothing at all.',
          'Linder finds you there at two. He sits two steps down, with his notebook shut, and doesn’t say anything until you get up.');
      }
      out.push({ do: { flags: { arcDone: 'won' }, rivalry: { venus: -3 } }, silent: true });
      return out;
    },
  },
  {
    id: 'konig.post.arc.lost', trigger: 'race_after', priority: 30,
    when: { all: [POST, PEACE, { raceId: ARC }, { lastRace: { won: false } }] },
    title: 'LONGCHAMP', sub: 'The Arc',
    beats: (ctx) => {
      const r = res(ctx);
      const out = [];
      if (r.winner === 'venus') {
        out.push(`Venus Paques wins the Arc, at home, in front of all of Paris, by ${r.by}. You’re ${ord(r.place)}. Longchamp loses its mind.`,
          'She finds you in the crush afterwards and apologizes for winning, twice.',
          flagIs(ctx, 'partner', 'venus') ? 'venus: Sorry! I’m not sorry. Sorry. Are you coming to dinner? Everybody’s coming. You have to come.' : 'venus: Sorry! I’m not sorry. Sorry. Will you teach me?',
          flagIs(ctx, 'partner', 'venus') ? 'player: …Yes.' : 'player: …No.');
      } else {
        out.push(`${r.winnerName} wins the Arc. You’re ${ord(r.place)}.`);
        if (r.venus) out.push(`Venus Paques is ${ord(r.venus)}. She looks for you afterwards in the crowd, and can’t find you, because you’ve already gone.`);
      }
      out.push('--', 'Margarethe Fritz rings the hotel at seven the next morning.',
        ...(r.winner === 'venus'
          ? ['margarethe: The French papers are very happy this morning. I won’t send them.', 'player: Send them.', 'margarethe: …Yes, Head of Estate.']
          : ['margarethe: Bild has a headline. I won’t read it to you.', 'player: Read it.', 'She reads it out. You make her read it twice.']),
        { do: { m: { stress: 5 }, flags: { arcDone: 'lost' }, rivalry: { venus: 3 } } });
      return out;
    },
  },
  {
    // Any other G1 she wins after the Program.
    id: 'konig.post.eu.won', trigger: 'race_after', priority: 20, once: false, cooldown: 4,
    when: { all: [POST, PEACE, { lastRace: { won: true, grade: 'G1' } }, { fn: (ctx) => !BIG.includes(ctx.race?.id) }] },
    title: 'ANOTHER ONE', sub: '{race}',
    beats: [
      { random: [
        ['The Munich papers run the result on Monday, with a photograph of you at the line, a head taller than the girl behind you.', 'Margarethe Fritz has cut it out and put it on your desk before you’re up. She’s written the circulation figures in the margin.'],
        ['Ottokar Auzmuerzer has the car waiting at the stand door, eleven minutes early, and tells you so.', 'ottokar: Eleven minutes. The traffic was better than forecast.', 'player: Good.', 'He tells you the whole drive home why it was better than forecast.'],
        ['On the way home Linder shows you his notebook without being asked. Under the time there’s one word: “Good.”'],
      ] },
      { do: { m: { stress: -2 } }, silent: true },
    ],
  },
  {
    // …and any other G1 she loses.
    id: 'konig.post.eu.lost', trigger: 'race_after', priority: 20, once: false, cooldown: 4,
    when: { all: [POST, PEACE, { lastRace: { won: false, grade: 'G1' } }, { fn: (ctx) => !BIG.includes(ctx.race?.id) }] },
    title: 'THE PAPERS', sub: '{race}',
    beats: [
      { random: [
        ['On the way home Linder sits across from you with the notebook open, writing down the splits, every one of them. He underlines the third 200 twice.'],
        ['Heinrich Beowulf is waiting at the Institute gate when the car gets in.', 'heinrich: The knights read the papers too, Head of Estate.', 'He opens the car door for you and doesn’t say anything else.'],
        ['Konrad Müller sends up a diagram of the race the next morning, every runner a little circle with an arrow, and a red ring drawn around the place you went wrong.'],
      ] },
      { do: { m: { stress: 3 } }, silent: true },
    ],
  },
];

// ═════════════════════════ EVENINGS WITH LINDER ═════════════════════════
const LINDER_HERE = { all: [HOME, { here: 'linder' }] };
const EVENINGS = [
  {
    id: 'konig.post.ev.linder.books', pool: 'evening:linder', once: true, chance: 0.6, priority: 1,
    when: { all: [LINDER_HERE, { flag: 'mokaHead' }] },
    title: 'THE ACCOUNTS', sub: 'The chess room', card: false,
    beats: [
      'Linder is in the chess room with House Linder’s accounts spread over boards nineteen and twenty, and an adding machine on board eighteen.',
      'linder: I have added this column four times and got four answers.',
      'You look at it for about a minute. He’s carried a seven where there wasn’t one.',
      'player: There.',
      'linder: …Thank you. Please do not tell my father.',
      { do: { bond: { linder: 2 }, stats: { intelligence: 1 } } },
    ],
  },
  {
    id: 'konig.post.ev.linder.sundays', pool: 'evening:linder', once: true, chance: 0.6, priority: 1,
    when: { all: [LINDER_HERE, { flag: 'mokaHead' }] },
    title: 'SUNDAYS', sub: 'The training track', card: false,
    beats: [
      'Linder is at the rail after dark, timing the squires’ last run. You stand next to him.',
      'linder: My father writes to me every Sunday now, instead of every second Sunday. Mostly about his knees, still.',
      'player: And?',
      'linder: And at the end, every time, he writes, “The house looks well.”',
      'linder: I believe it means he is proud of me.',
      'player: It means the house looks well.',
      'linder: Yes, Head of Estate. Thank you.',
      'He clicks the stopwatch, and the squire on the far turn is two tenths slow, and he writes it down, and he’s smiling at the notebook the whole time.',
      { do: { bond: { linder: 3 }, m: { stress: -2 } } },
    ],
  },
  {
    id: 'konig.post.ev.linder.letter', pool: 'evening:linder', once: true, chance: 0.6, priority: 1,
    when: LINDER_HERE,
    title: 'HYPOTHETICALLY', sub: 'The study', card: false,
    beats: [
      'Linder knocks on the study door at nine, which he never does, and stands in the doorway with his hands behind his back.',
      'linder: Hypothetically. If a person wished to send a letter to Japan. To a person who coordinates events.',
      'player: Light Hello.',
      'linder: Hypothetically.',
      'Light Hello coordinates the events at Tracen. Every girl in Dormitory B knew Linder liked her, for three years, except Linder.',
      'player: Write it. Then give it to me, and I’ll take out half the words.',
      'linder: Half?',
      'player: You use too many. You always have.',
      'He brings it up the next evening. It’s four pages. You give it back to him with one page left, and he posts it.',
      { do: { bond: { linder: 3 } } },
    ],
  },
];

export default {
  events: [...HOUSE, ...PEOPLE, ...DEADLINE, ...RACES, ...EVENINGS],

  chatter: {
    linder: [
      { when: { all: [POST, { flag: 'mokaHead' }] }, text: 'Linder times your 2,000 with the brass stopwatch, then goes straight from the rail to a House Linder meeting with the stopwatch still in his hand. Nobody at the meeting mentions it.' },
      { when: { all: [POST, { flag: 'mokaHead' }] }, text: 'Linder has started saying “my house” and then looking around to see if anyone noticed.' },
      { when: { all: [POST, { lastRace: { won: true, recent: 2, intl: true } }] }, text: 'Linder has the splits from the {race} written out already. “The third 200 was correct,” he says, and he can’t quite keep it flat.' },
      { when: { all: [POST, { lastRace: { won: false, recent: 2 } }] }, text: 'Linder doesn’t mention the {race} until you’re leaving the track. “You looked at the stand in the straight. Twice. Do not look at the stand.”' },
    ],
  },

  diary: [
    { id: 'kpost.home', priority: 6, once: true, tone: 'flat', when: { seen: 'konig.post.home' }, text: 'Head of Estate, in person. Eight folders. Chair too low.' },
    { id: 'kpost.linder', priority: 6, once: true, tone: 'warm', when: { flag: 'mokaHead' }, text: 'Linder has his father’s house. Signed it. Good.' },
    { id: 'kpost.kg', priority: 7, once: true, tone: 'flat', when: { flag: 'kgDone', eq: 'lost' }, text: 'King George. Lost. She asked again. Watched the tape.' },
    { id: 'kpost.arc', priority: 8, once: true, tone: 'flat', when: { flag: 'arcDone', eq: 'won' }, text: 'Arc. Won. Checked. Nothing.' },
    { id: 'kpost.deadline', priority: 7, once: true, tone: 'flat', when: { seen: 'konig.post.deadline.new' }, text: 'Ninety-five by June. Count again tomorrow.' },
    { id: 'kpost.june', priority: 8, once: true, tone: 'dark', when: { seen: 'konig.post.deadline.june' }, text: 'Three weeks. Did the sums. Same.' },
  ],
};
