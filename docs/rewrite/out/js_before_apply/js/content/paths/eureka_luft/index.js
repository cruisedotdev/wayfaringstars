// PATH: Eureka Lüft — "The Exiled Duchess".
// Half-sister of Zugzwang König (same father, Leon Weber). Raised in Königsstätten as "the Duchess";
// pushed down the east stairs by someone she can't name; left with extreme hyperacusis; released
// from the house by the codex; exiled to her maternal grandparents in Ibaraki; found drunk at
// Tracen's gates and given the Star Exchange Program's empty seat.
//
// Inheritance: OATH (not blood). Both sisters squired under Spießkönig. The oath's strength follows
// Lüft's honor, and after Spießkönig's death it is König's to renew — or revoke.
import { PROLOGUE } from './prologue.js';
import { STORY } from './story.js';
import { ENDINGS } from './endings.js';
import { mergeDepth } from './depth/index.js';
import { SeededRNG } from '../../../engine/rng.js';
import { EPILOGUE, SUMMIT_TAGLINE } from './depth/summit.js';
import { DATES, ROMANCES, MORNINGS, EVENING_TEXT } from './depth/core.js';

const DEPTH = mergeDepth();

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export default {
  id: 'eureka_luft',
  name: 'Eureka Lüft',
  title: 'Thematik Der Auswanderung',
  speaker: 'luft',
  house: 'konigsstatten',
  age: 16,
  nationality: 'German',
  warning: 'This path depicts alcohol addiction, self-inflicted harm, violence, family abuse, grief and gambling, and has strong language.',
  blurb: [
    'She was the Duchess of Königsstätten Bayern, half-sister to its heiress through a cheating father.',
    'Someone she can’t name pushed her down forty-one stairs. Since then she has had hyperacusis, and starting gates, crowds and anything above a whisper all cut like knives.',
    'The codex released her from the house and she was sent to Japan. The Director of Tracen found her drunk at the academy gates at 2 a.m. and gave her the empty seat in the Star Exchange Program.',
    'Win your honor back. Learn to stand in the noise, or find some other coping method to make it stop.',
  ],
  dossier: [
    ['House', 'Königsstätten Bayern (released)'],
    ['Standing', 'Exiled'],
    ['Inheritance', 'Oath of Spießkönig'],
    ['Strengths', 'Medium–Long, Turf'],
    ['Curse', 'Hyperacusis'],
    ['Endings', '8'],
  ],

  start: {
    stats: { speed: 290, stamina: 300, strength: 275, willpower: 230, intelligence: 290, charisma: 170 },
    roofs: { speed: 580, stamina: 600, strength: 560, willpower: 540, intelligence: 580, charisma: 500 },
    apt: { turf: 'A', dirt: 'D', sprint: 'D', mile: 'B', medium: 'A', long: 'B' },
    style: 'stalker',
    traits: [],
    m: { money: 20000, standing: 0 },
    bonds: { konig: { met: true, bond: 30, rivalry: 5 } },
    flags: {},
  },

  // Path-specific meters (shown in the status window).
  meters: {
    honor: { label: 'Honor', min: 0, max: 100, display: 'bar', start: 10, desc: 'Standing in the eyes of the house. Feeds the oath.' },
    fracture: { label: 'Fracture', min: 0, max: 100, display: 'bar', start: 0, danger: true, desc: 'At 100, something breaks.' },
    adaptation: { label: 'Adaptation', min: 0, max: 100, display: 'bar', start: 0, desc: 'Tolerance to sound. 70 = adapted.' },
    // Self-worth. Never shown as a number: it shows in what she can't make herself say.
    worth: { label: 'Self-worth', min: 0, max: 100, display: 'hidden', start: 18 },
  },

  inheritance: {
    sources(game) {
      const s = game.state;
      if (!s.flags.oath) return [];
      if (s.flags.oathRevoked && !s.flags.oathClaimed) return [];
      let k = 0.25 + (s.m.honor / 100) * 0.75;
      if (s.flags.oathRenewed || s.flags.oathClaimed) k *= 1.25;
      return [{ id: 'spiesskonig', strength: Math.min(1.25, Math.round(k * 100) / 100) }];
    },
  },

  hooks: {
    raceResult(game, rec) {
      const s = game.state;
      const eff = { m: {}, add: {} };
      const graded = ['G1', 'G2', 'G3'].includes(rec.grade);
      if (rec.place === 1) {
        eff.m.honor = { G1: 10, G2: 6, G3: 4, OP: 2 }[rec.grade] || 1;
        eff.flags = { lossStreak: 0 };
        eff.add.mowNews = 1; // something new for Man O' War to hear about
        if (rec.grade === 'G1') eff.add.unreportedG1 = 1; // a result to send the Akademi
        eff.m.fracture = -6;
        // A win only lands if some part of her thinks she deserved it.
        // Each win lands a little less the better she already thinks of herself.
        if (s.m.worth < 30) { eff.flags.hollowWin = s.absTurn; eff.mood = -1; }
        else eff.m.worth = Math.max(0, Math.round((graded ? 2 : 1) * (1 - s.m.worth / 80)));
      } else {
        eff.add.lossStreak = 1;
        let fr = graded && rec.place >= 4 ? 6 : 2;
        if ((s.flags.lossStreak || 0) + 1 >= 3) fr += 6;
        eff.m.fracture = fr;
        if (graded && rec.place >= 6) eff.m.worth = -1;
      }
      if (rec.overwhelmed) eff.m.fracture += 2 * rec.overwhelmed;
      if (s.traits.includes('hyperacusis')) eff.m.adaptation = rec.overwhelmed ? 1 : 3;
      return eff;
    },
    // König × Caviar: whether they'd find each other if nobody interfered is decided once per run,
    // a coin toss (`kcFate`: 'together' | 'apart'). depth/konig_caviar.js plays it out, and Lüft
    // can change it.
    turnStart(game) {
      const s = game.state;
      if (s.flags.kcFate) return {};
      return { flags: { kcFate: new SeededRNG(`kc-${s.seed}`).next() < 0.5 ? 'together' : 'apart' } };
    },
    turnEnd(game) {
      const s = game.state;
      const m = {};
      if (s.m.fracture > 0 && s.m.fracture < 100 && s.m.stress < 30) m.fracture = -1;
      return { m };
    },
  },

  actions: [
    {
      id: 'therapy', label: 'Sound Therapy', title: 'SOUND THERAPY', hide: true,
      desc: 'Tolerance training at the audiology clinic. Raises Adaptation, and it’s stressful.',
      req: { trait: 'hyperacusis' },
      text: () => pick([
        'Pink noise through headphones, one decibel louder than last week. You grip the arms of the chair until it’s over.',
        'You sit in a booth lined with grey foam while the tones climb, and you try to climb with them.',
        'Dr. Ono plays a recording of a starting gate opening, twenty times, a little louder each time.',
      ]),
      effects: (game) => ({ m: { adaptation: 6 + Math.round(game.state.stats.willpower / 120), stress: 6, energy: -8, money: game.state.time.phase === 'program' ? 0 : -8000 } }),
      pool: 'therapy',
    },
    {
      id: 'letter', label: 'Write to the Akademi', title: 'A PETITION', hide: true,
      desc: 'Petition the Akademi in Bavaria with your results. Earns Honor slowly, if anyone reads it.',
      req: { all: [{ phase: ['program', 'post'] }, { not: { hail: 'house' } }] },
      text: () => pick([
        'You send the Akademi registrar your results in your best German, and ask, politely, to be remembered.',
        'The Akademi doesn’t accept typed petitions. You copy your results out by hand and sign your full name.',
        'Three drafts. The first two are angry. You send the third.',
      ]),
      effects: { m: { energy: -4 } },
      pool: 'letter',
    },
  ],

  // Hailing the house sends Lüft home to Bavaria. König and Linder are there. Khan comes too if
  // she's with Lüft (khanFollowed, set at the hailing); otherwise only for winter, and only if
  // they were close (bond 50+). Everyone else stays behind.
  relocation: {
    when: { all: [{ phase: 'post' }, { hail: 'house' }] },
    with: {
      konig: true,
      linder: true,
      caviar: { flag: 'kcTogether' },
      khan: { any: [
        { all: [{ flag: 'khanFollowed', eq: 'house' }, { notFlag: 'khanLeft' }] },
        { all: [{ not: { flag: 'khanFollowed', eq: 'house' } }, { bond: 'khan', gte: 50 }, { month: [12, 1, 2] }] },
      ] },
    },
    reason: 'In Tokyo.',
    drinkLabels: { machine: 'A bottle from the kiosk by the station', bar: 'The Gasthaus in the village' },
    drinkTitles: { machine: 'THE STATION KIOSK', room: 'LIGHTS OFF', bar: 'THE GASTHAUS' },
    eveningText: {
      drinkMachine: ['The kiosk by the station sells beer to anyone who looks sixteen. The man behind the glass is watching football and takes your coins without looking.'],
      drinkBar: ['The Gasthaus keeps a corner table behind the coat rack. Nobody from the Institute drinks here, which is why you do.'],
      drinkRoom: ['You drink with the window open over the courtyard so the room won’t smell of it. The stone keeps the cold in all night.'],
    },
  },
  socialGate: {
    konig: {
      req: { any: [{ bond: 'konig', gte: 45 }, { flag: 'konigTruce' }, { rivalry: 'konig', gte: 40 }] },
      reason: 'She won’t see you yet. (Bond 45+, Rivalry 40+, or a truce)',
    },
    flora: {
      req: { calYear: { lte: 2003 } },
      reason: 'Moved to Chiba.',
    },
    linder: {
      req: { all: [{ notFlag: 'linderRecalled' }, { notFlag: 'linderStopped' }, { any: [{ phase: 'program' }, { hail: 'house' }] }] },
      reason: 'Linder is back in Bavaria.',
    },
  },

  // The World No.1 finale (ui/finale.js): a line under her name, and where everyone ended up.
  summitTagline: SUMMIT_TAGLINE,
  epilogue: EPILOGUE,

  // Khan, if she's with Lüft (Together or Steady), hails whoever Lüft hails.
  onHail(game, hail) {
    const s = game.state;
    const b = s.bonds.khan;
    if (b?.met && (b.rstage ?? 0) >= 3 && !s.flags.khanLeft && ['house', 'tracen', 'free'].includes(hail)) s.flags.khanFollowed = hail;
  },
  // Khan races out of Europe once she's followed Lüft to the house; Caviar does too if she and
  // König got together (she hails the Akademi instead of retiring).
  circuitFor(game, id) {
    const f = game.state.flags;
    if (id === 'khan' && f.khanFollowed === 'house' && !f.khanLeft) return 'EU';
    if (id === 'caviar' && f.kcTogether && !f.kcBroken && game.state.time.year >= 2005) return 'EU';
    return null;
  },
  // Caviar retires after 2004 unless she's with König.
  retireYear(game, id) {
    const f = game.state.flags;
    if (id === 'caviar' && f.kcTogether && !f.kcBroken) return null;
    return undefined;
  },
  // Living alone costs full rent; with Khan moved in, half.
  rentShare(game) {
    const s = game.state;
    return s.career.hail === 'free' && s.flags.khanFollowed === 'free' && !s.flags.khanLeft ? 0.5 : 1;
  },

  hailOptions: [
    {
      id: 'house', replaces: 'house', hail: 'house',
      text: 'Hail Königsstätten Bayern. Go home.',
      hint: 'The house must take you back. Honor 50+, or answer your sister’s challenge.',
      req: { any: [{ meter: 'honor', gte: 50 }, { flag: 'konigChallenge' }] },
    },
    {
      id: 'free', hail: 'free',
      text: 'Hail no one. Run under your own name.',
      hint: 'No stipend and no inheritance. Every stat ceiling rises by 40.',
    },
  ],

  // ── Depth pass: the evening, the living cast, money, the voice, the diary ──
  romances: ROMANCES,
  dates: [...DATES, ...DEPTH.dates.filter((d) => !DATES.some((x) => x.id === d.id))],
  mornings: MORNINGS,
  eveningText: EVENING_TEXT,
  sendHome: { to: 'your grandparents in Ibaraki' },
  callHome: { label: 'Call Ibaraki', desc: 'Your grandparents, on the phone in the hall.', cost: 1200, title: 'IBARAKI, LONG DISTANCE' },
  castLife: DEPTH.castLife,
  giftLines: DEPTH.giftLines,
  chatter: DEPTH.chatter,
  crises: DEPTH.crises,
  diary: DEPTH.diary,
  goneAfterRetire: ['flora', 'caviar'],
  innerVoice: {
    speaker: 'voice',
    // It starts after the stairs: its first words are scripted in prologue IV ("Forty."), which
    // sets voiceAwake. Saves already past the prologue have it on.
    when: { any: [{ flag: 'voiceAwake' }, { not: { phase: 'pre' } }] },
    // Louder when she's low, depressed or drinking; quiet when she's all right.
    chance: (game) => {
      const s = game.state;
      const low = Math.max(0, 40 - (s.m.worth ?? 40)) / 100;
      const grey = s.traits.includes('depressed') ? 0.05 : 0;
      const stretch = game.inStretch?.() ? 0.08 : 0;
      return Math.min(0.4, 0.04 + low * 0.5 + grey + stretch + (s.m.stress >= 60 ? 0.08 : 0) + (s.m.alcohol >= 40 ? 0.05 : 0));
    },
    lines: DEPTH.voice,
  },

  prologue: PROLOGUE.map((e) => e.id),
  events: [...PROLOGUE, ...STORY, ...DEPTH.events],
  endings: ENDINGS,
};
