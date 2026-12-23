// PATH: Zugzwang König — "The New Age King of Europe" (v2.1.3; docs/konig/PLAN.md).
// Heiress of Königsstätten Bayern, World No.1 from the first day, Seat 1 of the Star Exchange
// Program. The racing is the easy part. The career is the committee: eight houses that have to be
// kept on side (committee.js), a mother who dies in her second year, a sister who was pushed down
// the stairs, the girl who did it, and the war it can all turn into.
//
// The machinery is in mech.js and committee.js; the words in the other files of this folder.
import * as C from './committee.js';
import * as M from './mech.js';
import { PROLOGUE } from './prologue.js';
import { ENDINGS } from './endings.js';
import { warMapView } from './warmap.js';
import year1 from './year1.js';
import mother from './mother.js';
import houses, { BUSINESS } from './houses_text.js';
import luft from './luft.js';
import zange from './zange.js';
import romance from './romance.js';
import cohort from './cohort.js';
import life from './life.js';
import war from './war.js';
import post from './post.js';
import venusCalls from './venus_calls.js';
import warWorld from './war_world.js';
import { FEATURES } from './features/index.js';
import { warActions } from './features/war_council.js';
import { applyEffects } from '../../../engine/effects.js';
import { fmtMoney } from '../../../engine/util.js';
import { SeededRNG } from '../../../engine/rng.js';

// The House Business scene (mech.js businessBeats), built from the live state when it plays.
const BUSINESS_EVENT = {
  id: 'konig.business', title: 'HOUSE BUSINESS', sub: 'Königsstätten Bayern', card: false,
  beats: [(ctx) => M.businessBeats(ctx.game, BUSINESS)],
};

const PARTS = [year1, mother, houses, luft, zange, romance, cohort, life, war, post, venusCalls, warWorld, ...FEATURES];
// Round three's feature modules (features/index.js): hooks run before mech.js's own, quietly.
const featureHook = (name, main) => (game, ...a) => {
  for (const f of FEATURES) {
    const e = f.hooks?.[name]?.(game, ...a);
    if (e) applyEffects(e, game.ctx());
  }
  return main ? main(game, ...a) : null;
};
const all = (key) => PARTS.flatMap((p) => p[key] || []);
// castLife / giftLines / chatter: per character, arrays concatenated.
function mergeById(key) {
  const out = {};
  for (const p of PARTS) {
    for (const [id, v] of Object.entries(p[key] || {})) {
      if (Array.isArray(v)) { out[id] = [...(out[id] || []), ...v]; continue; }
      const o = (out[id] ||= {});
      for (const [k, x] of Object.entries(v)) {
        if (Array.isArray(x)) o[k] = [...(o[k] || []), ...x];
        else if (x && typeof x === 'object') o[k] = mergeLines(o[k], x);
        else o[k] = x;
      }
    }
  }
  return out;
}
function mergeLines(a = {}, b) {
  const o = { ...a };
  for (const [k, x] of Object.entries(b)) o[k] = Array.isArray(x) ? [...(o[k] || []), ...x] : (x && typeof x === 'object' ? mergeLines(o[k], x) : x);
  return o;
}
const firstOf = (key) => PARTS.find((p) => p[key])?.[key];

// Her 2001: the junior year in Germany before the Program (so she's debuted, with wins).
const Y2001 = (turn, raceId, name, grade, distance, surface = 'turf') => ({ abs: turn - 24, cy: 1, year: 2001, turn, phase: 'pre', raceId, name, grade, intl: true, course: 'Germany', distance, surface, place: 1, field: 10, cast: {}, scalps: [], newScalps: [] });

// Venus comes to Japan for most of the big races while König is there (PLAN §1, 107).
const VENUS_JP = ['takarazuka-kinen', 'tenno-sho-autumn', 'japan-cup', 'arima-kinen', 'tenno-sho-spring', 'eclipse-memorial'];

export default {
  id: 'zugzwang_konig',
  name: 'Zugzwang König',
  title: 'The New Age King of Europe',
  speaker: 'konig',
  house: 'konigsstatten',
  age: 17,
  nationality: 'German',
  warning: 'This path depicts grief, family abuse, violence, alcohol and gambling, political violence and war, and has strong language.',
  blurb: [
    'Zugzwang König is the heiress of Königsstätten Bayern, the strictest racing house in Europe, and the fastest runner in the world.',
    'Nine houses run Königsstätten, and hers is the one at the top. The other eight have to be kept happy, all of them, all the time, and one day soon that’s going to be her job.',
    'Win everything. Keep the houses. Find out who pushed your sister.',
  ],
  dossier: [
    ['House', 'Königsstätten Bayern (heiress)'],
    ['Standing', 'World No.1'],
    ['Inheritance', 'Blood of König Brecher'],
    ['Strengths', 'Medium–Long, Turf'],
    ['Burden', 'The committee'],
    ['Endings', String(ENDINGS.length)],
  ],

  // War ambience (ui/score.js): from the war's first turn to its last, looped at 80% and muffled, as
  // if from the next room, under the racers' themes rather than over them.
  ambience: (g) => (C.atWar(g) ? 'assets/soundtracks/FourthFrancoGermanWar.mp3' : null),
  ambienceVol: 0.8,
  ambienceMuffle: 700,

  start: {
    careerYear: 2,
    stats: { speed: 735, stamina: 725, strength: 720, willpower: 760, intelligence: 715, charisma: 580 },
    roofs: { speed: 900, stamina: 900, strength: 890, willpower: 920, intelligence: 890, charisma: 820 },
    apt: { turf: 'A', dirt: 'C', sprint: 'D', mile: 'B', medium: 'A', long: 'A' },
    style: 'front',
    traits: ['ironboots', 'doctrine'],
    m: { money: 1200000, standing: 60, renown: 6500 },
    bonds: {
      linder: { met: true, bond: 50, rivalry: 0 },
      luft: { met: true, bond: 45, rivalry: 10 },
      venus: { met: true, bond: 5, rivalry: 30 },
    },
    flags: { worldNo1: true },
    career: {
      debuted: true, tier: 3, marks: [50, 20, 10, 5, 3, 2],
      races: [
        Y2001(16, 'konigsstatten-junior-trial', 'Königsstätten Junior Trial', 'OP', 1600),
        Y2001(19, 'preis-des-winterfavoriten', 'Preis des Winterfavoriten', 'G3', 1600),
        Y2001(21, 'konigsstatten-herbstpreis', 'Königsstätten Herbstpreis', 'OP', 2000),
      ],
    },
  },
  // Trains like anyone (PLAN §4, 115; it was ×1.15), and House Linder, pleased, makes it easier.
  trainMult: (game) => (C.boon(game, 'linder') ? 1.1 : 1),
  // Stronger fields in her races (PLAN §4, 115), × on top of the difficulty's rivals: they catch
  // up with her year by year.
  rivalScale: (game) => ({ 2002: 1, 2003: 1.02, 2004: 1.03 }[game.state.time.year] ?? 1.04),
  // The heartbeat (engine/heart.js; PLAN §4, 124–126).
  heart: {
    meter: 'pressure', miss: { pressure: 1, stress: 2 }, missCap: 6, clean: { pressure: -1, stress: -1 },
    window: 4, max: 1, thresholds: [50, 75], highAt: 60, highChance: 0.15,
    // How often the ambient ones come, by Pressure (PLAN §5, 146): 2.2× at 80+, less when calm.
    rate: (lv) => (lv >= 0.8 ? 2.2 : lv >= 0.5 ? 1 : lv >= 0.25 ? 0.7 : 0.45),
    calm: (game) => game.state.traits.includes('k_coldblood'),
    off: (game) => game.state.traits.includes('k_hollow'),
    raceBefore: (game, race) => race.grade === 'G1' || C.goalsThisYear(game).some((g) => g.race === race.id && !g.status),
    // Over the blurred box, before the first one ever (the yard, in the prologue).
    intro: ['My heart races.', 'My mother always told me to still myself.', 'It’s what makes a good woman. One who has strength.', 'My nervousness is not to be shown.'],
    captions: { race: 'You can hear your heart over the crowd.', threshold: 'You can hear your own heart.', high: 'Your heart won’t settle.' },
  },
  // The chess read before a G1 or a house race: a chess puzzle (engine/chess.js; features/chess.js).
  chess: firstOf('chess'),
  // Pressure makes the room harder (PLAN §4, 122): Charisma and Intelligence checks.
  checkPenalty(game, c) {
    let pen = 0;
    const why = [];
    for (const f of FEATURES) {
      const r = f.checkPenalty?.(game, c);
      if (r?.pen) { pen += r.pen; if (r.why) why.push(r.why); }
    }
    const p = game.state.m.pressure ?? 0;
    if (c.stat === 'charisma' || c.stat === 'intelligence') {
      if (p >= 75) { pen += 90; why.push('pressure'); } else if (p >= 50) { pen += 45; why.push('pressure'); }
    }
    return pen ? { pen, why: why.join(', ') } : null;
  },
  // She's already No.1: a standing floor like her NPC self's, dented by big losses.
  playerStar: { floor: 1500 },
  noProgramReview: true,
  noRetire: true,
  hideVices: true,
  drinkOptionAt: 0,
  hideActions: ['work'],
  // Sleepless (features/traits.js): some days, one more action.
  extraAction: (game) => FEATURES.some((f) => f.extraAction?.(game)),
  extraActionText: 'You’re not tired. One more action today.',
  scopedChatter: true,
  // Shared events written for Lüft's life (her ears, Hisame, the stairs from below); discs keep them.
  skipShared: ['out.shrine', 'out.library', 'out.arcade', 'train.trainer', 'rest.nightmare'],

  // Her career's version of the shared cast (engine/game.js contentFor).
  content: {
    // König-voiced romance stage names (romance.js); the shared ones are Lüft's.
    romanceStages: () => romance.romanceStages,
    cast: {
      // Lüft races in the world here: Seat 7, rising (PLAN §1, 108).
      luft: {
        racer: {
          cy2002: 1,
          peak: { speed: 945, stamina: 935, strength: 900, willpower: 920, intelligence: 935, charisma: 720 },
          apt: { turf: 'A', dirt: 'D', sprint: 'D', mile: 'B', medium: 'A', long: 'B' },
          style: 'stalker', traits: [],
          circuit: { default: 'JP' },
          schedule: {
            // Late starter: no graded race in 2002; graded wins in 2003 (the attack costs her autumn);
            // a G1 and the world's top 30 by the end of 2004.
            2002: ['tokyo-sports-hai-nisai-stakes'],
            2003: ['yayoi-sho', 'satsuki-sho', 'kyoto-shimbun-hai', 'kobe-shimbun-hai', 'kikuka-sho'],
            2004: ['kyoto-kinen', 'sankei-osaka-hai', 'meguro-kinen', 'takarazuka-kinen', 'sapporo-kinen', 'mainichi-okan', 'tenno-sho-autumn', 'arima-kinen'],
            auto: 0.35,
          },
        },
      },
      venus: { noSocial: false },
      // Parcae (features/parcae.js): Socialize only (no evenings, no training), at Tracen and, once
      // he's followed her, on the house's computer in Bavaria.
      parcae: { noSocial: false, loner: true },
      zange: { loner: { unless: { flag: 'zWithKonig' } } },
    },
    castAI: {
      luft: {
        social: 1, train: 2.5, rest: 0.8, out: 1,
        reach: (game, b) => (b.met && b.bond >= 45 && !game.state.flags.luftShutOut ? Math.min(0.4, 0.1 + (b.bond - 45) / 150) : 0),
        partners: { khan: 3, flora: 1.5, flight: 1, linder: 0.5 },
        mailRate: (game, b) => (b.bond >= 50 ? 0.04 + (b.bond - 50) / 500 : 0),
        decline: { bond: { luft: -1 } },
        peek: 'Socialize',
      },
      // Khan is Lüft's roommate, not König's: a neighbour who comes by once she likes you.
      khan: {
        reach: (game, b) => (b.met && b.bond >= 40 ? Math.min(0.35, 0.06 + (b.bond - 40) / 150) : b.met ? 0.03 : 0),
        mailRate: (game, b) => (b.met && b.bond >= 40 ? 0.03 + (b.bond - 40) / 600 : 0.005),
      },
      // Man O' War: König wins nearly every week, so news alone can't keep her at the door.
      manowar: {
        reach: (game) => { const f = game.state.flags; return f.mowDropped ? 0 : f.mowFriend ? 0.3 : (f.mowNews || 0) >= 1 ? 0.3 : 0.14; },
        mailRate: (game) => { const f = game.state.flags; return f.mowDropped ? 0.02 : 0.04 + (f.mowFriend ? 0.05 : 0) + ((f.mowNews || 0) >= 1 ? 0.06 : 0); },
      },
      venus: {
        social: 0.4, train: 2, rest: 0.5, out: 0.5,
        reach: () => 0,
        partners: {},
        mailRate: (game, b) => (b.bond >= 30 ? 0.05 + b.bond / 800 : 0.01),
        decline: {},
        peek: 'Writes',
      },
    },
    // Who catches König drinking (engine/vice.js), by where.
    noticeTable: {
      room: { caviar: 0.6 },
      machine: { caviar: 0.15, manowar: 0.12, linder: 0.05 },
      bar: { manowar: 0.15, linder: 0.06 },
      race: { linder: 0.4, caviar: 0.2 },
      hungover: {},
    },
    startRel: { 'khan:luft': 10, 'flora:luft': 25, 'caviar:luft': 5, 'luft:manowar': 0 },
    // The world's fixed results, rewritten for her career: Lüft's two big days.
    worldScript: (base) => [
      ...base.filter((x) => !x.order.includes('konig')),
      { year: 2003, race: 'kyoto-shimbun-hai', order: ['luft'], note: 'Eureka Lüft, Seat 7, wins her first graded race.' },
      { year: 2004, race: 'queen-elizabeth-ii-commemorative-cup', order: ['luft'], note: 'Eureka Lüft’s first G1.' },
    ],
  },
  castTravels(game, id, race) {
    const s = game.state;
    if (id !== 'venus' || s.time.year > 2004 || !VENUS_JP.includes(race.id)) return false;
    return new SeededRNG(`venus-jp-${s.seed}-${s.time.year}-${race.id}`).next() < 0.75;
  },
  castWantsRace(game, id, race) {
    const f = game.state.flags;
    if (id === 'luft' && game.state.time.year >= 2005) {
      if (race.id === 'konigsstatten-kronungsrennen') return f.luftEnd === 'crown' || f.luftEnd === 'home';
      if (f.luftHail === 'house') return ['grosser-preis-von-baden', 'bayerisches-zuchtrennen', 'king-george-vi-and-queen-elizabeth-stakes'].includes(race.id);
    }
    // Zange races when König sends her: now and then, in the big races on her circuit.
    if (id === 'zange') return !!(f.zWithKonig && f.zSentRacing && ['G1', 'G2'].includes(race.grade) && new SeededRNG(`zr-${game.state.seed}-${game.state.time.year}-${race.id}`).next() < 0.3);
    return null;
  },
  circuitFor(game, id) {
    const f = game.state.flags;
    const y = game.state.time.year;
    if (id === 'luft' && y >= 2005 && f.luftHail === 'house') return 'EU';
    if (id === 'khan' && y >= 2005 && f.khanWithLuft === 'house') return 'EU';
    if (id === 'caviar' && y >= 2005 && f.partner === 'caviar') return 'EU';
    if (id === 'zange') return game.state.time.phase === 'post' ? 'EU' : 'JP';
    return null;
  },
  retireYear(game, id) {
    if (id === 'caviar' && game.state.flags.partner === 'caviar') return null;
    return undefined;
  },
  goneAfterRetire: ['flora', 'caviar'],

  meters: {
    honor: { label: 'Honor', min: 0, max: 100, display: 'bar', start: 60, desc: 'Your name in the house. Under 50: house gains −15%. Under 30: −30%.' },
    worth: { label: 'Self-worth', min: 0, max: 100, display: 'band', start: 82, onDrop: { pressure: 2 }, gainCurve: { per: 100, floor: 0.2 },
      bands: [[0, 'Hollow'], [15, 'Low'], [30, 'Shaky'], [45, 'Steady'], [60, 'Sure'], [75, 'Proud']],
      desc: 'Under 30, wins don’t raise it. Each point lost: Pressure +2.' },
    pressure: { label: 'Pressure', min: 0, max: 100, display: 'bar', start: 0, danger: true, desc: 'At 100 you break. Rises with unhappy houses, the chair, losses and lost votes. 50+: races and business worse. 75+: much worse. Wins, rest, quiet and the people you love ease it.' },
    treasury: { label: 'Treasury', min: -500, max: 99999, display: 'value', unit: '€', k: true, start: 600, show: { flag: 'head' }, danger: true, desc: 'In thousands of euros. Dues come in monthly. Projects, the war and Zange go out.' },
    front: { label: 'Front', min: 0, max: 100, display: 'bar', start: 50, show: { flag: 'warOn' }, desc: '0 is a French victory, 100 a German one.' },
    ...C.houseMeters(),
  },
  // Low Honor: the houses are harder to please.
  gainScale(game, k) {
    if (!k.startsWith('h') || !C.HOUSES.some((h) => h.meter === k)) return 1;
    const hon = game.state.m.honor ?? 60;
    return hon < 30 ? 0.7 : hon < 50 ? 0.85 : 1;
  },

  // Blood: the house's ancestors, as strong as House Geriat (the archives) lets them be.
  inheritance: {
    sources: (game) => {
      const g = game.state.m.hGeriat ?? 35;
      const st = Math.round((0.3 + g / 250) * 100) / 100;
      return ['konig_brecher', 'konig_der_herzen', 'zwischenzug', 'spiesskonig'].map((id) => ({ id, strength: st }));
    },
  },

  rules: [
    // Pressure (Lüft's Fracture, renamed; PLAN §1, 35; the creep is mech.js turnEnd, PLAN §4, 121).
    // It only eases on its own when she's calm.
    { id: 'konig.pressure.heal', trigger: 'turnEnd', quiet: true, when: { all: [{ meter: 'pressure', gt: 0 }, { meter: 'pressure', lt: 100 }, { meter: 'stress', lt: 20 }] }, do: { m: { pressure: -1 } } },
    { id: 'konig.pressure.breaking', trigger: 'turnEnd', quiet: true, when: { meter: 'stress', gte: 80 }, do: { m: { pressure: 3 } } },
    { id: 'konig.pressure.strained', trigger: 'turnEnd', quiet: true, when: { meter: 'stress', gte: 60, lt: 80 }, do: { m: { pressure: 1 } } },
    { id: 'konig.pressure.trainFail', trigger: 'trainFail', do: { m: { pressure: { expr: 'injured ? 9 : 5' } } } },
    // The spikes (PLAN §4, 121): the worst days of the career land on Pressure, after the scene. A
    // spike alone never takes it past 85 (M.spike): what breaks her is what she does after.
    ...[['konig.mother.death', 12], ['konig.zange.attack', 8], ['konig.mother.coronation', 6], ['konig.war.strasbourg', 15], ['konig.war.recall', 8], ['konig.zange.admit', 8]]
      .map(([ev, n]) => ({ id: `konig.pressure.spike.${ev.split('.').slice(1).join('.')}`, trigger: 'turnEnd', once: true, quiet: true, when: { seen: ev }, do: { fn: M.spike(n) } })),
    // Lüft at graduation (read before the hailing).
    { id: 'konig.luft.verdict', trigger: 'yearEnd', quiet: true, when: { all: [{ phase: 'program' }, { programYear: 3 }] }, do: { fn: (ctx) => { M.luftVerdict(ctx.game); } } },
    // …and the scene for it, after the graduation (luft.js konig.luft.verdict).
    { id: 'konig.luft.verdictScene', trigger: 'graduation', play: 'konig.luft.verdict' },
    // The year's minimum.
    { id: 'konig.yearMin', trigger: 'yearEnd', quiet: true, do: { fn: (ctx) => { M.yearEndCheck(ctx.game); } } },
    // Anything that ends the career, last thing every turn.
    ...all('rules'),
    { id: 'konig.endChecks', trigger: 'turnEnd', quiet: true, do: { fn: (ctx) => { M.endChecks(ctx.game); } } },
  ],

  hooks: {
    raceResult: featureHook('raceResult', M.raceResult),
    turnStart: featureHook('turnStart', M.turnStart),
    turnEnd: featureHook('turnEnd', M.turnEnd),
    afterAction: featureHook('afterAction', M.afterAction),
  },

  // What the houses give her on race day (PLAN §1, 30).
  raceDayMods(game, race) {
    const stats = {};
    const labels = [];
    for (const f of FEATURES) {
      const r = f.raceDayMods?.(game, race);
      if (!r) continue;
      for (const [k, v] of Object.entries(r.stats || {})) stats[k] = (stats[k] ?? 1) * v;
      labels.push(...(r.labels || []));
    }
    if (C.boon(game, 'muller')) { stats.speed = 1.02; labels.push('Müller’s notes on the field'); }
    if (C.boon(game, 'asche')) { stats.intelligence = 1.03; }
    if (C.sour(game, 'auzmuerzer')) { stats.stamina = 0.98; labels.push('a bad hotel bed'); }
    // Pressure (PLAN §4, 122): 50+ worse, 75+ much worse.
    const p = game.state.m.pressure ?? 0;
    if (p >= 50) {
      const k = p >= 75 ? 0.92 : 0.96;
      for (const id of game.content.statIds) stats[id] = (stats[id] ?? 1) * k;
      labels.push(p >= 75 ? 'Pressure: you can’t think' : 'Pressure');
    }
    return labels.length || Object.keys(stats).length ? { stats, labels } : null;
  },
  // Europe during the Program, if House Auzmuerzer will book it (PLAN §1, 56).
  intlInProgram: (game, race) => race.circuit === 'EU' && (game.state.m.hAuz ?? 0) >= 40 && !(C.atWar(game) && C.isFrench(race.id)),
  intlReason: (game, race) => (race.circuit !== 'EU' ? 'Only Europe during the Program' : 'House Auzmuerzer won’t book it (40%)'),
  travelCost(game, race) {
    const s = game.state;
    if (C.atWar(game) && C.isFrench(race.id)) return 99999999;
    if (s.time.phase === 'program') return (s.m.hAuz ?? 0) >= 70 ? 0 : 400000;
    return null;
  },
  raceLock(game, race) {
    const f = game.state.flags;
    if (f.funeralAway) return 'Home in Bavaria for the funeral';
    // The 2003 Star Exchange Cup is the night of the attack (zange.js konig.zange.attack).
    if (race.id === 'star-exchange-cup' && game.state.time.year === 2003 && game.state.seen['konig.zange.attack']) return 'Run already';
    if (C.atWar(game) && C.isFrench(race.id)) return 'France is at war with you';
    return null;
  },

  // The hub (PLAN §1, 104): COMMITTEE from the first day, the war map once there's a war.
  panelsTitle: 'KÖNIGSSTÄTTEN',
  panels: [
    { id: 'committee', label: 'Committee', desc: 'Every house, the average, the rating.', when: { not: { phase: 'pre' } }, title: 'THE COMMITTEE', render: C.committeeView },
    // Its buttons (funding, the turn's order, the knights) are features/war_council.js's (PLAN §5, 139–140).
    { id: 'war', label: 'War Map', desc: 'Funding, orders, the knights.', when: { flag: 'warOn' }, title: 'THE FOURTH FRANCO-GERMAN WAR', render: warMapView,
      actions: (game) => warActions(game) },
    ...all('panels'),
  ],
  statusLines: (game) => (game.state.time.phase === 'pre' ? [] : [
    ['Committee', `${C.average(game).toFixed(1)}% avg · ${C.rating(game)}/10`, C.yearMinimum(game) != null && C.average(game) < C.yearMinimum(game) ? 'down' : null],
    // The unbeaten run (features/spotlight.js, PLAN §5, 136).
    ...((game.state.kp?.spot?.streak ?? 0) >= 3 ? [['Unbeaten', `${game.state.kp.spot.streak} in a row`, 'up']] : []),
  ]),
  goal: C.goalPanel,
  deadlines: C.deadlines,

  // Seat 1 hails the house: she is the house (PLAN §1, 48).
  hailForced: () => ({ hail: 'house', reason: 'You are the house.' }),
  hailOptions: [
    { id: 'house', replaces: 'house', hail: 'house', text: 'Hail Königsstätten Bayern. Go home and take the crown.', hint: 'Head of Estate · the committee in person · Europe', then: 'konig.y3.hailed' },
  ],
  hailStanding: { house: 10 },

  // After the Program she's home: Bavaria, the Institute, the committee across the table.
  relocation: {
    when: { phase: 'post' },
    with: {
      linder: true,
      // A war recall brings König home early; the others finish the Program first (end of 2004).
      luft: { all: [{ flag: 'luftHail', eq: 'house' }, { calYear: { gte: 2005 } }] },
      zange: { flag: 'zWithKonig' },
      caviar: { all: [{ flag: 'partner', eq: 'caviar' }, { calYear: { gte: 2005 } }] },
      venus: { flag: 'venusVisit' },
      khan: { all: [{ flag: 'khanWithLuft', eq: 'house' }, { calYear: { gte: 2005 } }] },
      parcae: { flag: 'parcaeMet' },
    },
    reason: 'In Japan.',
    drinkLabels: { machine: 'A bottle from the cellar', bar: 'The Gasthaus in the village' },
    drinkTitles: { machine: 'THE CELLAR', room: 'LIGHTS OFF', bar: 'THE GASTHAUS' },
    eveningText: firstOf('relocationText') || {},
  },
  socialGate: {
    luft: { req: { notFlag: 'luftShutOut' }, reason: 'Lüft won’t open the door.' },
    // In person on a visit; otherwise, once they've met at a race, a call (venus_calls.js).
    venus: { req: { flag: 'venusVisit' }, reason: 'In France. You see her on race days.',
      call: { all: [{ seen: 'konig.venus.race.first' }, { notFlag: 'sic_venus' }, { notFlag: 'venusLeft' }, { notFlag: 'warStage' }] } },
    zange: { req: { flag: 'zWithKonig' }, reason: 'You don’t know where she is.' },
    flora: { req: { calYear: { lte: 2003 } }, reason: 'Moved to Chiba.' },
  },

  // A disc of her own life: evenings, mail, the people around her.
  romances: {},
  dates: all('dates'),
  traitDefs: Object.assign({}, ...FEATURES.map((f) => f.traitDefs || {})),
  mornings: firstOf('mornings'),
  eveningText: firstOf('eveningText'),
  sendHome: { to: 'the staff fund at the Institute' },
  // Home is Bavaria during the Program; once she lives there, the far end of the line is Japan (life.js).
  callHome: { label: (game) => (game.state.time.phase === 'post' ? 'Call Japan' : 'Call Bavaria'), desc: (game) => (game.state.time.phase === 'post' ? 'Call Tracen. Lowers stress.' : 'Call home. Lowers stress.'), cost: 2500, title: (game) => (game.state.time.phase === 'post' ? 'JAPAN, LONG DISTANCE' : 'BAVARIA, LONG DISTANCE') },
  reactions: {
    gateRefusal: { worth: -3 },
    inquiry: { honor: -3 },
    raceDrinkSeen: { honor: -5 },
    giftLoved: { worth: 1 },
    dateLoved: { worth: 1 },
    callHome: { stress: -2 },
  },
  castLife: mergeById('castLife'),
  giftLines: mergeById('giftLines'),
  chatter: mergeById('chatter'),
  crises: all('crises'),
  diary: all('diary'),
  refusals: firstOf('refusals'),

  prologue: PROLOGUE.map((e) => e.id),
  // (Grandmaster's vote previews go in front of every motion's choice: committee.js addVotePreviews.)
  events: [...PROLOGUE, BUSINESS_EVENT, ...all('events')].map((e) => (Array.isArray(e.beats) ? { ...e, beats: C.addVotePreviews(e.beats) } : e)),
  endings: ENDINGS,
  // House Business (PLAN §1, 29): an action that is only a scene.
  actions: [
    { id: 'business', label: 'House Business', title: 'HOUSE BUSINESS', desc: 'Pick one house and see to it. Costs the day.', req: { not: { phase: 'pre' } }, event: 'konig.business' },
    ...all('actions'),
  ],
  businessText: BUSINESS,
  // The wire at war (war_world.js; mech.js tickerLine).
  warTicker: warWorld.ticker || [],
};
