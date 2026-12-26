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
// Roles like the Director are named placeholders: rename them here (name/short) and every scene
// follows. Canon Umamusume cast cameo as background (the author's AU notes): speakers below, and a
// few world racers; their scenes are in paths/eureka_luft/depth/canon.js.

export const CAST = {
  // ───────────────────────── player-path characters ─────────────────────────
  luft: {
    name: 'Eureka Lüft', short: 'LÜFT', color: '#bfe3ff', house: 'konigsstatten',
    bio: 'The exiled Duchess of Königsstätten Bayern.',
  },

  // ───────────────────────── the exchange cohort ─────────────────────────
  konig: {
    name: 'Zugzwang König', short: 'KÖNIG', color: '#ffd27a', house: 'konigsstatten',
    bio: 'Heiress of Königsstätten Bayern.',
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
    bio: 'Your roommate.',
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
    bio: 'König’s roommate.',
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
    bio: 'An American G1 winner.',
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
    bio: 'The Agnes inventor.',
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
    bio: 'The eldest Agnes at Tracen.',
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
    bio: 'Europe’s champion, from Versailles.',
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
    bio: 'The Late Era, still racing.',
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
    bio: 'Claiborne Farm’s exchange student.',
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
    bio: 'Head of Estate of Königsstätten Bayern.',
  },
  zwischenzug: {
    name: 'Zwischenzug König', short: 'ZWISCHENZUG', color: '#9aa8c7', house: 'konigsstatten', noSocial: true,
    bio: 'Spießkönig’s mother.',
  },
  // The committee: the heads of the eight other houses of Königsstätten (König's career,
  // paths/zugzwang_konig/committee.js). Rename them here and every scene follows.
  heinrich: { name: 'Heinrich Beowulf', short: 'BEOWULF', color: '#a7b0a0', house: 'konigsstatten', noSocial: true, bio: 'Head of House Beowulf: security, the knights and the guard. Owns the satellite school nobody names.' },
  margarethe: { name: 'Margarethe Fritz', short: 'FRITZ', color: '#c9b6a6', house: 'konigsstatten', noSocial: true, bio: 'Head of House Fritz: politics and the press. Knows every editor in Munich by their first name.' },
  anselm: { name: 'Anselm Linder', short: 'A. LINDER', color: '#cfc6b3', house: 'konigsstatten', noSocial: true, bio: 'Head of House Linder, the training house. Moka’s father.' },
  konrad: { name: 'Konrad Müller', short: 'MÜLLER', color: '#b3bfcf', house: 'konigsstatten', noSocial: true, bio: 'Head of House Müller, the race theorists. Keeps the debuffing codex up to date.' },
  ilse: { name: 'Ilse Asche', short: 'ASCHE', color: '#bdbdbd', house: 'konigsstatten', noSocial: true, bio: 'Head of House Asche: the school, the doctors, the books.' },
  walburga: { name: 'Walburga Schulz', short: 'SCHULZ', color: '#d6c7b0', house: 'konigsstatten', noSocial: true, bio: 'Head of House Schulz, which runs the kitchens, the stables and the staff. Hannah Schulz’s mother.' },
  ottokar: { name: 'Ottokar Auzmuerzer', short: 'AUZMUERZER', color: '#b9c4b0', house: 'konigsstatten', noSocial: true, bio: 'Head of House Auzmuerzer: the cars, the planes, the trunks, and every uniform in the Institute.' },
  hedwig: { name: 'Hedwig Geriat', short: 'GERIAT', color: '#a99f95', house: 'konigsstatten', noSocial: true, bio: 'Head of House Geriat, keepers of the archives and the codex. Very old, very polite, and certain about blood.' },
  leon: { name: 'Leon Weber', short: 'WEBER', color: '#b9b9b9', noSocial: true, bio: 'Spießkönig’s husband.' },
  linder: {
    name: 'Moka Linder', short: 'LINDER', color: '#d9d2c3',
    bio: 'König’s trainer.',
  },

  // A Selbstmordläufer of the Akademi's unregistered satellite school (depth/zange.js). A year younger
  // than Lüft. She races only when she's sent to (or, once she lives with you, when the path enters
  // her: path.castWantsRace), and shows on the board only in years she races (`zRacing`).
  // loner: no evening visits, introductions or training beside you until she lives with you
  // (`zWithYou`); no invites or mail ever (she isn't in cast_ai.js).
  zange: {
    name: 'Zange Fesse', short: 'ZANGE', color: '#cfe3ee', house: 'none', loner: { unless: { flag: 'zWithYou' } },
    bio: 'A runner from the Akademi’s satellite school.',
    racer: {
      cy2002: 1, unranked: { unless: { flag: 'zRacing' } },
      peak: { speed: 800, stamina: 740, strength: 900, willpower: 700, intelligence: 520, charisma: 240 },
      apt: { turf: 'A', dirt: 'B', sprint: 'B', mile: 'A', medium: 'B', long: 'C' },
      style: 'stalker', traits: ['ironboots'],
      circuit: { default: 'JP' },
      schedule: {},
    },
  },

  // ───────────────────────── canon world racers (no social) ─────────────────────────
  // Real 2002–04 winners, below the top five. Their real wins are in WORLD_SCRIPT.
  kris: {
    name: 'Symboli Kris S', short: 'KRIS S', color: '#9fb6e0', house: 'tracen', noSocial: true,
    bio: 'Born overseas, raced in Japan.',
    racer: {
      cy2002: 2, retireAfter: 2003,
      peak: { speed: 880, stamina: 900, strength: 870, willpower: 890, intelligence: 860, charisma: 760 },
      apt: { turf: 'A', dirt: 'D', sprint: 'E', mile: 'C', medium: 'A', long: 'A' },
      style: 'stalker', traits: [],
      circuit: { default: 'JP' },
      schedule: { 2002: ['tokyo-yushun', 'tenno-sho-autumn', 'arima-kinen'], 2003: ['takarazuka-kinen', 'tenno-sho-autumn', 'japan-cup', 'arima-kinen'] },
    },
  },
  gimlet: {
    name: 'Tanino Gimlet', short: 'GIMLET', color: '#c9d98a', house: 'tracen', noSocial: true,
    bio: 'The 2002 Derby winner.',
    racer: {
      cy2002: 2, retireAfter: 2002,
      peak: { speed: 870, stamina: 850, strength: 880, willpower: 840, intelligence: 800, charisma: 780 },
      apt: { turf: 'A', dirt: 'D', sprint: 'D', mile: 'A', medium: 'A', long: 'C' },
      style: 'closer', traits: [],
      circuit: { default: 'JP' },
      schedule: { 2002: ['satsuki-sho', 'tokyo-yushun'] },
    },
  },
  universe: {
    name: 'Neo Universe', short: 'NEO', color: '#c8b8f0', house: 'tracen', noSocial: true,
    bio: 'The 2003 Satsuki Shō and Derby winner.',
    racer: {
      cy2002: 1, retireAfter: 2003,
      peak: { speed: 870, stamina: 860, strength: 850, willpower: 850, intelligence: 840, charisma: 800 },
      apt: { turf: 'A', dirt: 'E', sprint: 'E', mile: 'B', medium: 'A', long: 'B' },
      style: 'stalker', traits: [],
      circuit: { default: 'JP' },
      schedule: { 2003: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho', 'japan-cup'] },
    },
  },
  stillinlove: {
    name: 'Still in Love', short: 'STILL', color: '#f2c4d6', house: 'tracen', noSocial: true,
    bio: 'The 2003 Triple Tiara.',
    racer: {
      cy2002: 1, retireAfter: 2004,
      peak: { speed: 860, stamina: 820, strength: 820, willpower: 830, intelligence: 840, charisma: 790 },
      apt: { turf: 'A', dirt: 'E', sprint: 'D', mile: 'A', medium: 'A', long: 'C' },
      style: 'stalker', traits: [],
      circuit: { default: 'JP' },
      schedule: { 2003: ['oka-sho', 'yushun-himba', 'shuka-sho'], 2004: ['queen-elizabeth-ii-commemorative-cup'] },
    },
  },
  robroy: {
    name: 'Zenno Rob Roy', short: 'ROB ROY', color: '#b9d4c2', house: 'tracen', noSocial: true,
    bio: 'The library committee’s bookworm.',
    racer: {
      cy2002: 1, retireAfter: 2005,
      peak: { speed: 875, stamina: 890, strength: 850, willpower: 880, intelligence: 860, charisma: 770 },
      apt: { turf: 'A', dirt: 'E', sprint: 'E', mile: 'C', medium: 'A', long: 'A' },
      style: 'stalker', traits: [],
      circuit: { default: 'JP' },
      schedule: { 2003: ['tokyo-yushun', 'kikuka-sho', 'arima-kinen'], 2004: ['tenno-sho-autumn', 'japan-cup', 'arima-kinen'], auto: 0.3 },
    },
  },
  orfevre: {
    name: 'Orfevre', short: 'ORFEVRE', color: '#e8c36a', house: 'tracen', noSocial: true,
    bio: 'Dream Journey’s younger sister.',
    racer: {
      cy2002: 2,
      peak: { speed: 900, stamina: 905, strength: 890, willpower: 880, intelligence: 840, charisma: 820 },
      apt: { turf: 'A', dirt: 'E', sprint: 'E', mile: 'C', medium: 'A', long: 'A' },
      style: 'stalker', traits: [],
      circuit: { default: 'EU' },
      schedule: { 2002: ['prix-de-larc-de-triomphe'], 2003: ['prix-de-larc-de-triomphe'], auto: 0.35 },
    },
  },

  // ───────────────────────── canon speakers (no social) ─────────────────────────
  teio: { name: 'Tokai Teio', short: 'TEIO', color: '#7fb3ff', noSocial: true, bio: 'Student council president.' },
  jungle: { name: 'Jungle Pocket', short: 'POCKET', color: '#d9b27c', noSocial: true, bio: 'A Tracen trainer.' },
  tachyon: { name: 'Agnes Tachyon', short: 'TACHYON', color: '#e9e19a', house: 'agnes', noSocial: true, bio: 'Flora and Flight’s sister.' },
  glasse: { name: 'Bitter Glasse', short: 'GLASSE', color: '#ff9b7a', noSocial: true, bio: 'Team Zenith’s trainer.' },
  cocon: { name: 'Little Cocon', short: 'COCON', color: '#f5e17a', noSocial: true, bio: 'Team Zenith’s assistant.' },
  journey: { name: 'Dream Journey', short: 'JOURNEY', color: '#d8c08a', noSocial: true, bio: 'A former Arima Kinen winner.' },
  bakushin: { name: 'Sakura Bakushin O', short: 'BAKUSHIN', color: '#ffb3c8', noSocial: true, bio: 'The Sprint Queen.' },
  fuji: { name: 'Fuji Kiseki', short: 'FUJI', color: '#c3b0e6', noSocial: true, bio: 'A dorm leader.' },
  nature: { name: 'Nice Nature', short: 'NATURE', color: '#e7a3a3', noSocial: true, bio: 'Third in three Arima Kinens.' },
  fuku: { name: 'Matikanefukukitaru', short: 'FUKU', color: '#f0c070', noSocial: true, bio: 'A fortune-teller.' },
  digital: { name: 'Agnes Digital', short: 'DIGITAL', color: '#ffc2e0', house: 'agnes', noSocial: true, bio: 'A distant Agnes cousin.' },
  flash: { name: 'Eishin Flash', short: 'FLASH', color: '#9a8070', noSocial: true, bio: 'A baker in Munich.' },
  brian: { name: 'Narita Brian', short: 'BRIAN', color: '#8fa0b0', noSocial: true, bio: 'The 1994 Triple Crown winner.' },
  staygold: { name: 'Stay Gold', short: 'STAY GOLD', color: '#e6d27a', noSocial: true, bio: 'A wanderer.' },
  reddesire: { name: 'Red Desire', short: 'RED DESIRE', color: '#e08080', noSocial: true, bio: 'Khan’s pen pal.' },
  transcend: { name: 'Transcend', short: 'TRANSCEND', color: '#9ad6e8', noSocial: true, bio: 'Tracen’s computer kid.' },
  festa: { name: 'Nakayama Festa', short: 'FESTA', color: '#a0c080', noSocial: true, bio: 'A retired gambler.' },
  sasami: { name: 'Sasami Anshinzawa', short: 'SASAMI', color: '#b8e0c8', noSocial: true, bio: 'The school nurse.' },
  parcae: { name: 'Parcae', short: 'PARCAE', color: '#a0ffa0', noSocial: true, bio: 'A sentient prediction program.' },

  // ───────────────────────── Tracen ─────────────────────────
  director: { name: 'The Director', short: 'DIRECTOR', color: '#c9f2c7', noSocial: true, bio: 'Director of Tracen Academy.' },
  trainer: { name: 'Trainer Hisame', short: 'HISAME', color: '#e8e8e8', bio: 'Your WS Program trainer.' },

  // ───────────────────────── Japan (Lüft's maternal side) ─────────────────────────
  grandmother: { name: 'Grandmother', short: 'OBAA-SAN', color: '#c8a8a0', noSocial: true, bio: 'Your mother’s mother.' },
  grandfather: { name: 'Grandfather', short: 'OJII-SAN', color: '#b8a898', noSocial: true, bio: 'Your mother’s father.' },

  // ───────────────────────── Agnes Khan's career (paths/agnes_khan) ─────────────────────────
  // Speakers only here; her path makes Eejee and her grandmother people you can see, and the last two racers.
  // tint: her words are in her colour too. The goddesses' names show as ??? until they tell her (path.speakerName).
  eejee: { name: 'Eejee', short: 'EEJEE', color: '#fff07a', tint: true, noSocial: true, bio: 'A light only Khan can see.', bondWords: ['Eejee’s light warms', 'Eejee’s light dims'] },
  darley: { name: 'Darley Arabian', short: 'DARLEY', color: '#ff6f6f', tint: true, noSocial: true, bio: 'The First Goddess.' },
  godolphin: { name: 'Godolphin Barb', short: 'GODOLPHIN', color: '#7fb6ff', tint: true, noSocial: true, bio: 'The Second Goddess.' },
  byerley: { name: 'Byerley Turk', short: 'BYERLEY', color: '#d99a3c', tint: true, noSocial: true, bio: 'The Third Goddess.' },
  emee: { name: 'Emee', short: 'EMEE', color: '#d8b48a', noSocial: true, bio: 'Khan’s grandmother, near Mörön.' },
  priestess: { name: 'The priestess', short: 'PRIESTESS', color: '#d6cfe6', noSocial: true, bio: 'She keeps the church in Fuchū.' },
  ladypastel: { name: 'Lady Pastel', short: 'LADY PASTEL', color: '#e8c9dc', noSocial: true, bio: 'Won the 2001 Oaks.' },
  trotstar: { name: 'Trot Star', short: 'TROT STAR', color: '#c9dbe8', noSocial: true, bio: 'Won the 2001 Takamatsunomiya Kinen.' },
  rosebud: { name: 'Rosebud', short: 'ROSEBUD', color: '#e59bb0', noSocial: true, bio: 'Second in the 2001 Oaks, by a neck.' },
  sunrise: { name: 'Praetor', short: 'PRAETOR', color: '#f0b98a', noSocial: true, bio: 'A shy Tracen runner from Italy with a good stretch. She’s scared of how strong she is.' },
  pilgrim: { name: 'An old woman', short: 'OLD WOMAN', color: '#b8aea2', noSocial: true },
  raider: { name: 'A man', short: 'A MAN', color: '#9c8f86', noSocial: true },
  mother: { name: 'Mother', short: 'MOTHER', color: '#f0e2b0', noSocial: true },

  // ───────────────────────── generic voices ─────────────────────────
  voice: { name: '???', short: '???', color: '#8a8a8a', noSocial: true },
  bar: { name: '██████', short: '██████', color: '#8a8a8a', noSocial: true }, // the horror: a friend who’s been given away
  whisper1: { name: 'A squire', short: 'SQUIRE', color: '#9a9a9a', noSocial: true },
  whisper2: { name: 'Another squire', short: 'SQUIRE', color: '#8a8a8a', noSocial: true },
  announcer: { name: 'Announcer', short: 'PA', color: '#ffffff', noSocial: true },
  // (König's career: the house, the committee room, the war.)
  knight: { name: 'An old knight', short: 'KNIGHT', color: '#a8a8a8', noSocial: true },
  guard: { name: 'A guard', short: 'GUARD', color: '#9c9c9c', noSocial: true },
  secretary: { name: 'The committee secretary', short: 'SECRETARY', color: '#b4b4b4', noSocial: true },
  negotiator: { name: 'The French negotiator', short: 'NEGOTIATOR', color: '#c4c0d8', noSocial: true },
  officer: { name: 'An officer', short: 'OFFICER', color: '#a4aca0', noSocial: true },
  minister: { name: 'A minister', short: 'MINISTER', color: '#b8b4a8', noSocial: true },
  judge: { name: 'The presiding judge', short: 'JUDGE', color: '#c8c8c8', noSocial: true },
  itsuki: { name: 'Itsuki-san', short: 'ITSUKI', color: '#f0f0f0', noSocial: true },   // Japan Racing Live
  yuki: { name: 'Yuki', short: 'YUKI', color: '#e8dcf0', noSocial: true },
  nurse: { name: 'Nurse', short: 'NURSE', color: '#d8d8d8', noSocial: true },
  counselor: { name: 'Ms. Sakuma', short: 'SAKUMA', color: '#d9d2c4', noSocial: true },
  doctor: { name: 'Doctor', short: 'DOCTOR', color: '#cfd8dc', noSocial: true },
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
  { year: 2002, race: 'prix-de-larc-de-triomphe', order: ['venus', 'orfevre'], note: 'Venus Paques by three lengths. Orfevre second.' },
  { year: 2003, race: 'prix-de-larc-de-triomphe', order: ['venus', 'orfevre'], note: 'Venus Paques again. Orfevre second again.' },
  // Canon winners of the Program years, only in races none of the main cast are scheduled for
  // (Kris S and Rob Roy's real autumn wins would mean beating König, so they just run).
  { year: 2002, race: 'tokyo-yushun', order: ['gimlet'], note: 'Tanino Gimlet wins the Derby.' },
  { year: 2002, race: 'tenno-sho-autumn', order: ['kris'], note: 'Symboli Kris S.' },
  { year: 2003, race: 'satsuki-sho', order: ['universe'], note: 'Neo Universe.' },
  { year: 2003, race: 'tokyo-yushun', order: ['universe'], note: 'Neo Universe takes the Derby too.' },
  { year: 2003, race: 'oka-sho', order: ['stillinlove'], note: 'Still in Love.' },
  { year: 2003, race: 'yushun-himba', order: ['stillinlove'], note: 'Still in Love.' },
  { year: 2003, race: 'shuka-sho', order: ['stillinlove'], note: 'Still in Love, and the Triple Tiara.' },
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
