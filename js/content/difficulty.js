// Difficulty (v2.1.2). Picked once at the start of a save, after the slot, and never changed.
// Every career has it, canon and discs alike; disc authors can't change these numbers.
//
//   rivals      — enemy racers' stats in your races, × this. A number, or [absTurn, ×] points that
//                 are joined by straight lines and held flat past the last one (absTurn 0 = Early
//                 January of career year 1; 71 = Late December of year 3; 95 = Late December of year 4).
//   train       — training gains × this (training only: events, races, camps and inheritance aren't cut).
//   stressGain  — stress rises × this.
//   noRoofs     — no stat ceilings at all (roof changes do nothing); the hard cap (config.statCap) stays.
//   drift       — how hard the leaderboard moves on its own (form swings and news), × this.
//   starWobble  — the world's top five (not König) can swap places among themselves a little.
export const DIFFICULTY = {
  easy: {
    label: 'Easy', short: 'E',
    desc: 'Weaker rivals. Training gives more. Stress builds slower.',
    rivals: 0.85, train: 1.25, stressGain: 0.8, drift: 1,
  },
  standard: {
    label: 'Standard', short: 'S',
    desc: 'Normal rivals and training.',
    rivals: 1, train: 1, stressGain: 1, drift: 1,
  },
  dynamic: {
    label: 'Dynamic', short: 'D',
    desc: 'Rivals start weak and get stronger every year. No stat ceilings. Training gives a lot less.',
    rivals: [[0, 0.7], [71, 1], [95, 1.15]], train: 0.55, stressGain: 1, noRoofs: true, drift: 2, starWobble: true,
  },
};

export const DIFFICULTY_ORDER = ['easy', 'standard', 'dynamic'];
