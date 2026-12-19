// Great Houses & institutions of the Wayfaring Stars AU (from the AU outline / Umapedia drafts).
// tier: 3 = Great House, 2 = Major House, 1 = Minor House, 0 = institution / none.
// ancestors: lore ancestors used by inheritance. factors are 1–3 stars per stat.
// Descriptions marked PLACEHOLDER are stubs to be written.

export const HOUSES = {
  konigsstatten: {
    name: 'Königsstätten Bayern', short: 'Königsstätten', country: 'GER', tier: 3,
    colors: 'sapphire & gold',
    motto: 'Die Krone wird nicht geerbt. Sie wird ertragen.', // "The crown is not inherited. It is endured."
    desc: 'King’s Stables Bavaria (consol. 25 May 1948). A matrilineal house of near-mythic reputation, run on a knighthood system: aspirants train for a place as Squires, bound to a senior racer, and rise to Knight only by proof of a G1 win. Known the world over for its ‘debuffing’ style, which wears a rival’s confidence down through positioning, the gaze and the ground-shaking noise of steel-soled boots, rather than wasting energy on simply being faster.',
    ancestors: [
      { id: 'konig_brecher', name: 'König Brecher', note: 'Founder (1919–1968). Formalized the knighthood.', factors: { willpower: 3, strength: 2 } },
      { id: 'konig_der_herzen', name: 'König Der Herzen', note: 'The refiner (1941–1989). Codified the debuffing style.', factors: { intelligence: 3, charisma: 1 } },
      { id: 'zwischenzug', name: 'Zwischenzug König', note: 'Led the Global Circuit Campaign, which sent squires abroad to study foreign tracks. Now headmistress of KBIR.', factors: { stamina: 2, intelligence: 2 } },
      { id: 'spiesskonig', name: 'Spießkönig', note: 'Head of Estate. Mother to one daughter by blood, and to two by oath.', factors: { speed: 2, willpower: 2, strength: 1 } },
    ],
  },
  mejiro: {
    name: 'Mejiro Estates', short: 'Mejiro', country: 'JP', tier: 3, colors: 'green & white',
    desc: 'Mejiro Estates (est. 1958, Tokyo). One of the three Great Houses outside Tracen, green and white, with its own academy on the old estate grounds and a devotion to the long-distance races, the spring Tennō Shō above all, that borders on the religious. Famously polite, famously rich, and the house Königsstätten has been glaring at across the starting line of every Japan Cup since the first one.',
    ancestors: [],
  },
  claiborne: {
    name: 'Claiborne Farm', short: 'Claiborne', country: 'USA', tier: 3, colors: 'orange',
    desc: 'Claiborne Farm (est. 1910, Paris, Kentucky). The great American house, in a plain orange it has never once seen a reason to change. Its runners are raised on dirt and on the conviction that nobody alive can stare them down, and when Königsstätten’s squires came touring in the Global Circuit Campaign, it was Claiborne that sent them home with their codex in need of serious revision.',
    ancestors: [],
  },
  godolphin: { name: 'Godolphin', short: 'Godolphin', country: 'UK', tier: 2, colors: 'royal blue', desc: 'Godolphin (est. 1992, Dubai, with its English quarters at Newmarket). A young house with an old name and the deepest pockets in the sport, it sends its runners in royal blue to every major meeting on four continents and wins at a rate its older neighbors find downright vulgar.', ancestors: [] },
  calumet: { name: 'Calumet', short: 'Calumet', country: 'USA', tier: 2, colors: 'devil’s red & blue', desc: 'Calumet (est. 1924, Lexington, Kentucky). Devil’s red and blue. Took the American Triple Crown twice over in the 1940s, a glory its members still bring up at every supper, and has spent every decade since trying, at enormous expense, for a third.', ancestors: [] },
  hunter_victorium: { name: 'Hunter Victorium', short: 'Victorium', country: 'AUS', tier: 2, colors: 'black & salmon', desc: 'Hunter Victorium (est. 1961, Victoria). Black with salmon spots, the loudest silks in the Southern Hemisphere on the shyest house in it. Victorium trains sprinters on the country tracks outside Melbourne, and is presently enduring the great and frankly terrifying honor of an unbeaten runner, Black Caviar, who would very much prefer nobody made a fuss.', ancestors: [] },
  versailles: { name: 'Royal Stables of Versailles', short: 'Versailles', country: 'FRA', tier: 2, colors: 'white & gold', desc: 'Royal Stables of Versailles (est. 1682, by royal charter, as the house will remind you at every opportunity). White and gold. The oldest house in France, run out of the old royal training grounds across the road from the palace, turning out graceful middle-distance runners with impeccable manners, and at present Venus Paques, the happiest world-class runner anyone has ever had the pleasure of losing to.', ancestors: [] },
  selman: { name: 'Selman Makkarech', short: 'Makkarech', country: 'MOR', tier: 1, colors: 'green & red', desc: 'Selman Makkarech (Marrakesh). A small house in green and red, trained on the long sand loops at the edge of the desert, few in number and bottomless in stamina. Sends one runner abroad a decade, and expects her to come home with something to show for it.', ancestors: [] },
  pazo_lis: { name: 'Pazo Lis', short: 'Pazo Lis', country: 'SPA', tier: 1, colors: 'crimson', desc: 'Pazo Lis (Galicia). A crimson-silked family out of a granite manor house on the Galician coast, where it rains most days of the year and the house trains through every one of them. Heavy-ground specialists to the last girl, and insufferably proud of it.', ancestors: [] },
  blue_uma: { name: 'Blue Uma', short: 'Blue Uma', country: 'DEN', tier: 1, colors: 'blue', desc: 'Blue Uma (Copenhagen). Denmark’s only house of note, in plain blue, small enough that its whole roster fits around one dining table, and does, every Sunday. It has few G1s to its name and a positively obsessive devotion to training science, every page of which it publishes free of charge, to the lasting chagrin of every house that sells its own.', ancestors: [] },
  greenwich: { name: 'Greenwich Showracer & Nontrack Facilities', short: 'Greenwich', country: 'USA', tier: 1, colors: 'green', desc: 'Greenwich Showracer & Nontrack Facilities (Greenwich, Connecticut). A house in green that began as an exhibition company, putting runners in parades, halftime shows and the odd film, and only took up proper racing in the 1980s when somebody’s daughter turned out to be fast. Nobody has ever fixed the name, and the house insists nobody ever will.', ancestors: [] },
  agnes: { name: 'Agnes Family', short: 'Agnes', country: 'JP', tier: 1, colors: 'lab-coat white', desc: 'Agnes Family (Japan). Lab-coat white. A bloodline of high intellectuals, researchers, inventors, a florist or two and the odd zealot, who race the way they do everything else, by working it out on paper first. At Tracen in 2002: Flora, Flight and their cousin Khan, who cannot share a table for an hour without somebody raising her voice, and it’s usually Khan.', ancestors: [] },
  riddle: { name: 'Riddle’s Faraway', short: 'Riddle’s', country: 'USA', tier: 1, colors: 'black & gold', desc: 'Riddle’s Faraway (est. 1918, Kentucky). A small American house in black and gold, with a single hallway of trophies and, at present, the loudest runner on two continents: Man O’ War, three G1s and no indoor voice. Most people now know the house only as the place she’s from.', ancestors: [] },
  shadana: { name: 'Shadana Starcourse', short: 'Shadana', country: 'CHN', tier: 1, colors: 'TBA', desc: 'Shadana Starcourse (Qinghai). A young house founded by a handful of trainers who wanted a Chinese name on the world rankings, and who run their squad on a plateau course so high that visiting teams bring oxygen. Nobody outside the house has seen its silks yet, and the colors have been ‘to be announced’ since 1999.', ancestors: [] },
  tracen: {
    name: 'Tracen Academy', short: 'Tracen', country: 'JP', tier: 0, colors: 'Tracen blue',
    desc: 'Founded by Eclipse alongside the academy’s other founders, in Fuchū. Still the top racing academy in the world, if only just, and faltering, which is why it now hosts the Star Exchange (WS) Program: twelve foreign stars, three years each, and you win or you go home.',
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
