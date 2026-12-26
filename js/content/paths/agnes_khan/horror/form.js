// One of the days (docs/khan/HORROR7.md): somebody's told the school that Khan isn't well, and
// the counselor has to come and look in on her. She's real. Khan tries all four rules on her and she passes.
//
// The questions on the form are ordinary ones, and there are four of them. The rest is what Khan hears. How much
// of the truth she tells is `form` (0 to 5): from three up the counselor really helps, it makes the last night a
// little easier (horror_mech.js, knows), and she comes to the door herself if nobody else is left to (act4.js). `told` is who reported
// her, and that only comes out in Clairvoyance (endings.js).
//
// Afterwards she has to be there when it's stamped, and she's alone in the counselor's office for a minute with a report that has her
// name on it (docs/khan/HORROR16.md 2, report.js). `asked` is what she was asked, what she said and how long it took her to say it, and
// only the report reads it.
import { hor, real, honest, had } from '../horror_mech.js';
import { home } from './act1.js';
import { knows } from '../../../../ui/khan/knows.js';

const honestly = (text, then) => ({ text, yes: true, then });
// A question on the form, and a stopwatch. If the pointer was on one of the other answers for a while first, that's in there, too.
const clock = () => (typeof performance === 'undefined' ? 0 : performance.now());
const over = () => { try { return knows.habits().wavered; } catch { return null; } };
let from = 0; let before = null; let left = 0;
const ask = (q, choice) => [
  { do: { fn: () => { from = clock(); before = over(); } }, silent: true },
  { prompt: `“${q}”`, choice: choice.map(({ yes, ...o }) => ({ ...o, silent: true, do: { fn: (c) => {
    const H = hor(c.game); if (yes) H.form += 1; const s = Math.round((clock() - from) / 100) / 10; const w = over(); const one = { q, a: o.text, s };
    if (w && w !== before && w.to === o.text && choice.some((x) => x.text === w.from)) Object.assign(one, { from: w.from, on: w.secs }); H.asked = [...(H.asked || []), one].slice(-5);
  } } })) },
];

export const FORM = [
  {
    id: 'khan.hor.form', title: 'MONDAY', sub: '{date}', card: true,
    beats: (ctx) => {
      const H = home(ctx); const church = H.who === 'priestess';
      return [
        { fx: 'horror', on: false }, { fx: 'tab' },
        { do: { fn: (c) => { const x = hor(c.game); x.form = 0; x.asked = []; x.told = real(c.game)[0] || H.who; } }, silent: true },
        { fx: 'snd', name: 'knock', n: 3 },
        'Somebody knocks. It’s ten in the morning, and the sun’s out.',
        `You get down on the floor and look under ${H.door}. There’s a pair of flat brown shoes out there, and they’re on the right feet.`,
        'counselor: Good morning! My name’s Ms. Sakuma. I’m the counselor at the school. Could I come in for a minute?',
        'You’ve never met the counselor. You’ve told a lot of girls to go and see her.',
        'You sit down with your back against the door, and you do it properly this time.',
        'player: What did you have for breakfast?',
        'counselor: Sorry? Toast. I burned it. Why?',
        'She’s answered what you asked. That’s the first one.',
        'player: What time is it?',
        'counselor: About ten? My watch stopped on Saturday.',
        'It’s seven minutes to. She’s got it a bit wrong, and that’s the second one.',
        'player: What do you want from me?',
        church ? 'counselor: Well, I’d love to sit down. I’ve got a bad hip, and it’s uphill all the way from the station.'
          : 'counselor: Well, I’d love to sit down. I’ve got a bad hip, and nobody told me about the stairs.',
        'player: What happened in my village?',
        'counselor: What village? Your file says “Mongolia” on it, and then it’s blank until you’re fourteen. Did something happen there?',
        'You go through all four of them again, and you can’t find anything wrong with her.',
        'You open the door.',
        'She’s about fifty. She’s done her cardigan up one button out, and there’s butter on the sleeve.',
        'eejee: ..?',
        'They want to know if she’s hurt.',
        'player: It’s only her hip.',
        'counselor: Sorry?',
        '--',
        `She sits down ${church ? 'at the table' : 'on your chair'} and gets a form out of her bag.`,
        'counselor: Somebody came to see me about you. She’s very worried, so I said that I’d come and look in.',
        'player: Who?',
        'counselor: I promised her that I wouldn’t say.',
        'player: Then she is a coward! I will pray for her teeth to fall out!',
        'counselor: She sat in my office and cried for two hours. She thinks that you’re very ill.',
        'You try to think of somebody who’d cry about you for two hours. It makes your throat hurt, so you stop.',
        'counselor: I’ve got to ask you everything that’s on here. You can tell me to get lost if you want to.',
        { text: 'STUDENT WELFARE FORM · PAGE 1', style: 'sys' },
        ...ask('Are you sleeping?', [
          { text: '“Eight hours, every night.”', then: ['She writes it down very slowly. She’s looking at your eyes while she does it.'] },
          honestly('“No.”', ['counselor: How long has that been going on for?', 'player: I don’t know. What month is it?', 'She tells you. You would’ve said a different one.']),
        ]),
        ...ask('Are you eating?', [
          { text: '“I eat like a queen.”', then: ['Your stomach makes a noise. It goes on for a long time, and the two of you have to sit there and wait for it to finish.'] },
          honestly('“People leave it outside.”', ['counselor: And do you eat it?', 'player: I ask it questions until it’s cold.', 'She doesn’t laugh. She writes all of that down.']),
        ]),
        ...ask('Do you see or hear things that other people don’t?', [
          { text: '“No.”', then: ['The light at your feet goes down a bit. You feel horrible about it.'] },
          honestly('“Yes. They’re right next to you.”', ['She turns around and looks. Everybody else has always looked at you.', 'counselor: Hello there.', 'eejee: ..!', 'They like her so much.']),
        ]),
        ...ask('Has anybody told you to hurt someone?', [
          { text: '“Only my trainer.”', then: ['She smiles at that, and she doesn’t write it down.'] },
          honestly('“Every day.”', ['counselor: And did you do it?', 'player: Yes.', 'You’ve never just said it before. You’ve always told people why it was a good thing.']),
        ]),
        '--',
        { fx: 'jingle', n: 3 },
        'Something starts playing in her bag. It’s the music off the tapes.',
        'counselor: Oh! Sorry! It came with the phone. I can’t work out how to change it.',
        'She holds it out at the end of her arm and squints at it until she finds the right button.',
        'You’re standing up against the wall with your hands behind you. You don’t remember getting up.',
        'counselor: There’s only one more page, and then I’ll leave you alone.',
        { text: 'PAGE 2', style: 'sys' },
        'counselor: Have you got a warm coat?',
        'player: Yes.',
        'counselor: Do you wear socks in bed?',
        'player: Sometimes.',
        'counselor: Are your feet wet?',
        'You look down at them. They’re dry.',
        'counselor: Who’s doing your hair?',
        'player: I do my own hair! I’m not a child!',
        'She hasn’t looked up. She’s reading it all off the paper in the same nice voice as before.',
        'counselor: Why didn’t you come when I called you?',
        'player: What?',
        'counselor: I said, is there somebody who could come and stay with you?',
        'You lean over and look. There are four questions on the front of it, and you’ve answered all of them. The back of it’s blank.',
        '--',
        'She puts the lid back on her pen, and she takes it off again.',
        'counselor: One of the girls went to see our nurse, back in 2001. She told her that somebody kept coming to her door at night. The nurse gave her a leaflet about sleep.',
        'player: What happened to her?',
        'counselor: I don’t know. The last counselor couldn’t tell me, either. That’s how I got the job.',
        had(ctx.game, 'n4') ? 'You know what happened to her. You were there. You’ve got no idea how you’d put that on a form.' : 'You think about the voice on the tapes. You don’t tell her about that, because you’d have to tell her about the rest of it, too.',
        'counselor: I’ve got a drawer full of those leaflets, and I’m not giving you one.',
        ...ask('Do you want me to help you?', [
          { text: '“You will go home now.”', then: ['counselor: All right.', 'It takes her two tries to get up off the chair.'] },
          honestly('“I want to go to sleep.”', ['counselor: Okay. Good. We’ll start with that.']),
        ]),
        (c) => (honest(c.game) ? [
          'She pushes her chair up against the inside of the door, and she sits down on it, and she gets out her knitting.',
          'counselor: I’m here until four o’clock. Nobody’s getting past me. I weigh a lot more than I look.',
          'You lie down with your back to her. The needles click, and it’s a very boring noise, and you listen to it for about a minute.',
          'You wake up at four, and you’ve got a blanket on that you didn’t have before. You didn’t dream about anything.',
          'She’s written a phone number on the back of your hand, in huge numbers.',
          'counselor: That’s mine. It isn’t the school’s. And I’m coming back in the last week of December, whatever you tell me.',
          'player: What if it’s three in the morning?',
          'counselor: Then I’ll be in my pajamas.',
          { do: { m: { stress: -15, energy: 15 } }, silent: true },
          { text: 'One question more on the last night', style: 'sys' },
        ] : [
          'counselor: I’ll leave you my card.',
          `She puts it down on ${church ? 'the table' : 'your desk'}. You can tell that she doesn’t believe one word on that form, and that she doesn’t know what to do about it.`,
          'You listen to her going away, one step at a time.',
          'You did it. You got rid of her. You sit on the floor for the rest of the day and wish that you hadn’t.',
        ]),
        '--',
        (c) => (honest(c.game) ? [
          'She can’t hand the form in until it’s been stamped, and you have to be there when she does it. You walk over to her office with her.',
        ] : [
          'She rings you the day after. She can’t hand the form in until it’s been stamped, and you have to be there when she does it, so you go to her office.',
        ]),
        'It’s a very small room. There’s a desk in it, and two chairs, and a drawer full of leaflets.',
        'She can’t find her stamp.',
        'counselor: The nurse has got it. She’s always got it! Sit down, I’ll be one minute.',
        { do: { fn: () => { left = clock(); } }, silent: true },
        'She goes next door to get it.',
        'There’s a report on her desk, and it’s got your name on it.',
        { widget: 'report', spec: () => ({ picked: Math.round((clock() - left) / 100) / 10, bot: () => null }) },
        'counselor: Found it! It was in with the bandages.',
        'She stamps the form, and you go home.',
        'You keep thinking about who it was. You write down everybody that you know, and you sit there and look at the list. It isn’t a long list.',
      ];
    },
  },
];
