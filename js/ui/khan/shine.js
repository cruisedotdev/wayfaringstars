// What comes off of a tape (tape.js). The picture's all dots, and each of the bright ones shines a little on the glass around it. All of them together are what lights the room
// that the television's in (tapenight.js), so it's as bright in there as the tape is, and on the side where it is. There's no light that isn't on the screen.
//
//   shine(lit) → { el, take(canvas) }
//      el: goes over the picture     take: what's on it now, right after it's been drawn
//      lit: { l, r, blue }, and it's written into that: how bright the left and the right half are, from 0 to 1, and whether it's the blue that there is when nothing's on
//   PLAIN(lit, v, blue)    there isn't a picture on, and it's this bright all over
import { h } from '../dom.js';

const [W, H] = [96, 52]; const sheet = (w, hh, often = false) => { const c = h('canvas'); c.width = w; c.height = hh; return [c, c.getContext('2d', often ? { willReadFrequently: true } : undefined)]; };
export const PLAIN = (lit, v, blue = 0) => Object.assign(lit, { l: v, r: v, blue });

export function shine(lit) {
  const el = h('canvas.tape-glow', { 'aria-hidden': 'true' }); el.width = W; el.height = H; const g = el.getContext('2d'); if (!g) return { el, take() {} };
  // It's made smaller by half each time, so that every dot counts, and the smaller ones are soft when they're big again.
  const [[a, A], [b, B], [c, C], [d, D]] = [sheet(W * 2, H * 2), sheet(W, H), sheet(W / 4, H / 4), sheet(W / 4, H / 4, true)]; let n = 0;
  return { el, take(cv) {
    try {
      A.drawImage(cv, 0, 0, W * 2, H * 2); B.drawImage(a, 0, 0, W, H); A.drawImage(b, 0, 0, W / 2, H / 2); C.drawImage(a, 0, 0, W / 2, H / 2, 0, 0, W / 4, H / 4);
      // What's dark stays black: it's multiplied by itself, and only what's bright is left.
      g.globalCompositeOperation = 'copy'; g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.6; g.drawImage(c, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(c, 0, 0, W, H);
      // Reading it back takes longer than drawing it, so that's only done for one in three of them.
      if (n++ % 3) return; D.drawImage(c, 0, 0); const { data, width } = D.getImageData(0, 0, W / 4, H / 4); const s = [0, 0]; for (let i = 0; i < data.length; i += 4) s[(i / 4) % width < width / 2 ? 0 : 1] += data[i + 1]; const all = data.length / 8 * 255; Object.assign(lit, { l: s[0] / all, r: s[1] / all, blue: 0 });
    } catch { /* then it only doesn't shine */ }
  } };
}
