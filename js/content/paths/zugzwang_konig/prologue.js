// Zugzwang König's career: the prologue, six chapters. (Written in pass 3; see docs/konig/BRIEF.md.)
const ch = (n, title, sub) => ({ id: `konig.pro.${n}`, title, sub, beats: [`(${title})`] });
export const PROLOGUE = [
  ch(1, 'I. 04:30', 'Königsstätten Bayern Institute for Raceumas · Bavaria'),
  ch(2, 'II. FORTY-ONE STEPS', 'The east stairs'),
  ch(3, 'III. THE COMMITTEE', 'The long room'),
  ch(4, 'IV. THE CAR AT THE GATE', 'Königsstätten'),
  ch(5, 'V. THE INVITATION', 'Tracen Academy, by post'),
  ch(6, 'VI. FAREWELL', 'The yard'),
];
