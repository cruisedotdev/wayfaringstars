// Eejee's light (Agnes Khan's career): a yellow shimmer over the one button they want pressed, with
// words popping in and out of it, and lines of text in a goddess's color.
//
//   shimmer(button, words, io) → the same button, lit      tinted('div.ln.narr', text, color) → element
import { h } from '../dom.js';

// No motion: Reduced motion (Options), the gentler horror setting, or the system's own setting.
export const still = () => document.body.classList.contains('calm') || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function shimmer(btn, words = []) {
  if (!btn || btn.classList.contains('eejee')) return btn;
  btn.classList.add('eejee');
  const list = words.length ? words : ['..!'];
  if (still()) {
    btn.append(h('span.ee-still', { 'aria-hidden': 'true' }, list[0]));
    return btn;
  }
  const layer = h('span.ee-layer', { 'aria-hidden': 'true' });
  btn.append(layer);
  let i = Math.floor(Math.random() * list.length);
  let seen = false;
  // A word at a time, somewhere over the button, gone in about a second.
  const pop = () => {
    if (!btn.isConnected) { if (seen) clearInterval(timer); return; }
    seen = true;
    if (document.hidden) return;
    const w = h('span.ee-w', { style: { left: `${Math.round(4 + Math.random() * 62)}%`, top: `${Math.round(6 + Math.random() * 62)}%`, '--r': `${(Math.random() * 5 - 2.5).toFixed(1)}deg` } }, list[i % list.length]);
    i += 1 + Math.floor(Math.random() * 2);
    layer.append(w);
    setTimeout(() => w.remove(), 1500);
    // Now and then the button itself slips.
    if (Math.random() < 0.3) { btn.classList.add('ee-slip'); setTimeout(() => btn.classList.remove('ee-slip'), 160); }
  };
  const timer = setInterval(pop, 850);
  setTimeout(pop, 120);
  return btn;
}

export function tinted(tag, text, color) {
  return h(`${tag}.tinted`, { style: { '--tint': color } }, text);
}
