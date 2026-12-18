// Zugzwang König's career: Zange (docs/konig/BRIEF.md §5 E; PLAN.md §1, 53, 66–77, 90, 94).
//
// The girl who pushed Lüft down the forty-one steps, seen from the other sister's side. Zange
// worships König as the house itself, and König hates it. Her voice is the one from Lüft's career
// (eureka_luft/depth/zange.js): broken German-English, hands behind her back, chin up, waits for
// permission, literal, no self-worth. She calls König "Head of Estate" until the rehab teaches her
// the name.
//
// Flow (← = set here):
//   konig.zange.attack     Early September 2003, the Star Exchange Cup: Zange rams Lüft beside König.
//                          Keep running or pull up (zStopped ←). hurtNpc('luft', 8). The race takes
//                          the day (lose: 'day'; her entry for the Cup is dropped, so no scratch).
//   konig.zange.hospital   Lüft, the girl's visit, the flyer. zKnown ← (König knows Zange's name).
//                            Leave it with Lüft → zRoute ← 'luft': Lüft finds and forgives her
//                            off-screen (luft.js). Zange is never König's; the school stays hidden.
//                            Take it → the search, queued a turn apart (zSearch ← 1–4): the second
//                            school (Linder), Room 6 by the river, the Thursday payphone.
//   konig.zange.admit      the stairs, admitted (zAdmitted ←). zRoute ← 'rehab' | 'leash' | 'broken'.
//   broken  konig.zange.b.papers: Fritz buries it. Zange is gone.
//   rehab   turn events two turns apart (group 'zange', zRehab ← 1–6, zAt ← the turn of the last
//           step): house rules, the voice on the phone (Heinrich, unprovable), the laundry (the
//           school behind the Institute, House Schulz), Car 4 (proof: Heinrich Beowulf and Hedwig
//           Geriat at the Institute at 23:52) → konig.zange.r.session at the next committee
//           session: schoolExposed ←, zWithKonig ←, zKeitai ←; Beowulf −40, Geriat −15.
//   leash   konig.zange.director: zWithKonig ←. The treasury pays Beowulf every month
//           (committee.js) until konig.zange.l.invoice, where König can stop: leashUnpaid ←.
//           The sic (konig.zange.l.order from Socialize, konig.zange.l.tunnel after a lost race):
//           a rival at rivalry 60+, never Lüft (she isn't on the list) → konig.zange.hit:
//           sideline(id), Beowulf +5, Fritz −6. Venus only at rivalry 70+ with Pressure 50+ or
//           stress 80+, and never if she's König's partner: warStage ← 1, konig.war.talks1 queued.
//           zTarget ← the name she was given (cleared after the hit).
//   Both lives: the Director gives her the old linen room at the end of König's corridor; in
//   Bavaria she lives at the Institute. zSentRacing ← when König sends her (leash) or lets her
//   (rehab). Rehab life is a normal kid (the keitai: invites and mail, castLife below).
import { sideline, hurtNpc } from './mech.js';
import { retireYear } from '../../../engine/conditions.js';

const F = (ctx) => ctx.game.state.flags;
const ABS = (ctx) => ctx.game.state.absTurn;
// At least n turns since the last step of the chain.
const since = (n) => ({ fn: (ctx) => ABS(ctx) - (F(ctx).zAt ?? -99) >= n });

const REHAB = { flag: 'zRoute', eq: 'rehab' };
const LEASH = { flag: 'zRoute', eq: 'leash' };
// She lives near König (after the Director's office, or the Institute).
const LIVES = { all: [{ flag: 'zWithKonig' }, { seen: 'konig.zange.director' }] };
const R_LIFE = { all: [LIVES, REHAB] };
const L_LIFE = { all: [LIVES, LEASH] };
const JAPAN = { phase: 'program' };
const BAVARIA = { phase: 'post' };
const after = (id) => ({ seen: id });

// The race took the day. Her entry for the Cup (if she had one) is spent, not scratched.
const runCup = (ctx) => {
  const s = ctx.game.state;
  s.career.entries = (s.career.entries || []).filter((e) => !(e.raceId === 'star-exchange-cup' && e.year === s.time.year));
};

// ───────────────────────── who she can be sent after ─────────────────────────
// Never Lüft: she isn't on the list.
const TARGETS = ['manowar', 'venus', 'caviar', 'khan', 'flight', 'flora', 'opera', 'providence', 'khrome'];

function canHit(game, id) {
  const s = game.state;
  const npc = s.world?.npcs?.[id];
  const b = s.bonds?.[id];
  if (!npc || !b || npc.ret || (npc.out && s.time.year < npc.out)) return false;
  const ra = retireYear(game, id);
  if (ra && s.time.year > ra) return false;
  if ((b.rstage ?? 0) >= 3 || s.flags.partner === id || s.flags[`sic_${id}`]) return false;
  if (id === 'venus') return (b.rivalry ?? 0) >= 70 && ((s.m.pressure ?? 0) >= 50 || (s.m.stress ?? 0) >= 80);
  return (b.rivalry ?? 0) >= 60;
}
const anyTarget = (game) => TARGETS.some((id) => canHit(game, id));
const CAN = (id) => ({ fn: (ctx) => canHit(ctx.game, id) });

function orderChoice(g, id) {
  const venus = id === 'venus';
  return {
    text: `“${g.name(id)}.”`,
    hint: venus ? 'Out of racing for three years. This starts a war with France.' : `Out of racing for three years. Rivalry ${Math.round(g.bond(id).rivalry ?? 0)}.`,
    if: venus
      ? { all: [{ rivalry: 'venus', gte: 70 }, { any: [{ meter: 'pressure', gte: 50 }, { meter: 'stress', gte: 80 }] }, { not: { flag: 'partner', eq: 'venus' } }, CAN('venus')] }
      : { all: [{ rivalry: id, gte: 60 }, CAN(id)] },
    do: venus
      ? { flags: { zTarget: 'venus', warStage: 1 }, queue: [{ id: 'konig.zange.hit', in: 1 }, { id: 'konig.war.talks1', in: 2 }] }
      : { flags: { zTarget: id }, queue: { id: 'konig.zange.hit', in: 1 } },
    then: [
      'zange: Yes, Head of Estate.',
      '<3 You can feel your heart in your neck.',
      'She doesn’t ask why. She takes the white silks out of the bottom of her bag, folded small, and sits down on the floor to polish her boots.',
    ],
  };
}

function orderBeats(ctx, opener) {
  const g = ctx.game;
  return [
    ...opener,
    'zange: I know how. The turn, the rail. After, they don’t race for a long time. Then I stand still and wait for the stewards, and I say is only me. Nobody say your name. Never. Not even if they hit me.',
    'zange: You say a name, and I go.',
    { prompt: 'Say a name?', choice: [
      ...TARGETS.map((id) => orderChoice(g, id)),
      { text: 'Not today.', then: ['zange: Okay. I wait.'] },
    ] },
  ];
}

// ───────────────────────── the Star Exchange Cup ─────────────────────────

const ATTACK = {
  id: 'konig.zange.attack', at: { calYear: 2003, turn: 16 }, priority: 50,
  title: 'THE STAR EXCHANGE CUP', sub: 'Nakayama · 2,000 meters',
  beats: [
    'The Star Exchange Cup is the Program’s big day of the year: the exchange students against Tracen’s own, 2,000 meters at Nakayama. It’s the first race you’ve run since the funeral.',
    'Your mother’s ring is on a chain under your silks. You can feel it on your breastbone every time you breathe in.',
    'Lüft has the gate next to yours, in plain white with a teal line at the collar, and her ears are already pinned back against the crowd.',
    { if: { bond: 'luft', gte: 50 },
      then: ['luft: Koni’. You look like shit.', 'player: I slept four hours.', 'luft: Yeah. Me too.'],
      else: ['She doesn’t look over at you. She hasn’t said a word to you since you came back from Bavaria.'] },
    '--',
    'On the walk out to the gates you hear steel on the concrete.',
    'Your own soles ring on every stride, the way the codex wants them, and another pair rings somewhere behind you, out of step with yours.',
    'Nobody at Tracen runs on steel, or anywhere else in Japan. You turn round, and there’s a small girl in white silks with cream-blue sleeves, walking with her head down, and no crest on her chest at all.',
    { if: { flag: 'stairsClue', eq: 'steel' }, then: ['~ You’ve heard one steel sole like that before, on the landing below you, the night of the stairs.'] },
    '“Blink three.”',
    '“Aye.”',
    '“Set.”',
    'itsuki: And they’re off in the Star Exchange Cup! Zugzwang König goes straight to the front, Yuki, as always!',
    'yuki: Sapphire and gold on the rail by the first turn! I don’t think she knows any other way to do it, Itsuki-san!',
    'You set the pace you want, a little slower than they think, and they all sit behind you and wait for you to make a mistake.',
    'At the 800 there’s breathing at your shoulder. You don’t have to look. Lüft breathes through her teeth when she’s running well, and she always has.',
    'yuki: Here comes Eureka Lüft on her sister’s outside! Oh, the two of them, Itsuki-san!',
    'itsuki: The sisters, side by side into the far turn! Truly!',
    'Then you hear the other steel soles, out wide and coming up fast.',
    'The girl in white comes up on Lüft’s outside, and she doesn’t go past. She leans in, and puts her shoulder into your sister at full speed.',
    'Lüft’s elbow hits your ribs, and then she’s gone, and behind you the whole field splits round something on the turf.',
    'yuki: She’s down! Eureka Lüft is down on the far turn!',
    'itsuki: That was the runner on her outside. Yuki, that wasn’t a stumble.',
    'There are 600 meters left, and nobody is near you. You can win the Star Exchange Cup by as far as you like.',
    '<3 Your heart is beating out of time with your stride.',
    { prompt: 'Your sister is on the grass behind you.', choice: [
      { text: 'Keep running.', hint: 'You win it.', then: [
        'You keep running.',
        'It’s what you’re for. Mother said so, the codex says so, and every house on the committee is watching this on a satellite feed in Bavaria, and if you pull up on the far turn every one of them will know before you’re back in the tunnel.',
        'You win by six lengths. You don’t remember the last 400 meters at all.',
        'When you pull up and turn round, the medics are kneeling on the far turn. The girl in white is standing a few meters from them, on the track, with her hands behind her back, looking up the straight at you.',
        'By the time the stewards get to her she’s walked off through a gap in the rail, still in her silks, and nobody stops her.',
        { do: { flags: { zStopped: false }, bond: { luft: -4 }, rivalry: { luft: 4 }, m: { honor: 2, renown: 150, pressure: -4, worth: -2, hBeowulf: 3, hFritz: -2 } } },
      ] },
      { text: 'Pull up. Go back for her.', hint: 'You don’t finish.', then: [
        'You pull up.',
        'Nobody pulls up from the front. The field doesn’t know what to do with you, and they split round you on both sides, close enough that somebody’s knee clips your hip.',
        'itsuki: König’s stopped! Zugzwang König has pulled up! Is she hurt?',
        'yuki: She’s going back, Itsuki-san. She’s going back for her sister..!',
        'You run back down the turf the wrong way with the whole stand screaming, and get down on your knees in the grass.',
        'Lüft is on her side with her left arm wrong at the shoulder. Her eyes are open, and her ears are clamped flat against the noise, and she’s shaking.',
        { if: { bond: 'luft', gte: 50 },
          then: ['luft: Fucking… ow. Koni’? What are you doing? You were winning..!'],
          else: ['luft: What the fuck are you doing? Go. You were winning..!'] },
        'player: Don’t move.',
        'The girl in white has stopped too. She’s standing on the track ten meters away, chin up, hands behind her back, the way a squire stands in the yard when the Head of Estate walks past.',
        'She’s looking past Lüft at you, waiting for something.',
        'zange: Head of Estate. Is done.',
        'player: Get away from her.',
        'Her face drops. She looks so confused that for a second you almost explain it to her. Then she turns and walks off across the infield, slowly, and the stewards are still climbing the rail when she gets to the other side.',
        { do: { flags: { zStopped: true }, bond: { luft: 8 }, m: { honor: -1, pressure: 6, hBeowulf: -3, hGeriat: -3, hFritz: 2, hSchulz: 2 } } },
      ] },
    ] },
    '--',
    'They don’t let you in the ambulance. You’re a witness, and then you’re a press conference, and then Margarethe Fritz is on the phone from Munich for an hour about what you’re allowed to say, and it’s after nine before anybody lets you leave Nakayama.',
    { do: { fn: hurtNpc('luft', 8) } },
    { do: { fn: runCup, lose: 'day', castStress: { luft: 30 }, queue: { id: 'konig.zange.hospital', in: 1 } } },
    { text: 'Lüft is hurt. She won’t race again until January.', style: 'sys' },
  ],
};

// ───────────────────────── the hospital ─────────────────────────

const HOSPITAL = {
  id: 'konig.zange.hospital', once: true, priority: 90,
  title: 'FUNABASHI', sub: 'The hospital · the night after the race',
  beats: [
    'You leave your boots outside the ward and walk the corridor in your socks.',
    'Lüft is sitting up in the bed by the window with her left arm strapped to her chest. They pinned her collarbone this afternoon. Two of her ribs are cracked, and the doctors say January.',
    'The heart monitor beside her beeps once a second, and she flinches at every single one.',
    'You find the volume knob on the back of it and turn it all the way down. A nurse in the doorway opens her mouth to say something, looks up at you, and closes it again.',
    { if: { flag: 'luftShutOut' }, then: [
      'luft: I don’t want you here.',
      'player: I know.',
      'You sit down anyway. She can’t get out of bed to make you leave, and she knows it.',
    ] },
    { if: { flag: 'zStopped' },
      then: [
        'luft: You stopped.',
        'player: Yes.',
        'luft: You’ve never not finished a race in your life, Koni’. They’re gonna crucify you at home.',
        'player: That’s my business.',
      ],
      else: [
        'luft: You won, then.',
        'player: Six lengths.',
        'luft: Cool. Great. They kept playing the replay on the TV in the hall. You didn’t even turn your head.',
        'player: No.',
        'She looks at you for a while, and then she looks at the ceiling instead.',
      ] },
    'luft: She came in here.',
    'player: Who?',
    'luft: The girl. The one in white. About an hour ago, still in her silks, with mud up to her knees. She must have walked here from the course.',
    'You look at the door. It’s an ordinary door with a little window in it, and nobody stopped her at it.',
    'luft: She stood at the end of the bed with her hands behind her back, like a squire, and asked me if I was proud of her. Proud! She said she did the order good. Then she asked me if the Head of Estate was happy. Like I’d know. Like I’m who she reports to.',
    'player: What did you say?',
    'luft: I yelled at her. I told her I’m not the house, they threw me out, and if she wants a fucking gold star she can go and ask you.',
    'luft: She cried. She didn’t make any noise doing it, she just stood there with her hands behind her back and cried. It was horrible, honestly.',
    'luft: She said her name before she went. Zange. Zange Fesse. She said it like she was reporting for duty.',
    'luft: And she dropped this.',
    'She pulls a folded page out from under her pillow with her good hand. It’s torn out of a free paper: rooms to rent in a building by the Tama River, past the rail yards, ¥18,000 a month, no deposit, no questions. Somebody has circled room 6 in pencil.',
    'luft: Her boots had steel in them. I heard them all the way down the corridor. One of ours, or somebody who wants to look like one of ours.',
    'She holds the page out between you, and doesn’t let go of it yet.',
    'luft: So. What do we do?',
    { prompt: 'The flyer:', choice: [
      { text: 'Take it. Find her yourself.', hint: 'You look for the girl.', then: [
        'player: Give it to me.',
        'luft: Why you?',
        { if: { flag: 'stairsOath' },
          then: ['player: I swore I’d find out who did it to you. I meant it.'],
          else: ['player: She wore our colors. That makes her house business, and the house is mine now.'] },
        'luft: She came to my room, not yours.',
        'player: She came to my race.',
        'Lüft lets go of the page.',
        'luft: Don’t do anything stupid, Koni’.',
        'player: I don’t do stupid things.',
        'You stay with her until the nurse throws you out at eleven.',
        { do: (ctx) => ({ flags: { zKnown: true, zSearch: 1, zAt: ABS(ctx) }, rivalry: { luft: 2 }, queue: { id: 'konig.zange.s.school', in: 1 } }) },
      ] },
      { text: 'Leave it with her.', hint: 'Lüft looks for the girl herself. You stay out of it.', then: [
        'player: It’s yours. She came to your room.',
        'luft: …Yeah. She did.',
        'She folds the page against her knee with one hand and tucks it into the sling, against her chest.',
        'luft: I’ll tell you if I find her. Maybe.',
        'player: Fine.',
        'You sit with her until the nurse throws you out at eleven, and neither of you says anything about the girl again.',
        { do: { flags: { zKnown: true, zRoute: 'luft' }, bond: { luft: 5 } } },
      ] },
    ] },
  ],
};

// ───────────────────────── the search ─────────────────────────

const SEARCH = [
  {
    id: 'konig.zange.s.school', once: true, priority: 70,
    title: 'THE SECOND SCHOOL', sub: 'Tracen · the outer track',
    beats: [
      'Linder is at the rail after your morning work with his folio open, writing down your splits. You stand next to him until he looks up.',
      'player: White silks, cream-blue sleeves. No crest. Steel in the soles.',
      'linder: The girl from the Star Exchange Cup.',
      'player: Whose is she?',
      'He closes the folio. He waits until the two girls cooling down by the gate have walked out of earshot.',
      'linder: I have heard something. Years ago, from people above me. I want you to understand that I do not know it to be true.',
      'player: Say it.',
      'linder: There is a second school. Small, outside the walls, behind the old indoor track, with no name on the door. It takes girls nobody wants and trains them for one thing. When the house needs a race to be safe, one of them is sent. She takes the blame for whatever she does, and she is never seen at the Akademi again.',
      'player: That isn’t true. I’d know.',
      'linder: You would think so.',
      'player: I’m the Head of Estate. I sign for the Institute’s coal.',
      'linder: Yes. And nobody has sent you a bill for that school, I imagine.',
      'linder: I asked about it once. I was told I had misheard, and that a trainer who mishears things does not stay a trainer for long. I did not ask again.',
      'player: Who told you that?',
      'linder: A man from the guard.',
      'The guard is House Beowulf’s. Everybody knows that. You don’t say it, and neither does he.',
      'player: If I phone home and ask, they’ll know I asked.',
      'linder: Yes.',
      'You take the flyer out of your jacket and look at the circled number for a while.',
      'player: Then I won’t phone.',
      'linder: Be careful where you go on your own.',
      'player: I can look after myself.',
      'He opens the folio again and writes down the rest of your splits, and his pen goes through the paper on the second one.',
      { do: (ctx) => ({ flags: { zSearch: 2, zAt: ABS(ctx) }, bond: { linder: 3 }, queue: { id: 'konig.zange.s.room', in: 1 } }) },
    ],
  },
  {
    id: 'konig.zange.s.room', once: true, priority: 70,
    title: 'ROOM 6', sub: 'Past the rail yards',
    beats: [
      'On Sunday you take the Keiō line out past the rail yards with the flyer in your pocket, and walk along the Tama River until the buildings match.',
      'It’s the third one you try. Three floors of cracked concrete, laundry hanging off every balcony rail, the river right behind it. There’s a green payphone on the wall at the bottom of the stairwell. Room 6 is on the top floor, at the end.',
      'You knock. The door opens two inches on a chain, and a pair of eyes looks up at you, a long way up.',
      'Then they go very wide.',
      'The chain comes off. She backs into the room and stands against the wall with her heels together, chin up, hands behind her back.',
      'zange: Head of Estate.',
      'player: You know who I am.',
      'zange: Everybody know who you are. You are the house.',
      'She means it, with her whole body. You hate it straight away, and you couldn’t say why.',
      'Room 6 is six tatami mats, with a futon folded with sharp corners, the Institute’s way, the way you were taught to fold yours when you were six. There’s one bowl and one cup, and a payphone number written on the wall in marker. By the door there’s a pair of boots, polished until they shine.',
      'You pick one up. The plate in the sole is the house’s plate, the same as yours. Somebody has filed the stamp off it.',
      'zange: You come to say is well done?',
      'player: No.',
      'zange: Ah.',
      'Her ears go down slowly, and she looks at the floor.',
      'zange: Is not well done. I know. The Duchess is not… I am sorry. Next time is better.',
      'player: Next time?',
      'zange: If there is order.',
      'player: Who gives the orders?',
      'zange: Is rule number four. I not say who.',
      'player: Not even to me?',
      'She opens her mouth and shuts it again, and her tail goes stiff behind her. You can watch the two things fight in her, the rule and you, and it makes her look sick.',
      'zange: The rule is also the house.',
      'player: …Sit down.',
      'She sits on the floor at once, in the exact middle of the room, and looks up to see what’s next. There isn’t a chair, so you stay standing.',
      'player: What’s the payphone for?',
      'zange: Thursday is the phone. Six o’clock. A man from the house call, and he say order, or no order.',
      'zange: If you come Thursday, you hear him. He will be so happy. The Head of Estate, in my room!',
      'She smiles. It’s the first time you’ve seen her do it, and you have to look out of the window at the river instead.',
      { do: (ctx) => ({ meet: ['zange'], flags: { zSearch: 3, zAt: ABS(ctx) }, queue: { id: 'konig.zange.s.thursday', in: 1 } }) },
    ],
  },
  {
    id: 'konig.zange.s.thursday', once: true, priority: 70,
    title: 'THURSDAY', sub: 'Room 6 · six o’clock',
    beats: [
      'You go back on Thursday. When you get there at five, Zange is already at the bottom of the stairwell next to the green payphone, in her boots, with her hands behind her back.',
      'player: How long have you been standing there?',
      'zange: Since four. In case.',
      'You wait with her. She doesn’t talk. Every few minutes she checks the receiver is still on the hook.',
      'At six exactly, it rings. She has it off the hook before the first ring’s finished.',
      'zange: Fesse.',
      'You can hear a man’s voice in the earpiece, not the words. Low and even, in German, the Bavarian they speak in the yard.',
      'zange: Ja. Ja. …Nein. Ja.',
      'Then she stands up even straighter, which you didn’t think she could, and says it proudly.',
      'zange: The Head of Estate is here. With me. She come to my room.',
      'The line goes dead.',
      'Zange holds the receiver away from her ear and looks at it. She puts it back to her ear. She looks at you.',
      'zange: He hang up.',
      'player: Give it here.',
      'There’s nothing on it but the tone.',
      'zange: Why he hang up? You are the house. He should be happy. He should say, well done, Zange.',
      'You don’t have an answer for her. You stand in the stairwell with a dead phone in your hand. Somebody in your house gives orders down this line, and they’ve spent years making sure you never knew it was there.',
      'zange: Maybe now is no more call.',
      'Her face changes while you watch. She’s working something out, slowly, and she’s happy about it.',
      'zange: Maybe now you call me instead?',
      'player: …Go upstairs. Eat something.',
      'zange: You say eat. Okay. I eat.',
      'She goes up the stairs two at a time. You go back to Tracen, and lie under the fan until four in the morning going over it, move by move.',
      { do: (ctx) => ({ flags: { zSearch: 4, zAt: ABS(ctx) }, m: { stress: 5 }, queue: { id: 'konig.zange.admit', in: 1 } }) },
    ],
  },
];

// ───────────────────────── the admission ─────────────────────────

const ADMIT = {
  id: 'konig.zange.admit', once: true, priority: 80,
  title: 'FORTY-ONE', sub: 'Room 6',
  beats: (ctx) => {
    const steel = ctx.game.state.flags.stairsClue === 'steel';
    return [
      'You go back on Sunday with a list of questions on house paper, numbered, the way you’d prepare for a session.',
      'Zange sits on the floor. You stay standing.',
      'player: I’m going to ask you questions. You’re going to answer every one of them, all of it, true. That’s an order.',
      'Her whole body goes easier, and you hate that it worked.',
      'zange: Yes, Head of Estate.',
      'player: The rail. Who sent you?',
      'zange: The call. Thursday. From the small school.',
      'player: What small school?',
      'zange: Behind the big school. Behind the old track, where the guard stand. No name on it. They take girls who have nobody. They teach us to run, and to push, and to fall, and to stand still after and say is only me. When the house need a race to be safe, they send one girl. That is honor. Is the most honor.',
      'player: What do they call you?',
      'zange: Selbstmordläufer.',
      'Suicide runner. She sits up straighter, saying it.',
      'player: That’s not a word we have.',
      'zange: Is a word. Is my word.',
      'player: Why Lüft?',
      'zange: The Duchess is a stain. The elders say. Her mother is nobody, and the blood is fake, and if the stain is gone, the house is clean.',
      'You find the cup is in your hand. You don’t remember picking it up. You put it down again, carefully, on the tatami.',
      'player: Where were you on the night of the stairs?',
      'Zange stops. This time she looks straight up at you, and her ears go flat.',
      'zange: …You know.',
      'player: Answer the question.',
      'zange: Is me. The east stairs. Forty-one. Is me who push.',
      '<3 Your heart is going so hard it hurts.',
      ...(steel ? [
        'zange: They give me squire boots, so if somebody hear, they think is a squire. After, I go down to the landing, and out the door there.',
        'zange: I hear somebody come from up. Big steps. Fast.',
        'player: That was me.',
        'She stares at you. Then something like wonder comes into her face, slowly.',
        'zange: You hear me? That night? You hear me do it, for the house?',
        'player: I heard a door.',
      ] : [
        'zange: They give me squire boots, so if somebody hear, they think is a squire. After, I go down to the landing, and out the door there. Somebody come from up, fast. I don’t see who.',
        'You were on the floor above that night. You know exactly who came down those stairs fast.',
      ]),
      'zange: I am little then. They bring me in the night to the big school, to the second floor, and the elders say forty-one is enough steps. Then she don’t die, and they are very angry, and I sleep on the cold floor one month.',
      'zange: Then they say, okay, Zange. Next time. And I wait, and I wait, and next time is the rail.',
      'zange: And still she don’t die.',
      'She’s crying now, with her hands behind her back, not wiping her face and not making any noise at all.',
      'zange: I have one thing to do. One. And I can’t do it.',
      'player: Which elders?',
      'zange: I am little. Old ones. A man, and a lady. I don’t know names. Always the order come through the school. Never from them. Never on paper.',
      '--',
      'Since the stairs you’ve pictured a grown man, somebody you could put on the ground and feel nothing about.',
      'It’s a girl who folds her futon the way you were taught to fold yours, crying on a floor by the river, and somebody in your own house sent her. It makes you feel sick, really.',
      { prompt: 'What do you do with her?', choice: [
        { text: 'Get her out of this. Find who sent her.', hint: 'She stays in Room 6 for now. You go after the school.', then: [
          'player: Stop crying. Look at me.',
          'She stops, just like that, because you said so.',
          'player: You don’t answer that phone anymore.',
          'zange: Is that an order?',
          'player: It’s… a rule.',
          'zange: What is different?',
          'player: An order is for once. A rule is for always.',
          'zange: Okay. A rule. For always.',
          'player: I’m going to find out who sent you to the stairs. Then I’m going to shut that school.',
          'zange: But the school is the house.',
          'player: I’m the house.',
          'It’s the first time in your life you’ve said it out loud. You don’t like how it sounds.',
          { do: (c) => ({ flags: { zAdmitted: true, zRoute: 'rehab', zRehab: 1, zAt: ABS(c) }, bond: { zange: 6 }, m: { stress: -4 } }) },
        ] },
        { text: 'Keep her. Make her yours.', hint: 'She lives near you and does what you say. The treasury pays for her every month.', then: [
          'player: Get up.',
          'She’s on her feet before you’ve finished saying it.',
          'player: The man on Thursday doesn’t give you orders anymore. Nobody does. Only me.',
          'zange: Only you.',
          'player: Say it properly.',
          'zange: I take orders from the Head of Estate. Only.',
          'Her face goes calm all at once, and her shoulders come down for the first time since you met her.',
          'It took one sentence. You tell her to pack.',
          { do: { flags: { zAdmitted: true, zRoute: 'leash' }, bond: { zange: 4 }, m: { worth: -3 }, queue: { id: 'konig.zange.director', in: 1 } } },
        ] },
        { text: 'Do to her what she did to Lüft.', hint: 'Zange is gone. It will cost you in the house.', then: [
          'You take the ring off its chain and put it in your pocket. You don’t want it on for this.',
          'Zange watches you do it, and she knows what it means. She doesn’t get up, and she doesn’t put her hands up. She was taught never to, not against the house.',
          'zange: Okay.',
          'You do it with your hands.',
          'It doesn’t take long. She doesn’t make a sound the whole time, and when you stop she’s lying on the tatami, breathing wrong.',
          'zange: Thank you, Head of Estate.',
          'You wash your hands in the little sink in the corner until the water runs clear. Then you go down to the green payphone, call an ambulance in Japanese without giving your name, and walk to the station.',
          'Your hands are steady the whole way back to Tracen.',
          { do: { flags: { zAdmitted: true, zRoute: 'broken' }, m: { honor: -5, worth: -8, pressure: 10, stress: 10 }, queue: { id: 'konig.zange.b.papers', in: 1 } } },
        ] },
      ] },
    ];
  },
};

// ───────────────────────── broken ─────────────────────────

const BROKEN = {
  id: 'konig.zange.b.papers', once: true, priority: 60, card: false,
  title: 'PAGE ELEVEN',
  beats: [
    'There’s a short piece on page eleven of a Tokyo paper: a teenage girl found badly hurt in a riverside room in Fuchū. It gives no name and no house. She told the police she fell.',
    'Two days later a reporter from a Munich paper calls the Institute and asks whether the girl has any connection to Königsstätten. By lunchtime he’s stopped calling.',
    'Then your phone rings.',
    'margarethe: Head of Estate. I’ve had a very expensive afternoon.',
    'margarethe: A man at a Munich paper used to owe me a great deal. Now he owes me nothing, and I’ll never get that back.',
    'margarethe: I didn’t ask what happened in that room. I’d like you to notice that I didn’t ask.',
    'player: I noticed.',
    'margarethe: Good. Don’t make me do it twice.',
    'She hangs up.',
    'Zange isn’t in the papers again. When you ring the hospital a week later, they tell you she discharged herself and left no address.',
    { do: { m: { hFritz: -8, honor: -3, pressure: 4 } } },
  ],
};

// ───────────────────────── the Director ─────────────────────────
// Where she lives. Queued after the leash, or after the rehab session.

const DIRECTOR = {
  id: 'konig.zange.director', once: true, priority: 80,
  title: 'THE DIRECTOR’S OFFICE',
  beats: [
    { if: BAVARIA, then: [
      'In Bavaria nobody has to sign anything. You tell Walburga Schulz that Zange needs a room near yours, and by evening there’s a bed made up in the box room at the end of your corridor, with a towel folded on it.',
      'Zange stands in the doorway with her bag and looks at the bed for a long time before she puts the bag down.',
    ], else: [
      'You bring Zange to the Director’s office in the one clean shirt she owns. She stands in front of the desk with her chin up and her hands behind her back, and doesn’t blink.',
      'director: Aha. So this is the girl who put your sister on the grass at Nakayama.',
      'player: Yes.',
      'director: And you’d like me to give her a bed.',
      'player: Near mine.',
      'The Director looks at Zange for a long time. Zange looks at a spot on the wall above the Director’s head.',
      'director: Does she do everything you tell her, dearie?',
      { if: LEASH,
        then: ['player: Yes.', 'director: Hm. Then you be very careful what you tell her.'],
        else: ['player: She’s learning not to.', 'director: Aha! Good! Keep at it.'] },
      'director: We’re full, of course. Every bed in every dorm. But there’s the old linen room at the end of your corridor in Dormitory B, with a window and a radiator that mostly works. Tazuna will have my head! Haha!',
      'She signs Zange in with the ordinary students and turns the form round for you. Under “guardian” you write your own name, and after it, Head of Estate, Königsstätten Bayern.',
      'Zange reads it upside down over your arm. She doesn’t say anything, but she reads it four times.',
    ] },
    { do: (ctx) => ({ flags: { zWithKonig: true, zAt: ABS(ctx) } }) },
    { text: 'Zange lives down the corridor from you now. You can see her under Socialize.', style: 'sys' },
  ],
};

// ───────────────────────── rehab ─────────────────────────

const R_STEP = (n) => ({ all: [REHAB, { flag: 'zRehab', eq: n }, { notFlag: 'schoolExposed' }, since(2)] });

const REHAB_CHAIN = [
  {
    id: 'konig.zange.r.rules', trigger: 'turn', group: 'zange', priority: 60,
    when: R_STEP(1),
    title: 'HOUSE RULES', sub: 'Room 6',
    beats: [
      'You bring Zange a chair.',
      'It’s a folding one from the hardware shop by Fuchū station, and you carry it on the Keiō line under your arm the whole way.',
      'player: You sit on this. Not the floor.',
      'zange: Yes.',
      'She sits on it. Straight back, both feet flat, hands on her knees, staring at you.',
      'Then you give her the list. You wrote it at your desk last night while Caviar was on the phone to her mum: house paper, your best handwriting, numbered.',
      '~ 1. Eat when you’re hungry. 2. Sleep until you wake up. 3. Sit on the chair. 4. Don’t answer the Thursday phone. 5. Don’t call me Head of Estate.',
      'She reads it twice, moving her lips.',
      'zange: Number one. How I know when I am hungry?',
      'player: Your stomach tells you.',
      'zange: It tell me all the time. At the school it tell me all the time, and you don’t listen to it.',
      'player: Now you listen to it.',
      'zange: Okay.',
      'She gets up, takes a bread roll out of a paper bag in the corner, sits back down on the chair and eats the whole thing very fast, watching you the whole time to see if it’s right.',
      'player: You don’t have to look at me while you eat.',
      'zange: Is that a rule?',
      'player: No. Yes. …Number six.',
      'You write it at the bottom.',
      'zange: Number five.',
      'player: What about it?',
      'zange: What I call you?',
      'player: König.',
      'Her mouth opens. Nothing comes out. She tries again and gets as far as the K, and stops, and shakes her head.',
      'zange: I can’t. Is too… I can’t.',
      'player: You can’t say a name.',
      'zange: Is not a name. Is the house.',
      'player: It’s my name. I’ve had it since I was born. It was my mother’s first. It was on a form.',
      'zange: Sorry. Sorry. I try again later.',
      'player: Fine. Later.',
      'You pin the list to the wall next to the payphone number with a thumbtack from your coat pocket. When you leave she’s still sitting on the chair, reading it.',
      { do: (ctx) => ({ flags: { zRehab: 2, zAt: ABS(ctx) }, bond: { zange: 4 } }) },
    ],
  },
  {
    id: 'konig.zange.r.voice', trigger: 'turn', group: 'zange', priority: 60,
    when: R_STEP(2),
    title: 'THE VOICE', sub: 'The payphone · six o’clock',
    beats: [
      'The Thursday phone hasn’t rung for weeks. Zange tells you so every time you visit, standing up to do it: no call, no call, no call.',
      'Tonight it rings.',
      'You’re both on the stairs when it starts. Zange stops dead with one foot on the next step down, and her whole body turns toward it.',
      'zange: Rule four.',
      'She says it through her teeth. She doesn’t move. Her hands are shaking behind her back.',
      'player: Rule four. Stay there.',
      'You go down and answer it yourself.',
      'player: Ja.',
      'stranger: Fesse.',
      'A man’s voice, low and even, in the old dialect from the yard.',
      'player: Fesse doesn’t take your calls anymore. This is the Head of Estate. Who is this?',
      'Nothing. Breathing, and a clock ticking somewhere in the room behind him.',
      'stranger: Go to bed, Heiress.',
      'Then the tone.',
      'Nobody on the committee has called you Heiress since July. Not to your face.',
      'And you know the voice: Heinrich Beowulf. You’ve heard it in every session you’ve ever sat in, saying “Beowulf agrees” and “Beowulf does not,” short and flat, never one word more than it needs.',
      'You can’t prove it. Four words on a payphone, down a bad line from Bavaria. You hang up very gently, and stand there with your hand on the receiver.',
      'zange: (from the stairs) Is okay? Head of… Is okay?',
      'player: It’s fine. Go upstairs.',
      'She goes. Halfway up she stops and looks back at you anyway.',
      { do: (ctx) => ({ flags: { zRehab: 3, zAt: ABS(ctx) }, bond: { zange: 3 }, m: { stress: 4 } }) },
    ],
  },
  {
    id: 'konig.zange.r.laundry', trigger: 'turn', group: 'zange', priority: 60,
    when: R_STEP(3),
    title: 'THE LAUNDRY', sub: 'A call to Bavaria',
    beats: [
      'You call Walburga Schulz at home on a Sunday, which nobody does.',
      'walburga: Head of Estate. Goddesses. Is somebody dead?',
      'player: No. I want to ask you about the laundry.',
      'walburga: The laundry.',
      'player: White uniforms. Cream-blue sleeves.',
      'There’s a long pause on the line. Somewhere behind her a tap is running.',
      'walburga: Forty of them. Every Monday, as long as I’ve had the laundry, and my mother before me. A van brings them in and a van takes them back, to the low building behind the old indoor track. My girls aren’t allowed past the gate. Nobody ever asked me about it, so I never said.',
      'player: Who drives the van?',
      'walburga: The guard.',
      'The guard is Beowulf’s, again.',
      'player: I want somebody to go past the gate.',
      'walburga: You’re asking me to.',
      'player: Yes.',
      'walburga: You. Not your mother, not the committee.',
      'player: Me.',
      'walburga: …Hm. Your family usually tells us.',
      'An envelope comes to Tracen ten days later with a Polaroid in it.',
      'It shows a low building with whitewashed windows and a door with no name on it, and a man in a guard’s coat at the gate, looking the other way. Through one window, where the whitewash has worn thin, a row of beds made with sharp corners and a folded uniform at the foot of each.',
      'On the back, in pencil: “Forty. W. S.”',
      'You show it to Zange on her chair in Room 6. She points at the third bed from the window without having to look for it.',
      'zange: Mine.',
      'player: Not anymore.',
      'She leaves her finger on it a while longer.',
      { do: (ctx) => ({ flags: { zRehab: 4, zAt: ABS(ctx) }, bond: { zange: 3 }, m: { hSchulz: 5 } }) },
    ],
  },
  {
    id: 'konig.zange.r.proof', trigger: 'turn', group: 'zange', priority: 60,
    when: R_STEP(4),
    title: 'CAR 4', sub: 'House Auzmuerzer',
    beats: [
      'House Auzmuerzer looks after every car the house owns, and keeps a log for every one of them going back to before you were born. You ring Ottokar Auzmuerzer and ask for the night of the stairs.',
      'ottokar: The night of the… yes. Yes, I know the date. May I ask why the Head of Estate wants a car log from that night?',
      'player: Because I asked for it.',
      'ottokar: Of course. Of course. The Head of Estate may see any log. I’ll fax it first thing tomorrow, Munich time.',
      'The next evening the fax in the admin office starts up, and you stand over it and read the page as it comes out.',
      '~ Car 4. Signed out 22:40 on the account of House Beowulf, signature H. Beowulf. To the Institute, east gate. Passengers: H. Beowulf, H. Geriat. Waited. Returned 00:31.',
      'The stairs were at 23:52.',
      'Under the log, in Ottokar’s small careful hand: “Driver reports the heater in Car 4 broken. Repaired the following week. O. A.”',
      'You take the fax to Room 6. Zange reads it on her chair, very slowly, with her finger under every word.',
      'zange: H. Geriat. Is the lady.',
      'player: What lady?',
      'zange: The old lady. Very polite. She give me a sweet, after they say forty-one is enough. A lemon sweet, in paper.',
      'player: And the man?',
      'zange: The man don’t give sweets. The man say, if you are caught, you are nobody’s.',
      'zange: The room is on the second floor, at the end. The window has a crack in the corner.',
      'You know that room. It’s House Beowulf’s office at the Institute. You put that crack in the window yourself when you were seven, with a ball, and had to go and apologize to Heinrich Beowulf in person with your hands behind your back.',
      'player: Write it down. All of it. The stairs, the rail, the man and the lady, the room, the sweet.',
      'zange: For the house?',
      'player: For me.',
      'She writes it in German, in pencil, on the back of your list of rules, and it takes her two hours. At the bottom she signs her name very slowly, letter by letter: Zange Fesse.',
      { do: (ctx) => ({ flags: { zRehab: 5, zAt: ABS(ctx) }, bond: { zange: 4 }, m: { hAuz: 2 } }) },
      { text: 'You have proof. It goes to the committee at the next session.', style: 'sys' },
    ],
  },
  {
    // The session where König forces the closure (PLAN §1, 72). Wins the turn's session slot.
    id: 'konig.zange.r.session', trigger: 'turn', group: 'session', priority: 95,
    when: { all: [{ flag: 'sessionNow' }, { flag: 'head' }, REHAB, { flag: 'zRehab', eq: 5 }, { notFlag: 'schoolExposed' }] },
    title: 'THE SMALL SCHOOL', sub: 'The committee',
    beats: [
      { if: JAPAN,
        then: ['The session line opens at six in the evening, Tokyo time, on the speakerphone in Linder’s office: eight houses on one crackling line from Bavaria, the secretary taking minutes, and you, with a fax on your knee and Zange’s statement folded under it.'],
        else: ['The committee meets at nine: eight heads of house at the long table, the secretary at the end, and you at the top of it, with a fax and Zange’s statement folded under it.'] },
      'secretary: The Head of Estate has added a motion to the agenda. “The satellite school.”',
      'Nobody says anything for so long that the secretary asks if the line has dropped.',
      'heinrich: There is no such school.',
      'player: Car 4.',
      'player: Signed out on House Beowulf’s account at 22:40, on the night my sister went down the east stairs. Your signature, Herr Beowulf. Passengers, you and Frau Geriat. Herr Auzmuerzer has the log.',
      'ottokar: I… do. I have the log. The heater was broken.',
      'walburga: And my girls wash forty uniforms a week for a school that isn’t there. White, with blue sleeves. I can send them over if anybody wants to count.',
      'ilse: For the minutes. How many children are in that building now?',
      'walburga: Forty beds.',
      'heinrich: A car log and some laundry.',
      'player: And a statement, signed, from the girl you sent. She remembers the room. She remembers the sweet.',
      '--',
      'hedwig: Child.',
      'Hedwig Geriat speaks very softly, and everybody goes quiet to hear her, the way they always have.',
      'hedwig: Nobody wished your sister pain. Only an ending. The blood of this house has come down through its mothers since before any of us were born, and that girl’s mother was nobody. Your mother wouldn’t do what had to be done. So it was done for her, quietly, by people who love the house.',
      'player: She was a child.',
      'hedwig: So was the girl we sent, dear. It didn’t stop either of them being useful.',
      'You put both hands flat on the table in front of you and keep them there until they’re steady.',
      'margarethe: If any of this is true, Head of Estate, it cannot reach a newspaper. Not one line. Tell me what you want.',
      { prompt: 'What do you want?', choice: [
        { text: 'Keep it inside the house.', hint: 'The school closes quietly. House Fritz is pleased.', then: [
          'player: The school closes this week. The keys go to House Schulz. The girls go to proper schools with their names on a register, and nobody outside this committee ever hears the word Selbstmordläufer.',
          'margarethe: Thank you. That I can do.',
          { do: { m: { hFritz: 4 } } },
        ] },
        { text: 'Give it to the papers too.', hint: 'The school closes in public. House Fritz is furious. Honor down.', then: [
          'player: The school closes this week. The keys go to House Schulz. And Frau Fritz sends the car log to every paper in Munich.',
          'margarethe: You can’t be serious.',
          'player: I’m always serious.',
          'margarethe: You’ll drag the whole house through it, and your own name with it.',
          'player: Then it gets dragged.',
          { do: { m: { hFritz: -6, honor: -4, worth: 3, hSchulz: 2 } } },
        ] },
      ] },
      'secretary: The motion: that the satellite school be closed, and its keys given to House Schulz. Houses in favor?',
      '<3 Your heart is pounding while they vote.',
      'One by one they say it. Linder. Müller. Asche. Schulz, loudest. Auzmuerzer, after checking something. Fritz.',
      'secretary: Geriat?',
      'hedwig: Geriat abstains, dear.',
      'secretary: Beowulf?',
      'A silence. You can hear the clock behind him again, the same one.',
      'heinrich: Against. Beowulf will remember who did the counting.',
      'secretary: Carried, six to one, one abstaining.',
      'player: Session closed.',
      '--',
      'That evening you tell Zange the school is shut. She sits on her chair and holds the edge of the seat with both hands.',
      'zange: Then the girls go where?',
      'player: Proper schools. With their names on.',
      'zange: And me?',
      'player: You come with me.',
      'On the way back you take her into a phone shop and tell her to pick one. She takes twenty minutes and picks the cheapest, a gray one, and holds the box in both hands the whole way home.',
      'That night your keitai buzzes. One word, no capital, the first mail Zange has ever sent anybody:',
      '~ “könig”',
      'You read it a few times. Then you write back, which you almost never do: “Sleep.”',
      { do: { flags: { schoolExposed: true, zRehab: 6, zWithKonig: true, zKeitai: true }, m: { hBeowulf: -40, hGeriat: -15, hSchulz: 4, hLinder: 2 }, bond: { zange: 8 }, queue: { id: 'konig.zange.director', in: 1 } } },
      { text: 'Zange has a keitai now. She’ll mail you, and some evenings she’ll ask to see you.', style: 'sys' },
    ],
  },
];

// ───────────────────────── rehab: a normal kid ─────────────────────────
// Each once scene waits for the one before, so she learns the name first and keeps it.

const R_LIFE_SCENES = [
  {
    id: 'konig.zange.n.shoes', pool: 'social:zange', priority: 50, once: true,
    when: R_LIFE,
    title: 'LIGHT SHOES',
    beats: [
      { if: JAPAN,
        then: ['You take Zange to the sports shop by Fuchū station and buy her a pair of running shoes with nothing in the soles. No plates. They weigh almost nothing.'],
        else: ['You drive Zange into Munich and buy her a pair of running shoes with nothing in the soles. No plates. They weigh almost nothing.'] },
      'You hate light shoes. You’ve hated them since you were four. You carry the box to the counter at arm’s length.',
      'zange: No steel?',
      'player: No steel.',
      'zange: Then nobody hear me come.',
      'player: Nobody needs to.',
      'She puts them on in the shop and walks to the end of the aisle, and her face goes strange, and she walks back.',
      'zange: I can’t hear my feet. Head of… König. König, I can’t hear my feet!',
      'She stops dead. She heard it too.',
      'player: Say it again.',
      'zange: …König.',
      'player: Good. Now walk.',
      'She walks up and down that aisle for twenty minutes while the boy at the counter watches her, and you pay.',
      'She asks before she puts her boots in the bin outside the shop, and you say yes.',
      { do: { bond: { zange: 5 }, m: { stress: -4, worth: 1 } } },
    ],
  },
  {
    id: 'konig.zange.n.chess', pool: 'social:zange', priority: 48, once: true,
    when: { all: [R_LIFE, after('konig.zange.n.shoes')] },
    title: 'TOUCH-MOVE',
    beats: [
      'You set the board up on the floor of Zange’s room, because she has a chair now but no table.',
      'player: Pawns go forward. Bishops go corner to corner. The knight, the little Umamusume, goes like this.',
      'You show her every piece once. She doesn’t ask to see them again. She looks at the board for a long time with her hands flat on her knees.',
      'Six moves in, she reaches for her bishop, touches it, and freezes.',
      'zange: Wrong one.',
      'player: You touched it. You have to move it. Touch-move. It’s a rule.',
      'zange: But is a bad move.',
      'player: Yes.',
      'zange: And still I must?',
      'player: It’s a rule.',
      'She sits with two fingers on the bishop for four minutes, breathing through her nose, looking for anywhere it can go that isn’t terrible. There isn’t anywhere.',
      'player: …It’s a friendly game. Take it back.',
      'zange: You say rule.',
      'player: I know what I said.',
      'You’ve never once let anybody take back a move. Your mother didn’t let you, and her mother didn’t let her. You don’t know why you just did.',
      'Zange doesn’t take it back. She moves the bishop where it has to go, and loses it, and loses the game eleven moves later, very carefully, following every rule.',
      'player: Again.',
      { do: { bond: { zange: 4 }, stats: { intelligence: 3 }, m: { stress: -4 } } },
    ],
  },
  {
    id: 'konig.zange.n.coffee', pool: 'social:zange', priority: 47, once: true,
    when: { all: [R_LIFE, after('konig.zange.n.chess')] },
    title: 'THE ROASTER',
    beats: [
      'You roast your own coffee in a pan by the window. The coffee in the cafeteria is undrinkable, and you’ve told the kitchen so in writing.',
      'Zange watches the beans go from green to brown to black, sitting on her heels, not blinking.',
      'zange: Is burning.',
      'player: It’s roasting.',
      'zange: Is burning a little.',
      'player: …It’s roasting a little too long.',
      'You grind it and make two cups, and give her one. She’s never had coffee. She drinks the whole thing in one go while it’s still too hot, and her eyes water.',
      'player: Do you like it?',
      'zange: You make it.',
      'player: That’s not what I asked.',
      'She thinks about it for a long time, holding the empty cup.',
      'zange: …No. Is horrible. Is like dirt, with fire.',
      'It’s the first time she’s told you no about anything, and she looks terrified, waiting to see what happens to her.',
      'Nothing happens to her. You drink the rest of the pot yourself.',
      { do: { bond: { zange: 3 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.zange.n.caviar', pool: 'social:zange', priority: 46, once: true,
    when: { all: [R_LIFE, JAPAN, { met: 'caviar' }, after('konig.zange.n.shoes')] },
    title: 'NINE O’CLOCK', sub: 'The lobby payphone',
    beats: [
      'Caviar calls her parents at nine every night from the payphone in the lobby, cross-legged on the bench with the cord round her wrist. Tonight Zange is on the bench next to her doing her kanji homework when it starts.',
      'caviar: Mum, I’m holding the phone out, sorry, there’s somebody here… Her name’s Zange. She’s König’s… she lives down the hall.',
      'Caviar’s mum says hello to Zange, loud enough to carry across the whole lobby, all the way from Victoria.',
      'Zange gets up off the bench and stands at attention in front of the phone with her hands behind her back.',
      'zange: Good evening. Mother of Caviar.',
      'There’s a little silence on the line, and then Caviar’s mum laughs and asks her what she had for dinner. Zange tells her. All of it, in order, with the prices.',
      'caviar: She wants to know if you’re eating enough, Zange. She asks everybody that. Sorry.',
      'zange: I eat when I am hungry. Is rule number one.',
      'You’re on the stairs with your back to all of it, pretending to read the notice board.',
      'When Caviar hangs up, Zange asks if she can come back at nine tomorrow. Caviar says yes before you can say anything.',
      { do: { bond: { zange: 2, caviar: 2 } } },
    ],
  },
  {
    id: 'konig.zange.n.race', pool: 'social:zange', priority: 45, once: false, cooldown: 8,
    when: { all: [R_LIFE, after('konig.zange.n.chess'), { notFlag: 'zSentRacing' }] },
    title: 'HER OWN NAME',
    beats: [
      'zange: König. Can I race?',
      'She asks it at breakfast out of nowhere, with her chopsticks held very still.',
      'player: You can already race. You’re faster than half the Program.',
      'zange: No. Can I race for me? With my name on the card. Not an order. Not for the house. Only to see where I finish.',
      { prompt: 'Can she?', choice: [
        { text: '“Yes.”', hint: 'Zange races now and then, on the world board.', then: [
          'player: Yes. I’ll tell Linder.',
          'zange: Thank you. Thank you.',
          'She finishes her rice and goes back for seconds without asking anybody.',
          { do: { flags: { zSentRacing: true }, bond: { zange: 4 } } },
        ] },
        { text: '“Not yet.”', then: [
          'player: Not yet.',
          'zange: Okay. I ask again later.',
        ] },
      ] },
    ],
  },
  {
    id: 'konig.zange.n.daily', pool: 'social:zange', priority: 20, once: false, cooldown: 2,
    when: { all: [R_LIFE, JAPAN, after('konig.zange.n.shoes')] },
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange shows you her kanji test. Sixty-one percent. She’s written König at the top in katakana, next to her own name, and you’re not sure that’s allowed.'],
        ['Zange plays Caviar at chess. Caviar says sorry every time she takes a piece. Zange says sorry every time she loses one. You leave them to it.'],
        ['zange: König. You sleep with the fan on in December?', 'player: Yes.', 'zange: Why?', 'player: Because I like it.', 'zange: Okay. That is a good reason.'],
        ['Zange mails you a photo from the konbini: two kinds of melon bread side by side, and the word “which”. You mail back “left”. She buys both.'],
        ['Zange has a second chair in her room now, for you, and she’s very firm about it.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.zange.p.school', pool: 'social:zange', priority: 49, once: true,
    when: { all: [R_LIFE, BAVARIA] },
    title: 'THE SMALL SCHOOL', sub: 'Behind the old indoor track',
    beats: [
      'Zange asks to see the school. She asks at breakfast in your first week home, with her spoon put down, which means it’s serious.',
      'House Schulz has had the keys since the session. Walburga brings them to you herself, and doesn’t ask what for.',
      'It’s a low building behind the old indoor track with whitewashed windows and no name on the door. Inside it smells of floor polish and cold.',
      'Forty beds, and nobody in them. The sheets are still on, and somebody has left the folded uniforms at the foot of each one, white, with cream-blue sleeves.',
      'Zange walks straight to the third bed from the window. She doesn’t have to count.',
      'She stands there for a while. Then she picks the uniform up off the end of the bed and holds it against herself. It’s much too small.',
      'zange: I was little. König, I was so little.',
      'You don’t know what to say to that, so you don’t say anything. You stand next to her until she puts it down.',
      'She folds it again with sharp corners, the way they taught her, puts it back where it was, and walks out first.',
      { do: { bond: { zange: 5 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.zange.p.daily', pool: 'social:zange', priority: 20, once: false, cooldown: 2,
    when: { all: [R_LIFE, BAVARIA] },
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange runs with you at dawn in her light shoes. The squires’ boots ring on the stone all round her, and she goes through the middle of them without a sound.'],
        ['Walburga Schulz has given Zange Saturdays in the kitchens, because Zange asked her for a job. She peels four hundred potatoes and asks if there are any more.'],
        ['zange: König. The bells. I don’t get up for them anymore.', 'player: Good.', 'zange: I wake up for them. But I don’t get up.'],
        ['You lose to Zange at chess. It takes her three hours, and she apologizes for it all the way through dinner.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
];

// ───────────────────────── the leash ─────────────────────────

const L_LIFE_SCENES = [
  {
    id: 'konig.zange.l.shadow', pool: 'social:zange', priority: 50, once: true,
    when: { all: [L_LIFE, JAPAN] },
    title: 'TWO STEPS BEHIND',
    beats: [
      'Zange goes where you go now, two steps behind and one to the left, exactly. She follows you to the track and the cafeteria, and to the door of the bathhouse, where she waits outside.',
      'At night she doesn’t use the linen room. She sleeps on the floor of the corridor outside 216, across the door, with her boots on.',
      'At two in the morning Caviar gets up to go to the bathroom, opens the door, and nearly steps on her.',
      'caviar: Oh! Oh, goddesses. S-sorry! I didn’t… König? König, there’s a girl on the floor.',
      'player: I know.',
      'caviar: She’s just lying there. With her eyes open.',
      'zange: (from the floor) Good evening.',
      'Caviar shuts the door again very slowly and gets back into bed, and doesn’t go to the bathroom until morning.',
      'caviar: Is she going to be there every night?',
      'player: Yes.',
      'caviar: …Okay. Sorry. Okay.',
      'She leaves her lamp on, and you leave the fan on, and you lie there knowing Zange is on the other side of the door until you fall asleep.',
      { do: { bond: { caviar: -2 }, m: { stress: 2 } } },
    ],
  },
  {
    id: 'konig.zange.p.stairs', pool: 'social:zange', priority: 50, once: true,
    when: { all: [L_LIFE, BAVARIA] },
    title: 'THE TOP OF THE STAIRS', sub: 'The Institute',
    beats: [
      'At the Institute Zange doesn’t use the room Walburga made up for her. She sleeps on the stone outside your door on the top floor, at the head of the east stairs, with her boots on.',
      'Two floors and forty-one steps below her is the spot where you found your sister.',
      'If she thinks about that, she doesn’t show it. She lies across your door every night with her eyes open, listening to the house.',
      'The squires use the west stairs now, all of them, even the ones whose rooms are on the east side. Nobody told them to.',
      'player: You can sleep in a bed. There’s one made up.',
      'zange: Here is better. Nobody come up these stairs past me.',
      'You step over her and go to bed.',
      { do: { m: { stress: 2 } } },
    ],
  },
  {
    id: 'konig.zange.l.notebook', pool: 'social:zange', priority: 48, once: true,
    when: L_LIFE,
    title: 'THE NOTEBOOK',
    beats: [
      'Zange has a notebook. She’s been sitting in the stand at every open workout in a cap, writing.',
      'She holds it out to you with both hands, the way squires hand in a report.',
      'zange: For you. Man O’ War go too fast in the first 600 when somebody is watching her. Every time. Black Caviar look behind her at the 400. And Venus Paques, on the TV, she smile at the gate, and she lose one step coming out. Every race.',
      'You flip through it. Splits for half the academy, in pencil, in her careful hand. Most of them are right.',
      { choice: [
        { text: 'Keep it.', do: { stats: { intelligence: 8 }, m: { worth: -1 } }, then: [
          'You put it in your desk drawer. You read it in bed that night with the fan going, all of it, twice.',
        ] },
        { text: 'Tell her to stop watching them.', do: { bond: { zange: -2 } }, then: [
          'player: Stop it. Watch the track, not them.',
          'zange: Yes, Head of Estate.',
          'She puts the notebook away and never writes in it again. She still sits in the stand at every workout, though, in the same cap, with her hands empty, watching.',
        ] },
      ] },
    ],
  },
  {
    id: 'konig.zange.l.race', pool: 'social:zange', priority: 47, once: true,
    when: { all: [L_LIFE, { notFlag: 'zSentRacing' }] },
    title: 'ENTERED',
    beats: [
      'Zange trains when you train. She does every rep you do in the next lane, and finishes each one exactly half a length behind you. She’s doing it on purpose.',
      'player: Go past me.',
      'zange: No. Is your lane.',
      'She could, though. Linder has her splits. She’s faster than half the girls in the Program, and nobody has ever entered her in a race she was allowed to try to win.',
      { choice: [
        { text: 'Enter her in races. Tell her to run.', hint: 'Zange races now and then, on the world board.', then: [
          'player: You’re going to race. Real races, with your name on the card.',
          'zange: For the order?',
          'player: No order. You run. You finish where you finish.',
          'zange: Only run?',
          'player: Only run.',
          'She frowns about it for the rest of the session.',
          { do: { flags: { zSentRacing: true } } },
        ] },
        { text: 'Keep her off the track.', then: [
          'player: Never mind. Keep your lane.',
          'zange: Yes.',
        ] },
      ] },
    ],
  },
  {
    id: 'konig.zange.l.daily', pool: 'social:zange', priority: 20, once: false, cooldown: 2,
    when: L_LIFE,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange brings your coffee at five, black, from your own beans, made exactly the way you make it. You never showed her. She watched you do it.'],
        ['zange: Man O’ War is loud at you in the cafeteria today.', 'player: She’s always loud.', 'zange: You want I watch her?', 'player: No.', 'zange: Okay.'],
        ['When anybody raises their voice at you, Zange is standing next to you before they’ve finished the sentence, hands behind her back, saying nothing. They lower their voice. You’ve never once told her to do it.'],
        ['zange: You win today. I am proud.', 'player: Don’t be proud of me. It isn’t your job.', 'zange: What is my job?', 'You don’t answer. She waits for one the whole way back.'],
        ['Zange stands behind your chair while you eat, every meal, until you tell her to sit. Then she sits and eats exactly as fast as you do, and stops when you stop.'],
      ] },
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    // Heinrich bills her for the leash (PLAN §1, 73). The drain is committee.js treasuryMonth.
    id: 'konig.zange.l.invoice', trigger: 'turn', priority: 55,
    when: { all: [L_LIFE, { flag: 'head' }, { notFlag: 'leashUnpaid' }, since(4)] },
    title: 'THE INVOICE', sub: 'House Beowulf',
    beats: [
      'A letter comes from House Beowulf, on the Institute’s heavy paper. Heinrich Beowulf has never written to you before.',
      '~ “For the upkeep of one runner of the satellite program, now in the keeping of the Head of Estate: €25,000 a month, drawn on the House Treasury, as arranged.”',
      'Nobody arranged anything with you. The treasury has paid it twice already.',
      'Under the type, in fountain pen:',
      '~ “She is one of our better ones. Keep her sharp. H. B.”',
      'Zange is standing behind your chair, the way she always is.',
      'zange: Is from the school?',
      'player: It’s a bill. For you.',
      'zange: I cost money?',
      'zange: I can eat less. One time a day, like before. Then is cheaper.',
      'player: Be quiet.',
      { prompt: 'The invoice:', choice: [
        { text: 'Pay it.', hint: 'The treasury keeps paying every month. House Beowulf stays pleased.', then: [
          'You sign the standing order and fax it back to Bavaria the same evening.',
          'zange: Now I am paid for.',
          { do: { m: { hBeowulf: 3 } } },
        ] },
        { text: 'Stop paying.', hint: 'The money stops. House Beowulf turns cold.', then: [
          'You write “No.” across the bottom, under his pen, and fax it back.',
          'zange: Then I am… whose?',
          'player: Mine. I don’t pay rent on things that are mine.',
          'He doesn’t write again.',
          { do: { flags: { leashUnpaid: true }, m: { hBeowulf: -12 } } },
        ] },
      ] },
    ],
  },
  {
    // The sic, from Socialize.
    id: 'konig.zange.l.order', pool: 'social:zange', priority: 45, once: false, cooldown: 4, chance: 0.5,
    when: { all: [L_LIFE, { notFlag: 'zTarget' }, { fn: (ctx) => anyTarget(ctx.game) }] },
    title: 'SAY A NAME',
    beats: (ctx) => orderBeats(ctx, [
      'Zange is standing by your door when you come in. She’s been waiting for you.',
      'zange: Head of Estate. Somebody is in your way. I see it on your face when you come back from the track.',
    ]),
  },
  {
    // The sic, after a race she lost to one of them.
    id: 'konig.zange.l.tunnel', trigger: 'race_after', priority: 20, once: false, cooldown: 6, chance: 0.5,
    when: { all: [L_LIFE, { notFlag: 'zTarget' }, { lastRace: { won: false } }, { fn: (ctx) => {
      const r = ctx.lastRace;
      return !!r && TARGETS.some((id) => canHit(ctx.game, id) && (r.cast?.[id] ?? 99) < r.place);
    } }] },
    title: 'THE TUNNEL',
    beats: (ctx) => {
      const g = ctx.game;
      const r = ctx.lastRace;
      const ahead = TARGETS.filter((id) => canHit(g, id) && (r.cast?.[id] ?? 99) < r.place).sort((a, b) => r.cast[a] - r.cast[b]);
      const who = g.name(ahead[0]);
      return orderBeats(ctx, [
        `Zange is waiting at the top of the tunnel when you come off the track, in plain clothes, with her hands behind her back, watching ${who} walk past to the presentation.`,
        'zange: That one?',
      ]);
    },
  },
];

// ───────────────────────── the hit ─────────────────────────

function hitBeats(ctx) {
  const g = ctx.game;
  const id = g.state.flags.zTarget;
  if (!id) return ['Zange polishes her boots, and waits.'];
  const name = g.name(id);
  const scene = {
    manowar: [
      'Man O’ War’s next race is a G2 at Tokyo on a Sunday. You watch from the stand, at the far end, where nobody from the Program sits.',
      'She goes to the front the loud way, waving at the crowd on the first turn. On the far turn a runner in white and cream-blue comes across from the outside and takes her legs.',
      'itsuki: Man O’ War is down! Oh, she’s down hard, Yuki!',
      'She’s up before the medics get to her, screaming at the girl in white, and then her leg won’t hold her and she sits down on the turf, still screaming. It takes four of them to carry her off.',
      '--',
      'A broken hip. Three years, minimum. The American papers run it for a week.',
    ],
    caviar: [
      'Caviar’s race is a sprint at Nakayama. You don’t go. You watch it on the TV in the common room, standing at the back.',
      'She’s clear at the 400, the way she always is, and a runner in white and cream-blue comes out of the pack straight at her.',
      'itsuki: Black Caviar is down! The unbeaten one, Yuki, she’s down..!',
      'Her mum is in the stand. She flew in from Victoria for this one. The camera finds her, and stays on her too long.',
      '--',
      'A shattered bone in her foot. Three years. That night her bed in 216 is empty.',
    ],
    khan: [
      'Khan’s race. You watch it on the TV in the common room.',
      'She’s at the back, singing, the way she always is, and a runner in white and cream-blue drops back beside her at the 1000 and puts her into the rail.',
      'itsuki: Agnes Khan is down!',
      'When the camera finds her she’s on her back on the turf, shouting at the sky, and two medics are trying to hold her still.',
      '--',
      'Torn ligaments in her knee. Three years. She tells the papers the goddesses will see the girl in white skinned and hung up to dry, and they print it.',
    ],
    flight: [
      'Flight’s race. You watch it from the stand.',
      'A runner in white and cream-blue drifts across the field on the turn, slowly, right into Flight’s path.',
      'Flight goes down and lies on her side holding her ankle with both hands, swearing at it.',
      '--',
      'A crushed ankle. Three years. She’s in a cast to the knee by Monday.',
    ],
    flora: [
      'Flora’s race. You watch it on the TV in the common room.',
      'She’s running the best race you’ve seen her run, out wide on her own, and a runner in white and cream-blue comes up behind her and takes her legs.',
      'itsuki: Agnes Flora is down!',
      '--',
      'Her back. Three years, maybe longer. Flight sleeps in the chair by her bed for a week and won’t go home.',
    ],
    venus: [
      'Venus’s next race is in France, a prep race at Longchamp. You watch it on the satellite channel, on your own.',
      'She waves to the stand on the walk to the gate, with both arms, the way she does everywhere. She waves to the girl in white and cream-blue in the next gate, too.',
      'On the far turn the girl in white puts her through the rail.',
      'The French commentator says her name twice, and then nothing at all.',
      '--',
      'Both ankles. Three years. The French papers put a photo of the girl’s silks on their front pages, beside a photo of the Königsstätten crest.',
    ],
  }[id] || [
    `${name}’s race. You watch it on the TV.`,
    'On the far turn a runner in white and cream-blue comes up on her outside, and then she’s down, and she doesn’t get up.',
    `itsuki: ${name} is down!`,
    '--',
    `${name} won’t race for three years.`,
  ];
  const back = id === 'venus' ? [
    'Zange stays where she is, on the turf, with her hands behind her back until the stewards get to her, and when they ask who sent her, she says nobody did.',
    'The French police hold her for nine days. Then a lawyer nobody in the house admits to hiring flies to Paris, and Zange comes home with one bag and stands at your door, waiting to be told well done.',
    'You don’t say it. She stands there until you shut the door.',
    'The next morning the French embassy in Berlin telephones the Institute and asks to speak to the Head of Estate.',
  ] : [
    'Zange stays where she is, on the turf, with her hands behind her back until the stewards get to her, and when they ask who sent her, she says nobody did.',
    'margarethe: (on the phone, at midnight) Don’t say a word. To anybody. I’ll have her back to you by Tuesday.',
    'She does. On Tuesday Zange comes back with one bag and no charges, and stands at your door, waiting to be told well done.',
    'You don’t say it. She stands there until you shut the door.',
  ];
  return [
    ...scene,
    ...back,
    { do: { fn: sideline(id), m: { hBeowulf: 5, hFritz: -6, worth: -3 }, castStress: { [id]: 40 }, castMood: { [id]: -2 }, flags: { zTarget: false } } },
  ];
}

const HIT = { id: 'konig.zange.hit', once: false, priority: 90, title: 'THE ORDER', beats: hitBeats };

// ───────────────────────── both lives ─────────────────────────

const CROSS = [
  {
    // Linder and the girl who threw Lüft into the rail.
    id: 'konig.zange.x.linder', pool: 'social:linder', priority: 60, once: true,
    when: { all: [LIVES, JAPAN] },
    title: 'THE NEXT LANE', sub: 'Tracen · the outer track',
    beats: [
      'Linder watches Zange run the 1600 in the lane next to yours with his stopwatch going and nothing on his face at all.',
      'linder: She threw your sister into the rail.',
      'player: Yes.',
      'linder: And now she trains with us.',
      'player: Yes.',
      'He looks at the stopwatch, writes the time down, and looks at it again.',
      'linder: She drops her left shoulder in the turn. Somebody taught her to do it on purpose, to lean on whoever is inside her. It costs her two tenths.',
      'player: Can you fix it?',
      'linder: I can. I would prefer not to be thanked for it.',
      'He walks down to the rail and calls her over, and shows her where her shoulder should go with two fingers on her collarbone, and doesn’t look at her face once.',
      { do: { bond: { linder: 2, zange: 2 } } },
    ],
  },
];

// ───────────────────────── her invitations (rehab: the keitai) ─────────────────────────

const OUTINGS = [
  {
    id: 'konig.zange.i.shop', pool: 'invite:zange:shop', priority: 20, once: true,
    title: 'HER MONEY',
    beats: [
      { if: JAPAN,
        then: ['Zange has seven hundred yen in coins in her fist, and she’s been counting it since the dorm. At the konbini counter she puts the coins down one at a time and counts out loud in German, then in Japanese, then loses her place and starts again.'],
        else: ['Zange has four euros in coins in her fist, and she’s been counting them all the way down the hill. At Frau Pichler’s kiosk she puts them down one at a time and counts out loud in German, then in Japanese, then loses her place and starts again.'] },
      'zange: Tonight I pay. Is my money.',
      'The man behind you in the queue sighs. You turn round and look at him until he stops.',
      'She gets it right on the third go, and hands you a can of sweet milky coffee with both hands, the worst kind there is.',
      'zange: For you.',
      'You drink the whole thing. On the way back she counts her change again, out loud, and it’s right.',
      { do: { bond: { zange: 3 }, m: { stress: -4 } } },
    ],
  },
  {
    id: 'konig.zange.i.shop2', pool: 'invite:zange:shop', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange pays for both of you at the counter, counting out loud, and only loses her place once.'],
        ['Zange buys you the same thing she buys herself every time. Tonight it’s a pudding. She watches you eat it to see if you like it as much as she does.'],
        ['Zange spends twenty minutes choosing between two drinks, buys both, and gives you the one she didn’t like.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.zange.i.chess', pool: 'invite:zange:chess', priority: 20, once: true,
    title: 'WHITE IS YOU',
    beats: [
      'Zange has the board set up on the floor when you get there, white on your side, every piece in the exact middle of its square.',
      'She plays the opening you showed her move for move. Then she plays one of her own.',
      'It’s a bad move. You take her knight for it. She doesn’t look up at you to check it was allowed.',
      { do: { bond: { zange: 3 }, stats: { intelligence: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.zange.i.chess2', pool: 'invite:zange:chess', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Two games. She loses both, and writes down every move of the second one so she can lose it differently next time.'],
        ['Zange takes your queen with a pawn and has to sit on her hands to stop herself apologizing. You lose the game an hour later.'],
        ['Zange sets up the board, then sits and tells you about her day for forty minutes, and you never move a piece.'],
      ] },
      { do: { bond: { zange: 2 }, stats: { intelligence: 1 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.zange.i.snow', pool: 'invite:zange:snow', priority: 20, once: true,
    title: 'SNOW', sub: 'The yard',
    beats: [
      'It’s snowing over the yard. Zange is standing in the middle of it in her light shoes, which are soaked through, looking up.',
      'zange: At the school, in snow, we run. Always run. Nobody stand and look.',
      'player: Then look.',
      'She looks. She stands there with the snow landing on her ears, and they twitch every time.',
      'You stand there with her until it’s dark.',
      { do: { bond: { zange: 3 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'konig.zange.i.snow2', pool: 'invite:zange:snow', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange builds a snow squire by the yard wall, standing to attention with two twigs behind its back. She asks if it’s allowed. You tell her it’s very good.'],
        ['Zange lies down in the snow and makes an angel, very carefully, and then waits for you to make one next to it. You don’t. She waits until you do.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
];

// ───────────────────────── words for her life ─────────────────────────

const CAST_LIFE = {
  zange: {
    // Only with her keitai (zKeitai: the rehab route).
    invites: [
      { kind: 'shop', when: JAPAN, text: 'Your keitai buzzes. Zange: “konbini? I have 700 yen. I buy you one also”' },
      { kind: 'shop', when: BAVARIA, text: 'Your phone buzzes. Zange: “Frau Pichler has new chocolate. She keep two for us”' },
      { kind: 'chess', text: 'Zange: “I set up the board. White is you”' },
      { kind: 'snow', when: { all: [BAVARIA, { month: [11, 12, 1, 2, 3] }] }, weight: 20, text: 'Zange: “snow”' },
    ],
    mail: [
      { id: 'kz_morning', text: 'good morning König', cooldown: 20 },
      { id: 'kz_rule', once: true, text: ['rule 1', 'I am hungry. so I eat'] },
      { id: 'kz_empty', once: true, text: [' ', 'sorry. that one is empty. I press the wrong'] },
      { id: 'kz_fan', cooldown: 16, text: 'is your fan on' },
      { id: 'kz_won', when: { lastRace: { won: true, recent: 2 } }, weight: 30, cooldown: 4, text: 'You win. I watch in the hall. A girl say who is that. I say König' },
      { id: 'kz_lost', when: { lastRace: { placeGte: 2, recent: 2 } }, weight: 25, cooldown: 4, text: 'It is ok. You are still König' },
      { id: 'kz_coffee', when: after('konig.zange.n.coffee'), once: true, text: 'I try the coffee again. Still dirt' },
      { id: 'kz_shoulder', when: { flag: 'zSentRacing' }, once: true, text: 'Linder say my shoulder is better. 2 tenths' },
      { id: 'kz_bells', when: BAVARIA, cooldown: 16, text: 'two bells. I am still in bed. this is allowed?' },
      { id: 'kz_kanji', when: JAPAN, cooldown: 20, text: ['I learn the kanji for king', 'is very easy. I think you are more difficult'] },
    ],
    goals: [
      { text: 'Learn forty kanji.', when: JAPAN },
      { text: 'Win a race without touching anybody.', when: { flag: 'zSentRacing' } },
      { text: 'Beat König at chess once.', when: REHAB },
      { text: 'Stand where König can see her.', when: LEASH },
    ],
    lines: {
      see: {
        _: ['Zange followed {b} to the gym and carried her towel.'],
        caviar: ['Zange sat on Caviar’s floor at nine while she called home, and said good evening to her mum.'],
        linder: ['Linder kept Zange behind after training to work on her left shoulder.'],
        manowar: ['Man O’ War spent all of lunch trying to make Zange laugh, and got her to once.'],
      },
      train: ['Zange ran the outer track until the lights went off.'],
      rest: ['Zange slept in, and told four different people about it.'],
      out: ['Zange went to the shop on her own and came back with the right change.'],
    },
  },
};

const CHATTER = {
  zange: [
    { when: L_LIFE, text: 'Zange stands behind your chair the whole time, and doesn’t say anything unless you ask her something.' },
    { when: L_LIFE, text: 'Zange asks if you want her to watch anybody this week. You say no. She says okay.' },
    { when: R_LIFE, text: 'Zange tells you about her day in order, from when she woke up to now, and asks if she left anything out.' },
    { when: R_LIFE, text: 'You play Zange at chess. She loses twice, and asks for a third.' },
  ],
};

const GIFT_LINES = {
  zange: {
    love: ['Zange holds it in both hands and doesn’t put it down for the rest of the evening.'],
    like: ['zange: For me? …Thank you. Thank you.'],
    neutral: ['Zange thanks you, and puts it on her shelf in the exact middle.'],
    dislike: ['Zange thanks you twice, too fast, and puts it somewhere you can’t see it.'],
    repeat: ['zange: Another one? I still have the first. I keep it good.'],
  },
};

// König keeps a ledger, not a diary.
const DIARY = [
  { id: 'd.konig.zange.attack', priority: 50, once: true, tone: 'flat', when: { seen: 'konig.zange.attack' },
    text: 'Star Exchange Cup. Lüft into the rail, far turn. Girl in white, cream-blue sleeves, steel soles. No crest.' },
  { id: 'd.konig.zange.admit', priority: 50, once: true, tone: 'dark', when: { flag: 'zAdmitted' },
    text: 'The stairs. A child, sent from inside the house. Second floor.' },
  { id: 'd.konig.zange.broken', priority: 55, once: true, tone: 'dark', when: { flag: 'zRoute', eq: 'broken' },
    text: 'Room 6. Nothing to add.' },
  { id: 'd.konig.zange.session', priority: 50, once: true, tone: 'flat', when: { flag: 'schoolExposed' },
    text: 'Motion carried, six to one. Car 4. School shut.' },
  { id: 'd.konig.zange.shoes', priority: 40, once: true, tone: 'flat', when: after('konig.zange.n.shoes'),
    text: 'Running shoes, ¥9,800. She said my name.' },
  { id: 'd.konig.zange.sic', priority: 50, once: true, tone: 'dark', when: { fn: (ctx) => TARGETS.some((id) => ctx.game.state.flags[`sic_${id}`]) },
    text: 'Said a name. It was done by Tuesday.' },
];

export default {
  events: [ATTACK, HOSPITAL, ...SEARCH, ADMIT, BROKEN, DIRECTOR, ...REHAB_CHAIN, ...R_LIFE_SCENES, ...L_LIFE_SCENES, HIT, ...CROSS, ...OUTINGS],
  castLife: CAST_LIFE,
  chatter: CHATTER,
  giftLines: GIFT_LINES,
  diary: DIARY,
};
