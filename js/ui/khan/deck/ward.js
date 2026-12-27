// The long ward (Agnes Khan's horror; docs/khan/HORROR18.md §4). She wakes up in the wrong bed, and there's a note on it with the number of her own one: 214.
//
//   wardWidget(io, spec)   spec: { seed, past: [{ night, text: [] }], tonight, next: [{ night, text: [] }], bot, fallback } → { way: 'lie' | 'sit' | null, took, slip, tea, bell, umbrella }
//   wardText(io, spec)     the same in words
//   past and next are what a nurse has written about each night of this run (content/…/deck/ward.js). It's all true.
//
// The beds only count up, and every door's got a sign over it with the numbers that are behind it, so she can't really get lost. The wards are in ward_rooms.js, and what's behind the last door
// is in ward_out.js. This is what they've all got in common: what's written on the charts, what she's done so far, and which bed something's going on at (plan).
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
import { st, dicer, shuffled, h2 } from './tank_kit.js';
import { ROOMS, spotOf, materials, keepSrc } from './ward_kit.js';
import { now, iron, post, cots, big } from './ward_rooms.js';
import { outside } from './ward_out.js';

snd.add({
  wardbox: { file: 'ward18', v: 0.8, takes: [[0.1, 14.55]], loop: [0.1, 14.65] }, wardumb: { file: 'ward18', v: 0.8, takes: [[14.85, 10.2]], loop: [14.95, 24.95] }, wardbeep: { file: 'ward18', v: 0.8, takes: [[25.25, 0.42]] },
  wardrail: { file: 'ward18', v: 0.8, takes: [[25.79, 0.62], [26.53, 0.62], [27.27, 0.75]] }, wardcloth: { file: 'ward18', v: 0.8, takes: [[28.14, 1.75], [30.01, 0.95], [31.08, 1.7]] }, wardbell: { file: 'ward18', v: 0.8, takes: [[32.9, 4.2]] },
  wardslip: { file: 'ward18', v: 0.8, step: true, takes: [37.22, 37.74, 38.26, 38.78, 39.3, 39.82, 40.34, 40.86, 41.38].map((t) => [t, 0.4]) }, wardseat: { file: 'ward18', v: 0.8, takes: [[41.9, 1.35], [43.37, 1.3]] }, wardcup: { file: 'ward18', v: 0.8, takes: [[44.79, 0.5]] },
});

const GOAL = 'Find your own bed. It’s number 214.'; const PAGE = 'Would bed 214 please go back to bed? There’s no hurry.';
// ── where everything is ──
const plan = (spec) => {
  const seed = (spec.seed || 1) % 100003; const r = dicer(seed + 71); const pick = (a, b) => a + Math.floor(r() * (b - a + 1)); const start = pick(3, 8); const sitter = pick(13, 16);
  return { seed, start, sitter, shut: shuffled([9, 10, 11, 12, 17, 18, 19, 20].filter((n) => Math.abs(n - start) > 2), r).slice(0, 4), iron: [pick(25, 30), pick(37, 42)], cot: pick(61, 74), big: pick(90, 92), sleeper: pick(94, 96), next: 99 + 6 * pick(7, 10) + 2 + pick(0, 1), lines: shuffled(OTHERS, r) };
};
const OTHERS = ['Slept.', 'Slept well.', 'Asked for a second pillow.', 'Wouldn’t eat the pear.', 'Ate half of her rice.', 'Asked what day it was.', 'Homesick.', 'Wants to know when she can run again.', 'Talked in her sleep. I couldn’t make out any of it.', 'Went home. Left her slippers here.', 'Cried a little, and then she was fine.', 'Can’t sleep on her back.', 'Moved to a bed by the window.', 'Lost a tooth.', 'Had a visitor. I didn’t see who it was.', 'Wouldn’t give the thermometer back.', 'Read all night.', 'Walked in her sleep. Came back by herself.', 'Wanted to know who’s in 214.', 'Couldn’t sleep, so I sat with her.', 'Asked me to leave the light on. I did.', 'Says that the bed’s too short for her.'];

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
  const past = spec.past || []; const next = spec.next || []; const entry = (p) => [`Night ${p.night}`, p.text.join(' ')];
  return {
    note: () => card(`You’re in bed ${plot.start}. That isn’t your bed.`, 'Yours is 214. Keep going the way that the numbers go up, and look at the sign over every door.', 'We’ve put some slippers out for you. Take as long as you want.'),
    other: (n) => sheetOf([['Name  ', bars(4 + n % 4)], `Bed ${n}`], [plot.lines[n % plot.lines.length], ...(h2(n, 5, plot.seed) > 0.62 ? [plot.lines[(n * 7 + 3) % plot.lines.length]] : [])].filter((t, i, l) => l.indexOf(t) === i).map((t) => [null, t]), 0.4 * st(20, 98, n)),
    mine: (n, i) => { const p = i ? past[past.length - 1] : past[Math.floor((past.length - 1) / 2)]; return sheetOf(own(n), [p && (i || past.length > 1) ? entry(p) : i ? ['Tonight', 'Went to bed at nine. I took her socks off for her.'] : ['This week', 'Hasn’t slept for more than two hours. Her hands shake when she holds a cup.']], i ? 0.3 : 0.12); },
    six: (n) => sheetOf([['Name  ', bars(6)], `Age 6     Bed ${n}`], [['5:00', 'Got up and prayed. She’s only just started doing that. I let her finish.'], ['9:00', 'Won’t put her boots on.']], 0.45),
    now: (n) => sheetOf(own(n), [['Tonight', 'Woke up in the wrong bed.'], [null, res.slip ? 'Found her slippers.' : 'Doesn’t want her slippers. Her feet must be freezing.'], [null, res.tea ? 'Had her tea.' : 'Didn’t want any tea.'], [null, 'Rang the bell. We came as fast as we could.']], 0.65),
    next: (n) => sheetOf(own(n), [next[0] ? entry(next[0]) : ['Tomorrow', 'She’ll sleep until noon. Don’t wake her.']], 0.86),
    list: () => sheetOf(['Ward list'], [...[209, 210, 211, 212, 213].map((n) => [`Bed ${n}`, bars(5 + (n * 7) % 5)]), ['Bed 214', 'Asleep. Please don’t wake her.']]),
    mineNote: () => card('This is bed 214. It’s yours.', 'Thank you for being so patient.'),
    last: () => sheetOf(['Name  Agnes Khan', 'Room 214     Bed 214', 'Reason for admission'], [[null, 'Said no.'], ['11:00', 'Asleep. 36.7.'], ['1:00', 'Asleep. 36.7.'], ['3:10', 'She’s got a visitor. She’s reading this.'], ...next.slice(0, 5).map(entry)], 1, true),
  };
};
const result = () => ({ way: null, took: false, slip: false, tea: false, bell: false, umbrella: false });

// ───────────────────────── the wards ─────────────────────────
export function wardWidget(io, spec) {
  const res = result(); const plot = plan(spec); const me = spotOf(ROOMS.now, plot.start); const said = new Set();
  const C = {
    res, plot, paper: papers(spec, plot, res), GOAL, last: !!spec.past?.length, open: null, walkOff: 0, find: (key) => recall.find('ward', key), say: (F, id, when, ...l) => { if (!when || said.has(id)) return; said.add(id); F.W.say(...l); },
    read(F, el, got = null) { F.offer(null); F.stop(); snd.play('clipboard', { v: 0.7, take: 0 }); C.open = { el: over(el), got }; F.root.append(C.open.el); },
    shut(F) { const { el, got } = C.open; el.remove(); C.open = null; snd.play('clipboard', { v: 0.5, take: 1 }); if (!F.cur.busy?.()) F.go(); got?.(F); },
    note(F) { C.read(F, C.paper.note(), () => { if (res.note) return; res.note = true; C.goal.set(GOAL); C.say(F, 'room', true, '214 is my room at the dorm.', 'Who the hell puts 214 beds in a hospital?'); }); },
    slip(F) { res.slip = true; snd.play('wardcloth', { v: 0.35, take: 1 }); C.say(F, 'fit', true, 'They fit. I’ve got huge feet, so how do they know that?'); },
  };
  const segs = Object.fromEntries(Object.entries({ now, iron, post, cots, big, out: outside }).map(([id, f]) => [id, (E) => { keepSrc(E.G); materials(E.G); const S = f(E, C); if (id === 'now') { const mine = S.more; S.more = (ms) => mine(ms) && (S.links.out?.seg.more(ms) ?? true); } return S; }])); // the second one's already behind the first one's door, so the two of them get finished together
  // Of everything that she could do here, what's nearest to where she's looking gets the button, and the one after that gets the other one.
  const pick = (E) => { const { cam } = E; const l = (E.cur.acts || []).filter((q) => q.when()).map((q) => ({ q, d: dist(cam, q.x, q.z), a: Math.abs(bearing(cam, q.x, q.z)) })).filter((o) => o.d < o.q.d && (o.a < o.q.a || o.d < 0.3)).sort((a, b) => a.d + a.a + a.q.k - b.d - b.a - b.q.k); const [a, b] = [l[0], l.find((o) => o.q.label !== l[0].q.label)]; if (a) E.offer(a.q.label, () => a.q.fn(E), b?.q.label, b && (() => b.q.fn(E))); else E.offer(null); };
  return maze(io, spec, {
    label: 'A hospital ward at night. There are beds on both sides of it, and all of them have got numbers.', start: 'now', segs, all: ['post', 'cots', 'big', 'out'], speed: 1.75, from: { x: me.s * (ROOMS.now.half - 0.52), z: me.z, y: 0.84, yaw: -me.s * Math.PI / 2, pitch: -0.02 },
    begin(E) {
      if (!level()) Object.assign(E.mood, { lamp: 0.42, amb: 0.6 }); // nothing's got a shadow on Low, and with the same lamps it'd be as bright as day
      drone.set(null, 2); snd.ready('ward', 'clipboard', 'bedspring', 'trolley', 'tile', 'bare', 'pour', 'rain', 'wallswitch', 'wardbox', 'wardslip'); C.goal = goal(E); C.pa = pa(E); const l = snd.loop('ward', { v: 0.4 }); E.d.roll = snd.loop('trolley', { v: 0.0001 }); E.d.sleep = snd.loop('breath', { v: 0.0001, rate: 0.62 }); E.d.sleep.set({ rate: 0.62 }); E.d.ward = l;
      E.V.onEnd(() => { for (const k of ['roll', 'sleep', 'ward', 'box', 'rain', 'umb', 'breath']) E.d[k]?.stop(0.8); });
    },
    step(E, dt) { C.goal.step(dt); C.pa.step(dt); if (E.over) return; if (C.at !== E.cur.id) { C.at = E.cur.id; C.goal.got(); E.d.ward.set({ v: E.cur.id === 'out' ? 0.0001 : 0.4 }); } if (C.open) E.offer('PUT IT BACK', () => C.shut(E)); else if (!E.cur.busy?.()) pick(E); },
  });
}

// ───────────────────────── in words ─────────────────────────
export function wardText(io, spec = {}) {
  const plot = plan(spec); const res = result(); const paper = papers(spec, plot, res); const find = (key) => recall.find('ward', key);
  const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const box = h('div'); root.append(box); drone.cut(); snd.ready('clipboard', 'bedspring', 'wardrail'); box.append(win('THE WARD', [say, acts])); const loop = snd.loop('ward', { v: 0.4 });
  const ask = (t, w, ...bs) => new Promise((go) => { clear(say); clear(acts); say.append(...[].concat(t).filter(Boolean).map((q) => (typeof q === 'string' ? h('p', q) : q.matches('p') ? q : h('div', { style: 'padding:10px 8px' }, q))), ...[].concat(w || []).map(flatWhisper)); acts.append(...bs.filter(Boolean).map((b) => btn(b, () => go(b), { cls: 'pixel' }))); });
  // A place with a few things to do in it. todo: [label, () => [what it says, what she thinks], when]. `on` takes her further, and she doesn't have to do any of the others.
  const place = async (t, w, todo, on) => { const did = new Set(); for (;;) { const l = todo.filter((q) => !did.has(q) && (!q[2] || q[2]())); const c = await ask(t, w, ...l.map((q) => q[0]), on); const q = l.find((o) => o[0] === c); if (!q) return; did.add(q); [t, w] = q[1](); } };
  const chart = (f) => { snd.play('clipboard', { v: 0.7, take: 0 }); return f(); }; const other = (n) => ['READ A CHART', () => [chart(() => paper.other(n)), null]];
  return (async () => {
    await ask(['You’re in a hospital bed, and it’s night. There’s a table over your legs with a glass of water on it, and somebody’s put a card next to the glass.'], null, 'READ THE NOTE');
    await ask([chart(paper.note)], ['214 is my room at the dorm.', 'Who the hell puts 214 beds in a hospital?'], 'PUT IT BACK'); res.note = true;
    await ask([flatGoal(GOAL), 'There’s a number over every bed, and at the end of the room there’s a sign over the door that says BEDS 21–214.'], null, 'GET UP'); snd.play('bedspring', { v: 0.6 });
    await place('It’s a long room with beds down both sides, and there’s a pair of slippers on the floor next to yours.', null, [['PUT THEM ON', () => { res.slip = true; return ['They’re your size.', 'They fit. I’ve got huge feet, so how do they know that?']; }], other(plot.start + 1)], 'KEEP WALKING');
    await place(['The lamps go on ahead of you, and they go off again behind you.', flatPa('godolphin', PAGE), 'There’s a light on behind one of the curtains, and somebody’s sitting there. Somebody’s pouring water.'], 'They’re turning the lights on for me. That’s so creepy.', [['OPEN THE CURTAIN', () => { snd.play('wardrail', { v: 0.7 }); res.saw = true; return ['There’s a coat over the back of a chair. The glass is full, and there isn’t anybody there.', 'That’s my coat.']; }], ['FEEL THE SEAT', () => ['The seat’s still warm.', 'Somebody was just sitting here.'], () => res.saw]], 'KEEP WALKING');
    await place('The sign over the door says BEDS 21–214. Behind it the beds are made of iron, and there’s a stove in the middle of the room. The lamp next to one of the beds is on, and the blanket’s been thrown back.', null, [['READ THE CHART', () => [chart(() => paper.mine(plot.iron[0], 0)), 'I did do that.']], ...(res.slip ? [] : [['PUT THEM ON', () => { res.slip = true; return ['There’s a pair of slippers in front of this one, too. They’re your size.', 'They fit. I’ve got huge feet, so how do they know that?']; }]])], 'KEEP WALKING');
    await place('A trolley comes up the ward by itself, and it stops next to you. There’s a cup of tea on it.', 'There’s a label on the cup. It’s for 214.', [['DRINK IT', () => { res.tea = true; find('tea'); snd.play('wardcup', { v: 0.5 }); return ['It’s hot, and it’s exactly as strong as you like it. The trolley rolls on.', ['It’s got salt in it. That’s how Emee makes it.', 'How do they know how Emee makes it?']]; }]], 'KEEP WALKING');
    await place('When you look back, the bed with the lamp has been made. There’s another one further on, and there’s a chair next to it.', 'I didn’t make that.', [['READ THE CHART', () => [chart(() => paper.mine(plot.iron[1], 1)), spec.past?.length ? 'That was last night. Who’s writing this stuff down?' : 'Who’s writing this stuff down?']]], 'KEEP WALKING');
    await place(['There’s a desk behind the next door. The lamp on it’s on, and the tea’s still warm. The door on the other side says BEDS 49–214, and it’s locked.', flatGoal('Get somebody to open the door.')], 'It’s locked. Hello? Is anybody there?', [['READ THE LIST', () => [chart(paper.list), 'It says that I’m asleep.']], ['LOOK AT THE LIGHTS', () => { find('call'); return ['There’s a light for every bed, and the one for 214 is on.', 'How can my bed be calling for somebody? I’m not in it!']; }]], 'RING THE BELL'); res.bell = true; snd.play('wardbell', { v: 0.6 });
    await ask(['The bell’s a lot louder than you thought it would be. The light for bed 214 goes off.', 'It takes a while. Then somebody’s coming to the door in soft shoes, and it’s unlocked from the other side.'], 'There isn’t anybody there.', 'KEEP WALKING');
    await place('Behind it all of the beds are small. There’s something hanging over them that turns around when you walk past, and one of them’s playing a lullaby. It’s got a chair next to it, and there’s a drawing on the wall.', 'I’m not sleeping in one of those.', [['LOOK AT THE DRAWING', () => { find('drawing'); return ['It’s been drawn with a crayon. There’s somebody with really big ears in it, asleep in a bed.', 'The bed’s got my number on it.']; }], ['FEEL THE SEAT', () => ['This one’s warm, too.', null]], ['READ THE CHART', () => [chart(() => paper.six(plot.cot)), 'I was six.']]], 'KEEP WALKING');
    await place('The next ward looks like the one with the iron beds, and everything in it’s almost twice as big. There’s a little ladder in front of every bed. Somebody’s asleep in one of them, and they breathe a lot more slowly than you do.', ['Who the hell are these for?', 'I’m going to walk really, really slowly.'], [['READ THE CHART', () => [chart(() => paper.now(plot.big)), 'That was just now.']], ['LOOK BACK', () => ['All of the visitors’ chairs have been turned around. They’re facing you now.', 'Those chairs were facing the beds.']]], 'KEEP WALKING');
    loop.stop(1); const rain = snd.loop('rain', { v: 0.4 });
    await place('The last door goes outside. There are beds on the lawn, six to a row, and they’ve got umbrellas and rubber sheets because it’s raining. After that they go on up the hills, and there’s a lamp on every one of them.', ['Why is this outside?', 'Oh, come on. How many are there?'], [['TAKE THE UMBRELLA', () => { res.umbrella = true; return ['There’s a label on the handle.', 'It’s got my number on it, too.']; }], ['READ THE CHART', () => [chart(() => paper.next(plot.next)), ['That hasn’t happened yet.', 'And it looks a lot like my handwriting.']]]], 'KEEP WALKING'); rain.stop(2);
    await ask('It stops raining. The lamps go out, the ones next to you first and the ones on top of the hills last, and there’s only one light left. It’s behind a curtain at the end of the boards, and the sign on it says BED 214.', 'There’s somebody in there.', 'OPEN THE CURTAIN'); snd.play('wardrail', { v: 0.75 }); const br = snd.loop('breath', { v: 0.4 });
    let c = null; let read = false; let t = ['It’s the bed that you woke up in, with the same table and the same glass of water. Somebody’s lying in it with the blanket over their head, and it’s going up and down.', chart(paper.mineNote)]; let w = 'Somebody’s in my bed.';
    while (c !== 'LIFT THE BLANKET' && c !== 'SIT DOWN') { c = await ask(t, w, read ? null : 'READ YOUR CHART', read && !res.took ? 'TAKE THE CHART' : null, 'LIFT THE BLANKET', 'SIT DOWN'); if (c === 'READ YOUR CHART') { read = true; t = chart(paper.last); w = ['That’s my handwriting. That’s how I do my sevens.', 'I never wrote that.']; } if (c === 'TAKE THE CHART') { res.took = true; t = 'You fold it up, and you hold on to it.'; w = null; } }
    if (c === 'SIT DOWN') { res.way = 'sit'; snd.play('wardseat', { v: 0.6, take: 0 }); await ask(['The seat’s warm. You sit there and listen to somebody breathing.', 'Somebody pulls the curtain shut behind you, and then somebody puts a blanket around your shoulders. The lamp goes off.'], 'That’s how I sleep. That’s my hand under the pillow.', 'CLOSE YOUR EYES'); } else {
      br.stop(0.2); snd.play('wardcloth', { v: 0.75, take: 0 }); await ask('There’s nobody in it. The sheet’s warm, and there’s a dent in it that’s exactly as long as you are.', 'I heard them. I heard them breathing!', 'LIE DOWN'); res.way = 'lie'; snd.play('bedspring', { v: 0.55 });
      await ask(['Somebody pulls the curtain shut and tucks you in. The lamp goes off.', `Then the light outside goes on, and somebody’s coming along the boards. ${res.slip ? 'They’ve got slippers on.' : 'They’ve got bare feet.'} They stop on the other side of the curtain.`], 'Those are my steps.', 'CLOSE YOUR EYES'); snd.play('wardrail', { v: 0.8, take: 0 });
    }
    br.stop(0.8); clear(io.stage); return res;
  })();
}
