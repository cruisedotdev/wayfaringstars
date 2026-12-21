// The path-select record wall (ui/recordwall.js): one LP per path, in menu order.
//
// A sleeve is one flat colour with one big text symbol in the middle: a text glyph, never an
// emoji. The sleeve sets a symbol font, and U+FE0E after a character asks for its plain form
// where it also has an emoji one.
//
//   cast   — the CAST id, for the bio and racing data a sealed record shows
//   song   — the theme that plays when the record is out (and in races, and on the ending screen)
//   bg     — the sleeve's colour
//   ink    — the symbol's colour
//   sym    — the symbol
//   label  — [paper, ring] for the label in the middle of the disc
//   bio    — optional: replaces the cast bio on a sealed record (the cast bios are written to Lüft)
//
// An entry keyed 'theme:<cast id>' is a theme with no record on the wall: only `cast` and `song`,
// for the race music (ui/racemusic.js), like a disc's characters' themes.

// Every record is off-white paper and black ink, sleeve and label alike.
const PAPER = '#efede6';
const INK = '#111111';
const LOOK = { bg: PAPER, ink: INK, label: [PAPER, INK] };

export const RECORDS = {
  eureka_luft: {
    cast: 'luft', song: 'assets/soundtracks/EurekaLuftTheme.mp3', sym: '♫', ...LOOK,
    bio: 'Once the Duchess of Königsstätten Bayern, until the stairs. Since then, an exile, struck from the house register and shipped off to Japan, where she is Seat 7 of the Star Exchange Program and the half-sister nobody in Bavaria is allowed to mention.',
  },
  zugzwang_konig: {
    cast: 'konig', song: 'assets/soundtracks/ZugzwangKonigTheme.mp3', sym: '♚', ...LOOK,
    bio: 'Heiress of Königsstätten Bayern, later its Head of Estate. At 186 centimeters she’s the tallest runner in any field. She is the strongest in the world, at 17, but how long can she keep this up? Pressure is mounting, and the king may lose her crown, and everything she wanted to do in life.',
  },
  man_o_war: {
    cast: 'manowar', song: 'assets/soundtracks/ManOWarTheme.mp3', sym: '☢︎', ...LOOK,   // hydrogen bomb
    bio: 'Three American G1s, and the biggest mouth one can find. Picks up new hobbies and new people every week, and drops both the second they get boring. Finding someone flashier, explosive, and cooler seemed impossible back in America, but Japan makes her feel like she’s going out of style. One must learn that the spotlight doesn’t have to stay on them, or how to keep every light in the room on her no matter what.',
  },
  agnes_flight: {
    cast: 'flight', song: 'assets/soundtracks/AgnesFlightTheme.mp3', sym: '🜁', ...LOOK,    // air (alchemical)
    bio: 'Agnes blood, and the inventor of the family. She’ll tell you she’s the smartest person in the room, and while most likely true, she’s the least liked in it, too. Wishing to be noticed by the people she adores, she must grapple with her stress and goals, and not obsess herself into death.',
  },
  black_caviar: {
    cast: 'caviar', song: 'assets/soundtracks/BlackCaviarTheme.mp3', sym: '☪︎', ...LOOK,
    bio: 'A simple girl, from Hunter Victorium in Australia. She is kind, and apologetic, and rather easy to push away. Being famous frightens her worse than the dark does, and she sleeps with a lamp on. To be a star, you have to shine, and she must choose whether to dim, or to beam.',
  },
  agnes_khan: {
    cast: 'khan', song: 'assets/soundtracks/AgnesKhanTheme.mp3', sym: '⁂', ...LOOK,   // the three goddesses
    bio: 'Agnes blood, raised in Mongolia by her grandmother, and a zealot of the three goddesses who would bleed for them. Eejee, a spirit only she can feel, talks to her every day, whispering ill tones and subjugating messages, forcing Khan to serve the holy. Doesn’t care if she wins. She’d rather push everyone around her to, like the goddesses intended...',
  },
  'theme:venus': { cast: 'venus', song: 'assets/soundtracks/VenusPaquesTheme.mp3' },
};
