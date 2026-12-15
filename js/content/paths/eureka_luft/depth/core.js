// Depth-pass content: path-level data the engine reads (date places, the morning that's only Lüft's).
// Words for each character live in their own module.

// Dates (evening, once Khan is at Together or above). taste: how Khan feels about the place.
// loud: costs a hyperacusic Lüft stress unless she has the earplugs (and gives a little adaptation).
// Tokyo places are out while she's home in Bavaria (post-stage, hailed the house); the last four
// are Bavaria's, for when Khan is there with her.
const BAVARIA = { all: [{ phase: 'post' }, { hail: 'house' }] };
const TOKYO = { not: BAVARIA };
export const DATES = [
  { id: 'roof', name: 'The roof', price: 800, taste: { khan: 'love' }, when: TOKYO, desc: 'A clear sky.' },
  { id: 'riverbank', name: 'The Tama riverbank at night', price: 0, taste: { khan: 'like' }, when: TOKYO, desc: 'Dark water and the odd jogger.' },
  { id: 'planetarium', name: 'The planetarium in Ikebukuro', price: 3000, taste: { khan: 'like' }, when: TOKYO, desc: 'Dark and quiet for a whole hour.' },
  { id: 'aquarium', name: 'The aquarium at Shinagawa', price: 2500, taste: { khan: 'like' }, when: TOKYO, desc: 'Big blue tanks and a quiet crowd.' },
  { id: 'mongolian', name: 'A Mongolian place in Shin-Ōkubo', price: 7000, taste: { khan: 'love' }, when: TOKYO, desc: 'Buuz, the Mongolian mutton dumplings, salty milk tea, and a really loud cook.' },
  { id: 'festival', name: 'A temple festival', price: 4000, loud: true, taste: { khan: 'love' }, when: TOKYO, desc: 'Taiko, the huge festival drums, food stalls and a crowd you can’t move through. She’ll be in heaven.' },
  { id: 'karaoke', name: 'Karaoke', price: 6000, loud: true, taste: { khan: 'like' }, when: TOKYO, desc: 'A little room you rent by the hour with a microphone in it.' },
  { id: 'arcade', name: 'The game center', price: 3000, loud: true, taste: { khan: 'neutral' }, when: TOKYO, desc: 'A loud arcade with a shit ton of games.' },
  { id: 'french', name: 'A French restaurant in Ginza', price: 28000, taste: { khan: 'dislike' }, when: TOKYO, desc: 'Tiny portions on white tablecloths. Wow. So posh.' },
  { id: 'fireworks', name: 'The Sumida River fireworks', price: 2000, loud: true, taste: { khan: 'love' }, desc: 'Twenty thousand vibrant firework shells over the river. Why do they even do this?', when: { all: [TOKYO, { month: [7, 8] }] } },
  // Scenes for these four are in romance.js (date:<id>).
  { id: 'yamanote', name: 'The Yamanote line, all the way round', price: 400, taste: { khan: 'like' }, when: TOKYO, desc: 'An hour on the loop line after the rush.' },
  { id: 'snow', name: 'Fuchū under snow', price: 0, taste: { khan: 'love' }, when: { all: [TOKYO, { month: [1, 2] }] }, desc: 'The one night a year it settles.' },
  { id: 'hakone', name: 'A night in Hakone', price: 38000, taste: { khan: 'love' }, when: { all: [TOKYO, { phase: 'post' }] }, desc: 'A ryokan by a creek.' },
  {
    id: 'chapel', name: 'The old chapel above the village', price: 0, taste: { khan: 'love' }, when: BAVARIA,
    desc: 'A Christian church, yet, Khan will make do.',
    line: 'Khan lights a candle for each of her three goddesses in somebody else’s church and asks you, very seriously, not to tell the priest. Then you sit in the back pew together for an hour, and nothing in the whole building makes a sound. You can tell she, despite being such a zealot, respects the establishment and the ideals made for it. A rare, rare piece of kindness from her soul. The Khan you know would ask the priest to convert.',
  },
  {
    id: 'starnberg', name: 'The lake at Starnberg', price: 1500, taste: { khan: 'like' }, when: BAVARIA,
    desc: 'Murky gray water with nice swans.',
    line: 'You walk the shore until it’s dark. Khan tries to bless a swan, arms up, full scripture, and it hisses and comes at her with its wings out. She tries to let it bite her, but you pull her away and scold her like crazy. The girl kind of likes it. Freaky.',
  },
  {
    id: 'christkindl', name: 'The Christmas market in Munich', price: 3000, loud: true, taste: { khan: 'love' }, when: { all: [BAVARIA, { month: 12 }] },
    desc: 'A town hall parade.',
    line: 'Khan buys a wooden star and a paper cone of almonds for you, then goes and stands right under the band with her eyes shut, while you wait at the back of the crowd, as far from the trumpets as you can get.',
  },
  {
    id: 'hut', name: 'The hut above the treeline', price: 2500, taste: { khan: 'love' }, when: { all: [BAVARIA, { month: [6, 7, 8, 9] }] },
    desc: 'Khan says it’s the nearest thing to the steppe in Europe.',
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
      'Forty-one steps. In the dream you count them on the way down, the way you did that night, and you always wake up on forty, one short of the floor. Fuck. You really want to know who did that to you.',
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
      'You sit on the edge of the bed, dissasociating for 20 minutes.',
      'You find yourself at the sink with the toothbrush in your mouth and no idea how long you’ve been standing there.',
      'Breakfast is a cup of tea that goes cold next to your hand.',
      { when: { all: [{ phase: 'post' }, { hail: 'house' }] }, text: 'The two bells go at half past four. You hear both of them, and you lie there anyway while two hundred pairs of footsteps go down to the yard without you.' },
      { when: { trait: 'depressed' }, text: 'Nothing happened. Nothing’s going to happen. You lie there anyway and watch the light move across the ceiling.' },
    ],
  },
];

export const EVENING_TEXT = {
  // Plain lines only (the engine can't gate these), so nothing here assumes Khan is in the room or
  // that Lüft is still at Tracen. Bavaria has its own drink lines (index.js relocation).
  sleep: [
    'You’re in bed by nine with the light off and the blanket over your head.',
    'Lights out early. You fall asleep to the building humming.',
    'Lights out at half past eight. You’re asleep before you’ve decided to be.',
  ],
  call: [
    'Your grandmother answers on the second ring, the way she always does.',
    'Your grandfather picks up, says “Yes,” and holds the receiver out into the room. You hear your grandmother’s slippers on the tatami.',
  ],
  drinkMachine: [
    'The beer machine around the back hums at fifty hertz, low enough that you can stand it. The can is very cold.',
    'Two cans of beer from the machine around the back. You finish the first one standing right there, with the coins for the second still in your other hand.',
  ],
  drinkBar: ['Six stools say dormant, and the bartender already knows you. He turns the television down as you walk in.'],
  drinkRoom: ['You drink in the dark with the window open so the room won’t smell of it.'],
};

export default { dates: DATES };
