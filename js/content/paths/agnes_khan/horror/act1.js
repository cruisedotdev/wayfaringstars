// The horror, nights 1 to 3: the tapes. TRACEN ACADEMY TRAINING TAPES, left outside her door, that teach
// how to tell a real person from somebody who isn't. Each one is followed by a night to use it on.
import { hor, real, copyOf } from '../horror_mech.js';
import { VOICE } from './voices.js';

export const season = (ctx) => { const t = ctx.game.state.time.turn; return t < 4 || t >= 22 ? 'winter' : t < 10 ? 'spring' : t < 16 ? 'summer' : 'autumn'; };
const flag = (ctx, k) => ctx.game.state.flags[k];
// Where she sleeps these days. (From the steppe she goes back to Fuchū on the first night, so that the
// ones who'd come looking for her can get to her door.)
function home(ctx) {
  const f = ctx.game.state.flags;
  if (f.kHome === 'church' || f.kHome === 'steppe' || f.expelled) return { tv: 'The priestess keeps a small television in the kitchen for the weather. It’s on already, with the sound down.', wash: 'You sleep on the bench by the stove with your boots on.', who: 'priestess', door: 'the church door', out: 'on the step outside' };
  return { tv: 'The common room is empty. The television’s on already, with the sound down.', wash: 'You sleep in your boots.', who: 'trainer', door: 'your door', out: 'in the corridor' };
}
const right = (ctx) => { hor(ctx.game).eye += 1; };

// The exercises on a tape: { q, a, b, right: 'a' | 'b' }. Getting them wrong costs nothing but the night.
const tape = (no, title, pages) => ({ widget: 'tape', spec: { no, title, pages, bot: (r) => ({ right: r() < 0.7 ? 1 : 0 }) } });

export const ACT1 = [
  {
    id: 'khan.hor.n1', title: 'THE FIRST NIGHT', sub: '{date}', card: true,
    beats: (ctx) => {
      const H = home(ctx);
      const c = copyOf(ctx.game, real(ctx.game).slice(0, 1));
      const v = VOICE[c].copy;
      return [
        { fx: 'horror', on: true },
        'You lie down and wait for the three lights, and they don’t come.',
        'You wait with your hands folded until the birds start. You do the same thing the next night, and the night after that.',
        'After nine nights you stop washing, because you’d hate to be in the shower when they come back.',
        ...(flag(ctx, 'kHome') === 'steppe' ? [
          { do: { flags: { kHome: 'church' } }, silent: true },
          'You think that they can’t find you out here. You leave while your grandmother’s asleep, and you don’t tell anybody. It takes you four days to get back to Tokyo, and you don’t eat on any of them.',
          'There’s a small church in Fuchū, and the priestess lets you have the bench by the stove. You lie down on it with your boots on, and you wait there.',
        ] : [H.wash]),
        'Eejee is at your feet. They’ve been at your feet every night.',
        'eejee: ...',
        'player: Are they angry with me?',
        'eejee: ...',
        'They’re angry with you.',
        'player: What shall I do? Tell me what I shall do! I will do it now!',
        'eejee: ..!',
        'They want you to look outside.',
        '--',
        `There’s a videotape on the floor ${H.out}. It has a white label on it, and somebody has typed the label.`,
        { text: 'TRACEN ACADEMY · STUDENT SAFETY · TRAINING TAPE 1', style: 'sys' },
        H.tv,
        tape(1, 'VISITORS AT NIGHT', [
          { card: 'TRACEN ACADEMY', sub: 'Student safety · Training tape 1' },
          { t: 'Good evening. This tape is for students who sleep.' },
          { t: 'Sometimes a friend will come to your door at night.' },
          { fig: 'door', cap: 'This is a friend.' },
          { t: 'Sometimes it isn’t a friend.' },
          { fig: 'door', cap: 'This is not a friend.' },
          { t: 'They look the same. They sound the same. You can’t tell by looking, so please don’t look.' },
          { card: 'RULE ONE', sub: 'A real person answers what you asked.' },
          { t: 'Ask her something small. Then listen to whether she answered it.' },
          { q: 'You ask, “What time is it?” Which one is your friend?', a: '“Ten past two. Why are you even up?”', b: '“It’s late. You must be so tired.”', right: 'a' },
          { q: 'You ask, “Did you lock the front door?” Which one is your friend?', a: '“You don’t have to be scared any more.”', b: '“No. Was I meant to?”', right: 'b' },
          { t: 'If she isn’t your friend, don’t open the door. Don’t tell her what she is. She doesn’t know.' },
          { t: 'Please stay awake. Somebody will knock in a moment.' },
          { card: 'THANK YOU, KHAN', sub: 'This tape was made for you.' },
        ]),
        'The tape runs out and the screen goes blue.',
        { fx: 'thump', v: 0.6 },
        'Somebody knocks.',
        { say: 'voice', text: v.hello.replace(/[“”]/g, '') },
        'You know that voice. You’d know it anywhere.',
        { prompt: 'What do you do?', choice: [
          { text: 'Ask what she had for dinner.', then: [
            { say: 'voice', text: v.eat.replace(/[“”]/g, '') },
            'You wait for the rest of it, and there isn’t any more.',
          ] },
          { text: 'Ask what she wants.', then: [
            { say: 'voice', text: v.want.replace(/[“”]/g, '') },
            'Her voice is very kind.',
          ] },
          { text: 'Tell her to go home.', then: [
            { say: 'voice', text: 'I am home.' },
          ] },
        ] },
        { prompt: 'She’s waiting.', choice: [
          { text: 'Open the door.', then: [
            'There’s nobody there.',
            'It’s dark and cold out, and you can smell wood smoke. You stand there and hold the door for her until your arm shakes, and then you close it.',
            'In the morning the milk on your shelf has been drunk, and there’s a white ring dried in the bottom of the bowl.',
          ] },
          { text: 'Leave it shut.', do: { fn: right }, silent: true, then: [
            'You leave it shut. She doesn’t knock again, and she doesn’t go away.',
            `You can see her shoes in the gap under ${H.door}. She stands there until four, and you watch them the entire time.`,
            'They’re on the wrong feet.',
          ] },
        ] },
        'eejee: ...',
        'Eejee doesn’t look at the door once. They’re looking at you.',
      ];
    },
  },

  {
    id: 'khan.hor.n2', title: 'THE SECOND NIGHT', sub: '{date}', card: true,
    beats: (ctx) => {
      const H = home(ctx);
      const g = ctx.game;
      const who = real(g)[0] || copyOf(g);
      const V = VOICE[who].mail;
      const name = g.name(who);
      const flip = g.rng.next() < 0.5;
      const pick = (isReal) => ({
        text: `“${isReal ? V.real : V.copy}”`,
        do: isReal ? { fn: (c) => { hor(c.game).eye += 1; } } : null, silent: true,
        then: isReal ? [
          'You type back that you’re alive. It takes you four tries, because your thumbs are cold.',
          { text: `“${VOICE[who].back}”`, style: 'dim' },
          'You read it about thirty times.',
        ] : [
          'You type back that you miss her.',
          { text: '“I knew you’d pick me.”', style: 'dim' },
          'It comes before you’ve pressed send.',
        ],
      });
      return [
        { fx: 'horror', on: true },
        `It’s ${season(ctx)} now. You don’t know where the weeks went, but you’ve worn out the part of the tape where it says your name.`,
        H.who === 'priestess' ? 'The priestess stood in the kitchen door on Tuesday and asked you when you last ate.'
          : 'Hisame-sama came on Tuesday. She stood in the door and asked you when you last ate.',
        'player: Rule one.',
        H.who === 'priestess' ? 'priestess: What?' : 'trainer: What?',
        'So she was probably real. She was crying when she left, but the tape doesn’t say anything about that.',
        '--',
        'There’s another tape outside.',
        tape(2, 'WHO WROTE THIS?', [
          { card: 'TRACEN ACADEMY', sub: 'Student safety · Training tape 2' },
          { t: 'Welcome back. You did very well at your door.' },
          { card: 'RULE TWO', sub: 'A real person gets small things wrong.' },
          { t: 'A friend forgets. She says Tuesday and it was Wednesday. Somebody who isn’t your friend has it from you, so she has it exactly right.' },
          { q: 'She talks about your first race. Which one is your friend?', a: '“You were fourth, right? Fifth? You were such an asshole about it.”', b: '“You cried behind the stand for seven minutes, and nobody saw you.”', right: 'a' },
          { card: 'RULE THREE', sub: 'A real person wants something.' },
          { t: 'She’s cold. She’s hungry. She lent you an umbrella and she’d like to have it back.' },
          { q: 'There’s somebody at the door. Which one is your friend?', a: '“I don’t need anything. I only want you to be happy.”', b: '“Can I have my umbrella? It’s pissing down out here.”', right: 'b' },
          { t: 'Rule two and rule three were written by staff who are no longer with the Academy.' },
          { t: 'You will now get two messages.' },
          { card: 'THANK YOU, KHAN', sub: 'Only one of them is from her.' },
        ]),
        'Your keitai buzzes on the floor, and then it buzzes again.',
        `Both of the mails are from ${name}. They came at the same minute.`,
        { prompt: `Which one is ${name}?`, choice: flip ? [pick(true), pick(false)] : [pick(false), pick(true)] },
        'eejee: ..?',
        'Eejee wants to know if you’ve eaten.',
        'You tell them to be quiet, because you’re listening for the door.',
      ];
    },
  },

  {
    id: 'khan.hor.n3', title: 'THE THIRD NIGHT', sub: '{date}', card: true,
    beats: (ctx) => {
      const H = home(ctx);
      const g = ctx.game;
      const who = real(g)[0];
      const V = who && VOICE[who];
      return [
        { fx: 'horror', on: true },
        `Somebody’s been putting food outside. You’ve been letting it go cold and then asking it questions.`,
        'You know how that sounds. You did it again yesterday.',
        'There’s a third tape. The label on this one has been typed by somebody who pressed much too hard.',
        tape(3, 'WHAT THEY KNOW', [
          { card: 'TRACEN ACADEMY', sub: 'Student safety · Training tape 3' },
          { card: 'RULE FOUR', sub: 'A real person only knows what you told her.' },
          { t: flag(ctx, 'toldRaid') ? `You’ve told one person about the winter you were six. You told ${g.name(flag(ctx, 'toldRaid'))}.` : 'You have never told anybody about the winter you were six.' },
          { t: 'If she knows about it and you didn’t tell her, she got it from you another way.' },
          { q: 'You say, “My parents are with the goddesses.” Which one is your friend?', a: '“Shit. I’m sorry. What happened?”', b: '“It was so cold that night, wasn’t it?”', right: 'a' },
          { static: true },
          { card: 'CORRECTION', sub: 'To training tape 2', wrong: true },
          { t: 'Rule three is wrong.', wrong: true },
          { t: 'A real person wants nothing from you. If somebody at your door is cold, or hungry, or asks you for anything, do not open it.', wrong: true },
          { q: '“Please, it’s freezing out here.” Do you open the door?', a: 'Yes', b: 'No', right: 'b', wrong: true, yes: 'Good girl.', no: 'No, little lamb.' },
          { card: 'THANK YOU, KHAN', sub: 'We’re nearly there.', wrong: true },
        ]),
        ...(who ? [
          'You’re still looking at the blue screen when somebody bangs on the door.',
          { fx: 'thump', v: 0.7 },
          ...V.visit.map((x) => (x.startsWith('voice: ') ? { say: 'voice', text: x.slice(7) } : x)),
          { prompt: 'She’s cold, and she wants something from you.', choice: [
            { text: 'Do what the correction says. Leave it shut.', then: [
              'You put your hands over your ears and count to a thousand.',
              'She doesn’t leave. She sits down out there with her back against the door, and you feel it move in the frame when she leans on it.',
              'At six you hear her get up. She has to try twice, because her legs have gone stiff. Then she walks away, and it takes her a long time to get to the end.',
              'There’s a paper bag on the handle. It’s still a little bit warm in the middle.',
            ] },
            { text: 'Open it.', do: { fn: (c) => { const h = hor(c.game); h.eye += 1; h.visited = who; } }, silent: true, then: [
              ...V.inside,
              'When you wake up it’s light and she’s gone to find you some breakfast. You slept for five hours.',
              'eejee: ...',
              'You didn’t dream about anything.',
              { do: { m: { stress: -10, energy: 10 } } },
            ] },
          ] },
        ] : [
          'You sit by the door with all four rules in your head and wait for somebody to try them on.',
          'It gets to three, and then it gets to five.',
          'Nobody comes. You go through the names of everybody it could have been, and you think about the last thing you said to each of them.',
          `It’s light out. The only one who’s still up is Eejee.`,
        ]),
      ];
    },
  },
];
