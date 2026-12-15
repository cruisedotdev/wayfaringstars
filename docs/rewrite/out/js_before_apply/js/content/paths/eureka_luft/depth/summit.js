// The climb after the Program: World No.1 and the five who stand in the way.
//
//   luft.summit.goal          the first weeks after the Program: the world list, the five names,
//                             and whoever in her life says "first" out loud (Linder, the Director,
//                             Khan or nobody, Mrs. Kanda's nephew)
//   luft.summit.meet.<id>     race_before: the first time each of the five is in her field after
//                             the Program (König and Opera O wait for their story.js cards, Venus
//                             for luft.venus.card), then a repeating Venus paddock scene
//   luft.summit.scalp.<id>    trigger 'scalp': the first time she beats each of them, right after the
//                             result screen. The story.js race_after scenes (CHECK, LONGCHAMP CAN
//                             WAIT, NEW AGAIN) still play after these, so these stay on the track.
//   luft.summit.mark.<n>      trigger 'rankmark': world top 50, 20, 10, 5, 3, 2
//   luft.summit.camp.<id>     pools camp:<id>: a first visit and a repeat for each summer camp
//   luft.summit               trigger 'summit': the Monday her name is first. The game ends on it.
//   EPILOGUE / SUMMIT_TAGLINE the finale screen (ui/finale.js): plain strings, no placeholders.
//
// The five (cast.js racer.star): König 1, Venus Paques 2, Man O' War 3, T.M. Opera O 4, Strike
// Providence 5. Opera O is a canon cameo: a background legend, a few words at most. Providence is
// Godolphin's and never befriendable, so no bond or rivalry with her here.
//
// Flags set here: climbFrom (her world rank when the climb began), climbYear. Read: scalp_<id>,
// worldNo1, mowDropped, kcTogether / kcBroken, konigBeatVenus, kvFaced, khanFollowed, khanLeft.
import { standings } from '../../../../engine/world.js';
import { evalCond } from '../../../../engine/conditions.js';

const POST = { phase: 'post' };
const HOUSE = { all: [POST, { hail: 'house' }] };
const TRACEN = { all: [POST, { hail: 'tracen' }] };
const FREE = { all: [POST, { hail: 'free' }] };
const SOLO = { all: [POST, { status: 'solo' }] };
const JAPAN = { all: [POST, { not: { hail: 'house' } }] };
const LOUD = { trait: 'hyperacusis' };
const DEAF = { trait: 'silence' };
const NUMB = { trait: 'numb' };
const GREY = { trait: 'depressed' };
const NOT_LEFT = { notFlag: 'khanLeft' };
const KHAN_LEFT = { all: [{ met: 'khan' }, { flag: 'khanLeft' }] };
const TOGETHER = { all: [{ rstage: 'khan', gte: 3 }, NOT_LEFT] };
const followed = (hail) => ({ all: [{ flag: 'khanFollowed', eq: hail }, NOT_LEFT] });
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
// Khan under the same roof (post.js has the same three).
const KHAN_HOUSE = { all: [HOUSE, followed('house'), { here: 'khan' }, { seen: 'luft.khan.bavaria.arrival' }] };
const KHAN_214 = { all: [TRACEN, { met: 'khan' }, SHARED, NOT_LEFT] };
const KHAN_FLAT = { all: [FREE, followed('free')] };
const KHAN_HOME = { any: [KHAN_HOUSE, KHAN_214, KHAN_FLAT] };
// Khan along for a camp: she's with Lüft, and around.
const KHAN_CAMP = { all: [TOGETHER, { here: 'khan' }] };
const KONIG_CLOSE = { any: [{ bond: 'konig', gte: 60 }, { all: [{ flag: 'konigTruce' }, { bond: 'konig', gte: 45 }] }] };
const KONIG_WAR = { all: [{ not: KONIG_CLOSE }, { any: [{ rivalry: 'konig', gte: 60 }, { flag: 'konigWar' }] }] };
const MOW_FRIEND = { all: [{ met: 'manowar' }, { notFlag: 'mowDropped' }, { bond: 'manowar', gte: 20 }] };
const KC = { all: [{ flag: 'kcTogether' }, { notFlag: 'kcBroken' }] };
const VENUS_MET = { seen: 'luft.venus.card' };
const ending = (id) => ({ fn: (ctx) => ctx.game.state.ending === id || ctx.game.state.pendingEnding === id });

// ───────────────────────── numbers, ranks, the list ─────────────────────────
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ONES_TH = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth'];
const TENS_TH = ['', '', 'twentieth', 'thirtieth', 'fortieth', 'fiftieth', 'sixtieth', 'seventieth', 'eightieth', 'ninetieth'];
function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${words(n % 100)}` : ''}`;
  return n.toLocaleString('en-GB');
}
function nth(n) {
  if (n < 20) return ONES_TH[n];
  if (n < 100) return n % 10 ? `${TENS[Math.floor(n / 10)]}-${ONES_TH[n % 10]}` : TENS_TH[Math.floor(n / 10)];
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${nth(n % 100)}` : 'th'}`;
  const sx = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n.toLocaleString('en-GB') + (sx[(v - 20) % 10] || sx[v] || sx[0]);
}
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const myRank = (ctx) => ctx.game.state.career.rank?.world ?? 9999;
function board(ctx) {
  try { return standings(ctx.game, 'world'); } catch { return []; }
}
// The five, in the order the list has them today.
const fiveOf = (ctx) => board(ctx).filter((r) => r.star).sort((a, b) => a.rank - b.rank).slice(0, 5);
const rankOf = (ctx, id) => board(ctx).find((r) => r.id === id)?.rank ?? 9999;
const nameOf = (ctx, id) => ctx.game.name(id);
const placeOf = (ctx, id) => ctx.lastRace?.cast?.[id];
// König's keitai mails: from Bavaria from 2005, from a kilometre up the road while she's still at Tracen.
const EARLY = { calYear: { lte: 2004 } };
const konigMail = (ctx) => (ctx.game.state.time.year <= 2004 ? 'That night your keitai buzzes. Your sister, from a kilometre up the road.' : 'At four in the morning your keitai buzzes. Bavaria.');

// ═════════════════════════ THE GOAL ═════════════════════════

const GOAL = [
  {
    // The week after the hail scene (story.js): somebody puts the world list in front of her.
    id: 'luft.summit.goal', trigger: 'turn', priority: 75,
    when: { all: [POST, { any: [{ seen: 'luft.post.house' }, { seen: 'luft.post.tracen' }, { seen: 'luft.post.free' }, { seen: 'luft.post.solo' }] }] },
    title: 'FIVE NAMES', sub: 'The world rankings',
    beats: (ctx) => {
      const s = ctx.game.state;
      const me = myRank(ctx);
      const five = fiveOf(ctx);
      const list = five.map((r) => `~ ${r.rank}. ${r.name}`);
      const mine = `~ ${me}. ${s.name}`;
      const page = Math.max(1, Math.ceil(me / 30));
      const out = [];
      const hail = s.career.status === 'solo' ? 'solo' : s.career.hail;
      if (hail === 'house') {
        out.push(
          'Linder’s office is over the boot room. The world rankings are on his desk, nine typed pages from Paris, with his coffee cup on one corner to stop them curling.',
          'linder: Sit.',
          'He has ruled a pencil line under the fifth name. He hasn’t marked anything below it.',
          ...list,
          page > 1 ? `You find yourself on page ${words(page)}.` : 'You find yourself on the first page, which surprises both of you.',
          mine,
          'linder: The elders measure honor. Everyone else counts points.',
          'linder: I would like you to give them a number they can’t argue with.',
          'player: Which number?',
          'linder: One.',
          'linder: Your sister you know.',
          'linder: The American ate lunch at the next table for three years. Opera O runs when she likes. Providence belongs to Godolphin, and Godolphin is patient.',
          'player: And Paques?',
          'linder: Paques is happy.',
          'linder: Finish in the first three with one of them behind you. The list remembers that for a year. It remembers very little else.',
          'Boots on the stairs. Your sister stops in the doorway, looks at the desk, and reaches past you to put one finger on the top of the first page.',
          'konig: Here.',
        );
        if (ctx.game.state.flags.konigWar || (s.bonds.konig?.rivalry ?? 0) >= 60) out.push('She taps it twice. The coffee shivers in the cup. Then she goes.');
        else out.push('Then she goes.');
        if (evalCond(KHAN_HOUSE, ctx)) out.push('Khan, who has been on the landing the whole time, says “here” under her breath in exactly your sister’s voice. Linder looks at the ceiling.');
        out.push({ do: { stats: { intelligence: 2 }, m: { honor: 1 } } });
      } else if (hail === 'tracen') {
        out.push(
          'The Director has taped the world rankings to her office wall, all nine pages end to end. The list goes round a corner and stops behind the filing cabinet.',
          'director: Aha! Ms. Germany! Find yourself.',
          page > 4 ? 'You find yourself somewhere near the filing cabinet. She has circled you in green felt-tip anyway.' : 'You find yourself near the window. She has already circled you in green felt-tip.',
          mine,
          'director: Now look at the top, dearie.',
          ...list,
          'director: Five girls. Then a great many girls. Then you. I want you at the top of my wall.',
          'trainer: (from the doorway) She’s already ordered the brochure.',
          'director: I have NOT. I’ve made enquiries.',
          'trainer: Same race, top three, one of them behind you. That’s the only thing the list pays for. Start with whoever turns up.',
        );
        if (evalCond(KHAN_214, ctx)) out.push('khan: (from the corridor, where she was definitely not listening) FIVE HEATHENS!', 'director: Aha! Agnes! Exactly!');
        out.push({ do: { stats: { willpower: 2 }, bond: { trainer: 2 } } });
      } else if (hail === 'free') {
        if (evalCond(KHAN_FLAT, ctx)) {
          out.push(
            'Khan comes up the stairs holding the English paper from the station kiosk out in front of her like a hymn sheet. It’s the only paper that prints the whole world list.',
            'khan: FIVE. Five heathens between you and the top of the world, my grim little comet!',
          );
          if (s.traits.includes('hyperacusis')) out.push('!! It’s seven in the morning, and she reads it out at full volume.');
          out.push(
            ...list,
            'She has ringed all five in red biro. Further down she has ringed you four times and drawn a crown on you.',
            mine,
            'khan: The goddesses want you first. They were very specific.',
            'player: They told you that?',
            'khan: Loudly. They want you to beat every one of them yourself, in the same race, where everybody can see. I’m paraphrasing.',
            { do: { bond: { khan: 2 }, stats: { willpower: 2 } } },
          );
        } else {
          out.push(
            'The English paper from the station kiosk prints the whole world list on Mondays, nine columns of it, in type so small you read it under the lamp.',
            ...list,
            me > 30 ? 'You find yourself a long way down. You need your finger.' : 'You find yourself in the first column.',
            mine,
            'You cut the top off the page with your grandmother’s scissors and put it on the fridge, under a magnet shaped like a mandarin.',
            'Nobody’s going to tell you to go and get them, and nobody’s paying for it. You knew that when you bought the white silks.',
            '~ Beat them in the same race. That list doesn’t notice anything else.',
            { do: { stats: { willpower: 3 } } },
          );
        }
      } else {
        out.push(
          'Mrs. Kanda has the sports paper open on the counter at the page with the world list. She doesn’t read the sports paper.',
          '~ “My nephew circled it.”',
          'Five names, circled in biro.',
          ...list,
          me > 30 ? 'Further down, a long way down, so is yours.' : 'Just under them, so is yours.',
          mine,
        );
        if (s.time.year <= 2004) out.push('Three of the five are a kilometre up the road at Tracen, in the Program you got thrown out of.');
        out.push(
          '~ “He says you have to beat them yourself. In the same race. The list doesn’t care about anything else.”',
          '~ “He says it like it’s easy.”',
        );
        out.push(s.seen['luft.post.work.kanda']
          ? 'There’s an egg in your noodles. You haven’t done anything yet.'
          : 'There’s an egg in your noodles. She doesn’t say why.');
        out.push({ do: { stats: { willpower: 2 }, m: { stress: -2 } } });
      }
      out.push({ do: { fn: (c) => { c.game.state.flags.climbFrom = me; c.game.state.flags.climbYear = c.game.state.time.year; } }, silent: true });
      return out;
    },
  },
];

// ═════════════════════════ FIRST MEETINGS ═════════════════════════

const MEET = [
  {
    // After the Program, the first time König is in her field (story.js THE SAME CARD comes first if
    // they never met on a race card before).
    id: 'luft.summit.meet.konig', trigger: 'race_before', priority: 61,
    when: { all: [POST, { inField: 'konig' }, { seen: 'luft.sisters.card' }] },
    title: 'THE FIRST NAME', sub: 'The paddock',
    beats: (ctx) => {
      const s = ctx.game.state;
      const me = myRank(ctx);
      const k = rankOf(ctx, 'konig');
      const out = [];
      if (s.career.hail === 'house') out.push('You travelled together. She didn’t say a word the whole way, and she carried your bag from the car without asking.');
      else if (s.time.year <= 2004) out.push('You came on the train. She came on the Tracen bus with the others, in the blue jacket you used to have.');
      else out.push('She flew in on the Thursday. You found out from the paper, the same as everyone else.');
      out.push(
        'In the paddock your sister is the tallest thing there, and the only thing nobody stands near.',
        'She looks down at you.',
        `konig: ${cap(nth(me))}.`,
        'player: You read the list?',
        'konig: Mondays.',
      );
      if (me < k) out.push('konig: Above me.', 'She stays where she is, looking at you, until they call the field to the gate.', { do: { rivalry: { konig: 4 } } });
      else if (evalKonigClose(s)) out.push('konig: Come up. I’ll wait.', { do: { bond: { konig: 2 }, rivalry: { konig: 2 } } });
      else out.push('konig: Come up.', 'She walks off to the gate before you can answer.', { do: { rivalry: { konig: 3 } } });
      return out;
    },
  },
  {
    // Venus after the Program, once she's already met Lüft (story.js VERSAILLES is the first time).
    id: 'luft.summit.meet.venus', trigger: 'race_before', priority: 59,
    when: { all: [POST, { inField: 'venus' }, VENUS_MET] },
    title: 'SECOND IN THE WORLD', sub: 'The paddock',
    beats: (ctx) => {
      const me = myRank(ctx);
      const konigHere = ctx.fieldIds?.includes('konig');
      return [
        'Venus Paques spots you from the far end of the paddock and waves with her whole arm.',
        'venus: {first}! You’re here!',
        `venus: I saw you on the list! ${cap(nth(me))}! I cut it out.`,
        'She has. It’s folded very small in her pocket, and she shows you.',
        konigHere
          ? 'venus: Is she here? She’s here. I’m going to ask her again after. Don’t tell her.'
          : 'venus: How is she? Does she still do the thing at the thousand? Does she sleep? Sorry. I’m asking you everything.',
        'venus: I’ve asked her to teach me four times now. She says no very nicely. Well. She says no.',
        { choice: [
          { text: '“Ask her again.”', do: { m: { stress: -2 } }, then: ['venus: I will! I always do.'] },
          { text: '“She’ll never say yes.”', do: { rivalry: { venus: 3 } }, then: ['venus: Probably not!', 'This seems to delight her too.'] },
          { text: '“Why her? You beat everyone.”', do: { stats: { intelligence: 2 } },
            then: ['venus: Not her. Not always. And she thinks while she runs. I only run.', 'venus: I’d love to try thinking. It looks wonderful.'] },
        ] },
        'At the gate she thanks the starter by name.',
      ];
    },
  },
  {
    id: 'luft.summit.meet.manowar', trigger: 'race_before', priority: 59,
    when: { all: [POST, { inField: 'manowar' }] },
    title: 'THE AMERICAN', sub: 'The paddock',
    beats: [
      { if: MOW_FRIEND, then: [
        'You hear Man O’ War before you see her. Everybody in the paddock does.',
        'manowar: BAVARIA!',
        { if: LOUD, then: ['!! Man O’ War’s shout carries fifty metres across the paddock.'] },
        'She crosses the paddock in about four strides and lifts you off the ground.',
        'manowar: Look at you! On MY list! I’m third, you know. Third is so boring. Come and beat me so I’ve got something to do.',
        { if: { seen: 'luft.post.manowar.call' }, then: ['manowar: Tokyo says hi. Tokyo’s the dog. I told you about Tokyo.'] },
        'manowar: After, we’re getting food. Something I’ve never eaten. You pick.',
        { do: { bond: { manowar: 2 } } },
      ], else: [{ if: { flag: 'mowDropped' }, then: [
        'Man O’ War is holding court at the paddock rail, the same as she did in the cafeteria, with a new set of girls who laugh on cue.',
        'Her eyes go over you like you’re part of the fence.',
        'manowar: Oh, hey, Bavaria.',
        'She turns back to her girls.',
        '~ Beat her, then. She’ll notice that.',
        { do: { rivalry: { manowar: 4 } } },
      ], else: [{ if: { met: 'manowar' }, then: [
        'Man O’ War sees you at the rail and grins like it’s the cafeteria again.',
        'manowar: Oh, it is ON, Bavaria.',
        { do: { rivalry: { manowar: 3 } } },
      ], else: [
        'Man O’ War, third in the world, is signing autographs at the rail with both hands at once.',
        { do: { stats: { charisma: 2 } } },
      ] }] }] },
    ],
  },
  {
    // A background legend: the old trainers, and three words.
    id: 'luft.summit.meet.opera', trigger: 'race_before', priority: 58,
    when: { all: [POST, { inField: 'opera' }, { seen: 'luft.opera.card' }] },
    title: 'HATS OFF', sub: 'The paddock',
    beats: [
      'T.M. Opera O again. The old trainers on the rail take their hats off as she passes, the same as last time.',
      'One of them, very old, keeps his off for you too.',
      'Opera O passes you on the way to the gate and speaks without slowing down.',
      '~ “I’ve seen your tapes.”',
      { do: { stats: { willpower: 3 } } },
    ],
  },
  {
    // Godolphin's. Never befriendable: no bond, no rivalry, barely a glance.
    id: 'luft.summit.meet.providence', trigger: 'race_before', priority: 58,
    when: { all: [POST, { inField: 'providence' }] },
    title: 'GODOLPHIN BLUE', sub: 'The paddock',
    beats: [
      'Strike Providence warms up in the far corner of the paddock in Godolphin blue, with two trainers, a physio, and a man whose whole job seems to be holding her water.',
      { if: SOLO, then: ['She was in the first intake with you. You shared corridors with her until they threw you out, and you never once heard her speak to anyone outside her own team.'],
        else: ['She was in the first intake with you. Three years of the same corridors, and you never once heard her speak to anyone outside her own team.'] },
      { if: LOUD, then: [
        'Her team talks in low voices. You hear all of it: the going, the girl drawn outside her, the pace. Then, for about four seconds, you.',
      ], else: [{ if: DEAF, then: [
        'Her team talks with their heads close together. You can read lips a little, even through this crowd. They aren’t talking about you.',
      ], else: [
        'Her team talks among themselves. Nobody looks your way.',
      ] }] },
      'She looks straight through you on the way to the gate.',
      { do: { stats: { willpower: 2 } } },
    ],
  },
  {
    // After that, Venus is just Venus, every time.
    id: 'luft.summit.venus.paddock', trigger: 'race_before', priority: 56, once: false, cooldown: 12,
    when: { all: [POST, { inField: 'venus' }, { seen: 'luft.summit.meet.venus' }] },
    title: 'VERSAILLES', sub: 'The paddock', card: false,
    beats: [
      { random: [
        ['Venus Paques waves at you across the paddock with both arms, the way people wave at ships.'],
        ['Venus Paques is helping a groom find a dropped number cloth. She finds it, and hugs him.', 'venus: (to you, over his shoulder) Good luck! Not too much!'],
        ['venus: {first}! Did you eat? There’s a stand by the gate with crêpes. I’ve had three. Don’t tell anyone.'],
        ['Venus Paques is in the parade ring, laughing at something nobody else heard. She sees you and waves, still laughing.'],
      ] },
      { if: { flag: 'scalp_venus', gte: 1 }, then: [{ random: [
        ['venus: Have you thought about it? Teaching me? You don’t have to answer. You can answer.'],
        ['venus: I asked your sister again in the spring. She said no. Will you? No? That’s all right! Next time.'],
      ] }] },
    ],
  },
];

function evalKonigClose(s) {
  const b = s.bonds.konig || {};
  return (b.bond ?? 0) >= 60 || (!!s.flags.konigTruce && (b.bond ?? 0) >= 45);
}

// ═════════════════════════ FIRST SCALPS ═════════════════════════
// Right after the result screen, before the story.js race_after scenes.

const SCALPS = [
  {
    id: 'luft.summit.scalp.konig', trigger: 'scalp', priority: 15,
    when: { flag: 'scalp_konig', eq: 1 },
    title: 'UNDER YOURS', sub: '{race}',
    beats: (ctx) => {
      const s = ctx.game.state;
      const kp = placeOf(ctx, 'konig');
      const mine = ctx.lastRace?.place ?? 1;
      const out = [];
      out.push(mine === 1
        ? 'The result goes up on the board: your number at the top, and somewhere under it, hers.'
        : `The result goes up on the board. You’re ${nth(mine)}. She’s ${nth(kp)}.`);
      if ((s.flags.beatKonig || 0) >= 1) out.push('You’ve finished in front of her before. This time the world list counts it, and she reads the list on Mondays.');
      else out.push('In a race, with a number on, you had never once finished in front of her. Until about a minute ago.');
      if (s.traits.includes('hyperacusis')) out.push('!! The whole stand comes up off its seats, shouting.');
      else if (s.traits.includes('silence')) out.push('You can’t hear the stand. You can see it, all of it, on its feet.');
      out.push('On Monday the list will take a few points off her and give them to you. Not many. Some.');
      out.push({ do: { m: { honor: 3 } } });
      return out;
    },
  },
  {
    id: 'luft.summit.scalp.venus', trigger: 'scalp', priority: 14,
    when: { flag: 'scalp_venus', eq: 1 },
    title: 'MERCI', sub: '{race}',
    beats: (ctx) => [
      `Venus Paques finishes ${nth(placeOf(ctx, 'venus') || 2)}, behind you. She catches you before you’re off the track and takes both your hands, laughing.`,
      'venus: You went at the two hundred and I thought, oh no, oh, she’s going to do it. And you did it!',
      'venus: Will you teach me?',
      'player: You asked my sister that.',
      'venus: I did! I’m asking you too. I’m not choosing.',
      { choice: [
        { text: '“No.”', do: { rivalry: { venus: 3 } }, then: ['venus: That’s what she says! You really are sisters.'] },
        { text: '“Ask me again next time.”', do: { m: { worth: 1 } }, then: ['venus: I will!', 'She will.'] },
      ] },
    ],
  },
  {
    id: 'luft.summit.scalp.manowar', trigger: 'scalp', priority: 13,
    when: { flag: 'scalp_manowar', eq: 1 },
    title: 'BAVARIA', sub: '{race}',
    beats: (ctx) => {
      const p = nth(placeOf(ctx, 'manowar') || 2);
      return [
        { if: { flag: 'mowDropped' }, then: [
          `Man O’ War finishes ${p}, behind you. On the walk back she falls into step beside you like she never left.`,
          'manowar: Okay. Okay, Bavaria. That was actually insane.',
          'manowar: There’s a diner by the track. I’ve never been. You’ve never been. That’s two new things. Come on.',
          { do: { flags: { mowDropped: false, mowBored: 0, mowNews: 0 }, bond: { manowar: 6 } } },
        ], else: [{ if: { met: 'manowar' }, then: [
          `Man O’ War crosses the line ${p}, behind you, and the first thing she does is scream.`,
          'manowar: BAVARIA! You BEAT me!',
          { if: LOUD, then: ['!! Man O’ War screams it into your ear.'] },
          'manowar: Nobody beats me! Okay, two people beat me. Now three. That’s the most interesting thing that’s happened to me all year. I’m painting it on my truck.',
          { do: { bond: { manowar: 4 }, rivalry: { manowar: 4 } } },
        ], else: [
          `Man O’ War finishes ${p}, behind you. She stares at you all the way back to the weighing room. You can see her trying to remember your name.`,
        ] }] },
      ];
    },
  },
  {
    id: 'luft.summit.scalp.opera', trigger: 'scalp', priority: 12,
    when: { flag: 'scalp_opera', eq: 1 },
    title: 'HATS', sub: '{race}',
    beats: (ctx) => [
      `T.M. Opera O finishes ${nth(placeOf(ctx, 'opera') || 2)}, behind you.`,
      'On the walk back the old trainers on the rail take their hats off. For a second you think it’s for her.',
      'Opera O stops beside you and nods, very slightly.',
      '~ “There you are,” she says, as if she’d been waiting, and walks on.',
      { do: { stats: { charisma: 3 } } },
    ],
  },
  {
    id: 'luft.summit.scalp.providence', trigger: 'scalp', priority: 11,
    when: { flag: 'scalp_providence', eq: 1 },
    title: 'WHO', sub: '{race}',
    beats: (ctx) => [
      `Strike Providence finishes ${nth(placeOf(ctx, 'providence') || 2)}, behind you.`,
      { if: DEAF, then: [
        'On the walk back she leans in to her trainer and says something. You read it off her mouth. Three words.',
        '~ “Who was that?”',
      ], else: [
        'On the walk back you hear her voice for the first time in your life. She isn’t talking to you.',
        'providence: (to her trainer) Who was that?',
      ] },
      'You were in the same intake.',
      'Her trainer writes something down. It’s short. It could be your name.',
      { do: { stats: { willpower: 3 } } },
    ],
  },
];

// ═════════════════════════ RANK MARKS ═════════════════════════

const MARKS = [
  {
    id: 'luft.summit.mark.50', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 50 }] },
    title: 'TOP FIFTY', sub: 'The world rankings',
    beats: (ctx) => {
      const r = myRank(ctx);
      return [
        { if: HOUSE, then: [
          'Every Monday the Institute pins the world’s top fifty to the board by the boot room, typed by the office secretary, who has opinions about the font.',
          `This Monday you’re on it. ${cap(nth(r))}.`,
          'By the second bell somebody has underlined your name in pencil, and by lunch somebody else has rubbed it out. At supper it’s underlined again, in pen.',
        ] },
        { if: TRACEN, then: [
          'The Dormitory B lobby has a corkboard for the world’s top fifty. The juniors pin it up on Mondays and argue about it.',
          `This Monday you’re on it, ${nth(r)}. One of the first-years has drawn a small star next to your name, and somebody else has drawn a small star next to the star.`,
        ] },
        { if: { any: [FREE, SOLO] }, then: [
          'The Monday racing paper prints the world’s top fifty in a box on page nine.',
          `You’re in the box. ${cap(nth(r))}.`,
          { if: KHAN_FLAT, then: ['Khan buys eleven copies and leaves ten of them in the laundromat.'] },
          { if: SOLO, then: ['The paper is on the counter at Mrs. Kanda’s, folded to page nine. She stays in the back until you’ve read it.', '~ “My nephew left that there.”'] },
        ] },
        { if: NUMB, then: ['You read it the way you’d read a bus timetable.'],
          else: [{ if: GREY, then: ['You read it three times. It doesn’t get any more true.'], else: ['You read it more times than you’re ever going to admit.'] }] },
        { do: { m: { worth: 1, standing: 3 } } },
      ];
    },
  },
  {
    id: 'luft.summit.mark.20', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 20 }] },
    title: 'A CARD FROM FRANCE', sub: 'World top twenty',
    beats: (ctx) => [
      'A card comes from France: thick cream card with a gold edge, and a sun drawn in the corner in coloured pencil.',
      { if: VENUS_MET, then: [
        `~ “${cap(nth(myRank(ctx)))} in the world!! I am SO happy for you. I saw it in L’Équipe and shouted on the train. Keep going! Your friend (I hope), Venus P.”`,
      ], else: [
        `~ “${cap(nth(myRank(ctx)))} in the world!! We haven’t met yet, but I watch everybody’s races, and I watched yours twice. Keep going! Venus Paques (the one from Versailles)”`,
      ] },
      { if: HOUSE, then: [
        'It was addressed to the Institute. Your sister found it on the hall table before you did. She didn’t touch it, but she was still standing over it when you came down.',
      ], else: [
        'It came care of Tracen. The Director forwarded it with a green felt-tip arrow pointing at the sun.',
      ] },
      { choice: [
        { text: 'Write back.', do: { m: { stress: -2 } },
          then: ['You write four drafts. The one you send just says “Thank you.”'] },
        { text: 'Keep it.', do: { m: { stress: -2 } },
          then: ['It goes in the drawer with the letters you keep. There are more of them than there used to be.'] },
      ] },
    ],
  },
  {
    id: 'luft.summit.mark.10', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 10 }] },
    title: 'TOP TEN', sub: 'The press',
    beats: [
      'Top ten in the world, and the press finds out where you live.',
      { if: HOUSE, then: ['They can’t get past the Institute gates, so they stand at them all day with long lenses. The squires march past in step to annoy them.'] },
      { if: TRACEN, then: ['The Director keeps them at the main gate. She has had practice with worse.'] },
      { if: FREE, then: ['Two of them wait outside the laundromat. One asks the owner for a quote, and she gives him her price list for service washes.'] },
      { if: SOLO, then: ['Mrs. Kanda sells three of them noodles, tells them nothing at all, and charges them double for it.'] },
      'reporter: Lüft-san! Top ten in the world! How does it feel?',
      { if: LOUD, then: ['!! Twenty camera shutters go off together.'] },
      { if: DEAF, then: ['You can’t hear the question. You can see the shape of it on a dozen mouths at once.'] },
      { prompt: 'They wait.', choice: [
        { text: '“Heavy.”', do: { m: { stress: 2 }, stats: { charisma: 2 } },
          then: ['You hadn’t meant to say the true thing. They print it in a box with a border round it.'] },
        { text: '“Ask me at one.”', req: { meter: 'worth', gte: 35 }, lockText: 'Say that? With your face? They’d laugh.', do: { m: { worth: 1 }, stats: { charisma: 3 } },
          then: ['They laugh. Then they write it down.'] },
        { text: 'Walk past.', do: { m: { stress: -1 } },
          then: ['They photograph your back. It runs on page two anyway.'] },
      ] },
      { if: HOUSE, then: ['That night at board twenty your sister moves her first pawn and says one word.', 'konig: Ten.'],
        else: [{ if: EARLY, then: ['That night your keitai buzzes. Your sister, from a kilometre up the road.'], else: ['At four in the morning your keitai buzzes. Bavaria.'] }, '~ “Ten.”'] },
    ],
  },
  {
    id: 'luft.summit.mark.5', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 5 }] },
    title: 'THE FIVE', sub: 'World top five',
    beats: (ctx) => {
      const out = ['The racing paper prints the world’s top five in bold. This Monday one of them is you.'];
      const below = board(ctx).filter((r) => r.star && r.rank > 5).sort((a, b) => a.rank - b.rank);
      if (below.length === 1) out.push(`Just under the bold, in ordinary type for the first time in years: ${below[0].rank}. ${below[0].name}.`);
      out.push(
        { if: { all: [MOW_FRIEND, { notTrait: 'silence' }] }, then: [
          'Your keitai rings. A number far too long. America.',
          'manowar: BAVARIA. You’re in the FIVE. Do you know how annoying that is? I love it. I hate it. The dog’s barking. He loves it too.',
          { do: { bond: { manowar: 2 } } },
        ], else: [{ if: MOW_FRIEND, then: [
          'A keitai mail from America:',
          '~ “BAVARIA. THE FIVE. ok i’m being cool about it”',
          '~ “i’m not being cool about it”',
          { do: { bond: { manowar: 2 } } },
        ], else: [{ if: HOUSE, then: [
          'Linder reads the paper at breakfast, turns it over, and reads the back as well.',
          'linder: Four.',
          'player: Four what?',
          'linder: Names in bold that are not yours.',
        ], else: [
          'A letter from the Director in green felt-tip, on the back of a cafeteria menu. It’s a graph. The line goes up.',
          '~ “ONE MORE PAGE OF THIS AND I RUN OUT OF MENU. Aha!”',
        ] }] }] },
        { do: { stats: { willpower: 3 } } },
      );
      return out;
    },
  },
  {
    id: 'luft.summit.mark.3', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 3 }] },
    title: 'TWO NAMES', sub: 'World top three',
    beats: (ctx) => {
      const top = board(ctx).filter((r) => !r.player).slice(0, 2);
      const ids = top.map((r) => r.id);
      const kv = ids.includes('konig') && ids.includes('venus');
      const out = [`Two names above yours now: ${top.map((r) => r.name).join(', then ')}.`];
      if (kv && ctx.game.state.seen['luft.venus.paper']) {
        out.push('The last time you saw those two names this close together, one of them was pinned to your sister’s door with a neat cross over her face.');
      }
      if (ids.includes('venus')) {
        out.push('A telegram from Versailles the same afternoon. Venus has paid for every word and used capitals for all of them.',
          '~ “TOP THREE!! COME UP HERE WITH US!! V.”');
      }
      if (ids.includes('konig')) {
        out.push({ if: { all: [{ notFlag: 'beatKonig' }, { not: { flag: 'scalp_konig', gte: 1 } }] }, then: ['voice: Two names, and one of them’s hers. You’ve never once beaten her when it counted.'] });
      }
      out.push({ do: { stats: { willpower: 3 }, m: { stress: 3 } } });
      return out;
    },
  },
  {
    id: 'luft.summit.mark.2', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 2 }] },
    title: 'OPPOSITION', sub: 'Second in the world',
    beats: (ctx) => {
      const s = ctx.game.state;
      const first = board(ctx).find((r) => !r.player);
      const out = [];
      if (first?.id === 'konig') {
        if (s.career.hail === 'house') {
          out.push(
            'Sunday, board twenty. Your sister clears every piece off the board except the two kings and one white pawn.',
            'She sets the kings on the same file, one square between them.',
            'konig: Opposition.',
            'player: Whoever has to move gives ground.',
            'konig: Yes.',
            'She sits back.',
            'konig: Your move.',
            { prompt: 'Two kings, one square apart.', choice: [
              { text: '“Then I’ll go round.”', do: { stats: { intelligence: 3 }, bond: { konig: 2 } },
                then: ['konig: Show me.', 'You show her. It takes eleven moves. She makes you do the last one twice.'] },
              { text: 'Push the pawn.', do: { rivalry: { konig: 3 } },
                then: ['She takes it. Of course she takes it.', 'konig: Again.'] },
            ] },
          );
        } else {
          out.push(
            'Second in the world. One name above yours, and it’s hers.',
            `${konigMail(ctx)} One word.`,
            '~ “Opposition.”',
            'Two kings on the same file, one square between them. Whoever has to move gives ground.',
            'You write back one word too.',
            '~ “Coming.”',
            { do: { bond: { konig: 2 }, stats: { intelligence: 2 } } },
          );
        }
      } else if (first?.id === 'venus') {
        out.push(
          'Second in the world. The one name above yours is Venus Paques.',
          'A card from Versailles the same week, with two suns drawn on it, one a little bigger than the other.',
          '~ “Come and get me!! I mean it!! (Please.)”',
          { do: { stats: { willpower: 3 } } },
        );
        const k = rankOf(ctx, 'konig');
        if (k > 2 && k < 9999) out.push(`Your sister is ${nth(k)}. She doesn’t write at all that month.`);
      } else {
        out.push(`Second in the world. One name above yours: ${first?.name || 'one name'}.`, { do: { stats: { willpower: 3 } } });
      }
      return out;
    },
  },
];

// ═════════════════════════ SUMMER CAMPS ═════════════════════════
// The engine applies the training; these are the two weeks themselves.

const CAMPS = [
  {
    id: 'luft.summit.camp.newmarket', pool: 'camp:newmarket', once: true, priority: 1,
    title: 'THE HEATH', sub: 'Newmarket, England',
    beats: [
      'Newmarket is one long street of tack shops and bakeries, with the Heath on either side of it like the sea.',
      'You go up Warren Hill at dawn behind the strings from the big yards, in the rain, three times, until your legs stop arguing.',
      'Men in flat caps stand about the Heath with binoculars and stopwatches, writing down everybody’s times. None of them will tell you who they work for.',
      { if: LOUD, then: ['Up on the Heath there’s nothing but rooks and wind. You hadn’t known England could be this quiet.'] },
      { if: DEAF, then: ['You feel a string coming before you see it, a drumming up through the turf and into your shins.'] },
      'On the fourth morning a string in royal blue comes past on the next gallop. Godolphin. Strike Providence is at the front of it and doesn’t turn her head.',
      { if: KHAN_CAMP, then: ['Khan prays on the Heath at dawn, at full volume, facing roughly east. An old man in a flat cap takes his cap off and stands beside her until she’s finished.'] },
      { do: { m: { stress: -4 } } },
    ],
  },
  {
    id: 'luft.summit.camp.newmarket.again', pool: 'camp:newmarket', once: false, priority: 0,
    title: 'THE HEATH', sub: 'Newmarket, again',
    beats: [
      'The same digs on the High Street. Your landlady remembers you take your tea black and puts milk in it anyway.',
      'Warren Hill is exactly as steep as last year. You get up it faster, and the men with the binoculars write that down.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.summit.camp.chantilly', pool: 'camp:chantilly', once: true, priority: 1,
    title: 'THE FOREST', sub: 'Chantilly, France',
    beats: [
      'Chantilly’s gallops are sand tracks cut through the forest, kilometres of them, soft and grey under the trees.',
      'You run them in the cool before eight. The château sits at the end of the lawns like the picture on a biscuit tin.',
      'On the second morning somebody is waiting at the end of your gallop with a paper bag.',
      { if: VENUS_MET, then: [
        'venus: {first}! Somebody at the yard told me you were here! I brought croissants. I didn’t know which kind, so I brought all of them.',
      ], else: [
        'venus: You’re Lüft! You don’t know me. I’m Venus. I brought croissants. I didn’t know which kind, so I brought all of them.',
      ] },
      'Venus Paques sits down on the sand next to you and eats a pain au chocolat with both hands.',
      'venus: Tell me about your sister. What does she do at the thousand? Why does she never look back? Does she sleep?',
      { choice: [
        { text: 'Tell her.', do: { stats: { intelligence: 3 } },
          then: ['You tell her about the frost in the yard, and the Sunday board, and what your sister does at the thousand. She listens like it’s a lesson, and takes notes on the paper bag.'] },
        { text: '“Ask her yourself.”', do: { m: { stress: -3 } },
          then: ['venus: I have! Five times!', 'She laughs so hard she drops the pain au chocolat in the sand, and then eats it anyway.'] },
      ] },
    ],
  },
  {
    id: 'luft.summit.camp.chantilly.again', pool: 'camp:chantilly', once: false, priority: 0,
    title: 'THE FOREST', sub: 'Chantilly, again',
    beats: [
      'Venus is waiting at the station this time, holding a sign that says LÜFT in letters bigger than she is.',
      'venus: I asked her again! In April! She said no!',
      'She seems thrilled about it. She carries your bag to the car and won’t give it back.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.summit.camp.kentucky', pool: 'camp:kentucky', once: true, priority: 1,
    title: 'BLUEGRASS', sub: 'Lexington, Kentucky',
    beats: [
      'Lexington in July is a wet towel over your face. The dirt is red-brown and deep, and it eats your stride.',
      'You work the hills behind a farm whose white fences go on for miles, and come back every evening with grit in your teeth.',
      { if: LOUD, then: [
        'At dusk the cicadas start. They’re a different kind from Tokyo’s, and they’ve found a way to be worse.',
        '!! A cicada starts up on the fence post beside your head.',
      ] },
      { if: MOW_FRIEND, then: [
        'On the third day a pickup truck pulls up at the fence with a dog in the passenger seat.',
        'manowar: BAVARIA! In AMERICA!',
        { if: { seen: 'luft.post.manowar.call' }, then: ['manowar: This is Tokyo. Tokyo, this is Bavaria.'], else: ['manowar: This is Tokyo! He’s a dog! I got a dog!'] },
        'Tokyo licks your hand. Man O’ War takes you to Keeneland, a diner, a bowling alley and a church supper in one evening, because she has never been to a church supper.',
        { do: { bond: { manowar: 3 } } },
      ], else: [{ if: { flag: 'mowDropped' }, then: [
        'One afternoon at Keeneland a pickup goes past with a loud girl in it. It doesn’t stop. You weren’t expecting it to.',
      ] }] },
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.summit.camp.kentucky.again', pool: 'camp:kentucky', once: false, priority: 0,
    title: 'BLUEGRASS', sub: 'Lexington, again',
    beats: [
      'The same farm, and the same red dirt in your teeth.',
      'The farm manager has had the fences painted. He mentions it twice. You think it might have been for you.',
      { if: MOW_FRIEND, then: ['Man O’ War comes by with Tokyo, who is bigger now and has learned to open the truck door himself.', { do: { bond: { manowar: 2 } } }] },
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.summit.camp.hokkaido', pool: 'camp:hokkaido', once: true, priority: 1,
    title: 'HIDAKA', sub: 'Hokkaido',
    beats: [
      'Hidaka is long hills and pasture along the coast, a hundred kilometres of it. In summer the fog comes in off the Pacific every morning and the hills go into it.',
      'You rent a room over a farm office. You run the hills in the fog until you can’t see your own feet, and again when it lifts.',
      { if: LOUD, then: ['It is the quietest place you have ever been. Cows, the wind, a radio playing enka somewhere very softly. You stop bracing on the second day, and you don’t notice until the fourth.'] },
      { if: DEAF, then: ['In the fog nobody can see any further than you can hear. For once you’re even.'] },
      { if: KHAN_CAMP, then: [
        'Khan comes. She prays to the fog, which she says is the goddesses being shy.',
        'At night there are more stars than she has adjectives for. She tries anyway, under her breath, and falls asleep on your shoulder halfway through one.',
      ] },
      'The farmer’s wife sends you home with a melon the size of your head.',
      { do: { m: { stress: -6 } } },
    ],
  },
  {
    id: 'luft.summit.camp.hokkaido.again', pool: 'camp:hokkaido', once: false, priority: 0,
    title: 'HIDAKA', sub: 'Hokkaido, again',
    beats: [
      'The same room over the farm office. The farmer has put your picture from the racing paper up in the cowshed, next to the calendar.',
      'The fog comes in at six. You go out to meet it.',
      { do: { m: { stress: -4 } } },
    ],
  },
];

// ═════════════════════════ THE SUMMIT ═════════════════════════
// The Monday her name is first on the list. The game ends straight after (the ending, then the
// finale screen). kind 'quiet' (anything but 'story') keeps the inner voice from cutting in at
// random: its line here is written in.

const SUMMIT = [
  {
    id: 'luft.summit', trigger: 'summit', priority: 10, kind: 'quiet',
    title: 'MONDAY', sub: 'The world rankings',
    beats: (ctx) => {
      const s = ctx.game.state;
      const g = ctx.game;
      const loud = s.traits.includes('hyperacusis');
      const deaf = s.traits.includes('silence');
      const numb = s.traits.includes('numb');
      const low = s.traits.includes('depressed') || (s.m.worth ?? 40) < 30;
      const hail = s.career.status === 'solo' ? 'solo' : s.career.hail;
      const rows = board(ctx);
      const under = rows.filter((r) => !r.player).slice(0, 2);
      const kRank = rows.find((r) => r.id === 'konig')?.rank ?? 9999;
      const close = evalKonigClose(s);
      const war = !close && ((s.bonds.konig?.rivalry ?? 0) >= 60 || !!s.flags.konigWar);
      const khanMet = !!g.bond('khan').met;
      const khanLeft = !!s.flags.khanLeft;
      const together = khanMet && !khanLeft && (g.bond('khan').rstage ?? 0) >= 3;
      const khanHome = evalCond(KHAN_HOME, ctx);
      const out = [];

      // ── where she is when the list comes ──
      if (hail === 'house') {
        out.push('The bells go at 04:30. You were awake at ten past, the way you are every morning.');
        if (khanHome) out.push(deaf ? 'From the window you can see Khan in the yard, singing at the bell tower with her breath smoking.' : 'Down in the yard Khan is singing at the bells, louder than they are.');
        out.push('At twenty to five there are boots on the east stairs. You count them without meaning to.', 'Forty-one.');
        out.push('Your sister is at the door with the Monday fax from Paris. It’s still warm.', 'konig: Read it.');
      } else if (hail === 'tracen') {
        out.push('At six on Monday morning somebody runs the whole length of the Dormitory B corridor.');
        if (loud) out.push('!! Slippers slap down the corridor past your door.');
        else if (deaf) out.push('You feel it through the floor before you see the door shake.');
        out.push('It’s the Director, in her dressing gown, with the racing paper in one hand and a green felt-tip in the other.');
        if (khanHome) out.push('Khan sits up in the other bed with her hair flat on one side.');
        out.push('director: Look! LOOK, dearie!');
      } else if (hail === 'free') {
        if (khanHome) out.push('Your keitai goes at five in the morning and buzzes itself across the bedside table. Khan is asleep across two thirds of the bed with an arm over your stomach. She never wakes for the keitai.');
        else out.push('Your keitai goes at five in the morning and buzzes itself across the floor.');
        out.push(deaf ? '~ “ARE YOU UP? GO AND BUY A PAPER. Aha! D.”' : 'director: Aha! Are you up? Go and buy a paper!');
        out.push('The konbini under the station has three copies left. You buy all three and read the first one standing at the magazine rack.');
      } else {
        out.push('You come down at seven. Mrs. Kanda is already up, with the sports paper open on the counter.', 'She doesn’t say anything. She turns it round so it faces you.');
      }

      // ── the list ──
      out.push({ card: `1. ${s.name.toUpperCase()}`, sub: 'World rankings' });
      under.forEach((r, i) => out.push(`~ ${i + 2}. ${r.name}`));
      const from = s.flags.climbFrom;
      if (from && from > 1) out.push(`You count the names above yours. You always do. The first Monday after the Program there were ${words(from - 1)} of them.`);
      else out.push('You count the names above yours. You always do.');
      out.push('Today you put your finger on the page and there’s nothing above it but the date.');

      // ── her sister ──
      if (kRank !== 2 && kRank < 9999) out.push(`Your sister is ${nth(kRank)}.`);
      if (hail === 'house') {
        if (close) {
          out.push('She hasn’t come in. She’s been in the doorway the whole time, watching you read it.', 'konig: Mother would have...');
          out.push(s.seen['luft.sisters.win'] ? 'She stops there, where she always stops. Then she starts again.' : 'She stops, and starts again.');
          out.push('konig: Mother would have been proud.',
            'She says it to the fax in your hands. Then she goes back down the stairs. Forty-one. She doesn’t hurry any of them.');
        } else if (war) {
          out.push('konig: Hold it, then.', 'She takes the fax out of your hands, folds it in four, and puts it in her breast pocket.',
            s.seen['luft.post.kv.door']
              ? 'By breakfast it’s pinned to her door, on the paler square where the Venus page used to be, with a small, neat cross over your name.'
              : 'By breakfast it’s pinned to her door, next to the Venus page, with a small, neat cross over your name.',
            'You go past her door twice before lunch, to look at it.');
        } else {
          out.push('konig: Good.', 'She puts a hand on your shoulder, once, and takes it away again, and goes.');
        }
      } else {
        if (s.time.year <= 2004) out.push('Your keitai buzzes. Your sister, from a kilometre up the road.');
        else out.push(hail === 'free' ? 'Your keitai again. Bavaria, where it’s still Sunday night.' : 'Your keitai buzzes. Bavaria, where it’s still Sunday night.');
        if (close) out.push('~ “Mother would have”', 'Nothing after it, not even a full stop.', 'Ten minutes later, a second one.', '~ “been proud.”');
        else if (war) out.push('~ “For now.”', 'A week later a padded envelope comes, addressed in her hand: the Monday list, a small neat cross over your name, and a pin hole in every corner.', 'You pin it over your bed, through the same four holes.');
        else out.push('~ “Good.”');
      }

      // ── Khan ──
      if (together && khanHome) {
        if (hail === 'house') {
          out.push('--', 'Khan comes up from the bells with her cheeks red from the cold.',
            close ? 'khan: Your sister just walked past me on the stairs and I think she was smiling. Is it the end of the world?' : 'khan: Why is everyone in the yard whispering? Is it the end of the world?');
        } else if (hail === 'free') {
          out.push('--', 'Khan wakes up when you sit on the bed with three newspapers.', 'khan: Who died?', 'player: Nobody.');
        } else {
          out.push('--');
        }
        out.push('You show her. She reads it twice, the second time with her finger, the way you do.',
          'khan: (very quietly) First.',
          'She kisses you, then the paper, then you again, slower.');
        if (hail === 'house') {
          out.push('khan: I’m going to tell the bells.');
          if (loud) out.push('!! All the bells in the tower go at once.');
          out.push(deaf ? 'You watch her run back across the yard to the tower. You feel the first bell through the window glass.' : 'She tells the bells.');
        } else if (hail === 'free') {
          out.push('Then she opens the window and tells the whole of Fuchu.');
          if (loud) out.push('!! Khan’s yell echoes back off the flats across the street.');
          out.push(deaf ? 'You watch the lights come on up and down the street, one window at a time.' : 'A man across the street shouts back that he knows, he saw the paper, now shut up. She blesses him.');
        } else {
          out.push('khan: My first. My impossible, ungrateful first.', 'The Director pretends to be very interested in the radiator.');
        }
      } else if (together) {
        out.push('--', 'Khan’s mail comes in three parts, the way it always does.',
          '~ “FIRST ☆☆☆☆☆ FIRST FIRST FIRST (≧▽≦)”',
          hail === 'house' ? '~ “i am coming. do not argue. i am already at narita”' : '~ “i am coming. do not argue. i am already on the train”',
          '~ “the goddesses said so in 2002 and NOBODY LISTENED ♡”');
      } else if (khanMet && khanLeft) {
        out.push('--', 'One mail from Khan, sent at 05:01.', '~ “first”', 'No capitals and no stars. You read it more times than you read the list.');
      } else if (khanMet && khanHome) {
        out.push('--', 'khan: THE GODDESSES CALLED IT. I CALLED IT. In 2002! Nobody listened!',
          'She hugs you so hard your feet leave the floor, and sets you down, and does it again.');
      } else if (khanMet) {
        out.push('--', hail === 'house' ? 'A mail from Khan in Tokyo, sent at lunchtime her time:' : 'A mail from Khan before six:', '~ “THE GODDESSES CALLED IT IN 2002 ☆ nobody listened (￣^￣) i listened”');
      }

      // ── the others, by noon ──
      const notes = [];
      if (g.bond('manowar').met && !s.flags.mowDropped && g.bond('manowar').bond >= 20) notes.push(s.seen['luft.post.manowar.call'] ? '~ Man O’ War: “BAVARIA. I’M TELLING TOKYO.”' : '~ Man O’ War: “BAVARIA!!!!!”');
      if (s.seen['luft.venus.card']) notes.push('~ A telegram from Versailles: “BRAVO!! NOW THERE ARE TWO OF YOU TO ASK. V.”');
      if (g.bond('caviar').met && g.bond('caviar').bond >= 20 && !s.flags.kcToldCaviar) {
        if (s.flags.kcTogether && !s.flags.kcBroken) notes.push(hail === 'house' ? '~ Caviar cries at breakfast and apologises to the toast.' : '~ Caviar, from Bavaria: “I cried at breakfast! Sorry! She read it out loud twice!”');
        else notes.push('~ Caviar, from Victoria: “I cried on the tram! Sorry! Mum says well done!”');
      }
      if (g.bond('flight').met && g.bond('flight').bond >= 20) notes.push('~ Flight: “congratulations” “that was very formal” “nvm”');
      if (g.bond('flora').met && g.bond('flora').bond >= 20) notes.push('~ Flora: “So proud of you, sweetheart. Eat something.”');
      if (notes.length) {
        out.push('--', deaf ? 'By noon your keitai has buzzed itself off the table twice.' : 'By noon there are messages from everyone who has your number, and a few who don’t.');
        out.push(...notes.slice(0, 4));
      }

      if (hail === 'solo') out.push('--', 'That evening the page is taped to the till with the other clippings, and there are two eggs in your noodles.');

      // ── and her ──
      out.push('--');
      if (numb) {
        out.push('You wait to feel it.', 'Your hands are shaking. You didn’t tell them to.', 'You sit down where you are and let them.');
      } else if (low) {
        out.push('voice: Luck.', 'You don’t argue. You read the list out loud to it instead, from the top, the way you used to read out your splits.', 'It only takes one line.');
      } else {
        out.push('You wait for the voice to have something to say about it. It always has an opinion about good news. You wait as long as a kettle takes to boil, and it doesn’t say a word.');
      }
      if (loud) {
        out.push({
          house: 'Then the noise comes, all at once: squires on the stairs, the office telephone, then the whole house. You stand in it.',
          tracen: 'Then the noise comes, all at once: juniors banging on the door and the telephone at the end of the hall. You stand in it.',
          free: 'Then the noise comes, all at once: the keitai again, and the dryers starting up downstairs. You stand in it.',
          solo: 'Then the noise comes, all at once: the shutters going up and the keitai going off. You stand in it.',
        }[hail] || 'Then the noise comes, all at once, and you stand in it.');
      }
      else if (deaf) out.push('It’s quiet. It’s always quiet now. You sit in it with the paper on your knees.');
      out.push({ do: { m: { honor: 10, worth: 4, stress: -20 }, bond: { konig: 3 } } });
      return out;
    },
  },
];

// ═════════════════════════ DIARY ═════════════════════════

const DIARY = [
  { id: 'd.summit.five', priority: 7, once: true, tone: 'flat', when: { seen: 'luft.summit.goal' },
    text: (ctx) => (ctx.state.traits.includes('numb')
      ? 'Five names. I copied them out in my neatest hand and looked at them for a while. They look like five names.'
      : 'Five names. I wrote them on the inside of my wrist in biro like a kid before a test, and then I had to scrub it off before anyone saw, and now my wrist is red and I can still read the K..!') },
  { id: 'd.summit.konig', priority: 9, once: true, tone: 'warm', when: { flag: 'scalp_konig', gte: 1 },
    text: 'I beat her. Number on my back, real race card, and on Monday it goes on the list she reads. I keep writing it down and crossing it out because in my handwriting it looks like a lie. I checked the paper twice. It’s in the paper.' },
  { id: 'd.summit.venus', priority: 8, once: true, tone: 'warm', when: { flag: 'scalp_venus', gte: 1 },
    text: 'Venus Paques asked me to teach her. ME. She was laughing the whole time and she meant every word, which is the worst part, honestly, because how are you meant to hate somebody like that? Z. manages. I don’t know how she does it.' },
  { id: 'd.summit.ten', priority: 7, once: true, tone: 'flat', when: { seen: 'luft.summit.mark.10' },
    text: 'Top ten. A man from a magazine asked what I eat for breakfast. I said rice. He wrote it down like I’d told him a secret.' },
  { id: 'd.summit.camp', priority: 6, once: true, tone: 'warm',
    when: { any: [{ seen: 'luft.summit.camp.newmarket' }, { seen: 'luft.summit.camp.chantilly' }, { seen: 'luft.summit.camp.kentucky' }, { seen: 'luft.summit.camp.hokkaido' }] },
    text: 'Two weeks somewhere else. I slept nine hours a night and for the first three days nobody knew my name, and honestly that was better than the training..!' },
];

// ═════════════════════════ INNER VOICE ═════════════════════════

const VOICE = [
  { text: 'Ten. Think how far down it is from ten.', when: { all: [POST, { rank: 'world', lte: 10 }] } },
  { text: 'They’re all watching now. Every Monday, every one of them.', when: { all: [POST, { rank: 'world', lte: 5 }] } },
  { text: 'She’s been first for years. You’ve been first at nothing.', when: { all: [POST, { notFlag: 'worldNo1' }] }, after: ['konig'] },
  { text: 'She laughs when she loses. Imagine being able to.', when: POST, after: ['venus'] },
];

// ═════════════════════════ FINALE ═════════════════════════
// ui/finale.js: one line under her name, and where everyone is now. The first entry whose `when`
// holds wins, per person, so the specific ones come first. The five show under THE FIVE.

export const SUMMIT_TAGLINE = [
  { when: SOLO, text: 'Expelled from the Program. First in the world anyway.' },
  { when: { all: [DEAF, FREE] }, text: 'Plain white silks, and a crowd she never heard.' },
  { when: FREE, text: 'Plain white silks, one black line at the collar. Nobody’s racer but her own.' },
  { when: HOUSE, text: 'Königsstätten Bayern. Squired under Spießkönig, by oath.' },
  { when: TRACEN, text: 'Tracen Academy. Seat seven of the first intake.' },
  { text: 'The Exiled Duchess.' },
];

export const EPILOGUE = [
  // ── the five ──
  { who: 'konig', when: ending('luft.end.usurper'), text: 'Handed you the ring at the foot of the east stairs. She still races for the house, from the front, the way she always has.' },
  { who: 'konig', when: { all: [HOUSE, KONIG_CLOSE] }, text: 'Head of Estate. Lets you have white on Sundays now, and still wins.' },
  { who: 'konig', when: { flag: 'kvFaced', eq: 'yard' }, text: 'Runs the length of the training yard on frosty mornings at half past four. Nobody has asked her why.' },
  { who: 'konig', when: KONIG_WAR, text: 'Keeps the Monday list pinned to her door with a neat cross over your name. She’s training to take it back.' },
  { who: 'konig', when: KONIG_CLOSE, text: 'Head of Estate. Sends one word after every race you run. Lately it’s been longer words.' },
  { who: 'konig', text: 'Head of Estate of Königsstätten Bayern. Reads the list every Monday, from the top.' },

  { who: 'venus', when: { flag: 'kvTeaching' }, text: 'Gets a chess problem from König every month, and never a letter. She has solved two. She calls them her lessons.' },
  { who: 'venus', when: { flag: 'scalp_venus', gte: 1 }, text: 'Still asks you to teach her, every time. Still asks König too. She says she isn’t choosing.' },
  { who: 'venus', when: { flag: 'konigBeatVenus' }, text: 'Lost to König again and laughed all the way to the unsaddling enclosure. Still writes every spring to ask her for lessons.' },
  { who: 'venus', text: 'Still owns most of Europe’s big races. Still thanks the starter, every time.' },

  { who: 'manowar', when: { flag: 'mowDropped' }, text: 'Dropped you, then picked you up again the week you went first. She says she always knew.' },
  { who: 'manowar', when: { flag: 'scalp_manowar', gte: 1 }, text: 'Had “BAVARIA” painted on the side of her truck after you beat her. Tokyo rides shotgun.' },
  { who: 'manowar', text: 'Racing in America. Bought a truck, learned the banjo, gave up the banjo. Bored of third, so she says.' },

  { who: 'opera', when: { flag: 'scalp_opera', gte: 1 }, text: 'Still races about once a year. Her academy hasn’t debuted anyone yet. She has your tapes.' },
  { who: 'opera', text: 'Her “Late Era”, the papers call it. Still races about once a year, and the old trainers still take their hats off.' },

  { who: 'providence', when: { flag: 'scalp_providence', gte: 1 }, text: 'Asked her trainer who you were. She knows now.' },
  { who: 'providence', text: 'Godolphin’s, a miler at heart. She has still never said a word to you.' },

  // ── everyone else ──
  { who: 'khan', when: KHAN_LEFT, text: 'Gone. One mail every New Year, no capitals. This year it said “first.”' },
  { who: 'khan', when: ending('luft.end.canon'), text: 'Taught the children next door two hymns and one rude word in Mongolian. Their mothers are still trying to find out which one.' },
  { who: 'khan', when: { all: [HOUSE, followed('house')] }, text: 'Sings at the Institute bells every morning at 04:30. The elders have stopped writing to the bursar about it. The bursar has started humming.' },
  { who: 'khan', when: { all: [FREE, followed('free')] }, text: 'Still splits the rent and blesses every coin first. Says the top of the world was the goddesses’ idea, and she only passed it on.' },
  { who: 'khan', when: { all: [TRACEN, TOGETHER] }, text: 'Room 214. Your Monday list is up on the shelf with the goddesses now, propped against their bowl of milk.' },
  { who: 'khan', when: TOGETHER, text: 'Calls you her World Number One in front of everyone, at full volume, every day.' },
  { who: 'khan', when: { bond: 'khan', gte: 50 }, text: 'Still your loudest friend. Rings after every race to tell you which goddess was responsible.' },
  { who: 'khan', when: { met: 'khan' }, text: 'Still at Tracen, still loud, still making other girls angry enough to win.' },

  { who: 'caviar', when: KC, text: 'Races out of Bavaria beside König. They still both act surprised whenever anyone calls them a couple.' },
  { who: 'caviar', when: { flag: 'kcToldCaviar' }, text: 'Home in Victoria. The letters stopped after you told her. You still write.' },
  { who: 'caviar', when: { flag: 'kcBroken' }, text: 'Went home to Victoria after all. Writes about the chickens, and never about Bavaria.' },
  { who: 'caviar', when: { seen: 'luft.post.caviar.letter' }, text: 'Home in Victoria with her parents and thirteen chickens. One of them is called Eureka, and she lays the best eggs.' },
  { who: 'caviar', when: { met: 'caviar' }, text: 'Home in Victoria. Helps with the little ones at the picnic races on Saturdays.' },

  { who: 'flight', when: { seen: 'luft.post.flight.plane' }, text: 'Flies the yellow plane most Saturdays. Eleven minutes became forty. She still sends three mails and then “nvm.”' },
  { who: 'flight', when: { met: 'flight' }, text: 'Still in Japan, still building things in a room that was never meant for it.' },

  { who: 'flora', when: { seen: 'luft.post.flora.chiba' }, text: 'Forty greenhouses in Chiba and a dog called Kuri. Sent a brown bottle of lavender every time you moved up the list.' },
  { who: 'flora', when: { met: 'flora' }, text: 'Retired to Chiba. Grows lavender for the little brown bottles, and still asks if you’re eating.' },

  { who: 'linder', when: { any: [{ flag: 'linderRecalled' }, { flag: 'linderStopped' }] }, text: 'Back with the Linder house in Bavaria. Kept every split he ever timed for you, in the same notebook.' },
  { who: 'linder', when: { met: 'linder' }, text: 'His father finally wrote him a letter that wasn’t about his knees. It was about you.' },

  { who: 'director', when: TRACEN, text: 'Moved you to page one of the prospectus and still walks the gates most nights, with a bag of pork buns, in case.' },
  { who: 'director', text: 'Still walks the gates most nights. Has a new graph. The line goes up.' },

  { who: 'trainer', when: TRACEN, text: 'Gave you her stopwatch. Not the spare. Hers.' },
  { who: 'trainer', when: { met: 'trainer' }, text: 'Told the first-years you were “fine.” It’s the most she has ever said about anyone.' },

  { who: 'grandmother', text: 'Keeps every race programme in a rice-cracker tin in Ibaraki. She can’t read the English ones and keeps them anyway.' },
];

export default {
  events: [...GOAL, ...MEET, ...SCALPS, ...MARKS, ...CAMPS, ...SUMMIT],
  diary: DIARY,
  voice: VOICE,
};
