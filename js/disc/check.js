// The content checker, for any world: canon (tools/check-content.mjs) or a compiled disc (the
// editor's Check panel, tools/disc.mjs). Errors break a game or mean a typo; warnings are likely
// mistakes. Each is { where, msg }.
//
// `source` is the text the flag heuristic searches for writes (canon: the content and engine
// source; a disc: its JSON). Flags read somewhere but never visibly set are warned about.
import { MOD_WHAT } from '../engine/traitparts.js';
import { Game } from '../engine/game.js';
import { evalCond } from '../engine/conditions.js';
import { EFFECTS } from '../engine/effects.js';
import { compileExpr, exprNames, isExpr } from '../engine/expr.js';
import { TRIGGERS, WATCHES } from '../engine/rules.js';

// Flags the engine sets itself (flow.js, progression.js…): readable by any scene.
const ENGINE_FLAGS = new Set(['summitEnd', 'worldNo1', 'worldNo1At', 'expelled', 'qteSeen', 'campYear', 'relapses', 'relapsePending', 'sentHomeTotal', 'otherSide', 'otherSideNew', 'stretchStart', 'retiredEarly']);

export function checkWorld(content, { source = '' } = {}) {
  const errors = [];
  const warnings = [];
  const err = (where, msg) => errors.push({ where, msg });
  const warn = (where, msg) => warnings.push({ where, msg });

  const cast = content.cast;
  const allEvents = [...content.events, ...Object.values(content.paths).flatMap((p) => p.endings || [])];
  const eventIds = new Set(allEvents.map((e) => e.id));
  const raceIds = new Set(Object.keys(content.calendar.byId));
  const traitIds = new Set(Object.keys(content.traits));
  const flagsRead = new Map();

  // A real game per path gives evalCond a realistic ctx.
  const games = Object.fromEntries(Object.keys(content.paths).map((id) => [id, Game.create(content, id, 1)]));
  const anyGame = Object.values(games)[0];

  function checkCond(cond, where, game = anyGame) {
    if (cond == null || typeof cond === 'function') return;
    if (Array.isArray(cond)) { cond.forEach((c) => checkCond(c, where, game)); return; }
    if (typeof cond !== 'object') { err(where, `condition is a ${typeof cond}`); return; }
    try { evalCond(cond, game.ctx()); } catch (e) { err(where, `condition throws: ${e.message}`); }
    for (const [k, v] of Object.entries(cond)) {
      if (k === 'all' || k === 'any') checkCond(v, where, game);
      if (k === 'not') checkCond(v, where, game);
      if (k === 'flag' || k === 'notFlag') { const name = typeof v === 'string' ? v : v?.name ?? v; if (typeof name === 'string') flagsRead.set(name, where); }
      if (['bond', 'rivalry', 'met', 'romance', 'rstage', 'suspicion', 'lied', 'castStress', 'castMood', 'target', 'castRace', 'here'].includes(k)) { const id = typeof v === 'string' ? v : v?.id; if (id && !cast[id]) err(where, `${k}: unknown cast "${id}"`); }
      if (k === 'rel') { const ids = String(typeof v === 'string' ? v : v?.pair ?? v?.id ?? '').split(':'); if (ids.length !== 2 || !ids.every((x) => cast[x])) err(where, `rel: bad pair "${JSON.stringify(v)}" (want 'a:b')`); }
      if ((k === 'owned' || k === 'has') && !content.items[typeof v === 'string' ? v : v?.id]) err(where, `${k}: unknown item "${JSON.stringify(v)}"`);
      if ((k === 'trait' || k === 'notTrait') && !traitIds.has(v)) err(where, `${k}: unknown trait "${v}"`);
      if ((k === 'seen' || k === 'notSeen') && !eventIds.has(v)) warn(where, `${k}: unknown event "${v}"`);
      if (k === 'raceId' && ![].concat(v).every((r) => raceIds.has(r))) err(where, `raceId: unknown race ${v}`);
      if (k === 'raceResult' && !raceIds.has(v)) err(where, `raceResult: unknown race ${v}`);
      if (k === 'expr') checkExpr(v, where);
    }
  }

  const EFFECT_KEYS = new Set(EFFECTS.map((e) => e.key));
  // Meters each path has (its own plus the core ones). An event that belongs to no path plays in
  // every career, so it may only touch the meters they all share.
  const metersOf = new Map(Object.values(games).map((g) => [g, new Set(Object.keys(g.state.m))]));
  const shared = new Set([...metersOf.get(anyGame)].filter((k) => [...metersOf.values()].every((set) => set.has(k))));
  // Expressions may name any meter some career has.
  const meterIds = new Set([...metersOf.values()].flatMap((set) => [...set]));
  // Other names an expression may read (defined before the event loop: conditions use them too).
  const KNOWN_NAMES = new Set(['year', 'turn', 'month', 'careerYear', 'programYear', 'age', 'absTurn', 'phase', 'status', 'hail', 'house', 'style', 'value', ...Object.values(TRIGGERS).flatMap((t) => t.vars)]);

  function checkEffects(eff, where, game = null) {
    if (!eff || typeof eff === 'function') return;
    if (Array.isArray(eff)) { eff.forEach((e) => checkEffects(e, where, game)); return; }
    const okMeters = game ? metersOf.get(game) : (sharedFor || shared);
    for (const k of Object.keys(eff)) if (!EFFECT_KEYS.has(k)) err(where, `unknown effect key "${k}"`);
    for (const k of Object.keys(eff.m || {})) if (!okMeters.has(k)) err(where, `m: unknown meter "${k}"${game ? '' : ' (an event shared by every career can only use the meters they all have)'}`);
    for (const key of ['stats', 'roofs', 'm', 'bond', 'rivalry', 'add']) for (const v of Object.values(eff[key] || {})) if (isExpr(v)) checkExpr(v.expr, where);
    for (const key of ['rstage', 'suspicion', 'castMood', 'castStress']) if (eff[key] && typeof eff[key] === 'object') for (const id of Object.keys(eff[key])) if (!cast[id]) err(where, `${key}: unknown cast "${id}"`);
    for (const id of [].concat(eff.lied || [])) if (!cast[id]) err(where, `lied: unknown cast "${id}"`);
    for (const pair of Object.keys(eff.rel || {})) if (!pair.split(':').every((x) => cast[x]) || pair.split(':').length !== 2) err(where, `rel: bad pair "${pair}"`);
    for (const id of [...Object.keys(eff.inv || {}), ...[].concat(eff.own || [])]) if (!content.items[id] && !String(id).startsWith('newest:')) err(where, `item: unknown item "${id}"`);
    for (const m of [].concat(eff.mail || [])) if (!cast[m.from]) err(where, `mail: unknown sender "${m.from}"`);
    for (const iv of [].concat(eff.invite || [])) if (!cast[iv.from]) err(where, `invite: unknown sender "${iv.from}"`);
    for (const id of [].concat(eff.meet || [])) if (!cast[id]) err(where, `meet: unknown cast "${id}"`);
    for (const key of ['bond', 'rivalry', 'romance']) if (eff[key] && typeof eff[key] === 'object') for (const id of Object.keys(eff[key])) if (!cast[id]) err(where, `${key}: unknown cast "${id}"`);
    if (eff.traits) for (const t of [...[].concat(eff.traits.add || []), ...[].concat(eff.traits.remove || [])]) if (!traitIds.has(t)) err(where, `traits: unknown trait "${t}"`);
    for (const q of [].concat(eff.queue || [])) { const id = typeof q === 'string' ? q : q.id; if (!eventIds.has(id)) err(where, `queue: unknown event "${id}"`); }
    if (eff.ending && !eventIds.has(eff.ending)) err(where, `ending: unknown ending "${eff.ending}"`);
  }

  const BEAT_KEYS = new Set(['label', 'goto', 'end', 'when', 'say', 'text', 'style', 'card', 'sub', 'do', 'silent', 'if', 'then', 'else', 'random', 'check', 'pass', 'fail', 'choice', 'prompt', 'cue', 'tint', 'lines', 'fx', 'widget', 'spec', 'done', 'on', 'bed', 'secs', 'v', 'side', 'color', 'name', 'ms', 'wait']);
  const CHOICE_KEYS = new Set(['tag', 'tagTone', 'text', 'hint', 'req', 'if', 'do', 'then', 'check', 'pass', 'fail', 'lockText', 'kind', 'goto', 'end', 'hide', 'echo', 'say', 'eejee', 'words', 'light']);

  function checkBeats(beats, where, labels, game) {
    if (beats == null || typeof beats === 'function') return;
    if (Array.isArray(beats)) { beats.forEach((b) => checkBeats(b, where, labels, game)); return; }
    if (typeof beats === 'string') {
      // `!! caption` is a noise quicktime event: a short calm caption over the wave, not a shout.
      if (beats.startsWith('!! ')) {
        const cap = beats.slice(3);
        const letters = cap.replace(/[^A-Za-z]/g, '');
        if (letters && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.5) warn(where, `noise caption is shouting (quicktime captions are calm narration): "${cap}"`);
        if (cap.length > 110) warn(where, `noise caption over 110 characters: "${cap}"`);
      }
      // `<3 caption` is the heartbeat quicktime: the same rules.
      if (beats.startsWith('<3 ')) {
        const cap = beats.slice(3);
        const letters = cap.replace(/[^A-Za-z]/g, '');
        if (!cap.trim()) warn(where, 'heartbeat line with no caption');
        if (letters && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.5) warn(where, `heartbeat caption is shouting (quicktime captions are calm narration): "${cap}"`);
        if (cap.length > 110) warn(where, `heartbeat caption over 110 characters: "${cap}"`);
      }
      const m = /^([a-z_0-9]+): /.exec(beats);
      if (m && m[1] !== 'player' && m[1] !== 'me' && !cast[m[1]]) warn(where, `"${m[1]}:" looks like a speaker but isn't in the cast (shown as narration)`);
      return;
    }
    if (typeof beats !== 'object') return;
    for (const k of Object.keys(beats)) if (!BEAT_KEYS.has(k)) warn(where, `unknown beat key "${k}"`);
    if (beats.goto && !labels.has(beats.goto)) err(where, `goto "${beats.goto}" has no matching label at the top level`);
    if (beats.say && beats.say !== 'player' && !cast[beats.say]) err(where, `say: unknown speaker "${beats.say}"`);
    if (typeof beats.text === 'string' && beats.text.startsWith('!! ')) warn(where, '`text:` doesn’t parse `!!`; use { if: …, then: [\'!! caption\'] }');
    if (beats.when) checkCond(beats.when, where, game);
    if (beats.if) checkCond(beats.if, where, game);
    if (beats.do) checkEffects(beats.do, where, pathless ? null : game);
    if (beats.check) { const c = beats.check; if (c.stat && !content.stats.statById?.[c.stat] && !['speed', 'stamina', 'strength', 'willpower', 'intelligence', 'charisma'].includes(c.stat)) err(where, `check: unknown stat ${c.stat}`); if (c.bond && !cast[c.bond]) err(where, `check: unknown cast ${c.bond}`); }
    for (const k of ['then', 'else', 'pass', 'fail']) checkBeats(beats[k], where, labels, game);
    if (beats.random) beats.random.forEach((b) => checkBeats(b, where, labels, game));
    if (beats.choice) {
      beats.choice.forEach((o, i) => {
        const w = `${where} › choice ${i + 1}`;
        if (!o.text) err(w, 'choice without text');
        for (const k of Object.keys(o)) if (!CHOICE_KEYS.has(k)) warn(w, `unknown choice key "${k}"`);
        checkCond(o.req, w, game); checkCond(o.if, w, game);
        checkEffects(o.do, w, pathless ? null : game);
        if (o.check) checkBeats({ check: o.check }, w, labels, game);
        for (const k of ['then', 'pass', 'fail']) checkBeats(o[k], w, labels, game);
      });
    }
  }

  {
    const seen = new Map();
    for (const ev of allEvents) { if (seen.has(ev.id)) err(ev.id, 'duplicate event id'); seen.set(ev.id, true); }
  }
  let pathless = false; // the event being checked plays in every career (its effects: shared meters only)
  // …every career that doesn't skip it (path.skipShared), that is.
  let sharedFor = null;
  const sharedSkipping = (id) => {
    const sets = [...metersOf.entries()].filter(([g]) => !g.path.skipShared?.includes(id)).map(([, set]) => set);
    return sets.length ? new Set([...sets[0]].filter((k) => sets.every((set) => set.has(k)))) : shared;
  };
  const POOL_CAST = /^(social|invite|evening|gift|intro|call):([a-z_]+)/;
  for (const ev of allEvents) {
    const where = ev.id;
    if (ev.pool) { const m = POOL_CAST.exec(ev.pool); if (m && !['home', 'trouble'].includes(m[2]) && !cast[m[2]]) err(where, `pool "${ev.pool}": unknown cast "${m[2]}"`); }
    const game = games[ev.path] || anyGame;
    pathless = !ev.path;
    sharedFor = pathless ? sharedSkipping(ev.id) : null;
    checkCond(ev.when, `${where} › when`, game);
    if (ev.at && ev.at.turn != null && (ev.at.turn < 0 || ev.at.turn > 23)) err(where, `at.turn ${ev.at.turn} out of range`);
    const beats = typeof ev.beats === 'function' ? null : ev.beats;
    const labels = new Set((beats || []).filter((b) => b && typeof b === 'object' && b.label).map((b) => b.label));
    checkBeats(beats, where, labels, game);
  }

  for (const [pid, p] of Object.entries(content.paths)) {
    for (const id of p.prologue || []) if (!eventIds.has(id)) err(`${pid}.prologue`, `unknown event ${id}`);
    for (const [id, g] of Object.entries(p.socialGate || {})) { if (!cast[id]) err(`${pid}.socialGate`, `unknown cast ${id}`); checkCond(g.req, `${pid}.socialGate.${id}`, games[pid]); }
    if (p.relocation) {
      checkCond(p.relocation.when, `${pid}.relocation`, games[pid]);
      for (const [id, w] of Object.entries(p.relocation.with || {})) { if (!cast[id]) err(`${pid}.relocation`, `unknown cast ${id}`); if (w !== true) checkCond(w, `${pid}.relocation.with.${id}`, games[pid]); }
    }
    for (const h of p.hailOptions || []) { checkCond(h.req, `${pid}.hailOptions.${h.id}`, games[pid]); checkCond(h.if, `${pid}.hailOptions.${h.id}`, games[pid]); }
    for (const a of p.actions || []) checkCond(a.req, `${pid}.actions.${a.id}`, games[pid]);
    if (!(p.endings || []).some((e) => !e.when)) warn(pid, 'no fallback ending (one without `when`)');
    // Depth-pass data.
    const g = games[pid];
    for (const [id, cl] of Object.entries(p.castLife || {})) {
      if (!cast[id]) err(`${pid}.castLife`, `unknown cast ${id}`);
      for (const k of ['invites', 'mail', 'hesitateMail', 'goals']) for (const [i, x] of (cl[k] || []).entries()) if (x && typeof x === 'object') { checkCond(x.when, `${pid}.castLife.${id}.${k}[${i}]`, g); if (!x.text) err(`${pid}.castLife.${id}.${k}[${i}]`, 'missing text'); }
      for (const [other, lines] of Object.entries(cl.lines?.see || {})) { if (other !== '_' && !cast[other]) err(`${pid}.castLife.${id}.lines.see`, `unknown cast ${other}`); for (const x of lines) if (x && typeof x === 'object') checkCond(x.when, `${pid}.castLife.${id}.lines.see.${other}`, g); }
    }
    for (const [id, gl] of Object.entries(p.giftLines || {})) { if (!cast[id]) err(`${pid}.giftLines`, `unknown cast ${id}`); for (const it of Object.keys(gl.items || {})) if (!content.items[it]) err(`${pid}.giftLines.${id}`, `unknown item ${it}`); }
    for (const [id, lines] of Object.entries(p.chatter || {})) { if (!cast[id]) err(`${pid}.chatter`, `unknown cast ${id}`); for (const [i, x] of lines.entries()) if (x && typeof x === 'object') { checkCond(x.when, `${pid}.chatter.${id}[${i}]`, g); if (!x.text) err(`${pid}.chatter.${id}[${i}]`, 'missing text'); } }
    for (const cr of p.crises || []) { const w = `${pid}.crises.${cr.id}`; if (!cast[cr.cast]) err(w, `unknown cast ${cr.cast}`); checkCond(cr.when, w, g); checkCond(cr.need, w, g); for (const e of [cr.event, cr.missed]) if (e && !eventIds.has(e)) err(w, `unknown event ${e}`); }
    for (const d of p.diary || []) { if (!d.id) err(`${pid}.diary`, 'entry without id'); checkCond(d.when, `${pid}.diary.${d.id}`, g); }
    for (const [i, l] of (p.innerVoice?.lines || []).entries()) { checkCond(l.when, `${pid}.voice[${i}]`, g); for (const a of l.after || []) if (!cast[a]) err(`${pid}.voice[${i}]`, `after: unknown cast ${a}`); }
    for (const d of p.dates || []) { checkCond(d.when, `${pid}.dates.${d.id}`, g); for (const id of Object.keys(d.taste || {})) if (!cast[id]) err(`${pid}.dates.${d.id}`, `unknown cast ${id}`); }
    for (const [id, r] of Object.entries(p.romances || {})) { if (!cast[id]) err(`${pid}.romances`, `unknown cast ${id}`); for (const e of [r.yes, r.no]) if (e && !eventIds.has(e)) err(`${pid}.romances.${id}`, `unknown event ${e}`); checkCond(r.ready, `${pid}.romances.${id}`, g); }
    for (const m of p.mornings || []) checkCond(m.when, `${pid}.mornings.${m.id}`, g);
    if (!cast[p.speaker]) err(pid, `speaker ${p.speaker} not in cast`);
  }

  for (const [id, c] of Object.entries(cast)) {
    const sched = c.racer?.schedule || {};
    for (const [yr, list] of Object.entries(sched)) if (Array.isArray(list)) for (const r of list) if (!raceIds.has(r)) err(`cast.${id}.schedule.${yr}`, `unknown race id "${r}"`);
  }
  for (const ws of content.worldScript || []) { if (!raceIds.has(ws.race)) err('WORLD_SCRIPT', `unknown race ${ws.race}`); for (const id of ws.order) if (!cast[id]) err('WORLD_SCRIPT', `unknown cast ${id}`); }

  // Expressions (engine/expr.js): must compile; names it can't place read as 0, so warn.
  function checkExpr(src, where) {
    try { compileExpr(src); } catch (e) { err(where, `expression "${src}": ${e.message}`); return; }
    for (const n of exprNames(src)) {
      const [scope, k] = n.includes('.') ? n.split('.') : [null, n];
      if (scope) continue;
      if (!content.statIds.includes(k) && !meterIds.has(k) && !KNOWN_NAMES.has(k)) warn(where, `expression "${src}": "${k}" isn't a stat, meter or known name (reads as 0)`);
    }
  }

  // Rules (engine/rules.js).
  for (const p of Object.values(content.paths)) {
    const ids = new Set();
    for (const r of p.rules || []) {
      const where = `path ${p.id} rule ${r.id}`;
      if (!r.id) err(where, 'rule without an id');
      if (ids.has(r.id)) err(where, 'duplicate rule id');
      ids.add(r.id);
      if (typeof r.trigger === 'string') { if (!TRIGGERS[r.trigger]) err(where, `unknown trigger "${r.trigger}"`); }
      else if (!r.trigger || !WATCHES.some((k) => k in r.trigger)) err(where, `trigger: want a moment or a watch (${WATCHES.join(', ')})`);
      checkCond(r.when, where, games[p.id]);
      checkEffects(r.do, where, games[p.id]);
      for (const id of [r.play, r.queue].filter(Boolean)) if (!eventIds.has(typeof id === 'string' ? id : id.id)) err(where, `unknown event "${id}"`);
    }
    for (const src of Array.isArray(p.inheritance?.sources) ? p.inheritance.sources : []) {
      const where = `path ${p.id} inheritance ${src.id}`;
      if (!content.ancestor(src.id)) err(where, 'unknown ancestor');
      checkCond(src.when, where);
      if (isExpr(src.strength)) checkExpr(src.strength.expr, where);
    }
    for (const a of p.actions || []) if (a.effects && typeof a.effects === 'object') checkEffects(a.effects, `path ${p.id} action ${a.id}`, games[p.id]);
  }

  // The generic blocks (PLAN §4.2): trait mods/unlocks, tactics, reactions, the quicktime affliction.
  const REACTION_MOMENTS = new Set(['gateRefusal', 'inquiry', 'raceDrinkSeen', 'giftLoved', 'dateLoved', 'loudDate', 'callHome']);
  const MOD_KEYS = new Set(['gain', 'relief', 'bondGain', 'bondNoFloor']);
  const TRAIT_KEYS = new Set(['name', 'kind', 'desc', 'race', 'mods', 'unlocks', 'as', 'bondExempt', 'parts']);
  const EVENING_UNLOCKS = new Set(['trouble']);
  for (const [id, t] of Object.entries(content.traits)) {
    const where = `trait ${id}`;
    for (const k of Object.keys(t)) if (!TRAIT_KEYS.has(k)) err(where, `unknown trait key "${k}"`);
    for (const k of Object.keys(t.mods || {})) if (!MOD_KEYS.has(k)) err(where, `mods: unknown key "${k}"`);
    for (const k of [...Object.keys(t.mods?.gain || {}), ...Object.keys(t.mods?.relief || {})]) if (!meterIds.has(k)) err(where, `mods: unknown meter "${k}"`);
    for (const a of t.as || []) if (!traitIds.has(a)) err(where, `as: unknown trait "${a}"`);
    // Modular parts (engine/traitparts.js); `when` parts are checked again as rules.
    (t.parts || []).forEach((p, i) => {
      const w = `${where} › part ${i + 1}`;
      if (p.kind === 'mod') {
        if (!MOD_WHAT[p.what]) err(w, `unknown change "${p.what}"`);
        else if (MOD_WHAT[p.what].key === 'meter' && p.target && !meterIds.has(p.target)) err(w, `unknown bar "${p.target}"`);
        else if (MOD_WHAT[p.what].key === 'stat' && p.target && p.target !== '*' && !content.statById?.[p.target]) err(w, `unknown stat "${p.target}"`);
        if (!(Number(p.pct) >= 0)) err(w, 'needs a percentage');
      } else if (p.kind === 'when') {
        if (!p.on) err(w, 'needs a moment');
        if (!p.do || !Object.keys(p.do).length) warn(w, 'does nothing');
      } else err(w, `unknown part kind "${p.kind}"`);
    });
    for (const c of t.bondExempt || []) if (!cast[c]) err(where, `bondExempt: unknown cast "${c}"`);
    for (const [kind, ids] of Object.entries(t.unlocks || {})) {
      if (kind !== 'evening') err(where, `unlocks: unknown kind "${kind}"`);
      for (const u of ids) if (!EVENING_UNLOCKS.has(u)) err(where, `unlocks.evening: unknown option "${u}"`);
    }
  }
  for (const [seg, list] of Object.entries(content.tactics)) for (const t of list) {
    const where = `tactic ${seg}.${t.id}`;
    if (t.needTrait && !traitIds.has(t.needTrait)) err(where, `needTrait: unknown trait "${t.needTrait}"`);
    for (const a of t.alt || []) if (!traitIds.has(a.trait)) err(where, `alt: unknown trait "${a.trait}"`);
    if (t.after?.reaction && !REACTION_MOMENTS.has(t.after.reaction)) err(where, `after.reaction: unknown moment "${t.after.reaction}"`);
    for (const k of Object.keys(t.after?.m || {})) if (!meterIds.has(k)) err(where, `after.m: unknown meter "${k}"`);
  }
  for (const p of Object.values(content.paths)) {
    for (const [moment, m] of Object.entries(p.reactions || {})) {
      if (!REACTION_MOMENTS.has(moment)) err(`path ${p.id}`, `reactions: unknown moment "${moment}"`);
      for (const k of Object.keys(m)) if (!meterIds.has(k)) err(`path ${p.id}`, `reactions.${moment}: unknown meter "${k}"`);
    }
    for (const [k, d] of Object.entries(p.meters || {})) if (d.gainCurve && !(d.gainCurve.per > 0)) err(`path ${p.id}`, `meters.${k}.gainCurve: needs per > 0`);
    if (p.callHome?.lockIf) checkCond(p.callHome.lockIf, `path ${p.id} callHome.lockIf`);
  }
  {
    const q = content.config.qte || {};
    if (q.trait && !traitIds.has(q.trait)) err('config.qte', `trait: unknown trait "${q.trait}"`);
    if (q.meter && !meterIds.has(q.meter)) err('config.qte', `meter: unknown meter "${q.meter}"`);
    for (const [tier, e] of Object.entries(q.effects || {})) for (const k of Object.keys(e || {})) if (!meterIds.has(k)) err('config.qte', `effects.${tier}: unknown meter "${k}"`);
  }
  for (const [id, nb] of Object.entries(content.noticeBoost || {})) if (!cast[id]) err('noticeBoost', `unknown cast "${id}"`);
  for (const r of Object.values(content.calendar.byId)) if (r.theme && !cast[r.theme]) err(`race ${r.id}`, `theme: unknown cast "${r.theme}"`);

  // Flags read somewhere but never written anywhere in the source (heuristic). Handles JS
  // (`flags: { x: true }`, `flags.x =`) and JSON (`"flags": { "x": true }`).
  const all = source;
  for (const [flag, where] of flagsRead) {
    // Engine flags set by template (s.flags[`scalp_${id}`]) count as written for their prefix.
    const prefix = flag.match(/^([a-z]+_)/)?.[1];
    const q = '["\']?';
    const written = new RegExp(`add\\.${flag}\\s*=|flags\\.${flag}\\s*=|flags${q}:\\s*\\{[^}]*\\b${flag}${q}\\s*:|add${q}:\\s*\\{[^}]*\\b${flag}${q}\\s*:|flags\\[['"]${flag}['"]\\]`).test(all)
      || (prefix && all.includes(`flags[\`${prefix}\${`));
    // Flags the engine itself sets (World No.1 and the like) count as set.
    if (!written && !ENGINE_FLAGS.has(flag)) warn(where, `flag "${flag}" is read but never visibly set`);
  }

  for (const [k, r] of Object.entries(content.config.programRules || {})) for (const [i, it] of (r.items || []).entries()) if (it.race && !raceIds.has(it.race)) err(`goals.program.rules.${k}[${i}]`, `unknown race "${it.race}"`);
  return { errors, warnings, counts: { events: allEvents.length, cast: Object.keys(cast).length, races: raceIds.size, paths: Object.keys(content.paths).length } };
}
