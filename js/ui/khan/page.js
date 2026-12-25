// The other nights of Agnes Khan's horror, the ones that are only something to read (docs/khan/HORROR10.md). In about half of them
// one small thing happens, somewhere in the middle, and it's never the same one twice in a row:
//
//   quiet    all of the sound goes, for half a minute or so, and then it's back
//   orders   somebody tells her what to do, two or three times. It's about how she's sitting, and how fast she's reading
//   count    a clock goes down in the corner, and it gets to nothing, and that's all
//
//   page.night(io, n)    begins it. page.stop()    It waits while there's a 3D place, a window or another tab in front of it
import { h, modalOpen } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { overlay } from './nerves.js';

const LINES = [['SIT UP STRAIGHT', 'NOT LIKE THAT'], ['READ THIS PART SLOWLY', 'YOU’RE GOING TOO SLOWLY'], ['DON’T LOOK AT THE DOOR', 'YOU LOOKED AT IT'], ['KEEP YOUR HANDS WHERE THEY CAN BE SEEN', 'BOTH OF THEM'], ['READ THAT LAST PART AGAIN', 'AGAIN'], ['TURN AROUND', 'DON’T TURN AROUND'], ['BREATHE IN', 'NOT YET']];
// From which night, and how often each of them is picked.
const WHAT = [['quiet', 1, 3], ['count', 4, 2], ['orders', 5, 3]]; const NOT = [11, 15];
const rnd = (a, b) => a + Math.random() * (b - a); let last = null; let now = null;

export const page = {
  night(io, n) {
    page.stop(); if (NOT.includes(n) || Math.random() > 0.35 + n * 0.02) return; const gentle = document.body.classList.contains('gentle');
    const list = WHAT.filter(([k, from]) => n >= from && k !== last && !(gentle && k !== 'quiet')).flatMap(([k, , w]) => Array(w).fill(k)); if (!list.length) return; const what = last = list[Math.floor(Math.random() * list.length)];
    const box = h('div.kn-page'); const O = overlay(box); let wait = rnd(14, 110); let on = false; let t = 0; let left = 0; let k = 0; const l = LINES[Math.floor(Math.random() * LINES.length)]; let was = performance.now();
    const back = () => { snd.hush(1, 3); drone.duck(1, 3); };
    const iv = setInterval(() => {
      const at = performance.now(); const dt = Math.min(0.5, (at - was) / 1000); was = at; if (!document.body.classList.contains('khan-horror')) { page.stop(); return; }
      if (document.hidden || modalOpen() || document.querySelector('.k3w, .kn-over, .kh-cut, .kd-dawn')) { box.hidden = true; return; } box.hidden = false; O.step(dt);
      if (!on) { wait -= dt; if (wait > 0) return; on = true; document.getElementById('frame')?.append(box); if (what === 'quiet') { left = rnd(22, 48); snd.hush(0, 0.05); drone.duck(0, 0.05); } else if (what === 'count') { left = rnd(16, 38); O.count(left); left += 4; } else { left = 1e9; t = 0; } return; }
      if (what === 'orders') { t -= dt; if (t <= 0) { if (k >= l.length) { page.stop(); return; } O.order(l[k], 4200); k += 1; t = rnd(6, 21); } return; }
      left -= dt; if (left <= 0) page.stop();
    }, 120);
    now = { stop() { clearInterval(iv); O.stop(); box.remove(); if (what === 'quiet' && on) back(); } };
  },
  stop() { const n = now; now = null; n?.stop(); },
};
