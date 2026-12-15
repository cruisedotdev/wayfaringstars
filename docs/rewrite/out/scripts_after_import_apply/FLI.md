# FLI · js/content/paths/eureka_luft/depth/flight.js · Agnes Flight

## Notes for the author
- No scenes cut, none added. One ⟨CHANGE⟩: in AGNES BLOOD the drum hit only shows when Lüft has hyperacusis, but Flight's "104 decibels" mail can follow either way, so I've proposed a plain `else` beat with the drum.
- **Horses are myth.** Khan's "I was on a HORSE" (AGNES BLOOD) is now "I was in MONGOLIA! In a ger! With GOATS!" (the ger is glossed on the main path): she lived with her grandmother from six to fourteen, so that's where long division went. Flight says Mongolia has schools, Khan says she chose the goats, and the argument goes in a circle.
- **Flight's voice.** She's the precise know-it-all the museum plaques made her (her father walked her through the science museum in Ueno every Sunday and made her read them out loud, restarting the hall if she got a date wrong). She recites facts nobody asked for: the Wright Flyer's 36 meters in 1903, Lilienthal's two thousand glides before he broke his neck (he was German, so "you should know that"), the flash point of acetone (minus 20°C, which is right). Jargon gets explained when Lüft asks ("What's a servo?"), then over-explained. She's snappy, then sorry. The repeated "Mostly." joke in the hangar is down to one use there.
- **Khan never hurts Lüft's ears.** In AGNES BLOOD the drum is a blessing aimed at Flight's bench; the second Khan sees your ears pin flat she slaps her palm over the skin and apologizes. In FRIDAY she no longer yells across the dining hall; she sits down across from you. In CROSSWIND she isn't terse any more: she talks low and holds your hands, but it's still a full Khan speech ("my stupid, brilliant little cousin…", split by Lüft's "What? Is she–").
- **Feelings said out loud.** CROSSWIND gets Flight's panicked run-on about the crosswind ("it sounded like a… like a… I'm fine. Keep holding."), and Lüft swears she thought Flight was dead. THE WINDOW gets Flight's speech ("I could build something… I don't think you can build your way out of this, but I'd try."). FRIDAY says plainly that she lay there three days and noticed you never came.
- **Endings.** "I was passing slowly.", "Very rude. Finally, something we agree on." (a mirror), "It stays up." (cut), "with enormous dignity", "She never says what she came for." and the open-window closer now end on someone's line or on a plain sentence that says what it meant (the window stays open all winter and she never asks; the cushion is Flora's, put there for you; picking the radio station is her thank-you).
- **Continuity:** Flight's Classic year is 2002, so the Air Shakur grudge is "two years" (CONTINUITY section 0); this file only points at the front page, so no number appears. "The Derby" in her goals is now the Tokyo Yūshun, and race names in goals get macrons. "The Institute in Tsukuba" is now "the aerospace institute in Tsukuba", so it can't be mixed up with the house's Institute. "Moustache" is now "mustache" (STO-2 kept the British spelling in its Air Shakur line; the later pass should match one way or the other).
- **New details, strike any:** Flora screams when Flight stands on a chair; the cushion on the second stool is Flora's; Flight checks the corridor fire extinguisher as her excuse for passing; carburetors as the dumb-conversation chatter line (study 6.4's own example).
- **Mechanics question, not changed:** the mail "you smelled like the machine behind dorm b" and the solvent-tins chatter have no place check, so they can come when you live in Bavaria. I changed the mail to "you smelled like beer at breakfast", which still assumes she's near you. It may want `{ not: { hail: 'house' } }`.
- The one-word mails ("hey", "test", "tonight", "no", and every closing "nvm") aren't in the ID table, so they stay; the notes show where they sit. FLI-0212 ("G1") is a value the code compares, not player text.
- Spelling: metres, centimetre, maths, jeweller, pencilled are now American.

### Reviewer
- GRP-0240, a kept source line in GRP.md, says "Flight and Flora are cousins", but your notes make Flora her older sister (Khan is the cousin to both). Settled in the fix pass: they're full sisters, and TOO MANY FLOWERS now says so. GRP-0240 still needs changing.

### Fix pass
- Flora is Flight's full sister now. TOO MANY FLOWERS opens with "Flight's big sister Flora". Khan is still the cousin to both.
- Flight stammers and then swears at herself, like in your edit to THE WORKSHOP (STO-2). It happens four times: reciting the aviation wing she starts to say 1904, then "Fuck! 1903. Shit."; in PASSING ("I was ch-checking the fire extinguisher. Fuck."); in YOUR SPLITS when she works out why you watch the crowd; and in THE SECOND FLIGHT ("Th-That's not the only– Shit.").
- Bits I cut: the banister. She now says it on the stairs without looking at you, and I DIDN'T ASK follows that. Also cut: the wingtip sticking out through a hole in the shed wall, Khan's thunder line, the plaque callbacks, "the river won", and Flight's "leak" (the choice now says "Ask her to show you the arm thing").
- Reflowed: GO AWAY's acetone speech is split by Lüft's "What'd she do?" Khan's crash news in CROSSWIND is split by Lüft's "What? Is she–", and Flight's run-on now comes before "She doesn't let go until the nurse comes back."
- The hang-glider gloss is gone. One simile is left on purpose: Flight's unfinished "it sounded like a… like a…" in CROSSWIND.

### Round three
- Khan's zeal is in AGNES BLOOD (she offers to open her palm over Flight's bench; Flight tells her to keep her blood off it), GO AWAY (an unblessed heathen's afterlife), FRIDAY (the river keeping Flight and the fish taking her eyes, said over breakfast) and CROSSWIND, where she comes back with a rag on her palm: she cut it on the riverbank and offered the goddesses "the rest of me" if they kept Flight. Lüft's "Khan. Your hand." is new there.
- Smaller touches: Khan will drown the servo in the Tama if it fails (SMALL HANDS), asks the goddesses to break the legs of anybody who touches the spar (chatter), and Flight's "so you and khan" mail says Khan showed her the cut she made for you.
- Flight's goals now just say what she's after: "Win the Tokyo Yūshun.", "Get the glider past 100 meters." The tails (the spreadsheet, Air Shakur's race, "not send it") are gone or shortened; put one back if you miss it.
- The three LOCK lines run on hidden Self-worth, so they stay in Lüft's voice. Only "Talk about the weather" changed, to "Tell her you were scared? No."

## luft.flight.inv.hangar · THE HANGAR
⟨plays: when you accept Flight's invitation to her "hangar" (at most once every 4 turns). Small header, no title card. Flight's stress −5.⟩

[=FLI-0019] TITLE: THE HANGAR
[=FLI-0019b] SUB: An equipment shed behind the dirt track
[FLI-0021] Flight’s “hangar” is an equipment shed behind the dirt track that nobody’s used since the eighties. She has a key.
[FLI-0022] Inside, on two trestles, there’s a wing, a real one, nearly as long as the shed.
[FLI-0023] flight: It’s a hang glider. Mostly. I changed some things.
[NEW] flight: Otto Lilienthal flew two thousand of these in the 1890s. Then one stalled and he broke his neck. He was German. You should know that.
[NEW] player: Cool. Very reassuring.
[FLI-0024] flight: It carries sixty kilos. I weigh fifty-one. That’s nine kilos of margin! It’s fine!
⟨choice⟩
  [=FLI-0026] CHOICE: “Is that legal?”
  ⟨Flight bond +3, INT +3⟩
    [FLI-0027] flight: Why does everybody ask that? Nobody asked the Wright brothers if it was legal!
    [FLI-0027b] player: Somebody probably did.
    [NEW] flight: It’s not illegal. Probably. Nobody’s checked! Hand me that wrench.
  [FLI-0028] CHOICE: Hold the leading edge while she checks the fabric.
  ⟨Flight bond +5, STR +3⟩
    [FLI-0029] The leading edge is the front of the wing. You hold it for two hours, and she tells you every single time you move it a centimeter.
    [FLI-0029b] When she’s done she says “adequate,” and goes pink. From her, that’s a real compliment.
  [=FLI-0030] CHOICE: “You’re going to fly that yourself?”
  ⟨Flight bond +2, Flight rivalry +3⟩
    [=FLI-0031] flight: Who else would I trust with it? You?
    [FLI-0031b] She looks at you for a second, actually thinking about it.
    [=FLI-0031c] flight: No. Absolutely not. Hold this.

## luft.flight.inv.test · TEST FLIGHT
⟨plays: when you accept Flight's invitation to a test flight (at most once every 3 turns). Small header. Flight's stress −6, her mood +1.⟩

[=FLI-0038] TITLE: TEST FLIGHT
[=FLI-0038b] SUB: The Tama riverbank, at dusk
[FLI-0040] Flight’s waiting for you on the bank of the Tama River in a parka three sizes too big. She’s holding her radio glider over her head: a model plane, steered by radio, with a little engine on the nose.
⟨if: deaf (Silence)⟩
  [=FLI-0042] Flight opens her mouth to warn you about the engine, remembers, and shuts it again. She points at the wind instead.
⟨else, if: she's already given you the headset⟩
  [FLI-0043] She checks your ears first. You’re wearing the pilot’s ear defenders she rebuilt for you, and she looks away, satisfied.
⟨else⟩
  [FLI-0044] flight: The engine’s basically a lawnmower. A small one! Still. Fingers in your ears, or whatever it is you do.
[=FLI-0045] flight: Run with it, into the wind. Let go when I say. Not before. Not after. When I SAY.
⟨check: SPD 300⟩
⟨pass · Flight bond +6, SPD +3⟩
  [FLI-0047] You run. She yells “NOW” and waves both arms. You let go, and the glider climbs.
  [FLI-0047b] It goes out over the water, banks, comes back. Flight holds her breath the whole time.
  [FLI-0047c] flight: Forty meters! FORTY! The Wright Flyer did thirty-six on its first go, in 1903! Did you see? Obviously you saw, you were there.
  [NEW] player: It’s a toy, dude.
  [NEW] flight: It’s a PROTOTYPE!
⟨fail · Flight bond +4, SPD +2⟩
  [FLI-0048] You trip on a tussock of grass and let go early. The glider noses straight into the reeds.
  [=FLI-0048b] flight: ...
  [FLI-0048c] flight: My fault. I said “now” late. Probably. Get it out of the reeds. Again.
  [FLI-0048d] It flies the second time, and she’s so relieved she forgets to be rude to you the whole walk back.

## luft.flight.inv.workshop · SMALL HANDS
⟨plays: when you accept Flight's invitation to her room for workshop help. Small header.⟩

[=FLI-0054] TITLE: SMALL HANDS
[=FLI-0054b] SUB: Flight’s room, near midnight
[=FLI-0056] flight: Hold this. No, by the edges. You have small hands. It’s the one useful thing about you.
[FLI-0057] You hold a circuit board while she solders, melting little beads of metal to fix the wires down. The iron hisses every time it touches. She hums when she concentrates and has no idea she does it.
[FLI-0058] flight: Khan came by earlier and prayed over my servo. She says it has a frightened little soul, and if it fails me she’ll drown it in the Tama herself.
[FLI-0059] player: What’s a servo?
[FLI-0060] flight: A tiny motor. It turns to an exact angle when you send it a signal, so you can move the flaps on a model wing from the ground. It does NOT have a soul. It has a bad capacitor.
⟨choice⟩
  [=FLI-0062] CHOICE: “You two are more alike than you think.”
  ⟨Flight bond +3, rivalry +3, Khan and Flight get on a little better⟩
    [FLI-0063] flight: Take that back. Take it back right now! She thinks my servo has feelings!
    [NEW] player: You’re both really loud about stuff nobody else cares about.
    [FLI-0063b] flight: Mine is SCIENCE! We have the same last name, and that’s it.
  [=FLI-0064] CHOICE: Ask about the Agnes family.
  ⟨Flight bond +4, INT +3⟩
    [FLI-0065] flight: Khan’s grandmother took her to Mongolia when she was six. My father took me to the science museum in Ueno. Every Sunday. He made me read the plaques out loud, every single one, and if I got a date wrong we started the hall again from the door.
    [FLI-0065b] flight: I can still do the whole aviation wing. You don’t want to hear it. Nobody ever does.
    [NEW] player: Do the aviation wing.
    [NEW] flight: …Really? Okay. Okay! Hall one. The Wright Flyer, nineteen-oh-f– Fuck! 1903. Shit. A replica, the real one’s in America, which is a crime–
    [NEW] She’s still going at one in the morning, and she’s smiling the whole time.
  [=FLI-0066] CHOICE: Say nothing. Hold the board.
  ⟨Flight bond +3, stress −4⟩
    [=FLI-0067] At one in the morning she says “done,” and then “thanks,” very fast.

## luft.flight.inv.denied · I DIDN'T ASK
⟨plays: when you accept Flight's plain invitation, the one she says on the stairs without looking at you ("I'll be in my room tonight. Not that it matters."). At most once every 6 turns. Small header. Flight bond +2.⟩

[=FLI-0074] TITLE: I DIDN’T ASK
[FLI-0076] You knock. Flight opens the door four centimeters.
[=FLI-0077] flight: What?
[FLI-0078] player: You said you’d be in your room.
[FLI-0079] flight: I didn’t ask you over. I mentioned it. Different thing.
[=FLI-0080] She leaves the door open and goes back to her bench. After a minute she hooks the second stool with her foot and pushes it toward you.
⟨if: Flight bond 40+⟩
  [FLI-0081] There’s a cushion on it now, a flat green one that’s definitely Flora’s. It wasn’t there last time, which means she put it there for you.

## luft.flight.eve.goaway · GO AWAY
⟨plays: when you drop by Flight's room in the evening, once you've met Khan (at most once every 6 turns). Small header.⟩

[=FLI-0089] TITLE: GO AWAY
[=FLI-0091] flight: (through the door) GO AWAY.
[=FLI-0092] The door opens.
[FLI-0093] flight: Not you. Sorry. I thought you were Khan.
[NEW] player: What’d she do?
[NEW] flight: She keeps leaving her prayer incense burning outside my door! I have SOLVENT in here. Acetone catches at minus twenty degrees. It’d catch in a freezer! She’s going to blow up Dormitory B for the goddesses.
⟨choice⟩
  [=FLI-0095] CHOICE: Take the incense back to Khan.
  ⟨Flight bond +2, Khan bond +1, Khan and Flight get on a little better⟩
    [FLI-0096] khan: She sent it back? My offering? Fine! Then she can die unblessed and walk the cold dark hungry forever, with all the other heathens! The goddesses can come to Room 214, where they’re wanted!
    [NEW] She lights every stick at once. You open the window as far as it goes.
  [=FLI-0097] CHOICE: Light one. Just to see what happens.
  ⟨Flight bond +2, Flight rivalry +5⟩
    [=FLI-0098] flight: GET OUT.
    [FLI-0098b] Ten minutes later she lets you back in. The window’s wide open, and she’s wearing safety goggles now and won’t take them off while you’re there. She’s still really mad.

## luft.flight.eve.splits · YOUR SPLITS
⟨plays: when you drop by Flight's room within 4 turns of a race (at most once every 10 turns). Small header.⟩

[=FLI-0104] TITLE: YOUR SPLITS
[=FLI-0106] Flight has your {race} on graph paper. Every split, every lane change, in red and blue pencil.
[FLI-0107] flight: Your left arm drops at the far turn. Four degrees. You lose a tenth there every single time.
[=FLI-0108] flight: And you look at the crowd. Why do you look at the crowd? It’s the loudest thing there.
⟨choice⟩
  [=FLI-0110] CHOICE: “That’s why I look at it.”
  ⟨Flight bond +4, INT +3⟩
    [FLI-0111] She stops, and looks at the paper, then at your ears.
    [NEW] flight: Oh. Oh, you’re checking where the noise is. So it’s not a mistake. Shit. I’ve been reading you wrong for a month..!
  [FLI-0112] CHOICE: Ask her to show you the arm thing.
  ⟨Flight bond +3, INT +5⟩
    [=FLI-0113] Two hours. By the end of it you can feel the four degrees.
  [=FLI-0114] CHOICE: Tell her to mind her own fucking business.
  ⟨Flight rivalry +4 · she mails you later, four messages, the last "nvm"⟩
    [=FLI-0114b] MAIL: the arm thing
    [=FLI-0114c] MAIL: i was right
    [=FLI-0114d] MAIL: i could have said it nicer
    [=FLI-0115] flight: Fine.
    [=FLI-0115b] She rolls the graph paper up and doesn’t look at you again.

## luft.flight.eve.flora · TOO MANY FLOWERS
⟨plays: once, when you drop by Flight's room while Flora is still at Tracen (through 2003) and Flight's bond is 20+. Small header. Flora and Flight get on a little better.⟩

[=FLI-0121] TITLE: TOO MANY FLOWERS
[FLI-0123] Flight’s big sister Flora is in her room when you get there, sitting on the one clear corner of the bed with an armful of pink cosmos.
[FLI-0124] flora: She says there’s nowhere to put them! So I brought a vase..!
[=FLI-0125] flight: There’s nowhere to put the vase.
[FLI-0126] Flora puts it on the lathe. Flight stares at it, and doesn’t move it, and that’s the most love you’ve ever seen her show anybody.
[FLI-0127] flora: Flight, hon. Tell Eureka what you told me on Tuesday.
[=FLI-0128] flight: No.
[=FLI-0129] flora: Flight.
[=FLI-0130] flight: (to the floor) I said you’re the only person who doesn’t touch things without asking. That’s all. It was a technical observation.
⟨choice⟩
  [=FLI-0132] CHOICE: Thank her.
  ⟨a kind reply · Flight bond +5⟩
    [=FLI-0133] flight: Don’t. Flora, she’s thanking me. Make her stop.
  [=FLI-0134] CHOICE: “That’s the nicest thing anyone’s said to me in Japan.”
  [=FLI-0134b] LOCK: You don’t say things like that. Things like that get used.
  ⟨needs self-worth 30 · Flight bond +6, Flora bond +3, self-worth +1⟩
    [=FLI-0135] Flight goes red to the collar.
    [FLI-0135b] flora: (softly) There. Was that so hard, sweetheart?
    [FLI-0135c] flight: YES! It was extremely hard! I’m going to go stand in the corridor for a minute.

## luft.flight.eve.cousins · AGNES BLOOD
⟨plays: when you drop by Flight's room once you've met Khan (at most once every 8 turns). Small header.⟩

[=FLI-0142] TITLE: AGNES BLOOD
[FLI-0144] Khan follows you into Flight’s room, holding the little hand drum she prays with.
[FLI-0145] khan: Cousin! The goddesses want your workshop blessed! It reeks of sorrow and burnt plastic. If the drum’s not enough, I’ll fast on your floor for three days. Agnes hunger, for an Agnes room!
[FLI-0146] flight: It reeks of WORK. Don’t you dare starve on my floor. Out. Take the drum.
⟨if: hyperacusis⟩
  [FLI-0147] !! Khan hits the hand drum once over the bench, right next to your head.
  [NEW] Khan sees your ears pin flat and slaps her palm on the skin to kill it.
  [NEW] khan: Oh, cutie, no! That was for the soldering iron, not you! Forgive me. Forgive my hand, it’s an idiot.
⟨else⟩
  ⟨CHANGE: add this as an `else` beat, so Flight's "104 decibels" mail always has a drum to point at⟩
  [NEW] Khan hits the hand drum once over the bench, right next to your head, to bless the soldering iron.
[FLI-0148] khan: You see what I endure, duchess? My sour, ungrateful little cousin!
[=FLI-0149] flight: She failed long division until she was eleven.
[FLI-0150] khan: I was in MONGOLIA! In a ger! With GOATS! There was no long division for four hundred kilometers!
[NEW] flight: Mongolia has schools. I checked.
[NEW] khan: It has schools! I chose the goats!
[=FLI-0151] PROMPT: They’re both looking at you.
  [=FLI-0152] CHOICE: Side with Khan.
  ⟨Khan bond +3, Flight bond −3, Khan and Flight get on worse · Flight mails you later, four messages, the last "nvm"⟩
    [=FLI-0152b] MAIL: the drum was 104 decibels
    [=FLI-0152c] MAIL: i measured it
    [=FLI-0152d] MAIL: i hope your ears are ok
    [=FLI-0153] flight: Traitor. Both of you, out.
  [=FLI-0154] CHOICE: Side with Flight.
  ⟨Flight bond +4, Khan bond −2, Khan rivalry +3, Khan and Flight get on worse⟩
    [=FLI-0155] khan: Betrayed! In my own family’s room!
    [=FLI-0155b] flight: It’s MY room.
    [FLI-0155c] She doesn’t thank you. She lets you pick the radio station, though, and nobody’s allowed to pick the radio station, so that’s her thank-you.
  [=FLI-0156] CHOICE: Tell them both to shut up.
  ⟨rivalry +2 with both · Khan and Flight get on a little better⟩
    [=FLI-0157] They both shut up and look at each other.
    [FLI-0157b] khan: Did you hear how she spoke to us? To family!
    [FLI-0157c] flight: Extremely rude. She lives with you. It’s probably catching.
    [=FLI-0157d] They spend the rest of the evening ganging up on you.

## luft.flight.eve.window · THE WINDOW
⟨plays: when you drop by Flight's room hungover, after drinking that day, or once your drinking is heavy enough that it's in your clothes (at most once every 8 turns). Small header.⟩

[=FLI-0165] TITLE: THE WINDOW
[FLI-0167] Flight gets up and opens the window all the way the second you walk in. She doesn’t say why. You can smell it on yourself too.
[FLI-0168] She works for twenty minutes without a word. Then, without looking up:
[=FLI-0169] flight: I’m not going to say anything.
[=FLI-0170] flight: I’m just saying I’m not saying anything. So you know I noticed.
⟨choice⟩
  [=FLI-0172] CHOICE: Tell her it’s nothing.
  ⟨she suspects a little more⟩
    [=FLI-0173] flight: Okay.
    [FLI-0173b] She doesn’t believe you.
  [=FLI-0174] CHOICE: Tell her it isn’t nothing.
  [=FLI-0174b] LOCK: Then it’s real, and she knows. Say it’s nothing.
  ⟨needs self-worth 30 · Flight bond +6, self-worth +1⟩
    [=FLI-0175] flight: Okay.
    [FLI-0175b] flight: …Do you want me to do something? I don’t know what. I could build something. I build things, it’s the only thing I’m good at, and I don’t think you can build your way out of this, but I’d try.
    [=FLI-0175c] player: Just leave the window open.
    [FLI-0175d] After that the window’s open every time you come by, even in January, with snow on the sill, and she never asks you about it again.
  [=FLI-0176] CHOICE: Leave.
  ⟨Flight bond −2 · she mails you later, four messages, the last "nvm"⟩
    [=FLI-0176b] MAIL: i wasn’t going to say anything
    [=FLI-0176c] MAIL: i DIDN’T say anything
    [=FLI-0176d] MAIL: come back tomorrow
    [=FLI-0177] flight: You don’t have to go.
    [=FLI-0177b] You’re already in the corridor.

## luft.flight.corridor · PASSING
⟨plays: at the start of a turn during the Program, sometimes (15%), once Flight's bond is 25+. Small header.⟩

[=FLI-0186] TITLE: PASSING
[=FLI-0186b] SUB: The corridor outside Room 214
[=FLI-0188] You open your door to go to the bathroom and Agnes Flight is in the corridor with her hand up, about to knock.
[=FLI-0189] She puts the hand in her pocket.
[=FLI-0190] flight: I was passing.
[FLI-0191] player: 214’s at the end of the hall, dude. There’s nothing to pass.
[FLI-0192] flight: There’s the fire extinguisher! I was ch-checking the fire extinguisher. Fuck. It’s in date. Okay?
⟨choice⟩
  [=FLI-0194] CHOICE: Let her in.
  ⟨Flight bond +6, stress −4⟩
    [FLI-0195] Khan’s asleep. Flight sits on your floor with her knees up and explains wing-warping in a whisper, how the Wright brothers steered by twisting the wingtips with wires, until two in the morning.
    [FLI-0195b] She never says what she came for, and around half past one you work out that she didn’t want to be alone, that’s all.
  [=FLI-0196] CHOICE: Ask what she wanted.
  ⟨Flight bond +4⟩
    [=FLI-0197] flight: Nothing. Forget it.
    [FLI-0197b] flight: The glider did a hundred meters today. I didn’t have anyone to tell.
    [NEW] player: A hundred? Dude. That’s really good.
    [FLI-0197c] flight: It IS really good! It’s– okay. That’s all. Goodnight.
  [=FLI-0198] CHOICE: “Goodnight, Flight.”
  ⟨she mails you later, four messages, the last "nvm"⟩
    [=FLI-0198b] MAIL: i was going to tell you something
    [=FLI-0198c] MAIL: it was about the glider
    [=FLI-0198d] MAIL: it can wait
    [=FLI-0199] flight: Goodnight.
    [=FLI-0199b] She doesn’t move until you’ve shut the door.

## luft.flight.won · FRONT PAGE
⟨plays: at the start of a turn after Flight wins a G1, once her bond is 20+ and you haven't gone home to Bavaria (at most once every 6 turns). Small header.⟩

[=FLI-0209] TITLE: FRONT PAGE
⟨the first beat is built in code: the race name if it can find it, otherwise "a G1"⟩
[=FLI-0212] G1
⟨FLI-0212 is a value the code compares against, not text the player sees. Leave it.⟩
[=FLI-0213] Agnes Flight won the ${r.race}.
[=FLI-0213b] Agnes Flight won a G1.
[FLI-0215] Her photo’s on the front of the racing paper, mid-stride, glaring at the camera.
⟨if: she beat you in that race⟩
  [=FLI-0216] She beat you in it. She manages not to mention it for almost a whole minute.
⟨if: you've seen her Air Shakur front page (TWO THOUSAND)⟩
  [FLI-0217] She’s pinned the page over her bench, where Air Shakur’s old Triple Crown front page used to hang, mustache and all.
⟨choice⟩
  [=FLI-0219] CHOICE: Congratulate her.
  ⟨Flight bond +4⟩
    [=FLI-0220] flight: Obviously I won. I ran the numbers.
    [FLI-0220b] flight: …Thanks. Okay. Thanks. You can go now.
  [FLI-0221] CHOICE: Draw a mustache on it.
  ⟨only if you've seen the Shakur page · Flight bond +4, Flight rivalry +3⟩
    [=FLI-0222] She watches you do it and doesn’t stop you.
    [FLI-0222b] flight: That’s a good mustache. Better than mine on Shakur. I’m leaving it up.
    [CUT FLI-0222c] It stays up.

## luft.flight.crash · CROSSWIND
⟨plays: Flight's own bad turn. In September or October 2003, during the Program, there's a 35% chance each turn that she crashes her glider. If her bond is 35+ you get this scene; otherwise FRIDAY, below. Sets flightCrashed and flightCrashHelped.⟩

[=FLI-0230] TITLE: CROSSWIND
[=FLI-0230b] SUB: The infirmary
[FLI-0232] Khan comes back to Room 214 at a run, still in her prayer clothes, with her knees gray from the shrine steps. For once she doesn’t shout. She takes your hands instead.
[FLI-0233] khan: It’s Flight. My stupid, brilliant little cousin took the big glider to the river, the one from the shed, and she flew it, and she came down in the water.
[NEW] player: What? Is she–
[NEW] khan: She’s alive. She’s alive, cutie. She’s in the infirmary with Flora, yelling at a nurse about a notebook.
[NEW] player: Khan. Your hand.
[NEW] khan: I cut it on the riverbank and told the goddesses they could have the rest of me if they kept her. They kept her. Get your coat.
[FLI-0235] Flight’s sitting up in an infirmary bed with her left arm in plaster to the elbow and four stitches through one eyebrow. Her parka’s in a plastic bag on the chair, still dripping.
⟨if: you helped her with the wing in THE HANGAR⟩
  [FLI-0236] The wing you held in the shed is in pieces on the riverbank. Khan says the spar, the long beam inside it, snapped clean in half.
[=FLI-0237] flight: Before you say anything. It flew. Eleven seconds. Then a crosswind came off the bridge, which I didn’t account for, which is embarrassing. But the data’s good.
[=FLI-0238] flight: The data is very good.
[FLI-0239] Her right hand’s holding the blanket. It hasn’t stopped shaking since you came in. She’s scared, whatever she says.
[=FLI-0240] nurse: Five minutes. She needs to sleep.
[=FLI-0241] flight: I don’t need to sleep. I need my notebook.
[=FLI-0242] PROMPT: She won’t look at you.
  [=FLI-0243] CHOICE: Go and get her notebook.
  ⟨Flight bond +5, her stress −10⟩
    [=FLI-0244] You bring the notebook and three pencils, sharpened. She writes for the whole five minutes without looking up.
    [FLI-0244b] When the nurse throws you out she says, “Tomorrow. Bring the blue notebook. The blue one.”
  [=FLI-0245] CHOICE: Take the hand that’s shaking.
  ⟨check: Flight bond 50⟩
  ⟨pass · Flight bond +8, her stress −15⟩
    [FLI-0246] She lets you, and starts talking about the crosswind, faster and faster.
    [NEW] flight: It came off the bridge sideways, eight meters a second, maybe nine, and the left wing lifted, and I shifted my weight, I did it right, I did exactly what the book says, and it didn’t matter, the spar went, I heard it go, it sounded like a… like a… I’m fine. Keep holding.
    [NEW] She doesn’t let go until the nurse comes back.
  ⟨fail · Flight bond +3⟩
    [=FLI-0247] flight: Don’t. I’m fine. Don’t.
    [=FLI-0247b] She pulls the hand under the blanket.
    [=FLI-0247c] flight: ...You can stay. Just don’t do that.
  [=FLI-0248] CHOICE: “You scared me.”
  [FLI-0248b] LOCK: Tell her you were scared? No.
  ⟨needs self-worth 30 · Flight bond +8, self-worth +1, her stress −15⟩
    [NEW] player: Khan came in whispering. Khan doesn’t know how to whisper, dude. I thought you were fucking dead.
    [=FLI-0249] flight: That’s stupid. I was fine. I was mostly fine.
    [FLI-0249b] flight: I was sc– I was scared too. A bit. For about eleven seconds.
    [=FLI-0249c] flight: Don’t tell Khan.

## luft.flight.crash.missed · FRIDAY
⟨plays: instead of CROSSWIND, if Flight's bond was under 35 when she crashed. Her "i'm fine" mail arrives first. Flight bond −4, stress +3, self-worth −1.⟩

[=FLI-0256] TITLE: FRIDAY
[=FLI-0256b] SUB: Breakfast
[FLI-0258] khan: (dropping into the seat across from you with her tray) Did you hear about my idiot cousin?
[=FLI-0259] You didn’t.
[FLI-0260] khan: She flew her giant kite off the Tama embankment on Tuesday, and a crosswind put her in the river! Broken wrist, four stitches, the poor stupid little thing. If she’d drowned unblessed, the river would have kept her cold forever, and the fish would have her eyes by now. Flora sat up with her all night.
[NEW] player: She mailed me. She said she was fine.
[NEW] khan: Fine? She has stitches in her face, Lüft!
[FLI-0261] Tuesday. It’s Friday. She lay in that bed for three days and you never came, and she noticed.
[=FLI-0262] khan: She asked who’d been to see her. Flora told her: Flora, me, a nurse. She said “right” and went to sleep.
[=FLI-0264] That evening you knock on her door.
[=FLI-0265] flight: (through the door) I’m busy.
[FLI-0266] You can hear her pencil on the other side. It doesn’t stop, and the door doesn’t open, and you stand there long enough to know it isn’t going to.

## luft.flight.relaunch · THE SECOND FLIGHT
⟨plays: at the start of a turn in March to May 2004, sometimes (40%), if you were at her bedside after the crash and her bond is 40+. Flight bond +8, stress −6, her mood +2.⟩

[=FLI-0274] TITLE: THE SECOND FLIGHT
[=FLI-0274b] SUB: The Tama riverbank, spring
[=FLI-0276] The glider is rebuilt with a new spar and the old harness. The cast came off in December, and she hasn’t stopped flexing the wrist since.
[FLI-0277] flight: If it goes wrong I want somebody there who won’t scream. Everybody screams. Flora screams when I stand on a chair.
[=FLI-0278] player: I don’t scream.
[=FLI-0279] flight: I know. That’s the only reason you’re here.
[NEW] player: Wow. Thanks.
[NEW] flight: Th-That’s not the only– Shit. Hold the nose wire.
[FLI-0280] She runs down the bank with the whole wing on her shoulders, and the wind gets under it and takes her, and for about six seconds Agnes Flight is flying, really flying, her boots a meter off the grass, then two, then out over the water.
[=FLI-0281] She comes down in the shallows, on her feet, soaked to the knee.
⟨if: deaf (Silence)⟩
  [=FLI-0283] Her mouth is wide open. It takes you a second to see she’s laughing, so hard she can’t stand up.
  [NEW] She holds up six fingers at you, then both hands, then just flaps them.
⟨else⟩
  ⟨if: hyperacusis⟩
    [=FLI-0284] !! A scream carries up the bank from the water.
  ⟨else⟩
    [=FLI-0284b] Someone is screaming.
  [=FLI-0284c] It’s her. She’s laughing so hard she can’t stand up.
  [NEW] flight: SIX SECONDS! Did you count? I counted! I need a bigger notebook!

## luft.flight.gift.parts · NOT A PRESENT
⟨plays: once, the first time you give Flight a bag of parts. Small header. Flight bond +2.⟩

[=FLI-0292] TITLE: NOT A PRESENT
[=FLI-0294] Flight tips the bag out on her bench and sorts the rivets by size without a word.
[=FLI-0295] Three days later there’s a small brass bird on your desk, made from your rivets. Wind it up and it flaps once and falls over.
[=FLI-0296] A note underneath, in tiny capitals: “PROTOTYPE. NOT A PRESENT.”
[NEW] It’s obviously a present. You keep it on your desk.

## castLife.flight.invites · what Flight asks you to do tonight
⟨plays: at the start of a turn, when Flight decides she wants you over. Accepting plays the matching scene above.⟩

[FLI-0308] INVITE: A note from Flight on your door, in tiny capitals: “HANGAR. 8 P.M. DON’T TOUCH ANYTHING. A.F.”
⟨hangar · Flight bond 40+⟩
  [=FLI-0309] INVITE: Flight in your doorway, looking at the floor: “The wing’s finished. You can see it. If you want. I already said you could, so.”
[FLI-0310] INVITE: A mail from Flight: a time and a spot on the Tama River, nothing else. A test flight, then.
⟨test · you raced in the last 2 turns⟩
  [=FLI-0311] INVITE: A mail from Flight: “test flight at the river tonight. also your last 600 in the {race} was 35.2. that’s not a compliment, it’s a number”
[=FLI-0312] INVITE: Two knocks on your door, then fast footsteps going away. A note on the floor: “Need hands. Small ones. Yours are adequate.”
[=FLI-0313] INVITE: Three mails from Flight: “i need someone to hold a thing”, then “not you specifically”, then “ok you specifically”.
[FLI-0314] INVITE: Flight passes you on the stairs and says, without looking at you, “I’ll be in my room tonight. Not that it matters.”

## castLife.flight.mail · Flight's keitai mail
⟨plays: texts on your keitai, your flip phone, at the start of a turn. Lines under one note are separate messages sent in a row, and every set ends with a fixed "nvm" (never mind) that isn't in the table.⟩

⟨the crosswind⟩
[=FLI-0318] MAIL: did you see the
[=FLI-0318b] MAIL: the crosswind thing at the river today
[=FLI-0318c] MAIL: never mind it was stupid
⟨2 a.m.⟩
[=FLI-0319] MAIL: are you awake
[FLI-0319b] MAIL: the wing held at forty meters
[=FLI-0319c] MAIL: it’s 2am. obviously you’re not awake
⟨the servo⟩
[=FLI-0320] MAIL: found a servo at the junk market
[=FLI-0320b] MAIL: 300 yen. it’s worth 9000
[=FLI-0320c] MAIL: you don’t care about servos
⟨you raced in the last 4 turns⟩
[=FLI-0321] MAIL: your left arm drops at the turn
[=FLI-0321b] MAIL: four degrees. i measured from the stand
[=FLI-0321c] MAIL: that sounds weird. i wasn’t watching you specifically
⟨you've met Khan⟩
[=FLI-0322] MAIL: khan is singing in the corridor again
[=FLI-0322b] MAIL: make her stop. you live with her, it’s your job
[=FLI-0322c] MAIL: actually don’t. it’s fine. she’s fine
⟨Flora is still at Tracen⟩
[=FLI-0323] MAIL: flora brought flowers again
[=FLI-0323b] MAIL: there’s a propeller on every surface so i put them in a fuel can
[=FLI-0323c] MAIL: she said that was “sweet”
⟨you've seen her Air Shakur page⟩
[=FLI-0324] MAIL: air shakur has a new single
[=FLI-0324b] MAIL: they play it in the konbini
[=FLI-0324c] MAIL: it’s good. i hate this
⟨Flight bond 30+⟩
[=FLI-0325] MAIL: thanks for thursday
[=FLI-0325b] MAIL: you held the wing straight. mostly
[=FLI-0325c] MAIL: that’s all
⟨Flight bond 50+ · this one's last message replaces the "nvm"⟩
[=FLI-0326] MAIL: do you want to come to the river on sunday
[=FLI-0326b] MAIL: the field’s wet so it’ll be a bad flight
[=FLI-0326c] MAIL: you’ll be bored
[=FLI-0326d] MAIL: nvm. no. come
⟨you won in the last 2 turns⟩
[=FLI-0327] MAIL: saw the race
[=FLI-0327b] MAIL: your last 600 was ok
[=FLI-0327c] MAIL: better than ok. don’t tell anyone i said that
⟨you lost in the last 2 turns⟩
[=FLI-0328] MAIL: you lost
[=FLI-0328b] MAIL: that came out wrong
[=FLI-0328c] MAIL: you ran well AND lost. different thing
⟨stress Strained or worse⟩
[=FLI-0329] MAIL: you looked bad at breakfast
[=FLI-0329b] MAIL: not BAD. tired
[=FLI-0329c] MAIL: i have spare earplugs. the good ones
⟨alcohol 40+, and hungover or she's noticed before⟩
[FLI-0330] MAIL: you smelled like beer at breakfast
[=FLI-0330b] MAIL: i’m not saying anything
[=FLI-0330c] MAIL: i’m not
⟨once, when you and Khan are Together⟩
[=FLI-0331] MAIL: so you and khan
[FLI-0331b] MAIL: she told the whole corridor. she hasnt eaten since. she says it’s for you
[=FLI-0331c] MAIL: congratulations. it’s gross. congratulations
⟨she won a race⟩
[=FLI-0332] MAIL: i won
[=FLI-0332b] MAIL: you probably saw
[=FLI-0332c] MAIL: it was a good race. objectively
⟨2003, after the crash⟩
[=FLI-0333] MAIL: typing one handed is slow
[=FLI-0333b] MAIL: that’s why these are short
[=FLI-0333c] MAIL: not because of anything else

## castLife.flight.hesitateMail · when she talks herself out of inviting you
⟨plays: when Flight wanted to ask you over and didn't. Single-word messages ("hey", "test", "tonight", "nvm") aren't in the table and stay.⟩

⟨"hey", then this, then "nvm"⟩
[=FLI-0337] MAIL: are you
⟨this, then "nvm"⟩
[=FLI-0338] MAIL: the hangar
⟨this, "no", then "nvm"⟩
[=FLI-0339] MAIL: do you want
⟨this, then "nvm"⟩
[=FLI-0340] MAIL: i was going to ask you something
⟨"tonight", this, then "nvm"⟩
[=FLI-0341] MAIL: forget it
⟨"test", this, then "nvm"⟩
[=FLI-0342] MAIL: sorry. testing the phone
⟨Flight bond 40+ · this, then "nvm"⟩
[=FLI-0343] MAIL: i was outside your door for ten minutes
⟨Flight bond 55+ · this, "nvm", then the second line⟩
[=FLI-0344] MAIL: come over
[=FLI-0344b] MAIL: no. i mean it. come over

## castLife.flight.goals · what Flight's after this month
⟨plays: in the monthly recap and the peek window.⟩

[FLI-0347] GOAL: Get the glider past 100 meters.
[FLI-0348] GOAL: Write a letter to the aerospace institute in Tsukuba. Don’t send it.
[FLI-0349] GOAL: Fix the model glider’s engine.
[FLI-0350] GOAL: Win any argument with Khan.
⟨March–April 2002⟩
  [FLI-0351] GOAL: Win the Satsuki Shō.
⟨May–June 2002⟩
  [FLI-0352] GOAL: Win the Tokyo Yūshun.
⟨September–October 2002⟩
  [FLI-0353] GOAL: Win the Kikuka Shō.
⟨April–May 2003⟩
  [FLI-0354] GOAL: Win the spring Tennō Shō.
⟨May–June 2003⟩
  [FLI-0355] GOAL: Win the Takarazuka Kinen.
⟨October–November 2003, if she hasn't crashed⟩
  [FLI-0356] GOAL: Win the Japan Cup.
⟨2003, after the crash⟩
  [FLI-0357] GOAL: Get the cast off and fly again.

## castLife.flight.lines · what Flight did with her own turn
⟨plays: one-line recaps of the living cast's turns. {a} is Flight, {b} whoever she spent it with.⟩

### with Khan
[FLI-0362] {a} and {b} argued about whether the goddesses allow airplanes.
[FLI-0363] {a} told {b} to pray more quietly. {b} prayed for her, loudly, through the door.
[=FLI-0364] {a} and {b} had a two-hour family argument about a cousin neither of them likes.
[=FLI-0365] {b} borrowed {a}’s soldering iron to fix her hand drum. {a} pretended not to help.
### with Flora
[=FLI-0368] {b} brought {a} too many flowers again. {a} kept every one.
[FLI-0369] {a} let {b} sit in the workshop while she worked, and was polite for three whole hours, and {b} told everybody.
[=FLI-0370] {b} got {a} to eat a vegetable.
### with Caviar
[=FLI-0372] {a} explained lift to {b} with a paper plane. {b} clapped.
### with Man O' War
[=FLI-0373] {b} wanted a remote-control car. {a} built it in one night, and was furious when {b} got bored of it by Friday.
### with König
[=FLI-0374] {a} told {b} her stride was inefficient. {b} looked down at her until she left.
### with anyone else
[=FLI-0375] {a} spent an evening with {b} and said nothing rude for almost an hour.
### training, resting, going out
[=FLI-0377] {a} trained alone with a stopwatch and a clipboard.
[=FLI-0377b] {a} ran the long course twice and wrote down every split.
[=FLI-0378] {a} didn’t leave her room all week. The lathe ran until two every night.
[=FLI-0378b] {a} slept fourteen hours after finishing a wing.
[FLI-0379] {a} went to the junk market in Akihabara, Tokyo’s electronics district, and came back with a bag of something that clanks.
[=FLI-0379b] {a} flew the glider at the river. Nobody went with her.

## giftLines.flight · when you give Flight something
⟨plays: one line when you give her a gift, by how much she likes it, or one of the item lines. {who} is Flight.⟩

⟨she loves it⟩
[=FLI-0386] {who} goes very still, then very pleased, and tells you it’s “adequate.”
⟨she likes it⟩
[=FLI-0387] {who} says it’s fine, and puts it somewhere it won’t get solder on it.
⟨she doesn't care either way⟩
[=FLI-0388] {who} says “thanks,” to the bench.
⟨she dislikes it⟩
[=FLI-0389] {who} looks at it, then at you. “What am I supposed to do with that?”
⟨parts⟩
[=FLI-0392] {who} snatches the bag and tips it out on the bench. “Where did you get a carbon spar? Never mind. Don’t tell me. Don’t touch it.” She spends an hour not looking at you and smiling at the spar.
[FLI-0393] {who} weighs the servo in her palm. “This is a decent servo.” It goes on the shelf over her bed, where she keeps the good things.
[FLI-0394] “Rivets,” {who} says. “You bought me rivets.” She’s actually thrilled.
⟨the newest gadget⟩
[=FLI-0396] “What’s it for?” {who} asks. You tell her. She has it in pieces before you leave.
⟨chocolate⟩
[=FLI-0397] {who} eats the whole box while explaining wing loading and doesn’t offer you one. Then she offers you the last one.
⟨flowers⟩
[=FLI-0398] {who} looks at the bouquet. “Flora gives me these. I have nowhere to put them.” They go in a fuel can.
⟨incense⟩
[=FLI-0399] {who} holds the incense at arm’s length. “That’s Khan’s stuff. I have solvent in here. Do you want to blow up the dorm?”

## chatter.flight · idle lines (Socialize and evening visits)
⟨plays: one line, picked at random, when you spend time with Flight. Lines with a condition are preferred when they match.⟩

[FLI-0406] Flight shows you the wind tunnel she built out of a box fan and a lot of drinking straws. She won’t let you touch it.
[FLI-0407] Flight explains carburetors to you for forty minutes, unprompted, then catches you looking out the window. “I’m giving you a FREE EDUCATION!”
[=FLI-0408] Flight lets you sand a rib for the new wing. She redoes it when she thinks you aren’t looking.
⟨you won in the last 2 turns⟩
  [=FLI-0409] Flight has your race on tape. She pauses it every few seconds to tell you what you did wrong, then rewinds the finish four times.
⟨you raced in the last 2 turns⟩
  [FLI-0410] Flight has your {race} result cut out of the paper, with her own times penciled down the margin. “They round,” she says. “The paper. To the tenth! Like animals.”
⟨you lost in the last 2 turns⟩
  [=FLI-0411] Flight doesn’t mention the race. She hands you a screwdriver and a broken servo, and you take it apart for an hour without either of you saying a word.
⟨three graded wins⟩
  [=FLI-0412] Flight says your record is “statistically defensible now,” and goes back to soldering before you can answer.
⟨Khan and Flight get on now⟩
  [FLI-0413] Khan is in Flight’s workshop when you get there, praying over a wing spar and asking the goddesses to break the legs of anybody who touches it. Flight lets her.
⟨stress Strained or worse⟩
  [FLI-0414] Flight takes one look at you and turns the lathe off so the room goes quiet, and works by hand for the rest of the evening.
⟨alcohol 60+, and she's noticed⟩
  [FLI-0415] Before you sit down, Flight moves the solvent tins to the far shelf. She doesn’t explain and she doesn’t move them back, and you’re too embarrassed to ask what she thinks you’d do with them.
⟨2003, after the crash⟩
  [=FLI-0416] Flight types one-handed with her arm in a sling and calls the cast “structurally interesting.”

## crises.flight_crash · the mail before anyone tells you
⟨plays: if you weren't close enough to be called to her bedside, this mail arrives before Khan tells you about the crash at breakfast (FRIDAY). Then "nvm".⟩

[=FLI-0428] MAIL: i’m fine
[=FLI-0428b] MAIL: in case anyone asked
[=FLI-0428c] MAIL: nobody asked

## diary · Lüft's diary
⟨plays: written at the end of a turn when it matches.⟩

⟨Flight bond 30+, at most every 60 turns⟩
  [FLI-0433] DIARY: Flight sent three mails and then “nvm,” never mind. I’m starting to think “nvm” means come over.
⟨once, after CROSSWIND⟩
  [=FLI-0434] DIARY: Flight put her glider in the Tama and spent the whole five minutes the nurse gave us telling me the data was good. It probably was, she’d know..! Her other hand never stopped shaking. Not once.
⟨once, after FRIDAY⟩
  [=FLI-0435] DIARY: Flight crashed on Tuesday. I found out on Friday, from Khan, at breakfast. She’d mailed me. I thought it was nothing.

## voice · the inner voice
⟨plays: cuts in after one of Flight's lines in a story scene, when self-worth is under 30.⟩

[=FLI-0439] voice: She only puts up with you because nobody else comes.
