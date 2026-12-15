# ROM · js/content/paths/eureka_luft/depth/romance.js · Romance with Khan, part 1 (source lines 1–526: the slow burn, Together and Steady, up to the roof before the hailing)

## Notes for the author
- Scope: source lines 1–526 only, the twenty scenes from THE OTHER SISTER to WHEREVER. THE TUNNEL onward belongs to the second writer.
- No scenes cut, none added, no mechanics changed. The effects in ⟨ ⟩ are copied from the code so the choices read right. New lines sit inside the arrays they belong to; two of them (SEGMENTS) sit inside the existing hyperacusis branch.
- Feelings out loud: the library scenes in THREE WORDS now say plainly what "bi chamd khairtai" means (I love you), which the old text never did, and the German branch gets Khan back from the library yelling what "Ich liebe dich" means. Khan gets a real speech in most scenes with feeling (THE SECOND ONE, THREE WORDS, MWAH, FORTY-ONE, the year notebook, WHEREVER). The quiet-gesture endings (the crooked collar, "says goodnight twice", the shirt under the pillow, "Hisame looks the other way", the old couple laughing) now end on somebody's line.
- Endings and counted gags: "seven times. You count.", "about four seconds… three", "about eleven times in a row" and "That makes it worse." are gone. SEGMENTS no longer ends on a mandarin segment.
- Khan never hurts your ears on purpose: in THIRTY-NINE TWO, "Say nothing" used to have her do the dawn prayer louder to prove she hadn't gone soft; now she embarrasses you at breakfast instead. In TYPHOON she bellows "Alive!" at the door, turned away from you, not in caps. In SEGMENTS' hyperacusis branch she sees your face after yelling back at Man O' War and apologizes.
- Horses are myth: the parcel from Mörön was "tied with horsehair"; it's goat-hair string now. AT THE RAIL's "two stalls down" and "handlers" are "two gates down" and "the gate staff", the same as KHL-1.
- Timing fix: THE SECOND ONE fires 2–9 turns after Together, so a month at the very least. "A few days later" / "It's been days" are now "weeks".
- Glosses at first mention: splits, Churchill Downs, the Institute (in both scenes that can be the first mention), "bi chamd khairtai", Japan Racing Live, aaruul (dried curd), the del, hailing. The ger is glossed in THE STEPPE (STO-2) and KHL-2, so the parcel doesn't gloss it again.
- Small new details, yours to keep or cut: Khan narrates race tapes in an impression of Itsuki-san (DEAD LEG); she prays for the dorm mother's knees (INSPECTION); a girl in the yard fights the vending machine (WHEREVER, a carwash moment); the year notebook's knots are said outright to be the days after she caught you drinking.
- In ONE, TWO, THREE "You were a goose" is now a plain complaint (she stepped on your feet nine times), since THE MIDDLE TABLE already has Khan calling Man O' War's laugh a goose.
- Spelling and units: apologise, practising, centimetres, draught, torch, flannel, paracetamol, queue, bins and round are now American (apologize, practicing, centimeters, draft, flashlight, washcloth, fever pills, line, trash, around); Fuchu is Fuchū; distances are numerals.
### Reviewer
- THE BOX (STO-2) now has Khan say "I love you" out loud after the kiss, which takes the surprise out of THREE WORDS on that path. Khan's line in the Mongolian branch now works either way ("I said it in Mongolian so you'd never have to answer"), but you may want to cut the BOX line or this scene's reveal.

### Fix pass
- AT THE RAIL: the mandarin bet and the "apologize to the field" lines are simpler now, and Khan just says she saw König's face instead of "König thinks with her whole face".
- THE MIDDLE TABLE: Khan's goose line lost the drainpipe, and in "You're louder than her" she now says you can laugh at her, only her, instead of the pig callback.
- Most similes are gone from narration (the dog in the trash, the kettle, the coat-hook eye rings, the Japan Cup bow, "back pay"). Two are left on purpose, both for noise or fear: rain "like gravel off a shovel" in TYPHOON and your heart "going like Khan's prayer drum" in FORTY-ONE. Khan's insults "like a goose", "like a folding chair" and "like a sick pigeon" stay, because that's how she talks.
- New Khan lines in place of decorative ones: in LAUNDRY she keeps the shirt because "it smells of you now"; in FORTY-ONE she says "Stop staring! I slept wonderfully." instead of the boulder line.
- Since your edit, THE BOX no longer has Khan say "I love you", so the Reviewer note above is out of date. Her KHL-2 mail "Hello! I love you. That will be all!" now waits until THREE WORDS has passed (your ruling; the code change is listed at the front).

### Round three
- Khan’s zeal lands at her big moments: THE SECOND ONE (she knelt on the roof every night until she couldn’t feel her knees), THREE WORDS (she’d have kept saying it “in the ground”), FORTY-ONE (she’ll break every bone in the pusher’s hand and give the pieces to the goddesses; Lüft: “…Dude.”), and WHEREVER, your scene, where she told the goddesses to take her eyes if she breaks the vow. That’s the one line I changed there.
- Smaller ones: in TYPHOON she spends till two telling you what the wind goddesses do to herders who forget to pray. In THE MIDDLE TABLE she’s asked the goddesses to rot Man O’ War’s teeth out, and Lüft says “What the fuck, Khan?”
- Check A PARCEL FROM MÖRÖN: Khan says her grandmother will want Lüft laid out for the birds on the hill behind the ger, “the old way”. That’s a real old Mongolian burial custom. Cut it if it feels too close to a real culture.
- The four LOCK lines here are lockText. The engine shows them in the inner voice instead of the requirement (engine/scenes.js:150), so they stay in her voice. To show “Self-worth 30+” instead, delete the lockText in the code.

## luft.romance.burn.paper · THE OTHER SISTER
⟨plays: an evening when you drop by Khan's side of the room, half the time, once. Only at romance stage Thorn in your side, in Room 214, before she's moved out or left you.⟩
[=ROM-0066] TITLE: THE OTHER SISTER
[=ROM-0066b] SUB: Room 214
[ROM-0068] Khan has taped this week’s racing paper to the wardrobe door. Under your name it says “the other sister,” and she’s gone over it twice in red pen so you can read it from your bed.
[ROM-0069] Over König’s name she’s drawn a big crown.
[ROM-0070] khan: They think you’re the spare! And I agree with them! A spare duchess on two spare little legs. Read it every morning until it makes you sick.
⟨choice⟩
  [=ROM-0072] CHOICE: Tear it down. ⟨rivalry Khan +4⟩
    [ROM-0073] It comes away in three pieces. She watches you do it with her chin in her hands, grinning.
    [ROM-0073b] khan: There it is! That face! Wear it to the gate on Sunday and scare somebody.
  [=ROM-0074] CHOICE: “Say that again.” ⟨rivalry Khan +3, bond +2⟩
    ⟨if: you've seen THE LINE (the tape down the middle of the room)⟩
      [ROM-0076] You cross the tape down the middle of the room. She doesn’t get off her bed, so you end up standing right over her.
    ⟨else⟩
      [ROM-0077] You end up standing right over her bed. She doesn’t move an inch.
    [ROM-0078] khan: (slower, smiling up at you) A spare. Duchess.
    [ROM-0079] You’re close enough to see a chip out of one of her front teeth. Your heart’s pounding, and you don’t want to think about why, and neither of you steps back until the radiator knocks.
    [NEW] player: You’re a fucking menace, you know that?
  [=ROM-0081] CHOICE: Get into bed and switch the light off. ⟨rivalry Khan +2, WIL +2⟩
    [ROM-0082] She reads it out to the dark five more times anyway, leaning on a different word every time.
⟨if: deaf (Silence)⟩
  [ROM-0084] An hour later you’re still awake and furious, and over on her side her shoulder is going up and down, slow and even. She called you a spare and then fell asleep, and you could honestly kill her.
⟨else⟩
  [ROM-0085] An hour later you’re still awake and furious, and over on her side she’s breathing slow and even. She called you a spare and then fell asleep, and you could honestly kill her.

## luft.romance.burn.collar · BY THE COLLAR
⟨plays: when you spend time with Khan (Social), half the time, once. Thorn in your side, on campus, before she's left you. SPD +3, rivalry Khan +2.⟩

[=ROM-0091] TITLE: BY THE COLLAR
[=ROM-0091b] SUB: The training track
[ROM-0093] According to Khan you’ve been stretching too long, so she grabs you by the collar and marches you to the start line.
[ROM-0094] khan: Lazy, lazy duchess! The goddesses have watched you touch your toes for twenty minutes. All three of them have dozed off!
[NEW] player: Get off me, dude, what the hell.
[ROM-0095] You shove her off. She laughs and grabs your collar again.
⟨if: deaf (Silence)⟩
  [ROM-0096] She stands at the rail holding up your split on a piece of card every 200 meters, the time for each stretch. Every one is a lie, slower than you know you ran.
⟨else⟩
  [ROM-0097] She yells your split from way down the rail every 200 meters, the time for each stretch. Every one is a lie, slower than you know you ran.
[ROM-0098] You run the 1,000 out of spite. It’s your fastest all month.
[ROM-0100] In the shower afterwards it hits you that Khan only touches you when she’s trying to make you angry, and that you’ve started waiting for it.
[ROM-0101] khan: (from the next stall) The last split was real, by the way! That one was all you!

## luft.romance.burn.shirt · LAUNDRY
⟨plays: an evening with Khan, half the time, once. Something there, in Room 214, before she's left you.⟩

[=ROM-0108] TITLE: LAUNDRY
[=ROM-0108b] SUB: Room 214
[ROM-0110] The laundry came back from the dorm machines mixed up again, and you’re halfway through your reading before you notice the T-shirt you pulled on is hers.
[ROM-0111] It’s too big in the shoulders and smells of sandalwood and the cheap soap she likes.
[ROM-0112] You don’t take it off, and you’re not going to think about why.
[ROM-0113] Khan comes back from the showers with a towel on her head, sees it, and stops dead in the doorway, and for once in her life she has nothing to say.
[ROM-0114] khan: That’s… That’s mine.
[NEW] Your ears go hot.
⟨choice⟩
  [=ROM-0116] CHOICE: “I know.” ⟨bond Khan +4 · sets khanShirt⟩
    [ROM-0117] She opens her mouth, shuts it again, and gets into bed facing the wall.
    [ROM-0117b] khan: (at lights out, to the wall) Goodnight. … Goodnight, I said! I hope it itches, you little thief.
  [=ROM-0118] CHOICE: “It was on my side.” ⟨rivalry Khan +3, bond +2⟩
    [ROM-0119] khan: Everything ends up on your side! My mandarins! My red pen! My good socks, twice! Half my thoughts, all day long! It’s disgraceful!
    [=ROM-0119b] She doesn’t ask for the shirt back.
  [ROM-0120] CHOICE: Change in the bathroom down the hall and give it back. ⟨rivalry Khan +2⟩
    [ROM-0121] You hand it to her folded. She shoves it under her pillow.
    [NEW] khan: Don’t look at me! It’s my shirt. It smells of you now, and I’m keeping it there.

## luft.romance.burn.typhoon · TYPHOON
⟨plays: a turn in September or October, 60% of the time, at Something there, in Room 214, before Khan has confessed. One of Khan's arc scenes (at most one a turn). bond Khan +4, rivalry +2, stress −3 · sets khanAlmost.⟩

[=ROM-0128] TITLE: TYPHOON
[=ROM-0128b] SUB: Room 214 · the power’s out
[ROM-0130] The typhoon comes in after dark. By nine the power’s out, and the dorm mother is going door to door with a flashlight telling everybody to stay away from the windows.
⟨if: deaf (Silence)⟩
  [=ROM-0132] The building leans over in the gusts and comes back. Through the floor you can feel the window frame shuddering in its putty.
  [ROM-0133] Khan lights one candle in front of the goddesses and sits down on the floor with her back against your bed.
  [ROM-0134] At some point she turns around. Then her forehead is against yours, and you honestly don’t know which one of you did that.
⟨else, if: hyperacusis⟩
  [=ROM-0136] !! The wind starts screaming through the gap in the window frame.
  [ROM-0137] It holds one note, then a higher one, and the rain hits the glass like gravel off a shovel, over and over.
  [ROM-0138] You’re on the floor between the beds with your hands over your ears, and you don’t remember getting down there.
  [ROM-0139] Khan gets one candle lit on the shelf, then kneels down in front of you and puts her hands over yours. She doesn’t say a word, and she doesn’t take them away.
  [ROM-0140] At some point her forehead is against yours, and you honestly don’t know which one of you did that.
⟨else⟩
  [ROM-0142] The wind howls through the gap in the window frame. Khan lights one candle in front of the goddesses and sits down on the floor with her back against your bed.
  [ROM-0143] At some point she turns around. Then her forehead is against yours, and you honestly don’t know which one of you did that.
[ROM-0145] The candle flame is lying sideways in the draft. She’s close enough that you can feel her breathing, and you both know what happens if either of you moves.
[=ROM-0146] PROMPT: Neither of you moves.
  [=ROM-0147] CHOICE: Stay exactly where you are.
    [ROM-0147b] You stay. So does she. Her thumb moves once along your jaw and stops, and you can feel her hand shaking.
  [=ROM-0148] CHOICE: Say her name.
    [=ROM-0149] player: Khan.
    [ROM-0150] khan: (barely) Don’t. Please, cutie. If you say anything I’ll have to answer it, and I’m not ready. I’ve been not ready for months. The goddesses aren’t ready either..!
[ROM-0153] Then the lights come back on, all at once, and the dorm mother bangs on the door to ask if everyone in 214 is alive.
[ROM-0154] Khan is back on her own bed before the door’s even open.
[ROM-0155] khan: (bellowing at the door, turned away from you) Alive! Both of us! The goddesses send their regards!
[ROM-0157] Until two in the morning she tells you what the goddesses of the wind do to herders who forget to pray, skin first, then the rest, and she doesn’t look at you once. You almost kissed. You both know it, and neither of you will ever say so.
[ROM-0158] khan: (at breakfast, not looking up) Pass the soy sauce, you damp little heretic.

## luft.romance.burn.fever · THIRTY-NINE TWO
⟨plays: a turn, 35% of the time, at Thorn or Something there, in Room 214, when Khan's bond is 35+ and your energy is 30 or lower. Arc scene. energy +8, stress −4.⟩

[=ROM-0165] TITLE: THIRTY-NINE TWO
[=ROM-0165b] SUB: Room 214
[ROM-0167] You come back from the track shivering. By nine the nurse’s thermometer says thirty-nine point two, and she sends you to bed with two fever pills.
[=ROM-0168] Khan is unbearable for about ten minutes. She wants to pray over you. She wants to fetch her grandmother’s remedy, which is mutton fat.
[NEW] khan: Mutton fat, rubbed on the chest! My grandmother cured a whole family of herders with it, and their goat! Hold still–
[NEW] player: Touch me with that shit and I’ll die on purpose.
[=ROM-0169] Then she sees you can’t lift your head, and stops.
⟨if: hyperacusis⟩
  [ROM-0170] After that she does everything without a sound. The washcloth on your forehead just keeps turning cold again, all night.
⟨else⟩
  [ROM-0171] After that you only know she’s there because the washcloth on your forehead keeps turning cold, all night.
[ROM-0173] You wake at three. The fever’s broken, and you’re soaked.
[ROM-0174] Khan is asleep on the floor, sitting up, with her head on the edge of your mattress and her hand around your wrist.
[ROM-0175] You could move your hand. You don’t, because you don’t want to.
[ROM-0177] In the morning she’s kneeling at the shelf, praying, and says nothing about it.
⟨choice⟩
  [=ROM-0179] CHOICE: “You slept on the floor.” ⟨bond Khan +4⟩
    [ROM-0180] khan: I was praying! You were in the way.
    [=ROM-0180b] player: You were holding my wrist.
    [ROM-0180c] khan: Taking your pulse, my dear! It was the most boring pulse in Japan, and I fell asleep counting it, and that’s all, and the goddesses can vouch for me.
    [NEW] She says it to the goddesses, not to you, and the tips of her ears are bright red.
  [=ROM-0181] CHOICE: Say nothing about it. ⟨bond Khan +2, rivalry +2⟩
    [ROM-0182] At breakfast she tells the whole table how loud you snore, so nobody thinks she’s gone soft on you.

## luft.romance.burn.table · THE MIDDLE TABLE
⟨plays: a turn, 30% of the time, at Something there, during the Program, while you share a room, if Man O' War's bond is 25+ and she hasn't dropped you. Arc scene.⟩

[=ROM-0190] TITLE: THE MIDDLE TABLE
[=ROM-0190b] SUB: The cafeteria, then Room 214
[ROM-0192] At lunch Man O’ War tells a story about a pig that got into the stewards’ room at Churchill Downs, the big track in Kentucky, and you laugh out loud. In the cafeteria. In front of people.
[=ROM-0193] Across the room, Khan puts her spoon down.
[=ROM-0195] That evening she’s very loud about nothing in particular.
[ROM-0196] khan: That girl laughs like a goose! Have you noticed? You must have noticed, you were sitting right next to her! I’ve asked the goddesses to rot her teeth out.
[ROM-0197] player: What the fuck, Khan? Are you jealous?
[ROM-0198] khan: Jealous! Of a goose! I serve three goddesses, my gloomy one. I have a timetable. Prayer, training, scripture, training, prayer, sleep. When would I fit in jealous?
[=ROM-0199] She goes back to her scripture. She’s holding it upside down.
⟨choice⟩
  [ROM-0201] CHOICE: “It was a really good pig story.” ⟨rivalry Khan +4⟩
    [ROM-0202] khan: It was a mediocre pig!
    [ROM-0202b] She reads the upside-down scripture at you, with enormous feeling, until lights out.
  [=ROM-0203] CHOICE: “You’re louder than her.” ⟨bond Khan +4⟩
    [=ROM-0204] khan: (turning the book the right way up) Much louder.
    [ROM-0204b] khan: I’m the loudest girl you’ll ever meet! And you can laugh at me whenever you like. Only me!
    [ROM-0204c] She goes to sleep humming, extremely pleased with herself.

## luft.romance.burn.gate · AT THE RAIL
⟨plays: before a race, 30% of the time, at most once every 16 turns, at Thorn or Something there, through Program year 3, when Khan is there and hasn't moved out. Once you're Together, AT THE GATE (khan_life.js) takes over. Race bonus “Khan wound you up at the gate” (WIL ×1.03), rivalry Khan +1.⟩

[=ROM-0212] TITLE: AT THE RAIL
⟨if: Khan is running in this race⟩
  [ROM-0214] Khan’s two gates down. While the gate staff fuss with the doors she leans out as far as they’ll let her.
⟨else⟩
  [ROM-0215] Khan has gotten herself to the rail right by the gate. Nobody has managed to stop her.
⟨if: deaf (Silence)⟩
  [=ROM-0216] She knows you can’t hear her, so she says it slowly enough to read off her lips.
⟨random, variant 1⟩
  [ROM-0218] khan: Your sister says you run like a folding chair!
  [ROM-0218b] player: She never said that, dude.
  [ROM-0218c] khan: She thought it! I saw her face!
⟨random, variant 2⟩
  [ROM-0219] khan: I bet the girl on your outside a mandarin that you’d finish behind her!
  [ROM-0219b] khan: So lose, duchess! I want that mandarin!
⟨random, variant 3⟩
  [ROM-0220] khan: The Second Goddess saw your warm-up! She’s embarrassed for you. I’m going to apologize to the other girls for her, one by one.
  [NEW] player: Don’t you dare.
⟨if: romance stage Something there⟩
  [ROM-0222] You glare at her. For half a second, right before the grin, she looks scared she’s gone too far.
⟨else⟩
  [ROM-0223] You glare at her, and she grins, delighted.
[=ROM-0224] LABEL: Khan wound you up at the gate

## luft.romance.second · THE SECOND ONE
⟨plays: a turn, 70% of the time, one to four and a half months (2–9 turns) after you and Khan get Together, when she's where you are. Arc scene, once.⟩

[=ROM-0235] TITLE: THE SECOND ONE
[ROM-0235b] SUB: A few weeks later
[ROM-0237] It’s been weeks since the first kiss, and neither of you has done it again.
⟨if: Room 214⟩
  [ROM-0238] Khan has gone strange. She’s polite. On Tuesday she knocked on the door of her own room. She asked if she could sit on your bed, and then sat on the floor.
⟨else⟩
  [ROM-0239] Khan has gone strange. She’s polite. She keeps turning up at your door to talk about the weather, which she has never once done in her life.
[ROM-0240] Tonight she plants herself in front of your desk with her hands behind her back.
[ROM-0241] khan: I would like to formally request a second kiss. I’ve been so polite. It’s been killing me! So. One more, if it pleases you.
[ROM-0242] player: F-Formally..?
[ROM-0243] khan: I prayed about it! Every night this week, on my knees on the roof, until I couldn’t feel them. The First Goddess said ask. The Second said ask nicely, and I resent her for it.
[=ROM-0244] PROMPT: She’s still got her hands behind her back.
  [=ROM-0245] CHOICE: Kiss her. ⟨bond Khan +3⟩
    [ROM-0246] You stand up and do it before she can start her next sentence. She squeaks.
    [ROM-0246b] khan: Oh! Granted! Wonderful! I’m writing down the date, don’t you dare forget it!
  [=ROM-0247] CHOICE: Make her ask nicely. ⟨bond Khan +2, rivalry +2⟩
    [ROM-0249] khan: (through her teeth) Please. My prickly, unbearable little… please.
    [=ROM-0250] player: That’ll do.
    [=ROM-0251] She kisses you so hard your chair tips back against the desk.
  [=ROM-0253] CHOICE: “You don’t have to ask.” ⟨a kind reply · needs self-worth 30+ · bond Khan +3, self-worth +2⟩
    [=ROM-0253b] LOCK: Make it easy and she’ll stop wanting it.
    [ROM-0254] She stares at you. Then she kisses you all over your stupid face, one for every day she had to be polite.
⟨if: Room 214⟩
  [ROM-0256] By breakfast she’s back to full volume. She kisses the top of your head in the line for rice, in front of half the corridor, and the first-year behind you goes bright red.
⟨else⟩
  [ROM-0257] By morning she’s back to full volume, and she kisses you good morning without asking.

## luft.romance.love · THREE WORDS
⟨plays: a turn, 40% of the time, four months or more (8+ turns) after Together, while you live under one roof (Room 214, or the flat or the Institute if she followed you after the hailing). Arc scene. The choice sets khanLoveSaid.⟩

[=ROM-0265] TITLE: THREE WORDS
[=ROM-0265b] SUB: Lights out
⟨if: deaf (Silence)⟩
  [ROM-0267] Every night for weeks, right before she goes to sleep, Khan takes your hand and writes the same thing on your palm with one finger. Three words, in letters you don’t know.
⟨else⟩
  [ROM-0268] Every night for weeks, right before she goes to sleep, Khan says the same three Mongolian words into the dark. It’s the quietest thing she says all day.
[ROM-0269] You figured it was a prayer. She’s got a prayer for everything, even one just for your left knee.
[ROM-0270] Then one night she’s too tired to pray at all, and she still gives you the three words. They aren’t a prayer.
⟨if: deaf⟩
  [ROM-0272] The next night you copy the shapes off your palm onto a receipt before you forget them.
⟨if: you hailed the house (Bavaria)⟩
  [ROM-0274] The library at the Institute, the house’s school, has one book on Mongolian: a grammar from 1911, in German.
  [ROM-0275] It takes you an afternoon. Bi, “I.” Chamd, “to you.” Khairtai, “loving.” Bi chamd khairtai. I love you.
  [ROM-0276] You check it twice, sure you’ve got it wrong. You haven’t. She’s been saying I love you every night for weeks, and you thought it was about your knee. The librarian asks if you need a chair.
⟨else⟩
  [ROM-0278] The city library in Fuchū has one Mongolian dictionary, on the bottom shelf, and nobody’s ever checked it out.
  [ROM-0279] It takes you an afternoon and a headache. Bi, “I.” Chamd, “to you.” Khairtai, “loving.” Bi chamd khairtai. I love you.
  [ROM-0280] You check it twice, sure you’ve got it wrong. You haven’t. She’s been saying I love you every night for weeks, and you thought it was about your knee. The librarian asks if you’re all right.
⟨if: deaf⟩
  [=ROM-0283] That night she writes it on your palm again.
⟨else⟩
  [=ROM-0283b] That night she says it again.
[=ROM-0284] PROMPT: She’s nearly asleep.
  [=ROM-0285] CHOICE: Say it back, in Mongolian. ⟨needs self-worth 30+ · bond Khan +6, self-worth +2, stress −5⟩
    [=ROM-0285b] LOCK: Say that. To her. Out loud. Who do you think you are?
    [=ROM-0288] Your vowels are wrong. All of them.
    [ROM-0289] She sits up so fast she cracks her head on her shelf.
    [ROM-0290] khan: Who told you?!
    [ROM-0291] player: N-Nobody. A dictionary.
    [NEW] khan: A dictionary! You went to a library, for me! You won’t even walk to the konbini for yourself! I said it in Mongolian so you’d never have to answer. I’d have said it every night until they buried me, and kept saying it in the ground!
    [ROM-0292] She says it again, slowly, and makes you say it back until you get it right. It takes most of an hour. She cries through the second half and swears she isn’t.
  [=ROM-0294] CHOICE: Say it back, in German. ⟨needs self-worth 30+ · bond Khan +5, self-worth +2, stress −4⟩
    [=ROM-0294b] LOCK: Say that. To her. Out loud. Who do you think you are?
    [=ROM-0297] player: Ich liebe dich.
    [ROM-0298] khan: (half asleep) Mm..? What’s that mean?
    [=ROM-0299] player: Look it up.
    [=ROM-0300] She’s at the library when it opens. You hear about it from three separate people.
    [NEW] khan: (that evening, bursting in) It means I love you! You said I love you, in German, and then you went to sleep?! You heartless, wonderful… Say it again. I’m awake now!
  [=ROM-0302] CHOICE: Let her think it’s still a prayer. ⟨sets khanLoveSaid: not⟩
    [ROM-0303] She’s asleep in minutes. You lie awake a long time saying the three words in your head. You can’t believe you’re somebody who gets to say them.

## luft.romance.stairs · FORTY-ONE
⟨plays: the morning after you dream of the stairs, 70% of the time, when you're Together and under one roof. Arc scene. stress −6, self-worth +1, bond Khan +3.⟩

[=ROM-0311] TITLE: FORTY-ONE
[=ROM-0311b] SUB: Four in the morning
[ROM-0313] The east staircase at the Institute in Bavaria, forty-one steps, and a hand between your shoulder blades. You wake before the bottom, like always, with your heart going like Khan’s prayer drum.
⟨if: Room 214⟩
  [ROM-0314] Before you’ve got your breath back Khan is out of her bed and into yours. It’s ninety centimeters wide. She doesn’t care.
⟨else⟩
  [ROM-0315] Before you’ve got your breath back, Khan has rolled over and wrapped herself around you from behind, knees and all.
⟨if: Numb⟩
  [=ROM-0316] You don’t feel much of anything these days. You can feel her feet, though. They’re freezing.
⟨else⟩
  [ROM-0317] Her feet are freezing. She smells of incense and toothpaste.
⟨if: deaf (Silence)⟩
  [ROM-0319] She doesn’t try to talk. She counts on your back with one finger instead, a tap for each stair, starting at the bottom and going up.
⟨else⟩
  [=ROM-0321] khan: (low, into your neck) How many?
  [=ROM-0322] player: Forty-one.
  [ROM-0323] khan: Then we walk back up. Slowly, together. I’m right behind you, and nobody gets near your back but me.
  [NEW] khan: And one day I’ll find whoever pushed you, and break every bone in the hand they did it with, and give the pieces to the goddesses.
  [NEW] player: …Dude.
  [NEW] khan: One.
  [ROM-0324] She keeps going, one stair for every breath you take.
[ROM-0326] You fall asleep somewhere in the thirties. She doesn’t. In the morning there are dark rings under her eyes.
[NEW] khan: Stop staring! I slept wonderfully. Get dressed.

## luft.romance.eve.waltz · ONE, TWO, THREE
⟨plays: an evening with Khan, 60% of the time, once, when you're Together and under one roof. CHA +2, stress −3.⟩

[=ROM-0333] TITLE: ONE, TWO, THREE
[ROM-0335] Khan finds out the house made you learn to waltz when you were seven, and she won’t let it go.
[ROM-0336] khan: Teach me! Now! The goddesses have never seen a waltz, and it’s my duty to show them!
⟨if: deaf (Silence)⟩
  [ROM-0337] There’s no music, and you couldn’t hear it if there were. You count it out on her shoulder with your fingers instead: one, two, three.
⟨else⟩
  [=ROM-0338] There’s no music. You count it under your breath, the way the dancing master used to, with his stick tapping on the parquet.
[=ROM-0339] She treads on your feet and insists on leading, because the goddesses, she says, don’t go backwards for anybody.
[ROM-0340] Somewhere around the twentieth lap she stops fighting it, and all of a sudden you’re waltzing.
⟨if: Room 214⟩
  [ROM-0341] It’s three steps from the wardrobe to the window. You turn there every time, and she laughs every time.
[ROM-0342] At the end she doesn’t let go. She puts her forehead against yours, and you sway there, not counting anything.
[=ROM-0343] khan: (low) Again tomorrow?
⟨choice⟩
  [=ROM-0345] CHOICE: “Again tomorrow.” ⟨bond Khan +3⟩
    [=ROM-0345b] You kiss her before she can ask about the day after.
  [=ROM-0346] CHOICE: “You were terrible.” ⟨bond Khan +2, rivalry +2⟩
    [ROM-0347] khan: I was magnificent! I was a swan!
    [ROM-0347b] player: You stepped on my feet nine times, dude.
    [ROM-0347c] She kisses you anyway, deeply offended.

## luft.romance.eve.mwah · MWAH
⟨plays: an evening with Khan, 60% of the time, once, when you're Together and still have hyperacusis.⟩

[=ROM-0355] TITLE: MWAH
[=ROM-0357] On her way past your chair Khan kisses you on the cheek, a big smacking one, right next to your ear.
[ROM-0358] !! The smack of her kiss lands right in your ear.
[ROM-0359] She’s horrified.
[NEW] khan: I forgot your poor ears, my dear! You looked so grumpy and kissable, and I got excited. I’ll never forgive myself. Never!
[NEW] player: It’s fine, dude. Calm down.
[ROM-0360] She spends the rest of the evening practicing silent kisses on the back of her own hand, and makes you score them.
[=ROM-0361] khan: That one?
[=ROM-0362] player: Six. Too wet.
[=ROM-0363] khan: That one?
[ROM-0364] player: Four. I heard it, dude.
[ROM-0365] khan: You did not hear that one..! I didn’t even hear that one!
[ROM-0366] Around ten she crosses the room and tries one on your cheek, and you don’t hear a thing.
⟨choice⟩
  [=ROM-0368] CHOICE: “Ten.” ⟨a kind reply · bond Khan +3, stress −3⟩
    [ROM-0368b] khan: Liar! You liar!
    [ROM-0368c] She looks so happy about it you have to look away.
  [=ROM-0369] CHOICE: “Eight. Needs work.” ⟨bond Khan +2, rivalry +2⟩
    [ROM-0369b] khan: Then I’ll work! I’ll work all night!
    [ROM-0369c] She practices on you until you fall asleep, and writes the scores down her arm in pen.

## luft.romance.eve.deadleg · DEAD LEG
⟨plays: an evening with Khan, 60% of the time, once, when you're Together and she's around. stress −4, bond Khan +2.⟩

[=ROM-0376] TITLE: DEAD LEG
[ROM-0378] You’re watching race tapes with the sound off. Khan does the commentary in a terrible impression of Itsuki-san from Japan Racing Live until she falls asleep with her head on your thigh.
[=ROM-0379] You don’t move for two hours.
⟨if: deaf (Silence)⟩
  [ROM-0380] Her mouth’s hanging open. Every so often her eyebrows shoot up at something in a dream.
⟨else⟩
  [ROM-0381] She snores. Of course she snores. It’s small and whistly, and it doesn’t bother you at all. You kind of like it.
[ROM-0382] You try counting her eyelashes, lose count past sixty, and start over, and you’d honestly be happy doing that all night.
[=ROM-0383] Your leg went dead an hour ago. You leave it dead.
[ROM-0384] khan: (waking) Did I sleep? I never sleep! Why didn’t you wake me, you traitor?
[=ROM-0385] player: I couldn’t feel my leg.
[=ROM-0386] She thinks that’s the funniest thing she’s ever heard, and makes you try to stand up so she can watch.
[NEW] Your leg folds and you go down sideways onto her bed.
[NEW] khan: Again! Do it again, cutie, I missed the beginning!

## luft.romance.eve.beds · INSPECTION
⟨plays: an evening with Khan, 60% of the time, once, when you're Together in Room 214. bond Khan +3, stress −3.⟩

[=ROM-0393] TITLE: INSPECTION
[=ROM-0393b] SUB: Room 214
[ROM-0395] While you’re at the track, Khan shoves the two beds together. She says the goddesses prefer it.
[ROM-0396] On Friday the dorm mother does her inspection, stares at the beds for a good while, and pushes them apart.
[=ROM-0397] On Saturday Khan pushes them back.
[ROM-0398] It goes on like that for three weeks. Neither of them says a word about it.
[ROM-0399] In the end the dorm mother leaves a note on your pillow, in very neat pencil.
[ROM-0400] ~ “Beds stay where the dormitory put them. Forty centimeters apart. I measured.”
[ROM-0401] khan: A worthy enemy! I respect her enormously. I’m going to pray for her knees.
[ROM-0402] That night Khan measures the gap again with your ruler. Forty centimeters, exactly. Then she lies down, stretches her arm across it and grabs your hand.
[NEW] khan: There. Forty centimeters, and I can still reach. Goodnight, duchess, and don’t you dare let go first.

## luft.romance.soc.umbrella · THE UMBRELLA
⟨plays: when you spend time with Khan (Social), half the time, once, when you're Together anywhere but Bavaria. stress −3.⟩

[=ROM-0409] TITLE: THE UMBRELLA
[ROM-0409b] SUB: Fuchū · rain
[ROM-0411] It starts pouring on the walk back from town. Khan has an umbrella. You don’t.
⟨if: hyperacusis⟩
  [ROM-0413] !! Rain drums on the umbrella a hand’s width above your head.
  [ROM-0414] Khan takes one look at your face, folds the umbrella up and gives it to a schoolboy at the crossing.
  [=ROM-0415] You walk the rest of the way in the rain. She holds your hand the whole way and pretends it’s so you won’t slip.
⟨else⟩
  [ROM-0417] She holds it so all of it is over you. By the station she’s soaked all down one side.
  [ROM-0418] player: You’re getting wet, dude.
  [ROM-0419] khan: The goddesses love a wet servant! It shows commitment. Get closer, why are you standing so far away?
[ROM-0421] At the bus stop she kisses you with rain running off the end of her nose. An old man in the line says something to his wife, and his wife laughs.
[NEW] khan: (to the old man, delighted) She’s mine! Isn’t she lovely? Look at her, she’s soaked!
[NEW] player: Khan. Bus.

## luft.romance.soc.finish · THE POST
⟨plays: when you spend time with Khan (Social), half the time, once, when you're Together on campus. SPD +2.⟩

[=ROM-0428] TITLE: THE POST
[=ROM-0428b] SUB: The training track
[ROM-0430] Khan waits at the finishing post with a towel while you run your last 1,000.
[=ROM-0431] You come past her blowing hard, and she kisses you before you’ve stopped moving. You’re soaked in sweat, and now so is she.
[=ROM-0432] Hisame clicks her stopwatch.
[=ROM-0433] trainer: That wasn’t in the plan.
[=ROM-0434] khan: It was in mine!
[ROM-0435] trainer: Good split. Do it again, kid, without the interruption.
[NEW] player: Seriously?
[ROM-0436] You run it again. Khan’s at the post again, and Hisame turns around and writes on her clipboard until you’re done.
[NEW] trainer: Faster. Cool down, both of you.

## luft.romance.soc.segments · SEGMENTS
⟨plays: when you spend time with Khan (Social), half the time, once, when you're Together in Room 214 during the Program, once you've met Man O' War and she hasn't dropped you.⟩

[=ROM-0443] TITLE: SEGMENTS
[=ROM-0443b] SUB: The cafeteria
[ROM-0445] Khan peels a mandarin at lunch and feeds it to you a segment at a time, in public, because you “eat like a sick pigeon.”
[ROM-0446] You let her. You don’t know when you started letting her, or why you like it so much.
[ROM-0447] From the middle table, Man O’ War cups her hands around her mouth.
[=ROM-0448] manowar: GET A ROOM!
[=ROM-0449] khan: WE HAVE ONE! IT’S 214!
⟨if: hyperacusis⟩
  [ROM-0450] !! Man O’ War’s yell crosses the room, and Khan’s answer goes off beside your ear.
  [NEW] khan: (seeing your face, dropping into her seat) Sorry! Sorry, cutie. She started it.
[ROM-0451] The whole cafeteria laughs. Khan stands up and bows to every table, and you want to crawl under yours.
[NEW] player: I’m never eating lunch with you again.

## luft.romance.steady.del · A PARCEL FROM MÖRÖN
⟨plays: a turn, 40% of the time, once you're Steady (the stage after Together), she hasn't left you and she's where you are. Arc scene. bond Khan +4, stress −5; both choices set khanDel.⟩

[=ROM-0457] TITLE: A PARCEL FROM MÖRÖN
[=ROM-0457b] SUB: Addressed to two
[ROM-0459] A parcel comes from Khan’s grandmother in Mörön, up in northern Mongolia, wrapped in a flour sack and tied with goat-hair string. Both your names are on it, yours spelled three different ways.
⟨if: you were there when the last parcel came⟩
  [=ROM-0460] Last time there was tea and dried curd. There’s tea and curd again, and under them, a coat.
⟨else⟩
  [ROM-0461] Inside there’s a brick of tea, a bag of aaruul, dried curd hard enough to crack a tooth, and under them, a coat.
[ROM-0462] It’s a del, the long Mongolian coat that wraps across the front: deep blue, quilted, with a high collar and a yellow sash, cut for a girl your height and half Khan’s width.
[=ROM-0463] khan: (reading the letter) She says the German girl will be cold. She says, tell her there’s a place for her by the stove in the ger.
[=ROM-0464] khan: She says...
[ROM-0465] Khan stops reading out loud and goes red to the ears.
[=ROM-0466] player: What?
[=ROM-0467] khan: She says it’s about time.
[NEW] khan: She’s never said that about anybody! Not even about me!
⟨choice⟩
  [=ROM-0469] CHOICE: Put it on. ⟨self-worth +2⟩
    [ROM-0471] It fits. Khan ties the sash for you, three times around, and steps back to look.
    [ROM-0472] khan: Oh no. Oh, no, no. Look at you! You look like one of us! She’s going to steal you from me, I know it.
    [NEW] khan: She’ll want you on the hill behind the ger when you die, laid out for the birds with the rest of us, the old way. I’ll write and tell her yes.
    [NEW] player: Dude. It’s a coat.
    [ROM-0473] She takes a picture with a disposable camera, mails a print to Mörön and keeps one in her wallet.
  [=ROM-0475] CHOICE: “Tell her thank you.”
    [ROM-0476] khan: Tell her yourself! I’ll teach you the words.
    [ROM-0476b] It takes a week. The letter you send is four lines long. Khan says it’s perfect, which it isn’t, and copies it out to keep.

## luft.romance.year · THREE HUNDRED AND SIXTY-FIVE
⟨plays: a turn, a year (24 turns) after you got Together, when she's where you are. Arc scene. stress −6. The choice sets khanYearWord.⟩

[=ROM-0484] TITLE: THREE HUNDRED AND SIXTY-FIVE
[=ROM-0484b] SUB: A year
[ROM-0486] Khan gives you a school notebook with a rubber band around it.
⟨if: you found her old notebook (THE NOTEBOOK)⟩
  [ROM-0487] For a second your stomach drops, because the last notebook of hers you found had four girls in it who all ended up hating her. Then you see it’s new, and pale blue.
[ROM-0488] There’s one word on every line, in her enormous capitals, one for every day since the first kiss.
[=ROM-0489] ~ IMPOSSIBLE. IMPOSSIBLE. STILL IMPOSSIBLE. PRICKLY. PRICKLY (AFFECTIONATE).
[=ROM-0490] ~ Further in: RADIANT, crossed out. SULKY. A MIRACLE. A WEDNESDAY. VIRULENT. MINE.
⟨if: she's seen you relapse⟩
  [ROM-0491] ~ For a few days in a row there’s no word, only a knot in red pen. Those are the days after she caught you drinking.
[=ROM-0492] The last line is blank.
[ROM-0493] khan: I left today for you, prickly. You pick.
[=ROM-0494] PROMPT: Day three hundred and sixty-five.
  [=ROM-0495] CHOICE: “Hers.” ⟨needs self-worth 35+ · bond Khan +5, self-worth +2⟩
    [=ROM-0495b] LOCK: Write that where she can read it? You’d never live it down.
    [=ROM-0497] You write it in small letters under all her big ones.
    [ROM-0497b] She reads it, shuts the notebook, and hugs it to her chest.
    [NEW] khan: You can’t take it back. It’s in pen! Hers! You wrote hers! Oh, goddesses, I’m going to be unbearable about this for a hundred years.
  [=ROM-0498] CHOICE: “Tired.” ⟨bond Khan +3⟩
    [ROM-0499] khan: Honest! I’ll allow it. You were tired all year, and you still got up every morning.
    [ROM-0499b] She draws a tiny bed next to it, with two heads on the pillow.
  [=ROM-0500] CHOICE: “Lucky.” ⟨bond Khan +4, self-worth +1⟩
    [ROM-0501] khan: Lucky! From you! From the gloomiest girl in two countries! I’ll have it framed.
    [ROM-0501b] She doesn’t frame it. She leaves it open in front of the goddesses, so they can read what you wrote every morning.

## luft.romance.lastnight · WHEREVER
⟨plays: late November or early December of Program year 3 (turn 21 or 22), when you're Together and still share Room 214, a month before graduation and the hailing. Arc scene. bond Khan +4, stress −4. (index.js makes her hail whoever you hail.)⟩
[=ROM-0511] TITLE: WHEREVER
[=ROM-0511b] SUB: The dorm roof
[ROM-0513] A month of the Program left. Khan takes you up on the Dormitory B roof with a blanket and a net of mandarins. It’s far too cold to be up here.
[NEW] ~ At graduation every Program student hails: she stands up in the great hall and says who she’ll run for from now on. The house, Tracen, or nobody.
[ROM-0514] khan: It’s soon. The hailing.
[=ROM-0515] player: I know.
[NEW] Down in the yard a first-year is fishing for her coins under the vending machine with a coat hanger. Khan leans over the edge.
[NEW] khan: Use the hook end! The hook! … Where was I?
[=ROM-0516] khan: I’m not asking which. I want to tell you before you choose, so it doesn’t count as an argument.
[ROM-0517] khan: Wherever you hail, I hail. Even if it’s nobody, and we end up in some cold little flat eating rice out of the pot. I’ve informed the goddesses. They had questions! I answered every one.
[=ROM-0518] PROMPT: She’s peeling a mandarin and not looking at you.
  [=ROM-0519] CHOICE: “Even Bavaria?”
    [ROM-0519b] khan: Somebody has to be loud in that house.
    [ROM-0519c] khan: Your sister will hate me. I’m looking forward to it.
  [=ROM-0520] CHOICE: “You don’t have to.” ⟨a kind reply⟩
    [ROM-0520b] khan: I know I don’t have to! I vowed it in front of all three goddesses, you clever, stupid creature, and told them to take my eyes if I ever go back on it.
  [=ROM-0521] CHOICE: Take her hand.
    [ROM-0521b] You take her hand, mandarin and all, and she laughs and doesn’t let go.
    [NEW] player: You’re insane.
    [NEW] khan: Devout! And cold. Give me the other hand too.
[=ROM-0523] You stay up there until you can’t feel your feet. She hums the dawn prayer six hours early, to get it in.
