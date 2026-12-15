# PRO · js/content/paths/eureka_luft/prologue.js · Prologue (chapters I–IX, before the Program)

## Notes for the author
- Your three Director lines are kept exactly as you typed them (PRO-0359, PRO-0363, PRO-0369).
- Spießkönig is “your stepmother” in narration now (PRO-0035, PRO-0036), per CONTINUITY section 0. Lüft calls her “Mother” once, formally, to her face (new line in V). PRO-0036 has the house saying she’s König’s mother and not yours, so when Lüft says “I’m not your daughter” in V she’s throwing the house’s own words at her.
- Glosses added at first mention: the Institute (and that it’s the Akademi), Raceumas, the name Weber and why the blood comes through mothers, squire and the oath, Heiress, Head of Estate, the Wall, the codex, hyperacusis, the Galopprennbahn, katakana, tatami, sake, the radio exercises, Tracen and the Star Exchange Program.
- The oath, as the gloss in PRO-0036 words it: “keep the house’s code and train under her until she releases you.” That’s my wording, built from the study’s glossary and Spießkönig’s line at the car. Please check it, because every later writer will echo it.
- New: the gate ritual (“Blink three.” / “Aye.” / “Set.” / the horn) at the junior trial in II, the first gate in the game, back when she loved the noise. It’s narration because there’s no starter speaker id. It pays off in V, where just hearing “Blink three” locks her up.
- “(whispering)” and “(two rooms away)” are taken off each line and said once in narration (study 11.1). SCRIPT_FORMAT says bracketed directions stay. I went with the study.
- The drive home in IV: “For the lorry?” is the line the study flags as a novelist’s one-liner, so Lüft now asks him not to use the blinker, and Leon says sorry out loud and then cries. The whole lorry exchange is gone.
- The curse branch in V now has Lüft promise to burn the house down, because story.js’s intake scene has König say “You said you’d burn the house down.”
- The stairs: the four clue choices are untouched, and nothing new hints at who it was. König’s vow and “I haven’t found who it was. I will.” stay.
- The voice’s “You do.” (PRO-0180) was a setup-and-payoff ending, so IV now ends on the voice counting the pipes for her till the bells.
- It’s about 30% longer than before (3,409 words to about 4,450), almost all of it glosses, Lüft talking back, and saying out loud what a gesture means. Where a line only got longer for style, I put the old line back.
- Small invented details. Strike any you don’t like: the Duchess title comes with a sapphire ribbon (sets up the ribbon in V), König knocking a chair over in front of the elders, König opening the phone call in German (“Ich bin’s”), the grandparents’ back-door aside (the carwash line), old Sakuma at the fish market (he’s named in depth/money.js), the Director’s girl from Lyon being “very nice”.
- “Goddesses” never comes up in the prologue, so Khan can introduce them in STO. The Director says “heavens”.
- Lüft’s age at the stairs isn’t given anywhere (CONTINUITY says never). The study’s voice sheet says fourteen, so that needs settling at some point.

### Reviewer
- What “Blink three” / “Aye” / “Set” mean is now glossed here, at the junior trial, the ritual’s first appearance; STO-1 only glossed it in the Coronation Race, years later, so that gloss is gone. Check the meaning (three seconds to the doors; “Aye” = ready), since every later scene leans on it.

### Fix pass
- Cut 13 similes from your edited scenes and said the plain thing instead: the regiment falling out of bed, the tack on every seat, the rope, the chewing gum, the starting-gate bedsprings, waiting “to be slapped”, the church bell, the kicked dog, the stray cat, and the rest. In scenes you’ve edited I touched nothing else.
- IV now has one picture left, your “like a baby shakes a rattle”, plus the squire’s “toddler at the fireworks”, which is an insult she’d really say.
- VII: your grandmother’s “You have his face” used to come “like she’s pointing out a stain”. Now she “doesn’t mean it kindly”. Check that’s how you read her.
- VI (ELEVEN HOURS), the one prologue scene you hadn’t edited, needed little: the engine “settles on one note” instead of finding it, and the man “falls straight asleep” instead of “as if somebody switched him off”.

### Round three
- No changes. Khan isn’t in the prologue and no horse words are left. The two LOCK lines are lockText, which the engine shows in the inner voice instead of the requirement (engine/scenes.js:150), so they stay in her voice.

## luft.pro.1 · I. SQUIRE
⟨plays: prologue turn 1 of 9, the very first scene of a new Eureka Lüft game · sets: stance, lesson⟩
[=PRO-0008] TITLE: I. SQUIRE
[=PRO-0008b] SUB: Königsstätten Bayern Institute for Raceumas · Bavaria
[PRO-0010] Two bells at 04:30, one right after the other, and then two hundred pairs of steel-soled boots hit the stone floors of the Institute at once.
[NEW] ~ The Institute is the house’s racing school, the Königsstätten Akademi on paper, and “Raceumas” is the house’s stiff old word for runners.
[PRO-0011] You’ve been awake since ten past four, like always. You like being awake already when the bells go, so you catch the very first note.
[NEW] On the way to the yard, two squires, girls in training like you, start up behind you, a lot louder than they think.
[=PRO-0013] whisper1: That’s her. The Weber girl.
[PRO-0014] whisper2: Sorry, the Duchess. Didn’t you hear? She’s a duchess now.
[PRO-0015] whisper1: Duchess of what? Everyone knows the blood’s fake. Her mother was some…
[PRO-0016] whisper2: Shh! She can hear you..!
[PRO-0017] ~ You can. Your ears have already swiveled back toward them.
[NEW] Weber is your father’s name. In Königsstätten the blood comes through the mothers, and yours was a Japanese woman he never married.
⟨choice, no prompt⟩
  [=PRO-0019] CHOICE: Turn around and stare at them until they leave.
  ⟨CHA +8, WIL +6 · stance: cold⟩
    [PRO-0020] They last about four seconds. One of them drops a glove and doesn’t dare bend down for it.
  [=PRO-0021] CHOICE: Say nothing and run an extra lap.
  ⟨STA +12, WIL +4 · stance: quiet⟩
    [PRO-0022] You don’t give them a thing. You just keep walking, already planning the extra lap you’ll run before anyone else is out.
  [=PRO-0023] CHOICE: “My blood is as real as yours. It just comes from somewhere else.”
  ⟨CHA +10, INT +6 · stance: sharp⟩
    [=PRO-0024] whisper2: What’s that supposed to mean?
    [PRO-0024b] player: Don’t question me.
[PRO-0027] konig: Eureka. Mother is waiting.
[PRO-0028] That’s your sister, Zugzwang König, the Heiress, and one day, everything shall be hers, and you, her right hand woman. She’s a head taller than both of them, and she only has to turn around for them to snap up straight like puppets.
[=PRO-0029] konig: You two. The Wall, until I say stop. I won’t say it before breakfast.
[=PRO-0030] whisper1: Yes, Heiress.
[NEW] ~ The Wall is the squires’ punishment. You run the estate’s back wall until whoever sent you says stop.
[=PRO-0031] konig: Don’t thank me, Eureka. It was untidy. I don’t like untidy.
[NEW] player: I wasn’t gonna–
[PRO-0032] She’s already walking off, fast, the way she always does when she’s done something nice for you and wants you to think she was just passing.
⟨bond König +5⟩
[PRO-0035] Your stepmother is standing in the middle of the training yard with her hands behind her back, and there’s frost on every rail.
[PRO-0036] ~ That’s Spießkönig, the Head of Estate. The house calls her König’s mother and not yours, and she has never once agreed. You both swore her the squire’s oath to keep the house’s code and train under her until she releases you.
[=PRO-0037] spiesskonig: Good morning, both of you. Zugzwang, your left heel is lazy. Eureka, you’re holding your breath again. Breathe.
[NEW] player: I am breathing.
[PRO-0038] spiesskonig: A Königsstätten racer doesn’t outrun the field. Anyone fast can do that, until she isn’t. We make the field slower. We get into their heads and stay there.
[=PRO-0039] spiesskonig: You are both my squires, so you will both learn it, and the house can think what it likes. Pick today’s lesson.
⟨choice, no prompt · sets: lesson⟩
  [=PRO-0041] CHOICE: The Gaze: how to make a runner feel you behind her.
  ⟨CHA +10, WIL +8⟩
  [=PRO-0042] CHOICE: The Pace: how to take a race by setting its tempo.
  ⟨INT +10, STA +8⟩
  [PRO-0043] CHOICE: The Form: how to run with your joints at every perfect bend possible.
  ⟨STR +10, SPD +8⟩
[PRO-0045] You run it, and your sister runs it beside you, stride for stride, same as every morning.
[=PRO-0046] spiesskonig: Better. You are both better than you were on Monday. That isn’t good enough yet, and I’m proud of you. Again.

## luft.pro.2 · II. THE DUCHESS
⟨plays: prologue turn 2 · sets: her running style⟩
[=PRO-0052] TITLE: II. THE DUCHESS
[=PRO-0052b] SUB: Galopprennbahn Königsstätten · a junior trial
[PRO-0054] They gave you the title when you were twelve. It comes with no land and no money, just a sapphire ribbon, and half the house says “Duchess” like a crown and the other half with a rather ill tone for being forced to say it. There’s been a very large split regarding your existence, and it’s been hard to tell who’s an ally or not.
[PRO-0055] Your father, Leon Weber, says it like he’s sorry. He says most things to you like he’s sorry, and you’re pretty sure it’s you he’s sorry about.
[=PRO-0056] leon: Your stepmother will be in the stand. I’ll be... nearby.
[PRO-0057] ~ He’ll sit halfway between his wife and the seat your mother would have taken, so nobody can say he picked a side.
[PRO-0059] The junior trial is 1600 meters on the house track, the Galopprennbahn, with sapphire-and-gold bunting snapping in the wind and twelve squires walking out to the gates.
[PRO-0060] Every Königsstätten racer has steel plates in her soles, so the girl beside her hears every stride and starts to worry. On the walk out, twelve pairs of them ring on the concrete.
[NEW] At the gates the starter calls it like every starter in the world. “Blink three.”
[NEW] “Aye.”
[NEW] “Set.”
[NEW] Then the horn, and the gates bang open, and back then you loved that sound more than anything.
[=PRO-0061] PROMPT: How do you run it?
  [=PRO-0062] CHOICE: From the front. Nobody gets a breath.
  ⟨style: front · SPD +12⟩
    [PRO-0062b] You take the lead in the first 200 meters and keep it the whole way, ugly, elbows out, and not one of them gets past you.
  [=PRO-0063] CHOICE: On the leader’s shoulder, waiting for her to crack.
  ⟨style: stalker · INT +8, SPD +6⟩
    [PRO-0063b] You sit on her shoulder for 1200 meters and listen to her breathing turn ragged, and then awful. Then you go.
  [=PRO-0064] CHOICE: From the pack, with one clean run at the end.
  ⟨style: closer · STR +8, STA +6⟩
    [PRO-0064b] You’re ninth at the turn and first at the line, and the whole stand jumps up at once.
  [=PRO-0065] CHOICE: From the very back, where they forget about you.
  ⟨style: deep · STA +10, WIL +4⟩
    [PRO-0065b] You sit dead last for a whole kilometer, and then the field starts coming back to you one girl at a time.
[=PRO-0068] You win.
[=PRO-0069] konig: You ran like one of us. Your left hand was sloppy at the turn, and your finish was better than mine was at your age. Those are both facts. Don’t make a face.
[=PRO-0070] player: I am one of us.
[=PRO-0071] konig: I know. I said so first.
[PRO-0072] She says that last part so quietly nobody else could have heard it, and it’s the best thing anyone says to you all year.
⟨bond König +8, honor +5⟩

## luft.pro.3 · III. FORTY-ONE STEPS
⟨plays: prologue turn 3 · adds the hyperacusis trait and plays the game’s first noise quicktime event (12 seconds) · sets: stairsClue, which story.js picks up later⟩
[=PRO-0079] TITLE: III. FORTY-ONE STEPS
[=PRO-0079b] SUB: The east staircase · 23:52
[=PRO-0081] The east staircase of the Institute has forty-one steps. You counted them the week you arrived, because you count everything.
[PRO-0082] It’s late, and you’re coming down in your socks, boots in hand, so the steel won’t wake anyone.
[=PRO-0083] Someone else on the stairs isn’t being so careful.
[=PRO-0085] Footsteps behind you, in no hurry.
[=PRO-0086] Then a hand between your shoulder blades.
[=PRO-0089] White.
⟨adds trait: hyperacusis⟩
[=PRO-0092] !! The clock on the wall ticks right inside your skull.
[=PRO-0093] Somebody drops a pen. You feel it in your teeth.
[=PRO-0094] nurse: Can you hear me? Eureka? Blink if you can hear me.
[PRO-0095] You can hear her. You can hear her heartbeat too, and the fluorescent tube over the bed dying on a note you didn’t know existed. Your ears are pinned to your skull and won’t come up.
[PRO-0096] nurse: You hit your head very hard, and it’s damaged your inner ear. It’s called hyperacusis. Your brain’s stopped turning sounds down, so they’re going to be very big for a while.
[=PRO-0097] player: How long is a while?
[PRO-0098] The nurse writes something on your chart and doesn’t answer.
[PRO-0100] Later, when they ask what you remember about the stairs, you think about the hand.
⟨choice, no prompt · sets: stairsClue · nothing in the prologue says who it was⟩
  [=PRO-0102] CHOICE: Lilies. Whoever it was smelled of lilies.
  [=PRO-0103] CHOICE: Boots with steel in the soles. One of ours.
  [=PRO-0104] CHOICE: Somebody was humming.
  [=PRO-0105] CHOICE: Nothing. There’s nothing there.
[PRO-0108] Your sister comes at night, when the ward is quiet. She’s left her boots in the corridor so the clattering won’t hurt you. You’ve never seen her take them off for anyone.
[NEW] She whispers the whole time, quieter than you’ve ever heard her talk.
[PRO-0109] konig: The nurses say I can’t stay. I told them who I am. They said they don’t care, so I’m staying until they find someone who does.
[PRO-0110] konig: I’ll find out who did it. I swear it on the oath.
[PRO-0111] konig: Does it hurt? You don’t have to answer. I’m asking it badly.
[NEW] player: Yeah. Everything does, Koni’.
[NEW] konig: I… Then I’ll stop talking. I’m not leaving, though.
[NEW] player: Thanks.
⟨bond König +10⟩

## luft.pro.3b · IV. TWO BELLS
⟨plays: prologue turn 4 · the inner voice (“???”) speaks for the first time and sets voiceAwake, so from here on it can cut in uninvited⟩
[=PRO-0119] TITLE: IV. TWO BELLS
[=PRO-0119b] SUB: A clinic in Munich · then the Institute
[=PRO-0121] Your father drives you to a specialist in Munich. Twice on the autobahn he starts to say something and then doesn’t.
[=PRO-0122] The specialist puts you in a booth with headphones on and gives you a button on a cord.
[=PRO-0123] He tells you to press it when a tone gets uncomfortable. He says “uncomfortable” twice, as if you might mix it up with “painful.”
[PRO-0124] The first tone is so quiet you aren’t sure it’s there, and you press the button anyway. By the fifth you’ve stopped letting go of it, the blare ringing you like a baby shakes a rattle.
[PRO-0126] He turns the chart around to show your father. There’s a dotted line on it where most people start to wince, and your line is nowhere near it. It’s scarily far up away from that preset average.
[=PRO-0127] leon: Does it get better?
[PRO-0128] The doctor says some people get used to it. Your father asks how many, and the doctor starts talking about earplugs.
[PRO-0129] He has your ears cast in cold pink silicone and tells you to wear the plugs whenever things are loud.
[PRO-0130] Everything is loud, so you wear them all the time. They’re uncomfortable, and feel irritating 24/7, but it soothes the ache, if only ever so slightly.
[PRO-0132] On the drive home the turn signal ticks every time your father changes lanes, and every tick hurts. He sees your face in the mirror and stays behind a gravel truck for the last 40 kilometers.
[=PRO-0133] leon: I’m sorry.
[PRO-0134] player: Papa, it’s fine. Just… don’t use the blinker.
[PRO-0135] leon: I won’t. I’m sorry. I’m so sorry, Eureka.
[PRO-0136] He cries a little after that, as softly as he can. The radio’s off because of you, so you hear all of it, and you let him think you can’t.
[PRO-0138] Your first night back, you lie in your own bed on the second floor and listen to the Institute.
[PRO-0139] The pipes knock. Three doors down a girl turns over, and her bedsprings squeal. Somebody downstairs is crying into her pillow, trying not to make a sound, and you hear all of it.
[=PRO-0140] You put the plugs in. Now you can hear your own blood.
[PRO-0142] You’re awake at ten past four, like always. Now you lie there for twenty minutes, dreading the bells.
[=PRO-0143] The first bell goes off over the dormitory roof, then the second.
[PRO-0144] Then two hundred pairs of steel-soled boots hit the stone floors at once, and it comes straight through the plugs and the pillow.
[=PRO-0146] Spießkönig puts you back on the yard that week, the same as she would anyone.
[=PRO-0147] Every stride rings off the frost. You run with the plugs in and your hands clamped over them, which isn’t a way anybody can run.
[=PRO-0148] whisper1: Look at her. Hands over her ears like a toddler at the fireworks.
[=PRO-0149] whisper2: Shh. She can hear you.
[PRO-0150] whisper1: Pff. She can hear everything now.
[=PRO-0151] konig: Boots off. All of you. The yard trains in stockings today.
[PRO-0152] whisper2: B-But… Heiress! It’s minus four!
[PRO-0153] konig: Then you best hope it warms up, squire.
[PRO-0154] For one morning, two hundred girls slap around the track in wet wool, and you can hear every one of them hating you for it, and it’s still the quietest morning since the hospital.
[PRO-0155] The next day the boots are back on. The elders say the boots of iron are in the codex, the house’s book of law, and the codex doesn’t bend for anyone.
[=PRO-0156] konig: That was untidy of them. I’ll think of something else.
[NEW] player: Please don’t.
[=PRO-0157] PROMPT: The yard, every morning.
  [=PRO-0158] CHOICE: Run it anyway, hands over your ears.
  ⟨WIL +6, stress +6⟩
    [=PRO-0159] You finish last every morning, some mornings a whole lap down, but you finish.
  [=PRO-0160] CHOICE: Run at night instead, when the yard is empty.
  ⟨STA +6, stress +3⟩
    [=PRO-0161] Nobody times you. After a week you stop timing yourself.
  [=PRO-0162] CHOICE: Stop going.
  ⟨stress −4, self-worth −1⟩
    [=PRO-0163] Nobody comes to fetch you. You wait two days to be sure.
[=PRO-0166] You lose sleep an hour at a time. By the third week you sleep from two until the bells, on a good night.
[PRO-0167] You lie in the dark and count the pipes knocking. It gives the noise somewhere to go. Crying the noise away doesn’t work, you’ve tried it much too many times. It just rings right back into your brain.
[=PRO-0168] ~ Thirty-eight. Thirty-nine.
[=PRO-0169] voice: Forty.
⟨sets voiceAwake · self-worth −2⟩
[=PRO-0171] You stop counting. It doesn’t.
[=PRO-0172] voice: Forty-one. Then the floor.
[PRO-0174] It’s your own voice, the one you count in, except it isn’t tired like you are, and you never told it to say anything. What the fuck?
[=PRO-0175] ~ It’s fine, it’s only the pipes, they’re the same pipes as last winter and I slept through them every single night last winter, I just have to stop listening..!
[=PRO-0176] voice: Then stop. Go on. I’ll wait.
[=PRO-0177] player: Shut up.
[PRO-0178] You said that out loud. Shit, is anyone listening?
[PRO-0179] voice: Haha. The whole floor’s going to know the Duchess talks to herself, now!
[PRO-0180] You lie there with the pillow over your head until the bells, and it counts the pipes for you the whole time.
[NEW] You feel like this voice is going to make a lot of decisions for you until you can get it to go away.

## luft.pro.4 · V. THE CODEX
⟨plays: prologue turn 5 · sets: parting (König greets her differently at the Tracen intake because of it), and the oath · standing −40⟩
[=PRO-0186] TITLE: V. THE CODEX
[=PRO-0186b] SUB: The Head of Estate’s study
[PRO-0188] You race again four times. By the second, just hearing “Blink three” locks up your whole body.
[PRO-0189] When the gates bang open and the horn blares above them, it goes straight through your skull. You’re a full second late every time, and you finish behind girls you used to lap.
[PRO-0191] Spießkönig’s study is dark wood and no clock. She had the clock taken out the week you came home from the hospital, because of the ticking, and she has never once mentioned it.
[=PRO-0192] spiesskonig: Sit down, Eureka. Properly. Back straight.
[NEW] player: Yes, Mother.
[PRO-0193] spiesskonig: The codex is clear. A squire who can’t complete her squireship is released from the house. You have raced four times since the hospital, and you have lost four times, and the codex doesn’t ask why. It never has.
[PRO-0194] spiesskonig: I asked it to bend. I went to the elders and I asked. It doesn’t bend for daughters, Eureka. Not even for mine. I want you to know that I asked.
[=PRO-0195] player: I’m not your daughter.
[PRO-0196] She doesn’t answer that. She looks at you like you hit her, and then down at the desk.
[=PRO-0197] spiesskonig: You are released, Eureka.
[PRO-0199] Your sister is out in the corridor, standing very straight, and you can tell from her face she heard every word.
⟨choice, no prompt · sets: parting⟩
  [=PRO-0201] CHOICE: Beg her to fight for you.
  ⟨bond König +10, stress +15 · parting: begged⟩
    [NEW] player: Z-Zugzwang, please. You’re the Heiress, they listen to you. Talk to them. Talk to her. Please–
    [PRO-0203] konig: I did. Every night for a month. I shouted at the elders and I shouted at Mother. I knocked a chair over.
    [=PRO-0204] konig: I lost.
    [PRO-0205] You’ve never once heard her say she lost anything, not even a game of chess.
  [=PRO-0207] CHOICE: Curse the house, and her with it.
  ⟨rivalry König +25, bond −15 · parting: cursed⟩
    [PRO-0209] player: F..Fuck the codex! Fuck the house! And fuck you, for standing there and letting them do it!
    [PRO-0210] You say a lot more, about the elders and the damned fucking codex, and coming back one day to burn the whole house down. She takes every word standing still, the way the house taught her to take a blow.
    [PRO-0211] konig: Are you finished?
    [=PRO-0212] player: I haven’t started.
  [=PRO-0214] CHOICE: Say nothing. Leave the Duchess’s ribbon on her pillow.
  ⟨WIL +10, bond König +5 · parting: ribbon⟩
    [PRO-0215] You’re gone before she finds it. She never tells you that she slept with it around her wrist for over two months.
[=PRO-0218] There’s a car at the gate with your bag already in it.
[PRO-0219] Spießkönig is standing beside it.
[=PRO-0220] spiesskonig: You both squired under me. The codex can release you from the house. It can’t release you from my oath. Only I can do that, and I won’t.
[=PRO-0221] spiesskonig: Keep your back straight on the plane, and eat something. Don’t make me regret this.
⟨sets oath · standing −40⟩

## luft.pro.4b · VI. ELEVEN HOURS
⟨plays: prologue turn 6 · second noise quicktime event (takeoff) · sets: planeBottle if she takes the bottle⟩

[=PRO-0228] TITLE: VI. ELEVEN HOURS
[=PRO-0228b] SUB: Frankfurt to Narita · overnight
[=PRO-0230] Somebody at the house booked you a window seat right over the left engine.
[=PRO-0231] !! The engine spools up for takeoff and keeps on getting louder.
[PRO-0232] Somewhere over Poland the engine settles on one note. It stays there for the next ten hours.
[=PRO-0233] The plugs turn the roar into a hum. The hum comes in through the window frame and settles in the bone behind your ear.
[=PRO-0234] You can’t decide whether whoever booked the seat meant it. You think about that most of the way across Russia.
[PRO-0236] Every forty minutes the drinks cart comes down the aisle on a squeaky wheel, and you hear it from six rows off.
[PRO-0237] The man in the aisle seat drinks four of the little bottles of red wine with dinner and falls straight asleep.
[PRO-0238] His face doesn’t move. A baby two rows back screams from somewhere over Siberia all the way to the Sea of Japan, and he doesn’t hear a second of it, and you hear every second.
[=PRO-0239] PROMPT: Eleven hours.
  [=PRO-0240] CHOICE: Count things. Rows of seats, rivets on the wing.
  ⟨INT +4, stress +4⟩
    [PRO-0241] You get to nine thousand and something, lose your place, and start again from one, because starting from where you think you were would be cheating.
  [=PRO-0242] CHOICE: Lean your head on the window and let it shake you.
  ⟨stress +8, adaptation +2⟩
    [=PRO-0243] It rattles your teeth for an hour. Then, for about ten minutes, you can almost stand it. Then you can’t.
  [=PRO-0244] CHOICE: Watch the man sleep. Work out how he does it.
  ⟨stress +4 · sets planeBottle⟩
    [PRO-0246] When the cart comes around again, the attendant leaves a fifth bottle on his tray. He doesn’t wake up for it.
    [=PRO-0247] You put it in your coat pocket. You don’t know why.
    [PRO-0248] voice: Yeah, you do. He slept through a screaming baby.
[=PRO-0252] You don’t eat anything. You keep your back straight the whole way, because she told you to.
[=PRO-0253] voice: Back straight on the plane. Eat something. She was very clear about the plane.
[PRO-0254] voice: She didn’t say anything about after. Nobody’s got any plans for you after the plane.
[PRO-0256] Your grandmother faxed the house the train times in careful katakana, the blocky alphabet Japan keeps for foreign words. She didn’t sign it.
[=PRO-0257] You take three trains north. On the last one, the sea starts showing between the houses.

## luft.pro.5 · VII. SALT
⟨plays: prologue turn 7, summer 2001 · sets: coping, and her starting alcohol level⟩
[=PRO-0263] TITLE: VII. SALT
[=PRO-0263b] SUB: Your mother’s parents’ house · Ibaraki coast
[PRO-0265] Your mother’s parents live on the Ibaraki coast in a wooden house two streets from the sea, with paper doors and straw tatami mats. You met them once, when you were four.
[=PRO-0266] grandmother: You have his face.
[PRO-0267] She means your father. She says it at the door, before hello, and she doesn’t mean it kindly.
[PRO-0268] ~ Your mother isn’t here, and nobody will tell you where she is. There’s a clean square in the dust on the shrine shelf where a photograph used to stand.
[PRO-0270] grandfather: So. The German girl.
[=PRO-0271] grandfather: Our daughter’s shame.
[NEW] player: …Nice to meet you too.
[PRO-0272] Neither of them answers. They never raise their voices, and mostly they don’t talk to you at all.
[PRO-0274] There’s a paper carton of sake, cheap rice wine, in the cabinet under the kitchen sink.
[PRO-0275] You find out the first night, on the kitchen floor at two in the morning, that three cups of it turns the whole world down. Your morality flips as you do anything to keep yourself afloat mentally. So what if you’re a teenager? It was legal in Germany.
[PRO-0276] The clock, the sea, the cicadas and the hum of the refrigerator all go quiet and far away, and for the first time since the stairs, nothing hurts.
[=PRO-0277] PROMPT: How do you get through the months?
  [=PRO-0278] CHOICE: The cabinet, every night.
  ⟨alcohol +38, stress −10, WIL −6 · coping: cabinet⟩
    [=PRO-0279] You get very good at being quiet in a quiet house.
  [=PRO-0280] CHOICE: Run the beach at 3 a.m. until the waves are the only sound.
  ⟨alcohol +18, STA +15, SPD +5, adaptation +6 · coping: beach⟩
    [PRO-0281] The waves are loud, but they’re loud the same way every time, and after a while you can stand them. You still open the cabinet some nights. Not most.
  [=PRO-0282] CHOICE: Work the dawn fish market. Hate it. Keep going.
  ⟨alcohol +24, ¥60,000, STR +12, WIL +4 · coping: market⟩
    [PRO-0283] The market runs on shouting. You come home with shaking hands and full pockets, and a cup from the cabinet steadies the hands, and by the second month you’re shouting back at old Sakuma.

## luft.pro.5b · VIII. FIVE O’CLOCK
⟨plays: prologue turn 8, autumn into December 2001 · third noise quicktime event (the phone) · two choices are locked by low self-worth and show her talking herself out of them⟩
[=PRO-0290] TITLE: VIII. FIVE O’CLOCK
[=PRO-0290b] SUB: The same house · autumn, then winter
[=PRO-0292] The cicadas stop in September. You’d thought you would be grateful.
[=PRO-0293] Without them you can hear the rest of the house.
[PRO-0294] Your grandfather does the radio exercises at half past six every morning, a piano and a cheerful man counting to eight, with the volume right up. He’s going deaf. You’ve thought about asking him how.
[PRO-0295] And every day at five, the loudspeaker by the fishermen’s co-op plays a children’s song to send the kids home, and it comes straight through the walls, which, to be fair, are mostly paper, and makes your teeth ache.
⟨if: coping = beach⟩
  [=PRO-0297] You stop going down to the beach in October. The waves haven’t changed. You just can’t think what you’d be getting up for.
⟨if: coping = market⟩
  [PRO-0298] You quit the fish market in October. Old Sakuma pays you up to the day and doesn’t ask why, and you go home at eight in the morning and get into bed.
⟨if: coping = cabinet⟩
  [=PRO-0299] The cabinet under the sink is never empty for long. You’ve stopped wondering who fills it.
[=PRO-0300] You sleep through the day, between the radio exercises and the five o’clock song, and lie awake all night listening to the house.
[PRO-0301] Some days you don’t get dressed. Your grandmother leaves a tray outside your door at noon and takes it away full at night. You can’t tell if that’s caring or if she just doesn’t want a dead girl in her house.
[=PRO-0302] voice: Get up.
[PRO-0303] No.
[PRO-0304] voice: Haha. You’re right. What for?
[NEW] Whatever. Fuck, fine. I’ll get up.
[NEW] voice: Will you, now?
[=PRO-0305] PROMPT: Another morning. The radio exercises are on through the wall.
  [=PRO-0306] CHOICE: Lace up your boots and go for a run.
  ⟨locked unless self-worth 30+⟩
  [PRO-0306b] LOCK: Your boots are under the bed. Leave them there.
  [=PRO-0307] CHOICE: Write to your sister.
  ⟨locked unless self-worth 25+⟩
  [PRO-0307b] LOCK: Write what? “Still in bed”? …No.
  [=PRO-0308] CHOICE: Stay in bed.
  ⟨self-worth −1⟩
    [=PRO-0309] The song comes at five. You’re still there for it.
  [=PRO-0310] CHOICE: Go and sit on the sea wall until dark.
  ⟨stress −4⟩
    [=PRO-0311] You stay on the wall until the five o’clock song sends you home with the schoolchildren.
[=PRO-0314] In December the phone in the hall rings at six in the morning.
[=PRO-0315] !! The ring comes straight through the paper doors.
[=PRO-0316] grandmother: For you. It’s German.
[=PRO-0317] She holds the receiver out to you at arm’s length.
[PRO-0318] konig: Ich bin’s.
[NEW] It’s me, the old Bavarian way you two talked as kids, and your ears come up for the first time in weeks.
[PRO-0319] konig: It’s ten at night here. I’m in Mother’s study and she doesn’t know, so I’ll be quick.
[PRO-0320] konig: You don’t have to say anything. I only wanted to know if the number works. It was… err. On your grandmother’s fax.
[PRO-0321] You don’t say anything. Your throat won’t let you.
[PRO-0322] konig: Ah.. Goddesses, It works.
[NEW] She sounds so relieved it almost doesn’t sound like her.
⟨if: parting = cursed⟩
  [PRO-0323] konig: You can still shout at me, if you like. I understand.
⟨if: parting = begged⟩
  [=PRO-0324] konig: I’m still arguing with the elders. I’m still losing.
[=PRO-0325] konig: I haven’t found who it was. I will.
[=PRO-0327] konig: Eat something.
⟨choice, no prompt⟩
  [=PRO-0329] CHOICE: Say her name.
  ⟨bond König +4⟩
    [PRO-0330] player: Koni’...
    [=PRO-0330b] The line goes so quiet you think she’s hung up.
    [=PRO-0330c] konig: Yes. Good. Goodnight, Eureka.
  [=PRO-0331] CHOICE: Put the receiver down on the table and walk away.
  ⟨rivalry König +3, self-worth −1⟩
    [PRO-0332] From the end of the hall you can hear her saying your name, small and crackled, until the line goes dead.
[PRO-0335] Your grandparents sleep two rooms away, behind two sets of paper doors, and at night they talk in bed, very low, sure the house is asleep. You hear every word.
[PRO-0336] grandmother: How long will she stay?
[PRO-0337] grandfather: Until his family takes her back.
[NEW] grandmother: Did you lock the back?
[NEW] grandfather: I locked it.
[PRO-0338] grandmother: They won’t take her back.
[PRO-0340] grandfather: Then I don’t know.
[=PRO-0341] voice: Released again. You’re getting good at it.
⟨if: planeBottle⟩
  [=PRO-0342] The little bottle from the plane is still in your coat pocket. You never opened it.
[PRO-0343] You pack the boots first. If you’re getting sent away again, you’d rather do the leaving yourself.

## luft.pro.6 · IX. THE GATES
⟨plays: prologue turn 9, the last one before the Program · ends on the ENROLLED card, then Program Year 1 starts in Room 214⟩
[=PRO-0349] TITLE: IX. THE GATES
[PRO-0349b] SUB: Tracen Academy, Fuchū · 02:14
[PRO-0351] You catch the last train toward Tokyo with your bag and a carton of sake from under the sink, and no plan at all.
[PRO-0352] Somewhere around Kashiwa the plan turns into “the academy”. Tracen Academy in Fuchū, west Tokyo, the biggest racing school in Japan, and the only place in this country whose name you knew before you came. Something in you thinks you can recover, maybe. Go home, be honored again. And part of you wants to leave everything behind, and train for yourself. That’s for later you to worry about.
[=PRO-0354] The gates of Tracen Academy are shut.
[PRO-0355] You’ve been sitting with your back against them for an hour, the carton two-thirds gone, and you’ve thrown up two times into the flowerbed closest to the right side of the gate.
[=PRO-0357] Footsteps.
[=PRO-0358] You flinch so hard you hit your head on the gate.
[=PRO-0359] director: Aha! Oh! Sorry, sorry. I didn’t mean to... are you all right?
[PRO-0360] She’s a small woman in a long coat, holding a convenience-store bag. She crouches down to your level very slowly.
[PRO-0361] director: Goodness. You’re a long way from Bavaria, aren’t you?
[PRO-0362] player: How the hell do you know where I’m from?
[=PRO-0363] director: Your boots, dearie!
[PRO-0365] director: I read about you, you know. The Duchess of Königsstätten! The papers said such prodigious things, and then… just… so suddenly, not a word!
[PRO-0366] director: Now! A seat in the Star Exchange Program went empty this week. A very nice girl from Lyon broke her leg skiing, at the very apex of her youth, and the seat has to go to a foreign student, which is ridiculous, and I’ve spent three days trying to fill it. Three days!
[NEW] player: …What?
[PRO-0367] director: I’m thinking you join in her place. You’ve defiled my beautiful flowers, after all. Three years, racing for us. If you don’t win, they send you home.
[=PRO-0368] player: I don’t have a home.
[=PRO-0369] director: Well, Ms. Germany, you’d better win!
⟨choice, no prompt⟩
  [=PRO-0371] CHOICE: “I can still run.”
  ⟨WIL +12⟩
    [PRO-0371b] director: Oh, I believe you! You hit that gate very fast.
  [=PRO-0372] CHOICE: “I have nowhere else to go.”
  ⟨CHA +6, stress −10⟩
    [PRO-0372b] director: Well, now you have somewhere! Up you get, slowly. The paperwork can wait till morning.
  [=PRO-0373] CHOICE: “Don’t. I don’t want pity.”
  ⟨check: WIL 160⟩
    ⟨pass · WIL +8, CHA +6⟩
      [PRO-0374] director: Pity? Oh, heavens, no! I have a vacancy and you have legs, and the paperwork’s due Friday. Tazuna will have my head! Haha!
    ⟨fail · CHA +4⟩
      [=PRO-0375] You try to stand up to say it properly and sit back down very fast.
      [=PRO-0375b] director: We can talk about pity in the morning.
[=PRO-0378] CARD: ENROLLED
[=PRO-0378b] SUB: Eureka Lüft · Nationality: German · Program: Star Exchange (WS) · Seat 7
