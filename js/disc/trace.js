// Problem tracing (2.0.3): where in the disc a checker error or warning comes from.
//
// traceIssue(issue, disc) → {
//   section, item   the editor section and sidebar item to open (null: none fits)
//   crumbs          the way there, as the editor names it: ['Goals', 'Year 1', 'Goal 2']
//   path            the spot in the disc's JSON, when it can be named: 'goals.program.rules.1.items[1]'
//   origin          what the problem was made from, when the disc didn't write it directly
//                   (a rule built from an objective, a game event the disc inherits…)
//   stage           which check found it, in words
//   focus           a box title (legend) on that page to scroll to and flash
// }
// The checker's `where` strings are the input; see js/disc/check.js and io.js for their shapes.
import { discPathId } from './compile.js';

export const STAGES = {
  format: 'Format check (the disc’s shape, before compiling)',
  compile: 'Compiling the disc into a world',
  content: 'Content check (every event, rule, condition and effect)',
  reach: 'Reach check (scenes nothing plays, flags nothing reads)',
  romance: 'Romance check',
  location: 'Location check',
};

const SECTION_NAMES = {
  meta: 'Disc', protagonist: 'Protagonist', cast: 'Characters', meters: 'Bars', config: 'Rules', stats: 'Stats',
  events: 'Events', endings: 'Endings', opening: 'Opening', calendar: 'Calendar & races', world: 'World',
  academies: 'Academies', houses: 'Houses & inheritance', goals: 'Goals', romance: 'Romance', shop: 'Shop & gifts',
  actions: 'Hub actions', logic: 'Logic', voices: 'Audio & voices', traits: 'Traits', advanced: 'Advanced',
  castLife: 'Cast life', career: 'Career',
};

export function traceIssue(issue, disc) {
  const where = String(issue?.where ?? '');
  const t = route(where, disc || {});
  const section = t.section || null;
  const crumbs = [section ? SECTION_NAMES[section] || section : 'Whole disc', ...(t.crumbs || [])];
  return {
    section, item: t.item ?? null, crumbs, path: t.path || null, origin: t.origin || null,
    stage: STAGES[issue?.stage] || null, focus: t.focus || null, where,
  };
}

const nameOf = (o, id) => o?.name || o?.title || o?.label || id;
const castName = (disc, id) => nameOf(disc.cast?.[id], id);
const idx = (list, id) => (list || []).findIndex((x) => x?.id === id);

function route(where, disc) {
  const pid = (() => { try { return discPathId(disc); } catch { return null; } })();
  const parts = where.split(' › ');
  const head = parts[0];
  const tail = parts.slice(1);
  let m;

  if (head === 'compile' || head === 'check') return {};
  if (/^(meta|disc)$/.test(head)) return { section: 'meta' };
  if (/^protagonist/.test(head)) return { section: 'protagonist', path: head.replace(/ /g, '.'), focus: head === 'protagonist.start' ? 'START' : null };

  // Characters.
  if ((m = /^cast[ .]([a-z0-9_]+)(?:[ .](.*))?$/.exec(head))) {
    const [, id, rest] = m;
    const sub = rest ? (/^racer|schedule/.test(rest) ? ['Racing', ...(/schedule\.(\S+)/.test(rest) ? [`Schedule ${/schedule\.(\S+)/.exec(rest)[1]}`] : [])] : [rest]) : [];
    return { section: 'cast', item: disc.cast?.[id] ? id : null, crumbs: [castName(disc, id), ...sub], path: `cast.${id}${rest ? `.${rest.replace(/ /g, '.')}` : ''}`, focus: sub[0] === 'Racing' ? 'RACING' : null };
  }
  if ((m = /^meter (\S+)/.exec(head))) return { section: 'meters', item: disc.meters?.[m[1]] ? m[1] : null, crumbs: [nameOf(disc.meters?.[m[1]], m[1])], path: `meters.${m[1]}` };
  if (head === 'meters') return { section: 'meters' };

  // Traits (and their parts).
  if ((m = /^trait (\S+)/.exec(head))) {
    const own = !!disc.traits?.[m[1]];
    const part = /^part (\d+)/.exec(tail[0] || '');
    return { section: 'traits', item: own ? m[1] : null, crumbs: [nameOf(disc.traits?.[m[1]], m[1]), ...tail.map(cap)], path: own ? `traits.${m[1]}${part ? `.parts[${part[1] - 1}]` : ''}` : null, origin: own ? null : 'One of the game’s traits' };
  }

  // Goals.
  if ((m = /^goals\.program\.rules\.([^[\s.]+)(?:\[(\d+)\])?/.exec(head))) {
    const year = m[1] === 'default' ? 'Any other year' : `Year ${m[1]}`;
    return { section: 'goals', crumbs: [year, ...(m[2] != null ? [`Goal ${+m[2] + 1}`] : [])], path: `goals.program.rules.${m[1]}.items${m[2] != null ? `[${m[2]}]` : ''}`, focus: year.toUpperCase() };
  }
  if ((m = /^goals\.objectives\.(\S+)/.exec(head))) return objective(disc, m[1]);
  if (/^goals/.test(head)) return { section: 'goals', path: 'goals' };

  // Rules: the disc's Logic, and rules the compiler makes from other sections.
  if ((m = /^path (\S+) rule (\S+)/.exec(head))) {
    const rid = m[2];
    let r;
    if ((r = /^objective\.(.+?)(\.due)?$/.exec(rid))) return { ...objective(disc, r[1], r[2] ? 'Deadline' : null), origin: `The rule the game makes from objective "${r[1]}"${r[2] ? ' (its deadline)' : ''}` };
    if ((r = /^couple\.([a-z0-9_]+)\.([a-z0-9_]+)/.exec(rid))) return { section: 'romance', crumbs: ['NPC couples', `${castName(disc, r[1])} & ${castName(disc, r[2])}`], path: 'romance.couples', focus: 'NPC COUPLES', origin: 'The rule the game makes from an NPC couple' };
    if ((r = /^trait\.(\S+)\.(\d+)$/.exec(rid))) return { section: 'traits', item: disc.traits?.[r[1]] ? r[1] : null, crumbs: [nameOf(disc.traits?.[r[1]], r[1]), `Part ${+r[2] + 1}`], path: `traits.${r[1]}.parts[${r[2]}]`, origin: 'The rule the game makes from a trait’s “when” part' };
    const i = idx(disc.logic, rid);
    return { section: 'logic', item: i >= 0 ? rid : null, crumbs: [rid], path: i >= 0 ? `logic[${i}]` : null, origin: i >= 0 ? null : 'A rule the disc doesn’t list in Logic' };
  }
  if ((m = /^path (\S+) inheritance (\S+)/.exec(head))) return { section: 'houses', crumbs: ['Inheritance', m[2]], path: 'inheritance.sources' };
  if ((m = /^path (\S+) action (\S+)/.exec(head)) || (pid && (m = new RegExp(`^${esc(pid)}\\.actions\\.(\\S+)`).exec(head)) && (m = [null, null, m[1]]))) {
    const i = idx(disc.actions, m[2]);
    return { section: 'actions', item: i >= 0 ? m[2] : null, crumbs: [nameOf(disc.actions?.[i], m[2])], path: i >= 0 ? `actions[${i}]` : null };
  }
  if ((m = /^path (\S+)$/.exec(head))) return { section: 'meta' };

  // Path-level data (`<pid>.something`).
  if (pid && (head === pid || head.startsWith(`${pid}.`))) {
    const rest = head.slice(pid.length + 1);
    if (!rest) return { section: 'endings', crumbs: [] };
    const [k, ...more] = rest.split('.');
    if (k === 'prologue') return { section: 'opening', crumbs: ['Chapters'], path: 'opening.prologue', focus: 'CHAPTERS' };
    if (k === 'romances') return { section: 'romance', crumbs: ['Who', ...(more[0] ? [castName(disc, more[0])] : [])], path: `romance.characters${more[0] ? `.${more[0]}` : ''}`, focus: 'WHO' };
    if (k === 'dates') return { section: 'romance', crumbs: ['Dates', more.join('.')], path: 'romance.dates', focus: 'DATES' };
    if (k === 'castLife') return { section: 'castLife', crumbs: more.length ? [castName(disc, more[0]), ...more.slice(1)] : [], path: `castLife.words${more.length ? `.${more.join('.')}` : ''}` };
    if (k === 'giftLines') return { section: 'shop', crumbs: ['Gift lines', ...(more[0] ? [castName(disc, more[0])] : [])], path: 'cast' };
    if (k === 'hailOptions') {
      const a = disc.academies?.[more[0]];
      return a ? { section: 'academies', item: more[0], crumbs: [nameOf(a, more[0]), 'Hailing option'], path: `academies.${more[0]}.hail`, focus: 'HAILING OPTION' } : { section: 'career', crumbs: ['hailOptions'], path: 'career.hailOptions' };
    }
    if (k === 'socialGate') return { section: 'cast', item: more[0] && disc.cast?.[more[0]] ? more[0] : null, crumbs: more[0] ? [castName(disc, more[0]), 'Social gate'] : ['Social gate'], path: more[0] ? `cast.${more[0]}.socialGate` : 'career.socialGate' };
    // reactions, chatter, diary, voice (innerVoice), crises, mornings, relocation…
    const ck = k.replace(/\[\d+\]$/, '') === 'voice' ? 'innerVoice' : k.replace(/\[\d+\]$/, '');
    return { section: 'career', crumbs: [ck, ...more], path: `career.${ck}${more.length ? `.${more.join('.')}` : ''}` };
  }

  // World, calendar, academies, rules.
  if ((m = /^race (\S+)/.exec(head))) {
    const i = idx(disc.calendar?.add, m[1]);
    return { section: 'calendar', crumbs: [i >= 0 ? `Your races: ${nameOf(disc.calendar.add[i], m[1])}` : `Race ${m[1]}`], path: i >= 0 ? `calendar.add[${i}]` : `calendar.edit.${m[1]}`, focus: i >= 0 ? 'YOUR RACES' : null };
  }
  if (head === 'WORLD_SCRIPT') return { section: 'world', crumbs: ['Scripted results'], path: 'world.script', focus: 'SCRIPTED RESULTS' };
  if (head.startsWith('world.location')) return { section: 'world', crumbs: ['Location'], path: 'world.location', focus: 'LOCATION' };
  if ((m = /^academy (\S+)/.exec(head))) return { section: 'academies', item: m[1], crumbs: [nameOf(disc.academies?.[m[1]], m[1])], path: `academies.${m[1]}` };
  if (head === 'academies') return { section: 'academies', path: 'academies' };
  if (head === 'config.qte') return { section: 'config', crumbs: ['Quicktime'], path: 'config.qte', origin: disc.config?.qte ? null : 'The game’s quicktime settings' };
  if (head === 'noticeBoost') return { section: 'castLife', crumbs: ['noticeBoost'], path: 'castLife.noticeBoost' };
  if ((m = /^romance\.couples\[(\d+)\]/.exec(head))) return { section: 'romance', crumbs: ['NPC couples', `Couple ${+m[1] + 1}`], path: `romance.couples[${m[1]}]`, focus: 'NPC COUPLES' };
  if ((m = /^romance (\S+)/.exec(head))) return { section: 'romance', crumbs: ['Who', castName(disc, m[1])], path: `romance.characters.${m[1]}`, focus: 'WHO' };
  if ((m = /^tactic (\S+)/.exec(head))) return { section: 'config', crumbs: [`Tactic ${m[1]}`], origin: 'The game’s race tactics' };
  if (head === 'events' || head === 'endings') return { section: head };

  // Events and endings by id (with › when, › choice N…).
  for (const sec of ['events', 'endings']) {
    const i = idx(disc[sec], head);
    if (i >= 0) {
      const ev = disc[sec][i];
      return { section: sec, item: head, crumbs: [ev.title ? `${ev.title} (${head})` : head, ...tail.map(cap)], path: `${sec}[${i}]${tail.length ? tailPath(tail) : ''}` };
    }
  }
  if (/^[a-z0-9_]+(\.[a-z0-9_-]+)+$/i.test(head)) return { crumbs: [head, ...tail.map(cap)], origin: 'One of the game’s own events that your disc inherits (World › Everyday scenes)' };
  return {};
}

function objective(disc, id, part = null) {
  const list = disc.goals?.objectives || [];
  const i = idx(list, id);
  return { section: 'goals', item: i >= 0 ? id : null, crumbs: [`Objective: ${list[i]?.label || id}`, ...(part ? [part] : [])], path: i >= 0 ? `goals.objectives[${i}]${part === 'Deadline' ? '.due' : ''}` : 'goals.objectives', focus: part === 'Deadline' ? 'DEADLINE' : 'OBJECTIVE' };
}

function tailPath(tail) {
  const out = [];
  for (const t of tail) {
    let m;
    if (t === 'when') out.push('.when');
    else if ((m = /^choice (\d+)/.exec(t))) out.push(` (choice ${m[1]})`);
    else if ((m = /^part (\d+)/.exec(t))) out.push(`.parts[${m[1] - 1}]`);
  }
  return out.join('');
}

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// One line for the CLI: "Goals › Year 1 › Goal 2  [goals.program.rules.1.items[1]] (made from …)".
export function traceLine(t) {
  return `${t.crumbs.join(' › ')}${t.path ? `  [${t.path}]` : ''}${t.origin ? `  (${t.origin})` : ''}`;
}
