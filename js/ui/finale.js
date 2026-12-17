// The World No.1 finale: shown before the ending screen when a career closes at the top.
// White on black, like everything else: the board with you climbing to the top of it, the road
// there as a line of ranks, the numbers, the five you had to beat, and where everyone ended up.
import { h, clear, win, btn } from './dom.js';
import { shootingStars } from './screens.js';
import { grade } from '../engine/tables.js';
import { evalCond } from '../engine/conditions.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function summitFinale(io, sm) {
  const game = io.game;
  const app = io.app;
  const stage = io.stage;
  const calm = !!app.settings?.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const pace = (ms) => (calm ? Promise.resolve() : wait(ms));
  // The board says it all: drop the rank toasts still queued or on screen from the last turn.
  game.state.notices?.splice(0);
  document.getElementById('toasts')?.replaceChildren();
  clear(stage);
  const sky = h('div.meteors.finale-sky', { 'aria-hidden': 'true' });
  const body = h('div.finale-body');
  const root = h('div.finale', sky, body);
  stage.append(root);
  stage.scrollTop = 0;
  shootingStars(sky, app, 350);

  const show = async (el, ms = 500) => {
    el.classList.add('reveal');
    body.append(el);
    await pace(30);
    el.classList.add('in');
    await pace(ms);
  };

  const s = game.state;
  await show(h('div.finale-head',
    h('div.dim.kicker', `WORLD RANKINGS · ${sm.summitAt || s.time.year}`),
    h('div.no1.pixel', 'No.1'),
    h('div.who', sm.name),
    (() => { const t = game.path.summitTagline ? pick(game, game.path.summitTagline) : ''; return t ? h('div.dim.tag', t) : null; })()), 900);

  await show(board(game, sm, calm), 1400);
  if ((sm.rankHist || []).length > 1) await show(road(game, sm), 1100);
  await show(numbers(sm, calm), 900);
  if (sm.stars?.length) await show(fiveView(game, sm), 900);
  if (sm.startStats) await show(growth(game, sm), 700);
  const lines = epilogue(game);
  if (lines.length) await show(win('WHERE THEY ARE NOW', h('div.epi', lines.map((l) => h('p', l.who ? h('span', { style: { color: game.content.cast[l.who]?.color } }, `${game.content.cast[l.who]?.short || l.who} `) : null, l.text)))), 600);

  await new Promise((resolve) => {
    body.append(h('div.row.finale-go', btn('CONTINUE', () => resolve(), { cls: 'pixel on' })));
  });
}

function pick(game, list) {
  const ctx = game.ctx();
  const ok = [].concat(list).filter((x) => typeof x === 'string' || !x.when || evalCond(x.when, ctx));
  const x = ok[0];
  return typeof x === 'string' ? x : x?.text || '';
}

// The final board: everyone in their place, and your row rising from where you started this
// year to the top.
function board(game, sm, calm) {
  const rows = (sm.top || []).slice(0, 6);
  const el = win('THE BOARD', h('div.fboard', rows.map((r) => {
    const c = r.player ? null : game.content.cast[r.id];
    return h(`div.rank-row.frow${r.player ? '.me' : ''}`,
      h('span.p', r.rank),
      h('span', { style: { color: c?.color } }, r.name),
      h('span.p', r.pts));
  })));
  if (!calm) {
    const me = el.querySelector('.frow.me');
    if (me) {
      const from = Math.min(rows.length - 1, 5);
      me.style.setProperty('--from', `${from * 100}%`);
      me.classList.add('climb');
    }
  }
  return el;
}

// The road: world rank month by month, on a log scale (No.1 at the top), with the G1 wins on it.
function road(game, sm) {
  const pts = sm.rankHist.slice();
  const last = pts[pts.length - 1];
  if (last[1] !== 1) pts.push([last[0] + 1, 1, last[2], last[3]]);
  const t0 = pts[0][0], t1 = pts[pts.length - 1][0];
  const worst = Math.max(...pts.map((p) => p[1]), 10);
  const W = 640, H = 220, pad = 34;
  const x = (t) => pad + ((t - t0) / Math.max(1, t1 - t0)) * (W - pad * 2);
  const y = (r) => pad + (Math.log(r) / Math.log(worst)) * (H - pad * 2);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ');
  const years = [];
  for (const p of pts) if (!years.find((q) => q[2] === p[2])) years.push(p);
  const ticks = years.map((p) => `<line x1="${x(p[0])}" y1="${pad}" x2="${x(p[0])}" y2="${H - pad}" class="grid"/><text x="${x(p[0]) + 3}" y="${H - pad + 14}" class="lbl">${p[2]}</text>`).join('');
  const rankTicks = [1, 10, 100, 1000].filter((r) => r <= worst).map((r) => `<text x="4" y="${y(r) + 4}" class="lbl">#${r}</text>`).join('');
  const g1 = game.state.career.races.filter((r) => r.grade === 'G1' && r.place === 1 && r.abs >= t0);
  const dots = g1.map((r) => {
    const near = pts.reduce((a, p) => (Math.abs(p[0] - r.abs) < Math.abs(a[0] - r.abs) ? p : a), pts[0]);
    return `<circle cx="${x(r.abs)}" cy="${y(near[1])}" r="3.5" class="g1"><title>${esc(r.name)} ${r.year}</title></circle>`;
  }).join('');
  const svg = `<svg viewBox="0 0 ${W} ${H}" class="road" role="img" aria-label="World rank over time">${ticks}${rankTicks}<path d="${d}" class="line" pathLength="1"/>${dots}<text x="${x(t1) - 4}" y="${y(1) - 8}" class="top" text-anchor="end">No.1</text></svg>`;
  return win('THE ROAD', [h('div', { html: svg }), h('div.dim', { style: { fontSize: '12px' } }, 'World rank, month by month. Dots are G1 wins.')]);
}

function numbers(sm, calm) {
  const items = [
    ['STARTS', sm.starts], ['WINS', sm.wins], ['G1', sm.g1], ['ABROAD', sm.intlWins ?? 0], ['SEASONS', sm.years],
  ];
  const el = h('div.fnums', items.map(([k, v]) => h('div.fnum', h('div.pixel.v', { 'data-v': v }, calm ? String(v) : '0'), h('div.dim.k', k))));
  if (!calm) {
    const t0 = performance.now();
    const tick = () => {
      const f = Math.min(1, (performance.now() - t0) / 1200);
      el.querySelectorAll('.v').forEach((n) => { n.textContent = String(Math.round(Number(n.dataset.v) * (1 - (1 - f) ** 3))); });
      if (f < 1 && el.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  return el;
}

function fiveView(game, sm) {
  return win('THE FIVE', h('div.ffive', sm.stars.map((st) => {
    const c = game.content.cast[st.id];
    const line = epilogue(game, st.id)[0];
    return h('div.fstar',
      h('div', h('span.dim', `#${st.rank} `), h('b', { style: { color: c?.color } }, st.name)),
      h('div.dim', `Beaten ×${st.beaten} · lost to her ×${st.lost}`),
      line ? h('div.fline', line.text) : null);
  })));
}

function growth(game, sm) {
  return win('FROM THE FIRST DAY', h('div.fgrow', game.content.stats.map((st) => {
    const a = sm.startStats[st.id] ?? 0, b = sm.stats[st.id] ?? 0;
    return h('div.fg',
      h('span.dim', st.short),
      h('span.fbar', h('span.was', { style: { width: `${(a / 1000) * 100}%` } }), h('span.now', { style: { left: `${(a / 1000) * 100}%`, width: `${(Math.max(0, b - a) / 1000) * 100}%` } })),
      h('span', h('span.dim', `${grade(game.content, a)} → `), h('b', grade(game.content, b)), h('span.dim', ` ${Math.round(b)}`)));
  })));
}

// Epilogue lines from the path (`path.epilogue`: [{ who, when, text }]); with `who`, only hers.
function epilogue(game, who) {
  const ctx = game.ctx();
  const out = [];
  const seen = new Set();
  for (const e of game.path.epilogue || []) {
    if (who && e.who !== who) continue;
    if (!who && game.content.cast[e.who]?.racer?.star) continue; // the five have their own window
    if (seen.has(e.who)) continue;
    if (e.when && !evalCond(e.when, ctx)) continue;
    seen.add(e.who);
    out.push(e);
  }
  return out;
}

function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
