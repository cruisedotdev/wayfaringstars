// The fire drill (Agnes Khan's horror; docs/khan/HORROR17.md). Byerley's.
//
// The bell's going, and she follows the man on the green signs until she's where she has to stand. He slows down on the way there. In two or three places there are two signs, and the one that he's faster on is
// the shorter way. The bell's quieter behind every door. The assembly point's at the end of it, and it's got room for everybody who's ever been to the school.
//
//   → { quick, of, stood }     how many of the shorter ways she took, and whether she got there
import { clear, btn, h, win } from '../../dom.js';
import { snd } from '../snd.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { blank } from '../stands.js';
import { gentle, dist, bearing } from '../view.js';
import { TINT } from '../../../content/paths/agnes_khan/horror/deal.js';
import { corridor, dormHall, schoolHall, plainHall, flight, room, works, field } from './drill_way.js';
import { dicer } from './drill_kit.js';

const LOUD = { v: 0.42 };
// The way there. Each step's [id, what's in it, how loud the bell is, which one's next]. fast: which side the shorter way's on, for each of the choices.
function route(seed) {
  const r = dicer(seed + 11); const fast = [0, 1, 2].map(() => (r() < 0.5 ? 'left' : 'right')); const three = r() < 0.6; const swap = r() < 0.5; const kind = r() < 0.5 ? 'class' : 'food'; const long = (a) => Math.round((a + r() * 4) * 10) / 10; const sit = r() < 0.5; const [D, E1] = sit ? [4, 3] : [3, 4]; const sg = () => (r() < 0.5 ? -1 : 1);
  const men = (i, a, b) => (fast[i] === 'left' ? [a, b] : [b, a]); const other = (i) => (fast[i] === 'left' ? 'right' : 'left'); const segs = {}; const bell = {}; const turns = {}; const add = (id, v, f) => { bell[id] = v; segs[id] = f; };
  // The two ways on from a choice, n: which one it is. The long one's got a corner in it, that goes back to where the short one comes out.
  const fork = (n, look, quick, slow, v, to, plans) => { const e = r() < 0.5 ? 'left' : 'right'; const a = long(15); const b = long(13);
    add(`q${n}`, v, (E) => ({ ...plainHall(E.G, { look, len: 8.5, end: 'pair', men: [quick], seed: seed + n }), next: { out: to } })); add(`s${n}`, v * 0.95, (E) => ({ ...plainHall(E.G, { look, len: a, end: e, men: [slow], seed: seed + n + 5, plan: plans }), next: { [e]: `z${n}` } })); add(`z${n}`, v * 0.88, (E) => ({ ...plainHall(E.G, { look, len: b, end: 'pair', men: [slow], seed: seed + n + 9 }), next: { out: to } })); turns[`q${n}`] = true; };
  const after = (n) => ({ [fast[n]]: `q${n}`, [other(n)]: `s${n}` }); const [l1, l2, l3] = [long(22), long(18), long(19)]; const x1 = sg() * 2; const x2 = sg() * 1.5; const f1 = sg();
  // Down before the lockers, or after them.
  const A = swap ? 'school' : 'down1'; add('dorm', 1, (E) => ({ ...dormHall(E.G, { men: [0], signs: [{ z: -8.2, man: 0 }], seed }), next: { out: A } }));
  add('down1', swap ? 0.6 : 0.82, (E) => ({ ...flight(E.G, { n: 1, look: 'school', man: swap ? 1 : 0, seed, bell: true }), next: { out: swap ? 'room' : 'school' } })); add('school', swap ? 0.82 : 0.68, (E) => ({ ...schoolHall(E.G, { len: l1, mouth: 'pair', end: 't', flip: f1, men: men(0, 0, 1), signs: [{ z: -l1 * 0.42, man: 0 }], seed }), next: after(0) }));
  fork(0, 'school', 0, 1, swap ? 0.7 : 0.55, swap ? 'down1' : 'room'); add('room', 0.42, (E) => ({ ...room(E.G, { kind, x: x1, man: 1, seed }), next: { out: 'paint' } }));
  add('paint', 0.33, (E) => ({ ...plainHall(E.G, { look: kind === 'class' ? 'paint' : 'tile', len: l2, mouth: 'pair', end: 't', men: men(1, 1, 2), seed: seed + 2, plan: 1, bell: true, signs: [{ z: -l2 * 0.4, man: 1 }] }), next: after(1) })); fork(1, kind === 'class' ? 'paint' : 'tile', 1, 2, 0.25, 'down2'); add('down2', 0.17, (E) => ({ ...flight(E.G, { n: 2, look: 'raw', man: 2, seed: seed + 4 }), next: { out: 'works' } }));
  add('works', 0.12, (E) => ({ ...works(E.G, { x: x2, man: D, seed }), next: { out: 'down3' } })); add('down3', 0.1, (E) => ({ ...flight(E.G, { n: 3, look: 'raw', man: D, seed: seed + 5, planK: 2 }), next: { out: 'raw' } })); add('raw', 0.09, (E) => ({ ...plainHall(E.G, { look: 'raw', len: l3, mouth: 'pair', end: three ? 't' : 'pair', men: three ? men(2, D, E1) : [E1], seed: seed + 6, signs: [{ z: -l3 * 0.4, man: D }] }), next: three ? after(2) : { out: 'low' } })); if (three) fork(2, 'raw', D, E1, 0.07, 'low');
  add('low', 0.05, (E) => ({ ...plainHall(E.G, { look: 'low', len: 38, mouth: 'pair', end: 'pair', gap: 6.4, dead: 0, men: [5], seed: seed + 8, plan: 3, signs: [{ z: -9.5, man: E1, y: 2.08 }, { z: -21, man: 5, to: 'none', y: 2.08 }] }), next: { out: 'field' } }));
  const where = { num: 11 + Math.floor(r() * 80), side: sg(), col: 1 + Math.floor(r() * 3), row: 2 + Math.floor(r() * 4) }; add('field', 0.035, (E) => field(E.G, where)); segs.blank = (E) => blank(E.G);
  return { segs, bell, turns, of: three ? 3 : 2, twice: swap ? ['down1', 'down2'] : ['room', 'down2'], three, where };
}
// What the voice says when she gets to a place for the first time.
const SAYS = { dorm: 'This is a fire drill. Go to the assembly point.', school: 'Follow the signs. Don’t run.', room: 'Don’t bring anything with you.', paint: 'The others have got there already, greenhorn.', works: 'You’re late.', field: 'Find your place and stand in it.' };
const HERS = { dorm: 'It’s ten past three in the morning. Who burns anything down at ten past three?', q0: 'He’s in a hurry.', down2: 'I thought the assembly point was on the lawn.', raw: 'How deep does this school go?', low: 'He gave up. Good for him.' };
const HINT = { any: 'The arrow’s green. Come on, feet.', field: 'There’s a line on the ground.' };

export function drillWidget(io, spec) {
  const R = route(spec.seed || 1); let bell = null; let v = 0; let seen = new Set(); let quick = 0; let still = 0; let last = null; let on = 0; let stood = 0; let quiet = false; let told = 0; const soft = gentle() ? 0.55 : 1;
  const voice = (E, t, ms = 5200) => { E.S.say(t, { ms }); const p = E.S.el.lastElementChild; if (p) p.style.color = TINT.byerley; };
  const over = (E, res) => { bell?.stop(0.6); E.end({ quick, of: R.of, ...res }); };
  return maze(io, spec, {
    label: 'The way to the assembly point', start: 'dorm', from: { x: 0, z: -1.5 }, segs: R.segs, stub: 'blank', all: [...Object.keys(R.segs).filter((k) => k !== 'dorm'), ...R.twice, ...(R.three ? ['low'] : [])], speed: 1.8,
    begin(E) { snd.ready('firebell', 'firedoor', 'hum'); E.V.onEnd(() => bell?.stop(0.2)); if (window.WFS?.test) window.WFS.drill = { R, get stood() { return stood; }, get quick() { return quick; } }; },
    step(E, dt) {
      const { cur, cam, W } = E; const id = cur.id; if (!bell && !quiet) { bell = snd.loop('firebell', { v: 0 }); } v += (R.bell[id] * LOUD.v * soft - v) * Math.min(1, dt * 1.6); if (!quiet) bell?.set({ v });
      // She pushes the bar, and both of them go.
      for (const p in cur.ports) { const a = cur.ports[p]; const D = a.door; if (!D || D.open || D.locked || !cur.links[p]) continue; if (dist(cam, a.x, a.z) < 1.35 && Math.abs(bearing(cam, a.x, a.z)) < 1.1) { D.dir = Math.sin(a.ry) * (cam.x - a.x) + Math.cos(a.ry) * (cam.z - a.z) > 0 ? (p === 'in' ? -1 : 1) : 1; D.open = true; D.t = 0; D.q = 0.7; snd.play('firedoor', { v: 0.42 * soft, rate: 0.96 + Math.random() * 0.08 }); } }
      if (!seen.has(id)) { seen.add(id); told = 0; if (R.turns[id]) quick += 1; if (SAYS[id]) voice(E, SAYS[id]); else if (HERS[id] && !W.busy) W.say(HERS[id]); } told += dt; if (id === 'dorm' && told > 7 && !seen.has('hers')) { seen.add('hers'); W.say(HERS.dorm); } if ((id === 'raw' || id === 'low') && told > 5 && !seen.has(`${id}2`)) { seen.add(`${id}2`); if (id === 'raw') W.say(HERS.raw); }
      // If she's been standing around, she says something to herself.
      if (last && Math.hypot(cam.x - last[0], cam.z - last[1]) < 0.02) still += dt; else still = Math.max(0, still - dt * 4); last = [cam.x, cam.z]; if (still > 22 && !quiet) { still = -14; W.say(id === 'field' ? HINT.field : HINT.any); }
      if (id === 'field') { const M = cur.mine; const near = dist(cam, M.x, M.z); on = near < 0.34 ? on + dt : 0; if (!quiet && on > 0.55) { quiet = true; bell?.stop(0.03); E.offer(null); } if (quiet) { const was = stood; stood += dt; if (was < 5 && stood >= 5) voice(E, 'One missing.', 7000); if (was < 11 && stood >= 11) E.offer('GO BACK TO BED', () => over(E, { stood: true })); if (stood > 75) over(E, { stood: true }); } else if (told > 45 && told < 45 + dt * 1.5) W.say(HINT.field); }
      // It's over after eight minutes, wherever she is.
      if (E.t > 455 && !quiet && !seen.has('late')) { seen.add('late'); voice(E, 'That’s enough. Go back to bed, greenhorn.', 9000); E.offer('GO BACK TO BED', () => over(E, { stood: false })); } if (E.t > 478 && !quiet) over(E, { stood: false });
    },
  });
}

// ───────────────────────── in writing ─────────────────────────
export function drillText(io, spec) {
  return new Promise((resolve) => {
    const R = route(spec.seed || 1); const r = dicer((spec.seed || 1) + 11); const left = [0, 1, 2].map(() => r() < 0.5); const root = stage(io, 'room'); const log = h('div.kh-say', { 'aria-live': 'polite' }); const row = h('div.actions'); root.append(win('FIRE DRILL', [log, row])); let quick = 0; let bell = snd.loop('firebell', { v: 0.2 });
    const end = (stood) => { bell?.stop(0.2); clear(io.stage); resolve({ quick, of: R.of, stood }); };
    const show = (lines, acts, v = null) => { if (v != null) bell?.set({ v }); log.replaceChildren(...lines.map((t) => { const p = h('p', typeof t === 'string' ? t : t[0]); if (typeof t !== 'string') p.style.color = TINT.byerley; return p; })); row.replaceChildren(...acts.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const fork = (i, lines, a, b, next, v) => { const go = (fast) => () => { if (fast) { quick += 1; next(); } else show(['It’s a long way around. The corridor turns a corner, and there’s another corridor behind it.', 'You come out at the same doors as the other one. You can tell because there’s only one pair of them.'], [['PUSH THE BAR', next]]); }; const L = left[i]; show([...lines, `There are two signs on the wall in front of you. ${L ? `On the left one ${a}, and on the right one ${b}.` : `On the left one ${b}, and on the right one ${a}.`}`], [['LEFT', go(L)], ['RIGHT', go(!L)]], v); };
    const s1 = () => show([['“This is a fire drill. Go to the assembly point.”'], 'The bell’s so loud that you can feel it in your teeth. All of the doors on your corridor are shut, and nobody else has come out.', 'There’s a green sign at the end of it, with a man on it who’s running out of a door.'], [['FOLLOW THE SIGN', () => fork(0, ['You go past the lockers, and there’s nothing burning in any of them.'], 'he’s running', 'he’s walking', s2, 0.15)]]);
    const s2 = () => show(['The next sign’s over a door on the other side of a classroom. All of the chairs have been pushed back, as if they’d just got up.', 'He’s walking on that one. You can hear the bell through the wall, and it isn’t half as loud in here.'], [['GO THROUGH', () => fork(1, [['“The others have got there already, greenhorn.”'], 'There aren’t any windows in this corridor.'], 'he’s walking', 'he’s standing still', s3, 0.08)]], 0.11);
    const s3 = () => show(['You go down two flights of stairs, and then you go through a room with water tanks in it.', 'You thought that the assembly point was on the lawn.', 'He’s turned around on the sign in here. He’s facing you.'], [['GO ON', () => (R.three ? fork(2, ['You have to listen for the bell now.'], 'he’s standing still', 'he’s sitting down against the door frame', s4, 0.03) : s4())]], 0.05);
    const s4 = () => show(['The last corridor’s a lot wider than the others, and you could touch the ceiling if you jumped.', 'There’s a sign over the doors at the end of it. It’s only got the door on it.'], [['PUSH THE BAR', s5]], 0.02);
    const s5 = () => show([['“Find your place and stand in it.”'], 'It’s a sports ground, and it’s got a roof over it. The outlines of two shoes have been painted on the ground, and next to those there are two more. There are five in a row and eight rows in a class, and in front of each class there’s a year.', 'You look for the end of them, and you can’t see it. The lamps get smaller and smaller, and there are still shoes under the last one.', `There’s a line on the ground, and you follow it. It goes to a pair that’s been filled in, and there’s a ${R.where.num} painted in front of it.`], [['STAND ON IT', s6]], 0.015);
    const s6 = () => { bell?.stop(0.03); bell = null; show(['They’re exactly your size.', 'The bell stops.', ['“One missing.”']], [['GO BACK TO BED', () => end(true)]]); }; s1();
  });
}
