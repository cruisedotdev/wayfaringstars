// Form fields bound to a path in the disc being edited. Every field reads ed.get(path) and writes
// ed.set(path, value): an empty field writes `undefined`, which removes the key (and any object it
// leaves empty), so the disc only holds what the author set.
import { h, btn } from '../ui/dom.js';

export function getIn(obj, path) {
  let o = obj;
  for (const k of path) { if (o == null) return undefined; o = o[k]; }
  return o;
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function setIn(obj, path, v) {
  const stack = [obj];
  let o = obj;
  for (const k of path.slice(0, -1)) {
    if (o[k] == null || typeof o[k] !== 'object') { if (v === undefined) return; o[k] = typeof k === 'number' ? [] : {}; }
    o = o[k];
    stack.push(o);
  }
  const last = path[path.length - 1];
  if (v === undefined) {
    if (Array.isArray(o)) o.splice(last, 1); else delete o[last];
    // Prune objects the delete left empty (not arrays: an empty list can mean something).
    for (let i = path.length - 2; i >= 0; i--) {
      const parent = stack[i];
      const child = parent[path[i]];
      if (isObj(child) && !Object.keys(child).length) delete parent[path[i]]; else break;
    }
  } else o[last] = v;
}

export function field(label, input, help) {
  return h('label.f', h('span.fl', label), input, help ? h('span.fh', help) : null);
}

export function text(ed, path, opts = {}) {
  const el = h(opts.area ? 'textarea' : 'input', { type: 'text', placeholder: opts.placeholder ?? '', spellcheck: opts.mono ? 'false' : 'true', rows: opts.rows || null, class: opts.mono ? 'mono' : null });
  el.value = ed.get(path) ?? '';
  el.addEventListener('input', () => ed.set(path, el.value === '' ? undefined : el.value));
  return el;
}

export function num(ed, path, opts = {}) {
  const el = h('input', { type: 'number', placeholder: opts.placeholder ?? '', min: opts.min ?? null, max: opts.max ?? null, step: opts.step ?? 'any' });
  const v = ed.get(path);
  el.value = v ?? '';
  el.addEventListener('input', () => {
    if (el.value === '') { ed.set(path, undefined); return; }
    const n = Number(el.value);
    if (Number.isFinite(n)) ed.set(path, n);
  });
  return el;
}

// Paragraphs: an array of strings, edited as text with a blank line between paragraphs.
export function paras(ed, path, opts = {}) {
  const el = h('textarea', { rows: opts.rows || 4, placeholder: opts.placeholder ?? '' });
  el.value = [].concat(ed.get(path) || []).join('\n\n');
  el.addEventListener('input', () => {
    const list = el.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    ed.set(path, list.length ? list : undefined);
  });
  return el;
}

// One item per line: an array of strings.
export function lines(ed, path, opts = {}) {
  const el = h('textarea', { rows: opts.rows || 3, placeholder: opts.placeholder ?? '', class: 'mono', spellcheck: 'false' });
  el.value = [].concat(ed.get(path) || []).join('\n');
  el.addEventListener('input', () => {
    const list = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
    ed.set(path, list.length ? list : undefined);
  });
  return el;
}

export function select(ed, path, options, opts = {}) {
  const el = h('select', {},
    opts.empty !== false ? h('option', { value: '' }, opts.empty || '—') : null,
    options.map(([v, label]) => h('option', { value: String(v) }, label)));
  const cur = ed.get(path);
  el.value = cur == null ? '' : String(cur);
  el.addEventListener('change', () => {
    const o = options.find(([v]) => String(v) === el.value);
    ed.set(path, el.value === '' ? undefined : o ? o[0] : el.value);
  });
  return el;
}

export function check(ed, path, label) {
  const el = h('input', { type: 'checkbox' });
  el.checked = !!ed.get(path);
  el.addEventListener('change', () => ed.set(path, el.checked ? true : undefined));
  return h('label.chk', el, h('span', label));
}

export function color(ed, path, fallback = '#e8e8e8') {
  const pick = h('input', { type: 'color' });
  const txt = h('input', { type: 'text', class: 'mono', placeholder: fallback, size: 9 });
  const cur = ed.get(path);
  pick.value = /^#[0-9a-f]{6}$/i.test(cur || '') ? cur : fallback;
  txt.value = cur ?? '';
  pick.addEventListener('input', () => { txt.value = pick.value; ed.set(path, pick.value); });
  txt.addEventListener('input', () => {
    if (txt.value === '') { ed.set(path, undefined); return; }
    if (/^#[0-9a-f]{6}$/i.test(txt.value)) pick.value = txt.value;
    ed.set(path, txt.value);
  });
  return h('span.color', pick, txt);
}

// Checkboxes for a set: stores an array of the checked values.
export function multi(ed, path, options) {
  const cur = new Set(ed.get(path) || []);
  return h('div.multi', options.map(([v, label, title]) => {
    const el = h('input', { type: 'checkbox' });
    el.checked = cur.has(v);
    el.addEventListener('change', () => {
      const now = new Set(ed.get(path) || []);
      if (el.checked) now.add(v); else now.delete(v);
      ed.set(path, now.size ? options.map(([x]) => x).filter((x) => now.has(x)) : undefined);
    });
    return h('label.chk', { title: title || null }, el, h('span', label));
  }));
}

// A number, or an expression (engine/expr.js) stored as { expr }.
export function numOrExpr(ed, path, opts = {}) {
  const el = h('input', { type: 'text', class: 'mono', placeholder: opts.placeholder ?? '', spellcheck: 'false' });
  const v = ed.get(path);
  el.value = v == null ? '' : typeof v === 'object' ? v.expr : String(v);
  el.addEventListener('input', () => {
    const s = el.value.trim();
    if (s === '') ed.set(path, undefined);
    else if (/^-?\d+(\.\d+)?$/.test(s)) ed.set(path, Number(s));
    else ed.set(path, { expr: s });
  });
  return el;
}

// Raw JSON for anything without a form yet. Invalid JSON is shown, not saved.
export function json(ed, path, opts = {}) {
  const el = h('textarea', { rows: opts.rows || 12, class: 'mono json', spellcheck: 'false', placeholder: opts.placeholder ?? '' });
  const msg = h('div.fh');
  const v = ed.get(path);
  el.value = v === undefined ? '' : JSON.stringify(v, null, 2);
  el.addEventListener('input', () => {
    if (el.value.trim() === '') { msg.textContent = ''; el.classList.remove('bad'); ed.set(path, undefined); return; }
    try {
      const parsed = JSON.parse(el.value);
      msg.textContent = '';
      el.classList.remove('bad');
      ed.set(path, parsed);
    } catch (e) {
      msg.textContent = `Not valid JSON: ${e.message}. Not saved yet.`;
      el.classList.add('bad');
    }
  });
  return h('div', el, msg);
}

// A table over an array of objects: columns [{ key, label, input: (ed, path) => el }], plus
// add/remove/move. `make()` returns a new row.
export function table(ed, path, columns, { make = () => ({}), addLabel = 'Add', rerender } = {}) {
  const list = ed.get(path) || [];
  const head = h('tr', columns.map((c) => h('th', c.label)), h('th'));
  const rows = list.map((row, i) => h('tr',
    columns.map((c) => h('td', c.input(ed, [...path, i, c.key]))),
    h('td.ops',
      btn('↑', () => { if (i) { const l = [...ed.get(path)]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; ed.set(path, l, { structural: true }); rerender?.(); } }, { cls: 'small ghost', title: 'Move up' }),
      btn('✕', () => { const l = [...ed.get(path)]; l.splice(i, 1); ed.set(path, l.length ? l : undefined, { structural: true }); rerender?.(); }, { cls: 'small ghost', title: 'Remove' }))));
  return h('div.tbl',
    h('table', h('thead', head), h('tbody', rows)),
    btn(addLabel, () => { ed.set(path, [...(ed.get(path) || []), make()], { structural: true }); rerender?.(); }, { cls: 'small' }));
}

// [key, value] pairs (like the dossier).
export function pairs(ed, path, { keyLabel = 'Label', valueLabel = 'Value', rerender } = {}) {
  const list = ed.get(path) || [];
  const cell = (i, j) => {
    const el = h('input', { type: 'text' });
    el.value = list[i]?.[j] ?? '';
    el.addEventListener('input', () => { const l = (ed.get(path) || []).map((r) => [...r]); l[i][j] = el.value; ed.set(path, l); });
    return el;
  };
  return h('div.tbl',
    h('table', h('thead', h('tr', h('th', keyLabel), h('th', valueLabel), h('th'))),
      h('tbody', list.map((_, i) => h('tr', h('td', cell(i, 0)), h('td', cell(i, 1)),
        h('td.ops', btn('✕', () => { const l = [...ed.get(path)]; l.splice(i, 1); ed.set(path, l.length ? l : undefined, { structural: true }); rerender?.(); }, { cls: 'small ghost', title: 'Remove' })))))),
    btn('Add row', () => { ed.set(path, [...(ed.get(path) || []), ['', '']], { structural: true }); rerender?.(); }, { cls: 'small' }));
}

// A boxed group. Click its title to fold it; folds are remembered by title (localStorage), and
// `closed` sets the default.
let folds = null;
const foldState = () => { if (!folds) { try { folds = JSON.parse(localStorage.getItem('wfse.folds') || '{}'); } catch { folds = {}; } } return folds; };
export function folded(key, dflt = false) { const f = foldState(); return key in f ? f[key] : dflt; }
export function setFolded(key, v) { foldState()[key] = v; try { localStorage.setItem('wfse.folds', JSON.stringify(folds)); } catch { /* private mode */ } }
export function group(title, kids, opts = {}) {
  const key = `g:${title}`;
  const fs = h(`fieldset.grp${opts.cls ? '.' + opts.cls : ''}`, { class: folded(key, !!opts.closed) ? 'closed' : null },
    h('legend', { title: 'Click to fold', onclick: () => { const c = !fs.classList.contains('closed'); fs.classList.toggle('closed', c); setFolded(key, c); } }, title),
    opts.note ? h('p.fh', opts.note) : null, kids);
  return fs;
}

export function grid(kids, cols = 2) {
  return h('div.fgrid', { style: { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } }, kids);
}
