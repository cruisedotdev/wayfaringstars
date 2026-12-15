// Great Houses & institutions of the Wayfaring Stars AU (from the AU outline / Umapedia drafts).
// tier: 3 = Great House, 2 = Major House, 1 = Minor House, 0 = institution / none.
// ancestors: lore ancestors used by inheritance. factors are 1–3 stars per stat.
// Descriptions marked PLACEHOLDER are stubs to be written.

export const HOUSES = {
  konigsstatten: {
    name: 'Königsstätten Bayern', short: 'Königsstätten', country: 'GER', tier: 3,
    colors: 'sapphire & gold',
    motto: 'Die Krone wird nicht geerbt. Sie wird ertragen.', // "The crown is not inherited. It is endured."
    desc: 'King’s Stables Bavaria (consol. 25 May 1948). A matrilineal house run on a knighthood system where aspirants enter as Squires bound to a senior racer, and rise to Knight only with a G1. Known for a "debuffing" style that wears down rivals’ confidence with positioning, eye contact and the noise of their run.',
    ancestors: [
      { id: 'konig_brecher', name: 'König Brecher', note: 'Founder (1919–1968). Formalised the knighthood.', factors: { willpower: 3, strength: 2 } },
      { id: 'konig_der_herzen', name: 'König Der Herzen', note: 'The refiner (1941–1989). Codified the debuffing style.', factors: { intelligence: 3, charisma: 1 } },
      { id: 'zwischenzug', name: 'Zwischenzug König', note: 'Global Circuit Campaign (b. 1962). Headmistress of KBIR.', factors: { stamina: 2, intelligence: 2 } },
      { id: 'spiesskonig', name: 'Spießkönig', note: 'Head of Estate. Mother to one daughter by blood, and to two by oath.', factors: { speed: 2, willpower: 2, strength: 1 } },
    ],
  },
  mejiro: {
    name: 'Mejiro Estates', short: 'Mejiro', country: 'JP', tier: 3, colors: 'green & white',
    desc: 'One of the three biggest names outside Tracen, with its own academy. PLACEHOLDER.',
    ancestors: [],
  },
  claiborne: {
    name: 'Claiborne Farm', short: 'Claiborne', country: 'USA', tier: 3, colors: 'orange',
    desc: 'The great American house. PLACEHOLDER.',
    ancestors: [],
  },
  godolphin: { name: 'Godolphin', short: 'Godolphin', country: 'UK', tier: 2, colors: 'royal blue', desc: 'PLACEHOLDER.', ancestors: [] },
  calumet: { name: 'Calumet', short: 'Calumet', country: 'USA', tier: 2, colors: 'devil’s red & blue', desc: 'PLACEHOLDER.', ancestors: [] },
  hunter_victorium: { name: 'Hunter Victorium', short: 'Victorium', country: 'AUS', tier: 2, colors: 'black & salmon', desc: 'PLACEHOLDER.', ancestors: [] },
  versailles: { name: 'Royal Stables of Versailles', short: 'Versailles', country: 'FRA', tier: 2, colors: 'white & gold', desc: 'PLACEHOLDER.', ancestors: [] },
  selman: { name: 'Selman Makkarech', short: 'Makkarech', country: 'MOR', tier: 1, colors: 'green & red', desc: 'PLACEHOLDER.', ancestors: [] },
  pazo_lis: { name: 'Pazo Lis', short: 'Pazo Lis', country: 'SPA', tier: 1, colors: 'crimson', desc: 'PLACEHOLDER.', ancestors: [] },
  blue_uma: { name: 'Blue Uma', short: 'Blue Uma', country: 'DEN', tier: 1, colors: 'blue', desc: 'PLACEHOLDER.', ancestors: [] },
  greenwich: { name: 'Greenwich Showracer & Nontrack Facilities', short: 'Greenwich', country: 'USA', tier: 1, colors: 'green', desc: 'PLACEHOLDER.', ancestors: [] },
  agnes: { name: 'Agnes Family', short: 'Agnes', country: 'JP', tier: 1, colors: 'lab-coat white', desc: 'A Japanese bloodline of high intellectuals: researchers, inventors and the odd zealot. PLACEHOLDER.', ancestors: [] },
  riddle: { name: 'Riddle’s Faraway', short: 'Riddle’s', country: 'USA', tier: 1, colors: 'black & gold', desc: 'Small American house, home of Man O’ War. PLACEHOLDER.', ancestors: [] },
  shadana: { name: 'Shadana Starcourse', short: 'Shadana', country: 'CHN', tier: 1, colors: 'TBA', desc: 'PLACEHOLDER.', ancestors: [] },
  tracen: {
    name: 'Tracen Academy', short: 'Tracen', country: 'JP', tier: 0, colors: 'Tracen blue',
    desc: 'Founded by Eclipse alongside the academy’s other founders. Currently the top racing academy in the world, albeit faltering, and host of the Star Exchange (WS) Program.',
    ancestors: [
      { id: 'eclipse', name: 'Eclipse', note: '"Eclipse first, the rest nowhere." The academy’s first star.', factors: { speed: 2, stamina: 2, willpower: 1 } },
    ],
  },
  none: { name: 'Houseless', short: '—', country: '', tier: 0, desc: 'No family name to speak of.', ancestors: [] },
};

export function ancestorById(id) {
  for (const h of Object.values(HOUSES)) {
    const a = h.ancestors.find((x) => x.id === id);
    if (a) return { ...a, house: h };
  }
  return null;
}
