// Out-of-game screens: title, path select, load, import, codex, settings, about.
import { h, clear, win, btn, modal, confirmBox, alertBox, toast } from './dom.js';
import { SLOTS, slotMeta, deleteSlot, unpack, codex, saveSettings, applySettings } from './store.js';

// ── title: a drifting glyph nebula, white on black ──
// Density levels, each with a few glyph variants so the cloud has texture (picked per cell, stable).
const LEVELS = [[' '], ['·', '.', '˙'], [':', '·', ';'], ['-', '~', ':', '÷'], ['+', '=', '¬', '«'], ['*', 'x', '¤', '±'], ['#', '%', '&', '§'], ['░', '@', '▪'], ['▒', '░'], ['▓', '▒']];
function hash2(x, y, seed) {
  let n = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, seed) {
  let s = 0, amp = 0.55, f = 1;
  for (let o = 0; o < 4; o++) { s += amp * vnoise(x * f, y * f, seed + o * 17); amp *= 0.5; f *= 2.03; }
  return s;
}

export function titleScreen(app) {
  const stage = document.getElementById('stage');
  clear(stage);
  document.getElementById('topbar').replaceChildren();
  const sky = h('div.sky', { 'aria-hidden': 'true' });
  const hasSave = !!app.lastSlot();
  const menu = h('nav.menu',
    hasSave ? btn('CONTINUE', () => app.continueLast(), { cls: 'pixel' }) : null,
    btn('NEW GAME', () => pathSelect(app), { cls: 'pixel' }),
    btn('LOAD', () => loadScreen(app), { cls: 'pixel' }),
    btn('IMPORT', () => importScreen(app), { cls: 'pixel' }),
    btn('CODEX', () => app.openCodex(), { cls: 'pixel' }),
    btn('OPTIONS', () => app.openSettings(), { cls: 'pixel' }),
    btn('ABOUT', () => aboutScreen(app), { cls: 'pixel' }));
  stage.append(h('div.title', sky,
    h('div.fineprint', h('span', 'A non-profit fan work, by Soup. Not affiliated with any company or game. Contains mature themes.'), h('span', `v0.1 demo · build ${app.build}`)),
    h('div.logo', h('h1', 'WAYFARING', h('br'), 'STARS'), h('div.tagline', '')),
    h('div.meteors', { 'aria-hidden': 'true' }),
    menu));
  shootingStars(stage.querySelector('.meteors'), app);

  // Animate the nebula at a low frame rate; stop when the title is gone.
  const seed = Math.floor(Math.random() * 1000);
  let t = 0;
  const stars = [];
  const draw = () => {
    if (!sky.isConnected) return;
    const cw = 7.8, ch = 13;
    const cols = Math.ceil(sky.clientWidth / cw) + 1;
    const rows = Math.ceil(sky.clientHeight / ch) + 1;
    if (stars.length !== rows * cols) {
      stars.length = 0;
      for (let i = 0; i < rows * cols; i++) stars.push(Math.random());
    }
    const frag = [];
    for (let y = 0; y < rows; y++) {
      let line = '';
      let cls = null;
      const runs = [];
      for (let x = 0; x < cols; x++) {
        // A diagonal band of cloud, denser in the upper right — like light through haze.
        const nx = x / 15 + t * 0.01, ny = y / 7.5;
        let d = fbm(nx, ny, seed);
        const band = Math.exp(-(((x / cols) - (y / rows) * 0.55 - 0.38) ** 2) / 0.05);
        d = d * (0.35 + band * 0.95) - 0.12;
        const st = stars[y * cols + x];
        const lv = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(d * LEVELS.length * 1.05)));
        const vars = LEVELS[lv];
        let c = vars[Math.floor(st * 997) % vars.length];
        if (lv === 0 && st > 0.994) c = st > 0.9993 ? '*' : (Math.sin(t * 0.3 + st * 500) > 0.6 ? '+' : '·');
        const k = lv === 0 ? (c === ' ' ? 'b' : null) : lv <= 2 ? 'b' : lv <= 4 ? 'a' : null;
        if (k !== cls) { if (line) runs.push([cls, line]); line = ''; cls = k; }
        line += c;
      }
      runs.push([cls, line]);
      for (const [k, raw] of runs) {
        const txt = raw.replace(/&/g, '&').replace(/</g, '<');
        frag.push(k ? `<span class="${k}">${txt}</span>` : txt);
      }
      frag.push('\n');
    }
    sky.innerHTML = frag.join('');
    t += 1;
  };
  draw();
  const iv = setInterval(() => { if (!sky.isConnected) { clearInterval(iv); return; } if (!document.hidden && !app.settings.calm) draw(); }, 160);
}

// Shooting stars: a dotted streak every second or two, mostly drifting right to left and down.
// Off in calm mode and for prefers-reduced-motion.
export function shootingStars(layer, app, every = 600) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const spawn = () => {
    if (!layer.isConnected) return;
    if (!document.hidden && !app.settings.calm && !reduce) launchMeteor(layer);
    setTimeout(spawn, every + Math.random() * every * 3.3);
  };
  setTimeout(spawn, 300);
}

function launchMeteor(layer) {
  const W = layer.clientWidth, H = layer.clientHeight;
  if (!W || !H) return;
  const dir = Math.random() < 0.8 ? -1 : 1;
  const ang = (14 + Math.random() * 26) * (Math.PI / 180);
  const dist = (0.3 + Math.random() * 0.45) * Math.hypot(W, H);
  const len = 90 + Math.random() * 150;
  const x0 = dir < 0 ? W * (0.3 + Math.random() * 0.8) : W * (-0.1 + Math.random() * 0.6);
  const y0 = H * (-0.05 + Math.random() * 0.5);
  const deg = Math.atan2(Math.sin(ang), Math.cos(ang) * dir) * (180 / Math.PI);
  const m = h('span.meteor', { style: { left: `${x0}px`, top: `${y0}px`, width: `${len}px` } });
  if (Math.random() < 0.25) m.classList.add('bright');
  layer.append(m);
  const anim = m.animate([
    { transform: `rotate(${deg}deg) translateX(${-len}px)`, opacity: 0 },
    { opacity: 1, offset: 0.12 },
    { opacity: 0.9, offset: 0.7 },
    { transform: `rotate(${deg}deg) translateX(${dist}px)`, opacity: 0 },
  ], { duration: 650 + Math.random() * 900, easing: 'cubic-bezier(.25,.1,.55,1)' });
  anim.onfinish = () => m.remove();
  anim.oncancel = () => m.remove();
}

// ── path select ──
export function pathSelect(app) {
  const stage = document.getElementById('stage');
  clear(stage);
  const C = app.content;
  stage.append(h('div.page',
    h('div.row', btn('← BACK', () => titleScreen(app), { cls: 'small' })),
    h('h2', 'CHOOSE A STAR'),
    h('p.lede', 'Each path follows one character from the Wayfaring Stars AU through her own story, with her own starting stats and endings. More paths are on the way.'),
    h('div.paths', C.pathList.map((p) => {
      if (p.sealed) {
        return win('SEALED', [h('div.pname', p.name), h('div.ptitle', p.title), h('div', { style: { marginTop: 'auto' } }, 'Coming in a later chapter.')], { cls: 'pathcard sealed' });
      }
      const full = C.paths[p.id];
      const seen = Object.keys(codex()[p.id] || {}).length;
      return win(C.houses[full.house]?.short?.toUpperCase() || 'PATH', [
        h('div.pname', full.name),
        h('div.ptitle', full.title),
        full.blurb.slice(0, 2).map((b) => h('p', { style: { margin: '4px 0', fontSize: '13px' } }, b)),
        h('dl.dossier', (full.dossier || []).map(([k, v]) => [h('dt', k), h('dd', v)])),
        h('div.dim', { style: { fontSize: '12px' } }, `Endings found: ${seen} / ${full.endings.length}`),
      ], { cls: 'pathcard', attrs: { tabindex: 0, role: 'button', onclick: () => pathDetail(app, full), onkeydown: (e) => { if (e.key === 'Enter') pathDetail(app, full); } } });
    }))));
}

async function pathDetail(app, p) {
  const go = await modal((close) => win(p.name.toUpperCase(), [
    h('div.dim', { style: { fontStyle: 'italic' } }, p.title),
    p.blurb.map((b) => h('p', b)),
    p.warning ? win('CONTENT NOTE', h('p', { style: { margin: 0 } }, p.warning, ' Romance is non-explicit. Some scenes are intense, but nothing is graphic.'), { cls: 'dashed' }) : null,
    h('div.actions', btn('Back', () => close(false)), btn('BEGIN', () => close(true), { cls: 'on pixel' })),
  ]));
  if (!go) return;
  const slot = await pickSlot(app, 'Start in which slot?');
  if (slot) app.startNew(p.id, slot);
}

export async function pickSlot(app, title) {
  const meta = slotMeta();
  return modal((close) => win('SAVE SLOT', [
    h('p.dim', title),
    h('div.opt-list', Array.from({ length: SLOTS }, (_, i) => i + 1).map((n) => {
      const m = meta[n];
      return h('button.btn.opt', { type: 'button', onclick: async () => {
        if (m && !(await confirmBox('OVERWRITE', `Slot ${n} holds ${m.name} (${m.label}). Overwrite it?`, 'Overwrite'))) return;
        close(n);
      } }, h('span.o1', `SLOT ${n}`), h('span.oR.dim', m ? new Date(m.updated).toLocaleDateString() : 'empty'), h('span.o2', m ? `${m.name} · ${m.label}${m.ended ? ' · ENDED' : ''}` : '—'));
    })),
    h('div.actions', btn('Cancel', () => close(null))),
  ]));
}

// ── load ──
export function loadScreen(app) {
  const stage = document.getElementById('stage');
  clear(stage);
  const meta = slotMeta();
  stage.append(h('div.page',
    h('div.row', btn('← BACK', () => titleScreen(app), { cls: 'small' })),
    h('h2', 'LOAD'),
    h('div.stack', Array.from({ length: SLOTS }, (_, i) => i + 1).map((n) => {
      const m = meta[n];
      return win(`SLOT ${n}`, m ? [
        h('div.row', h('span.grow', h('b', m.name), h('span.dim', ` · ${m.label}${m.ended ? ' · ENDED' : ''}`)), h('span.dim', new Date(m.updated).toLocaleString())),
        h('div.row', { style: { marginTop: '8px', justifyContent: 'flex-end' } },
          btn('Delete', async () => { if (await confirmBox('DELETE', `Delete slot ${n} (${m.name})? This cannot be undone.`, 'Delete')) { deleteSlot(n); loadScreen(app); } }, { cls: 'small' }),
          m.ended ? null : btn('LOAD', () => app.continueSlot(n), { cls: 'on' })),
      ] : h('span.dim', 'Empty.'));
    }))));
}

// ── import ──
async function importScreen(app) {
  const ta = h('textarea', { placeholder: 'Paste a WS1:… export code here' });
  const file = h('input', { type: 'file', accept: '.wfs,.txt', onchange: async (e) => { const f = e.target.files[0]; if (f) ta.value = await f.text(); } });
  const code = await modal((close) => win('IMPORT', [
    h('p.dim', 'Paste an export code, or choose a .wfs file.'),
    ta, h('div', { style: { marginTop: '8px' } }, file),
    h('div.actions', btn('Cancel', () => close(null)), btn('Import', () => close(ta.value), { cls: 'on' })),
  ]));
  if (!code) return;
  let state;
  try {
    state = await unpack(code);
    if (!state || !state.pathId || !state.time) throw new Error('Not a Wayfaring Stars save.');
    if (!app.content.paths[state.pathId]) throw new Error(`This save is for a path this build doesn’t have (${state.pathId}).`);
  } catch (e) {
    await alertBox('IMPORT FAILED', e.message);
    return;
  }
  const slot = await pickSlot(app, `Import ${state.name} into which slot?`);
  if (!slot) return;
  await app.importState(state, slot);
}

// ── codex ──
export function codexScreen(app) {
  const C = app.content;
  const seen = codex();
  return modal((close) => win('CODEX · ENDINGS', [
    C.pathList.filter((p) => !p.sealed).map((p) => {
      const full = C.paths[p.id];
      const got = seen[p.id] || {};
      return h('div', h('h3.pixel', { style: { fontWeight: 'normal', fontSize: '26px', margin: '8px 0 4px' } }, `${full.name} · ${Object.keys(got).length}/${full.endings.length}`),
        h('div.codex-grid', full.endings.map((e) => {
          const g = got[e.id];
          return g ? win(e.tier, [h('div.pixel.hi', { style: { fontSize: '22px' } }, e.title), h('div.dim', { style: { fontSize: '12px' } }, `Reached ${g.count}×`)])
            : win('???', h('div.faint', 'Not yet found.'), { cls: 'locked' });
        })));
    }),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
}

// ── settings ──
export function settingsScreen(app) {
  const s = app.settings;
  const opt = (key, values) => h('div.opts', values.map(([v, label]) => {
    const b = btn(label, () => { s[key] = v; saveSettings(s); applySettings(s); b.parentElement.querySelectorAll('.btn').forEach((x) => x.classList.toggle('on', x === b)); if (app.io && key === 'textMode') app.io.auto = v === 'auto'; }, { cls: `small${s[key] === v ? ' on' : ''}` });
    return b;
  }));
  return modal((close) => win('OPTIONS', [
    h('div.setting', h('span', 'Story text'), opt('textMode', [['click', 'Click per line'], ['auto', 'Auto-advance'], ['instant', 'Instant (choices only)']])),
    h('div.setting', h('span', 'Auto speed'), opt('autoDelay', [[2200, 'Slow'], [1400, 'Normal'], [800, 'Fast']])),
    h('div.setting', h('span', 'Story size'), opt('storySize', [[16, 'S'], [19, 'M'], [22, 'L'], [26, 'XL']])),
    h('div.setting', h('span', 'Scanlines'), opt('crt', [[true, 'On'], [false, 'Off']])),
    h('div.setting', h('span', 'Reduce motion'), opt('calm', [[false, 'Off'], [true, 'On']])),
    h('div.setting', h('span', 'Keep SKIP across scenes'), opt('skipSeen', [[false, 'No'], [true, 'Yes']])),
    h('div.setting', h('span', 'Sound'), opt('sfx', [[0, 'Off'], [0.35, 'Low'], [0.7, 'Normal'], [1, 'High']])),
    h('div.setting', h('span', 'Voice ticks'), opt('voices', [[true, 'On'], [false, 'Off']])),
    h('p.dim', { style: { fontSize: '12px' } }, 'Keys: Space/Enter/→ advance · 1–9 pick a choice · hold Ctrl to fast-forward · ` opens the dev panel (when enabled with ?dev).'),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
}

// ── about ──
function aboutScreen(app) {
  return modal((close) => win('ABOUT', [
    h('p', h('b', 'Wayfaring Stars'), ' is a non-profit, text-based fan RPG set in an alternate universe of Umamusume, with noble houses, bloodlines and the real 2002–2004 racing calendar.'),
    h('p', 'Main characters are original to the Wayfaring Stars AU. Some Umamusume characters do make it in, though, so pay attention!'),
    h('p.dim', 'Themes: gambling, addiction, violence, grief, family abuse, religious fanaticism, and self-harm.'),
    h('p.dim', 'Font: VT323 by Peter Hull (SIL Open Font License). Code: BSD-3-Clause.'),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
}

export { toast };
