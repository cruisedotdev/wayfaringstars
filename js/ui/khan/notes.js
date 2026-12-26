// Notes under the door on the last night (Agnes Khan; docs/khan/HORROR17.md §3). Somebody's out there, and Khan pushes a question under the door on a piece of paper, and the answer
// comes back in her handwriting. The four rules are on the screen the entire time, each one with the questions that try it, and what she wrote goes right under the question.
//
//   notesPanel(k, o) → { el, draw(), ask(i), stop() }     k: who's out there (content/…/horror/ask.js), with whatever's been asked already in k.notes
//     o: { out(), back(), open(), send(), up(), record(line), late }     out, back: a piece of paper goes under the door, or comes back. up: she gets up off the floor. late(): she isn't going to stay for much longer
//   sheet(G, kind)     a piece of paper, for the floor. 'page' is one that Khan's written on
//   fill(text)         the time and the day, off the player's own clock
import { h, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { knows } from './knows.js';
import { mesh } from './places.js';
import { skin } from './shape.js';
import { gentle } from './view.js';
import { RULES } from '../../content/paths/agnes_khan/horror/ask.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function fill(text) {
  if (!text) return ''; const soft = gentle(); const { h12, min, ampm, weekday } = knows.time(); const W = soft ? 'Saturday' : weekday; const V = DAYS[(DAYS.indexOf(W) + (text.length % 2 ? 1 : 6)) % 7];
  const m = Math.round((min + 9) / 5) * 5; const hr = m >= 60 ? (h12 % 12) + 1 : h12; const about = soft ? 'ten past three' : m % 60 ? `${hr}:${String(m % 60).padStart(2, '0')}` : `${hr} o’clock`; const t = soft ? '3:10 A.M.' : `${h12}:${String(min).padStart(2, '0')} ${ampm}`;
  const out = text.replace(/\{t\}\./g, t).replace(/\{t\}/g, t).replace(/\{about\}/g, about).replace(/\{W\}/g, W).replace(/\{V\}/g, V); return out[0].toUpperCase() === out[0] || /^[a-z]/.test(text) ? out : out[0].toUpperCase() + out.slice(1);
}

export function notesPanel(k, o) {
  k.notes ||= {}; const waits = new Set(); let sure = null; let over = false; const later = (ms, fn) => { const t = setTimeout(() => { waits.delete(t); if (!over) fn(); }, ms); waits.add(t); };
  const paper = (t) => h('div.ln-paper', { 'data-who': k.who, style: { '--r': `${(t.length % 5 - 2) * 0.35}deg` } }, t); const rules = h('div.ln-rules'); const foot = h('div.ln-foot'); const now = h('span.ln-now', { 'aria-live': 'polite' });
  const ask = (i) => {
    const q = k.asks[i]; if (!q || k.busy || k.notes[q.id] || over) return; k.busy = q.id; sure = null; snd.play('slide', { v: 0.8 }); o.out?.(); draw();
    // It takes all of them the same time, so that isn't how you can tell.
    const text = fill(q.a); later(900, () => snd.play('writing', { v: 0.7, far: 1500 })); if (text.length > 44) later(2100, () => snd.play('writing', { v: 0.6, far: 1500 }));
    later(2300 + Math.min(1100, text.length * 14), () => { k.busy = null; k.notes[q.id] = text; snd.play('slide', { v: 1 }); o.back?.(); o.record?.(`You: ${q.q}`); o.record?.(`${k.name}: ${text}`); draw(); rules.querySelector(`[data-q="${q.id}"] .ln-paper`)?.scrollIntoView?.({ block: 'nearest' }); });
  };
  const draw = () => {
    if (over) return; const had = document.activeElement?.closest?.('.ln') ? document.activeElement.textContent : null;
    clear(rules).append(...RULES.map((r) => h('div.ln-rule', h('div.ln-t', h('b', String(r.n)), h('span', r.t, r.more && k.told ? h('span.dim', ` ${r.more}`) : null)), k.asks.map((q, i) => {
      if (q.rule !== r.n) return null; const said = k.notes[q.id]; const know = q.know ? h('span.ln-know', fill(q.know)) : null;
      return h('div.ln-q', { 'data-q': q.id }, said || k.busy === q.id ? h('div.ln-asked', q.q) : btn(q.q, () => ask(i), { cls: 'ln-b', disabled: !!k.busy }), know, said ? paper(said) : k.busy === q.id ? h('div.ln-wait', 'She’s writing.') : null);
    }))));
    clear(now).append(sure === 'open' ? 'If it isn’t her, they come in. Are you sure?' : sure === 'send' ? 'If it’s really her, she won’t come back. Are you sure?' : o.late?.() ? 'She isn’t going to wait for much longer.' : 'If she breaks one of the rules, it isn’t her.');
    clear(foot).append(now, h('div.ln-do', sure ? [btn(sure === 'open' ? 'YES, OPEN IT' : 'YES, SEND HER AWAY', () => { over = true; (sure === 'open' ? o.open : o.send)(); }, { cls: 'pixel on' }), btn('NOT YET', () => { sure = null; draw(); }, { cls: 'pixel' })]
      : [btn('OPEN THE DOOR', () => { sure = 'open'; draw(); }, { cls: 'pixel' }), btn('SEND HER AWAY', () => { sure = 'send'; draw(); }, { cls: 'pixel' }), o.up ? btn('STAND UP', () => o.up(), { cls: 'pixel' }) : null]));
    if (had != null) ([...el.querySelectorAll('button')].find((b) => b.textContent === had && !b.disabled) || el.querySelector('button:not(:disabled)'))?.focus?.({ preventScroll: true });
  };
  const el = h('div.ln', { 'data-dwell': 'no', role: 'group', 'aria-label': 'Notes under the door' }, h('div.ln-head', h('span', `Somebody’s out there, and she says that she’s ${k.name}. Ask her something.`), paper(k.hello)), rules, foot);
  draw(); return { el, draw, ask, stop() { over = true; for (const t of waits) clearTimeout(t); k.busy = null; } };
}

// Folded once each way and flattened out again, so it stands up a little along the folds, and one corner's come up. Flat, with its middle at 0.
export function sheet(G, kind = 'paper') {
  const m = mesh(); const [w, d] = kind === 'page' ? [0.13, 0.19] : [0.17, 0.12]; const P = (a, b, c) => [a, b, c];
  const lift = (x, z) => 0.0012 + 0.0042 * Math.exp(-Math.abs(z - x * 0.04) * 70) + 0.003 * Math.exp(-Math.abs(x + 0.006) * 80) + 0.012 * Math.max(0, x / w + z / d - 0.62) ** 1.5 * 2 + 0.0012 * Math.sin(x * 55 + z * 31);
  const cut = [0, 0.14, 0.3, 0.42, 0.465, 0.5, 0.56, 0.7, 0.85, 1]; const f = (u, v) => { const [x, z] = [(u - 0.5) * w, (v - 0.5) * d]; return [x, lift(x, z), z]; };
  skin(m, 'white', P, f, 0, 0, { us: cut, vs: cut, turn: true, sh: (u, v) => { const [x, z] = [(u - 0.5) * w, (v - 0.5) * d]; return 1.1 - 0.42 * Math.exp(-(((Math.abs(z - x * 0.04) - 0.006) / 0.005) ** 2)) - 0.3 * Math.exp(-(((Math.abs(x + 0.006) - 0.006) / 0.005) ** 2)); } });
  const n = kind === 'page' ? 3 : 4; for (let i = 0; i < n; i++) { const [x, z, l] = [-0.008 + (i % 2) * 0.006, d * (0.3 - i * 0.2), w * (i === n - 1 ? 0.42 : 0.76)]; skin(m, 'dark', P, (u, v) => { const [a, c] = [x + (u - 0.5) * l, z + (v - 0.5) * 0.0045]; return [a, lift(a, c) + 0.0009, c]; }, 8, 1, { turn: true, sh: 1.5 }); }
  return G.mesh(m, { on: false });
}
