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
const ZODIAC = { 2002: 'Umamusume', 2003: 'sheep', 2004: 'monkey', 2005: 'rooster', 2006: 'dog', 2007: 'boar', 2008: 'rat' };

// What her grandparents send back when the debt men ring the house: part of what she sent them.
const bailout = (s) => Math.min(s.m.debt || 0, Math.max(30000, Math.floor(((s.flags.sentHomeTotal || 0) * 0.6) / 1000) * 1000));

// ═════════════════════════ LETTERS FROM IBARAKI (pool: home:letter) ═════════════════════════
const LETTERS = [
  {
    id: 'luft.money.home.first', pool: 'home:letter', once: true, priority: 5, card: false,
    title: 'A LETTER FROM IBARAKI', sub: 'Your grandmother’s hand',
    beats: [
      'The envelope says “Eureka-san” in pencil, pressed so hard you can feel the letters through the back.',
      'Your grandmother writes it all in hiragana, the simple alphabet small children learn first, because she doesn’t know how much you can read. You can read all of it, and it makes your throat go tight anyway.',
      '~ “The money arrived. It was not necessary. We used some for the roof over the kitchen, which has leaked since the typhoon. Please eat properly. It is cold here.”',
      'Nothing from your grandfather. Not even his name, and you hate how hard you looked.',
      { choice: [
        { text: 'Write back.', req: { meter: 'worth', gte: 30 }, lockText: 'Anything you write will sound like begging. Don’t.',
          do: { m: { stress: -3, worth: 1 } },
          then: ['You write about the weather, because she wrote about the weather. It takes an hour and fills half a page, and you seal it before you can tear it up.'] },
        { text: 'Put it in the desk drawer.', do: { m: { stress: -2 } },
          then: ['~ You take it out again after lights-out and read it by the light of your keitai.'] },
      ] },
    ],
  },
  {
    id: 'luft.money.home.imo', pool: 'home:letter', once: true, card: false,
    when: { month: [11, 12, 1, 2] },
    title: 'A PARCEL', sub: 'Ibaraki · winter',
    beats: [
      'A cardboard box tied with string. Inside, wrapped in newspaper, are flat amber strips of hoshi-imo, dried sweet potato, chewy and sweet, the kind every house on that coast dries on racks through the winter.',
      '~ “From the racks behind the house. Your grandfather turned them every morning. He said to send them, and not to tell you he said so.”',
      { if: ROOMMATE, then: [
        'Khan has three of them out of the box before you can close it.',
        'khan: A sacred potato! Your grandfather is a saint. I’ll fast tomorrow for his knees.',
        'player: Dude.',
        'khan: What? Old knees need it. Can I have another?',
        'player: No. He sent those to me.',
        'khan: And you’ll share, you stingy little duchess! I’m writing him a thank-you letter. In Mongolian!',
      ] },
      { do: { m: { stress: -3, worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.home.natto', pool: 'home:letter', once: true, card: false,
    title: 'A PARCEL', sub: 'Mito',
    beats: [
      'This box is taped shut six times over, and it smells anyway.',
      'Natto from Mito, still in the straw. Natto is fermented soybeans, sticky and stringy, and it stinks. Twelve bundles, and your grandmother has dated every one so you’ll eat them in order.',
      { if: ROOMMATE, then: [
        'Khan opens one, breathes in, and has to sit down.',
        'khan: You eat this? On purpose? Goddesses. In the lowest hell, heathens eat this forever, with no rice. Your grandmother is a monster, and I respect her so much.',
        'By the end of the week she’s eating it every morning, stirred up with honey.',
        'player: That’s disgusting, Khan.',
        'khan: It’s divine! Tell your grandmother a Mongolian approves!',
      ], else: [
        'You eat it at the window with plain rice, the way your grandfather ate it every morning without looking at you, and you miss that silent kitchen so much it scares you.',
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
      'The prefectural paper, sports page, bottom corner. Three lines about the {race}, with your name in katakana, the spiky letters used for foreign words. It looks like someone else’s.',
      '~ “Mrs. Aoki from the fish shop brought this round. She asked if it was you. Your grandfather said yes before I could.”',
      'Somebody has underlined your name in red pencil. There is one red pencil in that house, and it lives behind your grandfather’s ear.',
      'He’s proud of you. You don’t know what to do with that.',
      { do: { m: { worth: 2, stress: -2 } } },
    ],
  },
  {
    id: 'luft.money.home.grandfather', pool: 'home:letter', once: true, priority: 3,
    when: { flag: 'sentHomeTotal', gte: 300000 },
    title: 'ONE LINE', sub: 'Ibaraki',
    beats: [
      'Your grandmother’s letter runs to two pages this time: the rain, and the neighbor’s new car, which is too wide for the lane.',
      'At the bottom of the second page, in brush and ink, in a much heavier hand:',
      '~ “The roof is done. Come and look at it.”',
      'It isn’t signed. Nobody else in that house writes with a brush.',
      'You read it standing up. Then you sit down on the floor and read it again. He has never asked you for anything, and now he’s asking you to come home, and you’re crying before you can stop it.',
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
      'So they knew. All those nights you thought you were being quiet, they were lying awake listening to the cabinet door, and they never said a word.',
      { if: { meter: 'alcohol', gte: 60 }, then: [
        'There’s a can on your desk, half full. You pour it down the sink and then stand there breathing it in, and you hate that part.',
        { do: { m: { alcohol: -3, stress: 2 } } },
      ], else: [{ do: { m: { worth: 1, stress: -2 } } }] },
    ],
  },
  {
    id: 'luft.money.home.village', pool: 'home:letter', once: false, cooldown: 12, card: false,
    title: 'NEWS FROM THE COAST',
    beats: [
      'Your grandmother’s letters are never about anything. This one is about the village.',
      { if: { flag: 'coping', eq: 'market' }, then: ['~ “Old Sakuma at the fish market asked after you. He says you were the only young one who ever shouted back at him. I don’t know if that is a compliment.”', 'You remember him: seventy-something, rubber boots to the knee, up on a crate under the tin roof at four in the morning, yelling the price of every box of sardines, and in between, “Nobody buys a whisper!” Every word of it hurt. By the second month you were yelling back at him, because it hurt less than flinching, and he laughed every time.', 'It’s weird, but you miss him.'] },
      { if: { all: [{ flag: 'coping', eq: 'beach' }, IN_JAPAN] }, then: ['~ “The Endō boy says someone is running on the beach at three in the morning again. I told him it can’t be you, because you are in Tokyo. I am writing it down anyway, in case you want to know.”'] },
      { random: [
        ['~ “The festival was small this year. There weren’t enough young men to carry the portable shrine, so the old men carried it, your grandfather on one corner. Slowly.”'],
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
      'Something stiff in the envelope. A square photograph, the colors gone orange.',
      'A small girl on a sea wall with both arms locked around a black dog bigger than she is, scowling at whoever has the camera.',
      '~ On the back, in your grandmother’s pencil: “Eureka, four years old. She would not let go of the dog.”',
      '~ Under it, in brush: “Kuro.”',
      'Kuro means black. You don’t remember the dog at all, only the wall, and being carried off it, kicking, and they kept this picture of you all this time.',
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
        return [`A nengajō, the printed New Year card every family buys by the stack at the post office. A cartoon ${ZODIAC[yr] || 'animal'} for ${yr}, and the printed greeting: “Happy New Year. Thank you for your kindness in the past year.”`];
      },
      '~ Under the print, your grandmother has added a line of her own: “We made ozōni on the first. There was enough for three.”',
      'Ozōni is the New Year soup, rice cakes in broth, and there are only two of them in that house.',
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
      '~ “If it is too loud where you are, your room is still here. It is very quiet. Nothing happens in it at all. You can come and sleep in it. Nobody will ask you anything.”',
      { do: { m: { stress: -4, worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.home.plain', pool: 'home:letter', once: false, weight: 4, card: false,
    title: 'A LETTER FROM IBARAKI',
    beats: [
      { random: [
        ['~ “The money arrived. Thank you. It rained all week. Please wear a coat.”'],
        ['~ “Received, with thanks. Your grandfather has a cold and is very bad at having it.”'],
        ['A postcard this time: the lighthouse at the end of the harbor. On the back, in pencil, “Arrived. Eat.”'],
      ] },
      { do: { m: { stress: -2 } } },
    ],
  },
  // The debt men find the house. Her grandparents send back what she sent them.
  {
    id: 'luft.money.home.bailout', trigger: 'turn', priority: 30,
    when: { all: [{ flag: 'homeSavings' }, { meter: 'debt', gte: 150000 }] },
    title: 'REGISTERED MAIL', sub: 'Ibaraki',
    beats: [
      'A registered letter. You sign for it at the post office and show the clerk your alien registration card.',
      '~ “A man telephoned the house on Tuesday asking for you. He was very polite. Your grandfather asked him how much, and he told us. Then your grandfather put on his good coat and went to the post office.”',
      'Some stranger said your name and a number to your grandfather, and you want to be sick.',
      '~ “This is from the post office account. It is your money. It always was. Don’t be ashamed. Be careful.”',
      (ctx) => [`Folded inside is a postal money order for ${yen(bailout(ctx.game.state))}.`],
      { choice: [
        { text: 'Cash it. Pay them off.', do: (ctx) => ({ m: { debt: -bailout(ctx.game.state), worth: -2, stress: -8 } }),
          then: ['You can’t look at the clerk while she counts it out, every note something you sent home to say sorry.'] },
        { text: 'Send it back.', do: { m: { stress: 4, worth: 1 } },
          then: ['You put it in a new envelope with one line: “I’ll fix it myself.”', 'All the way home you try to work out how, and nothing comes.'] },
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
      'You push a phone card into the green payphone, a thousand yen of talk from the kiosk, and dial a number you didn’t know you remembered.',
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
      'player: I know. I just… wanted to hear you.',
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
      'In all the months you lived in that house, you never heard him raise his voice, and now he’s bellowing for Baa-san, his name for your grandmother, because it’s you.',
      'He sets the receiver down on the shelf. You listen to him not walk away.',
      'grandmother: (out of breath) Eureka? What’s wrong?',
      'player: Nothing. I just called.',
      'grandmother: Oh. Good! Then tell me what you ate.',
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
      'You’ve never called her that, the little-kid word for grandma. It just slips out.',
      'grandmother: You sound the way you sounded on the kitchen floor.',
      '~ The cabinet door hanging open, the tiles cold on your cheek, her slippers next to your face, and your grandfather in the doorway behind her, saying nothing at all.',
      { choice: [
        { text: 'Tell her you’re fine.', do: { lied: 'grandmother', m: { stress: 3 } },
          then: ['grandmother: All right.', 'She says it the way she said “You have his face.” She doesn’t believe you. Then she asks about the weather, and you let her.'] },
        { text: 'Tell her the truth.', req: { meter: 'worth', gte: 25 }, lockText: 'Not like this. Not down a phone line, to her.',
          do: { m: { worth: 2, stress: -2 } },
          then: ['player: I’m not fine. It’s so loud here, all the time. And it helps, the drinking. It turns it down. I know, okay? I know.', 'grandmother: I know it helps. That’s the trouble with it.', 'She talks about nothing, the tide and the neighbor’s cat, until the card runs out, and you let her.'] },
        { text: 'Hang up.', do: { m: { stress: 4 } },
          then: ['You put the receiver back very gently.'] },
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
          'grandmother: He won’t tell me what he said. Mr. Ishida says he stood up with half his hair cut.',
          'A hand over the receiver and some muffled arguing, then a different breath on the line.',
          'grandfather: Fast.',
          'He gives the phone back before you can answer.',
          'player: Wait, Ojii-san–',
          'grandmother: He’s gone out to the shed. He’s all red!',
        ],
        [
          'grandmother: Your grandfather has started buying the racing paper. He reads it at the table and pretends it’s the crossword.',
          'grandmother: He has never done a crossword in his life. He cuts your name out and keeps it in the shed.',
          'player: Seriously?',
          'grandmother: Don’t tell him I told you. He’d stop.',
        ],
        [
          'grandmother: The Endōs want your autograph for their grandson. Your grandfather told them you were much too busy.',
          'grandmother: Then he asked me to ask you. For the grandson. He was very clear about that.',
          'player: Tell him okay. Tell him I’ll sign it.',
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
      'Under the hiss of the line you can: the sea going at the wall two streets away, the same heavy sound over and over, loud the same way every time.',
      { if: { flag: 'coping', eq: 'beach' }, then: ['It’s the sound you ran to at three in the morning, every night, for months.'] },
      'grandmother: Wait.',
      'You hear a window slide open. She holds the receiver out into the storm for a whole minute while your card counts down.',
      'player: …I heard it.',
      'grandmother: Good. Wait there, I need a towel.',
      { do: { m: { stress: -3, adaptation: 1 } } },
    ],
  },
  {
    id: 'luft.money.call.whisper', pool: 'call:home', once: true, card: false,
    when: { trait: 'hyperacusis' },
    title: 'IBARAKI, LONG DISTANCE',
    beats: [
      'grandmother: Your grandfather is asleep. I’ll talk like this.',
      'She whispers the whole call.',
      'grandmother: Is this better? For your ears?',
      'Nobody in that house ever asked about your ears, and here she is, whispering down a phone line so it won’t hurt.',
      { choice: [
        { text: '“It’s better.”', kind: true, do: { m: { worth: 2 } },
          then: ['grandmother: Then I’ll always talk like this.'] },
        { text: 'You can’t answer. You nod at the payphone.',
          then: ['The line hisses.', 'grandmother: I’ll take that as a yes.'] },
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
      'player: W-What? It’s for you. That’s why I send it.',
      'grandmother: Your grandfather says a girl alone in a foreign country should have money of her own. He says it like he knows.',
      { choice: [
        { text: 'Argue.', then: ['You argue. She lets you get all the way to the end.', 'grandmother: It’s raining here. Did I say?'] },
        { text: 'Say thank you.', req: { meter: 'worth', gte: 35 }, lockText: 'Thank her and you’re keeping it. You can’t keep it.', do: { m: { worth: 3 } },
          then: ['player: Thank you.', 'grandmother: Hm.', 'You can hear her smiling down the line, and it’s the best sound you’ve heard all month.'] },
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
    title: 'THE PURSE', sub: 'The changing rooms',
    beats: [
      'Hisame finds you by the lockers with the result slip and does the sum before you can.',
      'trainer: Don’t look at the number on the board. Look at this one.',
      'Her pen has circled a figure at the bottom. It’s a fifth of the other one.',
      'trainer: The Program keeps eighty percent. Room, board, the physio, the travel, me. It was in what you signed.',
      'player: I signed that on no sleep. I didn’t read a word of it.',
      'trainer: The Director told me. She says you signed it very fast, kid.',
      { choice: [
        { text: '“Eighty percent is robbery.”', do: { stats: { willpower: 3 } },
          then: ['trainer: Probably. Win bigger ones. A fifth of a G1 buys a lot of rice.'] },
        { text: '“Where does it go?”', do: { stats: { intelligence: 3 } },
          then: ['trainer: Some of it to the girl from Lyon’s surgeon, I expect.'] },
        { text: 'Fold the slip into your pocket.', do: { m: { stress: -2 } } },
      ] },
      'trainer: After you graduate you keep all of it. Then you find out what rent is. Go cool down.',
    ],
  },
  {
    id: 'luft.money.rent', trigger: 'turn', priority: 70, card: false,
    when: { phase: 'post' },
    title: 'THE FIRST OF THE MONTH',
    beats: [
      { if: { hail: 'house' }, then: [
        'A typed sheet on house paper from the bursar of the Institute, the house’s school in Bavaria. A racer of the house is housed and fed by the house, and paid a stipend on the first of every month.',
        '~ At the bottom, in his own hand: “Conduct unbecoming may be deducted.”',
      ] },
      { if: { hail: 'tracen' }, then: [
        'A form from the Tracen housing office. Alumnae who stay on keep their room rent-free, as long as they help with the juniors. Cleaning and “breakages” still come out of the stipend.',
        'You sign it on the windowsill. The purse is all yours now.',
      ] },
      { if: { hail: 'free' }, then: [
        'The flat is one room over a laundromat in Fuchū. Ninety thousand yen a month, two months’ deposit, and key money on top, a gift to the landlord that you never get back.',
        { when: { trait: 'hyperacusis' }, text: 'The dryers downstairs run until midnight. You can hear every button on every jacket going round.' },
        { if: { all: [{ flag: 'khanFollowed', eq: 'free' }, { notFlag: 'khanLeft' }] }, then: [
          'Khan pays her half on the first, mostly in coins.',
        ] },
      ] },
      { if: { status: 'solo' }, then: [
        'The room above the noodle shop is seventy thousand yen a month, paid to Mrs. Kanda, who owns the shop and the building.',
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
          'You give her everything in your wallet, down to the coins. She counts it twice, in front of you and the whole counter.',
        ],
        [
          'Mrs. Kanda doesn’t say anything about the rent. She puts your bowl of noodles down in front of you with no egg in it.',
          'Everybody else at the counter has an egg.',
        ],
        [
          'Her nephew is eating at the counter today. He asks his aunt how big the room upstairs is.',
        ],
      ] }] },
      { if: { hail: 'free' }, then: [{ random: [
        [
          'The rental agency has taped a notice to your door at eye height, where the whole corridor can read it.',
          '~ ARREARS. PLEASE CONTACT THE OFFICE.',
        ],
        [
          'The rental agency leaves three messages on your keitai, each one politer than the last.',
        ],
      ] }] },
      '~ Whatever you can’t cover goes on the books tonight, at five percent a month.',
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
      { if: AT_TRACEN, then: ['A photographer is waiting for you outside the academy gate with an envelope.'],
        else: ['A photographer is waiting for you outside your building with an envelope.'] },
      'stranger: Lüft-san. Two minutes. You’ll want to see this before anyone else does.',
      'Inside the envelope is a black-and-white print. You, asleep on the curb outside a konbini in Fuchū, in your racing jacket, a can still in your hand.',
      'player: …Fuck.',
      'stranger: Shūkan Raiden pays fifty thousand for something like this. I thought I’d give you the chance to outbid them. A hundred and fifty, negatives included. Friday.',
      '~ Shūkan Raiden is a gossip weekly, scandals and swimsuits, on every station kiosk.',
      { if: { trait: 'hyperacusis' }, then: [
        'He tries to light a cigarette while you look. The lighter won’t catch.',
        '!! The lighter clicks again and again in his cupped hands.',
      ] },
      'player: You followed me.',
      'stranger: It’s my job, Lüft-san. You made it easy.',
      { prompt: 'What do you do?', choice: [
        { text: 'Pay him. ¥150,000.', req: { money: { gte: 150000 } }, lockText: 'Needs ¥150,000.',
          do: { m: { money: -150000, stress: 4 }, add: { photoPaid: 1 }, queue: { id: 'luft.money.photo2', in: 8 } },
          then: [
            'You bring it on Friday in a bank envelope, straight from the konbini ATM. He counts it right there on the sidewalk, licking his thumb between notes.',
            'stranger: Pleasure. Stay out of trouble, Duchess.',
            'He hands you a strip of negatives. That night you burn them in the washroom sink.',
          ] },
        { text: '“Print it.”', do: PRINT_RUNS,
          then: ['player: Print it. I hope they spell my name right.', 'stranger: Suit yourself. Out Thursday.'] },
        { text: 'Bluff. “My family has lawyers in Tokyo.”', check: { stat: 'charisma', dc: 380 },
          pass: [
            'You say it in the voice your sister uses on squires. You didn’t know you had it.',
            'He looks at you, then at the print, doing sums.',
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
            'You put the envelope on her desk. She looks at the print and says nothing, and keeps saying nothing.',
            'trainer: ...Right.',
            'She makes two phone calls with the door shut. By evening the photographer has a letter from the Program’s lawyers, and you have a form to fill in every week about how much you drink.',
            'trainer: Next time, come to me before you’re asleep on a curb, kid.',
          ] },
        { text: 'Call Man O’ War.', if: { all: [{ met: 'manowar' }, { calYear: { lte: 2004 } }] }, req: { bond: 'manowar', gte: 30 }, lockText: 'Needs Bond: Man O’ War 30+.',
          do: { bond: { manowar: 4 }, add: { mowNews: 1 }, flags: { photoKilled: true } },
          then: [
            'manowar: Wait. Somebody PHOTOGRAPHED you DRUNK? Bavaria! That’s literally the most interesting thing you’ve ever done!',
            'player: Can you help or not?',
            'manowar: Holy shit. Okay! Give me your phone.',
            'She rings the editor of Shūkan Raiden from your keitai, on speaker, and offers him an exclusive instead: an interview with her, any question he likes.',
            'He takes it. Her interview runs that week, and your picture never does.',
            'manowar: You owe me, Bavaria! Something fun. I’ll know if it’s boring.',
          ] },
      ] },
    ],
  },
  {
    id: 'luft.money.photo2',
    when: { flag: 'photoPaid', gte: 1 },
    title: 'ANOTHER PRINT',
    beats: [
      'The photographer is back, waiting in the same spot.',
      'stranger: Funny thing about negatives. You can print a copy before you hand them over.',
      'Another envelope. The same curb from a different angle. Your mouth’s open in this one, and there’s drool.',
      'stranger: Two hundred this time.',
      'player: You said negatives included.',
      'stranger: And I gave you negatives!',
      { choice: [
        { text: 'Pay him again. ¥200,000.', req: { money: { gte: 200000 } }, lockText: 'Needs ¥200,000.',
          do: { m: { money: -200000, stress: 6, worth: -2 }, add: { photoPaid: 1 } },
          then: ['He counts it slower this time.', 'He doesn’t give you any negatives, and he doesn’t pretend to. You walk home knowing he’ll be back.'] },
        { text: '“Print it.”', do: { ...PRINT_RUNS, m: { standing: -5, honor: -4, stress: 8 } },
          then: ['player: Print it. Spend my hundred and fifty on something nice, you fucking leech.'] },
        { text: 'Tell him the money’s in a locker at the racecourse.', check: { stat: 'intelligence', dc: 340 },
          pass: [
            'He follows you all the way to Tokyo Racecourse, chatting about the weather.',
            'The officer outside the kōban, the little police box by the gate, is Fenomeno. You know her face from the trophy cabinet at Tracen. She won two Tennō Shō, and now she’s a cop.',
            'You hand her both envelopes and say the word for extortion, kyōkatsu, which you looked up last night.',
            'She looks at the prints, then at him, and walks him inside by his camera strap.',
            { do: { flags: { photoKilled: true }, m: { honor: 2, worth: 2, standing: -1, stress: -4 } } },
          ],
          fail: [
            'Halfway there he works out where you’re walking him and stops dead on the sidewalk.',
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
      'It runs on page nine of Shūkan Raiden, next to an ad for a pachinko parlor.',
      '~ GLASS EARS, FULL GLASS: THE “DUCHESS” SLEEPS IT OFF',
      'They spelled your name wrong. Anyone at any kiosk in Tokyo can buy you asleep on a curb for three hundred yen.',
      { if: ROOMMATE, then: [
        'Khan buys all eleven copies at the station kiosk and throws them out.',
        'khan: The goddesses forgive you, my sorry little duchess. They do NOT forgive the magazine! I want the man with the camera bloodlet for sacrifice. And you and I are going to talk about why you were asleep on a curb.',
        { do: { suspicion: { khan: 1 } }, silent: true },
      ] },
      { if: { all: [{ met: 'konig' }, { notFlag: 'oathRevoked' }] }, then: [
        '~ One mail from your sister. One word: “Seen.”',
        { do: { mail: { from: 'konig', text: 'Seen.' } }, silent: true },
        'She saw it, and she wants you to know she saw it, and you want to crawl under the bed and live there.',
      ] },
      { if: { phase: 'program' }, then: [
        'trainer: (at the rail, not looking up from the stopwatch) I read page nine.',
        'She doesn’t mention it again all week, and you spend the week waiting for her to.',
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
      '~ The off-track betting hall is a building by the station full of TV screens and ticket machines, where you can bet on any race in Japan. Every finish, the whole floor howls at once, and your ears ring for a minute after.',
      'A man in a good gray suit sits two seats down from you and doesn’t look at the screens once.',
      'stranger: You’re the German one. From Tracen. I see your look on this floor every weekend: short this week, sure about next week.',
      'He slides a business card along the counter: a company name that could mean anything, and a keitai number.',
      'stranger: A hundred thousand, cash, tonight. One-thirty back. After that it’s five percent a month. The men in the papers charge ten every ten days. I’m friendly. Ask anyone.',
      'player: Ask who?',
      'stranger: Anyone on this floor. Half of them are mine.',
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
          then: ['You leave the card where it is. Halfway down the escalator you realize you’ve memorized the number.'] },
      ] },
    ],
  },
  {
    id: 'luft.money.debt.letter', trigger: 'turn', once: false, cooldown: 12, chance: 0.4, priority: 15, card: false,
    when: { meter: 'debt', gte: 100000 },
    title: 'STATEMENT', sub: 'Under the door',
    beats: [
      'A window envelope under the door, your name typed, the amount in red.',
      '~ BALANCE OUTSTANDING: {debt}. INTEREST ACCRUES MONTHLY AT 5%. WE THANK YOU FOR YOUR CONTINUED PATRONAGE.',
      { if: { all: [ROOMMATE, { notFlag: 'debtCrane' }] }, then: [
        'Khan gets to it first and reads it before you can stop her.',
        'khan: Five percent a month? Who are these bloodsucking little accountants? May their fingers rot off at the knuckle!',
        'khan: How much is it really, cutie? The real number.',
        'player: That is the real number.',
        'khan: Oh, my poor broke little German. Sit down. We’re making a list.',
        { do: { flags: { debtCrane: true } }, silent: true },
      ], else: [
        'It goes in the drawer with the others, unopened. The drawer doesn’t shut properly anymore.',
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
        else: ['There’s a man waiting on the sidewalk outside your building. He tells the woman from downstairs he’s your uncle.'] },
      'You don’t have an uncle.',
      'When you come down he’s chatting about the weather. He knows when your next race is. He knows what time you finish training on Thursdays, and which way you walk home.',
      'stranger: Just passing. Thought I’d say hello. You look thin. Eating properly?',
      'player: What do you want?',
      'stranger: Me? Nothing. The people you owe would like a payment. Soon.',
      { choice: [
        { text: 'Give him what’s in your wallet.', do: (ctx) => { const amt = Math.max(0, Math.min(ctx.game.state.m.money, 20000)); return { m: { money: -amt, debt: -amt, stress: 4 } }; },
          then: ['He takes it without counting.', 'stranger: See you soon, niece.'] },
        { text: 'Walk past him.', check: { stat: 'willpower', dc: 320 },
          pass: ['You walk past him. Your hands don’t start shaking until you’re around the corner, and then you have to sit down on somebody’s step.', { do: { stats: { willpower: 4 }, m: { stress: 4 } } }],
          fail: ['You walk past him. He falls into step beside you for a block, talking about the weather, and about your grandparents’ street by the sea, and then he’s gone.', { do: { m: { stress: 10 } } }] },
      ] },
    ],
  },
  {
    id: 'luft.money.fix', trigger: 'turn', priority: 22,
    when: { all: [{ meter: 'debt', gte: 200000 }, { phase: ['program', 'post'] }, IN_JAPAN] },
    title: 'A FAVOR', sub: 'After training',
    beats: [
      { if: AT_TRACEN,
        then: ['When you come off the track there’s a man on the bench outside the main gate, sitting right next to your bag.'],
        else: ['When you finish your last split on the riverbank there’s a man on the bench, sitting right next to your bag.'] },
      { if: { flag: 'loanShark' }, then: ['It’s the gray suit from the betting hall.'], else: ['A good gray suit. You’ve never seen him before.'] },
      'stranger: Your account worries my employers. I told them you’re a good girl and you’d want to help.',
      'stranger: Your next race, you finish fourth or worse. That’s all. Half your balance goes away the same evening.',
      'player: What?',
      'stranger: You lose races all the time. Everybody does. Nobody would ever know.',
      '~ Throwing a race, losing on purpose for money, gets a runner banned from every track there is, for life.',
      { choice: [
        { text: 'Nod.', do: { flags: { fixAgreed: true }, m: { stress: 8, worth: -3 } },
          then: ['You can’t make yourself say it out loud. You nod at the gravel.', 'stranger: Good girl.'] },
        { text: 'Refuse.', do: { m: { stress: 6 }, stats: { willpower: 5 } },
          then: ['player: I don’t lose on purpose. Find another girl.', 'stranger: (brushing off his slacks) Then your balance stays where it is. With interest.'] },
        { text: 'Say you’ll think about it. Then tell Hisame everything.', if: { phase: 'program' },
          do: { m: { honor: 2, standing: -2, stress: 4 }, suspicion: { trainer: 1 }, bond: { trainer: 4 } },
          then: [
            'Hisame listens without writing anything down. Then she goes pale and phones someone at the racing authority whose name she won’t tell you.',
            'trainer: Good. Now go back to the dorm, kid. Don’t talk to anybody in a suit.',
            'You never see the gray suit again. The statements still come.',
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
        'You finished {place}. Whether you eased off a hundred meters out or just ran out of legs, you’ll never be sure.',
        'That evening there’s an envelope in your mailbox with nothing in it but a receipt. Your balance, halved.',
        { do: (ctx) => ({ m: { debt: -Math.floor((ctx.game.state.m.debt || 0) / 2000) * 1000, honor: -6, worth: -3, stress: 6 }, flags: { fixAgreed: false, fixThrown: true } }) },
      ], else: [
        'You finished {place}. You meant to ease off, and you couldn’t, and now your hands won’t stop shaking.',
        'The man in the gray suit is at the bus stop outside the racecourse. He just looks at you, then gets on a bus going the other way.',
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
      'You keep the losing tickets in a butter-cookie tin under the bed. You couldn’t say why.',
      'You count them tonight, a thousand yen, three thousand, adding as you go, and you stop before you reach the bottom because you don’t want to know the number.',
      { do: { m: { stress: 3 } } },
    ],
  },
  {
    id: 'luft.money.bet.khan', pool: 'bet:lost', once: true, card: false,
    when: ROOMMATE,
    title: 'LOSING TICKETS',
    beats: [
      'You empty your pockets onto the bed, and Khan sees the losing tickets before you can hide them.',
      'khan: Five thousand yen on race seven? I’m praying for that poor girl tonight. She tried so hard, and you insulted her with your money!',
      'khan: And I’ve seen you come in like this before, ears down, wallet flat. Now I’m saying something..!',
      { choice: [
        { text: 'Tear them up.', do: { rivalry: { khan: 3 } },
          then: ['khan: Rude! Tear them all you like, you sneaky little German. I already counted, and I’ll kneel a night on the floor for every one.'] },
        { text: 'Sit down next to her.', kind: true, do: { bond: { khan: 3 }, m: { gambling: -2 } },
          then: ['She doesn’t say anything for a whole minute, which scares you, because Khan always has something to say. Then she leans on your shoulder and prays for you under her breath, a long one, for “this stubborn, beautiful little gambler of mine,” and promises the goddesses a week without food if you stop.'] },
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
      'You have to be twenty to bet in Japan, and runners can’t bet at all, and he sells tickets on races you run in. He paid you anyway. Nobody in this building is ever going to stop you, and some sick part of you is glad.',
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
      'One line, and you can’t stop grinning at it.',
      { if: ROOMMATE, then: ['Khan cuts it out with nail scissors and tapes it over your bed. Crooked.', 'player: It’s crooked, dude.', 'khan: It stays crooked! The goddesses like it crooked! And there’s a curse under the tape for whoever takes it down.'],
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
          'Sports Kantō, a cheap sports daily, gives the {race} a paragraph on page eleven, under the boat racing.',
          '~ “Eureka Raft (Germany) took Sunday’s feature. Raft, who reportedly has a sensitivity to noise, was seen covering her ears in the paddock.”',
          'Raft. They can’t spell your name, but they know about your ears.',
        ],
        [
          'The racing paper gives the {race} four lines and a photograph the size of a stamp. You’re a gray smudge with your mouth shut, a length clear.',
          { when: ROOMMATE, text: 'By evening the photo is on Khan’s goddess shelf, between the second goddess and the third. She skips supper in front of it, for your next race.' },
        ],
        [
          'A paper in Chiba runs the {race} result with somebody else’s photo. The girl in the picture is smiling, and you can’t remember the last time you smiled after a win.',
        ],
      ] },
    ],
  },
  {
    id: 'luft.money.papers.g2', pool: 'race:after', once: true, chance: 0.7, card: false,
    when: { lastRace: { won: true, grade: 'G2' } },
    title: 'THE TUESDAY COLUMN',
    beats: [
      'The racing paper’s Tuesday column is by a retired trainer. This week it’s about you.',
      '~ “Lüft doesn’t outrun a field so much as slow it down, the old Königsstätten way. Watch the girls around her over the last 600 meters. They tire early, and they don’t know why. Her sister does it from the front, and better. For now.”',
      'You read “for now” about forty times, and every time your chest goes hot.',
    ],
  },
  {
    id: 'luft.money.papers.g2b', pool: 'race:after', once: false, cooldown: 8, chance: 0.45, card: false,
    when: { all: [{ lastRace: { won: true, grade: 'G2' } }, { seen: 'luft.money.papers.g2' }] },
    title: 'THE TUESDAY COLUMN',
    beats: [
      { random: [
        [
          'The Tuesday column again, three paragraphs on the {race}. Most of it is about your left hand at the turn.',
          '~ “Still lazy. Still wins.”',
          'For a week you hold your left hand funny everywhere, until Hisame asks if you’ve sprained it.',
        ],
        [
          'The retired trainer has drawn a diagram of your last 600 meters in the {race}, with arrows. One arrow is labeled “here she makes them tired.”',
          'You cut it out. It’s more accurate than anything Hisame has drawn for you, and you will never tell her that.',
        ],
        [
          'This week the column is about a dirt sprinter from Kyushu. It mentions you once, in brackets, as “the German, who is getting good.”',
          'Getting good! Your tail won’t stop swinging all day.',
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
      'Garasu no mimi, glass ears, after a boxer’s glass jaw. By Wednesday two other papers are using it, and by Friday it’s yours.',
      { if: ROOMMATE, then: [
        'khan: Glass! They mean you’re precious, cutie. Glass costs a fortune!',
        'player: They mean I break.',
        'khan: Then I’ll pray the man who wrote it breaks his jaw. He’s never seen you get up! I have. You fall on your face out there and get up with grass in your teeth, every time. Glass doesn’t do that. You’re a brick! A beautiful, sulky little brick!',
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
        ['Under the headline, the {race} result in numbers the size of your thumb. The photo is from the last 50 meters. Your eyes are shut.'],
        ['The photo is from the gate, not the finish: you, the doors just open, jaw clenched so hard the newsprint shows every tendon in your neck.'],
        ['The photo is of you after the line, bent double, with the whole stand on its feet behind you. The caption says you were overcome with emotion. You were trying not to be sick.'],
      ] },
      { if: { lastRace: { beat: 'konig' } }, then: ['König is in it too, a length back, looking at the back of your head. Page two runs that part twice the size.'] },
      { if: ROOMMATE, then: ['Khan comes back from the station kiosk with an armful of copies and tapes one to the door.', 'khan: The front page, duchess! I’m going to frame it, and tonight I burn a whole braid of my hair for the goddesses!'] },
    ],
  },
  {
    id: 'luft.money.papers.germany', pool: 'race:after', once: false, cooldown: 8, chance: 0.7, card: false,
    when: { lastRace: { won: true, intl: true } },
    title: 'THE MUNICH PAPERS',
    beats: [
      'A Munich tabloid puts your face on page three, under letters four centimeters high.',
      '~ DIE VERSTOSSENE GEWINNT',
      'The outcast wins. They’ve been saving that word since the house let you go.',
      { if: { hail: 'house' }, then: ['The house bulletin lists your result on the same page as everyone else’s, in the same size type. Nobody mentions the years you were gone.'],
        else: ['The Königsstätten house bulletin lists every knight’s results that week. Yours isn’t there. You look twice anyway.'] },
    ],
  },
  {
    id: 'luft.money.papers.sisters', pool: 'race:after', once: true, chance: 0.6, card: false,
    when: { lastRace: { won: true, beat: 'konig' } },
    title: 'SISTERS',
    beats: [
      'The sports dailies have worked out that you and König share a father. They haven’t worked out anything else, so they make it up.',
      '~ One says you haven’t spoken in four years. Another prints a photo of the two of you that turns out to be two other girls, neither with white hair.',
      { if: { bond: 'konig', gte: 40 }, then: [
        '~ A mail from your sister that evening. One word: “Wrong.”',
        { do: { mail: { from: 'konig', text: 'Wrong.' } }, silent: true },
        'You laugh out loud at your keitai. She read every stupid word, and she wants you to know you’re still sisters.',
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
        ['~ “The Duchess,” says the Sunday column, “is a big name for somebody who finishes at the back.”'],
        ['The racing paper doesn’t mention you at all. Your name is in the results table, near the bottom, spelled right for once, and that one hurts the most.'],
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
      { if: { seen: 'luft.therapy.first' }, then: ['Dr. Ono, your audiologist, asks if she can pin it up in the clinic. You say no. A week later you say yes.'],
        else: ['You turn the page. Then you turn it back and make yourself look.'] },
      { do: { m: { stress: 3 } } },
    ],
  },
  {
    id: 'luft.money.papers.gate2', pool: 'race:after', once: false, cooldown: 16, chance: 0.3, card: false,
    when: { all: [{ fn: (ctx) => (ctx.lastRace?.overwhelmed || 0) > 0 }, { lastRace: { won: false } }, { trait: 'hyperacusis' }, { seen: 'luft.money.papers.gate' }] },
    title: 'THE FORM GUIDE',
    beats: [
      { random: [
        ['The form guide, the page bettors study, has started putting a small symbol next to your name, the one for runners who are slow out of the gate. Somebody at the paper thinks that’s funny.'],
        ['A tipster on the racing page: “Leave Lüft off the top of your exacta. Put her second, in case she wakes up by the last 200 meters.”'],
        ['The racing paper prints the sectional times, every runner’s split for each 200 meters. Your first 200 is the slowest in the field by a distance. Nobody needed to print that, and they did it in bold.'],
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
      'She fills each ear with soft blue putty from a syringe, and everything goes quiet except your heartbeat and your jaw creaking when you swallow. You nearly ask her to leave it in.',
      '--',
      'A week later the plugs come back in a little tin: two pink curls of silicone with a filter in each, the exact shape of the inside of your ears.',
      '“They take off the top and leave the middle,” she says. “You’ll still hear everything, without the edges. And don’t sleep in them. Your tolerance has to keep building.”',
      'You walk out into Shinjuku at rush hour.',
      { when: { trait: 'hyperacusis' }, text: '~ Trains, car horns, the crossing chime, ten thousand pairs of shoes. All of it is there, and none of it hurts, and you laugh out loud on the sidewalk.' },
      { do: { m: { stress: -6, worth: 1 } } },
    ],
  },
  {
    id: 'luft.money.shop.panels', trigger: 'turn', priority: 12, card: false,
    when: { owned: 'panels' },
    title: 'GRAY FOAM',
    beats: [
      'The panels come in a box taller than you: gray foam cut into little pyramids. They stink of glue.',
      { if: { all: [ROOMMATE, AT_TRACEN] }, then: [
        'Khan holds them against the wall while you tape, standing on her bed.',
        'khan: What are they for? Is it me? It’s me.',
        'player: It’s the corridor.',
        'khan: Liar! It’s me.',
        'player: It’s partly you.',
        'khan: Ha! Too bad, my dear. I’m on this side of them! I’ll pray quieter. If I forget, I’ll bite my tongue till it bleeds.',
      ] },
      { if: AT_TRACEN, then: [
        'That night you can’t hear the corridor. The doors stop, and so does the girl down the hall who cries into her keitai at one in the morning.',
        'The radiator still knocks, but that’s all, and you sleep straight through to morning.',
      ], else: [{ if: { hail: 'house' }, then: [
        'That night you can’t hear the corridor, squires and steel soles and all.',
        'The two bells still get through at half past four, and nothing else does.',
      ], else: [
        'That night you can’t hear the street, or whatever the neighbors watch at full volume until two.',
        'The fridge still hums, and that’s all, and you fall asleep to it.',
      ] }] },
      { do: { m: { stress: -5, energy: 5 } } },
    ],
  },
  {
    id: 'luft.money.shop.shoes', trigger: 'turn', priority: 12, card: false,
    when: { all: [{ owned: 'shoes' }, IN_JAPAN] },
    title: 'THE LAST', sub: 'A cobbler in Asakusa',
    beats: [
      'The cobbler is a very old man. He traces your feet on brown paper for the last, the wooden foot he’ll build your shoes around, and doesn’t say a word for twenty minutes.',
      'Then he turns your old boots over and looks at the heels.',
      '~ “You’ve run in steel. Your heel still comes down hard.”',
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
      'I owe {debt}. I wrote it on the inside of my wrist in ballpoint so I’d stop pretending. It came off in the shower, mostly.',
      'Another statement came and I didn’t open it. I know what it says. It says more than last time.',
    ] },
  { id: 'money.home', cooldown: 30, when: { flag: 'sentHomeTotal', gte: 100000 },
    text: 'Sent money to Ibaraki again. I don’t even know what it’s for, sorry or thank you or what. Grandmother will write back about the weather either way.' },
  { id: 'money.grandfather', once: true, priority: 2, when: { flag: 'grandfatherWrote' },
    text: '“The roof is done. Come and look at it.” Nine words. I’ve counted them more times than the stairs. He wants me to come home..!' },
  { id: 'money.photo', once: true, priority: 2, when: { flag: 'photoPrinted' },
    text: 'Page nine. I bought one copy at a kiosk where nobody knew me and read it on the platform. They got my age wrong too. Asleep, I look about twelve.' },
  { id: 'money.fix', once: true, priority: 3, when: { flag: 'fixThrown' },
    text: 'I watched the replay in the electronics shop window nine times. I can’t tell if I eased off. The man in the gray suit could.' },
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
