# SUM · js/content/paths/eureka_luft/depth/summit.js · The climb to World No.1

## Notes for the author
- Scope: all of summit.js, 511 IDs (including SUM-0897, the Bavaria noise line the coordinator added). No scenes cut, none added, no mechanics changed. Effects in ⟨ ⟩ are copied from the code so choices read right.
- Length: the build counts 8,361 words, which includes 130 key prefixes (TITLE:, CHOICE:, LINE:…). That leaves about 8,230 words of text against the table's 6,369, so 1.29×. The extra goes on glosses, Lüft talking back, and a few short speeches (Linder on the five, Khan at the summit, Venus on the one second König gives her).
- Broadcasts: Itsuki-san and Yuki (new speakers `itsuki` / `yuki`) appear twice. In UNDER YOURS, the first time she beats König with the list counting, they're written so it works at any track ("wherever they're calling it from today, track or studio"). In MONDAY's expelled branch they're on Mrs. Kanda's television (post.js gives her one on a bracket), with Itsuki saying "position one" and Yuki pointing out it isn't a race. The race itself is the race screen, so this file has no race narration. The scalp scenes are the minute after.
- Glosses added at first mention: the world list (every graded runner by points, faxed from Paris on Mondays), the scalp rule (said by whoever shows her the list), Godolphin, "the thing at the thousand", opposition, "the going", strings and yards on the Heath, Chantilly, Keeneland, American dirt racing, enka, konbini, L'Équipe, what hailing no one costs.
- Gestures now say what they mean: König's finger on the list, her one-word "Ten.", the cross over your name ("your sister only ever crosses out the girl she's scared of"), the hand on your shoulder, Mrs. Kanda's eggs.
- Ears: Khan drops to a hiss when she sees your ears go back (FIVE NAMES), walks 100 meters off to pray on the Heath, says "fingers in your ears" before she rings the bells, and leans out of the window before she yells at Fuchū. Man O' War drops her voice after she screams. Providence's whispering team now hurts to hear (study 11.1: hyperacusis is never a handy way to overhear things).
- Horses are myth: Venus's epilogue line said "unsaddling enclosure" and now says "weighing room", and the "groom" in a paddock variant is "one of the track staff". post.js (not mine) still has "unsaddling enclosure" in several places.
- Spelling and marks: kilometre, metres, coloured, apologises, programme, enquiries, travelled, biro and "round" are now American; Fuchu is Fuchū; König's "Mother would have..." uses "…".
- Continuity: Linder has no contractions on duty ("cannot"). The forty-one east steps are "the steps you went down that night", with no age and no "fell". MONDAY used to say "the first Monday after the Program", which is wrong for an expelled Lüft, so it now says "the first Monday you ever really looked".
- Small new details, yours to keep or cut: Linder says Venus's happiness is the one thing about her König can't stand; Lüft learned opposition at "like, six" (from your stepmother, both girls together, as in KON; the consistency sweep changed SUM-0591 and SUM-0607 to match); the Director "hasn't run like that since 1979"; Venus asks the starter about his knee; Mrs. Kanda switches the television off when Yuki suggests interviewing the noodle shop; Lüft says "Danke." to the empty doorway after König's "Mother would have been proud." No new named NPCs.
- Mostly kept as written: the epilogue and taglines (already in the lore register; four epilogue lines touched), the diary, the inner voice, the Opera O and Providence cameos (kept small), and König's lines, which were already short and petty in the right way.
- To decide: whether Lüft's "Danke." stays (it's the only thing she says in that beat).

### Reviewer
- FIRST (END.md) says nobody else ever saw her Monday pages in the shoebox, but MONDAY has König pin one to her door, and the Room 214 epilogue puts one on Khan's shelf. Keep both, or soften END's line?

### Fix pass
- Cut the comic set pieces and kept the plain event: Khan no longer "converts an Englishman" on the Heath or prays to the fog in her socks, the laundromat owner doesn't hand the press her price list, Mrs. Kanda doesn't charge them double, Caviar doesn't apologize to the toast, and the Director's menu joke is now "I'm framing this graph, and Tazuna can't stop me!"
- Khan's MONDAY mail now has capitals and no stars or kaomoji ("I am coming. Do not argue with me."). So in the "she left" branch, her lowercase "first" now stands out for having no capital and no exclamation mark, not for having no stars. Man O' War's two MONDAY mails are lowercase slang.
- Your lore edits applied here: the Tracen team jacket in THE FIRST NAME is red, and the hailed-no-one tagline's silks have a teal line (it said black).
- Reflowed two exchanges: in Kentucky, Man O' War asks first, Lüft says she trains at six, then "Get in the truck!". In BAVARIA, Lüft says "Yeah. I did." before "Nobody beats me!".
- FIVE NAMES is your scene, so only its similes and metaphors changed: "like a hymn sheet", the voice "two floors deeper", the coffee "shivering", Linder clearing his throat "like he means to", and the list "noticing".

### Round three
- MONDAY gets Khan’s zeal in full: she opened her hand on the shelf every Sunday for three years so the goddesses wouldn’t forget Lüft (SUM-0842), tells the neighbor that heathens who shout at good news have their tongues pulled out in the next life (SUM-0851b), mails that she hasn’t eaten since the race (SUM-0859), and, as a friend, says “Three years of my blood on that shelf” (SUM-0863).
- FIVE NAMES is your scene, so only one Khan line changed: “I’d break their legs for you, if the goddesses allowed it.” (SUM-0150, the flat branch). Elsewhere she fasts at Newmarket, prays barefoot in the Hidaka thistles, circles your name with a pricked thumb, and three of her epilogue lines carry it (barefoot at the bells, a blood thumbprint on the list, fasting before every race).
- Horse words: Chantilly’s “gallops” are “training tracks” and Newmarket’s “big yards” are “big teams”. The one feature line here (SUM-0513b, a Self-worth lock) was already plain and stays.
- Continuity fix: Man O’ War’s epilogue line (SUM-0966) said she learned and gave up the banjo. It now says she’s learning Korean, per your CONTINUITY note.

## Number words · code strings
⟨plays: nowhere as a line of its own. These build the spelled-out ranks (“forty-seventh”, “page three”) used all through this file. Leave them alone.⟩

[=SUM-0064] -${ONES[n % 10]}
[=SUM-0065] ${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${words(n % 100)}` : ''}
[=SUM-0066] en-GB
[=SUM-0070] ${TENS[Math.floor(n / 10)]}-${ONES_TH[n % 10]}
[=SUM-0071] ${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${nth(n % 100)}` : 'th'}
[=SUM-0074] en-GB

## konigMail · how König's keitai mail arrives (shared)
⟨plays: inside OPPOSITION (further down), when König is first, you’re second, and you don’t live in Bavaria. The scene adds “One word.” after it. The first line is for 2004 and earlier, when only an expelled Lüft can be on the list and König is still at Tracen; the second is for 2005 on, with König home in Bavaria.⟩
⟨if: 2004 or earlier⟩
  [SUM-0088] That night your keitai buzzes on the desk. It’s your sister, from a kilometer up the road at Tracen.
⟨else⟩
  [SUM-0088b] At four in the morning your keitai buzzes on the pillow. It’s Bavaria, where it’s still last night.

## luft.summit.goal · FIVE NAMES
⟨plays: once, the first turn after the hailing scene in story.js (or after you’re expelled). Who puts the world list in front of you depends on where you live. Sets climbFrom (your rank today), which MONDAY counts back to.⟩
[=SUM-0097] TITLE: FIVE NAMES
[=SUM-0097b] SUB: The world rankings
⟨the list lines every branch uses: the five, in today’s order, then you⟩
[=SUM-0102] ~ ${r.rank}. ${r.name}
[=SUM-0103] ~ ${me}. ${s.name}
⟨if: you hailed the house (Bavaria)⟩
  [SUM-0109] Linder’s office is over the Institute’s boot room. The world rankings are on his desk, nine typed pages faxed from Paris with every graded runner on the planet on them in order of points, and his coffee cup on one corner to stop them curling.
  [=SUM-0110] linder: Sit.
  [SUM-0111] He has ruled a pencil line under the fifth name, very straight. He hasn’t marked anything below it.
  ⟨the five⟩
  ⟨if: you’re past page one⟩
    [SUM-0113] You find yourself on page ${words(page)}. It takes a while.
  ⟨else⟩
    [SUM-0113b] You find yourself on the first page already. Linder clears his throat to say something about that, and then doesn’t.
  ⟨you⟩
  [SUM-0115] linder: The elders measure honor. Out there, nobody has heard of it. They count points.
  [SUM-0116] linder: I would like you to give them a number they cannot argue with.
  [=SUM-0117] player: Which number?
  [=SUM-0118] linder: One.
  [SUM-0119] linder: Your sister, you know.
  [SUM-0120] linder: The American ate lunch at the next table to yours for three years. Opera O races once a year, when she pleases, and old men take their hats off. Providence belongs to Godolphin. Godolphin is patient.
  [NEW] ~ Godolphin is the house out of Dubai that buys the best runners money can find and dresses every one of them in the same royal blue.
  [=SUM-0121] player: And Paques?
  [=SUM-0122] linder: Paques is happy.
  [NEW] player: That’s it? That’s the whole scouting report?
  [NEW] linder: It is the one thing about her that your sister cannot stand.
  [SUM-0123] linder: Finish in the first three, in the same race, with one of them behind you. The list pays for that, and takes the points off her for a year. It pays for very little else.
  [SUM-0124] Steel soles on the stairs. Your sister stops in the doorway, looks at the desk, and reaches right past your shoulder to put one finger on the top line of the first page.
  [=SUM-0125] konig: Here.
  ⟨if: you and König are at war (rivalry 60+, or konigWar)⟩
    [SUM-0127] She taps her own name twice, hard enough that the coffee shakes in Linder’s cup, and she doesn’t need to say the rest: this is where I am, come and try it. Then she goes.
  ⟨else⟩
    [SUM-0128] It’s her own name under her finger, and she means come up here and take it. Then she goes.
  ⟨if: Khan followed you to the house and is here⟩
    [SUM-0129] Khan has been out on the landing the whole time, obviously. She sticks a finger in the air and does your sister’s voice, much deeper than her own:
    [NEW] khan: Here.
    [NEW] linder: Agnes Khan. I can see your boots.
    [NEW] khan: What? It’s a very respectful impression! She’d be flattered!
  ⟨INT +2, honor +1⟩
⟨else, if: you hailed Tracen⟩
  [SUM-0133] The Director has taped the world rankings to her office wall, nine pages end to end, every graded runner on the planet in order of points. The list goes around a corner and stops behind the filing cabinet.
  [SUM-0134] director: Aha! Ms. Germany! Come in, come in. Find yourself!
  ⟨if: you’re past page four⟩
    [SUM-0135] You find yourself down by the filing cabinet, where you have to crouch. She’s circled you in green felt-tip anyway, twice.
  ⟨else⟩
    [SUM-0135b] You find yourself over by the window. She’s already circled you in green felt-tip.
  ⟨you⟩
  [=SUM-0137] director: Now look at the top, dearie.
  ⟨the five⟩
  [SUM-0139] director: Five girls! Then a great many girls, and then you. I want you at the top of my wall, dearie, up where the afternoon sun hits, properly commemorated!
  [SUM-0140] trainer: (from the doorway) She’s already called the printer about putting you on the cover of next year’s prospectus.
  [SUM-0141] director: I have NOT! I made inquiries. Inquiries aren’t orders, Hisame. They’re inquiries!
  [NEW] player: So how do I get up there?
  [SUM-0142] trainer: Same race as one of them, top three, with her behind you. That’s the only thing the list really pays for. Start with whoever turns up, kid.
  ⟨if: Khan is still your roommate in Room 214⟩
    [SUM-0144] khan: (from the corridor, where she has definitely not been listening) Five heathens! Five of them!
    [NEW] khan: I’ll pray for every single one. Loudly! Outside their hotel rooms!
    [=SUM-0144b] director: Aha! Agnes! Exactly!
  ⟨WIL +2, bond Hisame +2⟩
⟨else, if: you hailed no one (the flat over the laundromat)⟩
  ⟨if: Khan followed you there⟩
    [SUM-0149] Khan comes up the stairs holding the English paper from the station kiosk out in front of her. It’s the only paper in Fuchū that prints the whole world list, every graded runner on the planet by points.
    [SUM-0150] khan: FIVE. Five heathens between you and the top of the world, my grim little comet! I’d break their legs for you, if the goddesses allowed it.
    ⟨if: hyperacusis⟩
      [SUM-0152] !! It’s seven in the morning, and Khan reads the whole list out at full volume beside your pillow.
      [NEW] She sees your ears go back and drops to a hiss somewhere around the second name, and keeps on hissing.
    ⟨the five⟩
    [SUM-0155] She’s circled all five in red pen. Further down she’s circled you four times and drawn a little crown on your head.
    ⟨you⟩
    [SUM-0157] khan: The goddesses want you first! They were very specific. They woke me up at three to tell me.
    [SUM-0158] player: They told you that? At three?
    [SUM-0159] khan: Very loudly! They want you to beat every one of those heathens yourself, in the same race, where the whole world can see. That’s the only way the list counts it anyway!
    [NEW] player: Great. Can I go back to sleep now?
    [NEW] khan: No!
    ⟨bond Khan +2, WIL +2⟩
  ⟨else⟩
    [SUM-0164] The English paper from the station kiosk prints the whole world list on Mondays, every graded runner on the planet in order of points, in type so small you read it under the lamp.
    ⟨the five⟩
    ⟨if: you’re below 30th⟩
      [SUM-0166] You find yourself a long way down. You have to run your finger down the columns to get there.
    ⟨else⟩
      [=SUM-0166b] You find yourself in the first column.
    ⟨you⟩
    [=SUM-0168] You cut the top off the page with your grandmother’s scissors and put it on the fridge, under a magnet shaped like a mandarin.
    [SUM-0169] Nobody’s going to tell you to go and get them, and nobody’s paying your entry fees. That’s what hailing no one means, and you knew it the day you bought plain white silks.
    [SUM-0170] ~ Beat them in the same race, top three, with them behind you. That’s all the list ever counts.
    ⟨WIL +3⟩
⟨else: you were expelled (the room over Mrs. Kanda’s noodle shop)⟩
  [SUM-0176] Mrs. Kanda has the sports paper open on the counter at the world list, every graded runner on the planet in order of points. You’ve never once seen her read the sports paper.
  [=SUM-0177] ~ “My nephew circled it.”
  [SUM-0178] Five names at the top, circled in blue pen.
  ⟨the five⟩
  ⟨if: you’re below 30th⟩
    [=SUM-0180] Further down, a long way down, so is yours.
  ⟨else⟩
    [=SUM-0180b] Just under them, so is yours.
  ⟨you⟩
  ⟨if: 2004 or earlier⟩
    [SUM-0183] Three of the five are a kilometer up the road at Tracen, in the Program you got thrown out of.
  [=SUM-0185] ~ “He says you have to beat them yourself. In the same race. The list doesn’t care about anything else.”
  [=SUM-0186] ~ “He says it like it’s easy.”
  [NEW] player: Tell him it’s not.
  ⟨if: you’ve worked in her shop⟩
    [SUM-0189] There’s an egg in your noodles. Eggs are fifty yen extra and you haven’t earned one yet, so that’s Mrs. Kanda telling you she’s on your side.
  ⟨else⟩
    [SUM-0190] There’s an egg in your noodles that you didn’t order. She doesn’t say why. She’s on your side, and she’d sooner die than say so.
  ⟨WIL +2, stress −2⟩

## luft.summit.meet.konig · THE FIRST NAME
⟨plays: before a race, the first time after the Program (or after you’re expelled) that König is in your field. THE SAME CARD (story.js) has to have played at least once first.⟩

[=SUM-0207] TITLE: THE FIRST NAME
[=SUM-0207b] SUB: The paddock
⟨if: you hailed the house⟩
  [SUM-0213] You traveled together. She didn’t say a word the whole way, and she carried your bag in from the car without asking.
⟨else, if: 2004 or earlier (you were expelled, and she’s still at Tracen)⟩
  [SUM-0214] You came on the train. She came on the Tracen bus with the others, in the red team jacket you had to hand back when they expelled you.
⟨else⟩
  [SUM-0215] She flew in on Thursday. You found out from the paper, the same as everybody else.
[SUM-0217] In the paddock your sister is the tallest one there, and nobody stands near her.
[=SUM-0218] She looks down at you.
[=SUM-0219] konig: ${cap(nth(me))}.
[=SUM-0220] player: You read the list?
[=SUM-0221] konig: Mondays.
⟨if: you’re above her on the list⟩
  [=SUM-0223] konig: Above me.
  [SUM-0223b] She doesn’t say anything else. She just stands there looking down at you, frowning, until they call the field to the gates.
  ⟨rivalry König +4⟩
⟨else, if: you and König are close (bond 60+, or a truce and 45+)⟩
  [=SUM-0224] konig: Come up. I’ll wait.
  ⟨bond König +2, rivalry +2⟩
⟨else⟩
  [=SUM-0225] konig: Come up.
  [=SUM-0225b] She walks off to the gate before you can answer.
  ⟨rivalry König +3⟩

## luft.summit.meet.venus · SECOND IN THE WORLD
⟨plays: before a race, the first time after the Program that Venus Paques is in your field, once you’ve met her (VERSAILLES in story.js).⟩

[=SUM-0233] TITLE: SECOND IN THE WORLD
[=SUM-0233b] SUB: The paddock
[SUM-0238] Venus Paques, second in the world and the happiest person in any paddock, spots you from the far end and waves with her whole arm.
[=SUM-0239] venus: {first}! You’re here!
[=SUM-0240] venus: I saw you on the list! ${cap(nth(me))}! I cut it out.
[SUM-0241] She has. She digs it out of her pocket, folded small and gone soft from being opened, and shows you your own name.
⟨if: König is in this race too⟩
  [SUM-0243] venus: Is she here? She’s here! I saw the boots. I’m going to ask her again after. Don’t tell her, she’ll leave!
⟨else⟩
  [SUM-0244] venus: How is she? Does she still do the thing at the thousand? Does she sleep? Sorry! I’m asking you everything.
  [NEW] ~ The thing at the thousand is your sister’s move: with a thousand meters to go she speeds up, and the whole field has to chase her.
[SUM-0245] venus: I’ve asked her to teach me four times now! She says no very nicely. Well. She says no. But she looks at me for a whole second first, and that keeps me happy for a month!
  [=SUM-0247] CHOICE: “Ask her again.” ⟨stress −2⟩
    [=SUM-0247b] venus: I will! I always do.
  [=SUM-0248] CHOICE: “She’ll never say yes.” ⟨rivalry Venus +3⟩
    [=SUM-0248b] venus: Probably not!
    [SUM-0248c] venus: But then I get to ask her again, don’t I? That’s the best part!
  [=SUM-0249] CHOICE: “Why her? You beat everyone.” ⟨INT +2⟩
    [=SUM-0250] venus: Not her. Not always. And she thinks while she runs. I only run.
    [=SUM-0250b] venus: I’d love to try thinking. It looks wonderful.
[SUM-0252] At the gates she thanks the starter by name and asks after his knee.

## luft.summit.meet.manowar · THE AMERICAN
⟨plays: before a race, the first time after the Program that Man O’ War is in your field. Four versions: you’re friends (bond 20+ and she hasn’t dropped you), she dropped you, you’ve met, you never met.⟩

[=SUM-0259] TITLE: THE AMERICAN
[=SUM-0259b] SUB: The paddock
⟨if: you’re friends⟩
  [=SUM-0262] You hear Man O’ War before you see her. Everybody in the paddock does.
  [=SUM-0263] manowar: BAVARIA!
  ⟨if: hyperacusis⟩
    [SUM-0264] !! Man O’ War’s shout carries 50 meters across the paddock and straight into your ears.
  [SUM-0265] She crosses the paddock in about four strides and lifts you clean off the ground.
  [SUM-0266] manowar: Look at you! On MY list! I’m third, you know. Third is so boring. Come up and beat me so I’ve got something to do!
  [NEW] player: Put me down, dude.
  ⟨if: she’s called you from America (A DOG CALLED TOKYO, post.js)⟩
    [=SUM-0267] manowar: Tokyo says hi. Tokyo’s the dog. I told you about Tokyo.
  [SUM-0268] manowar: After, we’re getting food. Something I’ve never eaten. You pick!
  [NEW] She carries you halfway to the gates like that, still talking.
  ⟨bond Man O’ War +2⟩
⟨else, if: she dropped you⟩
  [=SUM-0271] Man O’ War is holding court at the paddock rail, the same as she did in the cafeteria, with a new set of girls who laugh on cue.
  [SUM-0272] She glances at you for about a second.
  [=SUM-0273] manowar: Oh, hey, Bavaria.
  [=SUM-0274] She turns back to her girls.
  [=SUM-0275] ~ Beat her, then. She’ll notice that.
  ⟨rivalry Man O’ War +4⟩
⟨else, if: you’ve met⟩
  [SUM-0278] Man O’ War sees you at the rail and grins.
  [=SUM-0279] manowar: Oh, it is ON, Bavaria.
  ⟨rivalry Man O’ War +3⟩
⟨else⟩
  [SUM-0282] Man O’ War, the American, third in the world, is signing autographs at the rail.
  ⟨CHA +2⟩

## luft.summit.meet.opera · HATS OFF
⟨plays: before a race, the first time after the Program that T.M. Opera O is in your field, once THE LATE ERA (story.js) has played. A canon cameo: a few words at most. WIL +3⟩

[=SUM-0291] TITLE: HATS OFF
[=SUM-0291b] SUB: The paddock
[SUM-0293] T.M. Opera O is in your field again, the old legend who only races about once a year now. The old trainers on the rail take their hats off as she goes past, the same as last time.
[SUM-0294] One of them, the oldest, keeps his hat off a second longer, for you, and you don’t know what to do with your face.
[=SUM-0295] Opera O passes you on the way to the gate and speaks without slowing down.
[=SUM-0296] ~ “I’ve seen your tapes.”

## luft.summit.meet.providence · GODOLPHIN BLUE
⟨plays: before a race, the first time after the Program that Strike Providence is in your field. She’s never befriendable, so no bond or rivalry. WIL +2⟩

[=SUM-0304] TITLE: GODOLPHIN BLUE
[=SUM-0304b] SUB: The paddock
[SUM-0306] Strike Providence warms up in the far corner of the paddock in Godolphin blue, with two trainers, a physio, and a man holding her water bottle.
⟨if: you were expelled⟩
  [=SUM-0307] She was in the first intake with you. You shared corridors with her until they threw you out, and you never once heard her speak to anyone outside her own team.
⟨else⟩
  [=SUM-0308] She was in the first intake with you. Three years of the same corridors, and you never once heard her speak to anyone outside her own team.
⟨if: hyperacusis⟩
  [SUM-0310] Her team talks in low voices, and you hear every word whether you want to or not, because whispering is the worst sound there is for your ears, all hiss: the going (how soft the turf is), the pace, the girl drawn outside her. Then, for about four seconds, you.
⟨else, if: deaf (Silence)⟩
  [=SUM-0312] Her team talks with their heads close together. You can read lips a little, even through this crowd. They aren’t talking about you.
⟨else⟩
  [=SUM-0314] Her team talks among themselves. Nobody looks your way.
[SUM-0316] She walks past you to the gate without looking at you.

## luft.summit.venus.paddock · VERSAILLES
⟨plays: before any race with Venus Paques in it, after SECOND IN THE WORLD. Repeats, at most once every 12 turns. A small header, not a full title card. One of four variants at random, then a second random line if you’ve ever beaten her.⟩

[=SUM-0324] TITLE: VERSAILLES
[=SUM-0324b] SUB: The paddock
⟨random, variant 1⟩
  [SUM-0327] Venus Paques waves at you across the paddock with both arms.
⟨random, variant 2⟩
  [SUM-0328] Venus Paques is down on her knees helping one of the track staff look for a dropped number cloth. She finds it, and hugs him.
  [=SUM-0328b] venus: (to you, over his shoulder) Good luck! Not too much!
⟨random, variant 3⟩
  [=SUM-0329] venus: {first}! Did you eat? There’s a stand by the gate with crêpes. I’ve had three. Don’t tell anyone.
⟨random, variant 4⟩
  [=SUM-0330] Venus Paques is in the parade ring, laughing at something nobody else heard. She sees you and waves, still laughing.
⟨if: you’ve beaten her since the Program · random, variant 1⟩
  [=SUM-0333] venus: Have you thought about it? Teaching me? You don’t have to answer. You can answer.
⟨random, variant 2⟩
  [=SUM-0334] venus: I asked your sister again in the spring. She said no. Will you? No? That’s all right! Next time.

## luft.summit.scalp.konig · UNDER YOURS
⟨plays: right after the result screen, the first time after the Program that you finish top three in a race with König behind you. CHECK (story.js) plays after it, so König doesn’t speak here. honor +3⟩

[=SUM-0352] TITLE: UNDER YOURS
[=SUM-0352b] SUB: {race}
⟨if: you won⟩
  [SUM-0359] The result goes up on the board, your number on top, and somewhere underneath it, hers.
⟨else⟩
  [=SUM-0360] The result goes up on the board. You’re ${nth(mine)}. She’s ${nth(kp)}.
⟨if: you’ve finished in front of her before⟩
  [SUM-0361] You’ve finished in front of her before. This time the world list counts it, and she reads that list every Monday, from the top.
⟨else⟩
  [SUM-0362] In a real race, with a number on your back, you had never once finished in front of her in your whole life, until about a minute ago.
⟨if: hyperacusis⟩
  [SUM-0363] !! The whole stand comes up off its seats at once, and the roar lands right on top of you.
⟨else, if: deaf (Silence)⟩
  [=SUM-0364] You can’t hear the stand. You can see it, all of it, on its feet.
⟨NEW SPEAKER: itsuki and yuki, Itsuki-san and Yuki of Japan Racing Live. Their first lines in this file.⟩
[NEW] On Japan Racing Live, Itsuki-san and Yuki are both on their feet.
[NEW] itsuki: Eureka Lüft! Ahead of Zugzwang König! Yuki, are you seeing this?
[NEW] yuki: I’m seeing it, Itsuki-san! Ahead of her own sister, in front of the whole world! I-I think I’m going to cry on air!
[SUM-0365] Your legs won’t stop shaking, and you can’t stop staring at the board, at those two numbers in that order, because your whole life the order of those two numbers never once changed. On Monday the list will take a few points off her and give them to you, not many, and you don’t care how many.

## luft.summit.scalp.venus · MERCI
⟨plays: right after the result screen, the first time after the Program that you finish top three with Venus Paques behind you. LONGCHAMP CAN WAIT (story.js) plays after it, if you won.⟩

[=SUM-0373] TITLE: MERCI
[=SUM-0373b] SUB: {race}
[=SUM-0375] Venus Paques finishes ${nth(placeOf(ctx, 'venus') || 2)}, behind you. She catches you before you’re off the track and takes both your hands, laughing.
[SUM-0376] venus: You went at the two hundred and I thought, oh no, oh, she’s going to do it! And you did it, right past me! It was so beautiful!
[=SUM-0377] venus: Will you teach me?
[SUM-0378] player: Dude. You ask my sister that.
[=SUM-0379] venus: I did! I’m asking you too. I’m not choosing.
  [=SUM-0381] CHOICE: “No.” ⟨rivalry Venus +3⟩
    [=SUM-0381b] venus: That’s what she says! You really are sisters.
  [=SUM-0382] CHOICE: “Ask me again next time.” ⟨self-worth +1⟩
    [=SUM-0382b] venus: I will!
    [SUM-0382c] She squeezes both your hands, hard, and goes off to thank the rest of the field, one girl at a time.

## luft.summit.scalp.manowar · BAVARIA
⟨plays: right after the result screen, the first time after the Program that you finish top three with Man O’ War behind you.⟩

[=SUM-0389] TITLE: BAVARIA
[=SUM-0389b] SUB: {race}
⟨if: she’d dropped you⟩
  [SUM-0394] Man O’ War finishes ${p}, behind you. On the walk back she falls into step beside you and starts talking.
  [=SUM-0395] manowar: Okay. Okay, Bavaria. That was actually insane.
  [NEW] player: You haven’t talked to me in months.
  [NEW] manowar: Yeah, well, you were boring for months! You’re not boring now.
  [SUM-0396] manowar: There’s a diner by the track. I’ve never been. You’ve never been! Come on, I’m buying.
  ⟨she picks you back up: mowDropped off, bond Man O’ War +6⟩
⟨else, if: you’ve met⟩
  [=SUM-0399] Man O’ War crosses the line ${p}, behind you, and the first thing she does is scream.
  [=SUM-0400] manowar: BAVARIA! You BEAT me!
  ⟨if: hyperacusis⟩
    [SUM-0401] !! Man O’ War screams it about a foot from your ear.
    [NEW] She sees you flinch and drops her voice as low as it goes.
  [NEW] player: Yeah. I did.
  [SUM-0402] manowar: Nobody beats me! Okay, two people beat me. Now three! That’s the most interesting thing that’s happened to me all year, oh my goddesses. I’m painting it on my truck.
  ⟨bond Man O’ War +4, rivalry +4⟩
⟨else⟩
  [SUM-0405] Man O’ War finishes ${p}, behind you. She stares at you all the way back to the tunnel. You can see her trying to remember your name.

## luft.summit.scalp.opera · HATS
⟨plays: right after the result screen, the first time after the Program that you finish top three with T.M. Opera O behind you. CHA +3⟩

[=SUM-0413] TITLE: HATS
[=SUM-0413b] SUB: {race}
[=SUM-0415] T.M. Opera O finishes ${nth(placeOf(ctx, 'opera') || 2)}, behind you.
[SUM-0416] On the walk back the old trainers on the rail take their hats off, and for a second you think it’s for her, because it always is. It isn’t. They’re looking at you.
[=SUM-0417] Opera O stops beside you and nods, very slightly.
[SUM-0418] ~ “There you are,” she says, and walks on.

## luft.summit.scalp.providence · WHO
⟨plays: right after the result screen, the first time after the Program that you finish top three with Strike Providence behind you. WIL +3⟩

[=SUM-0425] TITLE: WHO
[=SUM-0425b] SUB: {race}
[=SUM-0427] Strike Providence finishes ${nth(placeOf(ctx, 'providence') || 2)}, behind you.
⟨if: deaf (Silence)⟩
  [=SUM-0429] On the walk back she leans in to her trainer and says something. You read it off her mouth. Three words.
  [=SUM-0430] ~ “Who was that?”
⟨else⟩
  [=SUM-0432] On the walk back you hear her voice for the first time in your life. She isn’t talking to you.
  [=SUM-0433] providence: (to her trainer) Who was that?
[SUM-0435] You were in the same intake! You ate in the same cafeteria, and she still has to ask, and honestly, dude, that stings.
[SUM-0436] Her trainer writes something short in a little blue notebook. You’d bet anything it’s your name.

## luft.summit.mark.50 · TOP FIFTY
⟨plays: the Monday you first make the world top 50 after the Program. self-worth +1, standing +3⟩

[=SUM-0448] TITLE: TOP FIFTY
[=SUM-0448b] SUB: The world rankings
⟨if: you hailed the house⟩
  [SUM-0453] Every Monday the Institute pins the world’s top fifty on the board by the boot room, typed out fresh from the Paris fax so the squires can read it on the way in to breakfast.
  [=SUM-0454] This Monday you’re on it. ${cap(nth(r))}.
  [SUM-0455] By the second bell somebody has underlined your name in pencil, and by lunch somebody else has rubbed it out. At supper it’s underlined again, in pen. The house can’t make up its mind about you.
⟨if: you hailed Tracen⟩
  [=SUM-0458] The Dormitory B lobby has a corkboard for the world’s top fifty. The juniors pin it up on Mondays and argue about it.
  [SUM-0459] This Monday you’re on it, ${nth(r)}. One of the first-years has drawn a little star next to your name.
⟨if: you hailed no one, or were expelled⟩
  [=SUM-0462] The Monday racing paper prints the world’s top fifty in a box on page nine.
  [=SUM-0463] You’re in the box. ${cap(nth(r))}.
  ⟨if: Khan followed you to the flat⟩
    [SUM-0464] Khan buys every copy the kiosk has and leaves them all over the laundromat downstairs, open at page nine, with your name circled.
  ⟨if: you were expelled⟩
    [=SUM-0465] The paper is on the counter at Mrs. Kanda’s, folded to page nine. She stays in the back until you’ve read it.
    [=SUM-0465b] ~ “My nephew left that there.”
⟨if: numb⟩
  [SUM-0467] You read it, and you don’t feel much of anything.
⟨else, if: depressed⟩
  [SUM-0468] You read it three times, waiting for it to turn out to be a misprint. It doesn’t, and you still don’t quite believe it.
⟨else⟩
  [SUM-0468b] You read it more times than you’re ever going to admit to anybody, grinning at the newspaper.

## luft.summit.mark.20 · A CARD FROM FRANCE
⟨plays: the Monday you first make the world top 20 after the Program.⟩

[=SUM-0476] TITLE: A CARD FROM FRANCE
[=SUM-0476b] SUB: World top twenty
[SUM-0478] A card comes from France, thick cream card with a gold edge, and a sun drawn in the corner in colored pencil.
⟨if: you’ve met Venus⟩
  [SUM-0480] ~ “${cap(nth(myRank(ctx)))} in the world!! I am SO happy for you. I saw it in L’Équipe, our sports paper, and shouted on the train. Keep going! Your friend (I hope), Venus P.”
⟨else⟩
  [=SUM-0482] ~ “${cap(nth(myRank(ctx)))} in the world!! We haven’t met yet, but I watch everybody’s races, and I watched yours twice. Keep going! Venus Paques (the one from Versailles)”
⟨if: you hailed the house⟩
  [SUM-0485] It was addressed to the Institute. Your sister found it on the hall table before you did. She didn’t touch it, but she was still standing over it, frowning at the little sun, when you came down.
⟨else⟩
  [SUM-0487] It came care of Tracen. The Director forwarded it with a green felt-tip arrow pointing at the sun, and AHA! in the margin.
  [=SUM-0490] CHOICE: Write back. ⟨stress −2⟩
    [SUM-0491] You write four drafts, every one too long and too weird. The one you send just says “Thank you.” You really mean it, though.
  [=SUM-0492] CHOICE: Keep it. ⟨stress −2⟩
    [SUM-0493] It goes in the drawer with the letters you keep. When you got to Japan you didn’t have a single letter worth keeping, and now the drawer barely shuts.

## luft.summit.mark.10 · TOP TEN
⟨plays: the Monday you first make the world top 10 after the Program.⟩

[=SUM-0500] TITLE: TOP TEN
[=SUM-0500b] SUB: The press
[=SUM-0502] Top ten in the world, and the press finds out where you live.
⟨if: you hailed the house⟩
  [=SUM-0503] They can’t get past the Institute gates, so they stand at them all day with long lenses. The squires march past in step to annoy them.
⟨if: you hailed Tracen⟩
  [SUM-0504] The Director holds them at the main gate and lets them through two at a time, once they’ve sworn not to use the flash.
⟨if: you hailed no one⟩
  [SUM-0505] Two of them wait outside the laundromat all day.
⟨if: you were expelled⟩
  [SUM-0506] Mrs. Kanda sells three of them noodles and tells them nothing at all.
[=SUM-0507] reporter: Lüft-san! Top ten in the world! How does it feel?
⟨if: hyperacusis⟩
  [SUM-0508] !! Twenty camera shutters go off at once, right in your face.
⟨if: deaf (Silence)⟩
  [SUM-0509] You can’t hear the question. A dozen mouths are moving at once.
[=SUM-0510] PROMPT: They wait.
  [=SUM-0511] CHOICE: “Heavy.” ⟨stress +2, CHA +2⟩
    [SUM-0512] You hadn’t meant to say the true thing. They print it in a box with a border around it.
  [=SUM-0513] CHOICE: “Ask me at one.” ⟨needs self-worth 35+ · self-worth +1, CHA +3⟩
    [=SUM-0513b] LOCK: Say that? With your face? They’d laugh.
    [=SUM-0514] They laugh. Then they write it down.
  [=SUM-0515] CHOICE: Walk past. ⟨stress −1⟩
    [=SUM-0516] They photograph your back. It runs on page two anyway.
⟨if: you hailed the house⟩
  [SUM-0518] That night in the chess room, at board twenty, the one with her Z carved underneath, your sister moves her first pawn and says one word.
  [=SUM-0518b] konig: Ten.
⟨else⟩
  ⟨if: 2004 or earlier⟩
    [SUM-0519] That night your keitai buzzes. It’s your sister, from a kilometer up the road at Tracen.
  ⟨else⟩
    [SUM-0519b] At four in the morning your keitai buzzes. Bavaria, where it’s still last night.
  [=SUM-0519c] ~ “Ten.”
[NEW] That’s your sister saying well done.

## luft.summit.mark.5 · THE FIVE
⟨plays: the Monday you first make the world top 5 after the Program. WIL +3⟩

[=SUM-0525] TITLE: THE FIVE
[=SUM-0525b] SUB: World top five
[=SUM-0527] The racing paper prints the world’s top five in bold. This Monday one of them is you.
⟨if: exactly one of the five has dropped out of the top five⟩
  [SUM-0529] Just under the bold, in ordinary type for the first time in years, because you knocked her there: ${below[0].rank}. ${below[0].name}.
⟨if: you and Man O’ War are friends, and you can hear⟩
  [=SUM-0532] Your keitai rings. A number far too long. America.
  [SUM-0533] manowar: BAVARIA. You’re in the FIVE. Do you know how annoying that is? I love it. I hate it! The dog’s barking. He loves it too.
  ⟨bond Man O’ War +2⟩
⟨else, if: you’re friends, and you’re deaf⟩
  [=SUM-0536] A keitai mail from America:
  [=SUM-0537] ~ “BAVARIA. THE FIVE. ok i’m being cool about it”
  [=SUM-0538] ~ “i’m not being cool about it”
  ⟨bond Man O’ War +2⟩
⟨else, if: you hailed the house⟩
  [=SUM-0541] Linder reads the paper at breakfast, turns it over, and reads the back as well.
  [=SUM-0542] linder: Four.
  [=SUM-0543] player: Four what?
  [=SUM-0544] linder: Names in bold that are not yours.
⟨else⟩
  [SUM-0546] A letter from the Director in green felt-tip. She’s drawn you a graph, and the line goes up.
  [SUM-0547] ~ “TOP FIVE!! I’m framing this graph, Ms. Germany, and Tazuna can’t stop me! Aha!”

## luft.summit.mark.3 · TWO NAMES
⟨plays: the Monday you first make the world top 3 after the Program. WIL +3, stress +3⟩

[=SUM-0557] TITLE: TWO NAMES
[=SUM-0557b] SUB: World top three
[=SUM-0562] Two names above yours now: ${top.map((r) => r.name).join(', then ')}.
⟨if: the two are König and Venus, and you saw THE QUEEN OF LONGCHAMP in 2002⟩
  [SUM-0564] The last time you saw those two names this close, it was on the racing page from October 2002, pinned to your sister’s door with a small, neat cross over Venus’s face.
⟨if: Venus is one of the two⟩
  [SUM-0567] A telegram from Versailles the same afternoon.
  [=SUM-0568] ~ “TOP THREE!! COME UP HERE WITH US!! V.”
⟨if: König is one of the two, and you’ve never beaten her when it counted⟩
  [=SUM-0571] voice: Two names, and one of them’s hers. You’ve never once beaten her when it counted.

## luft.summit.mark.2 · OPPOSITION
⟨plays: the Monday you first make world No.2 after the Program. What happens depends on who’s first.⟩
[=SUM-0580] TITLE: OPPOSITION
[=SUM-0580b] SUB: Second in the world
⟨if: König is first⟩
  ⟨if: you hailed the house⟩
    [=SUM-0588] Sunday, board twenty. Your sister clears every piece off the board except the two kings and one white pawn.
    [=SUM-0589] She sets the kings on the same file, one square between them.
    [=SUM-0590] konig: Opposition.
    [NEW] ~ Opposition is the chess ending where two kings stand one square apart and neither can step closer. Whoever has to move first gives ground.
    [SUM-0591] player: I know what opposition is. Your mother taught us both. I was, like, six.
    [=SUM-0592] konig: Yes.
    [=SUM-0593] She sits back.
    [=SUM-0594] konig: Your move.
    [NEW] She means the list, too: first and second, one square apart, and she’s just told you it’s your move.
    [=SUM-0595] PROMPT: Two kings, one square apart.
      [SUM-0596] CHOICE: “Then I’ll go around.” ⟨INT +3, bond König +2⟩
        [=SUM-0597] konig: Show me.
        [=SUM-0597b] You show her. It takes eleven moves. She makes you do the last one twice.
      [=SUM-0598] CHOICE: Push the pawn. ⟨rivalry König +3⟩
        [=SUM-0599] She takes it. Of course she takes it.
        [=SUM-0599b] konig: Again.
  ⟨else⟩
    [=SUM-0604] Second in the world. One name above yours, and it’s hers.
    [=SUM-0605] ${konigMail(ctx)} One word.
    [=SUM-0606] ~ “Opposition.”
    [SUM-0607] Two kings on the same file, one square apart, and whoever has to move first gives ground. Your stepmother taught it to you both on her study floor. König means the two of you.
    [=SUM-0608] You write back one word too.
    [=SUM-0609] ~ “Coming.”
    ⟨bond König +2, INT +2⟩
⟨else, if: Venus is first⟩
  [=SUM-0615] Second in the world. The one name above yours is Venus Paques.
  [=SUM-0616] A card from Versailles the same week, with two suns drawn on it, one a little bigger than the other.
  [=SUM-0617] ~ “Come and get me!! I mean it!! (Please.)”
  ⟨WIL +3⟩
  ⟨if: König is below second⟩
    [SUM-0621] Your sister is ${nth(k)}. She doesn’t write at all that month, and you know why: she’s furious, mostly at herself.
⟨else⟩
  [=SUM-0623] Second in the world. One name above yours: ${first?.name || 'one name'}.

## luft.summit.camp.newmarket · THE HEATH
⟨plays: the first time you go to summer camp at Newmarket (the camp action, June to August, once a year). The engine handles the training; this is the two weeks. stress −4⟩

[=SUM-0636] TITLE: THE HEATH
[=SUM-0636b] SUB: Newmarket, England
[SUM-0638] Newmarket is one long street of kit shops and bakeries, with the Heath on either side of it: kilometers of open grass where half of England’s runners train.
[SUM-0639] At dawn you go up Warren Hill, the steepest training strip on the Heath, three times in the rain, behind long lines of runners from the big teams in matching jackets. By the third time your legs are shaking.
[SUM-0640] Men in flat caps stand around the Heath with binoculars and stopwatches, writing down everybody’s times. None of them will tell you who they work for.
⟨if: hyperacusis⟩
  [SUM-0641] Up on the Heath there’s nothing but rooks and wind. You stand at the top of the hill with your ears all the way up for the first time in months, listening to nothing at all.
⟨if: deaf (Silence)⟩
  [SUM-0642] You feel a line of runners coming before you see it, a drumming up through the turf and into your shins.
[SUM-0643] On the fourth morning a line of runners in royal blue comes past on the next training strip. Godolphin. Strike Providence is at the front of it and doesn’t turn her head.
⟨if: you’re together with Khan and she’s with you⟩
  [SUM-0644] Khan walks a hundred meters off so she won’t hurt your ears, and prays on the Heath at dawn at full volume. She doesn’t eat until sundown for the whole two weeks, for your legs, and won’t hear a word about it.

## luft.summit.camp.newmarket.again · THE HEATH
⟨plays: every later summer you pick Newmarket. stress −3⟩

[=SUM-0650] TITLE: THE HEATH
[=SUM-0650b] SUB: Newmarket, again
[SUM-0652] The same room on the High Street, over the bakery. Your landlady remembers you take your tea black, and puts milk in it anyway.
[=SUM-0653] Warren Hill is exactly as steep as last year. You get up it faster, and the men with the binoculars write that down.

## luft.summit.camp.chantilly · THE FOREST
⟨plays: the first time you go to summer camp at Chantilly.⟩

[=SUM-0659] TITLE: THE FOREST
[=SUM-0659b] SUB: Chantilly, France
[SUM-0661] Chantilly is where France trains its runners, an hour north of Paris. The training tracks are sand, cut through the forest, kilometers of them, soft and gray under the trees.
[SUM-0662] You run them in the cool before eight, past the château at the end of the lawns.
[SUM-0663] On the second morning somebody is waiting at the end of your training strip with a paper bag.
⟨if: you’ve met Venus⟩
  [=SUM-0665] venus: {first}! Somebody at the yard told me you were here! I brought croissants. I didn’t know which kind, so I brought all of them.
⟨else⟩
  [=SUM-0667] venus: You’re Lüft! You don’t know me. I’m Venus. I brought croissants. I didn’t know which kind, so I brought all of them.
[=SUM-0669] Venus Paques sits down on the sand next to you and eats a pain au chocolat with both hands.
[=SUM-0670] venus: Tell me about your sister. What does she do at the thousand? Why does she never look back? Does she sleep?
[NEW] ~ The thousand is the 1,000-meter pole. With a thousand meters to go your sister speeds up, every race, and the whole field has to chase her.
  [=SUM-0672] CHOICE: Tell her. ⟨INT +3⟩
    [SUM-0673] You tell her about the frost in the yard, and the Sunday board, and exactly what your sister does at the thousand. She takes notes on the paper bag.
  [=SUM-0674] CHOICE: “Ask her yourself.” ⟨stress −3⟩
    [=SUM-0675] venus: I have! Five times!
    [SUM-0675b] She laughs.
    [NEW] venus: And I’ll keep asking till she says yes! Tell her I said hello. No, don’t. Yes. Tell her!

## luft.summit.camp.chantilly.again · THE FOREST
⟨plays: every later summer you pick Chantilly. stress −3⟩

[=SUM-0681] TITLE: THE FOREST
[=SUM-0681b] SUB: Chantilly, again
[SUM-0683] Venus is waiting at the station this time, holding up a sign that says LÜFT.
[=SUM-0684] venus: I asked her again! In April! She said no!
[=SUM-0685] She seems thrilled about it. She carries your bag to the car and won’t give it back.
[NEW] player: I can carry my own bag.
[NEW] venus: I know! I want to!

## luft.summit.camp.kentucky · BLUEGRASS
⟨plays: the first time you go to summer camp in Kentucky. stress −2⟩

[=SUM-0691] TITLE: BLUEGRASS
[=SUM-0691b] SUB: Lexington, Kentucky
[SUM-0693] Lexington in July is thirty-five degrees and so humid your shirt never dries. Americans race on dirt, not grass, and the dirt here is red-brown and deep, and your feet sink into it.
[SUM-0694] You work the hills behind a training farm whose white fences go on for kilometers, and come back every evening with grit in your teeth.
⟨if: hyperacusis⟩
  [SUM-0696] At dusk the cicadas start. They’re a different kind from Tokyo’s, and louder.
  [=SUM-0697] !! A cicada starts up on the fence post beside your head.
⟨if: you and Man O’ War are friends⟩
  [=SUM-0700] On the third day a pickup truck pulls up at the fence with a dog in the passenger seat.
  [=SUM-0701] manowar: BAVARIA! In AMERICA!
  ⟨if: she’s called you from America⟩
    [=SUM-0702] manowar: This is Tokyo. Tokyo, this is Bavaria.
  ⟨else⟩
    [=SUM-0702b] manowar: This is Tokyo! He’s a dog! I got a dog!
  [SUM-0703] Tokyo licks your hand. Man O’ War wants to take you to Keeneland, the big racecourse in town, then a diner, then bowling, all tonight.
  [NEW] player: Dude. I train at six.
  [NEW] manowar: So train at seven! Get in the truck!
  ⟨bond Man O’ War +3⟩
⟨else, if: she dropped you⟩
  [SUM-0706] One afternoon at Keeneland, Man O’ War’s pickup goes past. It doesn’t stop. You weren’t expecting it to, and it still bugs you all the way back to the farm.

## luft.summit.camp.kentucky.again · BLUEGRASS
⟨plays: every later summer you pick Kentucky. stress −3⟩

[=SUM-0713] TITLE: BLUEGRASS
[=SUM-0713b] SUB: Lexington, again
[=SUM-0715] The same farm, and the same red dirt in your teeth.
[=SUM-0716] The farm manager has had the fences painted. He mentions it twice. You think it might have been for you.
⟨if: you and Man O’ War are friends⟩
  [=SUM-0717] Man O’ War comes by with Tokyo, who is bigger now and has learned to open the truck door himself.
  ⟨bond Man O’ War +2⟩

## luft.summit.camp.hokkaido · HIDAKA
⟨plays: the first time you go to summer camp in Hidaka. stress −6⟩

[=SUM-0723] TITLE: HIDAKA
[=SUM-0723b] SUB: Hokkaido
[SUM-0725] Hidaka is long hills and pasture along the Hokkaido coast, 100 kilometers of it. In summer the fog comes in off the Pacific every morning and the hills go into it.
[=SUM-0726] You rent a room over a farm office. You run the hills in the fog until you can’t see your own feet, and again when it lifts.
⟨if: hyperacusis⟩
  [SUM-0727] It’s the quietest place you have ever been: cows, the wind, a radio somewhere playing enka, those old weepy ballads, very softly. You stop bracing on the second day, and don’t notice until the fourth.
⟨if: deaf (Silence)⟩
  [=SUM-0728] In the fog nobody can see any further than you can hear. For once you’re even.
⟨if: you’re together with Khan and she’s with you⟩
  [SUM-0730] Khan comes. Every morning she goes out on the hill barefoot to pray in the fog, and comes back with her feet cut up from the thistles. She says the goddesses like it better that way.
  [SUM-0731] At night she tries to tell you about the stars, under her breath, and falls asleep on your shoulder halfway through.
[SUM-0733] On the last morning the farmer’s wife gives you a melon from the farm and tells you to come back next summer. Nobody has said that to you about anywhere in a long time.

## luft.summit.camp.hokkaido.again · HIDAKA
⟨plays: every later summer you pick Hidaka. stress −4⟩

[=SUM-0739] TITLE: HIDAKA
[=SUM-0739b] SUB: Hokkaido, again
[=SUM-0741] The same room over the farm office. The farmer has put your picture from the racing paper up in the cowshed, next to the calendar.
[SUM-0742] The fog comes in at six, the same as last year. You’re already out on the hill, waiting for it.

## luft.summit · MONDAY
⟨plays: the Monday you’re first in the world. The game ends straight after: the ending plays, then the finale screen (the board, the road, THE FIVE and the epilogue lines further down). The inner voice can’t cut in here at random; its one line is written in. At the end: honor +10, self-worth +4, stress −20, bond König +3.⟩
[=SUM-0756] TITLE: MONDAY
[=SUM-0756b] SUB: The world rankings
⟨where you are when the list comes⟩
⟨if: you hailed the house⟩
  [SUM-0778] The Institute’s two bells go at 04:30. You were awake at ten past, the way you are every morning.
  ⟨if: Khan is here with you · if deaf⟩
    [SUM-0779] From the window you can see Khan in the yard, singing at the bell tower, her breath white in the cold.
  ⟨else⟩
    [=SUM-0779b] Down in the yard Khan is singing at the bells, louder than they are.
  [SUM-0780] At twenty to five there are boots on the east stairs, the forty-one steps you went down that night, and you count them without meaning to.
  [=SUM-0780b] Forty-one.
  [SUM-0781] Your sister is at your door with the Monday fax from Paris. It’s still warm from the machine.
  [=SUM-0781b] konig: Read it.
⟨else, if: you hailed Tracen⟩
  [=SUM-0783] At six on Monday morning somebody runs the whole length of the Dormitory B corridor.
  ⟨if: hyperacusis⟩
    [=SUM-0784] !! Slippers slap down the corridor past your door.
  ⟨else, if: deaf⟩
    [=SUM-0785] You feel it through the floor before you see the door shake.
  [SUM-0786] It’s the Director, in her bathrobe, with the racing paper in one hand and a green felt-tip in the other.
  ⟨if: Khan’s in Room 214 with you⟩
    [=SUM-0787] Khan sits up in the other bed with her hair flat on one side.
  [SUM-0788] director: Look! LOOK, dearie! Page one, line one! I ran the whole way here in my slippers, and I haven’t run like that since 1979!
⟨else, if: you hailed no one⟩
  ⟨if: Khan lives with you⟩
    [=SUM-0790] Your keitai goes at five in the morning and buzzes itself across the bedside table. Khan is asleep across two thirds of the bed with an arm over your stomach. She never wakes for the keitai.
  ⟨else⟩
    [=SUM-0791] Your keitai goes at five in the morning and buzzes itself across the floor.
  ⟨if: deaf (a mail)⟩
    [=SUM-0792] ~ “ARE YOU UP? GO AND BUY A PAPER. Aha! D.”
  ⟨else (a call)⟩
    [SUM-0792b] director: Aha! Are you up? Don’t answer that! Go and buy a paper, dearie, go!
  [SUM-0793] The konbini under the station, the convenience store that never closes, has three copies left. You buy all three and read the first one standing at the magazine rack.
⟨else: you were expelled⟩
  [=SUM-0795] You come down at seven. Mrs. Kanda is already up, with the sports paper open on the counter.
  [SUM-0795b] She doesn’t say anything. She turns it around so it faces you.
  [NEW] The television on its bracket over the counter is on, which it never is at seven, and it isn’t baseball. It’s Japan Racing Live.
  [NEW] itsuki: …and at position one in this week’s world rankings, Yuki–
  [NEW] yuki: It’s not a race, Itsuki-san. There aren’t any positions.
  [NEW] itsuki: Position one! I’m saying it! Eureka Lüft, the girl they threw out of the Program, first in the whole world! What a story it is!
  [NEW] yuki: She lives over a noodle shop, Itsuki-san! In Fuchū! Somebody should go and interview the noodle shop!
  [NEW] Mrs. Kanda turns the television off.
⟨the list⟩
[=SUM-0799] CARD: 1. ${s.name.toUpperCase()}
[=SUM-0799b] SUB: World rankings
[=SUM-0800] ~ ${i + 2}. ${r.name}
⟨if: you were outside the top spot when the climb began⟩
  [SUM-0802] You count the names above yours. You always do. The first Monday you ever really looked, there were ${words(from - 1)} of them.
⟨else⟩
  [=SUM-0803] You count the names above yours. You always do.
[=SUM-0804] Today you put your finger on the page and there’s nothing above it but the date.
⟨your sister⟩
⟨if: she isn’t second⟩
  [=SUM-0807] Your sister is ${nth(kRank)}.
⟨if: you hailed the house⟩
  ⟨if: you and König are close⟩
    [=SUM-0810] She hasn’t come in. She’s been in the doorway the whole time, watching you read it.
    [=SUM-0810b] konig: Mother would have...
    ⟨if: you’ve beaten her before (CHECK)⟩
      [SUM-0811] She stops there, where she’s stopped every time since the first race you ever beat her in. Then she starts again.
    ⟨else⟩
      [=SUM-0811b] She stops, and starts again.
    [=SUM-0812] konig: Mother would have been proud.
    [SUM-0813] She says it to the fax in your hands instead of to your face, because that’s as close as she can get. Then she goes back down the stairs. Forty-one. She doesn’t hurry any of them.
    [NEW] You say thank you to the empty doorway, in German, because she’s gone and that makes it easier:
    [NEW] player: Danke.
  ⟨else, if: you’re at war⟩
    [SUM-0815] konig: Hold it, then. For now.
    [=SUM-0815b] She takes the fax out of your hands, folds it in four, and puts it in her breast pocket.
    ⟨if: the Venus page already came down (THE PAGE)⟩
      [SUM-0817] By breakfast it’s pinned to her door, on the paler square where the Venus page used to hang, with a small, neat cross over your name.
    ⟨else⟩
      [=SUM-0818] By breakfast it’s pinned to her door, next to the Venus page, with a small, neat cross over your name.
    [SUM-0819] You go past her door twice before lunch to look at it, and honestly you’re proud, because your sister only ever crosses out the girl she’s scared of.
  ⟨else⟩
    [=SUM-0821] konig: Good.
    [SUM-0821b] She puts a hand on your shoulder, once, and takes it away again, and goes, and you stand there feeling it for a while, because your sister hardly ever touches anybody.
⟨else (you’re in Japan)⟩
  ⟨if: 2004 or earlier⟩
    [SUM-0824] Your keitai buzzes. Your sister, from a kilometer up the road.
  ⟨else, if: you hailed no one⟩
    [=SUM-0825] Your keitai again. Bavaria, where it’s still Sunday night.
  ⟨else⟩
    [=SUM-0825b] Your keitai buzzes. Bavaria, where it’s still Sunday night.
  ⟨if: you and König are close⟩
    [=SUM-0826] ~ “Mother would have”
    [SUM-0826b] Nothing after it, not even a period.
    [=SUM-0826c] Ten minutes later, a second one.
    [=SUM-0826d] ~ “been proud.”
    [NEW] Ten minutes, for two words. You can see her on the edge of her bed with the phone in both hands, working up to the rest.
  ⟨else, if: you’re at war⟩
    [=SUM-0827] ~ “For now.”
    [=SUM-0827b] A week later a padded envelope comes, addressed in her hand: the Monday list, a small neat cross over your name, and a pin hole in every corner.
    [SUM-0827c] You pin it over your bed through the same four holes, because if she’s coming for it, you want to see it every morning.
  ⟨else⟩
    [=SUM-0828] ~ “Good.”
⟨Khan · a break first⟩
⟨if: you’re together and she lives with you⟩
  ⟨if: you hailed the house⟩
    [=SUM-0834] Khan comes up from the bells with her cheeks red from the cold.
    ⟨if: you and König are close⟩
      [=SUM-0835] khan: Your sister just walked past me on the stairs and I think she was smiling. Is it the end of the world?
    ⟨else⟩
      [=SUM-0835b] khan: Why is everyone in the yard whispering? Is it the end of the world?
    [NEW] player: Kind of.
  ⟨else, if: you hailed no one⟩
    [=SUM-0837] Khan wakes up when you sit on the bed with three newspapers.
    [=SUM-0837b] khan: Who died?
    [=SUM-0837c] player: Nobody.
  [=SUM-0841] You show her. She reads it twice, the second time with her finger, the way you do.
  [SUM-0842] khan: (very quietly, for once in her life) First. You’re first. In 2002 you were a gloomy little German who wouldn’t get out of bed, and I told the goddesses, that one, give me that one. I opened my hand on the shelf every Sunday for three years so they wouldn’t forget. Nobody believed me. Look at it now! First in the whole world, my stubborn, impossible duchess..!
  [=SUM-0843] She kisses you, then the paper, then you again, slower.
  ⟨if: you hailed the house⟩
    [SUM-0845] khan: I’m going to tell the bells! Fingers in your ears, cutie, both of them, I mean it!
    ⟨if: hyperacusis⟩
      [SUM-0846] !! All the bells in the tower go at once, and the window glass hums with them.
    ⟨if: deaf⟩
      [=SUM-0847] You watch her run back across the yard to the tower. You feel the first bell through the window glass.
    ⟨else⟩
      [SUM-0847b] She tells the bells, every one of them, and the whole Institute finds out at once.
  ⟨else, if: you hailed no one⟩
    [SUM-0849] Then she shoves the window open, leans all the way out so it won’t go in your ear, and tells the whole of Fuchū.
    ⟨if: hyperacusis⟩
      [SUM-0850] !! Khan’s yell bounces back off the apartment buildings across the street.
    ⟨if: deaf⟩
      [=SUM-0851] You watch the lights come on up and down the street, one window at a time.
    ⟨else⟩
      [SUM-0851b] A man across the street shouts back that he knows, he saw the paper, now shut up. She yells back, just as loud, that in the next life heathens who shout at good news have their tongues pulled out, slowly.
  ⟨else (Room 214)⟩
    [=SUM-0853] khan: My first. My impossible, ungrateful first.
    [=SUM-0853b] The Director pretends to be very interested in the radiator.
⟨else, if: you’re together and she’s away⟩
  [=SUM-0856] Khan’s mail comes in three parts, the way it always does.
  [SUM-0857] ~ “FIRST! You are first in the whole world, my duchess!”
  ⟨if: you hailed the house⟩
    [SUM-0858] ~ “I am coming. Do not argue with me. I am already at Narita.”
  ⟨else⟩
    [SUM-0858b] ~ “I am coming. Do not argue with me. I am already on the train.”
  [SUM-0859] ~ “The goddesses told me in 2002, and nobody listened! Stupid, all of them! I have not eaten since your race. I will eat when I see you.”
⟨else, if: Khan left⟩
  [=SUM-0861] One mail from Khan, sent at 05:01.
  [=SUM-0861b] ~ “first”
  [SUM-0861c] No capital, no exclamation mark. You read it more times than you read the list.
⟨else, if: she lives with you, as a friend⟩
  [SUM-0863] khan: The goddesses called it! I called it! In 2002, in our room, the very first week, and nobody listened to me! Three years of my blood on that shelf, cutie, and look!
  [=SUM-0864] She hugs you so hard your feet leave the floor, and sets you down, and does it again.
⟨else, if: you’ve met her⟩
  ⟨if: you hailed the house⟩
    [=SUM-0866] A mail from Khan in Tokyo, sent at lunchtime her time:
  ⟨else⟩
    [=SUM-0866b] A mail from Khan before six:
  [SUM-0866c] ~ “The goddesses told me in 2002, and nobody listened! Congratulations, you stubborn little German!”
⟨the others, by noon: only if at least one of these people writes, and at most four of them⟩
⟨if: deaf⟩
  [=SUM-0880] By noon your keitai has buzzed itself off the table twice.
⟨else⟩
  [=SUM-0880b] By noon there are messages from everyone who has your number, and a few who don’t.
⟨if: you and Man O’ War are friends · if she’s called you from America⟩
  [SUM-0871] ~ Man O’ War: “BAVARIA!!! ur first holy shit. im telling tokyo”
⟨else⟩
  [SUM-0871b] ~ Man O’ War: “bavaria ur FIRST!!!! holy shit dude”
⟨if: you’ve met Venus⟩
  [=SUM-0872] ~ A telegram from Versailles: “BRAVO!! NOW THERE ARE TWO OF YOU TO ASK. V.”
⟨if: Caviar bond 20+ · if she’s with König⟩
  ⟨if: you hailed the house⟩
    [SUM-0874] ~ Caviar cries at breakfast and keeps saying sorry for crying.
  ⟨else⟩
    [=SUM-0874b] ~ Caviar, from Bavaria: “I cried at breakfast! Sorry! She read it out loud twice!”
⟨else⟩
  [=SUM-0875] ~ Caviar, from Victoria: “I cried on the tram! Sorry! Mum says well done!”
⟨if: Flight bond 20+⟩
  [=SUM-0877] ~ Flight: “congratulations” “that was very formal” “nvm”
⟨if: Flora bond 20+⟩
  [SUM-0878] ~ Flora: “So proud of you, sweetheart..! Eat something, okay?”
⟨if: you were expelled⟩
  [SUM-0884] That evening the page is taped to the till with the other clippings, and there are two eggs in your noodles. You’ve never seen her give anybody two.
⟨and her · a break first⟩
⟨if: numb⟩
  [=SUM-0889] You wait to feel it.
  [=SUM-0889b] Your hands are shaking. You didn’t tell them to.
  [SUM-0889c] You sit down right where you are and let them shake. Some part of you is happy, even if you can’t feel it yet.
⟨else, if: depressed, or self-worth under 30⟩
  [=SUM-0891] voice: Luck.
  [=SUM-0891b] You don’t argue. You read the list out loud to it instead, from the top, the way you used to read out your splits.
  [SUM-0891c] It only takes one line, and the voice doesn’t have a thing to say back to it.
⟨else⟩
  [SUM-0893] You wait for the voice to have something to say about it. It always has an opinion about good news. You wait a few minutes, and it doesn’t say a word.
  [NEW] So you let yourself have it, all of it, the stairs and the clinic and the plane and the gates at two in the morning, and somehow it all fits on one line of a newspaper, and you’re just happy, the plain dumb kind.
⟨if: hyperacusis⟩
  ⟨if: you hailed the house⟩
    [=SUM-0897] Then the noise comes, all at once: squires on the stairs, the office telephone, then the whole house. You stand in it.
  ⟨if: you hailed Tracen⟩
    [=SUM-0898] Then the noise comes, all at once: juniors banging on the door and the telephone at the end of the hall. You stand in it.
  ⟨if: you hailed no one⟩
    [=SUM-0899] Then the noise comes, all at once: the keitai again, and the dryers starting up downstairs. You stand in it.
  ⟨if: you were expelled⟩
    [=SUM-0900] Then the noise comes, all at once: the shutters going up and the keitai going off. You stand in it.
  ⟨fallback⟩
    [=SUM-0901] Then the noise comes, all at once, and you stand in it.
⟨else, if: deaf⟩
  [=SUM-0903] It’s quiet. It’s always quiet now. You sit in it with the paper on your knees.

## Diary · this file's entries
⟨plays: one diary entry is written at the end of each turn if any match. These each play once.⟩

⟨d.summit.five · after FIVE NAMES · if numb⟩
[SUM-0915] DIARY: Five names. I copied them out in my neatest handwriting and looked at them for a while. They look like five names.
⟨else⟩
[SUM-0916] DIARY: Five names. I wrote them on the inside of my wrist in ballpoint, and then I had to scrub it off before anyone saw, and now my wrist is red and I can still read the K..!
⟨d.summit.konig · after you first beat König with the list counting⟩
[SUM-0918] DIARY: I beat her. Number on my back, real race card, and on Monday it goes on the list she reads. I keep writing it down and crossing it out because I still don’t believe it. I checked the paper twice. It’s in the paper.
⟨d.summit.venus · after you first beat Venus⟩
[=SUM-0920] DIARY: Venus Paques asked me to teach her. ME. She was laughing the whole time and she meant every word, which is the worst part, honestly, because how are you meant to hate somebody like that? Z. manages. I don’t know how she does it.
⟨d.summit.ten · after TOP TEN⟩
[SUM-0922] DIARY: Top ten. In the world! A man from a magazine asked what I eat for breakfast. I said rice. He wrote it down, very seriously.
⟨d.summit.camp · after any first summer camp⟩
[=SUM-0925] DIARY: Two weeks somewhere else. I slept nine hours a night and for the first three days nobody knew my name, and honestly that was better than the training..!

## Inner voice · this file's lines
⟨plays: the voice cuts in uninvited after someone’s line in a story scene, at most once a scene. The third line only follows König, the fourth only Venus.⟩

⟨after the Program, top 10⟩
[=SUM-0931] LINE: Ten. Think how far down it is from ten.
⟨top 5⟩
[=SUM-0932] LINE: They’re all watching now. Every Monday, every one of them.
⟨after König speaks, before you’re first⟩
[=SUM-0933] LINE: She’s been first for years. You’ve been first at nothing.
⟨after Venus speaks⟩
[=SUM-0934] LINE: She laughs when she loses. Imagine being able to.

## SUMMIT_TAGLINE · the line under her name on the finale screen
⟨plays: on the finale screen after the summit. The first line whose condition holds is used.⟩

⟨expelled⟩
[=SUM-0942] LINE: Expelled from the Program. First in the world anyway.
⟨deaf, and hailed no one⟩
[=SUM-0943] LINE: Plain white silks, and a crowd she never heard.
⟨hailed no one⟩
[SUM-0944] LINE: Plain white silks, one teal line at the collar. Nobody’s racer but her own.
⟨hailed the house⟩
[=SUM-0945] LINE: Königsstätten Bayern. Squired under Spießkönig, by oath.
⟨hailed Tracen⟩
[=SUM-0946] LINE: Tracen Academy. Seat seven of the first intake.
⟨fallback⟩
[=SUM-0947] LINE: The Exiled Duchess.

## EPILOGUE · where everyone is now
⟨plays: on the finale screen, one line per person. The first line whose condition holds is used, so the specific ones come first. König, Venus, Man O’ War, Opera O and Providence show under THE FIVE.⟩

⟨König · if the Usurper ending⟩
[=SUM-0952] LINE: Handed you the ring at the foot of the east stairs. She still races for the house, from the front, the way she always has.
⟨hailed the house, and close⟩
[=SUM-0953] LINE: Head of Estate. Lets you have white on Sundays now, and still wins.
⟨you told her to come down to the yard (LOOKING AT HER BACK, post.js)⟩
[SUM-0954] LINE: Runs the length of the training yard on frosty mornings at half past four, for no reason but the sound her steel soles make on the stones. She calls it conditioning.
⟨at war⟩
[=SUM-0955] LINE: Keeps the Monday list pinned to her door with a neat cross over your name. She’s training to take it back.
⟨close⟩
[=SUM-0956] LINE: Head of Estate. Sends one word after every race you run. Lately it’s been longer words.
⟨otherwise⟩
[=SUM-0957] LINE: Head of Estate of Königsstätten Bayern. Reads the list every Monday, from the top.

⟨Venus · König sends her chess problems⟩
[=SUM-0959] LINE: Gets a chess problem from König every month, and never a letter. She has solved two. She calls them her lessons.
⟨you’ve beaten her⟩
[=SUM-0960] LINE: Still asks you to teach her, every time. Still asks König too. She says she isn’t choosing.
⟨König beat her when it counted⟩
[SUM-0961] LINE: Lost to König again and laughed the whole way back to the tunnel. Still writes every spring to ask her for lessons.
⟨otherwise⟩
[=SUM-0962] LINE: Still owns most of Europe’s big races. Still thanks the starter, every time.

⟨Man O’ War · she’d dropped you⟩
[=SUM-0964] LINE: Dropped you, then picked you up again the week you went first. She says she always knew.
⟨you’ve beaten her⟩
[=SUM-0965] LINE: Had “BAVARIA” painted on the side of her truck after you beat her. Tokyo rides shotgun.
⟨otherwise⟩
[SUM-0966] LINE: Racing in America. Bought a truck, and she’s learning Korean. Bored of third, so she says.

⟨Opera O · you’ve beaten her⟩
[=SUM-0968] LINE: Still races about once a year. Her academy hasn’t debuted anyone yet. She has your tapes.
⟨otherwise⟩
[=SUM-0969] LINE: Her “Late Era”, the papers call it. Still races about once a year, and the old trainers still take their hats off.

⟨Providence · you’ve beaten her⟩
[=SUM-0971] LINE: Asked her trainer who you were. She knows now.
⟨otherwise⟩
[=SUM-0972] LINE: Godolphin’s, a miler at heart. She has still never said a word to you.

⟨Khan · she left⟩
[=SUM-0975] LINE: Gone. One mail every New Year, no capitals. This year it said “first.”
⟨the canon ending (WAYFARING STAR)⟩
[SUM-0976] LINE: Taught the children next door two hymns and one rude word in Mongolian.
⟨followed you to the house⟩
[SUM-0977] LINE: Sings at the Institute bells every morning at 04:30, barefoot in every season. The elders have stopped writing to the bursar about it.
⟨followed you to the flat⟩
[=SUM-0978] LINE: Still splits the rent and blesses every coin first. Says the top of the world was the goddesses’ idea, and she only passed it on.
⟨Tracen, together⟩
[SUM-0979] LINE: Room 214. Your Monday list is up on the shelf with the goddesses now, propped against their bowl of milk, with a brown thumbprint of her blood in one corner.
⟨together⟩
[SUM-0980] LINE: Calls you her World Number One in front of everyone, at full volume, every day. Still fasts the day before every race you run.
⟨bond 50+⟩
[=SUM-0981] LINE: Still your loudest friend. Rings after every race to tell you which goddess was responsible.
⟨met⟩
[=SUM-0982] LINE: Still at Tracen, still loud, still making other girls angry enough to win.

⟨Caviar · with König⟩
[=SUM-0984] LINE: Races out of Bavaria beside König. They still both act surprised whenever anyone calls them a couple.
⟨you told her what König said (kcToldCaviar)⟩
[=SUM-0985] LINE: Home in Victoria. The letters stopped after you told her. You still write.
⟨they broke up⟩
[=SUM-0986] LINE: Went home to Victoria after all. Writes about the chickens, and never about Bavaria.
⟨you got her letter (post.js)⟩
[=SUM-0987] LINE: Home in Victoria with her parents and thirteen chickens. One of them is called Eureka, and she lays the best eggs.
⟨met⟩
[=SUM-0988] LINE: Home in Victoria. Helps with the little ones at the picnic races on Saturdays.

⟨Flight · you saw the yellow plane (post.js)⟩
[=SUM-0990] LINE: Flies the yellow plane most Saturdays. Eleven minutes became forty. She still sends three mails and then “nvm.”
⟨met⟩
[=SUM-0991] LINE: Still in Japan, still building things in a room that was never meant for it.

⟨Flora · you visited Chiba (post.js)⟩
[=SUM-0993] LINE: Forty greenhouses in Chiba and a dog called Kuri. Sent a brown bottle of lavender every time you moved up the list.
⟨met⟩
[=SUM-0994] LINE: Retired to Chiba. Grows lavender for the little brown bottles, and still asks if you’re eating.

⟨Linder · recalled or stopped⟩
[=SUM-0996] LINE: Back with the Linder house in Bavaria. Kept every split he ever timed for you, in the same notebook.
⟨met⟩
[=SUM-0997] LINE: His father finally wrote him a letter that wasn’t about his knees. It was about you.

⟨the Director · Tracen⟩
[SUM-0999] LINE: Moved you to page one of the prospectus. Still walks the gates most nights with a bag of pork buns, in case another lost girl turns up at two in the morning.
⟨otherwise⟩
[=SUM-1000] LINE: Still walks the gates most nights. Has a new graph. The line goes up.

⟨Hisame · Tracen⟩
[=SUM-1002] LINE: Gave you her stopwatch. Not the spare. Hers.
⟨met⟩
[=SUM-1003] LINE: Told the first-years you were “fine.” It’s the most she has ever said about anyone.

⟨Lüft’s grandmother⟩
[SUM-1005] LINE: Keeps every race program in a rice-cracker tin in Ibaraki. She can’t read the English ones and keeps them anyway.
