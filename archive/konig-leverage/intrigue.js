// Zugzwang König, round three (docs/konig/PLAN.md §5, 135 and 138): intrigue. Leverage on the houses,
// and the crises that break the routine. A feature module: see features/index.js.
//
// LEVERAGE (135). What she finds out about a house becomes a card: { id, house, what, src, at }. She
// holds four at most (a crisis can push a fifth in; the oldest goes). Where they come from:
//   konig.intrigue.overheard   the turn after a session, now and then: two heads talking after the call
//   konig.intrigue.tapes       House Müller pleased (60%+): a tape that ran on after the race
//   konig.intrigue.zange       Socialize with Zange (she lives near König): what she's seen
//   House Business             now and then a house tells her something about its rival (a notice)
//   the crises below           four of them can end with one
// Spending one: at a committee motion, a house voting against her side can be turned (committee.js
// motion() calls the hook set here, setMotionLeverage); when a hostile house is about to act against
// her (mech.js flags.sabotage), a turnStart rule plays konig.intrigue.sabotage first, and spending the
// card clears the flag, so the house's scene doesn't play. Every spend adds 1 to kp.hard (Feared,
// features/traits.js). A spent card can come back on her: 20% the first time on a house, +20% for each
// one spent on that house before (80% at most); 2–5 turns later, konig.intrigue.backlash: that house
// −15 (−10 before she's Head), Honor −3, Pressure +6, stress +5.
//
// CRISES (138). About once a year before she's Head (only the threat can come then), more often after:
// one at a time, each once a run, 2–3 scenes a few turns apart (konig.intrigue.crisis.<id>.<n>, queued
// by the turnStart hook, never on a session turn). Not at war (a crisis open when the war starts just
// stops), not around Mother's death, the funeral and the attack (2003, turns 11–19), not over the
// graduation (2004 from turn 20), not before the coronation once she's home.
//   threat   letters, a photograph, the man (any phase)          · can give a card on Beowulf (Bavaria)
//   heir     Adelheid Geriat signs in France (Head)              · can give a card on Geriat
//   doping   a knight's positive test (Head)                     · can give a card on Asche
//   squire   a squire breaks her ankle on the yard (Head)
//   fire     the old stable block burns (Head, home)             · can give a card on Beowulf
//   strike   House Schulz's staff walk out (Head, home)
//
// State: s.kp.intrigue = { cards, spent: [{ id, house, what, how, at }], used: { house: n }, seen: [ids],
//   backlash: [{ house, what, at }], crisis: { id, stage, next, queuedAt, d } | null, done: [ids],
//   lastCrisis, zStop }.
import { SeededRNG } from '../../../../engine/rng.js';
import * as C from '../committee.js';
import { HOUSES, HOUSE_BY_ID, RIVAL, atWar, setMotionLeverage } from '../committee.js';
import { sessionDue } from '../mech.js';
import { KNIGHTS } from '../../../cast.js';
import * as INST from './institute.js';

const MAX_CARDS = 4;
const kpOf = (s) => (s.kp ||= { goals: [], last: {}, touch: {} });
export function intrigue(game) {
  const k = kpOf(game.state);
  return (k.intrigue ||= { cards: [], spent: [], used: {}, seen: [], backlash: [], crisis: null, done: [], lastCrisis: -99 });
}
const S = (ctx) => ctx.game.state;
const F = (ctx) => ctx.game.state.flags;
const post = (game) => game.state.time.phase === 'post';
const headOf = (game, id) => (id === 'linder' && game.state.flags.mokaHead ? 'linder' : HOUSE_BY_ID[id].head);
const firstOf = (game, id) => game.name(headOf(game, id)).split(' ')[0];
const sys = (text) => ({ text, style: 'sys' });

// ── the secrets ──
// Each is one fact about one house. A source shows it only if it has lines for that source.
//   overheard: two heads after the session · tape: what the camera caught · zange: { lines, when? }
//   gossip: what the rival house lets slip during House Business (a notice)
const SECRETS = [
  { id: 'beowulf.pay', house: 'beowulf',
    what: 'Heinrich Beowulf has paid four of his knights twice since the summer, and the secretary never noticed.',
    overheard: ['heinrich: Four of them, since the summer. Paid twice. The secretary adds up the totals and never reads the names.', 'hedwig: You are naughty, Heinrich.', 'heinrich: They earned it.'],
    gossip: 'Heinrich has paid some of his knights twice this year, out of the guard’s budget.' },
  { id: 'beowulf.bets', house: 'beowulf',
    what: 'A Müller tape shows Heinrich Beowulf at the betting windows at Hoppegarten, with two of his knights in uniform.',
    tape: ['It’s the betting hall at Hoppegarten. Two knights of the guard are in the queue in uniform, with slips in their hands, and the codex forbids it.', 'Heinrich Beowulf is standing right behind them, with a slip of his own.'] },
  { id: 'beowulf.school', house: 'beowulf',
    what: 'The guard carries the satellite school’s money in cash, every month, in a sports bag.',
    zange: { when: (game) => !game.state.flags.schoolExposed, lines: ['zange: The money for the school. It come every month in the car of the guard, in a sports bag. Two knights carry it. Always the same two.'] } },
  { id: 'beowulf.teachers', house: 'beowulf',
    what: 'Heinrich Beowulf still pays two teachers from the closed school, out of the guard’s budget.',
    zange: { when: (game) => !!game.state.flags.schoolExposed, lines: ['zange: Herr Beowulf still pay two teachers from the school. From the guard money. I see the envelopes, at the gate, on Fridays.'] } },
  { id: 'fritz.minutes', house: 'fritz',
    what: 'Margarethe Fritz gives the committee’s minutes to the Munich papers.',
    overheard: ['margarethe: (into her own phone) No, Monday. Run it Monday. Leave her name out until I say so.', 'ottokar: Who was that?', 'margarethe: My sister.'],
    zange: { when: post, lines: ['zange: Frau Fritz’s car come to the Institute at night. Wednesday, before the session. A man from the newspaper sit in it with her. One hour.'] },
    gossip: 'Margarethe Fritz is the one who gives the session minutes to the Munich papers.' },
  { id: 'fritz.tv', house: 'fritz',
    what: 'A Müller tape shows Margarethe Fritz taking a number from the head of a French TV channel at Longchamp.',
    tape: ['It’s the members’ stand at Longchamp. Margarethe Fritz is sitting with the head of a French television channel, and they’re laughing at something.', 'He writes a number on a napkin. She reads it, folds it twice and puts it in her bag.'] },
  { id: 'linder.newmarket', house: 'linder',
    what: 'Anselm Linder is talking to a yard in Newmarket about selling the Linder contract.',
    when: (game) => !game.state.flags.mokaHead,
    overheard: ['anselm: Another letter from Newmarket. If the contract runs a fifth generation, it runs for more money. Or it goes to them.', 'ottokar: Does your son know?', 'anselm: No. And he won’t.'],
    gossip: 'Anselm Linder has had letters from a yard in Newmarket about the Linder contract.' },
  { id: 'muller.maps', house: 'muller',
    what: 'Konrad Müller sold House Müller’s old pace maps to an English yard.',
    overheard: ['konrad: Only the old pace maps! Nobody reads the old ones. And the English paid very well, actually, for something nobody reads.', 'ilse: Konrad.', 'konrad: Well, they did.'],
    gossip: 'Konrad Müller sold copies of his old pace maps to an English yard.' },
  { id: 'asche.knee', house: 'asche',
    what: 'Ilse Asche signed a squire fit to run on a knee she knew was bad.',
    overheard: ['ilse: I signed the Weiß girl fit. The knee isn’t fine. But the season is the season.', 'walburga: That’s a child’s knee, Ilse.', 'ilse: And it’s signed.'],
    gossip: 'Ilse Asche signed a squire fit to run, and the girl’s knee was bad.' },
  { id: 'asche.pills', house: 'asche',
    what: 'An Asche doctor takes pills out of the Institute infirmary at night.',
    zange: { when: post, lines: ['zange: The doctor of Frau Asche. The tall one. He take pills from the infirmary at night, in the pocket of the coat. Tuesday and Friday.'] } },
  { id: 'schulz.christmas', house: 'schulz',
    what: 'Walburga Schulz takes money from the kitchen accounts every year for the staff’s Christmas.',
    overheard: ['walburga: A little from the coffee money every year, for the girls’ Christmas. Twenty years. Nobody’s ever missed it.', 'konrad: I’d have noticed. If I’d looked, I mean.', 'walburga: You never look, Konrad.'],
    gossip: 'Walburga Schulz takes a little out of the kitchen accounts every year, for the staff’s Christmas.' },
  { id: 'auzmuerzer.flights', house: 'auzmuerzer',
    what: 'House Auzmuerzer books every flight through Ottokar’s brother-in-law, at twice the price.',
    overheard: ['ottokar: My brother-in-law books every flight. At his own price, naturally. Permit me, it’s a family firm.', 'heinrich: It’s twice the price, Ottokar.', 'ottokar: It’s a very good firm.'],
    gossip: 'House Auzmuerzer books every flight through Ottokar’s brother-in-law, at twice the price.' },
  { id: 'auzmuerzer.steward', house: 'auzmuerzer',
    what: 'A Müller tape shows Ottokar Auzmuerzer paying a steward at Baden.',
    tape: ['It’s the paddock at Baden-Baden. Ottokar Auzmuerzer hands one of the stewards an envelope, a thick one.', 'The steward puts it inside his jacket without opening it, and they shake hands.'] },
  { id: 'geriat.list', house: 'geriat',
    what: 'Hedwig Geriat keeps squires with foreign parents off the knighting list.',
    overheard: ['hedwig: The Kaya girl, with the Turkish father. Lovely times, I grant you. She won’t be knighted while I’m alive, dear.', 'heinrich: Then live a long time.'],
    gossip: 'Hedwig Geriat keeps squires with foreign parents off the knighting list, whatever their times.' },
  { id: 'geriat.papers', house: 'geriat',
    what: 'House Geriat’s office kept papers on the school girls’ families, and sent back the ones with the wrong blood.',
    zange: { lines: ['zange: Frau Geriat’s office write the papers about our families. Who is the mother, who is the father, from where. If the blood is not good, the girl go back.', 'zange: My papers say good. I see them one time.'] } },
  // From the crises (given by the crisis scenes, never by a source).
  { id: 'beowulf.cells', house: 'beowulf', crisis: true, what: 'Heinrich Beowulf’s guard broke a prisoner’s fingers in the cells at the Institute.' },
  { id: 'beowulf.gate', house: 'beowulf', crisis: true, what: 'Heinrich Beowulf’s guard left the east gate open the night of the fire, and lied about it on the rota.' },
  { id: 'geriat.lists', house: 'geriat', crisis: true, what: 'You have Adelheid’s copies of her grandmother’s lists: which squires have the right blood.' },
  { id: 'asche.doctor', house: 'asche', crisis: true, what: 'An Asche doctor gave a knight a banned painkiller before Hoppegarten, and told her it was allowed.' },
];
const SECRET = Object.fromEntries(SECRETS.map((x) => [x.id, x]));

export const cardsOf = (game) => intrigue(game).cards;
export const cardFor = (game, house) => intrigue(game).cards.find((c) => c.house === house && !voided(game, c)) || null;
// Anselm's secret means nothing once Moka has the chair.
const voided = (game, c) => c.house === 'linder' && !!game.state.flags.mokaHead;
const known = (game, id) => intrigue(game).seen.includes(id);

// Give her a card. → the card, or null if she's had it already.
export function giveCard(game, id, src) {
  const I = intrigue(game);
  const x = SECRET[id];
  if (!x || I.seen.includes(id)) return null;
  I.seen.push(id);
  const card = { id, house: x.house, what: x.what, src, at: game.state.absTurn };
  I.cards.push(card);
  while (I.cards.length > MAX_CARDS + 1) I.cards.shift();
  return card;
}
const gotLine = (game, id) => sys(`You have something on ${HOUSE_BY_ID[SECRET[id].house].name} now. KÖNIGSSTÄTTEN → Leverage.`);
// A beat: give the card and say so.
const give = (id, src) => (ctx) => (giveCard(ctx.game, id, src) ? [gotLine(ctx.game, id)] : []);

// Secrets a source can still show: not seen, the house not hostile to the idea (Linder under Moka), the
// source's own condition.
function open(game, src) {
  return SECRETS.filter((x) => x[src] && !x.crisis && !known(game, x.id)
    && (!x.when || x.when(game))
    && (src !== 'zange' || !x.zange.when || x.zange.when(game))
    && !cardFor(game, x.house));
}
const roomForCards = (game) => intrigue(game).cards.filter((c) => !voided(game, c)).length < MAX_CARDS;

// Spend a card (how: 'motion' | 'sabotage'). The backlash roll is made now; it lands later.
export function spend(game, card, how) {
  const s = game.state;
  const I = intrigue(game);
  I.cards = I.cards.filter((c) => c !== card && c.id !== card.id);
  const prev = I.used[card.house] || 0;
  I.used[card.house] = prev + 1;
  I.spent.push({ id: card.id, house: card.house, what: card.what, how, at: s.absTurn });
  const k = kpOf(s);
  k.hard = (k.hard || 0) + 1;
  const rng = new SeededRNG(`lev-${s.seed}-${s.absTurn}-${card.id}`);
  const p = Math.min(0.8, 0.2 + 0.2 * prev);
  if (rng.next() < p) I.backlash.push({ house: card.house, what: card.what, at: s.absTurn + rng.int(2, 5) });
}

// What she says, and what the head says back, when she uses it.
const LEAN = {
  beowulf: ['heinrich: Who told you that?', 'player: Vote with me.', 'heinrich: …This once.'],
  fritz: ['margarethe: Well. You are your mother’s daughter after all.'],
  linder: ['anselm: I see. Yes. All right.'],
  muller: ['konrad: That’s… I wouldn’t draw it like that. But all right. All right.'],
  asche: ['ilse: Noted.'],
  schulz: ['walburga: You’d use that? On me?', 'player: Yes.', 'walburga: Fine. Fine, Miss König.'],
  auzmuerzer: ['ottokar: Permit me to… Yes. Of course. Yes.'],
  geriat: ['hedwig: How clever of you, dear.'],
};
function leanBeats(game, id) {
  const how = post(game)
    ? `In the five minutes before the count you walk round the long table and bend down next to ${firstOf(game, id)}. You say what you know in one sentence, quietly.`
    : `The secretary gives the houses five minutes before the count. You ring ${HOUSE_BY_ID[id].name} on Linder’s other line and say what you know in one sentence.`;
  return [how, ...LEAN[id]];
}

// ── the motion hook (committee.js motion() calls it before the count) ──
// A house voting against her side, that she has a card on: she can turn it. Two such houses at most.
setMotionLeverage((ctx, mo, votes, count) => {
  const g = ctx.game;
  const side = g.state.flags.motionSide;
  if (!side || g.state.time.phase === 'pre') return null;
  const offers = HOUSES.filter((h) => votes[h.id] && votes[h.id] !== side).map((h) => ({ h, card: cardFor(g, h.id) })).filter((x) => x.card).slice(0, 2);
  if (!offers.length) return null;
  return [
    `~ ${offers.map((o) => o.h.name).join(' and ')} ${offers.length > 1 ? 'are' : 'is'} going to vote against you. You have something on ${offers.length > 1 ? 'both of them' : 'it'}.`,
    { prompt: 'Before the count.', choice: [
      ...offers.map((o) => ({
        text: `Use what you have on ${o.h.name}.`,
        hint: `${o.h.short} votes with you. You lose the card. They may find out.`,
        then: [
          { do: { fn: (c) => { spend(c.game, o.card, 'motion'); } }, silent: true },
          ...leanBeats(g, o.h.id),
          (c) => count(c, [o.h.id]),
        ],
      })),
      { text: 'Let them vote.', hint: 'Keep what you have.', then: [(c) => count(c)] },
    ] },
  ];
});

// ── the scenes: where cards come from, using one on a sabotage, the backlash ──
const SOURCE_NOTE = { overheard: 'Heard after a session.', tape: 'On a Müller tape.', zange: 'From Zange.', gossip: 'Let slip during House Business.', crisis: 'From a crisis.' };

// The turn after a session, now and then.
const OVERHEARD = {
  id: 'konig.intrigue.overheard', trigger: 'turn', once: false, cooldown: 16, chance: 0.2, priority: 22, card: false,
  title: 'AFTER THE SESSION', sub: 'The long room',
  when: { all: [{ not: { phase: 'pre' } }, { fn: (ctx) => S(ctx).absTurn % 4 === 2 && roomForCards(ctx.game) && open(ctx.game, 'overheard').length > 0 }] },
  beats: [(ctx) => {
    const g = ctx.game;
    const list = open(g, 'overheard');
    const x = list[Math.floor(new SeededRNG(`ovh-${g.state.seed}-${g.state.absTurn}`).next() * list.length)];
    if (!x) return [];
    return [
      post(g)
        ? 'After Thursday’s session you stop on the stairs below the long room to fix a buckle on your boot. Two of them come out above you, still talking, and they don’t look down.'
        : 'After Thursday’s session you’re slow to put the phone down, and the line to the long room stays open. Somebody has left the speakerphone on, and two of them are still at the table.',
      ...x.overheard,
      post(g) ? 'They go down the other stairs.' : 'Somebody finds the button, and the line goes dead.',
      give(x.id, 'overheard'),
    ];
  }],
};

// House Müller, pleased, sends tapes; one of them runs on after the race.
const TAPES = {
  id: 'konig.intrigue.tapes', trigger: 'turn', once: false, cooldown: 16, chance: 0.15, priority: 21, card: false,
  title: 'THE TAPES', sub: 'House Müller',
  when: { all: [{ not: { phase: 'pre' } }, { meter: 'hMuller', gte: 60 }, { fn: (ctx) => roomForCards(ctx.game) && open(ctx.game, 'tape').length > 0 }] },
  beats: [(ctx) => {
    const g = ctx.game;
    const list = open(g, 'tape');
    const x = list[Math.floor(new SeededRNG(`tape-${g.state.seed}-${g.state.absTurn}`).next() * list.length)];
    if (!x) return [];
    return [
      post(g)
        ? 'Konrad Müller sends a box of tapes up from the archive, every European race of the month, with his labels on the spines.'
        : 'A box of tapes comes from House Müller, every European race of the month, with Konrad’s labels on the spines.',
      'You watch them in the evening. On one of them the camera keeps running after the finish, because whoever was filming forgot to stop, and it swings round.',
      ...x.tape,
      'Konrad’s note on the box doesn’t mention it. He never watches past the finish.',
      { prompt: 'The tape.', choice: [
        { text: 'Keep it.', hint: 'A card on the house. Self-worth −1.', do: { m: { worth: -1 } }, then: [
          'You write nothing on the label, and put it in the drawer under the chess set.',
          give(x.id, 'tape'),
        ] },
        { text: 'Tape over it.', hint: 'No card.', then: ['You tape the Arima Kinen over it, the whole race, start to finish.'] },
      ] },
    ];
  }],
};

// Zange, living near her, tells her what she's seen (once she's said stop, she stops).
const ZANGE = {
  id: 'konig.intrigue.zange', pool: 'social:zange', once: false, cooldown: 12, priority: 30,
  title: 'ZANGE',
  when: { all: [{ flag: 'zWithKonig' }, { fn: (ctx) => !intrigue(ctx.game).zStop && roomForCards(ctx.game) && open(ctx.game, 'zange').length > 0 }] },
  beats: [(ctx) => {
    const g = ctx.game;
    const list = open(g, 'zange');
    const x = list[Math.floor(new SeededRNG(`zint-${g.state.seed}-${g.state.absTurn}`).next() * list.length)];
    if (!x) return [];
    const stop = { do: { fn: (c) => { intrigue(c.game).zStop = true; } }, silent: true };
    if (F(ctx).zRoute === 'leash') {
      return [
        'Zange is waiting outside your door with her hands behind her back.',
        'zange: Report.',
        'player: Go on.',
        ...x.zange.lines,
        'player: Who told you that?',
        'zange: Nobody. I watch.',
        { prompt: 'Zange.', choice: [
          { text: 'Keep it.', hint: 'A card on the house. Self-worth −1.', do: { m: { worth: -1 } }, then: ['player: Good. Keep watching.', 'zange: Yes, Head of Estate.', give(x.id, 'zange')] },
          { text: 'Tell her to stop watching the houses.', hint: 'No card, and no more from her.', do: { bond: { zange: -1 } }, then: ['player: Stop. The houses aren’t yours to watch.', 'zange: …Yes.', 'She stays where she is, waiting for the next order.', stop] },
        ] },
      ];
    }
    return [
      'Zange asks if she can tell you something, and then she doesn’t, for a while.',
      'zange: At the school they show us things. Before. I think maybe you should know this one. Is it wrong, to tell?',
      'player: Tell me, and I’ll tell you if it’s wrong.',
      ...x.zange.lines,
      { prompt: 'Zange.', choice: [
        { text: 'Thank her.', hint: 'A card on the house.', do: { bond: { zange: 1 } }, then: ['player: It isn’t wrong. Thank you.', 'She nods. Then she smiles about it, a little.', give(x.id, 'zange')] },
        { text: 'Tell her she doesn’t have to do this anymore.', hint: 'No card, and no more from her. Zange +3.', do: { bond: { zange: 3 } }, then: ['player: You don’t have to bring me things. That was the school. You don’t work for anyone now.', 'zange: Not for you?', 'player: Not like that.', 'She thinks about it all through dinner.', stop] },
      ] },
    ];
  }],
};

// A hostile house is about to act against her, and she has something on it (the rule below plays this
// before the turn's events are picked; clearing flags.sabotage stops the house's own scene).
const SABOTAGE = {
  id: 'konig.intrigue.sabotage', once: false, card: false,
  title: 'A WORD IN ADVANCE', sub: 'Hostile · you have something on it',
  beats: [(ctx) => {
    const g = ctx.game;
    const id = F(ctx).sabotage;
    const h = HOUSE_BY_ID[id];
    const card = cardFor(g, id);
    if (!h || !card) return [];
    return [
      `The committee’s secretary rings you.`,
      `secretary: ${F(ctx).head ? 'Head of Estate' : 'Heiress'}. ${h.name} is going to make trouble for you this week. I thought you’d want to know.`,
      `~ What you have on ${h.name}: ${card.what}`,
      { prompt: `${h.name}.`, choice: [
        { text: `Tell ${firstOf(g, id)} what you know.`, hint: 'Stops it. You lose the card. They may find out.',
          do: { fn: (c) => { spend(c.game, card, 'sabotage'); c.game.state.flags.sabotage = false; } },
          then: [
            post(g) ? `You find ${firstOf(g, id)} in the corridor outside the long room and say it in one sentence.` : `You ring ${h.name} and say it in one sentence.`,
            ...LEAN[id].filter((l) => !l.startsWith('player: Vote')).slice(0, 1),
            `Nothing happens that week.`,
          ] },
        { text: 'Keep it.', hint: 'Keep the card. The house acts.', then: ['player: Thank you.', 'You put the phone down.'] },
      ] },
    ];
  }],
};

// The house finds out.
const BACKLASH_LINES = {
  beowulf: (g) => [
    'Heinrich Beowulf finds out who has been talking about his house. It takes him a week.',
    'At Thursday’s session he reads out the guard’s new rota, and you’re not on it. No knights on your race days, and nobody on your door.',
    'heinrich: The guard protects the house. You know so much, you can protect yourself.',
  ],
  fritz: (g) => [
    'Margarethe Fritz finds out what you used, and on whom.',
    `On Monday a Munich weekly runs four pages on you: the fan at night, the boots, your sister${g.state.flags.motherDead ? ', your mother’s funeral' : ''}. All of it is right.`,
    'margarethe: I couldn’t stop it this time, Zugzwang. I didn’t try.',
  ],
  linder: (g) => [
    'Anselm Linder finds out that you know about Newmarket, and that you used it.',
    'He doesn’t shout. He writes Moka a letter, and Moka reads it in front of you and folds it up very small.',
    'linder: My father says I am to do my work and leave the rest. I am sorry.',
  ],
  muller: (g) => [
    'Konrad Müller finds out, and takes it very badly.',
    'He stops sending notes on your fields. Then he sends the committee a paper about you, forty pages, every habit you have in a race, with diagrams.',
    'konrad: It’s accurate. You of all people can’t object to accurate.',
  ],
  asche: (g) => [
    'Ilse Asche finds out.',
    'On Thursday your medical file goes to every house, with a cover note in her hand: your sleep, the fan, your weight, your stress, the lot.',
    'ilse: The committee has a right to know who it’s following.',
  ],
  schulz: (g) => [
    'Walburga Schulz finds out what you used against her, and she tells the kitchens. By the evening the whole staff knows.',
    'Nobody is rude to you. Nobody does anything for you that they don’t have to, either, and your coffee comes up cold for a month.',
    'walburga: Christmas money. You used the girls’ Christmas money on me.',
  ],
  auzmuerzer: (g) => [
    'Ottokar Auzmuerzer finds out.',
    'For the next two months every trip you make is on the last flight of the day, and every hotel is the one furthest from the course.',
    'ottokar: Permit me. They were the only seats.',
  ],
  geriat: (g) => [
    'Hedwig Geriat finds out. She doesn’t say a word about it to you.',
    'At Thursday’s session she reads a page of the codex into the minutes: what the house did in 1871 to a Head of Estate who kept files on her own houses. They put her out of the chair.',
    'hedwig: Only history, dear.',
  ],
};
const dueBacklash = (game) => intrigue(game).backlash.find((b) => b.at <= game.state.absTurn) || null;
const BACKLASH = {
  id: 'konig.intrigue.backlash', trigger: 'turn', once: false, priority: 32, card: false,
  title: 'FOUND OUT', sub: 'Leverage',
  when: { all: [{ not: { phase: 'pre' } }, { fn: (ctx) => !!dueBacklash(ctx.game) }] },
  beats: [(ctx) => {
    const g = ctx.game;
    const b = dueBacklash(g);
    if (!b) return [];
    const I = intrigue(g);
    I.backlash = I.backlash.filter((x) => x !== b);
    const h = HOUSE_BY_ID[b.house];
    return [
      ...BACKLASH_LINES[b.house](g),
      '<3 You can hear your own heart.',
      { do: { m: { [h.meter]: F(ctx).head ? -15 : -10, honor: -3, pressure: 6, stress: 5 } } },
    ];
  }],
};

// House Business: now and then the house tells her something about its rival (after the action).
function gossip(game, sel) {
  const s = game.state;
  if (sel?.action !== 'path:business') return null;
  const biz = kpOf(s).biz || {};
  const seen = Object.entries(biz).find(([, t]) => t === s.absTurn)?.[0];
  if (!seen || !roomForCards(game)) return null;
  const rival = RIVAL[seen];
  if (new SeededRNG(`goss-${s.seed}-${s.absTurn}`).next() >= 0.06) return null;
  const x = open(game, 'gossip').find((y) => y.house === rival);
  if (!x || !giveCard(game, x.id, 'gossip')) return null;
  game.notice(`At ${HOUSE_BY_ID[seen].name}, ${firstOf(game, seen)} lets something slip about ${HOUSE_BY_ID[rival].name}: ${x.gossip} You have something on them now.`, 'info');
  return null;
}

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
const setD = (o) => ({ fn: (ctx) => { Object.assign(intrigue(ctx.game).crisis?.d || {}, o); } });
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
      { text: 'Give it to House Beowulf.', hint: 'Beowulf +2. Knights at your races. Stress +5.', do: { m: { hBeowulf: 2, stress: 5 }, ...setD({ how: 'guard' }) }, then: [
        'heinrich: Two of my knights on you until this is over. Don’t argue with me.',
        'player: I wasn’t going to.',
      ] },
      { text: 'Take it to the police.', hint: 'Fritz −2: it gets in the papers. Pressure −3.', do: { m: { hFritz: -2, pressure: -3 }, ...setD({ how: 'police' }) }, then: [
        'The police take it seriously and politely, and by Friday somebody has told the papers.',
        'margarethe: Next time, Zugzwang, you call me first.',
      ] },
      { text: 'Put it in a drawer.', hint: 'Nobody knows. Stress +10. Pressure +4.', do: { m: { stress: 10, pressure: 4 }, ...setD({ how: 'drawer' }) }, then: [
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
      { text: 'Somewhere else, for now.', hint: 'Stress −4.', do: { m: { stress: -4 } }, then: [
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
      { text: 'Leave him to the guard.', if: POST, hint: 'Beowulf +3. Self-worth −3. A card on Beowulf.', do: { m: { hBeowulf: 3, worth: -3 } }, then: [
        'You leave him to Heinrich’s guard, and you don’t ask.',
        'A week later Ilse Asche mentions, in passing, that a man in the cells at the Institute broke two fingers in a door.',
        give('beowulf.cells', 'crisis'),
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
      { text: 'Order her home.', hint: 'Geriat +4. Fritz −3. She may not come.', do: { m: { hGeriat: 4, hFritz: -3 }, ...setD({ how: 'order' }) }, then: [
        'You write it out yourself, one paragraph, the house’s order to a knight, and fax it to Chantilly.',
        'Nothing comes back.',
      ] },
      { text: 'Call her yourself.', hint: 'She might talk to you.', check: { stat: 'charisma', dc: 520 },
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
      { text: 'Take the lists.', if: dIs('how', 'talked'), hint: 'The page comes out. Geriat −2. A card on Geriat.', do: { m: { hGeriat: -2 } }, then: [
        'They come by courier two days later, forty pages in Hedwig’s secretary’s typing. You read every one.',
        'The interview runs without page two.',
        give('geriat.lists', 'crisis'),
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
      { text: 'Stand by her.', hint: 'Beowulf +3. Fritz −2. If the second sample is positive, it costs you.', do: { m: { hBeowulf: 3, hFritz: -2 }, ...setD({ how: 'stood' }) }, then: [
        'You say it to the papers yourself, in one sentence. The house stands by its knight.',
      ] },
      { text: 'Stand her down until Cologne.', hint: 'Beowulf −3. Fritz +2. She doesn’t race.', do: { m: { hBeowulf: -3, hFritz: 2 }, fn: (ctx) => { Object.assign(D(ctx), { how: 'down' }); knightStatus(ctx.game, K(ctx), 'down'); } }, then: [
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
        { text: 'Keep it to yourself.', hint: 'A card on Asche.', then: [
          'You write the doctor’s name on a card and put it in the drawer under the chess set.',
          give('asche.doctor', 'crisis'),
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
      { text: 'The run is the run.', hint: 'Geriat +3. Beowulf +2. Fritz −4. Schulz −3.', do: { m: { hGeriat: 3, hBeowulf: 2, hFritz: -4, hSchulz: -3 } }, then: [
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
      { text: 'Keep it.', hint: 'Geriat +2. Fritz −3. Pressure +3. They go to court.', do: { m: { hGeriat: 2, hFritz: -3, pressure: 3, honor: -1 } }, then: [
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
      { text: 'Tell Heinrich, alone.', hint: 'A card on Beowulf.', then: [
        'You tell him in his office, with the door shut. He listens without moving.',
        'heinrich: And you’ll keep it to yourself.',
        'player: For now.',
        give('beowulf.gate', 'crisis'),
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
      { text: 'Offer half. (Treasury −€60k)', req: { meter: 'treasury', gte: 60 }, lockText: 'The treasury can’t cover it.', hint: 'They might take it.', do: { m: { treasury: -60 }, ...setD({ how: 'half', on: true }) }, then: [
        'walburga: I’ll take it to the table. Don’t expect anything.',
      ] },
      { text: 'Wait them out.', hint: 'No food or laundry: energy and stress every turn until it ends. Beowulf +2. Schulz −4.', do: { m: { hBeowulf: 2, hSchulz: -4 }, ...setD({ how: 'wait', on: true }) }, then: [
        'player: The house doesn’t pay people to stand at the gate.',
        'walburga: Then it’ll cook its own dinner.',
      ] },
      { text: 'Have the squires do the work.', hint: 'Ends it. Schulz −10. Beowulf +3. Geriat +2. Honor −2.', do: { m: { hSchulz: -10, hBeowulf: 3, hGeriat: 2, honor: -2 }, ...setD({ how: 'squires' }) }, then: [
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

// ── the panel ──
function leverageView(game) {
  const s = game.state;
  const I = intrigue(game);
  const blocks = [];
  const live = I.cards.filter((c) => !voided(game, c));
  blocks.push({ head: 'WHAT YOU HAVE ON THE HOUSES', sub: `${live.length} of ${MAX_CARDS}` });
  if (live.length) {
    for (const c of live) {
      const h = HOUSE_BY_ID[c.house];
      const n = I.used[c.house] || 0;
      blocks.push({ text: `${h.name} · ${Math.round(s.m[h.meter] ?? 0)}%: ${c.what}`, tone: null });
      blocks.push({ text: `${SOURCE_NOTE[c.src] || ''}${n ? ` You’ve used ${n} on this house before.` : ''}`, tone: 'dim' });
    }
  } else blocks.push({ text: 'Nothing right now.', tone: 'dim' });
  blocks.push({ text: 'Use one at a motion, on a house voting against you (it votes with you), or when a hostile house is about to act against you (it stops). The house may find out: the more you’ve used on it, the likelier. A house that finds out hits back hard.', tone: 'dim' });
  if (I.spent.length) {
    blocks.push({ head: 'USED' });
    blocks.push({ pre: I.spent.slice(-5).reverse().map((x) => `${HOUSE_BY_ID[x.house].short.padEnd(11)} ${x.how === 'motion' ? 'at a vote  ' : 'a sabotage '}  ${x.what}`).join('\n') });
  }
  if (I.crisis) {
    const cr = I.crisis;
    blocks.push({ head: 'GOING ON' });
    blocks.push({ text: `${CRISES[cr.id].label}. ${cr.next > s.absTurn ? `More in about ${cr.next - s.absTurn} turn${cr.next - s.absTurn === 1 ? '' : 's'}.` : 'Now.'}` });
  }
  return { blocks };
}
const hasIntrigue = (ctx) => { const I = ctx.game.state.kp?.intrigue; return !!(I && (I.cards.length || I.spent.length || I.crisis)); };

export default {
  events: [OVERHEARD, TAPES, ZANGE, SABOTAGE, BACKLASH, ...CRISIS_EVENTS],
  rules: [
    // A hostile house is about to act, and she has something on it: ask her first.
    { id: 'konig.intrigue.sabotage', trigger: 'turnStart', quiet: true, play: 'konig.intrigue.sabotage',
      when: { fn: (ctx) => { const id = F(ctx).sabotage; return !!id && !!cardFor(ctx.game, id); } } },
  ],
  panels: [
    { id: 'leverage', label: 'Leverage', desc: 'What you have on the houses, and any crisis going on.', when: { fn: hasIntrigue }, title: 'LEVERAGE', render: leverageView },
  ],
  hooks: {
    turnStart(game) { crisisTurn(game); return null; },
    // The walkout, while it lasts: no kitchens, no laundry.
    turnEnd(game) {
      const cr = game.state.kp?.intrigue?.crisis;
      if (cr?.id === 'strike' && cr.d?.on) return { m: { energy: -4, stress: 2 } };
      return null;
    },
    afterAction(game, sel) { return gossip(game, sel); },
  },
};
