# DEP · js/content/paths/eureka_luft/depth/depression.js · Depression, part 1 (source lines 1–674: onset, the edges, the four lifts)

## Notes for the author
- Scope: source lines 1–674 only (FLORA_SEES, the onset, the eleven edge scenes, LIFT_CARD and the four lifts). The Numb trouble nights and reactions (line 675 on) belong to the second writer (DEP-2).
- No scenes cut, none added, no mechanics changed. Effects in ⟨ ⟩ are copied from the code so the choices read right.
- The onset now says the word. Lüft knows it's depression and has never said it out loud. It also calls back the tray your grandmother left outside the door in prologue VIII. The edges keep that up with boring, ugly detail: hair stuck to her face, not eating, crying on the back step for no reason, sleeping on the floor in her shoes.
- Every drink now says what it is, where it came from and how she drinks it (the Lemon test): shōchū in her boot and in a four-liter jug under the sink, a tall can of beer, cup sake, grapefruit chūhai, Obstler (clear fruit schnapps, the name KHL-2 uses for Frau Pichler's), Weißbier. Each is glossed in the scene it appears in, because any edge can be the first one a player sees. Also glossed: the konbini, irasshaimase, pachinko, mahjong, the betting windows, the Wettbüro, keitai, Kōshū Kaidō, Dr. Ono and the Institute.
- Nobody knows until they see or smell it. Khan, Flora and König still only notice (suspicion +1), in narration, and each of those beats now says plainly what Lüft feels about being noticed, instead of letting a sniff carry the moment. One change to flag: when Hisame sees the can at the track she now says one line ("Throw that out. Warm-up in ten, kid."). She saw it, and the code already gives her suspicion +1. Cut the [NEW] if you'd rather she stay silent.
- Added dialogue where a gesture used to do the work: Khan talks (quietly, not tersely) in two "ride it out" branches (the machine, the goat on the ceiling), makes a real speech in LIGHTER and in NOTHING, and Lüft says "I beat her" out loud in THE WALK BACK. In NOTHING, Lüft can't follow Khan's lips once Khan talks fast ("I got 'truck' and 'goddesses'"), which is the file's one mishearing.
- NORMAL VOLUME (Tracen branch) now calls back the intake-ceremony tuba (your "I HATE THAT TUBA!") and Dr. Ono's "turned the gain up" from story.js. It matches DEP-2's diary line about laughing at the flat tuba.
- lockTexts are rewritten as her talking herself out of it and ending on the refusal (study section 9). The old ones were jokes ("Funny.", "Good one.", "Great plan.").
- Horses are myth: "the stable block", "the first string", "the six o'clock gallops" and "the weighing room" are gone.
- Continuity: WINDOW FOURTEEN said the racecourse was "next door"; CONTINUITY has it a twenty-minute walk away, so it's "twenty minutes down the road" now. The kiosk edge says 3 km of switchbacks up the hill, while CONTINUITY puts the village "about 2 km away". I took that as the road being longer than the straight line and left it. The back stairs edge happens at 23:50, about the time of night she was pushed (prologue III), and the scene now says so.
- Spelling: grey, metres, kilometres, pyjamas, parlour, practising and draught are now American, and so are lorry, kerb, windscreen, pavement, queue, "round" (for around), cotton wool, "it's gone two" and "3.40". Fuchu is Fuchū. I kept "flat" for her post-Program home, because the other files and the UI use it.
- A clash to settle: in American spelling the onset's title becomes GRAY, the same as the ending called GRAY (endings.js). I kept it because the game calls the depression "the gray" (THE GRAY LIFTS, stress.js, DEP-2's diary), but you may want to retitle one of them.
- Frau Pichler stays in narration, since she has no speaker id. No new speakers or named NPCs.

### Fix pass
- Most similes are gone. Each scene keeps at most one, for pain or noise: the hamstring going "twang like a guitar string", the pachinko noise turning your head white "like TV static", panting "like a dog" on the back stairs, pressing on the nothing "the way you'd press a bruise". In the scenes you edited I only took similes out: the sandbox, the sand draining from your arms, "the day is waiting" (the prompt is now "Ten past six."), the weight that "shifts over and makes room".
- LIGHTER: Khan's goodnight mail was "forty little hearts and suns" and capitals. It's now a formal mail with no emoji, to match your Khan edits. The depression no longer lands "like a sack of wet cement". It's "the heaviness", and "It doesn't land." is now "It doesn't come."
- The NUMB card's subtitle now says what Numb does, like your DEPRESSED one: "Stress lands half as hard. Self-worth stops rising, and bonds grow half as fast." (from game.js). Put "Nothing good does either" back if you'd rather the card keep its mood.
- For you to decide: THE FLAT still has the stain "shaped a bit like Bavaria" and Khan calling it a goat. It's the kind of bit you cut elsewhere (the crack shaped like a river, the goats in Khan's prayer line), but you edited that scene, so I didn't touch it.
- No premises replaced. Every edge is already a plain bad night: the alarm, the track, the vending machine, the betting window, the konbini.

### Round three
- NOTHING: Khan's fast speech, the one Lüft can't lip-read, now says she'd have dragged the driver out and bled him on the curb for the goddesses. Lüft only catches "truck" and "goddesses". LIGHTER: she's been cutting at the shelf for the gray ("I have plenty of hand left"), Lüft says "Dude.", and her goodnight mail says she hasn't eaten since Tuesday.
- In your scenes, one Khan line each: BEHIND DORMITORY B, she pricks her thumb over the milk bowl after smelling the beer (she still says nothing); THE FLAT, she'd bleed the goat for the goddesses if he ever stopped being on her side.
- The three LIFT_CARD subtitles now say what the lift does, "Depressed is gone. Stress lands normally again.", to match your DEPRESSED card. "The world is at a normal volume." and "You beat your sister." were flavor.
- The twelve "ride it out" LOCK lines stay as Lüft talking herself out of it, because the meter behind them (Self-worth, or Khan's bond) is hidden on purpose and can't be printed as a number. Say if you want plain requirements there instead.

## FLORA_SEES · Flora at the greenhouse window (shared beat)
⟨plays: not an event of its own. In BEHIND DORMITORY B, after either drink choice, one time in three, if you've met Flora and it's 2003 or earlier (she's gone after that) · suspicion Flora +1⟩

[DEP-0073] The greenhouse light is on. Through the fogged-up glass Flora straightens up from her seed trays and looks right at you, then at the can, then goes back to her seedlings very slowly, and you know she saw exactly what it was.

## luft.depr.onset · GRAY
⟨plays: the first turn of the Program, early January 2002, your first night in Room 214 (older saves get it on their first Program turn) · adds Depressed⟩
[DEP-0086] TITLE: GRAY
[=DEP-0086b] SUB: Room 214 · lights out
⟨if: Program year 1, first turn⟩
  [DEP-0089] Khan falls asleep with a rosary in her hands, unbothered, unlike you.
  [DEP-0090] You lie on the new bed in the clothes you’ve had on since Ibaraki, your hair still smelling like the train. You’ve got Seat 7 in the Program and a trainer with a stopwatch, and you wait to feel something about it.
⟨else⟩
  [DEP-0092] Lights out. You lie on your bed in the clothes you trained in and wait to feel something about the day.
[DEP-0094] Nothing comes. What comes instead is the thing from Ibaraki, the one that kept you in bed from the radio exercises to the five o’clock song, while your grandmother left a tray outside your door at noon and took it away full at night.
[DEP-0095] You’d hoped it lived in that house, in the tatami and the paper doors, and that it would stay there when you left.
[=DEP-0096] voice: Did you really think it was the house?
[DEP-0097] It got on the last train with you, and now it’s sitting on the end of this bed like it’s your best damned friend, making everything weigh twice what it should.
[NEW] It’s depression. You know the word. You’ve just never said it out loud to anybody, because nobody likes a self-diagnosis.
⟨if: hyperacusis⟩
  [DEP-0098] The radiator knocks, and every knock lands in your back teeth. You count them until the window goes gray.
⟨else⟩
  [DEP-0098b] You lie there until the window goes gray.
⟨effects: adds Depressed⟩
[=DEP-0100] CARD: DEPRESSED
[DEP-0100b] SUB: Stress lands twice as hard, and some days it forces you to pick actions without choice.

## luft.depr.edge.alarm · SIX O'CLOCK
⟨plays: at the start of a turn while Depressed (and not deaf), stress 10+, in Room 214 or a flat of your own. Like every edge, it only comes when one is due (8 turns after the last one when you're steady, 4 when Frayed, 3 when Strained, 2 when Breaking, never right after a breakdown), and then rolls 15% · a forced choice: every way out lowers stress and costs something⟩
[=DEP-0113] TITLE: SIX O’CLOCK
[=DEP-0113b] SUB: Morning
[=DEP-0116] The alarm goes at six. You turn it off and lie there.
[DEP-0117] You slept nine hours and woke up heavier than you went to bed. Your hair’s stuck to your face. You haven’t washed it since Sunday.
⟨if: at Tracen, with hyperacusis⟩
  [DEP-0118] Down on the track somebody’s already doing strides. You can hear every footfall from up here, each one a little tap on your eardrum, and your legs don’t give one single damn about any of them.
⟨if: in a flat of your own⟩
  [=DEP-0119] The flat is cold. The kettle is four steps away, and four steps is a lot this morning.
[DEP-0120] PROMPT: Ten past six.
  [=DEP-0121] CHOICE: Pull the blanket over your head.
  ⟨not offered on a race day · skips today's day action · stress −12, energy +10, standing −2⟩
    [DEP-0122] You stay under it while the light crawls across the ceiling. You get up once, to pee, and get right back in. You don’t eat.
    ⟨if: Program⟩
      [DEP-0124] At four a note slides under the door in Hisame’s blocky capitals: TRACK. SIX. TOMORROW. She’s underlined TOMORROW twice, so she’s angry, and probably worried too.
      ⟨bond Hisame −2⟩
  [=DEP-0129] CHOICE: The bottle in your boot.
  ⟨only if you're drinking (alcohol 15+), at Tracen · alcohol +8, stress −10, ¥1,500⟩
    [DEP-0130] It’s a flat little bottle of shōchū, clear Japanese liquor, basically cheap vodka. You pour two fingers into your toothbrush mug before you’ve brushed your teeth and drink it in one go.
    [DEP-0131] It burns going down. After a minute your arms feel a little lighter, not all the way, but enough to get your boots on.
    ⟨if: Khan sleeps here, half the time · suspicion Khan +1 (she says nothing yet)⟩
      [DEP-0132] Khan comes back from the showers and stops in the doorway with the towel still on her head. She sniffs, once, and looks at your toothbrush mug the whole time she’s drying her hair, without a word. She simply hums, staring behind her suddenly as if a friend started talking to her. She murmurs, ‘I know.’, before continuing on with her day. Gossip with her spiritual friend, or whatever. It gets under your skin.
  [=DEP-0135] CHOICE: The bottle under the sink.
  ⟨only if you're drinking (alcohol 15+), in a flat of your own · alcohol +8, stress −10, ¥1,500⟩
    [DEP-0136] It’s the four-liter jug of shōchū from the discount store, cheap clear liquor with a handle like milk. You drink it at the sink out of a teacup, while the kettle you never filled sits there cold.
    ⟨if: Khan lives with you, half the time · suspicion Khan +1 (she says nothing yet)⟩
      [DEP-0137] Khan pads in behind you for the kettle and stops with her hand out. She breathes in through her nose with a slight pause in her step, then, she fills the kettle and stands with her back to you until it boils.
  [=DEP-0140] CHOICE: Get up and run until it stops.
  ⟨energy −25, stress −14, STA +3⟩
    ⟨if: at Tracen⟩
      [DEP-0141] You go out in yesterday’s clothes, no watch, no warm-up, and run laps of the outer track until your lungs are louder than your head.
    ⟨else⟩
      [DEP-0142] You go out in yesterday’s clothes, no watch, no warm-up, and run along the river until your lungs are louder than your head.
    ⟨one time in three⟩
      [DEP-0143] Somewhere past the hour, something at the back of your thigh goes twang like a guitar string snapping, and you hop home on one leg.
      ⟨injury, 2 turns⟩
      [=DEP-0143b] NAME: Strained hamstring
    ⟨otherwise⟩
      [=DEP-0144] You stop when your legs stop. Your head stays quiet for most of an hour.
  [=DEP-0147] CHOICE: Count to sixty. Then get up.
  ⟨locked unless your self-worth is up (45+), or Khan sleeps here and her bond is 60+ · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0147b] LOCK: Sixty, then up, then what? …No.
    [=DEP-0148] You count to sixty with your eyes open. Then you do it again.
    [DEP-0149] Somewhere in the fourth sixty you put one foot on the floor, and then the other. You even wash your hair.

## luft.depr.edge.track · THE TRACK
⟨plays: turn start while Depressed, stress 40+, at Tracen; 15% once an edge is due⟩
[=DEP-0158] TITLE: THE TRACK
[=DEP-0158b] SUB: 04:00
[DEP-0161] You give up on sleep at a quarter to four, pull your jacket on over your pajamas, and go down to the track.
[DEP-0162] The floodlights are off and the rail’s soaking wet. Out on the infield the sprinklers tick around, and at this hour, with nothing else awake, even your ears can stand them.
[CUT DEP-0163] Something has to give before six. You don’t know what yet.
[=DEP-0164] PROMPT: The rail is cold under your hands.
  [=DEP-0165] CHOICE: Run until something gives.
  ⟨energy −30, stress −16, STA +4, SPD +2⟩
    [DEP-0166] 2,000 meters, then another 2,000, then another. You stop counting after the fifth.
    ⟨one time in two⟩
      [=DEP-0167] Somewhere on the far turn your left shin starts to burn. You keep going, because at least it’s something to listen to that isn’t you.
      ⟨injury, 3 turns⟩
      [=DEP-0167b] NAME: Shin splints
    ⟨otherwise⟩
      [=DEP-0168] The sun comes up while you’re flat on your back on the wet grass with your heart banging away. Your head is completely empty. It’s the best you’ve felt all week.
  [=DEP-0171] CHOICE: The can in your jacket pocket.
  ⟨only if you're drinking (alcohol 15+) · alcohol +8, stress −10, ¥600⟩
    [DEP-0172] It’s a tall can of beer from the machine behind Dormitory B. You bought it last night for later, and you honestly don’t remember deciding to.
    [DEP-0173] You drink it sitting on the rail, warm and flat by now, while the lights come on one by one in the dorm windows across the track.
    ⟨if: Program, half the time · suspicion Hisame +1, bond Hisame −2⟩
      [DEP-0175] At six Hisame comes through the gate and stops 10 meters off. She looks at the can, then at you, and writes something on her clipboard.
      [NEW] trainer: Throw that out. Warm-up in ten, kid.
  [=DEP-0180] CHOICE: Go back to bed and stay there.
  ⟨not offered on a race day · skips today's day action · stress −10, energy +8, standing −1⟩
    [DEP-0181] You climb the stairs again and get into bed in your running shoes and your wet jacket. That’s the day.
  [=DEP-0184] CHOICE: Hold the rail and let it come.
  ⟨locked unless your self-worth is up (45+) · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0184b] LOCK: Stand here and feel all of it? On purpose? No.
    [=DEP-0185] You stand there with both hands on the rail.
    [DEP-0186] It’s bad, and then it’s bad for longer than you thought anything could be, and then the first girls come jogging out for the six o’clock session and you’re still on your feet, holding the rail.

## luft.depr.edge.machine · BEHIND DORMITORY B
⟨plays: turn start while Depressed, stress 50+, at Tracen; 15% once an edge is due⟩
[=DEP-0195] TITLE: BEHIND DORMITORY B
[=DEP-0195b] SUB: 22:40
[DEP-0198] You don’t remember putting your shoes on. You’re standing in front of the vending machine behind Dormitory B in your pajamas, the one with beer on the bottom row, and the coins are already warm in your hand.
⟨if: hyperacusis⟩
  [DEP-0199] It hums at fifty hertz, the same low note day and night.
[=DEP-0200] PROMPT: The beer button is lit.
  [=DEP-0201] CHOICE: One can.
  ⟨alcohol +8, stress −10, ¥600⟩
    [DEP-0202] You drink it on the back step. It takes about four minutes for your chest to loosen up.
    ⟨FLORA_SEES⟩
  [=DEP-0206] CHOICE: Keep feeding it.
  ⟨alcohol +16, stress −18, ¥1,800, energy −8, honor −1⟩
    [DEP-0207] Three. Four. You line the empties up on the step. Somewhere in the fourth you start crying, not about anything, it just leaks out of you, and you keep drinking right through it. They’re ugly sobs, and you have to wipe your tears and face before going back to the dormitories.
    ⟨FLORA_SEES⟩
    ⟨if: Khan sleeps here, half the time · suspicion Khan +1 (she says nothing yet)⟩
      [DEP-0209] You get back after midnight and sleep on the floor in your shoes. In the morning Khan steps over you to get to her shelf, stops halfway, and breathes in. You hear her kneel and pray over the milk bowl with your name in every line, and you keep your eyes shut until she’s gone.
  [=DEP-0212] CHOICE: Walk past it and keep walking.
  ⟨energy −20, stress −10⟩
    [DEP-0213] You walk out the gate in your pajamas and all the way around the outside of the Tracen fence, twice. It’s past two when you get back, with a blister on each heel.
  [=DEP-0216] CHOICE: Put the coins back in your pocket.
  ⟨locked unless your self-worth is up (45+), or Khan sleeps here and her bond is 60+ · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0216b] LOCK: Go back up and lie there wanting it? No.
    ⟨if: Khan sleeps here and her bond is 60+⟩
      [DEP-0218] You put them away, go back upstairs and sit on the end of Khan’s bed in the dark, because you can’t face your own. She wakes, squints at you, and pulls her feet in to make room.
      [NEW] khan: (in a sleepy croak) Bad night? Sit, then. Sit as long as you need. I’ll pray you a nice dream.
      [DEP-0219] She’s asleep again inside a minute. You stay there with her feet against your hip until the wanting eases off.
    ⟨else⟩
      [DEP-0221] You put the coins back in your pocket one at a time, and stand there with your hand over them until the wanting eases off.

## luft.depr.edge.window · WINDOW FOURTEEN
⟨plays: turn start while Depressed, stress 40+, living in Japan, in a month with meetings at Tokyo Racecourse (February, May, June, October, November); 15% once an edge is due⟩
[=DEP-0232] TITLE: WINDOW FOURTEEN
[=DEP-0232b] SUB: Tokyo Racecourse · Sunday
⟨if: at Tracen⟩
  [DEP-0235] It’s Sunday, and the racecourse twenty minutes down the road is full.
⟨else⟩
  [DEP-0235b] Sunday, and the racecourse at Fuchū is full.
⟨if: hyperacusis⟩
  [DEP-0236] !! The fanfare starts, and seventy thousand people cheer over the top of it.
  [NEW] You’ve got both earplugs in, and the cheer still gets through and makes your head ache.
[DEP-0237] You were going to spend the day with a pillow over your head. Instead you’re in line at window fourteen, one of the betting windows under the grandstand, with thirty thousand yen in an envelope.
[DEP-0238] The clerk doesn’t ask how old you are.
[=DEP-0239] clerk: Next.
[=DEP-0240] PROMPT: The eleventh race goes off in nine minutes.
  [=DEP-0241] CHOICE: All of it on number seven.
  ⟨¥30,000, gambling +10, stress −12⟩
    [=DEP-0242] For two minutes and twenty-six seconds you don’t feel anything at all.
    ⟨random, variant 1 · ¥75,000 back, gambling +4⟩
      [=DEP-0244] Seven is last at the top of the straight and wins by a neck. The window pays you out in ten-thousand-yen notes, and your hands don’t shake once while you count them.
    ⟨random, variant 2⟩
      [DEP-0245] Seven finishes eleventh. You fold the ticket up as small as it’ll go. You had plans for that money. You can’t remember what they were.
    ⟨random, variant 3⟩
      [DEP-0246] Seven gets beaten by a nose. The photo goes up on the big board, and the board takes forever, and then it’s the other number, and thirty thousand yen is gone.
  [=DEP-0250] CHOICE: A thousand yen, just to hold a ticket.
  ⟨¥1,000, gambling +4, stress −6⟩
    [DEP-0251] You hold the ticket all the way around, and for two and a half minutes it’s the only thing you think about.
    ⟨random, one of three · variant 1 pays ¥4,000⟩
      [=DEP-0252] It comes in at four to one.
      [=DEP-0252b] It doesn’t come in.
      [=DEP-0252c] It doesn’t come in.
  [=DEP-0255] CHOICE: The beer stand under the grandstand.
  ⟨alcohol +10, stress −12, ¥1,500⟩
    [DEP-0256] Two plastic cups of draft beer by the trash cans, with the men who lost on the tenth race.
    ⟨if: you've won a graded race, half the time · standing −2⟩
      [DEP-0258] A man with a racing paper keeps glancing over. He looks at your cup, then folds the paper back to your picture, and you know somebody’s going to hear about this by tomorrow.
  [DEP-0263] CHOICE: Step out of line.
  ⟨locked unless your self-worth is up (45+) · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0263b] LOCK: Walk away with the envelope still full? …No.
    [DEP-0264] You step out of line and stand against a pillar with the envelope in both hands, and let the eleventh go off without you.
    [DEP-0265] The roar goes up and comes back down, and the envelope’s still full. You don’t feel any better. You walk home holding onto it with both hands the whole way.

## luft.depr.edge.konbini · THE KONBINI
⟨plays: turn start while Depressed, stress 40+, living in Japan; 15% once an edge is due⟩
[=DEP-0274] TITLE: THE KONBINI
[=DEP-0274b] SUB: 02:10
[DEP-0277] The konbini on the corner, the convenience store that never shuts, is the only lit thing for two streets.
[DEP-0278] You don’t need anything. You go in for the lights, and for the night clerk, who says irasshaimase, welcome in, so quietly it doesn’t hurt.
[DEP-0279] You walk the aisles twice. The third time around you stop at the fridge with the cup sake, single servings of sake in a glass jar with a peel-off lid.
[=DEP-0280] PROMPT: The clerk is pretending not to watch you.
  [=DEP-0281] CHOICE: Two cup sakes, and a rice ball so it looks like shopping.
  ⟨alcohol +9, stress −10, ¥700⟩
    [DEP-0282] He rings them up without once looking at your face. Maybe he’s being kind, maybe he’s just tired, and either way you could hug him for it.
    [DEP-0283] You drink the first one on the wall outside in four gulps and the second slower.
  [=DEP-0286] CHOICE: Buy nothing. Go home to bed and stay there.
  ⟨not offered on a race day · skips today's day action · stress −10, energy +10, standing −1⟩
    [DEP-0287] You sleep until three in the afternoon, wake up with drool dried on the pillow, and decide that counts as the day.
  [=DEP-0290] CHOICE: Run home the long way. The very long way.
  ⟨energy −25, stress −14, STA +3⟩
    [DEP-0291] Out past the cemetery and back through streets you’ve never seen, until you’re properly lost and the sky’s going pale over the rooftops.
    ⟨one time in three⟩
      [DEP-0292] At the bottom of a dark street you come down on the edge of the curb, and your ankle rolls right over.
      ⟨injury, 2 turns⟩
      [=DEP-0292b] NAME: Turned ankle
    ⟨otherwise⟩
      [=DEP-0293] You get home at five and fall asleep in your shoes.
  [=DEP-0296] CHOICE: A rice ball. Just a rice ball.
  ⟨locked unless your self-worth is up (45+) · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0296b] LOCK: Walk past the sake like it isn’t there? Can’t. No.
    [DEP-0297] You buy a tuna mayo rice ball and eat it on the wall outside, slowly, all of it, with nothing to wash it down. It’s the first thing you’ve eaten since lunch yesterday.
    [DEP-0298] Then you walk home and go to bed, and you actually sleep.

## luft.depr.edge.pachinko · PACHINKO
⟨plays: turn start while Depressed, stress 60+, living in Japan; 15% once an edge is due⟩
[=DEP-0307] TITLE: PACHINKO
[DEP-0307b] SUB: Fuchū-Honmachi
[DEP-0310] There’s a pachinko parlor across from Fuchū-Honmachi station, and you’ve crossed the street to stay away from its doors every day since you got here.
[NEW] ~ Pachinko is pinball stood on its end. You feed little steel balls into a machine, and if they drop in the right holes it spits out more, which you swap for prizes, which a window around the back swaps for cash.
[=DEP-0311] Today you walk straight in.
⟨if: hyperacusis⟩
  [DEP-0313] !! The doors slide open, and the noise of the whole parlor hits your ears.
  [DEP-0314] Ten thousand steel balls rattling through three hundred machines, each one playing its own jingle, and a man on a microphone who never stops for breath. Your teeth hurt so bad you’d rather be back on the stairs in Bavaria.
  [DEP-0315] Then your head goes white, like TV static, and you can’t hear yourself think, and goddesses, that’s what you came for.
⟨else⟩
  [DEP-0317] Three hundred machines and ten thousand steel balls, all going at once. There’s no room left in your head for anything else, and that’s what you came for.
[CUT DEP-0319] The old woman on the next stool doesn’t look up. Nobody in here looks at anything but the balls.
[=DEP-0320] PROMPT: There’s an empty stool by the window.
  [=DEP-0321] CHOICE: Buy a tray. Then another one.
  ⟨¥8,000, gambling +10, stress −14, fracture +4⟩
    [=DEP-0322] You sit there for three hours and watch the balls fall.
    ⟨random, variant 1 · ¥14,000 back⟩
      [DEP-0324] Around four the machine lights up and pays out, steel balls pouring into your tray. The man next to you claps you on the back. You barely feel it.
    ⟨random, variant 2⟩
      [DEP-0325] The trays go, and then the money goes. You walk out at dusk, and the whole street sounds muffled.
    ⟨random, variant 3 (the same line again, so losing comes up two times in three)⟩
      [DEP-0326] The trays go, and then the money goes. You walk out at dusk, and the whole street sounds muffled.
  [=DEP-0330] CHOICE: Back outside. The machine by the bike racks sells beer.
  ⟨alcohol +8, stress −10, ¥600⟩
    [DEP-0331] You drink a can with your back against the parlor wall, which is still shaking a little from everything going on inside it.
  [DEP-0334] CHOICE: Turn around and walk back out.
  ⟨locked unless your self-worth is up (45+) · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0334b] LOCK: Leave? It’s finally quiet in your head. No.
    [DEP-0335] You make yourself walk out. The doors slide shut behind you, and the whole week comes back at once.
    [DEP-0336] You stand there while people step around you, until it’s only very bad. Then you walk home.

## luft.depr.edge.stairs · THE BACK STAIRS
⟨plays: turn start while Depressed, stress 60+, at Tracen; 15% once an edge is due⟩
[=DEP-0345] TITLE: THE BACK STAIRS
[=DEP-0345b] SUB: Dormitory B · 23:50
[DEP-0348] Dormitory B has a back stairwell nobody uses after ten, four flights of concrete under a green exit sign. It’s ten to midnight, about the time it was on the east staircase, and you come down anyway.
[=DEP-0349] You count them on the way down, the way you count every staircase. Forty-eight. You count again to make sure. Forty-eight.
[DEP-0350] Then you turn around and run back up as hard as you can.
[=DEP-0351] PROMPT: Your legs are already burning.
  [=DEP-0352] CHOICE: Up and down until your legs quit.
  ⟨energy −30, stress −16, STR +3, STA +2⟩
    [=DEP-0353] Up, down, up. You lose count of the trips somewhere in the twenties, but every flight is still twelve steps, every time, and you count every one.
    ⟨one time in two · fracture +3⟩
      [=DEP-0355] Somewhere past the thirtieth trip down, your foot misses the edge of a step.
      [DEP-0356] For half a second you’re on the east staircase in Bavaria with a hand between your shoulder blades. Then you’re on the landing gripping the rail, with your ankle swelling up over your sock, and you’re crying, the ugly kind with your mouth open, for ten whole minutes.
      ⟨injury, 2 turns⟩
      [=DEP-0357] NAME: Turned ankle
    ⟨otherwise⟩
      [=DEP-0358] At one in the morning your legs fold on the bottom step, and you sit there soaked through, panting like a dog under the exit sign.
  [=DEP-0361] CHOICE: Sit down on the landing and don’t get up.
  ⟨not offered on a race day · skips today's day action · stress −10, energy +6, standing −2⟩
    [DEP-0362] You’re still there at seven when the cleaner comes in. She mops around you, does the next flight, comes back and mops around you again, and neither of you says good morning.
    [=DEP-0363] You go up to bed at noon and stay in it.
  [=DEP-0366] CHOICE: Sit down and breathe, the way Dr. Ono showed you.
  ⟨locked unless your self-worth is up (45+), or Khan sleeps here and her bond is 60+ · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0366b] LOCK: Breathing exercises. Like that ever fixed anything. No.
    [DEP-0367] You sit with your head between your knees and do the breathing Dr. Ono, the ear doctor, taught you for the gate. In for four, hold for four, out for eight.
    [DEP-0368] It takes forty minutes. You walk back up slowly, one step at a time, and you don’t count them, not one.

## luft.depr.edge.river · THE TAMA
⟨plays: turn start while Depressed, stress 40+, living in Japan; 15% once an edge is due⟩
[=DEP-0377] TITLE: THE TAMA
[=DEP-0377b] SUB: The riverbank · afternoon
[DEP-0380] The Tama River runs along the bottom of Fuchū, wide and brown and slow, and the wind off it covers most of the noise, even the trains rattling over the bridge.
[DEP-0381] You came down to train. You’ve been sitting on the concrete steps for an hour with your laces undone.
[=DEP-0382] PROMPT: The light’s already going.
  [=DEP-0383] CHOICE: Run to Futako-Tamagawa and back.
  ⟨energy −35, stress −18, STA +5⟩
    [DEP-0384] It’s 17 kilometers there and 17 back. You know that before you start, and you start anyway.
    ⟨one time in three⟩
      [DEP-0385] By the turn your knee is clicking on every stride. You walk the last 8 kilometers.
      ⟨injury, 2 turns⟩
      [=DEP-0385b] NAME: Sore knee
    ⟨otherwise⟩
      [=DEP-0386] You get back in the dark with salt dried white on your face and nothing at all left to think with.
  [DEP-0389] CHOICE: A can from the machine by the baseball fields.
  ⟨alcohol +8, stress −10, ¥600⟩
    [DEP-0390] It’s grapefruit chūhai, cheap liquor cut with soda so it tastes like juice, and you drink it on the steps while a boys’ team does fielding drills, very badly and very seriously.
  [=DEP-0393] CHOICE: Stay on the steps.
  ⟨not offered on a race day · skips today's day action · stress −10, energy +6, standing −1⟩
    [DEP-0394] You’re still there when the floodlights come on over the baseball fields, and still there when they go off.
  [=DEP-0397] CHOICE: Tie your laces.
  ⟨locked unless your self-worth is up (45+) · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0397b] LOCK: Train? Like this? Look at you. No.
    [=DEP-0398] You tie your left shoe. It takes a while. Then the right one.
    [DEP-0399] You jog half your session, very slowly, and you don’t stop, and you decide that counts.

## luft.depr.edge.flat · THE FLAT
⟨plays: turn start while Depressed, stress 40+, living in a flat of your own after the Program (hailed no one, or expelled); 18% once an edge is due⟩
[=DEP-0408] TITLE: THE FLAT
[=DEP-0408b] SUB: 03:00
⟨if: expelled (the room over Mrs. Kanda's noodle shop)⟩
  ⟨if: hyperacusis⟩
    [DEP-0412] Mrs. Kanda’s noodle shop downstairs shut at two, but its extractor fan is still going, and you can hear every blade of it chopping into the bones behind your ears.
  ⟨else⟩
    [DEP-0413] Mrs. Kanda’s noodle shop downstairs shut at two. The flat still smells of pork broth, the way your clothes always do now.
⟨else (the room over the laundromat)⟩
  ⟨if: hyperacusis⟩
    [DEP-0415] The coin laundry downstairs never closes. Somebody’s left a dryer going with what sounds like sneakers in it, and it thumps under your floorboards every two seconds, and every thump lands in your jaw.
  ⟨else⟩
    [DEP-0416] The coin laundry downstairs is still lit. Somebody’s left a dryer going, and the floor is faintly warm.
[DEP-0418] You haven’t slept. You’ve been lying on the floor since eleven in a T-shirt you’ve worn for three days, looking at a water stain on the ceiling shaped a bit like Bavaria if you squint. You’ve been squinting for hours.
[=DEP-0419] PROMPT: Three in the morning.
  [=DEP-0420] CHOICE: The bottle in the fridge.
  ⟨only if you're drinking (alcohol 15+) · alcohol +10, stress −12, ¥1,500⟩
    [DEP-0421] It’s shōchū, the cheap clear stuff, basically Japanese vodka. You drink it lying on the floor, straight from the neck, and don’t wipe what spills down your chin.
    ⟨if: Khan lives with you, half the time · suspicion Khan +1 (she says nothing yet)⟩
      [DEP-0422] In the morning Khan kisses the top of your head on her way to the kettle and stops halfway through, with her nose in your hair, breathing in. Then she makes the tea without singing, and you know she smelled it.
  [DEP-0425] CHOICE: The mahjong parlor by the station is open until five.
  ⟨¥12,000, gambling +10, stress −12⟩
    [DEP-0426] Three old men and a table that clacks every time anyone moves. Mahjong is a tile game, like rummy with a hundred extra rules. They stop taking you seriously after one hand.
    ⟨random, variant 1 · ¥20,000 back⟩
      [=DEP-0428] You win the last hand of the night on a tile you didn’t know was a tile.
    ⟨random, variants 2 and 3 (the same line, so losing comes up two times in three)⟩
      [=DEP-0429] You lose steadily and politely until five.
      [=DEP-0430] You lose steadily and politely until five.
  [=DEP-0434] CHOICE: Stay on the floor.
  ⟨not offered on a race day · skips today's day action · stress −10, energy +8, standing −1⟩
    [DEP-0435] The stain goes from gray to yellow to gray again. You’re still watching it at dusk.
  [=DEP-0438] CHOICE: Get up off the floor.
  ⟨locked unless your self-worth is up (45+), or Khan lives with you and her bond is 60+ · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0438b] LOCK: Get up and do what? Nothing. No.
    ⟨if: Khan lives with you and her bond is 60+⟩
      [DEP-0440] Khan finds you there when she gets up for water. She doesn’t ask. She lies down on the floor next to you with her head by yours and squints up at the stain.
      [NEW] khan: (low, for her) That’s not Bavaria, cutie. That’s a goat. There’s his horns, and his little beard, and that bit’s him eating your Bavaria. He’s a good goat. He’s on my side, and if he ever isn’t, he goes in the pot.
      [NEW] player: …It’s Bavaria, dude.
      [DEP-0441] It’s a goat, a bit. The two of you stay there on the floor arguing about it until you’re both cold enough to go to bed.
    ⟨else⟩
      [=DEP-0443] You get up and fill the kettle. You drink the tea standing at the window while the street goes blue, and the first bicycle goes past, and then the paper boy.

## luft.depr.edge.bells · HALF PAST FOUR
⟨plays: turn start while Depressed, stress 10+, living at the Institute in Bavaria after hailing the house; 22% once an edge is due⟩
[=DEP-0453] TITLE: HALF PAST FOUR
[=DEP-0453b] SUB: The Institute
[DEP-0456] The bells go at half past four, two of them, and two hundred pairs of steel-soled boots hit the stone floors of the Institute, the house’s own racing school.
⟨if: hyperacusis⟩
  [DEP-0457] !! Both bells ring right over your bed.
[DEP-0458] You used to be awake by ten past, waiting for the first note. This morning you lie under the eiderdown with your hair in a greasy knot and listen to the whole house go to work without you.
[=DEP-0459] PROMPT: The corridor empties.
  [=DEP-0460] CHOICE: Stay under the eiderdown.
  ⟨not offered on a race day · skips today's day action · stress −12, energy +10, standing −3, honor −2⟩
    [DEP-0461] By breakfast your name is chalked on the absence board outside the refectory, where every squire walking past can read it, and they all do.
    ⟨if: you've met König⟩
      [DEP-0462] At noon somebody rubs it out. A minute before, you heard König’s boots go down the stairs, and you’d know that stride anywhere. The head of the whole house came down to wipe your name off a blackboard, and you don’t know what to do with that.
  [=DEP-0465] CHOICE: Down to the yard. Run until you can’t feel your feet.
  ⟨energy −25, stress −14, STA +3⟩
    ⟨if: November to March⟩
      [=DEP-0466] There’s frost on the rail, like there always was.
    ⟨else⟩
      [=DEP-0466b] The rail is wet with dew, and the yard still smells of yesterday’s rain.
    [=DEP-0467] You run the yard in the dark until your own breath is the only thing you can hear.
    ⟨one time in three⟩
      [=DEP-0468] On the far corner your feet go out from under you on the wet stone.
      ⟨injury, 2 turns⟩
      [=DEP-0468b] NAME: Bruised hip
    ⟨otherwise⟩
      [DEP-0469] When the squires come out for first lesson you’re bent double by the gate, soaked through, and every one of them stares.
  [=DEP-0472] CHOICE: The bottle behind the wardrobe.
  ⟨only if you're drinking (alcohol 15+) · alcohol +9, stress −11, ¥800⟩
    [DEP-0473] Obstler, clear fruit schnapps from Frau Pichler’s kiosk in the village, the cheap kind that tastes of pears and burns all the way down. You drink it from the bottle with the window open over the courtyard so the room won’t smell.
    ⟨if: you've met König, one time in three · suspicion König +1⟩
      [DEP-0475] At noon König passes you on the stairs and stops one step below, which makes you the same height. She breathes in, looks up toward your room, where you left the window open, then back at you. You can see her working it out, and you go on up the stairs before she’s done.
  [=DEP-0480] CHOICE: Get up. Late, but up.
  ⟨locked unless your self-worth is up (45+), or Khan is with you and her bond is 60+ · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0480b] LOCK: Up like a good little squire? For who? No.
    [=DEP-0481] You get up at a quarter to five, late, and walk into the yard with your back straight, because that’s the one part you can still do.
    [=DEP-0482] It isn’t much. It gets you as far as breakfast.

## luft.depr.edge.kiosk · THE KIOSK
⟨plays: turn start while Depressed, stress 40+, in Bavaria; 18% once an edge is due⟩
[=DEP-0491] TITLE: THE KIOSK
[=DEP-0491b] SUB: The village station · 21:00
[DEP-0494] You walked down the hill to the village for stamps. The kiosk by the station is pulling its shutter halfway down, and you duck under it before you’ve even thought about why.
[DEP-0495] Frau Pichler has known you since you were small enough to get lifted up onto her counter for a sweet. She looks at your Institute coat, then at your face, which you haven’t washed since yesterday, and waits.
[DEP-0496] Behind her the little single-shot bottles of schnapps stand in rows, and under the glass counter there’s a fan of scratch cards.
[=DEP-0497] PROMPT: She has her hand on the shutter.
  [=DEP-0498] CHOICE: Four of the little bottles, for the walk.
  ⟨alcohol +9, stress −11, ¥800⟩
    [DEP-0499] She puts them in a paper bag and counts your change into your palm with her mouth gone thin, and you know she’s thinking about the little girl on the counter, and so are you.
    [=DEP-0500] You drink two before the first bend and the other two at the top, looking down at the station lights.
    ⟨if: you've met König, one time in three · suspicion König +1⟩
      [DEP-0502] Somebody in the village tells somebody at the Institute. At supper König looks at you down the whole length of the table, once, for longer than she needs to, and you look at your soup until she stops.
  [=DEP-0507] CHOICE: Scratch cards. A row of them.
  ⟨¥6,000, gambling +8, stress −10⟩
    [DEP-0508] You scratch them on the counter with a ten-cent coin while she sweeps around your feet.
    ⟨random, variant 1 · ¥15,000 back⟩
      [DEP-0510] The seventh one comes up three little pink pigs in a row, the lucky ones. Frau Pichler counts it out to you from the till, slowly.
    ⟨random, variant 2⟩
      [DEP-0511] Every one of them is nothing. You leave the gray curls of foil on the counter, and she sweeps those up too.
  [=DEP-0515] CHOICE: Run back up the hill. Don’t stop at the bend.
  ⟨energy −25, stress −14, STA +3⟩
    [DEP-0516] You run it in your coat in the dark, 3 kilometers of switchbacks, with the stamps in your fist.
    ⟨one time in three⟩
      [=DEP-0517] On the last bend your foot goes down a rut you’ve known about since you were eight.
      ⟨injury, 2 turns⟩
      [=DEP-0517b] NAME: Turned ankle
    ⟨otherwise⟩
      [=DEP-0518] At the gate you’re sick into the hedge, and then you feel much better.
  [=DEP-0521] CHOICE: Just the stamps.
  ⟨locked unless your self-worth is up (45+), or Khan is with you and her bond is 60+ · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0521b] LOCK: Just stamps, with all those bottles right there? No.
    [DEP-0522] You buy the stamps. She gives you a sweet from the jar with your change, a raspberry one, same as when you were small, and you’re out under the shutter before you start crying in front of her.
    [DEP-0523] You walk back up the hill with it in your cheek. It’s the first time in weeks anybody’s been nice to you without wanting something back.

## luft.depr.edge.wettburo · THE WETTBÜRO
⟨plays: turn start while Depressed, stress 40+, in Bavaria; 18% once an edge is due⟩
[=DEP-0532] TITLE: THE WETTBÜRO
[=DEP-0532b] SUB: By the station
[DEP-0535] The Wettbüro, the betting shop by the village station, sits between the kiosk and a bakery that shut years ago. There’s English racing on all three televisions, and a man behind the glass who never looks up.
[DEP-0536] Nobody from the Institute would set one steel sole in here, and that’s most of what you like about it.
[DEP-0537] PROMPT: Newmarket, the 3:40.
  [=DEP-0538] CHOICE: Everything in your wallet on number four.
  ⟨¥25,000, gambling +10, stress −12⟩
    ⟨random, variant 1 · ¥60,000 back, gambling +4⟩
      [=DEP-0540] Four gets up on the line. The man behind the glass counts out your winnings and looks up, once, at your face.
    ⟨random, variant 2⟩
      [DEP-0541] Four fades into fifth. You stay for the 4:15 anyway, with nothing on it.
    ⟨random, variant 3⟩
      [=DEP-0542] Four is never in it. You leave the slip on the counter.
  [=DEP-0546] CHOICE: A Weißbier from the kiosk next door. Then another.
  ⟨alcohol +10, stress −12, ¥900⟩
    [DEP-0547] Weißbier is cloudy Bavarian wheat beer. You drink yours on the bench outside the dead bakery, where the bus stops twice an hour and nobody gets off.
  [=DEP-0550] CHOICE: Walk back the long way, over the hill.
  ⟨energy −25, stress −14, STA +3⟩
    [DEP-0551] 9 kilometers in the wrong shoes. By the top of the hill your heels are bleeding into your socks, and you’re glad of it, because it’s something to think about.
  [=DEP-0554] CHOICE: Watch it with nothing on it.
  ⟨locked unless your self-worth is up (45+) · stress −6, energy −5, self-worth +1, WIL +3⟩
  [DEP-0554b] LOCK: Watch it with a full wallet and not bet? No.
    [=DEP-0555] You stand at the back with your hands in your pockets and your wallet still full.
    [DEP-0556] Four wins, of course. You call it a bastard under your breath most of the way up the hill, in German and then in Japanese.

## LIFT_CARD · the card that closes each lift
⟨plays: the full-screen card at the end of LIGHTER, NORMAL VOLUME and THE WALK BACK. Each scene gives it its own subtitle.⟩

[DEP-0566] CARD: THE GRAY LIFTS

## luft.depr.lift.khan · LIGHTER
⟨plays: at the start of a turn while Depressed, once you and Khan are Together (romance stage 3+, so Program year 3 at the earliest) · removes Depressed⟩

[=DEP-0572] TITLE: LIGHTER
[=DEP-0572b] SUB: Five in the morning
⟨if: Khan sleeps here⟩
  ⟨if: hyperacusis⟩
    [DEP-0575] Khan is kneeling at the shelf in the dark, humming the dawn prayer into her cupped hands instead of drumming it, so it won’t wake you. It always wakes you, and she knows, and she does it for you every morning anyway.
  ⟨else⟩
    [=DEP-0576] The floorboards creak as Khan gets up to pray, and you wake.
⟨else⟩
  [DEP-0578] You wake at five with your keitai, the flip phone everyone here carries, open on the pillow at last night’s mail from Khan: “Goodnight, my gloomy one. I will pray for you until I fall asleep. I have not eaten since Tuesday, so they will listen. You will sleep! Do not argue.”
[DEP-0580] You lie there and wait for the heaviness to come down on you, the way it does the second you remember who you are. It’s come every morning since the stairs, in Ibaraki, in Room 214.
[DEP-0581] It doesn’t come.
[DEP-0582] It’s still there when you go looking, just further off. You could go find it. You don’t want to.
[=DEP-0583] You lift your arm to see. It weighs what an arm weighs.
⟨if: Khan sleeps here⟩
  [=DEP-0585] A laugh gets out of you, once, into your sleeve.
  [DEP-0586] khan: (without turning around) Did you just laugh? You did! At five in the morning! You sulky little miracle. Oh, goddesses, did you hear that? She laughed! I’m telling all three of you, and the Second one twice, because she never believes a word I say about this girl.
  [=DEP-0587] player: Don’t you dare.
  [DEP-0588] She’s already telling them, hands up. Then she climbs into your bed and gets right in your face.
  [NEW] khan: Is it gone? The heavy thing. Tell me the truth. If it isn’t, I’ll keep cutting for it at the shelf until it is. I have plenty of hand left.
  [NEW] player: Dude.
  [NEW] khan: Is it gone?
  [NEW] player: I don’t know. I think so. Get off, you’re on my hair.
⟨else⟩
  [DEP-0590] A laugh gets out of you, once, into the pillow. Then you read her mail again.
⟨effects: removes Depressed · then LIFT_CARD with this subtitle⟩
[DEP-0593] Depressed is gone. Stress lands normally again.

## luft.depr.lift.adapt · NORMAL VOLUME
⟨plays: at the start of a turn while Depressed, once adaptation is over 90 · removes Depressed⟩

[=DEP-0599] TITLE: NORMAL VOLUME
[=DEP-0599b] SUB: Morning
⟨if: in Bavaria⟩
  [DEP-0602] The bells go at half past four, both of them, and then the boots. You’re halfway into your socks before you notice you didn’t brace for any of it, for the first time since the stairs.
⟨else, if: at Tracen⟩
  [DEP-0604] On the way to the track you cut through the quad, where the brass band is practicing. You’ve gone the long way around that quad since the intake ceremony and that goddess-damned tuba.
  [DEP-0605] The tuba is flat. Really flat. You stop in the middle of the quad and listen to it go wrong, with your hands at your sides and nothing hurting, and you start laughing, right there in front of the whole band.
⟨else⟩
  [DEP-0607] The busker outside Fuchū station is murdering the same song on his trumpet as always.
  [DEP-0608] You stop and listen to the whole thing with your hands in your pockets, every sour note, and none of it hurts. You drop a hundred yen in his case.
[DEP-0610] Dr. Ono said your brain had turned the gain up and forgotten to turn it back down. All those months of drills and earplugs, and at some point it finally did, and you never noticed.
[=DEP-0611] With the noise down there’s room in your head. You can hear yourself think, and what you think, standing there, is that you’re hungry.
[DEP-0612] You go and get breakfast, and you eat all of it, and you can’t remember the last time you finished a plate without somebody watching you do it.
⟨effects: removes Depressed · then LIFT_CARD with this subtitle⟩
[DEP-0614] Depressed is gone. Stress lands normally again.

## luft.depr.lift.konig · THE WALK BACK
⟨plays: straight after your reaction to the race, the first time you beat König in a race she ran while you're Depressed (an after-race pool event, so story.js's CHECK still plays first) · removes Depressed⟩

[=DEP-0622] TITLE: THE WALK BACK
[=DEP-0622b] SUB: After the race
[DEP-0624] You’re halfway down the tunnel under the stands before you notice.
[DEP-0625] Your legs are shaking and the crowd’s still going above you, loud enough that the concrete hums. Under all that, for the first time since Ibaraki, you don’t feel heavy.
[DEP-0626] Zugzwang König, your sister, a head taller than anybody else in the field, crossed the line behind you. Behind you.
[DEP-0627] You wait for the voice to say luck, or say she let you. It doesn’t say anything.
[NEW] player: I beat her. Holy shit. I beat her.
[DEP-0628] You want to sleep for a week. Then you want to do it all again.
⟨effects: removes Depressed · then LIFT_CARD with this subtitle⟩
[DEP-0630] Depressed is gone. Stress lands normally again.

## luft.depr.lift.numb · NOTHING
⟨plays: at the start of the turn after OVERLOAD, if you turned the dial all the way up (Silence: you're deaf) while still Depressed · swaps Depressed for Numb⟩

[=DEP-0636] TITLE: NOTHING
[=DEP-0636b] SUB: The week after
[NEW] It’s been a week since you turned Khan’s tape player up to thirty and the world went quiet for good.
[DEP-0638] The gray is gone too.
[DEP-0639] You wait for something else to come instead, the fear or the stairs or anything. Nothing does.
⟨if: Program⟩
  [DEP-0641] You eat breakfast and you train. In class the clock over the blackboard ticks without a sound, and you watch the second hand go around and feel about it exactly what you feel about everything now, which is nothing.
⟨else⟩
  [DEP-0643] You eat breakfast and you train. You feel about both exactly what you feel about everything now, which is nothing.
[=DEP-0645] You keep pressing on it the way you’d press a bruise. It doesn’t hurt anywhere.
⟨divider⟩
⟨if: in Japan⟩
  [DEP-0648] On Thursday you cross Kōshū Kaidō, the big road through Fuchū, without looking. A delivery truck stops so hard it leaves rubber on the road. You see the driver’s mouth going behind the windshield, and you don’t hear a thing.
⟨else⟩
  [DEP-0650] On Thursday you cross the village road without looking. A tractor stops so hard its trailer slews across both lanes. You see the farmer’s mouth going in the cab, and you don’t hear a thing.
[=DEP-0652] You keep walking. Your heart doesn’t even speed up.
⟨if: Khan is around (the Program, or she followed you after the hailing)⟩
  [DEP-0654] Khan was a step behind you. When you look around she’s frozen on the curb with both hands over her mouth.
  [DEP-0655] She catches up, grabs your sleeve and turns you to face her, so you can read her lips.
  [DEP-0656] khan: (slowly, shaping every word big so you can read it) You didn’t look.
  [=DEP-0657] player: No.
  [DEP-0658] You smile at her, because her face is honestly very funny right now, all scrunched up and white, and somewhere far off you know it shouldn’t be.
  [DEP-0659] She lets go of your sleeve fast.
  [=DEP-0660] khan: Don’t. Eureka, don’t smile at me like that.
  [NEW] khan: That truck nearly put you all over the road! And you’re smiling at me like I told a joke. If he’d hit you, I’d have dragged him out of his cab and broken his hands, and bled him on the curb for the goddesses, and I’d have meant every drop! Say you were scared. Lie to me if you have to, you awful little ghost. Just say it.
  [NEW] player: Slower, dude. You went too fast. I got “truck” and “goddesses.”
  ⟨if: Khan sleeps where you sleep⟩
    [DEP-0661] That night she doesn’t pray, not one word, and she has never once skipped. She sits up in bed with the lamp on and watches you sleep, all night, and you sleep fine.
⟨else⟩
  [=DEP-0663] Nobody you know saw it. You find you don’t mind that either.
⟨effects: swaps Depressed for Numb⟩
[=DEP-0666] CARD: NUMB
[DEP-0666b] SUB: Stress lands half as hard. Self-worth stops rising, and bonds grow half as fast.
