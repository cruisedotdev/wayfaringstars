// Day-to-day life: romance stage names, morning states, stat milestones, evening flavour.
// Engine side: js/engine/life.js, js/engine/evening.js. Paths can add their own mornings
// (path.mornings) and override any text here.

// Romance track (separate from bond). Endings' { romance: id } means stage 3 (Together) or above.
export const ROMANCE_STAGES = [
  { name: 'Roommates', sub: 'Two beds, one window, and her shrine on the shelf.' },
  { name: 'Thorn in your side', sub: 'She gets under your skin. She means to.' },
  { name: 'Something there', sub: 'You notice when she isn’t in the room.' },
  { name: 'Together', sub: 'Neither of you has a word for it yet. You’re using “together.”' },
  { name: 'Steady', sub: 'It’s been tested, and it held.' },
];

// Morning states: rolled at the start of every turn. The first match by priority wins.
//   when / chance: conditions (see conditions.js; `hangover`, `withdrawal`, `slept` are handy here)
//   mods: { energy, stress, worth, train (gain mult), fail (+fail chance), race: { stats, noise } }
//   text: lines (strings, or { when, text } variants); one is picked.
export const MORNINGS = [
  {
    id: 'hungover', label: 'Hungover', priority: 50, when: { hangover: { gte: 1 } },
    mods: (game) => {
      const sev = Math.min(3, game.state.hangover || 1);
      return { energy: -8 * sev, fail: 0.06 * sev, train: 1 - 0.05 * sev, race: { stats: 1 - 0.025 * sev, noise: 1 + 0.15 * sev } };
    },
    text: [
      'Your head is a struck bell. Every sound in the corridor lands twice.',
      'You wake up with your shoes on and a taste like old coins.',
      'The light through the curtain hurts. So does the radiator, and the birds, and your own pulse.',
      { when: { all: [{ rstage: 'khan', gte: 3 }, { here: 'khan' }] }, text: 'Khan has left a glass of water and two aspirin on your desk, and pointedly no note.' },
    ],
  },
  {
    id: 'shaking', label: 'Shaking', priority: 45, when: { withdrawal: { gte: 1 } },
    mods: (game) => ({ fail: 0.05 + 0.02 * Math.min(3, game.state.vice?.dry || 1), train: 0.92, race: { stats: 0.98 } }),
    text: [
      'Your hands won’t hold still. You sit on them until they do, and they don’t.',
      'You sweat through the sheets and the sheets are cold.',
      'Toothbrush, cup, comb. Everything rattles in your hand.',
    ],
  },
  {
    id: 'badsleep', label: 'Slept badly', priority: 30, when: { meter: 'stress', gte: 60 },
    chance: (game) => (game.state.owned?.panels ? 0.35 : 0.65),
    mods: { energy: -10, train: 0.95 },
    text: [
      'You lie awake and listen to the building settle. Every pipe has an opinion.',
      'You fall asleep at four and the alarm goes at six.',
      'You slept, technically.',
    ],
  },
  {
    id: 'rested', label: 'Rested', priority: 20,
    when: { any: [{ slept: 'early' }, { all: [{ meter: 'stress', lt: 35 }, { chance: 0.25 }] }] },
    mods: { energy: 8, train: 1.05 },
    text: [
      'You wake before the alarm, and for a minute nothing hurts.',
      'Eight hours. You’d forgotten what that does.',
      { when: { all: [{ rstage: 'khan', gte: 3 }, { here: 'khan' }] }, text: 'Five o’clock. Khan hums the dawn prayer under her breath instead of drumming it. You fall back asleep to it.' },
    ],
  },
  {
    id: 'ordinary', label: 'Ordinary', priority: 0, mods: {},
    text: [
      'An ordinary morning. Rice, miso, the radiator knocking.',
      'Grey sky over the track. You lace your shoes.',
      { when: { all: [{ met: 'khan' }, { rstage: 'khan', lt: 3 }, { here: 'khan' }] }, text: 'BOOM. BOOM. BOOM. Khan’s drum, five o’clock sharp.' },
      { when: { all: [{ rstage: 'khan', gte: 3 }, { here: 'khan' }] }, text: 'Khan hums the dawn prayer. The drum stays on its nail now.' },
    ],
  },
];

// Stat milestones: crossing one shows a card once and unlocks something. The race tactics read
// the stat directly (racesim.js `minStat`); other unlocks check { flag: 'ms_<id>' } or the stat.
export const MILESTONES = [
  { id: 'int_b', stat: 'intelligence', gte: 500, title: 'READ THE PACE', sub: 'Intelligence B', desc: 'New race tactic in the early and middle stages: Read the pace.' },
  { id: 'wil_b', stat: 'willpower', gte: 500, title: 'BREATHE', sub: 'Willpower B', desc: 'A new way out of cravings: breathe it down. It always works, but it costs energy.' },
  { id: 'spd_b', stat: 'speed', gte: 500, title: 'SNAP START', sub: 'Speed B', desc: 'New gate tactic: Snap start.' },
  { id: 'str_b', stat: 'strength', gte: 500, title: 'SHOULDERS', sub: 'Strength B', desc: 'New final-corner tactic: Force a lane.' },
  { id: 'sta_b', stat: 'stamina', gte: 500, title: 'SECOND WIND', sub: 'Stamina B', desc: 'New middle-stage tactic: Second wind.' },
  { id: 'cha_c', stat: 'charisma', gte: 200, title: 'SMALL TALK', sub: 'Charisma E', desc: 'In the evening you can introduce two people to each other.' },
];

// Evening options' flavour. Paths override with path.eveningText.
export const EVENING_TEXT = {
  title: 'EVENING',
  sleep: ['You’re in bed by nine with the light off.', 'Lights out early. The building hums you under.'],
  call: ['The payphone in the lobby eats coins fast.'],
  drinkMachine: ['The machine behind Dormitory B hums at fifty hertz. The can is very cold.'],
  drinkBar: ['Six stools and a bartender who doesn’t ask.'],
  drinkRoom: ['You drink in the dark with the window open, so the room won’t smell of it.'],
};
