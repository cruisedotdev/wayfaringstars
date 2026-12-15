# ROM · js/content/paths/eureka_luft/depth/romance.js · Romance with Khan, part 2 (source lines 527–end: the tunnel, after the Program, the dates, friendship training, chatter, mail, goals, diary, voice)

## Notes for the author
- Scope: source lines 527 to the end, everything from THE TUNNEL on. Lines 1–526 (the slow burn, THE SECOND ONE, THREE WORDS, the year notebook, WHEREVER) belong to the other writer.
- No scenes cut or added, no mechanics changed. Effects in ⟨ ⟩ are copied from the code so the choices read right.
- Sex after the Program stays referenced, never described: the goddesses turned to the wall, the drum on the door, the missed dawn prayer, the ryokan maid, the one bunk, and the diary's "I'm not writing down why". It's all morning-after comedy or a door sliding shut. Every one of those lines sits behind the code's ADULT check (after the Program, 2005 or later), so they're adults.
- Renamed: THE WALL is now FACING THE WALL, so nobody mixes it up with the Wall, the squires' punishment run.
- Endings: the zinger and callback endings are gone. "Check." is no longer König's last word (she now admits she wanted somebody to see her solve a problem). "She's a professional." and "No. But they'll have heard about it." were setup-and-payoff volleys and are now Khan going over the top. "Like the swan" (a callback) and "Nobody else noticed." (a wry closer) now end on a character's line instead. Quiet gestures that carried a moment on their own (König's stopwatch, the two-finger tap, the little finger, Khan saying your name after she's left you) now say plainly what they mean.
- Khan is never cruel: in the pool she sees you wince and switches to mouthing it; she plays the press with a rolled-up newspaper, not at full volume; she reads the "passenger" headline between breaths.
- The tunnel's "else" branch also plays if you're deaf, so Khan now yells it from four inches away, close enough to read off her lips. It reads fine either way.
- Glosses at first mention: the runners' tunnel, milk tea, the Institute, Khan's prayer drum, the S-Bahn, Mörön (in both scenes that name it, since either can come first), Marienplatz, Glühwein and Kinderpunsch, the Yamanote line, the ryokan, keitai, melon bread, wall sits.
- Small new details, yours to keep or cut: Khan was nine when she wanted to ride the ice trucks on the lake north of Mörön; Caviar's chicken Pavlova bites (as in GRP.md); König took eleven minutes over a mate in four; the ryokan maid "has been doing this forty years" (Khan's guess).
- Continuity: in THE LOOP Khan refused to bless Shibuya, but going clockwise from Shinjuku she's asleep long before Shibuya, so now she warns you in advance. Caviar's chickens stay at eleven: that branch only plays in Tokyo, and after the Program Caviar only races on if she's with König in Bavaria. König comes *down* to your door (her room is on the top floor, yours on the second). The two bells at 04:30 are kept.
- Mail, goals, chatter, diary and voice lines have no key in the code, so they're plain text under a ⟨ ⟩ note saying what they are. Most diary entries and all five voice lines were already right and are kept as they are. Khan's mail was rewritten in the fix pass (below).
- Spelling: centimetres, metres, apologises, grey, round and kilometres are now American. FOUR CENTIMETRES is now FOUR CENTIMETERS, and Fuchu is Fuchū.

### Fix pass
- Khan's mail here now matches your KHL-2 mail: proper capitals, no emoji, kaomoji or stars. The "that heart is a mistake / the phone did it" joke went with the heart, so now it's "Good luck today, cutie." / "That word was a mistake." / "Do not reply." The sweater-on-the-pillow mail now ends "It is not enough. I miss you horribly!"
- STARNBERG: Khan blessing a swan (from your list of things that are "out there") is replaced with a plain line: she wants to walk all the way around the lake, and you make it a quarter of the way.
- THE LOOP: Khan skips Shibuya because "Shibuya is full of sin! Eejee won't go near it," instead of Shibuya "knowing what it did".
- Similes and objects with feelings are cut from narration, chatter and diary (the wall that won't stop talking, the duvet trains, the garden-hose hamstring, the trees that give up, "like a weather report", "talking underwater"). The diary now says the feeling plainly instead.
- Small joins: Lüft says "Huh." before Flight's "You're welcome" in FOUR CENTIMETERS; Lüft answers Khan's "Happy birthday to him!" at the Christmas market; the snowman line no longer comes before the snowman.

### Round three
- THE TUNNEL (lost): she told the goddesses they could break her legs instead. SEVEN O’CLOCK: she’ll kneel on dry rice all night for missing the prayer. DO NOT DISTURB: whoever knocked would have broken out in boils, and König just moves her piece.
- Chatter: Khan falls asleep halfway through telling you what the Second Goddess does to heathens after they die, and you’ve heard it enough times to finish it. The race-day mail has a third message: “If anyone boxes you in, I will pray their knees out of joint.” It’s a new string in the k.r.knees array.
- König’s “knight” in DO NOT DISTURB stays. It’s the chess piece’s name, and the line never had a horse in it.

## luft.romance.race.tunnel · THE TUNNEL
⟨plays: after a race in Japan, sometimes (30%, at most once every 16 turns), when you're Together with Khan, she's around, and she didn't run in it · stress −3⟩

[=ROM-0530] TITLE: THE TUNNEL
⟨if: you won⟩
  [ROM-0533] Khan is waiting at the mouth of the runners’ tunnel under the stands, where she’s absolutely not allowed to be. Two stewards gave up on her about a minute ago.
  [ROM-0534] She picks you up off the ground, silks, mud and all, and swings you around once, and you’re too tired to fight it, and honestly you don’t want to.
  ⟨if: hyperacusis⟩
    [ROM-0535] She doesn’t shout, and you can see it’s killing her. She says it into your hair instead, over and over: my crooked miracle, my muddy, crooked miracle.
  ⟨else⟩
    [NEW] She yells it from four inches away, close enough to read off her lips.
    [ROM-0536] khan: Look at you! LOOK at you! You crooked, muddy miracle!
⟨else (you lost)⟩
  [=ROM-0538] Khan is waiting at the mouth of the tunnel.
  [ROM-0539] She doesn’t ask about the race. She just puts her arms around you, mud and all, and holds on.
  [NEW] khan: (low) You’re in one piece. That’s all I asked the goddesses for this morning. Not a win. You, walking back up this tunnel on your own two legs. I told them they could break mine instead.
  [NEW] player: I lost, dude…
  [NEW] khan: I know, I have eyes! Hush.

## luft.romance.adult.wall · FACING THE WALL
⟨plays: a morning after the Program, 2005 or later, sometimes (30%), when you're Together, she's around, and you share a roof (Room 214, the flat in Fuchū, or the Institute) · stress −4, bond Khan +2⟩
[ROM-0549] TITLE: FACING THE WALL
[=ROM-0549b] SUB: Morning
[ROM-0551] In the morning the three little wooden goddesses on Khan’s shelf are all turned to face the wall. She had a hard time turning them around last night, your hands in places they shouldn’t have been, pinning limbs to the sheets and her head against the pillows. You didn’t even notice her do so. It was a very vibrant night for you, anyways. Why dwell on the little?
[=ROM-0552] player: Why are they facing the wall?
[ROM-0553] khan: They’ve seen enough.
[NEW] player: …Seen enough of what?
[NEW] khan: Don’t make me say it in front of them..! They can still hear, my dear!
[ROM-0554] After breakfast she turns them back around one at a time and apologizes to each. The Second Goddess gets the longest apology, because according to Khan she’s the one who gossips.
[NEW] khan: We… should do that more often.
[NEW] player: What? Bang?
[NEW] khan: Please be less crude!
[NEW] player: You’re one to talk, Khan.

## luft.romance.adult.drum · DO NOT DISTURB
⟨plays: after the Program, 2005 or later, sometimes (30%), when you hailed the house, Khan has come to the Institute with you, and you've met König · stress −3, bond Khan +2, König +1⟩
[=ROM-0561] TITLE: DO NOT DISTURB
[=ROM-0561b] SUB: The Institute
[ROM-0563] Nothing at the Institute, the house’s school out here in Bavaria, locks from the inside.
[ROM-0564] Khan fixes that by hanging her prayer drum on the outside handle of your door, and the whole corridor gets the message by lunch. It’s her version of the college ‘sock on the handle’. Gives you two privacy.
[ROM-0565] On Sunday afternoon your sister comes down from the top floor with a chess problem for you, sees the drum, and stops dead.
[ROM-0566] Then she turns around and goes back on tiptoe so her steel soles won’t ring.
[ROM-0568] That evening, over the chessboard, she waits until the middle game to say it,
[=ROM-0569] konig: Your drum was on the door.
[=ROM-0570] khan: It was!
[NEW] player: Can we not.
[NEW] khan: It’s a holy drum! It stood guard. Whoever knocked would have broken out in boils from head to foot, so she went away!
[ROM-0571] Your sister moves a knight without looking at either of you, the tips of her ears gone pink. She’s embarrassed. You haven’t seen that since you were both squires.
[=ROM-0572] konig: Check.
[NEW] konig: I had a mate in four for you. It took me eleven minutes. I wanted somebody to see.

## luft.romance.adult.late · SEVEN O'CLOCK
⟨plays: a morning after the Program, 2005 or later, sometimes (30%), when you're Together, she's around, and you share a roof · stress −4, energy +4⟩
[=ROM-0579] TITLE: SEVEN O’CLOCK
[=ROM-0579b] SUB: Morning
[ROM-0581] Khan wakes at seven, sees the clock, and sits bolt upright, taking the blanket with her. It rips off of you, and you’re rather stunned, still unclothed and all.
[ROM-0582] khan: The dawn prayer! I missed the dawn prayer! I haven’t missed it once since I was six. Oh fuck! Not with the flu. Not on a camel, in a sandstorm! I’ll have to kneel on dry rice all night for this!
[NEW] You peel the blanket back over yourself and grunt.
[ROM-0583] player: They’ll live, dude. Lie down.
[ROM-0584] She lies back down, slowly, and stares at the ceiling.
[ROM-0585] khan: …They’ll understand. The First Goddess was young once.
[ROM-0586] player: Shit. I didn’t know the First Goddess had a strap-on too.
[ROM-0587] khan: Do not say that? Oh my gosh?!
[NEW] A pillow gets thrown at your face.
[ROM-0588] She says the prayer at half past seven instead, in a whisper, with her face in your neck, and it takes twice as long as usual because she keeps stopping to giggle, kissing your collarbone inbetween words.

## luft.romance.date.chapel · THE CHAPEL
⟨plays: when you take Khan to the old chapel above the village on a date (Bavaria only). The engine applies bond, stress and money for every date.⟩
[=ROM-0597] TITLE: THE CHAPEL
[=ROM-0597b] SUB: {date}
[ROM-0599] The old chapel above the village has six pews and whitewashed walls, and it smells of cold stone and old wax.
[ROM-0600] Khan lights a candle for each of her goddesses in somebody else’s church and asks you, very seriously, not to tell the priest.
[NEW] player: There’s no priest, dude.
[NEW] khan: There’s always a priest, you suspicious little creature.
⟨if: hyperacusis⟩
  [ROM-0601] It’s the quietest room in Bavaria. Even her whisper echoes.
⟨else, if: deaf (Silence)⟩
  [ROM-0602] The candle flames barely move, and for once the world looks exactly as quiet as it sounds to you.
[ROM-0603] You sit at the back for an hour. Halfway through she puts her head on your shoulder and keeps praying from there, and you feel every word through your collarbone.
[=ROM-0604] In the porch on the way out she kisses you, under a sign that asks visitors to be respectful.
[ROM-0605] khan: I was! I kept my voice down the whole hour, and the porch doesn’t count, it’s practically outside!

## luft.romance.date.starnberg · STARNBERG
⟨plays: when you take Khan to the lake at Starnberg on a date (Bavaria only). One of two variants at random.⟩

[=ROM-0609] TITLE: STARNBERG
[=ROM-0609b] SUB: {date}
[ROM-0611] The lake at Starnberg, half an hour out of Munich on the S-Bahn, the local train, is gray and flat, and the boathouse is shut, like always.
[ROM-0612] Khan wants to walk all the way around the lake. You make it about a quarter of the way.
⟨random, variant 1⟩
  [ROM-0614] You sit on the boathouse step out of the wind, and she tells you about the big lake north of Mörön, her grandmother’s town in Mongolia, where trucks drive across the ice all winter.
  [NEW] khan: Big trucks full of flour, right on the ice! My grandmother wouldn’t let me ride one. She said one goes through the ice every winter. I said I didn’t care. I was nine.
⟨random, variant 2⟩
  [ROM-0615] You sit on the end of the jetty with your boots over the water. She leans on you, and you lean back.
⟨if: November to March⟩
  [=ROM-0617] It’s bitterly cold. She grew up somewhere colder, and reminds you every few minutes, very smug, with her teeth chattering.
[ROM-0618] On the S-Bahn home she keeps your hand on her knee and glares at anybody who looks.

## luft.romance.date.christkindl · THE CHRISTMAS MARKET
⟨plays: when you take Khan to the Christmas market in Munich on a date (Bavaria, December; a loud place)⟩

[=ROM-0622] TITLE: THE CHRISTMAS MARKET
[=ROM-0622b] SUB: {date}
[ROM-0624] The Christmas market packs Marienplatz, the big square in the middle of Munich, and it all smells of roast almonds and hot sugar.
⟨if: hyperacusis⟩
  [=ROM-0626] !! A brass band starts up on the town-hall balcony.
  ⟨if: you own the earplugs⟩
    [ROM-0627] The plugs help, but the tuba still gets into your back teeth. Khan keeps herself between you and the balcony all evening anyway.
  ⟨else⟩
    [ROM-0628] The tuba goes straight into your skull. Khan keeps herself between you and the balcony for the rest of the night.
[=ROM-0630] She buys a wooden star for each goddess and a paper cone of almonds for you, and feeds you the almonds one at a time as you walk.
⟨if: she knows about your drinking⟩
  [ROM-0631] At the Glühwein stall, hot spiced wine in mugs, she buys two cups of Kinderpunsch, the children’s punch, and hands you one without a word. You know why, and you’re grateful she didn’t make you say no.
[=ROM-0632] Under the town-hall clock she kisses you with sugar on her mouth, in front of about four thousand Bavarians.
[ROM-0633] khan: Merry Christmas! That’s the right one, isn’t it? It’s his birthday, the baby in the straw? Happy birthday to him!
[NEW] player: Yeah. Close enough.

## luft.romance.date.yamanote · THE LOOP
⟨plays: when you take Khan round the Yamanote line on a date (Tokyo)⟩

[=ROM-0637] TITLE: THE LOOP
[=ROM-0637b] SUB: {date}
[ROM-0639] The Yamanote line is the green loop train around central Tokyo, twenty-nine stations, about an hour, and if you never get off you only pay once.
[=ROM-0640] You get on at Shinjuku at ten at night, after the rush, and take the end seats.
⟨if: hyperacusis⟩
  [=ROM-0641] The brakes shriek into every station. By Ōtsuka Khan has worked out which ones are worst, and puts her hands over your ears for those.
[ROM-0642] Khan names every station as it comes up and blesses most of them. She’s already warned you she won’t bless Shibuya.
[NEW] player: What’s wrong with Shibuya?
[NEW] khan: Shibuya is full of sin! Eejee won’t go near it. Don’t even look out the window there, cutie.
[ROM-0643] Somewhere after Tokyo station she falls asleep on your shoulder with her hair in your mouth, and you leave it there, because moving it might wake her.
[ROM-0644] You go around twice. You don’t wake her at Shinjuku the second time either, and you only just make the last train back to Fuchū.

## luft.romance.date.snow · SNOW
⟨plays: when you take Khan out into Fuchū under snow on a date (Tokyo, January or February)⟩

[=ROM-0648] TITLE: SNOW
[=ROM-0648b] SUB: {date}
[ROM-0650] It snows in Fuchū overnight, five centimeters, which in Tokyo is enough to stop the buses.
⟨if: hyperacusis⟩
  [ROM-0652] You go out at eleven, and it’s quiet. The snow muffles everything, even the trains on the Keiō line.
  [ROM-0653] You stand in the middle of the road and listen to nothing. Your ears haven’t felt this good in years.
⟨else⟩
  [=ROM-0654] You go out at eleven. The street is white and empty, and yours are the only footprints in it.
[ROM-0655] Khan is unbearably smug. Where she grew up, in the north of Mongolia, five centimeters is nothing.
[NEW] khan: This is a dusting! At my grandmother’s the snow comes up to the goats’ bellies, and the goats don’t complain!
[ROM-0656] Then she builds a snowman anyway, a very small one, with a mandarin for a nose and three pebbles on its front for the goddesses.
[ROM-0657] Under the streetlight she kisses you with snow in her eyelashes, and presses her freezing nose into your cheek on purpose to hear you yelp.

## luft.romance.date.hakone · HAKONE
⟨plays: when you take Khan to Hakone for the night on a date (Tokyo, after the Program). The bedroom half depends on the year.⟩

[=ROM-0661] TITLE: HAKONE
[=ROM-0661b] SUB: {date}
[ROM-0663] Two hours on the Odakyū line and a bus up the mountain to a ryokan, an old Japanese inn on the river, all dark wood and paper doors.
[ROM-0664] Dinner comes to the room on twelve small plates. Khan wants the name of every one, and then eats yours as well.
⟨if: hyperacusis⟩
  [=ROM-0665] All evening the only sound is the river going over rocks under the window. You keep waiting for it to get to you. It never does.
⟨if: 2005 or later⟩
  [ROM-0667] The maid lays out the two futons side by side, bows, and slides the paper door shut behind her.
  [=ROM-0668] Khan looks at the door, then at you.
  [ROM-0669] khan: I left the goddesses at home. On purpose! I told them it was a work trip.
  [NEW] player: …Dude.
  [NEW] khan: Don’t you “dude” me, duchess. Come here.
  ⟨a break: the door stays shut, then the next morning⟩
  [=ROM-0671] In the morning breakfast is laid out in the next room, and the maid is very careful not to look at either of you.
  [ROM-0672] khan: (pouring the tea, in a loud whisper) She knows.
  [ROM-0673] player: She doesn’t know. Drink your tea.
  [ROM-0674] khan: She knows! She’s been doing this forty years, she knew before we did! Look at her, she can’t even look at the rice!
⟨else (before 2005)⟩
  [=ROM-0676] The maid lays out two futons a polite distance apart. Khan drags hers across the moment the door shuts.
  [=ROM-0677] You fall asleep talking, hands linked over the join, with the river going under the window.

## luft.romance.date.hut · THE HUT
⟨plays: when you take Khan up to the hut above the treeline on a date (Bavaria, June to September)⟩

[=ROM-0682] TITLE: THE HUT
[=ROM-0682b] SUB: {date}
[ROM-0684] Three hours up through the pines and then over bare rock, above the last of the trees.
[=ROM-0685] The hut is one stone room with a stove and a single window. Below it the whole valley goes blue in the evening.
⟨if: hyperacusis⟩
  [ROM-0686] Up here there’s the wind, and cowbells somewhere far below, and that’s all. You sit on the step, and your shoulders finally drop.
[ROM-0687] Khan stands on the rock outside with her arms flung out.
[NEW] khan: Finally, some room! Everything in Europe is so small!
[=ROM-0688] khan: My grandmother would like it. She’d say it needs more sky.
[=ROM-0689] There’s one bunk.
[ROM-0690] khan: (delighted) One bed! Scandalous! I’m writing to my grandmother immediately.
[NEW] player: Don’t you fucking dare.
⟨a break, then the next morning⟩
[ROM-0692] In the morning the stove has gone out and neither of you wants to get up and light it. Khan loses, by rules she makes up on the spot and changes twice, and lights it wrapped in your coat, swearing at it in Mongolian.

## luft.friend.khan.paper · WITH KHAN
⟨plays: friendship training with Khan before you're Together (and she hasn't left you), on a running drill: speed, stamina or strength · rivalry Khan +1⟩

[=ROM-0704] TITLE: WITH KHAN
⟨if: deaf (Silence)⟩
  [=ROM-0707] Khan jogs beside you holding up the racing paper, open at its verdict on you, so you can’t miss it.
  [=ROM-0707b] ~ THE OTHER SISTER IS A PASSENGER.
⟨else⟩
  [ROM-0708] Khan jogs beside you reading the racing paper’s verdict on you out loud, between breaths.
  [ROM-0708b] khan: “The other sister… is a… passenger!” Ha! A passenger!
[=ROM-0709] You finish the last rep a full second up, mostly to get away from it.
[ROM-0710] khan: (wheezing) Make them eat it, you spiteful little passenger!

## luft.friend.khan.knees · WITH KHAN
⟨plays: friendship training with Khan once you're Together, on strength or willpower · stress −2⟩

[=ROM-0715] TITLE: WITH KHAN
[=ROM-0718] Khan holds your feet for sit-ups and kisses your knee on every tenth one.
⟨if: at Tracen (the Program, or you hailed Tracen)⟩
  [ROM-0719] trainer: (not looking up from her clipboard) I’m not seeing this, kid. Keep counting.
[ROM-0720] khan: Ninety-nine. A hundred! Both knees. The finest knees the goddesses ever bolted onto a German, cutie!

## luft.friend.khan.pool · WITH KHAN
⟨plays: friendship training with Khan once you're Together, on stamina (the pool) · STA +2⟩

[=ROM-0725] TITLE: WITH KHAN
[=ROM-0728] Khan swims the lane next to yours and comes up at every wall to tell you you’re beautiful, with her goggles on.
⟨if: hyperacusis⟩
  [ROM-0729] The pool hall echoes it back three times, and she sees you wince. After that she just mouths it at every wall, enormous, with her whole face.

## luft.friend.khan.film · WITH KHAN
⟨plays: friendship training with Khan on intelligence (race tapes), unless she's left you · INT +2⟩

[=ROM-0734] TITLE: WITH KHAN
[=ROM-0737] Khan sits in on your film session and gives every runner on the tape the name of a minor demon.
[NEW] khan: That one’s the demon of elbows! That one’s the demon of going out too fast. Look at her, she’s dying already!
[ROM-0738] She’s right about the pace in the second race, which annoys you so much you go through it frame by frame to prove her wrong, and can’t.

## luft.friend.khan.press · WITH KHAN
⟨plays: friendship training with Khan on charisma (a mock press conference), unless she's left you · CHA +2⟩

[=ROM-0743] TITLE: WITH KHAN
[ROM-0746] Khan plays the press at your mock press conference from the back row, with a rolled-up newspaper for a microphone.
[ROM-0747] khan: Miss Lüft! Miss Lüft! Is it true you sulk in your sleep? Is it true you bit a steward?
[ROM-0748] You answer without blinking. After her, the real reporters are going to be easy.

## luft.friend.khan.left · WITH KHAN
⟨plays: friendship training with Khan after she's left you (the ultimatum, khan.js)⟩

[=ROM-0753] TITLE: WITH KHAN
[ROM-0756] Khan trains in the next lane and doesn’t say a word to you. You’ve never seen her this quiet, and you hate it more than any noise she’s ever made.
⟨if: deaf (Silence)⟩
  [=ROM-0757] On the last rep, when you start to fade, she touches the back of your hand once on the way past.
⟨else⟩
  [=ROM-0758] On the last rep, when you start to fade, she says your name once, at a normal volume.
[ROM-0759] You don’t fade. It’s the first time she’s reached for you since she left, and you think about it all the way home.

## luft.friend.konig.stride · TWO FINGERS
⟨plays: friendship training with König on a running drill · SPD +2⟩

[=ROM-0765] TITLE: TWO FINGERS
⟨if: you hailed the house (Bavaria)⟩
  [ROM-0768] Your sister runs the Institute yard beside you after the two bells at half past four, in the dark, without a word.
⟨else⟩
  [=ROM-0769] König runs a lap beside you without a word.
[ROM-0770] At the 600 she reaches over and taps your right hip twice with two fingers. Your stride opens up by a hand.
[ROM-0771] She doesn’t look around, and you don’t say thank you, because then it’d be a conversation, and neither of you knows how to have that one yet.

## luft.friend.konig.wall · LITTLE FINGER
⟨plays: friendship training with König on willpower · WIL +2⟩

[=ROM-0776] TITLE: LITTLE FINGER
[ROM-0779] Wall sits: back flat to the wall, knees bent square, until your thighs give out. König takes the spot next to yours, eyes on nothing. Neither of you speaks.
[=ROM-0780] When your legs start to shake, she moves her little finger across so it rests against yours.
[ROM-0781] You last another full minute, because your sister is holding your hand, sort of.

## luft.friend.konig.film · WHERE
⟨plays: friendship training with König on intelligence (race tapes) · INT +2⟩

[=ROM-0786] TITLE: WHERE
[ROM-0789] König puts on the tape of one of her own races and stops it 400 meters out.
[=ROM-0790] konig: Where?
[=ROM-0791] You point at a gap on the rail. She runs it on. She went exactly there.
[=ROM-0792] konig: Good.
[NEW] player: That’s it?
[NEW] konig: It was good. I said so.

## luft.friend.konig.press · THE FOURTH QUESTION
⟨plays: friendship training with König on charisma (a mock press conference)⟩

[=ROM-0797] TITLE: THE FOURTH QUESTION
[=ROM-0800] König watches your mock press conference from the back with her arms folded.
[ROM-0801] Afterward, on the stairs, without stopping,
[ROM-0802] konig: You smiled at the fourth question. Don’t. They’ll print it.
[ROM-0803] player: It was a stupid question, dude.
[NEW] konig: They’re all stupid. Practice your face in the mirror tonight.

## luft.friend.konig.any · IN STEP
⟨plays: friendship training with König, any drill⟩

[=ROM-0807] TITLE: IN STEP
[ROM-0810] König trains beside you all session without a word. When you finish she hands you her stopwatch, already stopped on your time, and walks off. She’s proud of you. She won’t ever say it.

## luft.friend.konig.war · SPLITS
⟨plays: friendship training with König after you've told her you want her crown (konig.js)⟩

[=ROM-0815] TITLE: SPLITS
[ROM-0818] König gives you splits and nothing else since you told her you want her crown. Every one of them is right to the tenth, so she’s still watching every step.

## luft.friend.caviar.sorry · SORRY
⟨plays: friendship training with Caviar on speed or strength · SPD +2⟩

[=ROM-0824] TITLE: SORRY
[ROM-0827] Caviar runs the 200s with you and finishes a length up every time.
[=ROM-0828] caviar: Sorry! Sorry. I’ll go slower.
[=ROM-0829] player: Don’t you dare.
[ROM-0830] She doesn’t. She apologizes at every finish line anyway, out of breath, until you’re both laughing too hard to run.
[NEW] caviar: Sorry! No, I’m not. Yes I am. Again?

## luft.friend.caviar.pool · LENGTHS
⟨plays: friendship training with Caviar on stamina (the pool)⟩

[=ROM-0835] TITLE: LENGTHS
[ROM-0838] Caviar swims the next lane and waits for you at the end of every length, treading water, and apologizes for waiting.
⟨if: hyperacusis⟩
  [ROM-0839] She counts your lengths out loud, at the volume you told her was okay months ago. She wrote that down, and she’s never once gotten it wrong.

## luft.friend.caviar.any · WITH CAVIAR
⟨plays: friendship training with Caviar, any drill⟩

[=ROM-0843] TITLE: WITH CAVIAR
⟨if: you hailed the house (Bavaria)⟩
  [=ROM-0847] In the Institute yard Caviar trains in borrowed Königsstätten whites, too long at the cuffs.
  [ROM-0848] She still beats you to the end of the yard, and says sorry.
⟨else⟩
  [ROM-0850] Caviar stretches beside you and tells you about her mum’s chickens back in Victoria, all eleven, by name.
  [NEW] caviar: …and Pavlova bites. Mum says she’s just shy.
  [ROM-0851] By the last chicken your hamstrings feel fine.

## luft.friend.flight.watch · HUNDREDTHS
⟨plays: friendship training with Flight on speed or stamina · SPD +2⟩

[=ROM-0858] TITLE: HUNDREDTHS
[ROM-0861] Flight has built her own stopwatch out of a calculator and a relay. It reads to the hundredth.
⟨if: deaf (Silence)⟩
  [ROM-0862] There’s a little red bulb on top that flashes at every split. She wired it in for you and won’t talk about it, and it’s one of the nicest things anybody’s ever built you.
⟨else, if: hyperacusis⟩
  [ROM-0863] It used to beep. She pulled the beeper out for you, put a red bulb in its place, and won’t talk about it, and it’s one of the nicest things anybody’s ever built you.
⟨else⟩
  [=ROM-0864] It beeps at every split. She calls the beep “a design concession.”
[ROM-0865] flight: Your second 200 was eleven hundredths slow. Eleven! Don’t argue with me, argue with the relay!

## luft.friend.flight.film · FOUR CENTIMETERS
⟨plays: friendship training with Flight on intelligence or strength · INT +2⟩

[ROM-0870] TITLE: FOUR CENTIMETERS
[ROM-0873] Flight runs your race tape through her own projector one frame at a time and measures your stride off the wall with a steel ruler.
[ROM-0874] flight: Your left foot lands four centimeters long. It’s been costing you since spring. Didn’t anybody notice?
[NEW] player: Huh.
[ROM-0875] flight: You’re welcome. No, don’t say thank you. Then I’d have to say something back.

## luft.friend.flight.any · WITH FLIGHT
⟨plays: friendship training with Flight, any drill⟩

[=ROM-0880] TITLE: WITH FLIGHT
[=ROM-0883] Flight times you from the infield with her arms folded and says nothing encouraging all session.
[ROM-0884] That night your keitai, your flip phone, buzzes three times.
[=ROM-0885] ~ “good session”
[=ROM-0886] ~ “statistically”
[=ROM-0887] ~ “nvm”

## luft.friend.flora.tea · PROPERLY
⟨plays: friendship training with Flora, any drill (until she retires) · energy +4⟩

[=ROM-0893] TITLE: PROPERLY
[=ROM-0896] Flora brings a thermos of tea to the track and won’t let you near it until you’ve stretched properly.
[ROM-0897] Properly turns out to be twenty minutes. She does every one with you, in the ragged boots that used to be her mother’s.
[NEW] flora: Don’t make that face, sweetheart..! Twenty minutes now or two weeks on crutches. Hell, I’ve done the crutches.
[=ROM-0898] The tea is chamomile and something from the greenhouse she won’t name.

## luft.friend.flora.step · THE GREENHOUSE STEP
⟨plays: friendship training with Flora on a running drill · stress −2⟩

[=ROM-0903] TITLE: THE GREENHOUSE STEP
[=ROM-0906] Afterwards Flora sits you on the greenhouse step for your hamstring stretch, holding your heel up with one hand and pouring tea with the other.
[ROM-0907] flora: Breathe out. Further… There. Hell, hon, when did you last stretch these?

## luft.friend.flora.loop · THE LONG LOOP
⟨plays: friendship training with Flora on stamina⟩

[=ROM-0912] TITLE: THE LONG LOOP
[ROM-0915] Flora jogs the long loop beside you at an easy pace and talks about compost the whole way, eggshells and coffee grounds and all.
[ROM-0916] You’re three kilometers further than you meant to go before you notice she’s doing it on purpose, to keep your head off the distance.

## luft.friend.manowar.hill · MELON BREAD
⟨plays: friendship training with Man O' War on strength (the Program years) · STR +2, ¥−1,300⟩

[=ROM-0922] TITLE: MELON BREAD
[ROM-0925] Man O’ War turns hill repeats into a contest, with half the middle table watching. Loser buys melon bread for everyone, the sweet buns with the cookie crust.
⟨if: hyperacusis⟩
  [=ROM-0926] !! Man O’ War blows a referee’s whistle to start each rep.
[=ROM-0927] You lose five to four and buy melon bread for eleven people.
[ROM-0928] manowar: Rematch Thursday, Bavaria! New rules! You’re gonna hate every single one!

## luft.friend.manowar.rules · NEW RULES
⟨plays: friendship training with Man O' War on speed or stamina⟩

[=ROM-0933] TITLE: NEW RULES
[ROM-0936] Man O’ War invents a new rule for every rep. Hop the last ten meters. Run it while she reads your horoscope out loud.
[NEW] manowar: Scorpio! “A stranger will bring you news.” Oh my goddesses, that’s me! Run faster, I have news!
[=ROM-0937] Every rule is stupid. You get faster anyway, and she claims the credit.

## luft.friend.manowar.any · WITH MAN O' WAR
⟨plays: friendship training with Man O' War, any drill⟩

[=ROM-0941] TITLE: WITH MAN O’ WAR
⟨if: she's gotten bored of you⟩
  [=ROM-0945] Man O’ War trains beside you for half the session, then spots someone more interesting across the track and goes.
  [ROM-0946] You finish without her. You were nearly at her pace, and you wanted her to see it, and you’re annoyed at yourself for that.
⟨else⟩
  [=ROM-0948] Man O’ War bets you a week of lunches on the session. You don’t remember agreeing.
  [=ROM-0949] You win. She pays up in full at the middle table, in front of everyone, with a speech.
  [NEW] manowar: Okay, everybody shut up! Bavaria beat me today, fair and square, and it was fucking disgusting. I’m buying her lunch all week. Anybody laughs, I sit on them.

## CHATTER · Khan's idle lines
⟨plays: one of these can come up when you spend time with Khan, picked by romance stage⟩

⟨Thorn in your side (each half the time)⟩
[ROM-0958] Khan eats the last mandarin off your desk, right in front of you, and leaves the peel in your shoe. You hate her. You really, really hate her.
[ROM-0959] You catch yourself watching the door for Khan all evening. It’s because she’s loud and you want some warning. Obviously.
⟨Something there⟩
[ROM-0961] Khan falls asleep on your bed instead of hers, so you do your homework on hers, under a blanket that smells of her sandalwood. Neither of you mentions it, because then it’d be a thing.
[ROM-0962] Khan calls you “cutie” at lunch like always, except this time it comes out soft, and she hears it too. She spends the rest of the meal insulting your posture to make up for it.
[ROM-0963] Khan works a knot out of your calf with both thumbs, telling it it’s a disgrace to all three goddesses. Her hands are very gentle.
⟨Together⟩
[ROM-0965] Khan kisses the top of your head every time she passes your chair. She says it’s a blessing. You stop flinching by the evening. By the end of the week you’re leaning into it.
[ROM-0966] Khan hugs you from behind while you lace your boots and stays there, chin on your head, narrating your knots. “A double knot! How bold, how very German.”
[ROM-0967] Khan walks you to the gym holding your hand and swinging it. You let her. You’d die before admitting you like it.
[ROM-0968] Khan calls you “my magnificent sour plum” in front of Hisame. You go red to the ears.
[ROM-0969] Khan falls asleep with her face in your shoulder, halfway through telling you what the Second Goddess does to heathens after they die. You finish the sentence for her in your head. You’ve heard it enough times.
[ROM-0970] You fix the collar of Khan’s coat without thinking. She goes very still and lets you, then tells everyone at dinner that you dressed her this morning.
[=ROM-0971] Khan puts her freezing hands on the back of your neck to watch you jump, then leaves them there to warm up. You tip your head back into them.
⟨Steady⟩
[ROM-0973] Khan stops a stranger on the station platform to tell him you’re the finest, crossest woman in the hemisphere. You’re mortified, and you also kind of want her to say it again.
[ROM-0974] You catch yourself humming her dawn prayer while you brush your teeth. You stop. Khan heard every note from the doorway, and she is never, ever going to let it go.

## MAIL · Khan's keitai mail
⟨plays: text messages from Khan's flip phone. Each line in a group is a separate message. Proper capitals and no emoji, like her mail in KHL-2.⟩

⟨Something there, sent once⟩
[ROM-0978] Good luck today, cutie.
[ROM-0978b] That word was a mistake.
[ROM-0978c] Do not reply.
⟨Together⟩
[ROM-0979] My sulky little miracle.
[ROM-0979b] My crooked winner.
[ROM-0979c] My duchess of nothing in particular.
[ROM-0979d] I made a list on the train. It is very long. You will receive one a day.
⟨Together, under one roof⟩
[ROM-0980] Goodnight! I am two meters away, and I am mailing you anyway.
⟨Together, when you're entered in a race⟩
[ROM-0981] One kiss for each knee.
[ROM-0981b] And one for your face. The sulky one. You know the one.
[NEW] If anyone boxes you in, I will pray their knees out of joint.
⟨Together, November to February, sent once⟩
[ROM-0982] Your hands were cold at lunch. I am knitting you gloves. I cannot knit! The goddesses will guide the needles.
⟨Together, when she's somewhere else⟩
[ROM-0983] It is three in the morning here.
[ROM-0983b] I have put your sweater on the other pillow.
[ROM-0983c] It is not enough. I miss you horribly!

## GOALS · what Khan is after this month
⟨plays: shown in the peek and the monthly recap⟩

[=ROM-0987] Stop saying “cutie” to the German girl like I mean it.
[ROM-0988] A new word for my German girl every day.
[=ROM-0989] Learn to waltz. Lead.

## DIARY · Lüft's own hand
⟨plays: one entry is written at the end of a turn when one matches⟩

⟨Thorn in your side (one of two)⟩
[=ROM-0997] Khan said my stride looks like a folding chair. I ran the thousand two tenths faster to spite her and then she looked so happy about it I wanted to throw my spikes at her. She does it on purpose. I KNOW she does it on purpose. It still works, which is the worst part, honestly.
[=ROM-0998] She laughed at something I said at dinner. A real one, not her shouting laugh. I’ve been trying to work out what I said ever since so I can say it again.
⟨Something there, in Room 214 (one of two)⟩
[=ROM-1002] She talks in her sleep, in Mongolian. I don’t know what about. Hell, it could be about me. It’s probably about yaks.
[ROM-1003] Her bed is forty centimeters from mine. I didn’t measure. I’m just good with distances.
⟨after the typhoon night⟩
[ROM-1006] The lights came back on. That’s the whole entry. The lights came back on and the dorm mother knocked and Khan was on her own bed so fast I thought I’d dreamt it, and I didn’t, I know I didn’t. I wish they’d stayed off.
⟨you kept her shirt⟩
[ROM-1008] Still wearing her shirt. Day three. It needs a wash, honestly, and she still hasn’t asked for it back, and we’re both pretending that’s normal.
⟨she told you to ask her later⟩
[ROM-1010] She said ask her later. Properly. LATER! What does that even mean? I want to be angry about it and mostly I’ve just been counting weeks on the calendar.
⟨after THE SECOND ONE⟩
[ROM-1013] Second kiss. She asked for it FORMALLY. Hands behind her back and everything. I’m going to remember that forever.
⟨you said it back in Mongolian⟩
[=ROM-1015] Three words. Every night for weeks, and I thought they were for my knees. Hell. I said it back and she cried and pretended it was because she’d hit her head, which she had, but that wasn’t why. I don’t know what to do with my hands today.
⟨you said it back in German⟩
[=ROM-1017] Said it back in German so she’d have to go and look it up. She was outside the library before it opened. Three people told me. I picked German because I didn’t trust myself to say it in anything she could answer straight away, which is cowardly, and it still counts. It counts..!
⟨you didn't say it back⟩
[ROM-1019] I know what it means now. Every night she says it, and every night I don’t. I want to, I want to so much, and I open my mouth and nothing comes out, and then she’s asleep and it’s tomorrow.
⟨after FORTY-ONE (she counted you up the stairs)⟩
[=ROM-1021] Stairs dream. She counted me back up. I don’t remember getting past thirty. It’s the first time I’ve ever woken up from that one glad I was still here. Strange thing to write down. I’m leaving it in.
⟨Together, she's around (one of five)⟩
[=ROM-1024] She calls me hers in front of people now. I pretend I hate it. I don’t hate it. I’m writing that down so there’s a record somewhere, and then I’m hiding this book.
[ROM-1025] Woke up first. She sleeps with one arm over her head. I watched her for ten minutes, which is creepy, and I’d do it again.
[=ROM-1026] Her hands are always cold and she always puts them on my neck, on purpose, every time. I’ve started wearing my collar down for it. What is wrong with me..!
[ROM-1027] Kissed her on the stairs before training. Nobody saw. I’ve hated stairs for years, and now I go up those ones eight times a day thinking about her instead.
[=ROM-1028] She asked what I was thinking and I said nothing. It was her. It’s basically always her, which is embarrassing, and I’m not telling her, she’s loud enough already.
⟨Together, in Tokyo⟩
[=ROM-1031] She fell asleep on my shoulder on the Keiō line and I missed our stop on purpose. Two stops. We walked back in the dark with her hanging off my arm, complaining about my bony shoulder the whole way.
⟨Steady (one of two)⟩
[ROM-1034] She said “steady” again at breakfast. That’s every day this week. I laughed into my rice for no reason and she got so happy about it. It’s stupid how happy she gets over nothing. I want to make her that happy every day.
[=ROM-1035] Bought her the good incense from the temple shop and didn’t make it an event. Just left it on her pillow. Who am I.
⟨after her grandmother's coat⟩
[ROM-1038] Her grandmother sent me a coat. Me. Blue, with a yellow sash, and it fits, which means somebody in Mongolia has been told exactly how thin I am. I wore it to breakfast. Nobody laughed. Khan nearly did, and then didn’t. She said she’d prayed for this. I think she meant it.
⟨after the Program, 2005 on, after SEVEN O'CLOCK⟩
[=ROM-1040] Missed my alarm. Khan missed her prayer, which has never happened, she says, not even on a camel. Neither of us is sorry. I’m not writing down why.

## VOICE · the inner voice, after Khan speaks
⟨plays: the inner voice cutting in after one of Khan's lines in a story scene⟩

⟨before you're Together, once she's told you on the roof why she does it⟩
[=ROM-1045] You’re a job. She told you so on the roof.
⟨before you're Together, once you've found her notebook⟩
[=ROM-1046] Four girls in that notebook. You’re page five.
⟨Together⟩
[=ROM-1047] She says “mine” about her mandarins too.
⟨Together, self-worth under 40⟩
[=ROM-1048] Give it a year. Loud people get bored.
⟨Together, she doesn't know you drink yet, and you're drinking⟩
[=ROM-1049] She hasn’t seen the bad nights yet. Not properly.
