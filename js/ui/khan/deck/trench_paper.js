// What's written down in the trench, and what's in front of her eyes (Agnes Khan's horror; docs/khan/HORROR18.md §4).
//
//   letter(root, open, acts)   the message. acts: { 'WHAT IT SAYS ON THE BUTTON': fn }, and it's put away after any of them     postcard(root, done)   what's sent home for her when she's lost
//   mask(root) → { set({ k, wet }) or set(null), slit(k) }     k: how far down it's come, wet: how fogged up it is. slit: what she sees through the periscope
import { btn, h } from '../../dom.js';

// She's crossed some of it out. It's in the same order as she wrote it.
export const LETTER = ['Dear Emee,', 'I’m fine, so you can stop asking. They’re looking after me here. I get up early and I run a lot, and the food’s good.', ['I want to come home.'], 'I’ve got everything I need, so please don’t send anything. Don’t ring the school. They’ll only tell you that I’m fine.', ['I think somebody’s'], 'You don’t have to come. It’s a long way, and I won’t be here when you get here.', 'They’re looking after me.', 'Agnes'];
export const letterEl = () => h('div.trench-letter', LETTER.map((t) => (Array.isArray(t) ? h('p', h('s', t[0])) : h('p', t))));
export function letter(root, open, acts) { const row = h('div.actions', Object.entries(acts).map(([t, f]) => btn(t, () => { box.remove(); f(); }, { cls: 'pixel' }))); const box = h('div.trench-sheet', { role: 'dialog', 'aria-label': 'The message' }, letterEl(), row); root.append(box); row.querySelector('button')?.focus({ preventScroll: true }); return box; }
// The card has got all of the lines on it already, and you cross out whatever isn't true.
export const CARD = [['I am quite well.', 1], ['I have been admitted into hospital and am going on well.', 1], ['I am being sent down to the base.', 0], ['I have received your letter.', 1], ['Letter follows at first opportunity.', 1]];
export const cardEl = () => h('div.trench-card', h('p.small', 'NOTHING is to be written on this side except the date and the signature of the sender. Sentences not required may be erased.'), CARD.map(([t, out]) => h('p', out ? h('s', t) : t)), h('p.name', 'A. Khan'));
export function postcard(root, done) { const box = h('div.trench-sheet', { role: 'dialog', 'aria-label': 'A postcard' }, cardEl(), h('div.actions', btn('LET GO OF IT', () => { box.remove(); done(); }, { cls: 'pixel' }))); root.append(box); box.querySelector('button').focus({ preventScroll: true }); return box; }

const NS = 'http://www.w3.org/2000/svg'; const el = (n, a = {}, ...c) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); e.append(...c); return e; };
export function mask(root) {
  // Two round windows in a lot of rubber. What's on the inside of them is drawn as dots, the same as everything else, and the dots get bigger.
  const dot = el('circle', { cx: 2, cy: 2, r: 0, fill: '#d8d8d8' }); const eye = (x) => [el('circle', { cx: x, cy: 50, r: 42.5, fill: 'none', stroke: '#8a8a8a', 'stroke-width': 1.2 }), el('circle', { cx: x, cy: 50, r: 45, fill: 'none', stroke: '#3a3a3a', 'stroke-width': 3 })];
  const id = `trf${Math.random().toString(36).slice(2, 8)}`; const svg = el('svg', { viewBox: '0 0 200 100', preserveAspectRatio: 'xMidYMid slice', class: 'trench-mask', 'aria-hidden': 'true' }, el('defs', {}, el('pattern', { id, width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'scale(0.24)' }, dot)), ...[53, 147].map((x) => el('circle', { cx: x, cy: 50, r: 42, fill: `url(#${id})` })), el('path', { 'fill-rule': 'evenodd', fill: '#000', d: `M-200 -100H400V200H-200Z ${[53, 147].map((x) => `M${x - 42} 50a42 42 0 1 0 84 0a42 42 0 1 0 -84 0Z`).join(' ')}` }), ...eye(53), ...eye(147)); svg.style.display = 'none'; const box = h('div.trench-slit', { 'aria-hidden': 'true' }); box.hidden = true; root.append(svg, box);
  return { set(o) { if (!o || o.k <= 0) { svg.style.display = 'none'; return; } svg.style.display = ''; svg.style.transform = o.k < 1 ? `translateY(${-(1 - Math.min(1, o.k)) * 92}%)` : ''; dot.setAttribute('r', (Math.max(0, o.wet) ** 1.15 * 2.35).toFixed(2)); }, slit(k) { box.hidden = k < 0.02; box.style.setProperty('--k', k.toFixed(3)); } };
}
