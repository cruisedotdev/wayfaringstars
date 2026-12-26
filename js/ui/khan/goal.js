// What she's here to do, at the top of the screen (Agnes Khan's horror; docs/khan/HORROR18.md). It's for people who get lost, and OPTIONS decides how much of it there is:
// off, normal (for a few seconds when it changes, and again when she hasn't got any further for a while) or always.
//
//   goal(E) → { set(text), got(), step(dt), clear() }     E: { root, V }, so maze.js's E does
//     set(text)    what it is now. The same one again does nothing. null: there isn't one     got()    she's got a bit further, so there's no need to say it again yet
//   flatGoal(text)   the same thing on a page, for the versions in words (null when it's off)
//
// text: what, and never how. "Find the five things on the list." and not "Turn left at the drum."
import { h } from '../dom.js';

const FIRST = 7; const AGAIN = 50; const mode = () => document.body.dataset.hints || 'normal';
export function goal(E) {
  const el = h('div.k3-goal', { role: 'status' }); el.hidden = true; E.root.append(el); let text = null; let up = 0; let idle = 0;
  const show = (on) => { const yes = on && !!text && mode() !== 'off'; if (el.hidden === !yes) return; el.hidden = !yes; };
  E.V?.onEnd?.(() => el.remove());
  return {
    set(t) { if (t === text) return; text = t; el.textContent = t || ''; up = FIRST; idle = 0; show(!!t); }, got() { idle = 0; }, clear() { text = null; show(false); },
    step(dt) { if (!text) return; up -= dt; idle += dt; if (idle > AGAIN) { idle = 0; up = FIRST; } show(mode() === 'always' || up > 0); },
    get text() { return text; },
  };
}
export const flatGoal = (t) => (t && mode() !== 'off' ? h('p.k3-goal.flat', t) : null);
