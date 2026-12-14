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
    bio: 'Once the Duchess of Königsstätten, now the exiled half-sister of Zugzwang König.',
  },

  // ───────────────────────── the exchange cohort ─────────────────────────
  konig: {
    name: 'Zugzwang König', short: 'KÖNIG', color: '#ffd27a', house: 'konigsstatten',
    bio: 'Heiress of Königsstätten Bayern, later its Head of Estate. Taller than anyone in the field. She takes the lead at the gate and dares you to come and get it. Has never once said how she feels.',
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
    bio: 'Your roommate. Agnes blood, raised in Mongolia, devoted to the three goddesses at the top of her voice. Never met an adjective she didn’t like. When the faith really takes her, she hears from Eejee, a spirit only she can feel. Doesn’t care if she wins, as long as you’re annoyed enough to.',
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
    bio: 'König’s roommate. Unbeaten, shy, and friendly to everyone she meets. Phones her parents in Victoria every night. Being famous frightens her.',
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
    bio: 'Three American G1s and the biggest temper at Tracen. Runs the cafeteria like a court. Picks up new hobbies and new people constantly, and drops both the moment they bore her.',
    socialGate: { req: { notFlag: 'mowDropped' }, reason: 'She dropped you. Win something worth talking about.' },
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
    bio: 'Agnes blood. Lives in a dorm room she has half turned into an aircraft workshop. Tells you she is the smartest person in the room, then worries for a week that she said it too hard.',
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
    bio: 'The eldest Agnes at Tracen. Keeps the greenhouse behind Dormitory B and blends perfumes in little brown bottles. Every birthday in the dorm gets one of her bouquets. Even Khan lowers her voice for her.',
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
    bio: 'Royal Stables of Versailles. Owns most of Europe’s big races and still thanks the starter every time. She can go stride for stride with König, which almost nobody can, and has asked her more than once to take her on as a student.',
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
    bio: 'The Late Era. Races about once a year. Her private academy has yet to debut a single runner.',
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
    bio: 'Claiborne’s exchange student.',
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
    bio: 'Godolphin’s exchange student.',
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
    bio: 'Head of Estate of Königsstätten Bayern. Zugzwang’s mother by blood and Eureka’s by oath. Strict, and kind in a way that makes you work harder.',
  },
  zwischenzug: {
    name: 'Zwischenzug König', short: 'ZWISCHENZUG', color: '#9aa8c7', house: 'konigsstatten', noSocial: true,
    bio: 'Former Head of Estate, now headmistress of the Königsstätten Bayern Institute for Raceumas (KBIR).',
  },
  leon: { name: 'Leon Weber', short: 'WEBER', color: '#b9b9b9', noSocial: true, bio: 'Spießkönig’s husband. Father of two daughters, only one of them by his wife.' },
  linder: {
    name: 'Moka Linder', short: 'LINDER', color: '#d9d2c3',
    bio: 'Of the Linder training house at the Akademi in Bavaria, and König’s trainer for the Star Exchange. He was a teenager when the two sisters learned to walk. Shows almost nothing. He said nothing when the house sent you away, and he has felt he owes you ever since. Being seen with you could cost him his post.',
  },

  // ───────────────────────── Tracen ─────────────────────────
  director: { name: 'The Director', short: 'DIRECTOR', color: '#c9f2c7', noSocial: true, bio: 'Director of Tracen Academy. Placeholder name.' },
  trainer: { name: 'Trainer Hisame', short: 'HISAME', color: '#e8e8e8', bio: 'Your WS Program trainer. Dry, quiet, and never without the stopwatch on its string. Placeholder name.' },

  // ───────────────────────── Japan (Lüft's maternal side) ─────────────────────────
  grandmother: { name: 'Grandmother', short: 'OBAA-SAN', color: '#c8a8a0', noSocial: true, bio: 'Lüft’s maternal grandmother.' },
  grandfather: { name: 'Grandfather', short: 'OJII-SAN', color: '#b8a898', noSocial: true, bio: 'Lüft’s maternal grandfather.' },

  // ───────────────────────── generic voices ─────────────────────────
  voice: { name: '???', short: '???', color: '#8a8a8a', noSocial: true },
  whisper1: { name: 'A squire', short: 'SQUIRE', color: '#9a9a9a', noSocial: true },
  whisper2: { name: 'Another squire', short: 'SQUIRE', color: '#8a8a8a', noSocial: true },
  announcer: { name: 'Announcer', short: 'PA', color: '#ffffff', noSocial: true },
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
  { year: 2005, race: 'king-george-vi-and-queen-elizabeth-stakes', order: ['venus', 'konig'], note: 'Venus Paques beats König at their first meeting in Europe. A neck.', gapM: 0.6 },
  { year: 2005, race: 'prix-de-larc-de-triomphe', order: ['konig', 'venus'], note: 'Zugzwang König beats Venus Paques in the Arc. Half a length.', gapM: 1.2 },
];

export function speakerList() {
  return Object.entries(CAST).map(([id, c]) => ({ id, ...c }));
}

// Fallback lines for "Socialize" when no social event fires. Merged onto CAST at build time.
export const CHATTER = {
  khan: [
    'Five a.m., hand drum, morning prayer. You throw a pillow at Khan, and she thanks the goddesses for your “deeply sincere offering.”',
    'Khan reads you scripture through a rolled-up magazine for a whole lap.',
    'Khan says your stride looks “apologetic, and a little damp.” You run the next lap furious, and she applauds the whole way round.',
    'A mandarin on your desk, with a note: “For the most glorious grump in Dormitory B.” You eat it.',
  ],
  konig: [
    'Chess with your sister. She says four words in an hour, and two of them are about your posture.',
    'You walk the outer track with König. People coming the other way look up at her and step off the path.',
  ],
  caviar: [
    'Black Caviar shows you photos of her parents’ back garden in Victoria. She knows every chicken by name.',
    'Caviar asks if you’ve eaten and gives you half her lunch before you can answer. When someone asks for her autograph, she hides behind you.',
  ],
  manowar: [
    'Man O’ War drags you to a new crêpe stand and decides halfway through that the old one was better. “This is shit,” she tells the owner.',
    'Man O’ War spends the afternoon learning the shamisen. By dinner she has given up and wants to try fencing.',
  ],
  flight: [
    'Flight’s room smells of glue and machine oil. Every question you ask is “stupid as hell,” and she answers each one at length.',
    'Flight’s new glider crosses the whole quad. She tells you it was supposed to, and asks, without looking at you, whether you’ll be around tomorrow for the next one.',
  ],
  flora: [
    'Flora hands you a watering can and talks about soil for an hour.',
    'Flora tucks rosemary into your jacket pocket. “For your head.” It helps, a bit.',
    'You spend twenty minutes choosing the ribbon for one of Flora’s birthday bouquets. She doesn’t hurry you once.',
  ],
  linder: [
    'Linder watches you run one lap and writes three numbers in a notebook. “Better,” he says, and nothing else.',
    'Linder corrects your arm carriage with two fingers, the way they did in Bavaria. He checks the door twice while he does it.',
  ],
  trainer: [
    'Hisame walks the course with you and points out every patch where the turf runs soft.',
    'Hisame buys you a canned coffee and says nothing for twenty minutes. It’s the easiest company you’ve had all week.',
  ],
};
