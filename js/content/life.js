// Day-to-day life: romance stage names, morning states, stat milestones, evening flavour.
// Engine side: js/engine/life.js, js/engine/evening.js. Paths can add their own mornings
// (path.mornings) and override any text here.

// Romance track (separate from bond). Endings' { romance: id } means stage 3 (Together) or above.
export const ROMANCE_STAGES = [
  { name: 'Roommates', sub: 'She drums at five in the morning, and you have to live with her.' },
  { name: 'Thorn in your side', sub: 'She annoys you, and she’s doing it on purpose.' },
  { name: 'Something there', sub: 'You notice when she isn’t in the room, and you hate that you notice.' },
  { name: 'Together', sub: 'Neither of you has a word for it yet, so you’re using “together,” and it makes your face hot every time.' },
  { name: 'Steady', sub: 'She’s seen you at your worst, and she stayed.' },
];

// Khan sleeps in the same room as the player (Lüft's path): Room 214 in the Program or as Tracen
// alumnae, unless she moved to Dormitory D ("Then go."); after the Program, wherever Lüft lives if
// Khan followed her hail and hasn't left her since.
const KHAN_ROOM = { all: [
  { met: 'khan' }, { here: 'khan' },
  { any: [
    { all: [{ any: [{ phase: 'program' }, { hail: 'tracen' }] }, { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } }] },
    { all: [{ flag: 'khanFollowed', in: ['free', 'house'] }, { notFlag: 'khanLeft' }] },
  ] },
] };
const HEARS = { notTrait: 'silence' };

// Morning states: rolled at the start of every turn. The first match by priority wins.
//   when / chance: conditions (see conditions.js; `hangover`, `withdrawal`, `slept` are handy here)
//   mods: { energy, stress, train (gain mult), fail (+fail chance), race: { stats, noise } }; any other
//   key that names a meter moves that meter (canon: worth)
//   text: lines (strings, or { when, text } variants); one is picked. Variants that match win most
//   of the time, so sound lines are variants (gated on hearing) with a deaf one beside them.
export const MORNINGS = [
  {
    id: 'hungover', label: 'Hungover', priority: 50, when: { hangover: { gte: 1 } },
    mods: (game) => {
      const sev = Math.min(3, game.state.hangover || 1);
      return { energy: -8 * sev, fail: 0.06 * sev, train: 1 - 0.05 * sev, race: { stats: 1 - 0.025 * sev, noise: 1 + 0.15 * sev } };
    },
    text: [
      { when: HEARS, text: 'Your head is a struck bell. Every sound in the corridor lands twice.' },
      'You wake up with your shoes still on and a horrible taste in your mouth.',
      { when: HEARS, text: 'The light through the curtain hurts. So does the radiator, and the birds outside, and your own pulse.' },
      { when: { trait: 'silence' }, text: 'The light through the curtain hurts. Your pulse is thudding in your teeth.' },
      'You stand up too fast, and the room tips over to the left and stays there.',
      { when: { all: [{ rstage: 'khan', gte: 3 }, KHAN_ROOM, { any: [{ suspicion: 'khan', gte: 1 }, { flag: 'khanKnowsDrink' }] }] }, text: 'Khan has left a glass of water and two aspirin on your desk, and no note, and Khan leaves notes for everything, so you know exactly how mad she is.' },
    ],
  },
  {
    id: 'shaking', label: 'Shaking', priority: 45, when: { withdrawal: { gte: 1 } },
    mods: (game) => ({ fail: 0.05 + 0.02 * Math.min(3, game.state.vice?.dry || 1), train: 0.92, race: { stats: 0.98 } }),
    text: [
      'Your hands won’t hold still. You sit on them until they stop, and they don’t stop.',
      'You sweat through the sheets, and then the sheets go cold, and you lie in them anyway.',
      'Your toothbrush rattles against the cup the whole time you hold it.',
    ],
  },
  {
    id: 'badsleep', label: 'Slept badly', priority: 30, when: { meter: 'stress', gte: 60 },
    chance: (game) => (game.state.owned?.panels ? 0.35 : 0.65),
    mods: { energy: -10, train: 0.95 },
    text: [
      { when: HEARS, text: 'You lie awake listening to the building settle. Every pipe in the walls is knocking tonight.' },
      { when: HEARS, text: 'A tap is dripping two floors down, and you lie there and count it until the window goes light.' },
      { when: { trait: 'silence' }, text: 'You lie awake in the quiet. It’s worse at night, when there’s nothing to look at but the ceiling.' },
      'You fall asleep at four and the alarm goes at six.',
      'You slept. Technically. Like, an hour.',
    ],
  },
  {
    id: 'rested', label: 'Rested', priority: 20,
    when: { any: [{ slept: 'early' }, { all: [{ meter: 'stress', lt: 35 }, { chance: 0.25 }] }] },
    mods: { energy: 8, train: 1.05 },
    text: [
      'You wake up before the alarm, and for a whole minute nothing hurts.',
      'Eight hours! You’d forgotten what eight hours does to a person.',
      { when: { all: [{ rstage: 'khan', gte: 3 }, KHAN_ROOM, HEARS] }, text: 'Five o’clock. Khan hums the dawn prayer under her breath instead of drumming it, for you, and you fall back asleep to it.' },
    ],
  },
  {
    id: 'ordinary', label: 'Ordinary', priority: 0, mods: {},
    text: [
      { when: { all: [{ phase: 'program' }, HEARS] }, text: 'An ordinary morning. Rice and miso soup, and the radiator knocking away by the window.' },
      'You eat breakfast standing up at the window and don’t taste a bite of it.',
      'Gray sky over the track. You lace up your shoes.',
      { when: { all: [{ rstage: 'khan', lt: 3 }, KHAN_ROOM, HEARS] }, text: 'Khan’s drum goes off at five o’clock sharp, three booms, and every one of them goes straight through your pillow and into your skull.' },
      { when: { all: [{ rstage: 'khan', gte: 3 }, KHAN_ROOM, HEARS] }, text: 'Khan hums the dawn prayer, sitting on the edge of your bed. She hasn’t touched the drum in weeks.' },
      { when: { all: [{ rstage: 'khan', gte: 3 }, KHAN_ROOM, { trait: 'silence' }] }, text: 'Khan signs the dawn prayer at the shelf, slowly, turned so you can follow along.' },
    ],
  },
];

// Stat milestones: crossing one shows a card once and unlocks something. The race tactics read
// the stat directly (racesim.js `minStat`); other unlocks check { flag: 'ms_<id>' } or the stat.
export const MILESTONES = [
  { id: 'int_b', stat: 'intelligence', gte: 500, title: 'READ THE PACE', sub: 'Intelligence B', desc: 'New race tactic in the early and middle stages: Read the pace.' },
  { id: 'wil_b', stat: 'willpower', gte: 500, title: 'BREATHE', sub: 'Willpower B', desc: 'New way out of cravings: Breathe it down. Always works. Costs energy.' },
  { id: 'spd_b', stat: 'speed', gte: 500, title: 'SNAP START', sub: 'Speed B', desc: 'New gate tactic: Snap Start.' },
  { id: 'str_b', stat: 'strength', gte: 500, title: 'SHOULDERS', sub: 'Strength B', desc: 'New final-corner tactic: Force a lane.' },
  { id: 'sta_b', stat: 'stamina', gte: 500, title: 'SECOND WIND', sub: 'Stamina B', desc: 'New middle-stage tactic: Second wind.' },
  { id: 'cha_c', stat: 'charisma', gte: 200, title: 'SMALL TALK', sub: 'Charisma E', desc: 'New evening option: Introduce two people.' },
];

// Evening options' flavour. Paths override with path.eveningText.
export const EVENING_TEXT = {
  title: 'EVENING',
  sleep: ['You’re in bed by nine with the light off.', 'Lights out early. You fall asleep to the building humming.'],
  call: ['The payphone in the lobby goes through your ten-yen coins fast.'],
  drinkMachine: ['The machine behind Dormitory B hums at fifty hertz. The can is very cold.'],
  trouble: ['You walk until four in the morning and nothing much happens, except you come home with somebody else’s lighter in your pocket and no memory of how it got there.'],
  drinkBar: ['Six stools and a bartender who doesn’t ask.'],
  drinkRoom: ['You drink in the dark with the window open, so the room won’t smell of it.'],
};
