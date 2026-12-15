# PST · js/content/paths/eureka_luft/depth/post.js · Life after the Program, part 1 (source lines 1–784: the Program's legacy, König and Venus Paques)

## Notes for the author
- Scope: source lines 1–784 only. That's the shared race-name and "where you watch it" lines, the eight Program-legacy scenes (the Director's graph, the second intake, the juniors, the newspaper, the prospectus, the stain, 02:14, the speech) and the eight König × Venus scenes. Everything from "Khan, if she didn't follow to Bavaria" on belongs to the second writer.
- No scenes cut, none added, no mechanics changed. Effects in ⟨ ⟩ are copied from the code so the choices read right.
- Code values kept exactly: `Germany`, `G1`, `Tokyo` (PST-0111, 0120, 0137) are compared in code, and `${n}th` / `the ${k.race}` are fallbacks. The ternary inside PST-0141 is untouched.
- Horses are myth: "unsaddling enclosure" is now "down by the rail", "her lad" is "her trainer", "pulled up" is "stopped running", "first run" is "the jump on them". "A neck", "half a length" and "lengths" stay, because the author writes lengths ("three and-a-half lengths ahead"), and the first neck gets a plain gloss. "Paddock" stays (story.js uses it for runners).
- Furlongs are meters now ("with 200 meters to go"), so the title THE FURLONG POLE became THE LAST 200. Metres, colour, apologise, programme, labelled, rumour, moustache, dressing gowns, "round", "post it", "bin", "till" and "full stop" are American. Fuchu is Fuchū. KV_NAMES spells the Tennō Shō with macrons (CONTINUITY 0) because those names land in prose; flip them back if they should match races_real.js.
- Glosses at first mention: the Institute (a half-clause reminder, in the Director's letter), squires, keitai (in König's mail line, which every non-Bavaria König scene shares), konbini, the manga café, Mrs. Kanda's, the girl from Lyon (why she matters), the prospectus, the King George, the Arc, front-running, a neck, Wartezug (in both branches, since they never meet), mate in three, L'Équipe.
- Things that used to ride on a gesture are now said: the Director's flowerbed drawing (where she found Lüft being sick), König leaving the page folded on your chair, the east stairs (sitting on them matters, since she was pushed down them), the blank frost postcard, the pooled ink, the page coming off König's door, the trophy handed over, and "The yard. The frost." / "We used to." (one plain paragraph about racing on the frost as kids, back when Lüft loved that sound).
- König gets short, petty speeches where she used to say three words and stop: "Who waves?", "I won and I felt nothing. I checked.", the hollow win ("There's nothing there to beat."), "I'm not sitting behind a French girl who waves." Lüft talks back in every König scene.
- New small details, strike any you don't like: the Director checks the gate every night at 02:14 because that's when she found Lüft (it explains the title), except Tuesdays, which are choir; the board "had a man measuring" the east dormitory; the Lyon girl asks Lüft to her debut; the third junior asks "Does it stop?"; Lüft has kept about nine letters from König; König has every Venus race on tape; Venus's first card worries that König "looked thin on the television".
- The Director's long speech in FOUR HUNDRED AND TWELVE has one deliberate wobble ("be prodigious in my hallways"), per study 6.0.1.
- PST-0142 (a Japanese race, sound off) names Itsuki-san and Yuki. PST-0155 (the satellite channel, races abroad) doesn't, since nothing says Japan Racing Live carries foreign races.
- Length: about 1.3× the source (6,550 words against 5,060). The extra is glosses, König's speeches and Lüft's replies; wry tails like "That's all it does.", "She seems pleased about that too." and "She always did." are gone.

### Fix pass
- I cut similes and wry tails all through: the library book, the dropped glove, the landing plane, the bonfire, the cutlery in a cathedral, the train in the rails, the squire at inspection. Those lines now just say what happened.
- The Director's graph is still on a cafeteria menu, since that's her one odd habit (SUM uses it too), but the curry stain and "she's brought her own menu" are gone. "Keep the menu. I have six more." is now "Keep the menu! Put it on your wall."
- FOUR HUNDRED AND TWELVE is reflowed a little. Lüft asks "Was it?" to break up the Director's board speech, and "And then you twelve came along" now comes before Lüft's "I didn't finish," so her line answers something.
- WARTEZUG in Bavaria: the italic gloss between König's "Wartezug." and Lüft's reply is gone, and Lüft says "A waiting move." herself. The mailed version now ends "She's going to try it."
- Small trims to check: Khan shows the prospectus to everyone she meets (no strangers on the Keiō line), the paper's article just lists the twelve, and König stammers once on the fire stairs ("I won and I… I felt nothing").

### Round three
- Khan is darker in her two small beats: she offers to swear in blood that she didn’t draw the crown (PST-0300), and she burns a lock of her own hair in front of page four (PST-0329).
- Three Self-worth LOCK lines now say plainly what stops Lüft (PST-0199b “She means the other eleven. Not you.”, PST-0261b “The true answer is the drinking. They’re kids.”, PST-0354b “You still see Bavaria up there. You can’t say it.”). They stay in her voice because the meter is hidden and the UI shows them as her talking herself out of it. If you want the bare requirement instead, it would have to name the hidden meter.

## KV_NAMES · race names for the König and Venus scenes
⟨plays: not a scene. The short names dropped into the lines below as ${m.name}. They start with “the”, which gets a capital when it opens a sentence.⟩

[=PST-0068] the King George
[=PST-0069] the Arc
[=PST-0070] the Grosser Preis von Baden
[=PST-0071] the Krönungsrennen
[=PST-0072] the Japan Cup
[=PST-0073] the Arima Kinen
[PST-0074] the autumn Tennō Shō
[PST-0075] the spring Tennō Shō
[=PST-0076] the Takarazuka Kinen
[=PST-0077] the Coronation Cup
[=PST-0078] the Prince of Wales’s
[=PST-0079] the Dubai World Cup
[=PST-0080] the Breeders’ Cup Classic
[=PST-0081] the Melbourne Cup

## KV_TV · when races abroad air in Japan
⟨plays: not a scene. Dropped into PST-0154 as ${when}: the Tokyo time the satellite racing channel shows a race abroad.⟩

[=PST-0085] at ten to midnight
[=PST-0086] just after eleven at night
[=PST-0087] at two in the morning
[=PST-0088] at seven in the morning
[=PST-0089] at one in the afternoon
[=PST-0090] at half past eleven at night
[=PST-0091] at half past eleven at night

## kv · code values and fallbacks
⟨plays: not read as written. The first two are fallbacks for odd cases; the last three are compared in code and must not change.⟩

[=PST-0095] ${n}th
[=PST-0109] the ${k.race}
[=PST-0111] Germany
[=PST-0120] G1
[=PST-0137] Tokyo

## kvMail · König's mail after a race
⟨plays: inside the König and Venus scenes, when Lüft doesn't live in Bavaria. The first line if the race was in Japan, the second if it was abroad.⟩

[PST-0123] That evening your keitai, your flip phone, buzzes. Your sister, from her hotel.
[PST-0123b] At four in the morning your keitai buzzes on the pillow. Bavaria.

## kvWatch · where you watch König and Venus race from
⟨plays: inside the König and Venus scenes, before the race. One line (or two) depending on where Lüft lives and where the race is. If none fits, the scene has her read it in the paper.⟩

⟨if: you ran in it yourself⟩
  [=PST-0129] You were in ${m.name} yourself, ${ord(m.mine)}, close enough to see all of it.
⟨else, if: you live at the Institute, and the race is in Germany⟩
  [PST-0132] The Institute sends two buses of squires to ${m.name}. You watch from the far end of the rail with your hands in your pockets.
⟨else, if: you live at the Institute, and the race is in Japan⟩
  [PST-0133] ${cap(m.name)} is in Japan, so it’s twenty to eight in the morning here. The squires watch in the common room in their bathrobes. You stand at the back, by the door.
⟨else, if: you live at the Institute⟩
  [PST-0134] Forty squires, the house’s young trainees, cram around the common-room television for ${m.name}. You stand at the back, by the door.
⟨else, if: the race is at Tokyo Racecourse⟩
  [=PST-0138] ${cap(m.name)} is at Tokyo Racecourse, twenty minutes’ walk away. You watch from the far end of the rail, where the crowd thins out.
  ⟨if: hyperacusis⟩
    [PST-0139] !! The roar at the gates reaches you all the way down the rail.
⟨else, if: the race is somewhere else in Japan⟩
  [=PST-0141] ${cap(m.name)} is on Sunday afternoon, at ${m.course}. You watch it ${s.career.status === 'solo' ? 'on Mrs. Kanda’s set over the counter' : s.career.hail === 'tracen' ? 'in the Dormitory B common room' : 'on the little television on top of your fridge'}.
  ⟨if: hyperacusis⟩
    [PST-0142] You keep the volume at zero, so Itsuki-san and Yuki, the Japan Racing Live commentators, do all their yelling in silence.
⟨else, if: the race is abroad and on the satellite channel⟩
  ⟨where: expelled, and Mrs. Kanda has started putting the racing on⟩
    [PST-0149] on Mrs. Kanda’s set over the noodle counter downstairs, after closing, with the chairs up on the tables
  ⟨where: expelled, otherwise⟩
    [PST-0150] in a rented booth at the all-night manga café by Fuchū station, on a tiny television
  ⟨where: Tracen alumna⟩
    [=PST-0151] in the Dormitory B common room
  ⟨where: your own flat⟩
    [=PST-0152] on the little television on top of your fridge
  [=PST-0154] ${cap(m.name)} is on the satellite racing channel ${when}, Tokyo time. You watch it ${where}.
  ⟨if: hyperacusis⟩
    [=PST-0155] You keep the sound off.

## luft.post.ws.numbers · FOUR HUNDRED AND TWELVE
⟨plays: once, in March or April 2005 or later, after at least three turns of life after the Program. Any hail; the opening depends on where Lüft lives.⟩
[=PST-0166] TITLE: FOUR HUNDRED AND TWELVE
[=PST-0166b] SUB: The Star Exchange Program
⟨if: Tracen alumna⟩
  [PST-0169] The Director calls you into her office to show you a graph. She’s drawn it in green felt-tip on the back of a cafeteria menu.
  [PST-0170] director: Aha! Look at that line, dearie. Look at it go!
⟨if: hailed no one (your own flat)⟩
  [PST-0173] The Director finds you in the laundromat under your flat at nine at night. You don’t ask how she knew where you live.
  [PST-0174] She unfolds a cafeteria menu from her coat pocket. There’s a graph on the back in green felt-tip.
⟨if: expelled (the noodle shop)⟩
  [PST-0177] The Director sits down next to you at Mrs. Kanda’s noodle counter, downstairs from your room, and orders the miso without looking at the menu. She’s been here before.
  [PST-0178] She takes a folded cafeteria menu out of her coat. There’s a graph on the back in green felt-tip.
⟨if: hailed the house (Bavaria)⟩
  [PST-0181] A letter from Tokyo finds you at the Institute, the house’s school in Bavaria. Inside is a cafeteria menu with a graph on the back in green felt-tip.
[PST-0183] It’s one green line going up, with no numbers on it, so steep it runs off the top of the menu.
⟨if: Bavaria⟩
  [PST-0185] ~ “Four hundred and twelve applications for the second intake! For twelve seats! In 2001 we had nine, and two of them were the groundsman’s cousins.”
  [PST-0186] ~ “The board has stopped talking about selling the east dormitory. They tell me it was never serious. It was extremely serious, Ms. Germany. They had a man measuring it.”
  [PST-0187] ~ “You twelve did that. Don’t write back and argue. I have a graph.”
⟨else⟩
  [NEW] player: Up from what?
  [PST-0189] director: Applications! Four hundred and twelve for the second intake. For twelve seats! In 2001 we had nine, and two of them were the groundsman’s cousins.
  [PST-0190] director: The board wanted to sell the east dormitory for a parking lot. Now they tell me it was never serious.
  [NEW] player: Was it?
  [PST-0191] director: Extremely, dearie! They had a man measuring it. And then you twelve came along.
  ⟨if: expelled⟩
    [=PST-0193] player: I didn’t finish.
    [PST-0194] director: You were in the first intake. Seat seven! A review doesn’t get to take that back.
  [PST-0196] director: That was all of you! The papers wrote about you, and now every girl from here to Reykjavik wants to come and be prodigious in my hallways. Don’t argue with me, Ms. Germany, I can see you winding up to. I have a graph.
[=PST-0198] PROMPT: You want to argue.
  [=PST-0199] CHOICE: Let her say it. ⟨kind · needs self-worth 35+ · self-worth +2, stress −4⟩
  [PST-0199b] LOCK: She means the other eleven. Not you.
    ⟨if: Bavaria⟩
      [PST-0200] You fold the menu into the back of your diary, graph side out, and for one evening you let yourself believe you were one of the twelve.
    ⟨else⟩
      [PST-0200b] player: …Okay.
      [PST-0200c] director: Okay! She said okay! Goodness, I’ll take it.
  [PST-0201] CHOICE: “That was Man O’ War and my sister. Not me.” ⟨stress −2⟩
    ⟨if: Bavaria⟩
      [PST-0202] You write back and tell her so. Nine days later her reply says “Nonsense!” next to a little drawing of the flowerbed by the Tracen gate, the one she found you being sick in.
    ⟨else⟩
      [PST-0203] director: Nonsense! Man O’ War brought the cameras and your sister brought the Germans. You came in off the street at two in the morning with nowhere to go, and you stayed! Girls with nowhere to go read that part too.
      [PST-0203b] director: Keep the menu! Put it on your wall.
⟨CHA +2⟩

## luft.post.ws.intake · SEAT SEVEN
⟨plays: once, in April 2005 or later, if Lüft lives in Japan (Tracen, her own flat, or expelled), after at least four turns of life after the Program.⟩

[=PST-0211] TITLE: SEAT SEVEN
[=PST-0211b] SUB: The second intake
⟨if: Tracen alumna⟩
  [PST-0214] They welcome the second intake in the great hall, with the same brass band as yours. You stand at the very back, because nobody’s told you where alumnae go.
⟨else, if: deaf (Silence)⟩
  [PST-0216] You’re walking past the main gate when you see the brass band’s empty cases stacked on the great hall steps. The second intake. Three years ago that band played for you, and you stop.
⟨else⟩
  [PST-0218] You hear the second intake before you see it: the brass band in the great hall carries all the way to the main gate. Three years ago it played for you. You stop.
⟨if: hyperacusis⟩
  [=PST-0221] !! The tuba comes in a beat late and far too loud.
  [PST-0222] Your hand gets to your ear too late. Your head rings through the whole welcome speech.
⟨if: Tracen alumna⟩
  [PST-0225] The new exchange students go up by seat number. Seat seven is the girl from Lyon, whose skiing accident left the empty seat the Director gave you.
  [PST-0226] She takes the steps carefully. The leg’s had three years to mend, and it still isn’t right.
  [=PST-0227] Afterwards she finds you in the corridor and shakes your hand much too hard.
  [PST-0228] ~ “Y-You had my seat!”
  [PST-0229] player: Uh. Sorry..?
  [PST-0230] ~ “Don’t be sorry! I watched all your races on tape, in the hospital and after. Even the ugly ones.”
  [PST-0231] She’s starstruck. It takes you a second to see that she means it nicely. The last people who stared at you this hard were squires whispering about the stairs.
  [NEW] ~ “Will you come to my debut? It’s in June!”
  [NEW] player: …Sure. Yeah.
⟨else⟩
  [=PST-0233] A girl comes out of a side door in a brand-new Tracen jacket, lost, and asks you in careful English which way is the great hall.
  [PST-0234] She has a limp, an old one.
  [=PST-0235] You point. She looks at you again, properly.
  [=PST-0236] ~ “You are Lüft. Seat seven. I was supposed to be seat seven.”
  [PST-0237] player: Oh. The girl from Lyon.
  [=PST-0238] ~ “Yes. It’s mine now. I asked for it.”
  [NEW] player: How’s the leg?
  [NEW] ~ “It hurts when it rains! I’m late, yes?”
  ⟨if: deaf⟩
    [=PST-0239] She goes in. You stay at the gate until the doors open again and people start coming out.
  ⟨else⟩
    [=PST-0240] She goes in. You stay at the gate until the band stops.
⟨if: depressed⟩
  [=PST-0242] Afterwards you can’t remember what you’d meant to do with the rest of the day.
⟨self-worth +1, stress +2, CHA +2⟩

## luft.post.ws.juniors · QUESTIONS
⟨plays: once, in May or June 2005 or later, if Lüft lives in Japan and saw SEAT SEVEN.⟩
[=PST-0249] TITLE: QUESTIONS
[=PST-0249b] SUB: The second intake
⟨if: Tracen alumna⟩
  [PST-0252] Hisame has three of the new exchange students running 400-meter repeats. Between sets she sends them over to you.
  [=PST-0253] trainer: Questions for the alumna. Make them good. She bites.
  [NEW] player: I don’t bite.
  [NEW] trainer: Good. Three minutes, kids.
⟨else⟩
  [PST-0255] Word gets around. Three of the new exchange students turn up on the Tama riverbank at dawn in brand-new Tracen tracksuits and stand in a row, waiting for you to finish stretching.
  ⟨if: expelled⟩
    [PST-0256] Somebody told them where to find you. It was obviously the Director.
[PST-0258] The first one wants to know how you deal with the gate. The second asks if reporters really follow you into the bathroom.
[PST-0259] The third doesn’t ask anything. She’s holding her own elbows. You did that for most of your first year, when you were scared all the time.
[=PST-0260] PROMPT: They wait.
  [=PST-0261] CHOICE: Tell them how you got here. ⟨kind · needs self-worth 45+ · self-worth +2, stress +4, CHA +4⟩
  [PST-0261b] LOCK: The true answer is the drinking. They’re kids.
    [PST-0264] player: Okay. The first time the Director saw me, I was drunk outside the gates at two in the morning. And it didn’t stop there. Not for a long time.
    [PST-0265] player: If it gets that bad, tell somebody. Hisame. The Director. Your roommate. Anybody. Don’t sit in your room with it.
    [=PST-0266] Nobody says anything. The third girl lets go of her elbows.
    [NEW] ~ “Does it stop?”
    [NEW] player: Some days. Go stretch your calves, you’re getting cold.
  [=PST-0268] CHOICE: Teach them how you stand in the gate. ⟨CHA +3, WIL +2⟩
    [PST-0270] player: Breathe out right before the doors go. All the way. Then the clang lands on empty lungs and you don’t jump.
    ⟨if: hyperacusis⟩
      [PST-0271] You don’t tell them that clang used to put you on your knees.
  [=PST-0273] CHOICE: Give them your splits and leave it there. ⟨INT +2⟩
    [PST-0274] You read them your 1600 splits off your notebook. Two of them copy every number down very seriously. The third writes nothing and watches you, and you know she wanted something else.
⟨if: Tracen alumna⟩
  [PST-0276] trainer: (afterwards, not looking up from her stopwatch) Not bad, kid.

## luft.post.ws.press · THE WAYFARING STARS
⟨plays: once, in October or November 2005 or later, after at least eight turns of life after the Program. Any hail.⟩

[=PST-0282] TITLE: THE WAYFARING STARS
[=PST-0282b] SUB: The Saturday racing paper
[PST-0284] The Saturday racing paper gives a whole page to the first intake of the Star Exchange Program, the twelve runners Tracen brought over in 2002 to win or go home. Somebody at the paper has given you all a name: the Wayfaring Stars.
[=PST-0285] There’s a photograph of the great hall in January 2002, the twelve of you in a row, squinting at the flashbulbs.
[PST-0286] The headline says the Program saved Tracen. Underneath, it lists the twelve of you and where you are now.
⟨if: König and Caviar are together⟩
  [=PST-0288] ~ Man O’ War, USA. Black Caviar, Königsstätten Bayern. Agnes Flight, Japan. Zugzwang König, Head of Estate, Königsstätten Bayern.
⟨else⟩
  [=PST-0289] ~ Man O’ War, USA. Black Caviar, retired to Victoria. Agnes Flight, Japan. Zugzwang König, Head of Estate, Königsstätten Bayern.
⟨if: expelled⟩
  [=PST-0291] ~ Eureka Lüft, Germany (withdrawn).
  [PST-0292] “Withdrawn.” That stings. But they’ve put the two dots over the u, so somebody at that paper argued for you.
⟨else⟩
  [=PST-0294] ~ Eureka Lüft, Germany.
  [PST-0295] They’ve put the two dots over the u, which nobody in Japan bothers with. Somebody at that paper argued for you.
⟨if: Bavaria⟩
  [PST-0297] Your sister leaves the page on your chair in the chess room, folded so your name is on the outside, and doesn’t mention it once in two hours of chess. That’s her being proud of you.
⟨if: Tracen alumna⟩
  [PST-0299] Somebody pins it up in the Dormitory B lobby. By evening somebody has drawn a crown on you, and somebody else a mustache on König.
  ⟨if: Khan still shares Room 214⟩
    [PST-0300] khan: I didn’t draw the crown! I’ll swear it on all three goddesses and fast a week on it. …The mustache was me. Doesn’t she look distinguished, cutie?
⟨if: your own flat⟩
  [=PST-0302] The laundromat owner tapes it to the change machine and won’t take it down. People read about you while their sheets dry.
⟨if: expelled⟩
  [PST-0303] Mrs. Kanda cuts it out with the kitchen scissors and tapes it to the register, next to the health certificate.
⟨if: numb⟩
  [PST-0304] You read it twice. It could be about some German you never met.
⟨else, if: depressed⟩
  ⟨if: Bavaria⟩
    [PST-0305] You read it once and leave it on the chair where she put it. Looking at it makes your chest heavy.
  ⟨else⟩
    [PST-0306] You read it standing up in the konbini, the all-night store on the corner, and put it back on the rack.
⟨standing +5, stress −2⟩

## luft.post.ws.brochure · PAGE FOUR
⟨plays: once, in February or March 2006 or later. Any hail.⟩

[=PST-0313] TITLE: PAGE FOUR
[=PST-0313b] SUB: The Tracen prospectus
⟨if: expelled⟩
  [PST-0316] The new Tracen prospectus, the glossy booklet for girls thinking of applying, comes out in February. Mrs. Kanda’s nephew brings one into the shop because his girlfriend is applying.
  [=PST-0317] You aren’t in it. Then you are: on the back page, in the group photo of the 2002 intake, the blur at the end of the row, half turned away.
  [PST-0318] Somebody gave the blur a label anyway, in tiny print: SEAT 7. You’d bet your rent it was the Director.
⟨else⟩
  [PST-0320] The new Tracen prospectus, the glossy booklet for girls thinking of applying, comes out in February. On page four there’s a photograph of you coming off the final turn at Tokyo with your mouth open.
  [=PST-0321] The caption underneath says ANYONE CAN BELONG HERE.
  ⟨if: Bavaria⟩
    [PST-0323] The Director mails ten copies to the Institute. By supper one is going around the squires’ table.
    [=PST-0324] whisper1: Is that the Duchess?
    [PST-0325] whisper2: Shh! She’s right there.
    [PST-0326] whisper1: She looks so happy in it, though.
    [NEW] player: Pass it here when you’re done.
  ⟨else, if: not numb⟩
    [PST-0327] You laugh out loud at it, once. You remember that turn. You were screaming at your own legs.
⟨if: Khan lives with you (your flat or Room 214)⟩
  [PST-0329] Khan takes a stack of copies from the front office and shows page four to everyone she meets for a week. One copy goes up under her goddesses, and she burns a lock of her own hair in front of it. The room stinks of it for a day.
⟨if: numb⟩
  [PST-0330] You look at the girl in the photo for a long time. She’s having a good day. You can’t remember it.
⟨else, if: depressed⟩
  [=PST-0331] You can’t look at it for long. You don’t throw it away either.
⟨self-worth +1, CHA +2⟩

## luft.post.ws.room · THE STAIN
⟨plays: once, in May, June or July 2006 or later. Any hail.⟩
[=PST-0338] TITLE: THE STAIN
[=PST-0338b] SUB: Room 214
⟨if: Tracen alumna⟩
  [=PST-0341] There’s a waiting list for Room 214. You find out because the first-years next door ask, very politely, when you plan to leave.
  [PST-0342] The rumor is that it’s lucky. Three of them want to touch the door frame before their debut, and you let them.
  [=PST-0343] One stays behind after the others have gone, looking past you at the ceiling over your bed.
  [=PST-0344] ~ “Is it true the stain looks like Bavaria? My roommate says it’s a duck.”
  [NEW] player: What?
  [NEW] ~ “The stain! We have a bet..!”
⟨else⟩
  [=PST-0346] A letter, forwarded by the Director, from the girl who sleeps in your old bed in Room 214.
  [=PST-0347] ~ “Dear Ms. Lüft. Everyone says the water stain on the ceiling over the left bed is shaped like Bavaria. I think it is a duck. My roommate says you will know. Please settle this.”
⟨if: you've had the sleepless night staring at that stain⟩
  [PST-0349] You spent a lot of sleepless nights squinting at that stain.
[=PST-0350] PROMPT: Bavaria, or a duck?
  [=PST-0351] CHOICE: “Bavaria.” ⟨stress +2⟩
    ⟨if: Tracen alumna⟩
      [PST-0352] She looks up at it again and says “Oh,” very quietly. She seems sorry she asked.
    ⟨else⟩
      [PST-0353] You draw a little map in the margin with a dot for Königsstätten. Then you cross the dot out, hard, and mail it anyway. You’re embarrassed you still think of it as home.
  [=PST-0354] CHOICE: “A duck. It was always a duck.” ⟨kind · needs self-worth 40+ · self-worth +3, stress −4⟩
  [PST-0354b] LOCK: You still see Bavaria up there. You can’t say it.
    [PST-0355] It’s a duck, honestly. It’s got a beak. You only ever saw Bavaria in it because you wanted to.
    ⟨if: Tracen alumna⟩
      [PST-0355b] ~ “No..! Then she wins. She’s going to be unbearable!”
  [=PST-0356] CHOICE: “Whatever you need it to be.” ⟨INT +2⟩
    ⟨if: Tracen alumna⟩
      [PST-0357] She frowns up at it and thinks about it, hard, which you didn’t mean her to. It was supposed to get her out of your room.
    ⟨else⟩
      [PST-0357b] It’s a cop-out, and you know it, and you mail it anyway.

## luft.post.ws.gates · 02:14
⟨plays: once, in November or December 2006, or any time from 2007. Any hail; Bavaria gets a letter, everyone else meets the Director at the gate.⟩

[=PST-0364b] TITLE: 02:14
[=PST-0364] SUB: Tracen · the main gate
⟨if: Bavaria⟩
  [=PST-0367] Another letter from Tokyo in green felt-tip, this one on the back of a konbini receipt.
  [PST-0368] ~ “Found a girl at the gates last night, at fourteen past two, which is when I always check. Galway, this time. Sober, thank goodness. She reminded me of you anyway. I gave her a pork bun and a seat for the spring.”
  [=PST-0369] ~ “They’ve voted for an intake every year now. Every year! I’ll need more gates.”
  ⟨if: numb⟩
    [=PST-0370] You read it twice, looking for the part that’s supposed to land.
  ⟨else⟩
    [PST-0370b] You read it walking up the east stairs, and lose count of the steps for the first time since you came home. You always count all forty-one.
  ⟨self-worth +2, stress −3⟩
⟨else⟩
  ⟨if: Tracen alumna⟩
    [=PST-0373] You can’t sleep, so you walk the grounds.
  ⟨else⟩
    [=PST-0373b] You’re walking home past Tracen at two in the morning, the long way.
  [=PST-0374] The Director is standing at the main gate with a konbini bag, looking at the empty street.
  [PST-0375] director: Aha! Ms. Germany! Couldn’t sleep either?
  [=PST-0376] player: What are you doing out here?
  [PST-0377] director: Checking! I come out every night at fourteen past two, because that’s when I found you, dearie, in my flowerbed. You’d be amazed who turns up.
  [NEW] player: Every night?
  [NEW] director: Most nights! Not Tuesdays. Tuesdays I have choir.
  [PST-0378] director: Anyway! They’ve voted for an intake every year now, and the east dormitory’s getting a new roof. They were going to knock it down for a parking lot, you know.
  ⟨if: you saw FOUR HUNDRED AND TWELVE⟩
    [=PST-0380] player: You said.
    [=PST-0381] director: I’ll say it again at my retirement party. Pork bun?
  ⟨else⟩
    [=PST-0382] director: Pork bun?
  [=PST-0383] Two in the bag, still warm.
  [=PST-0384] PROMPT: You take one.
    [=PST-0385] CHOICE: Ask her why she let you in. ⟨self-worth +2⟩
      [PST-0386] director: Oh, dearie. You hit that gate very fast, you know. Bonk, right into the bars! And I thought, that one isn’t finished. A girl who’s finished just sits there.
      [PST-0386b] director: And I was right! I’m nearly always right.
    [=PST-0387] CHOICE: Eat it and keep her company. ⟨stress −5⟩
      [PST-0388] You stand at the gate together until the bag’s empty. Nobody turns up.
      [NEW] director: Nobody tonight! Good. That’s a good night. Off to bed, Ms. Germany.

## luft.post.ws.speech · A FEW WORDS
⟨plays: once, in April 2007, if Lüft lives in Japan.⟩

[=PST-0396] TITLE: A FEW WORDS
[=PST-0396b] SUB: The great hall · the intake ceremony
[PST-0398] The Director asks you to say a few words at the intake ceremony. You say no. She puts you on the program anyway, between the brass band and the school song.
[=PST-0399] Twelve new exchange students in the front row. The girl from Lyon is two rows back, with the rest of the second intake, grinning at you.
⟨if: deaf (Silence)⟩
  [PST-0400] You can’t hear if the microphone’s on, so you tap it and watch the front row wince. It’s on.
⟨else, if: hyperacusis⟩
  [=PST-0401] !! The microphone squeals when you touch it.
  [PST-0401b] The whole hall flinches with you, and for once in your life you’re not the only one with your shoulders up around your ears.
[PST-0402] One of the twelve is sitting on her hands so nobody sees them shake. You did that for a year.
[=PST-0403] PROMPT: The hall waits.
  [=PST-0404] CHOICE: Tell them how you came in. ⟨not if expelled · kind · needs self-worth 50+ · self-worth +3, CHA +5⟩
  [=PST-0404b] LOCK: Tell a whole hall? You? Sit down.
    [PST-0406] player: Five years ago the Director found me outside that gate at two in the morning. I was drunk. I’d been sick in her flowerbed. I had nowhere to go, and she gave me a seat anyway.
    [PST-0407] player: So if you came here carrying something bad, and some of you did, I can see it, tell somebody. Somebody helped me. That’s it. That’s the speech.
    [PST-0408] The girl sitting on her hands takes one of them out and leaves it on her knee where you can see it, and that’s the best thing that happens all day.
  [=PST-0410] CHOICE: Tell them you didn’t finish. ⟨only if expelled · kind · needs self-worth 50+ · self-worth +3, CHA +5⟩
  [=PST-0410b] LOCK: Tell a whole hall? You? Sit down.
    [PST-0412] player: I didn’t finish the Program. They kicked me out before the end.
    [=PST-0413] player: I’m still running. I live over a noodle shop and I’m still running. That’s all I came to say.
    [PST-0414] Nobody claps for a second. Then the girl from Lyon does, much too loudly, and the rest of the hall joins in, and you stand up there and let them.
  [=PST-0416] CHOICE: Read the card the Director wrote for you. ⟨CHA +2⟩
    [=PST-0417] It says ANYONE CAN BELONG HERE in green felt-tip. You read it out. The tuba comes in early and drowns the end.
[PST-0419] director: (afterwards) Aha! Short! I like short. The board likes short!
⟨stress +3⟩

## luft.post.kv.neck · A NECK
⟨plays: once, the turn after König and Venus Paques meet in a race and Venus finishes in front (2005 or later; almost always the 2005 King George, which Venus wins by a neck). Not if Lüft won that race herself. Built in code; the branches are below. bond König +2.⟩

[=PST-0432] TITLE: A NECK
[=PST-0432b] SUB: König and Venus Paques
⟨if: it's the 2005 King George⟩
  [PST-0439] They run the King George at Newbury this year, while Ascot is rebuilt. It’s England’s big summer race, 2,400 meters on grass, and the first time the two of them have met in Europe.
⟨if: you saw it⟩
  ⟨where you watched from: see kvWatch⟩
  [PST-0442] König takes the lead in the first hundred meters, the way the house taught you both: go to the front from the gate and dare anybody to come and get you. Nobody goes with her.
  [PST-0443] Venus Paques of Versailles, the world number two, sits two lengths behind her the whole way around, grinning. She’s been asking König to teach her since they first raced in Japan.
  ⟨if: Venus first, König second⟩
    [PST-0445] With 200 meters to go Venus comes to her. They go to the line together, stride for stride, and nobody else is in the picture.
  ⟨else, if: Venus first⟩
    [PST-0446] With 200 meters to go Venus comes past her, and König has nothing left.
  ⟨else⟩
    [PST-0446b] In the straight they both get shut in on the rail, and somebody else gets the jump on them.
  ⟨if: the scripted 2005 finish⟩
    [PST-0447] Venus by a neck, which is barely anything, one lean at the line.
  ⟨else, if: Venus first, König second⟩
    [=PST-0447b] Venus by a stride. König is second.
  ⟨else, if: Venus first⟩
    [=PST-0447c] König fades to ${ord(m.k)}.
  ⟨else⟩
    [=PST-0447d] Venus Paques ${ord(m.v)}, König ${ord(m.k)}.
  ⟨if: you ran in it⟩
    [PST-0449] Down by the rail, Venus thanks everyone within reach: her trainer, a steward, the man with the microphone, you. Then she goes and finds König.
  ⟨else⟩
    [PST-0450] Down by the rail, Venus thanks everyone within reach: her trainer, a steward, the man with the microphone. Then she goes and finds König.
  ⟨if: you ran in it⟩
    [PST-0452] venus: That was the best race of my whole life! Will you teach me now? Please? I’ll carry your bags!
    [=PST-0454] konig: No.
    [PST-0454b] Venus beams at her anyway.
  ⟨else, if: you've met Venus⟩
    [=PST-0453] You can see her ask. You know what she’s asking.
  ⟨else⟩
    [=PST-0453b] You can see her ask König something. König shakes her head.
⟨else (no television)⟩
  [PST-0456] ${cap(m.name)} isn’t on television in Japan. You get it from the paper on Monday: Venus Paques ${ord(m.v)}, König ${ord(m.k)}.
⟨if: Bavaria⟩
  ⟨if: you ran, or the race was in Germany⟩
    [=PST-0460] Back at the Institute your sister goes straight to the chess room. At midnight she’s still there, playing both sides.
  ⟨else⟩
    [PST-0461] Your sister gets home on Monday and goes straight to the chess room. At midnight she’s still there, playing both sides.
  [=PST-0462] She doesn’t look up when you lean in the doorway.
  [=PST-0463] konig: She enjoys it.
  [PST-0464] player: What, winning?
  [PST-0465] konig: All of it. Losing, even. She loses and she laughs, and then she waves at the stand. Who waves?
  [NEW] player: Normal people wave, dude.
  [NEW] konig: Then normal people are stupid. Sit down. Play.
⟨else⟩
  ⟨König's mail line: see kvMail⟩
  [=PST-0467] ~ “${cap(ord(m.k))}.”
  [=PST-0468] Ten minutes later, another one.
  [=PST-0468b] ~ “She asked again.”
  [NEW] You mail back “you ok?” and lie there with the phone on your chest for an hour, waiting.

## luft.post.kv.loss · THE LAST 200
⟨plays: every time König and Venus meet again and Venus finishes in front, until König beats her in the race that counts (repeats; at most once a turn). The second time has its own lines; every time after that uses the shorter version. bond König +2 each time.⟩
[PST-0478] TITLE: THE LAST 200
[=PST-0478b] SUB: König and Venus Paques
⟨if: the second time⟩
  ⟨if: you saw it⟩
    ⟨where you watched from: see kvWatch⟩
    ⟨if: König took your waiting-move idea⟩
      [PST-0490] She tries your idea 1,000 meters out, sitting up to slow the field, and Venus Paques just waits longer and comes for her late anyway.
    ⟨else, if: König went her own way⟩
      [PST-0491] She goes for home much too early, and Venus Paques catches her in the last hundred meters.
    ⟨else⟩
      [PST-0492] It goes the same way: König in front, Venus grinning behind her, and then, with 200 meters to go, Venus.
    [=PST-0493] Venus wins it. König is ${ord(m.k)}.
    ⟨or, if Venus didn't win⟩
    [=PST-0493b] Venus Paques ${ord(m.v)}, König ${ord(m.k)}.
    [PST-0494] Venus waves at the stands with both arms the whole way back.
  ⟨else⟩
    [PST-0496] You get ${m.name} off the back page of the paper, two days late: Venus Paques ${ord(m.v)}, König ${ord(m.k)}. It doesn’t say how.
  ⟨if: Bavaria⟩
    [PST-0498] This time she doesn’t go to the chess room at all. On Sunday you play board nineteen against a squire too scared of you to take your queen.
  ⟨else⟩
    [=PST-0499] Your keitai, that evening:
    ⟨or, if the race was abroad⟩
    [=PST-0499b] Your keitai, at four in the morning:
    [=PST-0499c] ~ “Same.”
⟨else (third time and after)⟩
  ⟨where you watched from, if you did: see kvWatch⟩
  [=PST-0502] Venus Paques wins ${m.name}. König is ${ord(m.k)}.
  ⟨or, if Venus didn't win⟩
  [=PST-0502b] ${cap(m.name)}: Venus Paques ${ord(m.v)}, König ${ord(m.k)}.
  ⟨if you saw it: random, variant 1⟩
    [PST-0505] Venus thanks König before anybody else, pumping her hand in both of hers. König lets her for about a second, then takes her hand back.
  ⟨random, variant 2⟩
    [PST-0506] Venus is laughing. A reporter asks why, and she tells him the grass smelled wonderful today.
  ⟨random, variant 3⟩
    [PST-0507] On the walk back Venus jogs alongside König, asking again. König walks faster and doesn’t answer.
  ⟨if: Bavaria⟩
    [PST-0510] Nobody in the common room looks at you on the way out, and you’re grateful.
  ⟨else, if: you ran in it⟩
    [=PST-0511] You don’t stay for the presentation.
  ⟨else, if: you saw it⟩
    [PST-0512] You switch it off before the replay. Watching your sister lose once is plenty.
  ⟨else⟩
    [=PST-0512b] You stop reading after the first line.

## luft.post.kv.hollow · IT DOESN’T COUNT
⟨plays: once, the turn after König beats Venus in a race that isn't the one that counts (usually Baden or the Krönungsrennen in 2005, before the Arc). Sets kvHollow. bond König +2.⟩

[=PST-0523] TITLE: IT DOESN’T COUNT
[=PST-0523b] SUB: König and Venus Paques
⟨if: you saw it⟩
  ⟨where you watched from: see kvWatch⟩
  [=PST-0530] König leads from the gate and is never caught. Venus Paques finishes ${ord(m.v)} and is the first to congratulate her.
⟨else⟩
  [=PST-0531] You read about ${m.name} in the paper, two days late. König from the gate, never caught. Venus Paques ${ord(m.v)}.
⟨if: you were there (you ran, or you live in Bavaria and it was in Germany)⟩
  [PST-0533] Venus gets to her before the stewards do and hugs her around the neck, laughing.
  [PST-0534] venus: You were wonderful! Will you teach me? Please? One lesson!
  [PST-0535] König stands stiff, arms at her sides, until she lets go.
⟨if: Bavaria⟩
  [=PST-0537] konig: It doesn’t count.
  [PST-0537b] player: Dude. You fucking won.
  [PST-0537c] konig: She was pleased for me. She meant it. You can’t beat somebody who’s pleased for you. There’s nothing there to beat.
  [NEW] player: That’s the dumbest thing you’ve ever said.
  [NEW] konig: Go to bed. Bells at four-thirty.
⟨else⟩
  ⟨König's mail line: see kvMail⟩
  [=PST-0538] ~ “Doesn’t count.”
  [=PST-0538b] And then:
  [=PST-0538c] ~ “She was pleased.”
  [NEW] It takes you till breakfast to get it. Venus was really happy for her, and your sister can’t stand that. She’s supposed to feel something when she wins, and she didn’t.

## luft.post.kv.plan · WARTEZUG
⟨plays: once, at least two turns after a loss to Venus (or the win that didn't count), if König's bond is 30+ or you made a truce. Sets konigPlan: 'wait' (your idea) or 'own' (her way), which changes how the next races go.⟩

[=PST-0548] TITLE: WARTEZUG
[=PST-0548b] SUB: A waiting move
⟨if: Bavaria⟩
  [PST-0551] Sunday, board twenty, over the Z she carved there as a kid. Your sister sets the pieces up and doesn’t touch them.
  [=PST-0552] konig: She doesn’t race me. She waits for me to finish.
  [PST-0553] player: You lead from the first stride. She knows exactly where you are for 2,400 meters. She can see your whole plan from behind it.
  [=PST-0554] konig: There is no other plan.
  [=PST-0555] PROMPT: The board is set.
    [=PST-0556] CHOICE: Push her king’s pawn one square, not two. ⟨bond König +4, INT +2⟩
      [=PST-0558] player: Then make her move first. Slow it down in the middle, so she has to come to you before she wants to.
      [=PST-0559] König looks at the pawn for a long time.
      [=PST-0560] konig: Wartezug.
      [PST-0561] player: Yeah. A waiting move. You hate those. You used to knock the board over when your mother did it to you.
      [PST-0562] konig: Once.
      [NEW] player: Three times.
      [NEW] konig: …Play.
    [=PST-0564] CHOICE: “Don’t lead. Sit behind her for once.” ⟨rivalry König +2, INT +2⟩
      [PST-0566] konig: No. I lead. Mother led. I have led since I was six. I’m not sitting behind a French girl who waves.
      [=PST-0567] That’s the whole answer. You knew it would be.
      [PST-0568] She plays the game out in silence and wins in thirty-one moves. Around move twenty she stops looking at the board and starts looking at you, working something out.
⟨else⟩
  [=PST-0572] You can’t sleep, so you draw the race as a chess game on the back of a betting slip.
  [PST-0573] White is your sister, a pawn charging up the middle on move one. Black is Venus, a queen who sits on the back rank until move forty.
  [=PST-0574] PROMPT: It’s obvious once it’s on paper.
    [PST-0575] CHOICE: Draw the pawn one square forward instead of two, and mail it to Bavaria. ⟨bond König +4, INT +2⟩
      [PST-0577] It costs a hundred and ten yen to send a betting slip to Germany.
      [=PST-0578] Twelve days later, a postcard of the Institute chapel. One word on the back, in her hand:
      [=PST-0579] ~ “Wartezug.”
      [NEW] ~ It’s German for a waiting move, the kind that makes the other player commit first. She’s going to try it.
    [=PST-0581] CHOICE: Throw it away. She won’t take racing advice from you. ⟨self-worth −1⟩
      [PST-0582] You put it in the trash under the sink. In the morning you nearly take it out again.
      [PST-0582b] She’ll work it out herself, the hard way, and you’ll watch it from nine thousand kilometers off.

## luft.post.kv.triumph · LOOKING AT HER BACK
⟨plays: once, the turn after König wins the race that counts with Venus behind her: the 2005 Arc (by half a length, if Lüft wasn't in it), or after that any G1 she wins in front of Venus. No inner-voice lines in this scene. Sets konigBeatVenus; bond König +6, stress −6, self-worth +1 (+2 and honor +2 if she used your waiting move); THE PAGE follows two turns later.⟩
[=PST-0593] TITLE: LOOKING AT HER BACK
[=PST-0593b] SUB: König and Venus Paques
⟨if: you saw it⟩
  ⟨where you watched from: see kvWatch⟩
  [=PST-0604] König takes the lead from the gate, like always.
  ⟨if: she took your waiting move⟩
    [PST-0606] 1,000 meters out she does something she has never done in a race in her life: she sits up, and the whole field has to slow down behind her.
    [=PST-0607] Venus Paques has to decide early. You watch her decide.
    [PST-0608] She comes for König a long way out, and König, who saved something, goes again.
  ⟨else, if: she went her own way⟩
    [PST-0610] 600 meters out she kicks for home, much too early, and keeps going.
    [=PST-0611] Venus Paques has to chase her the whole length of the straight.
  ⟨else⟩
    [PST-0613] With 200 meters to go Venus comes to her, the same as before. This time König has something left.
  [PST-0615] Venus Paques runs the last 200 meters looking at König’s back.
  ⟨if: the scripted 2005 Arc⟩
    [PST-0616] König by half a length. She’s won the Arc, the biggest race in Europe, with Venus behind her.
  ⟨else, if: Venus second⟩
    [=PST-0616b] König wins ${m.name}. Venus is second.
  ⟨else⟩
    [=PST-0616c] König wins ${m.name}. Venus is ${ord(m.v)}.
  [PST-0617] Venus is laughing before she’s even stopped running. She’s still laughing when she reaches König, and she throws both arms around her, and König lets her.
  ⟨if: hyperacusis, in Bavaria, watching on the common-room television⟩
    [=PST-0618] !! Forty squires scream at the television in one small room.
    [PST-0618b] It hurts. You don’t leave.
  ⟨else, if: in Bavaria, watching on the common-room television⟩
    [PST-0619] The common room goes wild. Squires stand on the furniture and scream. Somebody is crying. You’re grinning so hard your face hurts.
⟨else (no television)⟩
  [=PST-0621] ${cap(m.name)} isn’t on television in Japan. You find out at four in the morning, from your keitai.
  [=PST-0621b] ~ “Won.”
⟨if: you ran in it⟩
  ⟨if: you've met Venus⟩
    [PST-0625] Down by the rail Venus Paques finds you too, still out of breath, and hugs you because you’re there.
  ⟨else⟩
    [PST-0626] Down by the rail Venus Paques finds you, of all people, and hugs you too, because you’re there.
  [PST-0627] venus: Did you see her? Did you SEE her? I couldn’t get there! Now I really want lessons.
  ⟨if: she used your waiting move⟩
    [PST-0628] Your sister passes you on her way to the presentation. The waiting move was yours, and she knows it. She stops, and says very quietly, without turning around,
    [=PST-0628b] konig: Thank you.
  ⟨else⟩
    [=PST-0629] Your sister passes you on her way to the presentation. She doesn’t stop, but she touches your shoulder going by, once, which she hasn’t done since you were small.
⟨else, if: Bavaria⟩
  ⟨if: the race was in Germany⟩
    [=PST-0631] On the bus home she sits at the front, alone, with the trophy on her knees.
  ⟨else⟩
    [PST-0631b] She comes home on Tuesday. At the top of the east stairs she stops and nods to you, once, and you nod back, and that’s the whole celebration, and it’s plenty.
  ⟨if: she used your waiting move⟩
    [PST-0632] konig: Wartezug. It worked.
⟨else, if: you saw it⟩
  ⟨König's mail line: see kvMail⟩
  [=PST-0634] ~ “Won.”
  ⟨if: she used your waiting move⟩
    [=PST-0635] Ten minutes later, a second mail:
    [=PST-0635b] ~ “Wartezug.”
⟨else, if: she used your waiting move⟩
  [=PST-0637] Ten minutes later, a second mail:
  [=PST-0637b] ~ “Wartezug.”
⟨that night: if you were with her (you ran, or you live in Bavaria)⟩
  [=PST-0645] That night you find her on the hotel fire stairs, halfway up, in the dark, with the trophy on the step beside her.
  ⟨or, in Bavaria⟩
  [PST-0646] That night you find her halfway up the east stairs in the dark, the trophy on the step beside her. These are the forty-one steps you were pushed down. You never sit on them.
  [=PST-0647] konig: She laughed.
  [PST-0648] player: She lost, though.
  [PST-0649] konig: She laughed anyway. She lost to me, and she laughed, and hugged me, and asked again. She was the happiest person on the whole course. I won and I… I felt nothing. I checked.
  [PST-0650] You sit down one step below her anyway. She’s still breathing hard.
  [=PST-0651] konig: The yard. The frost.
  [=PST-0652] konig: You liked the sound.
  [NEW] When you were small, before the stairs, you two raced the length of the yard at half past four on winter mornings, and your steel soles rang on the frozen stones, and you both laughed the whole way.
  [PST-0653] player: So did you. You laughed louder.
  [=PST-0654] konig: Yes.
  [=PST-0655] She turns the trophy a quarter turn on the step, and back.
  [PST-0656] konig: When did I stop? I remember everything. I don’t remember that.
  [=PST-0657] PROMPT: The timer light on the landing goes out. Neither of you gets up for it.
    [=PST-0658] CHOICE: “Come down to the yard with me. Half past four.” ⟨bond König +5, stress −4⟩
      [=PST-0660] konig: It’s cold.
      [PST-0661] player: It was always cold. You used to steal my scarf.
      [NEW] konig: Borrow.
      [=PST-0662] At half past four she’s in the yard before you. She runs the length of it once on the frost, and her steel soles ring on the stones.
      ⟨if: deaf (Silence)⟩
        [PST-0663] You can’t hear it. You watch her face instead, and she’s smiling.
      ⟨else⟩
        [PST-0663b] It’s sharp in your ears and you don’t care, because at the far end of the yard she’s smiling.
      [NEW] konig: Again.
    [=PST-0665] CHOICE: “Then teach her. She might teach you back.” ⟨bond König +3, INT +2⟩
      [PST-0666] konig: No. She’s number two. I don’t teach number two.
      [=PST-0666b] She picks up the trophy and goes up three steps, and stops.
      [PST-0666c] konig: Not yet. Go to bed.
    [=PST-0667] CHOICE: Say nothing. Stay on the step. ⟨bond König +4⟩
      [=PST-0668] You stay. Neither of you says anything.
      [PST-0668b] After a while she hands you the trophy to hold, the way she used to hand you her gloves after races, and goes up to bed without it. It’s the most she’s trusted you with in years.
⟨that night: else (her mails, from far away)⟩
  [=PST-0671] An hour later, another one.
  [=PST-0672] ~ “She lost. She laughed.”
  [=PST-0673] Then, near midnight:
  ⟨or, if the race was abroad⟩
  [=PST-0673b] Then, just before six:
  [=PST-0674] ~ “We used to.”
  [NEW] It takes you a second. Then you’re back in the yard at half past four in winter, small, racing her on the frost with your steel soles ringing, both of you laughing so hard you could barely run.
  [=PST-0675] PROMPT: Your keitai is warm in your hand.
    [=PST-0676] CHOICE: Write back: “The yard. Half past four. Remember?” ⟨bond König +5, stress −4⟩
      [=PST-0677] ~ “Yes.”
      [PST-0677b] A week later, a postcard of the Institute yard under frost, nothing on the back. You know her well enough to know she went out and ran it.
    [=PST-0678] CHOICE: Write back: “Then teach her.” ⟨bond König +3, INT +2⟩
      [=PST-0679] ~ “No.”
      [=PST-0679b] The next morning, one more:
      [=PST-0679c] ~ “Not yet.”
    ⟨if: deaf (Silence)⟩
      [=PST-0681] CHOICE: Write back: “I know.” ⟨bond König +4⟩
        [PST-0682] She doesn’t answer. You know she read it, and that she’s still awake too, nine thousand kilometers away.
    ⟨else⟩
      [=PST-0683] CHOICE: Ring her. ⟨bond König +4, ¥−3,000⟩
        [=PST-0684] She picks up on the first ring. Neither of you says anything for a minute and a half, at international rates.
        [=PST-0684b] konig: Goodnight.
        [PST-0684c] She hangs up first. Three thousand yen to say nothing, and you’d pay it again.
⟨if: numb⟩
  [PST-0688] You wait to feel it. Something comes, a long time later, and not much of it.

## luft.post.kv.again · VERSAILLES
⟨plays: after the triumph and THE PAGE, every time König and Venus meet again (repeats, at most every four turns). The first three times each have their own lines; after that it picks one at random. Counts kvAsks.⟩
[=PST-0699] TITLE: VERSAILLES
[=PST-0699b] SUB: König and Venus Paques
⟨if: König finished ahead⟩
  [=PST-0708] König wins ${m.name}. Venus Paques is ${ord(m.v)}.
  ⟨or, if König didn't win⟩
  [=PST-0708b] ${cap(m.name)}: König ${ord(m.k)}, Venus Paques ${ord(m.v)}.
⟨else⟩
  [PST-0709] Venus Paques wins ${m.name}, and apologizes to König for it in the paddock, twice. König is ${ord(m.k)}.
  ⟨or, if Venus didn't win⟩
  [=PST-0709b] ${cap(m.name)}: Venus Paques ${ord(m.v)}, König ${ord(m.k)}.
⟨if: the first time⟩
  ⟨if: Bavaria⟩
    [PST-0711] The week after, a letter comes from Versailles for your sister: thick cream paper with a gold edge, and a sun drawn on the back in colored pencil.
    [PST-0711b] She leaves it on the hall table for nine days without opening it. You check every morning. On the tenth day it’s gone.
  ⟨else⟩
    [=PST-0712] A card from Versailles, addressed to you, with a sun drawn in the corner.
    [PST-0712b] ~ “I asked her again!! She said no again!! How is she? Is she eating? She looked thin on the television. V.”
⟨else, if: the second time⟩
  ⟨if: Bavaria⟩
    [PST-0714] Another letter from Versailles. This time she opens it at breakfast with the butter knife and reads it twice.
    [=PST-0714b] konig: She wants lessons.
    [=PST-0714c] player: She always wants lessons.
    [PST-0714d] konig: She says please. Four times. She’s underlined two of them.
    [PST-0714e] It goes in her breast pocket, not in the trash with the elders’ letters.
  ⟨else⟩
    [=PST-0715] Another card from Versailles.
    [=PST-0715b] ~ “She OPENED my letter!! I have a spy at the Institute. I won’t say who. V.”
⟨else, if: the third time⟩
  ⟨if: you told her “Then teach her” that night⟩
    ⟨if: Bavaria⟩
      [=PST-0718] A letter goes the other way. You see it on the hall table, addressed to Versailles in your sister’s hand.
      [PST-0718b] Inside, you find out later, there’s no letter at all, just a chess problem: white to play and checkmate in three moves.
    ⟨else⟩
      [=PST-0719] A card from Versailles. The handwriting has gone all over the place.
      [=PST-0719b] ~ “She sent me a PUZZLE!! Mate in three!! I have been looking at it for four days and I have no idea!! Best thing that has EVER happened to me. V.”
    ⟨sets kvTeaching⟩
  ⟨else, if: Bavaria⟩
    [=PST-0722] Your sister writes back. You see the envelope on the hall table, and she tells you what’s in it without being asked.
    [=PST-0722b] konig: No.
    [PST-0722c] A month later Venus tells L’Équipe, the French sports paper, that she’s had it framed. She says it’s the nicest letter anyone has ever sent her.
  ⟨else⟩
    [=PST-0724] A card from Versailles.
    [=PST-0724b] ~ “She wrote back!! She said NO!! I’m having it framed. V.”
⟨else, if: König is sending her chess problems: random, variant 1⟩
  [PST-0728] Another chess problem goes to Versailles. Another card comes back, mostly exclamation marks, with the answer wrong.
⟨random, variant 2⟩
  [=PST-0729] Venus solves one. She sends König a photograph of herself holding the board over her head.
  ⟨if: Bavaria⟩
    [=PST-0729b] König puts it in the drawer with the chess clocks, face up.
  ⟨else⟩
    [PST-0729c] König mails it on to you. No note, just the photograph.
⟨else: random, variant 1⟩
  [PST-0733] Venus asks again in the paddock with her hands pressed together. König says no without breaking stride. Venus looks thrilled.
⟨random, variant 2⟩
  ⟨if: Bavaria⟩
    [PST-0734] Another letter from Versailles. König opens it right there in the hall with her thumb, boots still on.
  ⟨else⟩
    [=PST-0734b] A card from Versailles: “Still no!! Still asking!! V.”
⟨random, variant 3⟩
  [=PST-0735] venus: (to a reporter, afterwards) One day she’ll say yes. I’m very patient. I’m not, actually. But I’m going to be.
⟨if: Bavaria, from the second time on, and König finished ahead⟩
  [PST-0738] konig: She thanked me again. For beating her. Who does that?

## luft.post.kv.notyet · NEXT YEAR
⟨plays: once, in December 2006 or later, if Venus has beaten König and König still hasn't beaten her in the race that counts (the world sim never gave her the chance). bond König +3.⟩

[=PST-0747] TITLE: NEXT YEAR
[=PST-0747b] SUB: König and Venus Paques
⟨if: Bavaria⟩
  [PST-0750] The last Sunday of the year. Board twenty. Your sister sets up the pieces and sits there with her hands flat on the table, moving nothing.
  [PST-0751] konig: Next year. I have every race she’s run on tape. I’ve watched each one thirty times. I counted.
  [PST-0752] player: Dude. That’s not healthy.
  [NEW] konig: Sit down. You’re black.
⟨else⟩
  [=PST-0754] A Christmas card from Bavaria, which has never happened before. A plain card, the chapel in snow.
  [=PST-0755] Inside, in her hand:
  [=PST-0756] ~ “Next year.”
  ⟨if: she took your waiting move⟩
    [PST-0757] The ink has pooled into a blot on the period. She held the pen there for ages, thinking about what else to write, and didn’t write it.

## luft.post.kv.door · THE PAGE
⟨plays: two turns after LOOKING AT HER BACK. bond König +3, stress −2.⟩

[=PST-0765] TITLE: THE PAGE
[=PST-0765b] SUB: Four pin holes
⟨if: Bavaria⟩
  [PST-0768] The racing page has gone from your sister’s door: Venus Paques winning the Arc in October 2002, with a small neat cross over her face. It hung on her door at Tracen, and then here, and she looked at it every morning.
  [PST-0769] There’s a paler square on the wood where it was, and four pin holes. She’s done with it.
  [PST-0770] Neither of you mentions it. On Sunday she lets you have white, and she never gives up white.
⟨else⟩
  [=PST-0772] A padded envelope from Bavaria. Inside is a racing page from October 2002, Venus Paques winning the Arc, with a small neat cross over her face and a pin hole in every corner.
  [PST-0773] No note. It hung on her door for years, and now she’s done with it, and she sent it to you instead of the trash.
  [=PST-0775] CHOICE: Pin it up over your bed.
    [PST-0775b] It looks wrong on your wall, somebody else’s grudge. You leave it there anyway, because it’s hers.
  [=PST-0776] CHOICE: Put it in the drawer with the letters.
    [PST-0776b] It goes in with her letters. There aren’t many, maybe nine, most of them one word long. You’ve kept every one.
