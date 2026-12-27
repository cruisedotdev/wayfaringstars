// The long ward (Agnes Khan's horror; docs/khan/HORROR18.md §4 and §8). She wakes up in the wrong bed, and there's a note on it with the number of her own one: 214.
//
//   wardWidget(io, spec)   spec: { seed, past: [{ night, text: [] }], tonight, next: [{ night, text: [] }], bot, fallback } → { way: 'lie' | 'sit' | null, took, slip, tea, umbrella }
//   wardText(io, spec)     the same in words
//   past and next are what a nurse has written about each night of this run (content/…/deck/ward.js). It's all true.
//
// The beds only count up, there's one sign (over the first door), and the lamps go on in front of her, so she can't really get lost. The wards are in ward_rooms.js, and what's behind the last door
// is in ward_out.js. This is what they've all got in common: what's written on the charts, what she's done so far, and which bed something's at (plan).
// It's a slow night. Whatever starts by itself goes through C.free or C.think: it waits until nothing's happened for 20 seconds (10 once she's outside), or it doesn't happen at all.
// The writing on the charts starts out as a nurse's. The higher the number on the bed is, the more of the words are in Khan's own (scrawl), and the last chart's all hers.
import { h, clear, btn, win } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { goal, flatGoal } from '../goal.js';
import { pa, flatPa } from '../pa.js';
import { recall } from '../recall.js';
import { flatWhisper } from '../whisper.js';
import { bearing, dist } from '../view.js';
import { level } from '../light.js';
import { dicer, shuffled, h2 } from './tank_kit.js';
import { ROOMS, spotOf, materials, keepSrc } from './ward_kit.js';
import { now, link, iron, post, cots, grow, big } from './ward_rooms.js';
import { outside } from './ward_out.js';

snd.add({
  wardbox: { file: 'ward18', v: 0.8, takes: [[0.1, 14.55]], loop: [0.1, 14.65] }, wardumb: { file: 'ward18', v: 0.8, takes: [[14.85, 10.2]], loop: [14.95, 24.95] },
  wardrail: { file: 'ward18', v: 0.8, takes: [[25.19, 0.62], [25.93, 0.62], [26.67, 0.75]] }, wardcloth: { file: 'ward18', v: 0.8, takes: [[27.54, 1.75], [29.41, 0.95], [30.48, 1.7]] },
  wardslip: { file: 'ward18', v: 0.8, step: true, takes: [32.32, 32.84, 33.36, 33.88, 34.4, 34.92, 35.44, 35.96, 36.48].map((t) => [t, 0.4]) }, wardseat: { file: 'ward18', v: 0.8, takes: [[37.0, 1.35], [38.47, 1.3]] }, wardcup: { file: 'ward18', v: 0.8, takes: [[39.89, 0.5]] },
});

const GOAL = 'Find your own bed. It’s number 214.'; const PAGE = 'Would bed 214 please go back to bed? There’s no hurry.';
// ── where everything is ──
const plan = (spec) => {
  const r = dicer((spec.seed || 1) % 100003 + 71); const pick = (a, b) => a + Math.floor(r() * (b - a + 1)); const start = pick(3, 8);
  return { start, shut: shuffled([9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].filter((n) => Math.abs(n - start) > 2), r).slice(0, 4), iron: pick(37, 42), cot: pick(71, 76), big: pick(97, 98), next: 99 + 6 * pick(8, 10) + 2 + pick(0, 1) };
};

// ── a chart, up close ──
const bars = (n) => h('span', { style: `display:inline-block;height:.62em;width:${n}em;background:#15151a;vertical-align:baseline`, 'aria-label': 'crossed out' });
const HERS = 'font-family:\'Reenie Beanie\',cursive;font-size:1em'; const NURSE = 'font-family:\'Segoe Print\',\'Bradley Hand\',\'Comic Sans MS\',cursive;font-size:.6em';
// k: how much of it is in her own handwriting. A word's always in the same one, so it doesn't change when she looks again.
const scrawl = (text, k, seed) => text.split(' ').map((w, i) => h('span', { style: h2(i, seed, 7) < k ? HERS : NURSE }, `${i ? ' ' : ''}${w}`));
function sheetOf(head, rows, k = 0, small = false) {
  return h('div', { role: 'document', style: `position:relative;box-sizing:border-box;width:min(${small ? 600 : 440}px,86vw);max-height:100%;overflow:auto;pointer-events:auto;padding:34px 26px 20px;background:#d9d9d3;color:#15151a;box-shadow:0 0 0 7px #35332f,0 0 0 8px #000` },
    h('div', { style: 'position:absolute;left:50%;top:0;width:96px;height:16px;margin-left:-48px;background:#55555a;border:1px solid #15151a;border-top:0' }),
    h('div', { style: 'font-family:var(--pixel);font-size:19px;line-height:1.35;border-bottom:1px solid #15151a;padding-bottom:6px;margin-bottom:8px' }, ...head.map((l) => h('div', ...[].concat(l)))),
    ...rows.map(([a, l], i) => h('div', { style: `display:flex;gap:12px;align-items:baseline;padding:${small ? 2 : 7}px 0;border-bottom:1px solid #a9a9a2` }, a ? h('span', { style: 'font-family:var(--pixel);font-size:18px;flex:0 0 74px;line-height:1.5' }, a) : null, h('span', { style: `font-size:clamp(${small ? 21 : 24}px,3.2vh,31px);line-height:1.08` }, ...(typeof l === 'string' ? scrawl(l, k, i + 3) : [l])))));
}
const card = (...l) => h('div', { role: 'document', style: 'box-sizing:border-box;width:min(470px,86vw);max-height:100%;overflow:auto;pointer-events:auto;padding:26px 30px;background:#e4e4de;color:#15151a;box-shadow:0 0 0 1px #000,0 10px 0 -4px #77776f' }, ...l.map((t, i) => h('p', { style: 'margin:0 0 .7em;font-size:clamp(25px,3.6vh,33px);line-height:1.2' }, ...scrawl(t, 0, i))));
const over = (el) => h('div', { 'aria-live': 'polite', style: 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:26px 12px 64px;box-sizing:border-box;pointer-events:none;z-index:3' }, el);
const own = (n) => [['Name  ', bars(6)], `Room 214     Bed ${n}`];
// Everything that there is to read. res: what she's done so far, since one of them's about that.
const papers = (spec, plot, res) => {
  const past = (spec.past || []).slice(-1); const next = spec.next || []; const entry = (p) => [`Night ${p.night}`, p.text.join(' ')];
  return {
    note: () => card(`You’re in bed ${plot.start}. That isn’t your bed.`, 'Yours is 214. Keep going the way that the numbers go up.', 'We’ve put some slippers out for you. Take as long as you want.'),
    now: (n) => sheetOf(own(n), [...past.map(entry), ['Tonight', 'Woke up in the wrong bed.'], [null, res.slip ? 'Found her slippers.' : 'Doesn’t want her slippers. Her feet must be freezing.'], [null, res.tea ? 'Had her tea.' : 'Didn’t want any tea.']], 0.5),
    next: (n) => sheetOf(own(n), [next[0] ? entry(next[0]) : ['Tomorrow', 'She’ll sleep until noon. Don’t wake her.']], 0.86),
    last: () => sheetOf(['Name  Agnes Khan', 'Room 214     Bed 214', 'Reason for admission'], [[null, 'Said no.'], ['11:00', 'Asleep. 36.7.'], ['1:00', 'Asleep. 36.7.'], ['3:10', 'She’s got a visitor. She’s reading this.'], ...next.slice(0, 5).map(entry)], 1, true),
  };
};
const result = () => ({ way: null, took: false, slip: false, tea: false, umbrella: false });

// ───────────────────────── the wards ─────────────────────────
export function wardWidget(io, spec) {
  const res = result(); const plot = plan(spec); const me = spotOf(ROOMS.now, plot.start); const said = new Set();
  const C = {
    res, plot, paper: papers(spec, plot, res), open: null, until: 0, find: (key) => recall.find('ward', key),
    // One thing at a time. mark: something's going on right now. free: nothing has for that many seconds
    mark(F) { C.until = F.t; }, free: (F, gap = 20) => !C.open && F.t > C.until + (C.at === 'out' ? 10 : gap),
    say(F, id, line) { if (said.has(id)) return; said.add(id); F.W.say(line); C.mark(F); }, // about something that she's just done
    think(F, id, when, line, gap) { if (when && !said.has(id) && C.free(F, gap)) C.say(F, id, line); }, // by herself, and only if there's room for it
    read(F, el, got = null) { F.offer(null); F.stop(); snd.play('clipboard', { v: 0.7, take: 0 }); C.open = { el: over(el), got }; F.root.append(C.open.el); },
    shut(F) { const { el, got } = C.open; el.remove(); C.open = null; C.mark(F); snd.play('clipboard', { v: 0.5, take: 1 }); if (!F.cur.busy?.()) F.go(); got?.(F); },
    note(F) { C.read(F, C.paper.note(), () => { if (res.note) return; res.note = true; C.goal.set(GOAL); C.say(F, 'room', 'That’s my room at the dorm. Who the hell puts 214 beds in a hospital?'); }); },
  };
  const segs = Object.fromEntries(Object.entries({ now, link, iron, post, cots, grow, big, out: outside }).map(([id, f]) => [id, (E) => { keepSrc(E.G); materials(E.G); const S = f(E, C); if (id === 'now') { const mine = S.more; S.more = (ms) => mine(ms) && (S.links.out?.seg.more(ms) ?? true); } return S; }])); // the second one's already behind the first one's door, so the two of them get finished together
  // Of everything that she could do here, what's nearest to where she's looking gets the button, and the one after that gets the other one.
  const pick = (E) => { const { cam } = E; const l = (E.cur.acts || []).filter((q) => q.when()).map((q) => ({ q, d: dist(cam, q.x, q.z), a: Math.abs(bearing(cam, q.x, q.z)) })).filter((o) => o.d < o.q.d && (o.a < o.q.a || o.d < 0.3)).sort((a, b) => a.d + a.a + a.q.k - b.d - b.a - b.q.k); const [a, b] = [l[0], l.find((o) => o.q.label !== l[0].q.label)]; if (a) E.offer(a.q.label, () => a.q.fn(E), b?.q.label, b && (() => b.q.fn(E))); else E.offer(null); };
  return maze(io, spec, {
    label: 'A hospital ward at night. There are beds on both sides of it, and all of them have got numbers.', start: 'now', segs, all: ['iron', 'post', 'cots', 'grow', 'big', 'out'], speed: 1.5, from: { x: me.s * (ROOMS.now.half - 0.52), z: me.z, y: 0.84, yaw: -me.s * Math.PI / 2, pitch: -0.02 },
    begin(E) {
      if (!level()) Object.assign(E.mood, { lamp: 0.42, amb: 0.6 }); // nothing's got a shadow on Low, and with the same lamps it'd be as bright as day
      drone.set(null, 2); snd.ready('ward', 'clipboard', 'bedspring', 'trolley', 'tile', 'bare', 'rain', 'wardbox', 'wardslip'); C.goal = goal(E); C.pa = pa(E); E.d.roll = snd.loop('trolley', { v: 0.0001 }); E.d.ward = snd.loop('ward', { v: 0.4 });
      E.V.onEnd(() => { for (const k of ['roll', 'ward', 'box', 'rain', 'umb']) E.d[k]?.stop(0.8); });
    },
    step(E, dt) { C.goal.step(dt); C.pa.step(dt); if (E.over) return; if (E.W.busy || C.pa.busy) C.mark(E); if (C.at !== E.cur.id) { C.at = E.cur.id; C.far = 1; E.d.ward.set({ v: E.cur.id === 'out' ? 0.0001 : 0.4 }); } if (E.cam.z < C.far - 3) { C.far = E.cam.z; C.goal.got(); } // she's getting somewhere, so she doesn't have to be told
      // The only thing that's said over the loudspeakers. The first two rooms are hers.
      if (!C.called && (C.at === 'iron' || C.at === 'post') && C.free(E, 41)) { C.called = true; C.pa.say('godolphin', PAGE); C.mark(E); }
      if (C.open) E.offer('PUT IT BACK', () => C.shut(E)); else if (!E.cur.busy?.()) pick(E); },
  });
}

// ───────────────────────── in words ─────────────────────────
export function wardText(io, spec = {}) {
  const plot = plan(spec); const res = result(); const paper = papers(spec, plot, res); const find = (key) => recall.find('ward', key);
  const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const box = h('div'); root.append(box); drone.cut(); snd.ready('clipboard', 'bedspring', 'wardrail'); box.append(win('THE WARD', [say, acts])); const loop = snd.loop('ward', { v: 0.4 });
  const ask = (t, w, ...bs) => new Promise((go) => { clear(say); clear(acts); say.append(...[].concat(t).filter(Boolean).map((q) => (typeof q === 'string' ? h('p', q) : q.matches('p') ? q : h('div', { style: 'padding:10px 8px' }, q))), ...[].concat(w || []).map(flatWhisper)); acts.append(...bs.filter(Boolean).map((b) => btn(b, () => go(b), { cls: 'pixel' }))); });
  // A place with a few things to do in it. todo: [label, () => [what it says, what she thinks]]. `on` takes her further, and she doesn't have to do any of the others.
  const place = async (t, w, todo, on) => { const did = new Set(); for (;;) { const l = todo.filter((q) => !did.has(q)); const c = await ask(t, w, ...l.map((q) => q[0]), on); const q = l.find((o) => o[0] === c); if (!q) return; did.add(q); [t, w] = q[1](); } };
  const chart = (f) => { snd.play('clipboard', { v: 0.7, take: 0 }); return f(); };
  return (async () => {
    await ask(['You’re in a hospital bed, and it’s night. There’s a table over your legs with a glass of water on it, and somebody’s put a card next to the glass.'], null, 'READ THE NOTE');
    await ask([chart(paper.note)], 'That’s my room at the dorm. Who the hell puts 214 beds in a hospital?', 'PUT IT BACK');
    await ask([flatGoal(GOAL), 'There’s a number over every bed, and the sign over the door at the end of the room says BEDS 21–214.'], null, 'GET UP'); snd.play('bedspring', { v: 0.6 });
    await place('It’s a long room with beds down both sides, and all of them are empty. There’s a pair of slippers on the floor next to yours.', null, [['PUT THEM ON', () => { res.slip = true; return ['They’re your size.', 'They fit. I’ve got huge feet, so how do they know that?']; }]], 'KEEP WALKING');
    await ask('The lamps go on ahead of you, and they go off again behind you. You go through the door and down a long corridor, and there’s nothing in it.', null, 'KEEP WALKING');
    await ask(['The beds in the next ward are made of iron, and there’s a stove in the middle. One of the beds has been slept in.', flatPa('godolphin', PAGE)], null, 'KEEP WALKING');
    await place('There’s a desk with a lamp on it in the next corridor, and it’s ten past three. A trolley comes toward you by itself out of the dark, and it stops next to you. There’s a cup of tea on it.', null, [['DRINK IT', () => { res.tea = true; find('tea'); snd.play('wardcup', { v: 0.5 }); return ['It’s hot, and it’s exactly as strong as you like it.', 'It’s got salt in it. That’s how Emee makes it.']; }]], 'KEEP WALKING');
    await place('In the next ward all of the beds are small. There’s a music box somewhere, playing a lullaby, and somebody’s stuck a drawing on the wall over one of the beds.', null, [['LOOK AT THE DRAWING', () => { find('drawing'); return ['It’s been drawn with a crayon. It’s a bed with the blanket turned back.', 'Somebody’s drawn my bed. It’s even got the number on it.']; }]], 'KEEP WALKING');
    await ask('Then there’s another corridor. You walk for a long time before you notice that the ceiling’s getting higher, and so are the windows. When you get to the door you have to reach up to push it open.', null, 'KEEP WALKING');
    await place('Behind it are the iron beds again, and all of them are almost twice as big. There’s a little ladder in front of every one.', 'Who the hell are these for?', [['READ THE CHART', () => [chart(() => paper.now(plot.big)), 'That was just now.']]], 'KEEP WALKING');
    loop.stop(1); const rain = snd.loop('rain', { v: 0.4 });
    await place('The last door goes outside. There are beds on the lawn, six to a row, and they’ve got umbrellas and rubber sheets because it’s raining. After that they go on up the hills, and there’s a lamp on every one of them.', 'Oh, come on. How many are there?', [['TAKE THE UMBRELLA', () => { res.umbrella = true; return ['You put it up.', null]; }], ['READ THE CHART', () => [chart(() => paper.next(plot.next)), 'That hasn’t happened yet.']]], 'KEEP WALKING'); rain.stop(2);
    await ask('It stops raining. The lamps go out, the ones next to you first and the ones on top of the hills last, and then there’s only one light left. It’s behind a curtain at the end of the boards, and the number on it is 214.', null, 'OPEN THE CURTAIN'); snd.play('wardrail', { v: 0.75 });
    let c = null; let read = false; let warm = false; let t = 'It’s the bed that you woke up in, with the same table and the same glass of water. There isn’t anybody in it.'; let w = null;
    while (c !== 'LIE DOWN' && c !== 'SIT DOWN') { c = await ask(t, w, read ? null : 'READ YOUR CHART', read && !res.took ? 'TAKE THE CHART' : null, warm ? 'LIE DOWN' : 'LIFT THE BLANKET', 'SIT DOWN'); if (c === 'READ YOUR CHART') { read = true; t = chart(paper.last); w = 'That’s how I do my sevens. I never wrote this.'; } if (c === 'TAKE THE CHART') { res.took = true; t = 'You fold it up, and you hold on to it.'; w = null; } if (c === 'LIFT THE BLANKET') { warm = true; snd.play('wardcloth', { v: 0.75, take: 0 }); t = 'The sheet’s warm, and there’s a dent in it that’s exactly as long as you are.'; w = null; } }
    if (c === 'SIT DOWN') { res.way = 'sit'; snd.play('wardseat', { v: 0.6, take: 0 }); await ask(['The seat’s warm. You sit there for a long time and look at the bed.', 'Then the curtain’s pulled shut, and somebody puts a blanket around your shoulders. The lamp goes off.'], null, 'CLOSE YOUR EYES'); } else {
      res.way = 'lie'; snd.play('bedspring', { v: 0.55 }); await ask('The curtain’s pulled shut, and the lamp goes off. You lie there in the dark for a long time.', null, 'KEEP LYING THERE');
      await ask(`Then the light outside goes on, and somebody’s coming along the boards. ${res.slip ? 'They’ve got slippers on.' : 'They’ve got bare feet.'} They stop on the other side of the curtain.`, 'Those are my steps.', 'CLOSE YOUR EYES'); snd.play('wardrail', { v: 0.8, take: 0 });
    }
    clear(io.stage); return res;
  })();
}
