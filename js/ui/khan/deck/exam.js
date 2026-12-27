// The exam (Agnes Khan's horror; docs/khan/HORROR18.md §4). Byerley's.
//
// A gym that doesn't stop, full of desks, and one of them's got a lamp on. She sits down and answers questions about herself, out of the save, and questions about right now, that she has to look around for (exam_ask.js).
// After every one of them another lamp comes on, over a desk with nobody at it. A lit desk is one that she's already sat at. Byerley walks up and down between them. Nobody ever sees her, but she gets in the way of the lamps.
//
// "Are you sure?" comes under an answer that was right, whatever she does about it, until she's rubbed it out and left it blank. That's cut into her desk. The paper says 12, and then 14 of 20, and then 31 of 200, and the
// clock goes back an hour. Once she's left the last one blank the rest of the pages turn by themselves. It can't be lost.
//
//   spec: { seed, num, paper: [{ n, of, … }] }   → { right, of, blank, done }
import { h, clear, btn, win } from '../../dom.js';
import { snd } from '../snd.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { blank as wall } from '../stands.js';
import { still } from '../shimmer.js';
import { out } from '../glance.js';
import { goal, flatGoal } from '../goal.js';
import { pa, flatPa } from '../pa.js';
import { recall } from '../recall.js';
import { gentle, coarse, dist, clamp, ease, wrap, bearing, panOf, TAU } from '../view.js';
import { TINT } from '../../../content/paths/agnes_khan/horror/deal.js';
import { now, laid, BOARD } from '../../../content/paths/agnes_khan/horror/deck/exam_ask.js';
import { plainHall } from './drill_way.js';
import { dicer } from './drill_kit.js';
import { hall, EYE } from './exam_hall.js';

const START = 4 * 60 + 10; const BACK = 60; const RULES = ['Answer all of the questions. Only one of the answers is right.', 'Don’t leave anything blank.', 'You can take as long as you like. You have to be finished when it started.'];
const GOAL = { find: 'Find your desk.', sit: 'Finish the exam.', out: 'Go home.' };
// What she says, and what happens, so that it's the same in both of the versions.
const ORDER = { go: 'All examinees go in now.', num: 'Your number’s on your desk. Make sure that it’s yours.', bring: 'Pencils only. No rulers, no maps, and no watch that ticks.', drop: 'If you drop something, put your hand up. You don’t pick it up yourself.', sit: 'Sit down, greenhorn.', wait: 'Don’t turn it over until I say so.', now: 'Now.', look: 'You can look around for now, greenhorn. I’ll tell you when you can’t.', eyes: 'Use your eyes, greenhorn.', more: 'There’s more on the back.', own: 'That’s enough looking around. Eyes on your own paper.', again: 'I said your own paper. That’s another question.', late: 'You’re late, greenhorn.', next: 'Next question.', sure: 'Are you sure?', stop: 'Stop. Put your pencil down.' };
const SAY = {
  lamp: 'A lamp’s come on over one of the other desks. The chair’s been pulled out, but there’s nobody there.', pens: 'You can hear pencils, more of them every time.', drop: 'Your eraser rolls off of the desk.', under: 'It’s next to your foot, in a heap of wet sand.', hand: 'You put your hand up. The boots come over to you, and they stop right behind your chair.', back: 'Your eraser’s on the desk again. It’s wet, and there’s sand on it.', self: 'Your eraser’s on the desk again. You didn’t put your hand up.',
  cut: 'Somebody’s cut LEAVE IT BLANK into the desk.', hint: 'There’s something cut into the desk, to the right of the paper.', quiet: 'All of the pencils have stopped, and so has the clock.', shade: 'A lamp’s come on right behind you, and your own shadow’s on the paper.', fly: 'The next page is blank, and so is the one after that.', dark: 'All of the lamps go out.', light: 'The ones behind you come on again, all the way back to the door, and it’s open.', hers: 'It’s got your number on it, and it’s in your handwriting. She’s answered all two hundred of them.', sand: 'There’s a heap of wet sand under your desk.',
};
const THINK = { door: 'Oh, go on. It’s only a door.', gym: 'It’s the gym. Who the hell needs this many desks?', lamp: 'That one’s got a lamp on. I bet that it’s mine.', thirteen: 'What happened to thirteen?', many: 'Two hundred? Fuck off!', blank: 'Fine. I’ll leave it blank. It’s cut into the fucking desk.', mine: 'That one’s mine. I only just got up from it.' };

// ───────────────────────── the paper ─────────────────────────
// It's black on white, and what's hers on it is in pencil. o: { S() → what's there now (exam_ask.js), onAsk(p), onDone(p, blank), onSure(times, p), onRub(times), onTurn(p), onEnd(res) }
// wait(): she isn't asked if she's sure as long as that's true.
// → { el, key(n), act() → [label, fn] or null, rub() → the same, more(), i, p, asks, stop() }
function exam(spec, o) {
  const P = spec.paper; const calm = still(); const r = dicer(spec.seed * 53 + 11); let i = -1; let q = null; let said = null; let sure = 0; let owed = false; let busy = false; let over = false; let right = 0; let blank = 0; let extra = 0; let rubs = 0; let was = new Set(); let since = 0; const timers = [];
  const el = h('div.exam-paper', { role: 'group', 'aria-label': 'The exam paper', 'data-dwell': 'no' }); const later = (s, f) => timers.push(setTimeout(() => { if (!over) f(); }, s * 1000)); const p = () => P[i] || null; const live = () => { q = p().now ? { ...p(), ...now(p().now, o.S(), r) } : p(); };
  const top = (n, of) => h('div.exam-top', h('span', n ? `${n} of ${of}` : 'EXAM'), h('span', `No. ${spec.num}`));
  // The old one goes over the top of the clip, and the next one's under it.
  const flip = () => { const old = el.firstElementChild; if (!old || calm) return; const c = old.cloneNode(true); c.classList.add('over'); c.setAttribute('aria-hidden', 'true'); c.inert = true; el.querySelectorAll('.over').forEach((x) => x.remove()); el.append(c); setTimeout(() => c.remove(), 520); };
  const draw = (turned = false) => {
    if (turned) { flip(); snd.play('pageturn', { v: 0.55 }); } const s = h('div.exam-sheet'); const keep = el.querySelectorAll('.over'); const at = el.firstElementChild?.scrollTop || 0; el.replaceChildren(s, ...keep); const n = p(); el.dataset.thick = n ? (n.of > 100 ? 2 : n.of > 12 ? 1 : 0) : 0;
    if (!n) { s.append(top(0), ...RULES.map((t, k) => h(`div${k ? '' : '.exam-line'}`, t))); return; }
    s.append(top(n.n, n.of + (n.of > 100 ? extra : 0))); if (n.empty) { s.append(h('div.exam-empty.exam-line', 'This page has been left blank.')); return; }
    const head = h('div.exam-line.exam-head'); if (q.her) head.append(h('div.exam-her', h('div', `You ask, “${q.her[0]}”`), h('div', `She says, “${q.her[1]}”`))); head.append(h('div.exam-q', q.q)); s.append(head); const done = said != null && !sure && !busy;
    s.append(h('div.exam-opts', q.opts.map((t, k) => { const mine = said === k; const ok = t === q.right; return h(`button.exam-opt${mine ? '.mine' : ''}${was.has(k) ? '.was' : ''}${done && !mine && !ok ? '.dim' : ''}`, { type: 'button', disabled: busy || done, onclick: () => pick(k) }, h('span.exam-no', String(k + 1)), h('span', t), done && (mine || ok) ? h('span', ok ? 'right' : 'wrong') : null); })));
    if (sure) s.append(h('div.exam-sures', { 'aria-live': 'polite' }, Array.from({ length: Math.min(5, sure) }, () => h('div.exam-sure', { style: { color: TINT.byerley } }, 'Are you sure?')))); if (done && q.why && q.opts[said] !== q.right) s.append(h('div.exam-pen', q.why)); s.scrollTop = turned ? 0 : at; if (sure) s.scrollTop = s.scrollHeight; if (!document.pointerLockElement) s.querySelector('button:not([disabled])')?.focus({ preventScroll: true });
  };
  // What's right is whatever's right at the moment that she writes it down.
  const pick = (k) => {
    if (over || busy || !q || p().empty || (said != null && !sure) || k < 0 || k >= q.opts.length) return; const t = q.opts[k]; if (p().now) q = { ...q, right: now(p().now, o.S(), r).right }; const ok = t === q.right; said = k; snd.play('writing', { v: 0.4, rate: 0.95 + 0.1 * r() });
    if (sure || ((p().sure || (owed && p().now && p().of < 200)) && ok)) { owed = false; busy = true; draw(); later(0.9, () => ask(t)); return; }
    if (p().sure) owed = true; if (ok) right += 1; else if (p().now) o.onWrong?.(p()); draw();
  };
  // It's asked under whatever she's got there, and once more if she doesn't do anything about it. The answers stay the same, only that what's right by now has to be one of them.
  const ask = (t) => { if (o.wait?.()) { later(0.4, () => ask(t)); return; } busy = false; sure += 1; const n = sure; o.onSure?.(sure, p()); if (p().now) { const { right: ok } = now(p().now, o.S(), r); let l = q.opts; if (!l.includes(ok)) { const k = l.findIndex((x) => x !== t); l = laid(l.map((x, j) => (j === k ? ok : x)), r); } q = { ...q, right: ok, opts: l }; } if (q.opts[said] !== t) said = q.opts.indexOf(t); draw(); if (sure < 6) later(13, () => { if (sure === n && said != null && !busy) ask(q.opts[said]); }); };
  const rub = () => { if (!sure || said == null || busy || over || !o.S().eraser) return; was.add(said); said = null; rubs += 1; snd.play('examrub', { v: 0.6 }); o.onRub?.(rubs); draw(); };
  const next = () => {
    if (over || busy) return; const n = p(); if (n) { if (!n.empty) { const left = said == null; if (left) blank += 1; o.onDone?.(n, left); } if (i >= P.length - 1) { fly(); return; } } i += 1; said = null; sure = 0; was = new Set(); since = performance.now(); o.onTurn?.(p()); if (!p().empty) live(); draw(true); o.onAsk?.(p());
  };
  // The rest of them turn by themselves. It's never more than three in a second.
  const fly = () => { busy = true; o.onFly?.(); const L = [34, 36, 40, 47, 59, 78, 104, 139, 176, 200 + extra]; const one = (k) => { if (k >= L.length) { over = true; o.onEnd?.({ right, of: 200, blank, done: true }); return; } flip(); snd.play('pageturn', { v: 0.5, rate: 1.1 + k * 0.03 }); const s = h('div.exam-sheet', top(L[k], 200 + extra), h('div.exam-empty.exam-line')); el.replaceChildren(s, ...el.querySelectorAll('.over')); el.dataset.thick = k > 7 ? 0 : k > 4 ? 1 : 2; later(0.36, () => one(k + 1)); }; one(0); };
  draw();
  return { el, key(n) { if (n === 5) rub(); else pick(n - 1); }, next, get i() { return i; }, get p() { return p(); }, get q() { return q; }, get sure() { return sure; }, get said() { return said; }, get right() { return right; }, get blank() { return blank; }, get busy() { return busy; }, get asks() { return (performance.now() - since) / 1000; }, more() { extra += 1; if (!busy) draw(); },
    // What the button does. There's no way on from "Are you sure?" while there's still an answer over it.
    act() { if (over || busy) return null; if (i < 0) return ['TURN IT OVER', next]; if (p().empty) return ['NEXT PAGE', next]; if (sure ? said != null : said == null) return null; return ['NEXT QUESTION', next]; }, rub() { return sure && said != null && !busy && !over && o.S().eraser ? ['RUB IT OUT', rub] : null; }, stop() { over = true; for (const t of timers) clearTimeout(t); } };
}

// ───────────────────────── in the hall ─────────────────────────
export function examWidget(io, spec) {
  let st = 'walk'; let t = 0; let k = 0; let from = null; let paper = null; let res = null; let H = null; let g = null; let voice = null; let ticks = null; let pens = null; let clean = null; let idle = 0; let nags = 0; let looked = 0; let away = 0; let strip = null; let tag = null; const soft = gentle() ? 0.55 : 1; const calm = still(); const r = dicer(spec.seed * 31 + 3); const said = new Set(); const nth = 2 + Math.floor(r() * 2);
  // What's there. The questions are checked against this.
  const S = { lamps: 1, clock: 'on', behind: 0, board: 0, door: 'open', boots: 'behind', blank: 0, eraser: true }; const live = () => { S.boots = boots.where(); S.blank = paper?.blank || 0; return S; }; const want = { board: null, aisle: 0, door: true }; let mins = START; let sec = 0; let prog = 0; let own = false; let er = 0; let ert = 0; let dark = 0; let glow = 1; const coming = [];
  const tell = (E, key, ms) => { if (said.has(key)) return false; said.add(key); E.S.say(SAY[key], { ms: ms || Math.max(4200, SAY[key].length * 62) }); io.record({ s: 'narr', t: SAY[key] }); return true; }; const order = (key, o = {}) => voice.say('byerley', ORDER[key], o);
  const light = (E, L, v = 1) => { if (!L || L.on) return; coming.push([L, 0.001]); S.lamps += 1; L.set(0.001); snd.play('examlamp', { v: 0.75 * soft / (1 + L.d * 0.05), pan: panOf(bearing(E.cam, L.x, L.z)), take: Math.floor(r() * 3) }); }; const lamp = (E) => light(E, H.lamps.find((l) => !l.on));
  const over = (E, o) => { ticks?.stop(0.4); pens?.stop(0.2); paper?.stop(); clean?.(); voice?.stop(); E.end({ right: 0, of: 200, blank: 0, ...o }); };

  // Byerley, between the desks. She's only ever heard, and it says on the screen where she is.
  const boots = { x: 0.95, z: 0, way: [], rest: 2, foot: 0, on: false, still: true, hold: false, quiet: 9,
    where() { const a = Math.atan2(this.x, -(this.z - H.seat.z)); const d = Math.abs(a); return d < TAU / 8 ? 'front' : d > TAU * 3 / 8 ? 'behind' : a < 0 ? 'left' : 'right'; },
    // Up to one side of her chair, and there she stays until she's sent on again.
    to(place) { const z = H.desk.z; const p = { behind: [0.45, z + 1.75], left: [-0.98, z + 0.3], right: [0.98, z + 0.3], front: [0.1, z - 1.75] }[place]; const side = Math.sign(p[0]) * 0.98; this.way = [...(Math.abs(this.x) > 1.2 ? [[side, this.z]] : []), ...(place === 'behind' || place === 'front' ? [[side, p[1]]] : []), p]; this.hold = true; }, free() { this.hold = false; this.rest = 0.6; },
    step(E, dt) {
      if (!this.on) return; const { cam } = E; if (!this.way.length) { if (!this.still) { this.still = true; if (dist(this, 0, H.seat.z) < 3) this.show(true); } this.quiet += dt; if (this.quiet > 5) tag.classList.remove('on'); if (this.hold) return; this.rest -= dt; if (this.rest > 0) return; const z = H.desk.z; const s = r() < 0.5 ? -1 : 1; const far = s * (3.4 + 1.02 * Math.floor(r() * 4)); const [a, b] = [z + H.rows * (Math.floor(r() * 4) + 1.5), z - H.rows * (Math.floor(r() * 4) + 1.5)]; this.way = [[Math.sign(this.x || 1) * 0.98, this.z], [s * 0.98, a], [s * 0.98, b], [far, b], [far, a]].slice(0, 3 + Math.floor(r() * 3)); this.rest = 1.5 + r() * 4; }
      this.still = false; const [x, z] = this.way[0]; const d = dist(this, x, z); const go = Math.min(d, 1.3 * dt); if (d > 1e-3) { this.x += (x - this.x) / d * go; this.z += (z - this.z) / d * go; } if (d - go < 0.02) this.way.shift(); this.foot += go; if (this.foot > 0.74) { this.foot = 0; const f = dist(cam, this.x, this.z); snd.play('examboots', { v: soft * clamp(1.5 / (1 + f * 0.24), 0.05, 1), pan: panOf(bearing(cam, this.x, this.z)), rate: 0.93 + r() * 0.1, take: Math.floor(r() * 8) }); if (f < 11) this.show(false); }
    },
    show(stop) { this.quiet = 0; if (!H) return; const w = { front: 'in front of you', behind: 'behind you', left: 'on your left', right: 'on your right' }[this.where()]; const b = Math.sin(Math.atan2(this.x, -(this.z - H.seat.z))); tag.textContent = stop ? `The boots have stopped ${w}.` : `Boots ${w}`; tag.style.setProperty('--at', `${50 + b * 34}%`); tag.classList.add('on'); } };

  // What happens when she gets to one of them, and what happens once she's done with it.
  const ask = (E, p) => {
    const id = `${p.n}/${p.of}`; strip.textContent = p.empty ? '' : `${p.n} of ${p.of}. ${paper.q?.q || ''}`; H.mine.paper(p.of > 100 ? 3 : p.of > 12 ? 2 : 1); if (id === '5/12') boots.to('behind'); if (id === '6/12') { boots.free(); want.board = 1 + Math.floor(r() * (BOARD.length - 1)); } if (id === '7/12') { er = 1; ert = 0; }
    if (id === '14/20') { order('more'); E.W.say(THINK.thirteen); } if (id === '15/20') want.aisle = nth; if (id === '17/20') { own = true; order('own'); boots.to(['left', 'right', 'front'][Math.floor(r() * 3)]); }
    if (id === '18/20') { boots.on = false; tag.classList.remove('on'); S.clock = 'stopped'; pens?.stop(1.2); pens = null; tell(E, 'quiet'); } if (id === '31/200') { S.clock = 'back'; order('late', { order: 'late' }); E.W.say(THINK.many); pens = snd.loop('pencils', { v: 0.03 }); boots.on = true; boots.x = 0.98; boots.z = H.desk.z - 22; boots.way = []; boots.free(); boots.rest = 9; } if (id === '33/200') { if (dist(boots, 0, H.desk.z) > 8) Object.assign(boots, { x: 0.98, z: H.desk.z + 8, way: [] }); boots.to('behind'); H.mine.pencil(3); }
  };
  const done = (E, p) => { prog += 1; mins = Math.min(mins, START); if (S.clock === 'on' && prog > 1) S.clock = 'back'; if (p.of < 200) lamp(E); if (prog === 1) tell(E, 'lamp', 6500); if (prog === 3) tell(E, 'pens'); H.mine.pencil(prog > 14 ? 3 : prog > 9 ? 2 : prog > 4 ? 1 : 0); pens ||= snd.loop('pencils', { v: 0.02 }); nags = 0; if (p.now === 'door' || p.now === 'behind') want.door = false; if (p.n === 12) want.door = false; };
  // It was right. Then another lamp comes on, so now it isn't, if that's what it was about. At the end of the paper they go out instead, the furthest ones first.
  const sure = (E, n, p) => { if (p.of < 200) { if (p.now === 'lamps' || n > 1) lamp(E); if (n === 3) tell(E, 'hint'); if (n > 5) E.W.say(THINK.blank); return; } if (n > 1) order('sure'); const on = H.lamps.filter((l) => l.on).sort((a, b) => b.d - a.d); for (const l of on.slice(0, n > 2 ? on.length : Math.ceil(on.length / 2))) { coming.push([l, -1]); S.lamps -= 1; } if (n > 3) E.W.say(THINK.blank); };
  const up = (E) => { er = 3; ert = 0; boots.to('behind'); tell(E, 'hand'); };
  const end = (E, o) => { res = o; st = 'end'; k = 0; strip.hidden = true; tag.classList.remove('on'); };

  return maze(io, spec, {
    label: 'The exam hall', start: 'way', from: { x: 0, z: -1.1 }, stub: 'blank', all: ['hall'], speed: 1.8,
    segs: { way: (E) => ({ ...plainHall(E.G, { look: 'school', len: 15, mouth: 'wall', end: 'pair', seed: spec.seed, tidy: true }), next: { out: 'hall' } }), hall: (E) => hall(E.G, { seed: spec.seed, num: spec.num, words: BOARD }), blank: (E) => wall(E.G) },
    begin(E) {
      snd.ready('clock', 'pencils', 'pageturn', 'firedoor', 'writing', 'examboots', 'scrape', 'clunk'); g = goal(E); voice = pa(E); g.set(GOAL.find); strip = h('div.exam-strip', { 'aria-hidden': 'true' }); tag = h('div.exam-boots', { 'aria-hidden': 'true' }); E.root.append(strip, tag); E.V.onEnd(() => { ticks?.stop(0.2); pens?.stop(0.2); paper?.stop(); clean?.(); strip.remove(); tag.remove(); });
      if (window.WFS?.test) window.WFS.exam = { get st() { return st; }, get paper() { return paper; }, get S() { return H && live(); }, get H() { return H; }, boots, get steps() { return E.V.body; }, seat: () => { Object.assign(E.cam, { x: 0, z: H.desk.z + 1.4, yaw: 0 }); } };
    },
    step(E, dt) {
      const { cur, cam } = E; t += dt; k += dt; g.step(dt); voice.step(dt);
      if (st === 'walk' || st === 'leave') for (const p in cur.ports) { const a = cur.ports[p]; const D = a.door; if (!D || D.open || D.locked || !cur.links[p]) continue; if (dist(cam, a.x, a.z) < 1.35) { D.dir = p === 'in' ? -1 : 1; D.open = true; D.t = 0; D.q = 0.7; snd.play('firedoor', { v: 0.32 * soft }); } }
      if (cur.id !== 'hall') { if (st === 'leave') { over(E, res); return; } if (t > 2 && !said.has('go')) { said.add('go'); order('go'); order('bring', { ms: 5000 }); } if (t > 30) E.W.say(THINK.door); return; }
      if (!H) { H = cur; H.ports.in.door.stay = true; boots.z = H.desk.z - 9; E.W.say(THINK.gym); order('num', { ms: 4600 }); order('drop', { ms: 5600 }); }
      ticks ||= snd.loop('clock', { v: 0 }); ticks.set({ v: S.clock === 'stopped' || st === 'leave' ? 0 : (0.16 + 0.5 * Math.exp(-dist(cam, H.clock.x, H.clock.z) / 12)) * soft, pan: panOf(bearing(cam, H.clock.x, H.clock.z)), rate: st === 'write' && paper.p?.now === 'name' ? Math.max(0.55, 1 - paper.sure * 0.12) : 1 });

      // The lamps come on and go out over a third of a second, and she's in the way of them now and then.
      for (let i = coming.length - 1; i >= 0; i--) { const [L, v] = coming[i]; if (v >= 0) { const n = Math.min(1, v + dt * 4); coming[i][1] = n; L.set(n); if (n >= 1) coming.splice(i, 1); } else { L.set(Math.max(0, L.v - dt * 1.6)); if (L.v <= 0) coming.splice(i, 1); } }
      boots.step(E, dt); H.look(cam, boots.on && st === 'write' ? boots : null); pens?.set({ v: Math.min(0.3, 0.03 + 0.017 * S.lamps) * soft });
      // One second at a time, and it's got a whole hour to lose.
      if (S.clock !== 'stopped') { sec += (S.clock === 'back' ? -1 : 1) * dt; H.clock.second(Math.floor(sec)); const to = S.clock === 'back' ? START - BACK * prog / 19 : START; mins += (to - mins) * Math.min(1, dt * 0.7); const m = clamp(mins, START - BACK, START); H.clock.set(Math.floor(m / 60), m % 60); }
      // Whatever's different by now was changed where she couldn't see it.
      if (want.board != null && out(E, H.boxes.board, 0.03)) { S.board = want.board; H.board(S.board); want.board = null; } if (want.aisle !== S.behind && out(E, H.boxes.aisle)) { S.behind = want.aisle; H.aisle(S.behind); } const D = H.ports.in.door; if (st === 'write' && !want.door && S.door === 'open' && out(E, H.boxes.door)) { Object.assign(D, { open: false, k: 0, t: 0, turn: 0, stay: false }); S.door = 'shut'; }

      if (st === 'walk') {
        const d = dist(cam, H.seat.x, H.seat.z + 0.35); const sit = ['SIT DOWN', () => { st = 'sit'; k = 0; from = { x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }; E.offer(null); E.C.walk = false; snd.play('scrape', { v: 0.35, rate: 1.2 }); g.set(GOAL.sit); order('wait'); }]; const under = ['LOOK UNDER THE DESK', () => { st = 'peek'; k = 0; from = { x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }; E.offer(null); E.C.walk = E.C.look = false; }];
        // F's for the first of them, so it's whichever one she's looking at.
        if (d > 1.4) E.offer(null); else if (said.has('sand')) E.offer(...sit); else if (cam.pitch < -0.42) E.offer(...under, ...sit); else E.offer(...sit, ...under);
        idle += dt; if (idle > 40 && d > 3) { idle = -400; E.W.say(THINK.lamp); order('sit', { order: 'sit' }); } return;
      }
      // She gets down next to the chair for it, and up again.
      if (st === 'peek') { const u = calm ? (k < 3.6 ? 1 : 0) : ease(k / 1.1) * (1 - ease((k - 3.4) / 1)); const [x, z] = [0.82, H.desk.z + 0.62]; cam.x = from.x + (x - from.x) * u; cam.z = from.z + (z - from.z) * u; cam.yaw = from.yaw + wrap(-0.98 - from.yaw) * u; cam.pitch = from.pitch + (-0.42 - from.pitch) * u; H.eye = () => 1.5 - 0.94 * u; if (k > 0.8 && tell(E, 'sand')) recall.find('exam', 'sand'); if (k > 4.4) { H.eye = null; st = 'walk'; E.C.walk = E.C.look = true; } return; }
      if (st === 'sit') {
        // She sits down, and it's a bit to the left that she looks, so the rest of the hall's next to the paper and not behind it.
        const u = ease(k / (calm ? 0.01 : 1.4)); const wide = innerWidth > 760; const Y = wide ? -0.3 : 0; cam.x = from.x + (H.seat.x - from.x) * u; cam.z = from.z + (H.seat.z - from.z) * u; cam.yaw = from.yaw + wrap(Y - from.yaw) * u; cam.pitch = from.pitch + ((wide ? -0.03 : -0.3) - from.pitch) * u; H.eye = () => 1.5 + (EYE - 1.5) * u; if (u < 1) return; if (k < (gentle() ? 3 : 5) || (voice.busy && k < 12)) return;
        st = 'write'; k = 0; order('now', { order: 'now' }); boots.on = true; H.mine.paper(0);
        paper = exam(spec, { S: live, onAsk: (p) => { ask(E, p); if (p.n === 1) order('look', { ms: 5200 }); }, onDone: (p) => done(E, p), onWrong: () => { if (!said.has('eyes')) { said.add('eyes'); order('eyes'); } }, onSure: (n, p) => sure(E, n, p), onRub: (n) => H.mine.crumbs(n > 1 ? 2 : 1), onFly: () => tell(E, 'fly'), onEnd: (o) => end(E, o), wait: () => paper.p.now === 'name' && !dark });
        E.root.append(paper.el); const key = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const n = '123456'.indexOf(e.key); if (n >= 0 && e.key) { if (n < 5) paper.key(n + 1); else if (er === 2) up(E); e.preventDefault(); } }; document.addEventListener('keydown', key); clean = () => document.removeEventListener('keydown', key); return;
      }
      if (st === 'write') {
        cam.x = H.seat.x; cam.z = H.seat.z; const a = Math.abs(wrap(cam.yaw)); const aside = innerWidth > 760 ? a > 0.62 || cam.pitch < -0.62 || cam.pitch > 0.6 : a > 0.7 || cam.pitch < -0.85; away = aside ? away + dt : 0; paper.el.classList.toggle('away', aside); strip.classList.toggle('on', aside && !!paper.p);
        // The eraser. She can put her hand up for it, or look for it, or leave it, and it's back before she needs it again.
        if (er === 1) { ert += dt; if (ert > 3) { er = 2; ert = 0; S.eraser = false; H.mine.eraser(false); snd.play('examdrop', { v: 0.4 * soft, rate: 0.75, far: 1500 }); tell(E, 'drop'); } } else if (er === 2 || er === 3) { ert += dt; if (er === 3 ? ert > 4.6 && boots.still : ert > 75 || paper.p.of > 12) { tell(E, er === 3 ? 'back' : 'self'); er = 4; S.eraser = true; H.mine.eraser(true); boots.free(); snd.play('examdrop', { v: 0.25 * soft, rate: 0.9 }); } }
        const go = paper.act(); const wait = paper.p?.empty && paper.asks < (gentle() ? 2 : 4.6); const rub = paper.rub(); const two = rub ? [`RUB IT OUT${coarse() ? '' : ' (5)'}`, rub[1]] : er === 2 ? [`PUT YOUR HAND UP${coarse() ? '' : ' (6)'}`, () => up(E)] : []; if (go && !wait) E.offer(...go, ...two); else if (two.length) E.offer(...two); else E.offer(null);
        // What's on the desk, and what's under it.
        if (cam.pitch < -0.62 && a < 0.8) { looked += dt; if (looked > 0.7) { recall.find('exam', 'cut'); tell(E, 'cut'); } if (looked > 1.4 && er === 2) { recall.find('exam', 'sand'); tell(E, 'under'); } } else looked = 0;
        // She's not allowed to look around any more, and it gets longer when she does.
        if (own && away > 1.1 && cam.pitch > -0.62 && paper.p?.of > 100 && nags < 3) { nags += 1; away = -9; order('again'); paper.more(); } else if (own && away > 1.1 && cam.pitch > -0.62 && !said.has('own2') && !paper.p?.empty) { said.add('own2'); order('own'); } if (paper.asks > 60 && !said.has(`next${paper.i}`) && said.size < 60 && !paper.p?.empty && !paper.sure && paper.i >= 0) { said.add(`next${paper.i}`); if (idle > -3) { idle = Math.min(idle, 0) - 1; order('next'); } }
        // The last one. The boots stop behind her, and there's the lamp.
        if (paper.p?.now === 'name' && !dark && boots.still && boots.hold && !boots.way.length) { dark = 1; H.aisle(S.behind, true); S.lamps += 1; snd.play('examlamp', { v: 0.9 * soft, take: 0 }); pens?.stop(0.3); pens = null; paper.el.classList.add('shade'); tell(E, 'shade'); } if (paper.p?.now === 'name' && paper.asks > 45 && paper.sure) E.W.say(THINK.blank); return;
      }
      const at = (s) => k - dt < s && k >= s;
      if (st === 'end') {
        cam.x = H.seat.x; cam.z = H.seat.z; if (at(0.5)) order('stop', { order: 'stop' }); if (at(2.2)) { paper.el.classList.add('down'); snd.play('examdrop', { v: 0.5 }); H.mine.paper(1); } if (at(3)) paper.el.remove();
        // All of them go out, and then the ones on the way to the door come on again. Hers doesn't.
        if (at(4)) { tell(E, 'dark'); snd.play('clunk', { v: 0.4 * soft, take: 1 }); coming.length = 0; for (const l of H.lamps) if (l.on) coming.push([l, -1]); } if (k > 4 && glow > 0) { glow = Math.max(0, glow - dt * 1.6); H.mine.lamp(glow); if (k > 4.4 && S.behind) { S.behind = want.aisle = 0; H.aisle(0); } }
        if (at(5.5)) { boots.on = false; S.clock = 'stopped'; Object.assign(H.ports.in.door, { open: true, k: 1, t: 9, stay: true }); S.door = 'open'; } const backs = H.lamps.filter((l) => !l.dot && l.z > H.desk.z + 1).sort((a, b) => a.z - b.z); backs.forEach((l, i) => { if (at(7 + i * 0.7)) light(E, l); }); if (at(7.6)) tell(E, 'light', 6000);
        if (k > 8.6) E.offer('STAND UP', () => { st = 'stand'; k = 0; from = { z: cam.z }; E.offer(null); snd.play('scrape', { v: 0.35, rate: 1.1 }); H.mine.chair(true); }); return;
      }
      if (st === 'stand') { const u = ease(k / (calm ? 0.01 : 1.1)); cam.x = 0.34 * Math.sin(u * Math.PI) * -1; cam.z = from.z + (H.desk.z + 1.85 - from.z) * u; H.eye = () => EYE + (1.5 - EYE) * u; if (u < 1) return; H.eye = null; st = 'leave'; k = 0; dark = 0; E.C.walk = true; g.set(GOAL.out); return; }
      // On the way out. One of the others has still got her paper on it, and when she isn't looking there's a lamp on over the desk that she's just left, too.
      const other = H.lamps[2]; if (dist(cam, other.x, other.z) < 1.75 && !said.has('hers')) E.offer('LOOK AT THE PAPER', () => { recall.find('exam', 'hers'); tell(E, 'hers', 7000); E.offer(null); }); else E.offer(null);
      if (!dark && cam.z > H.desk.z + 10 && out(E, H.boxes.desk)) { dark = 2; H.mine.lamp(1); snd.play('examlamp', { v: 0.3 * soft, take: 1, pan: panOf(bearing(cam, 0, H.desk.z)) }); } if (dark === 2 && !out(E, H.boxes.desk, -0.12)) { away += dt; if (away > 0.5) E.W.say(THINK.mine); }
    },
  });
}

// ───────────────────────── in writing ─────────────────────────
const WORD = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
export function examText(io, spec) {
  return new Promise((resolve) => {
    snd.ready('pageturn', 'writing', 'examlamp'); const root = stage(io, 'room'); const aim = h('div'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const desk = h('div'); const acts = h('div.actions'); root.append(win('THE EXAM', [aim, say, desk, acts])); const r = dicer(spec.seed * 31 + 3); const nth = 2 + Math.floor(r() * 2); let P = null; let own = false; let er = 0; let prog = 0; let nags = 0; const told = new Set();
    const S = { lamps: 1, clock: 'on', behind: 0, board: 0, door: 'open', boots: 'front', blank: 0, eraser: true }; const live = () => { S.blank = P?.blank || 0; return S; }; const line = (t) => h('p', t); const put = (...l) => say.append(...l.filter(Boolean).map((x) => (typeof x === 'string' ? line(x) : x))); const by = (key) => flatPa('byerley', ORDER[key]); const think = (key) => h('p.whisper', THINK[key]); const button = (t, f, on = true) => btn(t, f, { cls: `pixel${on ? ' on' : ''}` });
    const aimAt = (t) => { const p = flatGoal(t); aim.replaceChildren(...(p ? [p] : [])); }; const page = (l, b) => { clear(say); clear(desk); put(...l); acts.replaceChildren(...b.map(([t, f], i) => button(t, f, !i))); }; const key = (e) => { const n = '12345'.indexOf(e.key); if (n >= 0 && e.key && P) { P.key(n + 1); refresh(); } }; document.addEventListener('keydown', key);
    const time = () => { const m = START - Math.round(BACK * (S.clock === 'on' ? 0 : prog) / 19); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
    // What she'd see if she turned around.
    const where = () => (P.p.now === 'boots' ? BOOTS[S.boots] : null); const around = () => { clear(say); if (own) { const more = P.p.of > 100 && nags < 3; put(by(more ? 'again' : 'own'), where()); if (more) { nags += 1; P.more(); } refresh(); return; }
      put(`${WORD[S.lamps] || S.lamps} of the lamps ${S.lamps > 1 ? 'are' : 'is'} on, with yours. ${S.lamps > 1 ? 'The chairs have been pulled out at all of those desks, and nobody’s sitting at them.' : ''}`.trim(), `The board says ${BOARD[S.board]}.`, S.clock === 'back' ? `The clock says ${time()}, and it’s going backward.` : `The clock says ${time()}.`, S.behind ? `There are ${WORD[S.behind].toLowerCase()} desks right behind yours, where you came through.` : 'There’s nothing right behind your desk, only the way that you came through.', S.door === 'open' ? 'The door’s open, and the light’s still on in the corridor.' : 'The door’s shut. You didn’t hear anybody shut it.'); };
    const BOOTS = { left: 'The boots have stopped on your left.', right: 'The boots have stopped on your right.', front: 'The boots have stopped in front of you.', behind: 'The boots have stopped behind you.' };
    const refresh = () => { if (!P) return; const l = []; const a = P.act(); const b = P.rub(); if (a) l.push(button(a[0], () => { a[1](); refresh(); })); if (b) l.push(button(b[0], () => { b[1](); refresh(); }, !a)); if (P.i >= 0 && !P.p.empty) l.push(button('LOOK AROUND', around, false), button('LOOK AT THE DESK', () => { recall.find('exam', 'cut'); clear(say); put(SAY.cut, where()); if (er === 1) { recall.find('exam', 'sand'); put(SAY.under); } }, false)); if (er === 1) l.push(button('PUT YOUR HAND UP', () => { er = 2; S.eraser = true; S.boots = 'behind'; clear(say); put(SAY.hand, SAY.back); refresh(); }, false)); acts.replaceChildren(...l); };
    const end = (res) => { document.removeEventListener('keydown', key); clear(io.stage); resolve(res); };
    const ask = (p) => { const id = `${p.n}/${p.of}`; const l = []; if (id === '1/12') l.push(by('look')); if (prog === 1) l.push(SAY.lamp); if (prog === 3) l.push(SAY.pens); if (id === '5/12') { S.boots = 'behind'; l.push(BOOTS.behind); } if (id === '7/12') { er = 1; S.eraser = false; l.push(SAY.drop); } if (id === '6/12') { S.board = 1 + Math.floor(r() * (BOARD.length - 1)); } if (id === '14/20') { l.push(by('more'), think('thirteen')); S.door = 'shut'; if (er === 1) { er = 2; S.eraser = true; l.push(SAY.self); } } if (id === '15/20') S.behind = nth;
      if (id === '17/20') { own = true; S.boots = ['left', 'right', 'front'][Math.floor(r() * 3)]; l.push(by('own'), BOOTS[S.boots]); } if (id === '18/20') l.push(SAY.quiet); if (id === '31/200') l.push(by('late'), think('many')); if (id === '33/200') { S.boots = 'behind'; S.lamps += 1; l.push(BOOTS.behind, SAY.shade); } clear(say); put(...l); setTimeout(refresh, 0); };
    const write = () => { aimAt(GOAL.sit); clear(say); put(by('now')); P = exam(spec, { S: live, onAsk: ask, onDone: (p) => { prog += 1; if (prog > 1) S.clock = 'back'; if (p.of < 200) { S.lamps += 1; snd.play('examlamp', { v: 0.4 }); } }, onWrong: () => { if (!told.has('eyes')) { told.add('eyes'); put(by('eyes')); } }, onSure: (n, p) => { clear(say); if (p.of < 200) { if (p.now === 'lamps' || n > 1) { S.lamps += 1; put('Another lamp comes on.'); snd.play('examlamp', { v: 0.4 }); } if (n === 3) put(SAY.hint); } else { if (n > 1) put(by('sure')); if (n < 4) put(n === 1 ? 'Half of the lamps go out.' : n === 2 ? 'Half of the ones that are left go out.' : 'The only ones that are still on are yours and the one behind you.'); if (n > 3) put(think('blank')); } setTimeout(refresh, 0); }, onFly: () => { clear(say); put(SAY.fly); acts.replaceChildren(); }, onEnd: after }); desk.replaceChildren(P.el); P.el.classList.add('flat'); const was = P.el; new MutationObserver(refresh).observe(was, { childList: true }); refresh(); };
    const after = (res) => { P = null; page([by('stop'), SAY.dark, SAY.light], [['STAND UP', () => { aimAt(GOAL.out); const out = () => page([think('mine')], [['LEAVE', () => end(res)]]); page(['You walk back toward the door. Your lamp’s still off.', 'One of the lamps is right next to the way out, and there’s a paper lying under it.'], [['KEEP WALKING', out], ['LOOK AT THE PAPER', () => { recall.find('exam', 'hers'); page([SAY.hers], [['KEEP WALKING', out]]); }]]); }]]); };
    const sit = (under) => page([under ? SAY.sand : null, 'You’ve got a pencil, an eraser and a sheet of paper that’s lying face down. Your number’s on a strip of tape on the corner of the desk.', by('wait')], [['SIT DOWN', write], ...(under ? [] : [['LOOK UNDER THE DESK', () => { recall.find('exam', 'sand'); sit(true); }]])]);
    aimAt(GOAL.find); page([by('go'), 'The door’s open, and it’s dark on the other side of it. It’s the gym. The hoops have been folded up under the roof, and there are desks where the court is, in rows. The rows go on for as far as you can see.', think('gym'), by('num'), by('bring'), by('drop'), 'One of the desks has got a lamp on it. It’s right in the middle, and there’s only one way to get to it.'], [['GO TO THE DESK', () => sit(false)]]);
  });
}
