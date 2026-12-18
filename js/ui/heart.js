// The heartbeat quicktime event (engine/heart.js), after the closet minigame in Roblox Doors. A
// heart sits in the middle of the box; beats slide in to it, the first of each pair (lub) from the
// left and the second (dub) from the right, faster and faster for a few seconds, then it stops.
// Press the side a beat comes from as it reaches the heart: Q, A or ← for the left; E, D or → for
// the right; or tap that half of the box. A beat let past, the wrong side, or a press with no beat
// near is a miss. The clock pauses while a modal is open or the tab is hidden.
import { h, modalOpen } from './dom.js';
import { sfx } from './sfx.js';

const HEIGHT = 120;
const LEAD = 1300;    // ms a beat takes from the edge to the heart
const ARM_MS = 300;   // presses this early are the click that advanced the last line
const COL = { line: '#cfcfcf', dim: '#4a4a4a', ghost: '#1c1c1c', fg: '#e8e8e8', hit: '#d4f2cc', miss: '#ffb3a6', heart: '#ffffff' };
const LEFT = new Set(['q', 'a', 'arrowleft']);
const RIGHT = new Set(['e', 'd', 'arrowright']);

// A heart as a path, centered on (x, y), r = half its width.
function heartPath(g, x, y, r) {
  g.beginPath();
  g.moveTo(x, y + r * 0.85);
  g.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.95, y - r * 0.95, x, y - r * 0.35);
  g.bezierCurveTo(x + r * 0.95, y - r * 0.95, x + r * 1.25, y + r * 0.05, x, y + r * 0.85);
  g.closePath();
}

export function heartWidget(spec, stage) {
  const beats = spec.beats.map((b) => ({ ...b, state: null })); // state: 'hit' | 'miss'
  const win = spec.win || 130;
  const ms = spec.ms;
  const canvas = h('canvas.heart-box', { height: HEIGHT, 'aria-hidden': 'true' });
  const count = h('span.heart-count', `0 / ${beats.length}`);
  const res = h('div.heart-res', { role: 'status' });
  const hint = spec.first
    ? 'Your heart beats in pairs. Press ← (or Q) as a beat reaches the heart from the left, → (or E) as one comes from the right. Or tap that side. Keep to the beat. Mashing counts against you.'
    : '← Q  ·  E →';
  const el = h('div.heart', h('div.heart-cap', spec.caption), canvas, h('div.heart-foot', h('span.heart-keys', hint), count), res);

  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  let t = 0;
  let last = 0;
  let raf = 0;
  let over = false;
  let misses = 0;
  let stray = 0;
  let played = 0;     // beats whose sound has played
  let flash = null;   // { side, ok, at }
  let pulse = -1e9;   // time of the last beat sound
  const widget = { el, promise, label: '', tone: '' };

  const g = canvas.getContext('2d');
  let W = 600;
  const fit = () => {
    const dpr = window.devicePixelRatio || 1;
    W = Math.max(240, canvas.clientWidth || el.clientWidth || 600);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(HEIGHT * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (now) => {
    const mid = HEIGHT / 2;
    const cx = W / 2;
    g.clearRect(0, 0, W, HEIGHT);
    // The two lanes, and the hit zone either side of the heart.
    g.fillStyle = COL.ghost;
    g.fillRect(16, mid, W - 32, 1);
    const zone = Math.max(14, (win / LEAD) * (cx - 40));
    g.strokeStyle = COL.dim;
    g.lineWidth = 1;
    g.strokeRect(Math.round(cx - 34 - zone) + 0.5, mid - 22.5, Math.round(zone), 45);
    g.strokeRect(Math.round(cx + 34) + 0.5, mid - 22.5, Math.round(zone), 45);
    g.fillStyle = COL.dim;
    g.font = '12px "DejaVu Sans Mono", monospace';
    g.textAlign = 'left';
    g.fillText('◂ Q', 16, 18);
    g.textAlign = 'right';
    g.fillText('E ▸', W - 16, 18);
    // The beats.
    for (const b of beats) {
      const dt = b.t - now;
      if (dt > LEAD || (b.state && now - b.t > 260)) continue;
      const k = Math.max(-0.2, dt / LEAD);
      const span = cx - 40;
      const x = b.lane === 0 ? cx - 34 - k * span : cx + 34 + k * span;
      const col = b.state === 'hit' ? COL.hit : b.state === 'miss' ? COL.miss : COL.fg;
      g.globalAlpha = b.state ? Math.max(0, 1 - (now - b.t) / 260) : Math.min(1, 1.4 - k);
      g.fillStyle = col;
      const bh = b.lane === 0 ? 34 : 26;
      g.fillRect(Math.round(x) - 2, mid - bh / 2, 4, bh);
    }
    g.globalAlpha = 1;
    // The heart: it jumps on each beat and settles.
    const since = now - pulse;
    const beat = since >= 0 && since < 220 ? 1 - since / 220 : 0;
    const r = 22 + beat * 7;
    heartPath(g, cx, mid, r);
    g.lineWidth = 2;
    g.strokeStyle = flash && now - flash.at < 220 ? (flash.ok ? COL.hit : COL.miss) : COL.line;
    g.stroke();
    if (beat > 0) { g.globalAlpha = beat * 0.55; g.fillStyle = COL.heart; g.fill(); g.globalAlpha = 1; }
  };

  const finish = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey, true);
    stage.removeEventListener('pointerdown', onPoint, true);
    document.removeEventListener('visibilitychange', onVis);
    for (const b of beats) if (!b.state) { b.state = 'miss'; misses++; }
    const total = Math.min(beats.length, misses + stray);
    sfx.play(total ? 'heartStop' : 'heartClean');
    widget.misses = total;
    widget.label = total ? `${total} MISSED` : 'STEADY';
    widget.tone = total ? 'down' : 'up';
    draw(ms);
    el.classList.add('done', total ? 't-miss' : 't-clean');
    res.textContent = widget.label;
    resolve({ misses: total });
  };
  const press = (lane) => {
    if (over || t < ARM_MS || modalOpen()) return;
    const now = t + (last ? Math.min(50, performance.now() - last) : 0);
    // The nearest open beat in reach, either side.
    let best = null;
    for (const b of beats) {
      if (b.state) continue;
      const d = Math.abs(b.t - now);
      if (d <= win && (!best || d < Math.abs(best.t - now))) best = b;
    }
    if (best && best.lane === lane) { best.state = 'hit'; sfx.play('heartHit'); flash = { ok: true, at: now }; }
    else if (best) { best.state = 'miss'; misses++; sfx.play('heartMiss'); flash = { ok: false, at: now }; }
    else { stray++; sfx.play('heartMiss'); flash = { ok: false, at: now }; }
    count.textContent = `${beats.filter((b) => b.state === 'hit').length} / ${beats.length}`;
  };
  const onKey = (e) => {
    const k = e.key.toLowerCase();
    const lane = LEFT.has(k) ? 0 : RIGHT.has(k) ? 1 : null;
    if (lane == null && k !== ' ' && k !== 'enter') return;
    if (modalOpen()) return;
    e.preventDefault();
    e.stopPropagation();
    if (lane != null && !e.repeat) press(lane);
  };
  const onPoint = (e) => {
    if (e.button !== 0 || e.target.closest('button, a, input, select, textarea')) return;
    e.stopPropagation();
    const rect = canvas.getBoundingClientRect();
    press(e.clientX < rect.left + rect.width / 2 ? 0 : 1);
  };
  const onVis = () => { last = 0; };

  const frame = (now) => {
    if (over) return;
    if (last && !modalOpen()) t += Math.min(100, now - last);
    last = now;
    // The sound of each beat as it lands, and beats let past.
    while (played < beats.length && beats[played].t <= t) {
      sfx.play(beats[played].lane === 0 ? 'heartLub' : 'heartDub', { gap: 0 });
      pulse = beats[played].t;
      played++;
    }
    for (const b of beats) if (!b.state && t - b.t > win) { b.state = 'miss'; misses++; flash = { ok: false, at: t }; }
    if (t >= ms) { finish(); return; }
    draw(t);
    raf = requestAnimationFrame(frame);
  };

  widget.start = () => {
    fit();
    draw(0);
    document.addEventListener('keydown', onKey, true);
    stage.addEventListener('pointerdown', onPoint, true);
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);
  };
  return widget;
}
