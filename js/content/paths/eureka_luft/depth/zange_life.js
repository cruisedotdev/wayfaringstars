// Zange's life after the admission (the plot itself is depth/zange.js).
//
//   Forgiven (zPath 'mend', zMended): she asks the Director in, with a bought seat in the Program
//     (races this year, a big bond) or a regular student place (races next year) → zAtTracen,
//     zWithYou: Room 214 with you and Khan, Socialize, friendship training (mostly Willpower), and
//     she hails whoever you hail. After the Program, she comes to wherever you are instead.
//   Leashed (zPath 'leash'): stays in room 6 through the Program; after the hailing she comes to
//     wherever you go (luft.zange.leash.follow).
//   Either way, living with you: the Willpower ceiling goes to the max, and the field feels her
//     behind you (zangeShadow). JOIN in depth/zange.js.
//   The tyrant (zHitKonig): König's warm scenes are blocked (zange.js tyrantGate); these replace them.
import { JOIN } from './zange.js';

const SEAT_COST = 2000000;
const MEND = { flag: 'zPath', eq: 'mend' };
const LEASH = { flag: 'zPath', eq: 'leash' };
const TYR = { flag: 'zHitKonig' };
const NOT_TYR = { notFlag: 'zHitKonig' };
const WITH = { all: [{ flag: 'zWithYou' }, { notFlag: 'zJailed' }] };
const TRACEN = { all: [WITH, { flag: 'zAtTracen' }, { phase: 'program' }] };
const POST = { all: [WITH, { phase: 'post' }] };
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
const KHAN_214 = { all: [{ met: 'khan' }, { notFlag: 'khanLeft' }, SHARED] };
const HYPER = { all: [{ trait: 'hyperacusis' }, { notTrait: 'silence' }] };
const joinDo = { do: (c) => JOIN(c.game) };

// ───────────────────────── into Tracen ─────────────────────────

const JOINING = [
  {
    id: 'luft.zange.director', pool: 'social:zange', priority: 60, once: true,
    when: { all: [MEND, { flag: 'zMended' }, { notFlag: 'zWithYou' }, { phase: 'program' }] },
    title: 'THE DIRECTOR’S OFFICE',
    beats: [
      'You bring Zange to the Director’s office in her one clean shirt, with her hair combed flat. She stands in front of the desk with her hands behind her back and her chin up.',
      'director: Aha. So this is the girl from the papers.',
      'zange: Yes. I am the girl from the papers.',
      'player: She’s got nowhere to go. The house won’t take her back, and she doesn’t want them to. She can run, she can actually run, I’ve seen her. She just needs somewhere that isn’t a room by the river waiting for a phone to ring.',
      'player: Please, Director Akikawa.',
      'The Director looks at Zange for a long time, and Zange doesn’t move a muscle the whole time.',
      'director: She threw you over a rail, dearie.',
      'player: Yeah. I was there.',
      'director: Aha! Well, as long as we’re clear.',
      'She takes a form out of her drawer and turns it round to face you.',
      'director: There are two ways in. A seat in the Program, which costs money, because seats are paid for, I’m afraid, by somebody. Or a place with the ordinary students, which costs nothing and starts her racing next year.',
      { prompt: 'How does she get in?', choice: [
        { text: `Buy her a seat in the Program. (¥${SEAT_COST.toLocaleString('en-US')})`, req: { money: { gte: SEAT_COST } }, hint: 'She races this year. She won’t forget it.',
          do: (c) => ({ m: { money: -SEAT_COST }, bond: { zange: 25 }, flags: { zSeat: true, zRacingFrom: c.game.state.time.year } }),
          then: [
            'You sign where the Director points, and you don’t look at the number again.',
            'Zange looks at the number. She looks at it for a long time.',
            'zange: Duchess. Is too much. Nobody pay for me before. They pay for my boots, only.',
            'player: Well, now somebody paid for you. Deal with it.',
            'She bows to you, all the way down, in the middle of the Director’s office, and stays there until you pull her up by the elbow.',
          ] },
        { text: 'Ask for a place with the ordinary students.', hint: 'She starts racing next year.',
          do: (c) => ({ bond: { zange: 8 }, flags: { zRacingFrom: c.game.state.time.year + 1 } }),
          then: [
            'director: The ordinary students it is. She’ll start in the spring class and race from January.',
            'zange: I am ordinary student.',
            'She says it again on the walk back to the dorm, quietly, to herself.',
          ] },
      ] },
      'director: One more thing. We’re full, dearie. Every bed in every dorm.',
      'player: She can have our floor. Room 214.',
      { if: KHAN_214, then: ['player: Khan won’t mind.'] },
      { do: { flags: { zAtTracen: true } } },
      joinDo,
      { text: 'Zange lives in Room 214 with you now. You can train with her, and Socialize with her as normal.', style: 'sys' },
    ],
  },
  {
    // Forgiven after the Program: no Director, she just comes to you.
    id: 'luft.zange.join.post', pool: 'social:zange', priority: 60, once: true,
    when: { all: [MEND, { flag: 'zMended' }, { notFlag: 'zWithYou' }, { phase: 'post' }] },
    title: 'ONE BAG',
    beats: [
      'Zange packs everything she owns into one bag while you watch: two shirts, the sneakers, the second bowl, the second cup.',
      'zange: I go where you go. If is okay.',
      'player: It’s okay. Come on.',
      'She leaves the key in the door of room 6 and doesn’t look back at it.',
      { do: (c) => ({ flags: { zRacingFrom: c.game.state.time.year + 1 } }) },
      joinDo,
      { text: 'Zange lives with you now. You can train with her, and Socialize with her as normal.', style: 'sys' },
    ],
  },
  {
    // Leashed: after the hailing, wherever that is.
    id: 'luft.zange.leash.follow', once: true, priority: 70,
    when: { notFlag: 'zJailed' },
    title: 'AT YOUR DOOR',
    beats: [
      'The first morning after the hailing, Zange is standing outside your door when you open it. She has one bag and her boots on.',
      'zange: The Program is finished. You say after, I come. So, is after.',
      'player: I didn’t say that.',
      'zange: You don’t say no.',
      'You let her in. She puts her bag down in the corner and stands next to it until you tell her where to sleep.',
      { if: TYR, then: [
        'In Bavaria nobody asks who she is. Half the elders know already, and the other half know better than to ask.',
      ] },
      joinDo,
      { text: 'Zange goes where you go now. You can train with her, and Socialize with her as normal.', style: 'sys' },
    ],
  },
];

// ───────────────────────── Room 214 (the Program) ─────────────────────────

const TRACEN_LIFE = [
  {
    id: 'luft.zange.t.futon', pool: 'social:zange', priority: 50, once: true,
    when: TRACEN,
    title: 'THE FLOOR', sub: 'Room 214',
    beats: [
      'Zange sleeps on a futon on the floor between your bed and Khan’s, exactly in the middle, like she measured it. She probably did.',
      'At 04:30 she’s up and the futon’s folded with sharp corners and pushed under your bed, and she’s sitting on top of the folded quilt waiting for the day to start.',
      { if: HYPER, then: ['She does all of it without one sound. You only know because you were already awake.'] },
      'player: Nobody here gets up at four-thirty, Zange.',
      'zange: The bells.',
      'player: There aren’t any bells. You can sleep in.',
      'She lies back down on the bare floor, on her back, with her hands folded on her stomach, and stares at the ceiling until six.',
      { if: KHAN_214, then: [
        'khan: (into her pillow) Is the little stray going to do this every morning?',
        'player: Probably.',
        'khan: Wonderful. The goddesses love an early riser. I don’t.',
      ] },
    ],
  },
  {
    id: 'luft.zange.t.uniform', pool: 'social:zange', priority: 49, once: true,
    when: TRACEN,
    title: 'THE TRACKSUIT',
    beats: [
      'Zange’s Tracen tracksuit comes from the school shop in a plastic bag, red, a size too big because they were out of hers.',
      'She lays it out flat on the futon and stands looking at it.',
      'zange: Is red.',
      'player: Everybody’s is red. That’s Tracen.',
      'zange: At the small school is only white. Always white, so they see you in the field.',
      'player: Well, now it’s red. Put it on.',
      'She puts it on and zips it right up to her chin, and pulls the sleeves down over her hands.',
      { if: KHAN_214, then: [
        'khan: Oh, look at the stray in her colors! The goddesses take in all sorts, cutie. Even the ones that bite.',
      ] },
      'She sleeps in it that night, zipped to the chin, with the hood up.',
    ],
  },
  {
    id: 'luft.zange.t.cafeteria', pool: 'social:zange', priority: 48, once: true,
    when: TRACEN,
    title: 'THE CAFETERIA',
    beats: [
      'In the cafeteria Zange sits down across from you with her tray, and waits.',
      'player: What are you waiting for?',
      'zange: You nod. Then I eat.',
      'player: I’m not nodding. Eat your food.',
      'She looks at the curry, and at you, and at the curry. Then she eats one spoonful and waits again.',
      'player: Oh my god. Fine. Fine.',
      'You nod. She finishes the plate in about forty seconds.',
    ],
  },
  {
    id: 'luft.zange.t.race', pool: 'social:zange', priority: 47, once: true,
    when: { all: [TRACEN, { flag: 'zRacing' }] },
    title: 'HER FIRST',
    beats: [
      'Zange’s first race at Tracen is a G3 on a Sunday, and she asks you to walk her to the gate.',
      'zange: What do I do? In the turn. If somebody is on my outside.',
      'player: You run past them.',
      'zange: Only past?',
      'player: Only past. Nobody touches anybody. You just run.',
      'She frowns about it all the way down the tunnel.',
      'She finishes sixth, clean, without touching a single runner, and comes off the track grinning so hard she can’t talk.',
      { do: { bond: { zange: 6 }, m: { stress: -6 } } },
    ],
  },
  {
    id: 'luft.zange.t.daily', pool: 'social:zange', priority: 20, once: false, cooldown: 2,
    when: TRACEN,
    title: 'ROOM 214',
    beats: [
      { random: [
        ['Zange’s doing her homework on the floor with her tongue between her teeth. Japanese grammar. She’s worse at it than she is at German, which is saying something.', 'zange: Why is “ga” and “wa”? Why is both?', 'player: Nobody knows, Zange. Nobody alive knows.'],
        ['Zange puts a melon bread on your desk every morning now, from the konbini, the convenience store by the gate. She buys two and eats hers on the walk back.'],
        ['You come back from the bath and Zange has polished every pair of shoes in Room 214, including Khan’s. Khan’s are now the shiniest shoes in the building.'],
        ['Zange falls asleep sitting up against your bed while you’re reading, and you don’t wake her. Her head ends up on your knee, and you read the same page four times.'],
        ['Zange asks you what a sleepover is, because a girl in her class invited her to one. You explain. She listens like she’s getting orders, and then goes, and comes back at eleven with glitter on her face, completely baffled and very happy.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -4 } } },
    ],
  },
];

// ───────────────────────── with the others ─────────────────────────

const CROSS = [
  {
    id: 'luft.zange.x.khan', pool: 'social:zange', priority: 46, once: true,
    when: { all: [TRACEN, KHAN_214] },
    title: 'THE STRAY',
    beats: [
      'Khan’s cross-legged on her bed, eating rice crackers, watching Zange fold your laundry.',
      'khan: Does it bite?',
      'player: She’s a person, Khan.',
      'khan: Does she bite, then?',
      'zange: Only if is the order.',
      'Khan laughs so hard she drops a cracker down the back of the bed.',
      'khan: Oh, I like her! She threw you over a rail, sugar, and here she is folding your socks. The goddesses do love a joke.',
      'khan: You. Stray. Mine are on the chair.',
      'Zange looks at you. You shake your head. She folds yours and leaves Khan’s exactly where they are.',
      'khan: Ungrateful little lamb.',
    ],
  },
  {
    id: 'luft.zange.x.caviar', pool: 'social:zange', priority: 45, once: true,
    when: { all: [TRACEN, { met: 'caviar' }, NOT_TYR] },
    title: 'SORRY',
    beats: [
      'Caviar bumps into Zange in the corridor outside the showers, and they both stop.',
      'caviar: Oh! Sorry. Sorry, I wasn’t looking.',
      'zange: I am sorry. Is my fault.',
      'caviar: No, no, it was totally mine, I’m so sorry.',
      'zange: I am more sorry.',
      'You leave them there. When you come back from the shower ten minutes later they’re sitting on the bench together, still going, and Caviar is laughing so hard she’s crying.',
      { do: { bond: { caviar: 2 } } },
    ],
  },
  {
    id: 'luft.zange.x.flight', pool: 'social:zange', priority: 45, once: true,
    when: { all: [TRACEN, { met: 'flight' }, { calYear: { lte: 2004 } }] },
    title: 'STEEL',
    beats: [
      'Flight spots Zange’s boots by your door and picks one up before anybody can stop her.',
      'flight: Oh, these are disgusting. Who made these? Is this a full plate? A full steel plate in the sole?',
      'zange: For the noise. So they hear you come.',
      'flight: That’s horrible. Can I take one apart?',
      'Zange looks at you. You shrug. Flight carries the boot off in both arms.',
      'It comes back two days later in pieces, in a shoebox, with a diagram.',
      { if: { met: 'flora' }, then: ['flora: (behind her) She’ll put it back together, hon. Probably. Like, eighty percent.'] },
    ],
  },
  {
    id: 'luft.zange.x.manowar', pool: 'social:zange', priority: 45, once: true,
    when: { all: [TRACEN, { met: 'manowar' }] },
    title: 'THE PSYCHO IN WHITE',
    beats: [
      'Man O’ War stops dead in the middle of the cafeteria with her tray.',
      'manowar: Oh my god. Oh my god, Bavaria. That’s her. That’s the psycho in white. From the papers. She’s sitting with you.',
      'player: She’s eating lunch, dude.',
      'Zange stands up and stands at attention, tray and all, the way she was taught to stand for anybody important and loud.',
      'manowar: …Why’s she doing that?',
      'player: You’re loud. She thinks you’re in charge.',
      'manowar: I mean. I kind of am.',
      'By the end of the week Man O’ War has her spotting in the gym, and calls her “Psycho” to her face, and Zange answers to it.',
    ],
  },
  {
    id: 'luft.zange.x.konig', pool: 'social:zange', priority: 45, once: true,
    when: { all: [TRACEN, { met: 'konig' }, NOT_TYR, { calYear: { lte: 2004 } }] },
    title: 'HEAD OF ESTATE',
    beats: [
      'König is coming down the stairs as you and Zange are going up. Zange sees her, and stops, and goes rigid against the wall with her chin up and her hands behind her back.',
      'konig: Who taught you to stand like that?',
      'zange: The small school, Duchess. Behind the big school.',
      'konig: There’s no school behind the Institute.',
      'zange: No. There is no school. Yes.',
      'König looks at you over Zange’s head.',
      'player: There is one, Koni’. I told you.',
      'She goes on down the stairs without another word, faster than she needs to, and you hear the fire door at the bottom bang.',
      { do: { rivalry: { konig: 2 } } },
    ],
  },
];

// ───────────────────────── after the Program ─────────────────────────

const AFTER = [
  {
    id: 'luft.zange.p.bells', pool: 'social:zange', priority: 46, once: true,
    when: { all: [POST, { hail: 'house' }, MEND] },
    title: 'TWO BELLS', sub: 'The Institute',
    beats: [
      'The first time the two bells go at the Institute, Zange is out of bed and standing at the end of it before you’ve opened your eyes.',
      'She stays standing there long after the boots have stopped, white in the face, staring at the door.',
      'player: Zange. Hey. Nobody’s coming. You’re mine now, not theirs.',
      'You get up and hold her hand until her fingers stop shaking. It takes a while.',
      { do: { bond: { zange: 5 } } },
    ],
  },
  {
    id: 'luft.zange.p.alumna', pool: 'social:zange', priority: 46, once: true,
    when: { all: [POST, { hail: 'tracen' }, MEND] },
    title: 'RED',
    beats: [
      'Zange sews the Tracen crest onto her jacket herself, badly, with black thread because it’s the only kind she has.',
      'zange: Same as you. Now is same.',
      'player: It’s crooked.',
      'zange: Is mine.',
      'She wears it every day, crooked, until the thread wears through and the crest hangs by one corner, and then she sews it on crooked again.',
    ],
  },
  {
    id: 'luft.zange.p.flat', pool: 'social:zange', priority: 46, once: true,
    when: { all: [POST, { hail: ['free', 'solo'] }, MEND] },
    title: 'THE SECOND KEY',
    beats: [
      'You get a second key cut for the flat and give it to Zange.',
      'She holds it in her open hand like you might take it back.',
      'zange: For me? To come in when I want?',
      'player: That’s what a key is.',
      'She puts it on a string around her neck, under her shirt, and checks it’s still there about forty times a day.',
    ],
  },
  {
    id: 'luft.zange.p.daily', pool: 'social:zange', priority: 20, once: false, cooldown: 2,
    when: { all: [POST, MEND] },
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange runs with you at dawn. She doesn’t try to pass you anymore, and she doesn’t drop back either. She just runs at your shoulder, on the outside, where nobody can get at you.'],
        ['Zange has learned to cook exactly one thing, omurice, and she makes it every night until you beg her to learn a second thing.'],
        ['zange: Duchess. You are happy today?', 'player: Yeah, kind of. Why?', 'zange: I check. I check every day now.'],
        ['Zange laughs at something on the TV, out loud, by accident, and then looks around to see if she’s in trouble. You laugh at her. She laughs again, on purpose this time.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -4 } } },
    ],
  },
];

// ───────────────────────── the leash, tightening ─────────────────────────

const LEASH_LIFE = [
  {
    id: 'luft.zange.l.report', pool: 'social:zange', priority: 44, once: true,
    when: { all: [LEASH, { seen: 'luft.zange.leash1' }, { notFlag: 'zWithYou' }] },
    title: 'THE REPORT',
    beats: [
      'Zange has a notebook now. She’s been sitting in the stand at Tracen’s open workouts, in a cap, writing things down.',
      'zange: Man O’ War is slow on Tuesday. She eats too much on Monday. Agnes Khan is weak in the left knee, a little, after the long works. Black Caviar looks behind her at the 600. Every time.',
      'She holds the notebook out to you with both hands.',
      'zange: For you. So you know.',
      { choice: [
        { text: 'Take it.', do: { stats: { intelligence: 8 }, m: { worth: -1 } }, then: ['You take it. You read it in bed that night, all of it, twice.'] },
        { text: 'Tell her to stop.', do: { bond: { zange: -2 } }, then: ['player: Stop watching them. Just stop.', 'zange: Yes, Duchess.', 'She puts the notebook in her bag. You’re pretty sure she doesn’t stop.'] },
      ] },
    ],
  },
  {
    id: 'luft.zange.l.hair', pool: 'social:zange', priority: 43, once: true,
    when: { all: [LEASH, { seen: 'luft.zange.leash1' }] },
    title: 'PERMISSION',
    beats: [
      'zange: Duchess. My hair is in my eyes. I cut it?',
      'player: You don’t have to ask me that.',
      'zange: I ask everything now. You say, I do what you say. So I ask.',
      'She waits with the scissors in her hand. She’ll wait all night if you let her.',
      { choice: [
        { text: '“Cut it.”', then: ['She cuts it short and straight, with you watching, and sweeps up every hair from the floor.'] },
        { text: '“Leave it. I like it like that.”', do: { bond: { zange: 2 }, m: { worth: -1 } }, then: ['She puts the scissors away. She never asks about it again, and she never cuts it.'] },
      ] },
    ],
  },
  {
    id: 'luft.zange.l.post', pool: 'social:zange', priority: 20, once: false, cooldown: 2,
    when: { all: [POST, LEASH] },
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange sleeps on the floor outside your door. You told her she could have the couch. She says the door is better, because nobody gets in past a door with somebody lying across it.'],
        ['zange: Your rivals. You want I watch somebody this week?', 'player: Not this week.', 'zange: Okay. I watch anyway. In case.'],
        ['Zange brings you your coffee at five, black, at exactly the temperature you like it. You never told her. She worked it out from which cups you leave half full.'],
        ['When anyone raises their voice at you, Zange is standing next to you before they’ve finished the sentence, hands behind her back, not saying anything. They lower their voice.'],
      ] },
      { do: { bond: { zange: 2 } } },
    ],
  },
  {
    id: 'luft.zange.l.tyrant', pool: 'social:zange', priority: 45, once: true,
    when: { all: [WITH, TYR] },
    title: 'IN PAIN',
    beats: [
      'zange: Your sister. She walks with the cane now. On the stairs, I see her.',
      'zange: Is she in pain? Every day?',
      { choice: [
        { text: '“Every day. Good.”', do: { rivalry: { konig: 3 }, bond: { zange: 3 } }, then: ['Zange nods slowly.', 'zange: Good. Okay. Good.'] },
        { text: '“Don’t talk about her.”', then: ['zange: Yes, Duchess.', 'She doesn’t mention König again. She watches her, though. Every time she’s on the stairs.'] },
      ] },
    ],
  },
];

// ───────────────────────── the tyrant and her sister ─────────────────────────
// König's warm scenes are gone (zange.js tyrantGate). These are what's left.

const COLD = [
  'You find König in the library with the chessboard. She doesn’t look up. You sit down across from her anyway, and she plays the whole game against herself with you sitting there, and when it’s over she leaves.',
  'König’s in the physio room doing leg raises with a weight strapped to her ankle. You lean in the doorway and count them out loud. She stops at eleven, and waits until you go.',
  'You pass her on the stairs. She gets her back against the wall and stays there until you’re past, because she can’t get out of your way fast enough on the cane, and she won’t let you see her try.',
  'konig: Did you come to look at it? / She pulls the leg of her trousers up over the brace. / konig: Look, then. / You look. You take your time about it.',
  'König is at the window of the common room, watching the others work on the track. You stand next to her. Neither of you says anything for ten minutes, and then she limps out.',
];
const coldBeats = (ctx) => {
  const line = COLD[Math.floor(ctx.game.rng.next() * COLD.length)];
  return [...line.split(' / '), { do: { rivalry: { konig: 2 } } }];
};

const TYRANT = [
  {
    id: 'luft.zange.tk.severed', once: true, priority: 90,
    title: 'ONE DAUGHTER',
    beats: [
      'König comes to your door on a cane, with her right leg in a brace from hip to ankle. It takes her a long time to get down the corridor, and she does it herself.',
      { if: { flag: 'zRightHand' }, then: ['konig: I saw you in the tunnel. With her.'],
        else: ['konig: The girl told the police it was only her. She said it four times. Nobody says anything four times unless they were told to.'] },
      'konig: It was you.',
      { prompt: 'What do you say?', choice: [
        { text: '“Yes.”', then: ['konig: …Fine.', 'She turns on the cane, slowly, and goes back the way she came. She doesn’t look back.'] },
        { text: '“Prove it.”', then: ['konig: I don’t have to prove anything to you.', 'player: Not anymore, no. You don’t have to do anything anymore. They’ll carry you everywhere now.', 'She hits you. Open hand, hard, and nearly falls doing it, and catches herself on the doorframe.', 'You don’t touch your face. You just wait until she’s got her balance back and close the door.'] },
        { text: 'Shut the door in her face.', then: ['You close the door. She stands outside it for a long time. You can hear the cane shifting on the floor.', 'Then it goes away.'] },
      ] },
      '--',
      'Under your door the next morning, on house paper, in her handwriting:',
      '~ “The house has one daughter. Z.”',
      { do: { bond: { konig: -100 }, rivalry: { konig: 100 } } },
      { text: 'Your sister is gone to you. Nothing between you can be mended now.', style: 'sys' },
    ],
  },
  {
    id: 'luft.zange.tk.social', pool: 'social:konig', priority: 99, once: false,
    when: TYR, title: 'KÖNIG', beats: coldBeats,
  },
  {
    id: 'luft.zange.tk.eve', pool: 'evening:konig', priority: 99, once: false,
    when: TYR, title: 'KÖNIG', beats: coldBeats,
  },
  {
    id: 'luft.zange.tk.caviar', pool: 'social:caviar', priority: 95, once: true,
    when: { all: [TYR, { met: 'caviar' }] },
    title: 'NO SORRY',
    beats: [
      'Caviar doesn’t say sorry. It’s the first thing you notice. She’s said sorry to you about four hundred times since you met.',
      'caviar: She can’t do the stairs to our room. I carry her bag up every night and she pretends she could do it herself.',
      'caviar: People are saying things. About the girl in white, and you.',
      'player: People say a lot of things.',
      'caviar: Yeah. They do.',
      'She takes her phone into the bathroom to ring her mum, and locks the door.',
      { do: { bond: { caviar: -12 }, rivalry: { caviar: 10 } } },
    ],
  },
  {
    // Replaces luft.y2.coronation.
    id: 'luft.zange.tk.coronation', at: { programYear: 2, turn: 15 }, priority: 60,
    when: TYR,
    title: 'ZUGZWANG', sub: 'August 2003',
    beats: [
      'Your sister comes back from the funeral in a wheelchair, with her mother’s ring on a chain around her neck.',
      'She doesn’t ask you to walk the outer track with her at dusk. She can’t.',
      'A fax comes for you at the admin office instead, on house letterhead, signed by every one of the elders: the Duchess is invited to run the Königsstätten Krönungsrennen, the Coronation Race, “in any year of her choosing”.',
      'König’s name isn’t on it.',
      { do: { flags: { konigChallenge: true, konigWar: true } } },
    ],
  },
  {
    // Replaces luft.y3.offer.
    id: 'luft.zange.tk.offer', at: { programYear: 3, turn: 18 }, priority: 60,
    when: TYR,
    title: 'WHAT COMES AFTER', sub: 'Early October 2004',
    beats: [
      'A letter on house paper, sealed with the Head of Estate’s ring. It isn’t her handwriting. One of the elders wrote it for her.',
      '~ “After the hailing, the Duchess will return to Königsstätten. The elders have so decided.”',
      'At the bottom, in pencil, smaller, in hers:',
      '~ “Not my decision. Z.”',
    ],
  },
  {
    // Replaces luft.post.house (and counts as it for anything that waits on the homecoming).
    id: 'luft.zange.tk.home', trigger: 'turn', priority: 80, once: true,
    when: { all: [{ phase: 'post' }, { hail: 'house' }, TYR] },
    title: 'HOMECOMING', sub: 'Bavaria',
    beats: [
      'The Institute wakes at 04:30 with two bells, and then two hundred pairs of steel-soled boots hit the stone.',
      'Nobody is waiting at the top of the stairs.',
      'Your sister’s room is on the ground floor now, because of the leg. You walk past her door on your way up, and you don’t knock.',
      { if: { flag: 'zRightHand' }, then: ['Zange carries your bags up all forty-one steps and puts them down outside your door, and then stands beside them.'] },
      { do: { m: { standing: 30, honor: 5 }, fn: (ctx) => { ctx.game.state.seen['luft.post.house'] = true; return []; } } },
    ],
  },
];

// ───────────────────────── a normal kid ─────────────────────────
// Once she lives with you (Tracen, or wherever you hailed): the things nobody taught her. Each one
// waits for the one before. The keitai opens her mail and her invitations (castLife below).
// Teaching her goes the same either way; the leash only changes what you keep for yourself.

const AKADEMI = { all: [{ phase: 'post' }, { hail: 'house' }] };
const JAPAN = { not: AKADEMI };
const KHAN_NEAR = { any: [
  { all: [{ phase: 'program' }, KHAN_214] },
  { all: [{ phase: 'post' }, { rstage: 'khan', gte: 3 }, { notFlag: 'khanLeft' }, { fn: (ctx) => ctx.game.state.flags.khanFollowed === ctx.game.state.career.hail }] },
] };
const after = (id) => ({ seen: id });

const KID = [
  {
    id: 'luft.zange.n.keitai', pool: 'social:zange', priority: 44, once: true,
    when: WITH,
    title: 'THE KEITAI',
    beats: [
      { if: AKADEMI, then: [
        'You drive Zange into Munich and buy her a phone, the small grey Nokia every squire at the Institute wants. She holds the box on her knees in both hands all the way home.',
      ], else: [
        'You take Zange to the phone shop by the station and tell her to pick a keitai. She stands in front of the wall of flip phones for twenty minutes, then points at the cheapest one, in grey.',
        'player: You can have any of them.',
        'zange: Any?',
        'She takes down a pink one. Puts it back. Takes it down again, and holds it against her chest until you’ve paid.',
      ] },
      'Back in your room you show her how to write a mail. One press for A, two for B, three for C.',
      'It takes her nine minutes. She sits on the edge of your bed with her tongue between her teeth and presses every key hard, like it might go off.',
      'Your keitai buzzes.',
      { do: { mail: { from: 'zange', text: 'Welcome to KeiTai! To send a message, delete this preview message, and use the interface on your phone to type out a string to a number recipient.' } } },
      'She’s sitting about a metre away from you, watching your face.',
      'player: Zange. That’s the message that comes with the phone.',
      'zange: Is correct? I do it correct?',
      'player: You’re meant to delete it first, and then write your own.',
      'zange: Oh.',
      { if: LEASH, then: [
        'player: Close enough. Keep it on you. When I mail, you answer.',
        'zange: Always I answer. Day and night.',
      ], else: [
        'player: Close enough. Now you can mail anybody you want.',
        'zange: Anybody. …I don’t know anybody.',
        'player: You know me.',
        'She types for another four minutes. Your keitai buzzes again: “OK.”',
      ] },
      { do: { flags: { zKeitai: true }, bond: { zange: 3 } } },
      { text: 'Zange has a keitai now. She’ll mail you, and some evenings she’ll ask to see you.', style: 'sys' },
    ],
  },
  {
    id: 'luft.zange.n.favourite', pool: 'social:zange', priority: 44, once: true,
    when: { all: [WITH, after('luft.zange.n.keitai')] },
    title: 'ELEVEN',
    beats: [
      'zange: Duchess. Somebody asks me today, what is my favourite food. I say, “food”. They laugh.',
      'player: Your favourite’s the one you like best.',
      'zange: Best for running?',
      'player: No, best for you. The one that makes you happy when you eat it.',
      'She thinks about that for a long time.',
      'zange: How I know which?',
      { if: AKADEMI, then: [
        'So you walk her down to Frau Pichler’s kiosk by the station with ten euros, and she buys one of every chocolate bar on the rack, fourteen of them, and lines them up on the wall outside.',
        'She eats them one at a time, very seriously, and gives every one a score out of ten. Out loud.',
        'zange: Dark one is five. Is too dark. The one with rice inside is six. Is it okay to give five?',
        'player: Give it zero if you want.',
        'The hazelnut one is eleventh in the row.',
        'zange: Eleven.',
        'player: It only goes up to ten.',
        'zange: I know. Is eleven.',
      ], else: [
        'So you take her to the konbini by the gate with a thousand yen, and she buys one of every onigiri on the shelf, eleven of them, and lines them up on the bench outside.',
        'She eats them one at a time, very seriously, and gives every one a score out of ten. Out loud.',
        'zange: Salmon is six. Kelp is four. Is it okay to give four?',
        'player: Give it zero if you want.',
        'Tuna mayo is the last one.',
        'zange: Eleven.',
        'player: It only goes up to ten.',
        'zange: I know. Is eleven.',
      ] },
      'She buys one every day after that, and eats it on the walk back, slowly.',
      { do: { bond: { zange: 3 }, m: { stress: -4 } } },
    ],
  },
  {
    id: 'luft.zange.n.no', pool: 'social:zange', priority: 44, once: true,
    when: { all: [WITH, after('luft.zange.n.favourite')] },
    title: 'NO',
    beats: [
      'You ask Zange for the last melon bread, as a test, and she hands it straight over.',
      'player: Zange. You wanted that.',
      'zange: You ask.',
      'player: You’re allowed to say no. People say no to me all the time.',
      { if: KHAN_NEAR, then: ['khan: (from the bed) Every morning! Twice on Sundays!'] },
      'zange: To you? No?',
      'She looks frightened just saying the word out loud.',
      'player: Try it. Zange, give me your melon bread.',
      'A long pause.',
      'zange: …No?',
      'She snatches the melon bread back and holds it against her chest, white in the face, waiting for something to happen to her.',
      'player: See? Nothing.',
      'zange: (whispering) No.',
      'Then she giggles. It’s the first time you’ve heard her do it.',
      { if: LEASH, then: [
        'player: You can say it to anybody you like.',
        'zange: Anybody?',
        'player: Not me. Never me. Everybody else.',
        'zange: Not you. Okay.',
        { if: AKADEMI, then: [
          'She spends the rest of the day saying no to everybody but you: two squires, the cook, and an elder in the corridor, who goes red to the ears and walks off without a word.',
        ], else: [
          'She spends the rest of the day saying no to everybody but you: the lady at the konbini, a boy with a clipboard, a pigeon.',
        ] },
      ], else: [
        'She spends the rest of the day saying no to things: the lift, the green tea, a boy with a clipboard, a pigeon. Every time, she checks your face first.',
      ] },
      { do: { bond: { zange: 3 }, m: { stress: -4 } } },
    ],
  },
  {
    id: 'luft.zange.n.janken', pool: 'social:zange', priority: 44, once: true,
    when: { all: [WITH, after('luft.zange.n.no')] },
    title: 'JANKEN',
    beats: [
      'Nobody at the small school played anything, so you teach Zange janken: rock, paper, scissors, on three.',
      'She learns the rules in a minute. Then she loses eleven times in a row.',
      'You catch it on the twelfth. She waits half a beat, sees your hand, and throws whatever loses to it.',
      'player: You’re cheating. Backwards.',
      'zange: The Duchess wins. Is correct.',
      'player: Not at this. At this anybody can win. Try and beat me. That’s an order.',
      'She frowns at that for a long time, because it doesn’t work.',
      'Then she throws paper on your rock, and stares at her own hand.',
      'zange: I win?',
      'player: You win.',
      { if: LEASH, then: ['player: At this. Only at this.', 'zange: Only at this.'] },
      'She wins the next one too, and the one after, and by the fifth she’s laughing so hard she can’t make a fist.',
      { do: { bond: { zange: 3 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'luft.zange.n.birthday', pool: 'social:zange', priority: 44, once: true,
    when: { all: [WITH, after('luft.zange.n.janken')] },
    title: 'CANDLES',
    beats: [
      'You find out Zange doesn’t have a birthday by asking when it is.',
      'zange: Sixteen, I think. Maybe seventeen. At the small school nobody writes it.',
      'player: Then pick a day.',
      'zange: I can pick?',
      { prompt: 'Her birthday:', choice: [
        { text: '“Today.”', then: ['zange: Today. Okay. Today I am born.'] },
        { text: '“The day you came to live with me.”', then: ['zange: That day. Yes. That day is good.'] },
        { text: '“You choose.”', then: ['She thinks about it for a whole minute.', 'zange: Same as you. Then I don’t forget it.'] },
      ] },
      { if: AKADEMI, then: ['You get a cake from the bakery in the village, with her name on it in blue icing, spelled wrong.'],
        else: ['You get a strawberry shortcake from the bakery by the station, with her name on it in katakana.'] },
      'When you light the candles she sits and watches them burn down until the wax is running into the cream.',
      'player: You’re supposed to blow them out.',
      'zange: Blow? On the cake?',
      'She blows so hard that half the cream goes across the table.',
      { if: KHAN_NEAR, then: [
        'Most of it lands on Khan.',
        'khan: Oh, you little heathen! …No, leave it. Leave it! It’s an offering. I’ll wear it.',
        'She sings happy birthday at the top of her voice, all the verses she made up on the spot, with cream in her hair.',
      ] },
      'Zange keeps one of the candles in her bag after that, wrapped in a tissue.',
      { do: { flags: { zBirthday: true }, bond: { zange: 5 }, m: { stress: -6 } } },
    ],
  },
];

// Her invitations (castLife.zange.invites, kind → pool invite:zange:<kind>). The first time is a
// scene; after that, a short one.
const OUTINGS = [
  {
    id: 'luft.zange.i.shop', pool: 'invite:zange:shop', priority: 20, once: true,
    title: 'HER MONEY',
    beats: [
      { if: AKADEMI, then: [
        'Zange takes you down to Frau Pichler’s kiosk by the station. She’s got coins in her fist, and she’s been counting them all the way down the hill.',
      ], else: [
        'Zange takes you to the konbini by the gate. She’s got coins in her fist, and she’s been counting them all the way across the car park.',
      ] },
      'zange: Tonight I pay. For you also. Is my money.',
      'At the counter she puts the coins down one at a time and counts them out loud. She gets it wrong, starts again, gets it wrong. The queue behind you gets longer.',
      'zange: Sorry. Sorry. Sorry.',
      'She bows to every person in the queue, one after another.',
      { if: AKADEMI, then: ['Frau Pichler waits until she’s done and gives her a sweet off the counter for free. Zange doesn’t know what to do with it.'],
        else: ['The man at the counter waits until she’s done and gives her a free bun from the warmer. Zange doesn’t know what to do with it.'] },
      'player: You say thank you.',
      'zange: (to the counter, bowing too low) Thank you. Very much. Thank you.',
      'Outside she hands you yours with both hands, and watches you eat the whole thing.',
      { do: { bond: { zange: 3 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'luft.zange.i.shop2', pool: 'invite:zange:shop', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange pays for the two of you at the counter, counting out loud, and only gets it wrong once.'],
        ['Zange buys you the same thing she buys herself, every time. Tonight she hands it over and waits for your score out of ten.'],
        ['Zange spends twenty minutes choosing between two drinks, and buys both, and gives you the one she didn’t like.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.zange.i.purikura', pool: 'invite:zange:purikura', priority: 20, once: true,
    title: 'PURIKURA',
    beats: [
      'The photo-sticker booths are at the back of the arcade in Fuchū, past the crane games. Zange’s been told about purikura by a girl in her class, and she’s been told wrong.',
      'zange: Is for the police? The pictures?',
      'player: It’s for fun. You pull a face, it prints stickers. Get in.',
      'The first frame flashes, and she’s standing at attention with her chin up and her hands behind her back.',
      'player: Zange. Do something with your hands.',
      'The second frame, she salutes.',
      'You grab her hand and make it into a peace sign for her, and she holds it up very still while the booth counts down.',
      'On the third frame you poke her in the ribs, and she laughs, and the booth catches it with her mouth wide open and her eyes shut.',
      'She sticks that one on the back of her keitai. The others she keeps in the plastic sleeve, in the drawer, in order.',
      { do: { bond: { zange: 4 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'luft.zange.i.purikura2', pool: 'invite:zange:purikura', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Another sheet of stickers. Zange does a peace sign in all six frames now, the same one, very carefully.'],
        ['Zange tries the crane game nine times for a rabbit with one ear and gets it on the tenth. She carries it home under her arm.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.zange.i.swings', pool: 'invite:zange:swings', priority: 20, once: true,
    title: 'HIGHER',
    beats: [
      { if: AKADEMI, then: ['There’s a playground at the edge of the village with two swings, and nobody on them after dark.'],
        else: ['There’s a playground by the river with two swings, and nobody on them after dark.'] },
      'zange: At the small school is only the yard and the track. Never I sit on one.',
      'She sits down on it very carefully, holding both chains, and doesn’t move.',
      'player: You have to kick your legs.',
      'She kicks once, hard, and nearly falls off the back. You go round behind her and push instead.',
      'She goes up, and comes back, and up again, and she isn’t saying anything at all. You push her higher.',
      '!! Zange’s shout bounces off the flats across the road.',
      'zange: Higher! Duchess, higher!',
      'At the top of the last one she lets go and jumps, the way you’d come out of a gate, and lands it on both feet in the sand.',
      'zange: Again.',
      { do: { bond: { zange: 4 }, m: { stress: -6 } } },
    ],
  },
  {
    id: 'luft.zange.i.swings2', pool: 'invite:zange:swings', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Zange can push herself now. She still asks you to push her.'],
        ['You sit on the next swing and race her, and she lets you lose. Then she remembers she isn’t supposed to, and apologizes, and wins properly.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.zange.i.homework', pool: 'invite:zange:homework', priority: 20, once: true,
    title: 'HER NAME',
    beats: [
      'Zange’s kanji test is tomorrow and she knows four of them. You sit on the floor of Room 214 with her workbook between you until the lights go out at ten.',
      'She’s best at “run”, 走. She’s written it over the whole inside cover.',
      'zange: The teacher writes my name today. In the Japanese letters.',
      'She shows you: ザンゲ.',
      'zange: She says is a word already, in Japanese. Zange. She says it means, when you are sorry for something. Properly sorry, to a god.',
      'player: Repentance.',
      'zange: Repentance.',
      'She practices it under the desk lamp until she can say it without stopping in the middle. Then she writes ザンゲ on the cover of every one of her books.',
      { do: { bond: { zange: 4 }, stats: { intelligence: 4 } } },
    ],
  },
  {
    id: 'luft.zange.i.homework2', pool: 'invite:zange:homework', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['Kanji again. Zange knows thirty now. She tests herself on you, and gets cross when you’re wrong.'],
        ['Zange falls asleep on her workbook halfway through, and you finish the page in her handwriting, badly. She gets a B.'],
      ] },
      { do: { bond: { zange: 2 }, stats: { intelligence: 2 } } },
    ],
  },
  {
    id: 'luft.zange.i.snow', pool: 'invite:zange:snow', priority: 20, once: true,
    title: 'SNOW',
    beats: [
      'Zange is outside in the snow in her socks when you come down, holding a snowball in her bare hands.',
      'zange: The squires do this. They throw. Is allowed?',
      'player: It’s allowed. Go on.',
      'She throws it the way she was taught to throw anything: hard, flat, and straight at your head. It gets you right in the ear.',
      'Then she freezes, hands behind her back, waiting for whatever happens next.',
      'You pick up a handful of snow and throw it at her. It goes over her shoulder by a metre.',
      'zange: …You miss.',
      'player: Yeah. Now you throw one back. That’s the game.',
      'By the time the bells go for dinner she’s soaked to the knees, and she’s worked out how to throw them softly.',
      { do: { bond: { zange: 4 }, m: { stress: -6 } } },
    ],
  },
  {
    id: 'luft.zange.i.snow2', pool: 'invite:zange:snow', priority: 5, once: false,
    title: 'ZANGE',
    beats: [
      { random: [
        ['A snowman by the stable wall, with Zange’s scarf on it. She stands next to it in the cold for a long time, very proud of it.'],
        ['Zange lies down in the snow and makes an angel, very precisely, and then makes you one next to it.'],
      ] },
      { do: { bond: { zange: 2 }, m: { stress: -3 } } },
    ],
  },
];

// ───────────────────────── with Khan, with König ─────────────────────────

const CROSS2 = [
  {
    id: 'luft.zange.x.khan2', pool: 'social:zange', priority: 43, once: true,
    when: { all: [WITH, KHAN_NEAR] },
    title: 'BEADS',
    beats: [
      'You come back from the bath and Zange is kneeling on the floor by Khan’s bed with Khan’s rosary wound round her hands.',
      'khan: She asked what the beads were for, sweetheart! Nobody ever asks! You never ask!',
      'zange: Is for the goddesses. Khan says they are hungry.',
      'khan: Starving! They want bone, little lamb. Cracked and bled out and laid at the gate before every race.',
      'zange: Whose bone?',
      'khan: Ooh. Whose, indeed?',
      'She looks over Zange’s head at you, and she’s smiling.',
      'player: Nobody’s, Zange. Khan, take your beads back.',
      'Khan unwinds the rosary from Zange’s fingers one loop at a time, humming.',
      'khan: Pity. She’d have made a beautiful altar girl. She does exactly what she’s told.',
      'Zange stays kneeling on the floor until you tell her she can get up.',
    ],
  },
  {
    id: 'luft.zange.x.khan.drum', pool: 'social:zange', priority: 42, once: true,
    when: { all: [WITH, KHAN_NEAR, { seen: 'luft.zange.x.khan2' }] },
    title: 'THE DRUM',
    beats: [
      'At five in the morning Khan starts on her drum, the way she does every morning.',
      'Zange is out from under her quilt and on her feet at the end of the futon before the second beat, hands behind her back, staring at the door.',
      { if: AKADEMI, then: ['The same as she does for the bells.'] },
      'Khan stops drumming.',
      'khan: Oh. Oh, she stands for it! Finally, sugar, somebody in this room with some respect for the drum!',
      'player: She’s not standing for the drum, Khan. She thinks somebody’s coming for her.',
      'khan: Mm. Well. Either way, she’s standing.',
      'She starts again, louder. Zange stays standing.',
      { choice: [
        { text: 'Take the drumstick off Khan.', do: { rivalry: { khan: 3 }, bond: { zange: 3 } }, then: [
          'You take it out of her hand mid-swing.',
          'khan: Heretic!',
          'player: Zange. Sit down. Nobody’s coming.',
          'Zange sits down on the futon. Khan sulks under her duvet until seven, and then forgets she’s sulking.',
        ] },
        { text: 'Leave it. Go back to sleep.', do: { bond: { khan: 2 } }, then: [
          'You turn over and put the pillow over your head.',
          'When you wake up at seven, Zange is still standing at the end of the futon. Khan is still drumming.',
        ] },
      ] },
    ],
  },
  {
    // Forgiven, at Tracen: König hears it from Zange herself.
    id: 'luft.zange.x.konig2', pool: 'social:zange', priority: 43, once: true,
    when: { all: [TRACEN, MEND, NOT_TYR, { seen: 'luft.zange.x.konig' }, { calYear: { lte: 2004 } }] },
    title: 'THE WINDOW',
    beats: [
      'König is in the library when you bring Zange in, with the board already set up. White on Zange’s side.',
      'konig: Sit.',
      'Zange sits, straight up, hands flat on her knees.',
      'konig: Do you play?',
      'zange: No, Duchess.',
      'konig: I’m not the Duchess. She is.',
      'She shows Zange how the pawns move, and the knight, the little Umamusume, and nothing else. Then they play.',
      'Between moves König asks questions, and Zange answers every one with her eyes on the board.',
      'konig: Who sent you.',
      'zange: The elders. On the second floor.',
      'konig: Which room.',
      'zange: The one at the end, with the window. The glass is broken in the corner. From a ball, they say.',
      'König’s hand stops over her bishop.',
      'konig: I broke that window. I was seven.',
      'She doesn’t say anything else for a long time. Then she plays her move, and the next one, and beats Zange in eleven moves, and sets the pieces up again.',
      'konig: Again.',
      'They play until the library shuts. König writes letters every night that week, and she doesn’t tell you who they’re to.',
      { do: { flags: { konigKnowsElders: true }, bond: { konig: 4, zange: 3 } } },
    ],
  },
  {
    // Leashed, in the Program: König catches her in the stand.
    id: 'luft.zange.x.konig.stand', pool: 'social:zange', priority: 46, once: true,
    when: { all: [LEASH, { seen: 'luft.zange.l.report' }, NOT_TYR, { met: 'konig' }, { phase: 'program' }, { notFlag: 'zJailed' }] },
    title: 'THE STAND',
    beats: [
      'You find Zange in the stand at the open workout. König is standing over her, holding Zange’s notebook open.',
      'konig: My splits are in here. Mine are right. Yours are wrong.',
      'Zange is on her feet, hands behind her back.',
      'zange: I write for the Duchess.',
      'konig: (to you) Is she yours?',
      { prompt: 'Is she?', choice: [
        { text: '“She’s mine.”', do: { rivalry: { konig: 6 }, bond: { zange: 3 } }, then: [
          'König drops the notebook on the bench.',
          'konig: Then keep her off my track.',
          'She goes back down the steps. At the bottom she looks back once, not at you. At Zange.',
        ] },
        { text: '“Never seen her before.”', do: { bond: { zange: -3 }, m: { worth: -1 } }, then: [
          'Zange doesn’t move. Her face doesn’t do anything at all.',
          'konig: Liar.',
          'König tears out the page with her own splits on it, folds it into her pocket, and hands the notebook back to Zange, not to you.',
        ] },
      ] },
    ],
  },
  {
    // The tyrant: König and the girl who broke her.
    id: 'luft.zange.tk.zange', pool: 'social:zange', priority: 46, once: true,
    when: { all: [WITH, TYR, { met: 'konig' }] },
    title: 'THE ORDER',
    beats: [
      { if: AKADEMI, then: ['König is at the bottom of the forty-one steps, one hand on the rail and one on the cane, when you and Zange come down them.'],
        else: ['König is at the bottom of the dorm stairs, one hand on the rail and one on the cane, when you and Zange come down them.'] },
      'Zange stops one step behind you.',
      'König doesn’t look at you. She looks at Zange.',
      'konig: Did it feel like anything?',
      'zange: No. Is only the order.',
      'konig: And if she gives it again. The other leg.',
      'zange: Then is the order.',
      'König nods. Then, finally, she looks up at you.',
      'konig: She’ll do it to you one day. Somebody will give the order.',
      { prompt: 'Your sister is in the way.', choice: [
        { text: '“Go on, Koni’. We’ll wait.”', do: { rivalry: { konig: 4 } }, then: [
          'You stand at the top with Zange and watch her climb, one step at a time, all the way up past you.',
          'It takes her four minutes. You time it, and you tell her the time when she gets to the top.',
        ] },
        { text: '“Zange. Carry her up.”', do: { rivalry: { konig: 6 } }, then: [
          'Zange goes down and picks your sister up, cane and all, before König can get her arm free.',
          'konig: Put me down.',
          'Zange carries her to the top and sets her down very carefully, and straightens her coat for her.',
          'König hits her across the face with the back of her hand. Zange doesn’t blink. She looks at you, to see if she’s allowed to mind.',
          'You shake your head, and walk on.',
        ] },
      ] },
    ],
  },
  {
    // Forgiven, home in Bavaria: König goes to see the school.
    id: 'luft.zange.p.school', pool: 'social:zange', priority: 47, once: true,
    when: { all: [POST, { hail: 'house' }, MEND, NOT_TYR, { met: 'konig' }, { here: 'konig' }] },
    title: 'THE SMALL SCHOOL', sub: 'Behind the Institute',
    beats: [
      'König comes for Zange on your second morning home. She doesn’t knock.',
      'konig: Show me.',
      'Zange looks at you. You nod.',
      'She takes you both out past the stables and behind the old indoor track to a low building with whitewashed windows and no name on the door. The door’s locked. König has a squire break it.',
      'Inside there are forty beds, made with sharp corners, and a cream-blue uniform folded at the foot of each one. Nobody’s there. They cleared it out in the night.',
      'Zange stays in the doorway.',
      'zange: My bed. The third one.',
      'König walks the whole row alone, slowly, and comes back.',
      'konig: Who else knew.',
      'player: The second floor.',
      'König has the building chained that afternoon. By the end of the week three of the elders have gone home to their families for their health, and nobody says “the small school” at dinner again.',
      'That night Zange asks if she can sleep with the light on. You leave it on.',
      { do: { flags: { zSchoolShut: true }, bond: { konig: 5, zange: 4 } } },
    ],
  },
];

const DIARY = [
  { id: 'd.zange.tracen', priority: 40, once: true, tone: 'warm', when: { flag: 'zAtTracen' },
    text: 'There’s a girl asleep on our floor who threw me over a rail. Khan thinks I’ve lost it. Maybe. She folded my socks today and asked if she did it right.' },
  { id: 'd.zange.numb', priority: 45, once: true, tone: 'flat', when: { seen: 'luft.zange.guilt' },
    text: 'Watched the replay again. Fine.' },
  { id: 'd.zange.no', priority: 42, once: true, tone: 'warm', when: { all: [{ seen: 'luft.zange.n.no' }, { notFlag: 'zHitKonig' }] },
    text: 'Zange said no to me today. Over a melon bread. I’ve never been so happy to be told no in my life.' },
  { id: 'd.zange.candles', priority: 42, once: true, tone: 'warm', when: { seen: 'luft.zange.n.birthday' },
    text: 'Bought a cake. She didn’t know you blow the candles out. She keeps one of them in her bag now, wrapped in a tissue. I saw.' },
  { id: 'd.zange.tyrant', priority: 50, once: true, tone: 'dark', when: { seen: 'luft.zange.tk.severed' },
    text: 'One daughter. Fine by me. She can have the house’s pity. I’m having the rest of it.' },
];

// Her keitai: invitations and mail, once she has one (cast_ai.js zange; zKeitai).
const CAST_LIFE = {
  zange: {
    invites: [
      { kind: 'shop', when: JAPAN, text: 'Your keitai buzzes. Zange: “duchess konbini? I have 600 yen. I buy you one also”' },
      { kind: 'shop', when: AKADEMI, text: 'Your phone buzzes. Zange: “Market has new chocolate. I ask her to keep two”' },
      { kind: 'purikura', when: JAPAN, text: 'Your keitai buzzes. Zange: “What is purikura. A girl say I must do purikura. You come with me please. now?”' },
      { kind: 'swings', text: 'Zange: “there is the swings. Nobody is on them. you show me how?”' },
      { kind: 'homework', when: { all: [TRACEN] }, weight: 14, text: 'Zange: “Teacher giving thing called Test. Quite scare”' },
      { kind: 'snow', when: { all: [AKADEMI, { month: [11, 12, 1, 2, 3] }] }, weight: 20, text: 'Zange: “it is snowing”' },
    ],
    mail: [
      { id: 'z_morning', text: 'Wow', cooldown: 20 },
      { id: 'z_dinner', text: ['j', 'sorry. the button'] },
      { id: 'z_empty', once: true, text: [' ', 'I send empty one before. Please ignore the empty one. Is a mistake'] },
      { id: 'z_awake', text: ['are you awake', 'I am awake', 'ok goodnight'], cooldown: 16 },
      { id: 'z_rain', text: 'it rains. I love the rain' },
      { id: 'z_tired', when: { meter: 'energy', lt: 35 }, text: 'Duchess you look tired today' },
      { id: 'z_won', when: { lastRace: { won: true, recent: 2 } }, weight: 30, cooldown: 4, text: 'You win and I know of that is a good thing' },
      { id: 'z_lost', when: { lastRace: { placeGte: 4, recent: 2 } }, weight: 25, text: 'They cheated you are deserve win' },
      { id: 'z_eleven', when: { seen: 'luft.zange.n.favourite' }, text: 'I can count to 11! Did you know' },
      { id: 'z_no', when: { seen: 'luft.zange.n.no' }, once: true, text: 'No is a word' },
      { id: 'z_bells', when: AKADEMI, cooldown: 16, text: 'the bells are ringing. I am not get up. You say I can not get up. I am lying not get up. it very hard. Sleepy' },
      { id: 'z_sister', when: { flag: 'zHitKonig' }, cooldown: 16, text: 'Your sister is on the stairs again. You want I watch her today?' },
      { id: 'z_kanji', when: TRACEN, text: 'They teach me' },
    ],
    goals: [
      { text: 'Learn forty kanji.', when: TRACEN },
      { text: 'Win a race without touching anybody.', when: { flag: 'zRacing' } },
      { text: 'Work out what her favourite colour is.' },
    ],
    lines: {
      see: {
        _: ['Zange followed {b} around the gym for an hour, carrying her towel.', 'Zange sat with {b} at lunch and said four words.'],
        khan: ['Khan made Zange carry her drum up to the roof and back down again.'],
        caviar: ['Zange and Caviar apologized to each other for most of lunch.'],
        manowar: ['Man O’ War had Zange spot her in the gym again, and called her Psycho the whole time.'],
        konig: [
          { when: { notFlag: 'zHitKonig' }, text: 'König played Zange at chess in the library, beat her, and set the board up again.' },
          { when: { flag: 'zHitKonig' }, text: 'Zange stood at the bottom of the stairs and watched König climb them.' },
        ],
      },
      train: ['Zange ran the outer track until the lights went off.'],
      rest: ['Zange slept for eleven hours and looked guilty about it all day.'],
      out: ['Zange went to the konbini on her own, and came back with change.'],
    },
  },
};

const CHATTER = {
  zange: [
    { when: TRACEN, text: 'Zange tells you about her classes, all of them, in order, in detail. She got a B on a vocabulary test, and she’s going to frame it.' },
    { when: POST, text: 'You and Zange sit on the step outside and split a melon bread. She gives you the bigger half without being asked.' },
  ],
};

export default {
  events: [...JOINING, ...TRACEN_LIFE, ...CROSS, ...AFTER, ...LEASH_LIFE, ...TYRANT, ...KID, ...OUTINGS, ...CROSS2],
  castLife: CAST_LIFE,
  diary: DIARY,
  chatter: CHATTER,
};
