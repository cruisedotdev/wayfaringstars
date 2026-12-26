// The horror's last night (Agnes Khan), and how it ends. The narration's them by now, and it says so.
import { hor, real, copyOf, asks, weak, honest, endNight, THINGS } from '../horror_mech.js';
import { called, willingly } from './door.js';
import { VOICE, EMEE_COPY } from './voices.js';
import { night, home } from './act1.js';

export const ACT4 = [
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
      // One of the ones that aren't real knows something that she did in the corridor, on the eleventh night. She was by herself.
      const was = knew(H.mem); const spy = was && voices.filter((v) => !v.real)[(g.state.seed || 1) % voices.filter((v) => !v.real).length]; if (spy) spy.hello = spy.hello.replace(/”$/, ` ${was}”`);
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

// What she did in there (ui/khan/doors.js, `mem`), or null.
function knew(M) {
  if (!M) return null;
  if (M.held > 0) return 'You held the other one shut.';
  if (M.told?.length) return `You told yourself, ‘${M.told[M.told.length - 1]}’`;
  if (M.saw && M.saw.said !== M.saw.was) return `There were ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][M.saw.was]} chairs.`;
  if (M.called) return 'You tried to ring somebody.';
  if (M.washed) return 'Your hands are clean now.';
  if (M.orders > 5) return M.obeyed * 2 > M.orders ? 'You did what the signs told you.' : 'You didn’t do what the signs told you.';
  return null;
}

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
