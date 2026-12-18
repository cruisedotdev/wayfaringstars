// Difficulty helpers (content/difficulty.js holds the table). A save without one is Standard.

const STANDARD = { label: 'Standard', short: 'S', rivals: 1, train: 1, stressGain: 1, drift: 1 };

export function difficultyOf(game) {
  const id = game.state.difficulty || 'standard';
  return game.content.difficulty?.[id] || STANDARD;
}

export function difficultyId(game) {
  return game.state.difficulty || 'standard';
}

// Enemy racers' stat multiplier right now.
// × the path's own (path.rivalScale: a number or (game) => number; König's fields are stronger).
export function rivalFactor(game) {
  const ps = game.path?.rivalScale;
  const k = typeof ps === 'function' ? ps(game) : ps ?? 1;
  return difficultyRivals(game) * k;
}
function difficultyRivals(game) {
  const r = difficultyOf(game).rivals ?? 1;
  if (typeof r === 'number') return r;
  const t = game.state.absTurn || 0;
  if (t <= r[0][0]) return r[0][1];
  for (let i = 1; i < r.length; i++) {
    const [t1, v1] = r[i];
    const [t0, v0] = r[i - 1];
    if (t <= t1) return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
  }
  return r[r.length - 1][1];
}

export function noRoofs(game) {
  return !!difficultyOf(game).noRoofs;
}
