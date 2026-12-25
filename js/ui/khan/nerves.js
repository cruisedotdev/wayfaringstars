// What gets on her nerves, wherever she is (docs/khan/HORROR10.md). None of it can hurt her, and none of it's ever explained.
//
//   overlay(host) → O      what's on the screen, over a 3D place or over a page:
//     O.order(line, ms)        one line, telling her what to do. Nothing says what happens if she doesn't
//     O.count(secs, done)      a clock going down in the corner. Nothing says what it's for
//     O.ask(line, list, o)     → Promise(the one she picked, or null). list: ['…', { t, off: true }]. Keys 1 to 9. o: { ms }: it goes away
//     O.step(dt) · O.busy · O.stop()
//   unsteady(V, cam, C)    in every 3D place, from view.js: once in a while she doesn't do what she's told to, and pausing
//                          isn't always safe. V.nerve = { body, pause, back(E) } says how often, or null for not here
//   SELF, selfList(used)   what Khan can tell herself, and what's left of it
//   ORDERS(n, rand)        that many of them, in an order that doesn't make sense
//
// The sound of nothing is the best thing here, so nothing in this file makes a noise when it starts.
import { h, clear, modalOpen } from '../dom.js';
import { snd } from './snd.js';
import { still } from './shimmer.js';

const rnd = (a, b) => a + Math.random() * (b - a); const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const ease = (t) => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const gentle = () => document.body.classList.contains('gentle');

// ───────────────────────── what's on the screen ─────────────────────────
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
export function overlay(host) {
  const line = h('div.kn-order', { 'aria-live': 'polite' }); const time = h('div.kn-count', { 'aria-hidden': 'true' }); const box = h('div.kn-ask', { role: 'group' }); time.hidden = box.hidden = true; host.append(line, time, box);
  let left = 0; let done = null; let off = null; let gone = 0; let held = 0;
  const key = (e) => { if (!off || modalOpen() || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return; const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); const b = n && box.querySelectorAll('button')[+n[1] - 1]; if (!b || b.disabled) return; e.preventDefault(); e.stopPropagation(); b.click(); }; document.addEventListener('keydown', key, true);
  const O = {
    get busy() { return !!off || left > 0 || gone > 0; }, get asking() { return !!off; }, get counting() { return left > 0 || held > 0; },
    order(t, ms = 3600) { clear(line); if (!t) { gone = 0; return; } line.append(h('p', t)); gone = ms / 1000; },
    count(secs, f) { left = secs; done = f; held = 0; time.hidden = false; time.textContent = clock(left); },
    ask(t, list, { ms = 0, cls = '' } = {}) {
      off?.(null); return new Promise((res) => {
        let wait = null; const end = (v) => { if (!off) return; off = null; clearTimeout(wait); box.hidden = true; clear(box); res(v); };
        clear(box); if (t) box.append(h('p', t)); let n = 0; for (const [i, q] of list.entries()) { const o = typeof q === 'string' ? { t: q } : q; if (o.off) { box.append(h('div.x', h('s', o.t))); continue; } n += 1; const b = h('button.btn', { type: 'button', onclick: () => end(i) }, h('b', String(n)), h('span', o.t)); box.append(b); }
        box.className = `kn-ask ${cls}`; box.hidden = false; off = end; if (ms) wait = setTimeout(() => end(null), ms);
      });
    },
    step(dt) {
      if (gone > 0) { gone -= dt; if (gone <= 0) clear(line); }
      if (left > 0) { left -= dt; time.textContent = clock(Math.max(0, left)); if (left <= 0) { held = 2.6; const f = done; done = null; f?.(); } } else if (held > 0) { held -= dt; if (held <= 0) time.hidden = true; }
    },
    stop() { off?.(null); document.removeEventListener('keydown', key, true); for (const e of [line, time, box]) e.remove(); },
  };
  return O;
}

// ───────────────────────── what it tells her to do ─────────────────────────
// `is` is how to tell whether she's doing it (doors.js), for the ones where that can be told.
const PAIRS = [[['WALK ON THE LEFT', 'left'], ['WALK ON THE RIGHT', 'right']], [['DON’T STOP HERE', 'go'], ['WAIT HERE', 'wait']], [['DON’T LOOK BEHIND YOU', 'ahead'], ['LOOK BEHIND YOU', 'back']], [['KEEP YOUR EYES ON THE FLOOR', 'down'], ['DON’T LOOK AT THE FLOOR', 'up']], [['HURRY UP', 'go'], ['DON’T RUN', null]]];
const LONE = [['SHUT THE DOOR AFTER YOU', 'shut'], ['KEEP YOUR HANDS WHERE THEY CAN BE SEEN', null], ['COUNT THE DOORS', null], ['DON’T TOUCH THE WALLS', null], ['GO BACK', 'back'], ['THAT’S TOO CLOSE', null], ['YOU’VE MISSED ONE', null], ['NOT LIKE THAT', null], ['AGAIN', null]];
export function ORDERS(n, rand = Math.random) {
  const pick = (l) => l.splice(Math.floor(rand() * l.length), 1)[0]; const pairs = [...PAIRS]; const lone = [...LONE.slice(0, 5)]; const late = [...LONE.slice(5)]; const out = [PAIRS[0][0]]; pairs.shift(); const owed = [PAIRS[0][1]];
  // They sound like they're from a sign, to begin with. Each one's taken back later on, and by the end there's nothing in them that she could do.
  while (out.length < n) { const u = out.length / n; if (u > 0.68 && late.length && rand() < 0.6) out.push(pick(late)); else if (owed.length && rand() < 0.25 + u * 0.5) out.push(pick(owed)); else if (lone.length && rand() < 0.4) out.push(pick(lone)); else if (pairs.length) { const p = pick(pairs); const k = rand() < 0.5 ? 0 : 1; out.push(p[k]); owed.push(p[1 - k]); } else if (owed.length) out.push(pick(owed)); else out.push(LONE[Math.floor(rand() * 5)]); }
  return out.map(([t, is]) => ({ t, is }));
}

// ───────────────────────── what she tells herself ─────────────────────────
const CALM = ['It’s only a building.', 'I’m tired. That’s all it is.', 'There’s nobody here but me.', 'It’ll be light soon.', 'I know the way back.', 'Doors open. That’s what they’re for.'];
const NOT = ['I’ve been in here for longer than I’ve been out there.', 'Somebody’s been shutting them behind me.', 'If I stop walking, it’ll stop, too.', 'I don’t think that anybody’s looking for me.', 'I can’t remember what color my door is.', 'I never went back to bed.'];
export const isCalm = (t) => CALM.includes(t);
// The ones that she's used are crossed off, and there are three more. Each time, one more of the three isn't any comfort.
export function selfList(used, rand = Math.random) {
  const n = used.length; const some = (l, k) => { const q = l.filter((t) => !used.includes(t)); const o = []; while (o.length < k && q.length) o.push(q.splice(Math.floor(rand() * q.length), 1)[0]); return o; };
  const bad = some(NOT, Math.min(3, n)); return [...used.slice(-3).map((t) => ({ t, off: true })), ...[...some(CALM, 3 - bad.length), ...bad]].map((x) => (typeof x === 'string' ? { t: x } : x));
}

// ───────────────────────── her body, and pausing ─────────────────────────
// body: how many times, at the most, she slows down and stops by herself, or looks at something that isn't there.
// pause: the same, for what's different when a window's been open over it and it's shut again.
export function unsteady(V, cam, C) {
  const roll = (p) => (Math.random() < p ? 1 : 0); V.nerve ??= { body: roll(0.3), pause: roll(0.3) };
  let next = rnd(18, 70); let now = null; let away = 0; let made = false;
  // Something makes a noise while she can't look, and it's a long way off.
  const iv = setInterval(() => { const N = V.nerve; if (!V.alive) { clearInterval(iv); return; } if (!N || document.hidden || !modalOpen()) { away = 0; made = false; return; } away += 1; if (away > 3 && !made && N.pause > 0 && !gentle() && Math.random() < 0.12) { made = true; snd.play(N.sound || 'above', { v: 0.35, far: 600, pan: rnd(-0.7, 0.7) }); } }, 1000); V.onEnd(() => clearInterval(iv));
  V.first.push((dt) => {
    const N = V.nerve; if (!N) return;
    // She's back. It isn't always how she left it.
    if ((V.away || 0) > 1500 && C.walk && C.look && N.pause > 0 && Math.random() < 0.6) { N.pause -= 1; if (!N.back?.() && !still()) { cam.yaw += Math.PI * (Math.random() < 0.5 ? -1 : 1) + rnd(-0.15, 0.15); cam.pitch = rnd(-0.06, 0.02); } }
    if (now) { if (!C.walk || !C.look || !now(dt)) { now = null; C.slow = 1; } return; }
    if (!C.walk || !C.look || !C.used || N.body < 1 || N.hold) return; next -= dt; if (next > 0) return;
    // Only ever while she's walking, or there'd be nothing for her not to do.
    if (!C.f) { next = 1.5; return; } next = rnd(35, 110); N.body -= 1; now = still() || Math.random() < 0.55 ? stopping(C) : looking(cam, C);
  });
}
// She slows down, and she stands there, and then she's walking again.
function stopping(C) { let t = 0; const [a, b, c] = [rnd(0.8, 1.5), rnd(1.2, 3.4), rnd(0.9, 1.6)]; return (dt) => { t += dt; C.slow = t < a ? 1 - ease(t / a) : t < a + b ? 0 : ease((t - a - b) / c); return t < a + b + c; }; }
// She turns her head to look at something, and it's a wall, or a door, or nothing. She has to turn it back herself.
function looking(cam, C) {
  let t = 0; let [x, y] = [0, 0]; const to = (Math.random() < 0.5 ? -1 : 1) * rnd(0.55, 1.35); const up = rnd(-0.12, 0.16); const [a, b] = [rnd(0.7, 1.15), rnd(0.9, 2.2)]; const over = rnd(0.03, 0.07);
  return (dt) => { t += dt; const u = ease(t / a); const s = t > a ? 1 + over * Math.exp(-(t - a) * 5) * Math.cos((t - a) * 5) - over : u; const [yaw, pitch] = [to * s, up * ease(t / (a * 1.2)) + (t > a ? 0.006 * Math.sin((t - a) * 2.1) : 0)]; cam.yaw += yaw - x; cam.pitch = clamp(cam.pitch + pitch - y, -1.25, 1.25); [x, y] = [yaw, pitch]; C.slow = clamp(1 - u * 1.1, 0, 1) + (t > a + b ? ease((t - a - b) / 0.8) : 0); return t < a + b + 0.8; };
}
