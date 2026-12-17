// Expressions: a small, safe arithmetic language for computed numbers in data ("6 + willpower / 120",
// "min(1.25, honor / 100 * 0.75 + 0.25)"). No general JS: numbers, strings, the operators below,
// a fixed set of functions, and names that read the game state. Discs use it wherever a number can
// be `{ expr: '…' }` (effect values, inheritance strengths) and in the `expr` condition.
//
// Operators, loosest first:  a ? b : c   ||   &&   == != < <= > >=   + -   * / %   unary - !
// Literals:  12  0.5  'text'  "text"  true  false
// Functions: min max round floor ceil abs clamp(x, lo, hi) sqrt pow
//            seen('event.id') → 1/0   wins('G1' | 'graded' | 'any', 'year'?) → count
//            random() → 0..1 from the game's RNG (moves it: use sparingly)
// Names:
//   speed, stamina, …            a stat (the world's six ids)
//   stress, honor, money, …      a meter (core or the career's own)
//   stat.X  roof.X  m.X  meter.X  flag.X (0 if unset)  bond.X  rivalry.X  rstage.X  apt.X
//   castMood.X  castStress.X  rank.X  peak.X (tier ids: region, nation, continent, world)
//   year  turn  month  careerYear  programYear  age  absTurn  phase  status  hail  house  style
//   anything the moment passes in (a rule's trigger: place, grade, injured, …) by its own name
// Errors: compileExpr throws on bad syntax or an unknown function; an unknown name reads as 0
// (the checker warns about those via exprNames()).

const FUNCS = {
  min: Math.min, max: Math.max, round: Math.round, floor: Math.floor, ceil: Math.ceil, abs: Math.abs,
  sqrt: Math.sqrt, pow: Math.pow,
  clamp: (x, lo, hi) => Math.max(lo, Math.min(hi, x)),
};
const CTX_FUNCS = {
  seen: (ctx, id) => (ctx.game.state.seen[id] ? 1 : 0),
  wins: (ctx, kind = 'any', scope) => ctx.game.countWins(kind, scope),
  random: (ctx) => ctx.game.rng.next(),
};
const TIME = {
  year: (s) => s.time.year + (s.yearOffset || 0), turn: (s) => s.time.turn, month: (s) => Math.floor(s.time.turn / 2) + 1,
  careerYear: (s) => s.time.careerYear, programYear: (s) => s.time.programYear, age: (s) => s.age,
  absTurn: (s) => s.absTurn, phase: (s) => s.time.phase, status: (s) => s.career.status,
  hail: (s) => s.career.hail, house: (s) => s.house, style: (s) => s.style,
};
const SCOPED = {
  stat: (g, s, k) => s.stats[k] ?? 0,
  roof: (g, s, k) => s.roofs[k] ?? 0,
  m: (g, s, k) => s.m[k] ?? 0,
  meter: (g, s, k) => s.m[k] ?? 0,
  flag: (g, s, k) => s.flags[k] ?? 0,
  flags: (g, s, k) => s.flags[k] ?? 0,
  bond: (g, s, k) => s.bonds[k]?.bond ?? 0,
  rivalry: (g, s, k) => s.bonds[k]?.rivalry ?? 0,
  rstage: (g, s, k) => s.bonds[k]?.rstage ?? 0,
  apt: (g, s, k) => s.apt[k] ?? null,
  castMood: (g, s, k) => s.cast?.[k]?.mood ?? 0,
  castStress: (g, s, k) => s.cast?.[k]?.stress ?? 0,
  rank: (g, s, k) => s.career.rank?.[k] ?? 9999,
  peak: (g, s, k) => s.career.peak?.[k] ?? 9999,
};

function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || '') && out.at(-1)?.t !== 'id')) {
      const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
      if (!m) throw new Error(`Bad number at ${i}`);
      out.push({ t: 'num', v: Number(m[0]) }); i += m[0].length; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      out.push({ t: 'id', v: m[0] }); i += m[0].length; continue;
    }
    if (c === '"' || c === "'") {
      const j = src.indexOf(c, i + 1);
      if (j < 0) throw new Error('Unclosed string');
      out.push({ t: 'str', v: src.slice(i + 1, j) }); i = j + 1; continue;
    }
    const two = src.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||'].includes(two)) { out.push({ t: 'op', v: two }); i += 2; continue; }
    if ('+-*/%<>!?:(),.'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    throw new Error(`Unexpected "${c}" at ${i}`);
  }
  return out;
}

// Pratt-style parser producing closures (ctx) => value, and the names it reads.
function parse(src) {
  const toks = tokenize(src);
  let p = 0;
  const names = new Set();
  const peek = () => toks[p];
  const isOp = (v) => toks[p]?.t === 'op' && toks[p].v === v;
  const eat = (v) => { if (!isOp(v)) throw new Error(`Expected "${v}"${toks[p] ? ` near "${toks[p].v}"` : ' at the end'}`); p++; };

  function ternary() {
    const c = or();
    if (!isOp('?')) return c;
    p++;
    const a = ternary();
    eat(':');
    const b = ternary();
    return (x) => (c(x) ? a(x) : b(x));
  }
  function or() { let l = and(); while (isOp('||')) { p++; const a = l, b = and(); l = (x) => a(x) || b(x); } return l; }
  function and() { let l = cmp(); while (isOp('&&')) { p++; const a = l, b = cmp(); l = (x) => a(x) && b(x); } return l; }
  function cmp() {
    const l = add();
    const t = peek();
    if (t?.t === 'op' && ['==', '!=', '<', '<=', '>', '>='].includes(t.v)) {
      p++;
      const r = add();
      switch (t.v) {
        case '==': return (x) => l(x) === r(x);
        case '!=': return (x) => l(x) !== r(x);
        case '<': return (x) => l(x) < r(x);
        case '<=': return (x) => l(x) <= r(x);
        case '>': return (x) => l(x) > r(x);
        default: return (x) => l(x) >= r(x);
      }
    }
    return l;
  }
  function add() {
    let l = mul();
    while (isOp('+') || isOp('-')) {
      const o = toks[p++].v; const a = l, b = mul();
      l = o === '+' ? (x) => a(x) + b(x) : (x) => a(x) - b(x);
    }
    return l;
  }
  function mul() {
    let l = unary();
    while (isOp('*') || isOp('/') || isOp('%')) {
      const o = toks[p++].v; const a = l, b = unary();
      l = o === '*' ? (x) => a(x) * b(x) : o === '/' ? (x) => a(x) / b(x) : (x) => a(x) % b(x);
    }
    return l;
  }
  function unary() {
    if (isOp('-')) { p++; const a = unary(); return (x) => -a(x); }
    if (isOp('!')) { p++; const a = unary(); return (x) => !a(x); }
    return primary();
  }
  function primary() {
    const t = toks[p++];
    if (!t) throw new Error('Unexpected end');
    if (t.t === 'num') return () => t.v;
    if (t.t === 'str') return () => t.v;
    if (t.t === 'op' && t.v === '(') { const e = ternary(); eat(')'); return e; }
    if (t.t !== 'id') throw new Error(`Unexpected "${t.v}"`);
    if (t.v === 'true') return () => true;
    if (t.v === 'false') return () => false;
    if (isOp('(')) {
      p++;
      const args = [];
      if (!isOp(')')) { args.push(ternary()); while (isOp(',')) { p++; args.push(ternary()); } }
      eat(')');
      if (FUNCS[t.v]) { const f = FUNCS[t.v]; return (x) => f(...args.map((a) => a(x))); }
      if (CTX_FUNCS[t.v]) { const f = CTX_FUNCS[t.v]; return (x) => f(x, ...args.map((a) => a(x))); }
      throw new Error(`Unknown function "${t.v}"`);
    }
    if (isOp('.')) {
      p++;
      const k = toks[p++];
      if (k?.t !== 'id') throw new Error(`Expected a name after "${t.v}."`);
      const f = SCOPED[t.v];
      if (!f) throw new Error(`Unknown scope "${t.v}"`);
      names.add(`${t.v}.${k.v}`);
      return (x) => f(x.game, x.game.state, k.v);
    }
    names.add(t.v);
    return (x) => readName(x, t.v);
  }
  const fn = ternary();
  if (p < toks.length) throw new Error(`Unexpected "${toks[p].v}"`);
  return { fn, names };
}

function readName(ctx, name) {
  if (ctx.vars && name in ctx.vars) return ctx.vars[name];
  if (name in ctx && name !== 'game') { const v = ctx[name]; if (typeof v !== 'object' || v === null) return v; }
  const g = ctx.game;
  const s = g.state;
  if (name in s.stats) return s.stats[name];
  if (name in s.m) return s.m[name];
  if (TIME[name]) return TIME[name](s);
  return 0;
}

const cache = new Map();

// Compile once, run many times. Returns (ctx) => value.
export function compileExpr(src) {
  let c = cache.get(src);
  if (!c) { c = parse(String(src)); cache.set(src, c); }
  return c.fn;
}

// The names an expression reads (for the checker).
export function exprNames(src) {
  compileExpr(src);
  return [...cache.get(String(src)).names];
}

export function evalExpr(src, ctx) {
  return compileExpr(src)(ctx);
}

// A value that may be `{ expr }`: resolved against ctx, anything else returned as is.
export function num(v, ctx) {
  return v !== null && typeof v === 'object' && typeof v.expr === 'string' ? evalExpr(v.expr, ctx) : v;
}

export function isExpr(v) {
  return v !== null && typeof v === 'object' && typeof v.expr === 'string';
}
