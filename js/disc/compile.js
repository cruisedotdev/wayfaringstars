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
import { buildCalendar, CIRCUITS } from '../engine/races.js';
import { turnDate } from '../engine/calendar.js';
import { num } from '../engine/expr.js';
import { partSentence, traitNames } from '../engine/traitparts.js';
import { describeCond } from '../engine/conditions.js';
import { TRIGGERS } from '../engine/rules.js';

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

function compileCast(disc, base, off, home = 'JP') {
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
      r.circuit = shiftYears(r.circuit || { default: home }, off);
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
function compileCalendar(disc, base, cast, home = 'JP') {
  const C = disc.calendar || {};
  const remove = new Set(C.remove || []);
  const list = Object.values(base.calendar.byId).filter((r) => !remove.has(r.id)).map((r) => {
    const out = { ...r, ...(C.edit?.[r.id] || {}) };
    if (out.theme && !cast[out.theme]) delete out.theme;
    return out;
  });
  try { return buildCalendar([...list, ...(C.add || [])], home); } catch (e) { throw new DiscError(e.message); }
}

// Where the career is based (2.0.3): the academy she attends, if it has a circuit, else
// world.location, else Japan. → config.home { circuit, country, region, courses } (null: Japan, as
// canon). Outside Japan the ranking tiers get local names unless the disc names them itself.
const TIER_NAMES = {
  EU: ['Home Circuit', 'Europe', 'Europe & Middle East'],
  US: ['Home Circuit', 'United States', 'The Americas & Pacific'],
  OC: ['Home Circuit', 'Oceania', 'Asia-Pacific'],
  AS: ['Home Circuit', 'Asia', 'Asia & Japan'],
};
export function discHome(disc) {
  const L = disc.world?.location || {};
  const school = Object.values(disc.academies || {}).find((a) => a?.attend && a.circuit);
  const circuit = school?.circuit || L.circuit || 'JP';
  if (circuit === 'JP' && !L.country && !L.region && !L.courses?.length) return null;
  return {
    circuit,
    country: (school?.circuit ? school.country : null) || L.country || TIER_NAMES[circuit]?.[1] || CIRCUITS[circuit] || circuit,
    region: L.region || null,
    courses: (L.courses || []).filter(Boolean),
  };
}
// The ladder's default names for a home (a tier the disc names itself keeps its name).
export function homeTierNames(home) {
  if (!home) return {};
  const local = home.circuit === 'JP' ? [null, null, null] : TIER_NAMES[home.circuit] || TIER_NAMES.EU;
  const out = { region: home.region || local[0], nation: home.circuit === 'JP' ? null : home.country || local[1], continent: local[2] };
  for (const k of Object.keys(out)) if (!out[k]) delete out[k];
  return out;
}
function compileHome(disc, config, home) {
  if (!home) return config;
  const names = homeTierNames(home);
  const own = disc.config?.tiers || [];
  return { ...config, home, tiers: config.tiers.map((t, i) => (!own[i]?.name && names[t.id] ? { ...t, name: names[t.id] } : t)) };
}

// Program rules as data: { 1: { lines, items: [{ label, ok: 'expression' }] }, default: … }.
function compileGoals(disc, config) {
  const G = disc.goals || {};
  if (!G.program) return config;
  const rules = {};
  for (const [k, r] of Object.entries(G.program.rules || {})) rules[k] = { lines: r.lines || r.items.map((i) => i.label), items: r.items };
  // With a `default`, the disc's rules are the whole set; without one, they replace canon's year by year.
  return { ...config, programRules: rules.default ? rules : { ...config.programRules, ...rules }, ...(G.program.years ? { programYears: G.program.years } : {}) };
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
  // Tier names merge one by one (the editor writes config.tiers[i].name; the ids stay the game's).
  if (disc.config?.tiers) config = { ...config, tiers: base.config.tiers.map((t, i) => ({ ...t, ...(disc.config.tiers[i] || disc.config.tiers[String(i)] || {}), id: t.id })) };
  if (off) config = { ...config, yearOffset: off };
  config = compileGoals(disc, config);
  const home = discHome(disc);
  config = compileHome(disc, config, home);
  const hc = home?.circuit || 'JP';
  if (disc.goals?.winCondition === 'none' && config.world) config = { ...config, world: { ...config.world, summitEnds: false } };

  const { cast, castAI, noticeTable, giftPrefs, giftLines, pid } = compileCast(disc, base, off, hc);
  const statsPart = compileStats(disc, base);

  const traits = { ...base.traits, ...(disc.traits || {}) };
  // Modular traits: a description from the parts when the author wrote none.
  const partTraits = Object.entries(disc.traits || {}).filter(([, t]) => t.parts?.length);
  if (partTraits.length) {
    const names = traitNames({ ...base, ...statsPart }, { meters: disc.meters || {}, triggers: TRIGGERS, describeCond });
    for (const [id, t] of partTraits) if (!t.desc) traits[id] = { ...t, desc: t.parts.map((p) => partSentence(p, names)).filter(Boolean).join(' ') };
  }
  const acad = compileAcademies(disc);
  const houses = { ...base.houses, ...acad.factions, ...(disc.houses || {}) };
  const ancestorIndex = {};
  for (const h of Object.values(houses)) for (const a of h.ancestors || []) ancestorIndex[a.id] = a;
  const items = { ...base.items, ...(disc.shop?.items || {}) };
  // The game's items a disc takes off sale: still defined (scenes can still give them), never sold.
  for (const id of disc.shop?.remove || []) if (items[id]) items[id] = { ...items[id], offSale: true };

  const pr = disc.protagonist || {};
  const career = disc.career || {};
  const romance = disc.romance || {};
  const events = [];
  const add = (ev, extra = {}) => events.push({ path: pathId, ...ev, ...extra });
  for (const ev of disc.events || []) add(ev);
  const creator = compileCreator(disc, base);
  if (creator) add(creator);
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
    prologue: creator ? (disc.opening.creator.at === 'end' ? [...(disc.opening?.prologue || []), creator.id] : [creator.id, ...(disc.opening?.prologue || [])]) : disc.opening?.prologue || [],
    events,
    endings,
    actions: disc.actions || [],
    dates: disc.dates || romance.dates || [],
    romances: romance.characters || {},
    rules: [...(disc.logic || []), ...coupleRules(romance.couples), ...objectiveRules(disc.goals?.objectives), ...traitRules(disc.traits)],
    objectives: (disc.goals?.objectives || []).filter((o) => o.id && o.label).map((o) => {
      const due = objectiveDue(o);
      return { id: o.id, label: o.label, desc: o.desc, hidden: !!o.hidden, ...(due ? { due, dueLabel: `${turnDate(due.turn).label}, year ${due.year}` } : {}) };
    }),
    school: acad.school,
    components: (disc.advanced || []).filter((c) => c && c.code),
    castLife: disc.castLife?.words || {},
    giftLines,
    inheritance: disc.inheritance?.sources ? { sources: disc.inheritance.sources } : undefined,
    // Career-level data the engine reads off the path (each optional; see DISC_FORMAT.md).
    hailOptions: [...(career.hailOptions || []), ...acad.hailOptions],
    ...pick(career, ['reactions', 'callHome', 'sendHome', 'hailStanding', 'innerVoice', 'mornings', 'eveningText',
      'milestones', 'diary', 'crises', 'refusals', 'relocation', 'socialGate', 'goneAfterRetire', 'summitTagline', 'epilogue', 'chatter']),
    // `<3 caption` lines play the heartbeat quicktime (engine/heart.js): each missed beat stress +2
    // (six at most), every beat clean stress −1. Only where a scene writes one.
    heart: { miss: { stress: 2 }, missCap: 6, clean: { stress: -1 } },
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
    ...(partTraits.length ? { traitParts: true } : {}),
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
    calendar: compileCalendar(disc, base, cast, hc),
    voices: compileVoices(disc, pid),
    records: discRecords(disc, pid, cast, assetUrl),
    events: all.filter((e) => !e.ending),
    eventIndex,
    paths: { [pathId]: path },
    pathList: [path],
    disc: { id: meta.id, version: meta.version, title: meta.title, author: meta.author, access: meta.access || 'open' },
  };
}

// Academies (PLAN §1): one can be the school she attends (it stands where Tracen does: the hailing
// option, the alumna tag, the school's inheritance), any can be a hailing option, and any can be a
// house-like faction (colours, motto, ancestors), compiled into a house with the academy's id.
function compileAcademies(disc) {
  const out = { school: undefined, hailOptions: [], factions: {} };
  for (const [id, a] of Object.entries(disc.academies || {})) {
    if (!a || !a.name) continue;
    const short = a.short || a.name;
    const hasAncestors = (a.faction?.ancestors || []).length > 0;
    if (a.attend && !out.school) {
      out.school = { id, name: a.name, short, place: a.place, hailText: a.hail?.text, hailHint: a.hail?.hint, inherit: hasAncestors ? a.faction.ancestors[0].id : undefined };
    } else if (a.hail?.on) {
      out.hailOptions.push({
        id: `academy:${id}`, hail: a.hail.like || 'free',
        text: a.hail.text || `Hail ${short} and run under its name.`, hint: a.hail.hint || '',
        req: a.hail.req, do: a.hail.do, tag: `${short} Racer`, name: a.name,
      });
    }
    if (a.faction?.on) {
      out.factions[id] = {
        name: a.name, short, country: a.faction.country || '', tier: a.faction.tier ?? 2,
        colors: a.faction.colors || '', motto: a.faction.motto || '', desc: a.faction.desc || a.desc || '',
        ancestors: a.faction.ancestors || [],
      };
    }
  }
  return out;
}

// NPC × NPC couples (PLAN §1): each pair's fate is rolled once, on the first turn: flag
// `couple.<a>.<b>.together` or `couple.<a>.<b>.apart`. Scenes push or break them by setting the flags.
export function coupleFlag(c) { return `couple.${c.a}.${c.b}`; }
function coupleRules(couples) {
  const out = [];
  for (const c of couples || []) {
    if (!c?.a || !c?.b) continue;
    const f = coupleFlag(c);
    const p = Math.max(0, Math.min(1, Number(c.chance ?? 0.5)));
    out.push(
      { id: `${f}.roll`, trigger: 'turnStart', once: true, quiet: true, priority: 1000,
        when: { all: [{ notFlag: `${f}.together` }, { notFlag: `${f}.apart` }, { expr: `random() < ${p}` }] }, do: { flags: { [`${f}.together`]: true } } },
      { id: `${f}.else`, trigger: 'turnStart', once: true, quiet: true, priority: 999,
        when: { all: [{ notFlag: `${f}.together` }, { notFlag: `${f}.apart` }] }, do: { flags: { [`${f}.apart`]: true } } });
  }
  return out;
}

// Career objectives (PLAN §1 Goals): shown to the player in the hub; when one's condition holds at
// the end of a turn it's marked done (flag `objective.<id>`), its reward applies, and it may end
// the career with an ending.
// Modular traits' `when` parts → rules: the moment, while she has the trait, the part's condition,
// then its chance (rolled last, so a part that can't apply never spends a roll). The cue is the note.
function traitRules(traits = {}) {
  const out = [];
  for (const [tid, t] of Object.entries(traits)) {
    (t.parts || []).forEach((p, i) => {
      if (p.kind !== 'when' || !p.on) return;
      const all = [{ trait: tid }];
      if (p.if) all.push(p.if);
      if (p.chance != null && Number(p.chance) < 100) all.push({ chance: Math.max(0, Number(p.chance)) / 100 });
      out.push({ id: `trait.${tid}.${i}`, trigger: p.on, when: { all }, do: p.do || {}, ...(p.cue ? { note: p.cue } : {}), ...(p.once ? { once: true } : {}), ...(p.cooldown ? { cooldown: Number(p.cooldown) } : {}) });
    });
  }
  return out;
}

// An objective is met when its `when` holds and, with a `race`, she finished that race in `place`
// or better (1, the default: won it). With `due` ({ year: career year, turn: 0–23 }) it has a
// deadline: not met by the end of that turn, it fails (flag `objective.<id>.failed`) and may end
// the career with `failEnding`.
export function objectiveCond(o) {
  const parts = [];
  if (o.when && !(typeof o.when === 'object' && !Array.isArray(o.when) && !Object.keys(o.when).length)) parts.push(o.when);
  if (o.race) parts.push({ raceResult: o.race, lte: Math.max(1, Number(o.place) || 1) });
  return parts.length ? parts : null;
}
function objectiveDue(o) {
  const d = o.due;
  if (!d || d.turn == null || d.turn === '') return null;
  const turn = Math.max(0, Math.min(23, Number(d.turn)));
  const year = Math.max(1, Number(d.year) || 1);
  return { year, turn };
}
function objectiveRules(objs) {
  const out = [];
  for (const o of objs || []) {
    const cond = o?.id ? objectiveCond(o) : null;
    if (!cond) continue;
    const due = objectiveDue(o);
    out.push({
      id: `objective.${o.id}`, trigger: 'turnEnd', once: true,
      when: { all: [...(due ? [{ notFlag: `objective.${o.id}.failed` }] : []), ...cond] },
      do: { ...(o.reward || {}), flags: { ...(o.reward?.flags || {}), [`objective.${o.id}`]: true }, ...(o.ending ? { ending: o.ending } : {}) },
      note: `Objective done: ${o.label || o.id}.`,
    });
    if (due) out.push({
      id: `objective.${o.id}.due`, trigger: 'turnEnd', once: true,
      when: { all: [{ notFlag: `objective.${o.id}` }, { any: [{ careerYear: { gt: due.year } }, { all: [{ careerYear: due.year }, { turn: { gte: due.turn } }] }] }] },
      do: { flags: { [`objective.${o.id}.failed`]: true }, ...(o.failEnding ? { ending: o.failEnding } : {}) },
      note: `Objective missed: ${o.label || o.id}.`,
    });
  }
  return out;
}

// The optional character-creator step (PLAN §5.2 Opening): a generated prologue scene where the
// player picks a running style, one trait from a list, and spends stat points in steps.
function compileCreator(disc, base) {
  const c = disc.opening?.creator;
  if (!c?.on) return null;
  const beats = [];
  if (c.intro) beats.push(...[].concat(c.intro));
  const styles = (c.styles || []).filter((id) => base.styles[id]);
  if (styles.length) beats.push({ prompt: c.stylePrompt || 'How do you run?', choice: styles.map((id) => ({ text: base.styles[id].name || id, do: { style: id }, hint: base.styles[id].desc })) });
  const traits = { ...base.traits, ...(disc.traits || {}) };
  const tl = (c.traits || []).filter((id) => traits[id]);
  if (tl.length) beats.push({ prompt: c.traitPrompt || 'Pick one.', choice: tl.map((id) => ({ text: traits[id].name || id, hint: traits[id].desc, do: { traits: { add: [id] } } })) });
  const statList = (c.stats || base.stats.map((s) => s.id)).filter((id) => base.stats.some((s) => s.id === id));
  const names = Object.fromEntries(base.stats.map((s) => [s.id, disc.stats?.[s.id]?.name || s.name]));
  for (let i = 0; i < (c.points || 0); i++) {
    beats.push({ prompt: `${c.pointsPrompt || 'Where does the work go?'} (${i + 1} of ${c.points})`, choice: statList.map((id) => ({ text: `${names[id]} +${c.step || 20}`, do: { stats: { [id]: c.step || 20 }, roofs: { [id]: c.step || 20 } } })) });
  }
  if (!beats.length) return null;
  return { id: 'disc.creator', title: c.title || 'WHO YOU ARE', sub: c.sub || '', card: true, beats };
}

// Voice ticks (PLAN §1 Media): cast.<id>.voice and protagonist.voice, the ui/sfx.js VOICES shape.
function compileVoices(disc, pid) {
  const out = {};
  for (const [id, c] of Object.entries(disc.cast || {})) if (c.voice) out[id] = c.voice;
  if (disc.protagonist?.voice) out[pid] = disc.protagonist.voice;
  return out;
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
