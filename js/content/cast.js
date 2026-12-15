// Characters. Every character is also a "speaker" for scenes (id → name + colour).
// Racers carry a `racer` block that the world simulation turns into an NPC.
//
// racer.cy2002   — career year in 2002 (1 = Junior/debut year). Ages forward each calendar year.
// racer.peak     — stats at full maturity; earlier/later years are scaled by the world growth curve.
// racer.circuit  — where they race, per calendar year ('JP' | 'EU' | 'US' | 'OC' | 'AS'); `default` after.
// racer.schedule — race ids per calendar year (forced entries). `auto` = chance to enter fitting G1s otherwise.
// racer.retireAfter — last calendar year they race.
// noSocial       — can't be befriended (no Socialize entry, not shown in BONDS).
// socialGate     — { req, reason }: shown locked in Socialize until `req` holds (paths can override).
//
// Cygames' own characters are deliberately NOT in this file. Roles like the Director are named
// placeholders: rename them here (name/short) and every scene follows.

export const CAST = {
  // ───────────────────────── player-path characters ─────────────────────────
  luft: {
    name: 'Eureka Lüft', short: 'LÜFT', color: '#bfe3ff', house: 'konigsstatten',
    bio: 'Once the Duchess of Königsstätten Bayern, until the stairs. Since then, an exile, struck from the house register and shipped off to Japan, where she is Seat 7 of the Star Exchange Program and the half-sister nobody in Bavaria is allowed to mention.',
  },

  // ───────────────────────── the exchange cohort ─────────────────────────
  konig: {
    name: 'Zugzwang König', short: 'KÖNIG', color: '#ffd27a', house: 'konigsstatten',
    bio: 'Heiress of Königsstätten Bayern, later its Head of Estate. At 186 centimeters she’s the tallest runner in any field, steel-soled boots and all. She takes the lead out of the gate and keeps it. Chess, coffee she roasts herself, a fan on all night, and not one word, ever, about how she feels.',
    racer: {
      cy2002: 2,
      // World No.1 once the Program is over, and only just: Venus Paques is a hair behind her.
      star: { rank: 1, floor: 1500 },
      peak: { speed: 975, stamina: 970, strength: 960, willpower: 990, intelligence: 965, charisma: 900 },
      apt: { turf: 'A', dirt: 'C', sprint: 'D', mile: 'B', medium: 'A', long: 'A' },
      style: 'front', traits: ['ironboots', 'doctrine'],
      circuit: { 2002: 'JP', 2003: 'JP', 2004: 'JP', default: 'EU' },
      schedule: {
        2002: ['takarazuka-kinen', 'kikuka-sho', 'japan-cup', 'arima-kinen'],
        2003: ['sankei-osaka-hai', 'tenno-sho-spring', 'takarazuka-kinen', 'tenno-sho-autumn', 'japan-cup', 'arima-kinen'],
        2004: ['tenno-sho-spring', 'takarazuka-kinen', 'tenno-sho-autumn', 'japan-cup', 'arima-kinen'],
        2005: ['king-george-vi-and-queen-elizabeth-stakes', 'grosser-preis-von-baden', 'konigsstatten-kronungsrennen', 'prix-de-larc-de-triomphe'],
        auto: 0.7,
      },
    },
  },
  khan: {
    name: 'Agnes Khan', short: 'KHAN', color: '#f5b8d0', house: 'agnes', romance: true,
    bio: 'Your roommate, and the loudest girl in Dormitory B. Agnes blood, raised in Mongolia by her grandmother, and a zealot of the three goddesses who would bleed for them, or for you, and says so. Eejee, a spirit only she can feel, talks to her every day, and she answers out loud. Has an adjective for everything and uses all of them on you. Doesn’t care if she wins. She’d rather annoy you until you do.',
    racer: {
      cy2002: 1,
      peak: { speed: 790, stamina: 760, strength: 720, willpower: 760, intelligence: 820, charisma: 640 },
      apt: { turf: 'A', dirt: 'D', sprint: 'C', mile: 'A', medium: 'A', long: 'B' },
      style: 'deep', traits: ['zealot'],
      circuit: { default: 'JP' },
      schedule: {
        2002: ['sapporo-nisai-stakes', 'asahi-hai-futurity-stakes'],
        2003: ['yayoi-sho', 'satsuki-sho', 'tokyo-yushun', 'kobe-shimbun-hai', 'kikuka-sho'],
        2004: ['sankei-osaka-hai', 'tenno-sho-autumn'],
        auto: 0.15,
      },
    },
  },
  caviar: {
    name: 'Black Caviar', short: 'CAVIAR', color: '#c5b8ff', house: 'hunter_victorium',
    bio: 'König’s roommate, from Hunter Victorium in Australia. Unbeaten, shy, friendly to everyone, and sorry for everything. Grew up on a farm in Victoria, with Filipino family on her mum’s side and Ethiopian on her dad’s. Calls her parents at nine every night without fail. Being famous frightens her worse than the dark does, and she sleeps with a lamp on.',
    racer: {
      cy2002: 2,
      peak: { speed: 910, stamina: 560, strength: 870, willpower: 700, intelligence: 720, charisma: 640 },
      apt: { turf: 'A', dirt: 'C', sprint: 'S', mile: 'B', medium: 'E', long: 'G' },
      style: 'stalker', traits: ['reluctant'],
      circuit: { 2002: 'JP', 2003: 'JP', 2004: 'JP', default: 'OC' },
      retireAfter: 2004,
      schedule: {
        2002: ['centaur-stakes', 'sprinters-stakes', 'cbc-sho'],
        2003: ['takamatsunomiya-kinen', 'yasuda-kinen', 'sprinters-stakes', 'mile-championship'],
        2004: ['takamatsunomiya-kinen', 'sprinters-stakes'],
        auto: 0.2,
      },
    },
  },
  manowar: {
    name: 'Man O’ War', short: 'MAN O’ WAR', color: '#ff9f8a', house: 'riddle',
    bio: 'Three American G1s, and the biggest mouth at Tracen. Riddle’s Faraway sent her, and she runs the middle table of the cafeteria. Picks up new hobbies and new people every week, and drops both the second they get boring.',
    socialGate: { req: { notFlag: 'mowDropped' }, reason: 'She dropped you. Win a graded race.' },
    racer: {
      cy2002: 3,
      star: { rank: 3, floor: 1340 },
      peak: { speed: 960, stamina: 890, strength: 955, willpower: 930, intelligence: 870, charisma: 970 },
      apt: { turf: 'B', dirt: 'A', sprint: 'C', mile: 'A', medium: 'A', long: 'C' },
      style: 'front', traits: ['showboat'],
      circuit: { 2002: 'JP', 2003: 'JP', 2004: 'JP', default: 'US' },
      schedule: {
        2002: ['takarazuka-kinen', 'mainichi-okan', 'japan-cup-dirt', 'arima-kinen'],
        2003: ['february-stakes', 'sankei-osaka-hai', 'yasuda-kinen', 'tenno-sho-autumn', 'japan-cup-dirt'],
        2004: ['yasuda-kinen', 'takarazuka-kinen', 'tenno-sho-autumn', 'japan-cup'],
        auto: 0.7,
      },
    },
  },
  flight: {
    name: 'Agnes Flight', short: 'FLIGHT', color: '#a8f0e8', house: 'agnes',
    bio: 'Agnes blood, and the inventor of the family. Half her dorm room is an aircraft workshop. Tells you she’s the smartest person in the room, then spends a week scared she’s pushed you away.',
    racer: {
      cy2002: 2,
      peak: { speed: 790, stamina: 810, strength: 740, willpower: 690, intelligence: 800, charisma: 560 },
      apt: { turf: 'A', dirt: 'E', sprint: 'E', mile: 'C', medium: 'A', long: 'A' },
      style: 'closer', traits: ['tinkerer'],
      circuit: { default: 'JP' },
      schedule: {
        2002: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'],
        2003: ['tenno-sho-spring', 'takarazuka-kinen', 'japan-cup', 'arima-kinen'],
        auto: 0.3,
      },
    },
  },
  flora: {
    name: 'Agnes Flora', short: 'FLORA', color: '#f3dca4', house: 'agnes',
    bio: 'The eldest Agnes at Tracen, and everybody’s big sister whether they asked for one or not. Keeps the greenhouse behind Dormitory B, up at three in the morning with the moonflowers, and blends perfumes in little brown bottles. Every birthday in the dorm gets one of her bouquets. Even Khan lowers her voice for her.',
    racer: {
      cy2002: 4,
      peak: { speed: 760, stamina: 740, strength: 700, willpower: 780, intelligence: 760, charisma: 820 },
      apt: { turf: 'A', dirt: 'D', sprint: 'C', mile: 'A', medium: 'A', long: 'C' },
      style: 'stalker', traits: [],
      circuit: { default: 'JP' },
      retireAfter: 2003,
      schedule: {
        2002: ['nakayama-himba-stakes', 'fuchu-himba-stakes', 'queen-elizabeth-ii-commemorative-cup'],
        2003: ['hanshin-himba-stakes'],
        auto: 0.1,
      },
    },
  },
  // ───────────────────────── world racers (no social) ─────────────────────────
  venus: {
    name: 'Venus Paques', short: 'VENUS', color: '#e6c7f2', house: 'versailles', noSocial: true,
    bio: 'Royal Stables of Versailles, and the happiest runner in Europe. Has won most of the continent’s big races and still runs over to thank the starter after every single one, beaming. She can go stride for stride with König, which almost nobody alive can, and has asked her more than once to take her on as a student. Her joy is exactly why König can’t stand her.',
    racer: {
      cy2002: 2,
      star: { rank: 2, floor: 1420 },
      peak: { speed: 970, stamina: 960, strength: 950, willpower: 975, intelligence: 955, charisma: 960 },
      apt: { turf: 'A', dirt: 'D', sprint: 'E', mile: 'B', medium: 'A', long: 'A' },
      style: 'closer', traits: [],
      circuit: { default: 'EU' },
      schedule: {
        2002: ['prix-du-jockey-club', 'king-george-vi-and-queen-elizabeth-stakes', 'prix-de-larc-de-triomphe'],
        2003: ['coronation-cup', 'king-george-vi-and-queen-elizabeth-stakes', 'prix-de-larc-de-triomphe', 'japan-cup'],
        2004: ['prince-of-waless-stakes', 'king-george-vi-and-queen-elizabeth-stakes', 'prix-de-larc-de-triomphe', 'japan-cup'],
        2005: ['king-george-vi-and-queen-elizabeth-stakes', 'grosser-preis-von-baden', 'konigsstatten-kronungsrennen', 'prix-de-larc-de-triomphe'],
        auto: 0.7,
      },
    },
  },
  opera: {
    name: 'T.M. Opera O', short: 'OPERA O', color: '#f0d9a0', house: 'tracen', noSocial: true,
    bio: 'The Late Era, still racing, but only about once a year now. Her private academy has yet to debut a single runner.',
    racer: {
      cy2002: 6,
      star: { rank: 4, floor: 1260 },
      peak: { speed: 945, stamina: 965, strength: 935, willpower: 960, intelligence: 930, charisma: 950 },
      apt: { turf: 'A', dirt: 'E', sprint: 'E', mile: 'C', medium: 'A', long: 'A' },
      style: 'stalker', traits: ['showboat'],
      circuit: { default: 'JP' },
      schedule: { 2002: ['tenno-sho-spring'], 2003: ['arima-kinen'], 2004: ['takarazuka-kinen'], auto: 0.3 },
    },
  },
  // Exchange students who race in the world but aren't written as companions (no social, no path).
  khrome: {
    name: 'Kentu Khrome', short: 'KHROME', color: '#e0dc9a', house: 'claiborne', noSocial: true,
    bio: 'Claiborne Farm’s exchange student, sent over by the great American house. Happiest on dirt.',
    racer: {
      cy2002: 2,
      peak: { speed: 810, stamina: 780, strength: 820, willpower: 740, intelligence: 700, charisma: 760 },
      apt: { turf: 'B', dirt: 'A', sprint: 'D', mile: 'A', medium: 'A', long: 'C' },
      style: 'front', traits: [],
      circuit: { 2002: 'JP', 2003: 'JP', 2004: 'JP', default: 'US' },
      schedule: { 2002: ['unicorn-stakes', 'japan-cup-dirt'], 2003: ['february-stakes', 'yasuda-kinen', 'japan-cup-dirt'], auto: 0.35 },
    },
  },
  providence: {
    name: 'Strike Providence', short: 'PROVIDENCE', color: '#b0d0ff', house: 'godolphin', noSocial: true,
    bio: 'Godolphin’s exchange student, from England, in the house’s royal blue.',
    racer: {
      cy2002: 2,
      star: { rank: 5, floor: 1180 },
      peak: { speed: 950, stamina: 860, strength: 940, willpower: 900, intelligence: 920, charisma: 860 },
      apt: { turf: 'A', dirt: 'D', sprint: 'B', mile: 'A', medium: 'B', long: 'D' },
      style: 'stalker', traits: [],
      circuit: { 2002: 'JP', 2003: 'JP', 2004: 'JP', default: 'EU' },
      schedule: { 2002: ['nhk-mile-cup', 'mile-championship'], 2003: ['yasuda-kinen', 'mile-championship'], auto: 0.6 },
    },
  },

  // ───────────────────────── Königsstätten & Bavaria ─────────────────────────
  spiesskonig: {
    name: 'Spießkönig', short: 'SPIEßKÖNIG', color: '#8fb3ff', house: 'konigsstatten', noSocial: true,
    bio: 'Head of Estate of Königsstätten Bayern. Zugzwang’s mother by blood, Eureka’s stepmother, and mother to both of them by oath. Strict but kind. She’ll tell you she’s proud of you and send you out for another lap.',
  },
  zwischenzug: {
    name: 'Zwischenzug König', short: 'ZWISCHENZUG', color: '#9aa8c7', house: 'konigsstatten', noSocial: true,
    bio: 'Former Head of Estate, now headmistress of the Königsstätten Bayern Institute for Raceumas (KBIR), the house’s own school, which everybody just calls the Institute. Spießkönig’s mother, and still a knight on the house list.',
  },
  leon: { name: 'Leon Weber', short: 'WEBER', color: '#b9b9b9', noSocial: true, bio: 'Spießkönig’s husband. Father of two daughters, only one of them by his wife.' },
  linder: {
    name: 'Moka Linder', short: 'LINDER', color: '#d9d2c3',
    bio: 'Of the Linder training house at the Akademi in Bavaria, and König’s trainer for the Star Exchange. He was seventeen when the two sisters learned to walk. On duty his face shows nothing. He kept his mouth shut when the house sent you away, and he’s felt he owes you ever since. Being seen with you could cost him his post.',
  },

  // ───────────────────────── Tracen ─────────────────────────
  director: { name: 'The Director', short: 'DIRECTOR', color: '#c9f2c7', noSocial: true, bio: 'Director of Tracen Academy. A small woman in a long coat who says “Aha!” a lot, calls you “dearie”, and is a good deal sharper than she lets on.' },
  trainer: { name: 'Trainer Hisame', short: 'HISAME', color: '#e8e8e8', bio: 'Your WS Program trainer. Dry, tired, and never without the stopwatch on its string and the clipboard under her arm. Calls you “kid”.' },

  // ───────────────────────── Japan (Lüft's maternal side) ─────────────────────────
  grandmother: { name: 'Grandmother', short: 'OBAA-SAN', color: '#c8a8a0', noSocial: true, bio: 'Your mother’s mother. Lives in a wooden house two streets from the sea in Ibaraki. She shows she loves you with rice and chores, never in words.' },
  grandfather: { name: 'Grandfather', short: 'OJII-SAN', color: '#b8a898', noSocial: true, bio: 'Your mother’s father. Answers the phone with “Yes” and hands it straight to your grandmother.' },

  // ───────────────────────── generic voices ─────────────────────────
  voice: { name: '???', short: '???', color: '#8a8a8a', noSocial: true },
  whisper1: { name: 'A squire', short: 'SQUIRE', color: '#9a9a9a', noSocial: true },
  whisper2: { name: 'Another squire', short: 'SQUIRE', color: '#8a8a8a', noSocial: true },
  announcer: { name: 'Announcer', short: 'PA', color: '#ffffff', noSocial: true },
  itsuki: { name: 'Itsuki-san', short: 'ITSUKI', color: '#f0f0f0', noSocial: true },   // Japan Racing Live
  yuki: { name: 'Yuki', short: 'YUKI', color: '#e8dcf0', noSocial: true },
  nurse: { name: 'Nurse', short: 'NURSE', color: '#d8d8d8', noSocial: true },
  reporter: { name: 'Reporter', short: 'PRESS', color: '#d0d0d0', noSocial: true },
  bartender: { name: 'Bartender', short: 'BARKEEP', color: '#c0b090', noSocial: true },
  stranger: { name: 'Stranger', short: 'STRANGER', color: '#a0a0a0', noSocial: true },
  clerk: { name: 'Clerk', short: 'CLERK', color: '#c0c0c0', noSocial: true },
  audiologist: { name: 'Dr. Ono', short: 'DR. ONO', color: '#d4e4d4', noSocial: true },
};

// Named Königsstätten knights who race in Europe (from the KB Umapedia "current knights" list).
// They join the world as NPCs with the house traits.
export const KNIGHTS = [
  { name: 'Fürstin der Klingen', talent: 790, style: 'stalker' },
  { name: 'Die Fürstin im Nebel', talent: 770, style: 'closer' },
  { name: 'Dornenfürstin', talent: 760, style: 'front' },
  { name: 'Nachtkaiserin', talent: 800, style: 'stalker' },
  { name: 'Aschenkönigin', talent: 700, style: 'closer' },
  { name: 'Silberfürstin', talent: 690, style: 'stalker' },
  { name: 'Rabenherrin', talent: 680, style: 'deep' },
  { name: 'Königin im Endspiel', talent: 720, style: 'front' },
  { name: 'Hannah Schulz', talent: 640, style: 'stalker' },
];

// Fixed world results (applied only if the player is NOT in that race — the player can rewrite history).
export const WORLD_SCRIPT = [
  { year: 2002, race: 'takarazuka-kinen', order: ['konig', 'manowar'], note: 'König’s Japan debut. Man O’ War second, four lengths back.' },
  { year: 2002, race: 'prix-de-larc-de-triomphe', order: ['venus'], note: 'Venus Paques by three lengths.' },
  { year: 2003, race: 'prix-de-larc-de-triomphe', order: ['venus'], note: 'Venus Paques again.' },
  { year: 2005, race: 'king-george-vi-and-queen-elizabeth-stakes', order: ['venus', 'konig'], note: 'Venus Paques beats König by a neck, at their first meeting on European turf.', gapM: 0.6 },
  { year: 2005, race: 'prix-de-larc-de-triomphe', order: ['konig', 'venus'], note: 'Zugzwang König beats Venus Paques in the Arc. Half a length.', gapM: 1.2 },
];

export function speakerList() {
  return Object.entries(CAST).map(([id, c]) => ({ id, ...c }));
}

// Fallback lines for "Socialize" when no social event fires. Merged onto CAST at build time.
export const CHATTER = {
  khan: [
    'Khan’s morning prayer starts at five, hand drum and all, tapped soft for your ears. You throw a pillow at her anyway. She thanks the goddesses out loud for your “deeply sincere offering” and keeps going.',
    'Khan runs a lap of the outer track with you and spends the whole way telling you, quietly, for your ears, what happens to heathens after they die. Every detail. You really want to trip her.',
    'Khan says your stride looks “apologetic, and a little damp.” You run the next lap furious, and she claps the whole way around.',
    'Khan left a mandarin on your desk with a note: “For the most glorious grump in Dormitory B.” You eat it standing up. It’s sweet of her, really.',
  ],
  konig: [
    'Chess with your sister for an hour. She hardly says a word, and the words she does say are all about your posture, exactly like when you were eight in the chess room at the Institute.',
    'You walk the outer track with König. Everyone coming the other way looks up, and up, and steps off the path for her, and she doesn’t even notice.',
  ],
  caviar: [
    'Caviar’s mum sent photos of the back garden in Victoria. Caviar shows you all eleven chickens and tells you every one’s name, and which ones don’t get along.',
    'Caviar asks if you’ve eaten and shoves half her lunch at you before you can answer. Then a first-year comes up for an autograph, and the unbeaten Black Caviar hides behind you until the girl goes away.',
  ],
  manowar: [
    'Man O’ War drags you to a new crêpe stand in Harajuku. Halfway through hers she decides the old one was better. “This is shit,” she tells the owner, with her mouth full.',
    'Man O’ War spends the afternoon learning the shamisen, a three-stringed Japanese lute, and every twang of it goes straight into your back teeth. By dinner she’s given up and wants to learn Korean instead.',
  ],
  flight: [
    'Flight’s room smells of glue and machine oil, with a wing on the bed and three more under it. Every question you ask is “stupid as hell,” and she answers every one of them for ten minutes.',
    'Flight’s new glider makes it across the whole quad, and she grabs your arm hard enough to bruise, then tells you it was supposed to do that, obviously. Then, without looking at you, she asks if you’ll be around tomorrow for the next one.',
  ],
  flora: [
    'Flora hands you a watering can and talks about soil for an hour. She gets so worked up about peat moss that she has to sit down. You honestly don’t mind.',
    'Flora tucks a sprig of rosemary into your jacket pocket. “For your head, sweetheart.” It smells green and sharp all afternoon, and it does help, a bit.',
    'You spend twenty minutes choosing the ribbon for one of Flora’s birthday bouquets. She doesn’t hurry you once.',
  ],
  linder: [
    'Linder watches you run one lap with his leather folio open and writes your split down without a word. “Better,” he says, and then he leaves before anybody sees him standing with you.',
    'Linder fixes your arm carriage with two fingers, exactly the way the knights did it in Bavaria when you were small, and checks the door twice while he does it.',
  ],
  trainer: [
    'Hisame walks the whole course with you, clipboard under her arm, and points out every patch where the turf runs soft.',
    'Hisame buys you a canned coffee and says nothing for twenty minutes. It’s the easiest company you’ve had all week.',
  ],
};
