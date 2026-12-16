// Builds docs/canon/CANON_AFTERSTORIES.docx from proposals.mjs.
// Usage: NODE_PATH=<folder with node_modules/docx> node docs/canon/build_docx.cjs [out.docx]
// Won't overwrite a DOCX the author has marked: if the target exists, pass a new path.
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeadingLevel, PageBreak, LevelFormat, Footer, PageNumber,
} = require('docx');

const ARGS = process.argv.slice(2);
const SRC = ARGS.includes('--src') ? ARGS[ARGS.indexOf('--src') + 1] : 'proposals.mjs';
const OUT = ARGS.filter((a, i) => !a.startsWith('--') && ARGS[i - 1] !== '--src')[0] || path.join(__dirname, 'CANON_AFTERSTORIES.docx');
if (fs.existsSync(OUT) && !process.argv.includes('--force')) {
  console.error(`${OUT} exists (it may have the author's marks). Pass another path, or --force.`);
  process.exit(1);
}

const FONT = 'Arial';
const INK = '111111', GREY = '666666', RULE = 'BBBBBB', BOX = 'FFF7D6';
const PAGE_W = 12240, MARGIN = 1080, TEXT_W = PAGE_W - 2 * MARGIN; // 10080
const BOX_W = 1000, BODY_W = TEXT_W - BOX_W;

const SPEAKERS = {
  player: 'Lüft', teio: 'Teio', jungle: 'Jungle Pocket', tachyon: 'Tachyon', glasse: 'Glasse', trainer: 'Hisame',
  cocon: 'Cocon', journey: 'Dream Journey', director: 'Director', tazuna: 'Tazuna', itsuki: 'Itsuki-san', yuki: 'Yuki',
  konig: 'König', flora: 'Flora', flight: 'Flight', caviar: 'Caviar', khan: 'Khan', fenomeno: 'Fenomeno',
  bakushin: 'Bakushin O', fuji: 'Fuji Kiseki', ikuno: 'Ikuno', brian: 'Brian', nature: 'Nice Nature',
  fuku: 'Fukukitaru', maruzensky: 'Maruzensky', kitasan: 'Kitasan', diamond: 'Diamond', digital: 'Digital',
  flash: 'Eishin Flash', robroy: 'Rob Roy', staygold: 'Stay Gold', universe: 'Neo Universe', reddesire: 'Red Desire',
  transcend: 'Transcend', festa: 'Festa', sasami: 'Sasami', parcae: 'PARCAE',
};

const run = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 21, bold: o.bold, italics: o.italics, color: o.color || INK });
const para = (runs, o = {}) => new Paragraph({
  children: Array.isArray(runs) ? runs : [run(runs, o)],
  spacing: { before: o.before ?? 0, after: o.after ?? 100, line: o.line || 276 },
  indent: o.indent, alignment: o.align, keepNext: o.keepNext, border: o.border, heading: o.heading,
});

// One draft line in script form.
function draftLine(line) {
  const indent = { left: 280 };
  const bar = { left: { style: BorderStyle.SINGLE, size: 8, color: RULE, space: 8 } };
  const P = (runs) => para(runs, { indent, border: bar, after: 60 });
  if (typeof line === 'object') {
    if (line.choice) return P([run('Choice: ', { bold: true, color: GREY }), run(line.choice.join('  /  '))]);
    if (line.if) {
      return P([run(`(${line.if}) `, { italics: true, color: GREY }), ...speakerRuns(line.then)]);
    }
  }
  return P(speakerRuns(line));
}
function speakerRuns(line) {
  if (line.startsWith('!! ')) return [run('[noise] ', { bold: true, color: GREY }), run(line.slice(3), { italics: true })];
  if (line.startsWith('~ ')) return [run(line.slice(2), { italics: true })];
  const m = line.match(/^([a-z]+): (.*)$/s);
  if (m && SPEAKERS[m[1]]) return [run(`${SPEAKERS[m[1]]}: `, { bold: true }), run(m[2])];
  return [run(line)];
}

const cellBorder = (c, sz) => ({ style: BorderStyle.SINGLE, size: sz, color: c });
function itemTable(it) {
  const body = [
    para([run(`${it.id}  ·  ${it.title}`, { bold: true, size: 23 })], { after: 40, keepNext: true }),
    para([run(`${require_surface(it.surface)}  ·  ${it.when}`, { color: GREY, size: 19 })], { after: 80, keepNext: true }),
    para([run('Idea: ', { bold: true }), run(it.idea)], { after: 80 }),
  ];
  if (it.draft && it.draft.length) {
    body.push(para([run('Draft', { bold: true, color: GREY, size: 19 })], { after: 40, keepNext: true }));
    for (const l of it.draft) body.push(draftLine(l));
  }
  if (it.note) body.push(para([run('Note: ', { bold: true, italics: true, color: GREY }), run(it.note, { italics: true, color: GREY })], { before: 60, after: 40 }));
  const thick = cellBorder(INK, 18);
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA },
    columnWidths: [BOX_W, BODY_W],
    rows: [new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: BOX_W, type: WidthType.DXA },
          borders: { top: thick, bottom: thick, left: thick, right: thick },
          shading: { fill: BOX, type: ShadingType.CLEAR, color: 'auto' },
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 80, bottom: 80, left: 80, right: 80 },
          children: [para([run('', { size: 44, bold: true })], { align: AlignmentType.CENTER, after: 0 })],
        }),
        new TableCell({
          width: { size: BODY_W, type: WidthType.DXA },
          borders: { top: cellBorder(RULE, 4), bottom: cellBorder(RULE, 4), left: cellBorder(INK, 18), right: cellBorder(RULE, 4) },
          margins: { top: 120, bottom: 120, left: 200, right: 160 },
          children: body,
        }),
      ],
    })],
  });
}
let SURF;
const require_surface = (k) => SURF[k] || k;

const gap = () => para('', { after: 120 });
// An empty bordered box to write in (consecutive bordered paragraphs merge, so use a one-cell table).
const writeBox = (lines) => new Table({
  width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: [TEXT_W],
  rows: [new TableRow({ height: { value: lines * 320, rule: 'atLeast' }, children: [new TableCell({
    width: { size: TEXT_W, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 160, right: 160 },
    borders: { top: cellBorder(RULE, 4), bottom: cellBorder(RULE, 4), left: cellBorder(RULE, 4), right: cellBorder(RULE, 4) },
    children: [para('', { after: 0 })] })] })],
});
const notesBlock = (label) => [
  para([run(label, { bold: true, color: GREY, size: 19 })], { before: 60, after: 40, keepNext: true }),
  writeBox(3),
  gap(),
];

(async () => {
  const { GROUPS, QUESTIONS, SURFACES, TITLE, SUBTITLE } = await import(path.join(__dirname, SRC));
  SURF = SURFACES;
  const kids = [];
  const count = GROUPS.reduce((n, g) => n + g.chars.reduce((m, c) => m + c.items.filter((i) => !/^\(Shared/.test((i.draft || [''])[0])).length, 0), 0);
  const nChars = GROUPS.reduce((n, g) => n + g.chars.length, 0);

  // ── front page ──
  kids.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [run(TITLE || 'Canon afterstories', { size: 52, bold: true })], spacing: { after: 80 } }));
  kids.push(para([run(SUBTITLE || 'Wayfaring Stars · where the Umamusume cast is in 2002–2005, and the small events that tell you', { color: GREY, size: 22 })], { after: 240 }));
  kids.push(para([run(`${count} proposals for ${nChars} characters (or pairs). Mark each one in its yellow box:`)], { after: 120 }));

  const legend = [['G', 'Good. Goes in as written (after the usual writing pass).'], ['E', 'Good, and expand on it.'], ['R', 'Re-propose with a bigger presence: a small NPC, a recurring scene, a world racer.'], ['', 'Blank: not approved. It stays out.']];
  kids.push(new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: [BOX_W, BODY_W],
    rows: legend.map(([k, v]) => new TableRow({ children: [
      new TableCell({ width: { size: BOX_W, type: WidthType.DXA }, shading: { fill: BOX, type: ShadingType.CLEAR, color: 'auto' }, verticalAlign: VerticalAlign.CENTER,
        borders: { top: cellBorder(INK, 12), bottom: cellBorder(INK, 12), left: cellBorder(INK, 12), right: cellBorder(INK, 12) },
        margins: { top: 60, bottom: 60 },
        children: [para([run(k, { bold: true, size: 26 })], { align: AlignmentType.CENTER, after: 0 })] }),
      new TableCell({ width: { size: BODY_W, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { left: 200, top: 60, bottom: 60 },
        borders: { top: cellBorder(RULE, 4), bottom: cellBorder(RULE, 4), left: cellBorder(INK, 12), right: cellBorder(RULE, 4) },
        children: [para(v, { after: 0 })] }),
    ] })),
  }));
  kids.push(gap());
  kids.push(para('You can also write on the drafts themselves, or add a note in brackets, like “(creator note: …)”. Each character has two lines at the end for your own additions, and there’s space at the very end for characters you want added.', { after: 200 }));

  kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run('How they show up', { size: 26, bold: true })] }));
  kids.push(para('Each proposal says where it appears:', { after: 80 }));
  for (const [k, v] of Object.entries({
    PAPER: 'a short item in the racing paper, like the Gentildonna and farm items already in the game. No title card.',
    TV: 'something on the common-room TV, sometimes with Itsuki-san and Yuki.',
    GOSSIP: 'two Tracen girls talking in the cafeteria or at the rail. Lüft only overhears.',
    LETTER: 'a letter from Ibaraki, a keitai mail, or a postcard.',
    SCENE: 'a short run-in. Lüft is there and usually gets a line or a choice.',
    RACE: 'on a race day, around one of Lüft’s races.',
    BIGGER: 'a larger idea for the R box: a small recurring NPC, a world racer, or a new mechanic.',
  })) kids.push(new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 60 }, children: [run(`${SURFACES[k]}: `, { bold: true }), run(v)] }));

  kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run('Not every one fires', { size: 26, bold: true })] }));
  kids.push(para('My plan for the approved ones: they go into one canon pool. Each turn there’s about a 1-in-5 chance that one of them fires, picked at random from the ones whose timing fits. Each fires at most once a run, and a few only fire after another one (it says so under “when”). A three-year Program is 72 turns, so a run shows roughly 15 during the Program and a few more each year after. With this many in the pool, two runs won’t show the same set.', { after: 100 }));
  kids.push(para('The exceptions are the ones tied to Lüft’s own story (Dream Journey and the debt, Teio’s welcome speech, Nakayama Festa at the betting hall). Those use their own triggers, the same way the debt scenes do now. The six canon news items already in the game (Oguri’s generation, Gentildonna, the farm, Fenomeno, Opera O’s academy) would join the pool, so they stop competing with everything else.', { after: 100 }));
  kids.push(para('The drafts follow the writing study (plain premise, no decorative similes, ears react to anything loud, no one knows about the drinking until they see it). They still get the full humanizer and continuity pass when they go into the game. Dates and race results for real races are the real ones.', { after: 100 }));

  // ── parts ──
  for (const g of GROUPS) {
    kids.push(new Paragraph({ children: [new PageBreak()] }));
    kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run(g.part, { size: 34, bold: true })] }));
    kids.push(para(g.intro, { color: GREY, after: 200 }));
    for (const c of g.chars) {
      kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run(c.name, { size: 28, bold: true })] }));
      kids.push(para([run('Where she is now: ', { bold: true }), run(c.now)], { after: 60 }));
      kids.push(para([run('Based on: ', { bold: true, color: GREY, size: 19 }), run(c.basis, { color: GREY, size: 19 })], { after: 160 }));
      for (const it of c.items) { kids.push(itemTable(it)); kids.push(gap()); }
      kids.push(...notesBlock(`Your additions for ${c.name}:`));
    }
  }

  // ── questions ──
  kids.push(new Paragraph({ children: [new PageBreak()] }));
  kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run('Questions for you', { size: 34, bold: true })] }));
  kids.push(para('Things I had to guess at. Write your answer under each.', { color: GREY, after: 160 }));
  QUESTIONS.forEach((q, i) => {
    kids.push(para([run(`${i + 1}. `, { bold: true }), run(q)], { after: 40, keepNext: true }));
    kids.push(writeBox(2)); kids.push(gap());
  });
  kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run('Characters you want added', { size: 34, bold: true })] }));
  kids.push(para('Name, where she is now, and any idea. I’ll write proposals for them in the next round.', { color: GREY, after: 160 }));
  kids.push(writeBox(16));

  const doc = new Document({
    creator: 'Wayfaring Stars', title: 'Canon afterstories',
    styles: {
      default: { document: { run: { font: FONT, size: 21 } } },
      paragraphStyles: [
        { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: FONT, size: 52, bold: true }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 34, bold: true }, paragraph: { spacing: { before: 120, after: 120 }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', run: { font: FONT, size: 28, bold: true }, paragraph: { spacing: { before: 320, after: 100 }, keepNext: true, outlineLevel: 1 } },
      ],
    },
    numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 260 } } } }] }] },
    sections: [{
      properties: { page: { size: { width: PAGE_W, height: 15840 }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ['Canon afterstories · page ', PageNumber.CURRENT], font: FONT, size: 17, color: GREY })] })] }) },
      children: kids,
    }],
  });
  fs.writeFileSync(OUT, await Packer.toBuffer(doc));
  console.log(`wrote ${OUT}: ${count} proposals, ${nChars} characters`);
})();
