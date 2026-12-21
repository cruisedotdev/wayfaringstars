// Builds the Tracen Template disc (PLAN §1 "Tracen Template preset"): Lüft's career without Lüft.
//   node tools/build-template.mjs            → presets/tracen-template.json
//
// Everything is taken from canon by rule, so the template follows canon when canon changes:
//   - cast: the exchange cohort as major characters (living cast, romance off), the world's racers,
//     the canon cameos, staff, announcers and the Königsstätten elders as minor characters. Left
//     out: Lüft, Zange, Linder, the Ibaraki grandparents, Dr. Ono, the inner voice.
//   - Khan on equal footing: her reach and mail are set like the rest of the cohort's.
//   - living-cast words, chatter and the canon cameo pool: entries that name Lüft or lean on her
//     story (her flags, her sister, her grandparents, her noise) are dropped, never rewritten.
//   - the world: knights, house runner names, scripted results without Lüft.
//   - drafted text (docs/editor/template/*.txt): the reference scenes, endings and neutral bios,
//     drafted in Soup's style for Soup to edit through the DOCX (tools/template-docx.mjs).
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { buildContent } from '../js/content/index.js';
import { CAST_AI, START_REL, NOTICE_TABLE } from '../js/content/cast_ai.js';
import { scriptToBeats } from '../js/editor/script.js';
import { validateDisc } from '../js/disc/io.js';
import { FORMAT_VERSION, GAME_VERSION } from '../js/disc/format.js';
import { VOICES } from '../js/ui/sfx.js';

const base = buildContent();
const luft = base.paths.eureka_luft;
const OUT = new URL('../presets/tracen-template.json', import.meta.url);
const T = (f) => new URL(`../docs/editor/template/${f}`, import.meta.url);

const COHORT = ['khan', 'konig', 'caviar', 'manowar', 'flight', 'flora'];
const LEFT_OUT = new Set(['luft', 'zange', 'linder', 'grandmother', 'grandfather', 'audiologist', 'voice', 'whisper1', 'whisper2',
  // König's career (2.1.3): the committee heads and the voices of her house and her war.
  'heinrich', 'margarethe', 'anselm', 'konrad', 'ilse', 'walburga', 'ottokar', 'hedwig',
  'knight', 'guard', 'secretary', 'negotiator', 'officer', 'minister', 'judge']);
const ROLES = new Set(['director', 'trainer', 'announcer', 'reporter', 'bartender', 'stranger', 'clerk', 'nurse']);
// Text that leans on Lüft's story. Matching entries are dropped.
const HERS = /L[üu]ft|Eureka|Koni'|Cavi'|\bsister\b|Ibaraki|grandm|grandf|grandparents|Zange|Linder|hyperacus|earplug|\bnoise\b|Dr\.? Ono|Bavaria|your pillow|your side of|room 214|stepmother|oath|exile|Duchess|your ears|keep it down|morning prayer|on your desk|windowsill/i;
const hasFn = (v) => JSON.stringify(v, (k, x) => (typeof x === 'function' ? '__FN__' : x)).includes('__FN__');
// Conditions on Lüft's story flags can't hold in the template (or always hold): drop those entries.
const readsFlags = (v) => /"(flag|notFlag|flags)"/.test(JSON.stringify(v ?? null));
const ok = (entry) => !hasFn(entry) && !HERS.test(JSON.stringify(entry)) && !readsFlags(entry?.when ?? entry?.if ?? null);

// ── cast ──
function racerOf(c) {
  const r = c.racer;
  if (!r) return undefined;
  return Object.fromEntries(Object.entries({
    cy: r.cy2002 ?? 1, peak: r.peak, apt: r.apt, style: r.style, traits: r.traits, circuit: r.circuit, schedule: r.schedule, retireAfter: r.retireAfter, star: r.star,
  }).filter(([, v]) => v !== undefined));
}
const LIFE = {
  // Expressions (names: bond, rivalry, rstage, met, romance; meters by name) for canon's closures.
  // Khan's are the cohort's average, not her canon centrality; Man O' War's "new to her" flags are
  // Lüft's, so she gets a plain version.
  khan: { reach: 'met ? min(0.5, 0.15 + bond / 250) : 0', mailRate: 'met ? 0.06 + bond / 650 : 0', social: 2 },
  konig: { reach: 'bond >= 50 ? min(0.45, 0.08 + (bond - 50) / 120) : 0.02', mailRate: 'bond >= 40 ? 0.05 + (bond - 40) / 400 : 0.01' },
  caviar: { reach: 'met ? min(0.5, 0.12 + bond / 240) : 0', mailRate: 'met ? 0.08 + bond / 500 : 0' },
  manowar: { reach: 'met ? min(0.35, 0.14 + bond / 400) : 0', mailRate: 'met ? 0.08 : 0', decline: {} },
  flight: { reach: 'met ? min(0.6, 0.25 + bond / 200) : 0', mailRate: 'met ? 0.05 + bond / 900 : 0', hesitate: 'max(0.15, 0.7 - bond / 120)' },
  flora: { reach: 'met ? min(0.5, 0.15 + bond / 260 + (stress >= 60 ? 0.15 : 0)) : 0', mailRate: 'met ? 0.06 + bond / 600 : 0' },
};
const ex = (v) => (typeof v === 'string' ? { expr: v } : v);

function buildCast(bios) {
  const cast = {};
  for (const [id, c] of Object.entries(base.cast)) {
    if (LEFT_OUT.has(id) || ROLES.has(id) && !['director', 'trainer', 'nurse'].includes(id)) continue;
    if (!c.name) continue;
    const major = COHORT.includes(id);
    const out = { name: c.name, short: c.short, color: c.color, bio: bios[id] ?? c.bio ?? '', tier: major ? 'major' : 'minor' };
    if (c.house && c.house !== 'none') out.house = c.house;
    if (c.noSocial) out.noSocial = true;
    if (VOICES[id]) out.voice = { ...VOICES[id] };
    const racer = racerOf(c);
    if (racer) out.racer = racer;
    if (major) {
      const ai = CAST_AI[id];
      const L = LIFE[id];
      out.life = Object.fromEntries(Object.entries({
        social: L.social ?? ai.social, train: ai.train, rest: ai.rest, out: ai.out,
        reach: ex(L.reach), mailRate: ex(L.mailRate), hesitate: L.hesitate ? ex(L.hesitate) : undefined,
        partners: Object.fromEntries(Object.entries(ai.partners || {}).filter(([p]) => COHORT.includes(p))),
        decline: L.decline ?? ai.decline, rivalryTemper: ai.rivalryTemper, peek: ai.peek,
      }).filter(([, v]) => v !== undefined));
      const notice = Object.fromEntries(Object.entries(NOTICE_TABLE).filter(([, t]) => t[id]).map(([w, t]) => [w, t[id]]));
      if (Object.keys(notice).length) out.notice = notice;
      const gifts = base.giftPrefs?.[id];
      if (gifts) out.gifts = JSON.parse(JSON.stringify(gifts));
    }
    cast[id] = out;
  }
  return cast;
}

// ── living-cast words and chatter, filtered ──
function castLifeWords() {
  const out = {};
  const dropped = {};
  for (const id of COHORT) {
    const w = luft.castLife?.[id];
    if (!w) continue;
    const keep = {};
    for (const [k, list] of Object.entries(w)) {
      if (!Array.isArray(list)) continue;
      const good = list.filter((e) => ok(typeof e === 'string' ? { text: e } : e));
      dropped[`${id}.${k}`] = list.length - good.length;
      if (good.length) keep[k] = good;
    }
    out[id] = keep;
  }
  return { words: out, dropped };
}
function chatter() {
  const out = {};
  for (const id of COHORT) {
    const lines = (base.cast[id]?.chatter || []).filter((l) => typeof l === 'string' && !HERS.test(l));
    if (lines.length) out[id] = lines;
  }
  return out;
}

// ── canon cameos (pool 'canon') and the cohort's own scenes (Socialize, invitations, evenings,
// gifts, introductions, dates), without the ones written to her ──
const LIFE_POOL = new RegExp(`^(social|invite|evening|gift|intro):(${COHORT.join('|')})(:|$)|^date(:|$)|^canon$`);
function cameos(cast) {
  const known = new Set([...Object.keys(cast), ...ROLES, 'me', 'player']);
  const out = [];
  let dropped = 0;
  for (const e of base.events.filter((x) => x.path === 'eureka_luft' && x.pool && LIFE_POOL.test(x.pool))) {
    const { path, ...ev } = e;
    const speakers = [...(JSON.stringify(ev.beats || []) || '').matchAll(/"([a-z_0-9]+): /g)].map((m) => m[1]).filter((s) => base.cast[s]);
    const { id, ...body } = ev;
    const txt = JSON.stringify(body);
    if (hasFn(ev) || HERS.test(txt) || /"(flag|notFlag)":|"(fracture|honor|adaptation|worth)"/.test(txt) || speakers.some((s) => !known.has(s))) { dropped++; continue; }
    // Canon's ids say whose career they're from (luft.*): the template's copies say tracen.*.
    out.push(JSON.parse(JSON.stringify(ev).replace(/"luft\./g, '"tracen.')));
  }
  // Chains: an item that waits on one left out goes too.
  for (let changed = true; changed;) {
    changed = false;
    const ids = new Set(out.map((e) => e.id));
    for (let i = out.length - 1; i >= 0; i--) {
      const need = [...JSON.stringify(out[i].when || {}).matchAll(/"seen":"([^"]+)"/g)].map((m) => m[1]);
      if (need.some((id) => !ids.has(id))) { out.splice(i, 1); dropped++; changed = true; }
    }
  }
  return { events: out, dropped };
}

// ── drafted text ──
function readBlocks(file) {
  if (!existsSync(T(file))) return [];
  const blocks = readFileSync(T(file), 'utf8').split(/^=== /m).slice(1);
  return blocks.map((b) => {
    const [head, ...body] = b.split(/^---\s*$/m);
    const lines = head.trim().split('\n');
    const meta = { id: lines[0].trim() };
    for (const l of lines.slice(1)) { const m = /^(\w+):\s*(.*)$/.exec(l); if (m) meta[m[1]] = m[2].trim(); }
    const { beats, errors } = scriptToBeats(body.join('---').replace(/^\n/, ''));
    if (errors.length) throw new Error(`${file} ${meta.id}: ${errors.map((e) => `line ${e.line}: ${e.msg}`).join('; ')}`);
    return { ...meta, beats };
  });
}
function readBios() {
  if (!existsSync(T('bios.txt'))) return {};
  return Object.fromEntries(readFileSync(T('bios.txt'), 'utf8').split('\n').map((l) => /^([a-z_0-9]+):\s*(.+)$/.exec(l)).filter(Boolean).map((m) => [m[1], m[2]]));
}

// ── the disc ──
const bios = readBios();
const cast = buildCast(bios);
const life = castLifeWords();
const cam = cameos(cast);
// When a scene makes sense, beyond "she's met them": Flora leaves Tracen after 2003 in canon; the
// Director's hello is a first-week thing.
const EXTRA_WHEN = {
  'tpl.director.corridor': [{ careerYear: 1 }, { turn: { lte: 1 } }],
  'tpl.flora.greenhouse': [{ calYear: { lte: 2003 } }],
  'tpl.flight_flora.window': [{ calYear: { lte: 2003 } }],
};
const scenes = readBlocks('scenes.txt').map((s) => ({
  id: s.id, title: s.title, sub: s.sub || '', trigger: 'turn', once: true, chance: s.id === 'tpl.director.corridor' ? 1 : 0.2, priority: 1,
  when: { all: [{ phase: ['program', 'post'] }, ...String(s.needs || '').split(/\s+/).filter((x) => COHORT.includes(x)).map((id) => ({ met: id })), ...(EXTRA_WHEN[s.id] || [])] },
  beats: s.beats,
}));
const endings = readBlocks('endings.txt').map((s) => ({ id: s.id, title: s.title, tier: s.id.endsWith('summit') ? 'BEST' : 'GOOD', priority: s.id.endsWith('summit') ? 100 : 0, hint: s.premise || '', ...(s.id.endsWith('summit') ? { when: { flag: 'summitEnd' } } : {}), beats: s.beats }));

const disc = {
  format: FORMAT_VERSION,
  meta: {
    id: '00000000-0000-4000-8000-00000000757a', title: 'Tracen Template', subtitle: 'A career at Tracen', author: 'Soup', version: '1.0.0', game: GAME_VERSION, access: 'open',
    blurb: ['A new runner at Tracen Academy, with the exchange cohort, the world’s best, and the whole calendar. Change anything.'],
  },
  record: { sleeve: '#efede6', ink: '#111111', symbol: '☆' },
  protagonist: { id: 'hero', name: 'New Runner', color: '#e8e8e8', house: 'none', age: 16, start: { m: { money: 20000 }, bonds: {}, flags: {} } },
  cast,
  castLife: { words: life.words, startRel: Object.fromEntries(Object.entries(START_REL).filter(([k]) => k.split(':').every((x) => COHORT.includes(x)))), noticeBoost: {} },
  career: { chatter: chatter(), sendHome: { to: 'your family' } },
  romance: { characters: {}, stages: [] },
  world: { knights: JSON.parse(JSON.stringify(base.knights)), houseScions: JSON.parse(JSON.stringify(base.houseScions)), script: base.worldScript.filter((r) => !JSON.stringify(r).includes('luft') && r.order.every((id) => cast[id] || !base.cast[id])) },
  goals: { winCondition: 'summit' },
  events: [...scenes, ...cam.events],
  endings,
};
delete disc.romance.stages;

const { errors, warnings } = validateDisc(disc, base);
writeFileSync(OUT, `${JSON.stringify(disc, null, 1)}\n`);
console.log(`presets/tracen-template.json: ${Object.keys(cast).length} characters (${COHORT.length} major), ${scenes.length} reference scenes, ${cam.events.length} canon scenes kept (${cam.dropped} left out as hers), ${endings.length} endings.`);
const pools = {};
for (const e of cam.events) { const k = e.pool.split(':').slice(0, 2).join(':'); pools[k] = (pools[k] || 0) + 1; }
console.log(`kept by action: ${Object.entries(pools).map(([k, n]) => `${k} ${n}`).join(', ')}`);
console.log(`living-cast words left out as hers: ${Object.entries(life.dropped).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}`);
for (const w of warnings) console.log(`  warn  ${w.where}: ${w.msg}`);
for (const e of errors) console.log(`  ERROR ${e.where}: ${e.msg}`);
if (errors.length) process.exitCode = 1;
