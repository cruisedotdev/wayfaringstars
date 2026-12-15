// Depth-pass content: money. Letters and calls home to Ibaraki, the Program's cut and post-stage
// rent, debt and the people who lend, a photo somebody wants paid for, the papers, and the first
// day with each shop upgrade.
//
// Flags set here (other modules may read them):
//   grandfatherWrote   her grandfather added a line to a letter (sent ¥300,000+ home)
//   homeSavings        her grandparents have been banking what she sends, in her name
//   glassEars          the papers have started calling her “Glass Ears”
//   photoPaid (count), photoPrinted, photoKilled   the drunk photo: paid for / ran / stopped
//   loanShark          took money from the man in the grey suit
//   fixAgreed, fixThrown, fixDefied                the offer to lose a race for half her debt
//
// Reads engine flags: sentHomeTotal, coping, lossStreak, homeReplyAt (via the home:letter pool).

// Khan lives with her and is still speaking to her: Room 214 during the Program or as Tracen alumnae
// (unless Khan moved to Dormitory D after "Then go."), the Fuchu flat if she followed the hail there,
// or Bavaria once she followed or came over for good. Not after she left (khanLeft, khan.js).
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
const ROOMMATE = { all: [
  { met: 'khan' }, { notFlag: 'khanLeft' }, { here: 'khan' },
  { any: [
    { all: [{ any: [{ phase: 'program' }, { hail: 'tracen' }] }, SHARED] },
    { all: [{ hail: 'free' }, { flag: 'khanFollowed', eq: 'free' }] },
    { all: [{ hail: 'house' }, { any: [{ flag: 'khanFollowed', eq: 'house' }, { seen: 'luft.khan.bavaria.arrival' }] }] },
  ] },
] };
const AT_TRACEN = { any: [{ phase: 'program' }, { hail: 'tracen' }] };
// Scenes set in Tokyo (Fuchu, the Tama, the betting halls): not once she's gone home to Bavaria.
const IN_JAPAN = { not: { hail: 'house' } };
// A call home needs her to hear it.
const HEARS = { notTrait: 'silence' };
const yen = (n) => `¥${Math.round(n).toLocaleString('en-US')}`;
const ZODIAC = { 2002: 'horse', 2003: 'sheep', 2004: 'monkey', 2005: 'rooster', 2006: 'dog', 2007: 'boar', 2008: 'rat' };

// What her grandparents send back when the debt men ring the house: part of what she sent them.
const bailout = (s) => Math.min(s.m.debt || 0, Math.max(30000, Math.floor(((s.flags.sentHomeTotal || 0) * 0.6) / 1000) * 1000));

// ═════════════════════════ LETTERS FROM IBARAKI (pool: home:letter) ═════════════════════════
const LETTERS = [
  {
    id: 'luft.money.home.first', pool: 'home:letter', once: true, priority: 5, card: false,
    title: 'A LETTER FROM IBARAKI', sub: 'Your grandmother’s hand',
    beats: [
      'The envelope says “Eureka-san” in pencil, pressed so hard the paper has dents.',
      'Your grandmother writes everything in hiragana, the alphabet for small children, because she doesn’t know how much you can read. You can read all of it.',
      '~ “The money arrived. It was not necessary. We used some for the roof over the kitchen, which has leaked since the typhoon. Please eat properly. It is cold here.”',
      'Nothing from your grandfather. Not even his name.',
      { choice: [
        { text: 'Write back.', req: { meter: 'worth', gte: 30 }, lockText: 'Whatever you write, it’ll come out sounding like begging.',
          do: { m: { stress: -3, worth: 1 } },
          then: ['You write about the weather, because she wrote about the weather. It takes an hour and fills half a page.'] },
        { text: 'Put it in the desk drawer.', do: { m: { stress: -2 } },
          then: ['~ You take it out again before bed.'] },
      ] },
    ],
  },
  {
    id: 'luft.money.home.imo', pool: 'home:letter', once: true, card: false,
    when: { month: [11, 12, 1, 2] },
    title: 'A PARCEL', sub: 'Ibaraki · winter',
    beats: [
      'A cardboard box tied with string. Inside, wrapped in newspaper, are flat amber strips of dried sweet potato, the kind every house on that coast dries on racks through the winter.',
      '~ “From the racks behind the house. Your grandfather turned them every morning. He said to send them, and not to tell you he said so.”',
      { if: ROOMMATE, then: [
        'Khan has three of them out of the box before you can close it.',
        'khan: A sacred potato. Your grandfather is a saint and I will pray for his knees. One more, so I can be sure.',
      ] },
      { do: { m: { stress: -3, worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.home.natto', pool: 'home:letter', once: true, card: false,
    title: 'A PARCEL', sub: 'Mito',
    beats: [
      'This box is very well taped, and it smells anyway.',
      'Natto from Mito, still in the straw. Twelve bundles. Your grandmother has written the date on each one so you’ll eat them in order.',
      { if: ROOMMATE, then: [
        'Khan opens one, breathes in, and has to sit down.',
        'khan: You eat this? On purpose? Your people are stronger than I was told.',
        'By the end of the week she’s eating it every morning. With honey.',
      ], else: [
        'You eat it standing at the window with plain rice, the way your grandfather ate it every morning without looking at you.',
      ] },
      { do: { m: { stress: -2, energy: 5 } } },
    ],
  },
  {
    id: 'luft.money.home.clipping', pool: 'home:letter', once: true, card: false,
    when: { lastRace: { won: true, recent: 6 } },
    title: 'A CLIPPING', sub: 'Folded in four',
    beats: [
      'Folded inside the letter is a piece of newspaper the size of a business card.',
      'The prefectural paper, sports page, bottom corner. Three lines about the {race}, with your name in katakana. It looks like someone else’s.',
      '~ “Mrs. Aoki from the fish shop brought this round. She asked if it was you. Your grandfather said yes before I could.”',
      'Somebody has underlined your name in red pencil. There is one red pencil in that house, and it lives behind your grandfather’s ear.',
      { do: { m: { worth: 2, stress: -2 } } },
    ],
  },
  {
    id: 'luft.money.home.grandfather', pool: 'home:letter', once: true, priority: 3,
    when: { flag: 'sentHomeTotal', gte: 300000 },
    title: 'ONE LINE', sub: 'Ibaraki',
    beats: [
      'Your grandmother’s letter runs to two pages this time: the rain, and the neighbour’s new car, which is too wide for the lane.',
      'At the bottom of the second page, in brush and ink, in a much heavier hand:',
      '~ “The roof is done. Come and look at it.”',
      'It isn’t signed. Nobody else in that house writes with a brush.',
      'You read it standing up. Then you sit down on the floor and read it again.',
      { do: { flags: { grandfatherWrote: true }, m: { worth: 3, stress: -4 } } },
    ],
  },
  {
    id: 'luft.money.home.sake', pool: 'home:letter', once: true, card: false,
    when: { any: [{ meter: 'alcohol', gte: 40 }, { flag: 'coping', eq: 'cabinet' }] },
    title: 'THE CABINET', sub: 'A letter from Ibaraki',
    beats: [
      '~ “Your grandfather asked me to tell you something. There is no sake in this house now. He poured it on the garden the morning after you left.”',
      '~ “The hydrangeas have never been so blue. He says that is a joke. I don’t think it is very funny.”',
      'So they knew. All those nights you thought you were being quiet, they were lying awake listening to the cabinet door.',
      { if: { meter: 'alcohol', gte: 60 }, then: [
        'There’s a can on your desk, half full. You pour it down the washroom sink and then stand there breathing it in.',
        { do: { m: { alcohol: -3, stress: 2 } } },
      ], else: [{ do: { m: { worth: 1, stress: -2 } } }] },
    ],
  },
  {
    id: 'luft.money.home.village', pool: 'home:letter', once: false, cooldown: 12, card: false,
    title: 'NEWS FROM THE COAST',
    beats: [
      'Your grandmother’s letters are never about anything. This one is about the village.',
      { if: { flag: 'coping', eq: 'market' }, then: ['~ “Old Sakuma at the fish market asked after you. He says you were the only young one who ever shouted back at him. I don’t know if that is a compliment.”'] },
      { if: { all: [{ flag: 'coping', eq: 'beach' }, IN_JAPAN] }, then: ['~ “The Endō boy says someone is running on the beach at three in the morning again. I told him it can’t be you, because you are in Tokyo. I am writing it down anyway, in case you want to know.”'] },
      { random: [
        ['~ “The festival was small this year. There weren’t enough young men to carry the shrine, so the old men carried it. Slowly.”'],
        ['~ “The storm took the Watanabes’ boat shed. Everyone went down in the morning and put it back up. Your grandfather held the ladder and gave orders.”'],
        ['~ “The cat from next door sleeps in your room now. I haven’t stopped her. I hope that’s all right.”'],
        ['~ “The school is closing in spring. Eleven children. They will take the bus to the town now, forty minutes each way.”'],
        ['~ “Mr. Ishida has a new chair at the barber’s that goes up and down. Your grandfather went in for a haircut he didn’t need, to try it.”'],
      ] },
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.money.home.photo', pool: 'home:letter', once: true, card: false,
    when: { seen: 'luft.money.home.grandfather' },
    title: 'A PHOTOGRAPH',
    beats: [
      'Something stiff in the envelope. A square photograph, the colours gone orange.',
      'A small girl on a sea wall with both arms locked round a black dog bigger than she is, scowling at whoever has the camera.',
      '~ On the back, in your grandmother’s pencil: “Eureka, four years old. She would not let go of the dog.”',
      '~ Under it, in brush: “Kuro.”',
      'You don’t remember the dog at all. You remember the wall, and being carried down off it, kicking.',
      { do: { m: { worth: 2, stress: -3 } } },
    ],
  },
  {
    // New Year cards are delivered on the 1st, so this one only comes in January.
    id: 'luft.money.home.newyear', pool: 'home:letter', once: false, cooldown: 16, card: false,
    when: { month: 1 },
    title: 'A NEW YEAR CARD',
    beats: [
      (ctx) => {
        const yr = ctx.game.state.time.year;
        return [`A New Year card, the printed kind every family buys by the stack at the post office. A cartoon ${ZODIAC[yr] || 'animal'} for ${yr}, and the printed greeting: “Happy New Year. Thank you for your kindness in the past year.”`];
      },
      '~ Under the print, your grandmother has added a line of her own: “We made ozōni on the first. There was enough for three.”',
      { if: { flag: 'grandfatherWrote' }, then: ['~ And under that, in brush: “Next year, come on the second. The trains are full on the first.”'] },
      { do: { m: { stress: -3, worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.home.worried', pool: 'home:letter', once: false, cooldown: 16, card: false,
    when: { any: [{ flag: 'lossStreak', gte: 3 }, { stressTier: ['strained', 'breaking'] }, { meter: 'fracture', gte: 60 }] },
    title: 'A LETTER FROM IBARAKI',
    beats: [
      'Your grandmother’s handwriting is less careful than usual. Some of the letters run into each other.',
      { if: { flag: 'lossStreak', gte: 3 }, then: [
        '~ “We saw the results in the newspaper. Your grandfather turned the television off before the end and went out to the shed. He was out there a long time.”',
      ], else: [
        '~ “I had a dream about you, which I won’t write down. Your grandfather says dreams are nonsense. He has asked me twice what it was about.”',
      ] },
      '~ “If it is too loud where you are, your room is still here. It is very quiet. Nothing happens in it at all.”',
      { do: { m: { stress: -4, worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.home.plain', pool: 'home:letter', once: false, weight: 4, card: false,
    title: 'A LETTER FROM IBARAKI',
    beats: [
      { random: [
        ['~ “The money arrived. Thank you. It rained all week. Please wear a coat.”', 'That’s all of it. You keep it anyway.'],
        ['~ “Received, with thanks. Your grandfather has a cold and is very bad at having it.”'],
        ['A postcard this time: the lighthouse at the end of the harbour. On the back, in pencil, “Arrived. Eat.”'],
      ] },
      { do: { m: { stress: -2 } } },
    ],
  },
  // The debt men find the house. Her grandparents send back what she sent them.
  {
    id: 'luft.money.home.bailout', trigger: 'turn', priority: 30,
    when: { all: [{ flag: 'homeSavings' }, { meter: 'debt', gte: 150000 }] },
    title: 'REGISTERED POST', sub: 'Ibaraki',
    beats: [
      'A registered letter. You have to sign for it at the office.',
      '~ “A man telephoned the house on Tuesday asking for you. He was very polite. Your grandfather asked him how much, and he told us.”',
      '~ “This is from the post office account. It is your money. It always was.”',
      (ctx) => [`Folded inside is a postal money order for ${yen(bailout(ctx.game.state))}.`],
      { choice: [
        { text: 'Cash it. Pay them off.', do: (ctx) => ({ m: { debt: -bailout(ctx.game.state), worth: -2, stress: -8 } }),
          then: ['You can’t look at the clerk while she counts it out.'] },
        { text: 'Send it back.', do: { m: { stress: 4, worth: 1 } },
          then: ['You put it in a new envelope with one line: “I’ll fix it myself.”', 'You have no idea how.'] },
      ] },
    ],
  },
];

// ═════════════════════════ CALLING IBARAKI (pool: call:home) ═════════════════════════
// The engine already charges the call and applies stress −6, worth +1.
const CALLS = [
  {
    id: 'luft.money.call.first', pool: 'call:home', once: true, priority: 3, card: false, when: HEARS,
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      'You feed a phone card into the payphone and dial a number you didn’t know you remembered.',
      'grandmother: Hello. Yes?',
      'player: It’s me. Eureka.',
      'The line hisses for a while. Long distance makes every voice small and far away, which is the only way you can stand most voices.',
      'grandmother: Have you eaten?',
      { choice: [
        { text: '“Yes.”', then: ['grandmother: Properly?', 'player: Properly.', 'grandmother: Hm.', '~ She knows you’re lying. You can hear her decide to let it go.'] },
        { text: '“Konbini rice balls, mostly.”', do: { m: { worth: 1 } },
          then: ['grandmother: Your grandfather ate like that when he worked in Tokyo. It ruined his stomach. I’ll send something.'] },
      ] },
      'grandmother: This is expensive. Write a letter instead.',
      'She doesn’t hang up, and neither do you, until the card runs out.',
    ],
  },
  {
    id: 'luft.money.call.shout', pool: 'call:home', once: true, card: false, when: HEARS,
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      'grandfather: Yes.',
      'player: It’s Eureka.',
      'A pause, long enough that you think the line has dropped. Then he takes the receiver away from his mouth.',
      'grandfather: (at the top of his lungs) BAA-SAN! THE PHONE! IT’S HER!',
      { if: { trait: 'hyperacusis' }, then: ['!! His shout comes down the line straight into your ear.'] },
      'In all the months you lived in that house, you never heard him raise his voice.',
      'He sets the receiver down on the shelf. You listen to him not walk away.',
      'grandmother: (out of breath) Eureka?',
      { do: { m: { worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.call.drunk', pool: 'call:home', once: true, priority: 2, card: false,
    when: { all: [HEARS, { meter: 'alcohol', gte: 40 }, { any: [{ drank: true }, { hangover: { gte: 2 } }] }] },
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      { if: { drank: true }, then: ['You’ve had a few. You call anyway.'], else: ['Last night is still sitting behind your eyes. You call anyway.'] },
      'grandmother: Eureka.',
      'player: Hi. Hi, Obaa-chan.',
      'You’ve never called her that. It comes out soft at the edges.',
      'grandmother: You sound the way you sounded on the kitchen floor.',
      '~ The cabinet door hanging open. Her slippers next to your face. Your grandfather in the doorway behind her, saying nothing at all.',
      { choice: [
        { text: 'Tell her you’re fine.', do: { lied: 'grandmother', m: { stress: 3 } },
          then: ['grandmother: All right.', 'She says it the way she said “You have his face.” Then she asks about the weather, and you let her.'] },
        { text: 'Tell her the truth.', req: { meter: 'worth', gte: 25 }, lockText: 'Not like this. Not down a phone line, to her.',
          do: { m: { worth: 2, stress: -2 } },
          then: ['player: I’m not fine. It’s loud here. It helps.', 'grandmother: I know it helps. That’s the trouble with it.', 'She talks about nothing, the tide and the neighbour’s cat, until the card runs out.'] },
        { text: 'Hang up.', do: { m: { stress: 4 } },
          then: ['You put the receiver back very gently, as if she might hear it land.'] },
      ] },
    ],
  },
  {
    id: 'luft.money.call.win', pool: 'call:home', once: false, cooldown: 8, card: false,
    when: { all: [HEARS, { lastRace: { won: true, recent: 2 } }] },
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      { random: [
        [
          'grandmother: Your grandfather watched it at the barber’s. They put the racing on, Sundays.',
          'grandmother: He won’t tell me what he said. Mr. Ishida says he stood up.',
          'A hand over the receiver and some muffled arguing, then a different breath on the line.',
          'grandfather: Fast.',
          'He gives the phone back before you can answer.',
        ],
        [
          'grandmother: Your grandfather has started buying the racing paper. He reads it at the table and pretends it’s the crossword.',
          'grandmother: He has never done a crossword in his life.',
        ],
        [
          'grandmother: The Endōs want your autograph for their grandson. Your grandfather told them you were much too busy.',
          'grandmother: Then he asked me to ask you.',
        ],
      ] },
      { do: { m: { worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.call.sea', pool: 'call:home', once: true, card: false,
    when: { all: [HEARS, { month: [8, 9, 10] }] },
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      'grandmother: There’s a typhoon coming. The shutters are up. Can you hear it?',
      'Under the hiss of the line you can: the sea going at the wall two streets away, the same heavy sound over and over.',
      { if: { flag: 'coping', eq: 'beach' }, then: ['It’s the sound you ran to at three in the morning, every night, for months.'] },
      'grandmother: Wait.',
      'You hear a window slide open. She holds the receiver out into the storm for a whole minute while your card counts down.',
      { do: { m: { stress: -3, adaptation: 1 } } },
    ],
  },
  {
    id: 'luft.money.call.whisper', pool: 'call:home', once: true, card: false,
    when: { trait: 'hyperacusis' },
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      'grandmother: (very quietly) Your grandfather is asleep. I’ll talk like this.',
      'grandmother: Is this better? For your ears?',
      'Nobody in that house has ever asked about your ears.',
      { choice: [
        { text: '“It’s better.”', kind: true, do: { m: { worth: 2 } },
          then: ['grandmother: Then I’ll always talk like this.'] },
        { text: 'You can’t answer. You nod at the payphone.',
          then: ['The line hisses.', 'grandmother: I’ll take that as yes.'] },
      ] },
    ],
  },
  {
    id: 'luft.money.call.savings', pool: 'call:home', once: true, priority: 1, card: false,
    when: { all: [HEARS, { flag: 'sentHomeTotal', gte: 300000 }] },
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      'grandmother: About the money.',
      'grandmother: We haven’t spent it. Only the roof. The rest is in the post office, in an account with your name on it.',
      'player: It’s for you. That’s why I send it.',
      'grandmother: Your grandfather says a girl alone in a foreign country should have money of her own. He says it like he knows.',
      { choice: [
        { text: 'Argue.', then: ['You argue. She lets you finish, and then she tells you it’s raining.'] },
        { text: 'Say thank you.', req: { meter: 'worth', gte: 35 }, lockText: 'Thank her and you’re keeping it. You can’t keep it.', do: { m: { worth: 3 } },
          then: ['player: Thank you.', 'grandmother: Hm.', 'You can hear her smiling down the line. You didn’t know that had a sound.'] },
      ] },
      { do: { flags: { homeSavings: true } }, silent: true },
    ],
  },
];

// ═════════════════════════ THE PROGRAM’S CUT, AND RENT ═════════════════════════
const RENT = [
  {
    id: 'luft.money.prizecut', trigger: 'race_after', priority: 20, card: false,
    when: { all: [{ phase: 'program' }, { lastRace: { placeLte: 3 } }] },
    title: 'THE PURSE', sub: 'The weighing room',
    beats: [
      'Hisame finds you by the scales with the result slip and does the sum before you can.',
      'trainer: Don’t look at the number on the board. Look at this one.',
      'Her pen has circled a figure at the bottom. It’s a fifth of the other one.',
      'trainer: The Program keeps eighty percent. Room, board, the vet, the travel, me. It was in what you signed.',
      'player: I signed that at two in the morning.',
      'trainer: Against the gate. The Director told me.',
      { choice: [
        { text: '“Eighty percent is robbery.”', do: { stats: { willpower: 3 } },
          then: ['trainer: Probably. Win bigger ones. A fifth of a G1 buys a lot of rice.'] },
        { text: '“Where does it go?”', do: { stats: { intelligence: 3 } },
          then: ['trainer: Some of it to the girl from Lyon’s surgeon, I expect.'] },
        { text: 'Fold the slip into your pocket.', do: { m: { stress: -2 } } },
      ] },
      'trainer: After you graduate you keep all of it. Then you find out what rent is.',
    ],
  },
  {
    id: 'luft.money.rent', trigger: 'turn', priority: 70, card: false,
    when: { phase: 'post' },
    title: 'THE FIRST OF THE MONTH',
    beats: [
      { if: { hail: 'house' }, then: [
        'A typed sheet from the Institute bursar on house paper. A racer of the house is housed and fed by the house, and paid a stipend on the first of every month.',
        '~ At the bottom, in his own hand: “Conduct unbecoming may be deducted.”',
      ] },
      { if: { hail: 'tracen' }, then: [
        'A form from the Tracen housing office. Alumnae who stay on keep their dormitory room and pay no rent, as long as they help with the juniors. Cleaning and “breakages” still come out of the stipend.',
        'You sign it on the windowsill. The purse is all yours now, and so is the bill for the radiator.',
      ] },
      { if: { hail: 'free' }, then: [
        'The flat is one room over a laundromat in Fuchu. Ninety thousand yen a month, two months’ deposit, and key money on top of that: a gift to the landlord for the privilege of being let in.',
        { when: { trait: 'hyperacusis' }, text: 'The dryers downstairs run until midnight. You can hear every button on every jacket going round.' },
        'The lease says ¥90,000 on the first of every month. It says it in bold.',
        { if: { all: [{ flag: 'khanFollowed', eq: 'free' }, { notFlag: 'khanLeft' }] }, then: [
          'Khan pays her half in a paper bag full of coins and a note that says FOR THE LANDLORD, WHO IS A GOOD MAN.',
        ] },
      ] },
      { if: { status: 'solo' }, then: [
        'The room above the noodle shop is seventy thousand yen a month, paid to Mrs. Kanda, who owns the shop and the stairs and, as far as you can tell, the street.',
        'She doesn’t want a deposit. She wants it on the first, in an envelope, in person.',
        '~ “Late once, I forgive. Late twice, I rent it to my nephew.”',
      ] },
    ],
  },
  {
    id: 'luft.money.rent.late', trigger: 'turn', once: false, cooldown: 16, priority: 15, card: false,
    when: { all: [{ phase: 'post' }, { money: { lt: 0 } }, { half: 'early' }, { not: { hail: ['house', 'tracen'] } }] },
    title: 'ARREARS',
    beats: [
      { if: { status: 'solo' }, then: [{ random: [
        [
          'Mrs. Kanda is waiting at the bottom of the stairs with her arms folded.',
          '~ “The first. We said the first.”',
          'You give her what you have. She counts it twice, in front of you.',
        ],
        [
          'Mrs. Kanda doesn’t say anything about the rent. She puts your bowl of noodles down in front of you with no egg in it.',
          'Everybody else at the counter has an egg.',
        ],
        [
          'Her nephew is in the shop today, eating at the counter, looking up at your ceiling like he’s measuring it.',
        ],
      ] }] },
      { if: { hail: 'free' }, then: [{ random: [
        [
          'The letting agent has taped a notice to your door at eye height, where the whole corridor can read it.',
          '~ ARREARS. PLEASE CONTACT THE OFFICE.',
        ],
        [
          'The letting agent leaves three messages on your keitai, each one politer than the last.',
        ],
      ] }] },
      '~ Whatever you can’t cover goes on the books tonight.',
      { do: { m: { stress: 5, standing: -1 } } },
    ],
  },
];

// ═════════════════════════ A PRINT (the photo of her drunk) ═════════════════════════
const PRINT_RUNS = { m: { standing: -5, honor: -4, stress: 6 }, flags: { photoPrinted: true }, queue: { id: 'luft.money.papers.photo', in: 1 } };

const PHOTO = [
  {
    id: 'luft.money.photo', trigger: 'turn', priority: 25, chance: 0.25,
    when: { all: [{ meter: 'alcohol', gte: 50 }, { meter: 'renown', gte: 2000 }, { phase: ['program', 'post'] }, IN_JAPAN] },
    title: 'A PRINT',
    beats: [
      { if: AT_TRACEN, then: ['A man in a photographer’s vest is leaning on the wall outside the academy gate, smoking. He straightens up when he sees you, like he’s been waiting all day. He probably has.'],
        else: ['A man in a photographer’s vest is leaning on the wall outside your building, smoking. He straightens up when he sees you, like he’s been waiting all day. He probably has.'] },
      'stranger: Lüft-san. Two minutes. You’ll want to see this before anyone else does.',
      'Inside the envelope is a black-and-white print. You, asleep on the kerb outside a konbini in Fuchu, in your racing jacket, a can still in your hand.',
      'stranger: Shūkan Raiden pays fifty thousand for something like this. I thought I’d give you the chance to outbid them. A hundred and fifty, negatives included. Friday.',
      { if: { trait: 'hyperacusis' }, then: [
        'He tries to light a fresh one while you look. The lighter won’t catch.',
        '!! The lighter clicks again and again in his cupped hands.',
      ] },
      { prompt: 'What do you do?', choice: [
        { text: 'Pay him. ¥150,000.', req: { money: { gte: 150000 } }, lockText: 'With what money? Look at you.',
          do: { m: { money: -150000, stress: 4 }, add: { photoPaid: 1 }, queue: { id: 'luft.money.photo2', in: 8 } },
          then: [
            'You bring it on Friday in a bank envelope. He counts it right there on the pavement, licking his thumb between notes.',
            'stranger: Pleasure. Stay out of trouble, Duchess.',
            'He hands you a strip of negatives. You burn them in the washroom sink, and the smoke alarm nearly kills you.',
          ] },
        { text: '“Print it.”', do: PRINT_RUNS,
          then: ['player: Print it. I hope they spell my name right.', 'stranger: They never do.'] },
        { text: 'Bluff. “My family has lawyers in Tokyo.”', check: { stat: 'charisma', dc: 380 },
          pass: [
            'You say it in the voice your sister uses on squires. You didn’t know you had it.',
            'He looks at you for a long moment, then at the print.',
            'stranger: Thirty. For the film. A man has to eat.',
            { do: { m: { money: -30000 }, flags: { photoKilled: true }, stats: { charisma: 4 } } },
          ],
          fail: [
            'stranger: Your family threw you out, sweetheart. It was in the papers.',
            'He takes the print back, very gently, and tucks it in his vest.',
            { do: PRINT_RUNS },
          ] },
        { text: 'Walk past him, straight to Hisame’s office.', if: { phase: 'program' },
          do: { m: { standing: -1, honor: -1, worth: 1 }, suspicion: { trainer: 2 }, bond: { trainer: 3 }, flags: { photoKilled: true } },
          then: [
            'You put the envelope on her desk. She looks at the print for a long time.',
            'trainer: ...Right.',
            'She makes two phone calls with the door shut. By evening the photographer has a letter from the Program’s lawyers, and you have a form to fill in every week about how much you drink.',
            'trainer: Next time, come to me before you’re asleep on a kerb.',
          ] },
        { text: 'Call Man O’ War.', if: { all: [{ met: 'manowar' }, { calYear: { lte: 2004 } }] }, req: { bond: 'manowar', gte: 30 }, lockText: 'She’d laugh. Then she’d tell the whole cafeteria.',
          do: { bond: { manowar: 4 }, add: { mowNews: 1 }, flags: { photoKilled: true } },
          then: [
            'manowar: Wait. Somebody PHOTOGRAPHED you DRUNK? Bavaria! That’s the most interesting thing you’ve ever done!',
            'She rings the editor of Shūkan Raiden from your keitai, on speaker, and offers him an exclusive. She’s dyeing her whole head green.',
            'He takes it. Your kerb would have been page nine. Her hair is the cover.',
            'manowar: You owe me something new. I’ll know if it’s not new.',
          ] },
      ] },
    ],
  },
  {
    id: 'luft.money.photo2',
    when: { flag: 'photoPaid', gte: 1 },
    title: 'ANOTHER PRINT',
    beats: [
      'The same vest and the same wall. He’s lit this cigarette off the last one.',
      'stranger: Funny thing about negatives. You can print a copy before you hand them over.',
      'Another envelope. The same kerb from a different angle. Your mouth is open in this one.',
      'stranger: Two hundred this time. Inflation.',
      { choice: [
        { text: 'Pay him again. ¥200,000.', req: { money: { gte: 200000 } }, lockText: 'With what? You didn’t even have the first lot.',
          do: { m: { money: -200000, stress: 6, worth: -2 }, add: { photoPaid: 1 } },
          then: ['He counts it slower this time.', 'He doesn’t give you any negatives, and he doesn’t pretend to.'] },
        { text: '“Print it.”', do: { ...PRINT_RUNS, m: { standing: -5, honor: -4, stress: 8 } },
          then: ['player: Print it. Spend my hundred and fifty on something nice.'] },
        { text: 'Tell him the money’s in a locker at the racecourse.', check: { stat: 'intelligence', dc: 340 },
          pass: [
            'He follows you all the way to Tokyo Racecourse, chatting about the weather.',
            'The officer outside the police box is directing race-day traffic in white gloves. You know her face from the trophy cabinet at Tracen. Fenomeno, two Tenno Sho, a constable now.',
            'You hand her both envelopes and say the word for extortion, which you looked up last night.',
            '~ “Hm.” She takes hold of his camera strap with one glove. “Keep it moving,” she tells the traffic, and walks him inside.',
            { do: { flags: { photoKilled: true }, m: { honor: 2, worth: 2, standing: -1, stress: -4 } } },
          ],
          fail: [
            'Halfway there he works out where you’re walking him and stops dead on the pavement.',
            'stranger: Clever girl. Page nine, then.',
            { do: PRINT_RUNS },
          ] },
      ] },
    ],
  },
  {
    id: 'luft.money.papers.photo',
    title: 'PAGE NINE', sub: 'Shūkan Raiden',
    beats: [
      'It runs on page nine of Shūkan Raiden, between a pachinko advert and a politician’s dog.',
      '~ GLASS EARS, FULL GLASS: TRACEN’S “DUCHESS” SLEEPS IT OFF',
      'They spelled your name wrong.',
      { if: ROOMMATE, then: [
        'Khan buys all eleven copies at the station kiosk and burns them on the roof one at a time, a prayer for each.',
        'khan: The goddesses forgive you. They do not forgive the magazine.',
        { do: { suspicion: { khan: 1 } }, silent: true },
      ] },
      { if: { all: [{ met: 'konig' }, { notFlag: 'oathRevoked' }] }, then: [
        '~ One mail from your sister. One word: “Seen.”',
        { do: { mail: { from: 'konig', text: 'Seen.' } }, silent: true },
      ] },
      { if: { phase: 'program' }, then: [
        'trainer: (at the rail, not looking up from the stopwatch) I read page nine.',
        'She doesn’t mention it again all week.',
        { do: { suspicion: { trainer: 1 } }, silent: true },
      ] },
      { do: { m: { stress: 4 }, flags: { glassEars: true } } },
    ],
  },
];

// ═════════════════════════ DEBT, AND THE PEOPLE WHO LEND ═════════════════════════
const DEBT = [
  {
    id: 'luft.money.loan', pool: 'outing:night', once: false, cooldown: 24, weight: 6,
    when: { all: [{ phase: ['program', 'post'] }, IN_JAPAN, { any: [{ money: { lt: 50000 } }, { meter: 'gambling', gte: 30 }, { meter: 'debt', gte: 1 }] }] },
    title: 'A FRIEND OF THE HOUSE', sub: 'The off-track betting hall, sixth floor',
    beats: [
      'A man in a good grey suit sits two seats down from you and doesn’t look at the screens once.',
      'stranger: You’re the German one. From Tracen. I see your look on this floor every weekend: short this week, sure about next week.',
      'He slides a business card along the counter. A company name that could mean anything, and a number.',
      'stranger: A hundred thousand, cash, tonight. One-thirty back. After that it’s five percent a month, which is friendly. Ask anyone.',
      { choice: [
        { text: 'Take it.', do: { m: { money: 100000, debt: 130000, gambling: 2 }, flags: { loanShark: true } },
          then: ['He counts ten notes onto the counter without looking at them either.', 'stranger: Good luck Sunday.'] },
        { text: '“And if I don’t pay?”', then: [
          'stranger: (smiling) Everybody pays.',
          { choice: [
            { text: 'Take it anyway.', do: { m: { money: 100000, debt: 130000, gambling: 2 }, flags: { loanShark: true } },
              then: ['He counts it out. You put it away before you can think about the smile.'] },
            { text: 'Leave.', do: { stats: { willpower: 3 }, m: { stress: 3 } },
              then: ['He leaves the card on the counter when he goes.'] },
          ] },
        ] },
        { text: 'Walk away.', do: { stats: { willpower: 3 } },
          then: ['You leave the card where it is. Halfway down the escalator you realise you’ve memorised the number.'] },
      ] },
    ],
  },
  {
    id: 'luft.money.debt.letter', trigger: 'turn', once: false, cooldown: 12, chance: 0.4, priority: 15, card: false,
    when: { meter: 'debt', gte: 100000 },
    title: 'STATEMENT', sub: 'Under the door',
    beats: [
      'A window envelope under the door, your name typed, the amount in red.',
      '~ BALANCE OUTSTANDING: {debt}. INTEREST ACCRUES MONTHLY AT 5%. WE THANK YOU FOR YOUR CONTINUED CUSTOM.',
      { if: { all: [ROOMMATE, { notFlag: 'debtCrane' }] }, then: [
        'Khan gets to it first. She reads it, folds it into a paper crane, and sets the crane on the shrine.',
        'khan: There. Now it’s their problem.',
        { do: { flags: { debtCrane: true } }, silent: true },
      ], else: [
        'It goes in the drawer with the others. The drawer doesn’t shut properly anymore.',
      ] },
      { do: { m: { stress: 4 } } },
    ],
  },
  {
    id: 'luft.money.debt.gate', trigger: 'turn', priority: 18,
    when: { all: [{ meter: 'debt', gte: 150000 }, { phase: ['program', 'post'] }, IN_JAPAN] },
    title: 'YOUR UNCLE', sub: 'A visitor',
    beats: [
      { if: AT_TRACEN, then: ['The guard at the main gate rings up to the dormitory. There’s a man asking for you. He says he’s your uncle.'],
        else: ['There’s a man waiting on the pavement outside your building. He tells the woman from downstairs he’s your uncle.'] },
      'You don’t have an uncle.',
      'When you come down he’s chatting about the weather. He knows when your next race is. He knows what time you finish training on Thursdays.',
      'stranger: Just passing. Thought I’d say hello. You look thin. Eating properly?',
      { choice: [
        { text: 'Give him what’s in your wallet.', do: (ctx) => { const amt = Math.max(0, Math.min(ctx.game.state.m.money, 20000)); return { m: { money: -amt, debt: -amt, stress: 4 } }; },
          then: ['He takes it without counting.', 'stranger: See you soon, niece.'] },
        { text: 'Walk past him.', check: { stat: 'willpower', dc: 320 },
          pass: ['You walk past him. Your hands don’t start shaking until you’re round the corner.', { do: { stats: { willpower: 4 }, m: { stress: 4 } } }],
          fail: ['You walk past him. He falls into step beside you for a block, talking about the weather, and then he’s gone.', { do: { m: { stress: 10 } } }] },
      ] },
    ],
  },
  {
    id: 'luft.money.fix', trigger: 'turn', priority: 22,
    when: { all: [{ meter: 'debt', gte: 200000 }, { phase: ['program', 'post'] }, IN_JAPAN] },
    title: 'A FAVOUR', sub: 'After training',
    beats: [
      { if: AT_TRACEN,
        then: ['When you come off the track there’s a man on the bench outside the main gate, sitting next to your bag as if you’d arranged to meet.'],
        else: ['When you finish your last split on the riverbank there’s a man on the bench, sitting next to your bag as if you’d arranged to meet.'] },
      { if: { flag: 'loanShark' }, then: ['It’s the grey suit from the betting hall.'], else: ['A good grey suit. You’ve never seen him before.'] },
      'stranger: Your account worries my employers. I told them you’re a good girl and you’d want to help.',
      'stranger: Your next race, you finish fourth or worse. That’s all. Half your balance goes away the same evening.',
      'stranger: You lose races all the time. Everybody does. Nobody would ever know.',
      { choice: [
        { text: 'Nod.', do: { flags: { fixAgreed: true }, m: { stress: 8, worth: -3 } },
          then: ['You can’t make yourself say it out loud.', 'stranger: Good girl.'] },
        { text: 'Refuse.', do: { m: { stress: 6 }, stats: { willpower: 5 } },
          then: ['player: I don’t lose on purpose. Find another girl.', 'stranger: (brushing off his trousers) The balance doesn’t care what you do on purpose.'] },
        { text: 'Say you’ll think about it. Then tell Hisame everything.', if: { phase: 'program' },
          do: { m: { honor: 2, standing: -2, stress: 4 }, suspicion: { trainer: 1 }, bond: { trainer: 4 } },
          then: [
            'Hisame listens without writing anything down. Then she goes pale and phones someone at the racing authority whose name she won’t tell you.',
            'You never see the grey suit again. The statements still come.',
          ] },
      ] },
    ],
  },
  {
    id: 'luft.money.fix.after', trigger: 'race_after', priority: 55, card: false,
    when: { flag: 'fixAgreed' },
    title: 'THE BALANCE',
    beats: [
      { if: { lastRace: { placeGte: 4 } }, then: [
        'You finished {place}. Whether you eased off a hundred metres out or just ran out of legs, you’ll never be sure.',
        'That evening there’s an envelope in your mailbox with nothing in it but a receipt. Your balance, halved.',
        { do: (ctx) => ({ m: { debt: -Math.floor((ctx.game.state.m.debt || 0) / 2000) * 1000, honor: -6, worth: -3, stress: 6 }, flags: { fixAgreed: false, fixThrown: true } }) },
      ], else: [
        'You finished {place}. Your legs decided before you did.',
        'The man in the grey suit is at the bus stop outside the racecourse. He looks at you for a long time, then gets on a bus going the other way.',
        'Three days later the statement has a new line on it: a penalty for “breach of arrangement.”',
        { do: { m: { debt: 50000, stress: 10, worth: 2, honor: 2 }, flags: { fixAgreed: false, fixDefied: true } } },
      ] },
    ],
  },
];

// ═════════════════════════ TICKETS (pools: bet:lost, bet:won) ═════════════════════════
const BETS = [
  {
    id: 'luft.money.bet.tin', pool: 'bet:lost', once: false, cooldown: 10, card: false,
    when: { meter: 'gambling', gte: 35 },
    title: 'THE TIN',
    beats: [
      'You keep the losing tickets in a butter-biscuit tin under the bed. You couldn’t say why.',
      'You count them tonight. You stop before you reach the bottom.',
      { do: { m: { stress: 3 } } },
    ],
  },
  {
    id: 'luft.money.bet.khan', pool: 'bet:lost', once: true, card: false,
    when: ROOMMATE,
    title: 'OFFERINGS',
    beats: [
      'Your torn tickets are taped back together and laid out in a row on Khan’s shrine, under the three goddesses, with incense burning at each end.',
      'khan: If they have to watch you pour money into a hole, they should at least see the numbers. I’m praying for the girl in race seven. She tried so hard, and you insulted her with your money.',
      { choice: [
        { text: 'Tear them up again.', do: { rivalry: { khan: 3 } },
          then: ['khan: Wonderful! More pieces, more prayers.'] },
        { text: 'Sit down next to her.', kind: true, do: { bond: { khan: 3 }, m: { gambling: -2 } },
          then: ['She doesn’t say anything for a whole minute. You didn’t know she could.'] },
      ] },
    ],
  },
  {
    id: 'luft.money.bet.window', pool: 'bet:won', once: false, cooldown: 10, card: false,
    when: { all: [{ meter: 'renown', gte: 1500 }, { age: { lt: 20 } }] },
    title: 'THE WINDOW',
    beats: [
      'The man behind the payout window counts out your money, looks up at your face, and looks back down.',
      'clerk: Good luck on Sunday, Lüft-san.',
      'You’re underage, and he sells tickets on races you run in.',
      { do: { m: { gambling: 3, stress: 2 } } },
    ],
  },
];

// ═════════════════════════ THE PAPERS (pool: race:after) ═════════════════════════
const PAPERS = [
  {
    id: 'luft.money.papers.maiden', pool: 'race:after', once: true, card: false,
    when: { lastRace: { won: true, grade: ['debut', 'maiden'] } },
    title: 'THE RESULTS PAGE',
    beats: [
      'Monday’s racing paper prints your win in the results at the back, in type so small you have to hold it to the window.',
      '~ 1. LÜFT, E. (GER) · TRACEN (WS)',
      { if: ROOMMATE, then: ['Khan cuts it out with nail scissors and tapes it over your bed. Crooked.'],
        else: ['You cut it out with nail scissors.'] },
    ],
  },
  {
    id: 'luft.money.papers.g3', pool: 'race:after', once: false, cooldown: 8, chance: 0.4, card: false,
    when: { lastRace: { won: true, grade: 'G3' } },
    title: 'THE SPORTS PAGES',
    beats: [
      { random: [
        [
          'Sports Kantō gives the {race} a paragraph on page eleven, under the boat racing.',
          '~ “Eureka Raft (Germany) took Sunday’s feature. Raft, who reportedly has a sensitivity to noise, was seen covering her ears in the paddock.”',
          'Raft.',
        ],
        [
          'The racing paper gives the {race} four lines and a photograph the size of a stamp. You’re a grey smudge with your mouth shut, a length clear.',
          { when: ROOMMATE, text: 'By evening the stamp is on Khan’s shrine, between the second goddess and the third.' },
        ],
        [
          'A paper in Chiba runs the {race} result with somebody else’s photo. The girl in the picture is smiling. She looks nice.',
        ],
      ] },
    ],
  },
  {
    id: 'luft.money.papers.g2', pool: 'race:after', once: true, chance: 0.7, card: false,
    when: { lastRace: { won: true, grade: 'G2' } },
    title: 'THE TUESDAY COLUMN',
    beats: [
      'The racing paper’s Tuesday column is by a retired trainer who signs himself “Old Rail.” This week it’s about you.',
      '~ “Lüft doesn’t outrun a field so much as slow it down, the old Königsstätten way. Watch the girls around her over the last six hundred metres. They run like somebody has a hand on their collar. Her sister does it from the front, and better. For now.”',
      'You read “for now” about forty times.',
    ],
  },
  {
    id: 'luft.money.papers.g2b', pool: 'race:after', once: false, cooldown: 8, chance: 0.45, card: false,
    when: { all: [{ lastRace: { won: true, grade: 'G2' } }, { seen: 'luft.money.papers.g2' }] },
    title: 'THE TUESDAY COLUMN',
    beats: [
      { random: [
        [
          'Old Rail again, three paragraphs on the {race}. Most of it is about your left hand at the turn.',
          '~ “Still lazy. Still wins.”',
          'You start holding your left hand differently in the shower, which helps no one.',
        ],
        [
          'Old Rail has drawn a diagram of your last six hundred metres in the {race}, with arrows. One arrow is labelled “here she makes them tired.”',
          'You cut it out. It’s more accurate than anything Hisame has drawn for you, and you will never tell her that.',
        ],
        [
          'This week Old Rail writes about a dirt sprinter from Kyushu and mentions you once, in brackets, as “the German, who is getting good.”',
          'Brackets. You’ll take brackets.',
        ],
      ] },
    ],
  },
  {
    id: 'luft.money.papers.nickname', pool: 'race:after', once: true, chance: 0.5, card: false,
    when: { all: [{ lastRace: { won: true, grade: ['G2', 'G3'] } }, { trait: 'hyperacusis' }] },
    title: 'GLASS EARS',
    beats: [
      'A sports daily you’ve never heard of has a name for you.',
      '~ GLASS EARS HOLDS ON',
      'Garasu no mimi. A boxer’s glass jaw, moved up a few inches. By Wednesday two other papers are using it.',
      { if: ROOMMATE, then: [
        'khan: Glass! They mean you’re precious, cutie. Glass costs a fortune.',
        'player: They mean I break.',
        'khan: Then make them eat it. Glass is terrible to eat.',
      ] },
      { do: { m: { stress: 3 }, flags: { glassEars: true } } },
    ],
  },
  {
    id: 'luft.money.papers.g1', pool: 'race:after', once: false, cooldown: 6, chance: 0.85, priority: 1, card: false,
    when: { lastRace: { won: true, grade: 'G1' } },
    title: 'THE FRONT PAGE',
    beats: [
      'Monday’s racing paper gives you the front page, above the fold and below it.',
      { if: { trait: 'silence' }, then: ['~ THE SILENT DUCHESS'],
        else: [{ if: { flag: 'glassEars' }, then: ['~ GLASS EARS, IRON NERVE'], else: ['~ THE DUCHESS'] }] },
      { random: [
        ['Under the headline, the {race} result in numbers the size of your thumb. The photo is from the last fifty metres. Your eyes are shut.'],
        ['The photo is from the gate, not the finish: you, the doors just open, jaw clenched so hard the halftone shows every tendon in your neck.'],
        ['The photo is of you after the line with both hands over your ears and the whole stand on its feet behind you. The caption says you were overcome with emotion. You were trying not to be sick.'],
      ] },
      { if: { lastRace: { beat: 'konig' } }, then: ['König is in it too, a length back, looking at the back of your head. Page two runs that part twice the size.'] },
      { if: ROOMMATE, then: ['Khan buys every copy at the station kiosk, then goes back an hour later because they’ve restocked.'] },
    ],
  },
  {
    id: 'luft.money.papers.germany', pool: 'race:after', once: false, cooldown: 8, chance: 0.7, card: false,
    when: { lastRace: { won: true, intl: true } },
    title: 'THE MUNICH PAPERS',
    beats: [
      'A Munich tabloid puts your face on page three, under letters four centimetres high.',
      '~ DIE VERSTOSSENE GEWINNT',
      'The outcast wins. They’ve been saving that word since the codex.',
      { if: { hail: 'house' }, then: ['The house bulletin lists your result on the same page as everyone else’s, in the same size type, as if you had never been away.'],
        else: ['The Königsstätten house bulletin lists every knight’s results that week. Yours isn’t there.'] },
    ],
  },
  {
    id: 'luft.money.papers.sisters', pool: 'race:after', once: true, chance: 0.6, card: false,
    when: { lastRace: { won: true, beat: 'konig' } },
    title: 'SISTERS',
    beats: [
      'The sports dailies have worked out that you and König share a father. They haven’t worked out anything else, so they make it up.',
      '~ One says you haven’t spoken in four years. Another prints a photo of the two of you that turns out to be two other girls.',
      { if: { bond: 'konig', gte: 40 }, then: [
        '~ A mail from your sister that evening. One word: “Wrong.”',
        { do: { mail: { from: 'konig', text: 'Wrong.' } }, silent: true },
      ] },
    ],
  },
  {
    id: 'luft.money.papers.cruel', pool: 'race:after', once: false, cooldown: 6, chance: 0.5, card: false,
    when: { lastRace: { graded: true, placeGte: 8 } },
    title: 'THE RAIL',
    beats: [
      { random: [
        [
          'Shūkan Raiden’s racing page runs a column of one-line verdicts. Yours:',
          { if: { flag: 'glassEars' }, then: ['~ “Glass Ears: shattered, again.”'],
            else: [{ if: { trait: 'hyperacusis' }, then: ['~ “Lüft heard the gate. So did everyone watching her hear it.”'],
              else: ['~ “Lüft: another German import that doesn’t travel.”'] }] },
        ],
        ['~ “The Duchess,” says the Sunday column, “is starting to look like a title somebody gave her as a joke.”'],
        ['The racing paper doesn’t mention you at all. Your name is in the results table, near the bottom, spelled right for once.'],
      ] },
      { do: { m: { stress: 4 } } },
    ],
  },
  {
    id: 'luft.money.papers.gate', pool: 'race:after', once: true, chance: 0.5, card: false,
    when: { all: [{ fn: (ctx) => (ctx.lastRace?.overwhelmed || 0) > 0 }, { lastRace: { won: false } }, { trait: 'hyperacusis' }] },
    title: 'THE LONG LENS',
    beats: [
      'Someone at the racing paper had a long lens on the gates.',
      'The photo runs on page two. The gates are open and every other runner is already gone. You’re a full stride behind with your head turned away from the noise, the way you’d flinch from a slap.',
      { if: { seen: 'luft.therapy.first' }, then: ['Dr. Ono asks if she can pin it up in the clinic. You say no. A week later you say yes.'],
        else: ['You turn the page. Then you turn it back.'] },
      { do: { m: { stress: 3 } } },
    ],
  },
  {
    id: 'luft.money.papers.gate2', pool: 'race:after', once: false, cooldown: 16, chance: 0.3, card: false,
    when: { all: [{ fn: (ctx) => (ctx.lastRace?.overwhelmed || 0) > 0 }, { lastRace: { won: false } }, { trait: 'hyperacusis' }, { seen: 'luft.money.papers.gate' }] },
    title: 'THE FORM GUIDE',
    beats: [
      { random: [
        ['The form guide has started putting a small symbol next to your name, the one it uses for runners who are slow out of the gate. Somebody at the paper thinks that’s funny.'],
        ['A tipster on the racing page: “Lüft will be a price again. Lay her at the start, back her at the furlong pole, if she’s still in it.”'],
        ['The racing paper prints the sectional times. Your first furlong is the slowest in the field by a distance. Nobody needed to print that, and they did it in bold.'],
      ] },
      { do: { m: { stress: 2 } } },
    ],
  },
];

// ═════════════════════════ FIRST DAYS WITH THE SHOP UPGRADES ═════════════════════════
const SHOP = [
  {
    id: 'luft.money.shop.earplugs', trigger: 'turn', priority: 12, card: false,
    when: { all: [{ owned: 'earplugs' }, IN_JAPAN] },
    title: 'IMPRESSIONS', sub: 'The audiology clinic, Shinjuku',
    beats: [
      'The technician has cold hands and no small talk. “Head still. This will be cold, then very quiet, then warm. Don’t panic at the quiet part.”',
      'She fills each ear with soft blue putty from a syringe, and the world goes under water: your heartbeat, your jaw creaking when you swallow, and nothing else.',
      '--',
      'A week later the plugs come back in a little tin: two pink curls of silicone with a filter in each, the exact shape of the inside of your ears.',
      '“They take off the top and leave the middle,” she says. “You’ll still hear everything, without the edges. And don’t sleep in them. Your tolerance has to keep building.”',
      'You walk out into Shinjuku at rush hour.',
      { when: { trait: 'hyperacusis' }, text: '~ Trains, car horns, the crossing chime, ten thousand pairs of shoes. All of it is there, and none of it cuts.' },
      { do: { m: { stress: -6, worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.shop.panels', trigger: 'turn', priority: 12, card: false,
    when: { owned: 'panels' },
    title: 'GREY FOAM',
    beats: [
      'The panels come in a box taller than you: grey foam cut into little pyramids, smelling like a new car.',
      { if: { all: [ROOMMATE, AT_TRACEN] }, then: [
        'Khan holds them against the wall while you tape, standing on her bed the way she was the day you arrived.',
        'khan: What are they for? Is it me? It’s me.',
        'player: It’s the corridor.',
        'She tests them with one beat of the hand drum. They don’t help at all. She’s on your side of them.',
        'khan: Ha! They can’t keep me out, cutie. I live here.',
      ] },
      { if: AT_TRACEN, then: [
        'That night the corridor goes away. The doors stop, and so does the girl down the hall who cries into her keitai at one in the morning.',
        'The radiator still knocks. You find you don’t mind the radiator.',
      ], else: [{ if: { hail: 'house' }, then: [
        'That night the corridor goes away, squires and steel soles and all.',
        'The two bells still get through at half past four. You find you don’t mind the bells.',
      ], else: [
        'That night the street goes away, and so does whatever the neighbours watch at full volume until two.',
        'The fridge still hums. You find you don’t mind the fridge.',
      ] }] },
      { do: { m: { stress: -5, energy: 5 } } },
    ],
  },
  {
    id: 'luft.money.shop.shoes', trigger: 'turn', priority: 12, card: false,
    when: { all: [{ owned: 'shoes' }, IN_JAPAN] },
    title: 'THE LAST', sub: 'A cobbler in Asakusa',
    beats: [
      'The cobbler is eighty if he’s a day. He traces your feet on brown paper with a carpenter’s pencil and doesn’t say a word for twenty minutes.',
      'Then he turns your old boots over and looks at the heels.',
      '~ “You’ve run in steel. Your heel comes down like it’s expecting stone.”',
      'player: Not anymore.',
      '~ “No steel, then.” He writes something on the paper. “Quiet soles. For you, quiet soles.”',
      'Six weeks later they come in a box full of tissue paper. The first time you run in them on the outer track, you can’t hear your own feet.',
      { when: { trait: 'hyperacusis' }, text: 'You stop halfway down the back straight to check they’re still there.' },
      { do: { stats: { speed: 3 }, m: { stress: -3 } } },
    ],
  },
];

// ═════════════════════════ DIARY AND THE VOICE ═════════════════════════
const DIARY = [
  { id: 'money.debt', priority: 1, cooldown: 12, when: { meter: 'debt', gte: 100000 },
    text: [
      'I owe {debt}. I wrote it on the inside of my wrist in biro so I’d stop pretending. It came off in the shower, mostly.',
      'Another statement came and I didn’t open it, I know what it says, it says more than last time.',
    ] },
  { id: 'money.home', cooldown: 30, when: { flag: 'sentHomeTotal', gte: 100000 },
    text: 'Sent money to Ibaraki again. I don’t even know what it’s for, sorry or thank you or what. Grandmother will write back about the weather either way.' },
  { id: 'money.grandfather', once: true, priority: 2, when: { flag: 'grandfatherWrote' },
    text: '“The roof is done. Come and look at it.” Nine words. I’ve counted them more times than the stairs.' },
  { id: 'money.photo', once: true, priority: 2, when: { flag: 'photoPrinted' },
    text: 'Page nine. I bought one copy at a kiosk where nobody knew me and read it on the platform. They got my age wrong too.' },
  { id: 'money.fix', once: true, priority: 3, when: { flag: 'fixThrown' },
    text: 'I watched the replay in the electronics shop window nine times. I can’t tell if I eased off. The man in the grey suit could.' },
];

const VOICE = [
  { text: 'She means his face. She always will.', after: ['grandmother'] },
  { text: 'She’s being polite. They were always polite.', after: ['grandmother'], when: { meter: 'worth', lt: 35 } },
  { text: 'Our daughter’s shame. Go on, old man. You’re thinking it.', after: ['grandfather'] },
  { text: 'Everybody pays. He’s right about that much.', after: ['stranger'], when: { flag: 'loanShark' } },
];

export default {
  events: [...LETTERS, ...CALLS, ...RENT, ...PHOTO, ...DEBT, ...BETS, ...PAPERS, ...SHOP],
  castLife: {},
  giftLines: {},
  chatter: {},
  crises: [],
  diary: DIARY,
  voice: VOICE,
  dates: [],
};
