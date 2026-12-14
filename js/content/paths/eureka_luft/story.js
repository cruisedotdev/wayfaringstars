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
      'Room 214 has two beds, two desks, one window, and a radiator that knocks like someone wants to come in.',
      'Half the room is already taken. Three small statues of horse-eared women stand on a shelf over the far bed, with incense, a bowl of milk, and a hand drum hung on a nail.',
      'Your roommate is standing on her bed so she can reach the shelf.',
      'khan: There you are. Eejee said you’d be late. What a predictable little creature!',
      '!! Khan’s yell hits your ears.',
      'khan: Agnes Khan. The virulent, pure servant of the three goddesses. The staff told me you’re sensitive to sound. Good. That makes this faster.',
      'player: Makes what faster?',
      'khan: Nothing, cutie!',
      { prompt: 'What do you say to her?', choice: [
        { text: '“Shut up, or I’ll put you through the fucking window.”', do: { rivalry: { khan: 10 }, stats: { strength: 4 } },
          then: ['khan: Two minutes! Oh, what a ferocious little temper.'] },
        { text: '“Eureka Lüft. Nice to meet you.”', do: { bond: { khan: 6 }, rivalry: { khan: 4 }, stats: { charisma: 4 } },
          then: ['khan: So polite! So courteous. You deserve the raw potential I see brimming in your veins.', 'khan: You smell like you’ve been sleeping in some shit, though. Wash up, please!'] },
        { text: 'Put your bag down without a word and turn your back on her.', do: { rivalry: { khan: 6 }, stats: { willpower: 4 } },
          then: ['She lets you get as far as unzipping the bag. Then she hits the drum, once, right behind your head.', 'khan: Rude. Eejee says you’re rude. So very rude! Talk to me! Unpack later. Talk to me first.'] },
      ] },
      '--',
      'Two quiet knocks at the door. A woman in a tracksuit, with a stopwatch on a string around her neck.',
      'trainer: Lüft. I’m Hisame, your trainer. For three years you’re my problem and I’m yours.',
      'trainer: Program rules. In year one you break your maiden and win a graded race, or finish top three in a G1. In years two and three you need two G2 or G3 wins, or one G1.',
      'trainer: Miss a year and you’re out. There are no appeals, and the Director can’t save you twice.',
      'player: Cool.',
      'trainer: Yeah, cool. Meet with me weekly.',
      'khan: (from the bed, at full volume) Don’t fret one bit, Hisame-sama! I, the heaven-sent Agnes Khan, shall see her to victory!',
      'trainer: ...Good luck with that.',
      { do: { meet: ['khan', 'trainer'], flags: { arrived: true } } },
    ],
  },
  {
    id: 'luft.y1.ceremony', at: { programYear: 1, turn: 1 }, priority: 100,
    title: 'THE EXCHANGE HALL', sub: 'Star Exchange intake ceremony',
    beats: [
      'They announce the Star Exchange Program in the great hall, with a brass band.',
      { if: { trait: 'hyperacusis' }, then: [
        '!! The brass band strikes up, tuba first.',
        'You stand at the very back with your fingers pressed so hard into your ears that your nails leave marks.',
      ] },
      'The exchange students are called up one at a time. You know some of the names from the racing papers.',
      '~ Man O’ War, Riddle’s Faraway, USA. Three G1s. She waves at the hall like it came to see her, and to be honest, dude, some of it did. You can tell she has some popularity already.',
      '~ Black Caviar, Hunter Victorium, Australia. Unbeaten. When the hall cheers, she flinches harder than you do.',
      '~ Agnes Flight, who glares at the audience as if it owes her money and then trips on the top step.',
      'announcer: And from Königsstätten Bayern, the Heiress, Zugzwang König.',
      'She is the tallest girl in the room. It gets quiet real fast. Her soles cross the boards in three steps.',
      'Her eyes find the back of the hall, and you.',
      '--',
      'Afterwards she’s waiting for you in a corridor. Of course she is.',
      { if: { flag: 'parting', eq: 'cursed' }, then: [
        'konig: You came.',
        'player: You thought I wouldn’t?',
        'konig: You said you’d burn the house down.',
        'player: So?',
      ], else: [
        'konig: You came.',
        'She looks at your face for a long time. Whatever she’s looking for, she doesn’t say if she finds it.',
        'konig: Ibaraki.',
        'player: Ibaraki.',
      ] },
      { prompt: 'Your sister, after a year.', choice: [
        { text: '“I’m going to earn it back. All of it.”', do: { bond: { konig: 8 }, m: { honor: 5 } },
          then: ['konig: Then earn it.', 'Her hand moves an inch toward your arm and stops.'] },
        { text: '“I didn’t come here for you.”', do: { rivalry: { konig: 10 } },
          then: ['konig: No. You came to race me.', 'konig: Good.'] },
        { text: '“Did you ever find out who pushed me?”', do: { bond: { konig: 4 }, add: { stairsAsked: 1 } },
          then: ['She is quiet for a long time.', 'konig: Not yet.'] },
      ] },
      { do: { meet: ['konig', 'manowar', 'caviar', 'flight'] } },
    ],
  },
  {
    id: 'luft.y1.flora', at: { programYear: 1, turn: 3 }, priority: 40,
    title: 'THE GREENHOUSE', sub: '03:00',
    beats: [
      'At three in the morning you go out to the greenhouse behind Dormitory B. Nobody prays in there.',
      'Somebody’s already inside, in an apron over her pyjamas, watering seedlings by torchlight.',
      'flora: Oh! Khan’s roommate. Mind the step, sweetheart. You look like you haven’t slept since Germany.',
      'flora: I’m Flora. Also an Agnes. The quiet one.',
      'flora: These are moonflowers. They only open at night, so somebody has to sit up with them.',
      'She crushes a sprig of lavender and holds it under your nose.',
      'flora: For your pillow. It won’t fix anything, but it gives your head something to do besides listen.',
      'flora: Khan means well. Mostly. When she’s too much, come out here. I’m usually up.',
      { do: { meet: ['flora'], m: { stress: -8 }, bond: { flora: 6 } } },
    ],
  },
  {
    id: 'luft.y1.manowar', at: { programYear: 1, turn: 5 }, priority: 40,
    title: 'VOLUME', sub: 'The cafeteria',
    beats: [
      'manowar: AND THEN IN THE BELMONT I TOLD HER, I SAID...',
      'Man O’ War has taken over the middle table of the cafeteria. Six girls sit around her laughing on cue. She has dyed one strand of her hair green this week, and three of them have done the same.',
      '!! Man O’ War hits the punchline, and her whole table screams.',
      { choice: [
        { text: 'Ask her, politely, to keep it down.', check: { stat: 'charisma', dc: 180 },
          pass: ['manowar: Oh my god, the ear thing. You’re the ear girl! That is SO interesting.', 'She moves her whole court to your table and finishes the Belmont story in a stage whisper. It’s somehow worse, but you can tell she means well.', { do: { bond: { manowar: 10 }, stats: { charisma: 4 } } }],
          fail: ['manowar: Sorry, who the fuck are you? Is she with someone?', 'Six girls laugh at exactly the same moment.', { do: { m: { stress: 10 }, rivalry: { manowar: 4 } } }] },
        { text: 'Put up with it and eat your rice.', do: { m: { stress: 8, adaptation: 3 }, stats: { willpower: 6 } } },
        { text: 'Tell her the Belmont is “a dirt race for people who couldn’t get into a turf one.”', do: { rivalry: { manowar: 15 }, stats: { charisma: 3 } },
          then: ['The cafeteria goes silent. Man O’ War sets her spoon down on the tray.', 'manowar: Oh, it is ON, Bavaria.', 'For the first time all week, she looks like she’s having fun.'] },
      ] },
    ],
  },
  {
    id: 'luft.y1.fourlengths', at: { programYear: 1, turn: 12 }, priority: 50,
    title: 'FOUR LENGTHS', sub: 'Dorm common room · the Takarazuka Kinen replay',
    beats: [
      'Half the dorm is crowded around the common-room television. You watch from the hallway, through the door, where it’s quieter.',
      'It’s the Takarazuka Kinen, your sister’s Japanese debut, and Man O’ War is in the field with three American G1s behind her.',
      'König breaks first and takes them round at a crawl. The field fidgets behind her for most of a mile.',
      'At the far turn she lets it out a notch at a time, and the girls chasing her come apart one by one. The commentators can’t work out why.',
      '~ The Gaze, the Pace and the Boots. You learned all three in the same frozen yard.',
      'König, by four lengths. Man O’ War second, with her mouth open.',
      'khan: (behind you, much too loud) IS THAT WHAT YOU WERE LIKE?',
      'player: That’s what we were both like.',
      'khan: Not for one shimmering second, my gloomy little duchess. Prove it.',
      { do: { stats: { intelligence: 8 }, rivalry: { konig: 3, khan: 3 } } },
    ],
  },
  {
    id: 'luft.y1.vending', trigger: 'turn', when: { programYear: 1, turn: { gte: 7 }, meter: 'alcohol', gte: 20 }, chance: 0.4,
    title: 'THE MACHINE BEHIND DORM B', sub: '01:30',
    beats: [
      'There’s a vending machine behind Dormitory B that sells beer. Nobody knows why, and nobody has ever asked.',
      'It hums at 50 hertz and glows like a shrine.',
      { choice: [
        { text: 'Feed it coins.', do: { m: { alcohol: 10, stress: -10, money: -600 } }, then: ['The can is cold and the world gets a little smaller. You hate how good that feels.'] },
        { text: 'Unplug it.', check: { stat: 'willpower', dc: 220 },
          pass: ['You pull the plug out of the wall and the hum stops. It’s the best silence you’ve heard all week.', { do: { m: { alcohol: -6 }, stats: { willpower: 8 } } }],
          fail: ['You reach for the plug, and your hand goes to the coin slot instead.', { do: { m: { alcohol: 8 } } }] },
        { text: 'Go back upstairs. Khan is asleep, and for once she’s quiet.', req: { bond: 'khan', gte: 25 }, do: { m: { alcohol: -4, stress: -4 }, bond: { khan: 3 } },
          then: ['She talks in her sleep. Even asleep, she’s praying for you.'] },
      ] },
    ],
  },
  {
    id: 'luft.y1.yearend', trigger: 'year_end', when: { programYear: 1 },
    title: 'SNOW ON THE RAIL', sub: 'Late December 2002',
    beats: [
      'It snows on the last day of the year. Snow is the quietest weather there is, and you stand on the outer track in it until your ears stop ringing.',
      { if: { met: 'khan' }, then: [
        'Then Khan climbs the fence behind you and starts singing a New Year hymn to the three goddesses at the top of her lungs.',
        'You shove her into a snowdrift. She lies there laughing and keeps singing, quieter now, until the song is over.',
        { do: { bond: { khan: 4 }, rivalry: { khan: 3 } } },
      ] },
    ],
  },

  // ───────────────────────── race-linked ─────────────────────────
  {
    id: 'luft.debut', trigger: 'race_before', when: { raceKind: 'debut' },
    title: 'THE GATE', sub: 'Make Debut',
    beats: [
      'The starting gate is a steel box with a spring-loaded door. When it opens it sounds like the end of the world.',
      'You’ve known that since the hospital.',
      { if: { met: 'khan' }, then: [
        'Then, over the whole stand, you hear one voice.',
        { if: { any: [{ hangover: { gte: 1 } }, { suspicion: { id: 'khan', gte: 1 } }] },
          then: ['khan: EUREKA! RUN, YOU GORGEOUS HUNGOVER DISASTER! THE GODDESSES ARE WATCHING!'],
          else: ['khan: EUREKA! RUN, YOU GORGEOUS MISERABLE DISASTER! THE GODDESSES ARE WATCHING!'] },
        'You’re so annoyed you barely hear the gate.',
        { do: { m: { adaptation: 3 }, stats: { willpower: 6 }, rivalry: { khan: 6 } } },
      ], else: [
        'trainer: Breathe through it. You can’t make it quieter. You can make it shorter.',
        { do: { stats: { willpower: 4 } } },
      ] },
    ],
  },
  {
    id: 'luft.firstwin', trigger: 'race_after', when: { lastRace: { won: true }, notFlag: 'firstWin' }, priority: 30,
    title: 'FIRST LIGHT',
    beats: [
      'You cross the line first, and for one whole second the noise hasn’t caught up with you yet.',
      'Then the stand arrives all at once, and you stand in it.',
      { if: { met: 'khan' }, then: ['khan: (from the rail) What a crooked, beautiful win! The goddesses saw every step!'] },
      { do: { flags: { firstWin: true }, m: { honor: 3 }, stats: { willpower: 6 } } },
    ],
  },
  {
    id: 'luft.sisters.card', trigger: 'race_before', when: { inField: 'konig' }, priority: 60,
    title: 'THE SAME CARD', sub: 'The paddock',
    beats: [
      'Your name and hers are on the same race card. In the paddock, the crowd can’t decide which of you to watch.',
      'Her boots ring on the walkway. You count the steps without meaning to.',
      { if: { rivalry: 'konig', gte: 50 }, then: [
        'She stops close enough that you have to tip your head back.',
        'konig: No mercy.',
        'player: You never once showed me any.',
        'konig: Then nothing’s changed.',
      ], else: [
        'konig: (very quietly) Far turn. The crowd doesn’t reach it.',
        'player: Are you helping me?',
        'konig: Telling you where you’ll see my back.',
        { do: { bond: { konig: 4 } } },
      ] },
    ],
  },
  {
    id: 'luft.sisters.win', trigger: 'race_after', when: { lastRace: { with: 'konig', beat: 'konig' } }, once: false, priority: 40,
    title: 'CHECK',
    beats: [
      'You finished ahead of her.',
      'She finds you afterwards, still in her silks. For a moment you can’t tell whether she means to embrace you or hit you. The house taught her both.',
      { if: { rivalry: 'konig', gte: 60 }, then: ['konig: Enjoy it.', 'She leaves. Her boots are louder than usual, on purpose.', { do: { rivalry: { konig: 6 } } }],
        else: ['konig: Mother would have...', 'She stops. Her face doesn’t move at all.', 'konig: Well run, Duchess.', { do: { bond: { konig: 6 } } }] },
      { do: (ctx) => ({ add: { beatKonig: 1, ...(ctx.lastRace?.grade === 'G1' ? { beatKonigG1: 1 } : {}) }, m: { honor: 4 } }) },
    ],
  },
  {
    id: 'luft.sisters.loss', trigger: 'race_after', when: { lastRace: { with: 'konig', lostTo: 'konig' } }, once: false, priority: 39, cooldown: 2,
    title: 'MATE',
    beats: [
      'You watched her back for the whole stretch, sapphire and gold getting smaller.',
      { if: { rivalry: 'konig', gte: 50 }, then: ['You hear her boots on the walkway back, every single step.', { do: { m: { fracture: 6 }, rivalry: { konig: 4 } } }],
        else: ['konig: Again?', 'player: Again.', { do: { stats: { willpower: 5 } } }] },
    ],
  },
  {
    id: 'luft.knighted', trigger: 'race_after', when: { lastRace: { won: true, grade: 'G1' }, notFlag: 'knighted' }, priority: 50,
    title: 'SPURS', sub: 'A G1 victory',
    beats: [
      'In Königsstätten, a squire who wins a G1 is a Knight. There’s no other ceremony.',
      'You have one now.',
      { if: { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] }, then: [
        'A package comes from Bavaria. Inside are a pair of silver spurs and one line in your sister’s hand:',
        '~ “Ritterin Eureka. Z.”',
        { do: { flags: { knighted: true, oathRenewed: true }, m: { honor: 15, standing: 15 }, bond: { konig: 8 } } },
      ], else: [
        'Nobody from Bavaria writes, and nobody from Bavaria is going to.',
        'So you buy a pair of cheap brass spurs from a tack shop in Fuchu and fasten them to your own boots.',
        'player: Ritterin Eureka. By her own hand.',
        { do: { flags: { knighted: true, selfKnighted: true }, m: { honor: 10 }, rivalry: { konig: 6 } } },
      ] },
    ],
  },
  {
    id: 'luft.venus.paper', at: { programYear: 1, turn: 19 }, priority: 30,
    title: 'THE QUEEN OF LONGCHAMP', sub: 'The racing paper · October 2002',
    beats: [
      'Front page of the racing paper: Venus Paques, Royal Stables of Versailles, wins the Arc by three lengths.',
      '~ “Nobody in Europe can live with her. The one runner who ever made her work for it is in Japan this year.”',
      'The same page is pinned to your sister’s door, with a small, neat cross drawn over Venus’s face.',
      'konig: (passing, not stopping) Her.',
      { do: { flags: { venusKnown: true }, stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.venus.card', trigger: 'race_before', when: { inField: 'venus' }, priority: 58,
    title: 'VERSAILLES', sub: 'The paddock',
    beats: [
      'Venus Paques waits in the paddock like a cat in a sunny window. She sees you and lights up.',
      'venus: Oh! The sister they sent away!',
      'venus: Sorry. That came out wrong. I’m so happy to meet you.',
      'venus: She talks about you, you know. To an empty stable, when she thinks nobody’s listening.',
      'venus: I was outside, working up the nerve to ask her something. I didn’t mean to hear.',
      { choice: [
        { text: '“Then you know what I can do.”', do: { rivalry: { venus: 8 }, stats: { willpower: 4 } },
          then: ['venus: I know what she thinks you can do. I can’t wait to see it!'] },
        { text: 'Walk past her without a word.', do: { rivalry: { venus: 4 }, stats: { charisma: 3 } },
          then: ['She smiles at your back as if you’d paid her a compliment.'] },
      ] },
    ],
  },
  {
    id: 'luft.venus.beat', trigger: 'race_after', when: { lastRace: { with: 'venus', beat: 'venus' } }, once: false, priority: 41,
    title: 'LONGCHAMP CAN WAIT',
    beats: [
      'You beat Venus Paques.',
      'The French papers spell your name three different ways the next morning.',
      { if: { met: 'konig' }, then: ['A telegram from your sister comes before you’re out of the shower.', '~ “Good.”'] },
      { do: { add: { beatVenus: 1 }, m: { honor: 6, renown: 200 }, bond: { konig: 3 } } },
    ],
  },
  {
    id: 'luft.opera.card', trigger: 'race_before', when: { inField: 'opera' }, priority: 57,
    title: 'THE LATE ERA', sub: 'The paddock',
    beats: [
      'T.M. Opera O is in the field. She races about once a year now, and the old trainers on the rail take their hats off as she goes past.',
      'reporter: Your academy! When does your first runner debut?',
      'She doesn’t slow down.',
      '~ “When they’re ready.”',
      { do: { stats: { willpower: 4, charisma: 2 } } },
    ],
  },
  {
    id: 'luft.manowar.back', trigger: 'race_after', when: { flag: 'mowDropped', lastRace: { won: true, graded: true } }, once: false, priority: 35,
    title: 'NEW AGAIN',
    beats: [
      'Your phone buzzes before you’re out of your silks.',
      '~ “ok that was actually insane. lunch tomorrow?? my table. wear something not grey. MOW”',
      'Apparently you’re interesting again.',
      { do: { flags: { mowDropped: false, mowBored: 0, mowNews: 0 }, bond: { manowar: 6 } } },
    ],
  },

  // ═════════════════════════ PROGRAM YEAR 2 — CLASSIC (2003) ═════════════════════════
  {
    id: 'luft.y2.letter', at: { programYear: 2, turn: 2 }, priority: 40,
    title: 'RETURN ADDRESS', sub: 'Early February 2003',
    beats: [
      'A letter with the house seal, in your stepmother’s hand. Not your sister’s.',
      '~ “I watch all your results. Your left hand is still lazy at the turn. Fix it. I am proud of you. S.”',
      'That’s the whole letter. You read it eleven times.',
      { do: { m: { honor: 3, stress: -6 }, stats: { willpower: 6 }, linger: { stress: 2, turns: 3, label: 'Her letter' } } },
    ],
  },
  {
    id: 'luft.footsteps', trigger: 'turn', when: { careerYear: { gte: 2 }, phase: 'program', notFlag: 'footstepsHeard' }, chance: 0.2,
    title: 'FOOTSTEPS', sub: 'The east stairwell of the main building',
    beats: [
      'Late at night, in a stairwell, you hear footsteps on the steps behind you.',
      { if: { flag: 'stairsClue', eq: 'boots' }, then: ['Steel soles, ringing. One of ours.'] },
      { if: { flag: 'stairsClue', eq: 'lilies' }, then: ['Under the smell of floor polish, there are lilies.'] },
      { if: { flag: 'stairsClue', eq: 'humming' }, then: ['Somebody is humming.'] },
      'You spin round so fast you nearly fall. There’s nobody there.',
      '~ PLACEHOLDER: the stairs mystery continues here. Who was it?',
      { do: { flags: { footstepsHeard: true }, m: { fracture: 12, stress: 12 } } },
    ],
  },
  {
    id: 'luft.linder.intro', trigger: 'turn', when: { meter: 'honor', gte: 35, phase: 'program', notFlag: 'linderMet' }, priority: 45,
    title: 'THE MAN FROM THE AKADEMI', sub: 'The back straight · after dark',
    beats: [
      'Someone is standing at the rail of the back straight in a grey coat, timing your last lap with an old brass stopwatch.',
      'You know him before he turns round. Everyone at the Institute knew Moka Linder.',
      'He was seventeen when you and your sister learned to walk. He used to stand in the yard holding out a finger for each of you. Now he trains König for the Star Exchange, and he isn’t supposed to be anywhere near you.',
      'linder: Duchess.',
      'player: Nobody calls me that anymore.',
      'linder: I do. Your stride is short on the left, the way it was at twelve. And your last 400 was faster than anything König ran this week.',
      'linder: Your honor has been noticed in Bavaria. Not enough for them to say so. Enough that I could come.',
      { prompt: 'Linder is waiting.', choice: [
        { text: '“You stood in that hall and said nothing when they sent me away.”', do: { stats: { willpower: 8 }, m: { honor: 2 } },
          then: ['linder: Yes.', 'He doesn’t apologise or explain. He just agrees with you, and somehow that’s worse.', 'linder: That is why I am here. I owe you a debt. I intend to pay it.'] },
        { text: '“Does König know you’re here?”', do: { stats: { intelligence: 6 }, bond: { konig: 2 } },
          then: ['linder: No. If she knew, she would have to report it, and she wouldn’t want to.', 'linder: She still asks about you, in her way. She asks whether the Japanese turf is soft.'] },
        { text: '“Then teach me something.”', do: { stats: { willpower: 6, intelligence: 4 } },
          then: ['linder: Good. Again from the gate. I will tell you when it is wrong, and I will tell you when it is right. The second will be rarer.'] },
      ] },
      'linder: If anyone from the house sees us together, I lose my post. Keep that in mind when you decide how often you want me.',
      { do: { meet: ['linder'], flags: { linderMet: true }, bond: { linder: 10 } } },
    ],
  },
  {
    id: 'luft.y2.mother', at: { programYear: 2, turn: 13 }, priority: 100,
    title: 'THE LETTER FROM BAVARIA', sub: 'Late July 2003',
    beats: [
      'The Director comes to your room herself. She knocks so softly you nearly miss it.',
      'director: Eureka. Sit down.',
      '--',
      'Spießkönig is dead. She had a heart attack at her desk, in the study she’d had the clock taken out of.',
      'She was fifty-two.',
      '--',
      'Down the hall, through two walls, you listen to your sister not making a sound. It’s the loudest thing you’ve ever heard.',
      'Because she’s abroad on the exchange, the house names her Head of Estate by telegram. There’s no ceremony and no procession. At 03:12 a fax machine in the Tracen admin office prints the words.',
      '--',
      { prompt: 'What do you do?', choice: [
        { text: 'Go to her room and knock.', do: { bond: { konig: 15 }, m: { fracture: 10, stress: 15 } },
          then: [
            'She opens the door in her uniform. She has been sitting on the edge of the bed in it for four hours.',
            'konig: I was going to win here. Go home. Kneel.',
            'konig: I ran out of time.',
            'Her face does nothing while she says it. It never could.',
            'You sit next to her on the bed with your shoulder against hers, and you stay until the birds start.',
            { do: { flags: { konigTruce: true } } },
          ] },
        { text: 'Stay away. She doesn’t want you. She never did.', do: { rivalry: { konig: 10 }, m: { fracture: 15, stress: 20 } },
          then: ['You lie on your bed with your hands over your ears and listen to the silence through two walls until morning.'] },
        { text: 'Find something to drink.', do: { m: { alcohol: 20, fracture: 8, stress: 5 }, add: { binges: 1 } },
          then: ['First the machine behind Dorm B, then a konbini, then a bar in Fuchu whose name you never learn.'] },
      ] },
      { do: { flags: { motherDead: true }, linger: { stress: 3, turns: 6, label: 'Spießkönig' } }, silent: true },
      // The oath now belongs to the new Head of Estate.
      { if: { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] }, then: [
        '--', 'Three days later there’s a note under your door in your sister’s hand.', '~ “Her oath is mine now. I keep it. Z.”',
        { do: { flags: { oathRenewed: true } } },
      ], else: [{ if: { rivalry: 'konig', gte: 60 }, then: [
        '--', 'Three days later a letter arrives on house paper. It’s a formal document, not a note.', '~ “The oath of Spießkönig ends with Spießkönig. Zugzwang König, Head of Estate.”',
        { do: { flags: { oathRevoked: true }, m: { fracture: 10 } } },
      ] }] },
    ],
  },
  {
    id: 'luft.y2.coronation', at: { programYear: 2, turn: 15 }, priority: 60,
    title: 'ZUGZWANG', sub: 'August 2003',
    beats: [
      'Your sister comes back from the funeral wearing her mother’s ring on a chain round her neck, because it doesn’t fit her finger yet.',
      'Corridors empty even faster for her now. Tracen calls her “the Head of Estate,” half as a joke, and she lets it.',
      'konig: Walk.',
      'You walk the outer track at dusk, her boots and yours.',
      'konig: The house asks what I’ll do with you.',
      'player: And?',
      'konig: Tell me what you want.',
      { prompt: 'What do you want?', choice: [
        { text: '“To come home properly. As the Duchess.”', do: { bond: { konig: 10 }, flags: { wantHome: true } },
          then: ['konig: Then win. They can argue with me. They can’t argue with a G1.'] },
        { text: '“Your crown.”', do: { rivalry: { konig: 25 }, bond: { konig: -10 }, flags: { konigWar: true } },
          then: ['She stops walking.', 'konig: Again.', 'player: Your crown, Zugzwang. I want it.', 'konig: Then take it on the track, where they can all see. That’s the only place the house will believe it.'] },
        { text: '“Nothing from you. Nothing from any of you.”', check: { stat: 'willpower', dc: 380 },
          pass: ['konig: That’s the most Königsstätten thing you’ve ever said.', 'For the first time in two years, you hear her laugh. It lasts about a second.', { do: { bond: { konig: 6 }, flags: { wantFree: true }, stats: { willpower: 8 } } }],
          fail: ['Your voice cracks halfway through “any.” She pretends not to notice, which is worse.', { do: { m: { fracture: 8 }, flags: { wantFree: true } } }] },
      ] },
    ],
  },
  {
    id: 'luft.y2.yearend', trigger: 'year_end', when: { programYear: 2 },
    title: 'THE QUIETEST NIGHT', sub: 'Late December 2003',
    beats: [
      { if: { trait: 'silence' }, then: [
        'On New Year’s Eve the temple bell rings 108 times to drive out the year’s sins. You watch it swing.',
        'You count all 108 swings and don’t hear one of them.',
      ], else: [
        'On New Year’s Eve the temple bell rings 108 times to drive out the year’s sins.',
        'You feel every one of them in your bones, and you stay for all 108.',
        { do: { m: { adaptation: 4 }, stats: { willpower: 6 } } },
      ] },
    ],
  },

  // ═════════════════════════ PROGRAM YEAR 3 — SENIOR (2004) ═════════════════════════
  {
    id: 'luft.y3.offer', at: { programYear: 3, turn: 18 }, priority: 60,
    title: 'WHAT COMES AFTER', sub: 'Late September 2004',
    beats: [
      'A letter on house paper, sealed with the new Head of Estate’s ring.',
      { if: { flag: 'konigWar' }, then: [
        '~ “Königsstätten Krönungsrennen. Galopprennbahn Königsstätten. Any year you like. I will be there. Z.”',
        'It’s a challenge, and she’s left you no polite way to decline it.',
        { do: { flags: { konigChallenge: true }, rivalry: { konig: 5 } } },
      ], else: [{ if: { all: [{ bond: 'konig', gte: 50 }, { meter: 'honor', gte: 45 }] }, then: [
        '~ “There is an empty chair at the table. It has your name on it. It always has. Z.”',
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
      { if: { trait: 'silence' }, then: ['You don’t hear it. You see Khan jump to her feet and start shouting, and that’s how you know.'], else: ['There’s applause. You let it hit you and stand there in it.'] },
      'director: Eureka Lüft! You came in through the flowerbed, dearie, and you’re leaving by the front door.',
      { do: { m: { honor: 8 }, stats: { charisma: 6 } } },
    ],
  },
  {
    id: 'luft.expelled', trigger: 'expelled',
    title: 'NO APPEALS', sub: 'The Program is finished with you',
    beats: [
      'trainer: That’s the year. You know the rule.',
      'player: I know the rule.',
      'trainer: For what it’s worth, you’re the most stubborn pain in the ass I’ve ever put a stopwatch on.',
      'Your seat goes to a girl from Seville. You pack your boots, and you don’t go back to Ibaraki.',
      'You rent a room above a noodle shop in Fuchu and train on the riverbank. There’s no trainer, no facilities and no stipend now. You’re a solo racer, so you pay for everything and race for the money.',
      { do: { m: { stress: 15, honor: -5 } } },
    ],
  },

  // ═════════════════════════ POST-STAGE ═════════════════════════
  {
    id: 'luft.post.house', trigger: 'turn', when: { phase: 'post', hail: 'house' }, priority: 80,
    title: 'HOMECOMING', sub: 'Bavaria',
    beats: [
      'The Institute wakes at 04:30 with two bells, and then two hundred pairs of steel-soled boots hit the stone.',
      { if: { trait: 'silence' }, then: ['You feel them through the floor instead. You find you almost prefer it.'], else: ['You were awake at ten past four. You still like hearing the bells before they ring.'] },
      'Your sister is waiting at the top of the stairs. She nods once.',
      'konig: Home.',
      { do: { m: { standing: 30, honor: 5 }, bond: { konig: 5 } } },
    ],
  },
  {
    id: 'luft.post.tracen', trigger: 'turn', when: { phase: 'post', hail: 'tracen' }, priority: 80,
    title: 'TRACEN BLUE', sub: 'Alumna',
    beats: [
      'You sew a Tracen crest onto your jacket over the spot where the Königsstätten one used to be.',
      'director: Aha! Welcome to the family, Ms. Germany. It’s louder than yours. We’re working on it!',
      { do: { m: { standing: 20 }, stats: { charisma: 8 } } },
    ],
  },
  {
    id: 'luft.post.free', trigger: 'turn', when: { phase: 'post', hail: 'free' }, priority: 80,
    title: 'NO ONE’S', sub: 'Your own name',
    beats: [
      'There’s no crest, and the only silks are the ones you pay for: plain white, with one black line at the collar.',
      'Reporters ask whose racer you are, and you tell them.',
      'player: Mine.',
      { do: { roofs: { all: 40 }, m: { honor: 5 }, stats: { charisma: 6 } } },
    ],
  },
  {
    id: 'luft.post.solo', trigger: 'turn', when: { phase: 'post', status: 'solo' }, priority: 80,
    title: 'THE RIVERBANK', sub: 'Solo',
    beats: [
      'You train on the Tama riverbank at dawn, between the joggers and a man who practises the trumpet very badly.',
      { if: { trait: 'hyperacusis' }, then: ['The trumpet is a fucking crime. You run until you can’t hear it.'] },
      'There’s no stopwatch on a string anymore, so you count your own splits.',
      { do: { stats: { willpower: 10, intelligence: 6 } } },
    ],
  },
  {
    id: 'luft.post.crown', trigger: 'turn', when: { phase: 'post', calYear: { gte: 2005 }, month: 9, half: 'early', flag: 'konigChallenge' }, priority: 70,
    title: 'THE CORONATION RACE', sub: 'The challenge stands',
    beats: [
      'September, and the Königsstätten Krönungsrennen. Your sister’s challenge is still waiting for an answer.',
      'It’s on the calendar now: late September, Galopprennbahn Königsstätten, 2400 metres.',
      '~ PLACEHOLDER: the centrepiece of the usurper route. Beat her here.',
      { do: { stats: { willpower: 6 } } },
    ],
  },

  // ═════════════════════════ MECHANICS ═════════════════════════
  {
    id: 'luft.overload', trigger: 'turn', when: { meter: 'fracture', gte: 100, trait: 'hyperacusis' }, priority: 200, once: false, cooldown: 4,
    title: 'OVERLOAD', sub: 'Room 214 · the middle of the night',
    beats: [
      'It all comes at once.',
      { if: { flag: 'khanRejected' }, then: ['Khan on the roof, so gentle about it, not believing a word you said.'] },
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
            'You have never seen anything so peaceful.',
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
      'player: Forty percent of the way to normal is sixty percent of the way to hell.',
      'audiologist: Yes. That’s how distance works.',
      { do: { stats: { willpower: 10 }, roofs: { willpower: 15 } } },
    ],
  },
  {
    id: 'luft.adapt.2', trigger: 'turn', when: { meter: 'adaptation', gte: 70, trait: 'hyperacusis' }, priority: 30,
    title: 'THE VOLUME KNOB', sub: 'Adapted',
    beats: [
      'One morning you realise you slept through the radiator.',
      'It didn’t stop knocking. You stopped listening.',
      'All the noise is still there. Somewhere in the last year you built a room in your head with a door that shuts.',
      { if: { met: 'khan' }, then: ['Khan notices the same day, when her five o’clock drum doesn’t wake you. She’s thrilled. Then she hits it harder, to check.'] },
      { do: { flags: { adapted: true }, roofs: { all: 20 }, m: { fracture: -20, honor: 4 } } },
      { when: { flag: 'qteSeen' }, text: 'There won’t be any more quicktime events. You’ve found a way to live with your hyperacusis.', style: 'sys' },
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
        { if: { met: 'khan' }, then: ['Khan is asleep in the chair by the bed with her shoes still on. The nurse says she’s been there two days and has been told off three times for praying too loudly.'] },
        { if: { met: 'flora' }, then: ['White sweet peas in a jar on the bedside table. Flora’s note says: “They don’t make any noise. Come and see me.”'] },
        { do: { add: { rockBottom: 1 }, m: { alcohol: -40, honor: -15, standing: -10, stress: 10 }, injury: { name: 'Alcohol poisoning', turns: 3 }, bond: { khan: 5 } } },
        '~ That was the first time. There shouldn’t be a second.',
      ] },
    ],
  },
  {
    id: 'luft.crave', pool: 'craving:alcohol', priority: 5, cooldown: 2,
    title: 'THE CABINET UNDER THE SINK',
    beats: [
      'You can taste the sake from your grandmother’s kitchen, rice and rust.',
      'Your hands have known where the nearest bottle is all day.',
      { choice: [
        { text: 'Go and get it.', do: { m: { alcohol: 9, stress: -12, energy: -8, money: -2500, honor: -2 } }, then: ['The world steps back from you. You hate how grateful you are.'] },
        { text: 'Wake Khan.', req: { bond: 'khan', gte: 40 }, do: { m: { alcohol: -6, stress: -6 }, bond: { khan: 4 }, rivalry: { khan: 2 }, flags: { khanKnowsDrink: true } },
          then: ['khan: (instantly, at full volume) A TEMPTATION! Eejee, wake up!', 'She sits on the end of your bed and prays over you until three in the morning. By then you’re too annoyed to want anything except for her to stop.', 'player: I hate you.', 'khan: I know. Go to sleep.'] },
        { text: 'Go out to the greenhouse. Flora’s usually up.', req: { all: [{ bond: 'flora', gte: 25 }, { calYear: { lte: 2003 } }] }, do: { m: { alcohol: -5, stress: -8 }, bond: { flora: 4 } },
          then: ['Flora doesn’t ask. She puts a trowel in your hand and has you repot seedlings until your hands stop shaking.'] },
        { text: 'Breathe it down.', req: { stat: 'willpower', gte: 500 }, lockText: 'You’d have to be a lot steadier than this.', do: { m: { alcohol: -6, stress: -4 }, stats: { willpower: 3 } },
          then: ['In for four, hold for four, out for eight. Dr. Ono taught it to you for the gate.', 'The cabinet is still there when you open your eyes. You leave it shut.'] },
        { text: 'Ride it out.', check: { stat: 'willpower', dc: 320 },
          pass: ['It passes the way a train passes: slowly, then all at once.', { do: { m: { alcohol: -5 }, stats: { willpower: 7 } } }],
          fail: ['You make it to 3 a.m. Then you don’t.', { do: { m: { alcohol: 10, honor: -2 } } }] },
      ] },
    ],
  },
  {
    id: 'luft.khan.confession', trigger: 'turn', when: { all: [{ bond: 'khan', gte: 70 }, { rivalry: 'khan', gte: 40 }, { careerYear: { gte: 3 } }, { notFlag: 'khanConfessed' }, { rstage: 'khan', lt: 3 }, { any: [{ not: { phase: 'post' } }, { hail: 'tracen' }] }] }, priority: 60,
    title: 'THE BOX', sub: 'Room 214',
    beats: [
      'You come back from training and half the room is empty. The shelf of goddesses is wrapped in newspaper. The drum is in a box.',
      'khan: I asked for a transfer. Dormitory D.',
      'player: Why?',
      'khan: The goddesses are done with me here. You’ll win now, hate me or not.',
      'khan: I did it beautifully. Didn’t I?',
      'She says it at a normal volume. You’ve never heard her speak at a normal volume before.',
      'khan: The others hated me right to the end. You were supposed to as well, you impossible girl.',
      { prompt: 'She has the box in her arms.', choice: [
        { text: 'Take the box out of her hands and kiss her.', do: { romance: { khan: true }, flags: { khanConfessed: true }, bond: { khan: 10 }, m: { fracture: -15, stress: -15 }, mood: 2 },
          then: ['She goes completely still, which is a first.', 'khan: ...The goddesses left this part out.', 'player: Good.', 'The goddesses go back up on the shelf that night. She’s louder than ever the next morning.'] },
        { text: '“Then go.”', do: { flags: { khanConfessed: true, khanDeclined: true }, bond: { khan: -5 }, rivalry: { khan: 5 }, m: { honor: 5 } },
          then: ['khan: Good. That’s right. That’s what you’re supposed to say.', 'She leaves the drum behind. You can’t tell whether it was an accident.'] },
      ] },
    ],
  },

  // ═════════════════════════ SOCIAL POOLS ═════════════════════════
  // Khan: every visit pushes rivalry up as well as bond. Romance needs both.
  {
    id: 'luft.khan.dawn', once: true, pool: 'social:khan', priority: 3,
    title: 'FIVE O’CLOCK', sub: 'Room 214',
    beats: [
      'At five in the morning, Khan kneels in front of the shelf and beats the hand drum for the morning prayer, as she does every morning.',
      '!! The first beat of the drum drags you out of sleep.',
      'khan: Up, my sour little sunrise! The goddesses are awake, so you are too.',
      { choice: [
        { text: 'Take the drum off her and throw it out of the window.', do: { rivalry: { khan: 8 }, stats: { strength: 6 } },
          then: ['khan: That drum crossed the Gobi on a camel!', 'She goes down to the flowerbed to fetch it, still in her pyjamas, singing the rest of the prayer from there.'] },
        { text: 'Lie there and take it.', do: { rivalry: { khan: 4 }, m: { adaptation: 5 }, stats: { willpower: 4 } },
          then: ['You lie there with your teeth clenched.', 'Halfway through she glances at your hands and puts the drum down. She hums the rest of the prayer, low enough that it doesn’t hurt.', 'You’ll never admit it helped.'] },
        { text: 'Get up and go running, just to get away from her.', do: { rivalry: { khan: 5 }, stats: { stamina: 8 } },
          then: ['You run eight kilometres before breakfast. She’s waiting with a towel.', 'khan: Eight spiteful kilometres! I’m so proud I could scream.', 'She does, a little.'] },
      ] },
    ],
  },
  {
    id: 'luft.khan.eejee', once: true, pool: 'social:khan', priority: 2,
    title: 'EEJEE', sub: 'Three in the morning',
    beats: [
      'You wake at three. The room is quiet, and Khan is never quiet.',
      'She’s kneeling at the shelf with her eyes open, rocking a little. The incense burned out hours ago.',
      'khan: (whispering, not to you) Yes. I hear you. Yes, she’s frightened.',
      'player: Khan?',
      'khan: Eejee’s here.',
      'You look round the room, and she laughs under her breath.',
      'khan: Not like that. They carry the goddesses’ word, and they come in like weather. I feel the pressure change and say what they say.',
      'khan: They say you’re afraid of winning, because then you’d have nothing left to be angry about.',
      { choice: [
        { text: '“Tell Eejee to go to hell.”', do: { rivalry: { khan: 8 }, stats: { willpower: 6 } },
          then: ['She blinks, and she’s just Khan again, grinning.', 'khan: Oh, they loved that.', 'You don’t get back to sleep. At seven you run the fastest mile of your month out of pure spite.'] },
        { text: '“What does it feel like?”', do: { bond: { khan: 5 }, stats: { intelligence: 4 } },
          then: ['khan: Like wind on the steppe. If the wind loved you.', 'khan: Nobody’s ever asked me that.', 'She’s quiet until five. Then the drum.'] },
      ] },
    ],
  },
  {
    id: 'luft.khan.track', once: true, pool: 'social:khan', priority: 2, when: { rivalry: 'khan', gte: 15 },
    title: 'SCRIPTURE AT 400 METRES', sub: 'The training track',
    beats: [
      'Khan runs alongside you for a lap reading scripture through a rolled-up magazine.',
      'khan: AND THE SECOND GODDESS SAID: THE SLOW SHALL BE LEFT FOR THE CROWS!',
      'You put three lengths into her in a hundred metres. She’s still shouting when you pass the post, and you’ve just run your best split of the month.',
      'khan: (gasping, delighted) See? Hate is FAST.',
      { do: { rivalry: { khan: 6 }, stats: { speed: 8 } } },
    ],
  },
  {
    id: 'luft.khan.why', once: true, pool: 'social:khan', priority: 4, when: { any: [{ bond: 'khan', gte: 35 }, { rivalry: 'khan', gte: 35 }] },
    title: 'THE JOB', sub: 'The dorm roof',
    beats: [
      'You find Khan on the roof, praying at the city, louder than the traffic.',
      'player: Why do you do it? You barely race. You don’t care whether you win.',
      'khan: The goddesses don’t need me to win. They need the girls next to me to.',
      'khan: Most runners never find out how fast they are. Something has to drag it out of them. I make them hate me, and they run away from me as fast as they can. They find out.',
      'khan: There were four before you. Three of them won G1s. None of them speak to me anymore.',
      'player: Doesn’t that bother you?',
      'khan: The goddesses say it shouldn’t.',
      'That isn’t the same as saying it doesn’t, and she knows you noticed.',
      'khan: For the record, you prickly thing, I want you furious. I never want you hurt.',
      { do: { bond: { khan: 6 }, rivalry: { khan: 3 }, stats: { intelligence: 6 } } },
    ],
  },
  {
    id: 'luft.khan.steppe', once: true, pool: 'social:khan', priority: 3, when: { bond: 'khan', gte: 40 },
    title: 'THE STEPPE', sub: 'A photograph',
    beats: [
      'Khan shows you a creased photograph of a white tent on a plain so wide and empty that it hurts to look at.',
      'khan: My grandmother’s ger, outside Mörön. There’s nothing for forty kilometres. The only sound is wind.',
      'khan: You’d like it. You could hear yourself think.',
      'player: Is that why you’re so loud? You grew up somewhere silent?',
      'khan: I grew up somewhere nobody could hear me. So I practised.',
      { do: { bond: { khan: 6 }, m: { fracture: -6, stress: -4 } } },
    ],
  },
  {
    id: 'luft.khan.rooftop', pool: 'social:khan', priority: 1, when: { all: [{ bond: 'khan', gte: 45 }, { notFlag: 'khanConfessed' }, { rstage: 'khan', lt: 3 }] }, once: false, cooldown: 6,
    title: 'ROOFTOP',
    beats: [
      'On the dorm roof at night, Khan names the stars after the goddesses’ lesser cousins, loudly and wrongly, until you correct her. You always do.',
      { choice: [
        { text: 'Tell her how you feel.', then: [{ if: { all: [KHAN_ROMANCE, { rstage: 'khan', gte: 2 }, { careerYear: { gte: 3 } }] }, then: [
          'khan: ...',
          'For once she has nothing to say. It takes her ten seconds to find something.',
          'khan: I wrote a speech for this. It had eleven adjectives in it, and I’ve lost every one.',
          { do: { romance: { khan: true }, flags: { khanConfessed: true }, m: { fracture: -15, stress: -15 }, mood: 2 } },
        ], else: [
          'khan: (gently, for once) Oh, my prickly duchess. You love the noise I make. It drowns out the other noise.',
          'khan: Hate me properly for a while, then ask again.',
          'You’d rather she had laughed.',
          // Too early: not the end of it. She means "ask again".
          { do: { flags: { khanRejected: true }, add: { khanTooEarly: 1 }, bond: { khan: -8 }, rivalry: { khan: 6 }, m: { fracture: 15, stress: 12, worth: -2 } } },
        ] }] },
        { text: 'Just correct the stars.', do: { bond: { khan: 3 }, rivalry: { khan: 2 }, stats: { intelligence: 3 } } },
      ] },
    ],
  },
  {
    id: 'luft.khan.signs', once: true, pool: 'social:khan', priority: 5, when: { trait: 'silence' },
    title: 'HANDS',
    beats: [
      'Khan sits in front of you with a library book on her knees and slowly makes a shape with her hands. Then another.',
      'It takes you a week to work out that she’s learned sign language so she can keep preaching at you.',
      'It takes her another week to learn to sign the prayers faster than you can look away.',
      { do: { flags: { signLanguage: true }, stats: { charisma: 10, intelligence: 6 }, bond: { khan: 6 }, rivalry: { khan: 3 } } },
    ],
  },

  // König: says almost nothing. Bond grows from presence.
  {
    id: 'luft.konig.tea', once: true, pool: 'social:konig', priority: 1,
    title: 'TEA AT THE WRONG TEMPERATURE',
    beats: [
      'Your sister makes tea the way the house does: 94 degrees, four minutes, a little milk.',
      'She hands you the cup and watches you hold it.',
      'konig: Wrong.',
      'player: I’m holding it like a normal person.',
      'konig: Yes.',
      'That is the whole conversation, and it lasts an hour.',
      { do: { bond: { konig: 6 }, stats: { intelligence: 4 } } },
    ],
  },
  {
    id: 'luft.konig.boots', once: true, pool: 'social:konig', priority: 2, when: { rivalry: 'konig', gte: 40 },
    title: 'IRON', sub: 'The Königsstätten locker room',
    beats: [
      'She turns one of her boots over and shows you the sole. Her mother’s initials are etched into the steel at the heel.',
      'konig: I know what these do to you in a race.',
      'player: Are you going to stop wearing them?',
      'konig: Are you going to stop racing?',
      { do: { rivalry: { konig: 6 }, stats: { willpower: 8 } } },
    ],
  },
  {
    id: 'luft.konig.grief', once: true, pool: 'social:konig', priority: 3, when: { all: [{ flag: 'motherDead' }, { bond: 'konig', gte: 40 }] },
    title: 'THE RING', sub: 'After',
    beats: [
      'She lets you hold the ring. It’s heavier than it looks.',
      'konig: Caviar phones her parents every night. They tell her they’re proud of her. Every night.',
      'konig: Excessive.',
      'player: It isn’t.',
      'She takes the ring back and closes her hand round it. She doesn’t argue.',
      { do: { bond: { konig: 8 }, m: { fracture: -8 } } },
    ],
  },

  // Trainer.
  {
    id: 'luft.trainer.plan', once: true, pool: 'social:trainer', priority: 1,
    title: 'A PLAN FOR YOUR EARS',
    beats: [
      'trainer: Your problem isn’t speed. The race is a noise, and you’re allergic to it.',
      'trainer: So either we teach you to stand in the noise or we teach you to get out of it. The far turn’s quiet and so is the back straight. The home stretch is a riot.',
      'trainer: We’ll make you a racer who has it won before the stretch.',
      { do: { stats: { intelligence: 8 }, bond: { trainer: 6 }, m: { adaptation: 3 } } },
    ],
  },

  // Caviar: shy, very friendly, loves her parents, frightened of fame.
  {
    id: 'luft.caviar.parents', once: true, pool: 'social:caviar', priority: 1,
    title: 'THE PHONE CARD', sub: 'The payphone in the lobby',
    beats: [
      'Black Caviar is at the lobby payphone with a stack of international phone cards, talking to her mum and dad in Victoria.',
      'She waves you over and holds the receiver out to you.',
      'caviar: Mum wants to say hello. Sorry. She does this with everyone. Is that okay? You don’t have to.',
      'Her mother asks if you’re eating properly and whether Tracen is warm enough. Her father asks how your ears are. Caviar has told them about your ears.',
      'caviar: (after she hangs up) They worry about everyone. It’s nice, isn’t it? Sorry. I don’t know your family situation. Sorry.',
      { do: { bond: { caviar: 8 }, m: { stress: -8 } } },
    ],
  },
  {
    id: 'luft.caviar.cover', once: true, pool: 'social:caviar', priority: 2, when: { bond: 'caviar', gte: 20 },
    title: 'THE COVER', sub: 'Room 214, unexpectedly',
    beats: [
      'There’s a soft knock, and Caviar comes in and shuts the door behind her very fast.',
      'caviar: Can I hide here? A magazine wants me on the cover. “Australia’s Unbeaten Darling.” The photographers are in the lobby.',
      'caviar: Biwa Hayahide did one cover, and now she’s a model. That’s how it starts!',
      'caviar: I don’t want people to know my face. When they know your face, they want things from you.',
      { choice: [
        { text: 'Go down and get rid of the photographers.', check: { stat: 'charisma', dc: 260 },
          pass: ['You tell the photographers that Black Caviar has gone to Kyoto. They believe you, and they leave.', 'caviar: You lied for me! Nobody’s ever lied for me. Thank you. Sorry. Thank you.', { do: { bond: { caviar: 8 }, stats: { charisma: 6 } } }],
          fail: ['They don’t believe you. They take a picture of you instead. You’re on page nine the next week, captioned “mystery foreigner.”', { do: { bond: { caviar: 4 }, m: { renown: 40 } } }] },
        { text: 'Let her stay and talk until they give up.', do: { bond: { caviar: 6 }, m: { stress: -6 } },
          then: ['She tells you about her parents’ chickens for two hours. By the end, the lobby is empty and you know all eleven of their names.'] },
      ] },
    ],
  },
  {
    id: 'luft.caviar.konig', once: true, pool: 'social:caviar', priority: 3, when: { bond: 'caviar', gte: 35 },
    title: 'ROOMMATES',
    beats: [
      'caviar: Can I tell you something about your sister? She’d hate it.',
      'caviar: She leaves the light on in our room until I’m asleep. Every night. She never says anything about it, but she knows I’m scared of the dark.',
      'caviar: She’s not as scary as everyone thinks. Well, she is. But not only that.',
      { do: { bond: { caviar: 6, konig: 3 }, m: { fracture: -4 } } },
    ],
  },

  // Man O' War: a new event resets her interest. Repeat visits with nothing new bore her, and bored, she drops you.
  {
    id: 'luft.manowar.whisper', once: true, pool: 'social:manowar', priority: 2, when: { bond: 'manowar', gte: 10 },
    title: 'INDOOR VOICE',
    beats: [
      'manowar: (whispering, enormously) HOW’S THIS.',
      'player: Worse, somehow.',
      'manowar: (whispering, slightly less) Okay, how about this.',
      'player: ...Better.',
      'manowar: Whispering is my new thing! I’ve given up the green hair. Nobody does whispering. I’m going to be the best whisperer in Japan.',
      'By Friday, half the cafeteria is whispering. By Monday, she’s bored of it.',
      { do: { bond: { manowar: 8 }, m: { adaptation: 3 }, flags: { mowBored: 0, mowNews: 0 } } },
    ],
  },
  {
    id: 'luft.manowar.court', once: true, pool: 'social:manowar', priority: 3, when: { bond: 'manowar', gte: 25 },
    title: 'THE MIDDLE TABLE',
    beats: [
      'For one week, Man O’ War decides you’re her best friend. You sit at the middle table and everyone laughs at your jokes, even the bad ones.',
      'On Thursday one of her girls wears the same scarf as her. Man O’ War doesn’t speak to that girl again.',
      'manowar: (noticing your face) What? She was boring as shit. Copying is boring. You’re not boring, babe. Not yet.',
      { choice: [
        { text: 'Enjoy it while it lasts.', do: { stats: { charisma: 10 }, m: { renown: 30, stress: -6 } } },
        { text: '“What happens when I get boring?”', do: { bond: { manowar: 4 }, stats: { intelligence: 4 } },
          then: ['manowar: Then don’t.', 'She laughs, but she doesn’t say she’s joking.'] },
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
          ['manowar: You WON! Sit down. Tell me everything. Start with the bit where you passed people.'],
          ['manowar: Everyone’s talking about you. I hate that it wasn’t me. Okay, I love it. Tell me how it felt.'],
          ['Man O’ War drags you to a brand-new crêpe stand to celebrate your win. Halfway through she decides it’s worse than the old one.'],
        ] },
        { do: { flags: { mowNews: 0, mowBored: 0 }, stats: { charisma: 4 } } },
      ], else: [{ if: { flag: 'mowBored', gte: 1 }, then: [
        'Man O’ War checks her watch twice while you’re talking.',
        'manowar: Babe, you told me this already. Has anything happened to you? Like, at all?',
        { choice: [
          { text: 'Suggest something she has never tried.', check: { stat: 'intelligence', dc: 300 },
            pass: ['You take her to a rooftop beer garden that only serves non-alcoholic drinks, with a sumo match on a tiny television. She has never been happier.', 'manowar: Okay. Okay, you’re forgiven.', { do: { flags: { mowBored: 0 }, bond: { manowar: 4 }, stats: { intelligence: 4 } } }],
            fail: ['manowar: Karaoke? I did karaoke in March.', 'manowar: I think we kind of ran our course, you know?', 'She’s already waving at someone across the room.', { do: MOW_DROP }] },
          { text: 'Let her go.', then: ['manowar: Cool. See you around, Bavaria.', 'She doesn’t mean it. Win something, and she might.', { do: MOW_DROP }] },
        ] },
      ], else: [
        { random: [
          ['Man O’ War is learning the shamisen this week. By the end of the afternoon she has given up and wants to try fencing.'],
          ['Man O’ War has decided to learn Japanese properly. She practises on you for an hour and gets the word for “horse” wrong every time, on purpose, to make you laugh.'],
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
      'She shows you a radio-controlled glider with a wingspan wider than the door. She built the engine from a lawnmower.',
      'flight: The Institute in Tsukuba turned me down. Their loss. I’ll have my own aircraft in the air before any of them do.',
      { choice: [
        { text: '“It’s incredible.”', do: { bond: { flight: 8 }, stats: { intelligence: 4 } },
          then: ['flight: I know it is. You don’t have to tell me.', 'She goes pink to the ears. She waits until you’re out of the room to smile.'] },
        { text: '“It looks like it’ll crash.”', do: { bond: { flight: 4 }, rivalry: { flight: 6 }, stats: { charisma: 3 } },
          then: ['flight: GET THE HELL OUT.', 'You’re halfway down the corridor when she opens the door again.', 'flight: Thursday. It flies on Thursday. Come and watch it not crash. If you want. I don’t care.'] },
      ] },
    ],
  },
  {
    id: 'luft.flight.headset', once: true, pool: 'social:flight', priority: 2, when: { all: [{ bond: 'flight', gte: 30 }, { trait: 'hyperacusis' }] },
    title: 'THE HEADSET', sub: 'A prototype',
    beats: [
      'Flight drops something into your lap without looking at you: a pair of pilot’s ear defenders, stripped down and rebuilt.',
      'flight: It’s a prototype. Aviation-grade attenuation. I was testing it, and it’s too small for me. Your head’s smaller, apparently. It’s not a present.',
      'You put it on. The world gets softer at the edges for the first time since the stairs.',
      'flight: Don’t cry on it. It’s not waterproof yet.',
      { do: { m: { adaptation: 9 }, bond: { flight: 6 } } },
    ],
  },
  {
    id: 'luft.flight.door', once: true, pool: 'social:flight', priority: 3, when: { bond: 'flight', gte: 45 },
    title: 'THE DOOR',
    beats: [
      'Flight is soldering. She doesn’t look up when you come in.',
      'flight: You keep coming back. Everyone stops coming back eventually. I say something, and they stop.',
      'flight: I’m saying it so you know. You don’t have to keep coming. I’m fine on my own. I’ve got the plane.',
      { choice: [
        { text: 'Sit down on the floor and hand her the next wire.', do: { bond: { flight: 8 }, m: { stress: -6 } },
          then: ['She doesn’t say anything for an hour. Then she shows you how the wiring harness works, and doesn’t insult you once.'] },
        { text: '“You’re not fine. You’re rude, and you know it.”', check: { stat: 'charisma', dc: 300 },
          pass: ['flight: ...Yes. Fine. I know it.', 'flight: Stay. Flora’s bringing flowers up again. She always brings too many.', { do: { bond: { flight: 10, flora: 2 }, stats: { charisma: 6 } } }],
          fail: ['flight: Get out, then.', 'She doesn’t mean it. You both know she doesn’t mean it, and you go anyway.', { do: { bond: { flight: -4 } } }] },
      ] },
    ],
  },

  {
    id: 'luft.flight.shakur', once: true, pool: 'social:flight', priority: 2, when: { bond: 'flight', gte: 15 },
    title: 'TWO THOUSAND', sub: 'A framed newspaper',
    beats: [
      'A framed front page hangs over Flight’s workbench: AIR SHAKUR TAKES THE TRIPLE CROWN, 2000. Somebody has given Shakur a very careful moustache.',
      'flight: She retired straight after and makes R&B records now. They’re not even bad, which is worse.',
      'flight: She only got that Derby because I was born a year late.',
      'player: You can’t know that.',
      'flight: I ran the numbers. Twice.',
      { choice: [
        { text: '“Then go win the ones she didn’t.”', do: { bond: { flight: 8 }, stats: { willpower: 4 } },
          then: ['flight: Obviously. That’s the plan.', 'A week later the frame is in her bin, moustache and all.'] },
        { text: '“The moustache is petty.”', do: { bond: { flight: 4 }, rivalry: { flight: 4 }, stats: { charisma: 3 } },
          then: ['flight: Extremely. Look how well it’s drawn, though.'] },
      ] },
    ],
  },

  // Agnes Flora: the kindest person at Tracen. Gardener, florist, perfumer.
  {
    id: 'luft.flora.garden', once: true, pool: 'social:flora', priority: 1,
    title: 'THE LONG BED', sub: 'Behind Dormitory B',
    beats: [
      'Flora has you weeding the long bed under the dormitory wall. She hums low enough that it doesn’t hurt.',
      'flora: It’s very hard to panic with your hands in the dirt.',
      'By evening you can tell a weed from a cosmos seedling, and your shoulders have come down from around your ears.',
      'flora: Sleep tonight. I’ll check with Khan.',
      { do: { bond: { flora: 6 }, m: { stress: -10 }, stats: { stamina: 4 } } },
    ],
  },
  {
    id: 'luft.flora.khan', once: true, pool: 'social:flora', priority: 2, when: { met: 'khan' },
    title: 'ABOUT KHAN',
    beats: [
      'flora: Can I tell you about Khan? I know she drives you up the wall.',
      'flora: Her grandmother took her to Mongolia at six. She came back at fourteen, very loud and very sure about everything, and none of us knew what to do with her.',
      'flora: She picks one girl and pours everything into her. When the girl starts winning, Khan leaves. Every time.',
      'flora: I hope she doesn’t leave you.',
      { do: { bond: { flora: 5, khan: 3 }, stats: { intelligence: 4 } } },
    ],
  },
  {
    id: 'luft.flora.perfume', once: true, pool: 'social:flora', priority: 3, when: { bond: 'flora', gte: 25 },
    title: 'QUIET MORNING', sub: 'Flora’s room',
    beats: [
      'Flora’s room is full of little brown bottles with handwritten labels. One of them has your name on it.',
      'flora: Vetiver, cold iron, a bit of orange peel. I’m calling it Quiet Morning.',
      'flora: Put some on your wrist before a race. When the gate gets loud, smell your wrist.',
      { if: { flag: 'stairsClue', eq: 'lilies' }, then: [
        'You tell her about the stairs before you can stop yourself. About the lilies.',
        'flora: Lilies, on a staircase in Bavaria, in winter? That was a perfume, sweetheart.',
        'flora: Lily’s hard to bottle, and hardly anyone bothers. If you ever smell it again, bring me something it’s touched.',
        '~ PLACEHOLDER: hook for the stairs mystery.',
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
      'flora: My uncle used to hide them better than that.',
      'flora: I’m not going to lecture you. I’m out here at three every morning. There’ll be chamomile.',
      { do: { bond: { flora: 8 }, m: { alcohol: -8, stress: -4 } } },
    ],
  },

  // Moka Linder: König's trainer. Seeing him costs him risk each time during the Program.
  {
    id: 'luft.linder.walk', once: true, pool: 'social:linder', priority: 2,
    title: 'WHEN YOU LEARNED TO WALK', sub: 'The back straight · after dark',
    beats: [
      'linder: You walked first, eleven days before König. She was furious.',
      'linder: She was one and a half. She couldn’t talk yet, so she sat in the middle of the yard and refused to move until you sat down too.',
      'linder: Your mother, Spießkönig, laughed until she had to hold onto the fence. It’s the only time I ever saw her laugh like that.',
      'He says all of it without any expression at all, as if he were reading out split times.',
      'linder: You were the Duchess before anyone gave you the title. I thought you should hear that from someone who was there.',
      { do: { stats: { willpower: 10 }, m: { fracture: -8, honor: 2 } } },
      LINDER_RISK,
    ],
  },
  {
    id: 'luft.linder.notebook', once: true, pool: 'social:linder', priority: 3, when: { bond: 'linder', gte: 40 },
    title: 'THE LINDER NOTEBOOK',
    beats: [
      'Linder gives you a notebook with a cracked leather cover. It’s full of training plans in four generations of handwriting.',
      'linder: The Linder house has trained Königsstätten squires since before the Institute had a roof. This is what we know.',
      'linder: I wrote a plan for you in the back, the day they sent you away. I didn’t think anyone would ever use it.',
      'player: Why are you giving it to me?',
      'linder: Because I said nothing. Logically, the debt should be paid in something useful.',
      { do: { stats: { willpower: 12, intelligence: 8 }, roofs: { willpower: 20, intelligence: 10 }, m: { honor: 4 } } },
      LINDER_RISK,
    ],
  },
  {
    id: 'luft.linder.session', pool: 'social:linder', priority: 0, once: false,
    title: 'LINDER', sub: 'After dark',
    beats: [
      { random: [
        ['Linder times three gate starts and writes down three numbers. “Better,” he says. You know from him that’s a lot.'],
        ['Linder corrects your arm carriage with two fingers, the way they did at the Institute. He checks the door twice while he does it.'],
        ['linder: You keep apologising when you overtake someone. In your head. I can see you doing it. Stop. You are allowed to pass people.'],
        ['linder: You think the house took your name. It took a title. Your name is the one you write on the entry form. Write it larger.'],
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
      'linder: I will be recalled if this continues. I accept that. I’m telling you so that you can choose.',
      { prompt: 'What do you do?', choice: [
        { text: 'Keep meeting him. He knows the risk.', do: { stats: { willpower: 4 } },
          then: ['linder: Understood. Thursday, then. Same time.'] },
        { text: 'Tell him to stop. You won’t cost him his post.', do: { flags: { linderStopped: true }, m: { honor: 4 }, bond: { linder: 6 } },
          then: ['linder: That is the correct decision.', 'He hands you a page of notes and doesn’t come to the back straight again. He was right, and you miss him anyway.'] },
        { text: 'Find the girl and pay her to leave it out of her letters.', req: { money: { gte: 60000 } }, do: { m: { money: -60000, honor: -3 }, flags: { linderCovered: true, linderHush: true } },
          then: ['She takes the envelope without looking inside. She has done this before.', 'Sunday comes. Whatever she writes home, it isn’t about Thursdays.'] },
        { text: 'Ask König to cover for him.', req: { any: [{ bond: 'konig', gte: 55 }, { flag: 'konigTruce' }] }, do: { flags: { linderCovered: true }, bond: { konig: 4 } },
          then: ['You tell your sister. She listens without moving.', 'konig: He trains me Mondays. Not Thursdays.', 'konig: Thursdays, he walks.', 'That’s all she says. Nobody from the house mentions it again.'] },
      ] },
    ],
  },
  {
    id: 'luft.linder.recalled', trigger: 'turn', when: { flag: 'linderRisk', gte: 6, notFlag: 'linderCovered', phase: 'program' }, priority: 56,
    title: 'RECALLED', sub: 'A letter on house paper',
    beats: [
      'Linder is recalled to Bavaria. The letter says “for reassignment.” Everybody knows what that means.',
      'He leaves a note in your shoe locker in the same flat handwriting as the notebook.',
      '~ “No regrets. The debt is paid, and I would pay it again. Write your name larger. M. L.”',
      { do: { flags: { linderRecalled: true }, m: { fracture: 10, honor: 3 }, stats: { willpower: 10 }, rivalry: { konig: 4 } } },
    ],
  },

  // ═════════════════════════ PATH ACTION POOLS ═════════════════════════
  {
    id: 'luft.therapy.first', once: true, pool: 'therapy', priority: 5,
    title: 'PINK NOISE', sub: 'Tracen sports-medicine wing',
    beats: [
      'audiologist: Hyperacusis is your brain turning the gain up after an injury and forgetting to turn it back down.',
      'audiologist: We’re going to remind it, very slowly. Pink noise, a little louder every week. For a long time it’ll feel like nothing is happening.',
      'player: And then?',
      'audiologist: And then it will still feel like nothing is happening, but you’ll be able to go to the cafeteria.',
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
      'You read it until the fold goes soft.',
      { do: { flags: { unreportedG1: 0 }, m: { honor: 6, standing: 3 } } },
    ],
  },
  {
    id: 'luft.letter.zwischenzug', pool: 'letter', priority: 4, when: { meter: 'honor', gte: 55 }, once: true,
    title: 'THE HEADMISTRESS', sub: 'A reply from Bavaria',
    beats: [
      'This reply is handwritten. It’s from Zwischenzug König, headmistress of the Institute.',
      '~ “The Institute remembers its squires, even the inconvenient ones. Keep winning. When the house runs out of excuses, I will see that it notices you. Z. K.”',
      { do: { flags: { akademiNoticed: true }, m: { honor: 5, standing: 5 }, stats: { willpower: 6 } } },
    ],
  },
  {
    id: 'luft.letter.linder', pool: 'letter', priority: 3, when: { all: [{ met: 'linder' }, { notFlag: 'linderStopped' }] }, once: true,
    title: 'MARGIN NOTES', sub: 'A reply from Bavaria',
    beats: [
      'Your petition comes back unread. Someone has written in the margins, in small, flat handwriting.',
      '~ “Left stride still short. Third furlong too fast. Grammar acceptable. M. L.”',
      { do: { stats: { willpower: 6, intelligence: 4 }, bond: { linder: 4 }, m: { honor: 2 } } },
    ],
  },
  {
    id: 'luft.letter.form', pool: 'letter', priority: 2, when: { meter: 'honor', gte: 30 }, once: false, cooldown: 4,
    title: 'FORM 7-B', sub: 'A reply from Bavaria',
    beats: [
      'Form 7-B from the registrar, with your name typed into the blank.',
      { random: [['~ “Your results have been noted.”'], ['~ “Your petition has been received and filed.”'], ['~ “The registrar acknowledges your recent results.”']] },
      'Somebody typed your name. You keep it.',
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
    beats: ['~ “The codex can release you from the house. It can’t release you from my oath.”', 'Some mornings you can still feel her hand on the back of your neck, straightening you up, and hear her saying “better” as if it cost her nothing.'],
  },
  {
    id: 'luft.inherit.2', trigger: 'inheritance', when: { programYear: 2 },
    title: 'THE OATH', sub: 'Spießkönig',
    beats: ['~ “Better. Not good enough yet. Again.”', 'You do it again, even here.'],
  },
  {
    id: 'luft.inherit.3', trigger: 'inheritance', when: { programYear: 3 },
    title: 'THE OATH', sub: 'Her oath, now someone else’s',
    beats: [
      { if: { flag: 'oathRenewed' }, then: ['Your sister keeps your mother’s oath the way she keeps everything: exactly, and without saying a word about it.'] },
      { if: { flag: 'oathRevoked' }, then: ['The oath is revoked, and you run with it anyway. Your legs still remember what she taught them.'] },
      { if: { not: { any: [{ flag: 'oathRenewed' }, { flag: 'oathRevoked' }] } }, then: ['Nobody has claimed the oath yet. It’s still somewhere between Bavaria and Fuchu.'] },
    ],
  },
];
