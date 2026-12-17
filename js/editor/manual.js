// The Manual tab: docs/editor/MANUAL.md as one long page, plus a reference generated from the
// game's own registries (conditions, effects, moments, trait changes), so it never goes stale.
import { h } from '../ui/dom.js';
import { CONDITION_INFO } from '../engine/conditions.js';
import { EFFECT_INFO } from '../engine/effects.js';
import { TRIGGERS, WATCHES } from '../engine/rules.js';
import { MOD_WHAT } from '../engine/traitparts.js';

let cache = null;
async function load() {
  if (cache) return cache;
  const r = await fetch(new URL('../../docs/editor/MANUAL.md', import.meta.url), { cache: 'no-cache' });
  cache = r.ok ? await r.text() : `# Editor manual\n\nCouldn't load docs/editor/MANUAL.md (${r.status}).`;
  return cache;
}

// Inline marks: `code`, **bold**, *em*.
function inline(t) {
  const out = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let m;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    const s = m[0];
    out.push(s[0] === '`' ? h('code', s.slice(1, -1)) : s.startsWith('**') ? h('b', s.slice(2, -2)) : h('i', s.slice(1, -1)));
    last = m.index + s.length;
  }
  if (last < t.length) out.push(t.slice(last));
  return out;
}

// A small Markdown: headings, paragraphs, "- " lists (with wrapped lines), fenced code.
export function renderMarkdown(md) {
  const nodes = [];
  const heads = [];
  const lines = md.split('\n');
  let para = [];
  let list = null;
  const flush = () => {
    if (para.length) { nodes.push(h('p', inline(para.join(' ')))); para = []; }
    if (list) { nodes.push(h('ul', list.map((li) => h('li', inline(li))))); list = null; }
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith('```')) {
      flush();
      const code = [];
      while (++i < lines.length && !lines[i].startsWith('```')) code.push(lines[i]);
      nodes.push(h('pre.mono', code.join('\n')));
      continue;
    }
    const hm = /^(#{1,3}) (.*)$/.exec(l);
    if (hm) {
      flush();
      if (hm[1].length === 1) continue;   // the page title is the tab's own heading
      const id = `man-${hm[2].toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      nodes.push(h(`h${hm[1].length + 1}`, { id }, hm[2]));
      if (hm[1].length === 2) heads.push([id, hm[2]]);
      continue;
    }
    if (!l.trim()) { flush(); continue; }
    const lm = /^- (.*)$/.exec(l);
    if (lm) { if (para.length) flush(); (list ||= []).push(lm[1]); continue; }
    if (list && /^\s+\S/.test(l)) { list[list.length - 1] += ` ${l.trim()}`; continue; }
    para.push(l.trim());
  }
  flush();
  return { nodes, heads };
}

function reference() {
  const byGroup = (info) => {
    const g = {};
    for (const [k, v] of Object.entries(info)) if (k !== 'fn') (g[v.group || 'Other'] ||= []).push([k, v.label || k]);
    return g;
  };
  const table = (rows) => h('div.tbl', h('table', h('tbody', rows.map(([k, l]) => h('tr', h('td', h('code', k)), h('td', l))))));
  const groups = (info) => Object.entries(byGroup(info)).map(([g, rows]) => [h('h4', g), table(rows)]);
  return [
    h('h3', { id: 'man-reference' }, 'Reference'),
    h('p', 'These lists come from the game itself. The keys are what you write in conditions and effects, in JSON or Script.'),
    h('h3', { id: 'man-ref-conditions' }, 'Conditions'), ...groups(CONDITION_INFO).flat(),
    h('h3', { id: 'man-ref-effects' }, 'Effects'), ...groups(EFFECT_INFO).flat(),
    h('h3', { id: 'man-ref-moments' }, 'Moments (rules, traits, components)'),
    table(Object.entries(TRIGGERS).map(([k, t]) => [k, `${t.label}${t.vars?.length ? ` · names: ${t.vars.join(', ')}` : ''}`])),
    h('h3', { id: 'man-ref-watches' }, 'Watches (rules)'),
    table(WATCHES.map((k) => [k, `a ${k} crosses a value you set (up, down, or either way)`])),
    h('h3', { id: 'man-ref-traits' }, 'What a trait can change'),
    table(Object.entries(MOD_WHAT).map(([k, m]) => [k, m.label])),
  ];
}

export const manualSection = {
  id: 'manual', label: 'Manual',
  render() {
    const box = h('div.manual', h('p.dim', 'Loading…'));
    load().then((md) => {
      const { nodes, heads } = renderMarkdown(md);
      heads.push(['man-reference', 'Reference']);
      const toc = h('div.man-toc', heads.map(([id, t]) => h('a', { href: '#', onclick: (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ block: 'start' }); } }, t)));
      box.replaceChildren(toc, ...nodes, ...reference());
    });
    return box;
  },
};
