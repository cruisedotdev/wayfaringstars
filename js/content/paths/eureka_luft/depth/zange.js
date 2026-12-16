// The stairs, answered: Zange Fesse, a Selbstmordläufer.
//
// The Akademi runs a second school with no name on it. Its runners, the Selbstmordläufer ("suicide
// runners"), are never registered under the house. They're sent into a race to make sure a house
// runner wins, and they give their whole career up doing it: they ram, shove or throw whoever's in
// the way, take all the blame, get arrested, and if they still hail the house afterwards they come
// back as 'rehabilitated' trainers at the satellite school. Zange was sent as a child by the elders
// who think the Duchess's blood is a stain. Lüft was meant to die on the forty-one steps.
//
// Flow (flags):
//   FOOTSTEPS (story.js) fires on the first G1 win, first G2 win or third G3 win → zStage 1
//   luft.zange.stalk2 → zStage 2 · luft.zange.stalk3 (the clue, zClue) → zStage 3, zRamPending
//   Her next race: path.raceInterrupt plays luft.zange.ram mid-race (DNF), held back in Nov–Dec of a
//     Program year whose goals aren't met → luft.zange.hospital
//   Hospital: call the nurses (zClosed 'nurses', the papers, zJailed) or talk (zangeAd: Socialize)
//   Socialize: the search (50%), visits (zVisits, zPush), luft.zange.admit →
//     forgive (zPath 'mend' → mend1–3, zMended) · threaten (zPath 'leash' → the order) · leave (zClosed)
//   The order: a rival with rivalry 60+ (König only during the Program or after hailing the house) →
//     luft.zange.hit: sidelined three years. Zange is arrested, unless it was König and rivalry is
//     80+: then Lüft gets her out (zRightHand). König hit → zHitKonig: the hailing is locked to the
//     house and König stays at war with her. Win the Krönungsrennen without her → THE TYRANT.
//   After the hit: luft.zange.guilt (numb), or for König luft.zange.tyrannical (the Tyrannical trait:
//     counts as numb, bond gains ×0.25 except Zange, crueler race options) + luft.zange.tk.severed.
//     König is cut off (ZANGE_HOOKS castMuted/bondFrozen/refuse/gift, tyrantGate on her warm scenes).
//   The nurses: no arrest. The hunt (zHunt): she comes back in a race HUNT_GAP+ turns later →
//     Willpower, Strength, Stamina checks against hers. Win all: caught, the race goes on. Lose:
//     hunt2 = hurt and warned (zHunt 2), hunt3 = luft.end.rail. Linder or König (Socialize, zHunt 2)
//     stop her: zHuntStopped.
//   Living with you (zWithYou, JOIN): forgiven → the Director (zange_life.js: a bought seat or a
//     regular place → zAtTracen, Room 214); leashed → after the hailing (luft.zange.leash.follow).
//     Socialize, friendship training (mostly Willpower), Willpower ceiling maxed, zangeShadow
//     (intimidation), races from zRacingFrom (zRacing, on the board), follows the hailing (zFollowed).
import { programReview } from '../../../../engine/progression.js';
import { retireYear, hasTrait } from '../../../../engine/conditions.js';
import { npcStats, cyNow } from '../../../../engine/world.js';
import { SeededRNG } from '../../../../engine/rng.js';

const TARGET_MIN = 60;      // rivalry needed to send her after someone
const RESCUE_MIN = 80;      // rivalry with König needed to get Zange out afterwards
const HUNT_GAP = 6;         // turns between her attacks once you've set the nurses on her
const FIGHT_DC = 0.8;       // the track fight: your stat against this share of hers
const SEAT_COST = 2000000;  // buying her a seat in the Program
const TARGETS = ['konig', 'khan', 'caviar', 'manowar', 'flight', 'flora', 'venus', 'opera', 'providence', 'khrome'];

const F = (ctx) => ctx.game.state.flags;
const since = (key, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (F(ctx)[key] ?? -99) >= n });
const HYPER = { trait: 'hyperacusis' };
const IN_BAVARIA = { all: [{ phase: 'post' }, { hail: 'house' }] };

// Who she can be sent after, right now.
export function zangeTargets(game) {
  const s = game.state;
  return TARGETS.filter((id) => {
    const npc = s.world?.npcs?.[id];
    const b = s.bonds?.[id];
    if (!npc || !b || npc.ret || (npc.out && s.time.year < npc.out)) return false;
    const ra = retireYear(game, id);
    if (ra && s.time.year > ra) return false;
    if ((b.rstage ?? 0) >= 3 || (b.rivalry ?? 0) < TARGET_MIN || s.flags[`zHit_${id}`]) return false;
    if (id === 'konig' && !(s.time.phase === 'program' || s.career.hail === 'house')) return false;
    return true;
  });
}

// The ram waits through November and December of a Program year whose goals aren't met yet.
export function zangeRamHeld(game) {
  const s = game.state;
  if (s.time.phase !== 'program') return false;
  const month = Math.floor(s.time.turn / 2) + 1;
  return month >= 11 && !programReview(game).pass;
}

// She lives with you now (Tracen, or wherever you hailed): Socialize as normal, friendship training
// (mostly Willpower), the Willpower ceiling gone, and the field feels her behind you.
export function JOIN(game) {
  const s = game.state;
  return {
    flags: { zWithYou: true, ...(s.time.phase === 'post' ? { zFollowed: s.career.hail } : {}) },
    traits: { add: ['zangeShadow'] },
    fn: (ctx) => {
      const st = ctx.game.state;
      const cap = ctx.game.content.config.statCap;
      if (st.roofs.willpower >= cap) return [];
      st.roofs.willpower = cap;
      return [{ text: `Willpower ceiling ${cap}`, tone: 'up' }];
    },
  };
}

// Is she racing this year? A bought seat starts her straight away, a regular place the next January.
function zRacing(game) {
  const f = game.state.flags;
  return !!(f.zWithYou && !f.zJailed && f.zRacingFrom && game.state.time.year >= f.zRacingFrom);
}

// After the nurses: she comes back for you, in a race, every HUNT_GAP turns or so.
function huntEvent(game) {
  const s = game.state;
  const f = s.flags;
  if (!(f.zHunt === 1 || f.zHunt === 2) || f.zHuntStopped || f.zJailed) return null;
  if (s.absTurn - (f.zHuntAt ?? 0) < HUNT_GAP) return null;
  return f.zHunt === 1 ? 'luft.zange.hunt2' : 'luft.zange.hunt3';
}

// The tyrant: König sent down by Zange on your word.
const TYRANT = (game) => !!game.state.flags.zHitKonig;

// Path hooks (spread into the path in index.js).
export const ZANGE_HOOKS = {
  // The ram, then the hunt: she's put into the race, and the scene breaks it off at the far turn.
  // Held back through Nov–Dec of a Program year whose goals aren't met, and never in Bavaria.
  raceInterrupt(game) {
    const s = game.state;
    if (zangeRamHeld(game) || (s.time.phase === 'post' && s.career.hail === 'house')) return null;
    if (s.flags.zRamPending && !s.flags.zRammed) return { event: 'luft.zange.ram', at: 3, runner: 'zange' };
    const hunt = huntEvent(game);
    return hunt ? { event: hunt, at: 3, runner: 'zange' } : null;
  },
  // Sending Zange after König ties you to the house for good.
  hailForced(game) {
    return TYRANT(game) ? { hail: 'house', reason: 'You sent Zange after your sister. There’s only one place for you now.' } : null;
  },
  castWantsRace(game, id, race) {
    if (id !== 'zange') return null;
    if (!zRacing(game)) return false;
    const odds = { G1: 0.12, G2: 0.3, G3: 0.35, OP: 0.25 }[race.grade] || 0;
    return new SeededRNG(`zange-${game.state.seed}-${game.state.time.year}-${race.id}`).next() < odds;
  },
  partnerBias(game, id) {
    return id === 'zange' && game.state.flags.zWithYou ? { chance: 0.75, stat: 'willpower', weight: 0.65 } : null;
  },
  // After you break her, König doesn't come to you, write to you, or warm to you. Ever.
  castMuted(game, id) { return id === 'konig' && TYRANT(game); },
  bondFrozen(game, id) { return id === 'konig' && TYRANT(game); },
  refuseOverride(game, id) {
    if (id === 'konig' && TYRANT(game)) return 0.8;
    if (id === 'zange') return 0;
    return null;
  },
  giftOverride(game, id, itemId) {
    if (id !== 'konig' || !TYRANT(game)) return null;
    return { tier: 'dislike', text: 'König takes it without looking at it and drops it in the bin by the door.', eff: { inv: { [itemId]: -1 }, rivalry: { konig: 2 } } };
  },
};

// Hailing: whoever lives with you comes along. A leashed Zange comes to you only now, after the Program.
export function zangeOnHail(game, hail) {
  const s = game.state;
  const f = s.flags;
  if (f.zWithYou) { f.zFollowed = hail; return; }
  if (f.zPath === 'leash' && !f.zJailed) {
    f.zFollowed = hail;
    s.queue.push({ id: 'luft.zange.leash.follow', at: s.absTurn + 1 });
  }
}

// Every scene where König and Lüft are kind to each other, or might be, stops once you've had her
// broken; depth/zange_life.js has what replaces them.
const TYRANT_BLOCK = new Set([
  'luft.konig.drink', 'luft.konig.drink2', 'luft.numb.react.konig', 'luft.post.house', 'luft.post.house.stairs',
  'luft.post.house.grave', 'luft.post.khan.board', 'luft.stretch.konig', 'luft.top.mail', 'luft.y2.coronation',
  'luft.y3.offer', 'luft.caviar.konig', 'luft.caviar.eve.sister', 'luft.linder.eve.konig', 'luft.mow.eve.konig',
  'luft.depr.lift.konig', 'luft.gift.konig.chess', 'luft.konig.loss', 'luft.konig.loss.missed', 'luft.summit.meet.konig',
  'luft.summit.scalp.konig', 'luft.zange.konig', 'luft.zange.hunt.konig',
]);
function tyrantBlocked(ev) {
  if (!ev?.id || ev.id.startsWith('luft.zange.tk.')) return false;
  if (TYRANT_BLOCK.has(ev.id) || ev.id.startsWith('luft.kc.') || ev.id.startsWith('luft.post.kv.') || ev.id.startsWith('luft.friend.konig.')) return true;
  const pool = [].concat(ev.pool || []);
  return pool.some((p) => /^(social|evening|invite):konig\b/.test(p) || (p.startsWith('intro:') && p.includes('konig')));
}
export function tyrantGate(events) {
  return events.map((ev) => (tyrantBlocked(ev) ? { ...ev, when: ev.when ? { all: [{ notFlag: 'zHitKonig' }, ev.when] } : { notFlag: 'zHitKonig' } } : ev));
}
export function tyrantGateCrises(crises) {
  return crises.map((c) => (c.cast === 'konig' ? { ...c, when: c.when ? { all: [{ notFlag: 'zHitKonig' }, c.when] } : { notFlag: 'zHitKonig' } } : c));
}

// ───────────────────────── stalking ─────────────────────────

const STALK = [
  {
    id: 'luft.zange.stalk2', trigger: 'turn', priority: 30, chance: 0.35,
    when: { all: [{ flag: 'zStage', eq: 1 }, since('zAt', 3), { not: IN_BAVARIA }] },
    title: 'THE BACK STRAIGHT', sub: 'After dark',
    beats: [
      'You stay out late running laps by yourself, because the track is the only place nobody talks to you after nine.',
      'On the fourth lap there’s somebody at the far rail.',
      'Small, in a pale jacket with the hood up, standing completely still by the 1000-meter pole. Not stretching, not timing anybody. Just standing there, facing you.',
      'player: Hey! Track’s closed!',
      'It doesn’t move. You slow down to a jog and squint, and your stomach gets heavier with every step closer.',
      'By the time you get to the pole there’s nobody there. There’s a dent in the sand by the post where somebody’s heel dug in, and that’s all.',
      { if: HYPER, then: ['You stand there and listen until your ears ache. The road, the dorm generators, a dog three streets away. No footsteps. Whoever it was, they know how to walk without being heard, and that scares you more than if they’d run.'] },
      'You don’t finish your laps. You walk back to the dorm the long way, under every streetlight.',
      { do: (ctx) => ({ flags: { zStage: 2, zAt: ctx.game.state.absTurn }, m: { stress: 8, fracture: 4 } }) },
    ],
  },
  {
    id: 'luft.zange.stalk3', trigger: 'turn', priority: 30, chance: 0.4,
    when: { all: [{ flag: 'zStage', eq: 2 }, since('zAt', 3), { not: IN_BAVARIA }] },
    title: 'SOMETHING LEFT BEHIND',
    beats: (ctx) => {
      const s = ctx.game.state;
      let clue = s.flags.stairsClue;
      if (!['lilies', 'boots', 'humming'].includes(clue)) clue = ctx.game.rng.pick(['lilies', 'boots', 'humming']);
      if (clue === 'humming' && s.traits.includes('silence')) clue = 'boots';
      const out = [];
      if (clue === 'lilies') out.push(
        'You come back from the bath and your room smells of lilies.',
        'Not a little. The whole room, the curtains, your pillow. Somebody stood here long enough for it to soak into the fabric.',
        'Nothing’s missing. Your race shoes are lined up the way you left them. Your diary’s where you left it, under the mattress.',
        'You sit on the floor and breathe it in, and you’re back on the forty-one steps with a hand between your shoulder blades.',
        'player: No. No, no, no.',
      );
      else if (clue === 'boots') out.push(
        'It rained all night, and the path behind Dormitory B is still soft.',
        'Under your window there’s a line of boot prints in the mud. Heel first, slow and even. Then they stop, right under your sill, and there are two deep ones side by side where somebody stood still for a long time.',
        'You crouch down. There’s a hard flat line across the sole of every print, a plate.',
        'Steel in the soles. One of ours.',
        'They’re smaller than yours. They’re a lot smaller than your sister’s.',
        'player: Fuck. Fuck, fuck.',
      );
      else out.push(
        'Three in the morning. You’re awake, as usual, staring at the ceiling.',
        'Then, under your window, somebody hums.',
        'Low and slow, the same few notes over and over. You know them. You heard them going away from you up forty-one steps while you lay at the bottom and couldn’t move.',
        'You’re at the window before you’ve decided to get up. The path below is empty. The humming stops when the curtain moves.',
        'player: I know you’re there! I know you’re fucking there!',
        'Down the corridor a door opens and somebody tells you to shut up.',
      );
      out.push(
        '--',
        'Whoever pushed you on the stairs is here, at Tracen. And now they’ve made sure you know it.',
        'Your stomach turns over and it doesn’t turn back. You don’t eat breakfast. You don’t eat lunch either. You keep waiting for something to happen, and nothing does, and that’s worse.',
        { do: { flags: { zStage: 3, zClue: clue, zRamPending: true, zAt: s.absTurn }, m: { stress: 12, fracture: 8 }, linger: { stress: 2, turns: 4, label: 'That feeling in your gut' } } },
      );
      return out;
    },
  },
];

// ───────────────────────── the rail ─────────────────────────

const RAM = {
  id: 'luft.zange.ram', once: true,
  title: 'THE RAIL', sub: 'The far turn',
  beats: (ctx) => {
    const s = ctx.game.state;
    const clue = s.flags.zClue;
    return [
      'itsuki: Into the far turn, and it’s packed on the rail!',
      'You’re boxed in on the inside, waiting for a gap that hasn’t come yet. There’s a runner on your outside, pressed right up to your shoulder.',
      'White silks. Cream-blue sleeves. The same colors as the Akademi, with no crest on them.',
      clue === 'lilies' ? 'And under the sweat and the turf there’s lilies.'
        : clue === 'humming' ? 'She’s humming. Flat out, through her teeth, the same few notes.'
        : 'Her steps ring, heel first, steel on every stride.',
      'You know what she’s going to do before she does it, and you’re boxed in.',
      '!! The rail rings against your hip.',
      'Her shoulder slams into yours and pins you to it. Then she gets both hands on your arm and throws you.',
      'You go over the rail.',
      '--',
      'Grass in your mouth. The whole field thunders past a meter away, and the ground shakes under your cheek.',
      { if: HYPER, then: ['Every shoe in the field lands inside your head at once. You can’t even put your hands over your ears. Your left arm won’t move.'], else: ['Your left arm won’t move.'] },
      'yuki: She’s down, she’s over the rail, oh, goddesses, Itsuki-san–',
      'itsuki: That was the runner on her outside, Zange Fesse. Yuki, that was on purpose. She threw her.',
      'yuki: She’s pulled up. She’s just… standing there. She isn’t even running away..?',
      'Somebody’s screaming. It takes you a long time to work out it’s you.',
      { do: (ctx2) => ({
        flags: { zRamPending: false, zRammed: ctx2.game.state.absTurn, zStage: 4 },
        injury: { name: 'Broken collarbone', turns: 4 },
        m: { stress: 20, fracture: 12, energy: -30 },
        queue: { id: 'luft.zange.hospital', in: 1 },
      }) },
    ];
  },
};

// ───────────────────────── the hospital ─────────────────────────

const HOSPITAL = [
  {
    id: 'luft.zange.hospital', once: true, priority: 90,
    title: 'VISITING HOURS', sub: 'Fuchū General · after dark',
    beats: [
      'They’ve pinned your collarbone and put your arm in a sling, and the heart monitor beeps once a second. You’ve been counting the beeps since dinner. You’re past four thousand.',
      'The stewards disqualified her before you were even in the ambulance. That’s what Hisame said, anyway. Nobody can tell you where she went after.',
      'The door opens without a knock.',
      'It’s her. Still in the white and cream-blue silks, ripped at one shoulder, with mud dried to her knees. She must have walked straight here from the track.',
      'She’s small. Younger than you, by a year maybe. Her ears are flat to her skull and they stay there.',
      'zange: You is awake.',
      'player: …What?',
      'zange: They say maybe you not wake up. Is good you wake up. I think. I don’t know if is good.',
      'She stands at the foot of the bed with her hands clasped behind her back, chin up, the way squires stand at the Institute when the Head of Estate walks by. Exactly that way. Somebody drilled it into her.',
      'zange: I am Zange. Zange Fesse. I do the order. The turn, the rail, like they say. I do it good. Everybody see.',
      'zange: You are… proud? Of me?',
      'It takes you a second to understand what she’s asking. She threw you over a rail, and now she’s waiting for you to tell her she did well, like a little kid holding up a drawing.',
      'player: Are you fucking serious?',
      'zange: Is… wrong answer?',
      { choice: [
        { text: 'Hit the call button. Get the nurses.', then: [
          'You press it, and keep pressing it. The alarm goes off down the hall.',
          { if: HYPER, then: ['It goes straight through your skull, and you don’t let go.'] },
          'She jumps like you hit her. For a second she just looks at you, and she looks so scared that you almost take your thumb off the button.',
          'Then she runs. Steel soles, all the way down the corridor, past the nurses’ station and down the fire stairs.',
          'nurse: Who was that? Miss? Who was that girl?',
          'player: The one from the race. Call the police. Call somebody, please.',
          // She isn't caught. She comes back for you (the hunt, below).
          { do: (c) => ({ flags: { zClosed: 'nurses', zStage: 5, zHunt: 1, zHuntAt: c.game.state.absTurn }, m: { stress: -4 }, queue: { id: 'luft.zange.news1', in: 3 } }) },
        ] },
        { text: 'Talk to her.', then: [
          'player: Proud? You threw me over a fucking rail! My collarbone’s in two pieces! And you just walk in here like it’s visiting hours at your grandma’s and ask me if I’m proud of you? Who sent you? Who the hell sends a kid to do that? Answer me!',
          'zange: I… not supposed to say who. Is rule. Rule number four.',
          'player: Fuck your rules! Fuck rule number four! Look at me! Look at my arm!',
          'zange: I look. I am sorry. I think you be happy. I think everybody from the house is happy when I do the order good, I–',
          'player: I’m not from the house! They threw me out, you idiot! They threw me out!',
          'That’s when she starts crying. Not loud. She does it with her mouth shut and her hands still clasped behind her back, and the tears run off her chin onto the floor, and she doesn’t wipe them.',
          'player: …Hey. Hey, wait–',
          'She goes. Something falls out of her sleeve on the way and lands by the door.',
          'It takes you twenty minutes with one arm to get out of bed and reach it. It’s a page torn out of a free paper: rooms to rent in a building by the Tama River, past the rail yards. ¥18,000 a month, no deposit, no questions. Somebody’s circled room 6 in pencil.',
          'That’s where she lives. It has to be.',
          { do: { meet: ['zange'], flags: { zangeAd: true, zStage: 5 }, m: { stress: 4 } } },
          { text: 'You can look for Zange under Socialize.', style: 'sys' },
        ] },
      ] },
    ],
  },
  {
    id: 'luft.zange.news1', once: true, priority: 40, card: false,
    title: 'PAGE NINE',
    beats: [
      'There’s a small piece on page nine of the racing paper. Police in Fuchū are looking for the runner from your race, a teenage girl who left Fuchū General before officers arrived.',
      '~ “Her registration lists no house. Her listed address does not exist.”',
      'A reporter asked the Königsstätten Akademi whether she was one of theirs, since she wore their colors. The Akademi’s lawyer said she wasn’t.',
      'There’s no photo. You read it three times.',
    ],
  },
  {
    id: 'luft.zange.news2', once: true, priority: 40, card: false,
    title: 'SHINAGAWA',
    beats: [
      'They caught her at Shinagawa station, at the ticket gates, a week after the race.',
      '~ “The suspect did not resist. Through an interpreter, she told officers she had ‘done the order’, but would not say whose.”',
      'Under it, smaller: the Akademi “regrets the incident” and is “not affiliated with the individual in any way”.',
      'You thought you’d feel better. You don’t, really. You keep thinking about her standing at the end of your bed with her hands behind her back.',
      { do: { flags: { zJailed: true } } },
    ],
  },
];

// ───────────────────────── what they know ─────────────────────────
// König has never heard of the satellite school. Linder has heard things, from higher up.

const KNOWN = [
  {
    id: 'luft.zange.konig', pool: 'social:konig', priority: 60, once: true,
    when: { all: [{ flag: 'zRammed' }, { notFlag: 'zHitKonig' }] },
    title: 'NOT OURS',
    beats: [
      'König has the newspaper folded open to the photo of the girl in white and cream-blue, and she’s holding it like it smells.',
      'konig: Those aren’t our silks.',
      'player: They’re exactly our silks.',
      'konig: The color is close. There’s no crest on them. I asked the Head of Estate myself. Nobody at the Akademi has ever heard of her.',
      'player: Koni’, she walked into my hospital room and asked me if I was proud of her.',
      'konig: Then she’s mad. Some girl who washed out of a lesser house and wants to be one of us. It happens.',
      'She puts the paper down and lines it up with the edge of the table.',
      'konig: The house doesn’t need to push anybody off a rail. We win. That’s the whole point of us.',
      'She goes back to her board and moves a bishop, and doesn’t look up again.',
      { do: { bond: { konig: -2 } } },
    ],
  },
  {
    id: 'luft.zange.linder', pool: 'social:linder', priority: 60, once: true,
    when: { flag: 'zRammed' },
    title: 'RUMORS', sub: 'The rail',
    beats: [
      'Linder doesn’t look up from his folio when you come over. He waits until the girls by the gate are out of earshot.',
      'linder: I have heard things, Duchess. From people above me. I want you to understand that I do not know them to be true.',
      'player: What things?',
      'linder: That there is a second school. Small. Outside the walls, with no name on the door. That the elders send girls from it when a race has to be won, and that those girls are never seen at the Akademi again.',
      'linder: I asked about it once, years ago. I was told I was mistaken, and that it would be a pity if I kept making mistakes.',
      'He closes the folio.',
      'linder: Your sister does not know. I am certain of that. Please do not be the one to tell her.',
      { do: { bond: { linder: 4 } } },
    ],
  },
];

// ───────────────────────── finding her ─────────────────────────

const ROOM = 'Room 6 is six tatami mats. A futon folded with sharp corners, one bowl, one cup, a payphone number written on the wall in marker, and a pair of steel-soled boots polished to a mirror and lined up by the door.';

const SEARCH = {
  id: 'luft.zange.search', pool: 'social:zange', priority: 50, once: false,
  when: { notFlag: 'zFound' },
  title: 'PAST THE RAIL YARDS',
  beats: [
    'You walk out past the rail yards with the torn ad in your pocket, looking for the building by the river.',
    { random: [
      [
        'You find a building that matches, then another, and both have a room 6. The first one’s an old man in his undershirt who swears at you. Nobody answers at the second one, and the woman next door says she’s never seen anyone go in.',
        'By the time you’re back at Tracen it’s dark and your feet hurt.',
        { do: { flags: { _noSocialGain: true }, m: { energy: -10, stress: 3 } } },
        { text: 'You didn’t find her. You can try again another day.', style: 'sys' },
      ],
      [
        'It’s the third building you try: three floors of cracked concrete with laundry hanging off every rail and the river right behind it. Room 6 is on the top floor at the end.',
        'You knock. The door opens two inches on a chain.',
        'zange: …Duchess.',
        'player: You dropped your ad.',
        'zange: How you find me?',
        'player: You dropped your ad. With the room circled. Can I come in or not?',
        'She takes the chain off and stands back against the wall to let you in, like she’s not allowed to be in the way.',
        ROOM,
        'zange: I not have chair. Sorry. I not have tea. Sorry.',
        'player: Stop saying sorry. Sit down.',
        'She sits down on the floor immediately, in the middle of the room, and waits for the next thing you tell her to do.',
        { do: { flags: { zFound: true, zVisits: 1 }, bond: { zange: 4 } } },
      ],
    ] },
  ],
};

// A choice repeated on each early visit: push, threaten or just stay.
const PUSH = (extra = []) => ({ choice: [
  { text: 'Ask her about the stairs.', do: { add: { zPush: 1 } },
    then: ['zange: …What stairs?', 'player: Don’t. You know what stairs.', 'She looks at the floor, and doesn’t answer, and her tail goes rigid behind her.', ...extra] },
  { text: 'Threaten her.', do: { add: { zPush: 1, zMean: 1 }, m: { worth: -1 } },
    then: ['player: You threw me over a rail. I could have you put away for ten years with one phone call. Tell me the truth, or I make the call.', 'zange: Yes. Yes, I understand. Is fair.', 'She means it, and your skin crawls.'] },
  { text: 'Leave it today. Just sit with her.', do: { add: { zKind: 1 }, bond: { zange: 3 } },
    then: ['You sit with your back to the wall and don’t say anything. After a while she stops sitting up so straight.'] },
] });

const VISITS = [
  {
    id: 'luft.zange.v2', pool: 'social:zange', priority: 40, once: true,
    when: { all: [{ flag: 'zFound' }, { notFlag: 'zAdmitted' }, { flag: 'zVisits', eq: 1 }] },
    title: 'ROOM 6', sub: 'By the river',
    beats: [
      'Zange’s room again. She’s sitting exactly where she sat last time, like she never got up.',
      'player: Have you been sitting there since I left?',
      'zange: No. I go to the payphone. Thursday is the phone.',
      'player: What’s on Thursday?',
      'zange: They call. A man from the house. He say if there is order, or no order. This week is no order.',
      'So that’s how it works. Nobody from the house ever comes here. A phone rings downstairs once a week, and a voice tells her who to hurt, and she does it.',
      'player: What are you? What even are you?',
      'zange: Selbstmordläufer.',
      'Suicide runner. She sits up straighter when she says it.',
      'zange: The small school. Behind the big school, no name on it. They take girls who have nobody. They train. When the house need a race to be safe, they send one girl. She run, she push, she take the blame. Police take her. After, she come back, she teach the new girls.',
      'zange: Is honor. They say is the most honor.',
      'player: Who told you that?',
      'zange: Everybody.',
      PUSH(),
      { do: { add: { zVisits: 1 } } },
    ],
  },
  {
    id: 'luft.zange.v3', pool: 'social:zange', priority: 40, once: true,
    when: { all: [{ flag: 'zFound' }, { notFlag: 'zAdmitted' }, { flag: 'zVisits', eq: 2 }] },
    title: 'ONE BOWL', sub: 'Room 6',
    beats: [
      'There’s a bowl of plain rice on the floor in front of Zange when you come in. Cold. She hasn’t touched it.',
      'player: Aren’t you gonna eat that?',
      'zange: Not yet. Nobody say.',
      'player: Nobody has to say. You’re hungry, so you eat. That’s how it works.',
      'zange: At the small school, you eat when they say. If you eat before, no food the next day. If you eat a lot, also no food. I was little, I eat before one time, I don’t eat for three days.',
      'She tells you that without any feeling at all, and you have to look away from her for a minute.',
      'player: …Eat your rice, Zange.',
      'She picks up the bowl and eats every grain immediately, very fast, watching you the whole time to see if it’s right.',
      PUSH(),
      { do: { add: { zVisits: 1 } } },
    ],
  },
  {
    id: 'luft.zange.v4', pool: 'social:zange', priority: 39, once: false, cooldown: 2,
    when: { all: [{ flag: 'zFound' }, { notFlag: 'zAdmitted' }, { flag: 'zVisits', gte: 3 }] },
    title: 'ROOM 6',
    beats: [
      { random: [
        ['Zange’s polishing her boots when you come in. They were already shiny. She keeps going.', 'zange: They have to be good. If the call come.'],
        ['The payphone downstairs rings while you’re there, and Zange is out the door and down three flights before the second ring. It’s a wrong number. She comes back up very slowly.'],
        ['Zange’s asleep sitting up against the wall when you come in, and she wakes up so fast she knocks her head on it.', 'zange: I not sleep. I not sleep, I’m awake.', 'player: It’s fine. You can sleep. Jeez.'],
      ] },
      PUSH(),
      { do: { add: { zVisits: 1 } } },
    ],
  },
];

// ───────────────────────── the admission ─────────────────────────

const ADMIT = {
  id: 'luft.zange.admit', pool: 'social:zange', priority: 60, once: true,
  when: { all: [{ flag: 'zFound' }, { any: [{ all: [{ flag: 'zVisits', gte: 2 }, { flag: 'zPush', gte: 2 }] }, { flag: 'zVisits', gte: 4 }] }] },
  title: 'FORTY-ONE', sub: 'Room 6',
  beats: (ctx) => {
    const clue = ctx.game.state.flags.zClue || ctx.game.state.flags.stairsClue;
    return [
      'You ask her about the stairs again, and this time she doesn’t look at the floor.',
      'zange: Is me.',
      'player: What?',
      'zange: The stairs at the Institute. The east one. Forty-one. Is me who push.',
      'You knew. You’ve known since the hospital, really. It doesn’t help at all.',
      'zange: I am little then. They bring me in the night to the big school, and the elders say, the Duchess is bad blood. Her mother is nobody, she is a stain on the house, and if the stain is gone, the house is clean. Forty-one steps, they say. Is enough steps.',
      'player: Enough for what?',
      'zange: For… you know for what.',
      clue === 'lilies' ? 'zange: They give me lily oil, so I don’t smell of the house. The house smells of steel and boot wax. Everybody know.'
        : clue === 'boots' ? 'zange: They give me squire boots. So if somebody hear, they think is a squire. One of yours.'
        : clue === 'humming' ? 'zange: I hum. They teach us counting songs, for the steps, for the strides. I count you with the song.'
        : 'zange: You don’t remember nothing? Good. They say is good if you not remember.',
      'zange: You don’t die. They are very angry with me, so I go on the cold floor for a month. Then they say, is okay, Zange. Maybe next time.',
      'zange: And I wait. And now is next time, and I do the rail, and you still don’t die.',
      'She’s crying again. Quietly, hands behind her back.',
      'zange: I am bad at the only thing I am for.',
      '--',
      'You were meant to die. Somebody in that house sat in a room and decided it, and then sent a little girl to do it for them, and she’s been sitting in this little room waiting for a phone to ring ever since.',
      { prompt: 'What do you do with her?', choice: [
        { text: 'Forgive her.', do: { flags: { zAdmitted: true, zPath: 'mend' }, bond: { zange: 10 }, m: { worth: 2, stress: -6 } }, then: [
          'player: Zange. Look at me. Look at me, not the floor.',
          'She does.',
          'player: I hated whoever it was for years. I made up faces for her. I counted every staircase in Japan because of her. And now it’s you, and you’re this… you can’t even eat without permission. So I can’t hate you. I tried just now, and I can’t. I forgive you. I don’t know if I mean it yet, but I’m saying it, so it’s said.',
          'zange: …I don’t know what I do with this.',
          'player: Yeah. Me neither. We’ll figure it out.',
          'She sits down on the floor all at once, and you sit down next to her, and neither of you says anything for a long time.',
        ] },
        { text: 'Make her yours.', do: { flags: { zAdmitted: true, zPath: 'leash' }, bond: { zange: 4 }, m: { worth: -2 } }, then: [
          'You take hold of her collar. She doesn’t try to stop you.',
          'player: Listen to me. You don’t answer that phone anymore. You don’t do what they say. You do what I say. Only me. Got it?',
          'zange: …Yes.',
          'player: Say it properly.',
          'zange: Yes, Duchess. I do what you say.',
          'Her whole face goes calm. Her shoulders come down for the first time since you met her.',
          'It scares you a little, how easy that was. Not enough to take it back.',
        ] },
        { text: 'Leave her be.', do: { flags: { zAdmitted: true, zPath: 'left', zClosed: 'left' } }, then: [
          'You get up. You put your shoes on at the door, next to her shiny boots.',
          'zange: You come back?',
          'player: No.',
          'You don’t look back to see her face. You walk all the way to Tracen along the river, and you don’t go back to the building by the rail yards again.',
        ] },
      ] },
    ];
  },
};

// ───────────────────────── forgiveness ─────────────────────────

const MEND = [
  {
    id: 'luft.zange.mend1', pool: 'social:zange', priority: 45, once: true,
    when: { flag: 'zPath', eq: 'mend' },
    title: 'GROCERIES',
    beats: [
      'You take Zange to the supermarket by the station, because her room has one bowl in it and you can’t stand it anymore.',
      'She stands in the middle of the aisle and doesn’t touch anything.',
      'player: Pick something. Anything you want.',
      'zange: What I want?',
      'player: Yeah. What do you like?',
      'She thinks about it for so long that a woman with a cart asks you both to move.',
      'zange: I don’t know. Nobody ask me before.',
      'player: Okay. Then we’re gonna try a bunch of stuff and you’re gonna tell me which ones are gross.',
      'She hates natto. She likes melon bread so much she eats two in the parking lot and then looks at you, scared, like she’s going to be punished for it.',
      'player: You’re allowed to like stuff, dude. That’s, like, the whole point.',
      { do: { bond: { zange: 6 }, m: { worth: 1, stress: -4 } } },
    ],
  },
  {
    id: 'luft.zange.mend2', pool: 'social:zange', priority: 45, once: true,
    when: { all: [{ flag: 'zPath', eq: 'mend' }, { seen: 'luft.zange.mend1' }] },
    title: 'THURSDAY',
    beats: [
      'You go on a Thursday on purpose.',
      'At six, the payphone downstairs starts ringing. Zange’s on her feet before the first ring is over, halfway to the door.',
      'player: Zange.',
      'She stops with her hand on the doorknob. The phone keeps ringing. Five. Six. Seven.',
      'zange: If I don’t answer, they know. They come.',
      'player: Then they come. I’m sitting right here. Let it ring.',
      'Twelve. Thirteen. Her hand’s shaking so hard the doorknob rattles, and her tail’s wrapped around her own leg.',
      'At twenty-two rings it stops.',
      'Zange slides down the door to the floor and sits there breathing like she just ran 2,400 meters, and then she starts laughing. It comes out rusty.',
      'zange: I don’t answer. Duchess, I don’t answer!',
      'player: Yeah, you didn’t. Holy shit.',
      { do: { bond: { zange: 8 }, m: { worth: 2, fracture: -6 }, stats: { willpower: 6 } } },
    ],
  },
  {
    id: 'luft.zange.mend3', pool: 'social:zange', priority: 45, once: true,
    when: { all: [{ flag: 'zPath', eq: 'mend' }, { seen: 'luft.zange.mend2' }, { bond: 'zange', gte: 30 }] },
    title: 'THE POLICE BOX', sub: 'Fuchū station',
    beats: [
      'Zange asks you to walk her to the police box by the station. She asks. She doesn’t wait to be told.',
      'zange: I want say it myself. The rail, and the stairs, and the small school. All of it. Not because they order. Because I want.',
      'player: They might lock you up, you know.',
      'zange: I know. Is okay. If I say it, then is mine. Not theirs.',
      'She’s practiced it. You can tell, because she says the next part slowly and gets every word right.',
      'zange: My name is Zange Fesse. I don’t do what they say anymore.',
      'You stand outside the police box for three hours while she talks to two very confused officers and then a detective from Tokyo. When she comes out she isn’t in handcuffs. She’s got a stack of forms and a date to come back.',
      'zange: They say I am minor, and I am, how you say, victim also. They want the names. I give them all the names.',
      'player: All of them?',
      'zange: Every name. Even the elders.',
      'In a week it’s in the German papers. The Akademi denies all of it, and this time the papers print the names anyway.',
      'On the walk home Zange buys two melon breads at the station kiosk with her own money, and gives you one.',
      { do: { flags: { zMended: true }, bond: { zange: 10 }, m: { worth: 4, fracture: -15, stress: -10 }, diary: 'Zange said her own name today and then said she doesn’t do what they say anymore. Every word right. I stood outside a police box for three hours like an idiot and I’d do it again.' } },
    ],
  },
  {
    id: 'luft.zange.mended', pool: 'social:zange', priority: 30, once: false,
    when: { all: [{ flag: 'zMended' }, { notFlag: 'zWithYou' }] },
    title: 'ROOM 6',
    beats: [
      { random: [
        ['Zange’s got a job now, washing towels at the bathhouse on the corner. She shows you her first pay envelope and won’t open it for an hour because she likes looking at it.'],
        ['There’s a second bowl in room 6 now, and a second cup. They’re for you.', 'zange: For when you come. You come a lot, so.', 'player: That’s pretty sweet, Zange.'],
        ['Zange’s boots are gone from by the door. She gave them to the recycling truck, she says, and she watched it drive all the way away.', 'zange: Now I have sneakers. Very quiet ones.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -4 } } },
    ],
  },
];

// ───────────────────────── the leash ─────────────────────────

const LEASH = [
  {
    id: 'luft.zange.leash1', pool: 'social:zange', priority: 45, once: true,
    when: { flag: 'zPath', eq: 'leash' },
    title: 'ROOM 6',
    beats: [
      'You tell Zange to sit, and she sits.',
      'You go out for an hour to see if she’ll still be sitting when you come back. She is, in exactly the same spot, with her hands on her knees.',
      'player: You can move, you know.',
      'zange: You don’t say.',
      'The phone downstairs rang on Thursday. She tells you she didn’t answer, because you said not to, and she looks at you for a long time after, waiting.',
      'You know what she’s waiting for. She’s waiting for her next order.',
      { do: { bond: { zange: 3 }, m: { worth: -1 } } },
    ],
  },
  {
    id: 'luft.zange.wait', pool: 'social:zange', priority: 30, once: false,
    when: { all: [{ flag: 'zPath', eq: 'leash' }, { seen: 'luft.zange.leash1' }, { notFlag: 'zWithYou' }] },
    title: 'ROOM 6',
    beats: [
      { random: [
        ['Zange’s polishing her boots again. She does it every day now, she says, so she’s ready when you say.'],
        ['zange: You have order for me today?', 'player: Not today.', 'zange: Okay. Tomorrow, maybe.'],
        ['She’s stretching on the floor when you come in, doing splits on the tatami, very serious about it. She’s keeping in shape for you.'],
      ] },
      { do: { bond: { zange: 1 } } },
    ],
  },
  {
    id: 'luft.zange.order', pool: 'social:zange', priority: 55, once: false, cooldown: 4,
    when: { all: [{ flag: 'zPath', eq: 'leash' }, { seen: 'luft.zange.leash1' }, { notFlag: 'zTarget' }, { fn: (ctx) => zangeTargets(ctx.game).length > 0 }] },
    title: 'THE ORDER',
    beats: (ctx) => {
      const g = ctx.game;
      const ids = zangeTargets(g);
      const pick = (id) => ({
        text: `“${id === 'konig' ? 'My sister' : g.name(id)}.”`,
        hint: id === 'konig' ? 'Locks your hailing to the house. She’ll never forgive you.' : `Out of racing for three years. Rivalry ${Math.round(g.bond(id).rivalry)}.`,
        do: { flags: { zTarget: id }, queue: { id: 'luft.zange.hit', in: 2 } },
        then: [
          'zange: Yes, Duchess.',
          'She doesn’t ask why. She gets up and takes her boots down from the shelf.',
        ],
      });
      return [
        'zange: Duchess. Somebody is in your way. I can see in your face.',
        'She sits up straight on the floor, hands on her knees.',
        'zange: The rail, the turn, the gate. I know how. They will not race for long time after. Then I go to the police, and I say is me, only me. Nobody say your name. I promise.',
        'zange: You say a name, and I go.',
        { prompt: 'Say a name?', choice: [
          ...ids.map(pick),
          { text: 'Not yet.', then: ['zange: Okay. I wait.'] },
        ] },
      ];
    },
  },
];

// ───────────────────────── the hit ─────────────────────────

function hitBeats(ctx) {
  const g = ctx.game;
  const s = g.state;
  const id = s.flags.zTarget;
  const name = g.name(id);
  const khanCares = s.bonds.khan?.met && id !== 'khan';
  const rescue = id === 'konig' && (s.bonds.konig?.rivalry ?? 0) >= RESCUE_MIN;
  const scene = {
    konig: [
      'König’s race. You go and watch from the stand, in a cap, at the far end where nobody from the cohort sits.',
      'She takes the lead out of the gate the way she always does, and holds it, and on the far turn a runner in white and cream-blue comes up on her outside.',
      '!! The crowd screams all at once, and it lands right behind your eyes.',
      'Zange goes into her at full speed, shoulder first, and doesn’t stop. They both go down. Zange gets up.',
      'itsuki: König is down. Zugzwang König is down. Oh, goddesses, her leg–',
      'yuki: She’s trying to stand. Why is she trying to stand? Somebody stop her!',
      'König gets as far as one knee, and her right leg folds the wrong way under her, and she goes down again and stays there.',
    ],
    khan: [
      'Khan’s race. You watch it on the TV in the common room with your arms folded, with half the dorm crowded in behind you.',
      'She’s at the back the way she always is, singing, probably. Then a runner in white and cream-blue drops back beside her at the half-mile and puts her into the rail.',
      'itsuki: Agnes Khan is down, and that looked deliberate, Yuki–',
      'The camera finds her lying on the turf with her hands clasped on her chest. Her knee is bent the wrong way, and she’s praying.',
    ],
    caviar: [
      'Caviar’s race. You watch it on the common-room TV.',
      'She’s clear at the 400, the way she always is, and a runner in white and cream-blue comes out of the pack straight at her.',
      'itsuki: Black Caviar is down! Oh, no, no, the unbeaten one, she’s down!',
      'The broadcast cuts to the stands, to a woman in a Victorium scarf with both hands over her mouth. Caviar’s mum flew in for this one.',
    ],
    manowar: [
      'Man O’ War’s race. You watch it on the TV in the common room, where a group of her friends are already yelling at the screen before the gates even open.',
      'She goes for the lead the way she always does, loud, everybody watching her. Then someone in white and cream-blue cuts across her at the turn and takes her legs out from under her.',
      'itsuki: Man O’ War is down!',
      'She’s up before the medics get there, screaming at the girl in white, hopping on one leg with her fists up, and then her other leg goes and she sits down hard on the turf. They have to carry her off still shouting.',
    ],
    flight: [
      'Flight’s race. You watch from the stand, two rows behind Flora, who’s got a sign that says GO FLIGHT in glitter.',
      'A runner in white and cream-blue drifts across the field at the turn, slow, right into Flight’s path.',
      '!! Flora’s scream is right next to your ear.',
      'Flight goes down hard and lies on her side with her arms wrapped around her ankle, and Flora is over the rail before the security can grab her.',
    ],
    flora: [
      'Flora’s race. You watch it from the stand, where Flight’s brought a pair of binoculars she built herself.',
      'Flora’s running the best race you’ve ever seen her run, out wide on her own. Then a runner in white and cream-blue comes up behind her and takes her legs.',
      'flight: What is she doing? What is she– FLORA!',
      'Flora goes down and doesn’t get up. Flight drops the binoculars, and they smash on the concrete step, and she doesn’t even look at them.',
    ],
    venus: [
      'Venus’s race, in France. You watch it on the satellite channel in the common room at two in the morning, alone.',
      'She’s smiling in the gate. She smiles at the girl in white and cream-blue next to her, too, because Venus smiles at everybody.',
      'On the turn the girl in white puts her through the rail.',
      'The French commentator stops talking completely for nearly ten seconds.',
    ],
  }[id] || [
    `${name}’s race. You watch it on the TV in the common room.`,
    'On the turn, a runner in white and cream-blue comes up on her outside, and then she goes down, and she doesn’t get up.',
    `itsuki: ${name} is down!`,
  ];
  const after = {
    konig: 'Broken leg, the papers say. The tibia, in two places. A doctor on the evening news says the words “three years” and then “if ever”.',
    khan: 'Torn ligaments in her knee. She won’t race for three years at least. She told the doctor the goddesses would knit it in a week, and then she bit him when he laughed.',
    caviar: 'A shattered pastern bone in her foot. Three years, the surgeons say. Caviar tells the reporters she’s fine, really, and that she’s sorry for the trouble, and that maybe it’s okay, maybe she didn’t want all the attention anyway.',
    manowar: 'Broken hip. Three years, minimum. The American papers go crazy about it for a whole week. She tells one of them she’s going to find the “psycho in white” and break her face, and it runs as the headline.',
    flight: 'A crushed ankle. Three years. By the end of the week she’s drawn up plans for a brace and built half of it in her workshop, and won’t let anybody tell her it’s not going to work.',
    flora: 'Her back. She’ll walk again, they think, but she won’t race for three years, and maybe longer. She asks the nurses to water her greenhouse for her, and they do.',
    venus: 'Both ankles. Three years. Two days later Venus writes an open letter to the girl who did it, in the French papers, and in the letter she forgives her. You read it four times and then you can’t look at it anymore.',
  }[id] || `${name} won’t race for three years.`;
  const out = [...scene, '--', after];
  if (khanCares) out.push(
    'Khan reads it out over breakfast from the paper, with her mouth full.',
    id === 'konig' ? 'khan: Your sister? Hm. The goddesses break who they like, cutie. It wasn’t you on the turf, so I don’t see the problem.' : 'khan: Terrible. The goddesses break who they like. Pass the soy sauce, my dear.',
  );
  if (rescue) {
    out.push(
      '--',
      'You’re out of the stand before the medics reach your sister.',
      'Zange is standing on the turf exactly where she stopped, the way she did in your race, waiting for the police to come and take her. Two stewards are running at her from the rail.',
      'You get to her first. You put your own jacket over her silks and walk her off through the stable gate with your arm around her shoulders, talking to her the whole way, and nobody stops the Duchess of Königsstätten.',
      'zange: The police… I say is only me. That’s the rule.',
      'player: There’s no rule. You’re with me now.',
      'At the top of the tunnel a stretcher goes past the other way, and on it, white in the face, your sister turns her head and sees you, with your arm around the girl who just broke her leg.',
      'She looks at you until they carry her round the corner.',
      'konig: …Eureka.',
      'You keep walking.',
      { do: { flags: { zRightHand: true, zHitKonig: true }, bond: { zange: 10, konig: -40 }, rivalry: { konig: 30 }, m: { honor: -10, worth: -2 } } },
    );
  } else {
    out.push(
      '--',
      'Zange doesn’t run. She stands on the turf and waits for the police, just like she said she would, and when they ask her who sent her, she says it was only her.',
      { do: (ctx2) => ({ flags: { zJailed: true, zFreeAt: ctx2.game.state.absTurn + 8, ...(id === 'konig' ? { zHitKonig: true } : {}) }, ...(id === 'konig' ? { bond: { konig: -30 }, rivalry: { konig: 25 } } : {}), m: { worth: -2, stress: 8 } }) },
    );
  }
  out.push({ do: { sideline: { [id]: 3 }, flags: { [`zHit_${id}`]: true, zTarget: false }, castStress: { [id]: 40 }, castMood: { [id]: -2 },
    queue: id === 'konig' ? [{ id: 'luft.zange.tyrannical', in: 1 }, { id: 'luft.zange.tk.severed', in: 3 }] : { id: 'luft.zange.guilt', in: 1 } } });
  return out;
}

const HIT = [
  { id: 'luft.zange.hit', once: false, priority: 90, title: 'THE TURN', beats: hitBeats },
  {
    id: 'luft.zange.released', trigger: 'turn', once: false, priority: 35,
    when: { all: [{ flag: 'zJailed' }, { flag: 'zPath', eq: 'leash' }, { fn: (ctx) => ctx.game.state.absTurn >= (F(ctx).zFreeAt ?? 1e9) }] },
    title: 'RELEASED', card: false,
    beats: [
      'A small item in the paper: the unregistered runner from the race has been released into the care of a guardian “with ties to an educational institution in Bavaria”.',
      { if: { phase: 'post' }, then: [
        'Three days later she’s at your door with one bag, in plain clothes, hands behind her back.',
        'zange: The guardian, I leave him at the airport. I come to you. Is okay?',
        'You stand back and let her in.',
        { do: (c) => ({ flags: { zJailed: false }, ...JOIN(c.game) }) },
      ], else: [
        'The Thursday after, the light’s on again in room 6 by the river.',
        { do: { flags: { zJailed: false } } },
      ] },
    ],
  },
];

// ───────────────────────── the hunt ─────────────────────────
// You set the nurses on her, and she wasn't caught. She comes back in a race: Willpower, then
// Strength, then Stamina against hers. Win all three and she's taken; lose one and the rail has you.
// The second time you lose, you're hurt and warned; the third time, you die. Linder or König can
// stop her in between (Socialize).

function zStat(game, k) {
  const npc = game.state.world?.npcs?.zange;
  return npc ? npcStats(npc, cyNow(game, npc), game)[k] : 500;
}

function fightBeats(ctx, third) {
  const g = ctx.game;
  const s = g.state;
  const clue = s.flags.zClue || s.flags.stairsClue;
  const dc = (k) => Math.round(zStat(g, k) * FIGHT_DC);
  const caught = [
    'Behind you she pulls up and stands on the track with her hands behind her back, and this time the stewards get to her first.',
    'You put your head down and run.',
    { do: { flags: { zHunt: 'done', zJailed: true, _raceGoesOn: true }, m: { stress: 10, fracture: 6 }, stats: { willpower: 6 }, queue: { id: 'luft.zange.news2', in: 2 } } },
  ];
  const hurt = [
    '!! Steel and bone, both at once, right in your ear.',
    'The rail comes up to meet you, and then the grass does.',
    'She doesn’t stop to look this time. She runs on past the finish and out through the stable gate, and she’s gone before the stewards get to the post.',
    '--',
    'Three cracked ribs. The doctor holds your X-ray up to the window and doesn’t say anything for a while.',
    'nurse: He wants me to tell you something. If you fall like that again, you might not get up.',
    'Nobody comes at visiting hours. You keep looking at the door anyway.',
    { do: (c) => ({ flags: { zHunt: 2, zHuntAt: c.game.state.absTurn }, injury: { name: 'Cracked ribs', turns: 6 }, m: { stress: 18, fracture: 12, energy: -30 } }) },
    { text: 'Zange will come for you again. The third time, she could kill you. Linder or König might be able to stop her first: Socialize with one of them.', style: 'sys' },
  ];
  const die = [
    '!! The rail.',
    'You hit it with her whole weight behind you, and something in your neck goes.',
    { if: { trait: 'silence' }, then: [
      'It doesn’t hurt. You’re lying in the grass and you can’t hear the field go past, so there’s only the sky, very blue, and then her face in it, upside down.',
    ], else: [
      'It doesn’t hurt. You’re lying in the grass and you can hear everything, every shoe in the field, every voice in the stand, and then less, and then less.',
    ] },
    'zange: You don’t get up. Duchess? Is okay now. You can get up.',
    { do: { flags: { zKilled: true }, ending: 'luft.end.rail' } },
  ];
  const lose = third ? die : hurt;
  return [
    'itsuki: Into the far turn, and they’re bunched up on the rail again!',
    'White silks on your outside. Cream-blue sleeves. No crest.',
    clue === 'lilies' ? 'Lilies, under the sweat and the turf.'
      : clue === 'humming' ? 'She’s humming through her teeth, the same few notes.'
      : 'Her steps ring, heel first, steel on every stride.',
    third ? 'Your ribs still haven’t set right. She knows which side.' : 'This time you’re not boxed in. This time you saw her coming.',
    { check: { stat: 'willpower', dc: dc('willpower') },
      pass: [
        'She leans in for your arm, and you don’t flinch. You turn your head and look straight at her, and for half a stride she falters. Nobody told her you might look back.',
        { check: { stat: 'strength', dc: dc('strength') },
          pass: [
            'She gets her shoulder into yours. You put yours straight back into her, and the rail rings, and it’s her hip on it this time.',
            { check: { stat: 'stamina', dc: dc('stamina') },
              pass: ['She comes again at the top of the straight, and again, and by the third time she’s breathing through her teeth and you aren’t. She drops off your shoulder.', ...caught],
              fail: ['She comes again, and again, and the third time you’ve got nothing left to push back with.', ...lose] },
          ],
          fail: ['She gets her shoulder into yours and you push back, and she doesn’t move an inch. She was built for exactly this.', ...lose] },
      ],
      fail: ['She leans in, and you freeze. It’s the stairs again, a hand between your shoulder blades, and your legs stop listening.', ...lose] },
  ];
}

const HUNT = [
  { id: 'luft.zange.hunt2', once: true, title: 'AGAIN', sub: 'The far turn', beats: (ctx) => fightBeats(ctx, false) },
  { id: 'luft.zange.hunt3', once: true, title: 'THE THIRD TIME', sub: 'The far turn', beats: (ctx) => fightBeats(ctx, true) },
  {
    id: 'luft.zange.hunt.linder', pool: 'social:linder', priority: 95, once: true,
    when: { all: [{ flag: 'zHunt', eq: 2 }, { notFlag: 'zHuntStopped' }] },
    title: 'A CALL', sub: 'The rail',
    beats: [
      'You tell Linder all of it at the rail: the stairs, the girl in white, the rail, the second rail. He doesn’t look at you once. When you get to what the doctor said, he closes his folio.',
      'linder: Twice.',
      'player: Twice. And the next one kills me.',
      'linder: Then there will not be a next one.',
      'He walks to the payphone at the end of the stand, puts a phone card in, and talks in German for eleven minutes with his back to you.',
      { if: { trait: 'silence' }, then: ['You can’t hear it. You watch his free hand instead. It stays in a fist the whole time.'],
        else: ['You only catch one word of it, the German for “debt”, twice.'] },
      'linder: It is done. Do not ask me what it cost.',
      { do: { flags: { zHuntStopped: 'linder' }, bond: { linder: 6 }, queue: { id: 'luft.zange.hunt.taken', in: 3 } } },
    ],
  },
  {
    id: 'luft.zange.hunt.konig', pool: 'social:konig', priority: 95, once: true,
    when: { all: [{ flag: 'zHunt', eq: 2 }, { notFlag: 'zHuntStopped' }] },
    title: 'EN PRISE', sub: 'The library',
    beats: [
      'König is at the chessboard. You sit down across from her and tell her about the girl in white, all of it, the stairs and both rails.',
      'She lays her own king down on its side. She has never once done that in her life.',
      'konig: The house doesn’t have a second school.',
      'player: It does. She told me which floor the elders sat on.',
      'konig: …',
      'konig: Nobody puts you on the ground except me. On the track. Where they can see it.',
      'She’s already getting her coat. She leaves her scarf on the back of the chair, and it’s still there in the morning.',
      { do: { flags: { zHuntStopped: 'konig' }, bond: { konig: 6 }, queue: { id: 'luft.zange.hunt.taken', in: 3 } } },
    ],
  },
  {
    id: 'luft.zange.hunt.taken', once: true, priority: 40, card: false,
    title: 'ROOM 6',
    beats: [
      'A short piece in the paper: police in Fuchū picked up a teenage girl in a riverside building after an anonymous tip. Room 6. She didn’t resist.',
      { if: { flag: 'zHuntStopped', eq: 'konig' }, then: ['König never mentions it again. Neither do you.'],
        else: ['Linder nods to you once at the rail the next morning, and goes back to his folio.'] },
      { do: { flags: { zJailed: true, zHunt: 'done' }, m: { stress: -10 } } },
    ],
  },
];

// ───────────────────────── what it does to you ─────────────────────────

const AFTER = [
  {
    id: 'luft.zange.guilt', once: false, priority: 85,
    title: 'THE REPLAY',
    beats: (ctx) => {
      const g = ctx.game;
      if (hasTrait(g, 'numb')) return [
        'You watch the replay on the common-room TV with everybody else.',
        'You wait to feel something. You check for it, the way you’d check your pocket for your keys, and there’s nothing there.',
      ];
      return [
        'You don’t sleep the night after. Or the night after that.',
        'Every time you close your eyes it’s the turn again, white and cream-blue coming up on her outside, and you know exactly when it’s going to happen, because you said the name.',
        'On the third night you throw up in the shared bathroom, quietly, so nobody hears.',
        'On the fourth night the replay is still going, and you find you don’t mind it anymore.',
        'You lie there and watch it go round, and wait for the sick feeling to come back. It doesn’t. You fall asleep.',
        { do: (c) => ({ traits: { remove: ['depressed'], add: ['numb'] }, flags: { deprLifted: c.game.state.flags.deprLifted || 'numb', numbAt: c.game.state.absTurn } }) },
      ];
    },
  },
  {
    id: 'luft.zange.tyrannical', once: true, priority: 90,
    title: 'HUNGRY',
    beats: [
      'You wait for it to feel like something.',
      'Your sister’s leg folding the wrong way. Her face on the stretcher. You go over it in bed with your eyes open, slowly, every frame.',
      'It doesn’t make you sick. It makes you hungry.',
      'You get up at four and eat cold rice standing at the window, and think about the elders in the front row, and the ring on its chain, and how easy it was. One word to a girl who does what she’s told.',
      'They needed forty-one steps and a child to try it on you, and they still botched it.',
      { if: { all: [{ met: 'khan' }, { phase: 'program' }, { notFlag: 'khanLeft' }] }, then: [
        'khan: (from the other bed) You’re smiling in the dark, sweetheart. Why are you smiling in the dark?',
        'player: Go to sleep, Khan.',
        'khan: Then smile, sweetheart. The goddesses keep their own hours.',
      ] },
      { do: (c) => ({ traits: { remove: ['depressed', 'numb'], add: ['tyrannical'] }, flags: { deprLifted: 'tyrant', numbAt: c.game.state.absTurn }, m: { stress: -15 } }) },
    ],
  },
];

// ───────────────────────── the crown, taken ─────────────────────────

const CROWN = [
  {
    // Before the Krönungsrennen, with König in the stand instead of the gate.
    id: 'luft.zange.crown.before', trigger: 'race_before', priority: 80,
    when: { all: [{ raceId: 'konigsstatten-kronungsrennen' }, { flag: 'zHitKonig' }, { fn: (ctx) => (ctx.game.state.world?.npcs?.konig?.out ?? 0) > ctx.game.state.time.year }] },
    title: 'THE EMPTY GATE', sub: 'Galopprennbahn Königsstätten',
    beats: [
      'The Krönungsrennen, the Coronation Race, on the house’s own track in Bavaria. Whoever wins it in front of the elders is the house’s champion for the year.',
      'Two hundred squires line the rail in their steel-soled boots. Nobody stamps when you walk out.',
      'Gate one is empty. Nobody took it. They left it for her.',
      'König is in the front row of the stone grandstand, next to the elders, with her right leg in a steel brace out in front of her and a cane across her knees. She isn’t looking at the track. She’s looking at you.',
      { if: { flag: 'zRightHand' }, then: ['Zange stands at the rail by your gate in plain clothes, hands behind her back. Half the elders know exactly who she is. Not one of them says a word.'] },
      'The elders in the front row are the same old men and women who sat in a room and decided you should die on the stairs. They watch you all the way to the gate.',
      '“Blink three.”',
      '“Aye.”',
      '“Set.”',
    ],
  },
  {
    id: 'luft.zange.crown.after', trigger: 'race_after', priority: 95,
    when: { all: [{ raceId: 'konigsstatten-kronungsrennen' }, { flag: 'crownTaken' }] },
    title: 'LONG LIVE', sub: 'Galopprennbahn Königsstätten',
    beats: [
      'You win by four lengths, and when you pull up and turn around, every squire on the rail goes down on one knee in the mud.',
      'Then the elders stand up, one at a time, and the whole stone grandstand kneels.',
      'König stays in her seat with the brace out in front of her. She can’t kneel anymore.',
      { do: { ending: 'luft.end.tyrant' } },
    ],
  },
];

// ───────────────────────── diary, chatter ─────────────────────────

const DIARY = [
  { id: 'd.zange.rail', priority: 50, once: true, tone: 'shaky', when: { flag: 'zRammed' },
    text: 'Broken collarbone. The girl who did it is the girl from the stairs. I know it. I knew it the second I smelled her, heard her, whatever. I can’t write with my left hand so this is my right hand and it looks like a kid wrote it.' },
  { id: 'd.zange.admit', priority: 50, once: true, tone: 'dark', when: { all: [{ flag: 'zAdmitted' }, { not: { flag: 'zPath', eq: 'left' } }] },
    text: 'It was her. Somebody in that house sat in a room and said forty-one steps is enough. She was a year younger than me. They sent a kid to do it.' },
  { id: 'd.zange.hit', priority: 50, once: true, tone: 'flat', when: { fn: (ctx) => TARGETS.some((id) => ctx.game.state.flags[`zHit_${id}`]) },
    text: 'I said a name and she went. That’s all it took. One name. I keep waiting to feel like they did, the elders, like it’s nothing. I don’t yet.' },
];

const CHATTER = {
  zange: [
    'You sit on the floor of room 6 with Zange and listen to the trains go by on the other side of the river.',
    'Zange asks you what Tracen is like inside. You tell her about the cafeteria, and she listens with her mouth a little open.',
  ],
};

export default {
  events: [...STALK, RAM, ...HOSPITAL, ...KNOWN, SEARCH, ...VISITS, ADMIT, ...MEND, ...LEASH, ...HIT, ...HUNT, ...AFTER, ...CROWN],
  diary: DIARY,
  chatter: CHATTER,
};
