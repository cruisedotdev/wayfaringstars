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
      'You hold out the book, two hundred chess puzzles from the old bookshops of Jimbōchō. König reads the spine, then the price somebody penciled inside the cover.',
      { if: { any: [{ drank: true }, { hangover: { gte: 1 } }] }, then: [
        'She stops reading and sniffs, once.',
        'konig: You’ve been drinking.',
        'player: It’s a book, Zugzwang. Look at the book.',
        { do: { suspicion: { konig: 1 } }, silent: true },
      ] },
      // Later books: the study someone copied into the back by hand, with no solution printed.
      { if: { flag: 'konigChessRight' }, then: [
        'She skips all two hundred numbered studies and goes straight to the last page, where someone has copied out one more by hand, in pencil, with no solution under it.',
        'konig: This one.',
        { check: { stat: 'intelligence', dc: 420 },
          pass: [
            'It takes you forty minutes and most of a pencil. When you finally put your finger on the rook, she nods once.',
            'konig: I took an hour. Caviar timed me.',
            { do: { bond: { konig: 5 }, stats: { intelligence: 5 } } },
          ],
          fail: [
            'At midnight neither of you has it. She leaves the position standing on the desk, pieces and all.',
            'konig: Leave it. Don’t look it up.',
            { do: { bond: { konig: 3 }, stats: { intelligence: 2 } } },
          ] },
        { end: true },
      ] },
      'She clears the desk with the side of her hand, pencils and all, and sets up three pieces from memory without opening the book.',
      'Your king on d5. A white pawn on e4. Her king on e7.',
      '~ Squares are named by a column letter and a row number, from your side.',
      'konig: White to play. Win.',
      { if: { flag: 'konigChessHint' }, then: [
        '~ You know this one. Your stepmother set it out on her study floor the winter you were six, and you both had to say the rule back to her before you were allowed any supper.',
      ] },
      { label: 'move' },
      { prompt: 'Your move.', choice: [
        { text: 'Push the pawn to e5. It’s the pawn that has to get there.',
          then: [
            'Her king steps to d7, straight across from yours, with one empty square between them.',
            'Now you’re the one who has to move, and every move you have lets her king stay in front of the pawn.',
            'konig: Draw.',
            'player: A draw isn’t a loss.',
            'konig: It is in this book. Every page says “White to play and win.” Set it up again.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'King to e5. In front of the pawn, face to face with hers, one square between.',
          then: [
            'König looks at the board with her hands flat on her knees and doesn’t touch a thing.',
            'Every move she has makes it worse, and she has to make one: zugzwang, same as her name. Her king goes to d7. Yours walks past it to f6.',
            'Five moves later the pawn is a queen.',
            'konig: Mother’s.',
            'That’s all she says. It means she’s proud of you.',
            { if: { flag: 'motherDead' }, then: ['She picks up the white king and turns it in her fingers, the way her mother did when she was thinking, then puts it back on its square.'] },
            { do: { bond: { konig: 8 }, m: { worth: 1 }, stats: { intelligence: 3 }, flags: { konigChessRight: true } } },
          ] },
        { text: 'Go around her. King to c6, and come at e8 from the side.',
          then: [
            'Her king comes down to e6 and sits in front of your pawn. Yours is on the wrong side of the board.',
            'konig: You went wide.',
            'Your stepmother used to call that at the rail, in exactly that voice.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'Step back to d4. Let her come to you.',
          then: [
            'She takes d6 at once. Kings face to face, one square between, and it’s your move.',
            'konig: You waited in the wrong place. You did that at seven, too. You cried.',
            'player: I didn’t cry! I had a cold.',
            { do: { bond: { konig: 1 } } },
          ] },
        { text: 'Ask her for a hint.',
          then: [
            { random: [['konig: You know this one.'], ['konig: Mother said it every Sunday. Think.'], ['She just looks at you from under her bangs.']] },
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
        then: ['Your stepmother’s old walnut board is on König’s desk, with three pieces on it: two kings and a white pawn.'],
        else: ['There’s a magnetic travel set on König’s desk, the cheap kind station kiosks sell to salarymen, with three pieces stuck to it: two kings and a white pawn.'] },
      'konig: Sit.',
      'You know the position before you’ve even sat down. You learned it at six, kneeling on the rug in your stepmother’s study with your sister beside you, and she was already winning.',
      'konig: Say it.',
      'player: Seriously? Right now?',
      'konig: Yes.',
      { prompt: 'Her mother’s rule. You haven’t said it out loud in years.', choice: [
        { text: '“King in front of the pawn. Face her king with one square between. Then it’s her move.”', do: { bond: { konig: 3 }, stats: { intelligence: 3 } },
          then: ['konig: And?', 'player: And everything she’s got is bad.', 'konig: Yes. Now set it up yourself. Without looking.'] },
        { text: '“I don’t remember.”', do: { m: { worth: -1 } },
          then: [
            'konig: You do.',
            'She says it for you anyway, word for word, in her mother’s order. King in front of the pawn. Face her king with one square between. Then it’s her move. Halfway through, you’re mouthing it along with her.',
          ] },
        { text: 'Tell her the clock came out of the study because of you.', do: { m: { fracture: -3 } },
          then: [
            'konig: I know. I watched them carry it down. It took two men. It was a very stupid clock.',
            'konig: We kept playing in there after. I liked it better without it.',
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
      'On König’s desk there’s a walnut board you’d know anywhere. The frame is dented by h1, the corner square on your right, where your stepmother used to tap her ring when one of you played something stupid.',
      'The white king’s crown is chipped. You did that at seven, throwing it at her head.',
      'konig: You threw it.',
      'player: You were cheating.',
      'konig: I was winning.',
      'player: You moved your rook when I went to pee.',
      'konig: I moved it back. You didn’t check.',
      { prompt: 'She sets up both sides without looking at the pieces.', choice: [
        { text: 'Play her properly, on the study board.', check: { stat: 'intelligence', dc: 400 },
          pass: [
            'It goes on past midnight. Somewhere in the middlegame she taps the dent without noticing. Her mother used to do that. You have to look at the ceiling for a while so you don’t cry.',
            'You draw. She writes the game down, all fifty-one moves, and puts it in the drawer with the house letters.',
            'konig: Go to bed. It’s one o’clock.',
            { do: { bond: { konig: 6 }, stats: { intelligence: 4 } } },
          ],
          fail: [
            'Somewhere in the middlegame she taps the dent without noticing. Her mother used to do that. You lose a bishop watching her hand, and the game in twenty-six moves.',
            { do: { bond: { konig: 4 }, stats: { intelligence: 2 } } },
          ] },
        { text: 'Pick up the chipped king.', do: { bond: { konig: 3 }, m: { stress: -3 } },
          then: ['It’s lighter than you remember, and the chip is right where your thumb goes.', 'konig: Keep it.', 'player: Dude. You can’t play without a king.', 'konig: Then bring it back when you come. Thursday. Eight.'] },
        { text: '“Why bring it all the way here?”', do: { bond: { konig: 2 } },
          then: ['konig: The elders wanted it for the trophy room. Behind glass. With a little card.', 'konig: It’s a board. You play on it. I’m not having six old women write a card for it.'] },
      ] },
      { do: { flags: { konigBoard: true } }, silent: true },
    ],
  },
  {
    id: 'luft.konig.eve.heels', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ bond: 'konig', gte: 55 }, DORM] },
    title: 'RUBBER', sub: 'The stairs · Dormitory B', card: false,
    beats: [
      'On the stairs up from the lobby you nearly walk into König on the landing. You always hear her two floors off. Tonight you didn’t hear her at all.',
      'Her everyday boots, the house’s steel-soled ones, have a strip of black rubber glued over each heel plate.',
      'player: Since when?',
      'konig: Tuesday.',
      'konig: The corridors here are stone. It echoes. It was annoying me.',
      'It wasn’t. Her ears hardly notice anything short of a starting gate. It was for you.',
      { prompt: 'She doesn’t say anything else about it.', choice: [
        { text: 'Thank her.', req: { meter: 'worth', gte: 30 }, lockText: 'She didn’t do it for you. Don’t make it weird.', do: { bond: { konig: 4 }, m: { worth: 1 } },
          then: ['player: Th-thanks.', 'konig: It’s glue, Eureka. It cost ninety yen.', 'She goes back up the stairs, and you don’t hear that either.'] },
        { text: 'Say nothing. Walk up with her.', do: { m: { stress: -3 } },
          then: ['Two pairs of boots on the stone stairs, and only yours ring.'] },
        { text: '“They’re still steel on the track.”', do: { rivalry: { konig: 4 } },
          then: ['konig: Yes. The codex says steel on the track. It says nothing about stairs. I checked.'] },
      ] },
      { do: { flags: { konigQuietBoots: true } }, silent: true },
    ],
  },
  {
    id: 'luft.konig.eve.chess', pool: 'evening:konig', cooldown: 10, chance: 0.6,
    title: 'ZUGZWANG', sub: 'König’s room', card: false,
    beats: [
      'The board’s set up on König’s desk before you’ve even shut the door.',
      'konig: Sit. White.',
      '~ She plays the way she runs, out in front from the very first move, daring you to come and get her.',
      { check: { stat: 'intelligence', dc: 380 },
        pass: [
          'Forty minutes in, you leave her in zugzwang, where every move she has makes it worse.',
          'She stares at it with her chin on her fist, and her tail, which never stops swishing, stops.',
          'konig: Again.',
          { do: { stats: { intelligence: 5 }, bond: { konig: 2 } } },
        ],
        fail: [
          'konig: Mate in four.',
          '~ She can checkmate you in four moves, whatever you do.',
          'player: Yeah. I saw it two moves ago.',
          'konig: I know. You played on anyway. Everyone else resigns.',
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
      'König has your {race} written out on squared paper in chess notation, one move for every 200 meters: where you were, and where the field was.',
      (ctx) => {
        const r = ctx.game.state.career.races.at(-1);
        const n = Math.max(4, Math.round(((r?.distance || 2000) / 200) * 0.7));
        return [r?.place === 1
          ? `Move ${word(n)}, where you went for it, has an exclamation mark next to it, which in chess notes means a good one. It’s in pencil, so she can rub it out.`
          : `Move ${word(n)}, where you went for it, has two question marks next to it, which in chess notes means a blunder. In ink.`];
      },
      'konig: Explain.',
      'player: Hi. Good to see you too.',
      { prompt: 'You finished {place}.', choice: [
        { text: 'Defend it. The gap was there.', req: { meter: 'worth', gte: 25 }, lockText: 'Defend it with what?',
          check: { stat: 'intelligence', dc: 360 },
          pass: ['You show her with pawns on the desk and a ruler for the rail. Halfway through, she takes the pencil off you and changes the mark.', 'konig: Fine. It was there. Barely.', { do: { stats: { intelligence: 4 }, rivalry: { konig: 2 } } }],
          fail: ['You get to the far turn. She moves one pawn over, and the gap closes.', 'konig: It was there for one move. You took two to see it.', { do: { stats: { intelligence: 2 } } }] },
        { text: 'Ask what she’d have played.', do: { bond: { konig: 2 }, stats: { intelligence: 3 } },
          then: ['konig: Nothing.', 'player: Nothing?', 'konig: Nothing. Another 200 meters. Make them move first. I’ve told you that since you were nine.'] },
        { text: 'Take the pencil and annotate one of hers.', do: { bond: { konig: 2 }, rivalry: { konig: 3 } },
          then: ['You find her last race in the folder and give her second 200 meters a question mark. She went a tenth of a second too fast.', 'konig: It was a tenth.', 'player: A tenth is a question mark. You told me that.', 'konig: …Fine. Leave it there.'] },
      ] },
    ],
  },
  {
    // Postal chess with the headmistress in Bavaria, one move a card.
    id: 'luft.konig.eve.postal', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [DORM, { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] }] },
    title: 'BY POST', sub: 'König’s room', card: false,
    beats: [
      'A postcard is propped against König’s lamp: the east front of the Institute, the house’s school in Bavaria, under snow. On the back there’s one chess move, in small upright handwriting.',
      (ctx) => {
        const t = ctx.game.state.time;
        const n = Math.max(14, 2 + (t.year - 2002) * 24 + t.turn);
        return [`~ “${n}. ...Nd7. Z. K.”`];
      },
      'Z. K. is Zwischenzug König, the headmistress, who ran the house before your stepmother. She’s König’s grandmother, and no blood of yours.',
      'player: You’re playing her by post?',
      'konig: Since the week I left for Japan. One move on a card, every two weeks.',
      'konig: She’s better than me. It’s very annoying.',
      { prompt: 'She turns the board so you can see the position.', choice: [
        { text: 'Find her a move.', check: { stat: 'intelligence', dc: 380 },
          pass: [
            'It takes twenty minutes: knight to f5. It costs a pawn, but the knight finally gets a good square.',
            'König doesn’t say anything. She copies it onto a card, and under it, smaller, an E, for you, going to Bavaria.',
            'player: She’ll know that’s me.',
            'konig: Yes.',
            { do: { bond: { konig: 4 }, stats: { intelligence: 4 }, flags: { konigPostal: true } } },
          ],
          fail: [
            'You find a move. She finds the answer to it in about four seconds.',
            'konig: She’d see that. Try again Thursday.',
            { do: { stats: { intelligence: 2 } } },
          ] },
        { text: '“Does she know you show me?”', do: { bond: { konig: 2 } },
          then: ['konig: She asked after you on move twelve.', 'player: What’d you say?', 'konig: Nothing. There’s only room for the move.'] },
        { text: 'Leave her to it.', do: { m: { stress: -2 } },
          then: ['You lie on Caviar’s bed while she thinks. It’s the quietest room in the building.'] },
      ] },
    ],
  },
  {
    id: 'luft.konig.eve.letters', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.coronation' }] },
    title: 'CORRESPONDENCE', sub: 'The Head of Estate’s desk', card: false,
    beats: [
      'The house writes to its Head of Estate every day. The letters sit on König’s desk in three piles beside a mug of coffee she roasted herself, and nobody has opened the tallest pile.',
      'konig: You were better at letters.',
      'player: I was better at lying in letters.',
      'konig: That’s all these are. People lying to me on good paper.',
      { prompt: 'She pushes the tallest pile toward you.', choice: [
        { text: 'Help her answer them.', check: { stat: 'intelligence', dc: 340 },
          pass: [
            'You draft them in German and she signs every one “Z.”, and by midnight the tallest pile is the shortest.',
            'Near the bottom there’s a letter from an elder asking what the Head of Estate intends to do “about the Duchess.” König reads it twice and slides it under the blotter, unanswered.',
            'konig: That one’s mine. Go to bed.',
            { do: { bond: { konig: 4 }, stats: { intelligence: 4 }, flags: { konigLetters: true } } },
          ],
          fail: [
            'Your German has gotten worse in Japan, and she tells you so. She corrects your third draft in red ink and just rewrites your fourth.',
            { do: { bond: { konig: 2 }, stats: { intelligence: 2 } } },
          ] },
        { text: '“They’re your letters, Zugzwang. It’s your house.”', do: { rivalry: { konig: 4 } },
          then: ['konig: Yes.', 'She opens the next one. You leave her to it, and feel like shit all the way back to 214.'] },
      ] },
    ],
  },
  {
    id: 'luft.konig.eve.payphone', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ met: 'caviar' }, { rel: 'caviar:konig', gte: 30 }, DORM] },
    title: 'TEN O’CLOCK', sub: 'König’s room', card: false,
    beats: [
      'Caviar’s down at the lobby payphone. She calls her parents in Australia at nine every night and comes back at ten.',
      'König is sitting on her bed with every light on, even Caviar’s pink bedside lamp, waiting for ten.',
      'konig: What do you say. When someone is homesick.',
      'player: Is this about Caviar?',
      'konig: It’s a general question.',
      { prompt: 'What do you tell her?', choice: [
        { text: '“Nothing. You leave the light on.”', do: { rel: { 'caviar:konig': 5 }, bond: { konig: 2 } },
          then: [
            'konig: I do that.',
            { if: { seen: 'luft.caviar.konig' },
              then: ['player: I know.', 'Her head comes around so fast her bangs swing. You don’t tell her who told you.'],
              else: ['player: Then keep doing it. That’s all.'] },
          ] },
        { text: '“Ask about home. Then let her talk.”', do: { rel: { 'caviar:konig': 5 } },
          then: ['konig: She talks anyway. About the chickens, and her mother’s knee, and her uncle Paolo. I know all of it. I didn’t ask.', 'player: Then listen. Put the book down while you do it.'] },
        { text: '“How would I know? I don’t have one.”', do: { rel: { 'caviar:konig': 4 }, m: { worth: -1 } },
          then: ['König doesn’t answer that. Her ears go back, just a little.', 'At ten Caviar comes in with red eyes, and König asks her how the chickens are, all eleven of them, by name, because she’s been listening every single night while pretending to read.'] },
      ] },
    ],
  },
  {
    id: 'luft.konig.eve.quiet', pool: 'evening:konig', once: true, priority: 1,
    when: { all: [{ stressTier: ['frayed', 'strained', 'breaking'] }, DORM] },
    title: 'THE QUIET CORRIDOR', sub: 'König’s room', card: false,
    beats: [
      'König’s door is two down from yours, and it’s quiet at that end of the corridor. Nobody shouts there. Nobody even runs past.',
      'She switches off her desk fan when you come in, because its whirr gets into your teeth.',
      'You sit on the end of Caviar’s bed, because Caviar’s out. For twenty minutes neither of you says a thing.',
      'konig: When it’s loud, come here. You don’t have to talk, and I won’t ask. Don’t make a thing of it.',
      { prompt: 'She goes back to her book.', choice: [
        { text: '“I will.”', req: { meter: 'worth', gte: 35 }, lockText: 'She’s only saying it. Don’t hold her to it.', do: { bond: { konig: 4 }, m: { stress: -4, worth: 1 } },
          then: ['konig: Good. Take your boots off if you’re staying.'] },
        { text: '“I’m fine.”', do: { m: { stress: -2 } },
          then: ['konig: No. Stay till ten.'] },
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
      'The chess room is on the second floor of the Institute: forty boards under the windows, and two hours there every Sunday for every squire, compulsory since long before your stepmother was a squire.',
      'You carved an E under board nineteen when you were eight. It’s still there. So is the Z under board twenty, deeper, because she did hers properly.',
      'Tonight König is giving a simultaneous display, one player against a whole row of boards at once: six squires sitting side by side, and she walks the row making a move at each board without stopping.',
      { if: { trait: 'silence' },
        then: ['You can’t hear any of it. You just watch the squires flinch every time she sets a piece down.'],
        else: ['Forty boards, and the loudest thing in the room is König setting down a rook. For once it doesn’t hurt.'] },
      'The headmistress’s door at the end of the room is open a hand’s width. On Sundays it always was.',
      { prompt: 'A squire at the end of the row looks up and sees you.', choice: [
        { text: 'Take the empty seventh board.', check: { stat: 'intelligence', dc: 420 },
          pass: [
            'König reaches your board and stops walking.',
            'She beats the six squires one after another, and every time she comes back around to you she stands there a little longer. By half past nine yours is the only game left in the room.',
            'konig: Draw.',
            'She offers it out loud, in front of the whole room, to the sister the house released. The squires will be talking about it at breakfast.',
            { do: { bond: { konig: 5 }, m: { honor: 3 }, stats: { intelligence: 4 } } },
          ],
          fail: [
            'You last longer than the six squires. She beats you last, and makes you shake hands in front of the room like anybody else.',
            { do: { bond: { konig: 3 }, m: { honor: 1 }, stats: { intelligence: 2 } } },
          ] },
        { text: 'Sit down at board nineteen and play the squire who’s staring.', do: { m: { honor: 2 }, stats: { charisma: 3 } },
          then: [
            'She’s about twelve, and so nervous she touches a knight and then reaches for a bishop. You put her hand back on the knight, because touched is moved, and your stepmother used to do that to you.',
            'You let her draw. In a few years she’ll work out that you let her, and be furious about it.',
          ] },
        { text: 'Watch from the door.', do: { m: { stress: -3 } },
          then: ['Nobody looks around. It’s the first time in years you’ve been in a room full of the house and nobody has.'] },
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
      'player: Are we gonna talk, or…?',
      'konig: Yes.',
      'konig: I’m still looking.',
      'player: For what?',
      'konig: Whoever it was. On the stairs.',
      'konig: I’ve asked every knight and every squire, and the night porter twice. Nobody saw anything.',
      { if: { flag: 'stairsClue', eq: 'boots' }, then: [
        'player: They wore our boots. Steel. I heard them.',
        'konig: I know. I’ve listened to every pair at the Institute since. My ears are bad. I listened anyway.',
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
      'The board’s set up when you get there, with a clock beside it: blitz, five minutes each, and when your time runs out your flag falls and you lose.',
      'It’s a digital clock, and König has put a strip of black tape over its speaker, so it won’t beep at you.',
      { when: { all: [DORM, { met: 'khan' }] }, text: 'Down the corridor Khan starts a hymn. König gets up, shuts the door on it, and sits back down, and your ears come back up.' },
      { prompt: 'She gives you white and starts your clock.', choice: [
        { text: 'Attack from the first move, the way she runs.', check: { stat: 'intelligence', dc: 380 },
          pass: [
            'You throw everything at her king, and she burns three of her five minutes finding the defense. Her flag falls with her checkmate half built.',
            'konig: Again.',
            { do: { stats: { intelligence: 4 }, rivalry: { konig: 3 } } },
          ],
          fail: [
            'She takes everything you throw, one piece at a time, and mates you with a minute and a half still on her clock.',
            'konig: You went too early. You do that on grass, too.',
            { do: { stats: { intelligence: 2 }, rivalry: { konig: 2 } } },
          ] },
        { text: 'Sit back. Make safe moves and let her clock run.', check: { stat: 'willpower', dc: 360 },
          pass: [
            'She hates it. She starts hitting the clock harder with every move.',
            { if: { trait: 'hyperacusis' }, then: ['!! The clock jumps on the table each time she slaps it.', 'She sees you wince, and after that she uses one finger.'] },
            'With nine seconds left she gives up a rook to make something happen. Nothing does, and her flag falls.',
            'konig: Hm. That was the most boring game I’ve ever lost.',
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
            'konig: Yes. I bit you.',
            { if: { flag: 'motherDead' }, then: ['konig: The elders make it now. Behind me. They think my ears are too bad to hear it.'] },
            'She loses on time in a won position, because she spent her last eight seconds looking at you instead of the board.',
          ] },
      ] },
      { if: { notFlag: 'konigChessRight' }, then: [
        'Before you go she clears the board down to two kings and a white pawn, and puts the white king in front of the pawn, facing the black one, one square between.',
        'konig: Mother’s rule.',
        { do: { flags: { konigChessHint: true } }, silent: true },
      ] },
    ],
  },
  {
    id: 'luft.konig.inv.track', pool: 'invite:konig:track', cooldown: 10,
    title: 'FROM THE FRONT', sub: 'The main track · after dark', card: false,
    beats: [
      'The floodlights are off. König is waiting at the 2,000-meter start in her race boots, the full steel ones.',
      'konig: You lead. I chase.',
      'player: You? You’ve never chased anybody in your life.',
      'konig: Tonight I do. Find out what it’s like.',
      { if: { trait: 'hyperacusis' },
        then: ['!! Her steel soles hit the track one length behind you.'],
        else: ['Steel soles one length behind you, every stride, the whole way round.'] },
      { check: { stat: 'willpower', dc: 350 },
        pass: [
          'You hold her off to the far turn. Then she goes past you, and you never get near her again.',
          'konig: Longer than most. Most girls crack at the 800. You cracked at the 600.',
          { do: { stats: { willpower: 5, speed: 3 } } },
        ],
        fail: [
          'She’s past you before the back straight, and she never looks back.',
          'konig: You were listening to my boots the whole way. I could see your ears. Stop listening to me.',
          { do: { stats: { willpower: 3 }, m: { stress: 3 } } },
        ] },
    ],
  },
  {
    id: 'luft.konig.inv.summons', pool: 'invite:konig:summons', once: true, when: DORM,
    title: 'A PRESENT', sub: 'Fuchū', card: false,
    beats: [
      'Caviar passes on the message and goes. König is waiting in the corridor with her coat on, buttoned to the top.',
      'konig: Shop.',
      'player: For what?',
      'konig: Caviar’s birthday is Friday. I’ve been to four shops.',
      'player: Four?',
      'konig: The first one only had stuffed animals. The second one only had perfume. The third one had a man who wouldn’t stop helping. The fourth one was closed. The sign said open.',
      'konig: What does she like.',
      { prompt: 'What does Caviar like?', choice: [
        { text: '“Her parents.”', do: { rel: { 'caviar:konig': 8 }, bond: { konig: 2, caviar: 2 } },
          then: ['You take her to the import shop and show her the international phone cards, for calling home.', 'konig: Ten is excessive.', 'She buys ten.'] },
        { text: '“Koalas.”', do: { rel: { 'caviar:konig': 5 }, bond: { konig: 1 } },
          then: ['König buys the biggest koala in Fuchū and carries it home under one arm.'] },
        { text: '“Ask her yourself.”', do: { rel: { 'caviar:konig': 2 } },
          then: ['konig: No. Then she’ll know.', 'player: Know what?', 'She doesn’t answer that. In the end she buys Caviar a magnetic pocket chess set, and by Sunday König is the one using it.'] },
      ] },
    ],
  },
  {
    id: 'luft.konig.inv.dinner', pool: 'invite:konig:dinner', once: true, when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.coronation' }] },
    title: 'DINNER. Z.', sub: 'A restaurant in Fuchū', card: false,
    beats: [
      'The fax didn’t say where. She’s at the main gate at seven, and takes you to a place in Fuchū with six tables and no music, quiet enough for your ears.',
      'She orders for both of you without asking, in better Japanese than yours.',
      'konig: The funeral was short. Mother would have wanted it shorter. Forty minutes of elders. Two minutes of her. I counted.',
      'player: Yeah. She would’ve.',
      'konig: They put the clock back in the study.',
      'player: Who did?',
      'konig: The elders. The day after. On the same nail. I had it taken out again.',
      { prompt: 'The food comes.', choice: [
        { text: 'Ask how she is.', do: { bond: { konig: 3 } },
          then: ['player: How are you, Koni’? Actually.', 'konig: Head of Estate.', 'player: That’s not what I asked.', 'konig: It’s the same thing now. I sign things, and I race, and I sign more things. Nobody asks me that. You’re… you’re the first. Eat your food.'] },
        { text: 'Insist on paying your half.', do: { m: { money: -3000 }, bond: { konig: 1 } },
          then: ['konig: Sit down.', 'You put the money on the table anyway. She leaves it there for the waiter.'] },
        { text: 'Eat.', do: { m: { stress: -3 } },
          then: ['She doesn’t touch hers until you’ve cleared your plate. She wanted to see you eat.'] },
      ] },
    ],
  },

  // ═════════════════════════ SHE NOTICES (suspicion) ═════════════════════════
  {
    id: 'luft.konig.drink', trigger: 'turn', priority: 20,
    when: { all: [{ suspicion: 'konig', gte: 2 }, { met: 'konig' }, DORM] },
    title: 'THE HOUSE NAME', sub: 'Room 214',
    beats: [
      'König fills your doorway, all 186 centimeters of her. Khan takes one look at her face and goes off to brush her teeth.',
      'konig: You drink.',
      'konig: I can smell it from the door. My ears are bad. My nose isn’t.',
      { prompt: 'Your sister is waiting.', choice: [
        { text: '“Yes.”', do: { bond: { konig: 4 }, m: { worth: 1 }, flags: { konigDrinkTold: true } },
          then: [
            'konig: How much.',
            'player: Enough that it’s quiet.',
            'König doesn’t say anything for so long that you can hear the showers at the end of the hall.',
            'konig: Mother took the clock out of the study for you. She was late to the elders all that winter, and it went in the minutes, and she let it.',
            'konig: Don’t waste it.',
            'She goes. She never tells the house.',
          ] },
        { text: '“I don’t.”', if: { not: { lied: 'konig' } }, do: { lied: 'konig', suspicion: { konig: -2 }, m: { worth: -2 } },
          then: [
            'König looks at you for exactly as long as it takes you to look away.',
            'konig: Fine.',
            'konig: Once. You get to lie to me once.',
            'She leaves.',
          ] },
        { text: '“What do you care? I’m not house anymore.”', do: { rivalry: { konig: 6 }, m: { fracture: 4 } },
          then: [
            'konig: You wear the boots. Steel. The house’s.',
            'player: And?',
            'konig: And the papers print the name, and mine next to it, and the elders fax them to me.',
            'konig: And if you go down drunk on a Japanese track, Königsstätten goes down with you, and I read about it at breakfast.',
            'player: So it’s about the house.',
            { if: { flag: 'konigQuietBoots' },
              then: ['She goes. With the rubber on her heels she makes no sound at all, and you listen for her all the way to the stairs anyway.'],
              else: ['Her boots ring all the way down the corridor, into your skull.'] },
          ] },
      ] },
    ],
  },
  {
    id: 'luft.konig.drink2', trigger: 'turn', priority: 20,
    when: { all: [{ lied: 'konig' }, { suspicion: 'konig', gte: 2 }, { seen: 'luft.konig.drink' }, DORM] },
    title: 'ONCE', sub: 'Room 214',
    beats: [
      'König puts a can down on your desk, crushed flat, from the beer machine behind Dormitory B, the one that sells to anybody with coins.',
      'konig: Behind the grandstand, after your last race. You didn’t even bury it.',
      'konig: Once, I said.',
      { prompt: 'She waits.', choice: [
        { text: 'Lie again.', req: { not: { lied: 'konig' } }, lockText: 'Not to her. Not twice.' },
        { text: 'Tell her.', do: { bond: { konig: 3 }, m: { worth: 1 }, flags: { konigDrinkTold: true } },
          then: [
            'player: Most nights. It makes it quiet. It’s the only thing that does, Zugzwang. Everything here is so fucking loud.',
            'konig: Thank you.',
            'You can’t remember her ever saying that to you, and you have to look at the floor.',
          ] },
        { text: 'Walk out.', do: { rivalry: { konig: 6 }, bond: { konig: -6 }, m: { honor: -3 } },
          then: ['You go past her and she lets you. Behind you she drops the can in your bin, and the clang goes through you like the gates banging open.'] },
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
      'The house had the result by fax before she was even out of her silks.',
      '--',
      { if: { trait: 'silence' },
        then: ['You can’t sleep. From the window you can see someone out on the far turn, alone, with the floodlights off.'],
        else: ['At ten past three you hear steel soles on the far turn, half a kilometer away, through the window and the pillow, and you can’t stop hearing them.'] },
      'She’s running it alone in the dark: the far turn, a walk back, the far turn again, over and over.',
      { prompt: 'What do you do?', choice: [
        { text: 'Get your boots and run it with her.', do: { bond: { konig: 6 }, stats: { stamina: 4 }, m: { energy: -10 } },
          then: [
            'You fall in at her shoulder the fourth time around. She doesn’t send you away.',
            'On the sixth she slows, then stops, bent double with her hands on her knees.',
            'konig: I heard her. In the straight.',
            'konig: “Zugzwang, your left heel is lazy.”',
            'konig: It was. And I heard her, and I… I looked for her. In a G1, I turned my head and looked for Mother in the stand.',
            'player: Koni’… Come on. One more, then bed.',
          ] },
        { text: 'Sit on the rail and wait for her to finish.', do: { bond: { konig: 4 }, m: { stress: -2 } },
          then: [
            'It takes forty minutes. When she stops, she comes and leans on the rail beside you, breathing hard.',
            'konig: You’re up.',
            'player: You’re loud.',
            'konig: Yes. I forgot you’d hear. I’m sorry.',
            'You walk back together without another word.',
          ] },
        { text: 'Tell her she’s still the best runner you’ve ever seen.', req: { meter: 'worth', gte: 40 }, lockText: 'You didn’t say it at twelve. You won’t now.', do: { bond: { konig: 8 }, m: { worth: 1 } },
          then: [
            'König stops dead on the turn.',
            'konig: Don’t.',
            'player: It’s true, though. One bad race doesn’t change that, dude.',
            'konig: I know it’s true. Don’t.',
            'She runs it once more, slower, then walks back to Dorm B beside you with her hand on the chain around her neck, the one with her mother’s ring on it.',
          ] },
      ] },
      { do: { castStress: { konig: -20 }, flags: { konigLossHelped: true } }, silent: true },
    ],
  },
  {
    id: 'luft.konig.loss.missed', priority: 30,
    title: 'THE LIGHT', sub: 'The stairs, the next morning',
    beats: [
      'Caviar catches you on the stairs, still in her pajamas.',
      'caviar: König didn’t come to bed last night. S-sorry! I know it’s not my business. She lost, and she just went out..!',
      'caviar: I left the light on for her. For once.',
      'Every night König leaves the light on for Caviar, who’s scared of the dark.',
      'player: Okay. Thanks, Cavi’.',
      { if: { rivalry: 'konig', gte: 60 },
        then: ['You’d have been the last person she wanted on that track. You tell yourself that a few times on the way down the stairs.'],
        else: [{ if: { trait: 'silence' },
          then: ['You slept straight through it. You sleep through everything now.'],
          else: ['At three in the morning you heard steel soles on the far turn, and you knew whose, and you put the pillow over your head.'] }] },
      { do: { m: { stress: 3, worth: -1, fracture: 5 } } },
    ],
  },
];

const CHATTER = [
  'König polishes her boots on a sheet of newspaper while you talk. When you stop, she looks up, so you keep going.',
  'You walk the outer track at dusk. She shortens her stride to match yours and pretends she hasn’t.',
  'You touch a bishop, think better of it and reach for a knight. König moves your hand back to the bishop without looking up. Touched is moved.',
  'König is playing blitz against herself with the clock running. She doesn’t stop when you come in, so you sit and watch her lose to herself on time.',
  'König sets a position from her book in front of you and says nothing. You don’t find it. She moves one knight, and then you can’t stop seeing it.',
  'König watches wrestling tapes with the sound off, for your ears, and calls out every hold by name.',
  { when: DORM, text: 'An hour in König’s room. Caviar does nearly all the talking, and König lets her.' },
  { when: { lastRace: { won: true, recent: 2 } }, text: 'König has your result cut out of the paper and squared up on her desk. When she sees you looking, she puts a book on it.' },
  { when: { lastRace: { won: true, grade: 'G1', recent: 2 } }, text: 'König says “{race}” once, flat. Then she sets up the board and gives you white, and her tail won’t keep still. She’s pleased.' },
  { when: { flag: 'knighted' }, text: 'König’s eyes go to your boots. “Spurs suit you,” she says, and nothing else for an hour.' },
  { when: { lastRace: { placeGte: 4, recent: 2 } }, text: 'König doesn’t mention your last race. She leaves the tape on your desk, cued to the far turn, and goes.' },
  { when: { lastRace: { lostTo: 'konig', recent: 2 } }, text: '“Again,” König says, before you’ve sat down.' },
  { when: { lastRace: { beat: 'konig', recent: 2 } }, text: 'König relaces her boots and doesn’t look up. Then, to the laces: “You went early. It worked. I’m not discussing it.”' },
  { when: { castRace: { id: 'konig', won: true } }, text: 'König won at the weekend. Her silks are already washed and folded, and the trophy is in her wardrobe behind the coats, facing the wall, because she says looking at it makes her lazy.' },
  { when: { castRace: { id: 'konig', won: true, grade: 'G1' } }, text: 'Another G1 for König. The house has faxed its congratulations, and she uses the fax as a coaster for her coffee.' },
  { when: { all: [{ castRace: { id: 'konig', won: false } }, DORM] }, text: 'König lost at the weekend. Caviar says she went out running before the stand had emptied and hasn’t said a word since. She doesn’t say one to you either.' },
  { when: { flag: 'motherDead' }, text: 'König wears her mother’s ring on its chain under her shirt. While you talk, her hand keeps going to it.' },
  { when: { stressTier: ['strained', 'breaking'] }, text: 'König takes one look at your face and turns the board around so you have white. That’s her asking if you’re okay.' },
  { when: { hangover: { gte: 1 } }, text: 'König looks at your red eyes a second too long. She pours a glass of water, puts it by your hand, and sets up the board slower than usual.' },
  { when: { flag: 'konigDrinkTold' }, text: 'Since you told her, there’s a glass of water on your side of the board every time you play, and she waits till you’ve drunk some.' },
  { when: { flag: 'konigWar' }, text: 'Since you said “your crown,” König only talks to you in pace splits.' },
  { when: { all: [{ rel: 'caviar:konig', gte: 60 }, DORM] }, text: 'There’s a koala mug on König’s side of the room now, and she won’t drink her coffee out of anything else.' },
  { when: { flag: 'konigChessRight' }, text: 'König leaves the endgame book open on your side of the desk, at a study with no solution printed. She expects you to do those now.' },
  { when: { flag: 'konigBoard' }, text: 'Her mother’s board stays set up on König’s desk now, with the chipped white king always on your side.' },
  { when: { flag: 'konigPostal' }, text: 'The headmistress’s latest postcard has her move on it, and under that: “Tell E. the knight was right.” König gives you the card to keep.' },
  // Nearly always true in the Program, so it only comes up some of the time.
  { when: { all: [{ met: 'khan' }, DORM, { chance: 0.3 }] }, text: 'Khan puts her head around the door and stage-whispers, “Zugzwang, O towering one! I haven’t eaten since Tuesday, for your race!” and is gone. König doesn’t blink. She says she’ll put Khan’s drum in the river.' },
  { when: BAVARIA, text: 'Sunday in the Institute chess room. König plays you at board twenty, over the Z she carved when she was eight, and nobody else sits within two boards of you.' },
];

export default {
  events: EVENTS,
  castLife: {
    konig: {
      // Short and odd. She almost never sends these.
      invites: [
        { text: 'Your keitai, your flip phone, buzzes once. König: “Board.”', kind: 'blitz', weight: 12 },
        { text: 'König’s square hand on the back of a race card, pushed under your door: “Five minutes. 22:00.”', kind: 'blitz', when: DORM },
        { text: 'A squire knocks, white in the face. “The Head of Estate says: board.”', kind: 'blitz', when: BAVARIA },
        { text: 'A note under the door in König’s square hand: “Outer track. 21:00.”', kind: 'walk', when: DORM },
        { text: 'König stands in your doorway. Khan stops mid-hymn. “Walk,” says König.', kind: 'walk', when: { all: [{ met: 'khan' }, DORM] } },
        { text: 'König, passing your door without stopping: “Track. Tonight. Race boots.”', kind: 'track', when: { rivalry: 'konig', gte: 30 } },
        { text: 'Caviar knocks, already apologizing. “König says, um. Now? Sorry. That’s all she said.”', kind: 'summons', when: { all: [{ met: 'caviar' }, DORM] } },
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
        { text: 'The Krönungsrennen, the house’s own 2,400 meters, at home in front of the elders. Then the Arc in Paris.', when: { calYear: { gte: 2005 } } },
        { text: 'Make Venus Paques run the last 200 meters looking at her back.', when: { all: [{ flag: 'venusKnown' }, { notFlag: 'konigBeatVenus' }] } },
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
        { text: 'Teach Caviar how the knight moves.', when: { all: [{ met: 'caviar' }, DORM] } },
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
            '{b} talked at {a} through a whole lunch. {a} said one word.',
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
        out: ['Someone saw {a} in a secondhand bookshop in Jimbōchō, Tokyo’s old-book district, reading the spine of every chess book they had.', '{a} went into Fuchū and came back with nothing.'],
      },
    },
  },
  giftLines: {
    konig: {
      love: ['König turns it over once and puts it on her desk where she can see it from bed. She loves it, she just won’t say so.'],
      like: ['König says nothing. It goes in the desk drawer she keeps locked.'],
      neutral: [
        'König says “Thank you,” and that’s all.',
        'König puts it on the shelf with the other things people give her and lines it up with the edge.',
      ],
      dislike: ['König looks at it for a while. “Hm.” It goes in a drawer, and it doesn’t come out again.'],
      repeat: ['König holds it up. “Again.” She keeps it anyway.'],
      items: {
        // The book normally plays luft.gift.konig.chess; this is only the fallback.
        chess: ['König opens it at random, reads the position, and shuts it again with her finger still in the page.'],
        tea: ['König reads the whole label. “Assam. I drink coffee.” It goes on the shelf anyway, label out.'],
        chocolate: [
          'König eats one square and wraps the rest. By Friday it’s gone, and she won’t discuss it.',
          '“Swiss?” König asks. It isn’t. She eats the whole row.',
        ],
        mandarins: ['König peels one in a single unbroken spiral and gives you half.'],
        incense: ['König sniffs the packet. “Khan’s,” she says, and puts it in a drawer.'],
        phonecard: ['König turns the phone card over and doesn’t say anything. That night it’s on Caviar’s pillow.'],
        seeds: ['König reads every packet, front and back. “Flora’s,” she says, and that’s the end of it.'],
        parts: ['König weighs the servo in her palm. “For Flight.” You don’t argue.'],
        flowers: ['König holds the bouquet out at arm’s length. “What for.” They’re in the bin by morning.'],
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
    { text: 'She’s only here because her mother told her to look after you.', after: ['konig'], when: { notFlag: 'motherDead' } },
    { text: 'Say something. No, not that. You’ll say it wrong.', after: ['konig'], when: { meter: 'worth', lt: 30 } },
    { text: 'Every move you’ve got makes it worse. They gave the wrong sister that name.', after: ['konig'] },
  ],
  dates: [],
};
