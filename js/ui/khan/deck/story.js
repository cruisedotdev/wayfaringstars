// Ghost stories (Agnes Khan's horror; docs/khan/HORROR18.md). Darley's.
//
// Khan goes to tell four girls to shut up, and they've got a bed for her. They each tell a story, and a good while after it something out of it is in the room, and it stays. When a
// girl's told hers her candle goes out, and there's never been anybody in that bed. In the end it's Khan's turn, there's nobody left to tell it to, and what she says happens.
// When she's finished they won't let her be: the door behind her opens, and she has to tell them who it is.
//
// Why it works: the first half of it's the nicest night that she's had in months. They kept a bed for her. So when they start to go she's the only one who knows that they were ever
// there. (Nothing in here says that out loud.) And there's a lot of time in between, with nothing but a clock, where she can look at an empty bed.
//
// One thing at a time (HORROR18.md §8). T.q is how long it's been since anything happened, and everything that isn't hers to start looks at that first (GAP). While somebody's telling a
// story nothing else happens at all. Whoever doesn't want to wait can ask for the next one, and then what the last one left is just there, without a sound.
//
// What's in the room is in story_room.js, and how a line gets up over a bed is in story_talk.js. What anybody says is in content/…/horror/deck/story.js.
// spec: { plan: [{ id, girl, t }] (four of them, in order), says, mine, nick, away }       → { end: 'blow' | 'turn' | 'sleep', picks }
import { h, win, clear, btn, modalOpen } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { hall } from '../halls.js';
import { goal, flatGoal } from '../goal.js';
import { recall } from '../recall.js';
import { out } from '../glance.js';
import { flatWhisper } from '../whisper.js';
import { clamp, ease, wrap, bearing, dist, panOf, KEYS } from '../view.js';
import { mulberry } from './chairs.js';
import { talk } from './story_talk.js';
import { common, MID, N } from './story_room.js';

snd.add({
  storygiggle: { file: 'story18', v: 0.7, takes: [[0.1, 0.871], [1.111, 0.627], [1.878, 0.406], [2.424, 0.348], [2.912, 0.627], [3.679, 0.755]] }, storycough: { file: 'story18', v: 0.7, takes: [[6.152, 0.836], [7.128, 0.592], [7.859, 0.92]] }, storysniff: { file: 'story18', v: 0.7, takes: [[8.919, 0.95], [10.009, 0.9], [11.049, 0.9]] },
  storysheet: { file: 'story18', v: 0.8, takes: [[12.089, 1.7], [13.929, 1.3], [15.369, 1.6], [17.109, 1.7], [18.949, 1.8], [20.889, 1.0], [22.029, 1.156]] }, storycover: { file: 'story18', v: 0.8, takes: [[23.325, 6.5], [29.965, 1.6]] }, storytorch: { file: 'story18', v: 0.7, takes: [[31.705, 0.45]] }, storylid: { file: 'story18', v: 0.8, takes: [[32.295, 1.3]] }, storyhanger: { file: 'story18', v: 0.7, takes: [[33.735, 1.25], [35.125, 1.6], [36.865, 1.4]] },
  storytune: { file: 'story18', v: 0.7, takes: [[38.405, 4.84], [43.385, 6.44]] }, // 0: up to the note that's wrong. 1: all of it
});
const NOTES = [32, 31, 32, 31, 32, 29, 31, 30, 28]; const BEAT = 0.36; // which of the white keys go down in that tune, and how fast
// How many seconds nothing happens for, after each of the four stories: until what it's left is there, and then until the next one. Two of them are long, and one of those is right before hers (it starts again after AGAIN).
const GAP = [[20, 20], [42, 20], [12, 12], [20, 10]]; const AGAIN = 18; // and how long it is until one of them tells Khan again that it's her turn
// What's said in story i, without whoever isn't there any more. Only the first and the third one ask Khan something.
const heard = (t, here, i) => t.filter((q) => (Array.isArray(q) ? q.every(([who]) => here.includes(who)) : !q.q || i % 2 === 0));
const calls = (nick) => (t) => t.replaceAll('{n}', nick);
const next = (X, plan, i, here) => { const who = here.find((w) => w !== plan[i].girl) || here[0]; return [who, X.next[i - 1][who]]; }; // who asks for story i

export function storyWidget(io, spec) {
  const r = mulberry((spec.seed ?? 1) >>> 0); const X = spec.says; const plan = spec.plan; const nick = calls(spec.nick); const T = { phase: 'way', i: -1, t: 0, q: 0, cap: 0, gone: 0, picks: [], res: null, used: new Set(), felt: new Set(), there: [], noticed: 0, sit: null }; let S = null; let K = null; let A = null; let goals = null; const loops = {};
  const here = () => plan.slice(T.gone).map((q) => q.girl); const bed = (g) => S.who(g); const go = (p) => { T.phase = p; T.t = 0; }; const seated = () => T.sit?.on && !T.sit.move; const between = () => T.phase === 'gap' || T.phase === 'last'; const loud = (x, z) => ({ pan: panOf(bearing(A.cam, x, z)) });
  const busy = () => K.busy || T.cap > 0 || T.tune > 0 || !!(T.walk || T.keys || T.flat || T.miss || S?.dips);
  // When somebody starts to talk there's a small sound from her bed: she's moving, or it's something that she does all the time.
  const TIC = { flash: ['storygiggle', 0.2], swear: ['bedspring', 0.2], polite: ['storysniff', 0.14], cough: ['storycough', 0.28] };
  const sound = (who) => { const B = S?.who(who); if (!B) return; S.stir(B); if (T.spoke === who) return; T.spoke = who; const [n, v] = Math.random() < 0.35 ? TIC[who] : ['storysheet', 0.2]; snd.play(n, { v, pan: S.pan(B) }); };
  const at = { then: null }; const where = (who) => { if (who === 'khan') return null; if (who === 'then') { const [x, y, z] = at.then; return { x, y, z }; } const B = S?.who(who); return B ? { x: B.hx, y: 1, z: B.hz } : null; };
  // A caption, or something that Khan says to herself. It's never both.
  const see = (t, ms = 4600) => { T.cap = ms / 1000; A.S.say(t, { ms, cls: 'dim' }); io.record?.({ s: 'whisper', t }); }; const whisper = (t) => { T.cap = 1.5 + t.length * 0.05; A.W.say(t); };
  const lines = (l) => l.map(([who, t, k]) => [who, nick(t), k]); const asks = (q, took, o = {}) => ({ ask: q, took, ...o });
  // What they notice. It's four times a night at the most, only in between two stories, and never right after something else.
  const notice = (kind, g = null) => { const l = here(); const who = g || l[Math.floor(r() * l.length)]; const key = `${kind} ${g || ''}`; if (T.phase !== 'gap' || T.q < 10 || T.noticed > 3 || !l.includes(who) || T.used.has(key)) return; T.used.add(key); T.noticed += 1; K.run([[who, X[kind][who]]]); };

  // ───────────────────────── four stories ─────────────────────────
  const intro = () => { go('come'); loops.murmur?.stop(0.12); S.torch(false); snd.play('storysheet', { v: 0.5 }); K.run([{ wait: 1.4 }, ...lines(X.come)], () => go('yell')); };
  const yell = () => {
    go('stay'); goals.got(); A.offer(null);
    K.run([['khan', X.yell[1]], X.back, { do: () => { T.shut = true; S.torch(true); } }, X.stay, asks(X.ask, (i) => K.cut(i < 0 ? lines(X.ask.no) : [['khan', X.ask.a[i][1]], ...lines(X.ask.a[i][2])])), ...lines(X.rules)], () => { goals.set('Listen until it’s your turn.'); go('sit'); });
  };
  const tale = () => {
    if (T.i >= 3) return; if (T.place) { T.mute = plan[T.i].id; T.place = false; } T.i += 1; go('tale'); T.spoke = null; A.offer(null); goals.got(); const q = plan[T.i]; const B = bed(q.girl); for (const o of S.beds) if (!o.gone) o.to = o === B ? 1.25 : 0.8; const l = T.i ? [...lines([next(X, plan, T.i, here())]), { wait: 1 }] : [];
    for (const x of heard(q.t, here(), T.i)) { if (typeof x === 'string') l.push([q.girl, nick(x)]); else if (Array.isArray(x)) l.push(...lines(x)); else l.push([q.girl, nick(x.q)], asks(x, (i) => K.cut(i < 0 ? [[q.girl, nick(x.no)]] : [['khan', x.a[i][1]], [q.girl, nick(x.a[i][2])]]))); }
    K.run(l, () => { go('out'); OUT[T.i](B, q.girl); });
  };
  // Four candles, and each one goes out in its own way. gone(): and there's never been anybody in there.
  const gone = (B, v = 0.4) => { if (v) snd.play('blowout', { v, pan: S.pan(B) }); S.strip(B); T.gone = T.i + 1; };
  const after = () => { for (const o of S.beds) if (!o.gone) o.to = 1; T.place = true; go(T.i < 3 ? 'gap' : 'last'); };
  const OUT = [
    (B) => { S.dip(() => gone(B), 2.6); K.run([{ wait: 2.7 }], after); },
    (B) => { T.miss = { B, t: 0 }; }, // it's when she looks away, or everything goes dark for a moment and it's then (see step)
    (B, g) => { K.run([[g, nick(X.night[g])], { do: () => { snd.play('storycover', { v: 0.3, take: 0, pan: S.pan(B) }); T.flat = { B, t: 0 }; } }, { wait: 4.8 }], after); },
    (B, g) => { if (g === 'flash') S.torch(false); K.run([[g, nick(X.turn[g])], [g, X.called[g]], asks(X.name2, (i) => K.cut(i === 0 ? [['khan', X.name2.a[0][1]], { wait: 0.7 }, { do: () => { K.aside(g, X.name2.a[0][2]); gone(B); } }, { wait: 2.5 }] : [...(i < 0 ? [] : [['khan', X.name2.a[1][1]]]), [g, nick(i < 0 ? X.name2.no : X.name2.a[1][2])], { wait: 1.2 }, { do: () => gone(B) }, { wait: 1 }]))], after); },
  ];

  // ───────────────────────── what they leave behind ─────────────────────────
  // It's got one sound, from where it is, and then it's there. If she's looking right at that place the candles go down for a second, and it's then, and there's no caption, since she can see it.
  const CUE = { coat: ['storyhanger', 0.45], piano: ['storylid', 0.5], slippers: ['storysheet', 0.3], blankets: ['storycover', 0.35, 1], corners: null, window: ['curtain', 0.3, 0], doll: ['woodcreak', 0.35], ring: ['woodcreak', 0.4] }; const SEEN = ['piano', 'corners', 'ring']; // those can happen while she's looking
  const leave = () => { const id = plan[T.i].id; T.place = false; const f = () => { arrive(id); const w = S.where[id] || { x: A.cam.x - Math.sin(A.cam.yaw) * 0.8, z: A.cam.z + Math.cos(A.cam.yaw) * 0.8 }; if (CUE[id]) { const [n, v, take] = CUE[id]; snd.play(n, { v, take, ...loud(w.x, w.z) }); } if (S.hidden(id)) see(X.hears[id]); else T.cap = 2; if (id === 'piano') T.tune = 2.2; if (id === 'corners') T.walk = { i: 0, t: 0.6 }; }; if (SEEN.includes(id) || S.hidden(id)) f(); else S.dip(f, 1.6); };
  const arrive = (id) => { T.there.push(id); if (id === 'ring') T.steps = { x: A.cam.x, z: A.cam.z, go: 0, still: 0, n: 0 }; else if (id !== 'corners') S.show[id](0); if (id === 'doll') T.hair = { k: 0, seen: 0, away: 0, t: 0 }; };
  const check = (id) => {
    if (id === 'slippers') { T.count = T.gone; whisper(`${X.count[T.gone - 1]} ${X.tiny[T.gone - 1]}`); return; } if (id === 'doll') { T.used.add(`hair ${T.hair.k}`); see(X.hair[T.hair.k]); return; } T.used.add(id);
    if (id === 'piano') { S.lid(false); snd.play('storylid', { v: 0.5 }); T.closed2 = 0; whisper(X.look.piano[2]); return; } if (id === 'coat' || id === 'blankets') snd.play('storysheet', { v: 0.3 }); see(X.look[id][1]); if (id === 'coat') recall.find('story', 'glove');
    if (id === 'blankets') { const w = S.where.blankets; at.then = [w.x, 0.75, w.z]; K.run([{ wait: 5 }, ...X.brothers.map((t) => ['then', t])]); }
  };

  // ───────────────────────── her own ─────────────────────────
  const then = (p, v = 0.3) => ({ do: () => { const q = p === 'ear' ? [A.cam.x + 0.02, 1.2, A.cam.z + 0.35] : p; at.then = q; snd.play('storysheet', { v, ...loud(q[0], q[2]) }); K.cut([['then', X.then]]); } });
  const mine = () => { if (T.place) { T.mute = plan[3].id; T.place = false; } go('mine'); goals.set('Finish your story.'); const [a, b] = [S.beds[3], S.beds[1]]; T.from = [[a.hx, 1, a.hz], [b.hx, 1, b.hz], [0.25, 1.35, S.sat[1] + 0.75]]; K.run([...spec.mine.start.map((t) => ['khan', nick(t)]), { wait: 3 }, then(T.from[0]), ['khan', spec.mine.who], { wait: 2 }], () => choose(0)); };
  const choose = (k) => {
    go('pick'); const l = spec.mine.picks[k]; if (k === 2) goals.got(); T.nag = 0;
    K.run([asks({ head: spec.mine.ask, wide: true, a: l.map((o) => [o.b]) }, (i) => {
      const o = l[i]; T.picks.push(o.id); go('after'); if (k < 2) K.cut([['khan', o.t], { wait: 0.8 }, { do: () => { K.quiet(); if (T.mute === o.id) T.mute = null; DO[o.id](o); } }, { wait: o.id === 'piano' ? 9 : 7 }, then(T.from[k + 1], 0.34), { wait: 1.2 }, { do: () => choose(k + 1) }]); else { T.res = o.id; K.cut([['khan', o.t], { wait: 2.5 }, { do: last }]); }
    }, { for: Infinity })]);
  };
  // She hasn't got anything left to tell, and they don't let her stop. The door opens while they're asking. She can turn around, and there's nobody there. She has to answer.
  const last = () => {
    go('door'); T.nag = 0; const Q = spec.mine.door; const D = S.ports.in.door;
    K.cut([then('ear', 0.34), ['khan', Q.done], { wait: 0.6 }, ...lines(Q.no), { wait: 1.2 }, { do: () => { K.quiet(); A.ask(D, 1.6); } }, { wait: 2.8 }, { do: () => { Object.assign(D, { secs: 3.5, stay: true }); A.unlatch(D, 1, 0.6, true); S.dip(null, 2.6); S.her.to = 0.4; /* there's a draft */ see(Q.opens, 3600); } }, { wait: 5.5 }, ...lines([Q.ask]), asks({ head: Q.head, wide: true, a: Q.a.map((o) => [o.b]) }, (i) => {
      const o = Q.a[i]; K.cut([['khan', o.t], { wait: 1 }, ...lines((T.looked && o.saw) || o.re), { wait: 3 }, { do: () => { K.quiet(); D.stay = false; A.shut(D, { secs: 1.6, v: 0.5 }); S.her.to = 1; see(Q.shuts, 2600); } }, { wait: 4 }, { do: () => { go('end'); END[T.res](); } }]);
    }, { for: Infinity })]);
  };
  const DO = {
    coat() { snd.play('storyhanger', { v: 0.4, ...loud(-1.18, -0.1) }); S.show.coat('hers'); T.cap = 4; }, slippers(o) { for (let i = 0; i < 6; i++) snd.play('bare', { v: 0.2, at: i * 0.32, pan: -0.5 + i * 0.22, rate: 1.25 }); S.show.slippers('hers'); see(o.see, 5200); }, blankets(o) { snd.play('storycover', { v: 0.4, take: 1 }); S.show.blankets('hers'); see(o.see, 5200); },
    piano(o) { S.lid(true); play(1, 0.5); snd.play('scrape', { v: 0.18, take: 0, at: 6, rate: 1.2, ...loud(S.where.piano.x, S.where.piano.z) }); see(o.see, 6800); }, corners(o) { T.walk = null; for (let i = 0; i < 7; i++) snd.play('bare', { v: 0.24 + i * 0.03, at: i * 0.5, pan: 0.7 - i * 0.1 }); S.show.corners('hers'); see(o.see, 5600); },
    window(o) { S.show.window('hers'); see(o.see, 6000); }, doll() { S.show.doll('hers'); snd.play('storycover', { v: 0.3, take: 0 }); T.cap = 4; }, ring(o) { at.then = [0.1, 1.3, S.sat[1] + 0.4]; K.aside('then', o.say); },
  };
  const END = {
    blow() { snd.play('blowout', { v: 0.6 }); S.her.to = 0; A.mood.amb = 0.25; A.C.look = !A.calm; K.run([{ wait: 5 }, then('ear', 0.4), { wait: 0.6 }], done); },
    // They're lit before she's turned around, so she can tell that there's a light behind her.
    turn() { if (Math.abs(A.cam.yaw) > 1) S.dip(S.four, 1.6); else S.four(); A.C.look = false; T.spin = { t: 0, y: A.cam.yaw, p: A.cam.pitch }; K.run([{ wait: 6 }, then([0, 0.75, -0.75]), { wait: 1 }], done); },
    sleep() { A.C.look = false; T.lie = { t: 0, y: A.cam.yaw, p: A.cam.pitch }; snd.play('storycover', { v: 0.35, take: 0 }); S.empty = 0; for (const B of S.beds) B.to = 1; const g = plan[3].girl; const off = (l) => ({ do: () => { snd.play('blowout', { v: 0.25 }); for (const B of l) B.to = 0; } }); K.run([{ wait: 4.4 }, [g, nick(X.bye[g])], { wait: 0.6 }, off(S.beds.slice(1)), { wait: 1.6 }, off([S.her]), { wait: 1.2 }], done); },
  };
  const done = () => { if (T.over) return; T.over = true; A.end({ end: T.res, picks: T.picks }, 1600); };
  // The tune. Whoever's playing it, you can see which key it is.
  const play = (take, v) => { const p = S.where.piano; snd.play('storytune', { take, v, ...loud(p.x, p.z) }); T.keys = { t: 0 }; };

  // ───────────────────────── the places ─────────────────────────
  const segs = {
    way: (E) => ({ ...hall(E.G, { len: 7.5, end: 'door', mouth: 'door', doors: 1, lit: [1], seed: 3 + (spec.seed || 0) % 9, shoes: 'in' }), next: { out: 'room' } }),
    room: (E) => {
      S = common(E, r, spec); S.solid(); E.d.room = S; const D = () => S.ports.in.door; const her = S.her;
      const sit = () => { E.offer(null); E.stop(); S.solid(true); const { cam } = E; T.sit = { on: true, move: 'in', t: 0, x0: cam.x, z0: cam.z, y0: cam.y, yaw: cam.yaw, pitch: cam.pitch }; snd.play('bedspring', { v: 0.3, at: 0.5 }); };
      const stand = () => { if (!seated() || !['tale', 'sit', 'gap', 'last'].includes(T.phase) || K.asking) return; const { cam } = E; E.offer(null); T.sit = { on: false, move: 'out', t: 0, x0: cam.x, z0: cam.z, y0: cam.y, side: Math.sin(cam.yaw) < 0 ? -1 : 1 }; S.take(true); snd.play('bedspring', { v: 0.3 }); notice('up'); };
      const press = (e) => { if (!modalOpen() && 'fblr'.includes(KEYS[e.code] || '-') && !e.repeat && seated() && T.sit.t > 0.9) stand(); }; document.addEventListener('keydown', press); E.V.onEnd(() => document.removeEventListener('keydown', press));
      const facing = (x, y, z, reach, wide = 0.5) => { const { cam } = E; const d = dist(cam, x, z); return d < reach && Math.abs(bearing(cam, x, z)) < wide && Math.abs(Math.atan2(y - cam.y, Math.max(0.2, d)) - cam.pitch) < 0.75 ? d : 0; };
      // What there is to do from where she's standing, and the closest one of them's what she gets. On her bed it's getting up, and once it's been quiet for a bit it's the next story.
      const offers = () => {
        const { cam } = E; if (K.asking || T.sit?.move) { E.offer(null); return; } if (T.phase === 'yell') { E.offer(X.yell[0], yell); return; } if (!['sit', 'tale', 'gap', 'last', 'alone'].includes(T.phase)) { E.offer(null); return; }
        if (seated()) { if (T.phase === 'last' || T.phase === 'alone') E.offer('TELL YOUR STORY', mine, T.phase === 'last' ? 'GET UP' : null, stand); else if ((T.phase === 'sit' && T.q > 2) || (T.phase === 'gap' && T.q > 8)) E.offer('LISTEN', tale); else E.offer('GET UP', stand); return; }
        const l = []; const idle = between() && !busy(); const add = (d, label, fn) => { if (d) l.push([d, label, fn]); };
        if (idle) {
          for (const id of T.there) { const w = S.where[id]; const label = X.look[id][0]; if (id === 'ring' || T.used.has(id) || (id === 'doll' && T.used.has(`hair ${T.hair.k}`)) || (id === 'slippers' && T.count === T.gone)) continue; if (id === 'corners') { if (cam.pitch < -0.35 && cam.x > 2.4) add(1, label, () => check(id)); continue; } if (id === 'window') { if (cam.z < N + 1.9 && Math.abs(wrap(cam.yaw)) < 0.8) add(1.2, label, () => check(id)); continue; } add(facing(w.x, w.y, w.z, id === 'blankets' ? 1.7 : 1.35, 0.6), label, () => check(id)); }
          for (const B of S.beds) { if (!B.girl || !B.gone) continue; const d = facing(B.x, 0.5, B.z, 1.75, 0.7); if (!d) continue; const g = here(); if (g.length && !T.used.has(`where ${B.girl}`)) add(d + 0.1, 'ASK WHERE SHE IS', () => { T.used.add(`where ${B.girl}`); const who = g[Math.floor(r() * g.length)]; const t = X.who[who][T.asked === who ? 1 : 0]; T.asked = who; K.run([['khan', X.where[B.girl]], [who, t]]); }); else if (!T.felt.has(B.girl)) add(d + 0.1, 'FEEL THE BED', () => { T.felt.add(B.girl); snd.play('storysheet', { v: 0.3 }); whisper(X.cold[T.felt.size - 1]); recall.find('story', 'bed'); }); }
          if (!T.used.has('balloon')) add(facing(S.balloon.x, 1.5, S.balloon.z, 1.15, 0.7), X.string[0], () => { S.balloon.pull = 1; T.used.add('balloon'); whisper(X.string[1]); recall.find('story', 'balloon'); });
          if (S.fruit.some((q) => q.on !== false)) add(cam.pitch < -0.3 && facing(0, 0.05, MID, 1.3, 0.6), X.eat[0], () => { S.fruit.filter((q) => q.on !== false).at(-1).on = false; snd.play('storysheet', { v: 0.12, take: 5 }); if (!T.used.has('eat')) { T.used.add('eat'); see(X.eat[1], 3200); } });
        }
        l.sort((a, b) => a[0] - b[0]); if (l.length) { E.offer(l[0][1], l[0][2]); return; } if (!T.sit?.on && dist(cam, her.x, her.z) < 1.75) { E.offer('SIT DOWN', sit); return; } E.offer(null);
      };
      S.enter = (_, from) => { if (from && T.phase === 'way') intro(); };
      S.step = (_, dt) => {
        const { cam } = E; if (E.over) return; T.t += dt; T.q = busy() ? 0 : T.q + dt;
        // Getting on and off of her bed.
        const g = T.sit; if (g?.move) { g.t += dt * (E.calm ? 3 : 1); if (g.move === 'in') { const u = ease(g.t / 1.4); cam.x = g.x0 + (S.sat[0] - g.x0) * u; cam.z = g.z0 + (S.sat[1] - g.z0) * u; cam.y = g.y0 + (1.22 - g.y0) * ease((g.t - 0.5) / 0.9); cam.yaw = wrap(g.yaw + wrap(0 - g.yaw) * ease(g.t / 1.4)); cam.pitch = g.pitch + (-0.1 - g.pitch) * u; if (g.t > 1 && S.held) S.take(false); if (g.t >= 1.45) { g.move = null; g.t = 0; } } else { const u = ease(g.t / 1); cam.x = g.x0 + (g.side * 0.95 - g.x0) * u; cam.z = g.z0 + (S.sat[1] - 0.1 - g.z0) * u; cam.y = g.y0 + (1.5 - g.y0) * u; if (g.t >= 1) { g.move = null; S.solid(); E.go(); } } }
        else if (g?.on) { g.t += dt; if (!T.lie && !T.spin) { cam.x = S.sat[0]; cam.z = S.sat[1]; cam.y = 1.22; } }
        if (T.shut && !T.closed && cam.z < -0.95) { T.closed = true; D().locked = true; E.shut(D(), { secs: 1, v: 0.4 }); }
        // She's in the door, and she isn't saying anything.
        if (T.phase === 'yell' && !K.busy) { if (T.q > 20 && !T.used.has('slow')) { T.used.add('slow'); K.run([X.slow]); } else if (T.q > 25) yell(); }
        // When the next thing's allowed to happen. If she's up it waits a bit longer, and if she keeps on doing things it only waits half as long.
        const less = T.t > 110 ? 0.5 : 1; if (T.phase === 'sit' && T.q > (seated() ? 20 : 35)) tale(); else if (between()) { const [a, b] = GAP[T.i]; if (T.place) { if (T.q > a * less) leave(); } else if (T.phase === 'last' ? T.q > b : T.q > (seated() ? b : b + 15) * less) { if (T.phase === 'gap') tale(); else { go('alone'); T.cap = 4.8; E.S.say(X.darley, { ms: 4800, cls: 'whisper.by-darley' }); io.record?.({ s: 'whisper', t: X.darley }); } } } else if (T.phase === 'alone' && seated() && T.q > 5) mine();
        // It's Khan's turn, and it says so for as long as she hasn't started.
        if (T.phase === 'last' || T.phase === 'alone') { goals.set(T.sit?.on ? 'Tell your story.' : 'Sit down on your bed and tell your story.'); const w = plan[3].girl; if (T.phase === 'last' && T.t > AGAIN && !busy() && !T.used.has('again')) { T.used.add('again'); K.run([[w, nick(X.again[w])]]); } }
        if (T.mute && T.phase !== 'end' && S.hidden(T.mute)) { arrive(T.mute); if (T.mute === 'corners') S.show.corners(0); T.mute = null; }
        if (T.phase === 'gap' && !seated() && !g?.move) { for (const B of S.beds) if (B.girl && !B.gone && dist(cam, B.hx, B.hz) < 1.2 && Math.abs(bearing(cam, B.hx, B.hz)) < 0.8) notice('bed', B.girl); if (cam.z < N + 1.6 && Math.abs(wrap(cam.yaw)) < 0.9 && !T.there.includes('window')) notice('curtain'); if (T.shut && dist(cam, 0, 0) < 1.2 && Math.abs(bearing(cam, 0, 0)) < 0.7) notice('door'); }
        // The second one's gone as soon as Khan isn't looking at her.
        if (T.miss) { const { B } = T.miss; T.miss.t += dt; if (T.miss.t > 0.6 && out(E, [[B.x - 1.1, B.x + 1.1, 0, 1.3, B.z - 1.1, B.z + 1.1]], 0.05)) { T.miss = null; gone(B); after(); } else if (T.miss.t > 7) { T.miss = null; S.dip(() => { gone(B); after(); }, 1.8); } }
        if (T.flat) { const { B } = T.flat; T.flat.t += dt; B.flat = E.calm ? (T.flat.t > 2.4 ? 0.05 : 1) : 1 - 0.96 * ease(T.flat.t / 4); if (T.flat.t > 4.4) { T.flat = null; gone(B, 0.35); } }
        // When she stops walking there's one more step. It's three times at the most.
        if (T.steps && !g?.move) { const P = T.steps; const d = dist(cam, P.x, P.z); P.x = cam.x; P.z = cam.z; if (d > 0.3 * dt) { P.go += dt; P.still = 0; } else { P.still += dt; if (P.go > 1.2 && P.still > 0.55 && P.n < 3 && T.q > 8 && between()) { P.n += 1; snd.play('bare', { v: 0.4, ...loud(cam.x - Math.sin(cam.yaw) * 0.8, cam.z + Math.cos(cam.yaw) * 0.8) }); if (P.n === 1) see(X.look.ring[1], 3800); else T.cap = 1; } if (P.still > 0.55) P.go = 0; } }
        if (T.phase === 'pick' && (T.nag += dt) > 25 && T.nag < 1e3) { T.nag = 1e3; const p = T.from[T.picks.length]; at.then = p; snd.play('storysheet', { v: 0.2, ...loud(p[0], p[2]) }); K.aside('then', X.then); }
        if (T.phase === 'door') { if (D().k > 0.4 && Math.abs(cam.yaw) > 2.2) T.looked = true; if (K.asking && (T.nag += dt) > 25 && spec.mine.door.nag[T.nags || 0]) { T.nag = 0; const [w, t] = spec.mine.door.nag[T.nags || 0]; T.nags = (T.nags || 0) + 1; K.aside(w, t); } }
        if (T.spin) { const s = T.spin; s.t += dt; const u = E.calm ? (s.t > 1.6 ? 1 : 0) : ease((s.t - 1.4) / 2.6); cam.yaw = wrap(s.y + wrap(Math.PI - s.y) * u); cam.pitch = s.p + (-0.42 - s.p) * u; cam.z = S.sat[1] - 0.12 * u; }
        if (T.lie) { const s = T.lie; s.t += dt * (E.calm ? 4 : 1); const u = ease(s.t / 2.4); cam.y = 1.22 - 0.4 * u; cam.z = S.sat[1] + 0.16 * u; cam.yaw = wrap(s.y + wrap(0 - s.y) * u); cam.pitch = s.p + (0.02 - s.p) * u; S.pull(clamp((s.t - 1.4) / 2.2, 0, 1)); }
        offers();
      };
      S.live = (_, dt) => {
        S.tick(dt); S.hall.i = S.hall.full * D().k; const { cam } = E; if (E.over || !A) return; const w = S.where;
        // Whoever's at the piano plays it once, up to the note that's wrong. If Khan shuts the lid, then it's open again once she hasn't been looking.
        if (T.tune > 0 && (T.tune -= dt) <= 0) play(0, clamp(0.55 - 0.03 * dist(cam, w.piano.x, w.piano.z), 0.25, 0.5)); if (T.closed2 != null) { T.closed2 += dt; if (T.closed2 > 25 && between() && S.hidden('piano')) { T.closed2 = null; S.lid(true); } }
        if (T.keys) { T.keys.t += dt; const i = Math.floor(T.keys.t / BEAT); const n = i < NOTES.length + 3 ? NOTES[Math.min(i, 8)] : null; if (n !== T.keys.n) { T.keys.n = n; S.key(n); } if (n == null) T.keys = null; }
        // Somebody walks along the wall from the door to the corner, and then along the next one, and stops.
        if (T.walk) { const o = T.walk; o.t -= dt; if (o.t < 0) { const [x, z] = S.feet.at(o.i); S.feet.on(o.i); snd.play('bare', { v: clamp(0.62 - 0.05 * dist(cam, x, z), 0.14, 0.55), ...loud(x, z) }); o.i += 1; o.t = 0.5; if (z < N + 0.95 && x > 3) T.walk = null; } }
        // The hair's a bit longer whenever she hasn't been looking at it for a while, up to the floor. It doesn't make a sound.
        if (T.hair) { const o = T.hair; o.t += dt; const hid = S.hidden('doll') && (o.k < 2 || out(E, [w.floor.box])); if (!hid) { o.seen += dt; o.away = 0; } else { o.away += dt; if (o.seen > 0.5 && o.away > 2.5 && o.t > 20 && o.k < 3 && between()) { o.k += 1; o.seen = o.t = 0; S.hair(o.k); } } }
      };
      return S;
    },
  };
  return maze(io, spec, {
    label: 'A common room at night. There are five beds in a ring, with a candle in front of each, and somebody under every blanket but one.', start: spec.start || 'way', speed: 1.6, segs, from: { x: 0, z: -0.9 },
    begin(E) {
      A = E; drone.set(null, 2); goals = goal(E); goals.set('Tell them to be quiet.'); K = talk(E, { where, name: (w) => X.name[w] || X.name.none, sound, hint: X.hint }); snd.ready('blowout', 'bare', 'bedspring', 'woodcreak', 'curtain'); if (spec.start === 'room') setTimeout(() => { if (T.phase === 'way' && S) intro(); }, 50);
      loops.night = snd.loop('night', { v: 0.22 }); loops.tick = snd.loop('tick', { v: 0 }); loops.murmur = snd.loop('murmur2', { v: 0.5 }); E.V.onEnd(() => { for (const q of Object.values(loops)) q?.stop(0.4); });
    },
    step(E, dt) {
      goals.step(dt); K.step(dt); T.cap = Math.max(0, T.cap - dt); if (T.phase !== 'way') loops.tick.set?.({ v: 0.14 }); else if (E.cur.ports.out?.door?.open) loops.murmur.stop(0.15); // they stop when the door does something
      else { loops.murmur.set?.({ v: clamp(0.2 + 0.09 * -E.cam.z, 0.2, 0.75) }); if (!T.used.has('hall') && (T.t += dt) > 1.5) { T.used.add('hall'); see(X.hall, 3800); snd.play('storygiggle', { v: 0.45, far: 900 }); } }
      if (window.WFS?.test) window.WFS.story = { T, S, K, spec };
    },
  });
}

// ───────────────────────── in words ─────────────────────────
export function storyText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const top = h('div'); const X = spec.says; const { plan } = spec; const nick = calls(spec.nick); root.append(win(spec.away ? 'THE CARD ROOM' : 'THE COMMON ROOM', [top, say, acts])); let want = null;
    const put = (lines, ...b) => { clear(say); clear(acts); top.replaceChildren(...[flatGoal(want)].filter(Boolean)); say.append(...lines.filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...b.filter(Boolean).map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const line = ([who, t]) => h('p', h('span.story-who', X.name[who] || X.name.none), ` “${nick(t)}”`); const all = (l) => l.map(line); const here = () => plan.slice(gone).map((q) => q.girl); let [i, gone, eaten, felt, hair, asked] = [0, 0, 0, 0, 0, null]; const done = new Set(); const picks = [];
    const start = () => { want = 'Tell them to be quiet.'; snd.play('storygiggle', { v: 0.4 }); put([X.hall], ['OPEN THE DOOR', () => { snd.play('open', { v: 0.5 }); put(['There are five beds in a ring, with a candle on a stool in front of each one. Four girls are hiding under their blankets, and one of them’s got a flashlight on.', ...all(X.come)], [X.yell[0], yell]); }]); };
    const yell = () => put(all([['khan', X.yell[1]], X.back, X.stay]), ...X.ask.a.map(([b, t, re]) => [b, () => rules([['khan', t], ...re])]), ['SAY NOTHING', () => rules(X.ask.no)]);
    const rules = (l) => { want = 'Listen until it’s your turn.'; put([...all([...l, ...X.rules]), 'There’s a tray of mandarins in the middle, and there are five pairs of slippers by the door. There’s a balloon up against the ceiling, with its string hanging down.'], ['SIT DOWN', tale]); };
    const tale = () => { const q = plan[i]; const l = heard(q.t, here(), i); const cut = l.findIndex((x) => x.q); const flat = (x) => (Array.isArray(x) ? all(x) : [line([q.girl, x])]); const rest = (re) => put([...all(re), ...l.slice(cut + 1).flatMap(flat)], ['GO ON', () => ended(q.girl)]); if (cut < 0) rest([]); else put([...l.slice(0, cut).flatMap(flat), line([q.girl, l[cut].q])], ...l[cut].a.map(([b, t, re]) => [b, () => rest([['khan', t], [q.girl, re]])]), ['SAY NOTHING', () => rest([[q.girl, l[cut].no]])]); };
    const ended = (g) => {
      const off = (l) => { snd.play('blowout', { v: 0.45 }); gone = i + 1; if (i === 3) { want = 'Tell your story.'; put([...all(l), X.ends[3], 'There’s one candle left, and it’s yours.'], ['TELL YOUR STORY', hers], ['WAIT', () => room([X.seen[plan[3].id], line([g, X.again[g]]), h('p.whisper.by-darley', X.darley)])]); return; } put([...all(l), X.ends[i]], ['WAIT', () => (GAP[i][0] > 40 ? put(['You can hear the clock, and that’s all.'], ['WAIT', room]) : room())]); };
      if (i < 3) off(i === 2 ? [[g, X.night[g]]] : []); else put(all([[g, X.turn[g]], [g, X.called[g]]]), ...X.name2.a.map(([b, t, re]) => [b, () => off([['khan', t], [g, re]])]), ['SAY NOTHING', () => off([[g, X.name2.no]])]);
    };
    // Between two of them she can have a look around.
    const room = (extra = null) => {
      const first = !Array.isArray(extra); const g = here(); const b = []; const add = (key, label, fn) => { if (!done.has(key)) b.push([label, () => { done.add(key); room([fn()].flat()); }]); };
      for (const { id } of plan.slice(0, i + 1)) { const [label, seen, said] = X.look[id]; if (id === 'slippers') add(`slippers ${gone}`, label, () => flatWhisper(`${X.count[gone - 1]} ${X.tiny[gone - 1]}`)); else if (id === 'doll') add(`doll ${hair}`, label, () => { const t = X.hair[hair]; hair = Math.min(3, hair + 1); return t; }); else add(id, label, () => { if (id === 'coat') recall.find('story', 'glove'); return id === 'blankets' ? [seen, ...X.brothers.map((t) => `“${t}”`)] : seen || flatWhisper(said); }); }
      const was = plan[gone - 1].girl; if (g.length) add(`where ${was}`, 'ASK WHERE SHE IS', () => { const t = X.who[g[0]][asked === g[0] ? 1 : 0]; asked = g[0]; return all([['khan', X.where[was]], [g[0], t]]); }); add(`cold ${gone}`, 'FEEL THE BED', () => { recall.find('story', 'bed'); return flatWhisper(X.cold[felt++]); });
      add('balloon', X.string[0], () => { recall.find('story', 'balloon'); return flatWhisper(X.string[1]); }); if (eaten < 5) b.push([X.eat[0], () => { eaten += 1; room([X.eat[1]]); }]);
      put(first ? [X.seen[plan[i].id]] : extra, ...b, i < 3 ? [first ? 'LISTEN' : 'SIT DOWN', () => { i += 1; put(all([next(X, plan, i, g)]), ['LISTEN', tale]); }] : ['TELL YOUR STORY', hers]);
    };
    const hers = () => { want = 'Finish your story.'; put([...spec.mine.start.map((t) => line(['khan', t])), `“${X.then}”`, 'It came from one of the empty beds.', line(['khan', spec.mine.who])], ...spec.mine.picks[0].map((o) => [o.b, () => took(o)])); };
    const took = (o) => { picks.push(o.id); snd.play({ blow: 'blowout', piano: 'storytune', coat: 'storyhanger' }[o.id] || 'storysheet', { v: 0.45, ...(o.id === 'piano' ? { take: 1 } : {}) }); const n = picks.length; if (n < 3) put([line(['khan', o.t]), o.see, `“${X.then}”`], ...spec.mine.picks[n].map((q) => [q.b, () => took(q)])); else put([line(['khan', o.t]), `“${X.then}”`], [Q.end, () => put(all([['khan', Q.done], ...Q.no]), ['WAIT', () => { snd.play('open', { v: 0.5 }); who(Q.see); }])]); };
    // The door's open, and she has to say who it is before they'll let her stop.
    const Q = spec.mine.door; const who = (t, saw = false) => put([t, line(Q.ask)], ...Q.a.map((a) => [a.b, () => put(all([['khan', a.t], ...((saw && a.saw) || a.re)]), ['WAIT', () => { snd.play('shut', { v: 0.5 }); shut(picks[2]); }])]), saw ? null : [Q.back[0], () => who(Q.back[1], true)]);
    const shut = (id) => { const g = plan[3].girl; put([Q.shuts, ...spec.mine.see[id], ...(id === 'sleep' ? all([[g, X.bye[g]]]) : [])], ['GO ON', () => { clear(io.stage); resolve({ end: id, picks }); }]); };
    start();
  });
}
