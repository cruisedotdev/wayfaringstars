// The horror, nights 7 to 10: the offerings, the village, and the door. All four nights are the last week
// of December 2005. The narration isn't on her side any more, and by the last night it says who it is.
import { hor, real, copyOf, offerings, give, asks, endNight, THINGS } from '../horror_mech.js';
import { willingly } from './door.js';
import { VOICE, EMEE_COPY } from './voices.js';

// What becomes of a thing once it's been on the table.
const TAKEN = {
  letters: 'You put your grandmother’s letters down in their elastic band. There are two hundred and six of them, and she writes slowly.',
  photo: 'You put the photograph down on its face. You try to remember what you were wearing in it, and you already can’t.',
  rosary: 'You’ve worn it for so long that it’s left a dent all the way around your wrist. It’s your mother’s. It was on the ground.',
  drum: 'You put the drum down. You give it one tap with your finger first. Your grandmother stretched that skin herself, on her knees in the yard, the winter you wouldn’t talk.',
  labels: 'You put the label maker down. It’s got half a word still in it.',
};
const taken = (ctx, id) => TAKEN[id] || (VOICE[id] ? VOICE[id].given : 'You put the medal down. It’s lighter than you thought it was, and that’s how much it weighed when you won it, too.');

// The table in front of the door: `need` things, tonight.
const table = (need, line) => [
  line,
  (ctx) => {
    const list = offerings(ctx.game);
    const want = real(ctx.game)[0] || null;
    return [{
      widget: 'quota',
      spec: { need: Math.min(need, list.length), have: list, want, bot: (r) => { const own = list.filter((x) => !x.person); const pool = r() < 0.75 && own.length >= need ? own : list; return pool.slice().sort(() => r() - 0.5).slice(0, need).map((x) => x.id); } },
      done: (c, ids) => {
        const got = (ids || []).filter((id) => list.some((x) => x.id === id));
        give(c.game, got);
        return [
          ...got.map((id) => (VOICE[id] ? `You say ${c.game.name(id)}’s name, and you put your hand flat on the table, and you lift it off again.` : taken(c, id))),
          ...got.filter((id) => VOICE[id]).map((id) => taken(c, id)),
        ];
      },
    }];
  },
];

export const ACT3 = [
  {
    id: 'khan.hor.n7', title: 'IN 3 DAYS', sub: '', card: true,
    beats: (ctx) => [
      { fx: 'horror', on: true },
      { fx: 'tab', title: 'IN 3 DAYS' },
      { fx: 'hum', bed: 'village', secs: 6 },
      'Snow.',
      'You’re standing in it. You’ve got one boot on.',
      'You know where this is. You’ve told people about it for years, and you’ve always told them that it was pretty.',
      'The church has been gone since you were six. The door’s still there. It’s standing up by itself in the snow with nothing on either side of it, and it’s shut.',
      'Somebody’s written on it in chalk.',
      { text: 'IN 3 DAYS', style: 'sys' },
      'player: In three days, what?',
      'eejee: ...',
      'player: Is it them? Are they coming here? For me?',
      'It’s for you.',
      'You start to cry, because you’re so happy. You’ve wanted this since you were six. You cry until it freezes on your face, and you can’t get your eyes open all the way.',
      '--',
      ...table(1, 'There’s a table in front of the door with a white cloth on it. They’d like one thing. It has to be yours.'),
      'You look away for a second, and the table’s empty, and the cloth hasn’t moved.',
      'Then it gets dark. There isn’t a moon. They want you to go and look at the well.',
      { widget: 'village', spec: { w: 9, h: 7, at: [4, 6], goal: [1, 2], id: 'well', name: 'The well', follow: false,
        marks: [[4, 5, 'A gatepost.'], [6, 4, 'A truck tire, with grass coming up through it.'], [2, 4, 'A dog’s chain.'], [7, 1, 'A wall about as high as your knee.']], bot: () => ({ looks: 1 }) } },
      'The picture dries in your hand.',
      'It’s only the well. The bucket’s on its side. There’s ice hanging off the beam where people kept on spilling it.',
      'It was the one place with water, so everyone ran to it, and the men had thought of that.',
      'You remember it as a church that burned down. You’ve always said it like that. You’ve never said how many people there were.',
      'There were forty-one.',
      { fx: 'thump', v: 0.35 },
      'In the picture there are footprints all around the well, coming in from every side. None of them go away from it again.',
    ],
  },

  {
    id: 'khan.hor.n8', title: 'IN 2 DAYS', sub: '', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const oath = g.state.flags.oath;
      return [
        { fx: 'horror', on: true },
        { fx: 'tab', title: 'IN 2 DAYS' },
        { fx: 'hum', bed: 'village', secs: 4 },
        'Snow. You’re standing in it. You’ve got no boots on.',
        { text: 'IN 2 DAYS', style: 'sys' },
        'The chalk’s darker tonight, and the writing’s the same as on the tapes.',
        'You can’t feel your feet, and you’ve stopped shivering. You think that means that you’re being looked after.',
        'It doesn’t mean that.',
        ...table(2, 'They want two things tonight. They’ve put out a chair for you, so that you can take your time.'),
        ...(oath ? [
          '--',
          `They ask you how ${g.name(oath)} is.`,
          'player: She’s going to be the greatest in the world. I promised you.',
          `You think about her face. You find that you can’t do the face. You can do it crying, and you can do it when she’s seen you coming down the corridor, and you haven’t got any others.`,
        ] : []),
        '--',
        'They want you to go home and look in.',
        { widget: 'village', spec: { w: 9, h: 7, at: [4, 6], goal: [7, 3], id: 'ger', name: 'Your house', follow: true,
          marks: [[4, 5, 'A gatepost.'], [6, 5, 'A truck tire, with grass coming up through it.'], [1, 2, 'The well.'], [5, 2, 'A bed frame.'], [8, 1, 'Somebody’s shoe.']], bot: () => ({ looks: 1 }) } },
        'It takes longer to come up tonight. You blow on it.',
        'It’s your house. It hasn’t burned down. There’s a lamp on in it.',
        'There are three bowls on the table and the food’s still steaming. One of the bowls is a small one with a fish on it. There’s a coat on the hook by the door at the height that you could reach.',
        'player: That’s not… We didn’t have time to eat. She made it, and we didn’t…',
        'eejee: ..?',
        'player: I’m not hungry!',
        'eejee: ..?',
        'They’ve asked you that every day for fourteen years. You’ve always thought that it was the goddesses who wanted to know.',
        { fx: 'thump', v: 0.4 },
        'You turn the picture over, and you walk back to the door in your own footprints.',
        'There’s a second set next to them. They’re a lot smaller than yours, and they’re running.',
      ];
    },
  },

  {
    id: 'khan.hor.n9', title: 'TOMORROW', sub: '', card: true,
    beats: (ctx) => [
      { fx: 'horror', on: true },
      { fx: 'tab', title: 'TOMORROW' },
      { fx: 'silence' },
      'It’s quiet.',
      'You didn’t know there was a noise until now. It’s been going since the winter you were six, down at the bottom of everything, and it’s stopped.',
      { text: 'TOMORROW', style: 'sys' },
      ...table(3, 'They want three things. You haven’t got much left.'),
      '--',
      'They don’t ask you to look at anything tonight.',
      'eejee: ..!',
      'It’s Eejee who wants you to. They’ve never pulled at you before. It’s like when somebody’s got hold of your sleeve.',
      { widget: 'village', spec: { w: 9, h: 7, at: [4, 6], goal: [4, 1], id: 'church', name: 'The church', follow: true, close: true,
        marks: [[4, 5, 'A gatepost.'], [1, 2, 'The well.'], [7, 3, 'Your house. The lamp’s out.'], [3, 3, 'Somebody’s glove.'], [5, 2, 'It’s warmer here.']], bot: () => ({ looks: 1 }) } },
      'It’s coming up very slowly. There’s the step. There’s the doorway, and it’s black in there, all the way back.',
      'There’s something in the doorway.',
      { prompt: 'It isn’t finished.', choice: [
        { text: 'Turn it over. Don’t look.', then: [
          'You turn it over and hold it face down against your chest with both arms.',
          'You can feel it getting warm. You stand there like that until it goes cold again.',
          'eejee: ...',
          'They’ve let go of your sleeve.',
          'When you turn it back over it’s only a picture of some snow.',
        ] },
        { text: 'Keep looking.', then: [
          { widget: 'picture', spec: { id: 'close', bot: () => null } },
          { fx: 'cut', ms: 2200, wait: true },
          'It’s a woman with a lamp.',
          'She’s holding it up over her head, as high as she can get it, so that you’ll see the way out from behind the stove. Her hair’s on fire. Her sleeve is on fire. She’s looking straight at you.',
          'You’ve always known what she looked like. You’ve said it for fourteen years as though it’s a thing that you’d forgotten.',
          'She cursed you. You remembered that part right. You wouldn’t go in when she called you, and you’d hid, and you’d been quiet, and she’d gone in there to look for you.',
          'She meant it for about as long as it takes to say it.',
          'Then she had no breath left to take it back with.',
          '--',
          'There were three lights over the roof that night. There was a red one, and a blue one, and an amber one. They’d come to see why it had gone so quiet.',
          'They found a little girl who’d believe anything if it was said to her kindly.',
          'So they reached down, and they took the last breath out of your mother’s mouth, and they put it in a light, and they gave it to you for a friend.',
          { fx: 'eejee', side: 'right' },
          'eejee: ..?',
          'Have you eaten.',
          'eejee: ..?',
          'Are you warm enough.',
          'eejee: ..!',
          'Put on your coat.',
          'That’s all Eejee ever said to you. They couldn’t say anything else. The rest of it was the three of them up there.',
          'player: …',
          'player: She’s my mother.',
          'The light gets so bright that the snow goes yellow all the way out to the road.',
          { prompt: 'The light is very close to you.', choice: [
            { text: '“Did you mean it?”', then: ['eejee: ...', 'Yes.', 'eejee: ..!', 'And then no. No, no, no. They’ve been trying to tell you no for fourteen years.'] },
            { text: '“I’m sorry I hid.”', then: ['eejee: ..!', 'You were six. That’s where you were supposed to be. It was the best place in the building.'] },
            { text: '“Why didn’t you tell me?!”', then: ['eejee: ..?', 'eejee: ..!', 'eejee: ...', 'They did. They told you every day.'] },
          ] },
          { do: { fn: (c) => { hor(c.game).truth = true; } }, silent: true },
          '--',
          'darley: Oh, little lamb.',
          'godolphin: You weren’t meant to look at that one, dear.',
          'byerley: Go to bed, greenhorn. We’ll be there tomorrow.',
        ] },
      ] },
    ],
  },

  {
    id: 'khan.hor.n10', title: 'TODAY', sub: 'Late December 2005', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const H = hor(g);
      const truth = H.truth;
      const mine = real(g)[0] || null;
      const toldRaid = g.state.flags.toldRaid;
      const say = (id) => {
        const d = VOICE[id].door;
        return { ...d, village: toldRaid === id ? d.village.told : d.village.real };
      };
      const c1 = copyOf(g, [mine]);
      const c2 = copyOf(g, [mine, c1]);
      const voices = [
        ...(mine ? [{ id: mine, real: true, ...say(mine) }, { id: `x-${mine}`, ...VOICE[mine].copy }] : [{ id: `x-${copyOf(g, [c1, c2])}`, ...VOICE[copyOf(g, [c1, c2])].copy }]),
        { id: `x-${c1}`, ...VOICE[c1].copy },
        { id: 'x-emee', ...EMEE_COPY },
      ];
      // A fixed order for this save, so a reload doesn't tell you anything.
      const order = voices.map((v, i) => ({ v, k: ((g.state.seed || 1) * (i + 3) * 7919) % 101 })).sort((a, b) => a.k - b.k).map((o) => o.v);
      const Q = [
        { id: 'eat', need: 'letters', label: 'What did you eat today?' },
        { id: 'met', need: 'photo', label: 'How did we meet?' },
        { id: 'village', need: 'rosary', label: 'What happened in my village?' },
        { id: 'want', need: 'drum', label: 'What do you want?' },
      ].map((q) => ({ id: q.id, label: q.label, off: H.given.includes(q.need) ? `You gave ${THINGS[q.need].label.replace(/^Your /, 'your ').replace(/^The /, 'the ')} away.` : null }));
      return [
        { fx: 'horror', on: true },
        { fx: 'tab', title: 'TODAY' },
        { fx: 'silence' },
        'You wake up in your own room, in the dark, in your own bed.',
        'You’re very thin. You smell awful. There’s a glass of water by the bed, and somebody has been changing it, because it’s clean.',
        truth ? 'The light at the end of the bed is very small tonight.' : 'Eejee is at the end of the bed.',
        'eejee: ..?',
        'You’ve been asleep for a long time, and it’s the last week of December, and it’s 2005.',
        'It’s today. We said that it would be today.',
        '~ We’ve been telling you what you do for four years. You get up at five. You pray. You find her on the outer track. Did you think that you were talking to yourself?',
        '--',
        { fx: 'glow', color: '#ff6f6f' },
        'We’re under the door. You can see us on the floorboards, red, and blue, and amber, and it’s warm, isn’t it? You’ve been so cold.',
        { fx: 'thump', v: 0.6 },
        'Somebody’s knocking.',
        mine ? 'It’s more than one person. They’re all talking at the same time.' : 'It’s three people. They’re all talking at the same time.',
        {
          widget: 'door',
          spec: { secs: 240, voices: order.map((v) => ({ id: v.id, hello: v.hello, eat: v.eat, met: v.met, village: v.village, want: v.want })), questions: Q, asks: asks(g),
            bot: (r) => { const x = r(); return x < 0.45 && mine ? { open: mine } : x < 0.6 ? { open: order[0].id } : x < 0.8 ? { lights: true } : { shut: true }; } },
          done: (c, res) => (res?.lights ? LIGHTS
            : res?.open && mine && res.open === mine ? opened(c, mine, truth)
              : res?.open ? WRONG : SHUT),
        },
      ];
    },
  },
];

const LIGHTS = [
  'You get out of bed. Your legs won’t hold you, so you go across the floor on your hands and knees.',
  'You don’t open the door to any of them. You put your hand down flat in the light, where it comes in underneath.',
  'It’s so warm.',
  'darley: There you are.',
  'eejee: ..!',
  'eejee: ..!',
  'eejee: ..!',
  'You’ve stopped listening to that one.',
  { do: { fn: endNight('psychosis') }, silent: true },
];
const WRONG = [
  'You open the door.',
  'There’s nobody there. There’s only us.',
  'The voice says thank you, and it’s still your friend’s voice when it starts, and it isn’t when it finishes.',
  'eejee: ..!',
  'godolphin: Shh. She did very well.',
  { do: { fn: endNight('psychosis') }, silent: true },
];
const SHUT = [
  'You don’t open it. You’ve got the blanket over your head and both your hands over your ears.',
  'They stop, one after the other. The last one goes on for a long time, and she’s hoarse by the end, and she says your name wrong because she’s crying. Then that one stops as well.',
  'You held the door. You held it against everybody.',
  'You’re not going to be able to do it again tomorrow.',
  { do: { fn: endNight('offerance') }, silent: true },
];

function opened(ctx, id, truth) {
  const name = ctx.game.name(id);
  if (truth) {
    return [
      'You open the door.',
      { do: { flags: { cameFor: id } }, silent: true },
      ...willingly(id, name),
      'eejee: ...',
      'The yellow light goes past you, and out over her shoulder, and it stops at the end of the corridor for a second and looks back.',
      'player: I’ve eaten. I’m going to eat. I’ve got my coat.',
      'eejee: ..!',
      'And it goes out.',
      { do: { fn: endNight('clairvoyance') }, silent: true },
    ];
  }
  return [
    'You open the door.',
    `It’s ${name}. It’s really her. She’s out of breath, and she’s got the wrong coat on.`,
    'We’re right behind her. She can’t see us. She’s standing in all three of us, and it’s only you who can see what color she is.',
    'byerley: Shut it.',
    { check: { stat: 'willpower', dc: 760, label: 'Look at her, and not at us' },
      pass: [
        { do: { flags: { cameFor: id } }, silent: true },
        ...willingly(id, name),
        'You don’t look over her shoulder. You can feel us there, all the way down the stairs, and you don’t turn around.',
        { do: { fn: endNight('clairvoyance') }, silent: true },
      ],
      fail: [
        'You look over her shoulder.',
        `You shut the door on ${name}. She’s got her hand in it. She screams, and you say sorry to her, and you push until it closes.`,
        { do: { fn: endNight('psychosis') }, silent: true },
      ] },
  ];
}
