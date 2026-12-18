// Reading, writing and validating .wayfarer discs (docs/editor/DISC_FORMAT.md).
//
//   readDisc(bytes)            → { manifest, disc, assets: Map(path → Uint8Array) }
//   writeDisc(disc, assets)    → Uint8Array (the zip)
//   validateDisc(disc, base)   → { errors, warnings, world }: structure, then compile, then the full
//                                 content checker (js/disc/check.js) on the compiled world.
import { readZip, writeZip, zipText } from './zip.js';
import { FORMAT_VERSION, GAME_VERSION, SECTIONS, DiscError, migrateDisc, makeManifest, compareVersions } from './format.js';
import { compileDisc, discPathId } from './compile.js';
import { checkWorld } from './check.js';
import { compileExpr, exprNames } from '../engine/expr.js';

export async function readDisc(bytes) {
  let files;
  try { files = await readZip(bytes); } catch (e) { throw new DiscError(e.message); }
  const text = (name) => (files.has(name) ? zipText(files.get(name)) : null);
  const mt = text('manifest.json');
  const dt = text('disc.json');
  if (!mt || !dt) throw new DiscError('Not a disc file (no manifest.json or disc.json inside).');
  let manifest;
  let disc;
  try { manifest = JSON.parse(mt); } catch (e) { throw new DiscError(`manifest.json is not valid JSON: ${e.message}`); }
  try { disc = JSON.parse(dt); } catch (e) { throw new DiscError(`disc.json is not valid JSON: ${e.message}`); }
  if (manifest.minGame && compareVersions(manifest.minGame, GAME_VERSION) > 0) {
    throw new DiscError(`This disc needs Wayfaring Stars ${manifest.minGame} or newer (this is ${GAME_VERSION}). Update the game to play it.`);
  }
  migrateDisc(disc);
  const assets = new Map();
  for (const [name, data] of files) if (name.startsWith('assets/')) assets.set(name, data);
  return { manifest, disc, assets };
}

export async function writeDisc(disc, assets = new Map()) {
  const d = { format: FORMAT_VERSION, ...disc };
  const sizes = {};
  for (const [name, data] of assets) sizes[name] = data.length;
  const manifest = makeManifest(d, { sizes });
  const files = [
    { name: 'manifest.json', data: JSON.stringify(manifest, null, 2) },
    { name: 'disc.json', data: JSON.stringify(d, null, 2) },
    ...[...assets].map(([name, data]) => ({ name, data, compress: false })),
  ];
  return writeZip(files);
}

// Structural checks the compiler and checker can't phrase well.
function structure(disc) {
  const errors = [];
  const warnings = [];
  const err = (where, msg) => errors.push({ where, msg });
  const warn = (where, msg) => warnings.push({ where, msg });
  if (!disc || typeof disc !== 'object') { err('disc', 'not an object'); return { errors, warnings }; }
  for (const k of Object.keys(disc)) if (k !== 'format' && !SECTIONS.includes(k)) warn('disc', `unknown section "${k}" (ignored)`);
  const m = disc.meta || {};
  if (!m.id) err('meta', 'id is missing');
  if (!m.title) err('meta', 'title is missing');
  if (m.access && !['open', 'play-only'].includes(m.access)) err('meta', `access must be "open" or "play-only", not "${m.access}"`);
  const pr = disc.protagonist || {};
  if (!pr.name) err('protagonist', 'name is missing');
  if (pr.id && !/^[a-z][a-z0-9_]*$/.test(pr.id)) err('protagonist', `id "${pr.id}": lowercase letters, digits and _ only`);
  for (const id of Object.keys(disc.cast || {})) {
    if (!/^[a-z][a-z0-9_]*$/.test(id)) err(`cast ${id}`, 'ids are lowercase letters, digits and _ only (they are used as "id: line" in scripts)');
    const c = disc.cast[id];
    if (!c.name) err(`cast ${id}`, 'name is missing');
    if (c.tier && !['major', 'minor'].includes(c.tier)) err(`cast ${id}`, `tier must be "major" or "minor", not "${c.tier}"`);
  }
  for (const [id, mt] of Object.entries(disc.meters || {})) {
    if (!mt.name && !mt.label) err(`meter ${id}`, 'name is missing');
    if (['stress', 'energy', 'money', 'standing', 'alcohol', 'gambling'].includes(id)) err(`meter ${id}`, 'that id belongs to a core meter');
  }
  const ids = new Set();
  for (const e of [...(disc.events || []), ...(disc.endings || [])]) {
    if (!e.id) { err('events', 'an event has no id'); continue; }
    if (ids.has(e.id)) err(`event ${e.id}`, 'duplicate id');
    ids.add(e.id);
  }
  const YEAR_NAMES = new Set(['starts', 'wins', 'gradedWins', 'minorGradedWins', 'g1Wins', 'g1Top3']);
  for (const [k, r] of Object.entries(disc.goals?.program?.rules || {})) {
    if (k !== 'default' && !(Number(k) >= 1)) err(`goals.program.rules.${k}`, 'keys are Program years (1, 2, 3) or "default"');
    if (!Array.isArray(r.items)) { err(`goals.program.rules.${k}`, 'needs items: [{ label, ok }] (an empty list: no goals that year)'); continue; }
    for (const it of r.items) {
      if (!it.label && !it.race) err(`goals.program.rules.${k}`, 'an item has no label (or race to name it after)');
      if (it.due != null && !(Number(it.due) >= 0 && Number(it.due) <= 23)) err(`goals.program.rules.${k}`, `due is a turn of the year, 0 (Early January) to 23 (Late December), not "${it.due}"`);
      if (it.place != null && !(Number(it.place) >= 1)) err(`goals.program.rules.${k}`, `place is 1 or more, not "${it.place}"`);
      if (it.ok == null || String(it.ok).trim() === '') { if (!it.race) warn(`goals.program.rules.${k}`, `"${it.label}" has no race and no condition: it's always met`); continue; }
      try {
        compileExpr(String(it.ok));
        for (const n of exprNames(String(it.ok))) if (!n.includes('.') && !YEAR_NAMES.has(n)) warn(`goals.program.rules.${k}`, `"${n}" in "${it.ok}" isn't one of ${[...YEAR_NAMES].join(', ')}`);
      } catch (e) { err(`goals.program.rules.${k}`, `"${it.ok}": ${e.message}`); }
    }
  }
  for (const o of disc.goals?.objectives || []) {
    if (o?.due && o.due.turn != null && !(Number(o.due.turn) >= 0 && Number(o.due.turn) <= 23)) err(`goals.objectives.${o.id}`, 'due.turn is 0 (Early January) to 23 (Late December)');
    if (o?.failEnding && !(disc.endings || []).some((e) => e.id === o.failEnding)) err(`goals.objectives.${o.id}`, `failEnding: no ending "${o.failEnding}"`);
  }
  if (disc.goals?.winCondition && !['summit', 'none'].includes(disc.goals.winCondition)) err('goals', 'winCondition is "summit" (World No.1 ends the game) or "none"');
  if (!(disc.endings || []).length) warn('endings', 'no endings: retiring plays the generic ending');
  else if (!disc.endings.some((e) => !e.when)) warn('endings', 'no fallback ending (one without a condition)');
  return { errors, warnings };
}

function baseOwned(where, disc, base) {
  const head = String(where).split(' › ')[0];
  if (base.eventIndex[head] && !(disc.events || []).some((e) => e.id === head)) return true;
  const t = /^trait (\S+)/.exec(head);
  if (t && base.traits[t[1]] && !disc.traits?.[t[1]]) return true;
  if (head === 'config.qte' && !disc.config?.qte) return true;
  const r = /^race (\S+)/.exec(head);
  if (r && base.calendar.byId[r[1]] && !(disc.calendar?.add || []).some((x) => x.id === r[1]) && !disc.calendar?.edit?.[r[1]]) return true;
  return false;
}

export function validateDisc(disc, base) {
  const { errors, warnings } = structure(disc);
  const styles = Object.keys(base.styles);
  const aptGrades = new Set(Object.keys(base.apt));
  const startOk = (where, st) => {
    if (!st) return;
    if (st.style && !styles.includes(st.style)) errors.push({ where, msg: `style "${st.style}": one of ${styles.join(', ')}` });
    for (const [k, g] of Object.entries(st.apt || {})) {
      if (!base.aptKeys.includes(k)) errors.push({ where, msg: `apt: unknown aptitude "${k}" (${base.aptKeys.join(', ')})` });
      if (!aptGrades.has(g)) errors.push({ where, msg: `apt.${k}: unknown grade "${g}"` });
    }
    for (const k of Object.keys({ ...st.stats, ...st.roofs, ...st.peak })) if (!base.statIds.includes(k)) errors.push({ where, msg: `unknown stat "${k}" (${base.statIds.join(', ')})` });
  };
  startOk('protagonist.start', disc.protagonist?.start);
  for (const [id, c] of Object.entries(disc.cast || {})) startOk(`cast ${id} racer`, c.racer);
  if (errors.length) return { errors, warnings, world: null };
  let world;
  try { world = compileDisc(disc, base); } catch (e) { errors.push({ where: 'compile', msg: e.message }); return { errors, warnings, world: null }; }
  try {
    // The compiled rules count as source too (couples and objectives become rules there).
    const r = checkWorld(world, { source: JSON.stringify(disc) + JSON.stringify(world.pathList.map((p) => p.rules)) });
    // Issues in what the disc inherits from canon (common events, canon traits, the quicktime
    // config) are canon's business: they're checked with canon. Keep only the disc's own.
    const mine = (x) => !baseOwned(x.where, disc, base);
    errors.push(...r.errors.filter(mine));
    warnings.push(...r.warnings.filter(mine));
  } catch (e) { errors.push({ where: 'check', msg: `the checker crashed: ${e.message}` }); }
  // The quicktime affliction trains its meter. Without that bar the noise events still play, but
  // nothing trains (qte.js skips the missing bar). On an NPC the trait needs no bar at all.
  const q = world.config.qte || {};
  const src = JSON.stringify(disc);
  if (q.trait && q.meter && src.includes(`"${q.trait}"`) && !world.paths[discPathId(disc)].meters[q.meter]) {
    const name = world.traits[q.trait]?.name || q.trait;
    warnings.push({ where: 'meters', msg: `${name} trains the ${q.meter[0].toUpperCase()}${q.meter.slice(1)} bar. Add a bar with the id "${q.meter}", or point config.qte.meter at one of your bars. (Only matters if the protagonist can get ${name}. On an NPC it's fine.)` });
  }
  warnings.push(...reachWarnings(disc, world));
  // A romanceable major character needs her yes and no scenes (Make a move plays one of them).
  for (const [id, c] of Object.entries(disc.cast || {})) {
    if (!c.romance || c.tier !== 'major') continue;
    const r = disc.romance?.characters?.[id] || {};
    for (const k of ['yes', 'no']) if (!r[k] || !world.eventIndex[r[k]]) errors.push({ where: `romance ${id}`, msg: `romanceable, but has no "${k}" scene (Romance section)` });
  }
  return { errors, warnings, world };
}

// Disc-only warnings (PLAN §5.6): events nothing can play, and flags set but never read.
function reachWarnings(disc, world) {
  const out = [];
  const path = world.paths[discPathId(disc)];
  const { testPresets, ...rest } = disc;
  const src = JSON.stringify(rest) + JSON.stringify(path.rules);
  // Ids something plays or queues: the prologue, queue/play/then/ending effects and fields, romance
  // yes/no scenes. Anything with a date, a moment or an action plays on its own.
  const called = new Set(path.prologue || []);
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach(walk); return; }
    for (const [k, x] of Object.entries(v)) {
      if (['queue', 'play', 'then', 'yes', 'no', 'ending'].includes(k)) {
        if (typeof x === 'string') called.add(x);
        else if (x && typeof x === 'object' && typeof x.id === 'string') called.add(x.id);
      }
      walk(x);
    }
  };
  walk(rest);
  walk(path.rules);
  for (const ev of disc.events || []) {
    if (ev.at || ev.trigger || ev.pool || called.has(ev.id)) continue;
    out.push({ where: `event ${ev.id}`, msg: 'nothing plays it: no date, moment or action, and nothing queues it' });
  }
  // Flags the disc sets but never reads (the engine's couple.* and objective.* flags excepted).
  const set = new Set();
  const walkSet = (v) => {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach(walkSet); return; }
    for (const [k, x] of Object.entries(v)) {
      if ((k === 'flags' || k === 'add') && x && typeof x === 'object' && !Array.isArray(x)) Object.keys(x).forEach((f) => set.add(f));
      walkSet(x);
    }
  };
  walkSet(rest);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const f of set) {
    if (/^(couple|objective)\./.test(f)) continue;
    const read = new RegExp(`"(?:flag|notFlag)":"${esc(f)}"|\\bflags?\\.${esc(f)}\\b|\\bflags?\\[['"]${esc(f)}['"]\\]`).test(src);
    if (!read) out.push({ where: 'flags', msg: `flag "${f}" is set but never read` });
  }
  return out;
}

export { compileDisc, discPathId };
