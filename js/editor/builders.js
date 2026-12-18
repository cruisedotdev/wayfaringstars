// Condition and effect builders, from the registries (engine/conditions.js CONDITION_INFO,
// engine/effects.js EFFECT_INFO): pickers instead of raw keys. Anything the pickers can't show is
// edited as a value in the script style (js/editor/script.js), never dropped.
import { h, btn } from '../ui/dom.js';
import { CONDITION_INFO } from '../engine/conditions.js';
import { EFFECT_INFO } from '../engine/effects.js';
import { lit, parseLit } from './script.js';

const OPS = [['gte', '≥'], ['gt', '>'], ['lte', '≤'], ['lt', '<'], ['eq', '='], ['ne', '≠']];
const OP_KEYS = OPS.map(([k]) => k);

// What the pickers offer, from the disc and the game.
// The disc's races: the game's (minus the ones it removes, renamed where it edits them), then its own.
export function raceOpts(ed) {
  const C = ed.disc.calendar || {};
  const removed = new Set(C.remove || []);
  const game = Object.values(ed.base.calendar.byId).filter((r) => !removed.has(r.id)).map((r) => [r.id, C.edit?.[r.id]?.name || r.name]);
  const own = (C.add || []).filter((r) => r?.id).map((r) => [r.id, `${r.name || r.id} (yours)`]);
  return [...own, ...game];
}

export function pickLists(ed) {
  const cast = { ...Object.fromEntries(Object.entries(ed.disc.cast || {}).map(([id, c]) => [id, c.name || id])) };
  return {
    cast: Object.entries(cast),
    stat: ed.base.stats.map((s) => [s.id, ed.disc.stats?.[s.id]?.name || s.name]),
    meter: [...Object.entries(ed.base.coreMeters).map(([id, m]) => [id, m.label || id]), ...Object.entries(ed.disc.meters || {}).map(([id, m]) => [id, m.name || id])],
    trait: Object.entries({ ...ed.base.traits, ...(ed.disc.traits || {}) }).map(([id, t]) => [id, t.name || id]),
    item: Object.entries({ ...ed.base.items, ...(ed.disc.shop?.items || {}) }).map(([id, it]) => [id, it.name || id]),
    event: [...(ed.disc.events || []), ...(ed.disc.endings || [])].map((e) => [e.id, e.title ? `${e.id} · ${e.title}` : e.id]),
    ending: (ed.disc.endings || []).map((e) => [e.id, e.title || e.id]),
    race: raceOpts(ed),
    style: Object.entries(ed.base.styles).map(([id, s]) => [id, s.name || id]),
    flag: flagNames(ed).map((f) => [f, f]),
  };
}

// Every flag name the disc mentions (for the flag picker).
function flagNames(ed) {
  const out = new Set();
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach(walk); return; }
    for (const [k, x] of Object.entries(v)) {
      if ((k === 'flag' || k === 'notFlag') && typeof x === 'string') out.add(x);
      if ((k === 'flags' || k === 'add') && x && typeof x === 'object' && !Array.isArray(x)) Object.keys(x).forEach((f) => out.add(f));
      walk(x);
    }
  };
  walk(ed.disc);
  return [...out].sort();
}

function sel(options, value, onChange, { empty = null, cls = '' } = {}) {
  const el = h(`select${cls ? '.' + cls : ''}`, {}, empty != null ? h('option', { value: '' }, empty) : null, options.map(([v, l]) => h('option', { value: String(v) }, l)));
  if (value != null && !options.some(([v]) => String(v) === String(value))) el.append(h('option', { value: String(value) }, `${value} (?)`));
  el.value = value == null ? '' : String(value);
  el.addEventListener('change', () => onChange(el.value === '' ? undefined : el.value));
  return el;
}
function numIn(value, onChange, placeholder = '') {
  const el = h('input', { type: 'text', class: 'mono n', placeholder, value: value == null ? '' : typeof value === 'object' ? value.expr : String(value), size: 8 });
  el.addEventListener('input', () => {
    const s = el.value.trim();
    onChange(s === '' ? undefined : /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : { expr: s });
  });
  return el;
}
function textIn(value, onChange, placeholder = '') {
  const el = h('input', { type: 'text', placeholder, value: value ?? '' });
  el.addEventListener('input', () => onChange(el.value === '' ? undefined : el.value));
  return el;
}
// A value in script style; bad input is marked and not saved.
export function litIn(value, onChange, placeholder = '') {
  const el = h('input', { type: 'text', class: 'mono', placeholder, value: value === undefined ? '' : lit(value), spellcheck: 'false' });
  el.addEventListener('input', () => {
    if (el.value.trim() === '') { el.classList.remove('bad'); onChange(undefined); return; }
    try {
      const [v, end] = parseLit(el.value, 0);
      if (el.value.slice(end).trim()) throw new Error('extra text');
      el.classList.remove('bad');
      onChange(v);
    } catch { el.classList.add('bad'); }
  });
  return el;
}

// One or more of a few words: one checked → the word, several → a list.
function oneOfBoxes(words, value, put) {
  const cur = new Set([].concat(value ?? []));
  return h('span.multi', words.map((w) => h('label.chk', h('input', { type: 'checkbox', checked: cur.has(w) || null, onchange: (e) => {
    if (e.target.checked) cur.add(w); else cur.delete(w);
    const l = words.filter((x) => cur.has(x));
    put(l.length === 0 ? undefined : l.length === 1 ? l[0] : l);
  } }), h('span', w))));
}

// ───────────────────────── conditions ─────────────────────────
const condGroups = () => {
  const g = {};
  for (const [k, info] of Object.entries(CONDITION_INFO)) if (k !== 'fn') (g[info.group] ||= []).push([k, info.label]);
  return g;
};

function keySelect(groups, value, onChange) {
  const el = h('select.key', {}, h('option', { value: '' }, '— pick —'), Object.entries(groups).map(([g, opts]) => h('optgroup', { label: g }, opts.map(([k, l]) => h('option', { value: k }, l)))));
  el.value = value || '';
  el.addEventListener('change', () => onChange(el.value || undefined));
  return el;
}

// The main key of a leaf condition (the one that isn't an operator).
const leafKey = (c) => Object.keys(c).find((k) => !OP_KEYS.includes(k) && k !== 'in' && k !== 'scope' && k !== 'id');

// cond: a condition object (or undefined); set(newCond) saves it; rerender() redraws.
export function condBuilder(ed, cond, set, { rerender, allowEmpty = true } = {}) {
  const L = pickLists(ed);
  const box = h('div.cb');
  const draw = () => box.replaceChildren(node(cond, (c) => { cond = c; set(c); }, 0));
  function node(c, put, depth) {
    if (c == null) {
      return h('div.cb-row', keySelect({ 'Groups': [['all', 'All of'], ['any', 'Any of']], ...condGroups() }, null, (k) => { put(fresh(k)); draw(); }), allowEmpty || depth ? null : h('span.fh', 'required'));
    }
    if (Array.isArray(c)) return node({ all: c }, put, depth);
    if (typeof c !== 'object') return h('div.cb-row', litIn(c, put));
    if ((c.all || c.any) && Object.keys(c).length === 1) {
      const mode = c.all ? 'all' : 'any';
      const kids = c[mode];
      return h('div.cb-grp',
        h('div.cb-row', sel([['all', 'All of these'], ['any', 'Any of these']], mode, (m) => { put({ [m || 'all']: kids }); draw(); }),
          btn('✕', () => { put(undefined); draw(); }, { cls: 'small ghost', title: 'Remove' })),
        h('div.cb-kids', kids.map((k, i) => node(k, (v) => { const l = [...kids]; if (v === undefined) l.splice(i, 1); else l[i] = v; put({ [mode]: l }); if (v === undefined) draw(); }, depth + 1)),
          btn('+ condition', () => { put({ [mode]: [...kids, null].filter((x) => x !== null).concat([{}]) }); draw(); }, { cls: 'small' })));
    }
    if (c.not && Object.keys(c).length === 1) {
      return h('div.cb-grp', h('div.cb-row', h('span', 'Not:'), btn('✕', () => { put(undefined); draw(); }, { cls: 'small ghost' })),
        h('div.cb-kids', node(c.not, (v) => put(v === undefined ? undefined : { not: v }), depth + 1)));
    }
    return leaf(c, put);
  }
  function fresh(k) {
    if (k === 'all' || k === 'any') return { [k]: [{}] };
    const info = CONDITION_INFO[k];
    if (!info) return {};
    if (k === 'not') return { not: {} };
    if (k === 'expr') return { expr: '' };
    if (info.value === 'bool') return { [k]: true };
    if (info.value === 'cmp' || info.value === 'number') return { [k]: info.value === 'number' ? 0.5 : { gte: 1 } };
    return { [k]: info.ops === true ? undefined : '', ...(info.ops === true ? { gte: 1 } : {}) };
  }
  function leaf(c, put) {
    const k = leafKey(c);
    const info = CONDITION_INFO[k];
    const kill = btn('✕', () => { put(undefined); draw(); }, { cls: 'small ghost', title: 'Remove' });
    const key = keySelect({ 'Groups': [['all', 'All of'], ['any', 'Any of']], ...condGroups() }, k, (nk) => { put(nk ? fresh(nk) : undefined); draw(); });
    if (!k || !info) {
      if (!Object.keys(c).length) return h('div.cb-row', key, kill);
      return h('div.cb-row', h('span.fh', 'as a value:'), litIn(c, put), kill);
    }
    const upd = (patch) => { const n = { ...c, ...patch }; for (const [x, v] of Object.entries(patch)) if (v === undefined) delete n[x]; c = n; put(n); };
    const parts = [key];
    const pick = (list) => sel(list, c[k], (v) => upd({ [k]: v }), { empty: '—' });
    switch (info.value) {
      case 'stat': parts.push(pick(L.stat)); break;
      case 'meter': parts.push(pick(L.meter)); break;
      case 'cast': parts.push(pick(L.cast)); break;
      case 'trait': parts.push(pick(L.trait)); break;
      case 'item': parts.push(pick(L.item)); break;
      case 'event': parts.push(pick(L.event)); break;
      case 'race': parts.push(pick(L.race)); break;
      case 'flag': {
        const dl = `fl-${Math.random().toString(36).slice(2, 8)}`;
        const el = textIn(c[k], (v) => upd({ [k]: v }), 'flag name');
        el.setAttribute('list', dl);
        parts.push(el, h('datalist', { id: dl }, L.flag.map(([f]) => h('option', { value: f }))));
        break;
      }
      case 'oneOf': parts.push(info.words ? oneOfBoxes(info.words, c[k], (v) => upd({ [k]: v })) : textIn(Array.isArray(c[k]) ? c[k].join(',') : c[k], (v) => upd({ [k]: v && v.includes(',') ? v.split(',').map((x) => x.trim()) : v }))); break;
      case 'bool': parts.push(sel([[true, 'yes'], [false, 'no']], c[k], (v) => upd({ [k]: v === 'true' }), {})); break;
      case 'number': parts.push(numIn(c[k], (v) => upd({ [k]: v }), '0.5')); break;
      case 'text': parts.push(textIn(c[k], (v) => upd({ [k]: v }))); break;
      case 'expr': parts.push(h('input.mono.grow', { type: 'text', value: c.expr || '', placeholder: 'bond.ines >= 40 && flag.met', oninput: (e) => upd({ expr: e.target.value }) })); break;
      case 'cmp': {
        const v = c[k];
        const [op, n] = typeof v === 'number' ? ['eq', v] : v && typeof v === 'object' ? Object.entries(v)[0] || ['gte', 0] : ['gte', undefined];
        parts.push(sel(OPS, op, (o) => upd({ [k]: { [o || 'gte']: n ?? 0 } }), {}), numIn(n, (x) => upd({ [k]: { [op]: x ?? 0 } })));
        break;
      }
      default: parts.push(litIn(c[k], (v) => upd({ [k]: v }), info.example ? lit(info.example) : ''));
    }
    // Comparisons (≥ 60, < 80…): one or two.
    if (info.ops) {
      const ops = OP_KEYS.filter((o) => o in c);
      const rows = ops.length ? ops : info.ops === true ? ['gte'] : [];
      rows.forEach((o) => parts.push(sel(OPS, o, (no) => { const v = c[o]; upd({ [o]: undefined, [no || 'gte']: v }); draw(); }, {}), numIn(c[o], (v) => upd({ [o]: v ?? 0 }))));
      if (rows.length < 2) parts.push(btn(rows.length ? '+ and' : '+ compare', () => { upd({ [OP_KEYS.find((o) => !(o in c) && o !== 'eq' && o !== 'ne')]: 0 }); draw(); }, { cls: 'small ghost' }));
    }
    parts.push(kill);
    return h('div.cb-row', parts);
  }
  draw();
  return box;
}

// ───────────────────────── effects ─────────────────────────
const effGroups = () => {
  const g = {};
  for (const [k, info] of Object.entries(EFFECT_INFO)) if (k !== 'fn') (g[info.group] ||= []).push([k, info.label]);
  return g;
};

const MAP_KIND = { statMap: 'stat', meterMap: 'meter', castMap: 'cast', itemMap: 'item', aptMap: 'apt', flagMap: 'flag' };

// eff: an effects object; set(newEff) saves it.
export function effectBuilder(ed, eff, set) {
  const L = pickLists(ed);
  L.apt = ed.base.aptKeys.map((a) => [a, a]);
  const box = h('div.eb');
  const save = () => set(Object.keys(eff || {}).length ? eff : undefined);
  const draw = () => {
    eff = eff && typeof eff === 'object' && !Array.isArray(eff) ? eff : {};
    const rows = Object.keys(eff).map((k) => row(k));
    const add = keySelectFor(null, (k) => { if (!k || k in eff) return; eff = { ...eff, [k]: freshEff(k) }; save(); draw(); });
    box.replaceChildren(...rows, h('div.eb-add', h('span.fh', 'Add:'), add));
  };
  function keySelectFor(value, onChange) {
    const el = h('select.key', {}, h('option', { value: '' }, '— effect —'), Object.entries(effGroups()).map(([g, opts]) => h('optgroup', { label: g }, opts.map(([k, l]) => h('option', { value: k }, l)))));
    el.value = value || '';
    el.addEventListener('change', () => onChange(el.value || undefined));
    return el;
  }
  function freshEff(k) {
    const t = EFFECT_INFO[k]?.value;
    if (MAP_KIND[t] || t === 'pairMap') return {};
    if (t === 'castList' || t === 'itemList') return [];
    if (t === 'bool') return true;
    if (t === 'number') return 1;
    if (t === 'traitEdit') return { add: [] };
    if (t === 'spec') return { ...(EFFECT_INFO[k].example || {}) };
    return '';
  }
  function row(k) {
    const info = EFFECT_INFO[k];
    const v = eff[k];
    const put = (nv) => { eff = { ...eff }; if (nv === undefined) delete eff[k]; else eff[k] = nv; save(); };
    const kill = btn('✕', () => { put(undefined); draw(); }, { cls: 'small ghost', title: 'Remove' });
    const label = h('span.eb-k', info?.label || k);
    if (!info) return h('div.eb-row', label, litIn(v, put), kill);
    const t = info.value;
    if (MAP_KIND[t] || t === 'pairMap') {
      const kind = MAP_KIND[t];
      const entries = Object.entries(v || {});
      const inner = entries.map(([kk, vv], i) => {
        const keyEl = kind && kind !== 'flag' ? sel(kind === 'stat' && t === 'statMap' ? [['all', 'All'], ...L.stat] : L[kind], kk, (nk) => { const e = [...entries]; e[i] = [nk || '', vv]; put(Object.fromEntries(e.filter(([x]) => x))); draw(); }, { empty: '—' }) : textIn(kk, (nk) => { const e = [...entries]; e[i] = [nk || '', vv]; put(Object.fromEntries(e.filter(([x]) => x))); }, kind === 'flag' ? 'flag' : 'a:b');
        const valEl = t === 'flagMap' && k === 'flags' ? litIn(vv, (nv) => put({ ...v, [kk]: nv })) : t === 'aptMap' ? sel(Object.keys(ed.base.apt).map((g) => [g, g]), vv, (nv) => put({ ...v, [kk]: nv }), {}) : (k === 'romance' ? sel([[true, 'together'], [false, 'apart']], vv, (nv) => put({ ...v, [kk]: nv === 'true' }), {}) : numIn(vv, (nv) => put({ ...v, [kk]: nv ?? 0 })));
        return h('span.eb-pair', keyEl, valEl, btn('✕', () => { const e = entries.filter((_, j) => j !== i); put(Object.fromEntries(e)); draw(); }, { cls: 'small ghost' }));
      });
      return h('div.eb-row', label, h('span.eb-map', inner, btn('+', () => { put({ ...v, [kind === 'flag' ? `flag${entries.length + 1}` : '']: k === 'flags' ? true : 1 }); draw(); }, { cls: 'small' })), kill);
    }
    if (t === 'castList' || t === 'itemList') {
      const opts = t === 'castList' ? L.cast : L.item;
      const cur = new Set([].concat(v || []));
      return h('div.eb-row', label, h('span.multi', opts.map(([id, name]) => h('label.chk', h('input', { type: 'checkbox', checked: cur.has(id) || null, onchange: (e) => { if (e.target.checked) cur.add(id); else cur.delete(id); put([...cur]); } }), h('span', name)))), kill);
    }
    if (t === 'traitEdit') {
      return h('div.eb-row', label,
        h('span', 'add ', sel(L.trait, [].concat(v?.add || [])[0], (x) => put({ ...v, add: x ? [x] : [] }), { empty: '—' }), ' remove ', sel(L.trait, [].concat(v?.remove || [])[0], (x) => put({ ...v, remove: x ? [x] : [] }), { empty: '—' })), kill);
    }
    let input;
    if (t === 'number') input = numIn(v, put);
    else if (t === 'bool') input = sel([[true, 'yes']], v, (x) => put(x ? true : undefined), {});
    else if (t === 'style') input = sel(L.style, v, put, { empty: '—' });
    else if (t === 'event') input = sel(L.event, typeof v === 'object' ? v?.id : v, put, { empty: '—' });
    else if (t === 'ending') input = sel(L.ending, v, put, { empty: '—' });
    else if (t === 'oneOf') input = sel((info.words || []).map((w) => [w, w]), v, put, {});
    else if (t === 'text') input = textIn(v, put);
    else input = litIn(v, put, info.example ? lit(info.example) : '');
    return h('div.eb-row', label, input, kill);
  }
  draw();
  return box;
}
