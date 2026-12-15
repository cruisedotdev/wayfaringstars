# KCV · js/content/paths/eureka_luft/depth/konig_caviar.js · König × Caviar, part 1 (source lines 1–566: the Program arc, up to "THE END OF 2004")

## Notes for the author
- Scope: source lines 1–566 only (the ordinal helper, SIX O'CLOCK through THE LAMP IS OFF). The year-end scenes, the evening and everything after the Program belong to the second writer. I kept the facts their half re-tells: the kings "can't stand next to each other, it's illegal", one square between, Caviar calls it a stupid rule and puts both kings on one square, and König says "Yes."
- No scenes cut, none added, no mechanics changed. Effects in ⟨ ⟩ are copied from the code where they matter for a choice.
- König never says anything wise. Her feelings come out as petty complaints and exact facts: Caviar "sleeps fine… So she lied. She's bad at it"; the trunk she "unpacks every night to find her pajamas… It's inefficient"; "Anything isn't a present… That's stupid" (after her profile quote). She never uses "!" and never wobbles.
- Caviar gets the nervous speeches (the scarf, the crow at six, Christmas at forty degrees). Light Australian: Mum, chooks, heaps. "Torch" was only ever in the narration, and it's "flashlight" now. Narration says "her mum" (CONTINUITY 0); Caviar and her parents still say "Mum".
- Endings that were zingers or echoes ("Cramp.", "Yes. It was raining.", "Caviar nods. They do have one.", "What timetable?", "Like me and the gates.") now end on an order, logistics, an action or an earnest line. Where a gesture carried a moment (König shifting her arm, the boots touching, the scarf in May, the rubber pulled off her heels), the narrator now says plainly what it means or what Lüft feels.
- **The ban on acknowledging Lüft:** the brief says her house forbids König to acknowledge Lüft during the Program. CONTINUITY doesn't record that, and the source (this file, story.js, konig.js) has König talk to Lüft freely in private. I followed the source but kept it private: König talks to her at night, in 214, on the roof or at Mrs. Kanda's, and in public (the track at six, breakfast) she doesn't look at her. Please rule on this.
- **Lüft and Caviar (KCV-0349):** the code's comments say the second way to block them is "Lüft's own feelings" (Caviar bond 55+). The old line left it at "You tell yourself it was for her sake." The study says to say it outright, so the new line says Lüft likes Caviar, "maybe more than a friend should". Cut that phrase if you don't want a crush there.
- CONTINUITY fixes: Lüft never calls Spießkönig "Mother" to König now ("your mother"), and the narration says "your stepmother". "Grandmother's right" is now "Your grandmother's right", since Zwischenzug is König's grandmother, not Lüft's. Room 214 has no fridge, so "long enough for the fridge to cycle twice" is gone. Khan blessed the tassels "at full volume" beside Lüft's ears; now she whispers. "Oh my God" is now "Oh, goddesses".
- Clash, source followed: the roof is reached by a "hatch" here; CONTINUITY mentions a roof door with a broken padlock. I kept the hatch.
- Glosses at first mention: the Institute, the pink lamp (Caviar's bedside lamp, on because she's scared of the dark), tsuyu, Mrs. Kanda's noodle shop, the paddock, Milo, the konbini, noren, opposition (in both the hearing and the deaf versions).
- Small new details for you to keep or cut: König ran through a fever "twice"; a crow that screams at Caviar on the rail; Caviar's first scarf, for her dad, "came out like a sock"; König tucking a blanket over Caviar's feet in THE PINK LAMP; Caviar's mum telling her dad not to shout down the phone because of Lüft's ears; your mother's ring on its chain in Lüft's outburst (from ZUGZWANG).
- Spelling: metres, kilometres, colours, apologising, grey and pyjamas are now American.

### Reviewer
- Caviar's mother is "her mum" everywhere, narration included (coordinator's ruling, CONTINUITY 0): it's Caviar's word and Lüft picked it up. Flip it to "mom" game-wide if you'd rather.

### Fix pass
- Two small new details from the list above are gone: the crow that screamed at Caviar on the rail (SIX O’CLOCK) and her dad’s joke about König standing in a doorway (LONG DISTANCE). Dad’s first scarf no longer “came out like a sock”: “He still wears it, and it’s awful.”
- Similes cut to the plain fact: “the hair in the shower drain” (now “You feel awful about it.”), the umbrella the size of a small tent, the flashlight the size of a rolling pin, the knock like a starting gun (the caption is now “König’s knock hits your ears.”), “glowing”, and the “wall” in the TWO KINGS lock text.
- König stammers twice: “It’s… cramp.” when Caviar wakes up on her, and “She’s never… She’s never forgotten anything.” in TWO KINGS. Lüft says “Koni’” in the two choices that push them together, and “Cavi’” in FRONT PAGE’s kind reply.
- Flow: in ONE UMBRELLA Lüft’s “idiots” line now says what she saw (pushing it back and forth, both soaked), and in THE PINK LAMP she answers König with “Yeah. She is.” Caviar’s “She wears a scarf in May!” is gone from LONG DISTANCE, since SAPPHIRE AND GOLD may not have played.
- In the phone branch that keeps them apart, Caviar now hugs Lüft instead of the payphone. It’s meant to sting. Check that it reads right to you.

### Round three
- SAPPHIRE AND GOLD: Caviar learned to knit from her lola ("Lola taught me, my mum's mum"). It used to be her mum.
- Khan, in the same scene: she pricks her thumb and presses a drop of blood into each gold tassel, and Caviar goes pale. That blood ends up in the scarf König wears all spring. Cut it if that's too far.
- The LOCK lines here are lockText in Lüft's inner voice, not feature text, so they're unchanged.

## Helpers · ordinal words
⟨plays: not a scene. A fallback for numbering places past twelfth ("13th") in the post-Program scenes further down the file.⟩

[=KCV-0078] ${n}th

## luft.kc.timetable · SIX O'CLOCK
⟨plays: a turn event (50% chance) from September 2002 to February 2003, during the Program, once you've met both König and Caviar. First beat of their arc · sets kcStage 1.⟩

[=KCV-0088] TITLE: SIX O’CLOCK
[=KCV-0088b] SUB: The main track · first light
⟨if: deaf (Silence)⟩
  [KCV-0091] You’re out on the track at six because you can’t sleep past five anymore.
⟨else⟩
  [KCV-0092] You’re out on the track at six because the radiator in 214 started knocking at five, every knock straight into your back teeth.
[=KCV-0093] König is already out there. At six.
[KCV-0094] Your sister has been up at half past four every morning since she was eight. That’s when the bells ring at the Institute, the house’s school in Bavaria.
[KCV-0095] Caviar is stretching by the rail. She trains at six because the photographers aren’t up yet.
[KCV-0096] König jogs past her, turns at the rail, and stretches the same hamstring, right next to her.
[KCV-0097] trainer: (on the rail, stopwatch running) Your sister’s changed her slot, kid. Six to eight, every morning. Her trainer was on the phone to Bavaria about it for an hour.
[=KCV-0098] player: Why?
[KCV-0099] trainer: She says six is more efficient. Her word, not mine.
[NEW] Your sister has never moved her timetable for anybody, and now she’s moved her whole morning to the one slot with Caviar in it.
[KCV-0100] PROMPT: Caviar spots you and waves with both hands.
  [=KCV-0101] CHOICE: Ask König.
    [=KCV-0103] player: Efficient?
    [KCV-0104] konig: (to the hamstring, not to you) Yes.
    [KCV-0105] player: Dude, you ran through a fever to keep four-thirty.
    [KCV-0106] konig: Twice. And now six. Six is more efficient.
    [KCV-0107] She goes back to the hamstring. Caviar switches legs, and König switches to match, on the same count, without looking.
  [=KCV-0109] CHOICE: Ask Caviar if she’s noticed.
    [KCV-0111] caviar: Noticed what? Oh! König! Isn’t it lucky? Her slot moved to mine!
    [KCV-0112] caviar: I used to hate it out here in the dark. Now she’s here. She doesn’t say much, but she’s here.
    [KCV-0113] player: Yeah. Real lucky.
    [KCV-0114] caviar: Isn’t it? Sorry, I’m talking heaps. Go! Run!
  [=KCV-0116] CHOICE: Run your laps and keep your mouth shut.
    [KCV-0117] Every time you come around they’re stretching in step. Caviar does all the talking, and König nods along to every word. You’ve never seen her do that for anybody.

## luft.kc.scarf · SAPPHIRE AND GOLD
⟨plays: a turn event (50% chance) from January to March 2003, during the Program, once your bond with Caviar is 15+. Sets kcStage 2.⟩
[=KCV-0127] TITLE: SAPPHIRE AND GOLD
[=KCV-0127b] SUB: Room 214 · between the beds
[KCV-0129] Caviar has been knitting on the floor of 214 all week, between the beds, because she can’t do it in her own room with König in it.
[KCV-0130] It’s a scarf. It’s two meters long already, and she says it needs another half.
[=KCV-0131] Sapphire and gold, in stripes as wide as your hand.
[KCV-0132] player: Those are house colors.
[=KCV-0133] caviar: Are they? Whose?
[KCV-0134] player: Königsstätten. Hers. Mine, kind of.
[KCV-0135] caviar: Oh! I didn’t know! I just picked the ones she looks nice in.
[KCV-0136] caviar: She looked cold. On the track at six her ears go all red at the tips. So I thought, a scarf. Lola taught me, my mum’s mum. I’ve only made one before, for Dad. He still wears it, and it’s awful.
[=KCV-0137] PROMPT: She holds up the gold end for you to check.
  [=KCV-0138] CHOICE: “In Bavaria you’d be engaged by now.”
    [KCV-0140] caviar: W-What?
    [KCV-0141] caviar: That’s not true. Is it true? Sorry. Is it..?
    [KCV-0142] player: No. Dude, no.
    [KCV-0143] caviar: Oh…
    [KCV-0144] For about a second she sounds disappointed. She hears it too, goes red to the tips of her ears, and goes back to her knitting.
  [=KCV-0146] CHOICE: Help her with the tassels.
    [KCV-0148] You do the gold tassels and she does the blue.
    ⟨if: you've met Khan⟩
      [KCV-0149] Khan blesses each one from her bed as you finish it, in a whisper. For the gold ones she pulls a hair out of her own braid and ties it into the knot, and says anyone who unpicks it will go blind. Caviar goes pale, and thanks her for every single one.
  [=KCV-0151] CHOICE: “She doesn’t get cold.”
    [KCV-0152] caviar: Everyone gets cold! She just doesn’t say. She goes red and keeps running. Somebody has to notice.
[=KCV-0155] Two weeks later König comes down to breakfast in it. Both ends hang past her knees.
[KCV-0156] She wears it all through March. In May she wears it in the paddock at Kyoto, where the runners parade before the race, and the papers print a photo of it.
[=KCV-0157] It’s twenty-four degrees.
[KCV-0158] Nobody says a word to her face. Your sister has worn exactly what the house told her to since she was five, and now she wears a scarf Caviar knitted on your floor.

## luft.kc.umbrella · ONE UMBRELLA
⟨plays: a turn event between early June and early July 2003, during the Program, or after it if you were expelled and still live in Fuchū. They mustn't be together yet. Sets kcStage 2.⟩
[=KCV-0167] TITLE: ONE UMBRELLA
[=KCV-0167b] SUB: Rainy season
⟨if: still in the Program⟩
  [KCV-0170] It’s tsuyu, the rainy season, and it’s rained for nine days straight. You’re under the eaves of the main building, waiting for it to ease off.
⟨else⟩
  [KCV-0171] It’s tsuyu, the rainy season, and it’s rained for nine days straight. You’re under the awning of Mrs. Kanda’s noodle shop, where you live upstairs, when they come up the street.
[KCV-0172] König and Caviar are sharing König’s umbrella, which is black and huge.
[=KCV-0173] König holds it over Caviar. Caviar pushes the handle back over König. König moves it back, and Caviar pushes it back again.
[KCV-0174] In the end it sits in the middle, and they walk off in step with one shoulder each out in the rain.
[NEW] Your sister has never shared anything with anybody, not a bench, not a towel. You’ve never seen her do this.
⟨if: you've met Khan⟩
  [=KCV-0176] You’re holding two umbrellas. One of them is Khan’s.
⟨else⟩
  [=KCV-0177] You’re holding two umbrellas. You always carry a spare in June.
⟨if: still in the Program⟩
  [=KCV-0180] Ten minutes later you find them in the lobby, dripping side by side on the mat.
⟨else⟩
  [=KCV-0181] At the corner they give up and come back to shelter under the awning next to you.
[KCV-0182] König is soaked down her left side and Caviar down her right.
[KCV-0183] caviar: It’s a really bad umbrella. Sorry, König. It’s a lovely umbrella! It just doesn’t work.
[=KCV-0184] konig: It works.
[KCV-0185] PROMPT: They both turn to you, dripping.
  [=KCV-0186] CHOICE: Hold out your spare.
    [=KCV-0187] They both look at it.
    [KCV-0187b] konig: We have one. Two umbrellas is stupid.
    [KCV-0187c] caviar: We’re fine, honestly! Thanks, though. Sorry!
  [=KCV-0188] CHOICE: “You’re both idiots.”
    [=KCV-0190] konig: Explain.
    [KCV-0191] player: You spent five minutes pushing it back and forth, and now you’re both soaked, dude.
    [KCV-0192] konig: She kept moving it.
    [KCV-0193] caviar: Because it’s yours! You should be under your own umbrella. Sorry.
    [NEW] konig: It’s my umbrella. I hold it where I like.
    [NEW] caviar: Then hold it over you!
    [NEW] konig: No.
    [NEW] player: Go get changed, both of you. You’re dripping on my shoes.
  [=KCV-0195] CHOICE: Say nothing.
    ⟨if: you've met Khan⟩
      [KCV-0197] You leave them to drip and use Khan’s umbrella, which is lime green with a goddess printed on it.
    ⟨else⟩
      [KCV-0198] You leave them to drip. Neither of them notices you go.

## luft.kc.vigil · THE PINK LAMP
⟨plays: a turn event between August and November 2003, during the Program, after Spießkönig's death and ZUGZWANG (König back from the funeral), if they aren't together yet. The first place Lüft can change their fate. Sets kcStage 3.⟩

[=KCV-0210] TITLE: THE PINK LAMP
[=KCV-0210b] SUB: Dorm B · half past one
⟨if: deaf (Silence)⟩
  [KCV-0213] Half past one in the morning. You can’t sleep, so you walk the corridor in your socks, out of habit. You couldn’t hear your boots now anyway.
⟨else⟩
  [KCV-0214] Half past one in the morning. You can’t sleep, so you walk the corridor in your socks.
[KCV-0215] König and Caviar’s door is open a hand’s width, and the pink lamp is on, Caviar’s bedside lamp, because she’s scared of the dark.
[KCV-0216] König is sitting up on her bed in her full uniform, the way she sat the night the news came about her mother. Caviar is asleep against her shoulder with a flashlight in her lap.
[=KCV-0217] From the angle of König’s arm, she hasn’t moved in hours.
⟨if: deaf (Silence)⟩
  [KCV-0220] She sees you in the doorway. With her free hand she takes a pencil and one of her chess score sheets off the desk, and writes on the back of it.
  [=KCV-0221] ~ “Don’t.”
  [=KCV-0222] You write underneath: “Don’t what?”
  [=KCV-0223] ~ “Wake her.”
  [KCV-0224] After that she keeps writing, and you read it over her arm.
⟨else⟩
  [=KCV-0227] konig: (barely a breath) Don’t.
  [=KCV-0228] player: (as low) Don’t what?
  [=KCV-0229] konig: Wake her.
[=KCV-0232] You sit on the end of Caviar’s empty bed.
[=KCV-0233] konig: She came over at eleven. She said she couldn’t sleep.
[KCV-0234] konig: She sleeps fine. She’s asleep four minutes after she gets into bed, every night. I’ve listened for two years. So she lied. She’s bad at it.
[NEW] player: Yeah. She is.
[NEW] konig: The blanket. Behind you. Her feet are cold.
[NEW] You pass it over. She tucks it around Caviar’s feet one-handed.
[KCV-0235] konig: The elders wrote today. Grandmother added a line in the margin. A Head of Estate can’t afford a weakness.
[KCV-0236] She looks down at Caviar’s head, then at you, waiting for you to tell her which weakness her grandmother meant.
[=KCV-0237] PROMPT: She won’t ask it twice.
  [KCV-0238] CHOICE: “It isn’t a weakness, Koni’.” ⟨needs König bond 50+ or the truce · pushes them together⟩
    [KCV-0239] LOCK: She’s never listened to you once. Not about this. Forget it.
    [=KCV-0242] konig: No?
    [KCV-0243] player: Your mother had the clock taken out of her study the week I came home from the hospital, because the ticking hurt my head. She never said a word about it. Was that a weakness? Was she weak?
    [=KCV-0244] König doesn’t answer.
    [KCV-0245] After a while she shifts her arm, very slowly, so Caviar’s head sits better on her shoulder, and you know your sister well enough to know that’s the only yes you’re ever going to get.
    [=KCV-0246] konig: Go to bed, Eureka.
  [KCV-0248] CHOICE: “Your grandmother’s right.” ⟨needs König rivalry 40+ · keeps them apart⟩
    [KCV-0249] LOCK: You don’t hate her that much. Not with her mother just buried.
    [KCV-0252] player: You’re Head of Estate now. She goes home to Victoria next December. Do the math, Zugzwang.
    [=KCV-0253] König looks at you until you look away.
    [=KCV-0254] konig: Yes.
    [KCV-0255] She slides a hand under Caviar’s cheek, lifts her off her shoulder and lays her down on the pillow. Then she sits at her desk with her own lamp on for the rest of the night.
    [KCV-0256] In the morning Caviar is back on her own side of the room, and nobody tells her why. You feel awful about it.
  [=KCV-0258] CHOICE: Say nothing. Keep her company until it’s light.
    [=KCV-0260] Around four König’s arm starts to shake. She doesn’t move it.
    [KCV-0261] When the birds start, Caviar wakes up, sees whose shoulder she’s on, and goes scarlet.
    [NEW] caviar: Oh no. Oh, no, sorry! Was I on you all night? Your arm! Sorry, König. Oh… hi, Lüft. Why are you here? Sorry!
    [KCV-0262] konig: It’s… cramp. It’s fine. Breakfast is at seven.

## luft.kc.knocks · TWO KNOCKS
⟨plays: a turn event in December 2003, during the Program, once your bond with Caviar is 20+, if they aren't together yet.⟩

[=KCV-0273] TITLE: TWO KNOCKS
[=KCV-0273b] SUB: Room 214 · December
⟨if: deaf (Silence)⟩
  [=KCV-0276] Ten at night. The door opens a crack, because Caviar knows you won’t hear a knock.
⟨else⟩
  [=KCV-0277] Ten at night. A knock so soft you nearly miss it.
[=KCV-0278] caviar: Sorry! Quick question. What does König want for Christmas?
[KCV-0279] caviar: I asked her and she said nothing. She always says nothing! You’re her sister. Don’t tell her I asked..!
[=KCV-0280] She’s gone before you can answer.
⟨if: deaf (Silence)⟩
  [=KCV-0283] Ten minutes later the door opens again, all the way.
⟨else⟩
  [=KCV-0284] Ten minutes later, a second knock. This one shakes the frame.
⟨if: hyperacusis⟩
  [KCV-0285] !! König’s knock hits your ears.
  [NEW] Your tail puffs up.
[=KCV-0286] konig: Caviar. Christmas. What.
[NEW] konig: She says anything is fine. Anything isn’t a present. I can’t buy anything. That’s stupid.
[NEW] player: Dude. It’s ten at night.
[=KCV-0287] PROMPT: Your sister fills the doorway, waiting.
  [=KCV-0288] CHOICE: Tell her Caviar just asked you the same thing.
    [=KCV-0290] konig: The same thing.
    [KCV-0291] player: What you want for Christmas. Ten minutes ago. Same door.
    [=KCV-0292] König looks down the corridor at her own door.
    [=KCV-0293] konig: Why.
    [KCV-0294] She doesn’t wait for an answer. You watch her work it out. She goes back down the corridor and stands outside her own door for a while before she goes in.
  [KCV-0296] CHOICE: Tell König: a flashlight. Tell Caviar, in the morning: Milo.
    [KCV-0298] On Christmas morning König gives Caviar a big flashlight, so she’s never in the dark, and Caviar gives König a tin of Milo, the chocolate malt powder her mum posts from home.
    [KCV-0299] Caviar falls asleep that night holding the flashlight. König says the Milo is far too sweet, with the spoon still in her mouth, and has it every morning until March.
  [=KCV-0301] CHOICE: “Nothing. She’d hate a fuss.” Tell Caviar the same.
    [KCV-0303] konig: Yes. Good.
    [KCV-0304] On Christmas morning they give each other nothing at all, and they’re so relieved about it they go for a walk in the snow that lasts three hours.

## luft.kc.parents · LONG DISTANCE
⟨plays: a turn event between February and May 2004, during the Program or while you're expelled and living in Fuchū, once your bond with Caviar is 30+, if you can still hear and they aren't together yet. The second place Lüft can change their fate.⟩
[=KCV-0315] TITLE: LONG DISTANCE
[=KCV-0315b] SUB: Victoria, on the line
⟨if: still in the Program⟩
  [KCV-0318] Nine o’clock, the lobby payphone, where Caviar calls home every night. Tonight she puts the receiver in your hand, already apologizing, and runs upstairs for another phone card.
⟨else⟩
  [KCV-0319] Caviar turns up at Mrs. Kanda’s with a handful of phone cards and walks you to the gray payphone across the road. Three sentences in, she hands you the receiver and runs to the konbini, the all-night store, for more.
[KCV-0320] It’s her dad, in Victoria. He asks about your ears first. He always does.
[=KCV-0321] Then he covers the mouthpiece and says something to her mum, and you hear her say, “Go on, then.”
[=KCV-0322] “Listen, love,” he says. “This König. Tall girl. Your sister.”
[KCV-0323] player: Caviar’s mentioned her.
[=KCV-0324] In the background her mum says, “Mentioned!”
[KCV-0325] “Every night for two years,” he says. “König made her a Milo when she had the flu. König knows all eleven chooks by name. So we wondered. Her mum and I.”
[=KCV-0326] You can hear him deciding how to put it.
[=KCV-0327] “Is she a nice girl?”
[NEW] The line crackles right over the end of it.
[NEW] player: Sorry, is she a what?
[NEW] “A nice girl,” he says again, louder, and behind him: “Don’t shout down the phone at her, love, her ears!”
[=KCV-0328] PROMPT: The line hisses. In the background her mum has gone quiet.
  [=KCV-0329] CHOICE: “Tell Caviar to bring her home for Christmas.” ⟨needs Caviar bond 40+ · pushes them together⟩
    [=KCV-0330] LOCK: You? Telling somebody’s family what to do? Look at yours.
    [=KCV-0333] A long pause on the line.
    [KCV-0334] “Right,” he says. “Right you are, love.”
    [=KCV-0335] When Caviar comes back with the cards she takes the receiver, listens, and goes pink right down her neck.
    [KCV-0336] caviar: (after she hangs up) Dad says I have to bring König home for Christmas. Why would he say that? She doesn’t even like Christmas!
    [KCV-0337] caviar: It’s forty degrees at home at Christmas. She’d melt! Sorry. Why would he say that?
    [KCV-0338] player: No idea, dude.
  [=KCV-0340] CHOICE: “It’s not like that. They’re roommates.” ⟨needs König rivalry 40+ or Caviar bond 55+ · keeps them apart⟩
    [KCV-0341] LOCK: Lie to her dad? He asked about your ears first. No.
    [=KCV-0344] “Oh,” he says. “Right. Well. We only wondered.”
    [=KCV-0345] Her mum says something you don’t catch. It sounds like “Oh, but.”
    [=KCV-0346] When Caviar comes back, her dad tells her to come straight home in December. They’ll have her room ready.
    [KCV-0347] She’s so pleased she hugs you.
    ⟨if: König rivalry under 40, so it wasn't spite⟩
      [KCV-0349] ~ You tell yourself it was for her sake. It wasn’t. You like her, maybe more than a friend should, and you’d rather she went home than went to Bavaria with your sister.
  [=KCV-0351] CHOICE: “You should ask Caviar.”
    [=KCV-0352] “We have,” he says. “She says König’s her roommate.”
    [=KCV-0352b] “Twice a night,” says her mum.
    [NEW] Then Caviar comes pelting back with three more phone cards, out of breath, already saying sorry.

## luft.kc.together · OPPOSITION
⟨plays: a turn event during the Program in runs where their fate is "together" (or you pushed it there), once they've reached kcStage 2 and aren't together or broken up: from September 2004, or the turn after you push them. Sets kcTogether and kcStage 4.⟩
[=KCV-0364] TITLE: OPPOSITION
[=KCV-0364b] SUB: The dorm roof · eleven at night
⟨if: you pushed them⟩
  [KCV-0367] You’ve come up to the roof every night since you got involved, mostly to see what happens.
⟨else⟩
  [=KCV-0368] At eleven at night the roof is the only quiet place in Dorm B. You come up most nights.
⟨if: alcohol 40+⟩
  [KCV-0369] There’s a can of beer in your hand from the machine behind the dorm. Up here there usually is.
[=KCV-0370] Tonight the hatch opens behind you. König climbs out first, then turns and holds it for Caviar.
[=KCV-0371] You get behind the water tank before either of them sees you. The hatch is the only way down.
[=KCV-0372] ~ Oh, for fuck’s sake.
[=KCV-0373] Caviar has a blanket. König has a magnetic pocket chess set.
[=KCV-0374] They sit on the blanket with the board between them. Under the roof light you can see it from where you are: two kings, one square apart, and nothing else.
⟨if: deaf (Silence)⟩
  [KCV-0376] You can’t hear them from behind the tank, but you know the shape of the word on your sister’s mouth. Your stepmother said it at the board every Sunday.
  [KCV-0377] ~ Opposition: two kings can’t stand side by side, so they face off with one square between, and whoever moves first gives way.
  [KCV-0378] König points at the kings, then at the empty square between them.
  [=KCV-0379] Caviar frowns at the board.
  [=KCV-0380] Then she picks up both kings and puts them down on the same square.
⟨else⟩
  [=KCV-0382] konig: Opposition.
  [KCV-0383] konig: The kings can’t stand next to each other. It’s illegal. So they stand like this, one square between. Whoever has to move first gives way. Mother made us play it every Sunday.
  [=KCV-0384] caviar: You told me. Three times. I wrote it on my hand.
  [=KCV-0385] konig: Four.
  [=KCV-0386] Caviar frowns at the board.
  [KCV-0387] caviar: Well, it’s a stupid rule.
  [=KCV-0388] She picks up both kings and puts them down on the same square.
[=KCV-0391] König looks at the board, then at Caviar.
[=KCV-0392] It goes on so long that both your legs go to sleep behind the tank.
⟨if: deaf (Silence)⟩
  [=KCV-0393] König’s mouth makes one short word. You know that one too.
⟨else⟩
  [=KCV-0393b] konig: Yes.
[KCV-0394] Caviar kisses her. Or König kisses Caviar. From behind the water tank you can’t tell.
[NEW] Your sister has never done a thing she wasn’t told to, and she just said yes. You’re so happy for her you could throw up.
[=KCV-0395] CARD: TOGETHER
[=KCV-0395b] SUB: Zugzwang König · Black Caviar
⟨effects: kcTogether, kcStage 4, their bond +20⟩
[=KCV-0399] PROMPT: You’re still behind the water tank. They show no sign of leaving.
  [=KCV-0400] CHOICE: Wait them out.
    [KCV-0402] They stay until one. Caviar names the stars for König, the ones over Victoria you can’t see from Tokyo, and König lets her.
    [=KCV-0403] When the hatch finally shuts behind them you climb down with no feeling in either foot.
  [=KCV-0405] CHOICE: Cough.
    [KCV-0407] Caviar jumps and knocks the blanket off the roof.
    [=KCV-0408] konig: Eureka.
    [KCV-0409] player: Hey. The hatch is the only way down.
    [=KCV-0410] konig: How long.
    [=KCV-0411] player: Since the kings.
    [KCV-0412] konig: …Hm.
    ⟨if: alcohol 40+⟩
      [=KCV-0414] Her eyes go to the can by your foot, then back to your face.
      ⟨König's suspicion +1⟩
    [KCV-0417] caviar: Sorry! We didn’t know! Oh, goddesses. Sorry!
    [=KCV-0418] You go down first. Somebody has to fetch the blanket.
[KCV-0422] At breakfast Caviar can’t stop smiling. She apologizes to the girl at the toaster for nothing at all.
⟨if: you saw SAPPHIRE AND GOLD⟩
  [KCV-0424] König is at the far end of the table, eating, with the scarf on.
⟨else⟩
  [=KCV-0425] König is at the far end of the table, eating, bolt upright.
[KCV-0426] Under the table their boots are touching, and you nearly choke on your rice, because your sister doesn’t touch anybody.
[=KCV-0427] konig: (without looking up) Don’t.
[=KCV-0428] PROMPT: Your sister has seen your face.
  [=KCV-0429] CHOICE: Don’t.
    [=KCV-0430] You eat your rice and say nothing. You have to bite the inside of your cheek to manage it.
  [=KCV-0431] CHOICE: “Finally.”
    [=KCV-0433] konig: Finally?
    ⟨if: you saw SIX O'CLOCK⟩
      [KCV-0435] player: Since the timetable. You moved your whole morning for her.
      [=KCV-0435b] König puts her chopsticks down.
      [KCV-0435c] konig: Six is efficient.
      [KCV-0435d] caviar: You said it was the light! Was it not the light?
      [NEW] konig: Eat your breakfast.
    ⟨else, if: you saw SAPPHIRE AND GOLD⟩
      [=KCV-0437] player: Since the scarf, Zugzwang.
      [=KCV-0437b] König looks down at the scarf she’s wearing.
      [=KCV-0437c] konig: It was cold.
      [NEW] player: It was May, dude. In Kyoto.
      [NEW] konig: Eat your rice.
    ⟨else⟩
      [=KCV-0438] player: Since about the first week.
      [=KCV-0438b] konig: No.
      [KCV-0438c] caviar: (very small) It was a bit, though. Sorry. It was a bit.

## luft.kc.stall · TWO KINGS
⟨plays: a turn event in October or November 2004, in runs where their fate is "apart" and they aren't together, during the Program or while you're expelled in Fuchū, if your bond with König is 35+, or you have the truce, or her rivalry is 40+. Lüft's last chance to push.⟩
[=KCV-0449] TITLE: TWO KINGS
[=KCV-0449b] SUB: Late autumn
⟨if: still in the Program⟩
  [=KCV-0452] König comes into 214 without knocking, sits on the end of your bed and opens a magnetic pocket chess set on her knee.
⟨else⟩
  [KCV-0453] At closing time König ducks under the noren at Mrs. Kanda’s, the cloth curtain over the door, sits down at the counter and opens a magnetic pocket chess set next to the soy sauce.
[=KCV-0454] Two kings, one square apart. Nothing else on the board.
[=KCV-0455] konig: Victoria. How far.
[KCV-0456] player: Nine thousand kilometers. About.
[=KCV-0457] konig: Hm.
[=KCV-0458] She moves the white king one square sideways, then back.
[KCV-0459] konig: Her trunk’s been packed since Tuesday. She unpacks it every night to find her pajamas. It’s inefficient. I told her to leave the pajamas out. She said she’d forget them. She won’t. She’s never… She’s never forgotten anything.
[=KCV-0460] PROMPT: She closes the set and puts it in her pocket.
  ⟨only shown if you never blocked them⟩
  [=KCV-0461] CHOICE: “Go and tell her. Whatever it is.” ⟨needs König bond 55+, or the truce and bond 40+ · pushes them together⟩
    [KCV-0462] LOCK: Tell her how to say it? You’ve never said yours once.
    [=KCV-0465] konig: Tell her what.
    [KCV-0466] player: You know what, Koni’. Don’t make me say it..!
    [KCV-0467] König doesn’t move for a long time.
    ⟨if: still in the Program⟩
      [=KCV-0469] Then she gets up, ducks under the doorframe and goes.
      ⟨if: you can still hear⟩
        [=KCV-0469b] Her boots go up the stairs towards the roof, not down.
    ⟨else⟩
      [=KCV-0470] Then she gets up, ducks out under the noren and walks back towards Tracen, fast.
  ⟨only shown if you blocked them before⟩
  [=KCV-0472] CHOICE: “I was wrong before. Go and tell her.” ⟨same requirement · pushes them together⟩
    [KCV-0473] LOCK: You kept them apart. You don’t get to undo it now.
    [=KCV-0476] konig: Before.
    [KCV-0477] player: What I said. About Victoria. It was wrong. I was being a dick.
    [KCV-0478] She looks at you for a while.
    [=KCV-0479] konig: I know.
    ⟨if: still in the Program⟩
      [=KCV-0481] Then she gets up, ducks under the doorframe and goes.
    ⟨else⟩
      [=KCV-0482] Then she gets up, ducks out under the noren and walks back towards Tracen, fast.
  [=KCV-0484] CHOICE: Hold your hand out for the set.
    [KCV-0485] She gives it to you. You stand the two kings one square apart. She looks at them a while, then sets up the other thirty pieces and beats you in twenty moves without a word.
  [=KCV-0486] CHOICE: “She’s going home, Zugzwang. Let her.” ⟨keeps them apart⟩
    [=KCV-0487] konig: Yes.
    [KCV-0487b] She takes the set with her when she goes. You feel sick about it all night, and you don’t take it back.

## luft.kc.break · FRONT PAGE
⟨plays: a turn event (50% chance) during the Program, at least two turns after they get together, once your bond with Caviar is 30+, in 2003 or 2004 up to early December. Caviar's fear of the papers is the lever, and she only believes it from someone she trusts.⟩

[=KCV-0498] TITLE: FRONT PAGE
[=KCV-0498b] SUB: Room 214 · between the beds
[KCV-0500] Caviar is sitting on the floor of 214 between the beds again, hugging her knees. She hasn’t needed to in weeks.
[KCV-0501] caviar: Can I ask you about Bavaria? You have to tell me the truth. König just says “it’s fine.”
[=KCV-0502] caviar: König says there are papers there. They print what the Head of Estate does. Who she has dinner with.
[=KCV-0503] caviar: Will they print me?
[KCV-0504] PROMPT: She’s holding on to her knees, hard.
  [KCV-0505] CHOICE: “Some, Cavi’. But König will stand in the doorway with her arms folded, and nobody gets past that.” ⟨kind reply⟩
    [=KCV-0506] caviar: She does do that.
    [KCV-0506b] caviar: Okay. Okay. She really does.
    [=KCV-0506c] She stays another hour and talks about chickens.
  [=KCV-0507] CHOICE: “Probably. You’ll hate it. You’ll do it anyway.” ⟨needs self-worth 35+⟩
    [=KCV-0508] LOCK: Tell her she’s brave? You can’t even say it about yourself.
    [KCV-0510] caviar: Like you and the gates?
    [KCV-0510b] player: Yeah, kind of. Except I throw up first. You can skip that part.
    [NEW] caviar: I might not skip it! Sorry.
  [=KCV-0511] CHOICE: Tell her exactly how bad it will be. Make it worse than it is. ⟨needs Caviar bond 45+ · breaks them up⟩
    [KCV-0512] LOCK: She’d ask König. König would tell her the truth. Don’t.
    [=KCV-0514] LABEL: What you told Caviar
    [=KCV-0516] So you tell her.
    [KCV-0517] player: They wait outside the Institute gates on race days. Lenses as long as your arm. There’s a magazine in Munich that puts the house on the cover every month, and whoever the Head of Estate is seeing goes on page two. They’ll find your parents. They’ll find the chickens.
    [KCV-0518] Half of it’s true. You make up the rest as you go, and you’re good at it, and you know exactly what you’re doing.
    [KCV-0519] Caviar doesn’t cry. She listens to all of it and nods, the way she listens to her dad on the phone.
    [=KCV-0520] caviar: Thank you. For telling me. Nobody else would have.
    [=KCV-0521] caviar: Sorry.

## luft.kc.broken.after · THE LAMP IS OFF
⟨plays: a turn after you break them up in FRONT PAGE, during the Program.⟩
[=KCV-0529] TITLE: THE LAMP IS OFF
[=KCV-0529b] SUB: Dorm B
[KCV-0531] Caviar ended it on Tuesday, in the corridor outside their room. It took her about a minute. Afterwards she came and told you it went all right. She thought you’d want to know.
[=KCV-0532] They still share a room. There isn’t another one free.
[KCV-0533] The pink lamp is off. Caviar would rather sleep with a flashlight under the covers than leave it on in front of König. König sleeps with her desk lamp on, facing the wall.
[=KCV-0535] At one in the morning König is in the doorway of 214.
⟨if: deaf (Silence)⟩
  [=KCV-0536] She’s written it on a card already, and she holds it out while you read.
[=KCV-0537] konig: She said it was the papers.
[KCV-0538] konig: She was never afraid of the papers. Not with me in the doorway. She told me so.
[=KCV-0539] konig: Did she say anything to you.
[KCV-0540] PROMPT: Your sister is standing in your doorway at one in the morning, asking you a straight question.
  [=KCV-0541] CHOICE: “No. Nothing.” ⟨only if you've never lied to her⟩
    [=KCV-0541b] LOCK: Not to her. Not twice.
    [=KCV-0543] konig: Hm.
    [KCV-0543b] She goes. When you get up at six, the line of her desk lamp is still showing under her door.
  [=KCV-0544] CHOICE: Tell her what you did. ⟨bond König −15, rivalry +15⟩
    [KCV-0546] player: I told her what the papers would do to her. I made it worse than it is. On purpose.
    [=KCV-0547] König doesn’t move.
    [=KCV-0548] konig: Why.
    ⟨if: König rivalry 50+⟩
      [KCV-0550] player: Because you got everything else! You got the house and the name and your mother’s ring on a chain around your neck, and I got a plane ticket to Narita. And then you got her too.
    ⟨else⟩
      [KCV-0551] player: I don’t know. I don’t know, Zugzwang. I just did.
    [=KCV-0552] konig: Get out.
    [=KCV-0553] player: It’s my room.
    [=KCV-0554] konig: Yes.
    ⟨if: deaf (Silence)⟩
      [KCV-0556] So she goes. A second later you feel the door of her room slam through the floor.
    ⟨else, if: she glued rubber over her heels for you (konigQuietBoots)⟩
      [KCV-0558] So she goes, and you hear every step to her door. She’s pulled off the rubber she glued over her heel plates for your ears.
    ⟨else⟩
      [KCV-0559] So she goes. Her steel heels ring on every step to her door.
  [=KCV-0561] CHOICE: Say nothing.
    [KCV-0562] König reads it off your face.
    [=KCV-0562b] konig: I see.
    [NEW] She goes, and you sit on your bed knowing she’ll never ask you anything again.
