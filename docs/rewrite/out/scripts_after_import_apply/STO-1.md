# STO · js/content/paths/eureka_luft/story.js · Story events, part 1 (source lines 1–604: Room 214 to ROCK BOTTOM)

## Notes for the author
- Scope: source lines 1–604, from ROOM 214 to ROCK BOTTOM. THE CABINET UNDER THE SINK onward belongs to the second writer.
- Length: 1.29× the source by lint. About 650 words of that are the two placeholders, which were one line each and are now full scenes; the rest runs about 1.15×, spent on glosses and on giving people real lines. Two cuts: STO-0027 (folded into 0026) and STO-0408 (the "Head of Estate" corridor line, for length; the title is glossed at 0375).
- THE CORONATION RACE (placeholder). The Krönungsrennen is a real race in the sim (races_au.js, late September), and the race screen plays the race itself. This event fires two weeks earlier, at the start of early September, and can't know who wins. So I wrote race day up to the starter's call, built like your Yūshun: the commentators, the house track, the squires stamping for König and going silent for you, König at her gate with one line in dialect, then “Blink three.” / “Aye.” / “Set.” The sim's horn starts the real race, and CHECK or MATE gives the result. That needs the trigger change in the ⟨CHANGE⟩ note (race_before on that race, priority 70, so it replaces THE SAME CARD for that one race). Without the change it plays two weeks early and leaves her standing in the gate. Effect kept (WIL +6). Two new text-only branches: deaf vs not, and Khan if you're Together. "Gib ois" is Bavarian for "give it everything".
- FOOTSTEPS (placeholder). It deepens the mystery without naming anyone: the steps stop when she stops, the motion-sensor light on the landing below comes back on, and the fire door clicks shut. For the first time she knows somebody really was there. Each clue branch has its own detail, and the "nothing" branch still reads fine. It ends with her counting 26 steps three times, which matches the diary entry d.footsteps (interior.js:728). Ideas for the answer (not in the script): (a) the lilies are a perfume (Flora's hook, story.js:1003), so somebody from the house is wearing it at Tracen; (b) the Tracen follower isn't the pusher at all but König, keeping her oath to find them, or the Schulz girl reporting home; (c) the humming is a hymn every squire learns, which puts the pusher inside the Institute.
- Your lines are kept as [=]: all of Khan's arrival, the window line, "Cool." / "Yeah, cool. Meet with me weekly.", the Man O' War ceremony line, "Sorry, who the fuck are you?", "It gets quiet real fast.", and the Director's "dearie" / "Ms. Germany" lines here.
- Khan is never cruel: in "turn your back on her" she used to hit the drum right behind your head. Now she sits on your bag. When she yells and sees you flinch, she drops her voice.
- Horses are myth: the "horse-eared" statues are now just the three goddesses, Venus's "empty stable" is an empty locker room, and the "tack shop" is a pawnshop.
- Itsuki-san and Yuki first appear in FOUR LENGTHS (the Takarazuka replay), and they call the Krönungsrennen.
- New lines worth checking: Flora's "Khan has a quiet one?"; the Director tells you about Spießkönig herself, and Caviar, König's roommate, offers water (the carwash line); Khan's speech at ROCK BOTTOM; Khan in VOLUME KNOB; Hisame's "Monday, seven"; a hailing gloss at graduation and in each post-hailing opener. Cut as mirrored, aphoristic or wry closers: "you're my problem and I'm yours", "Good luck with that", "That's how distance works", "It didn't stop knocking. You stopped listening.", "the loudest thing you've ever heard", and the "which is worse" tails.
- Glosses at first mention: the three goddesses, Eejee, maiden and the grades, the Belmont, the Takarazuka Kinen, knight/Ritterin, the Arc, keitai, honor, Head of Estate, konbini, the oath (in both branches), Zugzwang, the 108 bells, the Krönungsrennen, and hailing.
- Continuity: WHAT COMES AFTER's subtitle is now "Early October 2004" (ruling). Fuchū has its macron. Spießkönig is "your stepmother" in narration. Linder uses no contractions. The expelled room is over Mrs. Kanda's noodle shop at ¥70,000. König's silks are sapphire and gold (as in MATE), not white as in *Expatriation*.
- Clashes, left as the source has them: Flight is called up as an exchange student though she's Japanese (CONTINUITY 15). The debut's "HUNGOVER" line can fire on a hangover alone, before Khan suspects anything. I left it, because a hangover is something she can see.

### Reviewer
- In the Coronation Race, “Aye.” is now narration in quotes like the rest of the ritual (CONTINUITY ruling), and its gloss moved to the prologue’s junior trial, where the ritual first appears. FOOTSTEPS now has her climb the whole stairwell again before counting, so the 26 is the full flight, as in the diary.

### Fix pass
- Similes cut in scenes you’ve edited: the blacksmith in the radiator, Flight glaring “like everyone in it borrowed something of hers”, “tents in a typhoon”, the machine that “glows like a shrine”, and FOOTSTEPS’ “That light says it wasn’t” (now “proves”). Your shipyard, sugar-glass and end-of-the-world lines are untouched.
- CHECK: König’s “Don’t get used to it” is gone. She says “Enjoy it.” and Lüft says “Oh, I will.” MATE is back to the original “Again?” / “Again.” (their rematch word, as in WAYFARING STAR), after “You went a hundred meters too early.” / “Yeah. I know.”
- NO ONE’S had her self-paid silks with “one black line”. It’s teal now, to match your silks and END.
- HOMECOMING’s “You still like hearing the bells before they ring” didn’t make sense. It’s “You still like being up before the bells.” FIRST LIGHT’s “the stand arrives” is now the noise from the stand hitting her.

### Round three
- ROOM 214: Khan fasted three days so the goddesses would send her a good one. ROCK BOTTOM: the nurse says she’s been in the chair two days without eating. Both are scenes you edited, so it’s one line each.
- VOLUME KNOB’s system note is now “There won’t be any more quicktime events. You’re adapted.” The code sets the adapted flag, and qte.js stops the events once it’s set.

## luft.y1.arrival · ROOM 214
⟨plays: the first turn of Program year 1, early January 2002. You meet Khan and Hisame.⟩
[=STO-0023] TITLE: ROOM 214
[=STO-0023b] SUB: Tracen Academy · Dormitory B · Early January 2002
[STO-0025] Room 214 is two beds crammed into a room built for one and a half, and a radiator that clanks all night.
[STO-0026] Half the room is already taken: a shelf over the far bed with three small wooden statues of Umamusume goddesses, incense, milk, a drum on a nail, and your roommate on her bed reaching for it all.
[CUT STO-0027] Your roommate is standing on her bed so she can reach the shelf.
[=STO-0028] khan: There you are. Eejee said you’d be late. What a predictable little creature!
[=STO-0029] !! Khan’s yell hits your ears.
[NEW] She sees you flinch and drops her voice.
[NEW] ~ Eejee, she’ll tell you later at enormous length, is a spirit only Khan can feel.
[STO-0030] khan: Agnes Khan! The virulent, pure servant of the three goddesses. I fasted three days so they’d send me a good one. The staff told me you’re sensitive to sound. Good! That makes this so much faster.
[=STO-0031] player: Makes what faster?
[=STO-0032] khan: Nothing, cutie!
[=STO-0033] PROMPT: What do you say to her?
  [STO-0034] CHOICE: “Dude, just shut up, or I’ll put you through the fucking window.”
    ⟨rivalry Khan +10, STR +4⟩
    [=STO-0035] khan: Two minutes! Oh, what a ferocious little temper.
  [=STO-0036] CHOICE: “Eureka Lüft. Nice to meet you.”
    ⟨bond Khan +6, rivalry Khan +4, CHA +4⟩
    [=STO-0037] khan: So polite! So courteous. You deserve the raw potential I see brimming in your veins.
    [=STO-0037b] khan: You smell like you’ve been sleeping in some shit, though. Wash up, please!
  [=STO-0038] CHOICE: Put your bag down without a word and turn your back on her.
    ⟨rivalry Khan +6, WIL +4⟩
    [STO-0039] She lets you get as far as unzipping the bag. Then she hops down and sits on it.
    [STO-0039b] khan: Rude! So very rude, you d5 little thing! Unpack later. Talk to me first!
[STO-0042] Two quiet knocks, thank the goddesses. A woman in a gray tracksuit, a stopwatch on a string around her neck.
[STO-0043] trainer: Lüft. I’m Hisame, your trainer, for the next three years.
[STO-0044] trainer: Program rules. Year one, you break your maiden and win a graded race, or finish top three in a G1. Years two and three, two G2 or G3 wins, or one G1.
[NEW] ~ Breaking your maiden means winning your first race. G1 is the top grade, then G2, then G3.
[=STO-0045] trainer: Miss a year and you’re out. There are no appeals, and the Director can’t save you twice.
[=STO-0046] player: Cool.
[=STO-0047] trainer: Yeah, cool. Meet with me weekly.
[STO-0048] khan: (at full volume) Don’t fret one bit, Hisame-sama! I, the heaven-sent Agnes Khan, shall see her to victory!
[NEW] Your hand goes over your left ear.
[STO-0049] trainer: Inside voice, Khan. Monday, seven a.m., Lüft. My office.

## luft.y1.ceremony · THE EXCHANGE HALL
⟨plays: Program year 1, turn 1 (late January 2002). You meet König, Man O' War, Caviar and Flight.⟩
[=STO-0055] TITLE: THE EXCHANGE HALL
[=STO-0055b] SUB: Star Exchange intake ceremony
[STO-0057] They open the Star Exchange Program in the great hall, with a brass band for twelve foreign stars.
⟨if: hyperacusis⟩
  [=STO-0059] !! The band strikes up, tuba first.
  [=STO-0060] You stand at the very back with your fingers pressed so hard into your ears that your nails leave marks.
[STO-0062] The exchange students are called up one at a time, you seventh. Some of the names you know from the racing papers.
[=STO-0063] ~ Man O’ War, Riddle’s Faraway, USA. Three G1s. She waves at the hall like it came to see her, and to be honest, dude, some of it did. You can tell she has some popularity already.
[=STO-0064] ~ Black Caviar, Hunter Victorium, Australia. Unbeaten. When the hall cheers, she flinches harder than you do.
[STO-0065] ~ Agnes Flight, who glares at the whole hall, then trips on the top step.
[=STO-0066] announcer: And from Königsstätten Bayern, the Heiress, Zugzwang König.
[=STO-0067] She is the tallest girl in the room. It gets quiet real fast. Her soles cross the boards in three steps.
[=STO-0068] Her eyes find the back of the hall, and you.
[STO-0070] Afterwards she’s waiting in the corridor, hands behind her back like your stepmother’s.
⟨if: at the parting in the prologue, you cursed the house⟩
  [=STO-0072] konig: You came.
  [=STO-0073] player: You thought I wouldn’t?
  [=STO-0074] konig: You said you’d burn the house down.
  [STO-0075] player: So? I still might.
⟨else⟩
  [=STO-0077] konig: You came.
  [STO-0078] She looks at you so long you start to feel stupid.
  [STO-0079] konig: You’re thin. Ibaraki didn’t feed you.
  [STO-0080] player: Ibaraki was fine, Koni’.
[=STO-0082] PROMPT: Your sister, after a year.
  [=STO-0083] CHOICE: “I’m going to earn it back. All of it.”
    ⟨bond König +8, honor +5⟩
    [=STO-0084] konig: Then earn it.
    [STO-0084b] Her hand comes up an inch toward your arm, then she remembers who’s watching and puts it back.
  [=STO-0085] CHOICE: “I didn’t come here for you.”
    ⟨rivalry König +10⟩
    [=STO-0086] konig: No. You came to race me.
    [STO-0086b] konig: That’s.. good. It’s good. Don’t keep me waiting. I hate waiting.
  [=STO-0087] CHOICE: “Did you ever find out who pushed me?”
    ⟨bond König +4⟩
    [STO-0088] She doesn’t answer right away. Her tail cracks once against the wall, angry, and not at you.
    [STO-0088b] konig: Not yet. I haven’t stopped looking.

## luft.y1.flora · THE GREENHOUSE
⟨plays: Program year 1, turn 3 (late February 2002), at three in the morning. You meet Flora. stress −8, bond Flora +6.⟩
[=STO-0095] TITLE: THE GREENHOUSE
[=STO-0095b] SUB: 03:00
[STO-0097] Khan’s snoring again, so you go out to the greenhouse behind Dormitory B. Nobody prays in there.
[STO-0098] Somebody’s already inside, in an apron over her pajamas, watering seedlings by flashlight.
[=STO-0099] flora: Oh! Khan’s roommate. Mind the step, sweetheart. You look like you haven’t slept since Germany.
[STO-0100] flora: I’m Flora. Khan’s cousin, the eldest Agnes here...
[NEW] player: You’re rather quiet for an Agnes.
[NEW] flora: Hell, somebody had to be..!
[STO-0101] flora: Look at these! Moonflowers! They only open at night, so I sit up with them. Isn’t that silly?
[=STO-0102] She crushes a sprig of lavender and holds it under your nose.
[STO-0103] flora: Put that in your pillowcase. Your nose gets a job, and your ears get the night off. Sort of.
[STO-0104] flora: Khan means well. Mostly! When she’s too much, come out here. I’m up every night at three.

## luft.y1.manowar · VOLUME
⟨plays: Program year 1, turn 5 (late March 2002).⟩
[=STO-0110] TITLE: VOLUME
[=STO-0110b] SUB: The cafeteria
[=STO-0112] manowar: AND THEN IN THE BELMONT I TOLD HER, I SAID...
[STO-0113] Man O’ War has taken over the middle table of the cafeteria. Six girls sit around her laughing on cue. She’s dyed one strand of her hair green this week, and three of them have done the same. A rather stereotypical popular girl, if you would, except Man O’ War can back almost all her claims up with her own skill, which helps multiply her popularity even more.
[=STO-0114] !! Man O’ War hits the punchline, and her whole table screams.
⟨choice, no prompt⟩
  [=STO-0116] CHOICE: Ask her, politely, to keep it down.
    ⟨check: CHA 180⟩
    ⟨pass · bond Man O' War +10, CHA +4⟩
      [STO-0117] manowar: Oh my goddesses, the ear thing! You’re the ear girl! That is literally SO interesting.
      [STO-0117b] She moves her whole court to your table and finishes the story in a stage whisper, right into your ear.
    ⟨fail · stress +10, rivalry Man O' War +4⟩
      [=STO-0118] manowar: Sorry, who the fuck are you? Is she with someone?
      [=STO-0118b] Six girls laugh at exactly the same moment.
  [=STO-0119] CHOICE: Put up with it and eat your rice.
    ⟨stress +8, adaptation +3, WIL +6⟩
  [=STO-0120] CHOICE: Tell her the Belmont is “a dirt race for people who couldn’t get into a turf one.”
    ⟨rivalry Man O' War +15, CHA +3⟩
    [=STO-0121] The cafeteria goes silent. Man O’ War sets her spoon down on the tray.
    [=STO-0121b] manowar: Oh, it is ON, Bavaria.
    [STO-0121c] manowar: You, me, the track. I’m bringing the whole table. Finally, somebody here with a mouth on her! Flashy as fuck, dude, I love it!

## luft.y1.fourlengths · FOUR LENGTHS
⟨plays: Program year 1, turn 12 (early July 2002). INT +8, rivalry König +3, rivalry Khan +3.⟩
[=STO-0127] TITLE: FOUR LENGTHS
[=STO-0127b] SUB: Dorm common room · the Takarazuka Kinen replay
[=STO-0129] Half the dorm is crowded around the common-room television. You watch from the hallway, through the door, where it’s quieter.
[STO-0130] It’s the Takarazuka Kinen, the summer G1 the fans vote for, and your sister’s first race in Japan. Man O’ War’s in it too.
[STO-0131] König breaks first and takes them around at a crawl, and for 1,600 meters of the 2,200 the field fidgets behind her.
[STO-0132] At the far turn she lets it out a notch at a time, and the girls behind her come apart one by one.
⟨NEW SPEAKERS: itsuki (Itsuki-san) and yuki (Yuki), the Japan Racing Live commentators⟩
[NEW] itsuki: What’s happening back there, Yuki? They’re all slowing down!
[NEW] yuki: I don’t know, Itsuki-san! It’s like they forgot how legs work!
[STO-0133] ~ You know exactly what’s happening: the Gaze, the Pace and the Form. You learned them in the same frozen yard.
[=STO-0134] König, by four lengths. Man O’ War second, with her mouth open.
[STO-0135] khan: (right behind you, much too loud) Is that what you were like?!
[NEW] You flinch so hard you hit the doorframe, and Khan claps a hand over her own mouth.
[STO-0136] player: That’s… uh... what we were both like.
[STO-0137] khan: (in what she thinks is a whisper) Not for one shimmering second, my gloomy little duchess! I’ve watched you jog the fence for six months like your knees are sugar glass. The goddesses must be withholding info about you from me.

## luft.y1.vending · THE MACHINE BEHIND DORM B
⟨plays: at random (40% a turn) from April 2002, once your drinking has reached 20. Once.⟩
[=STO-0143] TITLE: THE MACHINE BEHIND DORM B
[=STO-0143b] SUB: 01:30
[STO-0145] There’s a vending machine behind Dormitory B that sells beer, ¥300 a can, and nobody has ever asked why. Perhaps it’s some staff secret none of them want to tell Director Akikawa about.
[STO-0146] It hums at 50 hertz and stays lit all night.
⟨choice, no prompt⟩
  [=STO-0148] CHOICE: Feed it coins.
    ⟨alcohol +10, stress −10, ¥−600⟩
    [=STO-0148b] The can is cold and the world gets a little smaller. You hate how good that feels.
  [=STO-0149] CHOICE: Unplug it.
    ⟨check: WIL 220⟩
    ⟨pass · alcohol −6, WIL +8⟩
      [=STO-0150] You pull the plug out of the wall and the hum stops. It’s the best silence you’ve heard all week.
    ⟨fail · alcohol +8⟩
      [=STO-0151] You reach for the plug, and your hand goes to the coin slot instead.
  [=STO-0152] CHOICE: Go back upstairs. Khan is asleep, and for once she’s quiet.
    ⟨needs bond Khan 25+ · alcohol −4, stress −4, bond Khan +3⟩
    [STO-0153] She talks in her sleep, and somewhere between the goddesses’ names, there’s yours.

## luft.y1.yearend · SNOW ON THE RAIL
⟨plays: the end of Program year 1 (late December 2002).⟩
[=STO-0159] TITLE: SNOW ON THE RAIL
[=STO-0159b] SUB: Late December 2002
[=STO-0161] It snows on the last day of the year. Snow is the quietest weather there is, and you stand on the outer track in it until your ears stop ringing.
⟨if: you've met Khan · bond Khan +4, rivalry Khan +3⟩
  [STO-0163] Then Khan climbs the fence behind you and starts bellowing a New Year hymn to the three goddesses, and your ears ring all over again.
  [STO-0164] You shove her into a snowdrift.
  [NEW] khan: (from the snowdrift) You pushed a holy woman into the snow on the holiest night of the year! They saw that..! You’re very much so being cursed tonight!
  [NEW] player: Jeez, dude. Then sing quieter.
  [NEW] She lies there laughing and keeps singing, quieter now, until the song is over. It’s hard to resist a small laugh of your own. For once, even in the frigid weather, it feels warm.

## luft.debut · THE GATE
⟨plays: right before your debut race.⟩
[=STO-0173] TITLE: THE GATE
[=STO-0173b] SUB: Make Debut
[STO-0175] The starting gate is a steel box with a spring-loaded door. When it opens, it sounds like the damned end of the world.
[=STO-0176] You’ve known that since the hospital.
⟨if: you've met Khan · adaptation +3, WIL +6, rivalry Khan +6⟩
  [=STO-0178] Then, over the whole stand, you hear one voice.
  ⟨if: you're hungover, or Khan has started to suspect you drink⟩
    [=STO-0180] khan: EUREKA! RUN, YOU GORGEOUS HUNGOVER DISASTER! THE GODDESSES ARE WATCHING!
  ⟨else⟩
    [=STO-0181] khan: EUREKA! RUN, YOU GORGEOUS MISERABLE DISASTER! THE GODDESSES ARE WATCHING!
  [=STO-0182] You’re so annoyed you barely hear the gate.
⟨else · WIL +4⟩
  [STO-0185] trainer: Breathe out when the doors go. Then run, kid.

## luft.firstwin · FIRST LIGHT
⟨plays: after your first win. honor +3, WIL +6.⟩

[=STO-0192] TITLE: FIRST LIGHT
[=STO-0194] You cross the line first, and for one whole second the noise hasn’t caught up with you yet.
[STO-0195] Then the noise from the stand hits you all at once, and you stand there in it.
⟨if: you've met Khan⟩
  [=STO-0196] khan: (from the rail) What a crooked, beautiful win! The goddesses saw every step!

## luft.sisters.card · THE SAME CARD
⟨plays: before the first race you run with König in the field.⟩
[=STO-0202] TITLE: THE SAME CARD
[=STO-0202b] SUB: The paddock
[STO-0204] Your name and hers are on the same race card, and the paddock can’t decide which of you to watch.
[=STO-0205] Her boots ring on the walkway. You count the steps without meaning to.
⟨if: rivalry König 50+⟩
  [=STO-0207] She stops close enough that you have to tip your head back.
  [STO-0208] konig: I won’t go easy on you.
  [STO-0209] player: You never went easy on me once in your whole life.
  [STO-0210] konig: Good. Then you won’t cry about it after.
⟨else · bond König +4⟩
  [STO-0212] konig: (very quietly) Far turn. The noise from the stand doesn’t reach it. Go there.
  [STO-0213] player: Huh? Are you helping me?
  [STO-0214] konig: No. I’m telling you where you’ll see my back.
  [NEW] She walks off fast, and her ears have gone red.

## luft.sisters.win · CHECK
⟨plays: after every race where you finish ahead of König. honor +4.⟩

[=STO-0221] TITLE: CHECK
[STO-0223] You finished ahead of her, and it’s up on the board.
[STO-0224] She finds you afterwards, still in her silks, and for a second you can’t tell if she means to hug you or hit you.
⟨if: rivalry König 60+ · rivalry +6⟩
  [=STO-0225] konig: Enjoy it.
  [NEW] player: Oh, I will.
  [=STO-0225b] She leaves. Her boots are louder than usual, on purpose.
⟨else · bond König +6⟩
  [=STO-0226] konig: Mother would have...
  [STO-0226b] She stops. Her face doesn’t move, but her fists close, and you can see her trying to say something kind.
  [=STO-0226c] konig: Well run, Duchess.
⟨the next string sits inside a code expression (the beatKonigG1 counter) and is never shown⟩
[=STO-0227] G1

## luft.sisters.loss · MATE
⟨plays: after a race where König beats you (not twice in two turns).⟩

[=STO-0232] TITLE: MATE
[=STO-0234] You watched her back for the whole stretch, sapphire and gold getting smaller.
⟨if: rivalry König 50+ · fracture +6, rivalry +4⟩
  [=STO-0235] You hear her boots on the walkway back, every single step.
⟨else · WIL +5⟩
  [NEW] konig: You went a hundred meters too early.
  [NEW] player: Yeah. I know.
  [=STO-0236] konig: Again?
  [=STO-0236b] player: Again.

## luft.knighted · SPURS
⟨plays: after your first G1 win.⟩
[=STO-0241] TITLE: SPURS
[=STO-0241b] SUB: A G1 victory
[STO-0243] In Königsstätten, a squire becomes a knight, or, a ‘Ritterin’, the day she wins a G1. There’s no other ceremony.
[=STO-0244] You have one now.
⟨if: bond König 50+, or the truce with König · knighted, oath renewed, honor +15, standing +15, bond König +8⟩
  [=STO-0246] A package comes from Bavaria. Inside are a pair of silver spurs and one line in your sister’s hand:
  [=STO-0247] ~ “Ritterin Eureka. Z.”
  [NEW] She sent them herself, and you have to sit down for a minute.
⟨else · knighted by your own hand, honor +10, rivalry König +6⟩
  [=STO-0250] Nobody from Bavaria writes, and nobody from Bavaria is going to.
  [STO-0251] So you buy a pair of cheap brass spurs at a pawnshop by Fuchū station and fasten them to your own boots.
  [STO-0252] player: Ritterin Eureka. Cool...

## luft.venus.paper · THE QUEEN OF LONGCHAMP
⟨plays: Program year 1, turn 19 (late October 2002).⟩
[=STO-0259] TITLE: THE QUEEN OF LONGCHAMP
[=STO-0259b] SUB: The racing paper · October 2002
[STO-0261] Front page of the racing paper: Venus Paques, Royal Stables of Versailles, wins the Arc, Europe’s biggest race, by three lengths.
[=STO-0262] ~ “Nobody in Europe can live with her. The one runner who ever made her work for it is in Japan this year.”
[STO-0263] The same page is pinned to your sister’s door, with a small, neat cross drawn over Venus’s face. Her sweet little smile looks horrible with that cross on top of it.
[STO-0264] konig: (passing, not stopping) Her. Next year, her. Don’t touch that.
[NEW] player: I wasn’t going to…

## luft.venus.card · VERSAILLES
⟨plays: before the first race you run with Venus Paques in the field.⟩
[=STO-0270] TITLE: VERSAILLES
[=STO-0270b] SUB: The paddock
[STO-0272] Venus Paques, the best runner in Europe, is waiting in the paddock, bouncing on her toes. She sees you and lights up. Her words come out in German, suprisingly, but her thick French accent cuts through it.
[=STO-0273] venus: Oh! The sister they sent away!
[STO-0274] venus: S-Sorry! That came out so wrong. I’m so happy to meet you!
[STO-0275] venus: She talks about you, you know. In an empty locker room, when she thinks nobody’s there! It’s so cool! Really!
[STO-0276] venus: I was outside, working up the nerve to ask her to teach me. Again! I didn’t mean to hear.
⟨choice, no prompt⟩
  [=STO-0278] CHOICE: “Then you know what I can do.”
    ⟨rivalry Venus +8, WIL +4⟩
    [=STO-0279] venus: I know what she thinks you can do. I can’t wait to see it!
  [=STO-0280] CHOICE: Walk past her without a word.
    ⟨rivalry Venus +4, CHA +3⟩
    [STO-0281] She calls after you to have a lovely race, and means it. You kind of feel bad. Sweet girl.

## luft.venus.beat · LONGCHAMP CAN WAIT
⟨plays: after every race where you beat Venus. honor +6, renown +200, bond König +3.⟩

[=STO-0287] TITLE: LONGCHAMP CAN WAIT
[=STO-0289] You beat Venus Paques.
[=STO-0290] The French papers spell your name three different ways the next morning.
⟨if: you've met König⟩
  [=STO-0291] A telegram from your sister comes before you’re out of the shower.
  [=STO-0291b] ~ “Good.”
  [NEW] You grin at it for a whole minute, dripping on the tiles.

## luft.opera.card · THE LATE ERA
⟨plays: before the first race you run with T.M. Opera O in the field. WIL +4, CHA +2.⟩
[=STO-0297] TITLE: THE LATE ERA
[=STO-0297b] SUB: The paddock
[=STO-0299] T.M. Opera O is in the field. She races about once a year now, and the old trainers on the rail take their hats off as she goes past.
[STO-0300] reporter: Opera O! Your new academy! When does your first runner debut?
[=STO-0301] She doesn’t slow down.
[STO-0302] ~ “HAAAH HAH HA! When they’re ready, my radiant fans!”

## luft.manowar.back · NEW AGAIN
⟨plays: after a graded win while Man O' War has dropped you for being boring. bond Man O' War +6.⟩
[=STO-0308] TITLE: NEW AGAIN
[STO-0310] Your keitai, your flip phone, buzzes before you’re out of your silks.
[STO-0311] ~ “FLASHY FUCKING WIN GIRL!!! lunch tomorrow?? my table. wear something not white or gray tho cuz ur silks r bland. MOW!!”
[NEW] ~ “NOW!!*”
[STO-0312] She dropped you weeks ago for being boring. You’re annoyed at how glad you are.

## luft.y2.letter · RETURN ADDRESS
⟨plays: Program year 2, turn 2 (early February 2003). honor +3, stress −6, WIL +6, then a little stress each turn for three turns.⟩
[=STO-0320] TITLE: RETURN ADDRESS
[=STO-0320b] SUB: Early February 2003
[STO-0322] A letter with the house seal, in your stepmother’s hand. She hasn’t written once since the car at the gate.
[=STO-0323] ~ “I watch all your results. Your left hand is still lazy at the turn. Fix it. I am proud of you. S.”
[STO-0324] That’s the whole letter. You read it eleven times, and lightly cry at the end every time.
[NEW] Mother.
[=STO-0325] LABEL: Her letter

## luft.footsteps · FOOTSTEPS
⟨plays: at random (20% a turn) from Program year 2 on, during the Program. Once. fracture +12, stress +12.⟩
[=STO-0330] TITLE: FOOTSTEPS
[=STO-0330b] SUB: The east stairwell of the main building
[STO-0332] Past midnight, climbing the east stairwell of the main building, you hear footsteps on the steps below you. In no hurry.
⟨if: your stairs clue was boots⟩
  [STO-0333] Steel soles, heel first, in the slow, even walk the Institute drills into every squire. One of ours.
⟨if: your stairs clue was lilies⟩
  [STO-0334] Under the floor polish there are lilies, in a concrete stairwell where nothing has ever grown.
⟨if: your stairs clue was humming⟩
  [STO-0335] Somebody’s humming, low. It’s the same tune as that night. The same goddess-damned tune.
[NEW] You stop on the landing. So do they.
[STO-0336] You spin around so fast you nearly go down the stairs yourself. There’s nobody there.
[STO-0337] But the sensor light on the landing below, which clicked off a whole flight ago, is on again. Somebody just walked under it.
[NEW] At the bottom, the fire door eases shut on its arm and clicks.
[NEW] It’s been more than two years since the forty-one steps and the hand between your shoulder blades, and you’ve told yourself every footstep since was in your head. That light proves it wasn’t.
[NEW] player: Hello..?
[NEW] Nobody answers. The light clicks off.
[NEW] You go back down to the fire door and climb the whole stairwell again with your back to the wall, counting. Twenty-six steps. You count them three times.
[NEW] Whoever pushed you, whoever ruined you, they’re here.
[NEW] A chill hits your skin.
[NEW] You really oughta’ watch out, now.
⟨(game creator note: have this encounter add stress.)⟩

## luft.linder.intro · THE MAN FROM THE AKADEMI
⟨plays: the first turn during the Program that your honor reaches 35. You meet Linder. bond Linder +10.⟩
[=STO-0343] TITLE: THE MAN FROM THE AKADEMI
[=STO-0343b] SUB: The back straight · after dark
[STO-0345] Someone in a gray coat is standing at the rail of the back straight, timing your last lap with an old brass stopwatch. The Tracen girls gossip about him, the ‘lonesome’ German young man who’s apparently got the hots for the Tracen event coordinator, Light Hello.
[STO-0346] You know him before he turns around. Everyone at the Institute knew Moka Linder.
[=STO-0347] He was seventeen when you and your sister learned to walk. He used to stand in the yard holding out a finger for each of you. Now he trains König for the Star Exchange, and he isn’t supposed to be anywhere near you.
[=STO-0348] linder: Duchess.
[STO-0349] player: Oh, fuck. Nobody calls me that anymore.
[=STO-0350] linder: I do. Your stride is short on the left, the way it was at twelve. And your last 400 was faster than anything König ran this week.
[NEW] He says it too fast, like he rehearsed it.
[STO-0351] linder: Your honor has been noticed in Bavaria. Not enough for anyone to say so. But… enough that I could come.
[NEW] ~ Honor is your standing with the house. Yours hit bottom the day they released you.
[=STO-0352] PROMPT: Linder is waiting.
  [=STO-0353] CHOICE: “You stood in that hall and said nothing when they sent me away.”
    ⟨WIL +8, honor +2⟩
    [=STO-0354] linder: Yes.
    [STO-0354b] He doesn’t apologize or explain. He just agrees, and you came for a fight, and now you don’t know what to do with your hands.
    [=STO-0354c] linder: That is why I am here. I owe you a debt. I intend to pay it.
  [=STO-0355] CHOICE: “Does König know you’re here?”
    ⟨INT +6, bond König +2⟩
    [STO-0356] linder: No. If she knew, she would have to report it, and she would not want to.
    [STO-0356b] linder: She asks about you, in her way. Every week she asks whether the her left hand is ever ‘too off’. That is how she asks if you are all right.
  [=STO-0357] CHOICE: “Then teach me something.”
    ⟨WIL +6, INT +4⟩
    [STO-0358] linder: Understood, Duchess. From the gate, again. I will tell you when it is wrong.
[=STO-0360] linder: If anyone from the house sees us together, I lose my post. Keep that in mind when you decide how often you want me.

## luft.y2.mother · THE LETTER FROM BAVARIA
⟨plays: Program year 2, turn 13 (late July 2003). Spießkönig dies; a little stress each turn for six turns after.⟩
[=STO-0366] TITLE: THE LETTER FROM BAVARIA
[=STO-0366b] SUB: Late July 2003
[STO-0368] The Director comes to Room 214 herself, and knocks so softly you nearly miss it.
[STO-0369] director: Eureka. Sit down, dearie.
[STO-0371] director: Bavaria called. Your stepmother had a heart attack at her desk this morning. She’s gone, dearie. I’m so sorry.
[=STO-0372] She was fifty-two.
[NEW] In the study she had the clock taken out of, so you wouldn’t hear it tick.
[NEW] player: …Does König know?
[NEW] director: She’s being told now.
[STO-0374] König’s room is two doors down. With your ears you’d hear her cry, or pace. For an hour she makes no sound at all, and that scares you worse than crying.
[STO-0375] Because she’s abroad, the house makes her Head of Estate, head of the whole family, by fax. It prints at 03:12 in the admin office. It’s such a gracious honor, boiled down to paper. A sprinkle of salt on her wound.
[=STO-0377] PROMPT: What do you do?
  [=STO-0378] CHOICE: Go to her room and knock.
    ⟨bond König +15, fracture +10, stress +15 · sets the truce with König⟩
    [=STO-0380] She opens the door in her uniform. She has been sitting on the edge of the bed in it for four hours.
    [NEW] caviar: (from the other bed, lamp on, knees up) Sorry. I’ll… I’ll get water. Does anyone want water?
    [NEW] player: Yeah. Thanks.
    [STO-0381] konig: I was going to win here. The Japan Cup, the Arima. Then go home, put the trophies on her desk, and kneel.
    [=STO-0382] konig: I ran out of time.
    [STO-0383] Her face does nothing while she says it. It never could, so you watch her hands instead, and they’re shaking.
    [=STO-0384] You sit next to her on the bed with your shoulder against hers, and you stay until the birds start.
  [=STO-0387] CHOICE: Stay away. She doesn’t want you. She never did.
    ⟨rivalry König +10, fracture +15, stress +20⟩
    [STO-0388] You lie on your bed with your hands over your ears until morning. You don’t sleep. You don’t think she does either.
  [=STO-0389] CHOICE: Find something to drink.
    ⟨alcohol +20, fracture +8, stress +5, a binge⟩
    [STO-0390] First the machine behind Dorm B, then the konbini, the all-night store by the station, then a bar in Fuchū whose name you never learn.
[=STO-0392] LABEL: Spießkönig
⟨if: bond König 50+, or the truce with König · oath renewed⟩
  [=STO-0395] Three days later there’s a note under your door in your sister’s hand.
  [STO-0395b] ~ “I inherit what she gave us. Z.”
  [NEW] The oath that tied you to Spießkönig, the one thing the house couldn’t take, is König’s now. It’s sweet, in a way. You’re forever inseperable by this single formality.
⟨else, if: rivalry König 60+ · oath revoked, fracture +10⟩
  [=STO-0398] Three days later a letter arrives on house paper. It’s a formal document, not a note.
  [=STO-0398b] ~ “The oath of Spießkönig ends with Spießkönig. Zugzwang König, Head of Estate.”
  [NEW] The oath that tied you to Spießkönig was the one thing the house couldn’t take, and König just took it.
  [NEW] Something tells you this split between you two is now rather unrepairable.

## luft.y2.coronation · ZUGZWANG
⟨plays: Program year 2, turn 15 (late August 2003).⟩
[=STO-0405] TITLE: ZUGZWANG
[=STO-0405b] SUB: August 2003
[STO-0407] Your sister comes back from the funeral wearing her mother’s ring on a chain around her neck, because it doesn’t fit her finger yet.
[CUT STO-0408] Corridors empty even faster for her now. Tracen calls her “the Head of Estate,” half as a joke, and she lets it.
[NEW] ~ Zugzwang is a chess word, for when every move you have possible makes your position worse. Hell of a thing to name a baby. She was named that to mirror the style the Akademi puts in place, but now, it seems to fit her in a new position of power with so many mistakes to make.
[=STO-0409] konig: Walk.
[=STO-0410] You walk the outer track at dusk, her boots and yours.
[STO-0411] konig: The elders want to know what I’ll do with you.
[=STO-0412] player: And?
[STO-0413] konig: So. What do you want?
[=STO-0414] PROMPT: What do you want?
  [=STO-0415] CHOICE: “To come home properly. As the Duchess.”
    ⟨bond König +10⟩
    [STO-0416] konig: Then win. They can argue with me. They can’t argue with a couple G1s.
  [=STO-0417] CHOICE: “Your crown.”
    ⟨rivalry König +25, bond König −10 · starts the war with König⟩
    [=STO-0418] She stops walking.
    [=STO-0418b] konig: Again.
    [=STO-0418c] player: Your crown, Zugzwang. I want it.
    [STO-0418d] konig: Then take it on the track, where they can all see. That’s the only place the house will believe it. Despite your insults to me, Duchess, I, for one, still love you. I won’t argue if you take it.
  [=STO-0419] CHOICE: “Nothing from you. Nothing from any of you.”
    ⟨check: WIL 380⟩
    ⟨pass · bond König +6, WIL +8⟩
      [STO-0420] konig: Ha. Aha. I see.
      [=STO-0420b] For the first time in two years, you hear her laugh. It lasts about a second.
    ⟨fail · fracture +8⟩
      [STO-0421] Your voice cracks halfway through “any.” She pretends not to notice, and your ears burn for the rest of the lap.

## luft.y2.yearend · THE QUIETEST NIGHT
⟨plays: the end of Program year 2 (late December 2003).⟩

[=STO-0427] TITLE: THE QUIETEST NIGHT
[=STO-0427b] SUB: Late December 2003
⟨if: deaf (Silence)⟩
  [STO-0430] On New Year’s Eve the temple bell rings 108 times, once for each worldly desire, to drive them out. You watch it swing.
  [=STO-0431] You count all 108 swings and don’t hear one of them.
⟨else · adaptation +4, WIL +6⟩
  [STO-0433] On New Year’s Eve the temple bell rings 108 times, once for each worldly desire, to drive them out.
  [STO-0434] Every one goes through your skull into your teeth, and you stay for all 108.

## luft.y3.offer · WHAT COMES AFTER
⟨plays: Program year 3, turn 18 (early October 2004).⟩

[=STO-0443] TITLE: WHAT COMES AFTER
[STO-0443b] SUB: Early October 2004
[=STO-0445] A letter on house paper, sealed with the new Head of Estate’s ring.
⟨if: you told König you want her crown · sets her challenge, rivalry König +5⟩
  [=STO-0447] ~ “Königsstätten Krönungsrennen. Galopprennbahn Königsstätten. Any year you like. I will be there. Z.”
  [STO-0448] The Krönungsrennen is the Coronation Race, 2,400 meters on the house’s own track. She’s left you no polite way to decline.
⟨else, if: bond König 50+ and honor 45+ · bond König +5⟩
  [=STO-0451] ~ “There is an empty chair at the table. It has your name on it. It always has. Z.”
  [NEW] She means come home, as the Duchess.
⟨else⟩
  [=STO-0454] ~ “Finish the Program. Then we talk. Z.”

## luft.graduation · THREE YEARS
⟨plays: at graduation, after Program year 3. honor +8, CHA +6. The hailing comes right after.⟩
[=STO-0460] TITLE: THREE YEARS
[=STO-0460b] SUB: Graduation · WS Program
[=STO-0462] In the great hall, the Director reads out seat seven’s name.
⟨if: deaf (Silence)⟩
  [=STO-0463] You don’t hear it. You see Khan jump to her feet and start shouting, and that’s how you know.
⟨else⟩
  [STO-0463b] The applause hits you from every side, and you stand there in it.
[=STO-0464] director: Eureka Lüft! You came in through the flowerbed, dearie, and you’re leaving by the front door.
[NEW] ~ Then comes the hailing: saying out loud who you’ll race for now. Your house, the academy, or nobody. It’s a hard decision, and you probably should have thought about this earlier.

## luft.expelled · NO APPEALS
⟨plays: when you fail a Program year. stress +15, honor −5.⟩

[=STO-0470] TITLE: NO APPEALS
[=STO-0470b] SUB: The Program is finished with you
[STO-0472] trainer: That’s the year, kid. You know the rule.
[=STO-0473] player: I know the rule.
[=STO-0474] trainer: For what it’s worth, you’re the most stubborn pain in the ass I’ve ever put a stopwatch on.
[=STO-0475] Your seat goes to a girl from Seville. You pack your boots, and you don’t go back to Ibaraki.
[STO-0476] You rent the room over Mrs. Kanda’s noodle shop in Fuchū, ¥70,000 a month, and train on the riverbank. No trainer, no stipend: you pay for everything and race for the money.

## luft.post.house · HOMECOMING
⟨plays: the first turn after the Program, if you hailed the house. standing +30, honor +5, bond König +5.⟩

[=STO-0484] TITLE: HOMECOMING
[=STO-0484b] SUB: Bavaria
[=STO-0486] The Institute wakes at 04:30 with two bells, and then two hundred pairs of steel-soled boots hit the stone.
⟨if: deaf (Silence)⟩
  [=STO-0487] You feel them through the floor instead. You find you almost prefer it.
⟨else⟩
  [STO-0487b] You were awake at ten past four. You still like being up before the bells.
[=STO-0488] Your sister is waiting at the top of the stairs. She nods once.
[=STO-0489] konig: Home.

## luft.post.tracen · TRACEN RED
⟨plays: the first turn after the Program, if you hailed Tracen. standing +20, CHA +8.⟩
⟨(creator note: tracen tracksuits are red! Not blue. Changed it <3)⟩
[STO-0495] TITLE: TRACEN RED
[=STO-0495b] SUB: Alumna
[STO-0497] You hailed Tracen, so you sew its crest onto your jacket over the spot where the Königsstätten one used to be.
[=STO-0498] director: Aha! Welcome to the family, Ms. Germany. It’s louder than yours. We’re working on it!

## luft.post.free · NO ONE'S
⟨plays: the first turn after the Program, if you hailed no one. Every stat ceiling +40, honor +5, CHA +6.⟩

[=STO-0504] TITLE: NO ONE’S
[=STO-0504b] SUB: Your own name
[STO-0506] You hailed no one. There’s no crest, and the only silks are the ones you pay for: plain white, with one teal line at the collar.
[=STO-0507] Reporters ask whose racer you are, and you tell them.
[=STO-0508] player: Mine.

## luft.post.solo · THE RIVERBANK
⟨plays: the first turn after you're expelled. WIL +10, INT +6.⟩

[=STO-0514] TITLE: THE RIVERBANK
[=STO-0514b] SUB: Solo
[STO-0516] You train on the Tama riverbank at dawn, between the joggers and an old man who practices the trumpet very badly.
⟨if: hyperacusis⟩
  [=STO-0517] The trumpet is a fucking crime. You run until you can’t hear it.
[=STO-0518] There’s no stopwatch on a string anymore, so you count your own splits.

## luft.post.crown · THE CORONATION RACE
⟨plays (as the code stands): the start of early September 2005, if you hold your sister's challenge, which means you asked for her crown in ZUGZWANG and got her letter in WHAT COMES AFTER. WIL +6.⟩
⟨CHANGE: fire it right before the race instead: trigger 'race_before', when { raceId: 'konigsstatten-kronungsrennen', flag: 'konigChallenge', inField: 'konig' }, priority 70, so it replaces THE SAME CARD for this one race. It's written as race day and ends on the starter's “Set.”, so the sim's horn starts the real race. See Notes.⟩
[=STO-0524] TITLE: THE CORONATION RACE
[=STO-0524b] SUB: The challenge stands
[STO-0526] itsuki: Good evening, and welcome to a very special Japan Racing Live, by satellite from Bavaria!
[STO-0527] yuki: The Krönungsrennen, Itsuki-san! I can’t believe they let us in!
[STO-0528] The Galopprennbahn Königsstätten. One stone grandstand hung in sapphire and gold, the elders in its front row in black, crested with one teal sash over their shoulders. You won your junior trial here.
[NEW] Two years ago you asked your sister for her crown, and she said take it on the track, where they can all see. This is the track.
[NEW] Two hundred squires line the rail in their steel-soled boots.
⟨NEW branch, if: deaf (Silence)⟩
  [NEW] When König walks out, they stamp all at once. You feel it through the turf, up your shins. When you walk out, the ground goes still.
⟨else⟩
  [NEW] When König walks out, they stamp all at once, like a shipyard dropping every anchor it owns, right into your ears. When you walk out, they stop. It’s horrifying, really. The absolute loyalty they have for the crown.
  [NEW] You really, REALLY, want that honor.
[NEW] itsuki: And there she is, the Head of Estate herself, Zugzwang König!
[NEW] yuki: And her sister, Eureka Lüft! The papers here call it a familial calamity of operatic magnitudes!
[NEW] itsuki: Is that good, Yuki?
[NEW] yuki: I don’t know! I read it with a dictionary!
[NEW] At the gates she’s already by hers, her mother’s ring on its chain inside her silks, looking at you.
[NEW] konig: Grandmother’s in the front row. Every knight in the house is here.
[NEW] player: I know. I saw dipshit.
[NEW] konig: You wanted them to see. So did I.
[NEW] Then, so low no elder could catch it, in the dialect you grew up with, she says,
[NEW] konig: Gib ois, Eureka.
[NEW] ~ Bavarian, for “give it everything.”
⟨NEW branch, if: you and Khan are together⟩
[NEW] Somewhere up in the stand, way off key, somebody starts a hymn to the three goddesses in Mongolian, the whole front row of elders turns to glare, and for the first time all day you want to laugh. She’s praying for you, as she always does. This one feels extra heartfelt.
[NEW] The steel door shuts behind you. You’ve wanted this so long that your hands are shaking, and you have to hold on to the bars.
[NEW] “Blink three.”
[NEW] “Aye.”
[NEW] “Set.”

## luft.overload · OVERLOAD
⟨plays: whenever fracture reaches 100 while you have hyperacusis (at most every four turns).⟩
[=STO-0536] TITLE: OVERLOAD
[=STO-0536b] SUB: Room 214 · the middle of the night
[=STO-0538] It all comes at once.
⟨if: you asked Khan too early and she turned you down⟩
  [STO-0539] Khan on the roof, so gentle about saying no, so sure you didn’t mean it.
⟨if: you've been beaten up⟩
  [=STO-0540] The alley, the ground coming up at you, and the sound your own ribs made.
⟨if: three or more losses in a row⟩
  [=STO-0541] Another race and another back to stare at, with the stand screaming for somebody else.
[=STO-0542] Under all of it is the noise: the radiator, the clock, the trains, your own breath in your throat. A year of it, then two, and no end.
[=STO-0543] !! A train goes past, and the window rattles in its frame.
[=STO-0545] Khan’s tape player is on the desk, the one she plays temple chants on at five in the morning, with her headphones plugged in. The volume dial goes to thirty.
[=STO-0546] You could make it stop.
[=STO-0548] PROMPT: Your hand is on the dial.
  [=STO-0549] CHOICE: Turn it all the way up. Make it stop for good.
    ⟨you go deaf: Silence replaces hyperacusis · fracture −60, stress −30, honor −5⟩
    [=STO-0552] ~ Louder. Come on. Louder than all of it.
    [=STO-0555] Then nothing.
    [=STO-0556] Khan is shaking you. Her mouth is moving, probably shouting, and you watch it move.
    [STO-0557] You’ve never seen anything so peaceful. Somewhere far down, you know that’s the worst thing that’s ever happened to you.
    ⟨small gray system note, only if you've had a quicktime event⟩
    [=STO-0558] NOTE: There won’t be any more quicktime events.
  [=STO-0560] CHOICE: Take your hand off the dial.
    ⟨needs WIL 450, and only once ever · fracture −30, stress +15, WIL +15⟩
    [=STO-0562] You take your hand off the dial. It’s the hardest thing you’ve ever done, and nobody will ever know you did it.
    [=STO-0562b] ~ (You won’t manage it a second time.)

## luft.adapt.1 · FILTERS
⟨plays: when adaptation reaches 35 while you have hyperacusis. WIL +10, WIL ceiling +15.⟩
[=STO-0568] TITLE: FILTERS
[=STO-0568b] SUB: The audiology clinic
[=STO-0570] audiologist: Your tolerance curve has moved. Look, here and here. You’re forty percent of the way back to normal.
[STO-0571] player: So what? I’m still more than half broken.
[STO-0572] audiologist: You were all the way broken when you walked in. Keep up the sessions, Eureka.

## luft.adapt.2 · THE VOLUME KNOB
⟨plays: when adaptation reaches 70 while you have hyperacusis. You're adapted: every ceiling +20, fracture −20, honor +4.⟩
[=STO-0578] TITLE: THE VOLUME KNOB
[=STO-0578b] SUB: Adapted
[STO-0580] One morning you realize you slept through the radiator.
[STO-0581] It knocked all night, like always, and you slept straight through it for the first time since the stairs.
[STO-0582] The noise is all still there. Your brain has learned to turn it down by itself.
⟨if: you've met Khan⟩
  [STO-0583] Khan notices the same morning, when her five o’clock drum doesn’t wake you, and hits it again, harder, to check.
  [NEW] khan: You slept through it all! A miracle, my sleepy little heathen! I have to tell Eejee. They will be proud of my efforts.
⟨small gray system note, only if you've had a quicktime event⟩
[STO-0585] NOTE: There won’t be any more quicktime events. You’re adapted.

## luft.rockbottom · ROCK BOTTOM
⟨plays: whenever your drinking reaches 95 (at most every six turns). The second time ends the game (the Lost ending).⟩
[=STO-0590] TITLE: ROCK BOTTOM
⟨if: this has happened before · the Lost ending⟩
  [=STO-0593] You knew where this went, and you went anyway.
⟨else · alcohol −40, honor −15, standing −10, stress +10, injured 3 turns, bond Khan +5⟩
  [=STO-0596] You wake up in a hospital again. It’s a different city with the same white walls.
  [=STO-0597] nurse: Your blood alcohol when they brought you in was... well. You’re very lucky.
  ⟨if: you've met Khan⟩
    [STO-0598] Khan is asleep in the chair by the bed with her shoes still on. The nurse says she’s been there two days without eating, and has been scolded three times for praying too loudly.
    [NEW] khan: You’re awake! Oh, goddesses. Don’t you ever do this to me again, you stupid, stubborn, pickled little German, do you hear me? Two days in this chair! F..Fuck! They threatened to throw me out for praying, and I’d have prayed from the parking lot! This really, really worried me!
    [NEW] player: …Sorry.
    [NEW] khan: Drink your water. All of it. I’m watching. Please.
  ⟨if: you've met Flora⟩
    [=STO-0599] White sweet peas in a jar on the bedside table. Flora’s note says: “They don’t make any noise. Come and see me.”
  [=STO-0600] NAME: Alcohol poisoning
  [=STO-0601] ~ That was the first time. There shouldn’t be a second.
