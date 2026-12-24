// The last night at the door (Agnes Khan; docs/khan/HORROR6.md). Nobody talks. She prints a question at her desk,
// carries it over to the door and pushes it under, and whoever's out there writes the answer down and pushes it
// back. They come one at a time, three of them, and each one has to be let in or sent away.
//
//   doorWidget(io, spec)   → { open: id } | { left } | { lights } | { shut }, and { sent: [ids] } with any of them
//   doorText(io, spec)     the same thing without 3D
//   visits(spec, on) → T   who's out there, and where every piece of paper is. Both of them are drawn from it
//     spec: { voices: [first, second, third], questions, asks, hand, stolen, secs, room, look, sees, flat }
//       hand: she's given her label maker away, so she writes in her notebook. stolen: it's them who have it now
//
// How to do it is only explained while the first one's out there. Nobody's told if they've got it wrong.
import { h, clear, win, btn, modalOpen, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still, shimmer } from './shimmer.js';
import { stage } from './nights.js';
import { knows } from './knows.js';
import { mat4 } from './gl.js';
import { sheet } from './places.js';
import { swallow, letGo, onPage } from './dark.js';
import { ROOMS, inRoom, way } from './rooms.js';
import { gentle, KEYS, wrap, clamp, ease, bearing, dist, panOf, supported3d, open3d } from './view.js';

const WHO = ['The first one', 'The second one', 'The third one'];
// Her desk, or the kitchen table.
const place = (spec) => (spec.room === 'kitchen' ? 'table' : 'desk');
// How long it takes for somebody to be there, and to be gone again, in seconds.
const FADE = 3.4;
const LAST = 'That’s everybody. We’re coming in now, lamb.';
const clean = (s) => String(s).replace(/[“”]/g, '');
// The real time, for whoever's got it from you. Somebody real has a watch that's a few minutes out.
function fill(text) {
  text = text.replace('{t}.', '{t}'); // it's got a period on the end already
  if (gentle()) return text.replace('{t}', '3:10 A.M.').replace('{about}', 'ten past three');
  const { h12, min, ampm } = knows.time(); const m = (Math.round((min + 9) / 5) * 5); const hr = m >= 60 ? (h12 % 12) + 1 : h12; const q = m % 60;
  return text.replace('{t}', `${h12}:${String(min).padStart(2, '0')} ${ampm}`).replace('{about}', q === 0 ? `${hr} o’clock` : `${hr}:${String(q).padStart(2, '0')}`);
}
// A label's about thirty letters long, so most of what's on them is a few of them, stuck down one under the other.
function strips(text) {
  const out = []; for (const s of clean(text).split(/(?<=[.?!…])\s+/)) { let line = ''; for (const w of s.split(' ')) { if (line && (line + ' ' + w).length > 27) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w; } if (line) out.push(line); }
  return h('div.kl-answer', { 'aria-label': clean(text) }, out.map((t, i) => h('span.kl-strip', { 'aria-hidden': 'true', style: { '--r': `${((t.length * 7 + i * 13) % 5 - 2) * 0.35}deg` } }, t)));
}
// What somebody's written, on a piece of paper, or on her own tape if they've got it.
const written = (note) => (note.tape ? strips(note.text) : h('div.kl-paper', { style: { '--r': `${(note.text.length % 5 - 2) * 0.5}deg` } }, clean(note.text)));
const mine = (text, hand) => h(hand ? 'span.kl-paper.mine' : 'span.kl-strip', text);
// Somebody walking in the corridor, toward the door or away from it. → when they've stopped, in seconds
function steps(coming, at = 0) { for (let i = 0; i < 6; i++) { const k = coming ? i / 5 : 1 - i / 5; snd.play('floor', { v: 0.25 + 0.6 * k, at: at + i * 0.42 + (i % 2) * 0.03, pan: coming ? 0.6 * (1 - k) : -0.6 * (1 - k), far: true, rate: i % 2 ? 0.94 : 1 }); } return at + 2.5; }

// ───────────────────────── who's out there ─────────────────────────
// on: { gone() → true once the scene's not on the page any more, change(), state(line), here(i), go(i), last(), slid(note), end(res, line) }
export function visits(spec, on) {
  const wait = []; const sent = []; let over = false; let asked = new Set(); let gone = 0;
  const later = (ms, fn) => wait.push(setTimeout(() => { if (on.gone?.()) T.stop(); if (!over) fn(); }, ms));
  const T = {
    n: -1, asks: spec.asks, held: null, here: false, busy: null, last: false, line: '',
    floor: [],                                  // what's lying inside the door: { who, text, q, tape }
    kept: [[], [], []],                         // what she's read, by who it's from
    get over() { return over; }, sent,
    asked: (id) => asked.has(id),
    // At the desk. It's in her hand when it's done. A question takes tape, and the other two never run out.
    print(kind, q) { if (over || (kind === 'ask' && T.asks <= 0)) return; if (kind === 'ask') T.asks -= 1; T.held = { kind, q, text: kind === 'ask' ? q.label : kind === 'in' ? 'COME IN' : 'GO AWAY' }; on.change(); },
    can: () => !!(T.held && T.here && !T.busy && !over),
    // Under the door.
    push() {
      if (!T.can()) return null; const x = T.held; const v = spec.voices[T.n]; T.held = null; snd.play('slide', { v: 0.8 });
      if (x.kind === 'in') { T.busy = 'in'; later(1500, () => finish({ open: v.id }, `You opened the door to ${WHO[T.n].toLowerCase()}.`)); } else if (x.kind === 'out') leave(); else {
        T.busy = 'answer'; asked.add(x.q.id); const text = fill(v[x.q.id] || '…');
        // Somebody real has to pick it up and read it, and find her pen. The others have it ready.
        if (v.real) { const s = 1.5 + Math.random() * 0.8; const l = clamp(text.length / 26, 1, 3); for (let t = 0; t < l; t += 1.5) snd.play('writing', { v: 0.7, far: 1500, at: s + t }); later((s + l) * 1000 + 600, () => slide(text, x.q)); } else later(1500, () => slide(text, x.q));
      }
      on.change(); return x;
    },
    // Whatever's been lying there the longest. She's read it as soon as it's in her hand.
    take() { const note = T.floor.shift(); if (!note) return null; snd.play('slide', { v: 0.5, rate: 1.25 }); if (note.who >= 0) T.kept[note.who].push(note); on.change(); return note; },
    // What to do next, as long as the first one's out there.
    get how() {
      if (over || T.n !== 0 || gone || !T.here) return null; const hand = !!spec.hand; const it = `Your ${hand ? 'notebook’s' : 'label maker’s'} on the ${place(spec)}.`;
      if (T.floor.length) return T.kept[0].length ? 'She’s answered you. Pick it up.' : 'She’s pushed a note under the door. Pick it up.';
      if (!T.kept[0].length) return null; if (T.busy) return T.busy === 'answer' ? 'Wait for her to answer.' : null;
      if (T.held) return hand ? 'Take the page to the door, and push it under.' : 'Take the label to the door, and push it under.';
      if (T.kept[0].length < 2 && T.asks > 0) return `${it} ${hand ? 'Write' : 'Print'} a question for her.`;
      return `Ask her something else, or ${hand ? 'write' : 'print'} COME IN or GO AWAY. If you don’t want to open it for anybody, ${spec.flat ? 'keep it shut' : 'go back to bed'}.`;
    },
    hand() { if (T.busy || over) return false; T.busy = 'hand'; on.change(); later(1300, () => finish({ lights: true }, 'You put your hand under the door.')); return true; },
    shut(line = 'You kept it shut.') { finish({ shut: true }, line); },
    begin() { next(); }, stop() { over = true; for (const t of wait) clearTimeout(t); },
  };
  const state = (t) => { T.line = t; on.state(t); };
  const slide = (text, q = null, who = T.n) => { T.busy = null; const note = { who, text, q, tape: who < 0 || !!(spec.stolen && !spec.voices[who].real) }; T.floor.push(note); snd.play('slide', { v: 1 }); on.slid(note); on.change(); };
  const next = () => {
    T.n += 1; gone = 0; asked = new Set(); if (T.n >= spec.voices.length) { nobody(); return; }
    const v = spec.voices[T.n]; const t = 0.3 + FADE; if (v.real) { state('You hear somebody come up the corridor. They stop outside your door.'); steps(true, 0.3); }
    // Nobody says so until she's really there. Then she knocks.
    later(300, () => on.here(T.n)); if (!v.real) later(t * 1000, () => state('There’s somebody outside your door.')); later(t * 1000 + 500, () => snd.knock(3, { v: 1 }));
    later(t * 1000 + 2700, () => { T.here = true; slide(fill(v.hello)); });
  };
  const leave = () => {
    const v = spec.voices[T.n]; T.busy = 'leave'; gone = 1;
    later(1000 + (v.real ? 1400 : 200), () => {
      sent.push(v.id); T.here = false; T.busy = null; on.go(T.n); if (v.real) { state('You hear her walk away.'); steps(false, 0.4); } on.change();
      later(FADE * 1000, () => { if (!v.real) state('There’s nobody outside your door now.'); }); later(FADE * 1000 + 2300, next);
    });
  };
  // Three of them have been sent away.
  const nobody = () => {
    T.last = true; state('Nobody else comes.'); on.change();
    later(6500, () => on.last()); const t = 6500 + FADE * 1000;
    later(t, () => state('There’s a pair of boots outside your door.'));
    later(t + 4000, () => state('They’re your boots.'));
    later(t + 7500, () => slide(LAST, null, -1));
    later(t + 14000, () => finish({ left: true }, 'You sent all three of them away.'));
  };
  const finish = (res, line) => { if (over) return; T.stop(); on.end({ sent, ...res }, line); };
  return T;
}

// ───────────────────────── her desk ─────────────────────────
// Everything that's been said so far, and what she can print. done(): there's something in her hand now.
function deskView(T, spec, { done, tools = null }) {
  const hand = !!spec.hand; let typing = false; const waits = [];
  const count = h('div.dim'); const floor = h('div.kl-floor'); const print = h('div.kl-print', { 'aria-live': 'polite' }); const qs = h('div.kl-q'); const cls = hand ? 'kl-b.hand' : 'kl-b';
  const offs = spec.questions.filter((q) => q.off).map((q) => q.off);
  const inB = btn('COME IN', () => make('in'), { cls }); const outB = btn('GO AWAY', () => make('out'), { cls });
  const make = (kind, q) => {
    if (typing || T.over) return; typing = true; const text = kind === 'ask' ? q.label : kind === 'in' ? 'COME IN' : 'GO AWAY'; clear(print); const el = mine('', hand); print.append(el); let t = 0; draw();
    const later = (ms, fn) => waits.push(setTimeout(() => { if (!T.over && print.isConnected) fn(); }, ms));
    if (hand) { snd.play('writing', { v: 0.8 }); t = 1500; [...text].forEach((c, i) => later(i / text.length * t, () => { el.textContent = text.slice(0, i + 1); })); later(t, () => snd.play('tearing', { v: 0.7 })); t += 650; } else { const each = Math.min(85, 1400 / text.length); [...text].forEach((c, i) => later(i * each, () => { el.textContent = text.slice(0, i + 1); if (i % 2 === 0) snd.play('press', { v: 0.75 }); })); t = each * text.length + 120; later(t, () => snd.play('print', { v: 0.8, rate: 1.7 })); t += 1250; }
    later(t, () => { typing = false; T.print(kind, q); clear(print); draw(); done(); });
  };
  const draw = () => {
    clear(floor); T.kept.forEach((l, i) => { if (i > T.n && !l.length) return; floor.append(h(`div.kl-one${i === T.n && T.here ? '.now' : ''}`, h('div.kl-name', WHO[i]), h('div.kl-col', { role: 'log', 'aria-label': WHO[i] }, l.length ? l.map((x) => h('div.kl-said', x.q ? h('div.kl-asked', x.q.label) : null, written(x))) : h('div.faint', 'She hasn’t written anything yet.')))); });
    if (!floor.childNodes.length) floor.append(h('div.kl-one', h('div.faint', 'Nobody’s written anything yet.')));
    for (const c of floor.querySelectorAll('.kl-col')) c.scrollTop = c.scrollHeight;
    const n = T.asks; count.textContent = n <= 0 ? (hand ? 'That was the last page.' : 'The tape’s run out.') : hand ? `There ${n === 1 ? 'is 1 page' : `are ${n} pages`} left in the notebook.` : `There’s enough tape for ${n} more.`;
    clear(qs).append(...spec.questions.map((q) => btn(q.label, () => make('ask', q), { cls, disabled: !!q.off || n <= 0 || typing || T.asked(q.id) || T.held?.q === q, title: q.off || null }))); for (const b of [inB, outB]) b.disabled = typing;
    if (T.held && !typing) { clear(print); print.append(h('span.dim', 'In your hand'), mine(T.held.text, hand)); }
  };
  const el = h('div.kl', { 'data-dwell': 'no' }, floor, print, count, qs, offs.length ? h('div.faint', offs.join(' ')) : null, h('div.kl-foot', h('div.kl-in', h('span.dim', 'Or one of these. There’s always enough for them.'), inB, outB), tools));
  return { el, draw, get typing() { return typing; }, stop() { for (const t of waits) clearTimeout(t); typing = false; } };
}

const HANDS = ['Come on.', 'It’s warm.', 'Little lamb.', 'That’s it.'];

// ───────────────────────── in her room ─────────────────────────
export function doorWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ shut: true, sent: [] }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('Your room at night. There’s light coming in under the door, and somebody’s standing in it.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const P = ROOMS[spec.room || 'dorm'](G, { ...spec.look, gap: true, clock: true, tv: false }); const calm = still(); const timed = !gentle(); const Z1 = P.door.z;
    const R = inRoom(io, root, V, P, { yaw: Math.PI + 0.3, pitch: 0.16, keys: [['F', 'use']] }); const { cam, S, C } = R; let left = spec.secs;
    const time = () => (timed ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : ''); const count = h('div.k3-time.pixel', { role: 'timer' }); const { under } = P;
    V.lost = () => { if (!R.over) { R.over = true; clearInterval(iv); T.stop(); desk.stop(); resolve(instead()); } };
    const later = (ms, fn) => setTimeout(() => { if (V.alive && !R.over) fn(); }, ms);

    // ── who's there, and it's where she stays. She comes slowly, and she goes slowly ──
    const AT = [[0.02, 0.075], [-0.1, 0.068], [0.09, 0.083], [0, 0.07]]; let there = -1; let hand = 0; const fade = { k: 0, to: 0 }; let opened = null;
    const step = (i) => { fade.to = i >= 0 ? 1 : 0; if (i >= 0) { there = i; under.who.at(...AT[i]); } };
    const end = (res, line) => {
      clearInterval(iv); desk.stop(); panel.classList.remove('up'); for (const x of [how, held, note]) x.remove(); handB.remove(); keepShut.remove(); io.record({ s: 'chosen', t: line }); const v = spec.voices.find((x) => x.id === res.open);
      if (res.left || v) open(!v?.real, () => resolve(res)); else R.end(() => resolve(res));
    };
    const T = visits(spec, {
      state: (t) => { if (!R.over) S.say(t, { ms: 6500 }); }, change: () => draw(), end,
      here: (i) => step(i), go: () => step(-1), last: () => step(3),
      slid(x) { const m = sheet(G, x.tape ? 'taped' : 'paper'); const i = T.floor.length - 1; papers.push({ m, x: 0.16 - (i % 3) * 0.17, z: Z1 - 0.44 - (i % 2) * 0.07, ry: 0.35 - (i * 0.9) % 1.1, t: performance.now(), dir: 1 }); R.scene.items.push(m); if (T.kept[0].length || T.n > 0) S.say(x.who < 0 ? 'There’s one more, and it’s on your own tape.' : 'Something’s come under the door.', { ms: 4200 }); },
    });
    // Every piece of paper on the floor, and the one that's going out.
    const papers = []; let out = null;
    const lay = (p, now) => { const k = calm ? 1 : clamp((now - p.t) / 520, 0, 1); const q = p.dir > 0 ? 1 - (1 - k) ** 3 : k * k; const a = Z1 + 0.12; const z = p.dir > 0 ? a + (p.z - a) * q : p.z + (a - p.z) * q; p.m.m = mat4.at(p.x, 0.028, z, p.ry * (p.dir > 0 ? q : 1 - q)); return k >= 1; };

    // ── what's on the screen ──
    const how = h('div.kl-how', { 'aria-live': 'polite' }); const held = h('div.kl-held'); const note = h('div.kl-read', { 'aria-live': 'polite' }); let noteT = 0;
    const panel = h('div.k3-talk'); const desk = deskView(T, spec, { done: () => stand(), tools: h('div.kh-ends', btn('STAND UP', () => { if (!desk.typing) stand(); }, { cls: 'pixel' })) }); panel.append(desk.el);
    const draw = () => {
      if (R.over) return; const t = R.up ? T.how : T.here ? 'There’s somebody at the door. Get up.' : null; if (how.dataset.t !== (t || '')) { how.dataset.t = t || ''; clear(how); if (t) how.append(t); }
      clear(held); if (T.held && !panel.classList.contains('up')) held.append(h('span.dim', 'In your hand'), mine(T.held.text, spec.hand)); if (panel.classList.contains('up')) desk.draw();
    };
    const read = (x) => { clearTimeout(noteT); clear(note); note.append(h('div', x.q ? h('div.kl-asked', x.q.label) : null, written(x))); io.record({ s: 'dim', t: `${x.who < 0 ? 'Under the door' : WHO[x.who]}: ${clean(x.text)}` }); noteT = setTimeout(() => clear(note), clamp(x.text.length * 85, 5200, 11000)); };

    // ── getting down on the floor, and leaning over the desk ──
    let fixed = false; let glide = null; let locked = false;
    const move = (to, ms, then) => { glide = { t0: performance.now(), ms: calm ? 1 : ms, from: { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }, to: { ...to, yaw: cam.yaw + wrap(to.yaw - cam.yaw) }, then }; };
    const hold = () => { fixed = true; locked = document.pointerLockElement === V.cv; C.walk = C.look = false; C.release(); R.walk.stop(); R.offer(null); };
    const free = () => { fixed = false; C.walk = C.look = true; if (locked) { try { V.cv.requestPointerLock?.()?.catch?.(() => {}); } catch { /* she can click */ } } locked = false; };
    const kneel = (fn, ms) => { if (fixed || R.over) return; const was = { x: cam.x, y: 1.5, z: Math.min(cam.z, Z1 - 0.72), yaw: cam.yaw, pitch: cam.pitch }; hold(); move({ x: clamp(cam.x, -0.2, 0.25), y: 0.7, z: Z1 - 1.12, yaw: Math.PI, pitch: -0.72 }, 380, () => { fn(); later(ms, () => move(was, 340, free)); }); };
    const push = () => kneel(() => { const x = T.push(); if (!x) return; const m = sheet(G, spec.hand ? 'page' : 'tape'); out = { m, x: 0.03, z: Z1 - 0.4, ry: 0.25, t: performance.now(), dir: -1 }; R.scene.items.push(m); }, 640);
    const pick = () => kneel(() => { const x = T.take(); const p = papers.shift(); if (p) p.m.on = false; if (x) read(x); }, 260);
    const sit = () => { if (fixed || R.over) return; hold(); const d = P.desk; snd.play('bare', { v: 0.3 }); move({ x: cam.x + (d.x - cam.x) * 0.35, y: 1.22, z: cam.z + (d.z - cam.z) * 0.35, yaw: Math.atan2(d.x - cam.x, -(d.z - cam.z)), pitch: -1.02 }, 320, () => { panel.classList.add('up'); R.side.classList.add('off'); S.clear(); clear(note); draw(); panel.scrollTop = 0; }); };
    const stand = () => { if (!panel.classList.contains('up')) return; panel.classList.remove('up'); R.side.classList.remove('off'); draw(); move({ x: cam.x, y: 1.5, z: cam.z, yaw: cam.yaw, pitch: -0.12 }, 260, free); };
    const away = (e) => { if (panel.classList.contains('up') && !desk.typing && !modalOpen() && (e.key === 'Escape' || (KEYS[e.code] && !e.target.closest?.('button') && KEYS[e.code] !== 'run'))) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } stand(); } }; document.addEventListener('keydown', away, true); V.onEnd(() => document.removeEventListener('keydown', away, true));

    const handB = shimmer(btn('PUT YOUR HAND UNDER THE DOOR', () => { if (fixed || !T.hand()) return; hand = performance.now(); hold(); move({ x: 0, y: 0.6, z: Z1 - 1.0, yaw: Math.PI, pitch: -0.6 }, 600, () => {}); }, { cls: 'pixel' }), HANDS);
    const keepShut = btn('KEEP IT SHUT', () => { if (!fixed) T.shut(); }, { cls: 'pixel', title: 'You won’t open it for anybody.' }); handB.hidden = true; for (const b of [handB, keepShut]) b.dataset.dwell = 'no'; R.side.append(handB, keepShut);
    root.append(how, held, note, panel, count);
    // The clock on her desk is running up to ten past three.
    const tell = () => { const m = 3 * 60 + 10 - (timed ? Math.ceil(left / 60) : 4); P.clock?.set(Math.floor(m / 60), m % 60); count.textContent = time(); };
    const iv = timed ? setInterval(() => { if (!root.isConnected) { clearInterval(iv); return; } if (document.hidden || modalOpen() || T.last) return; left -= 1; tell(); if (left % 20 === 0) drone.thump(left < 60 ? 0.6 : 0.35); if (left <= 0) T.shut('You didn’t open it.'); }, 1000) : 0;
    V.onEnd(() => { clearInterval(iv); clearTimeout(noteT); T.stop(); desk.stop(); }); snd.ready('knock', 'floor', 'bare');

    // She gets up off the floor and opens it, or it opens. Somebody's there, or there's only the black, and it comes in.
    // (If the 3D is lost in the middle of it, the rest still happens.)
    const open = async (dark, done) => {
      R.over = true; glide = null; C.walk = C.look = false; C.release(); S.clear(); R.keys.remove(); R.side.remove(); C.pad.remove(); count.remove();
      opened = { at: performance.now(), k: 0, dark, eaten: 0, from: { ...cam } }; await sleep(calm ? 500 : 1500); if (!root.isConnected) return; snd.play('creak', { v: 1 }); opened.t0 = performance.now();
      if (!dark) { await sleep(3000); if (!root.isConnected) return; root.classList.add('k3-black'); await sleep(500); V.close(); clear(io.stage); done(); return; }
      drone.duck(0, 2); snd.hush(0, 3.4); await sleep(3300); if (!root.isConnected) return;
      await swallow(onPage(cam, V.cv, P.leaves.at), { secs: gentle() ? 5 : 13, each: (k) => { opened.eaten = k; } });
      if (!root.isConnected) { letGo(); return; } V.close(); clear(io.stage); drone.cut(); await sleep(2600); snd.hush(1, 0.5); drone.duck(1, 0.5); done();
    };
    let knock = 14; let told = 0; const base = under.light.i;
    V.loop((dt, now) => {
      for (const p of papers) if (p.t) { if (lay(p, now)) p.t = 0; } if (out && lay(out, now)) { out.m.on = false; out = null; }
      // She's hardly had anything to drink for a week, and the room won't stay level (spec.weak).
      if (spec.weak && !calm) cam.roll = Math.sin(now / 1700) * 0.04 + Math.sin(now / 730) * 0.012;
      if (opened) {
        // On her feet, in front of it.
        const o = opened; const u = calm ? 1 : ease((now - o.at) / 1500); cam.x = o.from.x + (0 - o.from.x) * u; cam.y = o.from.y + (1.5 - o.from.y) * u; cam.z = o.from.z + (0.42 - o.from.z) * u; cam.yaw = wrap(o.from.yaw + wrap(Math.PI - o.from.yaw) * u); cam.pitch = o.from.pitch + (-0.12 - o.from.pitch) * u;
        if (o.dark && !o.t0) under.who.show(fade.k * (1 - u)); // nobody's there by the time it opens
        if (o.t0) { o.k = ease((now - o.t0) / 2900); P.leaves.open(o.k, !o.dark); under.who.show(0); under.strip.on = false; for (const p of papers) p.m.on = false; if (o.dark) under.light.i = base * Math.max(0, 1 - o.k * 3); else Object.assign(under.light, { y: 1.3, z: Z1 - 0.5, i: base + 5 * o.k, k: 0.4 }); if (o.dark) for (const l of P.lights) if (l !== under.light) { l.i0 ??= l.i; l.i = l.i0 * (1 - 0.35 * o.k - 0.6 * o.eaten); } }
        G.frame(R.scene, now); return;
      }
      if (glide) { const g = glide; const k = ease((now - g.t0) / g.ms); for (const a of ['x', 'y', 'z', 'yaw', 'pitch']) cam[a] = g.from[a] + (g.to[a] - g.from[a]) * k; if (now - g.t0 >= g.ms) { cam.yaw = wrap(cam.yaw); glide = null; g.then(); } } else if (!fixed) { const was = R.up; R.step(dt, now); if (was !== R.up) draw(); }
      const d = dist(cam, P.door.x, Z1);
      if (R.up && !R.over && !fixed) {
        // Whichever she's looking at: the door, or the desk.
        const a = Math.abs(bearing(cam, 0, Z1)); const b = Math.abs(bearing(cam, P.desk.x, P.desk.z)); const atDoor = d < 1.5 && a < 1.05; const atDesk = dist(cam, P.desk.x, P.desk.z) < 1.35 && b < 0.95 && !(atDoor && a < b);
        if (atDesk && !T.last) R.offer(spec.hand ? 'WRITE IN THE NOTEBOOK' : 'USE THE LABEL MAKER', sit); else if (atDoor && T.floor.length) R.offer('PICK IT UP', pick); else if (atDoor && T.can()) R.offer('PUSH IT UNDER THE DOOR', push); else R.offer(null);
        handB.hidden = !(atDoor && !atDesk && T.here && !T.busy); keepShut.hidden = T.last || !(dist(cam, P.bedAt.x, P.bedAt.z + 0.7) < 1.35);
        if (atDoor && T.held && !T.can() && !T.floor.length && S.quiet > 5000) S.say(T.busy === 'answer' ? 'She hasn’t answered yet.' : there < 0 ? 'There’s nobody out there to give it to.' : 'Not yet.', { ms: 3000 });
        R.look(spec.sees);
      }
      // Whoever it is knocks again, if she's kept waiting, and harder the second time.
      knock -= dt; if (T.busy || T.floor.length > 1 || T.held) knock = Math.max(knock, 9);
      if (knock <= 0 && !R.over) { knock = 17 + Math.random() * 9; if (T.here && there < 3) { const again = T.kept[T.n].length < 1; snd.knock(again ? 3 : 2 + (there % 2), { v: clamp(1.15 - d * 0.1, 0.5, 1), hard: again, pan: panOf(bearing(cam, 0, Z1)) }); } }
      if (!fixed && !R.over && S.quiet > 11000 && now - told > 13000 && (T.n > 0 || !T.how)) { told = now; S.say(there < 0 || !T.here && !T.last ? T.line : there === 3 ? 'They’re your boots.' : T.floor.length ? `There’s a note on the floor by the door, ${way(cam, 0, Z1)}.` : 'You can see somebody’s feet under the door.'); }
      if (fade.k !== fade.to) { fade.k = clamp(fade.k + Math.sign(fade.to - fade.k) * dt / FADE, 0, 1); if (!fade.k) there = -1; }
      const k = fade.k * fade.k * (3 - 2 * fade.k); if (there === 3 && P.boots) { P.boots.gone = k; P.boots.on = k < 1; }
      under.light.i = base * (hand ? 1 + 2.2 * ease((now - hand) / 1200) : 1 - 0.16 * k); under.strip.gain = 0.8 * under.light.i / base; under.who.show(k);
      G.frame(R.scene, now);
    });
    for (const k of ['paper', 'tape', 'taped', 'page']) { const m = sheet(G, k); m.on = false; R.scene.items.push(m); } G.warm(R.scene); tell(); T.begin(); draw();
    if (window.WFS?.test) window.WFS.walk = { cam, P, C, V, scene: R.scene, R, T, desk, sit, stand, push, pick, voices: spec.voices, getUp: R.getUp, door: true, get fixed() { return fixed; }, get there() { return there; }, get opened() { return opened; }, set left(x) { left = x; } };
  });
}

// ───────────────────────── without 3D ─────────────────────────
export function doorText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'door'); let left = spec.secs; const timed = !gentle(); const time = () => (timed ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : ''); let at = 'door'; let last = null;
    const S = { el: h('div.kl-now', { 'aria-live': 'polite' }, 'There’s nobody outside your door.') }; const clock = h('div.pixel.kh-clock', { role: 'timer' }); const how = h('div.kl-how.in', { 'aria-live': 'polite' }); const here = h('div.kl-here'); const say = h('div.kl-read.in', { 'aria-live': 'polite' }); const acts = h('div.kh-ends');
    const end = async (res, line) => {
      clearInterval(iv); desk.stop(); if (!root.isConnected) return; io.record({ s: 'chosen', t: line }); const v = spec.voices.find((x) => x.id === res.open);
      // Nobody's there, and the black comes in.
      if (res.left || (v && !v.real)) { const r = root.getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + r.height / 2; drone.duck(0, 2); snd.play('creak', { v: 1 }); snd.hush(0, 3.4); await swallow({ x0: x - 40, x1: x + 40, y0: y - 90, y1: y + 90 }, { secs: gentle() ? 5 : 13 }); if (!root.isConnected) { letGo(); return; } drone.cut(); clear(io.stage); await sleep(2600); snd.hush(1, 0.5); drone.duck(1, 0.5); }
      clear(io.stage); resolve(res);
    };
    const T = visits({ ...spec, flat: true }, { gone: () => !root.isConnected, end, state: (t) => { S.el.textContent = t; }, change: () => draw(), slid() {}, here() {}, go() {}, last() {} });
    const go = (to) => { at = to; snd.play('bare', { v: 0.4 }); draw(); };
    const desk = deskView(T, spec, { done: () => draw() });
    const b = (label, fn, on = true, cls = 'pixel') => btn(label, () => { fn(); draw(); }, { cls, disabled: !on });
    const handB = shimmer(b('PUT YOUR HAND UNDER THE DOOR', () => T.hand()), HANDS);
    const draw = () => {
      if (T.over) return; const t = T.how; clear(how); if (t) how.append(t); clear(here); clear(acts); clear(say);
      if (at === 'desk') { here.append(desk.el); desk.draw(); acts.append(b('GO TO THE DOOR', () => { if (!desk.typing) go('door'); }, true, 'pixel on')); return; }
      if (last) say.append(h('div', last.q ? h('div.kl-asked', last.q.label) : null, written(last)));
      here.append(h('p', T.floor.length ? (T.floor.length > 1 ? 'There are notes on the floor.' : 'There’s a note on the floor.') : T.busy === 'answer' ? 'She hasn’t answered yet.' : 'There’s nothing on the floor.')); if (T.held) here.append(h('div.kl-held.in', h('span.dim', 'In your hand'), mine(T.held.text, spec.hand)));
      handB.disabled = !T.here || !!T.busy; const shut = b('KEEP IT SHUT', () => T.shut()); shut.title = 'You won’t open it for anybody.';
      acts.append(b('PICK IT UP', () => { last = T.take(); if (last) io.record({ s: 'dim', t: `${last.who < 0 ? 'Under the door' : WHO[last.who]}: ${clean(last.text)}` }); }, T.floor.length > 0, T.floor.length ? 'pixel on' : 'pixel'), b('PUSH IT UNDER THE DOOR', () => { if (T.push()) last = null; }, T.can(), T.can() && !T.floor.length ? 'pixel on' : 'pixel'), b(`GO TO THE ${place(spec).toUpperCase()}`, () => go('desk'), !T.last), handB, shut);
    };
    const iv = timed ? setInterval(() => {
      if (!root.isConnected) { clearInterval(iv); T.stop(); desk.stop(); return; } if (document.hidden || modalOpen() || T.last) return;
      left -= 1; clock.textContent = time(); if (left % 20 === 0) drone.thump(left < 60 ? 0.6 : 0.35); if (left <= 0) T.shut('You didn’t open it.');
    }, 1000) : 0;
    clock.textContent = time(); snd.ready('knock'); root.append(win('THE DOOR', h('div.kl.kl-t', h('div.k3-row', S.el, clock), how, say, here, acts))); T.begin(); draw();
    if (window.WFS?.test) window.WFS.walk = { text: true, T, desk };
  });
}
