# KON · js/content/paths/eureka_luft/depth/konig.js · Zugzwang König (the chess book, her evenings, her invitations, the drinking, her bad night, her living-cast lines)

## Notes for the author
- Whole file, including the two SUBs added late (KON-0387b, KON-0577b). No scenes cut or added, no mechanics changed. Four lines cut: the third recital of the rule in KING AND PAWN, the hand-luggage line (the diary already says it), and two chatter lines that were quiet gestures with nothing said (the folded paper, the splits). Mail is kept word for word, since one word each is already her.
- "Mother" in narration is now "your stepmother" or "her mother" (CONTINUITY 0). König still says "Mother". Lüft never calls her that here: the choice "on Mother's board" is "on the study board", and the voice line is "because her mother told her".
- Zwischenzug (BY POST): "the headmistress, who ran the house before your stepmother. She's König's grandmother, and no blood of yours." Same fact as the source's "Mother's mother", same as KCV, no age.
- The ban on acknowledging Lüft during the Program isn't in this file. König talks to her freely in private (her room, the outer track at night, a quiet restaurant). I followed the source, like KCV. Please rule.
- König's long lines are petty chains of facts, never wise: the four shops, "six old women" and the trophy room, "I sign things, and I race, and I sign more things", the papers faxed to her, the clock and the elders' minutes, looking for her mother in the stand. Lüft gets the run-on in ONCE ("Everything here is so fucking loud").
- Endings that were zingers or two-line payoffs ("It is in this book.", "For glue.", "Same thing.", "It's what I am.", "Then come and play.", "The track is the track.", "Fourth time this week.", "Apparently you do those now.", "She probably does.") now end on an order, logistics, a petty complaint or a dumb line.
- Gestures say what they mean (14.3): the rubber heels, "Mother's.", the chickens by name, the water glass, the turned board, the trophy facing the wall, the koala mug.
- Hyperacusis is pain, not a trick. At 3 a.m. she hears König's soles half a kilometer off through the window and the pillow and can't stop hearing them. König shuts the door on Khan's hymn, stops slapping the blitz clock when you wince, and switches off her desk fan for you. König's own ears are "oddly insensitive" (your profile): that's why the rubber can't be for her, why her nose catches the drink, and why the elders think she can't hear them.
- Glosses at first mention, repeated where a pool scene could come first: zugzwang (a half-clause reminder in two scenes, since STO-1 glosses it), Jimbōchō, chess squares, mate in four, the annotation marks, the Institute (once, BY POST), postal chess, blitz and the flag, the simultaneous display, touch-move, the pink lamp, the beer machine, keitai, the Krönungsrennen and the Arc. Furlongs are 200 meters now.
- Small new details (strike any): coffee she roasts herself; wrestling tapes with the sound off (one new chatter line); the desk fan; "I bit you" at nine (her fangs); Caviar timing her; the elders putting the clock back "on the same nail"; Spießkönig late to the elders that winter, in the minutes; four useless shops; she checked the codex for a word about stairs.
- Kept: "Derby" in your-voice diary (a race name); "spurs" for the knighting (story.js); "Ritterin." as mail (can't gloss one word; story.js's knighting should). The postcard's "...Nd7" stays as written, with three dots: it's chess notation for a Black move, not an ellipsis.
- Spelling: pencilled, defence, metre, kilometre, centimetre, apologising, "any more" and "round" are American now, and Fuchu is Fuchū.

### Reviewer
- SUM.md (OPPOSITION, SUM-0591 and SUM-0607) has König teaching Lüft opposition on board twenty, but here and in your diary line (KON-0797) it's your stepmother's rule, drilled into both girls on her study floor at six. Decide which one is true, and the other file should follow it. (Settled in the consistency sweep: SUM now follows this file. See INVENTED.md.)

### Fix pass
- Similes cut to the plain fact: the truck past a bicycle, the stopwatch with a grudge, the wet umbrella, signing for a parcel, wearing a ditch into the turn, the corridor that “might as well be another building”. Two are kept: the can’s clang “like the gates banging open” in ONCE (a noise, the only one in the scene) and your diary’s “like it was the Derby..!”.
- König is terser, and she stammers twice, both when she’s moved: at DINNER (“You’re… you’re the first.”) and on THE FAR TURN (“and I… I looked for her.”). Lüft calls her “Koni’” at those two moments, and Caviar “Cavi’” once in THE LIGHT.
- Joins: Lüft now answers where König talked at her. “You’re playing her by post?” (BY POST), “Four?” (splits the four-shops speech in A PRESENT), “And?” (THE HOUSE NAME), “Yeah. She would’ve.” (DINNER). On THE OUTER TRACK König’s “We’re walking.” is now “Yes.”, so it leads into “I’m still looking.”
- Cut as bits or wry tails: the waiter and the table by the toilets at DINNER, “Nobody asked her to.”, “Nobody agrees on which.”, “which isn’t saying much”, and the crowd parting for the koala. No event premise needed replacing.
- The goals list is untouched, because your edit there is locked.

### Round three
- TEN O'CLOCK: König's list of what Caviar talks about now includes "her uncle Paolo", from your STO edit.
- Khan's chatter line: she hasn't eaten since Tuesday, for König's race, and König doesn't blink.
- "Spurs suit you" and the house knights stay, since they're a rank, not horses. Say so if the spurs should go too.

## luft.gift.konig.chess · WHITE TO PLAY
⟨plays: instead of the normal gift line, every time you give König the book of endgame studies. The engine gives no bond for the book itself; it all comes from the board.⟩
[=KON-0045] TITLE: WHITE TO PLAY
[=KON-0045b] SUB: König’s room
[KON-0047] You hold out the book, two hundred chess puzzles from the old bookshops of Jimbōchō. König reads the spine, then the price somebody penciled inside the cover.
⟨if: you drank today, or you're hungover⟩
  [KON-0049] She stops reading and sniffs, once.
  [=KON-0050] konig: You’ve been drinking.
  [NEW] player: It’s a book, Zugzwang. Look at the book.
  ⟨König's suspicion +1⟩
⟨if: you've found the move before (konigChessRight) · this branch ends the scene⟩
  [KON-0055] She skips all two hundred numbered studies and goes straight to the last page, where someone has copied out one more by hand, in pencil, with no solution under it.
  [=KON-0056] konig: This one.
  ⟨check: INT 420 · pass · bond König +5, INT +5⟩
    [KON-0059] It takes you forty minutes and most of a pencil. When you finally put your finger on the rook, she nods once.
    [KON-0060] konig: I took an hour. Caviar timed me.
  ⟨fail · bond König +3, INT +2⟩
    [KON-0064] At midnight neither of you has it. She leaves the position standing on the desk, pieces and all.
    [NEW] konig: Leave it. Don’t look it up.
[KON-0069] She clears the desk with the side of her hand, pencils and all, and sets up three pieces from memory without opening the book.
[=KON-0070] Your king on d5. A white pawn on e4. Her king on e7.
[NEW] ~ Squares are named by a column letter and a row number, from your side.
[=KON-0071] konig: White to play. Win.
⟨if: you've heard the rule again (konigChessHint)⟩
  [KON-0073] ~ You know this one. Your stepmother set it out on her study floor the winter you were six, and you both had to say the rule back to her before you were allowed any supper.
⟨label: move⟩
[=KON-0076] PROMPT: Your move.
  [=KON-0077] CHOICE: Push the pawn to e5. It’s the pawn that has to get there.
  ⟨bond König +1⟩
    [=KON-0079] Her king steps to d7, straight across from yours, with one empty square between them.
    [=KON-0080] Now you’re the one who has to move, and every move you have lets her king stay in front of the pawn.
    [=KON-0081] konig: Draw.
    [=KON-0082] player: A draw isn’t a loss.
    [KON-0083] konig: It is in this book. Every page says “White to play and win.” Set it up again.
  [=KON-0086] CHOICE: King to e5. In front of the pawn, face to face with hers, one square between.
  ⟨bond König +8, INT +3, self-worth +1 · sets konigChessRight⟩
    [KON-0088] König looks at the board with her hands flat on her knees and doesn’t touch a thing.
    [KON-0089] Every move she has makes it worse, and she has to make one: zugzwang, same as her name. Her king goes to d7. Yours walks past it to f6.
    [=KON-0090] Five moves later the pawn is a queen.
    [=KON-0091] konig: Mother’s.
    [NEW] That’s all she says. It means she’s proud of you.
    ⟨if: Spießkönig is dead⟩
      [KON-0092] She picks up the white king and turns it in her fingers, the way her mother did when she was thinking, then puts it back on its square.
  [KON-0095] CHOICE: Go around her. King to c6, and come at e8 from the side.
  ⟨bond König +1⟩
    [=KON-0097] Her king comes down to e6 and sits in front of your pawn. Yours is on the wrong side of the board.
    [=KON-0098] konig: You went wide.
    [KON-0099] Your stepmother used to call that at the rail, in exactly that voice.
  [=KON-0102] CHOICE: Step back to d4. Let her come to you.
  ⟨bond König +1⟩
    [=KON-0104] She takes d6 at once. Kings face to face, one square between, and it’s your move.
    [KON-0105] konig: You waited in the wrong place. You did that at seven, too. You cried.
    [NEW] player: I didn’t cry! I had a cold.
  [=KON-0108] CHOICE: Ask her for a hint.
    ⟨random, variant 1⟩
      [=KON-0110] konig: You know this one.
    ⟨random, variant 2⟩
      [=KON-0110b] konig: Mother said it every Sunday. Think.
    ⟨random, variant 3⟩
      [KON-0110c] She just looks at you from under her bangs.
    ⟨back to “Your move.”⟩

## luft.konig.eve.board · KING AND PAWN
⟨plays: dropping by König's room in the evening (her room opens at bond 45+, rivalry 40+ or a truce). Once, and early: it's the first of her evenings. Sets konigChessHint.⟩

[=KON-0121] TITLE: KING AND PAWN
[=KON-0121b] SUB: König’s room
⟨if: she's brought her mother's board back (konigBoard)⟩
  [KON-0124] Your stepmother’s old walnut board is on König’s desk, with three pieces on it: two kings and a white pawn.
⟨else⟩
  [KON-0125] There’s a magnetic travel set on König’s desk, the cheap kind station kiosks sell to salarymen, with three pieces stuck to it: two kings and a white pawn.
[=KON-0126] konig: Sit.
[KON-0127] You know the position before you’ve even sat down. You learned it at six, kneeling on the rug in your stepmother’s study with your sister beside you, and she was already winning.
[=KON-0128] konig: Say it.
[NEW] player: Seriously? Right now?
[NEW] konig: Yes.
[KON-0129] PROMPT: Her mother’s rule. You haven’t said it out loud in years.
  [=KON-0130] CHOICE: “King in front of the pawn. Face her king with one square between. Then it’s her move.”
  ⟨bond König +3, INT +3⟩
    [=KON-0131] konig: And?
    [=KON-0131b] player: And everything she’s got is bad.
    [KON-0131c] konig: Yes. Now set it up yourself. Without looking.
  [=KON-0132] CHOICE: “I don’t remember.”
  ⟨self-worth −1⟩
    [=KON-0134] konig: You do.
    [KON-0135] She says it for you anyway, word for word, in her mother’s order. King in front of the pawn. Face her king with one square between. Then it’s her move. Halfway through, you’re mouthing it along with her.
  [=KON-0137] CHOICE: Tell her the clock came out of the study because of you.
  ⟨fracture −3⟩
    [KON-0139] konig: I know. I watched them carry it down. It took two men. It was a very stupid clock.
    [KON-0140] konig: We kept playing in there after. I liked it better without it.
    [CUT KON-0141] ~ King in front of the pawn. Face her king with one square between. Then it’s her move. You can hear Mother saying it over the board, with nothing ticking behind her.
⟨sets konigChessHint⟩

## luft.konig.eve.mothersboard · THE STUDY BOARD
⟨plays: dropping by König's room in the evening, during the Program, after she's back from the funeral (August 2003 on). Once. Sets konigBoard.⟩

[=KON-0151] TITLE: THE STUDY BOARD
[=KON-0151b] SUB: König’s room
[KON-0153] On König’s desk there’s a walnut board you’d know anywhere. The frame is dented by h1, the corner square on your right, where your stepmother used to tap her ring when one of you played something stupid.
[CUT KON-0154] It came back from the funeral in König’s hand luggage. She didn’t trust the hold with it.
[KON-0155] The white king’s crown is chipped. You did that at seven, throwing it at her head.
[=KON-0156] konig: You threw it.
[=KON-0157] player: You were cheating.
[=KON-0158] konig: I was winning.
[NEW] player: You moved your rook when I went to pee.
[NEW] konig: I moved it back. You didn’t check.
[=KON-0159] PROMPT: She sets up both sides without looking at the pieces.
  [KON-0160] CHOICE: Play her properly, on the study board.
  ⟨check: INT 400⟩
  ⟨pass · bond König +6, INT +4⟩
    [KON-0162] It goes on past midnight. Somewhere in the middlegame she taps the dent without noticing. Her mother used to do that. You have to look at the ceiling for a while so you don’t cry.
    [=KON-0163] You draw. She writes the game down, all fifty-one moves, and puts it in the drawer with the house letters.
    [NEW] konig: Go to bed. It’s one o’clock.
  ⟨fail · bond König +4, INT +2⟩
    [KON-0167] Somewhere in the middlegame she taps the dent without noticing. Her mother used to do that. You lose a bishop watching her hand, and the game in twenty-six moves.
  [=KON-0170] CHOICE: Pick up the chipped king.
  ⟨bond König +3, stress −3⟩
    [KON-0171] It’s lighter than you remember, and the chip is right where your thumb goes.
    [=KON-0171b] konig: Keep it.
    [KON-0171c] player: Dude. You can’t play without a king.
    [KON-0171d] konig: Then bring it back when you come. Thursday. Eight.
  [=KON-0172] CHOICE: “Why bring it all the way here?”
  ⟨bond König +2⟩
    [KON-0173] konig: The elders wanted it for the trophy room. Behind glass. With a little card.
    [KON-0173b] konig: It’s a board. You play on it. I’m not having six old women write a card for it.

## luft.konig.eve.heels · RUBBER
⟨plays: dropping by König's in the evening once your bond is 55+, during the Program. Once. Sets konigQuietBoots.⟩

[=KON-0181] TITLE: RUBBER
[KON-0181b] SUB: The stairs · Dormitory B
[KON-0183] On the stairs up from the lobby you nearly walk into König on the landing. You always hear her two floors off. Tonight you didn’t hear her at all.
[KON-0184] Her everyday boots, the house’s steel-soled ones, have a strip of black rubber glued over each heel plate.
[=KON-0185] player: Since when?
[=KON-0186] konig: Tuesday.
[KON-0187] konig: The corridors here are stone. It echoes. It was annoying me.
[NEW] It wasn’t. Her ears hardly notice anything short of a starting gate. It was for you.
[=KON-0188] PROMPT: She doesn’t say anything else about it.
  [=KON-0189] CHOICE: Thank her.
  [=KON-0189b] LOCK: She didn’t do it for you. Don’t make it weird.
  ⟨bond König +4, self-worth +1⟩
    [KON-0190] player: Th-thanks.
    [KON-0190b] konig: It’s glue, Eureka. It cost ninety yen.
    [=KON-0190c] She goes back up the stairs, and you don’t hear that either.
  [=KON-0191] CHOICE: Say nothing. Walk up with her.
  ⟨stress −3⟩
    [=KON-0192] Two pairs of boots on the stone stairs, and only yours ring.
  [=KON-0193] CHOICE: “They’re still steel on the track.”
  ⟨rivalry König +4⟩
    [KON-0194] konig: Yes. The codex says steel on the track. It says nothing about stairs. I checked.

## luft.konig.eve.chess · ZUGZWANG
⟨plays: dropping by König's room in the evening (60% chance, at most every 10 turns). Repeats.⟩

[=KON-0201] TITLE: ZUGZWANG
[=KON-0201b] SUB: König’s room
[KON-0203] The board’s set up on König’s desk before you’ve even shut the door.
[=KON-0204] konig: Sit. White.
[KON-0205] ~ She plays the way she runs, out in front from the very first move, daring you to come and get her.
⟨check: INT 380⟩
⟨pass · INT +5, bond König +2⟩
  [KON-0208] Forty minutes in, you leave her in zugzwang, where every move she has makes it worse.
  [KON-0209] She stares at it with her chin on her fist, and her tail, which never stops swishing, stops.
  [=KON-0210] konig: Again.
⟨fail · INT +3, rivalry König +2⟩
  [=KON-0214] konig: Mate in four.
  [NEW] ~ She can checkmate you in four moves, whatever you do.
  [KON-0215] player: Yeah. I saw it two moves ago.
  [KON-0216] konig: I know. You played on anyway. Everyone else resigns.

## luft.konig.eve.notation · ANNOTATED
⟨plays: dropping by König's room within two turns of any race of yours (70% chance, at most every 12 turns).⟩

[=KON-0225] TITLE: ANNOTATED
[=KON-0225b] SUB: König’s room
[KON-0227] König has your {race} written out on squared paper in chess notation, one move for every 200 meters: where you were, and where the field was.
⟨if: you won⟩
  [KON-0232] Move ${word(n)}, where you went for it, has an exclamation mark next to it, which in chess notes means a good one. It’s in pencil, so she can rub it out.
⟨else⟩
  [KON-0233] Move ${word(n)}, where you went for it, has two question marks next to it, which in chess notes means a blunder. In ink.
[=KON-0235] konig: Explain.
[NEW] player: Hi. Good to see you too.
[=KON-0236] PROMPT: You finished {place}.
  [=KON-0237] CHOICE: Defend it. The gap was there.
  [=KON-0237b] LOCK: Defend it with what?
  ⟨check: INT 360⟩
  ⟨pass · INT +4, rivalry König +2⟩
    [KON-0239] You show her with pawns on the desk and a ruler for the rail. Halfway through, she takes the pencil off you and changes the mark.
    [NEW] konig: Fine. It was there. Barely.
  ⟨fail · INT +2⟩
    [KON-0240] You get to the far turn. She moves one pawn over, and the gap closes.
    [KON-0240b] konig: It was there for one move. You took two to see it.
  [=KON-0241] CHOICE: Ask what she’d have played.
  ⟨bond König +2, INT +3⟩
    [=KON-0242] konig: Nothing.
    [NEW] player: Nothing?
    [KON-0242b] konig: Nothing. Another 200 meters. Make them move first. I’ve told you that since you were nine.
  [=KON-0243] CHOICE: Take the pencil and annotate one of hers.
  ⟨bond König +2, rivalry König +3⟩
    [KON-0244] You find her last race in the folder and give her second 200 meters a question mark. She went a tenth of a second too fast.
    [NEW] konig: It was a tenth.
    [NEW] player: A tenth is a question mark. You told me that.
    [KON-0244b] konig: …Fine. Leave it there.

## luft.konig.eve.postal · BY POST
⟨plays: König's room in the evening, during the Program, with bond 50+ or a truce. Once. Sets konigPostal if you find the move.⟩

[=KON-0252] TITLE: BY POST
[=KON-0252b] SUB: König’s room
[KON-0254] A postcard is propped against König’s lamp: the east front of the Institute, the house’s school in Bavaria, under snow. On the back there’s one chess move, in small upright handwriting.
[=KON-0258] ~ “${n}. ...Nd7. Z. K.”
[KON-0260] Z. K. is Zwischenzug König, the headmistress, who ran the house before your stepmother. She’s König’s grandmother, and no blood of yours.
[NEW] player: You’re playing her by post?
[KON-0261] konig: Since the week I left for Japan. One move on a card, every two weeks.
[KON-0262] konig: She’s better than me. It’s very annoying.
[=KON-0263] PROMPT: She turns the board so you can see the position.
  [=KON-0264] CHOICE: Find her a move.
  ⟨check: INT 380⟩
  ⟨pass · bond König +4, INT +4 · sets konigPostal⟩
    [KON-0266] It takes twenty minutes: knight to f5. It costs a pawn, but the knight finally gets a good square.
    [KON-0267] König doesn’t say anything. She copies it onto a card, and under it, smaller, an E, for you, going to Bavaria.
    [NEW] player: She’ll know that’s me.
    [NEW] konig: Yes.
  ⟨fail · INT +2⟩
    [=KON-0271] You find a move. She finds the answer to it in about four seconds.
    [KON-0272] konig: She’d see that. Try again Thursday.
  [=KON-0275] CHOICE: “Does she know you show me?”
  ⟨bond König +2⟩
    [=KON-0276] konig: She asked after you on move twelve.
    [NEW] player: What’d you say?
    [KON-0276b] konig: Nothing. There’s only room for the move.
  [=KON-0277] CHOICE: Leave her to it.
  ⟨stress −2⟩
    [KON-0278] You lie on Caviar’s bed while she thinks. It’s the quietest room in the building.

## luft.konig.eve.letters · CORRESPONDENCE
⟨plays: König's room in the evening, after she's back from the funeral as Head of Estate. Once. Sets konigLetters if you help.⟩

[=KON-0285] TITLE: CORRESPONDENCE
[=KON-0285b] SUB: The Head of Estate’s desk
[KON-0287] The house writes to its Head of Estate every day. The letters sit on König’s desk in three piles beside a mug of coffee she roasted herself, and nobody has opened the tallest pile.
[=KON-0288] konig: You were better at letters.
[=KON-0289] player: I was better at lying in letters.
[KON-0290] konig: That’s all these are. People lying to me on good paper.
[=KON-0291] PROMPT: She pushes the tallest pile toward you.
  [=KON-0292] CHOICE: Help her answer them.
  ⟨check: INT 340⟩
  ⟨pass · bond König +4, INT +4 · sets konigLetters⟩
    [KON-0294] You draft them in German and she signs every one “Z.”, and by midnight the tallest pile is the shortest.
    [=KON-0295] Near the bottom there’s a letter from an elder asking what the Head of Estate intends to do “about the Duchess.” König reads it twice and slides it under the blotter, unanswered.
    [NEW] konig: That one’s mine. Go to bed.
  ⟨fail · bond König +2, INT +2⟩
    [KON-0299] Your German has gotten worse in Japan, and she tells you so. She corrects your third draft in red ink and just rewrites your fourth.
  [=KON-0302] CHOICE: “They’re your letters, Zugzwang. It’s your house.”
  ⟨rivalry König +4⟩
    [=KON-0303] konig: Yes.
    [KON-0303b] She opens the next one. You leave her to it, and feel like shit all the way back to 214.

## luft.konig.eve.payphone · TEN O’CLOCK
⟨plays: König's room in the evening, during the Program, once she and Caviar get on (30+). Once.⟩
[=KON-0310] TITLE: TEN O’CLOCK
[=KON-0310b] SUB: König’s room
[KON-0312] Caviar’s down at the lobby payphone. She calls her parents in Australia at nine every night and comes back at ten.
[KON-0313] König is sitting on her bed with every light on, even Caviar’s pink bedside lamp, waiting for ten.
[=KON-0314] konig: What do you say. When someone is homesick.
[NEW] player: Is this about Caviar?
[NEW] konig: It’s a general question.
[=KON-0315] PROMPT: What do you tell her?
  [=KON-0316] CHOICE: “Nothing. You leave the light on.”
  ⟨Caviar & König +5, bond König +2⟩
    [=KON-0318] konig: I do that.
    ⟨if: Caviar told you about the light (ROOMMATES)⟩
      [=KON-0320] player: I know.
      [KON-0320b] Her head comes around so fast her bangs swing. You don’t tell her who told you.
    ⟨else⟩
      [KON-0321] player: Then keep doing it. That’s all.
  [=KON-0323] CHOICE: “Ask about home. Then let her talk.”
  ⟨Caviar & König +5⟩
    [KON-0324] konig: She talks anyway. About the chickens, and her mother’s knee, and her uncle Paolo. I know all of it. I didn’t ask.
    [=KON-0324b] player: Then listen. Put the book down while you do it.
  [=KON-0325] CHOICE: “How would I know? I don’t have one.”
  ⟨Caviar & König +4, self-worth −1⟩
    [KON-0326] König doesn’t answer that. Her ears go back, just a little.
    [KON-0326b] At ten Caviar comes in with red eyes, and König asks her how the chickens are, all eleven of them, by name, because she’s been listening every single night while pretending to read.

## luft.konig.eve.quiet · THE QUIET CORRIDOR
⟨plays: König's room in the evening, during the Program, when your stress is Frayed or worse. Once.⟩

[=KON-0333] TITLE: THE QUIET CORRIDOR
[=KON-0333b] SUB: König’s room
[KON-0335] König’s door is two down from yours, and it’s quiet at that end of the corridor. Nobody shouts there. Nobody even runs past.
[NEW] She switches off her desk fan when you come in, because its whirr gets into your teeth.
[=KON-0336] You sit on the end of Caviar’s bed, because Caviar’s out. For twenty minutes neither of you says a thing.
[KON-0337] konig: When it’s loud, come here. You don’t have to talk, and I won’t ask. Don’t make a thing of it.
[=KON-0338] PROMPT: She goes back to her book.
  [=KON-0339] CHOICE: “I will.”
  [=KON-0339b] LOCK: She’s only saying it. Don’t hold her to it.
  ⟨bond König +4, stress −4, self-worth +1⟩
    [KON-0340] konig: Good. Take your boots off if you’re staying.
  [=KON-0341] CHOICE: “I’m fine.”
  ⟨stress −2⟩
    [KON-0342] konig: No. Stay till ten.
  [=KON-0343] CHOICE: Nod, and stay a while longer.
  ⟨stress −4⟩

## luft.konig.post.chessroom · THE CHESS ROOM
⟨plays: König's evening after the Program, when you've hailed the house and live at the Institute in Bavaria. Once.⟩

[=KON-0351] TITLE: THE CHESS ROOM
[=KON-0351b] SUB: The Institute · Sunday evening
[KON-0353] The chess room is on the second floor of the Institute: forty boards under the windows, and two hours there every Sunday for every squire, compulsory since long before your stepmother was a squire.
[KON-0354] You carved an E under board nineteen when you were eight. It’s still there. So is the Z under board twenty, deeper, because she did hers properly.
[KON-0355] Tonight König is giving a simultaneous display, one player against a whole row of boards at once: six squires sitting side by side, and she walks the row making a move at each board without stopping.
⟨if: deaf (Silence)⟩
  [KON-0357] You can’t hear any of it. You just watch the squires flinch every time she sets a piece down.
⟨else⟩
  [KON-0358] Forty boards, and the loudest thing in the room is König setting down a rook. For once it doesn’t hurt.
[=KON-0359] The headmistress’s door at the end of the room is open a hand’s width. On Sundays it always was.
[=KON-0360] PROMPT: A squire at the end of the row looks up and sees you.
  [=KON-0361] CHOICE: Take the empty seventh board.
  ⟨check: INT 420⟩
  ⟨pass · bond König +5, honor +3, INT +4⟩
    [=KON-0363] König reaches your board and stops walking.
    [KON-0364] She beats the six squires one after another, and every time she comes back around to you she stands there a little longer. By half past nine yours is the only game left in the room.
    [=KON-0365] konig: Draw.
    [KON-0366] She offers it out loud, in front of the whole room, to the sister the house released. The squires will be talking about it at breakfast.
  ⟨fail · bond König +3, honor +1, INT +2⟩
    [KON-0370] You last longer than the six squires. She beats you last, and makes you shake hands in front of the room like anybody else.
  [=KON-0373] CHOICE: Sit down at board nineteen and play the squire who’s staring.
  ⟨honor +2, CHA +3⟩
    [KON-0375] She’s about twelve, and so nervous she touches a knight and then reaches for a bishop. You put her hand back on the knight, because touched is moved, and your stepmother used to do that to you.
    [KON-0376] You let her draw. In a few years she’ll work out that you let her, and be furious about it.
  [=KON-0378] CHOICE: Watch from the door.
  ⟨stress −3⟩
    [KON-0379] Nobody looks around. It’s the first time in years you’ve been in a room full of the house and nobody has.

## luft.konig.inv.walk · THE OUTER TRACK
⟨plays: when you accept König's invitation to walk (a note under the door, or König in your doorway), during the Program. Once. fracture −3.⟩

[=KON-0387] TITLE: THE OUTER TRACK
[=KON-0387b] SUB: 21:00
[=KON-0389] König is already walking when you get there, so you fall in beside her.
[=KON-0390] One lap with nothing said. Then two.
[NEW] player: Are we gonna talk, or…?
[NEW] konig: Yes.
[=KON-0391] konig: I’m still looking.
[=KON-0392] player: For what?
[=KON-0393] konig: Whoever it was. On the stairs.
[NEW] konig: I’ve asked every knight and every squire, and the night porter twice. Nobody saw anything.
⟨if: you remember steel boots on the stairs⟩
  [KON-0395] player: They wore our boots. Steel. I heard them.
  [KON-0396] konig: I know. I’ve listened to every pair at the Institute since. My ears are bad. I listened anyway.
[=KON-0398] At the door of 214 she leaves you without saying good night.

## luft.konig.inv.blitz · FIVE MINUTES
⟨plays: when you accept a blitz invitation (“Board.”), at most every 8 turns. Repeats. Until you've found the move in the book, it ends on her mother's rule.⟩
[=KON-0405] TITLE: FIVE MINUTES
[=KON-0405b] SUB: König’s room
[KON-0407] The board’s set up when you get there, with a clock beside it: blitz, five minutes each, and when your time runs out your flag falls and you lose.
[KON-0408] It’s a digital clock, and König has put a strip of black tape over its speaker, so it won’t beep at you.
⟨when: Dorm B, and you've met Khan⟩
[KON-0409] Down the corridor Khan starts a hymn. König gets up, shuts the door on it, and sits back down, and your ears come back up.
[=KON-0410] PROMPT: She gives you white and starts your clock.
  [=KON-0411] CHOICE: Attack from the first move, the way she runs.
  ⟨check: INT 380⟩
  ⟨pass · INT +4, rivalry König +3⟩
    [KON-0413] You throw everything at her king, and she burns three of her five minutes finding the defense. Her flag falls with her checkmate half built.
    [=KON-0414] konig: Again.
  ⟨fail · INT +2, rivalry König +2⟩
    [=KON-0418] She takes everything you throw, one piece at a time, and mates you with a minute and a half still on her clock.
    [KON-0419] konig: You went too early. You do that on grass, too.
  [=KON-0422] CHOICE: Sit back. Make safe moves and let her clock run.
  ⟨check: WIL 360⟩
  ⟨pass · WIL +4, INT +2, bond König +2⟩
    [KON-0424] She hates it. She starts hitting the clock harder with every move.
    ⟨if: hyperacusis⟩
      [=KON-0425] !! The clock jumps on the table each time she slaps it.
      [NEW] She sees you wince, and after that she uses one finger.
    [=KON-0426] With nine seconds left she gives up a rook to make something happen. Nothing does, and her flag falls.
    [KON-0427] konig: Hm. That was the most boring game I’ve ever lost.
  ⟨fail · INT +2⟩
    [=KON-0431] You wait, and she builds. By the time you see what she’s building, it’s finished.
  [=KON-0434] CHOICE: Wait until she’s stuck, then tell her she’s in zugzwang.
  ⟨bond König +2, rivalry König +2⟩
    [=KON-0436] konig: No.
    [=KON-0437] konig: Nobody has made that joke to my face since we were nine.
    [=KON-0438] player: I made it when we were nine.
    [KON-0439] konig: Yes. I bit you.
    ⟨if: Spießkönig is dead⟩
      [KON-0440] konig: The elders make it now. Behind me. They think my ears are too bad to hear it.
    [KON-0441] She loses on time in a won position, because she spent her last eight seconds looking at you instead of the board.
⟨if: you haven't found the move in the book yet · sets konigChessHint⟩
  [KON-0445] Before you go she clears the board down to two kings and a white pawn, and puts the white king in front of the pawn, facing the black one, one square between.
  [=KON-0446] konig: Mother’s rule.

## luft.konig.inv.track · FROM THE FRONT
⟨plays: when you accept “Track. Tonight. Race boots.” (rivalry 30+), at most every 10 turns.⟩

[=KON-0453] TITLE: FROM THE FRONT
[=KON-0453b] SUB: The main track · after dark
[KON-0455] The floodlights are off. König is waiting at the 2,000-meter start in her race boots, the full steel ones.
[=KON-0456] konig: You lead. I chase.
[KON-0457] player: You? You’ve never chased anybody in your life.
[=KON-0458] konig: Tonight I do. Find out what it’s like.
⟨if: hyperacusis⟩
  [=KON-0460] !! Her steel soles hit the track one length behind you.
⟨else⟩
  [KON-0461] Steel soles one length behind you, every stride, the whole way round.
⟨check: WIL 350⟩
⟨pass · WIL +5, SPD +3⟩
  [KON-0464] You hold her off to the far turn. Then she goes past you, and you never get near her again.
  [KON-0465] konig: Longer than most. Most girls crack at the 800. You cracked at the 600.
⟨fail · WIL +3, stress +3⟩
  [KON-0469] She’s past you before the back straight, and she never looks back.
  [KON-0470] konig: You were listening to my boots the whole way. I could see your ears. Stop listening to me.

## luft.konig.inv.summons · A PRESENT
⟨plays: when Caviar brings König's message (“Now? Sorry.”), during the Program. Once.⟩

[=KON-0477] TITLE: A PRESENT
[KON-0477b] SUB: Fuchū
[KON-0479] Caviar passes on the message and goes. König is waiting in the corridor with her coat on, buttoned to the top.
[=KON-0480] konig: Shop.
[NEW] player: For what?
[KON-0481] konig: Caviar’s birthday is Friday. I’ve been to four shops.
[NEW] player: Four?
[NEW] konig: The first one only had stuffed animals. The second one only had perfume. The third one had a man who wouldn’t stop helping. The fourth one was closed. The sign said open.
[=KON-0482] konig: What does she like.
[=KON-0483] PROMPT: What does Caviar like?
  [=KON-0484] CHOICE: “Her parents.”
  ⟨Caviar & König +8, bond König +2, Caviar +2⟩
    [KON-0485] You take her to the import shop and show her the international phone cards, for calling home.
    [=KON-0485b] konig: Ten is excessive.
    [=KON-0485c] She buys ten.
  [=KON-0486] CHOICE: “Koalas.”
  ⟨Caviar & König +5, bond König +1⟩
    [KON-0487] König buys the biggest koala in Fuchū and carries it home under one arm.
  [=KON-0488] CHOICE: “Ask her yourself.”
  ⟨Caviar & König +2⟩
    [KON-0489] konig: No. Then she’ll know.
    [NEW] player: Know what?
    [KON-0489b] She doesn’t answer that. In the end she buys Caviar a magnetic pocket chess set, and by Sunday König is the one using it.

## luft.konig.inv.dinner · DINNER. Z.
⟨plays: when you accept her fax, “Dinner. Z.”, in the months after the funeral (through March 2004). Once.⟩

[=KON-0495] TITLE: DINNER. Z.
[KON-0495b] SUB: A restaurant in Fuchū
[KON-0497] The fax didn’t say where. She’s at the main gate at seven, and takes you to a place in Fuchū with six tables and no music, quiet enough for your ears.
[KON-0498] She orders for both of you without asking, in better Japanese than yours.
[KON-0499] konig: The funeral was short. Mother would have wanted it shorter. Forty minutes of elders. Two minutes of her. I counted.
[NEW] player: Yeah. She would’ve.
[=KON-0500] konig: They put the clock back in the study.
[=KON-0501] player: Who did?
[KON-0502] konig: The elders. The day after. On the same nail. I had it taken out again.
[=KON-0503] PROMPT: The food comes.
  [=KON-0504] CHOICE: Ask how she is.
  ⟨bond König +3⟩
    [NEW] player: How are you, Koni’? Actually.
    [=KON-0505] konig: Head of Estate.
    [=KON-0505b] player: That’s not what I asked.
    [KON-0505c] konig: It’s the same thing now. I sign things, and I race, and I sign more things. Nobody asks me that. You’re… you’re the first. Eat your food.
  [=KON-0506] CHOICE: Insist on paying your half.
  ⟨¥−3,000, bond König +1⟩
    [=KON-0507] konig: Sit down.
    [=KON-0507b] You put the money on the table anyway. She leaves it there for the waiter.
  [=KON-0508] CHOICE: Eat.
  ⟨stress −3⟩
    [KON-0509] She doesn’t touch hers until you’ve cleared your plate. She wanted to see you eat.

## luft.konig.drink · THE HOUSE NAME
⟨plays: at the start of a turn, during the Program, once König has noticed you drinking twice (suspicion 2+). Sets konigDrinkTold if you tell her.⟩
[=KON-0518] TITLE: THE HOUSE NAME
[=KON-0518b] SUB: Room 214
[KON-0520] König fills your doorway, all 186 centimeters of her. Khan takes one look at her face and goes off to brush her teeth.
[=KON-0521] konig: You drink.
[KON-0522] konig: I can smell it from the door. My ears are bad. My nose isn’t.
[=KON-0523] PROMPT: Your sister is waiting.
  [=KON-0524] CHOICE: “Yes.”
  ⟨bond König +4, self-worth +1 · sets konigDrinkTold⟩
    [=KON-0526] konig: How much.
    [=KON-0527] player: Enough that it’s quiet.
    [KON-0528] König doesn’t say anything for so long that you can hear the showers at the end of the hall.
    [KON-0529] konig: Mother took the clock out of the study for you. She was late to the elders all that winter, and it went in the minutes, and she let it.
    [=KON-0530] konig: Don’t waste it.
    [KON-0531] She goes. She never tells the house.
  [=KON-0533] CHOICE: “I don’t.”
  ⟨you lied to her · her suspicion −2, self-worth −2⟩
    [=KON-0535] König looks at you for exactly as long as it takes you to look away.
    [=KON-0536] konig: Fine.
    [KON-0537] konig: Once. You get to lie to me once.
    [=KON-0538] She leaves.
  [KON-0540] CHOICE: “What do you care? I’m not house anymore.”
  ⟨rivalry König +6, fracture +4⟩
    [KON-0542] konig: You wear the boots. Steel. The house’s.
    [NEW] player: And?
    [KON-0543] konig: And the papers print the name, and mine next to it, and the elders fax them to me.
    [KON-0544] konig: And if you go down drunk on a Japanese track, Königsstätten goes down with you, and I read about it at breakfast.
    [NEW] player: So it’s about the house.
    ⟨if: she has rubber on her heels (RUBBER)⟩
      [KON-0546] She goes. With the rubber on her heels she makes no sound at all, and you listen for her all the way to the stairs anyway.
    ⟨else⟩
      [KON-0547] Her boots ring all the way down the corridor, into your skull.

## luft.konig.drink2 · ONCE
⟨plays: at the start of a turn, during the Program, after you lied to her in THE HOUSE NAME and she's noticed again (suspicion 2+).⟩

[=KON-0555] TITLE: ONCE
[=KON-0555b] SUB: Room 214
[KON-0557] König puts a can down on your desk, crushed flat, from the beer machine behind Dormitory B, the one that sells to anybody with coins.
[KON-0558] konig: Behind the grandstand, after your last race. You didn’t even bury it.
[=KON-0559] konig: Once, I said.
[=KON-0560] PROMPT: She waits.
  [=KON-0561] CHOICE: Lie again.
  [=KON-0561b] LOCK: Not to her. Not twice.
  [=KON-0562] CHOICE: Tell her.
  ⟨bond König +3, self-worth +1 · sets konigDrinkTold⟩
    [KON-0564] player: Most nights. It makes it quiet. It’s the only thing that does, Zugzwang. Everything here is so fucking loud.
    [=KON-0565] konig: Thank you.
    [KON-0566] You can’t remember her ever saying that to you, and you have to look at the floor.
  [=KON-0568] CHOICE: Walk out.
  ⟨rivalry König +6, bond König −6, honor −3⟩
    [KON-0569] You go past her and she lets you. Behind you she drops the can in your bin, and the clang goes through you like the gates banging open.

## luft.konig.loss · THE FAR TURN
⟨plays: König's crisis, the turn after she loses a G1 as Head of Estate in a race you weren't in, during the Program, if your bond is 50+ or you have a truce. Otherwise THE LIGHT plays instead.⟩

[=KON-0577] TITLE: THE FAR TURN
[=KON-0577b] SUB: 03:10
⟨if: the result is known⟩
  [=KON-0581] König finished ${nth(r.place)} in the ${r.race}.
⟨else⟩
  [=KON-0581b] König lost.
[KON-0583] The house had the result by fax before she was even out of her silks.
⟨if: deaf (Silence)⟩
  [KON-0586] You can’t sleep. From the window you can see someone out on the far turn, alone, with the floodlights off.
⟨else⟩
  [KON-0587] At ten past three you hear steel soles on the far turn, half a kilometer away, through the window and the pillow, and you can’t stop hearing them.
[KON-0588] She’s running it alone in the dark: the far turn, a walk back, the far turn again, over and over.
[=KON-0589] PROMPT: What do you do?
  [=KON-0590] CHOICE: Get your boots and run it with her.
  ⟨bond König +6, STA +4, energy −10⟩
    [KON-0592] You fall in at her shoulder the fourth time around. She doesn’t send you away.
    [KON-0593] On the sixth she slows, then stops, bent double with her hands on her knees.
    [=KON-0594] konig: I heard her. In the straight.
    [=KON-0595] konig: “Zugzwang, your left heel is lazy.”
    [KON-0596] konig: It was. And I heard her, and I… I looked for her. In a G1, I turned my head and looked for Mother in the stand.
    [NEW] player: Koni’… Come on. One more, then bed.
  [=KON-0598] CHOICE: Sit on the rail and wait for her to finish.
  ⟨bond König +4, stress −2⟩
    [=KON-0600] It takes forty minutes. When she stops, she comes and leans on the rail beside you, breathing hard.
    [=KON-0601] konig: You’re up.
    [=KON-0602] player: You’re loud.
    [KON-0603] konig: Yes. I forgot you’d hear. I’m sorry.
    [=KON-0604] You walk back together without another word.
  [=KON-0606] CHOICE: Tell her she’s still the best runner you’ve ever seen.
  [=KON-0606b] LOCK: You didn’t say it at twelve. You won’t now.
  ⟨bond König +8, self-worth +1⟩
    [=KON-0608] König stops dead on the turn.
    [=KON-0609] konig: Don’t.
    [KON-0610] player: It’s true, though. One bad race doesn’t change that, dude.
    [=KON-0611] konig: I know it’s true. Don’t.
    [KON-0612] She runs it once more, slower, then walks back to Dorm B beside you with her hand on the chain around her neck, the one with her mother’s ring on it.
⟨König's stress −20 · sets konigLossHelped⟩

## luft.konig.loss.missed · THE LIGHT
⟨plays: the morning after König's bad night, instead of THE FAR TURN, if you weren't close enough to her (bond under 50, no truce).⟩

[=KON-0620] TITLE: THE LIGHT
[=KON-0620b] SUB: The stairs, the next morning
[KON-0622] Caviar catches you on the stairs, still in her pajamas.
[KON-0623] caviar: König didn’t come to bed last night. S-sorry! I know it’s not my business. She lost, and she just went out..!
[=KON-0624] caviar: I left the light on for her. For once.
[NEW] Every night König leaves the light on for Caviar, who’s scared of the dark.
[NEW] player: Okay. Thanks, Cavi’.
⟨if: rivalry König 60+⟩
  [KON-0626] You’d have been the last person she wanted on that track. You tell yourself that a few times on the way down the stairs.
⟨else, if: deaf (Silence)⟩
  [=KON-0628] You slept straight through it. You sleep through everything now.
⟨else⟩
  [KON-0629] At three in the morning you heard steel soles on the far turn, and you knew whose, and you put the pillow over your head.
⟨stress +3, self-worth −1⟩

## chatter.konig · idle lines (Socialize and evening visits)
⟨plays: one line at random when you spend time with König by day or drop by in the evening. Lines with a condition are preferred when they match. Each stands alone.⟩

[=KON-0636] König polishes her boots on a sheet of newspaper while you talk. When you stop, she looks up, so you keep going.
[KON-0637] You walk the outer track at dusk. She shortens her stride to match yours and pretends she hasn’t.
[KON-0638] You touch a bishop, think better of it and reach for a knight. König moves your hand back to the bishop without looking up. Touched is moved.
[=KON-0639] König is playing blitz against herself with the clock running. She doesn’t stop when you come in, so you sit and watch her lose to herself on time.
[=KON-0640] König sets a position from her book in front of you and says nothing. You don’t find it. She moves one knight, and then you can’t stop seeing it.
[CUT KON-0641] König reads the racing paper in silence, then hands you the page with your result on it, folded so it’s on top.
[NEW] König watches wrestling tapes with the sound off, for your ears, and calls out every hold by name.
[=KON-0642] An hour in König’s room. Caviar does nearly all the talking, and König lets her. ⟨Dorm B⟩
[=KON-0643] König has your result cut out of the paper and squared up on her desk. When she sees you looking, she puts a book on it. ⟨you won, last two turns⟩
[KON-0644] König says “{race}” once, flat. Then she sets up the board and gives you white, and her tail won’t keep still. She’s pleased. ⟨you won a G1, last two turns⟩
[CUT KON-0645] König asks for your splits and writes them down the margin of a game score, as if she means to play the race through again later. She probably does.
[=KON-0646] König’s eyes go to your boots. “Spurs suit you,” she says, and nothing else for an hour. ⟨you're a knight⟩
[=KON-0647] König doesn’t mention your last race. She leaves the tape on your desk, cued to the far turn, and goes. ⟨4th or worse⟩
[=KON-0648] “Again,” König says, before you’ve sat down. ⟨she beat you⟩
[KON-0649] König relaces her boots and doesn’t look up. Then, to the laces: “You went early. It worked. I’m not discussing it.” ⟨you beat her⟩
[KON-0650] König won at the weekend. Her silks are already washed and folded, and the trophy is in her wardrobe behind the coats, facing the wall, because she says looking at it makes her lazy. ⟨she won⟩
[KON-0651] Another G1 for König. The house has faxed its congratulations, and she uses the fax as a coaster for her coffee. ⟨she won a G1⟩
[=KON-0652] König lost at the weekend. Caviar says she went out running before the stand had emptied and hasn’t said a word since. She doesn’t say one to you either. ⟨she lost, Dorm B⟩
[KON-0653] König wears her mother’s ring on its chain under her shirt. While you talk, her hand keeps going to it. ⟨Spießkönig is dead⟩
[KON-0654] König takes one look at your face and turns the board around so you have white. That’s her asking if you’re okay. ⟨stress Strained or worse⟩
[KON-0655] König looks at your red eyes a second too long. She pours a glass of water, puts it by your hand, and sets up the board slower than usual. ⟨hungover⟩
[KON-0656] Since you told her, there’s a glass of water on your side of the board every time you play, and she waits till you’ve drunk some. ⟨you told her about the drinking⟩
[KON-0657] Since you said “your crown,” König only talks to you in pace splits. ⟨konigWar⟩
[KON-0658] There’s a koala mug on König’s side of the room now, and she won’t drink her coffee out of anything else. ⟨Caviar & König 60+, Dorm B⟩
[KON-0659] König leaves the endgame book open on your side of the desk, at a study with no solution printed. She expects you to do those now. ⟨you found the move⟩
[KON-0660] Her mother’s board stays set up on König’s desk now, with the chipped white king always on your side. ⟨she brought the board back⟩
[KON-0661] The headmistress’s latest postcard has her move on it, and under that: “Tell E. the knight was right.” König gives you the card to keep. ⟨your move went to Bavaria⟩
[KON-0663] Khan puts her head around the door and stage-whispers, “Zugzwang, O towering one! I haven’t eaten since Tuesday, for your race!” and is gone. König doesn’t blink. She says she’ll put Khan’s drum in the river. ⟨Dorm B, sometimes⟩
[=KON-0664] Sunday in the Institute chess room. König plays you at board twenty, over the Z she carved when she was eight, and nobody else sits within two boards of you. ⟨Bavaria⟩

## castLife.konig.invites · what König asks you to do tonight
⟨plays: at the start of a turn, when the living cast decides König wants you, one of these is tonight's invitation. Accepting plays the scene above that matches its kind.⟩

[KON-0673] INVITE: Your keitai, your flip phone, buzzes once. König: “Board.” ⟨blitz⟩
[=KON-0674] INVITE: König’s square hand on the back of a race card, pushed under your door: “Five minutes. 22:00.” ⟨blitz · Dorm B⟩
[=KON-0675] INVITE: A squire knocks, white in the face. “The Head of Estate says: board.” ⟨blitz · Bavaria⟩
[=KON-0676] INVITE: A note under the door in König’s square hand: “Outer track. 21:00.” ⟨walk · Dorm B⟩
[=KON-0677] INVITE: König stands in your doorway. Khan stops mid-hymn. “Walk,” says König. ⟨walk · Dorm B⟩
[=KON-0678] INVITE: König, passing your door without stopping: “Track. Tonight. Race boots.” ⟨track · rivalry 30+⟩
[KON-0679] INVITE: Caviar knocks, already apologizing. “König says, um. Now? Sorry. That’s all she said.” ⟨summons · Dorm B⟩
[=KON-0681] INVITE: A fax for you at the admin office, on house letterhead: “Dinner. Z.” ⟨dinner · after the funeral, through March 2004⟩

## castLife.konig.mail · König’s keitai mail
⟨plays: texts from her keitai at the start of a turn. One word, always. All kept.⟩

[=KON-0685] MAIL: Eat. ⟨energy under 35⟩
[=KON-0686] MAIL: Run. ⟨you finished 4th or worse⟩
[=KON-0687] MAIL: Congratulations. ⟨graded win⟩
[=KON-0688] MAIL: Good. ⟨G1, top 3⟩
[=KON-0689] MAIL: Again. ⟨she beat you⟩
[=KON-0690] MAIL: No. ⟨she's noticed you drinking⟩
[=KON-0691] MAIL: Sleep. ⟨stress Strained or worse⟩
[=KON-0693] MAIL: Opposition. ⟨bond 50+, you haven't found the move⟩
[=KON-0694] MAIL: Mother. ⟨July 2004, a year since⟩
[=KON-0695] MAIL: Ritterin. ⟨you're a knight⟩
[=KON-0696] MAIL: Caviar. ⟨Caviar's stress 60+⟩
[=KON-0697] MAIL: Snow. ⟨December to February⟩
[=KON-0698] MAIL: Earplugs. ⟨hyperacusis, none owned, Frayed or worse⟩
[=KON-0699] MAIL: Posture.
[=KON-0701] MAIL: Draw? ⟨after “your crown”, bond 40+⟩
[=KON-0703] MAIL: e4. ⟨after the Program, apart⟩

## castLife.konig.goals · what König’s after this month
[=KON-0706] GOAL: Lead every race from the gate.
[=KON-0707] GOAL: Win the Arima Kinen. ⟨autumn, through 2004⟩
[KON-0708] GOAL: The Krönungsrennen, the house’s own 2,400 meters, at home in front of the elders. Then the Arc in Paris. ⟨2005+⟩
[KON-0709] GOAL: Make Venus Paques run the last 200 meters looking at her back.
[=KON-0710] GOAL: Find out what Venus Paques is so happy about.
[=KON-0711] GOAL: Answer every letter from the house the day it comes.
[=KON-0712] GOAL: Get Mother’s ring to fit her finger.
[=KON-0713] GOAL: Keep Linder’s Thursdays out of the house records.
[=KON-0714] GOAL: Find out who was on the stairs.
[=KON-0715] GOAL: Leave the light on until Caviar is asleep.
[=KON-0716] GOAL: Sleep five hours a night. Linder’s orders.
[=KON-0717] GOAL: Beat Eureka where the whole house can see it. ⟨konigWar⟩
[=KON-0718] GOAL: Win the postal game against the headmistress.
[=KON-0719] GOAL: Work through the Jimbōchō book, one study a night.
[KON-0720] GOAL: Teach Caviar how the knight moves.

## castLife.konig.lines · what König did with her own turn
⟨plays: one-line recaps. {a} is König, {b} whoever she spent it with.⟩

### with Caviar
[=KON-0725] LINE: {a} left the light on until {b} was asleep.
[=KON-0726] LINE: {a} and {b} did their homework at opposite ends of the room. {b} talked the whole time, and {a} didn’t ask her to stop.
[=KON-0727] LINE: {a} walked {b} down to the lobby payphone and waited outside the booth.
[=KON-0728] LINE: {a} taught {b} how the knight moves, for the third time. {b} wrote it on her hand.
### with Man O’ War
[=KON-0731] LINE: {b} challenged {a} to arm-wrestle at the middle table. {a} looked at her until she sat back down.
[KON-0732] LINE: {b} talked at {a} through a whole lunch. {a} said one word.
[=KON-0733] LINE: {b} decided to learn chess. {a} taught her for one evening, and by the next morning {b} had moved on to darts.
### with Flight
[=KON-0736] LINE: {a} looked at {b}’s new glider for a full minute and said, “Heavy.” {b} rebuilt the wing that night.
[=KON-0737] LINE: {a} beat {b} at chess in nineteen moves. {b} said the board was badly designed.
### with Khan
[=KON-0739] LINE: {b} asked to bless {a}’s boots. {a} let her, once.
[=KON-0739b] LINE: {b} tried to bless {a}’s chess set. {a} let her do the pawns.
### with Flora
[=KON-0740] LINE: {b} gave {a} a sprig of rosemary. {a} kept it in her breast pocket all week.
### with anyone else
[=KON-0741] LINE: {a} spent an evening with {b}. It was very quiet.
### training
[=KON-0744] LINE: {a} ran the far turn alone until the groundskeeper turned the floodlights off.
[=KON-0745] LINE: {a} was on the track at 04:30, Institute hours. Nobody asked her to be.
[=KON-0746] LINE: {a} trained with Linder. Mondays. Not Thursdays. ⟨she covers for Linder⟩
### resting
[=KON-0749] LINE: {a} spent her day off polishing boots.
[=KON-0750] LINE: {a} rested. According to Caviar, that means reading the racing paper twice.
[=KON-0751] LINE: {a} played blitz against herself until midnight. Caviar says she lost.
### out
[KON-0753] LINE: Someone saw {a} in a secondhand bookshop in Jimbōchō, Tokyo’s old-book district, reading the spine of every chess book they had.
[KON-0753b] LINE: {a} went into Fuchū and came back with nothing.

## giftLines.konig · when you give König something
⟨plays: one line when you give her a gift, by how much she likes it, or the line for that item.⟩

⟨she loves it⟩
[KON-0759] König turns it over once and puts it on her desk where she can see it from bed. She loves it, she just won’t say so.
⟨she likes it⟩
[=KON-0760] König says nothing. It goes in the desk drawer she keeps locked.
⟨she doesn't care either way⟩
[KON-0762] König says “Thank you,” and that’s all.
[=KON-0763] König puts it on the shelf with the other things people give her and lines it up with the edge.
⟨she dislikes it⟩
[=KON-0765] König looks at it for a while. “Hm.” It goes in a drawer, and it doesn’t come out again.
⟨you've given her this before⟩
[=KON-0766] König holds it up. “Again.” She keeps it anyway.
⟨the endgame book (only if its scene can't play)⟩
[=KON-0769] König opens it at random, reads the position, and shuts it again with her finger still in the page.
⟨tea⟩
[KON-0770] König reads the whole label. “Assam. I drink coffee.” It goes on the shelf anyway, label out.
⟨chocolate⟩
[=KON-0772] König eats one square and wraps the rest. By Friday it’s gone, and she won’t discuss it.
[=KON-0773] “Swiss?” König asks. It isn’t. She eats the whole row.
⟨mandarins⟩
[=KON-0775] König peels one in a single unbroken spiral and gives you half.
⟨incense⟩
[=KON-0776] König sniffs the packet. “Khan’s,” she says, and puts it in a drawer.
⟨phone card⟩
[=KON-0777] König turns the phone card over and doesn’t say anything. That night it’s on Caviar’s pillow.
⟨seeds⟩
[=KON-0778] König reads every packet, front and back. “Flora’s,” she says, and that’s the end of it.
⟨parts⟩
[=KON-0779] König weighs the servo in her palm. “For Flight.” You don’t argue.
⟨flowers⟩
[KON-0780] König holds the bouquet out at arm’s length. “What for.” They’re in the bin by morning.
⟨the newest gadget⟩
[=KON-0781] König looks at it, then at you. “What does it do.” You explain. She lets you finish. “No.”

## diary · Lüft’s diary (König)
⟨plays: written at the end of the turn, once each.⟩

⟨after you find the move in the book⟩
[=KON-0797] DIARY: Found the move. King in front of the pawn, face hers, one square between. S. drilled that into us on the study floor when I was six and I still sat there sweating over it like it was the Derby..! Z. said “Mother’s.” That’s all she said. I’m writing it down anyway.
⟨after she brings the study board back⟩
[=KON-0799] DIARY: Z. brought S.’s board back from the funeral in her hand luggage. The white king still has the chip in its crown from when I threw it at her. I was seven, she was cheating. She says she was winning. Hell, she probably was.
⟨after your knight move goes to Bavaria⟩
[=KON-0801] DIARY: Z. sent my knight move to the headmistress and put an E under it, small. My initial, going to Bavaria on a postcard. I don’t know why that’s the thing that got me today, but it is.

## voice · the inner voice (after König speaks)
⟨plays: the inner voice cuts in after one of König's lines in a story scene, at most once a scene.⟩

[=KON-0804] LINE: She got the house. You got the stairs.
[KON-0805] LINE: She’s only here because her mother told her to look after you. ⟨while Spießkönig is alive⟩
[=KON-0806] LINE: Say something. No, not that. You’ll say it wrong. ⟨self-worth under 30⟩
[=KON-0807] LINE: Every move you’ve got makes it worse. They gave the wrong sister that name.
