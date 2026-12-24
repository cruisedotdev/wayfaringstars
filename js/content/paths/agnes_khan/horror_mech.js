// (stub)
import { playEvent } from '../../../engine/scenes.js';
import { eventById } from '../../../engine/events.js';
import { resolveEnding } from '../../../engine/progression.js';
export async function horrorTurn(game, io, { skipTurn }) {
  const s = game.state;
  s.flags.horrorEnd ||= 'offerance'; s.flags.endBy = 'horror'; s.pendingEnding = resolveEnding(game);
}
export { playEvent, eventById };
