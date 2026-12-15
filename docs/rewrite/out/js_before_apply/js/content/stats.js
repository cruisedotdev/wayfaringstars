// The six core stats, grade bands, aptitudes, running styles, moods and meters.

export const STATS = [
  { id: 'speed', short: 'SPD', name: 'Speed', desc: 'Top speed. Matters most at the break and in the final spurt.' },
  { id: 'stamina', short: 'STA', name: 'Stamina', desc: 'How long you can hold a pace before your legs give out. Essential over 2400m.' },
  { id: 'strength', short: 'STR', name: 'Strength', desc: 'Power out of the gate and through the corners. Also helps in a fight.' },
  { id: 'willpower', short: 'WIL', name: 'Willpower', desc: 'Keeps you going when your stamina is gone. Helps resist cravings, intimidation and breakdowns.' },
  { id: 'intelligence', short: 'INT', name: 'Intelligence', desc: 'Clean breaks, positioning and reading a race. Opens up smarter choices in scenes.' },
  { id: 'charisma', short: 'CHA', name: 'Charisma', desc: 'Friendships. Also helps you intimidate a field.' },
];
export const STAT_IDS = STATS.map((s) => s.id);
export const statById = Object.fromEntries(STATS.map((s) => [s.id, s]));

const GRADE_BANDS = [[900, '★'], [800, 'SS'], [700, 'S'], [600, 'A'], [500, 'B'], [400, 'C'], [300, 'D'], [200, 'E'], [100, 'F'], [0, 'G']];
export function grade(v) {
  for (const [min, g] of GRADE_BANDS) if (v >= min) return g;
  return 'G';
}

// Aptitude letter → multiplier on stat effectiveness in a race.
export const APT = { S: 1.03, A: 1.0, B: 0.96, C: 0.91, D: 0.85, E: 0.78, F: 0.7, G: 0.6 };
export const APT_KEYS = ['turf', 'dirt', 'sprint', 'mile', 'medium', 'long'];
export function distCat(distance) {
  if (distance <= 1400) return 'sprint';
  if (distance <= 1800) return 'mile';
  if (distance <= 2400) return 'medium';
  return 'long';
}
export const DIST_NAMES = { sprint: 'Sprint', mile: 'Mile', medium: 'Medium', long: 'Long' };

export const STYLES = {
  front: { name: 'Front-runner', short: 'FRT', desc: 'Breaks fast and tries to stay ahead of everyone. Burns stamina early.' },
  stalker: { name: 'Stalker', short: 'STK', desc: 'Sits just behind the leaders and goes past them in the stretch.' },
  closer: { name: 'Closer', short: 'CLS', desc: 'Settles mid-pack and finishes hard. Can get boxed in.' },
  deep: { name: 'Deep Closer', short: 'DEP', desc: 'Drops to the back and saves everything for one late run.' },
};

export const MOODS = { '-2': 'Awful', '-1': 'Low', '0': 'Steady', '1': 'Good', '2': 'Great' };

// Core meters every path has. Paths add their own (see path.meters).
// display: 'number' | 'bar' | 'arrow' (changes shown as ↑/↓ only) | 'hidden'
export const CORE_METERS = {
  energy: { label: 'Energy', min: 0, max: 100, display: 'bar' },
  stress: { label: 'Stress', min: 0, max: 100, display: 'bar' },
  mood: { label: 'Mood', min: -2, max: 2, display: 'mood' },
  money: { label: 'Money', min: -99999999, max: 1e12, display: 'money' },
  debt: { label: 'Debt', min: 0, max: 1e12, display: 'money', invert: true },
  renown: { label: 'Renown', min: 0, max: 1e9, display: 'number' },
  standing: { label: 'Standing', min: -100, max: 100, display: 'number' },
  alcohol: { label: 'Alcohol', min: 0, max: 100, display: 'arrow', vice: true, levels: ['Sober', 'Thirsty', 'Craving', 'Dependent', 'Drowning'] },
  gambling: { label: 'Gambling', min: 0, max: 100, display: 'arrow', vice: true, levels: ['Clean', 'Curious', 'Hooked', 'Chasing', 'Ruined'] },
};

export function viceLevel(def, v) {
  const lv = def.levels;
  return lv[Math.min(lv.length - 1, Math.floor(v / (100 / lv.length + 0.0001)))];
}

export function standingLabel(v) {
  if (v <= -60) return 'Disgraced';
  if (v <= -20) return 'Exiled';
  if (v < 15) return 'Nobody';
  if (v < 40) return 'Known';
  if (v < 70) return 'Esteemed';
  return 'Nobility';
}
