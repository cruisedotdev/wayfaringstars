// The living cast: how each character spends her turns, how often she reaches out to the player,
// and who she likes. Engine: js/engine/castsim.js. Paths add the words (invites, mail, recap lines)
// through path.castLife, which is merged onto these profiles (arrays concatenate).
//
//   social   — weight for "see someone" on a free turn (train/rest/out are the other options)
//   reach(game, b) — chance that, when she sees someone, it's the player (b = player's bond record)
//   hesitate(game, b) — chance she wants to reach out and doesn't (sends mail instead, or nothing)
//   partners — base weights for the other cast she seeks out
//   mailRate(game, b) — chance per turn she sends the player a keitai mail
//   decline  — effect when the player turns an invitation down
//   rivalryTemper — scales how much rivalry keeps her away (config.rivalry); default 1
//   peek     — verb shown in the peek window ("KHAN · Socialize → Eureka Lüft (62)")

// Where Linder can reach her: during the Program, at Tracen if she hailed it, or at the Institute if she hailed the house.
const near = (game) => game.state.time.phase === 'program' || ['tracen', 'house'].includes(game.state.career.hail);

export const CAST_AI = {
  // Only active while she lives with you (cast.js `loner` lifts on zWithYou; castRoster skips loners).
  // Invites and mail wait for her keitai (zKeitai, depth/zange_life.js).
  zange: {
    social: 2.5, train: 2, rest: 0.4, out: 0.3,
    reach: (game, b) => (game.state.flags.zKeitai ? Math.min(0.7, 0.35 + b.bond / 300) : 0),
    partners: { khan: 0.6, caviar: 0.8, manowar: 0.8, flight: 0.5, konig: 0.3 },
    mailRate: (game, b) => (game.state.flags.zKeitai ? 0.22 : 0),
    decline: {},
    peek: 'Asks',
  },
  khan: {
    social: 3, train: 1.2, rest: 0.6, out: 0.8,
    reach: (game, b) => (b.met ? Math.min(0.92, 0.5 + b.bond / 220 + (b.rstage >= 3 ? 0.2 : 0)) : 0),
    partners: { flora: 4, flight: 3, caviar: 1.5, manowar: 1, konig: 0.5 },
    mailRate: (game, b) => (b.met ? 0.08 + b.bond / 650 : 0),
    decline: { rivalry: { khan: 1 } },
    // She makes people hate her on purpose. Rivalry keeps her away half as much as anyone else.
    rivalryTemper: 0.5,
    peek: 'Socialize',
  },
  konig: {
    social: 0.6, train: 3, rest: 0.8, out: 0.2,
    reach: (game, b) => (b.bond >= 50 ? Math.min(0.45, 0.08 + (b.bond - 50) / 120) : 0.02),
    partners: { caviar: 3, manowar: 0.6, flight: 0.4 },
    mailRate: (game, b) => (b.bond >= 40 ? 0.05 + (b.bond - 40) / 400 : 0.01),
    decline: {},
    peek: 'Summon',
  },
  caviar: {
    social: 1.6, train: 2, rest: 1, out: 0.5,
    reach: (game, b) => (b.met ? Math.min(0.5, 0.12 + b.bond / 240) : 0),
    partners: { konig: 3, flora: 2, khan: 1, flight: 1, manowar: 0.8 },
    mailRate: (game, b) => (b.met ? 0.08 + b.bond / 500 : 0),
    decline: { bond: { caviar: -1 } },
    peek: 'Socialize',
  },
  manowar: {
    social: 3, train: 1.5, rest: 0.3, out: 2,
    // Interested while you're new or have just done something. Drops you when you go stale.
    reach: (game, b) => {
      const f = game.state.flags;
      if (f.mowDropped) return 0;
      if ((f.mowNews || 0) >= 1) return 0.55;
      const fresh = game.state.time.phase === 'program' && game.state.time.programYear === 1 && game.state.time.turn < 12;
      return Math.max(0, (fresh ? 0.3 : 0.14) - (f.mowBored || 0) * 0.05);
    },
    partners: { caviar: 2, khan: 1, konig: 1.5, flight: 1, flora: 0.5 },
    mailRate: (game, b) => (game.state.flags.mowDropped ? 0.02 : 0.08 + ((game.state.flags.mowNews || 0) >= 1 ? 0.2 : 0)),
    decline: { add: { mowBored: 1 } },
    peek: 'Hang out',
  },
  flight: {
    social: 1.2, train: 2, rest: 0.7, out: 0.3,
    reach: (game, b) => (b.met ? Math.min(0.6, 0.25 + b.bond / 200) : 0),
    // She wants to, and talks herself out of it, unless she trusts you.
    hesitate: (game, b) => Math.max(0.15, 0.7 - b.bond / 120),
    partners: { khan: 2, flora: 3, caviar: 0.8 },
    mailRate: (game, b) => (b.met ? 0.05 + b.bond / 900 : 0),
    decline: { bond: { flight: -3 } },
    peek: 'Socialize',
  },
  flora: {
    social: 2, train: 1.2, rest: 1, out: 0.4,
    reach: (game, b) => (b.met ? Math.min(0.5, 0.15 + b.bond / 260 + (game.state.m.stress >= 60 ? 0.15 : 0)) : 0),
    partners: { khan: 4, flight: 3, caviar: 2 },
    mailRate: (game, b) => (b.met ? 0.06 + b.bond / 600 : 0),
    decline: {},
    peek: 'Check on',
  },
  linder: {
    social: 0.3, train: 3, rest: 0.5, out: 0,
    reach: (game, b) => (b.met && b.bond >= 30 && near(game) && !game.state.flags.linderStopped && !game.state.flags.linderRecalled ? 0.35 : 0),
    partners: {},
    mailRate: () => 0,
    decline: {},
    peek: 'Coach',
  },
};

// Where cast relationships start (symmetric, −100…100). Flora mothers Khan; Khan and Flight argue
// like the cousins they are; Caviar and König share a room; Man O' War collects people.
export const START_REL = {
  'flora:khan': 45, 'flora:flight': 35, 'flora:caviar': 20,
  'khan:flight': -10, 'caviar:konig': 35, 'caviar:manowar': 15,
  'konig:manowar': -5, 'khan:caviar': 10, 'flight:caviar': 5, 'manowar:flight': 0,
};

// Who notices a drink, by where it happened (chance each, if you've met them).
export const NOTICE_TABLE = {
  room: { khan: 0.6 },
  machine: { khan: 0.25, flora: 0.15, caviar: 0.08, trainer: 0.05 },
  bar: { manowar: 0.12, trainer: 0.05 },
  race: { trainer: 0.35, khan: 0.25, konig: 0.12 },
  hungover: {},
};

// Recap lines when cast members spend time with each other: '{a}' and '{b}' are short names.
// Someone notices drinking more once things are serious: from romance stage `rstage` her chance is
// multiplied by `mult`, up to `max` (engine/vice.js noticeRolls).
export const NOTICE_BOOST = {
  khan: { rstage: 3, mult: 1.5, max: 0.95 },
};

export const CAST_SEE_DEFAULT = ['{a} spent an evening with {b}.', '{a} and {b} got lunch.', '{a} found {b} on the track and stayed for a lap.'];
export const CAST_ACT_DEFAULT = {
  train: ['{a} trained hard for two weeks straight.'],
  rest: ['{a} took it easy and slept in.'],
  out: ['{a} went into town.'],
};
