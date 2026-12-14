// Stress pressure: the reasons behind the bad stretches, and the weight of the top of the world list.
//
// Bad stretches (config.stress.stretch, engine flow.js stretchTick): every so often a run of 3–4
// turns where stress rises each turn and relief is blunted. The engine adds the stress; this module
// gives each stretch a cause.
//
//   Openers:  pool `stretch:start`, one plays on a stretch's first turn. Each sets flags.stretchWhy
//             to its cause so the diary can answer it. They add no stress (the engine already did),
//             only a mood, energy or self-worth nudge. Numb has its own two (priority 2, so they win
//             while she's numb); luft.stretch.sleep (priority -1) is the fallback when everything
//             else is on cooldown. Sound causes need hyperacusis; deaf ones need silence.
//   The top:  luft.top.* turn triggers after the Program, near the top of the world list (top ten;
//             top three for König's mail). Group 'top', spaced at least 6 turns apart by topAt.
//             These do add a little stress: that's the point of them.
//   Diary:    the cause on a stretch's first turn end (priority 44, so it sits under the depression
//             edges and above withdrawal), then general stretch entries (40).
//   Voice:    { stretch: true } lines, weighted up so they crowd out the usual ones while it lasts.
//
// Flags set here: stretchWhy ('ears' | 'stairs' | 'house' | 'dream' | 'konig' | 'rent' | 'father' |
// 'drills' | 'cold' | 'grey' | 'khan' | 'review' | 'loss' | 'lips' | 'numb' | 'speed' | 'sleep'),
// topAt (turn stamp), sponsor (signed with the sports-drink company), houseName ('signed' | 'refused'
// in Bavaria; 'corrected' | 'ignored' from Japan), scrums (count of press scrums).
// Reads: khanDeclined, khanMovedBack, khanLeft, khanFollowed (where Khan sleeps), motherDead, adapted,
// glassEars (money.js).

import { evalCond } from '../../../../engine/conditions.js';

const LOUD = { trait: 'hyperacusis' };
const DEAF = { trait: 'silence' };
const HEARS = { notTrait: 'silence' };
const GREY = { trait: 'depressed' };
const NUMB = { trait: 'numb' };
const FEELS = { notTrait: 'numb' };
const PROGRAM = { phase: 'program' };
const POST = { phase: 'post' };
// Where she lives: Dormitory B (the Program, or an alumna who hailed Tracen), the Institute in
// Bavaria, or a room of her own in Fuchu (over the laundromat if she hailed no one, over Mrs.
// Kanda's noodle shop if she was expelled).
const DORM = { any: [PROGRAM, { hail: 'tracen' }] };
const HOUSE = { all: [POST, { hail: 'house' }] };
const JAPAN = { not: HOUSE };
const FLAT = { all: [POST, { not: { hail: ['house', 'tracen'] } }] };
const FREE = { all: [POST, { hail: 'free' }] };
const SOLO = { all: [POST, { status: 'solo' }] };
// Khan sleeps where Lüft sleeps: Room 214 (unless she moved out after "Then go."), or wherever
// Lüft went after the hailing if she followed. Not after she left (khan.js).
const NOT_LEFT = { notFlag: 'khanLeft' };
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
const KHAN_HOME = { all: [{ met: 'khan' }, NOT_LEFT, { any: [
  { all: [DORM, SHARED] },
  { all: [POST, { flag: 'khanFollowed', in: ['free', 'house'] }, { here: 'khan' }] },
] }] };
// Lüft is in Bavaria and Khan isn't (khan.js APART).
const APART = { all: [HOUSE, { not: { here: 'khan' } }] };

const where = (s) => (s.time.phase === 'post' && s.career.hail === 'house' ? 'house'
  : (s.time.phase === 'program' || s.career.hail === 'tracen') ? 'dorm'
    : s.career.hail === 'free' ? 'free' : 'solo');
// Same test as KHAN_HOME, for text functions (ctx has the game).
const khanHome = (ctx) => evalCond(KHAN_HOME, ctx);

const ORD = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const ord = (n) => ORD[n] || `${n}th`;
const WORD = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five'];
const worldRank = (ctx) => ctx.game.state.career.rank?.world ?? 99;

const since = (flag, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags[flag] ?? -999) >= n });
const STAMP = { do: { fn: (ctx) => { ctx.game.state.flags.topAt = ctx.game.state.absTurn; } }, silent: true };
const TOP_NOW = { fn: (ctx) => ctx.game.state.flags.topAt === ctx.game.state.absTurn };

// The race she's entered for next, if any.
function nextEntry(ctx) {
  const s = ctx.game.state;
  const now = s.time.year * 24 + s.time.turn;
  return (s.career.entries || []).filter((e) => e.year * 24 + e.turn >= now)
    .sort((a, b) => (a.year * 24 + a.turn) - (b.year * 24 + b.turn))[0] || null;
}
function konigRace(ctx) {
  return (ctx.game.state.lastCastResults || []).find((r) => r.id === 'konig') || null;
}
// The Program year she's in has nothing in it that could pass the review yet: no graded win and
// no G1 top three this career year.
const REVIEW_SHORT = { fn: (ctx) => {
  const s = ctx.game.state;
  if (s.time.phase !== 'program') return false;
  return !(s.career.races || []).some((r) => r.cy === s.time.careerYear
    && ((r.place === 1 && ['G1', 'G2', 'G3'].includes(r.grade)) || (r.grade === 'G1' && r.place <= 3)));
} };

// ═════════════════════════ STRETCH OPENERS (pool stretch:start) ═════════════════════════

const why = (key) => ({ do: { flags: { stretchWhy: key } }, silent: true });
const opener = (o) => ({ pool: 'stretch:start', card: false, once: false, cooldown: 40, sub: 'A bad stretch', ...o });

const OPENERS = [
  opener({
    id: 'luft.stretch.ears', title: 'RINGING', weight: 12,
    when: { all: [LOUD, FEELS] },
    beats: [
      why('ears'),
      'You wake at four with a whine in your left ear, thin and high, like a mosquito that never lands.',
      { if: { flag: 'adapted' }, then: ['The door in your head, the one it took a year to build, won’t shut. You lean on it all morning.'] },
      'By seven everything has edges again. Somebody in the next room is peeling an orange, and you can hear every strip of peel come away.',
      '!! Next door, they split the orange in half.',
      'You put the plugs in. They don’t help, and you leave them in anyway.',
      { do: { mood: -1 } },
    ],
  }),
  opener({
    id: 'luft.stretch.stairs', title: '23:52', weight: 14, cooldown: 30,
    when: { all: [{ month: [1, 2] }, FEELS] },
    beats: [
      why('stairs'),
      'You know the date before you open your eyes.',
      { if: HOUSE, then: [
        'Your room is at the top of the east staircase. You wait at the door until the corridor is empty, and then you go down holding the rail. You never hold the rail.',
      ], else: [
        'Nobody here knows what today is, and you don’t tell them.',
      ] },
      'All day you keep checking the time.',
      'At 23:52 you’re sitting on the edge of the bed with your boots in your hand. You don’t remember picking them up.',
    ],
  }),
  opener({
    id: 'luft.stretch.house', title: 'HOUSE PAPER', once: true,
    when: FEELS,
    beats: [
      why('house'),
      { if: HOUSE, then: [
        'Someone has slid a typed sheet under your door, on house paper: the room list for the season.',
        '~ “East stair, top floor. LÜFT, E. (readmitted).”',
        'Everyone else on the list just has a name.',
      ], else: [
        'An envelope on house paper, cream and stiff as card, with the crest in sapphire on the flap.',
        { if: { flag: 'motherDead' }, then: ['For a second you let yourself think the address is in your sister’s hand.'], else: ['For a second you let yourself think the address is in your stepmother’s hand.'] },
        'It’s from the records office. The register is being brought up to date, and they need your signature on the release, for the file. They’ve put in a pen.',
        'You sign. Your hand puts the two dots over the Ü exactly level, the way the Institute taught it.',
      ] },
      { do: { m: { worth: -1 } } },
    ],
  }),
  opener({
    id: 'luft.stretch.dream', title: 'RACE DAY',
    when: FEELS,
    beats: [
      why('dream'),
      { if: DEAF, then: [
        'You dream you can hear.',
        'Nothing happens in it. It rains, and somebody in another room is laughing at something, and you can hear both.',
        'You wake up and lie very still, the way you would to keep a tune in your head.',
        'It goes anyway.',
      ], else: [
        'You dream it’s race day and you’re late.',
        (ctx) => { const e = nextEntry(ctx); return e ? [`It’s the ${e.name}. You know that the way you know things in dreams.`] : []; },
        'The field is already loaded. Your stall is the only empty one, and the handler is holding it open, and your legs won’t go faster than a walk.',
        { if: LOUD, then: ['!! The bell rings and the gates crash open.'] },
        'They go without you. You wake up with your feet pushing at the end of the bed.',
        'It’s four in the morning. You don’t try to get back to sleep.',
      ] },
      { do: { mood: -1, m: { energy: -3 } } },
    ],
  }),
  opener({
    id: 'luft.stretch.konig', title: 'THE BACK PAGE',
    when: { all: [{ met: 'konig' }, FEELS] },
    beats: [
      why('konig'),
      { if: HOUSE, then: ['The Sport-Welt is on the breakfast table, folded open at the racing. Your sister is at the other end of the same table, eating porridge. She doesn’t look up.'],
        else: [{ if: PROGRAM, then: ['Somebody has left the racing paper on the cafeteria table, open at the back page.'],
          else: ['The Saturday racing paper gives the foreign results one column on page eleven, and one photograph.'] }] },
      (ctx) => {
        const r = konigRace(ctx);
        if (r && r.place === 1) return [`König won the ${r.race} from the front, the way she always does, and nobody else made the photo.`];
        if (r) return [`König was ${ord(r.place)} in the ${r.race}. They’ve given her the photo anyway.`];
        return ['The photograph is König on the gallops, looking at the camera as if it asked her something stupid.'];
      },
      'You fold the page so she’s on the inside. Then you open it again and look at her left hand.',
    ],
  }),
  opener({
    id: 'luft.stretch.rent', title: 'THE FIRST', weight: 14,
    when: { all: [FLAT, { half: 'early' }, { any: [{ money: { lt: 500000 } }, { meter: 'debt', gte: 1 }] }, FEELS] },
    beats: [
      why('rent'),
      { if: SOLO, then: ['Rent day. Seventy thousand yen to Mrs. Kanda, who counts it at the till between two orders of ramen and says nothing, which means it’s all there.'],
        else: [{ if: { all: [{ flag: 'khanFollowed', eq: 'free' }, NOT_LEFT] }, then: [
          'Rent day. Forty-five thousand from you and forty-five from Khan, who pays her half in an envelope with a prayer written across the front.',
          'The laundromat owner counts it on top of the change machine while the dryers go round.',
        ], else: ['Rent day. Ninety thousand yen in an envelope, down to the laundromat owner, who counts it on top of the change machine while the dryers go round.'] }] },
      'That leaves {money}.',
      { if: { meter: 'debt', gte: 1 }, then: ['The debt went up again this morning. It’s {debt} now.'] },
      'You do the sums on the back of a receipt, and then again, slower, as if that might change them.',
    ],
  }),
  opener({
    id: 'luft.stretch.father', title: 'IBARAKI', once: true,
    when: { all: [JAPAN, FEELS] },
    beats: [
      why('father'),
      { if: HEARS, then: [
        'The phone rings. It’s your grandmother, who says calls are a waste of money and never makes them.',
        'grandmother: Your father telephoned.',
        'grandmother: He asked how you were. I told him you were eating. Are you?',
        'player: Did he leave a number?',
        'grandmother: He said you have it.',
        'You do. It’s been on a slip of paper in the back of your diary since Bavaria.',
      ], else: [
        'A fax comes for you in your grandmother’s careful katakana, the kind you’d write for a foreigner.',
        '~ “Your father telephoned. He asked how you are. I told him you were eating. Are you?”',
        '~ “He says you have his number.”',
        'You do. It’s been on a slip of paper in the back of your diary since Bavaria.',
      ] },
      { do: { mood: -1 } },
    ],
  }),
  opener({
    id: 'luft.stretch.drills', title: 'RENOVATIONS',
    when: { all: [LOUD, FEELS] },
    beats: [
      why('drills'),
      { if: DORM, then: [
        'A notice in the Dormitory B lobby: new pipes, one floor at a time, 08:00 to 17:00, about three weeks. Thank you for your patience.',
        'Your floor is first.',
        '!! A drill starts in the wall behind your bed.',
        { if: KHAN_HOME, then: ['Khan sings over it, to help. It doesn’t help.'] },
        'By Thursday you’re sleeping in the afternoons in the empty stand, with your hood up and your back to the wind.',
      ] },
      { if: HOUSE, then: [
        'The house is re-leading the chapel roof. Hammers from first light, and a workman on the scaffold outside your window with a radio.',
        '!! The workman turns his radio up over the hammers.',
        'The foreman says three weeks. The elders say it has needed doing since 1911.',
      ] },
      { if: FLAT, then: [
        'The city is digging up the road outside. A jackhammer from eight, and a generator all night to keep the lights on over the hole.',
        '!! The generator coughs back to life at three in the morning.',
        'The sign on the barrier says three weeks, under a cartoon of a workman bowing.',
      ] },
    ],
  }),
  opener({
    id: 'luft.stretch.cold', title: 'A COLD',
    when: FEELS,
    beats: [
      why('cold'),
      'It starts as a scratch at the back of your throat, and then it moves in.',
      { if: LOUD, then: ['Your ears block up. Everything sounds like it’s underwater except your own chewing, which is enormous.'] },
      { if: KHAN_HOME, then: [
        'khan: You sound like a goat down a well, my damp, pitiable little creature. Salt tea. Drink all of it, the goddesses insist.',
        'It’s disgusting. She stands over you until you’ve finished it.',
      ], else: ['You buy lemons on the way home and forget what they were for.'] },
      'A week later you still can’t taste anything. You sleep ten hours and wake up tired.',
      { do: { mood: -1, m: { energy: -5 } } },
    ],
  }),
  opener({
    id: 'luft.stretch.grey', title: 'NO REASON', weight: 16, cooldown: 30,
    when: GREY,
    beats: [
      why('grey'),
      'Nothing happened.',
      '~ I went back through the whole week like a coat pocket and there’s nothing in it, no letter, no bad race, nobody said a word to me, it just came back..!',
      'It sat down on the end of the bed some time in the night. It’s there when you wake up.',
      'voice: Missed me?',
      { do: { mood: -1 } },
    ],
  }),
  opener({
    id: 'luft.stretch.khan', title: 'EIGHT HOURS', weight: 12,
    when: { all: [APART, SHARED, { met: 'khan' }, { bond: 'khan', gte: 40 }, FEELS] },
    beats: [
      why('khan'),
      'You keep working out what time it is in Tokyo. Eight hours ahead, seven in summer. You do the sum forty times a day.',
      'Nobody here prays at you. In Room 214 you used to lie awake wishing for exactly that.',
      { if: LOUD, then: ['At five, long after the bells, you catch yourself waiting for the drum.'], else: ['At five you catch yourself with a palm flat on the floorboards, waiting to feel the drum come up through them.'] },
      'It doesn’t come.',
      { do: { mood: -1 } },
    ],
  }),
  opener({
    id: 'luft.stretch.review', title: 'RED MARKER', weight: 14, cooldown: 24,
    when: { all: [PROGRAM, { month: { gte: 8 } }, REVIEW_SHORT, FEELS] },
    beats: [
      why('review'),
      'Hisame has written the date of the year-end review at the top of her whiteboard and boxed it twice in red.',
      'Under it is a column for this year’s results. Nothing in it is enough yet.',
      'trainer: You know what goes in that column.',
      'player: I know.',
      'trainer: Then I won’t say it.',
      'She doesn’t, all week. She doesn’t rub the box out either.',
    ],
  }),
  opener({
    id: 'luft.stretch.loss', title: 'REPLAY', weight: 12,
    when: { all: [{ lastRace: { won: false, recent: 2 } }, FEELS] },
    beats: [
      why('loss'),
      'You keep running the {race} in your head.',
      'In bed you find the stride where it went, three hundred metres out, and you go back and fix it, and then you go back to the gate and run the whole thing again, and you still come {place}.',
      'By the end of the week you’ve run it about two hundred times.',
    ],
  }),
  opener({
    id: 'luft.stretch.lips', title: 'MOUTHS', weight: 14,
    when: { all: [DEAF, FEELS] },
    beats: [
      why('lips'),
      'You watch mouths all day. By lunch the backs of your eyes ache with it.',
      'People talk to you slowly now, facing you, with their whole faces, the way you’d talk to a tourist.',
      'In the afternoon somebody calls your name three times from behind you. You find out at dinner, from somebody else.',
      'You go to bed at eight so nobody can say anything else.',
    ],
  }),
  // Numb: she doesn't get anxious. The stretch shows up in other people's faces, and in what she does.
  opener({
    id: 'luft.stretch.numb.stairs', title: 'NOTHING MUCH', priority: 2, cooldown: 30,
    when: NUMB,
    beats: [
      why('numb'),
      'Something’s wrong this week. You can tell from other people’s faces.',
      'You sleep four hours and run twenty kilometres before breakfast, and your legs don’t mention it.',
      { if: KHAN_HOME, then: ['Khan writes ARE YOU OK in your notebook in capitals and pushes it across. You write FINE under it and underline it twice, because she looks like she needs it underlined.'] },
      'On the way out you take the stairs four at a time. Somebody at the bottom has her hand over her mouth.',
      { do: { m: { energy: -4 } } },
    ],
  }),
  opener({
    id: 'luft.stretch.numb.speed', title: 'FASTER', priority: 2, cooldown: 30,
    when: NUMB,
    beats: [
      why('speed'),
      'Everything is too slow this week. You stand at the crossing and the light takes about a year.',
      'You take the morning gallop flat out from the first furlong and hold it there until your legs go out from under you on the bend.',
      'Lying on the turf, you laugh. You can feel it in your ribs.',
      'Someone is running towards you across the infield with her mouth wide open.',
      { do: { m: { energy: -6 } } },
    ],
  }),
  // The fallback: plays only when every other opener is on cooldown or doesn't fit.
  opener({
    id: 'luft.stretch.sleep', title: 'THREE A.M.', priority: -1, cooldown: 0,
    beats: [
      why('sleep'),
      'You stop sleeping.',
      'It goes an hour at a time, the way it did after the stairs, and by the end of the week you’re awake at three every morning, looking at the ceiling.',
      { if: NUMB, then: ['You don’t mind. You do sit-ups until it gets light.'],
        else: [{ if: LOUD, then: ['At three in the morning you can hear a tap dripping two floors down.'], else: ['There’s nothing to listen to. You watch the curtain move instead.'] }] },
      { do: { m: { energy: -4 } } },
    ],
  }),
];

// ═════════════════════════ THE TOP (after the Program) ═════════════════════════
// Top ten in the world: the press, a TV crew, a sponsor, the house, the list on the wall.
// Top three: König's mail. One of these at most every 6 turns.

const TOP = (lte) => ({ all: [POST, { rank: 'world', lte }, since('topAt', 6)] });
const top = (o) => ({ trigger: 'turn', group: 'top', chance: 0.15, priority: 28, ...o });

const THE_TOP = [
  top({
    id: 'luft.top.scrum', once: false, cooldown: 24,
    when: TOP(10),
    title: 'THE SCRUM', sub: 'After morning work',
    beats: [
      STAMP,
      { if: { flag: 'scrums', gte: 1 }, then: [{ random: [
        ['They’re at the rail again, more of them than last time. One of them has brought a stepladder.'],
        ['The man from the racing paper who only wanted coffee is still there, at the back now, behind a wall of zoom lenses.'],
      ] }], else: ['There are eleven of them at the rail this morning. A year ago there was one man from the racing paper, and mostly he wanted coffee.'] },
      { do: { add: { scrums: 1 } }, silent: true },
      { if: HOUSE, then: ['The porter keeps them outside the fence, so they shout through it.'] },
      { if: LOUD, then: ['!! They all shout your name at once.'] },
      { if: DEAF, then: ['All those mouths make your name at once. It looks like feeding time.'] },
      { if: { flag: 'glassEars' }, then: ['reporter: Glass Ears! Over here, Glass Ears!'] },
      { random: [
        ['reporter: What do you think about in the gate?'],
        ['reporter: They say you don’t sleep before a big race. True?'],
        ['reporter: Who do you want to beat most?'],
      ] },
      'reporter: Is König afraid of you?',
      { prompt: 'They’re waiting.', choice: [
        { text: 'Answer one. Just the one.', do: { stats: { charisma: 3 }, m: { standing: 2, stress: 2 } },
          then: ['You answer the quietest of them. The rest write it down too.'] },
        { text: '“She’s the tallest person I know. She’s afraid of doorframes.”', req: { meter: 'worth', gte: 45 }, lockText: 'You’d say it wrong, and they’d print it.',
          do: { stats: { charisma: 5 }, m: { standing: 4, stress: 1 } },
          then: ['They laugh. Sunday’s paper runs it under a photo of your sister ducking through the door of the weighing room.'] },
        { text: 'Say “yes” to everything.', req: NUMB, hide: true, do: { m: { standing: -2 } },
          then: ['“Yes,” you say, to all of it. It takes them four questions to notice.'] },
        { text: 'Walk through them.', do: { m: { standing: -1, stress: 2 } },
          then: ['They part for you the way squires used to part for your sister. Sunday’s paper runs a photo of the back of your head.'] },
      ] },
    ],
  }),
  top({
    id: 'luft.top.tv',
    when: TOP(10),
    title: 'TAKE FOUR', sub: 'Six in the morning',
    beats: [
      STAMP,
      { if: HOUSE, then: ['A German TV van is parked on the road outside the Institute. The porter won’t open the gate for them, so they film you through the bars.'] },
      { if: DORM, then: ['A TV van is parked across the Tracen gate at six in the morning, with a dish on the roof and a presenter in a pink coat holding her microphone like a torch.'] },
      { if: FREE, then: ['A TV van is parked outside the laundromat at six in the morning, with a dish on the roof and a presenter in a pink coat holding her microphone like a torch.'] },
      { if: SOLO, then: ['A TV van is parked outside Mrs. Kanda’s at six in the morning. She’s out on the step in her apron, telling the crew which side of the street to stand on.'] },
      'They want you to run past the camera. Naturally, they say, the way you do every morning.',
      'You run past. They want it again from the left. Then again, slower, so the camera can keep up.',
      { if: LOUD, then: ['!! The clapperboard cracks at the start of every take.'] },
      { if: { all: [KHAN_HOME, DORM] }, then: ['Khan wanders through the back of take three in her prayer shawl, waving at the camera with both arms.'] },
      'reporter: Could you smile on this one? Just at the end?',
      { prompt: 'Take four.', choice: [
        { text: 'Smile at the end.', req: { meter: 'worth', gte: 35 }, lockText: 'Smile like what? Like a person?',
          do: { stats: { charisma: 4 }, m: { standing: 3, stress: 2 } },
          then: ['It goes out that night, eleven seconds at the end of the sport. You look almost happy. You watch it twice to make sure.'] },
        { text: 'Run straight through the shot.', do: { m: { standing: 1, stress: 2 } },
          then: ['That’s the take they use. They put dramatic music under it.'] },
        { text: 'Go back inside.', do: { m: { standing: -2, stress: 1 } },
          then: ['They film the door shutting behind you, and that’s what goes out that night, under a voice-over about pressure.'] },
      ] },
    ],
  }),
  top({
    id: 'luft.top.sponsor',
    when: { all: [TOP(10), JAPAN] },
    title: 'THE BLUE CAN', sub: 'A hotel lobby in Shinjuku',
    beats: [
      STAMP,
      'A man from a sports-drink company buys you lunch in a hotel lobby in Shinjuku. He has a folder with your name on the front, spelled right, umlaut and all.',
      'stranger: One year. Three posters, one commercial, and the can on your shoulder at every race.',
      'stranger: And a smile, of course. Our customers like a smile.',
      { if: LOUD, then: ['There’s a fountain in the middle of the lobby. You can hear every drop land.'] },
      { if: DEAF, then: ['He writes the figures on a napkin for you, very neatly, and turns it round.'] },
      'The number on the last page has more zeroes than your stipend ever had.',
      { prompt: 'He slides a pen across.', choice: [
        { text: 'Sign.', do: { m: { money: 800000, stress: 3 }, flags: { sponsor: true } },
          then: ['He shakes your hand with both of his. You’ve never drunk the stuff. You suppose you will now, on camera.'] },
        { text: 'Sign, and tell him you don’t smile.', req: { meter: 'worth', gte: 45 }, lockText: 'Say that and he’ll take the folder back.',
          do: { m: { money: 600000, stress: 2 }, flags: { sponsor: true } },
          then: ['stranger: ...We can work with serious. Serious sells too.', 'He writes something in the margin. It knocks a zero off the bonus.'] },
        { text: 'Leave the folder on the table.', do: { m: { stress: 1 } },
          then: ['His office faxes twice more that month. The second fax asks if you know anyone else.'] },
      ] },
    ],
  }),
  top({
    id: 'luft.top.name',
    when: TOP(10),
    title: 'THE NAME', sub: 'Königsstätten',
    beats: [
      STAMP,
      { if: HOUSE, then: [
        'The elders send for you. A long table, the headmistress at one end and your sister at the other, and the house register open between them.',
        'zwischenzug: Every racer of this house runs under its name. The world list prints yours with nothing in front of it.',
        'zwischenzug: Sign, and the board will say Königsstätten before it says Lüft.',
        { prompt: 'The pen is already uncapped.', choice: [
          { text: 'Sign.', do: { m: { honor: 4, stress: 3 }, flags: { houseName: 'signed' } },
            then: ['The next list has it: KÖNIGSSTÄTTEN · EUREKA LÜFT, the longest name on the board. You check it every morning to make sure it’s still there.'] },
          { text: 'Keep your own name.', do: { m: { honor: -2, stress: 2 }, flags: { houseName: 'refused' } },
            then: ['zwischenzug: Noted.', 'At the far end of the table your sister moves one pawn on the pocket set by her elbow.'] },
        ] },
      ], else: [
        'House paper, cream and sapphire, signed by an elder you half remember from the far end of a long table.',
        '~ “The international press refers to you as Eureka Lüft of Königsstätten. The house has not authorised this, and asks that you correct it wherever it appears.”',
        '~ “The house notes your recent results with interest.”',
        { prompt: 'Your next interview is on Thursday.', choice: [
          { text: 'Correct them.', do: { m: { honor: 2, stress: 3 }, flags: { houseName: 'corrected' } },
            then: ['player: Eureka Lüft. Just that.', 'Four papers run it the next morning as a story about the house.'] },
          { text: 'Let them print whatever they like.', do: { m: { honor: -2, stress: 1 }, flags: { houseName: 'ignored' } },
            then: ['They keep printing it. The house doesn’t write again, and for weeks you wait for it to.'] },
        ] },
      ] },
    ],
  }),
  top({
    id: 'luft.top.mail', chance: 0.2, priority: 29,
    when: { all: [TOP(3), { met: 'konig' }] },
    title: 'ONE WORD', sub: 'A message',
    beats: [
      STAMP,
      { if: HOUSE, then: ['Your phone buzzes once at eleven at night. She’s two floors up.'],
        else: ['Your keitai buzzes once at eleven at night. In Bavaria it’s the middle of the afternoon.'] },
      (ctx) => [`~ König: “${WORD[worldRank(ctx)] || 'Close'}.”`],
      'It takes you a second to see that it’s your place on the world list. So she’s been counting too.',
      { prompt: 'The cursor blinks.', choice: [
        { text: '“One.”', do: { rivalry: { konig: 4 }, m: { stress: 3 } },
          then: ['You send it before you can think better of it. She doesn’t answer.'] },
        { text: '“I know.”', do: { bond: { konig: 2 }, m: { stress: 2 } },
          then: ['Less than a minute later: “Good.”'] },
        { text: 'Don’t answer.', do: { m: { stress: 3 } },
          then: ['You leave it open on the screen until the battery dies.'] },
      ] },
    ],
  }),
  top({
    id: 'luft.top.board',
    when: TOP(10),
    title: 'TOP TWENTY', sub: 'The world list',
    beats: [
      STAMP,
      (ctx) => {
        const s = ctx.game.state;
        const n = worldRank(ctx);
        const at = n <= 3 ? [`You’re ${ord(n)}.`, 'Someone has drawn a box round the top three. Your name is in it, with your sister’s.'] : [`You’re ${ord(n)}.`];
        return {
          house: [
            'There’s a chalkboard by the refectory door for the house racers’ entries. Somebody has put up a second one beside it: the world list, top twenty, in a squire’s round hand.',
            ...at,
            'The squires read it on the way in to breakfast, and all through breakfast they keep looking down the table at you.',
          ],
          dorm: [
            'Somebody has started keeping the world list on the whiteboard by the cafeteria tray return, top twenty, in marker.',
            ...at,
            'Every lunchtime the first-years stop to read it. Then they look at you, and then at what’s on your tray.',
            'You start eating standing up, by the window.',
          ],
          free: [
            'The laundromat owner has taped the world list to the change machine, top twenty, with your name circled in red.',
            ...at,
            'People read it while their sheets dry. Then they watch you come down the stairs with your kit bag.',
          ],
          solo: [
            'Mrs. Kanda has taped the world list to the till, next to the health certificate, with your name circled in red.',
            ...at,
            'Customers ask her about you. She tells them you’re upstairs. You start using the back stairs.',
          ],
        }[where(s)];
      },
      { do: { m: { stress: 3, standing: 2 } } },
    ],
  }),
];

// ═════════════════════════ DIARY ═════════════════════════
// The cause, on the stretch's first turn end (cooldown 6 > the longest stretch, so once each);
// then the stretch itself. Feeling entries run on; numb ones are flat and short.

const cause = (key, text, tone = 'dark') => ({
  id: `d.stretch.${key}`, priority: 44, cooldown: 6, tone, text,
  when: { all: [{ stretch: true }, { flag: 'stretchWhy', eq: key }] },
});
const st = (key, text, extra, more = {}) => ({
  id: `d.stretch.${key}`, priority: 40, cooldown: 40, tone: 'dark', text,
  when: extra ? { all: [{ stretch: true }, extra] } : { stretch: true }, ...more,
});

const DIARY = [
  cause('ears', 'My ears have gone bad again and I don’t know why, nothing happened, I didn’t go anywhere loud, they just decided..! Somebody tore a page out of a notebook at lunch and I nearly threw my tray at her.', 'shaky'),
  cause('stairs', 'Sat up till 23:52 with my boots in my hand like an idiot. Then it was 23:53 and nothing happened, of course nothing happened, it’s a date on a calendar. I fell asleep still holding them.'),
  cause('house', (ctx) => (where(ctx.state) === 'house'
    ? '(readmitted). Typed, in brackets. Every other girl on that sheet is just a name, and I’m the only one who comes with a note in case anybody wonders what I’m doing back here..!'
    : 'Signed my own release, for their file, with their pen. Put the dots on the Ü dead level the way they taught me, and it came out perfect, and I hated how good it looked.')),
  cause('dream', (ctx) => (ctx.state.traits.includes('silence')
    ? 'Dreamt I could hear. Rain, mostly, and somebody laughing in another room. Woke up and lay there dead still trying to keep it, like a song, like an idiot. Gone by six.'
    : 'Late for the gate again, in the dream. I have never once been late for anything, I sit in the car park for an hour before a race..! Doesn’t matter. Awake at four.'), 'shaky'),
  cause('konig', 'Z. in the paper. Folded it so she was on the inside, then unfolded it to look at her left hand. Perfect. Of course it is.'),
  cause('rent', 'Rent. Did the sums four times on the back of a receipt and got the same number four times, so at least I can still add.', 'flat'),
  cause('father', 'He rang Ibaraki. Not me, Ibaraki. I’ve had his number the whole time, it’s right here in the back of this book, and tonight I looked at it for an hour as if it might dial itself.'),
  cause('drills', (ctx) => ({
    dorm: 'Drills. In the wall, all day, for three weeks, the notice says. I slept in the empty stand this afternoon with my hood up and honestly it was the best hour I’ve had all week.',
    house: 'The chapel roof. Hammering from first light, and a man up there with a radio. The elders say it has needed doing since 1911, so I’d like to know why it had to be this month.',
    free: 'The hole in the road. Jackhammer all day, generator all night. The little bowing man on the sign is the only one who’s sorry.',
    solo: 'The hole in the road. Jackhammer all day, generator all night. The little bowing man on the sign is the only one who’s sorry.',
  }[where(ctx.state)]), 'shaky'),
  cause('cold', (ctx) => (khanHome(ctx)
    ? 'Khan made me drink salt tea. I still can’t taste anything, which turned out to be lucky.'
    : 'Cold. Can’t breathe through my nose or taste anything, and there’s a bag of lemons on the windowsill and I have no idea why I bought them. Otherwise fine, honestly.'), 'flat'),
  cause('grey', 'Nothing happened. I keep writing that. Nothing happened and here it is anyway, sitting on the end of the bed like it pays rent.'),
  cause('khan', 'Worked out what time it is in Tokyo about forty times today. Wrote her a letter and didn’t send it because it was mostly about the weather, which is stupid, she’d have loved the weather, she’d have read it out to the goddesses..!', 'shaky'),
  cause('review', 'Hisame’s box is still on the whiteboard. She hasn’t said a word about it. She doesn’t have to, it’s in red, she went round it TWICE.', 'shaky'),
  cause('loss', 'Ran the {race} in my head about two hundred times today. Fixed it in maybe a hundred and ninety of them. Still came {place}.'),
  cause('lips', 'Somebody called my name three times behind me today and I kept walking, and I only found out at dinner. She thinks I was being rude. Fine. Rude I can do.'),
  cause('numb', 'Bad week, apparently. Everybody’s faces say so. I feel fine. Ran twenty kilometres.', 'flat'),
  cause('speed', 'Fell on the bend at full speed. Laughed. Nobody else did.', 'flat'),
  cause('sleep', (ctx) => (ctx.state.traits.includes('numb')
    ? 'Not sleeping. Doesn’t matter. Did four hundred sit-ups.'
    : 'Awake at three again. I’ve named the cracks in the ceiling. The long one is Heinrich.'), 'flat'),

  st('spoons', 'Bad week. There isn’t one big thing, everything just weighs a bit more every day, like somebody keeps adding a spoon to the scales when I’m not looking.', FEELS),
  st('late', 'The good things still happen, I just get them a day late, like the post. Something nice happened at lunch on Tuesday and I felt it on Wednesday night, on my own.', FEELS, { tone: 'shaky' }),
  st('boot', 'Laced my left boot four times this morning. It was fine the first time. I just couldn’t tell.', FEELS),
  st('count', 'Counting again. Two hundred and six dots on the ceiling, thirty-one floor tiles from the bed to the door, and I did the tiles twice because I thought I’d skipped one. I hadn’t.', FEELS, { tone: 'shaky' }),
  st('sneeze', 'Didn’t cry. Wanted to all day, like a sneeze that won’t come.', FEELS),
  st('lift', 'It always lifts. I know it does, I’ve written it in here myself three times, I can see my own handwriting saying so..! I just can’t feel the lifting part from in here.', FEELS, { tone: 'shaky' }),
  st('short', (ctx) => {
    const s = ctx.state;
    if (where(s) === 'house') return 'Snapped at a squire for dropping a boot. She’s twelve. I went and found her afterwards to say sorry and she flinched before I’d opened my mouth.';
    if (khanHome(ctx)) return 'Snapped at Khan over nothing, over a sock. She snapped back twice as loud, which honestly helped.';
    return 'Snapped at the girl in the konbini over nothing, over change. Went back later to apologise. She looked more frightened the second time.';
  }, FEELS),
  st('hisame', 'Hisame asked if I was all right and I said yes so fast she wrote something down.', { all: [DORM, FEELS] }),
  st('coats', 'It’s doubled up on itself this week. The grey, and then this on top of the grey, like wearing two wet coats at once.', GREY),
  st('sletter', 'Started a letter to S. Got as far as the “Dear” before I remembered. Wrote the rest anyway. It’s under the mattress.', { all: [{ flag: 'motherDead' }, FEELS] }, { once: true }),
  st('drink', 'Had a drink to take the edge off. Then three. The edge is still there and now my head hurts too.', { all: [{ drank: true }, FEELS] }),
  st('z', 'Z. stopped me in the yard and looked at me for a long time, and then walked on. She always knows when I’m like this, even when we were small she knew. She has never once said so.', { all: [HOUSE, { met: 'konig' }, FEELS] }),
  st('dryers', 'The dryers downstairs go all night. Usually I like them. This week every single one of them is going round inside my skull.', { all: [FREE, LOUD, FEELS] }),
  st('mouths', 'Couldn’t follow anything at dinner, too many mouths at once. Nodded in the right places, I think. Somebody laughed and I laughed late.', { all: [DEAF, FEELS] }),
  st('top', 'Top ten in the world, more or less, and I can’t make myself eat breakfast. Somebody should put that on the board.', { all: [POST, { rank: 'world', lte: 10 }, FEELS] }),
  st('numb', ['They keep asking. Fine.', 'Didn’t sleep. Didn’t need to.', 'Ran until it got dark. Then ran in the dark.'], NUMB, { tone: 'flat', cooldown: 8 }),

  // The top: one line each, the turn it happens.
  { id: 'd.top.mail', priority: 30, once: true, tone: 'shaky', when: { all: [{ seen: 'luft.top.mail' }, TOP_NOW] },
    text: 'She sent me my own number. That’s all, one word. I’ve been looking at it all night like it’s a move I have to answer.' },
  { id: 'd.top.tv', priority: 28, once: true, tone: 'flat', when: { all: [{ seen: 'luft.top.tv' }, TOP_NOW] },
    text: 'Ran past the same lamppost eleven times for the television. The lamppost came out of it better than I did.' },
  { id: 'd.top.sponsor', priority: 28, once: true, tone: 'flat', when: { all: [{ flag: 'sponsor' }, TOP_NOW] },
    text: 'Signed. My face is going on a can of something I’ve never tasted, so I bought one at the konbini on the way home. It tastes blue.' },
];

// ═════════════════════════ THE VOICE ═════════════════════════
// While a stretch lasts. Weighted so it crowds out the usual lines.

const FEMALE = ['khan', 'konig', 'caviar', 'manowar', 'flight', 'flora', 'trainer', 'director', 'venus', 'grandmother', 'zwischenzug'];
const v = (text, extra, more = {}) => ({ text, weight: 18, when: extra ? { all: [{ stretch: true }, extra] } : { stretch: true }, ...more });

const VOICE = [
  v('Told you it wasn’t over.', FEELS),
  v('Lie down if you like. It’ll still be here when you get up.', FEELS),
  v('Four days. Five. Maybe this is just you now.', FEELS),
  v('You were doing so well. Weren’t you?', FEELS),
  v('Everybody can see it on you.', FEELS),
  v('Go on, blame the week.', FEELS),
  v('Make yourself smaller.', FEELS),
  v('Count the tiles again. You lost your place.', FEELS),
  v('Look how careful they’re being with you.', FEELS),
  v('Nothing happened, and look at the state of you.', GREY),
  v('Twice the weight. Same legs.', GREY),
  v('Hear that? Of course you do.', { all: [LOUD, FEELS] }),
  v('She said it twice. You missed it twice.', { all: [DEAF, FEELS] }, { after: FEMALE }),
  v('Top ten in the world and you can’t get your boots on.', { all: [POST, { rank: 'world', lte: 10 }, FEELS] }),
  v('Khan, being gentle. You must look awful.', FEELS, { after: ['khan'] }),
  v('She saw. She’ll never say.', FEELS, { after: ['konig'] }),
  v('She’s about to ask if you’re all right. Lie better this time.', FEELS, { after: ['trainer'] }),
  v('Faster.', NUMB, { weight: 26 }),
  v('What’s the worst that happens? Find out.', NUMB, { weight: 26 }),
  v('Bad week? Whose?', NUMB, { weight: 26 }),
  v('Let them worry. Somebody should.', NUMB, { weight: 26 }),
  v('Four at a time. Why not five?', NUMB, { weight: 26 }),
];

export default { events: [...OPENERS, ...THE_TOP], diary: DIARY, voice: VOICE };
