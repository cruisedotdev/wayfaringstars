// Depth-pass content: the romance with Khan after the first kiss (Together, Steady), the long wait
// before it (Thorn in your side and Something there, the first two years), and friendship training
// for everyone who trains beside her. The arc itself (stage changes, THE BOX, making a move,
// relapses) is in ./khan.js and story.js; her daily life, dates and calendar in ./khan_life.js.
// Nothing here moves `rstage`. Date places are in ./core.js (DATES); their scenes are here.
//
// Line: during the Program it's kisses, hugs, hands, falling asleep on each other, and nothing
// sexual. After the Program, from 2005 (ADULT), a few beats reference sex without describing it:
// luft.romance.adult.*, the Hakone and hut dates, one diary line.
//
// Flags set here: khanAlmost (the typhoon night), khanShirt (you kept her shirt), khanLoveSaid
// ('mn' | 'de' | 'not': what you did once you knew what she says at night), khanDel (her
// grandmother's coat), khanYearWord ('hers' | 'tired' | 'lucky'). Also writes khanTogetherAt (the
// turn she reached Together) if khan.js hasn't, so "a year together" survives the step to Steady.

const TOGETHER = { rstage: 'khan', gte: 3 };
const STEADY = { rstage: 'khan', gte: 4 };
const NOT_LEFT = { notFlag: 'khanLeft' };
const HERE = { here: 'khan' };
// Together, she hasn't left you, and she's where you are.
const NEAR_K = { all: [TOGETHER, NOT_LEFT, HERE] };
const LOUD = { trait: 'hyperacusis' };
const DEAF = { trait: 'silence' };
const NUMB = { trait: 'numb' };
// She moved to Dormitory D after "Then go." and hasn't moved back (khan.js).
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
// Room 214: the Program, or staying on at Tracen.
const ROOM = { all: [{ any: [{ phase: 'program' }, { hail: 'tracen' }] }, SHARED] };
// Under one roof: Room 214, or the flat in Fuchu or the Institute if she followed the hailing.
const HOME = { any: [ROOM, { all: [{ phase: 'post' }, { flag: 'khanFollowed', in: ['free', 'house'] }, NOT_LEFT, HERE] }] };
const HOUSE = { all: [{ phase: 'post' }, { hail: 'house' }] };
const TOKYO = { not: HOUSE };
const CAMPUS = { any: [{ phase: 'program' }, { hail: 'tracen' }] };
// After the Program and 2005 or later (the expelled post-stage can start in 2003).
const ADULT = { all: [{ phase: 'post' }, { calYear: { gte: 2005 } }] };
// Khan has seen, smelled or been told about the drinking.
const KNOWS = { any: [{ flag: 'khanKnowsDrink' }, { suspicion: 'khan', gte: 1 }] };

// Turns since she reached Together. khan.js stamps khanTogetherAt on "Make a move"; THE BOX and the
// rooftop don't, so luft.romance.second writes it from the engine's rstageAt (which moves again at
// Steady). No side effects here.
const togetherTurns = (ctx) => {
  const s = ctx.game.state;
  const b = ctx.game.bond('khan');
  if ((b.rstage ?? 0) < 3) return -1;
  const at = s.flags.khanTogetherAt ?? b.rstageAt;
  return at == null ? -1 : s.absTurn - at;
};
const together = (lo, hi = Infinity) => ({ fn: (ctx) => { const t = togetherTurns(ctx); return t >= lo && t <= hi; } });
const stampTogether = { do: { fn: (ctx) => {
  const s = ctx.game.state;
  const b = ctx.game.bond('khan');
  if (s.flags.khanTogetherAt == null) s.flags.khanTogetherAt = b.rstageAt ?? s.absTurn;
} }, silent: true };

// Friendship training: ctx.stat is the facility's stat.
const AT = (...stats) => ({ fn: (ctx) => stats.includes(ctx.stat) });
const RUN = AT('speed', 'stamina', 'strength');
const WITH = (id, ...more) => ({ all: [{ target: id }, ...more] });

// ═════════════════════════ THE WAIT (Thorn in your side, Something there) ═════════════════════════
const BURN = [
  {
    id: 'luft.romance.burn.paper', pool: 'evening:khan', once: true, chance: 0.5, priority: 1,
    when: { all: [{ rstage: 'khan', eq: 1 }, ROOM, NOT_LEFT, { notFlag: 'khanDeclined' }] },
    title: 'THE OTHER SISTER', sub: 'Room 214', card: false,
    beats: [
      'Khan has taped the racing paper to the wardrobe door. Under your name it says “the other sister,” and she’s gone over it in red pen.',
      'On König’s name she’s drawn a crown. A big one, with jewels.',
      'khan: They think you’re the spare. I agree with them. A spare duchess, in a spare bed, on two spare little legs.',
      { choice: [
        { text: 'Tear it down.', do: { rivalry: { khan: 4 } },
          then: ['It comes away in three pieces. She watches you do it with her chin in her hands.', 'khan: Good. Keep that face for the weekend.'] },
        { text: '“Say that again.”', do: { rivalry: { khan: 3 }, bond: { khan: 2 } },
          then: [
            { if: { seen: 'luft.khan.thorn.line' }, then: ['You cross the tape. She doesn’t get off her bed, so you end up standing over her.'],
              else: ['You end up standing over her bed. She doesn’t move.'] },
            'khan: (slower, smiling) A spare. Duchess.',
            'You’re close enough to see she’s got a chip out of one front tooth. Neither of you steps back until the radiator knocks.',
          ] },
        { text: 'Get into bed and switch the light off.', do: { rivalry: { khan: 2 }, stats: { willpower: 2 } },
          then: ['She reads it out to the dark five more times, with the stress on a different word each time.'] },
      ] },
      { if: DEAF, then: ['An hour later you’re still awake and still furious. Over on her side her shoulder goes up and down, slow and even. She’s asleep. That makes it worse.'],
        else: ['An hour later you’re still awake and still furious. Over on her side she’s breathing slow and even. She’s asleep. That makes it worse.'] },
    ],
  },
  {
    id: 'luft.romance.burn.collar', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [{ rstage: 'khan', eq: 1 }, CAMPUS, NOT_LEFT] },
    title: 'BY THE COLLAR', sub: 'The training track',
    beats: [
      'You’re stretching too long, according to Khan. She takes you by the collar and walks you to the start line like a dog that’s been in the bins.',
      'khan: Lazy, lazy duchess. The goddesses have been watching you warm up and they’re bored stiff.',
      'You shove her off. She laughs, comes straight back and gets your collar again.',
      { if: DEAF, then: ['She stands at the rail with a sheet of card and holds up a split every two hundred. Every one of them is a lie.'],
        else: ['She shouts a split at you from the rail every two hundred. Every one of them is a lie.'] },
      'You run the thousand fast enough that Hisame checks her stopwatch against the clock on the stand.',
      '--',
      'In the shower afterwards it occurs to you that Khan only ever touches you when she’s trying to make you angry.',
      'Your collar is still crooked where she had hold of it. You leave it.',
      { do: { stats: { speed: 3 }, rivalry: { khan: 2 } } },
    ],
  },
  {
    id: 'luft.romance.burn.shirt', pool: 'evening:khan', once: true, chance: 0.5, priority: 1,
    when: { all: [{ rstage: 'khan', eq: 2 }, ROOM, NOT_LEFT] },
    title: 'LAUNDRY', sub: 'Room 214', card: false,
    beats: [
      'The laundry came back from the dorm machines mixed up again. You’re halfway through your reading before you notice the T-shirt you put on is hers.',
      'It’s too big in the shoulders. It smells of sandalwood and the cheap soap she likes.',
      'You don’t take it off.',
      'Khan comes back from the showers with a towel on her head, sees it, and stops in the doorway. She doesn’t say a word for about four seconds. You’ve never known her manage three.',
      'khan: That’s mine.',
      { choice: [
        { text: '“I know.”', do: { bond: { khan: 4 }, flags: { khanShirt: true } },
          then: ['She opens her mouth, shuts it again, and gets into bed with her back to you.', 'At lights out she says goodnight twice.'] },
        { text: '“It was on my side.”', do: { rivalry: { khan: 3 }, bond: { khan: 2 } },
          then: ['khan: Everything ends up on your side. My mandarins. My sleep.', 'She doesn’t ask for the shirt back.'] },
        { text: 'Change in the bathroom and give it back.', do: { rivalry: { khan: 2 } },
          then: ['You hand it to her folded. She holds it a while, then puts it under her pillow and doesn’t explain.'] },
      ] },
    ],
  },
  {
    id: 'luft.romance.burn.typhoon', trigger: 'turn', group: 'khanArc', priority: 19, chance: 0.6,
    when: { all: [{ rstage: 'khan', eq: 2 }, ROOM, NOT_LEFT, { month: [9, 10] }, { notFlag: 'khanConfessed' }] },
    title: 'TYPHOON', sub: 'Room 214 · the power’s out',
    beats: [
      'The typhoon comes in after dark. By nine the power’s gone, and the dorm mother is going door to door with a torch telling everyone to keep away from the windows.',
      { if: DEAF, then: [
        'The building leans over in the gusts and comes back. Through the floor you can feel the window frame shuddering in its putty.',
        'Khan lights one candle in front of the goddesses and sits on the floor with her back against your bed.',
        'At some point she turns round. Her forehead is against yours, and you don’t know which of you did that.',
      ], else: [{ if: LOUD, then: [
        '!! The wind starts screaming through the gap in the window frame.',
        'It holds one note, then a higher one. The rain sounds like gravel thrown at the glass, over and over.',
        'You’re on the floor between the beds with your hands over your ears. You don’t remember getting down there.',
        'Khan gets one candle lit on the shelf, then kneels in front of you and puts her hands over yours. She doesn’t say a word, and she doesn’t take them away.',
        'At some point her forehead is against yours. You don’t know which of you did that.',
      ], else: [
        'The wind howls through the gap in the window frame. Khan lights one candle in front of the goddesses and sits on the floor with her back against your bed.',
        'At some point she turns round. Her forehead is against yours, and you don’t know which of you did that.',
      ] }] },
      'The candle is going sideways in the draught. She’s close enough that you can feel her breathing.',
      { prompt: 'Neither of you moves.', choice: [
        { text: 'Stay exactly where you are.', then: ['You stay. So does she. Her thumb moves once along your jaw, and stops.'] },
        { text: 'Say her name.', then: [
          'player: Khan.',
          'khan: (barely) Don’t. If you say anything I’ll have to answer it.',
        ] },
      ] },
      'Then the lights come back on, all at once, and the dorm mother bangs on the door to ask if everyone in 214 is alive.',
      'Khan is on her own bed before the door has finished opening.',
      'khan: ALIVE! BOTH OF US! THE GODDESSES SEND THEIR REGARDS!',
      '--',
      'She talks about the goddesses of wind until two in the morning and doesn’t look at you once.',
      'At breakfast she calls you a damp little heretic seven times. You count.',
      { do: { bond: { khan: 4 }, rivalry: { khan: 2 }, m: { stress: -3 }, flags: { khanAlmost: true } } },
    ],
  },
  {
    id: 'luft.romance.burn.fever', trigger: 'turn', group: 'khanArc', priority: 18, chance: 0.35,
    when: { all: [{ rstage: 'khan', in: [1, 2] }, ROOM, NOT_LEFT, { bond: 'khan', gte: 35 }, { meter: 'energy', lte: 30 }] },
    title: 'THIRTY-NINE TWO', sub: 'Room 214',
    beats: [
      'You come back from the track shivering. By nine the nurse’s thermometer says thirty-nine point two, and she sends you to bed with two paracetamol and a look.',
      'Khan is unbearable for about ten minutes. She wants to pray over you. She wants to fetch her grandmother’s remedy, which is mutton fat.',
      'Then she sees you can’t lift your head, and stops.',
      { if: LOUD, then: ['After that she does everything without a sound. You never hear her come or go. The flannel on your forehead just keeps turning cold again.'],
        else: ['After that you only know she’s there because the flannel on your forehead keeps being cold.'] },
      '--',
      'You wake at three. The fever has broken, and you’re soaked.',
      'Khan is asleep on the floor, sitting up, with her head on the edge of your mattress. Her hand is round your wrist.',
      'You think about moving your hand, and don’t.',
      '--',
      'In the morning she’s kneeling at the shelf as if none of it happened.',
      { choice: [
        { text: '“You slept on the floor.”', do: { bond: { khan: 4 } },
          then: ['khan: I was praying. You were in the way.', 'player: You were holding my wrist.', 'khan: Taking your pulse. It was very slow and very boring.'] },
        { text: 'Say nothing about it.', do: { bond: { khan: 2 }, rivalry: { khan: 2 } },
          then: ['She does the dawn prayer a little louder than usual, in case you thought she’d gone soft.'] },
      ] },
      { do: { m: { energy: 8, stress: -4 } } },
    ],
  },
  {
    id: 'luft.romance.burn.table', trigger: 'turn', group: 'khanArc', priority: 17, chance: 0.3,
    when: { all: [{ rstage: 'khan', eq: 2 }, { phase: 'program' }, SHARED, NOT_LEFT, { bond: 'manowar', gte: 25 }, { notFlag: 'mowDropped' }] },
    title: 'THE MIDDLE TABLE', sub: 'The cafeteria, then Room 214',
    beats: [
      'At lunch Man O’ War tells a story about a pig that got into the stewards’ room at Churchill Downs, and you laugh out loud. In the cafeteria. In front of people.',
      'Across the room, Khan puts her spoon down.',
      '--',
      'That evening she’s very loud about nothing in particular.',
      'khan: That girl laughs like a goose in a drainpipe. Have you noticed? You must have noticed. You were sitting right next to the drainpipe.',
      'player: Are you jealous?',
      'khan: I serve three goddesses. I haven’t got time to be jealous. I have a timetable.',
      'She goes back to her scripture. She’s holding it upside down.',
      { choice: [
        { text: '“It was a very good pig story.”', do: { rivalry: { khan: 4 } },
          then: ['khan: It was a mediocre pig.', 'She reads the upside-down scripture at you, loudly, until lights out.'] },
        { text: '“You’re louder than her.”', do: { bond: { khan: 4 } },
          then: ['khan: (turning the book the right way up) Much louder.', 'khan: Obviously. Thank you. Much.', 'She goes to sleep looking extremely pleased with herself.'] },
      ] },
    ],
  },
  {
    // She winds you up at the gate on purpose. Together, luft.khan.gate (khan_life.js) takes over.
    id: 'luft.romance.burn.gate', trigger: 'race_before', once: false, cooldown: 16, chance: 0.3, priority: 4,
    when: { all: [{ rstage: 'khan', in: [1, 2] }, { careerYear: { lte: 3 } }, NOT_LEFT, HERE, { notFlag: 'khanDeclined' }] },
    title: 'AT THE RAIL', card: false,
    beats: [
      { if: { inField: 'khan' }, then: ['Khan is two stalls down. While the handlers fuss with the doors she leans out as far as they’ll let her.'],
        else: ['Khan has got herself to the rail by the gate. Nobody has managed to stop her.'] },
      { if: DEAF, then: ['She knows you can’t hear her, so she says it slowly enough to read off her lips.'] },
      { random: [
        ['khan: Your sister says you run like a folding chair.', 'player: She never said that.', 'khan: She thought it. She has a very loud face.'],
        ['khan: I bet the girl on your outside a mandarin you’d finish behind her. Don’t embarrass me.', 'khan: No, wait. Do. I love mandarins.'],
        ['khan: The Second Goddess has seen your warm-up. She asks me to apologise to everyone on her behalf.'],
      ] },
      { if: { rstage: 'khan', eq: 2 }, then: ['You glare at her. For half a second before the grin, she looks worried she’s gone too far.'],
        else: ['You glare at her. She grins as if you’ve given her a present.'] },
      { do: { raceMod: { stats: { willpower: 1.03 }, label: 'Khan wound you up at the gate' }, rivalry: { khan: 1 } } },
    ],
  },
];

// ═════════════════════════ TOGETHER AND STEADY ═════════════════════════
const LOVE = [
  {
    // A few days after the first kiss (THE BOX, the rooftop or "Make a move"): the second one.
    id: 'luft.romance.second', trigger: 'turn', group: 'khanArc', priority: 20, chance: 0.7,
    when: { all: [NEAR_K, together(2, 9), { notFlag: 'khanBack' }] },
    title: 'THE SECOND ONE', sub: 'A few days later',
    beats: [
      'It’s been days, and neither of you has done it again.',
      { if: ROOM, then: ['Khan has gone strange. She’s polite. On Tuesday she knocked on the door of her own room. She asked if she could sit on your bed, then sat on the floor.'],
        else: ['Khan has gone strange. She’s polite. She keeps turning up and talking about the weather, which she has never done in her life.'] },
      'Tonight she stands in front of your desk with her hands behind her back, like a girl at a school recital.',
      'khan: I would like to formally request a second kiss.',
      'player: Formally.',
      'khan: I prayed about it. The First Goddess said ask. The Second said ask nicely, and I resent that.',
      { prompt: 'She’s still got her hands behind her back.', choice: [
        { text: 'Kiss her.', do: { bond: { khan: 3 } },
          then: ['You stand up and do it before she can start her next sentence. She makes a noise like a kettle coming to the boil.', 'khan: Granted, then. Noted. Wonderful. I’ll file it.'] },
        { text: 'Make her ask nicely.', do: { bond: { khan: 2 }, rivalry: { khan: 2 } },
          then: [
            'khan: (through her teeth) Please. My prickly, unbearable... please.',
            'player: That’ll do.',
            'She kisses you so hard your chair tips back against the desk.',
          ] },
        { text: '“You don’t have to ask.”', kind: true, req: { meter: 'worth', gte: 30 }, lockText: 'Make it easy and she’ll stop wanting it.', do: { bond: { khan: 3 }, m: { worth: 2 } },
          then: ['She stares at you. Then she kisses you about eleven times in a row, to clear the backlog.'] },
      ] },
      { if: ROOM, then: ['By breakfast she’s back to full volume. She kisses the top of your head in the queue for rice, in front of half the corridor, and a first-year drops her tray.'],
        else: ['By morning she’s back to full volume. You’d have been worried otherwise.'] },
      stampTogether,
    ],
  },
  {
    // "I love you", in Mongolian, every night for weeks before you find out.
    id: 'luft.romance.love', trigger: 'turn', group: 'khanArc', priority: 18, chance: 0.4,
    when: { all: [NEAR_K, HOME, together(8)] },
    title: 'THREE WORDS', sub: 'Lights out',
    beats: [
      { if: DEAF, then: ['Every night for weeks, before she goes to sleep, Khan takes your hand and writes the same thing on your palm with one finger. Three words, in letters you don’t know.'],
        else: ['Every night for weeks, just before she goes to sleep, Khan says the same three words into the dark. It’s the quietest thing she says all day.'] },
      'You took it for a prayer. She has a prayer for everything: doors, rice, your left knee.',
      'Then one night she’s too tired to pray at all, and she still says the three words.',
      '--',
      { if: DEAF, then: ['One night you copy the shapes off your palm onto the back of a receipt before you can forget them.'] },
      { if: HOUSE, then: [
        'The Institute library has one book on Mongolian: a grammar from 1911, in German, by a missionary who disapproved of everything.',
        'It takes you an afternoon. Bi. Chamd. Khairtai.',
        'You check it against the table at the back twice. The librarian, who is about ninety, asks if you need a chair.',
      ], else: [
        'The city library in Fuchu has a Mongolian dictionary on the bottom shelf, and nobody’s name on its card.',
        'It takes you an afternoon and a headache. Bi. Chamd. Khairtai.',
        'You check it twice. The librarian asks if you’re all right.',
      ] },
      '--',
      { if: DEAF, then: ['That night she writes it on your palm again.'], else: ['That night she says it again.'] },
      { prompt: 'She’s nearly asleep.', choice: [
        { text: 'Say it back, in Mongolian.', req: { meter: 'worth', gte: 30 }, lockText: 'Say that. To her. Out loud. Who do you think you are?',
          do: { bond: { khan: 6 }, m: { worth: 2, stress: -5 }, flags: { khanLoveSaid: 'mn' } },
          then: [
            'Your vowels are wrong. All of them.',
            'She sits up so fast she cracks her head on the shelf.',
            'khan: WHO TOLD YOU?',
            'player: A dictionary.',
            'She says it again, slowly, so you can get it right, and makes you say it back until you do. It takes most of an hour. She cries through the second half and won’t admit to it.',
          ] },
        { text: 'Say it back, in German.', req: { meter: 'worth', gte: 30 }, lockText: 'Say that. To her. Out loud. Who do you think you are?',
          do: { bond: { khan: 5 }, m: { worth: 2, stress: -4 }, flags: { khanLoveSaid: 'de' } },
          then: [
            'player: Ich liebe dich.',
            'khan: (half asleep) What does that mean?',
            'player: Look it up.',
            'She’s at the library when it opens. You hear about it from three separate people.',
          ] },
        { text: 'Let her think it’s still a prayer.', do: { flags: { khanLoveSaid: 'not' } },
          then: ['She’s asleep in minutes. You lie awake a long time with the three words in your mouth, not saying them.'] },
      ] },
    ],
  },
  {
    // The morning after the stairs dream (core.js MORNINGS), if she's under the same roof.
    id: 'luft.romance.stairs', trigger: 'turn', group: 'khanArc', priority: 26, chance: 0.7,
    when: { all: [NEAR_K, HOME, { morning: 'stairs' }] },
    title: 'FORTY-ONE', sub: 'Four in the morning',
    beats: [
      'The hand between your shoulder blades. The stairs. You wake before the bottom, the way you always do, with your heart going like the bell at the gate.',
      { if: ROOM, then: ['Before you’ve got your breath back Khan is out of her bed and into yours. It’s ninety centimetres wide. She doesn’t care.'],
        else: ['Before you’ve got your breath back Khan has rolled over and wrapped herself round you from behind, knees and all.'] },
      { if: NUMB, then: ['You don’t feel much of anything these days. You can feel her feet, though. They’re freezing.'],
        else: ['Her feet are freezing. She smells of incense and toothpaste.'] },
      { if: DEAF, then: [
        'She doesn’t try to talk. She counts on your back with one finger instead, a tap for each stair, starting at the bottom.',
      ], else: [
        'khan: (low, into your neck) How many?',
        'player: Forty-one.',
        'khan: Then we go back up. One.',
        'She keeps going, one stair to every breath.',
      ] },
      'You’re asleep somewhere in the thirties. She isn’t. In the morning there are rings under her eyes, and she says she slept like a stone.',
      { do: { m: { stress: -6, worth: 1 }, bond: { khan: 3 } } },
    ],
  },
  {
    id: 'luft.romance.eve.waltz', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: { all: [NEAR_K, HOME] },
    title: 'ONE, TWO, THREE', card: false,
    beats: [
      'Khan finds out the house made you learn to waltz when you were seven, and won’t let it go.',
      'khan: Teach me. Now. The goddesses have never seen a waltz. They’ll be livid.',
      { if: DEAF, then: ['There’s no music, and you couldn’t hear it if there were. You count on her shoulder with your fingers instead: one, two, three.'],
        else: ['There’s no music. You count it under your breath, the way the dancing master used to, with his stick tapping on the parquet.'] },
      'She treads on your feet and insists on leading, because the goddesses, she says, don’t go backwards for anybody.',
      'Somewhere around the twentieth time round the room she stops fighting it, and then you’re waltzing.',
      { if: ROOM, then: ['It’s three steps from the wardrobe to the window. You turn there every time, and every time she laughs.'] },
      'At the end she doesn’t let go. She puts her forehead against yours and you sway there, not counting anything.',
      'khan: (low) Again tomorrow?',
      { choice: [
        { text: '“Again tomorrow.”', do: { bond: { khan: 3 } }, then: ['You kiss her before she can ask about the day after.'] },
        { text: '“You were terrible.”', do: { bond: { khan: 2 }, rivalry: { khan: 2 } },
          then: ['khan: I was MAGNIFICENT. I was a swan.', 'player: You were a goose.', 'She kisses you anyway, still offended.'] },
      ] },
      { do: { stats: { charisma: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.romance.eve.mwah', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: { all: [NEAR_K, LOUD] },
    title: 'MWAH', card: false,
    beats: [
      'On her way past your chair Khan kisses you on the cheek, a big smacking one, right next to your ear.',
      '!! The smack lands on your eardrum.',
      'She’s horrified. She apologises to you, then to each goddess separately, then to your ear.',
      'She spends the rest of the evening practising silent kisses on the back of her own hand, and makes you score them.',
      'khan: That one?',
      'player: Six. Too wet.',
      'khan: That one?',
      'player: Four. I heard it.',
      'khan: You did NOT hear that one.',
      'Around ten she crosses the room and tries one on your cheek. You don’t hear a thing.',
      { choice: [
        { text: '“Ten.”', kind: true, do: { bond: { khan: 3 }, m: { stress: -3 } }, then: ['khan: Liar.', 'She looks absurdly happy about it.'] },
        { text: '“Eight. Needs work.”', do: { bond: { khan: 2 }, rivalry: { khan: 2 } }, then: ['khan: Then I’ll WORK.', 'She practises on you until you fall asleep, and writes the scores down.'] },
      ] },
    ],
  },
  {
    id: 'luft.romance.eve.deadleg', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: NEAR_K,
    title: 'DEAD LEG', card: false,
    beats: [
      'You’re watching race tapes with the sound off. Khan is doing the commentary, and then she isn’t, because she’s asleep with her head on your thigh.',
      'You don’t move for two hours.',
      { if: DEAF, then: ['Her mouth is open. Every so often her eyebrows go up at something in a dream, as if someone’s said something outrageous to her.'],
        else: ['She snores. Of course she snores. It’s small and whistly, and of every noise there is, it’s the one you’d keep if they let you pick.'] },
      'You count her eyelashes on the side you can see, and lose count somewhere past sixty.',
      'Your leg went dead an hour ago. You leave it dead.',
      'khan: (waking) Did I sleep? I never sleep. Why didn’t you wake me?',
      'player: I couldn’t feel my leg.',
      'She thinks that’s the funniest thing she’s ever heard, and makes you try to stand up so she can watch.',
      { do: { m: { stress: -4 }, bond: { khan: 2 } } },
    ],
  },
  {
    id: 'luft.romance.eve.beds', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: { all: [NEAR_K, ROOM] },
    title: 'INSPECTION', sub: 'Room 214', card: false,
    beats: [
      'While you’re at the track, Khan pushes the two beds together. She says the goddesses prefer it.',
      'On Friday the dorm mother does her inspection, looks at the beds for a long moment, and pushes them apart.',
      'On Saturday Khan pushes them back.',
      'It goes on like that for three weeks. Neither of them mentions it to the other.',
      'In the end the dorm mother leaves a note on your pillow in neat pencil.',
      '~ “Beds stay where the dormitory put them. Forty centimetres. I measured.”',
      'khan: A worthy enemy. I respect her enormously.',
      'That night Khan measures the gap again with your ruler. Forty centimetres, exactly. She reaches across it and holds your hand until she falls asleep, and keeps holding it after.',
      { do: { bond: { khan: 3 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.romance.soc.umbrella', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [NEAR_K, TOKYO] },
    title: 'THE UMBRELLA', sub: 'Fuchu · rain',
    beats: [
      'It starts raining on the way back from town. Khan has an umbrella. You don’t.',
      { if: LOUD, then: [
        '!! Under the umbrella the rain is a snare drum a hand’s width from your head.',
        'Khan takes one look at you, folds the umbrella up and gives it to a schoolboy at the crossing.',
        'You walk the rest of the way in the rain. She holds your hand the whole way and pretends it’s so you won’t slip.',
      ], else: [
        'She holds it so all of it is over you. By the station she’s soaked down one side.',
        'player: You’re getting wet.',
        'khan: The goddesses love a wet servant. It shows commitment.',
      ] },
      'At the bus stop she kisses you with rain running off the end of her nose. An old man in the queue says something to his wife, and his wife laughs.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.romance.soc.finish', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [NEAR_K, CAMPUS] },
    title: 'THE POST', sub: 'The training track',
    beats: [
      'Khan waits at the finishing post with a towel while you run your last thousand.',
      'You come past her blowing hard, and she kisses you before you’ve stopped moving. You’re soaked in sweat, and now so is she.',
      'Hisame clicks her stopwatch.',
      'trainer: That wasn’t in the plan.',
      'khan: It was in mine!',
      'trainer: Good split. Do it again without the interruption.',
      'You run it again. Khan is waiting at the post again, and Hisame looks the other way.',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.romance.soc.segments', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [NEAR_K, ROOM, { phase: 'program' }, { met: 'manowar' }, { notFlag: 'mowDropped' }] },
    title: 'SEGMENTS', sub: 'The cafeteria',
    beats: [
      'Khan peels a mandarin at lunch and feeds it to you a segment at a time, in public, because you “eat like a sick pigeon.”',
      'You let her. You aren’t sure when you started letting her.',
      'From the middle table, Man O’ War cups her hands round her mouth.',
      'manowar: GET A ROOM!',
      'khan: WE HAVE ONE! IT’S 214!',
      { if: LOUD, then: ['!! Man O’ War yells from across the room and Khan yells back beside you.'] },
      'The whole cafeteria laughs. Khan takes a small bow and gives you the next segment.',
    ],
  },
  {
    id: 'luft.romance.steady.del', trigger: 'turn', group: 'khanArc', priority: 16, chance: 0.4,
    when: { all: [STEADY, NOT_LEFT, HERE] },
    title: 'A PARCEL FROM MÖRÖN', sub: 'Addressed to two',
    beats: [
      'The parcel is wrapped in a flour sack and tied with horsehair. It has both your names on it, yours spelled three different ways.',
      { if: { seen: 'luft.khan.inv.steppe' }, then: ['Last time there was tea and dried curd. There’s tea and curd again, and under them, a coat.'],
        else: ['Inside there’s a brick of tea, a bag of dried curd hard enough to crack a tooth, and under them, a coat.'] },
      'It’s a del: deep blue and quilted, with a high collar and a yellow sash. Somebody cut it for a girl your height and about half Khan’s width.',
      'khan: (reading the letter) She says the German girl will be cold. She says, tell her there’s a place for her by the stove in the ger.',
      'khan: She says...',
      'Khan stops reading aloud and goes red.',
      'player: What?',
      'khan: She says it’s about time.',
      { choice: [
        { text: 'Put it on.', do: { m: { worth: 2 }, flags: { khanDel: true } },
          then: [
            'It fits. Khan ties the sash for you, three times round, and steps back.',
            'khan: Oh no. Oh, no. You look like one of us.',
            'She takes a photo with a disposable camera, sends a print to Mörön and keeps one in her wallet.',
          ] },
        { text: '“Tell her thank you.”', do: { flags: { khanDel: true } },
          then: ['khan: Tell her yourself. I’ll teach you the words.', 'It takes a week. The letter you send in the end is four lines long. Khan says it’s perfect, which is a lie, and copies it out so she can keep one.'] },
      ] },
      { do: { bond: { khan: 4 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'luft.romance.year', trigger: 'turn', group: 'khanArc', priority: 17,
    when: { all: [NEAR_K, together(24), { notFlag: 'khanBack' }] },
    title: 'THREE HUNDRED AND SIXTY-FIVE', sub: 'A year',
    beats: [
      'Khan gives you a school notebook with a rubber band round it.',
      { if: { seen: 'luft.khan.method.ledger' }, then: ['For a second your stomach drops. Then you see it’s new, and pale blue.'] },
      'There’s one word on every line, in her enormous capitals: one for every day since the first kiss.',
      '~ IMPOSSIBLE. IMPOSSIBLE. STILL IMPOSSIBLE. PRICKLY. PRICKLY (AFFECTIONATE).',
      '~ Further in: RADIANT, crossed out. SULKY. A MIRACLE. A WEDNESDAY. VIRULENT. MINE.',
      { if: { flag: 'khanSawRelapse', gte: 1 }, then: ['~ For a few days in a row there’s no word, only a knot drawn in red pen. She doesn’t explain them.'] },
      'The last line is blank.',
      'khan: I left today for you. You pick.',
      { prompt: 'Day three hundred and sixty-five.', choice: [
        { text: '“Hers.”', req: { meter: 'worth', gte: 35 }, lockText: 'Write that where she can read it? You’d never live it down.',
          do: { bond: { khan: 5 }, m: { worth: 2 }, flags: { khanYearWord: 'hers' } },
          then: ['You write it in small letters under all her big ones.', 'She reads it, shuts the notebook, and holds it against her chest without a word.'] },
        { text: '“Tired.”', do: { bond: { khan: 3 }, flags: { khanYearWord: 'tired' } },
          then: ['khan: Honest. I’ll allow it.', 'She draws a tiny bed next to it.'] },
        { text: '“Lucky.”', do: { bond: { khan: 4 }, m: { worth: 1 }, flags: { khanYearWord: 'lucky' } },
          then: ['khan: Lucky! From you! I’ll have it framed.', 'She doesn’t frame it. She leaves it open in front of the goddesses, so they can read it every morning.'] },
      ] },
      { do: { m: { stress: -6 } } },
    ],
  },

  {
    // The end of the Program, before the hailing (index.js onHail makes her follow whoever you hail).
    id: 'luft.romance.lastnight', trigger: 'turn', group: 'khanArc', priority: 22,
    when: { all: [NEAR_K, ROOM, { programYear: 3 }, { turn: [21, 22] }] },
    title: 'WHEREVER', sub: 'The dorm roof',
    beats: [
      'A month of the Program left. Khan takes you up on the roof with a blanket and a net of mandarins. It’s far too cold to be up here.',
      'khan: They’ll make you choose soon. The house, or Tracen, or nobody.',
      'player: I know.',
      'khan: I’m not asking which. I want to tell you before you choose, so it doesn’t count as an argument.',
      'khan: Wherever you hail, I hail. Even if it’s nobody. I’ve informed the goddesses. They had questions, and I answered them.',
      { prompt: 'She’s peeling a mandarin and not looking at you.', choice: [
        { text: '“Even Bavaria?”', then: ['khan: Especially Bavaria. Somebody has to be loud in that house.', 'khan: Your sister will hate me. I’m looking forward to it enormously.'] },
        { text: '“You don’t have to.”', kind: true, then: ['khan: I know. I vowed it in front of all three goddesses, you clever, stupid creature. If I take it back now they’ll laugh at me for a thousand years.'] },
        { text: 'Take her hand.', then: ['You take the hand with the mandarin in it. She lets you have the mandarin as well.'] },
      ] },
      'You stay up there until you can’t feel your feet. She hums the dawn prayer six hours early, to get it in.',
      { do: { bond: { khan: 4 }, m: { stress: -4 } } },
    ],
  },
  {
    id: 'luft.romance.race.tunnel', pool: 'race:after', once: false, cooldown: 16, chance: 0.3, weight: 6, card: false,
    when: { all: [NEAR_K, { not: { lastRace: { intl: true } } }, { not: { lastRace: { with: 'khan' } } }] },
    title: 'THE TUNNEL',
    beats: [
      { if: { lastRace: { won: true } }, then: [
        'Khan is waiting at the mouth of the tunnel, past two stewards who tried.',
        'She picks you up off the ground, silks, mud and all, and swings you round once. You’re too tired to fight it.',
        { if: LOUD, then: ['She doesn’t shout. She says it into your hair instead, over and over: my crooked miracle, my crooked miracle.'],
          else: ['khan: LOOK AT YOU! YOU CROOKED, MUDDY MIRACLE!'] },
      ], else: [
        'Khan is waiting at the mouth of the tunnel.',
        'She doesn’t say a word about the race. She puts her arms round you, mud and all, and holds on until the next field starts coming through.',
      ] },
      { do: { m: { stress: -3 } } },
    ],
  },

  // ───────────────────────── After the Program, 2005 on: referenced, never described ─────────────────────────
  {
    id: 'luft.romance.adult.wall', trigger: 'turn', group: 'khanArc', priority: 14, chance: 0.3,
    when: { all: [ADULT, NEAR_K, HOME] },
    title: 'THE WALL', sub: 'Morning',
    beats: [
      'In the morning the three goddesses are facing the wall.',
      'player: Why are they facing the wall?',
      'khan: (not looking up from her tea) They’ve seen enough.',
      'After breakfast she turns them back round one at a time and apologises to each. The Second Goddess gets the longest apology.',
      { do: { m: { stress: -4 }, bond: { khan: 2 } } },
    ],
  },
  {
    id: 'luft.romance.adult.drum', trigger: 'turn', group: 'khanArc', priority: 14, chance: 0.3,
    when: { all: [ADULT, NEAR_K, HOUSE, { seen: 'luft.khan.bavaria.arrival' }, { met: 'konig' }] },
    title: 'DO NOT DISTURB', sub: 'The Institute',
    beats: [
      'The doors at the Institute don’t lock from the inside. They’ve never needed to, the bursar says.',
      'Khan solves this by hanging her drum on the outside handle.',
      'On Sunday afternoon your sister comes down the east corridor with a chess problem for you, sees the drum, and stops.',
      'She turns round and goes back the way she came, on the toes of her steel-soled boots. Nobody at the Institute has ever seen her do that.',
      '--',
      'That evening, over the board:',
      'konig: Your drum was on the door.',
      'khan: It was!',
      'Your sister moves a knight. She doesn’t look at either of you.',
      'konig: Check.',
      { do: { m: { stress: -3 }, bond: { khan: 2, konig: 1 } } },
    ],
  },
  {
    id: 'luft.romance.adult.late', trigger: 'turn', group: 'khanArc', priority: 14, chance: 0.3,
    when: { all: [ADULT, NEAR_K, HOME] },
    title: 'SEVEN O’CLOCK', sub: 'Morning',
    beats: [
      'Khan wakes at seven, sees the clock, and sits bolt upright.',
      'khan: The dawn prayer. I missed the dawn prayer. I have never once missed the dawn prayer. Not with flu. Not on a camel.',
      'player: They’ll live.',
      'She lies back down, slowly, and thinks about it.',
      'khan: They were young once. They’ll understand.',
      'player: Were they?',
      'khan: No. But they’ll have heard about it.',
      'She says the prayer at half past seven, in bed, at a whisper, with her face in your neck. It takes twice as long as usual, because she keeps laughing.',
      { do: { m: { stress: -4, energy: 4 } } },
    ],
  },
];

// ═════════════════════════ DATES (core.js DATES; the engine applies bond, stress, money) ═════════════════════════
const DATE_SCENES = [
  {
    id: 'luft.romance.date.chapel', pool: 'date:chapel', title: 'THE CHAPEL', sub: '{date}', card: false,
    beats: [
      'Six pews and whitewashed walls. It smells of cold stone and old wax.',
      'Khan lights a candle for each of her goddesses in somebody else’s church and asks you not to tell the priest.',
      { if: LOUD, then: ['It’s the quietest room in Bavaria. Even her whisper hangs in the air a second before it goes.'],
        else: [{ if: DEAF, then: ['The candle flames hardly move. Nothing in here does.'] }] },
      'You sit at the back for an hour. Halfway through she puts her head on your shoulder and goes on praying from there.',
      'In the porch on the way out she kisses you, under a sign that asks visitors to be respectful.',
      'khan: I was! I was very respectful. I kept my voice down the whole time.',
    ],
  },
  {
    id: 'luft.romance.date.starnberg', pool: 'date:starnberg', title: 'STARNBERG', sub: '{date}', card: false,
    beats: [
      'The lake is grey and flat, and the boathouse is shut, as always.',
      'Khan tries to bless a swan. It hisses at her, and she says that counts.',
      { random: [
        ['You sit on the boathouse step out of the wind. She tells you about the big lake north of Mörön, which freezes so hard the lorries drive straight across it all winter. She always wanted to ride on one.'],
        ['You sit on the end of the jetty with your boots over the water. She leans on you and you lean back, and between you, you stay upright.'],
      ] },
      { if: { month: [11, 12, 1, 2, 3] }, then: ['It’s bitterly cold. She grew up somewhere colder, and reminds you every few minutes, very smug, with her teeth chattering.'] },
      'On the S-Bahn home she keeps your hand on her knee and hisses at anyone who looks, like the swan.',
    ],
  },
  {
    id: 'luft.romance.date.christkindl', pool: 'date:christkindl', title: 'THE CHRISTMAS MARKET', sub: '{date}', card: false,
    beats: [
      'Marienplatz is packed shoulder to shoulder, and the whole square smells of roast almonds.',
      { if: LOUD, then: [
        '!! A brass band starts up on the town-hall balcony.',
        { if: { owned: 'earplugs' }, then: ['The plugs take the top off it. Khan keeps herself between you and the town-hall balcony all evening anyway, like a wall that won’t stop talking.'],
          else: ['Khan keeps herself between you and the town-hall balcony all evening, like a wall that won’t stop talking.'] },
      ] },
      'She buys a wooden star for each goddess and a paper cone of almonds for you, and feeds you the almonds one at a time as you walk.',
      { if: KNOWS, then: ['At the Glühwein stall she buys two mugs of the children’s punch without asking, hands you one, and doesn’t say a word about it.'] },
      'Under the town-hall clock she kisses you with sugar on her mouth, in front of about four thousand Bavarians.',
      'khan: Merry Christmas. That’s the right one, isn’t it? It’s his birthday.',
    ],
  },
  {
    id: 'luft.romance.date.yamanote', pool: 'date:yamanote', title: 'THE LOOP', sub: '{date}', card: false,
    beats: [
      'The Yamanote line goes round central Tokyo in a circle: twenty-nine stations, about an hour. If you never get off, you only pay once.',
      'You get on at Shinjuku at ten at night, after the rush, and take the end seats.',
      { if: LOUD, then: ['The brakes shriek into every station. By Ōtsuka Khan has worked out which ones are worst, and puts her hands over your ears for those.'] },
      'Khan names every station as it comes up, and blesses most of them. She refuses to bless Shibuya.',
      'Somewhere after Tokyo station she falls asleep on your shoulder. Her hair is in your mouth. You don’t move it.',
      'You go round twice. You don’t wake her at Shinjuku the second time either, and you only just make the last train back to Fuchu.',
    ],
  },
  {
    id: 'luft.romance.date.snow', pool: 'date:snow', title: 'SNOW', sub: '{date}', card: false,
    beats: [
      'It snows in Fuchu overnight, five centimetres, enough to stop the buses.',
      { if: LOUD, then: [
        'You go out at eleven, and the whole city has gone soft. Snow eats sound. Even the trains on the Keiō line sound wrapped in a blanket.',
        'You stand in the middle of the road and listen to nothing. You didn’t know Tokyo could do that.',
      ], else: ['You go out at eleven. The street is white and empty, and yours are the only footprints in it.'] },
      'Khan is unbearably smug. Where she grew up, five centimetres is a light dusting, and she tells every snowman you pass.',
      'Then she builds one anyway, a very small one, with a mandarin for a nose and three pebbles on its front for the goddesses.',
      'Under the streetlight she kisses you with snow in her eyelashes. Her nose is freezing.',
    ],
  },
  {
    id: 'luft.romance.date.hakone', pool: 'date:hakone', title: 'HAKONE', sub: '{date}', card: false,
    beats: [
      'Two hours on the Odakyū line and a bus up the mountain. The ryokan is on the river, all dark wood and paper doors.',
      'Dinner comes to your room on twelve small plates. Khan wants to know the name of every one, and then eats yours as well.',
      { if: LOUD, then: ['All evening the only sound is the river going over rocks under the window. You keep waiting for it to get to you. It never does.'] },
      { if: ADULT, then: [
        'The maid lays out two futons side by side, bows, and slides the door shut behind her.',
        'Khan looks at the door, then at you.',
        'khan: I left the goddesses at home. On purpose.',
        '--',
        'In the morning breakfast is laid out in the next room, and the maid is very careful not to look at either of you.',
        'khan: (pouring the tea) She knows.',
        'player: She doesn’t know.',
        'khan: She knows. She’s a professional.',
      ], else: [
        'The maid lays out two futons a polite distance apart. Khan drags hers across the moment the door shuts.',
        'You fall asleep talking, hands linked over the join, with the river going under the window.',
      ] },
    ],
  },
  {
    id: 'luft.romance.date.hut', pool: 'date:hut', title: 'THE HUT', sub: '{date}', card: false,
    beats: [
      'Three hours up through the pines and then over bare rock, until the trees give up.',
      'The hut is one stone room with a stove and a single window. Below it the whole valley goes blue in the evening.',
      { if: LOUD, then: ['Up here there’s the wind, and cowbells somewhere far below, and that’s all. You sit on the step and let your shoulders come down from round your ears.'] },
      'Khan stands on the rock outside with her arms out and says this is the first place in Europe that’s the right size.',
      'khan: My grandmother would like it. She’d say it needs more sky.',
      'There’s one bunk.',
      'khan: (delighted) One bed. Scandalous. I’m telling the elders.',
      '--',
      'In the morning the stove has gone out and neither of you wants to get up and light it. Khan loses, by rules she makes up on the spot.',
    ],
  },
];

// ═════════════════════════ FRIENDSHIP TRAINING (pool train:friend) ═════════════════════════
// Someone at Trusted or above trains beside you. ctx.target is her id, ctx.stat the facility. The
// engine applies the gains and the stress relief; these add a few lines and a small extra at most.
// Partners are only drawn from people who are around, so era and place are handled already.
const FRIENDS = [
  // ── Khan ──
  {
    id: 'luft.friend.khan.paper', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', { rstage: 'khan', lte: 2 }, NOT_LEFT, RUN),
    beats: [
      { if: DEAF, then: ['Khan jogs beside you holding up the racing paper, open at its verdict on you, so you can’t miss it.', '~ THE OTHER SISTER IS A PASSENGER.'],
        else: ['Khan jogs beside you reading the racing paper’s verdict on you out loud.', 'khan: “THE OTHER SISTER IS A PASSENGER!”'] },
      'You finish the last rep a full second up, mostly to get away from it.',
      'khan: (wheezing) Passenger! HA!',
      { do: { rivalry: { khan: 1 } } },
    ],
  },
  {
    id: 'luft.friend.khan.knees', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NEAR_K, AT('strength', 'willpower')),
    beats: [
      'Khan holds your feet for sit-ups and kisses your knee on every tenth one.',
      { if: CAMPUS, then: ['Hisame becomes very interested in her clipboard.'] },
      'khan: Ninety-nine. A hundred. Both knees. Magnificent knees.',
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.pool', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NEAR_K, AT('stamina')),
    beats: [
      'Khan swims the lane next to yours and comes up at every wall to tell you you’re beautiful, with her goggles on.',
      { if: LOUD, then: ['The pool hall throws it back at you three times. You swim faster to get out from under it.'] },
      { do: { stats: { stamina: 2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.film', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NOT_LEFT, AT('intelligence')),
    beats: [
      'Khan sits in on your film session and gives every runner on the tape the name of a minor demon.',
      'She’s right about the pace in the second race. That annoys you enough to go back through it frame by frame.',
      { do: { stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.press', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NOT_LEFT, AT('charisma')),
    beats: [
      'Khan plays the press at your mock press conference, from the back row, at full volume.',
      'khan: MISS LÜFT! MISS LÜFT! IS IT TRUE YOU SULK IN YOUR SLEEP?',
      'You answer without blinking. After her, the real ones are going to be easy.',
      { do: { stats: { charisma: 2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.left', pool: 'train:friend', priority: 1, cooldown: 6, title: 'WITH KHAN', card: false,
    when: WITH('khan', { flag: 'khanLeft' }),
    beats: [
      'Khan trains in the next lane and doesn’t say a word to you.',
      { if: DEAF, then: ['On the last rep, when you start to fade, she touches the back of your hand once on the way past.'],
        else: ['On the last rep, when you start to fade, she says your name once, at a normal volume.'] },
      'You don’t fade.',
    ],
  },

  // ── König ──
  {
    id: 'luft.friend.konig.stride', pool: 'train:friend', cooldown: 10, title: 'TWO FINGERS', card: false,
    when: WITH('konig', RUN),
    beats: [
      { if: HOUSE, then: ['Your sister runs the yard beside you at half past four in the dark, without a word.'],
        else: ['König runs a lap beside you without a word.'] },
      'At the six hundred she reaches over and taps your right hip twice with two fingers. Your stride opens up by a hand.',
      'She doesn’t look round, and you don’t say thank you. Your stride stays longer all week.',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.friend.konig.wall', pool: 'train:friend', cooldown: 10, title: 'LITTLE FINGER', card: false,
    when: WITH('konig', AT('willpower')),
    beats: [
      'König takes the wall next to yours, back flat, eyes on nothing. Neither of you speaks.',
      'When your legs start to shake, she moves her little finger across so it rests against yours.',
      'You last another full minute.',
      { do: { stats: { willpower: 2 } } },
    ],
  },
  {
    id: 'luft.friend.konig.film', pool: 'train:friend', cooldown: 10, title: 'WHERE', card: false,
    when: WITH('konig', AT('intelligence')),
    beats: [
      'König puts on the tape of one of her own races and stops it at the four hundred.',
      'konig: Where?',
      'You point at a gap on the rail. She runs it on. She went exactly there.',
      'konig: Good.',
      { do: { stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.friend.konig.press', pool: 'train:friend', cooldown: 10, title: 'THE FOURTH QUESTION', card: false,
    when: WITH('konig', AT('charisma')),
    beats: [
      'König watches your mock press conference from the back with her arms folded.',
      'Afterwards, on the stairs, without stopping:',
      'konig: You smiled at the fourth question. Don’t.',
      'Nobody else noticed.',
    ],
  },
  {
    id: 'luft.friend.konig.any', pool: 'train:friend', cooldown: 6, title: 'IN STEP', card: false,
    when: WITH('konig'),
    beats: [
      'König trains beside you all session without a word. When you finish she hands you her stopwatch, already stopped on your time, and walks off.',
    ],
  },
  {
    // After you told her you want her crown (konig.js), she gives you nothing else.
    id: 'luft.friend.konig.war', pool: 'train:friend', priority: 1, cooldown: 6, title: 'SPLITS', card: false,
    when: WITH('konig', { flag: 'konigWar' }),
    beats: [
      'König gives you splits and nothing else. Every one of them is right to the tenth.',
    ],
  },

  // ── Caviar ──
  {
    id: 'luft.friend.caviar.sorry', pool: 'train:friend', cooldown: 10, title: 'SORRY', card: false,
    when: WITH('caviar', AT('speed', 'strength')),
    beats: [
      'Caviar runs the two hundreds with you and finishes a length up every time.',
      'caviar: Sorry! Sorry. I’ll go slower.',
      'player: Don’t you dare.',
      'She doesn’t. She apologises at every finish line anyway, out of breath, until you’re both laughing too hard to run.',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.friend.caviar.pool', pool: 'train:friend', cooldown: 10, title: 'LENGTHS', card: false,
    when: WITH('caviar', AT('stamina')),
    beats: [
      'Caviar swims the next lane and waits for you at the end of every length, treading water, and apologises for waiting.',
      { if: LOUD, then: ['She counts your lengths for you at the volume you once told her was best. She wrote it down.'] },
    ],
  },
  {
    id: 'luft.friend.caviar.any', pool: 'train:friend', cooldown: 6, title: 'WITH CAVIAR', card: false,
    when: WITH('caviar'),
    beats: [
      { if: HOUSE, then: [
        'In the Institute yard Caviar trains in borrowed Königsstätten whites, too long at the cuffs.',
        'She still beats you to the wall, and says sorry to the wall.',
      ], else: [
        'Caviar stretches beside you and tells you about her mum’s chickens, all eleven, by name.',
        'By the last chicken your hamstrings have stopped complaining.',
      ] },
    ],
  },

  // ── Flight ──
  {
    id: 'luft.friend.flight.watch', pool: 'train:friend', cooldown: 10, title: 'HUNDREDTHS', card: false,
    when: WITH('flight', AT('speed', 'stamina')),
    beats: [
      'Flight has built a stopwatch out of a calculator, a relay and a lot of solder. It reads to the hundredth.',
      { if: DEAF, then: ['There’s a little red bulb on the top that flashes at every split. She wired it in for you and won’t talk about it.'],
        else: [{ if: LOUD, then: ['It used to beep. She took the beeper out for you, put a red bulb in its place, and won’t talk about it.'],
          else: ['It beeps at every split. She calls the beep “a design concession.”'] }] },
      'flight: Your second two hundred was eleven hundredths slow. Don’t argue. The machine doesn’t lie. You do.',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.friend.flight.film', pool: 'train:friend', cooldown: 10, title: 'FOUR CENTIMETRES', card: false,
    when: WITH('flight', AT('intelligence', 'strength')),
    beats: [
      'Flight runs your race tape through her own projector one frame at a time and measures your stride off the wall with a steel rule.',
      'flight: Your left foot lands four centimetres long. It’s been costing you since spring.',
      'flight: You’re welcome. No, don’t say it.',
      { do: { stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.friend.flight.any', pool: 'train:friend', cooldown: 6, title: 'WITH FLIGHT', card: false,
    when: WITH('flight'),
    beats: [
      'Flight times you from the infield with her arms folded and says nothing encouraging all session.',
      'That night your keitai buzzes three times.',
      '~ “good session”',
      '~ “statistically”',
      '~ “nvm”',
    ],
  },

  // ── Flora (until she retires) ──
  {
    id: 'luft.friend.flora.tea', pool: 'train:friend', cooldown: 10, title: 'PROPERLY', card: false,
    when: WITH('flora'),
    beats: [
      'Flora brings a thermos of tea to the track and won’t let you near it until you’ve stretched properly.',
      'Properly turns out to be twenty minutes. She does every one of them with you, in her old boots.',
      'The tea is chamomile and something from the greenhouse she won’t name.',
      { do: { m: { energy: 4 } } },
    ],
  },
  {
    id: 'luft.friend.flora.step', pool: 'train:friend', cooldown: 10, title: 'THE GREENHOUSE STEP', card: false,
    when: WITH('flora', RUN),
    beats: [
      'Afterwards Flora sits you on the greenhouse step for your hamstring stretch, holding your heel up with one hand and pouring tea with the other.',
      'flora: Breathe out. Further. There. That’s what you’ve been carrying around all week.',
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.friend.flora.loop', pool: 'train:friend', cooldown: 10, title: 'THE LONG LOOP', card: false,
    when: WITH('flora', AT('stamina')),
    beats: [
      'Flora jogs the long loop beside you at an easy pace and talks about compost the whole way.',
      'You’re three kilometres further on than you meant to be before you notice she’s doing it on purpose.',
    ],
  },

  // ── Man O' War (the Program years) ──
  {
    id: 'luft.friend.manowar.hill', pool: 'train:friend', cooldown: 10, title: 'MELON BREAD', card: false,
    when: WITH('manowar', AT('strength')),
    beats: [
      'Man O’ War turns hill repeats into a contest, with half the middle table watching from the top. Loser buys melon bread for everyone.',
      { if: LOUD, then: ['!! Man O’ War blows a referee’s whistle to start each rep.'] },
      'You lose five to four and buy melon bread for eleven people.',
      'manowar: Rematch Thursday. New rules.',
      { do: { stats: { strength: 2 }, m: { money: -1300 } } },
    ],
  },
  {
    id: 'luft.friend.manowar.rules', pool: 'train:friend', cooldown: 10, title: 'NEW RULES', card: false,
    when: WITH('manowar', AT('speed', 'stamina')),
    beats: [
      'Man O’ War invents a new rule for every rep. Hop the last ten metres. Run it while she reads your horoscope out loud.',
      'Every rule is stupid. You get faster anyway, and she claims the credit.',
    ],
  },
  {
    id: 'luft.friend.manowar.any', pool: 'train:friend', cooldown: 6, title: 'WITH MAN O’ WAR', card: false,
    when: WITH('manowar'),
    beats: [
      { if: { flag: 'mowBored', gte: 1 }, then: [
        'Man O’ War trains beside you for half the session, then spots someone more interesting across the track and goes.',
        'You finish without her. You were nearly at her pace.',
      ], else: [
        'Man O’ War bets you a week of lunches on the session. You don’t remember agreeing.',
        'You win. She pays up in full at the middle table, in front of everyone, with a speech.',
      ] },
    ],
  },
];

// ═════════════════════════ CHATTER, MAIL, GOALS ═════════════════════════
const CHATTER = [
  // Thorn in your side
  { when: { all: [{ rstage: 'khan', eq: 1 }, NOT_LEFT, { chance: 0.5 }] }, text: 'Khan steals the last mandarin off your desk, eats it in front of you, and leaves the peel in your shoe. You hate her all through morning training, which is your fastest of the week.' },
  { when: { all: [{ rstage: 'khan', eq: 1 }, NOT_LEFT, { chance: 0.5 }] }, text: 'You catch yourself watching the door for Khan. You decide it’s because she’s loud and you want some warning.' },
  // Something there
  { when: { all: [{ rstage: 'khan', eq: 2 }, ROOM, { chance: 0.5 }] }, text: 'Khan reads herself to sleep on your bed instead of hers. You do your homework on hers, and in the morning neither of you mentions it.' },
  { when: { all: [{ rstage: 'khan', eq: 2 }, { chance: 0.5 }] }, text: 'Khan calls you “cutie” at lunch, the way she always does, except this time it comes out soft. She spends the rest of the meal insulting your posture to make up for it.' },
  { when: { all: [{ rstage: 'khan', eq: 2 }, { chance: 0.5 }] }, text: 'Khan works a knot out of your calf after training with both thumbs, scowling the whole time, as if it’s a punishment and she hasn’t decided for which of you.' },
  // Together
  { when: NEAR_K, text: 'Khan kisses the top of your head every time she passes your chair, as if she’s blessing it. You stop flinching by the evening. By the end of the week you’re leaning into it.' },
  { when: NEAR_K, text: 'Khan hugs you from behind while you lace your boots, and stays there with her chin on your head, narrating your knots.' },
  { when: { all: [NEAR_K, CAMPUS] }, text: 'Khan walks you to the gym swinging your hand like a child on the way to school. You’d deny it under oath.' },
  { when: { all: [NEAR_K, CAMPUS] }, text: 'Khan calls you “my magnificent sour plum” in front of Hisame. Hisame writes something down.' },
  { when: NEAR_K, text: 'Khan falls asleep halfway through a sentence about the Second Goddess, with her face in your shoulder. You finish the sentence for her in your head. You’ve heard it enough times.' },
  { when: NEAR_K, text: 'You fix the collar of Khan’s coat without thinking. She stands very still and lets you, and walks round for an hour afterwards touching it.' },
  { when: NEAR_K, text: 'Khan puts her freezing hands on the back of your neck to watch you jump, then leaves them there to warm up. You tip your head back into them.' },
  // Steady
  { when: { all: [NEAR_K, STEADY] }, text: 'Khan tells a stranger at the station that you’re the finest, crossest woman in the hemisphere. The stranger agrees, to be polite.' },
  { when: { all: [NEAR_K, STEADY] }, text: 'You catch yourself humming her dawn prayer while you brush your teeth. You stop. Khan saw. She is never, ever going to let it go.' },
];

const MAIL = [
  { id: 'k.r.s2.cutie', text: ['good luck today cutie ♡', 'that heart is a mistake', 'the phone did it (｀Д´)'], when: { all: [{ rstage: 'khan', eq: 2 }, NOT_LEFT] }, once: true },
  { id: 'k.r.adj', text: ['my sulky little miracle', 'my crooked winner ★', 'my duchess of nothing in particular ♡', '(i made a list on the train. it is long. you get one a day) ☆'], when: { all: [TOGETHER, NOT_LEFT] } },
  { id: 'k.r.night', text: 'goodnight ☆ (i am two metres away. i am mailing anyway) (≧▽≦) ♡', when: { all: [NEAR_K, HOME] } },
  { id: 'k.r.knees', text: ['one kiss for each knee ♡♡', 'and one for the face. the sulky one. you know the one (≧▽≦)'], when: { all: [TOGETHER, NOT_LEFT, { registered: true }] } },
  { id: 'k.r.gloves', text: 'your hands were cold at lunch (´・ω・`) i am knitting you gloves. i cannot knit. the goddesses will guide the needles ♪', when: { all: [NEAR_K, { month: [11, 12, 1, 2] }] }, once: true },
  { id: 'k.r.far', text: ['it is three in the morning here', 'i put your sweater on the other pillow so it looks like you', 'it does not look like you (T_T)♡'], when: { all: [TOGETHER, NOT_LEFT, { not: HERE }] } },
];

const GOALS = [
  { text: 'Stop saying “cutie” to the German girl like I mean it.', when: { all: [{ rstage: 'khan', eq: 2 }, NOT_LEFT] } },
  { text: 'A new word for the German girl every day. No repeats.', when: { all: [TOGETHER, NOT_LEFT] } },
  { text: 'Learn to waltz. Lead.', when: { all: [TOGETHER, NOT_LEFT, { seen: 'luft.romance.eve.waltz' }] } },
];

// ═════════════════════════ DIARY (her own hand) ═════════════════════════
const DIARY = [
  // The wait
  { id: 'd.romance.thorn', priority: 5, cooldown: 16, tone: 'flat', when: { all: [{ rstage: 'khan', eq: 1 }, NOT_LEFT] },
    text: [
      'Khan said my stride looks like a folding chair. I ran the thousand two tenths faster to spite her and then she looked so happy about it I wanted to throw my spikes at her. She does it on purpose. I KNOW she does it on purpose. It still works, which is the worst part, honestly.',
      'She laughed at something I said at dinner. A real one, not her shouting laugh. I’ve been trying to work out what I said ever since so I can say it again.',
    ] },
  { id: 'd.romance.something', priority: 5, cooldown: 16, tone: 'warm', when: { all: [{ rstage: 'khan', eq: 2 }, ROOM] },
    text: [
      'She talks in her sleep, in Mongolian. I don’t know what about. Hell, it could be about me. It’s probably about yaks.',
      'Her bed is forty centimetres from mine. I didn’t measure. I’m just good with distances.',
    ] },
  { id: 'd.romance.almost', priority: 40, once: true, tone: 'shaky', when: { flag: 'khanAlmost' },
    text: 'The lights came back on. That’s the whole entry. The lights came back on and the dorm mother knocked and Khan was on her own bed so fast I thought I’d dreamt it, and I didn’t, I know I didn’t. I’ve never wanted the power company to be worse at its job before.' },
  { id: 'd.romance.shirt', priority: 30, once: true, tone: 'warm', when: { flag: 'khanShirt' },
    text: 'Still wearing her shirt. Day three. It needs a wash. Tomorrow. Maybe.' },
  { id: 'd.romance.wait', priority: 30, once: true, tone: 'flat', when: { all: [{ rstage: 'khan', eq: 2 }, { flag: 'khanTooEarly', gte: 1 }, NOT_LEFT] },
    text: 'She said ask her later. Properly. LATER, like it’s a train timetable and I’ve turned up on the wrong platform. I want to be angry about it and mostly I’ve just been counting weeks on the calendar.' },
  // Together
  { id: 'd.romance.second', priority: 40, once: true, tone: 'warm', when: { seen: 'luft.romance.second' },
    text: 'Second kiss. She asked for it FORMALLY. Hands behind her back like she was about to sing at a school concert. I think I’ll be seeing that for the rest of my life.' },
  { id: 'd.romance.love', priority: 40, once: true, tone: 'warm', when: { flag: 'khanLoveSaid', eq: 'mn' },
    text: 'Three words. Every night for weeks, and I thought they were for my knees. Hell. I said it back and she cried and pretended it was because she’d hit her head, which she had, but that wasn’t why. I don’t know what to do with my hands today.' },
  { id: 'd.romance.love.de', priority: 40, once: true, tone: 'warm', when: { flag: 'khanLoveSaid', eq: 'de' },
    text: 'Said it back in German so she’d have to go and look it up. She was outside the library before it opened. Three people told me. I picked German because I didn’t trust myself to say it in anything she could answer straight away, which is cowardly, and it still counts. It counts..!' },
  { id: 'd.romance.notsaid', priority: 40, once: true, tone: 'shaky', when: { flag: 'khanLoveSaid', eq: 'not' },
    text: 'I know what it means now. Every night she says it, and every night I don’t. I want to, I want to so much it’s like trying to talk underwater, and then she’s asleep and it’s tomorrow.' },
  { id: 'd.romance.stairs', priority: 40, once: true, tone: 'warm', when: { seen: 'luft.romance.stairs' },
    text: 'Stairs dream. She counted me back up. I don’t remember getting past thirty. It’s the first time I’ve ever woken up from that one glad I was still here. Strange thing to write down. I’m leaving it in.' },
  { id: 'd.romance.daily', priority: 6, cooldown: 14, tone: 'warm', when: NEAR_K,
    text: [
      'She calls me hers in front of people now. I pretend I hate it. I don’t hate it. I’m writing that down so there’s a record somewhere, and then I’m hiding this book.',
      'Woke up first. She sleeps with one arm over her head like she’s waving at somebody in a dream. I watched her for ten minutes like a creep and I’d do it again.',
      'Her hands are always cold and she always puts them on my neck, on purpose, every time. I’ve started wearing my collar down for it. What is wrong with me..!',
      'Kissed her on the stairs before training. Nobody saw. Now I think about it every time I go up those stairs, which is about eight times a day.',
      'She asked what I was thinking and I said nothing. It was her. It’s basically always her, which is embarrassing, and I’m not telling her, she’s loud enough already.',
    ] },
  { id: 'd.romance.tokyo', priority: 6, cooldown: 20, tone: 'warm', when: { all: [NEAR_K, TOKYO] },
    text: 'She fell asleep on my shoulder on the Keiō line and I missed our stop on purpose. Two stops. We walked back in the dark with her hanging off my arm, complaining about my bony shoulder the whole way.' },
  { id: 'd.romance.steady', priority: 6, cooldown: 16, tone: 'warm', when: { all: [NEAR_K, STEADY] },
    text: [
      'Steady, she said again at breakfast, like a weather report. Steady, with a chance of drum. I laughed into my rice and she looked at me like I’d hung the moon. I want to note that I have not hung the moon.',
      'Bought her the good incense from the temple shop and didn’t make it an event. Just left it on her pillow. Who am I.',
    ] },
  { id: 'd.romance.del', priority: 30, once: true, tone: 'warm', when: { flag: 'khanDel' },
    text: 'Her grandmother sent me a coat. Me. Blue, with a yellow sash, and it fits, which means somebody in Mongolia has been told exactly how thin I am. I wore it to breakfast. Nobody laughed. Khan nearly did, and then didn’t, and looked at me instead.' },
  { id: 'd.romance.late', priority: 30, once: true, tone: 'warm', when: { all: [ADULT, { seen: 'luft.romance.adult.late' }] },
    text: 'Missed my alarm. Khan missed her prayer, which has never happened, she says, not even on a camel. Neither of us is sorry. I’m not writing down why.' },
];

// ═════════════════════════ THE VOICE (after Khan speaks) ═════════════════════════
const VOICE = [
  { text: 'You’re a job. She told you so on the roof.', after: ['khan'], when: { all: [{ rstage: 'khan', in: [1, 2] }, { seen: 'luft.khan.why' }] } },
  { text: 'Four girls in that notebook. You’re page five.', after: ['khan'], when: { all: [{ rstage: 'khan', lt: 3 }, { seen: 'luft.khan.method.ledger' }] } },
  { text: 'She says “mine” about her mandarins too.', after: ['khan'], when: TOGETHER },
  { text: 'Give it a year. Loud people get bored.', after: ['khan'], when: { all: [TOGETHER, { meter: 'worth', lt: 40 }] } },
  { text: 'She hasn’t seen the bad nights yet. Not properly.', after: ['khan'], when: { all: [TOGETHER, { notFlag: 'khanKnowsDrink' }, { suspicion: 'khan', lt: 1 }, { meter: 'alcohol', gte: 20 }] } },
];

export default {
  events: [...BURN, ...LOVE, ...DATE_SCENES, ...FRIENDS],
  castLife: { khan: { mail: MAIL, goals: GOALS } },
  chatter: { khan: CHATTER },
  diary: DIARY,
  voice: VOICE,
};
