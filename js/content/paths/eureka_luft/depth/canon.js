// Canon cameos: where the Umamusume cast is in 2002–2005, in small scenes that tell you.
// Approved by the author item by item (docs/canon/: proposals*.mjs, round*_marks.json); the ids in
// the comments are the proposal ids. The drafts carry the author's own edits.
//
// Most items sit in pool 'canon': config.canon.chance each turn that one plays (engine/flow.js),
// each once a run, so a run sees some and never all. Scenes that belong to an action sit in that
// action's pool (training, outings, the clinic, a bar, a race), once each. Story-tied ones (Teio's
// welcome, Dream Journey and the debt) have their own triggers.
//
// Flags set here:
//   journeyPlan          took Dream Journey's plan for the debt (with debtPlan: no interest, a fixed
//                        sum each month, engine/economy.js)
//   glasseRace           'won' | 'lost'   BG-2
//   trMinidisc           Transcend's brown-noise MiniDisc
//   festaTell            learned Nakayama Festa's tail; festaLoss (count) losses to her
//   sasamiNoted          the nurse has written a hangover on your card
//   parcaeMet            met Parcae (unlocks Ask Parcae); parcaeCall {raceId, year, place}
//   sgForgiven           Stay Gold got Journey to forgive the debt
// Reads money.js flags loanShark, fixAgreed; seen 'luft.money.fix'.
import { fieldFor, runnerFromNpc, scoreStats } from '../../../../engine/world.js';

const PROGRAM = { phase: 'program' };
const POST = { phase: 'post' };
const LIVE = { phase: ['program', 'post'] };
const HOUSE = { all: [POST, { hail: 'house' }] };
const IN_JAPAN = { not: { hail: 'house' } };
const AT_TRACEN = { any: [PROGRAM, { all: [POST, { hail: 'tracen' }] }] };
const EARS = { trait: 'hyperacusis' };
const LOST = { lastRace: { won: false, recent: 1 } };
const KHAN_NEAR = { all: [{ met: 'khan' }, { here: 'khan' }, { notFlag: 'khanLeft' }] };
const PAPER = 'THE RACING PAPER';
const ord = (n) => `${n}${['th', 'st', 'nd', 'rd'][(n % 100 >= 11 && n % 100 <= 13) ? 0 : Math.min(n % 10, 4) % 4] || 'th'}`;
const canon = (ev) => ({ pool: 'canon', once: true, card: false, ...ev });

// ───────────────────────── the racing paper, TV, gossip (pool 'canon') ─────────────────────────
const POOL = [
  // Tokai Teio
  canon({
    id: 'canon.teio.age', when: PROGRAM, title: 'THE CAFETERIA', sub: 'Overheard',
    beats: [
      'Two girls at the next table are arguing about the student council president.',
      '~ “She’s twenty-two. My sister was in her year.”',
      '~ “No way. She’s staying till the Program works. She told the board she’d chain herself to the gate.”',
      '~ “That’s the same thing!”',
    ],
  }),
  canon({
    id: 'canon.teio.honey', when: { all: [PROGRAM, LOST] }, title: 'THE VENDING MACHINE', sub: 'By the gym',
    beats: [
      'The vending machine by the gym sells a honey lemon drink that’s always sold out. Tokai Teio buys the last two.',
      'teio: Here. You looked like you lost.',
      'player: I did lose.',
      'teio: Yeah, I watched. Drink it. Honey fixes like, forty percent of things.',
      { do: { m: { stress: -5 } } },
    ],
  }),
  canon({
    id: 'canon.teio.arima', priority: 1, when: { all: [{ calYear: 2003 }, { month: 12 }, AT_TRACEN] }, title: 'THE COMMON ROOM', sub: 'Ten years ago this week',
    beats: [
      'The TV in the common room is showing the 1993 Arima Kinen. Ten years ago this week, Tokai Teio came back from a year off with a broken leg and won it.',
      'Teio is on the back row with her arms crossed, telling the first-years what happens next. Then she stops talking for the last 200 meters.',
      '~ “Are you crying, President?”',
      'teio: No!',
    ],
  }),
  canon({
    id: 'canon.teio.steps', when: { all: [POST, { calYear: 2005 }, { month: [3, 4, 5] }] }, title: PAPER, sub: 'Tracen',
    beats: [
      '~ TRACEN STUDENT COUNCIL: TOKAI TEIO STEPS DOWN',
      'She leaves the post to Kitasan Black, a third-year who once got Teio’s autograph on a festival fan and still has it.',
      'Asked what she’ll do now, Teio said: “Sleep!”',
    ],
  }),
  // Jungle Pocket
  canon({
    id: 'canon.jungle.fuji', when: PROGRAM, title: 'THE TRACK RAIL', sub: 'Overheard',
    beats: [
      '~ “Watch. Watch Pocket when Fuji goes by.”',
      'Fuji Kiseki walks past the rail and waves. Jungle Pocket straightens up, waves back with her whole arm, and says “Good afternoon!” like a first-year.',
      '~ “Every time.”',
    ],
  }),
  // Team Zenith
  canon({
    id: 'canon.zenith.back', when: { all: [PROGRAM, { calYear: 2002 }] }, title: 'THE INDOOR TRACK', sub: 'Overheard',
    beats: [
      'Somebody has screwed a new sign onto the old storeroom by the indoor track: TEAM ZENITH.',
      '~ “Zenith? That was Kashimoto’s team. They never even trained together.”',
      '~ “Bitter Glasse was on it. Now she’s the trainer.”',
      '~ “Oh, goddesses. She’s going to make everyone cry.”',
    ],
  }),
  canon({
    id: 'canon.zenith.calls', when: { all: [PROGRAM, { calYear: 2003 }, { seen: 'canon.zenith.back' }] }, title: 'THE CAFETERIA', sub: 'Overheard',
    beats: [
      '~ “Cocon got Zenith a shoe sponsor. She called like, forty companies off the office phone.”',
      '~ “Forty?”',
      '~ “Thirty-nine said no. She called one of them back and yelled at him.”',
      '~ “Yeesh.”',
    ],
  }),
  canon({
    id: 'canon.zenith.eat', when: { all: [PROGRAM, { seen: 'canon.zenith.back' }] }, title: 'THE CAFETERIA', sub: 'Team Zenith’s table',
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
  // Dream Journey
  canon({
    id: 'canon.journey.raid', when: LIVE, title: PAPER, sub: 'City news',
    beats: [
      '~ POLICE SEARCH SHINJUKU TRAVEL AGENCY',
      'Officers spent nine hours at the offices of Journey Travel on Tuesday. No one was charged.',
      'The agency’s director, Dream Journey, a former Arima Kinen winner, thanked the officers for their thoroughness and gave no other comment publicly.',
    ],
  }),
  // The Director, Tazuna
  canon({
    id: 'canon.director.fan', when: PROGRAM, title: 'ASSEMBLY', sub: 'The great hall',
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
    id: 'canon.director.cat', when: PROGRAM, title: 'THE DIRECTOR’S OFFICE', sub: 'A form to sign',
    beats: [
      'You’re sent up to the Director’s office to sign a form.',
      'There’s a white cat asleep on the Director’s hat, up on the coat stand.',
      'player: Is that your cat?',
      'director: Heavens, no! It’s the academy’s cat, dearie. It just likes my hat.',
    ],
  }),
  canon({
    id: 'canon.tazuna.heels', when: PROGRAM, title: 'THE CAFETERIA', sub: 'Overheard',
    beats: [
      '~ “A first-year tried to run off after lights out. Tazuna caught her at the gate.”',
      '~ “In the car?”',
      '~ “On foot. In her work shoes. She wasn’t even breathing hard.”',
      '~ “…Was Tazuna a runner?”',
      '~ “Nobody knows.”',
    ],
  }),
  // T.M. Opera O
  canon({
    id: 'canon.opera.doto', when: { all: [LIVE, { calYear: 2002 }] }, title: PAPER, sub: 'Academies',
    beats: [
      '~ OPERA O ACADEMY NAMES HEAD INSTRUCTOR',
      'Meisho Doto, who finished second to T.M. Opera O five times, will run the academy’s training. She told the paper she was “not worthy” four times in a short interview.',
    ],
  }),
  canon({
    id: 'canon.opera.debut', when: { all: [POST, { calYear: { gte: 2005 } }, { seen: 'news.opera' }] }, title: PAPER, sub: 'Academies',
    beats: [
      '~ OPERA O ACADEMY: FIRST DEBUT AT LAST',
      'The academy’s first runner finished ninth of twelve in a maiden race at Hanshin on Sunday.',
      'T.M. Opera O called it “the overture” and spoke to the press for forty minutes.',
    ],
  }),
  // Vodka and Daiwa Scarlet
  canon({
    id: 'canon.farm.letter', when: { all: [PROGRAM, IN_JAPAN] }, title: 'A LETTER FROM IBARAKI', sub: 'Your grandmother’s handwriting',
    beats: [
      'A letter from Ibaraki, in your grandmother’s small, careful handwriting.',
      '~ “The two runners from the television bought the Saito farm past the shrine. The tall one rides a motorcycle to the shop every morning and bows to everybody. The red-haired one asked your grandfather how deep to plant onions, and then argued with him about it.”',
      '~ “Your grandfather says she was right.”',
    ],
  }),
  canon({
    id: 'canon.farm.onions', when: { all: [LIVE, IN_JAPAN, { seen: 'canon.farm.letter' }] }, title: 'A BOX FROM IBARAKI',
    beats: [
      'A box from Ibaraki, full of onions.',
      '~ “From the girls’ farm. The red one says they are the best onions in the prefecture. She asked us to tell you that.”',
      { do: { m: { stress: -4 } } },
    ],
  }),
  canon({
    id: 'canon.farm.decade', when: { all: [LIVE, { calYear: 2004 }] }, title: PAPER, sub: 'The weekend supplement',
    beats: [
      '~ “THE BEST OF THE DECADE?” WE ASKED THE GREATS',
      'Daiwa Scarlet named herself. Asked again, she named Vodka, then took it back, then named herself.',
      'Vodka named Daiwa Scarlet, and then would not answer anything else.',
    ],
  }),
  // Gentildonna
  canon({
    id: 'canon.gentildonna.epee', when: { all: [LIVE, { calYear: 2003 }, { seen: 'news.gentildonna' }] }, title: PAPER, sub: 'Other sports',
    beats: [
      '~ GENTILDONNA WINS NATIONAL ÉPÉE TITLE',
      'It was her first season. She has already withdrawn from next year’s championship and taken up rock climbing.',
    ],
  }),
  canon({
    id: 'canon.gentildonna.chess', when: { all: [LIVE, { calYear: { gte: 2004 } }] }, title: PAPER, sub: 'Other sports',
    beats: [
      '~ GENTILDONNA LOSES AT CHESS, IS DELIGHTED',
      'She lost in the fourth round of the Tokyo Open to a seventy-one-year-old retired postman. She said it was the best afternoon she’d had in years, and that she’s staying in chess.',
    ],
  }),
  // Venus Paques
  canon({
    id: 'canon.venus.purse', priority: 1, when: { all: [PROGRAM, { calYear: [2002, 2003] }, { month: [10, 11] }] }, title: PAPER, sub: 'Abroad',
    beats: [
      '~ VENUS PAQUES GIVES ARC PURSE TO HOSPITAL',
      'The children’s hospital in Versailles announced the gift. Venus Paques had not mentioned it. Asked about it, she said she forgot, and then asked the reporter how her day was.',
    ],
  }),
  // Symboli Rudolf, Air Groove
  canon({
    id: 'canon.rudolf.budget', when: { all: [PROGRAM, { calYear: 2002 }] }, title: 'THE COMMON ROOM', sub: 'The evening news',
    beats: [
      'The news has Symboli Rudolf at a URA press conference, defending the Star Exchange Program’s budget.',
      '~ “It will pay off in the long run. Two thousand four hundred meters, at least.”',
      'Nobody in the room laughs. Air Groove, next to her, puts her face in her hands.',
    ],
  }),
  canon({
    id: 'canon.groove.worked', when: { all: [POST, { calYear: { gte: 2005 } }] }, title: PAPER, sub: 'URA',
    beats: [
      'In a short statement, the URA’s auditor said the Star Exchange Program had “met its targets.” Asked to say more, Air Groove said: “It worked. I said I would say so. I have.”',
    ],
  }),
  // Sakura Bakushin O
  canon({
    id: 'canon.bakushin.plugs', when: { all: [PROGRAM, EARS] }, title: 'DORMITORY B', sub: 'The corridor',
    beats: [
      'Sakura Bakushin O comes down the dormitory corridor at a full sprint.',
      '!! Bakushin O’s yell hits your ears.',
      'An hour later there’s a knock. She’s at your door with a little paper bag from the infirmary.',
      'bakushin: Earplugs! The vice president looks after every student! I’m very sorry! I’ll be quieter! Bakushin to a greater tomorrow, colleague Lüft!',
      { do: { m: { stress: -3 } } },
    ],
  }),
  // Agnes Tachyon
  canon({
    id: 'canon.tachyon.ears', when: { all: [PROGRAM, EARS, { seen: 'luft.therapy.first' }] }, title: 'THE LAB', sub: 'Agnes Tachyon',
    beats: [
      'Agnes Tachyon wants to test your hearing.',
      'tachyon: Dr. Ono won’t show me your file, so I’ll make my own~! Fifteen minutes. Tops.',
      'player: Why?',
      'tachyon: Because you hear things nobody else can, and it makes you slower. I want to know why… haha. Maybe you’re the limit I’ve been looking for, Loofa~',
      'tachyon: …Ah… ‘Loofa’ rings horribly in comparison to ‘Pokke’. Have you seen her around? I need a test subject.',
      { prompt: 'Let her test you?', choice: [
        { text: 'Sit down and put the headphones on.', do: { m: { adaptation: 4, stress: 5 } },
          then: ['Fifteen minutes of tones, louder, higher, while she writes and hums. It’s more like forty. She doesn’t tell you what she found.'] },
        { text: 'Leave.', then: ['tachyon: Next year, then! I’m very patient. I’m lying.'] },
      ] },
    ],
  }),
  // Air Shakur
  canon({
    id: 'canon.shakur.album', when: { all: [LIVE, { calYear: 2003 }] }, title: PAPER, sub: 'Music',
    beats: [
      'Air Shakur’s first album, TRIPLE, went in at number four on the charts this week. The single that won’t leave the konbini radio is track two.',
      'Track nine is called “TDC”, an homage to one of her childhood friends.',
    ],
  }),
  // Super Creek
  canon({
    id: 'canon.creek', when: LIVE, title: PAPER, sub: 'Where are they now',
    beats: [
      'Super Creek, winner of the Kikuka Shō and two Tennō Shō, teaches the three-year-olds at a nursery school in Kyoto. The parents say the children won’t go home! She has won multiple caregiving awards, and has released a book on parenting, grossing sales nationwide.',
    ],
  }),
  // Winning Ticket
  canon({
    id: 'canon.ticket', priority: 1, when: { all: [PROGRAM, { month: 6 }, IN_JAPAN] }, title: 'JAPAN RACING LIVE', sub: 'Derby day',
    beats: [
      'The common-room TV has the Derby on. The camera cuts to the crowd before the start.',
      'yuki: And there’s Winning Ticket in the crowd! The 1993 Derby winner! She’s crying!',
      'itsuki: She cries every year, Yuki.',
      'yuki: Every year!',
    ],
  }),
  // Narita Brian
  canon({
    id: 'canon.brian', when: { all: [AT_TRACEN, { stressTier: { in: ['frayed', 'strained', 'breaking'] } }] }, title: 'THE OUTER TRACK', sub: 'After midnight',
    beats: [
      'You can’t sleep, so you walk the grounds.',
      'Someone is running on the outer track in the dark. No lights. Just footsteps, very even.',
      'She pulls up at the rail near you. Narita Brian. The old Vice President. The Triple Crown girl from the trophy cabinet. She doesn’t have the Tracen uniform, but by the looks of it, the keys dangling out her pants seem to indicate she still has the privilege of full access, and maybe more.',
      'brian: You too?',
      'player: Yeah.',
      'She nods and goes back out. You stay and count her laps until you lose track.',
      { do: { m: { stress: -4 } } },
    ],
  }),
  // El Condor Pasa and Grass Wonder
  canon({
    id: 'canon.elcondor', when: LIVE, title: PAPER, sub: 'Abroad',
    beats: [
      'El Condor Pasa, second in the 1999 Arc, made her debut as a masked wrestler in Mexico City under the name El Condor Pasa. Grass Wonder has marked herself as a high donator to her traveling expenses, and other financial needs.',
    ],
  }),
  // Haru Urara
  canon({
    id: 'canon.urara.paper', when: { all: [LIVE, { calYear: 2003 }, { month: [6, 7, 8, 9] }] }, title: PAPER, sub: 'Kōchi',
    beats: [
      '~ 80 RACES, 0 WINS, AND SHE’S SMILING',
      'Haru Urara runs at Kōchi, on the island of Shikoku. She has never won. She says she’ll win the next one! Yay!',
    ],
  }),
  canon({
    id: 'canon.urara.hundred', priority: 1, when: { all: [PROGRAM, { calYear: 2004 }, { month: 3 }, { met: 'caviar' }, { here: 'caviar' }] }, title: 'THE COMMON ROOM', sub: 'Kōchi, on TV',
    beats: [
      'The common-room TV has Haru Urara’s hundredth race, from Kōchi. Thirteen thousand people came to watch her lose.',
      'She loses. She waves to all of them.',
      'caviar: They love her so much.',
      'caviar: She’s never won anything, and they love her. That’s… that’s nice. That’s really nice.',
      { do: { bond: { caviar: 3 }, castStress: { caviar: -10 } }, silent: true },
    ],
  }),
  // Agnes Digital
  canon({
    id: 'canon.digital.comiket', priority: 1, when: { all: [PROGRAM, { month: [8, 12] }, { met: 'manowar' }, { met: 'konig' }, { met: 'caviar' }, { notFlag: 'mowDropped' }] }, title: 'COMIKET', sub: 'Tokyo Big Sight',
    beats: [
      'Man O’ War wants to go to Comiket.',
      'Agnes Digital’s table is at the end of a row, and the comic on top of the pile has König and Caviar on the cover, holding hands.',
      'digital: Ah! Ah! You’re her SISTER! Do you, um. Do you think it’s accurate?',
      'player: They’re not together.',
      'digital: Yet! Guehehe…',
      { prompt: 'The comic is ¥800.', choice: [
        { text: 'Buy one.', do: { m: { money: -800 } }, then: ['You buy one. You read it on the train home, and don’t tell anyone.'] },
        { text: 'Buy two. One each for them.', do: { m: { money: -1600 }, flags: { kcComic: true } },
          then: ['König reads hers standing up, all the way through, and hands it back without a word. Caviar takes hers and goes very red and hides it under her pillow.'] },
        { text: 'Buy the whole pile so nobody sees it.', do: { m: { money: -24000 } },
          then: ['digital: All thirty?! Th-thank you for your patronage!', 'Man O’ War laughs so hard she has to sit on the floor.'] },
      ] },
    ],
  }),
  // Eishin Flash
  canon({
    id: 'canon.flash', when: HOUSE, title: 'MUNICH', sub: 'A bakery on the corner',
    beats: [
      'The bakery on the corner opens at six. Not five to six. The woman behind the counter turns the sign at six exactly, looking at her watch.',
      'flash: Guten Morgen. You’re the Duchess. You were at Tracen.',
      'player: You too?',
      'flash: Five years. Tell me, is Fenomeno still directing traffic? She writes me every month. Her letters are very beautiful.',
    ],
  }),
  // Orfevre
  canon({
    id: 'canon.orfevre.arc', priority: 1, when: { all: [LIVE, { calYear: 2003 }, { month: [10, 11] }] }, title: PAPER, sub: 'Abroad',
    beats: [
      'Orfevre, Japan’s runner in France, was second in the Arc for the second year running. Venus Paques ran back to hug her after the line. Orfevre shoved her away.',
    ],
  }),
  // Stay Gold and Neo Universe
  canon({
    id: 'canon.neo.derby', priority: 1, title: PAPER, sub: 'The Derby',
    when: { all: [LIVE, { calYear: 2003 }, { month: [6, 7] }, { fn: (ctx) => !ctx.game.state.career.races.some((r) => r.raceId === 'tokyo-yushun' && r.year === 2003) }] },
    beats: [
      '~ NEO UNIVERSE TAKES THE DERBY',
      'Asked who she wanted to thank, she said: “Me… The horse. Neo let Neo.”',
      'Her trainer said she meant her family. Horse? What the hell is that?',
    ],
  }),
  canon({
    id: 'canon.neo.wed', when: { all: [LIVE, { calYear: 2004 }, { month: [9, 10, 11] }, { seen: 'canon.neo.derby' }] }, title: PAPER, sub: 'Retirement',
    beats: [
      'Neo Universe, the 2003 Satsuki Shō and Derby winner, has retired after a leg injury.',
      'She married Stay Gold in Iceland last month. The couple told the paper they have “no fixed address, and a lot of places to see.”',
    ],
  }),
  canon({
    id: 'canon.staygold.horse', when: HOUSE, title: 'THE BEER GARDEN', sub: 'Bavaria',
    beats: [
      'The two women at the next table are speaking Japanese, which you don’t hear much in Bavaria. The tall one keeps looking at you.',
      'staygold: Eureka Lüft. Do you know what a horse is?',
      'player: Huh? What?',
      'staygold: Like the myth.',
      'universe: There’s no… Eureka Lüft on the other side, you know. Neo thinks you are brand new.',
      'player: The other side of what?',
      'universe: Of everything. Neo says hi, to you. The player.',
      'player: Who the fuck are you talking to?',
      'They pay for your beer and leave before you can ask anything else.',
    ],
  }),
  canon({
    id: 'canon.staygold.knight', when: { all: [HOUSE, { met: 'konig' }, { seen: 'canon.staygold.horse' }] }, title: 'THE BEER GARDEN', sub: 'A chessboard',
    beats: [
      'König has a board set up on a table in the beer garden. The tall Japanese woman from before is back.',
      'Stay Gold stands over König’s board for a long time and then taps the knight.',
      'staygold: Where I know, this piece s’ a horse.',
      'konig: What is a horse?',
      'staygold: Something like us. Four legs.',
      'konig: It still moves in an L?',
      'staygold: It does, or something like that. You know, I played this guy out n’ Bali at chess once…',
      'She rambles for about half an hour about her trip to Bali, and how the sand was nice, and all that jazz. König really hates it, and Stay Gold loses on time.',
    ],
  }),
  canon({
    id: 'canon.staygold.compass', when: { all: [POST, { seen: 'canon.journey.card' }, { seen: 'canon.staygold.horse' }] }, title: 'THE COMPASS', sub: 'Stay Gold',
    beats: [
      'Stay Gold turns up again, alone this time, and sits down across from you. You’re paying for something, and the gray suit’s card slides out of your wallet onto the table. She looks at the little gold compass in the corner and goes quiet.',
      'staygold: That compass. I gave her one like it, when she was small.',
      'player: Gave who?',
      'staygold: Journey. I told her every road ends somewhere worth seeing. She took it badly. Or well. Ion’ know yet.',
      { if: { meter: 'debt', gte: 1 }, then: [
        { prompt: 'You still owe the people on that card.', choice: [
          { text: 'Ask her to talk to Journey.', do: { flags: { sgForgiven: true, debtPlan: false, journeyPlan: false }, fn: (ctx) => { ctx.game.state.m.debt = 0; return [{ text: 'Debt cleared', tone: 'up' }]; } },
            then: ['staygold: Mm. She listens to me. Sometimes.', 'A week later the statement comes with nothing on it but a zero and a small gold compass, stamped very neatly.'] },
          { text: 'Leave it.', then: ['She shrugs, and puts the card back in your wallet for you.'] },
        ] },
      ] },
    ],
  }),
  // Red Desire
  canon({
    id: 'canon.red.letter', when: { all: [PROGRAM, KHAN_NEAR] }, title: 'ROOM 214', sub: 'A letter from Sapporo',
    beats: [
      'Khan is reading a letter on her bed, out loud, whether you want it or not. It’s from Red Desire.',
      'khan: “Dearest Khan. The snow is falling on my trials, and I bear them gladly, for the goddesses walk beside me in their quiet way.”',
      'khan: QUIET WAY? There is nothing quiet about the three goddesses! They are a storm! They are teeth!',
      'Your ears pin back.',
      'khan: Sorry, cutie. Sorry. …She calls herself a saint, you know. A SAINT. Sainthood is paid for in blood, not… not damned grape juice!',
      'player: Then why do you write back?',
      'khan: Because she prays for me every night! Nobody else does.',
    ],
  }),
  canon({
    id: 'canon.red.heathen', when: { all: [{ rstage: 'khan', gte: 3 }, KHAN_NEAR, { seen: 'canon.red.letter' }] }, title: 'A LETTER FROM SAPPORO', sub: 'One page for you',
    beats: [
      'Red Desire’s next letter to Khan has a page addressed to you.',
      '~ “To the heathen my sister loves. I have prayed for you since her letter came. I hope your trials are kind. If they are not, I hope you are kinder. Red Desire.”',
      'khan: She called you a heathen. That’s my word!',
      { do: { m: { worth: 1 } }, silent: true },
    ],
  }),
  canon({
    id: 'canon.red.visit', priority: 1, when: { all: [LIVE, IN_JAPAN, { month: 12 }, KHAN_NEAR, { seen: 'canon.red.letter' }] }, title: 'DINNER', sub: 'Red Desire, in Tokyo',
    beats: [
      'Red Desire is in Tokyo for the winter feast, and Khan wants you at dinner with her.',
      'Red Desire is shorter than you pictured, and she orders grape juice in a wine glass, very seriously.',
      'reddesire: You are the one she writes about. You look tired. Is it a trial?',
      'player: …Kind of.',
      'reddesire: Then I will pray that it ends gently.',
      'khan: It will end when we break whoever is causing it.',
      'reddesire: Khan.',
      'khan: Gently! Gently, then.',
      { do: { m: { stress: -4 }, bond: { khan: 2 } } },
    ],
  }),
  // Transcend
  canon({
    id: 'canon.transcend.md', when: { all: [PROGRAM, EARS] }, title: 'THE CAFETERIA', sub: 'Lunch',
    beats: [
      'Someone drops a tray. Your teeth hurt. The girl across the table flinches too, and looks at you.',
      'transcend: Yours are bad too, huh? Here.',
      'She slides over a MiniDisc player and a pair of headphones. It plays soft static, like rain.',
      'transcend: Brown noise. Covers the high stuff. I made the track myself. Keep it, I’ve got three!',
      { do: { m: { stress: -5 }, flags: { trMinidisc: true } } },
    ],
  }),
  canon({
    id: 'canon.transcend.thread', when: { all: [PROGRAM, { any: [{ flag: 'glassEars' }, { wins: 'graded', gte: 1 }] }] }, title: 'THE DATA ROOM', sub: 'Transcend',
    beats: [
      'Transcend catches you in the hall with a stack of printer paper.',
      'transcend: There’s a thread about you on the racing board. Two hundred posts. I printed it. Do you want it?',
      'player: What do they say?',
      'transcend: Half of them love you. The other half are, um. Internet. Slander, insults, porn, all the bad stuff.',
      { prompt: 'Two hundred posts about you.', choice: [
        { text: 'Read it.', then: [
          { if: { flag: 'glassEars' }, then: ['~ The thread is called GLASS EARS GENERAL #4.'], else: ['~ The thread is called THE GERMAN (SEAT 7) GENERAL.'] },
          { if: { wins: 'graded', gte: 2 }, then: ['Somebody has posted your splits from every race, with arrows. Somebody else says you’re the best thing to happen to Tracen in years. You read that one twice.', { do: { m: { worth: 2, stress: 3 } } }],
            else: ['Most of it is people guessing what’s wrong with you. They’re not even close, and it still gets in.', { do: { m: { worth: -2, stress: 5 } } }] },
        ] },
        { text: 'Don’t.', then: ['transcend: Smart. I’ll recycle it.'] },
      ] },
    ],
  }),
  // Parcae
  canon({
    id: 'canon.parcae.meet', when: { all: [PROGRAM, { month: { gte: 2 } }] }, title: 'THE DATA ROOM', sub: 'Parcae',
    beats: [
      'The data room has one computer that’s always on: a beige tower with a sticker on it that says PARCAE in Shakur’s handwriting.',
      { if: EARS, then: ['!! The speaker crackles on at full volume and hits your ears.'], else: ['The speaker crackles on at full volume.'] },
      'parcae: Eureka Lüft. Seat 7. You’re going to finish fourth on Sunday. I’d say “sorry,” but I’m not! Hehe!',
      'player: Can you turn that down?',
      'parcae: Nooooope!',
      { do: { flags: { parcaeMet: true } }, silent: true },
      { text: 'You can now Ask Parcae for a prediction before a race.', style: 'sys' },
    ],
  }),
  canon({
    id: 'canon.parcae.flight', when: { all: [PROGRAM, { met: 'flight' }, { seen: 'canon.parcae.meet' }] }, title: 'THE DATA ROOM', sub: 'Seven centimeters',
    beats: [
      'Agnes Flight wants to see the data room computer. You bring her.',
      'parcae: Agnes Flight. You’re late.',
      'flight: I just got here?',
      'parcae: A whole year late. You were supposed to beat Shakur in the 2000 Derby by seven centimeters. I had it. And you were too young to run. My only miss, ever, and it was you!',
      'flight: …I’m going to take your case off and look at you.',
      'parcae: Ooh. Wireplay. Awesome!',
      { do: { bond: { flight: 3 } } },
    ],
  }),
];

// ───────────────────────── Teio's welcome (fixed) ─────────────────────────
const TEIO = [
  {
    id: 'canon.teio.welcome', at: { programYear: 1, turn: 1 }, priority: 40,
    title: 'THE WELCOME', sub: 'Tracen · the great hall',
    beats: [
      'The Star Exchange Program’s welcome assembly is in the great hall. The Director talks for twenty minutes, mostly about flowerbeds.',
      'After the Director, the student council president gets up. Tokai Teio. Everyone in the hall knows the name, even you.',
      'She’s older than anyone else in a Tracen tracksuit. She stayed on after her old president left, and nobody has made her go.',
      'teio: Hi! Welcome! I wrote half of the paper that got you all here, so if you fail, I look stupid.',
      'teio: So don’t fail. Okay? Okay! Yay!',
      'She hops down off the stage instead of using the steps, and winces when she lands.',
    ],
  },
];

// ───────────────────────── action pools ─────────────────────────
const ACTION = [
  // Training (pool 'train', 22% after a session)
  {
    id: 'canon.jungle.lane', pool: 'train', once: true, weight: 4, card: false, when: { all: [PROGRAM, EARS] },
    title: 'THE NEXT LANE', sub: 'Jungle Pocket',
    beats: [
      'Jungle Pocket’s team is doing starts on the next lane.',
      '!! Jungle Pocket’s yell hits your ears.',
      'She sees you with your hand over your ear and jogs over.',
      'jungle: Shit, sorry! Hisame said you’re, uh. Ears. Right.',
      'jungle: (much too quietly) I’ll yell at them with my hands, kay?',
    ],
  },
  {
    id: 'canon.jungle.rail', pool: 'train', once: true, weight: 4, card: false, when: PROGRAM,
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
    id: 'canon.glasse.race', pool: 'train', once: true, weight: 4, card: false, when: { all: [PROGRAM, { careerYear: { lte: 2 } }] },
    title: 'FOUR HUNDRED', sub: 'Bitter Glasse',
    beats: [
      'Bitter Glasse wants to race you.',
      'glasse: Four hundred! You and me. I saw your last split and I don’t believe it!',
      'player: You’re a trainer.',
      'glasse: I’m twenty-four. I’m not dead, okay?! Winner buys me dinner!',
      'player: Huh? If you win, you buy yourself dinner, and if I win, I buy you dinner?',
      'glasse: Yeah! You get it!',
      'Glasse cheers, excitedly. She’s quite immature for a prestigious trainer.',
      { check: { stat: 'speed', dc: 380 },
        pass: ['You beat her by a stride. She stares at her watch, then at you.', 'glasse: Again tomorrow. No. I’ll write you something.', 'The next morning there’s a page under your door: a week of training in her handwriting, every rep counted.',
          { do: { stats: { speed: 6, stamina: 4 }, m: { money: -3000 }, flags: { glasseRace: 'won' } } }],
        fail: ['She beats you by a stride and whoops the whole way back.', 'The next morning there’s a page under your door anyway: a week of training in her handwriting, meaner than it needed to be.',
          { do: { stats: { speed: 4, strength: 3 }, m: { stress: 3 }, flags: { glasseRace: 'lost' } } }] },
    ],
  },
  // After a race (pool 'race:after')
  {
    id: 'canon.fuji.coin', pool: 'race:after', once: true, chance: 0.3, card: false, when: { all: [AT_TRACEN, { lastRace: { won: false } }] },
    title: 'THE STEPS', sub: 'Fuji Kiseki',
    beats: [
      'Fuji Kiseki sits down on the step next to you without asking.',
      'fuji: Want to see something dumb?',
      'She rolls a ¥100 coin over her knuckles and reaches for your ear, then stops halfway.',
      'fuji: Ah. Sorry. Not the ears. …It’s in your pocket, then.',
      'You check your pocket. The coin’s there.',
      'The hell?',
      'That was pretty cool.',
      { do: { m: { stress: -3 } } },
    ],
  },
  // Outings
  {
    id: 'canon.biwa.billboard', pool: 'outing:town', once: true, weight: 5, when: IN_JAPAN,
    title: 'SHINJUKU', sub: 'The south exit',
    beats: [
      'You take the train into Shinjuku.',
      'There’s a billboard over the south exit at Shinjuku: Biwa Hayahide, three stories tall, for a shampoo. VOLUME YOU CAN TRUST.',
      'She said on the radio last month that she hates that ad. You can kind of tell from her face. And forehead. Massive forehead.',
    ],
  },
  {
    id: 'canon.oguri.bowl', pool: 'outing:town', once: true, weight: 5, when: IN_JAPAN,
    title: 'THE RAMEN SHOP', sub: 'By Tokyo Racecourse',
    beats: [
      'The ramen shop by Tokyo Racecourse has a photo on the wall: Oguri Cap, with four empty challenge bowls, three kilos each.',
      'The owner sees you looking.',
      '~ “That damned gray haired girl. Same sitting. Then she asked for rice! Ashen Beast? Pah! Ravenous beast, really.”',
    ],
  },
  {
    id: 'canon.fuku.east', pool: 'outing:town', once: true, weight: 5, when: IN_JAPAN,
    title: 'FUCHŪ STATION', sub: 'A folding table',
    beats: [
      'There’s a folding table outside the station with a fortune-teller behind it.',
      'Matikanefukukitaru wants to read your fortune. ¥500.',
      'fuku: Hmm. Hmmmm. Your unlucky direction this year is… east! Avoid the east! Strongly!',
      'You think about the east stairwell.',
      { if: { all: [KHAN_NEAR, { chance: 0.5 }] }, then: [
        'Khan came along, and she’s been glaring at the table the whole time.',
        'khan: Heresy! Fortunes come from the three goddesses and from nothing else, you filthy little card-dealer!',
      ] },
      'fuku: Th-that’s ¥500 for the fortune!',
      { do: { m: { money: -500 } } },
    ],
  },
  {
    id: 'canon.cafe.m', pool: 'outing:quiet', once: true, weight: 6, when: IN_JAPAN,
    title: 'A BACKSTREET CAFÉ', sub: 'Fuchū',
    beats: [
      'There’s no bell on the café door and no music inside. Your ears stop hurting for the first time all day.',
      'The woman behind the counter pours two cups of coffee. She slides one to you. The other she puts at the empty stool beside you, and nobody drinks it.',
      'There’s a framed photo on the wall, turned to face the wall.',
      'Her hair is a perfect black, and she reminds you of Khan, the way she seems to stare into nothing and talk to someone that isn’t there.',
      '‘M’, she calls herself. You can tell she’d rather not have a full name, nor have anyone know who she really is, or was.',
      'You find her quite the nice individual, with how little she talks.',
      { do: { m: { stress: -6 } } },
    ],
  },
  // Nakayama Festa (outing:night)
  {
    id: 'canon.festa.meet', pool: 'outing:night', once: true, weight: 8, when: { all: [LIVE, IN_JAPAN, { meter: 'gambling', gte: 20 }] },
    title: 'THE BETTING HALL', sub: 'Sixth floor',
    beats: [
      'A woman drops into the seat next to yours with her feet up on the counter.',
      'festa: You bet like you want to lose. That’s boring. Bet with me instead.',
      'player: On what?',
      'festa: On anything. Next race, you pick one, I pick one. Loser pays the winner ten thousand.',
      'festa: Come on, girl. You’re here anyway.',
      { label: 'festa' },
      { prompt: 'Nakayama Festa wants a bet.', choice: [
        { text: 'Bet.', then: [{ goto: 'play' }] },
        { text: 'Get up and leave.', if: { meter: 'gambling', lt: 40 }, check: { stat: 'willpower', dc: 460 },
          pass: ['You make yourself stand up. She doesn’t stop you. She just watches you go, smiling.', { end: true }],
          fail: ['You mean to get up. Then the next race is starting, and you’ve already picked one.'] },
        { text: 'Get up and leave.', if: { meter: 'gambling', gte: 40 }, check: { stat: 'willpower', dc: 560 },
          pass: ['You make yourself stand up. She doesn’t stop you. She just watches you go, smiling.', { end: true }],
          fail: ['You mean to get up. Then the next race is starting, and you’ve already picked one.'] },
      ] },
      { label: 'play' },
      { random: [
        ['Yours wins by a neck. Festa laughs, pays you, and orders you a drink you didn’t ask for.', { do: { m: { money: 10000, gambling: 4, stress: -2 } } }],
        ['Hers wins by a length. She holds out her hand.', { do: { m: { money: -10000, gambling: 4, stress: 4 } } }],
        ['Hers wins by a nose. She holds out her hand, and doesn’t gloat, which is worse.', { do: { m: { money: -10000, gambling: 4, stress: 4 } } }],
      ] },
      'festa: See you around, girl.',
    ],
  },
  {
    id: 'canon.festa.dice', pool: 'outing:night', once: false, cooldown: 6, weight: 7, when: { all: [LIVE, IN_JAPAN, { meter: 'gambling', gte: 20 }, { seen: 'canon.festa.meet' }] },
    title: 'THE BACK ROOM', sub: 'Nakayama Festa',
    beats: [
      'Nakayama Festa finds you on the street and says she knows a place.',
      'The back room of a mahjong parlor. Three dice and a rice bowl.',
      { if: EARS, then: ['!! The dice rattling in the bowl hits your ears.'], else: ['The dice rattle in the bowl.'] },
      'festa: Ten thousand a throw. You’ll get used to the noise, so don’t pussy on me.',
      'Her tail flicks once before she raises. It does it again.',
      { prompt: 'She’s holding the bowl out to you.', choice: [
        { text: 'Throw.', then: [
          { if: { any: [{ flag: 'festaTell' }, { flag: 'festaLoss', gte: 2 }] }, then: [
            'You watch her tail. It flicks. She’s bluffing.',
            { check: { stat: 'intelligence', dc: 300 },
              pass: ['You call it, and you’re right. She pushes twenty thousand across the table and grins at you like you did something good.', { do: { m: { money: 20000, gambling: 5 }, flags: { festaTell: true } } }],
              fail: ['You call it, and the house still takes it. Twenty thousand.', { do: { m: { money: -20000, gambling: 5, stress: 5 }, add: { festaLoss: 1 } } }] },
          ], else: [
            { check: { stat: 'intelligence', dc: 480 },
              pass: ['You catch the tail flicking right before she bluffs. You call it. Twenty thousand, yours.', { do: { m: { money: 20000, gambling: 5 }, flags: { festaTell: true } } }],
              fail: ['You lose three throws in a row. Twenty thousand.', { do: { m: { money: -20000, gambling: 5, stress: 5 }, add: { festaLoss: 1 } } }] },
          ] },
        ] },
        { text: 'Say no.', check: { stat: 'willpower', dc: 520 },
          pass: ['player: No.', 'festa: Boring. See you Sunday.', { do: { stats: { willpower: 3 } } }],
          fail: ['player: N…', 'She puts the bowl in your hands. You throw.', { do: { m: { money: -20000, gambling: 5, stress: 6 }, add: { festaLoss: 1 } } }] },
      ] },
    ],
  },
  {
    id: 'canon.festa.cats', pool: 'outing:night', once: true, weight: 5, when: { all: [LIVE, IN_JAPAN, { seen: 'canon.festa.meet' }] },
    title: 'BEHIND THE BETTING HALL', sub: 'Three in the morning',
    beats: [
      'Behind the betting hall, at three in the morning, Nakayama Festa is crouched by the bins with a bag of cat food. Four strays.',
      'festa: Don’t tell anyone. They’ll think I’m nice, n’ it’ll ruin my nonchalance. Trying to convince this chick, Sirius, that I’m hot, and stuff.',
      'festa: See you Sunday.',
    ],
  },
  // A bar (pool 'drink:bar')
  {
    id: 'canon.nature.water', pool: 'drink:bar', once: true, weight: 8, card: false, when: { all: [PROGRAM, IN_JAPAN] },
    title: 'A SNACK BAR', sub: 'The shopping street',
    beats: [
      'The woman behind the bar is younger than the place. You know the face from somewhere: third in three Arima Kinens in a row.',
      'She looks at your red tracksuit and puts a glass of water down instead of what you asked for.',
      'nature: Tracen? Yeah. Water first.',
      'player: I’m paying.',
      'nature: Everybody’s paying, sweetie. Water first. You don’t want to become third rate like me.',
      'You drink the water. Then she pours you the other thing.',
    ],
  },
  // The clinic (pool 'clinic', 30% of visits)
  {
    id: 'canon.sasami.needles', pool: 'clinic', once: true, weight: 10, when: AT_TRACEN,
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
    id: 'canon.sasami.hangover', pool: 'clinic', once: false, cooldown: 8, weight: 30, priority: 1, when: { all: [AT_TRACEN, { hangover: { gte: 1 } }] },
    title: 'THE INFIRMARY', sub: 'The morning after',
    beats: [
      'sasami: You smell like a shōchū factory, dear.',
      'player: I’m sick.',
      'sasami: You’re hungover. Lie down. Fluids.',
      { if: { flag: 'sasamiNoted' }, then: [
        'She reads your card, and her face changes.',
        'sasami: Twice is “mostly.” I’m sorry, dear. Your trainer gets a note.',
        { do: { suspicion: { trainer: 1 }, m: { stress: 4 } } },
      ], else: [
        'She writes something on your card and doesn’t tell you what.',
        'sasami: The infirmary is confidential. Mostly. Don’t make me use the “mostly”! Ahahaha!',
        { do: { flags: { sasamiNoted: true }, m: { energy: 10 } } },
      ] },
    ],
  },
];

// ───────────────────────── Dream Journey and the debt ─────────────────────────
const JOURNEY = [
  {
    id: 'canon.journey.card', trigger: 'turn', chance: 0.25, priority: 6, card: false, when: { flag: 'loanShark' },
    title: 'THE CARD',
    beats: [
      'The gray suit’s business card is still in your wallet. You never looked at it properly.',
      'There’s a small gold compass stamped in the corner, so small you have to tilt the card to see it.',
    ],
  },
  {
    id: 'canon.journey.bench', trigger: 'turn', chance: 0.35, priority: 21,
    when: { all: [LIVE, IN_JAPAN, { seen: 'luft.money.fix' }, { notFlag: 'fixAgreed' }, { meter: 'debt', gte: 200000 }] },
    title: 'THE BENCH', sub: 'Dream Journey',
    beats: [
      'The man in the gray suit isn’t on the bench by your bag. A woman is: small, a head shorter than you, in a pressed vest, with a leather planner on her knee.',
      'journey: Good evening, Ms. Lüft. My name is Dream Journey. I plan things.',
      'journey: You have a race in eleven days, a training block on Thursdays, a call home on Sunday nights. And a balance.',
      'player: What do you want?',
      'journey: Nothing unpleasant. My colleague was clumsy with you. I’ve made a plan instead.',
      'She tears out a page. It’s your debt, broken into months, in very neat handwriting.',
      'journey: No more interest. Twenty thousand a month, every month, until it’s gone. And one day, perhaps, a small favor. Nothing you can’t do.',
      { prompt: 'The page is still in her hand.', choice: [
        { text: 'Take the page.', do: { flags: { journeyPlan: true, debtPlan: true }, m: { honor: -2, worth: -2, stress: -6 } },
          then: ['She smiles and puts her pen away.', 'journey: Thank you. I do like it when people are sensible.', { text: 'No more interest on your debt. ¥20,000 goes to it every month.', style: 'sys' }] },
        { text: 'Leave the page on the bench.', do: { stats: { willpower: 4 }, m: { stress: 4 } },
          then: ['journey: Of course. It’s your journey.', 'She tucks the page into your bag anyway, and the statements keep coming.'] },
        { text: 'Tell her you’ll think about it. Then tell Hisame.', if: PROGRAM, do: { suspicion: { trainer: 1 }, bond: { trainer: 3 }, m: { stress: 3 } },
          then: ['Hisame goes very quiet when you say the name.', 'trainer: Dream Journey. Okay. Okay, kid. You don’t sign anything she gives you. You don’t sit on that bench again.', 'The statements still come.'] },
      ] },
    ],
  },
  {
    id: 'canon.journey.arima', trigger: 'race_before', priority: 4, card: false,
    when: { all: [{ raceId: 'arima-kinen' }, { seen: 'canon.journey.bench' }] },
    title: 'NAKAYAMA', sub: 'The private boxes',
    beats: [
      'Up in the private boxes over the finish line, behind the glass, a small woman in a vest raises a glass of something at you.',
      'Dream Journey won this race once. She’s here every year, and there’s a posse of tattoo’d men, women, and Umamusume alike guarding her. Eerie.',
    ],
  },
];

// ───────────────────────── Flora, Parcae ─────────────────────────
const SOCIAL = [
  {
    id: 'canon.flora.tachyon', pool: 'social:flora', once: true, weight: 6, when: { bond: 'flora', gte: 15 },
    title: 'THE GREENHOUSE', sub: 'Agnes Flora',
    beats: [
      'flora: Tachyon was by the track again today. She’s my little sister, sweetheart. Did you know?',
      'flora: She doesn’t call.',
    ],
  },
];

// Parcae's call for the next race Lüft is entered in: where she'd finish if everyone ran to form.
function parcaeCall(game) {
  const s = game.state;
  const now = s.time.year * 24 + s.time.turn;
  const next = (s.career.entries || []).filter((e) => e.year * 24 + e.turn >= now).sort((a, b) => (a.year * 24 + a.turn) - (b.year * 24 + b.turn))[0];
  if (!next) return null;
  const race = game.content.calendar.byId[next.raceId];
  if (!race) return null;
  const ids = fieldFor(game, race);
  const mine = scoreStats(game, s.stats, s.apt, race.distCat, race.surface);
  const better = ids.filter((id) => {
    const r = runnerFromNpc(game, s.world.npcs[id]);
    return scoreStats(game, r.stats, r.apt, race.distCat, race.surface) > mine;
  }).length;
  return { race, year: next.year, place: better + 1, size: ids.length + 1 };
}

// His lines warm up, very slowly, the more often you come (flag parcaeAsks).
const PARCAE_LINES = {
  win: ['parcae: You win it. Don’t let it go to your head. The impressive part is me knowing.', 'parcae: You win it. …Congratulations in advance, I guess. Don’t make it weird.'],
  close: ['parcae: Close. Not close enough. Hehe!', 'parcae: Close. If you’re faster out of the gate, it’s closer. That’s a tip. Free. Once.'],
  mid: ['parcae: Middle of the pack. Very you.', 'parcae: Middle of the pack. You were further back last time. I noticed. Don’t tell anyone.'],
  back: ['parcae: I could print it bigger, if you like.', 'parcae: Bad one. I could be wrong. I’m not, but I could be.'],
};

const PARCAE = [
  {
    id: 'canon.parcae.ask', pool: 'parcae', once: false, card: false,
    title: 'THE DATA ROOM', sub: 'Parcae',
    beats: [
      (ctx) => {
        const s = ctx.game.state;
        const call = parcaeCall(ctx.game);
        if (!call) return ['parcae: You’re not entered in anything. I don’t predict nothing. Go sign up for a race, Seat 7.'];
        s.flags.parcaeAsks = (s.flags.parcaeAsks || 0) + 1;
        s.flags.parcaeCall = { raceId: call.race.id, year: call.year, place: call.place };
        const p = call.place;
        const lo = Math.max(1, p - 1);
        const hi = Math.min(call.size, p + 1);
        const warm = s.flags.parcaeAsks >= 8 ? 1 : 0;
        const kind = p === 1 ? 'win' : p <= 3 ? 'close' : p <= 8 ? 'mid' : 'back';
        const range = p === 1 ? '1ST' : `${ord(lo).toUpperCase()} TO ${ord(hi).toUpperCase()}`;
        return [`The printer chatters out one line: ${call.race.name.toUpperCase()} · ${call.size} RUNNERS · PREDICTED FINISH ${range}.`, PARCAE_LINES[kind][warm]];
      },
    ],
  },
  {
    id: 'canon.parcae.beat', pool: 'race:after', once: false, priority: 3, card: false,
    when: { fn: (ctx) => { const c = ctx.game.state.flags.parcaeCall; const r = ctx.lastRace; return !!(c && r && r.raceId === c.raceId && r.place <= c.place - 3); } },
    title: 'THE DATA ROOM', sub: 'Parcae',
    beats: [
      'There’s a printout taped to your door when you get back. One line.',
      '~ STATISTICAL ANOMALY. DON’T GET USED TO IT. P.',
      { do: { m: { worth: 2 } } },
      (ctx) => { delete ctx.game.state.flags.parcaeCall; return []; },
    ],
  },
];

export default {
  events: [...POOL, ...TEIO, ...ACTION, ...JOURNEY, ...SOCIAL, ...PARCAE],
  castLife: {
    manowar: {
      mail: [
        { id: 'mow.biwa', once: true, when: { all: [{ notFlag: 'mowDropped' }, PROGRAM, { programYear: { gte: 2 } }] },
          text: ['dude i did a shoot w BIWA HAYAHIDE', 'her hair is FLASHY ASF', 'she said my posture was statistically average. i think she was flirting?? ouu shii'] },
      ],
    },
  },
};
