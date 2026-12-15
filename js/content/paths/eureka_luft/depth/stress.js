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
      { if: { flag: 'adapted' }, then: ['A year of sound therapy taught your brain to tune the noise out, and this morning it won’t.'] },
      'By seven every sound hurts again. Somebody in the next room is peeling an orange, and you can hear every strip of peel tear away.',
      '!! Next door, they split the orange in half.',
      'Your ears stay pinned back until lunch. You put your earplugs in. Today they barely help, and you leave them in anyway.',
      { do: { mood: -1 } },
    ],
  }),
  opener({
    id: 'luft.stretch.stairs', title: '23:52', weight: 14, cooldown: 30,
    when: { all: [{ month: [1, 2] }, FEELS] },
    beats: [
      why('stairs'),
      'You know the date before you open your eyes. It’s the day, years back now, that somebody pushed you down the east staircase.',
      { if: HOUSE, then: [
        'Your room at the Institute is on the second floor, right off the east staircase, the same forty-one steps. You wait at your door till the corridor’s empty, then go down to the yard holding the rail with both hands, which you never do.',
      ], else: [
        'Nobody here knows what today is, and you don’t tell them, because then they’d be nice to you about it all day.',
      ] },
      'All day you keep checking the time, even in the middle of drills.',
      'At 23:52 you’re sitting on the edge of your bed with your boots in your hand, and you don’t remember picking them up. That’s how you were carrying them that night, in your socks, so the steel wouldn’t wake anybody.',
    ],
  }),
  opener({
    id: 'luft.stretch.house', title: 'HOUSE PAPER', once: true,
    when: FEELS,
    beats: [
      why('house'),
      { if: HOUSE, then: [
        'Somebody’s slid a typed sheet under your door, on house paper, the thick cream kind with the crest at the top: the room list for the season.',
        '~ “East stair, second floor. LÜFT, E. (readmitted).”',
        'Every other girl on the list is just a name. You’re the only one with a note after yours, and your face goes hot, standing there in your socks.',
      ], else: [
        'An envelope comes on house paper, thick and cream, with the crest in sapphire on the flap.',
        { if: { flag: 'motherDead' }, then: ['For one second you let yourself think the address is in your sister’s handwriting, and your tail swings once before you can stop it.'], else: ['For one second you let yourself think the address is in your stepmother’s handwriting, and your tail swings once before you can stop it.'] },
        'It isn’t. It’s the records office. They’re updating the house register, the book of every name in the family, and they need your signature on your release, the paper that says the codex let you go, for the file. They’ve put in a pen.',
        'You sign. Your hand puts the two dots over the Ü dead level, the way the Institute taught you, and you sit there staring at your best handwriting on the paper that cuts you out.',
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
        'Nothing happens in it. It rains, and somebody in another room is laughing at something, and you can hear both, and neither of them hurts.',
        'You wake up and lie dead still, trying to keep it.',
        'It’s gone by six, and the room is as quiet as it’s been since the night you turned the dial all the way up.',
      ], else: [
        'You dream it’s race day and you’re late.',
        (ctx) => { const e = nextEntry(ctx); return e ? [`It’s the ${e.name}, the one you’re entered for. You just know that, the way you know things in dreams.`] : []; },
        'The whole field’s already in the starting gate, fifteen girls in a row, and the only empty slot is yours. A man from the gate crew is holding it open and waving, and your legs won’t go faster than a walk.',
        'Up ahead the starter calls, “Blink three,” and fifteen girls answer, “Aye,” and you’re still twenty meters short.',
        { if: LOUD, then: ['!! The horn blares and the gates crash open.'] },
        'They go without you. You wake up with your feet kicking at the end of the bed.',
        'It’s four in the morning. You don’t even try to get back to sleep, you just lie there with your heart going like you actually ran it.',
      ] },
      { do: { mood: -1, m: { energy: -3 } } },
    ],
  }),
  opener({
    id: 'luft.stretch.konig', title: 'THE BACK PAGE',
    when: { all: [{ met: 'konig' }, FEELS] },
    beats: [
      why('konig'),
      { if: HOUSE, then: ['The Sport-Welt, the German racing paper, is lying on the breakfast table folded open at the results. Your sister’s at the other end of the same table eating porridge, and she doesn’t look up.'],
        else: [{ if: PROGRAM, then: ['Somebody’s left the racing paper on the cafeteria table, open at the back page.'],
          else: ['The Saturday racing paper gives the foreign results one column on page eleven, and one photograph.'] }] },
      (ctx) => {
        const r = konigRace(ctx);
        if (r && r.place === 1) return [`König won the ${r.race} from the front, like always, so far ahead that nobody else made the photo.`];
        if (r) return [`König was ${ord(r.place)} in the ${r.race}, and they’ve still given her the photo instead of the girl who beat her.`];
        return ['The photograph is König on the training track at dawn, glaring at the camera.'];
      },
      'You fold the page so she’s on the inside. Then you open it again and look at her left hand, how she carries it when she runs, loose and perfect, the way yours has never once been.',
    ],
  }),
  opener({
    id: 'luft.stretch.rent', title: 'THE FIRST OF THE MONTH', weight: 14,
    when: { all: [FLAT, { half: 'early' }, { any: [{ money: { lt: 500000 } }, { meter: 'debt', gte: 1 }] }, FEELS] },
    beats: [
      why('rent'),
      { if: SOLO, then: ['Rent day. Seventy thousand yen to Mrs. Kanda, who owns the noodle shop downstairs and counts it at the till between two orders of ramen without a word, which means it’s all there.'],
        else: [{ if: { all: [{ flag: 'khanFollowed', eq: 'free' }, NOT_LEFT] }, then: [
          'Rent day. Forty-five thousand from you and forty-five from Khan, who pays her half in an envelope with three prayers written across the front, one for each goddess, and a curse on the landlord on the back.',
          'The laundromat owner counts it on top of the change machine while the dryers go round.',
        ], else: ['Rent day. Ninety thousand yen in an envelope, downstairs to the laundromat owner, who counts it on top of the change machine while the dryers go around.'] }] },
      'That leaves {money}.',
      { if: { meter: 'debt', gte: 1 }, then: ['The debt went up again this morning, five percent a month. It’s {debt} now.'] },
      'You do the math on the back of a receipt, and then you do it again slower, and your stomach hurts the whole time.',
    ],
  }),
  opener({
    id: 'luft.stretch.father', title: 'IBARAKI', once: true,
    when: { all: [JAPAN, FEELS] },
    beats: [
      why('father'),
      { if: HEARS, then: [
        'Your keitai rings, the flip phone everyone in Japan carries, and it’s your grandmother, who says phone calls are a waste of money and never makes them.',
        'grandmother: Your father telephoned.',
        'grandmother: He asked how you were. I told him you were eating. Are you?',
        'player: Did he leave a number?',
        'grandmother: He said you have it.',
        'player: …Yeah. I’m eating.',
        'grandmother: Good. Eat more. This is expensive.',
        'She hangs up. You do have his number. It’s been on a slip of paper in the back of your diary since Bavaria, and you’ve never dialed it once, because you don’t know what you’d say, and you’re scared he wouldn’t know either.',
      ], else: [
        'A fax comes for you in your grandmother’s careful katakana, the blocky alphabet Japanese uses for foreign words, since she’s never sure how much kanji you can read.',
        '~ “Your father telephoned. He asked how you are. I told him you were eating. Are you?”',
        '~ “He says you have his number.”',
        'You do. It’s been on a slip of paper in the back of your diary since Bavaria, and you’ve never once called it, because you don’t know what you’d say, and now you couldn’t hear what he said back anyway.',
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
        'Your floor is first, of course.',
        '!! A drill starts in the wall behind your bed.',
        { if: KHAN_HOME, then: ['Khan glares at the wall, then drags your mattress over to her side of the room, as far from the drill as Room 214 goes, which is about three meters.', 'khan: There! Three whole meters from that heathen little machine. Lie down. If that plumber comes through the wall, I’ll break both his hands, and the goddesses will thank me for it.', 'player: Dude. It’s in the wall. Three meters isn’t anything.'] },
        'By Thursday you’re napping in the afternoons in the empty stands by the outer track, hood up, back to the wind.',
      ] },
      { if: HOUSE, then: [
        'The house is putting new lead on the chapel roof, which means hammering from first light, and a workman on the scaffold right outside your window with a radio.',
        '!! The workman turns his radio up over the hammers.',
        'The foreman says three weeks, and the elders say it’s needed doing since 1911, and by the second morning you’re sleeping with your pillow folded over your head.',
      ] },
      { if: FLAT, then: [
        'The city’s digging up the road outside your window, with a jackhammer from eight and a generator running all night to keep the work lights on over the hole.',
        '!! The generator coughs back to life at three in the morning.',
        'The sign on the barrier says three weeks, under a cartoon of a little workman bowing to say sorry, like on every roadwork sign in Japan.',
      ] },
    ],
  }),
  opener({
    id: 'luft.stretch.cold', title: 'A COLD',
    when: FEELS,
    beats: [
      why('cold'),
      'It starts as a scratch at the back of your throat, and by the next morning you’ve got a full cold.',
      { if: LOUD, then: ['Your ears block up, and for once that’s almost nice. Everything’s muffled except your own chewing, which is suddenly the loudest thing in the room.'] },
      { if: KHAN_HOME, then: [
        'khan: You sound like a goat down a well, my damp, pitiable little creature! Here, salt tea, my grandmother’s recipe. Colds can’t stand salt, everybody knows that. Drink all of it! I burned a lock of my hair over it this morning, so it’s blessed.',
        '~ Salt tea is suutei tsai, Mongolian milk tea made with salt instead of sugar.',
        'player: It tastes like the sea, dude. And burnt hair.',
        'khan: It’s meant to! Both are very healthy. Drink!',
        'She stands over you with her arms folded till you’ve finished the whole bowl, then makes you another.',
      ], else: ['You buy a bag of lemons on the way home, and by the time you get in you’ve forgotten what they were for.'] },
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
      '~ I went back through the whole week and there’s nothing in it, no letter, no bad race, nobody said a word to me, it just came back..!',
      'The gray’s back. You went to bed fine and woke up heavy, and you can’t make yourself get up.',
      'voice: Missed me?',
      'You don’t answer it. You’re late to breakfast.',
      { do: { mood: -1 } },
    ],
  }),
  opener({
    id: 'luft.stretch.khan', title: 'EIGHT HOURS', weight: 12,
    when: { all: [APART, SHARED, { met: 'khan' }, { bond: 'khan', gte: 40 }, FEELS] },
    beats: [
      why('khan'),
      'You keep working out what time it is in Tokyo, eight hours ahead, seven in summer, and you do the math about forty times a day: she’s on the roof, she’s skipping lunch to fast for your next race, she’s asleep with her mouth open.',
      'Nobody here prays at you. Back in Room 214 you used to lie awake begging for exactly that, one morning without hymns, and now you’ve got all the quiet mornings you want, and you miss her so much it’s stupid.',
      { if: LOUD, then: ['At five, half an hour after the Institute’s two bells, you catch yourself lying there waiting for her drum, the hand drum she beats for the dawn prayer.'], else: ['At five, half an hour after the bells, you catch yourself with a palm flat on the floorboards, waiting to feel her drum come up through them, the hand drum she beats for the dawn prayer.'] },
      'It doesn’t come, obviously. She’s nine thousand kilometers away. You get up and go down to the yard with everybody else.',
      { do: { mood: -1 } },
    ],
  }),
  opener({
    id: 'luft.stretch.review', title: 'RED MARKER', weight: 14, cooldown: 24,
    when: { all: [PROGRAM, { month: { gte: 8 } }, REVIEW_SHORT, FEELS] },
    beats: [
      why('review'),
      'Hisame has written the date of the year-end review, the one you can’t fail, on the whiteboard in her office and boxed it twice in red marker.',
      'Under the box is a column for this year’s results. Nothing in it is good enough yet, and it’s been up there all week, and neither of you has mentioned it.',
      'trainer: You know what goes in that column, kid.',
      'player: Yeah. I know.',
      'trainer: Good.',
      'trainer: Go warm up.',
    ],
  }),
  opener({
    id: 'luft.stretch.loss', title: 'REPLAY', weight: 12,
    when: { all: [{ lastRace: { won: false, recent: 2 } }, FEELS] },
    beats: [
      why('loss'),
      'You keep running the {race} in your head.',
      'In bed at night you find the exact stride where it went wrong, 300 meters out, and you fix it, then go back to the gate and run the whole thing again, and you still finish {place}.',
      'By the end of the week you’ve run it about two hundred times, and your calves actually ache.',
    ],
  }),
  opener({
    id: 'luft.stretch.lips', title: 'MOUTHS', weight: 14,
    when: { all: [DEAF, FEELS] },
    beats: [
      why('lips'),
      'You read lips all day, which is about ten times harder than it looks in movies, and by lunch the backs of your eyes ache from it.',
      'People talk to you slowly now, facing you, mouthing every word. Every one of them means well, and you want to scream.',
      'In the afternoon somebody calls your name three times from right behind you, and you keep walking, and you only find out at dinner, from somebody else.',
      'You’re in bed by eight, so nobody can say anything else you’ll miss.',
    ],
  }),
  // Numb: she doesn't get anxious. The stretch shows up in other people's faces, and in what she does.
  opener({
    id: 'luft.stretch.numb.stairs', title: 'NOTHING MUCH', priority: 2, cooldown: 30,
    when: NUMB,
    beats: [
      why('numb'),
      'Something’s wrong this week, apparently. You can tell from everybody else’s faces, because you don’t feel a thing.',
      'You sleep four hours and run 20 kilometers before breakfast, and your legs don’t hurt at all.',
      { if: KHAN_HOME, then: ['Khan writes ARE YOU OK in your notebook in capitals and shoves it across. She hasn’t eaten since yesterday. She made a vow at her shelf last night, for you. You write FINE under her question and underline it twice, because she seems to need it, and you can’t work out why her eyes are wet.'] },
      'On the way out you take the stairs four at a time, you, who used to hold the rail on every staircase in Japan. Somebody at the bottom has her hand over her mouth.',
      { do: { m: { energy: -4 } } },
    ],
  }),
  opener({
    id: 'luft.stretch.numb.speed', title: 'FASTER', priority: 2, cooldown: 30,
    when: NUMB,
    beats: [
      why('speed'),
      'Everything’s too slow this week. You stand at the crossing and the light takes about a century to change, and you nearly go anyway.',
      'You run the morning 2,000 flat out from the very first meter and hold it there until your legs go out from under you on the far turn.',
      'You lie on the turf and laugh. You can feel it shaking in your ribs.',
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
      { if: NUMB, then: ['You don’t mind at all. You do sit-ups on the floor until the window goes light.'],
        else: [{ if: LOUD, then: ['At three in the morning you can hear a tap dripping somewhere downstairs, every single drop, like somebody flicking your eardrum, and you lie there counting them.'], else: ['There’s nothing to listen to. You watch the curtain move instead.'] }] },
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
    title: 'THE SCRUM', sub: 'After morning training',
    beats: [
      STAMP,
      { if: { flag: 'scrums', gte: 1 }, then: [{ random: [
        ['They’re at the rail again, more of them than last time. One of them has brought a stepladder.'],
        ['The man from the racing paper is still there, at the back now, behind all the zoom lenses.'],
      ] }], else: ['There are eleven reporters at the rail this morning, elbowing each other for the front with their tape recorders out. A year ago there was one man from the racing paper.'] },
      { do: { add: { scrums: 1 } }, silent: true },
      { if: HOUSE, then: ['At the Institute the porter keeps them outside the fence, so they just shout through it instead.'] },
      { if: LOUD, then: ['!! They all shout your name at once.', 'Your hand goes up over your right ear before you can stop it, and three cameras catch it.'] },
      { if: DEAF, then: ['All those mouths make the shape of your name at once.'] },
      { if: { flag: 'glassEars' }, then: ['reporter: Glass Ears! Over here, Glass Ears!'] },
      { random: [
        ['reporter: What do you think about in the gate?'],
        ['reporter: They say you don’t sleep before a big race. True?'],
        ['reporter: Who do you want to beat most?'],
      ] },
      'reporter: Is König afraid of you?',
      { prompt: 'They’re waiting.', choice: [
        { text: 'Answer one. Just the one.', do: { stats: { charisma: 3 }, m: { standing: 2, stress: 2 } },
          then: ['You answer the quietest one, three sentences about the gate, and the rest write it down too.'] },
        { text: '“She’s the tallest person I know. She’s afraid of doorframes.”', req: { meter: 'worth', gte: 45 }, lockText: 'You’d mess it up, and they’d print it. Don’t.',
          do: { stats: { charisma: 5 }, m: { standing: 4, stress: 1 } },
          then: ['They laugh, all eleven of them. Sunday’s paper runs it under a photo of your sister ducking through the door of the changing room.'] },
        { text: 'Say “yes” to everything.', req: NUMB, hide: true, do: { m: { standing: -2 } },
          then: ['“Yes,” you say, to all of it. It takes them four questions to notice.'] },
        { text: 'Walk through them.', do: { m: { standing: -1, stress: 2 } },
          then: ['They part for you the way the squires used to part for your sister in the Institute corridors. Sunday’s paper runs a photo of the back of your head.'] },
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
      { if: DORM, then: ['A TV van is parked across the Tracen gate at six in the morning, with a dish on the roof and a presenter in a hot-pink coat who is way too awake for this.'] },
      { if: FREE, then: ['A TV van is parked outside the laundromat at six in the morning, with a dish on the roof and a presenter in a hot-pink coat who is way too awake for this.'] },
      { if: SOLO, then: ['A TV van is parked outside Mrs. Kanda’s at six in the morning. She’s out on the step in her apron, telling the crew which side of the street to stand on.'] },
      'They want you to run past the camera, “naturally,” they say, “the way you do every morning.”',
      'You run past. They want it again from the left. Then again, slower, so the camera can keep up.',
      { if: LOUD, then: ['!! The clapperboard cracks at the start of every take.'] },
      { if: { all: [KHAN_HOME, DORM] }, then: ['Khan wanders through the back of take three in her pajamas, barefoot on the gravel for a vow, waving at the camera with both arms and saying hello to her grandmother in Mongolian.'] },
      'reporter: Could you smile on this one? Just at the end?',
      { prompt: 'Take four.', choice: [
        { text: 'Smile at the end.', req: { meter: 'worth', gte: 35 }, lockText: 'Smile? On camera? You can’t. No.',
          do: { stats: { charisma: 4 }, m: { standing: 3, stress: 2 } },
          then: ['It goes out that night, eleven seconds at the end of the sports news. You look almost happy, and you watch it twice to check, because you can’t remember the last time your face did that on its own.'] },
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
      'stranger: One year. Three posters, one commercial, and our can on the shoulder of your silks at every race.',
      'stranger: And a smile, of course. Our customers like a smile.',
      { if: LOUD, then: ['There’s a fountain in the middle of the lobby, and you can hear every single drop of it land, and it’s making your left eye twitch.'] },
      { if: DEAF, then: ['He writes the figures on a napkin for you, very neatly, and turns it around.'] },
      'The number on the last page is eight hundred thousand yen, for one year of smiling. Your Program stipend was thirty thousand a month.',
      { prompt: 'He slides a pen across.', choice: [
        { text: 'Sign.', do: { m: { money: 800000, stress: 3 }, flags: { sponsor: true } },
          then: ['He shakes your hand with both of his. You’ve never drunk the stuff. You suppose you’ll have to now, on camera.'] },
        { text: 'Sign, and tell him you don’t smile.', req: { meter: 'worth', gte: 45 }, lockText: 'He’d take the folder back. Keep your mouth shut.',
          do: { m: { money: 600000, stress: 2 }, flags: { sponsor: true } },
          then: ['stranger: ...We can work with serious. Serious sells too.', 'He writes something in the margin, and it knocks two hundred thousand yen off the bonus.'] },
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
        'The elders send for you. Your sister’s at one end of a long table, and the headmistress, Zwischenzug König, your stepmother’s mother, is at the other, with the house register open between them.',
        'zwischenzug: Every racer of this house runs under its name. The world list prints yours with nothing in front of it.',
        'zwischenzug: Sign, and the board will say Königsstätten before it says Lüft.',
        'player: It’s been just Lüft for years. Nobody in this house minded then.',
        'zwischenzug: You were not in the top ten then.',
        { prompt: 'The pen is already uncapped.', choice: [
          { text: 'Sign.', do: { m: { honor: 4, stress: 3 }, flags: { houseName: 'signed' } },
            then: ['The next list has it: KÖNIGSSTÄTTEN · EUREKA LÜFT, the longest name on the board. You check it every morning to make sure it’s still there, and you hate how much you want it to be.'] },
          { text: 'Keep your own name.', do: { m: { honor: -2, stress: 2 }, flags: { houseName: 'refused' } },
            then: ['zwischenzug: Noted.', 'At the far end of the table your sister pushes one pawn forward on the pocket chess set by her elbow, and the corner of her mouth gives, only a little. She’s on your side. She’ll never say so in this room.'] },
        ] },
      ], else: [
        'A letter comes on house paper, cream and sapphire, signed by an elder you half remember from the far end of a long table.',
        '~ “The international press refers to you as Eureka Lüft of Königsstätten. The house has not authorized this, and asks that you correct it wherever it appears.”',
        '~ “The house notes your recent results with interest.”',
        { prompt: 'Your next interview is on Thursday.', choice: [
          { text: 'Correct them.', do: { m: { honor: 2, stress: 3 }, flags: { houseName: 'corrected' } },
            then: ['player: Eureka Lüft. Just that.', 'Four papers run that the next morning as a story about the house, and one of them calls it a feud.'] },
          { text: 'Let them print whatever they like.', do: { m: { honor: -2, stress: 1 }, flags: { houseName: 'ignored' } },
            then: ['They keep printing it. The house doesn’t write again, and for weeks you check the mailbox twice a day, and hate yourself a little for checking.'] },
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
        else: ['Your keitai buzzes once at eleven at night, and in Bavaria it’s the middle of the afternoon.'] },
      (ctx) => [`~ König: “${WORD[worldRank(ctx)] || 'Close'}.”`],
      'It takes you a second to work out that it’s your place on the world list. So she’s been counting too, all this time, and you sit up in bed, wide awake.',
      { prompt: 'The cursor blinks.', choice: [
        { text: '“One.”', do: { rivalry: { konig: 4 }, m: { stress: 3 } },
          then: ['You send it before you can think better of it. It means you’re coming for first, and for her, and she’ll know that. She doesn’t answer.'] },
        { text: '“I know.”', do: { bond: { konig: 2 }, m: { stress: 2 } },
          then: ['Less than a minute later: “Good.”'] },
        { text: 'Don’t answer.', do: { m: { stress: 3 } },
          then: ['You leave it open on the screen until the battery dies. You can’t make yourself close it.'] },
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
        const at = n <= 3 ? [`You’re ${ord(n)}.`, 'Somebody’s drawn a box around the top three, and your name’s inside it, with your sister’s.'] : [`You’re ${ord(n)}.`];
        return {
          house: [
            'There’s a chalkboard by the refectory door for the house racers’ entries. Somebody’s put up a second one beside it: the world list, top twenty, in a squire’s round handwriting.',
            ...at,
            'The squires read it on the way in to breakfast, and all through breakfast they keep looking down the table at you.',
          ],
          dorm: [
            'Somebody has started keeping the world list on the whiteboard by the cafeteria tray return, top twenty, in marker.',
            ...at,
            'Every lunchtime the first-years stop to read it. Then they look at you, and then at what’s on your tray.',
            'So you start eating standing up by the window, with your back to the room.',
          ],
          free: [
            'The laundromat owner has taped the world list to the change machine, top twenty, with your name circled in red.',
            ...at,
            'People read it while their sheets dry. Then they watch you come down the stairs with your gym bag.',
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
    ? 'Dreamt I could hear. Rain, mostly, and somebody laughing in another room. Woke up and lay there dead still trying to keep it, like an idiot. Gone by six.'
    : 'Late for the gate again, in the dream. I have never once been late for anything, I sit in the parking lot for an hour before a race..! Doesn’t matter. Awake at four.'), 'shaky'),
  cause('konig', 'Z. in the paper. Folded it so she was on the inside, then unfolded it again to look at her left hand. Perfect. Of course it’s perfect, and mine still flaps around.'),
  cause('rent', 'Rent. Did the math four times on the back of a receipt and got the same number four times, so at least I can still add.', 'flat'),
  cause('father', 'He rang Ibaraki. Not me, Ibaraki. I’ve had his number the whole time, it’s right here in the back of this book, and tonight I looked at it for an hour and didn’t call.'),
  cause('drills', (ctx) => ({
    dorm: 'Drills. In the wall, all day, for three weeks, the notice says. I slept in the empty stand this afternoon with my hood up and honestly it was the best hour I’ve had all week.',
    house: 'The chapel roof. Hammering from first light, and a man up there with a radio. The elders say it has needed doing since 1911, so I’d like to know why it had to be this month.',
    free: 'The hole in the road. Jackhammer all day, generator all night. The little bowing man on the sign is the only one who’s sorry.',
    solo: 'The hole in the road. Jackhammer all day, generator all night. The little bowing man on the sign is the only one who’s sorry.',
  }[where(ctx.state)]), 'shaky'),
  cause('cold', (ctx) => (khanHome(ctx)
    ? 'Khan made me drink salt tea. I still can’t taste anything, which turned out to be lucky.'
    : 'Cold. Can’t breathe through my nose or taste anything, and there’s a bag of lemons on the windowsill and I have no idea why I bought them. Otherwise fine, honestly.'), 'flat'),
  cause('grey', 'Nothing happened. I keep writing that. Nothing happened and it’s back anyway.'),
  cause('khan', 'Worked out what time it is in Tokyo about forty times today. Wrote her a letter and didn’t send it because it was mostly about the weather, which is stupid, she’d have loved the weather, she’d have read it out to the goddesses..!', 'shaky'),
  cause('review', 'Hisame’s box is still on the whiteboard. She hasn’t said a word about it. She doesn’t have to, it’s in red, she went round it TWICE.', 'shaky'),
  cause('loss', 'Ran the {race} in my head about two hundred times today. Fixed it in maybe a hundred and ninety of them. Still finished {place}.'),
  cause('lips', 'Somebody called my name three times behind me today and I kept walking, and I only found out at dinner. She thinks I was being rude. Fine. Rude I can do.'),
  cause('numb', 'Bad week, apparently. Everybody’s faces say so. I feel fine. Ran 20 kilometers.', 'flat'),
  cause('speed', 'Fell on the bend at full speed. Laughed. Nobody else did.', 'flat'),
  cause('sleep', (ctx) => (ctx.state.traits.includes('numb')
    ? 'Not sleeping. Doesn’t matter. Did four hundred sit-ups.'
    : 'Awake at three again. Lay there till it got light.'), 'flat'),

  st('spoons', 'Bad week. There isn’t one big thing, everything’s just a bit harder every day.', FEELS),
  st('late', 'The good things still happen, I just get them a day late. Something nice happened at lunch on Tuesday and I felt it on Wednesday night, on my own.', FEELS, { tone: 'shaky' }),
  st('boot', 'Laced my left boot four times this morning. It was fine the first time. I just couldn’t tell.', FEELS),
  st('count', 'Counting again. Two hundred and six dots on the ceiling, thirty-one floor tiles from the bed to the door, and I did the tiles twice because I thought I’d skipped one. I hadn’t.', FEELS, { tone: 'shaky' }),
  st('sneeze', 'Didn’t cry. Wanted to all day, like a sneeze that won’t come.', FEELS),
  st('lift', 'It always lifts. I know it does, I’ve written it in here myself three times, I can see my own handwriting saying so..! I just can’t feel the lifting part from in here.', FEELS, { tone: 'shaky' }),
  st('short', (ctx) => {
    const s = ctx.state;
    if (where(s) === 'house') return 'Snapped at a squire for dropping a boot. She’s twelve. I went and found her afterwards to say sorry and she flinched before I’d opened my mouth.';
    if (khanHome(ctx)) return 'Snapped at Khan over nothing, over a sock. She snapped right back, which honestly helped.';
    return 'Snapped at the girl in the konbini over nothing, over change. Went back later to apologize. She looked more frightened the second time.';
  }, FEELS),
  st('hisame', 'Hisame asked if I was all right and I said yes so fast she wrote something down.', { all: [DORM, FEELS] }),
  st('coats', 'It’s doubled up on itself this week. The gray, and then this on top of the gray. I can barely get out of bed.', GREY),
  st('sletter', 'Started a letter to S. Got as far as the “Dear” before I remembered. Wrote the rest anyway. It’s under the mattress.', { all: [{ flag: 'motherDead' }, FEELS] }, { once: true }),
  st('drink', 'Had a drink to take the edge off. Then three. The edge is still there and now my head hurts too.', { all: [{ drank: true }, FEELS] }),
  st('z', 'Z. stopped me in the yard and looked at me for a long time, and then walked on. She always knows when I’m like this, even when we were small she knew. She has never once said so.', { all: [HOUSE, { met: 'konig' }, FEELS] }),
  st('dryers', 'The dryers downstairs go all night. Usually I like them. This week every single one of them is going round inside my skull.', { all: [FREE, LOUD, FEELS] }),
  st('mouths', 'Couldn’t follow anything at dinner, too many mouths at once. Nodded in the right places, I think. Somebody laughed and I laughed late.', { all: [DEAF, FEELS] }),
  st('top', 'Top ten in the world, more or less, and I can’t make myself eat breakfast. Somebody should put that on the board.', { all: [POST, { rank: 'world', lte: 10 }, FEELS] }),
  st('numb', ['They keep asking. Fine.', 'Didn’t sleep. Didn’t need to.', 'Ran until it got dark. Then ran in the dark.'], NUMB, { tone: 'flat', cooldown: 8 }),

  // The top: one line each, the turn it happens.
  { id: 'd.top.mail', priority: 30, once: true, tone: 'shaky', when: { all: [{ seen: 'luft.top.mail' }, TOP_NOW] },
    text: 'She sent me my own number. That’s all, one word. I’ve been looking at it all night, trying to work out what to send back.' },
  { id: 'd.top.tv', priority: 28, once: true, tone: 'flat', when: { all: [{ seen: 'luft.top.tv' }, TOP_NOW] },
    text: 'Ran past the same lamppost eleven times for the television. Felt stupid every time.' },
  { id: 'd.top.sponsor', priority: 28, once: true, tone: 'flat', when: { all: [{ flag: 'sponsor' }, TOP_NOW] },
    text: 'Signed. My face is going on a can of something I’ve never tasted, so I bought one at the konbini on the way home. It’s way too sweet.' },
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
  v('She saw. Course she did. And she’s not going to say a word, she never does.', FEELS, { after: ['konig'] }),
  v('She’s about to ask if you’re all right. Lie better this time.', FEELS, { after: ['trainer'] }),
  v('Faster.', NUMB, { weight: 26 }),
  v('What’s the worst that happens? Find out.', NUMB, { weight: 26 }),
  v('Bad week? Whose?', NUMB, { weight: 26 }),
  v('Let them worry. Somebody should.', NUMB, { weight: 26 }),
  v('Four at a time. Why not five?', NUMB, { weight: 26 }),
];

export default { events: [...OPENERS, ...THE_TOP], diary: DIARY, voice: VOICE };
