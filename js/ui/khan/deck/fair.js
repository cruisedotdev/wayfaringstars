// The day before the fair (Agnes Khan's horror; docs/khan/HORROR18.md). Nobody's. She only came back for her jacket, and the school's half decorated. One door's a picture of a door. Then the floor's hollow, and there's
// a window with the evening in it, and it stays the same evening. Then it's the stairs. Then she's outside, and that's when it starts to fold up.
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
import { mesh } from '../places.js';
import { coat } from '../models.js';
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
  start: ['~I only want my jacket.'], band: ['Somewhere in the school the band’s practicing.'], again: ['The band’s stopped in the same place again.'],
  cover: ['They’ve papered over the way out. One corner’s loose.'], pencil: ['There’s something under it in pencil. It says KHAN PULLS THIS ONE OFF.', '~Damn right I do.', '~Who wrote that?'], down: ['There’s an arrow on the back of it, and it says THIS WAY.', '~It was like that when I got here.'],
  mark: ['There’s a T on the floor, made out of tape. You’re standing on it.', '~Why do I keep ending up on those?'],
  door: ['~Who the fuck paints a door?'], hollow: ['The floor sounds hollow here.', '~There’s a classroom under this. There’d better be.'], evening: ['It’s still evening in this window.', '~It’s been dark for hours.'], window: ['~They’ve painted the light on the floor, too. That’s a lot of work for a window.'],
  her: ['It’s a picture of you from behind, and it’s only half done.', '~I’m not that short.'], wet: ['The paint’s still wet. Your fingers are gray now.', '~Whoever did this gets thirty lashes. I never sat for it.'], model: ['It’s the school, made out of shoeboxes. There’s a little cardboard girl in it, and she’s standing in the art room.'], moved: ['The cardboard girl’s in the corridor now.', '~I didn’t touch that.'], got: ['~Got it. Now I’m going home.'],
  paint: ['It’s evening in all of the windows.', '~It’s the same fucking evening.'], flat: ['~Ha ha. Very good. Where’s the door?'], loose: ['~One of these has to come off.'], back: ['On the back of it somebody’s written SHE COMES OUT HERE.', '~Who does?'], tally: ['It says SHE KNOCKS, and there’s a line for every time that you’ve knocked on something.', '~Nope. No. I’m leaving.'],
  tape: ['The band stops. It was only a tape.', '~I was going to clap for them.'], exam: ['It’s an entrance exam with your name on it. You got 31 out of 200.', '~That’s supposed to be locked up. That’s supposed to be locked up in the office!'],
  stairs: ['~Stairs. Finally.'], put: ['Something heavy gets put down behind you, very carefully.'], gone: ['~I just came down those. I came down those with my own feet!'], foyer: ['~All right. That’s the way out.'], real: ['~Real. Good. That’s real.'],
  street: ['The road sounds hollow.', '~That’s outside. They can’t do that to outside.'], seam: ['There’s a seam in the sky.', '~I’m not looking at that.'], closed: ['The road’s closed.', '~I live there! Open it!'],
  bike: ['The bicycle goes flat, and then it tips over.', '~That was a real bicycle. I know what a bicycle is!'], lockers: ['Behind the window the shoe lockers fold up.', '~I just walked past those!'], tree: ['The tree shuts, one branch after the other, and it falls down.', '~Stop it. I order you to stop it!'], room: ['The classroom goes next. The desks go down first, then the walls, then the ceiling.', '~Whoever’s doing this will be flogged. I’ll do it myself!'],
  school: ['The school leans back, and it doesn’t stop.', '~No, no, no. I go there. I go to school there!'], lights: ['Across the street they’re turning off the lights, one window at a time.'], house: ['The building comes down over you. You’re standing where one of the windows was.', '~So help me goddesses, I’m going to throw up.'], away: ['The building comes down next to you, and there’s nothing behind it.', '~So help me goddesses, I’m going to throw up.'], here: ['It says K. STANDS HERE next to your feet.'],
  rest: ['Everything that’s still up goes down, all of it at once.', '~I don’t want to look at it any more.'], sky: ['The sky comes down. It was only cloth. There’s a hall behind it, and there are lamps in there.', '~I want to go home. I’m scared, and I want to go home.'], mine: ['~My house is still there. That one’s real. I live in that one.'],
  shell: ['~No. Not that one.'], knob: ['The doorknob comes off in your hand. It’s newspaper and glue.', '~Please. That one’s mine.'], wall: ['It hurts your knuckles, and it doesn’t move.', '~Oh, thank the goddesses. It’s a wall.'], paper: ['There’s paper over the way in, and somebody’s painted your room on it. One corner’s loose, and you can see your ceiling behind it.', '~Get off my door.'],
  through: ['It’s your room. It’s got everything in it.'], home: ['~My wall. My floor. My fucking hook.'],
};
// When she's living with the priestess by then, there isn't a room of hers. She sleeps in the kitchen.
const AWAY = { paper: ['There’s paper over the way in, and somebody’s painted the kitchen on it. One corner’s loose, and you can see the ceiling behind it.', '~Get off my door.'], through: ['It’s the priestess’s kitchen. It’s got everything in it.'], home: ['~My wall. My stove. My fucking hook.'] };
const lines = (id, away) => (away && AWAY[id]) || T[id];
const KNOCK = {
  door: 'It’s a picture of a door.', evening: 'It’s a picture of a window.', faces: 'It’s cardboard.', her: 'It’s cardboard, and the paint’s still wet.', cover: 'It’s paper, and there’s cardboard under it.', stairs: 'It’s a picture of some stairs.', cubby: 'It’s wood. It’s a real locker.', out: 'It’s cardboard. You came out of there a minute ago.',
  bike: 'It’s metal. It’s a real bicycle.', tree: 'It’s wood. It’s a real tree.', lamp: 'It’s iron. It’s a real streetlight.', road: 'It’s cardboard.', home: 'Your front door’s hollow.', real: 'It’s a real wall.', last: 'It’s paper. There’s nothing behind it.', mine: 'It’s your door, and it’s real.',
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
  // Everything's only said once, and one after the other. What she's just heard comes first (hear), and if something's been waiting for longer than a few seconds, nobody needs it any more.
  const once = new Set(); const line = []; let quiet = 0; const tell = (E, id) => { if (once.has(id)) return false; once.add(id); while (line.length && E.t - line[0].at > 3.5) line.shift(); for (const t of lines(id, spec.room === 'kitchen')) line.push({ t, at: E.t }); return true; };
  const hear = (E, t) => { E.S.say(t, { ms: 2400 }); quiet = E.t + 1.9; }; const talk = (E) => { if (E.t < quiet || !line.length) return; const { t, at } = line.shift(); if (E.t - at > 11) return; if (t[0] === '~') E.W.say(t.slice(1)); else E.S.say(t, { ms: LONG(t) }); quiet = E.t + LONG(t) / 1000 * 0.86 + 0.2; };
  const find = (key) => recall.find('fair', key);
  function knock(E, s, k) {
    const { d } = E; d.knocks += 1; thud(k.what); if (!E.calm) E.V.body.kick({ pitch: 0.008, f: -0.01 }); hear(E, word(k, s)); if (k.it?.sway) { d.shaking = d.shaking.filter((q) => q.it !== k.it); d.shaking.push({ it: k.it, t: 0 }); }
    if (s.count) s.count(d.knocks); if (s.flats && k.no === s.loose) s.found = true; if (k.thing === 'door') tell(E, 'door'); if (k.thing === 'evening') tell(E, 'window'); if (k.end) tell(E, 'flat'); if (k.thing === 'stairs') tell(E, 'gone'); if (s.id === 'foyer') tell(E, 'real'); if (k.thing === 'bike' || k.thing === 'tree') d.now = k.thing; if (k.thing === 'real') tell(E, 'wall'); if (k.thing === 'home') { tell(E, 'shell'); s.tried = true; }
  }
  const pull = (E) => grab(E).pull; const ends = (E, s, what) => { s.walls = s.walls.filter((w) => w !== what.wall); s.knocks = s.knocks.filter((k) => k !== what.knock); E.rewall(); };
  // The sound of paper coming off, for as long as it is. on: whether it's moving
  const rip = (E, on) => { const { d } = E; if (on && !d.rip) d.rip = snd.loop('fairrip', { v: 0.001 }); if (d.rip) { d.ripv = (d.ripv || 0) + ((on ? 0.75 : 0) - (d.ripv || 0)) * 0.22; d.rip.set({ v: Math.max(0.001, d.ripv) }); } };

  const STEP = {
    start(E, s) { if (s.t > 7) band(E); return false; },
    // The way out's been papered over. One strip comes off, and then the rest of it's only standing there.
    r0(E, s, dt) {
      const c = s.cover; const { cam, d } = E; c.fx.step(dt); if (!c.state || c.state === 'read') { const got = c.S.step(dt, c.state ? 0 : d.pulling || 0, E.calm); d.pulling = 0; if (got === 'off') { c.state = 'read'; c.S.pose(); c.at = 0; snd.play('fairtear', { v: 0.8, take: 1 }); rip(E, false); tell(E, 'pencil'); } }
      if (c.state === 'read') c.at += dt; if (c.state === 'fold') {
        // The top half comes down in front of it, and then there's nothing holding the rest of it up. She gets out of the way.
        c.at += dt; if (c.at > 0.35 && !c.top.on) c.top.go(0.5); if (c.top.step(dt)) { snd.play('fairfall', { v: 0.6, take: 1 }); c.fx.puff(c.x, 0.3, c.z + 0.25, 1.4, 0.4, 0.5); } if (c.top.down && c.at > 1.6 && !c.all.on) { snd.play('woodcreak', { v: 0.4, take: 0 }); c.all.go(0.14); } const hit = c.all.step(dt); c.pose(E.calm); if (cam.z < c.z + 1.5) { cam.z += (c.z + 1.52 - cam.z) * (1 - Math.exp(-dt * 3.2)); }
        if (hit) { snd.play('fairfall', { v: 0.95, take: 3 }); snd.play('fairwhump', { v: 0.35 }); c.fx.puff(c.x, 0.02, c.z + 1.25, 1.6, 1.1, 1); if (!E.calm) E.V.body.kick({ pitch: 0.01, f: -0.01 }); c.state = 'down'; ends(E, s, c); E.go(); tell(E, 'down'); } return true;
      }
      if (c.state === 'down') return false; if (Math.abs(cam.x) < 0.45 && Math.abs(cam.z + 1.2) < 0.4 && s.t > 0.4) band(E);
      if (!sees(cam, c.x, c.z, 1.55, 0.75)) return false; tell(E, 'cover'); if (!c.state) { E.offer('HOLD TO PULL', () => {}, 'KNOCK', () => knock(E, s, c.knock)); const p = pull(E)(dt); d.pulling = p * 0.55; rip(E, p > 0); } else if (c.at > 1.6) E.offer('PUSH IT OVER', () => { c.state = 'fold'; c.at = 0; c.stuck.on = false; E.offer(null); E.stop(); snd.play('tape', { v: 0.8, take: 0 }); snd.play('tape', { v: 0.6, take: 1, at: 0.18 }); }, 'KNOCK', () => knock(E, s, c.knock)); else return false; return true;
    },
    r1(E, s) { if (Math.hypot(E.cam.x, E.cam.z + 1.2) < 0.4) tell(E, 'mark'); return false; },
    hall(E, s) { const { cam } = E; if (cam.z < s.cut - 0.8) tell(E, 'hollow'); if (once.has('hollow') && sees(cam, s.evening.x, s.evening.z, 3.2, 0.9)) tell(E, 'evening'); return false; },
    // It's where they're making all of it.
    art(E, s) {
      const { cam, d } = E; const M = s.model; if (!s.looked || s.looked === 1) { if (s.looked && !s.moved && dist(cam, M.x, M.z) > 1.7 && out(E, s.girl)) { s.moved = true; s.stand(1); } }
      if (sees(cam, M.x, M.z, 1.25, 0.8) && (!s.looked || (s.moved && s.looked === 1))) { E.offer('LOOK AT IT', () => { s.looked = (s.looked || 0) + 1; tell(E, s.looked === 1 ? 'model' : 'moved'); find('model'); E.offer(null); }); return true; }
      if (sees(cam, s.her.x, s.her.z, 2.1, 0.7)) tell(E, 'her'); if (!s.wet && sees(cam, s.her.x, s.her.z, 1.2, 0.8)) { E.offer('TOUCH IT', () => { s.wet = true; tell(E, 'wet'); snd.play('writing', { v: 0.4, rate: 0.7 }); E.offer(null); }, 'KNOCK', () => knock(E, s, s.knocks.find((k) => k.thing === 'her'))); return true; }
      if (d.got || !sees(cam, 1.05, -8.4, 1.5, 0.85)) return false;
      E.offer('TAKE YOUR JACKET', () => { d.got = true; s.coat.on = false; s.walls = s.walls.filter((w) => w !== s.stop); E.rewall(); snd.play('book', { v: 0.4, rate: 0.7 }); E.carry([d.jacket], { at: [0.34, -0.36, -0.7], k: 0.5, ry: -0.5, rx: 0.1 }); E.offer(null); tell(E, 'got'); d.goal.set(GOAL.home); }); return true;
    },
    paint(E, s, dt) {
      const { cam, d } = E; const f = s.flats[s.loose]; for (const q of s.reels) if (!d.off) q.turn((d.reel = (d.reel || 0) + dt * 0.7)); if (cam.z < -1.7 && s.opening == null) s.time += dt; if (s.time > 0.8) tell(E, 'paint');
      if (s.opening != null) {
        if (s.opening < 1) { s.opening = Math.min(1, s.opening + dt / 1.3); f.it.open(1.15 * ease(s.opening)); return false; } if (Math.abs(cam.x) < Math.abs(f.mid[0]) + 0.25 && cam.z > -6.2) return false;
        if (sees(cam, f.mid[0], f.mid[2], 2.4, 0.9)) tell(E, 'back'); if (!d.off && sees(cam, DECK.x, DECK.z, 1.45, 0.8)) { E.offer('TURN IT OFF', () => { d.off = true; d.play?.(0.05); d.play = null; snd.play('fairbutton', { v: 0.8 }); E.offer(null); tell(E, 'tape'); find('tape'); }); return true; }
        if (cam.z < s.paper.z - 0.25 && sees(cam, s.paper.x, s.paper.z, 2.6, 0.8)) { const up = cam.pitch > -0.16; if (tell(E, 'tally')) return true; if (!s.read && s.t - (s.tallied ??= s.t) > 3 && dist(cam, s.paper.x, s.paper.z) < 1.7 && (!up || s.t - s.tallied > 5)) { E.offer('READ THE PAPER', () => { s.read = true; tell(E, 'exam'); snd.play('pageturn', { v: 0.5 }); find('paper'); E.offer(null); }, 'KNOCK', () => knock(E, s, s.knocks.find((k) => k.end))); return true; } }
        return false;
      }
      // It moves a little by itself, since there's a draft back there.
      if (s.time > 14) { s.draft += dt; if (s.draft > 4.5) { s.draft = 0; d.shaking.push({ it: f.it, t: 0.15 }); snd.play('tape', { v: 0.12, take: 1 }); } } if (s.time > 24) tell(E, 'loose'); if (s.time > 45 && !s.found) { s.found = true; line.push({ at: E.t, t: f.side > 0 ? '~That one’s moving. On the right.' : '~That one’s moving. On the left.' }); }
      if (!s.found || facing(cam, s) !== f.knock) return false; E.offer('PUSH IT', () => { s.opening = 0; d.shaking = d.shaking.filter((q) => q.it !== f.it); ends(E, s, f); snd.play('tape', { v: 0.7 }); snd.play('fairfold', { v: 0.6, take: 1, at: 0.3 }); E.offer(null); }, 'KNOCK', () => knock(E, s, f.knock)); return true;
    },
    // Once she's down, and she isn't looking, they put a picture where the stairs were.
    stairs(E, s, dt) { const { cam } = E; const low = cam.x > 1 && cam.z > -0.4; if (low && !s.swapped) { s.wait = (s.wait || 0) + dt; if (s.wait > 1.2 && out(E, s.boxes)) { s.swap(E); snd.play('fairbag', { v: 0.6 }); tell(E, 'put'); } } if (s.swapped && sees(cam, 1.6, -0.9, 3, 0.7)) tell(E, 'gone'); return false; },
    foyer() { return false; },
    street(E, s, dt) {
      const { cam, d } = E; const F = s.front; const L = s.last; if (cam.z < -1.9 && s.t > 2) tell(E, 'street'); if (cam.pitch > 0.24 && s.at < 7) tell(E, 'seam'); if (cam.x < s.road + 2 && s.at < 6) tell(E, 'closed');
      // The door shuts behind her, and it's only the front of one from then on.
      if (!s.sealed && ((s.t > 3 && E.unseen('in', 2.2)) || s.busy === 'rest')) { s.sealed = true; s.shut.on = true; E.seal(s, 'in'); }
      const now = d.now && s.order[s.at] && s.at <= s.order.indexOf(d.now); const id = (s.busy || (!line.length && E.t > quiet) || now) ? s.run(E, dt, !!now && !s.busy) : s.idle(E, dt); if (id) { d.goal.got(); d.now = d.now === id ? null : d.now; if (id !== 'house') tell(E, id); else tell(E, 'lights'); }
      if (s.busy === 'house' && s.FOLDS.house.d > 0.5) { if (tell(E, s.FOLDS.house.away || !s.FOLDS.house.to ? 'away' : 'house')) s.land = s.t; } if (s.land && s.FOLDS.house.to && s.t > s.land + 5.5) tell(E, 'here'); s.under = Math.max(0, (s.under || 0) - dt);
      const all = s.at >= s.order.length; if (all && !F.state) tell(E, 'mine'); if (F.state && F.state !== 'gone' && F.step(E, dt)) { s.lost('front'); E.rewall(); }
      // Her own front door. It's the last one.
      if (!F.state) { if (!all || !sees(cam, F.x, F.z, 1.5, 0.8)) return false; if (!s.tried) E.offer('KNOCK', () => { knock(E, s, F.knock); }); else E.offer('OPEN THE DOOR', () => { F.pull(E); tell(E, 'knob'); E.offer(null); E.stop(); s.held = true; }, 'KNOCK', () => knock(E, s, F.knock)); return true; }
      if (F.state !== 'gone') { if (s.held && cam.x < F.x + 0.75) cam.x += dt * 0.5; return true; } if (s.held) { s.held = false; E.go(); }
      if (L.left) { const at = s.wall; const near = sees(cam, at.x, at.z, 1.7, 0.8); let p = 0; if (sees(cam, at.x, at.z, 2.6, 0.8) && tell(E, 'paper')) d.goal.set(GOAL[spec.room === 'kitchen' ? 'kitchen' : 'room']); if (near) { E.offer('HOLD TO TEAR IT', () => {}, 'KNOCK', () => knock(E, s, s.knocks.find((k) => k.thing === 'last'))); p = pull(E)(dt); } rip(E, p > 0); const got = L.step(dt, p * 0.62, E.calm); if (got) { snd.play('fairtear', { v: 0.9 }); d.goal.got(); if (!E.calm) E.V.body.kick({ pitch: -0.02, f: 0.02 }); if (!L.left) { rip(E, false); s.open(); s.knocks = s.knocks.filter((k) => k.thing !== 'last'); E.rewall(); tell(E, 'through'); } } return near && !!L.left; }
      L.step(dt, 0, true); return false;
    },
    home(E, s) { const { cam, d } = E; const at = s.hook; d.goal.set(GOAL.hang); if (s.t > 1.5) tell(E, 'home'); const D = s.ports.in.door; if (D.stay && dist(cam, s.ports.in.x, s.ports.in.z) > 2) D.stay = false; if (!sees(cam, at.x, at.z, 1.7, 0.8)) return false; E.offer('HANG UP YOUR JACKET', () => { E.carry(null); snd.play('book', { v: 0.4, rate: 0.7 }); E.end(null, 1300); }, 'KNOCK', () => { const k = facing(cam, s); if (k) knock(E, s, k); }); return true; },
  };
  // They play the same ten seconds of it, and they always stop at the same place. It's on a tape, and she finds that behind the corridor.
  function band(E) { const { d } = E; if (d.off || d.bandAt != null) return; d.bandAt = E.t; d.bands = 0; }
  // Paper that's loose moves in the draft, and she can hear it when she's near.
  const draft = (E) => { const s = E.cur; const at = s.id === 'r0' && !s.cover.state ? s.cover : s.id === 'street' && s.front.state === 'gone' && s.last.left ? s.wall : null; E.d.draft.set({ v: at ? Math.max(0.001, 0.4 * clamp(1.2 - dist(E.cam, at.x, at.z) / 4.5)) : 0.001 }); };
  const music = (E) => {
    const { d } = E; if (d.off || d.bandAt == null || E.t < d.bandAt) return; const s = E.cur; if (!['start', 'r0', 'r1', 'hall', 'art', 'paint'].includes(s.id)) return; const here = s.id === 'paint'; d.bands += 1; d.bandAt = E.t + (here ? 16 : 34); const far = here ? dist(E.cam, DECK.x, DECK.z) : 0;
    d.play = snd.play('fairband', here ? { v: clamp(0.75 - far * 0.06, 0.2, 0.7), pan: clamp(Math.sin(bearing(E.cam, DECK.x, DECK.z)) * 0.7, -0.7, 0.7) } : { v: 0.24, far: 900 }); if (d.bands === 1) tell(E, 'band'); if (d.bands === 3) setTimeout(() => { if (!E.over && !d.off) tell(E, 'again'); }, 10300);
  };
  const ready = Promise.race([Promise.resolve(document.fonts?.load?.('40px "Reenie Beanie"')).catch(() => {}), new Promise((r) => { setTimeout(r, 1200); })]);
  return ready.then(() => maze(io, spec, {
    label: 'A school on the evening before its fair. You can knock on whatever’s in front of you.', start: spec.start || 'start', speed: 1.8, segs, all: ['r0', 'r1', 'hall', 'art', 'paint', 'stairs', 'foyer', 'home', 'street', 'start'].filter((x) => x !== (spec.start || 'start')), from: { x: 0, z: -1.35 },
    begin(E) {
      const q = mesh(); coat(q, 0, 0.34, 0, 0, { sh: 1.1, k: 0.92, kind: 'loop2', fur: true }); Object.assign(E.d, { knocks: 0, shaking: [], goal: goal(E), jacket: E.G.mesh(q) }); E.d.goal.set(GOAL.jacket); drone.set(null, 2); const bed = snd.loop('empty', { v: 0.4 }); E.d.bed = bed; snd.ready('cardknock', 'hollow', 'tape', 'fairband', 'knock', 'open', 'woodcreak', 'writing', 'pageturn', 'fence', 'switch'); E.d.draft = snd.loop('fairflutter', { v: 0.001 }); E.V.onEnd(() => { bed.stop(0.6); E.d.draft.stop(0.3); E.d.rip?.stop(0.2); E.d.play?.(0.3); });
      if (spec.start && order.indexOf(spec.start) > 4) { E.d.got = true; E.d.goal.set(GOAL.home); E.carry([E.d.jacket], { at: [0.34, -0.36, -0.7], k: 0.5, ry: -0.5, rx: 0.1 }); }
    },
    step(E, dt) {
      const s = E.cur; const { d } = E; d.goal.step(dt); talk(E); music(E); draft(E); for (const q of d.shaking) { q.t += dt; shake(q.it, q.t, E.calm); } d.shaking = d.shaking.filter((q) => q.t < 1.5); if (E.t > 1500 && !d.over) { d.over = true; E.end(null, 1300); return; }
      if (s.id !== d.at) { d.at = s.id; d.goal.got(); rip(E, false); if (s.say && !once.has(s.id)) { once.add(s.id); line.push({ at: E.t, t: `~${s.say}` }); } if (['start', 'stairs', 'foyer'].includes(s.id)) tell(E, s.id); }
      if (STEP[s.id](E, s, dt)) return; const k = E.C.walk && facing(E.cam, s); if (k) E.offer('KNOCK', () => knock(E, s, k)); else E.offer(null);
    },
  }));
}

// ───────────────────────── in words ─────────────────────────
// What the rooms look like, for somebody who can't see them.
const LOOKS = {
  ship: 'There’s a pirate ship in the {n} classroom. It’s got wooden struts behind it, and the sea’s painted on something that a refrigerator came in.', jungle: 'The {n} classroom’s a jungle. The trees are taped to the floor, and there’s a tiger that looks more like a dog.', moon: 'The {n} classroom’s the moon. There’s a rocket, and the earth’s hanging from the ceiling on two strings.',
  cafe: 'In the {n} classroom there’s a café with a view of Paris. The cake’s cardboard.', haunted: 'The {n} classroom’s a haunted house. There’s an umbrella with one eye in it, and it’s smiling.',
};
export function fairText(io, spec) {
  const { rooms, loose } = plan(spec.seed); const right = loose > 2; const away = spec.room === 'kitchen'; const find = (key) => recall.find('fair', key);
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const top = h('div'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE FAIR', [top, say, acts])); let end = null; snd.ready('cardknock', 'tape', 'fairband', 'knock', 'woodcreak');
    const aim = (t) => { clear(top); const g = flatGoal(t); if (g) top.append(g); }; const put = (l) => say.append(...l.map((t) => (t[0] === '~' ? flatWhisper(t.slice(1)) : h('p', t)))); const text = (id) => lines(id, away);
    // A place, and what she can do there. acts: [what it says, what comes of it (lines, or a function that gives them back), true when it's how to go on]. Every other one's there once, or as often as it says (times).
    const at = (l, list) => new Promise((next) => { clear(say); clear(acts); put(l); for (const [t, f, on] of list) { const b = btn(t, () => { const got = typeof f === 'function' ? f() : f; if (on) { next(); return; } if (got) put(got); if (f.times > 1) f.times -= 1; else b.remove(); }, { cls: 'pixel' }); acts.append(b); } });
    const knocks = (what, ...l) => () => { thud(what); return l.flat(); }; const go = (t = 'GO ON', f = () => {}) => [t, f, true]; const play = (name, o) => () => { snd.play(name, { v: 0.7, ...o }); };
    const fold = (id, sound, ...more) => at([...text(id), ...more.flat()], [go()]).then(play(sound));
    (async () => {
      aim(GOAL.jacket); end = snd.play('fairband', { v: 0.24, far: 900 });
      await at(['You’re in the corridor upstairs. There are paper flags all the way down it, and three big heads are drying on a table, made out of newspaper and glue.', ...text('start'), ...text('band')], [['KNOCK ON THE WALL', knocks('wall', 'It’s a wall.')], go()]);
      await at([LOOKS[rooms[0]].replace('{n}', 'first'), `~${SAID[rooms[0]]}`, ...text('cover')], [['KNOCK', knocks('card', KNOCK.cover)], go('PULL ON IT', play('fairtear', { take: 1 }))]); await at(text('pencil'), [go('PUSH IT OVER', play('fairfall', { take: 3 }))]); await at(['The top half folds down, and then all of it falls over. There’s a doorway behind it.', ...text('down')], [go()]);
      await at([LOOKS[rooms[1]].replace('{n}', 'second'), `~${SAID[rooms[1]]}`, ...text('mark'), ...text('again')], [['KNOCK ON SOMETHING', knocks('card', 'It’s cardboard.')], go()]);
      await at(['There’s a corridor after that. The first door on the right has tape on its corners.', ...text('hollow'), ...text('evening')], [['KNOCK ON THE DOOR', knocks('card', KNOCK.door, text('door'))], ['KNOCK ON THE WINDOW', knocks('card', KNOCK.evening, text('window'))], go()]);
      let looked = false; const model = () => { find('model'); if (looked) return text('moved'); looked = true; return text('model'); }; model.times = 2;
      await at(['This is the art room. It’s where they’ve been making all of it. Your jacket’s on the hook next to the way out.', ...text('her')], [['TOUCH THE PICTURE', text('wet')], ['LOOK AT THE MODEL', model], go('TAKE YOUR JACKET', play('book', { v: 0.4, rate: 0.7 }))]); aim(GOAL.home);
      await at([...text('got'), 'The next door goes to another corridor, and there’s light coming in through all of the windows.', ...text('paint'), 'You walk five steps, and then you’re standing in front of a wall.'], [go('KNOCK ON IT', () => thud('card'))]);
      let first = ['It’s flat. The rest of the corridor’s painted on it.', ...text('flat')]; for (let tried = 0, side = null; side !== right && tried < 3; tried += 1) { await at([...first, ...text('loose')], [['KNOCK ON THE LEFT', false], ['KNOCK ON THE RIGHT', true]].map(([t, v]) => go(t, () => { thud('card'); side = v; }))); first = ['It’s cardboard, and it’s taped all the way around.']; }
      await at(['It’s cardboard, and it’s only taped on one side.'], [go('PUSH IT', play('fairfold', { take: 1 }))]); await at(['You’re behind the corridor. There’s wood holding it up, and there are sandbags on the wood. A tape recorder’s playing on a box.', ...text('back')], [['TURN IT OFF', () => { end?.(0.05); snd.play('fairbutton', { v: 0.8 }); find('tape'); return text('tape'); }], ['LOOK AT THE BACK OF IT', text('tally')], ['READ THE PAPER', () => { find('paper'); snd.play('pageturn', { v: 0.5 }); return ['There’s a sheet of paper pinned to it.', ...text('exam')]; }], go()]); end?.(0.6);
      await at([...text('stairs'), 'You go down two flights, and you’re on the ground floor.', ...text('put'), 'There’s a picture of some stairs behind you now, and there’s tape on its corners.', ...text('gone')], [['KNOCK ON THE STAIRS', knocks('card', KNOCK.stairs)], go()]);
      await at(['It’s the entrance hall, with the shoe lockers, and it’s very quiet.', ...text('foyer')], [['KNOCK ON THE LOCKERS', knocks('wood', KNOCK.cubby, text('real'))], ['KNOCK ON THE WALL', knocks('wall', 'It’s a real wall.')], go('GO OUTSIDE', play('open'))]);
      await at(['The street’s empty, and the lights are on in the windows. There’s a bicycle parked in front of the school.', ...text('street'), ...text('seam')], [['KNOCK ON THE BICYCLE', knocks('metal', KNOCK.bike)], ['KNOCK ON THE STREETLIGHT', knocks('metal', KNOCK.lamp)], go('WALK HOME', play('fairfold', { take: 0 }))]);
      await fold('bike', 'fairfold'); await fold('lockers', 'fairfold'); await fold('tree', 'fairfold'); await fold('room', 'woodcreak'); await fold('school', 'fairwhump', text('closed')); await fold('lights', 'fairwhump'); await fold(gentle() ? 'away' : 'house', 'fairfall', gentle() ? [] : text('here')); await fold('rest', 'fairflap'); await fold('sky', 'fairflap', text('mine'));
      await at(['You’re in front of your own front door.'], [go('KNOCK', () => thud('card'))]); await at([KNOCK.home, ...text('shell')], [go('OPEN THE DOOR', play('fairtear', { take: 0 }))]); await at(text('knob'), [go('GO ON', play('fairfall', { rate: 0.7 }))]);
      aim(GOAL[away ? 'kitchen' : 'room']); await at(['The front of the house folds up and falls over backwards. There’s a brick wall behind it.', ...text('paper')], [['KNOCK ON THE WALL', knocks('wall', KNOCK.real, text('wall'))], ['KNOCK ON THE PAPER', knocks('paper', KNOCK.last)], go('TEAR OFF A STRIP', play('fairtear', { take: 1 }))]);
      for (const l of ['There’s a strip of floor behind it, and it isn’t painted.', 'There’s the window.']) await at([l], [go('TEAR OFF THE NEXT ONE', play('fairtear', { take: 2 }))]);
      aim(GOAL.hang); await at([...text('through'), ...text('home')], [['KNOCK ON THE WALL', knocks('wall', 'It’s a real wall.')], go('HANG UP YOUR JACKET', play('book', { v: 0.4, rate: 0.7 }))]); clear(io.stage); resolve(null);
    })();
  });
}
