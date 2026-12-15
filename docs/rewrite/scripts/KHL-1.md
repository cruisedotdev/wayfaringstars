# KHL · js/content/paths/eureka_luft/depth/khan_life.js · Khan's daily life, part 1 (source lines 1–575: dates, the gate, the calendar)

## Notes for the author
- Scope: source lines 1–575 only (the shared fireworks beats, the eleven date scenes, AT THE GATE, Valentine's, White Day, Tanabata, both fireworks scenes, Christmas Eve). Everything from "SHE NOTICES YOUR DRINKING" on belongs to the second writer.
- No scenes cut, none added, no mechanics changed. The effects in ⟨ ⟩ are copied from the code so the choices read right.
- Endings: almost every scene used to end on a zinger ("He sulks either way.", "Ask it.", "Amateurs.", "Good tenor. Weak theology.") or on food or a keepsake (ramen at the station, the plush seal "on your desk for the rest of the year", the Ginza box "stays there", a mandarin in the smoke). They now end on somebody's line, an action, or logistics. Where the scene is about a food gift (the cake, the chocolate), the food comes before the last line.
- Horses are myth: the felt hanging in Shin-Ōkubo and the Valentine's chocolate are now Umamusume (coordinator, round three); "handlers" are gate staff; "two stalls down" is two gates down; "won the Derby" is "won the Yūshun".
- Khan never hurts your ears on purpose. In White Day "Forget" (Together) she used to drum the dawn prayer at full volume to punish you; now she goes cold and skips "good morning" instead. On the Tama she walks fifty meters off before she bellows at the trumpet man.
- Hyperacusis isn't a trick: at the gate (variant 3), you pick Khan's hum out of the roar because you know the tune, and the roar hurts.
- Glosses at first mention, repeated in each random variant that needs them: buuz, milk tea (suutei tsai), Shin-Ōkubo, taiko, enka, the karaoke box, the Enoden, yukata, Tanabata's two stars, the "Luft" in "99 Luftballons", the custom earplugs. "If you didn't know" is used once, for buuz. Keitai and konbini are glossed on the main path, so they're bare here.
- Small new details, yours to keep or cut: Lüft says dinners at the house were silent unless her stepmother spoke first (GINZA); Khan names the plush seal Ochir; the trip to Khan's grandmother is "a whole day on the bus to Mörön".
- Continuity fixes: Christmas had "your hand in her coat pocket" while the Tama date says her coat has no pockets, so now it's her hand in yours. The Enoden was "one carriage long"; the real line never runs fewer than two, so it's two. SATURDAY (2003) now says outright that it's the week the Director came about your stepmother.
- Eejee doesn't appear in this part (or anywhere in khan_life.js). I didn't add it; the study keeps Eejee to the height of Khan's frenzy.
- Spelling: centre, metres, favourite, moulded, practising, aluminium, grey, scandalised and maths are now American, and Fuchu is Fuchū (CONTINUITY section 0). The two titles THE GAME CENTRE and THE BATTING CENTRE are now spelled CENTER.

### Reviewer
- Khan's "about ten words a day, and nine of them are to the goats" (KHL-0154) now appears only here: the ROM-1 reviewer took the repeat out of the Steady parcel scene.

### Fix pass
- Similes out across the dates and the gate: the cutlery-drawer Enoden, the nail, the bank teller, the giant knocking on your ribs, and the "door slamming" and "building site" for noise through earplugs (now a dull thud, dull clanking, "bearable"). The one left is the rifle in FIREWORKS_GO when you have no plugs.
- Bits replaced with plain premises: THE TAMA variant 2 (Khan stoning the river for splashing her in April) is now Khan can't skim and wants you to show her. THE ROOF variant 1 no longer makes you apologize to a star; she tells you his family while you peel mandarins. The festival goldfish isn't named after a goddess's cousin. GINZA ends on "Never again, cutie. Next time I pick." instead of writing to the president of France. AT THE GATE variant 2: the steward just tells her she can't light the incense.
- Reflowed: GINZA (Khan's "Every dinner? Your whole life?" now answers your line straight away, before the ankle under the table), KAMAKURA (you ask why she bows to every shrine, and she answers), THE ROOF variant 2 (you tell her she's freezing before she says she isn't cold).
- In the scenes you edited (GIRI, TANABATA, TWENTY THOUSAND, CHRISTMAS EVE) I only took similes and metaphors out: the priest handing out chocolate, "the way you'd thank a teacher", "every one a little prayer going up", "big as a house", and the "big gray wall" of noise in Shinjuku.

### Round three
- Khan's blood and curses, one per scene you edited: a drop of her blood in the honmei chocolate (GIRI), "they'd have to break both my legs to move me" (TANABATA), the sparkler burn on her thumb as an offering (TWENTY THOUSAND), "I'll have your eyes out" to the stranger in Shinjuku (CHRISTMAS EVE).
- Elsewhere: at the gate she bites her thumb open and blesses you in blood (you: "What the fuck, Khan?"), and asks for the knees of anyone who elbows you; she curses the trumpet man's lip on the Tama; she burns a lock of her hair over your White Day poem; in SATURDAY she hasn't eaten since the Director came, for your stepmother. Strike any that's too much.
- The four LOCK lines now say the requirement: "Needs Good chocolate from the shop." for the Ginza chocolate, and "Self-worth too low." for the poem (30+) and "Let her stay." (25+). Self-worth is a hidden meter, so I left the numbers out, and these still show in the inner-voice circle. Say if you want the numbers, or the old inner lines back.

## FIREWORKS_GO · going to the Sumida fireworks (shared beats)
⟨plays: not an event of its own. These beats play inside TWENTY THOUSAND (luft.khan.cal.fireworks, further down) when you pick “Go, to spite her” or “Go with her”. Which branch you get depends on your ears.⟩

[KHL-0033] You end up on the Azuma Bridge, shoulder to shoulder with ten thousand strangers and their paper fans, waiting for dark.
⟨if: deaf (Silence)⟩
  [KHL-0035] You can’t hear a single one. You feel each one land in your chest a second after the flash.
  [KHL-0036] Khan keeps checking your face, because you’re smiling at something loud, and she can’t tell if that’s good or very bad.
  ⟨stress −6⟩
⟨else, if: your hyperacusis is gone⟩
  [KHL-0039] It’s loud, the whole sky booming over the river, and none of it hurts anymore.
  ⟨stress −4⟩
⟨else, if: you own the custom earplugs⟩
  [KHL-0042] !! The first shell bursts over the bridge and gets straight through your earplugs.
  [KHL-0043] Then the custom plugs settle, and every shell after that is a dull thud. You can stand that.
  ⟨stress +4, adaptation +3⟩
⟨else, if: adaptation 70+⟩
  [=KHL-0046] !! Shells start going off over the river, one after another.
  [KHL-0047] Months of sound therapy have taught your brain to turn itself down, mostly. You watch the whole show with your jaw clenched so hard your back teeth ache.
  ⟨stress +6, adaptation +2⟩
⟨else⟩
  [KHL-0050] !! The first shell cracks open above the bridge and goes straight into your skull.
  [KHL-0051] Every one after it is a rifle going off next to your head. You last ten minutes, teeth shut, fists balled up in your sleeves.
  [KHL-0052] Then Khan’s behind you with her hands clamped over your ears, and she keeps them there for the whole hour and twenty minutes that’s left, until her arms shake, and never once looks up at the sky.
  [NEW] khan: (into your hair) Look at the river, not at me! I’ve got your ears, they’re mine till it’s over. I’d cut my own off for you, so this is nothing!
  ⟨stress +12, adaptation +5, fracture +4⟩

## luft.khan.date.roof · THE ROOF
⟨plays: when you take Khan to “The roof, with mandarins” on an evening date. Dates open once you're Together, so Program year 3 or later. One of three variants at random. fracture −3.⟩

[=KHL-0061] TITLE: THE ROOF
[=KHL-0061b] SUB: {date}
⟨random, variant 1⟩
  [KHL-0065] You haul a net of mandarins up the fire stairs. Khan hauls a blanket and her prayer drum, which you make her leave on the landing, because you are not getting drummed at on a date.
  [KHL-0066] khan: Look! The bright blue one! That’s the Second Goddess’s little brother. He sulks.
  [KHL-0067] player: Dude… that’s Vega.
  [KHL-0068] khan: Vega! Who told you that, some heathen with a telescope? No wonder he sulks!
  [KHL-0069] You peel mandarins while she tells you the rest of his family, star by star.
  [NEW] khan: …and that one’s his aunt, and she can’t stand him either. Are you listening?
  [NEW] player: Yeah. I’m listening.
⟨random, variant 2⟩
  [KHL-0072] Up on the roof, Tokyo is only a low hum.
  [KHL-0073] Khan lies with her head on your stomach, praying at the sky under her breath, and every so often she stops to tell you which star she’s asking for what. It’s mostly your knees.
  [KHL-0074] khan: That one’s for your left knee. Stop laughing, I can feel your stomach laughing!
  [KHL-0075] You fall asleep up there. When you wake, her coat’s over you and she’s sitting there in a T-shirt with her teeth chattering.
  [NEW] player: Dude, you’re freezing.
  [NEW] khan: I’m not cold! The goddesses keep me warm. Give me my coat.
⟨random, variant 3⟩
  [KHL-0078] It’s clear enough tonight for the real stars. Khan names every one of them wrong, and every time you correct her, she’s outraged.
  [KHL-0079] Somewhere around Cassiopeia she stops being outraged and kisses you instead, her nose cold against your cheek.
  [KHL-0080] player: W-What was that for?
  [KHL-0081] khan: For Cassiopeia! She was getting on my nerves. Come here, I’m not done with you.

## luft.khan.date.riverbank · THE TAMA
⟨plays: when you take Khan to “The Tama riverbank at night” on a date. One of three variants at random.⟩

[=KHL-0088] TITLE: THE TAMA
[=KHL-0088b] SUB: {date}
⟨random, variant 1⟩
  [KHL-0092] At night the Tama River smells of cut grass and diesel. On the far bank a man is practicing the same four bars of trumpet.
  ⟨if: hyperacusis⟩
    [KHL-0094] Every high note hurts. Khan sees you flinch, marches fifty meters down the bank, and bellows a hymn across the water until he packs up and leaves.
    [KHL-0095] khan: He started it! Four notes, for forty minutes. Nobody plays like that at my duchess.
    [NEW] player: You can’t just yell at strangers, Khan.
    [NEW] khan: I sang at him! Singing’s allowed! And I asked the Second Goddess to split his lip, so he can’t play for a month!
  ⟨else⟩
    [KHL-0097] Khan claps for every attempt from across the river, louder each time, until he packs up and goes home.
  [KHL-0099] You walk two kilometers downstream after that, her hand in your coat pocket with yours, because her coat doesn’t have any.
⟨random, variant 2⟩
  [KHL-0102] You skim stones off the Tama. Khan can’t skim at all. Every one of hers goes straight in.
  [KHL-0103] khan: Again! That one was cursed. Again!
  [KHL-0104] player: Dude. You’re throwing them straight down. Flat, from the side.
  [KHL-0105] khan: Then show me! Stand behind me and move my arm. I’m a very quick learner!
⟨random, variant 3⟩
  [KHL-0108] The grass on the Tama’s bank is soaking. Khan spreads her coat out for you and sits on the wet ground herself. She says the goddesses made her waterproof.
  [KHL-0109] You lie back. Every few minutes a train goes over the Keiō line bridge, lit up and far away.
  ⟨if: hyperacusis⟩
    [KHL-0110] From down here the trains are only a long hush, and your shoulders come down for the first time all week.
  [KHL-0111] She kisses you between trains. Then through one, and the next one too.
  [NEW] player: Your jeans are soaked, dude.
  [NEW] khan: I know! I don’t care. Don’t move.

## luft.khan.date.planetarium · THE DOME
⟨plays: when you take Khan to the planetarium in Ikebukuro on a date. INT +3.⟩

[=KHL-0117] TITLE: THE DOME
[=KHL-0117b] SUB: {date}
[KHL-0119] The planetarium up in Ikebukuro has two hundred seats under a gray dome. Tonight eleven of them are taken.
⟨if: hyperacusis⟩
  [KHL-0120] The narrator’s voice is soft and recorded, and for a whole hour nothing in the room is louder than he is. You could live in here.
[KHL-0121] Halfway through the autumn sky, Khan leans over and whispers, at what she thinks is a whisper,
[NEW] khan: The Pleiades are the Third Goddess’s seven nieces! Everybody knows that! He’s a liar..!
[KHL-0122] Somebody in row C shushes her. She turns all the way around and shushes him back, louder.
[NEW] player: Khan. Turn around.
[KHL-0123] In the dark she finds your hand on the armrest and holds it through the whole winter sky, squeezing your fingers at every new star, and she doesn’t argue with a single one.

## luft.khan.date.aquarium · THE BIG TANK
⟨plays: when you take Khan to the aquarium at Shinagawa on a date.⟩

[=KHL-0128] TITLE: THE BIG TANK
[=KHL-0128b] SUB: {date}
[KHL-0130] The aquarium in Shinagawa is blue and dim, and everybody murmurs.
[KHL-0131] Khan doesn’t murmur. She puts both hands flat on the glass of the big tank and tells a sand tiger shark, out loud, that he’s magnificent.
[KHL-0132] The shark swims past without turning its eye.
[KHL-0133] khan: Rude! Did you see that? So disrespectable! I was complimenting him, the toothy little–
[KHL-0134] player: It’s a shark, dude. It doesn’t speak Japanese.
[KHL-0135] khan: Then I’ll say it in Mongolian! He’s getting his compliment whether he wants it or not.
[KHL-0136] In the jellyfish room she finally goes quiet, chin in her hands, watching them pulse so long you nudge her with your knee.
[NEW] khan: No brains at all, and look how happy they are! Ask the goddesses to make me one of these next time. No races. Just floating.

## luft.khan.date.mongolian · SHIN-ŌKUBO
⟨plays: when you take Khan to the Mongolian place in Shin-Ōkubo on a date. One of two variants at random. energy +6.⟩

[=KHL-0140] TITLE: SHIN-ŌKUBO
[=KHL-0140b] SUB: {date}
⟨random, variant 1⟩
  [KHL-0144] The only Mongolian place Khan trusts is in Shin-Ōkubo, Tokyo’s Koreatown: six tables, a felt hanging of a white Umamusume, and a cook from Ulaanbaatar who yells hello at her across the room.
  [KHL-0145] She yells back, then remembers your ears and drops to a hiss.
  [NEW] ~ Buuz, if you didn’t know, are Mongolian dumplings: mutton and onion steamed in dough, with hot broth sealed inside.
  [KHL-0146] khan: No, no, no! Bite a little hole, drink the soup, then the rest. You’re squeezing it!
  [NEW] player: Ow. Fuck, that’s hot.
  [KHL-0147] The cook yells something through the hatch, and Khan throws a napkin at him.
  [KHL-0148] player: What’d he say?
  [KHL-0149] khan: That you’re too thin, and I talk about you too much. He’s a liar, and he burns his onions!
⟨random, variant 2⟩
  [KHL-0152] At the one Mongolian place in Shin-Ōkubo, Tokyo’s Koreatown, Khan orders you suutei tsai, steppe milk tea, salted, not sweet.
  [NEW] You hate it. You drink the whole bowl anyway, because she’s watching you with her chin in her hands.
  [KHL-0153] khan: My grandmother makes it with a ladle. Up and down, a hundred times, till it froths. Hers is better.
  [KHL-0154] khan: You’d like her. She’s so quiet! She says about ten words a day, and nine of them are to the goats. I’ll take you one day, a whole day on the bus to Mörön.

## luft.khan.date.festival · THE TEMPLE FESTIVAL
⟨plays: when you take Khan to a temple festival on a date (a loud place).⟩

[=KHL-0161] TITLE: THE TEMPLE FESTIVAL
[=KHL-0161b] SUB: {date}
[KHL-0163] The festival fills three streets with stalls and lanterns, and on a stage by the main hall there’s a taiko troupe: huge barrel drums, beaten with sticks thick as your wrist.
⟨if: hyperacusis⟩
  [KHL-0165] !! Forty drums start up at once and land in your ears.
  ⟨if: you own the custom earplugs⟩
    [KHL-0166] The molded plugs take the top off it. What’s left you can mostly stand.
  ⟨else⟩
    [KHL-0167] You last ten minutes by the stage with your ears pinned back so hard your scalp hurts. Then Khan sees your face, swears in Mongolian, and steers you out behind the stalls.
⟨else, if: deaf (Silence)⟩
  [=KHL-0168] You can’t hear the taiko. You feel all forty drums in your chest at once, and you stand there and let them hit you.
[KHL-0169] Khan wins you a goldfish at the scooping stall. She tears through a whole stack of paper scoops to get him.
[KHL-0170] khan: Look at him! He’s ours. He’s going on the shelf next to the goddesses, and you’re feeding him.
[KHL-0171] On the way out she prays at the main hall, two claps and a bow, to a god who isn’t even hers.
[NEW] player: Since when do you pray to him?
[KHL-0172] khan: Since he invited me! It’s his festival, cutie. You say thank you at somebody’s party.

## luft.khan.date.karaoke · BOX SIX
⟨plays: when you take Khan to karaoke on a date (a loud place).⟩

[=KHL-0176] TITLE: BOX SIX
[=KHL-0176b] SUB: {date}
[KHL-0178] Karaoke here means a box, a little private room you rent by the hour. Box six is two meters by three, with a vinyl sofa and a fat songbook.
⟨if: hyperacusis, and no earplugs⟩
  [KHL-0179] Before she picks up the microphone, Khan turns the machine down to two and shoves the tambourine under the sofa, for your ears.
[KHL-0180] There are no hymns on the machine, so she sings an enka ballad, one of those weepy old songs about fishermen’s wives, to the goddesses, with the words changed.
[=KHL-0181] PROMPT: Your turn.
  [=KHL-0182] CHOICE: Sing the harmony with her. ⟨CHA +3⟩
    [KHL-0183] Your harmony is a semitone flat the whole way through. The machine gives it a 61.
    [NEW] khan: Sixty-one? This machine is a heathen! A hundred. The goddesses have decided.
  [=KHL-0184] CHOICE: Find the one German song in the book. ⟨CHA +2, WIL +2⟩
    [KHL-0185] It’s “99 Luftballons,” a German pop song about ninety-nine balloons, with your name in the title minus the dots. You sing it start to finish with a perfectly straight face.
    [KHL-0185b] khan: (crying laughing) It’s about you! There’s ninety-nine of you! Ninety-nine grumpy little Lüfts floating off into the sky!
  [=KHL-0186] CHOICE: Make her sing alone. ⟨stress −2⟩
    [KHL-0187] khan: A solo, for my gloomy little nightingale! Sit down. Sit. Down. You’re the audience, and audiences clap.
    [KHL-0187b] She sings for forty minutes, standing on the sofa for the high notes, and you never once want the microphone.

## luft.khan.date.arcade · THE GAME CENTER
⟨plays: when you take Khan to the game center on a date (a loud place).⟩

[KHL-0192] TITLE: THE GAME CENTER
[=KHL-0192b] SUB: {date}
⟨if: hyperacusis⟩
  [KHL-0194] !! A hundred arcade machines blare at you as the doors slide open.
  [KHL-0194b] Every machine in the building plays its own song at once, and none of them stop. You keep a hand cupped over one ear all night.
[KHL-0195] Khan doesn’t see the point of crane games. She spends ¥1,500 on one anyway, out of spite, and wins a plush seal on her last try.
[KHL-0196] Then she finds the drum cabinet: two big taiko drums in front of a screen, and you hit them when a note scrolls past.
[KHL-0197] She plays it on the hardest setting, both sticks a blur, and a crowd of middle-school boys gathers to watch her hit every note.
[KHL-0198] khan: I’ve been training for this since I was six, and I didn’t even know it existed! They built a machine for my entire life!
[NEW] player: Those kids think you’re a god now.
[KHL-0199] On the train home she shoves the plush seal into your arms.
[NEW] khan: His name is Ochir, and he’s yours now. If you leave him on this train, I’ll know.

## luft.khan.date.french · GINZA
⟨plays: when you take Khan to a French restaurant in Ginza on a date (she dislikes it).⟩

[=KHL-0203] TITLE: GINZA
[=KHL-0203b] SUB: {date}
[KHL-0205] The French place in Ginza has white tablecloths and a waiter in a bow tie. When he pulls Khan’s chair out for her, she just stands there looking at it.
[KHL-0206] The first course is one scallop. One. On a very large plate.
[KHL-0207] khan: Is that it? Is the rest coming separately?
⟨if: hyperacusis⟩
  [KHL-0208] Everybody in here talks in a murmur. For once you’re the one at ease, and Khan’s sitting with her shoulders up around her ears.
[KHL-0209] khan: (in a whisper, and it’s killing her) How do people live like this? It’s barbaric.
[KHL-0210] player: This is how I grew up… Every dinner. Nobody talked unless my stepmother talked first.
[NEW] khan: Every dinner? Your whole life? Oh, you poor little thing..!
[KHL-0211] She spends the cheese course with her ankle hooked around yours under the table.
[KHL-0212] On the walk to the station she makes up for the whole silent dinner.
[NEW] khan: Twenty-eight thousand yen! For a scallop and some cheese! Never again, cutie. Next time I pick.

## luft.khan.date.fireworks · THE SUMIDA
⟨plays: when you take Khan to the Sumida River fireworks on a date (July or August only; a loud place).⟩

[=KHL-0216] TITLE: THE SUMIDA
[=KHL-0216b] SUB: {date}
[KHL-0218] Twenty thousand shells over the Sumida River in ninety minutes, and nearly a million people on the banks to watch them.
⟨if: deaf (Silence)⟩
  [KHL-0220] You can’t hear a single one. You feel them land in your chest after each flash, and Khan squeezes your hand at the big ones so you’ll know which were big.
⟨else, if: hyperacusis⟩
  ⟨if: you own the custom earplugs⟩
    [KHL-0223] !! The first shell over the river gets through your earplugs.
    [KHL-0224] Once the plugs settle, the rest are bearable. Khan watches half the show, and the other half she watches your face.
  ⟨else⟩
    [KHL-0226] !! The first shell cracks open over the river and goes right through you.
    [KHL-0227] You last eleven of them, teeth gritted. Before the twelfth, Khan’s behind you with her hands over your ears, and she keeps them there till the last one’s gone.
[KHL-0230] khan: Gold! Gold and green! Look, that one’s a jellyfish! Look at it, it’s a jellyfish!

## luft.khan.date.kamakura · KAMAKURA
⟨plays: when you take Khan to Kamakura on an evening date.⟩

[=KHL-0234] TITLE: KAMAKURA
[=KHL-0234b] SUB: {date}
[KHL-0236] You take the Enoden down the coast after training, the little seaside train that runs right past people’s backyards. It’s two green carriages long and rattles the whole way.
[KHL-0237] Khan bows to every shrine you pass, quickly, without stopping.
[NEW] player: Do you have to bow to every single one?
[KHL-0238] khan: Yes! They’re on duty too, cutie. It’s only polite.
[KHL-0239] On the beach at Yuigahama she wades in up to her knees in her jeans and shouts at the sea that it’s cold.
[NEW] player: Get out of the water, you idiot.
⟨if: hyperacusis⟩
  [KHL-0240] The sea is the loudest thing for a kilometer in every direction, and it doesn’t hurt at all. You stand on the sand trying to work out why, while Khan drips.
[KHL-0241] You catch the last train back with sand in your shoes. She’s asleep on your shoulder before Fujisawa, drooling on your coat.
[NEW] khan: –and the Third Goddess said– What? Where are we?
[NEW] player: Get up. We change here.

## luft.khan.date.batting · THE BATTING CENTER
⟨plays: when you take Khan to the batting center in Fuchū on a date (a loud place).⟩

[KHL-0245] TITLE: THE BATTING CENTER
[=KHL-0245b] SUB: {date}
⟨if: hyperacusis⟩
  [KHL-0248] !! Aluminum bats ring out from all twelve cages and straight into your ears.
  ⟨if: you own the custom earplugs⟩
    [KHL-0249] With the plugs in, it’s a lot of dull clanking. You can take that.
  ⟨else⟩
    [KHL-0250] You stand way at the back by the vending machines with a finger in one ear, where it’s a bit quieter.
[KHL-0252] Khan takes the 120 km/h cage, the fastest one. She misses the first nine pitches and swears at the machine in two languages.
[KHL-0253] Then she hits one so hard it smacks the back net, and spins around with both arms in the air.
[KHL-0254] khan: Did you see?! Did you SEE that? Did the goddesses see?!
[KHL-0255] player: Holy shit. Yeah, I saw. Do it again.

## luft.khan.gate · AT THE GATE
⟨plays: before a race, 40% of the time and at most once every 4 turns, when you and Khan are Together and she's there. Every version ends with the race bonus “Khan prayed at the gate” (less noise, a little WIL).⟩

[=KHL-0263] TITLE: AT THE GATE
⟨if: Khan is running in this race⟩
  [KHL-0266] Khan’s in the field today, two gates down from you.
  [KHL-0267] While the gate staff fuss with the doors, she leans out as far as they’ll let her and prays across the gap at you.
  [KHL-0268] khan: There! You’re blessed. Now beat me, cutie, beat me by ten lengths! I’ll be furious!
  [NEW] player: You’re gonna get us both disqualified, dude.
⟨else, if: you're hungover⟩
  [KHL-0270] Khan’s at the rail by the gate. She smells last night on you before you’re close, and her face doesn’t change at all, and that’s how you know she’s upset.
  [KHL-0271] She prays anyway, a little longer than usual, with her hand flat on the rail next to yours.
  [KHL-0272] khan: (quietly) Run it all out of you, duchess, every drop of last night. Then we’ll talk.
  ⟨Khan's suspicion +1⟩
⟨else, random, variant 1⟩
  [KHL-0277] Khan has talked her way past two stewards to the rail by the gate.
  [KHL-0278] For once she keeps her voice down, both hands flat on the rail, praying in Mongolian just loud enough for you.
  [KHL-0279] khan: Done! They heard. Now go and be insufferable, you glorious little menace. Make every one of them hate you! And if one of them puts an elbow in you, I’ve asked for her knees.
⟨else, random, variant 2⟩
  [KHL-0282] You find her at the rail by the gate with a stick of incense. A steward is telling her she can’t light it here.
  [KHL-0283] As the staff walk you past, she bites her thumb till it bleeds, reaches over the rail, and presses it to your forehead with three words in Mongolian.
  [KHL-0284] player: What the fuck, Khan? Is that blood?
  [KHL-0285] khan: Only mine! The words are between me and them. You just need to win. Go, before he takes my incense!
⟨else, random, variant 3⟩
  [KHL-0288] The stand’s already roaring when you walk out. Underneath all of it, from the rail by the gate, somebody’s humming.
  [KHL-0289] It’s the dawn prayer, the quiet version Khan taught herself so she wouldn’t wake you.
  ⟨if: hyperacusis⟩
    [KHL-0290] The roar already hurts, but you pick out the hum anyway. You wake up to that tune every morning.
  [KHL-0291] khan: Ears up, duchess! Up! There. Now go.
[=KHL-0295] LABEL: Khan prayed at the gate

## luft.khan.cal.valentine · GIRI
⟨plays: early February, every year once you've met Khan, unless she's left you or you're living in Bavaria. During the Program or at Tracen, or any year you're Together. What she gives you depends on the romance stage.⟩
[=KHL-0303] TITLE: GIRI
[=KHL-0303b] SUB: Valentine’s Day
[KHL-0305] Valentine’s Day. In Japan it’s the girls who give the chocolate, and there are rules.
⟨if: first time (the custom is explained once)⟩
  [KHL-0307] ~ Giri-choco, ‘obligation chocolate’, goes to everyone you owe: teammates, your trainer, the man at the konbini. Honmei-choco, ‘true-feeling chocolate’, goes to one person, and you make it yourself if you can.
⟨if: romance stage Roommates or Thorn in your side⟩
  [KHL-0311] Khan has bought a sack of the cheapest konbini chocolate and is handing it out down the corridor, with a blessing for each girl.
  [=KHL-0312] She gets to you last and drops one square into your palm.
  [KHL-0313] khan: Obligation chocolate! I’m so deeply obliged to you, my grumpy little houseguest. You exhaust me every day, and still I’m obliged!
⟨if: romance stage Something there⟩
  [KHL-0317] Khan hands out giri-choco all down the corridor, with a loud blessing for every girl on the floor.
  [KHL-0318] You don’t get a square, and it bugs you more than it should.
  [KHL-0319] That night there’s a box outside your door, wrapped in newspaper and tied with the red cord off her drum. Inside is a homemade chocolate Umamusume, or maybe a dog.
  [KHL-0320] At breakfast Khan won’t look at you. She prays over her rice, louder than usual, ears bright red.
  [KHL-0321] khan: (not looking up) It’s giri! Obligation! I’m extremely obliged to you, that’s all.
  [KHL-0322] player: Giri doesn’t come tied up with your drum cord, dude.
  [KHL-0323] khan: I-It was the only string I had! I’m a poor girl from the steppe! Stop smiling!
⟨if: Together⟩
  ⟨if: on campus (the Program, or you hailed Tracen)⟩
    [KHL-0327] Khan has told the entire corridor that giri-choco is canceled this year by order of the goddesses.
    [KHL-0328] She made yours in the dormitory kitchen at four in the morning. The whole floor heard her drop the tray twice and swear in Mongolian.
  ⟨else, if: you live together⟩
    [KHL-0330] Khan made yours in the kitchen at four in the morning. You were asleep two meters away until she dropped the tray, twice.
  ⟨else⟩
    [KHL-0332] Khan turns up at your door before training with a parcel in newspaper. She made it in the Dormitory B kitchen at four this morning, she says.
  [KHL-0334] It’s a slab of dark chocolate the size of a paperback, with a lopsided crown scratched into it with a fork.
  [KHL-0335] khan: Honmei, obviously! Look how serious it is. That’s a crown, for my duchess. I did it with a fork, and I bled one drop into the mix so it’s binding. I’ll take no criticism.
[=KHL-0338] PROMPT: And from you?
  [=KHL-0339] CHOICE: Give her the chocolate from Ginza. ⟨needs the Ginza chocolate in your bag · bond Khan +5⟩
    [KHL-0339b] LOCK: Needs Good chocolate from the shop.
    ⟨if: romance stage Roommates or Thorn⟩
      [KHL-0342] Khan reads the gold lettering on the lid out loud, slowly. Then, for once in her life, she’s got nothing to say.
      [KHL-0343] khan: This… this isn’t obligation chocolate. This is from Ginza.
      [KHL-0344] player: It’s chocolate, dude. Don’t make it weird.
      [KHL-0345] She puts the box on the shelf next to the goddesses, very carefully, and keeps looking from it to you all night.
      [NEW] khan: I’m not eating it. I’m keeping it. Don’t ask me why, I don’t know why!
    ⟨else⟩
      [KHL-0347] Khan eats one piece with her eyes shut, very slowly, then puts the box up on the shelf next to the goddesses.
      [KHL-0348] khan: There. They can look all they like. If one piece goes missing, it was the Second Goddess!
  [=KHL-0350] CHOICE: Buy her a square of giri-choco at the konbini. ⟨¥100⟩
    ⟨if: romance stage Roommates or Thorn⟩
      [KHL-0352] khan: Obligation, from you! Oh, I’ll treasure the insult forever, cutie. I’ll be buried with it in my sarcophagus!
      ⟨rivalry Khan +3⟩
    ⟨else⟩
      [KHL-0355] She takes it and thanks you, very politely.
      [KHL-0356] For the rest of the night she doesn’t call you anything but Lüft, and you didn’t know you’d miss the rest this much.
      ⟨bond Khan −3⟩
  [KHL-0359] CHOICE: Nothing. Some chocolate company made this holiday up.
    ⟨if: romance stage Roommates or Thorn⟩
      [KHL-0361] khan: A purist! Oh, the goddesses love a purist. No chocolate, just a cold little heart. I respect it so much!
    ⟨else⟩
      [=KHL-0363] khan: Hm.
      [=KHL-0364] That’s all she says about it, all night.
      ⟨bond Khan −2⟩

## luft.khan.cal.whiteday · WHITE DAY
⟨plays: early March, if either of you gave chocolate on Valentine's Day (and she hasn't left you, and you're not in Bavaria). Clears the chocolate flags at the end.⟩
[=KHL-0373] TITLE: WHITE DAY
[=KHL-0373b] SUB: A month later
⟨if: first time⟩
  [KHL-0376] ~ White Day is a month after Valentine’s. Whoever got chocolate gives something back, worth three times as much.
⟨else⟩
  [KHL-0378] White Day again. Three times the value, same as always.
⟨if: you gave her the Ginza chocolate (honmei)⟩
  ⟨if: Together⟩
    [KHL-0380] Khan’s present is a cassette tape, in a case she’s covered with little moon stickers.
    [KHL-0381] Side A is forty-five minutes of her humming the dawn prayer under a blanket, so it’d be quiet enough for you. Side B is the Tama River at night.
    [KHL-0382] khan: For when I’m away at races! Three times the value, I did the math. The tape was four hundred yen, and my voice is priceless.
    [NEW] player: You recorded yourself under a blanket…
    [NEW] khan: For forty-five minutes! I nearly suffocated for you!
    ⟨stress −6, fracture −4 · you keep the tape⟩
  ⟨else⟩
    [KHL-0385] Khan lines up three things on your desk: a handkerchief folded into a crane, three mandarins, and a stick of her good incense.
    [KHL-0386] khan: Three! Three times. I don’t make the rules, I just follow them better!
    ⟨bond Khan +3, stress −4⟩
⟨if: she gave you honmei⟩
  ⟨if: you gave her honmei too⟩
    [=KHL-0390] Your turn.
  ⟨else⟩
    [KHL-0390b] Your turn. Khan’s pretending very hard not to know what day it is, ears swiveled round at you.
  [=KHL-0391] PROMPT: What do you give her?
    [=KHL-0392] CHOICE: The good chocolate from Ginza. ⟨needs the Ginza chocolate · bond Khan +4⟩
      [KHL-0392b] LOCK: Needs Good chocolate from the shop.
      [KHL-0394] khan: Ginza, again! That’s three times the value at least. Five! I’ll make myself sick with it, and I don’t care!
    [=KHL-0395] CHOICE: Incense and mandarins from the temple shop. ⟨needs ¥4,000 · bond Khan +5⟩
      [KHL-0397] She lights a stick right away and waves the smoke at the goddesses, then at you, so you’re blessed too, and you cough.
    [=KHL-0398] CHOICE: Write her something. ⟨needs self-worth 30+ · bond Khan +6, self-worth +1⟩
      [KHL-0398b] LOCK: Self-worth too low.
      [KHL-0401] Four lines in German, with the Japanese written underneath, badly.
      [KHL-0402] Of course she reads them out loud. Twice. The second time quietly, with her finger under every word.
      [KHL-0403] khan: Again. The German ones. I don’t understand a single word, and I don’t care! I want them in your voice, all four, again and again, until I can say them back to you.
      [NEW] That night she cuts off a lock of her hair and burns it over your poem, as an offering. You can smell it on her for two days.
    [KHL-0405] CHOICE: Forget all about it. ⟨bond Khan −4, rivalry +3⟩
      ⟨if: Together⟩
        [KHL-0407] She doesn’t mention it. The next morning she hums the dawn prayer as softly as always, but there’s no “good morning” after it.
      ⟨else⟩
        [KHL-0408] khan: Forgotten! Completely, gloriously forgotten! Oh, you heartless little icicle. I’ll tell the goddesses all about you tonight.
⟨else (she gave you giri-choco, or nothing)⟩
  ⟨if: you gave her giri-choco⟩
    [KHL-0412] Khan counts three squares of konbini chocolate onto your desk, one at a time.
    [KHL-0413] khan: Three! Three times the value. The goddesses are sticklers. They’d strike me down for two.
    ⟨bond Khan +1, rivalry +1⟩
  ⟨if: you gave her nothing⟩
    [KHL-0417] Khan follows you around all day, even through the shower curtain, reminding you that you owe her for one square of obligation chocolate.
    [KHL-0418] In the end you buy her three squares at the konbini just to make it stop.
    [NEW] player: Happy now?
    [NEW] khan: Delirious! Thank you, my stingy little banker!
    ⟨¥300 · rivalry Khan +2⟩

## luft.khan.cal.tanabata · TANABATA
⟨plays: early July (turn 12), every year once you've met Khan, unless she's left you or you're in Bavaria.⟩
[=KHL-0428] TITLE: TANABATA
[=KHL-0428b] SUB: Early July
⟨if: on campus⟩
  [KHL-0430] Somebody’s tied a bamboo branch to the railing outside Dormitory B, and by evening it’s sagging under paper strips.
⟨else⟩
  [KHL-0431] The shopping arcade by Fuchū station has put up its Tanabata bamboo, sagging under paper strips by evening. Khan meets you there after training.
⟨if: first time⟩
  [KHL-0433] ~ Tanabata is the star festival. Two stars, a weaver girl and a herdsman, live on opposite sides of the Milky Way and get to meet one night a year. You write a wish on a strip of paper and tie it to the bamboo.
[KHL-0436] khan: Two minor sky spirits with a scheduling problem! Not my department. I’m writing to them anyway, it’s only polite.
⟨if: romance stage Roommates or Thorn⟩
  ⟨if: you share Room 214⟩
    [KHL-0438] Her strip goes right on the top branch, in letters three centimeters high: MAY MY ROOMMATE GROW TO HATE ME ENOUGH TO WIN.
  ⟨else⟩
    [KHL-0439] Her strip goes right on the top branch, in letters three centimeters high: MAY MY RIVAL GROW TO HATE ME ENOUGH TO WIN.
⟨if: romance stage Something there⟩
  [KHL-0440] She writes hers hunched over with her back to you and ties it so high you’d need a ladder.
⟨if: Together⟩
  [KHL-0441] She writes hers in Mongolian so you can’t read it, then reads it out to you anyway, in front of everybody. It’s all about you, for some reason.
[=KHL-0442] PROMPT: What do you write?
  [=KHL-0443] CHOICE: “Let me win.” ⟨WIL +4⟩
    [KHL-0443b] khan: Greedy! Good. The goddesses like a girl who asks for things.
  [=KHL-0444] CHOICE: “Let it be quiet.” ⟨only offered with hyperacusis · stress −4⟩
    [KHL-0445] You tie it low on the branch, where nobody will look. Khan finds it anyway, and talks at half volume all night without saying why.
  [=KHL-0446] CHOICE: “Let me go home.” ⟨honor +1, fracture +2⟩
    [KHL-0447] khan: Home? …Home to Bavaria?
    [KHL-0447b] You don’t answer.
  [=KHL-0448] CHOICE: “Let her stay.” ⟨only offered when Together · needs self-worth 25+ · bond Khan +4, self-worth +1⟩
    [KHL-0448b] LOCK: Self-worth too low.
    [KHL-0451] You don’t say who “her” is. You don’t have to. Khan reads it and goes quiet for so long you think you’ve screwed up.
    [KHL-0452] khan: One night a year… That’s all those two get, and a whole river of stars to cross for it. Amateurs! Amateurs of the heart, both of them. I’m not crossing anything. I live here. They’d have to break both my legs to move me, and then I’d crawl back. You’re stuck with me, you hear? Every night, not just the one!
⟨random: one time in three⟩
  [KHL-0456] It starts raining at nine, so the weaver and the herdsman don’t get to cross. Khan goes out and yells at the clouds on their behalf, far enough down the street to be a small noise, until she’s soaked.
⟨otherwise nothing⟩

## luft.khan.cal.fireworks · TWENTY THOUSAND
⟨plays: late July (turn 13), every year except 2003, once you've met Khan, unless she's left you or you're in Bavaria. On campus, or any time the romance is at Something there or beyond.⟩
[=KHL-0465] TITLE: TWENTY THOUSAND
[=KHL-0465b] SUB: The Sumida River fireworks
[KHL-0467] Saturday is the Sumida River fireworks: twenty thousand shells in ninety minutes, and nearly a million people on the banks.
⟨if: romance stage Roommates or Thorn⟩
  [KHL-0469] Khan’s going with half of Dormitory B. She invites you in the corridor, loud enough for everybody to hear you say no.
  [KHL-0470] khan: Twenty thousand explosions, duchess! You’ll hate it, it’ll be so good for you!
  [=KHL-0471] PROMPT: The whole corridor is listening.
    [=KHL-0472] CHOICE: Go, to spite her. ⟨rivalry Khan +3⟩
      ⟨the FIREWORKS_GO beats play here (top of this file)⟩
      [KHL-0473] On the train home she doesn’t gloat once.
      [NEW] khan: Thank you for coming… I mean it. Don’t make that face, I’m allowed to mean things.
      ⟨bond Khan +4⟩
    [=KHL-0474] CHOICE: Say no. ⟨rivalry Khan +2⟩
      ⟨if: hyperacusis⟩
        [=KHL-0476] You spend the evening with the window shut and a pillow over your head, and you still hear the first one go up.
      [KHL-0477] She comes back at eleven with a paper fan for you, a goldfish printed on it, and a burn on her thumb.
      [NEW] khan: For your face, for the heat! The thumb’s an offering. I held it over a sparkler and prayed for you till it went out.
⟨else (Something there or Together)⟩
  [KHL-0481] Khan has wanted to see the Sumida fireworks for years. She bought a yukata for it in May, a thin cotton summer kimono. She’s spent two weeks very carefully not asking you to come, because of your ears.
  [KHL-0482] khan: I don’t have to go. Truly… It’s only fire. The goddesses have seen plenty of fire.
  [=KHL-0483] PROMPT: She’s already holding the yukata.
    [=KHL-0484] CHOICE: Go with her. ⟨bond Khan +6⟩
      ⟨the FIREWORKS_GO beats play here⟩
      [KHL-0485] khan: You came. You actually came, you stubborn, wonderful idiot. Next year we watch from Chiba! From a hill, as far away as they’ll let us, as long as you’re there.
    [=KHL-0486] CHOICE: Tell her to go without you. ⟨a kind reply: costs stress if you're Frayed or worse · bond Khan +2, her mood −1⟩
      [KHL-0488] khan: Are you sure? I’ll be back by ten… By nine! I’ll leave halfway.
      [KHL-0489] She goes. At eight your keitai rings, and it’s her on the bridge, holding it up so you can hear one shell go off, tiny through the speaker.
      [KHL-0490] khan: That was a gold one! Did you hear it? A huge one! I’m hanging up, this is so expensive, bye..!
      ⟨if: you live together⟩
        [KHL-0491] She comes home at ten, quieter than she left, and tells you the gold ones weren’t as good on her own.
      ⟨else⟩
        [KHL-0492] At ten she knocks on your door on her way back and tells you the gold ones weren’t as good on her own.
    [=KHL-0494] CHOICE: Let her stay in with you. ⟨bond Khan +2, stress −4, self-worth −1, her mood −1⟩
      [KHL-0496] She stays, and makes a show of not minding: barley tea, the window shut, the radio on low, the yukata folded on her bed.
      [KHL-0497] At half past seven the shells start going up. You watch her not look at the window for an hour and a half, and you feel like garbage all night.

## luft.khan.cal.fireworks.quiet · SATURDAY
⟨plays: late July 2003, the same turn as THE LETTER FROM BAVARIA (your stepmother's death) and right after it, if you and Khan still share Room 214. bond Khan +4, stress −4.⟩

[=KHL-0507] TITLE: SATURDAY
[=KHL-0507b] SUB: The Sumida River fireworks
[KHL-0509] Khan’s talked about the Sumida fireworks since May. This week, since the Director came to the door about your stepmother, she hasn’t mentioned them once.
[NEW] She hasn’t eaten since then, either. She says it’s for your stepmother, and that’s all she’ll say about it. It’s kind of horrifying, and you don’t tell her to stop.
⟨if: hyperacusis⟩
  [KHL-0510] At half past seven the first shells go up thirty kilometers away. You hear them anyway through the shut window, faint, and flinch at every one.
⟨else⟩
  [KHL-0511] At half past seven the curtains flicker. The fireworks have started, thirty kilometers away.
[KHL-0512] Khan gets up, pulls the curtains, and sits on the floor with her back against the side of your bed.
⟨if: deaf (Silence)⟩
  [=KHL-0513] She sits with her shoulder against your knee and doesn’t move until it’s over.
⟨else⟩
  [NEW] khan: I’m not going to say anything. I’m terrible at this. If I open my mouth it’ll be scripture, and you’ll throw a shoe at me, and you’d be right to. So I’m just going to sit here.
  [NEW] player: I’m not gonna throw a shoe at you…
  [KHL-0514] She hums all evening instead, some old tune from the steppe that isn’t a prayer, so you’ll have something else to hear.

## luft.khan.cal.christmas · CHRISTMAS EVE
⟨plays: late December (turn 23), every year once you've met Khan, unless she's left you or you're in Bavaria. What happens depends on the romance stage.⟩
[=KHL-0521] TITLE: CHRISTMAS EVE
[=KHL-0521b] SUB: Late December
[KHL-0523] In Japan, Christmas Eve is a night for couples, and every bakery in Tokyo has a line out the door for strawberry shortcake.
⟨if: romance stage Roommates or Thorn⟩
  ⟨if: on campus⟩
    [KHL-0525] Khan has opinions about other people’s gods, and tonight she’s sharing them with the little plastic tree in the dormitory lobby.
    [KHL-0526] khan: Born in a stable, with all the animals watching! I like him. He’d have done very well on the steppe.
    [KHL-0527] She leaves a mandarin under the tree for his birthday and bows to it.
    [KHL-0528] Then she plants herself at the lobby window and narrates the couples going past, loudly, through the glass.
  ⟨else⟩
    [KHL-0530] Khan turns up at your door at nine, scandalized. She had to wait behind forty couples just to get on the bus.
    [KHL-0531] khan: Born in a stable, with all the animals watching! I like him. He’d have done very well on the steppe.
    [KHL-0532] She left a mandarin under the plastic tree in the Dormitory B lobby for his birthday, she tells you.
    [KHL-0533] Then she plants herself at your window and narrates the couples in the street, loudly, through the glass.
  [KHL-0535] khan: Them? March, tops, look at his shoes. And her! Oh, my darling, you could do so much better, run while you still can!
  [KHL-0536] You nearly laugh. She sees it and spins around, delighted.
  [NEW] khan: Ha! You laughed on Christmas Eve! You’re a couple-hater, just like me!
  ⟨bond Khan +3, rivalry +2⟩
⟨if: romance stage Something there⟩
  ⟨if: you share Room 214⟩
    [KHL-0540] Khan has found out what Christmas Eve is for in this country. She’s outraged about it, at length, without looking at you once.
  ⟨else⟩
    [KHL-0541] Khan turns up at your door at eight. She’s found out what Christmas Eve is for in this country, and she’s outraged, at length, without looking at you once.
  [KHL-0542] khan: A god’s birthday! A god’s! And they spend it holding hands under some light bulbs. If it were the Second Goddess’s birthday…
  [=KHL-0543] player: What would you do?
  [KHL-0544] khan: Something much louder! Drums from here to Mörön, and nobody holding hands at all! Stupid!
  [KHL-0545] She’s got a shortcake with her, in a box from the bakery by the station. It’s the size for two.
  [KHL-0546] khan: It was the only size they had…
  [KHL-0547] player: Dude. They have like nine sizes in the window.
  [=KHL-0548] PROMPT: The cake is sitting there.
    [=KHL-0549] CHOICE: Get two forks. ⟨bond Khan +4⟩
      [KHL-0549b] khan: Fine! It’s for the god. It’s his birthday. This means nothing.
    [=KHL-0550] CHOICE: Say nothing about the cake. ⟨rivalry Khan +3⟩
      [KHL-0550b] She eats the whole thing by herself, staring at you, then says “Merry Christmas” to the wall and doesn’t speak to you again all night.
⟨if: Together⟩
  [KHL-0554] Khan has decided you’re going to see the Christmas lights in Shinjuku, because every couple in Tokyo will be there, and she wants them all to see you.
  [=KHL-0555] PROMPT: Where do you spend it?
    [=KHL-0556] CHOICE: Shinjuku, with everyone else. ⟨bond Khan +6⟩
      [KHL-0557] Every tree on the south side of Shinjuku station is wrapped in white lights, and fifty thousand people shuffle along underneath, murmuring.
      ⟨if: hyperacusis⟩
        [KHL-0558] Fifty thousand murmurs add up to a roar, and your ears ache with it. You keep her hand in your coat pocket and count your breaths.
        ⟨stress +4⟩
      [KHL-0559] khan: (to a total stranger) Don’t look at her! She’s spoken for, by order of the three goddesses! Look again and I’ll have your eyes out!
      [NEW] player: Khan. He was looking at the tree.
      [NEW] khan: He was looking near you!
      [KHL-0560] On the way back a church has its doors open and a choir going. She stops, hat off, for the whole carol, then critiques it all the way to the platform.
      [KHL-0561] khan: The tenor was wonderful! The theology was very heretic, a baby in a barn, honestly. We’re coming back next year. I want the front row.
    [=KHL-0563] CHOICE: Stay in. The floor, the cake, two forks. ⟨bond Khan +4, stress −5⟩
      ⟨if: you share Room 214⟩
        [KHL-0564] You eat a strawberry shortcake off the lid of its box on the floor of Room 214, with two forks and the radiator knocking.
      ⟨else⟩
        [KHL-0565] You eat a strawberry shortcake off the lid of its box on the floor, with two forks and the kerosene heater ticking in the corner.
      [=KHL-0566] khan: Yours is the one with the stable?
      [=KHL-0567] player: He’s not mine.
      [KHL-0568] khan: Well, he’s somebody’s! And it’s his birthday, and nobody in this whole country is singing to him. Somebody should.
      [KHL-0569] She sings him a Mongolian birthday song, very softly. Then she starts a second verse to the same tune, and stops halfway to tell you it’s yours.
      [NEW] khan: Don’t argue, my dear. I don’t care whose birthday it is.
