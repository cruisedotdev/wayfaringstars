// Content registry: assembles every data module into the single object the engine reads.
// To add a new character path: create js/content/paths/<id>/index.js and register it in PATHS below.
import { CONFIG } from './config.js';
import { STATS, STAT_IDS, statById, STYLES, GRADE_BANDS, STANDING_BANDS, APT, APT_KEYS, DIST_NAMES, MOODS, CORE_METERS } from './stats.js';
import { ROMANCE_STAGES, MORNINGS, MILESTONES, EVENING_TEXT } from './life.js';
import { HOUSES, ancestorById } from './houses.js';
import { TRAITS } from './traits.js';
import { CAST, KNIGHTS, WORLD_SCRIPT, CHATTER } from './cast.js';
import { NAME_PARTS, HOUSE_SCIONS } from './names.js';
import { JRA_RACES, INTL_RACES } from './races_real.js';
import { AU_RACES } from './races_au.js';
import { RECORDS } from './records.js';
import { COMMON_EVENTS } from './events_common.js';
import { TACTICS } from './tactics.js';
import { ITEMS, NEWEST, GIFT_PREFS, GIFT_BOND, GIFT_LINES_DEFAULT, SEND_HOME } from './shop.js';
import { NOTICE_TABLE, NOTICE_BOOST, CAST_AI, START_REL, CAST_SEE_DEFAULT, CAST_ACT_DEFAULT } from './cast_ai.js';
import { DIFFICULTY } from './difficulty.js';
import { buildCalendar } from '../engine/races.js';

import eurekaLuft from './paths/eureka_luft/index.js';
import zugzwangKonig from './paths/zugzwang_konig/index.js';

// Playable paths, in menu order. `sealed` paths show in the menu as "coming later".
export const PATHS = [
  eurekaLuft,
  zugzwangKonig,
  { id: 'man_o_war', name: 'Man O’ War', title: 'Hydrogen Bomb', sealed: true, house: 'riddle' },
  { id: 'agnes_flight', name: 'Agnes Flight', title: 'Supersonic', sealed: true, house: 'agnes' },
  { id: 'black_caviar', name: 'Black Caviar', title: 'Iridescent Pearl', sealed: true, house: 'hunter_victorium' },
  { id: 'agnes_khan', name: 'Agnes Khan', title: 'Khanate of the Goddesses', sealed: true, house: 'agnes' },
];

export function buildContent() {
  for (const [id, lines] of Object.entries(CHATTER)) if (CAST[id]) CAST[id].chatter = lines.slice();
  // Paths can add idle lines (wins that echo, romance stages…); conditional ones are { when, text }.
  // (A path with scopedChatter keeps its lines to its own career: engine/game.js contentFor.)
  for (const p of PATHS) if (!p.scopedChatter) for (const [id, lines] of Object.entries(p.chatter || {})) if (CAST[id]) CAST[id].chatter = [...(CAST[id].chatter || []), ...lines];
  const calendar = buildCalendar([...JRA_RACES, ...AU_RACES, ...INTL_RACES]);
  const paths = Object.fromEntries(PATHS.filter((p) => !p.sealed).map((p) => [p.id, p]));
  // Cast-level social gates apply on every path unless the path overrides that character.
  const castGates = Object.fromEntries(Object.entries(CAST).filter(([, c]) => c.socialGate).map(([id, c]) => [id, c.socialGate]));
  for (const p of Object.values(paths)) p.socialGate = { ...castGates, ...(p.socialGate || {}) };
  const events = [...COMMON_EVENTS];
  for (const p of Object.values(paths)) {
    for (const ev of p.events || []) events.push({ path: p.id, ...ev });
    for (const e of p.endings || []) events.push({ path: p.id, ...e, ending: true, when: undefined, at: undefined, trigger: undefined, pool: undefined });
  }
  const eventIndex = {};
  for (const ev of events) {
    if (eventIndex[ev.id]) throw new Error(`Duplicate event id ${ev.id}`);
    eventIndex[ev.id] = ev;
  }
  return {
    config: CONFIG,
    // Easy / Standard / Dynamic (content/difficulty.js). Discs get the same table, unchanged.
    difficulty: DIFFICULTY,
    // Stats, grades, aptitudes, styles, moods, meters (content/stats.js).
    stats: STATS,
    statIds: STAT_IDS,
    statById,
    gradeBands: GRADE_BANDS,
    standingBands: STANDING_BANDS,
    apt: APT,
    aptKeys: APT_KEYS,
    distNames: DIST_NAMES,
    moods: MOODS,
    coreMeters: CORE_METERS,
    styles: STYLES,
    tactics: TACTICS,
    // Day-to-day tables (content/life.js).
    romanceStages: ROMANCE_STAGES,
    mornings: MORNINGS,
    milestones: MILESTONES,
    eveningText: EVENING_TEXT,
    houses: HOUSES,
    ancestor: ancestorById,
    // (+ any path's own traitDefs: König's round-three traits, after the shared ones.)
    traits: { ...TRAITS, ...Object.assign({}, ...PATHS.map((p) => p.traitDefs || {})) },
    cast: CAST,
    // Named world racers outside the cast (canon: the Königsstätten knights): house and traits default.
    knights: KNIGHTS.map((k) => ({ house: 'konigsstatten', traits: ['ironboots', 'doctrine'], ...k })),
    worldScript: WORLD_SCRIPT,
    nameParts: NAME_PARTS,
    houseScions: HOUSE_SCIONS,
    calendar,
    records: RECORDS,
    events: events.filter((e) => !e.ending),
    eventIndex,
    paths,
    pathList: PATHS,
    // Shop and gifts (content/shop.js).
    items: ITEMS,
    newest: NEWEST,
    giftPrefs: GIFT_PREFS,
    giftBond: GIFT_BOND,
    giftLinesDefault: GIFT_LINES_DEFAULT,
    sendHome: SEND_HOME,
    // The living cast's profiles (content/cast_ai.js).
    castAI: CAST_AI,
    startRel: START_REL,
    castSeeDefault: CAST_SEE_DEFAULT,
    castActDefault: CAST_ACT_DEFAULT,
    noticeTable: NOTICE_TABLE,
    noticeBoost: NOTICE_BOOST,
  };
}
