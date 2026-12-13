// Depth-pass content: path-level data the engine reads (date places, the morning that's only Lüft's).
// Words for each character live in their own module.

// Dates (evening, once Khan is at Together or above). taste: how Khan feels about the place.
// loud: costs a hyperacusic Lüft stress unless she has the earplugs (and gives a little adaptation).
export const DATES = [
  { id: 'roof', name: 'The dorm roof, with mandarins', price: 800, taste: { khan: 'love' }, desc: 'A net of mandarins and a clear sky. She calls every star by the wrong name.' },
  { id: 'riverbank', name: 'The Tama riverbank at night', price: 0, taste: { khan: 'like' }, desc: 'Dark water and the odd jogger. Nobody there knows who you are.' },
  { id: 'planetarium', name: 'The planetarium in Ikebukuro', price: 3000, taste: { khan: 'like' }, desc: 'Dark and quiet. She’ll correct the narrator.' },
  { id: 'aquarium', name: 'The aquarium at Shinagawa', price: 2500, taste: { khan: 'like' }, desc: 'Blue light behind thick glass, and the quietest crowd in Tokyo.' },
  { id: 'mongolian', name: 'A Mongolian place in Shin-Ōkubo', price: 7000, taste: { khan: 'love' }, desc: 'Buuz, milk tea, and a cook she can argue with in her grandmother’s language.' },
  { id: 'festival', name: 'A temple festival', price: 4000, loud: true, taste: { khan: 'love' }, desc: 'Taiko, food stalls and a crowd you can’t move through. She’ll be in heaven.' },
  { id: 'karaoke', name: 'Karaoke', price: 6000, loud: true, taste: { khan: 'like' }, desc: 'She knows every hymn on the machine. There are no hymns on the machine.' },
  { id: 'arcade', name: 'The game centre', price: 3000, loud: true, taste: { khan: 'neutral' }, desc: 'Crane games and a rhythm cabinet.' },
  { id: 'french', name: 'A French restaurant in Ginza', price: 28000, taste: { khan: 'dislike' }, desc: 'Tiny portions on white tablecloths. The silence costs extra.' },
  { id: 'fireworks', name: 'The Sumida River fireworks', price: 2000, loud: true, taste: { khan: 'love' }, desc: 'Twenty thousand shells over the river. Every one of them a gunshot.', when: { month: [7, 8] } },
];

export const ROMANCES = {
  khan: {
    thorn: { id: 'khan', rivalry: 20 },
    ready: { all: [{ bond: 'khan', gte: 60 }, { rivalry: 'khan', gte: 35 }] },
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
];

export const EVENING_TEXT = {
  sleep: [
    'You’re in bed by nine with the light off and the radiator knocking.',
    'Lights out early. You lie there and let the building hum you under.',
    'You go to bed before Khan does, which never happens. She tiptoes, badly.',
  ],
  call: [
    'Your grandmother answers on the second ring, the way she always does, as if she’s been sitting by the phone.',
    'Your grandfather picks up and immediately shouts for your grandmother. You hear her slippers on the tatami.',
  ],
  drinkMachine: ['The machine behind Dormitory B hums at fifty hertz. The can is very cold, and the first mouthful is very quiet.'],
  drinkBar: ['Six stools, no name, and a bartender who turns the television down when he sees you come in.'],
  drinkRoom: ['You drink in the dark with the window open so the room won’t smell of it.'],
};

export default { dates: DATES };
