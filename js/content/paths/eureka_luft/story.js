// Eureka Lüft — story events across the WS Program and the post-stage.
// Every branch is wired and playable. Beats marked PLACEHOLDER are hooks for the full write.
//
// Path meters: honor (0–100), fracture (0–100; at 100 → The Overload), adaptation (0–100; 70 = adapted).
// Key flags: oath, oathRenewed, oathRevoked, oathClaimed, motherDead, khanConfessed, khanRejected (asked too early; khanTooEarly counts),
//            knighted, beatKonig, beatKonigG1, konigTruce, konigWar, rockBottom, stairsClue,
//            mowNews / mowBored / mowDropped (Man O' War's boredom), linderMet / linderRisk /
//            linderCovered / linderStopped / linderRecalled (Moka Linder).
//
// Voices: König is very tall and says as little as possible; she runs from the front. Khan is loud
// on purpose and ornate with adjectives; she wants you annoyed enough to win, never hurt. Eejee
// (it/they) is a spirit Khan feels rather than sees, and she only brings it up when the faith takes
// her over. Swearing is fine where it fits the speaker.

const KHAN_ROMANCE = { all: [{ bond: 'khan', gte: 60 }, { rivalry: 'khan', gte: 35 }] };
const MOW_DROP = { flags: { mowDropped: true, mowBored: 0, mowNews: 0 }, bond: { manowar: -20 }, m: { stress: 6 } };
const LINDER_RISK = { if: { all: [{ phase: 'program' }, { notFlag: 'linderCovered' }] }, then: [{ do: { add: { linderRisk: 1 } }, silent: true }] };

export const STORY = [
  // ═════════════════════════ PROGRAM YEAR 1 — JUNIOR (2002) ═════════════════════════
  {
    id: 'luft.y1.arrival', at: { programYear: 1, turn: 0 }, priority: 100,
    title: 'ROOM 214', sub: 'Tracen Academy · Dormitory B · Early January 2002',
    beats: [
      'Room 214 is two beds crammed into a room built for one and a half, and a radiator that clanks all night.',
      'Half the room is already taken: a shelf over the far bed with three small wooden statues of Umamusume goddesses, incense, milk, a drum on a nail, and your roommate on her bed reaching for it all.',
      'khan: There you are. Eejee said you’d be late. What a predictable little creature!',
      '!! Khan’s yell hits your ears.',
      'She sees you flinch and drops her voice.',
      '~ Eejee, she’ll tell you later at enormous length, is a spirit only Khan can feel.',
      'khan: Agnes Khan! The virulent, pure servant of the three goddesses. I fasted three days so they’d send me a good one. The staff told me you’re sensitive to sound. Good! That makes this so much faster.',
      'player: Makes what faster?',
      'khan: Nothing, cutie!',
      { prompt: 'What do you say to her?', choice: [
        { text: '“Dude, just shut up, or I’ll put you through the fucking window.”', do: { rivalry: { khan: 10 }, stats: { strength: 4 } },
          then: ['khan: Two minutes! Oh, what a ferocious little temper.'] },
        { text: '“Eureka Lüft. Nice to meet you.”', do: { bond: { khan: 6 }, rivalry: { khan: 4 }, stats: { charisma: 4 } },
          then: ['khan: So polite! So courteous. You deserve the raw potential I see brimming in your veins.', 'khan: You smell like you’ve been sleeping in some shit, though. Wash up, please!'] },
        { text: 'Put your bag down without a word and turn your back on her.', do: { rivalry: { khan: 6 }, stats: { willpower: 4 } },
          then: ['She lets you get as far as unzipping the bag. Then she hops down and sits on it.', 'khan: Rude! So very rude, you d5 little thing! Unpack later. Talk to me first!'] },
      ] },
      '--',
      'Two quiet knocks, thank the goddesses. A woman in a gray tracksuit, a stopwatch on a string around her neck.',
      'trainer: Lüft. I’m Hisame, your trainer, for the next three years.',
      'trainer: Program rules. Year one, you break your maiden and win a graded race, or finish top three in a G1. Years two and three, two G2 or G3 wins, or one G1.',
      '~ Breaking your maiden means winning your first race. G1 is the top grade, then G2, then G3.',
      'trainer: Miss a year and you’re out. There are no appeals, and the Director can’t save you twice.',
      'player: Cool.',
      'trainer: Yeah, cool. Meet with me weekly.',
      'khan: (at full volume) Don’t fret one bit, Hisame-sama! I, the heaven-sent Agnes Khan, shall see her to victory!',
      'Your hand goes over your left ear.',
      'trainer: Inside voice, Khan. Monday, seven a.m., Lüft. My office.',
      { do: { meet: ['khan', 'trainer'], flags: { arrived: true } } },
    ],
  },
  {
    id: 'luft.y1.ceremony', at: { programYear: 1, turn: 1 }, priority: 100,
    title: 'THE EXCHANGE HALL', sub: 'Star Exchange intake ceremony',
    beats: [
      'They open the Star Exchange Program in the great hall, with a brass band for twelve foreign stars.',
      { if: { trait: 'hyperacusis' }, then: [
        '!! The band strikes up, tuba first.',
        'You stand at the very back with your fingers pressed so hard into your ears that your nails leave marks.',
      ] },
      'The exchange students are called up one at a time, you seventh. Some of the names you know from the racing papers.',
      '~ Man O’ War, Riddle’s Faraway, USA. Three G1s. She waves at the hall like it came to see her, and to be honest, dude, some of it did. You can tell she has some popularity already.',
      '~ Black Caviar, Hunter Victorium, Australia. Unbeaten. When the hall cheers, she flinches harder than you do.',
      '~ Agnes Flight, who glares at the whole hall, then trips on the top step.',
      'announcer: And from Königsstätten Bayern, the Heiress, Zugzwang König.',
      'She is the tallest girl in the room. It gets quiet real fast. Her soles cross the boards in three steps.',
      'Her eyes find the back of the hall, and you.',
      '--',
      'Afterwards she’s waiting in the corridor, hands behind her back like your stepmother’s.',
      { if: { flag: 'parting', eq: 'cursed' }, then: [
        'konig: You came.',
        'player: You thought I wouldn’t?',
        'konig: You said you’d burn the house down.',
        'player: So? I still might.',
      ], else: [
        'konig: You came.',
        'She looks at you so long you start to feel stupid.',
        'konig: You’re thin. Ibaraki didn’t feed you.',
        'player: Ibaraki was fine, Koni’.',
      ] },
      { prompt: 'Your sister, after a year.', choice: [
        { text: '“I’m going to earn it back. All of it.”', do: { bond: { konig: 8 }, m: { honor: 5 } },
          then: ['konig: Then earn it.', 'Her hand comes up an inch toward your arm, then she remembers who’s watching and puts it back.'] },
        { text: '“I didn’t come here for you.”', do: { rivalry: { konig: 10 } },
          then: ['konig: No. You came to race me.', 'konig: That’s.. good. It’s good. Don’t keep me waiting. I hate waiting.'] },
        { text: '“Did you ever find out who pushed me?”', do: { bond: { konig: 4 }, add: { stairsAsked: 1 } },
          then: ['She doesn’t answer right away. Her tail cracks once against the wall, angry, and not at you.', 'konig: Not yet. I haven’t stopped looking.'] },
      ] },
      { do: { meet: ['konig', 'manowar', 'caviar', 'flight'] } },
    ],
  },
  {
    id: 'luft.y1.flora', at: { programYear: 1, turn: 3 }, priority: 40,
    title: 'THE GREENHOUSE', sub: '03:00',
    beats: [
      'Khan’s snoring again, so you go out to the greenhouse behind Dormitory B. Nobody prays in there.',
      'Somebody’s already inside, in an apron over her pajamas, watering seedlings by flashlight.',
      'flora: Oh! Khan’s roommate. Mind the step, sweetheart. You look like you haven’t slept since Germany.',
      'flora: I’m Flora. Khan’s cousin, the eldest Agnes here...',
      'player: You’re rather quiet for an Agnes.',
      'flora: Hell, somebody had to be..!',
      'flora: Look at these! Moonflowers! They only open at night, so I sit up with them. Isn’t that silly?',
      'She crushes a sprig of lavender and holds it under your nose.',
      'flora: Put that in your pillowcase. Your nose gets a job, and your ears get the night off. Sort of.',
      'flora: Khan means well. Mostly! When she’s too much, come out here. I’m up every night at three.',
      { do: { meet: ['flora'], m: { stress: -8 }, bond: { flora: 6 } } },
    ],
  },
  {
    id: 'luft.y1.manowar', at: { programYear: 1, turn: 5 }, priority: 40,
    title: 'VOLUME', sub: 'The cafeteria',
    beats: [
      'manowar: AND THEN IN THE BELMONT I TOLD HER, I SAID...',
      'Man O’ War has taken over the middle table of the cafeteria. Six girls sit around her laughing on cue. She’s dyed one strand of her hair green this week, and three of them have done the same. A rather stereotypical popular girl, if you would, except Man O’ War can back almost all her claims up with her own skill, which helps multiply her popularity even more.',
      '!! Man O’ War hits the punchline, and her whole table screams.',
      { choice: [
        { text: 'Ask her, politely, to keep it down.', check: { stat: 'charisma', dc: 180 },
          pass: ['manowar: Oh my goddesses, the ear thing! You’re the ear girl! That is literally SO interesting.', 'She moves her whole court to your table and finishes the story in a stage whisper, right into your ear.', { do: { bond: { manowar: 10 }, stats: { charisma: 4 } } }],
          fail: ['manowar: Sorry, who the fuck are you? Is she with someone?', 'Six girls laugh at exactly the same moment.', { do: { m: { stress: 10 }, rivalry: { manowar: 4 } } }] },
        { text: 'Put up with it and eat your rice.', do: { m: { stress: 8, adaptation: 3 }, stats: { willpower: 6 } } },
        { text: 'Tell her the Belmont is “a dirt race for people who couldn’t get into a turf one.”', do: { rivalry: { manowar: 15 }, stats: { charisma: 3 } },
          then: ['The cafeteria goes silent. Man O’ War sets her spoon down on the tray.', 'manowar: Oh, it is ON, Bavaria.', 'manowar: You, me, the track. I’m bringing the whole table. Finally, somebody here with a mouth on her! Flashy as fuck, dude, I love it!'] },
      ] },
    ],
  },
  {
    id: 'luft.y1.fourlengths', at: { programYear: 1, turn: 12 }, priority: 50,
    title: 'FOUR LENGTHS', sub: 'Dorm common room · the Takarazuka Kinen replay',
    beats: [
      'Half the dorm is crowded around the common-room television. You watch from the hallway, through the door, where it’s quieter.',
      'It’s the Takarazuka Kinen, the summer G1 the fans vote for, and your sister’s first race in Japan. Man O’ War’s in it too.',
      'König breaks first and takes them around at a crawl, and for 1,600 meters of the 2,200 the field fidgets behind her.',
      'At the far turn she lets it out a notch at a time, and the girls behind her come apart one by one.',
      'itsuki: What’s happening back there, Yuki? They’re all slowing down!',
      'yuki: I don’t know, Itsuki-san! It’s like they forgot how legs work!',
      '~ You know exactly what’s happening: the Gaze, the Pace and the Form. You learned them in the same frozen yard.',
      'König, by four lengths. Man O’ War second, with her mouth open.',
      'khan: (right behind you, much too loud) Is that what you were like?!',
      'You flinch so hard you hit the doorframe, and Khan claps a hand over her own mouth.',
      'player: That’s… uh... what we were both like.',
      'khan: (in what she thinks is a whisper) Not for one shimmering second, my gloomy little duchess! I’ve watched you jog the fence for six months like your knees are sugar glass. The goddesses must be withholding info about you from me.',
      { do: { stats: { intelligence: 8 }, rivalry: { konig: 3, khan: 3 } } },
    ],
  },
  {
    id: 'luft.y1.vending', trigger: 'turn', when: { programYear: 1, turn: { gte: 7 }, meter: 'alcohol', gte: 20 }, chance: 0.4,
    title: 'THE MACHINE BEHIND DORM B', sub: '01:30',
    beats: [
      'There’s a vending machine behind Dormitory B that sells beer, ¥300 a can, and nobody has ever asked why. Perhaps it’s some staff secret none of them want to tell Director Akikawa about.',
      'It hums at 50 hertz and stays lit all night.',
      { choice: [
        { text: 'Feed it coins.', do: { m: { alcohol: 10, stress: -10, money: -600 } }, then: ['The can is cold and the world gets a little smaller. You hate how good that feels.'] },
        { text: 'Unplug it.', check: { stat: 'willpower', dc: 220 },
          pass: ['You pull the plug out of the wall and the hum stops. It’s the best silence you’ve heard all week.', { do: { m: { alcohol: -6 }, stats: { willpower: 8 } } }],
          fail: ['You reach for the plug, and your hand goes to the coin slot instead.', { do: { m: { alcohol: 8 } } }] },
        { text: 'Go back upstairs. Khan is asleep, and for once she’s quiet.', req: { bond: 'khan', gte: 25 }, do: { m: { alcohol: -4, stress: -4 }, bond: { khan: 3 } },
          then: ['She talks in her sleep, and somewhere between the goddesses’ names, there’s yours.'] },
      ] },
    ],
  },
  {
    id: 'luft.y1.yearend', trigger: 'year_end', when: { programYear: 1 },
    title: 'SNOW ON THE RAIL', sub: 'Late December 2002',
    beats: [
      'It snows on the last day of the year. Snow is the quietest weather there is, and you stand on the outer track in it until your ears stop ringing.',
      { if: { met: 'khan' }, then: [
        'Then Khan climbs the fence behind you and starts bellowing a New Year hymn to the three goddesses, and your ears ring all over again.',
        'You shove her into a snowdrift.',
        'khan: (from the snowdrift) You pushed a holy woman into the snow on the holiest night of the year! They saw that..! You’re very much so being cursed tonight!',
        'player: Jeez, dude. Then sing quieter.',
        'She lies there laughing and keeps singing, quieter now, until the song is over. It’s hard to resist a small laugh of your own. For once, even in the frigid weather, it feels warm.',
        { do: { bond: { khan: 4 }, rivalry: { khan: 3 } } },
      ] },
    ],
  },

  // ───────────────────────── race-linked ─────────────────────────
  {
    id: 'luft.debut', trigger: 'race_before', when: { raceKind: 'debut' },
    title: 'THE GATE', sub: 'Make Debut',
    beats: [
      'The starting gate is a steel box with a spring-loaded door. When it opens, it sounds like the damned end of the world.',
      'You’ve known that since the hospital.',
      { if: { met: 'khan' }, then: [
        'Then, over the whole stand, you hear one voice.',
        { if: { any: [{ hangover: { gte: 1 } }, { suspicion: { id: 'khan', gte: 1 } }] },
          then: ['khan: EUREKA! RUN, YOU GORGEOUS HUNGOVER DISASTER! THE GODDESSES ARE WATCHING!'],
          else: ['khan: EUREKA! RUN, YOU GORGEOUS MISERABLE DISASTER! THE GODDESSES ARE WATCHING!'] },
        'You’re so annoyed you barely hear the gate.',
        { do: { m: { adaptation: 3 }, stats: { willpower: 6 }, rivalry: { khan: 6 } } },
      ], else: [
        'trainer: Breathe out when the doors go. Then run, kid.',
        { do: { stats: { willpower: 4 } } },
      ] },
    ],
  },
  {
    id: 'luft.firstwin', trigger: 'race_after', when: { lastRace: { won: true }, notFlag: 'firstWin' }, priority: 30,
    title: 'FIRST LIGHT',
    beats: [
      'You cross the line first, and for one whole second the noise hasn’t caught up with you yet.',
      'Then the noise from the stand hits you all at once, and you stand there in it.',
      { if: { met: 'khan' }, then: ['khan: (from the rail) What a crooked, beautiful win! The goddesses saw every step!'] },
      { do: { flags: { firstWin: true }, m: { honor: 3 }, stats: { willpower: 6 } } },
    ],
  },
  {
    id: 'luft.sisters.card', trigger: 'race_before', when: { inField: 'konig' }, priority: 60,
    title: 'THE SAME CARD', sub: 'The paddock',
    beats: [
      'Your name and hers are on the same race card, and the paddock can’t decide which of you to watch.',
      'Her boots ring on the walkway. You count the steps without meaning to.',
      { if: { rivalry: 'konig', gte: 50 }, then: [
        'She stops close enough that you have to tip your head back.',
        'konig: I won’t go easy on you.',
        'player: You never went easy on me once in your whole life.',
        'konig: Good. Then you won’t cry about it after.',
      ], else: [
        'konig: (very quietly) Far turn. The noise from the stand doesn’t reach it. Go there.',
        'player: Huh? Are you helping me?',
        'konig: No. I’m telling you where you’ll see my back.',
        'She walks off fast, and her ears have gone red.',
        { do: { bond: { konig: 4 } } },
      ] },
    ],
  },
  {
    id: 'luft.sisters.win', trigger: 'race_after', when: { lastRace: { with: 'konig', beat: 'konig' } }, once: false, priority: 40,
    title: 'CHECK',
    beats: [
      'You finished ahead of her, and it’s up on the board.',
      'She finds you afterwards, still in her silks, and for a second you can’t tell if she means to hug you or hit you.',
      { if: { rivalry: 'konig', gte: 60 }, then: ['konig: Enjoy it.', 'player: Oh, I will.', 'She leaves. Her boots are louder than usual, on purpose.', { do: { rivalry: { konig: 6 } } }],
        else: ['konig: Mother would have...', 'She stops. Her face doesn’t move, but her fists close, and you can see her trying to say something kind.', 'konig: Well run, Duchess.', { do: { bond: { konig: 6 } } }] },
      { do: (ctx) => ({ add: { beatKonig: 1, ...(ctx.lastRace?.grade === 'G1' ? { beatKonigG1: 1 } : {}) }, m: { honor: 4 } }) },
    ],
  },
  {
    id: 'luft.sisters.loss', trigger: 'race_after', when: { lastRace: { with: 'konig', lostTo: 'konig' } }, once: false, priority: 39, cooldown: 2,
    title: 'MATE',
    beats: [
      'You watched her back for the whole stretch, sapphire and gold getting smaller.',
      { if: { rivalry: 'konig', gte: 50 }, then: ['You hear her boots on the walkway back, every single step.', { do: { m: { fracture: 6 }, rivalry: { konig: 4 } } }],
        else: ['konig: You went a hundred meters too early.', 'player: Yeah. I know.', 'konig: Again?', 'player: Again.', { do: { stats: { willpower: 5 } } }] },
    ],
  },
  {
    id: 'luft.knighted', trigger: 'race_after', when: { lastRace: { won: true, grade: 'G1' }, notFlag: 'knighted' }, priority: 50,
    title: 'SPURS', sub: 'A G1 victory',
    beats: [
      'In Königsstätten, a squire becomes a knight, or, a ‘Ritterin’, the day she wins a G1. There’s no other ceremony.',
      'You have one now.',
      { if: { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] }, then: [
        'A package comes from Bavaria. Inside are a pair of silver spurs and one line in your sister’s hand:',
        '~ “Ritterin Eureka. Z.”',
        'She sent them herself, and you have to sit down for a minute.',
        { do: { flags: { knighted: true, oathRenewed: true }, m: { honor: 15, standing: 15 }, bond: { konig: 8 } } },
      ], else: [
        'Nobody from Bavaria writes, and nobody from Bavaria is going to.',
        'So you buy a pair of cheap brass spurs at a pawnshop by Fuchū station and fasten them to your own boots.',
        'player: Ritterin Eureka. Cool...',
        { do: { flags: { knighted: true, selfKnighted: true }, m: { honor: 10 }, rivalry: { konig: 6 } } },
      ] },
    ],
  },
  {
    id: 'luft.venus.paper', at: { programYear: 1, turn: 19 }, priority: 30,
    title: 'THE QUEEN OF LONGCHAMP', sub: 'The racing paper · October 2002',
    beats: [
      'Front page of the racing paper: Venus Paques, Royal Stables of Versailles, wins the Arc, Europe’s biggest race, by three lengths.',
      '~ “Nobody in Europe can live with her. The one runner who ever made her work for it is in Japan this year.”',
      'The same page is pinned to your sister’s door, with a small, neat cross drawn over Venus’s face. Her sweet little smile looks horrible with that cross on top of it.',
      'konig: (passing, not stopping) Her. Next year, her. Don’t touch that.',
      'player: I wasn’t going to…',
      { do: { flags: { venusKnown: true }, stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.venus.card', trigger: 'race_before', when: { inField: 'venus' }, priority: 58,
    title: 'VERSAILLES', sub: 'The paddock',
    beats: [
      'Venus Paques, the best runner in Europe, is waiting in the paddock, bouncing on her toes. She sees you and lights up. Her words come out in German, suprisingly, but her thick French accent cuts through it.',
      'venus: Oh! The sister they sent away!',
      'venus: S-Sorry! That came out so wrong. I’m so happy to meet you!',
      'venus: She talks about you, you know. In an empty locker room, when she thinks nobody’s there! It’s so cool! Really!',
      'venus: I was outside, working up the nerve to ask her to teach me. Again! I didn’t mean to hear.',
      { choice: [
        { text: '“Then you know what I can do.”', do: { rivalry: { venus: 8 }, stats: { willpower: 4 } },
          then: ['venus: I know what she thinks you can do. I can’t wait to see it!'] },
        { text: 'Walk past her without a word.', do: { rivalry: { venus: 4 }, stats: { charisma: 3 } },
          then: ['She calls after you to have a lovely race, and means it. You kind of feel bad. Sweet girl.'] },
      ] },
    ],
  },
  {
    id: 'luft.venus.beat', trigger: 'race_after', when: { lastRace: { with: 'venus', beat: 'venus' } }, once: false, priority: 41,
    title: 'LONGCHAMP CAN WAIT',
    beats: [
      'You beat Venus Paques.',
      'The French papers spell your name three different ways the next morning.',
      { if: { met: 'konig' }, then: ['A telegram from your sister comes before you’re out of the shower.', '~ “Good.”', 'You grin at it for a whole minute, dripping on the tiles.'] },
      { do: { add: { beatVenus: 1 }, m: { honor: 6, renown: 200 }, bond: { konig: 3 } } },
    ],
  },
  {
    id: 'luft.opera.card', trigger: 'race_before', when: { inField: 'opera' }, priority: 57,
    title: 'THE LATE ERA', sub: 'The paddock',
    beats: [
      'T.M. Opera O is in the field. She races about once a year now, and the old trainers on the rail take their hats off as she goes past.',
      'reporter: Opera O! Your new academy! When does your first runner debut?',
      'She doesn’t slow down.',
      '~ “HAAAH HAH HA! When they’re ready, my radiant fans!”',
      { do: { stats: { willpower: 4, charisma: 2 } } },
    ],
  },
  {
    id: 'luft.manowar.back', trigger: 'race_after', when: { flag: 'mowDropped', lastRace: { won: true, graded: true } }, once: false, priority: 35,
    title: 'NEW AGAIN',
    beats: [
      'Your keitai, your flip phone, buzzes before you’re out of your silks.',
      '~ “FLASHY FUCKING WIN GIRL!!! lunch tomorrow?? my table. wear something not white or gray tho cuz ur silks r bland. MOW!!”',
      '~ “NOW!!*”',
      'She dropped you weeks ago for being boring. You’re annoyed at how glad you are.',
      { do: { flags: { mowDropped: false, mowBored: 0, mowNews: 0 }, bond: { manowar: 6 } } },
    ],
  },

  // ═════════════════════════ PROGRAM YEAR 2 — CLASSIC (2003) ═════════════════════════
  {
    id: 'luft.y2.letter', at: { programYear: 2, turn: 2 }, priority: 40,
    title: 'RETURN ADDRESS', sub: 'Early February 2003',
    beats: [
      'A letter with the house seal, in your stepmother’s hand. She hasn’t written once since the car at the gate.',
      '~ “I watch all your results. Your left hand is still lazy at the turn. Fix it. I am proud of you. S.”',
      'That’s the whole letter. You read it eleven times, and lightly cry at the end every time.',
      'Mother.',
      { do: { m: { honor: 3, stress: -6 }, stats: { willpower: 6 }, linger: { stress: 2, turns: 3, label: 'Her letter' } } },
    ],
  },
  {
    // The first G1 win, the first G2 win or the third G3 win brings her to Tracen (depth/zange.js).
    id: 'luft.footsteps', trigger: 'turn', priority: 30,
    when: { all: [
      { notFlag: 'footstepsHeard' },
      { any: [{ phase: 'program' }, { all: [{ phase: 'post' }, { not: { hail: 'house' } }] }] },
      { any: [{ wins: 'G1', gte: 1 }, { wins: 'G2', gte: 1 }, { wins: 'G3', gte: 3 }] },
    ] },
    title: 'FOOTSTEPS', sub: 'The east stairwell of the main building',
    beats: [
      'Past midnight, climbing the east stairwell of the main building, you hear footsteps on the steps below you. In no hurry.',
      { if: { flag: 'stairsClue', eq: 'boots' }, then: ['Steel soles, heel first, in the slow, even walk the Institute drills into every squire. One of ours.'] },
      { if: { flag: 'stairsClue', eq: 'lilies' }, then: ['Under the floor polish there are lilies, in a concrete stairwell where nothing has ever grown.'] },
      { if: { flag: 'stairsClue', eq: 'humming' }, then: ['Somebody’s humming, low. It’s the same tune as that night. The same goddess-damned tune.'] },
      'You stop on the landing. So do they.',
      'You spin around so fast you nearly go down the stairs yourself. There’s nobody there.',
      'But the sensor light on the landing below, which clicked off a whole flight ago, is on again. Somebody just walked under it.',
      'At the bottom, the fire door eases shut on its arm and clicks.',
      'It’s been more than two years since the forty-one steps and the hand between your shoulder blades, and you’ve told yourself every footstep since was in your head. That light proves it wasn’t.',
      'player: Hello..?',
      'Nobody answers. The light clicks off.',
      'You go back down to the fire door and climb the whole stairwell again with your back to the wall, counting. Twenty-six steps. You count them three times.',
      'Whoever pushed you, whoever ruined you, they’re here.',
      'A chill hits your skin.',
      'You really oughta’ watch out, now.',
      { do: (ctx) => ({ flags: { footstepsHeard: true, zStage: 1, zAt: ctx.game.state.absTurn }, m: { fracture: 12, stress: 12 } }) },
    ],
  },
  {
    id: 'luft.linder.intro', trigger: 'turn', when: { meter: 'honor', gte: 35, phase: 'program', notFlag: 'linderMet' }, priority: 45,
    title: 'THE MAN FROM THE AKADEMI', sub: 'The back straight · after dark',
    beats: [
      'Someone in a gray coat is standing at the rail of the back straight, timing your last lap with an old brass stopwatch. The Tracen girls gossip about him, the ‘lonesome’ German young man who’s apparently got the hots for the Tracen event coordinator, Light Hello.',
      'You know him before he turns around. Everyone at the Institute knew Moka Linder.',
      'He was seventeen when you and your sister learned to walk. He used to stand in the yard holding out a finger for each of you. Now he trains König for the Star Exchange, and he isn’t supposed to be anywhere near you.',
      'linder: Duchess.',
      'player: Oh, fuck. Nobody calls me that anymore.',
      'linder: I do. Your stride is short on the left, the way it was at twelve. And your last 400 was faster than anything König ran this week.',
      'He says it too fast, like he rehearsed it.',
      'linder: Your honor has been noticed in Bavaria. Not enough for anyone to say so. But… enough that I could come.',
      '~ Honor is your standing with the house. Yours hit bottom the day they released you.',
      { prompt: 'Linder is waiting.', choice: [
        { text: '“You stood in that hall and said nothing when they sent me away.”', do: { stats: { willpower: 8 }, m: { honor: 2 } },
          then: ['linder: Yes.', 'He doesn’t apologize or explain. He just agrees, and you came for a fight, and now you don’t know what to do with your hands.', 'linder: That is why I am here. I owe you a debt. I intend to pay it.'] },
        { text: '“Does König know you’re here?”', do: { stats: { intelligence: 6 }, bond: { konig: 2 } },
          then: ['linder: No. If she knew, she would have to report it, and she would not want to.', 'linder: She asks about you, in her way. Every week she asks whether the her left hand is ever ‘too off’. That is how she asks if you are all right.'] },
        { text: '“Then teach me something.”', do: { stats: { willpower: 6, intelligence: 4 } },
          then: ['linder: Understood, Duchess. From the gate, again. I will tell you when it is wrong.'] },
      ] },
      'linder: If anyone from the house sees us together, I lose my post. Keep that in mind when you decide how often you want me.',
      { do: { meet: ['linder'], flags: { linderMet: true }, bond: { linder: 10 } } },
    ],
  },
  {
    id: 'luft.y2.mother', at: { programYear: 2, turn: 13 }, priority: 100,
    title: 'THE LETTER FROM BAVARIA', sub: 'Late July 2003',
    beats: [
      'The Director comes to Room 214 herself, and knocks so softly you nearly miss it.',
      'director: Eureka. Sit down, dearie.',
      '--',
      'director: Bavaria called. Your stepmother had a heart attack at her desk this morning. She’s gone, dearie. I’m so sorry.',
      'She was fifty-two.',
      'In the study she had the clock taken out of, so you wouldn’t hear it tick.',
      'player: …Does König know?',
      'director: She’s being told now.',
      '--',
      'König’s room is two doors down. With your ears you’d hear her cry, or pace. For an hour she makes no sound at all, and that scares you worse than crying.',
      'Because she’s abroad, the house makes her Head of Estate, head of the whole family, by fax. It prints at 03:12 in the admin office. It’s such a gracious honor, boiled down to paper. A sprinkle of salt on her wound.',
      '--',
      { prompt: 'What do you do?', choice: [
        { text: 'Go to her room and knock.', if: { notFlag: 'zHitKonig' }, do: { bond: { konig: 15 }, m: { fracture: 10, stress: 15 } },
          then: [
            'She opens the door in her uniform. She has been sitting on the edge of the bed in it for four hours.',
            'caviar: (from the other bed, lamp on, knees up) Sorry. I’ll… I’ll get water. Does anyone want water?',
            'player: Yeah. Thanks.',
            'konig: I was going to win here. The Japan Cup, the Arima. Then go home, put the trophies on her desk, and kneel.',
            'konig: I ran out of time.',
            'Her face does nothing while she says it. It never could, so you watch her hands instead, and they’re shaking.',
            'You sit next to her on the bed with your shoulder against hers, and you stay until the birds start.',
            { do: { flags: { konigTruce: true } } },
          ] },
        // After Zange: the tyrant's answer (depth/zange.js).
        { text: 'Go and watch her grieve.', if: { flag: 'zHitKonig' }, do: { rivalry: { konig: 10 } },
          then: [
            'You go down the corridor and stand outside her door, and listen.',
            'Nothing. Then the cane, once, as she shifts her weight on the bed, and her breath catching on it.',
            'You stand there until you’ve heard enough, and go back to bed, and sleep fine.',
          ] },
        { text: 'Stay away. She doesn’t want you. She never did.', do: { rivalry: { konig: 10 }, m: { fracture: 15, stress: 20 } },
          then: ['You lie on your bed with your hands over your ears until morning. You don’t sleep. You don’t think she does either.'] },
        { text: 'Find something to drink.', do: { m: { alcohol: 20, fracture: 8, stress: 5 }, add: { binges: 1 } },
          then: ['First the machine behind Dorm B, then the konbini, the all-night store by the station, then a bar in Fuchū whose name you never learn.'] },
      ] },
      { do: { flags: { motherDead: true }, linger: { stress: 3, turns: 6, label: 'Spießkönig' } }, silent: true },
      // The oath now belongs to the new Head of Estate.
      { if: { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] }, then: [
        '--', 'Three days later there’s a note under your door in your sister’s hand.', '~ “I inherit what she gave us. Z.”', 'The oath that tied you to Spießkönig, the one thing the house couldn’t take, is König’s now. It’s sweet, in a way. You’re forever inseperable by this single formality.',
        { do: { flags: { oathRenewed: true } } },
      ], else: [{ if: { rivalry: 'konig', gte: 60 }, then: [
        '--', 'Three days later a letter arrives on house paper. It’s a formal document, not a note.', '~ “The oath of Spießkönig ends with Spießkönig. Zugzwang König, Head of Estate.”', 'The oath that tied you to Spießkönig was the one thing the house couldn’t take, and König just took it.', 'Something tells you this split between you two is now rather unrepairable.',
        { do: { flags: { oathRevoked: true }, m: { fracture: 10 } } },
      ] }] },
    ],
  },
  {
    id: 'luft.y2.coronation', at: { programYear: 2, turn: 15 }, priority: 60,
    title: 'ZUGZWANG', sub: 'August 2003',
    beats: [
      'Your sister comes back from the funeral wearing her mother’s ring on a chain around her neck, because it doesn’t fit her finger yet.',
      '~ Zugzwang is a chess word, for when every move you have possible makes your position worse. Hell of a thing to name a baby. She was named that to mirror the style the Akademi puts in place, but now, it seems to fit her in a new position of power with so many mistakes to make.',
      'konig: Walk.',
      'You walk the outer track at dusk, her boots and yours.',
      'konig: The elders want to know what I’ll do with you.',
      'player: And?',
      'konig: So. What do you want?',
      { prompt: 'What do you want?', choice: [
        { text: '“To come home properly. As the Duchess.”', do: { bond: { konig: 10 }, flags: { wantHome: true } },
          then: ['konig: Then win. They can argue with me. They can’t argue with a couple G1s.'] },
        { text: '“Your crown.”', do: { rivalry: { konig: 25 }, bond: { konig: -10 }, flags: { konigWar: true } },
          then: ['She stops walking.', 'konig: Again.', 'player: Your crown, Zugzwang. I want it.', 'konig: Then take it on the track, where they can all see. That’s the only place the house will believe it. Despite your insults to me, Duchess, I, for one, still love you. I won’t argue if you take it.'] },
        { text: '“Nothing from you. Nothing from any of you.”', check: { stat: 'willpower', dc: 380 },
          pass: ['konig: Ha. Aha. I see.', 'For the first time in two years, you hear her laugh. It lasts about a second.', { do: { bond: { konig: 6 }, flags: { wantFree: true }, stats: { willpower: 8 } } }],
          fail: ['Your voice cracks halfway through “any.” She pretends not to notice, and your ears burn for the rest of the lap.', { do: { m: { fracture: 8 }, flags: { wantFree: true } } }] },
      ] },
    ],
  },
  {
    id: 'luft.y2.yearend', trigger: 'year_end', when: { programYear: 2 },
    title: 'THE QUIETEST NIGHT', sub: 'Late December 2003',
    beats: [
      { if: { trait: 'silence' }, then: [
        'On New Year’s Eve the temple bell rings 108 times, once for each worldly desire, to drive them out. You watch it swing.',
        'You count all 108 swings and don’t hear one of them.',
      ], else: [
        'On New Year’s Eve the temple bell rings 108 times, once for each worldly desire, to drive them out.',
        'Every one goes through your skull into your teeth, and you stay for all 108.',
        { do: { m: { adaptation: 4 }, stats: { willpower: 6 } } },
      ] },
    ],
  },

  // ═════════════════════════ PROGRAM YEAR 3 — SENIOR (2004) ═════════════════════════
  {
    id: 'luft.y3.offer', at: { programYear: 3, turn: 18 }, priority: 60,
    title: 'WHAT COMES AFTER', sub: 'Early October 2004',
    beats: [
      'A letter on house paper, sealed with the new Head of Estate’s ring.',
      { if: { flag: 'konigWar' }, then: [
        '~ “Königsstätten Krönungsrennen. Galopprennbahn Königsstätten. Any year you like. I will be there. Z.”',
        'The Krönungsrennen is the Coronation Race, 2,400 meters on the house’s own track. She’s left you no polite way to decline.',
        { do: { flags: { konigChallenge: true }, rivalry: { konig: 5 } } },
      ], else: [{ if: { all: [{ bond: 'konig', gte: 50 }, { meter: 'honor', gte: 45 }] }, then: [
        '~ “There is an empty chair at the table. It has your name on it. It always has. Z.”',
        'She means come home, as the Duchess.',
        { do: { flags: { konigOffer: true }, bond: { konig: 5 } } },
      ], else: [
        '~ “Finish the Program. Then we talk. Z.”',
      ] }] },
    ],
  },
  {
    id: 'luft.graduation', trigger: 'graduation',
    title: 'THREE YEARS', sub: 'Graduation · WS Program',
    beats: [
      'In the great hall, the Director reads out seat seven’s name.',
      { if: { trait: 'silence' }, then: ['You don’t hear it. You see Khan jump to her feet and start shouting, and that’s how you know.'], else: ['The applause hits you from every side, and you stand there in it.'] },
      'director: Eureka Lüft! You came in through the flowerbed, dearie, and you’re leaving by the front door.',
      '~ Then comes the hailing: saying out loud who you’ll race for now. Your house, the academy, or nobody. It’s a hard decision, and you probably should have thought about this earlier.',
      { do: { m: { honor: 8 }, stats: { charisma: 6 } } },
    ],
  },
  {
    id: 'luft.expelled', trigger: 'expelled',
    title: 'NO APPEALS', sub: 'The Program is finished with you',
    beats: [
      'trainer: That’s the year, kid. You know the rule.',
      'player: I know the rule.',
      'trainer: For what it’s worth, you’re the most stubborn pain in the ass I’ve ever put a stopwatch on.',
      'Your seat goes to a girl from Seville. You pack your boots, and you don’t go back to Ibaraki.',
      'You rent the room over Mrs. Kanda’s noodle shop in Fuchū, ¥70,000 a month, and train on the riverbank. No trainer, no stipend: you pay for everything and race for the money.',
      { do: { m: { stress: 15, honor: -5 } } },
    ],
  },

  // ═════════════════════════ POST-STAGE ═════════════════════════
  {
    id: 'luft.post.house', trigger: 'turn', when: { phase: 'post', hail: 'house' }, priority: 80,
    title: 'HOMECOMING', sub: 'Bavaria',
    beats: [
      'The Institute wakes at 04:30 with two bells, and then two hundred pairs of steel-soled boots hit the stone.',
      { if: { trait: 'silence' }, then: ['You feel them through the floor instead. You find you almost prefer it.'], else: ['You were awake at ten past four. You still like being up before the bells.'] },
      'Your sister is waiting at the top of the stairs. She nods once.',
      'konig: Home.',
      { do: { m: { standing: 30, honor: 5 }, bond: { konig: 5 } } },
    ],
  },
  {
    id: 'luft.post.tracen', trigger: 'turn', when: { phase: 'post', hail: 'tracen' }, priority: 80,
    title: 'TRACEN RED', sub: 'Alumna',
    beats: [
      'You hailed Tracen, so you sew its crest onto your jacket over the spot where the Königsstätten one used to be.',
      'director: Aha! Welcome to the family, Ms. Germany. It’s louder than yours. We’re working on it!',
      { do: { m: { standing: 20 }, stats: { charisma: 8 } } },
    ],
  },
  {
    id: 'luft.post.free', trigger: 'turn', when: { phase: 'post', hail: 'free' }, priority: 80,
    title: 'NO ONE’S', sub: 'Your own name',
    beats: [
      'You hailed no one. There’s no crest, and the only silks are the ones you pay for: plain white, with one teal line at the collar.',
      'Reporters ask whose racer you are, and you tell them.',
      'player: Mine.',
      { do: { roofs: { all: 40 }, m: { honor: 5 }, stats: { charisma: 6 } } },
    ],
  },
  {
    id: 'luft.post.solo', trigger: 'turn', when: { phase: 'post', status: 'solo' }, priority: 80,
    title: 'THE RIVERBANK', sub: 'Solo',
    beats: [
      'You train on the Tama riverbank at dawn, between the joggers and an old man who practices the trumpet very badly.',
      { if: { trait: 'hyperacusis' }, then: ['The trumpet is a fucking crime. You run until you can’t hear it.'] },
      'There’s no stopwatch on a string anymore, so you count your own splits.',
      { do: { stats: { willpower: 10, intelligence: 6 } } },
    ],
  },
  {
    // Race day, up to the starter's call: fires right before the Krönungsrennen itself, and at
    // priority 70 it takes THE SAME CARD's slot for this one race. The sim's horn starts the race.
    id: 'luft.post.crown', trigger: 'race_before', when: { raceId: 'konigsstatten-kronungsrennen', flag: 'konigChallenge', inField: 'konig' }, priority: 70,
    title: 'THE CORONATION RACE', sub: 'The challenge stands',
    beats: [
      'itsuki: Good evening, and welcome to a very special Japan Racing Live, by satellite from Bavaria!',
      'yuki: The Krönungsrennen, Itsuki-san! I can’t believe they let us in!',
      'The Galopprennbahn Königsstätten. One stone grandstand hung in sapphire and gold, the elders in its front row in black, crested with one teal sash over their shoulders. You won your junior trial here.',
      'Two years ago you asked your sister for her crown, and she said take it on the track, where they can all see. This is the track.',
      'Two hundred squires line the rail in their steel-soled boots.',
      { if: { trait: 'silence' }, then: [
        'When König walks out, they stamp all at once. You feel it through the turf, up your shins. When you walk out, the ground goes still.',
      ], else: [
        'When König walks out, they stamp all at once, like a shipyard dropping every anchor it owns, right into your ears. When you walk out, they stop. It’s horrifying, really. The absolute loyalty they have for the crown.',
        'You really, REALLY, want that honor.',
      ] },
      'itsuki: And there she is, the Head of Estate herself, Zugzwang König!',
      'yuki: And her sister, Eureka Lüft! The papers here call it a familial calamity of operatic magnitudes!',
      'itsuki: Is that good, Yuki?',
      'yuki: I don’t know! I read it with a dictionary!',
      'At the gates she’s already by hers, her mother’s ring on its chain inside her silks, looking at you.',
      'konig: Grandmother’s in the front row. Every knight in the house is here.',
      'player: I know. I saw dipshit.',
      'konig: You wanted them to see. So did I.',
      'Then, so low no elder could catch it, in the dialect you grew up with, she says,',
      'konig: Gib ois, Eureka.',
      '~ Bavarian, for “give it everything.”',
      { if: { rstage: 'khan', gte: 3 }, then: [
        'Somewhere up in the stand, way off key, somebody starts a hymn to the three goddesses in Mongolian, the whole front row of elders turns to glare, and for the first time all day you want to laugh. She’s praying for you, as she always does. This one feels extra heartfelt.',
      ] },
      'The steel door shuts behind you. You’ve wanted this so long that your hands are shaking, and you have to hold on to the bars.',
      '“Blink three.”',
      '“Aye.”',
      '“Set.”',
      { do: { stats: { willpower: 6 } } },
    ],
  },

  // ═════════════════════════ MECHANICS ═════════════════════════
  {
    id: 'luft.overload', trigger: 'turn', when: { meter: 'fracture', gte: 100, trait: 'hyperacusis' }, priority: 200, once: false, cooldown: 4,
    title: 'OVERLOAD', sub: 'Room 214 · the middle of the night',
    beats: [
      'It all comes at once.',
      { if: { flag: 'khanRejected' }, then: ['Khan on the roof, so gentle about saying no, so sure you didn’t mean it.'] },
      { if: { flag: 'beatings', gte: 1 }, then: ['The alley, the ground coming up at you, and the sound your own ribs made.'] },
      { if: { flag: 'lossStreak', gte: 3 }, then: ['Another race and another back to stare at, with the stand screaming for somebody else.'] },
      'Under all of it is the noise: the radiator, the clock, the trains, your own breath in your throat. A year of it, then two, and no end.',
      '!! A train goes past, and the window rattles in its frame.',
      '--',
      'Khan’s tape player is on the desk, the one she plays temple chants on at five in the morning, with her headphones plugged in. The volume dial goes to thirty.',
      'You could make it stop.',
      '--',
      { prompt: 'Your hand is on the dial.', choice: [
        { text: 'Turn it all the way up. Make it stop for good.',
          do: { traits: { add: ['silence'], remove: ['hyperacusis'] }, flags: { overload: true }, m: { fracture: -60, stress: -30, honor: -5 } },
          then: [
            '~ Louder. Come on. Louder than all of it.',
            '--',
            '--',
            'Then nothing.',
            'Khan is shaking you. Her mouth is moving, probably shouting, and you watch it move.',
            'You’ve never seen anything so peaceful. Somewhere far down, you know that’s the worst thing that’s ever happened to you.',
            { when: { flag: 'qteSeen' }, text: 'There won’t be any more quicktime events.', style: 'sys' },
          ] },
        { text: 'Take your hand off the dial.', req: { all: [{ stat: 'willpower', gte: 450 }, { notFlag: 'resistedOverload' }] },
          do: { flags: { resistedOverload: true }, m: { fracture: -30, stress: 15 }, stats: { willpower: 15 } },
          then: ['You take your hand off the dial. It’s the hardest thing you’ve ever done, and nobody will ever know you did it.', '~ (You won’t manage it a second time.)'] },
      ] },
    ],
  },
  {
    id: 'luft.adapt.1', trigger: 'turn', when: { meter: 'adaptation', gte: 35, trait: 'hyperacusis' }, priority: 30,
    title: 'FILTERS', sub: 'The audiology clinic',
    beats: [
      'audiologist: Your tolerance curve has moved. Look, here and here. You’re forty percent of the way back to normal.',
      'player: So what? I’m still more than half broken.',
      'audiologist: You were all the way broken when you walked in. Keep up the sessions, Eureka.',
      { do: { stats: { willpower: 10 }, roofs: { willpower: 15 } } },
    ],
  },
  {
    id: 'luft.adapt.2', trigger: 'turn', when: { meter: 'adaptation', gte: 70, trait: 'hyperacusis' }, priority: 30,
    title: 'THE VOLUME KNOB', sub: 'Adapted',
    beats: [
      'One morning you realize you slept through the radiator.',
      'It knocked all night, like always, and you slept straight through it for the first time since the stairs.',
      'The noise is all still there. Your brain has learned to turn it down by itself.',
      { if: { met: 'khan' }, then: ['Khan notices the same morning, when her five o’clock drum doesn’t wake you, and hits it again, harder, to check.', 'khan: You slept through it all! A miracle, my sleepy little heathen! I have to tell Eejee. They will be proud of my efforts.'] },
      { do: { flags: { adapted: true }, roofs: { all: 20 }, m: { fracture: -20, honor: 4 } } },
      { when: { flag: 'qteSeen' }, text: 'There won’t be any more quicktime events. You’re adapted.', style: 'sys' },
    ],
  },
  {
    id: 'luft.rockbottom', trigger: 'turn', when: { meter: 'alcohol', gte: 95 }, priority: 150, once: false, cooldown: 6,
    title: 'ROCK BOTTOM',
    beats: [
      { if: { flag: 'rockBottom', gte: 1 }, then: [
        'You knew where this went, and you went anyway.',
        { do: { add: { rockBottom: 1 }, ending: 'luft.end.lost' } },
      ], else: [
        'You wake up in a hospital again. It’s a different city with the same white walls.',
        'nurse: Your blood alcohol when they brought you in was... well. You’re very lucky.',
        { if: { met: 'khan' }, then: ['Khan is asleep in the chair by the bed with her shoes still on. The nurse says she’s been there two days without eating, and has been scolded three times for praying too loudly.', 'khan: You’re awake! Oh, goddesses. Don’t you ever do this to me again, you stupid, stubborn, pickled little German, do you hear me? Two days in this chair! F..Fuck! They threatened to throw me out for praying, and I’d have prayed from the parking lot! This really, really worried me!', 'player: …Sorry.', 'khan: Drink your water. All of it. I’m watching. Please.'] },
        { if: { met: 'flora' }, then: ['White sweet peas in a jar on the bedside table. Flora’s note says: “They don’t make any noise. Come and see me.”'] },
        { do: { add: { rockBottom: 1 }, m: { alcohol: -40, honor: -15, standing: -10, stress: 10, fracture: 15 }, injury: { name: 'Alcohol poisoning', turns: 3 }, bond: { khan: 5 } } },
        '~ That was the first time. There shouldn’t be a second.',
      ] },
    ],
  },
  {
    id: 'luft.crave', pool: 'craving:alcohol', priority: 5, cooldown: 2,
    title: 'THE CABINET UNDER THE SINK',
    beats: [
      'You can taste the sake your grandparents kept under the sink in Ibaraki, rice and rust.',
      'All day you’ve known where the nearest bottle is.',
      { choice: [
        { text: 'Go and get it.', do: { m: { alcohol: 9, stress: -12, energy: -8, money: -2500, honor: -2 } }, then: ['Everything gets quieter. You hate how grateful you are.'] },
        { text: 'Wake Khan.', req: { bond: 'khan', gte: 40 }, do: { m: { alcohol: -6, stress: -6 }, bond: { khan: 4 }, rivalry: { khan: 2 }, flags: { khanKnowsDrink: true } },
          then: ['player: Khan. Khan, wake up. I want a drink. Like, really bad.', 'khan: (bolt upright) A temptation? In my room? First Goddess, Second, Third, all of you, wake up!', 'She sees you flinch and drops to a whisper. She prays over you from the end of your bed until three, and by then you’re too annoyed to want anything except for her to stop.', 'player: I hate you.', 'khan: (still whispering) You do not, you shaky little heathen. Sleep. I’ll watch the door, and pray a plague on every shop that ever sold you one.'] },
        { text: 'Go out to the greenhouse. Flora’s usually up.', req: { all: [{ bond: 'flora', gte: 25 }, { calYear: { lte: 2003 } }] }, do: { m: { alcohol: -5, stress: -8 }, bond: { flora: 4 } },
          then: ['Flora doesn’t ask. She puts a trowel in your hand and has you repot seedlings until your hands stop shaking.'] },
        { text: 'Breathe it down.', req: { stat: 'willpower', gte: 500 }, lockText: 'Breathe. Yeah, right. You can’t even hold still.', do: { m: { alcohol: -6, stress: -4 }, stats: { willpower: 3 } },
          then: ['In for four, hold for four, out for eight, the way Hisame drilled it into you for the gate.', 'The cabinet is still there when you open your eyes. You leave it shut.'] },
        { text: 'Ride it out.', check: { stat: 'willpower', dc: 320 },
          pass: ['It comes in waves, each one smaller, and around four the last one passes and you’re still in bed.', { do: { m: { alcohol: -5 }, stats: { willpower: 7 } } }],
          fail: ['You make it to 3 a.m. Then you don’t.', { do: { m: { alcohol: 10, honor: -2 } } }] },
      ] },
    ],
  },
  {
    id: 'luft.khan.confession', trigger: 'turn', when: { all: [{ bond: 'khan', gte: 70 }, { rivalry: 'khan', gte: 40 }, { careerYear: { gte: 3 } }, { notFlag: 'khanConfessed' }, { rstage: 'khan', lt: 3 }, { any: [{ not: { phase: 'post' } }, { hail: 'tracen' }] }] }, priority: 60,
    title: 'THE BOX', sub: 'Room 214',
    beats: [
      'You come back from training and half of Room 214 is gone. The goddesses are wrapped in newspaper, and the drum that’s woken you every morning since you got here is lying in a cardboard box.',
      'khan: I asked for a transfer! Dormitory D. They said yes this morning!',
      'player: What the hell? Why?',
      'khan: Because the goddesses are done with me here! I burned a lock of my hair last night to ask them, and they said go. You win now. You’ll keep winning, hate me or not.',
      'khan: I did it beautifully. Didn’t I?',
      'She says it at a normal volume, and your tail goes stiff. You’ve hardly ever heard Khan say anything at a normal volume, and never like this.',
      'player: That’s my towel.',
      'khan: What?',
      'player: In the box. The blue one.',
      'khan: It was on my side! Fine! Take it, you petty, towel-hoarding little… take it.',
      'khan: The others hated me right to the end. That was the deal! They hated me and they won, and then I left. You were supposed to hate me too, you impossible girl. You were supposed to be the most hateable one!',
      'khan: And now I like you, more than any scripture allows! I wake up before the drum to look at your stupid sleeping face. If I stay you’ll stop hating me and go soft, and that’ll be my fault. So I’m going. Eejee says this is the easiest path.',
      { prompt: 'She’s holding the box against her chest, and she isn’t moving.', choice: [
        { text: 'Pursue', do: { romance: { khan: true }, flags: { khanConfessed: true }, bond: { khan: 10 }, m: { fracture: -15, stress: -15 }, mood: 2 },
          then: ['You take the box off her and kiss her, and Khan goes completely still. She turns red, her mouth mewling and attempting to find something to say. You can tell quite clearly that the zealot is attempting to stay in character, but she’s having much trouble in doing so.', 'khan: Ehe… I… Ouugh. Eejee never told me this would be a possibility.', 'khan: I feel like this ruins things, Eureka.', 'player: You’re not ruining anything, dude. Stay. Unpack your damn box.', 'khan: Fine! Fine. Okay.', 'The goddesses are back on the shelf by dinner. The next morning Khan ‘un-asks’ at the transfer office, or whatever that means..'] },
        { text: 'Waver', do: { flags: { khanConfessed: true, khanDeclined: true }, bond: { khan: -5 }, rivalry: { khan: 5 }, m: { honor: 5 } },
          then: ['You don’t take the box. You don’t say anything.', 'khan: Okay. Okay! That’s an answer too.', 'khan: I would have bled for you, you know. On that shelf, every morning at five, and sung while I did it. Remember that, heathen.', 'She takes the box and the goddesses and goes, and leaves the drum on her bare mattress. You sit with it till dark, hating how quiet the room is.'] },
      ] },
    ],
  },

  // ═════════════════════════ SOCIAL POOLS ═════════════════════════
  // Khan: every visit pushes rivalry up as well as bond. Romance needs both.
  {
    id: 'luft.khan.dawn', once: true, pool: 'social:khan', priority: 3,
    title: 'FIVE O’CLOCK', sub: 'Room 214',
    beats: [
      'At five every morning Khan kneels at her shelf and beats out the prayer on her hand drum, the flat one that hangs on a nail over her bed.',
      '!! The first beat of the drum drags you out of sleep.',
      'khan: Up, my sour little sunrise! The goddesses are awake, so you are too!',
      { choice: [
        { text: 'Take the drum off her and throw it out of the window.', do: { rivalry: { khan: 8 }, stats: { strength: 6 } },
          then: ['khan: That drum crossed the Gobi on a camel, you barbarian!', 'She goes down to the flowerbed to fetch it, still in her pyjamas, scowling.'] },
        { text: 'Lie there and take it.', do: { rivalry: { khan: 4 }, m: { adaptation: 5 }, stats: { willpower: 4 } },
          then: ['You lie there with your teeth clenched.', 'Halfway through she looks over at your hands and puts the drum down. She hums the rest of the prayer instead, low enough that it doesn’t hurt.'] },
        { text: 'Get up and go running, just to get away from her.', do: { rivalry: { khan: 5 }, stats: { stamina: 8 } },
          then: ['You run 8 kilometers before breakfast. She’s waiting at the gate with a towel.', 'khan: Eight spiteful kilometers! Eight! I’m so proud I could scream, I really could!', 'She turns and screams it at the sky instead of at your ears.'] },
      ] },
    ],
  },
  {
    id: 'luft.khan.eejee', once: true, pool: 'social:khan', priority: 2,
    title: 'EEJEE', sub: 'Three in the morning',
    beats: [
      'You wake at three. The room is quiet, and Khan is never quiet.',
      'She’s kneeling at the shelf with her eyes open, rocking a little.',
      'khan: (in a whisper, not to you) Yes. Yes, I hear you. She’s frightened, I know.',
      'player: Khan?',
      'khan: Eejee’s here.',
      'You look around the room anyway, and she laughs under her breath.',
      'khan: Not like that. They carry the goddesses’ word, and they come in like weather. I feel them, and I say what they say.',
      'khan: And they say you’re afraid of winning. Because if you win, you won’t have anything left to be angry about.',
      { choice: [
        { text: '“Tell Eejee to go to hell.”', do: { rivalry: { khan: 8 }, stats: { willpower: 6 } },
          then: ['She blinks, and she’s just Khan again, grinning in the dark.', 'khan: Oh, they loved that.', 'Great.'] },
        { text: '“What does it feel like?”', do: { bond: { khan: 5 }, stats: { intelligence: 4 } },
          then: ['khan: What, to be with Eejee?', 'khan: Like having a stream of wind on you at all time, if the wind loved you.', 'player: It’s three in the morning, Khan.'] },
      ] },
    ],
  },
  {
    id: 'luft.khan.track', once: true, pool: 'social:khan', priority: 2, when: { rivalry: 'khan', gte: 15 },
    title: 'SCRIPTURE AT 400 METERS', sub: 'The training track',
    beats: [
      'Khan runs a lap with you and shouts scripture the whole way.',
      'khan: AND THE SECOND GODDESS SAID: THE SLOW SHALL BE LEFT FOR THE CROWS!',
      { if: { trait: 'hyperacusis' }, then: ['It goes straight through your ear. You speed up to get away from her.'] },
      'You put three lengths into her in 100 meters, and it’s the best split you’ve run all month.',
      'khan: (gasping, way behind you) Too loud? The Second Goddess is a loud lady! Look at your split, you furious little comet!',
      'player: Shut up, Khan!',
      { do: { rivalry: { khan: 6 }, stats: { speed: 8 } } },
    ],
  },
  {
    id: 'luft.khan.why', once: true, pool: 'social:khan', priority: 4, when: { any: [{ bond: 'khan', gte: 35 }, { rivalry: 'khan', gte: 35 }] },
    title: 'THE JOB', sub: 'The Dormitory B roof',
    beats: [
      'You find Khan on the Dormitory B roof, praying at the city louder than the traffic. You wait by the door with a finger in one ear.',
      'player: Why do you even do it? You barely race. You don’t care if you win.',
      'khan: The goddesses don’t need me to win! They need the girls next to me to win.',
      'khan: Most runners never find out how fast they are. So I break them, and spill their ichor, and extract all the vitality and potential from their veins, and they run away from me as fast as they can.',
      'khan: There were four before you. Three of them won G1s. None of them talk to me anymore!',
      'player: Doesn’t that bother you?',
      'khan: The goddesses say it shouldn’t.',
      'That isn’t an answer. It bothers her, you can tell, because she won’t look at you.',
      'khan: For the record, my little thistle, I want you furious. I never want you hurt. And if anyone else hurts you, I’ll break their bones and bloodlet them for sacrifice.',
      'player: Ah. That’s… really weird.',
      'player: Can we go in? It’s freezing.',
      { do: { bond: { khan: 6 }, rivalry: { khan: 3 }, stats: { intelligence: 6 } } },
    ],
  },
  {
    id: 'luft.khan.steppe', once: true, pool: 'social:khan', priority: 3, when: { bond: 'khan', gte: 40 },
    title: 'THE STEPPE', sub: 'A photograph',
    beats: [
      'Khan shows you a creased photograph of a round white tent on a plain so wide and empty it hurts to look at.',
      'khan: My grandmother’s ger, outside Mörön! There’s nothing for forty kilometers. The only sound is the wind.',
      'khan: You’d like it. You could finally hear yourself think.',
      'player: Is that why you’re so loud? You grew up somewhere silent?',
      'khan: Pretty much!',
      { do: { bond: { khan: 6 }, m: { fracture: -6, stress: -4 } } },
    ],
  },
  {
    id: 'luft.khan.rooftop', pool: 'social:khan', priority: 1, when: { all: [{ bond: 'khan', gte: 45 }, { notFlag: 'khanConfessed' }, { rstage: 'khan', lt: 3 }] }, once: false, cooldown: 6,
    title: 'ROOFTOP',
    beats: [
      'On the Dormitory B roof at night, Khan names the stars after the goddesses’ faithful disciples- one after herself-, loudly and proud.',
      { choice: [
        { text: 'Pursue', then: [
          'player: Khan, dude. I like you. Like, actually like you. You’re loud, and you wake me up at five, and I’d still rather be up here freezing with you.',
          'player: It’s weird, and I hate it myself, but I can’t stop thinking of you.',
          'player: Sorry.',
          { if: { all: [KHAN_ROMANCE, { rstage: 'khan', gte: 2 }, { careerYear: { gte: 3 } }] }, then: [
            'khan: ...',
            'For once she has nothing to say. It takes her ten whole seconds to find something.',
            'khan: Haha… I wrote a speech for this! But, I think I’ve already forgotten it! What a horrible happenstance! I like you too. Goddesses help me, I like you so much I pray about it.',
            'She kisses you, too fast, bumping your teeth, and then she can’t stop laughing.',
            { do: { romance: { khan: true }, flags: { khanConfessed: true }, m: { fracture: -15, stress: -15 }, mood: 2 } },
          ], else: [
            'khan: (gently, as quiet as she gets) Oh, my stupid, stupid duchess. You don’t love me. You love the noise I make, because it drowns out the noise in your head. Besides, anyone would feel warm towards a true follower of the three above.',
            'khan: Hate me properly for a while. Then, if you still mean it, ask me again. I’m putting a stone in my shoe tonight, and I’ll walk on it until you do.',
            'You go down first and get into bed facing the wall. You’d rather she had laughed.',
            // Too early: not the end of it. She means "ask again".
            { do: { flags: { khanRejected: true }, add: { khanTooEarly: 1 }, bond: { khan: -8 }, rivalry: { khan: 6 }, m: { fracture: 15, stress: 12, worth: -2 } } },
          ] },
        ] },
        { text: 'Waver', do: { bond: { khan: 3 }, rivalry: { khan: 2 }, stats: { intelligence: 3 } } },
      ] },
    ],
  },
  {
    id: 'luft.khan.signs', once: true, pool: 'social:khan', priority: 5, when: { trait: 'silence' },
    title: 'HANDS',
    beats: [
      'Khan sits in front of you with a library book on her knees and slowly makes a shape with her hands. Then another.',
      'It takes you a week to work out she’s learned sign language so she can keep preaching at you.',
      'It takes her another week to sign the prayers faster than you can look away. She did it so you wouldn’t be alone in the quiet. She’d have burst her own eardrums to join you, she says, but the goddesses said no.',
      'player: You’re so annoying.',
      'She signs back, slow, tongue between her teeth, “You can’t ignore me anymore.”',
      { do: { flags: { signLanguage: true }, stats: { charisma: 10, intelligence: 6 }, bond: { khan: 6 }, rivalry: { khan: 3 } } },
    ],
  },

  // König: says almost nothing. Bond grows from presence.
  {
    id: 'luft.konig.tea', once: true, pool: 'social:konig', priority: 1,
    title: 'COFFEE AT 94 DEGREES',
    beats: [
      'Your sister makes coffee by numbers, with beans she roasted herself, 94 degrees, four minutes in the press.',
      'She hands you a cup and watches you drink it.',
      'konig: Wrong.',
      'player: I’m drinking it like a normal person.',
      'konig: Yes.',
      'Then she opens a book of chess problems and doesn’t say another word for an hour, and it’s the best hour of your week.',
      { do: { bond: { konig: 6 }, stats: { intelligence: 4 } } },
    ],
  },
  {
    id: 'luft.konig.boots', once: true, pool: 'social:konig', priority: 2, when: { rivalry: 'konig', gte: 40 },
    title: 'IRON', sub: 'The locker room',
    beats: [
      'She shows you the branded steel plate in the sole of her boot, with her mother’s initials etched at the heel.',
      'konig: I know what these do to you in a race.',
      'player: So are you gonna stop wearing them?',
      'konig: No. They’re in the codex. And they’re hers.',
      'konig: Wear earplugs. The good ones. Not the foam.',
      { do: { rivalry: { konig: 6 }, stats: { willpower: 8 } } },
    ],
  },
  {
    id: 'luft.konig.grief', once: true, pool: 'social:konig', priority: 3, when: { all: [{ flag: 'motherDead' }, { bond: 'konig', gte: 40 }] },
    title: 'THE RING', sub: 'After',
    beats: [
      'She lets you hold your stepmother’s ring, the one König has worn on a chain since the funeral. It’s heavier than it looks.',
      'konig: Caviar phones her parents every night. At nine. They tell her they’re proud of her. Every night.',
      'konig: Excessive.',
      'player: It isn’t, Koni’.',
      'She takes the ring back and closes her hand around it. She doesn’t argue. You note how short these conversations are getting. Hopefully, your sister can recover.',
      { do: { bond: { konig: 8 }, m: { fracture: -8 } } },
    ],
  },

  // Trainer.
  {
    id: 'luft.trainer.plan', once: true, pool: 'social:trainer', priority: 1,
    title: 'A PLAN FOR YOUR EARS',
    beats: [
      'trainer: Your problem isn’t speed, kid. It’s the noise. Those legs are fit already.',
      'trainer: So, either I teach you to stand in it, or I get you out of it. The far turn’s quiet. So’s the back straight. The home stretch runs right past the grandstand, where the crowd is.',
      'player: So what, I just win before the stretch?',
      'trainer: Yeah, pretty much. Have it won by the stretch. Tomorrow, six. Bring the earplugs.',
      { do: { stats: { intelligence: 8 }, bond: { trainer: 6 }, m: { adaptation: 3 } } },
    ],
  },

  // Caviar: shy, very friendly, loves her parents, frightened of fame.
  {
    id: 'luft.caviar.parents', once: true, pool: 'social:caviar', priority: 1,
    title: 'THE PHONE CARD', sub: 'The payphone in the lobby',
    beats: [
      'Black Caviar is at the lobby payphone with a stack of international phone cards, calling her mum and dad in Victoria, like every night at nine.',
      'She sees you and waves you over, holding out the receiver.',
      'caviar: Mum wants to say hello. Sorry. She does this with everyone. Is that okay? You don’t have to.',
      'Her mum asks if you’re eating properly. Her dad asks how your ears are, and nobody’s dad has asked you that since your own tried to, in the car to Munich, and couldn’t get it out.',
      'caviar: (after she hangs up) They worry about everyone. It’s nice, isn’t it? Oh, sorry, I don’t know your family situation. Sorry.',
      'player: It’s complicated. It was nice, though.',
      { do: { bond: { caviar: 8 }, m: { stress: -8 } } },
    ],
  },
  {
    id: 'luft.caviar.cover', once: true, pool: 'social:caviar', priority: 2, when: { bond: 'caviar', gte: 20 },
    title: 'THE COVER', sub: 'Room 214, unexpectedly',
    beats: [
      'There’s a tiny knock, and Caviar slips into Room 214 and shuts the door behind her really fast.',
      'caviar: Can I hide here? Sorry. A magazine wants me on the cover, “Australia’s Unbeaten Darling,” and the photographers are in the lobby. Right now!',
      'caviar: Biwa Hayahide did one cover, just one, and now she’s a model. That’s how it starts!',
      'caviar: I don’t want people to know my face. When they know your face they want things off you, and I haven’t got... many... things.',
      { choice: [
        { text: 'Go down and get rid of the photographers.', check: { stat: 'charisma', dc: 260 },
          pass: ['You go down and tell the photographers Black Caviar’s gone to Kyoto for the week. They believe you, and they leave.', 'caviar: Thank you. Sorry. Thank you.', { do: { bond: { caviar: 8 }, stats: { charisma: 6 } } }],
          fail: ['They don’t believe a word. They take a picture of you instead, and the next week you’re on page nine with your mouth open, captioned “mystery foreigner.”', 'caviar: You look nice, though! S-sorry. Cross. But nice.', { do: { bond: { caviar: 4 }, m: { renown: 40 } } }] },
        { text: 'Let her stay and talk until they give up.', do: { bond: { caviar: 6 }, m: { stress: -6 } },
          then: ['She tells you about her parents’ relationship for two hours. By the time the lobby’s empty you know all eleven names of her aunts and uncles, and which one, apparently, bites. Note to yourself. Don’t… Don’t fucking talk to Caviar’s ‘Uncle Paolo’.'] },
      ] },
    ],
  },
  {
    id: 'luft.caviar.konig', once: true, pool: 'social:caviar', priority: 3, when: { bond: 'caviar', gte: 35 },
    title: 'ROOMMATES',
    beats: [
      'caviar: Can I tell you something about your sister? She’d hate it. She’d really hate it.',
      'caviar: She leaves the desk lamp on in our room every night until I’m asleep. She’s never said one word about it. I-I told her I was scared of the dark as a kid, and I think she thinks I still am.',
      'caviar: And she can’t sleep without the fan on, so we sleep in our coats! It’s fine.',
      'caviar: She’s not as scary as everyone thinks. Well, she is. But not only that.',
      'player: Cavi’, I can’t wait to tell you even more.',
      'You grin, and eagerly spend an hour gossiping back and forth about your sister. It’s nice knowing someone who’s as fond for her as you are.',
      { do: { bond: { caviar: 6, konig: 3 }, m: { fracture: -4 } } },
    ],
  },

  // Man O' War: a new event resets her interest. Repeat visits with nothing new bore her, and bored, she drops you.
  {
    id: 'luft.manowar.whisper', once: true, pool: 'social:manowar', priority: 2, when: { bond: 'manowar', gte: 10 },
    title: 'INDOOR VOICE',
    beats: [
      'manowar: (whispering, enormously) HOW’S THIS?',
      { if: { trait: 'hyperacusis' }, then: ['It hits your ears like a slammed locker, and you flinch so hard she sees it.'] },
      'player: Worse. Somehow worse.',
      'manowar: (whispering, a bit less) Okay, okay. How about this?',
      'player: ...Better.',
      'manowar: Whispering is my new thing! I’m done with the green hair. Nobody does whispering. I’m gonna be the best whisperer in Japan, Bavaria.',
      'player: Dude, what the hell does that even mean?',
      'manowar: Hah! I have zero damn clue, girl!',
      'By Friday, a quarter of the cafeteria is whispering, and you eat lunch without earplugs for the first time in months. It’s a really stupid ordeal, and goes to prove how much Man O’ War’s posse would do to make her happy. She seems pleased at the fact, though.',
      { do: { bond: { manowar: 8 }, m: { adaptation: 3 }, flags: { mowBored: 0, mowNews: 0 } } },
    ],
  },
  {
    id: 'luft.manowar.court', once: true, pool: 'social:manowar', priority: 3, when: { bond: 'manowar', gte: 25 },
    title: 'THE MIDDLE TABLE',
    beats: [
      'For one week, Man O’ War decides you’re her best friend. You sit at the middle table and everyone laughs at your jokes, even the bad ones.',
      'On Thursday one of her girls comes in wearing the same scarf as her. Man O’ War never speaks to that girl again.',
      'manowar: (catching your face) What? She was boring as shit. Copying is boring. You’re not boring, babe. Not yet.',
      { choice: [
        { text: 'Enjoy it while it lasts.', do: { stats: { charisma: 10 }, m: { renown: 30, stress: -6 } } },
        { text: '“What happens when I get boring?”', do: { bond: { manowar: 4 }, stats: { intelligence: 4 } },
          then: ['manowar: Then don’t! Win something. Fight someone. Just don’t be the same every day, or I’ll literally die. Flashy is key, Bavaria.', 'She laughs, but she doesn’t say she’s joking.'] },
      ] },
      { do: { flags: { mowBored: 0, mowNews: 0 } }, silent: true },
    ],
  },
  {
    id: 'luft.manowar.visit', pool: 'social:manowar', priority: 0, once: false,
    title: 'MAN O’ WAR',
    beats: [
      { if: { flag: 'mowNews', gte: 1 }, then: [
        { random: [
          ['manowar: You WON! Sit down. Sit! Tell me everything. Start with the bit where you passed people.'],
          ['manowar: Everyone’s talking about you, Bavaria. I hate that it isn’t me. Okay, no, I love it. Tell me how it felt!'],
          ['Man O’ War drags you into a new purikura booth in Shibuya to celebrate, one of those photo-sticker machines, then decides the old booth was better.'],
        ] },
        { do: { flags: { mowNews: 0, mowBored: 0 }, stats: { charisma: 4 } } },
      ], else: [{ if: { flag: 'mowBored', gte: 1 }, then: [
        'Man O’ War checks her watch twice while you’re talking.',
        'manowar: Babe, you told me this already. Has anything happened to you? Like, at all?',
        { choice: [
          { text: 'Suggest something she has never tried.', check: { stat: 'intelligence', dc: 300 },
            pass: ['You take her to a rooftop beer garden that only serves soft drinks, with sumo on a tiny television. She’s never been happier.', 'manowar: Okay. Okay, you’re forgiven.', { do: { flags: { mowBored: 0 }, bond: { manowar: 4 }, stats: { intelligence: 4 } } }],
            fail: ['manowar: Karaoke? I did karaoke in March.', 'manowar: I think we kind of ran our course, you know?', 'She’s already waving at someone across the room.', { do: MOW_DROP }] },
          { text: 'Let her go.', then: ['manowar: Cool. See you around, Bavaria.', 'You feel bad for whatever man or woman she’s going to get with one day.', { do: MOW_DROP }] },
        ] },
      ], else: [
        { random: [
          ['Man O’ War is learning the shamisen this week, the three-string Japanese lute. By the end of the afternoon she wants to try fencing instead.'],
          ['Man O’ War is learning Korean properly, for some reason. She practices on you for an hour, saying “ohayou” to everything, including a pigeon.'],
          ['Man O’ War takes you shopping in Shibuya and buys three of everything. On the train home she gives two of each to strangers.'],
        ] },
        { do: { add: { mowBored: 1 } } },
      ] }] },
    ],
  },

  // Agnes Flight: egotistical recluse, half-workshop dorm, abrasive, afraid of pushing people away.
  {
    id: 'luft.flight.workshop', once: true, pool: 'social:flight', priority: 1,
    title: 'THE WORKSHOP', sub: 'Agnes Flight’s room',
    beats: [
      'Agnes Flight’s dorm room is half bedroom and half workshop. A propeller hangs above the bed. The desk is a lathe.',
      'flight: Don’t touch that. Or that. That one you can touch, it’s finished. It’s brilliant, obviously.',
      'She shows you a radio-controlled glider with wings wider than the door. She built the engine herself, out of a lawnmower.',
      'flight: The aerospace institute in Tsukuba turned me down. Their loss! I’ll have my own aircraft in the air before any of them do.',
      { choice: [
        { text: '“It’s incredible.”', do: { bond: { flight: 8 }, stats: { intelligence: 4 } },
          then: ['flight: I know it is. You don’t have to tell me.', 'She goes pink to the ears and pretends to be very busy with the lathe.'] },
        { text: '“It looks like it’ll crash.”', do: { bond: { flight: 4 }, rivalry: { flight: 6 }, stats: { charisma: 3 } },
          then: ['flight: GET THE HELL OUT.', { if: { trait: 'hyperacusis' }, then: ['It goes off in your head like a firework.'] }, 'You’re halfway down the corridor when her door opens again.', 'flight: Thursday. It flies on Thursday. Come and watch it not crash. Okay? Okay. Good. You are understood- Fuck! Understanding of me. Shit.'] },
      ] },
    ],
  },
  {
    id: 'luft.flight.headset', once: true, pool: 'social:flight', priority: 2, when: { all: [{ bond: 'flight', gte: 30 }, { trait: 'hyperacusis' }] },
    title: 'THE HEADSET', sub: 'A prototype',
    beats: [
      'Flight drops something into your lap without looking at you: a pair of pilot’s ear defenders, stripped down and rebuilt.',
      'flight: It’s a prototype. Aviation-grade attenuation. I was testing it, and it’s too small for me. Your head’s smaller, apparently. It’s not a present.',
      'player: What’s attenuation?',
      'flight: Quieter! It means quieter. Thirty decibels off everything over two kilohertz, which is the band you hate. I measured you in the cafeteria.',
      'player: That’s really weird.',
      'flight: Shut up! You simply don’t appreciate good craft.',
      'You put them on, and for the first time since the stairs, the noise drops to something you can stand. She built this for you, and she’s lying about it, badly.',
      'flight: Don’t cry on it! It’s not waterproof yet.',
      { do: { m: { adaptation: 9 }, bond: { flight: 6 } } },
    ],
  },
  {
    id: 'luft.flight.door', once: true, pool: 'social:flight', priority: 3, when: { bond: 'flight', gte: 45 },
    title: 'THE DOOR',
    beats: [
      'Flight is soldering. She doesn’t look up when you come in.',
      'flight: You keep coming back. Why are you here?',
      'flight: Just so you know, you don’t have to keep coming. I’m fine on my own.',
      { choice: [
        { text: 'Sit down on the floor and hand her the next wire.', do: { bond: { flight: 8 }, m: { stress: -6 } },
          then: ['Neither of you says anything for an hour, and you both know it means you’re staying. She keeps smiling, then stopping, and cursing under her breath for doing so.'] },
        { text: '“You’re not fine. You’re rude, and you know it.”', check: { stat: 'charisma', dc: 300 },
          pass: ['flight: ...Yes. Fine. I know it.', 'flight: Stay. Flora’s bringing flowers up again. You will accept my sister’s gifts graciously.', { do: { bond: { flight: 10, flora: 2 }, stats: { charisma: 6 } } }],
          fail: ['flight: Get out, then.', 'She doesn’t mean it. You both know she doesn’t mean it, and you go anyway.', { do: { bond: { flight: -4 } } }] },
      ] },
    ],
  },

  {
    id: 'luft.flight.shakur', once: true, pool: 'social:flight', priority: 2, when: { bond: 'flight', gte: 15 },
    title: 'TWO THOUSAND', sub: 'A framed newspaper',
    beats: [
      'A framed front page hangs over Flight’s workbench: AIR SHAKUR TAKES THE TRIPLE CROWN, 2000. Somebody has given Shakur a very careful mustache.',
      '~ The Triple Crown is winning the Satsuki Shō, the Tokyo Yūshun and the Kikuka Shō, all in one year.',
      'flight: She retired straight after and makes R&B records now. And they’re not even bad! I checked!',
      'flight: She only got that Yūshun because I was born two years too late. I swear.',
      'player: You can’t know that.',
      'flight: I ran the numbers. Twice. Seven centimeters, I would’ve won by!',
      { choice: [
        { text: '“Then go win the ones she didn’t, jackass.”', do: { bond: { flight: 8 }, stats: { willpower: 4 } },
          then: ['flight: Obviously! I just needed somebody to say it who wasn’t my sister.'] },
        { text: '“The mustache is petty.”', do: { bond: { flight: 4 }, rivalry: { flight: 4 }, stats: { charisma: 3 } },
          then: ['flight: Extremely. Look how well it’s drawn, though.'] },
      ] },
    ],
  },

  // Agnes Flora: the kindest person at Tracen. Gardener, florist, perfumer.
  {
    id: 'luft.flora.garden', once: true, pool: 'social:flora', priority: 1,
    title: 'THE LONG BED', sub: 'Behind Dormitory B',
    beats: [
      'Flora has you weeding the long bed under the Dormitory B wall. She hums the whole time, low enough that it doesn’t hurt.',
      'flora: It’s very hard to panic with your hands in the dirt, sweetheart. I’ve tried! It doesn’t work.',
      'player: Is this a weed?',
      'flora: That’s a cosmos! Put it back..! Gently, gently, it’s a baby.',
      'By evening you can tell a weed from a cosmos seedling, and your shoulders have come down from around your ears.',
      'flora: Sleep tonight. I’ll check with Khan, so don’t you dare lie to me.',
      { do: { bond: { flora: 6 }, m: { stress: -10 }, stats: { stamina: 4 } } },
    ],
  },
  {
    id: 'luft.flora.khan', once: true, pool: 'social:flora', priority: 2, when: { met: 'khan' },
    title: 'ABOUT KHAN',
    beats: [
      'flora: Can I tell you about Khan? She’s my cousin, so I’m allowed. I know she drives you up the wall.',
      'flora: Her grandmother took her to Mongolia at six. She came back at fourteen, very loud and very sure about everything, and none of us knew what to do with her.',
      'flora: Oh! A bee. Hello, love. Out you go. Sorry. Anyway.',
      'flora: She picks one girl and pours everything into her. When the girl starts winning, Khan leaves. Every time. Hell, I’ve watched it four times.',
      'player: I’d like that.',
      'flora: No, you wouldn’t, sweetheart. I hope she doesn’t leave you. I really do.',
      { do: { bond: { flora: 5, khan: 3 }, stats: { intelligence: 4 } } },
    ],
  },
  {
    id: 'luft.flora.perfume', once: true, pool: 'social:flora', priority: 3, when: { bond: 'flora', gte: 25 },
    title: 'QUIET MORNING', sub: 'Flora’s room',
    beats: [
      'Flora’s room is full of little brown bottles with handwritten labels. One of them has your name on it.',
      'flora: Vetiver, cold iron, and a bit of orange peel! I’m calling it Quiet Morning.',
      'flora: Put some on your wrist before a race, sweetheart. When the gate gets loud, smell your wrist.',
      'player: Huh. Thanks, Flora. Really.',
      { if: { flag: 'stairsClue', eq: 'lilies' }, then: [
        'You tell her about the stairs before you can stop yourself. About the hand on your back, and the lilies.',
        'flora: Lilies? On a staircase in Bavaria, in winter? Sweetheart, that was a perfume.',
        'player: Wait, what?',
        'flora: Lilies are mute, you know. You can’t press any oil out of them, so every lily perfume is somebody’s own recipe.',
        'flora: If you ever smell it again, bring me something it’s touched. A glove, a scarf, anything. I could tell you whose recipe it is, and then you’d know where it was bought, and maybe who bought it.',
        'You didn’t think anyone here would take that night seriously. Flora does.',
        { do: { flags: { lilyPerfume: true } } },
      ] },
      { do: { bond: { flora: 6 }, m: { adaptation: 5 }, stats: { willpower: 4 } } },
    ],
  },
  {
    id: 'luft.flora.bottle', once: true, pool: 'social:flora', priority: 4, when: { meter: 'alcohol', gte: 30 },
    title: 'THE BOTTLE IN THE BIN',
    beats: [
      'Flora finds the bottle in the greenhouse bin, under the compost. She holds it up for a long time without saying anything.',
      'player: It’s not mine.',
      'flora: Sweetheart. My uncle used to hide them better than that.',
      'flora: I’m not going to lecture you. My mom tried that with him for ten years, and it never worked once. But I’m out here at three every morning. Come and sit. There’ll be chamomile. You don’t have to talk. Just come.',
      { do: { bond: { flora: 8 }, m: { alcohol: -8, stress: -4 } } },
    ],
  },

  // Moka Linder: König's trainer. Seeing him costs him risk each time during the Program.
  {
    id: 'luft.linder.walk', once: true, pool: 'social:linder', priority: 2,
    title: 'WHEN YOU LEARNED TO WALK', sub: 'The back straight · after dark',
    beats: [
      'linder: König walked first, a whole year before you. And when you finally did, she was furious.',
      'player: She was mad? About walking?',
      'linder: Very. She had been the only one walking for a year. She sat down in the middle of the yard and refused to move until you sat down too.',
      'linder: Spießkönig laughed until she had to hold on to the fence. That is the only time I ever saw her laugh like that.',
      'He tells it with no expression at all, except the part about the fence, where his voice goes up half a note.',
      'player: I don’t remember any of that.',
      'linder: You were the Duchess before anyone gave you the title. I thought you should hear that from someone who was there. I have wanted– I’ve wanted to say it for years.',
      { do: { stats: { willpower: 10 }, m: { fracture: -8, honor: 2 } } },
      LINDER_RISK,
    ],
  },
  {
    id: 'luft.linder.notebook', once: true, pool: 'social:linder', priority: 3, when: { bond: 'linder', gte: 40 },
    title: 'THE LINDER NOTEBOOK',
    beats: [
      'Linder gives you a notebook with a cracked leather cover, full of training plans in four generations of handwriting.',
      'linder: The Linder house has trained Königsstätten squires since before the Institute had a roof. This is what we know.',
      'linder: I wrote a plan for you in the back, the night they sent you away. I did not think anyone would ever use it.',
      'player: Why are you giving it to me?',
      'linder: Logically, my debt should be paid in something useful.',
      { do: { stats: { willpower: 12, intelligence: 8 }, roofs: { willpower: 20, intelligence: 10 }, m: { honor: 4 } } },
      LINDER_RISK,
    ],
  },
  {
    id: 'luft.linder.session', pool: 'social:linder', priority: 0, once: false,
    title: 'LINDER', sub: 'After dark',
    beats: [
      { random: [
        ['Linder times three gate starts and writes down three numbers. “Better,” he says, and from Linder that’s a lot.'],
        ['Linder fixes your arm carriage with two fingers, the way the knights did at the Institute. He checks over his shoulder twice while he does it.'],
        ['linder: You keep apologizing when you overtake someone. In your head. I can see you doing it. Stop. You are allowed to pass people.'],
        ['linder: You think the house took your name. So what? The Duchess I know would have taken it back in a heartbeat.'],
      ] },
      { do: { stats: { willpower: 8 }, m: { fracture: -5, stress: -4 } } },
      LINDER_RISK,
    ],
  },
  {
    id: 'luft.linder.seen', trigger: 'turn', when: { flag: 'linderRisk', gte: 3, notFlag: 'linderCovered' }, priority: 55,
    title: 'SEEN', sub: 'The back straight',
    beats: [
      'A Königsstätten squire on the exchange walks past the back straight while Linder is timing you. She sees you both, and walks a little faster.',
      'linder: That was Hannah Schulz’s sister. She writes home every Sunday.',
      'linder: I will be recalled if this continues. I accept that. I am telling you so that you can choose.',
      { prompt: 'What do you do?', choice: [
        { text: 'Keep meeting him. He knows the risk.', do: { stats: { willpower: 4 } },
          then: ['linder: Understood. Thursday, then. Same time.'] },
        { text: 'Tell him to stop. You won’t cost him his post.', do: { flags: { linderStopped: true }, m: { honor: 4 }, bond: { linder: 6 } },
          then: ['linder: That is the correct decision.', 'He hands you a page of notes and doesn’t come to the back straight again. He was right, and you miss him anyway.'] },
        { text: 'Find the girl and pay her to leave it out of her letters.', req: { money: { gte: 60000 } }, do: { m: { money: -60000, honor: -3 }, flags: { linderCovered: true, linderHush: true } },
          then: ['She takes the envelope without looking inside. She has done this before.', 'Sunday comes. Whatever she writes home, it isn’t about Thursdays.'] },
        { text: 'Ask König to cover for him.', req: { any: [{ bond: 'konig', gte: 55 }, { flag: 'konigTruce' }] }, do: { flags: { linderCovered: true }, bond: { konig: 4 } },
          then: ['You tell your sister. She listens without moving.', 'konig: I see.', 'konig: I will have him safely kept.', 'That’s all she says. Nobody from the house mentions it again.'] },
      ] },
    ],
  },
  {
    id: 'luft.linder.recalled', trigger: 'turn', when: { flag: 'linderRisk', gte: 6, notFlag: 'linderCovered', phase: 'program' }, priority: 56,
    title: 'RECALLED', sub: 'A letter on house paper',
    beats: [
      'Linder is recalled to Bavaria. The letter says “for reassignment.” Everyone from the house knows what that means: he’s done.',
      'He leaves a note in your shoe locker, in his small, flat handwriting.',
      '~ “No regrets. The debt is paid, and I would pay it again. I am proud of you. M. L.”',
      { do: { flags: { linderRecalled: true }, m: { fracture: 10, honor: 3 }, stats: { willpower: 10 }, rivalry: { konig: 4 } } },
    ],
  },

  // ═════════════════════════ PATH ACTION POOLS ═════════════════════════
  {
    id: 'luft.therapy.first', once: true, pool: 'therapy', priority: 5,
    title: 'PINK NOISE', sub: 'Tracen sports-medicine wing',
    beats: [
      'Dr. Ono is Tracen’s audiologist, a hearing doctor.',
      'audiologist: Hyperacusis is your brain turning the gain up after an injury and then forgetting to turn it back down.',
      'audiologist: So we remind it. Very slowly. Pink noise, a little louder every week. For a long time it will feel like nothing is happening.',
      'player: What’s pink noise?',
      'audiologist: A steady hiss, like rain on a roof. You’ll get very sick of it.',
      'player: Oh. Okay.',
      'audiologist: And then it will still feel like nothing is happening, but you’ll be able to go to the cafeteria. Does this sound okay to you?',
      { do: { meet: ['audiologist'], m: { adaptation: 3 } } },
    ],
  },
  // Akademi petitions. The letter itself earns nothing; replies do, and they have cooldowns.
  {
    id: 'luft.letter.registry', pool: 'letter', priority: 5, when: { flag: 'unreportedG1', gte: 1 }, once: false,
    title: 'THE REGISTRY', sub: 'A reply from Bavaria',
    beats: [
      'An answer, on Akademi letterhead this time.',
      '~ “Your G1 result has been entered in the registry under Released Squires. This section has had no entries since 1974.”',
      'You read it until the fold goes soft. It’s the first time since they sent you away that the house has written your name down.',
      { do: { flags: { unreportedG1: 0 }, m: { honor: 6, standing: 3 } } },
    ],
  },
  {
    id: 'luft.letter.zwischenzug', pool: 'letter', priority: 4, when: { meter: 'honor', gte: 55 }, once: true,
    title: 'THE HEADMISTRESS', sub: 'A reply from Bavaria',
    beats: [
      'This reply is handwritten. It’s from Zwischenzug König, your stepmother’s mother, headmistress of the Institute.',
      '~ “The Institute remembers its squires, even the inconvenient ones. Keep winning. When the house runs out of excuses, I will see that it notices you. Z. K.”',
      { do: { flags: { akademiNoticed: true }, m: { honor: 5, standing: 5 }, stats: { willpower: 6 } } },
    ],
  },
  {
    id: 'luft.letter.linder', pool: 'letter', priority: 3, when: { all: [{ met: 'linder' }, { notFlag: 'linderStopped' }] }, once: true,
    title: 'MARGIN NOTES', sub: 'A reply from Bavaria',
    beats: [
      'Your petition comes back unread. Someone has written in the margins, in small, flat handwriting.',
      '~ “Left stride still short. Too fast from 400 to 600. Grammar acceptable. M. L.”',
      { do: { stats: { willpower: 6, intelligence: 4 }, bond: { linder: 4 }, m: { honor: 2 } } },
    ],
  },
  {
    id: 'luft.letter.form', pool: 'letter', priority: 2, when: { meter: 'honor', gte: 30 }, once: false, cooldown: 4,
    title: 'FORM 7-B', sub: 'A reply from Bavaria',
    beats: [
      'Form 7-B from the registrar, with your name typed into the blank.',
      { random: [['~ “Your results have been noted.”'], ['~ “Your petition has been received and filed.”'], ['~ “The registrar acknowledges your recent results.”']] },
      'It’s nothing. Somebody still typed your name, so you keep it.',
      { do: { m: { honor: 3, standing: 2 } } },
    ],
  },
  {
    id: 'luft.letter.silence', pool: 'letter', priority: 1, once: false, cooldown: 3,
    title: 'NO REPLY',
    beats: [
      'No reply. The carbon copy goes in the shoebox under the bed with the others.',
      { do: { m: { honor: 1 } } },
    ],
  },

  // ═════════════════════════ INHERITANCE FLAVOUR ═════════════════════════
  {
    id: 'luft.inherit.1', trigger: 'inheritance', when: { programYear: 1 },
    title: 'THE OATH', sub: 'Spießkönig',
    beats: ['~ “The codex can release you from the house. It can’t release you from my oath.”', 'Some mornings you can still feel her hand on the back of your neck, straightening you up, and hear her say “better.”'],
  },
  {
    id: 'luft.inherit.2', trigger: 'inheritance', when: { programYear: 2 },
    title: 'THE OATH', sub: 'Spießkönig',
    beats: ['~ “Better. Not good enough yet. Again.”', 'So you do it again, even here, nine thousand kilometers from the Akademi.'],
  },
  {
    id: 'luft.inherit.3', trigger: 'inheritance', when: { programYear: 3 },
    title: 'THE OATH', sub: 'Her oath, now someone else’s',
    beats: [
      { if: { flag: 'oathRenewed' }, then: ['Your sister keeps your stepmother’s oath the way she keeps everything, exactly, and without ever saying one word about it.'] },
      { if: { flag: 'oathRevoked' }, then: ['Your sister revoked the oath. You keep it anyway, and you still run the way Spießkönig taught you.'] },
      { if: { not: { any: [{ flag: 'oathRenewed' }, { flag: 'oathRevoked' }] } }, then: ['Nobody has claimed the oath yet, and you don’t know if you’re still bound by it.'] },
    ],
  },
];
