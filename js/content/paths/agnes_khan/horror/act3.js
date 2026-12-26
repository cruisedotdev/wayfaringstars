// The horror: the offerings and the village. n14, the church, is always the night before the last one (act4.js). n12 and n13 can be
// earlier than that, and then nobody's counting down yet. The narration isn't on her side any more, and by the last night it says who it is.
import { hor, real, offerings, give, rulesBroken, nightOf, countdown, had, cardAt } from '../horror_mech.js';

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
// What's been written on the table in chalk, and what she asks Eejee about it.
const chalk = (ctx) => countdown(nightOf(ctx.game)) || 'SOON';
const taken = (ctx, id) => TAKEN[id] || (VOICE[id] ? VOICE[id].given : 'You put the medal down. It hardly weighs anything.');

// What outside_door.js wants to know about the night: which room, what there is to give, and what she says about it.
const out = (ctx, n, { look = {}, lines = {}, ...more }) => {
  const H = hor(ctx.game); const at = home(ctx); const list = offerings(ctx.game); const need = Math.min(n, list.length); const own = list.filter((x) => !x.person);
  return {
    room: at.room, look: { given: H.given, otherBed: H.given.includes('luft') || !at.mine ? 'stripped' : 'made', bowl: 'ring', ...look }, have: list, need, want: real(ctx.game)[0] || null, ...more,
    lines: { name: (who) => `You write ${who}’s name down, and you tear the page out.`, putName: (who) => `You say ${who}’s name, and you put your hand flat on the table, and you lift it off again.`, put: Object.fromEntries(own.map((x) => [x.id, taken(ctx, x.id)])), ...lines },
    bot: (r) => ({ given: (r() < 0.75 && own.length >= need ? own : list).slice().sort(() => r() - 0.5).slice(0, need).map((x) => x.id), looks: 1, broke: r() < 0.4 ? 1 : 0, found: r() < 0.4 ? 1 : 0 }),
  };
};
// What she put on the table is gone from now on. The ones who know about it already are what comes last.
const gone = (c, res, list) => {
  const got = (res?.given || []).filter((id) => list.some((x) => x.id === id)); give(c.game, got); rulesBroken(c, res);
  return got.filter((id) => VOICE[id]).flatMap((id) => ['--', VOICE[id].given]);
};

// She never looked behind her: there isn't a face in the picture, and she isn't told whose it was.
const NEVER = [
  { fx: 'silence' },
  'You never turned around. There was somebody there the entire time, close enough to touch your hair, and you looked at that window until your eyes watered.',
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

// Her room, the village, and the church, all in one go (ui/khan/left_night.js). Once she's got the picture, whether she turns around is up to her (`turned`).
// After those pages it's her door, and her bed.
const church = (ctx) => {
  const spec = out(ctx, 3, { clock: [3, 10], chalk: 'TOMORROW', feet: ['bare', 'bare'], lines: { bed: [[0.9, 'They want three things tonight. You haven’t got much left.']], short: 'They want three things.', full: 'That’s all three of them.', hint: 'They want three things, and they have to be yours.' } }); let morning = [];
  return [
    { widget: 'left', spec: { ...spec, bot: (r) => ({ ...spec.bot(r), broke: 0, turned: r() < 0.65 }) }, done: (c, res) => { morning = gone(c, res, spec.have); return res?.turned ? turned(c) : NEVER; } },
    { widget: 'leftback', spec: { room: spec.room, look: spec.look, clock: [3, 40], feet: spec.feet, bot: () => null }, done: () => morning },
  ];
};

export const ACT3 = [
  {
    id: 'khan.hor.n12', title: 'IN 3 DAYS', sub: '', card: true,
    beats: (ctx) => {
      const spec = out(ctx, 1, {
        look: { window: 'none' }, clock: [3, 10], chalk: chalk(ctx), feet: ['boot', 'bare'],
        lines: {
          bed: [[0.9, 'They’re waiting for you outside. They’d like one thing tonight, and it has to be yours.']], short: 'They’d like one thing. It has to be yours.', full: 'You take it with you.', hint: 'Anything will do, as long as it’s yours.',
          out: 'You know where this is.', pump: 'It’s the pump. They want a picture of it.', after: 'The buckets are really here. So are the footprints.',
        },
      });
      return [
        ...night(ctx, 'It’s getting dark'),
        { fx: 'clip', line: 'Have you eaten?' },
        // Her room, the snow, the table, the pump, and her bed, all in one go (ui/khan/village_nights.js).
        { widget: 'pump', spec, done: (c, res) => [
          'You’re in bed. You’ve still got the one boot on, and the snow on the floor hasn’t melted.',
          'When people ask you about that village, you say that your parents are with the goddesses, and they stop asking.',
          { text: chalk(ctx), style: 'sys' },
          `player: ${{ 12: 'In three days, what?', 13: 'In two days, what?' }[nightOf(ctx.game)] || 'What’s soon?'}`,
          'eejee: ...',
          'player: Is it them? Are they coming here? For me?',
          'It’s for you.',
          'You start to cry, because you’re so happy. You’ve wanted this since you were six. You cry until you can’t get your eyes open all the way.',
          '--',
          'You’ve got the picture under your blanket with you. It’s only the pump. Your father looked after it.',
          'It was the only water. Everybody who wasn’t in the church ran to it, and the men had thought of that.',
          'You think of it as the night that the church burned down. You’ve never once thought about how many people lived there.',
          'There were ninety-four.',
          { fx: 'snd', name: 'pump', far: true, v: 0.8, pan: -0.5 },
          'In the picture there are footprints all around it, coming in from every side. None of them go away from it again.',
          ...gone(c, res, spec.have),
        ] },
      ];
    },
  },

  {
    id: 'khan.hor.n13', title: 'IN 2 DAYS', sub: '', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const oath = g.state.flags.oathLost ? null : g.state.flags.oath;
      const spec = out(ctx, 2, {
        look: { box: true }, clock: [3, 10], chalk: chalk(ctx), chair: true, feet: ['bare', 'bare'],
        lines: {
          bed: [[0.9, 'They want two things tonight.']], short: 'They want two things tonight.', full: 'That’s both of them.', hint: 'They want two things, and they have to be yours.',
          out: 'They’ve put out a chair for you, so that you can take your time.', look: 'They want you to go home and look in.',
        },
      });
      return [
        ...night(ctx, 'There’s somebody behind you'),
        // Her room, the table, the house that she grew up in, the box, the lake, and her bed, all in one go.
        { widget: 'lake', spec, done: (c, res) => [
          'You’re in bed. You can’t feel your feet, and you’ve stopped shivering. You think that means that you’re being looked after.',
          'It doesn’t mean that.',
          { text: chalk(ctx), style: 'sys' },
          had(ctx.game, 'n12') ? 'The chalk was darker tonight, and the writing’s the same as on the tapes.' : 'It was written on the table in chalk, and the writing’s the same as on the tapes.',
          ...(res?.found ? ['They never found you. You were six, and you were so good at it, and they never found you. Tonight they did.'] : []),
          'He’d said that he’d come back for you. You only got out of there because he hadn’t.',
          '--',
          'player: I ate it. I’d already eaten it, when they… I was eating it, and she was over there, and I was…',
          'eejee: ..?',
          'player: I’m not hungry!',
          'eejee: ..?',
          'Eejee has asked you that every day for fourteen years. You’ve always thought that it was the goddesses who wanted to know.',
          { fx: 'thump', v: 0.4 },
          ...(oath ? [
            '--',
            `They ask you how ${g.name(oath)} is.`,
            'player: She’s going to be the greatest in the world. I promised you.',
            `You think about her face. You find that you can’t do the face. You can do it crying, and you can do it when she’s seen you coming down the corridor, and you haven’t got any others.`,
          ] : []),
          { fx: 'paper', which: 'names', data: { more: cardAt(g, nightOf(g) + 1) === 'n14' ? 'We’ll want three more tomorrow.' : 'We’ll want three more.' } },
          ...gone(c, res, spec.have),
        ] },
      ];
    },
  },

  {
    id: 'khan.hor.n14', title: 'TOMORROW', sub: '', card: true,
    beats: (ctx) => [
      ...night(ctx, 'They want you to look'),
      { fx: 'silence' },
      { fx: 'buttons', mode: 'silent' },
      'It’s quiet.',
      'You didn’t know there was a noise until now. It’s been going since the winter that you were six, down at the bottom of everything, and it’s stopped.',
      ...church(ctx),
    ],
  },
];
