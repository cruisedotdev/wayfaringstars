# MOW · js/content/paths/eureka_luft/depth/manowar.js · Man O' War: invitations, her room, the boredom loop, the gossip, her bad G1, mail and diary

## Notes for the author
- Horses are myth here, so "König's pony" (MOW-0210) is now a wrestler she cried over when he lost his title. König watching wrestling comes from her profile. MOW-0211 reacts to that. The horsefly in MOW-0050 is a wasp now.
- "Sorry, who the fuck are you? Is she with someone?" isn't in manowar.js. It's STO-0118 (story.js:118), so nothing in this file had to be kept for it.
- ⟨CHANGE⟩ YOUR SISTER (luft.mow.eve.konig) needs bond 15+ and having met König, but MOW-0208 is about the Takarazuka, where König beat her by four lengths (luft.y1.fourlengths, turn 12). It can fire before that race. Suggest adding `{ seen: 'luft.y1.fourlengths' }` to its `when`.
- She says "Oh my goddesses" three times: MOW-0245, MOW-0296, and the mail MOW-0435 ("oh my GODDESSES"). She also gets the odd grand word wrong ("perspicuous" in MOW-0115, "founding father" in MOW-0043).
- Spelling: fringe → bangs in the text (the event id and the invite kind "fringe" stay as they are), grey → gray, centimetres → centimeters, judgement → judgment. MOW-0456 gives the February Stakes as 1,600 meters on dirt, and MOW-0458 has the macron in Tennō Shō.
- Glossed at first mention in narration: keitai (flip phone), purikura, shamisen, shogi, live house.
- New lines: Lüft talks back in most scenes. Three short speeches are added: Lüft's truth in THE EAR GIRL DRINKS, Lüft's "boring one" speech in OFF THE BOARD, and Man O' War's answer in THE DONE BOX. NOON gets one more mail.
- The girl who takes your seat in WE'RE KIND OF FULL is the first-year from Hokkaido with the cow (MOW-0196), and MOW-0292 kicks "the cow girl" off.
- MOW-0024, MOW-0027, MOW-0032 and MOW-0379 are code strings and are kept. The mow.bored mail's "hey" and "lol" aren't in the table and stay as they are.

### Reviewer
- MOW-0447b/c now both say "judgment" (American spelling, so the joke repeats the same word).

### Fix pass
- In the scenes you edited I only took out similes: the darkroom photo ("like you want to bite the finish line in half"), "like furniture" in TYPING, "filing it away" in LIKE A MONDAY, the get-well card in OFF THE BOARD, "like that's a selling point" in the loud invite, and "like a nature documentary" in her mail, which is now "like dead silent bro!!". The title LIKE A MONDAY is still a simile. I left it because the scene header matches it.
- Your other mail lines are in a scene you edited, so apart from that one line I didn't touch them. Outside your scenes she says "dude" and "bro" more, says "babe" less, and uses "flashy" twice (the ramen place, the "cool" speech in WE'RE KIND OF FULL).
- Bits I cut: Caviar naming the porcelain cats, the 3 a.m. photo of somebody else's shoes (now just "ok."), her mom's baby-teeth jar, and the "vending machine" line about König (now "said 'good race' and walked off").
- THE DONE BOX: when you say "You cut her out," she now answers ("She got boring! It happens."). When she says people just go somewhere else, Lüft says "That's worse, dude." and she backs off.
- The three SOMEWHERE LOUD variants now each start with "Man O' War takes you to…".

### Round three
- Lock lines that hang on self-worth stay in Lüft's voice, because self-worth is a hidden meter and a number would show it. The one money lock in LIKE A MONDAY now names the price: “It's ¥12,000. You don't have it.” If you'd rather every lock read like a requirement list, say so.
- Khan, in the recap where Man O' War starts a chant during her prayers: she out-shouts her, then tells her in detail what happens to heathens after they die. That's the only Khan line in this file.

## Code strings · not player text
⟨plays: never shown as text. MOW-0024 and MOW-0027 are the "newest:" item-id prefix, and MOW-0379 is a grade check ('G1'). They're in the table only because they're strings. MOW-0032 is the little chip shown when the "Something new" in your bag goes to her in THE EAR GIRL DRINKS; it matches the shop item's name.⟩

[=MOW-0024] newest:
[=MOW-0027] newest:
[=MOW-0032] − Something new
[=MOW-0379] G1

## luft.mow.inv.table · MIDDLE TABLE
⟨plays: when you accept Man O' War's dinner invitation (kind "table"). Which part plays: a win she hasn't heard about yet; else a bad finish (4th or worse) in the last three turns; else the usual. Afterwards she's caught up on your news.⟩
[=MOW-0039] TITLE: MIDDLE TABLE
[=MOW-0039b] SUB: Dinner
[MOW-0041] Man O’ War has saved you a seat at the middle table, the long one in the center of the cafeteria where she eats with her crowd. She makes the girl in it shuffle down one.
⟨if: you've won a race she hasn't heard about yet⟩
  [MOW-0043] manowar: SHE’S HERE! Okay, everybody shut up. This is the girl who won the {race}. I knew her before! I’m basically her founding father! Tell them, Bavaria.
  [NEW] player: Wow. Thanks, dude.
  [=MOW-0044] Eight faces turn to you at once. Somebody drops her chopsticks on a tray.
  [=MOW-0045] PROMPT: They’re waiting.
    [MOW-0046] CHOICE: Tell it straight: where you sat in the pack, when you went.
      ⟨check: CHA 300⟩
      ⟨pass · CHA +5, renown +20⟩
      [MOW-0047] You keep it short. When you get to the last 200 meters, the whole table goes quiet.
      [MOW-0047b] manowar: See? SEE? I told you she was interesting! I don’t pick boring people. It’s, like, a gift I have.
      ⟨fail · CHA +2⟩
      [=MOW-0048] You lose the thread at the far turn and say “and then I won” to fill the gap.
      [MOW-0048b] manowar: She’s modest. It’s a whole thing with her. It’s very European.
      [MOW-0048c] She tells the rest herself, standing up, and gets most of it wrong. Nobody minds.
    [=MOW-0049] CHOICE: Let her tell it.
      ⟨bond +3⟩
      [MOW-0050] Her version has a wasp in it, and a heckler you don’t remember.
      [=MOW-0050b] manowar: Right, Bavaria?
      [MOW-0050c] player: Uh. Right.
    [=MOW-0051] CHOICE: “Yeah. I was good.”
      ⟨needs self-worth 30 · bond +4, self-worth +1⟩
      [=MOW-0051b] LOCK: Good? You? Don’t.
      [MOW-0052] manowar: Oh, she KNOWS! Look at her! Look at that smug little European face, I love it!
      [=MOW-0052b] The table laughs, and for once you’re in on it.
⟨else, if: you finished 4th or worse in the last three turns⟩
  [MOW-0055] manowar: Okay. Nobody bring up the {race}. We are NOT talking about the {race}.
  [MOW-0056] Then she talks about it for ten minutes straight. In her version somebody bumped you twice on the far turn, and the stewards were paid off by a man in sunglasses.
  [=MOW-0057] player: None of that happened.
  [MOW-0058] manowar: It’s a better story my way, babe! Your way you just lose.
  ⟨choice⟩
    [=MOW-0060] CHOICE: Let her version stand.
      ⟨bond +2, stress −4⟩
    [=MOW-0061] CHOICE: Tell the table you just weren’t fast enough.
      ⟨needs self-worth 30 · WIL +4, she's interested again⟩
      [=MOW-0061b] LOCK: It’ll come out as “I’m shit.” Leave it.
      [MOW-0062] manowar: Huh. Honest! That’s new.
      [MOW-0062b] She actually looks interested in you.
⟨else⟩
  [MOW-0065] manowar: So? What’s new? Tell me something I don’t know. Anything! I’m dying here, Bavaria.
  [=MOW-0066] PROMPT: She’s waiting.
    [=MOW-0067] CHOICE: Tell her a Königsstätten secret.
      ⟨bond +4, rivalry König +2, she's interested again⟩
      [MOW-0068] You tell her the knights back home, the house’s senior racers, eat standing up so they never get comfortable. She tells the whole table before you’ve finished the sentence.
      [MOW-0068b] Across the cafeteria, your sister turns her head, slowly. Oh, shit.
    [=MOW-0069] CHOICE: Ask what’s new with her.
      ⟨check: INT 280⟩
      ⟨pass · bond +3, she's interested again⟩
      [MOW-0070] Right question. Fencing, this week. She talks for forty minutes, stabbing the air with a chopstick, and decides you’re a great listener.
      ⟨fail · she's a little more bored⟩
      [=MOW-0071] She tells you. You can’t think of one follow-up question.
      [NEW] player: Cool. Fencing.
      [MOW-0071b] manowar: Great talk, dude. Wow. I’m gonna go find somebody who says more than two words at a time.
    [=MOW-0072] CHOICE: Tell her the truth: nothing.
      ⟨she's a little more bored⟩
      [NEW] player: Nothing. I trained. I slept.
      [MOW-0073] manowar: Nothing? Wow. That’s so sad.
      [=MOW-0073b] She turns to the girl on her other side mid-sentence, and she doesn’t turn back.

## luft.mow.inv.out · SOMEWHERE LOUD
⟨plays: when you accept her invitation to go out (kind "out"), at most every 2 turns. One of three places at random.⟩
[=MOW-0081] TITLE: SOMEWHERE LOUD
⟨random, variant 1⟩
  [MOW-0084] Man O’ War takes you to a live house in Shimokitazawa, a basement club where bands play to forty people.
⟨random, variant 2⟩
  [MOW-0085] Man O’ War takes you to a club under a pachinko parlor in Roppongi. The bouncer knows her name, and she’s only been here once.
⟨random, variant 3⟩
  [MOW-0086] Man O’ War takes you to a rock bar in Koenji where the band plays in the front window, facing the street. She’s been twice and already calls it “my place.”
[=MOW-0088] You can feel the bass through your shoes from the street.
⟨if: hyperacusis⟩
  [=MOW-0089] !! Someone opens the door, and the kick drum hits you in the chest.
⟨if: you've won a race she hasn't heard about yet⟩
  [MOW-0090] manowar: This is for you, by the way! For the {race}! I told the guy on the door. He doesn’t care. I told him anyway!
[=MOW-0091] PROMPT: She’s already inside.
  [=MOW-0092] CHOICE: Go in and stand it.
    ⟨not deaf · bond +4, stress +8, adaptation +3⟩
    [MOW-0093] You last three songs against the back wall with your fingers jammed in your ears, and every snare hit still gets into your back teeth.
    [MOW-0093b] manowar: (at your shoulder, screaming, delighted) ISN’T IT AWFUL? I LOVE IT! I LOVE IT SO MUCH!
    [NEW] player: What?
  [=MOW-0095] CHOICE: Go in and stand by the speakers.
    ⟨deaf · bond +4, stress −2⟩
    [MOW-0096] You put your back flat against the speaker stack. The bass comes up through the floor into your knees and ribs, and it’s the first thing you’ve felt all week.
    [=MOW-0096b] manowar: (mouthing it, huge) ARE YOU INSANE?
    [=MOW-0096c] You nod.
  [=MOW-0097] CHOICE: Wait on the street.
    ⟨random, variant 1 · bond +2, stress −3⟩
      [MOW-0099] Twenty minutes later she comes out with two cans of melon soda from the machine by the door.
      [MOW-0099b] manowar: They were boring. The singer had a goatee! Let’s walk.
    ⟨random, variant 2 · she's a little more bored⟩
      [MOW-0100] An hour goes by. You mail her that you’re going home. She doesn’t reply until 3 a.m., and all it says is “ok.”
  [=MOW-0102] CHOICE: Get a drink first. Then it won’t matter.
    ⟨alcohol +8, stress −4, she starts to notice⟩
    [MOW-0103] Two beers at the bar, fast, one after the other. After that it’s only loud.
    [MOW-0103b] manowar: Look at you! Bavaria parties! Who knew? Nobody knew!
    [MOW-0103c] She tells everyone at the bar.
  [=MOW-0104] CHOICE: Tell her the noise hurts and you’re going home.
    ⟨hyperacusis, needs self-worth 30 · bond +6, stress −4, self-worth +1, she's interested again⟩
    [=MOW-0104b] LOCK: You’d rather bleed than be the boring one.
    [MOW-0105] manowar: Wait. Like it actually hurts? Like, physically?
    [=MOW-0105b] player: Physically.
    [MOW-0105c] She looks at the door, then at you, and it takes her a little longer to decide than you’d like.
    [MOW-0105d] manowar: Okay. Fine! There’s a ramen place by the station where the TV’s always on mute. It’s the least flashy place in Tokyo. You’ll love it. Come on.

## luft.mow.inv.darkroom · THE DARKROOM
⟨plays: once, the first time you accept her invitation to her new thing (kind "new") with her bond at 15+. Her interest resets.⟩
[=MOW-0112] TITLE: THE DARKROOM
[=MOW-0112b] SUB: The photography club, after hours
[MOW-0114] Man O’ War’s new thing is photography. She’s talked her way into the club darkroom after hours, past a second-year club president who looked about ready to cry, and talked you in right behind her.
[MOW-0115] manowar: It’s dark and nobody talks. And I thought, Bavaria would LOVE this! See? I pay attention. I’m very perspicuous. Nobody ever gives me credit.
[MOW-0116] Under the red safelight the only sound is the timer. It smells of vinegar from the trays, and it’s the quietest room you’ve been in since your grandparents’ house in Ibaraki.
[=MOW-0117] She lasts eleven minutes before she starts talking. She whispers it, at least.
[MOW-0118] manowar: (whispering) This one’s you. At the track. You didn’t see me. I was up a tree.
[MOW-0119] Your face comes up out of the white paper in the tray, mid-stride, jaw clenched, ears pinned flat. You didn’t know you looked like that.
[NEW] player: When did you take this?
[NEW] manowar: (whispering) Tuesday! You look AMAZING. Like you’d kill somebody for it..!
⟨choice⟩
  [=MOW-0121] CHOICE: Ask if you can keep it.
    ⟨bond +4, self-worth +1⟩
    [MOW-0122] manowar: Obviously! It’s yours. I’m kind of over photography anyway. It’s all chemicals and waiting.
  [=MOW-0123] CHOICE: Ask her to show you how.
    ⟨bond +3, INT +4, stress −6⟩
    [MOW-0124] She shows you for half an hour, gets bored, and leaves you the key. You stay until midnight in the red dark with nobody talking, and it’s the best night you’ve had at Tracen.

## luft.mow.inv.hobby · THE NEW THING
⟨plays: when you accept her invitation to her new thing (kind "new"), at most every 3 turns. One of four at random. Her interest resets.⟩
[=MOW-0131] TITLE: THE NEW THING
⟨random, variant 1⟩
  [MOW-0134] Bowling, in Ikebukuro. She bowls a strike and screams, bowls a gutter ball and screams louder, and by the sixth frame she’s decided bowling is “basically solved.”
  ⟨if: hyperacusis · stress +5, adaptation +2⟩
    [MOW-0134b] !! Twenty lanes of pins crash down at once, all over the building.
⟨random, variant 2 · INT +2⟩
  [MOW-0135] Tarot. She reads your cards on the floor of her room off the booklet that came in the box. You get the Tower, the Hermit and the Eight of Swords, which even you can tell is bad.
  [MOW-0135b] manowar: Okay, that’s bad. But like, in a hot way? Tragic is hot. Do you read those boylove stories down in Shinjuku book stores? The angst they have is suuuper sexy!
⟨random, variant 3 · STR +3⟩
  [MOW-0136] Roller skates, on the service road behind the track, after dark. She falls on her ass so many times you lose count, and every time she bounces up yelling that she’s a natural.
⟨random, variant 4 · INT +3, stress −4⟩
  [MOW-0137] A shogi set, Japanese chess, that she bought this morning. She doesn’t know how the pieces move. Neither do you. You make up rules together until two in the morning, and by the end the little gold general can fly.
⟨if: you've won a race she hasn't heard about yet⟩
  [MOW-0139] manowar: Oh! Also! The {race}! I totally forgot! Tell me the end. Slowly. Like slow motion.
  [MOW-0139b] You tell her the end, slowly, and she makes you tell it again, and the second time she does the commentary herself.
[=MOW-0140] By the end of the week she has a newer thing.

## luft.mow.inv.fringe · 10:52 P.M.
⟨plays: once, when you answer her 10:52 p.m. “emergency” mail.⟩
[=MOW-0146] TITLE: 10:52 P.M.
[MOW-0148] Man O’ War opens her door holding kitchen scissors. She’s cut her own bangs over the sink, and they slope down hard to the left.
[MOW-0149] manowar: Be honest. No. Don’t. Be honest..!
⟨choice⟩
  [=MOW-0151] CHOICE: “It’s crooked.”
    ⟨bond +4, rivalry +2⟩
    [MOW-0152] She screams into a pillow, a real scream, muffled down to nothing, and comes up laughing.
    [MOW-0152b] manowar: Fix it. You have steady hands. You’re German!
    [NEW] player: That’s not a thing.
    [NEW] manowar: It’s totally a thing! Fix it!
    [=MOW-0152c] You fix it. Now it’s crooked the other way, and shorter.
  [=MOW-0153] CHOICE: “It looks great.”
    ⟨a kind reply · bond +1, she's a little more bored⟩
    [=MOW-0154] manowar: Liar. You’re sweet. Liar.
  [=MOW-0155] CHOICE: “Everyone will have one by Friday.”
    ⟨check: CHA 260⟩
    ⟨pass · bond +5, she's interested again⟩
    [=MOW-0156] She looks in the mirror again, differently.
    [MOW-0156b] By Friday three girls at the middle table have crooked bangs.
    ⟨fail · bond +1⟩
    [MOW-0157] manowar: Ugh. Then I have to grow it out. That takes MONTHS!

## luft.mow.eve.box · THE DONE BOX
⟨plays: once, when you drop by her room in the evening with her bond at 20+.⟩

[=MOW-0166] TITLE: THE DONE BOX
[MOW-0168] Man O’ War’s room is full of things she quit halfway. There’s a fencing foil on the bed and a pair of roller skates under it.
[MOW-0169] By the door there’s a cardboard box with DONE on it in marker. The neck of a shamisen, the three-string Japanese lute, sticks out of the top with two strings left.
[MOW-0170] manowar: When I’m done with something it goes in there, and the box goes to the thrift store. It’s very healthy! My mom says it isn’t.
[MOW-0171] On top of the box there’s a purikura sticker, a little photo-booth sticker, of her and a girl from the middle table. Somebody’s cut the other girl out, neatly, along her outline.
⟨choice⟩
  [=MOW-0173] CHOICE: “Do people go in the box?”
    ⟨bond +3, INT +3⟩
    [=MOW-0174] manowar: Don’t be weird.
    [NEW] player: I’m not being weird. You cut her out.
    [NEW] manowar: She got boring! It happens. Okay? Anyway. Fencing.
    [MOW-0174b] She drops the sticker in her desk drawer, face down, and talks about fencing for the rest of the night.
  [=MOW-0175] CHOICE: Take the shamisen out of the box.
    ⟨bond +5, she's interested again⟩
    [MOW-0176] You’re terrible at it. She watches you be terrible for twenty minutes, wincing.
    [NEW] manowar: Stop. STOP! You’re murdering it. Give it here.
    [MOW-0176b] She tunes the two strings it has left and plays something that’s almost a song. Then she leans it up against her desk instead of putting it back.
    [NEW] manowar: It gets one more week. ONE. Don’t look at me like that.
  [=MOW-0177] CHOICE: Ask her to keep you out of the box.
    ⟨needs self-worth 30 · bond +6, self-worth +2⟩
    [=MOW-0177b] LOCK: Like you’re worth keeping. Please.
    [NEW] player: When you’re done with me. Don’t put me in there. Okay?
    [MOW-0178] manowar: Bavaria. You’re not a shamisen. People don’t go in the box! People just… go somewhere else. That’s totally different.
    [NEW] player: That’s worse, dude.
    [NEW] manowar: Okay, yeah, it sounded better in my head. But you’re not going anywhere, okay? You’re the only one here who tells me when I’m being an idiot. I need that! I’d be a total disaster.

## luft.mow.eve.phone · TYPING
⟨plays: when you drop by her room in the evening while she's getting bored of you and you've no news for her, at most every 4 turns.⟩
[=MOW-0186] TITLE: TYPING
[MOW-0188] Man O’ War types on her keitai, her flip phone, the whole time you’re there. Thumb, thumb, thumb.
⟨if: hyperacusis⟩
  [=MOW-0189] !! Her keitai beeps on every key she presses.
[MOW-0190] manowar: Mm-hm. Totally. Yeah. No, totally.
[NEW] player: I said I’m gonna shave my head.
[NEW] manowar: Mm-hm.
⟨choice⟩
  [=MOW-0192] CHOICE: Take the phone out of her hand.
    ⟨check: CHA 320⟩
    ⟨pass · bond +4, she's interested again⟩
    [MOW-0193] She stares at you with her mouth open. Then she laughs so hard she rolls off the bed and stays down there on the rug.
    [MOW-0193b] manowar: Okay. Okay, you have my attention. Ten minutes. Go.
    ⟨fail · rivalry +3, she's a little more bored⟩
    [=MOW-0194] manowar: Excuse me?
    [=MOW-0194b] She takes it back and types harder.
  [=MOW-0195] CHOICE: Ask who she’s mailing.
    ⟨stress +2⟩
    [MOW-0196] manowar: A first-year. She’s from Hokkaido! She has a cow. With a name!
    [MOW-0196b] You’ve never had a cow. You’ve never had anything worth mailing about, and you sit on the end of her bed.
  [=MOW-0197] CHOICE: Leave.
    ⟨she's a little more bored⟩
    [=MOW-0198] She waves without looking up.

## luft.mow.eve.konig · YOUR SISTER
⟨plays: once, when you drop by her room in the evening with her bond at 15+, once you've met König.⟩
[=MOW-0204] TITLE: YOUR SISTER
[=MOW-0206] manowar: Okay. Your sister. Go.
[=MOW-0207] player: Go where?
[MOW-0208] manowar: What’s she LIKE? She beat me by four lengths, said “good race” and walked off. She didn’t even look at me, Bavaria! I’ve been thinking about it for months. I think about it in the shower.
⟨choice⟩
  [MOW-0210] CHOICE: Tell her König cried for an hour when her favorite wrestler lost his title.
    ⟨Man O' War bond +6, König bond −4, rivalry König +4, she's interested again⟩
    [MOW-0211] manowar: SHUT UP. She watches WRESTLING? The big guys in the little shorts? Best day of my LIFE!
    [=MOW-0211b] By dinner the middle table knows. By breakfast, so does König.
  [=MOW-0212] CHOICE: Tell her König collects porcelain cats. She doesn’t.
    ⟨check: INT 280⟩
    ⟨pass · bond +4, rivalry König +2, she's interested again⟩
    [=MOW-0213] manowar: Porcelain. Cats.
    [MOW-0213b] Two weeks later somebody leaves a porcelain cat outside König’s door. Then another one.
    ⟨fail · she's a little more bored⟩
    [=MOW-0214] You hesitate a second too long.
    [MOW-0214b] manowar: You made that up! Boo. Booo.
  [=MOW-0215] CHOICE: “She’s exactly like that. All the way down.”
    ⟨König bond +2, she's a little more bored⟩
    [MOW-0216] manowar: That’s so boring. That can’t be true. Nobody’s like that all the way down.
    [=MOW-0216b] player: It isn’t.
    [=MOW-0216c] She waits. You don’t give her anything else.

## luft.mow.eve.monday · LIKE A MONDAY
⟨plays: when you drop by her room in the evening hungover, at most every 8 turns.⟩
[=MOW-0224] TITLE: LIKE A MONDAY
[=MOW-0226] Man O’ War looks at you one second longer than usual.
[MOW-0227] manowar: Rough night? You look like a rag.
⟨choice⟩
  [=MOW-0229] CHOICE: Blame Khan’s drum.
    ⟨check: CHA 250⟩
    ⟨pass⟩
    [MOW-0230] manowar: Ugh, the drum. Poor baby! I’d kill her. I’d literally kill her.
    [MOW-0230b] She buys it, and spends the rest of the evening telling you your roommate is a danger to public health.
    ⟨fail · she starts to notice⟩
    [MOW-0231] manowar: The drum. Sure. Totally.
    [MOW-0231b] She doesn’t push. But she’ll remember it, because she never forgets anything that might be interesting later.
  [=MOW-0232] CHOICE: Tell her the truth.
    ⟨bond +4, she starts to notice⟩
    [NEW] player: I drank.
    [=MOW-0233] manowar: Like a fun night or a bad night?
    [MOW-0233b] player: The normal kind.
    [MOW-0233c] She doesn’t laugh. She talks about fencing for an hour, and for once she doesn’t make you talk back, and you know it’s on purpose.

## luft.mow.gift.new · SOMETHING NEW
⟨plays: when you give her a gift she loves (the shop's “Something new”), at most every 3 turns. Her interest resets.⟩
[=MOW-0242] TITLE: SOMETHING NEW
[=MOW-0244] She has it out of your hands before you’ve finished holding it out.
[MOW-0245] manowar: Oh my GODDESSES. Where did you even… Nobody has this yet. NOBODY! Not even the girls in Shibuya, and they have everything! Good shit, Bavaria! Love you, totes.
[MOW-0246] The whole corridor has seen it before she remembers to say thank you, so she says it twice, loud, and hugs you hard enough that your back pops.

## luft.mow.gift.repeat · AGAIN
⟨plays: when you give her something you've given her before, at most every 2 turns. She gets a little more bored.⟩

[=MOW-0252] TITLE: AGAIN
[=MOW-0254] manowar: I have this.
[MOW-0255] player: Oh. Shit.
[MOW-0256] manowar: You literally already gave me this. Do you even remember what you give people?
[=MOW-0257] It goes in the box by her door without being unwrapped.

## luft.mow.drop · WE'RE KIND OF FULL
⟨plays: at the start of a turn during the Program, once she's been bored by you three times with no news in between, after VOLUME (story.js). At most every 8 turns. She drops you: bond −12, stress +5. A graded win brings her back.⟩

[=MOW-0266] TITLE: WE’RE KIND OF FULL
[=MOW-0266b] SUB: The cafeteria · lunch
[MOW-0268] Your seat at the middle table has a first-year from Hokkaido in it. She’s dyed a green streak into her hair, the way Man O’ War wore hers that first spring.
[=MOW-0269] Man O’ War sees you with your tray. She gives you the smile she gives waiters.
[=MOW-0270] manowar: Oh, hey, Bavaria! We’re kind of full today.
[=MOW-0271] Seven girls look down at their food at exactly the same moment.
⟨choice⟩
  [=MOW-0273] CHOICE: Find a seat by the window.
    ⟨stress +3⟩
    [MOW-0274] The window table is quiet. It’s what you wanted when you got here, and you eat your whole lunch with one ear turned toward the middle of the room.
  [=MOW-0275] CHOICE: Ask her what you did.
    ⟨needs self-worth 30 · WIL +4⟩
    [=MOW-0275b] LOCK: Walk over there, in front of all of them? No.
    [NEW] player: What did I do?
    [MOW-0276] manowar: Do? Nothing, dude. That’s kind of the thing. You come to lunch and eat your rice and say “cool,” every day! Same rice, same “cool.” It’s not flashy. I can’t do same. I’ll literally die.
    [=MOW-0276b] manowar: Win something. I’ll hear about it.
  [=MOW-0277] CHOICE: “Fuck your table.”
    ⟨rivalry +8⟩
    [=MOW-0278] A first-year gasps. Man O’ War doesn’t.
    [MOW-0278b] For a second she looks interested again. Then she turns back to the girl from Hokkaido.

## luft.mow.back.g1 · INTERESTING
⟨plays: after you win a G1 while she's dropped you, if she's around (through 2004). She takes you back: bond +6.⟩
[=MOW-0287] TITLE: INTERESTING
[=MOW-0289] You’re still in your silks when somebody shoves through the crowd at the rail and grabs both your hands.
[MOW-0290] manowar: THAT WAS INSANE! Did you SEE yourself? Did you see your FACE?
⟨if: hyperacusis⟩
  [MOW-0291] !! She yells it ten centimeters from your ear.
[MOW-0292] manowar: Lunch. Tomorrow. My table. I’m kicking the cow girl off, that.. uhh. The one in your seat!
⟨choice⟩
  [=MOW-0294] CHOICE: Say yes.
    ⟨bond +4⟩
  [=MOW-0295] CHOICE: Make her ask twice.
    ⟨needs self-worth 30 · bond +4, rivalry +4, self-worth +1⟩
    [=MOW-0295b] LOCK: Just say yes before she changes her mind.
    [NEW] player: Ask nicely.
    [MOW-0296] manowar: …Please? Oh my goddesses. PLEASE, okay? I said please! I never say please! Are you happy?
    [=MOW-0296b] player: Yes.
  [=MOW-0297] CHOICE: “Find someone else interesting.”
    ⟨rivalry +6⟩
    [MOW-0298] manowar: Ooh. That’s SO interesting. See? You’re doing it right now! Lunch.

## luft.mow.back.late · NOON
⟨plays: at the start of the turn after a graded win, during the Program, if she's dropped you and no race scene already brought her back. She takes you back: bond +5.⟩
[=MOW-0307] TITLE: NOON
[MOW-0309] Your keitai, your flip phone, buzzes at breakfast.
[=MOW-0310] ~ “ok so i watched the {race}”
[MOW-0311] ~ “i was going to be cool about it. buuuut”
[NEW] ~ “you looked FLASHY ASF!!! sick SHIT!!”
[MOW-0312] ~ “meet with me again. :) MOW”

## luft.mow.stale · SECONDHAND
⟨plays: sometimes (40%), when your last win is more than four turns old and you never told her about it, through 2004. She gets a little more bored.⟩
[=MOW-0320] TITLE: SECONDHAND
[=MOW-0322] Your keitai buzzes. Man O’ War, at 1 a.m.
[=MOW-0323] ~ “so CAVIAR told me about the {race}. caviar!! like two months later”
[=MOW-0324] ~ “you didn’t even tell me”
[MOW-0325] ~ “whatever. congrats or whatever :(”

## luft.mow.gossip · THE EAR GIRL DRINKS
⟨plays: at the start of a turn during the Program, once she's seen enough to suspect you drink (her suspicion 2+), at most every 10 turns. Afterwards her suspicion resets and the count of times she's spread it goes up.⟩
[=MOW-0334] TITLE: THE EAR GIRL DRINKS
[=MOW-0334b] SUB: The cafeteria
[MOW-0336] Two first-years stop talking when you put your tray down. One of them mouths something to the other behind her hand.
⟨if: deaf (Silence)⟩
  [MOW-0338] You can’t hear a word of it anymore. “Drinks” is an easy word to read off a mouth, though.
⟨else⟩
  [MOW-0340] Since the stairs you can hear a whisper across a room whether you want to or not, and you really don’t want to now.
  [=MOW-0341] ~ “...the ear girl. Man O’ War says she drinks. Like, drinks drinks. Every night.”
[MOW-0343] At the middle table, Man O’ War is holding an imaginary can in both hands, very carefully, close to her chest, the way you hold one. The whole table is crying laughing.
[=MOW-0344] PROMPT: What do you do?
  [=MOW-0345] CHOICE: Walk over and tell her to drop it.
    ⟨check: CHA 320⟩
    [NEW] player: Drop it. I mean it.
    ⟨pass · standing −1⟩
    [MOW-0346] manowar: Whoa. Okay! Okay. Jeez.
    [=MOW-0346b] She turns to the table. “I’m joking. She drinks milk. She grew up on a farm.”
    [=MOW-0346c] By dinner the story is that you grew up on a farm.
    ⟨fail · standing −3, stress +4, rivalry +4⟩
    [MOW-0347] manowar: Bro. It’s not a secret if the whole bar saw you.
    [MOW-0347b] The table laughs again. At you, this time, to your face, and your ears go hot right up to the tips.
  [=MOW-0348] CHOICE: Give her the new thing in your bag and ask her to drop it.
    ⟨only if you're carrying a “Something new” · it goes to her; bond +4, standing −1, she's interested again⟩
    [MOW-0349] manowar: Is this a BRIBE? Holy shit. I love bribes! Nobody ever bribes me!
    [MOW-0349b] By dinner the whole table is talking about the new thing, and not about you.
  [=MOW-0350] CHOICE: Take her somewhere new, your treat, and ask her to drop it.
    ⟨needs ¥12,000 · costs ¥12,000; bond +3, standing −1, she's interested again⟩
    [MOW-0350b] LOCK: It’s ¥12,000. You don’t have it.
    [MOW-0351] You take her to the new tapioca place in Harajuku, sweet milk tea with big chewy pearls in the bottom, before anyone else at Tracen has found it.
    [=MOW-0351b] She talks about it for a week. She doesn’t talk about you.
  [=MOW-0352] CHOICE: Tell her it was a one-off. A bet with Khan.
    ⟨if: you've lied to her before · standing −4, stress +4, bond −3⟩
      [=MOW-0354] manowar: That’s what you said last time, babe.
      [MOW-0355] She doesn’t lower her voice, and the next three tables turn around.
    ⟨else · counts as lying to her · standing −1, rivalry Khan +2⟩
      [MOW-0358] You tell her you lost a bet with Khan, and you hate beer, and Khan made you drink it anyway, as a penance, for the goddesses.
      [MOW-0359] manowar: No WAY. Your ROOMMATE? The praying one?
      [MOW-0360] By dinner the story is about Khan, and for a week first-years keep offering her beer in the corridor.
  [=MOW-0363] CHOICE: Let it go.
    ⟨standing −3, stress +3, self-worth −1⟩
    [=MOW-0364] You eat your rice. They watch you eat your rice.
  [=MOW-0365] CHOICE: Tell her the truth: it’s the only thing that turns the noise down.
    ⟨needs self-worth 30 · bond +5, standing −1, self-worth +1⟩
    [=MOW-0365b] LOCK: You’d rather they think you’re a drunk than know why.
    [NEW] player: It’s the only thing that turns it down. The noise. Everything here is so loud, all day, the trays and the doors and you. Two cans and it goes quiet for a few hours. That’s the big secret. Go on, do the impression again.
    [=MOW-0366] Man O’ War puts the imaginary can down.
    [=MOW-0366b] manowar: ...Oh.
    [MOW-0366c] manowar: Okay. I didn’t… Shit. Okay.
    [MOW-0366d] She drops it. A week later one of her girls tries the impression at dinner, and by dessert that girl isn’t one of her girls anymore.

## luft.mow.crisis · OFF THE BOARD
⟨plays: Man O' War's own bad turn. She finishes off the board in a G1 during the Program (6th or worse; from 2003, 4th or worse). If her bond is 35+ and she hasn't dropped you, this is queued; otherwise NAIL SCISSORS plays the next turn. Afterwards she's interested again and her stress drops.⟩
[=MOW-0375] TITLE: OFF THE BOARD
[=MOW-0375b] SUB: The dirt track, after dark
⟨the first line is built in code from her last G1 result; MOW-0380 is the fallback, MOW-0383 the usual, and ${photo} is one of the two lines under it⟩
[MOW-0380] Man O’ War finished off the board in a G1, nowhere near the top three. It’s on page six of the racing paper.
[MOW-0383] Man O’ War finished ${r.place}th in the ${r.race}, off the board, nowhere near the top three. It’s on page six of the racing paper, ${photo}.
  [=MOW-0382] under a photo of you
  [=MOW-0382b] under a photo of somebody else
[=MOW-0385] The middle table is full at dinner, and she isn’t at it. They’re talking about her in a voice she wouldn’t like.
[MOW-0386] You find her on the dirt track after dark, running the back straight alone. No stopwatch, nobody on the rail, just her feet in the dirt, over and over.
[=MOW-0387] manowar: Don’t. I know. I watched it back.
[MOW-0388] manowar: You know what they said at the table? “She’s kind of over.” Like a… dumb song you listen to too much! Like I’m a fucking SONG! Shit!
[MOW-0389] manowar: And they’re right! That’s what I do. I drop people when they get boring. I’ve dropped, like, twenty girls since I got here. So what happens when it’s me? Man, I really don’t want it to be me! I’m so explosive and flashy! They can’t do that to me.
[NEW] player: You’ve got dirt all over your face, dude.
[NEW] manowar: I fell! I fell on the back straight like a baby, and nobody was even here to see it! Fuck, man! It wasn’t flashy at all.
[=MOW-0390] PROMPT: She’s waiting for you to say something interesting.
  [MOW-0391] CHOICE: Tell her the race was boring, but that she isn’t.
    ⟨check: CHA 300⟩
    ⟨pass · bond +6, her mood +2⟩
    [MOW-0392] She laughs, wetly, and wipes her whole face on her sleeve.
    [MOW-0392b] manowar: That’s so mean. Say it again. Say it slower.
    ⟨fail · bond +2⟩
    [MOW-0393] It comes out stiff and fake.
    [=MOW-0393b] manowar: Yeah. Thanks.
  [=MOW-0394] CHOICE: Run the back straight with her. Don’t talk.
    ⟨bond +5, STA +3, her stress −15⟩
    [MOW-0395] Four laps. She tries to talk on the second and gives up. On the third she’s crying, wiping her face with her wrist without slowing down. There’s mascara dripping down her cheeks.
    [MOW-0395b] On the fourth she beats you by a length, throws both arms up at the empty stands, then lies flat in the dirt, laughing.
  [=MOW-0396] CHOICE: Tell her you’ve been the boring one your whole life, and you’re still here.
    ⟨needs self-worth 30 · bond +8, self-worth +2, her mood +2⟩
    [=MOW-0396b] LOCK: You? Proof of what?
    [NEW] player: I’ve been the boring one my whole life, dude. At home I was the quiet sister. Then I was the girl who fell down the stairs. Here I’m the ear girl. Nobody saved me a seat till you did, jackass. You’re the bigshot, not me.
    [MOW-0397] She stops wiping her face and just looks at you.
    [MOW-0397b] manowar: That’s the saddest thing anyone’s ever said to me. Not really, but. You know.
    [MOW-0397c] manowar: You’re really miserable, girl. But thanks, it helps.
[MOW-0399] At lunch the next day she’s back at the middle table, louder than ever, pointing at your free seat with her chopsticks until you sit.

## luft.mow.crisis.missed · NAIL SCISSORS
⟨plays: the turn after her bad G1, if you weren't close enough to get OFF THE BOARD.⟩

[=MOW-0405] TITLE: NAIL SCISSORS
⟨if: deaf (Silence)⟩
  [MOW-0408] You find out a week late. People stopped lowering their voices around you once you went deaf, and somewhere along the way they stopped telling you things, too.
⟨else⟩
  [MOW-0409] You hear about it at the window table, from two first-years who don’t know you can hear them.
[MOW-0410] Man O’ War finished off the board in a G1, nowhere near the top three. She hasn’t been to the middle table since. Somebody saw her in the second-floor bathroom, cutting her hair short with nail scissors.
[MOW-0411] On Monday she’s back, laughing louder than anyone, with her hair chopped up above her ears. Half the faces around her are new.
[MOW-0412] ~ She didn’t mail you. You didn’t mail her either, and you should have, and you know it.

## castLife.manowar.invites · what Man O' War asks you to do tonight
⟨plays: at the start of a turn, when she decides she wants you tonight. Accepting plays the matching scene: table → MIDDLE TABLE, out → SOMEWHERE LOUD, new → THE DARKROOM or THE NEW THING, fringe → 10:52 P.M.⟩
[MOW-0424] INVITE: Man O’ War waves you over at dinner with both arms over her head, the whole cafeteria watching. Your tray’s already at the middle table.
⟨table · Program⟩
[MOW-0425] INVITE: A mail from Man O’ War: “middle table tonight. i need someone who doesn’t laugh at everything. PLS!!”
⟨table · Program⟩
[MOW-0426] INVITE: A mail from Man O’ War: “you’re telling everyone about the {race} and you’re doing it properly this time!!”
⟨table · Program, you've news⟩
[MOW-0427] INVITE: Man O’ War stands on a bench in the cafeteria and points at you. That’s… all. It’s an invitation, apparently.
⟨table · Program, you've news⟩
[MOW-0428] INVITE: Man O’ War leans into your doorway in a leather jacket with the tag still on. She wants you out tonight. Somewhere loud, she says.
⟨out⟩
[MOW-0429] INVITE: A mail from Man O’ War: “we are CELEBRATING. tonight. 9. wear something not gray!!”
⟨out · you've news⟩
[MOW-0430] INVITE: Man O’ War has a new thing, and she needs a witness. Why is that you..? No clue.
⟨new⟩
[MOW-0431] INVITE: A note under your door in purple gel pen: “Hi. Hangout with me. Thanks. MOW”
⟨new⟩
[MOW-0432] INVITE: A mail from Man O’ War at 10:52 p.m.: “emergency. bring scissors Pls”
⟨fringe · once⟩

## castLife.manowar.mail · Man O' War's keitai mail
⟨plays: mail from her keitai at the start of a turn. Lines under one note are separate messages sent in a row. She shouts in capitals and signs MOW. All stop once she's dropped you, except the last one.⟩
⟨three messages⟩
[MOW-0435] MAIL: hey bro
[MOW-0435b] MAIL: cavi got asked for an autograph in the bath house
[MOW-0435c] MAIL: she hid in the cold plunge for ten minutes!! she’s fine. she’s blue but dat girl asking was freaaaky!!
⟨three messages⟩
[=MOW-0436] MAIL: your sister walked into the cafeteria and my whole table stopped talking
[MOW-0436b] MAIL: like dead silent bro!!
[=MOW-0436c] MAIL: is she that tall on purpose
⟨three messages⟩
[=MOW-0437] MAIL: flight told a first year her stride was “aerodynamically embarrassing”
[MOW-0437b] MAIL: she’s kind of cringey lowk flight’s weird
[MOW-0437c] MAIL: i think i love flight would we be a good couple
⟨three messages⟩
[=MOW-0438] MAIL: new thing: calligraphy
[=MOW-0438b] MAIL: i wrote your name!!
[MOW-0438c] MAIL: it looks like my ass but its ok!!
⟨three messages · you've met Khan⟩
[MOW-0439] MAIL: your roommate prayed at the vending machine for like ten minutes dude
[=MOW-0439b] MAIL: it was out of order
[MOW-0439c] MAIL: and its still out of order dude she’s ass at this
⟨three messages · once⟩
[MOW-0440] MAIL: Hi
[MOW-0440b] MAIL: nobody sat at my table. This. Sucks Butt
[MOW-0440c] MAIL: I hate it in this academy
[MOW-0441] MAIL: found a better crêpe stand than the new one. the new one is overrrr. tell everyone!!
⟨three messages · you've met Flora, through 2003⟩
[MOW-0442] MAIL: asked flora for a perfume nobody else has for like trends n stuff
[MOW-0442b] MAIL: she was like “that’s every perfume, sweetheart”
[MOW-0442c] MAIL: sweetheart more like . Buttheart
⟨three messages · you've news⟩
[=MOW-0443] MAIL: everyone at my table is talking about you!!
[MOW-0443b] MAIL: like not in a bad way
[MOW-0443c] MAIL: like in a hot racer that looks nonchalant way
⟨three messages · you've news, and the win is recent⟩
[=MOW-0444] MAIL: the {race}!!!!
[MOW-0444b] MAIL: i watched it in the common room and screamed and khan screamed back she’s like a dog Omg
[MOW-0444c] MAIL: put this ho on a leash
⟨three messages · you've won a G1⟩
[=MOW-0445] MAIL: people keep asking me what you’re like
[MOW-0445b] MAIL: i say mean
[MOW-0445c] MAIL: ur mean
⟨“hey”, this, then “lol” · she's getting bored of you, no news⟩
[=MOW-0446] MAIL: are you doing anything this weekend or is it the track again
⟨three messages · she suspects you drink⟩
[=MOW-0447] MAIL: saw you coming out of that bar in fuchu
[MOW-0447b] MAIL: no judgment!!
[MOW-0447c] MAIL: ur choices ig
⟨three messages · she just won a race⟩
[=MOW-0448] MAIL: I WON
[=MOW-0448b] MAIL: tell me you saw. tell me you SAW
[MOW-0448c] MAIL: or heard lol
⟨only after she's dropped you⟩
[=MOW-0449] MAIL: sorry wrong person!!

## castLife.manowar.goals · what she's after this month
⟨plays: in the monthly recap and when you peek at what she's up to. One that matches is picked.⟩
[=MOW-0452] GOAL: Get the whole cafeteria doing something she started.
[MOW-0453] GOAL: Beat König at anything.
[=MOW-0454] GOAL: Find a hobby that lasts longer than a week.
[=MOW-0455] GOAL: Someone new for the middle table.
[MOW-0456] GOAL: The February Stakes. 1,600 meters on dirt, her kind of race.
⟨Jan–Feb 2003⟩
[=MOW-0457] GOAL: The Yasuda Kinen.
⟨May–Jun 2003–04⟩
[MOW-0458] GOAL: The Tennō Shō in autumn, in front of the biggest crowd of the year.
⟨Oct–Nov 2003–04⟩
[=MOW-0459] GOAL: The Japan Cup Dirt, by more than four lengths.
⟨Nov 2002–03⟩
[=MOW-0460] GOAL: Be seen laughing.
⟨her mood is low⟩
[=MOW-0461] GOAL: Someone more interesting than the last one.
⟨she's dropped you⟩

## castLife.manowar.lines · what she did with her own turn
⟨plays: one-line recaps of the living cast's turns. {a} is Man O' War, {b} is whoever she spent it with.⟩

### with Caviar
[MOW-0466] {a} spent a week trying to teach {b} to wave at cameras. {b} hid behind a pillar.
[=MOW-0467] {a} dragged {b} into a purikura booth. {b} has her eyes shut in every frame.
### with König
[MOW-0470] {a} challenged {b} to an arm-wrestle at the middle table. {b} looked at her hand until she gave up.
[MOW-0471] {a} sat at {b}’s table without asking. {b} kept eating and didn’t say a word for twenty minutes.
### with Flight
[MOW-0474] {a} and {b} got into a shouting match about planes in the corridor.
[=MOW-0475] {a} paid {b} to build her a remote-control car. She was bored of it before the paint dried.
### with Khan
[MOW-0478] {a} tried to start a chant during {b}’s prayers. {b} out-shouted her, then told her, in detail, what happens to heathens after they die.
[=MOW-0479] {a} dropped {b} from the middle table. {b} didn’t notice for a week.
### with Flora
[=MOW-0481] {a} asked {b} for a perfume nobody else has. {b} is still working on it.
### with anyone else
[MOW-0483] {a} brought someone new to the middle table.
[MOW-0484] {a} stopped talking to a girl at her table. Nobody knows why.
### training, resting, out
[=MOW-0487] {a} ran sprints with half her table watching.
[=MOW-0487b] {a} trained on the dirt until dark, shouting at herself.
[=MOW-0488] {a} spent a day in bed with a new magazine, and the next day with a newer one.
[=MOW-0489] {a} found a new crêpe stand in Harajuku. She already hates it.
[=MOW-0489b] {a} took six girls bowling in Ikebukuro and got banned from lane nine.

## giftLines.manowar · when you give her something
⟨plays: one line when you give her a gift, by how much she likes it. {who} is her name. She has no item lines, on purpose, so repeats always read as repeats.⟩

⟨she loves it⟩
[=MOW-0499] {who} holds it up to the light. “Nobody has this yet. NOBODY.” She shows the whole table before she remembers to say thank you.
[MOW-0500] {who} turns it over twice and gasps. By lunch three girls want to know where you got it.
⟨she likes it⟩
[=MOW-0503] {who} says “cute!” and means it for about a day.
[=MOW-0504] {who} puts it on her desk, next to six other cute things.
⟨she doesn't care either way⟩
[=MOW-0506] {who} says “aw, thanks, babe,” already looking at something else.
⟨she dislikes it⟩
[MOW-0508] {who} holds it at arm’s length. “This is a grandma present, dude.”
[=MOW-0509] {who} says thank you in the voice she uses for teachers.
⟨you've given her this before⟩
[=MOW-0512] {who} turns it over. “I have this. You gave me this.” She leaves it on the table when she goes.
[MOW-0513] {who} looks at it, then at you, for a while. “Again? Babe.”

## chatter.manowar · idle lines (Socialize and evening visits)
⟨plays: one line at random when you spend time with her. Lines with a condition are preferred when they match.⟩

[MOW-0520] Man O’ War teaches you a handshake with eleven steps. A week later she’s made up a new one.
[=MOW-0521] At lunch, Man O’ War rates everyone who walks in out of ten. Your sister gets “a one, but a scary one.”
[MOW-0522] Man O’ War is into palm reading this week. She says you’ll meet a tall stranger, and laughs for a long time.
[MOW-0523] LINE: Man O’ War stands on a chair at the middle table and makes everyone clap for your {race}. Your ears pin flat, and your whole face goes red.
⟨you won in the last two turns⟩
[=MOW-0524] LINE: Man O’ War has cut your result out of the racing paper and taped it inside her locker, between a sumo wrestler and a boy band.
⟨you won in the last two turns⟩
[=MOW-0525] LINE: Man O’ War asks how the race went. You tell her. She’s watching the door before you finish.
⟨you finished 4th or worse in the last two turns⟩
[=MOW-0526] LINE: Man O’ War introduces you to some first-years as “my friend who wins things.” You’ve never heard her call anyone a friend.
⟨3+ graded wins⟩
[=MOW-0527] LINE: Man O’ War yawns while you’re talking. She doesn’t cover it.
⟨she's getting bored of you⟩
[=MOW-0528] LINE: Man O’ War keeps your seat at the middle table even on days you don’t come. A first-year tries to sit in it once.
⟨you helped her through her bad G1⟩
[=MOW-0529] LINE: Man O’ War pushes a glass of water across the table at lunch without a word. Then she tells a story about a girl back home who “partied.”
⟨she suspects you drink⟩

## crises · her bad turn
⟨plays: the crisis entry (mow_loss) has no text of its own; it queues OFF THE BOARD or NAIL SCISSORS above.⟩

## diary · Lüft's diary about her
⟨plays: one entry at the end of a turn when it matches.⟩

⟨while she's dropped you · one of two, every 60 turns at most⟩
[=MOW-0548] DIARY: Man O’ War gave my seat to a girl from Hokkaido who has a cow. I didn’t even like the seat. I keep thinking about the seat.
[=MOW-0548b] DIARY: Window table again. Nobody asked me a single thing all lunch. I used to pray for that.
⟨once, after she's spread it that you drink⟩
[=MOW-0549] DIARY: Half of Tracen thinks I drink now. Which, fine, I do, but they got it from Man O’ War holding an invisible can in both hands at the middle table, and the worst part is it was a good impression. That’s exactly how I hold it.
⟨once, after THE DONE BOX⟩
[=MOW-0550] DIARY: Man O’ War keeps a box by her door for things she’s done with, and on top there’s a purikura sticker with some girl cut out of it, neatly, with scissors. I don’t want to go in the box. That’s a stupid thing to write down. I don’t want to go in the box.

## voice · the inner voice
⟨plays: cuts in after one of her lines in a story scene, at most once a scene.⟩

[=MOW-0554] LINE: She’s already looking at the door.
⟨self-worth under 30⟩
[=MOW-0555] LINE: Say something interesting. Quickly.
