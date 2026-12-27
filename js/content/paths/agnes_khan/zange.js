// Zange Fesse in Agnes Khan's career (docs/khan/BRIEF.md §6 H).
//
// Spring 2003: Eejee's light goes and sits on a girl in a pale jacket (seen1–3). Before the end of August
// you can climb up to Room 6 and talk to her, one try. Turned: no attack, and she's yours to look after.
// Failed or never tried: she rams Lüft at the Star Exchange Cup, and you never say you knew.
//
// Flags: zSeen · zTried · zWithKhan · dormD · zKeitai · zLearnedNo · zStairs ('told' | 'hid' | 'found') ·
// luftHurt · toldRaid 'zange'. Private: z_fed, z_later, z_flyer, z_rule, z_tune, z_noTried, z_late, z_wages,
// z_labels, z_church (Khan was expelled before she found her, so they both sleep at the church), z_rail (Lüft
// wouldn't take Khan's arm on the church steps).
//
// The romance can't start before she's learned that no is a word. It's hands and kisses, nothing more.
import { after, before, between, hurtNpc, addDrive, BOTH, COUPLE } from './mech.js';

const W = { flag: 'zWithKhan' };
const ALONE = { all: [{ notFlag: 'zWithKhan' }, { notFlag: 'zTried' }] };
const D = { all: [W, { any: [{ flag: 'dormD' }, { flag: 'z_church' }] }] }; // they live in one room, wherever it is
const CHURCH = { all: [W, { notFlag: 'dormD' }] };
const NO = { flag: 'zLearnedNo' };
const YET = { notFlag: 'zLearnedNo' };
const LOVE = { rstage: 'zange', gte: 3 };
const STEADY = { rstage: 'zange', gte: 4 };
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const JAPAN = { not: STEPPE };
const OATH_L = { flag: 'oath', eq: 'luft' };
const LUFT_LOVE = { rstage: 'luft', gte: 3 };
const SCHOOL = { phase: 'program' }; // `post` starts early if she's expelled
const OUT = { flag: 'expelled' };
const IN_D = { all: [{ flag: 'dormD' }, { notFlag: 'expelled' }, { not: { flag: 'kHome', in: ['church', 'steppe'] } }] }; // she and Zange share a room
const ROOMIES = { all: [{ notFlag: 'dormD' }, { phase: 'program' }] }; // still in 214
const HATED = { rivalry: 'luft', gte: 45 };
const FLORA = { all: [{ met: 'flora' }, { notFlag: 'flo_gone' }, { not: { flag: 'oath', eq: 'flora' } }] }; // still at Tracen, and still talking to you
const WINTER = { month: [11, 12, 1, 2] };
const SNOW = { month: [10, 11, 12, 1, 2, 3, 4] }; // on the steppe
const bz = (n) => ({ bond: 'zange', gte: n });

// Lüft's on her feet and racing (a break or another injury would keep her out of the cup).
const LUFT_RUNS = { fn: (ctx) => { const n = ctx.game.state.world?.npcs?.luft; return !!n && !n.ret && (n.hurtT ?? -1) <= ctx.game.state.world.t; } };
const CUP = 'star-exchange-cup';
const ENTERED = { fn: (ctx) => (ctx.game.state.career.entries || []).some((e) => e.raceId === CUP && e.year === ctx.game.state.time.year) };
const dropCup = (ctx) => {
  const s = ctx.game.state;
  s.career.entries = (s.career.entries || []).filter((e) => !(e.raceId === CUP && e.year === s.time.year));
};

// ───────────────────────── spring 2003: the girl in the pale jacket ─────────────────────────

const SEEN = [
  {
    id: 'khan.zange.seen1', trigger: 'turn', group: 'khanZange', priority: 72, chance: 0.5,
    title: 'THE FAR RAIL', sub: 'The outer track',
    when: { all: [between([2003, 4], [2003, 13]), ALONE] },
    beats: [
      { if: OUT, then: ['You’ve come in by the hole in the fence behind the outer track to do your laps, and Lüft’s on it too, running with cotton in her ears.'], else: ['You’re out on the track for your own laps, and Lüft’s on it too, running with cotton in her ears.'] },
      'Eejee isn’t with you. The light has gone all the way across the grass, and it’s sitting on the rail at the 1000-meter pole. They never go that far from you.',
      'eejee: ..!',
      'There’s a girl under it. She’s got a pale jacket on with the hood up, and her hands are behind her back.',
      'Whenever Lüft goes past, the hood turns and follows her. Then it turns back and waits for her to come around again.',
      { choice: [
        { text: '“You! In the hood! State your business!”', do: { stats: { charisma: 3 } }, then: [
          'Your voice carries. You learned to preach in the wind.',
          'luft: Goddesses, Khan! My fucking ears!',
          'You tell her you’re sorry, and when you look back at the pole, the girl’s gone.',
        ] },
        { text: 'Go across the grass to her.', eejee: 'byerley', words: ['Go and see.', 'Eejee found her.', 'Hurry.'], then: [
          'You cut straight across the infield, which isn’t allowed. She watches you come. When you’re close enough to see that she’s shivering, she climbs through the hedge and runs.',
          'Her feet ring when she runs. She’s got steel on them.',
        ] },
        { text: 'Keep running, and keep an eye on her.', do: { stats: { intelligence: 3 } }, then: [
          'You do two more laps. She doesn’t drink anything, or sit down, or lean on the rail. When you come around the third time, she’s gone.',
        ] },
      ] },
      'You go and look at the place where she stood. There are two prints in the wet sand, side by side, and the heels have gone in deep.',
      'Nobody at Tracen runs on steel except König, and these feet are smaller than yours.',
      'eejee: ..?',
      'They want you to find out who she is.',
      { if: HATED, then: [
        'Lüft goes past you on her last lap. She doesn’t ask what you’re looking at.',
      ], else: [
        'luft: Who were you looking for?',
        'player: A crow!',
      ] },
      { do: { flags: { zSeen: true }, stats: { speed: 2 } } },
    ],
  },
  {
    id: 'khan.zange.seen2', trigger: 'turn', group: 'khanZange', priority: 72, chance: 0.5,
    title: 'NINETY YEN', sub: 'The shop at Fuchū station',
    when: { all: [between([2003, 5], [2003, 14]), { seen: 'khan.zange.seen1' }, ALONE] },
    beats: [
      'You’ve gone into the station shop for mandarins, and Eejee’s gone straight to the bread.',
      'She’s standing in front of it in that same pale jacket. She’s got a melon bread in one hand and her money in the other, and she’s counting it. She counts it three times. It’s ninety yen.',
      'The melon bread is a hundred and five.',
      'She hums while she counts, the same few notes, over and over. Then she puts the bread back and lines it up with the edge of the shelf.',
      { choice: [
        { text: 'Buy it, and hold it out to her.', do: { m: { money: -105 }, flags: { z_fed: true } }, then: [
          'player: You! Eat this!',
          'Her heels come together, and they ring on the tiles. People look.',
          'zange: Yes.',
          'She eats it right there, standing up, in about six bites. She doesn’t take her eyes off you while she does it.',
          'player: Do you always do what people shout at you?!',
          'zange: Yes?',
          'She looks scared that it’s the wrong answer. She bows much too low, and then she’s out of the door.',
        ] },
        { text: '“Why are you watching Lüft?”', do: { stats: { charisma: 2 } }, then: [
          'zange: I not know her.',
          'player: I did not say that you know her! I said that you watch her!',
          'zange: Sorry.',
          'She says it to your shoes. There’s a door behind her, and she’s already found the handle with her hand.',
        ] },
        { text: 'Say nothing, and see where she goes.', do: { stats: { intelligence: 3 } }, then: [
          'You hide behind the magazines. She looks right at you through the gap, and you both act like she hasn’t.',
        ] },
      ] },
      'You go after her, past the rail yards and down to the river. She turns in at an old building with three floors and laundry hanging off all of them, and her boots ring on the outside stairs right to the top.',
      'The last window on the third floor stays dark.',
      'eejee: ..!',
      'They want you to go up. You’ve got training at seven, and you tell them so, and you go home. Eejee doesn’t come near you until Wednesday.',
      { do: { m: { heresy: 2 } } },
    ],
  },
  {
    id: 'khan.zange.seen3', trigger: 'turn', group: 'khanZange', priority: 72, chance: 0.6,
    title: 'THURSDAY AT SIX', sub: 'The building by the river',
    when: { all: [between([2003, 6], [2003, 14]), { seen: 'khan.zange.seen2' }, ALONE] },
    beats: [
      'You only came to look at the building again, because Eejee won’t leave it alone.',
      'There’s a green payphone at the bottom of the stairs. At five to six the girl comes down and stands in front of it with her heels together, and she looks at it.',
      'At six, it rings.',
      'zange: Fesse.',
      'That’s all she says. There’s a man on the other end, talking low and evenly in German. You’re behind the bins, and the only German you know is what Lüft calls people.',
      'zange: Ja. ...Ja. Ja.',
      'He hangs up first. She holds on to it for a while longer, and then she puts it back, wipes it clean with her sleeve, and goes up again.',
      { choice: [
        { text: 'Go up after her.', eejee: 'darley', words: ['Go up.', 'Be brave.', 'Third floor.'], then: [
          'The door at the end has a 6 on it, and it’s locked. There’s no light under it. You can hear that somebody’s standing right behind it and not breathing.',
          'player: I know your door now! I shall come back to it!',
          'zange: Okay.',
        ] },
        { text: 'Pick up the telephone.', do: { stats: { intelligence: 3 } }, then: [
          'It’s only the dial tone. The handle’s still warm, and it smells of boot polish.',
        ] },
        { text: 'Go home.', then: [
          'You go home. You’ve got mud on your knees from behind the bins.',
        ] },
      ] },
      { if: OUT, then: [
        'You’re late for dinner, and the priestess asks you where you’ve been. You tell her that you were praying outside, and she believes you. You’re always praying.',
      ], else: { if: { all: [{ not: HATED }, { notFlag: 'luftShutOut' }] }, then: [
        'You’re late for dinner. Lüft has saved you her pudding.',
        'luft: Where’ve you been?',
        'player: At church!',
        'She believes you. You’re always at church.',
      ], else: [
        'You’re late for dinner, and Hisame-sama asks you where you’ve been. You tell her that you were at church, and she believes you. You’re always at church.',
      ] } },
      { do: { m: { stress: 3 } } },
    ],
  },
];

// ───────────────────────── Room 6: one try ─────────────────────────

const TURNED = [
  'She says it like it’s good news. There were forty beds at her school, and hers was the third from the window. When a girl got sent out, the others stood up for her at breakfast.',
  'player: And after? When you have done it?',
  'zange: After? ...Nobody say there is after.',
  'So they told her that she was put on earth for one thing, and that it was going to hurt. You know about that. But you got the goddesses, and she got a man on the telephone.',
  'player: What do they call you, when they are not telephoning?',
  'zange: Zange. But they not call me.',
  'Down at the bottom of the stairs, it starts to ring.',
  'zange: Is six. I must.',
  { choice: [
    { text: '“Stay here.” Go down and answer it yourself.', do: { stats: { charisma: 4 }, flags: { z_answered: true } }, then: [
      'You take the stairs three at a time. There’s no hello. There’s only a man, waiting.',
      'player: Fesse is not coming! She belongs to the Three now! May your teeth go soft, and may your children be ugly!',
      'voice: Who is speaking, please?',
      'He isn’t angry. He sounds like he’s writing it down.',
      'player: Agnes Khan! With a K!',
      'He thanks you, and he hangs up. When you look up, Zange’s at the top of the stairs with both hands over her mouth.',
    ] },
    { text: '“Let it ring.”', do: { stats: { willpower: 4 } }, then: [
      'She holds on to the window frame, and she counts them under her breath. She gets to thirty-four.',
      'zange: It stop.',
      'player: Yes.',
      'zange: I not know it can stop.',
    ] },
  ] },
  'player: Now you will pack! You shall sleep by a stove tonight, and eat soup, and you will never lay a finger on Lüft!',
  'zange: Is order?',
  'player: Yes!',
  'Her shoulders come down. You’ve never seen anybody so relieved to be shouted at.',
  'It takes her a minute to pack, because it’s one bowl and one cup. You tell her to leave the boots, and she does. You’re out on the street before you notice that she’s barefoot.',
  'So you go back up and get them.',
  { do: { flags: { zWithKhan: true, zTried: true }, meet: ['zange'], bond: { zange: 24 }, m: { heresy: -8, gGodolphin: 4, stress: -6 }, queue: { id: 'khan.zange.where', in: 1 } } },
];

const FAILED = [
  'She goes out under your arm, and she’s got the boots in her hand before you’ve turned around. You get two fingers on her sleeve, and that’s all.',
  'You can hear her going down the outside stairs, barefoot, and then you can’t.',
  'You stay in Room 6 until it’s dark. At six the telephone rings for a long time.',
  '--',
  { if: OUT, then: [
    'You mean to tell Lüft. You wait for her outside the gates, and you practice it. There is a girl. She has a line drawn down your left side, and I have known about her since the spring.',
    'She comes out at seven with her earplugs in, looking at her feet. You could shout it. You let her walk past you.',
  ], else: { if: { flag: 'luftShutOut' }, then: [
    'You mean to tell Lüft. You stand outside her door, and you practice it. There is a girl. She has a line drawn down your left side, and I have known about her since the spring.',
    'You knock.',
    'luft: Don’t let her in.',
    'You go back to your room.',
  ], else: [
    'You mean to tell Lüft. You stand outside the bathroom while she’s brushing her teeth, and you practice it. There is a girl. She has a line drawn down your left side, and I have known about her since the spring.',
    'luft: What? Do you need to pee?',
    'player: Yes.',
  ] } },
  { do: { flags: { zTried: true }, m: { heresy: 6, stress: 8 } } },
];

const APPROACHES = { choice: [
  { text: 'Give her an order, like her house does.', hint: 'The easiest check.', eejee: 'byerley', words: ['Order her.', 'She’s waiting for it.', 'Say it like they do.'],
    check: { stat: 'charisma', dc: 325 },
    pass: [
      'You put your heels together, and you make your voice low and flat. You’ve heard König do it through the wall.',
      'player: Fesse. Sit.',
      'She sits. It’s so fast that it scares you.',
      'player: Report. What are you here for?',
      'zange: I watch the Duchess. Then telephone say when, and I run in to her on the turn, very hard, and we is both finish. Is the most honor.',
      ...TURNED,
    ],
    fail: [
      'You put your heels together, and you make your voice low and flat, like König’s.',
      'player: Fesse. Sit.',
      'She’s halfway to the floor when she stops.',
      'zange: You is not from the house.',
      'player: How dare you! I am extremely from the house!',
      'zange: They never shout.',
      ...FAILED,
    ] },
  { text: 'Tell her what the goddesses do to girls who hunt girls.', hint: 'A hard check.',
    check: { stat: 'charisma', dc: 365 },
    pass: [
      'player: The First Goddess hates a hunter! She shall peel you like a mandarin, and leave you on the road for the dogs!',
      'zange: Okay.',
      'player: Okay?! Does that not frighten you?!',
      'zange: Yes. Very.',
      'She’s crying. She doesn’t make any noise, and her hands stay behind her back, so it runs down her face and drips off her chin.',
      'player: Then tell me what you were sent for, and I shall ask Her to look the other way.',
      'zange: You can ask that?',
      'player: I see Her at night. I can ask Her anything.',
      'zange: I watch the Duchess. Then telephone say when, and I run in to her on the turn, and we is both finish. Is the most honor.',
      ...TURNED,
    ],
    fail: [
      'player: The First Goddess hates a hunter! She shall peel you like a mandarin, and leave you on the road for the dogs!',
      'zange: Okay.',
      'player: Okay?! Does that not frighten you?!',
      'zange: Yes. But they say this also, for if I talk.',
      ...FAILED,
    ] },
  ...[[{ flag: 'z_fed' }, 370, 'A hard check. She remembers the bread.'], [{ notFlag: 'z_fed' }, 410, 'The hardest check.']].map(([cond, dc, hint]) => ({
    text: 'Sit down on her floor, and feed her.', hint, if: cond,
    check: { stat: 'charisma', dc },
    pass: [
      'You sit down on the mats, and you take the mandarins out of your pockets.',
      'zange: I not have chair. Sorry.',
      'player: Sit.. No. Do you want to sit?',
      'She doesn’t seem to know. She sits down at last, a long way from you, and you roll her a mandarin. She holds it and waits.',
      'player: You can eat it.',
      'zange: Is wrong answer, if I not?',
      'player: No.',
      'She thinks about that for a good minute. Then she eats it, with the peel on.',
      'zange: I tell you, because of the orange. I watch the Duchess. Then telephone say when, and I run in to her on the turn, and we is both finish. Is the most honor.',
      ...TURNED,
    ],
    fail: [
      'You sit down on the mats, and you take the mandarins out of your pockets.',
      'zange: I not have chair. Sorry.',
      'You roll one over to her, and she eats it with the peel on. She eats all six as fast as you can roll them. You think that it’s going very well, and then you run out.',
      'zange: Thank you. Sorry.',
      ...FAILED,
    ],
  })),
] };

const INSIDE = [
  'Room 6 is at the end of the third floor. You bang on it with your fist.',
  'zange: Is nobody here. Sorry.',
  'It isn’t locked today.',
  'There’s a futon, folded so square that it looks ironed, one bowl, one cup, and a pair of boots with steel soles by the door. She’s got a telephone number written on the wall in marker.',
  'There’s a page from a racing paper on the floor. It’s Lüft, coming off a turn. Somebody’s taken a ruler and drawn a line down her left side.',
  'The girl has backed up against the window with her chin up. She’s shaking, and you don’t think she knows that it shows.',
  'zange: You is the loud one.',
  'player: I am Agnes Khan! And I know what you are here for!',
  'She looks past you, at the door. If she gets out of it, you won’t find her a second time.',
  APPROACHES,
];

const ROOM = [
  {
    id: 'khan.zange.room', trigger: 'turn', group: 'khanZange', priority: 74, once: false, cooldown: 2,
    title: 'ROOM 6', sub: 'The building by the river · Thursday',
    when: { all: [between([2003, 7], [2003, 14]), { seen: 'khan.zange.seen3' }, ALONE] },
    beats: [
      { if: { flag: 'z_later' }, then: [
        { random: [
          ['You’re at the bottom of the stairs again. You’ve told Hisame-sama that you’re at the dentist.'],
          ['You had a perfectly good afternoon planned, with a wrestling tape and a bag of buuz, and Eejee’s walked you back down to the river.'],
          ['It’s raining on the laundry. Nobody’s come out to take it in.'],
        ] },
        'Eejee’s light is already up on the third floor.',
      ], else: [
        'You’re at the bottom of the stairs by twenty past five, so that you’re there before the telephone. Eejee’s light is already up on the third floor.',
        'You’ve thought about what you’re going to say to her, and you’ve thought of three different things.',
      ] },
      { choice: [
        { text: 'Go up.', hint: 'One try. Charisma check.', then: INSIDE },
        { text: 'Not today.', hint: 'You can come back until late August.', do: { flags: { z_later: true }, m: { heresy: 2 } }, then: [
          { random: [
            ['You go home. You run four laps on the way, and it doesn’t help.'],
            ['You buy a melon bread at the station and leave it on the bottom step. You don’t know if it’s her who takes it.'],
            ['You stand there until the telephone rings, and then you leave.'],
          ] },
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.room.last', at: { calYear: 2003, turn: 15 }, priority: 74, group: 'khanZange',
    title: 'ROOM 6', sub: 'The building by the river · the last Thursday in August',
    when: { all: [{ flag: 'zSeen' }, ALONE] },
    beats: [
      'Eejee’s been in front of your face since you woke up. You tripped over your own drum this morning because you couldn’t see past them.',
      'They want you at the river, and they want it now, and they’re not going to let you eat until you go.',
      { if: { seen: 'khan.zange.seen2' }, then: [
        'You’re at the bottom of the stairs by twenty past five. The girl’s silks are hanging on the third floor to dry. They’re white, with cream-blue sleeves, and they’ve been pressed.',
      ], else: [
        'They take you past the rail yards, to an old building with laundry hanging off all three floors, and you’re at the bottom of the stairs by twenty past five.',
        'It’s the girl from the rail. You know the pale jacket. It’s hanging on the third floor to dry, next to some silks. They’re white, with cream-blue sleeves, and they’ve been pressed.',
      ] },
      { choice: [
        { text: 'Go up.', hint: 'One try. Charisma check.', then: INSIDE },
        { text: 'Go home.', hint: 'This is the last chance.', do: { m: { heresy: 6 }, bond: { eejee: -4 } }, then: [
          'You’re tired, and your knee hurts, and she’s only a girl with some washing. You go home.',
          'Eejee doesn’t come with you. When you look back from the bridge, the light’s still up there by the window.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.where', trigger: 'turn', group: 'khanZange', priority: 90,
    title: 'WHERE SHE SLEEPS', sub: 'The church in Fuchū',
    when: { all: [W, { notFlag: 'z_home' }] },
    beats: [
      { do: { flags: { z_home: true } }, silent: true },
      'Zange slept on the floor of the church, between the stove and the wall. The priestess gave her two blankets. In the morning they were both folded, and she was standing next to them.',
      'zange: Is you who say when I eat?',
      'player: No! Eat!',
      'She eats.',
      'priestess: She can stay here. There’s room by the stove. But she’s up at half past four, Khan, standing at attention in the dark, and I’m too old to walk in on that.',
      { if: OUT, then: [
        'That’s where you sleep. So now it’s the stove, and you, and the candle box, and Zange, and the coal.',
        'player: You take the warm side!',
        'zange: Which one is warm side?',
        'player: The one with me on it!',
        'She lies down on it, on her back, with her arms straight. She asks you if she can close her eyes.',
        { do: { flags: { z_church: true }, bond: { zange: 6 }, m: { stress: -3 } } },
      ], else: [
        'The Director has another idea.',
        'director: Aha! A runaway! No papers? How delightful! We’ll write her down as a cousin, dearie. The Agnes family has so many, no one’s ever counted!',
        'trainer: There’s a double free in Dormitory D. It’s the far side of the track, and the pipes bang. If her house comes looking, that’s my problem. I’ll sign it.',
        'It’s a double. They’re both looking at you.',
        { choice: [
          { text: 'Move into Dormitory D with her.', hint: 'You leave Room 214.', do: { flags: { dormD: true }, bond: { zange: 10, luft: -6 }, m: { stress: 4 } }, then: [
            'It takes four trips. You carry the statues last, one at a time, and Lüft holds the door for you.',
            { if: { any: [HATED, { flag: 'luftShutOut' }] }, then: [
              'luft: Thank fuck.',
            ], else: { if: { bond: 'luft', gte: 45 }, then: [
              'luft: So who’s gonna wake me up at five?',
              'player: You hate it when I wake you up at five!',
              'luft: Yeah. I do.',
            ], else: [
              'luft: Is it the drum? You don’t have to go because of the drum.',
              'player: It is not the drum! She has nobody!',
              'luft: Okay. Cool. That’s nice of you.',
            ] } },
            'Zange’s waiting in the hallway with your incense. Lüft looks at her, and her ears go up.',
            'luft: Have we met?',
            'zange: I not think so.',
            'luft: Her heart’s going like crazy, dude.',
            'player: She is shy!',
            'The new room has two beds and a window over the bins. Zange stands in the middle of it until you tell her which one’s hers.',
          ] },
          { text: 'Let her sleep at the church, and stay with Lüft.', hint: 'You keep Room 214.', do: { bond: { zange: -2, luft: 4 } }, then: [
            'Zange nods. She doesn’t ask you why. She asks how far it is from the stove to your window, and you don’t know, so she goes and counts it.',
            'zange: Is two thousand nine hundred and four.',
            'player: What if I am in the bath?!',
            'zange: Then I wait.',
          ] },
        ] },
      ] },
    ],
  },
];

// ───────────────────────── Early September 2003 ─────────────────────────

const SEPTEMBER = [
  {
    id: 'khan.zange.cup', at: { calYear: 2003, turn: 16 }, priority: 90, group: 'khanZange',
    title: 'THE STAR EXCHANGE CUP', sub: 'Nakayama Racecourse',
    when: { all: [W, LUFT_RUNS] },
    beats: [
      { if: ENTERED, then: [
        'You’re in it yourself this year. Zange’s come down to the paddock with you, and she’s holding your jacket over both arms, very carefully.',
        'zange: On the far turn, stay away from her outside.',
        'player: Whose outside?',
        'zange: The Duchess. Six hundred meters before the end. I measure it in May.',
        'player: What happens there?!',
        'zange: Me. But I am holding your jacket.',
        'You look at the jacket, and you look at her hands. She’s folded the sleeves in so that they won’t get wet.',
        'player: Then hold on to it.',
        'zange: Yes.',
      ], else: [
        'Zange asked you for these seats. She’s never asked you for anything before, so you paid for two, and they’re right up by the far turn.',
        'She’s standing. You’ve told her that she can sit.',
        'itsuki: And they’re off in the Star Exchange Cup! Zugzwang König goes straight to the front, Yuki, as always!',
        'Lüft’s in the middle of them in plain white, with a teal line at the collar. There’s nobody on her outside.',
        'zange: There.',
        'player: There what?',
        'zange: Six hundred meters before the end. I measure it in May. There I go.',
        'She points at it with her chin, because her hands are behind her back. Lüft leans into the turn, and she comes out of it. It takes about four seconds.',
        'zange: She is past.',
        'player: Yes.',
        'zange: What do I do now?',
        'player: You sit down, and I shall buy you a melon bread!',
        'She sits. Everybody else is standing up for the finish, so she can’t see a thing.',
      ] },
      { do: { bond: { zange: 6 }, m: { heresy: -5, stress: -5, gGodolphin: 2 } } },
    ],
  },

  // Nobody stopped her.
  {
    id: 'khan.zange.attack', at: { calYear: 2003, turn: 16 }, priority: 95, group: 'khanZange',
    title: 'THE FAR TURN', sub: 'Nakayama Racecourse · the Star Exchange Cup',
    when: { all: [{ notFlag: 'zWithKhan' }, LUFT_RUNS] },
    beats: [
      { if: ENTERED, then: [
        { do: { fn: dropCup }, silent: true },
        'Your left knee was hot this morning, and Hisame-sama told you to scratch. So you’re up in the stands by the far turn, and you’re in a filthy mood.',
      ], else: [
        'You’ve got a seat by the far turn, a bag of mandarins, and a flag that you sewed yourself.',
      ] },
      { if: OATH_L, then: [
        'Lüft’s down there in plain white, with a teal line at the collar. She’s yours. You’ve been at her since January, and she’s never looked this fast.',
      ], else: [
        'Lüft’s down there in plain white, with a teal line at the collar. She asked you to yell less this time, and you said that you’d think about it.',
      ] },
      'itsuki: And they’re off in the Star Exchange Cup! Zugzwang König goes straight to the front, Yuki, as always!',
      'They come down the back straight. You’re on your feet and you’re yelling, and the family in front of you has started to move their lunch.',
      'Eejee’s light is down on the track. It’s on a small girl in white, with cream-blue sleeves, three lengths behind Lüft.',
      { if: { flag: 'zTried' }, then: [
        'You know her. She said sorry to you in Room 6, and then she went out under your arm.',
      ], else: { if: { flag: 'zSeen' }, then: [
        { if: { seen: 'khan.zange.seen2' }, then: ['You know how she holds her arms. You watched her all spring. You know which window’s hers.'], else: ['You know how she holds her arms. You saw her by the rail in the spring. You know which window’s hers.'] },
      ], else: [
        'You’ve never seen those colors before.',
      ] } },
      'On the far turn, with six hundred meters to go, she comes up on Lüft’s outside. She isn’t looking at the post. She’s looking at Lüft’s ribs.',
      'Then she puts her shoulder into her at full speed.',
      'You can hear it from the stands. It’s one crack, and then Lüft.',
      'yuki: She’s down! Eureka Lüft is down on the far turn!',
      'itsuki: That was the runner on her outside. Yuki, that wasn’t a stumble.',
      'Lüft’s on her side with her arm under her the wrong way, and her legs are still trying to run. König is ten lengths in front. She doesn’t turn her head.',
      'The girl stands on the track with her hands behind her back, and she waits, like somebody’s going to come and tell her that she did it right. Then she walks off through a gap in the rail.',
      { choice: [
        { text: 'Go over the rail to Lüft.', do: { bond: { luft: 3 } }, then: [
          'You go over the rail. She’s got grass in her teeth, and she doesn’t know who you are.',
          'luft: Turn it off. Turn it off, turn it off.',
          'She means the crowd. You put your hands over her ears and keep them there until the medics move you.',
        ] },
        { text: 'Go after the girl.', do: { m: { energy: -10 } }, then: [
          'Behind the stands there are a couple of thousand people lining up for noodles. You push through them until your knee gives out. There’s no pale jacket, and no white sleeves.',
        ] },
        { text: 'Stay where you are.', do: { m: { stress: 6 } }, then: [
          'You stay in your seat. You’re still holding the flag up. A woman asks you to put it down, please, because her son can’t see the ambulance.',
        ] },
      ] },
      'They want to talk to everybody who was sitting by the turn.',
      { if: { flag: 'zSeen' }, then: [
        'guard: Miss? You were right on top of it. Did you know that girl?',
        'player: No.',
        'It comes out by itself. You don’t even shout it.',
      ], else: [
        'guard: Miss? You were right on top of it. Did you know that girl?',
        'player: No! Who is she?! Who does she belong to?!',
        'guard: There’s no crest on her. She isn’t on the list.',
      ] },
      'Down on the track they’re cutting Lüft out of her silks with scissors. They start at the collar.',
      { do: { fn: hurtNpc('luft', 8) }, silent: true },
      { do: { flags: { luftHurt: true }, m: { heresy: 10, stress: 14 }, lose: 'day', queue: { id: 'khan.zange.ward', in: 1 }, castMood: { luft: -12 }, castStress: { luft: 25 } } },
    ],
  },
  {
    id: 'khan.zange.ward', trigger: 'turn', group: 'khanZange', priority: 92,
    title: 'VISITING HOURS', sub: 'A hospital in Funabashi',
    when: { flag: 'luftHurt' },
    beats: [
      'The hospital keeps the curtains shut for her. There’s a sign on the door that asks you to take off your shoes, so that it won’t be loud.',
      'It’s the collarbone and two ribs. They’ve put a pin in it, and she won’t race until January. They’ve also given her something for the pain, and she’s in a wonderful mood.',
      { if: HATED, then: [
        'luft: Oh, no. It’s you. You’ve got four ears.',
        'player: I brought buuz.',
        'luft: I hate you so much. Is it the ones with the onion?',
      ], else: [
        'luft: Khan! Hey. You’ve got four ears, dude.',
        'player: I brought you buuz! I carried it in my hat!',
        'luft: I love your hat.',
      ] },
      'She’s asleep before you’ve cut one up for her.',
      'The nurse comes in on her socks to look at the drip.',
      'nurse: There was a girl in here on Sunday night. It was two in the morning. She was still in her silks, and there was mud all over my floor.',
      'nurse: She stood there at the end of the bed with her hands behind her back, and she asked your friend, “Are you proud of me?”',
      'nurse: Your friend screamed until she threw up. She doesn’t remember it, and I haven’t told her. The girl just cried. She didn’t even wipe her face.',
      'You can see it. You can see exactly how she’d stand.',
      'nurse: You were at the race, weren’t you? Do you know who she was?',
      { choice: [
        { text: '“No.”', do: { m: { stress: 6 } }, then: [
          'nurse: All right.',
          { if: { flag: 'zSeen' }, then: ['She fixes the blanket. She’s got no reason not to believe you.'], else: ['She fixes the blanket. You ask her which way the girl went, and she doesn’t know.'] },
        ] },
        { text: '“I shall tell her about it myself.”', do: { m: { stress: 5 } }, then: [
          'nurse: Would you? That’s kind of you. It’ll be better from a friend.',
          'You mean to do it on Tuesday, and then you mean to do it when she’s off the drip.',
        ] },
        { text: '“Did somebody give her something to eat?”', do: { m: { stress: 7, heresy: -2 } }, then: [
          'nurse: Who?',
          'player: The girl.',
          'nurse: ...No. It was two in the morning.',
          'You look at the buuz.',
        ] },
      ] },
      'There’s a flyer under Lüft’s water glass. It’s for rooms by the river, and somebody’s circled a 6 on it in marker.',
      { choice: [
        { text: 'Take the flyer.', do: { flags: { z_flyer: 'took' }, m: { heresy: 5 } }, then: [
          'You fold it up small, and you put it in your boot. On Monday the police come, and the nurse looks for it for half an hour. She was sure that she’d seen one.',
        ] },
        { text: 'Leave it there.', do: { flags: { z_flyer: 'left' }, m: { heresy: -2 } }, then: [
          'The police go there on Monday. The room’s empty. There’s a telephone number on the wall, and it doesn’t belong to anybody.',
        ] },
      ] },
      { do: { bond: { luft: 2 } } },
    ],
  },
  {
    id: 'khan.zange.empty', trigger: 'turn', group: 'khanZange', priority: 71,
    title: 'ROOM 6', sub: 'The building by the river',
    when: { all: [{ flag: 'luftHurt' }, { seen: 'khan.zange.seen3' }, { seen: 'khan.zange.ward' }, between([2003, 17], [2003, 21])] },
    beats: [
      { if: { flag: 'zTried' }, then: [
        'The door’s open. She’s taken the bowl and the cup, and she’s swept.',
        'There’s a clean square on the mats where the futon was. The marker’s still on the wall. Lüft’s picture is gone, and there are four little holes where it was pinned up in the end.',
      ], else: [
        'The door’s open. The room’s empty, and it’s been swept.',
        'There’s a clean square on the mats, where she must’ve slept. Somebody’s written a telephone number on the wall in marker, and there are four little holes next to it, where something was pinned up.',
      ] },
      'You sit down in the clean square, and you stay there for a while. It’s Thursday. You can hear when it starts to ring.',
      { choice: [
        { text: 'Go down and answer it.', do: { stats: { charisma: 3 }, m: { stress: 4 } }, then: [
          'player: Where is she?',
          'voice: Who is speaking, please?',
          'player: Where did you put her?',
          'voice: You have a wrong number, miss.',
          'He says it kindly. The next Thursday it doesn’t ring.',
        ] },
        { text: 'Let it ring.', do: { m: { stress: 6 } }, then: [
          'You count. It’s thirty-four.',
        ] },
        { text: 'Pray for her.', eejee: 'godolphin', words: ['For her too.', 'She was cold.', 'Say her name.'], then: [
          'You only know what the telephone calls her. You pray for Fesse, and you ask that somebody gives her something to eat.',
          'eejee: ...',
        ] },
      ] },
      { if: { flag: 'zTried' }, then: [
        'You came up here one time, and you had her for about ten minutes.',
      ], else: [
        'You could’ve come up here any day since April.',
      ] },
      { do: { m: { heresy: 4 } } },
    ],
  },
  {
    id: 'khan.zange.sketch', trigger: 'turn', group: 'zGuilt', priority: 46, chance: 0.6,
    title: 'A DRAWING', sub: 'The Director’s office',
    when: { all: [{ flag: 'luftHurt' }, { flag: 'zSeen' }, { seen: 'khan.zange.ward' }, between([2003, 18], [2003, 22])] },
    beats: [
      'The police have sent an artist. They’re asking everybody who had a seat by the turn to come and look at a drawing.',
      'It’s good. It’s got her ears right, and it’s got her chin up. They’ve made her older than she is, and they’ve made her look mean.',
      'officer: Is that her, miss?',
      { choice: [
        { text: '“She did not look mean.”', do: { m: { stress: 5 } }, then: [
          'officer: So you had a good look at her.',
          'player: I have good eyes.',
          'officer: How would you say she looked?',
          { if: { seen: 'khan.zange.seen2' }, then: ['You think about the bread.'] },
          'player: Tired.',
          'They write it down. It doesn’t help them with the drawing.',
        ] },
        { text: '“Her nose was bigger.”', do: { m: { heresy: 4, stress: 3 }, stats: { charisma: 3 } }, then: [
          'It wasn’t. They rub the nose out and draw a bigger one, and then they ask you if the eyes are right, and you give them different eyes, too.',
          'By the end it looks a bit like Hisame-sama.',
        ] },
        { text: '“Yes. That is her.”', do: { m: { heresy: -2 } }, then: [
          'officer: You’re the first one who’s sure.',
          'They put it up in the stations. In October somebody draws a moustache on the one in Fuchū, and you go back at night with a rubber and get it off.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.hair', trigger: 'turn', group: 'zGuilt', priority: 47, chance: 0.5,
    title: 'SHAMPOO', sub: 'The bathroom in Dormitory B',
    when: { all: [{ flag: 'luftHurt' }, ROOMIES, { notFlag: 'luftShutOut' }, { not: HATED }, { seen: 'khan.zange.ward' }, between([2003, 18], [2003, 23])] },
    beats: [
      'Lüft can’t get her arm over her head, so she’s been wearing a hat for nine days.',
      'luft: Don’t say anything.',
      'player: You smell like a wet dog! You shall kneel down in front of the tub!',
      'luft: See, that’s saying something.',
      'She kneels down, though. You test the water on your wrist. You get the shampoo that doesn’t foam much, because she says that foam’s loud.',
      'You can see the scar from up here. It’s got nine stitches in it, and it’s pulling the skin over her collarbone tight.',
      'luft: You’re being weird.',
      'player: I am not!',
      'luft: You haven’t yelled since September.',
      'player: I am yelling now!',
      'luft: Not really.',
      { choice: [
        { text: 'Ask her if it still hurts.', do: { bond: { luft: 4 } }, then: [
          'luft: Only when I do stuff.',
          'player: Then do nothing! I will do it all!',
          'luft: ...Can you do behind my ears?',
          'You do behind her ears. She falls asleep on the edge of the tub with her mouth open.',
        ] },
        { text: 'Tell her that you’re sorry.', if: { flag: 'zSeen' }, do: { bond: { luft: 3 }, m: { stress: 5 } }, then: [
          'luft: For what?',
          'The water’s running. You could say it. It’s four or five words.',
          'player: It got in your eyes.',
          'luft: No, it didn’t.',
          'You rinse her hair.',
        ] },
        { text: 'Sing to her while you rinse.', do: { bond: { luft: 3 }, m: { stress: -3 } }, then: [
          'You sing as low as you can, which is about as loud as other people talk. It’s the one about the camel who won’t feed her calf.',
          'luft: What’s it about?',
          'player: A camel!',
          'luft: Of course it is.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.shoulder', trigger: 'turn', group: 'zGuilt', priority: 47, chance: 0.6,
    title: 'HALF A SECOND', sub: 'The outer track',
    when: { all: [SCHOOL, { flag: 'luftHurt' }, { notFlag: 'luftShutOut' }, LUFT_RUNS, between([2004, 1], [2004, 5])] },
    beats: [
      'Lüft’s back on the track, and she’s slow.',
      'trainer: It isn’t the bone. The bone’s fine. Watch her on the turn.',
      'You watch. Right before it, she looks over her left shoulder. It’s only a quick look, and it costs her half a second, and she does it every single lap.',
      'trainer: She says she keeps hearing steel.',
      { choice: [
        { text: 'Run on her outside, so there’s no room there.', do: { bond: { luft: 6 }, stats: { stamina: 8, speed: 4 }, m: { energy: -10, heresy: -2 } }, then: [
          'You run next to her. You stay a meter off her left arm on all the turns, all afternoon, and on the day after, and on the day after that.',
          'luft: You know this is a really shitty line for you, right?',
          'player: I like it here!',
          'On the ninth day she takes a turn without looking. You don’t say anything about it. You’re too out of breath.',
        ] },
        { text: '“Look in front of you, coward!”', do: { bond: { luft: -4 }, rivalry: { luft: 4 }, stats: { charisma: 2 } }, then: [
          'She doesn’t look over her shoulder on the next one. She looks at you, all the way around it.',
          'Hisame-sama clicks her watch. It’s three tenths better.',
        ] },
        { text: 'Tell Hisame-sama that it’ll pass.', if: { flag: 'zSeen' }, do: { m: { stress: 4 } }, then: [
          'trainer: What makes you say that?',
          'player: That girl is gone.',
          'trainer: You think so?',
          { if: { seen: 'khan.zange.empty' }, then: ['player: Her room is empty.'], else: ['player: She will not come here again. She was only here for Lüft.'] },
          'You hear it after you’ve said it. Hisame-sama looks at you for a while. She writes a number down.',
        ] },
      ] },
    ],
  },
  // The last you see of her.
  {
    id: 'khan.zange.platform', trigger: 'turn', group: 'khanZange', priority: 44, chance: 0.3,
    title: 'PLATFORM 4', sub: 'Shinjuku station',
    when: { all: [{ flag: 'luftHurt' }, { seen: 'khan.zange.seen3' }, JAPAN, after(2004, 13)] },
    beats: [
      'You’re changing trains with a drum on your back, and Eejee goes off across the tracks.',
      'She’s on the other platform. The pale jacket’s got a new zipper, and she’s taller. She’s got a melon bread, and she’s paid for it herself, because the receipt’s in her hand.',
      'She sees you. Her heels come together.',
      { choice: [
        { text: 'Shout her name.', then: [
          'player: Fesse!',
          'It’s the only one you’ve got for her. She drops the bread. She puts her chin up, and she waits for the rest of it.',
          'There isn’t any more. Your train comes in.',
        ] },
        { text: 'Hold up your hand.', do: { m: { stress: -3 } }, then: [
          'She looks at your hand, and she looks at her own. She holds hers up, too. She keeps it up the entire time, like you’ve asked her to.',
          'Then your train comes in.',
        ] },
        { text: 'Get across to her.', do: { m: { energy: -6 } }, then: [
          'It’s two sets of stairs and a corridor. When you get there, she’s gone, and there’s a bag with half a melon bread in it on the bench. It’s been folded over so that it won’t go hard.',
        ] },
      ] },
      'You don’t tell Lüft about it.',
    ],
  },
];

// ───────────────────────── orders, and the first no ─────────────────────────

const HOME = (d, c) => ({ if: IN_D, then: [d], else: [c] });

const ORDERS = [
  {
    id: 'khan.zange.bells', trigger: 'turn', group: 'zArc', priority: 58, chance: 0.6,
    title: 'HALF PAST FOUR',
    when: { all: [W, JAPAN, { seen: 'khan.zange.where' }] },
    beats: [
      'You’ve been praying at five since you were six years old, and people have thrown shoes at you for it. They’ve never gotten up to join in.',
      HOME('Zange’s up before you are. You open your eyes at five to five, and she’s already standing at the foot of your bed, dressed, with her chin up.', 'You’re doing it at the church today. It’s five to five, and Zange’s already standing by the stove, dressed, with her chin up.'),
      'You light the incense, and you take the drum down. She stands behind you for the entire prayer, and she doesn’t so much as move her feet. You do all nine verses. You do them really well, because you’ve got company.',
      'You’re a bit wet in the eyes at the end of it.',
      'player: You love Them, too! I knew it! I could feel it on my back!',
      'zange: Who?',
      'player: The goddesses!',
      'zange: Ah. No. I wait until you say I can go to toilet.',
      { choice: [
        { text: '“Go! Go to the toilet!”', do: { bond: { zange: 4 } }, then: [
          'She runs. She’s quite fast.',
        ] },
        { text: '“You do not have to ask me that!”', do: { bond: { zange: 5 } }, then: [
          'zange: Who I ask?',
          'player: Your own bladder!',
          'zange: Okay.',
          'She stands there and seems to be asking it. Then she runs.',
        ] },
      ] },
      'You tell the priestess about it, and she laughs so hard that she has to sit down. You don’t see what’s so funny. You did all nine verses.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'khan.zange.boots', trigger: 'turn', group: 'zArc', priority: 59, chance: 0.45,
    title: 'SUPPER',
    when: { all: [W, JAPAN, { seen: 'khan.zange.bells' }, after(2003, 12)] },
    beats: [
      { if: SCHOOL, then: ['You’re having buuz, and you’re telling Zange about the girl at training who tripped you up today and laughed about it.'], else: ['You’re having buuz, and you’re telling Zange about the girl from the houses by the bridge, who tripped you up this morning and laughed about it.'] },
      'player: She has the feet of a duck and the soul of a tax collector! Somebody ought to break both of her legs!',
      'You eat another two before you notice that Zange’s chair is empty. Her soup’s still steaming.',
      'Her boots aren’t by the door.',
      'You run. You’ve got no coat on, and you’ve still got your spoon.',
      { if: SCHOOL, then: ['You find her under the trees by Dormitory A, in the dark, looking up at a window with the light on. She’s humming.'], else: ['You find her by the bridge, in the dark, looking up at a window with the light on. She’s humming.'] },
      'zange: I wait until she sleep. Is easier.',
      'player: Stop.',
      'You don’t shout it.',
      'player: I did not mean it.',
      'zange: You say it.',
      'player: I say a lot of things. I told the washing machine that I would gut it.',
      'zange: I was not sure of that one also.',
      'You’ve got hold of her sleeve. She isn’t upset at all. She’s just waiting, and the girl in the window is brushing her hair.',
      'zange: How I know which one is order?',
      { choice: [
        { text: '“Nothing I say is an order.”', do: { flags: { z_rule: 'none' }, bond: { zange: 4 }, m: { stress: 4 } }, then: [
          'zange: Is that a order?',
          'player: No! Yes! It is the last one!',
          'zange: Okay.',
          'She looks frightened for the first time tonight.',
        ] },
        { text: '“If it’s about a person, ask me first.”', do: { flags: { z_rule: 'ask' }, bond: { zange: 5 } }, then: [
          'zange: Every person?',
          'player: Every person. Even König.',
          'zange: Okay. I ask.',
          'She nods a few times, and you can see her putting it away somewhere that she won’t lose it.',
        ] },
        { text: '“It’s only an order if I say ‘I decree’.”', eejee: 'byerley', words: ['She needs one.', 'Give her a word.', 'You’re kind to her.'], do: { flags: { z_rule: 'decree' }, bond: { zange: 6 } }, then: [
          'zange: Then I must do it?',
          'player: Then you must do it!',
          'zange: Okay. Good.',
          'She’s so relieved that she smiles. You’re pretty sure that you’ll be careful with it.',
        ] },
      ] },
      'You walk her back. The soup’s gone cold. She sits down in front of it, and she puts her hands in her lap.',
      'player: Eat.',
      { do: { m: { heresy: 3, stress: 4 } } },
    ],
  },
  {
    id: 'khan.zange.hand', trigger: 'turn', group: 'zArc', priority: 58, chance: 0.4,
    title: 'THE BUS FROM SHINJUKU',
    when: { all: [W, YET, JAPAN, { seen: 'khan.zange.boots' }] },
    beats: [
      'You took Zange to Shin-Ōkubo for dinner, to the place that does it like Emee does. She doesn’t like crossing roads, so you grabbed her hand at the lights.',
      'That was at six. It’s ten past eight now, and she’s still got it.',
      'You ate your noodles with your left hand. You paid with your left hand. You’ve been telling yourself for about an hour that she’s cold.',
      'player: Do you.. want to hold my hand?',
      'zange: You not say stop.',
      'You go hot all the way up to your ears, and you let go. Her fingers have gone white, and they stay bent.',
      'zange: Is wrong?',
      'player: No! You did it very well! But you can let go when you want to let go!',
      'zange: How I know when I want?',
      'player: When your hand gets tired!',
      'zange: It is tired since the noodles.',
      { choice: [
        { text: 'Rub her fingers until they’re pink again.', do: { bond: { zange: 5 } }, then: [
          'You rub them between your palms, like you’d do for a kid with no gloves on. She watches you do it.',
          'zange: Is nice.',
          'player: See! That is what wanting is!',
          'zange: Hm.',
        ] },
        { text: 'Look out of the window until your stop.', do: { bond: { zange: 1 }, m: { stress: 4 } }, then: [
          'You look out of the window. She’s put the hand behind her back, with the other one.',
        ] },
      ] },
      { do: { m: { stress: -1 } } },
    ],
  },
  // A week of meals she can't turn down.
  {
    id: 'khan.zange.dinners', trigger: 'turn', group: 'zArc', priority: 50, chance: 0.4,
    title: 'FOUR DINNERS', sub: 'The church in Fuchū',
    when: { all: [W, YET, JAPAN, { flag: 'churchFound' }, { seen: 'khan.zange.bells' }] },
    beats: [
      'The old women at church have found out that Zange eats whatever you put in front of her. There are nine of them, and they all cook.',
      'pilgrim: Look at her! She had three bowls! She said it’s the best she ever had!',
      'She’s very pale, and she’s sitting extremely straight.',
      'zange: Khan. I can ask a thing?',
      'player: Ask it!',
      'zange: The lady with the glasses give me dinner. And the lady with the dog. And the one, and this one. I think I have to throw up. Is allowed?',
      { choice: [
        { text: 'Get her outside.', do: { bond: { zange: 5 } }, then: [
          'You get her as far as the bicycles. You hold her hair back, and it’s all four dinners.',
          'zange: Sorry. It was good.',
          'player: Why did you not say that you were full?!',
          'zange: Nobody say when is full.',
        ] },
        { text: '“She’s had enough! Look at her!”', do: { bond: { zange: 3, priestess: 2 }, stats: { charisma: 2 } }, then: [
          'The old women stop talking. The one with the glasses looks at the one with the dog.',
          'pilgrim: You gave her dinner?',
          'pilgrim: You gave her dinner?!',
          'They fight about it for a good half an hour. Zange throws up behind the bicycles, by herself, very neatly.',
        ] },
      ] },
      'The priestess makes a list for the wall, with a day of the week for each of them.',
    ],
  },
  // The first no. It comes back until she's said it.
  {
    id: 'khan.zange.no', trigger: 'turn', group: 'zArc', priority: 62, chance: 0.5, once: false, cooldown: 4,
    title: 'NO',
    when: { all: [W, YET, JAPAN, { seen: 'khan.zange.hand' }] },
    beats: [
      { if: { flag: 'z_noTried' }, then: [
        'You’ve been at it for weeks now. You’ve taught her “no” in four languages, and she can say it beautifully, if you tell her to.',
      ], else: [
        'You’ve decided to teach her to say no. You’ve blocked out twenty minutes for it.',
        'player: Say no to me!',
        'zange: No.',
        'player: Not because I told you to!',
        'zange: Then how?',
        'That’s about as far as you got.',
      ] },
      HOME('It’s twenty to twelve now, and you’re kneeling down for the last prayer. Zange’s sitting on her bed. She ran forty laps today, and she’s still got her shoes on, because you haven’t said anything about them.', 'It’s twenty to twelve now, and you’re at the church for the last prayer. Zange’s sitting on her blankets by the stove. She ran forty laps today, and she’s still got her shoes on, because you haven’t said anything about them.'),
      'Eejee’s light is on the floor next to you. It’s been lying there all evening, in the place where a second person would go.',
      'eejee: ..!',
      'They want her to kneel down, too.',
      'player: Do you want to pray with me, or do you want to go to sleep?',
      'zange: Which is the right one?',
      'player: There isn’t a right one.',
      'She looks at the floor, and at the bed, and at you. She’s breathing through her mouth. You’ve seen girls look like that in the gate.',
      { choice: [
        { text: '“Kneel, then. It won’t take long.”', hint: 'She does what you say.', eejee: 'byerley', words: ['On her knees.', 'Two is better.', 'She’s waiting for you to say it.', 'Just say it.'],
          do: { flags: { z_noTried: true }, bond: { zange: -3 }, m: { stress: -2 } }, then: [
            'She’s on her knees before you’re done with the sentence.',
            'You do nine verses. The light lies across both of you, and it’s so warm that you do another nine. When you look over at her, it’s ten past one, and she’s asleep with her eyes open.',
          ] },
        { text: '“Go to bed.”', hint: 'She does what you say.', do: { flags: { z_noTried: true }, bond: { zange: 1 } }, then: [
          'zange: Okay.',
          'She’s under the blanket in about eight seconds, flat on her back, with her arms by her sides. She’s still got her shoes on.',
          'That was an order, too.',
        ] },
        { text: 'Say nothing, and wait.', do: { flags: { z_noTried: true, zLearnedNo: true }, bond: { zange: 12 }, m: { gGodolphin: 3, stress: 5 }, stats: { willpower: 6 } }, then: [
          'The light comes up the side of your neck, and it gets hot. You sit on your hands. You’re not good at this, and you bite your tongue so that it’ll stay where it is.',
          'It takes her eleven minutes.',
          'zange: ..No.',
          'It’s so small that you’re not sure you heard it.',
          'zange: I not want kneel. I want sleep.',
          'She’s got both of her arms up in front of her face.',
          'player: Okay.',
          'zange: Okay?',
          'player: Okay. Good night.',
          'She keeps them up for a while longer. Then she takes off her shoes, and she lies down, and she’s asleep before you’ve blown out the candle.',
          'You pray by yourself. It’s dark, because the light won’t come back.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.no2', trigger: 'turn', group: 'zArc', priority: 60, chance: 0.6,
    title: 'CARROTS',
    when: { all: [W, NO, JAPAN, { seen: 'khan.zange.no' }] },
    beats: [
      'Zange has said no to a carrot. She said it to you at lunch, out loud, and then she put down her fork and held on to the table.',
      'You ate the carrot for her, and nothing else happened.',
      { if: FLORA, then: [
        'So she says no to the priestess, about a scarf. She says no to a man who’s selling newspapers. Flora asks her if she’d like some tea, and she says no, and she watches Flora’s hands until Flora’s put the pot down.',
      ], else: [
        'So she says no to the priestess, about a scarf. She says no to a man who’s selling newspapers. The soup lady asks her if she’d like some tea, and she says no, and she watches the soup lady’s hands until the pot’s back on the stove.',
      ] },
      'She checks your face after each one.',
      'player: Again! Very good! Say it from the stomach!',
      'zange: No!',
      'player: Louder!',
      'zange: No! I think!',
      'By dinner she’s hoarse. There’s one buuz left on the plate, and it’s a fat one, and you ask her if she wants it.',
      'zange: No.',
      'Then she looks at it, and she looks at you, and she’s horrified.',
      'zange: I can take it back?',
      'player: Yes! That is allowed also!',
      { do: { bond: { zange: 6 }, m: { stress: -6, heresy: -1 } } },
    ],
  },
  // A no that costs you something. (The oath's name comes from the game.)
  {
    id: 'khan.zange.no3', trigger: 'turn', group: 'zArc', priority: 57, chance: 0.4,
    title: 'THE BOOTS',
    when: { all: [W, NO, { seen: 'khan.zange.no2' }, { flag: 'oath' }, { notFlag: 'oathOut' }, { notFlag: 'oathLost' }, JAPAN] },
    beats: (ctx) => {
      const her = ctx.game.name(ctx.game.state.flags.oath || 'luft');
      return [
        'You’ve had an excellent idea about ' + her + ', and all it needs is a pair of boots.',
        'player: Tomorrow you will stand behind her in the tunnel! You will not touch her, and you will not speak! You only have to walk up and down, so that she hears the steel!',
        'Zange’s sewing a button on. She bites off the thread.',
        'zange: No.',
        'player: I beg your pardon?',
        'zange: No. I know what it is for. I hear them all my life, behind me.',
        'zange: You say is a word.',
        'You did say that. You argue with her for twenty minutes, and you’re very good, and you quote the Third Goddess twice.',
        'zange: No.',
        { choice: [
          { text: '“I decree it.”', eejee: 'darley', words: ['Make her.', 'She’s yours to use.', 'It’s for the oath.'], do: { bond: { zange: -10 }, m: { stress: 8 } }, then: [
            'The color goes out of her face. She gets up, and she gets the boots, and she puts on the left one.',
            'She sits there with the right one in her lap. She’s crying, with her hands on the laces.',
            'zange: No. Sorry. No.',
            'She takes off the left one. You’ve got your mouth open, and there’s nothing in it.',
            'She doesn’t eat at the table with you for the next four days.',
          ] },
          { text: 'Do it without her.', do: { fn: addDrive(0.01), bond: { zange: 2 }, m: { energy: -4 } }, then: [
            'You do it yourself, with two soup spoons tied under your felt boots. It works. ' + her + ' takes half a second off, and she won’t go into the tunnel alone anymore.',
            'When you get home, there’s a plate on the stove for you with another plate on top of it. Zange’s gone to bed.',
          ] },
          { text: 'Leave it.', do: { bond: { zange: 7 }, m: { heresy: 4, stress: 2 } }, then: [
            'player: It was not that good an idea.',
            'zange: It was a good idea. Is why I say no.',
          ] },
        ] },
      ];
    },
  },
  // Three cruelties or more: she knows the voice.
  {
    id: 'khan.zange.telephone', trigger: 'turn', group: 'zArc', priority: 61, chance: 0.5,
    title: 'HOW HE TALKS',
    when: { all: [W, JAPAN, { flag: 'cruelties', gte: 3 }, { flag: 'oath' }, { seen: 'khan.zange.boots' }] },
    beats: [
      HOME('You come in after eleven. Zange’s awake, with the lamp on, and she’s sitting on the edge of her bed with her coat on.', 'It’s after eleven, and there’s still a lamp on in the church. Zange’s awake, and she’s sitting on her blankets with her coat on.'),
      'zange: I hear you today. You talk to her.',
      'player: You should have said hello!',
      'zange: You not shout. You say it low and very nice. You say what is wrong with her, one thing, and one thing.',
      'zange: The man on the telephone also. He never shout.',
      'You sit down. Your feet hurt.',
      { choice: [
        { text: '“I do it because I love her!”', do: { m: { stress: 6 }, stats: { charisma: 2 } }, then: [
          'zange: He say it is honor.',
          'player: It is not the same!',
          'zange: Okay.',
          'It’s the one that she uses for orders.',
        ] },
        { text: '“She’s going to be the best in the world.”', do: { m: { stress: 5 } }, then: [
          'zange: And after?',
          'player: After what?',
          'zange: After she is the best. When you is done.',
          'You haven’t gotten to that part. You tell her that it’s late.',
        ] },
        { text: 'Ask her if she’s afraid of you.', do: { bond: { zange: 5 }, m: { stress: 7, heresy: 2 } }, then: [
          { if: NO, then: [
            'She takes her time. You taught her that.',
            'zange: Not in the day.',
          ], else: [
            'zange: What is the right answer?',
            'player: There isn’t one.',
            'zange: Then I am not afraid.',
          ] },
          'She takes off her coat and hangs it up. She turns the lamp down for you.',
        ] },
      ] },
    ],
  },
];

// ───────────────────────── a life ─────────────────────────

const LIFE = [
  {
    id: 'khan.zange.keitai', trigger: 'turn', group: 'zLife', priority: 48, chance: 0.4,
    title: 'A TELEPHONE',
    when: { all: [W, JAPAN, { notFlag: 'zKeitai' }, { seen: 'khan.zange.bells' }, after(2003, 14), { money: { gte: 12000 } }] },
    beats: [
      HOME('There’s a payphone in the hall of Dormitory D. It’s Thursday, it’s five to six, and Zange’s standing in front of it with her heels together.', 'There’s an old telephone in the back of the church. It’s Thursday, it’s five to six, and Zange’s standing in front of it with her heels together.'),
      'It’s never rung for her here. She’s done it for weeks, and she goes back to what she was doing at five past.',
      'player: You are not waiting for him!',
      'zange: No. Only if it ring, then I am here.',
      'You go out and buy her a keitai. It’s last year’s, and it’s orange, because orange was cheap.',
      'zange: If it ring, I must answer?',
      'player: No! You look at who it is, and if it is somebody horrible, you throw it in the river!',
      'zange: The telephone?',
      'player: Yes!',
      { choice: [
        { text: 'Put your number in it first.', do: { bond: { zange: 5 } }, then: [
          'You put yourself in as KHAN. She asks you if she can change it, and you say yes, and she changes it to “Khan (is ok)”.',
        ] },
        { text: 'Show her how to write a mail.', do: { bond: { zange: 5 }, stats: { intelligence: 2 } }, then: [
          'She presses the buttons with her thumbs straight, one at a time, like she’s killing ants. It takes her four minutes to write two words.',
        ] },
      ] },
      'You’re sitting right next to her. Your own keitai buzzes in your pocket.',
      '~ From Zange. “I am next to you”',
      'You look at her. She’s watching your pocket to see if it worked.',
      { do: { flags: { zKeitai: true }, m: { money: -12000, stress: -4 }, mail: { from: 'zange', text: 'I am next to you' } } },
    ],
  },
  {
    id: 'khan.zange.eejee', trigger: 'turn', group: 'zLife', priority: 40, chance: 0.35,
    title: 'GOOD MORNING',
    when: { all: [W, JAPAN, { seen: 'khan.zange.bells' }] },
    beats: [
      'Zange’s bowing to the window when you come in with the milk.',
      'zange: Good morning, Eejee.',
      'Eejee’s over by the statues.',
      'player: They are on the other side.',
      'zange: Ah. Sorry.',
      'She turns around and does it again, exactly as low.',
      'eejee: ..!',
      'The light goes up like somebody’s opened a stove.',
      'player: Can you see them?',
      'zange: No. But you say good morning to them. So I say also. Is polite.',
      'You’ve told a lot of people about Eejee. They ask you if you’ve been sleeping, or they look at the place where you’re pointing, and then they look at you. Flora cried one time.',
      { choice: [
        { text: 'Tell her what Eejee looks like.', do: { bond: { zange: 6, eejee: 3 } }, then: [
          'You tell her about the yellow, and how it’s warm on the side that they’re on, and that they’re very fond of bread. You talk for half an hour.',
          'zange: Now they are where?',
          'player: On your shoulder.',
          'She doesn’t move that shoulder until lunch.',
        ] },
        { text: '“Eejee says good morning.”', do: { bond: { zange: 4, eejee: 4 } }, then: [
          'zange: They say it?',
          'player: In their way!',
          'zange: Okay. Thank you.',
          'She does it on all the days after that, too. She gets the side right about half of the time.',
        ] },
      ] },
      { do: { m: { stress: -6, heresy: -2 } } },
    ],
  },
  {
    id: 'khan.zange.tune', trigger: 'turn', group: 'zLife', priority: 45, chance: 0.4,
    title: 'A TUNE',
    when: { all: [W, JAPAN, { flag: 'churchFound' }, { seen: 'khan.zange.bells' }, after(2003, 18)] },
    beats: [
      'You’ve had a tune in your head for two days, and you can’t work out where it’s from. You’ve hummed it in the shower. You’ve drummed it on the breakfast table.',
      'It’s Zange’s. She’s doing it now, on her knees with the scrubbing brush, the same few notes, up and down.',
      'player: What is that song about?',
      'zange: Is not a song. Is for counting. So many steps, and then turn.',
      'player: It needs words!',
      'So you give it some. You put half a verse of the Second Goddess on it, the bit about the sea, and it fits like it was made for that. You sing it on Sunday, and the old women like it so much that they do it three times.',
      'Zange moves her lips. She’s still doing the numbers.',
      { do: { flags: { z_tune: true }, bond: { zange: 4, priestess: 2 }, m: { stress: -4, heresy: -2 } } },
    ],
  },
  {
    id: 'khan.zange.hisame', trigger: 'turn', group: 'zLife', priority: 42, chance: 0.5,
    title: 'A HAND’S WIDTH', sub: 'The outer track',
    when: { all: [W, { seen: 'khan.zange.where' }, after(2003, 10), { phase: 'program' }] },
    beats: [
      'Hisame-sama’s had her watch on Zange for twenty minutes, and she hasn’t written anything down.',
      'trainer: Who taught her to run?',
      'player: The goddesses!',
      'trainer: Uh-huh. Her left shoulder drops on the turn. It’s about a hand’s width. I’ve never seen anyone run like that on purpose.',
      'trainer: It’s like she’s expecting to hit something.',
      'You know what it’s for. Zange’s coming around again, with her chin up, and there’s the shoulder.',
      { choice: [
        { text: 'Tell her what the shoulder’s for.', do: { bond: { trainer: 4 }, m: { stress: 3, heresy: -2 } }, then: [
          'You tell her about Room 6 and the ruler. It’s short, when you say it.',
          'Hisame-sama takes her cap off, and she puts it back on.',
          'trainer: Does Lüft know?',
          'player: No.',
          'trainer: Okay. I’ll fix the shoulder.',
        ] },
        { text: '“She slept badly.”', do: { m: { stress: 3 } }, then: [
          'trainer: Khan.',
          'player: For some years.',
          'trainer: Fine. I don’t want to know. I’ll fix the shoulder.',
        ] },
      ] },
      'It takes her until spring. She does it with a sandbag and a piece of string.',
      { do: { bond: { zange: 3 } } },
    ],
  },
  // The house comes for her.
  {
    id: 'khan.zange.coat', trigger: 'turn', group: 'zLife', priority: 52, chance: 0.25,
    title: 'A GRAY COAT', sub: 'Outside the church in Fuchū',
    when: { all: [W, { seen: 'khan.zange.where' }, between([2003, 20], [2004, 12])] },
    beats: [
      'You’re sweeping the church steps with Zange. There’s a man across the road, in a very good gray coat, and he’s reading the notice about the choir.',
      'He’s read it for ten minutes.',
      { if: { flag: 'z_answered' }, then: [
        'stranger: Miss Khan. With a K, I believe.',
        'You know the voice. He’s younger than you thought, and he’s got a cold.',
      ], else: [
        'stranger: Good morning. I’m told that this is a poor church.',
        { if: { seen: 'khan.zange.seen3' }, then: ['You know the voice. He’s younger than you thought, and he’s got a cold.'], else: ['He talks low, and very evenly. He’s quite young, and he’s got a cold.'] },
      ] },
      'He doesn’t look at you again after that. He looks over your head.',
      'stranger: Fesse.',
      'Her broom hits the ground. Her heels come together, and her chin goes up. She’s got a dead leaf stuck in her hair.',
      'stranger: There’s a car. Come along.',
      { if: NO, then: [
        'She doesn’t come along. She’s shaking so much that you can hear her buttons.',
        'zange: ..No.',
        'stranger: I beg your pardon?',
        'zange: No. I have sweeping.',
        'He looks at her for a long time. He gets out a handkerchief and blows his nose, and he folds it up again. Then he says something in German to nobody, and he crosses the road to his car.',
        'She’s still standing at attention. You pick up the broom and put it back in her hand.',
        'zange: I say it to him.',
        'player: You did!',
        'zange: I think I must sit down now.',
        { do: { bond: { zange: 10 }, m: { stress: -4 }, flags: { z_coat: 'no' } } },
      ], else: [
        'She goes. She just steps over the broom and goes, and you grab the back of her jacket with both hands.',
        'player: She is staying here!',
        'stranger: She doesn’t seem to agree with you.',
        'You can’t hold her. She’s small, but she’s a lot stronger than you are, and your boots are sliding. So you go around her, and you bite him.',
        'You get his hand, and you get it properly. He screams.',
        'player: Tell your house that I have the rabies!',
        'He gets into the car with his hand under his arm. When it’s gone, Zange’s still facing the place where it was.',
        'zange: He not say stop.',
        'player: I say stop!',
        'zange: Okay.',
        'She picks up the broom. You’ve still got some of him in your teeth.',
        { do: { bond: { zange: 8 }, m: { stress: 6, standing: -1 }, flags: { z_coat: 'bit' } } },
      ] },
    ],
  },
  // Tsagaan Sar, 21 February 2004.
  {
    id: 'khan.zange.whitemoon', at: { calYear: 2004, turn: 3 }, priority: 48, group: 'zLife',
    title: 'WHITE MOON', sub: 'The first day of the lunar year',
    when: W,
    beats: [
      'It’s Tsagaan Sar, and you’ve been making buuz since yesterday. You’re supposed to have enough for anybody who comes to the door, and you’ve got two hundred and sixty. The priestess has lent you the stove.',
      'Zange pinches them shut for you. All of hers have exactly eighteen folds.',
      'player: And today, everybody turns a year older!',
      'zange: All of them on the same day?',
      'player: All of them! Even the goats!',
      'She pinches another one.',
      'zange: I also?',
      'You’d forgotten that. Nobody ever wrote down her birthday.',
      'player: How old were you yesterday?',
      'zange: Sixteen, I think.',
      'player: Then you are seventeen!',
      'zange: I think.',
      'player: No! Today you know it! You are seventeen, and that is your birthday, and I shall fight anybody who says that it is not!',
      'She’s stopped pinching. She’s got flour up to her elbows.',
      'Then you show her how it’s done. The younger one puts out her arms with the palms up, and the older one lays her arms on top, and you hold each other by the elbows, and you ask if she’s had a peaceful winter.',
      'You put your arms on hers. She’s supposed to take a little of your weight. She takes all of it. She’s got her knees bent, and she’s trembling, and she looks like she’d stand there and hold you up until summer.',
      { choice: [
        { text: '“Have you had a peaceful winter?”', do: { bond: { zange: 8 } }, then: [
          'zange: Yes.',
          { if: { flag: 'z_coat' }, then: ['zange: There was one man. But yes.'], else: [{ if: { flag: 'dormD' }, then: ['zange: The pipes was loud. But yes.'], else: ['zange: The priestess snore. But yes.'] }] },
        ] },
        { text: 'Give her the present.', do: { bond: { zange: 9 }, m: { money: -4000 } }, then: [
          'It’s a hat. It’s felt, with ears on it, and it goes over your ears so that it looks like you’ve got four.',
          'She puts it on, and she doesn’t take it off for the oven.',
        ] },
      ] },
      'The old women get through a hundred and ninety. The one with the dog gives some to the dog.',
      { do: { m: { stress: -10, heresy: -4, gGodolphin: 2 }, flags: { z_birthday: true } } },
    ],
  },
  {
    id: 'khan.zange.wages', trigger: 'turn', group: 'zLife', priority: 40, chance: 0.3,
    title: 'AN ENVELOPE', sub: 'Fuchū',
    when: { all: [W, JAPAN, { seen: 'khan.zange.keitai' }, after(2004, 4)] },
    beats: [
      'Zange’s got a job. She carries flour at the bakery behind the station from five to eight in the morning, and she’s so on time that they set the clock by her.',
      'Today they paid her. She brings you the envelope with both hands. She hasn’t opened it.',
      'zange: Is for you.',
      'player: What is it?!',
      'zange: Money. I think is a lot.',
      'It’s twenty-one thousand yen, and there’s a roll in there, too, wrapped in a napkin.',
      { choice: [
        { text: 'Give it back to her.', do: { bond: { zange: 7 }, m: { heresy: 2 } }, then: [
          'player: It is yours! You carried the flour!',
          'zange: What I do with it?',
          'player: You buy something that you want!',
          'It takes her nine days. She buys a pillow. She’d never said that she didn’t like the old one.',
        ] },
        { text: 'Take it for the church.', eejee: 'darley', words: ['For the roof.', 'She offered.', 'It isn’t hers either.'], do: { flags: { z_wages: 'took' }, m: { gDarley: 2 }, bond: { zange: 1, priestess: 2 } }, then: [
          'zange: Okay.',
          'She looks pleased. She goes to put her apron in the wash.',
          'The next month she brings you the envelope again, and the month after. You never do ask her what she’d have bought.',
        ] },
        { text: 'Go halves.', do: { m: { money: 10500 }, bond: { zange: 3 } }, then: [
          'You split it down the middle, and you split the roll, too. She counts your half twice to make sure that you’ve got enough.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.konig', trigger: 'turn', group: 'zLife', priority: 41, chance: 0.4,
    title: 'ONE OF OURS', sub: 'The gym',
    when: { all: [W, after(2003, 19), { phase: 'program' }] },
    beats: [
      'König comes in for the weights, and Zange’s on her feet before the door’s shut. Heels, hands, chin.',
      'König stops.',
      'konig: You stand like one of ours.',
      'zange: Yes, Heiress.',
      'konig: I don’t know your face. Who is your knight?',
      'Zange looks at you. She’s got a rule about that one.',
      'player: She is not one of yours. She is mine. You will keep walking.',
      'König doesn’t look at you when you talk to her. She never has.',
      'konig: Are they feeding you?',
      'zange: Yes, Heiress. There is a list.',
      'konig: Good.',
      'She goes to the weights. She does all of her sets, and she wipes down the bar. On her way out she stops in front of Zange again.',
      'konig: You may sit down, you know.',
      { if: NO, then: [
        'zange: No, thank you. I like to stand for you.',
        'König’s ears move. She nods, and she goes.',
      ], else: [
        'Zange sits down so fast that she misses the bench.',
      ] },
      { do: { bond: { zange: 3 }, stats: { willpower: 3 } } },
    ],
  },
  {
    id: 'khan.zange.redletter', trigger: 'turn', group: 'zLife', priority: 39, chance: 0.3,
    title: 'A LETTER FOR ZANGE',
    when: { all: [W, JAPAN, after(2003, 18), { notFlag: 'redMoved' }] },
    beats: [
      'There’s a second envelope in with Red Desire’s letter this month, and it’s got Zange’s name on it.',
      'zange: Is a mistake?',
      'player: No! That is you!',
      'She turns it over a few times, and she smells it. You end up reading it to her.',
      'reddesire: “Dearest Zange. Khan says that you have come to live with her. I am so glad, because she forgets her gloves. I will pray for you every night, after Khan and before my uncle. Do you like grapes?”',
      'zange: I must pray for her back?',
      'player: Only if you want to!',
      'zange: I like grapes.',
      'She writes that down on a postcard, and nothing else, and she posts it herself. She stands next to the postbox for a while in case they need her to sign for it.',
      { do: { bond: { zange: 4, reddesire: 3 }, m: { stress: -4 } } },
    ],
  },
];

// ───────────────────────── the winter she was six, and the stairs ─────────────────────────

const TELL = [
  {
    id: 'khan.zange.raid', trigger: 'turn', group: 'zTell', priority: 54, chance: 0.3, once: false, cooldown: 8,
    title: 'TWENTY PAST THREE',
    when: { all: [D, NO, { notFlag: 'toldRaid' }, bz(65), after(2004, 14), JAPAN] },
    beats: [
      'You’re sitting up in bed, and you’ve got no idea how long you’ve been doing it. Your pillow’s on the floor.',
      'zange: You talk in the sleep.',
      'player: What did I say?',
      'zange: Is Mongolian. It sound like sorry.',
      'You tell people that your parents are with the goddesses. They nod when you say it, and they look at their shoes. In all these years, no one’s asked you how they got there.',
      'zange: Who is it for, the sorry?',
      { choice: [
        { text: 'Tell her.', do: { flags: { toldRaid: 'zange' }, bond: { zange: 10 }, m: { stress: -8, heresy: -6 } }, then: [
          'player: Some men came to our village. They came at night, on trucks. I was six.',
          'player: They did not like the church. It was a small one. It had three statues and a stove.',
          'You don’t shout any of it. You’re telling it to the ceiling. There’s a pipe banging somewhere, and you wait for it to stop before you go on.',
          'player: They burned it. My mother was there. She said something to me, and then she was dead.',
          'zange: Something nice?',
          'player: No.',
          'You tell her what it was, in Mongolian, because that’s how it came. Then you tell her what it means.',
          'She doesn’t say anything for a long time.',
          'zange: You was six.',
          'player: Yes.',
          'zange: Is very little.',
          'You hear her get up. She comes across the floor in her socks, and she stands next to your bed with her hands behind her back.',
          'player: What are you doing?',
          'zange: I stand here. You sleep.',
          'When you wake up for the drum, she’s still there.',
        ] },
        { text: '“It was only a dream.”', do: { m: { stress: 5 } }, then: [
          'zange: Okay.',
          'She lies there with her eyes open. So do you. You can both hear it.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.stairs', trigger: 'turn', group: 'zTell', priority: 64, chance: 0.3,
    title: 'IS ME',
    when: { all: [W, JAPAN, bz(45), after(2004, 3), { here: 'luft' }, { met: 'luft' }, { notFlag: 'zStairs' }, { notFlag: 'luftShutOut' }, { not: { rivalry: 'luft', gte: 90 } }] },
    beats: [
      'You’re sewing a second layer of felt on your drum. You took the bell off your bicycle for Lüft. You ate your crackers in the hallway for a year, and you learned how to shut a door so that it doesn’t click.',
      { if: OATH_L, then: ['You’ve got another drum with no felt on it. That one’s for work.'] },
      'zange: Why it must be so soft?',
      'player: For Lüft’s ears! Somebody pushed her down the stairs at her house, and hit her head, and now all of it is too loud for her!',
      'zange: Yes. Forty-one.',
      'player: What?',
      'zange: Is forty-one steps.',
      { if: { bond: 'luft', gte: 45 }, then: ['You know that number. Lüft told you with the light off, and she said that she’d never told anybody else.'], else: ['You know that number. It’s Lüft’s. You’ve heard her counting it in her sleep.'] },
      'zange: Is me.',
      'She’s stood up. She’s got her hands behind her back.',
      'zange: I was little. They bring me in the night, and they say, the Duchess is bad blood, is a stain on the house. They say forty-one is enough steps.',
      'zange: But she not die. So they are very angry, and I sleep on the cold floor one month. They say, maybe next time.',
      { if: { seen: 'khan.zange.hand' }, then: ['She says it like you’ve asked her what she had for lunch. She’s got small hands. You’ve held them on the bus.'], else: ['She says it like you’ve asked her what she had for lunch. She’s got small hands.'] },
      'zange: You is angry now? I can stand outside.',
      'player: Stay there.',
      'You’ve stabbed yourself in the thumb with the needle, and it’s bleeding on the felt. You don’t know what to do with your face.',
      { choice: [
        { text: 'Tell Lüft.', hint: 'She’ll find out who it was from you.', do: { flags: { zStairs: 'told' }, m: { heresy: -3, stress: 6 }, queue: { id: 'khan.zange.stairs.tell', in: 1 } }, then: [
          'player: I have to tell her.',
          'zange: Okay.',
          { if: NO, then: ['zange: Can I be not there?', 'player: Yes.'], else: ['zange: I pack my bowl?', 'player: No. You are not going anywhere.'] },
        ] },
        { text: 'Make her promise to tell no one.', hint: 'You keep it from Lüft.', eejee: 'godolphin', words: ['It would only hurt.', 'Keep them both.', 'Be kind. Say nothing.', 'Hush.'], do: { flags: { zStairs: 'hid' }, m: { stress: 8 }, queue: { id: 'khan.zange.stairs.again', in: 4 } }, then: [
          'player: You will never say that to anybody. Not to Lüft. Not to the priestess.',
          'zange: Is order?',
          { if: NO, then: [
            { if: { seen: 'khan.zange.no2' }, then: ['You were so proud of her when she turned down that carrot.'], else: ['You were so proud of her the first time that she said no.'] },
            'player: Yes.',
          ], else: ['player: Yes.'] },
          'zange: Okay.',
          'You finish the drum. On Sunday Lüft tells you how soft it is. She says thanks, dude.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.stairs.tell', trigger: 'turn', group: 'zTell', priority: 93,
    title: 'WHO IT WAS', sub: 'Lüft’s room',
    when: { all: [{ flag: 'zStairs', eq: 'told' }, { here: 'luft' }, { notFlag: 'z_toldLuft' }] },
    beats: [
      { do: { flags: { z_toldLuft: true } }, silent: true },
      'Lüft’s on her bed with the chess problem from the paper, and she’s got a pencil behind her ear.',
      'player: I know who pushed you.',
      'She looks up, because you didn’t shout it.',
      'luft: That’s not funny.',
      'player: No.',
      { if: OATH_L, then: [
        'luft: Is this one of your things? Is this so I’ll run faster?',
        'player: No.',
        'luft: Swear on Eejee.',
        'player: I swear on Eejee.',
        'She looks at you for a while. She believes that one.',
      ] },
      'luft: Who?',
      'player: Zange.',
      'luft: Who the fuck is.. The bread girl? Your girl?',
      'She laughs. Then it stops, and you can see it go in.',
      'luft: She hums.',
      'Her ears have gone flat, and she’s got her hands over them. There’s no noise in here at all.',
      'luft: I told her it was pretty. On the stairs, that night. She was humming, and I said that’s really pretty. I fucking said that to her.',
      'player: She was a child. They made her do it.',
      'luft: I was a child!',
      'It’s so loud that she hurts herself with it. She goes down on her knees by the bed with her forehead on the frame. You kneel down, too. You don’t touch her, because she’s not looking, and she wouldn’t know who it was.',
      'luft: How long have you known?',
      { if: { flag: 'z_late' }, then: [
        'player: Two months.',
        'She turns her head and looks at you out of one eye.',
        'luft: You let me lend her my umbrella.',
        'player: Yes.',
        { do: { bond: { luft: -14 } } },
      ], else: [
        'player: Two weeks.',
        'luft: ...Okay. Thanks for not, like. Sitting on it.',
        { do: { bond: { luft: 2 } } },
      ] },
      'luft: Get out for a bit. Please.',
      { if: ROOMIES, then: [
        'You sit in the hallway with your back against the door. Around four it opens about a hand’s width, and your pillow comes out.',
      ], else: [
        'You sit in the hallway with your back against the door. You can hear the pencil. Around four she comes out to pee, and she steps over you, and on the way back she drops a blanket on your head.',
      ] },
      { do: { m: { stress: 10, heresy: -4 }, castStress: { luft: 25 }, castMood: { luft: -15 }, queue: { id: 'khan.zange.stairs.visit', in: 3 } } },
    ],
  },
  {
    id: 'khan.zange.stairs.visit', priority: 92,
    title: 'TWO DOORS', sub: 'The church in Fuchū',
    when: { all: [{ flag: 'zStairs', eq: 'told' }, { here: 'luft' }, W] },
    beats: [
      'Lüft’s got three rules. It has to be somewhere with two doors, you have to sit next to her, and Zange can’t wear the boots.',
      'Zange’s been standing by the stove since noon, in her socks.',
      'zange: Is me.',
      'luft: Yeah. I know.',
      'The kettle’s starting. You get up and take it off before it can whistle.',
      'luft: I had a speech. It was really fucking mean.',
      'zange: You can say it. I stand good. I not cry, if you not want.',
      'luft: Goddesses. No. Don’t.. You can cry.',
      'She doesn’t, though. She waits.',
      'luft: Did you know what it’d do?',
      'zange: They say, she fall, and then is over. I not know about the ears.',
      'luft: Do you still count them? The steps?',
      'zange: Every night.',
      'luft: ...Me, too.',
      'You’ve got the kettle in your hand, and you don’t dare put it down.',
      'luft: I really tried to hate you just now. I can’t do it. It’s so annoying.',
      'zange: Sorry.',
      'luft: Just don’t hum around me. Like, ever.',
      'zange: Okay.',
      'Zange’s got a melon bread behind her back. She’s had it there since noon, and it’s flat. Lüft eats about a third of it.',
      { if: HATED, then: [
        'There are three steps down from the church to the road. Lüft takes them one at a time, with both hands on the rail. You hold out your arm, and she looks at it, and she goes on using the rail.',
        { do: { flags: { z_rail: true } }, silent: true },
      ], else: [
        'There are three steps down from the church to the road. Lüft holds on to your sleeve for all of them.',
      ] },
      { do: { bond: { luft: 12, zange: 8 }, m: { stress: -12, heresy: -8, gGodolphin: 3 } } },
    ],
  },
  {
    id: 'khan.zange.stairs.again', priority: 90,
    title: 'HER GOOD UMBRELLA',
    when: { all: [{ flag: 'zStairs', eq: 'hid' }, { here: 'luft' }, W] },
    beats: [
      'It’s pouring, and Lüft’s lent Zange her good umbrella. Zange’s holding it out in front of her with both hands, and she’s getting wet.',
      'luft: You’ve gotta open it. You can keep it until it stops.',
      'zange: Thank you. Sorry. Thank you.',
      'She goes, very fast. Lüft watches her go.',
      'luft: She always runs off. Did I do something?',
      'You’ve known for two months. You’ve found out that you can go for an entire day without thinking about it, and then it’s there in the soup.',
      { choice: [
        { text: '“I have to tell you something.”', hint: 'You tell her now.', do: { flags: { zStairs: 'told', z_late: true }, queue: { id: 'khan.zange.stairs.tell', in: 0 } }, then: [
          'luft: Okay. Why are you whispering?',
          'player: Not out here. In your room.',
        ] },
        { text: '“She’s shy.”', hint: 'You keep hiding it.', do: { m: { stress: 8, heresy: 3 }, queue: { id: 'khan.zange.stairs.found', in: 5 } }, then: [
          'luft: Aw. Okay.',
          'luft: Tell her I don’t bite.',
          'You tell her that. Zange nods. She dries the umbrella and rolls it up, and she keeps it under her bed, and she goes on getting wet.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.zange.stairs.found', priority: 94,
    title: 'HALF A MANDARIN', sub: 'Lüft’s room',
    when: { all: [{ flag: 'zStairs', eq: 'hid' }, { here: 'luft' }] },
    beats: [
      { if: HATED, then: [
        'You’ve brought Lüft her mail. You were going to say something to her about her stride, but it’s sunny, and you’ve got a mandarin, and you’re in a really good mood.',
        'So you peel it in her doorway, and you hum.',
        'She stops with the envelope half open.',
      ], else: [
        'You’re on Lüft’s bed, and you’re peeling her a mandarin while she reads you the bad reviews of a movie. She’s in a really good mood. She does all of the voices.',
        'You’re happy, so you hum.',
        'She stops reading.',
      ] },
      'luft: What’s that?',
      'player: What?',
      'luft: That. What you’re doing.',
      { if: { flag: 'z_tune' }, then: [
        'It’s the one that you gave words to. They sing it in church on Sundays.',
      ], else: [
        'It’s only a few notes, up and down. You must’ve picked it up at home.',
      ] },
      'luft: Where did you hear that?',
      'Her face has gone gray. Her ears are flat against her head.',
      'luft: That was behind me. On the stairs. There was somebody humming, and then there was a hand.',
      'You stop peeling.',
      'She watches you do it. She looks at your hands, and then at your face, and she takes her time.',
      'luft: You’re not surprised.',
      'You ought to have been surprised. It would’ve been so easy, and you forgot.',
      'luft: It’s the kid. Oh, my fucking.. I gave her my umbrella.',
      'player: I did not want it to hurt you.',
      'luft: It hurts me every day! You put a fucking blanket on your drum! What did you think that was for?!',
      'She’s up, and she’s in the corner by the washbasin, and she’s throwing up. You put your hand on her back, and she hits it away so hard that your rosary breaks. The beads go under the bed. She flinches at every one of them.',
      'luft: How long?',
      'player: Months.',
      { if: LUFT_LOVE, then: [
        'luft: You were in my bed. You lay there and you listened to me sleep.',
        { do: { rstage: { luft: '=1' } } },
      ] },
      'luft: Get out.',
      { if: ROOMIES, then: ['player: I live here.', 'luft: Then I’ll go.', 'She goes out in her socks. She doesn’t have her earplugs with her.'], else: ['player: Lüft.', 'luft: Go home, Khan.'] },
      'You’ve still got half of a mandarin in your hand.',
      { do: { flags: { zStairs: 'found' }, bond: { luft: -34 }, rivalry: { luft: 10 }, m: { stress: 20, heresy: 10 }, castStress: { luft: 40 }, castMood: { luft: -25 }, queue: { id: 'khan.zange.stairs.after', in: 1 } } },
    ],
  },
  {
    id: 'khan.zange.stairs.after', priority: 91,
    title: 'UNDER HER WINDOW',
    when: { all: [{ flag: 'zStairs', eq: 'found' }, W, { here: 'luft' }] },
    beats: [
      'It’s raining, and Zange’s standing under Lüft’s window with her hands behind her back. She’s been there since yesterday. She’s got Lüft’s umbrella under her arm, and she hasn’t opened it.',
      'player: Come home.',
      { if: NO, then: [
        'zange: No. I wait until she say.',
        'player: Until she says what?',
        'zange: I not know. What she want.',
      ], else: [
        'zange: Is order?',
        'player: ...No.',
        'zange: Then I wait until she say.',
      ] },
      'You stand there with her. You’re both soaked through. Around midnight the window opens, and you can only see her arm.',
      'luft: Go home.',
      'zange: I am very sorry about the stairs.',
      'The arm stays there for a bit.',
      'luft: ...Yeah. Go home. You’ll get sick.',
      'She shuts it. She did it carefully, so it didn’t click. You were the one who taught her that.',
      'She didn’t say anything to you.',
      { do: { bond: { luft: 3, zange: 4 }, m: { stress: 6, energy: -10 } } },
    ],
  },
];

// ───────────────────────── the two of you ─────────────────────────

const ROMANCE = [
  {
    id: 'khan.zange.something', trigger: 'turn', group: 'zLove', priority: 56, chance: 0.4,
    title: 'THE LIGHTS BY THE STATION', sub: 'Fuchū',
    when: { all: [D, NO, bz(55), { rstage: 'zange', gte: 1 }, { not: { rstage: 'zange', gte: 2 } }, { not: { rstage: 'luft', gte: 2 } }, after(2004, 12), JAPAN] },
    beats: [
      'You and Zange are carrying a sack of flour home from the bakery, and she still doesn’t like crossing roads, so you take her hand at the lights.',
      'On the other side you let your fingers go loose, so that she can have hers back.',
      'She doesn’t take it.',
      'You look at her. She’s looking at the flour.',
      'zange: My hand is not tired.',
      'player: Good.',
      'It comes out so small that you’re not sure it was you. You’ve had that arm all your life, and now you’ve got no idea what to do with it. You’re carrying it like it’s full of water.',
      'eejee: ..!',
      'Eejee’s all over the road in front of you, and they’re no help whatsoever.',
      { choice: [
        { text: 'Hold on to it.', do: { bond: { zange: 6 } }, then: [
          'You hold on to it. She’s got flour in the lines of her palm. You walk right past your own gate, and neither of you says so.',
        ] },
        { text: '“Why isn’t it tired?”', do: { bond: { zange: 6 }, stats: { charisma: 2 } }, then: [
          'zange: I not know. It was tired of you before. Now it is not.',
          'player: That is the nicest thing that anybody’s ever said to me!',
          'zange: Is only a hand.',
          'You walk right past your own gate, and neither of you says so.',
        ] },
      ] },
      { do: { rstage: { zange: 2 }, m: { stress: -8 } } },
    ],
  },
  {
    id: 'khan.zange.move.yes', title: 'NOT AN ORDER',
    beats: [
      'You’ve washed your hair, and you’ve put on your good del, and you’ve been praying about it for so long that your foot’s gone to sleep.',
      'Zange looks up from her sock. She’s got the needle in her mouth.',
      'zange: Who is dead?',
      'player: Nobody is dead! Sit down! No. Do not sit down. Do whatever you like.',
      'She was sitting already. She stays there.',
      'player: I have to tell you something, and it is not an order. That is the most important part of it.',
      'zange: Okay.',
      { if: STEPPE, then: ['player: I love you. I would like to kiss you. And if you don’t want me to, then you still have your bed, and your goats, and Emee, and I won’t shout, and it will all be the same as yesterday.'], else: ['player: I love you. I would like to kiss you. And if you don’t want me to, then you still have your bed, and your job, and your days with the old women, and I won’t shout, and it will all be the same as yesterday.'] },
      'You’ve never talked for that long without raising your voice. Your hands are wet.',
      'zange: No.',
      'Your ears go down. You can feel them doing it, and you can’t get them to come back up.',
      { choice: [
        { text: '“Okay.”', do: { bond: { zange: 4 } }, then: [
          'player: Okay.',
          'You nod a few times. You start looking for your boots, because you’d like to go and stand in the river for a while.',
        ] },
        { text: 'Ask her again.', eejee: 'darley', words: ['Again.', 'She doesn’t mean it.', 'Be brave.'], do: { bond: { zange: -3 }, m: { stress: 6 } }, then: [
          'player: Are you sure?',
          'zange: I say it already.',
          'player: ...Yes. You did. I am sorry.',
          'You start looking for your boots, because you’d like to go and stand in the river for a while.',
        ] },
      ] },
      'player: I will be back later. Nothing is different.',
      'zange: I still have the bed?',
      'player: Yes. I said so.',
      { if: STEPPE, then: ['zange: And the goat with the ear?'], else: ['zange: And Tuesday, with the soup lady?'] },
      'player: Yes, Zange.',
      'She’s holding on to the edge of the mattress with both hands.',
      'zange: I wanted to see what you do.',
      'It takes you a moment.',
      'player: I have aged ten years!',
      'zange: Sorry. Can you ask again? Please.',
      'You’ve got one boot on. You ask her again. You don’t remember afterward what you said, and it had fewer words in it.',
      'zange: Yes. I am very scared. But yes, I want.',
      'You miss. You get the corner of her mouth, and your noses hit, and she tastes of sewing thread.',
      'zange: Is that all of it?',
      'player: No! I was nervous!',
      'zange: Okay. I hold still. You try again.',
      'The second one goes a lot better. She keeps her eyes open for it, and so do you.',
      'After that she puts her hand in yours. She holds it much too hard, and you sit there next to each other on the edge of the bed like you’re waiting for a bus.',
      { do: { rstage: { zange: 3 }, bond: { zange: 10 }, m: { stress: -16, heresy: -5, gGodolphin: 4 } } },
    ],
  },
  {
    id: 'khan.zange.move.no', title: 'ASKING HER',
    beats: [
      { if: YET, then: [
        'You ask her if you can kiss her. You’ve practiced it on a mandarin.',
        'zange: Yes.',
        'She says it straight away. She’s standing up, with her heels together and her chin up, and she’s shut her eyes, and she’s waiting for it to happen.',
        'Yesterday you asked her if she could get the window, and it was the same yes.',
        'player: No. Open your eyes.',
        'zange: Is wrong?',
        'player: You did nothing wrong. Eat your dinner.',
        { if: STEPPE, then: ['You go out, and you walk around the ger until you can’t feel your ears. You feel sick, and you don’t know what about.'], else: { if: OUT, then: ['You go out, and you walk up and down the river until the last train’s gone over. You feel sick, and you don’t know what about.'], else: ['You go out, and you walk around the track until they turn the lights off. You feel sick, and you don’t know what about.'] } },
        { do: { m: { stress: 8 }, bond: { zange: 1 } } },
      ], else: { if: LUFT_LOVE, then: [
        'You ask her, and she puts down her bread to think about it.',
        'zange: You have Lüft.',
        'player: ...Yes.',
        'zange: Then I think no.',
        'player: That is correct.',
        'zange: Is a trick question?',
        'player: No. I’m only an idiot.',
        'zange: Okay.',
        'She breaks the bread and gives you the bigger half.',
        { do: { m: { stress: 5, heresy: 3 }, bond: { zange: -2 } } },
      ], else: { if: { all: [JAPAN, { notFlag: 'dormD' }, { notFlag: 'z_church' }] }, then: [
        'You ask her at the church, because that’s where she is. There are three old women in the front row, and they’ve all stopped praying to listen.',
        'zange: Here?',
        'You look at the statues. All three of them are looking back.',
        'zange: I think no, thank you. I sleep behind there. Is where the coal is.',
        'pilgrim: Oh, that’s a shame.',
        'player: You are supposed to be PRAYING!',
        { do: { m: { stress: 4 }, bond: { zange: 1 } } },
      ], else: [
        'You ask her if you can kiss her. She puts her sock down.',
        'zange: No, thank you.',
        'It’s so polite that you say you’re welcome.',
        'zange: I know about bread. I know about rain. This one I not know yet, if I want.',
        'player: Then you shall tell me when you do!',
        'zange: Is order?',
        'player: No!',
        'zange: Okay. Then I think about it.',
        'She picks the sock up again. You sit there across from her with your face on fire, and you ask her about the sock.',
        { do: { m: { stress: 3 }, bond: { zange: 3 } } },
      ] } } },
    ],
  },
  {
    id: 'khan.zange.l.tell', trigger: 'turn', group: 'zLove', priority: 55,
    title: 'TELLING PEOPLE',
    when: { all: [LOVE, JAPAN] },
    beats: [
      'You tell the priestess, and you tell Hisame-sama, and you tell a man at the bus stop.',
      'trainer: Good for you. Eat something. You’re gray.',
      'zange: Do I tell somebody also?',
      'player: You can tell anybody you like!',
      'She thinks about who she likes. She tells the baker, and he gives her two rolls. She tells the soup lady, and by Sunday the soup lady’s told the other eight, and all nine of them have brought cake.',
      'pilgrim: Is she eating? Are you letting her sleep? You’re very loud, dear.',
      'player: I am adored for it!',
      'zange: Is loud. But is a nice loud.',
      { if: { all: [{ here: 'luft' }, { not: { flag: 'zStairs', eq: 'found' } }, { notFlag: 'luftShutOut' }, { flag: 'zKeitai' }, { not: LUFT_LOVE }] }, then: [
        'She’s told Lüft, too, by mail. You find that out when Lüft writes to you.',
        '~ From Lüft. “she just sent me ‘Khan kiss me. I say yes. goodnight’. what the fuck. congrats”',
      ] },
      'There are three kinds of cake left over. Zange has some of each, and she stops when she’s full.',
      { do: { bond: { zange: 5, priestess: 2 }, m: { stress: -8 } } },
    ],
  },
  {
    id: 'khan.zange.l.quarrel', trigger: 'turn', group: 'zLove', priority: 50, chance: 0.6,
    title: 'THE SOCKS',
    when: { all: [LOVE, JAPAN, { seen: 'khan.zange.l.tell' }] },
    beats: [
      'Zange’s folded your laundry into squares again, and some of it was wet.',
      'player: You have made a cheese out of my trousers!',
      'zange: They was on the floor.',
      'player: They LIVE on the floor!',
      'Her heels come together, and her chin goes up. You shut your mouth.',
      'You’d forgotten. You do forget, for days at a time, and then your voice does that to her.',
      'player: Sorry. I will not shout.',
      'zange: No. Shout. I stand like this, but I am also angry.',
      'player: ...You are?',
      'zange: Yes! I not finish! You take the socks off in the door, and I fall on them! Every day I fall on them!',
      'She’s still at attention. She’s yelling at the wall over your head.',
      { choice: [
        { text: '“Then watch where you walk!”', do: { bond: { zange: 6 }, m: { stress: -4 } }, then: [
          'zange: Then pick them up!',
          'player: No!',
          'zange: No also!',
          'You go on like that for some time. Somebody bangs on the wall to make you stop. She’s bright red, and she’s started to use her hands.',
          'zange: This is nice. Is it nice?',
          'player: It is wonderful! Go on!',
        ] },
        { text: 'Pick up the socks.', do: { bond: { zange: 7 }, m: { stress: -3 } }, then: [
          'You pick them up. There are seven, and you can’t explain that.',
          'zange: Thank you. I was going to say more.',
          'player: Say it!',
          'zange: The drum also. It has hair on it, and the hair is in my soup.',
        ] },
      ] },
      'On Tuesday there’s a shoebox by the door. She’s borrowed your label maker, and it says SOCKS.',
    ],
  },
  {
    id: 'khan.zange.l.label', trigger: 'turn', group: 'zLove', priority: 48, chance: 0.5,
    title: 'LABELS',
    when: { all: [LOVE, JAPAN, { seen: 'khan.zange.l.quarrel' }] },
    beats: [
      'You’ve put a label on Zange’s hood. It says PROPERTY OF AGNES KHAN, and you think that it’s extremely romantic.',
      'She’s been looking at it in the mirror for a while.',
      'zange: I was property already.',
      'You take it off her. You get some of the fluff with it.',
      'player: I am an ass.',
      'zange: You is not. It was a nice color. Can I do one?',
      'You give her the label maker. She turns away from you so that you can’t see, and you hear it clicking for twenty minutes. Then she sticks it on your back, between the shoulders, and she pats it down.',
      'zange: You can take it off, if you not want.',
      'player: What does it say?!',
      'zange: Is a secret.',
      'You wear it all day. You wear it to training, and to the bank, and to a talk with two people from a newspaper. Hisame-sama’s the one who reads it to you.',
      'trainer: It says “I pick this one”.',
      { do: { bond: { zange: 7 }, m: { stress: -8 }, flags: { z_labels: true } } },
    ],
  },
  {
    id: 'khan.zange.l.steady', trigger: 'turn', group: 'zLove', priority: 52, chance: 0.6,
    title: 'FIVE O’CLOCK',
    when: { all: [LOVE, { not: STEADY }, bz(80), after(2005, 1)] },
    beats: [
      'You’ve got a fever, and it’s five in the morning, and you can’t get your legs to work.',
      'You’ve never missed it. You did it with a broken toe, and you did it on an airplane. You get one foot on the floor, and the floor goes sideways.',
      'zange: Lie down.',
      'player: I have to..',
      'zange: No. I do it.',
      'She takes the drum down, and she kneels in front of the statues in your spare del. She’s got the sleeves rolled up twice.',
      'zange: Good morning, goddesses. This is Zange. Khan is sick. She say sorry.',
      'She doesn’t know the words. You’ve done it in front of her for two years, and she’s never told you that. She plays it perfectly, with all the breaths in the right places, and where the words go, she does the numbers. Eins, zwei, drei. She does nine verses of numbers.',
      'The light’s sitting on her shoulder.',
      { choice: [
        { text: 'Tell her where Eejee is.', do: { bond: { zange: 5, eejee: 3 } }, then: [
          'player: They are on your shoulder.',
          'zange: Which?',
          'player: The left one.',
          'She does the rest of it without moving that arm, and it messes up her rhythm.',
        ] },
        { text: 'Lie there and listen.', do: { bond: { zange: 5 }, m: { energy: 10 } }, then: [
          'You don’t tell her, because then she’d stop moving that arm. You lie there with your face wet, and it’s only partly the fever.',
        ] },
      ] },
      'zange: Was it right?',
      'player: Yes.',
      'zange: I think they was surprised.',
      { do: { rstage: { zange: 4 }, m: { stress: -14, heresy: -8, gGodolphin: 3, gByerley: 3 } } },
    ],
  },
  // The last December.
  {
    id: 'khan.zange.december', trigger: 'turn', group: 'zLove', priority: 57,
    title: 'EIGHTEEN FOLDS',
    when: { all: [W, after(2005, 20), { flag: 'z_birthday' }, { notFlag: 'horror' }] },
    beats: [
      'Zange’s making buuz. It’s a practice batch. She’s got a list, and she’s counting on her fingers.',
      'zange: In February I am nineteen.',
      'player: Yes.',
      'zange: So we need more than last time. And I think, this year I say the peaceful winter first, and you put the arms on top.',
      { if: STEPPE, then: ['zange: And Emee must be on top of you, and then who is on top of Emee?', 'player: The goats.', 'zange: Okay. I write that.'], else: [{ if: COUPLE, then: ['zange: The soup lady bring her son. And Lüft must sit next to me. I want to hold her hand when the year is new, and yours on the other side.', 'player: Then how will you eat?', 'zange: Before.'], else: [{ if: BOTH, then: ['zange: The soup lady bring her son. And Lüft can pinch also. Hers look like potatoes.', 'player: They taste the same.'], else: ['zange: The soup lady bring her son. And I want to ask Lüft. If she not want, she can say no.', 'player: She can.'] }] }] },
      'You’re looking at the calendar on the wall behind her. It’s from the rice shop, and it stops at the thirty-first.',
      'zange: You is not listening.',
      'player: I am listening. February.',
      { choice: [
        { text: '“We’ll make three hundred.”', do: { bond: { zange: 5 }, m: { stress: 6 } }, then: [
          'zange: Three hundred.',
          'She writes it down. She does a very careful three.',
        ] },
        { text: '“You could make them without me.”', do: { bond: { zange: 1 }, m: { stress: 8 } }, then: [
          'zange: Why?',
          'player: If I’m busy.',
          'zange: It is one day in the year. You be not busy.',
          'She’s got flour on her nose, and she’s looking right at you.',
          'player: Okay.',
        ] },
      ] },
      'You wash your hands, and you help her pinch them shut. Hers have got eighteen folds. Yours have got nine or ten.',
    ],
  },
];

// ───────────────────────── days and evenings ─────────────────────────

const day = (id, title, when, beats, extra = {}) => ({ id: `khan.zange.s.${id}`, pool: 'social:zange', priority: 10, once: true, title, when, beats, ...extra });
const again = (id, when, beats, extra = {}) => ({ id: `khan.zange.s.${id}`, pool: 'social:zange', priority: 5, cooldown: 7, title: 'ZANGE', when, beats, ...extra });

const SOCIAL = [
  day('name', 'HER NAME', W, [
    'You’re teaching Zange to write her name in katakana. You’ve got the label maker, a stick, and some mud by the river.',
    'She does ザ, and it’s good. She does ン, and it comes out as ソ.',
    'player: That says Zasoge! Who is Zasoge?!',
    'zange: Is me?',
    'player: No! You are ZANGE!',
    'She does it eleven more times. She sticks her tongue out for the hard one. When it’s finally right, she steps back from it and stands there.',
    'zange: On the door at school it only say the number of the bed.',
    { choice: [
      { text: 'Print it out for her.', do: { bond: { zange: 6 } }, then: ['You print it, and she holds the label flat on her palm. She asks where it goes. You tell her that it goes wherever she wants, and she sticks it on her bowl.'] },
      { text: 'Write yours next to it.', do: { bond: { zange: 6 } }, then: ['You write yours next to it, about twice as big. She looks at the two of them, and she gets the stick and draws a box around both.', 'By the evening the river’s had them.'] },
    ] },
    { do: { m: { stress: -4 }, stats: { intelligence: 3 } } },
  ]),
  day('bakery', 'WHICH ONE', { all: [W, YET, JAPAN] }, [
    'There are thirty kinds of bread in the bakery behind the station, and you’ve told Zange that she can have any of them.',
    'It’s been a quarter of an hour. She’s got the tray in both hands, and she’s gone around the shop six times. Other people have started going around her.',
    'player: What is the matter?!',
    'zange: Which one is for me?',
    'player: The one that you like!',
    'zange: Who knows that?',
    { choice: [
      { text: 'Buy her one of each.', do: { m: { money: -4200, energy: 4 }, bond: { zange: 6 } }, then: ['It takes the two of you until Thursday to eat them all. She keeps a list. There’s a cross next to the one with curry, and a circle next to the melon bread, and then another circle around that.', 'zange: This one. I know it now.'] },
      { text: '“You do. Nobody else can.”', do: { bond: { zange: 5 }, stats: { charisma: 2 } }, then: ['She goes around one more time. She puts out the tongs, and she watches your face, and you look at the ceiling so that you won’t give it away.', 'She gets a melon bread. She’s so nervous that she drops it, and the shop makes you buy it.', 'zange: I like it with floor also.'] },
    ] },
    { do: { m: { stress: -3 } } },
  ]),
  day('haircut', 'A HAIRCUT', { all: [W, JAPAN] }, [
    'Zange cuts her own hair with a kitchen knife, and it shows, so you’ve sat her down on a crate with a towel around her neck.',
    'You’ve only ever done this to goats.',
    'player: Hold still!',
    'She holds so still that you check if she’s breathing. You cut a bit off the left, and then you cut a bit off the right to match, and then you do that a few more times.',
    'You turn her around to the mirror.',
    'player: Is it good?!',
    { if: NO, then: [
      'zange: No.',
      'player: No?!',
      'zange: This side is a different girl.',
      'You take her to a real one. It costs three thousand yen, and she sits in the big chair and says “shorter here, please”, and she’s so pleased about it that she bows to the scissors.',
      { do: { m: { money: -3000 }, bond: { zange: 6 } } },
    ], else: [
      'zange: Yes.',
      'It isn’t. One side’s over her ear, and the other one looks like something’s been at it. She says yes again. She tells you that it’s very good, and she wears her hood up until it’s grown out.',
      { do: { bond: { zange: 2 }, m: { stress: 2 } } },
    ] },
  ]),
  day('drumgame', 'THE DRUM GAME', { all: [W, JAPAN] }, [
    'You’ve brought Zange to the arcade to show her how the drum game’s done. You’re the best in Fuchū. You’ve got three of the ten names on the board.',
    'player: You hit it when the red one comes! Watch me!',
    'You get a ninety-one, and you’re sweating, and a little kid claps.',
    'Zange takes the sticks. She stands with her heels together. She hits every one of them, dead in the middle, without moving her face, and she goes on doing it for four songs.',
    'It says PERFECT. It’s never said that to you.',
    'player: How did you do that?!',
    'zange: It say when, and I hit. Is very clear.',
    'She has to put in three letters for the board. She looks at the buttons, and she looks at you.',
    { choice: [
      { text: '“Put your name!”', do: { bond: { zange: 6 } }, then: ['There are only three. She puts ZAN. She’s at the top of the board with you right under her, and she asks if she should go back and miss a few.', 'player: Don’t you dare!'] },
      { text: '“Again. I want to beat you.”', do: { bond: { zange: 4 }, m: { money: -1200 }, stats: { willpower: 3 } }, then: ['You play until you’ve got blisters. You get a ninety-four. She gets another perfect, and she says sorry, and you tell her that if she misses one on purpose, you’ll know.', 'She never does miss one.'] },
    ] },
    { do: { m: { stress: -6 } } },
  ]),
  day('wrestling', 'WRESTLING', { all: [W, JAPAN, { seen: 'khan.zange.boots' }] }, [
    'You’re teaching Zange to wrestle, on the grass by the river, in your proper jacket with no front.',
    'player: You lose when your knee touches the ground! Or your elbow! Come at me!',
    'She takes hold of you, and she falls over.',
    'player: You did that on purpose!',
    'zange: Yes. You like to win.',
    'player: I like to win when the other one is trying to KILL me!',
    'zange: Kill you?',
    'player: No! Not that! Only.. try to put me on the ground! For real!',
    'You’re on your back before you’ve finished saying it. There’s no air in you. Zange’s standing over you with her hands behind her back, and the sky’s very nice.',
    'zange: Was that right?',
    { choice: [
      { text: 'Get up. “Again!”', do: { bond: { zange: 6 }, stats: { strength: 6 }, m: { energy: -8 } }, then: ['You go down nine times. You win the tenth, because she’s laughing. You’d never heard it before. It’s sort of a hiccup, and it scares her, too.'] },
      { text: 'Lie there, and ask who taught her that.', do: { bond: { zange: 4 }, stats: { intelligence: 3 } }, then: ['zange: Third knight. He say, you is small, so do it before they know.', 'She thinks about it.', 'zange: He was the nice one.'] },
    ] },
  ]),
  day('statue', 'A STATUE', { all: [W, JAPAN, { flag: 'churchFound' }] }, [
    'You’re preaching outside the station, and Zange’s come along to hold the leaflets.',
    'You give it forty minutes. You do the flood, and you do the wolves. People walk around you like you’re a puddle.',
    'There’s a crowd in front of Zange.',
    'She hasn’t moved since you started. She’s got the leaflets out in front of her with a straight arm, and she isn’t blinking. A boy waves his hand in her face. Somebody’s mother puts a hundred-yen coin by her foot, and then a man does it, too.',
    'stranger: How does she do it?',
    { choice: [
      { text: 'Preach to the ones who’ve stopped.', eejee: 'godolphin', words: ['They’re listening.', 'Now. Tell them.', 'Louder.'], do: { stats: { charisma: 5 }, bond: { zange: 3 } }, then: ['You get in between them and her, and you tell them about the Second Goddess. Two of them take a leaflet. One of them asks if the statue does birthdays.'] },
      { text: 'Stand next to her, and hold still.', do: { bond: { zange: 6 }, stats: { willpower: 4 } }, then: ['You last for about a minute and a half. Then your nose itches.', 'stranger: That one’s not as good.'] },
    ] },
    'It comes to one thousand three hundred and forty yen. It’s more than the church has made all week. Zange asks if she can move her arm now.',
    { do: { m: { money: 1340, stress: -4 } } },
  ]),
  day('list', 'THINGS I LIKE', { all: [W, NO] }, [
    'Zange’s got a notebook, and she’s writing in it with her arm around it so that you can’t see.',
    'player: What is that?!',
    'zange: Is a list. Hisame say, if I not know what I like, I write down when it happen.',
    'She lets you look at it. She’s numbered them.',
    '~ 1 bread. 2 rain. 3 when the bus is warm. 4 the dog of the lady with the dog. 5 to be tired from running and not from the other thing.',
    'You want to ask her about the other thing, and you don’t.',
    'player: Am I on it?!',
    'She turns the page.',
    { choice: [
      { text: 'Look.', do: { bond: { zange: 5 } }, then: ['~ 9 Khan. 10 Khan when she is not so loud. 11 buuz.', 'player: I’m on it two times!', 'zange: Yes. But number nine is higher.'] },
      { text: 'Give it back without looking.', do: { bond: { zange: 7 } }, then: ['You give it back to her with your eyes shut.', 'zange: You not look?', 'player: It is yours!', 'She puts the notebook away. Then she tells you, very fast, that you’re number nine.'] },
    ] },
    { do: { m: { stress: -5 } } },
  ]),
  day('swear', 'BAD WORDS', { all: [W, JAPAN, { flag: 'churchFound' }] }, [
    'Zange’s dropped a hymnbook on her foot, and she’s standing there with her mouth shut and water in her eyes.',
    'player: You are allowed to swear!',
    'zange: What is swear?',
    'player: It is what you say when it hurts! It lets it out! Say after me! Goddesses’ tits!',
    'zange: Goddess tits.',
    'player: From the stomach!',
    'zange: GODDESS TITS!',
    'You hadn’t heard the door. It’s the priestess, and she’s got a visitor with her, in a very expensive coat, who’s thinking of giving something toward the roof.',
    'zange: My foot hurt.',
    { choice: [
      { text: '“She’s praying!”', do: { bond: { zange: 4, priestess: -1 }, stats: { charisma: 3 } }, then: ['stranger: Is she.', 'player: She is very devout!', 'The priestess doesn’t say anything to you until the evening. She does get a new window out of it.'] },
      { text: 'Take the blame.', do: { bond: { zange: 5 }, m: { heresy: 1 } }, then: ['player: I taught her that! Just now!', 'priestess: I know you did, Khan. Everyone does.', 'The visitor’s shoulders are shaking. She pays for the window.'] },
    ] },
    { do: { m: { stress: -6 } } },
  ]),
  day('late', 'LAST TO FIRST', { all: [W, JAPAN] }, [
    'You run eight laps with Zange, and you beat her on none of them.',
    'zange: Why you start so late?',
    'player: So that they hear me coming! They think that they have won, and then there I am! It ruins their day!',
    'zange: I go at the front always. Then I not see any faces.',
    'She runs a bit.',
    'zange: At the end I had to go back in to the middle, for the one they say. I not like it in the middle. Is all elbows.',
    { choice: [
      { text: 'Show her how to come from the back.', do: { bond: { zange: 5 }, stats: { speed: 5, stamina: 4 }, m: { energy: -6 } }, then: ['You make her hang on behind you until the last six hundred, and then you yell. She goes past you so fast that your hat comes off.', 'zange: Is fun! It is like stealing!'] },
      { text: 'Let her have the front.', do: { bond: { zange: 5 }, stats: { stamina: 6 } }, then: ['You sit behind her, and you let her have it. She’s got her chin up and her elbows in, and she looks around at the empty track in front of her for the entire last lap.'] },
    ] },
  ]),
  day('plant', 'A PLANT', { all: [W, JAPAN, FLORA] }, [
    'Flora’s given Zange a pot with a small green thing in it, and she’s told her to water it when it’s thirsty.',
    'Zange’s been sitting in front of it since yesterday.',
    'zange: How it say?',
    'player: Put your finger in the dirt! If it’s dry, then it’s thirsty!',
    'She puts her finger in the dirt.',
    'zange: Dry.',
    'She waters it. She puts her finger back in, and she keeps it there, so that she’ll know right away the next time.',
    'flora: Oh, sweetheart. You can take that out. You can check in the mornings.',
    { do: { bond: { zange: 4, flora: 3 }, m: { stress: -4 } } },
    'In three weeks it’s got four leaves. Zange says good morning to it after Eejee and before you.',
  ]),
  day('caviar', 'PURIKURA', { all: [W, JAPAN, { met: 'caviar' }, { not: { flag: 'oath', eq: 'caviar' } }] }, [
    'Caviar’s taken the two of you to a photo booth. It’s pink inside, and it talks.',
    'announcer: Make a cute face!',
    'Zange’s heels come together.',
    'zange: What is the cute face?',
    'caviar: Oh, no, you don’t have to! It says that to everyone! You just.. you know! Smile!',
    'zange: Is order?',
    'player: It is a machine!',
    'announcer: Three! Two! One!',
    'You get sixteen little stickers. You’re yelling in all of them. Caviar’s got her eyes shut in all of them. Zange’s at attention, and somebody’s drawn whiskers on her with the pen.',
    'She goes over them for a long time on the train.',
    'zange: This is the first one that is not for the file.',
    'caviar: What file?',
    'player: Do you want to keep them all?',
    'zange: One is for you. One is for the caviar girl. I need fourteen.',
    { do: { bond: { zange: 6, caviar: 3 }, m: { stress: -6, money: -400 } } },
  ]),
  day('flag', 'WHAT SHE SAW', { all: [W, NO, JAPAN, OATH_L, { notFlag: 'oathOut' }, { notFlag: 'oathLost' }, { notFlag: 'expelled' }, { here: 'luft' }, LUFT_RUNS] }, [
    'Zange’s started standing by the outer track in the evenings again, at the same pole.',
    'You go and stand next to her. Lüft’s out there with cotton in her ears, and she’s running until she can’t.',
    'zange: Before, I look at her to see where she is weak.',
    'player: And now?',
    'zange: Now also. Is hard to stop.',
    'She doesn’t point. She just tells you. It’s the last two hundred, and it’s the left side, and she drops her head when somebody claps.',
    { choice: [
      { text: 'Write it down.', eejee: 'darley', words: ['Remember that.', 'It’s useful.', 'Left side.'], do: { fn: addDrive(0.01), bond: { zange: -3 } }, then: ['You write it down. Zange watches the pencil.', 'zange: The man had also a small book.'] },
      { text: 'Don’t write it down.', do: { bond: { zange: 5 }, m: { heresy: 3 } }, then: ['You’ve already got the pencil out. You scratch your ear with it.', 'zange: She is very good. I hope she win.', 'You’re both cold, and neither of you has eaten.'] },
    ] },
  ]),
  day('steppegoats', 'THE GOATS', { all: [W, STEPPE] }, [
    'There are sixty goats, and Zange’s out there with them at dawn, standing at attention.',
    'player: What are you doing?!',
    'zange: They all look at me.',
    'player: They are goats! They look at everything!',
    'One of them has started to eat her sleeve. She lets it. She asks you if it has a name, and you tell her that Emee doesn’t give them names, and she thinks that’s sad for a while.',
    'By the end of the week they’ve all got one. She’s named them after the beds at school. Bed Three from the Window’s the one that ate the sleeve.',
    { do: { bond: { zange: 6 }, m: { stress: -8 } } },
  ], { priority: 25 }),
  day('steppeemee', 'ONE WORD', { all: [W, STEPPE] }, [
    'Emee doesn’t speak Japanese, or German, and Zange’s only got one word of Mongolian that’s any use. It means eat.',
    'You come back from the well, and they’re both sitting by the stove.',
    'emee: Eat.',
    'zange: Eat.',
    'They’ve got a bowl each. Emee nods, and Zange nods.',
    'emee: Eat?',
    'zange: Eat.',
    'Emee fills up her bowl again. She says something to you over her shoulder.',
    'emee: This one listens.',
    'It’s the nicest thing that you’ve ever heard her say about a person.',
    { do: { bond: { zange: 6, emee: 4 }, m: { stress: -8, energy: 6 } } },
  ], { priority: 24 }),
  day('steppesky', 'THE SKY', { all: [W, STEPPE, { month: [5, 6, 7, 8, 9] }] }, [
    'Zange’s lying flat on her back in the grass, and she’s holding on to it with both hands.',
    'player: Are you ill?!',
    'zange: No. It is very big. I think if I let go, I fall up.',
    'You lie down next to her. It is very big. You’d forgotten that, in Tokyo.',
    { if: LOVE, then: ['She lets go of the grass with one hand and takes yours.', 'zange: Now if I fall, you come also.', 'player: I will hold on to a goat!'], else: ['zange: At school there was the window. I could see one star, if I lie on the left side.', 'player: Which one was it?', 'It takes her until midnight to find it. You think that she might only be being polite to you.'] },
    { do: { bond: { zange: 6 }, m: { stress: -8 } } },
  ], { priority: 23 }),

  // The ones that come back.
  again('d.pre', { all: [W, YET, JAPAN] }, [{ random: [
    ['Zange’s swept your floor, and then the hall, and then the stairs. You find her on the road.', 'player: You can stop!', 'zange: Nobody say where it end.', 'You take the broom off her, and you sit down on the curb with her until her hands are warm.'],
    ['You ask Zange what she’d like to do today.', 'zange: Yes.', 'player: That isn’t.. What would you like?', 'zange: Yes, please.', 'You go for a run. She seems to like it.'],
    ['Zange’s waiting at the river with your lunch. You didn’t ask her to. She’s been there since breakfast, and the lunch has been there, too.', 'zange: It is still warm. I had it in the jacket.', 'It’s an egg.'],
    ['You tell Zange a joke. It’s the one about the camel and the tax collector. She listens to all of it.', 'zange: And then what they do to the camel?', 'player: No, that’s.. That is the end!', 'zange: Okay.', 'She looks worried about the camel until dinner.'],
    ['You say good morning to Zange, and she says good morning. You say that it’s cold, and she says that it’s cold. You say that you’re the queen of Bavaria.', 'zange: Yes.', 'player: Zange!', 'zange: You say it very loud.'],
  ] }, { do: { bond: { zange: 2 }, m: { stress: -3 } } }]),
  again('d.post', { all: [W, NO, JAPAN] }, [{ random: [
    ['zange: No.', 'player: I haven’t asked you anything!', 'zange: I practice.'],
    ['Zange’s got a scarf on, and she tells you that she picked it herself. It’s got ducks on it. She tells you where the shop is, and which shelf, and what the other scarves were.'],
    ['You want to run hills. Zange wants to run flat. You argue about it for ten minutes, and then you do rock paper scissors, and she always does rock.', 'You do scissors.'],
    ['Zange tells you that she’s had a bad day. She’s proud of it. She’s never told anybody that before.', 'player: What happened?!', 'zange: The bread fall. And a man push me. And then it rain, but the bad rain.', 'player: What do you want to do about it?', 'zange: I want to say it. Now I have said it.'],
    [{ if: { flag: 'kHome', eq: 'church' }, then: ['Zange’s teaching the soup lady how to say no to her son. You can hear the two of them behind the stove, and the soup lady’s hardly making a sound.'], else: ['Zange’s teaching a first-year how to say no. You can hear the two of them behind the gym, and the first-year’s hardly making a sound.'] }, 'zange: From the stomach.'],
  ] }, { do: { bond: { zange: 2 }, m: { stress: -4 } } }]),
  again('d.run', W, [{ random: [
    ['You run with Zange until it’s dark. She counts out loud for you, and when you’re about to throw up she counts slower.'],
    ['Zange runs with her elbows in and her chin up. You run with your mouth open. A dog’s chosen to come along with her and not with you.'],
    ['You do hill sprints. She’s up there each time before you are, holding out your water with a straight arm.'],
  ] }, { do: { bond: { zange: 2 }, stats: { stamina: 2, speed: 1 }, m: { stress: -2, energy: -3 } } }]),
  again('d.church', { all: [W, JAPAN, { flag: 'churchFound' }] }, [{ random: [
    ['You scrub the church floor together. She does it in straight lines, and you do it in circles, and you meet up in the middle and argue.'],
    ['It’s the soup lady’s day. Zange carries the pot for her, and she gets told about the soup lady’s hip, and her son, and her son’s wife. She says okay to all of it.'],
    ['The old women are teaching Zange a card game. She’s got no face at all, so she wins, and she’s made four hundred yen off them. She tries to give it back.', 'pilgrim: Don’t you dare, dear. I want to win it back.'],
  ] }, { do: { bond: { zange: 2, priestess: 1 }, m: { stress: -4, heresy: -1 } } }]),
  again('d.love', { all: [LOVE, JAPAN] }, [{ random: [
    ['Zange’s asleep on your shoulder on the train. You go four stops too far so that you won’t wake her.'],
    ['You’ve got mustard on your face. She licks her thumb and gets it off, in front of nine old women, and then she realizes that there are nine old women.'],
    ['zange: Can I hold the hand?', 'player: You don’t need to ask me each time!', 'zange: I like that you say yes.', 'You say yes.'],
    ['You tell her she’s the most beautiful thing that the goddesses have ever made. You tell her on the platform at Shinjuku, at your normal volume.', 'zange: Thank you. People is looking.', 'player: Let them look!', 'She’s bright red. She’s holding on to the back of your del.'],
    ['She gets up to go to the bakery at half past four. She puts her cold nose on your neck first, and she thinks it’s the funniest thing in the world. She’s right.'],
  ] }, { do: { bond: { zange: 3 }, m: { stress: -7 } } }], { priority: 6, cooldown: 4 }),
  again('d.steppe', { all: [W, STEPPE] }, [{ random: [
    ['Zange’s milking a goat. She asks it before she starts, and she says thank you when she’s done.'],
    ['You run all the way down off the hill, with Zange a length in front of you and the dog a length in front of her. There’s nobody to beat out here for a hundred kilometers.'],
    ['Zange’s fixed the stovepipe. She’s black to the elbows. Emee’s given her the good cup.'],
  ] }, { do: { bond: { zange: 3 }, m: { stress: -6 } } }], { priority: 8 }),
];

const eve = (id, title, when, beats, extra = {}) => ({ id: `khan.zange.e.${id}`, pool: 'evening:zange', priority: 10, once: true, title, when, beats, ...extra });
const EVENINGS = [
  eve('shoes', 'SHOES', W, [
    'Zange sleeps with her shoes on. You’ve only just noticed, because the blanket’s slid off.',
    'player: Why?!',
    'zange: If they say go, then is faster.',
    'player: Nobody is going to say go!',
    'zange: You say go very often.',
    { choice: [
      { text: 'Take them off her, and hide them.', do: { bond: { zange: 2 }, m: { stress: 2 } }, then: ['She lies there with her feet bare, and she doesn’t sleep at all. You can hear her toes. At three you get up and give them back.'] },
      { text: 'Put them right next to her pillow.', do: { bond: { zange: 6 } }, then: ['You put them where she can reach them. She tries it out a few times, and it takes her four seconds.', 'zange: Four is okay.', 'She’s asleep before you’ve turned the lamp down.'] },
    ] },
  ]),
  eve('count', 'ELEVEN', W, [
    'zange: I can count to eleven. In Japanese. You want to hear?',
    'player: Always!',
    'She does it. She holds up a finger for each one, and at eleven she has to think about it, and she holds up a foot.',
    'player: And what comes after that?!',
    'zange: I not know. It never was more than eleven bowls.',
    'You teach her twelve. She’s so excited about it that she wants to go on, and you’re both hoarse by the time you get to forty.',
    'She stops there.',
    'zange: Forty is enough for today.',
    { do: { bond: { zange: 5 }, m: { stress: -5 }, stats: { intelligence: 2 } } },
  ]),
  eve('book', 'THE SECOND GODDESS’S BOOK', W, [
    'You’re reading to Zange from the Second Goddess’s book. You know it by heart, so you’re really only turning the pages to be polite.',
    'zange: What is mercy?',
    'player: It’s when you could hurt somebody, and they’ve earned it, and you don’t.',
    'zange: Why you not?',
    'You open your mouth. You’ve explained that one to hundreds of people. You’ve explained it from a roof.',
    { choice: [
      { text: '“Because She asks us not to.”', do: { bond: { zange: 3 }, m: { heresy: -3 } }, then: ['zange: Ah. Is order.', 'player: It’s a kind of order.', 'zange: Okay. That one I understand.'] },
      { text: '“I don’t know.”', do: { bond: { zange: 6 }, m: { heresy: 2, gGodolphin: 1 } }, then: ['zange: You not know?', 'player: Not tonight.', 'She seems happier with that. She moves over so that you can put your feet up.', 'zange: Read the one with the boat.'] },
    ] },
  ]),
  eve('sumo', 'SUMO', { all: [W, JAPAN] }, [
    { if: { flag: 'kHome', eq: 'church' }, then: ['There’s sumo on the little television in the priestess’s kitchen. You’re standing on a chair.'], else: ['There’s sumo on the television in the lounge. You’re standing on the couch.'] },
    'player: Get under him! UNDER him, you magnificent whale!',
    'Zange’s next to you with her hands on her knees. She’s watching the referee.',
    'zange: He has a nice job. He just say who.',
    'player: Which one do you want to win?!',
    'zange: I can pick?',
    { choice: [
      { text: '“Pick one! Fight me for it!”', do: { bond: { zange: 6 }, m: { stress: -6 } }, then: ['She picks the small one. He gets thrown into the third row in about two seconds.', 'zange: Oh.', 'She picks him again the next day, and the day after that. On the last day of the tournament he wins one, and she makes a noise like a boiling egg.'] },
      { text: '“Mine. The big one.”', do: { bond: { zange: 3 }, m: { stress: -4 } }, then: ['The big one wins. She claps for him because you’re clapping. She’s looking at the small one, who’s got sand in his ear.'] },
    ] },
  ]),
  eve('phone', 'THURSDAY', { all: [W, { flag: 'zKeitai' }] }, [
    'It’s Thursday, and it’s six. Zange’s standing up. She was halfway through a buuz.',
    'She stands there until five past, and then she sits down and eats the other half.',
    'player: Does it still ring?',
    'zange: Not in the ears. In the legs.',
    { choice: [
      { text: 'Stand up with her next week.', do: { bond: { zange: 8 } }, then: ['The next Thursday you stand up, too. You stand there across from each other with your hands behind your backs, and at three minutes past your stomach growls.', 'She laughs so much that she sits down.', 'It’s only four minutes past.'] },
      { text: 'Ring her keitai at six next week.', if: JAPAN, do: { bond: { zange: 6 } }, then: ['The next Thursday at six it rings. She goes white. Then she looks at the little screen, and it says “Khan (is ok)”.', 'zange: Hello?', 'player: What do you want for dinner?!', 'You’re across the table from her. You do it on all the Thursdays after that.'] },
    ] },
    { do: { m: { stress: -4 } } },
  ]),
  eve('sick', 'SOUP', W, [
    'You’ve got a cold, and you’re being very brave about it, out loud.',
    'Zange’s made you a soup. It’s hot water with an egg in it.',
    'player: What is in this?!',
    'zange: Hot water. Egg.',
    'player: It is delicious!',
    'zange: You make the face.',
    'player: That is my face for delicious!',
    'zange: Okay. I also make this face.',
    'She sits there on the floor by your bed until you’ve finished it. She’s got her hand on the blanket about ten centimeters away from your foot, in case.',
    { do: { bond: { zange: 5 }, m: { stress: -6, energy: 8 } } },
  ]),
  eve('forty', 'THE THIRD FROM THE WINDOW', { all: [W, JAPAN, bz(50)] }, [
    { if: IN_D, then: ['It’s late, and the pipes are banging, and Zange’s counting under her breath.'], else: ['It’s late, and the stove’s nearly out, and Zange’s counting under her breath.'] },
    'player: What are you counting?',
    'zange: The beds. I do it so I know who is not there.',
    'player: At the school?',
    'zange: Yes. Bed one, Bed two. Bed nine go out in the spring when I was small. Bed twelve go out. They say it was very good. We stand up at breakfast.',
    'player: Did you know their names?',
    'zange: Bed nine had a tooth missing. She give me her jam.',
    { choice: [
      { text: 'Pray for Bed Nine.', do: { bond: { zange: 7 }, m: { heresy: -4, gGodolphin: 2 } }, then: ['You do Bed Nine, and you do Bed Twelve. She tells you the rest of them, and what she remembers. One of them could whistle. One of them wet the bed, and they all took turns to say that it was them.', 'It’s two in the morning when you get to forty.'] },
      { text: '“You’re not going to go out.”', do: { bond: { zange: 6 } }, then: ['zange: No. I am here.', 'She counts something else after that. You think it might be your tins.'] },
    ] },
    { do: { m: { stress: 2 } } },
  ]),
  eve('red', 'GRAPE JUICE', { all: [W, JAPAN, { flag: 'redMoved' }] }, [
    'Red Desire’s over for dinner. She’s brought her own glass, and she’s poured the grape juice for all three of you.',
    'reddesire: To the goddesses, who are with us in this room.',
    'zange: And Eejee.',
    'reddesire: And Eejee! Of course. Which side are they on, dearest Zange?',
    'zange: The left. Khan say so.',
    'reddesire: Good evening, Eejee.',
    'They’re both bowing to the coat stand. Eejee’s by the window, and they’re so bright that you can’t see the plates.',
    'zange: The soup was too hot. I burn my tongue.',
    'reddesire: Was it a trial?',
    'zange: No. It was soup.',
    'Red Desire thinks about that for the rest of the evening.',
    { do: { bond: { zange: 5, reddesire: 4, eejee: 2 }, m: { stress: -10, heresy: -3 } } },
  ]),
  eve('rain', 'RAIN', { all: [W, JAPAN] }, [
    'It’s raining so hard that the gutter’s come off, and Zange’s opened the window.',
    'player: It is coming IN!',
    'zange: Yes! I love it!',
    'You’d never heard her say that word about a thing. She’s got both arms out in it up to the shoulders.',
    'You put your arms out, too. The floor’s getting wet, and so’s your bed.',
    'zange: At school it mean no running in the yard. We lie in the beds, and nobody talk, and it go on the roof.',
    'You listen to it go on the roof.',
    { do: { bond: { zange: 5 }, m: { stress: -8 } } },
  ]),
  { id: 'khan.zange.e.d1', pool: 'evening:zange', priority: 5, cooldown: 4, title: 'ZANGE', when: W, beats: [{ random: [
    ['zange: Are you awake?', 'player: Yes!', 'zange: I am also awake.', 'player: And?', 'zange: Okay. Good night.'],
    ['You oil your drum, and she darns. It’s your sock, and your other sock. You sing, and she doesn’t ask you to stop, and you do two more.'],
    ['Zange brushes her teeth for exactly as long as you do. You go on for four minutes to test it. Your gums are bleeding, and so are hers.'],
    ['You teach her a card game. She keeps showing you her cards to ask if they’re good.', 'They’re very good, and you’ve lost.'],
    [{ if: STEPPE, then: ['Zange’s eating one of Emee’s dried curds, with her hand under her chin so that it won’t make crumbs. She looks up, and she holds it out to you. She’s sucked on it already.'], else: ['Zange’s eating a melon bread over the sink so that it won’t make crumbs. She looks up, and she holds it out to you. She’s never offered you the top half before.'] }],
    ['It’s cold. She’s warmed up two stones on the stove, and she’s wrapped them in towels, and she gives you the bigger one for your knee.'],
  ] }, { do: { bond: { zange: 2 }, m: { stress: -4 } } }] },
  { id: 'khan.zange.e.d2', pool: 'evening:zange', priority: 6, cooldown: 3, title: 'ZANGE', when: LOVE, beats: [{ random: [
    ['You’re on the floor with your back against her knees, and she’s braiding your hair. She does it like rope. You go to bed with it in, and it’s still holding on Thursday.'],
    ['zange: Tell me the one with the wolf.', 'You’ve told her it eleven times. She says the wolf’s lines with you now, very flatly.'],
    [{ if: { seen: 'khan.zange.s.plant' }, then: ['She kisses you good night. She says good night to Eejee, and to the plant, and then she thinks about it, and she comes back and does you again.'], else: ['She kisses you good night. She says good night to Eejee, and then she thinks about it, and she comes back and does you again.'] }],
    [{ if: STEPPE, then: ['You fight about the flap in the roof. She wants it open, and you want it shut, and it ends up open about a hand’s width, and you’re both unhappy about it, and you hold hands across the gap between the beds.'], else: ['You fight about the window. She wants it open, and you want it shut, and it ends up open about a hand’s width, and you’re both unhappy about it, and you hold hands across the gap between the beds.'] }],
    ['She’s asleep with her mouth open. Her shoes are over by the door.'],
  ] }, { do: { bond: { zange: 3 }, m: { stress: -8 } } }] },
];

// ───────────────────────── when she asks you ─────────────────────────

const inv = (kind, when, first, rest) => [
  { id: `khan.zange.i.${kind}`, pool: `invite:zange:${kind}`, priority: 10, once: true, title: first.title, when, beats: first.beats },
  { id: `khan.zange.i.${kind}2`, pool: `invite:zange:${kind}`, priority: 5, title: 'ZANGE', beats: [{ random: rest }, { do: { bond: { zange: 2 }, m: { stress: -4 } } }] },
];
const INVITED = [
  ...inv('konbini', W, { title: '700 YEN', beats: [
    'Zange’s waiting for you outside the konbini with seven hundred yen in her fist. She’s been holding it so tightly that the coins have left marks.',
    'zange: I buy you one also.',
    'player: You don’t have to pay for me!',
    'zange: I want to. I practice what I say.',
    'She goes up to the counter by herself. You watch her through the glass. She says it, and the clerk says something back, and it isn’t in what she’s practiced. Her ears start to go.',
    { choice: [
      { text: 'Stay outside.', do: { bond: { zange: 6 } }, then: ['You stay where you are, and you bite your sleeve. It takes a while. Then she’s coming out with two melon breads and a bag.', 'zange: They ask if I want a bag. And I say yes, please.', 'She’s never going to throw that bag away.'] },
      { text: 'Go in and help her.', do: { bond: { zange: 3 } }, then: ['player: She wants two melon breads! And a bag!', 'zange: ..I want to say it.', 'player: Oh. Say it!', 'She says it. The clerk’s already got them in the bag.'] },
    ] },
    { do: { m: { stress: -4 } } },
  ] }, [
    ['She buys you a melon bread. You buy her a tea. She says that this could go on forever, and she looks thrilled.'],
    ['There’s a new flavor. It’s green. Zange tries it, and she stands there for a while.', 'zange: No.', 'She’s so proud of that one that you buy her the normal kind.'],
    ['She’s got six hundred yen this time, and it’s all in ones and fives. The clerk counts it with her.'],
  ]),
  ...inv('river', W, { title: 'THE OLD BUILDING', beats: [
    'Zange wants to show you something, and it’s the old building by the river. They’re knocking it down.',
    'There’s a machine eating the third floor. You can see right into Room 6. The marker’s still on the wall.',
    'zange: That was the futon. That was the bowl.',
    'player: Are you sad?!',
    'zange: No. I think it is good that everybody can see it.',
    'The arm comes around, and the wall with the number on it goes. It makes a lot of dust. Zange salutes.',
    { choice: [
      { text: 'Salute, too.', do: { bond: { zange: 5 }, m: { stress: -5 } }, then: ['You salute with the wrong hand. She fixes it for you.'] },
      { text: 'Cheer.', do: { bond: { zange: 5 }, m: { stress: -6 } }, then: ['player: DOWN WITH IT! GRIND ITS BONES!', 'The man in the machine toots his horn at you. Zange says it, too, a bit later, without the bones.'] },
    ] },
  ] }, [
    ['You sit on the bank and throw stones. Hers go eleven hops, and yours go in.'],
    ['There’s a heron. Zange stands as still as it does, and they look at each other until it gives up.'],
    ['You walk down to the bridge and back. She tells you which windows had a light on in the winter when she lived here, and what she thinks they had for dinner.'],
  ]),
  ...inv('rain', W, { title: 'WET', beats: [
    { if: OUT, then: ['Zange’s standing in the middle of the baseball field by the river in the pouring rain, with no hood on, and she’s waving at you.'], else: ['Zange’s standing in the middle of the running track in the pouring rain, with no hood on, and she’s waving at you.'] },
    'It’s a very small wave. She’s got her elbow stuck to her side.',
    'player: You will catch your DEATH!',
    'zange: Come in it!',
    'So you go in it. You run one lap, and then you’re so wet that there’s no point in stopping. She’s jumping in the puddles, with both feet, very seriously, and she’s aiming for the deep ones.',
    'You get her in the back with a handful of mud. She turns around. You’ve got about a second to be sorry about it.',
    { do: { bond: { zange: 7 }, stats: { stamina: 3 }, m: { stress: -10, energy: -4 } } },
    'You get mud in your teeth, and in your drum, and in your rosary. It takes you two days to get it out of the beads.',
  ] }, [
    ['You sit in the bus shelter and watch it come down. She’s brought a towel this time.'],
    ['It stops raining as soon as you get there. She holds her hand out to check, and you wait with her for twenty minutes in case it starts again.'],
  ]),
  ...inv('bread', { all: [W, { seen: 'khan.zange.wages' }] }, { title: 'BEHIND THE BAKERY', beats: [
    'It’s half past seven in the morning, and Zange’s sent you a mail that said “come to the back door. now. is warm”.',
    'She’s in an apron that’s too big. She’s got flour in her eyebrows. There’s a tray on the wall behind her.',
    'zange: I make them. The baker say I can try.',
    'They’re melon breads. One of them looks like a melon bread. One of them looks like an accident.',
    'zange: This is the best one. Is for you. I eat that.',
    { choice: [
      { text: 'Eat the ugly one.', do: { bond: { zange: 7 }, m: { energy: 6 } }, then: ['You grab the ugly one and get it in your mouth before she can stop you. It’s burned on the bottom and raw in the middle.', 'player: It’s perfect!', 'zange: You is lying.', 'player: It’s mine, and it’s perfect!'] },
      { text: 'Split them both.', do: { bond: { zange: 6 }, m: { energy: 6 } }, then: ['You split them both down the middle. The two of you sit on the flour sacks with your shoulders touching, and she watches your jaw the entire time to see how it’s going.'] },
    ] },
  ] }, [
    ['They’ve got better. She’s made one with a face on it. It’s yelling, so you know who it is.'],
    ['The baker’s let her do the window. All of the loaves are lined up by height.'],
  ]),
  ...inv('stove', { all: [W, WINTER] }, { title: 'BY THE STOVE', beats: [
    'The stove at the church has gone out, and Zange’s asked you to come and help, because it’s an old one and you’re good with old ones.',
    'It’s the same kind that Emee’s got. You can do it with your eyes shut. You get your arm in up to the shoulder, and you pull out half a bird’s nest.',
    'player: There! Now you blow on it! Not like that! Like you’re angry!',
    'zange: I am not angry.',
    'player: Pretend!',
    'She thinks of something. You don’t know what it is. She blows, and it goes up with a whoomp that takes some of your eyebrow.',
    'You sit in front of it until your faces hurt. The priestess finds you there in the morning, and she says that you’re both black, and that there’s soup.',
    { do: { bond: { zange: 6, priestess: 2 }, m: { stress: -8, heresy: -2 } } },
  ] }, [
    ['You bake potatoes in the ash. She likes the skin, and you like the inside, so it works out.'],
    ['It’s too hot by the stove and too cold everywhere else. You both keep getting up and sitting down again.'],
  ]),
];

// ───────────────────────── dates ─────────────────────────

// The places are in luft.js (`dates`). Anywhere that isn't listed here plays the place's own line.
const TOWN = ['bakery', 'planetarium', 'aquarium', 'okubo'];
const AT = (...ids) => ({ all: [{ target: 'zange' }, JAPAN, { fn: (ctx) => ids.includes(ctx.date?.id) }] });
const zd = (id, title, when, beats, extra = {}) => ({ id: `khan.zange.date.${id}`, pool: 'date', priority: 20, once: true, title, sub: '{date}', when, beats, ...extra });
const DATES = [
  zd('first', 'WHAT IS A DATE', AT(...TOWN, 'riverbank', 'wrestling'), [
    'zange: What do I do on it?',
    'player: You come with me! And you have a nice time!',
    'zange: Okay. For how long?',
    'She’s ironed her jacket. She’s ironed yours, too, and it’s made of felt, and it’s never going to be the same.',
    'You’re both terrible at it. You keep walking in front, and she keeps walking two steps behind you, and you turn around to say something and she’s stopped, too.',
    'player: Next to me!',
    'zange: Which side?',
    { choice: [
      { text: '“You pick.”', do: { bond: { zange: 4 } }, then: ['She tries the left for a while, and then she tries the right.', 'zange: The left. Then Eejee can have that one.'] },
      { text: 'Give her your arm.', do: { bond: { zange: 4 } }, then: ['You stick your elbow out. She looks at it like it’s a trick, and then she takes it with both hands, like the rail on a bus.'] },
    ] },
    'By the end you’ve got it. You go around the block a few extra times, because you’ve only just gotten good at it.',
    { do: { m: { stress: -4 } } },
  ], { priority: 24 }),
  zd('menu', 'THE MENU', AT('okubo'), [
    'It’s got a menu, and the menu’s got forty things on it, and there’s a waiter with a pencil.',
    'You used to order for her. You keep your mouth shut, and it’s killing you.',
    'zange: What is good?',
    'stranger: Everything’s good, miss.',
    'She gives him a look that you’ve never seen on her before.',
    'zange: That is not a answer.',
    'You’ve got your fist in your mouth. The waiter tells her that the dumplings are from yesterday, and she has the noodles.',
    { do: { bond: { zange: 4 }, m: { stress: -5 } } },
  ]),
  zd('dance', 'SOMEBODY’S RADIO', AT(...TOWN, 'riverbank'), [
    'On the way home there’s a radio on a windowsill, and it’s playing something slow. Two old people are dancing to it on the pavement in their slippers.',
    'zange: What do they do?',
    'player: They’re dancing!',
    'zange: Is there a rule?',
    'You tell her that there isn’t, and that’s bad, so you make one up. It’s two steps, and turn. She’s got that straight away. You step on her feet, and she counts for you.',
    'She’s humming along by the end of it. It isn’t the counting one.',
    { do: { bond: { zange: 5 }, m: { stress: -6 } } },
  ]),
  zd('argue', 'WHOSE FAULT IT WAS', AT('planetarium', 'aquarium', 'okubo', 'wrestling'), [
    'You’ve missed the last train, and you’ve got a stone in your boot, and you’re having a fight about whose fault it is.',
    'zange: You say it is 23:40!',
    'player: I said that I THOUGHT that it was 23:40!',
    'zange: You say it very loud! So I think you know!',
    'You walk home along the tracks. It’s eleven kilometers. You don’t talk to each other for three of them, and then she stops, and she holds out her hand flat.',
    'zange: Give me the boot.',
    'She shakes the stone out. She keeps the boot until you’ve said sorry, and you say it on one leg.',
    { do: { bond: { zange: 5 }, stats: { stamina: 2 }, m: { stress: -4 } } },
  ]),
  zd('d', 'OUT WITH ZANGE', AT(...TOWN), [{ random: [
    ['She pays. She’s been saving up for it, and she puts it on the counter in piles.', 'zange: Today is from me.'],
    ['A man at the next table’s talking very loudly into his telephone. Zange leans over and tells him no. He hangs up.', 'She’s got her hand on yours under the table, and it’s shaking.'],
    ['You kiss her under a streetlight, and it goes out. You both look up at it.', 'zange: Was that us?', 'player: YES!'],
    ['She brings you home by the long way. She’s got it all worked out. There are four dogs on it.'],
    ['You talk, and she listens, and then you remember, and you ask her something and shut up. She talks for a quarter of an hour about yeast.'],
  ] }, { do: { bond: { zange: 2 }, m: { stress: -4 } } }], { priority: 12, once: false, chance: 0.5 }),
];

// ───────────────────────── words for her life ─────────────────────────

const castLife = {
  zange: {
    invites: [
      { kind: 'konbini', when: JAPAN, text: 'Zange: “konbini? I have 700 yen. I buy you one also”' },
      { kind: 'river', when: JAPAN, text: 'Zange: “I am by the river. there is something to see. come please”' },
      { kind: 'rain', when: { all: [JAPAN, { month: [6, 7, 9, 10] }] }, text: 'Zange: “it rains. come out”' },
      { kind: 'bread', when: { all: [JAPAN, { seen: 'khan.zange.wages' }] }, text: 'Zange: “come to the back door. now. is warm”' },
      { kind: 'stove', when: { all: [JAPAN, WINTER] }, text: 'Zange: “the stove is dead. you know stoves”' },
    ],
    mail: [
      { id: 'khz_awake', cooldown: 20, text: ['are you awake', 'I am awake', 'ok goodnight'] },
      { id: 'khz_eleven', once: true, text: 'I can count to 40 now! Forty is the number after 39' },
      { id: 'khz_eejee', when: JAPAN, cooldown: 24, text: 'say to Eejee good morning. I forget it today and then I am in the bus' },
      { id: 'khz_sorry', when: YET, once: true, text: ['Sorry', 'I not know for what. but maybe later something'] },
      { id: 'khz_no', when: { all: [NO, JAPAN] }, once: true, weight: 20, text: 'A man ask do I want a credit card. I say No! he say ok' },
      { id: 'khz_no2', when: NO, cooldown: 24, text: 'I say no 2 times today. 1 time it was wrong and I go back' },
      { id: 'khz_won', when: { lastRace: { won: true, recent: 2 } }, weight: 40, cooldown: 4, text: ['You win', 'I hold your jacket and I jump. it is dirty now. Sorry'] },
      { id: 'khz_won2', when: { all: [{ lastRace: { won: true, recent: 2 } }, NO] }, weight: 30, cooldown: 6, text: 'You start last again and I am very scared and then you win. please start in the middle' },
      { id: 'khz_lost', when: { all: [JAPAN, { lastRace: { placeGte: 4, recent: 2 } }] }, weight: 35, cooldown: 4, text: 'You not win. The soup lady say bad word at the TV. I also' },
      { id: 'khz_drum', cooldown: 24, when: JAPAN, text: 'A girl in the machine place is better than me now. I not mind. is a very small girl' },
      { id: 'khz_door', when: { all: [W, IN_D] }, cooldown: 24, text: 'the pipe is loud. I hit it with your shoe and now it is a different loud' },
      { id: 'khz_church', when: { all: [CHURCH, JAPAN] }, cooldown: 24, text: 'the priestess say I can sleep until 6. I try it. at 5 I am looking at the wall' },
      { id: 'khz_rain', when: { month: [6, 7, 9, 10] }, cooldown: 20, text: 'it rains. I love the rain' },
      { id: 'khz_snow', when: WINTER, cooldown: 24, text: 'It is snow. do we have to run in it' },
      { id: 'khz_oath', when: { all: [JAPAN, { flag: 'cruelties', gte: 2 }, { flag: 'oath' }] }, once: true, weight: 25, text: ['you was not nice to her today', 'I put your dinner on the stove'] },
      { id: 'khz_job', when: { all: [JAPAN, { seen: 'khan.zange.wages' }] }, once: true, text: 'the baker say I am early. I say sorry. he say no is good!' },
      { id: 'khz_love', when: { all: [LOVE, JAPAN, { seen: 'khan.zange.wages' }] }, cooldown: 14, weight: 20, text: ['I think of you at 5:20 and at 6:10', 'at 6:10 I burn a roll'] },
      { id: 'khz_love2', when: { all: [LOVE, JAPAN] }, once: true, weight: 20, text: 'The lady at the bus say who is that loud girl. I say she is mine' },
      { id: 'khz_love3', when: LOVE, cooldown: 24, weight: 14, text: 'you forget your hat. I have it on. it smell like you and goat' },
      { id: 'khz_steppe', when: STEPPE, cooldown: 12, weight: 20, text: 'I am with the goats. they say hello. bed 9 is pregnant' },
    ],
    goals: [
      { text: 'Learn to count to a hundred.' },
      { text: 'Find out what she likes, and write it down.', when: NO },
      { text: 'Say no to someone taller.', when: NO },
      { text: 'Eat at the right house on the right day.', when: JAPAN },
      { text: 'Make a melon bread that looks like one.', when: { all: [JAPAN, { seen: 'khan.zange.wages' }] } },
      { text: 'Learn how Khan smiles, so she can do it back.', when: LOVE },
    ],
    lines: {
      see: {
        _: ['Zange walked two steps behind {b} to the station and back.', 'Zange held the door for {b}, and then for eleven other people.'],
        flora: ['Zange watered Flora’s beans and asked each of them if it was enough.'],
        flight: ['Zange held a wing for Flight for two hours without being asked if she was tired.'],
        caviar: ['Zange and Caviar shared a melon bread on the fence and hardly said a word.'],
        trainer: ['Hisame-sama had Zange running turns with a sandbag on her left shoulder.'],
        reddesire: ['Red Desire read Zange a letter, and then Zange read it back to her.'],
      },
      train: ['Zange ran the outer track until the lights went off.', 'Zange did forty laps, and then did two more in case she’d counted wrong.'],
      rest: [{ when: NO, text: 'Zange slept until seven and told four people about it.' }, { when: YET, text: 'Zange was told to rest, so she sat on her bed with her hands on her knees.' }],
      out: ['Zange went to the shop and came back with the right change.', 'Zange walked home in the rain with her umbrella rolled up.'],
    },
  },
};

const chatter = {
  zange: [
    { when: YET, text: 'Zange’s waiting for you to tell her that she can sit down.' },
    { when: YET, text: 'Zange’s finished what you gave her to do. She did it twice.' },
    { when: YET, text: 'You ask Zange what she’s thinking about, and she says that she isn’t.' },
    { when: YET, text: 'Zange stands next to your chair. She gets up when you do.' },
    { when: NO, text: 'Zange tells you about her day. It takes a while, because she starts at half past four.' },
    { when: NO, text: 'You ask Zange if she wants some company. She thinks about it properly, and she says yes.' },
    { when: NO, text: 'Zange’s got a new word. It’s “maybe”. She’s been using it on everybody.' },
    'Zange’s picking the crust off a melon bread in one long strip. You don’t talk to her until she’s done.',
    'Zange hums while she sews. She stops when somebody walks by.',
    'You show Zange how to tie a proper knot. She’s better at it than you are by the third one.',
    'Zange’s ears turn toward the door before anybody knocks.',
    { when: { all: [JAPAN, { flag: 'churchFound' }] }, text: 'Zange’s telling the soup lady that her soup needs salt. The soup lady’s hugging her.' },
    { when: { all: [W, IN_D] }, text: 'The pipes are banging. Zange’s given each of them a number.' },
    { when: { flag: 'zStairs', eq: 'hid' }, text: 'Zange’s a bit slower than usual on the stairs. She goes down on the inside, with one hand on the wall.' },
    { when: { flag: 'zStairs', eq: 'found' }, text: 'Zange asks if you’ve heard from Lüft. You haven’t.' },
    { when: LOVE, text: 'Zange’s got her feet in your lap. She put them there herself, and she’s waiting to see if you’ll say anything.' },
    { when: LOVE, text: 'You talk about nothing for an hour. She corrects you on the price of flour.' },
    { when: { all: [STEPPE, SNOW] }, text: 'Zange comes in with snow on her ears and a goat under one arm. It was cold, she says.' },
  ],
};

const giftLines = {
  zange: {
    love: ['zange: For me? Not for the church? ...For me.', 'Zange opens it without tearing the paper. She folds the paper up, and she thanks you for that, too.'],
    like: ['zange: Thank you. I put it where I can see it.', 'Zange holds it in both hands, and she’s still holding it at bedtime.'],
    neutral: ['zange: Thank you. What it is for?', 'Zange puts it in the exact middle of her shelf.'],
    dislike: ['zange: Thank you. It is.. Thank you.', 'Zange looks at it from a few sides. She says that it’s very kind of you.'],
    repeat: ['zange: I have the first one still. Now I have a spare, if it die.'],
    items: {
      mandarins: ['zange: I know these. You take the outside off.', 'Zange peels one for you. It takes her about ten minutes, because she wants the peel in one piece.'],
      flowers: ['zange: What I do with them? ...Look? Okay. I look.', 'Zange stands the bouquet in her cup. She’s only got one cup, so she drinks out of yours for the week.'],
      chess: ['Zange reads it like a storybook. She likes the ones where the pawn gets there.'],
      phonecard: ['Zange doesn’t know who to call with it. She goes down to the payphone and calls you, and the two of you wave through the window for all fifty minutes.'],
      incense: ['zange: It smell like you.', 'Zange doesn’t burn it. She puts it in the drawer with her socks.'],
    },
  },
};

const diary = [
  { id: 'kh.z.found', once: true, priority: 12, when: W, tone: 'warm', text: 'Eejee found me a girl. She had one bowl and one cup. I am to look after her. Soap, ¥300. Second pillow, ¥980.' },
  { id: 'kh.z.no', once: true, priority: 12, when: NO, tone: 'warm', text: 'Zange said NO to me. I have written down the date, and the time, and I have thanked the Second Goddess. I do not think that Eejee liked it.' },
  { id: 'kh.z.attack', once: true, priority: 12, when: { all: [{ flag: 'luftHurt' }, { flag: 'zSeen' }] }, tone: 'flat', text: 'They asked me if I knew her. I said no. Noodles, ¥450. I could not eat them.' },
  { id: 'kh.z.attack2', once: true, priority: 8, when: { all: [{ flag: 'luftHurt' }, { flag: 'zSeen' }, ROOMIES, { notFlag: 'luftShutOut' }, { not: HATED }, between([2003, 19], [2003, 23])] }, tone: 'flat', text: 'Lüft asked me to do up her buttons today. I counted them. There are six.' },
  { id: 'kh.z.hid', once: true, priority: 12, when: { flag: 'zStairs', eq: 'hid' }, tone: 'flat', text: 'I am keeping something for Lüft. It is not a present.' },
  { id: 'kh.z.told', once: true, priority: 12, when: { all: [{ seen: 'khan.zange.stairs.visit' }, { notFlag: 'z_rail' }] }, tone: 'warm', text: 'Three steps. She held my sleeve for all three. Coal for the church, ¥2,400.' },
  { id: 'kh.z.told2', once: true, priority: 12, when: { flag: 'z_rail' }, tone: 'flat', text: 'Three steps. I held out my arm, and she used the rail. Coal for the church, ¥2,400.' },
];

export default {
  events: [...SEEN, ...ROOM, ...SEPTEMBER, ...ORDERS, ...LIFE, ...TELL, ...ROMANCE, ...SOCIAL, ...EVENINGS, ...INVITED, ...DATES],
  castLife,
  chatter,
  giftLines,
  diary,
};
