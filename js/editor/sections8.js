// The editor's pass-8 sections (PLAN §5.2): calendar & races, world, academies, houses &
// inheritance, goals, romance, shop & dates, hub actions, logic, audio & voices.
import { h, btn, confirmBox } from '../ui/dom.js';
import { field, text, num, lines, select, check, color, multi, numOrExpr, json, table, group, grid, getIn } from './forms.js';
import { condBuilder, effectBuilder, raceOpts } from './builders.js';
import { CIRCUITS, HOME_COURSES } from '../engine/races.js';
import { discHome, homeTierNames } from '../disc/compile.js';
import { addNamed, removeNamed, statOpts, styleOpts, houseOpts, traitOpts, castOpts, CIRCUIT_OPTS } from './sections.js';
import { TRIGGERS, WATCHES } from '../engine/rules.js';
import { slugId } from '../disc/format.js';
import { sfx } from '../ui/sfx.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const GRADES = [['G1', 'G1'], ['G2', 'G2'], ['G3', 'G3'], ['OP', 'Open'], ['Pre-OP', 'Pre-Open'], ['Debut', 'Debut']];
const eventOpts = (ed) => [...(ed.disc.events || [])].map((e) => [e.id, e.title ? `${e.id} · ${e.title}` : e.id]);
const endingOpts = (ed) => (ed.disc.endings || []).map((e) => [e.id, e.title || e.id]);
const majorOpts = (ed) => Object.entries(ed.disc.cast || {}).filter(([, c]) => c.tier === 'major').map(([id, c]) => [id, c.name || id]);
// The turns of a year, for goal deadlines: [0, 'Early January'] … [23, 'Late December'].
const TURN_OPTS = MONTHS.flatMap((m, i) => [[i * 2, `Early ${m}`], [i * 2 + 1, `Late ${m}`]]);
const itemOpts = (ed) => Object.entries({ ...ed.base.items, ...(ed.disc.shop?.items || {}) }).map(([id, it]) => [id, it.name || id]);
const cond = (ed, path, label, help) => h('div.f', h('span.fl', label), condBuilder(ed, ed.get(path), (c) => ed.set(path, c)), help ? h('span.fh', help) : null);
const effects = (ed, path, label, help) => h('div.f', h('span.fl', label), effectBuilder(ed, ed.get(path), (e) => ed.set(path, e)), help ? h('span.fh', help) : null);
// Text input bound to a table cell path (table() columns).
const col = (key, label, make) => ({ key, label, input: make });
const tx = (opts) => (ed, p) => text(ed, p, opts);
const nm = (opts) => (ed, p) => num(ed, p, opts);
const sl = (opts, o2) => (ed, p) => select(ed, p, typeof opts === 'function' ? opts(ed) : opts, o2);

// Items in an array, by their `id` field: [{ id, label }] for the sidebar, and the index of one.
const arrList = (key, labelOf = (x) => x.label || x.id) => (ed) => (getIn(ed.disc, key) || []).map((x, i) => ({ id: x.id || `#${i}`, label: labelOf(x) || x.id || `#${i}` }));
const arrIndex = (ed, key, id) => (getIn(ed.disc, key) || []).findIndex((x, i) => (x.id || `#${i}`) === id);
async function addToArray(ed, key, section, what, make) {
  const name = await ed.ask(`NEW ${what.toUpperCase()}`, 'Name');
  if (!name) return;
  const list = getIn(ed.disc, key) || [];
  const id = slugId(name, new Set(list.map((x) => x.id)));
  ed.set(key, [...list, make(name, id)], { structural: true });
  ed.go(section, id);
}
async function removeFromArray(ed, key, section, i, what) {
  const list = getIn(ed.disc, key) || [];
  if (!(await confirmBox('DELETE', `Delete ${what} ${list[i]?.label || list[i]?.name || list[i]?.id}?`, 'Delete'))) return;
  const l = [...list]; l.splice(i, 1);
  ed.set(key, l.length ? l : undefined, { structural: true });
  ed.go(section);
}

// ───────────────────────── Calendar & races ─────────────────────────
const calendarSection = {
  id: 'calendar', label: 'Calendar & races',
  render(ed) {
    const removed = new Set(ed.disc.calendar?.remove || []);
    const base = Object.values(ed.base.calendar.byId).filter((r) => !r.id.startsWith('disc'));
    const startYear = ed.disc.calendar?.startYear ?? 2002;
    const toggle = (id, on) => {
      const now = new Set(ed.disc.calendar?.remove || []);
      if (on) now.delete(id); else now.add(id);
      ed.set(['calendar', 'remove'], now.size ? [...now] : undefined);
    };
    const editCell = (id, k, opts = {}) => {
      const el = h('input', { type: opts.num ? 'number' : 'text', value: ed.disc.calendar?.edit?.[id]?.[k] ?? '', placeholder: String(ed.base.calendar.byId[id][k] ?? ''), style: { width: opts.w || '100%' } });
      el.addEventListener('input', () => ed.set(['calendar', 'edit', id, k], el.value === '' ? undefined : opts.num ? Number(el.value) : el.value));
      return el;
    };
    return h('div.stack',
      group('ERA', grid([
        field('Start year', num(ed, ['calendar', 'startYear'], { min: 1900, max: 2200, placeholder: 2002 }), 'Relabels every year. The schedule keeps its shape; dates the player sees, calendar-year conditions and racer schedules use these years.'),
      ], 3)),
      group('YOUR RACES', table(ed, ['calendar', 'add'], [
        col('id', 'Id', tx({ mono: true })), col('name', 'Name', tx()), col('grade', 'Grade', sl(GRADES, { empty: false })),
        col('month', 'Month', sl(MONTHS.map((m, i) => [i + 1, m]), { empty: false, number: true })), col('half', 'Half', sl([['early', 'early'], ['late', 'late']], { empty: false })),
        col('course', 'Course', tx()), col('distance', 'Meters', nm({ min: 1000, max: 4000, step: 100 })), col('surface', 'Surface', sl([['turf', 'turf'], ['dirt', 'dirt']], { empty: false })),
        col('country', 'Country', tx({ placeholder: 'JP' })), col('marquee', 'Marquee', (e, p) => check(e, p, '')),
      ], { make: () => ({ id: `race${(ed.disc.calendar?.add || []).length + 1}`, name: 'New Stakes', grade: 'G3', month: 6, half: 'early', course: '', distance: 2000, surface: 'turf' }), addLabel: 'Add race', rerender: ed.rerender })),
      group(`THE GAME’S RACES (${base.length})`, [
        h('p.fh', 'Untick a race to drop it from this disc. Type in a cell to change it here only.'),
        h('div.tbl', h('table',
          h('thead', h('tr', h('th', 'On'), h('th', 'Date'), h('th', 'Name'), h('th', 'Grade'), h('th', 'Course'), h('th', 'Meters'))),
          h('tbody', base.map((r) => h(`tr${removed.has(r.id) ? '.off' : ''}`,
            h('td', h('input', { type: 'checkbox', checked: !removed.has(r.id) || null, onchange: (e) => toggle(r.id, e.target.checked) })),
            h('td.dim', `${r.half} ${MONTHS[r.month - 1].slice(0, 3)}`),
            h('td', editCell(r.id, 'name')), h('td', editCell(r.id, 'grade', { w: '60px' })), h('td', editCell(r.id, 'course')), h('td', editCell(r.id, 'distance', { num: true, w: '80px' })))))))]),
      h('p.fh', `Shown years run from ${startYear}.`));
  },
};

// ───────────────────────── World ─────────────────────────
// Says when the school she attends decides the location instead.
function hereNote(ed) {
  const school = Object.values(ed.disc.academies || {}).find((a) => a?.attend && a.circuit);
  return school ? h('p.fh', `${school.name || 'Her academy'} is in ${school.country || CIRCUITS[school.circuit]}: the career is based there (Academies). Country and circuit here are ignored; region and racecourses still apply.`) : null;
}
const worldSection = {
  id: 'world', label: 'World',
  render(ed) {
    const racers = Object.entries(ed.disc.cast || {}).filter(([, c]) => c.racer);
    const tiers = ed.base.config.tiers;
    const homeNames = homeTierNames(discHome(ed.disc));
    return h('div.stack',
      group('THE GOAL', grid([
        field('Final win', select(ed, ['goals', 'winCondition'], [['summit', 'World No.1 ends the game'], ['none', 'No final win (play to retirement)']], { empty: false })),
        field('Everyday scenes', h('label.chk', h('input', { type: 'checkbox', checked: ed.disc.world?.commonEvents !== false || null, onchange: (e) => ed.set(['world', 'commonEvents'], e.target.checked ? undefined : false) }), h('span', 'Keep the game’s outings, cravings, training and clinic scenes')), 'Untick for a disc with only your own scenes. Some of them name Tracen.'),
      ], 2)),
      group('LOCATION', [grid([
        field('Circuit', select(ed, ['world', 'location', 'circuit'], CIRCUIT_OPTS, { empty: '(Japan)' }), 'Where the career is based. Races elsewhere are international (after the Program, with travel costs); racers elsewhere are abroad.'),
        field('Country', text(ed, ['world', 'location', 'country'], { placeholder: CIRCUITS[ed.disc.world?.location?.circuit || 'JP'] }), 'Names the national ranking. France, United States…'),
        field('Region', text(ed, ['world', 'location', 'region'], { placeholder: (ed.disc.world?.location?.circuit || 'JP') === 'JP' ? 'Kantō Circuit' : 'Home Circuit' }), 'Names the first ranking.'),
      ], 3),
      field('Racecourses', lines(ed, ['world', 'location', 'courses'], { rows: 3, placeholder: (HOME_COURSES[ed.disc.world?.location?.circuit] || ['(Japan: the JRA rotation)']).join('\n') }), 'Where the generated debuts, maidens and class races are held, one per line. Empty: the circuit’s own. Your races (Calendar) take a country; without one they’re here.'),
      hereNote(ed)]),
      group('THE TOP FIVE', [
        h('p.fh', 'Characters who race, with a world-rank target. Set the target and floor in each character’s Racing box.'),
        racers.length ? h('div.tbl', h('table', h('thead', h('tr', h('th', 'Character'), h('th', 'Target rank'), h('th', 'Never below'))),
          h('tbody', racers.map(([id, c]) => h('tr', h('td', c.name || id), h('td', num(ed, ['cast', id, 'racer', 'star', 'rank'], { min: 1, max: 5 })), h('td', num(ed, ['cast', id, 'racer', 'star', 'floor'], { min: 1, max: 50 }))))))) : h('p.fh', 'No racing characters yet.'),
      ]),
      group('RANKING LADDER', grid(tiers.map((t, i) => field(`Tier ${i + 1}`, text(ed, ['config', 'tiers', i, 'name'], { placeholder: homeNames[t.id] || t.name }))), 4), { note: 'Tier names. The climb works the same: top places in one open the next.' }),
      group('KNIGHTS', table(ed, ['world', 'knights'], [
        col('name', 'Name', tx()), col('house', 'House', sl(houseOpts, { empty: 'none' })), col('style', 'Style', sl(styleOpts, { empty: '—' })),
        col('talent', 'Talent', nm({ min: 300, max: 1200, step: 10 })), col('traits', 'Traits', (e, p) => h('details', h('summary', `${(e.get(p) || []).length} trait(s)`), multi(e, p, traitOpts(e)))),
      ], { make: () => ({ name: 'New Knight', house: 'none', talent: 700, style: 'stalker', traits: [] }), addLabel: 'Add knight', rerender: ed.rerender }), { note: 'Named world racers with no lines: house runners and other names in the rankings.' }),
      group('HOUSE NAMES', json(ed, ['world', 'houseScions'], { rows: 6, placeholder: '{ "house_id": { "circuit": "EU", "prefix": "Name", "b": ["First", "Second"] } }' }), { note: 'How generated runners from each house are named.' }),
      group('SCRIPTED RESULTS', json(ed, ['world', 'script'], { rows: 6, placeholder: '[{ "year": 2002, "race": "race-id", "order": ["id1", "id2"], "note": "…" }]' }), { note: 'Fixed finishing orders for races the player isn’t in.' }),
    );
  },
};

// ───────────────────────── Academies ─────────────────────────
function ancestorsTable(ed, path) {
  return table(ed, path, [
    col('id', 'Id', tx({ mono: true })), col('name', 'Name', tx()), col('note', 'Note', tx()),
    ...ed.base.stats.map((s) => col(`factors.${s.id}`, `${(ed.disc.stats?.[s.id]?.short || s.short)} ★`, (e, p) => num(e, [...p.slice(0, -1), 'factors', s.id], { min: 0, max: 3 }))),
  ], { make: () => ({ id: `anc${Date.now() % 100000}`, name: '', note: '', factors: {} }), addLabel: 'Add ancestor', rerender: ed.rerender });
}

const academiesSection = {
  id: 'academies', label: 'Academies',
  list: (ed) => Object.entries(ed.disc.academies || {}).map(([id, a]) => ({ id, label: a.name || id, tag: a.attend ? 'school' : '' })),
  render(ed, id) {
    if (!id) {
      return h('div.stack',
        h('p.fh', 'An academy can be the school she attends (it takes Tracen’s place), a hailing option at graduation, and a house-like faction. Leave this empty to keep Tracen.'),
        h('div.row', btn('New academy', () => addNamed(ed, ['academies'], 'academy', (name) => ({ name, short: name.split(' ')[0] })), { cls: 'on' })));
    }
    const A = ['academies', id];
    const a = ed.get(A);
    if (!a) return h('p.fh', 'Not found.');
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeNamed(ed, ['academies'], id, 'academy'), { cls: 'small' })),
      group('ACADEMY', [grid([
        field('Name', text(ed, [...A, 'name'])),
        field('Short name', text(ed, [...A, 'short'])),
        field('Place', text(ed, [...A, 'place'])),
        field('Circuit', select(ed, [...A, 'circuit'], CIRCUIT_OPTS, { empty: '(the disc’s location)' }), 'If she attends it, her career is based here (World › Location otherwise).'),
        field('Country', text(ed, [...A, 'country'], { placeholder: CIRCUITS[a.circuit || 'JP'] }), 'Names the national ranking when she attends it.'),
      ], 3), field('Description', text(ed, [...A, 'desc'], { area: true, rows: 3 }))]),
      group('THE SCHOOL SHE ATTENDS', [
        h('div', check(ed, [...A, 'attend'], 'She attends this academy (it replaces Tracen)')),
        h('p.fh', 'Its staff are the Director and Trainer (add characters with ids director and trainer to rename them). Program rules are under Goals; stipends and costs under Rules.'),
        a.attend ? grid([field('Hailing line', text(ed, [...A, 'hail', 'text'], { placeholder: `Hail ${a.short || a.name} and make the academy your bloodline.` })), field('Hailing hint', text(ed, [...A, 'hail', 'hint']))], 2) : null,
      ]),
      a.attend ? null : group('HAILING OPTION', [
        h('div', check(ed, [...A, 'hail', 'on'], 'Offer it at the hailing')),
        a.hail?.on ? [grid([
          field('Line', text(ed, [...A, 'hail', 'text'], { placeholder: `Hail ${a.short || a.name} and run under its name.` })),
          field('Hint', text(ed, [...A, 'hail', 'hint'])),
          field('Support like', select(ed, [...A, 'hail', 'like'], [['house', 'a house (stipend, Europe covered)'], ['tracen', 'the school (stipend, all travel)'], ['free', 'no one (no stipend)']], { empty: false })),
        ], 3),
        cond(ed, [...A, 'hail', 'req'], 'Open only if'),
        effects(ed, [...A, 'hail', 'do'], 'On hailing')] : null,
      ]),
      group('FACTION', [
        h('div', check(ed, [...A, 'faction', 'on'], 'A house-like faction (colors, motto, ancestors)')),
        a.faction?.on ? [grid([
          field('Colors', text(ed, [...A, 'faction', 'colors'], { placeholder: 'green & white' })),
          field('Motto', text(ed, [...A, 'faction', 'motto'])),
          field('Country', text(ed, [...A, 'faction', 'country'], { placeholder: 'JP' })),
          field('Tier', num(ed, [...A, 'faction', 'tier'], { min: 1, max: 4, placeholder: 2 })),
        ], 4), field('Ancestors', ancestorsTable(ed, [...A, 'faction', 'ancestors']), a.attend ? 'The first one is inherited from when she hails the school.' : 'Characters can belong to it (House: this academy).')] : null,
      ]));
  },
};

// ───────────────────────── Houses & inheritance ─────────────────────────
const housesSection = {
  id: 'houses', label: 'Houses & inheritance',
  list: (ed) => Object.entries(ed.disc.houses || {}).map(([id, x]) => ({ id, label: x.name || id })),
  render(ed, id) {
    if (!id) {
      const ancestors = Object.values({ ...ed.base.houses, ...(ed.disc.houses || {}) }).flatMap((x) => (x.ancestors || []).map((a) => [a.id, `${a.name} (${x.short || x.name})`]));
      return h('div.stack',
        h('div.row', btn('New house', () => addNamed(ed, ['houses'], 'house', (name) => ({ name, short: name.split(' ')[0], country: '', tier: 2, colors: '', motto: '', desc: '', ancestors: [] })), { cls: 'on' })),
        group('INHERITANCE', [
          h('p.fh', 'At Program start, and again after hailing, each source whose condition holds passes on its ancestor’s stars at its strength (1 = full). The protagonist’s own house passes on its ancestors by blood unless you list sources here.'),
          table(ed, ['inheritance', 'sources'], [
            col('id', 'Ancestor', (e, p) => select(e, p, ancestors, { empty: '—' })),
            col('strength', 'Strength', (e, p) => numOrExpr(e, p, { placeholder: '1 or honor / 100' })),
            col('when', 'When', (e, p) => condBuilder(e, e.get(p), (c) => e.set(p, c))),
          ], { make: () => ({ id: '', strength: 1 }), addLabel: 'Add source', rerender: ed.rerender }),
        ]),
        group('THE GAME’S HOUSES', h('div.cards', Object.entries(ed.base.houses).map(([hid, x]) => h('span.card.ro', { title: x.desc }, x.name || hid)))));
    }
    const H = ['houses', id];
    if (!ed.get(H)) return h('p.fh', 'Not found.');
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeNamed(ed, ['houses'], id, 'house'), { cls: 'small' })),
      group('HOUSE', [grid([
        field('Name', text(ed, [...H, 'name'])), field('Short name', text(ed, [...H, 'short'])),
        field('Country', text(ed, [...H, 'country'], { placeholder: 'JP' })), field('Tier', num(ed, [...H, 'tier'], { min: 1, max: 4 })),
        field('Colors', text(ed, [...H, 'colors'])), field('Motto', text(ed, [...H, 'motto'])),
      ], 3), field('Description', text(ed, [...H, 'desc'], { area: true, rows: 4 }))]),
      group('ANCESTORS', ancestorsTable(ed, [...H, 'ancestors']), { note: 'Stars per stat (0–3) are what she inherits.' }));
  },
};

// ───────────────────────── Goals ─────────────────────────
const VARS = 'starts, wins, gradedWins, minorGradedWins, g1Wins, g1Top3';
const goalsSection = {
  id: 'goals', label: 'Goals',
  list: (ed) => (ed.disc.goals?.objectives || []).map((o, i) => ({ id: o.id || `#${i}`, label: o.label || o.id })),
  render(ed, id) {
    if (id) return objectiveForm(ed, id);
    const years = ed.disc.goals?.program?.years ?? ed.base.config.programYears;
    const yr = (k, label) => group(label, table(ed, ['goals', 'program', 'rules', k, 'items'], [
      col('label', 'Goal (shown)', tx({ placeholder: 'from the race' })),
      col('race', 'Race', sl(raceOpts, { empty: '(none)' })),
      col('place', 'Place', nm({ min: 1, max: 18, placeholder: 1 })),
      col('ok', 'And when', tx({ mono: true, placeholder: '(nothing else)' })),
      col('due', 'Due', sl(TURN_OPTS, { empty: 'Late December' })),
    ], { make: () => ({ label: '', ok: 'starts >= 3' }), addLabel: 'Add goal', rerender: ed.rerender }));
    return h('div.stack',
      group('THE PROGRAM', [grid([field('Years', num(ed, ['goals', 'program', 'years'], { min: 1, max: 20, placeholder: ed.base.config.programYears }), 'Every goal is judged on its Due turn (Late December when empty). Miss one and she’s out.')], 3)]),
      ...Array.from({ length: years }, (_, i) => yr(String(i + 1), `YEAR ${i + 1}`)),
      yr('default', 'ANY OTHER YEAR'),
      h('p.fh', `Empty everywhere: the game’s goals. Goals under Any other year replace the game’s for every year you leave empty. A goal with a race is met when she finishes that race (yours or the game’s) that year in that place or better; 1 is a win. And when reads the year: ${VARS}. Add as many goals to a year as you like.`),
      group('CAREER OBJECTIVES', [
        h('p.fh', 'Shown in the hub. When one is met it’s ticked, its reward applies, and it can end the career. Give one a deadline and it fails if it isn’t met by then.'),
        h('div.row', btn('New objective', () => addToArray(ed, ['goals', 'objectives'], 'goals', 'objective', (label, oid) => ({ id: oid, label, when: { wins: 'any', gte: 1 } })), { cls: 'on' })),
      ]));
  },
};
function objectiveForm(ed, id) {
  const i = arrIndex(ed, ['goals', 'objectives'], id);
  if (i < 0) return h('p.fh', 'Not found.');
  const O = ['goals', 'objectives', i];
  return h('div.stack',
    h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeFromArray(ed, ['goals', 'objectives'], 'goals', i, 'objective'), { cls: 'small' })),
    group('OBJECTIVE', [grid([field('Shown as', text(ed, [...O, 'label'])), field('Tooltip', text(ed, [...O, 'desc'])), field('Hidden', h('div', check(ed, [...O, 'hidden'], 'Hidden until done')))], 3),
      grid([field('Race', select(ed, [...O, 'race'], raceOpts(ed), { empty: '(none)' }), 'Met when she finishes this race (any year) in…'),
        field('Place or better', num(ed, [...O, 'place'], { min: 1, max: 18, placeholder: 1 }), '1 is a win.')], 3),
      cond(ed, [...O, 'when'], 'Done when', 'Checked at the end of every turn. With a race too, both must hold.'),
      effects(ed, [...O, 'reward'], 'Reward'),
      field('Ends the career with', select(ed, [...O, 'ending'], endingOpts(ed), { empty: '(doesn’t end it)' }))]),
    group('DEADLINE', [grid([
      field('Career year', num(ed, [...O, 'due', 'year'], { min: 1, max: 20, placeholder: 1 })),
      field('By the end of', select(ed, [...O, 'due', 'turn'], TURN_OPTS, { empty: '(no deadline)' })),
      field('Missed: ends the career with', select(ed, [...O, 'failEnding'], endingOpts(ed), { empty: '(doesn’t end it)' })),
    ], 3)], { note: 'Not met by the end of that turn, it’s crossed out and the flag objective.<id>.failed is set. Your scenes can check it.' }));
}

// ───────────────────────── Romance ─────────────────────────
const romanceSection = {
  id: 'romance', label: 'Romance',
  render(ed) {
    const majors = majorOpts(ed);
    const baseStages = ed.base.romanceStages;
    return h('div.stack',
      group('STAGES', [
        h('p.fh', 'What the bond is called at each stage, in order. Empty: the game’s five.'),
        table(ed, ['romance', 'stages'], [col('name', 'Name', tx()), col('sub', 'Line under it', tx())], { make: () => ({ name: '', sub: '' }), addLabel: 'Add stage', rerender: ed.rerender }),
        ed.disc.romance?.stages ? null : h('div.dim', { style: { fontSize: '12px' } }, `Game’s: ${baseStages.map((s) => s.name).join(' · ')}`),
      ]),
      group('WHO', majors.length ? majors.map(([cid, name]) => {
        const R = ['romance', 'characters', cid];
        const on = !!ed.disc.cast[cid].romance;
        return h('div.bk', h('div.row', h('b', name), h('span.grow'), check(ed, ['cast', cid, 'romance'], 'Romanceable')),
          on ? [cond(ed, [...R, 'ready'], 'Make a move works if'),
            grid([field('Yes scene', select(ed, [...R, 'yes'], eventOpts(ed), { empty: '—' })), field('No scene', select(ed, [...R, 'no'], eventOpts(ed), { empty: '—' })), field('Wait after a no (turns)', num(ed, [...R, 'cooldown'], { min: 0, placeholder: 6 }))], 3)] : null);
      }) : h('p.fh', 'Only major characters can be romanced.')),
      group('NPC COUPLES', [
        h('p.fh', 'Each pair’s fate is rolled once, on the first turn. The flag couple.A.B.together or couple.A.B.apart is set; your scenes can check it, and push or break them by changing it.'),
        table(ed, ['romance', 'couples'], [
          col('a', 'One', sl(castOpts, { empty: '—' })), col('b', 'The other', sl(castOpts, { empty: '—' })), col('chance', 'Chance together', nm({ min: 0, max: 1, step: 0.05, placeholder: 0.5 })),
        ], { make: () => ({ chance: 0.5 }), addLabel: 'Add couple', rerender: ed.rerender }),
      ]),
      group('DATES', table(ed, ['romance', 'dates'], [
        col('id', 'Id', tx({ mono: true })), col('name', 'Place', tx()), col('price', 'Cost', nm({ min: 0, step: 100 })), col('desc', 'Description', tx()),
        col('loud', 'Loud', (e, p) => check(e, p, '')),
      ], { make: () => ({ id: `date${(ed.disc.romance?.dates || []).length + 1}`, name: '', price: 1000, desc: '' }), addLabel: 'Add date place', rerender: ed.rerender }), { note: 'A date plays an event with the action date:<place id> (or date, for any place). Who loves which place: "taste": { "id": "love" } in the JSON.' }));
  },
};

// ───────────────────────── Shop ─────────────────────────
const shopSection = {
  id: 'shop', label: 'Shop & gifts',
  list: (ed) => Object.entries(ed.disc.shop?.items || {}).map(([id, it]) => ({ id, label: it.name || id })),
  render(ed, id) {
    if (id) {
      const I = ['shop', 'items', id];
      if (!ed.get(I)) return h('p.fh', 'Not found.');
      return h('div.stack',
        h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeNamed(ed, ['shop', 'items'], id, 'item'), { cls: 'small' })),
        group('ITEM', [grid([field('Name', text(ed, [...I, 'name'])), field('Price', num(ed, [...I, 'price'], { min: 0, step: 100 })),
          field('Kind', select(ed, [...I, 'kind'], [['gift', 'gift (to give)'], ['upgrade', 'upgrade (owned)'], ['service', 'service (used once)']], { empty: false }))], 3),
        field('Description', text(ed, [...I, 'desc'])),
        h('p.fh', 'Gifts go in her bag to give; upgrades are owned for good; services are used on the spot.'),
        cond(ed, [...I, 'req'], 'For sale if'),
        effects(ed, [...I, 'effects'], 'On buying')]));
    }
    const majors = majorOpts(ed);
    const items = itemOpts(ed);
    return h('div.stack',
      h('div.row', btn('New item', async () => {
        const name = await ed.ask('NEW ITEM', 'Name');
        if (!name) return;
        const iid = slugId(name, new Set(items.map(([x]) => x)));
        ed.set(['shop', 'items', iid], { name, price: 1000, kind: 'gift', desc: '' }, { structural: true });
        ed.go('shop', iid);
      }, { cls: 'on' })),
      group('GIFT TASTES', majors.length ? giftTable(ed, majors, items) : h('p.fh', 'Major characters only.')),
      group('SENDING MONEY HOME', [grid([field('Sends to', text(ed, ['career', 'sendHome', 'to'], { placeholder: 'your family' }), 'Empty: no Send money home in the shop.')], 2), table(ed, ['shop', 'sendHome'], [col('amount', 'Amount', nm({ min: 0, step: 1000 })), col('standing', 'Standing +', nm({})), col('stress', 'Stress', nm({}))],
        { make: () => ({ amount: 30000, standing: 1, stress: -2 }), addLabel: 'Add row', rerender: ed.rerender })], { note: 'Amounts: empty uses the game’s three.' }),
      gameItems(ed));
  },
};

// The game's items, each with a Sold box: unticked ones go in shop.remove (still given by scenes,
// never on sale).
function gameItems(ed) {
  const off = new Set(ed.disc.shop?.remove || []);
  const setOff = (ids) => ed.set(['shop', 'remove'], ids.length ? ids : undefined, { structural: true });
  const all = Object.keys(ed.base.items);
  const mine = ed.disc.shop?.items || {};
  return group('THE GAME’S ITEMS', [
    h('p.fh', 'Untick to take an item off sale. Scenes can still give it. An item of yours with the same id replaces it.'),
    h('div.row', btn('Sell none', () => setOff(all), { cls: 'small' }), btn('Sell all', () => setOff([]), { cls: 'small' })),
    h('div.tbl', h('table', h('thead', h('tr', h('th', 'Sold'), h('th', 'Item'), h('th', 'Kind'), h('th', 'Price'), h('th', ''))),
      h('tbody', Object.entries(ed.base.items).map(([iid, it]) => h('tr', { class: off.has(iid) ? 'dim' : null },
        h('td', h('input', { type: 'checkbox', checked: !off.has(iid) || null, onchange: (e) => setOff(e.target.checked ? [...off].filter((x) => x !== iid) : [...off, iid]) })),
        h('td', { title: it.desc || '' }, it.name || iid), h('td.dim', it.rotating ? 'rotating' : it.kind || ''), h('td', `¥${it.price}`),
        h('td.dim', mine[iid] ? 'replaced by yours' : '')))))),
  ]);
}

function giftTable(ed, majors, items) {
  const cell = (cid, k) => h('td', h('details', h('summary', `${(ed.disc.cast[cid].gifts?.[k] || []).length} item(s)`), multi(ed, ['cast', cid, 'gifts', k], items)));
  const rows = majors.map(([cid, name]) => h('tr', h('td', name), cell(cid, 'love'), cell(cid, 'like'), cell(cid, 'dislike')));
  return h('div.tbl', h('table', h('thead', h('tr', h('th', 'Character'), h('th', 'Loves'), h('th', 'Likes'), h('th', 'Dislikes'))), h('tbody', rows)));
}

// ───────────────────────── Hub actions ─────────────────────────
const actionsSection = {
  id: 'actions', label: 'Hub actions',
  list: arrList(['actions']),
  render(ed, id) {
    if (!id) {
      return h('div.stack', h('p.fh', 'Extra day actions next to Train, Rest and the rest.'),
        h('div.row', btn('New action', () => addToArray(ed, ['actions'], 'actions', 'action', (label, aid) => ({ id: aid, label, title: label.toUpperCase(), desc: '', effects: { m: { stress: -5, energy: -5 } } })), { cls: 'on' })));
    }
    const i = arrIndex(ed, ['actions'], id);
    if (i < 0) return h('p.fh', 'Not found.');
    const A = ['actions', i];
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeFromArray(ed, ['actions'], 'actions', i, 'action'), { cls: 'small' })),
      group('ACTION', [grid([field('Button', text(ed, [...A, 'label'])), field('Title', text(ed, [...A, 'title'])), field('Under the button', text(ed, [...A, 'desc']))], 3),
        field('Text', text(ed, [...A, 'text'], { area: true, rows: 2 }), 'A line shown when she does it (if no scene plays).'),
        cond(ed, [...A, 'req'], 'Available if'),
        h('div', check(ed, [...A, 'hide'], 'Hide the button when it isn’t available')),
        effects(ed, [...A, 'effects'], 'Effects', 'Numbers can be expressions, e.g. 6 + round(willpower / 120).'),
        field('Scene pool', text(ed, [...A, 'pool'], { mono: true }), 'Events with this pool can play when she does it.')]));
  },
};

// ───────────────────────── Logic ─────────────────────────
const WATCH_KINDS = [['meter', 'a bar crosses a number'], ['stat', 'a stat crosses a number'], ['bond', 'a bond crosses a number'], ['rivalry', 'a rivalry crosses a number'], ['rstage', 'a romance stage changes'], ['flag', 'a flag is set'], ['seen', 'an event is seen'], ['trait', 'a trait is gained']];
const logicSection = {
  id: 'logic', label: 'Logic',
  list: arrList(['logic'], (r) => r.id),
  render(ed, id) {
    if (!id) {
      return h('div.stack', h('p.fh', 'Rules: when something happens, if a condition holds, do something. No code.'),
        h('div.row', btn('New rule', () => addToArray(ed, ['logic'], 'logic', 'rule', (label, rid) => ({ id: rid, trigger: 'turnEnd', when: {}, do: {} })), { cls: 'on' })),
        h('div.tbl', h('table', h('thead', h('tr', h('th', 'Rule'), h('th', 'When'))), h('tbody', (ed.disc.logic || []).map((r, i) => h('tr', { style: { cursor: 'pointer' }, onclick: () => ed.go('logic', r.id || `#${i}`) }, h('td.mono', r.id || `#${i}`), h('td.dim', typeof r.trigger === 'string' ? TRIGGERS[r.trigger]?.label || r.trigger : 'a watch')))))));
    }
    const i = arrIndex(ed, ['logic'], id);
    if (i < 0) return h('p.fh', 'Not found.');
    const R = ['logic', i];
    const r = ed.get(R);
    const watch = r.trigger && typeof r.trigger === 'object';
    const wkind = watch ? WATCHES.find((k) => k in r.trigger) : null;
    const setTrigger = (v) => { ed.set([...R, 'trigger'], v, { structural: true }); ed.rerender(); };
    const kindSel = h('select', {}, h('optgroup', { label: 'A moment' }, Object.entries(TRIGGERS).map(([k, t]) => h('option', { value: k }, t.label))), h('optgroup', { label: 'A watch' }, WATCH_KINDS.map(([k, l]) => h('option', { value: `w:${k}` }, `When ${l}`))));
    kindSel.value = watch ? `w:${wkind}` : r.trigger || 'turnEnd';
    kindSel.addEventListener('change', () => setTrigger(kindSel.value.startsWith('w:') ? { [kindSel.value.slice(2)]: '' } : kindSel.value));
    const T = [...R, 'trigger'];
    const pickFor = { meter: (ed2) => [...Object.keys(ed2.base.coreMeters), ...Object.keys(ed2.disc.meters || {})].map((m) => [m, m]), stat: statOpts, bond: castOpts, rivalry: castOpts, rstage: castOpts, trait: traitOpts };
    const watchRow = watch ? grid([
      field('Which', pickFor[wkind] ? select(ed, [...T, wkind], pickFor[wkind](ed), { empty: '—' }) : text(ed, [...T, wkind], { mono: true })),
      ['meter', 'stat', 'bond', 'rivalry'].includes(wkind) ? field('Crosses', num(ed, [...T, 'crosses'])) : null,
      ['meter', 'stat', 'bond', 'rivalry'].includes(wkind) ? field('Going', select(ed, [...T, 'dir'], [['up', 'up'], ['down', 'down']], { empty: 'either way' })) : null,
    ].filter(Boolean), 3) : null;
    const vars = !watch && TRIGGERS[r.trigger]?.vars?.length ? h('p.fh', `Names you can use in expressions here: ${TRIGGERS[r.trigger].vars.join(', ')}.`) : null;
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', () => removeFromArray(ed, ['logic'], 'logic', i, 'rule'), { cls: 'small' })),
      group('WHEN', [field('Trigger', kindSel), watchRow, vars, cond(ed, [...R, 'when'], 'And only if')]),
      group('DO', [effects(ed, [...R, 'do'], 'Effects'),
        grid([field('Play a scene now', select(ed, [...R, 'play'], eventOpts(ed), { empty: '—' })), field('Queue a scene', select(ed, [...R, 'queue'], eventOpts(ed), { empty: '—' })), field('Line shown with it', text(ed, [...R, 'note']))], 3)]),
      group('HOW OFTEN', grid([
        field('Once', h('div', check(ed, [...R, 'once'], 'Only once a career'))), field('Cooldown (turns)', num(ed, [...R, 'cooldown'], { min: 0 })),
        field('Priority', num(ed, [...R, 'priority']), 'Higher runs first.'), field('Quiet', h('div', check(ed, [...R, 'quiet'], 'Don’t show the changes'))),
      ], 4)),
      group('JSON', json(ed, R, { rows: 8 }), { cls: 'raw' }));
  },
};

// ───────────────────────── Audio & voices ─────────────────────────
const VOICE_DEFAULT = { type: 'triangle', f: 400, jit: 0.05, len: 0.045, gap: 0.065, vol: 0.05 };
const voicesSection = {
  id: 'voices', label: 'Audio & voices',
  render(ed) {
    const pr = ed.disc.protagonist || {};
    const who = [[['protagonist'], pr.name || 'Protagonist', null], ...Object.entries(ed.disc.cast || {}).map(([id, c]) => [['cast', id], c.name || id, id])];
    const mp3 = Object.keys(ed.assets).filter((p) => p.endsWith('.mp3')).map((p) => [p, p.replace(/^assets\//, '')]);
    const row = ([P, name, cid]) => {
      const V = [...P, 'voice'];
      const v = { ...VOICE_DEFAULT, ...(ed.get(V) || {}) };
      const play = btn('▶', () => { sfx.unlock(); setTimeout(() => sfx.previewVoice({ ...VOICE_DEFAULT, ...(ed.get(V) || {}) }), 60); }, { cls: 'small', title: 'Hear it' });
      return h('tr', h('td', name),
        h('td', select(ed, [...V, 'type'], [['sine', 'soft'], ['triangle', 'round'], ['square', 'buzzy'], ['sawtooth', 'harsh']], { empty: `(${v.type})` })),
        h('td', num(ed, [...V, 'f'], { min: 80, max: 1400, step: 10, placeholder: v.f })),
        h('td', num(ed, [...V, 'jit'], { min: 0, max: 0.4, step: 0.01, placeholder: v.jit })),
        h('td', num(ed, [...V, 'gap'], { min: 0.03, max: 0.2, step: 0.005, placeholder: v.gap })),
        h('td', num(ed, [...V, 'vol'], { min: 0, max: 0.12, step: 0.005, placeholder: v.vol })),
        h('td', play),
        h('td', cid ? select(ed, ['cast', cid, 'theme'], mp3, { empty: 'none' }) : h('span.dim', 'Disc theme: Disc section')));
    };
    return h('div.stack',
      h('div.row', ed.uploadButton(), h('span.fh', 'MP3s you upload can be picked as themes.')),
      group('VOICE TICKS AND THEMES', h('div.tbl', h('table',
        h('thead', h('tr', h('th', 'Who'), h('th', 'Sound'), h('th', 'Pitch Hz'), h('th', 'Wobble'), h('th', 'Pace s'), h('th', 'Volume'), h('th'), h('th', 'Theme MP3'))),
        h('tbody', who.map(row)))), { note: 'Each line of dialogue plays a few ticks in the speaker’s voice. Empty cells use a voice made from her id. A theme plays in races she runs, by the race-music rule.' }));
  },
};

export const PASS8_SECTIONS = [calendarSection, worldSection, academiesSection, housesSection, goalsSection, romanceSection, shopSection, actionsSection, logicSection, voicesSection];
