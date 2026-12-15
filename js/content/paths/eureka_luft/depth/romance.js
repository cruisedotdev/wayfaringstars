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
      'Khan has taped this week’s racing paper to the wardrobe door. Under your name it says “the other sister,” and she’s gone over it twice in red pen so you can read it from your bed.',
      'Over König’s name she’s drawn a big crown.',
      'khan: They think you’re the spare! And I agree with them! A spare duchess on two spare little legs. Read it every morning until it makes you sick.',
      { choice: [
        { text: 'Tear it down.', do: { rivalry: { khan: 4 } },
          then: ['It comes away in three pieces. She watches you do it with her chin in her hands, grinning.', 'khan: There it is! That face! Wear it to the gate on Sunday and scare somebody.'] },
        { text: '“Say that again.”', do: { rivalry: { khan: 3 }, bond: { khan: 2 } },
          then: [
            { if: { seen: 'luft.khan.thorn.line' }, then: ['You cross the tape down the middle of the room. She doesn’t get off her bed, so you end up standing right over her.'],
              else: ['You end up standing right over her bed. She doesn’t move an inch.'] },
            'khan: (slower, smiling up at you) A spare. Duchess.',
            'You’re close enough to see a chip out of one of her front teeth. Your heart’s pounding, and you don’t want to think about why, and neither of you steps back until the radiator knocks.',
            'player: You’re a fucking menace, you know that?',
          ] },
        { text: 'Get into bed and switch the light off.', do: { rivalry: { khan: 2 }, stats: { willpower: 2 } },
          then: ['She reads it out to the dark five more times anyway, leaning on a different word every time.'] },
      ] },
      { if: DEAF, then: ['An hour later you’re still awake and furious, and over on her side her shoulder is going up and down, slow and even. She called you a spare and then fell asleep, and you could honestly kill her.'],
        else: ['An hour later you’re still awake and furious, and over on her side she’s breathing slow and even. She called you a spare and then fell asleep, and you could honestly kill her.'] },
    ],
  },
  {
    id: 'luft.romance.burn.collar', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [{ rstage: 'khan', eq: 1 }, CAMPUS, NOT_LEFT] },
    title: 'BY THE COLLAR', sub: 'The training track',
    beats: [
      'According to Khan you’ve been stretching too long, so she grabs you by the collar and marches you to the start line.',
      'khan: Lazy, lazy duchess! The goddesses have watched you touch your toes for twenty minutes. All three of them have dozed off!',
      'player: Get off me, dude, what the hell.',
      'You shove her off. She laughs and grabs your collar again.',
      { if: DEAF, then: ['She stands at the rail holding up your split on a piece of card every 200 meters, the time for each stretch. Every one is a lie, slower than you know you ran.'],
        else: ['She yells your split from way down the rail every 200 meters, the time for each stretch. Every one is a lie, slower than you know you ran.'] },
      'You run the 1,000 out of spite. It’s your fastest all month.',
      '--',
      'In the shower afterwards it hits you that Khan only touches you when she’s trying to make you angry, and that you’ve started waiting for it.',
      'khan: (from the next stall) The last split was real, by the way! That one was all you!',
      { do: { stats: { speed: 3 }, rivalry: { khan: 2 } } },
    ],
  },
  {
    id: 'luft.romance.burn.shirt', pool: 'evening:khan', once: true, chance: 0.5, priority: 1,
    when: { all: [{ rstage: 'khan', eq: 2 }, ROOM, NOT_LEFT] },
    title: 'LAUNDRY', sub: 'Room 214', card: false,
    beats: [
      'The laundry came back from the dorm machines mixed up again, and you’re halfway through your reading before you notice the T-shirt you pulled on is hers.',
      'It’s too big in the shoulders and smells of sandalwood and the cheap soap she likes.',
      'You don’t take it off, and you’re not going to think about why.',
      'Khan comes back from the showers with a towel on her head, sees it, and stops dead in the doorway, and for once in her life she has nothing to say.',
      'khan: That’s… That’s mine.',
      'Your ears go hot.',
      { choice: [
        { text: '“I know.”', do: { bond: { khan: 4 }, flags: { khanShirt: true } },
          then: ['She opens her mouth, shuts it again, and gets into bed facing the wall.', 'khan: (at lights out, to the wall) Goodnight. … Goodnight, I said! I hope it itches, you little thief.'] },
        { text: '“It was on my side.”', do: { rivalry: { khan: 3 }, bond: { khan: 2 } },
          then: ['khan: Everything ends up on your side! My mandarins! My red pen! My good socks, twice! Half my thoughts, all day long! It’s disgraceful!', 'She doesn’t ask for the shirt back.'] },
        { text: 'Change in the bathroom down the hall and give it back.', do: { rivalry: { khan: 2 } },
          then: ['You hand it to her folded. She shoves it under her pillow.', 'khan: Don’t look at me! It’s my shirt. It smells of you now, and I’m keeping it there.'] },
      ] },
    ],
  },
  {
    id: 'luft.romance.burn.typhoon', trigger: 'turn', group: 'khanArc', priority: 19, chance: 0.6,
    when: { all: [{ rstage: 'khan', eq: 2 }, ROOM, NOT_LEFT, { month: [9, 10] }, { notFlag: 'khanConfessed' }] },
    title: 'TYPHOON', sub: 'Room 214 · the power’s out',
    beats: [
      'The typhoon comes in after dark. By nine the power’s out, and the dorm mother is going door to door with a flashlight telling everybody to stay away from the windows.',
      { if: DEAF, then: [
        'The building leans over in the gusts and comes back. Through the floor you can feel the window frame shuddering in its putty.',
        'Khan lights one candle in front of the goddesses and sits down on the floor with her back against your bed.',
        'At some point she turns around. Then her forehead is against yours, and you honestly don’t know which one of you did that.',
      ], else: [{ if: LOUD, then: [
        '!! The wind starts screaming through the gap in the window frame.',
        'It holds one note, then a higher one, and the rain hits the glass like gravel off a shovel, over and over.',
        'You’re on the floor between the beds with your hands over your ears, and you don’t remember getting down there.',
        'Khan gets one candle lit on the shelf, then kneels down in front of you and puts her hands over yours. She doesn’t say a word, and she doesn’t take them away.',
        'At some point her forehead is against yours, and you honestly don’t know which one of you did that.',
      ], else: [
        'The wind howls through the gap in the window frame. Khan lights one candle in front of the goddesses and sits down on the floor with her back against your bed.',
        'At some point she turns around. Then her forehead is against yours, and you honestly don’t know which one of you did that.',
      ] }] },
      'The candle flame is lying sideways in the draft. She’s close enough that you can feel her breathing, and you both know what happens if either of you moves.',
      { prompt: 'Neither of you moves.', choice: [
        { text: 'Stay exactly where you are.', then: ['You stay. So does she. Her thumb moves once along your jaw and stops, and you can feel her hand shaking.'] },
        { text: 'Say her name.', then: [
          'player: Khan.',
          'khan: (barely) Don’t. Please, cutie. If you say anything I’ll have to answer it, and I’m not ready. I’ve been not ready for months. The goddesses aren’t ready either..!',
        ] },
      ] },
      'Then the lights come back on, all at once, and the dorm mother bangs on the door to ask if everyone in 214 is alive.',
      'Khan is back on her own bed before the door’s even open.',
      'khan: (bellowing at the door, turned away from you) Alive! Both of us! The goddesses send their regards!',
      '--',
      'Until two in the morning she tells you what the goddesses of the wind do to herders who forget to pray, skin first, then the rest, and she doesn’t look at you once. You almost kissed. You both know it, and neither of you will ever say so.',
      'khan: (at breakfast, not looking up) Pass the soy sauce, you damp little heretic.',
      { do: { bond: { khan: 4 }, rivalry: { khan: 2 }, m: { stress: -3 }, flags: { khanAlmost: true } } },
    ],
  },
  {
    id: 'luft.romance.burn.fever', trigger: 'turn', group: 'khanArc', priority: 18, chance: 0.35,
    when: { all: [{ rstage: 'khan', in: [1, 2] }, ROOM, NOT_LEFT, { bond: 'khan', gte: 35 }, { meter: 'energy', lte: 30 }] },
    title: 'THIRTY-NINE TWO', sub: 'Room 214',
    beats: [
      'You come back from the track shivering. By nine the nurse’s thermometer says thirty-nine point two, and she sends you to bed with two fever pills.',
      'Khan is unbearable for about ten minutes. She wants to pray over you. She wants to fetch her grandmother’s remedy, which is mutton fat.',
      'khan: Mutton fat, rubbed on the chest! My grandmother cured a whole family of herders with it, and their goat! Hold still–',
      'player: Touch me with that shit and I’ll die on purpose.',
      'Then she sees you can’t lift your head, and stops.',
      { if: LOUD, then: ['After that she does everything without a sound. The washcloth on your forehead just keeps turning cold again, all night.'],
        else: ['After that you only know she’s there because the washcloth on your forehead keeps turning cold, all night.'] },
      '--',
      'You wake at three. The fever’s broken, and you’re soaked.',
      'Khan is asleep on the floor, sitting up, with her head on the edge of your mattress and her hand around your wrist.',
      'You could move your hand. You don’t, because you don’t want to.',
      '--',
      'In the morning she’s kneeling at the shelf, praying, and says nothing about it.',
      { choice: [
        { text: '“You slept on the floor.”', do: { bond: { khan: 4 } },
          then: ['khan: I was praying! You were in the way.', 'player: You were holding my wrist.', 'khan: Taking your pulse, my dear! It was the most boring pulse in Japan, and I fell asleep counting it, and that’s all, and the goddesses can vouch for me.', 'She says it to the goddesses, not to you, and the tips of her ears are bright red.'] },
        { text: 'Say nothing about it.', do: { bond: { khan: 2 }, rivalry: { khan: 2 } },
          then: ['At breakfast she tells the whole table how loud you snore, so nobody thinks she’s gone soft on you.'] },
      ] },
      { do: { m: { energy: 8, stress: -4 } } },
    ],
  },
  {
    id: 'luft.romance.burn.table', trigger: 'turn', group: 'khanArc', priority: 17, chance: 0.3,
    when: { all: [{ rstage: 'khan', eq: 2 }, { phase: 'program' }, SHARED, NOT_LEFT, { bond: 'manowar', gte: 25 }, { notFlag: 'mowDropped' }] },
    title: 'THE MIDDLE TABLE', sub: 'The cafeteria, then Room 214',
    beats: [
      'At lunch Man O’ War tells a story about a pig that got into the stewards’ room at Churchill Downs, the big track in Kentucky, and you laugh out loud. In the cafeteria. In front of people.',
      'Across the room, Khan puts her spoon down.',
      '--',
      'That evening she’s very loud about nothing in particular.',
      'khan: That girl laughs like a goose! Have you noticed? You must have noticed, you were sitting right next to her! I’ve asked the goddesses to rot her teeth out.',
      'player: What the fuck, Khan? Are you jealous?',
      'khan: Jealous! Of a goose! I serve three goddesses, my gloomy one. I have a timetable. Prayer, training, scripture, training, prayer, sleep. When would I fit in jealous?',
      'She goes back to her scripture. She’s holding it upside down.',
      { choice: [
        { text: '“It was a really good pig story.”', do: { rivalry: { khan: 4 } },
          then: ['khan: It was a mediocre pig!', 'She reads the upside-down scripture at you, with enormous feeling, until lights out.'] },
        { text: '“You’re louder than her.”', do: { bond: { khan: 4 } },
          then: ['khan: (turning the book the right way up) Much louder.', 'khan: I’m the loudest girl you’ll ever meet! And you can laugh at me whenever you like. Only me!', 'She goes to sleep humming, extremely pleased with herself.'] },
      ] },
    ],
  },
  {
    // She winds you up at the gate on purpose. Together, luft.khan.gate (khan_life.js) takes over.
    id: 'luft.romance.burn.gate', trigger: 'race_before', once: false, cooldown: 16, chance: 0.3, priority: 4,
    when: { all: [{ rstage: 'khan', in: [1, 2] }, { careerYear: { lte: 3 } }, NOT_LEFT, HERE, { notFlag: 'khanDeclined' }] },
    title: 'AT THE RAIL', card: false,
    beats: [
      { if: { inField: 'khan' }, then: ['Khan’s two gates down. While the gate staff fuss with the doors she leans out as far as they’ll let her.'],
        else: ['Khan has gotten herself to the rail right by the gate. Nobody has managed to stop her.'] },
      { if: DEAF, then: ['She knows you can’t hear her, so she says it slowly enough to read off her lips.'] },
      { random: [
        ['khan: Your sister says you run like a folding chair!', 'player: She never said that, dude.', 'khan: She thought it! I saw her face!'],
        ['khan: I bet the girl on your outside a mandarin that you’d finish behind her!', 'khan: So lose, duchess! I want that mandarin!'],
        ['khan: The Second Goddess saw your warm-up! She’s embarrassed for you. I’m going to apologize to the other girls for her, one by one.', 'player: Don’t you dare.'],
      ] },
      { if: { rstage: 'khan', eq: 2 }, then: ['You glare at her. For half a second, right before the grin, she looks scared she’s gone too far.'],
        else: ['You glare at her, and she grins, delighted.'] },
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
    title: 'THE SECOND ONE', sub: 'A few weeks later',
    beats: [
      'It’s been weeks since the first kiss, and neither of you has done it again.',
      { if: ROOM, then: ['Khan has gone strange. She’s polite. On Tuesday she knocked on the door of her own room. She asked if she could sit on your bed, and then sat on the floor.'],
        else: ['Khan has gone strange. She’s polite. She keeps turning up at your door to talk about the weather, which she has never once done in her life.'] },
      'Tonight she plants herself in front of your desk with her hands behind her back.',
      'khan: I would like to formally request a second kiss. I’ve been so polite. It’s been killing me! So. One more, if it pleases you.',
      'player: F-Formally..?',
      'khan: I prayed about it! Every night this week, on my knees on the roof, until I couldn’t feel them. The First Goddess said ask. The Second said ask nicely, and I resent her for it.',
      { prompt: 'She’s still got her hands behind her back.', choice: [
        { text: 'Kiss her.', do: { bond: { khan: 3 } },
          then: ['You stand up and do it before she can start her next sentence. She squeaks.', 'khan: Oh! Granted! Wonderful! I’m writing down the date, don’t you dare forget it!'] },
        { text: 'Make her ask nicely.', do: { bond: { khan: 2 }, rivalry: { khan: 2 } },
          then: [
            'khan: (through her teeth) Please. My prickly, unbearable little… please.',
            'player: That’ll do.',
            'She kisses you so hard your chair tips back against the desk.',
          ] },
        { text: '“You don’t have to ask.”', kind: true, req: { meter: 'worth', gte: 30 }, lockText: 'Make it easy and she’ll stop wanting it.', do: { bond: { khan: 3 }, m: { worth: 2 } },
          then: ['She stares at you. Then she kisses you all over your stupid face, one for every day she had to be polite.'] },
      ] },
      { if: ROOM, then: ['By breakfast she’s back to full volume. She kisses the top of your head in the line for rice, in front of half the corridor, and the first-year behind you goes bright red.'],
        else: ['By morning she’s back to full volume, and she kisses you good morning without asking.'] },
      stampTogether,
    ],
  },
  {
    // "I love you", in Mongolian, every night for weeks before you find out.
    id: 'luft.romance.love', trigger: 'turn', group: 'khanArc', priority: 18, chance: 0.4,
    when: { all: [NEAR_K, HOME, together(8)] },
    title: 'THREE WORDS', sub: 'Lights out',
    beats: [
      { if: DEAF, then: ['Every night for weeks, right before she goes to sleep, Khan takes your hand and writes the same thing on your palm with one finger. Three words, in letters you don’t know.'],
        else: ['Every night for weeks, right before she goes to sleep, Khan says the same three Mongolian words into the dark. It’s the quietest thing she says all day.'] },
      'You figured it was a prayer. She’s got a prayer for everything, even one just for your left knee.',
      'Then one night she’s too tired to pray at all, and she still gives you the three words. They aren’t a prayer.',
      '--',
      { if: DEAF, then: ['The next night you copy the shapes off your palm onto a receipt before you forget them.'] },
      { if: HOUSE, then: [
        'The library at the Institute, the house’s school, has one book on Mongolian: a grammar from 1911, in German.',
        'It takes you an afternoon. Bi, “I.” Chamd, “to you.” Khairtai, “loving.” Bi chamd khairtai. I love you.',
        'You check it twice, sure you’ve got it wrong. You haven’t. She’s been saying I love you every night for weeks, and you thought it was about your knee. The librarian asks if you need a chair.',
      ], else: [
        'The city library in Fuchū has one Mongolian dictionary, on the bottom shelf, and nobody’s ever checked it out.',
        'It takes you an afternoon and a headache. Bi, “I.” Chamd, “to you.” Khairtai, “loving.” Bi chamd khairtai. I love you.',
        'You check it twice, sure you’ve got it wrong. You haven’t. She’s been saying I love you every night for weeks, and you thought it was about your knee. The librarian asks if you’re all right.',
      ] },
      '--',
      { if: DEAF, then: ['That night she writes it on your palm again.'], else: ['That night she says it again.'] },
      { prompt: 'She’s nearly asleep.', choice: [
        { text: 'Say it back, in Mongolian.', req: { meter: 'worth', gte: 30 }, lockText: 'Say that. To her. Out loud. Who do you think you are?',
          do: { bond: { khan: 6 }, m: { worth: 2, stress: -5 }, flags: { khanLoveSaid: 'mn' } },
          then: [
            'Your vowels are wrong. All of them.',
            'She sits up so fast she cracks her head on her shelf.',
            'khan: Who told you?!',
            'player: N-Nobody. A dictionary.',
            'khan: A dictionary! You went to a library, for me! You won’t even walk to the konbini for yourself! I said it in Mongolian so you’d never have to answer. I’d have said it every night until they buried me, and kept saying it in the ground!',
            'She says it again, slowly, and makes you say it back until you get it right. It takes most of an hour. She cries through the second half and swears she isn’t.',
          ] },
        { text: 'Say it back, in German.', req: { meter: 'worth', gte: 30 }, lockText: 'Say that. To her. Out loud. Who do you think you are?',
          do: { bond: { khan: 5 }, m: { worth: 2, stress: -4 }, flags: { khanLoveSaid: 'de' } },
          then: [
            'player: Ich liebe dich.',
            'khan: (half asleep) Mm..? What’s that mean?',
            'player: Look it up.',
            'She’s at the library when it opens. You hear about it from three separate people.',
            'khan: (that evening, bursting in) It means I love you! You said I love you, in German, and then you went to sleep?! You heartless, wonderful… Say it again. I’m awake now!',
          ] },
        { text: 'Let her think it’s still a prayer.', do: { flags: { khanLoveSaid: 'not' } },
          then: ['She’s asleep in minutes. You lie awake a long time saying the three words in your head. You can’t believe you’re somebody who gets to say them.'] },
      ] },
    ],
  },
  {
    // The morning after the stairs dream (core.js MORNINGS), if she's under the same roof.
    id: 'luft.romance.stairs', trigger: 'turn', group: 'khanArc', priority: 26, chance: 0.7,
    when: { all: [NEAR_K, HOME, { morning: 'stairs' }] },
    title: 'FORTY-ONE', sub: 'Four in the morning',
    beats: [
      'The east staircase at the Institute in Bavaria, forty-one steps, and a hand between your shoulder blades. You wake before the bottom, like always, with your heart going like Khan’s prayer drum.',
      { if: ROOM, then: ['Before you’ve got your breath back Khan is out of her bed and into yours. It’s ninety centimeters wide. She doesn’t care.'],
        else: ['Before you’ve got your breath back, Khan has rolled over and wrapped herself around you from behind, knees and all.'] },
      { if: NUMB, then: ['You don’t feel much of anything these days. You can feel her feet, though. They’re freezing.'],
        else: ['Her feet are freezing. She smells of incense and toothpaste.'] },
      { if: DEAF, then: [
        'She doesn’t try to talk. She counts on your back with one finger instead, a tap for each stair, starting at the bottom and going up.',
      ], else: [
        'khan: (low, into your neck) How many?',
        'player: Forty-one.',
        'khan: Then we walk back up. Slowly, together. I’m right behind you, and nobody gets near your back but me.',
        'khan: And one day I’ll find whoever pushed you, and break every bone in the hand they did it with, and give the pieces to the goddesses.',
        'player: …Dude.',
        'khan: One.',
        'She keeps going, one stair for every breath you take.',
      ] },
      'You fall asleep somewhere in the thirties. She doesn’t. In the morning there are dark rings under her eyes.',
      'khan: Stop staring! I slept wonderfully. Get dressed.',
      { do: { m: { stress: -6, worth: 1 }, bond: { khan: 3 } } },
    ],
  },
  {
    id: 'luft.romance.eve.waltz', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: { all: [NEAR_K, HOME] },
    title: 'ONE, TWO, THREE', card: false,
    beats: [
      'Khan finds out the house made you learn to waltz when you were seven, and she won’t let it go.',
      'khan: Teach me! Now! The goddesses have never seen a waltz, and it’s my duty to show them!',
      { if: DEAF, then: ['There’s no music, and you couldn’t hear it if there were. You count it out on her shoulder with your fingers instead: one, two, three.'],
        else: ['There’s no music. You count it under your breath, the way the dancing master used to, with his stick tapping on the parquet.'] },
      'She treads on your feet and insists on leading, because the goddesses, she says, don’t go backwards for anybody.',
      'Somewhere around the twentieth lap she stops fighting it, and all of a sudden you’re waltzing.',
      { if: ROOM, then: ['It’s three steps from the wardrobe to the window. You turn there every time, and she laughs every time.'] },
      'At the end she doesn’t let go. She puts her forehead against yours, and you sway there, not counting anything.',
      'khan: (low) Again tomorrow?',
      { choice: [
        { text: '“Again tomorrow.”', do: { bond: { khan: 3 } }, then: ['You kiss her before she can ask about the day after.'] },
        { text: '“You were terrible.”', do: { bond: { khan: 2 }, rivalry: { khan: 2 } },
          then: ['khan: I was magnificent! I was a swan!', 'player: You stepped on my feet nine times, dude.', 'She kisses you anyway, deeply offended.'] },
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
      '!! The smack of her kiss lands right in your ear.',
      'She’s horrified.',
      'khan: I forgot your poor ears, my dear! You looked so grumpy and kissable, and I got excited. I’ll never forgive myself. Never!',
      'player: It’s fine, dude. Calm down.',
      'She spends the rest of the evening practicing silent kisses on the back of her own hand, and makes you score them.',
      'khan: That one?',
      'player: Six. Too wet.',
      'khan: That one?',
      'player: Four. I heard it, dude.',
      'khan: You did not hear that one..! I didn’t even hear that one!',
      'Around ten she crosses the room and tries one on your cheek, and you don’t hear a thing.',
      { choice: [
        { text: '“Ten.”', kind: true, do: { bond: { khan: 3 }, m: { stress: -3 } }, then: ['khan: Liar! You liar!', 'She looks so happy about it you have to look away.'] },
        { text: '“Eight. Needs work.”', do: { bond: { khan: 2 }, rivalry: { khan: 2 } }, then: ['khan: Then I’ll work! I’ll work all night!', 'She practices on you until you fall asleep, and writes the scores down her arm in pen.'] },
      ] },
    ],
  },
  {
    id: 'luft.romance.eve.deadleg', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: NEAR_K,
    title: 'DEAD LEG', card: false,
    beats: [
      'You’re watching race tapes with the sound off. Khan does the commentary in a terrible impression of Itsuki-san from Japan Racing Live until she falls asleep with her head on your thigh.',
      'You don’t move for two hours.',
      { if: DEAF, then: ['Her mouth’s hanging open. Every so often her eyebrows shoot up at something in a dream.'],
        else: ['She snores. Of course she snores. It’s small and whistly, and it doesn’t bother you at all. You kind of like it.'] },
      'You try counting her eyelashes, lose count past sixty, and start over, and you’d honestly be happy doing that all night.',
      'Your leg went dead an hour ago. You leave it dead.',
      'khan: (waking) Did I sleep? I never sleep! Why didn’t you wake me, you traitor?',
      'player: I couldn’t feel my leg.',
      'She thinks that’s the funniest thing she’s ever heard, and makes you try to stand up so she can watch.',
      'Your leg folds and you go down sideways onto her bed.',
      'khan: Again! Do it again, cutie, I missed the beginning!',
      { do: { m: { stress: -4 }, bond: { khan: 2 } } },
    ],
  },
  {
    id: 'luft.romance.eve.beds', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: { all: [NEAR_K, ROOM] },
    title: 'INSPECTION', sub: 'Room 214', card: false,
    beats: [
      'While you’re at the track, Khan shoves the two beds together. She says the goddesses prefer it.',
      'On Friday the dorm mother does her inspection, stares at the beds for a good while, and pushes them apart.',
      'On Saturday Khan pushes them back.',
      'It goes on like that for three weeks. Neither of them says a word about it.',
      'In the end the dorm mother leaves a note on your pillow, in very neat pencil.',
      '~ “Beds stay where the dormitory put them. Forty centimeters apart. I measured.”',
      'khan: A worthy enemy! I respect her enormously. I’m going to pray for her knees.',
      'That night Khan measures the gap again with your ruler. Forty centimeters, exactly. Then she lies down, stretches her arm across it and grabs your hand.',
      'khan: There. Forty centimeters, and I can still reach. Goodnight, duchess, and don’t you dare let go first.',
      { do: { bond: { khan: 3 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.romance.soc.umbrella', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [NEAR_K, TOKYO] },
    title: 'THE UMBRELLA', sub: 'Fuchū · rain',
    beats: [
      'It starts pouring on the walk back from town. Khan has an umbrella. You don’t.',
      { if: LOUD, then: [
        '!! Rain drums on the umbrella a hand’s width above your head.',
        'Khan takes one look at your face, folds the umbrella up and gives it to a schoolboy at the crossing.',
        'You walk the rest of the way in the rain. She holds your hand the whole way and pretends it’s so you won’t slip.',
      ], else: [
        'She holds it so all of it is over you. By the station she’s soaked all down one side.',
        'player: You’re getting wet, dude.',
        'khan: The goddesses love a wet servant! It shows commitment. Get closer, why are you standing so far away?',
      ] },
      'At the bus stop she kisses you with rain running off the end of her nose. An old man in the line says something to his wife, and his wife laughs.',
      'khan: (to the old man, delighted) She’s mine! Isn’t she lovely? Look at her, she’s soaked!',
      'player: Khan. Bus.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.romance.soc.finish', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [NEAR_K, CAMPUS] },
    title: 'THE POST', sub: 'The training track',
    beats: [
      'Khan waits at the finishing post with a towel while you run your last 1,000.',
      'You come past her blowing hard, and she kisses you before you’ve stopped moving. You’re soaked in sweat, and now so is she.',
      'Hisame clicks her stopwatch.',
      'trainer: That wasn’t in the plan.',
      'khan: It was in mine!',
      'trainer: Good split. Do it again, kid, without the interruption.',
      'player: Seriously?',
      'You run it again. Khan’s at the post again, and Hisame turns around and writes on her clipboard until you’re done.',
      'trainer: Faster. Cool down, both of you.',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.romance.soc.segments', pool: 'social:khan', once: true, chance: 0.5, priority: 0,
    when: { all: [NEAR_K, ROOM, { phase: 'program' }, { met: 'manowar' }, { notFlag: 'mowDropped' }] },
    title: 'SEGMENTS', sub: 'The cafeteria',
    beats: [
      'Khan peels a mandarin at lunch and feeds it to you a segment at a time, in public, because you “eat like a sick pigeon.”',
      'You let her. You don’t know when you started letting her, or why you like it so much.',
      'From the middle table, Man O’ War cups her hands around her mouth.',
      'manowar: GET A ROOM!',
      'khan: WE HAVE ONE! IT’S 214!',
      { if: LOUD, then: ['!! Man O’ War’s yell crosses the room, and Khan’s answer goes off beside your ear.', 'khan: (seeing your face, dropping into her seat) Sorry! Sorry, cutie. She started it.'] },
      'The whole cafeteria laughs. Khan stands up and bows to every table, and you want to crawl under yours.',
      'player: I’m never eating lunch with you again.',
    ],
  },
  {
    id: 'luft.romance.steady.del', trigger: 'turn', group: 'khanArc', priority: 16, chance: 0.4,
    when: { all: [STEADY, NOT_LEFT, HERE] },
    title: 'A PARCEL FROM MÖRÖN', sub: 'Addressed to two',
    beats: [
      'A parcel comes from Khan’s grandmother in Mörön, up in northern Mongolia, wrapped in a flour sack and tied with goat-hair string. Both your names are on it, yours spelled three different ways.',
      { if: { seen: 'luft.khan.inv.steppe' }, then: ['Last time there was tea and dried curd. There’s tea and curd again, and under them, a coat.'],
        else: ['Inside there’s a brick of tea, a bag of aaruul, dried curd hard enough to crack a tooth, and under them, a coat.'] },
      'It’s a del, the long Mongolian coat that wraps across the front: deep blue, quilted, with a high collar and a yellow sash, cut for a girl your height and half Khan’s width.',
      'khan: (reading the letter) She says the German girl will be cold. She says, tell her there’s a place for her by the stove in the ger.',
      'khan: She says...',
      'Khan stops reading out loud and goes red to the ears.',
      'player: What?',
      'khan: She says it’s about time.',
      'khan: She’s never said that about anybody! Not even about me!',
      { choice: [
        { text: 'Put it on.', do: { m: { worth: 2 }, flags: { khanDel: true } },
          then: [
            'It fits. Khan ties the sash for you, three times around, and steps back to look.',
            'khan: Oh no. Oh, no, no. Look at you! You look like one of us! She’s going to steal you from me, I know it.',
            'khan: She’ll want you on the hill behind the ger when you die, laid out for the birds with the rest of us, the old way. I’ll write and tell her yes.',
            'player: Dude. It’s a coat.',
            'She takes a picture with a disposable camera, mails a print to Mörön and keeps one in her wallet.',
          ] },
        { text: '“Tell her thank you.”', do: { flags: { khanDel: true } },
          then: ['khan: Tell her yourself! I’ll teach you the words.', 'It takes a week. The letter you send is four lines long. Khan says it’s perfect, which it isn’t, and copies it out to keep.'] },
      ] },
      { do: { bond: { khan: 4 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'luft.romance.year', trigger: 'turn', group: 'khanArc', priority: 17,
    when: { all: [NEAR_K, together(24), { notFlag: 'khanBack' }] },
    title: 'THREE HUNDRED AND SIXTY-FIVE', sub: 'A year',
    beats: [
      'Khan gives you a school notebook with a rubber band around it.',
      { if: { seen: 'luft.khan.method.ledger' }, then: ['For a second your stomach drops, because the last notebook of hers you found had four girls in it who all ended up hating her. Then you see it’s new, and pale blue.'] },
      'There’s one word on every line, in her enormous capitals, one for every day since the first kiss.',
      '~ IMPOSSIBLE. IMPOSSIBLE. STILL IMPOSSIBLE. PRICKLY. PRICKLY (AFFECTIONATE).',
      '~ Further in: RADIANT, crossed out. SULKY. A MIRACLE. A WEDNESDAY. VIRULENT. MINE.',
      { if: { flag: 'khanSawRelapse', gte: 1 }, then: ['~ For a few days in a row there’s no word, only a knot in red pen. Those are the days after she caught you drinking.'] },
      'The last line is blank.',
      'khan: I left today for you, prickly. You pick.',
      { prompt: 'Day three hundred and sixty-five.', choice: [
        { text: '“Hers.”', req: { meter: 'worth', gte: 35 }, lockText: 'Write that where she can read it? You’d never live it down.',
          do: { bond: { khan: 5 }, m: { worth: 2 }, flags: { khanYearWord: 'hers' } },
          then: ['You write it in small letters under all her big ones.', 'She reads it, shuts the notebook, and hugs it to her chest.', 'khan: You can’t take it back. It’s in pen! Hers! You wrote hers! Oh, goddesses, I’m going to be unbearable about this for a hundred years.'] },
        { text: '“Tired.”', do: { bond: { khan: 3 }, flags: { khanYearWord: 'tired' } },
          then: ['khan: Honest! I’ll allow it. You were tired all year, and you still got up every morning.', 'She draws a tiny bed next to it, with two heads on the pillow.'] },
        { text: '“Lucky.”', do: { bond: { khan: 4 }, m: { worth: 1 }, flags: { khanYearWord: 'lucky' } },
          then: ['khan: Lucky! From you! From the gloomiest girl in two countries! I’ll have it framed.', 'She doesn’t frame it. She leaves it open in front of the goddesses, so they can read what you wrote every morning.'] },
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
      'A month of the Program left. Khan takes you up on the Dormitory B roof with a blanket and a net of mandarins. It’s far too cold to be up here.',
      '~ At graduation every Program student hails: she stands up in the great hall and says who she’ll run for from now on. The house, Tracen, or nobody.',
      'khan: It’s soon. The hailing.',
      'player: I know.',
      'Down in the yard a first-year is fishing for her coins under the vending machine with a coat hanger. Khan leans over the edge.',
      'khan: Use the hook end! The hook! … Where was I?',
      'khan: I’m not asking which. I want to tell you before you choose, so it doesn’t count as an argument.',
      'khan: Wherever you hail, I hail. Even if it’s nobody, and we end up in some cold little flat eating rice out of the pot. I’ve informed the goddesses. They had questions! I answered every one.',
      { prompt: 'She’s peeling a mandarin and not looking at you.', choice: [
        { text: '“Even Bavaria?”', then: ['khan: Somebody has to be loud in that house.', 'khan: Your sister will hate me. I’m looking forward to it.'] },
        { text: '“You don’t have to.”', kind: true, then: ['khan: I know I don’t have to! I vowed it in front of all three goddesses, you clever, stupid creature, and told them to take my eyes if I ever go back on it.'] },
        { text: 'Take her hand.', then: ['You take her hand, mandarin and all, and she laughs and doesn’t let go.', 'player: You’re insane.', 'khan: Devout! And cold. Give me the other hand too.'] },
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
        'Khan is waiting at the mouth of the runners’ tunnel under the stands, where she’s absolutely not allowed to be. Two stewards gave up on her about a minute ago.',
        'She picks you up off the ground, silks, mud and all, and swings you around once, and you’re too tired to fight it, and honestly you don’t want to.',
        { if: LOUD, then: ['She doesn’t shout, and you can see it’s killing her. She says it into your hair instead, over and over: my crooked miracle, my muddy, crooked miracle.'],
          else: ['She yells it from four inches away, close enough to read off her lips.', 'khan: Look at you! LOOK at you! You crooked, muddy miracle!'] },
      ], else: [
        'Khan is waiting at the mouth of the tunnel.',
        'She doesn’t ask about the race. She just puts her arms around you, mud and all, and holds on.',
        'khan: (low) You’re in one piece. That’s all I asked the goddesses for this morning. Not a win. You, walking back up this tunnel on your own two legs. I told them they could break mine instead.',
        'player: I lost, dude…',
        'khan: I know, I have eyes! Hush.',
      ] },
      { do: { m: { stress: -3 } } },
    ],
  },

  // ───────────────────────── After the Program, 2005 on: referenced, never described ─────────────────────────
  {
    id: 'luft.romance.adult.wall', trigger: 'turn', group: 'khanArc', priority: 14, chance: 0.3,
    when: { all: [ADULT, NEAR_K, HOME] },
    title: 'FACING THE WALL', sub: 'Morning',
    beats: [
      'In the morning the three little wooden goddesses on Khan’s shelf are all turned to face the wall. She had a hard time turning them around last night, your hands in places they shouldn’t have been, pinning limbs to the sheets and her head against the pillows. You didn’t even notice her do so. It was a very vibrant night for you, anyways. Why dwell on the little?',
      'player: Why are they facing the wall?',
      'khan: They’ve seen enough.',
      'player: …Seen enough of what?',
      'khan: Don’t make me say it in front of them..! They can still hear, my dear!',
      'After breakfast she turns them back around one at a time and apologizes to each. The Second Goddess gets the longest apology, because according to Khan she’s the one who gossips.',
      'khan: We… should do that more often.',
      'player: What? Bang?',
      'khan: Please be less crude!',
      'player: You’re one to talk, Khan.',
      { do: { m: { stress: -4 }, bond: { khan: 2 } } },
    ],
  },
  {
    id: 'luft.romance.adult.drum', trigger: 'turn', group: 'khanArc', priority: 14, chance: 0.3,
    when: { all: [ADULT, NEAR_K, HOUSE, { seen: 'luft.khan.bavaria.arrival' }, { met: 'konig' }] },
    title: 'DO NOT DISTURB', sub: 'The Institute',
    beats: [
      'Nothing at the Institute, the house’s school out here in Bavaria, locks from the inside.',
      'Khan fixes that by hanging her prayer drum on the outside handle of your door, and the whole corridor gets the message by lunch. It’s her version of the college ‘sock on the handle’. Gives you two privacy.',
      'On Sunday afternoon your sister comes down from the top floor with a chess problem for you, sees the drum, and stops dead.',
      'Then she turns around and goes back on tiptoe so her steel soles won’t ring.',
      '--',
      'That evening, over the chessboard, she waits until the middle game to say it,',
      'konig: Your drum was on the door.',
      'khan: It was!',
      'player: Can we not.',
      'khan: It’s a holy drum! It stood guard. Whoever knocked would have broken out in boils from head to foot, so she went away!',
      'Your sister moves a knight without looking at either of you, the tips of her ears gone pink. She’s embarrassed. You haven’t seen that since you were both squires.',
      'konig: Check.',
      'konig: I had a mate in four for you. It took me eleven minutes. I wanted somebody to see.',
      { do: { m: { stress: -3 }, bond: { khan: 2, konig: 1 } } },
    ],
  },
  {
    id: 'luft.romance.adult.late', trigger: 'turn', group: 'khanArc', priority: 14, chance: 0.3,
    when: { all: [ADULT, NEAR_K, HOME] },
    title: 'SEVEN O’CLOCK', sub: 'Morning',
    beats: [
      'Khan wakes at seven, sees the clock, and sits bolt upright, taking the blanket with her. It rips off of you, and you’re rather stunned, still unclothed and all.',
      'khan: The dawn prayer! I missed the dawn prayer! I haven’t missed it once since I was six. Oh fuck! Not with the flu. Not on a camel, in a sandstorm! I’ll have to kneel on dry rice all night for this!',
      'You peel the blanket back over yourself and grunt.',
      'player: They’ll live, dude. Lie down.',
      'She lies back down, slowly, and stares at the ceiling.',
      'khan: …They’ll understand. The First Goddess was young once.',
      'player: Shit. I didn’t know the First Goddess had a strap-on too.',
      'khan: Do not say that? Oh my gosh?!',
      'A pillow gets thrown at your face.',
      'She says the prayer at half past seven instead, in a whisper, with her face in your neck, and it takes twice as long as usual because she keeps stopping to giggle, kissing your collarbone inbetween words.',
      { do: { m: { stress: -4, energy: 4 } } },
    ],
  },
];

// ═════════════════════════ DATES (core.js DATES; the engine applies bond, stress, money) ═════════════════════════
const DATE_SCENES = [
  {
    id: 'luft.romance.date.chapel', pool: 'date:chapel', title: 'THE CHAPEL', sub: '{date}', card: false,
    beats: [
      'The old chapel above the village has six pews and whitewashed walls, and it smells of cold stone and old wax.',
      'Khan lights a candle for each of her goddesses in somebody else’s church and asks you, very seriously, not to tell the priest.',
      'player: There’s no priest, dude.',
      'khan: There’s always a priest, you suspicious little creature.',
      { if: LOUD, then: ['It’s the quietest room in Bavaria. Even her whisper echoes.'],
        else: [{ if: DEAF, then: ['The candle flames barely move, and for once the world looks exactly as quiet as it sounds to you.'] }] },
      'You sit at the back for an hour. Halfway through she puts her head on your shoulder and keeps praying from there, and you feel every word through your collarbone.',
      'In the porch on the way out she kisses you, under a sign that asks visitors to be respectful.',
      'khan: I was! I kept my voice down the whole hour, and the porch doesn’t count, it’s practically outside!',
    ],
  },
  {
    id: 'luft.romance.date.starnberg', pool: 'date:starnberg', title: 'STARNBERG', sub: '{date}', card: false,
    beats: [
      'The lake at Starnberg, half an hour out of Munich on the S-Bahn, the local train, is gray and flat, and the boathouse is shut, like always.',
      'Khan wants to walk all the way around the lake. You make it about a quarter of the way.',
      { random: [
        ['You sit on the boathouse step out of the wind, and she tells you about the big lake north of Mörön, her grandmother’s town in Mongolia, where trucks drive across the ice all winter.', 'khan: Big trucks full of flour, right on the ice! My grandmother wouldn’t let me ride one. She said one goes through the ice every winter. I said I didn’t care. I was nine.'],
        ['You sit on the end of the jetty with your boots over the water. She leans on you, and you lean back.'],
      ] },
      { if: { month: [11, 12, 1, 2, 3] }, then: ['It’s bitterly cold. She grew up somewhere colder, and reminds you every few minutes, very smug, with her teeth chattering.'] },
      'On the S-Bahn home she keeps your hand on her knee and glares at anybody who looks.',
    ],
  },
  {
    id: 'luft.romance.date.christkindl', pool: 'date:christkindl', title: 'THE CHRISTMAS MARKET', sub: '{date}', card: false,
    beats: [
      'The Christmas market packs Marienplatz, the big square in the middle of Munich, and it all smells of roast almonds and hot sugar.',
      { if: LOUD, then: [
        '!! A brass band starts up on the town-hall balcony.',
        { if: { owned: 'earplugs' }, then: ['The plugs help, but the tuba still gets into your back teeth. Khan keeps herself between you and the balcony all evening anyway.'],
          else: ['The tuba goes straight into your skull. Khan keeps herself between you and the balcony for the rest of the night.'] },
      ] },
      'She buys a wooden star for each goddess and a paper cone of almonds for you, and feeds you the almonds one at a time as you walk.',
      { if: KNOWS, then: ['At the Glühwein stall, hot spiced wine in mugs, she buys two cups of Kinderpunsch, the children’s punch, and hands you one without a word. You know why, and you’re grateful she didn’t make you say no.'] },
      'Under the town-hall clock she kisses you with sugar on her mouth, in front of about four thousand Bavarians.',
      'khan: Merry Christmas! That’s the right one, isn’t it? It’s his birthday, the baby in the straw? Happy birthday to him!',
      'player: Yeah. Close enough.',
    ],
  },
  {
    id: 'luft.romance.date.yamanote', pool: 'date:yamanote', title: 'THE LOOP', sub: '{date}', card: false,
    beats: [
      'The Yamanote line is the green loop train around central Tokyo, twenty-nine stations, about an hour, and if you never get off you only pay once.',
      'You get on at Shinjuku at ten at night, after the rush, and take the end seats.',
      { if: LOUD, then: ['The brakes shriek into every station. By Ōtsuka Khan has worked out which ones are worst, and puts her hands over your ears for those.'] },
      'Khan names every station as it comes up and blesses most of them. She’s already warned you she won’t bless Shibuya.',
      'player: What’s wrong with Shibuya?',
      'khan: Shibuya is full of sin! Eejee won’t go near it. Don’t even look out the window there, cutie.',
      'Somewhere after Tokyo station she falls asleep on your shoulder with her hair in your mouth, and you leave it there, because moving it might wake her.',
      'You go around twice. You don’t wake her at Shinjuku the second time either, and you only just make the last train back to Fuchū.',
    ],
  },
  {
    id: 'luft.romance.date.snow', pool: 'date:snow', title: 'SNOW', sub: '{date}', card: false,
    beats: [
      'It snows in Fuchū overnight, five centimeters, which in Tokyo is enough to stop the buses.',
      { if: LOUD, then: [
        'You go out at eleven, and it’s quiet. The snow muffles everything, even the trains on the Keiō line.',
        'You stand in the middle of the road and listen to nothing. Your ears haven’t felt this good in years.',
      ], else: ['You go out at eleven. The street is white and empty, and yours are the only footprints in it.'] },
      'Khan is unbearably smug. Where she grew up, in the north of Mongolia, five centimeters is nothing.',
      'khan: This is a dusting! At my grandmother’s the snow comes up to the goats’ bellies, and the goats don’t complain!',
      'Then she builds a snowman anyway, a very small one, with a mandarin for a nose and three pebbles on its front for the goddesses.',
      'Under the streetlight she kisses you with snow in her eyelashes, and presses her freezing nose into your cheek on purpose to hear you yelp.',
    ],
  },
  {
    id: 'luft.romance.date.hakone', pool: 'date:hakone', title: 'HAKONE', sub: '{date}', card: false,
    beats: [
      'Two hours on the Odakyū line and a bus up the mountain to a ryokan, an old Japanese inn on the river, all dark wood and paper doors.',
      'Dinner comes to the room on twelve small plates. Khan wants the name of every one, and then eats yours as well.',
      { if: LOUD, then: ['All evening the only sound is the river going over rocks under the window. You keep waiting for it to get to you. It never does.'] },
      { if: ADULT, then: [
        'The maid lays out the two futons side by side, bows, and slides the paper door shut behind her.',
        'Khan looks at the door, then at you.',
        'khan: I left the goddesses at home. On purpose! I told them it was a work trip.',
        'player: …Dude.',
        'khan: Don’t you “dude” me, duchess. Come here.',
        '--',
        'In the morning breakfast is laid out in the next room, and the maid is very careful not to look at either of you.',
        'khan: (pouring the tea, in a loud whisper) She knows.',
        'player: She doesn’t know. Drink your tea.',
        'khan: She knows! She’s been doing this forty years, she knew before we did! Look at her, she can’t even look at the rice!',
      ], else: [
        'The maid lays out two futons a polite distance apart. Khan drags hers across the moment the door shuts.',
        'You fall asleep talking, hands linked over the join, with the river going under the window.',
      ] },
    ],
  },
  {
    id: 'luft.romance.date.hut', pool: 'date:hut', title: 'THE HUT', sub: '{date}', card: false,
    beats: [
      'Three hours up through the pines and then over bare rock, above the last of the trees.',
      'The hut is one stone room with a stove and a single window. Below it the whole valley goes blue in the evening.',
      { if: LOUD, then: ['Up here there’s the wind, and cowbells somewhere far below, and that’s all. You sit on the step, and your shoulders finally drop.'] },
      'Khan stands on the rock outside with her arms flung out.',
      'khan: Finally, some room! Everything in Europe is so small!',
      'khan: My grandmother would like it. She’d say it needs more sky.',
      'There’s one bunk.',
      'khan: (delighted) One bed! Scandalous! I’m writing to my grandmother immediately.',
      'player: Don’t you fucking dare.',
      '--',
      'In the morning the stove has gone out and neither of you wants to get up and light it. Khan loses, by rules she makes up on the spot and changes twice, and lights it wrapped in your coat, swearing at it in Mongolian.',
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
        else: ['Khan jogs beside you reading the racing paper’s verdict on you out loud, between breaths.', 'khan: “The other sister… is a… passenger!” Ha! A passenger!'] },
      'You finish the last rep a full second up, mostly to get away from it.',
      'khan: (wheezing) Make them eat it, you spiteful little passenger!',
      { do: { rivalry: { khan: 1 } } },
    ],
  },
  {
    id: 'luft.friend.khan.knees', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NEAR_K, AT('strength', 'willpower')),
    beats: [
      'Khan holds your feet for sit-ups and kisses your knee on every tenth one.',
      { if: CAMPUS, then: ['trainer: (not looking up from her clipboard) I’m not seeing this, kid. Keep counting.'] },
      'khan: Ninety-nine. A hundred! Both knees. The finest knees the goddesses ever bolted onto a German, cutie!',
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.pool', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NEAR_K, AT('stamina')),
    beats: [
      'Khan swims the lane next to yours and comes up at every wall to tell you you’re beautiful, with her goggles on.',
      { if: LOUD, then: ['The pool hall echoes it back three times, and she sees you wince. After that she just mouths it at every wall, enormous, with her whole face.'] },
      { do: { stats: { stamina: 2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.film', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NOT_LEFT, AT('intelligence')),
    beats: [
      'Khan sits in on your film session and gives every runner on the tape the name of a minor demon.',
      'khan: That one’s the demon of elbows! That one’s the demon of going out too fast. Look at her, she’s dying already!',
      'She’s right about the pace in the second race, which annoys you so much you go through it frame by frame to prove her wrong, and can’t.',
      { do: { stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.press', pool: 'train:friend', cooldown: 10, title: 'WITH KHAN', card: false,
    when: WITH('khan', NOT_LEFT, AT('charisma')),
    beats: [
      'Khan plays the press at your mock press conference from the back row, with a rolled-up newspaper for a microphone.',
      'khan: Miss Lüft! Miss Lüft! Is it true you sulk in your sleep? Is it true you bit a steward?',
      'You answer without blinking. After her, the real reporters are going to be easy.',
      { do: { stats: { charisma: 2 } } },
    ],
  },
  {
    id: 'luft.friend.khan.left', pool: 'train:friend', priority: 1, cooldown: 6, title: 'WITH KHAN', card: false,
    when: WITH('khan', { flag: 'khanLeft' }),
    beats: [
      'Khan trains in the next lane and doesn’t say a word to you. You’ve never seen her this quiet, and you hate it more than any noise she’s ever made.',
      { if: DEAF, then: ['On the last rep, when you start to fade, she touches the back of your hand once on the way past.'],
        else: ['On the last rep, when you start to fade, she says your name once, at a normal volume.'] },
      'You don’t fade. It’s the first time she’s reached for you since she left, and you think about it all the way home.',
    ],
  },

  // ── König ──
  {
    id: 'luft.friend.konig.stride', pool: 'train:friend', cooldown: 10, title: 'TWO FINGERS', card: false,
    when: WITH('konig', RUN),
    beats: [
      { if: HOUSE, then: ['Your sister runs the Institute yard beside you after the two bells at half past four, in the dark, without a word.'],
        else: ['König runs a lap beside you without a word.'] },
      'At the 600 she reaches over and taps your right hip twice with two fingers. Your stride opens up by a hand.',
      'She doesn’t look around, and you don’t say thank you, because then it’d be a conversation, and neither of you knows how to have that one yet.',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.friend.konig.wall', pool: 'train:friend', cooldown: 10, title: 'LITTLE FINGER', card: false,
    when: WITH('konig', AT('willpower')),
    beats: [
      'Wall sits: back flat to the wall, knees bent square, until your thighs give out. König takes the spot next to yours, eyes on nothing. Neither of you speaks.',
      'When your legs start to shake, she moves her little finger across so it rests against yours.',
      'You last another full minute, because your sister is holding your hand, sort of.',
      { do: { stats: { willpower: 2 } } },
    ],
  },
  {
    id: 'luft.friend.konig.film', pool: 'train:friend', cooldown: 10, title: 'WHERE', card: false,
    when: WITH('konig', AT('intelligence')),
    beats: [
      'König puts on the tape of one of her own races and stops it 400 meters out.',
      'konig: Where?',
      'You point at a gap on the rail. She runs it on. She went exactly there.',
      'konig: Good.',
      'player: That’s it?',
      'konig: It was good. I said so.',
      { do: { stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.friend.konig.press', pool: 'train:friend', cooldown: 10, title: 'THE FOURTH QUESTION', card: false,
    when: WITH('konig', AT('charisma')),
    beats: [
      'König watches your mock press conference from the back with her arms folded.',
      'Afterward, on the stairs, without stopping,',
      'konig: You smiled at the fourth question. Don’t. They’ll print it.',
      'player: It was a stupid question, dude.',
      'konig: They’re all stupid. Practice your face in the mirror tonight.',
    ],
  },
  {
    id: 'luft.friend.konig.any', pool: 'train:friend', cooldown: 6, title: 'IN STEP', card: false,
    when: WITH('konig'),
    beats: [
      'König trains beside you all session without a word. When you finish she hands you her stopwatch, already stopped on your time, and walks off. She’s proud of you. She won’t ever say it.',
    ],
  },
  {
    // After you told her you want her crown (konig.js), she gives you nothing else.
    id: 'luft.friend.konig.war', pool: 'train:friend', priority: 1, cooldown: 6, title: 'SPLITS', card: false,
    when: WITH('konig', { flag: 'konigWar' }),
    beats: [
      'König gives you splits and nothing else since you told her you want her crown. Every one of them is right to the tenth, so she’s still watching every step.',
    ],
  },

  // ── Caviar ──
  {
    id: 'luft.friend.caviar.sorry', pool: 'train:friend', cooldown: 10, title: 'SORRY', card: false,
    when: WITH('caviar', AT('speed', 'strength')),
    beats: [
      'Caviar runs the 200s with you and finishes a length up every time.',
      'caviar: Sorry! Sorry. I’ll go slower.',
      'player: Don’t you dare.',
      'She doesn’t. She apologizes at every finish line anyway, out of breath, until you’re both laughing too hard to run.',
      'caviar: Sorry! No, I’m not. Yes I am. Again?',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.friend.caviar.pool', pool: 'train:friend', cooldown: 10, title: 'LENGTHS', card: false,
    when: WITH('caviar', AT('stamina')),
    beats: [
      'Caviar swims the next lane and waits for you at the end of every length, treading water, and apologizes for waiting.',
      { if: LOUD, then: ['She counts your lengths out loud, at the volume you told her was okay months ago. She wrote that down, and she’s never once gotten it wrong.'] },
    ],
  },
  {
    id: 'luft.friend.caviar.any', pool: 'train:friend', cooldown: 6, title: 'WITH CAVIAR', card: false,
    when: WITH('caviar'),
    beats: [
      { if: HOUSE, then: [
        'In the Institute yard Caviar trains in borrowed Königsstätten whites, too long at the cuffs.',
        'She still beats you to the end of the yard, and says sorry.',
      ], else: [
        'Caviar stretches beside you and tells you about her mum’s chickens back in Victoria, all eleven, by name.',
        'caviar: …and Pavlova bites. Mum says she’s just shy.',
        'By the last chicken your hamstrings feel fine.',
      ] },
    ],
  },

  // ── Flight ──
  {
    id: 'luft.friend.flight.watch', pool: 'train:friend', cooldown: 10, title: 'HUNDREDTHS', card: false,
    when: WITH('flight', AT('speed', 'stamina')),
    beats: [
      'Flight has built her own stopwatch out of a calculator and a relay. It reads to the hundredth.',
      { if: DEAF, then: ['There’s a little red bulb on top that flashes at every split. She wired it in for you and won’t talk about it, and it’s one of the nicest things anybody’s ever built you.'],
        else: [{ if: LOUD, then: ['It used to beep. She pulled the beeper out for you, put a red bulb in its place, and won’t talk about it, and it’s one of the nicest things anybody’s ever built you.'],
          else: ['It beeps at every split. She calls the beep “a design concession.”'] }] },
      'flight: Your second 200 was eleven hundredths slow. Eleven! Don’t argue with me, argue with the relay!',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'luft.friend.flight.film', pool: 'train:friend', cooldown: 10, title: 'FOUR CENTIMETERS', card: false,
    when: WITH('flight', AT('intelligence', 'strength')),
    beats: [
      'Flight runs your race tape through her own projector one frame at a time and measures your stride off the wall with a steel ruler.',
      'flight: Your left foot lands four centimeters long. It’s been costing you since spring. Didn’t anybody notice?',
      'player: Huh.',
      'flight: You’re welcome. No, don’t say thank you. Then I’d have to say something back.',
      { do: { stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.friend.flight.any', pool: 'train:friend', cooldown: 6, title: 'WITH FLIGHT', card: false,
    when: WITH('flight'),
    beats: [
      'Flight times you from the infield with her arms folded and says nothing encouraging all session.',
      'That night your keitai, your flip phone, buzzes three times.',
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
      'Properly turns out to be twenty minutes. She does every one with you, in the ragged boots that used to be her mother’s.',
      'flora: Don’t make that face, sweetheart..! Twenty minutes now or two weeks on crutches. Hell, I’ve done the crutches.',
      'The tea is chamomile and something from the greenhouse she won’t name.',
      { do: { m: { energy: 4 } } },
    ],
  },
  {
    id: 'luft.friend.flora.step', pool: 'train:friend', cooldown: 10, title: 'THE GREENHOUSE STEP', card: false,
    when: WITH('flora', RUN),
    beats: [
      'Afterwards Flora sits you on the greenhouse step for your hamstring stretch, holding your heel up with one hand and pouring tea with the other.',
      'flora: Breathe out. Further… There. Hell, hon, when did you last stretch these?',
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.friend.flora.loop', pool: 'train:friend', cooldown: 10, title: 'THE LONG LOOP', card: false,
    when: WITH('flora', AT('stamina')),
    beats: [
      'Flora jogs the long loop beside you at an easy pace and talks about compost the whole way, eggshells and coffee grounds and all.',
      'You’re three kilometers further than you meant to go before you notice she’s doing it on purpose, to keep your head off the distance.',
    ],
  },

  // ── Man O' War (the Program years) ──
  {
    id: 'luft.friend.manowar.hill', pool: 'train:friend', cooldown: 10, title: 'MELON BREAD', card: false,
    when: WITH('manowar', AT('strength')),
    beats: [
      'Man O’ War turns hill repeats into a contest, with half the middle table watching. Loser buys melon bread for everyone, the sweet buns with the cookie crust.',
      { if: LOUD, then: ['!! Man O’ War blows a referee’s whistle to start each rep.'] },
      'You lose five to four and buy melon bread for eleven people.',
      'manowar: Rematch Thursday, Bavaria! New rules! You’re gonna hate every single one!',
      { do: { stats: { strength: 2 }, m: { money: -1300 } } },
    ],
  },
  {
    id: 'luft.friend.manowar.rules', pool: 'train:friend', cooldown: 10, title: 'NEW RULES', card: false,
    when: WITH('manowar', AT('speed', 'stamina')),
    beats: [
      'Man O’ War invents a new rule for every rep. Hop the last ten meters. Run it while she reads your horoscope out loud.',
      'manowar: Scorpio! “A stranger will bring you news.” Oh my goddesses, that’s me! Run faster, I have news!',
      'Every rule is stupid. You get faster anyway, and she claims the credit.',
    ],
  },
  {
    id: 'luft.friend.manowar.any', pool: 'train:friend', cooldown: 6, title: 'WITH MAN O’ WAR', card: false,
    when: WITH('manowar'),
    beats: [
      { if: { flag: 'mowBored', gte: 1 }, then: [
        'Man O’ War trains beside you for half the session, then spots someone more interesting across the track and goes.',
        'You finish without her. You were nearly at her pace, and you wanted her to see it, and you’re annoyed at yourself for that.',
      ], else: [
        'Man O’ War bets you a week of lunches on the session. You don’t remember agreeing.',
        'You win. She pays up in full at the middle table, in front of everyone, with a speech.',
        'manowar: Okay, everybody shut up! Bavaria beat me today, fair and square, and it was fucking disgusting. I’m buying her lunch all week. Anybody laughs, I sit on them.',
      ] },
    ],
  },
];

// ═════════════════════════ CHATTER, MAIL, GOALS ═════════════════════════
const CHATTER = [
  // Thorn in your side
  { when: { all: [{ rstage: 'khan', eq: 1 }, NOT_LEFT, { chance: 0.5 }] }, text: 'Khan eats the last mandarin off your desk, right in front of you, and leaves the peel in your shoe. You hate her. You really, really hate her.' },
  { when: { all: [{ rstage: 'khan', eq: 1 }, NOT_LEFT, { chance: 0.5 }] }, text: 'You catch yourself watching the door for Khan all evening. It’s because she’s loud and you want some warning. Obviously.' },
  // Something there
  { when: { all: [{ rstage: 'khan', eq: 2 }, ROOM, { chance: 0.5 }] }, text: 'Khan falls asleep on your bed instead of hers, so you do your homework on hers, under a blanket that smells of her sandalwood. Neither of you mentions it, because then it’d be a thing.' },
  { when: { all: [{ rstage: 'khan', eq: 2 }, { chance: 0.5 }] }, text: 'Khan calls you “cutie” at lunch like always, except this time it comes out soft, and she hears it too. She spends the rest of the meal insulting your posture to make up for it.' },
  { when: { all: [{ rstage: 'khan', eq: 2 }, { chance: 0.5 }] }, text: 'Khan works a knot out of your calf with both thumbs, telling it it’s a disgrace to all three goddesses. Her hands are very gentle.' },
  // Together
  { when: NEAR_K, text: 'Khan kisses the top of your head every time she passes your chair. She says it’s a blessing. You stop flinching by the evening. By the end of the week you’re leaning into it.' },
  { when: NEAR_K, text: 'Khan hugs you from behind while you lace your boots and stays there, chin on your head, narrating your knots. “A double knot! How bold, how very German.”' },
  { when: { all: [NEAR_K, CAMPUS] }, text: 'Khan walks you to the gym holding your hand and swinging it. You let her. You’d die before admitting you like it.' },
  { when: { all: [NEAR_K, CAMPUS] }, text: 'Khan calls you “my magnificent sour plum” in front of Hisame. You go red to the ears.' },
  { when: NEAR_K, text: 'Khan falls asleep with her face in your shoulder, halfway through telling you what the Second Goddess does to heathens after they die. You finish the sentence for her in your head. You’ve heard it enough times.' },
  { when: NEAR_K, text: 'You fix the collar of Khan’s coat without thinking. She goes very still and lets you, then tells everyone at dinner that you dressed her this morning.' },
  { when: NEAR_K, text: 'Khan puts her freezing hands on the back of your neck to watch you jump, then leaves them there to warm up. You tip your head back into them.' },
  // Steady
  { when: { all: [NEAR_K, STEADY] }, text: 'Khan stops a stranger on the station platform to tell him you’re the finest, crossest woman in the hemisphere. You’re mortified, and you also kind of want her to say it again.' },
  { when: { all: [NEAR_K, STEADY] }, text: 'You catch yourself humming her dawn prayer while you brush your teeth. You stop. Khan heard every note from the doorway, and she is never, ever going to let it go.' },
];

const MAIL = [
  { id: 'k.r.s2.cutie', text: ['Good luck today, cutie.', 'That word was a mistake.', 'Do not reply.'], when: { all: [{ rstage: 'khan', eq: 2 }, NOT_LEFT] }, once: true },
  { id: 'k.r.adj', text: ['My sulky little miracle.', 'My crooked winner.', 'My duchess of nothing in particular.', 'I made a list on the train. It is very long. You will receive one a day.'], when: { all: [TOGETHER, NOT_LEFT] } },
  { id: 'k.r.night', text: 'Goodnight! I am two meters away, and I am mailing you anyway.', when: { all: [NEAR_K, HOME] } },
  { id: 'k.r.knees', text: ['One kiss for each knee.', 'And one for your face. The sulky one. You know the one.', 'If anyone boxes you in, I will pray their knees out of joint.'], when: { all: [TOGETHER, NOT_LEFT, { registered: true }] } },
  { id: 'k.r.gloves', text: 'Your hands were cold at lunch. I am knitting you gloves. I cannot knit! The goddesses will guide the needles.', when: { all: [NEAR_K, { month: [11, 12, 1, 2] }] }, once: true },
  { id: 'k.r.far', text: ['It is three in the morning here.', 'I have put your sweater on the other pillow.', 'It is not enough. I miss you horribly!'], when: { all: [TOGETHER, NOT_LEFT, { not: HERE }] } },
];

const GOALS = [
  { text: 'Stop saying “cutie” to the German girl like I mean it.', when: { all: [{ rstage: 'khan', eq: 2 }, NOT_LEFT] } },
  { text: 'A new word for my German girl every day.', when: { all: [TOGETHER, NOT_LEFT] } },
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
      'Her bed is forty centimeters from mine. I didn’t measure. I’m just good with distances.',
    ] },
  { id: 'd.romance.almost', priority: 40, once: true, tone: 'shaky', when: { flag: 'khanAlmost' },
    text: 'The lights came back on. That’s the whole entry. The lights came back on and the dorm mother knocked and Khan was on her own bed so fast I thought I’d dreamt it, and I didn’t, I know I didn’t. I wish they’d stayed off.' },
  { id: 'd.romance.shirt', priority: 30, once: true, tone: 'warm', when: { flag: 'khanShirt' },
    text: 'Still wearing her shirt. Day three. It needs a wash, honestly, and she still hasn’t asked for it back, and we’re both pretending that’s normal.' },
  { id: 'd.romance.wait', priority: 30, once: true, tone: 'flat', when: { all: [{ rstage: 'khan', eq: 2 }, { flag: 'khanTooEarly', gte: 1 }, NOT_LEFT] },
    text: 'She said ask her later. Properly. LATER! What does that even mean? I want to be angry about it and mostly I’ve just been counting weeks on the calendar.' },
  // Together
  { id: 'd.romance.second', priority: 40, once: true, tone: 'warm', when: { seen: 'luft.romance.second' },
    text: 'Second kiss. She asked for it FORMALLY. Hands behind her back and everything. I’m going to remember that forever.' },
  { id: 'd.romance.love', priority: 40, once: true, tone: 'warm', when: { flag: 'khanLoveSaid', eq: 'mn' },
    text: 'Three words. Every night for weeks, and I thought they were for my knees. Hell. I said it back and she cried and pretended it was because she’d hit her head, which she had, but that wasn’t why. I don’t know what to do with my hands today.' },
  { id: 'd.romance.love.de', priority: 40, once: true, tone: 'warm', when: { flag: 'khanLoveSaid', eq: 'de' },
    text: 'Said it back in German so she’d have to go and look it up. She was outside the library before it opened. Three people told me. I picked German because I didn’t trust myself to say it in anything she could answer straight away, which is cowardly, and it still counts. It counts..!' },
  { id: 'd.romance.notsaid', priority: 40, once: true, tone: 'shaky', when: { flag: 'khanLoveSaid', eq: 'not' },
    text: 'I know what it means now. Every night she says it, and every night I don’t. I want to, I want to so much, and I open my mouth and nothing comes out, and then she’s asleep and it’s tomorrow.' },
  { id: 'd.romance.stairs', priority: 40, once: true, tone: 'warm', when: { seen: 'luft.romance.stairs' },
    text: 'Stairs dream. She counted me back up. I don’t remember getting past thirty. It’s the first time I’ve ever woken up from that one glad I was still here. Strange thing to write down. I’m leaving it in.' },
  { id: 'd.romance.daily', priority: 6, cooldown: 14, tone: 'warm', when: NEAR_K,
    text: [
      'She calls me hers in front of people now. I pretend I hate it. I don’t hate it. I’m writing that down so there’s a record somewhere, and then I’m hiding this book.',
      'Woke up first. She sleeps with one arm over her head. I watched her for ten minutes, which is creepy, and I’d do it again.',
      'Her hands are always cold and she always puts them on my neck, on purpose, every time. I’ve started wearing my collar down for it. What is wrong with me..!',
      'Kissed her on the stairs before training. Nobody saw. I’ve hated stairs for years, and now I go up those ones eight times a day thinking about her instead.',
      'She asked what I was thinking and I said nothing. It was her. It’s basically always her, which is embarrassing, and I’m not telling her, she’s loud enough already.',
    ] },
  { id: 'd.romance.tokyo', priority: 6, cooldown: 20, tone: 'warm', when: { all: [NEAR_K, TOKYO] },
    text: 'She fell asleep on my shoulder on the Keiō line and I missed our stop on purpose. Two stops. We walked back in the dark with her hanging off my arm, complaining about my bony shoulder the whole way.' },
  { id: 'd.romance.steady', priority: 6, cooldown: 16, tone: 'warm', when: { all: [NEAR_K, STEADY] },
    text: [
      'She said “steady” again at breakfast. That’s every day this week. I laughed into my rice for no reason and she got so happy about it. It’s stupid how happy she gets over nothing. I want to make her that happy every day.',
      'Bought her the good incense from the temple shop and didn’t make it an event. Just left it on her pillow. Who am I.',
    ] },
  { id: 'd.romance.del', priority: 30, once: true, tone: 'warm', when: { flag: 'khanDel' },
    text: 'Her grandmother sent me a coat. Me. Blue, with a yellow sash, and it fits, which means somebody in Mongolia has been told exactly how thin I am. I wore it to breakfast. Nobody laughed. Khan nearly did, and then didn’t. She said she’d prayed for this. I think she meant it.' },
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
