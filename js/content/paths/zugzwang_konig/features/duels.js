// Zugzwang König, round three (docs/konig/PLAN.md §5, 133): duels. Now and then a house heir, a knight
// or a squire challenges her to a Kampfrennen: a match race, one on one, 2,400 metres at the
// Galopprennbahn, for a house's loyalty. A heartbeat at the gate.
//   Accept: costs the day (and, during the Program, a flight home: energy). Win: a big gain with the
//           house, Honor, Pressure down. Lose: the house, Honor and Self-worth down, Pressure up.
//   Refuse: she loses face. The house down, Honor down, Pressure up.
// The race is the engine's own race sim (engine/racesim.js) run inside the scene with a field of two:
// she picks a tactic for each of the five stretches, the same as in any race, and sees the sim's own
// lines about her. No engine change; the race isn't a calendar race, so it isn't in her record.
//   The challenger runs on her own stats × the challenger's strength (so a duel is always close), in her
//   own style; a clean heartbeat at the gate is worth a little, a bad one costs a little; Beloved of the
//   Institute: the squires on the rail.
//
// The challengers (once each, at most one challenge every 8 turns, never at war or in the funeral month):
//   geriat     Adelheid Geriat, Hedwig's great-niece. She's Head and House Geriat is under 40%.
//   auz        Friederike Auzmuerzer, Ottokar's daughter. She's home and House Auzmuerzer is under 40%.
//   knight     the best knight on the roster, who thinks she's gone soft: she's home and crowned, and
//              the regime has been Go easy for 4 turns, or she hasn't spent a day at the Institute in 12.
//   squire     a squire from the yard, passed over when another was put up for a G1, from a house under 50%.
//   fritz      Charlotte Fritz, Margarethe's niece, for the papers: she's home and crowned, and Fritz is
//              under 50%.
// State: s.kp.duels = { lastAt, log: [{ id, name, house, year, result: 'won' | 'lost' | 'refused' }] }.
import { SeededRNG } from '../../../../engine/rng.js';
import { RaceSim, SEGMENTS } from '../../../../engine/racesim.js';
import { difficultyId } from '../../../../engine/difficulty.js';
import { marginText } from '../../../../engine/util.js';
import * as C from '../committee.js';
import { ensureInstitute, activeKnights } from './institute.js';

const GAP = 8;
const kp = (s) => (s.kp ||= { goals: [], last: {}, touch: {} });
const duels = (s) => (kp(s).duels ||= { lastAt: null, log: [] });
const home = (game) => game.state.time.phase === 'post';
const quiet = (game) => {
  const s = game.state;
  const d = duels(s);
  return s.time.phase !== 'pre' && !C.atWar(game) && !s.flags.warStage && !s.flags.funeralAway && !(s.time.year === 2003 && s.time.turn >= 13 && s.time.turn <= 15)
    && (d.lastAt == null || s.absTurn - d.lastAt >= GAP);
};
const meter = (game, h) => game.state.m[C.meterOf(h)] ?? 0;

// Who's challenging, built from the state when the scene plays.
const CH = {
  geriat: (game) => ({ id: 'geriat', name: 'Adelheid Geriat', short: 'Adelheid', house: 'geriat', style: 'stalker', f: 0.985, speaker: 'hedwig' }),
  auz: (game) => ({ id: 'auz', name: 'Friederike Auzmuerzer', short: 'Friederike', house: 'auzmuerzer', style: 'closer', f: 1.03, speaker: 'ottokar' }),
  fritz: (game) => ({ id: 'fritz', name: 'Charlotte Fritz', short: 'Charlotte', house: 'fritz', style: 'front', f: 0.98, speaker: 'margarethe' }),
  knight: (game) => { const k = activeKnights(game)[0]; return k && { id: 'knight', name: k.name, house: 'beowulf', style: k.style, f: 1, knight: true, speaker: 'heinrich' }; },
  squire: (game) => { const p = duels(game.state).passed; return p && { id: 'squire', name: p.name, short: p.name.split(' ')[0], house: p.house, style: 'stalker', f: 0.97, squire: true, speaker: C.HOUSE_BY_ID[p.house]?.head }; },
};

// ── the race ──
function duelRace(game, ch) {
  const s = game.state;
  const cal = game.content.calendar;
  const base = cal.byId['konigsstatten-kronungsrennen'];
  const race = { ...base, id: 'kampfrennen', name: 'Kampfrennen', grade: 'OP', noise: 0.5, marquee: false };
  let heart0 = null;
  let sim = null;
  const result = { won: null };
  const snap = () => { const h = s.heart || { n: 0, clean: 0, misses: 0 }; heart0 = { ...h }; return []; };
  const build = () => {
    const h = s.heart || { n: 0, clean: 0, misses: 0 };
    const ran = h.n > heart0.n;
    const misses = ran ? h.misses - heart0.misses : 0;
    const calm = ran && !misses ? 1.03 : misses >= 3 ? 0.97 : 1;
    const pm = game.path.raceDayMods?.(game, race);
    const stats = {};
    for (const k of game.content.statIds) stats[k] = Math.round(s.stats[k] * (pm?.stats?.[k] ?? 1) * calm * (k === 'willpower' && s.flags.beloved ? 1.03 : 1));
    const diff = { easy: 0.96, dynamic: 1.02 }[difficultyId(game)] ?? 1;
    const tilt = { front: { speed: 1.02, stamina: 0.98 }, stalker: {}, closer: { strength: 1.02, speed: 0.99 }, deep: { stamina: 1.03, speed: 0.98 } }[ch.style] || {};
    const oStats = {};
    for (const k of game.content.statIds) oStats[k] = Math.round(s.stats[k] * ch.f * diff * (tilt[k] ?? 1));
    const me = { id: 'player', name: s.name, isPlayer: true, house: s.house, cast: false, stats, baseStats: { ...s.stats }, noiseMult: 1, raceLabels: [], apt: s.apt, style: s.style, traits: s.traits.slice(), color: game.speaker(s.speaker)?.color };
    const them = { id: `duel-${ch.id}`, name: ch.name, house: 'konigsstatten', cast: false, stats: oStats, apt: { ...s.apt }, style: ch.style, traits: ch.knight ? ['ironboots', 'doctrine'] : ['doctrine'], color: null };
    const order = new SeededRNG(`duel-gate-${s.seed}-${s.absTurn}`).next() < 0.5 ? [me, them] : [them, me];
    sim = new RaceSim(game, race, order, `duel-${s.seed}-${s.absTurn}-${ch.id}`);
    const lines = [];
    if (ran && !misses) lines.push({ text: 'Clean heartbeat: stats +3%.', style: 'sys' });
    else if (misses >= 3) lines.push({ text: 'Bad heartbeat: stats −3%.', style: 'sys' });
    return [...lines, ...segment(0)];
  };
  // The sim's commentators are Japan Racing Live's; here it's only the two of you. Keep what it says
  // about her (the gate, the moves), and say where she is ourselves.
  const keep = (l) => !/^(Yuki|Itsuki-san):/.test(l.text) && !/^You’re \w+, /.test(l.text) && !/^You (crossed|finish)/.test(l.text) && l.style !== 'noise';
  const where = () => {
    const v = sim.view();
    const me = v.runners.find((r) => r.isPlayer);
    const them = v.runners.find((r) => !r.isPlayer);
    const gap = Math.abs(me.pos - them.pos) / 2.4;
    const len = gap < 0.5 ? null : gap < 1.25 ? 'a length' : `${Math.round(gap * 2) / 2} lengths`.replace('.5', '½');
    const first = ch.short || ch.name;
    const pos = !len ? `You and ${first} are level.` : me.place === 1 ? `You’re ${len} up on ${first}.` : `${first} is ${len} up on you.`;
    const hp = me.hp;
    const legs = hp > 0.7 ? 'Your legs feel fresh.' : hp > 0.4 ? 'Your breathing is steady.' : hp > 0.15 ? 'Your legs are starting to burn.' : hp > 0 ? 'There’s almost nothing left.' : 'Your stamina is gone.';
    return { text: `${pos} ${legs}`, style: 'narr' };
  };
  const segment = (i) => {
    const opts = sim.options();
    return [{
      prompt: SEGMENTS[i].name,
      choice: opts.map((o) => ({
        text: o.label,
        hint: [o.desc, o.odds != null ? `${Math.round(o.odds * 100)}%` : null].filter(Boolean).join(' · '),
        ...(o.locked ? { req: { fn: () => false }, lockText: o.reason } : {}),
        then: [() => {
          const out = sim.stepStart(o.id).concat(sim.stepFinish()).filter(keep).map((l) => ({ text: l.text, style: l.style === 'dim' ? 'dim' : 'narr' }));
          if (!sim.done) return [...out, where(), ...segment(i + 1)];
          return [...out, ...finish()];
        }],
      })),
    }];
  };
  const finish = () => {
    const r = sim.result();
    const me = r.order.find((x) => x.isPlayer);
    result.won = me.place === 1;
    const m = r.order[1].marginM;
    const by = m / 2.4 >= 10 ? 'ten lengths and more' : marginText(m) === 'dead heat' ? 'a nose' : `a ${marginText(m)}`.replace(/^a (\d)/, '$1');
    return [result.won ? `You cross the line first. You beat ${ch.name} by ${by}.` : `${ch.name} crosses the line first. She beats you by ${by}.`, ...outcome(game, ch, result.won)];
  };
  return [
    () => snap(),
    `The Galopprennbahn, 2,400 metres, two gates out of fourteen. ${ch.name} is in the other one.`,
    s.flags.beloved ? 'The squires are along the rail the whole length of the straight, three deep, and they’re quiet.' : 'Half the house is in the stand. They’re quiet.',
    '<3 Your heart is going hard.',
    () => build(),
  ];
}

// What winning, losing and refusing do.
const WIN = (h) => ({ ...C.H({ [h]: 12 }), honor: 3, pressure: -5, worth: 1 });
const LOSE = (h) => ({ ...C.H({ [h]: -6 }), honor: -4, pressure: 4, worth: -2 });
const REFUSE = (h) => ({ ...C.H({ [h]: -8 }), honor: -3, pressure: 4 });
const logIt = (result) => ({ fn: (ctx) => {
  const s = ctx.game.state;
  const d = duels(s);
  const ch = d.current;
  if (ch) d.log.push({ id: ch.id, name: ch.name, house: ch.house, year: s.time.year, result });
  d.current = null;
} });

function outcome(game, ch, won) {
  const h = ch.house;
  const head = ch.speaker;
  // A knight's duel is watched by the whole yard: its mood goes with the result.
  const fx = (m, r) => ({ do: { m, fn: (ctx) => {
    logIt(r).fn(ctx);
    if (ch.knight) { const i = ensureInstitute(ctx.game); i.mood = Math.max(0, Math.min(100, i.mood + (won ? 10 : -10))); }
  } } });
  const lines = TEXT[ch.id] || {};
  if (won) return [...(lines.won || []), fx(WIN(h), 'won')];
  return [...(lines.lost || []), fx(LOSE(h), 'lost'), head && lines.lostHead ? `${head}: ${lines.lostHead}` : null].filter(Boolean);
}

// ── the challenge scenes ──
function challenge(id, when, intro) {
  return {
    id: `konig.duel.${id}`, trigger: 'turn', group: 'konigDuel', priority: 30,
    when: { fn: (ctx) => quiet(ctx.game) && when(ctx.game) },
    title: 'KAMPFRENNEN', sub: 'A challenge',
    beats: [(ctx) => {
      const g = ctx.game;
      const s = g.state;
      const ch = CH[id](g);
      if (!ch) return [];
      const d = duels(s);
      d.lastAt = s.absTurn;
      d.current = ch;
      const h = C.HOUSE_BY_ID[ch.house];
      const fly = !home(g);
      return [
        ...intro(g, ch),
        { prompt: 'Kampfrennen?', choice: [
          { text: fly ? 'Accept. Fly home for it.' : 'Accept.', hint: `Costs the day. Energy −${fly ? 20 : 10}, Stress +3. Win: ${h.short} +12, Honor +3, Pressure −5, Self-worth +1${ch.knight ? ', yard mood +10' : ''}. Lose: ${h.short} −6, Honor −4, Pressure +4, Self-worth −2${ch.knight ? ', yard mood −10' : ''}.`,
            do: { lose: 'day', m: { energy: fly ? -20 : -10, stress: 3 } },
            then: [fly ? 'You fly home on Friday night and land in Munich on Saturday morning. Linder flies with you.' : null, ...duelRace(g, ch)].filter(Boolean) },
          { text: 'Refuse.', hint: `${h.short} −8, Honor −3, Pressure +4.`,
            do: { m: REFUSE(ch.house), ...logIt('refused') },
            then: [...((TEXT[id] || {}).refused || ['You say no. By Monday the whole house knows you did.'])] },
        ] },
      ];
    }],
  };
}

// ── the words ──
const TEXT = {
  geriat: {
    won: ['Adelheid sits down on the turf past the post and takes her boots off. When you walk back she’s still there.', 'hedwig: House Geriat will remember that it was asked, and that you came.'],
    lost: ['Adelheid doesn’t celebrate. She walks back to the stand and shakes her great-aunt’s hand, and the two of them leave together.'],
    lostHead: 'The codex is old, Head of Estate. It was right about this.',
    refused: ['You write back that the Head of Estate doesn’t race for the archive’s approval. Hedwig Geriat has the letter read out at the next session, and doesn’t say anything after it.'],
  },
  auz: {
    won: ['Friederike laughs on the pull-up, out of breath, and says she knew it, she just wanted to see it from behind. Ottokar sends a car for you the next morning with a new coat on the back seat.'],
    lost: ['Friederike stands in the irons of the gate after, and waves at the stand. Ottokar is clapping. He doesn’t look at you.'],
    lostHead: 'We carry the whole house, permit me. It was time somebody noticed.',
    refused: ['You send word that you’re busy. Ottokar Auzmuerzer’s cars are late to everything for a month.'],
  },
  fritz: {
    won: ['The photographers get you crossing the line with Charlotte two lengths down. Margarethe has it on the front of four papers by Monday, and she sends you all four.'],
    lost: ['The photographers get Charlotte crossing the line first, and you behind her. Margarethe doesn’t bury it. She says she couldn’t have.'],
    lostHead: 'It’s a good picture. I’m sorry. It is.',
    refused: ['Margarethe runs the story anyway: the Head of Estate who wouldn’t race a girl from her own committee.'],
  },
  knight: {
    won: ['At the post she pulls up beside you, and for a second neither of you says anything. Then she goes down on one knee in the mud. The knights in the stand get up.', 'knight: Head of Estate. I was wrong.'],
    lost: ['She doesn’t look back at you once. In the knights’ room that night they talk about it, quietly, and stop when you come in.'],
    lostHead: 'The knights will want to know what you’re going to do about it, Fräulein.',
    refused: ['You tell her the Head of Estate doesn’t race her own knights to make a point. She salutes you. The knights’ room goes quiet whenever you walk past it for a month.'],
  },
  squire: {
    won: ['She’s crying at the post, and trying not to. You tell her she ran a good race. She nods, and doesn’t stop crying.'],
    lost: ['A squire beats you on your own track, and the yard is so quiet you can hear the flag on the long room roof.'],
    lostHead: 'She’s a good girl, Head of Estate. Put her up next time.',
    refused: ['You don’t answer a squire’s challenge. The yard thinks you’re scared of her.'],
  },
};

const events = [
  challenge('geriat', (g) => !!g.state.flags.head && meter(g, 'geriat') < 40 && g.state.time.year >= 2003, (g, ch) => [
    'A letter comes from House Geriat, on Hedwig’s paper, in a hand that isn’t Hedwig’s.',
    '~ Adelheid Geriat is Hedwig’s great-niece. She’s nineteen, she races in Germany, and she’s good.',
    '~ “The codex says the Head of Estate keeps the house’s laws, and a house that doubts her may ask her to run for it. House Geriat doubts. I am asking. A Kampfrennen at the Galopprennbahn, 2,400 metres, the two of us. If you win, House Geriat will stand behind you. If you won’t run, we’ll know why.”',
  ]),
  challenge('auz', (g) => home(g) && meter(g, 'auzmuerzer') < 40, (g, ch) => [
    'Friederike Auzmuerzer stops you on the steps of the long room after the session. Ottokar’s daughter. You’ve seen her race at Cologne; she comes from a long way back.',
    'She says House Auzmuerzer drives your cars and packs your trunks, and you don’t know any of their names. She says she wants to race you for it, at the Galopprennbahn, in front of everybody.',
    'player: For what?',
    'She says for the house to be looked at, for once.',
  ]),
  challenge('fritz', (g) => home(g) && !!g.state.flags.crowned && meter(g, 'fritz') < 50, (g, ch) => [
    'Charlotte Fritz is Margarethe’s niece. She runs from the front like you, and she has a photographer from the Süddeutsche who follows her everywhere.',
    'The challenge is in the paper before it’s on your desk. A Kampfrennen, the Head of Estate against the girl from House Fritz. Margarethe calls you at breakfast to say it wasn’t her idea, and that you’d better win.',
  ]),
  challenge('knight', (g) => {
    if (!home(g) || !g.state.flags.crowned || !activeKnights(g).length) return false;
    const inst = ensureInstitute(g);
    const soft = inst.regime === 'light' && g.state.absTurn - (inst.regimeSince ?? g.state.absTurn) >= 4;
    const away = g.state.absTurn - Math.max(inst.lastDay ?? -99, duels(g.state).homeAt ?? g.state.absTurn) >= 12;
    return soft || away;
  }, (g, ch) => [
    `${ch.name} is waiting outside your study at six in the morning, in her silks.`,
    'knight: Head of Estate. The knights are saying you’ve gone soft. I said I’d ask you to your face.',
    'knight: Race me. The Galopprennbahn, 2,400, on Saturday. If you beat me, nobody says it again.',
  ]),
  challenge('squire', (g) => home(g) && !!duels(g.state).passed && meter(g, duels(g.state).passed.house) < 50, (g, ch) => [
    `${ch.name} walks into the yard office while you’re signing the squires’ list and puts a sheet of paper in front of you.`,
    '~ Her times, for the whole year, in her own handwriting. She was faster than the squire you put up.',
    `${ch.name} says the codex lets a squire ask the Head of Estate for a Kampfrennen, once. She looked it up. She’s asking.`,
  ]),
];

// The squire passed over: the best one in the yard from a committee house who wasn't the one put up.
function turnEnd(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return null;
  const inst = s.kp?.institute;
  const d = duels(s);
  if (home(game) && d.homeAt == null) d.homeAt = s.absTurn;
  if (!inst?.putUp || d.passed || d.log.some((x) => x.id === 'squire')) return null;
  const rest = inst.yard.filter((y) => y.id !== inst.putUp.id && y.house !== 'intake' && C.HOUSE_BY_ID[y.house]).sort((a, b) => b.rating - a.rating);
  const chosen = inst.yard.find((y) => y.id === inst.putUp.id);
  if (rest[0] && chosen && rest[0].rating > chosen.rating) d.passed = { name: rest[0].name, house: rest[0].house };
  return null;
}

export default { events, hooks: { turnEnd } };
