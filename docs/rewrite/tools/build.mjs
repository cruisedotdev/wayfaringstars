// Build the rewrite script PDF/DOCX sources from docs/rewrite/scripts/*.md and check coverage
// against docs/rewrite/idtable.json.
//
//   node docs/rewrite/tools/build.mjs            → coverage report + docs/rewrite/out/script.html + script.md
//   node docs/rewrite/tools/build.mjs --check    → coverage report only (exit 1 on problems)
//   node docs/rewrite/tools/build.mjs --only STO → limit to one file code (for spot checks)
//   node docs/rewrite/tools/build.mjs --check --only PST --lines 1-798 → only expect IDs from those source lines
//     (for a file split between two writers; IDs keep their source line in idtable.json)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CAST } from '../../../js/content/cast.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(here, '..');
const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const lineRange = args.includes('--lines') ? args[args.indexOf('--lines') + 1].split('-').map(Number) : null;

const table = JSON.parse(fs.readFileSync(path.join(base, 'idtable.json'), 'utf8'));
const byId = new Map(table.map((e) => [e.id, e]));
const codeOf = (id) => id.split('-')[0];

const ORDER = ['PRO', 'STO', 'END', 'LIX', 'COR', 'NOI', 'DEP', 'STR', 'INT', 'KHA', 'KHL', 'ROM', 'KON', 'KCV', 'CAV',
  'LIN', 'FLO', 'FLI', 'MOW', 'GRP', 'MON', 'PST', 'SUM', 'EVC', 'LIF', 'SHP', 'CST', 'CAI', 'HOU', 'TRT', 'STA', 'CFG',
  'RAU', 'ART', 'CIX', 'DIX', 'UI'];

const files = fs.readdirSync(path.join(base, 'scripts')).filter((f) => f.endsWith('.md')).sort((a, b) => {
  // engine (E**), UI (U**) and main.js codes all sit in the 'UI' slot at the end, alphabetically
  const rank = (f) => { const c = f.split(/[-.]/)[0]; const i = ORDER.indexOf(c);
    return i >= 0 ? i : (/^[EU]/.test(c) || c === 'MAI') ? ORDER.indexOf('UI') : 99; };
  return rank(a) - rank(b) || a.localeCompare(b);
});

const TAG = /^(\s*)\[(=|CUT |NEW)?([A-Z]{3}-\d{4}[a-z]?)?\]\s?(.*)$/;
const seen = new Map();
const problems = [];
const docs = [];
let wordsNew = 0, nNew = 0, nCut = 0, nKeep = 0, nRe = 0;

for (const f of files) {
  if (only && !f.startsWith(only)) continue;
  const src = fs.readFileSync(path.join(base, 'scripts', f), 'utf8').replace(/\r/g, '');
  const lines = src.split('\n');
  const doc = { file: f, title: '', notes: [], blocks: [] };
  let inNotes = false;
  lines.forEach((raw, i) => {
    const ln = i + 1;
    if (/^#\s/.test(raw)) { doc.title = raw.replace(/^#\s+/, ''); inNotes = false; return; }
    if (/^##\s+Notes for the author/i.test(raw)) { inNotes = true; return; }
    if (/^##\s/.test(raw)) { inNotes = false; doc.blocks.push({ t: 'h2', text: raw.replace(/^##\s+/, '') }); return; }
    if (/^###\s/.test(raw) && inNotes) { doc.notes.push({ head: raw.replace(/^###\s+/, '') }); return; }
    if (/^###\s/.test(raw)) { doc.blocks.push({ t: 'h3', text: raw.replace(/^###\s+/, '') }); return; }
    if (inNotes) { if (raw.trim()) doc.notes.push(raw.replace(/^\s*[-*]\s?/, '')); return; }
    if (!raw.trim()) return;
    const m = raw.match(TAG);
    if (m && (m[2] || m[3])) {
      const indent = Math.floor(m[1].replace(/\t/g, '  ').length / 2);
      const mode = m[2] === 'CUT ' ? 'cut' : m[2] === '=' ? 'keep' : m[2] === 'NEW' ? 'new' : 're';
      const id = m[3] || null;
      if (mode !== 'new') {
        if (!id) { problems.push(`${f}:${ln} tag without id`); return; }
        if (!byId.has(id)) problems.push(`${f}:${ln} unknown id ${id}`);
        if (seen.has(id)) problems.push(`${f}:${ln} duplicate id ${id} (first at ${seen.get(id)})`);
        seen.set(id, `${f}:${ln}`);
      }
      const text = m[4];
      if (mode === 'new') nNew++; else if (mode === 'cut') nCut++; else if (mode === 'keep') nKeep++; else nRe++;
      if (mode !== 'cut') wordsNew += text.split(/\s+/).filter(Boolean).length;
      doc.blocks.push({ t: 'line', mode, id, indent, text, orig: id && byId.get(id)?.text });
      return;
    }
    const note = raw.trim();
    if (/^⟨.*⟩$/.test(note)) {
      const indent = Math.floor((raw.match(/^\s*/)[0].replace(/\t/g, '  ').length) / 2);
      doc.blocks.push({ t: 'note', indent, text: note.slice(1, -1) });
      return;
    }
    problems.push(`${f}:${ln} unparsed line: ${raw.slice(0, 80)}`);
  });
  docs.push(doc);
}

// Coverage
const want = table.filter((e) => (!only || e.id.startsWith(only)) && (!lineRange || (e.line >= lineRange[0] && e.line <= lineRange[1])));
const missing = want.filter((e) => !seen.has(e.id));
const missingByCode = {};
for (const e of missing) (missingByCode[codeOf(e.id)] ||= []).push(e.id);
console.log(`scripts: ${docs.length} · rewritten ${nRe} · kept ${nKeep} · cut ${nCut} · new ${nNew} · words in new text ${wordsNew}`);
console.log(`coverage: ${want.length - missing.length}/${want.length} ids accounted for`);
for (const [c, ids] of Object.entries(missingByCode)) console.log(`  missing ${c}: ${ids.length}${ids.length <= 12 ? ' → ' + ids.join(' ') : ` (first: ${ids.slice(0, 12).join(' ')})`}`);
for (const p of problems.slice(0, 60)) console.log('  ! ' + p);
if (problems.length > 60) console.log(`  … ${problems.length - 60} more problems`);
if (checkOnly) process.exit(problems.length || missing.length ? 1 : 0);

// ── Render ──
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const speakerName = (id) => {
  if (id === 'player' || id === 'me') return 'LÜFT';
  if (id === 'voice') return '???';
  if (id === 'itsuki') return 'ITSUKI'; if (id === 'yuki') return 'YUKI';
  return CAST[id]?.short || id.toUpperCase();
};
const speakerColor = (id) => {
  const c = id === 'player' || id === 'me' ? CAST.luft?.color : CAST[id]?.color;
  return c || '#555';
};
function renderText(text) {
  let t = text;
  let cls = 'narr', speaker = null, key = null;
  const km = t.match(/^([A-Z][A-Z ]{1,14}):\s(.*)$/s);
  const sm = t.match(/^([a-z][a-z0-9_]*):\s(.*)$/s);
  if (t.startsWith('!! ')) { cls = 'qte'; t = t.slice(3); }
  else if (t.startsWith('~ ')) { cls = 'quiet'; t = t.slice(2); }
  else if (km && !/^(OK|TV|DJ)$/.test(km[1])) { key = km[1]; t = km[2]; cls = 'keyed'; }
  else if (sm) { speaker = sm[1]; t = sm[2]; cls = 'dlg'; }
  return { cls, speaker, key, t };
}
let html = [];
const md = [];
html.push(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wayfaring Stars — the rewrite script</title><style>
@page { size: A4; margin: 16mm 15mm 18mm 15mm; }
body { font-family: 'DejaVu Serif', Georgia, serif; font-size: 10.5pt; line-height: 1.42; color: #111; }
h1 { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 20pt; margin: 0 0 4pt; page-break-before: always; letter-spacing: .5px; }
h1.first { page-break-before: avoid; }
h2 { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 12.5pt; margin: 16pt 0 3pt; padding-top: 6pt; border-top: 1px solid #bbb; page-break-after: avoid; }
h3 { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 11pt; margin: 10pt 0 2pt; page-break-after: avoid; }
.sub { color: #666; font-size: 9pt; margin-bottom: 8pt; }
.notes { background: #f3f1ea; border-left: 3px solid #a89f7c; padding: 6pt 10pt; margin: 8pt 0 12pt; font-size: 9.5pt; }
.notes li { margin: 2pt 0; }
.l { position: relative; padding-left: 74pt; margin: 2.5pt 0; page-break-inside: avoid; }
.id { position: absolute; left: 0; top: 1pt; width: 70pt; font-family: 'DejaVu Sans Mono', monospace; font-size: 7pt; color: #888; }
.sp { font-family: 'DejaVu Sans', Arial, sans-serif; font-weight: bold; font-size: 8.5pt; letter-spacing: .4px; margin-right: 4pt; padding: 0 3pt; border-radius: 2px; color: #000; }
.key { font-family: 'DejaVu Sans', Arial, sans-serif; font-weight: bold; font-size: 8pt; color: #555; margin-right: 4pt; }
.quiet { font-style: italic; color: #555; }
.qte { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 9pt; color: #333; }
.qte::before { content: '〰 '; color: #999; }
.cut { color: #999; text-decoration: line-through; }
.cut .id { text-decoration: none; }
.new .id::after { content: ' NEW'; color: #2a7a2a; font-weight: bold; }
.keep .id::after { content: ' ='; color: #777; }
.note { padding-left: 74pt; margin: 2pt 0; font-size: 8.5pt; color: #6a6a6a; font-style: italic; font-family: 'DejaVu Sans', Arial, sans-serif; page-break-after: avoid; }
.cover { text-align: left; margin-top: 60pt; }
.cover h1 { font-size: 30pt; page-break-before: avoid; }
.toc { columns: 2; font-size: 9.5pt; }
.toc div { margin: 1pt 0; }
code { font-family: 'DejaVu Sans Mono', monospace; font-size: 8.5pt; background: #f1f1f1; padding: 0 2pt; }
table.legend td { padding: 2pt 8pt 2pt 0; vertical-align: top; font-size: 9.5pt; }
</style></head><body>`);
const intro = fs.existsSync(path.join(base, 'INTRO.html')) ? fs.readFileSync(path.join(base, 'INTRO.html'), 'utf8') : '';
html.push(intro);
html.push('<h1>Contents</h1><div class="toc">');
for (const d of docs) html.push(`<div>${esc(d.title || d.file)}</div>`);
html.push('</div>');
for (const d of docs) {
  html.push(`<h1>${esc(d.title || d.file)}</h1><div class="sub">script file: docs/rewrite/scripts/${esc(d.file)}</div>`);
  md.push(`# ${d.title || d.file}`, '');
  if (d.notes.length) {
    html.push('<div class="notes"><b>Notes for the author</b><ul>' + d.notes.map((n) => (n.head ? `</ul><b>${esc(n.head)} notes</b><ul>` : `<li>${esc(n)}</li>`)).join('') + '</ul></div>');
    md.push('**Notes for the author**', '', ...d.notes.map((n) => (n.head ? `\n**${n.head} notes**\n` : `- ${n}`)), '');
  }
  for (const b of d.blocks) {
    if (b.t === 'h2') { html.push(`<h2>${esc(b.text)}</h2>`); md.push(`## ${b.text}`, ''); continue; }
    if (b.t === 'h3') { html.push(`<h3>${esc(b.text)}</h3>`); md.push(`### ${b.text}`, ''); continue; }
    const pad = `margin-left:${(b.indent || 0) * 16}pt`;
    if (b.t === 'note') { html.push(`<div class="note" style="${pad}">⟨${esc(b.text)}⟩</div>`); md.push(`${'  '.repeat(b.indent)}⟨${b.text}⟩`, ''); continue; }
    const r = renderText(b.text);
    const tag = b.mode === 'new' ? '[NEW]' : b.mode === 'cut' ? `[CUT ${b.id}]` : b.mode === 'keep' ? `[=${b.id}]` : `[${b.id}]`;
    let body = '';
    if (r.speaker) body = `<span class="sp" style="background:${speakerColor(r.speaker)}">${esc(speakerName(r.speaker))}</span>${esc(r.t)}`;
    else if (r.key) body = `<span class="key">${esc(r.key)}</span>${esc(r.t)}`;
    else body = esc(r.t);
    html.push(`<div class="l ${b.mode} ${r.cls}" style="${pad}"><span class="id">${b.mode === 'new' ? '' : esc(tag)}</span>${body}</div>`);
    md.push(`${'  '.repeat(b.indent)}\`${tag}\` ${b.text}`, '');
  }
}
const appendix = fs.existsSync(path.join(base, 'APPENDIX.html')) ? fs.readFileSync(path.join(base, 'APPENDIX.html'), 'utf8') : '';
if (appendix) html.push(appendix);
html.push('</body></html>');
fs.mkdirSync(path.join(base, 'out'), { recursive: true });
fs.writeFileSync(path.join(base, 'out', 'script.html'), html.join('\n'));
fs.writeFileSync(path.join(base, 'out', 'script.md'), md.join('\n'));
// A plain HTML twin for the Word file: one paragraph per line, the script's own text
// (so tools/import_docx.py can read edits back), indentation as nested blockquotes,
// cut lines struck through.
{
  const dx = ['<html><head><meta charset="utf-8"><title>Wayfaring Stars · Rewrite Script</title></head><body>'];
  const pad = (lvl) => '&nbsp;'.repeat(6 * lvl);
  for (const d of docs) {
    dx.push(`<h1>${esc(d.title || d.file)}</h1>`);
    if (d.notes.length) {
      dx.push('<p><b>Notes for the author</b></p><ul>');
      for (const n of d.notes) dx.push(n.head ? `</ul><p><b>${esc(n.head)} notes</b></p><ul>` : `<li>${esc(n)}</li>`);
      dx.push('</ul>');
    }
    for (const b of d.blocks) {
      if (b.t === 'h2') { dx.push(`<h2>${esc(b.text)}</h2>`); continue; }
      if (b.t === 'h3') { dx.push(`<h3>${esc(b.text)}</h3>`); continue; }
      if (b.t === 'note') { dx.push(`<p>${pad(b.indent || 0)}<i>⟨${esc(b.text)}⟩</i></p>`); continue; }
      const tag = b.mode === 'new' ? '[NEW]' : b.mode === 'cut' ? `[CUT ${b.id}]` : b.mode === 'keep' ? `[=${b.id}]` : `[${b.id}]`;
      const body = `${esc(tag)} ${esc(b.text)}`;
      dx.push(b.mode === 'cut' ? `<p>${pad(b.indent || 0)}<del>${body}</del></p>` : `<p>${pad(b.indent || 0)}${body}</p>`);
    }
  }
  const appendix = path.join(base, 'APPENDIX.html');
  if (fs.existsSync(appendix)) dx.push(fs.readFileSync(appendix, 'utf8'));
  dx.push('</body></html>');
  fs.writeFileSync(path.join(base, 'out', 'script_docx.html'), dx.join('\n'));
}
console.log('wrote docs/rewrite/out/script.html and script.md');
