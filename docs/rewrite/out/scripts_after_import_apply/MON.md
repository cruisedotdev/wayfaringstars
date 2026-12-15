# MON · js/content/paths/eureka_luft/depth/money.js · Money: letters and calls home, the Program's cut and rent, the drunk photo, debt, bets, the papers, the shop upgrades

## Notes for the author
- Scope: all of money.js. No scenes cut, none added, no mechanics changed. Two lines cut: MON-0191b (a button after a letter) and MON-0388 (the lease repeating the ¥90,000 the line before already says). Effects in ⟨ ⟩ are copied from the code where they matter for a choice.
- There are no part-time job scenes in this file. The only job is the Ibaraki fish market from the prologue (coping: market), and old Sakuma only shows up in one letter. So that letter now has a [NEW] memory of the market: the tin roof at four in the morning, sardines on ice, and Sakuma's catchphrase, “Nobody buys a whisper!” (my invention; swap it if you had one). A real job system would need new mechanics, so I left that alone.
- “⟨if: Khan lives with you⟩” is the ROOMMATE check: she's your roommate (Room 214, the Fuchū flat or Bavaria) and still speaking to you.
- Endings: lots of scenes ended on a wry button (“Raft.”, “Brackets. You'll take brackets.”, “They spelled your name wrong.”, “You have no idea how.”, “He has never done a crossword in his life.”, “With honey.”, “You find you don't mind the radiator.” and its two copies). They now end on somebody's line, a plain feeling, or something practical. In the debt statement and the losing tickets, Khan says out loud what's bothering her, and asks for the real number.
- The grandparents stay short and practical. Where the old text let a gesture carry the moment (the brush line, the red pencil, the ozōni “for three”, König's one-word mails), a narration line now says plainly what Lüft feels. The worried letter and the bailout letter each get one more sentence of your grandmother saying it outright.
- Horses and horse racing: “the vet” in Hisame's list is now “the physio”, and “the weighing room / the scales” are the changing rooms. (The New Year card’s zodiac animal is settled: Umamusume, see Round three.)
- Era details: the phone card and green payphone, the keitai screen as a night-light, a konbini ATM, the alien registration card (really what Japan called a foreigner's ID until 2012), the loan shark's “the men in the papers charge ten every ten days” (the illegal lenders in the 2003 papers really did), a gossip weekly for three hundred yen. The tipster's British betting-exchange lingo (“lay her at the start”) is gone, since nobody in Japan bets mid-race; he talks about an exacta instead (Japan started selling those in 2002; the trifecta came in 2004). Furlongs are 200 meters now.
- Glosses at first mention: hiragana, katakana, hoshi-imo, natto, the portable shrine, nengajō, ozōni, Obaa-chan, Baa-san, phone card, key money, Shūkan Raiden (invented: a gossip weekly), pachinko, the off-track betting hall, throwing a race, kōban, kyōkatsu, the form guide, sectional times, garasu no mimi, “the old Königsstätten way” (the Gaze, the Pace and the Form), a shoemaker's last, the Institute (once, in the bursar's letter).
- Gambling and debt should read ugly, not exciting: the tin of losing tickets you stop counting before the bottom, the lender who says half the floor is his, the “uncle” who brings up your grandparents' street, the clerk who pays an underage runner anyway, the receipt after the thrown race.
- Small invented details, strike any: Sakuma's catchphrase, grandfather taking a corner of the portable shrine, “Half of them are mine”, Khan's thank-you letter in Mongolian.
- No new named NPCs. Sakuma, Mrs. Aoki, Mr. Ishida, the Endōs, the Watanabes, Mrs. Kanda and her nephew, and Fenomeno were all in the source. Dr. Ono is called “your audiologist” for players who haven't met her.

### Fix pass
- OFFERINGS is now LOSING TICKETS: Khan sees your losing tickets when you empty your pockets. No taping, no incense. Same choices and effects.
- Other staged bits replaced with plain ones: the photographer just waits outside with an envelope (no chain-smoking, no ring of butts, and the smoke alarm is gone); Khan reads the debt statement instead of folding it into a crane; Khan throws page nine out instead of burning it with prayers; Man O' War offers the editor an interview instead of dyeing her hair green.
- The Tuesday columnist is just “a retired trainer” now. The “Old Rail” pen name is gone.
- GRAY FOAM: the hand-drum test (MON-0895) and the dragon line are cut. Khan ends on “I'm on this side of them!”
- New lines for flow: Lüft says “What?” in A FAVOR and “It's crooked, dude.” in THE RESULTS PAGE. The landlady's nephew now asks how big your room is instead of staring at the ceiling.

### Reviewer
- MON-0458: the smoke alarm “puts you on the tiles with your hands over your ears” isn't gated on hyperacusis, so it also plays after Silence or full adaptation. Gate it or soften it. (Fix pass: the smoke alarm is gone.)

### Round three
- Khan is darker in every scene she’s in, mostly in passing: she’ll bleed on the shelf for your grandfather’s knees, says heathens eat natto forever in the lowest hell, wants the photographer “bloodlet for sacrifice”, wishes the debt collectors’ fingers would rot off, bleeds a drop per losing ticket or promises a week without food, puts her blood under the tape on your first result, skips supper for your next race, prays the Glass Ears writer breaks his jaw, burns a braid of her hair for the front page, and offers to bite her tongue bloody if she forgets to pray quietly. Strike any that are too much.
- Three LOCK lines on visible requirements now say the requirement: MON-0453b “Needs ¥150,000.”, MON-0503b “Needs ¥200,000.”, MON-0482b “Needs Bond: Man O’ War 30+.” The Self-worth locks (MON-0049b, 0268b, 0341b) stay in Lüft’s voice, because that meter is hidden.
- A PARCEL gets two new lines so Lüft reacts: “Dude.” / “What? Old knees need it. Can I have another?”
- The New Year card (MON-0164) was changed by the coordinator to Umamusume; I left it alone and trimmed my old note that said a cartoon horse was fine.

## yen · how money amounts print (code)
⟨plays: not a scene. The code helper that prints amounts like ¥150,000 in the bailout letter. Leave it alone.⟩

[=MON-0032] ¥${Math.round(n).toLocaleString('en-US')}

## luft.money.home.first · A LETTER FROM IBARAKI
⟨plays: the first letter back from Ibaraki, a couple of turns after you first send money home. Once, no title card.⟩

[=MON-0042] TITLE: A LETTER FROM IBARAKI
[=MON-0042b] SUB: Your grandmother’s hand
[MON-0044] The envelope says “Eureka-san” in pencil, pressed so hard you can feel the letters through the back.
[MON-0045] Your grandmother writes it all in hiragana, the simple alphabet small children learn first, because she doesn’t know how much you can read. You can read all of it, and it makes your throat go tight anyway.
[=MON-0046] ~ “The money arrived. It was not necessary. We used some for the roof over the kitchen, which has leaked since the typhoon. Please eat properly. It is cold here.”
[MON-0047] Nothing from your grandfather. Not even his name, and you hate how hard you looked.
⟨choice, no prompt⟩
  [=MON-0049] CHOICE: Write back. ⟨needs self-worth 30+ · stress −3, worth +1⟩
  [MON-0049b] LOCK: Anything you write will sound like begging. Don’t.
    [MON-0051] You write about the weather, because she wrote about the weather. It takes an hour and fills half a page, and you seal it before you can tear it up.
  [=MON-0052] CHOICE: Put it in the desk drawer. ⟨stress −2⟩
    [MON-0053] ~ You take it out again after lights-out and read it by the light of your keitai.

## luft.money.home.imo · A PARCEL
⟨plays: a letter back from home, November to February. Once.⟩

[=MON-0060] TITLE: A PARCEL
[=MON-0060b] SUB: Ibaraki · winter
[MON-0062] A cardboard box tied with string. Inside, wrapped in newspaper, are flat amber strips of hoshi-imo, dried sweet potato, chewy and sweet, the kind every house on that coast dries on racks through the winter.
[=MON-0063] ~ “From the racks behind the house. Your grandfather turned them every morning. He said to send them, and not to tell you he said so.”
⟨if: Khan lives with you⟩
  [=MON-0065] Khan has three of them out of the box before you can close it.
  [MON-0066] khan: A sacred potato! Your grandfather is a saint. I’ll fast tomorrow for his knees.
  [NEW] player: Dude.
  [NEW] khan: What? Old knees need it. Can I have another?
  [NEW] player: No. He sent those to me.
  [NEW] khan: And you’ll share, you stingy little duchess! I’m writing him a thank-you letter. In Mongolian!
⟨stress −3, worth +1⟩

## luft.money.home.natto · A PARCEL
⟨plays: a letter back from home. Once.⟩

[=MON-0073] TITLE: A PARCEL
[=MON-0073b] SUB: Mito
[MON-0075] This box is taped shut six times over, and it smells anyway.
[MON-0076] Natto from Mito, still in the straw. Natto is fermented soybeans, sticky and stringy, and it stinks. Twelve bundles, and your grandmother has dated every one so you’ll eat them in order.
⟨if: Khan lives with you⟩
  [=MON-0078] Khan opens one, breathes in, and has to sit down.
  [MON-0079] khan: You eat this? On purpose? Goddesses. In the lowest hell, heathens eat this forever, with no rice. Your grandmother is a monster, and I respect her so much.
  [MON-0080] By the end of the week she’s eating it every morning, stirred up with honey.
  [NEW] player: That’s disgusting, Khan.
  [NEW] khan: It’s divine! Tell your grandmother a Mongolian approves!
⟨else⟩
  [MON-0082] You eat it at the window with plain rice, the way your grandfather ate it every morning without looking at you, and you miss that silent kitchen so much it scares you.
⟨stress −2, energy +5⟩

## luft.money.home.clipping · A CLIPPING
⟨plays: a letter back from home within six turns of a win. Once.⟩

[=MON-0090] TITLE: A CLIPPING
[=MON-0090b] SUB: Folded in four
[=MON-0092] Folded inside the letter is a piece of newspaper the size of a business card.
[MON-0093] The prefectural paper, sports page, bottom corner. Three lines about the {race}, with your name in katakana, the spiky letters used for foreign words. It looks like someone else’s.
[=MON-0094] ~ “Mrs. Aoki from the fish shop brought this round. She asked if it was you. Your grandfather said yes before I could.”
[=MON-0095] Somebody has underlined your name in red pencil. There is one red pencil in that house, and it lives behind your grandfather’s ear.
[NEW] He’s proud of you. You don’t know what to do with that.
⟨worth +2, stress −2⟩

## luft.money.home.grandfather · ONE LINE
⟨plays: a letter back from home once you’ve sent ¥300,000 or more in all. Once. Sets grandfatherWrote.⟩

[=MON-0102] TITLE: ONE LINE
[=MON-0102b] SUB: Ibaraki
[MON-0104] Your grandmother’s letter runs to two pages this time: the rain, and the neighbor’s new car, which is too wide for the lane.
[=MON-0105] At the bottom of the second page, in brush and ink, in a much heavier hand:
[=MON-0106] ~ “The roof is done. Come and look at it.”
[=MON-0107] It isn’t signed. Nobody else in that house writes with a brush.
[MON-0108] You read it standing up. Then you sit down on the floor and read it again. He has never asked you for anything, and now he’s asking you to come home, and you’re crying before you can stop it.
⟨grandfatherWrote · worth +3, stress −4⟩

## luft.money.home.sake · THE CABINET
⟨plays: a letter back from home once your drinking reaches 40+, or if you got through Ibaraki on the cabinet. Once.⟩

[=MON-0115] TITLE: THE CABINET
[=MON-0115b] SUB: A letter from Ibaraki
[=MON-0117] ~ “Your grandfather asked me to tell you something. There is no sake in this house now. He poured it on the garden the morning after you left.”
[=MON-0118] ~ “The hydrangeas have never been so blue. He says that is a joke. I don’t think it is very funny.”
[MON-0119] So they knew. All those nights you thought you were being quiet, they were lying awake listening to the cabinet door, and they never said a word.
⟨if: drinking 60+⟩
  [MON-0121] There’s a can on your desk, half full. You pour it down the sink and then stand there breathing it in, and you hate that part.
  ⟨alcohol −3, stress +2⟩
⟨else⟩
  ⟨worth +1, stress −2⟩

## luft.money.home.village · NEWS FROM THE COAST
⟨plays: a letter back from home, repeatable every 12 turns. The Sakuma and beach lines show only if that’s how you got through Ibaraki; then one piece of village news at random.⟩

[=MON-0128] TITLE: NEWS FROM THE COAST
[=MON-0130] Your grandmother’s letters are never about anything. This one is about the village.
⟨if: you worked the fish market in Ibaraki⟩
  [=MON-0131] ~ “Old Sakuma at the fish market asked after you. He says you were the only young one who ever shouted back at him. I don’t know if that is a compliment.”
  [NEW] You remember him: seventy-something, rubber boots to the knee, up on a crate under the tin roof at four in the morning, yelling the price of every box of sardines, and in between, “Nobody buys a whisper!” Every word of it hurt. By the second month you were yelling back at him, because it hurt less than flinching, and he laughed every time.
  [NEW] It’s weird, but you miss him.
⟨if: you ran the beach at night in Ibaraki, and you’re still in Japan⟩
  [=MON-0132] ~ “The Endō boy says someone is running on the beach at three in the morning again. I told him it can’t be you, because you are in Tokyo. I am writing it down anyway, in case you want to know.”
⟨random, variant 1⟩
  [MON-0134] ~ “The festival was small this year. There weren’t enough young men to carry the portable shrine, so the old men carried it, your grandfather on one corner. Slowly.”
⟨random, variant 2⟩
  [=MON-0135] ~ “The storm took the Watanabes’ boat shed. Everyone went down in the morning and put it back up. Your grandfather held the ladder and gave orders.”
⟨random, variant 3⟩
  [=MON-0136] ~ “The cat from next door sleeps in your room now. I haven’t stopped her. I hope that’s all right.”
⟨random, variant 4⟩
  [=MON-0137] ~ “The school is closing in spring. Eleven children. They will take the bus to the town now, forty minutes each way.”
⟨random, variant 5⟩
  [=MON-0138] ~ “Mr. Ishida has a new chair at the barber’s that goes up and down. Your grandfather went in for a haircut he didn’t need, to try it.”
⟨stress −3⟩

## luft.money.home.photo · A PHOTOGRAPH
⟨plays: a letter back from home after your grandfather’s one line. Once.⟩

[=MON-0146] TITLE: A PHOTOGRAPH
[MON-0148] Something stiff in the envelope. A square photograph, the colors gone orange.
[MON-0149] A small girl on a sea wall with both arms locked around a black dog bigger than she is, scowling at whoever has the camera.
[=MON-0150] ~ On the back, in your grandmother’s pencil: “Eureka, four years old. She would not let go of the dog.”
[=MON-0151] ~ Under it, in brush: “Kuro.”
[MON-0152] Kuro means black. You don’t remember the dog at all, only the wall, and being carried off it, kicking, and they kept this picture of you all this time.
⟨worth +2, stress −3⟩

## luft.money.home.newyear · A NEW YEAR CARD
⟨plays: a letter back from home in January (New Year cards are delivered on the 1st). Repeatable every 16 turns.⟩

[=MON-0160] TITLE: A NEW YEAR CARD
[MON-0164] A nengajō, the printed New Year card every family buys by the stack at the post office. A cartoon ${ZODIAC[yr] || 'animal'} for ${yr}, and the printed greeting: “Happy New Year. Thank you for your kindness in the past year.” ⟨for 2002 the code says “horse”; it should say Umamusume (code change listed at the front)⟩
[=MON-0166] ~ Under the print, your grandmother has added a line of her own: “We made ozōni on the first. There was enough for three.”
[NEW] Ozōni is the New Year soup, rice cakes in broth, and there are only two of them in that house.
⟨if: your grandfather has written to you⟩
  [=MON-0167] ~ And under that, in brush: “Next year, come on the second. The trains are full on the first.”
⟨stress −3, worth +1⟩

## luft.money.home.worried · A LETTER FROM IBARAKI
⟨plays: a letter back from home when you’ve lost three or more in a row, you’re Strained or worse, or fracture is 60+. Repeatable every 16 turns.⟩

[=MON-0174] TITLE: A LETTER FROM IBARAKI
[=MON-0176] Your grandmother’s handwriting is less careful than usual. Some of the letters run into each other.
⟨if: you’ve lost three or more in a row⟩
  [=MON-0178] ~ “We saw the results in the newspaper. Your grandfather turned the television off before the end and went out to the shed. He was out there a long time.”
⟨else⟩
  [=MON-0180] ~ “I had a dream about you, which I won’t write down. Your grandfather says dreams are nonsense. He has asked me twice what it was about.”
[MON-0182] ~ “If it is too loud where you are, your room is still here. It is very quiet. Nothing happens in it at all. You can come and sleep in it. Nobody will ask you anything.”
⟨stress −4, worth +1⟩

## luft.money.home.plain · A LETTER FROM IBARAKI
⟨plays: the everyday letter back from home, the most common one. One of three at random.⟩

[=MON-0188] TITLE: A LETTER FROM IBARAKI
⟨random, variant 1⟩
  [=MON-0191] ~ “The money arrived. Thank you. It rained all week. Please wear a coat.”
  [CUT MON-0191b] That’s all of it. You keep it anyway.
⟨random, variant 2⟩
  [=MON-0192] ~ “Received, with thanks. Your grandfather has a cold and is very bad at having it.”
⟨random, variant 3⟩
  [MON-0193] A postcard this time: the lighthouse at the end of the harbor. On the back, in pencil, “Arrived. Eat.”
⟨stress −2⟩

## luft.money.home.bailout · REGISTERED MAIL
⟨plays: at the start of a turn once your grandparents are banking your money (they told you on the phone) and your debt reaches ¥150,000. Once.⟩

[MON-0202] TITLE: REGISTERED MAIL
[=MON-0202b] SUB: Ibaraki
[MON-0204] A registered letter. You sign for it at the post office and show the clerk your alien registration card.
[MON-0205] ~ “A man telephoned the house on Tuesday asking for you. He was very polite. Your grandfather asked him how much, and he told us. Then your grandfather put on his good coat and went to the post office.”
[NEW] Some stranger said your name and a number to your grandfather, and you want to be sick.
[MON-0206] ~ “This is from the post office account. It is your money. It always was. Don’t be ashamed. Be careful.”
[=MON-0207] Folded inside is a postal money order for ${yen(bailout(ctx.game.state))}.
⟨choice, no prompt⟩
  [=MON-0209] CHOICE: Cash it. Pay them off. ⟨debt down by the order, worth −2, stress −8⟩
    [MON-0210] You can’t look at the clerk while she counts it out, every note something you sent home to say sorry.
  [=MON-0211] CHOICE: Send it back. ⟨stress +4, worth +1⟩
    [=MON-0212] You put it in a new envelope with one line: “I’ll fix it myself.”
    [MON-0212b] All the way home you try to work out how, and nothing comes.

## luft.money.call.first · IBARAKI, LONG DISTANCE
⟨plays: the first time you call home in the evening, as long as you can hear. (Seven calls in ten get a scene; the rest are one plain line.) Once.⟩

[=MON-0223] TITLE: IBARAKI, LONG DISTANCE
[MON-0225] You push a phone card into the green payphone, a thousand yen of talk from the kiosk, and dial a number you didn’t know you remembered.
[=MON-0226] grandmother: Hello. Yes?
[=MON-0227] player: It’s me. Eureka.
[=MON-0228] The line hisses for a while. Long distance makes every voice small and far away, which is the only way you can stand most voices.
[=MON-0229] grandmother: Have you eaten?
⟨choice, no prompt⟩
  [=MON-0231] CHOICE: “Yes.”
    [=MON-0231b] grandmother: Properly?
    [=MON-0231c] player: Properly.
    [=MON-0231d] grandmother: Hm.
    [=MON-0231e] ~ She knows you’re lying. You can hear her decide to let it go.
  [=MON-0232] CHOICE: “Konbini rice balls, mostly.” ⟨worth +1⟩
    [=MON-0233] grandmother: Your grandfather ate like that when he worked in Tokyo. It ruined his stomach. I’ll send something.
[=MON-0235] grandmother: This is expensive. Write a letter instead.
[NEW] player: I know. I just… wanted to hear you.
[=MON-0236] She doesn’t hang up, and neither do you, until the card runs out.

## luft.money.call.shout · IBARAKI, LONG DISTANCE
⟨plays: calling home, as long as you can hear. Once.⟩

[=MON-0241] TITLE: IBARAKI, LONG DISTANCE
[=MON-0243] grandfather: Yes.
[=MON-0244] player: It’s Eureka.
[=MON-0245] A pause, long enough that you think the line has dropped. Then he takes the receiver away from his mouth.
[=MON-0246] grandfather: (at the top of his lungs) BAA-SAN! THE PHONE! IT’S HER!
⟨if: hyperacusis⟩
  [=MON-0247] !! His shout comes down the line straight into your ear.
[MON-0248] In all the months you lived in that house, you never heard him raise his voice, and now he’s bellowing for Baa-san, his name for your grandmother, because it’s you.
[=MON-0249] He sets the receiver down on the shelf. You listen to him not walk away.
[MON-0250] grandmother: (out of breath) Eureka? What’s wrong?
[NEW] player: Nothing. I just called.
[NEW] grandmother: Oh. Good! Then tell me what you ate.
⟨worth +1⟩

## luft.money.call.drunk · IBARAKI, LONG DISTANCE
⟨plays: calling home when your drinking is 40+ and you’ve had a drink today or you’re badly hungover. Once.⟩

[=MON-0257] TITLE: IBARAKI, LONG DISTANCE
⟨if: you drank today⟩
  [=MON-0259] You’ve had a few. You call anyway.
⟨else⟩
  [=MON-0259b] Last night is still sitting behind your eyes. You call anyway.
[=MON-0260] grandmother: Eureka.
[=MON-0261] player: Hi. Hi, Obaa-chan.
[MON-0262] You’ve never called her that, the little-kid word for grandma. It just slips out.
[=MON-0263] grandmother: You sound the way you sounded on the kitchen floor.
[MON-0264] ~ The cabinet door hanging open, the tiles cold on your cheek, her slippers next to your face, and your grandfather in the doorway behind her, saying nothing at all.
⟨choice, no prompt⟩
  [=MON-0266] CHOICE: Tell her you’re fine. ⟨lied to her · stress +3⟩
    [=MON-0267] grandmother: All right.
    [MON-0267b] She says it the way she said “You have his face.” She doesn’t believe you. Then she asks about the weather, and you let her.
  [=MON-0268] CHOICE: Tell her the truth. ⟨needs self-worth 25+ · worth +2, stress −2⟩
  [=MON-0268b] LOCK: Not like this. Not down a phone line, to her.
    [MON-0270] player: I’m not fine. It’s so loud here, all the time. And it helps, the drinking. It turns it down. I know, okay? I know.
    [=MON-0270b] grandmother: I know it helps. That’s the trouble with it.
    [MON-0270c] She talks about nothing, the tide and the neighbor’s cat, until the card runs out, and you let her.
  [=MON-0271] CHOICE: Hang up. ⟨stress +4⟩
    [MON-0272] You put the receiver back very gently.

## luft.money.call.win · IBARAKI, LONG DISTANCE
⟨plays: calling home within two turns of a win, as long as you can hear. Repeatable every 8 turns. One of three at random.⟩

[=MON-0279] TITLE: IBARAKI, LONG DISTANCE
⟨random, variant 1⟩
  [=MON-0283] grandmother: Your grandfather watched it at the barber’s. They put the racing on, Sundays.
  [MON-0284] grandmother: He won’t tell me what he said. Mr. Ishida says he stood up with half his hair cut.
  [=MON-0285] A hand over the receiver and some muffled arguing, then a different breath on the line.
  [=MON-0286] grandfather: Fast.
  [=MON-0287] He gives the phone back before you can answer.
  [NEW] player: Wait, Ojii-san–
  [NEW] grandmother: He’s gone out to the shed. He’s all red!
⟨random, variant 2⟩
  [=MON-0290] grandmother: Your grandfather has started buying the racing paper. He reads it at the table and pretends it’s the crossword.
  [MON-0291] grandmother: He has never done a crossword in his life. He cuts your name out and keeps it in the shed.
  [NEW] player: Seriously?
  [NEW] grandmother: Don’t tell him I told you. He’d stop.
⟨random, variant 3⟩
  [=MON-0294] grandmother: The Endōs want your autograph for their grandson. Your grandfather told them you were much too busy.
  [MON-0295] grandmother: Then he asked me to ask you. For the grandson. He was very clear about that.
  [NEW] player: Tell him okay. Tell him I’ll sign it.
⟨worth +1⟩

## luft.money.call.sea · IBARAKI, LONG DISTANCE
⟨plays: calling home, August to October, as long as you can hear. Once.⟩

[=MON-0304] TITLE: IBARAKI, LONG DISTANCE
[=MON-0306] grandmother: There’s a typhoon coming. The shutters are up. Can you hear it?
[MON-0307] Under the hiss of the line you can: the sea going at the wall two streets away, the same heavy sound over and over, loud the same way every time.
⟨if: you ran the beach at night in Ibaraki⟩
  [=MON-0308] It’s the sound you ran to at three in the morning, every night, for months.
[=MON-0309] grandmother: Wait.
[=MON-0310] You hear a window slide open. She holds the receiver out into the storm for a whole minute while your card counts down.
[NEW] player: …I heard it.
[NEW] grandmother: Good. Wait there, I need a towel.
⟨stress −3, adaptation +1⟩

## luft.money.call.whisper · IBARAKI, LONG DISTANCE
⟨plays: calling home while you have hyperacusis. Once.⟩

[=MON-0317] TITLE: IBARAKI, LONG DISTANCE
[MON-0319] grandmother: Your grandfather is asleep. I’ll talk like this.
[NEW] She whispers the whole call.
[=MON-0320] grandmother: Is this better? For your ears?
[MON-0321] Nobody in that house ever asked about your ears, and here she is, whispering down a phone line so it won’t hurt.
⟨choice, no prompt⟩
  [=MON-0323] CHOICE: “It’s better.” ⟨kind · worth +2⟩
    [=MON-0324] grandmother: Then I’ll always talk like this.
  [=MON-0325] CHOICE: You can’t answer. You nod at the payphone.
    [=MON-0326] The line hisses.
    [MON-0326b] grandmother: I’ll take that as a yes.

## luft.money.call.savings · IBARAKI, LONG DISTANCE
⟨plays: calling home once you’ve sent ¥300,000 or more in all, as long as you can hear. Once. Sets homeSavings: they’ve banked it in your name (the bailout letter needs this).⟩

[=MON-0333] TITLE: IBARAKI, LONG DISTANCE
[=MON-0335] grandmother: About the money.
[=MON-0336] grandmother: We haven’t spent it. Only the roof. The rest is in the post office, in an account with your name on it.
[MON-0337] player: W-What? It’s for you. That’s why I send it.
[=MON-0338] grandmother: Your grandfather says a girl alone in a foreign country should have money of her own. He says it like he knows.
⟨choice, no prompt⟩
  [=MON-0340] CHOICE: Argue.
    [MON-0340b] You argue. She lets you get all the way to the end.
    [NEW] grandmother: It’s raining here. Did I say?
  [=MON-0341] CHOICE: Say thank you. ⟨needs self-worth 35+ · worth +3⟩
  [=MON-0341b] LOCK: Thank her and you’re keeping it. You can’t keep it.
    [=MON-0342] player: Thank you.
    [=MON-0342b] grandmother: Hm.
    [MON-0342c] You can hear her smiling down the line, and it’s the best sound you’ve heard all month.
⟨homeSavings⟩

## luft.money.prizecut · THE PURSE
⟨plays: after any race during the Program where you finish in the top three.⟩

[=MON-0354] TITLE: THE PURSE
[MON-0354b] SUB: The changing rooms
[MON-0356] Hisame finds you by the lockers with the result slip and does the sum before you can.
[=MON-0357] trainer: Don’t look at the number on the board. Look at this one.
[=MON-0358] Her pen has circled a figure at the bottom. It’s a fifth of the other one.
[MON-0359] trainer: The Program keeps eighty percent. Room, board, the physio, the travel, me. It was in what you signed.
[MON-0360] player: I signed that on no sleep. I didn’t read a word of it.
[MON-0361] trainer: The Director told me. She says you signed it very fast, kid.
⟨choice, no prompt⟩
  [=MON-0363] CHOICE: “Eighty percent is robbery.” ⟨WIL +3⟩
    [=MON-0364] trainer: Probably. Win bigger ones. A fifth of a G1 buys a lot of rice.
  [=MON-0365] CHOICE: “Where does it go?” ⟨INT +3⟩
    [=MON-0366] trainer: Some of it to the girl from Lyon’s surgeon, I expect.
  [=MON-0367] CHOICE: Fold the slip into your pocket. ⟨stress −2⟩
[MON-0369] trainer: After you graduate you keep all of it. Then you find out what rent is. Go cool down.

## luft.money.rent · THE FIRST OF THE MONTH
⟨plays: the first turn after the Program, once. Shows the branch for where you live now.⟩

[=MON-0375] TITLE: THE FIRST OF THE MONTH
⟨if: you hailed the house⟩
  [MON-0378] A typed sheet on house paper from the bursar of the Institute, the house’s school in Bavaria. A racer of the house is housed and fed by the house, and paid a stipend on the first of every month.
  [=MON-0379] ~ At the bottom, in his own hand: “Conduct unbecoming may be deducted.”
⟨if: you hailed Tracen⟩
  [MON-0382] A form from the Tracen housing office. Alumnae who stay on keep their room rent-free, as long as they help with the juniors. Cleaning and “breakages” still come out of the stipend.
  [MON-0383] You sign it on the windowsill. The purse is all yours now.
⟨if: you hailed no one⟩
  [MON-0386] The flat is one room over a laundromat in Fuchū. Ninety thousand yen a month, two months’ deposit, and key money on top, a gift to the landlord that you never get back.
  ⟨if: hyperacusis⟩
    [=MON-0387] The dryers downstairs run until midnight. You can hear every button on every jacket going round.
  [CUT MON-0388] The lease says ¥90,000 on the first of every month. It says it in bold.
  ⟨if: Khan followed you here and hasn’t left⟩
    [MON-0390] Khan pays her half on the first, mostly in coins.
⟨if: you were expelled⟩
  [MON-0394] The room above the noodle shop is seventy thousand yen a month, paid to Mrs. Kanda, who owns the shop and the building.
  [=MON-0395] She doesn’t want a deposit. She wants it on the first, in an envelope, in person.
  [=MON-0396] ~ “Late once, I forgive. Late twice, I rent it to my nephew.”

## luft.money.rent.late · ARREARS
⟨plays: early in a month after the Program, when your money is below zero and you pay rent (you hailed no one, or you were expelled). Repeatable every 16 turns. One variant at random for where you live.⟩

[=MON-0403] TITLE: ARREARS
⟨if: you were expelled · random, variant 1⟩
  [=MON-0407] Mrs. Kanda is waiting at the bottom of the stairs with her arms folded.
  [=MON-0408] ~ “The first. We said the first.”
  [MON-0409] You give her everything in your wallet, down to the coins. She counts it twice, in front of you and the whole counter.
⟨random, variant 2⟩
  [=MON-0412] Mrs. Kanda doesn’t say anything about the rent. She puts your bowl of noodles down in front of you with no egg in it.
  [=MON-0413] Everybody else at the counter has an egg.
⟨random, variant 3⟩
  [MON-0416] Her nephew is eating at the counter today. He asks his aunt how big the room upstairs is.
⟨if: you hailed no one · random, variant 1⟩
  [MON-0421] The rental agency has taped a notice to your door at eye height, where the whole corridor can read it.
  [=MON-0422] ~ ARREARS. PLEASE CONTACT THE OFFICE.
⟨random, variant 2⟩
  [MON-0425] The rental agency leaves three messages on your keitai, each one politer than the last.
[MON-0428] ~ Whatever you can’t cover goes on the books tonight, at five percent a month.
⟨stress +5, standing −1⟩

## luft.money.photo · A PRINT
⟨plays: at the start of a turn (one chance in four) once your drinking is 50+ and you’re famous (renown 2,000+), in Japan, during or after the Program. Once.⟩
[=MON-0441] TITLE: A PRINT
⟨if: you live at Tracen⟩
  [MON-0443] A photographer is waiting for you outside the academy gate with an envelope.
⟨else⟩
  [MON-0444] A photographer is waiting for you outside your building with an envelope.
[=MON-0445] stranger: Lüft-san. Two minutes. You’ll want to see this before anyone else does.
[MON-0446] Inside the envelope is a black-and-white print. You, asleep on the curb outside a konbini in Fuchū, in your racing jacket, a can still in your hand.
[NEW] player: …Fuck.
[=MON-0447] stranger: Shūkan Raiden pays fifty thousand for something like this. I thought I’d give you the chance to outbid them. A hundred and fifty, negatives included. Friday.
[NEW] ~ Shūkan Raiden is a gossip weekly, scandals and swimsuits, on every station kiosk.
⟨if: hyperacusis⟩
  [MON-0449] He tries to light a cigarette while you look. The lighter won’t catch.
  [=MON-0450] !! The lighter clicks again and again in his cupped hands.
[NEW] player: You followed me.
[NEW] stranger: It’s my job, Lüft-san. You made it easy.
[=MON-0452] PROMPT: What do you do?
  [=MON-0453] CHOICE: Pay him. ¥150,000. ⟨needs ¥150,000 · money −150,000, stress +4 · he comes back in 8 turns⟩
  [MON-0453b] LOCK: Needs ¥150,000.
    [MON-0456] You bring it on Friday in a bank envelope, straight from the konbini ATM. He counts it right there on the sidewalk, licking his thumb between notes.
    [=MON-0457] stranger: Pleasure. Stay out of trouble, Duchess.
    [MON-0458] He hands you a strip of negatives. That night you burn them in the washroom sink.
  [=MON-0460] CHOICE: “Print it.” ⟨standing −5, honor −4, stress +6 · it runs next turn⟩
    [=MON-0461] player: Print it. I hope they spell my name right.
    [MON-0461b] stranger: Suit yourself. Out Thursday.
  [=MON-0462] CHOICE: Bluff. “My family has lawyers in Tokyo.” ⟨check: CHA 380⟩
    ⟨pass⟩
    [=MON-0464] You say it in the voice your sister uses on squires. You didn’t know you had it.
    [MON-0465] He looks at you, then at the print, doing sums.
    [=MON-0466] stranger: Thirty. For the film. A man has to eat.
    ⟨money −30,000, photo killed, CHA +4⟩
    ⟨fail⟩
    [=MON-0470] stranger: Your family threw you out, sweetheart. It was in the papers.
    [=MON-0471] He takes the print back, very gently, and tucks it in his vest.
    ⟨the photo runs⟩
  [=MON-0474] CHOICE: Walk past him, straight to Hisame’s office. ⟨Program only · standing −1, honor −1, worth +1, bond Hisame +3, she grows suspicious · photo killed⟩
    [MON-0477] You put the envelope on her desk. She looks at the print and says nothing, and keeps saying nothing.
    [=MON-0478] trainer: ...Right.
    [=MON-0479] She makes two phone calls with the door shut. By evening the photographer has a letter from the Program’s lawyers, and you have a form to fill in every week about how much you drink.
    [MON-0480] trainer: Next time, come to me before you’re asleep on a curb, kid.
  [=MON-0482] CHOICE: Call Man O’ War. ⟨only if you’ve met her, through 2004 · needs bond 30+ · bond +4 · photo killed⟩
  [MON-0482b] LOCK: Needs Bond: Man O’ War 30+.
    [MON-0485] manowar: Wait. Somebody PHOTOGRAPHED you DRUNK? Bavaria! That’s literally the most interesting thing you’ve ever done!
    [NEW] player: Can you help or not?
    [NEW] manowar: Holy shit. Okay! Give me your phone.
    [MON-0486] She rings the editor of Shūkan Raiden from your keitai, on speaker, and offers him an exclusive instead: an interview with her, any question he likes.
    [MON-0487] He takes it. Her interview runs that week, and your picture never does.
    [MON-0488] manowar: You owe me, Bavaria! Something fun. I’ll know if it’s boring.

## luft.money.photo2 · ANOTHER PRINT
⟨plays: eight turns after you paid the photographer.⟩
[=MON-0496] TITLE: ANOTHER PRINT
[MON-0498] The photographer is back, waiting in the same spot.
[=MON-0499] stranger: Funny thing about negatives. You can print a copy before you hand them over.
[MON-0500] Another envelope. The same curb from a different angle. Your mouth’s open in this one, and there’s drool.
[MON-0501] stranger: Two hundred this time.
[NEW] player: You said negatives included.
[NEW] stranger: And I gave you negatives!
⟨choice, no prompt⟩
  [=MON-0503] CHOICE: Pay him again. ¥200,000. ⟨needs ¥200,000 · money −200,000, stress +6, worth −2⟩
  [MON-0503b] LOCK: Needs ¥200,000.
    [=MON-0505] He counts it slower this time.
    [MON-0505b] He doesn’t give you any negatives, and he doesn’t pretend to. You walk home knowing he’ll be back.
  [=MON-0506] CHOICE: “Print it.” ⟨standing −5, honor −4, stress +8⟩
    [MON-0507] player: Print it. Spend my hundred and fifty on something nice, you fucking leech.
  [=MON-0508] CHOICE: Tell him the money’s in a locker at the racecourse. ⟨check: INT 340⟩
    ⟨pass⟩
    [=MON-0510] He follows you all the way to Tokyo Racecourse, chatting about the weather.
    [MON-0511] The officer outside the kōban, the little police box by the gate, is Fenomeno. You know her face from the trophy cabinet at Tracen. She won two Tennō Shō, and now she’s a cop.
    [MON-0512] You hand her both envelopes and say the word for extortion, kyōkatsu, which you looked up last night.
    [MON-0513] She looks at the prints, then at him, and walks him inside by his camera strap.
    ⟨photo killed · honor +2, worth +2, standing −1, stress −4⟩
    ⟨fail⟩
    [MON-0517] Halfway there he works out where you’re walking him and stops dead on the sidewalk.
    [=MON-0518] stranger: Clever girl. Page nine, then.
    ⟨the photo runs⟩

## luft.money.papers.photo · PAGE NINE
⟨plays: the turn after the photo runs (you said print it, or a bluff or trick failed).⟩

[=MON-0526] TITLE: PAGE NINE
[=MON-0526b] SUB: Shūkan Raiden
[MON-0528] It runs on page nine of Shūkan Raiden, next to an ad for a pachinko parlor.
[MON-0529] ~ GLASS EARS, FULL GLASS: THE “DUCHESS” SLEEPS IT OFF
[MON-0530] They spelled your name wrong. Anyone at any kiosk in Tokyo can buy you asleep on a curb for three hundred yen.
⟨if: Khan lives with you⟩
  [MON-0532] Khan buys all eleven copies at the station kiosk and throws them out.
  [MON-0533] khan: The goddesses forgive you, my sorry little duchess. They do NOT forgive the magazine! I want the man with the camera bloodlet for sacrifice. And you and I are going to talk about why you were asleep on a curb.
  ⟨Khan’s suspicion +1⟩
⟨if: you’ve met König and she hasn’t revoked the oath⟩
  [=MON-0537] ~ One mail from your sister. One word: “Seen.”
  [=MON-0538] MAIL: Seen.
  [NEW] She saw it, and she wants you to know she saw it, and you want to crawl under the bed and live there.
⟨if: during the Program⟩
  [=MON-0541] trainer: (at the rail, not looking up from the stopwatch) I read page nine.
  [MON-0542] She doesn’t mention it again all week, and you spend the week waiting for her to.
  ⟨Hisame’s suspicion +1⟩
⟨stress +4 · the papers start calling you Glass Ears⟩

## luft.money.loan · A FRIEND OF THE HOUSE
⟨plays: on a night out in town, in Japan, when you’re short of money (under ¥50,000), gambling (30+) or already in debt. Repeatable every 24 turns.⟩
[=MON-0555] TITLE: A FRIEND OF THE HOUSE
[=MON-0555b] SUB: The off-track betting hall, sixth floor
[NEW] ~ The off-track betting hall is a building by the station full of TV screens and ticket machines, where you can bet on any race in Japan. Every finish, the whole floor howls at once, and your ears ring for a minute after.
[MON-0557] A man in a good gray suit sits two seats down from you and doesn’t look at the screens once.
[=MON-0558] stranger: You’re the German one. From Tracen. I see your look on this floor every weekend: short this week, sure about next week.
[MON-0559] He slides a business card along the counter: a company name that could mean anything, and a keitai number.
[MON-0560] stranger: A hundred thousand, cash, tonight. One-thirty back. After that it’s five percent a month. The men in the papers charge ten every ten days. I’m friendly. Ask anyone.
[NEW] player: Ask who?
[NEW] stranger: Anyone on this floor. Half of them are mine.
⟨choice, no prompt⟩
  [=MON-0562] CHOICE: Take it. ⟨money +100,000, debt +130,000, gambling +2 · loanShark⟩
    [=MON-0563] He counts ten notes onto the counter without looking at them either.
    [=MON-0563b] stranger: Good luck Sunday.
  [=MON-0564] CHOICE: “And if I don’t pay?”
    [=MON-0565] stranger: (smiling) Everybody pays.
    ⟨choice, no prompt⟩
      [=MON-0567] CHOICE: Take it anyway. ⟨same as Take it⟩
        [=MON-0568] He counts it out. You put it away before you can think about the smile.
      [=MON-0569] CHOICE: Leave. ⟨WIL +3, stress +3⟩
        [=MON-0570] He leaves the card on the counter when he goes.
  [=MON-0573] CHOICE: Walk away. ⟨WIL +3⟩
    [MON-0574] You leave the card where it is. Halfway down the escalator you realize you’ve memorized the number.

## luft.money.debt.letter · STATEMENT
⟨plays: at the start of a turn (four chances in ten) when your debt is ¥100,000 or more. Repeatable every 12 turns.⟩

[=MON-0581] TITLE: STATEMENT
[=MON-0581b] SUB: Under the door
[=MON-0583] A window envelope under the door, your name typed, the amount in red.
[MON-0584] ~ BALANCE OUTSTANDING: {debt}. INTEREST ACCRUES MONTHLY AT 5%. WE THANK YOU FOR YOUR CONTINUED PATRONAGE.
⟨if: Khan lives with you, the first time only⟩
  [MON-0586] Khan gets to it first and reads it before you can stop her.
  [MON-0587] khan: Five percent a month? Who are these bloodsucking little accountants? May their fingers rot off at the knuckle!
  [NEW] khan: How much is it really, cutie? The real number.
  [NEW] player: That is the real number.
  [NEW] khan: Oh, my poor broke little German. Sit down. We’re making a list.
  ⟨debtCrane⟩
⟨else⟩
  [MON-0590] It goes in the drawer with the others, unopened. The drawer doesn’t shut properly anymore.
⟨stress +4⟩

## luft.money.debt.gate · YOUR UNCLE
⟨plays: at the start of a turn once your debt reaches ¥150,000, in Japan. Once.⟩
[=MON-0598] TITLE: YOUR UNCLE
[=MON-0598b] SUB: A visitor
⟨if: you live at Tracen⟩
  [=MON-0600] The guard at the main gate rings up to the dormitory. There’s a man asking for you. He says he’s your uncle.
⟨else⟩
  [MON-0601] There’s a man waiting on the sidewalk outside your building. He tells the woman from downstairs he’s your uncle.
[=MON-0602] You don’t have an uncle.
[MON-0603] When you come down he’s chatting about the weather. He knows when your next race is. He knows what time you finish training on Thursdays, and which way you walk home.
[=MON-0604] stranger: Just passing. Thought I’d say hello. You look thin. Eating properly?
[NEW] player: What do you want?
[NEW] stranger: Me? Nothing. The people you owe would like a payment. Soon.
⟨choice, no prompt⟩
  [=MON-0606] CHOICE: Give him what’s in your wallet. ⟨up to ¥20,000 comes off your money and your debt · stress +4⟩
    [=MON-0607] He takes it without counting.
    [=MON-0607b] stranger: See you soon, niece.
  [=MON-0608] CHOICE: Walk past him. ⟨check: WIL 320⟩
    ⟨pass⟩
    [MON-0609] You walk past him. Your hands don’t start shaking until you’re around the corner, and then you have to sit down on somebody’s step.
    ⟨WIL +4, stress +4⟩
    ⟨fail⟩
    [MON-0610] You walk past him. He falls into step beside you for a block, talking about the weather, and about your grandparents’ street by the sea, and then he’s gone.
    ⟨stress +10⟩

## luft.money.fix · A FAVOR
⟨plays: at the start of a turn once your debt reaches ¥200,000, in Japan. Once. Nodding sets up THE BALANCE after your next race.⟩

[MON-0617] TITLE: A FAVOR
[=MON-0617b] SUB: After training
⟨if: you live at Tracen⟩
  [MON-0620] When you come off the track there’s a man on the bench outside the main gate, sitting right next to your bag.
⟨else⟩
  [MON-0621] When you finish your last split on the riverbank there’s a man on the bench, sitting right next to your bag.
⟨if: you took the loan on the sixth floor⟩
  [MON-0622] It’s the gray suit from the betting hall.
⟨else⟩
  [MON-0622b] A good gray suit. You’ve never seen him before.
[=MON-0623] stranger: Your account worries my employers. I told them you’re a good girl and you’d want to help.
[=MON-0624] stranger: Your next race, you finish fourth or worse. That’s all. Half your balance goes away the same evening.
[NEW] player: What?
[=MON-0625] stranger: You lose races all the time. Everybody does. Nobody would ever know.
[NEW] ~ Throwing a race, losing on purpose for money, gets a runner banned from every track there is, for life.
⟨choice, no prompt⟩
  [=MON-0627] CHOICE: Nod. ⟨fixAgreed · stress +8, worth −3⟩
    [MON-0628] You can’t make yourself say it out loud. You nod at the gravel.
    [=MON-0628b] stranger: Good girl.
  [=MON-0629] CHOICE: Refuse. ⟨stress +6, WIL +5⟩
    [=MON-0630] player: I don’t lose on purpose. Find another girl.
    [MON-0630b] stranger: (brushing off his slacks) Then your balance stays where it is. With interest.
  [=MON-0631] CHOICE: Say you’ll think about it. Then tell Hisame everything. ⟨Program only · honor +2, standing −2, stress +4, bond Hisame +4, she grows suspicious⟩
    [=MON-0634] Hisame listens without writing anything down. Then she goes pale and phones someone at the racing authority whose name she won’t tell you.
    [NEW] trainer: Good. Now go back to the dorm, kid. Don’t talk to anybody in a suit.
    [MON-0635] You never see the gray suit again. The statements still come.

## luft.money.fix.after · THE BALANCE
⟨plays: after your next race, if you nodded to the man in the gray suit.⟩

[=MON-0643] TITLE: THE BALANCE
⟨if: you finished fourth or worse⟩
  [MON-0646] You finished {place}. Whether you eased off a hundred meters out or just ran out of legs, you’ll never be sure.
  [=MON-0647] That evening there’s an envelope in your mailbox with nothing in it but a receipt. Your balance, halved.
  ⟨debt halved · honor −6, worth −3, stress +6 · fixThrown⟩
⟨else⟩
  [MON-0650] You finished {place}. You meant to ease off, and you couldn’t, and now your hands won’t stop shaking.
  [MON-0651] The man in the gray suit is at the bus stop outside the racecourse. He just looks at you, then gets on a bus going the other way.
  [=MON-0652] Three days later the statement has a new line on it: a penalty for “breach of arrangement.”
  ⟨debt +50,000, stress +10, worth +2, honor +2 · fixDefied⟩

## luft.money.bet.tin · THE TIN
⟨plays: after a losing bet once gambling is 35+. Repeatable every 10 turns.⟩

[=MON-0664] TITLE: THE TIN
[MON-0666] You keep the losing tickets in a butter-cookie tin under the bed. You couldn’t say why.
[MON-0667] You count them tonight, a thousand yen, three thousand, adding as you go, and you stop before you reach the bottom because you don’t want to know the number.
⟨stress +3⟩

## luft.money.bet.khan · LOSING TICKETS
⟨plays: after a losing bet, while Khan lives with you. Once.⟩

[MON-0674] TITLE: LOSING TICKETS
[MON-0676] You empty your pockets onto the bed, and Khan sees the losing tickets before you can hide them.
[MON-0677] khan: Five thousand yen on race seven? I’m praying for that poor girl tonight. She tried so hard, and you insulted her with your money!
[NEW] khan: And I’ve seen you come in like this before, ears down, wallet flat. Now I’m saying something..!
⟨choice, no prompt⟩
  [MON-0679] CHOICE: Tear them up. ⟨rivalry Khan +3⟩
    [MON-0680] khan: Rude! Tear them all you like, you sneaky little German. I already counted, and I’ll kneel a night on the floor for every one.
  [=MON-0681] CHOICE: Sit down next to her. ⟨kind · bond Khan +3, gambling −2⟩
    [MON-0682] She doesn’t say anything for a whole minute, which scares you, because Khan always has something to say. Then she leans on your shoulder and prays for you under her breath, a long one, for “this stubborn, beautiful little gambler of mine,” and promises the goddesses a week without food if you stop.

## luft.money.bet.window · THE WINDOW
⟨plays: after a winning bet while you’re famous (renown 1,500+) and under twenty. Repeatable every 10 turns.⟩

[=MON-0689] TITLE: THE WINDOW
[=MON-0691] The man behind the payout window counts out your money, looks up at your face, and looks back down.
[=MON-0692] clerk: Good luck on Sunday, Lüft-san.
[MON-0693] You have to be twenty to bet in Japan, and runners can’t bet at all, and he sells tickets on races you run in. He paid you anyway. Nobody in this building is ever going to stop you, and some sick part of you is glad.
⟨gambling +3, stress +2⟩

## luft.money.papers.maiden · THE RESULTS PAGE
⟨plays: after your first win (a debut or maiden race; a “maiden” is a runner with no wins yet). Once.⟩

[=MON-0704] TITLE: THE RESULTS PAGE
[=MON-0706] Monday’s racing paper prints your win in the results at the back, in type so small you have to hold it to the window.
[=MON-0707] ~ 1. LÜFT, E. (GER) · TRACEN (WS)
[NEW] One line, and you can’t stop grinning at it.
⟨if: Khan lives with you⟩
  [=MON-0708] Khan cuts it out with nail scissors and tapes it over your bed. Crooked.
  [NEW] player: It’s crooked, dude.
  [NEW] khan: It stays crooked! The goddesses like it crooked! And there’s a curse under the tape for whoever takes it down.
⟨else⟩
  [=MON-0709] You cut it out with nail scissors.

## luft.money.papers.g3 · THE SPORTS PAGES
⟨plays: after a G3 win (four chances in ten). Repeatable every 8 turns. One of three at random.⟩

[=MON-0715] TITLE: THE SPORTS PAGES
⟨random, variant 1⟩
  [MON-0719] Sports Kantō, a cheap sports daily, gives the {race} a paragraph on page eleven, under the boat racing.
  [=MON-0720] ~ “Eureka Raft (Germany) took Sunday’s feature. Raft, who reportedly has a sensitivity to noise, was seen covering her ears in the paddock.”
  [MON-0721] Raft. They can’t spell your name, but they know about your ears.
⟨random, variant 2⟩
  [MON-0724] The racing paper gives the {race} four lines and a photograph the size of a stamp. You’re a gray smudge with your mouth shut, a length clear.
  ⟨if: Khan lives with you⟩
    [MON-0725] By evening the photo is on Khan’s goddess shelf, between the second goddess and the third. She skips supper in front of it, for your next race.
⟨random, variant 3⟩
  [MON-0728] A paper in Chiba runs the {race} result with somebody else’s photo. The girl in the picture is smiling, and you can’t remember the last time you smiled after a win.

## luft.money.papers.g2 · THE TUESDAY COLUMN
⟨plays: after your first G2 win (seven chances in ten). Once.⟩

[=MON-0736] TITLE: THE TUESDAY COLUMN
[MON-0738] The racing paper’s Tuesday column is by a retired trainer. This week it’s about you.
[MON-0739] ~ “Lüft doesn’t outrun a field so much as slow it down, the old Königsstätten way. Watch the girls around her over the last 600 meters. They tire early, and they don’t know why. Her sister does it from the front, and better. For now.”
[MON-0740] You read “for now” about forty times, and every time your chest goes hot.

## luft.money.papers.g2b · THE TUESDAY COLUMN
⟨plays: after a later G2 win, once the Tuesday column has written about you (45%). Repeatable every 8 turns. One of three at random.⟩

[=MON-0746] TITLE: THE TUESDAY COLUMN
⟨random, variant 1⟩
  [MON-0750] The Tuesday column again, three paragraphs on the {race}. Most of it is about your left hand at the turn.
  [=MON-0751] ~ “Still lazy. Still wins.”
  [MON-0752] For a week you hold your left hand funny everywhere, until Hisame asks if you’ve sprained it.
⟨random, variant 2⟩
  [MON-0755] The retired trainer has drawn a diagram of your last 600 meters in the {race}, with arrows. One arrow is labeled “here she makes them tired.”
  [=MON-0756] You cut it out. It’s more accurate than anything Hisame has drawn for you, and you will never tell her that.
⟨random, variant 3⟩
  [MON-0759] This week the column is about a dirt sprinter from Kyushu. It mentions you once, in brackets, as “the German, who is getting good.”
  [MON-0760] Getting good! Your tail won’t stop swinging all day.

## luft.money.papers.nickname · GLASS EARS
⟨plays: after a G2 or G3 win while you have hyperacusis (one chance in two). Once. Sets glassEars, which later headlines use.⟩

⟨the next two IDs are race grades in the code’s condition, not text anyone reads⟩
[=MON-0767] G2
[=MON-0767b] G3
[=MON-0768] TITLE: GLASS EARS
[=MON-0770] A sports daily you’ve never heard of has a name for you.
[=MON-0771] ~ GLASS EARS HOLDS ON
[MON-0772] Garasu no mimi, glass ears, after a boxer’s glass jaw. By Wednesday two other papers are using it, and by Friday it’s yours.
⟨if: Khan lives with you⟩
  [MON-0774] khan: Glass! They mean you’re precious, cutie. Glass costs a fortune!
  [=MON-0775] player: They mean I break.
  [MON-0776] khan: Then I’ll pray the man who wrote it breaks his jaw. He’s never seen you get up! I have. You fall on your face out there and get up with grass in your teeth, every time. Glass doesn’t do that. You’re a brick! A beautiful, sulky little brick!
⟨stress +3 · glassEars⟩

## luft.money.papers.g1 · THE FRONT PAGE
⟨plays: after a G1 win (85%). Repeatable every 6 turns.⟩

[=MON-0784] TITLE: THE FRONT PAGE
[=MON-0786] Monday’s racing paper gives you the front page, above the fold and below it.
⟨if: deaf (Silence)⟩
  [=MON-0787] ~ THE SILENT DUCHESS
⟨else, if: the papers call you Glass Ears⟩
  [=MON-0788] ~ GLASS EARS, IRON NERVE
⟨else⟩
  [=MON-0788b] ~ THE DUCHESS
⟨random, variant 1⟩
  [MON-0790] Under the headline, the {race} result in numbers the size of your thumb. The photo is from the last 50 meters. Your eyes are shut.
⟨random, variant 2⟩
  [MON-0791] The photo is from the gate, not the finish: you, the doors just open, jaw clenched so hard the newsprint shows every tendon in your neck.
⟨random, variant 3⟩
  [MON-0792] The photo is of you after the line, bent double, with the whole stand on its feet behind you. The caption says you were overcome with emotion. You were trying not to be sick.
⟨if: you beat König⟩
  [=MON-0794] König is in it too, a length back, looking at the back of your head. Page two runs that part twice the size.
⟨if: Khan lives with you⟩
  [MON-0795] Khan comes back from the station kiosk with an armful of copies and tapes one to the door.
  [NEW] khan: The front page, duchess! I’m going to frame it, and tonight I burn a whole braid of my hair for the goddesses!

## luft.money.papers.germany · THE MUNICH PAPERS
⟨plays: after a win abroad (70%). Repeatable every 8 turns.⟩

[=MON-0801] TITLE: THE MUNICH PAPERS
[MON-0803] A Munich tabloid puts your face on page three, under letters four centimeters high.
[=MON-0804] ~ DIE VERSTOSSENE GEWINNT
[MON-0805] The outcast wins. They’ve been saving that word since the house let you go.
⟨if: you hailed the house⟩
  [MON-0806] The house bulletin lists your result on the same page as everyone else’s, in the same size type. Nobody mentions the years you were gone.
⟨else⟩
  [MON-0807] The Königsstätten house bulletin lists every knight’s results that week. Yours isn’t there. You look twice anyway.

## luft.money.papers.sisters · SISTERS
⟨plays: after a win where you beat König (60%). Once.⟩

[=MON-0813] TITLE: SISTERS
[=MON-0815] The sports dailies have worked out that you and König share a father. They haven’t worked out anything else, so they make it up.
[MON-0816] ~ One says you haven’t spoken in four years. Another prints a photo of the two of you that turns out to be two other girls, neither with white hair.
⟨if: König bond 40+⟩
  [=MON-0818] ~ A mail from your sister that evening. One word: “Wrong.”
  [=MON-0819] MAIL: Wrong.
  [NEW] You laugh out loud at your keitai. She read every stupid word, and she wants you to know you’re still sisters.

## luft.money.papers.cruel · THE RAIL
⟨plays: after a graded race where you finished eighth or worse (one chance in two). Repeatable every 6 turns. One of three at random.⟩

[=MON-0826] TITLE: THE RAIL
⟨random, variant 1⟩
  [=MON-0830] Shūkan Raiden’s racing page runs a column of one-line verdicts. Yours:
  ⟨if: the papers call you Glass Ears⟩
    [=MON-0831] ~ “Glass Ears: shattered, again.”
  ⟨else, if: hyperacusis⟩
    [=MON-0832] ~ “Lüft heard the gate. So did everyone watching her hear it.”
  ⟨else⟩
    [=MON-0833] ~ “Lüft: another German import that doesn’t travel.”
⟨random, variant 2⟩
  [MON-0835] ~ “The Duchess,” says the Sunday column, “is a big name for somebody who finishes at the back.”
⟨random, variant 3⟩
  [MON-0836] The racing paper doesn’t mention you at all. Your name is in the results table, near the bottom, spelled right for once, and that one hurts the most.
⟨stress +4⟩

## luft.money.papers.gate · THE LONG LENS
⟨plays: after a race you lost where the noise overwhelmed you, while you have hyperacusis (one chance in two). Once.⟩

[=MON-0844] TITLE: THE LONG LENS
[=MON-0846] Someone at the racing paper had a long lens on the gates.
[=MON-0847] The photo runs on page two. The gates are open and every other runner is already gone. You’re a full stride behind with your head turned away from the noise, the way you’d flinch from a slap.
⟨if: you’ve started sound therapy⟩
  [MON-0848] Dr. Ono, your audiologist, asks if she can pin it up in the clinic. You say no. A week later you say yes.
⟨else⟩
  [MON-0849] You turn the page. Then you turn it back and make yourself look.
⟨stress +3⟩

## luft.money.papers.gate2 · THE FORM GUIDE
⟨plays: after another lost race where the noise overwhelmed you, once THE LONG LENS has run (30%). Repeatable every 16 turns. One of three at random.⟩

[=MON-0856] TITLE: THE FORM GUIDE
⟨random, variant 1⟩
  [MON-0859] The form guide, the page bettors study, has started putting a small symbol next to your name, the one for runners who are slow out of the gate. Somebody at the paper thinks that’s funny.
⟨random, variant 2⟩
  [MON-0860] A tipster on the racing page: “Leave Lüft off the top of your exacta. Put her second, in case she wakes up by the last 200 meters.”
⟨random, variant 3⟩
  [MON-0861] The racing paper prints the sectional times, every runner’s split for each 200 meters. Your first 200 is the slowest in the field by a distance. Nobody needed to print that, and they did it in bold.
⟨stress +2⟩

## luft.money.shop.earplugs · IMPRESSIONS
⟨plays: at the start of the turn after you buy the custom earplugs, in Japan.⟩

[=MON-0873] TITLE: IMPRESSIONS
[=MON-0873b] SUB: The audiology clinic, Shinjuku
[=MON-0875] The technician has cold hands and no small talk. “Head still. This will be cold, then very quiet, then warm. Don’t panic at the quiet part.”
[MON-0876] She fills each ear with soft blue putty from a syringe, and everything goes quiet except your heartbeat and your jaw creaking when you swallow. You nearly ask her to leave it in.
[=MON-0878] A week later the plugs come back in a little tin: two pink curls of silicone with a filter in each, the exact shape of the inside of your ears.
[=MON-0879] “They take off the top and leave the middle,” she says. “You’ll still hear everything, without the edges. And don’t sleep in them. Your tolerance has to keep building.”
[=MON-0880] You walk out into Shinjuku at rush hour.
⟨if: hyperacusis⟩
  [MON-0881] ~ Trains, car horns, the crossing chime, ten thousand pairs of shoes. All of it is there, and none of it hurts, and you laugh out loud on the sidewalk.
⟨stress −6, worth +1⟩

## luft.money.shop.panels · GRAY FOAM
⟨plays: at the start of the turn after you buy the soundproof panels.⟩

[MON-0888] TITLE: GRAY FOAM
[MON-0890] The panels come in a box taller than you: gray foam cut into little pyramids. They stink of glue.
⟨if: Khan lives with you, at Tracen⟩
  [MON-0892] Khan holds them against the wall while you tape, standing on her bed.
  [=MON-0893] khan: What are they for? Is it me? It’s me.
  [=MON-0894] player: It’s the corridor.
  [NEW] khan: Liar! It’s me.
  [NEW] player: It’s partly you.
  [CUT MON-0895] She tests them with one beat of the hand drum. They don’t help at all. She’s on your side of them.
  [MON-0896] khan: Ha! Too bad, my dear. I’m on this side of them! I’ll pray quieter. If I forget, I’ll bite my tongue till it bleeds.
⟨if: at Tracen⟩
  [MON-0899] That night you can’t hear the corridor. The doors stop, and so does the girl down the hall who cries into her keitai at one in the morning.
  [MON-0900] The radiator still knocks, but that’s all, and you sleep straight through to morning.
⟨else, if: you hailed the house (Bavaria)⟩
  [MON-0902] That night you can’t hear the corridor, squires and steel soles and all.
  [MON-0903] The two bells still get through at half past four, and nothing else does.
⟨else⟩
  [MON-0905] That night you can’t hear the street, or whatever the neighbors watch at full volume until two.
  [MON-0906] The fridge still hums, and that’s all, and you fall asleep to it.
⟨stress −5, energy +5⟩

## luft.money.shop.shoes · THE LAST
⟨plays: at the start of the turn after you buy the hand-lasted shoes, in Japan.⟩

[=MON-0914] TITLE: THE LAST
[=MON-0914b] SUB: A cobbler in Asakusa
[MON-0916] The cobbler is a very old man. He traces your feet on brown paper for the last, the wooden foot he’ll build your shoes around, and doesn’t say a word for twenty minutes.
[=MON-0917] Then he turns your old boots over and looks at the heels.
[MON-0918] ~ “You’ve run in steel. Your heel still comes down hard.”
[=MON-0919] player: Not anymore.
[=MON-0920] ~ “No steel, then.” He writes something on the paper. “Quiet soles. For you, quiet soles.”
[=MON-0921] Six weeks later they come in a box full of tissue paper. The first time you run in them on the outer track, you can’t hear your own feet.
⟨if: hyperacusis⟩
  [=MON-0922] You stop halfway down the back straight to check they’re still there.
⟨SPD +3, stress −3⟩

## DIARY · money entries
⟨plays: one diary entry is written at the end of a turn when its condition holds. In order: debt 100,000+ (one of two lines, every 12 turns); money sent home 100,000+; after the grandfather’s line; after the photo runs; after you threw a race.⟩

[MON-0932] DIARY: I owe {debt}. I wrote it on the inside of my wrist in ballpoint so I’d stop pretending. It came off in the shower, mostly.
[MON-0933] DIARY: Another statement came and I didn’t open it. I know what it says. It says more than last time.
[=MON-0936] DIARY: Sent money to Ibaraki again. I don’t even know what it’s for, sorry or thank you or what. Grandmother will write back about the weather either way.
[MON-0938] DIARY: “The roof is done. Come and look at it.” Nine words. I’ve counted them more times than the stairs. He wants me to come home..!
[MON-0940] DIARY: Page nine. I bought one copy at a kiosk where nobody knew me and read it on the platform. They got my age wrong too. Asleep, I look about twelve.
[MON-0942] DIARY: I watched the replay in the electronics shop window nine times. I can’t tell if I eased off. The man in the gray suit could.

## VOICE · the inner voice
⟨plays: the inner voice (???) cutting in after that speaker’s line in a scene, at most once a scene⟩

⟨after your grandmother⟩
[=MON-0946] LINE: She means his face. She always will.
⟨after your grandmother, when self-worth is under 35⟩
[=MON-0947] LINE: She’s being polite. They were always polite.
⟨after your grandfather⟩
[=MON-0948] LINE: Our daughter’s shame. Go on, old man. You’re thinking it.
⟨after a stranger, once you’ve taken the loan⟩
[=MON-0949] LINE: Everybody pays. He’s right about that much.
