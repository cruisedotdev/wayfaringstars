// Zugzwang König's career: Mother (docs/konig/BRIEF.md §5 B; PLAN.md §1, 38, 43–48, 61, 95, 102).
//
// Spießkönig while she lives (the calls home), the signs in 2003 that König can't act on, the
// death (Late July 2003, the fax at 03:12), the funeral fortnight, and what comes after.
//
//   calls       pool call:home, during the Program only (after it the button is "Call Japan", and
//               life.js has those). Alive: konig.mother.call.first/win/loss/committee/sister/fan/
//               chess; 2003 signs: call.tired, call.anything. After: call.office, call.payphone,
//               call.grandmother, call.leon, call.nobody.
//   signs       konig.mother.wronghand (the letter in the secretary's hand), konig.mother.missed
//               (the session she misses; group 'session', so it takes that Thursday's place).
//   the death   konig.mother.death (2003 turn 13): Linder at the door, four hours, the fax, Lüft.
//   August      turn 14: konig.mother.oath (Japan), konig.mother.funeral (Bavaria, the ring).
//               turn 15: konig.mother.study, konig.mother.succession (a Saturday sitting).
//               Two fixed events a turn, so nothing else plays while she's home.
//   after       konig.mother.leon.flights / .christmas / .year (Leon calls; .sunday after the
//               Program), konig.mother.postal (Zwischenzug's postcards), konig.mother.note.g1,
//               konig.mother.knights, konig.mother.treasury, konig.mother.grave,
//               konig.mother.coronation, konig.mother.heir (Hedwig's third heir remark).
//
// Flags set here (←): motherDead, head, griefUntil (absolute turn), luftOath ('renewed' | 'revoked'),
// studySeen ('clock': she took the clock down again | 'left'), knights ('raced' | 'faced'),
// trophySold, leonCalls (a count), graveVisited (the absolute turn of the visit), crowned.
// Private (read only here): leonComing (true | false: what she told Leon about the crowning).
import { H, HOUSES, meterOf } from './committee.js';
import { fmtMoney } from '../../../engine/util.js';

const PROG = { phase: 'program' };
const POST = { phase: 'post' };
const ALIVE = { notFlag: 'motherDead' };
const DEAD = { flag: 'motherDead' };
const HEAD = { flag: 'head' };
const PEACE = { notFlag: 'warOn' };
const AWAY = { notFlag: 'funeralAway' };
const LUFT_HERE = { all: [{ flag: 'luftHail', eq: 'house' }, { here: 'luft' }, { notFlag: 'luftShutOut' }] };

// House meters in a `do`, plus anything else: hm({ beowulf: 4 }, { m: { honor: 2 } }).
const hm = (delta, extra = {}) => ({ ...extra, m: { ...H(delta), ...(extra.m || {}) } });

// Zwischenzug's postcards: one move every two weeks since König left (the count Lüft's career uses).
const moveNo = (ctx) => { const t = ctx.game.state.time; return Math.max(14, 2 + (t.year - 2002) * 24 + t.turn); };

const ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const num = (n) => (n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '') : String(n));
const Num = (n) => { const w = num(n); return w[0].toUpperCase() + w.slice(1); };
const listText = (a) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const present = (game) => HOUSES.filter((h) => (game.state.m[h.meter] ?? 0) >= 50);
const absent = (game) => HOUSES.filter((h) => (game.state.m[h.meter] ?? 0) < 50);

// ═════════════════════════ CALLS, WHILE SHE LIVES ═════════════════════════

const CALL = { pool: 'call:home', card: false, title: 'BAVARIA, LONG DISTANCE' };

const CALLS_ALIVE = [
  {
    ...CALL, id: 'konig.mother.call.first', once: true, priority: 3,
    when: { all: [ALIVE, PROG] },
    beats: [
      'You call home from the payphone in the Dormitory B lobby. It’s late in Tokyo and the middle of the afternoon in Bavaria, so Mother will be at her desk.',
      'spiesskonig: Head of Estate.',
      'player: It’s me.',
      'spiesskonig: Zugzwang. It’s a Tuesday. What’s wrong?',
      'player: Nothing’s wrong.',
      'spiesskonig: You write on Sundays. You call when something’s wrong. Which one is this?',
      { prompt: 'She’s waiting.', choice: [
        { text: '“Nothing. I wanted to report.”', do: { stats: { intelligence: 3 } },
          then: [
            'So you report. Times, splits, the soft turf, and how your left heel sinks into it. She asks about the heel twice. You can hear her pen.',
            'spiesskonig: Good. The heel isn’t good. Tell Linder I said so. And I’m proud of you, which hasn’t changed since Sunday. Eat something green.',
          ] },
        { text: '“My roommate sleeps with a lamp on.”', do: { bond: { caviar: 2 }, m: { stress: -2 } },
          then: [
            'spiesskonig: What color?',
            'player: Pink.',
            'Mother laughs, once, through her nose, and stops herself.',
            'spiesskonig: Then face the wall. Don’t make her turn it off. She’s a long way from home too.',
          ] },
        { text: '“Ask me something about the house.”', do: { stats: { charisma: 3 } },
          then: [
            'spiesskonig: The house is my job. Your job is the Takarazuka.',
            'player: Ask me anyway.',
            'So she asks how you’d seat Heinrich and Margarethe at a dinner. You tell her: opposite ends, with Hedwig in the middle, because Hedwig talks to both of them and neither of them can stand it.',
            'spiesskonig: That’s exactly what I did at Christmas. Don’t tell them.',
          ] },
      ] },
      'spiesskonig: This is expensive. Write on Sunday. Back straight.',
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.win', once: false, cooldown: 8, priority: 2,
    when: { all: [ALIVE, PROG, { lastRace: { won: true, graded: true, recent: 2 } }] },
    beats: [
      'Mother watched it on the satellite feed in the long room, with half the committee standing behind her chair.',
      'spiesskonig: You went at the 600.',
      'player: I won.',
      'spiesskonig: You went at the 600, and the 500 would have won it by another length. You know that. I know you know it, because you’ve gone quiet.',
      'spiesskonig: Heinrich clapped. Margarethe had it on the radio in Munich before you’d crossed the line. Watch the turn again with Linder. I’m proud of you. Go to bed.',
      { prompt: 'Mother.', choice: [
        { text: '“It was the 500. I know.”', do: { stats: { intelligence: 3 } },
          then: ['spiesskonig: Then next time it’s the 500. Good. Bed.'] },
        { text: '“I won, Mother.”', do: { m: { worth: 2, stress: -2 } },
          then: ['spiesskonig: You did. You did, Zugzwang. Now go to bed.'] },
      ] },
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.loss', once: false, cooldown: 8, priority: 2,
    when: { all: [ALIVE, PROG, { lastRace: { won: false, graded: true, recent: 2 } }] },
    beats: [
      'Mother picks up on the first ring.',
      'spiesskonig: Margarethe called me before the result was on the board. She wanted to know what the house will say. I told her the house says nothing about a race until it’s watched it twice.',
      'spiesskonig: So. Tell me what happened. Don’t tell me about the ground.',
      { prompt: 'She’s waiting.', choice: [
        { text: 'Tell her where you lost it.', do: { stats: { intelligence: 3 }, m: { stress: -2 } },
          then: [
            'You tell her. The gate, the second corner, the gap you should have taken and didn’t. It takes ten minutes, and she doesn’t interrupt once.',
            'spiesskonig: Good. That’s the whole race, and you saw all of it. Watch the tape once anyway. Once, not four times. I know you.',
          ] },
        { text: '“It was the ground.”', do: { m: { stress: 2 } },
          then: [
            'spiesskonig: I said don’t tell me about the ground.',
            'player: It was soft.',
            'spiesskonig: It was soft for all of them, Zugzwang.',
            'You don’t say anything. Neither does she, and the line hisses all the way from Bavaria.',
            'spiesskonig: I’m still proud of you. I’m allowed to be proud of you and annoyed with you in the same phone call. Go to bed early.',
          ] },
        { text: 'Say nothing.', do: { m: { stress: -4 } },
          then: [
            'You hold the phone and don’t say anything, and for a while neither does she.',
            'spiesskonig: All right. Then I’ll talk.',
            'She talks about the yard. The squires who were late for the bells, the frost on the rails, Walburga’s new coffee urn that leaks. Nothing about the race. You listen until the card runs out.',
          ] },
      ] },
    ],
  },
  {
    // König's word counts half while her mother decides (committee.js houseScale): half numbers.
    ...CALL, id: 'konig.mother.call.committee', once: false, cooldown: 10, priority: 1,
    when: { all: [ALIVE, PROG] },
    beats: [
      'Mother has the committee’s papers in front of her. You can hear her turning them over.',
      { random: [
        [
          'spiesskonig: Heinrich wants two more men on the gate at night, and he wants the kitchens to pay for them. What do you say?',
          { prompt: 'Two more guards.', choice: [
            { text: '“Give him the guards. Not from the kitchens.”', hint: 'Beowulf, Schulz up a little.', do: hm({ beowulf: 1, schulz: 1 }),
              then: ['spiesskonig: That’s what I told him. He didn’t like it from me either.'] },
            { text: '“No. He has enough guards.”', hint: 'Beowulf down a little. Schulz up a little.', do: hm({ beowulf: -1, schulz: 1 }),
              then: ['spiesskonig: He has enough guards. What he wants is more say. I’ll tell him no, and let him think it was my idea.'] },
          ] },
        ],
        [
          'spiesskonig: Margarethe wants a Munich paper to photograph you in Japan, in your silks, with the trophies, for the Sunday edition. She says the house needs a face. What do you say?',
          { prompt: 'The photograph.', choice: [
            { text: '“Let them.”', hint: 'Fritz up. Stress up.', do: hm({ fritz: 2 }, { m: { stress: 2 } }),
              then: ['spiesskonig: Then stand with your left side to the camera. Margarethe says it’s your better side. She’s right. It’s mine.'] },
            { text: '“No.”', hint: 'Fritz down a little. Asche up a little.', do: hm({ fritz: -1, asche: 1 }),
              then: ['spiesskonig: I’ll tell her you’re training. You will be.'] },
          ] },
        ],
        [
          'spiesskonig: Hedwig wants the whole register read out at New Year’s. Every name since 1948, the way her mother did it. It takes four hours. What do you say?',
          { prompt: 'The register.', choice: [
            { text: '“Read it.”', hint: 'Geriat up. Schulz down a little.', do: hm({ geriat: 2, schulz: -1 }),
              then: ['spiesskonig: Then Walburga’s girls keep the soup hot for four hours. I’ll tell Hedwig it was you. She’ll be nice to you for a week.'] },
            { text: '“Read the first page.”', hint: 'Geriat down a little. Schulz up a little.', do: hm({ geriat: -1, schulz: 1 }),
              then: ['spiesskonig: The first page. Hedwig will say we’re cutting the house in half. Good. That’s what I’ll say.'] },
          ] },
        ],
      ] },
      'spiesskonig: One day you won’t be able to ask me first. Practice.',
      'player: Yes, Mother.',
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.sister', once: true, priority: 2,
    when: { all: [ALIVE, PROG] },
    beats: [
      'spiesskonig: Is your sister eating?',
      'player: I don’t know.',
      'spiesskonig: Find out. Don’t tell me. I’m not allowed to ask.',
      'player: You just asked.',
      'spiesskonig: I asked you about the weather. It was a very short question about the weather.',
      '~ The codex released Eureka from the house. The Head of Estate isn’t supposed to ask about a girl who isn’t the house’s anymore. Mother asks anyway, every call, and it’s never about the weather.',
      'spiesskonig: Her left hand is lazy at the turn. It was lazy at twelve. Somebody should tell her.',
      { prompt: 'Your sister’s left hand.', choice: [
        { text: '“Tell her yourself.”', do: { stats: { charisma: 3 } },
          then: [
            'spiesskonig: I can’t.',
            'player: You’re the Head of Estate.',
            'spiesskonig: That is exactly why I can’t, Zugzwang.',
          ] },
        { text: '“I’ll tell her.”', do: { bond: { luft: 2 } },
          then: [
            'spiesskonig: Don’t say it was me.',
            'You tell her the next morning in the corridor, and you don’t say who it was from. She looks at you like she knows exactly who.',
          ] },
        { text: '“She’s eating. Khan feeds her.”', do: { m: { stress: -2 } },
          then: [
            'spiesskonig: Who is Khan?',
            'player: Her roommate. She prays over the food first. Loudly.',
            'spiesskonig: Good. Somebody should.',
          ] },
      ] },
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.fan', once: true, priority: 1,
    when: { all: [ALIVE, PROG] },
    beats: [
      'Your fan burnt out on Thursday. There was a smell of hot plastic at two in the morning, and then nothing, and you lay awake until the alarm.',
      'player: The fan broke. For good.',
      'spiesskonig: Then buy another one.',
      'player: They don’t sell that one here. I tried four shops.',
      'spiesskonig: Then buy two of the Japanese ones, so it can’t happen again. You can afford two fans, Zugzwang.',
      'player: It’s the wrong noise.',
      'spiesskonig: Then I’ll have Walburga send the one from your room at home. It’ll take two weeks. You can live with the wrong noise for two weeks. I’m proud of you. Sleep.',
      'It comes in nine days, packed in a box of house sweaters, with a note from Walburga’s girls taped to the top.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.chess', once: false, cooldown: 8, priority: 1, weight: 6,
    when: { all: [ALIVE, PROG] },
    beats: [
      'Mother has the walnut board out on her desk. You can hear her setting up the pieces while the line hisses.',
      'spiesskonig: Ten moves, then I have Ottokar and his timetables. White or black?',
      { prompt: 'Ten moves by phone.', choice: [
        { text: 'Play sharp.', check: { stat: 'intelligence', dc: 640 },
          pass: [
            'You win on move nine. There’s a tap on the line: her ring on the edge of the board, at h1, the way she does when she’s annoyed.',
            'spiesskonig: Again on Sunday.',
            { do: { stats: { intelligence: 3 }, m: { stress: -2 } } },
          ],
          fail: [
            'She mates you on move ten with a knight you forgot about.',
            'spiesskonig: You always forget the knight. Again on Sunday.',
            { do: { stats: { intelligence: 2 } } },
          ] },
        { text: 'Play it safe.', do: { stats: { intelligence: 2 }, m: { stress: -3 } },
          then: [
            'Ten moves, and nobody wins. She writes the position down so you can finish it on Sunday.',
            'spiesskonig: That was very dull, Zugzwang. Thank you. I needed dull today.',
          ] },
      ] },
    ],
  },

  // ── 2003: the signs ──
  {
    ...CALL, id: 'konig.mother.call.tired', once: true, priority: 4,
    when: { all: [ALIVE, PROG, { calYear: 2003 }, { turn: { gte: 2, lte: 12 } }] },
    beats: [
      'Your father answers the study phone. He never answers the study phone.',
      'leon: Zugzwang. She’s lying down. She’s fine. She said to say she’s fine, if it was you.',
      'player: She doesn’t lie down. It’s two in the afternoon.',
      'leon: I know. I know it is.',
      'A door, and footsteps, and then Mother, close to the phone and slower than usual.',
      'spiesskonig: I was reading. Your father worries. Tell me about the week.',
      'You tell her. Halfway through she asks how the turf was at Nakayama. A minute later she asks how the turf was at Nakayama, in the same words.',
      'player: You asked me that.',
      'spiesskonig: Did I? Then answer it twice, and I’ll remember it twice. Back straight. Write on Sunday.',
      '~ Mother has never once lain down in the afternoon. Not with the flu, not the week after the stairs.',
      { do: { m: { stress: 3 } } },
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.anything', once: true, priority: 4,
    when: { all: [ALIVE, PROG, { calYear: 2003 }, { turn: { gte: 6, lte: 12 } }] },
    beats: [
      'spiesskonig: Talk to me.',
      'player: About what?',
      'spiesskonig: Anything. Not the house. Not races. I’ve had the committee all morning. I want to hear something stupid.',
      'player: I don’t know anything stupid.',
      'spiesskonig: Zugzwang.',
      'player: Fine. The cafeteria makes curry on Wednesdays, and they make it sweet. With apples in it. Apples! I wrote to the kitchen twice. The second time they wrote back and thanked me for my feedback, on a card with a rabbit on it. I’m Seat 1 of the Star Exchange, and they sent me a rabbit.',
      'Mother laughs. Properly, for a long time, until she has to put the phone down on the desk. You can hear her from a foot away, still laughing.',
      'spiesskonig: A rabbit.',
      'player: It isn’t funny.',
      'spiesskonig: It’s very funny. Write to them again. I want to know what they send next.',
      'She doesn’t mention the house once. It’s the longest you’ve ever talked to her about nothing, and you can’t work out why that bothers you.',
      { do: { m: { stress: -4 } } },
    ],
  },
];

// ═════════════════════════ CALLS, AFTER ═════════════════════════

const CALLS_AFTER = [
  {
    ...CALL, id: 'konig.mother.call.office', once: true, priority: 5,
    when: { all: [DEAD, PROG, AWAY] },
    beats: [
      'You call the study. You’ve dialed that number every week for a year and a half, and your hand does it before you’ve decided to.',
      'secretary: The Head of Estate’s office.',
      'You don’t say anything. You can hear his pen.',
      'secretary: Hello? This is the Head of Estate’s office. Who’s calling, please?',
      'player: This is the Head of Estate.',
      'secretary: …Head of Estate. Of course. I’m sorry. Shall I read you the week?',
      { prompt: 'The secretary is waiting.', choice: [
        { text: '“Read me the week.”', do: { stats: { intelligence: 3 }, m: { stress: 3, honor: 1 } },
          then: ['He reads it to you, all of it: the post, the yard, three houses that want things, Ottokar’s timetables. It takes forty minutes. You give him an answer for every line, and he writes every one of them down.'] },
        { text: 'Hang up.', do: { m: { stress: 2 } },
          then: ['You put the phone back on the hook without saying anything else.'] },
      ] },
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.payphone', once: true, priority: 3,
    when: { all: [DEAD, PROG, AWAY] },
    beats: [
      'You call the payphone at the foot of the east stairs, by the boot room. You don’t know why. It’s the middle of the afternoon there, and the squires are coming in off the yard.',
      'whisper1: H-Hello? Institute?',
      'player: Who is this?',
      'whisper1: Squire… first year, House Schulz. Who’s this, please?',
      'player: König.',
      'There’s a clatter. She’s dropped the receiver, and you can hear it swinging on its cord against the wall, and her boots, and her calling for somebody. Then there are three of them breathing at the phone, and none of them wants to be the one who talks to the Head of Estate.',
      { prompt: 'Three squires on the line.', choice: [
        { text: 'Ask about the yard.', do: hm({ schulz: 1 }, { m: { stress: -2 } }),
          then: [
            'player: How’s the far turn?',
            'whisper1: W-Wet, Head of Estate! It’s been raining since lunch!',
            'player: Then run it twice tomorrow. You’ll race on worse.',
            'whisper1: Yes, Head of Estate!',
            'You hear her shout it to the others before she’s even hung up.',
          ] },
        { text: 'Hang up.', do: { m: { stress: 2 } },
          then: ['You hang up before anyone else can come to the phone.'] },
      ] },
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.grandmother', once: true, priority: 3,
    when: { all: [DEAD, PROG, AWAY] },
    beats: [
      'You call the headmistress’s study. Your grandmother picks up on the second ring.',
      'zwischenzug: König.',
      'player: It’s me.',
      'zwischenzug: I know who it is. Nobody else calls this number. What is it?',
      'player: Nothing.',
      'zwischenzug: You’re calling Bavaria at the house’s expense to tell me nothing.',
      'player: Yes.',
      'The line hisses. She doesn’t hang up.',
      'zwischenzug: Your mother came up to this study every Sunday at six for thirty years. She hardly ever had anything to say either.',
      'zwischenzug: Your move is in the post. Goodnight, Zugzwang.',
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    ...CALL, id: 'konig.mother.call.leon', once: true, priority: 2,
    when: { all: [DEAD, PROG, AWAY] },
    beats: [
      'You call your father. You have to look up the number. It’s a flat in Munich now. He moved out of the Institute after the funeral.',
      'leon: Weber.',
      'player: It’s me.',
      'leon: Zugzwang? What’s wrong? Are you hurt?',
      'player: No. Nothing’s wrong.',
      'leon: Okay. Okay, good.',
      'Neither of you knows what to say next. He tells you about the flat: two rooms, a balcony, and a tram that goes past at five in the morning, which he’s started to like.',
      'leon: Have you talked to your sister?',
      { prompt: 'Your father.', choice: [
        { text: '“No.”', do: { bond: { leon: 1 } },
          then: ['leon: You should. I… sorry. You know that.'] },
        { text: '“Have you?”', do: { bond: { leon: 2 } },
          then: ['leon: No.', 'leon: No. I keep meaning to.'] },
      ] },
      'You talk for twelve minutes. Neither of you mentions Mother once.',
      { do: { add: { leonCalls: 1 } }, silent: true },
    ],
  },
  {
    // Nobody to call. The engine's call still takes its stress off; this puts most of it back.
    ...CALL, id: 'konig.mother.call.nobody', once: false, cooldown: 4, priority: 0, weight: 6,
    when: { all: [DEAD, PROG, AWAY] },
    beats: [
      { random: [
        ['You dial the study and hang up before the first ring. Then you dial it again, and hang up again.'],
        ['You stand at the payphone with the card in your hand for ten minutes and don’t put it in. A girl from Dormitory C is waiting behind you. You let her go first.'],
        ['You call the study at two in the afternoon, Bavaria time, which is when Mother used to pick up. The secretary picks up instead. You ask him for the week’s post, and he reads it to you.'],
      ] },
      { do: { m: { stress: 5 } }, silent: true },
    ],
  },
];

// ═════════════════════════ 2003: THE SIGNS ═════════════════════════

const SIGNS = [
  {
    id: 'konig.mother.wronghand', trigger: 'turn', group: 'mother', priority: 35,
    when: { all: [ALIVE, PROG, { calYear: 2003 }, { turn: { gte: 3, lte: 7 } }] },
    title: 'SUNDAY’S LETTER', sub: 'Dormitory B',
    beats: [
      'Mother’s Sunday letter comes on Wednesday, the same as always: house paper, the seal, four pages.',
      'It isn’t in her hand. It’s in the committee secretary’s, neat and upright, all four pages of it: the house, the yard, your races, the committee. Only the S. at the bottom is hers.',
      'The S. shakes. Mother’s S. has looked the same on every letter of your life, flat and fast. This one goes up at the end, and back down.',
      'Under it, in the secretary’s hand: “Dictated by the Head of Estate.”',
      '~ She dictates the committee’s letters. She has never once dictated one of yours.',
      { prompt: 'The letter.', choice: [
        { text: 'Call Bavaria.', hint: `Money −${fmtMoney(2500)}.`, do: { m: { money: -2500, stress: -2 } },
          then: [
            'You call the study that evening. She picks up herself, on the first ring.',
            'spiesskonig: I sprained my wrist in the yard. It’s nothing. Linder says your splits are down. Why are your splits down?',
            'player: Which wrist?',
            'spiesskonig: The right one. Zugzwang. Your splits.',
            'She talks about your splits for ten minutes, and you let her. Her voice is tired.',
          ] },
        { text: 'Write to your grandmother.', hint: 'She answers by post. Stress up.', do: { m: { stress: 2 } },
          then: [
            'Your grandmother’s postcards have one chess move on them and nothing else. You write her a letter instead, on house paper, one line: “Is Mother ill?”',
            'Her next postcard comes eleven days later with the move on it, the same as always. Her answer comes the day after, in an envelope, on its own.',
            '~ “Your mother is the Head of Estate. If you want to know how she is, ask her. Z. K.”',
          ] },
        { text: 'Put it in the drawer.', hint: 'No change.',
          then: ['You read it twice and put it in the drawer with the others. If it was something, she’d have said so.'] },
      ] },
    ],
  },
  {
    // The session she misses. Group 'session', top priority: it takes that Thursday's place.
    id: 'konig.mother.missed', trigger: 'turn', group: 'session', priority: 100,
    when: { all: [{ flag: 'sessionNow' }, ALIVE, PROG, { calYear: 2003 }, { turn: { gte: 8, lte: 12 } }] },
    title: 'THE SESSION', sub: 'The committee · by phone from Tracen',
    beats: [
      'Thursday’s session. Linder’s phone rings at five in the evening, the same as always, but it isn’t Mother on the line. It’s the committee secretary. He puts you on the speakerphone at the end of the long table.',
      'He reads the roll, and stops at the top of it.',
      'secretary: The Head of Estate sends her apologies. She is resting. The headmistress will sit for her today.',
      'Nobody at the table says anything. You can hear eight people not saying it, through the speaker.',
      '~ Mother has never missed a Thursday.',
      'zwischenzug: The first item. Read it.',
      'secretary: House Auzmuerzer asks for two new vans for the Institute. Forty thousand.',
      'ottokar: Forty-one. With the seats.',
      'zwischenzug: The Heiress is on the line. She has an opinion. She always has one.',
      { prompt: 'Two vans.', choice: [
        { text: '“For.”', hint: 'Auzmuerzer up. Schulz down a little.', do: hm({ auzmuerzer: 2, schulz: -1 }),
          then: ['zwischenzug: Noted.'] },
        { text: '“Against.”', hint: 'Auzmuerzer down. Asche up a little.', do: hm({ auzmuerzer: -2, asche: 1 }),
          then: ['zwischenzug: Noted.'] },
        { text: '“How is she?”', hint: 'Auzmuerzer up. Schulz down a little. Stress up.', do: hm({ auzmuerzer: 2, schulz: -1 }, { m: { stress: 3 } }),
          then: [
            'zwischenzug: Resting. The vans, Zugzwang.',
            'player: …For.',
            'zwischenzug: Noted.',
          ] },
      ] },
      'The rest of the session takes forty minutes. With Mother it takes three hours.',
      'Afterwards you call the study from the payphone. Nobody picks up.',
      { do: { m: { stress: 4 } } },
    ],
  },
];

// ═════════════════════════ LATE JULY 2003 ═════════════════════════

const DEATH = [
  {
    id: 'konig.mother.death', at: { calYear: 2003, turn: 13 }, priority: 100,
    title: '03:12', sub: 'Room 216 · Late July 2003',
    beats: [
      'It’s eleven at night. The fan is on, and so is Caviar’s pink lamp, and you’re at your desk with Linder’s splits from Sunday, going over the second half again in pencil.',
      'Somebody knocks twice, and waits.',
      'Linder is in the corridor. He isn’t holding his folio.',
      'player: What is it?',
      'linder: Heiress. Bavaria called the Director half an hour ago. Your mother had a heart attack this morning, at her desk. She is dead. I am very sorry.',
      'Behind you Caviar sits up, slowly, so her bed won’t creak.',
      'player: Which desk.',
      'linder: The desk in her study. The secretary found her at ten, their time.',
      'linder: She was fifty-two.',
      'player: I know how old she was.',
      { do: { flags: { motherDead: true, head: true, griefUntil: 45 }, traits: { add: ['grieving'] }, m: { stress: 10, worth: -3, pressure: 4 }, linger: { stress: 2, turns: 6, label: 'Mother' } } },
      'linder: The committee sits tonight at eight, their time. Three in the morning here. The codex does not leave the chair empty for one night, so they will make you Head of Estate. Because you are abroad, it will come by fax.',
      'He stays in the doorway. He doesn’t know what to do with his hands without the folio.',
      'linder: I can stay, Heiress. I can sit in the corridor.',
      'player: Go to bed. We’re on the track at half past four.',
      'He nods, and goes.',
      '--',
      'Caviar hasn’t moved. She’s sitting up with her knees pulled in and her eyes wet, for you, and you can’t look at her.',
      'caviar: I’m so sorry. I’m so sorry, König. Do you want me to turn the lamp off? I can turn it off! I can go and sleep in the common room, I don’t mind–',
      'player: Leave it on.',
      'caviar: Okay. Okay. Sorry.',
      'player: Leave it on, and stay there.',
      { prompt: 'The committee sits at three in the morning, your time.', choice: [
        { text: 'Sit on the bed and wait.', do: { stats: { willpower: 6 } },
          then: ['You sit on the edge of your bed in your uniform, with your boots on and laced to the top. You don’t take them off. If you take them off, it’s bedtime, and then it’s tomorrow.'] },
        { text: 'Call Bavaria.', do: { stats: { charisma: 4 }, m: { money: -2500 } },
          then: [
            'You go down to the payphone in the lobby and dial the study. It rings and rings. Then somebody picks up, and it’s your grandmother.',
            'zwischenzug: König.',
            'player: Grandmother. It’s me.',
            'zwischenzug: The committee sits at eight. You’ll have the fax after. Is Linder with you?',
            'player: I sent him to bed.',
            'zwischenzug: Good. Don’t call this number again tonight. The secretary needs the line.',
            'player: Grandmother…',
            'zwischenzug: She was at her desk, Zugzwang. She had a pen in her hand. Go upstairs.',
            'She hangs up. You go upstairs, and sit on the edge of your bed in your uniform, and you don’t take your boots off.',
          ] },
        { text: 'Go to the track.', do: { stats: { stamina: 6 }, m: { energy: -10 } },
          then: [
            'You go down to the track in the dark and run. Nobody stops you. The night guard watches you go round from his hut and doesn’t come out.',
            'Eight laps at race pace, then eight more. Then you walk back up to 216 in your wet boots, and sit on the edge of your bed in your uniform.',
          ] },
      ] },
      '--',
      'At twenty past three there’s a knock so soft you nearly miss it.',
      'It’s the Director, in her long coat, holding one sheet of fax paper in both hands.',
      'director: It came at 03:12, dearie. I didn’t want the night porter bringing it up. I’m so sorry.',
      '~ “Königsstätten Bayern. The committee, sitting at 20:00. By the codex, Zugzwang König is Head of Estate from this hour. For the committee, H. Geriat, keeper of the codex.”',
      'Four lines. It took them twelve minutes.',
      'The whole house is yours now: two hundred squires, eight houses, the yard, the track, Mother’s desk. It came by fax, to a dorm room in Tokyo.',
      'director: Is there anything I can do? Anything at all.',
      'player: No. Thank you.',
      'She has to reach up to squeeze your arm. Then she goes.',
      'You don’t cry. You fold the fax in half, then in half again, and put it in the breast pocket of your uniform.',
      '--',
      { if: { all: [{ bond: 'luft', gte: 50 }, { notFlag: 'luftShutOut' }] },
        then: [
          'Ten minutes later there’s another knock, softer than the Director’s. Only one person in this building knocks like that, because she can’t stand the sound of knocking.',
          'You open the door. You’ve been sitting in your uniform for four hours.',
          'Your sister is in the corridor in her pajamas, with her earplugs in her hand. The Director told her at eleven, in 214, while Linder was at your door, and said you’d want to be left alone. She’s been sitting on her bed for four hours, listening for your door.',
          'luft: Hey. Koni’. Can I…',
          { prompt: 'Your sister is at the door.', choice: [
            { text: 'Let her in.', do: { bond: { luft: 12 }, m: { stress: -4 } },
              then: [
                'She sits down next to you on your bed. Caviar is still sitting up on the other one, with the lamp on and her knees pulled up.',
                'caviar: Sorry. I’ll… I’ll get water. Does anyone want water?',
                'luft: Yeah. Thanks.',
                'Caviar goes. It’s very quiet without her, apart from the fan.',
                'player: I was going to win here. The Japan Cup, the Arima. Then go home, put the trophies on her desk, and kneel.',
                'player: I ran out of time.',
                'Your face doesn’t do anything while you say it. It never does. Your hands are shaking, though, and Eureka looks at them, and you let her.',
                'She leans her shoulder against yours. You sit like that until the birds start outside.',
              ] },
            { text: '“Go to bed, Eureka.”', do: { bond: { luft: 2 }, rivalry: { luft: 3 }, m: { stress: 4 } },
              then: [
                'luft: Koni’…',
                'player: Go to bed.',
                'She stands there a while longer. Then she goes back to 214, and you hear her door, and then nothing.',
              ] },
          ] },
        ],
        else: [
          'From your doorway you can see the light still on under 214, two doors down. The Director went to her at midnight. Your sister knows.',
          'She doesn’t come and knock. You don’t go and knock either.',
        ] },
      '--',
      'At half past four you go down to the track, because it’s half past four.',
      'Linder is at the rail with the stopwatch. He doesn’t say anything, and he doesn’t ask. He clicks the watch as you pass him, and calls out the split, the same as every morning.',
      { do: { bond: { linder: 4, caviar: 3 } } },
    ],
  },
];

// ═════════════════════════ AUGUST 2003 ═════════════════════════

// The last graded race she ran in the Program, for Mother's unsent letter.
const lastBig = (ctx) => {
  const r = ctx.game.state.career.races.filter((x) => x.phase === 'program' && /^G[123]$/.test(x.grade ?? '')).at(-1);
  return r ? `the ${r.name}` : 'your last race';
};

const AUGUST = [
  {
    // In Japan, before the flight. Lüft's answer is luft.js (konig.luft.oath).
    id: 'konig.mother.oath', at: { calYear: 2003, turn: 14 }, priority: 100,
    when: DEAD,
    title: 'THE OATH', sub: 'Room 216 · three days later',
    beats: [
      'Three days later you’re packing for Bavaria. Ottokar Auzmuerzer has faxed you the flights twice, once with the times, and once with the times corrected by four minutes.',
      '~ The squire’s oath is sworn to the Head of Estate herself. When a Head dies, the new Head renews the oaths sworn to her, or ends them, in writing, before the funeral. That’s the codex.',
      'There are two hundred squires at the Institute who swore to Mother. The secretary renews all of them by fax, with your name on a stamp.',
      'There’s one he didn’t do, because it isn’t on the house list anymore. Eureka swore the same oath you did, to Mother, in the yard. The codex released her from the house. Mother never released her from the oath.',
      'That one is yours now. Nobody else can keep it or end it.',
      'You sit at your desk with a sheet of plain paper and a sheet of house paper. Caviar pretends to be asleep.',
      { prompt: 'Your sister’s oath.', choice: [
        { text: 'Keep it. Plain paper, in your own hand.', hint: 'Lüft stays sworn to you. Geriat, Beowulf down. Linder, Schulz up. Honor down a little.',
          do: hm({ geriat: -6, beowulf: -4, linder: 3, schulz: 2 }, { flags: { luftOath: 'renewed' }, m: { honor: -2 } }),
          then: [
            'It takes you four tries. The first three are too long.',
            '~ “I inherit what she gave us. Z.”',
            'You fold it once and slide it under the door of 214 on your way to the car. You don’t knock.',
          ] },
        { text: 'End it. House paper, with the seal.', hint: 'Lüft is free of the house for good. Geriat, Beowulf up. Linder down. Self-worth down.',
          do: hm({ geriat: 6, beowulf: 4, linder: -2 }, { flags: { luftOath: 'revoked' }, m: { worth: -3 } }),
          then: [
            'You write it once, with no crossings-out, the way a document should be written.',
            '~ “The oath of Spießkönig ends with Spießkönig. Zugzwang König, Head of Estate.”',
            'You sign it in your own hand, and slide it under the door of 214 on your way to the car. You don’t knock.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.mother.funeral', at: { calYear: 2003, turn: 14 }, priority: 90,
    when: DEAD,
    title: 'THE FUNERAL', sub: 'The chapel at the Institute · Early August 2003',
    beats: [
      'Ottokar Auzmuerzer’s car meets your plane at Munich at 06:40, and has you at the gate of the Königsstätten Akademi by five past eight. It’s the house’s own school, and everyone in the house calls it the Institute. You lived here your whole life until a year and a half ago.',
      'Two hundred squires line the yard in black armbands, and not one of them makes a sound. You walk the length of it in your steel soles, and that’s the only sound there is.',
      'Your sister isn’t here. She’s released, and a released squire has no place in the chapel at a Head’s funeral, so nobody sent her a ticket.',
      '--',
      'The chapel holds a hundred and twenty. The committee has the front two pews, all eight heads in black, with their families behind them. Heinrich Beowulf hasn’t unbuttoned his coat. Hedwig Geriat stands through the whole service with her stick, and nobody dares tell her to sit.',
      'Your father is at the end of the front pew, a little apart from everyone. He’s been crying for days. You can see it from the door.',
      'Your grandmother is in the last pew, by the door, alone. She doesn’t turn her head when you walk past.',
      '--',
      'The elders speak, one after another, in the old words: the house, the codex, the blood, the line of König from König Brecher down to her. You count. Forty minutes of elders. Two minutes of her.',
      { prompt: 'The secretary looks at you. The Head of Estate may speak, if she wants to. Nobody expects her to.', choice: [
        { text: 'Stand up and speak.', hint: 'Honor up. Schulz, Linder up. Geriat down.',
          do: hm({ schulz: 4, linder: 3, geriat: -3 }, { m: { honor: 3, stress: 4 } }),
          then: [
            'You stand up. Every head in the chapel turns, because you’re taller than anybody in it, and because nobody thought you would.',
            'player: She was up at four. Every morning of my life she was up at four, and in the yard by half past, watching me run. She told me my left heel was lazy. Every morning. She was right every morning.',
            'player: She told me she was proud of me and to go again, in the same breath. I never knew which one to answer, so I always answered the second one. I… I should have answered the first one.',
            'You sit down. Walburga Schulz is crying openly in the second pew. Anselm Linder has his hand over his eyes.',
          ] },
        { text: 'Stay in your pew.', hint: 'Geriat, Beowulf up.',
          do: hm({ geriat: 3, beowulf: 2 }, { m: { stress: 2 } }),
          then: [
            'You stay where you are, with your hands flat on your knees. The codex doesn’t ask the Head to speak, and you don’t trust what would come out.',
            'Across the aisle, Hedwig Geriat gives you a small nod.',
          ] },
      ] },
      '--',
      'They bury her behind the chapel, under a flat stone with her name and the crest on it, and nothing else. The codex doesn’t hold with epitaphs.',
      'Afterwards your father comes and stands next to you at the grave, at arm’s length. He has to look up at you.',
      'leon: Zugzwang. I’m sorry. I’m so sorry. I could stay on at the Institute this month, if you want. I could help. The letters, the people, all of it.',
      'player: The committee sits for the succession in three weeks. You can’t help with that.',
      'leon: No. No, I know.',
      'player: You never sat in on anything. Not for Eureka. Not for me.',
      'leon: I know. I’m sorry.',
      { prompt: 'Your father.', choice: [
        { text: '“No.”', do: { bond: { leon: -2 }, m: { stress: 2 } },
          then: ['leon: Okay.', 'He goes back inside before anyone else does. He looks back once from the chapel door. You’re looking at the stone.'] },
        { text: '“Stay. Answer the letters.”', do: { bond: { leon: 6 }, m: { stress: -2 } },
          then: [
            'leon: Thank you. Thank you, Zugzwang.',
            'There are four hundred letters of condolence. He answers every one of them by hand, at the kitchen table in the staff wing, because he won’t sit at her desk. He signs them “L. Weber, for the Head of Estate.”',
          ] },
      ] },
      '--',
      'Your grandmother finds you in the corridor outside the study after supper. It’s the first thing she’s said to you since the plane.',
      'zwischenzug: Hold out your hand.',
      'She puts Mother’s ring in your palm: gold, with the crest cut into it, worn smooth on one side where Mother tapped it on things. Tables. The edge of the chessboard.',
      'You try it on. It won’t go past your knuckle. Mother had small hands.',
      'Your grandmother already has a chain in her other hand.',
      'zwischenzug: Wear it on this until it fits.',
      'player: And if it never fits?',
      'zwischenzug: Then it’s a chain. Goodnight, Head of Estate.',
    ],
  },
  {
    id: 'konig.mother.study', at: { calYear: 2003, turn: 15 }, priority: 100,
    when: DEAD,
    title: 'THE STUDY', sub: 'Your mother’s study · the night before the sitting',
    beats: [
      'The night before the sitting, you go into Mother’s study for the first time since you came home. It’s two in the morning. The whole Institute is asleep, and you’re in your socks, so your soles won’t ring in the corridor.',
      'Dark wood. Her pen on the blotter. The walnut chessboard on the side table, with a game half played, and the dent in the frame at h1, where she tapped her ring when somebody played something stupid.',
      'There’s a clock on the wall, and it’s ticking.',
      '~ Mother had the clock taken out of this study the week Eureka came home from the hospital, because the ticking hurt her. It hasn’t been on that wall since.',
      'Somebody has hung it back on the same nail. The secretary tells you in the morning that it was the elders, the day after she died.',
      '--',
      'The drawers aren’t locked. Mother never locked anything in this house.',
      'In the left-hand drawer there’s a folder with no label.',
      'Motions to suspend the section of the codex that released Eureka. You knew about the one at the hearing. There are two more you never heard about, from January 2002 and this March. All three lost, six votes to two.',
      'Under them is a carbon of a letter to the Director at Tracen, from the week Eureka got her seat.',
      '~ “Please send me Eureka’s results once a month. Times, places, and the tape if there is one. Please don’t tell her I asked. S.”',
      'Nineteen replies are clipped behind it, on Tracen paper, one a month. The last came in July. Every one has pencil on it in Mother’s hand: splits, and a note about the left hand.',
      'Her desk calendar is open at the week she died. On the first Thursday in August, in pencil: “Night book. Myself.”',
      '~ The guard keeps a night book at the gatehouse: every round, every night, the time and the place. Mother had the one from the week of the stairs put away, and told Heinrich nobody was to touch it.',
      'She never said a word about it at the table. Keep it until it’s worth something, she told you once.',
      'You tear the page out of the calendar and put it in the folder.',
      '--',
      'Under the blotter there’s one more page in her hand, folded once. It was never sent. It starts with your name.',
      (ctx) => [`~ “Zugzwang. I watched ${lastBig(ctx)} again tonight. Your left heel is still lazy at the 400. It will still be lazy when you are my age, and I will still be proud of you. Every time you call I tell you that one day the chair is yours. I know it irks you. It irked me, when my mother said it. I am tired of saying it. Come home in August. I want to tell the committee that you”`],
      'It stops there, halfway across the line.',
      'She never wrote it down for you before. You read it four times. Then you put it in your breast pocket, with the fax.',
      { prompt: 'The clock is still ticking.', choice: [
        { text: 'Take it down again.', hint: 'Geriat down.', do: hm({ geriat: -3 }, { flags: { studySeen: 'clock' }, m: { stress: -3 } }),
          then: [
            'You stand on her chair, lift the clock off its nail, carry it out into the corridor, and put it on the floor facing the wall.',
            'In the morning you tell the secretary it stays out.',
            'secretary: The elders will ask, Head of Estate.',
            'player: Then they can ask me.',
          ] },
        { text: 'Leave it.', hint: 'Geriat up.', do: hm({ geriat: 2 }, { flags: { studySeen: 'left' }, m: { stress: 2 } }),
          then: ['You leave it on the wall. Nobody in this room needs it quiet anymore. You sit at her desk and read the rest of her papers until the bells, and it ticks the whole time.'] },
      ] },
    ],
  },
  {
    // Not one of the Thursdays (houses_text.js has those): the one sitting that seats a new Head.
    id: 'konig.mother.succession', at: { calYear: 2003, turn: 15 }, priority: 90,
    when: DEAD,
    title: 'THE SUCCESSION', sub: 'The long room · Late August 2003',
    beats: [
      'The codex gives a new Head three weeks after the funeral to take the chair in person. The committee sits for it on a Saturday, in the long room. It’s the only sitting of the year that isn’t on a Thursday.',
      'Eight heads down the long table, in black. The secretary at his little desk. At the end of the table, the chair.',
      'Your grandmother is at the window with the register on her knees. She doesn’t look up when you come in.',
      'secretary: The committee of Königsstätten Bayern, sitting for the succession. The Head of Estate will take the chair.',
      'You sit down in it. Nobody says anything. Hedwig Geriat smiles at you.',
      '--',
      'secretary: The first item. While the Head of Estate is abroad, the house seal stays in Bavaria. Somebody has to hold it for her.',
      '~ The house seal goes on deeds, contracts, and anything for the bank. It can’t be faxed. Whoever holds it can’t use it without you, but they see everything before you do.',
      'heinrich: House Beowulf will hold it. The seal belongs with the guard.',
      'hedwig: Oh, I think it belongs in the archive, Heinrich. It was kept there for fifty years.',
      'anselm: My son is with her in Japan every day. Give it to House Linder, and she has one less person to wonder about.',
      'ottokar: Or it goes to Japan with her. Courier, eleven hours, door to door. I’ve worked it out. I only mention it.',
      { prompt: 'Who holds the seal?', choice: [
        { text: 'House Beowulf.', hint: 'Beowulf up. Linder, Schulz down.', do: hm({ beowulf: 8, linder: -4, schulz: -3 }),
          then: ['heinrich: Good.', 'He says it to the secretary, not to you.'] },
        { text: 'House Geriat.', hint: 'Geriat up. Beowulf, Linder down.', do: hm({ geriat: 8, beowulf: -3, linder: -3 }),
          then: ['hedwig: Thank you, dear. It’ll be perfectly safe. Nobody touches anything in the archive without asking me first.'] },
        { text: 'House Linder.', hint: 'Linder up. Beowulf, Geriat down.', do: hm({ linder: 8, beowulf: -4, geriat: -3 }),
          then: ['anselm: Thank you. I’ll keep it in the drawer with Moka’s letters.', 'Heinrich writes something down, and presses so hard the pencil breaks.'] },
        { text: 'Nobody. It goes to Japan.', hint: 'Honor up. Auzmuerzer, Geriat, Beowulf down.', do: hm({ auzmuerzer: -4, geriat: -4, beowulf: -2 }, { m: { honor: 3 } }),
          then: [
            'player: Nobody holds it. It comes to Japan. Ottokar, you’ve worked out the courier.',
            'ottokar: Eleven hours. Twelve on a Sunday. There and back, every single time. Goddesses.',
            'hedwig: The seal has never left Bavaria, dear. Not once since 1948.',
            'player: It has now.',
          ] },
      ] },
      '--',
      'secretary: The second item. House Geriat moves that the late Head of Estate’s papers go to the archive, sealed for thirty years, as the codex provides.',
      'hedwig: It’s always been done, dear. Your grandmother’s papers will go the same way, in time. It’s only proper.',
      'Your grandmother turns a page of the register. She doesn’t look up.',
      'Mother’s folder is in your bag under the table: the motions, the letters from Tracen, the page from her calendar.',
      { prompt: 'Mother’s papers.', choice: [
        { text: 'They stay in the study.', hint: 'Geriat, Beowulf down. Linder up.', do: hm({ geriat: -5, beowulf: -3, linder: 2 }),
          then: [
            'player: No. Her papers stay where she left them. I haven’t finished reading them.',
            'hedwig: Of course, dear. Take all the time you need.',
            'She’s still smiling. Heinrich isn’t.',
          ] },
        { text: 'Send them to the archive.', hint: 'Geriat, Beowulf up. Self-worth down.', do: hm({ geriat: 5, beowulf: 3 }, { m: { worth: -3 } }),
          then: [
            'At the end of the sitting the secretary takes the folder out of your bag and signs for it. Thirty years.',
            { if: { flag: 'stairsOath' }, then: ['You swore you’d find out who was on the stairs. Mother’s page about the night book goes into the archive with everything else.'] },
          ] },
        { text: 'Send them, but keep one page.', hint: 'Geriat, Beowulf up a little.', do: hm({ geriat: 3, beowulf: 2 }),
          then: ['You hand the secretary the folder at the end of the sitting, all of it but one page. Mother’s calendar page is folded inside the cover of your chess notebook, next to 23:52.'] },
      ] },
      '--',
      { if: { flag: 'luftOath', eq: 'renewed' },
        then: [
          'hedwig: One more small thing, for the minutes. The Head of Estate has renewed the oath of the released squire. By hand, on plain paper, under a door, I’m told.',
          'hedwig: I only want the minutes to show that the committee noticed.',
          'player: Then minute it. She swore to my mother. Now she’s sworn to me.',
          'secretary: Noted.',
        ],
        else: [
          'hedwig: And thank you for the squire’s oath, dear. On house paper, in your own hand. Your mother never could have managed it. She was very sentimental about that girl.',
          'You don’t answer her.',
        ] },
      'Afterwards the heads go out one at a time. Hedwig Geriat stops by your chair to pat your hand, the way she did the day they sent Eureka away.',
      'hedwig: You’re the last of the blood now, dear. Do think about an heir. Not this year. But do think about it.',
      '--',
      'You fly back to Tokyo on Sunday. Mother’s walnut chessboard is in your hand luggage, wrapped in one of your sweaters.',
      'ottokar: The hold is perfectly safe, Head of Estate. I have the figures.',
      'player: No.',
      { do: { m: { stress: 3 } }, silent: true },
    ],
  },
];

// ═════════════════════════ AFTER: LEON, THE POSTCARDS ═════════════════════════

const AFTER = [
  {
    id: 'konig.mother.leon.flights', trigger: 'turn', group: 'mother', priority: 30,
    when: { all: [DEAD, PROG, { calYear: 2003 }, { turn: { gte: 17, lte: 21 } }] },
    title: 'A CALL FROM MUNICH', sub: 'Dormitory B',
    beats: [
      'The dorm office sends a first-year up to 216. There’s a call for you downstairs, from Germany, and it isn’t the house.',
      'leon: Zugzwang. It’s me. It’s your father.',
      'player: I know your voice.',
      { if: { seen: 'konig.mother.call.leon' },
        then: ['leon: Yes. Sorry. I’m still not used to calling from the flat.'],
        else: ['leon: Yes. Sorry. I moved to Munich. A flat, two rooms. The house was too big, after.'] },
      'leon: I’ve been looking at flights. I could come out for a race, in the autumn. I wouldn’t get in the way. I’d sit in the stand.',
      'player: Why?',
      'leon: Because she always watched. Every race, on the satellite, in the long room. Now nobody from home is watching, and I thought somebody should be. That’s all. That’s all it is.',
      { prompt: 'Your father wants to come to Japan.', choice: [
        { text: '“No.”', do: { bond: { leon: 1 }, m: { stress: 1 } },
          then: [
            'leon: Okay. That’s fine. I’ll watch on the television.',
            'player: It’s on at eight in the morning there.',
            'leon: I’ll set an alarm.',
          ] },
        { text: '“One race. November.”', do: { bond: { leon: 6 }, m: { stress: -2 } },
          then: [
            'leon: November. Yes. Thank you.',
            'He comes for one race in November. He sits in the stand in a coat that’s too warm for Tokyo, and afterwards he waits by the rail and doesn’t try to hug you. Then he flies home.',
          ] },
        { text: '“You never came to watch Eureka.”', do: { bond: { leon: -3 }, m: { stress: 2 } },
          then: [
            'leon: No.',
            'leon: No, I didn’t.',
            'He doesn’t argue. He never argues. You’d feel better if he did.',
          ] },
      ] },
      { do: { add: { leonCalls: 1 } }, silent: true },
    ],
  },
  {
    // One turn only (Late December), so it outranks the rest of the group.
    id: 'konig.mother.leon.christmas', trigger: 'turn', group: 'mother', priority: 60,
    when: { all: [DEAD, PROG, { calYear: 2003 }, { turn: 23 }] },
    title: 'CHRISTMAS', sub: 'Dormitory B',
    beats: [
      'Your father calls on Christmas Eve. It’s seven in the morning in Munich, and he’s been up for a while.',
      'leon: Merry Christmas. Do they… do they do Christmas there?',
      'player: Cake, and fried chicken. Caviar bought a tree for the window. It’s thirty centimeters tall.',
      'leon: That’s nice. That’s nice.',
      'leon: Is Eureka there? For Christmas? Is she all right?',
      'player: She’s two doors down. You could call her yourself.',
      'leon: She wouldn’t want me to.',
      'player: You don’t know that. You never asked.',
      'He doesn’t say anything for a while. There’s a radio on in his kitchen, playing carols too quietly.',
      'leon: You’re right. I’m sorry. You’re right.',
      { prompt: 'Your father.', choice: [
        { text: 'Give him her room number.', do: { bond: { leon: 3 } },
          then: [
            'player: 214. Ask the dorm office.',
            'leon: 214. Thank you.',
            'You never find out if he calls. She doesn’t say, and you don’t ask.',
          ] },
        { text: '“Merry Christmas, Father.”', do: { bond: { leon: 1 } },
          then: ['You hang up first.'] },
      ] },
      { do: { add: { leonCalls: 1 } }, silent: true },
    ],
  },
  {
    id: 'konig.mother.leon.year', trigger: 'turn', group: 'mother', priority: 46,
    when: { all: [DEAD, PROG, PEACE, { calYear: 2004 }, { turn: { gte: 13, lte: 15 } }] },
    title: 'A YEAR', sub: 'Dormitory B · summer 2004',
    beats: [
      'Your father calls. It’s a year since Mother. He talks about the weather in Munich first.',
      'leon: I went out to the chapel this morning. Somebody had already been. There were white flowers on the stone. I think it was Walburga.',
      'leon: I wanted to ask you something. When you come home, they’ll crown you in the yard. I always stood at the back for things in the yard, by the kitchen door. Nobody minded.',
      'leon: Can I come to yours? I’d stand at the front this time. If that’s allowed. I don’t really know what’s allowed. Sorry.',
      { prompt: 'Your father wants to come to the crowning.', choice: [
        { text: '“Come.”', do: { bond: { leon: 6 }, m: { stress: -3 }, flags: { leonComing: true } },
          then: ['leon: I’ll be there. I’ll be there, Zugzwang.'] },
        { text: '“Why now?”', do: { bond: { leon: 4 }, flags: { leonComing: true } },
          then: [
            'leon: Because I didn’t go to anything. Not your sister’s hearing. Not the gate, when the car came for her. I sat at home for all of it. I don’t want to sit at home for yours too.',
            'player: It’s at half past four. In the morning. Nobody waits.',
            'leon: I’ll come the night before.',
          ] },
        { text: '“Stay in Munich.”', do: { bond: { leon: -2 }, m: { stress: 1 }, flags: { leonComing: false } },
          then: ['leon: Okay. Okay. Somebody can write and tell me about it.'] },
      ] },
      { do: { add: { leonCalls: 1 } }, silent: true },
    ],
  },
  {
    // After the Program he calls the study from Munich now and then (the evening call is "Call Japan").
    id: 'konig.mother.leon.sunday', trigger: 'turn', group: 'mother', priority: 6, once: false, cooldown: 12, chance: 0.3,
    when: { all: [POST, DEAD, PEACE, { flag: 'crowned' }, { seen: 'konig.post.home' }] },
    title: 'MUNICH', sub: 'A call to the study',
    beats: [
      'The secretary puts a call through to the study. It’s your father, from Munich, forty minutes away by car.',
      'leon: Zugzwang? It’s me. Is this a bad time?',
      'player: It’s always a bad time. Go on.',
      { random: [
        ['He asks about your splits. He’s never asked about your splits in his life. He’s been reading the racing pages, and he gets two of the words wrong, and you don’t correct him.'],
        [
          'leon: Would you come for lunch on Sunday? I can cook a bit now. I’ve been learning.',
          { prompt: 'Lunch on Sunday?', choice: [
            { text: 'Go.', hint: 'Stress down.', do: { bond: { leon: 4 }, m: { stress: -2 } },
              then: ['You go. He’s laid the table for two with Mother’s good plates, the ones from the cabinet in the study. He didn’t ask if he could take them. You don’t say anything about it.'] },
            { text: '“Not this Sunday.”', hint: 'No change.', do: { bond: { leon: 1 } },
              then: ['leon: Next Sunday, then. Or the one after. Whenever you like.'] },
          ] },
        ],
        [
          'leon: How’s the committee?',
          'player: Eight houses.',
          'leon: Your mother used to say that too. Like it explained everything.',
          'player: It does.',
        ],
      ] },
      { do: { add: { leonCalls: 1 } }, silent: true },
    ],
  },
  {
    // Postal chess with the headmistress, all through the Program, and on at home.
    id: 'konig.mother.postal', trigger: 'turn', group: 'mother', priority: 3, once: false, cooldown: 8, chance: 0.3, card: false,
    when: { all: [AWAY, { any: [PROG, { all: [POST, { flag: 'crowned' }] }] }] },
    title: 'BY POST', sub: 'A postcard from the headmistress',
    beats: (ctx) => {
      const n = moveNo(ctx);
      const black = ['Nd7', 'Rc8', 'Qb6', 'Re8', 'h6', 'Bf8', 'Kh7', 'a5', 'Nf6', 'Rfd8', 'Qc7', 'g6'];
      const home = ctx.game.state.time.phase === 'post';
      return [
        home
          ? 'Your grandmother’s postcard comes up with the morning post, stamped, from the other end of the same building. The east front of the Institute under snow, the same picture as always. One move on the back.'
          : 'Your grandmother’s postcard comes on Tuesday: the east front of the Institute under snow, the same picture as always. One move on the back.',
        `~ “${n}. ...${black[n % black.length]}. Z. K.”`,
        { random: [
          ['You answer it the same evening on your pocket set, and post your move before breakfast.'],
          ['It takes you two days to answer. She’s been setting something up for six moves, and you’ve only just seen it.'],
          ['You answer in five minutes. Then you look at the position for an hour and wish you’d waited.'],
        ] },
        { do: { stats: { intelligence: 2 } } },
      ];
    },
  },
  {
    id: 'konig.mother.note.g1', trigger: 'turn', group: 'mother', priority: 20, card: false,
    when: { all: [HEAD, { lastRace: { won: true, grade: 'G1', recent: 2 } }] },
    title: 'A CARD', sub: 'From Bavaria',
    beats: [
      'There’s a card from your grandmother in the house post. No move on this one.',
      { do: { mail: { from: 'zwischenzug', text: '“Your first G1 as Head of Estate. Heinrich telephoned me to say it should have been by more. It should always be by more. Z. K.”' } } },
    ],
  },

  // ── the knights' doubt ──
  {
    id: 'konig.mother.knights', trigger: 'turn', group: 'mother', priority: 40,
    when: { all: [HEAD, PEACE, AWAY, { notFlag: 'knights' }, { any: [
      { all: [PROG, { calYear: 2003 }, { turn: { gte: 19 } }] },
      { all: [PROG, { calYear: 2004 }] },
      { all: [POST, { flag: 'crowned' }] },
    ] }] },
    title: 'THE KNIGHTS', sub: 'A letter from House Beowulf',
    beats: [
      'A letter comes from House Beowulf, on Heinrich’s paper. It isn’t from Heinrich.',
      '~ The knights are the house’s best: grown racers who run for Königsstätten in Europe, every one of them sworn to the Head of Estate. House Beowulf keeps their list. Your grandmother is still on it.',
      'Eleven knights have signed it. The first name is Nachtkaiserin’s, the best of them.',
      { if: PROG,
        then: ['~ “The knights swear to the Head of Estate, and follow her onto the track. We have never been asked to follow a Head who is still a schoolgirl in Japan, and who has never once raced one of us. We ask her to show us why we should.”'],
        else: ['~ “The knights swear to the Head of Estate, and follow her onto the track. We have never been asked to follow a Head who was a schoolgirl last winter, and who has never once raced one of us. We ask her to show us why we should.”'] },
      'Hannah Schulz is the only knight who didn’t sign.',
      'Under the names, in Heinrich’s hand: “They wrote it. I only carried it. H. B.”',
      '~ A knight who won’t follow the Head still follows somebody, and Heinrich Beowulf would be glad to be asked.',
      { prompt: 'Eleven knights want an answer.', choice: [
        { text: 'Race them. All eleven, at the Galopprennbahn.', hint: 'Lose the day. Energy down. Speed check: Beowulf and Honor up, or down.',
          do: { flags: { knights: 'raced' }, lose: 'day', m: { energy: -15 } },
          then: [
            { if: PROG, then: ['You fly home on Friday night and land in Munich on Saturday morning. Linder flies with you, and doesn’t ask why.'] },
            'The Galopprennbahn is the house’s own track. Eleven knights at the gate in the house colors, you in the middle of them, and the whole house in the stand. Your grandmother is in the front row with a stopwatch.',
            '2,400 meters, the distance of the Krönungsrennen. You go from the front. You always go from the front.',
            { check: { stat: 'speed', dc: 820 },
              pass: [
                'Nachtkaiserin comes at you at the 400 and sits on your shoulder the whole length of the straight. You don’t give her an inch. You win it by a length and a half.',
                'Afterwards she walks across the track to you and goes down on one knee on the turf, and ten knights go down behind her.',
                'knight: Head of Estate.',
                { do: hm({ beowulf: 8 }, { m: { honor: 5, stress: -4 } }) },
              ],
              fail: [
                'Nachtkaiserin comes past you at the 200, and two more go with her. You finish fourth, on your own track, in front of the whole house.',
                'Nobody kneels. Nachtkaiserin shakes your hand, which is worse.',
                'knight: You can run, Head of Estate. That isn’t the same thing.',
                { do: hm({ beowulf: -6 }, { m: { honor: -4, worth: -3, pressure: 2 } }) },
              ] },
          ] },
        { text: 'Face them. Call them into the long room.', hint: 'Charisma check: Beowulf, Geriat and Honor up, or Beowulf and Honor down.',
          do: { flags: { knights: 'faced' } },
          then: [
            { if: PROG,
              then: ['You call them into the long room on Thursday, all eleven, and put yourself on the speakerphone at the end of the long table, from Linder’s office.'],
              else: ['You call them into the long room on Thursday, all eleven, and they stand down the long table in their coats.'] },
            'knight: Head of Estate. We’re listening.',
            { check: { stat: 'charisma', dc: 640 },
              pass: [
                'player: You swore to the Head of Estate. Not to my mother. Not to a name. To the chair, and the chair is mine now. If you won’t follow it, give your silks to the secretary today, and I’ll find eleven squires who will. If you want to race me as well, I’ll be at the Galopprennbahn whenever you like.',
                'Nobody gives up their silks. Nachtkaiserin is the first to put her fist to her heart, and the rest follow her.',
                { do: hm({ beowulf: 4, geriat: 3 }, { m: { honor: 3 } }) },
              ],
              fail: [
                'You start well. Somewhere in the second sentence you hear your voice go up, and then you’re explaining, and a Head of Estate doesn’t explain.',
                'knight: Thank you, Head of Estate. We’ll think about it.',
                'They file out one at a time. Heinrich holds the door for them.',
                { do: hm({ beowulf: -5 }, { m: { honor: -3, pressure: 4 } }) },
              ] },
          ] },
      ] },
    ],
  },

  // ── the treasury ──
  {
    id: 'konig.mother.treasury', trigger: 'turn', group: 'mother', priority: 38,
    when: { all: [HEAD, PEACE, AWAY, { calYear: 2004 }, { turn: { gte: 6 } }] },
    title: 'THE BILL', sub: 'A fax from Bavaria',
    beats: [
      'The tax office in Munich wants €150,000 for Mother’s estate.',
      '~ When a Head of Estate dies, the State of Bavaria taxes what she leaves, the same as anybody else’s mother. The house’s lawyers argued with the tax office for nine months. This week they lost.',
      'The secretary faxes it to you with a cover note. The treasury can pay it. If it does, there won’t be much left in it for the rest of the year.',
      'By the evening four more faxes have come in.',
      'ottokar: A collector in Zürich has asked about König Brecher’s cup four times since 1990. He would give a hundred and sixty for it. That covers the bill, with ten over. I only mention it.',
      'hedwig: The Brecher cup has stood in the trophy room since 1948, dear. I’m sure nobody would dream of it.',
      'heinrich: Cut House Asche. Books don’t win races.',
      'walburga: Whatever you do, don’t take it out of the kitchens.',
      '~ König Brecher founded the house in 1948. His cup was the first race it ever won.',
      { prompt: '€150,000, due in thirty days.', choice: [
        { text: 'Pay it from the treasury.', hint: 'Treasury −€150k. Auzmuerzer, Fritz down.', do: hm({ auzmuerzer: -3, fritz: -2 }, { m: { treasury: -150 } }),
          then: [
            'ottokar: Then the autumn flights go in economy. I’ll write to everybody myself.',
            'margarethe: And quietly, I hope.',
          ] },
        { text: `Pay it from your own winnings. (${fmtMoney(4500000)})`, req: { money: { gte: 4500000 } }, lockText: 'You can’t afford it.',
          hint: 'Money down. Schulz, Linder, Fritz up. Honor up.', do: hm({ schulz: 5, linder: 3, fritz: 3 }, { m: { money: -4500000, honor: 4 } }),
          then: [
            'You wire it from your prize account in Tokyo. The bank calls Linder’s office twice to make sure you mean it.',
            'Walburga Schulz faxes you one line on kitchen paper.',
            '~ “Your mother would have done that, and grumbled about it for a month. Thank you, girl.”',
          ] },
        { text: 'Sell König Brecher’s cup.', hint: 'Treasury +€10k. Geriat down hard. Beowulf down. Honor down.',
          do: hm({ geriat: -12, beowulf: -4, auzmuerzer: 3 }, { flags: { trophySold: true }, m: { treasury: 10, honor: -5 } }),
          then: [
            'The collector sends a van from Zürich. Ottokar signs for it, and the cup leaves the trophy room in a wooden crate.',
            'hedwig: I’ll pray for you, dear.',
            'A week later a postcard comes from your grandmother. There’s no move on it.',
            '~ “Brecher won that in the rain, in borrowed boots. Your mother polished it every Christmas. Z. K.”',
          ] },
        { text: 'Cut one house’s budget for a year.', hint: 'Pick a house. It drops hard.',
          then: [{ prompt: 'Whose budget?', choice: [
            { text: 'House Asche. The books can wait.', hint: 'Asche down hard. Beowulf up.', do: hm({ asche: -12, beowulf: 3 }),
              then: ['ilse: Noted. I’ll tell the doctors which of them to let go. I’ll start with the youngest. They’ll find work.'] },
            { text: 'House Beowulf. The guard can wait.', hint: 'Beowulf down hard. Schulz, Linder up.', do: hm({ beowulf: -12, schulz: 3, linder: 2 }),
              then: ['heinrich: You’ll want those men one day.', 'player: Then I’ll pay for them one day.'] },
            { text: 'House Auzmuerzer. Fewer flights.', hint: 'Auzmuerzer down hard. Fritz up.', do: hm({ auzmuerzer: -12, fritz: 2 }),
              then: ['ottokar: Then the Head of Estate flies in economy too. I want that minuted.', 'secretary: Minuted.'] },
          ] }] },
      ] },
    ],
  },
];

// ═════════════════════════ HOME ═════════════════════════

const attend = (id, yes, no) => ({ if: { meter: meterOf(id), gte: 50 }, then: [yes], else: [no] });

const HOME = [
  {
    // The first turn home (after the graduation, or after a recall).
    id: 'konig.mother.grave', trigger: 'turn', group: 'homecoming', priority: 95,
    when: { all: [POST, DEAD, { notFlag: 'graveVisited' }] },
    title: 'HOME', sub: 'Behind the chapel',
    beats: [
      { do: (ctx) => ({ flags: { graveVisited: ctx.game.state.absTurn } }), silent: true },
      (ctx) => {
        const s = ctx.game.state;
        const t = s.time.turn;
        const winter = t <= 3 || t >= 22;
        const summer = t >= 10 && t <= 16;
        return [
          s.flags.recalled ? 'The war brought you home early. Your first morning back, you’re up at four, the same as always.' : 'Your first morning home, you’re up at four, the same as always.',
          `You don’t go to the yard. You go round the back of the chapel before the bells, ${winter ? 'through snow nobody has walked on yet' : summer ? 'in the first light' : 'through the wet grass, in the dark'}.`,
          `She’s under a flat stone with her name and the crest on it, and nothing else. ${winter ? 'You brush the snow off it with your glove.' : 'There are white flowers on it. Somebody from the kitchens keeps them fresh.'}`,
        ];
      },
      (ctx) => {
        const s = ctx.game.state;
        const rs = s.career.races.filter((r) => r.phase === 'program');
        const wins = rs.filter((r) => r.place === 1).length;
        const g1 = rs.filter((r) => r.place === 1 && r.grade === 'G1').length;
        const lost = rs.length - wins;
        const won = (id) => rs.some((r) => r.raceId === id && r.place === 1);
        const out = ['player: Mother. I’m home.'];
        if (rs.length) {
          const g1Text = wins === 1 ? (g1 ? ', and it was a G1' : '') : g1 === 1 ? ', and one of those was a G1' : g1 > 1 ? `, and ${num(g1)} of those were G1s` : '';
          out.push(`player: ${rs.length === 1 ? 'One race' : `${Num(rs.length)} races`} since I left. I won ${num(wins)}${g1Text}.`);
          out.push(lost ? `player: I lost ${num(lost)}. I can tell you where I lost every one of them.` : 'player: I didn’t lose one.');
        }
        const jc = won('japan-cup');
        const arima = won('arima-kinen');
        out.push(jc && arima ? 'player: I won the Japan Cup. I won the Arima.'
          : jc ? 'player: I won the Japan Cup. I didn’t win the Arima.'
            : arima ? 'player: I won the Arima. I didn’t win the Japan Cup.'
              : 'player: I didn’t win the Japan Cup, or the Arima.');
        out.push(s.career.rank?.world === 1 ? 'player: I’m still World No.1.' : 'player: I’m not World No.1 anymore.');
        if (s.flags.warOn) out.push('player: There’s a war. I’ll tell you about it when it’s over.');
        return out;
      },
      'player: I was going to put the trophies on your desk and kneel. I ran out of time.',
      { prompt: 'The bells go in a few minutes.', choice: [
        { text: 'Kneel.', do: { m: { stress: -8, pressure: -6 } },
          then: ['You kneel on both knees on the stone, the way a squire kneels to the Head in the yard, and stay there until the bells.'] },
        { text: 'Stand.', do: { m: { stress: -5, pressure: -4 }, stats: { willpower: 4 } },
          then: ['You stand at the foot of the stone with your back straight, the way she liked it, until the bells.'] },
      ] },
      'Then the bells go, two of them, and on the other side of the chapel two hundred pairs of steel soles hit the stones at once.',
    ],
  },
  {
    // The turn after the grave: the yard at dawn. Houses at 50%+ come; the rest stay away.
    id: 'konig.mother.coronation', trigger: 'turn', group: 'homecoming', priority: 94,
    when: { all: [POST, DEAD, { flag: 'graveVisited' }, { notFlag: 'crowned' }] },
    title: 'THE CROWN', sub: 'The yard · dawn',
    beats: [
      { do: { flags: { crowned: true } }, silent: true },
      '~ The codex doesn’t crown a Head of Estate until she’s home. You’ve been Head since a fax at 03:12. This morning the whole house sees it.',
      { if: { flag: 'warOn' }, then: ['There’s a war on. The codex doesn’t say to wait, so nobody does.'] },
      'The bells go at half past four. Nobody runs. Two hundred squires line the rails in their steel-soled boots and stand completely still, the way they did the morning you left for Japan.',
      'Then the band starts the march, far too loud for half past four. You still love this part. Your face still does nothing.',
      '--',
      attend('beowulf', 'House Beowulf’s guard is drawn up in a square by the gate, with Heinrich at the front in his coat, buttoned to the neck.',
        'The square by the gate where House Beowulf’s guard should stand is empty. Heinrich sent a note at midnight. He has a cold.'),
      attend('fritz', 'Margarethe Fritz has brought one photographer, from the Munich paper she likes best, and shown him where to stand.',
        'House Fritz isn’t here. Margarethe’s statement is with the Munich papers already. It congratulates you.'),
      attend('linder', 'House Linder is here, all of it, with Anselm and Moka at the front.',
        'House Linder stayed home. Moka came anyway, on his own, and stands at the back with his folio.'),
      attend('muller', 'Konrad Müller is taking notes, the way he does at a race.',
        'House Müller sent its regrets. Konrad is giving a lecture in Munich.'),
      attend('asche', 'Ilse Asche stands with the school doctors in their gray coats.',
        'House Asche sent a card with the date, the time and its regrets.'),
      attend('schulz', 'Walburga Schulz’s staff have been up since three. There’s coffee for two hundred on trestle tables by the kitchen door, and Walburga is pouring it herself.',
        'House Schulz stayed in the kitchens. You can see them through the windows, working, with every light on.'),
      attend('auzmuerzer', 'Ottokar Auzmuerzer is exactly on time, and checks his watch to make sure.',
        'House Auzmuerzer isn’t here. Ottokar’s note says his car broke down at ten past four.'),
      attend('geriat', 'Hedwig Geriat sits in a chair somebody has carried out for her, with a blanket over her knees.',
        'Hedwig Geriat isn’t here. Nobody from House Geriat is.'),
      { if: { flag: 'leonComing' },
        then: ['Your father came from Munich the night before. He’s standing at the front, at the end of the committee’s row, where he said he would.'],
        else: [{ if: { all: [{ notSeen: 'konig.mother.leon.year' }, { bond: 'leon', gte: 8 }] }, then: ['Your father came from Munich. He’s at the end of the committee’s row, a little apart from it.'] }] },
      (ctx) => {
        const n = present(ctx.game).length;
        return [n === 8 ? 'All eight houses came.' : n === 0 ? 'Not one house came.' : `${Num(n)} of the eight houses came.`];
      },
      '--',
      { if: { meter: 'hGeriat', gte: 50 },
        then: ['Hedwig Geriat has the codex brought down from the archive, and gives it to your grandmother with her own hands.'],
        else: ['A clerk from the archive brings the codex down, gives it to your grandmother, and leaves.'] },
      'Your grandmother opens it at the ribbon and reads the oath of the Head of Estate in the old words, one line at a time, and you say every line back to her in front of the house.',
      'The last line is the house motto. “Die Krone wird nicht geerbt. Sie wird ertragen.” The crown isn’t inherited. It’s endured.',
      'There’s no crown, and there never has been, only Mother’s ring on its chain at your throat.',
      'zwischenzug: It still doesn’t fit.',
      'player: No.',
      'zwischenzug: It didn’t fit me either. I had it made smaller. Your mother had it made bigger again. Have it made bigger.',
      'player: No. It stays the size she wore it.',
      'zwischenzug: Then it stays on the chain.',
      'She closes the codex.',
      'zwischenzug: Head of Estate.',
      'Two hundred squires give you the house salute at once, fist to heart, and two hundred steel heels come together on the stones.',
      { if: LUFT_HERE,
        then: [{ if: { flag: 'luftEnd', eq: 'crown' },
          then: ['Your sister is at the rail with the squires, in her steel, with her earplugs in for the band. She salutes a second after everyone else. At Tracen she told you to your face that she’s coming for the crown at the Krönungsrennen, and she hasn’t changed her mind.'],
          else: ['Your sister is at the rail with the squires, in her steel, with her earplugs in for the band. She salutes with the rest of them. She’s the only one smiling.'] }],
        else: [{ if: { all: [{ bond: 'luft', gte: 50 }, { notFlag: 'luftShutOut' }] }, then: ['At breakfast a telegram comes from your sister.', '~ “Back straight. E.”'] }] },
      { if: { flag: 'zWithKonig' }, then: ['Zange is at the very end of the line of squires, with her hands behind her back and her chin up. She doesn’t move once.'] },
      { if: { flag: 'partner', eq: 'caviar' }, then: ['Caviar is by the kitchen door with Walburga, holding a coffee she hasn’t touched. She’s crying already, and saying sorry to the squires next to her for crying.'] },
      { if: { flag: 'partner', eq: 'venus' }, then: ['Venus came from Versailles on the night train. She’s by the gate in a blue coat, and when the squires salute, she claps. Nobody ever claps in the yard. Nobody tells her.'] },
      { if: { meter: 'hGeriat', gte: 50 }, then: [
        'Afterwards Hedwig Geriat pats your hand on her way back to the archive.',
        'hedwig: Lovely, dear. Now an heir. That’s all that’s left.',
      ] },
      { do: { m: { honor: 4, stress: -4 } } },
      (ctx) => {
        const out = absent(ctx.game);
        if (!out.length) return [];
        const names = listText(out.map((h) => h.short));
        const visit = Object.fromEntries(out.map((h) => [h.meter, 4]));
        const minute = Object.fromEntries(out.map((h) => [h.meter, -3]));
        minute.hGeriat = (minute.hGeriat ?? 0) + 2;
        return [{ prompt: `${listText(out.map((h) => h.name))} stayed away.`, choice: [
          { text: 'Go and see every house that stayed away. Today.', hint: 'Those houses up. Lose the day.', do: { lose: 'day', m: visit },
            then: ['You go round all of them before lunch, on foot, in your coat, one house at a time. Not one of them expected you at the door.'] },
          { text: 'Have it written into the minutes.', hint: minute.hGeriat < 0 ? 'Those houses down, Geriat only a little. Honor up.' : 'Those houses down. Geriat up. Honor up.', do: { m: { ...minute, honor: 3 } },
            then: [`secretary: Absent from the crowning of the Head of Estate: ${names}. Minuted.`] },
          { text: 'Let it go.', hint: 'No change.',
            then: ['You let it go.'] },
        ] }];
      },
      'Then it’s five o’clock, and the yard runs, and you run with it.',
    ],
  },
  {
    // House Geriat's third heir remark, some months into the reign.
    id: 'konig.mother.heir', trigger: 'turn', group: 'mother', priority: 8, chance: 0.35,
    when: { all: [POST, PEACE, { flag: 'crowned' }, { fn: (ctx) => ctx.game.state.absTurn >= (ctx.game.state.flags.graveVisited ?? 999) + 8 }] },
    title: 'A NOTE FROM HOUSE GERIAT', sub: 'The morning post',
    beats: [
      'Hedwig Geriat sends a note up with the morning post, in violet ink.',
      { if: { flag: 'partner' },
        then: ['~ “The register has a page for the next Head, dear, and it’s still empty. I’m told there’s someone. How nice for you. The codex is very clear about blood, of course. I only mention it. H. G.”'],
        else: ['~ “The register has a page for the next Head, dear, and it’s still empty. You are the last of the blood. I only mention it. H. G.”'] },
      { prompt: 'Hedwig’s note.', choice: [
        { text: 'Answer it.', hint: 'Geriat up a little.', do: hm({ geriat: 2 }),
          then: ['You write one line under hers and send it back down: “Noted. Z.”'] },
        { text: 'Put it in the drawer.', hint: 'No change.',
          then: ['It goes in the drawer.'] },
        { text: 'Burn it.', hint: 'Geriat down.', do: hm({ geriat: -3 }),
          then: ['You burn it in the study grate. Somebody tells Hedwig by lunch.'] },
      ] },
    ],
  },
];

// ═════════════════════════ DIARY ═════════════════════════

const DIARY = [
  { id: 'k.m.funeral', when: { all: [{ seen: 'konig.mother.funeral' }, { calYear: 2003 }, { turn: { lte: 16 } }] }, priority: 7, once: true, tone: 'dark',
    text: 'Funeral. Forty minutes of elders. Two minutes of her. I counted.' },
  { id: 'k.m.study', when: { all: [{ flag: 'studySeen' }, { calYear: 2003 }, { turn: { lte: 17 } }] }, priority: 6, once: true, tone: 'dark',
    text: (ctx) => (ctx.game.state.flags.studySeen === 'clock' ? 'Her study. Somebody hung the clock back up. Took it down.' : 'Her study. Somebody hung the clock back up. Left it.') },
  { id: 'k.m.chair', when: { all: [{ seen: 'konig.mother.succession' }, { calYear: 2003 }, { turn: { lte: 17 } }] }, priority: 7, once: true, tone: 'dark',
    text: 'Took the chair. Flew back on Sunday. The board came in my hand luggage.' },
  { id: 'k.m.leon', when: { all: [{ flag: 'leonCalls', gte: 2 }, PROG] }, priority: 3, once: true, tone: 'flat',
    text: 'Father called again. Neither of us said her name.' },
  { id: 'k.m.grave', when: { all: [POST, { flag: 'graveVisited' }] }, priority: 7, once: true, tone: 'flat',
    text: 'Went to see her before the bells. Told her the numbers.' },
  { id: 'k.m.crown', when: { flag: 'crowned' }, priority: 7, once: true, tone: 'flat',
    text: (ctx) => { const n = present(ctx.game).length; return `Crowned at 04:30. ${n === 8 ? 'All eight houses came.' : `${Num(n)} houses of eight came.`} The ring stays on the chain.`; } },
];

export default {
  events: [...CALLS_ALIVE, ...CALLS_AFTER, ...SIGNS, ...DEATH, ...AUGUST, ...AFTER, ...HOME],
  diary: DIARY,
};
