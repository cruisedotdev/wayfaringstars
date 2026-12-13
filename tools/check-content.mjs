// Static checks for authored content. Run: node tools/check-content.mjs
// Errors (exit 1): unknown condition keys, unknown speakers/cast/traits/events/races, bad goto labels.
// Warnings: flags that are read but never visibly written, unknown beat keys.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildContent } from '../js/content/index.js';
import { Game } from '../js/engine/game.js';
import { evalCond } from '../js/engine/conditions.js';

const content = buildContent();
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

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
    if (['bond', 'rivalry', 'met', 'romance'].includes(k)) { const id = typeof v === 'string' ? v : v?.id; if (id && !cast[id]) err(where, `${k}: unknown cast "${id}"`); }
    if ((k === 'trait' || k === 'notTrait') && !traitIds.has(v)) err(where, `${k}: unknown trait "${v}"`);
    if ((k === 'seen' || k === 'notSeen') && !eventIds.has(v)) warn(where, `${k}: unknown event "${v}"`);
    if (k === 'raceId' && ![].concat(v).every((r) => raceIds.has(r))) err(where, `raceId: unknown race ${v}`);
  }
}

function checkEffects(eff, where) {
  if (!eff || typeof eff === 'function') return;
  for (const id of [].concat(eff.meet || [])) if (!cast[id]) err(where, `meet: unknown cast "${id}"`);
  for (const key of ['bond', 'rivalry', 'romance']) if (eff[key] && typeof eff[key] === 'object') for (const id of Object.keys(eff[key])) if (!cast[id]) err(where, `${key}: unknown cast "${id}"`);
  if (eff.traits) for (const t of [...[].concat(eff.traits.add || []), ...[].concat(eff.traits.remove || [])]) if (!traitIds.has(t)) err(where, `traits: unknown trait "${t}"`);
  for (const q of [].concat(eff.queue || [])) { const id = typeof q === 'string' ? q : q.id; if (!eventIds.has(id)) err(where, `queue: unknown event "${id}"`); }
  if (eff.ending && !eventIds.has(eff.ending)) err(where, `ending: unknown ending "${eff.ending}"`);
}

const BEAT_KEYS = new Set(['label', 'goto', 'end', 'when', 'say', 'text', 'style', 'art', 'caption', 'card', 'sub', 'do', 'silent', 'if', 'then', 'else', 'random', 'check', 'pass', 'fail', 'choice', 'prompt']);

function checkBeats(beats, where, labels, game) {
  if (beats == null || typeof beats === 'function') return;
  if (Array.isArray(beats)) { beats.forEach((b) => checkBeats(b, where, labels, game)); return; }
  if (typeof beats === 'string') {
    const m = /^([a-z_0-9]+): /.exec(beats);
    if (m && m[1] !== 'player' && m[1] !== 'me' && !cast[m[1]]) warn(where, `"${m[1]}:" looks like a speaker but isn't in the cast (shown as narration)`);
    return;
  }
  if (typeof beats !== 'object') return;
  for (const k of Object.keys(beats)) if (!BEAT_KEYS.has(k)) warn(where, `unknown beat key "${k}"`);
  if (beats.goto && !labels.has(beats.goto)) err(where, `goto "${beats.goto}" has no matching label at the top level`);
  if (beats.say && beats.say !== 'player' && !cast[beats.say]) err(where, `say: unknown speaker "${beats.say}"`);
  if (beats.art && !content.art[beats.art] && !String(beats.art).includes('\n')) warn(where, `art "${beats.art}" isn't in ART (shown as literal text)`);
  if (beats.when) checkCond(beats.when, where, game);
  if (beats.if) checkCond(beats.if, where, game);
  if (beats.do) checkEffects(beats.do, where);
  if (beats.check) { const c = beats.check; if (c.stat && !content.stats.statById?.[c.stat] && !['speed', 'stamina', 'strength', 'willpower', 'intelligence', 'charisma'].includes(c.stat)) err(where, `check: unknown stat ${c.stat}`); if (c.bond && !cast[c.bond]) err(where, `check: unknown cast ${c.bond}`); }
  for (const k of ['then', 'else', 'pass', 'fail']) checkBeats(beats[k], where, labels, game);
  if (beats.random) beats.random.forEach((b) => checkBeats(b, where, labels, game));
  if (beats.choice) {
    beats.choice.forEach((o, i) => {
      const w = `${where} › choice ${i + 1}`;
      if (!o.text) err(w, 'choice without text');
      checkCond(o.req, w, game); checkCond(o.if, w, game);
      checkEffects(o.do, w);
      if (o.check) checkBeats({ check: o.check }, w, labels, game);
      for (const k of ['then', 'pass', 'fail']) checkBeats(o[k], w, labels, game);
    });
  }
}

for (const ev of allEvents) {
  const where = ev.id;
  const game = games[ev.path] || anyGame;
  checkCond(ev.when, `${where} › when`, game);
  if (ev.at && ev.at.turn != null && (ev.at.turn < 0 || ev.at.turn > 23)) err(where, `at.turn ${ev.at.turn} out of range`);
  const beats = typeof ev.beats === 'function' ? null : ev.beats;
  const labels = new Set((beats || []).filter((b) => b && typeof b === 'object' && b.label).map((b) => b.label));
  checkBeats(beats, where, labels, game);
}

for (const [pid, p] of Object.entries(content.paths)) {
  for (const id of p.prologue || []) if (!eventIds.has(id)) err(`${pid}.prologue`, `unknown event ${id}`);
  for (const [id, g] of Object.entries(p.socialGate || {})) { if (!cast[id]) err(`${pid}.socialGate`, `unknown cast ${id}`); checkCond(g.req, `${pid}.socialGate.${id}`, games[pid]); }
  for (const h of p.hailOptions || []) { checkCond(h.req, `${pid}.hailOptions.${h.id}`, games[pid]); checkCond(h.if, `${pid}.hailOptions.${h.id}`, games[pid]); }
  for (const a of p.actions || []) checkCond(a.req, `${pid}.actions.${a.id}`, games[pid]);
  if (!(p.endings || []).some((e) => !e.when)) warn(pid, 'no fallback ending (one without `when`)');
  if (!cast[p.speaker]) err(pid, `speaker ${p.speaker} not in cast`);
}

for (const [id, c] of Object.entries(cast)) {
  const sched = c.racer?.schedule || {};
  for (const [yr, list] of Object.entries(sched)) if (Array.isArray(list)) for (const r of list) if (!raceIds.has(r)) err(`cast.${id}.schedule.${yr}`, `unknown race id "${r}"`);
}
for (const ws of content.worldScript) { if (!raceIds.has(ws.race)) err('WORLD_SCRIPT', `unknown race ${ws.race}`); for (const id of ws.order) if (!cast[id]) err('WORLD_SCRIPT', `unknown cast ${id}`); }

// Flags read somewhere but never written anywhere in the content source (heuristic).
const src = [];
const walk = (dir) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) src.push(readFileSync(p, 'utf8')); } };
walk(new URL('../js/content', import.meta.url).pathname);
walk(new URL('../js/engine', import.meta.url).pathname);
const all = src.join('\n');
for (const [flag, where] of flagsRead) {
  const written = new RegExp(`add\\.${flag}\\s*=|flags\\.${flag}\\s*=|flags:\\s*\\{[^}]*\\b${flag}\\s*:|add:\\s*\\{[^}]*\\b${flag}\\s*:|flags\\[['"]${flag}['"]\\]`).test(all);
  if (!written) warn(where, `flag "${flag}" is read but never visibly set`);
}

console.log(`Checked ${allEvents.length} events, ${Object.keys(cast).length} cast, ${raceIds.size} races, ${Object.keys(content.paths).length} path(s).`);
for (const w of warnings) console.log(`  warn  ${w}`);
for (const e of errors) console.log(`  ERROR ${e}`);
console.log(errors.length ? `\n${errors.length} error(s), ${warnings.length} warning(s).` : `\nOK — ${warnings.length} warning(s).`);
process.exitCode = errors.length ? 1 : 0;
