// The Script tab: a scene's beats as text, and back (docs/editor/SCRIPT.md).
//
//   beatsToScript(beats) → text
//   scriptToBeats(text)  → { beats, errors: [{ line, msg }] }
//   normalizeBeats(beats) → the same beats in the shape the parser gives back (branches as lists)
//
// Round trip: scriptToBeats(beatsToScript(b)).beats deep-equals normalizeBeats(b), and
// beatsToScript(scriptToBeats(t).beats) === t for any text the serializer wrote.

// ───────────────────────── literals (JS-style objects: { bond: 'khan', gte: 20 }) ─────────────────────────
const IDENT = /^[A-Za-z_$][\w$]*$/;

export function lit(v) {
  if (v === null) return 'null';
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return `[${v.map(lit).join(', ')}]`;
  if (typeof v === 'object') {
    const parts = Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${IDENT.test(k) ? k : lit(k)}: ${lit(x)}`);
    return parts.length ? `{ ${parts.join(', ')} }` : '{}';
  }
  if (typeof v === 'function') throw new Error('code can’t be written as script');
  throw new Error(`can’t write ${typeof v}`);
}

// Parses one literal starting at s[i]; returns [value, nextIndex]. Throws with a position.
export function parseLit(s, i = 0) {
  const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
  const fail = (msg) => { const e = new Error(`${msg} (at column ${i + 1})`); e.col = i; throw e; };
  function value() {
    ws();
    const c = s[i];
    if (c === '{') {
      i++;
      const o = {};
      ws();
      if (s[i] === '}') { i++; return o; }
      for (;;) {
        ws();
        let key;
        if (s[i] === "'" || s[i] === '"') key = str();
        else {
          const m = /^[A-Za-z_$][\w$]*/.exec(s.slice(i));
          if (!m) fail('expected a key');
          key = m[0];
          i += key.length;
        }
        ws();
        if (s[i] !== ':') fail(`expected ":" after ${key}`);
        i++;
        o[key] = value();
        ws();
        if (s[i] === ',') { i++; ws(); if (s[i] === '}') { i++; return o; } continue; }
        if (s[i] === '}') { i++; return o; }
        fail('expected "," or "}"');
      }
    }
    if (c === '[') {
      i++;
      const a = [];
      ws();
      if (s[i] === ']') { i++; return a; }
      for (;;) {
        a.push(value());
        ws();
        if (s[i] === ',') { i++; ws(); if (s[i] === ']') { i++; return a; } continue; }
        if (s[i] === ']') { i++; return a; }
        fail('expected "," or "]"');
      }
    }
    if (c === "'" || c === '"') return str();
    const m = /^(-?\d+(\.\d+)?([eE][+-]?\d+)?|true|false|null)/.exec(s.slice(i));
    if (m) { i += m[0].length; return JSON.parse(m[0]); }
    fail('expected a value');
  }
  function str() {
    const q = s[i++];
    let out = '';
    while (i < s.length && s[i] !== q) {
      if (s[i] === '\\') {
        const n = s[i + 1];
        out += n === 'n' ? '\n' : n === 't' ? '\t' : n;
        i += 2;
      } else out += s[i++];
    }
    if (s[i] !== q) fail('unclosed string');
    i++;
    return out;
  }
  const v = value();
  return [v, i];
}

function litWhole(s) {
  const [v, end] = parseLit(s, 0);
  if (s.slice(end).trim()) throw new Error(`unexpected "${s.slice(end).trim().slice(0, 20)}" after the value`);
  return v;
}

// ───────────────────────── shapes ─────────────────────────
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const only = (o, keys) => Object.keys(o).every((k) => keys.includes(k));
const OPT_KEYS = ['text', 'hint', 'req', 'if', 'do', 'then', 'check', 'pass', 'fail', 'lockText', 'kind', 'goto', 'end', 'hide', 'echo', 'say'];

// Which form a beat object is written in (null: the @ literal escape).
function form(b) {
  if (only(b, ['label']) && typeof b.label === 'string' && /^[\w.-]+$/.test(b.label)) return 'label';
  if (only(b, ['goto']) && typeof b.goto === 'string' && /^[\w.-]+$/.test(b.goto)) return 'goto';
  if (only(b, ['end']) && b.end === true) return 'end';
  if (only(b, ['art', 'caption']) && typeof b.art === 'string' && /^\S+$/.test(b.art) && !b.art.includes(']') && (b.caption == null || (typeof b.caption === 'string' && !b.caption.includes(']') && !b.caption.includes('\n')))) return 'art';
  if (only(b, ['card', 'sub']) && typeof b.card === 'string' && !/[|\]\n]/.test(b.card) && b.card.trim() === b.card && b.card && (b.sub == null || (typeof b.sub === 'string' && !/[\]\n]/.test(b.sub)))) return 'card';
  if (only(b, ['do', 'silent']) && b.do && typeof b.do === 'object' && (b.silent === undefined || b.silent === true)) return 'do';
  if (only(b, ['if', 'then', 'else']) && b.if != null && typeof b.if === 'object') return 'if';
  if (only(b, ['random']) && Array.isArray(b.random) && b.random.length) return 'random';
  if (only(b, ['check', 'pass', 'fail']) && b.check && typeof b.check === 'object') return 'check';
  if (only(b, ['choice', 'prompt']) && Array.isArray(b.choice) && b.choice.length && b.choice.every((o) => o && typeof o === 'object' && typeof o.text === 'string' && only(o, OPT_KEYS)) && (b.prompt == null || (typeof b.prompt === 'string' && !b.prompt.includes('\n')))) return 'choice';
  return null;
}

export function normalizeBeats(beats) {
  return list(beats).map(normBeat);
}
function normBeat(b) {
  if (typeof b === 'string' || b == null || typeof b !== 'object' || Array.isArray(b)) return b;
  const f = form(b);
  if (f === 'if') { const o = { if: b.if, then: normalizeBeats(b.then) }; if (list(b.else).length) o.else = normalizeBeats(b.else); return o; }
  if (f === 'random') return { random: b.random.map((x) => normalizeBeats(x)) };
  if (f === 'check') return { check: b.check, pass: normalizeBeats(b.pass), fail: normalizeBeats(b.fail) };
  if (f === 'choice') {
    const o = {};
    if (b.prompt != null) o.prompt = b.prompt;
    o.choice = b.choice.map((opt) => {
      const x = {};
      for (const k of OPT_KEYS) if (opt[k] !== undefined && !['then', 'pass', 'fail'].includes(k)) x[k] = opt[k];
      if (list(opt.then).length) x.then = normalizeBeats(opt.then);
      if (opt.check) { x.pass = normalizeBeats(opt.pass); x.fail = normalizeBeats(opt.fail); }
      return x;
    });
    return o;
  }
  return b;
}

// ───────────────────────── beats → text ─────────────────────────
// A string beat that would read as something else gets a leading backslash.
const COMMANDISH = /^(\\|@|\* |\[|if .*:$|else:$|random:$|option:$|check .*:$|pass:$|fail:$|choice:|\s)/;

function condText(c) {
  if (c && typeof c === 'object' && !Array.isArray(c) && only(c, ['expr']) && typeof c.expr === 'string' && !/^[{[]/.test(c.expr.trim()) && !c.expr.includes('\n') && !c.expr.endsWith(':')) return c.expr;
  return lit(c);
}

function attrValue(v) {
  if (v === true) return '';
  if (typeof v === 'string' && v !== '' && !/^[{['"\-\d]/.test(v) && !/^(true|false|null)$/.test(v) && !v.includes('\n') && v.trim() === v) return ` ${v}`;
  return ` ${lit(v)}`;
}

export function beatsToScript(beats) {
  const out = [];
  write(normalizeBeats(beats), 0, out);
  return out.join('\n');
}

function write(beats, depth, out) {
  const pad = '  '.repeat(depth);
  for (const b of beats) {
    if (typeof b === 'string') {
      if (b.includes('\n') || /\s$/.test(b)) out.push(`${pad}@${lit(b)}`);
      else out.push(pad + (COMMANDISH.test(b) || b === '' ? `\\${b}` : b));
      continue;
    }
    const f = b && typeof b === 'object' && !Array.isArray(b) ? form(b) : null;
    if (!f) { out.push(`${pad}@${lit(b)}`); continue; }
    if (f === 'label') out.push(`${pad}[label ${b.label}]`);
    else if (f === 'goto') out.push(`${pad}[goto ${b.goto}]`);
    else if (f === 'end') out.push(`${pad}[end]`);
    else if (f === 'art') out.push(`${pad}[art ${b.art}${b.caption != null ? ` | ${b.caption}` : ''}]`);
    else if (f === 'card') out.push(`${pad}[card ${b.card}${b.sub != null ? ` | ${b.sub}` : ''}]`);
    else if (f === 'do') out.push(`${pad}[do${b.silent ? '!' : ''} ${lit(b.do)}]`);
    else if (f === 'if') {
      out.push(`${pad}if ${condText(b.if)}:`);
      write(b.then, depth + 1, out);
      if (b.else) { out.push(`${pad}else:`); write(b.else, depth + 1, out); }
    } else if (f === 'random') {
      out.push(`${pad}random:`);
      for (const opt of b.random) { out.push(`${pad}  option:`); write(opt, depth + 2, out); }
    } else if (f === 'check') {
      out.push(`${pad}check ${lit(b.check)}:`);
      out.push(`${pad}  pass:`); write(b.pass, depth + 2, out);
      out.push(`${pad}  fail:`); write(b.fail, depth + 2, out);
    } else if (f === 'choice') {
      out.push(`${pad}choice:${b.prompt != null ? ` ${b.prompt}` : ''}`);
      for (const o of b.choice) {
        out.push(`${pad}  * ${o.text}`);
        for (const k of OPT_KEYS) if (!['text', 'then', 'pass', 'fail'].includes(k) && o[k] !== undefined) out.push(`${pad}    @${k}${attrValue(o[k])}`);
        if (o.then) write(o.then, depth + 2, out);
        if (o.check) {
          out.push(`${pad}    pass:`); write(o.pass, depth + 3, out);
          out.push(`${pad}    fail:`); write(o.fail, depth + 3, out);
        }
      }
    }
  }
}

// ───────────────────────── text → beats ─────────────────────────
export function scriptToBeats(text) {
  const errors = [];
  const rows = [];
  String(text).split('\n').forEach((raw, n) => {
    if (/^\s*$/.test(raw)) return;
    if (/^ *\t/.test(raw)) { errors.push({ line: n + 1, msg: 'Use spaces to indent, not tabs.' }); return; }
    const ind = raw.match(/^ */)[0].length;
    if (ind % 2) errors.push({ line: n + 1, msg: 'Indent by two spaces.' });
    rows.push({ n: n + 1, d: Math.floor(ind / 2), s: raw.slice(ind).replace(/\s+$/, '') });
  });
  let i = 0;
  const err = (r, msg) => errors.push({ line: r.n, msg });

  function block(d) {
    const out = [];
    while (i < rows.length) {
      const r = rows[i];
      if (r.d < d) break;
      if (r.d > d) { err(r, 'Unexpected indent.'); i++; continue; }
      const b = beat(r, d);
      if (b !== undefined) out.push(b);
    }
    return out;
  }

  // Lines indented under the current one (depth d + 1), as a block.
  const sub = (d) => block(d + 1);
  // A "head:" line at depth d (pass:, fail:, option:, else:) if it's next.
  const next = (d, s) => i < rows.length && rows[i].d === d && rows[i].s === s;

  function cond(r, s) {
    s = s.trim();
    if (!s) { err(r, 'Missing the condition.'); return {}; }
    if (s[0] === '{' || s[0] === '[') { try { return litWhole(s); } catch (e) { err(r, `Condition: ${e.message}`); return {}; } }
    return { expr: s };
  }

  function beat(r, d) {
    const s = r.s;
    i++;
    if (s.startsWith('\\')) return s.slice(1);
    if (s.startsWith('@')) { try { return litWhole(s.slice(1)); } catch (e) { err(r, e.message); return undefined; } }
    let m;
    if ((m = /^\[(label|goto) ([\w.-]+)\]$/.exec(s))) return { [m[1]]: m[2] };
    if (s === '[end]') return { end: true };
    if ((m = /^\[art (\S+?)(?: \| ([^\]]*))?\]$/.exec(s))) return m[2] != null ? { art: m[1], caption: m[2] } : { art: m[1] };
    if ((m = /^\[card ([^|\]]+?)(?: \| ([^\]]*))?\]$/.exec(s))) return m[2] != null ? { card: m[1], sub: m[2] } : { card: m[1] };
    if ((m = /^\[do(!?) (.*)\]$/.exec(s))) {
      try { const o = { do: litWhole(m[2]) }; if (m[1]) o.silent = true; return o; } catch (e) { err(r, `Effects: ${e.message}`); return undefined; }
    }
    if (s.startsWith('[')) { err(r, 'Unknown [command]. Use [art], [card], [do], [label], [goto] or [end]; start the line with \\ for text in brackets.'); return undefined; }
    if ((m = /^if (.+):$/.exec(s))) {
      const o = { if: cond(r, m[1]), then: sub(d) };
      if (next(d, 'else:')) { i++; o.else = sub(d); }
      return o;
    }
    if (s === 'else:') { err(r, '"else:" without an "if" above it.'); sub(d); return undefined; }
    if (s === 'random:') {
      const opts = [];
      while (next(d + 1, 'option:')) { i++; opts.push(sub(d + 1)); }
      if (!opts.length) err(r, '"random:" needs "option:" blocks under it.');
      if (i < rows.length && rows[i].d > d) { err(rows[i], 'Under "random:", only "option:" blocks.'); sub(d); }
      return { random: opts };
    }
    if ((m = /^check (.+):$/.exec(s))) {
      let spec = {};
      try { spec = litWhole(m[1]); } catch (e) { err(r, `Check: ${e.message}`); }
      const o = { check: spec, pass: [], fail: [] };
      if (next(d + 1, 'pass:')) { i++; o.pass = sub(d + 1); } else err(r, '"check" needs a "pass:" block.');
      if (next(d + 1, 'fail:')) { i++; o.fail = sub(d + 1); } else err(r, '"check" needs a "fail:" block.');
      if (i < rows.length && rows[i].d > d) { err(rows[i], 'Under "check", only "pass:" and "fail:".'); sub(d); }
      return o;
    }
    if ((m = /^choice:(?: (.*))?$/.exec(s))) {
      const o = {};
      if (m[1] != null) o.prompt = m[1];
      o.choice = [];
      while (i < rows.length && rows[i].d === d + 1 && rows[i].s.startsWith('* ')) o.choice.push(option(rows[i++], d + 1));
      if (!o.choice.length) err(r, '"choice:" needs options ("* text") under it.');
      if (i < rows.length && rows[i].d > d) { err(rows[i], 'Under "choice:", only options ("* text").'); sub(d); }
      return o;
    }
    if (/^(pass|fail|option):$/.test(s)) { err(r, `"${s}" is out of place.`); sub(d); return undefined; }
    if (s.startsWith('* ')) { err(r, 'An option ("* text") outside a "choice:".'); sub(d); return undefined; }
    return s;
  }

  function option(r, d) {
    const o = { text: r.s.slice(2) };
    while (i < rows.length && rows[i].d === d + 1 && rows[i].s.startsWith('@') && !rows[i].s.startsWith('@{') && !rows[i].s.startsWith("@'") && !rows[i].s.startsWith('@[') && !rows[i].s.startsWith('@"')) {
      const a = rows[i++];
      const m = /^@(\w+)(?: (.*))?$/.exec(a.s);
      if (!m || !OPT_KEYS.includes(m[1]) || ['text', 'then', 'pass', 'fail'].includes(m[1])) { err(a, `Unknown option setting "${a.s.split(' ')[0]}".`); continue; }
      const v = m[2];
      if (v == null) o[m[1]] = true;
      else if (/^[{['"\-\d]/.test(v) || /^(true|false|null)$/.test(v)) { try { o[m[1]] = litWhole(v); } catch (e) { err(a, e.message); } }
      else o[m[1]] = v;
    }
    const then = [];
    while (i < rows.length && rows[i].d >= d + 1) {
      if (rows[i].d === d + 1 && (rows[i].s === 'pass:' || rows[i].s === 'fail:')) break;
      if (rows[i].d > d + 1) { err(rows[i], 'Unexpected indent.'); i++; continue; }
      const b = beat(rows[i], d + 1);
      if (b !== undefined) then.push(b);
    }
    if (then.length) o.then = then;
    if (o.check) {
      if (next(d + 1, 'pass:')) { i++; o.pass = sub(d + 1); } else { err(r, 'An option with @check needs "pass:".'); o.pass = []; }
      if (next(d + 1, 'fail:')) { i++; o.fail = sub(d + 1); } else { err(r, 'An option with @check needs "fail:".'); o.fail = []; }
    } else if (next(d + 1, 'pass:') || next(d + 1, 'fail:')) { err(rows[i], '"pass:"/"fail:" need @check on the option.'); i++; sub(d + 1); }
    return o;
  }

  const beats = block(0);
  if (i < rows.length) err(rows[i], 'Couldn’t read the rest.');
  return { beats, errors };
}
