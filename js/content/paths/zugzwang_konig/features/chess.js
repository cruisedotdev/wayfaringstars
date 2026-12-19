// Zugzwang König, round three (docs/konig/PLAN.md §5, 131): the chess read. Before a G1 or a house
// race the field is a board (engine/chess.js: the rules, the grade, the move; ui/chess.js: the
// widget). This file is her config: when it comes, how much it's worth, and its words.
//
//   state   s.kp.chess { n, right, half, off, wrong, skip, clean, early, late, seen, moved }
//   numbers a right read +3% race-day stats, a right opening with the wrong mark +1%, a wrong
//           opening −2% (−3% with the wrong mark too). The move at the final corner: clean doubles a
//           good read to the line (+6%) and takes a bad one back to nothing; early turns a good read
//           into its cost, and makes a bad one half again worse; late loses a good read. The window is
//           ±150 ms (±210 the first time), 50 ms tighter at Pressure 100.
import * as C from '../committee.js';

const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

export const chess = {
  // The same races as the heartbeat at the gate (index.js heart.raceBefore).
  when: (game, race) => race.grade === 'G1' || C.goalsThisYear(game).some((g) => g.race === race.id && !g.status),
  // (committee.js keeps s.kp; this is its default if a race ever came first.)
  state: (game) => ((game.state.kp ||= { goals: [], last: {}, touch: {} }).chess ||= {}),
  // Whose notes: House Müller's (race theory) or House Asche's when they're with her, else Linder's.
  source(game) {
    const m = game.state.m;
    const mu = m.hMuller ?? 0;
    const as = m.hAsche ?? 0;
    if (mu >= 50 && mu >= as) return 'MÜLLER’S NOTES';
    if (as >= 50) return 'ASCHE’S NOTES';
    return 'LINDER’S NOTES';
  },
  read: { right: 0.03, half: 0.01, off: -0.02, wrong: -0.03 },
  move: { at: 'corner', lead: 700, travel: 1900, win: 150, firstWin: 210, tight: 50, meter: 'pressure', gain: 2, early: 1.5 },
  text: {
    title: 'THE READ',
    moveTitle: 'THE MOVE',
    openings: {
      lead: { label: 'Lead from the gate', desc: 'Take the rail and set the pace.', cue: () => 'Kick as you come off the turn.' },
      squeeze: { label: 'Sit and squeeze', desc: 'Let the speed go. Sit behind it and go through in the turn.', cue: () => 'Go when the gap opens.' },
      bait: { label: 'Bait your mark', desc: 'Sit a length off. Get your mark to go too early.', cue: (t) => `Go as ${t.mark} commits.` },
    },
    notes: {
      forward: (t) => `Gate ${t.gate}, ${t.name}: listed as a ${t.style.toLowerCase()}, but she’s been told to go forward today.`,
      back: (t) => `Gate ${t.gate}, ${t.name}: she won’t lead today. She’s been told to sit in behind.`,
      threat: (t) => `Gate ${t.gate}, ${t.name}: her last three workouts were the best in this field. She’s the one to beat.`,
      flat: (t) => `Gate ${t.gate}, ${t.name}: she’s had a cough all week and won’t be at her best.`,
      none: () => 'Nothing new. The field runs as listed.',
    },
    legend: '♚ you · ♛ the favorite · ♜ ♝ ♞ the next three · ♟ the rest',
    help: [
      'Speed: any piece except a pawn on the FRT row, drawn inside you (a lower gate, left of ♚).',
      'Any speed: Sit and squeeze. No speed: Bait your mark if she’s on the STK row. Otherwise, Lead from the gate.',
      'Your mark is the ♛, unless the notes say she’s off (then it’s the ♜) or name someone else as the one to beat.',
      'The notes are true. Told to go forward: she’s on FRT today. Told to sit: STK.',
      'Right read: race stats up. Wrong opening: down. The wrong mark makes either one smaller.',
    ],
    grades: { right: 'Right read', half: 'Right opening, wrong mark', off: 'Wrong opening, right mark', wrong: 'Wrong read' },
    why: {
      squeeze: (t) => `Speed inside you: ${list(t.speed)}. The right read: Sit and squeeze, mark ${t.mark}.`,
      bait: (t) => `No speed inside you, and ${t.mark} runs as a stalker. The right read: Bait your mark, mark ${t.mark}.`,
      lead: (t) => `No speed inside you, and ${t.mark} doesn’t run as a stalker. The right read: Lead from the gate, mark ${t.mark}.`,
    },
    moveLines: { clean: 'You go at the right moment.', early: 'You go too soon.', late: 'You go too late.' },
  },
};

export default { chess };
