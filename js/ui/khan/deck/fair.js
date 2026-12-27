// The day before the fair (Agnes Khan's horror; docs/khan/HORROR18.md). Nobody's. She only came back for her jacket, and the school's half decorated. One door's a picture of a door. There's
// a window with the evening in it, and later there's a whole corridor like that. Then it's the stairs. Then she's outside, and for a long time it's only a street, and then it starts to fold up.
//
//   fairWidget(io, spec) → null     spec: { seed, bot, fallback, room, look: what her own room's like (rooms.js) }
//   fairText(io, spec)              the same thing without 3D
//
// She knocks on whatever's in front of her, and she hears what it is, and she reads it. She pulls on whatever's loose, and that's how she gets out: once near the beginning, where it's small, and once at the end.
//   fair_sets.js   what's indoors      fair_back.js   the street      fair_kit.js   cardboard and paper      fair_paint.js   what's been painted
import { h, win, btn, clear } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { goal, flatGoal } from '../goal.js';
import { recall } from '../recall.js';
import { out } from '../glance.js';
import { flatWhisper, LONG } from '../whisper.js';
import { gentle, bearing, dist } from '../view.js';
import { small, ease, clamp } from './fair_paint.js';
import { start, room, hall, art, painted, stairs, foyer, home, shake, KINDS, SAID, DECK } from './fair_sets.js';
import { street } from './fair_back.js';
import { grab } from './fair_kit.js';

// Which two of the classrooms, and which of the six flats in the corridor is loose.
export function plan(seed) { const r = small(seed * 13 + 5); const l = [...KINDS]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return { rooms: l.slice(0, 2), loose: [1, 2, 4, 5][Math.floor(r() * 4)] }; }

// ───────────────────────── what anybody says ─────────────────────────
// Both of the versions have this. A line that starts with ~ is hers.
const GOAL = { jacket: 'Get your jacket from the art room.', home: 'Go home.', room: 'Your room’s behind the picture.', kitchen: 'The kitchen’s behind the picture.', hang: 'Hang up your jacket.' };
const T = {
  start: ['~I only want my jacket.'], band: ['Somewhere in the school the band’s practicing.'], cover: ['They’ve papered over the way out. One corner’s loose.'], down: ['~It was like that when I got here.'], door: ['~Who the fuck paints a door?'], model: ['It’s the school, made out of shoeboxes.'], got: ['~Got it. Now I’m going home.'],
  paint: ['~It’s evening in all of these. It’s been dark for hours.'], flat: ['~Ha ha. Very good. Where’s the door?'], loose: ['~One of these has to come off.'], tape: ['~It was only a tape. I was going to clap for them.'], exam: ['It’s an entrance exam with your name on it. You got 31 out of 200.', '~That’s supposed to be locked up in the office!'], gone: ['~I just came down those. I came down those with my own feet!'],
  bike: ['~That was a real bicycle. I know what a bicycle is!'], room: ['~Whoever’s doing this will be flogged. I’ll do it myself!'], school: ['~No, no, no. I go there. I go to school there!'], house: ['~So help me goddesses, I’m going to throw up.'], sky: ['~I’m scared, and I want to go home. My house is still there. That one’s real.'],
  knob: ['~Please. That one’s mine.'], wall: ['~Oh, thank the goddesses. It’s a wall.'], paper: ['There’s paper over the way in, and somebody’s painted your room on it. One corner’s loose, and you can see your ceiling behind it.'], home: ['~My wall. My floor. My fucking hook.'],
};
// When she's living with the priestess by then, there isn't a room of hers. She sleeps in the kitchen.
const AWAY = { paper: ['There’s paper over the way in, and somebody’s painted the kitchen on it. One corner’s loose, and you can see the ceiling behind it.'], home: ['~My wall. My stove. My fucking hook.'] };
const lines = (id, away) => (away && AWAY[id]) || T[id];
const KNOCK = {
  door: 'It’s a picture of a door.', evening: 'It’s a picture of a window.', cover: 'It’s paper, and there’s cardboard under it.', stairs: 'It’s a picture of some stairs.', cubby: 'It’s wood. It’s a real locker.', out: 'It’s cardboard. You came out of there a minute ago.',
  bike: 'It’s metal. It’s a real bicycle.', tree: 'It’s wood. It’s a real tree.', lamp: 'It’s iron. It’s a real streetlight.', sky: 'It’s cloth. Somebody’s painted the sky on it.', home: 'Your front door’s hollow.', real: 'It’s a real wall.', last: 'It’s paper. There’s nothing behind it.', mine: 'It’s your door, and it’s real.',
};
const word = (k, s) => (k.thing ? KNOCK[k.thing] : k.end ? 'It’s flat. The rest of the corridor’s painted on it.' : k.what === 'wall' ? (s.id === 'foyer' || s.id === 'home' ? 'It’s a real wall.' : 'It’s a wall.') : k.what === 'wood' ? (s.id === 'foyer' ? 'It’s a real door.' : 'It’s a real door, and it’s locked.') : s.flats && k.no === s.loose ? 'It’s cardboard, and it’s only taped on one side.' : 'It’s cardboard.');
const thud = (what) => { if (what === 'card') snd.play('cardknock', { v: 0.85 }); else if (what === 'paper') snd.play('cardknock', { v: 0.5, rate: 1.7 }); else if (what === 'metal') snd.play('fence', { v: 0.35, rate: 1.5 }); else if (what === 'wood') snd.play('knock', { v: 0.7 }); else snd.play('knock', { v: 0.42, rate: 0.72 }); };

// What's right in front of her, as far as she can reach.
const REACH = 1.15;
function facing(cam, s) {
  const [dx, dz] = [Math.sin(cam.yaw), -Math.cos(cam.yaw)]; let best = null;
  for (const k of s.knocks) { const [ex, ez] = [k.q[0] - k.p[0], k.q[1] - k.p[1]]; const n = dx * ez - dz * ex; if (Math.abs(n) < 1e-6) continue; const [ax, az] = [k.p[0] - cam.x, k.p[1] - cam.z]; const t = (ax * ez - az * ex) / n; const u = (ax * dz - az * dx) / n; if (t < 0 || t > REACH || u < 0 || u > 1 || (best && t >= best.t)) continue; const y = cam.y + Math.tan(cam.pitch) * t; if (y < (k.y0 ?? 0) - 0.5 || y > (k.y1 ?? 3) + 0.25) continue; best = { t, k }; }
  return best?.k || null;
}
const sees = (cam, x, z, far, wide = 0.6) => dist(cam, x, z) < far && Math.abs(bearing(cam, x, z)) < wide;

export function fairWidget(io, spec) {
  const { rooms, loose } = plan(spec.seed); const order = ['start', 'r0', 'r1', 'hall', 'art', 'paint', 'stairs', 'foyer', 'street', 'home']; let mine = null; const own = (E) => (mine ||= home(E.G, { room: spec.room || 'dorm', look: spec.look || {} }));
  const segs = { start: (E) => start(E.G, spec.seed), r0: (E) => room(E.G, rooms[0], { seed: spec.seed, shut: true }), r1: (E) => room(E.G, rooms[1], { seed: spec.seed + 1 }), hall: (E) => hall(E.G, { seed: spec.seed }), art: (E) => art(E.G, { seed: spec.seed }), paint: (E) => painted(E.G, { loose }), stairs: (E) => stairs(E.G), foyer: (E) => foyer(E.G), street: (E) => street(E.G, { seed: spec.seed, room: own(E) }), home: own };
  // Her room's made before the street (all), since there's a picture of it at the end of the street, and then it isn't all one long wait.
  order.slice(0, -1).forEach((id, n) => { const build = segs[id]; segs[id] = (E) => { const s = build(E); s.next = { out: order[n + 1] }; return s; }; });
  // One thing at a time (HORROR18.md §8). Nothing starts by itself (free) before the last thing's been over for GAP seconds, and in the last third that's LATE. A line, a knock, a sound that means something and everything that folds
  // all count (busy). What she does herself is answered right away. If something doesn't get its turn, it waits for as long as she's still there, and then nobody needs it.
  const GAP = 20; const LATE = 10; const once = new Set(); const line = []; let quiet = 0; let over = 0; const busy = (E, secs = 0) => { over = Math.max(over, E.t + secs); }; const free = (E, gap = E.cur.done?.has('school') ? LATE : GAP) => !line.length && E.t > over + gap;
  const tell = (E, id) => { if (once.has(id)) return false; once.add(id); for (const t of lines(id, spec.room === 'kitchen')) line.push({ t, at: E.t }); return true; }; const maybe = (E, id) => !once.has(id) && free(E) && tell(E, id);
  const hear = (E, t) => { E.S.say(t, { ms: 2400 }); quiet = E.t + 1.9; busy(E, 2.4); }; const talk = (E) => { if (E.t < quiet || !line.length) return; const { t, at } = line.shift(); if (E.t - at > 11) return; if (t[0] === '~') E.W.say(t.slice(1)); else E.S.say(t, { ms: LONG(t) }); quiet = E.t + LONG(t) / 1000 * 0.86 + 0.2; busy(E, LONG(t) / 1000); };
  const find = (key) => recall.find('fair', key);
  function knock(E, s, k) {
    const { d } = E; thud(k.what); if (!E.calm) E.V.body.kick({ pitch: 0.008, f: -0.01 }); hear(E, word(k, s)); if (k.it?.sway) { d.shaking = d.shaking.filter((q) => q.it !== k.it); d.shaking.push({ it: k.it, t: 0 }); }
    if (s.flats && k.no === s.loose) s.found = true; if (k.thing === 'door') tell(E, 'door'); if (k.end) tell(E, 'flat'); if (k.thing === 'stairs') tell(E, 'gone'); if (['bike', 'tree', 'sky'].includes(k.thing)) d.now = k.thing; if (k.thing === 'real') tell(E, 'wall'); if (k.thing === 'home') s.tried = true;
  }
  const pull = (E) => grab(E).pull; const ends = (E, s, what) => { s.walls = s.walls.filter((w) => w !== what.wall); s.knocks = s.knocks.filter((k) => k !== what.knock); E.rewall(); };
  // The sound of paper coming off, for as long as it is. Whatever she's pulling on says so (d.tear) in every frame that it's moving in, and if nothing does, it stops, wherever she's gone and whatever she's looking at.
  const rip = (E) => { const { d } = E; const on = d.tear; d.tear = false; if (on && !d.rip) { d.rip = snd.loop('fairrip', { v: 0.001 }); d.ripv = 0; } if (!d.rip) return; d.ripv += ((on ? 0.75 : 0) - d.ripv) * 0.22; if (!on && d.ripv < 0.02) { d.rip.stop(0.1); d.rip = null; d.ripv = 0; } else d.rip.set({ v: Math.max(0.001, d.ripv) }); };

  const STEP = {
    start(E, s) { if (s.t > 1.5) tell(E, 'start'); return false; },
    // The way out's been papered over. One strip comes off, and then the rest of it's only standing there.
    r0(E, s, dt) {
      const c = s.cover; const { cam, d } = E; c.fx.step(dt); if (!c.state || c.state === 'read') { const got = c.S.step(dt, c.state ? 0 : d.pulling || 0, E.calm); d.pulling = 0; if (got === 'off') { c.state = 'read'; c.S.pose(); c.at = 0; snd.play('fairtear', { v: 0.8, take: 1 }); busy(E, 1); } }
      if (c.state === 'read') c.at += dt; if (d.ripv > 0.05) busy(E); if (c.state === 'fold') { busy(E);
        // The top half comes down in front of it, and then there's nothing holding the rest of it up. She gets out of the way.
        c.at += dt; if (c.at > 0.35 && !c.top.on) c.top.go(0.5); if (c.top.step(dt)) { snd.play('fairfall', { v: 0.6, take: 1 }); c.fx.puff(c.x, 0.3, c.z + 0.25, 1.4, 0.4, 0.5); } if (c.top.down && c.at > 1.6 && !c.all.on) { snd.play('woodcreak', { v: 0.4, take: 0 }); c.all.go(0.14); } const hit = c.all.step(dt); c.pose(E.calm); if (cam.z < c.z + 1.5) { cam.z += (c.z + 1.52 - cam.z) * (1 - Math.exp(-dt * 3.2)); }
        if (hit) { snd.play('fairfall', { v: 0.95, take: 3 }); snd.play('fairwhump', { v: 0.35 }); c.fx.puff(c.x, 0.02, c.z + 1.25, 1.6, 1.1, 1); if (!E.calm) E.V.body.kick({ pitch: 0.01, f: -0.01 }); c.state = 'down'; ends(E, s, c); E.go(); tell(E, 'down'); } return true;
      }
      if (c.state === 'down') return false;
      if (!sees(cam, c.x, c.z, 1.55, 0.75)) return false; maybe(E, 'cover'); if (!c.state) { E.offer('HOLD TO PULL', () => {}, 'KNOCK', () => knock(E, s, c.knock)); const p = pull(E)(dt); d.pulling = p * 0.55; d.tear = p > 0; } else if (c.at > 1.6) E.offer('PUSH IT OVER', () => { c.state = 'fold'; c.at = 0; c.stuck.on = false; E.offer(null); E.stop(); snd.play('tape', { v: 0.8, take: 0 }); snd.play('tape', { v: 0.6, take: 1, at: 0.18 }); }, 'KNOCK', () => knock(E, s, c.knock)); else return false; return true;
    },
    r1() { return false; }, hall() { return false; },
    // It's where they're making all of it.
    art(E, s) {
      const { cam, d } = E; const M = s.model; if (!s.looked && sees(cam, M.x, M.z, 1.25, 0.8)) { E.offer('LOOK AT IT', () => { s.looked = true; tell(E, 'model'); find('model'); E.offer(null); }); return true; }
      if (d.got || !sees(cam, 1.05, -8.4, 1.5, 0.85)) return false;
      E.offer('PUT ON YOUR JACKET', () => { d.got = true; s.coat.on = false; s.walls = s.walls.filter((w) => w !== s.stop); E.rewall(); snd.play('book', { v: 0.4, rate: 0.7 }); E.offer(null); tell(E, 'got'); d.goal.set(GOAL.home); }); return true;
    },
    paint(E, s, dt) {
      const { cam, d } = E; const f = s.flats[s.loose]; for (const q of s.reels) if (!d.off) q.turn((d.reel = (d.reel || 0) + dt * 0.7)); if (cam.z < -1.7 && s.opening == null) s.time += dt; if (s.time > 0.8) maybe(E, 'paint');
      if (s.opening != null) {
        if (s.opening < 1) { s.opening = Math.min(1, s.opening + dt / 1.3); f.it.open(1.15 * ease(s.opening)); return false; } if (Math.abs(cam.x) < Math.abs(f.mid[0]) + 0.25 && cam.z > -6.2) return false;
        if (!d.off && sees(cam, DECK.x, DECK.z, 1.45, 0.8)) { E.offer('TURN IT OFF', () => { d.off = true; d.play?.(0.05); d.play = null; snd.play('fairbutton', { v: 0.8 }); E.offer(null); tell(E, 'tape'); find('tape'); }); return true; }
        if (!s.read && cam.z < s.paper.z - 0.25 && sees(cam, s.paper.x, s.paper.z, 1.9, 0.8)) { E.offer('READ THE PAPER', () => { s.read = true; tell(E, 'exam'); snd.play('pageturn', { v: 0.5 }); find('paper'); E.offer(null); }, 'KNOCK', () => knock(E, s, s.knocks.find((k) => k.end))); return true; }
        return false;
      }
      // It moves a little by itself, since there's a draft back there.
      if (s.time > 14) { s.draft += dt; if (s.draft > 9) { s.draft = 0; d.shaking.push({ it: f.it, t: 0.15 }); snd.play('tape', { v: 0.12, take: 1 }); } } if (s.time > 24 && !s.found) maybe(E, 'loose'); if (s.time > 45 && !s.found && free(E)) { s.found = true; line.push({ at: E.t, t: f.side > 0 ? '~That one’s moving. On the right.' : '~That one’s moving. On the left.' }); }
      if (!s.found || facing(cam, s) !== f.knock) return false; E.offer('PUSH IT', () => { s.opening = 0; busy(E, 1.6); d.shaking = d.shaking.filter((q) => q.it !== f.it); ends(E, s, f); snd.play('tape', { v: 0.7 }); snd.play('fairfold', { v: 0.6, take: 1, at: 0.3 }); E.offer(null); }, 'KNOCK', () => knock(E, s, f.knock)); return true;
    },
    // Once she's down, and she isn't looking, they put a picture where the stairs were.
    stairs(E, s, dt) { const { cam } = E; const low = cam.x > 1 && cam.z > -0.4; if (low && !s.swapped) { s.wait = (s.wait || 0) + dt; if (s.wait > 1.2 && free(E, LATE) && out(E, s.boxes)) { s.swap(E); snd.play('fairbag', { v: 0.6 }); busy(E, 1); } } if (s.swapped && sees(cam, 1.6, -0.9, 3, 0.7)) tell(E, 'gone'); return false; },
    foyer() { return false; },
    street(E, s, dt) {
      const { cam, d } = E; const F = s.front; const L = s.last; if (cam.x < (d.way ?? 0) - 4) { d.way = cam.x; d.goal.got(); }
      // The door shuts behind her, and it's only the front of one from then on.
      if (!s.sealed && ((s.t > 3 && E.unseen('in', 2.2)) || cam.x < -30)) { s.sealed = true; s.shut.on = true; E.seal(s, 'in'); }
      s.run(E, dt, free(E), d.now); if (s.busy) { busy(E); d.now = null; } if (s.ended) { if (T[s.ended]) tell(E, s.ended); s.ended = null; }
      const all = s.done.has('sky'); if (F.state && F.state !== 'gone') { busy(E); if (F.step(E, dt)) { s.lost('front'); E.rewall(); } }
      // Her own front door. It's the last one.
      if (!F.state) { if (!all || !sees(cam, F.x, F.z, 1.5, 0.8)) return false; if (!s.tried) E.offer('KNOCK', () => { knock(E, s, F.knock); }); else E.offer('OPEN THE DOOR', () => { F.pull(E); tell(E, 'knob'); E.offer(null); E.stop(); s.held = true; }, 'KNOCK', () => knock(E, s, F.knock)); return true; }
      if (F.state !== 'gone') { if (s.held && cam.x < F.x + 0.75) cam.x += dt * 0.5; return true; } if (s.held) { s.held = false; E.go(); }
      if (L.left) { const at = s.wall; const near = sees(cam, at.x, at.z, 1.7, 0.8); let p = 0; if (sees(cam, at.x, at.z, 2.6, 0.8) && tell(E, 'paper')) d.goal.set(GOAL[spec.room === 'kitchen' ? 'kitchen' : 'room']); if (near) { E.offer('HOLD TO TEAR IT', () => {}, 'KNOCK', () => knock(E, s, s.knocks.find((k) => k.thing === 'last'))); p = pull(E)(dt); } d.tear = p > 0; const got = L.step(dt, p * 0.62, E.calm); if (got) { snd.play('fairtear', { v: 0.9 }); d.goal.got(); if (!E.calm) E.V.body.kick({ pitch: -0.02, f: 0.02 }); if (!L.left) { d.tear = false; s.open(); s.knocks = s.knocks.filter((k) => k.thing !== 'last'); E.rewall(); } } return near && !!L.left; }
      L.step(dt, 0, true); return false;
    },
    home(E, s) { const { cam, d } = E; const at = s.hook; d.goal.set(GOAL.hang); if (s.t > 1.5) tell(E, 'home'); const D = s.ports.in.door; if (D.stay && dist(cam, s.ports.in.x, s.ports.in.z) > 2) D.stay = false; if (!sees(cam, at.x, at.z, 1.7, 0.8)) return false; E.offer('HANG UP YOUR JACKET', () => { snd.play('book', { v: 0.4, rate: 0.7 }); E.end(null, 1300); }, 'KNOCK', () => { const k = facing(cam, s); if (k) knock(E, s, k); }); return true; },
  };
  // Paper that's loose moves in the draft, and she can hear it when she's near.
  const draft = (E) => { const s = E.cur; const at = s.id === 'r0' && !s.cover.state ? s.cover : s.id === 'street' && s.front.state === 'gone' && s.last.left ? s.wall : null; E.d.draft.set({ v: at ? Math.max(0.001, 0.4 * clamp(1.2 - dist(E.cam, at.x, at.z) / 4.5)) : 0.001 }); };
  // They play the same ten seconds of it, and they always stop at the same place. She hears it once from far away. Then it's coming from behind the corridor that's a picture, every now and then, and it's a tape.
  const music = (E) => {
    const { d } = E; const s = E.cur; if (d.off) return; if (s.id !== 'paint') { if (['r1', 'hall', 'art'].includes(s.id) && maybe(E, 'band')) { d.play = snd.play('fairband', { v: 0.24, far: 900 }); busy(E, 10.2); } return; }
    if (E.t < (d.bandAt ??= E.t + 5) || E.t < quiet) return; d.bandAt = E.t + 26; const far = dist(E.cam, DECK.x, DECK.z); d.play = snd.play('fairband', { v: clamp(0.75 - far * 0.06, 0.2, 0.7), pan: clamp(Math.sin(bearing(E.cam, DECK.x, DECK.z)) * 0.7, -0.7, 0.7) });
  };
  const ready = Promise.race([Promise.resolve(document.fonts?.load?.('40px "Reenie Beanie"')).catch(() => {}), new Promise((r) => { setTimeout(r, 1200); })]);
  return ready.then(() => maze(io, spec, {
    label: 'A school on the evening before its fair. You can knock on whatever’s in front of you.', start: spec.start || 'start', speed: 1.8, segs, all: ['r0', 'r1', 'hall', 'art', 'paint', 'stairs', 'foyer', 'home', 'street', 'start'].filter((x) => x !== (spec.start || 'start')), from: { x: 0, z: -1.35 },
    begin(E) {
      Object.assign(E.d, { shaking: [], goal: goal(E) }); E.d.goal.set(GOAL.jacket); drone.set(null, 2); const bed = snd.loop('empty', { v: 0.4 }); E.d.bed = bed; snd.ready('cardknock', 'hollow', 'tape', 'fairband', 'knock', 'open', 'woodcreak', 'writing', 'pageturn', 'fence', 'switch'); E.d.draft = snd.loop('fairflutter', { v: 0.001 }); E.V.onEnd(() => { bed.stop(0.6); E.d.draft.stop(0.3); E.d.rip?.stop(0.2); E.d.play?.(0.3); });
      if (spec.start && order.indexOf(spec.start) > 4) { E.d.got = true; E.d.goal.set(GOAL.home); }
    },
    step(E, dt) {
      const s = E.cur; const { d } = E; d.goal.step(dt); talk(E); music(E); draft(E); for (const q of d.shaking) { q.t += dt; shake(q.it, q.t, E.calm); } d.shaking = d.shaking.filter((q) => q.t < 1.5); if (E.t > 1500 && !d.over) { d.over = true; E.end(null, 1300); return; }
      if (s.id !== d.at) { d.at = s.id; d.goal.got(); } if (s.say && s.t > 1.5 && E.cam.z > -6 && !once.has(s.id) && free(E)) { once.add(s.id); line.push({ at: E.t, t: `~${s.say}` }); }
      const did = STEP[s.id](E, s, dt); rip(E); if (did) return; const k = E.C.walk && facing(E.cam, s); if (k) E.offer('KNOCK', () => knock(E, s, k)); else E.offer(null);
    },
  }));
}

// ───────────────────────── in words ─────────────────────────
// What the rooms look like, for somebody who can't see them.
const LOOKS = {
  ship: 'There’s a pirate ship in the {n} classroom. It’s got wooden struts behind it, and the sea’s painted on something that a refrigerator came in.', jungle: 'The {n} classroom’s a jungle, and the trees are taped to the floor.', moon: 'The {n} classroom’s the moon. There’s a rocket, and the earth’s hanging from the ceiling on two strings.',
  cafe: 'In the {n} classroom there’s a café with a view of Paris. The cake’s cardboard.', haunted: 'The {n} classroom’s a haunted house. The moon’s out in there, and there are gravestones made out of boxes.',
};
// What she'd see come down, and what there is in between.
const DOWN = {
  bike: 'The bicycle goes flat, and then it tips over.', lockers: 'There are shoe lockers behind one of the school’s windows. They fold up, and then they fall over.', room: 'There’s a classroom behind the next window. The desks go down first, then the walls, then the ceiling.', school: 'The school leans back, and it doesn’t stop.',
  tree: 'You get to a tree, and it shuts, one branch after the other, and falls down.', house: 'There’s a building across the street, and they’re turning off the lights in it. Then it comes down over you. You’re standing where one of the windows was.', away: 'There’s a building across the street, and they’re turning off the lights in it. Then it comes down next to you, and there’s nothing behind it.',
  rest: 'All of the houses go down, on both sides of the street.', sky: 'The sky comes down. It was only cloth. There’s a hall behind it, and there are lamps in there. Your house is at the other end of it.',
};
const WALK = { lockers: 'You keep walking. The street’s quiet again.', room: 'You pass two more streetlights, and there’s nothing wrong with them.', school: 'You walk on, and you stay in the middle of the road.', tree: 'After that there are only houses. You walk for a long time, and the lights are on in the windows, and nothing happens.', house: 'You pass more houses. All of them have a door and four windows.', rest: 'You keep walking. The street ends a little further on.', sky: 'It’s quiet. The sky’s still up, and the moon’s in two pieces.' };
export function fairText(io, spec) {
  const { rooms, loose } = plan(spec.seed); const right = loose > 2; const away = spec.room === 'kitchen'; const find = (key) => recall.find('fair', key);
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const top = h('div'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE FAIR', [top, say, acts])); let end = null; snd.ready('cardknock', 'tape', 'fairband', 'knock', 'woodcreak');
    const aim = (t) => { clear(top); const g = flatGoal(t); if (g) top.append(g); }; const put = (l) => say.append(...l.map((t) => (t[0] === '~' ? flatWhisper(t.slice(1)) : h('p', t)))); const text = (id) => lines(id, away);
    // A place, and what she can do there. acts: [what it says, what comes of it (lines, or a function that gives them back), true when it's how to go on]. Every other one's there once, or as often as it says (times).
    const at = (l, list) => new Promise((next) => { clear(say); clear(acts); put(l); for (const [t, f, on] of list) { const b = btn(t, () => { const got = typeof f === 'function' ? f() : f; if (on) { next(); return; } if (got) put(got); if (f.times > 1) f.times -= 1; else b.remove(); }, { cls: 'pixel' }); acts.append(b); } });
    const knocks = (what, ...l) => () => { thud(what); return l.flat(); }; const go = (t = 'GO ON', f = () => {}) => [t, f, true]; const play = (name, o) => () => { snd.play(name, { v: 0.7, ...o }); };
    const fold = async (id, sound, o) => { if (WALK[id]) await at([WALK[id]], [go('WALK ON', play(sound, o))]); const on = id === 'house' && gentle() ? 'away' : id; await at([DOWN[on], ...(T[id] ? text(id) : [])], [go()]); };
    (async () => {
      aim(GOAL.jacket);
      await at(['You’re in the corridor upstairs. There are paper flags all the way down it, and there are paint cans on a table.', ...text('start')], [['KNOCK ON THE WALL', knocks('wall', 'It’s a wall.')], go()]);
      await at([LOOKS[rooms[0]].replace('{n}', 'first'), ...text('cover')], [['KNOCK', knocks('card', KNOCK.cover)], go('PULL ON IT', play('fairtear', { take: 1 }))]); await at(['A whole strip of it comes off. There’s cardboard under it.'], [go('PUSH IT OVER', play('fairfall', { take: 3 }))]); await at(['The top half folds down, and then all of it falls over. There’s a doorway behind it.', ...text('down')], [go()]);
      await at([LOOKS[rooms[1]].replace('{n}', 'second'), `~${SAID[rooms[1]]}`], [['KNOCK ON SOMETHING', knocks('card', 'It’s cardboard.')], go('GO ON', () => { end = snd.play('fairband', { v: 0.24, far: 900 }); })]);
      await at(['There’s a corridor after that. The first door on the right has tape on its corners.', ...text('band')], [['KNOCK ON THE DOOR', knocks('card', KNOCK.door, text('door'))], ['KNOCK ON THE WINDOW', knocks('card', KNOCK.evening)], go()]);
      await at(['This is the art room. It’s where they’ve been making all of it. Your jacket’s on the hook next to the way out.'], [['LOOK AT THE MODEL', () => { find('model'); return text('model'); }], go('PUT ON YOUR JACKET', play('book', { v: 0.4, rate: 0.7 }))]); aim(GOAL.home);
      await at([...text('got'), 'The next door goes to another corridor, and there’s light coming in through all of the windows.'], [go()]); await at([...text('paint'), 'You walk five steps, and then you’re standing in front of a wall.'], [go('KNOCK ON IT', () => thud('card'))]);
      let first = ['It’s flat. The rest of the corridor’s painted on it.', ...text('flat')]; for (let tried = 0, side = null; side !== right && tried < 3; tried += 1) { await at(first, [['KNOCK ON THE LEFT', false], ['KNOCK ON THE RIGHT', true]].map(([t, v]) => go(t, () => { thud('card'); side = v; }))); first = ['It’s cardboard, and it’s taped all the way around.', ...text('loose')]; }
      await at(['It’s cardboard, and it’s only taped on one side.'], [go('PUSH IT', () => { play('fairfold', { take: 1 })(); end = snd.play('fairband', { v: 0.5 }); })]); await at(['You’re behind the corridor. There’s wood holding it up, and there are sandbags on the wood. A tape recorder’s playing on a box, and there’s a sheet of paper pinned to the cardboard.'], [['TURN IT OFF', () => { end?.(0.05); snd.play('fairbutton', { v: 0.8 }); find('tape'); return text('tape'); }], ['READ THE PAPER', () => { find('paper'); snd.play('pageturn', { v: 0.5 }); return text('exam'); }], go()]); end?.(0.6);
      await at(['You go down two flights, and you’re on the ground floor. There’s a picture of some stairs behind you now, and there’s tape on its corners.', ...text('gone')], [['KNOCK ON THE STAIRS', knocks('card', KNOCK.stairs)], go()]);
      await at(['It’s the entrance hall, with the shoe lockers, and it’s very quiet.'], [['KNOCK ON THE LOCKERS', knocks('wood', KNOCK.cubby)], ['KNOCK ON THE WALL', knocks('wall', 'It’s a real wall.')], go('GO OUTSIDE', play('open'))]);
      await at(['The street’s empty. The school’s on your left, and it’s a long one, and there are houses on the right.'], [['KNOCK ON THE STREETLIGHT', knocks('metal', KNOCK.lamp)], go('WALK HOME')]);
      await at(['You walk past the school, from one streetlight to the next one. There’s a bicycle parked in front of it.'], [['KNOCK ON THE BICYCLE', knocks('metal', KNOCK.bike)], go('WALK ON', play('fairfold', { take: 0 }))]);
      await fold('bike'); await fold('lockers', 'fairfold', { take: 3 }); await fold('room', 'fairfold', { take: 2 }); await fold('school', 'fairwhump'); await fold('tree', 'fairfold', { take: 1 }); await fold('house', 'fairfall', { rate: 0.55 }); await fold('rest', 'fairwhump'); await fold('sky', 'fairflap');
      await at(['You walk through the hall. It’s a long way, and it’s quiet. There’s a lamp on next to your door.'], [go('WALK ON')]);
      await at(['You’re in front of your own front door.'], [go('KNOCK', () => thud('card'))]); await at([KNOCK.home], [go('OPEN THE DOOR', play('fairtear', { take: 0 }))]); await at(['The doorknob comes off in your hand. It’s newspaper and glue.', ...text('knob')], [go('GO ON', play('fairfall', { rate: 0.7 }))]);
      aim(GOAL[away ? 'kitchen' : 'room']); await at(['The front of the house folds up and falls over backwards. There’s a brick wall behind it.', ...text('paper')], [['KNOCK ON THE WALL', knocks('wall', KNOCK.real, text('wall'))], ['KNOCK ON THE PAPER', knocks('paper', KNOCK.last)], go('TEAR OFF A STRIP', play('fairtear', { take: 1 }))]);
      for (const l of ['There’s a strip of floor behind it, and it isn’t painted.', 'There’s the window.']) await at([l], [go('TEAR OFF THE NEXT ONE', play('fairtear', { take: 2 }))]);
      aim(GOAL.hang); await at(['It’s your own room, and it’s real.'.replace('your own room', away ? 'the priestess’s kitchen' : 'your own room'), ...text('home')], [['KNOCK ON THE WALL', knocks('wall', 'It’s a real wall.')], go('HANG UP YOUR JACKET', play('book', { v: 0.4, rate: 0.7 }))]); clear(io.stage); resolve(null);
    })();
  });
}
