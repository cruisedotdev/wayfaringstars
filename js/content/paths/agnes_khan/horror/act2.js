// The horror: the empty academy (n5 to n10) and the hallway (n11). She wakes up in Room 214 and everybody's gone. The hub
// comes back, the same as it's been for years, with something changed in it each time, until it doesn't
// need her for it. When each of them comes is up to deal.js, and n5 is always the first of these, if it's in the run.
import { hor, real, rulesBroken, had, nightOf, cardAt } from '../horror_mech.js';
import { VOICE } from './voices.js';
import { season, tape, night } from './act1.js';
import { academy } from './hub.js';
import { TAPE4 } from './tapes.js';

const STATS = ['SPD', 'STA', 'STR', 'WIL', 'INT', 'CHA'];

// The hub on the ninth night, and again on the tenth.
const PRAY = (id) => ({ id, label: 'Pray', desc: 'Pray.' });
const prayHub = (g) => ({
  name: g.state.name, when: 'Pray', stats: STATS.map(() => ['PRAY', 999]), people: ['Pray'], note: 'Pray.', status: [['Pray', 'Pray']], log: [],
  actions: [PRAY('a'), PRAY('b'), PRAY('c'), PRAY('d'), { id: 'mail', label: 'Mail', desc: '1 unread.' }, PRAY('e'), PRAY('f'), PRAY('g'), PRAY('h')],
});

// The seventeen others on the card, and none of them have come.
const CARD = ['ladypastel', 'trotstar', 'rosebud', 'sunrise', 'luft', 'flight', 'flora', 'caviar', 'konig', 'manowar', 'venus', 'reddesire', 'zange'];
const FILL = ['Agnes Khan', 'Agnes Khan', 'Agnes Khan', 'Agnes Khan', 'Agnes Khan'];

// The hallway: in some of them she gets back to bed, and it's morning, and it's a normal one (ui/khan/double.js). One of
// the buttons is a door, and she's still in there. What she did in the corridor is kept for the last night.
const keep = (c, res) => { if (res?.mem) hor(c.game).mem = { ...hor(c.game).mem, ...res.mem }; };
const again = (res, n) => [
  { fx: 'silence' }, { fx: 'horror', on: false }, { fx: 'tab' },
  { widget: 'morning', spec: { turns: 1, bot: () => null } },
  { fx: 'horror', on: true }, { fx: 'wrong', n }, { fx: 'lost', n }, { fx: 'tab' }, { fx: 'silence' },
  { widget: 'doors', spec: { ...res, bot: () => null }, done: (c, r) => { keep(c, r); rulesBroken(c, r); return null; } },
];

export const ACT2 = [
  {
    id: 'khan.hor.n5', title: 'THE FIFTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => {
      const f = ctx.game.state.flags;
      const gone = f.kHome || f.dormD || f.expelled;
      return [
        ...night(ctx, 'There’s nobody here'),
        { fx: 'hum', bed: 'empty', secs: 6 },
        'You wake up in Room 214.',
        gone ? 'You don’t live in Room 214 any more.' : 'Lüft’s bed has been stripped down to the mattress. There’s a clean square on the wall where her calendar was.',
        'The radiator isn’t clanking. You lie there and wait for it to do it twice, and it doesn’t do it at all.',
        'player: Lüft?',
        'You go out into the corridor. All the doors are open, all the way down, and all the beds are made.',
        'player: Is this for me? Did you send them away for me?',
        'eejee: ..!',
        'They want you to have a normal day.',
        () => academy(ctx, {
          when: 'Tracen Academy', stats: STATS, people: [], note: 'Good morning.', log: [],
          status: [['Students', '1'], ['Mood', 'Good']],
          actions: [
            { id: 'train', label: 'Train', desc: 'Raise a stat. Costs energy.', beats: [
              'You run the outer track. Somebody’s left the timing gate on, and it beeps when you go through it.',
              { text: '1:12.4', style: 'sys' },
              { fx: 'snd', name: 'floor', v: 0.5, pan: -0.7 },
              'You’re walking back with your hands on your hips when it beeps again.',
              { text: '1:12.9', style: 'sys' },
            ] },
            { id: 'social', label: 'Socialize', desc: 'Spend time with someone.', beats: [
              { widget: 'names', spec: { title: 'SOCIALIZE', names: [], text: '', bot: () => null } },
              'You go to the canteen instead. It’s laid for five hundred. There’s a tray at every place and the rice is still steaming.',
              { fx: 'jingle', n: 2 },
              'There’s a radio on in the kitchen. It’s playing the music off the tapes. It gets to the end, and it starts again.',
              'You sit down in your chair at the Agnes table and say good morning to it. You tell it about the tapes. You talk to it for about an hour, and you leave gaps for them to answer you.',
            ] },
            { id: 'rest', label: 'Rest', desc: 'Recover energy.', beats: [
              { fx: 'snd', name: 'drip', pan: 0.7 },
              'You lie down on your bed. There’s a tap running in the showers.',
              'You get up and turn it off, and you lie down.',
              'There’s a tap running in the showers.',
              'You get up and turn it off. It’s a different one this time. The floor’s wet, and there are footprints in it, and they’re your size.',
              'You lie down.',
            ] },
            { id: 'outing', label: 'Go out', desc: 'Leave campus for a while.', beats: [
              'You go out through the front gates and follow the wall. You keep it on your left. You walk for twenty minutes past parked cars with nobody in them.',
              'You come to a pair of gates, and they’re the front gates, and you’re outside them.',
              'The road’s behind you. You could cross the road.',
              { prompt: 'You could cross the road.', choice: [
                { text: 'Cross the road.', then: ['It’s wider than you remember. You walk for quite a long time, and you step up on the other curb, and it’s the front gates.'] },
                { text: 'Go back in.', then: ['You go back in. It’s warmer in there, at least, and somebody’s made lunch.'] },
              ] },
            ] },
          ],
        }, 3),
        '--',
        'It gets dark at about four. You go around and turn on all the lights in the building, and you can see it from the track, all lit up with nobody in it.',
        'player: I would like them back now, please.',
        'eejee: ...',
        'player: Eejee. I’m asking nicely.',
        'You hear yourself say it. You can’t remember when you last asked for something nicely.',
      ];
    },
  },

  {
    id: 'khan.hor.n6', title: 'THE SIXTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const names = CARD.filter((id) => g.content.cast[id]).map((id) => g.name(id));
      return [
        ...night(ctx, 'They’re all in the gate'),
        { fx: 'hum', bed: 'empty', secs: 6 },
        'You’ve been entered for another one.',
        'You hung your silks up in the changing room when you got home, and they were still wet. Somebody’s washed them and ironed them, and there’s a number 1 on them. There are seventeen other hangers, and there’s nothing on those.',
        'You walk out to the paddock in the dark. Your legs are still stiff from this afternoon. They’ve cut the grass and put up the rails, and there are eighteen names on the board. You’re the only one who’s come.',
        'You could go back to bed. You stand there and think about it, and then the speaker says your name, and your legs start walking. They’ve always been like that.',
        { widget: 'norace', spec: {
          name: 'Agnes Khan Memorial', meta: 'Turf 2400m · Night', runners: [null, ...[...names, ...FILL].slice(0, 17)],
          calls: [
            ['And they’re off!', 'It’s a beautiful even start. Nobody’s missed it.'],
            ['Lady Pastel goes on in front, with Trot Star outside her.', 'Rosebud’s third, and she’s looking comfortable!'],
            ['They’re strung out down the back. What a pace!', 'Agnes Khan’s last, as usual, and there’s one more behind her.'],
            ['Here comes the last turn, and here comes the German girl!', 'I can’t see a number on the one at the back.'],
            ['It’s Agnes Khan! She’s gone past them all!', 'It’s Agnes Khan first, and it’s Agnes Khan second!', 'Would you listen to that crowd!'],
          ],
          bot: (r) => { const x = r(); return x < 0.3 ? { looks: 4, waits: 0, met: true } : { looks: Math.floor(r() * 3), waits: x < 0.65 ? 2 : 0, met: false }; } },
        done: (c, res) => (res?.met ? [
          { fx: 'silence' },
          'You go past the post, and you slow down, and you stop. The speaker’s gone off. You can’t hear anybody.',
          { text: '1st · AGNES KHAN · 2nd · AGNES KHAN', style: 'sys' },
          'The board says that there was a head in it.',
          'You stand there with your hands on your knees, and you read it again.',
          { fx: 'clock', now: 'The clock on the board has stopped at {t}. That’s the time right now.', alt: 'The clock on the board has stopped.', wait: true },
          'Your silks are on their hanger in the changing room, ironed, with the number 1 on them. You’re wearing what you sleep in.',
          'There’s something on one of the other hangers now, too. It’s another set of the same silks, and they’re soaked through.',
        ] : [
          { fx: 'silence' },
          'You go past the post, and the grandstand’s all lit up, and there isn’t anybody in it.',
          { text: '1st · AGNES KHAN · 2nd · AGNES KHAN · 3rd · AGNES KHAN', style: 'sys' },
          { fx: 'clock', now: 'The clock on the board has stopped at {t}. That’s the time right now.', alt: 'The clock on the board has stopped.', wait: true },
          'You always thought you’d like it more than that.',
          '--',
          ...((res?.waits || 0) >= 2 ? [
            'She’s come to a stop next to you. You can’t see her. You can hear her breathing, and it hurts her, low down on the left.',
            'You know those lungs.',
            'player: I got your room.',
            { fx: 'voice', id: 'g.3', v: 0.6 },
            { say: 'voice', text: 'A real person wants something.' },
            'player: Then what do you want?',
            { say: 'voice', text: 'My mom.' },
            'She doesn’t say anything else. The grass comes up again, a step at a time, all the way back to the gate.',
            { do: { fn: (x) => { hor(x.game).eye += 1; } }, silent: true },
          ] : [
            'The feet behind you stop just after yours do.',
            'You wait for her to say something. You can hear her breathing, and it’s awful, like she’s never had to run that far before.',
            'Then she goes back the way she came. She’s walking, and it takes her a very long time.',
          ]),
        ]) },
      ];
    },
  },

  {
    id: 'khan.hor.n7', title: 'THE SEVENTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => [
      ...night(ctx, 'You should be asleep'),
      { fx: 'hum', bed: 'empty', secs: 6 },
      'You wake up in Room 214. It’s a normal day.',
      { fx: 'clock', now: 'Somebody has set your alarm clock. It says {t}, and it’s right. You should be asleep.', alt: 'Somebody has set your alarm clock. You should be asleep.', wait: true },
      () => academy(ctx, {
        when: 'Tracen Academy', people: ['Eejee', 'Eejee'], note: 'Good morning.', clock: true,
        // (What a mother asks. It reads differently after the ninth night.)
        stats: ['EATEN', 'SLEPT', 'COAT', 'SOCKS', 'WARM', 'HOME'],
        status: [['Students', '1'], ['Mood', 'Good']],
        log: ['You got up.', 'You got up.', 'You got up.'],
        actions: [
          { id: 'train', label: 'Train', desc: 'Raise a stat. Costs energy.', beats: [
            'You run until your knee goes, and then you go a bit further on it.',
            'There’s somebody in the stands. They’re right up at the top, sitting very straight, and they’ve got a coat on.',
            'It takes you eight minutes to get up there. It’s a coat. It’s a small one, for a child, and it’s been buttoned up over the back of the seat.',
            'It’s got your name inside the collar in your grandmother’s stitching.',
          ] },
          { id: 'social', label: 'Socialize', desc: 'Spend time with someone.', beats: [
            { widget: 'names', spec: { title: 'SOCIALIZE', names: ['Eejee', 'Eejee'], text: 'Spend time with someone.', bot: (r) => (r() < 0.5 ? 0 : 1) }, done: (c, i) => (i === 0 ? [
              'You sit on the canteen steps with the first one. They’re down your left side, where they’ve always been, and they’re not very bright today.',
              'eejee: ..?',
              'They want to know if you’ve got your coat.',
              'player: It’s in the stands.',
              'eejee: ..!',
              'They want you to go and put it on. You tell them it won’t fit you any more, and the light goes in and out for a while, like they’re trying to think of something else.',
            ] : [
              'You sit on the canteen steps with the second one.',
              'They’re in the doorway behind you, and they fill it. You can see your own shadow going all the way across the yard.',
              'player: Which one of you is it?',
              'eejee: ……',
              'They don’t want anything. They’re just looking at you.',
              'You sit there for as long as you can stand it. Then you get up, and you walk, and you make sure you don’t run.',
            ]) },
          ] },
          { id: 'rest', label: 'Rest', desc: 'Recover energy.', beats: [
            'You go to lie down.',
            'You’re on your knees. The boards are cold and your hands are already folded. You don’t remember getting down here.',
            'You get up, and you go to lie down.',
            'You’re on your knees.',
            { prompt: 'Rest.', choice: [
              { text: 'Rest.', then: ['You’re on your knees. It’s dark out now, and your legs have gone dead under you.'] },
              { text: 'Rest.', then: ['You’re on your knees. You’ve bitten through your lip, and you’ve been saying the same line for a while. It isn’t from any of the prayers.'] },
              { text: 'Rest.', then: ['You’re on your knees.', 'You’re on your knees.', 'You’re on your knees.'] },
            ] },
          ] },
          { id: 'wash', label: 'Wash', desc: 'There’s something on your face.', beats: [
            'All the showers are on, and there’s nobody in them. You wipe the steam off the mirror with your sleeve.',
            'You’ve got something white dried in the corners of your mouth. You get it off with your thumbnail.',
            { widget: 'mirror', spec: { bot: (r) => (r() < 0.4 ? 'yes' : r() < 0.7 ? 'no' : 'none') }, done: (c, res) => (res === 'yes' ? [
              'There isn’t anybody in it. There’s the wall behind you, and the hooks, and the door.',
              'It’s the mirror that was looking. It’s seen you now.',
            ] : res === 'no' ? [
              'There isn’t anybody in it.',
              'That’s all right. You don’t have to. It’s seen you already.',
            ] : [
              'There isn’t anybody in it. There’s the wall behind you, and the hooks, and the door.',
              'You put your hand up to your face to check. It’s still there. There isn’t anything on it.',
            ]) },
          ] },
        ],
      }, 3),
      '--',
      'It’s dark again. You drag your mattress out into the corridor, where you can see both ends of it.',
      'You used to think that they needed you to be hated by everybody. You worked very hard at it. You were good at it, too.',
      'You wonder what they’re going to do with you, now that there’s nobody left to do it.',
    ],
  },

  {
    id: 'khan.hor.n8', title: 'THE EIGHTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => [
      ...night(ctx, 'Please don’t turn around'),
      { fx: 'hum', bed: 'empty', secs: 6 },
      tape(ctx, { room: 'av' }, 4, 'WHO IS THIS FOR?', TAPE4, { more: true, hint: 'There’s something out there again.', took: had(ctx.game, 'n4') ? 'She only ever made three.' : had(ctx.game, 'n3') ? 'There’s a fourth one.' : had(ctx.game, 'n2') ? 'It says four on it. I never got three.' : 'It says four on it. I never got two and three.', sees: { av: { tapes: 'They’ve all got your name on them.', board: 'It’s the exam timetable. All of the exams were yesterday.', blinds: 'It’s dark out.' } } }),
      'You get up, and you go and look. There’s nobody in the corridor. Somebody’s left a pen and some paper on the floor outside.',
      'eejee: ..?',
      'They want you to write to your mother.',
      'You’ve never done that. You wouldn’t know where to send it. You sit down on the floor with your back against the wall and start with something nice, about the racing.',
      { widget: 'letter', spec: { to: 'Mama,', bot: () => ({ typed: 100 }), text: [
        'I tell people that you’re with the goddesses. I tell them that you didn’t say anything.',
        'I’ve never told anybody about the mitten.',
        'There was black stuff coming out of your mouth, and I wiped it off for you. That’s how I always remember it. I wiped it off once. Then you started again, and you said that it was my fault, and I put the mitten back.',
        'I wasn’t wiping anything the second time. I only held it there. I wanted you to stop saying it.',
        'You went on talking through it, so I can’t have been pressing very hard. I was six. I don’t think that I was pressing hard.',
        'Then you stopped.',
        'I’ve asked them about it every night since then, and they won’t tell me if it was me.',
      ] } },
      { do: { fn: (c) => { hor(c.game).letter = true; } }, silent: true },
      'You read it through. You were going to tell her about the racing.',
      'You’ve never told anybody that. You’ve prayed for four hours a day since you were six, and you’ve left it out every time, in case they hadn’t noticed.',
      { prompt: 'There’s an envelope.', choice: [
        { text: 'Mail it.', then: [
          'There’s a mailbox at the end of the corridor. There never used to be. You put it in, and you don’t hear it land.',
          'There’s a letter sticking out of the slot. It’s in your mother’s writing, and it isn’t to you.',
        ] },
        { text: 'Tear it up.', then: [
          'You tear it up so small that you can’t hold on to all the pieces.',
          'There’s still an envelope on the floor. It’s in your mother’s writing, and it isn’t to you.',
        ] },
      ] },
      { fx: 'paper', which: 'mother' },
      'You put it inside your shirt. You can’t open it. You’re too scared of what she’d say.',
      'eejee: ..!',
      'eejee: ..!',
      'They really want you to read it. They’re so bright that you have to put your arm over your eyes.',
    ],
  },

  {
    id: 'khan.hor.n9', title: 'THE NINTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const who = real(g)[0] || 'reddesire';
      const near = !!real(g)[0];
      return [
        ...night(ctx, 'PRAY'),
        { fx: 'hum', bed: 'empty', secs: 6 },
        'You wake up on your knees.',
        { widget: 'pray', spec: { ...prayHub(g), most: 7, bot: (r) => ({ id: r() < 0.8 ? 'mail' : 'a', rec: [] }) },
        done: (c, res) => [{ do: { fn: (x) => { hor(x.game).rec = res?.rec || []; } }, silent: true }, ...(res?.id === 'mail' ? [
          'Your keitai is under the mattress. It’s got one bar, and it hasn’t had one for weeks.',
          `There’s a mail on it from ${g.name(who)}.`,
          { text: `“${VOICE[who].stop}”`, style: 'dim' },
          'You read it standing up in the corridor. You try all four rules on it.',
          near ? 'She’s real.' : 'She’s real. She’s the only one who still writes to you.',
          'eejee: ...',
          { prompt: 'They want you to put it down.', choice: [
            { text: 'Put it down.', eejee: 'byerley', words: ['Down.', 'Put it down.'], then: [
              'You put it down on the floor with the screen up. It stays lit for a minute, and then it goes out.',
            ] },
            { text: 'Write back.', do: { fn: (x) => { hor(x.game).answered = true; } }, silent: true, then: [
              'You write, “I don’t know how to come home.”',
              'You press send before anyone can stop you. The bar goes away. You don’t know if it sent.',
              'eejee: ..?',
              'You could swear that they’re pleased with you.',
            ] },
          ] },
        ] : [
          'You pray. When you look up it’s dark out, and your phone’s been buzzing under the mattress, and it’s stopped.',
          'There’s one mail on it. By the time you’ve got it open, the light’s gone out of the screen and it won’t turn back on.',
        ])] },
        '--',
        `You get up off the floor in the middle of ${season(ctx)}, and you walk out of the front doors, and across the yard, and through the front gates.`,
        'Nobody has told you to do it.',
        'You’ve got one foot off the curb.',
        { fx: 'silence' },
        { fx: 'cut', ms: 1400, wait: true },
        { fx: 'crash', wait: true, message: 'Error: there is nobody left to wake up', lines: ['at wake (room214.js:6)', 'at wake (room214.js:6)', 'at wake (room214.js:6)', 'at pray (village.js:94)', 'at knock (door.js:1)'] },
        { fx: 'restart', wait: true },
        { widget: 'falsetitle', spec: { first: true, bot: () => 'continue' } },
        { fx: 'cut', ms: 900, wait: true },
      ];
    },
  },

  // The ninth night's mouse, played back (ui/khan/nights.js replayWidget).
  {
    id: 'khan.hor.n10', title: 'THE TENTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => {
      const H = hor(ctx.game);
      return [
        ...night(ctx, 'You can stay there. It’s playing'),
        { fx: 'hum', bed: 'empty', secs: 6 },
        'You wake up on your knees. It’s the same morning. You’ve done this one before.',
        { fx: 'smear', ms: 1000, wait: true },
        'You go to get up, and you’re already getting up.',
        { widget: 'replay', spec: { ...prayHub(ctx.game), note: 'You don’t have to do anything.', rec: H.rec, bot: (r) => ({ took: r() < 0.8 }) },
          done: (c, res) => [
            { do: { fn: (x) => { const o = hor(x.game); o.rec = null; o.took = !!res?.took; } }, silent: true },
            ...(res?.took ? [
              'You get hold of her by the wrist. It’s your own wrist, and it pulls like a dog on a rope.',
              'You get your hands back at about four in the morning. The skin’s come off both of your knees, and you’ve got no idea how long she was at it.',
              'player: Who was that?',
              'eejee: ...',
              'She went to all the places that you went to. She’d been watching you do it.',
            ] : [
              'She’s better at it than you are. She doesn’t get tired, and she doesn’t look at the door.',
              'You sit down in the corner of your own head and watch her. It’s restful, and that’s what scares you the most, afterwards.',
              'Some time after four she gets bored of it, and you fall over sideways, and your legs are yours again.',
            ]),
            'You used to think that you were the only one who could do this. You were so proud of it. It turns out that they can do it without you.',
          ] },
        '--',
        'It’s all going to be in the log. You want to see what it did with you.',
        (c) => [{ widget: 'oldlog', spec: { took: hor(c.game).took, bot: () => null } }],
        'You shut it. Your hands won’t keep still, so you sit on them.',
        'player: I can’t read. That’s what it is. I’m too tired to read.',
        // The hallway's next.
        ...(cardAt(ctx.game, nightOf(ctx.game) + 1) === 'n11' ? [
          '--',
          'There’s snow on the floor of Room 214. It’s been coming in under the door for a while, and it’s up to the legs of the bed.',
          'You push the door open. It’s only the corridor.',
        ] : []),
      ];
    },
  },

  // One long walk with no cuts in it (ui/khan/doors.js), and it's a different one each time (ui/khan/route.js).
  {
    id: 'khan.hor.n11', title: 'THE ELEVENTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => [
      ...night(ctx, 'It’s only the corridor', { plain: true }),
      { fx: 'hum', bed: 'empty', secs: 6 },
      'It’s half past three in the morning. You’ve got one boot on, and you couldn’t find the other one.',
      'You’re going to go and tell the caretaker that it’s snowing in your room. You’re quite angry about it. You’ve worked out what you’re going to say to him.',
      ['n5', 'n6', 'n7', 'n8', 'n9'].some((id) => had(ctx.game, id)) ? 'You’ve got your hand on the door before you remember that he’s gone, too.' : 'You’ve got your hand on the door before you remember that he goes home at six.',
      'You go out and look for him all the same. You don’t want to be in there with it.',
      { widget: 'doors', spec: { bot: (r) => ({ broke: r() < 0.3 ? 1 : 0 }) }, done: (c, res) => { keep(c, res); rulesBroken(c, res); return res?.part ? again(res, nightOf(c.game)) : null; } },
      { fx: 'silence' },
      'You put your hand flat on the door. The wood’s warm.',
      'eejee: ..!',
      'They don’t want you to touch it.',
      'You look back the way you came. It’s only the corridor. It’s got eleven doors on it, and it doesn’t have a corner anywhere.',
    ],
  },
];
