// The goddesses, over the loudspeakers (Agnes Khan's horror; docs/khan/HORROR18.md): what they say is written in their own color, and the short orders are heard as well, in the voice that says the
// rules (tools/order-voice.py, assets/horror/orders.mp3). Khan never answers.
//
//   pa(E) → { say(who, text, o), step(dt), stop(), busy }     E: { root, V }
//     who: 'darley' | 'godolphin' | 'byerley' | null     o: { order: a key of ORDERS, v, pan, rate, ms, over: true (it doesn't wait for whatever's there already, and it's put somewhere else on the screen) }
//   flatPa(who, text)   the same thing on a page
//
// With Gentler horror nothing's heard, and only one of them is on the screen at a time.
import { h } from '../dom.js';
import { snd } from './snd.js';
import { TINT } from '../../content/paths/agnes_khan/horror/deal.js';

export const ORDERS = ['faster', 'turn', 'left', 'right', 'stop', 'go', 'up', 'down', 'wrong', 'late', 'again', 'still', 'climb', 'mask', 'keep', 'back', 'run', 'out', 'sit', 'now'];
export const SPOKEN = { faster: 'Faster.', turn: 'Turn around.', left: 'Left.', right: 'Right.', stop: 'Stop.', go: 'Go.', up: 'Get up.', down: 'Get down.', wrong: 'Wrong way.', late: 'You’re late.', again: 'Again.', still: 'Stand still.', climb: 'Climb.', mask: 'Mask on.', keep: 'Keep moving.', back: 'Go back.', run: 'Run.', out: 'Get out.', sit: 'Sit down.', now: 'Now.' };
const soft = () => document.body.classList.contains('gentle');
export function pa(E) {
  const box = h('div.k3-pa', { 'aria-live': 'polite' }); E.root.append(box); const next = []; const live = []; snd.ready('orders', 'paclick'); E.V?.onEnd?.(() => box.remove());
  const put = ({ who, text, o }) => {
    const p = h(`p${who ? `.${who}` : ''}`, { style: who ? { color: TINT[who] } : {} }, text); if (o.over && !soft()) Object.assign(p.style, { position: 'absolute', left: `${8 + Math.random() * 56}%`, top: `${40 + Math.random() * 260}px` }); box.append(p); live.push({ p, over: !!o.over, t: (o.ms || Math.max(1500, text.length * 68)) / 1000 });
    if (!soft()) { snd.play('paclick', { v: 0.3, pan: o.pan || 0 }); const k = ORDERS.indexOf(o.order); if (k >= 0) snd.play('orders', { take: k, v: o.v ?? 0.8, pan: o.pan || 0, rate: o.rate || 1, at: 0.12 }); }
  };
  return {
    say(who, text, o = {}) { const q = { who, text, o }; if (o.over && !soft()) put(q); else next.push(q); },
    step(dt) { for (let i = live.length - 1; i >= 0; i--) { const l = live[i]; l.t -= dt; if (l.t < 0.4) l.p.classList.add('gone'); if (l.t <= 0) { l.p.remove(); live.splice(i, 1); } } if (next.length && !live.some((l) => !l.over)) put(next.shift()); },
    stop() { next.length = live.length = 0; box.replaceChildren(); }, get busy() { return next.length + live.length > 0; },
  };
}
export const flatPa = (who, text) => h('p.k3-pa1', { style: who ? { color: TINT[who] } : {} }, text);
