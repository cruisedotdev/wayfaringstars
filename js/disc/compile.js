// compileDisc(disc, base) → a world the engine runs like canon (PLAN §4.1).
//
// `base` is the canon world (content/index.js buildContent()). It is never changed: the disc's world
// starts from shallow copies of the base tables the disc builds on, applies the disc's sections,
// turns data that canon writes as code into closures (cast `reach`/`mailRate` expressions, Program
// rules), and returns a world containing exactly one path: the disc's career, id `disc:<uuid>`.
//
// What carries over from the base unless the disc changes it: config (deep-merged), the six stats,
// grades, aptitudes, styles, tactics, houses and their ancestors, traits, the race calendar, shop
// items, morning/evening tables, romance stage names, NPC name parts and the common events (outings,
// cravings…; `world.commonEvents: false` drops them). What does NOT: canon cast (a disc has only the
// characters it defines; the editor's library copies canon ones in as data), canon story events,
// the knights and the scripted world results.
import { migrateDisc, DiscError } from './format.js';
import { buildCalendar } from '../engine/races.js';
import { num } from '../engine/expr.js';

export const DISC_PREFIX = 'disc:';

// Canon role speakers the common events (outings, training, the clinic…) talk through. A disc gets
// them unless it defines a character with the same id (to rename the Director, say).
export const BASE_ROLES = ['director', 'trainer', 'announcer', 'reporter', 'bartender', 'stranger', 'clerk', 'nurse'];

export function discPathId(disc) { return `${DISC_PREFIX}${disc.meta?.id}`; }

function isPlainObject(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

// Deep merge for config-like tables: objects merge key by key, everything else (arrays, numbers,
// functions) is replaced. Never mutates `a`.
export function deepMerge(a, b) {
  if (b === undefined) return a;
  if (!isPlainObject(a) || !isPlainObject(b)) return b;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = isPlainObject(v) && isPlainObject(a[k]) ? deepMerge(a[k], v) : v;
  return out;
}

const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

// A number, or { expr } evaluated against the game with the bond's numbers as names.
function bondFn(v) {
  if (v == null) return undefined;
  if (typeof v === 'number') return () => v;
  return (game, b) => num(v, game.ctx({ vars: { bond: b?.bond ?? 0, rivalry: b?.rivalry ?? 0, rstage: b?.rstage ?? 0, met: b?.met ? 1 : 0, romance: b?.romance ? 1 : 0 } }));
}

// Shift calendar-year keys (displayed years in the disc) back to the engine's internal years.
function shiftYears(obj, off) {
  if (!obj || !off) return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) out[/^\d{4}$/.test(k) ? String(Number(k) - off) : k] = v;
  return out;
}

function compileCast(disc, base, off) {
  const cast = {};
  const castAI = {};
  const noticeTable = {};
  const giftPrefs = {};
  const giftLines = {};
  const pr = disc.protagonist || {};
  const pid = pr.id || 'hero';
  for (const id of BASE_ROLES) if (base.cast[id]) cast[id] = { ...base.cast[id], noSocial: true };
  cast[pid] = { name: pr.name, short: pr.short || String(pr.name || '').toUpperCase(), color: pr.color || '#e8e8e8', house: pr.house, bio: pr.bio || '', noSocial: true };
  for (const [id, c0] of Object.entries(disc.cast || {})) {
    if (id === pid) throw new DiscError(`Character id "${id}" is the protagonist's id.`);
    const c = clone(c0);
    const { life, notice, gifts, giftLines: gl, tier, racer, ...profile } = c;
    const entry = { ...profile };
    entry.short ||= String(entry.name || id).toUpperCase();
    entry.color ||= '#dddddd';
    if (racer) {
      const r = { ...racer };
      if (r.cy != null && r.cy2002 == null) { r.cy2002 = r.cy; delete r.cy; }
      r.circuit = shiftYears(r.circuit || { default: 'JP' }, off);
      r.schedule = shiftYears(r.schedule || {}, off);
      if (r.retireAfter) r.retireAfter -= off;
      r.apt ||= { turf: 'A', dirt: 'D', sprint: 'C', mile: 'B', medium: 'B', long: 'C' };
      r.style ||= 'stalker';
      r.traits ||= [];
      entry.racer = r;
    }
    // Minor characters are speakers (and maybe world racers): no turns, no Socialize, no bonds window.
    if ((tier || 'minor') === 'minor') entry.noSocial = entry.noSocial ?? true;
    cast[id] = entry;
    if (tier === 'major') {
      const L = life || {};
      castAI[id] = {
        ...L,
        social: L.social ?? 1, train: L.train ?? 1, rest: L.rest ?? 0.5, out: L.out ?? 0.5,
        reach: bondFn(L.reach ?? { expr: 'met ? min(0.6, 0.2 + bond / 250) : 0' }),
        mailRate: bondFn(L.mailRate ?? { expr: 'met ? 0.05 + bond / 900 : 0' }),
        hesitate: bondFn(L.hesitate),
        partners: L.partners || {},
        decline: L.decline || {},
      };
      if (!L.hesitate) delete castAI[id].hesitate;
    }
    for (const [where, p] of Object.entries(notice || {})) (noticeTable[where] ||= {})[id] = p;
    if (gifts) giftPrefs[id] = gifts;
    if (gl) giftLines[id] = gl;
  }
  return { cast, castAI, noticeTable, giftPrefs, giftLines, pid };
}

function compileStats(disc, base) {
  const S = disc.stats || {};
  const stats = base.stats.map((st) => ({ ...st, ...(S[st.id] ? { name: S[st.id].name ?? st.name, short: S[st.id].short ?? st.short, desc: S[st.id].desc ?? st.desc } : {}) }));
  return {
    stats,
    statIds: stats.map((s) => s.id),
    statById: Object.fromEntries(stats.map((s) => [s.id, s])),
    gradeBands: S.gradeBands || base.gradeBands,
    apt: S.apt || base.apt,
  };
}

// The base calendar, minus `remove`, with `edit` applied per race, plus `add`. A canon race's
// `theme` (a canon character's song) is dropped unless the disc has that character.
function compileCalendar(disc, base, cast) {
  const C = disc.calendar || {};
  const remove = new Set(C.remove || []);
  const list = Object.values(base.calendar.byId).filter((r) => !remove.has(r.id)).map((r) => {
    const out = { ...r, ...(C.edit?.[r.id] || {}) };
    if (out.theme && !cast[out.theme]) delete out.theme;
    return out;
  });
  try { return buildCalendar([...list, ...(C.add || [])]); } catch (e) { throw new DiscError(e.message); }
}

// Program rules as data: { 1: { lines, items: [{ label, ok: 'expression' }] }, default: … }.
function compileGoals(disc, config) {
  const G = disc.goals || {};
  if (!G.program) return config;
  const rules = {};
  for (const [k, r] of Object.entries(G.program.rules || {})) rules[k] = { lines: r.lines || r.items.map((i) => i.label), items: r.items };
  return { ...config, programRules: { ...config.programRules, ...rules }, ...(G.program.years ? { programYears: G.program.years } : {}) };
}

// opts.assetUrl(path) → a playable URL for an `assets/…` path (the browser: blob URLs from the
// shelf). Without it, asset paths stay as they are.
export function compileDisc(disc0, base, opts = {}) {
  const assetUrl = opts.assetUrl || ((p) => p || null);
  const disc = migrateDisc(clone(disc0));
  const meta = disc.meta || {};
  if (!meta.id) throw new DiscError('The disc has no id.');
  const pathId = discPathId(disc);
  const off = disc.calendar?.startYear ? disc.calendar.startYear - base.config.startYear : 0;

  let config = deepMerge(base.config, disc.config || {});
  if (off) config = { ...config, yearOffset: off };
  config = compileGoals(disc, config);
  if (disc.goals?.winCondition === 'none' && config.world) config = { ...config, world: { ...config.world, summitEnds: false } };

  const { cast, castAI, noticeTable, giftPrefs, giftLines, pid } = compileCast(disc, base, off);
  const statsPart = compileStats(disc, base);

  const traits = { ...base.traits, ...(disc.traits || {}) };
  const houses = { ...base.houses, ...(disc.houses || {}) };
  const ancestorIndex = {};
  for (const h of Object.values(houses)) for (const a of h.ancestors || []) ancestorIndex[a.id] = a;
  const items = { ...base.items, ...(disc.shop?.items || {}) };

  const pr = disc.protagonist || {};
  const career = disc.career || {};
  const romance = disc.romance || {};
  const events = [];
  const add = (ev, extra = {}) => events.push({ path: pathId, ...ev, ...extra });
  for (const ev of disc.events || []) add(ev);
  const endings = (disc.endings || []).map((e) => ({ ...e }));

  const path = {
    id: pathId,
    disc: { id: meta.id, version: meta.version, title: meta.title, author: meta.author },
    name: pr.name,
    title: meta.subtitle || '',
    speaker: pid,
    house: pr.house || 'none',
    age: pr.age ?? 16,
    nationality: pr.nationality,
    warning: meta.warning || '',
    blurb: [].concat(meta.blurb || []),
    dossier: meta.dossier || [],
    start: {
      stats: { speed: 250, stamina: 250, strength: 250, willpower: 250, intelligence: 250, charisma: 200, ...(pr.start?.stats || {}) },
      roofs: { speed: 550, stamina: 550, strength: 550, willpower: 550, intelligence: 550, charisma: 500, ...(pr.start?.roofs || {}) },
      apt: { turf: 'A', dirt: 'D', sprint: 'C', mile: 'B', medium: 'A', long: 'B', ...(pr.start?.apt || {}) },
      style: pr.start?.style || 'stalker',
      traits: pr.start?.traits || [],
      m: { money: 20000, ...(pr.start?.m || {}) },
      bonds: pr.start?.bonds || {},
      flags: pr.start?.flags || {},
    },
    careerStart: pr.careerStart,
    // Bars: `name` in the disc is the engine's `label`.
    meters: Object.fromEntries(Object.entries(disc.meters || {}).map(([id, d]) => [id, { min: 0, max: 100, display: 'bar', start: 0, ...d, label: d.label ?? d.name ?? id }])),
    prologue: disc.opening?.prologue || [],
    events,
    endings,
    actions: disc.actions || [],
    dates: disc.dates || romance.dates || [],
    romances: romance.characters || {},
    rules: disc.logic || [],
    castLife: disc.castLife?.words || {},
    giftLines,
    inheritance: disc.inheritance?.sources ? { sources: disc.inheritance.sources } : undefined,
    // Career-level data the engine reads off the path (each optional; see DISC_FORMAT.md).
    ...pick(career, ['reactions', 'callHome', 'sendHome', 'hailOptions', 'hailStanding', 'innerVoice', 'mornings', 'eveningText',
      'milestones', 'diary', 'crises', 'refusals', 'relocation', 'socialGate', 'goneAfterRetire', 'summitTagline', 'epilogue', 'chatter']),
  };
  if (path.socialGate === undefined) path.socialGate = Object.fromEntries(Object.entries(cast).filter(([, c]) => c.socialGate).map(([id, c]) => [id, c.socialGate]));

  // Chatter lives on the cast entries (as buildContent does for canon).
  for (const [id, lines] of Object.entries(career.chatter || {})) if (cast[id]) cast[id].chatter = [...(cast[id].chatter || []), ...lines];

  const common = disc.world?.commonEvents === false ? base.events.filter((e) => e.id === 'generic.end') : base.events.filter((e) => !e.path);
  const all = [...common, ...events];
  for (const e of endings) all.push({ path: pathId, ...e, ending: true, when: undefined, at: undefined, trigger: undefined, pool: undefined });
  if (!all.some((e) => e.id === 'generic.end')) {
    const g = base.eventIndex['generic.end'];
    if (g) all.push(g);
  }
  const eventIndex = {};
  for (const ev of all) {
    if (eventIndex[ev.id]) throw new DiscError(`Two events share the id "${ev.id}".`);
    eventIndex[ev.id] = ev;
  }

  return {
    ...base,
    ...statsPart,
    config,
    traits,
    houses,
    houseScions: disc.world?.houseScions || {},
    ancestor: (id) => ancestorIndex[id],
    cast,
    castAI,
    startRel: disc.castLife?.startRel || {},
    noticeTable,
    noticeBoost: disc.castLife?.noticeBoost || {},
    giftPrefs,
    giftLines: {},
    items,
    sendHome: disc.shop?.sendHome || base.sendHome,
    romanceStages: romance.stages || base.romanceStages,
    knights: (disc.world?.knights || []).map((k) => ({ house: 'none', traits: [], ...k })),
    worldScript: disc.world?.script || [],
    calendar: compileCalendar(disc, base, cast),
    art: { ...base.art, ...(disc.art || {}) },
    records: discRecords(disc, pid, cast, assetUrl),
    events: all.filter((e) => !e.ending),
    eventIndex,
    paths: { [pathId]: path },
    pathList: [path],
    disc: { id: meta.id, version: meta.version, title: meta.title, author: meta.author, access: meta.access || 'open' },
  };
}

function pick(obj, keys) {
  const out = {};
  for (const k of keys) if (obj[k] !== undefined) out[k] = obj[k];
  return out;
}

// The record-wall entry for the disc (ui/recordwall.js reads world.records), plus one entry per
// character with a theme MP3 (`cast.<id>.theme`), so they join the race-music rule.
function discRecords(disc, pid, cast, assetUrl) {
  const out = { [discPathId(disc)]: discRecord(disc, pid, assetUrl) };
  for (const [id, c] of Object.entries(disc.cast || {})) if (c.theme && cast[id]) out[`theme:${id}`] = { cast: id, song: assetUrl(c.theme) };
  return out;
}

export function discRecord(disc, pid, assetUrl = (p) => p || null) {
  const r = disc.record || {};
  return {
    cast: pid,
    song: assetUrl(r.theme),
    sym: r.symbol || '◎',
    bg: r.sleeve || '#efede6',
    ink: r.ink || '#111111',
    label: r.label || [r.sleeve || '#efede6', r.ink || '#111111'],
    bio: disc.protagonist?.bio || '',
  };
}
