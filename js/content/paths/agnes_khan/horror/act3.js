// The horror, nights 12 to 15: the offerings, the village, and the door. All four nights are the last week
// of December 2005. The narration isn't on her side any more, and by the last night it says who it is.
import { hor, real, copyOf, offerings, give, asks, weak, honest, endNight, THINGS } from '../horror_mech.js';
import { called, willingly } from './door.js';
import { VOICE, EMEE_COPY } from './voices.js';
import { night, home } from './act1.js';

// What becomes of a thing once it's been on the table.
const TAKEN = {
  letters: 'You put your grandmother’s letters down in their elastic band. There are two hundred and six of them, and she writes slowly.',
  photo: 'You put the photograph down on its face. You try to remember what you were wearing in it, and you already can’t.',
  rosary: 'You’ve worn it for so long that it’s left a dent all the way around your wrist. The beads are still warm when you put it down.',
  drum: 'You put the drum down. You give it one tap with your finger first. Your grandmother made it for you, the spring that you started talking again.',
  labels: 'You put the label maker down. It’s got half a word still in it.',
};
const taken = (ctx, id) => TAKEN[id] || (VOICE[id] ? VOICE[id].given : 'You put the medal down. It hardly weighs anything.');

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

// She never looked behind her: there isn't a face in the picture, and she isn't told whose it was.
const NEVER = [
  { fx: 'silence' },
  'You never turned around. There was somebody there the entire time, close enough to touch your hair, and you looked at the church until your eyes watered.',
  'You’re back in front of the table. You get the picture out of your shirt.',
  { widget: 'picture', spec: { fire: false, bot: () => null } },
  'There’s something in the window. You can’t tell what it is. You’d have to look at it for longer than you want to.',
  'You turn it over and hold it face down against your chest with both arms.',
  'You can feel it getting warm. You stand there like that until it goes cold again.',
  'eejee: ...',
  'They’ve let go of your sleeve.',
  'When you turn it back over it’s only a picture of some snow.',
  { fx: 'photo' },
];
// She did.
const turned = (c) => [
  { fx: 'cut', ms: 2000, wait: true },
  'You’re sitting in the snow. You’ve been screaming, and your throat’s bleeding. You can taste it.',
  'There isn’t anybody behind you now. There’s a flat place in the snow where somebody was standing, and it’s right up against yours.',
  'The picture’s still inside your shirt, and it’s still coming up. You can feel it. It’s getting hot.',
  { widget: 'picture', spec: { fire: true, bot: () => null } },
  { fx: 'photo' },
  'It’s your mother. She’s halfway out of the window.',
  'Her hair’s on fire. Her sleeve is on fire, and she’s got the lamp off the church wall in her other hand, and she’s holding it up as high as it’ll go. Her mouth’s open.',
  'You weren’t there for this part. You were in the box by the door with your fingers in your ears.',
  'You could see that window from your bed. So she could see your bed from that window.',
  'She isn’t screaming at you. She’s just seen that your house isn’t burning. That’s what that face is.',
  '--',
  'After that it hurt her for about an hour. Then you climbed out of the box without a mark on you, and she said what she said to you, and she meant it. People do, when they’re burning.',
  'You told her that you’d go with her tomorrow. She’d stopped shaking, so you thought that she’d finished.',
  'She had one breath left over. You were talking, and you missed it.',
  ...(hor(c.game).letter ? ['So it wasn’t the mitten. She was still breathing when you took it away.'] : []),
  'It was a question.',
  '--',
  'There were three lights over the roof that night. There was a red one, and a blue one, and an amber one. They’d come to see what all the noise was.',
  'They found a little girl who’d believe anything, if it was said to her kindly.',
  'So they reached down, and they took that last breath out of your mother’s mouth, and they put it in a light, and they gave it to you for a friend.',
  { fx: 'eejee', side: 'left' },
  'eejee: ..?',
  'Are you hurt?',
  'That’s the one. That’s what she was asking you.',
  'eejee: ..?',
  'Have you eaten?',
  'eejee: ..!',
  'Put your boots on. It’s nearly dark.',
  'That’s all Eejee ever said to you. They couldn’t say anything else. The rest of it was the three of them up there.',
  'player: …',
  'player: She’s my mother.',
  'The light gets so bright that the snow goes yellow all the way out to the road.',
  { prompt: 'The light is very close to you.', choice: [
    { text: '“Was it my fault?”', then: ['eejee: ..!', 'No.', 'eejee: ..!', 'No. No, no, no. They’ve been trying to tell you that for fourteen years.'] },
    { text: '“I said I’d come tomorrow.”', then: ['eejee: ...', 'They know that you did. They heard you. It was the last thing that they ever heard.'] },
    { text: '“Why didn’t you tell me?!”', then: ['eejee: ..?', 'eejee: ..!', 'eejee: ...', 'They did. They told you every day.'] },
  ] },
  { do: { fn: (c) => { hor(c.game).truth = true; } }, silent: true },
  '--',
  'darley: Oh, little lamb.',
  'godolphin: You weren’t meant to look at that one, dear.',
  'byerley: Go to bed, greenhorn. We’ll be there tomorrow.',
];

// The walk to the church, with somebody else out there, who only comes closer while Eejee's light is out. If he
// gets to you it starts again, and the first time it costs a question on the last night. After two of those he's
// gone to look somewhere else. Once she's got the picture, whether she turns around is up to her (`turned`).
const church = (again) => ({
  widget: 'village',
  spec: { w: 9, h: 7, at: [4, 6], goal: [4, 1], id: 'church', name: 'The church', follow: again < 2 ? 'man' : false, close: true, again,
    marks: [[4, 5, 'A gatepost.'], [1, 2, 'The pump.'], [7, 3, 'Your house. The lamp’s out.'], [3, 3, 'Somebody’s glove.'], [5, 2, 'It’s warmer here.']], bot: (r) => ({ looks: 1, caught: again < 1 && r() < 0.3, turned: r() < 0.65 }) },
  done: (c, res) => {
    if (!res?.caught) return [...(again ? ['You didn’t see him this time. You looked for him all the way there.'] : []), ...(res?.turned ? turned(c) : NEVER)];
    const first = !hor(c.game).caught;
    hor(c.game).caught += 1;
    return [
      { fx: 'silence' },
      ...(first ? [
        'He puts the lamp down first, very carefully, so that it won’t go out.',
        'He speaks to you in your own language. He says that it’s all right, and that you can come out now.',
        { fx: 'cut', ms: 1600, wait: true },
        'You wake up in your bed. There’s snow in your hair, and there’s a taste in your mouth like you’ve been sucking on a coin.',
        'You had something that you were going to ask her at the door. You can’t think what it was.',
        { text: 'One question fewer on the last night', style: 'sys' },
      ] : [
        { fx: 'cut', ms: 1200, wait: true },
        'You wake up in your bed again. Your hands smell of lamp oil.',
      ]),
      'eejee: ..!',
      'They’ve got hold of your sleeve. They want you to go back.',
      church(again + 1),
    ];
  },
});

export const ACT3 = [
  {
    id: 'khan.hor.n12', title: 'IN 3 DAYS', sub: '', card: true,
    beats: (ctx) => [
      ...night(12, 'It’s getting dark', 'IN 3 DAYS'),
      { fx: 'clip', line: 'Have you eaten?' },
      { fx: 'hum', bed: 'village', secs: 6 },
      'Snow.',
      'You’re standing in it. You’ve got one boot on.',
      'You know where this is. When people ask you about it, you say that your parents are with the goddesses, and they stop asking.',
      'The church has been gone since you were six. The door’s still there. It’s standing up by itself in the snow with nothing on either side of it, and it’s shut. There’s an iron bar across it. The bar’s on the outside.',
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
      'Then it gets dark. There isn’t a moon. They want you to go and look at the pump.',
      { widget: 'village', spec: { w: 9, h: 7, at: [4, 6], goal: [1, 2], id: 'pump', name: 'The pump', follow: false,
        marks: [[4, 5, 'A gatepost.'], [6, 4, 'A truck tire, with grass coming up through it.'], [2, 4, 'A battery out of a radio.'], [7, 1, 'A wall about as high as your knee.']], bot: () => ({ looks: 1, caught: false }) } },
      'You’re in front of the door again, and you don’t remember walking back. The picture’s dry.',
      'It’s only the pump. Your father looked after it. There’s ice hanging off the spout as thick as your arm. There are buckets all around it, and some of them are hats.',
      'It was the only water. Everybody who wasn’t in the church ran to it, and the men had thought of that.',
      'You think of it as the night that the church burned down. You’ve never once thought about how many people lived there.',
      'There were ninety-four.',
      { fx: 'snd', name: 'pump', far: true, v: 0.8, pan: -0.5 },
      'In the picture there are footprints all around it, coming in from every side. None of them go away from it again.',
    ],
  },

  {
    id: 'khan.hor.n13', title: 'IN 2 DAYS', sub: '', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const oath = g.state.flags.oathLost ? null : g.state.flags.oath;
      return [
        ...night(13, 'There’s somebody behind you', 'IN 2 DAYS'),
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
        { fx: 'paper', which: 'names' },
        '--',
        'They want you to go home and look in.',
        { widget: 'village', spec: { w: 9, h: 7, at: [4, 6], goal: [7, 3], id: 'house', name: 'Your house', follow: 'child',
          marks: [[4, 5, 'A gatepost.'], [6, 5, 'A truck tire, with grass coming up through it.'], [1, 2, 'The pump.'], [5, 2, 'A bed frame.'], [8, 1, 'Somebody’s shoe.']], bot: () => ({ looks: 1 }) } },
        'Your legs take you in over the step, and the door shuts behind you. You pull at it with both hands, and it won’t move.',
        'Then the lamp comes on again, and it’s your house. It was the last one in the row, and they ran out of gasoline.',
        'There’s your bed, and the box by the door with its lid shut. There’s the table, with a plate on it and a bowl turned over on top, because she always left you the last dumpling.',
        'player: I ate it. I’d already eaten it, when they… I was eating it, and she was over there, and I was…',
        'eejee: ..?',
        'player: I’m not hungry!',
        'eejee: ..?',
        'Eejee has asked you that every day for fourteen years. You’ve always thought that it was the goddesses who wanted to know.',
        { fx: 'thump', v: 0.4 },
        'There are wet footprints on the floor. They’re a lot smaller than yours, and they go to the box, and they stop there.',
        'You can hear engines.',
        'You know what you’re supposed to do. You were told. You’re twenty years old, and you’re much too big for it.',
        'You lift up the lid and get in, and you fit.',
        { widget: 'box', spec: { bot: (r) => ({ found: r() < 0.4 ? 1 : 0 }) }, done: (c, res) => [
          { fx: 'cut', ms: 1400, wait: true },
          'You’re kneeling in the snow in front of the door with the chalk on it. Your fingers are still in your ears, and you have to pull them out one at a time. There’s blood under the nails.',
          ...(res?.found ? ['They never found you. You were six, and you were so good at it, and they never found you. Tonight they did.'] : []),
          'He’d said that he’d come back for you. You only got out of there because he hadn’t.',
        ] },
      ];
    },
  },

  {
    id: 'khan.hor.n14', title: 'TOMORROW', sub: '', card: true,
    beats: (ctx) => [
      ...night(14, 'He’s looking for you', 'TOMORROW'),
      { fx: 'silence' },
      { fx: 'buttons', mode: 'silent' },
      'It’s quiet.',
      'You didn’t know there was a noise until now. It’s been going since the winter that you were six, down at the bottom of everything, and it’s stopped.',
      { text: 'TOMORROW', style: 'sys' },
      ...table(3, 'They want three things. You haven’t got much left.'),
      '--',
      'They don’t ask you to look at anything tonight.',
      'eejee: ..!',
      'It’s Eejee who wants you to. They’ve never pulled at you before. It’s like when somebody’s got hold of your sleeve.',
      'There’s a lamp down by the road, and it isn’t Eejee. It goes from house to house, and it stops for a while at each one.',
      church(0),
    ],
  },

  {
    id: 'khan.hor.n15', title: 'TODAY', sub: 'Late December 2005', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const H = hor(g);
      const truth = H.truth;
      // If there's nobody left who'd come, and she told the counselor the truth, then it's her.
      const mine = real(g)[0] || (honest(g) ? 'counselor' : null);
      const at = home(ctx); const labels = !H.given.includes('labels');
      const toldRaid = g.state.flags.toldRaid;
      const say = (id) => {
        const d = VOICE[id].door;
        return { ...d, village: toldRaid === id ? d.village.told : d.village.real };
      };
      const c1 = copyOf(g, [mine]);
      const c2 = copyOf(g, [mine, c1]);
      // Three of them. If somebody real is coming, one of the others is doing her voice.
      const other = { id: `x-${c1}`, ...VOICE[c1].copy }; const emee = { id: 'x-emee', ...EMEE_COPY };
      const voices = mine ? [{ id: mine, real: true, ...say(mine) }, { id: `x-${mine}`, ...VOICE[mine].copy }, (g.state.seed || 1) % 2 ? emee : other]
        : [{ id: `x-${c2}`, ...VOICE[c2].copy }, other, emee];
      // A fixed order for this save, so a reload doesn't tell you anything.
      const order = voices.map((v, i) => ({ v, k: ((g.state.seed || 1) * (i + 3) * 7919) % 101 })).sort((a, b) => a.k - b.k).map((o) => o.v);
      const Q = [
        { id: 'eat', need: 'letters', label: 'What did you eat today?' },
        { id: 'met', need: 'photo', label: 'How did we meet?' },
        { id: 'village', need: 'rosary', label: 'What happened in my village?' },
        { id: 'want', need: 'drum', label: 'What do you want?' },
        { id: 'time', label: 'What time is it?' },
      ].map((q) => ({ id: q.id, label: q.label, off: q.need && H.given.includes(q.need) ? `You gave ${THINGS[q.need].label.replace(/^Your /, 'your ').replace(/^The /, 'the ')} away.` : null }));
      return [
        ...night(15, 'Don’t let them in', 'TODAY'),
        { fx: 'silence' },
        at.room === 'kitchen' ? 'You wake up in the church kitchen, in the dark, on your own bench.' : 'You wake up in your own room, in the dark, in your own bed.',
        `You’re very thin. You smell awful. There’s a glass of water by ${at.room === 'kitchen' ? 'your head' : 'the bed'}, and somebody has been changing it, because it’s clean.`,
        // The bowl on the shelf, since the fourth night (evenings.js).
        'There’s a bowl on the shelf, and it’s empty. You’ve been filling it for us every night. It was a sweet thought. We don’t drink milk.',
        'You do. You get up at three with your eyes shut, and you hold it in both hands, and you drink it, and you lick the bowl. Then you go back to bed. You haven’t kept anything else down for months.',
        ...(weak(g) ? [
          'You forgot about it a lot, though. You can’t sit up without holding on to the wall.',
          { text: 'One question fewer on the last night', style: 'sys' },
        ] : ['You’d be dead by now if you hadn’t. We only noticed it last week. We’d very much like to know who’s been waking you up for it.']),
        truth ? 'The light at your feet is very small tonight.' : 'Eejee is at your feet.',
        'eejee: ..?',
        'You’ve been asleep for a long time, and it’s the last week of December, and it’s 2005.',
        'It’s today. We said that it would be today.',
        '~ We’ve been telling you what you do for four years. You get up at five. You pray. You find her on the outer track. Did you think that you were talking to yourself?',
        '--',
        'We’re under the door. You can see us on the floorboards. You thought that it was only the light in the corridor. It’s warm, isn’t it? You’ve been so cold.',
        'Three people are coming to your door tonight. They’re coming one at a time, and you’re going to know every one of them.',
        'If you send one of them away, she won’t come back.',
        'You know that you can’t go by a voice. You had a tape about it. So nobody’s going to talk tonight.',
        labels ? `Your label maker’s on the ${at.room === 'kitchen' ? 'table' : 'desk'}. You’ll print out whatever you want to know and push it under the door, and she can write down the answer and push it back.`
          : `You go to get your label maker, and you remember where it is. There’s a notebook on the ${at.room === 'kitchen' ? 'table' : 'desk'}. You’ll write down whatever you want to know and push it under the door, and she can write down the answer and push it back.`,
        {
          widget: 'door',
          spec: { secs: 360, voices: order.map((v) => ({ id: v.id, real: !!v.real, hello: v.hello, eat: v.eat, met: v.met, village: v.village, want: v.want, time: v.time })), questions: Q, asks: asks(g),
            hand: !labels, stolen: !labels, room: at.room, weak: weak(g), look: { bowl: 'ring', otherBed: H.given.includes('luft') || !at.mine ? 'stripped' : 'made', given: H.given }, sees: lastLook(H, at),
            bot: (r) => {
              const x = r(); const to = (i) => ({ open: order[i].id, sent: order.slice(0, i).map((v) => v.id) });
              return x < 0.45 && mine ? to(order.findIndex((v) => v.id === mine)) : x < 0.62 ? to(Math.floor(r() * 3)) : x < 0.74 ? { left: true, sent: order.map((v) => v.id) } : x < 0.86 ? { lights: true } : { shut: true, sent: order.slice(0, Math.floor(r() * 3)).map((v) => v.id) };
            } },
          done: (c, res) => {
            const her = mine && { name: called(c.game, mine), sent: !!res?.sent?.includes(mine) };
            return res?.lights ? LIGHTS : res?.left ? left(her) : res?.open && res.open === mine ? opened(c, mine, truth) : res?.open ? wrong(her) : shut(her);
          },
        },
      ];
    },
  },
];

// What's left in the room on the last night.
function lastLook(H, at) {
  const gone = (id) => H.given.includes(id);
  const all = {
    photo: gone('photo') ? 'There used to be something there.' : 'You and Flora. You’re fourteen. You remember that day.',
    letters: gone('letters') ? null : 'Your grandmother’s letters. The last one says to eat.',
    drum: gone('drum') ? null : 'Your drum. She made it for you.',
    shelf: 'You carved all three of us out of a fence post. It was a nice likeness.',
    window: 'It’s snowing.', stove: 'Somebody’s lit it for you.', coat: 'Somebody’s washed your coat.',
    bed: at.mine && gone('luft') ? 'You can’t remember who that was for.' : null,
  };
  return Object.fromEntries(Object.entries(all).filter(([, v]) => v));
}

const LIGHTS = [
  'You don’t open the door to any of them. You put your hand down flat in the light, where it comes in underneath.',
  'It’s so warm.',
  'darley: There you are.',
  'eejee: ..!',
  'eejee: ..!',
  'eejee: ..!',
  'You’ve stopped listening to that one.',
  { fx: 'paper', which: 'you', data: { end: 'You came down here to us. We were so pleased.' } },
  { do: { fn: endNight('psychosis') }, silent: true },
];
// These two are read on a black page (ui/khan/dark.js), and Psychosis puts the page back.
// her: { name, sent } if somebody real was coming, and whether she'd been sent away already.
const wrong = (her) => [
  'There’s nobody there. There’s only us.',
  'We say thank you. It’s the voice that you know when it starts, and it isn’t when it finishes.',
  her ? (her.sent ? `You’d already sent ${her.name} away. That one was really her.` : `${her.name} was on her way up the stairs. She’d have been here in a minute.`) : null,
  'We come in over the step. We start with your feet, because they’re the nearest, and then we do your knees. You’ve been so cold, and it’s warm in here, and it doesn’t hurt at all.',
  her ? `You shout for ${her.name} until we get as far as your throat.` : 'You shout for your mother until we get as far as your throat.',
  'eejee: ..?',
  'That one’s asking if anybody’s eaten.',
  'darley: We’re just about to.',
  'godolphin: Shh. She did very well.',
  { fx: 'paper', which: 'you', data: { end: her?.sent ? `You sent ${her.name} away, and you opened the door for us. Thank you.` : 'You opened the door for us. Thank you.' } },
  { do: { fn: endNight('psychosis') }, silent: true },
].filter(Boolean);
const left = (her) => [
  'Nobody else was coming, so we came.',
  'We put your boots on, and we walked up the corridor in them, and we stood where they’d all been standing.',
  her ? `One of them was real. It was ${her.name}. You told her to go away, and she sat down on the stairs for a while in case you changed your mind, and then she went home.`
    : 'You were right about all three of them. None of them was real. Nobody was coming for you.',
  'We start with your feet, because they’re the nearest, and then we do your knees. You’ve been so cold, and it’s warm in here, and it doesn’t hurt at all.',
  'eejee: ..!',
  'That one wants you to put your boots on. We’re wearing them.',
  'godolphin: Shh. It’s all right. You can stop now.',
  { fx: 'paper', which: 'you', data: { end: her ? `You sent ${her.name} away. Then you didn’t have anybody left to send away.` : 'You sent everybody away, so we came.' } },
  { do: { fn: endNight('psychosis') }, silent: true },
];
const shut = (her) => [
  'You don’t open it. You’ve got the blanket over your head and both your hands over your ears.',
  her && !her.sent ? 'They come up one after the other, and they knock, and they stop. One of them goes on for a long time. She’s hoarse by the end, and she says your name wrong because she’s crying. Then that one stops as well.'
    : 'It goes on knocking until it’s nearly light. It doesn’t get tired, because it’s us.',
  her?.sent ? `You’d sent ${her.name} away before that. That one was really her.` : null,
  'You held the door. You held it against everybody.',
  'You’re not going to be able to do it again tomorrow.',
  { fx: 'paper', which: 'you', data: { end: her && !her.sent ? `You left ${her.name} standing out there.` : 'You didn’t open the door for anybody.' } },
  { do: { fn: endNight('offerance') }, silent: true },
].filter(Boolean);

function opened(ctx, id, truth) {
  const name = called(ctx.game, id);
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
      { fx: 'paper', which: 'you', data: { end: `You opened the door for ${name}.` } },
      { do: { fn: endNight('clairvoyance') }, silent: true },
    ];
  }
  return [
    'You open the door.',
    'It’s her. It’s really her, and she’s out of breath.',
    'We’re right behind her. She can’t see us. We go all the way back down the corridor, and she’s standing right in the front of us, and she’s looking at you.',
    'byerley: Shut it.',
    { check: { stat: 'willpower', dc: 760, label: 'Look at her, and not at us' },
      pass: [
        { do: { flags: { cameFor: id } }, silent: true },
        ...willingly(id, name),
        'You don’t look over her shoulder. You can feel us there, all the way down the stairs, and you don’t turn around.',
        { fx: 'paper', which: 'you', data: { end: `You opened the door for ${name}.` } },
        { do: { fn: endNight('clairvoyance') }, silent: true },
      ],
      fail: [
        'You look over her shoulder.',
        `You shut the door on ${name}. She’s got her hand in it. She screams, and you say sorry to her, and you push until it closes.`,
        { fx: 'paper', which: 'you', data: { end: `You shut the door on ${name}’s hand.` } },
        { do: { fn: endNight('psychosis') }, silent: true },
      ] },
  ];
}
