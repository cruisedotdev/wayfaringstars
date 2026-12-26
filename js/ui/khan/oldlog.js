// The end of the tenth night (docs/khan/HORROR7.md). Something's been using her hands, and she opens the LOG to see
// what it did. It's the game's own log, newest first, and it goes back past the day that the game began, and it
// doesn't stop at Tracen, either.
//
//   oldLogWidget(io, spec) → null     spec: { took }     It's all text. CLOSE works the entire time.
import { h, win, btn, clear } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { still } from './shimmer.js';
import { flatWhisper, LONG } from './whisper.js';

// Last night, as far as it's concerned. What she's done with her hands since she went to bed.
const NIGHT = (took) => [
  ['04:16', took ? 'Got her hands back.' : 'Got bored.'], ['04:02', 'Looked at the door.'], ['03:55', 'Looked at the door.'], ['03:31', 'Stood next to the bed.'], ['03:12', 'Stood next to the bed.'], ['03:10', 'Got up.'], ['23:40', 'Went to sleep.'],
];
// Before the first thing in it. [date, text, what she says about it]
const BEFORE = [
  ['E·JAN 2002', 'Started writing it down.', 'That’s when it starts. It ought to stop there.'],
  ['L·DEC 2001', 'Moved into Room 214. Energy +5.'], ['L·OCT 2001', 'Told the teacher that a goat ate it. Reputation −1.'], ['E·MAR 2001', 'Cried in the bath with the taps on, so that nobody would hear. Stress −4.', 'I’ve never told anybody that.'],
  ['E·APR 2000', 'Came to Tracen Academy. Fourteen. Has one bag.'], ['L·MAR 2000', 'Practiced her Japanese on the goats.'], ['E·NOV 1998', 'Won a race against a boy on a motorbike. The motorbike ran out of gas.'], ['1996', 'Got her long division right. Told everybody in the shop. Wit +1.'], ['1994', 'Learned a book by heart. Wit +1.'],
  ['1993', 'Slept in a bed again.'], ['L·FEB 1992', 'Didn’t say anything all month.', 'How has it got that?'], ['L·JAN 1992', 'Walked. Energy −60.'], ['L·JAN 1992', '', 'It’s got that day on it. It’s blank.'],
  ['L·DEC 1991', 'Ate four dumplings. Left one.'], ['E·AUG 1991', 'Put a frog in the pump. Father laughed.'], ['1990', 'Fell off the roof of the shed. Energy −10. Got back up on it.', 'I don’t remember that.'], ['L·JUL 1989', 'Went to Japan. Met two cousins. Bit one.'], ['1988', 'Learned to run. Speed +1.'], ['1987', 'Said a word.'], ['1986', 'Walked to the stove. Fell over. Speed +1.', 'Nobody remembers that. You can’t remember that.'],
  ['1985', 'Looked at a lamp.'], ['1985', 'Born. It was ten past three in the morning.', 'Who wrote this down?'],
  ['', 'Isn’t here yet. We can hear her heart. We’re so excited to meet her.', 'I can’t tell if this is really here.'],
];

export function oldLogWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const said = new Set(); const hear = h('div.old-say', { 'aria-live': 'polite' }); const list = h('div.log.old', { tabindex: 0, 'aria-label': 'LOG' }); const row = (d, t, w) => { const r = h('div.logrow', h('span.d', d), t || ' '); if (!t) r.classList.add('blank'); r.w = w; return r; };
    // The last few, and then fewer and fewer of them, as far back as it's kept.
    const all = (io.game.state.log || []).filter((l) => !l.page).reverse(); const mine = all.filter((_, i) => i < 10 || i % Math.max(1, Math.ceil(all.length / 24)) === 0); const now = io.game.dateShort?.() || '';
    const rows = [...NIGHT(spec.took).map(([d, t]) => row(d, t)), ...mine.map((l) => row(l.date, l.text)), ...BEFORE.map((x) => row(...x))]; list.append(...rows); let over = false; let until = 0; let shown = 0;
    const say = (t) => { if (!t || said.has(t)) return; said.add(t); clear(hear); hear.append(flatWhisper(t)); io.record({ s: 'whisper', t }); until = performance.now() + LONG(t) * 0.6; };
    // She talks when she gets to one of them, and by the end of it there isn't any hum left.
    const queue = []; const look = () => {
      const b = list.getBoundingClientRect(); if (!b.height) return; for (const r of rows) { const q = r.getBoundingClientRect(); if (r.w && !r.done && q.top < b.bottom - 6 && q.bottom > b.top) { r.done = true; queue.push(r.w); } }
      const at = list.scrollTop / Math.max(1, list.scrollHeight - list.clientHeight); const k = Math.floor(at * 5); if (k > shown) { shown = k; drone.duck(1 - k * 0.19, 1.5); }
      // At the bottom of it, there's a new one at the top.
      if (at > 0.985 && !list.end) { list.end = true; list.prepend(row(now, 'Is reading this.')); snd.play('key', { v: 0.5 }); }
    };
    const tick = setInterval(() => { if (queue.length > 2) queue.splice(0, queue.length - 2); if (!root.isConnected) { clearInterval(tick); return; } if (queue.length && performance.now() > until) say(queue.shift()); }, 120);
    list.addEventListener('scroll', look, { passive: true }); root.append(win('LOG', [list, hear, h('div.actions', btn('Older ▾', () => { list.scrollBy({ top: list.clientHeight * 0.8, behavior: still() ? 'auto' : 'smooth' }); snd.play('key', { v: 0.3 }); }), btn('Close', () => { if (over) return; over = true; clearInterval(tick); drone.duck(1, 1.5); clear(io.stage); resolve(null); }))]));
    setTimeout(() => { say('I want to see what it did.'); look(); }, 500); list.focus({ preventScroll: true });
    if (window.WFS?.test) window.WFS.oldlog = { list, rows, said };
  });
}
