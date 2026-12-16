// The editor's sections: what the sidebar lists and the form each one shows.
// A section is { id, label, list?(ed) → [{ id, label }], render(ed, itemId) → element }.
// Sections without a form yet (pass 7/8) edit their JSON directly.
import { h, btn, confirmBox } from '../ui/dom.js';
import { field, text, num, paras, lines, select, check, color, multi, numOrExpr, json, table, pairs, group, grid } from './forms.js';
import { slugId } from '../disc/format.js';
import { BASE_ROLES } from '../disc/compile.js';

const STAT_IDS = ['speed', 'stamina', 'strength', 'willpower', 'intelligence', 'charisma'];
const RESERVED_METERS = ['energy', 'stress', 'mood', 'money', 'debt', 'renown', 'standing', 'alcohol', 'gambling'];

const statOpts = (ed) => ed.base.stats.map((s) => [s.id, ed.disc.stats?.[s.id]?.name || s.name]);
const aptGrades = (ed) => Object.keys(ed.base.apt).map((g) => [g, g]);
const styleOpts = (ed) => Object.entries(ed.base.styles).map(([id, s]) => [id, s.name || id]);
const houseOpts = (ed) => Object.entries({ ...ed.base.houses, ...(ed.disc.houses || {}) }).map(([id, x]) => [id, x.name || id]);
const traitOpts = (ed) => Object.entries({ ...ed.base.traits, ...(ed.disc.traits || {}) }).map(([id, t]) => [id, t.name || id, t.desc]);
const castOpts = (ed) => Object.entries(ed.disc.cast || {}).map(([id, c]) => [id, c.name || id]);
export const meterIds = (ed) => [...RESERVED_METERS, ...Object.keys(ed.disc.meters || {})];
const meterOpts = (ed) => meterIds(ed).map((id) => [id, ed.disc.meters?.[id]?.name || ed.base.coreMeters[id]?.label || id]);

function statBlock(ed, path, { placeholder } = {}) {
  return grid(STAT_IDS.map((id) => field(ed.disc.stats?.[id]?.name || ed.base.statById[id].name, num(ed, [...path, id], { min: 0, max: 1200, placeholder: placeholder?.[id] ?? '' }))), 6);
}
function aptBlock(ed, path, placeholder = {}) {
  return grid(ed.base.aptKeys.map((k) => field(ed.base.distNames?.[k] || k, select(ed, [...path, k], aptGrades(ed), { empty: placeholder[k] ? `(${placeholder[k]})` : '—' }))), 6);
}

// New ids come from the name and never change afterwards (renaming only changes the name).
async function addNamed(ed, sectionPath, what, make, extraTaken = []) {
  const name = await ed.ask(`NEW ${what.toUpperCase()}`, 'Name');
  if (!name) return;
  const taken = new Set([...Object.keys(ed.get(sectionPath) || {}), ...extraTaken]);
  const id = slugId(name, taken);
  ed.set([...sectionPath, id], make(name, id), { structural: true });
  ed.go(sectionPath[0], id);
}

async function removeNamed(ed, sectionPath, id, what) {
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
        field('Colour', color(ed, [...P, 'color'], '#e8e8e8')),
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
        field('Colour', color(ed, [...C, 'color'], '#dddddd')),
        field('Tier', select(ed, [...C, 'tier'], [['minor', 'Minor (speaker)'], ['major', 'Major (living cast)']], { empty: false })),
        field('House', select(ed, [...C, 'house'], houseOpts(ed), { empty: 'none' })),
        field('Theme', select(ed, [...C, 'theme'], Object.keys(ed.assets).filter((p) => p.endsWith('.mp3')).map((p) => [p, p.replace(/^assets\//, '')]), { empty: 'none' }), 'Joins the race-music rule.'),
      ], 3),
      field('Bio', text(ed, [...C, 'bio'], { area: true, rows: 3 })),
      h('div.row', check(ed, [...C, 'romance'], 'Romanceable'), check(ed, [...C, 'noSocial'], 'Can’t be befriended'))]),
      h('div.row', h('label.chk', h('input', { type: 'checkbox', checked: racer || null, onchange: (e) => { ed.set([...C, 'racer'], e.target.checked ? { cy: 1 } : undefined, { structural: true }); ed.rerender(); } }), h('span', 'Races in the world'))),
      racer ? group('RACING', [
        grid([
          field('Career year at the start', num(ed, [...C, 'racer', 'cy'], { min: -5, max: 8, placeholder: 1 }), '1 = debut year.'),
          field('Style', select(ed, [...C, 'racer', 'style'], styleOpts(ed), { empty: '(stalker)' })),
          field('Circuit', select(ed, [...C, 'racer', 'circuit', 'default'], [['JP', 'Japan'], ['EU', 'Europe'], ['US', 'America'], ['OC', 'Oceania'], ['AS', 'Asia']], { empty: '(Japan)' })),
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
        field('Gifts she loves', multi(ed, [...C, 'gifts', 'love'], Object.entries(ed.base.items).map(([iid, it]) => [iid, it.name || iid]))),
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
const traitsSection = {
  id: 'traits', label: 'Traits',
  list: (ed) => Object.entries(ed.disc.traits || {}).map(([id, t]) => ({ id, label: t.name || id })),
  render(ed, id) {
    if (!id) {
      return h('div.stack',
        h('p.fh', 'The game’s traits are available already. Add your own here, or one with a game trait’s id to change it for this disc.'),
        h('div.row', btn('New trait', () => addNamed(ed, ['traits'], 'trait', (name) => ({ name, kind: 'quirk', desc: '' })), { cls: 'on' })),
        group('IN THE GAME', h('div.cards', Object.entries(ed.base.traits).map(([tid, t]) => h('span.card.ro', { title: t.desc }, t.name)))));
    }
    const T = ['traits', id];
    if (!ed.get(T)) return h('p.fh', 'Not found.');
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeNamed(ed, ['traits'], id, 'trait'), { cls: 'small' })),
      group('TRAIT', [grid([
        field('Name', text(ed, [...T, 'name'])),
        field('Kind', select(ed, [...T, 'kind'], [['gift', 'Gift'], ['curse', 'Curse'], ['scar', 'Scar'], ['quirk', 'Quirk']], { empty: false })),
      ], 2), field('Description', text(ed, [...T, 'desc'], { area: true, rows: 3 }))]),
      group('IN RACES', grid(RACE_MODS.map(([k, label, type, help]) => (type === 'bool' ? h('div', check(ed, [...T, 'race', k], label)) : field(label, num(ed, [...T, 'race', k], { step: 0.05 }), help))), 3)),
      group('ON HER BARS', [
        h('p.fh', 'Multipliers while she has the trait. 2 doubles, 0.5 halves, 0 stops it.'),
        h('div.tbl', h('table', h('thead', h('tr', h('th', 'Bar'), h('th', 'Rises ×'), h('th', 'Drops ×'))),
          h('tbody', meterOpts(ed).map(([mid, label]) => h('tr', h('td', label), h('td', num(ed, [...T, 'mods', 'gain', mid], { step: 0.05, placeholder: 1 })), h('td', num(ed, [...T, 'mods', 'relief', mid], { step: 0.05, placeholder: 1 }))))))),
        grid([
          field('Bond gains ×', num(ed, [...T, 'mods', 'bondGain'], { step: 0.05, placeholder: 1 })),
          h('div', check(ed, [...T, 'mods', 'bondNoFloor'], 'Small bond gains can round to 0')),
        ], 2),
        field('Except with', multi(ed, [...T, 'bondExempt'], castOpts(ed))),
        field('Counts as', multi(ed, [...T, 'as'], traitOpts(ed).filter(([x]) => x !== id)), 'She also counts as having these (their effects and checks apply).'),
        field('Opens evening options', multi(ed, [...T, 'unlocks', 'evening'], [['trouble', 'Find trouble']])),
      ]),
      group('JSON', json(ed, T, { rows: 8 }), { cls: 'raw' }),
    );
  },
};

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

// ───────────────────────── JSON-only sections (forms come in passes 7 and 8) ─────────────────────────
const RAW = [
  ['opening', 'Opening', 'Prologue: { "prologue": ["event ids in order"] }.'],
  ['events', 'Events', 'A list of scenes (docs/CONTENT_GUIDE.md). The beat editor comes next.'],
  ['endings', 'Endings', 'A list. One without "when" is the fallback. At least one is needed to export.'],
  ['logic', 'Logic', 'Rules: [{ "id", "trigger", "when", "do" }]. See docs/editor/DISC_FORMAT.md.'],
  ['goals', 'Goals', 'Program rules and the win condition.'],
  ['calendar', 'Calendar', '{ "startYear", "add", "remove", "edit" }.'],
  ['world', 'World', '{ "knights", "script", "commonEvents" }.'],
  ['houses', 'Houses', 'Houses by id, added to the game’s.'],
  ['inheritance', 'Inheritance', '{ "sources": [{ "id", "when", "strength" }] }.'],
  ['castLife', 'Cast life', '{ "words", "startRel", "noticeBoost" }.'],
  ['romance', 'Romance', '{ "characters", "stages", "dates" }.'],
  ['actions', 'Hub actions', 'Extra day actions.'],
  ['shop', 'Shop', '{ "items", "sendHome" }.'],
  ['art', 'Art', 'Text art by key.'],
  ['career', 'Career', 'Other career blocks (reactions, callHome, hailOptions, innerVoice…).'],
];
const rawSections = RAW.map(([id, label, note]) => ({
  id, label, raw: true,
  render(ed) {
    return h('div.stack', h('p.fh', note), json(ed, [id], { rows: 28 }));
  },
}));

export const SECTIONS = [discSection, protagonistSection, charactersSection, traitsSection, barsSection, rulesSection, statsSection, ...rawSections];
export const sectionById = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));
