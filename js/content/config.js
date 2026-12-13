// Global tuning knobs. Everything balance-related lives here so it can be adjusted without
// touching engine code.

export const CONFIG = {
  title: 'WAYFARING STARS',
  startYear: 2002,          // WS Program year 1 (Junior). The AU is set 2002–2004.
  turnsPerYear: 24,         // 2 turns per month: Early / Late
  programYears: 3,
  statCap: 999,

  // ---- WS Program pass rules (evaluated at Late December of each program year) ----
  // `y` is a summary of that career year's results: see engine/progression.js yearSummary().
  programRules: {
    1: {
      lines: ['Break your maiden (win any race)', 'Win a graded race (G1 to G3), or finish top 3 in a G1'],
      check: (y) => [
        { label: 'Break your maiden', ok: y.wins >= 1 },
        { label: 'Win a graded race, or finish top 3 in a G1', ok: y.gradedWins >= 1 || y.g1Top3 >= 1 },
      ],
    },
    default: {
      lines: ['Win 2 G2/G3 races, or win 1 G1'],
      check: (y) => [
        { label: 'Win 2 G2/G3 races, or 1 G1', ok: y.minorGradedWins >= 2 || y.g1Wins >= 1 },
      ],
    },
  },

  // ---- Race entry (renown gates). Effective renown = renown + standing*standingWeight (+ sponsorship) ----
  eligibility: {
    OP: { renown: 300 },
    G3: { renown: 900, junior: 600 },
    G2: { renown: 2000, junior: 1100 },
    G1: { renown: 3500, junior: 1500 },
    intl: { renown: 6000 },
    standingWeight: 10,
    programSponsorship: 500,   // the WS Program vouches for its students
    hailBonus: { tracen: 800, house: 800, free: 0, solo: -300 },
  },

  // ---- Rewards per finishing place (index 0 = 1st) ----
  rewards: {
    debut:     { renown: [600, 240, 150, 60, 60],       prize: [300000, 120000, 75000, 45000, 30000],         points: [5, 3, 2] },
    maiden:    { renown: [500, 200, 120, 50, 50],       prize: [250000, 100000, 60000, 40000, 25000],         points: [5, 3, 2] },
    allowance: { renown: [700, 280, 175, 70, 70],       prize: [400000, 160000, 100000, 60000, 40000],        points: [8, 5, 3] },
    OP:        { renown: [1000, 400, 250, 100, 100],    prize: [700000, 280000, 175000, 100000, 70000],       points: [15, 9, 6, 3, 2] },
    G3:        { renown: [1500, 600, 375, 150, 150],    prize: [1200000, 480000, 300000, 180000, 120000],     points: [40, 24, 16, 10, 6] },
    G2:        { renown: [2500, 1000, 625, 250, 250],   prize: [2000000, 800000, 500000, 300000, 200000],     points: [60, 36, 24, 15, 9] },
    G1:        { renown: [5000, 2000, 1250, 500, 500],  prize: [5000000, 2000000, 1250000, 750000, 500000],   points: [100, 60, 40, 25, 15] },
  },
  intlPointsMult: 1.15,
  rollingWindow: 24,         // ranking points count for the last 24 turns (one year)

  // ---- Leaderboard tiers, climbed in order. Reaching top `unlockRank` of a tier opens the next. ----
  tiers: [
    { id: 'region', name: 'Kantō Circuit' },
    { id: 'nation', name: 'Japan' },
    { id: 'continent', name: 'Asia & Middle East' },
    { id: 'world', name: 'World' },
  ],
  unlockRank: 3,

  // ---- Turn economy ----
  stipend: { program: 30000, tracen: 40000, house: 60000, free: 0, solo: 0 },
  // Monthly rent, charged with the stipend. Program students, Tracen alumnae (they stay at the
  // academy) and house racers are housed for free; hailing no one means a flat of your own.
  rent: { program: 0, tracen: 0, house: 0, free: 90000, solo: 70000 },
  // Share of prize money the runner keeps. During the Program, the Program keeps the rest.
  prizeShare: { program: 0.2, default: 1 },
  // Debt: whatever money you can't cover at the end of a turn goes on the books, and grows monthly.
  debt: { interest: 0.05, collectorAt: 50000 },

  // ---- Race registration (G1 and G2 need an entry made in advance) ----
  //   lead: register at least this many turns before race day (G1 two months, G2 one).
  //   window: how far ahead the entry list reaches.  supplementary: late-entry fee, as a share of the winner's prize.
  //   dread: stress per turn while registered, indexed by turns to go (0 = race day).
  registration: {
    G1: { lead: 4, supplementary: 0.12, dread: [5, 4, 3, 2, 1] },
    G2: { lead: 2, supplementary: 0.12, dread: [3, 2, 1] },
    window: 12,
    withdraw: { standing: -1 },
    scratch: { standing: -3, stress: 4 },
  },

  // ---- Stress tiers (see engine/life.js) ----
  stressTiers: [
    { id: 'breaking', min: 80, label: 'BREAKING' },
    { id: 'strained', min: 60, label: 'STRAINED' },
    { id: 'frayed', min: 40, label: 'FRAYED' },
    { id: 'steady', min: 0, label: '' },
  ],
  training: {
    main: [38, 50],
    secondary: {
      speed: { strength: 6 },
      stamina: { willpower: 5, speed: 2 },
      strength: { speed: 4, stamina: 3 },
      willpower: { stamina: 5 },
      intelligence: { charisma: 3, willpower: 2 },
      charisma: { intelligence: 3 },
    },
    energy: { speed: 20, stamina: 22, strength: 22, willpower: 24, intelligence: 12, charisma: 10 },
    support: { program: 1.25, tracen: 1.2, house: 1.12, free: 1.0, solo: 0.85, rough: 0.65 },
    soloCost: 10000,
    moodMult: { '-2': 0.8, '-1': 0.9, '0': 1.0, '1': 1.1, '2': 1.2 },
  },

  // ---- Aging (applied every new calendar year from career year 2 on) ----
  aging: {
    growth: [{ maxAge: 20, roofs: 70 }, { maxAge: 23, roofs: 35 }],
    declineFromAge: 25,
    declinePerYear: 40,
    forcedRetireAge: 30,
  },
};
