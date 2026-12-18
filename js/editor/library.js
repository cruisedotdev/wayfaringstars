// The canon library (PLAN §5.4): browse the game's characters and scenes read-only, and copy one
// into the disc. Characters come over as profile + racing only (name, bio, color, voice, racer
// stats and schedule; none of their story lines). Scenes come over as editable drafts, with notes
// on what needs work: code the editor can't show, the canon protagonist, speakers the disc lacks.
import { h, btn, toast } from '../ui/dom.js';
import { group, grid, field } from './forms.js';
import { beatsToScript } from './script.js';
import { slugId } from '../disc/format.js';
import { VOICES } from '../ui/sfx.js';

const CANON_PROTAG = /\b(L[üu]ft|Eureka|K[öo]nig|Zugzwang)\b/;
const ROLE_IDS = new Set(['director', 'trainer', 'announcer', 'reporter', 'bartender', 'stranger', 'clerk', 'nurse']);

// ───────────────────────── characters ─────────────────────────
export function copyCharacter(ed, id) {
  const c = ed.base.cast[id];
  if (!c) return null;
  const out = { name: c.name, short: c.short, color: c.color, bio: c.bio || '', tier: 'minor' };
  if (c.house && c.house !== 'none') out.house = c.house;
  if (VOICES[id]) out.voice = { ...VOICES[id] };
  if (c.racer) {
    const r = c.racer;
    out.racer = {
      cy: r.cy2002 ?? r.cy ?? 1,
      ...(r.peak ? { peak: { ...r.peak } } : {}),
      ...(r.apt ? { apt: { ...r.apt } } : {}),
      ...(r.style ? { style: r.style } : {}),
      ...(r.traits ? { traits: [...r.traits] } : {}),
      ...(r.circuit ? { circuit: { ...r.circuit } } : {}),
      ...(r.schedule ? { schedule: JSON.parse(JSON.stringify(r.schedule)) } : {}),
      ...(r.retireAfter != null ? { retireAfter: r.retireAfter } : {}),
      ...(r.star ? { star: { ...r.star } } : {}),
    };
  }
  const taken = new Set([...Object.keys(ed.disc.cast || {}), ed.disc.protagonist?.id].filter(Boolean));
  const nid = taken.has(id) ? slugId(c.name, taken) : id;
  ed.set(['cast', nid], out, { structural: true });
  return nid;
}

// ───────────────────────── scenes ─────────────────────────
// Strip what a disc can't hold (functions), and list what needs a look.
export function draftOf(ed, ev) {
  const notes = [];
  const cast = new Set([...Object.keys(ed.disc.cast || {}), ...ROLE_IDS, 'me', 'player']);
  let code = 0;
  const clean = (v) => {
    if (typeof v === 'function') { code++; return undefined; }
    if (Array.isArray(v)) return v.map(clean).filter((x) => x !== undefined);
    if (v && typeof v === 'object') {
      const o = {};
      for (const [k, x] of Object.entries(v)) { const c = clean(x); if (c !== undefined) o[k] = c; }
      return o;
    }
    return v;
  };
  const { path, ...rest } = ev;
  const out = clean(rest);
  if (code) notes.push(`${code} piece(s) of code were left out (conditions, text or effects the game computes). Check the scene still makes sense.`);
  const text = JSON.stringify(out);
  const named = [/\bL[üu]ft|Eureka\b/.test(text) && 'Lüft', /\bK[öo]nig|Zugzwang\b/.test(text) && 'König'].filter(Boolean);
  if (CANON_PROTAG.test(text)) notes.push(`Mentions ${named.join(' and ')} (a canon protagonist).`);
  const speakers = new Set();
  JSON.stringify(out).replace(/"([a-z_0-9]+): /g, (m, id) => { speakers.add(id); return m; });
  const missing = [...speakers].filter((s) => !cast.has(s) && ed.base.cast[s]);
  if (missing.length) notes.push(`Speakers not in this disc: ${missing.join(', ')} (copy them from Characters, or change the lines).`);
  const flags = new Set();
  text.replace(/"(?:flag|notFlag)":"([^"]+)"/g, (m, f) => { flags.add(f); return m; });
  if (flags.size) notes.push(`Reads flags from the canon story: ${[...flags].slice(0, 8).join(', ')}${flags.size > 8 ? '…' : ''}.`);
  if (ev.path) notes.push(`Written for ${ed.base.paths?.[ev.path]?.name?.split(' ').pop() || 'a canon'}’s career: it may lean on her story even where it doesn’t name her.`);
  if (out.at || out.trigger || out.pool) notes.push('Kept its timing from canon (date, moment or action): check it under Events.');
  return { event: out, notes };
}

export function copyScene(ed, id) {
  const ev = ed.base.eventIndex[id];
  if (!ev) return null;
  const { event, notes } = draftOf(ed, ev);
  const taken = new Set([...(ed.disc.events || []), ...(ed.disc.endings || [])].map((e) => e.id));
  let nid = id;
  for (let i = 2; taken.has(nid); i++) nid = `${id}.${i}`;
  event.id = nid;
  if (notes.length) event.draft = notes;
  if (event.beats === undefined) event.beats = ['(This scene was written in code; write it again here.)'];
  ed.set(['events'], [...(ed.disc.events || []), event], { structural: true });
  return { id: nid, notes };
}

function groupOf(ev) {
  if (!ev.path) return 'Everyday (all careers)';
  const parts = ev.id.split('.');
  return parts.length > 2 ? `${parts[0]}.${parts[1]}` : parts[0];
}

export const librarySection = {
  id: 'library', label: 'Library',
  render(ed) {
    const st = (ed.libState ||= { tab: 'cast', q: '', group: '', open: null });
    const body = h('div');
    const draw = () => body.replaceChildren(st.tab === 'cast' ? castTab(ed, draw) : scenesTab(ed, st, draw));
    draw();
    return h('div.stack',
      h('p.fh', 'The game’s characters and scenes, read-only. Copy one into this disc to edit it. A copy is yours: the game’s never changes.'),
      h('div.tabs', btn('CHARACTERS', () => { st.tab = 'cast'; ed.rerender(); }, { cls: `small${st.tab === 'cast' ? ' on' : ''}` }), btn('SCENES', () => { st.tab = 'scenes'; ed.rerender(); }, { cls: `small${st.tab === 'scenes' ? ' on' : ''}` })),
      body);
  },
};

function castTab(ed, redraw) {
  const rows = Object.entries(ed.base.cast).filter(([id, c]) => c.name && !ROLE_IDS.has(id));
  return h('div.tbl', h('table',
    h('thead', h('tr', h('th', 'Name'), h('th', 'Races'), h('th', 'Bio'), h('th'))),
    h('tbody', rows.map(([id, c]) => h('tr',
      h('td', h('span', { style: { color: c.color } }, c.name)),
      h('td.dim', c.racer ? (c.racer.star ? `top ${c.racer.star.rank}` : 'yes') : ''),
      h('td.dim', { style: { fontSize: '12px' } }, (c.bio || '').slice(0, 140)),
      h('td', ed.disc.cast?.[id] ? h('span.dim', 'in disc') : btn('Copy in', () => { const nid = copyCharacter(ed, id); toast(`Copied ${c.name} (profile and racing).`); ed.go('cast', nid); }, { cls: 'small' })))))));
}

function scenesTab(ed, st, redraw) {
  const all = ed.base.events.concat(Object.values(ed.base.eventIndex).filter((e) => e.ending && !ed.base.events.includes(e)));
  const groups = [...new Set(all.map(groupOf))].sort();
  const q = st.q.toLowerCase();
  const hits = all.filter((e) => (!st.group || groupOf(e) === st.group) && (!q || e.id.toLowerCase().includes(q) || String(e.title || '').toLowerCase().includes(q) || (Array.isArray(e.beats) && JSON.stringify(e.beats).toLowerCase().includes(q))));
  const search = h('input', { type: 'text', placeholder: 'search ids, titles and lines', value: st.q });
  search.addEventListener('change', () => { st.q = search.value; redraw(); });
  const gsel = h('select', {}, h('option', { value: '' }, `all groups (${all.length})`), groups.map((g) => h('option', { value: g }, g)));
  gsel.value = st.group;
  gsel.addEventListener('change', () => { st.group = gsel.value; redraw(); });
  const open = st.open && ed.base.eventIndex[st.open];
  return h('div.lib',
    h('div.row', search, gsel, h('span.dim', `${hits.length} scene(s)`)),
    h('div.lib-split',
      h('div.lib-list', hits.slice(0, 400).map((e) => h(`button.ed-node${st.open === e.id ? '.on' : ''}`, { type: 'button', onclick: () => { st.open = e.id; redraw(); } }, e.title || e.id, h('span.dim', ` · ${e.id}`))), hits.length > 400 ? h('p.fh', 'First 400 shown: search to narrow.') : null),
      h('div.lib-view', open ? sceneView(ed, open, redraw) : h('p.fh', 'Pick a scene.'))));
}

function sceneView(ed, ev, redraw) {
  const { notes } = draftOf(ed, ev);
  let text;
  try { text = typeof ev.beats === 'function' ? '(written in code)' : beatsToScript(ev.beats || []); } catch { text = '(has code in it: the copy keeps what can be kept)'; }
  return h('div',
    h('div.row', h('b', ev.title || ev.id), h('span.grow'), btn('Copy into disc', () => { const r = copyScene(ed, ev.id); toast(`Copied as ${r.id}${r.notes.length ? ` (${r.notes.length} note(s))` : ''}.`); ed.go('events', r.id); }, { cls: 'small on' })),
    h('div.dim', { style: { fontSize: '12px' } }, [ev.id, ev.at ? `at ${JSON.stringify(ev.at)}` : ev.trigger ? `moment: ${ev.trigger}` : ev.pool ? `action: ${ev.pool}` : null].filter(Boolean).join(' · ')),
    notes.length ? h('ul.lib-notes', notes.map((n) => h('li', n))) : null,
    h('pre.mono.lib-script', text));
}
