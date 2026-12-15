# INT · js/content/paths/eureka_luft/depth/interior.js · Lüft's interior (hollow wins, breakdowns, sleepless nights, drinking, quitting, relapse, compliments, the diary, the inner voice)

## Notes for the author
- No scenes cut, no mechanics changed. A handful of lines added ([NEW]), mostly so Lüft talks back (THE RAIL, SMILE, FOUND, the clinic, the bar napkin) and so Khan, Flora, the Director and Lüft at the Danshukai get a real speech where the scene has feeling.
- Hollow wins can happen deaf or adapted, so THE STAND and THE RAIL no longer say "you can hear every one of them". Khan now drops her voice once she reaches you, because she knows your ears.
- Nobody knows about the drinking unless the scene earns it. LIGHTS OFF had Khan stand in the doorway "a long time" (reads as suspicion, and the engine rolls who notices afterwards anyway), so now she just tiptoes in and says goodnight. The diary line "Khan noticed and didn't say anything" (d.dry.early.khan) had no knowledge flag behind it, so now she thinks your shaking hands mean you're cold. Hisame in SHAKING no longer flatly "knows"; if she's worked it out, she doesn't say.
- Horses are myth: the "tack shop" (horse gear) is gone, the spurs are just bought "in Fuchū" (STO-1 has a pawnshop), "weighing room" (jockeys) is the changing rooms, "missed the break" is "missed the start". Furlongs are meters now (splits are per 200 meters, glossed once).
- Glosses added: the beer machine behind Dorm B, splits, the tolerance curve and pink noise, the mixed zone, danshukai ("like AA, except everybody uses their real name", which is true of real danshukai), konbini, Mutter, Ritterin, Haltung, irasshaimase, onigiri, furikake, Sōseki, the 108 bells. In the diary the glosses are hers, the way a German girl would jot down what a Japanese word means.
- The diary is a teenager's diary now: run-on, blunt, a bit funny, and most entries end flat or guilty. I took out the counted gags ("thirty-one times. I counted.", "eleven times. Twelve.") and the literary lines ("Tired in a place sleep doesn't get to", "I just stopped answering the door"). The plain, blunt originals that already sounded like her are kept.
- The inner voice: most lines kept, since they already match PRO's voice (cold, the house's orders in her own voice, sarcastic). Changed ones say more plainly what they mean ("She asked the codex once" is now asked it to bend, then let it), or didn't stand alone ("She'll pack the box again" can play before THE BOX has happened; "Loud girls leave. Ask Flora." didn't make sense). "Haltung" is glossed inside its line. New echo: "A vacancy with legs", from the Director's line in the prologue.
- Format: in the DIARY section `DIARY:` is only a label, and in the VOICE section `voice:` is only the speaker label. The code string is the text after it. "Accept the compliment." is kept word for word in all five PRAISE scenes, because it's the same locked choice each time and players learn to spot it.
- Small invented details, strike any you don't like: winter pansies in the Director's flowerbed (December); Khan's grandmother's goat Bat-Erdene, who ate a tent flap; the danshukai man's wife saving Lüft a chair; Lüft's danshukai speech naming the sake under the sink (from the prologue).
- Continuity: the drinking lines say she started "the summer before I came here" (Ibaraki, 2001), so they work in any year. Flora is out of the Together-stage diary lines, because Together needs year 3 (2004) and she's gone by then.
- American spelling throughout (gray, favorite, realize, meters, practicing, apologizing, vacation, extension cords), and Fuchu is Fuchū.

### Reviewer
- PST-2 (PST-1046) has Lüft surprised, after the Program, the first time a first-year calls her senpai, but SENPAI here can already have one do it during the Program. Keep both, or soften one.

### Fix pass
- I cut most of the similes and metaphors in the mood scenes (the bus stop, the coat on a hook, the funeral thank-you, the maracas, the mime show, the room shrinking, the radiator backing off, the hum that "can't get at you"). Those lines now say what Lüft feels or does ("you feel nothing at all", "that scares you more than the shaking did"). Two are left, both about noise: the shower water on the tiles, and the cicadas sounding like a dentist's drill.
- THE STAND: the stranger crying into a towel with your name on it was a staged bit, so the scene now opens plainly: "The whole stand is on its feet for you."
- THE RAIL: Khan's "the legs came to the party and you stayed home in bed" is now "You don't feel a thing, do you, my gloomy one?", so Lüft's "I'm fine. I won." answers her directly. Check that it still sounds like Khan.
- Diary: I took out the simile jokes (the chicken in a fistfight, "like it's my favorite song", "from him that's a parade") and kept her blunt lines. "My legs showed up. I didn't." is now "I don't even remember most of the race." The free-hail entry now says the line on her silks is teal, to match your edit.
- DANSHUKAI is your scene, so I only cut the nod simile there ("the way you'd nod at somebody who got caught in the same rain"). Nothing else in it changed.

### Round three
- Khan: in THE RAIL she fasted three days for the race; in FOUND she swears on her blood (bond 40+) or offers the goddesses a finger (otherwise); in THE BAD NIGHT the goat Bat-Erdene gets his throat cut for the spring offering while she holds the bowl. Strike that one if it's too much for a 3 a.m. whisper.
- Diary: Khan fasted all December for the year review, cheers the typhoon as the goddesses drowning the heathens in Shinjuku, and has a fresh bandage on her hand at the hospital.
- The six compliment LOCK lines stay in Lüft's voice (hidden Self-worth). The only feature-line change is "...No." to "…No." in THE CURVE. DANSHUKAI has no Khan and no feature lines, so it's untouched.

## luft.inner.hollow.stand · THE STAND
⟨plays: after a race you won while your self-worth is under 30, so the win doesn't land (a "hollow win"). One of five hollow-win scenes; each can come back after 4 turns.⟩

[=INT-0052] TITLE: THE STAND
[INT-0054] The whole stand is on its feet for you.
[INT-0055] You wait for it to hit you.
[INT-0057] It doesn’t. You stand in the winner’s circle with thirty thousand people yelling your name, and you feel nothing at all.
⟨choice, no prompt⟩
  [=INT-0059] CHOICE: Raise a hand to them anyway.
    [INT-0060] They roar louder, and it feels like lying to them, so you put it back down.
  [INT-0061] CHOICE: Stare at the board until it says your name.
    [INT-0062] It says your name. It keeps saying it, in big orange lights, until the photographer gives up on you.

## luft.inner.hollow.luck · LUCK
⟨plays: after a hollow win (see THE STAND).⟩
[=INT-0070] TITLE: LUCK
[INT-0072] You pull up past the post, and before you can feel anything, the voice starts.
[=INT-0073] voice: Luck.
[INT-0074] voice: The favorite missed the start. Two of them tripped on the turn, and you happened to be behind them. Congratulations.
[INT-0075] You go back through the race looking for one part you did yourself. You find a few, the gap on the rail, the last 200 meters, but none of it feels like proof.
⟨choice, no prompt⟩
  [=INT-0077] CHOICE: Agree with it. It’s easier.
    [INT-0078] It goes quiet. You don’t feel any better.
  [=INT-0079] CHOICE: Say your splits out loud, every one. ⟨check: INT 300⟩
    ⟨pass · self-worth +2⟩
    [INT-0080] Twelve-four, eleven-nine, eleven-six, eleven-eight, your time for every 200 meters, out loud. Those were your legs, and nobody tripped for those. The voice shuts up.
    ⟨fail · stress +3⟩
    [INT-0081] You lose track around the 600. The voice doesn’t.

## luft.inner.hollow.photo · SMILE
⟨plays: after a hollow win, in Japan.⟩

[=INT-0089] TITLE: SMILE
[INT-0091] reporter: Lüft-san! Over here! A smile, please, just one!
[INT-0092] You do something with your face. You’re not totally sure what.
⟨if: hyperacusis⟩
  [INT-0093] !! His shutter goes off a dozen times a foot from your face.
[INT-0094] reporter: Ah… maybe a bigger one?
[NEW] player: That was the big one.
[INT-0095] You try anyway. Whatever comes out, he lowers the camera and thanks you very politely. He looks a bit sorry for you.
[INT-0096] Next morning the paper runs the girl who came second instead. She’s crying so hard her nose is running, and she still looks happier than you did.

## luft.inner.hollow.khan · THE RAIL
⟨plays: after a hollow win, when Khan is around and hasn't left you.⟩

[=INT-0103] TITLE: THE RAIL
[INT-0105] khan: (vaulting the rail) Eureka! You magnificent little wretch! Did you see them? The whole stand, on its feet, for you! I fasted three days for this race, and look!
[INT-0106] Halfway across the dirt she remembers your ears, and the rest comes out at what she thinks is a whisper.
[INT-0107] She hugs you hard enough to lift your boots off the ground, and you just hang there and wait for her to put you down.
⟨if: Khan bond 40+, or romance stage 2+⟩
  [INT-0109] khan: (stepping back, quietly) Hm…? Ah. You don’t feel a thing, do you, my gloomy one? The whole stand screaming for you, and nothing.
  [NEW] player: I’m fine. I won.
  [INT-0110] She doesn’t argue. She keeps a hand on your arm all the way to the changing rooms and talks about the girl in position 4 the whole way, so you don’t have to.
  ⟨bond Khan +3⟩
⟨else⟩
  [INT-0113] khan: Say something! Gloat! I’ll even let you insult my mother, just this once!
  [=INT-0114] player: I won.
  [INT-0115] khan: Goddesses, say it like you mean it! You won, you ungrateful little lump, act like it!
  [NEW] player: Can we go? I want to sit down.

## luft.inner.hollow.drawer · THE ROSETTE
⟨plays: after a hollow win.⟩

[=INT-0124] TITLE: THE ROSETTE
[=INT-0126] That night you put the winner’s rosette on your desk. After a while you turn it to face the wall.
[INT-0127] Then you put it in the drawer, under your socks.
⟨if: Khan bond 30+ and you share a roof⟩
  [INT-0129] In the morning it’s back on the desk, facing the room, with a mandarin next to it, and Khan’s at her shelf praying like nothing happened.
  [NEW] khan: Don’t look at me. The goddesses put it there. They were very upset about the socks.
  [NEW] player: Dude. You went through my drawer?
  [NEW] khan: Lovingly! You bled for that, you stubborn little mole. It stays out, or I’ll pin it to your pillow.
  [INT-0130] You don’t put it away again. She’d only dig it out, and some small, stupid part of you likes that somebody thinks it should be out.
⟨else⟩
  [INT-0133] It stays in the drawer, under the socks.

## luft.inner.break.shower · THE SHOWER
⟨plays: at the start of a turn when your stress is Breaking (80+) and you've had no breakdown or sleepless night in the last 3 turns. In the dorm or at the house. 40% chance; can come back after 8 turns.⟩

[=INT-0145] TITLE: THE SHOWER
[=INT-0145b] SUB: Eleven at night
[INT-0147] You go down to the showers at eleven, because at eleven they’re empty.
⟨if: hyperacusis⟩
  [=INT-0148] !! The water hits the tiles like gravel on a tin roof.
[INT-0149] You turn it down. Then off. Then you sit down on the floor of the stall with your knees under your chin, wet and freezing, and when you try to stand up, you can’t. You’re not even crying. You just sit there.
[=INT-0151] At midnight someone tries the door and goes away.
[INT-0152] At one you finally manage to stand, and you go back up the hall with your teeth chattering and your T-shirt on inside out.

## luft.inner.break.floor · TILE
⟨plays: stress Breaking, no breakdown or sleepless night in 3 turns. 40% chance.⟩

[=INT-0160] TITLE: TILE
[=INT-0160b] SUB: Three in the morning
[INT-0162] You come to on the bathroom floor with your cheek flat on the tile. You don’t remember lying down.
[INT-0163] The tile’s cold against your face, and that helps a little, so you stay.
[INT-0164] You count the grout lines. At forty-one you stop, fast, because forty-one is the stairs.
⟨choice, no prompt⟩
  [=INT-0166] CHOICE: Get up and go back to bed.
    [INT-0167] You get up slowly, knees first, then hands, then the sink. You don’t sleep, but the bed’s warm.
  [=INT-0168] CHOICE: Stay down until it’s light.
    [INT-0169] The window goes gray, then white. Somebody upstairs flushes and you feel it right up your spine. Then you get up, because people will want the bathroom.

## luft.inner.break.class · ABSENT
⟨plays: stress Breaking, no breakdown or sleepless night in 3 turns, during the Program. 40% chance.⟩

[=INT-0177] TITLE: ABSENT
[=INT-0177b] SUB: Second period
[=INT-0179] You get as far as the classroom door.
[INT-0180] Behind it are thirty girls talking at once and the clock over the blackboard, louder than all of them, and your hand stays on the handle until the bell goes and the corridor’s empty.
[INT-0182] You spend second period on a bench behind the gym, watching a crow pick at somebody’s leftover bento, and you don’t think about anything at all.
[=INT-0183] LOG: Skipped class.

## luft.inner.break.pillow · INTO THE PILLOW
⟨plays: stress Breaking, no breakdown or sleepless night in 3 turns. 40% chance.⟩

[=INT-0190] TITLE: INTO THE PILLOW
⟨if: you share a roof with Khan⟩
  [INT-0192] For once Khan’s out, and the room’s all yours.
[INT-0193] You shove your face into the pillow and scream until you run out of breath.
⟨if: hyperacusis⟩
  [=INT-0194] It comes out as almost nothing, feathers and cotton. You can hear the moth on the window better than you can hear yourself.
⟨else⟩
  [INT-0195] You can’t hear it at all. You feel it scrape your throat instead.
[INT-0196] So you do it again.
[INT-0197] Afterwards your throat’s raw and your head is quieter than it’s been all week.

## luft.inner.break.khan · FOUND
⟨plays: stress Breaking, no breakdown or sleepless night in 3 turns, while Khan sleeps in Room 214. 40% chance.⟩

[=INT-0205] TITLE: FOUND
[=INT-0205b] SUB: Room 214
[INT-0207] Khan comes in from the bath singing, towel on her head, and stops dead in the doorway.
[INT-0208] You’re on the floor between the beds with your arms over your head. You don’t know how long you’ve been down there, long enough that your feet have gone to sleep.
⟨if: hyperacusis⟩
  [=INT-0209] !! The radiator knocks against the wall behind your head.
[=INT-0210] khan: Oh.
[INT-0211] She shuts the door so slowly the latch doesn’t click, which you didn’t know she could do, and sits on the floor across from you, not touching.
⟨if: Khan bond 40+⟩
  [INT-0213] khan: My poor prickly duchess, listen to me. I’m going to hum, very low, the dawn prayer, the boring one. If it hurts, put your hand up and I’ll stop. I swear it on all three of them.
  [INT-0214] She hums it so quietly you can barely hear it, and after a while your breathing slows down.
  [NEW] player: …Don’t stop.
  ⟨bond Khan +4, stress −12⟩
⟨else⟩
  [INT-0217] khan: I don’t know what to do with you, you impossible creature. Nobody ever wrote a prayer for this! If the goddesses want a finger for you, they can have one. I’m sitting right here, and you can hate me for it later.
  [INT-0218] She sits there for almost two hours without saying a word, her hair dripping on the floor, until you take your arms off your head.
  ⟨bond Khan +3, stress −8⟩

## luft.inner.awake.pipes · YOU LIE AWAKE
⟨plays: at the start of a turn when your stress is Strained (60+) and you've had no breakdown or sleepless night in 3 turns. Not if you're deaf. 30% chance; can come back after 10 turns.⟩

[=INT-0230] TITLE: YOU LIE AWAKE
[=INT-0230b] SUB: 02:40
[INT-0232] Awake again, and nothing to do at night but listen.
⟨if: you share a roof with Khan⟩
  [INT-0233] The radiator, the pipes in the wall, a moped going up the road, Khan breathing through her mouth, your own pulse thudding into the pillow.
⟨else⟩
  [INT-0234] The pipes in the wall, a moped going up the road, a fridge somewhere downstairs, your own pulse thudding into the pillow.
[INT-0235] You try naming them one by one so you can stop listening. It doesn’t work.
⟨choice, no prompt⟩
  [=INT-0237] CHOICE: Get up and walk the corridor.
    [INT-0238] The corridor’s green from the exit sign. You walk it end to end in your socks until the floor stops tilting.
  [=INT-0239] CHOICE: Lie still and wait.
    [INT-0240] The window goes gray at five. You slept maybe twenty minutes, somewhere around four, and it doesn’t count.
  [INT-0241] CHOICE: Think about the beer machine behind Dormitory B. ⟨only at Craving or worse, in the dorm⟩
    [INT-0242] You think about it, the cold can, the clunk, until your mouth waters and you have to get up and drink from the tap instead.
  [=INT-0243] CHOICE: Think about the bottle in your boot. ⟨only at Craving or worse, outside the dorm⟩
    [INT-0244] You think about it, the cap coming off, the smell, until you’re sitting on your hands to keep them in bed.

## luft.inner.awake.stain · THE CEILING
⟨plays: stress Strained, no breakdown or sleepless night in 3 turns, in the dorm. 30% chance.⟩

[=INT-0252] TITLE: THE CEILING
[=INT-0252b] SUB: Three in the morning
[INT-0254] There’s a water stain on the ceiling over your bed. You’ve been staring at it since one.
[INT-0255] Training’s at six. You work out how much sleep that leaves, then work it out again, and it’s less every time.
[INT-0256] voice: At home the bells go at half past four. You used to be up before them. Soft.

## luft.inner.awake.list · THE LIST
⟨plays: stress Strained, no breakdown or sleepless night in 3 turns. 30% chance.⟩

[=INT-0264] TITLE: THE LIST
[=INT-0266] You can’t sleep, so you make a list in the dark of everything you have to do this week.
[=INT-0267] It gets longer every time you go through it. By three it has things on it like “be someone else”.
⟨if: Khan bond 30+, you share a roof, and she hasn't left⟩
  [INT-0269] khan: (from the other bed, mostly asleep) Stop thinking so loud…
  [=INT-0270] player: You can’t hear me thinking.
  [INT-0271] khan: The goddesses can, and they’re complaining, at three in the morning! Go to sleep, you noisy little brain..!
  [INT-0272] You do, eventually, somewhere in the middle of her snoring.

## luft.inner.drink.machine.hum · BEHIND DORMITORY B
⟨plays: when you drink at the machine in the evening, in the dorm, while your drinking is below Dependent. The engine pours the drink and rolls who notices afterwards.⟩

[=INT-0288] TITLE: BEHIND DORMITORY B
[INT-0290] The beer machine behind Dormitory B hums on the same note as the fridge in your grandmother’s kitchen, the one you sat beside all that summer.
[INT-0291] The first mouthful’s cold enough to hurt your teeth. By the second, you’ve stopped noticing the hum.
[INT-0292] You sit on the step with your back against the warm side of the machine, and for twenty minutes nothing is too loud.
[INT-0293] You buy one more for the walk back, so it lasts till you’re asleep.

## luft.inner.drink.machine.shaking · BEHIND DORMITORY B
⟨plays: drinking at the machine, in the dorm, while you're in withdrawal.⟩

[=INT-0299] TITLE: BEHIND DORMITORY B
[INT-0301] Your hands shake so badly you drop the first coin. It rolls under the machine, and you get down on your knees on the wet concrete to fish it out.
[=INT-0302] The can drops. You can’t get the tab open.
[INT-0304] Then you can. Halfway down the can your hands go still, all at once.
[INT-0305] You hold them up in the light from the machine. They went still way too fast, and that scares you more than the shaking did.

## luft.inner.drink.machine.worn · BEHIND DORMITORY B
⟨plays: drinking at the machine, in the dorm, at Dependent or worse.⟩

[=INT-0312] TITLE: BEHIND DORMITORY B
[INT-0314] Third time down the back stairs in your socks since Sunday, and it’s Wednesday.
[INT-0315] The beer button’s worn paler than the others, and a good chunk of that is your thumb.
[INT-0316] After a couple of cans you can’t hear much of anything. You don’t go back upstairs until the sky’s going gray over the track.

## luft.inner.drink.room.mug · LIGHTS OFF
⟨plays: drinking in your room, below Dependent.⟩

[=INT-0322] TITLE: LIGHTS OFF
[INT-0324] The bottle’s in one of your boots at the back of the wardrobe, wrapped in an old training top so it doesn’t clink.
⟨if: Khan sleeps in Room 214⟩
  [INT-0325] Khan’s up on the roof praying. She’ll be gone forty minutes at least.
⟨if: in the dorm, with hyperacusis⟩
  [INT-0326] Three fingers in the toothbrush mug. The radiator stops knocking, or you stop hearing it, and honestly you don’t care which.
⟨else⟩
  [INT-0327] Three fingers in the toothbrush mug. After the second, everything goes a little blurry, and you feel better than you have all day.
⟨if: Khan sleeps in Room 214⟩
  [INT-0328] When she gets back you’re in bed with your face to the wall and the mug rinsed. She tiptoes, badly, and whispers goodnight to the goddesses, then to you.

## luft.inner.drink.room.floor · LIGHTS OFF
⟨plays: drinking in your room, at Dependent or worse.⟩

[=INT-0334] TITLE: LIGHTS OFF
[INT-0336] You don’t bother with the mug anymore.
[INT-0337] You sit on the floor against the bed frame and drink straight from the bottle until you can’t feel much of anything.
[=INT-0338] voice: There. Isn’t that better?
[INT-0339] It goes quiet after that. Everything does, even the voice.

## luft.inner.drink.room.morning · LIGHTS OFF
⟨plays: drinking in your room while in withdrawal.⟩

[=INT-0345] TITLE: LIGHTS OFF
[INT-0347] This morning you swore you were done. You swear that most mornings.
[INT-0348] The bottle’s still in your boot, where you hid it.
[INT-0349] The first swallow burns, the second stops the shaking, and an hour later you can’t remember why stopping mattered so much at breakfast.

## luft.inner.drink.bar.tv · THE BAR WITH NO NAME
⟨plays: drinking at the bar, in Japan.⟩

[=INT-0356] TITLE: THE BAR WITH NO NAME
[INT-0358] Six stools and no sign, down an alley in Fuchū you’d walk straight past if you didn’t know it was there.
[INT-0359] The bartender turns the TV down when you come in, without being asked. Sumo highlights, on mute.
[=INT-0360] bartender: The usual.
[INT-0361] He doesn’t say it like a question. You can’t remember when you started having a usual, and that scares you a little, and you drink it anyway.

## luft.inner.drink.bar.closing · THE BAR WITH NO NAME
⟨plays: drinking at the bar, in Japan, at Dependent or worse.⟩

[=INT-0367] TITLE: THE BAR WITH NO NAME
[INT-0369] You’re still on your stool at closing. The bartender turns the other five upside down on the bar one at a time, gently, because he figured out about your ears months ago.
[=INT-0370] He puts a glass of water in front of you and doesn’t pour the last one until you’ve finished it.
[=INT-0371] bartender: Train or taxi?
[=INT-0372] player: I live by the track.
[=INT-0373] bartender: Then walk. Slowly.
[INT-0374] Fuchū at two in the morning is as quiet as Tokyo gets, and tonight you can’t even hear that.

## luft.inner.drink.bar.napkin · THE BAR WITH NO NAME
⟨plays: drinking at the bar, in Japan, once you've won a graded race. standing −2.⟩

[=INT-0380] TITLE: THE BAR WITH NO NAME
[INT-0382] A girl at the end of the bar keeps looking over. Eventually she comes down with a napkin and a pen.
[INT-0383] stranger: Sorry! Are you Eureka Lüft? The racer? My dad’s got your picture up in his shop, right by the register!
[NEW] player: …Yeah. Hi.
[INT-0384] You sign the napkin. Your signature leans hard to the right and comes out twice its normal size.
[INT-0385] Tomorrow she’ll tell her dad she met you, and he’ll ask where, and then he’ll know where Eureka Lüft spends her nights.

## luft.inner.dry.first · SHAKING
⟨plays: once, at the start of the first turn you're in withdrawal while living at Tracen (the Program, or after hailing Tracen).⟩

[=INT-0396] TITLE: SHAKING
[=INT-0396b] SUB: Breakfast
[INT-0398] At breakfast your hands shake so much your chopsticks rattle against the bowl.
[INT-0399] You put them down. You pick them up again. They rattle.
[=INT-0400] PROMPT: Your hands won’t stop.
  [=INT-0401] CHOICE: Sit on one hand and eat with a spoon.
    [INT-0402] Nobody says anything. Half of Tracen comes to breakfast straight off a five o’clock session, shaking worse than you.
  [INT-0403] CHOICE: Tell Hisame you’re sick and go back to bed.
    [=INT-0404] She looks at your hands first, then your face.
    [INT-0404b] trainer: Water. A lot of it. Eat something, kid, even if it comes back up.
    [INT-0404c] If she’s worked it out, she doesn’t say, and you don’t ask.
  [=INT-0405] CHOICE: Go down to the machine. Just enough to stop the shaking.
    [INT-0406] It stops the shaking. It’s not even eight in the morning.

## luft.inner.dry.night · THE BAD NIGHT
⟨plays: in withdrawal, two or three turns without a drink. 60% chance; can come back after 10 turns.⟩
[=INT-0413] TITLE: THE BAD NIGHT
[=INT-0413b] SUB: One in the morning
[INT-0415] You wake at one, soaked through, and the sheets have gone cold under you.
⟨if: hyperacusis⟩
  [INT-0416] !! A moth keeps hitting the window over your bed.
  [INT-0416b] Then a fridge somewhere below, and your heart, going way too fast.
⟨else⟩
  [INT-0417] Your heart’s going way too fast. You can feel it in your teeth.
[INT-0418] One can would fix all of it. You think it again and again, very clearly.
⟨choice, no prompt⟩
  [=INT-0420] CHOICE: Ride it out. ⟨check: WIL 320⟩
    ⟨pass · WIL +6, alcohol −3, self-worth +1⟩
    [INT-0421] Two o’clock. Three. Five. Six, and the light’s gray, and you’re still in bed, and you didn’t go.
    ⟨fail · alcohol +8⟩
    ⟨if: in the dorm⟩
      [INT-0422] At half past three you’re on the back stairs in your socks with a fistful of coins.
    ⟨else⟩
      [=INT-0423] At half past three you’re on your knees at the wardrobe, digging the bottle out of your boot.
  [=INT-0424] CHOICE: Wake Khan. ⟨only if you share a roof · locked unless Khan bond 30+ or the pact⟩
    [INT-0425] khan: (bolt upright) What? Who? Is it the goddesses? Is it a fire?
    [INT-0425b] player: No. Just… talk to me. About anything. Quietly.
    [INT-0425c] She talks about her grandmother’s goats until six, in a whisper, every one by name.
    [NEW] khan: …and Bat-Erdene ate a whole tent flap and looked me in the eye while he chewed! A heathen goat! Grandmother cut his throat for the spring offering, and I held the bowl. Still awake? Good. Now, his mother…
  [=INT-0426] CHOICE: Go and get it.
    [INT-0427] The shaking stops on the second mouthful. You sit there till the sweat dries, then crawl back into bed, and you’re asleep before you’ve pulled the blanket up.

## luft.inner.dry.worst · THE WORST OF IT
⟨plays: at the worst of withdrawal (stage 3, or stage 2 after five dry turns). 50% chance; can come back after 6 turns.⟩
[=INT-0434] TITLE: THE WORST OF IT
⟨if: during the Program⟩
  [INT-0436] You can’t keep anything down. Your pen shakes too much to sign the training sheet, so Hisame signs it for you without a word.
⟨else⟩
  [INT-0437] You can’t keep anything down. Your hand shakes too much to sign for a parcel, so the delivery man signs it himself.
[INT-0438] Everything tastes of metal.
[INT-0439] In the afternoon there’s someone at the end of the corridor in a long gray coat. You blink, and it’s a fire extinguisher.
⟨choice, no prompt⟩
  [=INT-0441] CHOICE: Go to the clinic and tell the truth.
    [=INT-0442] nurse: When was your last drink?
    [NEW] player: …Sunday. No, Saturday. Saturday night.
    [INT-0442b] She writes it down, then a lot of other things, and gives you the bed by the window for the afternoon.
  [=INT-0443] CHOICE: Keep going. It has to end. ⟨check: WIL 360⟩
    ⟨pass · WIL +6, alcohol −4⟩
    [INT-0444] It does end, slowly. By night you can hold a cup without spilling it.
    ⟨fail · alcohol +10⟩
    [INT-0445] It ends the way it always ends, with a can, standing up.

## luft.inner.danshu · DANSHUKAI
⟨plays: once, 35% chance at the start of a turn, when you're two or more turns dry with your drinking at 50+, in Japan.⟩
[=INT-0452] TITLE: DANSHUKAI
[INT-0452b] SUB: A community hall in Fuchū · Tuesday, 7 p.m.
[INT-0454] On the noticeboard at the konbini, the all-night convenience store, between a lost cat and a karate class, there’s a photocopied flyer: DANSHUKAI · FUCHŪ BRANCH · TUESDAYS 19:00 · FAMILIES WELCOME.
[INT-0455] Danshu means cutting off the drink. A danshukai is a group for quitting, like AA, except everybody uses their real name. Somebody’s torn one phone-number tab off the bottom. Just one.
[=INT-0456] PROMPT: Tuesday.
  [=INT-0457] CHOICE: Go.
    [INT-0458] The hall smells of floor wax. Twelve men and two women on folding chairs, and an urn of barley tea by the door.
    [INT-0459] A man stands up, gives his full name and his company, and talks for ten minutes about the night he drove into a rice paddy. His wife sits beside him holding his coat.
    [INT-0460] The rule is you only talk about yourself. Nobody gives advice.
    [INT-0461] When it gets to you, the room goes quiet. You’re a foreign girl in a tracksuit, and the next youngest person here is about your dad’s age.
    [=INT-0462] PROMPT: Your turn.
      [=INT-0463] CHOICE: Say your name. Your real one.
        [INT-0464] player: Eureka Lüft. I run. I… started in my grandmother’s kitchen, the summer before I came here. Sake, under the sink. Three cups and the whole world turns down, the fridge, the sea, everything. I have a thing with my ears. So. That’s why. I don’t– I don’t know what else you say.
        [INT-0465] Nobody gasps. A few of them nod.
        [INT-0466] Afterwards the woman with the coat brings you barley tea in a paper cup and says she hopes to see you next Tuesday.
        ⟨if: hyperacusis⟩
          [INT-0467] She talks so softly it doesn’t hurt at all, and you realize she’s been doing that on purpose since you walked in.
      [=INT-0469] CHOICE: Shake your head. Just listen.
        [=INT-0470] The chair moves on to the next man, and nobody holds it against you.
        [INT-0471] At the end they stand and read a pledge off a laminated card. You don’t say it out loud. You read along in your head.
  [=INT-0475] CHOICE: Don’t go.
    [INT-0476] You don’t go. At seven on Tuesday you’re lying on your bed watching the clock go 7:00, 7:01, 7:02.

## luft.inner.danshu.again · TUESDAY
⟨plays: after your first Danshukai, 25% chance at the start of a turn while you're dry with your drinking at 20+, in Japan. Can come back after 10 turns. One of three variants at random.⟩

[=INT-0483] TITLE: TUESDAY
[INT-0483b] SUB: The community hall in Fuchū
[INT-0485] Tuesday, seven o’clock, folding chairs. The man who drove into the rice paddy has been dry nine years, and his voice still shakes when he tells it.
⟨random, variant 1⟩
  [INT-0487] His wife saves you a chair now, with her handbag on it so nobody else takes it.
⟨random, variant 2⟩
  [INT-0488] A new man comes in shaking and sits by the door. You give him your tea. He holds it in both hands the whole hour and never drinks any.
⟨random, variant 3⟩
  [INT-0489] You say your name and how many days. It’s a small number. They clap anyway, the polite clap they give everybody, and your face still goes hot.

## luft.inner.otherside · THE OTHER SIDE
⟨plays: the turn after the engine marks six dry turns at Dependent (three months dry). self-worth +3, WIL +6.⟩

[=INT-0498] TITLE: THE OTHER SIDE
[=INT-0498b] SUB: Three months dry
⟨if: you've been out the other side before⟩
  [=INT-0501] Three months again. Your hands are still again.
  [INT-0502] It doesn’t feel like a miracle this time. You know how easy it is to undo: four minutes and a coin.
  [=INT-0503] You write the number on the inside cover of your diary, under the last one.
⟨else⟩
  [=INT-0505] You wake up and your hands are still.
  [INT-0506] You hold them out over the blanket to check. They stay right where you put them.
  ⟨if: hyperacusis, in the dorm or at the house⟩
    [INT-0507] The radiator knocks as loud as ever, and for once it doesn’t make you want anything.
  ⟨if: hyperacusis, anywhere else⟩
    [INT-0508] The building hums as loud as ever, and for once it doesn’t make you want anything.
  ⟨if: deaf (Silence)⟩
    [INT-0509] The room is silent, the way it always is now, and for once that doesn’t make you want anything.
  ⟨if: you share a roof with Khan⟩
    [=INT-0510] Khan looks round from the shelf in the middle of her prayer.
    [INT-0510b] khan: You’re smiling. Why are you smiling? Stop it, you’re frightening the goddesses!
    [NEW] player: I’m not smiling.
    [NEW] khan: You are! With teeth!
  [=INT-0511] You write the number on the inside cover of your diary, small, where nobody will see it.

## luft.inner.dry.machine · THE MACHINE
⟨plays: once, 30% chance, after ten or more dry turns while your drinking is low but not gone, in Japan.⟩

[=INT-0519] TITLE: THE MACHINE
⟨if: in the dorm⟩
  [INT-0522] On the way back from the track you walk past the beer machine behind Dormitory B and realize, halfway past, that you didn’t look at it.
  [INT-0523] So you go back and look right at it, on purpose, the stupid glowing thing.
  [=INT-0524] It hums. So does the fridge in the common room, and the lights in the gym.
⟨else⟩
  [INT-0526] On the way back from the track you walk past the vending machine on the corner and realize, halfway past, that you didn’t look at it.
  [INT-0527] So you go back and look right at it, on purpose, the stupid glowing thing.
  [=INT-0528] It hums. So does your fridge, and the lights in the station.
[INT-0530] It’s just a machine. It sells beer, and you don’t have to buy any.

## luft.inner.relapse.first · AGAIN
⟨plays: the turn after you drink again having got dry, the first or second time, when Khan isn't with you for it (romance below Together, or you're in Bavaria and she's in Tokyo). Otherwise khan.js plays its own relapse scene.⟩

[=INT-0541] TITLE: AGAIN
[INT-0543] You wake up with the taste still in your mouth and the can still on your desk, half full and gone flat.
[INT-0544] You’d been dry for weeks. You were starting to believe it.
[=INT-0545] voice: There she is.
⟨choice, no prompt⟩
  [=INT-0547] CHOICE: Pour the rest down the sink.
    [INT-0548] It glugs down the drain, loud in the quiet. You stand there and listen to all of it go.
  [=INT-0549] CHOICE: It doesn’t matter now. Finish it.
    [INT-0550] It’s warm and flat and tastes of nothing. You finish it anyway.
  [=INT-0551] CHOICE: Go and find Flora. ⟨2003 or earlier · locked unless Flora bond 25+⟩
    [INT-0552] She’s in the greenhouse behind Dormitory B at three in the morning, repotting under a camping lamp. You tell her everything. She doesn’t stop repotting, which makes it easier.
    [INT-0552b] flora: Oh, hon. My uncle stopped and started for years, you know. Years! Everybody gave up on him except my mom. Then one spring he just stopped, and it held, and it’s still holding. Hell, I don’t know why that spring and not the others. Pass me the trowel, sweetheart.

## luft.inner.relapse.again · AGAIN, AGAIN
⟨plays: the same, from the third relapse on.⟩

[=INT-0560] TITLE: AGAIN, AGAIN
[INT-0562] You knew how this would go. You knew on the way down the stairs, with the coins already warm in your hand.
⟨if: three or more relapses⟩
  [INT-0563] You’ve lost count of the times now. It’s all in the diary.
[INT-0564] voice: You were always going to. At least sit up straight while you do it.
⟨choice, no prompt⟩
  [=INT-0566] CHOICE: Start counting again from one. ⟨locked unless self-worth 25+⟩
  [=INT-0566b] LOCK: One. As if you’ll ever get to two.
    [INT-0568] One. You write it on the inside cover under all the others, and underline it twice.
  [=INT-0569] CHOICE: Stop pretending you were ever going to stop.
    [INT-0570] For one evening it’s a relief, not pretending.
  [=INT-0571] CHOICE: Go to the hall on Tuesday. ⟨only after Danshukai⟩
    [INT-0572] You say your name and the number of days, which is zero. The rice-paddy man nods at you, same as he nods at everybody.

## luft.inner.praise.director · AHA!
⟨plays: once, during training in the Program, once your Speed is 400+. "Accept the compliment" opens at self-worth 35+.⟩

[=INT-0584] TITLE: AHA!
[=INT-0584b] SUB: The training track
[INT-0586] The Director’s leaning on the rail in her long coat, eating a meat bun out of a paper bag, watching your last lap.
[INT-0587] director: Aha! Ms. Germany! That last 200, dearie! Did you see Hisame-san’s face? She nearly smiled!
[INT-0588] director: I knew at the gates, you know! Two in the morning, you sick in my flowerbed, all over my poor pansies, and I thought, aha, now that’s a runner of the very highest calibration!
[=INT-0589] PROMPT: She’s beaming at you.
  [=INT-0590] CHOICE: Accept the compliment. ⟨locked unless self-worth 35+⟩
  [=INT-0590b] LOCK: Firm ground. Anyone could have run it.
    [INT-0592] player: Thank you. I-I worked for it.
    [INT-0592b] director: You did! Write that down somewhere, dearie. In pen!
  [=INT-0593] CHOICE: “The ground was firm. Anyone could have run that.”
    [INT-0594] director: Anyone! Pfft! Anyone was in the canteen having curry, dearie. You were out there.
    [=INT-0594b] She’s off to bother someone else before you can argue.
  [=INT-0595] CHOICE: Nod, and go back to the gate.
    [INT-0596] She waves the whole paper bag at you all the way down the back straight.

## luft.inner.praise.ono · THE CURVE
⟨plays: once, at a sound therapy session at the audiology clinic, once your adaptation is 20+.⟩

[=INT-0603] TITLE: THE CURVE
[=INT-0603b] SUB: The audiology clinic
[=INT-0605] audiologist: Look. Your tolerance curve from your first week, and today’s.
[NEW] ~ The curve is a graph of how loud a sound can get before it hurts you.
[INT-0606] She lays one printout over the other and holds them up to the window. The new line sits higher all the way across.
[INT-0607] audiologist: I didn’t do that, Eureka. Neither did the pink noise. You came in here every single week and sat in that booth when you didn’t want to. You hated it. You came anyway. That’s you.
⟨choice, no prompt⟩
  [=INT-0609] CHOICE: Accept the compliment. ⟨locked unless self-worth 35+⟩
  [=INT-0609b] LOCK: Say thank you. Come on. ...No.
    [=INT-0611] player: …Thank you. It was me.
    [=INT-0611b] audiologist: It was. I’m writing that in your file, in those words.
  [=INT-0612] CHOICE: “It’s the machine.”
    [INT-0613] audiologist: The machine is a speaker and a dial, Eureka. It doesn’t drag itself out of bed to come here.
    [INT-0613b] She lets it go, and leaves the printouts in your hands.
  [=INT-0614] CHOICE: Ask how far there is to go.
    [=INT-0615] audiologist: To normal? A long way. To the cafeteria at lunchtime? Closer than you think.

## luft.inner.praise.junior · SENPAI
⟨plays: once, during training in the Program, once you've won a graded race.⟩

[=INT-0622] TITLE: SENPAI
[=INT-0622b] SUB: The locker room
[INT-0624] A first-year is waiting by your locker with a racing paper folded open at your photo, holding it in both hands.
[INT-0625] “Lüft-senpai! I watch all your races! The way you come off the far turn, the whole first year’s copying it! Badly! But we’re all copying it!”
[INT-0626] Senpai is what the younger girls call the older ones. She bows so fast she nearly cracks her head on the locker door.
⟨choice, no prompt⟩
  [=INT-0628] CHOICE: Accept the compliment. ⟨locked unless self-worth 35+⟩
  [INT-0628b] LOCK: Copying you. Goddesses help her. …Don’t.
    [INT-0630] player: Thank you. Seriously. Come to the track at six and I’ll show you the left hand. Everybody gets that bit wrong.
    [INT-0630b] She squeaks and runs off to tell someone.
  [=INT-0631] CHOICE: “Copy someone better.”
    [INT-0632] Her whole face drops, ears and all. She bows again, smaller this time, and goes.
    [INT-0632b] You stand there with the locker open until the bell goes, feeling like the worst person in the building.
  [=INT-0633] CHOICE: “Your left hand will be wrong. Everyone’s is.”
    [INT-0634] She nods very seriously and writes it on her arm in pen.

## luft.inner.praise.reporter · A FEW WORDS
⟨plays: once, right after a race you finished in the top 3, in Japan.⟩
[=INT-0641] TITLE: A FEW WORDS
[=INT-0641b] SUB: The mixed zone
[NEW] The mixed zone is the fenced-off walkway where the press waits to shout questions at you.
[INT-0643] reporter: Lüft-san! That was a beautiful run! A lot of people wrote you off when you got here, the girl with the bad ears and all that. How does it feel to prove them wrong?
⟨choice, no prompt⟩
  [=INT-0645] CHOICE: Accept the compliment. ⟨locked unless self-worth 35+⟩
  [=INT-0645b] LOCK: Proved them wrong? Not yet you haven’t.
    [=INT-0647] player: It feels good. I earned it.
    [=INT-0647b] He writes it down word for word. Next morning it’s the headline, and you read it four times in the konbini without buying the paper.
  [=INT-0648] CHOICE: “Ask me when I’ve won something that matters.”
    [INT-0649] He likes that even better. It runs as THE DUCHESS IS NOT SATISFIED, in letters as tall as your hand.
  [=INT-0650] CHOICE: Walk past him.
    ⟨if: hyperacusis⟩
      [=INT-0651] !! His shutter fires six times at your back as you go.
    ⟨else⟩
      [INT-0652] His camera clicks six times at your back, and you don’t turn around.

## luft.inner.praise.hisame · SPLITS
⟨plays: once, during training in the Program, once your bond with Hisame is 30+.⟩

[=INT-0659] TITLE: SPLITS
[=INT-0659b] SUB: The back straight
[INT-0661] Hisame clicks the stopwatch, looks at it, and clicks it again to make sure it isn’t broken.
[=INT-0662] trainer: That’s good.
[INT-0663] She’s never once said that before. She lets the stopwatch drop back on its string and looks off at the stand.
[INT-0664] trainer: Don’t make it weird, kid.
⟨choice, no prompt⟩
  [=INT-0666] CHOICE: Accept the compliment. ⟨locked unless self-worth 35+⟩
  [=INT-0666b] LOCK: Say anything and she’ll take it back.
    [=INT-0668] player: It is good.
    [INT-0668b] trainer: Yeah. Cool.
    [=INT-0668c] Neither of you says anything else all session. It’s the best session of the month.
  [=INT-0669] CHOICE: “It’ll be bad again tomorrow.”
    [=INT-0670] trainer: Probably. Today it was good. Both go in the book.
  [=INT-0671] CHOICE: Ask for another rep.
    [=INT-0672] trainer: …Fine. Again.
    [INT-0672b] It’s slower. She writes it down next to the good one without a word, and she’s trying not to look pleased that you asked.

## DIARY · her diary, in her own hand
⟨plays: one entry at the end of each turn, if any match. The highest priority wins. "This turn" means a race this turn, or a drink this turn. Where an entry has several lines, one is picked at random.⟩

### Milestones

⟨d.first · the first turns of Program year 1⟩
[INT-0688] DIARY: Room 214. My roommate is Agnes Khan. She has a drum on a nail over her bed and says she plays it at five every morning for the goddesses, like that’s a normal first-day thing to say. I’m going to die here. At least nobody here reads German.

⟨d.firstwin · your first win⟩
⟨if: a hollow win⟩
  [INT-0691] DIARY: First win. My name went up on the board and I stood there waiting to feel something. Still waiting. Everybody said congratulations. I said thanks. I don’t know what’s wrong with me.
⟨else⟩
  [INT-0692] DIARY: First win..! For one second at the line I couldn’t hear anything yet, it was just me and my legs, and I want that second back so bad. More than a drink. Didn’t think I’d ever write that.

⟨d.knighted · your first G1 win makes you a knight⟩
⟨if: you knighted yourself⟩
  [INT-0695] DIARY: Bought brass spurs in Fuchū and put them on my own boots on the bench outside. Ritterin Eureka. Knight. Nobody back home was going to say it, so I said it, and a man walking his dog stared at me.
⟨else⟩
  [INT-0696] DIARY: Silver spurs from Bavaria, with a card. Three words if you count the Z. Ritterin Eureka. Z. I slept with it under my pillow like a little kid. I’ve got nobody to tell, so I’m telling you, diary. Pathetic. I don’t care.

⟨d.mother · Spießkönig is dead⟩
[INT-0698] DIARY: Spießkönig is dead. Heart attack at her desk, in the study she took the clock out of for me. Fifty-two. I almost wrote Mutter just now, Mother, like she was mine. She wasn’t. She was just the only one who acted like it, and the last real thing I said to her face was that I’m not her daughter.

⟨d.mother.better · later, after her death⟩
[INT-0700] DIARY: A girl in the cafeteria pushed her chair in with her foot, which S. always told us never to do, and I had to go sit in the stairwell for twenty minutes. It was a chair. I cried over a chair.

⟨d.mother.letter · after her death, if she wrote to you⟩
[INT-0702] DIARY: Read her letter again. “Your left hand is still lazy at the turn.” Fixed it today. Took the whole session. There’s nobody to tell who’d care, so I’m telling her, in here.

⟨d.sletter · Spießkönig's letter⟩
[INT-0704] DIARY: S. wrote to me. Lazy left hand at the turn, fix it, proud of you, in that order. Not crying over a letter from the woman who let them throw me out. …Cried a little.

⟨d.truce · you sat with König the night her mother died⟩
[INT-0706] DIARY: Sat with Z. on her bed till the birds started. She said four sentences all night and I didn’t say any. My shoulder still feels warm where it touched hers, which is stupid, that was hours ago.

⟨d.war · you told König you want her crown⟩
[INT-0708] DIARY: Told Z. I want her crown. She made me say it twice. My hands didn’t start shaking till I got back to my room. They’re still going. Good. I meant it.

⟨d.oathRevoked · König ends the oath⟩
[INT-0710] DIARY: House paper, with the crest. “The oath of Spießkönig ends with Spießkönig.” Then her whole title typed underneath. She could have just written Z. She always used to just write Z.

⟨d.oathRenewed · König keeps the oath⟩
[INT-0712] DIARY: Z. is keeping the oath. I read it in the corridor and my legs went and I sat on the floor, and a second-year stepped right over me. She’s keeping it.

⟨d.khan.together · you and Khan are together⟩
[INT-0714] DIARY: Khan. I’ve started this line four times. She’s asleep, quiet for once in her whole life, and I’m lying here listening to her breathe. I could do it all night. Disgusting. I’m leaving it in.

⟨d.khan.steady · romance stage Steady⟩
[INT-0716] DIARY: “Steady,” she calls us now. I didn’t argue. I’m too happy to argue. That’s new.

⟨d.khan.rejected · Khan turned you down⟩
[INT-0718] DIARY: She said I only love the noise she makes because it drowns out the other noise. She said it so gently. I wanted her to laugh at me. “Hate me properly for a while.” I’m trying.

⟨d.rockbottom · rock bottom⟩
[INT-0720] DIARY: Hospital. Different city, same ceiling tiles as Munich. Khan slept in the chair with her shoes on and a fresh bandage on her hand, and got told off three times for praying too loud. I can’t write the rest yet. I’m sorry.

⟨d.overload · you went deaf⟩
[INT-0722] DIARY: Nothing. The radiator’s knocking, I can see the pipe jump, and I can’t hear it. Khan’s mouth keeps moving. I should be scared out of my mind. I slept nine hours straight.

⟨d.adapted · adaptation 70: you're adapted⟩
[INT-0724] DIARY: Slept through the radiator. All night! It’s still knocking, I checked, I just didn’t wake up for it. Dr. Ono’s going to be unbearable. I’m going to let her.

⟨d.linderRecalled · Linder was recalled⟩
[INT-0726] DIARY: Linder’s gone, recalled to Bavaria because of me. Note in my shoe locker: write your name larger. I wrote it across a whole page. It looks like a kid’s homework.

⟨d.footsteps · you heard footsteps on the stairs⟩
[INT-0728] DIARY: Footsteps behind me on the east stairs tonight, and nobody there. I counted the steps all the way up to make sure I was at Tracen and not home. Twenty-six. Counted three times. Sleeping with the light on.

⟨d.beatKonig · you finished ahead of König⟩
[INT-0730] DIARY: I finished ahead of Z.! She found me after, still in her silks, and for a second I didn’t know if she’d hit me or hug me. I’d have taken either. She did neither. I’m still shaking.

⟨d.expelled · out of the Program⟩
[INT-0732] DIARY: Out of the Program. Room above a noodle shop in Fuchū, with an extractor fan under my bed that runs till two. Hisame called me the most stubborn pain in the ass she ever put a stopwatch on. Put it on my gravestone.

⟨d.graduate · you graduated⟩
[INT-0734] DIARY: Graduated. Seat 7, three years, done. The Director called me dearie in front of the whole hall and told everybody I came in through her flowerbed. Everybody laughed. So did I.

⟨d.hail.house · you hailed the house⟩
[INT-0736] DIARY: Home. Two bells at half past four. I was awake at ten past, waiting for them like I’m still twelve. Nobody here knows how to look at me yet. Neither do I.

⟨d.hail.tracen · you hailed Tracen⟩
[INT-0738] DIARY: Sewed the Tracen crest onto my silks over the old one. Stabbed my thumb about a hundred times. The stitches are terrible. It’ll hold.

⟨d.hail.free · you hailed no one⟩
[INT-0740] DIARY: Plain white silks, one teal line at the collar. Everybody keeps asking whose racer I am. Mine. It still sounds made up out loud.

⟨d.relapse · you drank again after getting dry · every 4 turns at most⟩
[INT-0743] DIARY: Drank. After all of that. I had the dry days crossed off on the calendar in red pen. It’s under the bed now.
[INT-0744] DIARY: Started again. Four minutes to undo weeks, and two of those were the walk.
[INT-0745] DIARY: I almost wrote “slipped.” Nobody slips down two flights of stairs and feeds coins into a machine. I walked there.

⟨d.otherside · three months dry⟩
⟨if: you've been out the other side before⟩
  [INT-0749] DIARY: Three months dry again. I know how it goes now, the shakes, the bad nights, all of it, and I really wish I didn’t.
⟨else⟩
  [INT-0750] DIARY: Three months dry..! My hands stopped shaking on Tuesday and I didn’t notice till Thursday.

⟨d.danshukai · after your first Danshukai⟩
[INT-0752] DIARY: Went to a Danshukai thing in Fuchū. Folding chairs, barley tea, twelve men and two wives. Everybody says their real name. I said mine. Nobody said Duchess.

⟨d.compliment · the first compliment you took⟩
[INT-0754] DIARY: Said thank you today. Just thank you, no but, no it was luck. Then I hid in the bathroom for ten minutes because my face was hot. Still counts.

⟨d.hollow.third · a hollow win, your third or later⟩
[INT-0756] DIARY: Another win. I’ve started a list in the back of this book, every win, and next to each one what I felt. That column’s empty.

⟨d.y2 · the start of Program year 2⟩
[INT-0758] DIARY: 2003. Still here! Khan says the goddesses arranged it personally, because she fasted all of December to make sure. I passed my year review. I’m going with the review.

⟨d.akademi · the headmistress wrote back⟩
[INT-0760] DIARY: A handwritten letter from the headmistress herself. “The Institute remembers its squires, even the inconvenient ones.” So I’m an inconvenient one, officially, in her handwriting. It went in the shoebox.

⟨d.flora.gone · 2004 onward, if you knew Flora⟩
[INT-0762] DIARY: Flora’s gone, to her aunt’s nursery in Chiba. The greenhouse light was off at three this morning. I didn’t know I looked for it every night.

### A race this turn

⟨d.hollowwin · a hollow win · every 4 turns at most⟩
[INT-0767] DIARY: Won the {race}. Felt nothing. Checked the board twice to make sure it was my name.
[INT-0768] DIARY: Another win. The voice says luck. I looked for the good part and couldn’t find it. Ate dinner anyway.
[INT-0769] DIARY: First. They all stood up and cheered, and I just watched them.

⟨d.win · a win that landed⟩
[INT-0773] DIARY: Won the {race}..! Wrote it in German and again in Japanese so both halves of me get the news.
[INT-0774] DIARY: Won! The noise came after, like always, but today I stood in it on purpose.
[INT-0775] DIARY: Won. Ate a whole dinner, seconds even. Slept eight hours. Best entry ever.

⟨d.loss.konig · König beat you⟩
[INT-0778] DIARY: Lost to Z. Sapphire and gold the whole way, getting smaller. I could hear her boots over the entire stand, every step.

⟨d.loss · a loss⟩
[=INT-0781] DIARY: {place} in the {race}. Stared at backs the whole straight.
[INT-0782] DIARY: Lost. I don’t even remember most of the race.
[INT-0783] DIARY: {place}. Hisame wrote three things in her notebook and wouldn’t show me any. I’m guessing none said “great job.”

### The drink

⟨d.wd3 · the worst of withdrawal⟩
[INT-0789] DIARY: The worst of it, supposedly. Can’t keep food down. My pen’s shaking so bad this looks like Khan’s handwriting.
[INT-0790] DIARY: Saw somebody at the end of the corridor in a gray coat. It was a fire extinguisher. I think. Didn’t check.

⟨d.wd2 · bad withdrawal · one line at random from those that fit⟩
⟨with hyperacusis, in the dorm or at the house⟩
  [INT-0798] DIARY: Bad. The radiator’s in my teeth, and I can’t turn it down the usual way, because the usual way is the problem.
⟨otherwise⟩
  [=INT-0799] DIARY: Bad. Can’t hold the pen still. Can’t hold anything still.
⟨also, with hyperacusis, in the dorm⟩
  [INT-0800] DIARY: Didn’t sleep. Sheets soaked. I can hear the machine behind Dorm B from up here. I can’t, it’s two flights down and round the back. I can.
⟨also, with hyperacusis, at the house⟩
  [INT-0801] DIARY: Didn’t sleep. Sheets soaked. I can hear Frau Pichler pulling the kiosk shutter down in the village. I can’t, it’s 2 kilometers away. I can.
⟨also, always⟩
  [=INT-0802] DIARY: Lost count of the days. Writing so my hands have something to hold.

⟨d.wd1 · early withdrawal · one line at random⟩
[=INT-0807] DIARY: Handwriting’s bad today. Hands.
⟨also, during the Program⟩
  [INT-0808] DIARY: Sweats at lunch. Told Hisame I had a cold. She looked at my hands instead of my nose. I’m going to pretend she believed me.

⟨d.wd1.khan · early withdrawal, Khan around⟩
[INT-0811] DIARY: Spilled my tea twice at dinner. Khan asked if I was cold and put her scarf on me. I said yes.

⟨d.drunk.heavy · drank this turn, drinking at 75+⟩
[=INT-0814] DIARY: cant find the line
[INT-0815] DIARY: When I drink, the house stops talking in my head. Writing that down so tomorrow I can’t pretend I don’t know why I do it.
[=INT-0816] DIARY: Counted the stairs on the way up. Wrong number. Counted again. Still wrong. Good.

⟨d.drunk · drank this turn, drinking 40–74 · one line at random⟩
⟨in the dorm or at the house⟩
  [INT-0820] DIARY: quiet now. good. the radiator can be somebody elses problem
⟨otherwise⟩
  [INT-0820b] DIARY: quiet now. good. the fridge can be somebody elses problem
[INT-0821] DIARY: Two cans. Everything got quieter and I could finally hear myself think, and I didn’t like what I was thinking, so, a third.
[=INT-0822] DIARY: dont read this tomorrow
[INT-0823] DIARY: Grandmother’s cabinet had better sake than this. I don’t miss that house. I miss the cabinet.

⟨d.dry.long · eight or more dry turns · one line at random⟩
⟨in the dorm⟩
  [=INT-0827] DIARY: Walked past the machine behind Dorm B. It’s just a machine. It hums. So does the fridge.
⟨at the house⟩
  [INT-0828] DIARY: Walked past Frau Pichler’s kiosk by the station. It’s just a kiosk. She waved and I waved back with both hands empty.
⟨anywhere else⟩
  [=INT-0829] DIARY: Walked past the machine on the corner. It’s just a machine. It hums. So does the fridge.
[INT-0830] DIARY: Dry long enough that I count it in weeks now. Dr. Ono would make a graph.

⟨d.dry.early · two to five dry turns⟩
[=INT-0833] DIARY: Nothing to drink today. Nothing yesterday. Not writing anything about tomorrow until it happens.

⟨d.dry.early.khan · the same, Khan around⟩
[INT-0835] DIARY: Dry again today. My hands shook at dinner and Khan made me drink half her milk tea because she thinks I’m always cold. I let her.

### Stress, mornings

⟨d.breaking · stress Breaking⟩
[=INT-0840] DIARY: Can’t.
[INT-0841] DIARY: Everything’s too loud and nothing’s happening.
[INT-0842] DIARY: Writing it down is supposed to make it smaller. It didn’t.
[INT-0843] DIARY: Sat on the shower floor till the water ran cold. Then a while longer.

⟨d.stairs.lilies · woke from the stairs dream, your clue was lilies⟩
[INT-0846] DIARY: Lilies again. Woke up and smelled my own wrist to make sure it was a dream.

⟨d.stairs.humming · the stairs dream, your clue was humming⟩
⟨if: you share a roof with Khan⟩
  [=INT-0849] DIARY: I almost had the tune. Hummed it into the pillow so Khan wouldn’t hear, and lost it by breakfast.
⟨else⟩
  [=INT-0850] DIARY: I almost had the tune. Hummed it into the pillow, and lost it by breakfast.

⟨d.stairs.boots · the stairs dream, your clue was boots⟩
[INT-0852] DIARY: Steel on stone behind me again. Every girl at the Institute wears those boots. It could’ve been anyone.

⟨d.stairs · woke from the stairs dream⟩
[=INT-0854] DIARY: Forty-one again. Woke up on thirty-nine.
[INT-0854b] DIARY: The hand on my back again. I almost turned around this time.

⟨d.strained · stress Strained⟩
[INT-0857] DIARY: Awake at three. Awake at four. I know every noise this building makes by now, down to the girl upstairs who grinds her teeth.
[INT-0858] DIARY: Lay awake listening to the pipes. I could tell you which room flushed.
[INT-0859] DIARY: Tired. Not sleepy, tired. Sleep doesn’t fix this kind.

⟨d.injured · injured⟩
[INT-0862] DIARY: Leg strapped. The others go to the track at six and I lie here listening. I can tell who’s who by their feet now.

⟨d.debt · debt ¥50,000+⟩
[INT-0864] DIARY: I owe {debt}. Wrote it on my wrist in pen so I’d stop pretending. It washed off in the shower.

⟨d.broke · under ¥3,000⟩
[INT-0866] DIARY: {money} to my name. Rice and furikake, the seaweed sprinkles. I’ve eaten worse in nicer houses.

### Self-worth

⟨d.worth.low · self-worth under 12⟩
[=INT-0871] DIARY: Nothing worth writing. That covers it.
[=INT-0872] DIARY: Somebody asked me to sit with them at lunch and I said I’d eaten. I hadn’t. I don’t know why I do that.
[=INT-0873] DIARY: The house was right to let me go. I wrote it down to see if it looks true. It does.

⟨d.voice.house · self-worth under 25⟩
[INT-0876] DIARY: The house talked in my head all through dinner. I finished my rice anyway, out of spite.

⟨d.worth.high · self-worth 55+⟩
[=INT-0879] DIARY: Sat at the middle table today. Nobody asked me to move. Nobody was going to.
[=INT-0880] DIARY: Caught myself standing up straight and nobody had told me to.

⟨d.worth.mid · self-worth 35–54⟩
[=INT-0884] DIARY: Decent day. I’m allowed to write that. Nobody checks.
[=INT-0885] DIARY: Hisame said “good” and I said “I know.” I nearly crossed it out. It stays.

### People

⟨d.khan.daily · together with Khan, and she's around⟩
[INT-0891] DIARY: Khan swapped our pillows because hers is “more devout.” It smells like incense. I’m not giving it back.
[=INT-0892] DIARY: She holds my hand under the cafeteria table when it gets loud. She doesn’t look at me while she does it.
[INT-0893] DIARY: Woke at five to her humming the prayer, really low, instead of the drum. For me. Best alarm I’ve ever had.

⟨d.tape · you have Khan's tape and can hear it⟩
[INT-0896] DIARY: Played Khan’s tape again. Side A. She coughs at about minute twenty-two, under the blanket, and I wait for it every time. I’m so stupid about her.

⟨d.khan.something · romance stage Something there, Khan in Room 214⟩
[=INT-0899] DIARY: Khan wasn’t in the room when I got back and I noticed. I’ll be annoyed about that later.
[INT-0900] DIARY: She hummed the prayer this morning instead of drumming it. Probably hurt her wrist. Probably.

⟨d.silence · deaf⟩
[=INT-0903] DIARY: It’s so quiet. I keep touching things to check they’re still there.

⟨d.silence.khan · deaf, Khan learned to sign, and she's around⟩
[INT-0905] DIARY: Khan signed good morning. I signed it back wrong and it meant something filthy. She was thrilled! She’s been signing it at me all day.

⟨d.khan.annoy · Khan in Room 214, romance stage under Something there⟩
[INT-0908] DIARY: Five a.m. drum again. One day I’m going to drown that thing in the bath. Note for the police: she had it coming.
[INT-0909] DIARY: Khan called me a “damp little thundercloud” today. New one! I’m writing them all down for the trial.

⟨d.konig · you've met König, during the Program or at the house⟩
[=INT-0913] DIARY: Passed Z. in the corridor. She nodded. With us that counts as a conversation.
[INT-0914] DIARY: Z. slowed down on the stairs so her boots wouldn’t be behind me. Or I made that up because I wanted it.

⟨d.flora · Flora bond 20+, 2003 or earlier⟩
[INT-0917] DIARY: Greenhouse at three. Flora didn’t ask anything. She handed me a seedling tray and the night went by.

⟨d.linder · Linder is still around⟩
[INT-0919] DIARY: Linder’s notebook: three numbers and “better.” From him that’s a lot.

### The year

⟨d.snow · January or February⟩
[INT-0923] DIARY: Snow overnight. Everything’s so quiet. I want it to snow forever..!

⟨d.sakura · April, in Japan⟩
[INT-0925] DIARY: Cherry blossom parties all down the river, drums and karaoke machines on extension cords. I went the long way, through the cemetery.

⟨d.tsuyu · June, in Japan⟩
[=INT-0927] DIARY: Rainy season. Rain on the window all night, the same note every time. I can live with a sound that doesn’t change.

⟨d.cicadas · July or August, in Japan, with hyperacusis⟩
[INT-0929] DIARY: Cicadas. Every tree in Tokyo sounds like a dentist’s drill. My teeth hurt.

⟨d.typhoon · September, in Japan⟩
⟨if: you share a roof with Khan⟩
  [INT-0932] DIARY: Typhoon. The shutters banged all night. Khan stood at the window and cheered for it, and said it was the goddesses come to drown the heathens in Shinjuku.
⟨else⟩
  [=INT-0933] DIARY: Typhoon. The shutters banged all night. I lay there and let them.

⟨d.autumn · October or November⟩
⟨if: in the dorm or at the house⟩
  [=INT-0936] DIARY: Cold enough for the radiator to start knocking again. Welcome back, you bastard.
⟨else⟩
  [=INT-0937] DIARY: Cold enough for the kerosene heater. It ticks when it warms up. Welcome back, you bastard.

⟨d.yearend · Late December, in Japan⟩
[INT-0939] DIARY: Last page of the year. Every temple in Tokyo rings a hundred and eight times tonight, one for each bad desire or something. I’ve already started counting.

⟨d.noise · with hyperacusis⟩
[INT-0942] DIARY: Somebody dropped a tray in the cafeteria and I was under the table before I knew I’d moved. Nobody laughed. I wish they had.
[INT-0943] DIARY: Train horn at Fuchū-Honmachi. Felt it in my back teeth for an hour.
[INT-0944] DIARY: Earplugs, both, and my hands over them. I still heard the brass band practicing across the quad.

### Ordinary days

⟨d.base.track · in Japan⟩
[INT-0950] DIARY: Track at six. Left stride still short. Hisame says better. I’ll believe it when the stopwatch says so.
[INT-0951] DIARY: Ran the back straight over and over. The far turn’s the quietest place in Fuchū.

⟨d.base.konbini · in Japan⟩
[INT-0955] DIARY: The night guy at the konbini, the 24-hour shop, says irasshaimase, welcome, so quietly it’s practically a whisper. I think I’m in love with him.
[INT-0956] DIARY: Onigiri at midnight, the triangle rice balls, eaten on the wall outside the konbini. Tuna mayo. Fine.

⟨d.base.class · during the Program⟩
[INT-0960] DIARY: Japanese literature. We’re reading Sōseki, some old novelist. I understand one word in three and they’re all the sad ones.
[INT-0961] DIARY: Fell asleep in history. Woke up when the chalk squeaked and the whole row turned around.

⟨d.base.room · Khan in Room 214⟩
[INT-0965] DIARY: Khan’s incense set off the smoke alarm again. I put a towel over it and we both got yelled at. Worth it.
[INT-0966] DIARY: Tidied my half of the room. Khan says my desk looks like a coffin. It’s called tidy, Khan!

⟨d.base.german · any time⟩
[INT-0970] DIARY: Spoke German to the mirror to check I still can. I can. I sound like the house.
[INT-0971] DIARY: Dreamed in Japanese. I was apologizing to somebody the whole time.

⟨d.base.plain · any time⟩
[INT-0975] DIARY: Gray again. Fine by me.
[=INT-0976] DIARY: Nothing happened today. I liked it.
[INT-0977] DIARY: An ordinary day. I forgot I could have those.

⟨d.base.letter · not living at the house⟩
[=INT-0981] DIARY: Wrote to the Akademi again in my best German. Third draft. The first two were rude.
[=INT-0982] DIARY: No reply from Bavaria. Carbon copy in the shoebox with the others. The box is getting heavy.

## VOICE · the inner voice (speaker ???)
⟨plays: cuts in after someone else's line in a story scene, at most once a scene, more often when self-worth is low, stress is high or she's drinking. Lines marked "after" only follow that speaker. Every line has to stand alone.⟩

### Anyone

[=INT-0992] voice: Forty-one.
[=INT-0993] voice: Back straight.
[=INT-0994] voice: Count them. You always count them.
[=INT-0995] voice: Released. Say the word.
[=INT-0996] voice: The Weber girl.
[=INT-0997] voice: Nobody asked you to stay.
[=INT-0998] voice: Better. Not good enough.
[=INT-0999] voice: Again.
[=INT-1000] voice: Untidy.
[=INT-1001] voice: Don’t make a scene, Eureka.
[=INT-1002] voice: The blood’s fake. Everyone knows.
[INT-1003] voice: A vacancy with legs. That’s all you ever were here.
[INT-1004] voice: Haltung. Shoulders back, like she taught you.
[=INT-1005] voice: Your mother left. Sensible woman.
[=INT-1006] voice: Sit up. Someone might be looking.
[INT-1007] voice: She asked the codex to bend. Once. Then she let it.
⟨stress 60+⟩
[=INT-1008] voice: Thirty-eight. Thirty-nine.
[=INT-1009] voice: Don’t cry in company.
⟨stress Breaking⟩
[INT-1010] voice: You know where the floor is. Go lie on it.
⟨drinking 40+⟩
[=INT-1011] voice: One more and I’ll be quiet.
[=INT-1012] voice: They can smell it on you.
[=INT-1013] voice: The machine’s still lit.
⟨in withdrawal⟩
[=INT-1014] voice: There, you see? Shaking.
[=INT-1015] voice: A drink would fix your hands.
⟨won a race this turn⟩
[=INT-1016] voice: Luck.
[=INT-1017] voice: They’ll forget your name by Sunday.
⟨lost a race this turn⟩
[INT-1018] voice: Behind again. Course you were.
⟨after Spießkönig's death⟩
[=INT-1019] voice: Dead women don’t write back.
[=INT-1020] voice: She died at her desk, working. Unlike some.
⟨your stairs clue⟩
[=INT-1021] voice: Listen. Boots.
[=INT-1022] voice: Lilies. Can you smell them?
[=INT-1023] voice: Hum it. You know how it goes.
⟨self-worth under 25⟩
[=INT-1024] voice: Who said you could take up space?
⟨self-worth 45+⟩
[=INT-1025] voice: Fine. Have it, then.
⟨self-worth 55+⟩
[INT-1026] voice: You’re not even listening anymore, are you.

### After Khan

[=INT-1029] voice: She does this for all of them.
[=INT-1030] voice: Four before you. None of them call her.
[=INT-1031] voice: Cutie. She says it to pigeons.
[INT-1032] voice: Loud girls get bored. Wait for it.
⟨romance stage 2+⟩
[INT-1033] voice: She’ll find a better project. Some girl who wins happy.
⟨romance stage 3+⟩
[=INT-1034] voice: She’ll get tired of nursing you.
⟨together, drinking 40+, and Khan knows or suspects⟩
[=INT-1035] voice: She can smell it. She’s choosing not to say.

### After König

[=INT-1038] voice: She stood in the corridor. She let them.
[=INT-1039] voice: Heiress. Not sister.
[INT-1040] voice: She swore the oath too. The house comes first. It always will.
[=INT-1041] voice: Look up at her. You always will.
⟨after Spießkönig's death⟩
[=INT-1042] voice: Head of Estate. Kneel.

### After the others

⟨after Caviar⟩
[INT-1045] voice: Her parents call every night. Yours never even got the number.
[INT-1046] voice: Sorry, sorry. She’s sorry she sat near you.
⟨after Man O' War⟩
[INT-1047] voice: She gets bored of people every week. You’re this week.
[=INT-1048] voice: She’s already bored.
[=INT-1049] voice: Interesting. For now.
⟨after Flight⟩
[INT-1050] voice: Everyone stops coming back. She told you so herself.
[=INT-1051] voice: She likes the plane better.
⟨after Flora⟩
[=INT-1052] voice: Sweetheart. She calls the seedlings that.
[=INT-1053] voice: She mothers everyone. Don’t flatter yourself.
⟨after Linder⟩
[INT-1054] voice: He said nothing when they threw you out. Not one word.
[=INT-1055] voice: A debt. You’re a line in his ledger.
⟨after Hisame⟩
[=INT-1056] voice: She’s paid to say that.
[=INT-1057] voice: Three years. Then you’re someone else’s problem.
⟨after the Director⟩
[INT-1058] voice: She found you puking in a flowerbed.
[=INT-1059] voice: A seat went empty. You were nearby.
⟨after your grandmother⟩
[=INT-1060] voice: His face. She can’t look at it.
⟨after your grandfather⟩
[=INT-1061] voice: Their daughter’s shame. Say thank you.
⟨after Dr. Ono⟩
[INT-1062] voice: She’s measuring how broken you are. In decibels.
⟨after a reporter⟩
[=INT-1063] voice: They’ll print the one where you look drunk.
⟨after the bartender⟩
[INT-1064] voice: He turns the TV down for you. That’s pity, you know.
