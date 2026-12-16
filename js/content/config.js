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
  debt: { interest: 0.05, collectorAt: 50000, planPayment: 20000 },
  // Canon cameos (pool 'canon'): chance each turn that one plays. Each item plays once a run.
  canon: { chance: 0.2 },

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

  // ---- Stress pressure ----
  //   stretch: every so often a bad stretch starts (pool `stretch:start` plays its scene): for
  //   `turns` turns stress rises by `perTurn` each turn (before trait modifiers, e.g. Depressed doubling it) and relief is
  //   blunted by `stretchRelief`. `chance` per turn once `gap` turns have passed since the last.
  //   `firstYear` overrides those in the first Program year.
  stress: {
    stretchRelief: 0.5,
    stretch: { chance: 0.1, gap: 8, turns: [3, 5], perTurn: 7, firstYear: { chance: 0.05, perTurn: 5 } },
    trustBond: 35,           // time with someone only lowers stress from this bond up
  },
  // Noise quicktime events (engine/qte.js). The first runs `firstMs`, the rest `ms`. The level
  // under the marker at the press (0–1) picks the tier: ≤ perfect, ≤ quiet, ≤ loud, else peak.
  // `effects` are meter changes per tier; `race` scales a race noise hit per tier (1 = full hit).
  // Pacing, outside the prologue: every `window` turns (4 = two months, Jan–Feb, Mar–Apr…) has at
  // least `min` and at most `max`. Past `max`, noise lines play as plain narration; if a window
  // reaches its last turn with fewer than `min`, an everyday noise scene plays (pool noise:ambient).
  // A race only gets one if its crowd noise is at least `raceMinNoise` (G3 = 2).
  // The affliction itself: `trait` turns them on, `meter` is what they train (and what dulls noise in
  // races and training), `doneFlag` switches them off for good once set, `firstNote` follows the
  // first one ({ms} and {firstMs} in seconds), `goodAt` colours the meter as good from that value.
  qte: {
    trait: 'hyperacusis', meter: 'adaptation', doneFlag: 'adapted', goodAt: 70,
    firstNote: 'Quicktime events from now on last {ms} seconds instead of {firstMs}. They only stop if you find a way to deal with your hyperacusis.',
    firstMs: 12000, ms: 6000, window: 4, min: 1, max: 2, raceMinNoise: 2,
    perfect: 0.06, quiet: 0.33, loud: 0.66,
    effects: { perfect: { adaptation: 3 }, quiet: null, loud: { stress: 2 }, peak: { stress: 4, adaptation: -2 } },
    race: { perfect: 0, quiet: 0.5, loud: 1, peak: 1.35 },
  },
  // The evening Drink option only shows from this alcohol level up (20 = level 1, Thirsty).
  drinkOptionAt: 20,
  // Relationships grow slowly: every positive bond change is scaled by this.
  bondGain: 0.75,
  // Friendship levels by bond, and what training beside someone at that level adds.
  friendship: {
    levels: [
      { min: 0, name: 'Acquaintance', train: 0 },
      { min: 20, name: 'Familiar', train: 0.05 },
      { min: 40, name: 'Friend', train: 0.1 },
      { min: 60, name: 'Close', train: 0.16 },
      { min: 80, name: 'Trusted', train: 0.24, friendship: true },
      { min: 95, name: 'Inseparable', train: 0.32, friendship: true },
    ],
  },

  // Rivalry cools a relationship. Past `reachFrom` she asks you out less (down to `reachFloor` of
  // the usual chance at `reachFrom + reachSpan`). Past `refuseFrom` she can turn you away when you
  // go to see her, up to `refuseCap`; bond softens it (friendly rivals still say yes). Partners
  // (rstage 3+) never refuse. A cast profile's `rivalryTemper` scales both (Khan likes being hated).
  rivalry: {
    reachFrom: 20, reachSpan: 55, reachFloor: 0.1,
    refuseFrom: 40, refuseSpan: 80, refuseCap: 0.75,
    refuseBondEase: 80,        // refusal × (1.2 − bond / this), floored at 0.2
    refuseCost: { stress: 3 },
  },

  // Standing: your name in racing. Each point is worth `eligibility.standingWeight` renown at entry.
  standing: {
    win: { G1: 6, G2: 4, G3: 3, OP: 2, other: 1 },
    gradedPlace: 1,            // 2nd or 3rd in a graded race
    cleanMonth: 1,             // a month with no standing lost
    cleanMonthCap: 15,         // clean months alone don't take you past this
    hail: { house: 20, tracen: 15, free: 0 },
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

  // ---- After the Program: the climb to World No.1 (reaching it ends the game) ----
  world: {
    // Beat one of the world's top five head to head (you place top 3, she finishes behind you) and
    // the race pays a bonus on top of its points; a share of it comes off her ranking for a year.
    scalp: { 1: 150, 2: 120, 3: 100, 4: 80, 5: 60 },
    dentShare: 0.4,
    firstScalpRoofs: 25,     // the first time you beat each of the five
    marks: [50, 20, 10, 5, 3, 2], markRoofs: 20,   // world-rank marks, first time only
    trickle: 3,              // every roof +3 at each month end after the Program
    newYearRoofs: 20,        // replaces the age-based growth after the Program
    // Near the top, the press and the expectations weigh on you: stress per turn by world rank.
    pressure: [{ rank: 3, stress: 3 }, { rank: 10, stress: 2 }, { rank: 25, stress: 1 }],
  },
  // A summer camp abroad, once a year after the Program (June to August). Raises the roofs of
  // its two stats and trains them hard. Pool `camp:<id>` plays its scene.
  camps: [
    { id: 'newmarket', name: 'Newmarket, England', desc: 'Fog so thick, you can’t see ten feet in front of you', cost: 400000, stats: ['stamina', 'strength'] },
    { id: 'chantilly', name: 'Chantilly, France', desc: 'Sand tracks through a quiet forest outside Paris. Venus must be relaxed.', cost: 400000, stats: ['speed', 'intelligence'] },
    { id: 'kentucky', name: 'Lexington, Kentucky', desc: 'Dirt, hills, and a heat that doesn’t let up even at night. How does Man O’ War do this..?', cost: 350000, stats: ['strength', 'speed'] },
    { id: 'hokkaido', name: 'Hokkaido', desc: 'A cool summer up north, long hills, and nothing louder than the wind for kilometers.', cost: 200000, stats: ['willpower', 'stamina'] },
  ],
  campRoofs: 30,
  campGain: [25, 40],

  // ---- Aging (applied every new calendar year from career year 2 on) ----
  aging: {
    growth: [{ maxAge: 20, roofs: 70 }, { maxAge: 23, roofs: 35 }],
    declineFromAge: 25,
    declinePerYear: 40,
    forcedRetireAge: 30,
  },
};
