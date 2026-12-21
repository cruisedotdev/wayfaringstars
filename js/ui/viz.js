// A bar visualizer behind a screen (the race themes, ui/racemusic.js; the music cues, ui/score.js):
// thin dark-grey bars, low to high frequencies left to right, rising from the bottom as far as the
// top of the window. Around the windows and text it fades to black, so it never runs behind anything
// you read. Off in calm mode.
//
//   barViz({ area, before, cover, levels, sampleRate, fft, calm, alive }) → { stop() }
//     area        the element the canvas covers (fixed over it, so it stays put while it scrolls)
//     before      the canvas goes into the page just before this element
//     cover()     → the elements to keep the bars away from
//     levels(arr) → fills arr (fft/2 bins, 0–255) and returns true, or false: no bars
//     sampleRate()  the analyser's rate; calm() → true: hidden; alive() → false: it removes itself
const F_LO = 35;
const F_HI = 14000;
const MAX_FRAC = 1;           // how high the bars may reach, as a share of the window's height
const BAR_PX = 13;            // roughly one bar per this many pixels of width
const PAD = 24;               // black margin round the windows and text, px
const FEATHER = 26;           // how soft that margin's edge is, px
const FILL = 'rgba(255,255,255,0.075)';

export function barViz({ area, before, cover, levels, sampleRate, fft = 2048, calm = () => false, alive = () => true, cls = 'race-viz' }) {
  const cv = document.createElement('canvas');
  cv.className = cls;
  cv.setAttribute('aria-hidden', 'true');
  before.parentElement.insertBefore(cv, before);
  const g = cv.getContext('2d');
  const mask = document.createElement('canvas');
  const mg = mask.getContext('2d');
  const bins = new Uint8Array(fft / 2);
  let heights = [];
  let box = { left: 0, top: 0, width: 0, height: 0 };
  let dpr = 1;
  let maskKey = '';
  let stopped = false;

  function place() {
    const r = area.getBoundingClientRect();
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (r.left === box.left && r.top === box.top && r.width === box.width && r.height === box.height && d === dpr) return;
    box = { left: r.left, top: r.top, width: r.width, height: r.height };
    dpr = d;
    Object.assign(cv.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    cv.width = mask.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = mask.height = Math.max(1, Math.round(r.height * dpr));
    maskKey = '';
  }

  // Where the bars may show: everywhere but a soft margin round the windows and text.
  function updateMask() {
    const rects = [...cover()].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
    const key = rects.map((r) => `${r.left | 0},${r.top | 0},${r.width | 0},${r.height | 0}`).join(';') + `|${cv.width}x${cv.height}`;
    if (key === maskKey) return;
    maskKey = key;
    mg.globalCompositeOperation = 'source-over';
    mg.clearRect(0, 0, mask.width, mask.height);
    mg.fillStyle = '#000';
    mg.fillRect(0, 0, mask.width, mask.height);
    // Cut the margins out with blurred shadows: each rect is drawn far off to the left, and only its
    // shadow, shifted back into place, lands on the canvas.
    const off = mask.width + 1000;
    mg.globalCompositeOperation = 'destination-out';
    mg.shadowColor = '#000';
    mg.shadowBlur = FEATHER * dpr;
    mg.shadowOffsetX = off;
    for (const r of rects) {
      const x = (r.left - box.left - PAD) * dpr, y = (r.top - box.top - PAD) * dpr;
      mg.fillRect(x - off, y, (r.width + PAD * 2) * dpr, (r.height + PAD * 2) * dpr);
    }
    mg.shadowBlur = 0;
    mg.shadowOffsetX = 0;
    mg.globalCompositeOperation = 'source-over';
  }

  // One bar's level from the spectrum: the loudest bin in its band, or for the narrow bass bands
  // (narrower than a bin), the value between the two nearest bins.
  function level(i, n, binHz) {
    const lo = F_LO * (F_HI / F_LO) ** (i / n);
    const hi = F_LO * (F_HI / F_LO) ** ((i + 1) / n);
    if (hi - lo < binHz * 1.5) {
      const k = (lo + hi) / 2 / binHz;
      const k0 = Math.floor(k), t = k - k0;
      return (bins[k0] || 0) * (1 - t) + (bins[k0 + 1] || 0) * t;
    }
    let v = 0;
    for (let k = Math.floor(lo / binHz); k <= Math.ceil(hi / binHz) && k < bins.length; k++) v = Math.max(v, bins[k]);
    return v;
  }

  const frame = () => {
    if (stopped) return;
    if (!alive() || !area.isConnected) { stop(); return; }
    requestAnimationFrame(frame);
    if (calm()) { cv.style.display = 'none'; return; }
    cv.style.display = '';
    place();
    updateMask();
    const W = cv.width, H = cv.height;
    const n = Math.max(48, Math.min(160, Math.floor(box.width / BAR_PX)));
    if (heights.length !== n) heights = new Array(n).fill(0);
    const playing = levels(bins);
    const binHz = sampleRate() / fft;
    const maxH = Math.min(H, MAX_FRAC * window.innerHeight * dpr);
    const step = W / n;
    const gap = Math.max(1, Math.round(step * 0.22));
    g.clearRect(0, 0, W, H);
    g.fillStyle = FILL;
    for (let i = 0; i < n; i++) {
      // Highs carry less energy; lift them a little so the right side moves too.
      const target = playing ? Math.min(1, ((level(i, n, binHz) / 255) ** 1.7) * (1 + 0.6 * (i / n))) : 0;
      const cur = heights[i];
      heights[i] = target > cur ? cur + (target - cur) * 0.55 : Math.max(target, cur - 0.018);
      const bh = Math.round(heights[i] * maxH);
      if (bh > 0) g.fillRect(Math.round(i * step), H - bh, Math.max(1, Math.round(step) - gap), bh);
    }
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = 'source-over';
  };
  function stop() { stopped = true; cv.remove(); }
  requestAnimationFrame(frame);
  return { stop, el: cv };
}
