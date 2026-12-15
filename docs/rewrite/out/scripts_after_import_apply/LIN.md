# LIN · js/content/paths/eureka_luft/depth/linder.js · Moka Linder, and Hisame's evenings

## Notes for the author
- No scenes cut, none added, no mechanics changed. Every Linder scene during the Program still counts toward him getting caught unless someone covers for him; the first scene's note says so once.
- **Linder's two modes.** On duty (timing, splits, orders) he's stone-faced and never uses a contraction. He slips only at the two private peaks in this file: THE SECOND DRAWER ("I wasn't– I was not supposed to… I'm not sorry") and NO DOOR ("You're– You are home… I've waited a long time for this"). With STO-2's one slip in WHEN YOU LEARNED TO WALK, that's three in the game, so each one lands. The starstruck side also shows without contractions: he can't keep "correct" flat after a win, he's kept your last present in his desk drawer, and he goes red at "Ritterin".
- **Furlongs are now 200s.** The study prefers meters, and track people say "your third 200", so every furlong is a 200 (meters in narration). "Gallops" in a recap line was a horse word, so it's "every lap". The practice gate's "stalls" are "narrow steel boxes".
- **Glosses:** the Linder training house and its contract (THE DOOR), a half-clause on the Schulz girl (SUNDAY POST; ITALIAN BOOTS can only play after STO-2's SEEN has introduced her), Dr. Ono (PAPERWORK), Ritterin (chatter). The Institute is glossed on the main path, so it gets none here.
- **Speeches and feelings out loud.** Linder gets a 35 to 50 word speech in THE DOOR, THE SECOND DRAWER, REACTION TIME and NO DOOR, built from short sentences. REACTION TIME's is a confession: he let the girl who drank hide it because her starts were beautiful. Hisame gets one in PAPERWORK (her mom ran the bar in Kawasaki, my addition). The drawer scene now says what the clipping means: your stepmother was watching the whole time and never said so. Lüft talks back in every scene ("I was pissed at you, I think", "I'm not crying in front of you, dude", "It's four-thirty in the morning, dude!").
- **Endings.** "He considers it a family virtue.", "That has been my position for some time.", "He says nothing, which means it didn't." and the line about what Linder writes in his notebook now end on an order, a feeling said plainly, or an action that's explained ("told me" next to the date; Hisame propping her door "so you can walk in without knocking"). Cut as weak or as counted gags: "You didn't know there was an angle", "He says it four more times", and Hisame's "Fine." chatter.
- **Small new details, strike any:** the Schulz girl's mother sends socks, not money (Linder has seen the parcels); the infield sprinklers come on at the wrong time because someone set the timer wrong in June (the carwash moment in THE SECOND DRAWER); Lüft fell asleep at dinner in front of guests as a kid; at the Institute she used to be in the yard before the second bell; König is "never late on a Monday".
- **Mechanics question, not changed:** in `cast_ai.js` Linder only sends invitations when `phase === 'program' || hail === 'tracen'`. So his two Bavaria invitations (breakfast, the stairs) can never fire after a house hail, and he could invite a Tracen alumna when he isn't there. It probably wants this file's own `NEAR` condition (Program or house).
- Spelling: metres, apologising, favour, grey are now American.

### Fix pass
- Linder is warmer in small ways, still without contractions on duty: two new lines in THE BACK STRAIGHT ("There. That is much better." and "You are faster than you think, Duchess. You always were."), "Thank you. I know that was hard to say." in REACTION TIME (was "Thank you for the accurate report."), "You were right not to pay." in SUNDAY POST, "Well run." on the SPLITS note, and a chatter line where he says "Good. That one was good" instead of nodding. Nothing about Light Hello was added.
- Similes cut: the train timetable, the cement mixer (the mower is just loud now), the arm "in a sling", "a price off a tag", "wear a hole in the tape", the live fish, "stand a spoon in", and the gap Lüft "waited for… to be polite" (now "You had a gap, and you didn't take it.").
- SUNDAY POST opens on the plain fact (the Schulz girl is waiting by your shoe locker), without the shoe-locker gloss. TWO CANS lost its gloss on hot vending-machine coffee.
- Chatter: Linder walking a lap with you, talking about the weather, now ends "He's trying to cheer you up." instead of leaving it for you to guess.

## luft.linder.eve.splits · THE BACK STRAIGHT
⟨plays: when you drop by Linder in the evening and none of his other evening scenes is due (at most once every 4 turns). One of four at random. WIL +3, INT +2, stress −2. During the Program every scene with Linder in this file counts toward him getting caught, unless someone is covering for him.⟩

[=LIN-0034] TITLE: THE BACK STRAIGHT
[=LIN-0034b] SUB: After dark
⟨random, variant 1⟩
  [LIN-0037] Linder has you run four 200s back to back, then reads you the splits off his brass stopwatch.
  [=LIN-0037b] linder: Twelve-four. Twelve-one. Twelve-one. Eleven-nine. The last one is the one I want. Find out what you did differently.
  [NEW] player: I don’t know, dude. I was pissed at you, I think.
  [NEW] linder: Good. Then be angry at me for the whole 800. Again.
⟨random, variant 2⟩
  [LIN-0038] linder: Again. Your left arm crossed your body at the two hundred.
  [LIN-0038b] You run it again with your left arm held in tight.
  [NEW] linder: There. That is much better.
⟨random, variant 3⟩
  [LIN-0039] Linder makes you stand at the rail with your eyes shut while a groundsman drives the big mower along the far side. It’s loud even from there, and your ears keep pinning back.
  [LIN-0039b] linder: Where is it now?
  [NEW] player: Far turn. Coming around.
  [NEW] linder: And now? … Good. You can follow a sound without flinching from it. Remember that at the gate.
⟨random, variant 4⟩
  [LIN-0040] He walks the straight with you after the run, and every 50 meters he makes you guess your split before he reads you his. You guess slow every time.
  [NEW] linder: You are faster than you think, Duchess. You always were.

## luft.linder.eve.door · THE DOOR
⟨plays: once, when you drop by Linder in the evening during the Program.⟩

[=LIN-0048] TITLE: THE DOOR
[=LIN-0048b] SUB: The equipment shed
[LIN-0050] Linder checks the shed door twice before he sits down on the stack of hurdles, like he does every Thursday. You stopped noticing weeks ago. Tonight you ask.
[=LIN-0051] player: How bad would it be? If they found out.
[=LIN-0052] linder: I would be recalled. The Linder house would lose the Königsstätten contract. We have held it for four generations.
[NEW] ~ The Linders are a family of trainers, and coaching the house’s squires is their whole living.
[LIN-0053] linder: And my father would stop writing to me. He writes every second Sunday. Mostly about his knees.
⟨choice⟩
  [=LIN-0055] CHOICE: “Then why come?”
  ⟨Linder bond +4⟩
    [LIN-0056] linder: I worked it out on paper, the night I landed in Tokyo. The debt on one side. The risk on the other.
    [LIN-0056b] linder: The debt is larger. I checked it three times, because I wanted it to come out that way. I would rather lose the contract than stand in another hall and say nothing, Duchess.
  [=LIN-0057] CHOICE: “Your father sounds like a prick.”
  ⟨Linder bond +2, CHA +2⟩
    [LIN-0058] The corner of Linder’s mouth twitches and is gone so fast you nearly miss it. That was Moka Linder very nearly laughing.
    [LIN-0058b] linder: He would agree. He would be proud of it.
    [NEW] linder: Spikes on. We have spent enough of Thursday on my father.

## luft.linder.eve.konig · MONDAYS
⟨plays: once, when you drop by Linder in the evening during the Program. He trains König on Mondays and you on Thursdays.⟩

[=LIN-0065] TITLE: MONDAYS
[=LIN-0065b] SUB: The back straight
[=LIN-0067] player: How is she?
[=LIN-0068] linder: I cannot answer that. I train her. It would be improper.
[LIN-0069] He clicks the stopwatch for your next 200, and when he starts talking again he doesn’t look up from it.
[=LIN-0070] linder: She sleeps four hours a night. She has since she was nine. You slept ten, and each of you thought the other was the strange one.
[NEW] player: Ten’s normal! I was the normal one.
[NEW] linder: You fell asleep at dinner. In front of guests.
[=LIN-0071] linder: On Mondays she asks whether you are eating. I tell her I would not know.
⟨choice⟩
  [=LIN-0073] CHOICE: “Tell her I’m eating.”
  ⟨König bond +3, Linder bond +2⟩
    [=LIN-0074] linder: I would not know. So I cannot tell her.
    [=LIN-0074b] linder: I will say you looked well fed from a distance.
    [NEW] player: …Thanks.
  [=LIN-0075] CHOICE: “Don’t tell her anything.”
  ⟨König rivalry +2⟩
    [LIN-0076] linder: That has been my position for some time. It is not a comfortable one. Every Monday I watch her decide not to ask again, and then she asks.

## luft.linder.eve.mother · THE SECOND DRAWER
⟨plays: once, when you drop by Linder in the evening after your stepmother's death (late July 2003) and König's return from the funeral (August). Linder bond +3, fracture −6, self-worth +2, honor +2.⟩

[=LIN-0084] TITLE: THE SECOND DRAWER
[=LIN-0084b] SUB: The back straight · after the funeral
[LIN-0086] Linder flew back from your stepmother’s funeral with your sister, and he’s still wearing a black band on his sleeve. Something’s folded inside the notebook tonight, and he keeps his thumb on it.
[=LIN-0087] linder: After the funeral I was asked to clear her study. The house thought a trainer could be trusted with paper.
[=LIN-0088] linder: The second drawer of her desk held your results. All of them, cut out of the Japanese papers, with the times underlined.
[=LIN-0089] linder: She could not read Japanese.
[NEW] Out on the infield the sprinklers come on with a clank and start ticking.
[NEW] player: Aren’t those supposed to come on at six..?
[NEW] linder: Somebody set the timer wrong in June. I have told the groundsmen twice.
[=LIN-0091] player: Why are you telling me?
[LIN-0092] linder: Because nobody else will. The rest went to the archive. I kept one. I wasn’t– I was not supposed to. I have never taken so much as a pencil from that house. I took this. I’m not sorry.
[LIN-0093] He hands you a square of newsprint gone soft at the folds. Your time’s underlined twice in red, and all you can think is that your stepmother was watching the whole time, cutting you out of papers she couldn’t read, and never once said so.
[NEW] player: I’m not crying in front of you, dude. Give me something to run.
[NEW] linder: Four 200s. When you are ready. Not before.

## luft.linder.eve.hush · ITALIAN BOOTS
⟨plays: once, when you drop by Linder in the evening during the Program, after you paid the Schulz girl to keep Thursdays out of her letters home. Linder bond +3.⟩

[=LIN-0100] TITLE: ITALIAN BOOTS
[=LIN-0100b] SUB: The back straight
[LIN-0102] linder: The Schulz girl bought new boots on Saturday. Italian leather. A squire’s allowance does not run to Italian.
[=LIN-0103] player: So?
[=LIN-0104] linder: So you paid her. Sixty thousand yen, I would estimate, from the boots.
[NEW] player: Maybe her mom sent her money.
[NEW] linder: Her mother sends socks. I have seen the parcels.
[LIN-0105] linder: It was kind, and it was not logical. A person who takes one envelope expects a second. I would have liked you to come to me first.
⟨if: she has already come back for more (SUNDAY POST has played)⟩
  [=LIN-0107] player: She already came back.
  [=LIN-0108] linder: Yes. I assumed she would.
⟨else⟩
  [=LIN-0110] linder: When she comes back, do not decide on the spot. Tell me first.

## luft.linder.eve.state · REACTION TIME
⟨plays: when you drop by Linder in the evening hungover or in withdrawal (at most once every 8 turns).⟩

[=LIN-0119] TITLE: REACTION TIME
[=LIN-0119b] SUB: The back straight
[LIN-0121] Linder has you do one start from the line, looks at the stopwatch, and doesn’t write it down.
[=LIN-0122] linder: Four tenths slow from the break. And your hands are not steady.
[LIN-0123] linder: I trained a girl at the Institute who drank. The best natural starter I ever timed. Better than your sister. Better than you. She hid it for two years, and I let her, because her starts were beautiful. She keeps the books for a dairy in Rosenheim now.
⟨choice⟩
  [=LIN-0125] CHOICE: “I’m fine.”
  ⟨he knows it's a lie · Linder suspicion +1⟩
    [LIN-0126] linder: Four tenths says otherwise. Go and drink some water. A whole liter. I will wait.
  [=LIN-0127] CHOICE: “It’s bad.”
  ⟨Linder bond +4, self-worth +1⟩
    [NEW] player: It’s bad. It’s… most nights, now.
    [LIN-0128] linder: Thank you. I know that was hard to say.
    [LIN-0128b] He writes something in the notebook that isn’t a time: today’s date, and next to it, “told me.”
    [=LIN-0128c] linder: Thursday, then. Sober. I will be here either way.

## luft.linder.eve.house · NO DOOR
⟨plays: once, when you drop by Linder in the evening after the Program, if you hailed the house and live at the Institute in Bavaria. Linder bond +4, WIL +4.⟩

[=LIN-0135] TITLE: NO DOOR
[=LIN-0135b] SUB: The Institute track · Bavaria
[LIN-0137] Linder times you on the Institute track at six in the morning, in full view of two hundred squires and the headmistress’s window.
[LIN-0138] He doesn’t look over his shoulder once, the way he did every Thursday at Tracen. You keep doing it for him.
[NEW] player: Habit. Sorry.
[LIN-0139] linder: You can stop that, Duchess. Nobody here is writing home. This is home. You’re– You are home, and I can stand next to you in daylight with the whole house watching. I’ve waited a long time for this.

## luft.linder.inv.straight · THURSDAY
⟨plays: when you accept Linder's invitation to the back straight. One of three at random, plus a line if he's given you the notebook. WIL +4, STA +2.⟩

[=LIN-0147] TITLE: THURSDAY
[=LIN-0147b] SUB: The back straight · 21:00
⟨random, variant 1⟩
  [=LIN-0150] He’s at the rail when you get there, with the notebook open on the top bar.
  [LIN-0150b] linder: Two thousand meters at race pace. Then we discuss your third two hundred.
⟨random, variant 2⟩
  [LIN-0151] Linder has set out orange cones around the track and doesn’t explain them. On the second lap you work it out: each one’s a spot where you eased off last week.
⟨random, variant 3⟩
  [=LIN-0152] linder: You are early. Good. Warm up properly. I have seen how you warm up.
  [NEW] player: What’s wrong with how I warm up?
  [NEW] linder: You touch your toes once and call it a warm-up. Twenty minutes. I will time it.
⟨if: he has given you the Linder notebook⟩
  [LIN-0154] He has you read out the plan he wrote for you in the back of the notebook, the night they sent you away. Then he makes you run it.

## luft.linder.inv.gate · THE LATCH
⟨plays: when you accept Linder's invitation to the practice gate. adaptation +3, SPD +3.⟩

[=LIN-0161] TITLE: THE LATCH
[=LIN-0161b] SUB: 04:30 · before the grounds staff
[LIN-0163] The practice gate is a dark shape out on the track, a row of narrow steel boxes with spring doors, one per runner.
[NEW] player: It’s four-thirty in the morning, dude!
[NEW] linder: The Institute rings its bells at this hour. You used to be in the yard before the second one.
[=LIN-0164] linder: The latch releases first. The doors follow two tenths later. The noise you hate is the doors.
[=LIN-0165] linder: So you go on the latch. When the doors are loud, you are already gone.
⟨if: hyperacusis⟩
  [=LIN-0166] !! The doors bang open in front of your face.
⟨else⟩
  [=LIN-0166b] The doors bang open.
[LIN-0167] He springs it nine times. On the ninth you go on the click of the latch, a stride clear before the doors bang, and the bang lands behind you instead of in your skull.

## luft.linder.hush.more · SUNDAY POST
⟨plays: at the start of a turn during the Program, once you've paid the Schulz girl and Linder is still coaching you, when you've met him twice since, or on a 12% chance. The second shakedown.⟩
[=LIN-0177] TITLE: SUNDAY POST
[=LIN-0177b] SUB: The shoe lockers
[LIN-0179] Hannah Schulz’s little sister is waiting by your shoe locker. She’s the squire who took your ¥60,000 to forget about Thursdays.
[=LIN-0180] whisper1: Thursdays are still happening.
[NEW] player: You said you’d forget.
[=LIN-0181] whisper1: My sister wants to know what I’ve been spending my allowance on. I have to tell her something.
[=LIN-0182] whisper1: A hundred and twenty thousand, and I forget again.
[=LIN-0183] PROMPT: What do you do?
  [=LIN-0184] CHOICE: Pay her. ¥120,000.
  [=LIN-0184b] LOCK: Count it again. It’s still not a hundred and twenty.
  ⟨needs ¥120,000 · honor −3, stress +4⟩
    [=LIN-0185] She counts it this time, in front of you.
    [=LIN-0185b] whisper1: Pleasure, Duchess.
    [LIN-0185c] She’s never called you that before, and she doesn’t mean it.
  [=LIN-0186] CHOICE: Refuse. Let her write what she likes.
  ⟨nobody covers for Linder now, his risk +2 · WIL +4⟩
    [=LIN-0188] whisper1: Your choice.
    [=LIN-0189] She walks off toward the post room without hurrying.
    [LIN-0190] On Thursday you tell Linder. He writes it down in the notebook.
    [LIN-0191] linder: You were right not to pay. Then we are counting again. One more Thursday before somebody in Bavaria reads her letter, by my estimate. Perhaps two.
  [=LIN-0193] CHOICE: Ask König to deal with her.
  [LIN-0193b] LOCK: Ask her for a favor? You two aren’t there yet.
  ⟨needs König bond 55 or the truce · König bond +3, honor +2⟩
    [=LIN-0195] You tell your sister. She hears it out without blinking.
    [=LIN-0196] Next morning the Schulz girl passes you in the corridor with her eyes on the floor. When König comes the other way, she flattens herself against the wall to let her by.
    ⟨if: your stepmother is dead⟩
      [LIN-0197] konig: I am Head of Estate. I reminded her. She remembered. I was late to the track. I am never late on a Monday.
    ⟨else⟩
      [=LIN-0197b] konig: Her family hunts on our land.
      [LIN-0197c] konig: She remembered. I was late to the track because of her. I am never late.

## luft.linder.win · SPLITS
⟨plays: after any graded race you win while Linder is coaching you and close by (Tracen during the Program, Bavaria if you hailed the house). Small header, no title card. WIL +3, Linder bond +3.⟩

[=LIN-0208] TITLE: SPLITS
[LIN-0210] A square of graph paper in your locker: your {race}, every 200 meters of it, in flat pencil.
[=LIN-0211] Two of the splits are circled. Next to the second he’s written:
[LIN-0212] ~ “Here you stopped apologizing. Do it sooner. Well run. M. L.”

## luft.trainer.eve.coffee · TWO CANS
⟨plays: once, when you drop by Hisame in the evening during the Program.⟩

[=LIN-0220] TITLE: TWO CANS
[=LIN-0220b] SUB: The bench by the rail · after dark
[LIN-0222] Hisame’s on the bench by the rail with two cans of coffee from the machine, one hot, one cold. She holds both out and lets you pick.
[=LIN-0223] trainer: Can’t sleep either?
[=LIN-0224] player: I never sleep.
[=LIN-0225] trainer: Mm.
[LIN-0226] trainer: Off the record, kid. Three years from now, where do you want to be? Not the house. You.
⟨choice⟩
  [=LIN-0228] CHOICE: Tell her you want a G1. That you think you can win one.
  [=LIN-0228b] LOCK: Not out loud. Not to someone who’d hold you to it.
  ⟨needs self-worth 30 · Hisame bond +5, self-worth +2, WIL +3⟩
    [NEW] player: A G1. I want one. I think I… I-I think I can win one! Okay? I said it.
    [=LIN-0230] trainer: Yeah. Me too.
    [LIN-0230b] She clicks the stopwatch on its string, once.
    [NEW] trainer: There. Three years, starting now. Go to bed, kid.
  [=LIN-0231] CHOICE: “Somewhere quiet.”
  ⟨Hisame bond +3, stress −3⟩
    [=LIN-0232] trainer: That’s not a place, Lüft.
    [=LIN-0232b] trainer: ...Fine. We’ll find you one on the course. The far turn’s a start.
  [=LIN-0233] CHOICE: “Not here.”
  ⟨self-worth −1⟩
    [LIN-0234] She doesn’t argue. She finishes her coffee and drops the can in the bin from four meters away without looking.
    [=LIN-0234b] trainer: Have a better answer by Friday.

## luft.trainer.eve.tape · THE TAPE
⟨plays: when you drop by Hisame's office within 4 turns of a race (at most once every 6 turns), during the Program or as a Tracen alumna. Two variants for a win (INT +3), two for a loss (INT +4).⟩

[=LIN-0240] TITLE: THE TAPE
[=LIN-0240b] SUB: Hisame’s office
[LIN-0242] Hisame has the {race} on the office VCR with the sound off, running the same ten seconds back and forth.
⟨if: you won⟩
  ⟨random, variant 1⟩
    [=LIN-0245] trainer: You went too early. And it worked. I hate that it worked.
    [NEW] player: So… good job..?
    [NEW] trainer: Don’t do it again.
  ⟨random, variant 2⟩
    [LIN-0246] trainer: Watch your ears. Past the stand they go flat. At the far turn they come back up. That’s you, hearing yourself think.
⟨else⟩
  ⟨random, variant 1⟩
    [LIN-0251] trainer: There. Far turn. You had a gap, and you didn’t take it.
  ⟨random, variant 2⟩
    [LIN-0252] trainer: You didn’t lose it in the stretch. You lost it here, three hundred meters back, when you tucked in behind the girl in gray silks and stopped thinking.

## luft.trainer.eve.smell · PAPERWORK
⟨plays: once, when you drop by Hisame's office hungover, or after she's already caught a whiff of it (her suspicion 1+), during the Program or as a Tracen alumna.⟩

[=LIN-0261] TITLE: PAPERWORK
[=LIN-0261b] SUB: Hisame’s office
[=LIN-0263] Hisame doesn’t look up from the entry forms when you come in.
[=LIN-0264] trainer: Sit.
[LIN-0265] trainer: You smell of beer. Don’t bother, kid. I grew up over a bar in Kawasaki, my mom ran it, and I know what mouthwash over beer smells like at eight in the morning. I know how it goes after that, too.
[=LIN-0266] trainer: You go down, the paperwork has my name on it. So I get a say.
⟨choice⟩
  [=LIN-0268] CHOICE: “It was one can.”
  ⟨she knows it's a lie⟩
    [=LIN-0269] trainer: Sure.
    [LIN-0269b] She signs the next form without reading it, and that’s all you get tonight.
  [=LIN-0270] CHOICE: Tell her it’s more than one can.
  ⟨Hisame bond +6, stress −2, self-worth +1⟩
    [NEW] player: It’s not one can. It’s never one can.
    [=LIN-0271] She puts the pen down.
    [=LIN-0271b] trainer: Okay. Thank you.
    [LIN-0271c] trainer: Dr. Ono at the ear clinic knows people. Meetings, that kind of thing. I’ll ask her. You won’t have to.
  [=LIN-0272] CHOICE: Get up and leave.
  ⟨Hisame bond −3, stress +3⟩
    [=LIN-0273] trainer: Door’s open when you want it.
    [LIN-0273b] It is. She props it open with a chair for the rest of the week, so you can walk in without knocking.

## luft.trainer.eve.stopwatch · THE STRING
⟨plays: once, when you drop by Hisame's office and her bond is 25+. Hisame bond +4, INT +2.⟩

[=LIN-0279] TITLE: THE STRING
[=LIN-0279b] SUB: Hisame’s office
[=LIN-0281] You ask about the stopwatch. You’ve never once seen her take it off.
[=LIN-0282] trainer: My trainer’s. She gave it to me when I retired.
[=LIN-0283] player: You raced?
[=LIN-0284] trainer: Eleven times. Never won. I was a very good fifth.
[=LIN-0285] She turns it over. The case is dented on one side.
[=LIN-0286] trainer: She said I’d be better at watching than running. She was right. I was furious about it for two years.

## luft.trainer.eve.plan · THE MAP
⟨plays: when you drop by Hisame's office with a race entered (at most once every 8 turns), during the Program or as a Tracen alumna.⟩

[=LIN-0292] TITLE: THE MAP
[=LIN-0292b] SUB: Hisame’s office · a race on the books
[=LIN-0294] Hisame has the course map for your next big race taped over the window.
[=LIN-0295] trainer: Three things. Where the turf’s soft. Where it’s loud. Where it’s quiet.
[=LIN-0296] She marks each with a red pen. The quiet one gets two circles.
⟨choice⟩
  [=LIN-0298] CHOICE: Learn the map by heart.
  [=LIN-0298b] LABEL: Hisame’s map
  ⟨INT +3 · next race, INT ×1.03⟩
    [=LIN-0299] trainer: Good. Again, without looking.
  [=LIN-0300] CHOICE: Ask where she’d make the move.
  [=LIN-0300b] LABEL: Hisame’s quiet spot
  ⟨Hisame bond +3 · next race, noise ×0.92⟩
    [=LIN-0301] She taps the second circle.
    [=LIN-0301b] trainer: Here. Nobody shouts here. They’re all saving it for the stretch.

## castLife.linder.invites · Linder's notes
⟨plays: at the start of a turn, when Linder wants you tonight. During the Program he leaves a note in your shoe locker; after the Program, in Bavaria, he just says it.⟩

[=LIN-0311] INVITE: A folded square of paper in your shoe locker, flat handwriting: “Thursday. Back straight. 21:00. Spikes.”
⟨once he's given you the notebook⟩
  [=LIN-0312] INVITE: A note in your shoe locker: “Thursday. The back straight. Bring the notebook.”
[=LIN-0313] INVITE: A note in your shoe locker: “Gate. 04:30. Before the grounds staff.”
⟨you just lost a race⟩
  [LIN-0314] INVITE: A note in your shoe locker: “Your third 200. We will discuss it. Thursday.”
⟨you just won a race⟩
  [=LIN-0315] INVITE: A note in your shoe locker: “Acceptable. Thursday.”
⟨in Bavaria⟩
  [=LIN-0316] INVITE: Linder stops by your table at breakfast without sitting down. “The track. Nine o’clock tonight.” Half the squires in the hall watch him walk away.
⟨in Bavaria⟩
  [=LIN-0317] INVITE: Linder, passing you on the stairs: “Gate. Half past four. I have told the grounds staff to leave it.”

## castLife.linder.goals · what Linder's after this month
⟨plays: in the monthly recap and the peek window.⟩

[=LIN-0320] GOAL: Fix the Duchess’s left stride.
⟨during the Program⟩
  [=LIN-0321] GOAL: Not be seen.
  [=LIN-0322] GOAL: Report to Bavaria every Sunday. Leave out Thursdays.
⟨September to December⟩
  [=LIN-0323] GOAL: König’s autumn campaign.
⟨after your stepmother's death⟩
  [=LIN-0324] GOAL: Get König to eat after training. She has stopped.

## castLife.linder.lines · what Linder did with his own turn
⟨plays: one-line recaps of the living cast's turns. {a} is Linder, {b} whoever he spent it with.⟩

[=LIN-0328] {a} trained {b} on the main track. Neither of them said anything that carried.
[LIN-0328b] {a} timed every lap {b} ran from the stand and wrote down every one.
[=LIN-0329] {a} watched {b} work for a lap and wrote down one number.
[=LIN-0331] {a} spent the week at the stand with König’s split sheets.
[=LIN-0332] {a} spent his day off writing in the notebook.

## giftLines.linder · when you give Linder something
⟨plays: one line when you give him a gift, by how much he likes it, or one of the item lines.⟩

⟨he likes it⟩
[=LIN-0339] Linder reads the label twice. “Thank you, Duchess.” It goes inside his coat, in the pocket with the notebook.
⟨he doesn't care either way⟩
[=LIN-0340] Linder accepts it with a small bow from the neck, the Akademi kind.
⟨he dislikes it⟩
[=LIN-0341] Linder looks at it for some time. “I will find it a use,” he says. You know he won’t.
⟨you've given him this before⟩
[LIN-0342] Linder holds it up. “You gave me one of these already,” he says. “I still have it. Left-hand drawer of my desk.”
⟨tea⟩
[LIN-0344] Linder opens the tin and breathes in once. “Strong. Correct.”
⟨flowers⟩
[LIN-0345] Linder holds the bouquet well away from his coat. “If anyone from the house sees me carrying this, I will have a great deal to explain.”
⟨the newest gadget⟩
[=LIN-0346] Linder turns it over, finds no instructions, and hands it back. “I am too old for this. Give it to someone younger.”

## giftLines.trainer · when you give Hisame something
⟨plays: as above. {who} is Hisame.⟩

⟨she likes it⟩
[=LIN-0350] {who} takes it with a nod. “Bribery. Noted.” She keeps it.
⟨she doesn't care either way⟩
[=LIN-0351] {who} turns it over. “Huh.” It goes in her desk drawer with the spare stopwatch batteries.
⟨she dislikes it⟩
[=LIN-0352] {who} looks at it, then at you. “What did you do?”
⟨you've given her this before⟩
[=LIN-0353] “You gave me one of these,” Hisame says. “I’m starting to think you don’t know what else I like.” You don’t.
⟨mandarins⟩
[=LIN-0355] Hisame peels one in the office and eats it over the bin. “Don’t tell anyone I’m a person.”
⟨tea⟩
[=LIN-0356] Hisame reads the tin. “Assam.” She puts the kettle on right there in the office. You didn’t know the office had a kettle.
⟨flowers⟩
[LIN-0357] Hisame holds the bouquet out at arm’s length. “Am I dying? Did the doctor call you first?”

## chatter.linder · idle lines (seeing him, evening visits)
⟨plays: one line, picked at random, when you spend time with Linder. Lines with a condition are preferred when they match.⟩

[LIN-0364] Linder makes you run the same 200 six times and says nothing after any of them. After the sixth he says, “Good. That one was good,” and you think about it for days.
[LIN-0365] Linder stands at the rail in his gray coat with the brass stopwatch in his hand, and doesn’t click it until you stop looking at him.
[CUT LIN-0366] Linder tells you the angle your left foot lands at. You didn’t know there was an angle.
[CUT LIN-0367] “Again,” Linder says. He says it four more times.
⟨you won a race in the last 2 turns⟩
  [LIN-0368] Linder has your splits from the {race} written out already. “The fourth 200 was correct,” he says, and he can’t quite keep it flat.
⟨you lost a race in the last 2 turns⟩
  [LIN-0369] Linder doesn’t mention the {race} until you’re leaving. “You looked at the stand in the straight. Twice. Do not look at the stand.”
⟨you're a knight (a G1 win)⟩
  [LIN-0370] Linder calls you “Ritterin,” the house’s word for a knight, by accident, then corrects himself to “Duchess” and goes red to the ears.
⟨hungover⟩
  [=LIN-0371] Linder times one start, looks at the stopwatch and puts it away. “Not today. Go and drink water. Thursday.”
⟨stress Strained or worse⟩
  [LIN-0372] Linder cancels the session ten minutes in and walks a lap with you instead, talking about the weather in Bavaria. You’ve never heard him talk about the weather. He’s trying to cheer you up.
⟨2003, after your stepmother's death⟩
  [LIN-0373] Linder wears a black band on his sleeve for your stepmother until the end of the year. Neither of you mentions it.

## chatter.trainer · idle lines (Hisame)
⟨plays: as above, for Hisame.⟩

[=LIN-0376] Hisame times your cool-down lap. Nobody times cool-down laps. “Habit,” she says.
[CUT LIN-0377] Hisame clicks the stopwatch and looks at it for a while. “Fine.”
[=LIN-0378] Hisame makes you run the far turn eight times. “It’s the quietest bit of any course. Learn where it is.”
[=LIN-0379] Hisame eats lunch on the bench by the rail with the racing form. Every so often she reads a line out loud, in the flattest voice you’ve ever heard.
⟨you won a race in the last 2 turns⟩
  [=LIN-0380] The result of the {race} is taped to Hisame’s office door, one corner lifting. “Don’t get used to it,” she says. It stays up for a month.
⟨you lost a race in the last 2 turns⟩
  [=LIN-0381] Hisame watches the {race} on the office VCR with the sound off and stops it at the far turn. “There. That’s where it went. Not the stretch.”
⟨you've won a G1⟩
  [=LIN-0382] Hisame’s office has a trophy shelf now: your G1 and a mug of pens. She dusts the trophy. Not the mug.
⟨hungover⟩
  [LIN-0383] Hisame takes one look at you and hands you a bottle of water instead of the stopwatch. “All of it. Then we’ll talk about splits.”
⟨stress Strained or worse⟩
  [=LIN-0384] Hisame cuts the session in half. “You’re no good to me fried.” She doesn’t take questions on it.
⟨a race entered⟩
  [=LIN-0385] Hisame has the map of your next course pinned to the wall with three crosses on it. “Soft there. Loud there. Quiet there.”

## diary · Lüft's diary
⟨plays: written at the end of a turn during the Program, once Linder's bond is 30+ (at most every 40 turns).⟩

[=LIN-0392] DIARY: Thursday. He said “correct” once. Writing it down so I can’t pretend later that he didn’t.

## voice · the inner voice
⟨plays: cuts in after Linder's line (or Hisame's) in a story scene.⟩

[=LIN-0396] voice: He’s paying off a debt. You’re a line in his ledger.
[=LIN-0397] voice: She’s paid to say that.
