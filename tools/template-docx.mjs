// The Tracen Template's drafted text as a Word file for Soup to edit, and back (PLAN §1, pass 10).
//   node tools/template-docx.mjs build [--force]   docs/editor/template/*.txt → TEMPLATE_DRAFTS.docx
//   node tools/template-docx.mjs import            TEMPLATE_DRAFTS.docx → docs/editor/template/*.txt
// then `node tools/build-template.mjs` to rebuild presets/tracen-template.json.
//
// One paragraph per line of the text files, so edits come back line for line. `build` won't write
// over a DOCX that's there already (it may hold edits): import it first, or pass --force.
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { writeZip, readZip, zipText } from '../js/disc/zip.js';

const DIR = new URL('../docs/editor/template/', import.meta.url);
const DOCX = new URL('TEMPLATE_DRAFTS.docx', DIR);
const FILES = [
  ['bios.txt', 'BIOS', 'Bios of characters whose game bios mention Lüft. Fewest words changed.'],
  ['scenes.txt', 'SCENES', 'Small reference scenes between characters (Claude’s drafts).'],
  ['endings.txt', 'ENDINGS', 'The template’s two endings (Claude’s drafts).'],
];
const MARK = '#FILE ';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const run = (t, { bold, mono, size, color } = {}) => `<w:r><w:rPr>${mono ? '<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New" w:cs="Courier New"/>' : ''}${bold ? '<w:b/>' : ''}${color ? `<w:color w:val="${color}"/>` : ''}${size ? `<w:sz w:val="${size}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
const para = (t, o = {}) => `<w:p><w:pPr><w:spacing w:after="${o.after ?? 0}"/></w:pPr>${t === '' ? '' : run(t, o)}</w:p>`;

async function build() {
  if (existsSync(DOCX) && !process.argv.includes('--force')) {
    console.error('TEMPLATE_DRAFTS.docx is there already and may hold edits: run `import` first, or pass --force.');
    process.exit(1);
  }
  const body = [
    para('Tracen Template: drafts', { bold: true, size: 36, after: 120 }),
    para('Edit anything. Keep one line per paragraph. Lines starting with === (a scene’s id), the header lines (title:, sub:, needs:, premise:) and --- (where the scene starts) are structure: change their text, not their shape. Indented lines belong to the choice option above them. [do {...}] lines are effects. Lines starting with #FILE mark where each file starts: don’t touch them.', { after: 200, size: 20, color: '555555' }),
  ];
  for (const [f, title, note] of FILES) {
    if (!existsSync(new URL(f, DIR))) continue;
    body.push(para(title, { bold: true, size: 28, after: 60 }), para(note, { size: 18, color: '555555', after: 60 }), para(`${MARK}${f}`, { mono: true, size: 16, color: '999999' }));
    for (const line of readFileSync(new URL(f, DIR), 'utf8').replace(/\n$/, '').split('\n')) {
      const head = /^(===|---$|title:|sub:|needs:|premise:)/.test(line);
      body.push(para(line, { mono: true, size: 19, bold: line.startsWith('==='), color: head && !line.startsWith('===') ? '777777' : undefined }));
    }
    body.push(para('', { after: 200 }));
  }
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const files = [
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/document.xml', data: doc },
  ];
  writeFileSync(DOCX, await writeZip(files));
  console.log(`docs/editor/template/TEMPLATE_DRAFTS.docx written (${body.length} paragraphs).`);
}

async function importDocx() {
  const zip = await readZip(new Uint8Array(readFileSync(DOCX)));
  const xml = zipText(zip.get('word/document.xml'));
  const paras = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g)].map((m) => {
    let t = '';
    for (const r of m[0].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g)) t += r[1] != null ? r[1] : r[0] === '<w:tab/>' ? '  ' : '\n';
    return t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  });
  let cur = null;
  const out = {};
  for (const p of paras) {
    if (p.startsWith(MARK)) { cur = p.slice(MARK.length).trim(); out[cur] = []; continue; }
    if (!cur) continue;
    if (FILES.some(([, title]) => p === title)) { cur = null; continue; }
    out[cur].push(...p.split('\n'));
  }
  for (const [f, lines] of Object.entries(out)) {
    while (lines.length && lines.at(-1).trim() === '') lines.pop();
    writeFileSync(new URL(f, DIR), `${lines.join('\n')}\n`);
    console.log(`${f}: ${lines.length} lines`);
  }
  console.log('Now: node tools/build-template.mjs');
}

const cmd = process.argv[2];
if (cmd === 'build') await build();
else if (cmd === 'import') await importDocx();
else console.log(readFileSync(new URL(import.meta.url)).toString().split('\n').slice(0, 7).join('\n'));
