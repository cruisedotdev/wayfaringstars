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
const konigMail = (ctx) => (ctx.game.state.time.year <= 2004 ? 'That night your keitai buzzes on the desk. It’s your sister, from a kilometer up the road at Tracen.' : 'At four in the morning your keitai buzzes on the pillow. It’s Bavaria, where it’s still last night.');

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
          'Linder’s office is over the Institute’s boot room. The world rankings are on his desk, nine typed pages faxed from Paris with every graded runner on the planet on them in order of points, and his coffee cup on one corner to stop them curling.',
          'linder: Sit.',
          'He has ruled a pencil line under the fifth name, very straight. He hasn’t marked anything below it.',
          ...list,
          page > 1 ? `You find yourself on page ${words(page)}. It takes a while.` : 'You find yourself on the first page already. Linder clears his throat to say something about that, and then doesn’t.',
          mine,
          'linder: The elders measure honor. Out there, nobody has heard of it. They count points.',
          'linder: I would like you to give them a number they cannot argue with.',
          'player: Which number?',
          'linder: One.',
          'linder: Your sister, you know.',
          'linder: The American ate lunch at the next table to yours for three years. Opera O races once a year, when she pleases, and old men take their hats off. Providence belongs to Godolphin. Godolphin is patient.',
          '~ Godolphin is the house out of Dubai that buys the best runners money can find and dresses every one of them in the same royal blue.',
          'player: And Paques?',
          'linder: Paques is happy.',
          'player: That’s it? That’s the whole scouting report?',
          'linder: It is the one thing about her that your sister cannot stand.',
          'linder: Finish in the first three, in the same race, with one of them behind you. The list pays for that, and takes the points off her for a year. It pays for very little else.',
          'Steel soles on the stairs. Your sister stops in the doorway, looks at the desk, and reaches right past your shoulder to put one finger on the top line of the first page.',
          'konig: Here.',
        );
        if (ctx.game.state.flags.konigWar || (s.bonds.konig?.rivalry ?? 0) >= 60) out.push('She taps her own name twice, hard enough that the coffee shakes in Linder’s cup, and she doesn’t need to say the rest: this is where I am, come and try it. Then she goes.');
        else out.push('It’s her own name under her finger, and she means come up here and take it. Then she goes.');
        if (evalCond(KHAN_HOUSE, ctx)) {
          out.push(
            'Khan has been out on the landing the whole time, obviously. She sticks a finger in the air and does your sister’s voice, much deeper than her own:',
            'khan: Here.',
            'linder: Agnes Khan. I can see your boots.',
            'khan: What? It’s a very respectful impression! She’d be flattered!',
          );
        }
        out.push({ do: { stats: { intelligence: 2 }, m: { honor: 1 } } });
      } else if (hail === 'tracen') {
        out.push(
          'The Director has taped the world rankings to her office wall, nine pages end to end, every graded runner on the planet in order of points. The list goes around a corner and stops behind the filing cabinet.',
          'director: Aha! Ms. Germany! Come in, come in. Find yourself!',
          page > 4 ? 'You find yourself down by the filing cabinet, where you have to crouch. She’s circled you in green felt-tip anyway, twice.' : 'You find yourself over by the window. She’s already circled you in green felt-tip.',
          mine,
          'director: Now look at the top, dearie.',
          ...list,
          'director: Five girls! Then a great many girls, and then you. I want you at the top of my wall, dearie, up where the afternoon sun hits, properly commemorated!',
          'trainer: (from the doorway) She’s already called the printer about putting you on the cover of next year’s prospectus.',
          'director: I have NOT! I made inquiries. Inquiries aren’t orders, Hisame. They’re inquiries!',
          'player: So how do I get up there?',
          'trainer: Same race as one of them, top three, with her behind you. That’s the only thing the list really pays for. Start with whoever turns up, kid.',
        );
        if (evalCond(KHAN_214, ctx)) out.push('khan: (from the corridor, where she has definitely not been listening) Five heathens! Five of them!', 'khan: I’ll pray for every single one. Loudly! Outside their hotel rooms!', 'director: Aha! Agnes! Exactly!');
        out.push({ do: { stats: { willpower: 2 }, bond: { trainer: 2 } } });
      } else if (hail === 'free') {
        if (evalCond(KHAN_FLAT, ctx)) {
          out.push(
            'Khan comes up the stairs holding the English paper from the station kiosk out in front of her. It’s the only paper in Fuchū that prints the whole world list, every graded runner on the planet by points.',
            'khan: FIVE. Five heathens between you and the top of the world, my grim little comet! I’d break their legs for you, if the goddesses allowed it.',
          );
          if (s.traits.includes('hyperacusis')) out.push('!! It’s seven in the morning, and Khan reads the whole list out at full volume beside your pillow.', 'She sees your ears go back and drops to a hiss somewhere around the second name, and keeps on hissing.');
          out.push(
            ...list,
            'She’s circled all five in red pen. Further down she’s circled you four times and drawn a little crown on your head.',
            mine,
            'khan: The goddesses want you first! They were very specific. They woke me up at three to tell me.',
            'player: They told you that? At three?',
            'khan: Very loudly! They want you to beat every one of those heathens yourself, in the same race, where the whole world can see. That’s the only way the list counts it anyway!',
            'player: Great. Can I go back to sleep now?',
            'khan: No!',
            { do: { bond: { khan: 2 }, stats: { willpower: 2 } } },
          );
        } else {
          out.push(
            'The English paper from the station kiosk prints the whole world list on Mondays, every graded runner on the planet in order of points, in type so small you read it under the lamp.',
            ...list,
            me > 30 ? 'You find yourself a long way down. You have to run your finger down the columns to get there.' : 'You find yourself in the first column.',
            mine,
            'You cut the top off the page with your grandmother’s scissors and put it on the fridge, under a magnet shaped like a mandarin.',
            'Nobody’s going to tell you to go and get them, and nobody’s paying your entry fees. That’s what hailing no one means, and you knew it the day you bought plain white silks.',
            '~ Beat them in the same race, top three, with them behind you. That’s all the list ever counts.',
            { do: { stats: { willpower: 3 } } },
          );
        }
      } else {
        out.push(
          'Mrs. Kanda has the sports paper open on the counter at the world list, every graded runner on the planet in order of points. You’ve never once seen her read the sports paper.',
          '~ “My nephew circled it.”',
          'Five names at the top, circled in blue pen.',
          ...list,
          me > 30 ? 'Further down, a long way down, so is yours.' : 'Just under them, so is yours.',
          mine,
        );
        if (s.time.year <= 2004) out.push('Three of the five are a kilometer up the road at Tracen, in the Program you got thrown out of.');
        out.push(
          '~ “He says you have to beat them yourself. In the same race. The list doesn’t care about anything else.”',
          '~ “He says it like it’s easy.”',
          'player: Tell him it’s not.',
        );
        out.push(s.seen['luft.post.work.kanda']
          ? 'There’s an egg in your noodles. Eggs are fifty yen extra and you haven’t earned one yet, so that’s Mrs. Kanda telling you she’s on your side.'
          : 'There’s an egg in your noodles that you didn’t order. She doesn’t say why. She’s on your side, and she’d sooner die than say so.');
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
      if (s.career.hail === 'house') out.push('You traveled together. She didn’t say a word the whole way, and she carried your bag in from the car without asking.');
      else if (s.time.year <= 2004) out.push('You came on the train. She came on the Tracen bus with the others, in the red team jacket you had to hand back when they expelled you.');
      else out.push('She flew in on Thursday. You found out from the paper, the same as everybody else.');
      out.push(
        'In the paddock your sister is the tallest one there, and nobody stands near her.',
        'She looks down at you.',
        `konig: ${cap(nth(me))}.`,
        'player: You read the list?',
        'konig: Mondays.',
      );
      if (me < k) out.push('konig: Above me.', 'She doesn’t say anything else. She just stands there looking down at you, frowning, until they call the field to the gates.', { do: { rivalry: { konig: 4 } } });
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
        'Venus Paques, second in the world and the happiest person in any paddock, spots you from the far end and waves with her whole arm.',
        'venus: {first}! You’re here!',
        `venus: I saw you on the list! ${cap(nth(me))}! I cut it out.`,
        'She has. She digs it out of her pocket, folded small and gone soft from being opened, and shows you your own name.',
        konigHere
          ? 'venus: Is she here? She’s here! I saw the boots. I’m going to ask her again after. Don’t tell her, she’ll leave!'
          : 'venus: How is she? Does she still do the thing at the thousand? Does she sleep? Sorry! I’m asking you everything.', '~ The thing at the thousand is your sister’s move: with a thousand meters to go she speeds up, and the whole field has to chase her.',
        'venus: I’ve asked her to teach me four times now! She says no very nicely. Well. She says no. But she looks at me for a whole second first, and that keeps me happy for a month!',
        { choice: [
          { text: '“Ask her again.”', do: { m: { stress: -2 } }, then: ['venus: I will! I always do.'] },
          { text: '“She’ll never say yes.”', do: { rivalry: { venus: 3 } }, then: ['venus: Probably not!', 'venus: But then I get to ask her again, don’t I? That’s the best part!'] },
          { text: '“Why her? You beat everyone.”', do: { stats: { intelligence: 2 } },
            then: ['venus: Not her. Not always. And she thinks while she runs. I only run.', 'venus: I’d love to try thinking. It looks wonderful.'] },
        ] },
        'At the gates she thanks the starter by name and asks after his knee.',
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
        { if: LOUD, then: ['!! Man O’ War’s shout carries 50 meters across the paddock and straight into your ears.'] },
        'She crosses the paddock in about four strides and lifts you clean off the ground.',
        'manowar: Look at you! On MY list! I’m third, you know. Third is so boring. Come up and beat me so I’ve got something to do!',
        'player: Put me down, dude.',
        { if: { seen: 'luft.post.manowar.call' }, then: ['manowar: Tokyo says hi. Tokyo’s the dog. I told you about Tokyo.'] },
        'manowar: After, we’re getting food. Something I’ve never eaten. You pick!',
        'She carries you halfway to the gates like that, still talking.',
        { do: { bond: { manowar: 2 } } },
      ], else: [{ if: { flag: 'mowDropped' }, then: [
        'Man O’ War is holding court at the paddock rail, the same as she did in the cafeteria, with a new set of girls who laugh on cue.',
        'She glances at you for about a second.',
        'manowar: Oh, hey, Bavaria.',
        'She turns back to her girls.',
        '~ Beat her, then. She’ll notice that.',
        { do: { rivalry: { manowar: 4 } } },
      ], else: [{ if: { met: 'manowar' }, then: [
        'Man O’ War sees you at the rail and grins.',
        'manowar: Oh, it is ON, Bavaria.',
        { do: { rivalry: { manowar: 3 } } },
      ], else: [
        'Man O’ War, the American, third in the world, is signing autographs at the rail.',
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
      'T.M. Opera O is in your field again, the old legend who only races about once a year now. The old trainers on the rail take their hats off as she goes past, the same as last time.',
      'One of them, the oldest, keeps his hat off a second longer, for you, and you don’t know what to do with your face.',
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
      'Strike Providence warms up in the far corner of the paddock in Godolphin blue, with two trainers, a physio, and a man holding her water bottle.',
      { if: SOLO, then: ['She was in the first intake with you. You shared corridors with her until they threw you out, and you never once heard her speak to anyone outside her own team.'],
        else: ['She was in the first intake with you. Three years of the same corridors, and you never once heard her speak to anyone outside her own team.'] },
      { if: LOUD, then: [
        'Her team talks in low voices, and you hear every word whether you want to or not, because whispering is the worst sound there is for your ears, all hiss: the going (how soft the turf is), the pace, the girl drawn outside her. Then, for about four seconds, you.',
      ], else: [{ if: DEAF, then: [
        'Her team talks with their heads close together. You can read lips a little, even through this crowd. They aren’t talking about you.',
      ], else: [
        'Her team talks among themselves. Nobody looks your way.',
      ] }] },
      'She walks past you to the gate without looking at you.',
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
        ['Venus Paques waves at you across the paddock with both arms.'],
        ['Venus Paques is down on her knees helping one of the track staff look for a dropped number cloth. She finds it, and hugs him.', 'venus: (to you, over his shoulder) Good luck! Not too much!'],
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
        ? 'The result goes up on the board, your number on top, and somewhere underneath it, hers.'
        : `The result goes up on the board. You’re ${nth(mine)}. She’s ${nth(kp)}.`);
      if ((s.flags.beatKonig || 0) >= 1) out.push('You’ve finished in front of her before. This time the world list counts it, and she reads that list every Monday, from the top.');
      else out.push('In a real race, with a number on your back, you had never once finished in front of her in your whole life, until about a minute ago.');
      if (s.traits.includes('hyperacusis')) out.push('!! The whole stand comes up off its seats at once, and the roar lands right on top of you.');
      else if (s.traits.includes('silence')) out.push('You can’t hear the stand. You can see it, all of it, on its feet.');
      out.push(
        'On Japan Racing Live, Itsuki-san and Yuki are both on their feet.',
        'itsuki: Eureka Lüft! Ahead of Zugzwang König! Yuki, are you seeing this?',
        'yuki: I’m seeing it, Itsuki-san! Ahead of her own sister, in front of the whole world! I-I think I’m going to cry on air!',
      );
      out.push('Your legs won’t stop shaking, and you can’t stop staring at the board, at those two numbers in that order, because your whole life the order of those two numbers never once changed. On Monday the list will take a few points off her and give them to you, not many, and you don’t care how many.');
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
      'venus: You went at the two hundred and I thought, oh no, oh, she’s going to do it! And you did it, right past me! It was so beautiful!',
      'venus: Will you teach me?',
      'player: Dude. You ask my sister that.',
      'venus: I did! I’m asking you too. I’m not choosing.',
      { choice: [
        { text: '“No.”', do: { rivalry: { venus: 3 } }, then: ['venus: That’s what she says! You really are sisters.'] },
        { text: '“Ask me again next time.”', do: { m: { worth: 1 } }, then: ['venus: I will!', 'She squeezes both your hands, hard, and goes off to thank the rest of the field, one girl at a time.'] },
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
          `Man O’ War finishes ${p}, behind you. On the walk back she falls into step beside you and starts talking.`,
          'manowar: Okay. Okay, Bavaria. That was actually insane.',
          'player: You haven’t talked to me in months.',
          'manowar: Yeah, well, you were boring for months! You’re not boring now.',
          'manowar: There’s a diner by the track. I’ve never been. You’ve never been! Come on, I’m buying.',
          { do: { flags: { mowDropped: false, mowBored: 0, mowNews: 0 }, bond: { manowar: 6 } } },
        ], else: [{ if: { met: 'manowar' }, then: [
          `Man O’ War crosses the line ${p}, behind you, and the first thing she does is scream.`,
          'manowar: BAVARIA! You BEAT me!',
          { if: LOUD, then: ['!! Man O’ War screams it about a foot from your ear.', 'She sees you flinch and drops her voice as low as it goes.'] },
          'player: Yeah. I did.',
          'manowar: Nobody beats me! Okay, two people beat me. Now three! That’s the most interesting thing that’s happened to me all year, oh my goddesses. I’m painting it on my truck.',
          { do: { bond: { manowar: 4 }, rivalry: { manowar: 4 } } },
        ], else: [
          `Man O’ War finishes ${p}, behind you. She stares at you all the way back to the tunnel. You can see her trying to remember your name.`,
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
      'On the walk back the old trainers on the rail take their hats off, and for a second you think it’s for her, because it always is. It isn’t. They’re looking at you.',
      'Opera O stops beside you and nods, very slightly.',
      '~ “There you are,” she says, and walks on.',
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
      'You were in the same intake! You ate in the same cafeteria, and she still has to ask, and honestly, dude, that stings.',
      'Her trainer writes something short in a little blue notebook. You’d bet anything it’s your name.',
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
          'Every Monday the Institute pins the world’s top fifty on the board by the boot room, typed out fresh from the Paris fax so the squires can read it on the way in to breakfast.',
          `This Monday you’re on it. ${cap(nth(r))}.`,
          'By the second bell somebody has underlined your name in pencil, and by lunch somebody else has rubbed it out. At supper it’s underlined again, in pen. The house can’t make up its mind about you.',
        ] },
        { if: TRACEN, then: [
          'The Dormitory B lobby has a corkboard for the world’s top fifty. The juniors pin it up on Mondays and argue about it.',
          `This Monday you’re on it, ${nth(r)}. One of the first-years has drawn a little star next to your name.`,
        ] },
        { if: { any: [FREE, SOLO] }, then: [
          'The Monday racing paper prints the world’s top fifty in a box on page nine.',
          `You’re in the box. ${cap(nth(r))}.`,
          { if: KHAN_FLAT, then: ['Khan buys every copy the kiosk has and leaves them all over the laundromat downstairs, open at page nine, with your name circled.'] },
          { if: SOLO, then: ['The paper is on the counter at Mrs. Kanda’s, folded to page nine. She stays in the back until you’ve read it.', '~ “My nephew left that there.”'] },
        ] },
        { if: NUMB, then: ['You read it, and you don’t feel much of anything.'],
          else: [{ if: GREY, then: ['You read it three times, waiting for it to turn out to be a misprint. It doesn’t, and you still don’t quite believe it.'], else: ['You read it more times than you’re ever going to admit to anybody, grinning at the newspaper.'] }] },
        { do: { m: { worth: 1, standing: 3 } } },
      ];
    },
  },
  {
    id: 'luft.summit.mark.20', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 20 }] },
    title: 'A CARD FROM FRANCE', sub: 'World top twenty',
    beats: (ctx) => [
      'A card comes from France, thick cream card with a gold edge, and a sun drawn in the corner in colored pencil.',
      { if: VENUS_MET, then: [
        `~ “${cap(nth(myRank(ctx)))} in the world!! I am SO happy for you. I saw it in L’Équipe, our sports paper, and shouted on the train. Keep going! Your friend (I hope), Venus P.”`,
      ], else: [
        `~ “${cap(nth(myRank(ctx)))} in the world!! We haven’t met yet, but I watch everybody’s races, and I watched yours twice. Keep going! Venus Paques (the one from Versailles)”`,
      ] },
      { if: HOUSE, then: [
        'It was addressed to the Institute. Your sister found it on the hall table before you did. She didn’t touch it, but she was still standing over it, frowning at the little sun, when you came down.',
      ], else: [
        'It came care of Tracen. The Director forwarded it with a green felt-tip arrow pointing at the sun, and AHA! in the margin.',
      ] },
      { choice: [
        { text: 'Write back.', do: { m: { stress: -2 } },
          then: ['You write four drafts, every one too long and too weird. The one you send just says “Thank you.” You really mean it, though.'] },
        { text: 'Keep it.', do: { m: { stress: -2 } },
          then: ['It goes in the drawer with the letters you keep. When you got to Japan you didn’t have a single letter worth keeping, and now the drawer barely shuts.'] },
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
      { if: TRACEN, then: ['The Director holds them at the main gate and lets them through two at a time, once they’ve sworn not to use the flash.'] },
      { if: FREE, then: ['Two of them wait outside the laundromat all day.'] },
      { if: SOLO, then: ['Mrs. Kanda sells three of them noodles and tells them nothing at all.'] },
      'reporter: Lüft-san! Top ten in the world! How does it feel?',
      { if: LOUD, then: ['!! Twenty camera shutters go off at once, right in your face.'] },
      { if: DEAF, then: ['You can’t hear the question. A dozen mouths are moving at once.'] },
      { prompt: 'They wait.', choice: [
        { text: '“Heavy.”', do: { m: { stress: 2 }, stats: { charisma: 2 } },
          then: ['You hadn’t meant to say the true thing. They print it in a box with a border around it.'] },
        { text: '“Ask me at one.”', req: { meter: 'worth', gte: 35 }, lockText: 'Say that? With your face? They’d laugh.', do: { m: { worth: 1 }, stats: { charisma: 3 } },
          then: ['They laugh. Then they write it down.'] },
        { text: 'Walk past.', do: { m: { stress: -1 } },
          then: ['They photograph your back. It runs on page two anyway.'] },
      ] },
      { if: HOUSE, then: ['That night in the chess room, at board twenty, the one with her Z carved underneath, your sister moves her first pawn and says one word.', 'konig: Ten.'],
        else: [{ if: EARLY, then: ['That night your keitai buzzes. It’s your sister, from a kilometer up the road at Tracen.'], else: ['At four in the morning your keitai buzzes. Bavaria, where it’s still last night.'] }, '~ “Ten.”'] },
      'That’s your sister saying well done.',
    ],
  },
  {
    id: 'luft.summit.mark.5', trigger: 'rankmark', priority: 10,
    when: { all: [POST, { mark: 5 }] },
    title: 'THE FIVE', sub: 'World top five',
    beats: (ctx) => {
      const out = ['The racing paper prints the world’s top five in bold. This Monday one of them is you.'];
      const below = board(ctx).filter((r) => r.star && r.rank > 5).sort((a, b) => a.rank - b.rank);
      if (below.length === 1) out.push(`Just under the bold, in ordinary type for the first time in years, because you knocked her there: ${below[0].rank}. ${below[0].name}.`);
      out.push(
        { if: { all: [MOW_FRIEND, { notTrait: 'silence' }] }, then: [
          'Your keitai rings. A number far too long. America.',
          'manowar: BAVARIA. You’re in the FIVE. Do you know how annoying that is? I love it. I hate it! The dog’s barking. He loves it too.',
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
          'A letter from the Director in green felt-tip. She’s drawn you a graph, and the line goes up.',
          '~ “TOP FIVE!! I’m framing this graph, Ms. Germany, and Tazuna can’t stop me! Aha!”',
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
        out.push('The last time you saw those two names this close, it was on the racing page from October 2002, pinned to your sister’s door with a small, neat cross over Venus’s face.');
      }
      if (ids.includes('venus')) {
        out.push('A telegram from Versailles the same afternoon.',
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
            '~ Opposition is the chess ending where two kings stand one square apart and neither can step closer. Whoever has to move first gives ground.',
            'player: I know what opposition is. Your mother taught us both. I was, like, six.',
            'konig: Yes.',
            'She sits back.',
            'konig: Your move.',
            'She means the list, too: first and second, one square apart, and she’s just told you it’s your move.',
            { prompt: 'Two kings, one square apart.', choice: [
              { text: '“Then I’ll go around.”', do: { stats: { intelligence: 3 }, bond: { konig: 2 } },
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
            'Two kings on the same file, one square apart, and whoever has to move first gives ground. Your stepmother taught it to you both on her study floor. König means the two of you.',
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
        if (k > 2 && k < 9999) out.push(`Your sister is ${nth(k)}. She doesn’t write at all that month, and you know why: she’s furious, mostly at herself.`);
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
      'Newmarket is one long street of kit shops and bakeries, with the Heath on either side of it: kilometers of open grass where half of England’s runners train.',
      'At dawn you go up Warren Hill, the steepest training strip on the Heath, three times in the rain, behind long lines of runners from the big teams in matching jackets. By the third time your legs are shaking.',
      'Men in flat caps stand around the Heath with binoculars and stopwatches, writing down everybody’s times. None of them will tell you who they work for.',
      { if: LOUD, then: ['Up on the Heath there’s nothing but rooks and wind. You stand at the top of the hill with your ears all the way up for the first time in months, listening to nothing at all.'] },
      { if: DEAF, then: ['You feel a line of runners coming before you see it, a drumming up through the turf and into your shins.'] },
      'On the fourth morning a line of runners in royal blue comes past on the next training strip. Godolphin. Strike Providence is at the front of it and doesn’t turn her head.',
      { if: KHAN_CAMP, then: ['Khan walks a hundred meters off so she won’t hurt your ears, and prays on the Heath at dawn at full volume. She doesn’t eat until sundown for the whole two weeks, for your legs, and won’t hear a word about it.'] },
      { do: { m: { stress: -4 } } },
    ],
  },
  {
    id: 'luft.summit.camp.newmarket.again', pool: 'camp:newmarket', once: false, priority: 0,
    title: 'THE HEATH', sub: 'Newmarket, again',
    beats: [
      'The same room on the High Street, over the bakery. Your landlady remembers you take your tea black, and puts milk in it anyway.',
      'Warren Hill is exactly as steep as last year. You get up it faster, and the men with the binoculars write that down.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.summit.camp.chantilly', pool: 'camp:chantilly', once: true, priority: 1,
    title: 'THE FOREST', sub: 'Chantilly, France',
    beats: [
      'Chantilly is where France trains its runners, an hour north of Paris. The training tracks are sand, cut through the forest, kilometers of them, soft and gray under the trees.',
      'You run them in the cool before eight, past the château at the end of the lawns.',
      'On the second morning somebody is waiting at the end of your training strip with a paper bag.',
      { if: VENUS_MET, then: [
        'venus: {first}! Somebody at the yard told me you were here! I brought croissants. I didn’t know which kind, so I brought all of them.',
      ], else: [
        'venus: You’re Lüft! You don’t know me. I’m Venus. I brought croissants. I didn’t know which kind, so I brought all of them.',
      ] },
      'Venus Paques sits down on the sand next to you and eats a pain au chocolat with both hands.',
      'venus: Tell me about your sister. What does she do at the thousand? Why does she never look back? Does she sleep?',
      '~ The thousand is the 1,000-meter pole. With a thousand meters to go your sister speeds up, every race, and the whole field has to chase her.',
      { choice: [
        { text: 'Tell her.', do: { stats: { intelligence: 3 } },
          then: ['You tell her about the frost in the yard, and the Sunday board, and exactly what your sister does at the thousand. She takes notes on the paper bag.'] },
        { text: '“Ask her yourself.”', do: { m: { stress: -3 } },
          then: ['venus: I have! Five times!', 'She laughs.', 'venus: And I’ll keep asking till she says yes! Tell her I said hello. No, don’t. Yes. Tell her!'] },
      ] },
    ],
  },
  {
    id: 'luft.summit.camp.chantilly.again', pool: 'camp:chantilly', once: false, priority: 0,
    title: 'THE FOREST', sub: 'Chantilly, again',
    beats: [
      'Venus is waiting at the station this time, holding up a sign that says LÜFT.',
      'venus: I asked her again! In April! She said no!',
      'She seems thrilled about it. She carries your bag to the car and won’t give it back.',
      'player: I can carry my own bag.',
      'venus: I know! I want to!',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.summit.camp.kentucky', pool: 'camp:kentucky', once: true, priority: 1,
    title: 'BLUEGRASS', sub: 'Lexington, Kentucky',
    beats: [
      'Lexington in July is thirty-five degrees and so humid your shirt never dries. Americans race on dirt, not grass, and the dirt here is red-brown and deep, and your feet sink into it.',
      'You work the hills behind a training farm whose white fences go on for kilometers, and come back every evening with grit in your teeth.',
      { if: LOUD, then: [
        'At dusk the cicadas start. They’re a different kind from Tokyo’s, and louder.',
        '!! A cicada starts up on the fence post beside your head.',
      ] },
      { if: MOW_FRIEND, then: [
        'On the third day a pickup truck pulls up at the fence with a dog in the passenger seat.',
        'manowar: BAVARIA! In AMERICA!',
        { if: { seen: 'luft.post.manowar.call' }, then: ['manowar: This is Tokyo. Tokyo, this is Bavaria.'], else: ['manowar: This is Tokyo! He’s a dog! I got a dog!'] },
        'Tokyo licks your hand. Man O’ War wants to take you to Keeneland, the big racecourse in town, then a diner, then bowling, all tonight.',
        'player: Dude. I train at six.',
        'manowar: So train at seven! Get in the truck!',
        { do: { bond: { manowar: 3 } } },
      ], else: [{ if: { flag: 'mowDropped' }, then: [
        'One afternoon at Keeneland, Man O’ War’s pickup goes past. It doesn’t stop. You weren’t expecting it to, and it still bugs you all the way back to the farm.',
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
      'Hidaka is long hills and pasture along the Hokkaido coast, 100 kilometers of it. In summer the fog comes in off the Pacific every morning and the hills go into it.',
      'You rent a room over a farm office. You run the hills in the fog until you can’t see your own feet, and again when it lifts.',
      { if: LOUD, then: ['It’s the quietest place you have ever been: cows, the wind, a radio somewhere playing enka, those old weepy ballads, very softly. You stop bracing on the second day, and don’t notice until the fourth.'] },
      { if: DEAF, then: ['In the fog nobody can see any further than you can hear. For once you’re even.'] },
      { if: KHAN_CAMP, then: [
        'Khan comes. Every morning she goes out on the hill barefoot to pray in the fog, and comes back with her feet cut up from the thistles. She says the goddesses like it better that way.',
        'At night she tries to tell you about the stars, under her breath, and falls asleep on your shoulder halfway through.',
      ] },
      'On the last morning the farmer’s wife gives you a melon from the farm and tells you to come back next summer. Nobody has said that to you about anywhere in a long time.',
      { do: { m: { stress: -6 } } },
    ],
  },
  {
    id: 'luft.summit.camp.hokkaido.again', pool: 'camp:hokkaido', once: false, priority: 0,
    title: 'HIDAKA', sub: 'Hokkaido, again',
    beats: [
      'The same room over the farm office. The farmer has put your picture from the racing paper up in the cowshed, next to the calendar.',
      'The fog comes in at six, the same as last year. You’re already out on the hill, waiting for it.',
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
      const quiet = !!s.flags.deprLifted;   // the inner voice is gone for good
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
        out.push('The Institute’s two bells go at 04:30. You were awake at ten past, the way you are every morning.');
        if (khanHome) out.push(deaf ? 'From the window you can see Khan in the yard, singing at the bell tower, her breath white in the cold.' : 'Down in the yard Khan is singing at the bells, louder than they are.');
        out.push('At twenty to five there are boots on the east stairs, the forty-one steps you went down that night, and you count them without meaning to.', 'Forty-one.');
        out.push('Your sister is at your door with the Monday fax from Paris. It’s still warm from the machine.', 'konig: Read it.');
      } else if (hail === 'tracen') {
        out.push('At six on Monday morning somebody runs the whole length of the Dormitory B corridor.');
        if (loud) out.push('!! Slippers slap down the corridor past your door.');
        else if (deaf) out.push('You feel it through the floor before you see the door shake.');
        out.push('It’s the Director, in her bathrobe, with the racing paper in one hand and a green felt-tip in the other.');
        if (khanHome) out.push('Khan sits up in the other bed with her hair flat on one side.');
        out.push('director: Look! LOOK, dearie! Page one, line one! I ran the whole way here in my slippers, and I haven’t run like that since 1979!');
      } else if (hail === 'free') {
        if (khanHome) out.push('Your keitai goes at five in the morning and buzzes itself across the bedside table. Khan is asleep across two thirds of the bed with an arm over your stomach. She never wakes for the keitai.');
        else out.push('Your keitai goes at five in the morning and buzzes itself across the floor.');
        out.push(deaf ? '~ “ARE YOU UP? GO AND BUY A PAPER. Aha! D.”' : 'director: Aha! Are you up? Don’t answer that! Go and buy a paper, dearie, go!');
        out.push('The konbini under the station, the convenience store that never closes, has three copies left. You buy all three and read the first one standing at the magazine rack.');
      } else {
        out.push('You come down at seven. Mrs. Kanda is already up, with the sports paper open on the counter.', 'She doesn’t say anything. She turns it around so it faces you.');
        out.push(
          'The television on its bracket over the counter is on, which it never is at seven, and it isn’t baseball. It’s Japan Racing Live.',
          'itsuki: …and at position one in this week’s world rankings, Yuki–',
          'yuki: It’s not a race, Itsuki-san. There aren’t any positions.',
          'itsuki: Position one! I’m saying it! Eureka Lüft, the girl they threw out of the Program, first in the whole world! What a story it is!',
          'yuki: She lives over a noodle shop, Itsuki-san! In Fuchū! Somebody should go and interview the noodle shop!',
          'Mrs. Kanda turns the television off.',
        );
      }

      // ── the list ──
      out.push({ card: `1. ${s.name.toUpperCase()}`, sub: 'World rankings' });
      under.forEach((r, i) => out.push(`~ ${i + 2}. ${r.name}`));
      const from = s.flags.climbFrom;
      if (from && from > 1) out.push(`You count the names above yours. You always do. The first Monday you ever really looked, there were ${words(from - 1)} of them.`);
      else out.push('You count the names above yours. You always do.');
      out.push('Today you put your finger on the page and there’s nothing above it but the date.');

      // ── her sister ──
      if (kRank !== 2 && kRank < 9999) out.push(`Your sister is ${nth(kRank)}.`);
      if (hail === 'house') {
        if (close) {
          out.push('She hasn’t come in. She’s been in the doorway the whole time, watching you read it.', 'konig: Mother would have...');
          out.push(s.seen['luft.sisters.win'] ? 'She stops there, where she’s stopped every time since the first race you ever beat her in. Then she starts again.' : 'She stops, and starts again.');
          out.push('konig: Mother would have been proud.',
            'She says it to the fax in your hands instead of to your face, because that’s as close as she can get. Then she goes back down the stairs. Forty-one. She doesn’t hurry any of them.',
            'You say thank you to the empty doorway, in German, because she’s gone and that makes it easier:',
            'player: Danke.');
        } else if (war) {
          out.push('konig: Hold it, then. For now.', 'She takes the fax out of your hands, folds it in four, and puts it in her breast pocket.',
            s.seen['luft.post.kv.door']
              ? 'By breakfast it’s pinned to her door, on the paler square where the Venus page used to hang, with a small, neat cross over your name.'
              : 'By breakfast it’s pinned to her door, next to the Venus page, with a small, neat cross over your name.',
            'You go past her door twice before lunch to look at it, and honestly you’re proud, because your sister only ever crosses out the girl she’s scared of.');
        } else {
          out.push('konig: Good.', 'She puts a hand on your shoulder, once, and takes it away again, and goes, and you stand there feeling it for a while, because your sister hardly ever touches anybody.');
        }
      } else {
        if (s.time.year <= 2004) out.push('Your keitai buzzes. Your sister, from a kilometer up the road.');
        else out.push(hail === 'free' ? 'Your keitai again. Bavaria, where it’s still Sunday night.' : 'Your keitai buzzes. Bavaria, where it’s still Sunday night.');
        if (close) out.push('~ “Mother would have”', 'Nothing after it, not even a period.', 'Ten minutes later, a second one.', '~ “been proud.”', 'Ten minutes, for two words. You can see her on the edge of her bed with the phone in both hands, working up to the rest.');
        else if (war) out.push('~ “For now.”', 'A week later a padded envelope comes, addressed in her hand: the Monday list, a small neat cross over your name, and a pin hole in every corner.', 'You pin it over your bed through the same four holes, because if she’s coming for it, you want to see it every morning.');
        else out.push('~ “Good.”');
      }

      // ── Khan ──
      if (together && khanHome) {
        if (hail === 'house') {
          out.push('--', 'Khan comes up from the bells with her cheeks red from the cold.',
            close ? 'khan: Your sister just walked past me on the stairs and I think she was smiling. Is it the end of the world?' : 'khan: Why is everyone in the yard whispering? Is it the end of the world?',
            'player: Kind of.');
        } else if (hail === 'free') {
          out.push('--', 'Khan wakes up when you sit on the bed with three newspapers.', 'khan: Who died?', 'player: Nobody.');
        } else {
          out.push('--');
        }
        out.push('You show her. She reads it twice, the second time with her finger, the way you do.',
          'khan: (very quietly, for once in her life) First. You’re first. In 2002 you were a gloomy little German who wouldn’t get out of bed, and I told the goddesses, that one, give me that one. I opened my hand on the shelf every Sunday for three years so they wouldn’t forget. Nobody believed me. Look at it now! First in the whole world, my stubborn, impossible duchess..!',
          'She kisses you, then the paper, then you again, slower.');
        if (hail === 'house') {
          out.push('khan: I’m going to tell the bells! Fingers in your ears, cutie, both of them, I mean it!');
          if (loud) out.push('!! All the bells in the tower go at once, and the window glass hums with them.');
          out.push(deaf ? 'You watch her run back across the yard to the tower. You feel the first bell through the window glass.' : 'She tells the bells, every one of them, and the whole Institute finds out at once.');
        } else if (hail === 'free') {
          out.push('Then she shoves the window open, leans all the way out so it won’t go in your ear, and tells the whole of Fuchū.');
          if (loud) out.push('!! Khan’s yell bounces back off the apartment buildings across the street.');
          out.push(deaf ? 'You watch the lights come on up and down the street, one window at a time.' : 'A man across the street shouts back that he knows, he saw the paper, now shut up. She yells back, just as loud, that in the next life heathens who shout at good news have their tongues pulled out, slowly.');
        } else {
          out.push('khan: My first. My impossible, ungrateful first.', 'The Director pretends to be very interested in the radiator.');
        }
      } else if (together) {
        out.push('--', 'Khan’s mail comes in three parts, the way it always does.',
          '~ “FIRST! You are first in the whole world, my duchess!”',
          hail === 'house' ? '~ “I am coming. Do not argue with me. I am already at Narita.”' : '~ “I am coming. Do not argue with me. I am already on the train.”',
          '~ “The goddesses told me in 2002, and nobody listened! Stupid, all of them! I have not eaten since your race. I will eat when I see you.”');
      } else if (khanMet && khanLeft) {
        out.push('--', 'One mail from Khan, sent at 05:01.', '~ “first”', 'No capital, no exclamation mark. You read it more times than you read the list.');
      } else if (khanMet && khanHome) {
        out.push('--', 'khan: The goddesses called it! I called it! In 2002, in our room, the very first week, and nobody listened to me! Three years of my blood on that shelf, cutie, and look!',
          'She hugs you so hard your feet leave the floor, and sets you down, and does it again.');
      } else if (khanMet) {
        out.push('--', hail === 'house' ? 'A mail from Khan in Tokyo, sent at lunchtime her time:' : 'A mail from Khan before six:', '~ “The goddesses told me in 2002, and nobody listened! Congratulations, you stubborn little German!”');
      }

      // ── the others, by noon ──
      const notes = [];
      if (g.bond('manowar').met && !s.flags.mowDropped && g.bond('manowar').bond >= 20) notes.push(s.seen['luft.post.manowar.call'] ? '~ Man O’ War: “BAVARIA!!! ur first holy shit. im telling tokyo”' : '~ Man O’ War: “bavaria ur FIRST!!!! holy shit dude”');
      if (s.seen['luft.venus.card']) notes.push('~ A telegram from Versailles: “BRAVO!! NOW THERE ARE TWO OF YOU TO ASK. V.”');
      if (g.bond('caviar').met && g.bond('caviar').bond >= 20 && !s.flags.kcToldCaviar) {
        if (s.flags.kcTogether && !s.flags.kcBroken) notes.push(hail === 'house' ? '~ Caviar cries at breakfast and keeps saying sorry for crying.' : '~ Caviar, from Bavaria: “I cried at breakfast! Sorry! She read it out loud twice!”');
        else notes.push('~ Caviar, from Victoria: “I cried on the tram! Sorry! Mum says well done!”');
      }
      if (g.bond('flight').met && g.bond('flight').bond >= 20) notes.push('~ Flight: “congratulations” “that was very formal” “nvm”');
      if (g.bond('flora').met && g.bond('flora').bond >= 20) notes.push('~ Flora: “So proud of you, sweetheart..! Eat something, okay?”');
      if (notes.length) {
        out.push('--', deaf ? 'By noon your keitai has buzzed itself off the table twice.' : 'By noon there are messages from everyone who has your number, and a few who don’t.');
        out.push(...notes.slice(0, 4));
      }

      if (hail === 'solo') out.push('--', 'That evening the page is taped to the till with the other clippings, and there are two eggs in your noodles. You’ve never seen her give anybody two.');

      // ── and her ──
      out.push('--');
      if (numb) {
        out.push('You wait to feel it.', 'Your hands are shaking. You didn’t tell them to.', 'You sit down right where you are and let them shake. Some part of you is happy, even if you can’t feel it yet.');
      } else if (quiet) {
        out.push('You let yourself have it, all of it, the stairs and the clinic and the plane and the gates at two in the morning, and somehow it all fits on one line of a newspaper, and you’re just happy, the plain dumb kind.');
      } else if (low) {
        out.push('voice: Luck.', 'You don’t argue. You read the list out loud to it instead, from the top, the way you used to read out your splits.', 'It only takes one line, and the voice doesn’t have a thing to say back to it.');
      } else {
        out.push('You wait for the voice to have something to say about it. It always has an opinion about good news. You wait a few minutes, and it doesn’t say a word.',
          'So you let yourself have it, all of it, the stairs and the clinic and the plane and the gates at two in the morning, and somehow it all fits on one line of a newspaper, and you’re just happy, the plain dumb kind.');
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
      ? 'Five names. I copied them out in my neatest handwriting and looked at them for a while. They look like five names.'
      : 'Five names. I wrote them on the inside of my wrist in ballpoint, and then I had to scrub it off before anyone saw, and now my wrist is red and I can still read the K..!') },
  { id: 'd.summit.konig', priority: 9, once: true, tone: 'warm', when: { flag: 'scalp_konig', gte: 1 },
    text: 'I beat her. Number on my back, real race card, and on Monday it goes on the list she reads. I keep writing it down and crossing it out because I still don’t believe it. I checked the paper twice. It’s in the paper.' },
  { id: 'd.summit.venus', priority: 8, once: true, tone: 'warm', when: { flag: 'scalp_venus', gte: 1 },
    text: 'Venus Paques asked me to teach her. ME. She was laughing the whole time and she meant every word, which is the worst part, honestly, because how are you meant to hate somebody like that? Z. manages. I don’t know how she does it.' },
  { id: 'd.summit.ten', priority: 7, once: true, tone: 'flat', when: { seen: 'luft.summit.mark.10' },
    text: 'Top ten. In the world! A man from a magazine asked what I eat for breakfast. I said rice. He wrote it down, very seriously.' },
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
  { when: FREE, text: 'Plain white silks, one teal line at the collar. Nobody’s racer but her own.' },
  { when: HOUSE, text: 'Königsstätten Bayern. Squired under Spießkönig, by oath.' },
  { when: TRACEN, text: 'Tracen Academy. Seat seven of the first intake.' },
  { text: 'The Exiled Duchess.' },
];

export const EPILOGUE = [
  // ── the five ──
  { who: 'konig', when: ending('luft.end.usurper'), text: 'Handed you the ring at the foot of the east stairs. She still races for the house, from the front, the way she always has.' },
  { who: 'konig', when: { all: [HOUSE, KONIG_CLOSE] }, text: 'Head of Estate. Lets you have white on Sundays now, and still wins.' },
  { who: 'konig', when: { flag: 'kvFaced', eq: 'yard' }, text: 'Runs the length of the training yard on frosty mornings at half past four, for no reason but the sound her steel soles make on the stones. She calls it conditioning.' },
  { who: 'konig', when: KONIG_WAR, text: 'Keeps the Monday list pinned to her door with a neat cross over your name. She’s training to take it back.' },
  { who: 'konig', when: KONIG_CLOSE, text: 'Head of Estate. Sends one word after every race you run. Lately it’s been longer words.' },
  { who: 'konig', text: 'Head of Estate of Königsstätten Bayern. Reads the list every Monday, from the top.' },

  { who: 'venus', when: { flag: 'kvTeaching' }, text: 'Gets a chess problem from König every month, and never a letter. She has solved two. She calls them her lessons.' },
  { who: 'venus', when: { flag: 'scalp_venus', gte: 1 }, text: 'Still asks you to teach her, every time. Still asks König too. She says she isn’t choosing.' },
  { who: 'venus', when: { flag: 'konigBeatVenus' }, text: 'Lost to König again and laughed the whole way back to the tunnel. Still writes every spring to ask her for lessons.' },
  { who: 'venus', text: 'Still owns most of Europe’s big races. Still thanks the starter, every time.' },

  { who: 'manowar', when: { flag: 'mowDropped' }, text: 'Dropped you, then picked you up again the week you went first. She says she always knew.' },
  { who: 'manowar', when: { flag: 'scalp_manowar', gte: 1 }, text: 'Had “BAVARIA” painted on the side of her truck after you beat her. Tokyo rides shotgun.' },
  { who: 'manowar', text: 'Racing in America. Bought a truck, and she’s learning Korean. Bored of third, so she says.' },

  { who: 'opera', when: { flag: 'scalp_opera', gte: 1 }, text: 'Still races about once a year. Her academy hasn’t debuted anyone yet. She has your tapes.' },
  { who: 'opera', text: 'Her “Late Era”, the papers call it. Still races about once a year, and the old trainers still take their hats off.' },

  { who: 'providence', when: { flag: 'scalp_providence', gte: 1 }, text: 'Asked her trainer who you were. She knows now.' },
  { who: 'providence', text: 'Godolphin’s, a miler at heart. She has still never said a word to you.' },

  // ── everyone else ──
  { who: 'khan', when: KHAN_LEFT, text: 'Gone. One mail every New Year, no capitals. This year it said “first.”' },
  { who: 'khan', when: ending('luft.end.canon'), text: 'Taught the children next door two hymns and one rude word in Mongolian.' },
  { who: 'khan', when: { all: [HOUSE, followed('house')] }, text: 'Sings at the Institute bells every morning at 04:30, barefoot in every season. The elders have stopped writing to the bursar about it.' },
  { who: 'khan', when: { all: [FREE, followed('free')] }, text: 'Still splits the rent and blesses every coin first. Says the top of the world was the goddesses’ idea, and she only passed it on.' },
  { who: 'khan', when: { all: [TRACEN, TOGETHER] }, text: 'Room 214. Your Monday list is up on the shelf with the goddesses now, propped against their bowl of milk, with a brown thumbprint of her blood in one corner.' },
  { who: 'khan', when: TOGETHER, text: 'Calls you her World Number One in front of everyone, at full volume, every day. Still fasts the day before every race you run.' },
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

  { who: 'director', when: TRACEN, text: 'Moved you to page one of the prospectus. Still walks the gates most nights with a bag of pork buns, in case another lost girl turns up at two in the morning.' },
  { who: 'director', text: 'Still walks the gates most nights. Has a new graph. The line goes up.' },

  { who: 'trainer', when: TRACEN, text: 'Gave you her stopwatch. Not the spare. Hers.' },
  { who: 'trainer', when: { met: 'trainer' }, text: 'Told the first-years you were “fine.” It’s the most she has ever said about anyone.' },

  { who: 'grandmother', text: 'Keeps every race program in a rice-cracker tin in Ibaraki. She can’t read the English ones and keeps them anyway.' },
];

export default {
  events: [...GOAL, ...MEET, ...SCALPS, ...MARKS, ...CAMPS, ...SUMMIT],
  diary: DIARY,
  voice: VOICE,
};
