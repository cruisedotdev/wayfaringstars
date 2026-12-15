// Depth-pass content: Zugzwang König. See ./index.js for the module shape and docs/CONTENT_GUIDE.md for the format.
//
// She says as little as she can and almost never reaches out first (cast_ai.js: reach 0.02 below
// bond 50). Her keitai mail is one word. Care shows up sideways: the board turned so you have
// white, rubber glued over her heel plates, tape over the chess clock's speaker.
//
// Chess carries her scenes. Her name is the chess word for a position where every move you have
// makes it worse; the elders use it against her, and she never makes the joke herself. No tea scenes
// here (story.js keeps the user's luft.konig.tea; tea is only a `like` gift in shop.js now).
//
// The puzzle (luft.gift.konig.chess, the Jimbōchō endgame book): White Kd5, Pe4; Black Ke7; White
// to play. Only Ke5 wins: king in front of the pawn, facing hers with one square between. e5, Kc6
// and Kd4 all draw (checked against a king-and-pawn tablebase). Mother's rule is planted in the
// evening "KING AND PAWN", the "Board." blitz invite, the mail "Opposition." and Caviar's chess
// chatter in caviar.js.
//
// Flags set here: konigChessHint (heard Mother's rule again), konigChessRight (found the move),
// konigBoard (she brought Mother's board back from the funeral), konigPostal (your move went to
// Bavaria on her postcard), konigQuietBoots, konigLetters, konigDrinkTold (told her the truth about
// drinking), konigLossHelped.

function konigRace(ctx) {
  return (ctx.game.state.lastCastResults || []).find((r) => r.id === 'konig') || null;
}
function nth(n) {
  const sx = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (sx[(v - 20) % 10] || sx[v] || sx[0]);
}
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const word = (n) => WORDS[n] || String(n);

// Her room is two doors down from 214 (story.js: "down the hall, through two walls"). Scenes set in
// Dorm B need the Program: after it she races in Europe, and an expelled Lüft lives in Fuchu.
const DORM = { phase: 'program' };
const BAVARIA = { all: [{ phase: 'post' }, { hail: 'house' }] };

const EVENTS = [
  // ═════════════════════════ THE BOOK (gift special) ═════════════════════════
  // Played instead of the normal gift scene when Lüft gives König the endgame book. The book is
  // already gone from the bag and the engine applies no bond of its own: it all comes from the board.
  {
    id: 'luft.gift.konig.chess', once: false, card: false,
    title: 'WHITE TO PLAY', sub: 'König’s room',
    beats: [
      'You hold out the book. König reads the spine, then the price somebody pencilled inside the cover.',
      { if: { any: [{ drank: true }, { hangover: { gte: 1 } }] }, then: [
        'She stops reading.',
        'konig: You’ve been drinking.',
        { do: { suspicion: { konig: 1 } }, silent: true },
      ] },
      // Later books: the study someone copied into the back by hand, with no solution printed.
      { if: { flag: 'konigChessRight' }, then: [
        'She skips the two hundred numbered studies. On the last page someone has copied out one more by hand, and there’s no solution under it.',
        'konig: This one.',
        { check: { stat: 'intelligence', dc: 420 },
          pass: [
            'It takes you forty minutes and most of a pencil. When you put your finger on the rook, she nods once.',
            'konig: I took an hour.',
            { do: { bond: { konig: 5 }, stats: { intelligence: 5 } } },
          ],
          fail: [
            'At midnight neither of you has it. She leaves the position standing on the desk, and it’s still there the next time you come.',
            { do: { bond: { konig: 3 }, stats: { intelligence: 2 } } },
          ] },
        { end: true },
      ] },
      'She clears the desk with the side of her hand and sets up three pieces without opening the book.',
      'Your king on d5. A white pawn on e4. Her king on e7.',
      'konig: White to play. Win.',
      { if: { flag: 'konigChessHint' }, then: [
        '~ You know this one. Mother had it on the study floor the winter you were six, and you both had to say the rule back to her before supper.',
      ] },
      { label: 'move' },
      { prompt: 'Your move.', choice: [
        { text: 'Push the pawn to e5. It’s the pawn that has to get there.',
          then: [
            'Her king steps to d7, straight across from yours, with one empty square between them.',
            'Now you’re the one who has to move, and every move you have lets her king stay in front of the pawn.',
            'konig: Draw.',
            'player: A draw isn’t a loss.',
            'konig: It is in this book.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'King to e5. In front of the pawn, face to face with hers, one square between.',
          then: [
            'König looks at the board for a long time without touching anything.',
            'Every move she has makes it worse, and she has to make one. Her king goes to d7. Yours walks past it to f6.',
            'Five moves later the pawn is a queen.',
            'konig: Mother’s.',
            { if: { flag: 'motherDead' }, then: ['She picks up the white king and turns it in her fingers, the way Mother did when she was thinking, then puts it back on its square.'] },
            { do: { bond: { konig: 8 }, m: { worth: 1 }, stats: { intelligence: 3 }, flags: { konigChessRight: true } } },
          ] },
        { text: 'Go round her. King to c6, and come at e8 from the side.',
          then: [
            'Her king comes down to e6 and sits in front of your pawn. Yours is on the wrong side of the board.',
            'konig: You went wide.',
            'Mother used to say that at the rail, in exactly that voice.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'Step back to d4. Let her come to you.',
          then: [
            'She takes d6 at once. Kings face to face, one square between, and it’s your move.',
            'konig: You waited in the wrong place.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'Ask her for a hint.',
          then: [
            { random: [['konig: You know this one.'], ['konig: Mother said it every Sunday. Think.'], ['She just looks at you.']] },
            { goto: 'move' },
          ] },
      ] },
    ],
  },

  // ═════════════════════════ EVENINGS (her room) ═════════════════════════
  // Gated by socialGate in index.js: bond 45+, rivalry 40+ or a truce.
  {
    id: 'luft.konig.eve.board', pool: 'evening:konig', once: true, priority: 2,
    title: 'KING AND PAWN', sub: 'König’s room', card: false,
    beats: [
      { if: { flag: 'konigBoard' },
        then: ['Mother’s board is on König’s desk with three pieces on it: two kings and a white pawn.'],
        else: ['There’s a magnetic travel set on König’s desk, the kind station kiosks sell. Three pieces on it: two kings and a white pawn.'] },
      'konig: Sit.',
      'You know the position before you sit down. You learned it on the floor of Mother’s study at six, with your sister kneeling beside you and already winning.',
      'konig: Say it.',
      { prompt: 'Mother’s rule. You haven’t said it out loud in years.', choice: [
        { text: '“King in front of the pawn. Face her king with one square between. Then it’s her move.”', do: { bond: { konig: 3 }, stats: { intelligence: 3 } },
          then: ['konig: And?', 'player: And everything she’s got is bad.', 'konig: Yes.'] },
        { text: '“I don’t remember.”', do: { m: { worth: -1 } },
          then: [
            'konig: You do.',
            'She says it for you anyway, word for word, in Mother’s order. King in front of the pawn. Face her king with one square between. Then it’s her move.',
          ] },
        { text: 'Tell her the clock came out of the study because of you.', do: { m: { fracture: -3 } },
          then: [
            'konig: I know. I watched them carry it down.',
            'konig: We still played in there. It was quieter.',
            '~ King in front of the pawn. Face her king with one square between. Then it’s her move. You can hear Mother saying it over the board, with nothing ticking behind her.',
          ] },
      ] },
      { do: { flags: { konigChessHint: true } }, silent: true },
    ],
  },
  {
    // After the funeral she comes back with Mother's board.
    id: 'luft.konig.eve.mothersboard', pool: 'evening:konig', once: true, priority: 3,
    when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.coronation' }, DORM] },
    title: 'THE STUDY BOARD', sub: 'König’s room', card: false,
    beats: [
      'On König’s desk there’s a walnut board you’d know anywhere. The frame is dented by h1, where Mother used to tap her ring when one of you played something stupid.',
      'It came back from the funeral in König’s hand luggage. She didn’t trust the hold with it.',
      'The white king’s crown is chipped. You did that at seven, throwing it at her.',
      'konig: You threw it.',
      'player: You were cheating.',
      'konig: I was winning.',
      { prompt: 'She sets up both sides without looking at the pieces.', choice: [
        { text: 'Play her properly, on Mother’s board.', check: { stat: 'intelligence', dc: 400 },
          pass: [
            'It goes on past midnight. Somewhere in the middlegame she taps the dent without noticing, and you have to look at the ceiling for a second.',
            'You draw. She writes the game down, all fifty-one moves, and puts it in the drawer with the house letters.',
            { do: { bond: { konig: 6 }, stats: { intelligence: 4 } } },
          ],
          fail: [
            'Somewhere in the middlegame she taps the dent without noticing. You lose a bishop watching her hand, and the game in twenty-six moves.',
            { do: { bond: { konig: 4 }, stats: { intelligence: 2 } } },
          ] },
        { text: 'Pick up the chipped king.', do: { bond: { konig: 3 }, m: { stress: -3 } },
          then: ['It’s lighter than you remember.', 'konig: Keep it.', 'player: You can’t play without it.', 'konig: Then come and play.'] },
        { text: '“Why bring it all the way here?”', do: { bond: { konig: 2 } },
          then: ['konig: The elders wanted it for the trophy room.', 'konig: It’s a board. You play on it.'] },
      ] },
      { do: { flags: { konigBoard: true } }, silent: true },
    ],
  },
  {
    id: 'luft.konig.eve.heels', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ bond: 'konig', gte: 55 }, DORM] },
    title: 'RUBBER', sub: 'The dorm stairs', card: false,
    beats: [
      'On the stairs up from the lobby you nearly walk into König on the landing. You never heard her coming.',
      'Her everyday boots have a strip of black rubber glued over each heel plate.',
      'player: Since when?',
      'konig: Tuesday.',
      'konig: The corridors here are stone.',
      { prompt: 'She doesn’t say anything else about it.', choice: [
        { text: 'Thank her.', req: { meter: 'worth', gte: 30 }, lockText: 'She didn’t do it for you. Don’t make it weird.', do: { bond: { konig: 4 }, m: { worth: 1 } },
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
      'The board is set up on König’s desk before you’ve shut the door.',
      'konig: Sit. White.',
      '~ She plays the way she runs. Out in front from the first move, daring you to come and get it.',
      { check: { stat: 'intelligence', dc: 380 },
        pass: [
          'Forty minutes in, you leave her a position where anything she moves costs her.',
          'She looks at it for eleven minutes. You count.',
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
    // A race written out like a game. Any race in the last two turns.
    id: 'luft.konig.eve.notation', pool: 'evening:konig', cooldown: 12, chance: 0.7,
    when: { lastRace: { recent: 2 } },
    title: 'ANNOTATED', sub: 'König’s room', card: false,
    beats: [
      'König has the {race} written out on squared paper like a game score. One furlong to a move: where you were, and where the field was.',
      (ctx) => {
        const r = ctx.game.state.career.races.at(-1);
        const n = Math.max(4, Math.round(((r?.distance || 2000) / 200) * 0.7));
        return [r?.place === 1
          ? `Move ${word(n)}, where you went, has an exclamation mark next to it, in pencil, so she can rub it out.`
          : `Move ${word(n)}, where you went, has two question marks next to it. In ink.`];
      },
      'konig: Explain.',
      { prompt: 'You finished {place}.', choice: [
        { text: 'Defend it. The gap was there.', req: { meter: 'worth', gte: 25 }, lockText: 'Defend it with what?',
          check: { stat: 'intelligence', dc: 360 },
          pass: ['You show her with pawns on the desk and a ruler for the rail. Halfway through, she takes the pencil and changes the mark.', { do: { stats: { intelligence: 4 }, rivalry: { konig: 2 } } }],
          fail: ['You get as far as the far turn. She moves one pawn, and the gap closes.', 'konig: It was there for one move.', { do: { stats: { intelligence: 2 } } }] },
        { text: 'Ask what she’d have played.', do: { bond: { konig: 2 }, stats: { intelligence: 3 } },
          then: ['konig: Nothing.', 'konig: One more furlong. Make them move first.'] },
        { text: 'Take the pencil and annotate one of hers.', do: { bond: { konig: 2 }, rivalry: { konig: 3 } },
          then: ['You find her last race in the folder and give her second furlong a question mark. She went a tenth too fast.', 'She doesn’t rub it out.'] },
      ] },
    ],
  },
  {
    // Postal chess with the headmistress in Bavaria, one move a card.
    id: 'luft.konig.eve.postal', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [DORM, { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] }] },
    title: 'BY POST', sub: 'König’s room', card: false,
    beats: [
      'A postcard is propped against König’s lamp: the Institute’s east front under snow. On the back there’s one move, in small upright handwriting.',
      (ctx) => {
        const t = ctx.game.state.time;
        const n = Math.max(14, 2 + (t.year - 2002) * 24 + t.turn);
        return [`~ “${n}. ...Nd7. Z. K.”`];
      },
      'Zwischenzug König. The headmistress of the Institute, and Mother’s mother.',
      'konig: We started the week I left for Japan. A card each way, every two weeks.',
      'konig: She’s better than me.',
      { prompt: 'She turns the board so you can see the position.', choice: [
        { text: 'Find her a move.', check: { stat: 'intelligence', dc: 380 },
          pass: [
            'It takes twenty minutes. Knight to f5, which gives up a pawn to put the knight where it’s been trying to go all game.',
            'König doesn’t say anything. She copies it onto a card, and under it, smaller, an E.',
            { do: { bond: { konig: 4 }, stats: { intelligence: 4 }, flags: { konigPostal: true } } },
          ],
          fail: [
            'You find a move. She finds the answer to it in about four seconds.',
            'konig: She’d see that.',
            { do: { stats: { intelligence: 2 } } },
          ] },
        { text: '“Does she know you show me?”', do: { bond: { konig: 2 } },
          then: ['konig: She asked after you on move twelve.', 'konig: I didn’t answer. There’s only room on a postcard for the move.'] },
        { text: 'Leave her to it.', do: { m: { stress: -2 } },
          then: ['You lie on Caviar’s bed and listen to her think. It’s the quietest thing in the building.'] },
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
    when: { all: [{ met: 'caviar' }, { rel: 'caviar:konig', gte: 30 }, DORM] },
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
        { text: '“I will.”', req: { meter: 'worth', gte: 35 }, lockText: 'She’s only saying it. Don’t hold her to it.', do: { bond: { konig: 4 }, m: { stress: -4, worth: 1 } },
          then: ['konig: Good.'] },
        { text: '“I’m fine.”', do: { m: { stress: -2 } },
          then: ['konig: No.'] },
        { text: 'Nod, and stay a while longer.', do: { m: { stress: -4 } } },
      ] },
    ],
  },
  {
    // Bavaria, after the hailing: the Institute's chess room.
    id: 'luft.konig.post.chessroom', pool: 'evening:konig', once: true, priority: 2,
    when: BAVARIA,
    title: 'THE CHESS ROOM', sub: 'The Institute · Sunday evening', card: false,
    beats: [
      'The chess room is on the second floor of the Institute: forty boards under the windows, and two hours there every Sunday for every squire in the house. It was compulsory before Mother was a squire.',
      'You carved an E under board nineteen when you were eight. It’s still there. So is the Z under board twenty.',
      'Tonight König is giving a simultaneous display. Six squires, six boards, and she walks the row making a move at each one without stopping.',
      { if: { trait: 'silence' },
        then: ['You can’t hear any of it. You watch the squires flinch every time she puts a piece down.'],
        else: ['Forty boards, and the loudest thing in the room is König setting down a rook.'] },
      'The headmistress’s door at the end of the room is open a hand’s width. On Sundays it always was.',
      { prompt: 'A squire at the end of the row looks up and sees you.', choice: [
        { text: 'Take the empty seventh board.', check: { stat: 'intelligence', dc: 420 },
          pass: [
            'König reaches your board and stops walking.',
            'She beats the six squires one after another, and every time she comes back round to you she stands there longer. By half past nine yours is the only game left.',
            'konig: Draw.',
            'She offers it out loud, in front of the whole room. The squires will be talking about it at breakfast.',
            { do: { bond: { konig: 5 }, m: { honor: 3 }, stats: { intelligence: 4 } } },
          ],
          fail: [
            'You last longer than the six squires, which isn’t saying much. She beats you last and makes you shake hands in front of the room.',
            { do: { bond: { konig: 3 }, m: { honor: 1 }, stats: { intelligence: 2 } } },
          ] },
        { text: 'Sit down at board nineteen and play the squire who’s staring.', do: { m: { honor: 2 }, stats: { charisma: 3 } },
          then: [
            'She’s about twelve, and so nervous she touches a knight and then reaches for a bishop. You put her hand back on the knight. Mother used to do that to you.',
            'You let her draw. She’ll work that out in a few years.',
          ] },
        { text: 'Watch from the door.', do: { m: { stress: -3 } },
          then: ['Nobody looks round. It’s the first time in years you’ve been in a room full of the house and nobody has.'] },
      ] },
    ],
  },

  // ═════════════════════════ INVITATIONS (she asked) ═════════════════════════
  {
    id: 'luft.konig.inv.walk', pool: 'invite:konig:walk', once: true, when: DORM,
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
    // Blitz at night. Repeats; until you've found the move in the book, she ends on Mother's rule.
    id: 'luft.konig.inv.blitz', pool: 'invite:konig:blitz', cooldown: 8,
    title: 'FIVE MINUTES', sub: 'König’s room', card: false,
    beats: [
      'The board is set up when you get there, with the clock beside it. Five minutes each.',
      'It’s a digital clock. Someone has put a strip of black tape over the speaker.',
      { when: { all: [DORM, { met: 'khan' }] }, text: 'Down the corridor Khan starts a hymn. König gets up, shuts the door on it, and sits back down.' },
      { prompt: 'She gives you white and starts your clock.', choice: [
        { text: 'Attack from the first move, the way she runs.', check: { stat: 'intelligence', dc: 380 },
          pass: [
            'You throw everything at her king, and she spends three of her five minutes finding the defence. Her flag falls with her mating net half built.',
            'konig: Again.',
            { do: { stats: { intelligence: 4 }, rivalry: { konig: 3 } } },
          ],
          fail: [
            'She takes everything you throw, one piece at a time, and mates you with a minute and a half still on her clock.',
            'konig: You went too early.',
            { do: { stats: { intelligence: 2 }, rivalry: { konig: 2 } } },
          ] },
        { text: 'Sit back. Make safe moves and let her clock run.', check: { stat: 'willpower', dc: 360 },
          pass: [
            'She hates it. She starts hitting the clock harder.',
            { if: { trait: 'hyperacusis' }, then: ['!! The clock jumps on the table each time she slaps it.'] },
            'With nine seconds left she gives up a rook to make something happen. Nothing does, and her flag falls.',
            'konig: Hm.',
            { do: { stats: { willpower: 4, intelligence: 2 }, bond: { konig: 2 } } },
          ],
          fail: [
            'You wait, and she builds. By the time you see what she’s building, it’s finished.',
            { do: { stats: { intelligence: 2 } } },
          ] },
        { text: 'Wait until she’s stuck, then tell her she’s in zugzwang.', do: { bond: { konig: 2 }, rivalry: { konig: 2 } },
          then: [
            'konig: No.',
            'konig: Nobody has made that joke to my face since we were nine.',
            'player: I made it when we were nine.',
            'konig: Yes.',
            { if: { flag: 'motherDead' }, then: ['konig: The elders make it now. Not to my face.'] },
            'She loses on time in a won position. She spent her last eight seconds looking at you.',
          ] },
      ] },
      { if: { notFlag: 'konigChessRight' }, then: [
        'Before you go she clears the board down to two kings and a white pawn. She puts the white king in front of the pawn, nose to nose with the black one, one square between.',
        'konig: Mother’s rule.',
        { do: { flags: { konigChessHint: true } }, silent: true },
      ] },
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
        then: ['!! Her steel soles hit the track one length behind you.'],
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
    id: 'luft.konig.inv.summons', pool: 'invite:konig:summons', once: true, when: DORM,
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
          then: ['konig: No.', 'In the end she buys Caviar a magnetic pocket chess set. By Sunday König is the one using it.'] },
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
            { if: { flag: 'konigQuietBoots' },
              then: ['She goes. With the rubber on her heels she makes no sound at all, and you listen for her all the way to the stairs.'],
              else: ['Her boots ring all the way down the corridor.'] },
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
        { text: 'Tell her she’s still the best runner you’ve ever seen.', req: { meter: 'worth', gte: 40 }, lockText: 'You didn’t say it at twelve. You won’t now.', do: { bond: { konig: 8 }, m: { worth: 1 } },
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
  'You touch a bishop, think better of it and reach for a knight. König moves your hand back to the bishop without looking up.',
  'König is playing blitz against herself with the clock running. She doesn’t stop when you come in, so you sit and watch her lose to herself on time.',
  'König sets a position from her book in front of you and says nothing. You don’t find it. She moves one knight, and then you can’t stop seeing it.',
  'König reads the racing paper in silence, then hands you the page with your result on it, folded so it’s on top.',
  { when: DORM, text: 'An hour in König’s room. Caviar does nearly all the talking, and König lets her.' },
  { when: { lastRace: { won: true, recent: 2 } }, text: 'König has your result cut out of the paper and squared up on her desk. When she sees you looking, she puts a book on it.' },
  { when: { lastRace: { won: true, grade: 'G1', recent: 2 } }, text: 'König says “{race}” once, flatly, as if she’s reading it off a list. Then she sets up the board and gives you white.' },
  { when: { lastRace: { recent: 2 } }, text: 'König asks for your splits and writes them down the margin of a game score, as if she means to play the race through again later. She probably does.' },
  { when: { flag: 'knighted' }, text: 'König’s eyes go to your boots. “Spurs suit you,” she says, and nothing else for an hour.' },
  { when: { lastRace: { placeGte: 4, recent: 2 } }, text: 'König doesn’t mention your last race. She leaves the tape on your desk, cued to the far turn, and goes.' },
  { when: { lastRace: { lostTo: 'konig', recent: 2 } }, text: '“Again,” König says, before you’ve sat down.' },
  { when: { lastRace: { beat: 'konig', recent: 2 } }, text: 'König is relacing her boots and doesn’t look up. “You went early.” Ten minutes later: “It worked.”' },
  { when: { castRace: { id: 'konig', won: true } }, text: 'König won at the weekend. Her silks are already washed and folded. The trophy is in her wardrobe, behind the coats, facing the wall.' },
  { when: { castRace: { id: 'konig', won: true, grade: 'G1' } }, text: 'Another G1 for König. The house has faxed its congratulations, and she uses the fax as a coaster.' },
  { when: { all: [{ castRace: { id: 'konig', won: false } }, DORM] }, text: 'König lost at the weekend. Caviar says she went out running before the stand had emptied and hasn’t said a word since. She doesn’t say one to you either.' },
  { when: { flag: 'motherDead' }, text: 'König wears the ring on its chain under her shirt. Now and then, while you talk, her hand goes to it.' },
  { when: { stressTier: ['strained', 'breaking'] }, text: 'König looks at you for a long moment, then turns the board round so you have white.' },
  { when: { hangover: { gte: 1 } }, text: 'König looks at your eyes a second too long. She pours a glass of water, puts it by your hand, and sets up the board slower than usual.' },
  { when: { flag: 'konigDrinkTold' }, text: 'Since you told her, there’s a glass of water on your side of the board every time you play. She never mentions it.' },
  { when: { flag: 'konigWar' }, text: 'Since you said “your crown,” König only talks to you about pace splits.' },
  { when: { all: [{ rel: 'caviar:konig', gte: 60 }, DORM] }, text: 'There’s a koala mug on König’s side of the room now. Neither of you mentions it.' },
  { when: { flag: 'konigChessRight' }, text: 'König leaves the endgame book open on your side of the desk, at a study with no solution printed. Apparently you do those now.' },
  { when: { flag: 'konigBoard' }, text: 'Mother’s board stays set up on König’s desk now, with the chipped white king on your side.' },
  { when: { flag: 'konigPostal' }, text: 'The headmistress’s latest postcard has her move on it, and under that: “Tell E. the knight was right.” König gives you the card and doesn’t ask for it back.' },
  // Nearly always true in the Program, so it only comes up some of the time.
  { when: { all: [{ met: 'khan' }, DORM, { chance: 0.3 }] }, text: 'Khan puts her head round the door, sees the board and crows, “Zugzwang, O towering one!” König waits until she’s gone. “Fourth time this week.”' },
  { when: BAVARIA, text: 'Sunday in the Institute chess room. König plays you at board twenty, over the Z she carved when she was eight, and nobody else sits within two boards of you.' },
];

export default {
  events: EVENTS,
  castLife: {
    konig: {
      // Short and odd. She almost never sends these.
      invites: [
        { text: 'Your keitai buzzes once. König: “Board.”', kind: 'blitz', weight: 12 },
        { text: 'König’s square hand on the back of a race card, pushed under your door: “Five minutes. 22:00.”', kind: 'blitz', when: DORM },
        { text: 'A squire knocks, white in the face. “The Head of Estate says: board.”', kind: 'blitz', when: BAVARIA },
        { text: 'A note under the door in König’s square hand: “Outer track. 21:00.”', kind: 'walk', when: DORM },
        { text: 'König stands in your doorway. Khan stops mid-hymn. “Walk,” says König.', kind: 'walk', when: { all: [{ met: 'khan' }, DORM] } },
        { text: 'König, passing your door without stopping: “Track. Tonight. Race boots.”', kind: 'track', when: { rivalry: 'konig', gte: 30 } },
        { text: 'Caviar knocks, already apologising. “König says, um. Now? Sorry. That’s all she said.”', kind: 'summons', when: { all: [{ met: 'caviar' }, DORM] } },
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
        // A hint for the endgame book: the kings face each other with one square between.
        { id: 'k_opposition', text: 'Opposition.', once: true, when: { all: [{ bond: 'konig', gte: 50 }, { notFlag: 'konigChessRight' }] } },
        { id: 'k_mother', text: 'Mother.', once: true, when: { all: [{ flag: 'motherDead' }, { calYear: 2004 }, { month: 7 }] }, weight: 60 },
        { id: 'k_ritterin', text: 'Ritterin.', once: true, when: { flag: 'knighted' }, weight: 25 },
        { id: 'k_caviar', text: 'Caviar.', when: { castStress: 'caviar', gte: 60 }, cooldown: 12, weight: 20 },
        { id: 'k_snow', text: 'Snow.', when: { month: [1, 2, 12] }, cooldown: 24 },
        { id: 'k_earplugs', text: 'Earplugs.', once: true, when: { all: [{ trait: 'hyperacusis' }, { not: { owned: 'earplugs' } }, { stressTier: ['frayed', 'strained', 'breaking'] }] } },
        { id: 'k_posture', text: 'Posture.', cooldown: 20, weight: 4 },
        // After "your crown": a draw offer.
        { id: 'k_draw', text: 'Draw?', once: true, weight: 20, when: { all: [{ flag: 'konigWar' }, { bond: 'konig', gte: 40 }] } },
        // After the Program, with her in Europe and you not: the first move of a game.
        { id: 'k_e4', text: 'e4.', once: true, weight: 30, when: { all: [{ phase: 'post' }, { not: { here: 'konig' } }, { bond: 'konig', gte: 40 }] } },
      ],
      goals: [
        { text: 'Lead every race from the gate.' },
        { text: 'Win the Arima Kinen.', when: { all: [{ month: [10, 11, 12] }, { calYear: { lte: 2004 } }] } },
        { text: 'The Krönungsrennen at home, in front of the elders. Then the Arc.', when: { calYear: { gte: 2005 } } },
        { text: 'Make Venus Paques run the last furlong looking at her back.', when: { all: [{ flag: 'venusKnown' }, { notFlag: 'konigBeatVenus' }] } },
        { text: 'Find out what Venus Paques is so happy about.', when: { flag: 'konigBeatVenus' } },
        { text: 'Answer every letter from the house the day it comes.', when: { flag: 'motherDead' } },
        { text: 'Get Mother’s ring to fit her finger.', when: { flag: 'motherDead' } },
        { text: 'Keep Linder’s Thursdays out of the house records.', when: { all: [{ flag: 'linderCovered' }, DORM] } },
        { text: 'Find out who was on the stairs.' },
        { text: 'Leave the light on until Caviar is asleep.', when: { all: [{ met: 'caviar' }, DORM] } },
        { text: 'Sleep five hours a night. Linder’s orders.' },
        { text: 'Beat Eureka where the whole house can see it.', when: { flag: 'konigWar' } },
        { text: 'Win the postal game against the headmistress.', when: DORM },
        { text: 'Work through the Jimbōchō book, one study a night.', when: { flag: 'konigChessRight' } },
        { text: 'Teach Caviar how the knight moves. Again.', when: { all: [{ met: 'caviar' }, DORM] } },
      ],
      lines: {
        see: {
          caviar: [
            '{a} left the light on until {b} was asleep.',
            '{a} and {b} did their homework at opposite ends of the room. {b} talked the whole time, and {a} didn’t ask her to stop.',
            '{a} walked {b} down to the lobby payphone and waited outside the booth.',
            '{a} taught {b} how the knight moves, for the third time. {b} wrote it on her hand.',
          ],
          manowar: [
            '{b} challenged {a} to arm-wrestle at the middle table. {a} looked at her until she sat back down.',
            '{b} talked at {a} through a whole lunch. {a} said one word. Nobody agrees on which.',
            '{b} decided to learn chess. {a} taught her for one evening, and by the next morning {b} had moved on to darts.',
          ],
          flight: [
            '{a} looked at {b}’s new glider for a full minute and said, “Heavy.” {b} rebuilt the wing that night.',
            '{a} beat {b} at chess in nineteen moves. {b} said the board was badly designed.',
          ],
          khan: ['{b} asked to bless {a}’s boots. {a} let her, once.', '{b} tried to bless {a}’s chess set. {a} let her do the pawns.'],
          flora: ['{b} gave {a} a sprig of rosemary. {a} kept it in her breast pocket all week.'],
          _: ['{a} spent an evening with {b}. It was very quiet.'],
        },
        train: [
          '{a} ran the far turn alone until the groundskeeper turned the floodlights off.',
          '{a} was on the track at 04:30, Institute hours. Nobody asked her to be.',
          { text: '{a} trained with Linder. Mondays. Not Thursdays.', when: { flag: 'linderCovered' } },
        ],
        rest: [
          '{a} spent her day off polishing boots.',
          '{a} rested. According to Caviar, that means reading the racing paper twice.',
          '{a} played blitz against herself until midnight. Caviar says she lost.',
        ],
        out: ['Someone saw {a} in a secondhand bookshop in Jimbōchō, reading the spine of every chess book they had.', '{a} went into Fuchu and came back with nothing.'],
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
        // The book normally plays luft.gift.konig.chess; this is only the fallback.
        chess: ['König opens it at random, reads the position, and shuts it again with her finger still in the page.'],
        tea: ['König reads the whole label. “Assam.” It goes on the shelf, label out.'],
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
  diary: [
    { id: 'd.konig.chess', priority: 22, once: true, tone: 'warm', when: { flag: 'konigChessRight' },
      text: 'Found the move. King in front of the pawn, face hers, one square between. S. drilled that into us on the study floor when I was six and I still sat there sweating over it like it was the Derby..! Z. said “Mother’s.” That’s all she said. I’m writing it down anyway.' },
    { id: 'd.konig.board', priority: 24, once: true, tone: 'warm', when: { flag: 'konigBoard' },
      text: 'Z. brought S.’s board back from the funeral in her hand luggage. The white king still has the chip in its crown from when I threw it at her. I was seven, she was cheating. She says she was winning. Hell, she probably was.' },
    { id: 'd.konig.postal', priority: 21, once: true, tone: 'warm', when: { flag: 'konigPostal' },
      text: 'Z. sent my knight move to the headmistress and put an E under it, small. My initial, going to Bavaria on a postcard. I don’t know why that’s the thing that got me today, but it is.' },
  ],
  voice: [
    { text: 'She got the house. You got the stairs.', after: ['konig'] },
    { text: 'She’s only here because Mother told her to look after you.', after: ['konig'], when: { notFlag: 'motherDead' } },
    { text: 'Say something. No, not that. You’ll say it wrong.', after: ['konig'], when: { meter: 'worth', lt: 30 } },
    { text: 'Every move you’ve got makes it worse. They gave the wrong sister that name.', after: ['konig'] },
  ],
  dates: [],
};
