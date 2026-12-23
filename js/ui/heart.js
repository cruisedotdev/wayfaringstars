// The heartbeat quicktime event (engine/heart.js), after the closet minigame in Roblox Doors. A
// heart sits in the middle of the box. Its two halves are the tides: each beat is one half rolling
// in from its side, the first of each pair (lub) the left half from the left, the second (dub) the
// right half from the right, faster and faster for a few seconds, then it stops. Press that side as
// the half lines up with the heart: Q, A or ← for the left; E, D or → for the right (the defaults:
// keys.js); or tap that half of the box. A beat let past, the wrong side, or a press with no beat near is a miss. The clock
// pauses while a modal is open or the tab is hidden.
//
// The first one ever (spec.first) teaches itself. If the career has opening lines (spec.intro), the
// box starts blurred black with one line at a time wobbling over it; a click, Enter or Space moves on.
// Then the first left half and the first right half each stop just short of the heart, the screen
// goes dark but for a light on that half, and a small popup says what to press. Pressing it lands
// the beat; nothing else counts, for or against, until both are done.
import { h, modalOpen, wobbly } from './dom.js';
import { isKey, keyName, keyed } from './keys.js';
import { sfx } from './sfx.js';

const HEIGHT = 132;
const LEAD = 1400;    // ms a tide takes from the edge to the heart
const R = 30;         // the heart at rest: half its width
const LW = 4;         // line width, heart and tides
const ARM_MS = 300;   // presses this early are the click that advanced the last line
const HOLD_MS = 80;    // the tutorial stops each half this long before it lines up
const LIGHT_R = 104;  // the tutorial's light: its radius in px
const LANES = ['heartLeft', 'heartRight'];
const teachText = (lane) => { const k = keyName(LANES[lane]); return `Press ${k ? `${k} or ` : ''}the ${lane ? 'right' : 'left'} side of your screen.`; };
const COL = { line: '#cfcfcf', dim: '#4a4a4a', ghost: '#1c1c1c', fg: '#e8e8e8', hit: '#d4f2cc', miss: '#ffb3a6', heart: '#ffffff' };

// A heart as a path, centered on (x, y), r = half its width. (Vertically centered: the notch at
// y − 0.6r, the point at y + 0.6r… the lobes reach about y − 0.95r.)
const Y0 = 0.12;
function heartPath(g, x, y, r) {
  y += r * Y0;
  g.beginPath();
  g.moveTo(x, y + r * 0.85);
  g.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.95, y - r * 0.95, x, y - r * 0.35);
  g.bezierCurveTo(x + r * 0.95, y - r * 0.95, x + r * 1.25, y + r * 0.05, x, y + r * 0.85);
  g.closePath();
}
// One half of it: lane 0 the left half, 1 the right.
function halfPath(g, x, y, r, lane) {
  y += r * Y0;
  g.beginPath();
  if (lane === 0) {
    g.moveTo(x, y + r * 0.85);
    g.bezierCurveTo(x - r * 1.25, y + r * 0.05, x - r * 0.95, y - r * 0.95, x, y - r * 0.35);
  } else {
    g.moveTo(x, y - r * 0.35);
    g.bezierCurveTo(x + r * 0.95, y - r * 0.95, x + r * 1.25, y + r * 0.05, x, y + r * 0.85);
  }
}

export function heartWidget(spec, stage) {
  const beats = spec.beats.map((b) => ({ ...b, state: null })); // state: 'hit' | 'miss'
  const win = spec.win || 180;
  const ms = spec.ms;
  const canvas = h('canvas.heart-box', { height: HEIGHT, 'aria-hidden': 'true' });
  const count = h('span.heart-count', `0 / ${beats.length}`);
  const res = h('div.heart-res', { role: 'status' });
  const wrap = h('div.heart-wrap', canvas);
  const el = h('div.heart', h('div.heart-cap', spec.caption), wrap, h('div.heart-foot', keyed(h('span.heart-keys'), () => `← ${keyName('heartLeft')}  ·  ${keyName('heartRight')} →`), count), res);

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
  const intro = spec.first ? [...(spec.intro || [])] : [];   // opening lines still to come
  let veil = null;    // the blurred cover while they play
  let lineAt = 0;     // when the line on it came up
  // The first left beat and the first right beat, still to be taught.
  let teach = spec.first ? [0, 1].map((l) => beats.find((b) => b.lane === l)).filter(Boolean) : [];
  let held = null;    // the beat the tutorial is stopped on
  let light = null;   // { dark, pop }: the darkness with a hole in it, and the popup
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
    const span = cx - 24;
    g.clearRect(0, 0, W, HEIGHT);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // The lane, and how far either side of the heart a press still counts.
    g.fillStyle = COL.ghost;
    g.fillRect(16, mid - 1, W - 32, 2);
    const zone = (win / LEAD) * span;
    g.fillStyle = '#141414';
    g.fillRect(cx - zone, 10, zone * 2, HEIGHT - 20);
    g.fillStyle = COL.dim;
    g.font = '12px "DejaVu Sans Mono", monospace';
    g.textAlign = 'left';
    g.fillText(`◂ ${keyName('heartLeft')}`, 16, 18);
    g.textAlign = 'right';
    g.fillText(`${keyName('heartRight')} ▸`, W - 16, 18);
    // Where the halves have to land: the heart at rest, faint.
    heartPath(g, cx, mid, R);
    g.lineWidth = LW;
    g.strokeStyle = COL.ghost;
    g.stroke();
    // The tides: each beat, half a heart rolling in with its wake behind it.
    for (const b of beats) {
      const dt = b.t - now;
      if (dt > LEAD || (b.state && now - b.t > 280)) continue;
      const k = b.state === 'hit' ? 0 : Math.max(-0.25, dt / LEAD);
      const dir = b.lane === 0 ? -1 : 1;
      const x = cx + dir * k * span;
      const col = b.state === 'hit' ? COL.hit : b.state === 'miss' ? COL.miss : COL.fg;
      const fade = b.state ? Math.max(0, 1 - (now - b.t) / 280) : Math.min(1, 1.5 - k);
      g.strokeStyle = col;
      if (!b.state) {
        for (let i = 3; i >= 1; i--) {
          g.globalAlpha = fade * (0.32 - i * 0.08);
          halfPath(g, x + dir * i * 13, mid, R, b.lane);
          g.lineWidth = LW - 0.5;
          g.stroke();
        }
      }
      g.globalAlpha = fade;
      halfPath(g, x, mid, b.state === 'hit' ? R + 3 : R, b.lane);
      g.lineWidth = LW;
      g.stroke();
    }
    g.globalAlpha = 1;
    // The heart: it jumps on each beat and settles.
    const since = now - pulse;
    const beat = since >= 0 && since < 220 ? 1 - since / 220 : 0;
    const r = R + beat * 6;
    heartPath(g, cx, mid, r);
    g.lineWidth = LW;
    g.strokeStyle = flash && now - flash.at < 220 ? (flash.ok ? COL.hit : COL.miss) : COL.line;
    g.globalAlpha = 0.35 + beat * 0.65;
    g.stroke();
    if (beat > 0) { g.globalAlpha = beat * 0.5; g.fillStyle = COL.heart; g.fill(); }
    g.globalAlpha = 1;
  };

  // ── the first time: her lines over the blurred box ──
  const nextLine = () => {
    if (veil && performance.now() - lineAt < ARM_MS) return;
    const text = intro.shift();
    if (text == null) {
      veil.cover.remove();
      veil.adv.remove();
      veil = null;
      el.classList.remove('veiled');
      pulse = -1e9;
      last = 0;
      return;
    }
    if (!veil) {
      veil = { cover: h('div.heart-veil', { role: 'status' }), adv: h('div.adv', 'CONTINUE') };
      wrap.append(veil.cover);
      document.body.append(veil.adv);
      el.classList.add('veiled');
    }
    lineAt = performance.now();
    veil.cover.replaceChildren(h('div.heart-line', { 'aria-label': text }, wobbly(text)));
    sfx.play('narr');
  };

  // ── the first time: stopped on a beat, with a light on it ──
  const aim = () => {
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + canvas.clientLeft + W / 2 + (held.lane === 0 ? -1 : 1) * (HOLD_MS / LEAD) * (W / 2 - 24);
    const y = rect.top + rect.height / 2;
    light.dark.style.setProperty('--x', `${x}px`);
    light.dark.style.setProperty('--y', `${y}px`);
    const pw = light.pop.offsetWidth / 2 + 12;
    light.pop.style.left = `${Math.max(pw, Math.min(window.innerWidth - pw, x))}px`;
    const below = y + LIGHT_R + 10;
    light.pop.style.top = `${below + light.pop.offsetHeight + 12 < window.innerHeight ? below : y - LIGHT_R - 10 - light.pop.offsetHeight}px`;
  };
  const hold = (b) => {
    held = b;
    light = {
      dark: h('div.heart-dark', { 'aria-hidden': 'true', style: { '--lr': `${LIGHT_R}px` } }),
      pop: keyed(h('div.heart-pop', { role: 'alert' }), () => teachText(b.lane)),
    };
    document.body.append(light.dark, light.pop);
    document.body.classList.add('heart-held');
    aim();
  };
  const letGo = () => {
    if (!light) return;
    const { dark, pop } = light;
    pop.remove();
    document.body.classList.remove('heart-held');
    dark.classList.add('out');
    setTimeout(() => dark.remove(), 220);
    light = null;
    held = null;
  };

  const drop = () => {
    over = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('pointerdown', onPoint, true);
    document.removeEventListener('visibilitychange', onVis);
    letGo();
    veil?.adv.remove();
  };
  const finish = () => {
    if (over) return;
    drop();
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
  const tally = () => { count.textContent = `${beats.filter((b) => b.state === 'hit').length} / ${beats.length}`; };
  const press = (lane) => {
    if (over || veil || modalOpen()) return;
    if (teach.length) {
      if (!held || held.lane !== lane) return;
      // It lands dead on.
      held.state = 'hit';
      t = held.t;
      flash = { ok: true, at: t };
      sfx.play('heartHit');
      teach = teach.slice(1);
      letGo();
      tally();
      return;
    }
    if (t < ARM_MS) return;
    const now = t + (last ? Math.min(50, performance.now() - last) : 0);
    // The nearest open beat in reach on the side pressed; failing that, the other side's (a wrong press).
    const near = (want) => {
      let best = null;
      for (const b of beats) {
        if (b.state || (want != null && b.lane !== want)) continue;
        const d = Math.abs(b.t - now);
        if (d <= win && (!best || d < Math.abs(best.t - now))) best = b;
      }
      return best;
    };
    const best = near(lane) || near(null);
    if (best && best.lane === lane) { best.state = 'hit'; sfx.play('heartHit'); flash = { ok: true, at: now }; }
    else if (best) { best.state = 'miss'; misses++; sfx.play('heartMiss'); flash = { ok: false, at: now }; }
    else { stray++; sfx.play('heartMiss'); flash = { ok: false, at: now }; }
    tally();
  };
  const onKey = (e) => {
    const l = LANES.findIndex((id) => isKey(e, id, { loose: true }));
    const lane = l < 0 ? null : l;
    const go = isKey(e, 'advance');
    if (lane == null && !go) return;
    if (modalOpen()) return;
    // The topbar's buttons still take Enter and Space.
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('#topbar button')) return;
    e.preventDefault();
    e.stopPropagation();
    if (veil) { if (!e.repeat && go) nextLine(); return; }
    if (lane != null && !e.repeat) press(lane);
  };
  const onPoint = (e) => {
    if (e.button !== 0 || modalOpen() || e.target.closest('button, a, input, select, textarea')) return;
    // The tutorial says "your screen", so while it's up anywhere on the screen counts.
    if (!veil && !teach.length && !stage.contains(e.target)) return;
    e.stopPropagation();
    if (veil) { nextLine(); return; }
    const rect = canvas.getBoundingClientRect();
    press(e.clientX < rect.left + rect.width / 2 ? 0 : 1);
  };
  const onVis = () => { last = 0; };

  const frame = (now) => {
    if (over) return;
    if (!el.isConnected) { drop(); return; }
    if (veil) {
      // Behind the blur, her heart already going.
      pulse = -(now % 560);
      draw(0);
      raf = requestAnimationFrame(frame);
      return;
    }
    if (last && !held && !modalOpen()) t += Math.min(100, now - last);
    last = now;
    if (teach.length && !held && t >= teach[0].t - HOLD_MS) { t = teach[0].t - HOLD_MS; hold(teach[0]); }
    if (held) aim();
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
    if (intro.length) nextLine();
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onPoint, true);
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);
  };
  return widget;
}
