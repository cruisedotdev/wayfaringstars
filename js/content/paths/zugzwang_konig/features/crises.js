// Zugzwang König, round three (docs/konig/PLAN.md §5, 138): the crises that break the routine. A
// feature module: see features/index.js. (This was the second half of intrigue.js; the leverage on
// the houses is cut and archived in archive/konig-leverage/.)
//
// About once a year before she's Head (only the threat can come then), more often after: one at a
// time, each once a run, 2–3 scenes a few turns apart (konig.intrigue.crisis.<id>.<n>, queued by the
// turnStart hook, never on a session turn). Not at war (a crisis open when the war starts just stops),
// not around Mother's death, the funeral and the attack (2003, turns 11–19), not over the graduation
// (2004 from turn 20), not before the coronation once she's home.
//   threat   letters, a photograph, the man (any phase)
//   heir     Adelheid Geriat signs in France (Head)
//   doping   a knight's positive test (Head)
//   squire   a squire breaks her ankle on the yard (Head)
//   fire     the old stable block burns (Head, home)
//   strike   House Schulz's staff walk out (Head, home)
// The hardest choice in each adds 1 to kp.hard (Feared, features/traits.js).
//
// State: s.kp.intrigue = { crisis: { id, stage, next, queuedAt, d } | null, done: [ids], lastCrisis }.
// (The key and the scene ids keep the old names, so saves and npcs.js still read them.)
import { SeededRNG } from '../../../../engine/rng.js';
import * as C from '../committee.js';
import { HOUSE_BY_ID, atWar } from '../committee.js';
import { sessionDue } from '../mech.js';
import { KNIGHTS } from '../../../cast.js';
import * as INST from './institute.js';
import { hardness } from './traits.js';

const kpOf = (s) => (s.kp ||= { goals: [], last: {}, touch: {} });
export function intrigue(game) {
  const k = kpOf(game.state);
  return (k.intrigue ||= { crisis: null, done: [], lastCrisis: -99 });
}
const S = (ctx) => ctx.game.state;
const post = (game) => game.state.time.phase === 'post';
// She ruled hard (Feared).
const addHard = (ctx) => { const k = kpOf(S(ctx)); k.hard = (k.hard || 0) + 1; };

// ── crises ──
const ABS = (year, turn) => (year - 2002) * 24 + turn;
function blocked(game) {
  const s = game.state;
  const f = s.flags;
  const t = s.time;
  if (t.phase === 'pre' || t.phase === 'ended') return true;
  if (atWar(game) || f.warEnd || f.warStage) return true;
  if (f.funeralAway) return true;
  if (t.year === 2003 && t.turn >= 11 && t.turn <= 19) return true;
  if (t.year === 2004 && t.turn >= 20) return true;
  if (t.phase === 'post' && !s.seen['konig.mother.coronation']) return true;
  return false;
}
const CRISES = {
  threat: { label: 'The letters', can: () => true },
  heir: { label: 'Adelheid Geriat', can: (g) => !!g.state.flags.head },
  doping: { label: 'The knight’s sample', can: (g) => !!g.state.flags.head },
  squire: { label: 'The squire on the yard', can: (g) => !!g.state.flags.head },
  fire: { label: 'The fire', can: (g) => !!g.state.flags.head && post(g) },
  strike: { label: 'The walkout', can: (g) => !!g.state.flags.head && post(g) },
};
const crisisRate = (game) => (game.state.flags.head ? 0.07 : 0.04);
const GAP = 12;

// Turn start (before the turn's events are picked).
function crisisTurn(game) {
  const s = game.state;
  const I = intrigue(game);
  const cr = I.crisis;
  if (cr) {
    if (atWar(game) || s.flags.warEnd) { I.done.push(cr.id); I.crisis = null; I.lastCrisis = s.absTurn; return; }
    if (s.absTurn < cr.next || cr.queuedAt === s.absTurn) return;
    // Not on a session's turn: a week later.
    if (sessionDue(game)) { cr.next = s.absTurn + 1; return; }
    cr.queuedAt = s.absTurn;
    s.queue.push({ id: `konig.intrigue.crisis.${cr.id}.${cr.stage}`, at: s.absTurn });
    return;
  }
  if (blocked(game) || s.absTurn - (I.lastCrisis ?? -99) < GAP) return;
  const rng = new SeededRNG(`crisis-${s.seed}-${s.absTurn}`);
  if (rng.next() >= crisisRate(game)) return;
  const can = Object.keys(CRISES).filter((id) => !I.done.includes(id) && CRISES[id].can(game));
  if (!can.length) return;
  const id = rng.pick(can);
  const d = {};
  if (id === 'doping') {
    const pool = (typeof INST.activeKnights === 'function' ? INST.activeKnights(game) : KNIGHTS).filter((x) => x.name !== 'Hannah Schulz');
    const x = pool.length ? pool[rng.int(0, pool.length - 1)] : { name: 'Silberfürstin' };
    d.knight = x.name;
    d.from = x.house && x.house !== 'konig' ? x.house : null;
    d.pos = rng.next() < 0.5;
  }
  I.crisis = { id, stage: 1, next: sessionDue(game) ? s.absTurn + 1 : s.absTurn, queuedAt: null, d };
  if (!sessionDue(game)) { I.crisis.queuedAt = s.absTurn; s.queue.push({ id: `konig.intrigue.crisis.${id}.1`, at: s.absTurn }); }
}
// Every crisis scene ends with one of these.
const next = (n) => ({ do: { fn: (ctx) => { const cr = intrigue(ctx.game).crisis; if (cr) { cr.stage += 1; cr.next = S(ctx).absTurn + n; } } }, silent: true });
const close = () => ({ do: { fn: (ctx) => { const I = intrigue(ctx.game); if (I.crisis) { I.done.push(I.crisis.id); I.crisis = null; I.lastCrisis = S(ctx).absTurn; } } }, silent: true });
const D = (ctx) => intrigue(ctx.game).crisis?.d || {};
const setD = (o, hard) => ({ fn: (ctx) => { Object.assign(intrigue(ctx.game).crisis?.d || {}, o); if (hard) addHard(ctx); } });
const dIs = (key, v) => ({ fn: (ctx) => D(ctx)[key] === v });
const POST = { phase: 'post' };
const HEAD = { flag: 'head' };
const crisisEvent = (id, n, title, sub, beats) => ({ id: `konig.intrigue.crisis.${id}.${n}`, once: false, priority: 60, card: n === 1, title, sub, beats });

// The threat: letters, a photograph, the man.
const THREAT = [
  crisisEvent('threat', 1, 'THE LETTER', 'A threat', [
    { if: POST,
      then: ['A letter comes for you at the Institute. Walburga’s post room opens everything addressed to the house, and Walburga brings this one up to your study herself.'],
      else: ['A letter comes for you at Tracen, through the Director’s office. The Director brings it up in person and waits in the doorway while you read it.'] },
    'It’s typed, one page, and posted in Munich. It says you’ll be shot at your next race, from the stand, and that the house knows why.',
    '<3 Your heart is going hard.',
    'There’s no name on it.',
    { prompt: 'The letter.', choice: [
      { text: 'Give it to House Beowulf.', hint: 'Beowulf +2. Stress +5.', do: { m: { hBeowulf: 2, stress: 5 }, ...setD({ how: 'guard' }) }, then: [
        'heinrich: Two of my knights on you until this is over. Don’t argue with me.',
        'player: I wasn’t going to.',
      ] },
      { text: 'Take it to the police.', hint: 'Fritz −2. Pressure −3.', do: { m: { hFritz: -2, pressure: -3 }, ...setD({ how: 'police' }) }, then: [
        'The police take it seriously and politely, and by Friday somebody has told the papers.',
        'margarethe: Next time, Zugzwang, you call me first.',
      ] },
      { text: 'Put it in a drawer.', hint: 'Stress +10. Pressure +4.', do: { m: { stress: 10, pressure: 4 }, ...setD({ how: 'drawer' }) }, then: [
        'You fold it in three and put it under the chess set in your drawer, and you don’t tell anyone. You run your next race looking at the stand the whole way round.',
      ] },
    ] },
    next(2),
  ]),
  crisisEvent('threat', 2, 'THE PHOTOGRAPH', 'A threat', [
    'A second letter comes, in the same kind of envelope. There’s no letter in it this time, only a photograph.',
    { if: POST,
      then: ['It’s the window of your study, at night, with the lamp on and you at the desk. Somebody took it from the road.'],
      else: ['It’s you at the gate of the Tracen track at five in the morning, in your boots, taken from across the road.'] },
    { if: { all: [dIs('how', 'drawer'), { phase: 'program' }] }, then: [
      'Caviar opens it. It was in the stack of mail on her desk, and she thought it was hers.',
      'caviar: König? This is you. This is… this morning.',
      'caviar: Why is somebody taking pictures of you?',
      { prompt: 'Caviar.', choice: [
        { text: 'Tell her everything.', hint: 'Caviar +3. Stress −3.', do: { bond: { caviar: 3 }, m: { stress: -3 } }, then: [
          'You tell her about the first letter. She listens with both hands over her mouth.',
          'caviar: Okay. Okay. Can we sleep with the lamp and the fan both on? Sorry. Please?',
          'player: Yes.',
        ] },
        { text: 'Tell her it’s nothing.', hint: 'Caviar −3. Stress +4.', do: { bond: { caviar: -3 }, m: { stress: 4 } }, then: [
          'player: It’s nothing. Somebody from a paper.',
          'caviar: A paper doesn’t send it to you.',
          'player: This one did.',
          'She doesn’t believe you. She leaves her lamp on all night, and so do you.',
        ] },
      ] },
    ], else: [
      { if: dIs('how', 'drawer'),
        then: ['You put it in the drawer with the first one. You check the lock on the window twice before bed, and then a third time.', { do: { m: { stress: 6 } } }],
        else: ['They say it was taken from a car, with a long lens. They have a colour, a make, and half a number plate.'] },
    ] },
    { prompt: 'Where do you sleep?', choice: [
      { text: 'Somewhere else, for now.', hint: 'Stress −4. At Tracen: Caviar −1.', do: { m: { stress: -4 } }, then: [
        { if: POST,
          then: ['You sleep in your mother’s old room for two weeks, the one nobody has opened since the funeral. You move the fan in there.'],
          else: ['The Director gives you a room in the staff wing for two weeks. Caviar sleeps in 216 on her own, and calls her parents twice a night.', { do: { bond: { caviar: -1 } } }] },
      ] },
      { text: 'Where you always sleep.', hint: 'Stress +6. Pressure +3. Self-worth +1.', do: { m: { stress: 6, pressure: 3, worth: 1 } }, then: [
        'You leave the curtain open on purpose. You get about four hours a night.',
      ] },
    ] },
    next(2),
  ]),
  crisisEvent('threat', 3, 'THE MAN', 'A threat', [
    { if: POST,
      then: ['They catch him outside the Institute’s wall at night, with a camera with a long lens and a third letter in his coat that he hasn’t posted yet.'],
      else: ['They catch him at the gate of your next race, with a camera with a long lens and a third letter in his coat that he hasn’t posted yet.'] },
    'He’s fifty-one, a postman from Augsburg. His daughter was an aspirant at the Institute until last spring, when the house sent her home. He says she hasn’t left her room since.',
    'You’re asked what you want done with him.',
    { prompt: 'The man.', choice: [
      { text: 'Press charges.', hint: 'Fritz +2. Honor +1.', do: { m: { hFritz: 2, honor: 1 } }, then: [
        'He gets eighteen months. The papers run it for a day, with your photograph on it.',
      ] },
      { text: 'Drop it, and go and see him.', hint: 'Beowulf −3. Schulz +2. Stress +6. Self-worth +2.', do: { m: { hBeowulf: -3, hSchulz: 2, stress: 6, worth: 2 } }, then: [
        'You see him in a room with a table and two chairs. He doesn’t look up for a while.',
        'player: What’s her name?',
        'stranger: Lena. Lena Brandl. She was slow, they told her. Sixteen, and they told her she was slow.',
        'player: She was slow.',
        'He cries. You sit there and wait until he’s finished, and then you tell him the charges are dropped, and you leave.',
      ] },
      { text: 'Leave him to the guard.', if: POST, hint: 'Beowulf +3. Self-worth −3. Toward Feared.', do: { m: { hBeowulf: 3, worth: -3 }, fn: addHard }, then: [
        'You leave him to Heinrich’s guard, and you don’t ask.',
        'A week later Ilse Asche mentions, in passing, that a man in the cells at the Institute broke two fingers in a door.',
      ] },
    ] },
    close(),
  ]),
];

// The heir: Adelheid Geriat signs with a stable in France.
const HEIR = [
  crisisEvent('heir', 1, 'THE HEIR', 'House Geriat', [
    'Hedwig Geriat calls you at six in the morning, which she has never done.',
    'hedwig: It’s Adelheid, dear. My granddaughter. She’s gone to France.',
    'Adelheid Geriat is nineteen, a knight of the house since last year, and the next head of House Geriat. Yesterday she signed with a stable at Chantilly. The French papers have it this morning, with a photograph of her in French silks.',
    'hedwig: You’ll order her home. A knight swore to the house. The codex is very clear about it.',
    'Margarethe calls straight after.',
    'margarethe: Say nothing. Whatever Hedwig wants, say nothing until I’ve read what the French are printing.',
    { prompt: 'Adelheid.', choice: [
      { text: 'Order her home.', hint: 'Geriat +4. Fritz −3. Toward Feared.', do: { m: { hGeriat: 4, hFritz: -3 }, ...setD({ how: 'order' }, true) }, then: [
        'You write it out yourself, one paragraph, the house’s order to a knight, and fax it to Chantilly.',
        'Nothing comes back.',
      ] },
      { text: 'Call her yourself.', hint: 'Stress +2 (+4 if she hangs up).', check: { stat: 'charisma', dc: 520 },
        pass: [
          'She picks up on the third try. She talks for twenty minutes, and you mostly listen.',
          'She isn’t coming back. But she tells you why, and at the end she thanks you for asking.',
          { do: { m: { stress: 2 }, ...setD({ how: 'talked' }) } },
        ],
        fail: [
          'She picks up, hears who it is, and hangs up. She doesn’t pick up again.',
          { do: { m: { stress: 4 }, ...setD({ how: 'failed' }) } },
        ] },
      { text: 'Let her go.', hint: 'Geriat −6. Fritz +2.', do: { m: { hGeriat: -6, hFritz: 2 }, ...setD({ how: 'free' }) }, then: [
        'player: She’s nineteen. She can run where she likes.',
        'hedwig: You’ll let her. I see.',
        'She hangs up without saying goodbye, and she has never done that either.',
      ] },
    ] },
    next(3),
  ]),
  crisisEvent('heir', 2, 'PAGE TWO', 'House Geriat', [
    'Adelheid Geriat has given an interview to a French paper. Margarethe gets the proofs a day early and faxes them to you at midnight, with a note on the top: page two.',
    'Page two is why she left. Her grandmother keeps lists, she says, of which squires have the right blood and which don’t, and the ones who don’t are never knighted. She says she was ashamed to be next in line for that.',
    { if: dIs('how', 'talked'), then: [
      'At one in the morning she calls you herself. She has copies of the lists. If you want them, she says, they’re yours, and she’ll take that page out.',
    ] },
    { if: dIs('how', 'order'), then: [
      'At the bottom of page two she says the Head of Estate ordered her home by fax, and that she’s had the fax framed.',
      { do: { m: { honor: -2 } } },
    ] },
    { prompt: 'Page two.', choice: [
      { text: 'Take the lists.', if: dIs('how', 'talked'), hint: 'Page two comes out. Geriat −2.', do: { m: { hGeriat: -2 } }, then: [
        'They come by courier two days later, forty pages in Hedwig’s secretary’s typing. You read every one.',
        'The interview runs without page two.',
      ] },
      { text: 'Have Margarethe kill it. (Treasury −€60k)', req: { meter: 'treasury', gte: 60 }, lockText: 'The treasury can’t cover it.', hint: 'Fritz +2. Geriat +3.', do: { m: { treasury: -60, hFritz: 2, hGeriat: 3 } }, then: [
        'Margarethe makes two phone calls, and page two comes out. She doesn’t say what it cost. The invoice says “advertising.”',
      ] },
      { text: 'Let it run.', hint: 'Honor −3. Geriat −6. Asche +2. Schulz +2.', do: { m: { honor: -3, hGeriat: -6, hAsche: 2, hSchulz: 2 } }, then: [
        'It runs on Thursday, every word of it.',
        'At the session Hedwig sits with her hands folded on the table and doesn’t say anything for two hours. Walburga brings her a glass of water, and she doesn’t drink it.',
      ] },
    ] },
    close(),
  ]),
];

// The doping: a knight's A sample, then Cologne.
const K = (ctx) => D(ctx).knight || 'the knight';
const DOPING = [
  crisisEvent('doping', 1, 'THE SAMPLE', 'The knights', [
    (ctx) => [`The racing authority rings the house at seven in the morning. ${K(ctx)}, a knight of House König, has tested positive after her win at Hoppegarten on Sunday. It’s a painkiller, and it’s banned.`],
    'By nine it’s on the radio. The second sample gets opened in three weeks, at the lab in Cologne, and until then everybody has an opinion.',
    'heinrich: My knights don’t cheat. Say so.',
    'ilse: The sample is the sample, Heinrich. Say nothing until the second one.',
    'margarethe: Whatever you say, say it once.',
    { prompt: 'The knight.', choice: [
      { text: 'Stand by her.', hint: 'Beowulf +3. Fritz −2. If Cologne is positive: Honor −5.', do: { m: { hBeowulf: 3, hFritz: -2 }, ...setD({ how: 'stood' }) }, then: [
        'You say it to the papers yourself, in one sentence. The house stands by its knight.',
      ] },
      { text: 'Stand her down until Cologne.', hint: 'Beowulf −3. Fritz +2. She can’t race.', do: { m: { hBeowulf: -3, hFritz: 2 }, fn: (ctx) => { Object.assign(D(ctx), { how: 'down' }); knightStatus(ctx.game, K(ctx), 'down'); } }, then: [
        (ctx) => [`You stand ${K(ctx)} down. She takes it standing straight, says “Yes, Head of Estate,” and nothing else.`],
      ] },
      { text: 'Say nothing.', hint: 'Pressure +4. Fritz −2.', do: { m: { pressure: 4, hFritz: -2 }, ...setD({ how: 'silent' }) }, then: [
        'The papers print THE HOUSE IS SILENT three days running, with a photograph of the gate.',
      ] },
    ] },
    next(3),
  ]),
  crisisEvent('doping', 2, 'COLOGNE', 'The knights', [
    'The second sample comes back from Cologne on a Tuesday.',
    { if: { fn: (ctx) => !D(ctx).pos }, then: [
      'It’s clean. The first one was contaminated at the course, the lab says, which happens.',
      { do: { fn: (ctx) => knightStatus(ctx.game, K(ctx), 'back') }, silent: true },
      { if: dIs('how', 'stood'), then: ['heinrich: I said so.', { do: { m: { honor: 3, hBeowulf: 3, pressure: -3 } } }] },
      { if: dIs('how', 'down'), then: [(ctx) => [`${K(ctx)} comes back to the yard. She salutes you like she’s supposed to, and after that she doesn’t speak to you unless she has to.`], { do: { m: { hBeowulf: -2, honor: 1 } } }] },
      { if: dIs('how', 'silent'), then: ['Nobody says sorry to the house, either.', { do: { m: { pressure: -2 } } }] },
      close(),
    ], else: [
      (ctx) => [`It’s positive. ${K(ctx)} is banned for two years, and for a knight her age that’s the end of it.`],
      { do: { fn: (ctx) => knightStatus(ctx.game, K(ctx), 'banned') }, silent: true },
      { if: dIs('how', 'stood'), then: ['You said the house stood by her. The papers print your sentence again, right under the result.', { do: { m: { honor: -5, hFritz: -4, pressure: 5 } } }] },
      { if: { fn: (ctx) => !!D(ctx).from }, then: [(ctx) => [`${HOUSE_BY_ID[D(ctx).from].name} brought her up. It takes it hard.`], { do: (ctx) => ({ m: { [C.meterOf(D(ctx).from)]: -4 } }) }] },
      'She asks to see you before she clears out her locker. She says a doctor from House Asche gave her the injections for her back, the week before Hoppegarten, and told her they were allowed.',
      { prompt: 'The doctor.', choice: [
        { text: 'Name him at the session.', hint: 'Asche −10. Honor +2. Beowulf +2.', do: { m: { hAsche: -10, honor: 2, hBeowulf: 2 } }, then: [
          'You name him on Thursday, with the dates. Ilse writes it down without looking up, and he’s gone from the infirmary by Monday.',
        ] },
        { text: 'Keep it to yourself.', hint: 'Toward Feared.', do: { fn: addHard }, then: [
          'You write the doctor’s name down and put it in the drawer under the chess set.',
        ] },
      ] },
      close(),
    ] },
  ]),
];
// The knight in the Institute's roster (features/institute.js), if it's there.
function knightStatus(game, name, what) {
  const inst = game.state.kp?.institute;
  const x = inst?.knights?.find((k) => k.name === name);
  if (!x) return;
  if (what === 'down' && x.status === 'active') { x.status = 'hurt'; x.until = game.state.absTurn + 8; x.why = 'stood down'; }
  else if (what === 'back' && x.status === 'hurt') { x.status = 'active'; delete x.until; delete x.why; }
  else if (what === 'banned' && x.status !== 'fallen') { x.status = 'retired'; x.why = 'banned'; delete x.until; }
}

// The squire: a broken ankle on the yard, and the 04:30 run.
const SQUIRE = [
  crisisEvent('squire', 1, 'THE YARD', 'The squires', [
    'A squire slips on ice on the yard at the 04:30 run, in her steel soles, and breaks her ankle in two places.',
    'She’s thirteen. Her name is Marie Hof. The doctors say a year before she runs again, and maybe she never runs the way she did.',
    'On Thursday her parents are in a Munich paper, under THE HOUSE THAT RUNS CHILDREN ON ICE.',
    'margarethe: It’ll be on the television by Friday.',
    'hedwig: The yard at half past four is three hundred years old, dear. Girls have fallen on it before.',
    { prompt: 'Marie Hof.', choice: [
      { text: 'Go and see her.', hint: 'Schulz +2. Honor +1. Stress +3.', do: { m: { hSchulz: 2, honor: 1, stress: 3 } }, then: [
        { if: POST,
          then: ['You drive to the hospital in Munich and sit with her for an hour. She wants to talk about your last race the whole time. Her mother watches you from the door and doesn’t come in.'],
          else: ['You ring the hospital in Munich from Linder’s office. Marie is so surprised it’s you that she can’t think of anything to say, and then she can’t stop.'] },
      ] },
      { text: 'Pay for all of it, and say so. (Treasury −€40k)', req: { meter: 'treasury', gte: 40 }, lockText: 'The treasury can’t cover it.', hint: 'Fritz +2.', do: { m: { treasury: -40, hFritz: 2 } }, then: [
        'The house pays the hospital, the physio and the family’s train fares, and Margarethe makes sure the paper prints that too.',
      ] },
      { text: 'The run is the run.', hint: 'Geriat +3. Beowulf +2. Fritz −4. Schulz −3. Toward Feared.', do: { m: { hGeriat: 3, hBeowulf: 2, hFritz: -4, hSchulz: -3 }, fn: addHard }, then: [
        'You say it to the paper in those words. Hedwig sends a note up afterwards: Well said.',
      ] },
    ] },
    next(2),
  ]),
  crisisEvent('squire', 2, 'HALF PAST FOUR', 'The squires', [
    'Marie Hof’s parents have a lawyer now. They want the morning run on the yard stopped in winter, and they’ve given the house two weeks.',
    'The run has been at half past four on the yard since before the house had a codex. You’ve done it since you were six.',
    { prompt: 'The winter run.', choice: [
      { text: 'Stop it in winter.', hint: 'Geriat −5. Beowulf −3. Schulz +3. Fritz +3.', do: { m: { hGeriat: -5, hBeowulf: -3, hSchulz: 3, hFritz: 3 } }, then: [
        'From November to March the squires run on the indoor track. The yard is empty at half past four for the first time in anyone’s life, and you go out and run it on your own anyway.',
      ] },
      { text: 'Move it indoors when it’s under zero.', hint: 'Geriat −2. Schulz +1.', do: { m: { hGeriat: -2, hSchulz: 1 } }, then: [
        'A thermometer goes up by the yard door. Walburga’s girls read it at four every morning and ring a bell if it’s under zero.',
      ] },
      { text: 'Keep it.', hint: 'Geriat +2. Fritz −3. Pressure +3. Honor −1.', do: { m: { hGeriat: 2, hFritz: -3, pressure: 3, honor: -1 } }, then: [
        'The family takes the house to court in Munich. It goes on for months, and the papers come to every day of it.',
      ] },
    ] },
    close(),
  ]),
];

// The fire: the old stable block by the outer track.
const FIRE = [
  crisisEvent('fire', 1, 'THE FIRE', 'The Institute', [
    'The old stable block by the outer track catches fire at two in the morning.',
    'Forty aspirants sleep in it. By the time you’re down in the yard in your coat they’re all out, standing on the cobbles in blankets, and Walburga is counting them in her nightgown. Two have gone to the hospital in Munich with smoke in their lungs. The rest are fine.',
    'The fire brigade from the village comes in twenty minutes. The roof goes in before they get a hose on it.',
    '<3 Your heart is going hard.',
    'walburga: Their kit was in there. Their boots, their clothes, all of it. Some of them came from Poland with one bag.',
    { prompt: 'The aspirants.', choice: [
      { text: 'Rebuild it now. (Treasury −€150k)', req: { meter: 'treasury', gte: 150 }, lockText: 'The treasury can’t cover it.', hint: 'Schulz +4. Honor +2.', do: { m: { treasury: -150, hSchulz: 4, honor: 2 } }, then: [
        'The builders start the week after. The aspirants get new kit from Ottokar’s stores, and Walburga writes to every one of their families herself.',
      ] },
      { text: 'Put them in the chapel until next year.', hint: 'Schulz −3. Geriat −3.', do: { m: { hSchulz: -3, hGeriat: -3 } }, then: [
        'Forty camp beds go into the chapel. At the session Hedwig asks whether the house has stopped believing in anything.',
      ] },
      { text: 'Ask the houses to take five each.', hint: 'Schulz +2. Beowulf −2. Geriat −2. Auzmuerzer −2.', do: { m: { hSchulz: 2, hBeowulf: -2, hGeriat: -2, hAuz: -2 } }, then: [
        'Every house takes five. Three of them complain about it in the minutes.',
      ] },
    ] },
    next(2),
  ]),
  crisisEvent('fire', 2, 'THE EAST GATE', 'The Institute', [
    'The fire brigade’s report comes on a Friday. The fire started outside, at the back door of the block, with petrol.',
    'Nobody was on the east gate that night. The guard’s rota says somebody was. The knight on the rota says she was called to the yard at one, and she can’t say who called her.',
    'Nobody is ever charged.',
    { prompt: 'The east gate.', choice: [
      { text: 'Say it at the session.', hint: 'Beowulf −8. Schulz +3. Honor +1.', do: { m: { hBeowulf: -8, hSchulz: 3, honor: 1 } }, then: [
        'You read the report out on Thursday, the line about the gate twice.',
        'heinrich: My guard was where it should be.',
        'player: Then tell me who was on the gate.',
        'He doesn’t answer.',
      ] },
      { text: 'Tell Heinrich, alone.', hint: 'Toward Feared.', do: { fn: addHard }, then: [
        'You tell him in his office, with the door shut. He listens without moving.',
        'heinrich: And you’ll keep it to yourself.',
        'player: For now.',
      ] },
      { text: 'Let it go.', hint: 'Pressure +4. Schulz −2.', do: { m: { pressure: 4, hSchulz: -2 } }, then: [
        'You put the report in a drawer. You think about the back door of the block every night for a week.',
      ] },
    ] },
    close(),
  ]),
];

// The walkout: House Schulz's staff.
const STRIKE = [
  crisisEvent('strike', 1, 'THE WALKOUT', 'House Schulz', [
    'On Monday at five there’s no breakfast.',
    'House Schulz’s staff have walked out: the kitchens, the laundry, the stables, the post room, all of them. They’re at the gate with a table and a thermos. They want eight percent, and a day off a week in summer.',
    'Walburga is at the table with them, in her coat.',
    'walburga: I didn’t start this. I’m not stopping it, either.',
    'player: You sit on the committee.',
    'walburga: I sit on the committee for them, girl. That’s why I’m out here.',
    { prompt: 'The staff.', choice: [
      { text: 'Give them all of it. (Treasury −€120k)', req: { meter: 'treasury', gte: 120 }, lockText: 'The treasury can’t cover it.', hint: 'Ends it. Schulz +6. Beowulf −3. Geriat −2.', do: { m: { treasury: -120, hSchulz: 6, hBeowulf: -3, hGeriat: -2 }, ...setD({ how: 'paid' }) }, then: [
        'Breakfast is on by Tuesday. Walburga shakes your hand at the gate in front of all of them.',
      ] },
      { text: 'Offer half. (Treasury −€60k)', req: { meter: 'treasury', gte: 60 }, lockText: 'The treasury can’t cover it.', hint: 'They might take it. Energy −4, Stress +2 a turn until then.', do: { m: { treasury: -60 }, ...setD({ how: 'half', on: true }) }, then: [
        'walburga: I’ll take it to the table. Don’t expect anything.',
      ] },
      { text: 'Wait them out.', hint: 'Beowulf +2. Schulz −4. Energy −4, Stress +2 a turn.', do: { m: { hBeowulf: 2, hSchulz: -4 }, ...setD({ how: 'wait', on: true }) }, then: [
        'player: The house doesn’t pay people to stand at the gate.',
        'walburga: Then it’ll cook its own dinner.',
      ] },
      { text: 'Have the squires do the work.', hint: 'Ends it. Schulz −10. Beowulf +3. Geriat +2. Honor −2. Toward Feared.', do: { m: { hSchulz: -10, hBeowulf: 3, hGeriat: 2, honor: -2 }, ...setD({ how: 'squires' }, true) }, then: [
        'The squires do the kitchens in shifts, and the laundry, and the post. The staff go back in at the end of the week with nothing.',
      ] },
    ] },
    next(2),
  ]),
  crisisEvent('strike', 2, 'THE SECOND WEEK', 'House Schulz', [
    { if: dIs('how', 'paid'), then: [
      'Ottokar Auzmuerzer’s drivers want eight percent too, by Friday. So does the guard.',
      { prompt: 'Eight percent.', choice: [
        { text: 'Pay them as well. (Treasury −€80k)', req: { meter: 'treasury', gte: 80 }, lockText: 'The treasury can’t cover it.', hint: 'Beowulf +2. Auzmuerzer +3.', do: { m: { treasury: -80, hBeowulf: 2, hAuz: 3 } }, then: ['They get it. Walburga says the kitchens will remember who paid first.'] },
        { text: 'Refuse.', hint: 'Beowulf −3. Auzmuerzer −4. Pressure +3.', do: { m: { hBeowulf: -3, hAuz: -4, pressure: 3 } }, then: ['heinrich: The kitchens get eight and the knights get nothing. I’ll remember that.'] },
      ] },
    ] },
    { if: dIs('how', 'half'), then: [
      'Walburga takes your half to the table at the gate.',
      { check: { stat: 'charisma', dc: 480, label: 'Charisma' },
        pass: ['The table takes it. Breakfast is on by Wednesday.', { do: { m: { hSchulz: 2 } } }],
        fail: ['The table says no. They stay out for another week, and then they take it anyway, and nobody thanks you for it.', { do: { m: { hSchulz: -3, stress: 4, energy: -6 } } }] },
    ] },
    { if: dIs('how', 'wait'), then: [
      'It’s the second week. The squires are eating bread and cheese out of the cellar, and you train in kit that’s been washed in the bath.',
      { prompt: 'The gate.', choice: [
        { text: 'Pay them in full now. (Treasury −€150k)', req: { meter: 'treasury', gte: 150 }, lockText: 'The treasury can’t cover it.', hint: 'Ends it. Schulz +2.', do: { m: { treasury: -150, hSchulz: 2 } }, then: ['walburga: You could have done that two weeks ago.', 'player: I know.'] },
        { text: 'Keep waiting.', hint: 'Schulz −6. Pressure +5.', do: { m: { hSchulz: -6, pressure: 5 } }, then: ['They come back the Monday after, with nothing. Walburga doesn’t sit next to you at the next session, or the one after.'] },
      ] },
    ] },
    { if: dIs('how', 'squires'), then: [
      'The squires’ parents write to the house. Their daughters came to the Institute to be knighted, they say, and they’ve been washing knights’ socks.',
      { prompt: 'The parents.', choice: [
        { text: 'Write back to every one yourself.', hint: 'Fritz +1. Stress +3.', do: { m: { hFritz: 1, stress: 3 } }, then: ['It takes three nights. You write the same four lines forty times, and sign each one.'] },
        { text: 'Leave the letters.', hint: 'Fritz −3. Honor −1.', do: { m: { hFritz: -3, honor: -1 } }, then: ['Two of the letters turn up in a Munich paper the week after.'] },
      ] },
    ] },
    { do: setD({ on: false }), silent: true },
    close(),
  ]),
];

const CRISIS_EVENTS = [...THREAT, ...HEIR, ...DOPING, ...SQUIRE, ...FIRE, ...STRIKE];
// ── the panel: only while a crisis is on ──
const STAGES = { threat: 3, heir: 2, doping: 2, squire: 2, fire: 2, strike: 2 };
const HOW = {
  guard: 'Beowulf’s knights on you', police: 'The police', drawer: 'Told nobody',
  order: 'Ordered her home', talked: 'She talked to you', failed: 'She hung up', free: 'Let her go',
  stood: 'Stood by her', down: 'Stood her down', silent: 'Said nothing',
  paid: 'Paid in full', half: 'Offered half', wait: 'Waiting them out', squires: 'The squires do the work',
};
function crisisView(game) {
  const s = game.state;
  const cr = intrigue(game).crisis;
  if (!cr) return { blocks: [] };
  const n = cr.next - s.absTurn;
  const d = cr.d || {};
  const rows = [];
  if (cr.id === 'doping') rows.push({ name: 'The knight', desc: d.from ? `${d.knight} · House ${HOUSE_BY_ID[d.from]?.short || d.from}` : d.knight || '' });
  if (d.how) rows.push({ name: 'Your call', desc: HOW[d.how] || d.how });
  if (cr.id === 'strike' && d.on) rows.push({ name: 'No kitchens', desc: 'Until it ends.', right: 'Energy −4 · Stress +2 a turn', tone: 'down' });
  return { blocks: [
    { head: CRISES[cr.id].label.toUpperCase(), sub: `Part ${Math.min(cr.stage, STAGES[cr.id] || cr.stage)} of ${STAGES[cr.id] || '?'} · ${n > 0 ? `next in ${n} turn${n === 1 ? '' : 's'}` : 'now'}` },
    ...(rows.length ? [{ list: rows }] : []),
    ...(game.state.traits.includes('k_feared') ? [] : [{ text: `Hard choices: ${hardness(game)} of 4 toward Feared.`, tone: 'dim' }]),
  ] };
}
const crisisOn = (ctx) => !!ctx.game.state.kp?.intrigue?.crisis;

export default {
  events: CRISIS_EVENTS,
  panels: [
    { id: 'crisis', label: 'Crisis', desc: 'The crisis on now.', when: { fn: crisisOn }, title: 'CRISIS', render: crisisView },
  ],
  hooks: {
    turnStart(game) { crisisTurn(game); return null; },
    // The walkout, while it lasts: no kitchens, no laundry.
    turnEnd(game) {
      const cr = game.state.kp?.intrigue?.crisis;
      if (cr?.id === 'strike' && cr.d?.on) return { m: { energy: -4, stress: 2 } };
      return null;
    },
  },
};
