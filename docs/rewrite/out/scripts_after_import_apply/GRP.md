# GRP · js/content/paths/eureka_luft/depth/group.js · Group scenes (introductions, the middle table, the cousins, the dorm, the festival)

## Notes for the author
- Nothing cut, no scenes added, no mechanics changed. Every effect note matches group.js.
- The group talk now overlaps, interrupts and goes off topic: syrup jugs, pencil cases, pressure-vessel dumplings, the fridge compressor. Lüft talks back in almost every scene ("Dude.", "You called her poor.", "Konbini.").
- ⟨CHANGE: about ten [NEW] ear-reaction lines are marked ⟨if: hyperacusis⟩. They need `{ if: { trait: 'hyperacusis' } }` when this goes back into code. Each loud moment gets a different reaction.⟩
- König and Lüft in public: König doesn't look at Lüft or say her name, and talks about her to other people ("Does it work?"). In private (TWO DOORS DOWN) she stays warm: the fan turned down, the lamp, "Bleib. Wenn du willst." The game has no rule that she can't acknowledge Lüft (story.js "You came.", the chess scenes), so I kept the private warmth. Decide whether the distance should go further.
- Continuity fixes: Flora has known Khan "since the day she was born" (Flora is 3 years older, and Khan left at 6), so the choice now asks about Khan "when she was little". The festival exit is now "before the third drum", because the second drum has already played. In the −20 AGNES branch Flight drops the cake at the door, so "Flight's sent a cake" still holds.
- Khan is never cruel. The ending where she drummed louder to punish Lüft now has her take the drum out into the corridor and skip her good morning.
- "Jesus" became "Goddesses".
- Invented details, strike any you don't want: Vegemite, the syrup jug, Tim Tams, the girl with the bangs, the fifty toothpick stars, the dying fridge, the climbing gym by the station.
- Glosses added in narration: keitai, konbini, buuz, Vegemite, karintō, bouldering, the Kurayami Matsuri, Takarazuka, the Institute, dihedral.

### Fix pass
- Staged bits cut or made plain: König standing in the vines "like a lighthouse", Khan talking to the fish in a koi pond (now she just followed Flora everywhere as a kid), Khan shushing a bird, "Smoke is prayer with somewhere to go!", Man O' War's tire-shop calendar, Caviar "apologizing to her yogurt", and the "like a bird" back-and-forth in THURSDAY (Flight now asks Caviar if she really wants to know).
- Pavlova the biting chicken is gone from this file, to match your Uncle Paolo change in STO: König now picks up Caviar's lost thread for her, and Caviar shows you the chickens in photos. ROM-2 still has Pavlova.
- Lüft now says "Her mother", not "Her mum", about Spießkönig (CONTINUITY 0). Khan's festival mail now has proper capitals and no emoji: "Where did you go? The fourth drum was for you! I am furious. Sleep well." THE AGNES TABLE now says Flora has "her sister and Khan" round, not "the Agnes cousins".
- In your two scenes (BREAKFAST, TWO A.M.) only similes changed: "your head full of wet sand" is now "a pounding headache", and Khan's "like it's medicine" is gone. I kept the metal-bucket noise line as that scene's one simile.
- Similes kept on purpose, one per scene, all noise or pain or someone's own blunt talk: the drum ringing your ribs "like a bell", the metal bucket, Lüft's "Like licking a battery", and Khan's "Like a buuz!"

### Round three
- Khan's zeal is now in almost every scene she's in, in passing and a different thing each time: three days on water praying against König, a stone in her shoe as an apology to Caviar, blood on Flight's wing, a lock of hair burned for the glider, a fast against Flight, her thumb on the festival drum. The bigger ones: liars lose their tongues "one slice a night" (AFTER LIGHTS OUT), "Walk on your toes, or I'll pray them broken" (QUIET HOURS), crows eat cowards' eyes (THE AGNES TABLE). Check it isn't too much in one sitting.
- People react: Caviar goes pale and begs her to take the stone out, Flight yells "You BLED on it!", Flora washes the blood off her knuckles without a word.
- In your two scenes: BREAKFAST has one Khan line darker ("whoever sold it to you, may their teeth rot in their head"), and the TWO A.M. lock now says "They've got their own problems."
- The self-worth LOCK lines stay in Lüft's voice. That meter is hidden ("it shows in what she can't make herself say"), and the UI shows these as her talking herself out of it. If you'd rather they name the requirement, say so.

## NICK · short names for the two template scenes
⟨plays: not a scene. The names THE SAME TABLE (its fallback line) and INTRODUCTIONS drop in for ${a} and ${b}.⟩

[=GRP-0013] NAME: König
[=GRP-0013b] NAME: Khan
[=GRP-0013c] NAME: Caviar
[=GRP-0013d] NAME: Man O’ War
[=GRP-0013e] NAME: Flight
[=GRP-0013f] NAME: Flora

## luft.group.intro.konig_khan · LOOKING UP
⟨plays: in the evening, when you pick “Introduce two people” (needs some Charisma) and choose König and Khan. Once. The evening’s Charisma roll picks the branch; afterwards the engine moves their relationship +10 on a good roll, −6 on a bad one.⟩

[=GRP-0044] TITLE: LOOKING UP
[=GRP-0044b] SUB: The bench by the outer track
[GRP-0046] König’s stretching by the outer track after her laps. She straightens up, all 186 centimeters of her, and Khan has to tip her head right back.
[GRP-0047] khan: Oh, look at you! Goddesses, you’re enormous!
⟨if: hyperacusis (new gate, text only)⟩
  [NEW] She says it at hymn volume, right by your shoulder, and your left ear rings for a minute after.
[GRP-0048] König looks at you. Then, on purpose, she looks at Khan instead.
⟨if: König is Head of Estate (her mother has died)⟩
  [GRP-0050] khan: The Head of Estate! I’ve been praying against you since January. Three days on water, the last time, till I passed out in the showers! Nothing personal! The goddesses need your sister furious, and you’re the most aggravable thing I’ve found in all of Fuchū.
⟨else⟩
  [GRP-0051] khan: The Heiress! I’ve been praying against you since January. Three days on water, the last time, till I passed out in the showers! Nothing personal! The goddesses need your sister furious, and you’re the most aggravable thing I’ve found in all of Fuchū.
[NEW] ~ That’s Khan’s whole method: make a runner so angry she runs faster. She’s been doing it to you since your first week.
⟨if: the introduction goes well (the evening’s Charisma roll)⟩
  [=GRP-0053] König considers this for some time.
  [=GRP-0054] konig: Loud.
  [=GRP-0055] khan: Thank you!
  [GRP-0056] konig: (to Khan, not to you) Does it work?
  [NEW] khan: On her? She hates me so much she ran a personal best on Tuesday! Tell her, cutie.
  [GRP-0057] player: …Yeah. Unfortunately.
  [GRP-0058] König nods once and goes back to her stretches. She never says your name, not out here with people watching, and it stings a little.
  [NEW] khan: (all the way home) She called me loud! The whole German language in that head, and she picked loud, for me!
  ⟨CHA +3⟩
⟨else⟩
  [GRP-0061] Khan starts the routine she saves for runners she wants furious. It ends, like always, with a finger jabbed into König’s sternum.
  [=GRP-0062] König looks down at the finger until Khan takes it back.
  [=GRP-0063] konig: No.
  [=GRP-0064] Her boots ring on the path all the way to the gate.
  [GRP-0065] khan: (shaking out her finger, delighted) She likes me.
  [GRP-0066] player: She doesn’t like anybody, dude.
  [NEW] khan: She looked at my finger for ten whole seconds! Nobody stares at a finger that long unless they’re fond of whoever’s on the end of it!
  ⟨rivalry König +2⟩

## luft.group.intro.flight_caviar · THURSDAY
⟨plays: evening “Introduce two people”, Flight and Caviar. Once.⟩

[=GRP-0073] TITLE: THURSDAY
[=GRP-0073b] SUB: The quad · a test flight
[GRP-0075] You bring Caviar to Flight’s test flight on the quad, the radio-controlled glider with the lawnmower engine. Caviar’s brought a thermos and three cups, in case.
[=GRP-0076] flight: Who’s this? I said you could come. I didn’t say bring people.
[GRP-0077] caviar: Sorry! S-Sorry. I can go. I’m Caviar. Sorry.
[GRP-0078] flight: I know who you are. Unbeaten at 1,200 meters. You don’t need a brain for 1,200 meters. It’s sixty-nine seconds of turning left.
[NEW] player: Dude.
⟨if: the introduction goes well⟩
  [=GRP-0080] caviar: No, that’s true. I mostly just go.
  [=GRP-0081] Flight opens her mouth for something worse and finds she hasn’t got anything.
  [GRP-0082] caviar: How does it stay up? You don’t have to explain. I only wondered. Sorry.
  [NEW] flight: Lift. Air goes over the top of the wing faster than under it, and that pushes it up. Do you actually want to know, or are you being polite?
  [NEW] caviar: Both? Sorry. Both.
  [GRP-0083] Flight explains for forty minutes. Caviar asks two questions, both good ones. Then the glider crosses the quad and lands in a hedge, and Caviar claps anyway.
  [=GRP-0084] flight: (later, to you, not looking) She can come next Thursday. If she wants. I don’t care.
  ⟨Flight’s mood +1⟩
⟨else⟩
  [=GRP-0087] caviar: Sorry.
  [GRP-0088] She apologizes for being a sprinter, then for apologizing, and goes to stand behind you.
  [=GRP-0089] Flight launches without another word. The glider lands in a hedge.
  [NEW] player: She brought you tea, dude.
  [NEW] flight: I didn’t ask for tea.
  [GRP-0090] That night your keitai, your flip phone, goes off four times.
  [=GRP-0091] MAIL: was i mean to your friend
  [=GRP-0091b] MAIL: the brain thing was about sprinting. not about her
  [GRP-0091c] MAIL: she can come see the new nose cone if she wants. or not
  ⟨the fourth mail, “nvm”, stays as it is⟩

## luft.group.intro.manowar_flight · NEW THING
⟨plays: evening “Introduce two people”, Man O’ War and Flight. Once.⟩
[=GRP-0097] TITLE: NEW THING
[=GRP-0097b] SUB: Agnes Flight’s room
[GRP-0099] Man O’ War stops dead in Flight’s doorway with her mouth open. For about three seconds it’s the quietest you’ve ever seen her.
[=GRP-0100] manowar: Babe. Is that a PROPELLER?
⟨if: hyperacusis (new gate, text only)⟩
  [NEW] In a room this small it goes straight into your ears, and you press the heel of your hand over the left one.
[=GRP-0101] flight: Don’t touch it.
[GRP-0102] manowar: Did you MAKE this? Like, with your hands?
[GRP-0103] flight: (going pink) Obviously I made it. What else would I make it with? Don’t touch that either.
⟨if: the introduction goes well⟩
  [GRP-0105] By eight o’clock Man O’ War is wearing Flight’s goggles, and she’s phoned two people to tell them she’s learning to fly.
  [GRP-0106] manowar: This is my new thing. YOU’RE my new thing! You are so weird, I literally love it.
  [GRP-0107] Over her shoulder, Flight looks at you, red to the ears. She doesn’t know what to do with any of this, and she’s loving it.
  [NEW] ~ Man O’ War loves a new thing for about three weeks, and then she drops it.
  [GRP-0109] PROMPT: Flight’s never been anybody’s new thing before.
    [=GRP-0110] CHOICE: Say nothing. Let Flight have it while it lasts.
      ⟨queues LAST MONTH’S THING in 4 turns⟩
    [=GRP-0111] CHOICE: Tell Flight, later, what happens when Man O’ War gets bored.
      ⟨kind · bond Flight +2 · queues LAST MONTH’S THING in 4 turns⟩
      [GRP-0113] flight: I know what she’s like. I’m not stupid. I’ve got eyes.
      [GRP-0113b] flight: She said my welds were clean, though. Nobody’s ever said my welds were clean.
⟨else⟩
  [=GRP-0116] Then Man O’ War spots the lawnmower engine.
  [GRP-0117] manowar: Wait. Is that a lawnmower? You put a lawnmower in a plane? Oh my goddesses, that’s so resourceful.
  [GRP-0118] She means cheap. Everybody in the room can tell.
  [=GRP-0119] flight: GET OUT.
  ⟨if: hyperacusis (new gate, text only)⟩
    [NEW] It bounces off the bare walls, and you’re out in the corridor before you’ve decided to move.
  [=GRP-0120] manowar: (on the stairs) She’s kind of intense, right? Not the fun kind.
  [NEW] player: You called her poor.
  [NEW] manowar: I called her resourceful! That’s a compliment, babe!
  ⟨Flight’s mood −1⟩

## luft.group.intro.flora_konig · SUNDAYS
⟨plays: evening “Introduce two people”, Flora and König. Once.⟩

[=GRP-0127] TITLE: SUNDAYS
[=GRP-0127b] SUB: The greenhouse behind Dormitory B
[GRP-0129] You bring König to the greenhouse. She ducks under the door frame, and her head still ends up in the tomato vines.
[GRP-0130] flora: Oh! So you’re the sister. Goodness, you’re tall..! Sit down, sweetheart, before you knock my sweet peas over.
[GRP-0131] König sits on an upturned crate, knees up near her chin. You haven’t seen anybody tell her what to do since Bavaria.
⟨if: Spießkönig has died⟩
  [GRP-0133] flora: I heard about your mother. I’m so sorry, hon.
  [=GRP-0134] König looks at the floor between her boots.
  [NEW] konig: Thank you.
⟨if: the introduction goes well⟩
  [=GRP-0137] Flora doesn’t ask her anything else. She hands König a pot, a trowel and a basil seedling, and shows her once.
  [GRP-0138] König repots it exactly the way she was shown, pressing the soil down with two fingers.
  [NEW] konig: How much water.
  [NEW] flora: Oh, just enough.
  [NEW] konig: How much is enough.
  [NEW] player: Just give her a number.
  [GRP-0139] flora: A small cup, then! There. That one’s yours. Water it on Sundays.
  [=GRP-0140] konig: Sundays.
  [GRP-0141] ~ Two weeks later Caviar whispers to you that there’s a basil plant on König’s windowsill, watered at six every Sunday. Nobody’s given your sister anything to look after since she was little.
  ⟨bond König +2 · sets konigBasil⟩
⟨else⟩
  [=GRP-0144] Flora reaches over to brush the soil off König’s sleeve, the way she does with Khan.
  [=GRP-0145] König stands up so fast the vines swing.
  [=GRP-0146] konig: Thank you. No.
  [=GRP-0147] She ducks out under the baskets and is gone.
  [GRP-0148] flora: (after a while) Nobody’s ever looked after that girl, have they? Not properly.
  [GRP-0149] player: Not really. Her mother fixed her collar before races. That was the whole thing.
  [NEW] flora: Hell. Well, she knows where the door is.
  [GRP-0150] Flora tucks a sprig of rosemary into your jacket pocket, the way she would for Khan, and goes back to her seedlings.

## luft.group.intro.caviar_khan · THE UNHATEABLE
⟨plays: evening “Introduce two people”, Caviar and Khan. Once.⟩
[=GRP-0156] TITLE: THE UNHATEABLE
[=GRP-0156b] SUB: The cafeteria
[GRP-0158] Khan has been hearing about Caviar for months. You haven’t finished saying her name before Khan has hold of both her hands.
[GRP-0159] khan: The unbeaten lamb of Victoria! Do you know how many runners hate you? Dozens! Let me help you make it a hundred. A little hate is good for the blood!
[NEW] Caviar goes pale.
[=GRP-0160] caviar: Oh. Please don’t.
⟨if: the introduction goes well⟩
  [=GRP-0162] Khan does the whole routine anyway, right down to the finger in the sternum. Caviar listens to all of it, then asks whether she’s eaten today.
  [=GRP-0163] khan: …I have not.
  [GRP-0164] Caviar gives her half her sandwich: Vegemite, the salty black yeast paste Australians put on everything. Khan eats it in total silence.
  [GRP-0165] khan: (on the way back) It’s hopeless! She can’t be hated. She fed me tar, and smiled, and I said thank you!
  [NEW] player: You could’ve said no.
  [NEW] khan: To that face? Have you SEEN that face?
  ⟨Khan’s mood +1⟩
⟨else⟩
  [=GRP-0168] Khan climbs onto a cafeteria chair.
  [=GRP-0169] khan: EVERYONE! BLACK CAVIAR! UNBEATEN! LOOK AT HER!
  [GRP-0170] A hundred chairs scrape round at once to look.
  ⟨if: hyperacusis⟩
    [=GRP-0171] !! The scrape comes back off the cafeteria walls.
  [=GRP-0172] Caviar is behind you before the echo stops, with a fistful of the back of your shirt. She’s shaking.
  ⟨Caviar’s stress +10⟩
  [=GRP-0174] PROMPT: Khan is still up on the chair.
    [=GRP-0175] CHOICE: “Get down. Now.”
      ⟨rivalry Khan +3, bond Caviar +3⟩
      [GRP-0176] Khan looks at you, then at Caviar’s hand bunched up in your shirt, and climbs down.
      [GRP-0176b] khan: (at a normal volume) I’m sorry, little lamb. I thought the shy thing was a tactic! Half my year does it before a race. I didn’t know yours was real.
      [NEW] A girl at the next table asks if Khan’s done with the chair. Khan hands it over and thanks her.
      [GRP-0176c] caviar: It’s okay. Sorry. It’s okay, really.
    [=GRP-0177] CHOICE: Walk Caviar out through the kitchen door.
      ⟨kind · bond Caviar +4⟩
      [GRP-0178] She apologizes all the way to the stairwell, for things she didn’t do.
      [GRP-0178b] Khan finds you both an hour later with three mandarins from the konbini, the convenience store across the street.
      [NEW] khan: (quietly, which for her is a normal voice) One each. I’m loud on purpose, always, it’s how I work, but I didn’t look first, and that was careless and stupid of me. I’m sorry, little lamb. Truly. I’ve put a stone in my shoe for it, and it stays there till Sunday.
      [NEW] caviar: Oh no. Take it out. Sorry. Please take it out.

## luft.group.intro.konig_manowar · GRUDGE
⟨plays: evening “Introduce two people”, König and Man O’ War. Once, after you’ve watched the Takarazuka replay (FOUR LENGTHS) or from 2003 on.⟩

[=GRP-0186] TITLE: GRUDGE
[=GRP-0186b] SUB: The cafeteria
[GRP-0188] Man O’ War sees who you’ve brought to the middle table and stops in the middle of a word. So does everybody sitting at it.
[=GRP-0189] manowar: Oh, hell no. Bavaria. You brought HER?
⟨if: hyperacusis (new gate, text only)⟩
  [NEW] Loud enough that the girl beside her winces too, and you feel it in the hinge of your jaw.
[GRP-0190] König doesn’t sit. Standing, she’s a head above anyone in the room, and she doesn’t look at you once.
[=GRP-0191] manowar: Takarazuka. I had a cold.
[=GRP-0192] konig: Four lengths.
⟨if: the introduction goes well⟩
  [GRP-0194] manowar: …With a COLD. A bad one!
  [GRP-0195] For a second it could go either way. Then Man O’ War laughs, so loud that two tables over somebody drops a tray.
  ⟨if: hyperacusis⟩
    [=GRP-0196] !! The tray rattles on the tiles until it stops spinning.
  [GRP-0197] manowar: Sit down, you giant. Sit! I’m going to beat you next time and I want you to see it coming.
  [GRP-0198] König sits, at the far end of the bench from you. Man O’ War talks at her for an hour.
  [NEW] manowar: …and the syrup comes in a JUG, babe. Like milk.
  [NEW] konig: No.
  [NEW] manowar: You’ve never even been to America!
  [NEW] konig: Syrup doesn’t come in jugs. That’d be stupid.
⟨else⟩
  [=GRP-0200] manowar: Get her away from my table.
  [=GRP-0201] konig: It isn’t yours.
  [=GRP-0202] Six girls hold their breath. Man O’ War goes red from the collar up.
  [GRP-0203] König takes an apple out of the bowl in the middle of the table, without asking, and leaves with it.
  [=GRP-0204] manowar: (low) Don’t do that again, Bavaria.
  ⟨bond Man O’ War −3⟩

## luft.group.intro.family · THE SAME TABLE
⟨plays: evening “Introduce two people” when the two already know each other: two of the Agnes cousins, or König and Caviar. Repeatable, at most every 4 turns. The code builds the lines by pair; each branch below is one pair.⟩

[=GRP-0213] TITLE: THE SAME TABLE
⟨pair: Flight and Khan⟩
  [=GRP-0218] You can’t introduce cousins. You can sit between them at dinner, though, so you do.
  ⟨if: the introduction goes well⟩
    [GRP-0220] They argue about wing loading, and then about which of them the family likes more.
    [NEW] khan: The whole family likes me best. I write to all of them every month!
    [NEW] flight: You draw them goats.
    [NEW] khan: They LOVE the goats!
    [NEW] Somewhere in there Khan steals Flight’s pickles, and Flight lets her.
    [GRP-0221] flight: (afterwards, to you) She’s unbearable. Same time next week?
  ⟨else⟩
    [=GRP-0223] They make it as far as the miso soup.
    [=GRP-0224] flight: You prayed at my glider.
    [=GRP-0225] khan: It NEEDED it!
    [NEW] flight: You BLED on it! It’s a machine! It doesn’t need anything!
    [NEW] khan: Three drops, from my thumb! That’s the least a wing deserves!
    [GRP-0226] They shout. You eat your rice with your shoulders up round your ears.
⟨pair: Flora and Khan⟩
  [GRP-0230] Flora’s known Khan since the day she was born. You bring them both to the greenhouse anyway.
  ⟨if: the introduction goes well⟩
    [=GRP-0232] Flora fixes Khan’s collar and picks a leaf out of her hair. Khan allows all of it at about half her usual volume.
    [GRP-0233] khan: (low) Not one word about this, duchess.
    [NEW] player: I didn’t say anything.
    [NEW] khan: Your face said it!
  ⟨else⟩
    [GRP-0235] Khan’s in a bad mood. She prays out loud the whole time, hitting herself in the chest with her fist on every line, until Flora asks her, very gently, to take it somewhere else. She does. You can hear her from the far side of the dormitory.
    [GRP-0236] flora: She’ll be back for dinner, sweetheart. She always is.
⟨pair: Flight and Flora (one line, by roll)⟩
  [GRP-0240] Flight and Flora are sisters, and Flight still acts surprised every time Flora turns up with flowers.
  ⟨if: the introduction goes well⟩
    [GRP-0242] Flora puts a jar of cosmos on the workbench between the lathe and the soldering station. Flight complains about the pollen for ten minutes, sneezes once to prove it, and doesn’t move the jar.
  ⟨else⟩
    [GRP-0243] Flora moves a box to make room for the jar and knocks it over. Screws everywhere. You spend the evening on your hands and knees picking them up, and Flight doesn’t say a word that isn’t about screws.
⟨pair: Caviar and König⟩
  [GRP-0246] You can’t introduce roommates. You can sit with them at lunch, though, which nobody at Tracen ever does with König.
  ⟨if: the introduction goes well⟩
    [GRP-0248] Caviar does all the talking. König doesn’t look at you once, but when Caviar loses her thread, König tells her where she was.
    [GRP-0249] caviar: (glowing) She LISTENS..!
    [NEW] player: Yeah. She always did.
  ⟨else⟩
    [GRP-0251] Caviar does all the talking, and König says nothing at all. By dessert Caviar is apologizing for talking so much.
⟨any other pair⟩
  [GRP-0254] You sit ${nick(ctx, ctx.pair?.[0])} and ${nick(ctx, ctx.pair?.[1])} at the same table. They already know each other, so they spend most of dinner arguing about the curry.

## luft.group.intro.strangers · INTRODUCTIONS
⟨plays: evening “Introduce two people” for any pair that has no scene of its own and doesn’t know each other yet. Repeatable. One of two variants at random; the roll picks the line.⟩

[=GRP-0261] TITLE: INTRODUCTIONS
⟨random, variant 1⟩
  [=GRP-0268] You get ${a} and ${b} to the same table at the quiet end of the cafeteria.
  ⟨if: the introduction goes well⟩
    [GRP-0269] By the second cup of tea they’ve found something to complain about together, first the curry, then you. They’re laughing, so you let them.
  ⟨else⟩
    [GRP-0270] ${a} says something. ${b} takes it the wrong way. You spend the rest of lunch explaining what each of them meant.
⟨random, variant 2⟩
  [=GRP-0273] You walk the outer track with ${a} on one side of you and ${b} on the other. After a lap you drop back.
  ⟨if: the introduction goes well⟩
    [=GRP-0274] They don’t notice you’ve gone until the third lap.
  ⟨else⟩
    [=GRP-0275] They walk a whole lap without a word. Then both of them drop back to walk with you.

## luft.group.middletable · COURT
⟨plays: when you pick See someone → Man O’ War. Once, 60% chance, if you’ve met Caviar and Man O’ War’s bond is 10+, through 2004.⟩
[=GRP-0286] TITLE: COURT
[=GRP-0286b] SUB: The middle table
[GRP-0288] Lunch at Man O’ War’s middle table, with six girls who laugh on cue. She’s kept you the seat on her left. Caviar’s on her right, with a tray she hasn’t touched.
⟨if: you won a race in the last two turns and she hasn’t heard about it yet⟩
  [GRP-0290] manowar: EVERYBODY. EVERYBODY! Bavaria won. Tell them, babe. Do the bit where you passed people.
  ⟨if: hyperacusis (new gate, text only)⟩
    [NEW] She yells it a foot from your head, and for a few seconds everything else goes muffled.
  [NEW] player: Okay, so, last corner, I’m on the outside, and this girl from Kyoto keeps…
  [NEW] manowar: Skip to the passing!
  [GRP-0291] You skip to the passing. The table laughs in the right places. By the end Man O’ War is looking round for the next thing.
  ⟨resets her news and boredom flags⟩
⟨else⟩
  [=GRP-0294] manowar: Okay. Who has news? Somebody has to have news. I am literally dying.
  [NEW] A girl at the far end says she got a new pencil case.
  [NEW] manowar: Babe. No.
  [GRP-0295] Nobody else has anything.
[=GRP-0297] Her eyes land on Caviar.
[=GRP-0298] manowar: And THIS one. A magazine wants her on the cover, and she said no. Who says no to a cover?
[NEW] manowar: I’d kill for a cover! She gets asked and goes no thank you!
[GRP-0299] Every face at the table turns. Caviar’s holding her chopsticks so tight they rattle against each other.
[NEW] caviar: I just… I don’t want people knowing my face. S-Sorry.
[=GRP-0300] PROMPT: Caviar looks at you.
  [=GRP-0301] CHOICE: Pull the table onto yourself. Tell them about your ears, every gruesome detail.
    ⟨kind · bond Caviar +5, CHA +3⟩
    [NEW] player: You want gross? At the intake ceremony, when the tuba hit, my ear rang so hard I could taste it. Like licking a battery. For an hour.
    [GRP-0302] By the end two girls have pushed their trays away, and nobody’s looking at Caviar anymore.
    [=GRP-0302b] manowar: That is DISGUSTING. Do the tuba part again.
    [GRP-0302c] Across the table, Caviar mouths “thank you,” twice.
  [=GRP-0303] CHOICE: Tell Man O’ War to leave her alone.
    ⟨check: CHA 320⟩
    ⟨pass · bond Caviar +5⟩
      [GRP-0304] manowar: Okay! Goddesses. Somebody’s protective.
      [NEW] manowar: New topic. You, with the bangs. Walk me through it.
      [GRP-0304b] The girl says she cut them herself. Man O’ War says she can tell. Under the table, Caviar taps your foot twice with hers, which means thank you.
    ⟨fail · stress +6, bond Man O’ War −3, Caviar +2⟩
      [=GRP-0305] manowar: Sorry, is this your table?
      [=GRP-0305b] Six girls laugh on cue. Caviar stares at her tray.
  [=GRP-0306] CHOICE: Let it play out. It isn’t your table.
    ⟨bond Caviar −2, Caviar–Man O’ War −4, Caviar’s stress +8⟩
    [GRP-0307] Caviar mumbles something about phoning her parents and leaves before dessert. Man O’ War doesn’t notice she’s gone. You do, and you’re ashamed of yourself all afternoon.

## luft.group.greenhouse · INSIDE VOICE
⟨plays: when you pick See someone → Flora. Once, 60% chance, if you’ve met Khan, through 2003, and Flora and Khan are close (25+).⟩

[=GRP-0315] TITLE: INSIDE VOICE
[=GRP-0315b] SUB: The greenhouse
[=GRP-0317] You’re helping Flora pot up cuttings when the greenhouse door bangs open.
[=GRP-0318] Khan, mid-hymn, at full volume.
⟨if: hyperacusis⟩
  [=GRP-0319] !! Her hymn rings off every pane of glass.
[=GRP-0320] flora: Inside voice, sweetheart.
[GRP-0321] Khan drops to a hum at once.
[GRP-0322] player: …How did you do that?
[GRP-0323] flora: Practice. She bit me when she was four.
[=GRP-0324] khan: You took my frog.
[=GRP-0325] flora: I did take her frog.
[GRP-0326] Flora sits her on an upturned crate and rubs a smudge of incense ash off her cheek with a licked thumb, then the wax off her knuckles from this morning’s candles. Khan scowls and lets her.
⟨choice, no prompt⟩
  [=GRP-0328] CHOICE: Tease Khan about it. Mercilessly.
    ⟨rivalry Khan +5⟩
    [NEW] player: Aw. Does the big scary prophet need her face washed?
    [GRP-0329] khan: Laugh, then, you smug little gremlin. You’re next.
    [=GRP-0329b] You are. Flora finds a twig in your hair.
  [GRP-0330] CHOICE: Ask Flora what Khan was like when she was little.
    ⟨bond Flora +3, rivalry Khan +2⟩
    [GRP-0331] flora: Oh, she followed me everywhere. If I sat down, she sat on me! And she talked the whole time, even then.
    [GRP-0331b] khan: Somebody in that house had to talk!
  [=GRP-0332] CHOICE: Let Flora fuss over you too.
    ⟨needs self-worth 30 · bond Flora +4, stress −6, self-worth +1⟩
    [=GRP-0332b] LOCK: That’s Khan’s. Don’t go taking it off her.
    [GRP-0334] Flora does up the button you missed this morning and tucks a sprig of rosemary behind your ear. You let her, red to the tips of your ears.
    [=GRP-0334b] khan: Welcome to the family, cutie. It’s humiliating.
⟨Flora–Khan +3⟩

## luft.group.cousins.fight · COUSINS
⟨plays: when you pick See someone → Flight. Once, 60% chance, if you’ve met Khan, Khan and Flight are on poor terms (15 or less), and you haven’t hailed the house. Sets cousinsSide.⟩
[=GRP-0343] TITLE: COUSINS
[=GRP-0343b] SUB: Agnes Flight’s room
[GRP-0345] You’re holding a wing spar steady for Flight when Khan comes in without knocking, waving a smoking bundle of incense.
[GRP-0346] khan: Thursday’s flight! I’ve come to bless it! I burned a lock of my hair for it at dawn, so it’s a strong one!
[GRP-0347] flight: It needs a working aileron. Get that out of here. It gets in the bearings.
[=GRP-0348] khan: Smoke doesn’t get in bearings.
[GRP-0349] flight: Smoke is particulate. Particulate gets in EVERYTHING. That’s what smoke IS.
⟨if: hyperacusis (new gate, text only)⟩
  [NEW] Your ears fold back on their own, and the spar wobbles in your hands.
[NEW] khan: The goddesses don’t care about your bearings!
[NEW] flight: Well, I do!
[NEW] player: Can somebody take this spar? My arms are dying.
[GRP-0351] Nobody takes the spar. They’ve had this fight before, and both of them know exactly what hurts.
[=GRP-0352] flight: Best head in the family, and you spent it on a drum.
[=GRP-0353] khan: And you spent yours on a lawnmower!
[=GRP-0354] flight: That engine has more thought in it than all three of your goddesses.
[GRP-0355] Khan doesn’t say anything. You’ve never once seen her with nothing to say.
[GRP-0356] Then they both turn round to you.
[=GRP-0357] khan: Well? Tell her.
[=GRP-0358] flight: Tell HER.
[NEW] player: Dude. Why is it me?
[=GRP-0359] PROMPT: They’re both waiting.
  [=GRP-0360] CHOICE: Side with Flight. “Take it outside, Khan.”
    ⟨bond Flight +6, rivalry Khan +6, Khan–Flight −5 · cousinsSide: flight⟩
    [=GRP-0361] khan: Traitor! You lovely, spiteful traitor.
    [GRP-0361b] She goes. She leaves the incense burning on the sill outside, and the smoke drifts back in through the window.
    [GRP-0361c] flight: (to the spar, not to you) Thanks.
  [=GRP-0362] CHOICE: Side with Khan. “Let her bless the stupid plane.”
    ⟨bond Khan +5, Flight −3, Khan–Flight −5 · cousinsSide: khan⟩
    [=GRP-0364] flight: Fine. FINE. Bless it. When it crashes I’m sending you the bill.
    [GRP-0365] Khan blesses it for twenty minutes, at a volume she swears is reverent. Flight solders with her back to both of you.
    ⟨mail from Flight, later⟩
    [=GRP-0366] MAIL: you could have just said nothing
    [=GRP-0366b] MAIL: its fine
    [=GRP-0366c] MAIL: its not fine
    ⟨the fourth mail, “nvm”, stays as it is⟩
  [=GRP-0368] CHOICE: Get between them.
    ⟨kind · check: CHA 320⟩
    ⟨pass · Khan–Flight +8, bond Khan +2, Flight +2, CHA +4 · cousinsSide: peace⟩
      [GRP-0370] player: Bless it from the doorway. And nobody says the word “family” again tonight.
      [=GRP-0371] They both stare at you. Then Khan kneels in the doorway and prays at the plane under her breath, and Flight lets her.
    ⟨fail · Khan–Flight −3⟩
      [GRP-0374] Neither of them hears a word you say.
  [=GRP-0375] CHOICE: Make it worse. Tell Flight that Khan bet you it would crash.
    ⟨Khan–Flight −15, rivalry Khan +6, stress −6, lied to Flight · cousinsSide: worse⟩
    [GRP-0377] khan: I did NOT…! Lüft!
    [=GRP-0378] flight: Out. Both of you. No. Just her.
    [GRP-0379] Khan goes. She shuts the door so softly you barely hear the latch, and that’s how you know you really got her.
    [GRP-0380] Flight works without speaking for an hour. You feel better than you have all week. Then you feel sick about it, and that part lasts longer.
⟨stamps the turn for the diary⟩

## luft.group.cousins.after · AFTER LIGHTS OUT
⟨plays: when you pick See someone → Khan, after COUSINS. Once, 70% chance, while Khan still sleeps in Room 214. The branch follows the side you took.⟩
[=GRP-0390] TITLE: AFTER LIGHTS OUT
[=GRP-0390b] SUB: Room 214
[GRP-0392] Lights out. Khan’s voice comes across the dark at a normal volume, and Khan only uses a normal volume when she’s been thinking.
⟨if: you sided with Flight · bond Khan +3, Khan–Flight +3⟩
  [=GRP-0394] khan: You took her side.
  [=GRP-0395] player: You were being a pain in the ass.
  [GRP-0396] khan: I’m always a pain in the ass! It’s a calling.
  [NEW] The radiator knocks twice.
  [NEW] player: Was that the radiator or next door?
  [NEW] khan: Radiator. Next door knocks in threes.
  [GRP-0397] khan: No, it was good. Somebody should take that prickly little genius’s side now and then. Everyone takes mine, because I’m loud. Nobody ever takes Flight’s.
⟨if: you sided with Khan · Khan–Flight +3⟩
  [=GRP-0401] khan: You took my side.
  [=GRP-0402] player: You’re welcome.
  [GRP-0403] khan: Don’t do it again. She cries at her soldering bench, with the door shut, where she thinks nobody can hear.
  [=GRP-0404] khan: Go up there tomorrow and take her something with a screw in it.
⟨if: you got between them · bond Khan +3⟩
  [GRP-0408] khan: The doorway! That was clever.
  [GRP-0409] player: It was the only thing I could think of.
  [GRP-0410] khan: Flora’s been trying to get us to do that for years. With cakes! Don’t let it go to your head, diplomat.
⟨if: you made it worse⟩
  [=GRP-0414] khan: I never bet you anything.
  [=GRP-0415] player: I know.
  [GRP-0416] Nothing from the other bed, for so long you think she’s fallen asleep.
  [GRP-0417] khan: That was a beautiful lie. A beautiful, poisonous little lie. You know what the goddesses do with liars? They take the tongue, one slice a night, forever. Go and tell her the truth.
  [=GRP-0418] PROMPT: She’s waiting for an answer.
    [=GRP-0419] CHOICE: Go up and tell Flight the truth.
      ⟨Khan–Flight +10, bond Flight −2, Khan +3 · cousinsSide: confessed⟩
      [=GRP-0420] Flight listens without turning round from the bench.
      [=GRP-0420b] flight: I know. She’d never bet against something she blessed.
      [=GRP-0420c] flight: You’re an asshole, Lüft.
      [GRP-0420d] flight: Hold this. Don’t talk.
    [=GRP-0421] CHOICE: Roll over and go to sleep.
      ⟨rivalry Khan +4, bond Khan −3⟩
      [GRP-0422] At five the next morning she takes her drum out into the corridor to pray, so it’s quieter for you, and she doesn’t say good morning.

## luft.group.cousins.mend · THE LONG SILENCE
⟨plays: at the start of a turn during the Program, 40% chance, when Khan and Flight’s relationship has fallen to −20 or lower.⟩
[=GRP-0431] TITLE: THE LONG SILENCE
[=GRP-0431b] SUB: Dormitory B
[GRP-0433] Khan and Flight haven’t spoken in a month. Khan prays at the far end of the cafeteria now, and she’s stopped eating lunch. It’s a fast, she says, until Flight apologizes.
[GRP-0434] Flight’s stopped coming down to eat at all. She’s living on konbini rice balls.
⟨if: you know Flora and it’s 2003 or earlier⟩
  [GRP-0436] flora: They’ve done this before, sweetheart. Last time it lasted a year. I carried two birthday cakes to two different rooms.
  [GRP-0437] flora: Hell, I can’t sit them down again. They know all my tricks. They don’t know yours.
⟨else⟩
  [GRP-0439] There’s nobody to fix it but you.
[=GRP-0441] PROMPT: What do you do?
  [=GRP-0442] CHOICE: Trick them into the same room.
    ⟨check: INT 340⟩
    ⟨pass · Khan–Flight +25, bond Khan +3, Flight +3, INT +3⟩
      [GRP-0444] You tell Khan the new glider needs a blessing before its test. You tell Flight that Khan wants to apologize. Neither is true.
      [GRP-0445] They both turn up. By the time they work it out they’re arguing about dihedral angles, the tilt of the wings, which for those two is making up.
    ⟨fail · Khan–Flight +8, rivalry Khan +3, bond Flight −2⟩
      [=GRP-0449] They both turn up. It takes them about four seconds to work it out, and then they agree on something for the first time in a month: you’re a liar.
      [NEW] khan: A conniving, two-faced little weasel!
      [NEW] flight: Yeah. What she said.
  [=GRP-0452] CHOICE: Go up and talk to Flight.
    ⟨kind · check: CHA 300⟩
    ⟨pass · Khan–Flight +20, bond Flight +3⟩
      [=GRP-0454] flight: She thinks I think she’s stupid.
      [=GRP-0455] player: Do you?
      [GRP-0456] flight: No! She’s the cleverest person I know. She could’ve built anything, and she gave it all to the goddesses. Don’t you dare tell her I said that.
      [GRP-0457] You tell her that night. Khan doesn’t say anything for almost a minute. Next morning you watch her leave a mandarin outside Flight’s door, knock, and run off down the stairs, because she can’t say sorry to her face yet.
    ⟨fail · bond Flight −2⟩
      [=GRP-0460] flight: Did she send you? She sent you. Get out.
  [=GRP-0461] CHOICE: Leave it. It’s their family.
    ⟨Khan–Flight +12⟩
    [=GRP-0462] It goes on for weeks. Then one morning Flight is sitting at Khan’s table eating Khan’s pickles, and nobody says a word about it.

## luft.group.room · TWO DOORS DOWN
⟨plays: in the evening, when you drop by Caviar’s room. Once, 70% chance, during the Program through 2004, if Caviar’s bond is 15+.⟩

[=GRP-0470] TITLE: TWO DOORS DOWN
[=GRP-0470b] SUB: König and Caviar’s room
[=GRP-0472] Caviar’s room is two doors down from yours. You’ve never knocked before.
[GRP-0473] caviar: (through the door) Coming! Sorry! Coming..!
[GRP-0474] The room is split straight down the middle. König’s side: a tight bed, bare walls, a desk fan on high. Caviar’s side: photos of a back garden in Victoria and its eleven chickens, and a pink lamp.
⟨if: you’re at war with König (or her rivalry is 50+)⟩
  [GRP-0476] König’s on her bed with a book. She looks up, closes it, and walks out past you without a word.
  [=GRP-0477] caviar: It’s not you. Sorry. It’s a bit you.
  [GRP-0478] You stay an hour anyway. Caviar shows you photos of all eleven chickens and tells you their names.
  ⟨bond Caviar +3 · the scene ends here⟩
[=GRP-0482] König is on her bed with a book. She looks at you over the top of it for a while. Then she gets up, pulls the desk chair out in front of her chessboard, where a game is half played, and turns the board so you have white.
[=GRP-0483] caviar: (whispering) She never lets my visitors near that board. I don’t have visitors. But she wouldn’t.
[NEW] caviar: Can we turn the fan off? Just while Lüft’s here?
[NEW] konig: No.
[NEW] caviar: (to you) She has it on high in winter. In WINTER! I sleep in a beanie. Sorry. I’m not complaining. I am a bit.
[NEW] König turns the fan down to its lowest notch anyway, still reading.
[GRP-0484] You sit down at the board. Caviar tells you about her mum’s new hen. König reads, and every so often reaches over without looking up and moves a black piece.
[=GRP-0485] PROMPT: At ten, Caviar starts to yawn.
  [=GRP-0486] CHOICE: Say goodnight.
    ⟨bond König +3⟩
    [=GRP-0487] konig: (not looking up) Again.
    [NEW] Back in 214 you work out that she meant come back.
  [=GRP-0488] CHOICE: Ask König, out loud, why she leaves the light on.
    ⟨only if Caviar told you (ROOMMATES) · bond Caviar −3, König +2, Caviar–König +4⟩
    [GRP-0489] Caviar goes scarlet to the tips of her ears.
    [=GRP-0489b] konig: (to Caviar) You told her.
    [GRP-0489c] caviar: S-Sorry!
    [=GRP-0489d] König looks at the pink lamp. Then she gets up and switches it on herself, in front of you, and sits back down.
    [GRP-0489e] konig: It’s fine. It’s a lamp. Lamps are for being on.
  [=GRP-0490] CHOICE: Stay until Caviar falls asleep.
    ⟨needs self-worth 30 · bond König +5, stress −6, self-worth +1⟩
    [=GRP-0490b] LOCK: They’re being polite. Nobody meant stay.
    [=GRP-0492] Caviar is asleep by half past ten, mid-sentence, with a chicken photo on her chest.
    [GRP-0492b] König turns the pink lamp down a notch, but not off.
    [GRP-0492c] konig: (very low, in German) Bleib. Wenn du willst.
    [NEW] ~ Stay. If you want.
    [GRP-0492d] You sit in the near-dark with your sister for an hour, and it’s the best hour you’ve had in months.

## luft.group.kitchen · TWO A.M.
⟨plays: at the start of a turn during the Program, 30% chance, after a bad night or a shaking morning, while you still have hyperacusis, if you’ve met Flight and Caviar, through 2004.⟩
[=GRP-0500] TITLE: TWO A.M.
[=GRP-0500b] SUB: The dormitory kitchen
[GRP-0502] Two in the morning. You give up on sleep and go down to the dormitory kitchen, where the fridge hums low and steady in a key you can actually stand.
[GRP-0503] Flight got there first. She’s at the stove in a boiler suit, warming something in a saucepan that definitely isn’t food.
[GRP-0504] flight: It’s epoxy. Glue, basically. It cures better warm. Don’t look at me like that.
[NEW] player: That’s the pan the second floor makes ramen in.
[NEW] flight: Different pan. Obviously. I’m not an animal.
[GRP-0505] Then Caviar comes in, in pajamas with a cardigan over them, sees the two of you and nearly goes straight back out.
[GRP-0506] caviar: Sorry. I can’t sleep. They put my picture in the paper again, with my mouth open, and Mum’s stuck it on the fridge at home, and I keep seeing it with my eyes shut.
[GRP-0507] Flight moves the epoxy off the heat and makes three cocoas in a clean pan, measuring the milk to the milliliter. She says it’s only because the stove’s already hot.
[NEW] flight: That fridge is dying, by the way. Compressor. That’s why it hums so low.
[NEW] player: Don’t. It’s the only thing in this building I like.
⟨if: you woke up shaking⟩
  [GRP-0509] Your hands shake so badly the cocoa slops over the rim. Flight takes the mug off you, pours half into a second one, and hands it back without a word.
[=GRP-0511] Nobody asks anybody why they’re up.
⟨choice, no prompt⟩
  [=GRP-0513] CHOICE: Tell them why you’re up.
    ⟨needs self-worth 30 · bond Flight +3, Caviar +3, Flight–Caviar +5, stress −8, self-worth +1⟩
    [GRP-0513b] LOCK: They’ve got their own problems. They don’t need yours.
    [GRP-0516] player: Everything’s too loud. It’s always too loud. Down here it’s just the fridge, so I come and sit with the fridge. That’s the big secret.
    [GRP-0517] caviar: (whispering at once) Oh no. Is this too loud? Am I too loud?
    [=GRP-0518] flight: I could build you something for that.
    ⟨if: Flight already made you the headset⟩
      [=GRP-0519] player: You already did.
      [GRP-0519b] Flight goes pink to the ears and drinks her cocoa so fast she burns her tongue.
    ⟨else⟩
      [GRP-0520] By Monday there are sketches taped to your door, with measurements.
  [=GRP-0522] CHOICE: Drink your cocoa and listen to the fridge.
    ⟨Flight–Caviar +4, stress −5⟩
    [=GRP-0523] At half past three Caviar falls asleep with her head on the table. Flight puts her boiler-suit jacket over her, then pretends she didn’t.

## luft.group.festival · KURAYAMI MATSURI
⟨plays: at the start of early May, 2002 or 2003, 80% chance, during the Program, if you’ve met Khan, Flora, Flight and Caviar, Khan hasn’t left Room 214, and Khan’s or Flora’s bond is 20+.⟩

[=GRP-0535] TITLE: KURAYAMI MATSURI
[GRP-0535b] SUB: Ōkunitama Shrine, Fuchū · May
[GRP-0537] Every May, Ōkunitama Shrine in Fuchū holds the Kurayami Matsuri, the Darkness Festival: after sunset six drums the size of small cars are hauled through the streets, and the whole town follows.
[=GRP-0538] Khan has talked about nothing else since March. Flora made you all eat first. Flight says, twice, that she only came for the drum carriages, and Caviar came because Flora asked her.
[NEW] caviar: Is it always this crowded? Sorry. I can see it’s crowded.
[NEW] flora: Hold hands so you don’t lose each other, sweethearts!
⟨if: hyperacusis⟩
  [GRP-0540] The first drum goes past, and your ribs ring with it like a bell.
  [=GRP-0541] !! The second drum starts up behind the first.
  ⟨if: you own the earplugs⟩
    [GRP-0542] The earplugs cut the worst of it. You still feel the bass come up through the soles of your shoes and into your knees.
  ⟨else, if: Flight made you the headset⟩
    [=GRP-0543] Flight’s headset takes the edge off. She checks the fit twice without being asked.
⟨else⟩
  [GRP-0545] You feel the drums more than you hear them, all six going past one after another.
[=GRP-0547] khan: CLOSER! Come right up to it! The goddesses are IN the drum!
[NEW] khan: (in your ear, as gently as anyone can over six drums) If it’s too much, squeeze twice and we run. I promise.
[=GRP-0548] PROMPT: Khan has her hand out.
  [=GRP-0549] CHOICE: Take her hand. Go right up to the drum.
    ⟨bond Khan +4, rivalry +2 · with hyperacusis: stress +8, adaptation +4 · without: stress −6⟩
    [GRP-0551] You stand beside the drum with Khan bellowing hymns at it. She’s cut her thumb and pressed it to the wood, and there’s a red print on the drum now. Your teeth ache. She’s holding your hand hard enough to hurt, and you don’t squeeze twice, and you don’t let go first.
  [=GRP-0552] CHOICE: Hang back with Flora and Caviar.
    ⟨stress −6, bond Flora +3, Caviar +3⟩
    [GRP-0553] Flora has a bag of karintō, sticks of fried dough in brown sugar, and a spot behind one of the old zelkova trees, where the noise has to come round the trunk to get to you. When the crowd surges, Caviar grabs your sleeve.
    [NEW] flora: It’s quieter back here, sweetheart. I found this spot last year.
    [=GRP-0553b] Up ahead you can still hear Khan, over six drums.
  [=GRP-0554] CHOICE: Go with Flight to look at the drum carriages.
    ⟨bond Flight +4, INT +3⟩
    [GRP-0555] Flight gets one of the festival men to show her the axle on the third drum and asks him questions until he walks off.
    [=GRP-0555b] flight: Wooden bearings. They’ve been running these on wooden bearings for hundreds of years.
    [GRP-0555c] Her voice goes funny on “hundreds,” and you realize she’s about to cry over an axle.
  [=GRP-0556] CHOICE: Slip off home early.
    ⟨stress −2 · two mails · the scene ends⟩
    [GRP-0558] You’re gone before the third drum. Nobody notices until you’re on the train, when your keitai buzzes twice.
    [GRP-0557] MAIL: Where did you go? The fourth drum was for you! I gave it my blood, and you were not there. I am furious. Sleep well.
    [=GRP-0557b] MAIL: Home safe? Lock your door. F.
[=GRP-0561] On the walk back to the station, Khan asks if you had a good time.
⟨choice, no prompt⟩
  [=GRP-0563] CHOICE: Tell her you did.
    ⟨needs self-worth 30 · bond Khan +3, self-worth +1⟩
    [=GRP-0563b] LOCK: Say it and she’ll know it mattered. Just shrug.
    [=GRP-0564] player: I did.
    [GRP-0564b] khan: (almost a whisper, for her) I know. I was watching. Your ears came up at the fourth drum, both of them.
  [=GRP-0565] CHOICE: Shrug.
    [GRP-0565b] khan: Liar! A filthy little festival liar! You smiled at the fourth drum. The goddesses saw, and so did I.
⟨Khan–Flight +3, Flora–Caviar +3 · stamps the turn for the diary⟩

## luft.group.hungover · BREAKFAST
⟨plays: at the start of a turn during the Program when you wake up hungover. 35% chance, at most every 10 turns, if you’ve met Khan and Caviar, through 2004.⟩
[=GRP-0575] TITLE: BREAKFAST
[=GRP-0575b] SUB: The cafeteria
[GRP-0577] Breakfast. You carry your tray to the usual table with your sunglasses on indoors and a pounding headache.
[=GRP-0578] The table goes quiet when you sit down. Caviar stops in the middle of a story about her mum’s hens and doesn’t pick it up again.
⟨if: Khan knows you drink, or suspects it (3+), or has moved out⟩
  [=GRP-0580] Khan slides a glass of water across to you without looking up from her rice. She’s stopped asking.
⟨else⟩
  [=GRP-0582] khan: GOOD MORNING, my crumpled little… oh. Oh, look at you.
  ⟨if: hyperacusis (new gate, text only)⟩
    [NEW] On top of the hangover it’s like somebody kicked a metal bucket down the inside of your skull.
⟨if: Man O’ War still talks to you⟩
  [=GRP-0585] Man O’ War stops behind your chair with her tray and looks at you over her sunglasses, which are better than yours.
  [GRP-0586] manowar: Rough night, Bavaria? Those are tragic sunglasses.
  [NEW] player: Konbini.
  [NEW] manowar: Babe. No. We’re going to Shibuya on Saturday.
⟨else⟩
  [=GRP-0588] Over at the middle table, Man O’ War looks your way and says something to the girl beside her. They both laugh.
[=GRP-0590] PROMPT: They’re waiting to hear what you’ll say.
  [=GRP-0591] CHOICE: Lie. “Migraine. It’s the ears.”
    ⟨if: you’ve lied to Caviar before · Caviar’s suspicion +1⟩
      [=GRP-0593] Caviar nods and looks at her tray. You can watch her not believing you.
    ⟨else · marks that you lied to Caviar⟩
      [=GRP-0596] caviar: Oh no. Do you want my sunglasses? You have sunglasses. Sorry.
  [=GRP-0600] CHOICE: Tell the truth. “I drank. Leave it.”
    ⟨suspicion Caviar +1, Khan +1, stress +3⟩
    [=GRP-0601] caviar: Oh. Okay. Are you… okay? Sorry. Okay.
    ⟨if: Khan knows, suspects (3+), or has moved out⟩
      [GRP-0603] khan: Drink your water. All of it, where I can see.
      [=GRP-0603b] You drink your water.
    ⟨else⟩
      [GRP-0604] khan: (very quietly, pushing her own glass across) Drink that. All of it, you sorry little German. And whoever sold it to you, may their teeth rot in their head.
      [=GRP-0604b] You drink her water.
  [=GRP-0606] CHOICE: Take your tray somewhere else.
    ⟨stress +3⟩
    [GRP-0607] You eat by the window with your back to them. Then Caviar comes over, puts a yogurt down next to your tray and goes back without a word.
⟨if: Man O’ War’s bond is under 25, half the time · standing −2⟩
  [GRP-0610] By lunch, a girl you’ve never spoken to asks how your head is. Man O’ War tells everybody everything.

## luft.group.quiet · QUIET HOURS
⟨plays: at the start of a turn during the Program when your stress is Breaking (80+). 50% chance, at most every 16 turns, if Khan’s bond is 30+, Khan hasn’t left, and at least one of Flora, Flight or Caviar is close enough (bond 25+) to come. Flora only through 2003, Caviar through 2004.⟩

[=GRP-0619] TITLE: QUIET HOURS
[=GRP-0619b] SUB: Room 214
[=GRP-0621] Somebody has taped a sign to the door of Room 214 in Khan’s enormous handwriting: QUIET HOURS. BY ORDER OF THE GODDESSES.
[GRP-0622] Inside, somebody’s wrapped a towel round the radiator pipe where it knocks.
⟨if: Flora is close⟩
  [GRP-0624] Flora’s sitting on the end of your bed with a thermos of chamomile and a jar of moss.
  [GRP-0625] flora: It doesn’t smell of anything. I checked. I thought you’d like something green.
⟨if: Flight is close⟩
  ⟨if: she made you the headset⟩
    [GRP-0628] Flight’s on the floor fitting new foam into the headset she made you. She says it was due a service anyway.
  ⟨else⟩
    [=GRP-0629] Flight is on the floor fixing a rubber strip round your door frame so it shuts without a click. She says she was bored.
⟨if: Caviar is close⟩
  [GRP-0631] Caviar’s brought Tim Tams her mum posted from Victoria, and apologizes every time the wrapper crinkles.
[GRP-0633] Khan isn’t in the room. She’s out in the corridor with her back against the door, shushing anybody who comes past.
[NEW] khan: (through the door, low, which carries anyway) Nobody’s going to ask you anything, my gloomy one. That’s the rule tonight. I swore it at the shelf and fasted on it, so it holds. No thank-yous either. We’re going to sit here and be boring at you until you feel better.
[NEW] khan: Shhh! Yes, you. I know it’s your corridor too. Walk on your toes, or I’ll pray them broken.
[=GRP-0634] Nobody asks what’s wrong.
[=GRP-0635] PROMPT: What do you do?
  [=GRP-0636] CHOICE: Let them stay.
    ⟨needs self-worth 30 · stress −18, self-worth +2, bond +3 with Khan and everyone who came⟩
    [=GRP-0636b] LOCK: They’re only being nice. Send them home.
    [GRP-0638] You lie down. Somebody puts a blanket over you. You sleep for eleven hours, and for once Khan doesn’t play the drum at five.
  [=GRP-0639] CHOICE: Lie down with your face to the wall and say nothing.
    ⟨stress −12⟩
    [GRP-0640] Nobody leaves. You don’t turn round. Some time after midnight you fall asleep, with somebody’s hand on the blanket over your ankle.
  [=GRP-0641] CHOICE: Tell them to go.
    ⟨stress −5⟩
    [=GRP-0642] Nobody argues. It takes a while to gather everything up.
    [GRP-0642b] Khan doesn’t go. You hear her out there till two in the morning, shushing the whole building.
⟨Khan–Flight +3, Khan–Caviar +3 · stamps the turn for the diary⟩

## luft.group.mow.flight · LAST MONTH’S THING
⟨plays: queued four turns after NEW THING, if Man O’ War took up Flight, through 2004. Ends with Man O’ War–Flight −8 and sets mowFlightDropped.⟩
[=GRP-0652] TITLE: LAST MONTH’S THING
[=GRP-0652b] SUB: Agnes Flight’s room
[=GRP-0654] For three weeks Man O’ War went everywhere in Flight’s goggles. Flight built her a glider of her own and painted it red, white and blue.
[GRP-0655] Then Man O’ War discovered bouldering, climbing short walls with no ropes, and that was that.
[GRP-0656] The red, white and blue glider’s on top of Flight’s wardrobe now. Flight’s soldering, and doesn’t look up when you come in.
[GRP-0657] flight: She said she’d come Thursday. It’s Saturday. I did fifty stars on Wednesday night, because her flag has fifty. With a toothpick.
⟨if: you warned her⟩
  [=GRP-0659] flight: You told me. I know you told me. Don’t say it.
⟨else⟩
  [=GRP-0660] flight: It’s fine. I knew what she was like. Everybody knows.
[=GRP-0661] PROMPT: Flight keeps soldering.
  [=GRP-0662] CHOICE: Go and find Man O’ War.
    ⟨check: CHA 340⟩
    ⟨pass · Man O’ War–Flight +5, bond Flight +5⟩
      [GRP-0664] You find her at the climbing gym by the station, halfway up a wall, chalk up to her elbows.
      [GRP-0665] manowar: Oh, shit. THURSDAY. Okay, okay, I’m a bitch. I’ll come. I’ll come!
      ⟨if: hyperacusis (new gate, text only)⟩
        [NEW] It goes round the gym’s concrete twice, and you screw your eyes shut till it’s gone.
      [GRP-0666] She comes on Monday. It’s one afternoon, and she spends half of it on her keitai, but the red, white and blue glider flies.
    ⟨fail · bond Flight +3, Man O’ War’s boredom +1⟩
      [=GRP-0669] manowar: Babe. I’m not her mom.
      [=GRP-0669b] She goes back up the wall.
  [=GRP-0670] CHOICE: Sit down and hand her the next wire.
    ⟨kind · bond Flight +6⟩
    [GRP-0671] At midnight she gets the glider down off the wardrobe. You strip it for parts together, and by one she’s talking about her own plane again.
  [=GRP-0672] CHOICE: “She does it to everyone.”
    ⟨bond Flight +3⟩
    [=GRP-0673] flight: I know. That’s the stupid part.
    [=GRP-0673b] flight: I knew, and I still painted it.

## luft.group.agnes · THE AGNES TABLE
⟨plays: in the evening, when you drop by Flora’s room. Once, 60% chance, if you’ve met Khan and Flight, through 2003, and Flora’s bond is 20+.⟩
[=GRP-0682] TITLE: THE AGNES TABLE
[=GRP-0682b] SUB: Flora’s room
[GRP-0684] Once a month Flora has her sister and Khan round to the low table in her room. Tonight she’s laid a fourth place.
[GRP-0685] flora: Honorary Agnes! Sit, sit, sweetheart. Mind the vase.
[GRP-0686] Khan made buuz in the dorm kitchen, Mongolian dumplings full of mutton and onion, and set the smoke alarm off twice. Flight’s sent a konbini cake. Flora’s filled the table with flowers, so there’s nowhere to put either.
⟨if: Khan and Flight aren’t speaking (−20 or lower)⟩
  [GRP-0688] Flight dropped the cake at the door and went back upstairs. Khan eats Flight’s buuz as well as her own and doesn’t say her name once. Flora leaves the cake in its box.
⟨else, if: they’re close (20+)⟩
  [GRP-0690] Khan and Flight bicker through the whole meal, mostly about whether a dumpling counts as a pressure vessel, and neither means a word of it. Flora catches your eye and smiles.
  [NEW] flight: It IS a pressure vessel. The broth’s sealed in, it heats, it squirts. That’s physics.
  [NEW] khan: Don’t you call my grandmother’s dumpling a vessel!
⟨else⟩
  [=GRP-0692] Khan and Flight get through a whole meal without a fight. It’s close twice. Both times Flora puts more food on the plate of whoever was about to start.
[=GRP-0694] flora: Now. Eureka. Tell us one thing about you. Just one.
⟨choice, no prompt⟩
  [=GRP-0696] CHOICE: Tell them about Ibaraki.
    ⟨bond Flora +3, Khan +2⟩
    [GRP-0697] You tell them about your grandfather, who answers the phone with one word, “Yes,” and holds it out to your grandmother every single time, even when it’s for him.
    [GRP-0697b] khan: I KNEW there was a soft center in there! Like a buuz!
    ⟨if: hyperacusis (new gate, text only)⟩
      [NEW] The “KNEW” goes straight through your back teeth.
    [NEW] player: Don’t make it weird.
  [=GRP-0698] CHOICE: Tell them about Bavaria.
    ⟨bond Flight +3, INT +2⟩
    [GRP-0699] You tell them about the Institute, the house’s school in Bavaria, at half past four in the morning: two bells, then two hundred pairs of steel-soled boots on stone.
    [=GRP-0699b] Nobody says anything for a while. Then Flight asks how thick the stone was.
    [NEW] khan: Flight..!
    [NEW] flight: What? It matters! It changes the whole sound!
  [=GRP-0700] CHOICE: Pass.
    ⟨rivalry Khan +2⟩
    [GRP-0701] khan: Coward! You know where cowards go when they die? Somewhere cold, where crows eat their eyes. Forever!
    [GRP-0701b] flora: Leave her be, Khan.
    [GRP-0701c] Khan does, for very nearly a minute. Then she starts guessing out loud, each guess worse than the last, until Flora throws a cushion at her.
⟨Khan–Flight +3, Flora–Khan +2, Flora–Flight +2⟩

## castLife · what the cast did with their own turns
⟨plays: not a scene. When two of the cast spend a turn together, one of these shows in the recap. {a} is the one whose turn it was, {b} the one she saw. Lines with a condition only show when it holds.⟩

### Khan sees…
⟨when Khan–Flight is 10 or less⟩
[=GRP-0712] LINE: {a} and {b} argued in the corridor about the goddesses for most of an hour.
[GRP-0713] LINE: {a} fasted three days for {b}’s new glider. {b} says it flew worse afterwards.
⟨when Khan–Flight is 20+⟩
[=GRP-0714] LINE: {a} and {b} ate together and only argued twice.
⟨when Khan–Flight is −20 or less⟩
[=GRP-0715] LINE: {a} walked past {b} in the corridor without saying anything. Nobody had seen {a} do that before.
[=GRP-0717] LINE: {b} made {a} eat a proper dinner.
[=GRP-0717b] LINE: {a} prayed in the greenhouse while {b} watered. {b} asked her to keep it down, and she did.
⟨when Khan–Caviar is 15+⟩
[=GRP-0719] LINE: {a} tried to make {b} angry. {b} gave her half a sandwich.
[GRP-0720] LINE: {a} told {b} what happens to heathens after they die, in detail, until {b} hid in the library stacks.
[=GRP-0722] LINE: {a} and {b} had a shouting match in the cafeteria. Both of them enjoyed it.
[=GRP-0723] LINE: {a} prayed at {b} across the training track. {b} kept running.

### Flight sees…
[=GRP-0727] LINE: {a} let {b} bless a wing spar, under protest.
⟨when Khan–Flight is −20 or less⟩
[=GRP-0728] LINE: {a} hasn’t answered {b}’s mail all week.
[=GRP-0730] LINE: {b} brought {a} too many flowers again.
[=GRP-0730b] LINE: {a} fixed the greenhouse sprinkler for {b} and complained about the plumbing the whole time.
[=GRP-0731] LINE: {a} explained lift to {b}. {b} asked good questions.

### Flora sees…
[=GRP-0734] LINE: {a} fixed {b}’s collar and picked a leaf out of her hair.
[=GRP-0734b] LINE: {a} sat up with {b} until {b} stopped praying and fell asleep.
[=GRP-0735] LINE: {a} carried a tray up to {b}’s workshop and stayed until she’d eaten it.
[=GRP-0736] LINE: {a} taught {b} how to take cuttings.

### Caviar sees…
[=GRP-0739] LINE: {a} talked all through dinner in their room, and {b} listened.
[=GRP-0739b] LINE: {b} walked {a} past the photographers in the lobby. Nobody took a picture.
[GRP-0741] LINE: {b} dragged {a} to a new café. {a} kept her hat on the whole time so nobody would recognize her.
⟨when Caviar–Man O’ War is 5 or less⟩
[=GRP-0742] LINE: {a} hid in the library to get away from {b}.
[=GRP-0744] LINE: {b} gave {a} a pot of violets for her windowsill.

### König sees…
[=GRP-0747] LINE: {a} walked {b} back from the lobby payphone.
[GRP-0747b] LINE: {a} played {b} at chess with her queen off the board on purpose. {b} lost anyway, and apologized.
[=GRP-0749] LINE: {a} and {b} trained on the same track without speaking. Neither would leave first.
⟨when König–Man O’ War is 15+⟩
[=GRP-0750] LINE: {b} talked at {a} for an hour. {a} said four words, and {b} has been quoting them since.
[=GRP-0752] LINE: {a} watched {b} fly a glider across the quad and said “Good,” once.

### Man O’ War sees…
[=GRP-0755] LINE: {a} tried to get {b} onto a magazine cover. {b} said no again.
[=GRP-0755b] LINE: {a} took {b} shopping in Shibuya. {b} came back wearing the disguise {a} bought her.
⟨while Man O’ War hasn’t dropped Flight⟩
[=GRP-0757] LINE: {a} spent the afternoon in {b}’s workshop. {b} has started leaving the door open.
⟨after she dropped Flight⟩
[=GRP-0758] LINE: {a} walked past {b}’s workshop without looking in.
[=GRP-0760] LINE: {a} challenged {b} to a lap of the practice track. {b} won by four lengths.
[=GRP-0760b] LINE: {a} talked about {b} all through lunch.
[=GRP-0761] LINE: {a} and {b} out-shouted each other in the cafeteria until a teacher came.
[=GRP-0762] LINE: {b} gave {a} a flower for her hair. {a} wore it for a day.

## diary · Lüft’s diary for the big group moments
⟨plays: written at the end of the turn the scene happened. The COUSINS entry follows the side you took.⟩

### grp.cousins
[GRP-0775] DIARY: Took Flight’s side against Khan. Khan called me a traitor and looked pleased about it. I don’t understand that family. I kind of want to.
[=GRP-0776] DIARY: Took Khan’s side. Flight sent me four mails about it. The last one said nvm.
[GRP-0777] DIARY: Got Khan and Flight to stop shouting for one whole evening. Khan called me a diplomat. I’m writing that down.
[GRP-0778] DIARY: Lied to Flight about Khan so I could watch them fight. It worked. I felt better for an hour. Then I didn’t.
[GRP-0779] DIARY: Khan and Flight had a fight right in front of me, and I just stood there holding a piece of plane.

### grp.quiet (one of two, at random)
[GRP-0785] DIARY: There was a sign on my door in Khan’s handwriting, and she sat outside it all night shushing people. I don’t know what you do with people who are kind on purpose. I really don’t.
[GRP-0786] DIARY: They came and made the room quiet and nobody asked me anything, and I didn’t thank a single one of them. I’ll try tomorrow.

### grp.festival
[GRP-0792] DIARY: Six drums in Fuchū, each one the size of a car, and Khan sang at every single one. My ears are still going. I’d go again. Not telling her that.
