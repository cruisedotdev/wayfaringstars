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
import { ZANGE_HOOKS, zangeOnHail, tyrantGate, tyrantGateCrises } from './depth/zange.js';
import { mergeDepth } from './depth/index.js';
import { SeededRNG } from '../../../engine/rng.js';
import { EPILOGUE, SUMMIT_TAGLINE } from './depth/summit.js';
import { DATES, ROMANCES, MORNINGS, EVENING_TEXT } from './depth/core.js';
import { REFUSALS } from './depth/refusals.js';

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
    'Eureka Lüft was the Duchess of Königsstätten Bayern, the strictest racing house in Europe, and half-sister to its heiress, Zugzwang König, by way of a father who cheated.',
    'Due to ill circumstance, she obtained four straight racing losses in a row, and the house’s law exiled her, and she was shipped off to her grandparents in Japan.',
    'Win your honor back. Win what they took from you.',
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
  // She starts her career at level 2 of both habits (levels count from 0: Craving, Hooked; 40–59),
  // whatever the prologue chose. The prologue's drinking still sets where in the band she lands.
  careerStart: { level: { alcohol: 2, gambling: 2 } },

  // Path-specific meters (shown in the status window).
  meters: {
    honor: { label: 'Honor', min: 0, max: 100, display: 'bar', start: 10, desc: 'Your standing in the eyes of the house. This is an exclusive feature to Zugzwang and Eureka.' },
    fracture: { label: 'Fracture', min: 0, max: 100, display: 'bar', start: 0, danger: true, desc: 'At 100, you break. Rises with losses, failed training, Stress 60+ and lost Self-worth. Falls with wins and Stress under 30.' },
    adaptation: { label: 'Adaptation', min: 0, max: 100, display: 'bar', start: 0, desc: 'Noise costs you less in races and training. At 70, you’ve adapted.' },
    // Self-worth. A bar with a word for where she is; some choices lock below a line (lockText).
    // Every point lost also cracks her a little (onDrop: fracture per point). Rises shrink as it
    // climbs (gainCurve: × max(floor, 1 − worth / per)).
    worth: { label: 'Self-worth', min: 0, max: 100, display: 'band', start: 18, onDrop: { fracture: 3 }, gainCurve: { per: 100, floor: 0.2 },
      bands: [[0, 'Worthless'], [12, 'Low'], [25, 'Shaky'], [35, 'Steady'], [50, 'Sure'], [70, 'Proud']],
      desc: 'Low Self-worth locks some choices. Under 30, wins don’t raise it. Each point lost adds 3 Fracture.' },
  },

  // The oath to Spießkönig: on while sworn (and not revoked, unless she claimed it back). Its pull
  // follows Honor, and a renewed or claimed oath pulls a quarter harder.
  inheritance: {
    sources: [{
      id: 'spiesskonig',
      when: { all: [{ flag: 'oath' }, { any: [{ notFlag: 'oathRevoked' }, { flag: 'oathClaimed' }] }] },
      strength: { expr: 'min(1.25, round((0.25 + honor / 100 * 0.75) * (flag.oathRenewed || flag.oathClaimed ? 1.25 : 1) * 100) / 100)' },
    }],
  },

  // Fracture, as rules (engine/rules.js): calm lets it heal, living at high stress wears it open,
  // and failed training cracks her a little (more if she got hurt doing it).
  rules: [
    { id: 'fracture.heal', trigger: 'turnEnd', quiet: true, when: { all: [{ meter: 'fracture', gt: 0 }, { meter: 'fracture', lt: 100 }, { meter: 'stress', lt: 30 }] }, do: { m: { fracture: -1 } } },
    { id: 'fracture.breaking', trigger: 'turnEnd', quiet: true, when: { meter: 'stress', gte: 80 }, do: { m: { fracture: 3 } } },
    { id: 'fracture.strained', trigger: 'turnEnd', quiet: true, when: { meter: 'stress', gte: 60, lt: 80 }, do: { m: { fracture: 1 } } },
    { id: 'fracture.trainFail', trigger: 'trainFail', do: { m: { fracture: { expr: 'injured ? 9 : 5' } } } },
  ],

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
        let fr = graded && rec.place >= 4 ? 8 : 3;
        if ((s.flags.lossStreak || 0) + 1 >= 3) fr += 8;
        eff.m.fracture = fr;
        if (graded && rec.place >= 6) eff.m.worth = -1;
      }
      if (rec.overwhelmed) eff.m.fracture += 3 * rec.overwhelmed;
      // The Coronation Race, won on the house's own track while the sister you had broken watches.
      if (rec.place === 1 && rec.raceId === 'konigsstatten-kronungsrennen' && s.flags.zHitKonig && (s.world?.npcs?.konig?.out ?? 0) > s.time.year) {
        eff.flags ||= {};
        eff.flags.crownTaken = true;
      }
      if (s.traits.includes('hyperacusis')) eff.m.adaptation = rec.overwhelmed ? 1 : 3;
      return eff;
    },
    // König × Caviar: whether they'd find each other if nobody interfered is decided once per run,
    // a coin toss (`kcFate`: 'together' | 'apart'). depth/konig_caviar.js plays it out, and Lüft
    // can change it.
    turnStart(game) {
      const s = game.state;
      // Saves from before Zange: FOOTSTEPS already heard starts her stalking.
      if (s.flags.footstepsHeard && !s.flags.zStage) s.flags.zStage = 1;
      // Zange shows on the board only in the years she races (cast.js `unranked`).
      s.flags.zRacing = !!(s.flags.zWithYou && !s.flags.zJailed && s.flags.zRacingFrom && s.time.year >= s.flags.zRacingFrom);
      if (s.flags.kcFate) return {};
      return { flags: { kcFate: new SeededRNG(`kc-${s.seed}`).next() < 0.5 ? 'together' : 'apart' } };
    },
    // (Failed training and the turn-end Fracture tick are rules now: `rules` above.)
    turnEnd(game) {
      const s = game.state;
      // After Zange breaks her, König never comes down from it.
      if (s.flags.zHitKonig && s.bonds.konig && s.bonds.konig.rivalry < 95) s.bonds.konig.rivalry = 95;
      return null;
    },
  },

  actions: [
    {
      id: 'therapy', label: 'Sound Therapy', title: 'SOUND THERAPY', hide: true,
      desc: 'Raise Adaptation & Stress',
      req: { trait: 'hyperacusis' },
      text: () => pick([
        'Pink noise through headphones, a steady hiss, one decibel louder than last week. You grip the arms of the chair until it’s over.',
        'You sit in a booth lined with gray foam while the tones get higher and louder, until your eyes water.',
        'Dr. Ono, the Tracen audiologist, plays a recording of a starting gate opening, twenty times, a little louder each time. By the twelfth you’re shaking, and you tell her to keep going.',
      ]),
      effects: { m: { adaptation: { expr: '6 + round(willpower / 120)' }, stress: 6, energy: -8, money: { expr: "phase == 'program' ? 0 : -8000" } } },
      pool: 'therapy',
    },
    {
      // Parcae (depth/canon.js): a prediction for the next race you're entered in.
      id: 'parcae', label: 'Ask Parcae', title: 'THE DATA ROOM', hide: true,
      desc: 'A predicted finish for your next race. Small Intelligence gain.',
      req: { all: [{ flag: 'parcaeMet' }, { any: [{ phase: 'program' }, { all: [{ phase: 'post' }, { hail: 'tracen' }] }] }] },
      text: () => 'You go down to the data room. The beige tower is humming.',
      effects: { stats: { intelligence: 3 } },
      pool: 'parcae',
    },
    {
      id: 'letter', label: 'Write to the Akademi', title: 'A PETITION', hide: true,
      desc: 'Based on Race Results, raise Honor.',
      req: { all: [{ phase: ['program', 'post'] }, { not: { hail: 'house' } }] },
      text: () => pick([
        'You send the Akademi registrar your results in your best German, and ask, politely, to be remembered.',
        'The Akademi doesn’t accept typed petitions. You copy your results out by hand and sign your full name.',
        'It takes three drafts, because the first two are mostly swearing. You send the third.',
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
      zange: { any: [{ flag: 'zFollowed', eq: 'house' }, { flag: 'zRightHand' }] },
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
      drinkMachine: ['Frau Pichler at the station kiosk sells you beer without looking up from the football on her little television. She’s known you since you were small enough to sit on her counter, so you’re glad she doesn’t.'],
      drinkBar: ['The Gasthaus, the village inn, keeps a corner table behind the coat rack. Nobody from the Institute drinks here, which is why you do.'],
      drinkRoom: ['You drink with the window open over the courtyard so the room won’t smell of it. The stone keeps the cold in all night.'],
    },
  },
  socialGate: {
    konig: {
      req: { any: [{ bond: 'konig', gte: 45 }, { flag: 'konigTruce' }, { rivalry: 'konig', gte: 40 }] },
      reason: 'Bond 45+ or Rivalry 40+ or a truce',
    },
    flora: {
      req: { calYear: { lte: 2003 } },
      reason: 'Moved to Chiba.',
    },
    // She isn't at Tracen and doesn't come to you: you have to go and find her (depth/zange.js).
    zange: {
      req: { all: [{ notFlag: 'zJailed' }, { any: [
        { flag: 'zWithYou' }, { flag: 'zRightHand' },
        { all: [{ flag: 'zangeAd' }, { notFlag: 'zClosed' }, { not: { all: [{ phase: 'post' }, { hail: 'house' }] } }] },
      ] }] },
      reason: 'You can’t reach Zange now.',
    },
    linder: {
      req: { all: [{ notFlag: 'linderRecalled' }, { notFlag: 'linderStopped' }, { any: [{ phase: 'program' }, { hail: 'house' }] }] },
      reason: 'Linder is back in Bavaria.',
    },
  },

  // Zange (depth/zange.js): the ram and the hunt mid-race, the forced hailing after König, her
  // races and training, and König cut off from you for good once you've had her broken.
  ...ZANGE_HOOKS,

  // The World No.1 finale (ui/finale.js): a line under her name, and where everyone ended up.
  summitTagline: SUMMIT_TAGLINE,
  epilogue: EPILOGUE,

  // Khan, if she's with Lüft (Together or Steady), hails whoever Lüft hails.
  onHail(game, hail) {
    const s = game.state;
    const b = s.bonds.khan;
    if (b?.met && (b.rstage ?? 0) >= 3 && !s.flags.khanLeft && ['house', 'tracen', 'free'].includes(hail)) s.flags.khanFollowed = hail;
    zangeOnHail(game, hail);
  },
  // Khan races out of Europe once she's followed Lüft to the house; Caviar does too if she and
  // König got together (she hails the Akademi instead of retiring).
  circuitFor(game, id) {
    const f = game.state.flags;
    if (id === 'khan' && f.khanFollowed === 'house' && !f.khanLeft) return 'EU';
    if (id === 'zange') return f.zFollowed === 'house' ? 'EU' : 'JP';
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

  // Standing on the hailing: the house taking her back ends the exile (the prologue's −40).
  hailStanding: { house: 45, tracen: 15, free: 0 },

  hailOptions: [
    {
      id: 'house', replaces: 'house', hail: 'house',
      text: 'Hail Königsstätten Bayern. Go home.',
      hint: 'Honor 50+ or Direct Invite or Challenge',
      req: { any: [{ meter: 'honor', gte: 50 }, { flag: 'konigChallenge' }] },
    },
    {
      id: 'free', hail: 'free',
      text: 'Hail no one. Run under your own name.',
      hint: 'No stipend and no inheritance. A lone woman’s route.',
    },
  ],

  // ── Depth pass: the evening, the living cast, money, the voice, the diary ──
  romances: ROMANCES,
  dates: [...DATES, ...DEPTH.dates.filter((d) => !DATES.some((x) => x.id === d.id))],
  mornings: MORNINGS,
  eveningText: EVENING_TEXT,
  sendHome: { to: 'your grandparents in Ibaraki' },
  callHome: { label: 'Call Ibaraki', desc: 'Call your grandparents. Lowers stress.', cost: 1200, title: 'IBARAKI, LONG DISTANCE',
    lockIf: { trait: 'silence' }, lockReason: 'Deaf. You write letters instead.' },
  // Meter changes the engine adds at fixed moments (engine/blocks.js lists them).
  reactions: {
    gateRefusal: { worth: -3 },
    inquiry: { honor: -3 },
    raceDrinkSeen: { honor: -4 },
    giftLoved: { worth: 1 },
    dateLoved: { worth: 2 },
    loudDate: { adaptation: 2 },
    callHome: { worth: 1 },
  },
  castLife: DEPTH.castLife,
  giftLines: DEPTH.giftLines,
  refusals: REFUSALS,
  chatter: DEPTH.chatter,
  crises: tyrantGateCrises(DEPTH.crises),
  diary: DEPTH.diary,
  goneAfterRetire: ['flora', 'caviar'],
  innerVoice: {
    speaker: 'voice',
    // It starts after the stairs: its first words are scripted in prologue IV ("Forty."), which
    // sets voiceAwake. Saves already past the prologue have it on.
    when: { all: [{ any: [{ flag: 'voiceAwake' }, { not: { phase: 'pre' } }] }, { notFlag: 'deprLifted' }] },
    // Once the depression lifts (any way: Khan, adapting, beating König, going numb) the voice is
    // gone for good: no more intrusions, and its scripted lines in scenes are skipped.
    gone: { flag: 'deprLifted' },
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
  events: tyrantGate([...PROLOGUE, ...STORY, ...DEPTH.events]),
  endings: ENDINGS,
};
