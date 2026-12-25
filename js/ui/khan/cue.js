// A sound that a page of text sets off belongs to that page. It lasts for two lines after the one it came with, and
// then it fades out, and it never goes on into the next scene, or into a window that opens over this one.
//
//   cue.add(stop)   stop(secs) fades it out      cue.line()   another line's come up (webio.js)      cue.stop(secs)
//
// With the text on instant a whole page comes up at once, so a sound always gets this long first (ms).
const LEAST = 1800;
let on = [];
const end = (c, secs) => { clearTimeout(c.timer); on = on.filter((x) => x !== c); c.stop(secs); };
export const cue = {
  add(stop, lines = 3) { if (stop) on.push({ stop, left: lines, at: performance.now(), timer: 0 }); return stop; },
  line() {
    for (const c of [...on]) {
      if (--c.left > 0 || c.timer) continue;
      const wait = c.at + LEAST - performance.now(); if (wait > 0) c.timer = setTimeout(() => end(c, 1.1), wait); else end(c, 1.1);
    }
  },
  stop(secs = 0.5) { for (const c of [...on]) end(c, secs); },
};
