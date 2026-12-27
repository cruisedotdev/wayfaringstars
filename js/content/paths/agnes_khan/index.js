// PATH: Agnes Khan — "Khanate of the Goddesses" (v2.2.0; docs/khan/PLAN.md, docs/khan/APPROVED_PLAN.md).
// A zealot of the three goddesses who believes she was put on earth to make other people great by being
// hated. She dreams of them every night, a yellow light only she can see tells her what they want, and
// in early 2003 she swears one runner to them: to the top of the world, whatever it does to her.
//
// The machinery: mech.js (goddesses, the oath, pushing), eejee.js (commands), rites.js (dreams, church,
// pushing, race day), shrine.js (the windows), war_mech.js (the Holy War's hub), horror_mech.js (what
// happens at Heresy 100). The words are in the other files of this folder.
import * as M from './mech.js';
import * as E from './eejee.js';
import * as R from './rites.js';
import { shrineView, oathView, goalView } from './shrine.js';
import { warTurn } from './war_mech.js';
import { horrorTurn, endNote } from './horror_mech.js';
import { PROLOGUE } from './prologue.js';
import { ENDINGS } from './endings.js';
import year1 from './year1.js';
import dreams, { DREAM } from './dreams.js';
import eejeeText from './eejee_text.js';
import church, { CHURCH } from './church.js';
import luft from './luft.js';
import rivalLuft from './rival_luft.js';
import flight from './flight.js';
import flora from './flora.js';
import caviar from './caviar.js';
import zange from './zange.js';
import love from './love.js';
import people from './people.js';
import letters from './letters.js';
import life from './life.js';
import trouble from './trouble.js';
import post from './post.js';
import warCampaign from './war/campaign.js';
import warJudge from './war/judge.js';
import warFalls from './war/falls.js';
import horror from './horror/index.js';
import warnings from './warnings.js';

const PARTS = [warnings, year1, dreams, eejeeText, church, luft, rivalLuft, flight, flora, caviar, zange, love, people, letters, life, trouble, post, warCampaign, warJudge, warFalls, horror];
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
const PUSH = Object.assign({}, ...PARTS.map((p) => p.push || {}));
const RACEDAY = Object.assign({}, ...PARTS.map((p) => p.raceday || {}));

// Scenes that are mostly code (rites.js).
const RITES = [
  { id: 'khan.dream', title: '', card: false, kind: 'dream', beats: (ctx) => [() => R.dreamBeats(ctx, DREAM)] },
  { id: 'khan.church', title: 'THE CHURCH IN FUCHŪ', card: false, kind: 'action', beats: (ctx) => [() => R.churchBeats(ctx, CHURCH)] },
  { id: 'khan.hill', title: 'THE STONES ON THE HILL', card: false, kind: 'action', beats: (ctx) => [() => R.churchBeats(ctx, CHURCH)] },
  { id: 'khan.vigil', title: 'VIGIL', card: false, beats: (ctx) => [() => R.vigilBeats(ctx, CHURCH)] },
  { id: 'khan.push', title: 'PUSH', card: false, kind: 'action', beats: (ctx) => [() => R.pushBeats(ctx, PUSH)] },
  // Before a race she's in too: one thing you can do to her.
  { id: 'khan.raceday', title: 'THE PADDOCK', trigger: 'race_before', once: false, priority: 60, card: false,
    when: { fn: (ctx) => { const id = M.target(ctx.game); return !!id && !!ctx.fieldIds?.includes(id); } },
    beats: (ctx) => [() => R.racedayBeats(ctx, RACEDAY)] },
];

const LUFT_RACER = {
  cy2002: 1,
  peak: { speed: 880, stamina: 885, strength: 840, willpower: 860, intelligence: 900, charisma: 700 },
  apt: { turf: 'A', dirt: 'D', sprint: 'D', mile: 'B', medium: 'A', long: 'B' },
  style: 'stalker', traits: [], circuit: { default: 'JP' }, schedule: {},
};
const steppe = { flag: 'kHome', eq: 'steppe' };
const atHome = (game) => game.state.time.phase === 'post' && game.state.flags.kHome === 'steppe';

export default {
  id: 'agnes_khan',
  name: 'Agnes Khan',
  title: 'Khanate of the Goddesses',
  speaker: 'khan',
  house: 'agnes',
  age: 16,
  nationality: 'Japanese-Mongolian',
  warning: 'This path depicts religious fanaticism, bullying, violence, war, grief, a parent’s death, self-inflicted harm, suicide and psychosis, and has strong language. It has flashing lights and sudden loud noise. This career doesn’t always stay inside the game. Gentler horror, in OPTIONS, keeps it there.',
  blurb: [
    'Agnes Khan was raised on the Mongolian steppe by her grandmother, and she prays to the three goddesses louder than anyone alive.',
    'They come to her in her dreams. A light called Eejee tells her what they want. And they’ve told her that somebody has to be hated for anybody to be great.',
    'Pick a runner. Make her the best in the world. She’ll never forgive you.',
  ],
  dossier: [
    ['House', 'Agnes Family'],
    ['Standing', 'Nobody'],
    ['Inheritance', 'The three goddesses'],
    ['Strengths', 'Mile–Medium, Turf'],
    ['Burden', 'Eejee'],
    ['Endings', String(ENDINGS.length)],
  ],

  start: {
    stats: { speed: 285, stamina: 290, strength: 250, willpower: 335, intelligence: 285, charisma: 240 },
    roofs: { speed: 590, stamina: 590, strength: 550, willpower: 650, intelligence: 590, charisma: 640 },
    apt: { turf: 'A', dirt: 'D', sprint: 'C', mile: 'A', medium: 'A', long: 'B' },
    style: 'deep',
    traits: ['zealot'],
    m: { money: 20000, standing: 0 },
    bonds: {
      eejee: { met: true, bond: 50, rivalry: 0 },
      emee: { met: true, bond: 70, rivalry: 0 },
      flora: { met: true, bond: 25, rivalry: 5 },
      flight: { met: true, bond: 15, rivalry: 15 },
    },
    flags: {},
  },

  // Her career's version of the shared cast.
  content: {
    giftPrefs: {
      luft: { love: ['chess'], like: ['chocolate', 'tea'], dislike: [] },
      zange: { love: ['mandarins'], like: ['chocolate', 'tea', 'flowers'], dislike: [] },
      reddesire: { love: ['incense'], like: ['mandarins', 'tea', 'flowers', 'chocolate'], dislike: ['newest'] },
      priestess: { love: ['incense'], like: ['tea', 'mandarins', 'chocolate'], dislike: ['newest'] },
      eejee: { love: ['incense'], like: ['mandarins', 'flowers'], dislike: ['newest'] },
    },
    romanceStages: () => [
      { name: 'Nobody', sub: '' },
      { name: 'On your mind', sub: 'You’ve started praying for her by name.' },
      { name: 'Something there', sub: 'You look for her in every room you walk into.' },
      { name: 'Together', sub: 'She said yes. You’re going to be insufferable about it.' },
      { name: 'Steady', sub: 'She knows what you’re like, and she still comes home to you.' },
    ],
    cast: {
      luft: { racer: LUFT_RACER, bio: 'Your roommate in 214. Seat 7, German, and can’t stand noise.' },
      khan: { bio: 'You.' },
      flora: { bio: 'Your eldest cousin. She wants to look after you.' },
      flight: { bio: 'Your cousin, who builds things that fly, mostly.' },
      caviar: { bio: 'König’s roommate, next door. She’s never lost a race.' },
      konig: { bio: 'World No.1. Lüft’s sister.' },
      trainer: { bio: 'Your trainer. You call her Hisame-sama.' },
      zange: { loner: { unless: { flag: 'zWithKhan' } }, bio: 'The girl from the river room.' },
      eejee: { noSocial: false },
      emee: { noSocial: false, bio: 'Your grandmother. She raised you.' },
      priestess: { noSocial: false },
      // The two of 2002 (PLAN 11, 13). Real racers born in 1998: career year 3 in 2002.
      rosebud: { noSocial: false, racer: { cy2002: 3, peak: { speed: 800, stamina: 760, strength: 740, willpower: 640, intelligence: 700, charisma: 620 }, apt: { turf: 'A', dirt: 'E', sprint: 'D', mile: 'A', medium: 'A', long: 'C' }, style: 'closer', traits: [], circuit: { default: 'JP' }, retireAfter: 2002, schedule: {} } },
      sunrise: { noSocial: false, racer: { cy2002: 3, peak: { speed: 840, stamina: 800, strength: 780, willpower: 700, intelligence: 700, charisma: 640 }, apt: { turf: 'A', dirt: 'E', sprint: 'D', mile: 'A', medium: 'A', long: 'C' }, style: 'closer', traits: [], circuit: { default: 'JP' }, retireAfter: 2002, schedule: {} } },
      reddesire: { noSocial: false, bio: 'Your friend from Sapporo. She writes you every month.' },
    },
    castAI: (base) => ({
      ...base,
      luft: {
        social: 1.2, train: 2.2, rest: 0.8, out: 1,
        reach: (game, b) => (b.met ? Math.min(0.75, 0.12 + Math.max(0, b.bond - 20) / 130 + (b.rstage >= 3 ? 0.2 : 0)) : 0),
        partners: { flora: 1.5, flight: 1, konig: 0.4 },
        mailRate: (game, b) => (b.met && b.bond >= 30 ? 0.05 + b.bond / 700 : 0.01),
        decline: { bond: { luft: -1 } },
        rivalryTemper: 0.6,
        peek: 'Socialize',
      },
      zange: {
        social: 2.2, train: 2, rest: 0.4, out: 0.3,
        reach: (game, b) => (game.state.flags.zKeitai ? Math.min(0.7, 0.3 + b.bond / 300) : 0),
        partners: { caviar: 0.8, flora: 0.8 }, mailRate: (game) => (game.state.flags.zKeitai ? 0.2 : 0), decline: {}, peek: 'Asks',
      },
      reddesire: { social: 1, train: 2, rest: 1, out: 1, reach: (game, b) => (game.state.flags.redMoved ? Math.min(0.5, 0.15 + b.bond / 250) : 0), partners: { flora: 1 }, mailRate: () => 0, decline: {}, peek: 'Visits' },
      // The word gets round about you (flags.trouble): people come by less.
      ...Object.fromEntries(['caviar', 'manowar', 'flight', 'flora', 'konig'].map((id) => [id, { ...base[id], reach: (game, b) => (base[id].reach ? base[id].reach(game, b) : 0) * Math.max(0.2, 1 - (game.state.flags.trouble || 0) / 110) }])),
    }),
    noticeTable: { room: { luft: 0.7 }, machine: { flora: 0.2, luft: 0.15 }, bar: { manowar: 0.12, trainer: 0.05 }, race: { trainer: 0.4, luft: 0.2 }, hungover: {} },
    startRel: { 'flora:flight': 35, 'flora:caviar': 20, 'caviar:konig': 35, 'caviar:manowar': 15, 'konig:manowar': -5, 'flora:luft': 20, 'caviar:luft': 5, 'flight:luft': 5 },
    // The world's fixed results: Lüft's two big days in the background, and nothing scripted in 2005.
    worldScript: (base) => [
      ...base.filter((x) => x.year < 2005),
      { year: 2003, race: 'kyoto-shimbun-hai', order: ['luft'], note: 'Eureka Lüft, Seat 7, wins her first graded race.' },
      { year: 2004, race: 'queen-elizabeth-ii-commemorative-cup', order: ['luft'], note: 'Eureka Lüft’s first G1.' },
    ],
  },
  castWantsRace: M.castWantsRace,
  castTravels: M.castTravels,
  fixResult: M.worldFix,
  fieldMods: M.fieldMods,
  retireYear: M.retireYear,
  circuitFor: (game, id) => (id === M.oathOf(game) || ['luft', 'zange', 'reddesire'].includes(id) ? 'JP' : null),
  goneAfterRetire: ['flora', 'caviar', 'rosebud', 'sunrise'],

  meters: {
    heresy: { label: 'Heresy', min: 0, max: 100, display: 'bar', start: 8, danger: true, invert: true, desc: 'At 100, something comes. Pray, keep vigils and obey to lower it.' },
    gDarley: { label: 'Darley', min: -60, max: 100, display: 'hidden', start: 0, fine: true },
    gGodolphin: { label: 'Godolphin', min: -60, max: 100, display: 'hidden', start: 0, fine: true },
    gByerley: { label: 'Byerley', min: -60, max: 100, display: 'hidden', start: 0, fine: true },
  },
  bondScale: M.bondScale,
  trainMult: M.trainMult,
  failScale: M.failScale,
  gainScale: M.gainScale,
  raceDayMods: (game) => M.raceLuck(game),
  rentShare: M.rentShare,
  speakerName: M.speakerName,
  hideVices: true,
  drinkOptionAt: 0,
  scopedChatter: true,
  // Shared events written for Lüft's life.
  skipShared: ['out.shrine', 'out.library', 'out.arcade', 'train.trainer', 'rest.nightmare'],
  noRetire: true,
  endNote, // a line under the ending (ui/webio.js)

  // ── the night, and Eejee ──
  night: R.night,
  shimmerAt: E.shimmerAt,
  eejeeWords: E.eejeeWords,
  onEejee: E.onEejee,
  humBed: (game) => (game.state.flags.horror ? null : game.state.flags.war ? 'war' : (game.state.flags.dreams || 0) >= 1 ? 'hum' : null),
  eveningOptions: [
    { id: 'vigil', label: 'Keep vigil', desc: 'Heresy way down. Tiring, and you won’t dream.', when: { flag: 'churchFound' }, req: { all: [{ meter: 'energy', gte: 15 }, { fn: (ctx) => R.vigilAllowed(ctx.game) }] }, reason: 'Too tired, or you promised the priestess one a month.', event: 'khan.vigil' },
    ...all('eveningOptions'),
  ],
  // Whole turns of their own.
  turnMode: (game) => (game.state.time.phase === 'pre' ? null : game.state.flags.war ? warTurn : game.state.flags.horror ? horrorTurn : null),

  rules: [
    ...all('rules'),
    { id: 'khan.endChecks', trigger: 'turnEnd', quiet: true, do: { fn: (ctx) => { M.endChecks(ctx.game); } } },
  ],
  hooks: {
    turnStart: (game) => { M.turnStart(game); E.rollCommand(game); for (const p of PARTS) p.hooks?.turnStart?.(game); return null; },
    turnEnd: M.turnEnd,
    afterAction: E.afterAction,
    worldResults: M.worldResults,
    raceResult: M.raceResult,
  },

  panelsTitle: 'THE FAITH',
  panels: [
    { id: 'shrine', label: 'Shrine', desc: 'Heresy, blessings, Eejee.', when: { not: { phase: 'pre' } }, title: 'THE SHRINE', render: shrineView },
    { id: 'oath', label: 'Oath', desc: 'Who you’re pushing, and how she is.', when: { fn: (ctx) => !!(M.target(ctx.game) || M.oathOf(ctx.game)) }, title: 'THE OATH', render: oathView },
  ],
  goal: goalView,
  statusLines: (game) => {
    const f = game.state.flags;
    const id = M.oathOf(game);
    if (!id) { const t = M.target(game); return t ? [['Pushing', game.name(t)]] : []; }
    return [['Oath', f.oathLost ? `${game.name(id)}, broken` : `${game.name(id)}${f.oathRank && f.oathRank < 900 ? ` · #${f.oathRank}` : ''}${f.oathOut ? ' · out' : ''}`, f.oathLost || f.oathOut ? 'down' : null]];
  },
  deadlines: (game) => {
    const away = M.DEADLINE - game.state.absTurn;
    return away <= 24 && away >= 0 && !game.state.flags.war && !game.state.flags.horror ? [{ head: 'THE LAST DAY', away, label: 'Late December 2005. Everything ends then, one way or another.' }] : [];
  },

  // Graduation (PLAN 73): where she goes. The scenes are post.js khan.hail.<id>.
  hailOptions: [
    { id: 'follow', replaces: 'tracen', hail: 'tracen', text: 'Follow her. Stay in Fuchū, near the one who matters.', hint: 'Everyone in Japan stays close', then: 'khan.hail.follow' },
    { id: 'church', replaces: 'free', hail: 'free', text: 'Hail nobody but the goddesses, and live at the church.', hint: 'No rent · everyone in Japan stays close', then: 'khan.hail.church' },
    { id: 'steppe', replaces: 'house', hail: 'free', text: 'Go home to the steppe.', hint: 'No rent · you push her by letter, for less', then: 'khan.hail.steppe' },
  ],
  hailStanding: { tracen: 5 },
  relocation: {
    when: { all: [{ phase: 'post' }, steppe] },
    with: {
      eejee: true, emee: true,
      luft: { all: [{ rstage: 'luft', gte: 3 }] },
      zange: { flag: 'zWithKhan' },
    },
    reason: 'In Japan.',
    mail: true, // the ones in Japan still write (mail marked `far`)
    drinkLabels: { machine: 'Your grandmother’s airag', bar: 'The shop in Mörön' },
    drinkTitles: { machine: 'THE GER', room: 'LIGHTS OFF', bar: 'MÖRÖN' },
    eveningText: firstOf('relocationText') || {},
  },
  socialGate: {
    zange: { req: { flag: 'zWithKhan' }, reason: 'You don’t know her.' },
    reddesire: { req: { flag: 'redMoved' }, reason: 'In Sapporo. She writes.' },
    emee: { req: steppe, reason: 'In Mongolia. Call home in the evening.' },
    luft: { req: { notFlag: 'luftShutOut' }, reason: 'Lüft won’t open the door to you.' },
    ...Object.assign({}, ...PARTS.map((p) => p.socialGate || {})),
  },

  romances: {
    luft: {
      thorn: (game) => game.bond('luft').rivalry >= 20 || game.bond('luft').bond >= 45,
      ready: { all: [{ bond: 'luft', gte: 60 }, { rivalry: 'luft', gte: 35 }, { calYear: { gte: 2004 } }, { notFlag: 'dormD' }, { not: { rstage: 'zange', gte: 3 } }] },
      yes: 'khan.luft.move.yes', no: 'khan.luft.move.no', cooldown: 6,
    },
    zange: {
      thorn: (game) => !!game.state.flags.zWithKhan && game.bond('zange').bond >= 40,
      ready: { all: [{ bond: 'zange', gte: 60 }, { flag: 'zLearnedNo' }, { any: [{ flag: 'dormD' }, { flag: 'z_church' }, steppe] }, M.after(2004, 16), { not: { rstage: 'luft', gte: 3 } }] },
      yes: 'khan.zange.move.yes', no: 'khan.zange.move.no', cooldown: 6,
    },
  },
  dates: all('dates'),
  mornings: firstOf('mornings'),
  eveningText: firstOf('eveningText'),
  sendHome: { to: 'your grandmother' },
  callHome: {
    label: (game) => (atHome(game) ? 'Call Japan' : 'Call Emee'),
    desc: (game) => (atHome(game) ? 'From the wool shop in Mörön. Lowers stress.' : 'Call your grandmother. Lowers stress.'),
    cost: 2000, title: (game) => (atHome(game) ? 'THE WOOL SHOP' : 'MÖRÖN, LONG DISTANCE'),
  },
  reactions: {
    gateRefusal: { heresy: 3 },
    raceDrinkSeen: { heresy: 5 },
    dateLoved: { stress: -4 },
    callHome: { stress: -3, heresy: -1 },
  },
  castLife: mergeById('castLife'),
  giftLines: mergeById('giftLines'),
  chatter: mergeById('chatter'),
  crises: all('crises'),
  diary: all('diary'),
  refusals: firstOf('refusals'),
  traitDefs: Object.assign({}, ...PARTS.map((p) => p.traitDefs || {})),

  prologue: PROLOGUE.map((e) => e.id),
  events: [...PROLOGUE, ...RITES, ...all('events')],
  endings: ENDINGS,
  actions: [
    { id: 'push', label: 'Push her', title: 'PUSH', desc: 'Make her hate you. It makes her faster, and wears her down.', hide: true, req: { fn: (ctx) => !!M.target(ctx.game) }, event: 'khan.push' },
    { id: 'church', label: 'The Church', title: 'CHURCH', desc: 'Pray, work, offer or preach.', hide: true, req: { all: [{ flag: 'churchFound' }, { not: steppe }] }, event: 'khan.church' },
    { id: 'hill', label: 'The Stones', title: 'THE HILL', desc: 'Pray, work, offer or preach.', hide: true, req: { all: [{ phase: 'post' }, steppe] }, event: 'khan.hill' },
    ...all('actions'),
  ],
  ambience: () => null,
  // For the tools (tools/khan-saves.mjs, tests).
  mech: M,
};
