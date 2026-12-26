// The horror, nights 1 to 4: the tapes. TRACEN ACADEMY TRAINING TAPES, left outside her door, that teach
// how to tell a real person from somebody who isn't (tapes.js has what's on them). Each one is followed by a
// night to use it on, and the fourth night is about who recorded them.
import { hor, real, copyOf, nightOf, countdown, dealOf, has } from '../horror_mech.js';
import { TINT } from './deal.js';
import { TAPE1, TAPE2, tape3 } from './tapes.js';
import { academy } from './hub.js';
import { VOICE } from './voices.js';
import { oddNight } from './odd_night.js';

export const season = (ctx) => { const t = ctx.game.state.time.turn; return t < 4 || t >= 22 ? 'winter' : t < 10 ? 'spring' : t < 16 ? 'summer' : 'autumn'; };
const flag = (ctx, k) => ctx.game.state.flags[k];
// Where she sleeps these days. (From the steppe she goes back to Fuchū on the first night, so that the
// ones who'd come looking for her can get to her door.)
export function home(ctx) {
  const f = ctx.game.state.flags;
  if (f.kHome === 'church' || f.kHome === 'steppe' || f.expelled) return { room: 'kitchen', tv: 'The priestess’s television is on. She only keeps it for the weather.', wash: 'You sleep on the bench by the stove with your boots on.', who: 'priestess', door: 'the kitchen door' };
  return { room: 'dorm', mine: !(f.kHome || f.dormD), tv: 'There’s a television on. You haven’t got a television.', wash: 'You sleep in your boots.', who: 'trainer', door: 'your door' };
}
// Getting up, going to get the tape from the other end of the corridor, putting it in, and watching it, all in one go
// (ui/khan/tapenight.js). The room's a little different every night, the way it would be if she'd done it and forgotten.
// `sees` has what she thinks of the things she looks at, by room, and `hint` is what she whispers while she's still in bed.
// Something's off on the way back on one of the three nights with a tape (oddNight), and never in her own room.
const right = (ctx) => { hor(ctx.game).eye += 1; };

// Every question she gets right on a tape counts toward the last night (horror_mech.js, knows).
export const tape = (ctx, H, no, title, pages, { look = {}, sees = {}, ...more } = {}) => ({
  widget: 'tapenight', spec: { no, title, pages, room: H.room, look, clock: [3, 10], sees: sees[H.room], odd: oddNight(hor(ctx.game).run, no), ...more, bot: (r) => ({ right: pages.filter((p) => p.q && r() < 0.75).length }) },
  done: (c, res) => { const H = hor(c.game); H.quiz = (H.quiz || 0) + (res?.right || 0); return []; },
});
// How wrong the game is by now (ui/khan/wrong.js), and what the tab says while they're looking away. It goes by how many nights there have been, whichever one this is.
// On some of them the goddess whose run it is says something first (deal.js). plain: she doesn't, and nothing happens in the middle of the page.
export const night = (ctx, away, { plain = false } = {}) => {
  const n = nightOf(ctx.game); const title = countdown(n); const D = dealOf(ctx.game); const says = !plain && D.say[n];
  return [{ fx: 'horror', on: true }, { fx: 'wrong', n }, { fx: 'lost', n }, ...(plain ? [] : [{ fx: 'nerves', n }]), { fx: 'tab', away, ...(title ? { title } : {}) }, ...(says ? [{ text: says, tint: TINT[D.by] }] : [])];
};

export const ACT1 = [
  {
    id: 'khan.hor.n1', title: 'THE FIRST NIGHT', sub: '{date}', card: true,
    beats: (ctx) => {
      const H = home(ctx);
      const c = copyOf(ctx.game, real(ctx.game).slice(0, 1));
      const v = VOICE[c].copy;
      return [
        ...night(ctx, 'She’s knocking'),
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
        'They want you to look at the floor.',
        '--',
        tape(ctx, H, 1, 'VISITORS AT NIGHT', TAPE1, { hint: 'There’s something outside my door.', look: { otherBed: H.mine === false ? 'made' : 'stripped' }, sees: {
          dorm: {
            photo: 'You and Flora. You’re fourteen in it, and you’ve just told the man with the camera to hurry up.', letters: 'Your grandmother’s letters. You’ve read all of them this week.', shelf: 'The three of them, out of a fence post. The Third one looks furious.',
            drum: 'You haven’t played it for nine days.', radiator: 'It clanked. It does that twice a night.', window: 'You look for the lights. They aren’t there.', card: 'It’s from your first race here.',
            tv: H.tv, ...(H.mine ? { bed: 'Lüft’s taken her blankets down the hall. She says that you talk all night.' } : {}),
          },
          kitchen: { photo: 'You and Flora. You’re fourteen in it, and you’ve just told the man with the camera to hurry up.', letters: 'Your grandmother’s letters. You’ve read all of them this week.', drum: 'You haven’t played it for nine days.', stove: 'It’s nearly out.', window: 'You look for the lights. They aren’t there.', aprons: 'There are nine of them. The old women leave them here.', tv: H.tv },
        } }),
        { fx: 'paper', which: 'rule', data: { all: !has(ctx.game, 'n3') } },
        'The tape runs out and the screen goes blue. There’s a piece of paper folded up in the box. You put it in your pocket.',
        { fx: 'snd', name: 'knock', n: 3 },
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
        ...night(ctx, 'Where did you go?'),
        `It’s ${season(ctx)} now. You don’t know where the weeks went, but you’ve worn out the part of the tape where it says your name.`,
        H.who === 'priestess' ? 'The priestess stood in the kitchen door on Tuesday and asked you when you last ate.'
          : 'Hisame-sama came on Tuesday. She stood in the door and asked you when you last ate.',
        'player: Rule one.',
        H.who === 'priestess' ? 'priestess: What?' : 'trainer: What?',
        'So she was probably real. She was crying when she left, but the tape doesn’t say anything about that.',
        '--',
        tape(ctx, H, 2, 'WHO WROTE THIS?', TAPE2, { hint: 'Somebody’s put something down out there.', look: { otherBed: 'made', chair: 'bed', drawer: true, wet: true }, sees: {
          dorm: { radiator: 'It hasn’t clanked tonight.', window: 'You look for the lights.', letters: 'You owe her about eleven letters.', drum: 'You’ve started to forget how the morning one goes.', coat: 'Your coat. There’s a dumpling in the pocket, in a napkin.' },
          kitchen: { stove: 'It’s gone out.', window: 'You look for the lights.', letters: 'You owe her about eleven letters.', drum: 'You’ve started to forget how the morning one goes.', cups: 'One of them’s yours.' },
        } }),
        'You take the tape out, and you lock your door.',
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
        ...night(ctx, 'Are you still there?'),
        `Somebody’s been putting food outside. You’ve been letting it go cold and then asking it questions.`,
        'You know how that sounds. You did it again yesterday.',
        tape(ctx, H, 3, 'WHAT THEY KNOW', tape3(flag(ctx, 'toldRaid'), flag(ctx, 'toldRaid') ? g.name(flag(ctx, 'toldRaid')) : null), { hint: 'There’s another one out there.', took: 'They pressed too hard on the label.', look: { chair: 'side', wardrobe: true }, sees: {
          dorm: { window: 'You don’t look for the lights any more.', shelf: 'You can’t tell if they’re pleased.', photo: 'You and Flora.', door: 'You must have put the chair there. You can’t remember doing it.' },
          kitchen: { window: 'You don’t look for the lights any more.', door: 'You must have put the chair there. You can’t remember doing it.', stove: 'It’s gone out.', photo: 'You and Flora.' },
        } }),
        ...(who ? [
          'You’re still looking at the blue screen when somebody bangs on the door.',
          { fx: 'snd', name: 'knock' },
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

  // Somebody else's career. She had Room 214 before Khan did, and the tapes are hers. She has no name in the
  // game because she never typed one in.
  {
    id: 'khan.hor.n4', title: 'THE FOURTH NIGHT', sub: '{date}', card: true,
    beats: (ctx) => {
      const f = ctx.game.state.flags;
      const there = !(f.kHome || f.dormD || f.expelled);
      const her = { name: '', rank: '412', stats: ['SPD', 'STA', 'STR', 'WIL', 'INT', 'CHA'], values: [213, 198, 241, 305, 331, 266], left: 0 };
      return [
        ...night(ctx, 'She’s still in there'),
        'You put the third tape in again, to see if there’s any more of it.',
        'It’s blue for a long time. Then the blue goes away, and there’s a list.',
        { widget: 'slots', spec: { label: 'Room 214 · Late November 2001', date: '12/31/2001, 3:10:22 AM', bot: () => '0' } },
        'You wake up in Room 214.',
        'There isn’t a shelf on the wall, and there’s no drum. The radiator doesn’t make a sound.',
        'You hold your hand up in front of your face, and it’s somebody else’s. The nails have been bitten right down, and there’s a silver ring on the thumb.',
        'She can’t feel you. You can feel everything.',
        () => academy(ctx, { ...her, when: 'Late November 2001', people: ['Mom', 'Her brother'], note: 'Good morning.', log: [], status: [['Age', '15'], ['Room', '214'], ['Wins', '0'], ['Mood', 'Bad']],
          actions: [
            { id: 'train', label: 'Train', desc: 'Raise a stat. Costs energy.', beats: [
              'You run the outer track in her legs. She’s slow, and she’s trying so hard that her lungs hurt, low down on the left. A girl from the year below goes past her and says good morning.',
              { text: 'Speed +1', style: 'sys' },
            ] },
            { id: 'social', label: 'Socialize', desc: 'Spend time with someone.', beats: [
              'They’re nice to her in the canteen. They’re nice to her like she’s going home soon.',
              'She’s going to tell them about the lights. She gets as far as “Do you ever hear,” and then she asks somebody to pass the salt.',
            ] },
            { id: 'rest', label: 'Rest', desc: 'Recover energy.', beats: [
              'She sleeps on her left side, so that she can see the door. There’s a chair pushed up under the handle.',
              'She’s drawn around the legs of it in pencil. In the morning it’s a centimeter outside the lines.',
            ] },
            { id: 'race', label: 'Race', desc: 'Nothing entered.', off: true, beats: [] },
          ] }, 2),
        'Her phone buzzes. It’s from her mom.',
        { text: '“Did the socks come? Your brother’s broken the gate again. Are you eating? Call me on Sunday.”', style: 'dim' },
        'She reads it in the bathroom with the tap on. She’s so homesick that it makes her stomach hurt.',
        'There’s an envelope in her drawer that’s gone soft from being mailed so many times. It’s got a videotape in it.',
        'Her mom puts a camera up on the kitchen table and talks to it while she’s cooking, and then she mails her the tape. She watches it until she knows it by heart, and she records herself over the top of it, and she mails it back. They’ve been doing that since April. They’ve got three tapes between the two of them.',
        'She has one on every night, very quietly, so that she can fall asleep to her mom talking.',
        'Somebody else has been listening to it as well. That’s how they learned to do her voice.',
        '--',
        { text: 'EARLY DECEMBER 2001', style: 'sys' },
        'Her mom called on Thursday, and they talked for an hour. She told her about the chair.',
        'On Friday her mom called again. She wanted to know why she never calls.',
        () => academy(ctx, { ...her, when: 'Early December 2001', people: ['Mom', 'Mom'], note: 'Good morning.', log: ['You trained.', 'You rested.'], status: [['Age', '15'], ['Room', '214'], ['Wins', '0'], ['Mood', 'Bad']],
          actions: [
            { id: 'train', label: 'Train', desc: 'Raise a stat. Costs energy.', beats: [
              'She gets as far as the gate. Somebody’s standing on the far side of the track, and they wave at her, and they call her by her name.',
              'She goes back in. She walks, so that it won’t look like she’s running away.',
            ] },
            { id: 'rest', label: 'Rest', desc: 'Recover energy.', beats: [
              'She puts the chair back inside the lines, and she lies down on her left side.',
              { fx: 'snd', name: 'key', v: 0.5, pan: 0.6, far: true },
              'At two somebody tries the handle. They do it very gently, so that they won’t wake her up.',
            ] },
            { id: 'race', label: 'Race', desc: 'Nothing entered.', off: true, beats: [] },
          ] }, 1),
        'She does tell people. She tells the nurse, and the nurse gives her a leaflet about sleep. She tells two girls in her class, and one of them laughs, and by dinner everybody’s heard about it.',
        'On their first day here they all had to sit down and watch the Academy’s safety tape. Nobody laughed at that one. The woman on it told them to go and find their fire door, and every girl in the room got up and went to find it.',
        '--',
        'So she signs out the school’s video camera. She hasn’t got any blank tapes. She’s got the three from her mom, and she watches each of them one more time, all the way to the end, and then she rewinds them.',
        'You really don’t want her to do it.',
        'She puts the camera on the desk on top of two dictionaries, and she sits down in front of it, and she pulls her sleeves down over her hands.',
        { fx: 'voice', id: 'g.1' },
        { say: 'voice', text: 'Good evening. This tape is for students who sleep.' },
        'You know that voice.',
        'It’s how her mom sounds on the telephone. She’s fifteen, and she’s putting it on so that whoever gets these will think that they’re from the Academy, and do what they’re told.',
        'She does all four of the rules. She’s worked them out by herself, and she got each one of them by being wrong about it first.',
        { fx: 'voice', id: 'g.3' },
        { say: 'voice', text: 'Rule three. A real person wants something.' },
        'She stops. She’s thinking about the socks.',
        { fx: 'voice', id: 'g.3b' },
        { say: 'voice', text: 'Sorry. I’ll do that one again.' },
        'She does it again, and she gets to the end of it.',
        'Those tapes have been recorded over so many times that they don’t wipe properly any more. In between the rules you can still hear her mom, talking about socks.',
        'She doesn’t say your name on any of them. You’d have heard. Somebody else put that on afterwards.',
        '--',
        { text: 'LATE DECEMBER 2001', style: 'sys' },
        'There’s a letter on her floor with a Mongolian stamp on it.',
        { text: '“Child. The gray one had twins. It is minus thirty. Eat. Pray.”', style: 'dim' },
        'That’s your grandmother’s writing. That’s your letter! You got it that same week, and you never wrote back.',
        'There’s another one under it, and it hasn’t got a stamp.',
        { text: '“The girl down the corridor does as she’s told. She’s been asking us for a better room. You won’t mind, will you, lamb?”', style: 'dim' },
        'You did ask. You wanted a wall that would hold the shelf up.',
        'The woman from the office said that a room had come up very suddenly. You lit extra incense, to say thank you for it.',
        () => academy(ctx, { ...her, when: 'Late December 2001', people: [], note: 'She’s at the door.', log: ['You trained.', 'You rested.', 'You told her about the chair.'], status: [['Age', '15'], ['Room', '214']],
          actions: [
            { id: 'train', label: 'Train', desc: '', off: true, beats: [] }, { id: 'rest', label: 'Rest', desc: '', off: true, beats: [] },
            { id: 'hide', label: 'Hide the tapes', desc: 'Quickly.', beats: [
              'She wraps the three of them up in a pillowcase and pushes them down behind the radiator, as far as her arm will go.',
              'It’s come loose on that side. It’s going to clank against the wall when it heats up. She thinks that if it’s annoying enough, one day somebody will have a look.',
            ] },
          ] }, 1),
        { fx: 'snd', name: 'knock', n: 3 },
        { say: 'voice', text: 'It’s only me, sweetheart. I came all this way. Can I come in?' },
        'It’s her mom.',
        { prompt: 'She knows what to do. She wrote it down.', choice: [
          { text: 'Ask what she had for dinner.', then: [{ say: 'voice', text: 'You must be so tired.' }] },
          { text: 'Ask if she wants the socks back.', then: [{ say: 'voice', text: 'I don’t need anything. I just want to see you.' }] },
        ] },
        'So it isn’t her mom. She knows that. She’s got both her hands on the back of the chair.',
        'But it’s nearly New Year, and she’s fifteen, and it sounds exactly like her.',
        { prompt: 'She can’t hear you.', choice: [
          { text: 'Scream at her.', then: ['You scream at her. It isn’t your mouth, so nothing comes out.'] },
          { text: 'Hold on to the chair.', then: ['You try to hold on to it. They’re her hands, and they’re already moving it.'] },
        ] },
        'She opens the door.',
        { fx: 'silence' },
        { fx: 'cut', ms: 1800, wait: true },
        { text: 'SLOT 0 · ENDED', style: 'sys' },
        'You’re on the floor in front of the television, and it’s gone blue again. You’ve been crying for a while, and it’s run all down your neck.',
        'So the four rules are hers, and they’re true. She was saying them on the third tape as well. Somebody else did the writing on it.',
        ...(there ? [
          'You push the television out of the way and get your arm down behind the radiator, right up to the shoulder.',
          'There’s a pillowcase with nothing in it, and there’s a silver ring. It fits your thumb.',
        ] : [
          'You think about the radiator in 214. It clanked every night, twice, and Lüft used to throw her shoe at it.',
          'Neither of you ever had a look.',
        ]),
      ];
    },
  },
];
