// The disc editor (docs/editor/PLAN.md §5). One page: a project list, and the editor for one
// project (sidebar of sections, the section's form, an inspector, a problems strip).
//
// A project is { id, name, disc, assets: { 'assets/x.mp3': Blob }, created, updated } in the
// `projects` store (ui/db.js). Every change autosaves a moment later. Undo/redo keep snapshots of
// the disc (not the MP3s) for this session.
import { buildContent } from '../content/index.js';
import { h, clear, btn, modal, win, toast, alertBox, confirmBox } from '../ui/dom.js';
import { openDB } from '../ui/db.js';
import { getIn, setIn, folded, setFolded } from './forms.js';
import { SECTIONS, sectionById } from './sections.js';
import { simulateDialog } from './testing.js';
import { HELP } from './help.js';
import { validateDisc, writeDisc, readDisc } from '../disc/io.js';
import { FORMAT_VERSION, newId, slugId } from '../disc/format.js';
import { traceIssue } from '../disc/trace.js';

const UNDO_CAP = 200;
const GROUP_MS = 700;

const ed = {
  base: null,
  db: null,
  project: null,
  disc: null,
  assets: {},
  section: 'meta',
  item: null,
  undo: [],
  redo: [],
  lastSet: { at: 0, key: '' },
  check: { errors: [], warnings: [] },
  saveTimer: null,
  checkTimer: null,

  get(path) { return getIn(ed.disc, path); },

  set(path, value, { structural = false } = {}) {
    const key = path.join('.');
    const now = Date.now();
    if (structural || key !== ed.lastSet.key || now - ed.lastSet.at > GROUP_MS) {
      ed.undo.push(JSON.stringify(ed.disc));
      if (ed.undo.length > UNDO_CAP) ed.undo.shift();
      ed.redo.length = 0;
    }
    ed.lastSet = { at: now, key: structural ? '' : key };
    setIn(ed.disc, path, value);
    ed.changed({ structural });
  },

  changed({ structural = false } = {}) {
    clearTimeout(ed.saveTimer);
    ed.saveTimer = setTimeout(() => ed.save(), 800);
    clearTimeout(ed.checkTimer);
    ed.checkTimer = setTimeout(() => ed.runCheck(), 600);
    renderTop();
    if (structural) renderSidebar();
  },

  async save() {
    clearTimeout(ed.saveTimer);
    if (!ed.project) return;
    ed.project.disc = ed.disc;
    ed.project.assets = ed.assets;
    ed.project.name = ed.disc.meta?.title || 'Untitled';
    ed.project.updated = Date.now();
    try {
      await ed.db.put('projects', ed.project);
      document.body.classList.remove('unsaved');
    } catch (e) {
      toast(e.message, 'big');
    }
  },

  runCheck() {
    clearTimeout(ed.checkTimer);
    try {
      const r = validateDisc(ed.disc, ed.base);
      ed.check = { errors: r.errors, warnings: r.warnings };
    } catch (e) {
      ed.check = { errors: [{ where: 'check', msg: `The checker crashed: ${e.message}` }], warnings: [] };
    }
    renderTop();
    renderProblems();
    renderInspector();
  },

  go(section, item = null) {
    ed.section = section;
    ed.item = item;
    history.replaceState(null, '', `#p=${ed.project.id}&s=${section}${item ? `&i=${encodeURIComponent(item)}` : ''}`);
    renderSidebar();
    renderMain();
    renderInspector();
  },

  rerender() { renderMain(); renderSidebar(); },

  doUndo() {
    if (!ed.undo.length) return;
    ed.redo.push(JSON.stringify(ed.disc));
    ed.disc = JSON.parse(ed.undo.pop());
    ed.lastSet = { at: 0, key: '' };
    ed.changed({ structural: true });
    renderMain();
  },
  doRedo() {
    if (!ed.redo.length) return;
    ed.undo.push(JSON.stringify(ed.disc));
    ed.disc = JSON.parse(ed.redo.pop());
    ed.lastSet = { at: 0, key: '' };
    ed.changed({ structural: true });
    renderMain();
  },

  ask(title, label, value = '') {
    const input = h('input', { type: 'text', value });
    return modal((close) => {
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') close(input.value.trim() || null); });
      return win(title, [h('label.f', h('span.fl', label), input), h('div.actions', btn('Cancel', () => close(null)), btn('OK', () => close(input.value.trim() || null), { cls: 'on' }))]);
    });
  },

  // Add an MP3 to the project (stored as assets/<file name>).
  uploadButton() {
    const input = h('input', { type: 'file', accept: '.mp3,audio/mpeg', style: { display: 'none' }, onchange: async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const name = `assets/${f.name.replace(/[^A-Za-z0-9._-]+/g, '_')}`;
      ed.assets[name] = new Blob([await f.arrayBuffer()], { type: 'audio/mpeg' });
      ed.changed();
      toast(`Added ${name.slice(7)}.`);
      renderMain();
    } });
    return h('span', input, btn('Add MP3', () => input.click(), { cls: 'small' }));
  },
};

// ───────────────────────── layout ─────────────────────────
let els = {};

function renderShell() {
  const stage = document.getElementById('stage');
  clear(stage);
  els = {
    side: h('nav.ed-side'),
    main: h('div.ed-main'),
    insp: h('aside.ed-insp'),
    probs: h('div.ed-probs'),
  };
  els.root = h('div.ed', els.side, els.main, els.insp, els.probs);
  applyFolds();
  stage.append(els.root);
  renderTop();
  renderSidebar();
  renderMain();
  renderInspector();
  renderProblems();
}

function renderTop() {
  const top = document.getElementById('topbar');
  if (!ed.project) { top.replaceChildren(h('span.brand', 'WAYFARING STARS · EDITOR'), h('span.when'), h('span.menu', btn('GAME', () => { location.href = 'index.html'; }, { cls: 'small' }))); return; }
  const m = ed.disc.meta || {};
  const n = ed.check.errors.length;
  const w = ed.check.warnings.length;
  top.replaceChildren(
    h('span.brand', 'EDITOR'),
    h('span.when', `${m.title || 'Untitled'} · ${m.version || 'no version'}`),
    h('span.menu',
      btn('↶', () => ed.doUndo(), { cls: 'small', title: 'Undo (Ctrl+Z)', disabled: !ed.undo.length }),
      btn('↷', () => ed.doRedo(), { cls: 'small', title: 'Redo (Ctrl+Y)', disabled: !ed.redo.length }),
      btn(n ? `CHECK ✖${n}` : w ? `CHECK ⚠${w}` : 'CHECK ✓', () => { ed.runCheck(); els.probs.classList.toggle('open'); }, { cls: `small${n ? ' bad' : ''}` }),
      btn('TEST', () => ed.go('testPresets'), { cls: 'small', title: 'Play the disc from any date' }),
      btn('SIMULATE', () => simulateDialog(ed), { cls: 'small', title: 'A bot plays 20 careers' }),
      btn('EXPORT', () => exportDisc(), { cls: 'small' }),
      btn('BACKUP', () => exportBackup(), { cls: 'small', title: 'Save the whole project as a file' }),
      btn('PROJECTS', async () => { await ed.save(); closeProject(); }, { cls: 'small' })),
  );
}

// The sidebar: sections in folding groups; a section's list (Events, Characters…) folds too; the
// whole column and the right panel shrink to strips. Every fold is remembered (forms.js folded).
const SIDE_GROUPS = [
  [null, ['meta', 'protagonist', 'manual']],
  ['People', ['cast', 'romance', 'voices']],
  ['Traits', ['traits']],
  ['Story', ['opening', 'events', 'endings', 'goals']],
  ['World', ['calendar', 'world', 'academies', 'houses']],
  ['Systems', ['meters', 'stats', 'config', 'shop', 'actions', 'logic']],
  ['Code & JSON', ['advanced', 'castLife', 'career']],
  ['Tools', ['library', 'testPresets']],
];

function applyFolds() {
  els.root?.classList.toggle('side-min', folded('ui:side'));
  els.root?.classList.toggle('insp-min', folded('ui:insp'));
}
function flip(key, dflt = false) { setFolded(key, !folded(key, dflt)); }

function renderSidebar() {
  if (!els.side) return;
  if (folded('ui:side')) {
    clear(els.side).append(h('button.ed-fold', { type: 'button', title: 'Show the sections', onclick: () => { flip('ui:side'); applyFolds(); renderSidebar(); } }, '▸'));
    return;
  }
  const entry = (s) => {
    const items = s.list ? s.list(ed) : [];
    const here = ed.section === s.id;
    const lkey = `l:${s.id}`;
    const shut = items.length && folded(lkey, items.length > 8);
    const shown = shut ? items.filter((it) => here && ed.item === it.id) : items;
    return h('div.ed-sec',
      h('div.ed-row',
        items.length ? h('button.ed-tw', { type: 'button', title: shut ? 'Show the list' : 'Fold the list', onclick: () => { flip(lkey, items.length > 8); renderSidebar(); } }, shut ? '▸' : '▾') : h('span.ed-tw'),
        h('button.ed-node', { type: 'button', class: here && !ed.item ? 'on' : null, onclick: () => ed.go(s.id) }, s.label, items.length ? h('span.dim', ` ${items.length}`) : null)),
      shown.length ? h('div.ed-items', shown.map((it) => h('button.ed-node.sub', { type: 'button', class: here && ed.item === it.id ? 'on' : null, onclick: () => ed.go(s.id, it.id) }, it.label, it.tag ? h('span.dim', ` · ${it.tag}`) : null))) : null);
  };
  const placed = new Set(SIDE_GROUPS.flatMap(([, ids]) => ids));
  const groups = [...SIDE_GROUPS, ['Other', SECTIONS.filter((s) => !placed.has(s.id)).map((s) => s.id)]];
  const out = [h('div.ed-sidetop', h('button.ed-fold', { type: 'button', title: 'Shrink this column', onclick: () => { flip('ui:side'); applyFolds(); renderSidebar(); } }, '◂'),
    h('button.ed-fold', { type: 'button', title: 'Fold every group', onclick: () => { for (const [g] of groups) if (g) setFolded(`s:${g}`, true); renderSidebar(); } }, 'fold all'),
    h('button.ed-fold', { type: 'button', title: 'Open every group', onclick: () => { for (const [g] of groups) if (g) setFolded(`s:${g}`, false); renderSidebar(); } }, 'open all'))];
  for (const [g, ids] of groups) {
    const secs = ids.map((id) => sectionById[id]).filter(Boolean);
    if (!secs.length) continue;
    if (!g) { out.push(...secs.map(entry)); continue; }
    const key = `s:${g}`;
    const shut = folded(key) && !secs.some((s) => s.id === ed.section);
    out.push(h('button.ed-grp', { type: 'button', onclick: () => { setFolded(key, !shut); renderSidebar(); } }, `${shut ? '▸' : '▾'} ${g}`));
    if (!shut) out.push(...secs.map(entry));
  }
  clear(els.side).append(...out);
}

function renderMain() {
  if (!els.main) return;
  const s = sectionById[ed.section] || SECTIONS[0];
  const item = ed.item && s.list ? s.list(ed).find((x) => x.id === ed.item) : null;
  const title = item ? `${s.label.toUpperCase()} · ${item.label}` : s.label.toUpperCase();
  let body;
  try { body = s.render(ed, ed.item); } catch (e) { console.error(e); body = h('pre.bad', `This form broke: ${e.message}`); }
  const help = HELP[s.id] ? h('details.help', { open: ed.helpOpen ? true : null, ontoggle: (e) => { ed.helpOpen = e.target.open; } }, h('summary', 'HELP'), HELP[s.id].map((t) => h('p', t))) : null;
  clear(els.main).append(...[h('h2', title), help, body].filter(Boolean));
}

// Where an issue comes from (js/disc/trace.js): the section and item to open, the way there, the
// spot in the disc, what made it and which check found it.
function issueTarget(where) {
  const t = traceIssue({ where }, ed.disc);
  return [t.section, t.item];
}

// Open the issue's place and flash the box it's in (unfolding it if it was folded).
function goToIssue(t) {
  if (!t.section) { toast('This one isn’t tied to a part of the disc. Read the message, or the trace.'); return; }
  ed.go(t.section, t.item);
  const box = t.focus && [...els.main.querySelectorAll('fieldset.grp > legend')].find((l) => l.textContent.trim().toUpperCase() === t.focus.toUpperCase())?.parentElement;
  const el = box || els.main;
  if (box) box.classList.remove('closed');
  el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  el.classList.remove('ed-flash');
  void el.offsetWidth;
  el.classList.add('ed-flash');
}

function issueRow(x, kind) {
  const t = traceIssue(x, ed.disc);
  const row = h('div.ed-issue-wrap', { class: kind });
  const trace = h('div.ed-trace', { hidden: true },
    h('div', h('span.k', 'Where'), h('span', t.crumbs.join(' › '))),
    t.path ? h('div', h('span.k', 'In the disc'), h('span.mono', t.path)) : null,
    t.origin ? h('div', h('span.k', 'Made from'), h('span', t.origin)) : null,
    t.stage ? h('div', h('span.k', 'Found by'), h('span', t.stage)) : null,
    h('div', h('span.k', 'Checker’s tag'), h('span.mono', t.where)),
    h('div.row', btn('Go there', () => goToIssue(t), { cls: 'small', disabled: !t.section })));
  const open = h('button.ed-tracebtn', { type: 'button', title: 'Trace: where this comes from', onclick: (e) => { e.stopPropagation(); trace.hidden = !trace.hidden; open.textContent = trace.hidden ? '▸' : '▾'; } }, '▸');
  row.append(
    h('div.ed-issue-line',
      open,
      h('button.ed-issue', { type: 'button', class: kind, title: t.section ? 'Go there' : 'Not tied to one place: open the trace', onclick: () => (t.section ? goToIssue(t) : (open.click())) },
        h('span.k', kind === 'err' ? '✖' : '⚠'), h('span.w', t.crumbs.join(' › ')), h('span', x.msg))),
    trace);
  return row;
}

function renderProblems() {
  if (!els.probs) return;
  const { errors, warnings } = ed.check;
  clear(els.probs).append(
    h('div.ed-probs-head', h('span', errors.length || warnings.length ? `${errors.length} error(s), ${warnings.length} warning(s)` : 'No problems.'), btn('▴', () => els.probs.classList.toggle('open'), { cls: 'small ghost', title: 'Show / hide' })),
    h('div.ed-probs-list', errors.map((x) => issueRow(x, 'err')), warnings.map((x) => issueRow(x, 'warn'))));
}

function renderInspector() {
  if (!els.insp) return;
  const mine = [...ed.check.errors.map((x) => [x, 'err']), ...ed.check.warnings.map((x) => [x, 'warn'])].filter(([x]) => {
    const [sec, item] = issueTarget(x.where);
    return sec === ed.section && (!ed.item || item === ed.item);
  });
  const s = sectionById[ed.section];
  const fold = h('button.ed-fold', { type: 'button', title: folded('ui:insp') ? 'Show the panel' : 'Shrink this panel', onclick: () => { flip('ui:insp'); applyFolds(); renderInspector(); } }, folded('ui:insp') ? '◂' : '▸');
  if (folded('ui:insp')) { clear(els.insp).append(...[fold, mine.length ? h('div.dim', { title: `${mine.length} problem(s) here` }, `${mine.length}!`) : null].filter(Boolean)); return; }
  clear(els.insp).append(
    h('div.ed-insptop', fold),
    win('HERE', mine.length ? mine.map(([x, k]) => issueRow(x, k)) : h('p.dim', 'No problems in this section.')),
    win('PROJECT', [
      h('p.dim', `Saved in this browser. Undo: ${ed.undo.length} step(s).`),
      h('p.dim', `${Object.keys(ed.assets).length} MP3(s): ${Object.keys(ed.assets).map((p) => p.replace(/^assets\//, '')).join(', ') || 'none'}`),
      s?.raw ? h('p.dim', 'This section has no form yet: edit its JSON. docs/editor/DISC_FORMAT.md lists every field.') : null,
    ]),
  );
}

// ───────────────────────── export / import ─────────────────────────
async function assetBytes() {
  const out = new Map();
  for (const [p, b] of Object.entries(ed.assets)) out.set(p, new Uint8Array(await b.arrayBuffer()));
  return out;
}

function download(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }));
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const fileBase = () => slugId(ed.disc.meta?.title || 'disc').replace(/_/g, '-');

async function exportDisc() {
  ed.runCheck();
  const m = ed.disc.meta || {};
  const blockers = [];
  if (ed.check.errors.length) blockers.push(`${ed.check.errors.length} checker error(s). Open CHECK to see them.`);
  if (!m.author) blockers.push('No author (Disc section).');
  if (!m.version) blockers.push('No version (Disc section).');
  if (!(ed.disc.endings || []).length) blockers.push('No ending. A disc needs at least one.');
  if (blockers.length) {
    await modal((close) => win('CAN’T EXPORT YET', [h('ul', blockers.map((b) => h('li', b))), h('div.actions', btn('OK', () => close(), { cls: 'on' }))]));
    return;
  }
  const access = await modal((close) => win('EXPORT', [
    h('p', `${m.title} · version ${m.version} · by ${m.author}`),
    ed.check.warnings.length ? h('p.dim', `${ed.check.warnings.length} warning(s). Exporting anyway is fine.`) : null,
    h('p.dim', 'Open: anyone can open it in the editor and make their own version. Play-only: the editor won’t open it. That’s a soft lock: the file is a zip and can still be read.'),
    h('div.actions', btn('Cancel', () => close(null)), btn('Play-only', () => close('play-only')), btn('Open', () => close('open'), { cls: 'on' })),
  ]));
  if (!access) return;
  ed.set(['meta', 'access'], access);
  const bytes = await writeDisc(ed.disc, await assetBytes());
  download(bytes, `${fileBase()}-${m.version}.wayfarer`);
  toast('Exported.');
}

async function exportBackup() {
  const disc = { ...ed.disc, meta: { ...ed.disc.meta, access: 'open' } };
  const bytes = await writeDisc(disc, await assetBytes());
  download(bytes, `${fileBase()}-backup-${new Date().toISOString().slice(0, 10)}.wayfarer`);
  toast('Backup saved. Open it from PROJECTS to restore.');
}

async function openDiscFile(file) {
  try {
    const { disc, assets } = await readDisc(new Uint8Array(await file.arrayBuffer()));
    if (disc.meta?.access === 'play-only') { await alertBox('PLAY-ONLY', 'This disc’s author made it play-only, so the editor won’t open it.'); return; }
    const project = { id: newId(), name: disc.meta?.title || 'Untitled', disc, assets: {}, created: Date.now(), updated: Date.now() };
    for (const [p, data] of assets) project.assets[p] = new Blob([data], { type: 'audio/mpeg' });
    await ed.db.put('projects', project);
    openProject(project);
  } catch (e) {
    await alertBox('CAN’T OPEN', e.message);
  }
}

// ───────────────────────── projects ─────────────────────────
function blankDisc({ title, author, name }) {
  const taken = new Set();
  return {
    format: FORMAT_VERSION,
    meta: { id: newId(), title, author, version: '0.1.0', access: 'open', created: new Date().toISOString() },
    record: { symbol: '◎', sleeve: '#efede6', ink: '#111111' },
    protagonist: { id: slugId(name, taken), name, start: {} },
    cast: {},
    events: [],
    endings: [],
  };
}

async function newProject() {
  const kind = await modal((close) => win('NEW DISC', [
    h('p.dim', 'Start from:'),
    h('div.actions', { style: { justifyContent: 'flex-start', flexWrap: 'wrap' } },
      btn('Tracen Template', () => close('template'), { cls: 'on', title: 'The game’s world without Lüft: the cohort, the world’s best, the calendar' }),
      btn('Blank', () => close('blank'), { title: 'An empty career' }),
      btn('Cancel', () => close(null))),
    h('p.fh', 'Tracen Template: the game’s Tracen and world, without Lüft. Blank: nothing but the rules.'),
  ]));
  if (kind === 'template') return newFromTemplate();
  if (kind !== 'blank') return;
  const title = h('input', { type: 'text', placeholder: 'Disc title' });
  const author = h('input', { type: 'text', placeholder: 'Your name' });
  const name = h('input', { type: 'text', placeholder: 'Her full name' });
  const got = await modal((close) => win('NEW DISC', [
    h('p.dim', 'Blank: an empty career. Everything can be changed later.'),
    h('label.f', h('span.fl', 'Title'), title),
    h('label.f', h('span.fl', 'Author'), author),
    h('label.f', h('span.fl', 'Protagonist'), name, h('span.fh', 'Fixed for players. You can still change it here.')),
    h('div.actions', btn('Cancel', () => close(null)), btn('Create', () => close({ title: title.value.trim() || 'Untitled', author: author.value.trim(), name: name.value.trim() || 'Nameless' }), { cls: 'on' })),
  ]));
  if (!got) return;
  const project = { id: newId(), name: got.title, disc: blankDisc(got), assets: {}, created: Date.now(), updated: Date.now() };
  await ed.db.put('projects', project);
  openProject(project);
}

// The Tracen Template wizard (PLAN §1): seat, roommate, house. All of it changes later.
const ROOMMATES = [['khan', 'Agnes Khan'], ['manowar', 'Man O’ War'], ['flight', 'Agnes Flight'], ['flora', 'Agnes Flora'], ['', 'No one (a single room)']];
async function newFromTemplate() {
  let tpl;
  try { tpl = await (await fetch('presets/tracen-template.json', { cache: 'no-cache' })).json(); } catch (e) { await alertBox('NO TEMPLATE', `The template didn’t load: ${e.message}`); return; }
  const title = h('input', { type: 'text', placeholder: 'Disc title' });
  const author = h('input', { type: 'text', placeholder: 'Your name' });
  const name = h('input', { type: 'text', placeholder: 'Her full name' });
  const seat = h('select', {}, h('option', { value: 'program' }, 'A WS Program seat (yearly goals, expelled if missed)'), h('option', { value: 'regular' }, 'A regular Tracen student (no Program goals)'));
  const room = h('select', {}, ROOMMATES.map(([v, l]) => h('option', { value: v }, l)));
  const houses = Object.entries(ed.base.houses).map(([id, x]) => [id, x.name || id]);
  const house = h('select', {}, h('option', { value: 'none' }, 'No house'), houses.map(([v, l]) => h('option', { value: v }, l)));
  const got = await modal((close) => win('TRACEN TEMPLATE', [
    h('p.dim', 'Tracen, the exchange cohort, the world’s best and the whole calendar, without Lüft. All of these can be changed later, in Protagonist and Goals.'),
    h('label.f', h('span.fl', 'Title'), title),
    h('label.f', h('span.fl', 'Author'), author),
    h('label.f', h('span.fl', 'Protagonist'), name, h('span.fh', 'Fixed for players. You can still change it here.')),
    h('label.f', h('span.fl', 'Seat'), seat),
    h('label.f', h('span.fl', 'Roommate'), room),
    h('label.f', h('span.fl', 'House'), house),
    h('div.actions', btn('Cancel', () => close(null)), btn('Create', () => close({ title: title.value.trim() || 'Untitled', author: author.value.trim(), name: name.value.trim() || 'New Runner', seat: seat.value, room: room.value, house: house.value }), { cls: 'on' })),
  ]));
  if (!got) return;
  const disc = tpl;
  disc.meta = { ...disc.meta, id: newId(), title: got.title, author: got.author, version: '0.1.0', subtitle: '' };
  const taken = new Set(Object.keys(disc.cast || {}));
  disc.protagonist = { ...disc.protagonist, id: slugId(got.name, taken), name: got.name, house: got.house };
  const start = (disc.protagonist.start ||= {});
  start.flags = { ...(start.flags || {}) };
  start.bonds = { ...(start.bonds || {}) };
  if (got.room) { start.flags[`roommate_${got.room}`] = true; start.bonds[got.room] = { met: true, bond: 20 }; }
  if (got.seat === 'regular') { start.flags.regularStudent = true; disc.goals = { ...(disc.goals || {}), program: { rules: { default: { items: [] } } } }; }
  const project = { id: newId(), name: got.title, disc, assets: {}, created: Date.now(), updated: Date.now() };
  await ed.db.put('projects', project);
  openProject(project);
}

function openProject(project) {
  ed.project = project;
  ed.disc = project.disc;
  ed.assets = project.assets || {};
  ed.undo = [];
  ed.redo = [];
  ed.check = { errors: [], warnings: [] };
  const q = new URLSearchParams(location.hash.slice(1));
  ed.section = q.get('p') === project.id && sectionById[q.get('s')] ? q.get('s') : 'meta';
  ed.item = q.get('p') === project.id ? q.get('i') : null;
  history.replaceState(null, '', `#p=${project.id}&s=${ed.section}${ed.item ? `&i=${encodeURIComponent(ed.item)}` : ''}`);
  renderShell();
  ed.runCheck();
}

function closeProject() {
  ed.project = null;
  ed.disc = null;
  els = {};
  history.replaceState(null, '', '#');
  projectsPage();
}

async function projectsPage() {
  renderTop();
  const stage = document.getElementById('stage');
  const list = (await ed.db.all('projects')).sort((a, b) => b.updated - a.updated);
  const file = h('input', { type: 'file', accept: '.wayfarer,.zip', style: { display: 'none' }, onchange: (e) => { const f = e.target.files[0]; if (f) openDiscFile(f); } });
  clear(stage).append(h('div.page',
    h('h2', 'PROJECTS'),
    h('p.lede', 'Discs you’re making. They’re saved in this browser: use BACKUP now and then.'),
    window.innerWidth < 900 ? h('p.warn', 'The editor is made for a desktop-size window.') : null,
    h('div.row', btn('New disc', () => newProject(), { cls: 'on' }), btn('Open a .wayfarer', () => file.click()), file),
    h('div.stack', { style: { marginTop: '14px' } }, list.length ? list.map((p) => win(p.name || 'Untitled', [
      h('div.row', h('span.grow.dim', `${p.disc?.protagonist?.name || ''} · version ${p.disc?.meta?.version || '?'} · edited ${new Date(p.updated).toLocaleString()}`),
        btn('Delete', async () => {
          if (await confirmBox('DELETE PROJECT', `Delete ${p.name}? This can’t be undone. Export a backup first if you might want it.`, 'Delete')) { await ed.db.del('projects', p.id); projectsPage(); }
        }, { cls: 'small' }),
        btn('Open', () => openProject(p), { cls: 'small on' })),
    ])) : h('p.dim', 'No projects yet.'))));
}

// ───────────────────────── keys, boot ─────────────────────────
document.addEventListener('keydown', (e) => {
  if (!ed.project || !(e.ctrlKey || e.metaKey)) return;
  const k = e.key.toLowerCase();
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); ed.doUndo(); }
  else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); ed.doRedo(); }
  else if (k === 's') { e.preventDefault(); ed.save(); toast('Saved.'); }
});
window.addEventListener('beforeunload', () => { if (ed.project) ed.save(); });

async function boot() {
  ed.base = buildContent();
  ed.db = await openDB();
  window.WFSE = ed;   // handy in the console, and for tools/smoke.py
  ed.lib = { openDiscFile, openProject, newProject, exportDisc, projectsPage, readDisc, writeDisc };
  const q = new URLSearchParams(location.hash.slice(1));
  // From the game's DISCS tab: copy a shelf disc into a new project.
  if (q.get('disc')) {
    const rec = await ed.db.get('discs', q.get('disc'));
    if (rec && rec.disc.meta?.access !== 'play-only') {
      const project = { id: newId(), name: rec.disc.meta?.title || 'Untitled', disc: structuredClone(rec.disc), assets: {}, created: Date.now(), updated: Date.now() };
      for (const a of await ed.db.all('assets')) if (a.disc === rec.id) project.assets[a.path] = a.blob;
      await ed.db.put('projects', project);
      openProject(project);
      ed.ready = true;
      return;
    }
  }
  const pid = q.get('p');
  const p = pid ? await ed.db.get('projects', pid) : null;
  if (p) openProject(p); else projectsPage();
  ed.ready = true;
}

boot();
