#!/usr/bin/env node
// Apply the rewrite scripts (docs/rewrite/scripts/*.md) to the game code, by ID.
//
//   [ID] text    replaces the string literal idtable.json points at
//   [=ID]        left alone (it is the source text)
//   [CUT ID]     removes the literal from its array
//   [NEW] text   is inserted next to its neighbour in the same array
//
// Anything it can't place safely is listed in the report under MANUAL, and left for a person.
// usage: node docs/rewrite/tools/apply_script.mjs [--dry] [--report FILE]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RW = path.resolve(HERE, '..');
const ROOT = path.resolve(RW, '..', '..');
const DRY = process.argv.includes('--dry');
const ri = process.argv.indexOf('--report');
const REPORT = ri > 0 ? process.argv[ri + 1] : path.join(RW, 'out', 'apply_report.txt');

const table = JSON.parse(fs.readFileSync(path.join(RW, 'idtable.json'), 'utf8'));
const T = new Map(table.map((e) => [e.id, e]));

// ---------- tokenizer: the same rules as the extractor that built idtable.json, plus offsets
function tokenize(src) {
  const out = [];
  let i = 0, line = 1, prevSig = '';
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
    if (c === '\'' || c === '"' || c === '`') {
      const q = c, startLine = line;
      let j = i + 1, s = '';
      while (j < n && src[j] !== q) {
        if (src[j] === '\\') { s += src[j] + src[j + 1]; j += 2; continue; }
        if (q === '`' && src[j] === '$' && src[j + 1] === '{') {
          let depth = 1; s += '${'; j += 2;
          while (j < n && depth > 0) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; if (depth > 0) s += src[j]; if (src[j] === '\n') line++; j++; }
          s += '}'; continue;
        }
        if (src[j] === '\n') line++;
        s += src[j]; j++;
      }
      out.push({ start: i, end: j + 1, line: startLine, q, s });
      i = j + 1; prevSig = 'str'; continue;
    }
    if (c === '/' && /[=(,:\[!&|?{};]$/.test(prevSig)) {
      let j = i + 1, inClass = false;
      while (j < n) { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') inClass = true; else if (src[j] === ']') inClass = false; else if (src[j] === '/' && !inClass) break; else if (src[j] === '\n') break; j++; }
      i = j + 1; prevSig = 're'; continue;
    }
    if (!/\s/.test(c)) prevSig = c;
    i++;
  }
  return out;
}

// ---------- source context helpers
const files = new Map(); // file -> { src, toks, ops }
function load(file) {
  if (!files.has(file)) {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    files.set(file, { src, toks: tokenize(src), ops: [] });
  }
  return files.get(file);
}
function litAt(F, pos) { // literal containing pos, if any
  let lo = 0, hi = F.toks.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1, t = F.toks[m]; if (pos < t.start) hi = m - 1; else if (pos >= t.end) lo = m + 1; else return t; }
  return null;
}
function enclosing(F, pos) { // the unmatched bracket that opens around pos
  const close = { ']': '[', ')': '(', '}': '{' };
  const stack = [];
  for (let k = pos - 1; k >= 0; k--) {
    const t = litAt(F, k);
    if (t) { k = t.start; continue; }
    const ch = F.src[k];
    if (close[ch]) stack.push(ch);
    else if (ch === '[' || ch === '(' || ch === '{') { if (stack.length) stack.pop(); else return { ch, pos: k }; }
  }
  return null;
}
function sigAfter(F, pos) { let k = pos; while (k < F.src.length && /\s/.test(F.src[k])) k++; return { ch: F.src[k], pos: k }; }
function sigBefore(F, pos) { let k = pos - 1; while (k >= 0 && /\s/.test(F.src[k])) k--; return { ch: F.src[k], pos: k }; }
function keyOf(F, tok) { const m = F.src.slice(Math.max(0, tok.start - 80), tok.start).match(/([A-Za-z_$][\w$]*)\s*:\s*$/); return m ? m[1] : null; }
function lineIndent(F, pos) { const ls = F.src.lastIndexOf('\n', pos - 1) + 1; const m = F.src.slice(ls, pos).match(/^\s*$/); return m ? F.src.slice(ls, pos) : null; } // null if not alone

// ---------- string encoding
function parts(text) { // split a template body into text and ${…} parts, braces matched
  const out = []; let i = 0, buf = '';
  while (i < text.length) {
    if (text[i] === '$' && text[i + 1] === '{') {
      out.push({ t: buf }); buf = '';
      let d = 1, j = i + 2;
      while (j < text.length && d > 0) { if (text[j] === '{') d++; else if (text[j] === '}') d--; j++; }
      out.push({ x: text.slice(i, j) }); i = j; continue;
    }
    buf += text[i++];
  }
  out.push({ t: buf });
  return out;
}
function enc(text, q) {
  if (q === '`') return parts(text).map((p) => (p.x !== undefined ? p.x : p.t.replace(/(?<!\\)`/g, '\\`'))).join('');
  return text.replace(q === '\'' ? /(?<!\\)'/g : /(?<!\\)"/g, '\\' + q);
}
// the script can mangle code inside ${…} (markdown ate backticks): take each expression from the original
const squash = (x) => x.replace(/[`'"\s]/g, '');
function restoreCode(body, orig) {
  const ox = parts(orig).filter((p) => p.x !== undefined).map((p) => p.x);
  if (!ox.length) return { body };
  const bp = parts(body), bx = bp.filter((p) => p.x !== undefined);
  const used = new Set();
  for (const p of bx) {
    const k = ox.findIndex((o, n) => !used.has(n) && squash(o) === squash(p.x));
    if (k < 0) return { body, bad: `code changed inside ${p.x.slice(0, 60)}` };
    used.add(k); p.x = ox[k];
  }
  return { body: bp.map((p) => (p.x !== undefined ? p.x : p.t)).join('') };
}
function lit(text, q) {
  if (text.includes('${') && q !== '`') q = '`';
  return q + enc(text, q) + q;
}

// ---------- scripts
const TAG = /^(\s*)\[(=|CUT |NEW)?([A-Z]{3}-\d{4}[a-z]?)?\]\s?(.*)$/;
const LABEL = /^([A-Z][A-Z ]*):\s/;
const BOUNDARY = /^⟨(CHANGE|if|else|elif|otherwise|or |variant|when|choice|plays|after|before|then|fail|success|pass|win|lose|first|second|third|loud|quiet|deaf)/i;
const clean = (raw) => raw.replace(/\s*⟨[^⟩]*⟩/g, '').replace(/\s+$/, '');

const entries = []; // in script order
for (const f of fs.readdirSync(path.join(RW, 'scripts')).filter((x) => x.endsWith('.md')).sort()) {
  const lines = fs.readFileSync(path.join(RW, 'scripts', f), 'utf8').split('\n');
  let inNotes = false, scene = '';
  lines.forEach((l, k) => {
    if (/^## /.test(l)) { inNotes = l.startsWith('## Notes for the author'); scene = l.slice(3); entries.push({ kind: 'head', f, n: k + 1, scene }); return; }
    if (inNotes) return;
    const nm = l.match(/^(\s*)⟨/);
    if (nm) { entries.push({ kind: 'note', f, n: k + 1, indent: nm[1].length, text: l.trim(), scene }); return; }
    const m = l.match(TAG);
    if (!m) return;
    const mode = m[2] === '=' ? 'keep' : m[2] === 'CUT ' ? 'cut' : m[2] === 'NEW' ? 'new' : 'rw';
    entries.push({ kind: mode, f, n: k + 1, indent: m[1].length, id: m[3] || null, raw: m[4], text: clean(m[4]), scene });
  });
}

// ---------- --verify: read the code back and check every script line is in it
if (process.argv.includes('--verify')) {
  const norm = (x) => x.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '${}').replace(/\\(['"`\\])/g, '$1').replace(/\s+/g, ' ').trim();
  const have = new Map();
  const vals = (file) => { if (!have.has(file)) { const src = fs.readFileSync(path.join(ROOT, file), 'utf8'); have.set(file, new Set(tokenize(src).map((t) => norm(t.s)))); } return have.get(file); };
  const miss = [];
  let fileOf = null, n = 0;
  for (const e of entries) {
    if (e.kind === 'head') { fileOf = null; continue; }
    if (e.kind === 'note') continue;
    if (e.id) fileOf = T.get(e.id)?.file || fileOf;
    let body = e.text;
    const lm = body.match(LABEL);
    const alts = [body];
    if (lm) alts.push(body.slice(lm[0].length));
    if (body.startsWith('voice: ')) alts.push(body.slice(7));
    if (e.id) { const o = T.get(e.id).text; const sp = split(e).body; alts.push(sp); if (e.kind !== 'rw') alts.push(o); }
    let file = e.id ? T.get(e.id).file : fileOf;
    if (!file) { const nx = entries.slice(entries.indexOf(e)).find((x) => x.id); file = nx && T.get(nx.id).file; }
    if (!file) { miss.push(`${e.f}:${e.n} no file for ${e.text.slice(0, 60)}`); continue; }
    n++;
    const V = vals(file);
    const found = alts.some((a) => V.has(norm(a)));
    if (e.kind === 'cut') { if (V.has(norm(T.get(e.id).text)) && T.get(e.id).text.length > 25) miss.push(`${e.f}:${e.n} CUT still in code: ${e.id} ${T.get(e.id).text.slice(0, 80)}`); continue; }
    if (!found) miss.push(`${e.f}:${e.n} ${e.kind === 'new' ? '[NEW]' : '[' + e.id + ']'} not in ${file}: ${e.text.slice(0, 100)}`);
  }
  console.log(`verify: ${n} script lines checked, ${miss.length} not found in the code`);
  fs.writeFileSync(REPORT, miss.join('\n') + '\n');
  console.log('report:', path.relative(process.cwd(), REPORT));
  process.exit(0);
}

// ---------- locate every ID
const same = (s, text) => s === text || s.replace(/\\\\/g, '\\') === text;
const fixedCode = [], problems = [], manual = [], applied = { rw: 0, keep: 0, cut: 0, new: 0, already: 0 };
const loc = new Map(); // id -> { F, tok, label }
const byLine = new Map();
for (const e of table) { const k = e.file + ':' + e.line; if (!byLine.has(k)) byLine.set(k, []); byLine.get(k).push(e); }
for (const [k, list] of byLine) {
  const F = load(list[0].file);
  const toks = F.toks.filter((t) => t.line === list[0].line);
  const used = new Set();
  for (const e of list) {
    let t = toks.find((x) => !used.has(x) && same(x.s, e.text) && (!e.key || e.key === 'null' || keyOf(F, x) === e.key));
    if (!t) t = toks.find((x) => !used.has(x) && same(x.s, e.text));
    if (t) { used.add(t); loc.set(e.id, { F, tok: t }); continue; }
    const all = F.toks.filter((x) => same(x.s, e.text));
    if (all.length === 1) { loc.set(e.id, { F, tok: all[0] }); continue; }
    loc.set(e.id, { F, tok: null, cands: toks });
  }
}

// labels: what the script shows in front of the text that the source doesn't have
function split(e) {
  const orig = T.get(e.id)?.text ?? '';
  let label = null, body = e.text;
  const lm = body.match(LABEL);
  if (lm && !orig.startsWith(lm[0])) { label = lm[1]; body = body.slice(lm[0].length); }
  else if (body.startsWith('voice: ') && !orig.startsWith('voice:')) { label = 'voice'; body = body.slice(7); }
  if (orig.includes('\n') && body.includes('\\n')) body = body.replace(/\\n/g, '\n');   // the script shows newlines as \n
  const lead = orig.match(/^\s*/)[0], trail = orig.match(/\s*$/)[0];
  if (lead && !body.startsWith(lead)) body = lead + body.replace(/^\s+/, '');
  if (trail && !body.endsWith(trail)) body = body.replace(/\s+$/, '') + trail;
  return { label, body };
}
const labelOf = new Map();

// rewrites, keeps, cuts
for (const e of entries) {
  if (!['rw', 'keep', 'cut'].includes(e.kind)) continue;
  const L = loc.get(e.id), orig = T.get(e.id);
  if (!orig) { problems.push(`${e.f}:${e.n} unknown id ${e.id}`); continue; }
  let { label, body } = split(e);
  labelOf.set(e.id, label);
  if (e.kind === 'keep') {
    if (body !== orig.text && body.replace(/\s+/g, ' ') !== orig.text.replace(/\s+/g, ' ')) problems.push(`${e.f}:${e.n} kept line differs from source: ${e.id}\n    script: ${body.slice(0, 120)}\n    source: ${orig.text.slice(0, 120)}`);
    applied.keep++; continue;
  }
  if (!L.tok) {
    const done = (L.cands || []).find((x) => x.s === body);
    if (done && e.kind === 'rw') { applied.already++; continue; }
    problems.push(`${e.f}:${e.n} can't find ${e.id} in ${orig.file}:${orig.line}: ${orig.text.slice(0, 80)}`); continue;
  }
  const { F, tok } = L;
  if (e.kind === 'rw') {
    const rc = restoreCode(body, orig.text);
    if (rc.bad) { manual.push({ e, why: rc.bad }); continue; }
    if (rc.body === tok.s) { applied.already++; continue; }
    if (rc.body !== body) fixedCode.push(e.id);
    body = rc.body;
    F.ops.push({ s: tok.start, e: tok.end, ins: lit(body, tok.q), why: e.id, old: tok.s });
    applied.rw++;
  } else {
    const enc0 = enclosing(F, tok.start);
    if (!enc0 || enc0.ch !== '[') { manual.push({ e, why: `cut of a ${keyOf(F, tok) || 'non-array'} value: decide by hand` }); continue; }
    const after = sigAfter(F, tok.end);
    if (after.ch === ',') {
      const ind = lineIndent(F, tok.start);
      let e2 = after.pos + 1;
      const rest = F.src.slice(e2, F.src.indexOf('\n', e2) + 1);
      if (ind !== null && /^\s*$/.test(rest)) F.ops.push({ s: tok.start - ind.length, e: e2 + rest.length, ins: '', why: 'cut ' + e.id });
      else { while (F.src[e2] === ' ') e2++; F.ops.push({ s: tok.start, e: e2, ins: '', why: 'cut ' + e.id }); }
    } else if (after.ch === ']') {
      const before = sigBefore(F, tok.start);
      if (before.ch === ',') F.ops.push({ s: before.pos, e: tok.end, ins: '', why: 'cut ' + e.id });
      else F.ops.push({ s: tok.start, e: tok.end, ins: '', why: 'cut ' + e.id }); // the only element
    } else { manual.push({ e, why: 'cut: unexpected syntax after the string' }); continue; }
    applied.cut++;
  }
}

// new lines: runs of consecutive [NEW] lines, anchored to a neighbour in the same array
const runs = [];
for (let k = 0; k < entries.length; k++) {
  if (entries[k].kind !== 'new') continue;
  const run = [entries[k]];
  while (k + 1 < entries.length && entries[k + 1].kind === 'new' && entries[k + 1].indent === entries[k].indent) run.push(entries[++k]);
  runs.push({ run, at: k - run.length + 1 });
}
function neighbour(at, dir, indent) { // nearest ID'd line in this scene, and whether a boundary lies between
  let boundary = false;
  for (let k = at + dir; k >= 0 && k < entries.length; k += dir) {
    const x = entries[k];
    if (x.kind === 'head') return { boundary: true };
    if (x.kind === 'note') { if (x.indent < indent || BOUNDARY.test(x.text)) boundary = true; continue; }
    if (x.kind === 'new') continue;
    return { x, boundary };
  }
  return { boundary: true };
}
for (const { run, at } of runs) {
  const ind0 = run[0].indent;
  let gate = null;
  for (let k = at - 1; k >= 0 && entries[k].kind === 'note'; k--) if (/CHANGE|new gate/i.test(entries[k].text)) gate = entries[k].text;
  if (gate) { manual.push({ e: run[0], run, why: 'new condition: ' + gate.slice(0, 110) }); continue; }
  const prev = neighbour(at, -1, ind0), next = neighbour(at + run.length - 1, +1, ind0);
  const usable = (nb) => nb.x && !nb.boundary && nb.x.indent === ind0 && nb.x.kind !== 'cut' && loc.get(nb.x.id)?.tok && enclosing(loc.get(nb.x.id).F, loc.get(nb.x.id).tok.start)?.ch === '[';
  let anchor = null, side = null;
  if (usable(prev)) { anchor = prev.x; side = 'after'; } else if (usable(next)) { anchor = next.x; side = 'before'; }
  if (!anchor) { manual.push({ e: run[0], run, why: 'no neighbour in the same list (first line of a branch, or after a cut)' }); continue; }
  const { F, tok } = loc.get(anchor.id);
  const aLabel = labelOf.get(anchor.id);
  const bodies = [];
  let bad = null;
  for (const r of run) {
    const lm = r.text.match(LABEL) || (aLabel === 'voice' && r.text.startsWith('voice: ') ? ['voice: ', 'voice'] : null);
    if (lm && !/^(OK|TV|DJ)$/.test(lm[1])) {
      if (lm[1] === aLabel) bodies.push(r.text.slice(lm[0].length));
      else { bad = `label ${lm[1]}: differs from its neighbour's (${aLabel || 'none'})`; break; }
    } else if (aLabel && !['LINE', 'TEXT'].includes(aLabel)) { bad = `neighbour is a ${aLabel}: line but this one has no label`; break; }
    else bodies.push(r.text);
  }
  if (bad) { manual.push({ e: run[0], run, why: bad }); continue; }
  const ind = lineIndent(F, tok.start);
  const sep = ind !== null ? ',\n' + ind : ', ';
  const pieces = bodies.map((b) => lit(b, tok.q));
  if (side === 'after') F.ops.push({ s: tok.end, e: tok.end, ins: sep + pieces.join(sep), why: 'new after ' + anchor.id });
  else F.ops.push({ s: tok.start, e: tok.start, ins: pieces.join(sep) + sep, why: 'new before ' + anchor.id });
  applied.new += run.length;
}

// ---------- write
let changedFiles = 0;
for (const [file, F] of files) {
  if (!F.ops.length) continue;
  F.ops.sort((a, b) => b.s - a.s || (b.e - b.s) - (a.e - a.s));
  for (let k = F.ops.length - 1; k > 0; k--) { // two cuts in one list can share a comma: merge them
    const hi = F.ops[k - 1], lo = F.ops[k];
    if (lo.ins === '' && hi.ins === '' && lo.e > hi.s) { lo.e = Math.max(lo.e, hi.e); lo.why += ' + ' + hi.why; F.ops.splice(k - 1, 1); }
  }
  for (let k = 1; k < F.ops.length; k++) {
    const hi = F.ops[k - 1], lo = F.ops[k];
    if (lo.e > hi.s && !(lo.s === lo.e && lo.s === hi.s)) problems.push(`${file}: overlapping edits ${lo.why} / ${hi.why}`);
  }
  let src = F.src;
  for (const op of F.ops) src = src.slice(0, op.s) + op.ins + src.slice(op.e);
  changedFiles++;
  if (!DRY) fs.writeFileSync(path.join(ROOT, file), src);
}

const rep = [];
rep.push(`apply_script ${DRY ? '(dry run)' : ''}: ${changedFiles} files`);
rep.push(`rewritten ${applied.rw} · kept ${applied.keep} · cut ${applied.cut} · new lines ${applied.new} · already in the code ${applied.already}`);
rep.push(`code inside \${…} restored from the original in ${fixedCode.length} lines: ${fixedCode.join(' ')}`);
rep.push(`problems ${problems.length} · manual ${manual.length} (${manual.reduce((a, m) => a + (m.run ? m.run.length : 1), 0)} lines)`);
rep.push('', '== REWRITES', ...[...files.values()].flatMap((F) => F.ops.filter((o) => o.old !== undefined).map((o) => o.why + ' :: ' + o.old.slice(0, 90))));
rep.push('', '== PROBLEMS', ...problems, '', '== MANUAL');
for (const m of manual) {
  rep.push(`${m.e.f}:${m.e.n} [${m.e.scene}] ${m.why}`);
  for (const r of (m.run || [m.e])) rep.push(`    ${r.kind === 'new' ? '[NEW]' : '[' + r.kind + ' ' + r.id + ']'} ${r.text.slice(0, 150)}`);
}
fs.writeFileSync(REPORT, rep.join('\n') + '\n');
console.log(rep.slice(0, 3).join('\n'));
console.log('report:', path.relative(process.cwd(), REPORT));
