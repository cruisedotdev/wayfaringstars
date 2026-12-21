// Zugzwang König, round three (docs/konig/PLAN.md §5): the feature modules. Each one owns its file
// and default-exports any of:
//   events, mail, dates, diary, crises, castLife, giftLines, chatter, …   merged like the other parts
//   rules            [..]   added before the end checks
//   panels           [..]   hub windows (KÖNIGSSTÄTTEN), after COMMITTEE and the War Map
//   actions          [..]   day actions (like House Business)
//   hooks            { turnStart, turnEnd, afterAction, raceResult } → effects (applied quietly;
//                    say things with game.notice or s.turnNotes). They run before mech.js's own.
//   raceDayMods(game, race) → { stats: { id: × }, labels: [] }   multiplied in
//   checkPenalty(game, check) → { pen, why }                      added up
//   traitDefs        { id: def }   König's traits (js/content/traits.js shape), merged into content
//   chess            the chess read's config (engine/chess.js; only features/chess.js has one)
//   extraAction(game) → true: one more action today (Sleepless, features/traits.js)
import chess from './chess.js';
import institute from './institute.js';
import parcae from './parcae.js';
import duels from './duels.js';
import spotlight from './spotlight.js';
import crises from './crises.js';
import warCouncil from './war_council.js';
import npcs from './npcs.js';
import traits from './traits.js';

export const FEATURES = [chess, institute, duels, spotlight, crises, warCouncil, npcs, traits, parcae];
