// NIGHTS, on the title screen (docs/khan/HORROR18.md §6): which of the nights in Agnes Khan's horror this browser's seen, and the small things that were found on them.
// It's there once a run's been finished (recall.js), and there's a gap for everything that hasn't been seen or found. It never says what any of it means.
//
//   anyNights() → bool     nightsScreen() → Promise, until it's closed
//
// What was found is in the night's own file (content's horror/deck/, finds: { key: 'What it was.' }).
import { h, win, btn, modal } from '../dom.js';
import { recall } from './recall.js';
import { DECK } from '../../content/paths/agnes_khan/horror/deck/index.js';
import { DID } from '../../content/paths/agnes_khan/horror/deck/exam_ask.js';

const NAMES = {
  n1: 'THE FIRST TAPE', n2: 'THE SECOND TAPE', n3: 'THE THIRD TAPE', n4: 'ROOM 214', n5: 'NOBODY HERE', n6: 'THE RACE', n7: 'THE WASHROOM', n8: 'THE LETTER', n9: 'THE PHONE', n10: 'THE SAME MORNING', n11: 'THE CORRIDOR', n12: 'THE SNOW', n13: 'THE LAKE', n14: 'THE CHURCH', n15: 'THE DOOR',
  turf: 'THE RACE INDOORS', fest: 'THE FESTIVAL', chairs: 'MUSICAL CHAIRS', hunt: 'THE TREASURE HUNT', story: 'GHOST STORIES', tank: 'THE AQUARIUM', sea: 'THE SEA UPSTAIRS', ward: 'THE LONG WARD', lullaby: 'THE HUMMING', exam: 'THE EXAM', drill: 'THE FIRE DRILL', trench: 'THE TRENCH', stairs: 'THE STAIRCASE', umbrella: 'LOST AND FOUND', fair: 'THE DAY BEFORE THE FAIR',
};
const WAS = {
  ...DID, n7: 'You went to wash your face.', n8: 'You wrote to your mother.', n9: 'You found your phone under the mattress.', n10: 'You had the same morning again.', n12: 'You went out in the snow and listened for the pump.', n13: 'You went home over the lake.', n14: 'You went to church.', n15: 'Somebody knocked, and you had to decide who to let in.',
};
const FINDS = Object.fromEntries(DECK.map((n) => [n.id.replace('khan.hor.', ''), n.finds || {}]));

export const anyNights = () => (recall.get()?.runs || 0) > 0;
export function nightsScreen() {
  const m = recall.get() || { seen: {}, finds: {}, runs: 0 }; const ids = Object.keys(NAMES); const got = (id) => (Array.isArray(m.finds[id]) ? m.finds[id] : []);
  return modal((close) => win(`NIGHTS · ${ids.filter((id) => m.seen[id]).length}/${ids.length}`, [
    h('div.codex-grid', ids.map((id) => {
      if (!m.seen[id]) return win('???', h('div.faint', 'Not seen yet.'), { cls: 'locked' });
      return win(NAMES[id], [h('div', WAS[id]), ...Object.entries(FINDS[id] || {}).map(([k, t]) => (got(id).includes(k) ? h('div.codex-hint', t) : h('div.codex-hint.faint', '???')))]);
    })),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
}
