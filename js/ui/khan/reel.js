// The moving picture in a training tape (Agnes Khan; docs/khan/HORROR3.md): a place in 3D, seen by a camera that
// somebody's holding. gl.js draws it, places.js has the places, and tape.js puts it on the television.
//
//   reel(canvas, spec)   → { start, stop, set }, or null without WebGL
//   BULGE                how far the glass comes out in the middle
import { still } from './shimmer.js';
import { create3d } from './gl.js';
import { textures, dorm, corridor, gate, canteen, home, oneDoor, person } from './places.js';
import { clamp, supported3d } from './view.js';
import { body } from './body.js';

// How far the middle of the television comes out toward you: the picture here, and the words over it in tape.js.
export const BULGE = 0.085;
const REELS = { corridor, gate, canteen, home, door: oneDoor, room: (G) => dorm(G, { gap: false, clock: false, otherBed: 'stripped' }) };
export function reel(canvas, spec) {
  if (!REELS[spec.place] || !supported3d()) return null;
  const G = create3d(canvas, textures, { fine: 0 }); if (!G) return null; // the light on the tape's the way that it's always been
  G.across = 360;
  const P = REELS[spec.place](G); const calm = still(); const cam = { ...P.cam }; const base = P.lights.map((l) => l.i);
  let now = { move: 'still', figure: null, secs: 0, ...spec };
  // A friend and somebody who isn't one look the same. That's what the tape says. One of them's standing nearer.
  const who = person(G, { w: 0.52, h: 1.62, on: false });
  const scene = { items: [...P.items, who], lights: P.lights, env: P.env, cam, hand: null };
  const stand = () => {
    who.on = !!(now.figure && P.girlAt); if (!who.on) return;
    const { x, z } = P.girlAt; if (now.figure === 'friend') { who.face = [x, 0, z]; return; }
    const d = Math.hypot(cam.x - x, cam.z - z) || 1; const k = clamp((d - 1.75) / d, 0, 1); who.face = [x + (cam.x - x) * k, 0, z + (cam.z - z) * k];
  };
  const B = body(cam); let trod = 0; let foot = 0; let lx = cam.x; let lz = cam.z; // whoever's holding the camera
  let raf = 0; let t0 = 0; let at = 0; let last = 0; let alive = false; let from = { x: cam.x, z: cam.z, yaw: cam.yaw };
  const step = (ms) => {
    if (!alive) return;
    if (!canvas.isConnected && at > 0) { R.stop(); return; }
    raf = requestAnimationFrame(step); if (document.hidden) { last = ms; return; }
    const dt = Math.min(0.05, (ms - (last || ms)) / 1000); last = ms; at += dt;
    // Tape runs at twenty-five pictures a second.
    if (ms - t0 < 38) return; const gap = Math.min(0.1, (ms - (t0 || ms)) / 1000); t0 = ms;
    const f = 1 - Math.exp(-at * 1.5); const go = (v) => { const d = Math.hypot(P.end.x - from.x, P.end.z - from.z) || 1; const k = clamp(at * v * f / d, 0, 1); cam.x = from.x + (P.end.x - from.x) * k; cam.z = from.z + (P.end.z - from.z) * k; return k < 1; };
    cam.yaw = from.yaw; cam.y = P.cam.y;
    if (now.move === 'walk') go(1.05); else if (now.move === 'creep') go(0.17); else if (now.move === 'pan') cam.yaw = from.yaw + Math.sin(Math.min(1, at / (now.secs || 9)) * Math.PI * 2) * 0.42;
    cam.pitch = P.cam.pitch; const went = Math.hypot(cam.x - lx, cam.z - lz); [lx, lz] = [cam.x, cam.z]; if (went < 0.5) trod += went; if (trod > 0.6) { trod = 0; foot ^= 1; B.fall({ foot }); }
    B.gait({ phase: trod / 0.6, foot, speed: went < 0.5 && gap ? went / gap : 0 }); B.tick(gap);
    // A tube that's going: never more than three changes in a second.
    const n = Math.floor(at * 2.5); const dip = Math.abs(Math.sin(n * 91.7) * 43758.5) % 1; P.lights.forEach((l, i) => { l.i = base[i] * (i === 0 && !calm && spec.place !== 'gate' && dip > 0.86 ? 0.55 : 1); });
    // The edges of an old tape shake a little, all of the time.
    G.fx.wobble = calm ? 0 : 0.7; G.fx.bulge = BULGE;
    scene.cam = B.pose(); G.frame(scene, ms); spec.drawn?.(canvas);
  };
  const R = {
    start() { if (alive || G.lost) return; alive = true; stand(); G.warm(scene); last = 0; raf = requestAnimationFrame(step); },
    stop() { alive = false; cancelAnimationFrame(raf); G.dispose(); },
    // The same place, a moment later: it carries on from where the camera is.
    set(p) { const m = now.move; now = { ...now, ...p }; if (p.move && p.move !== m) { from = { x: cam.x, z: cam.z, yaw: p.move === 'walk' ? P.cam.yaw : from.yaw }; at = 0.001; } stand(); },
  };
  return R;
}
