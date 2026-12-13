// Depth-pass content: Zugzwang König. See ./index.js for the module shape and docs/CONTENT_GUIDE.md for the format.
//
// She says as little as she can and almost never reaches out first (cast_ai.js: reach 0.02 below
// bond 50). Her keitai mail is one word. Care shows up sideways: the kettle moved to your side of
// the desk, rubber glued over her heel plates, the door shut on Khan's hymn.
//
// The tea: the house way is 94 degrees, four minutes, a little milk last (story.js luft.konig.tea).
// Hints: story's luft.konig.tea, the evening "NO CLOCK" scene, the "Kettle." invite, the mail
// "Ninety-four.", and Caviar's stopwatch chatter in caviar.js.
//
// Flags set here: konigTeaHint (she showed you how Mother made it), konigTeaRight (you brewed it right),
// konigQuietBoots, konigLetters, konigDrinkTold (told her the truth about drinking), konigLossHelped.

function konigRace(ctx) {
  return (ctx.game.state.lastCastResults || []).find((r) => r.id === 'konig') || null;
}
function nth(n) {
  const sx = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (sx[(v - 20) % 10] || sx[v] || sx[0]);
}

// Her room is two doors down from 214 (story.js: "down the hall, through two walls"). Scenes set in
// Dorm B need the Program: after it she races in Europe, and an expelled Lüft lives in Fuchu.
const DORM = { phase: 'program' };

const EVENTS = [
  // ═════════════════════════ THE TEA (gift special) ═════════════════════════
  // Played instead of the normal gift scene when Lüft gives König tea. The tin is already gone from
  // the bag and the engine applies no bond of its own: everything comes from the brew.
  {
    id: 'luft.gift.konig.tea', once: false, card: false,
    title: 'ASSAM', sub: 'König’s room',
    beats: [
      'You hold out the tin. König reads the whole label before she takes it.',
      { if: { any: [{ drank: true }, { hangover: { gte: 1 } }] }, then: [
        'konig: You smell like the machine behind Dorm B.',
        { do: { suspicion: { konig: 1 } }, silent: true },
      ] },
      'She fills the kettle and pushes the tin back across the desk to you.',
      { if: { flag: 'konigTeaRight' }, then: ['konig: Again.'], else: ['konig: You make it.'] },
      { if: { any: [{ seen: 'luft.konig.tea' }, { flag: 'konigTeaHint' }] }, then: [
        '~ You’ve watched her do this. You watched Mother do it for years, in the study with no clock.',
      ] },
      { label: 'brew' },
      { prompt: 'How do you make it?', choice: [
        { text: 'Straight off the boil. Five minutes. Assam can take it.',
          then: [
            'König drinks.',
            'konig: Bitter.',
            'player: It’s Assam. It’s meant to be strong.',
            'konig: It’s meant to be tea.',
            'She finishes it anyway, to the bottom, without making a face.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'Let the kettle stand until it’s ninety-four. Four minutes. A little milk, last.',
          then: [
            'You take the kettle off and watch the needle come down. Four minutes, then a little milk, last.',
            'König drinks. She puts the cup down in the exact centre of the saucer.',
            'konig: Mother’s.',
            { if: { flag: 'motherDead' }, then: ['She turns the cup a quarter-turn on the saucer, the way Mother did, and leaves her hand on it.'] },
            { if: { flag: 'konigTeaRight' },
              then: [{ do: { bond: { konig: 6 } } }],
              else: [{ do: { bond: { konig: 8 }, m: { worth: 1 }, flags: { konigTeaRight: true } } }] },
          ] },
        { text: 'Ninety. Three minutes. No milk. It’s good tea, let it taste of something.',
          then: [
            'konig: Thin.',
            'She drinks half and leaves the cup where you can see it.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'Eighty. Two minutes. Honey. The way Caviar takes hers.',
          then: [
            'König looks into the cup.',
            'konig: This is Caviar’s.',
            'She carries it across the room and sets it on Caviar’s desk, next to the koala mug.',
            { do: { bond: { konig: -1, caviar: 1 } } },
          ] },
        { text: 'Ask her how she wants it.',
          then: [
            { random: [['konig: You know how.'], ['konig: You know.'], ['She just looks at you.']] },
            { goto: 'brew' },
          ] },
      ] },
    ],
  },

  // ═════════════════════════ EVENINGS (her room) ═════════════════════════
  // Gated by socialGate in index.js: bond 45+, rivalry 40+ or a truce.
  {
    id: 'luft.konig.eve.study', pool: 'evening:konig', once: true, priority: 2,
    title: 'NO CLOCK', sub: 'König’s room', card: false,
    beats: [
      'König’s half of the room is set out like Mother’s study: a blotter, a fountain pen, a kettle on a tray. There’s no clock.',
      'Caviar’s half has a koala on most of the flat surfaces.',
      'konig: Sit.',
      'She boils the kettle, lifts it off, and watches the thermometer clipped to its side. She doesn’t pour until the needle says ninety-four.',
      'konig: Mother said boiling water bruises the leaf.',
      'player: After they took the clock out, she timed it by signing letters.',
      'konig: Four letters. Four minutes. Milk last.',
      { prompt: 'She slides the cup across.', choice: [
        { text: 'Tell her the clock came out because of you.', do: { m: { fracture: -3 } },
          then: ['konig: I know. I watched them carry it down.'] },
        { text: 'Drink it.', do: { m: { stress: -3 } },
          then: ['It tastes like the study. You have to put the cup down for a second.'] },
        { text: '“You make it exactly like her.”', kind: true, do: { bond: { konig: 2 } },
          then: ['konig: Not exactly.', 'She doesn’t say what’s missing.'] },
      ] },
      { do: { flags: { konigTeaHint: true } }, silent: true },
    ],
  },
  {
    id: 'luft.konig.eve.heels', pool: 'evening:konig', once: true, priority: 1,
    when: { bond: 'konig', gte: 55 },
    title: 'RUBBER', sub: 'The dorm stairs', card: false,
    beats: [
      'On the stairs up from the lobby you nearly walk into König on the landing. You never heard her coming.',
      'Her everyday boots have a strip of black rubber glued over each heel plate.',
      'player: Since when?',
      'konig: Tuesday.',
      'konig: The corridors here are stone.',
      { prompt: 'She doesn’t say anything else about it.', choice: [
        { text: 'Thank her.', req: { meter: 'worth', gte: 30 }, lockText: 'It gets as far as your teeth.', do: { bond: { konig: 4 }, m: { worth: 1 } },
          then: ['player: Thank you.', 'konig: For glue.', 'She goes back up the stairs, and you don’t hear that either.'] },
        { text: 'Say nothing. Walk up with her.', do: { m: { stress: -3 } },
          then: ['Two pairs of boots on the stone stairs, and only yours ring.'] },
        { text: '“They’re still steel on the track.”', do: { rivalry: { konig: 4 } },
          then: ['konig: Yes. The track is the track.'] },
      ] },
      { do: { flags: { konigQuietBoots: true } }, silent: true },
    ],
  },
  {
    id: 'luft.konig.eve.chess', pool: 'evening:konig', cooldown: 10, chance: 0.6,
    title: 'ZUGZWANG', sub: 'König’s room', card: false,
    beats: [
      'There’s a chessboard on König’s desk with a game half finished. She’s been playing herself, and both sides are losing.',
      'konig: Sit. White.',
      '~ Her name is the chess word for a position where every move you have makes it worse. She plays like it.',
      { check: { stat: 'intelligence', dc: 380 },
        pass: [
          'Forty minutes in, you leave her a position where anything she moves costs her.',
          'She studies the board until her tea goes cold.',
          'konig: Again.',
          { do: { stats: { intelligence: 5 }, bond: { konig: 2 } } },
        ],
        fail: [
          'konig: Mate in four.',
          'player: I saw it two moves ago.',
          'konig: I know. You played on anyway.',
          { do: { stats: { intelligence: 3 }, rivalry: { konig: 2 } } },
        ] },
    ],
  },
  {
    id: 'luft.konig.eve.letters', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.coronation' }] },
    title: 'CORRESPONDENCE', sub: 'The Head of Estate’s desk', card: false,
    beats: [
      'The house writes to its Head of Estate every day. The letters sit on König’s desk in three piles, and nobody has opened the tallest one.',
      'konig: You were better at letters.',
      'player: I was better at lying in letters.',
      'konig: Same thing.',
      { prompt: 'She pushes the tallest pile toward you.', choice: [
        { text: 'Help her answer them.', check: { stat: 'intelligence', dc: 340 },
          pass: [
            'You draft and she signs. By midnight the tallest pile is the shortest.',
            'Near the bottom there’s a letter from an elder asking what the Head of Estate intends to do “about the Duchess.” König reads it twice and slides it under the blotter, unanswered.',
            { do: { bond: { konig: 4 }, stats: { intelligence: 4 }, flags: { konigLetters: true } } },
          ],
          fail: [
            'Japan has made your German soft. She corrects your third draft in red ink and your fourth in silence.',
            { do: { bond: { konig: 2 }, stats: { intelligence: 2 } } },
          ] },
        { text: '“They’re your letters, Zugzwang. It’s your house.”', do: { rivalry: { konig: 4 } },
          then: ['konig: Yes.', 'She opens the next one. You leave her to it.'] },
      ] },
    ],
  },
  {
    id: 'luft.konig.eve.payphone', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ met: 'caviar' }, { rel: 'caviar:konig', gte: 30 }] },
    title: 'TEN O’CLOCK', sub: 'König’s room', card: false,
    beats: [
      'Caviar is down at the lobby payphone. She calls Victoria at nine every night and comes back at ten.',
      'König is sitting on her bed with every light on, waiting for ten.',
      'konig: What do you say. When someone is homesick.',
      { prompt: 'What do you tell her?', choice: [
        { text: '“Nothing. You leave the light on.”', do: { rel: { 'caviar:konig': 5 }, bond: { konig: 2 } },
          then: [
            'konig: I do that.',
            { if: { seen: 'luft.caviar.konig' },
              then: ['player: I know.', 'Her head turns. You don’t tell her who told you.'],
              else: ['player: Then keep doing it.'] },
          ] },
        { text: '“Ask about home. Then let her talk.”', do: { rel: { 'caviar:konig': 5 } },
          then: ['konig: She talks anyway.', 'player: Then listen. Put the book down while you do it.'] },
        { text: '“How would I know? I don’t have one.”', do: { rel: { 'caviar:konig': 4 }, m: { worth: -1 } },
          then: ['König doesn’t answer that.', 'At ten Caviar comes in with red eyes, and König asks her how the chickens are. All eleven of them, by name.'] },
      ] },
    ],
  },
  {
    id: 'luft.konig.eve.quiet', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ stressTier: ['frayed', 'strained', 'breaking'] }, DORM] },
    title: 'THE QUIET CORRIDOR', sub: 'König’s room', card: false,
    beats: [
      'König’s door is two down from yours, and the corridor outside it might as well be another building. Nobody shouts there. Nobody even runs past.',
      'You sit on the end of Caviar’s bed, because Caviar’s out. For twenty minutes neither of you says a thing.',
      'konig: When it’s loud. Come here.',
      { prompt: 'She goes back to her book.', choice: [
        { text: '“I will.”', req: { meter: 'worth', gte: 35 }, lockText: 'You’d have to believe she wants you here.', do: { bond: { konig: 4 }, m: { stress: -4, worth: 1 } },
          then: ['konig: Good.'] },
        { text: '“I’m fine.”', do: { m: { stress: -2 } },
          then: ['konig: No.'] },
        { text: 'Nod, and stay a while longer.', do: { m: { stress: -4 } } },
      ] },
    ],
  },

  // ═════════════════════════ INVITATIONS (she asked) ═════════════════════════
  {
    id: 'luft.konig.inv.walk', pool: 'invite:konig:walk', once: true,
    title: 'THE OUTER TRACK', sub: '21:00', card: false,
    beats: [
      'König is already walking when you get there, so you fall in beside her.',
      'One lap with nothing said. Then two.',
      'konig: I’m still looking.',
      'player: For what?',
      'konig: Whoever it was. On the stairs.',
      { if: { flag: 'stairsClue', eq: 'boots' }, then: [
        'player: They wore our boots.',
        'konig: I know. I’ve listened to every pair at the Institute since.',
      ] },
      'At the door of 214 she leaves you without saying good night.',
      { do: { m: { fracture: -3 } } },
    ],
  },
  {
    id: 'luft.konig.inv.tea', pool: 'invite:konig:tea', cooldown: 8,
    title: 'KETTLE', sub: 'König’s room', card: false,
    beats: [
      'By the time you get there, two cups are already poured.',
      { if: { flag: 'konigTeaRight' },
        then: ['She’s made it the house way. You can tell from the colour before you taste it.'],
        else: [
          'konig: Watch.',
          'She makes a second pot while you watch: off the boil, the needle down to ninety-four, four minutes, the milk last. She doesn’t explain any of it.',
          { do: { flags: { konigTeaHint: true } }, silent: true },
        ] },
      'Somewhere down the corridor Khan starts a hymn. König gets up and shuts the door on it, and sits back down.',
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    id: 'luft.konig.inv.track', pool: 'invite:konig:track', cooldown: 10,
    title: 'FROM THE FRONT', sub: 'The main track · after dark', card: false,
    beats: [
      'The floodlights are off. König is at the 2000-metre start in her race boots.',
      'konig: You lead. I chase.',
      'player: You never chase.',
      'konig: Tonight I do. Find out what it’s like.',
      { if: { trait: 'hyperacusis' },
        then: ['!! STEEL SOLES ONE LENGTH BEHIND YOU. EVERY STRIDE.'],
        else: ['Steel soles one length behind you, every stride.'] },
      { check: { stat: 'willpower', dc: 350 },
        pass: [
          'You hold her off to the far turn. Then she goes past you like a door slamming.',
          'konig: Longer than most.',
          { do: { stats: { willpower: 5, speed: 3 } } },
        ],
        fail: [
          'She’s past you before the back straight, and she never looks round.',
          'konig: You listened to me. Listen to the track.',
          { do: { stats: { willpower: 3 }, m: { stress: 3 } } },
        ] },
    ],
  },
  {
    id: 'luft.konig.inv.summons', pool: 'invite:konig:summons', once: true,
    title: 'A PRESENT', sub: 'Fuchu', card: false,
    beats: [
      'Caviar delivered the message and fled. König is in the corridor with her coat on.',
      'konig: Shop.',
      'It’s Caviar’s birthday on Friday. König has been to four shops and come back from all of them with nothing.',
      'konig: What does she like.',
      { prompt: 'What does Caviar like?', choice: [
        { text: '“Her parents.”', do: { rel: { 'caviar:konig': 8 }, bond: { konig: 2, caviar: 2 } },
          then: ['You take her to the import shop and show her the international phone cards.', 'konig: Ten is excessive.', 'She buys ten.'] },
        { text: '“Koalas.”', do: { rel: { 'caviar:konig': 5 }, bond: { konig: 1 } },
          then: ['König buys the biggest koala in Fuchu and carries it home under one arm. People get out of her way even faster than usual.'] },
        { text: '“Ask her yourself.”', do: { rel: { 'caviar:konig': 2 } },
          then: ['konig: No.', 'In the end she buys a tin of tea, which she drinks herself.'] },
      ] },
    ],
  },
  {
    id: 'luft.konig.inv.dinner', pool: 'invite:konig:dinner', once: true, when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.coronation' }] },
    title: 'DINNER. Z.', sub: 'A restaurant in Fuchu', card: false,
    beats: [
      'The fax didn’t say where. She’s at the gate at seven, and she takes you to a place in Fuchu with six tables and no music.',
      'She orders for both of you without asking.',
      'konig: The funeral was short. Mother would have wanted it shorter.',
      'konig: They put the clock back in the study.',
      'player: Who did?',
      'konig: The elders. I had it taken out again.',
      { prompt: 'The food comes.', choice: [
        { text: 'Ask how she is.', do: { bond: { konig: 3 } },
          then: ['konig: Head of Estate.', 'player: That’s not what I asked.', 'konig: It’s what I am.'] },
        { text: 'Insist on paying your half.', do: { m: { money: -3000 }, bond: { konig: 1 } },
          then: ['konig: Sit down.', 'You put the money on the table anyway. She leaves it there for the waiter.'] },
        { text: 'Eat.', do: { m: { stress: -3 } },
          then: ['She watches until you’ve finished, then finishes hers.'] },
      ] },
    ],
  },

  // ═════════════════════════ SHE NOTICES (suspicion) ═════════════════════════
  {
    id: 'luft.konig.drink', trigger: 'turn', priority: 20,
    when: { all: [{ suspicion: 'konig', gte: 2 }, { met: 'konig' }, DORM] },
    title: 'THE HOUSE NAME', sub: 'Room 214',
    beats: [
      'König fills your doorway. Khan takes one look at her and leaves to brush her teeth.',
      'konig: You drink.',
      'konig: I can smell it from here.',
      { prompt: 'Your sister is waiting.', choice: [
        { text: '“Yes.”', do: { bond: { konig: 4 }, m: { worth: 1 }, flags: { konigDrinkTold: true } },
          then: [
            'konig: How much.',
            'player: Enough that it’s quiet.',
            'König looks at you for a long time.',
            'konig: Mother took the clock out of the study for you.',
            'konig: Don’t waste it.',
            'She goes. She doesn’t tell the house.',
          ] },
        { text: '“I don’t.”', if: { not: { lied: 'konig' } }, do: { lied: 'konig', suspicion: { konig: -2 }, m: { worth: -2 } },
          then: [
            'König looks at you for exactly as long as it takes you to look away.',
            'konig: Fine.',
            'konig: Once.',
            'She leaves.',
          ] },
        { text: '“What do you care? I’m not house any more.”', do: { rivalry: { konig: 6 }, m: { fracture: 4 } },
          then: [
            'konig: You wear the boots.',
            'konig: The papers print the name. Mine, next to yours.',
            'konig: You go down drunk on a Japanese track, Königsstätten goes down with you.',
            'Her boots ring all the way down the corridor.',
          ] },
      ] },
    ],
  },
  {
    id: 'luft.konig.drink2', trigger: 'turn', priority: 20,
    when: { all: [{ lied: 'konig' }, { suspicion: 'konig', gte: 2 }, { seen: 'luft.konig.drink' }, DORM] },
    title: 'ONCE', sub: 'Room 214',
    beats: [
      'König puts a can from the machine behind Dorm B on your desk. It’s been crushed flat.',
      'konig: Behind the grandstand. After your last race.',
      'konig: Once, I said.',
      { prompt: 'She waits.', choice: [
        { text: 'Lie again.', req: { not: { lied: 'konig' } }, lockText: 'Not to her. Not twice.' },
        { text: 'Tell her.', do: { bond: { konig: 3 }, m: { worth: 1 }, flags: { konigDrinkTold: true } },
          then: [
            'player: Most nights. It makes it quiet.',
            'konig: Thank you.',
            'You can’t remember her ever saying that to you.',
          ] },
        { text: 'Walk out.', do: { rivalry: { konig: 6 }, bond: { konig: -6 }, m: { honor: -3 } },
          then: ['You go past her and she lets you. Behind you the can drops into your bin, and it sounds like a gate opening.'] },
      ] },
    ],
  },

  // ═════════════════════════ HER CRISIS: a G1 lost as Head of Estate ═════════════════════════
  {
    id: 'luft.konig.loss', priority: 30,
    title: 'THE FAR TURN', sub: '03:10',
    beats: [
      (ctx) => {
        const r = konigRace(ctx);
        return [r ? `König finished ${nth(r.place)} in the ${r.race}.` : 'König lost.'];
      },
      'The house had the result by fax before she was out of her silks.',
      '--',
      { if: { trait: 'silence' },
        then: ['You can’t sleep. From the window you can see someone on the far turn, alone, with the floodlights off.'],
        else: ['At ten past three you hear steel soles on the far turn. Nobody else in Dorm B would. It’s half a kilometre away.'] },
      'She’s running it alone in the dark. The far turn, a walk back, the far turn again.',
      { prompt: 'What do you do?', choice: [
        { text: 'Get your boots and run it with her.', do: { bond: { konig: 6 }, stats: { stamina: 4 }, m: { energy: -10 } },
          then: [
            'You fall in at her shoulder the fourth time round. She doesn’t send you away.',
            'On the sixth she slows, then stops, bent over her knees.',
            'konig: I heard her. In the straight.',
            'konig: “Zugzwang, your left heel is lazy.”',
            'konig: It was.',
          ] },
        { text: 'Sit on the rail and wait for her to finish.', do: { bond: { konig: 4 }, m: { stress: -2 } },
          then: [
            'It takes forty minutes. When she stops, she comes and leans on the rail beside you, breathing hard.',
            'konig: You’re up.',
            'player: You’re loud.',
            'konig: Yes.',
            'You walk back together without another word.',
          ] },
        { text: 'Tell her she’s still the best runner you’ve ever seen.', req: { meter: 'worth', gte: 40 }, lockText: 'You’ve never said anything like that to her. Not even at twelve.', do: { bond: { konig: 8 }, m: { worth: 1 } },
          then: [
            'König stops dead on the turn.',
            'konig: Don’t.',
            'player: It’s true.',
            'konig: I know it’s true. Don’t.',
            'She runs it once more, slower, then walks back to Dorm B beside you with her hand on the chain round her neck.',
          ] },
      ] },
      { do: { castStress: { konig: -20 }, flags: { konigLossHelped: true } }, silent: true },
    ],
  },
  {
    id: 'luft.konig.loss.missed', priority: 30,
    title: 'THE LIGHT', sub: 'The stairs, the next morning',
    beats: [
      'Caviar catches you on the stairs.',
      'caviar: König didn’t come to bed last night. Sorry. I know it’s not my business.',
      'caviar: I left the light on for her. For once.',
      { if: { rivalry: 'konig', gte: 60 },
        then: ['You’d have been the last person she wanted on that track. You tell yourself that a few times.'],
        else: [{ if: { trait: 'silence' },
          then: ['You slept straight through it. You sleep through everything now.'],
          else: ['At three in the morning you heard steel soles on the far turn, and you put the pillow over your head.'] }] },
      { do: { m: { stress: 3, worth: -1 } } },
    ],
  },
];

const CHATTER = [
  'König polishes her boots on a sheet of newspaper while you talk. When you stop, she looks up, so you keep going.',
  'You walk the outer track at dusk. She shortens her stride to match yours and acts as if she hasn’t.',
  'König lets the kettle sit off the boil and watches the thermometer clipped to its side. Mother did that, in the study. You’d forgotten.',
  'She fixes your grip on the teacup without a word. Two fingers, the Institute way.',
  'König reads the racing paper in silence, then hands you the page with your result on it, folded so it’s on top.',
  'An hour in König’s room. Caviar does nearly all the talking, and König lets her.',
  { when: { lastRace: { won: true, recent: 2 } }, text: 'König has your result cut out of the paper and squared up on her desk. When she sees you looking, she puts a book on it.' },
  { when: { lastRace: { won: true, grade: 'G1', recent: 2 } }, text: 'König says “{race}” once, flatly, as if she’s reading it off a list. Then she pours your tea.' },
  { when: { flag: 'knighted' }, text: 'König’s eyes go to your boots. “Spurs suit you,” she says, and nothing else for an hour.' },
  { when: { lastRace: { placeGte: 4, recent: 2 } }, text: 'König doesn’t mention your last race. She leaves the tape on your desk, cued to the far turn, and goes.' },
  { when: { lastRace: { lostTo: 'konig', recent: 2 } }, text: '“Again,” König says, before you’ve sat down.' },
  { when: { lastRace: { beat: 'konig', recent: 2 } }, text: 'König is relacing her boots and doesn’t look up. “You went early.” Ten minutes later: “It worked.”' },
  { when: { castRace: { id: 'konig', won: true } }, text: 'König won at the weekend. Her silks are already washed and folded. The trophy is in her wardrobe, behind the coats, facing the wall.' },
  { when: { castRace: { id: 'konig', won: true, grade: 'G1' } }, text: 'Another G1 for König. The house has faxed its congratulations, and she uses the fax as a coaster.' },
  { when: { castRace: { id: 'konig', won: false } }, text: 'König lost at the weekend. Caviar says she went out running before the stand had emptied and hasn’t said a word since. She doesn’t say one to you either.' },
  { when: { flag: 'motherDead' }, text: 'König wears the ring on its chain under her shirt. Now and then, while you talk, her hand goes to it.' },
  { when: { stressTier: ['strained', 'breaking'] }, text: 'König looks at you for a long moment and moves the kettle to your side of the desk.' },
  { when: { hangover: { gte: 1 } }, text: 'König pours you water instead of tea.' },
  { when: { flag: 'konigDrinkTold' }, text: 'Since you told her, there’s a glass of water next to every cup of tea she pours you. She never mentions it.' },
  { when: { flag: 'konigWar' }, text: 'Since you said “your crown,” König only talks to you about pace splits.' },
  { when: { rel: 'caviar:konig', gte: 60 }, text: 'There’s a koala mug on König’s side of the room now. Neither of you mentions it.' },
  { when: { flag: 'konigTeaRight' }, text: 'König leaves the tin of Assam on your side of the desk and sits back to wait. Apparently you make it now.' },
];

export default {
  events: EVENTS,
  castLife: {
    konig: {
      // Short and odd. She almost never sends these.
      invites: [
        { text: 'Your keitai buzzes once. König: “Kettle.”', kind: 'tea', weight: 12 },
        { text: 'A note under the door in König’s square hand: “Outer track. 21:00.”', kind: 'walk' },
        { text: 'König stands in your doorway. Khan stops mid-hymn. “Walk,” says König.', kind: 'walk', when: { met: 'khan' } },
        { text: 'König, passing your door without stopping: “Track. Tonight. Race boots.”', kind: 'track', when: { rivalry: 'konig', gte: 30 } },
        { text: 'Caviar knocks, already apologising. “König says, um. Now? Sorry. That’s all she said.”', kind: 'summons', when: { met: 'caviar' } },
        // Only in the months after the funeral (luft.konig.inv.dinner talks about it).
        { text: 'A fax for you at the admin office, on house letterhead: “Dinner. Z.”', kind: 'dinner', when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.coronation' }, { notSeen: 'luft.konig.inv.dinner' }, { any: [{ calYear: 2003 }, { all: [{ calYear: 2004 }, { month: { lte: 3 } }] }] }] } },
      ],
      // One word. Always one word.
      mail: [
        { id: 'k_eat', text: 'Eat.', when: { meter: 'energy', lt: 35 } },
        { id: 'k_run', text: 'Run.', when: { lastRace: { placeGte: 4, recent: 2 } } },
        { id: 'k_congrats', text: 'Congratulations.', when: { lastRace: { won: true, graded: true, recent: 2 } }, cooldown: 6, weight: 30 },
        { id: 'k_good', text: 'Good.', when: { lastRace: { grade: 'G1', placeLte: 3, recent: 2 } }, cooldown: 8, weight: 20 },
        { id: 'k_again', text: 'Again.', when: { lastRace: { lostTo: 'konig', recent: 2 } }, weight: 30 },
        { id: 'k_no', text: 'No.', when: { suspicion: 'konig', gte: 1 }, cooldown: 10, weight: 20 },
        { id: 'k_sleep', text: 'Sleep.', when: { stressTier: ['strained', 'breaking'] } },
        { id: 'k_94', text: 'Ninety-four.', once: true, when: { all: [{ bond: 'konig', gte: 50 }, { notFlag: 'konigTeaRight' }] } },
        { id: 'k_mother', text: 'Mother.', once: true, when: { all: [{ flag: 'motherDead' }, { calYear: 2004 }, { month: 7 }] }, weight: 60 },
        { id: 'k_ritterin', text: 'Ritterin.', once: true, when: { flag: 'knighted' }, weight: 25 },
        { id: 'k_caviar', text: 'Caviar.', when: { castStress: 'caviar', gte: 60 }, cooldown: 12, weight: 20 },
        { id: 'k_snow', text: 'Snow.', when: { month: [1, 2, 12] }, cooldown: 24 },
        { id: 'k_earplugs', text: 'Earplugs.', once: true, when: { all: [{ trait: 'hyperacusis' }, { not: { owned: 'earplugs' } }, { stressTier: ['frayed', 'strained', 'breaking'] }] } },
        { id: 'k_posture', text: 'Posture.', cooldown: 20, weight: 4 },
      ],
      goals: [
        { text: 'Lead every race from the gate.' },
        { text: 'Win the Arima Kinen.', when: { month: [10, 11, 12] } },
        { text: 'Make Venus Paques run the last furlong looking at her back.', when: { flag: 'venusKnown' } },
        { text: 'Answer every letter from the house the day it comes.', when: { flag: 'motherDead' } },
        { text: 'Get Mother’s ring to fit her finger.', when: { flag: 'motherDead' } },
        { text: 'Keep Linder’s Thursdays out of the house records.', when: { flag: 'linderCovered' } },
        { text: 'Find out who was on the stairs.' },
        { text: 'Leave the light on until Caviar is asleep.', when: { met: 'caviar' } },
        { text: 'Sleep five hours a night. Linder’s orders.' },
        { text: 'Beat Eureka where the whole house can see it.', when: { flag: 'konigWar' } },
      ],
      lines: {
        see: {
          caviar: [
            '{a} left the light on until {b} was asleep.',
            '{a} and {b} did their homework at opposite ends of the room. {b} talked the whole time, and {a} didn’t ask her to stop.',
            '{a} walked {b} down to the lobby payphone and waited outside the booth.',
          ],
          manowar: [
            '{b} challenged {a} to arm-wrestle at the middle table. {a} looked at her until she sat back down.',
            '{b} talked at {a} through a whole lunch. {a} said one word. Nobody agrees on which.',
          ],
          flight: ['{a} looked at {b}’s new glider for a full minute and said, “Heavy.” {b} rebuilt the wing that night.'],
          khan: ['{b} asked to bless {a}’s boots. {a} let her, once.'],
          flora: ['{b} gave {a} a sprig of rosemary. {a} kept it in her breast pocket all week.'],
          _: ['{a} spent an evening with {b}. It was very quiet.'],
        },
        train: [
          '{a} ran the far turn alone until the groundskeeper turned the floodlights off.',
          '{a} was on the track at 04:30, Institute hours. Nobody asked her to be.',
          { text: '{a} trained with Linder. Mondays. Not Thursdays.', when: { flag: 'linderCovered' } },
        ],
        rest: ['{a} spent her day off polishing boots.', '{a} rested. According to Caviar, that means reading the racing paper twice.'],
        out: ['Someone saw {a} in a tea shop in Kichijoji, reading every label in the place.', '{a} went into Fuchu and came back with nothing.'],
      },
    },
  },
  giftLines: {
    konig: {
      love: ['König turns it over once, sets it on the desk and moves it a centimetre to the left.'],
      like: ['König says nothing. It goes in the desk drawer she keeps locked.'],
      neutral: [
        'König says “Thank you” like someone signing for a parcel.',
        'König puts it on the shelf with the other things people give her and lines it up with the edge.',
      ],
      dislike: ['König looks at it for a while. “Hm.” It goes in a drawer, and it doesn’t come out again.'],
      repeat: ['König holds it up. “Again.” She keeps it anyway.'],
      items: {
        chocolate: [
          'König eats one square and wraps the rest. By Friday it’s gone, and she won’t discuss it.',
          '“Swiss?” König asks. It isn’t. She eats the whole row.',
        ],
        mandarins: ['König peels one in a single unbroken spiral and gives you half.'],
        incense: ['König sniffs the packet. “Khan’s,” she says, and puts it in a drawer.'],
        phonecard: ['König turns the phone card over and doesn’t say anything. That night it’s on Caviar’s pillow.'],
        seeds: ['König reads every packet, front and back. “Flora’s,” she says, and that’s the end of it.'],
        parts: ['König weighs the servo in her palm. “For Flight.” You don’t argue.'],
        flowers: ['König holds the bouquet away from her body like a wet umbrella. “What for.” They’re in the bin by morning.'],
        newest: ['König looks at it, then at you. “What does it do.” You explain. She lets you finish. “No.”'],
      },
    },
  },
  chatter: { konig: CHATTER },
  crises: [
    // Her first G1 loss as Head of Estate (not one you beat her in: luft.sisters.win covers that).
    {
      id: 'konig_loss', cast: 'konig',
      when: { all: [{ castRace: { id: 'konig', won: false, grade: 'G1' } }, { flag: 'motherDead' }, DORM, { not: { lastRace: { with: 'konig', recent: 1 } } }] },
      need: { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] },
      event: 'luft.konig.loss', missed: 'luft.konig.loss.missed', turns: 1,
    },
  ],
  diary: [],
  voice: [
    { text: 'She got the house. You got the stairs.', after: ['konig'] },
    { text: 'She’s only here because Mother told her to look after you.', after: ['konig'], when: { notFlag: 'motherDead' } },
    { text: 'Say something. No, not that. You’ll say it wrong.', after: ['konig'], when: { meter: 'worth', lt: 30 } },
  ],
  dates: [],
};
