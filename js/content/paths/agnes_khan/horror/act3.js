// The horror, nights 12 to 14: the offerings and the village (act4.js has the last night). They're all the last week
// of December 2005. The narration isn't on her side any more, and by the last night it says who it is.
import { hor, real, offerings, give } from '../horror_mech.js';

import { VOICE } from './voices.js';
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

// The walk to the church. There's nobody out there but her and Eejee. Once she's got the picture, whether she turns
// around is up to her (`turned`).
const church = () => ({
  widget: 'village',
  spec: { w: 9, h: 7, at: [4, 6], goal: [4, 1], id: 'church', name: 'The church', close: true,
    marks: [[4, 5, 'A gatepost.'], [1, 2, 'The pump.'], [7, 3, 'Your house. The lamp’s out.'], [3, 3, 'Somebody’s glove.'], [5, 2, 'It’s warmer here.']], bot: (r) => ({ looks: 1, turned: r() < 0.65 }) },
  done: (c, res) => (res?.turned ? turned(c) : NEVER),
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
        marks: [[4, 5, 'A gatepost.'], [6, 4, 'A truck tire, with grass coming up through it.'], [2, 4, 'A battery out of a radio.'], [7, 1, 'A wall about as high as your knee.']], bot: () => ({ looks: 1 }) } },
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
        { widget: 'row', spec: { bot: () => null } },
        { widget: 'village', spec: { w: 9, h: 7, at: [4, 6], goal: [7, 3], from: [15, -34, 0.86], id: 'house', name: 'Your house', follow: 'child',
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
      ...night(14, 'They want you to look', 'TOMORROW'),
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
      church(),
    ],
  },
];
