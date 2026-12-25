// Khan, talking to herself (docs/khan/HORROR7.md). In the places that don't make sense there's nobody telling her
// what she's doing. There's only what she whispers, and her breathing.
//
//   whispers(io, V, S) → W     W.say(line), one after the other and each one only once · W.step(now) every frame ·
//                              W.busy · W.stop()     S: view.js sayer
//   flatWhisper(line)          the same thing on a page, for the versions without 3D
import { h } from '../dom.js';
import { snd } from './snd.js';
import { clamp } from './view.js';

export const LONG = (t) => clamp(t.length * 78, 2800, 6600);
export function whispers(io, V, S) {
  const air = snd.loop('breath', { v: 0.0001 }); const said = new Set(); const next = []; let until = 0; let loud = null; let off = false;
  const W = {
    say(...lines) { let any = false; for (const t of lines) if (t && !said.has(t)) { said.add(t); next.push(t); any = true; } return any; },
    has: (t) => said.has(t),
    // Whatever she was going to say next doesn't fit any more.
    drop() { for (const t of next) said.delete(t); next.length = 0; },
    step(now) {
      if (off) return;
      if (next.length && now > until + 450) { const t = next.shift(); until = now + LONG(t); S.say(t, { ms: LONG(t) + 700, cls: 'whisper' }); io.record({ s: 'whisper', t }); }
      const l = now < until; if (l !== loud) { loud = l; air.set({ v: l ? 0.55 : 0.26 }); } // you only notice it when it's quiet
    },
    get busy() { return next.length > 0 || performance.now() < until; },
    stop(secs = 0.8) { if (off) return; off = true; air.stop(secs); },
  };
  V?.onEnd?.(() => W.stop(0.3));
  return W;
}
export const flatWhisper = (t) => h('p.whisper', t);
