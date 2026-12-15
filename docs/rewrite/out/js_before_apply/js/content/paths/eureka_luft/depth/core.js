// Depth-pass content: path-level data the engine reads (date places, the morning that's only Lüft's).
// Words for each character live in their own module.

// Dates (evening, once Khan is at Together or above). taste: how Khan feels about the place.
// loud: costs a hyperacusic Lüft stress unless she has the earplugs (and gives a little adaptation).
// Tokyo places are out while she's home in Bavaria (post-stage, hailed the house); the last four
// are Bavaria's, for when Khan is there with her.
const BAVARIA = { all: [{ phase: 'post' }, { hail: 'house' }] };
const TOKYO = { not: BAVARIA };
export const DATES = [
  { id: 'roof', name: 'The roof, with mandarins', price: 800, taste: { khan: 'love' }, when: TOKYO, desc: 'A net of mandarins and a clear sky. She calls every star by the wrong name.' },
  { id: 'riverbank', name: 'The Tama riverbank at night', price: 0, taste: { khan: 'like' }, when: TOKYO, desc: 'Dark water and the odd jogger. Nobody there knows who you are.' },
  { id: 'planetarium', name: 'The planetarium in Ikebukuro', price: 3000, taste: { khan: 'like' }, when: TOKYO, desc: 'Dark and quiet. She’ll correct the narrator.' },
  { id: 'aquarium', name: 'The aquarium at Shinagawa', price: 2500, taste: { khan: 'like' }, when: TOKYO, desc: 'Blue light behind thick glass, and the quietest crowd in Tokyo.' },
  { id: 'mongolian', name: 'A Mongolian place in Shin-Ōkubo', price: 7000, taste: { khan: 'love' }, when: TOKYO, desc: 'Buuz, milk tea, and a cook she can argue with in her grandmother’s language.' },
  { id: 'festival', name: 'A temple festival', price: 4000, loud: true, taste: { khan: 'love' }, when: TOKYO, desc: 'Taiko, food stalls and a crowd you can’t move through. She’ll be in heaven.' },
  { id: 'karaoke', name: 'Karaoke', price: 6000, loud: true, taste: { khan: 'like' }, when: TOKYO, desc: 'She knows every hymn on the machine. There are no hymns on the machine.' },
  { id: 'arcade', name: 'The game centre', price: 3000, loud: true, taste: { khan: 'neutral' }, when: TOKYO, desc: 'Crane games and a rhythm cabinet.' },
  { id: 'french', name: 'A French restaurant in Ginza', price: 28000, taste: { khan: 'dislike' }, when: TOKYO, desc: 'Tiny portions on white tablecloths. The silence costs extra.' },
  { id: 'fireworks', name: 'The Sumida River fireworks', price: 2000, loud: true, taste: { khan: 'love' }, desc: 'Twenty thousand shells over the river. Every one of them a gunshot.', when: { all: [TOKYO, { month: [7, 8] }] } },
  // Scenes for these four are in romance.js (date:<id>).
  { id: 'yamanote', name: 'The Yamanote line, all the way round', price: 400, taste: { khan: 'like' }, when: TOKYO, desc: 'An hour on the loop line after the rush, going nowhere.' },
  { id: 'snow', name: 'Fuchu under snow', price: 0, taste: { khan: 'love' }, when: { all: [TOKYO, { month: [1, 2] }] }, desc: 'The one night a year it settles. Snow eats sound.' },
  { id: 'hakone', name: 'A night in Hakone', price: 38000, taste: { khan: 'love' }, when: { all: [TOKYO, { phase: 'post' }] }, desc: 'A ryokan on the river with paper doors that slide shut, and a stone bath under the trees.' },
  {
    id: 'chapel', name: 'The old chapel above the village', price: 0, taste: { khan: 'love' }, when: BAVARIA,
    desc: 'Whitewash, one candle and somebody else’s god. She brings her own.',
    line: 'Khan lights a candle for each of her goddesses in somebody else’s church and asks you not to tell the priest. You sit at the back for an hour and listen to nothing at all.',
  },
  {
    id: 'starnberg', name: 'The lake at Starnberg', price: 1500, taste: { khan: 'like' }, when: BAVARIA,
    desc: 'Grey water, a boathouse that’s always shut, and swans who want your bread.',
    line: 'You walk the shore until it’s dark. Khan tries to bless a swan, and it hisses at her, and she says that counts.',
  },
  {
    id: 'christkindl', name: 'The Christmas market in Munich', price: 3000, loud: true, taste: { khan: 'love' }, when: { all: [BAVARIA, { month: 12 }] },
    desc: 'Roast almonds, wooden stars, and a brass band on the town-hall balcony.',
    line: 'Khan buys a wooden star for each goddess and a paper cone of almonds for you, and stands right under the band with her eyes shut.',
  },
  {
    id: 'hut', name: 'The hut above the treeline', price: 2500, taste: { khan: 'love' }, when: { all: [BAVARIA, { month: [6, 7, 8, 9] }] },
    desc: 'Three hours’ climb to a stone hut with a stove and one window. She says it’s the nearest thing to the steppe in Europe.',
  },
];

export const ROMANCES = {
  khan: {
    thorn: { id: 'khan', rivalry: 20 },
    // Not before the third year: it's enemies to lovers, a slow burn.
    ready: { all: [{ bond: 'khan', gte: 60 }, { rivalry: 'khan', gte: 35 }, { careerYear: { gte: 3 } }] },
    yes: 'luft.khan.move.yes',
    no: 'luft.khan.move.no',
    cooldown: 6,
  },
};

// Lüft's own morning: the stairs.
export const MORNINGS = [
  {
    id: 'stairs', label: 'Dreamt of the stairs', priority: 25, path: 'eureka_luft',
    when: { any: [{ meter: 'fracture', gte: 40 }, { meter: 'stress', gte: 50 }] }, chance: 0.3,
    mods: { stress: 4, worth: -1 },
    text: [
      'Forty-one stairs. You counted them on the way down. You count them again every time.',
      'A hand between your shoulder blades. You always wake before the bottom.',
      { when: { flag: 'stairsClue', eq: 'lilies' }, text: 'The stairwell smelled of lilies again. You can still smell them with your eyes open.' },
      { when: { flag: 'stairsClue', eq: 'boots' }, text: 'Steel soles on stone, coming down after you. You wake up with your hands over your ears.' },
      { when: { flag: 'stairsClue', eq: 'humming' }, text: 'Somebody humming on the landing above. You almost know the tune this time.' },
    ],
  },
  // A bad stretch (config.stress.stretch): the morning says so before the hub does.
  {
    id: 'heavy', label: 'Heavy', priority: 20, path: 'eureka_luft', when: { stretch: true }, chance: 0.6,
    mods: { energy: -5 },
    text: [
      'The alarm goes three times before your body does anything about it.',
      'You sit on the edge of the bed with one sock on for twenty minutes. Then the other sock.',
      'You find yourself at the sink with the toothbrush in your mouth and no idea how long you’ve been standing there.',
      'Breakfast is a cup of tea that goes cold next to your hand.',
      { when: { all: [{ phase: 'post' }, { hail: 'house' }] }, text: 'The bells go at six. You count them and lose count at four, and stay in bed while the yard fills up.' },
      { when: { trait: 'depressed' }, text: 'Nothing happened. Nothing’s going to happen. You lie under it anyway and watch the light crawl across the ceiling.' },
    ],
  },
];

export const EVENING_TEXT = {
  // Plain lines only (the engine can't gate these), so nothing here assumes Khan is in the room or
  // that Lüft is still at Tracen. Bavaria has its own drink lines (index.js relocation).
  sleep: [
    'You’re in bed by nine with the light off and the blanket over your head.',
    'Lights out early. You lie there and let the building hum you under.',
    'Lights out at half past eight. You’re asleep before you’ve decided to be.',
  ],
  call: [
    'Your grandmother answers on the second ring, the way she always does, as if she’s been sitting by the phone.',
    'Your grandfather picks up, says “Yes,” and holds the receiver out into the room. You hear your grandmother’s slippers on the tatami.',
  ],
  drinkMachine: [
    'The machine round the back hums at fifty hertz. The can is very cold, and the first mouthful is very quiet.',
    'Two cans from the machine round the back. You finish the first standing there, with the coins for the second still in your other hand.',
  ],
  drinkBar: ['Six stools, no name, and a bartender who turns the television down when he sees you come in.'],
  drinkRoom: ['You drink in the dark with the window open so the room won’t smell of it.'],
};

export default { dates: DATES };
