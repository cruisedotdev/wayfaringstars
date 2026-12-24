// (stub)
export const DREAM = { open: ['Dark.'], stay: ['You stay where you are.'], turned: { darley: ['She turns away.'], godolphin: ['She turns away.'], byerley: ['She turns away.'] }, ignored: { darley: ['Nothing.'], godolphin: ['Nothing.'], byerley: ['Nothing.'] }, small: { darley: ['Red.'], godolphin: ['Blue.'], byerley: ['Amber.'] } };
import { swear } from './mech.js';
export default { events: [
  { id: 'khan.oath', pool: 'dream:special', priority: 90, once: true, title: 'x', when: { all: [{ calYear: { gte: 2003 } }, { notFlag: 'oath' }] }, beats: ['Who?', { choice: ['luft', 'flight', 'flora', 'caviar'].map((id) => ({ text: `{cast:${id}}`, do: { fn: swear(id) } })) }] },
  ...['darley', 'godolphin', 'byerley'].map((g) => ({ id: `khan.name.${g}`, pool: `dream:${g}`, once: true, priority: 5, title: 'x', when: { meter: `g${g[0].toUpperCase()}${g.slice(1)}`, gte: 40 }, beats: ['Name.', { do: { flags: { [`named_${g}`]: true } } }] })),
] };
