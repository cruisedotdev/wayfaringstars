// The exam (Agnes Khan's horror; docs/khan/HORROR18.md §4 and §8). Byerley's.
//
// A gym that doesn't stop, full of desks, and one of them's got a lamp on. She sits down at it, and the exam's a sheet of paper that's lying there. It can only be read when she looks down at it, and then she can't see the hall.
// The questions are about herself, out of the save, and about right now, so she has to look up and count, and look down again (exam_ask.js). Now and then another lamp comes on, over a desk with nobody at it. A lit desk is one that she's already sat at.
//
// "Are you sure?" comes under an answer that was right, whatever she does about it, until she's rubbed it out and left it blank. That's cut into her desk. The paper says 12, and then 14 of 20, and then 31 of 200, and the
// clock goes back an hour. Once she's left the last one blank the rest of the pages turn by themselves. It can't be lost.
//
// It's quiet in there. Whatever happens has to wait until the last thing's been over for a while (plan), and if she's gone past it by then, it doesn't happen.
//
//   spec: { seed, num, paper: [{ n, of, … }] }   → { right, of, blank, done }
import { h, clear, btn, win, modalOpen } from '../../dom.js';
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
import { now, laid } from '../../../content/paths/agnes_khan/horror/deck/exam_ask.js';
import { plainHall } from './drill_way.js';
import { dicer } from './drill_kit.js';
import { hall, EYE, SW, SH } from './exam_hall.js';

const START = 4 * 60 + 10; const BACK = 60; const RULES = ['Answer all of the questions. Only one of the answers is right.', 'Don’t leave anything blank.', 'You can take as long as you like. You have to be finished when it started.'];
const GOAL = { find: 'Find your desk.', sit: 'Finish the exam.', out: 'Go home.' };
// What she says, and what happens, so that it's the same in both of the versions.
const ORDER = { look: 'You can look around for now, greenhorn. I’ll tell you when you can’t.', more: 'There’s more on the back.', late: 'You’re late, greenhorn.', own: 'Eyes on your own paper. That’s another question.', sure: 'Are you sure?', stop: 'Stop. Put your pencil down.' };
const SAY = {
  lamp: 'A lamp’s come on over one of the other desks. The chair’s been pulled out, but there’s nobody there.', cut: 'Somebody’s cut LEAVE IT BLANK into the desk.', quiet: 'All of the pencils have stopped, and so has the clock.',
  light: 'Behind you the lamps come on again, all the way back to the door, and it’s open.', hers: 'It’s got your number on it, and it’s in your handwriting. She’s answered all two hundred of them.', sand: 'There’s a heap of wet sand under your desk.',
};
const BOOTS = { left: 'The boots have stopped on your left.', right: 'The boots have stopped on your right.', front: 'The boots have stopped in front of you.', behind: 'The boots have stopped behind you.' };
const THINK = { gym: 'It’s the gym. Who the hell needs this many desks?', lamp: 'That one’s got a lamp on. I bet that it’s mine.', many: 'Two hundred? Fuck off!', blank: 'Fine. I’ll leave it blank. It’s cut into the fucking desk.', mine: 'That one’s mine. I only just got up from it.' };

// ───────────────────────── the paper ─────────────────────────
// What's printed on it, and what's hers on it is in pencil. o: { S() → what's there now (exam_ask.js), onDraw(turned: 'over' | 'next' | false), onAsk(p), onDone(p, blank), onSure(times, p, hers: she's just written something), onRub(times), onEnd(res) }
// → { el, key(n), act() → [label, fn] or null, rub() → the same, more(), i, p, stop() }
function exam(spec, o) {
  const P = spec.paper; const r = dicer(spec.seed * 53 + 11); let i = -1; let q = null; let said = null; let sure = 0; let owed = false; let busy = false; let over = false; let right = 0; let blank = 0; let extra = 0; let rubs = 0; let was = new Set(); const timers = [];
  const el = h('div.exam-paper', { role: 'group', tabindex: '-1', 'aria-labelledby': 'exam-sheet', 'aria-live': 'polite', 'data-dwell': 'no' }); const later = (s, f) => timers.push(setTimeout(() => { if (!over) f(); }, s * 1000)); const p = () => P[i] || null; const live = () => { q = p().now ? { ...p(), ...now(p().now, o.S(), r) } : p(); };
  const top = (n, of) => h('div.exam-top', h('span', n ? `${n} of ${of}` : 'EXAM'), h('span', `No. ${spec.num}`));
  const draw = (turned = false) => {
    if (turned) snd.play('pageturn', { v: 0.55 }); const n = p(); const s = h('div.exam-sheet', { id: 'exam-sheet' }); el.replaceChildren(s); s.append(top(n?.n, n && n.of + (n.of > 100 ? extra : 0)));
    if (!n) s.append(...RULES.map((t, k) => h(`div${k ? '' : '.exam-line'}`, t))); else if (n.empty) s.append(h('div.exam-empty.exam-line', 'This page has been left blank.')); else {
      const head = h('div.exam-line.exam-head'); if (q.her) head.append(h('div.exam-her', h('div', `You ask, “${q.her[0]}”`), h('div', `She says, “${q.her[1]}”`))); head.append(h('div.exam-q', q.q)); const done = said != null && !sure && !busy;
      s.append(head, h('div.exam-opts', q.opts.map((t, k) => { const mine = said === k; const ok = t === q.right; return h(`button.exam-opt${mine ? '.mine' : ''}${was.has(k) ? '.was' : ''}${done && !mine && !ok ? '.dim' : ''}`, { type: 'button', disabled: busy || done, onclick: () => pick(k) }, h('span.exam-no', String(k + 1)), h('span', t), done && (mine || ok) ? h('span', ok ? 'right' : 'wrong') : null); })));
      if (sure) s.append(h('div.exam-sures', Array.from({ length: Math.min(4, sure) }, () => h('div.exam-sure', { style: { color: TINT.byerley } }, 'Are you sure?')))); if (done && q.why && q.opts[said] !== q.right) s.append(h('div.exam-pen', q.why));
    }
    o.onDraw?.(turned);
  };
  // What's right is whatever's right at the moment that she writes it down.
  const pick = (k) => {
    if (over || busy || !q || p()?.empty || (said != null && !sure) || k < 0 || k >= q.opts.length) return; const t = q.opts[k]; if (p().now) q = { ...q, right: now(p().now, o.S(), r).right }; const ok = t === q.right; said = k; snd.play('writing', { v: 0.4, rate: 0.95 + 0.1 * r() });
    if (sure || ((p().sure || (owed && p().now && p().of < 200)) && ok)) { owed = false; busy = true; draw(); later(0.9, () => ask(t, true)); return; }
    if (p().sure) owed = true; if (ok) right += 1; draw();
  };
  // It's asked under whatever she's got there, and again if she doesn't do anything about it. The answers stay the same, only that what's right by now has to be one of them.
  const ask = (t, hers) => { busy = false; sure += 1; const n = sure; o.onSure?.(sure, p(), hers); if (p().now) { const { right: ok } = now(p().now, o.S(), r); let l = q.opts; if (!l.includes(ok)) { const k = l.findIndex((x) => x !== t); l = laid(l.map((x, j) => (j === k ? ok : x)), r); } q = { ...q, right: ok, opts: l }; } if (q.opts[said] !== t) said = q.opts.indexOf(t); draw(); if (sure < 4) later(20, () => { if (sure === n && said != null && !busy) ask(q.opts[said], false); }); };
  const rub = () => { if (!sure || said == null || busy || over) return; was.add(said); said = null; rubs += 1; snd.play('examrub', { v: 0.6 }); o.onRub?.(rubs); draw(); };
  const next = () => {
    if (over || busy) return; const n = p(); if (n) { if (!n.empty) { const left = said == null; if (left) blank += 1; o.onDone?.(n, left); } if (i >= P.length - 1) { fly(); return; } } i += 1; said = null; sure = 0; was = new Set(); o.onAsk?.(p()); if (!p().empty) live(); draw(!n || (p().of === 20 && n.of === 12) ? 'over' : 'next');
  };
  // The rest of them turn by themselves. It's never more than three in a second.
  const fly = () => { busy = true; o.onFly?.(); const L = [34, 36, 40, 47, 59, 78, 104, 139, 176, 200 + extra]; const one = (k) => { if (k >= L.length) { over = true; o.onEnd?.({ right, of: 200, blank, done: true }); return; } snd.play('pageturn', { v: 0.5, rate: 1.1 + k * 0.03 }); el.replaceChildren(h('div.exam-sheet.fly', top(L[k], 200 + extra), h('div.exam-empty.exam-line'))); o.onDraw?.('next'); later(0.45, () => one(k + 1)); }; one(0); };
  draw();
  return { el, key(n) { if (n === 5) rub(); else pick(n - 1); }, get i() { return i; }, get p() { return p(); }, get q() { return q; }, get sure() { return sure; }, get said() { return said; }, get right() { return right; }, get blank() { return blank; }, get busy() { return busy; }, more() { extra += 1; if (!busy) draw(); }, next,
    // What the button does. There's no way on from "Are you sure?" while there's still an answer over it.
    act() { if (over || busy) return null; if (i < 0) return ['TURN IT OVER', next]; if (p().empty) return ['NEXT PAGE', next]; if (sure ? said != null : said == null) return null; return ['NEXT QUESTION', next]; }, rub() { return sure && said != null && !busy && !over ? ['RUB IT OUT', rub] : null; }, stop() { over = true; for (const t of timers) clearTimeout(t); } };
}
// The same page, drawn on the sheet that's on her desk: every word and every line's right where it is in el. From up there nobody can read it, but it's got to be the same one. It's all a bit fatter, or there'd be nothing left of it from that far away.
const inkOf = (el) => (g) => {
  const R = el.getBoundingClientRect(); if (!R.width) return; const k = SW / R.width; const at = (b) => { const q = b.getBoundingClientRect(); return [(q.left - R.left) * k, (q.top - R.top) * k, q.width * k, q.height * k]; }; g.strokeStyle = g.fillStyle = '#000'; g.lineWidth = 5; g.lineJoin = 'round';
  for (const b of el.querySelectorAll('.exam-line')) { const [x, y, w] = at(b); g.fillRect(x, y, w, 6); } for (const b of el.querySelectorAll('.exam-opt, .exam-her')) g.strokeRect(...at(b)); for (const b of el.querySelectorAll('.exam-sure')) g.fillRect(...at(b));
  for (const b of el.querySelectorAll('.exam-opt.mine .exam-no, .exam-opt.was .exam-no')) { const [x, y, w, t] = at(b); if (b.parentNode.classList.contains('mine')) { g.lineWidth = 9; g.beginPath(); g.ellipse(x + w / 2, y + t / 2, w * 0.52, t * 0.62, -0.15, 0, TAU); g.stroke(); } else { g.fillStyle = '#b4b4b4'; g.fillRect(x, y, w, t); } }
  const T = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const one = document.createRange(); while (T.nextNode()) { const n = T.currentNode; const s = getComputedStyle(n.parentElement); g.font = `${parseFloat(s.fontSize) * k}px ${s.fontFamily}`; g.fillStyle = g.strokeStyle = n.parentElement.matches('.exam-sure') ? '#fff' : n.parentElement.closest('.dim') ? '#777' : '#000'; g.lineWidth = 3.5; for (const m of n.data.matchAll(/\S+/g)) { one.setStart(n, m.index); one.setEnd(n, m.index + m[0].length); const [x, y, , t] = at(one); g.fillText(m[0], x, y + t * 0.78); g.strokeText(m[0], x, y + t * 0.78); } }
};

// ───────────────────────── in the hall ─────────────────────────
export function examWidget(io, spec) {
  let st = 'walk'; let t = 0; let k = 0; let from = null; let paper = null; let res = null; let H = null; let g = null; let voice = null; let ticks = null; let pens = null; let clean = null; let idle = 0; let up = 0; let away = 0; let read = 0; const soft = gentle() ? 0.55 : 1; const calm = still(); const r = dicer(spec.seed * 31 + 3); const said = new Set(); const nth = 2 + Math.floor(r() * 2);
  // What's there. The questions are checked against this.
  const S = { lamps: 1, clock: 'on', behind: 0, door: 'open', boots: 'behind', blank: 0 }; const live = () => { S.boots = boots.where(); S.blank = paper?.blank || 0; return S; }; const want = { aisle: 0, door: true }; let mins = START; let sec = 0; let prog = 0; let dark = 0; let glow = 1; const coming = [];

  // One thing at a time. quiet: for how long there hasn't been anything. Nothing on the list happens before it's been quiet for `gap` seconds, and it's crossed off if there's no point in it any more (ok).
  let quiet = 0; const due = []; const plan = (gap, f, ok = () => true) => due.push([gap, f, ok]); const on = (a, b = a) => () => paper.i >= a && paper.i <= b; const page = (n) => spec.paper.findIndex((x) => x.n === n);
  const tell = (E, t, ms = Math.max(4200, t.length * 62)) => { if (said.has(t)) return false; said.add(t); quiet = Math.min(quiet, -ms / 1000); E.S.say(t, { ms }); io.record({ s: 'narr', t }); return true; }; const think = (E, key) => { if (E.W.say(THINK[key])) quiet = Math.min(quiet, -4); }; const order = (key, o = {}) => voice.say('byerley', ORDER[key], o);
  // More of them come on, or they go out. It goes from the ones that are close to the ones that are far away, or the other way around.
  const lamps = (E, L, on) => { const l = L.filter((x) => x.on !== on && !coming.some((c) => c.L === x)).sort((a, b) => (on ? a.d - b.d : b.d - a.d)); if (!l.length) return; l.forEach((L, i) => coming.push({ L, on, wait: i * Math.min(0.22, 2.6 / l.length), click: i < 3 ? i : -1 })); S.lamps += on ? l.length : -l.length; }; const more = (E, n) => lamps(E, H.lamps.filter((l) => !l.on).slice(0, n), true);
  const over = (E, o) => { ticks?.stop(0.4); pens?.stop(0.2); paper?.stop(); clean?.(); voice?.stop(); E.end({ right: 0, of: 200, blank: 0, ...o }); };

  // Byerley, between the desks. She's only ever heard, and that's three times in the whole night: she goes by, she comes to ask where she is, and she comes to wait for the last one.
  const boots = { x: 0.98, z: -99, way: [], foot: 0, here: false,
    where() { const a = Math.atan2(this.x, -(this.z - H.seat.z)); const d = Math.abs(a); return d < TAU / 8 ? 'front' : d > TAU * 3 / 8 ? 'behind' : a < 0 ? 'left' : 'right'; },
    pass() { const z = H.desk.z; Object.assign(this, { x: -0.98, z: z - 8, way: [[-0.98, z + 9]], here: false }); },
    to(place) { const z = H.desk.z; const p = { behind: [0.4, z + 1.75], left: [-0.98, z + 0.3], right: [0.98, z + 0.3], front: [0.1, z - 1.75] }[place]; const s = Math.sign(p[0]) * 0.98; Object.assign(this, { x: s, z: place === 'behind' ? z + 8 : z - 7, way: [[s, p[1]], p], here: true }); },
    step(E, dt) { if (!this.way.length) return; const { cam } = E; const [x, z] = this.way[0]; const d = dist(this, x, z); const go = Math.min(d, 1.3 * dt); if (d > 1e-3) { this.x += (x - this.x) / d * go; this.z += (z - this.z) / d * go; } this.foot += go; if (this.foot > 0.74) { this.foot = 0; const f = dist(cam, this.x, this.z); snd.play('examboots', { v: soft * clamp(1.5 / (1 + f * 0.24), 0.05, 1), pan: panOf(bearing(cam, this.x, this.z)), rate: 0.93 + r() * 0.1, take: Math.floor(r() * 8) }); }
      if (d - go < 0.02) { this.way.shift(); if (!this.way.length && this.here) tell(E, BOOTS[this.where()], 4600); } } };

  // ── looking down, and up again ──
  // Down's how far she's leaned over it, 0 to 1. At 1 her eyes are right over the sheet, it's as big as the screen's got room for, and what's printed on it is paper.el, right on top of it. She can't look anywhere else until she sits up.
  // D: how far her eyes are away from it. at: where it is on the screen, { x, y, w } in pixels, and fov and dx, dz, that put it there.
  const D = 0.56; let down = false; let lean = 0; let sat = 0; const at = { x: 0, y: 0, w: 0, fov: 0.6, dx: 0, dz: 0, key: '' }; const tip = { x: 0, y: 0, el: null, hot: null, on: false }; let stub = 0; const locked = (E) => document.pointerLockElement === E.V.cv;
  const lookDown = (E) => { if (down || st !== 'write') return; down = true; E.C.look = false; Object.assign(tip, { x: at.x + at.w * 0.6, y: at.y + at.w * 0.75 }); }; const lookUp = () => { if (st === 'write') down = false; };
  // It's all of it when that's big enough to read. On a phone that's lying on its side it's as much of it as there's something on.
  const fit = (E) => { const a = E.root.getBoundingClientRect(); const c = E.V.cv.getBoundingClientRect(); const id = `${a.width | 0} ${a.height | 0} ${paper.i} ${paper.sure}`; if (at.key === id) return false; at.key = id; const el = paper.el; const put = (w) => { at.w = w; el.style.width = `${w}px`; el.style.height = `${w * SH / SW}px`; el.style.fontSize = `${w / 19}px`; }; const all = Math.min(a.width * 0.94, (a.height - 68) * SW / SH); put(all);
    if (all < 340) { const s = el.firstElementChild; const used = s.offsetHeight / all; put(clamp((a.height - 14) / used, all, Math.min(a.width * 0.94, 330))); } const tall = at.w * SH / SW; at.x = (a.width - at.w) / 2; at.y = tall > a.height - 60 ? 6 : clamp(a.height - tall - 130, 52, 130); E.root.style.setProperty('--exam', `${at.w}px`); el.style.left = `${at.x}px`; el.style.top = `${at.y}px`;
    const m = 0.21 / at.w; at.fov = 2 * Math.atan(c.height * m / 2 / D); at.dx = (c.left - a.left + c.width / 2 - at.x - at.w / 2) * m; at.dz = (c.top - a.top + c.height / 2 - at.y - tall / 2) * m; return true; };
  const eyes = (eye, cam) => { if (!sat) return; const u = ease(lean); const s = H.sheet; const [c, n] = [Math.cos(s.ry), Math.sin(s.ry)]; const over = { x: s.x + c * at.dx + n * at.dz, y: s.y + D, z: s.z - n * at.dx + c * at.dz, yaw: -s.ry, pitch: -Math.PI / 2, fov: at.fov }; for (const n in over) { const v = cam[n] + (over[n] - cam[n]) * u; eye[n] += (v - eye[n]) * sat; } eye.roll *= 1 - sat; };
  const ink = (turned) => { if (!H || !paper) return; at.key = ''; fit(E0); const f = inkOf(paper.el); if (turned) H.sheet.turn(f, turned === 'over'); else H.sheet.print(f); }; let E0 = null;

  // What happens when she gets to one of them, and once she's done with it.
  const ask = (E, p) => {
    const id = `${p.n}/${p.of}`; g.got(); H.sheet.pile(p.of > 100 ? 3 : p.n > 14 ? 2 : 1); if (id === '14/20') plan(12, () => order('more'), on(page(14), page(15))); if (id === '15/20') { want.aisle = nth; plan(20, () => more(E, 99), on(page(15), page(16))); }
    if (id === '17/20') boots.to(['left', 'right', 'front'][Math.floor(r() * 3)]); if (id === '18/20') { S.clock = 'stopped'; pens?.stop(1.2); pens = null; }
    if (id === '31/200') { S.clock = 'back'; pens ||= snd.loop('pencils', { v: 0.03 }); plan(7, () => think(E, 'many'), on(page(31), page(32))); plan(10, () => order('late', { order: 'late' }), on(page(31), page(32))); } if (id === '33/200') plan(7, () => boots.to('behind'), on(page(33)));
  };
  const done = (E, p) => { prog += 1; if (S.clock === 'on' && prog > 5) S.clock = 'back'; stub = prog > 14 ? 3 : prog > 9 ? 2 : prog > 4 ? 1 : 0; pens ||= snd.loop('pencils', { v: 0.02 }); if (p.n === 12) want.door = false;
    if (p.n === 2) plan(40, () => { S.clock = 'back'; more(E, 2); }, on(page(3), page(5))); if (p.n === 5) plan(20, () => boots.pass(), on(page(6), page(9))); };
  // It was right. Then another lamp comes on, so now it isn't, if that's what it was about. At the end of the paper they go out instead, the furthest ones first, and once it's only hers that's on, she's asked out loud.
  const sure = (E, n, p, hers) => { quiet = Math.min(quiet, -2); if (n === 3) tell(E, SAY.cut); if (n === 4) plan(8, () => think(E, 'blank'), () => paper.sure > 0); if (p.of < 200) { if (hers && (p.now === 'lamps' || n > 1)) more(E, 1); return; } if (n > 2 && boots.here && !boots.way.length && !said.has('sure')) { said.add('sure'); order('sure'); } if (!hers) return; const l = H.lamps.filter((l) => l.on).sort((a, b) => b.d - a.d); lamps(E, n > 1 ? l : l.slice(0, Math.ceil(l.length / 2)), false); };
  const end = (E, o) => { res = o; st = 'end'; k = 0; due.length = 0; g.clear(); };

  return maze(io, spec, {
    label: 'The exam hall', start: 'way', from: { x: 0, z: -1.1 }, stub: 'blank', all: ['hall'], speed: 1.8,
    segs: { way: (E) => ({ ...plainHall(E.G, { look: 'school', len: 15, mouth: 'wall', end: 'pair', seed: spec.seed, tidy: true }), next: { out: 'hall' } }), hall: (E) => hall(E.G, { seed: spec.seed, num: spec.num }), blank: (E) => wall(E.G) },
    begin(E) {
      E0 = E; snd.ready('clock', 'pencils', 'pageturn', 'firedoor', 'writing', 'examboots', 'scrape'); g = goal(E); voice = pa(E); g.set(GOAL.find); const keep = E.V.body.keep; E.V.body.keep = (eye, cam) => { keep?.(eye, cam); eyes(eye, cam); }; E.V.onEnd(() => { ticks?.stop(0.2); pens?.stop(0.2); paper?.stop(); clean?.(); });
      if (window.WFS?.test) window.WFS.exam = { get st() { return st; }, get paper() { return paper; }, get S() { return H && live(); }, get H() { return H; }, get lean() { return lean; }, get quiet() { return quiet; }, at, boots, look: (d) => (d ? lookDown(E) : lookUp()), get steps() { return E.V.body; }, seat: () => { Object.assign(E.cam, { x: 0, z: H.desk.z + 1.4, yaw: 0 }); } };
    },
    step(E, dt) {
      const { cur, cam } = E; t += dt; k += dt; g.step(dt); voice.step(dt);
      if (st === 'walk' || st === 'leave') for (const p in cur.ports) { const a = cur.ports[p]; const D = a.door; if (!D || D.open || D.locked || !cur.links[p]) continue; if (dist(cam, a.x, a.z) < 1.35) { D.dir = p === 'in' ? -1 : 1; D.open = true; D.t = 0; D.q = 0.7; snd.play('firedoor', { v: 0.32 * soft }); } }
      if (cur.id !== 'hall') { if (st === 'leave') over(E, res); return; } if (!H) { H = cur; H.ports.in.door.stay = true; think(E, 'gym'); }
      quiet = voice.busy || boots.way.length || coming.length ? Math.min(quiet, 0) : quiet + dt; while (due.length && !due[0][2]()) due.shift(); if (due.length && quiet >= due[0][0]) due.shift()[1]();
      ticks ||= snd.loop('clock', { v: 0 }); ticks.set({ v: S.clock === 'stopped' || st === 'leave' ? 0 : (0.16 + 0.5 * Math.exp(-dist(cam, H.clock.x, H.clock.z) / 12)) * soft, pan: panOf(bearing(cam, H.clock.x, H.clock.z)), rate: 1 }); pens?.set({ v: 0.07 * soft });

      // The lamps come on and go out over a third of a second, one after the other.
      for (let i = coming.length - 1; i >= 0; i--) { const c = coming[i]; const { L } = c; c.wait -= dt; if (c.wait > 0) continue; if (c.click >= 0) { snd.play('examlamp', { v: 0.75 * soft / (1 + Math.min(L.d, 50) * 0.05), pan: panOf(bearing(cam, L.x, L.z)), take: c.click }); c.click = -1; } L.set(clamp(L.v + (c.on ? 4 : -2.5) * dt, 0, 1)); if (L.v === (c.on ? 1 : 0)) coming.splice(i, 1); }
      boots.step(E, dt); H.look(cam);
      // One second at a time, and it's got a whole hour to lose.
      if (S.clock !== 'stopped') { sec += (S.clock === 'back' ? -1 : 1) * dt; H.clock.second(Math.floor(sec)); const to = S.clock === 'back' ? START - BACK * prog / 19 : START; mins += (to - mins) * Math.min(1, dt * 0.7); const m = clamp(mins, START - BACK, START); H.clock.set(Math.floor(m / 60), m % 60); }
      // Whatever's different by now was changed where she couldn't see it.
      if (want.aisle !== S.behind && out(E, H.boxes.aisle)) { S.behind = want.aisle; H.aisle(S.behind); } const door = H.ports.in.door; if (st === 'write' && !want.door && S.door === 'open' && out(E, H.boxes.door)) { Object.assign(door, { open: false, k: 0, t: 0, turn: 0, stay: false }); S.door = 'shut'; }

      if (st === 'walk') {
        const d = dist(cam, H.seat.x, H.seat.z + 0.35); const sit = ['SIT DOWN', () => { st = 'sit'; k = 0; from = { x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }; E.offer(null); E.C.walk = E.C.look = false; snd.play('scrape', { v: 0.35, rate: 1.2 }); g.set(GOAL.sit); }]; const under = ['LOOK UNDER THE DESK', () => { st = 'peek'; k = 0; from = { x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }; E.offer(null); E.C.walk = E.C.look = false; }];
        // F's for the first of them, so it's whichever one she's looking at.
        if (d > 1.4) E.offer(null); else if (said.has(SAY.sand)) E.offer(...sit); else if (cam.pitch < -0.42) E.offer(...under, ...sit); else E.offer(...sit, ...under);
        idle += dt; if (idle > 45 && d > 3) { idle = -400; think(E, 'lamp'); } return;
      }
      // She gets down next to the chair for it, and up again.
      if (st === 'peek') { const u = calm ? (k < 3.6 ? 1 : 0) : ease(k / 1.1) * (1 - ease((k - 3.4) / 1)); const [x, z] = [0.82, H.desk.z + 0.62]; cam.x = from.x + (x - from.x) * u; cam.z = from.z + (z - from.z) * u; cam.yaw = from.yaw + wrap(-0.98 - from.yaw) * u; cam.pitch = from.pitch + (-0.42 - from.pitch) * u; H.eye = () => 1.5 - 0.94 * u; if (k > 0.8 && tell(E, SAY.sand)) recall.find('exam', 'sand'); if (k > 4.4) { H.eye = null; st = 'walk'; E.C.walk = E.C.look = true; } return; }
      if (st === 'sit') {
        const u = ease(k / (calm ? 0.01 : 1.4)); cam.x = from.x + (H.seat.x - from.x) * u; cam.z = from.z + (H.seat.z - from.z) * u; cam.yaw = from.yaw + wrap(-from.yaw) * u; cam.pitch = from.pitch + (-0.06 - from.pitch) * u; H.eye = () => 1.5 + (EYE - 1.5) * u; sat = u; if (u < 1) return;
        st = 'write'; k = 0; E.C.look = true; paper = exam(spec, { S: live, onDraw: ink, onAsk: (p) => ask(E, p), onDone: (p) => done(E, p), onSure: (n, p, hers) => sure(E, n, p, hers), onRub: (n) => H.mine.crumbs(n > 1 ? 2 : 1), onFly: () => { due.length = 0; }, onEnd: (o) => end(E, o) }); E.root.append(paper.el); ink(false); plan(20, () => order('look'), () => paper.i < 4);
        // With the mouse locked there isn't a pointer, so it's her pencil. If she moves it past the top of the sheet she looks up again, and a finger that's pulled up over the screen does that, too.
        tip.el = h('div.exam-tip', { 'aria-hidden': 'true' }); E.root.append(tip.el); const hit = () => document.elementFromPoint(tip.x + E.root.getBoundingClientRect().left, tip.y + E.root.getBoundingClientRect().top)?.closest('button:not([disabled])') || null; let y0 = 0;
        const L = [[document, 'keydown', (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || modalOpen()) return; if (e.code === 'KeyW' || e.code === 'ArrowUp') lookUp(); else if (e.code === 'KeyS' || e.code === 'ArrowDown') lookDown(E); else if (read > 0 && e.key && '12345'.includes(e.key)) { paper.key(Number(e.key)); e.preventDefault(); } }],
          [document, 'mousemove', (e) => { if (!down || !locked(E)) return; tip.x = clamp(tip.x + e.movementX, 4, E.root.clientWidth - 4); tip.y += e.movementY; if (tip.y < at.y - 26) { lookUp(); return; } tip.y = Math.min(tip.y, E.root.clientHeight - 4); const b = read > 0 ? hit() : null; if (b !== tip.hot) { tip.hot?.classList.remove('hot'); b?.classList.add('hot'); tip.hot = b; } }], [document, 'mousedown', (e) => { if (!e.button && read > 0 && locked(E)) hit()?.click(); }],
          [E.V.cv, 'pointerdown', (e) => { y0 = e.clientY; }], [E.V.cv, 'pointermove', (e) => { if (!e.buttons || !down) y0 = e.clientY; else if (!locked(E) && y0 - e.clientY > 56) lookUp(); }]]; for (const [o, n, f] of L) o.addEventListener(n, f); clean = () => { for (const [o, n, f] of L) o.removeEventListener(n, f); tip.el.remove(); paper.el.remove(); }; return;
      }
      if (st === 'write' || st === 'end') {
        cam.x = H.seat.x; cam.z = H.seat.z; if (st === 'write' && !down && !lean && cam.pitch < -0.44 && Math.abs(wrap(cam.yaw)) < 0.9) lookDown(E); const was = lean; lean = clamp(calm ? (down ? 1 : 0) : lean + (down ? dt : -dt) / 0.6, 0, 1); if (lean === 1) Object.assign(cam, { yaw: 0, pitch: -0.06 }); if (was && !lean && st === 'write') { E.C.look = true; document.activeElement?.blur?.(); }
        // It's only in letters when she's all the way down and the sheet's lying still. The sheet in the hall's got nothing on it for as long as that is.
        E.root.classList.toggle('exam-down', down); if (lean && fit(E)) H.sheet.print(inkOf(paper.el)); const now = down && lean === 1 && !H.sheet.busy && st === 'write' && !(paper.busy && paper.said == null); read = now ? read + dt : 0; H.sheet.clean(now); if (paper.el.classList.contains('on') !== now) { paper.el.classList.toggle('on', now); if (now) paper.el.focus({ preventScroll: true }); } const pen = down && lean > 0.8 && locked(E); H.mine.pencil(pen ? -1 : stub); tip.el.classList.toggle('on', pen); if (pen) { tip.el.style.left = `${tip.x}px`; tip.el.style.top = `${tip.y}px`; }
      }
      if (st === 'write') {
        const rub = read && paper.rub(); const go = read && paper.act(); const back = [`LOOK UP${coarse() ? '' : ' (W)'}`, lookUp]; if (!down) { if (lean) E.offer(null); else E.offer('LOOK DOWN', () => lookDown(E)); } else if (!read) E.offer(null); else if (rub) E.offer(`RUB IT OUT${coarse() ? '' : ' (5)'}`, rub[1], ...back); else if (go) E.offer(...go, ...back); else E.offer('LOOK UP', lookUp);
        up = !down && !lean ? up + dt : 0; if (read > 1 && paper.sure) recall.find('exam', 'cut');
        // She was told that she could look around for now.
        if (up > 1.2 && quiet > 8 && paper.p?.of > 100 && paper.p.now !== 'name' && !said.has('own')) { said.add('own'); order('own'); paper.more(); } return;
      }
      const at0 = (s) => k - dt < s && k >= s;
      if (st === 'end') {
        if (at0(0.6)) order('stop', { order: 'stop' }); if (at0(2)) { snd.play('examdrop', { v: 0.5 }); down = false; }
        // All of them go out, and then the ones on the way to the door come on again. Hers doesn't.
        if (at0(3.2)) { coming.length = 0; lamps(E, H.lamps, false); snd.play('examlamp', { v: 0.6 * soft, take: 1 }); } if (k > 3.2 && glow > 0) { glow = Math.max(0, glow - dt * 1.6); H.mine.lamp(glow); if (S.behind) { S.behind = want.aisle = 0; H.aisle(0); } } if (at0(4.6)) { S.clock = 'stopped'; pens?.stop(1); pens = null; Object.assign(H.ports.in.door, { open: true, k: 1, t: 9, stay: true }); S.door = 'open'; }
        if (at0(12)) { const l = H.lamps.filter((l) => !l.dot && l.z > H.desk.z + 1).sort((a, b) => a.z - b.z); l.forEach((L, i) => coming.push({ L, on: true, wait: i * 0.6, click: i % 3 })); S.lamps = 1 + l.length; tell(E, SAY.light, 6000); }
        if (k > 12.6 && !lean) E.offer('STAND UP', () => { st = 'stand'; k = 0; from = { z: cam.z }; E.offer(null); E.C.look = true; snd.play('scrape', { v: 0.35, rate: 1.1 }); H.mine.chair(true); clean(); }); else E.offer(null); return;
      }
      if (st === 'stand') { const u = ease(k / (calm ? 0.01 : 1.1)); cam.x = 0.34 * Math.sin(u * Math.PI) * -1; cam.z = from.z + (H.desk.z + 1.85 - from.z) * u; H.eye = () => EYE + (1.5 - EYE) * u; sat = 1 - u; if (u < 1) return; H.eye = null; st = 'leave'; k = 0; E.C.walk = true; g.set(GOAL.out); return; }
      // On the way out. One of the others has still got her paper on it, and when she isn't looking there's a lamp on over the desk that she's just left, too.
      const other = H.lamps[2]; if (dist(cam, other.x, other.z) < 1.75 && !said.has(SAY.hers)) E.offer('LOOK AT THE PAPER', () => { recall.find('exam', 'hers'); tell(E, SAY.hers, 7000); E.offer(null); }); else E.offer(null);
      if (!dark && cam.z > H.desk.z + 10 && quiet > 3 && out(E, H.boxes.desk)) { dark = 1; H.mine.lamp(1); snd.play('examlamp', { v: 0.3 * soft, take: 1, pan: panOf(bearing(cam, 0, H.desk.z)) }); } if (dark && !out(E, H.boxes.desk, -0.12)) { away += dt; if (away > 0.5) think(E, 'mine'); }
    },
  });
}

// ───────────────────────── in writing ─────────────────────────
const WORD = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two', 'Twenty-three', 'Twenty-four', 'Twenty-five', 'Twenty-six', 'Twenty-seven', 'Twenty-eight', 'Twenty-nine'];
export function examText(io, spec) {
  return new Promise((resolve) => {
    snd.ready('pageturn', 'writing', 'examlamp'); const root = stage(io, 'room'); const aim = h('div'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const desk = h('div'); const acts = h('div.actions'); root.append(win('THE EXAM', [aim, say, desk, acts])); const r = dicer(spec.seed * 31 + 3); const nth = 2 + Math.floor(r() * 2); let P = null; let prog = 0; let looking = false; let own = false; let waits = false;
    const S = { lamps: 1, clock: 'on', behind: 0, door: 'open', boots: 'front', blank: 0 }; const live = () => { S.blank = P?.blank || 0; return S; }; const line = (t) => h('p', t); const put = (...l) => say.append(...l.filter(Boolean).map((x) => (typeof x === 'string' ? line(x) : x))); const by = (key) => flatPa('byerley', ORDER[key]); const think = (key) => h('p.whisper', THINK[key]); const button = (t, f, on = true) => btn(t, f, { cls: `pixel${on ? ' on' : ''}` }); const click = () => snd.play('examlamp', { v: 0.4 });
    const aimAt = (t) => { const p = flatGoal(t); aim.replaceChildren(...(p ? [p] : [])); }; const page = (l, b) => { clear(say); clear(desk); put(...l); acts.replaceChildren(...b.map(([t, f], i) => button(t, f, !i))); }; const key = (e) => { const n = '12345'.indexOf(e.key); if (n >= 0 && e.key && P && !looking) P.key(n + 1); }; document.addEventListener('keydown', key);
    const time = () => { const m = START - Math.round(BACK * (S.clock === 'on' ? 0 : prog) / 19); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
    // She can look at the hall, or at the paper, and never at both of them.
    const lookUp = () => { looking = true; clear(say); const boots = P.p?.now === 'boots' || waits; if (!own && P.p?.of > 100 && P.p.now !== 'name') { own = true; put(by('own')); P.more(); }
      put(S.lamps > 1 ? `${WORD[S.lamps]} of the lamps are on, with yours. The chairs have been pulled out at all of those desks, and nobody’s sitting at them.` : 'The only lamp that’s on is yours.', S.clock === 'back' ? `The clock says ${time()}, and it’s going backward.` : S.clock === 'stopped' ? `The clock says ${time()}, and it’s stopped.` : `The clock says ${time()}.`, S.behind ? `There are ${WORD[S.behind].toLowerCase()} desks right behind yours, where you came through.` : 'There’s nothing right behind your desk, only the way that you came through.', S.door === 'open' ? 'The door’s open, and the light’s still on in the corridor.' : 'The door’s shut. You didn’t hear anybody shut it.', boots ? BOOTS[S.boots] : null); refresh(); };
    const lookDown = () => { looking = false; clear(say); refresh(); };
    const refresh = () => { if (!P) return; desk.hidden = looking; if (looking) { acts.replaceChildren(button('LOOK DOWN', lookDown)); return; } const l = []; const a = P.act(); const b = P.rub(); if (a) l.push(button(a[0], a[1])); if (b) l.push(button(b[0], b[1])); if (!P.busy) l.push(button('LOOK UP', lookUp, !l.length)); acts.replaceChildren(...l); };
    const end = (res) => { document.removeEventListener('keydown', key); clear(io.stage); resolve(res); };
    // The same things as in the hall, on the same pages.
    const ask = (p) => { const id = `${p.n}/${p.of}`; const l = []; if (id === '2/12') l.push(by('look')); if (id === '4/12') { S.lamps += 1; click(); l.push(SAY.lamp); } if (id === '5/12') { S.lamps += 2; click(); } if (id === '9/12') l.push('Somebody in boots walks past your desk, all the way to the back. You can’t see anybody.'); if (id === '14/20') { l.push(by('more')); S.door = 'shut'; } if (id === '15/20') S.behind = nth; if (id === '16/20') { S.lamps = 28; click(); l.push('You can hear one lamp after another come on, further and further away.'); }
      if (id === '17/20') { S.boots = ['left', 'right', 'front'][Math.floor(r() * 3)]; l.push(BOOTS[S.boots]); } if (id === '18/20') { S.clock = 'stopped'; l.push(SAY.quiet); } if (id === '31/200') { S.clock = 'back'; l.push(think('many')); } if (id === '32/200') l.push(by('late')); clear(say); put(...l); };
    const sure = (n, p, hers) => { clear(say); if (n === 3) { recall.find('exam', 'cut'); put(SAY.cut); } if (n > 3) put(think('blank')); if (p.of < 200) { if (hers && (p.now === 'lamps' || n > 1)) { S.lamps += 1; click(); put('Another lamp comes on.'); } return; } if (n > 1) { if (!waits) { waits = true; S.boots = 'behind'; put(BOOTS.behind); } else put(by('sure')); } if (!hers || S.lamps < 2) return; S.lamps = n > 1 ? 1 : 1 + Math.floor((S.lamps - 1) / 2); click(); put(n > 1 ? 'The rest of the lamps go out, and only yours is still on.' : 'Half of the lamps go out.'); };
    const write = () => { aimAt(GOAL.sit); clear(say); P = exam(spec, { S: live, onAsk: ask, onDone: (p) => { prog += 1; if (prog > 1 && S.clock === 'on') S.clock = 'back'; }, onSure: sure, onFly: () => { clear(say); acts.replaceChildren(); }, onEnd: after }); desk.replaceChildren(P.el); P.el.classList.add('flat'); new MutationObserver(refresh).observe(P.el, { childList: true }); refresh(); };
    const after = (res) => { P = null; page([by('stop'), S.lamps > 1 ? 'All of the lamps go out.' : 'Your lamp goes out, too.', SAY.light], [['STAND UP', () => { aimAt(GOAL.out); const out = () => page(['When you look back, there’s a lamp on over the desk that you’ve just left.', think('mine')], [['LEAVE', () => end(res)]]); page(['You walk back toward the door. Your lamp’s still off.', 'One of the other lamps is right next to the way out, and there’s a paper lying under it.'], [['KEEP WALKING', out], ['LOOK AT THE PAPER', () => { recall.find('exam', 'hers'); page([SAY.hers], [['KEEP WALKING', out]]); }]]); }]]); };
    const sit = (under) => page([under ? SAY.sand : null, 'You’ve got a pencil, an eraser and a sheet of paper that’s lying face down. Your number’s on a strip of tape on the corner of the desk.'], [['SIT DOWN', write], ...(under ? [] : [['LOOK UNDER THE DESK', () => { recall.find('exam', 'sand'); sit(true); }]])]);
    aimAt(GOAL.find); page(['The door’s open, and it’s dark on the other side of it. It’s the gym. The hoops have been folded up under the roof, and there are desks where the court is, in rows. The rows go on for as far as you can see.', think('gym'), 'One of the desks has got a lamp on it. It’s right in the middle, and there’s only one way to get to it.'], [['GO TO THE DESK', () => sit(false)]]);
  });
}
