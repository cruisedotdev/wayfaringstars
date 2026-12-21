// Zugzwang König (docs/konig/PLAN.md §5, 131, remade after the playtest): the chess read. Before a
// G1 or a house race she solves a real chess puzzle (engine/chess.js: the rules and the checking;
// ui/chess.js: the board; chess_puzzles.js: the positions, each from a real game or a textbook mate).
//
//   tier      how hard a puzzle she gets, from her strongest rival in the paddock: the longer the
//             rival's odds against hers, the easier (a field of long shots: a mate in one). A named
//             rival (the cast: Man O' War, Venus Paques…) makes it at least a 4.
//   fail      race-day stats −6%. Solving it changes nothing: she races as she is.
//   hint      Intelligence over 950: a hint each move.
//   helper    Parcae (features/parcae.js), once met: bond 40+, his hint comes up on its own before each
//             of her moves; 80+, he tells her the move. In his green, glitching (ui/chess.js).
//   state     s.kp.chess { n, solved, failed, seenIds }
import * as C from '../committee.js';
import { PUZZLES } from './chess_puzzles.js';
import { CHESS_LINES } from './parcae.js';

export const chess = {
  // The same races as the heartbeat at the gate (index.js heart.raceBefore).
  when: (game, race) => race.grade === 'G1' || C.goalsThisYear(game).some((g) => g.race === race.id && !g.status),
  // (committee.js keeps s.kp; this is its default if a race ever came first.)
  state: (game) => ((game.state.kp ||= { goals: [], last: {}, touch: {} }).chess ||= {}),
  puzzles: PUZZLES,
  tier(game, race, { me, rival }) {
    const ratio = rival.odds / Math.max(1, me.odds);
    let t = ratio >= 40 ? 1 : ratio >= 12 ? 2 : ratio >= 4 ? 3 : ratio >= 1.5 ? 4 : 5;
    if (rival.cast) t = Math.max(4, Math.min(5, t + 1));
    return t;
  },
  fail: -0.06,
  hint: { stat: 'intelligence', gte: 950 },
  helper(game) {
    const b = game.state.bonds?.parcae;
    if (!b?.met || (b.bond ?? 0) < 40) return null;
    // The squares he marks: three or four, one of them right; two from 60; from 80, only the right one.
    const marks = b.bond >= 80 ? 1 : b.bond >= 60 ? 2 : 3 + (game.state.absTurn % 2);
    return { mode: b.bond >= 80 ? 'answer' : 'hint', name: 'PARCAE', color: game.content.cast.parcae?.color || '#a0ffa0',
      lines: CHESS_LINES, seed: game.state.absTurn, marks };
  },
  text: {
    title: 'THE READ',
    sub: 'I’ve always strategized. It’s in my nature, and my mother’s, too.',
    pass: 'I could picture it clearly. I will win.',
    fail: 'This race, however, my mind fogged. I couldn’t see the track perfectly.',
  },
};

export default { chess };
