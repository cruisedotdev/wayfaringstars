// The Traits tab: modular traits built from sentences (engine/traitparts.js), templates to start
// from, and the game's traits to copy. The older blocks (race modifiers, multipliers) sit folded
// underneath (sections.js traitExtras).
import { h, btn } from '../ui/dom.js';
import { field, text, select, group, grid } from './forms.js';
import { condBuilder, effectBuilder } from './builders.js';
import { addNamed, removeNamed, traitExtras, meterOpts } from './sections.js';
import { MOD_WHAT, ACTION_MOMENTS, partSentence, traitNames } from '../engine/traitparts.js';
import { TRIGGERS } from '../engine/rules.js';
import { describeCond } from '../engine/conditions.js';
import { slugId } from '../disc/format.js';
import { TRAIT_TEMPLATES } from './traittemplates.js';

const KINDS = [['gift', 'Gift'], ['curse', 'Curse'], ['scar', 'Scar'], ['quirk', 'Quirk']];

function names(ed) {
  const statById = Object.fromEntries(Object.entries(ed.base.statById).map(([k, v]) => [k, { ...v, name: ed.disc.stats?.[k]?.name || v.name }]));
  const cast = Object.fromEntries(Object.entries({ ...ed.base.cast, ...(ed.disc.cast || {}) }).map(([k, v]) => [k, { name: v.name || k }]));
  return traitNames({ ...ed.base, statById, cast }, { meters: ed.disc.meters || {}, triggers: TRIGGERS, describeCond });
}
const sentences = (ed, t) => (t.parts || []).map((p) => partSentence(p, names(ed))).filter(Boolean);

// A small inline dropdown inside a sentence.
function pick(value, opts, onPick, groups = null) {
  const o = (v, l) => h('option', { value: v ?? '', selected: (v ?? '') === (value ?? '') || null }, l);
  const el = h('select.inl', groups
    ? Object.entries(groups).map(([g, list]) => h('optgroup', { label: g }, list.map(([v, l]) => o(v, l))))
    : opts.map(([v, l]) => o(v, l)));
  el.addEventListener('change', () => onPick(el.value));
  return el;
}
function numIn(value, onSet, { min = 0, max = 1000, width = 64 } = {}) {
  const el = h('input.inl', { type: 'number', min, max, step: 1, style: { width: `${width}px` } });
  el.value = value ?? '';
  el.addEventListener('change', () => onSet(el.value === '' ? undefined : Number(el.value)));
  return el;
}

function partCard(ed, T, parts, i) {
  const p = parts[i];
  const P = [...T, 'parts', i];
  const put = (patch, redraw = true) => { ed.set(P, { ...ed.get(P), ...patch }); if (redraw) ed.rerender(); };
  const move = (d) => { const l = [...ed.get([...T, 'parts'])]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; ed.set([...T, 'parts'], l, { structural: true }); ed.rerender(); };
  const del = () => { const l = [...ed.get([...T, 'parts'])]; l.splice(i, 1); ed.set([...T, 'parts'], l.length ? l : undefined, { structural: true }); ed.rerender(); };
  const tools = h('span.part-tools', btn('↑', () => move(-1), { cls: 'small', title: 'Up' }), btn('↓', () => move(1), { cls: 'small', title: 'Down' }), btn('✕', del, { cls: 'small', title: 'Remove' }));
  const preview = h('div.part-say', partSentence(p, names(ed)) || '…');
  const stats = [['*', 'all stats'], ...ed.base.statIds.map((s) => [s, ed.disc.stats?.[s]?.name || ed.base.statById[s].name])];
  const bars = meterOpts(ed);

  if (p.kind === 'mod') {
    const w = MOD_WHAT[p.what] || MOD_WHAT.statGain;
    const target = w.key === 'stat' ? pick(p.target || '*', stats, (v) => put({ target: v }))
      : w.key === 'meter' ? pick(p.target || 'stress', bars, (v) => put({ target: v })) : null;
    const whatOpts = Object.entries(MOD_WHAT).map(([k, m]) => [k, m.label]);
    const sentence = h('div.part-line',
      h('b', ed.get([...T, 'name']) || 'This trait'), ' ',
      pick(p.dir || 'raise', [['raise', 'raises'], ['lower', 'lowers']], (v) => put({ dir: v })), ' her ',
      target, target ? ' ' : null,
      pick(p.what, whatOpts, (v) => put({ what: v, target: MOD_WHAT[v].key === 'stat' ? '*' : MOD_WHAT[v].key === 'meter' ? 'stress' : null })),
      ' by ', numIn(p.pct, (v) => put({ pct: v })), ' %');
    const whileBox = h('details.part-sub', { open: p.while ? true : null }, h('summary', p.while ? 'Only while…' : 'Only while… (always, now)'),
      condBuilder(ed, p.while, (c) => put({ while: c }, false), { rerender: ed.rerender }),
      h('p.fh', 'Checked every time it applies. 100% lower stops it outright.'));
    return h('div.part', h('div.part-head', h('span.tag', 'CHANGES A NUMBER'), tools), sentence, whileBox, preview);
  }

  // kind 'when'
  const groups = {
    'After her action': Object.entries(ACTION_MOMENTS).map(([k, l]) => [k, l]),
    'Moments': Object.entries(TRIGGERS).filter(([k]) => !k.startsWith('action:')).map(([k, t]) => [k, t.label.toLowerCase()]),
  };
  const vars = TRIGGERS[p.on]?.vars?.length ? h('p.fh', `In expressions here you can use: ${TRIGGERS[p.on].vars.join(', ')}.`) : null;
  const sentence = h('div.part-line',
    'When ', pick(p.on || 'turnStart', null, (v) => put({ on: v }), groups), ', ',
    numIn(p.chance ?? 100, (v) => put({ chance: v }), { max: 100, width: 56 }), '% of the time');
  const ifBox = h('details.part-sub', { open: p.if ? true : null }, h('summary', p.if ? 'Only if…' : 'Only if… (always, now)'),
    condBuilder(ed, p.if, (c) => put({ if: c }, false), { rerender: ed.rerender }), vars);
  const cue = h('input', { type: 'text', placeholder: 'Nothing but the changes', style: { width: '100%' } });
  cue.value = p.cue || '';
  cue.addEventListener('input', () => ed.set([...P, 'cue'], cue.value || undefined));
  cue.addEventListener('change', () => ed.rerender());
  const opts = h('div.row',
    h('label', h('input', { type: 'checkbox', checked: p.once || null, onchange: (e) => put({ once: e.target.checked || undefined }) }), ' Only once a career'),
    h('span', 'At most every ', numIn(p.cooldown, (v) => put({ cooldown: v || undefined }), { width: 52 }), ' turns'));
  return h('div.part', h('div.part-head', h('span.tag', 'SOMETHING HAPPENS'), tools), sentence, ifBox,
    h('div.f', h('span.fl', 'What happens'), effectBuilder(ed, p.do, (e) => put({ do: e }, false))),
    h('div.f', h('span.fl', 'The player reads'), cue),
    opts, preview);
}

function addTemplate(ed, tpl) {
  const id = slugId(tpl.id, new Set([...Object.keys(ed.base.traits), ...Object.keys(ed.disc.traits || {})]));
  ed.set(['traits', id], { name: tpl.name, kind: tpl.kind, parts: structuredClone(tpl.parts) }, { structural: true });
  ed.go('traits', id);
}

export const traitsSection = {
  id: 'traits', label: 'Traits',
  list: (ed) => Object.entries(ed.disc.traits || {}).map(([id, t]) => ({ id, label: t.name || id, tag: t.kind || '' })),
  render(ed, id) {
    if (!id) {
      const own = ed.disc.traits || {};
      return h('div.stack',
        h('p.fh', 'A trait is a few sentences: what it changes, and what happens when. Start blank, from a template, or from a copy of a game trait.'),
        h('div.row', btn('New trait', () => addNamed(ed, ['traits'], 'trait', (name) => ({ name, kind: 'quirk', parts: [] })), { cls: 'on' })),
        group('TEMPLATES', h('div.tpl-grid', TRAIT_TEMPLATES.map((t) => h('div.tpl-card',
          h('div.row', h('b.grow', t.name), h('span.dim', t.kind)),
          h('div.dim.small', sentences(ed, t).join(' ')),
          btn('Add', () => addTemplate(ed, t), { cls: 'small' }))))),
        group('THE GAME’S TRAITS', [
          h('p.fh', 'Already in every disc. Copy one to change it for this disc (the copy keeps its id, so it replaces the game’s).'),
          h('div.tpl-grid', Object.entries(ed.base.traits).map(([tid, t]) => h('div.tpl-card',
            h('div.row', h('b.grow', t.name || tid), h('span.dim', t.kind || '')),
            h('div.dim.small', t.desc || ''),
            own[tid] ? h('span.dim.small', 'changed in this disc') : btn('Copy to change', () => { ed.set(['traits', tid], JSON.parse(JSON.stringify(t)), { structural: true }); ed.go('traits', tid); }, { cls: 'small' })))),
        ], { closed: true }));
    }
    const T = ['traits', id];
    const t = ed.get(T);
    if (!t) return h('p.fh', 'Not found.');
    const parts = t.parts || [];
    const add = (part) => { ed.set([...T, 'parts'], [...parts, part], { structural: true }); ed.rerender(); };
    const auto = sentences(ed, t).join(' ');
    return h('div.stack',
      h('div.row', h('span.grow.dim', `id: ${id}${ed.base.traits[id] ? ' (replaces the game’s)' : ''}`), btn('Delete', () => removeNamed(ed, ['traits'], id, 'trait'), { cls: 'small' })),
      group('TRAIT', [grid([
        field('Name', text(ed, [...T, 'name'])),
        field('Kind', select(ed, [...T, 'kind'], KINDS, { empty: false })),
      ], 2), field('Description', text(ed, [...T, 'desc'], { area: true, rows: 2, placeholder: auto || 'What the player reads about it.' }), 'Empty: the sentences below.')]),
      group('WHAT IT DOES', [
        parts.length ? h('div.parts', parts.map((_, i) => partCard(ed, T, parts, i))) : h('p.fh', 'Nothing yet.'),
        h('div.row',
          btn('+ Changes a number', () => add({ kind: 'mod', what: 'statGain', target: '*', dir: 'raise', pct: 10 }), { cls: 'small' }),
          btn('+ Something happens', () => add({ kind: 'when', on: 'turnStart', chance: 100, do: {} }), { cls: 'small' })),
      ]),
      ...traitExtras(ed, T, id));
  },
};
