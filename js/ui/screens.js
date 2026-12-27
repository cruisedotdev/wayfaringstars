// Out-of-game screens: title, path select, load, import, codex, settings, about.
import { h, clear, win, btn, modal, confirmBox, alertBox, toast } from './dom.js';
import { SLOTS, slotMeta, deleteSlot, unpack, codex, saveSettings, applySettings } from './store.js';
import { recordWall } from './recordwall.js';
import { keybinds } from './keybinds.js';
import { anyNights, nightsScreen } from './khan/nights_page.js';
import { isDiscPath, discIdOf, getDisc, listDiscs, importDiscFile, deleteDisc, discEntry, worldForDisc } from './shelf.js';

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
    anyNights() ? btn('NIGHTS', () => nightsScreen(), { cls: 'pixel' }) : null,
    btn('EDITOR', () => { location.href = 'editor.html'; }, { cls: 'pixel' }),
    btn('OPTIONS', () => app.openSettings(), { cls: 'pixel' }),
    btn('CHANGELOG', () => changelogScreen(app), { cls: 'pixel' }),
    btn('ABOUT', () => aboutScreen(app), { cls: 'pixel' }));
  stage.append(h('div.title', sky,
    h('div.fineprint', h('span', 'Contains mature themes. Made by Soup!'), h('span', `v${app.version || '2.2.1'} · build ${app.build}`)),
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

// ── path select: the record wall (recordwall.js) ──
export async function pathSelect(app) {
  const discs = [];
  for (const r of await listDiscs()) {
    try {
      const world = await worldForDisc(app, r.id);
      const entry = discEntry(r);
      discs.push({ entry, record: world.records[entry.id] });
    } catch (e) { console.warn(`Disc ${r.disc?.meta?.title} doesn't compile:`, e); }
  }
  recordWall(app, { back: () => titleScreen(app), pickSlot, pickDifficulty, discs });
}

// Difficulty (content/difficulty.js), asked once after the slot. Returns its id, or null.
export async function pickDifficulty(app) {
  const D = app.content.difficulty || {};
  const order = ['easy', 'standard', 'dynamic'].filter((k) => D[k]);
  return modal((close) => win('DIFFICULTY', [
    h('p.dim', 'You can’t change this later.'),
    h('div.opt-list', order.map((k) => h('button.btn.opt', { type: 'button', onclick: () => close(k) },
      h('span.o1', D[k].label.toUpperCase()), h('span.o2', D[k].desc)))),
    h('div.actions', btn('Cancel', () => close(null))),
  ]));
}

const diffTag = (app, m) => (m?.diff && app.content.difficulty?.[m.diff] ? ` · ${app.content.difficulty[m.diff].label}` : '');

export async function pickSlot(app, title) {
  const meta = slotMeta();
  return modal((close) => win('SAVE SLOT', [
    h('p.dim', title),
    h('div.opt-list', Array.from({ length: SLOTS }, (_, i) => i + 1).map((n) => {
      const m = meta[n];
      return h('button.btn.opt', { type: 'button', onclick: async () => {
        if (m && !(await confirmBox('OVERWRITE', `Slot ${n} holds ${m.name} (${m.label}). Overwrite it?`, 'Overwrite'))) return;
        close(n);
      } }, h('span.o1', `SLOT ${n}`), h('span.oR.dim', m ? new Date(m.updated).toLocaleDateString() : 'empty'), h('span.o2', m ? `${m.name}${m.disc ? ` (${m.disc})` : ''}${diffTag(app, m)} · ${m.label}${m.ended ? ' · ENDED' : ''}` : '—'));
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
        h('div.row', h('span.grow', h('b', m.name), h('span.dim', `${m.disc ? ` · ${m.disc}` : ''}${diffTag(app, m)} · ${m.label}${m.ended ? ' · ENDED' : ''}`)), h('span.dim', new Date(m.updated).toLocaleString())),
        h('div.row', { style: { marginTop: '8px', justifyContent: 'flex-end' } },
          btn('Delete', async () => { if (await confirmBox('DELETE', `Delete slot ${n} (${m.name})? This cannot be undone.`, 'Delete')) { await deleteSlot(n); loadScreen(app); } }, { cls: 'small' }),
          m.ended ? null : btn('LOAD', () => app.continueSlot(n), { cls: 'on' })),
      ] : h('span.dim', 'Empty.'));
    }))));
}

// ── import: two tabs, Saves (codes and .wfs files into a slot) and Discs (the shelf) ──
export async function importScreen(app, tab = 'saves') {
  const stage = document.getElementById('stage');
  clear(stage);
  const body = h('div.stack');
  const tabs = h('div.tabs', [['saves', 'SAVES'], ['discs', 'DISCS']].map(([id, label]) => btn(label, () => importScreen(app, id), { cls: `small${id === tab ? ' on' : ''}` })));
  stage.append(h('div.page',
    h('div.row', btn('← BACK', () => titleScreen(app), { cls: 'small' })),
    h('h2', 'IMPORT'), tabs, body));
  if (tab === 'saves') body.append(importSavesPanel(app));
  else body.append(await discsPanel(app));
}

function importSavesPanel(app) {
  const ta = h('textarea', { placeholder: 'Paste a WS1:… export code here' });
  const file = h('input', { type: 'file', accept: '.wfs,.txt', onchange: async (e) => { const f = e.target.files[0]; if (f) ta.value = await f.text(); } });
  const go = async () => {
    if (!ta.value.trim()) return;
    let state;
    try {
      state = await unpack(ta.value);
      if (!state || !state.pathId || !state.time) throw new Error('Not a Wayfaring Stars save.');
      if (isDiscPath(state.pathId)) {
        const rec = await getDisc(discIdOf(state.pathId));
        const d = state.disc || {};
        if (!rec) throw new Error(`This save needs the disc ${d.title || '(unknown)'}${d.author ? ` by ${d.author}` : ''}. Import the disc first (the DISCS tab), then the save.`);
      } else if (!app.content.paths[state.pathId]) throw new Error(`This save is for a path this build doesn’t have (${state.pathId}).`);
    } catch (e) {
      await alertBox('IMPORT FAILED', e.message);
      return;
    }
    const slot = await pickSlot(app, `Import ${state.name} into which slot?`);
    if (!slot) return;
    await app.importState(state, slot);
  };
  return win('SAVE', [
    h('p.dim', 'Paste an export code, or choose a .wfs file.'),
    ta, h('div', { style: { marginTop: '8px' } }, file),
    h('div.actions', btn('Import', go, { cls: 'on' })),
  ]);
}

const kb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

async function discsPanel(app) {
  const discs = await listDiscs();
  const file = h('input', { type: 'file', accept: '.wayfarer,.zip', onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const res = await importDiscFile(new Uint8Array(await f.arrayBuffer()), app.content, {
        confirmOlder: (prev, disc) => confirmBox('OLDER VERSION', `The shelf has version ${prev.disc.meta.version} of ${prev.disc.meta.title}. Replace it with the older version ${disc.meta.version}?`, 'Replace'),
      });
      if (!res) return;
      const m = res.record.disc.meta;
      toast(res.replaced ? `${m.title} updated: ${res.replaced} → ${m.version}.` : `${m.title} is on the shelf.`);
    } catch (err) {
      await alertBox('IMPORT FAILED', err.message);
    }
    importScreen(app, 'discs');
  } });
  const rows = discs.map((r) => {
    const m = r.disc.meta || {};
    const slots = Object.values(slotMeta()).filter((s) => s.pathId === `disc:${m.id}`).length;
    return win(m.title || 'UNTITLED', [
      h('div.row', h('span.grow', h('b', r.disc.protagonist?.name || ''), h('span.dim', ` · by ${m.author || 'unknown'} · version ${m.version || '?'}`)),
        h('span.dim', `${kb(r.size || 0)} · ${m.access === 'play-only' ? 'play-only' : 'open'}`)),
      m.subtitle ? h('div.dim', m.subtitle) : null,
      h('div.row', { style: { marginTop: '8px', justifyContent: 'flex-end' } },
        m.access === 'play-only' ? null : btn('Open in editor', () => { location.href = `editor.html#disc=${encodeURIComponent(m.id)}`; }, { cls: 'small' }),
        btn('Delete', async () => {
          const extra = slots ? ` ${slots} save slot(s) use it and won’t load until it’s imported again.` : '';
          if (await confirmBox('DELETE DISC', `Delete ${m.title} from the shelf?${extra}`, 'Delete')) { await deleteDisc(r.id); importScreen(app, 'discs'); }
        }, { cls: 'small' })),
    ]);
  });
  return h('div.stack',
    win('ADD A DISC', [
      h('p.dim', 'Choose a .wayfarer file. A newer version of a disc you have replaces it; your saves move to it.'),
      file,
    ]),
    rows.length ? rows : h('p.dim', 'No discs yet.'));
}

// ── codex ──
export async function codexScreen(app) {
  const C = app.content;
  const seen = codex();
  // Canon paths, then a section per disc on the shelf (its endings and the author's hints).
  const paths = C.pathList.filter((p) => !p.sealed).map((p) => C.paths[p.id]);
  for (const r of await listDiscs()) {
    const e = discEntry(r);
    paths.push({ id: e.id, name: `${e.name} · ${e.discTitle}`, endings: e.endings });
  }
  const page = modal((close) => win('CODEX · ENDINGS', [
    paths.map((full) => {
      const got = seen[full.id] || {};
      return h('div', h('h3.pixel', { style: { fontWeight: 'normal', fontSize: '26px', margin: '8px 0 4px' } }, `${full.name} · ${Object.keys(got).length}/${full.endings.length}`),
        h('div.codex-grid', full.endings.map((e) => {
          const g = got[e.id];
          const hint = e.hint ? h('div.codex-hint', e.hint) : null;
          // Which difficulties it's been reached on (E / S / D). Endings found before v2.1.3 count as S.
          const marks = g ? ['easy', 'standard', 'dynamic'].filter((k) => (g.diffs || ['standard']).includes(k)).map((k) => C.difficulty?.[k]?.short || k[0].toUpperCase()).join(' ') : '';
          return g ? win(e.tier, [h('div.pixel.hi', { style: { fontSize: '22px' } }, e.title), h('div.dim', { style: { fontSize: '12px' } }, `Reached ${g.count}× · ${marks}`), hint])
            : win('???', [h('div.faint', 'Not yet found.'), hint], { cls: 'locked' });
        })));
    }),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
  return page;
}

// ── settings ──
export function settingsScreen(app) {
  const s = app.settings;
  const opt = (key, values) => h('div.opts', values.map(([v, label]) => {
    const b = btn(label, () => { s[key] = v; saveSettings(s); applySettings(s); b.parentElement.querySelectorAll('.btn').forEach((x) => x.classList.toggle('on', x === b)); if (app.io && key === 'textMode') app.io.auto = v === 'auto'; }, { cls: `small${s[key] === v ? ' on' : ''}` });
    return b;
  }));
  const page = modal((close) => win('OPTIONS', [
    h('div.setting', h('span', 'Story text'), opt('textMode', [['click', 'Click per line'], ['auto', 'Auto-advance'], ['instant', 'Instant (choices only)']])),
    h('div.setting', h('span', 'Auto speed'), opt('autoDelay', [[2200, 'Slow'], [1400, 'Normal'], [800, 'Fast']])),
    h('div.setting', h('span', 'Story size'), opt('storySize', [[16, 'S'], [19, 'M'], [22, 'L'], [26, 'XL']])),
    h('div.setting', h('span', 'Scanlines'), opt('crt', [[true, 'On'], [false, 'Off']])),
    h('div.setting', h('span', 'Reduce motion'), opt('calm', [[false, 'Off'], [true, 'On']])),
    h('div.setting', { 'data-key': 'gentle' }, h('span', 'Gentler horror'), opt('gentle', [[false, 'Off'], [true, 'On']])),
    h('div.setting', { 'data-key': 'light' }, h('span', '3D light and shadows'), opt('light', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']])),
    h('div.setting', { 'data-key': 'sway' }, h('span', '3D camera sway'), opt('sway', [[0, 'None'], [0.5, 'Half'], [1, 'Full']])),
    h('div.setting', { 'data-key': 'hints' }, h('span', '3D objectives'), opt('hints', [['off', 'Off'], ['normal', 'Normal'], ['always', 'Always on']])),
    h('div.setting', h('span', 'Keep SKIP across scenes'), opt('skipSeen', [[false, 'No'], [true, 'Yes']])),
    h('div.setting', h('span', 'Sound'), opt('sfx', [[0, 'Off'], [0.35, 'Low'], [0.7, 'Normal'], [1, 'High']])),
    h('div.setting', h('span', 'Music'), opt('music', [[0, 'Off'], [0.35, 'Low'], [0.7, 'Normal'], [1, 'High']])),
    h('div.setting', h('span', 'Voice ticks'), opt('voices', [[true, 'On'], [false, 'Off']])),
    keybinds(s, () => { saveSettings(s); applySettings(s); }),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
  return page;
}

// ── about ──
function aboutScreen(app) {
  return modal((close) => win('ABOUT', [
    h('p', h('b', 'Wayfaring Stars'), ' is a non-profit, text-based fan RPG set in an alternate universe of Umamusume, with noble houses, bloodlines and the real 2002–2004 racing calendar.'),
    h('p', 'Main characters are original to the Wayfaring Stars AU. Some Umamusume characters do make it in, though, so pay attention!'),
    h('p.dim', 'Themes: gambling, addiction, violence, grief, family abuse, religious fanaticism, and self-harm.'),
    h('p.dim', 'Fonts: VT323 by Peter Hull and Reenie Beanie by James Grieshaber (SIL Open Font License). Code: BSD-3-Clause.'),
    h('p.dim', 'Music: VHS Dreams by Shane Ivers - https://www.silvermansound.com (CC BY 4.0), shortened. Footsteps in snow: Corsica_S and IgnasD on Freesound (CC0). Breathing: SpliceSound on Freesound (CC0). Indoor footsteps, milk and doors: Kinoton, SpliceSound, puZZelZ, Rudmer_Rotteveel, amholma, Sudd, acc71000, ahriik and RutgerMuller on Freesound (CC0). Screams: gpag1, nigelnix, greysound, ItsThatRoboGuy, staticpony1, Qvantor and Miselaineous on Freesound (CC0). Knocking, paper, pen, label maker and door: Ultra-Edward, HunteR4708, BeeProductive, eyesonlegs, sgrowe, rivernile7 and Ryding on Freesound (CC0). The corridor night: KoimeMatsuchiya, jakobhandersen, IanStarGem, -+Fugu+-, funkysandwich, dannydandanshababaloo, Joao_Janz, vhschool2019, Sadiquecat, melokacool, Jofae, Patricio_San, EchoCinematics, sribubba, Deathscyp, LudwigMueller, CHallSmith, TRP, hyderpotter, amholma, shelbyshark, bajko, Starvolt, justeluis, Soundscape_Leuphana, DigPro120, SpaceJoe, deleted_user_3280201, Yuval, Osiruswaltz, timbreknight, Anthousai, qubodup, coolguy244e, Johnnyfarmer, Soundburst, spukkin, Developer_Jake, Filmscore and Tonmeister88 on Freesound (CC0). More rooms, the konbini and the stands: kyles, vacuumfan7072, gamedog74, NachtmahrTV, ArnyDnD, Qvantor, AardsReal, 14G_Panska_Vagnerova_Adela, jackjames_tomknevitt, randbsoundbites, qubodup, ibrizie, ThabzMalik, FlatHill, hansfbaier, TRP, HECKFRICKER, nomerodin1, mcmikai, CHallSmith, cryptidcat, crharvey12, bdunis4, bolkmar, jascha23, FillSoko, Filmscore, itmightgetloud, LamaMakesMusic and Defelozedd94 on Freesound (CC0). The walk home from the konbini: mateo2322, jatten, OroborosNZ, Anonio82, Traviow, hoshisato, JotrainG, joeffl, Nox_Sound, xkeril, Sclolex, o_ciz, kyles and TRP on Freesound (CC0). What goes off behind you: abro, SamsterBirdies, Mediapaja2009, 241002, danlucaz, CreationsByJacobFilms, Sclolex, issalcake, Elijahman, SpliceSound, kentspublicdomain, Werra, C_Sander, JPolito, Theatre_Veritas, Gammelsmurfen778, v23 and Emma7073 on Freesound (CC0). Light switch: ftpalad on Freesound (CC0). The fifteen nights that come in a different order: Nox_Sound, Vrymaa, Mak-Arthur, kyles, CHallSmith, MBARI_MARS, strikingtwice, Sheyvan, sit_walk, Greg_Surr, Joao_Janz, SoundsLikeYukon, RutgerMuller, manuke, dr19, HECKFRICKER, afamiliarletter, danielpodlovics, bolkmar, ayustat2001, G.Lamont, Soundscape_Leuphana, scogs_0451, Dave Welsh, deleted_user_2104797, SamsterBirdies, Fenodyrie, Andron827, Walter_Odington, alienistcog, JacobEmanuelMadrid, peridactyloptrix, H0wlr, nickcath, cloyen, frosthardr, mvVoiceActing, newagesoup, florianreichelt, domrodrig, rundog, Kinoton, ekfink, Filmscore, Yuval, P_Chester, kermite607, Daphne_in_Wonderland, cambrianman, hja, PSsoundproject, Wigglesworth, abstraktgeneriert, Kastenfrosch, wstarling, Brokenphono, xkeril, Helmer88, Licorne_En_Fer, ngruber, TRP, khenshom, klangfabrik, amosnews, qubodup, NachtmahrTV, bevibeldesign, timonunderwater, serøutōnin--deprivəd, V0iDin6, IanStarGem, TILIADESIGN, birdOfTheNorth, Evan_McLoud, PinnaclePickle, Rudmer_Rotteveel, PhonosUPF, dangerbabe, Thimras, debbicar, Sadiquecat, Reitanna, theorganwizardpony, OwlStorm, connerdrake98, an_na_ba_na_na, ThunderQuads, adina.trx, DrFahrts, C_Sander, cupido-1, TEDAgame, mickyman5000, 14GSionJ, sgarrison2127, Daen23, ricexzeeb, uniuniversal, simplen00b, cabled_mess, greenlinker, Elements-Library, harrygeeves, Fabrizio84, swiftoid, DeqstersLab, nicoproson, Wagna, robotjay, soundstack, richwise, Frozentape, Froey_, SpliceSound, LewisEmmott5, TheHiraHira, Pennywind, drotzruhn, MayaTakeda, AlucardsBride, Ciuas, Stefan021, jashngooyen, jasminesound, toddcircle, clivew, wlabarron, craigsmith, DylanTheFish, bassimat, ahill86, magnuswaker, Ali_6868, komit.wav, tec_studio, Kodack, tt_runscript, jedg, walthamstow_walker, jonccox, modusmogulus, 21100495, lzmraul, launchsite, bajko, dannydandanshababaloo, mikkelcayce, datsinoil, f3bbbo, vckhaze, harrisonlace, deleted_user_9482149, johnnydekk, Pushy8922, McDrok_the_RhythmDoc, loganzsound, lolamadeus, danielaolivares25, Valerie-Vivegnis, Spyboticer, mikewest, Caitlin_100, AbrahamMast, bdunis4, sturmankin, EugeneEverett, GemstoneProductions99, nmykhailov, Garuda1982, Coral_Island_Studios, ccovi, AVstudent, Cultureshock007, edgardomoreno and OneKellyOrdered on Freesound (CC0). The music in them: Sousa’s Band (1901 and 1902) and William H. Reitz (1921), public domain (Library of Congress National Jukebox), and Sousa’s “The Washington Post”, played by the United States Marine Band in 2017, public domain. Hospital cart: hja on Freesound (CC0). Frying egg: karinalarasart on Freesound (CC0). Hand pump: BigSoundBank (CC0).'),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
}

// What changed, newest first.
const CHANGELOG = [
  { version: '2.2.1', notes: [
    'more romance with Lüft and Zange in Khan\'s career, and you can be with both of them',
  ] },
  { version: '2.2.0', notes: [
    'AGNES KHAN\'S CAREER!!! very well awaited!',
    '3d rendering',
    '11 endings',
    'redid 15 of the horror nights in Khan\'s career: longer, slower, creepier, better models, and real recorded sounds',
    'the waiting room is gone, and there\'s a trench now',
    'new NIGHTS page: which horror nights you\'ve had, and what you found in them',
    'the 3D horror nights load a lot faster on medium and high',
  ] },
  { version: '2.1.4', notes: [
    'added keybinds to OPTIONS, you can now change every key in the game',
    'reworked the heartbeat tutorial in König\'s career',
  ] },
  { version: '2.1.3', notes: [
    'ZUGZWANG KÖNIG\'S CAREER!!! more politics focused than racing!! have fun',
    'difficulties: Easy, Standard or Dynamic',
    'new OST songs: Venus Paques Theme, the Massacre of Strasbourg, and The Fire Rises',
  ] },
  { version: '2.0.3', notes: [
    'made re-ordering prologue events possible',
    'allowed editor to set game & academy location (no longer stuck solely in japan, your career can now solely take place in the U.S., or France)',
    'added global tick to NPCs (incase the solution above doesn\'t work to allow npcs in U.S. schools to interact with you even in you are in the U.S., globally ticked NPCs can be socialized & interacted with no matter where you go)',
    'added error & warning tracing to see where warnings & errors come from in your disc',
  ] },
  { version: '2.0.2', notes: [
    'custom races can now be goals: pick any race (your own too) and the place she needs, for Program goals or career objectives',
    'goals can be due at any point in the year instead of only Late December; objectives can get a deadline (and an ending if she misses it)',
    'as many goals as needed: any number per year, and up to 20 Program years',
    'fixed new objectives in the editor counting as done on the first turn',
  ] },
  { version: '2.0.1', notes: [
    'fixed hyperacusis on custom NPCs not allowing export compilation',
    'fixed hyperacusis on custom protagonists crashing after first QTE',
  ] },
  { version: '2.0', notes: [
    'THE EDITOR UPDATE!!! Make your own career in the editor (EDITOR on the title screen) and share it as a .wayfarer file.',
    'Discs go on the record wall next to Luft. Play other people\'s careers!',
    'Characters, scenes, endings, races, traits, shop items, rules, all of it. Code too, if you\'re crazy.',
    'Added the Tracen Template. It\'s Tracen without Luft, so you can start your own career from it.',
    'Make your own traits, with templates like Insomniac and Pumped Up.',
    'Test mode and a bot that plays your disc 20 times, so you can see what the hell your disc actually does.',
    'IMPORT has a SAVES and a DISCS tab now.',
    'When a disc gets updated, your saves move to the new version.',
    '10 save slots instead of 3.',
    'Each disc gets its own codex.',
  ] },
  { version: '1.0', notes: [
    'Finished all content for Luft. Have fun with that!',
    '2 new endings for Luft',
    '1 new major NPC.',
    'Many more rivalry paths, especially in combo with this NPC.',
    'Many more canon Umamusume cast appearances.',
    'Reworked the menu career screen.',
    'Added theme songs.',
    'Much more statistics to read, and while complicated, helps know what the hell affects your game. Self worth is no longer a hidden stat.',
  ] },
  { version: '0.2 demo', notes: [
    'fixed bugs regarding stress',
    'rebalances to make fracture easier to attain',
    'added descriptions to endings, and how to get them',
    'overhauled ending page',
  ] },
  { version: '0.1 demo', notes: [
    'release!!!',
  ] },
];

function changelogScreen(app) {
  return modal((close) => win('CHANGELOG', [
    ...CHANGELOG.flatMap((v) => [h('p', h('b', `v${v.version}`)), h('ul.changelog', ...v.notes.map((n) => h('li', n)))]),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ]));
}

export { toast };
