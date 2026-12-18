// König's career, section G (docs/konig/BRIEF.md §5 G): the cohort and the canon cameos.
//
// Man O' War is König's Japanese rival, turned friend. Khan, Flight and Flora live on her floor of
// Dorm B; they're neighbours here, not friends by default. The canon cameos are Lüft's
// (paths/eureka_luft/depth/canon.js) rewritten for König, minus the ones only Lüft could have
// (Ibaraki, her ears, Khan as a roommate, her debt).
//
// Man O' War's loop (cast_ai.js reads these flags; mech.js raceResult adds mowNews on every win):
//   mowNews     +1 per König win. Every invite/evening scene here sets it back to 0 (she's heard).
//   mowBored    +1 when König turns her down (cast_ai decline). New things reset it.
//   mowDropped  she stops reaching out (konig.mow.drop). A graded win brings her back (konig.mow.back).
// Flags set here (new):
//   mowFriend   the rivalry turned (konig.mow.turn after a race, or konig.mow.eve.friend)
//   mowChess    count: chess evenings with her (she's learning to beat König)
//   mowWrestling   she's been to Korakuen Hall with König
//   mowFan      she gave König a fan after Mother died
//   mowGoodbye  the goodbye at the end of 2004
//   kflightBoot König lent Flight a boot
//   kcComic     Comiket: she bought the comic about her and Caviar

const TRACEN = { all: [{ phase: 'program' }, { notFlag: 'funeralAway' }] };
const POST = { phase: 'post' };
const LIVE = { phase: ['program', 'post'] };
// Bavaria, when there's no war on (or it's over).
const HOME = { all: [POST, { any: [{ notFlag: 'warOn' }, { flag: 'warEnd' }] }] };
const LOST = { lastRace: { won: false, recent: 1 } };
const PAPER = 'THE RACING PAPER';

// Man O' War, while she's at Tracen and talking to König.
const MOW = { all: [{ met: 'manowar' }, TRACEN, { calYear: { lte: 2004 } }] };
const MOW_LIVE = { all: [MOW, { notFlag: 'mowDropped' }] };
const NEWS = { all: [{ flag: 'mowNews', gte: 1 }, { lastRace: { won: true, recent: 6 } }] };
const HEARD = { flags: { mowNews: 0 } };
const FRESH = { flags: { mowNews: 0, mowBored: 0 } };
const live = (w) => (w ? { all: [{ notFlag: 'mowDropped' }, w] } : { notFlag: 'mowDropped' });
// Races König has finished ahead of Man O' War.
const mowBeaten = (game) => game.state.career.races.filter((r) => r.cast && r.cast.manowar != null && r.cast.manowar > r.place).length;
const ranTakarazuka2002 = (game) => game.state.career.races.some((r) => r.raceId === 'takarazuka-kinen' && r.year === 2002);

const canon = (ev) => ({ pool: 'canon', once: true, card: false, ...ev });

// ───────────────────────── Man O' War ─────────────────────────

const CHESS = [
  { if: { flag: 'mowChess', lt: 2 }, then: [
    'Man O’ War has bought a chessboard from a shop in Jimbōchō. The price sticker is still on the box, and she sets the board up sideways.',
    'player: White on the right.',
    'manowar: Says who?',
    'player: Everyone. Since forever.',
    'manowar: Okay. Okay, okay. Show me how you beat people. Slowly.',
    'You show her the opening you’ve played since you were six. She loses in eleven moves and sets the pieces up again before you’ve taken your hand off the board.',
    'manowar: Again. I wasn’t ready.',
  ], else: [
    { if: { flag: 'mowChess', lt: 5 }, then: [
      'Man O’ War wants a rematch. She has a chess book from the library now, and she’s read the first forty pages.',
      'She lasts twenty-two moves. She takes one of your knights on the way, stands up on her chair, and announces it to the whole common room.',
      'player: Sit down. It was a sacrifice.',
      'manowar: It was a KNIGHT, Bavaria, and now it’s MINE.',
      'Four moves later she’s mated. She stays standing up on the chair anyway.',
    ], else: [
      'Man O’ War sets up the board without asking. She plays fast now, and she talks the whole time, and some of what she says is actually about the game.',
      'manowar: You always do the bishop thing on move nine. I read about it. It has a name. It’s named after some dead guy.',
      'player: Everything is named after some dead guy.',
      { check: { stat: 'intelligence', dc: 520 },
        pass: ['You beat her in thirty-one moves. It takes you longer than it ever has. You tell her so, and she screams into a cushion.', { do: { stats: { intelligence: 3 } } }],
        fail: ['You play the bishop thing on move nine. She was waiting for it. It takes you forty moves to dig out of what she did, and it’s a draw.', 'manowar: A DRAW. With the number one. Somebody get a camera!', { do: { m: { stress: 3 }, bond: { manowar: 2 } } }] },
    ] },
  ] },
  { do: { add: { mowChess: 1 }, ...FRESH, bond: { manowar: 1 } }, silent: true },
];

const MOW_EVENTS = [
  {
    id: 'konig.mow.meet', trigger: 'turn', group: 'cohort', priority: 6, chance: 0.6,
    when: { all: [TRACEN, { calYear: 2002 }, { turn: { gte: 1, lte: 8 } }, { not: { met: 'manowar' } }] },
    title: 'THE MIDDLE TABLE', sub: 'The cafeteria',
    beats: [
      'Man O’ War sits down across from you at lunch, with three girls from her table standing behind her.',
      'She’s American, three G1s back home, all of them from the front, and she runs the middle table of the cafeteria, the one everybody at Tracen wants a seat at. You’ve seen her races. She goes too early.',
      'manowar: So you’re the number one.',
      'player: Yes.',
      'manowar: In the whole WORLD.',
      'player: Yes.',
      'manowar: Huh. You’re like, really tall. Okay, wait. Do you ever say anything else, or is it just “yes”?',
      'player: I’m eating.',
      'One of the girls behind her laughs, and stops when Man O’ War looks at her.',
      'manowar: I’m Man O’ War. I run from the front. You run from the front. Do you see the problem, Bavaria?',
      'player: Don’t call me that.',
      'manowar: The Takarazuka. End of June. I’m taking the rail off you in front of everybody, and then I’m the number one. Deal? Deal!',
      { do: { meet: ['manowar'] }, silent: true },
      { prompt: 'She holds her hand out over your tray.', choice: [
        { text: 'Shake it.', do: { bond: { manowar: 4 }, rivalry: { manowar: 6 } },
          then: ['You shake it once, hard. She winces, and grins about it.', 'manowar: Oh, it is ON, Bavaria.'] },
        { text: '“You won’t.”', do: { bond: { manowar: 2 }, rivalry: { manowar: 12 } },
          then: ['player: You won’t. You run the first 600 too fast. Everyone in America let you.', 'Her mouth falls open. Then she laughs so loud the whole cafeteria turns around.', 'manowar: You WATCHED me! You watched my races! Oh, this is gonna be so good.'] },
        { text: 'Keep eating.', do: { rivalry: { manowar: 8 } },
          then: ['You keep eating. She holds her hand out for a while, then uses it to take a piece of your fish.', 'manowar: See you in June, Bavaria.'] },
      ] },
    ],
  },

  // The 2002 Takarazuka Kinen: in canon she's second to König.
  {
    id: 'konig.mow.taka.before', trigger: 'race_before', priority: 22,
    when: { all: [{ raceId: 'takarazuka-kinen' }, { calYear: 2002 }, { inField: 'manowar' }, { met: 'manowar' }] },
    title: 'HANSHIN', sub: 'The paddock',
    beats: [
      'Man O’ War finds you in the paddock before the Takarazuka Kinen. Half of Tracen came down to Hanshin on the bus for this, and most of them are in her block of the stand, holding a bedsheet with MOW painted on it in purple.',
      'manowar: You see that? That’s all for me. How many came for you, Bavaria? One? Is it Caviar?',
      'player: It’s 2,200 meters. Nobody needs to come.',
      'manowar: What does that even MEAN?',
      'player: It means I lead at the first corner. You’ll be behind me, and you’ll go too early trying to get past. You’ll be done at the 400.',
      'manowar: Wow. Okay. You’re so mean! I love it. Somebody write that down!',
      'Nobody writes it down. She walks backwards to her position, pointing at you, until a steward turns her around by the shoulders.',
      { do: { rivalry: { manowar: 3 } }, silent: true },
    ],
  },
  {
    id: 'konig.mow.taka.after', pool: 'race:after', once: true, priority: 20, card: false,
    when: { all: [{ lastRace: { race: 'takarazuka-kinen', with: 'manowar' } }, { calYear: 2002 }] },
    title: 'HANSHIN', sub: 'After the Takarazuka',
    beats: [
      { if: { lastRace: { won: true } }, then: [
        'Man O’ War comes to find you before the photographers do. She went at the 600, the way you said she would, and she ran out of road at the 400.',
        'She’s soaked through and red in the face, and she’s grinning.',
        'manowar: You KNEW. You said it in the paddock, and I did it anyway!',
        'player: Yes.',
        'manowar: That was so flashy. That was the flashiest race I’ve ever lost. When’s the next one? The Mainichi Okan? The Arima? Pick one, Bavaria.',
        'player: I don’t pick races for you.',
        'manowar: Then I’ll pick yours!',
        { do: { bond: { manowar: 4 }, rivalry: { manowar: 6 }, ...HEARD } },
      ], else: [
        { if: { lastRace: { lostTo: 'manowar' } }, then: [
          'Man O’ War takes the rail off you at the first corner, and she never gives it back.',
          'She does a lap of the stand on the way in, both arms up, and stops in front of you to do a little bow.',
          'manowar: Takarazuka, baby! I told you. I told EVERYBODY.',
          'You don’t answer. You walk past her to the weighing room, and your boots are loud on the concrete the whole way.',
          'manowar: Hey! Bavaria! I want a rematch anyway!',
          { do: { rivalry: { manowar: 12 }, bond: { manowar: 1 }, m: { worth: -2 } } },
        ], else: [
          'Neither of you won it. Man O’ War catches you on the way to the weighing room, still out of breath.',
          'manowar: That one doesn’t count, okay? Neither of us won, so it doesn’t count.',
          'player: It counts.',
          'manowar: It does NOT count!',
          { do: { rivalry: { manowar: 4 } } },
        ] },
      ] },
    ],
  },
  {
    id: 'konig.mow.ducked', trigger: 'turn', group: 'cohort', priority: 5, card: false,
    when: { all: [TRACEN, { calYear: 2002 }, { turn: { gte: 12, lte: 15 } }, { met: 'manowar' }, { fn: (ctx) => !ranTakarazuka2002(ctx.game) }] },
    title: 'A MAIL', sub: 'Man O’ War, 1:14 a.m.',
    beats: [
      '~ “you DUCKED me”',
      '~ “i had a bedsheet bavaria. forty girls and a BEDSHEET”',
      '~ “arima. december. dont duck that one”',
      { do: { rivalry: { manowar: 5 } } },
    ],
  },

  // Race days with her in the field.
  {
    id: 'konig.mow.trash', trigger: 'race_before', once: false, cooldown: 4, priority: 3, chance: 0.7, card: false,
    when: { all: [{ inField: 'manowar' }, { met: 'manowar' }, { notFlag: 'mowFriend' }] },
    title: 'THE PADDOCK', sub: 'Man O’ War',
    beats: [
      { random: [
        ['Man O’ War walks past your position on the way to hers and taps the rail in front of you twice.', 'manowar: Mine today, Bavaria.', 'player: Your left shoe is untied.', 'She looks down. It isn’t. She points at you all the way into her position.'],
        ['manowar: Hey. Hey, Bavaria. How many people came for you today? I counted. It’s six.', 'player: You counted wrong.', 'manowar: It’s six! And one of them is Caviar!'],
        ['Man O’ War is signing programs over the paddock rail. She sees you come out and signs the next one “I’m gonna beat König,” and hands it back to a little girl.', 'The little girl looks at you and starts to cry.', 'manowar: No! No no no, it’s a joke! It’s a joke, sweetie, look, she’s fine, she’s huge!'],
        ['manowar: You know what your problem is? You never look back.', 'player: Why would I look back?', 'manowar: To see me coming, dumbass!'],
      ] },
      { do: { rivalry: { manowar: 1 } }, silent: true },
    ],
  },
  {
    id: 'konig.mow.trash.friend', trigger: 'race_before', once: false, cooldown: 4, priority: 3, chance: 0.6, card: false,
    when: { all: [{ inField: 'manowar' }, { flag: 'mowFriend' }] },
    title: 'THE PADDOCK', sub: 'Man O’ War',
    beats: [
      { random: [
        ['Man O’ War bumps her fist against yours at the rail.', 'manowar: The 400. Not the 600. I remember.', 'player: We’ll see.'],
        ['manowar: Don’t let me win, okay? If you let me win, I’ll know, and I’ll kill you.', 'player: I won’t let you win.', 'manowar: Good. That’s so good. Okay. I’m gonna go throw up.'],
        ['Man O’ War has drawn a little crown on the back of her hand in pen. She shows it to you.', 'manowar: It’s yours. I’m taking it today.', 'player: It’s smudged.', 'manowar: It’s FINE.'],
      ] },
    ],
  },
  {
    id: 'konig.mow.after', pool: 'race:after', once: false, cooldown: 3, priority: 2, chance: 0.6, card: false,
    when: { all: [{ lastRace: { with: 'manowar' } }, { met: 'manowar' }, TRACEN] },
    title: 'THE WEIGHING ROOM', sub: 'Man O’ War',
    beats: [
      { if: { lastRace: { beat: 'manowar' } }, then: [
        { random: [
          ['Man O’ War doesn’t look at you in the weighing room. She talks to everyone else, very loudly, about her hair.'],
          ['manowar: The 400. I went at the 400 this time.', 'player: You went at the 500.', 'manowar: It FELT like the 400!'],
          ['Man O’ War throws her towel at you on her way past. It’s wet. She doesn’t say anything, and that’s worse than when she does.'],
        ] },
      ], else: [
        { if: { lastRace: { lostTo: 'manowar' } }, then: [
          { random: [
            ['Man O’ War waits for you outside the weighing room so she can walk next to you. She doesn’t say a word about the race. She’s smiling so hard it looks like it hurts.'],
            ['manowar: Hey. Bavaria. Guess who.', 'player: Don’t.', 'manowar: ME. It was me!'],
          ] },
          { do: { rivalry: { manowar: 3 } }, silent: true },
        ], else: [
          'manowar: Neither of us. That’s so embarrassing. Don’t tell anyone.',
        ] },
      ] },
      { do: HEARD, silent: true },
    ],
  },

  // Invitations (castLife.manowar.invites: table, out, new, chess).
  {
    id: 'konig.mow.inv.table', pool: 'invite:manowar:table', once: false, card: false,
    title: 'THE MIDDLE TABLE', sub: 'Dinner',
    beats: [
      'Man O’ War wants you at the middle table tonight.',
      { if: NEWS, then: [
        'She makes you tell the whole table about the {race}, from the start. You do it in four sentences. She makes you do it again, slower, and does the crowd noise herself.',
        'manowar: And THEN?',
        'player: And then I won.',
        'manowar: You’re so bad at this! Everybody clap anyway!',
        'They clap. You keep eating.',
        { do: { m: { renown: 20 } } },
      ], else: [
        { random: [
          ['She’s rating every girl’s hair in the cafeteria out of ten, out loud. She gets to you and squints.', 'manowar: White. Long. Bangs in your eyes. How do you even see? Seven.', 'player: Seven?', 'manowar: You’d be a nine if you got the bangs out of your face.', 'player: I can see fine.', 'You eat the rest of dinner with the bangs where they are.'],
          ['She’s learning Korean this month. She has a workbook open next to her tray and keeps reading phrases at you.', 'manowar: Annyeonghaseyo. That means hello. Say it.', 'player: No.', 'manowar: Say it, Bavaria!', 'player: Annyeong… haseyo.', 'manowar: Your accent is SO bad. Everything you say sounds like a parking ticket.'],
          ['The table is arguing about which of the Tracen first-years is going to be famous. Man O’ War picks three. You pick one, a quiet girl at the end of the window table.', 'manowar: Her? She’s, like, nobody.', 'player: She does her strides after everybody leaves. Every night.', 'Man O’ War looks at the girl for a long time, and then she waves her over to the middle table.'],
        ] },
      ] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'konig.mow.inv.out', pool: 'invite:manowar:out', once: false, cooldown: 2, card: false,
    title: 'OUT', sub: 'Man O’ War',
    beats: [
      'Man O’ War wants you out tonight. She picks the place.',
      { random: [
        ['It’s a bowling alley in Ikebukuro. She bowls with both hands from between her knees and gets a strike, and screams.', 'You bowl properly. Your score is better. She doesn’t look at the screen again for the rest of the night.'],
        ['It’s a karaoke box in Shibuya, a little rented room with a TV and two microphones. She sings three songs in a row and then holds the mic out to you.', 'player: No.', 'manowar: One! Just one. Pick one.', 'You pick a brass-band march with no words. The machine has it, somehow. You stand there for four minutes while the trumpets play, and Man O’ War laughs until she cries.'],
        ['It’s a batting cage under the train tracks in Shinjuku. You hit nineteen out of twenty. She hits six and says the machine hates Americans.', 'manowar: Do another twenty. I wanna see if you miss.', 'You do another twenty. You miss one, and she cheers like she pitched it.'],
      ] },
      { do: FRESH, silent: true },
    ],
  },
  {
    id: 'konig.mow.inv.new', pool: 'invite:manowar:new', once: false, cooldown: 3, card: false,
    title: 'SOMETHING NEW', sub: 'Man O’ War',
    beats: [
      'Man O’ War has a new thing, and she needs you there for it.',
      { if: { notFlag: 'mowChess' }, then: [...CHESS], else: [
        { random: [
          ['It’s a camera, a real one, with film. She takes thirty-six photos of you in the corridor. You don’t smile in any of them.', 'manowar: That’s FINE. That’s your whole thing.'],
          ['It’s roller skates. She falls down twice in the corridor and makes you hold her by the elbow all the way to the stairs and back.', 'manowar: Don’t let go. Don’t you dare let go.', 'You don’t let go.'],
          ['It’s a guitar with five strings. She plays the same three chords for an hour and calls it a song.', 'player: It’s three chords.', 'manowar: It’s three chords and a FEELING, Bavaria.'],
        ] },
        { do: FRESH, silent: true },
      ] },
    ],
  },
  { id: 'konig.mow.inv.chess', pool: 'invite:manowar:chess', once: false, card: false, title: 'CHESS', sub: 'Man O’ War', beats: CHESS },

  // Evenings at hers.
  { id: 'konig.mow.eve.chess', pool: 'evening:manowar', once: false, cooldown: 4, priority: 1, card: false, when: { flag: 'mowChess', gte: 1 }, title: 'CHESS', sub: 'Man O’ War', beats: CHESS },
  {
    id: 'konig.mow.eve.wrestling', pool: 'evening:manowar', once: true, priority: 2, card: false,
    when: { all: [MOW_LIVE, { bond: 'manowar', gte: 15 }] },
    title: 'KŌRAKUEN HALL', sub: 'Saturday night',
    beats: [
      'Man O’ War found your wrestling tapes. Caviar let her in, and she went through the whole shelf.',
      'manowar: You watch WRESTLING? You? Miss “It’s 2,200 meters, nobody needs to come”?',
      'player: Give them back.',
      'manowar: No way. There’s a show at Kōrakuen Hall on Saturday. We’re going. I’m buying.',
      'Kōrakuen Hall is a small, hot room on the fifth floor of a building by Tokyo Dome, with the ring in the middle and the seats right up against it. You’ve only ever seen it on tape.',
      'You call every hold by name before it lands. Man O’ War stops watching the ring after ten minutes and watches you instead.',
      'manowar: You’re smiling.',
      'player: I’m not.',
      'manowar: You’re SMILING, Bavaria. Oh my goddesses. I’m gonna tell everyone.',
      'In the main event a big man gets thrown through the ropes into the second row, two seats from you, and you stand up and yell with everyone else.',
      { do: { flags: { mowWrestling: true, ...FRESH.flags }, bond: { manowar: 6 }, m: { stress: -8 } } },
    ],
  },
  {
    id: 'konig.mow.eve.room', pool: 'evening:manowar', once: false, cooldown: 6, card: false,
    title: 'HER ROOM', sub: 'Man O’ War',
    beats: [
      'Man O’ War wants to hang out in her room.',
      'There’s a box by her door for things she’s done with: a calligraphy brush, roller skates, a Korean workbook with four pages filled in.',
      { random: [
        ['manowar: What do you even do for fun? Back home.', 'player: Chess. Brass bands. Coffee.', 'manowar: That’s three old-man things.', 'player: I roast the beans myself.', 'manowar: That’s FOUR old-man things.'],
        ['manowar: Okay, real question. Who’s your favorite at Tracen? Not me. I know it’s me.', 'player: Nobody.', 'manowar: It’s Caviar.', 'player: Caviar is my roommate.', 'manowar: That’s not a no, Bavaria!'],
        ['She’s on the floor with a magazine, reading you the horoscopes. She does yours twice because she doesn’t like the first one.', 'manowar: “A rival will surprise you.” See? That’s me.', 'player: It says that every week.'],
      ] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'konig.mow.social.track', pool: 'social:manowar', once: false, cooldown: 6, card: false,
    title: 'THE DIRT TRACK', sub: 'Man O’ War',
    beats: [
      'Man O’ War wants to race you on the dirt. Just 600 meters.',
      'manowar: Dirt is my thing. You’re gonna hate it.',
      { check: { stat: 'speed', dc: 820 },
        pass: ['You hate it. You win anyway, by a length, with dirt in your teeth.', 'manowar: That’s ILLEGAL. You’re not allowed to be good on dirt!', { do: { stats: { speed: 3, strength: 2 }, rivalry: { manowar: 2 } } }],
        fail: ['She’s gone at the 200 and you never see her again. She waits at the line with her hands on her hips.', 'manowar: Dirt, Bavaria. It’s a whole different thing. Welcome to America.', { do: { stats: { strength: 3 }, bond: { manowar: 2 } } }] },
      { do: HEARD, silent: true },
    ],
  },

  // Dropped, and back.
  {
    id: 'konig.mow.drop', trigger: 'turn', once: false, cooldown: 8, priority: 25, card: false,
    when: { all: [MOW, { flag: 'mowBored', gte: 3 }, { flag: 'mowNews', lt: 1 }, { notFlag: 'mowDropped' }, { notFlag: 'mowFriend' }] },
    title: 'THE MIDDLE TABLE', sub: 'Lunch',
    beats: [
      'Man O’ War has given your seat at the middle table to a first-year from Kentucky.',
      'You didn’t sit there much. It still bothers you, more than it should.',
      'In the corridor she walks past you with two girls you don’t know and says “hey, Bavaria” without slowing down.',
      { do: { flags: { mowDropped: true, mowBored: 0, mowNews: 0 }, bond: { manowar: -10 } } },
    ],
  },
  {
    id: 'konig.mow.back', pool: 'race:after', once: false, priority: 19, card: false,
    when: { all: [{ flag: 'mowDropped' }, { lastRace: { won: true, graded: true } }, { met: 'manowar' }, TRACEN] },
    title: 'THE WEIGHING ROOM', sub: 'Man O’ War',
    beats: [
      'Man O’ War is waiting outside the weighing room. She’s holding a towel, and she didn’t bring it for you, and she gives it to you anyway.',
      'manowar: Okay. OKAY. That was flashy. I take it back.',
      'player: Take what back?',
      'manowar: Everything! The middle table, tomorrow. Your seat’s yours. I’ll move the Kentucky girl.',
      { do: { flags: { mowDropped: false, mowBored: 0, mowNews: 0 }, bond: { manowar: 6 } } },
    ],
  },

  // The turn: after she's lost to König enough times, she gets it.
  {
    id: 'konig.mow.turn', pool: 'race:after', once: true, priority: 21,
    when: { all: [TRACEN, { lastRace: { beat: 'manowar' } }, { bond: 'manowar', gte: 20 }, { notFlag: 'mowFriend' }, { notFlag: 'mowDropped' }, { calYear: { gte: 2003 } }, { fn: (ctx) => mowBeaten(ctx.game) >= 2 }] },
    title: 'THE CAR PARK', sub: 'After the race',
    beats: [
      'Man O’ War finds you in the car park after the race, by the Tracen bus. She’s still in her silks, and she hasn’t said a word to anyone since the line, which for her is a very long time.',
      'manowar: How many times is that now?',
      'player: You know how many.',
      'manowar: Yeah. I know.',
      'She sits down on the bus step. Her tail is flat on the ground and her ears are back.',
      'manowar: I used to think you were doing it to me. Like every race, you’re up there going “fuck Man O’ War in particular.” I hated you so much for it, dude. It was great.',
      'player: I wasn’t thinking about you.',
      'manowar: I KNOW! That’s the thing!',
      'She stands back up.',
      'manowar: I finally understand it! You’re not fighting me. Nobody is. You’re fighting for you. You have your own goal! Your honor, was it? I want you to gain that. You’re a monster on the damned track, nobody can compare. But I won’t let you gain it easily..!',
      'player: Good.',
      'manowar: Good? That’s it? I gave you a whole SPEECH, Bavaria.',
      { prompt: 'She’s waiting for more.', choice: [
        { text: '“You’re the one I look back for.”', do: { bond: { manowar: 8 }, m: { worth: 2 } },
          then: ['player: In Japan you’re the only one I look back for. At the 400. Every time.', 'Man O’ War stares at you with her mouth open. Then she throws her arms around your neck, which means she has to jump.', 'manowar: That’s the nicest thing anybody’s ever said to me!', 'player: Get off.'] },
        { text: '“Then stop going at the 600.”', do: { bond: { manowar: 5 }, stats: { intelligence: 3 } },
          then: ['player: Then stop going at the 600. You go too early, every time. If you went at the 400, I’d have to look back.', 'manowar: Are you coaching me? Right now?', 'player: Yes.', 'manowar: That’s so weird. Okay. The 400. Shit. Okay.'] },
        { text: 'Get on the bus.', do: { bond: { manowar: 3 } },
          then: ['You get on the bus. She sits down next to you without asking and talks the whole way back to Fuchū, and you let her.'] },
      ] },
      { do: { flags: { mowFriend: true, mowBored: 0, mowNews: 0 }, rivalry: { manowar: -10 } }, silent: true },
    ],
  },
  // …or, if they never race enough, she gets there anyway.
  {
    id: 'konig.mow.eve.friend', pool: 'evening:manowar', once: true, priority: 5,
    when: { all: [MOW_LIVE, { bond: 'manowar', gte: 45 }, { notFlag: 'mowFriend' }, { calYear: { gte: 2003 } }] },
    title: 'HER ROOM', sub: 'Man O’ War',
    beats: [
      'Man O’ War wants to talk, for real, she says. You go up to her room.',
      'The box by her door is full again: a camera, the roller skates, the guitar with five strings. The chessboard is on her desk.',
      'manowar: I keep waiting to get bored of you. That’s what happens. I get bored of everybody, and then I give their seat away, and I don’t even feel bad.',
      'manowar: You’re SO boring, Bavaria. You eat the same breakfast every day. You go to bed at nine. You sleep with a fan on. And I can’t get bored of you, and it’s driving me crazy.',
      'player: That’s not my problem.',
      'manowar: It IS your problem!',
      'She picks the board up off the desk and puts it on the bed between you.',
      'manowar: Teach me the one where you give up the bishop. The stupid one.',
      'player: It isn’t stupid. It’s a sacrifice.',
      'manowar: Teach me the stupid sacrifice, then.',
      'You teach her. You’re still at it when the dorm mother bangs on the door for lights out.',
      { do: { flags: { mowFriend: true, mowBored: 0, mowNews: 0 }, bond: { manowar: 5 }, rivalry: { manowar: -6 } } },
    ],
  },

  // Her crisis (crises: kmow_loss): off the board in a G1.
  {
    id: 'konig.mow.crisis',
    title: 'OFF THE BOARD', sub: 'The dirt track, after dark',
    beats: [
      (ctx) => {
        const r = (ctx.game.state.lastCastResults || []).find((x) => x.id === 'manowar' && x.grade === 'G1');
        return [r ? `Man O’ War finished ${r.place}th in the ${r.race}, nowhere near the top three. It’s on page six of the racing paper.` : 'Man O’ War finished off the board in a G1, nowhere near the top three. It’s on page six of the racing paper.'];
      },
      'She isn’t at the middle table at dinner. The girls at it are talking about her in a voice she wouldn’t like.',
      'You find her on the dirt track after dark, running the back straight alone. No stopwatch, nobody on the rail.',
      'manowar: Don’t. I watched it back already.',
      'player: I didn’t say anything.',
      'manowar: You were gonna say something about the 600.',
      'player: I was.',
      'manowar: You know what they said at the table? “She’s kind of over.” Like I’m a… a song! A song you listen to too much! And they’re right, that’s what I DO, I drop people when they get boring. So what happens when it’s me, Bavaria? Huh? What happens then?',
      { prompt: 'She’s waiting for you to say something.', choice: [
        { text: 'Tell her what went wrong in the race.', check: { stat: 'intelligence', dc: 650 },
          pass: ['player: You were third at the 800 and you went. You led at the 400 and you were empty at the 200. It was the pace. It wasn’t you. Your legs are fine.', 'manowar: …The pace.', 'player: The pace.', 'She wipes her face on her sleeve and makes you say the splits again, all of them.', { do: { bond: { manowar: 6 }, castMood: { manowar: 2 } } }],
          fail: ['You start on the splits and get the 800 wrong. She corrects you, and then she’s crying.', 'manowar: You don’t even know. Nobody even watched it.', { do: { bond: { manowar: 2 } } }] },
        { text: 'Run the back straight with her.', do: { bond: { manowar: 5 }, stats: { stamina: 3 }, castStress: { manowar: -15 } },
          then: ['Four laps. She tries to talk on the second and gives up. On the third she’s crying, wiping her face with her wrist without slowing down.', 'On the fourth you let her lead. You don’t say so. She throws both arms up at the empty stand anyway, and lies down flat in the dirt.'] },
        { text: '“You were never boring.”', req: { meter: 'worth', gte: 30 }, hide: true, do: { bond: { manowar: 8 }, m: { worth: 2 }, castMood: { manowar: 2 } },
          then: ['player: I’ve watched every race you’ve run since the Takarazuka. Every one, twice. I don’t watch boring people. I don’t have the time.', 'She stops wiping her face and just looks at you.', 'manowar: That’s… That’s the weirdest nice thing anyone’s ever said to me.', 'manowar: Thanks, Bavaria. Really.'] },
      ] },
      'At lunch the next day she’s back at the middle table, louder than anyone, and she points at the empty seat with her chopsticks until you sit in it.',
      { do: { flags: { mowBored: 0, mowNews: 0 }, castStress: { manowar: -10 } }, silent: true },
    ],
  },
  {
    id: 'konig.mow.crisis.missed',
    title: 'THE MIDDLE TABLE', card: false,
    beats: [
      'You hear it from Caviar, a week late.',
      'Man O’ War finished off the board in a G1. She hasn’t been to the middle table since. Somebody saw her in the second-floor bathroom cutting her own hair with nail scissors.',
      'On Monday she’s back at the table with her hair chopped short above her ears. Half the faces around her are new, and she doesn’t look over at you.',
      { do: { castMood: { manowar: -1 }, m: { stress: 2 } }, silent: true },
    ],
  },

  // After Mother.
  {
    id: 'konig.mow.condolence', trigger: 'turn', group: 'cohort', priority: 7,
    when: { all: [{ flag: 'motherDead' }, MOW_LIVE, { bond: 'manowar', gte: 20 }, { calYear: 2003 }, { turn: { gte: 17 } }] },
    title: 'ROOM 216', sub: 'Man O’ War',
    beats: [
      'Man O’ War is waiting outside your door when you get back from training. She’s holding a box.',
      'manowar: Hey. Hey, Bavaria.',
      'manowar: I don’t know what you say. For this. Back home you bring a casserole, but I can’t cook, and you’d hate it anyway.',
      'player: You don’t have to say anything.',
      'manowar: I know! I know. I’m gonna anyway, though, ’cause I’m me.',
      'manowar: I’m sorry about your mom. That fucking sucks. That’s it. That’s the whole thing I had.',
      'She pushes the box into your hands. It’s a fan, the newest one from the electronics shops in Akihabara, with three speeds and a remote.',
      'manowar: Caviar said you can’t sleep without one. The guy said this is the quietest one in Japan. I made him turn them all on to check.',
      { prompt: 'The box is heavier than it looks.', choice: [
        { text: '“Thank you.”', do: { bond: { manowar: 6 }, m: { worth: 1 } },
          then: ['player: Thank you.', 'It comes out quiet. She hears it anyway, and for once she doesn’t say anything back. She nods, and goes.'] },
        { text: '“My fan is fine.”', do: { bond: { manowar: 4 } },
          then: ['player: My fan is fine.', 'manowar: Your fan sounds like a lawnmower. Caviar told me. Use the new one.', 'You use the new one that night. It is quieter. You sleep four hours, which is more than you have since the fax.'] },
      ] },
      { do: { flags: { mowFan: true } }, silent: true },
    ],
  },

  // The end of 2004: she's going home to America.
  {
    id: 'konig.mow.goodbye', trigger: 'turn', group: 'cohort', priority: 8,
    when: { all: [MOW_LIVE, { calYear: 2004 }, { turn: { gte: 21 } }, { any: [{ flag: 'mowFriend' }, { bond: 'manowar', gte: 30 }] }] },
    title: 'THE MIDDLE TABLE', sub: 'The last week',
    beats: [
      'Man O’ War is going back to America in January. Riddle’s Faraway wants her home for the spring.',
      'She tells the whole cafeteria standing on the bench, and then she gets down and comes over to your table.',
      'manowar: Bavaria. Come race me in America.',
      'player: I can’t. I have the house.',
      'manowar: You and your house! Okay. Then I’ll come to Europe. The Arc. I’ll take the rail off you in FRANCE.',
      'player: You’ll go at the 600.',
      'manowar: I go at the 400 now, dumbass. You taught me.',
      { if: { flag: 'mowFriend' }, then: [
        'She hugs you in front of the whole cafeteria. You let her, for about three seconds, and she lets go before you have to say anything.',
        'manowar: You’re my best rival. Don’t tell the Kentucky girl.',
      ], else: [
        'She holds out her hand, the way she did the first week. You shake it, once, hard.',
        'manowar: See you at the Arc.',
      ] },
      { do: { flags: { mowGoodbye: true }, bond: { manowar: 4 } } },
    ],
  },

  // After the Program: postcards from Kentucky.
  {
    id: 'konig.mow.card1', trigger: 'turn', group: 'cohort', priority: 3, card: false,
    when: { all: [HOME, { calYear: 2005 }, { turn: { gte: 6, lte: 10 } }, { flag: 'mowGoodbye' }] },
    title: 'A POSTCARD', sub: 'Kentucky',
    beats: [
      'A postcard from Kentucky. A picture of a white fence and a lot of grass on the front, and Man O’ War’s purple gel pen on the back.',
      '~ “hey bavaria. won my first race back. went at the 400. it WORKED. dont be smug. MOW”',
      { do: { m: { stress: -3 }, bond: { manowar: 2 } } },
    ],
  },
  {
    id: 'konig.mow.card2', trigger: 'turn', group: 'cohort', priority: 3, card: false,
    when: { all: [HOME, { calYear: { gte: 2005 } }, { month: [10, 11] }, { seen: 'konig.mow.card1' }, { flag: 'mowFriend' }] },
    title: 'A POSTCARD', sub: 'New York',
    beats: [
      'Another postcard from Man O’ War, from New York this time.',
      '~ “i learned the stupid sacrifice properly. beat a guy in central park for 20 bucks. he cried. miss u. dont tell anyone i said that. MOW”',
      { do: { m: { stress: -3, worth: 1 } } },
    ],
  },
];

// ───────────────────────── Khan, Flight, Flora ─────────────────────────

const COHORT_EVENTS = [
  // Khan
  {
    id: 'konig.cohort.khan.meet', trigger: 'turn', group: 'cohort', priority: 5, chance: 0.6,
    when: { all: [TRACEN, { calYear: 2002 }, { turn: { gte: 1, lte: 8 } }, { not: { met: 'khan' } }] },
    title: 'DORMITORY B', sub: 'Five in the morning',
    beats: [
      'At five in the morning, two doors down, somebody starts beating a drum.',
      'Three booms, then three more. Caviar sits up in bed with her lamp still on and her hair all over her face.',
      'caviar: W-What is that? Is it a fire? Is it a drill thing?',
      'player: It’s a drum.',
      'You’ve been up since half past four. You go and knock on 214 with one boot laced.',
      'The girl who opens the door is small and dark-haired, with a rosary of wooden beads around her wrist and a drum the size of a dinner plate under her arm.',
      'khan: Good morning! Agnes Khan! You’re the tall one. Zugzwang König, Seat 1, the pale tower from Bavaria!',
      'player: It’s five o’clock.',
      'khan: It is! The three goddesses wake at five, and so do the faithful, and so, from today, do you. You’re welcome!',
      'Behind her, the other bed has the blanket pulled up over somebody’s head. You don’t look at it.',
      'player: My roommate thinks it’s a fire.',
      'khan: Then she’s awake, and her heart is beating, and that’s a gift! Some girls died in their sleep last night, you know. Not here. Somewhere.',
      { do: { meet: ['khan'] }, silent: true },
      { prompt: 'She’s still holding the drum.', choice: [
        { text: '“Do it at six.”', do: { rivalry: { khan: 3 } },
          then: ['khan: Six! The goddesses don’t take requests, my enormous friend.', 'She shuts the door. A minute later the drum starts again, from further inside the room.'] },
        { text: 'Take the drum.', check: { stat: 'strength', dc: 500 },
          pass: ['You take it off her. She’s so surprised she lets you.', 'khan: Thief! Heathen! Oh, you have quick hands. Fine. FINE! Keep it till six!', 'She shuts the door. At six there’s a knock, and she holds her hands out for it without a word.', { do: { bond: { khan: 3 }, rivalry: { khan: 2 } } }],
          fail: ['You get one hand on it. She holds on with both arms and looks up at you, delighted.', 'khan: You’ll have to kill me for it, tall one. People have tried.', { do: { rivalry: { khan: 4 } } }] },
        { text: 'Go back to bed.', do: { bond: { khan: 1 } },
          then: ['You go back and lace the other boot. Caviar is still sitting up with the blanket around her shoulders.', 'caviar: Is that going to happen every day?', 'player: Yes.'] },
      ] },
    ],
  },
  {
    id: 'konig.cohort.khan.prayer', pool: 'invite:khan:prayer', once: false, cooldown: 4, card: false,
    title: 'ROOM 214', sub: 'Evening prayer',
    beats: [
      'Khan wants you at evening prayer.',
      'She has a shelf over her bed with three small wooden goddesses on it, incense, a bowl of milk, and a dish with something dark dried in the bottom.',
      { random: [
        ['khan: Kneel. You don’t have to believe. You just have to kneel and stay quiet, and you’re good at quiet.', 'You kneel. She prays out loud for twenty minutes: for Dorm B, for a girl in Mongolia, for your next race, and for something terrible to happen to anyone who beats you.', 'player: That last part.', 'khan: It’s a small something! A small terrible something.'],
        ['khan: I fasted two days for your last race. I fainted in the bath on the second one. Flora found me. Was it worth it? Did you win?', 'player: I won.', 'khan: Then it was worth it! Kneel with me, quickly, I have to tell the goddesses I’m eating again.'],
        ['She opens her palm with a sewing needle, quick and practiced, and lets three drops fall into the dish.', 'khan: One for each of them. And a fourth for you, tall one, because nobody prays for you. I asked around.', 'player: Nobody needs to.', 'She squeezes out the fourth drop anyway, wraps her hand in a handkerchief, and goes on praying.'],
      ] },
      { do: { m: { stress: -4 } }, silent: true },
    ],
  },
  {
    id: 'konig.cohort.khan.eve.luft', pool: 'evening:khan', once: true, priority: 2, card: false,
    when: { all: [{ met: 'luft' }, { bond: 'khan', gte: 15 }, TRACEN] },
    title: 'ROOM 214', sub: 'Khan',
    beats: [
      'Khan wants to talk about your sister. Lüft’s at the track, so she says it’s safe.',
      'khan: She’s mine, you know. Not like that! Mine to look after. The goddesses put her in my room on purpose, and I don’t argue with them.',
      'khan: So listen to me, tall one, because I’ll only say it once. If your house ever touches her again, I will find whoever did it and break their bones and bleed them on that shelf, and I won’t be sorry, and I’ll sleep very well after.',
      'player: Good.',
      'khan: …Good?',
      'player: Is she eating?',
      'khan: Mostly rice. She hates the fish, so I make her eat the fish.',
      'player: Good.',
      'Khan looks at you for a while with her head on one side. Then she pats your knee, twice, which nobody has done since you were small, and turns back to her shelf to pray.',
      { do: { bond: { khan: 4 }, rivalry: { khan: -2 } } },
    ],
  },
  {
    id: 'konig.cohort.khan.eve.drum', pool: 'evening:khan', once: false, cooldown: 6, card: false,
    title: 'ROOM 214', sub: 'Khan',
    beats: [
      'You go to 214 to ask Khan about the drum.',
      { random: [
        ['khan: It’s goat skin, stretched over a hoop of birch. My grandmother made it. If you knock it off the shelf, I’ll have to kill you, and I like you, so don’t.', 'player: I’m not going to touch it.', 'khan: Everybody says that, and then they touch it.'],
        ['khan: You want me to drum quieter. Everybody wants me to drum quieter. Lüft wants me to drum quieter, and for her, I do, because her ears hurt.', 'khan: But you have the ears of a stone wall, Zugzwang. You don’t need quieter. You need louder. Your soul is asleep.', 'player: My roommate needs quieter.', 'khan: …That’s fair. For the timid one, a little quieter.'],
      ] },
    ],
  },

  // Flight
  {
    id: 'konig.cohort.flight.meet', trigger: 'turn', group: 'cohort', priority: 4, chance: 0.5,
    when: { all: [TRACEN, { calYear: 2002 }, { turn: { gte: 2, lte: 10 } }, { not: { met: 'flight' } }] },
    title: 'DORMITORY B', sub: 'The corridor',
    beats: [
      'Agnes Flight wants to look at your boots.',
      'She stops you in the corridor, a small girl in overalls with a pencil behind each ear, and points at your feet.',
      'flight: Those are steel. The soles. I can hear them through two walls. How much do they weigh?',
      'player: Four hundred grams each.',
      'flight: You TRAIN in those?',
      'player: Every day.',
      'flight: That’s insane. That’s… okay, for the calves it’s actually kind of smart, but it’s insane. Can I borrow one? One day. I’ll give it back. I want to see how they set the plate.',
      { do: { meet: ['flight'] }, silent: true },
      { prompt: 'She’s already crouched down at your feet.', choice: [
        { text: 'Take one off and give it to her.', do: { bond: { flight: 5 }, flags: { kflightBoot: true } },
          then: ['You unlace the left boot and hand it down. She holds it in both hands.', 'flight: Oh. Oh, it’s riveted. Who rivets a boot? That’s so stupid. That’s so good.', 'You walk back to your room with one boot on. The boot comes back the next morning, cleaned, with a note inside that says “412 g.”'] },
        { text: '“No.”', do: { rivalry: { flight: 2 } },
          then: ['flight: Fine. I didn’t want it. I was just asking.', 'She goes back into her room and shuts the door, harder than she needs to.'] },
      ] },
    ],
  },
  {
    id: 'konig.cohort.flight.workshop', pool: 'invite:flight:workshop', once: false, cooldown: 4, card: false,
    title: 'THE WORKSHOP', sub: 'Agnes Flight',
    beats: [
      'Flight wants you to hold something in her workshop. She says it’ll take ten minutes.',
      'Half her room is an aircraft workshop: a long table, a vice, sheets of balsa, a glider wing that runs from the window to the bed.',
      { random: [
        ['flight: Hold that spar. No, flat. Flat! Don’t breathe on it.', 'You hold the spar flat for forty minutes while the glue sets. She talks the whole time about rib spacing and doesn’t look at you once.', 'flight: You held it straight. Nobody holds it straight. Khan holds it like it’s a snake.', 'player: It’s a stick.', 'flight: It’s a SPAR.'],
        ['flight: You’re tall. Stand there. Hold the wingtip up as high as you can.', 'You hold it up. She walks around it three times with a level.', 'flight: Okay. Okay. It twists. I knew it twisted. I just needed somebody tall enough to prove it.', 'She sits down on the floor and starts sketching, and forgets you’re there. You put the wingtip down very carefully and go.'],
      ] },
      { do: { stats: { intelligence: 3 } }, silent: true },
    ],
  },
  {
    id: 'konig.cohort.flight.eve', pool: 'evening:flight', once: true, priority: 1, card: false,
    when: { bond: 'flight', gte: 15 },
    title: 'THE WORKSHOP', sub: 'Agnes Flight',
    beats: [
      'Flight let you in, and then she says she’s busy.',
      'flight: You can stay. If you want. You don’t have to talk.',
      'You sit on her bed and watch her sand a rib for an hour. Then she puts the sandpaper down.',
      'flight: Do you ever think your sister is better than you?',
      'player: No.',
      'flight: Just no?',
      'player: She’s faster in the last 200. I’m faster everywhere else. That’s two different things.',
      'flight: Tachyon’s smarter than me. Flora’s nicer than me. And I’m the one who builds planes in her room so nobody comes in.',
      'flight: …You came in.',
      'player: You asked me to hold a stick.',
      'flight: It’s a SPAR. Get out. No, you can stay. Hand me the sandpaper.',
      { do: { bond: { flight: 5 } } },
    ],
  },

  // Flora
  {
    id: 'konig.cohort.flora.meet', trigger: 'turn', group: 'cohort', priority: 4, chance: 0.5,
    when: { all: [TRACEN, { calYear: 2002 }, { turn: { gte: 1, lte: 10 } }, { not: { met: 'flora' } }] },
    title: 'THE GREENHOUSE', sub: 'Before dawn',
    beats: [
      'Somebody is up before you.',
      'At half past four the light’s already on in the little greenhouse behind Dorm B. A tall girl in rubber boots is watering trays of seedlings with a can, talking to them under her breath.',
      'flora: Oh! You’re up..! Nobody’s up. Sit, sit. Mind the trowel.',
      'player: I’m going running.',
      'flora: At four-thirty? Hell, I thought I was the only one. I’m Flora. Agnes Flora. Second floor, the room with all the pots.',
      'player: König.',
      'flora: I know, hon. Everyone knows. You’re in with Caviar, aren’t you? Is she sleeping? She looked so scared on the first day.',
      'player: She sleeps with the lamp on.',
      'flora: That’s fine. That’s allowed. Here.',
      'She hands you a sprig of something from one of the trays. It smells sharp and green.',
      'flora: Rosemary. Put it on your windowsill. It’ll grow if you remember to water it, and it won’t die if you don’t. It’s very forgiving.',
      { do: { meet: ['flora'], bond: { flora: 4 } } },
    ],
  },
  {
    id: 'konig.cohort.flora.greenhouse', pool: 'invite:flora:greenhouse', once: false, cooldown: 4, card: false,
    title: 'THE GREENHOUSE', sub: 'Agnes Flora',
    beats: [
      'Flora wants to hang out. She’s in the greenhouse.',
      { random: [
        ['She’s repotting tomatoes, and she gives you a trowel and a tray and doesn’t ask if you want to.', 'flora: Gently. Like you’re tying a shoelace. You tie your boots like you’re strangling them, sweetheart, I’ve seen you.', 'player: They stay tied.'],
        ['flora: Can I ask you something? About coffee? Do the beans grow on a tree or a bush?', 'player: A shrub. It’s a cherry. The bean is the seed.', 'flora: A CHERRY! I’ve got a seed catalog with one in it. Hell, I’m ordering it. Will you tell me when it’s ready to roast?', 'player: That takes four years.', 'flora: Then you’d better stay four years..!'],
        ['She’s sitting on an upturned bucket, not doing anything, which isn’t like her.', 'flora: Tachyon didn’t call again. Flight hasn’t eaten since Tuesday. Khan fainted in the bath. I’m just tired, hon. Sit with me a minute.', 'You sit on the other bucket. She doesn’t talk for a while, and neither do you.'],
      ] },
      { do: { m: { stress: -5 } }, silent: true },
    ],
  },
  {
    id: 'konig.cohort.flora.eve', pool: 'evening:flora', once: true, priority: 1, card: false,
    when: { all: [{ bond: 'flora', gte: 15 }, { met: 'luft' }] },
    title: 'THE GREENHOUSE', sub: 'Agnes Flora',
    beats: [
      'Flora wants to tell you something, she says, but you have to promise not to be weird about it.',
      'flora: Your sister comes in here. In the afternoons, after training. She sits in the back corner by the herbs, where it’s quiet, and she doesn’t say anything, and I don’t either.',
      'flora: I just thought you’d want to know where she goes. That’s all. You look for her at dinner. I’ve seen you.',
      'player: I don’t look for her.',
      'flora: Okay, sweetheart.',
      'player: Does she look well?',
      'flora: She looks tired. You both do. You’ve got the same face when you’re tired, did you know that? The exact same face.',
      { do: { bond: { flora: 4 } } },
    ],
  },
  {
    id: 'konig.cohort.flora.bye', trigger: 'turn', group: 'cohort', priority: 6,
    when: { all: [TRACEN, { calYear: 2003 }, { turn: { gte: 22 } }, { met: 'flora' }, { bond: 'flora', gte: 15 }] },
    title: 'THE GREENHOUSE', sub: 'The last week',
    beats: [
      'Flora is leaving after Christmas. Her aunt has a plant nursery in Chiba, and she’s going to work there. She’s done racing.',
      'The greenhouse is half empty. She’s giving the plants away, one at a time, to whoever comes by.',
      'flora: You get the coffee tree, hon. It’s only this big, and it’ll be four years before it does anything, but you’re patient.',
      'player: I don’t know how to grow a tree.',
      'flora: Water it on Mondays. Keep it out of the wind. Talk to it a little. Okay, don’t talk to it, you’d hate that.',
      'flora: And look after your sister. Hell, look after yourself first. You never do.',
      'She hugs you, and she has to stand on the bucket to do it properly.',
      { do: { bond: { flora: 5 }, m: { stress: -4 } } },
    ],
  },
];

// ───────────────────────── canon cameos (pool 'canon') ─────────────────────────
const CANON = [
  canon({
    id: 'konig.canon.teio.age', when: TRACEN, title: 'THE CAFETERIA', sub: 'Overheard',
    beats: [
      'Two girls at the next table are arguing about the student council president.',
      '~ “She’s twenty-two. My sister was in her year.”',
      '~ “No way. She’s staying till the Program works. She told the board she’d chain herself to the gate.”',
      '~ “That’s the same thing!”',
    ],
  }),
  canon({
    id: 'konig.canon.teio.honey', when: { all: [TRACEN, LOST] }, title: 'THE VENDING MACHINE', sub: 'By the gym',
    beats: [
      'The vending machine by the gym sells a honey lemon drink that’s always sold out. Tokai Teio buys the last two.',
      'teio: Here. You looked like you lost.',
      'player: I did lose.',
      'teio: Yeah, I watched. Drink it. Honey fixes like, forty percent of things.',
      'player: Which forty percent?',
      'teio: Not the losing part. Drink it, it’s getting warm!',
      'She’s already walking off, drinking hers.',
      { do: { m: { stress: -5 } } },
    ],
  }),
  canon({
    id: 'konig.canon.teio.arima', priority: 1, when: { all: [TRACEN, { calYear: 2003 }, { month: 12 }] }, title: 'THE COMMON ROOM', sub: 'Ten years ago this week',
    beats: [
      'The TV in the common room is showing the 1993 Arima Kinen. Ten years ago this week, Tokai Teio came back from a year off with a broken leg and won it.',
      'Teio is on the back row with her arms crossed, telling the first-years what happens next. Then she stops talking for the last 200 meters.',
      '~ “Are you crying, President?”',
      'teio: No!',
    ],
  }),
  canon({
    id: 'konig.canon.teio.steps', when: { all: [HOME, { calYear: 2005 }, { month: [3, 4, 5] }] }, title: PAPER, sub: 'From Japan, a week late',
    beats: [
      'Linder has the Japanese racing paper sent to the Institute. It comes a week late, by post.',
      '~ TRACEN STUDENT COUNCIL: TOKAI TEIO STEPS DOWN',
      'She leaves the post to Kitasan Black, a third-year who once got Teio’s autograph on a festival fan and still has it.',
      'Asked what she’ll do now, Teio said: “Sleep!”',
    ],
  }),
  canon({
    id: 'konig.canon.jungle.fuji', when: TRACEN, title: 'THE TRACK RAIL', sub: 'Overheard',
    beats: [
      '~ “Watch. Watch Pocket when Fuji goes by.”',
      'Fuji Kiseki walks past the rail and waves. Jungle Pocket straightens up, waves back with her whole arm, and says “Good afternoon!” like a first-year.',
      '~ “Every time.”',
    ],
  }),
  canon({
    id: 'konig.canon.zenith.back', when: { all: [TRACEN, { calYear: 2002 }] }, title: 'THE INDOOR TRACK', sub: 'Overheard',
    beats: [
      'Somebody has screwed a new sign onto the old storeroom by the indoor track: TEAM ZENITH.',
      '~ “Zenith? That was Kashimoto’s team. They never even trained together.”',
      '~ “Bitter Glasse was on it. Now she’s the trainer.”',
      '~ “Oh, goddesses. She’s going to make everyone cry.”',
    ],
  }),
  canon({
    id: 'konig.canon.zenith.calls', when: { all: [TRACEN, { calYear: 2003 }, { seen: 'konig.canon.zenith.back' }] }, title: 'THE CAFETERIA', sub: 'Overheard',
    beats: [
      '~ “Cocon got Zenith a shoe sponsor. She called like, forty companies off the office phone.”',
      '~ “Forty?”',
      '~ “Thirty-nine said no. She called one of them back and yelled at him.”',
      '~ “Yeesh.”',
    ],
  }),
  canon({
    id: 'konig.canon.zenith.eat', when: { all: [TRACEN, { seen: 'konig.canon.zenith.back' }] }, title: 'THE CAFETERIA', sub: 'Team Zenith’s table',
    beats: [
      'Little Cocon, Team Zenith’s assistant, has sponsor forms spread over her tray instead of lunch. Her trainer, Bitter Glasse, sits down across from her.',
      'glasse: Coco’. Eat your rice.',
      'cocon: Not hungry. I have the sponsor forms.',
      'glasse: You had one granola bar at six. I saw, Coco’! Eat.',
      'Glasse’s chopsticks wander over to Cocon’s tray and take a piece of her karaage.',
      'cocon: Are you eating my lunch while you tell me to eat my lunch?',
      'glasse: I’m helping!',
    ],
  }),
  canon({
    id: 'konig.canon.journey.raid', when: TRACEN, title: PAPER, sub: 'City news',
    beats: [
      '~ POLICE SEARCH SHINJUKU TRAVEL AGENCY',
      'Officers spent nine hours at the offices of Journey Travel on Tuesday. No one was charged.',
      'The agency’s director, Dream Journey, a former Arima Kinen winner, thanked the officers for their thoroughness and gave no other comment publicly.',
    ],
  }),
  canon({
    id: 'konig.canon.director.fan', when: TRACEN, title: 'ASSEMBLY', sub: 'The great hall',
    beats: [
      { random: [
        ['The Director snaps open her paper fan at assembly. One word, brushed on in black: PERSEVERE.'],
        ['The Director snaps open her paper fan at assembly. One word, brushed on in black: RECOVER.'],
        ['The Director snaps open her paper fan at assembly. One word, brushed on in black: BRAVO.'],
        ['The Director snaps open her paper fan at assembly. One word, brushed on in black: BUDGET.'],
      ] },
      'director: Aha! Good morning! That’s the word today. Take it with you!',
    ],
  }),
  canon({
    id: 'konig.canon.director.cat', when: TRACEN, title: 'THE DIRECTOR’S OFFICE', sub: 'A form to sign',
    beats: [
      'You’re sent up to the Director’s office to sign a form.',
      'There’s a white cat asleep on the Director’s hat, up on the coat stand.',
      'player: There’s a cat on your hat.',
      'director: Heavens, I know! It’s the academy’s cat, dearie. It just likes my hat. Sign there, Ms. Germany. And there!',
    ],
  }),
  canon({
    id: 'konig.canon.tazuna.heels', when: TRACEN, title: 'THE CAFETERIA', sub: 'Overheard',
    beats: [
      '~ “A first-year tried to run off after lights out. Tazuna caught her at the gate.”',
      '~ “In the car?”',
      '~ “On foot. In her work shoes. She wasn’t even breathing hard.”',
      '~ “…Was Tazuna a runner?”',
      '~ “Nobody knows.”',
    ],
  }),
  canon({
    id: 'konig.canon.opera.doto', when: { all: [TRACEN, { calYear: 2002 }] }, title: PAPER, sub: 'Academies',
    beats: [
      '~ OPERA O ACADEMY NAMES HEAD INSTRUCTOR',
      'Meisho Doto, who finished second to T.M. Opera O five times, will run the academy’s training. She told the paper she was “not worthy” four times in a short interview.',
    ],
  }),
  canon({
    id: 'konig.canon.opera.debut', when: { all: [HOME, { calYear: { gte: 2005 } }, { seen: 'news.opera' }] }, title: PAPER, sub: 'From Japan, a week late',
    beats: [
      '~ OPERA O ACADEMY: FIRST DEBUT AT LAST',
      'The academy’s first runner finished ninth of twelve in a maiden race at Hanshin on Sunday.',
      'T.M. Opera O called it “the overture” and spoke to the press for forty minutes.',
    ],
  }),
  canon({
    id: 'konig.canon.farm.decade', when: { all: [LIVE, { calYear: 2004 }] }, title: PAPER, sub: 'The weekend supplement',
    beats: [
      '~ “THE BEST OF THE DECADE?” WE ASKED THE GREATS',
      'Daiwa Scarlet named herself. Asked again, she named Vodka, then took it back, then named herself.',
      'Vodka named Daiwa Scarlet, and then would not answer anything else.',
    ],
  }),
  canon({
    id: 'konig.canon.gentildonna.epee', when: { all: [LIVE, { calYear: 2003 }, { seen: 'news.gentildonna' }] }, title: PAPER, sub: 'Other sports',
    beats: [
      '~ GENTILDONNA WINS NATIONAL ÉPÉE TITLE',
      'It was her first season. She has already withdrawn from next year’s championship and taken up rock climbing.',
    ],
  }),
  canon({
    id: 'konig.canon.gentildonna.chess', when: { all: [LIVE, { calYear: { gte: 2004 } }] }, title: PAPER, sub: 'Other sports',
    beats: [
      '~ GENTILDONNA LOSES AT CHESS, IS DELIGHTED',
      'She lost in the fourth round of the Tokyo Open to a seventy-one-year-old retired postman. She said it was the best afternoon she’d had in years, and that she’s staying in chess.',
      'You read the game score at the bottom of the page twice. The postman played the Réti. You’d like to play the postman.',
    ],
  }),
  canon({
    id: 'konig.canon.venus.purse', priority: 1, title: PAPER, sub: 'Abroad',
    // Only in a year Venus won the Arc, which is any year König didn't.
    when: { all: [TRACEN, { calYear: [2002, 2003] }, { month: [10, 11] }, { fn: (ctx) => !ctx.game.state.career.races.some((r) => r.raceId === 'prix-de-larc-de-triomphe' && r.year === ctx.game.state.time.year && r.place === 1) }] },
    beats: [
      '~ VENUS PAQUES GIVES ARC PURSE TO HOSPITAL',
      'The children’s hospital in Versailles announced the gift. Venus Paques had not mentioned it. Asked about it, she said she forgot, and then asked the reporter how her day was.',
      'You fold the paper so her photo is on the inside, and put it under your coffee.',
    ],
  }),
  canon({
    id: 'konig.canon.rudolf.budget', when: { all: [TRACEN, { calYear: 2002 }] }, title: 'THE COMMON ROOM', sub: 'The evening news',
    beats: [
      'The news has Symboli Rudolf at a URA press conference, defending the Star Exchange Program’s budget.',
      '~ “It will pay off in the long run. Two thousand four hundred meters, at least.”',
      'Nobody in the room laughs. Air Groove, next to her, puts her face in her hands.',
    ],
  }),
  canon({
    id: 'konig.canon.groove.worked', when: { all: [HOME, { calYear: { gte: 2005 } }] }, title: PAPER, sub: 'From Japan, a week late',
    beats: [
      'In a short statement, the URA’s auditor said the Star Exchange Program had “met its targets.” Asked to say more, Air Groove said: “It worked. I said I would say so. I have.”',
    ],
  }),
  canon({
    id: 'konig.canon.shakur.album', when: { all: [TRACEN, { calYear: 2003 }] }, title: PAPER, sub: 'Music',
    beats: [
      'Air Shakur’s first album, TRIPLE, went in at number four on the charts this week. The single that won’t leave the konbini radio is track two.',
      'Track nine is called “TDC”, an homage to one of her childhood friends.',
    ],
  }),
  canon({
    id: 'konig.canon.creek', when: LIVE, title: PAPER, sub: 'Where are they now',
    beats: [
      'Super Creek, winner of the Kikuka Shō and two Tennō Shō, teaches the three-year-olds at a nursery school in Kyoto. The parents say the children won’t go home! She has won multiple caregiving awards, and has released a book on parenting, grossing sales nationwide.',
    ],
  }),
  canon({
    id: 'konig.canon.ticket', priority: 1, when: { all: [TRACEN, { month: 6 }] }, title: 'JAPAN RACING LIVE', sub: 'Derby day',
    beats: [
      'The common-room TV has the Derby on. The camera cuts to the crowd before the start.',
      'yuki: And there’s Winning Ticket in the crowd! The 1993 Derby winner! She’s crying!',
      'itsuki: She cries every year, Yuki.',
      'yuki: Every year!',
    ],
  }),
  canon({
    id: 'konig.canon.brian', when: { all: [TRACEN, { stressTier: { in: ['frayed', 'strained', 'breaking'] } }] }, title: 'THE OUTER TRACK', sub: 'After midnight',
    beats: [
      'You can’t sleep, even with the fan, so you walk the grounds.',
      'Someone is running on the outer track in the dark. No lights. Just footsteps, very even.',
      'She pulls up at the rail near you. Narita Brian, the old Vice President, the Triple Crown girl from the trophy cabinet. She isn’t in a Tracen tracksuit, but the keys hanging off her belt say she can still get in anywhere she likes.',
      'brian: You too?',
      'player: Yes.',
      'She nods and goes back out. You stay and count her laps, and her splits, until you lose track of both.',
      { do: { m: { stress: -4 } } },
    ],
  }),
  canon({
    id: 'konig.canon.elcondor', when: LIVE, title: PAPER, sub: 'Abroad',
    beats: [
      'El Condor Pasa, second in the 1999 Arc, made her debut as a masked wrestler in Mexico City under the name El Condor Pasa. Grass Wonder has marked herself as a high donator to her traveling expenses, and other financial needs.',
      'You cut it out. Then you write to a tape shop in Kanda and ask if anyone sells the Mexico City shows.',
    ],
  }),
  canon({
    id: 'konig.canon.urara.paper', when: { all: [LIVE, { calYear: 2003 }, { month: [6, 7, 8, 9] }] }, title: PAPER, sub: 'Kōchi',
    beats: [
      '~ 80 RACES, 0 WINS, AND SHE’S SMILING',
      'Haru Urara runs at Kōchi, on the island of Shikoku. She has never won. She says she’ll win the next one! Yay!',
    ],
  }),
  canon({
    id: 'konig.canon.urara.hundred', priority: 1, when: { all: [TRACEN, { calYear: 2004 }, { month: 3 }, { met: 'caviar' }, { here: 'caviar' }] }, title: 'THE COMMON ROOM', sub: 'Kōchi, on TV',
    beats: [
      'The common-room TV has Haru Urara’s hundredth race, from Kōchi. Thirteen thousand people came to watch her lose.',
      'She loses. She waves to all of them.',
      'caviar: They love her so much.',
      'caviar: She’s never won anything, and they love her anyway. That’s… that’s nice. Isn’t it? You don’t have to win.',
      'player: You have to win.',
      'caviar: She doesn’t, though. Look at her.',
      'You look at her. She’s still waving.',
      { do: { bond: { caviar: 2 }, castStress: { caviar: -10 } }, silent: true },
    ],
  }),
  canon({
    id: 'konig.canon.digital.comiket', priority: 1, when: { all: [TRACEN, { month: [8, 12] }, { met: 'manowar' }, { met: 'caviar' }, { notFlag: 'mowDropped' }] }, title: 'COMIKET', sub: 'Tokyo Big Sight',
    beats: [
      'Man O’ War wants to go to Comiket, the big comic fair at Tokyo Big Sight, and she wants you to come so she has somebody tall to find in the crowd.',
      'Agnes Digital’s table is at the end of a row. The comic on top of her pile has you and Caviar on the cover, holding hands.',
      'digital: Ah! AH! It’s HER. Ms. König, do you, um. Do you think it’s accurate?',
      'player: She holds my sleeve in crowds. She doesn’t like crowds.',
      'digital: …She holds her SLEEVE. In CROWDS. Guehehe…',
      'Man O’ War has to sit down on the floor.',
      { prompt: 'The comic is ¥800.', choice: [
        { text: 'Buy one.', do: { m: { money: -800 }, flags: { kcComic: true } },
          then: ['You buy one and read it on the train home, all the way through, standing up. The hands are wrong. You don’t know what else is wrong with it, but the hands are definitely wrong.'] },
        { text: 'Buy the whole pile so nobody sees it.', do: { m: { money: -24000 } },
          then: ['digital: All thirty?! Th-thank you for your patronage!', 'You carry them out under your arm. Man O’ War takes one off the top on the train and won’t give it back.'] },
        { text: 'Walk away.', then: ['You walk away. Man O’ War buys two behind your back.'] },
      ] },
    ],
  }),
  canon({
    id: 'konig.canon.flash', when: HOME, title: 'MUNICH', sub: 'A bakery on the corner',
    beats: [
      'The bakery on the corner opens at six. Not five to six. The woman behind the counter turns the sign at six exactly, looking at her watch.',
      'flash: Guten Morgen. You’re König. You were at Tracen.',
      'player: You were too.',
      'flash: Five years. You keep your splits even. I noticed that on television. So few people keep their splits even.',
      'flash: Tell me, is Fenomeno still directing traffic? She writes me every month. Her letters are very beautiful.',
    ],
  }),
  canon({
    id: 'konig.canon.orfevre.arc', priority: 1, when: { all: [LIVE, { calYear: 2003 }, { month: [10, 11] }] }, title: PAPER, sub: 'Abroad',
    beats: [
      'Orfevre, Japan’s runner in France, was second in the Arc for the second year running. Venus Paques ran back to hug her after the line. Orfevre shoved her away.',
      'You read that part twice.',
    ],
  }),
  canon({
    id: 'konig.canon.neo.derby', priority: 1, when: { all: [LIVE, { calYear: 2003 }, { month: [6, 7] }] }, title: PAPER, sub: 'The Derby',
    beats: [
      '~ NEO UNIVERSE TAKES THE DERBY',
      'Asked who she wanted to thank, she said: “Me… The horse. Neo let Neo.”',
      'Her trainer said she meant her family. Horse? What the hell is that?',
    ],
  }),
  canon({
    id: 'konig.canon.neo.wed', when: { all: [LIVE, { calYear: 2004 }, { month: [9, 10, 11] }, { seen: 'konig.canon.neo.derby' }] }, title: PAPER, sub: 'Retirement',
    beats: [
      'Neo Universe, the 2003 Satsuki Shō and Derby winner, has retired after a leg injury.',
      'She married Stay Gold in Iceland last month. The couple told the paper they have “no fixed address, and a lot of places to see.”',
    ],
  }),
  canon({
    id: 'konig.canon.staygold.horse', when: HOME, title: 'THE BEER GARDEN', sub: 'Bavaria',
    beats: [
      'The two women at the next table are speaking Japanese, which you don’t hear much in Bavaria. The tall one keeps looking at you.',
      'staygold: Zugzwang König. Do you know what a horse is?',
      'player: No.',
      'staygold: Like the myth.',
      'universe: There is no… Zugzwang König on the other side, you know. Neo thinks you are brand new.',
      'player: The other side of what?',
      'universe: Of everything. Neo says hi, to you. The player.',
      'player: I don’t play anything. I race.',
      'They pay for your beer and leave before you can ask anything else.',
    ],
  }),
  canon({
    id: 'konig.canon.staygold.knight', when: { all: [HOME, { seen: 'konig.canon.staygold.horse' }] }, title: 'THE BEER GARDEN', sub: 'A chessboard',
    beats: [
      'You have a board set up on a table in the beer garden. The tall Japanese woman from before is back.',
      'Stay Gold stands over your board for a long time, and then taps your knight.',
      'staygold: Where I know, this piece s’ a horse.',
      'player: What is a horse?',
      'staygold: Something like us. Four legs.',
      'player: Does it still move in an L?',
      'staygold: It does, or something like that. You know, I played this guy out n’ Bali at chess once…',
      'She sits down and plays you, and talks for about half an hour about her trip to Bali, and how the sand was nice, and all that jazz. You really hate it. She loses on time.',
    ],
  }),
  canon({
    id: 'konig.canon.transcend.thread', when: { all: [TRACEN, { wins: 'graded', gte: 1 }] }, title: 'THE DATA ROOM', sub: 'Transcend',
    beats: [
      'Transcend catches you in the hall with a stack of printer paper.',
      'transcend: There’s a thread about you on the racing board. Six hundred posts. I printed it. Do you want it?',
      'player: What do they say?',
      'transcend: Half of them want to marry you. The other half are, um. Internet. Slander, insults, all the bad stuff.',
      { prompt: 'Six hundred posts about you.', choice: [
        { text: 'Read it.', then: [
          '~ The thread is called ZUGZWANG KÖNIG GENERAL #11.',
          { if: { meter: 'worth', gte: 50 }, then: ['Somebody has posted your splits from every race since 2001, with arrows. They got the 2001 Herbstpreis wrong by a tenth. You write the right number in the margin.', { do: { m: { stress: 2 } } }],
            else: ['Most of it is people guessing what’s wrong with you. Robot. Doping. The house builds them in a lab. You read every page.', { do: { m: { worth: -2, stress: 5 } } }] },
        ] },
        { text: 'Don’t.', then: ['transcend: Smart. I’ll recycle it.'] },
      ] },
    ],
  }),
  canon({
    id: 'konig.canon.parcae.meet', when: { all: [TRACEN, { month: { gte: 2 } }] }, title: 'THE DATA ROOM', sub: 'Parcae',
    beats: [
      'The data room has one computer that’s always on: a beige tower with a sticker on it that says PARCAE in Shakur’s handwriting.',
      'The speaker crackles on at full volume.',
      'parcae: Zugzwang König. Seat 1. You win on Sunday. You win the one after that. You win the one after THAT. Ugh. You’re so boring to predict!',
      'player: Turn it down.',
      'parcae: Nooooope!',
    ],
  }),
];

// Scenes that belong to an action (training, a race, outings, the clinic, a bar, a visit).
const ACTION = [
  {
    id: 'konig.canon.jungle.rail', pool: 'train', once: true, weight: 4, card: false, when: TRACEN,
    title: 'THE RAIL', sub: 'Jungle Pocket and Agnes Tachyon',
    beats: [
      'Agnes Tachyon is leaning on the rail by Jungle Pocket’s team, cane hooked over the top bar, writing on a clipboard.',
      'jungle: Get off my rail, Tachyon!',
      'tachyon: It’s the academy’s rail. Your second girl is overstriding, Pokke~! You should fix that.',
      'jungle: I KNOW.',
      'jungle: …How much is she overstriding?',
    ],
  },
  {
    id: 'konig.canon.glasse.race', pool: 'train', once: true, weight: 4, card: false, when: { all: [TRACEN, { calYear: 2002 }] },
    title: 'FOUR HUNDRED', sub: 'Bitter Glasse',
    beats: [
      'Bitter Glasse wants to race you.',
      'glasse: Four hundred! You and me. I saw your last split and I don’t believe it!',
      'player: You’re a trainer.',
      'glasse: I’m twenty-four. I’m not dead, okay?! Loser buys dinner!',
      { check: { stat: 'speed', dc: 700 },
        pass: ['You beat her by four lengths in your training boots. She stares at her watch, then at your feet, then at her watch.', 'glasse: In STEEL? You did that in steel?', 'The next morning there’s a page under your door: a week of starts in her handwriting, every rep counted, and “I’m still buying” at the bottom.',
          { do: { stats: { speed: 5, strength: 3 }, flags: { glasseRace: 'won' } } }],
        fail: ['She beats you by a stride and whoops the whole way back. You were in your training boots. You don’t say so.', 'glasse: Dinner! You’re buying!', { do: { stats: { speed: 3 }, m: { money: -3000 }, flags: { glasseRace: 'lost' } } }] },
    ],
  },
  {
    id: 'konig.canon.fuji.coin', pool: 'race:after', once: true, chance: 0.3, card: false, when: { all: [TRACEN, { lastRace: { won: false } }] },
    title: 'THE STEPS', sub: 'Fuji Kiseki',
    beats: [
      'Fuji Kiseki sits down on the step next to you without asking.',
      'fuji: Want to see something dumb?',
      'She rolls a ¥100 coin over her knuckles, closes her hand, opens it. It’s gone.',
      'fuji: It’s in your boot.',
      'It’s in your boot. You were wearing the boot the whole time.',
      'player: How?',
      'fuji: Not telling! See ya.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.canon.biwa.billboard', pool: 'outing:town', once: true, weight: 5, when: TRACEN,
    title: 'SHINJUKU', sub: 'The south exit',
    beats: [
      'You take the train into Shinjuku.',
      'There’s a billboard over the south exit: Biwa Hayahide, three stories tall, for a shampoo. VOLUME YOU CAN TRUST.',
      'She said on the radio last month that she hates that ad. You can kind of tell from her face. And forehead. Massive forehead.',
    ],
  },
  {
    id: 'konig.canon.oguri.bowl', pool: 'outing:town', once: true, weight: 5, when: TRACEN,
    title: 'THE RAMEN SHOP', sub: 'By Tokyo Racecourse',
    beats: [
      'The ramen shop by Tokyo Racecourse has a photo on the wall: Oguri Cap, with four empty challenge bowls, three kilos each.',
      'The owner sees you looking.',
      '~ “That damned gray-haired girl. Same sitting. Then she asked for rice! Ashen Beast? Pah! Ravenous beast, really.”',
    ],
  },
  {
    id: 'konig.canon.fuku.east', pool: 'outing:town', once: true, weight: 5, when: TRACEN,
    title: 'FUCHŪ STATION', sub: 'A folding table',
    beats: [
      'There’s a folding table outside the station with a fortune-teller behind it.',
      'Matikanefukukitaru wants to read your fortune. ¥500.',
      'fuku: Hmm. Hmmmm. Your unlucky direction this year is… east! Avoid the east! Strongly!',
      'You think about the east staircase at the Institute. Forty-one steps.',
      'player: I don’t believe in this.',
      'fuku: Th-that’s still ¥500 for the fortune!',
      { do: { m: { money: -500 } } },
    ],
  },
  {
    id: 'konig.canon.cafe.m', pool: 'outing:quiet', once: true, weight: 6, when: TRACEN,
    title: 'A BACKSTREET CAFÉ', sub: 'Fuchū',
    beats: [
      'There’s no bell on the café door and no music inside.',
      'The woman behind the counter pours two cups of coffee. She slides one to you. The other she puts at the empty stool beside you, and nobody drinks it.',
      'It’s good coffee. Better than yours. You don’t say so, and you don’t ask where she buys the beans, and you’ll think about it for a week.',
      'There’s a framed photo on the wall, turned to face the wall.',
      '‘M’, she calls herself. You can tell she’d rather not have a full name, nor have anyone know who she really is, or was.',
      { do: { m: { stress: -6 } } },
    ],
  },
  {
    id: 'konig.canon.festa.meet', pool: 'outing:night', once: true, weight: 8, when: { all: [TRACEN, { meter: 'gambling', gte: 20 }] },
    title: 'THE BETTING HALL', sub: 'Sixth floor',
    beats: [
      'A woman drops into the seat next to yours with her feet up on the counter.',
      'festa: The World Number One. In a betting hall. On a Tuesday.',
      'festa: You bet like you’re doing math homework. That’s boring. Bet with me instead.',
      'player: On what?',
      'festa: Next race. You pick one, I pick one. Loser pays the winner ten thousand.',
      { prompt: 'Nakayama Festa wants a bet.', choice: [
        { text: 'Bet.', then: [{ random: [
          ['Yours wins by a neck. Festa laughs, pays you, and orders you a drink you didn’t ask for.', { do: { m: { money: 10000, gambling: 4, stress: -2 } } }],
          ['Hers wins by a length. She holds out her hand.', { do: { m: { money: -10000, gambling: 4, stress: 4 } } }],
        ] }, 'festa: See you around, Number One.'] },
        { text: 'Get up and leave.', check: { stat: 'willpower', dc: 600 },
          pass: ['You stand up. She doesn’t stop you. She watches you go, smiling.'],
          fail: ['You mean to get up. Then the next race is starting, and you’ve already picked one.', { do: { m: { money: -10000, gambling: 5 } } }] },
      ] },
    ],
  },
  {
    id: 'konig.canon.festa.cats', pool: 'outing:night', once: true, weight: 5, when: { all: [TRACEN, { seen: 'konig.canon.festa.meet' }] },
    title: 'BEHIND THE BETTING HALL', sub: 'Three in the morning',
    beats: [
      'Behind the betting hall, at three in the morning, Nakayama Festa is crouched by the bins with a bag of cat food. Four strays.',
      'festa: Don’t tell anyone. They’ll think I’m nice, n’ it’ll ruin my nonchalance. Trying to convince this chick, Sirius, that I’m hot, and stuff.',
      'festa: See you Sunday.',
    ],
  },
  {
    id: 'konig.canon.nature.water', pool: 'drink:bar', once: true, weight: 8, priority: 1, card: false, when: { all: [TRACEN, { meter: 'alcohol', gte: 1 }] },
    title: 'A SNACK BAR', sub: 'The shopping street',
    beats: [
      'The woman behind the bar is younger than the place. You know the face from somewhere: third in three Arima Kinens in a row.',
      'She looks at your red tracksuit and puts a glass of water down instead of what you asked for.',
      'nature: Tracen? Yeah. Water first.',
      'player: I’m paying.',
      'nature: Everybody’s paying, sweetie. Water first. You’re the number one, aren’t you? Don’t become third rate like me.',
      'You drink the water. Then she pours you the other thing.',
    ],
  },
  {
    id: 'konig.canon.sasami.needles', pool: 'clinic', once: true, weight: 10, when: TRACEN,
    title: 'THE INFIRMARY', sub: 'Sasami Anshinzawa',
    beats: [
      'The nurse is a cheerful woman with a lot of very long needles laid out on a towel.',
      'sasami: Anshinzawa. School nurse. You look like a knot. Want me to untie you?',
      'player: With those?',
      'sasami: With these! This might sting!',
      { prompt: 'Acupuncture?', choice: [
        { text: 'Let her.', then: [{ random: [
          ['It stings. Then something in your back lets go that’s been tight since Bavaria.', { do: { m: { stress: -12, energy: 10 } } }],
          ['It stings, a lot. You walk out lighter on your feet than you walked in.', { do: { stats: { speed: 5, stamina: 5 } } }],
          ['It stings, and then your whole left leg goes to pins and needles and stays that way.', 'sasami: Oh! Hm. That one’s new. It’ll pass! Probably by Thursday.', { do: { injury: { name: 'Pins and needles', turns: 1 } } }],
        ] }] },
        { text: 'No needles.', then: ['sasami: Suit yourself! The offer stands. I’ll be here, with these.'] },
      ] },
    ],
  },
  {
    id: 'konig.canon.flora.tachyon', pool: 'social:flora', once: true, weight: 6, when: { bond: 'flora', gte: 15 },
    title: 'THE GREENHOUSE', sub: 'Agnes Flora',
    beats: [
      'flora: Tachyon was by the track again today. She’s my little sister, sweetheart. Did you know?',
      'player: Yes.',
      'flora: She doesn’t call.',
    ],
  },
];

// ───────────────────────── words: invites, mail, recap lines ─────────────────────────

const CAST_LIFE = {
  manowar: {
    invites: [
      { kind: 'table', when: TRACEN, text: 'Man O’ War waves you over to the middle table at dinner, with both arms, in front of everyone.' },
      { kind: 'table', when: TRACEN, text: 'A mail from Man O’ War: “middle table tonight. sit with me bavaria”' },
      { kind: 'table', when: { all: [TRACEN, NEWS] }, weight: 25, text: 'A mail from Man O’ War: “ur telling the whole table about the {race} tonight. properly this time!!”' },
      { kind: 'out', when: TRACEN, text: 'Man O’ War wants you out tonight. She says she’ll pick the place.' },
      { kind: 'out', when: { all: [TRACEN, { flag: 'mowNews', gte: 1 }] }, text: 'A mail from Man O’ War: “we are CELEBRATING. 9pm. wear something thats not black”' },
      { kind: 'new', when: TRACEN, text: 'Man O’ War has a new thing, and she needs you there for it.' },
      { kind: 'new', when: TRACEN, text: 'A note under your door in purple gel pen: “Bavaria. Come to my room. Thanks. MOW”' },
      { kind: 'chess', when: { all: [TRACEN, { flag: 'mowChess', gte: 1 }] }, weight: 15, text: 'A mail from Man O’ War: “rematch. bring ur board. i read a book”' },
    ],
    mail: [
      { id: 'kmow.caviar', when: live({ met: 'caviar' }), text: ['hey bro', 'cavi got asked for an autograph at the konbini and she said sorry and RAN', 'ur roommate is so fast when shes scared lol'] },
      { id: 'kmow.tall', when: live(), once: true, text: ['how tall are u actually', 'my table has a bet', 'i said 190. dont make me lose'] },
      { id: 'kmow.korean', when: live(), text: ['new thing: korean', 'annyeong bavaria!!', 'that means hi. say it back. SAY IT BACK'] },
      { id: 'kmow.chess', when: live({ flag: 'mowChess', gte: 1 }), text: ['played the data room computer at chess', 'it beat me in 9 moves', 'i hate it more than i hate u'] },
      { id: 'kmow.news1', when: live({ flag: 'mowNews', gte: 1 }), weight: 30, text: ['everyone at my table is talking about u again', 'its so annoying', 'congrats or whatever!!'] },
      { id: 'kmow.news2', when: live({ all: [{ flag: 'mowNews', gte: 1 }, { lastRace: { won: true, recent: 4 } }] }), weight: 30, text: ['the {race}!!!', 'u didnt even smile at the end?? who wins like that', 'smile next time its FLASHY'] },
      { id: 'kmow.won', when: live({ castRace: { id: 'manowar', won: true } }), weight: 40, cooldown: 2, text: ['I WON', 'did u see', 'tell me u saw bavaria'] },
      { id: 'kmow.bored', when: live({ all: [{ flag: 'mowBored', gte: 2 }, { flag: 'mowNews', lt: 1 }] }), text: ['hey', 'is it the track again this weekend', 'ur so boring lol'] },
      { id: 'kmow.bar', when: live({ suspicion: 'manowar', gte: 1 }), text: ['saw u coming out of the bar by the station', 'bavaria drinks?? since when', 'no judgment!! ur choices ig'] },
      { id: 'kmow.wrestling', when: live({ flag: 'mowWrestling' }), text: ['korakuen hall saturday', 'i got tickets', 'dont say ur busy. ur never busy u just say that'] },
      { id: 'kmow.biwa', once: true, when: live({ all: [TRACEN, { programYear: { gte: 2 } }] }), text: ['dude i did a shoot w BIWA HAYAHIDE', 'her hair is FLASHY ASF', 'she said my posture was statistically average. i think she was flirting?? ouu shii'] },
      { id: 'kmow.mother', once: true, weight: 40, when: live({ all: [{ flag: 'motherDead' }, { notSeen: 'konig.mow.condolence' }] }), text: ['hey', 'i heard about ur mom', 'im sorry bavaria. thats it. im just sorry'] },
      { id: 'kmow.friend', when: live({ flag: 'mowFriend' }), text: ['400 not 600', 'i wrote it on my hand', 'it came off in the shower so i wrote it again'] },
      { id: 'kmow.wrong', when: { flag: 'mowDropped' }, weight: 40, text: 'sorry wrong person!!' },
    ],
    goals: [
      { text: 'Beat König at anything.' },
      { text: 'Take the rail off König.' },
      { text: 'Learn Korean.' },
      { text: 'Find a hobby that lasts longer than a week.' },
      { text: 'Someone new for the middle table.' },
      { when: { flag: 'mowChess', gte: 1 }, text: 'Beat König at chess. Once.' },
      { when: { all: [{ calYear: 2002 }, { month: [5, 6] }] }, text: 'The Takarazuka Kinen.' },
      { when: { all: [{ calYear: 2003 }, { month: [1, 2] }] }, text: 'The February Stakes, on dirt.' },
      { when: { all: [{ calYear: { in: [2003, 2004] } }, { month: [5, 6] }] }, text: 'The Yasuda Kinen.' },
      { when: { all: [{ calYear: { in: [2003, 2004] } }, { month: [9, 10] }] }, text: 'The Tennō Shō in autumn.' },
      { when: { all: [{ calYear: 2004 }, { month: 11 }] }, text: 'The Japan Cup.' },
      { when: { flag: 'mowDropped' }, text: 'Someone more interesting than the last one.' },
    ],
    lines: {
      see: {
        luft: [
          '{a} sat down at {b}’s table without asking and talked for twenty minutes. {b} didn’t say a word.',
          '{a} shouted hello across the cafeteria at {b}. {b} put a hand over one ear and left.',
        ],
        caviar: [
          '{a} taught {b} an eleven-step handshake. {b} got to step four and said sorry.',
          '{a} dragged {b} into a purikura booth. {b} has her eyes shut in every frame.',
        ],
        khan: ['{a} and {b} got into a yelling match at breakfast. Nobody else could tell what it was about.'],
        flight: ['{a} paid {b} to fix her keitai. It works better than when she bought it.'],
        flora: ['{a} sat in {b}’s greenhouse for a whole hour, which is a record for her.'],
        _: [
          '{a} brought someone new to the middle table.',
          '{a} gave somebody’s seat at the middle table to a first-year.',
        ],
      },
      train: ['{a} ran sprints on the dirt with half her table watching.', '{a} trained from the front all afternoon, shouting her own splits.'],
      rest: ['{a} spent a day in bed with three magazines and a new keitai.'],
      out: ['{a} found a new crêpe stand in Harajuku and took six girls to it.', '{a} went bowling in Ikebukuro and got told off for standing on the lane.'],
    },
  },
  khan: {
    invites: [
      { kind: 'prayer', text: 'Khan wants you at evening prayer.' },
      { kind: 'prayer', text: 'A note in Khan’s capitals under your door: “PRAYER. 214. 9 O’CLOCK. BRING YOUR KNEES.”' },
      { kind: 'visit', text: 'A mail from Khan: “Come to 214 tonight. That is all. Good.”' },
    ],
    mail: [
      { id: 'kkhan.drum', text: 'Good morning, Zugzwang. Did you hear the drum today? I hit it harder for you. You are welcome.' },
      { id: 'kkhan.won', when: { lastRace: { won: true, recent: 2 } }, weight: 20, text: ['I fasted for your race until I fainted in the bath.', 'It worked! Glory to the three!'] },
      { id: 'kkhan.lost', when: { lastRace: { won: false, recent: 2 } }, weight: 20, text: ['You lost. I am praying that whoever beat you breaks an ankle.', 'Only a small ankle. Goodnight.'] },
      { id: 'kkhan.caviar', when: { met: 'caviar' }, text: 'Your roommate is too kind. Somebody will take advantage of her. Tell me who, and I will bleed them.' },
      { id: 'kkhan.luft', when: { met: 'luft' }, text: ['Your sister slept nine hours last night. I watched.', 'She is well. Do not thank me. It was for the goddesses.'] },
      { id: 'kkhan.mother', once: true, weight: 40, when: { flag: 'motherDead' }, text: ['I opened my palm on the shelf for your mother tonight.', 'Three drops, one for each goddess. They will look after her. That is all.'] },
      { id: 'kkhan.heathen', text: 'Heathen.' },
    ],
    goals: [
      { text: 'Wake the whole floor at five.' },
      { text: 'Convert the tall German.' },
      { text: 'Keep Lüft safe.' },
      { text: 'Fast for a week.' },
      { text: 'Pray for every girl in Dorm B by name.' },
    ],
    lines: {
      see: {
        luft: ['{a} sat on {b}’s bed and read scripture to her in a whisper until she fell asleep.', '{a} made {b} eat the fish at dinner.'],
        caviar: ['{a} blessed {b}’s running shoes before her race. {b} said thank you four times.'],
        flora: ['{a} spent the afternoon in {b}’s greenhouse, praying over the tomatoes.'],
        flight: ['{a} and {b} argued about lift and prayer for an hour. Neither of them won.'],
        _: ['{a} preached at a first-year in the corridor until the girl cried.'],
      },
      train: ['{a} ran laps at dawn with a stone in her shoe, for a vow.'],
      rest: ['{a} fasted all day and slept on the floor.'],
      out: ['{a} went into town and came back with a new drum.'],
    },
  },
  flight: {
    invites: [
      { kind: 'workshop', text: 'Flight wants you to hold something in her workshop. She says it’ll take ten minutes.' },
      { kind: 'visit', text: 'A mail from Flight: “are you busy”' },
    ],
    hesitateMail: [
      { text: ['are you busy tonight', 'i need someone tall', 'nvm'] },
      { text: ['the spar came out straight', 'you held it right', 'nvm'] },
      { text: ['your fan has a bad bearing. i can hear it through the wall', 'i can fix it', 'nvm'] },
    ],
    mail: [
      { id: 'kflight.boot', when: { flag: 'kflightBoot' }, once: true, text: ['your boot is 412 grams not 400', 'i weighed it twice', 'nvm'] },
      { id: 'kflight.won', when: { lastRace: { won: true, recent: 2 } }, text: ['your splits in the {race} were even to the tenth', 'that’s a compliment', 'nvm'] },
      { id: 'kflight.wing', text: ['the wing twists', 'i fixed it', 'it still twists'] },
    ],
    goals: [
      { text: 'Finish the glider.' },
      { text: 'Get the wing to stop twisting.' },
      { text: 'Beat Shakur at something.' },
      { text: 'Make Flora proud. Don’t tell her.' },
    ],
    lines: {
      see: {
        khan: ['{a} and {b} argued about engines and goddesses until lights out.'],
        flora: ['{a} let {b} into the workshop, for once.'],
        caviar: ['{a} fixed {b}’s lamp. It doesn’t flicker anymore.'],
        _: ['{a} went to somebody’s room and left after five minutes.'],
      },
      train: ['{a} ran alone on the far side of the track.'],
      rest: ['{a} didn’t leave her room all day. The sanding never stopped.'],
      out: ['{a} went to Akihabara for parts and came back with a bag of screws.'],
    },
  },
  flora: {
    invites: [
      { kind: 'greenhouse', text: 'Flora wants to hang out. She’s in the greenhouse.' },
      { kind: 'greenhouse', when: { meter: 'stress', gte: 60 }, weight: 20, text: 'A mail from Flora: “you look tired, hon. come sit in the greenhouse a bit..!”' },
    ],
    mail: [
      { id: 'kflora.coffee', once: true, text: ['sweetheart, do coffee beans grow from seeds? asking for a project..!', 'they DO. I looked it up. I’m getting some'] },
      { id: 'kflora.caviar', when: { met: 'caviar' }, text: 'Caviar came by to help repot the basil. She talked about you the whole time. Just thought you should know, hon..!' },
      { id: 'kflora.luft', when: { met: 'luft' }, text: 'Your sister was in the greenhouse again. She likes the back corner where it’s quiet. Just so you know.' },
      { id: 'kflora.heater', when: { month: [12, 1, 2] }, text: 'the greenhouse heater broke. Hell. if you hear swearing that’s me' },
    ],
    goals: [
      { text: 'Get the coffee tree through the winter.' },
      { text: 'Get Flight to eat lunch.' },
      { text: 'Get Tachyon to call.' },
      { text: 'Keep everyone in Dorm B alive till spring.' },
    ],
    lines: {
      see: {
        khan: ['{a} made {b} eat something after her fast.'],
        flight: ['{a} brought {b} lunch in the workshop and stood there until she ate it.'],
        caviar: ['{a} showed {b} how to repot basil. {b} apologized to the basil.'],
        luft: ['{a} and {b} sat in the greenhouse all afternoon and didn’t talk.'],
        _: ['{a} spent the evening checking on everybody on the second floor.'],
      },
      train: ['{a} ran a long, easy 3,000 and came back smiling.'],
      rest: ['{a} spent her day off in the greenhouse anyway.'],
      out: ['{a} went to the garden center in Fuchū and came back with too many seeds.'],
    },
  },
};

const GIFT_LINES = {
  // No item lines for her: item lines would override the repeat tier (GIFT_PREFS.repeatBored).
  manowar: {
    love: ['{who} holds it up to the light. “Nobody has this yet. NOBODY.” She shows the whole table before she remembers to say thank you.'],
    like: ['{who} says “cute!” and means it for about a day.'],
    neutral: ['{who} says “thanks, Bavaria,” already looking at something else.'],
    dislike: ['{who} holds it at arm’s length. “This is a grandma present, dude.”'],
    repeat: ['{who} turns it over. “You gave me this already.” She leaves it on the table when she goes.'],
  },
  khan: {
    love: ['{who} presses it to her forehead and says a short prayer over it, out loud, in the corridor.'],
    like: ['{who} thanks you, and then thanks the goddesses for sending you.'],
    neutral: ['{who} puts it on her shelf, next to the goddesses, where it can be blessed.'],
    dislike: ['{who} holds it like it’s something dead. “For me? You shouldn’t have. Truly. You shouldn’t have.”'],
    repeat: ['{who} holds it up. “Again! The goddesses love a pattern.”'],
  },
  flight: {
    love: ['{who} takes it apart before you’ve finished handing it over. “Oh. Oh, that’s good. Don’t watch me.”'],
    like: ['{who} says “huh,” and puts it on the workbench where she can see it.'],
    neutral: ['{who} says thanks and goes back to sanding.'],
    dislike: ['{who} looks at it. “What do I do with this?” She means it.'],
    repeat: ['{who} holds it up. “I have one. It’s fine. I’ll use the parts.”'],
  },
  flora: {
    love: ['{who} gasps, and hugs you, and then hugs it. “Oh, hon..!”'],
    like: ['{who} thanks you three times and finds it a spot in the greenhouse.'],
    neutral: ['{who} says it’s lovely, sweetheart, and means most of it.'],
    dislike: ['{who} smiles very politely. “Oh! That’s… thank you.”'],
    repeat: ['{who} laughs. “You gave me one of these already, hon. I still have it.”'],
  },
};

const CHATTER = {
  manowar: [
    'Man O’ War ranks every girl in the cafeteria by hair, out loud. You get a seven.',
    'Man O’ War tries to arm-wrestle you at the middle table. You let her push for a minute, and then you put her hand down on the table.',
    'Man O’ War reads you Korean phrases out of her workbook. You say them back with a German accent, and she laughs until she has to put her head on the table.',
    'Man O’ War wants to know what Bavaria is like. You tell her about the Institute bells. She falls asleep on the table.',
    { when: { lastRace: { won: true, recent: 2 } }, text: 'Man O’ War stands on a bench and makes the middle table clap for your {race}. You keep eating.' },
    { when: { lastRace: { lostTo: 'manowar', recent: 2 } }, text: 'Man O’ War does the last 200 meters of the {race} with two salt shakers on the table. Hers wins every time.' },
    { when: { lastRace: { beat: 'manowar', recent: 2 } }, text: 'Man O’ War won’t talk about the {race}. She talks about everything else, very fast.' },
    { when: { flag: 'mowChess', gte: 1 }, text: 'Man O’ War plays you at chess in the common room. She loses, and she sets the pieces up again before you’ve stood up.' },
    { when: { flag: 'mowFriend' }, text: 'Man O’ War keeps your seat at the middle table even on days you don’t come. She’s told the first-years it’s for “the number one.”' },
    { when: { flag: 'mowBored', gte: 2 }, text: 'Man O’ War yawns while you’re talking, and doesn’t cover it.' },
    { when: { suspicion: 'manowar', gte: 1 }, text: 'Man O’ War pushes a glass of water across the table at lunch without a word.' },
  ],
  khan: [
    'Khan tells you, in detail, what happens to heathens after they die. You eat your breakfast through all of it.',
    'Khan asks if she can bless your boots. You say no. She blesses them from across the room.',
    'Khan wants to know why you never smile. You tell her it isn’t required. She says that’s the saddest thing she’s heard all week.',
    { when: { lastRace: { won: true, recent: 2 } }, text: 'Khan says she cut off a lock of her hair and burned it for your {race}. She shows you the short piece at the back to prove it.' },
    { when: { met: 'luft' }, text: 'Khan tells you your sister ate all her rice at dinner. You didn’t ask. You listen to all of it anyway.' },
    { when: { flag: 'motherDead' }, text: 'Khan holds your hand on the table and prays out loud for your mother. People are looking. You let her finish.' },
  ],
  flight: [
    'Flight explains how a carburetor works. You didn’t ask. You get it by the end, and she’s annoyed you got it so fast.',
    'Flight measures your stride in the corridor with a tape measure and won’t say what it’s for.',
    'You hold a wing rib for Flight while the glue dries. Forty minutes. Neither of you says a word.',
    { when: { flag: 'kflightBoot' }, text: 'Flight asks to borrow the other boot. You say no. She says she only needed the one anyway.' },
  ],
  flora: [
    'Flora shows you every plant in the greenhouse, with their names. You remember all of them, and she nearly cries.',
    'Flora asks how you take your coffee and writes it down in her notebook.',
    'Flora talks about her sisters for an hour. Tachyon doesn’t call. Flight doesn’t eat. You listen.',
    { when: { meter: 'stress', gte: 60 }, text: 'Flora sits you on an upturned bucket in the greenhouse and says you’re not allowed up for twenty minutes. You stay for twenty minutes exactly.' },
    { when: { met: 'luft' }, text: 'Flora tells you Lüft sits in the quiet corner of the greenhouse in the afternoons. She doesn’t say anything else about it.' },
  ],
};

const DIARY = [
  { id: 'k.mow.meet', when: { all: [{ met: 'manowar' }, { calYear: 2002 }, { month: { lte: 6 } }] }, priority: 2, once: true, text: 'Man O’ War. American. Front runner. Goes at the 600. Will go at the 600 in June.' },
  { id: 'k.mow.chess', when: { flag: 'mowChess', gte: 3 }, priority: 2, once: true, text: 'Man O’ War lasted twenty-two moves. Two weeks ago, eleven.' },
  { id: 'k.mow.friend', when: { flag: 'mowFriend' }, priority: 3, once: true, text: 'Man O’ War sat with me on the bus. Three hours of talking. I did not mind it.' },
  { id: 'k.mow.dropped', when: { flag: 'mowDropped' }, priority: 3, cooldown: 60, text: 'Man O’ War gave my seat to a first-year from Kentucky. Irrelevant.' },
  { id: 'k.mow.wrestling', when: { flag: 'mowWrestling' }, priority: 2, once: true, text: 'Kōrakuen Hall. Fifth floor. Smaller than on tape. Better.' },
  { id: 'k.khan', when: { met: 'khan' }, text: 'Drum at 05:00 again. 05:00 is fine. Will not tell her that.' },
  { id: 'k.flora.bye', when: { seen: 'konig.cohort.flora.bye' }, priority: 3, once: true, text: 'Flora left for Chiba. Coffee tree: water on Mondays. Out of the wind. Wrote it on the calendar.' },
];

const CRISES = [
  {
    id: 'kmow_loss', cast: 'manowar', turns: 2,
    // Off the board in a G1: sixth or worse any time, fourth or worse once she's settled here.
    when: { all: [{ met: 'manowar' }, TRACEN, { any: [
      { castRace: { id: 'manowar', grade: 'G1', placeGte: 6 } },
      { all: [{ calYear: { gte: 2003 } }, { castRace: { id: 'manowar', grade: 'G1', placeGte: 4 } }] },
    ] }] },
    need: { all: [{ bond: 'manowar', gte: 35 }, { notFlag: 'mowDropped' }] },
    event: 'konig.mow.crisis',
    missed: 'konig.mow.crisis.missed',
  },
];

export default {
  events: [...MOW_EVENTS, ...COHORT_EVENTS, ...CANON, ...ACTION],
  castLife: CAST_LIFE,
  giftLines: GIFT_LINES,
  chatter: CHATTER,
  diary: DIARY,
  crises: CRISES,
};
