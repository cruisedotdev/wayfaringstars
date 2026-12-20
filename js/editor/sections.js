// The editor's sections: what the sidebar lists and the form each one shows.
// A section is { id, label, list?(ed) → [{ id, label }], render(ed, itemId) → element }.
// Sections without a form yet (pass 7/8) edit their JSON directly.
import { h, btn, confirmBox } from '../ui/dom.js';
import { field, text, num, paras, lines, select, check, color, multi, numOrExpr, json, table, pairs, group, grid } from './forms.js';
import { slugId } from '../disc/format.js';
import { BASE_ROLES } from '../disc/compile.js';
import { CIRCUITS } from '../engine/races.js';
import { beatEditor } from './beats.js';
import { condBuilder } from './builders.js';
import { previewPanel } from './preview.js';
import { PASS8_SECTIONS } from './sections8.js';
import { testSection } from './testing.js';
import { librarySection } from './library.js';
import { advancedSection } from './advanced.js';
import { traitsSection } from './traits.js';
import { manualSection } from './manual.js';

export const CIRCUIT_OPTS = Object.entries(CIRCUITS);
const STAT_IDS = ['speed', 'stamina', 'strength', 'willpower', 'intelligence', 'charisma'];
const RESERVED_METERS = ['energy', 'stress', 'mood', 'money', 'debt', 'renown', 'standing', 'alcohol', 'gambling'];

export const statOpts = (ed) => ed.base.stats.map((s) => [s.id, ed.disc.stats?.[s.id]?.name || s.name]);
const aptGrades = (ed) => Object.keys(ed.base.apt).map((g) => [g, g]);
export const styleOpts = (ed) => Object.entries(ed.base.styles).map(([id, s]) => [id, s.name || id]);
export const houseOpts = (ed) => Object.entries({ ...ed.base.houses, ...(ed.disc.houses || {}) }).map(([id, x]) => [id, x.name || id]);
export const traitOpts = (ed) => Object.entries({ ...ed.base.traits, ...(ed.disc.traits || {}) }).map(([id, t]) => [id, t.name || id, t.desc]);
export const castOpts = (ed) => Object.entries(ed.disc.cast || {}).map(([id, c]) => [id, c.name || id]);
export const meterIds = (ed) => [...RESERVED_METERS, ...Object.keys(ed.disc.meters || {})];
export const meterOpts = (ed) => meterIds(ed).map((id) => [id, ed.disc.meters?.[id]?.name || ed.base.coreMeters[id]?.label || id]);

export function statBlock(ed, path, { placeholder } = {}) {
  return grid(STAT_IDS.map((id) => field(ed.disc.stats?.[id]?.name || ed.base.statById[id].name, num(ed, [...path, id], { min: 0, max: 1200, placeholder: placeholder?.[id] ?? '' }))), 6);
}
function aptBlock(ed, path, placeholder = {}) {
  return grid(ed.base.aptKeys.map((k) => field(ed.base.distNames?.[k] || k, select(ed, [...path, k], aptGrades(ed), { empty: placeholder[k] ? `(${placeholder[k]})` : '—' }))), 6);
}

// New ids come from the name and never change afterwards (renaming only changes the name).
export async function addNamed(ed, sectionPath, what, make, extraTaken = []) {
  const name = await ed.ask(`NEW ${what.toUpperCase()}`, 'Name');
  if (!name) return;
  const taken = new Set([...Object.keys(ed.get(sectionPath) || {}), ...extraTaken]);
  const id = slugId(name, taken);
  ed.set([...sectionPath, id], make(name, id), { structural: true });
  ed.go(sectionPath[0], id);
}

export async function removeNamed(ed, sectionPath, id, what) {
  const item = ed.get([...sectionPath, id]);
  if (!(await confirmBox('DELETE', `Delete ${what} ${item?.name || id}? Anything that refers to its id will show up in Check.`, 'Delete'))) return;
  ed.set([...sectionPath, id], undefined, { structural: true });
  ed.go(sectionPath[0]);
}

// ───────────────────────── Disc ─────────────────────────
const discSection = {
  id: 'meta', label: 'Disc',
  render(ed) {
    const assetOpts = Object.keys(ed.assets).filter((p) => p.endsWith('.mp3')).map((p) => [p, p.replace(/^assets\//, '')]);
    return h('div.stack',
      group('DISC', grid([
        field('Title', text(ed, ['meta', 'title'])),
        field('Subtitle', text(ed, ['meta', 'subtitle']), 'Shown under the name on the record.'),
        field('Author', text(ed, ['meta', 'author']), 'Required to export.'),
        field('Version', text(ed, ['meta', 'version'], { placeholder: '1.0.0', mono: true }), 'Required to export. Raise it for each release.'),
        field('Access', select(ed, ['meta', 'access'], [['open', 'Open (anyone can open it in the editor)'], ['play-only', 'Play-only']], { empty: false }), 'Play-only is a soft lock: the file can still be unzipped.'),
        field('Based on', text(ed, ['meta', 'basedOn']), 'Credit, if the disc started from someone else’s.'),
      ])),
      group('RECORD WALL', [
        field('Blurb', paras(ed, ['meta', 'blurb'], { rows: 5 }), 'Blank line between paragraphs.'),
        field('Content warning', text(ed, ['meta', 'warning'], { area: true, rows: 2 }), 'Optional. Shown on the record before starting.'),
        field('Dossier', pairs(ed, ['meta', 'dossier'], { rerender: ed.rerender })),
      ]),
      group('SLEEVE', grid([
        field('Symbol', text(ed, ['record', 'symbol'], { placeholder: '◎' }), 'One text glyph. No emoji.'),
        field('Sleeve', color(ed, ['record', 'sleeve'], '#efede6')),
        field('Ink', color(ed, ['record', 'ink'], '#111111')),
        field('Theme', h('div.row', select(ed, ['record', 'theme'], assetOpts, { empty: 'none' }), ed.uploadButton()), 'MP3. Plays on the wall, in races where it applies, and on endings.'),
      ], 2)),
    );
  },
};

// ───────────────────────── Protagonist ─────────────────────────
const protagonistSection = {
  id: 'protagonist', label: 'Protagonist',
  render(ed) {
    const P = ['protagonist'];
    return h('div.stack',
      group('WHO', grid([
        field('Name', text(ed, [...P, 'name']), 'Fixed. Players can’t rename her.'),
        field('Short name', text(ed, [...P, 'short'], { mono: true }), 'Speaker tag in scenes. Defaults to the name in capitals.'),
        field('Color', color(ed, [...P, 'color'], '#e8e8e8')),
        field('Age', num(ed, [...P, 'age'], { min: 10, max: 40, placeholder: 16 })),
        field('Nationality', text(ed, [...P, 'nationality'])),
        field('House', select(ed, [...P, 'house'], houseOpts(ed), { empty: 'none' })),
      ], 3), field('Bio', text(ed, [...P, 'bio'], { area: true, rows: 3 }))),
      group('START: STATS', statBlock(ed, [...P, 'start', 'stats'], { placeholder: Object.fromEntries(STAT_IDS.map((s) => [s, 250])) }), { note: 'Empty fields start at 250.' }),
      group('START: CEILINGS', statBlock(ed, [...P, 'start', 'roofs'], { placeholder: Object.fromEntries(STAT_IDS.map((s) => [s, 550])) }), { note: 'Empty fields start at 550.' }),
      group('START: APTITUDES', aptBlock(ed, [...P, 'start', 'apt'], { turf: 'A', dirt: 'D', sprint: 'C', mile: 'B', medium: 'A', long: 'B' })),
      group('START: OTHER', [
        grid([
          field('Running style', select(ed, [...P, 'start', 'style'], styleOpts(ed), { empty: '(stalker)' })),
          field('Money', num(ed, [...P, 'start', 'm', 'money'], { placeholder: 20000 })),
          field('Standing', num(ed, [...P, 'start', 'm', 'standing'], { placeholder: 0 })),
        ], 3),
        field('Traits', multi(ed, [...P, 'start', 'traits'], traitOpts(ed))),
        Object.keys(ed.disc.meters || {}).length ? group('BARS', grid(Object.entries(ed.disc.meters).map(([id, m]) => field(m.name || id, num(ed, [...P, 'start', 'm', id], { placeholder: m.start ?? 0 }))), 4)) : null,
        grid([
          field('Alcohol level at enrollment', select(ed, [...P, 'careerStart', 'level', 'alcohol'], [0, 1, 2, 3, 4].map((n) => [n, String(n)]), { empty: '(prologue decides)' })),
          field('Gambling level at enrollment', select(ed, [...P, 'careerStart', 'level', 'gambling'], [0, 1, 2, 3, 4].map((n) => [n, String(n)]), { empty: '(prologue decides)' })),
        ], 2),
        field('Flags', flagLines(ed, [...P, 'start', 'flags']), 'One per line. Set at the start of the game.'),
      ]),
      group('START: BONDS', bondsTable(ed)),
      group('JSON', json(ed, P, { rows: 10 }), { note: 'Everything above, as stored.', cls: 'raw' }),
    );
  },
};

// Flag names, one per line ↔ { name: true }.
function flagLines(ed, path) {
  const el = h('textarea', { rows: 2, class: 'mono', spellcheck: 'false' });
  el.value = Object.keys(ed.get(path) || {}).join('\n');
  el.addEventListener('input', () => {
    const names = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
    ed.set(path, names.length ? Object.fromEntries(names.map((n) => [n, true])) : undefined);
  });
  return el;
}

function bondsTable(ed) {
  const cast = castOpts(ed);
  if (!cast.length) return h('p.fh', 'Add characters first.');
  const P = ['protagonist', 'start', 'bonds'];
  return h('div.tbl', h('table',
    h('thead', h('tr', h('th', 'Character'), h('th', 'Met'), h('th', 'Bond'), h('th', 'Rivalry'))),
    h('tbody', cast.map(([id, name]) => h('tr', h('td', name), h('td', check(ed, [...P, id, 'met'], '')), h('td', num(ed, [...P, id, 'bond'], { min: 0, max: 100 })), h('td', num(ed, [...P, id, 'rivalry'], { min: 0, max: 100 })))))));
}

// ───────────────────────── Characters ─────────────────────────
const charactersSection = {
  id: 'cast', label: 'Characters',
  list: (ed) => Object.entries(ed.disc.cast || {}).map(([id, c]) => ({ id, label: c.name || id, tag: c.tier === 'major' ? 'major' : 'minor' })),
  render(ed, id) {
    if (!id) {
      return h('div.stack',
        h('p.fh', 'Major characters take turns in the living cast: Socialize, bonds, rivalry, invites, mail, gifts, romance if on. Minor characters are speakers, and can race in the world.'),
        h('div.row', btn('New character', () => addNamed(ed, ['cast'], 'character', (name) => ({ name, tier: 'minor' }), [ed.disc.protagonist?.id || 'hero', ...BASE_ROLES]), { cls: 'on' })),
        h('div.cards', castOpts(ed).map(([cid, name]) => btn(`${name}`, () => ed.go('cast', cid), { cls: 'card' }))));
    }
    const C = ['cast', id];
    const c = ed.get(C);
    if (!c) return h('p.fh', 'Not found.');
    const racer = !!c.racer;
    const major = c.tier === 'major';
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeNamed(ed, ['cast'], id, 'character'), { cls: 'small' })),
      group('PROFILE', [grid([
        field('Name', text(ed, [...C, 'name'])),
        field('Short name', text(ed, [...C, 'short'], { mono: true }), 'Speaker tag. Defaults to the name in capitals.'),
        field('Color', color(ed, [...C, 'color'], '#dddddd')),
        field('Tier', select(ed, [...C, 'tier'], [['minor', 'Minor (speaker)'], ['major', 'Major (living cast)']], { empty: false })),
        field('House', select(ed, [...C, 'house'], houseOpts(ed), { empty: 'none' })),
        field('Theme', select(ed, [...C, 'theme'], Object.keys(ed.assets).filter((p) => p.endsWith('.mp3')).map((p) => [p, p.replace(/^assets\//, '')]), { empty: 'none' }), 'Joins the race-music rule.'),
      ], 3),
      field('Bio', text(ed, [...C, 'bio'], { area: true, rows: 3 })),
      h('div.row', check(ed, [...C, 'romance'], 'Romanceable'), check(ed, [...C, 'noSocial'], 'Can’t be befriended'),
        h('span', { title: 'She can be socialized with, invite you and turn up wherever either of you is: abroad, at another school, after she moves away.' }, check(ed, [...C, 'global'], 'Global (reachable wherever you are)')))]),
      h('div.row', h('label.chk', h('input', { type: 'checkbox', checked: racer || null, onchange: (e) => { ed.set([...C, 'racer'], e.target.checked ? { cy: 1 } : undefined, { structural: true }); ed.rerender(); } }), h('span', 'Races in the world'))),
      racer ? group('RACING', [
        grid([
          field('Career year at the start', num(ed, [...C, 'racer', 'cy'], { min: -5, max: 8, placeholder: 1 }), '1 = debut year.'),
          field('Style', select(ed, [...C, 'racer', 'style'], styleOpts(ed), { empty: '(stalker)' })),
          field('Circuit', select(ed, [...C, 'racer', 'circuit', 'default'], CIRCUIT_OPTS, { empty: '(the career’s home)' }), 'Racers on another circuit are abroad: out of reach unless Global.'),
          field('Enters fitting G1s', num(ed, [...C, 'racer', 'schedule', 'auto'], { min: 0, max: 1, step: 0.05, placeholder: 0 }), 'Chance, 0 to 1.'),
          field('Retires after', num(ed, [...C, 'racer', 'retireAfter'], { placeholder: '' }), 'Last calendar year she races.'),
          field('World rank target', num(ed, [...C, 'racer', 'star', 'rank'], { min: 1, max: 5 }), 'Top five only.'),
        ], 3),
        field('Peak stats', statBlock(ed, [...C, 'racer', 'peak'])),
        field('Aptitudes', aptBlock(ed, [...C, 'racer', 'apt'])),
        field('Traits', multi(ed, [...C, 'racer', 'traits'], traitOpts(ed))),
      ]) : null,
      major ? group('LIVING CAST', [
        grid([
          field('Socialize weight', num(ed, [...C, 'life', 'social'], { placeholder: 1 })),
          field('Train weight', num(ed, [...C, 'life', 'train'], { placeholder: 1 })),
          field('Rest weight', num(ed, [...C, 'life', 'rest'], { placeholder: 0.5 })),
          field('Out weight', num(ed, [...C, 'life', 'out'], { placeholder: 0.5 })),
        ], 4),
        grid([
          field('Seeks you out', numOrExpr(ed, [...C, 'life', 'reach'], { placeholder: 'met ? min(0.6, 0.2 + bond / 250) : 0' }), 'Chance per turn. Names: bond, rivalry, rstage, met, romance.'),
          field('Writes to you', numOrExpr(ed, [...C, 'life', 'mailRate'], { placeholder: 'met ? 0.05 + bond / 900 : 0' }), 'Chance per turn.'),
        ], 2),
        field('Her words', json(ed, ['castLife', 'words', id], { rows: 6, placeholder: '{ "invites": [...], "mail": [...], "goals": [...], "recap": [...] }' }), 'Invites, letters, what she’s after each month, recap lines (the game’s castLife shape). Gift tastes: Shop & gifts.'),
      ]) : null,
      group('JSON', json(ed, C, { rows: 10 }), { cls: 'raw' }),
    );
  },
};

// ───────────────────────── Traits ─────────────────────────
const RACE_MODS = [
  ['noiseSensitivity', 'Noise sensitivity', 'num', '0 to 1: how hard crowd noise hits.'],
  ['noiseAura', 'Noise aura', 'num', 'Makes noise for runners nearby.'],
  ['intimidate', 'Intimidation', 'num', 'Bonus to intimidation, 0 to 1.'],
  ['awareness', 'Awareness', 'num', '± to reading the field.'],
  ['bigStage', 'Big stage', 'num', 'Speed bonus in G1s and big crowds.'],
  ['noiseImmune', 'Ignores noise', 'bool'],
  ['intimidateImmune', 'Can’t be intimidated', 'bool'],
];
// The older trait blocks (race modifiers, bar multipliers, counts as…), shown folded under the
// modular parts in the Traits tab (js/editor/traits.js).
export function traitExtras(ed, T, id) {
  return [
    group('IN RACES', grid(RACE_MODS.map(([k, label, type, help]) => (type === 'bool' ? h('div', check(ed, [...T, 'race', k], label)) : field(label, num(ed, [...T, 'race', k], { step: 0.05 }), help))), 3), { closed: true }),
    group('BAR MULTIPLIERS', [
      h('p.fh', 'Multipliers while she has the trait. 2 doubles, 0.5 halves, 0 stops it. (The same as a part; older discs use these.)'),
      h('div.tbl', h('table', h('thead', h('tr', h('th', 'Bar'), h('th', 'Rises ×'), h('th', 'Drops ×'))),
        h('tbody', meterOpts(ed).map(([mid, label]) => h('tr', h('td', label), h('td', num(ed, [...T, 'mods', 'gain', mid], { step: 0.05, placeholder: 1 })), h('td', num(ed, [...T, 'mods', 'relief', mid], { step: 0.05, placeholder: 1 }))))))),
      grid([
        field('Bond gains ×', num(ed, [...T, 'mods', 'bondGain'], { step: 0.05, placeholder: 1 })),
        h('div', check(ed, [...T, 'mods', 'bondNoFloor'], 'Small bond gains can round to 0')),
      ], 2),
      field('Except with', multi(ed, [...T, 'bondExempt'], castOpts(ed))),
    ], { closed: true }),
    group('LINKS', [
      field('Counts as', multi(ed, [...T, 'as'], traitOpts(ed).filter(([x]) => x !== id)), 'She also counts as having these (their effects and checks apply).'),
      field('Opens evening options', multi(ed, [...T, 'unlocks', 'evening'], [['trouble', 'Find trouble']])),
    ], { closed: true }),
    group('JSON', json(ed, T, { rows: 8 }), { cls: 'raw', closed: true }),
  ];
}

// ───────────────────────── Bars ─────────────────────────
const barsSection = {
  id: 'meters', label: 'Bars',
  list: (ed) => Object.entries(ed.disc.meters || {}).map(([id, m]) => ({ id, label: m.name || id })),
  render(ed, id) {
    if (!id) {
      return h('div.stack',
        h('p.fh', 'Your own bars, next to Energy, Stress and Money. Scenes and rules raise and lower them; conditions read them.'),
        h('div.row', btn('New bar', () => addNamed(ed, ['meters'], 'bar', (name) => ({ name, min: 0, max: 100, start: 0, display: 'bar' }), RESERVED_METERS), { cls: 'on' })));
    }
    const M = ['meters', id];
    if (!ed.get(M)) return h('p.fh', 'Not found.');
    const otherBars = meterOpts(ed).filter(([x]) => x !== id);
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeNamed(ed, ['meters'], id, 'bar'), { cls: 'small' })),
      group('BAR', [grid([
        field('Name', text(ed, [...M, 'name'])),
        field('Shown as', select(ed, [...M, 'display'], [['bar', 'Bar'], ['band', 'Bar + word'], ['hidden', 'Hidden']], { empty: false })),
        h('div', check(ed, [...M, 'danger'], 'Red (bad when high)')),
        field('Min', num(ed, [...M, 'min'], { placeholder: 0 })),
        field('Max', num(ed, [...M, 'max'], { placeholder: 100 })),
        field('Start', num(ed, [...M, 'start'], { placeholder: 0 })),
      ], 3), field('Description', text(ed, [...M, 'desc'], { area: true, rows: 2 }), 'Shown when the player hovers it.')]),
      ed.get([...M, 'display']) === 'band' ? group('WORDS', table(ed, [...M, 'bands'], [
        { key: 0, label: 'From', input: (e, p) => num(e, p) },
        { key: 1, label: 'Word', input: (e, p) => text(e, p) },
      ], { make: () => [0, ''], addLabel: 'Add word', rerender: ed.rerender })) : null,
      group('RISES GET HARDER', grid([
        field('Per', num(ed, [...M, 'gainCurve', 'per'], { min: 1 }), 'Rises × (1 − value ÷ per).'),
        field('Floor', num(ed, [...M, 'gainCurve', 'floor'], { min: 0, max: 1, step: 0.05 }), 'Never less than this share.'),
      ], 2), { note: 'Optional. Leave empty for plain rises.' }),
      group('EACH POINT LOST MOVES', grid(otherBars.map(([mid, label]) => field(label, num(ed, [...M, 'onDrop', mid], { step: 0.5 }))), 4), { note: 'Optional. Like Self-worth: each point lost adds Fracture.' }),
      group('JSON', json(ed, M, { rows: 8 }), { cls: 'raw' }),
    );
  },
};

// ───────────────────────── Rules (config) ─────────────────────────
// Every number in the game's config, with the game's value as the placeholder. Empty = the game's.
const words = (k) => k.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase();
function configTree(ed, base, path, depth = 0) {
  const out = [];
  for (const [k0, v] of Object.entries(base)) {
    const p = [...path, k0];
    const k = words(k0);
    if (typeof v === 'function') { out.push(field(k, h('span.dim', '(code in the game; in a disc, see Goals)'))); continue; }
    if (typeof v === 'number') out.push(field(k, num(ed, p, { placeholder: v })));
    else if (typeof v === 'boolean') out.push(field(k, select(ed, p, [[true, 'yes'], [false, 'no']], { empty: `(${v ? 'yes' : 'no'})` })));
    else if (typeof v === 'string') out.push(field(k, text(ed, p, { placeholder: v })));
    else if (Array.isArray(v)) out.push(field(k, json(ed, p, { rows: 3, placeholder: JSON.stringify(v) })));
    else if (v && typeof v === 'object') {
      const inner = configTree(ed, v, p, depth + 1);
      out.push(h('details.cfg', { open: depth === 0 && Object.keys(v).length < 8 ? true : null }, h('summary', k), h('div.fgrid.cfg-g', inner)));
    }
  }
  return out;
}
const rulesSection = {
  id: 'config', label: 'Rules',
  render(ed) {
    return h('div.stack',
      h('p.fh', 'The game’s numbers. The faint value is the game’s; type one to change it for this disc, empty it to go back.'),
      h('div.fgrid.cfg-g', configTree(ed, ed.base.config, ['config'])));
  },
};

// ───────────────────────── Stats ─────────────────────────
const statsSection = {
  id: 'stats', label: 'Stats',
  render(ed) {
    return h('div.stack',
      h('p.fh', 'Still six stats, each with its job in races. You can rename them.'),
      h('div.tbl', h('table', h('thead', h('tr', h('th', 'Stat'), h('th', 'Name'), h('th', 'Short'), h('th', 'Description'))),
        h('tbody', ed.base.stats.map((s) => h('tr', h('td.dim', s.name), h('td', text(ed, ['stats', s.id, 'name'], { placeholder: s.name })), h('td', text(ed, ['stats', s.id, 'short'], { placeholder: s.short || '' })), h('td', text(ed, ['stats', s.id, 'desc'], { placeholder: s.desc || '' }))))))),
      group('GRADE BANDS', json(ed, ['stats', 'gradeBands'], { rows: 6, placeholder: JSON.stringify(ed.base.gradeBands) }), { note: 'Optional. Empty uses the game’s.' }),
    );
  },
};

// ───────────────────────── Events and endings ─────────────────────────
const TRIGGERS = [['turn', 'Start of a turn'], ['race_before', 'Before a race'], ['race_after', 'After a race'], ['year_end', 'End of the year'], ['graduation', 'Graduation'], ['expelled', 'Expelled'], ['tier', 'New ranking tier'], ['summit', 'World No.1'], ['retire', 'Retiring'], ['inheritance', 'Inheritance']];
const POOLS = ['outing:quiet', 'outing:town', 'outing:night', 'train', 'rest', 'work', 'clinic', 'craving:alcohol', 'craving:gambling', 'bet:won', 'bet:lost', 'race:after', 'sleep', 'call:home', 'date', 'intro'];

const evIndex = (ed, list, id) => (ed.disc[list] || []).findIndex((e) => e.id === id);
const allEventIds = (ed) => new Set([...(ed.disc.events || []), ...(ed.disc.endings || [])].map((e) => e.id));

async function addEvent(ed, list, what, make) {
  const title = await ed.ask(`NEW ${what.toUpperCase()}`, 'Title');
  if (!title) return;
  const id = slugId(`${list === 'endings' ? 'end' : 'ev'} ${title}`, allEventIds(ed)).replace(/_/g, '.').replace(/^(ev|end)\./, '$1.');
  ed.set([list], [...(ed.disc[list] || []), make(title, id)], { structural: true });
  ed.go(list, id);
}

function whenPlays(ed, E) {
  const ev = ed.get(E);
  const mode = ev.at ? 'at' : ev.trigger ? 'trigger' : ev.pool ? 'pool' : 'none';
  const setMode = (m) => {
    const n = { ...ed.get(E) };
    delete n.at; delete n.trigger; delete n.pool;
    if (m === 'at') n.at = { programYear: 1, turn: 0 };
    if (m === 'trigger') n.trigger = 'turn';
    if (m === 'pool') n.pool = `social:${Object.keys(ed.disc.cast || {})[0] || 'someone'}`;
    ed.set(E, n, { structural: true });
    ed.rerender();
  };
  const pools = [...Object.keys(ed.disc.cast || {}).flatMap((id) => [`social:${id}`, `evening:${id}`, `invite:${id}`]), ...POOLS];
  const dl = h('datalist', { id: 'pool-list' }, pools.map((p) => h('option', { value: p })));
  return group('WHEN IT PLAYS', [
    h('div.row', ...[['at', 'On a date'], ['trigger', 'At a moment'], ['pool', 'From an action'], ['none', 'Only when called']].map(([m, l]) => btn(l, () => setMode(m), { cls: `small${m === mode ? ' on' : ''}` }))),
    mode === 'at' ? grid([
      field('Program year', num(ed, [...E, 'at', 'programYear'], { min: 1, max: 3 }), 'Or leave empty and use career year.'),
      field('Career year', num(ed, [...E, 'at', 'careerYear'], { min: 1 })),
      field('Calendar year', num(ed, [...E, 'at', 'calYear'])),
      field('Turn (0–23)', num(ed, [...E, 'at', 'turn'], { min: 0, max: 23 }), '0 = early January, 23 = late December.'),
    ], 4) : null,
    mode === 'trigger' ? field('Moment', select(ed, [...E, 'trigger'], TRIGGERS, { empty: false })) : null,
    mode === 'pool' ? field('Action', h('div', (() => { const t = text(ed, [...E, 'pool'], { mono: true }); t.setAttribute('list', 'pool-list'); return t; })(), dl), 'social:<id> plays when she socializes with that character; outing:town on a town outing…') : null,
    mode === 'none' ? h('p.fh', 'Plays only from the prologue list, a [goto]-less queue effect, or a rule.') : null,
    h('div.f', h('span.fl', 'Only if'), condBuilder(ed, ev.when, (c) => ed.set([...E, 'when'], c))),
    grid([
      field('Chance', num(ed, [...E, 'chance'], { min: 0, max: 1, step: 0.05, placeholder: 1 })),
      field('Once', select(ed, [...E, 'once'], [[true, 'once'], [false, 'can repeat']], { empty: mode === 'pool' ? '(can repeat)' : '(once)' })),
      field('Cooldown (turns)', num(ed, [...E, 'cooldown'], { min: 0 })),
      field('Priority', num(ed, [...E, 'priority'])),
      field('Weight', num(ed, [...E, 'weight'], { min: 0 })),
      field('Group', text(ed, [...E, 'group'], { mono: true }), 'One scene per group per turn.'),
    ], 6),
  ]);
}

function sceneTail(ed, E, list) {
  const idx = E[1];
  return [
    group('SCENE', beatEditor(ed, [...E, 'beats'])),
    group('PREVIEW', previewPanel(ed, () => ({ ...ed.get(E), isEnding: list === 'endings' }))),
    group('JSON', json(ed, E, { rows: 10 }), { cls: 'raw' }),
  ];
}

function renameField(ed, list, E) {
  const el = h('input', { type: 'text', class: 'mono', value: ed.get([...E, 'id']) });
  el.addEventListener('change', () => {
    const v = el.value.trim();
    if (!v || allEventIds(ed).has(v)) { el.value = ed.get([...E, 'id']); return; }
    ed.set([...E, 'id'], v, { structural: true });
    ed.go(list, v);
  });
  return field('Id', el, 'Other scenes and rules refer to this. Check lists anything left pointing at the old one.');
}

const eventsSection = {
  id: 'events', label: 'Events',
  list: (ed) => (ed.disc.events || []).map((e) => ({ id: e.id, label: e.title ? `${e.title}` : e.id })),
  render(ed, id) {
    if (!id) {
      return h('div.stack',
        h('div.row', btn('New event', () => addEvent(ed, 'events', 'event', (title, eid) => ({ id: eid, title: title.toUpperCase(), trigger: 'turn', once: true, beats: ['Something happens.'] })), { cls: 'on' })),
        h('div.tbl', h('table', h('thead', h('tr', h('th', 'Id'), h('th', 'Title'), h('th', 'Plays'))),
          h('tbody', (ed.disc.events || []).map((e) => h('tr', { style: { cursor: 'pointer' }, onclick: () => ed.go('events', e.id) }, h('td.mono', e.id), h('td', e.title || ''), h('td.dim', e.at ? `turn ${e.at.turn}${e.at.programYear ? `, Program year ${e.at.programYear}` : ''}` : e.trigger || e.pool || '(called)')))))));
    }
    const i = evIndex(ed, 'events', id);
    if (i < 0) return h('p.fh', 'Not found.');
    const E = ['events', i];
    return h('div.stack',
      h('div.row', h('span.grow'), btn('Delete', async () => {
        if (!(await confirmBox('DELETE', `Delete the event ${id}?`, 'Delete'))) return;
        const l = [...ed.disc.events]; l.splice(i, 1); ed.set(['events'], l, { structural: true }); ed.go('events');
      }, { cls: 'small' })),
      ed.get([...E, 'draft']) ? group('COPIED FROM THE GAME: NOTES', [h('ul.lib-notes', [].concat(ed.get([...E, 'draft'])).map((n) => h('li', n))), btn('Done with these', () => { ed.set([...E, 'draft'], undefined, { structural: true }); ed.rerender(); }, { cls: 'small' })]) : null,
      group('EVENT', grid([
        renameField(ed, 'events', E),
        field('Title', text(ed, [...E, 'title'])),
        field('Subtitle', text(ed, [...E, 'sub'])),
        field('Title card', select(ed, [...E, 'card'], [[false, 'small header']], { empty: '(full card)' })),
      ], 4)),
      whenPlays(ed, E),
      ...sceneTail(ed, E, 'events'));
  },
};

const endingsSection = {
  id: 'endings', label: 'Endings',
  list: (ed) => (ed.disc.endings || []).map((e) => ({ id: e.id, label: e.title || e.id })),
  render(ed, id) {
    if (!id) {
      return h('div.stack',
        h('p.fh', 'Checked when she retires (or an effect ends the career), highest priority first; the first whose condition holds is hers. One without a condition is the fallback.'),
        h('div.row', btn('New ending', () => addEvent(ed, 'endings', 'ending', (title, eid) => ({ id: eid, title: title.toUpperCase(), tier: 'GOOD', priority: 10, hint: '', beats: ['How it ends.', { card: `ENDING · ${title.toUpperCase()}` }] })), { cls: 'on' })));
    }
    const i = evIndex(ed, 'endings', id);
    if (i < 0) return h('p.fh', 'Not found.');
    const E = ['endings', i];
    return h('div.stack',
      h('div.row', h('span.grow'), btn('Delete', async () => {
        if (!(await confirmBox('DELETE', `Delete the ending ${id}?`, 'Delete'))) return;
        const l = [...ed.disc.endings]; l.splice(i, 1); ed.set(['endings'], l, { structural: true }); ed.go('endings');
      }, { cls: 'small' })),
      group('ENDING', [grid([
        renameField(ed, 'endings', E),
        field('Title', text(ed, [...E, 'title'])),
        field('Tier', text(ed, [...E, 'tier'], { placeholder: 'GOOD' }), 'A word on the codex card: BAD, GOOD, CANON…'),
        field('Priority', num(ed, [...E, 'priority'], { placeholder: 0 }), 'Higher is checked first.'),
      ], 4),
      field('Hint', text(ed, [...E, 'hint']), 'Shown in the codex before it’s found.'),
      h('div.f', h('span.fl', 'Condition'), condBuilder(ed, ed.get([...E, 'when']), (c) => ed.set([...E, 'when'], c)), h('span.fh', 'Empty: the fallback.'))]),
      ...sceneTail(ed, E, 'endings'));
  },
};

const openingSection = {
  id: 'opening', label: 'Opening',
  render(ed) {
    const ids = (ed.disc.events || []).map((e) => e.id);
    const chapters = [].concat(ed.disc.opening?.prologue || []);
    return h('div.stack',
      h('p.fh', 'Prologue chapters, played in order before enrollment. Leave empty to start at enrollment.'),
      group('CHAPTERS', [prologueList(ed, chapters)], { note: '↑ and ↓ change the order. The first one plays first.' }),
      group('EVENTS IN THIS DISC', h('div.cards', ids.map((x) => h('button.btn.card', { type: 'button', title: chapters.includes(x) ? 'Already a chapter' : 'Add as the last chapter', disabled: chapters.includes(x) || null,
        onclick: () => { setPrologue(ed, [...chapters, x]); } }, x)))),
      group('CHARACTER CREATOR', [
        h('div', check(ed, ['opening', 'creator', 'on'], 'Let the player shape her before the Program (her name stays yours)')),
        ed.disc.opening?.creator?.on ? [
          grid([field('Title', text(ed, ['opening', 'creator', 'title'], { placeholder: 'WHO YOU ARE' })), field('Plays', select(ed, ['opening', 'creator', 'at'], [['start', 'before the chapters'], ['end', 'after the chapters']], { empty: false }))], 2),
          field('Opening lines', paras(ed, ['opening', 'creator', 'intro'], { rows: 3 })),
          field('Running styles to pick from', multi(ed, ['opening', 'creator', 'styles'], styleOpts(ed))),
          field('Traits to pick one from', multi(ed, ['opening', 'creator', 'traits'], traitOpts(ed))),
          grid([field('Stat picks', num(ed, ['opening', 'creator', 'points'], { min: 0, max: 10, placeholder: 0 })), field('Each pick adds', num(ed, ['opening', 'creator', 'step'], { min: 1, max: 100, placeholder: 20 }), 'To the stat and its ceiling.')], 2),
        ] : null,
      ]));
  },
};

// The prologue as an ordered list: each chapter an event, moved with ↑ ↓, removed with ✕.
function setPrologue(ed, list) {
  ed.set(['opening', 'prologue'], list.length ? list : undefined, { structural: true });
  ed.rerender();
}
function prologueList(ed, chapters) {
  const titles = Object.fromEntries((ed.disc.events || []).map((e) => [e.id, e.title || '']));
  const move = (i, d) => { const l = [...chapters]; [l[i], l[i + d]] = [l[i + d], l[i]]; setPrologue(ed, l); };
  const rows = chapters.map((id, i) => h('tr',
    h('td.dim', String(i + 1)),
    h('td', h('span.mono', id), titles[id] ? h('span.dim', ` · ${titles[id]}`) : id in titles ? null : h('span.bad', ' (no such event)')),
    h('td.ops',
      btn('↑', () => move(i, -1), { cls: 'small ghost', title: 'Play earlier', disabled: i === 0 }),
      btn('↓', () => move(i, 1), { cls: 'small ghost', title: 'Play later', disabled: i === chapters.length - 1 }),
      btn('✕', () => { const l = [...chapters]; l.splice(i, 1); setPrologue(ed, l); }, { cls: 'small ghost', title: 'Remove' }))));
  const free = (ed.disc.events || []).filter((e) => !chapters.includes(e.id));
  const add = h('select', {}, h('option', { value: '' }, free.length ? '+ add a chapter…' : '(every event is a chapter)'), free.map((e) => h('option', { value: e.id }, e.title ? `${e.id} · ${e.title}` : e.id)));
  add.addEventListener('change', () => { if (add.value) setPrologue(ed, [...chapters, add.value]); });
  return h('div.tbl', chapters.length ? h('table', h('tbody', rows)) : h('p.dim', 'No chapters: the career starts at enrollment.'), add);
}

// ───────────────────────── JSON-only sections ─────────────────────────
const RAW = [
  ['castLife', 'Cast life', '{ "words", "startRel", "noticeBoost" }: per-character invites, mail, monthly goals and recap lines; starting relations between characters.'],
  ['career', 'Career', 'Other career blocks (reactions, callHome, hailOptions, innerVoice, mornings, diary, crises…). See docs/editor/DISC_FORMAT.md.'],
];
const rawSections = RAW.map(([id, label, note]) => ({
  id, label, raw: true,
  render(ed) {
    return h('div.stack', h('p.fh', note), json(ed, [id], { rows: 28 }));
  },
}));

export const SECTIONS = [discSection, protagonistSection, manualSection, charactersSection, traitsSection, barsSection, rulesSection, statsSection, openingSection, eventsSection, endingsSection, ...PASS8_SECTIONS, advancedSection, librarySection, testSection, ...rawSections];
export const sectionById = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));
