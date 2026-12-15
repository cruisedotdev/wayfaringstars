# CAV · js/content/paths/eureka_luft/depth/caviar.js · Black Caviar and Lüft

## Notes for the author
- Whole file, all 330 IDs. No scenes cut, none added, no mechanics changed. Effects in ⟨ ⟩ are copied from the code where they matter for reading a choice.
- Caviar is more than "sorry" now. She has opinions she'll defend: Anzac biscuits have to be chewy (Flora says crunchy; Caviar still likes her, she's just wrong), the chess rule that keeps the kings apart is sad (this sets up KCV's "that's a stupid rule"), and she likes Man O' War "better from over here". Her dumb hobby: she keeps every used phone card in an album, for the pictures on them (a chatter line and a phone-card gift line).
- Where she's braver than she sounds: she won't throw a race because it would cheat the girl who won, she tells Man O' War that never losing "isn't anything", she answers the girl in Ballarat after Lüft tells her she doesn't have to, she tells Lüft "you can't make me stop" being scared after "none of your business", and in THE RECYCLING she tells her not to lie again.
- Speeches where there's feeling: why she's scared of the dark (EVERY LAMP), König's boots at the hospital (Lüft, who explains the steel soles herself, since Caviar wouldn't know), the man on the train (DIAL TONE), the index card, and Lüft's "two cans and it all goes soft".
- New details, yours to keep or cut: she's scared of the dark because a bushfire two farms over cut the power for a night when she was seven (KCV gives no reason, so no clash); her dad calls her "Cav"; she cried at Melbourne airport; she plays Five Hundred, her family's Christmas card game, and wins.
- No horses: the chess knight is now "the little Umamusume" (CAV-0382, the coordinator's round-three change). "Oh, thank God" is now "thank the goddesses".
- Glosses at first mention, in every scene that can come first: Anzac biscuits, the steel boots, Tim Tams and Milo, the Southern Cross.
- Continuity: Spießkönig is "your stepmother" in narration. König left her boots in the corridor "so the steel wouldn't hurt" Lüft (as in PRO-0108). The pink lamp matches KCV. The invite for VICTORIA, AGAIN now says "Mum and Dad want to say hi", since her dad answers. In BETWEEN THE BEDS, the person going door to door is now a reporter who got past the front desk.
- Lüft talks back in every social scene ("You're on my sock.", "That's the roof, dude.", "It's up my nose, dude.").
- Buttons gone: "That's a measurement." / "It's the only kind she'd let me tell." and "Mum would know." now end on an exclamation or a plain line.
- Spelling: apologise, pyjamas, metres, recognised, dialling, labelled, "turns round" and "any more" are now American; "torch" is "flashlight" in narration, as in KCV. Caviar keeps "Mum", "jumper", "chooks" and "phone box" in her own lines.
- CAV-0516 / 0516b are the grade list in the crisis condition ('G1', 'G2'), not player text. Kept.
- Length: 1.28× the source (lint --ratio). Most of the growth is glosses, Lüft's talk-back and the four speeches; weak narration was trimmed to pay for it.

### Fix pass
- Premises now open plain: THE ALBUM "Caviar's mum sent her a photo album", TIM TAMS "Caviar's mum sent Tim Tams" (no more "about to do surgery"), BALLARAT "Caviar got fan mail from home", THE WRONG SKY "Caviar wants to look at the stars" (the useless star map is gone).
- Staged bits cut, chickens kept as they are in the source: the two hens called Doris, the chicken that bites (Uncle Paolo bites now), the one in love with the dog, Dad shutting the chooks in, the meter reader at Christmas (VICTORIA, AGAIN now ends "He means it, too."), and "the cats are overrated". The phone-card album stays, plainly, in one chatter line and one gift line.
- EVERY LAMP is reflowed: Lüft's "Khan says goodnight to three wooden goddesses" now answers "scared of our wardrobe", and Caviar's bushfire story follows it with "It's not really the wardrobe."
- Similes cut: "lighter… like somebody lifted a sack of feed" (BEATEN, now she's just smiling), the bus she stepped in front of, "worst thing in Dormitory B", "as if you'd raised a hand", "the way she checks the sky". Khan's "great grieving gargoyle" is now "What a stubborn, silent creature!" I kept one on purpose: Lüft's "like somebody threw a blanket over the whole world", about the noise, in WHAT SHE WROTE DOWN.
- Glosses that only footnoted a word are gone: Ballarat, Vegemite, "your flip phone", golden syrup "like light honey", and the trash-sorting note in THE RECYCLING.

### Round three
- Caviar's family, three touches here: THE ALBUM now shows her lola (her mum's mum) with the aunts and uncles from her mum's side; VICTORIA, AGAIN ends with her dad getting it from his mum ("Anyone who knocks on her door gets coffee"); and a new chatter line has König's coffee tin smelling like her dad's Sunday buna. Both grandmothers are alive here, and no line says where they live. Say if you want one.
- Khan: in BETWEEN THE BEDS she'll break the fingers of anyone who comes to the door for Caviar and give the blood to the goddesses (Caviar goes pale). In SECONDHAND she's asked the goddesses to rot the photographers' eyes.
- This file has no feature text. The three LOCK lines are lockText, the inner voice talking Lüft out of a choice (scenes.js shows it in place of the requirement), so I left them alone.

## luft.caviar.eve.photos · THE ALBUM
⟨plays: when you drop by Caviar's room in the evening, through 2004. Once.⟩

[=CAV-0040] TITLE: THE ALBUM
[=CAV-0040b] SUB: Caviar’s side of the room
[CAV-0042] Caviar’s mum sent her a photo album from Victoria, and Caviar’s been waiting all day to show somebody.
[CAV-0043] Her dad at a barbecue, squinting. Her lola, her mum’s mum, at a birthday table with all the aunts and uncles from her mum’s side. Eleven chickens, each with its name underneath in her mum’s handwriting.
[=CAV-0044] caviar: Do you have photos? Of your family? Sorry. You don’t have to.
[CAV-0045] player: Not really. My grandmother answers the phone on the second ring, though. Every time.
[=CAV-0046] caviar: She must sit right next to it.
[CAV-0047] caviar: You’re really brave, you know. With your ears and everything, coming all this way on your own! I cried at Melbourne airport, and Mum was standing right there.
[=CAV-0048] PROMPT: She means it.
  [=CAV-0049] CHOICE: Thank her.
  [CAV-0049b] LOCK: Brave. She has no idea what you are. …No.
    ⟨self-worth 30+ · bond Caviar +3, self-worth +1⟩
    [CAV-0050] player: …Thanks, Caviar.
    [CAV-0050b] She goes so pink and so pleased that you have to look at the chickens for a while, because nobody’s been that happy with you in a long time.
  [=CAV-0051] CHOICE: Change the subject. Ask about the dog in the corner of every photo.
    [CAV-0052] caviar: Oh! That’s Biscuit! She’s fourteen and completely deaf, and she’s the happiest dog in the whole state.
    [CAV-0052b] caviar: She’d love it here. Oh… S-sorry. That came out wrong.
    [NEW] player: No, it didn’t. I’d swap with her some days.
  [=CAV-0053] CHOICE: “I’m not brave. I’m drunk half the time.”
    ⟨alcohol 40+ · Caviar's suspicion +2, self-worth −1⟩
    [=CAV-0054] Caviar laughs, because it has to be a joke.
    [CAV-0054b] Then she sees your face, and stops, and shuts the album.
    [NEW] caviar: That’s not funny. Sorry. It’s not, though.

## luft.caviar.eve.dark · EVERY LAMP
⟨plays: when you drop by Caviar's room in the evening, during the Program, with her bond 25+. Once.⟩

[=CAV-0061] TITLE: EVERY LAMP
[=CAV-0061b] SUB: Caviar’s room
⟨if: your stepmother has died, Program year 2, before mid-August⟩
  [CAV-0064] König flew to Bavaria this morning for your stepmother’s funeral.
⟨else⟩
  [=CAV-0065] König is away tonight on house business. She didn’t say what kind.
[CAV-0066] Caviar’s sitting up in bed with every lamp in the room switched on, her pink one, König’s, the big light, and a flashlight in her lap.
[CAV-0067] caviar: I know. It’s so stupid! I’m nearly a grown-up, and I’m scared of our wardrobe.
[NEW] player: Dude. Khan says goodnight to three wooden goddesses every night. You’re fine.
[NEW] caviar: It’s not really the wardrobe. When I was seven there was a bushfire two farms over, and the power went, and Dad was out all night with the neighbors. I could smell it, and I couldn’t see anything. I just lay there. Nothing’s even on fire here!
[CAV-0068] caviar: König always leaves her lamp on till I’m asleep. She doesn’t know I know it’s on purpose.
[CAV-0069] PROMPT: The flashlight’s shaking a bit.
  [=CAV-0070] CHOICE: Stay until she falls asleep.
    ⟨kind reply · bond Caviar +3, energy −4⟩
    [CAV-0071] It takes an hour. You sit on König’s bed, which she’d hate, while Caviar talks about nothing, a cousin in Geelong, a cake that went wrong, until the words come further and further apart and stop.
    [CAV-0071b] When you go, you switch off everything but König’s lamp.
  [=CAV-0072] CHOICE: Lend her Khan’s hand drum. “Hit it if anything moves.”
    ⟨bond Caviar +2⟩
    [=CAV-0073] caviar: I’d wake up the whole dorm!
    [CAV-0073b] player: Yeah, that’s the idea. Then I come running.
    [CAV-0073c] She giggles, finally. In the morning she’s asleep sitting up with the drum on her chest and every lamp still on.

## luft.caviar.eve.anzac · GOLDEN SYRUP
⟨plays: when you drop by Caviar's room in the evening, during the Program. Once. energy +4, stress −2.⟩

[=CAV-0079] TITLE: GOLDEN SYRUP
[=CAV-0079b] SUB: The dorm kitchen
[CAV-0081] Caviar’s baking in the dorm kitchen: Anzac biscuits, from her mum’s recipe on the back of a race card.
[NEW] ~ Anzac biscuits are Australian oat cookies, made with golden syrup.
[CAV-0082] caviar: They were for soldiers. Now they’re for whoever’s around! And they have to be chewy. Flora says crunchy. I still like her. She’s just wrong.
[NEW] player: Okay..?
[=CAV-0083] She gives you three, still too hot to hold.
⟨if: you're hungover, or your alcohol is 50+ · Caviar's suspicion +1⟩
  [CAV-0085] She leans in with a fourth and stops halfway. Her nose wrinkles, only slightly.
  [=CAV-0086] caviar: Oh. You’ve been... Never mind. Sorry.
  [NEW] player: Been what?
[CAV-0089] caviar: Take some to Khan! I put six on König’s desk. She said no thank you, and three are gone already, and she knows I count them!

## luft.caviar.eve.letter · BALLARAT
⟨plays: when you drop by Caviar's room in the evening. Once.⟩
[=CAV-0095] TITLE: BALLARAT
[=CAV-0095b] SUB: Caviar’s desk
[CAV-0097] Caviar got fan mail from home. It’s open on her desk, and she’s sitting as far away from it as she can.
[CAV-0098] caviar: It’s from a girl in Ballarat. She’s nine. She’s got my picture on her wall, and she says goodnight to it.
[CAV-0099] caviar: What if I lose? I don’t want to be on anybody’s wall! I want to be on Mum’s fridge. That’s the only wall.
[=CAV-0100] PROMPT: What do you do?
  [=CAV-0101] CHOICE: Help her write back.
    ⟨check: CHA 300⟩
    ⟨pass · bond Caviar +4, CHA +4, Caviar's stress −10⟩
    [=CAV-0103] Between you, you write a page about the chickens and how much the gates scare her. There’s nothing in it about winning.
    [=CAV-0104] caviar: She’ll think I’m boring.
    [CAV-0105] player: She’s nine, dude. She’ll want the chickens’ names.
    [NEW] caviar: Should I do drawings? I’m doing drawings.
    ⟨fail · bond Caviar +2⟩
    [CAV-0109] Every draft sounds fake. Caviar tears up the fourth and puts the letter in a drawer.
  [=CAV-0112] CHOICE: “You don’t have to answer it.”
    ⟨kind reply · bond Caviar +2⟩
    [=CAV-0113] caviar: Really?
    [CAV-0113b] player: Really. She’s nine. She’ll forget she sent it.
    [NEW] caviar: She won’t. I wouldn’t have.
    [CAV-0113c] She puts it in the drawer. By the time you’re at the door she’s taken it out again and is looking for a pen.

## luft.caviar.eve.sister · WHEN SHE WAS LITTLE
⟨plays: when you drop by Caviar's room in the evening, with her bond 30+, through 2004. Once.⟩

[=CAV-0120] TITLE: WHEN SHE WAS LITTLE
[=CAV-0120b] SUB: Caviar’s room
[=CAV-0122] caviar: Can I ask you something? What was König like? When she was small?
[CAV-0123] caviar: Sorry. Was she ever small..?
[=CAV-0124] PROMPT: What do you tell her?
  [=CAV-0125] CHOICE: Tell her about the hospital.
    ⟨Caviar–König +5, bond Caviar +2, König +1⟩
    [CAV-0127] player: When I was in the hospital, she came at night. At home we all wear boots with steel in the soles, so you hear us coming three rooms off. She’d leave hers in the corridor so the steel wouldn’t hurt my ears. Nobody had ever seen her take them off.
    [=CAV-0128] Caviar is quiet for a while.
    [CAV-0129] caviar: She does that here. When she thinks I’m asleep. I hear her come in in her socks.
  [=CAV-0131] CHOICE: Tell her König was taller than the instructors at eleven.
    ⟨bond Caviar +2⟩
    [CAV-0132] caviar: That’s a height! Tell me a story! Did she cry? Did she have a teddy?
    [CAV-0132b] player: …She had a chess clock. She timed her own breakfast with it.
    [NEW] caviar: That’s the saddest thing I’ve ever heard! I’m going to be so nice to her tomorrow.
  [=CAV-0133] CHOICE: “I don’t want to talk about König.”
    [=CAV-0134] caviar: Oh! Of course. Sorry.
    [=CAV-0134b] She tells you about the chickens instead, at speed.

## luft.caviar.inv.timtam · TIM TAMS
⟨plays: when you accept Caviar's invitation for a snack. Once. stress −3.⟩

[=CAV-0142] TITLE: TIM TAMS
[=CAV-0142b] SUB: Caviar’s room
[CAV-0144] Caviar’s mum sent Tim Tams, and Caviar has the packet and two mugs of Milo ready on her desk.
[NEW] ~ Tim Tams are Australian chocolate biscuits. Milo is a chocolate malt drink.
[CAV-0145] caviar: You bite off both ends. Then you use it as a straw and suck the Milo up through it. Then you have to eat it really fast, or–
[CAV-0146] It collapses all over your chin. Caviar laughs so hard she snorts, then apologizes for snorting.
[NEW] player: It’s up my nose, dude.
[NEW] caviar: Do another one! I’m getting Khan!

## luft.caviar.inv.phone · VICTORIA, AGAIN
⟨plays: when you accept Caviar's invitation to the lobby payphone, through 2004. Once.⟩

[=CAV-0152] TITLE: VICTORIA, AGAIN
[=CAV-0152b] SUB: The lobby payphone
[CAV-0154] Caviar puts a phone card in the lobby payphone, dials home, and hands you the receiver before you can back out.
[=CAV-0155] It’s her dad this time. He wants to know how Japanese turf compares, and he listens to the whole answer.
[CAV-0156] Then he asks whether your family gets to watch you race.
[=CAV-0157] PROMPT: He waits for an answer.
  [CAV-0158] CHOICE: Tell him your grandparents are in Ibaraki, and they don’t really watch.
    ⟨self-worth +1, bond Caviar +2⟩
    [=CAV-0159] The line goes quiet for a second.
    [CAV-0159b] “Well,” he says. “We will, then. Cav can tell us which one’s you.”
  [=CAV-0160] CHOICE: Hand the phone back.
    [=CAV-0161] Caviar takes it and talks for both of you.
[CAV-0163] caviar: He does that! He adopts people, and he means it. He gets it from his mum. Anyone who knocks on her door gets coffee.

## luft.caviar.inv.hide · BETWEEN THE BEDS
⟨plays: when you accept Caviar's invitation to sit in your room (she sends it when her stress is 30+), during the Program. Can repeat, at most once every 12 turns. Caviar's stress −15.⟩

[=CAV-0168] TITLE: BETWEEN THE BEDS
[=CAV-0168b] SUB: Room 214
[=CAV-0170] Caviar sits on the floor of Room 214 between the beds, where nobody can see her from the window.
⟨if: you've met Khan · Khan–Caviar +3⟩
  [CAV-0172] khan: A refugee! Welcome, my trembling little marsupial! The goddesses hide anyone who asks, and nobody alive asks more politely than you! Whoever comes to this door after you, I’ll break their fingers in it and give the blood to the goddesses.
  [CAV-0173] Khan says it at about half her usual volume, and she means all of it. Caviar goes pale.
[=CAV-0176] caviar: Thank you. Sorry. I’ll be quiet.
[NEW] player: You’re on my sock.
[NEW] caviar: I know. I’m not moving, though.
[CAV-0177] Down the corridor a reporter who got past the front desk goes from door to door, asking for her. Nobody answers.

## luft.caviar.inv.dinner · THE CORNER TABLE
⟨plays: when you accept Caviar's dinner invitation, during the Program, once you've met Man O' War. Once.⟩

[=CAV-0183] TITLE: THE CORNER TABLE
[=CAV-0183b] SUB: The cafeteria
[=CAV-0185] You eat with Caviar at the corner table. Halfway through, Man O’ War spots you.
[CAV-0186] manowar: CAVIAR! Miss Unbeaten herself! Get over here, and bring Bavaria!
⟨if: hyperacusis⟩
  [=CAV-0187] !! Man O’ War shouts from halfway across the cafeteria.
[CAV-0188] The whole cafeteria turns around. Caviar sinks behind her tray until only her ears show.
[=CAV-0189] PROMPT: What do you do?
  [=CAV-0190] CHOICE: Go over, and take Caviar with you.
    ⟨Caviar–Man O' War +4, bond Man O' War +2, Caviar's stress +5⟩
    [CAV-0191] manowar: So what’s it like, never losing? Literally never? It’s gotta be sick.
    [NEW] caviar: It isn’t anything. You run, and then people want things off you. Can I finish my curry?
    [NEW] Man O’ War decides it’s a bit, and loves it.
  [=CAV-0192] CHOICE: Wave, and stay where you are.
    ⟨bond Caviar +2⟩
    [=CAV-0193] Man O’ War shrugs and finds somebody else to shout at. Caviar breathes out.
    [NEW] caviar: I like her! I just like her better from over here.
  [=CAV-0194] CHOICE: “She’s eating, Man O’ War.”
    ⟨bond Caviar +3, rivalry Man O' War +2⟩
    [CAV-0195] manowar: Ooh, okay, bodyguard! Who the hell made you her mom?
    [CAV-0195b] Caviar stares at you with her mouth open.
    [NEW] caviar: (whispering) Nobody says that to Man O’ War!

## luft.caviar.inv.stars · THE WRONG SKY
⟨plays: when you accept Caviar's invitation to the roof, with her bond 30+, through 2004. Once.⟩

[=CAV-0201] TITLE: THE WRONG SKY
[=CAV-0201b] SUB: The dorm roof
[CAV-0203] Caviar wants to look at the stars. She’s brought a blanket up to the roof of Dormitory B.
[=CAV-0204] caviar: The Southern Cross is down there, under the horizon. You can’t see it from Japan.
[NEW] ~ The Southern Cross is the constellation on Australia’s flag.
[=CAV-0205] She points at the roof tiles, roughly toward Australia.
[NEW] player: That’s the roof, dude.
[CAV-0206] caviar: I know! Mum and Dad can see it right now. Probably. If it’s clear.
[=CAV-0207] PROMPT: She keeps pointing.
  [=CAV-0208] CHOICE: Point at the roof too.
    ⟨bond Caviar +3⟩
    [CAV-0209] The two of you sit pointing at the tiles until your arms ache, and you can tell from her face it’s the nicest thing anyone’s done for her in Japan.
  [=CAV-0210] CHOICE: Ask what it looks like.
    ⟨bond Caviar +2, stress −2⟩
    [CAV-0211] caviar: Four big stars and a little one. It’s a bit crooked. Give me your hand.
    [CAV-0211b] She draws it on your palm with one finger, then forgets where the little star goes and has to start again.

## luft.caviar.beaten · BEATEN
⟨plays: the turn after Caviar loses a race for the first time in her life, if her bond is 20+, during the Program (her crisis). If it isn't, she mails you instead (see crises, below). Caviar's stress −20.⟩

[=CAV-0221] TITLE: BEATEN
[=CAV-0221b] SUB: Room 214
⟨if: the code knows the race⟩
  [CAV-0225] Caviar finished ${nth(r.place)} in the ${r.race}. It’s the first race she’s ever lost, anywhere.
⟨else⟩
  [CAV-0225b] Caviar lost at the weekend. It’s the first race she’s ever lost, anywhere.
[CAV-0227] The papers call it a shock. That night she knocks on your door, and she’s smiling.
[=CAV-0228] caviar: Is it awful that I’m a bit relieved? Don’t answer. It’s awful.
[CAV-0229] caviar: Nobody was waiting by the gate after. Nobody! I walked straight to the bus and ate a curry bun at the back, and nobody looked at me once. I haven’t done that since I was twelve!
[=CAV-0230] PROMPT: She’s waiting to be told off.
  [=CAV-0231] CHOICE: Tell her it isn’t awful.
    ⟨kind reply · bond Caviar +3⟩
    [NEW] player: It’s not awful. You lost a race. You didn’t run anybody over.
    [=CAV-0232] caviar: Okay. Okay. Thank you.
    [=CAV-0232b] She phones home straight afterwards and tells them before the papers can.
  [=CAV-0233] CHOICE: Ask if she lost on purpose.
    [=CAV-0234] caviar: No! No.
    [=CAV-0234b] caviar: ...I don’t think so.
    [NEW] caviar: I ran as hard as I could. I just didn’t mind, after. Is that the same thing?

## luft.caviar.fame · DIAL TONE
⟨plays: two turns after Caviar wins a G1 or G2 during the Program, if her bond is 30+ (her crisis). If it isn't, SECONDHAND plays instead.⟩

[=CAV-0243] TITLE: DIAL TONE
[=CAV-0243b] SUB: The lobby, 23:00
[CAV-0247] Caviar won the ${r ? r.race : 'race'} on Sunday. By Tuesday her face is on a poster in Fuchū station, three meters high.
[=CAV-0249] There are reporters in the lobby. Someone has started a fan club, and it has its own fax number.
⟨if: deaf (Silence)⟩
  [=CAV-0252] At eleven Khan shakes you awake and drags you to the top of the stairs. Down in the lobby the light is on in the phone booth, and someone is crouched inside it.
⟨else⟩
  [=CAV-0254] At eleven at night you hear a dial tone.
  [CAV-0255] It’s a floor down and faint, and it doesn’t stop, because nobody’s dialing, and once you’ve heard it you can’t stop hearing it.
[=CAV-0257] You find her in the lobby phone booth with the door shut. She’s crouched below the glass with the receiver against her ear.
[=CAV-0258] caviar: (through the glass) Sorry. I’m not calling anyone. It’s the only door downstairs that shuts.
[CAV-0259] caviar: They know my face now. A man on the train knew my name. He wanted to shake my hand, and I let him, and I didn’t want to, and I said thank you! Why did I say thank you?
[NEW] caviar: Are you in your socks? The floor’s freezing!
[NEW] player: I’m fine. Keep going.
[NEW] caviar: There’s a girl with a camera out front every morning. She’s really nice. I hate her.
⟨if: König's bond 50+, or your truce with her⟩
  [CAV-0261] Across the lobby König has planted herself in the front doorway with her arms folded. Nobody comes through it.
[=CAV-0263] PROMPT: What do you do?
  [=CAV-0264] CHOICE: Sit on the floor outside the booth and wait.
    ⟨kind reply · bond Caviar +4⟩
    [CAV-0266] You sit with your back against the glass. It’s twenty minutes, maybe more, before the door opens a crack.
    [=CAV-0267] caviar: You can come in. It’s a bit small.
    [=CAV-0268] It is. You fit, just.
  [=CAV-0270] CHOICE: Squeeze in, put your phone card in the slot and dial Victoria for her.
    ⟨you have a phone card · bond Caviar +6⟩
    [=CAV-0272] She says the number from memory, crying.
    [=CAV-0273] It’s past midnight in Victoria, and her mum picks up on the second ring.
    [=CAV-0274] You wait outside while they talk. Thirty-one minutes.
  [=CAV-0276] CHOICE: Tell her she could lose one. On purpose.
    ⟨Caviar's stress −5⟩
    [=CAV-0278] caviar: I couldn’t.
    [=CAV-0279] player: You could. Nobody puts the girl who came fifth on a poster.
    [=CAV-0280] She actually thinks about it.
    [CAV-0281] caviar: No. Mum would know. And the girl who won would find out I let her. I’d never do that to somebody!
[=CAV-0284] caviar: You go out there every week, with your ears and everything. How do you do it?
[=CAV-0285] PROMPT: She really wants to know.
  [=CAV-0286] CHOICE: Tell her the truth: you’re scared every time.
  [=CAV-0286b] LOCK: She needs you to be fine. So be fine.
    ⟨self-worth 35+ · bond Caviar +4, self-worth +2⟩
    [CAV-0288] player: I’m scared every time. The gate and the horn and all of it. Sometimes I throw up first. I go anyway.
    [=CAV-0289] caviar: Every time?
    [=CAV-0290] player: Every single time.
    [=CAV-0291] She wipes her face on her sleeve and nods.
  [=CAV-0293] CHOICE: “I drink.”
    ⟨alcohol 40+ · Caviar's suspicion +2, self-worth −1⟩
    [=CAV-0294] It’s out before you can stop it.
    [CAV-0294b] Caviar looks at you through the glass and doesn’t say anything at all, and you watch it scare her worse than the man on the train did.
  [=CAV-0295] CHOICE: “You get used to it.”
    [=CAV-0296] caviar: Okay.
    [=CAV-0296b] She doesn’t believe you, but she takes it.
[CAV-0299] She goes back upstairs at one, when the lobby’s empty. At the foot of the stairs she turns around.
[=CAV-0300] caviar: Thank you. Sorry. Thank you.
⟨Caviar's stress −25, sets caviarFameHelped⟩

## luft.caviar.fame.missed · SECONDHAND
⟨plays: instead of DIAL TONE, when Caviar's bond was under 30. stress +4, self-worth −1, sets caviarFameMissed.⟩

[=CAV-0306] TITLE: SECONDHAND
[=CAV-0306b] SUB: Breakfast, two weeks late
[=CAV-0308] You hear about it at breakfast, from Khan, two weeks after the rest of the dorm.
[NEW] player: Wait, what?
[CAV-0309] khan: You didn’t hear? Goddesses! The night after her win, our timid little wallaby shut herself in the lobby phone booth and held the receiver for hours! She didn’t dial a single soul. I’ve asked the goddesses to rot the eyes of every photographer in Fuchū.
[CAV-0310] khan: And your sister sat on the floor outside it until four. Not one word, all night! What a stubborn, silent creature!
⟨if: deaf (Silence)⟩
  [=CAV-0312] You were upstairs, asleep. You wouldn’t have heard a thing.
⟨else⟩
  [CAV-0313] You were upstairs. If you’d been listening, you’d have heard the dial tone, and you feel sick that you didn’t.
[=CAV-0314] Caviar passes your table with her tray and gives you a little wave.
[CAV-0315] caviar: Morning! I’m fine! Really. Sorry.

## luft.caviar.drink · WHAT SHE WROTE DOWN
⟨plays: at the start of a turn, once Caviar's suspicion reaches 2, during the Program. Once.⟩

[=CAV-0324] TITLE: WHAT SHE WROTE DOWN
[=CAV-0324b] SUB: Room 214 · late
[CAV-0326] A knock so soft you nearly miss it. Caviar, in pajamas, holding a bottle of water and an index card.
[=CAV-0327] caviar: Can I come in? I wrote it down. So I wouldn’t chicken out.
[CAV-0328] She reads it off the card. Her voice shakes on every line, but she gets to the end.
[CAV-0329] caviar: “I’ve seen you at the machine behind Dorm B. More than once. You smell like it in the mornings, and you think nobody notices. I notice. I’m not telling you off. I’m scared.”
[=CAV-0330] caviar: That’s all it says. I didn’t know how to finish it.
[=CAV-0331] PROMPT: She’s holding the card in both hands.
  [=CAV-0332] CHOICE: Tell her the truth. It makes the noise stop.
    ⟨bond Caviar +6, self-worth +1, stress −2 · sets caviarKnows⟩
    [CAV-0334] player: It makes it quiet. Everything’s so loud, all the time. Two cans and it all goes soft, like somebody threw a blanket over the whole world. That’s all it does.
    [=CAV-0335] Caviar sits down on the edge of Khan’s bed.
    [=CAV-0336] caviar: Okay.
    [=CAV-0337] caviar: I won’t tell anyone. But I’m going to keep asking. Sorry. I am.
  [=CAV-0339] CHOICE: Lie. It was one can, once, after a race.
    ⟨only if you've never lied to her · Caviar's suspicion −2, self-worth −2, bond +1⟩
    [=CAV-0341] player: One can. After the race. Once.
    [=CAV-0342] The relief goes all the way across her face.
    [CAV-0343] caviar: Oh, thank the goddesses! I’m so stupid. Sorry for asking.
    [CAV-0344] She apologizes three more times on the way out. You lie awake until four, hating yourself.
  [=CAV-0346] CHOICE: “It’s none of your business, Caviar.”
    ⟨bond Caviar −6, stress +4, Caviar's stress +10⟩
    [CAV-0348] She flinches.
    [=CAV-0349] caviar: You’re right. Sorry.
    [NEW] caviar: I’m still scared, though. You can’t make me stop.
    [CAV-0350] In the morning the bottle of water is on the floor outside your door, and you feel awful.

## luft.caviar.drink2 · THE RECYCLING
⟨plays: at the start of a turn, if you lied to her in WHAT SHE WROTE DOWN and her suspicion is back to 2+, during the Program. Once.⟩

[=CAV-0358] TITLE: THE RECYCLING
[=CAV-0358b] SUB: Room 214
[=CAV-0360] Caviar doesn’t knock this time. She’s just there when you open the door.
[=CAV-0361] caviar: You said it was one.
[CAV-0362] caviar: I do the recycling for our floor. I always have. Khan doesn’t drink. König doesn’t drink. I counted.
[=CAV-0363] caviar: I’m not cross. I just believed you.
[=CAV-0364] PROMPT: She doesn’t look away.
  [=CAV-0365] CHOICE: Lie again.
  [=CAV-0365b] LOCK: She won’t believe it twice. She shouldn’t have the first time.
    ⟨always locked here⟩
  [=CAV-0366] CHOICE: Tell her the truth this time.
    ⟨bond Caviar +4, self-worth +1 · sets caviarKnows⟩
    [CAV-0368] player: …Fuck. Most nights. It makes the noise stop.
    [=CAV-0369] caviar: Okay.
    [CAV-0370] caviar: Thank you for telling me. I mean it. Don’t lie to me again, though. I’ll know.
  [=CAV-0372] CHOICE: Say nothing. Close the door.
    ⟨bond Caviar −8, self-worth −2, stress +5⟩
    [=CAV-0373] You close it gently.
    [=CAV-0373b] Through the door you can hear her standing there. It’s a while before she goes.

## chatter.caviar · idle lines (Socialize and evening visits)
⟨plays: one line, picked at random, when you spend time with Caviar by day or drop by in the evening. Lines with a condition are preferred when they match. Each stands alone.⟩

[CAV-0380] Caviar teaches you Five Hundred, the card game her family plays every Christmas, and lets you win. When you call her on it she apologizes, then wins the next four hands without blinking.
[=CAV-0381] Caviar does her stretches in your room because it’s the quietest one on the floor. “Can I come back tomorrow? You can say no!”
[CAV-0382] Caviar says König tried to teach her chess. “The kings aren’t allowed to stand next to each other. There has to be one square between them, always. Isn’t that sad? Then I asked why the little Umamusume gets to jump over everybody, and she went back to playing against herself.”
[CAV-0383] Caviar takes her tea weak, with three spoons of honey. König watches her make it and looks pained.
[NEW] Caviar shows you her phone card album. She keeps every used card for the picture on it.
[NEW] Caviar sniffs König’s coffee tin and goes quiet. It smells of home, of her dad roasting beans in a pan on Sundays to make buna, coffee the Ethiopian way.
[CAV-0385] Caviar asks you if it’s rude to bring her own Vegemite to the cafeteria, then argues both sides with herself for ten minutes.
⟨hyperacusis⟩
[=CAV-0384] Caviar asks how your ears are today, one to ten, and writes the number in a little notebook she keeps for it.
⟨you won recently⟩
[=CAV-0386] Caviar watched your race on the common-room TV. “I screamed,” she whispers. “Sorry. Khan screamed louder, so nobody heard me.”
⟨you placed in a G1 recently⟩
[CAV-0387] Caviar has your {race} result taped inside her locker door, next to a photo of her parents. She goes red when she sees you see it.
⟨you've won a G1⟩
[=CAV-0388] Caviar asks what it’s like when they put your face in the paper. Before you can answer: “Never mind. Don’t tell me.”
⟨you finished 4th or worse recently⟩
[=CAV-0389] Caviar doesn’t mention the race. She gives you half her lunch and talks about chickens until you laugh.
⟨Caviar won at the weekend⟩
[=CAV-0390] Caviar won at the weekend. She spent most of Sunday hiding from the phone in the laundry room.
⟨Caviar lost at the weekend⟩
[=CAV-0391] Caviar lost at the weekend. She seems relieved, then guilty about it, and goes to phone home.
⟨König won a G1 this turn⟩
[=CAV-0392] Caviar says König came back from her G1 and went straight to bed with the trophy on the floor. “I put it on her desk. She moved it back.”
⟨stress Strained or worse⟩
[=CAV-0393] Caviar sits with you and doesn’t ask anything. After a while she leans on your shoulder and pretends it’s an accident.
⟨hungover⟩
[=CAV-0394] Caviar sniffs, once, and pretends she didn’t. She talks a bit faster after that.
⟨Caviar–König 60+⟩
[=CAV-0395] Caviar says König let her pick the radio station last night. “She hated it. She didn’t turn it off.”
⟨your stepmother has died, through 2004⟩
[CAV-0396] Caviar tells you König has started leaving the light on all night. “I don’t think it’s for me anymore.”
⟨you sat with her in DIAL TONE⟩
[=CAV-0397] Caviar makes her calls home with the booth door open now. When she sees you on the stairs she holds up the receiver so her mum can say hello.
⟨Caviar knows you drink⟩
[CAV-0398] Caviar doesn’t ask about the drinking today. She just looks at your face for a while.
⟨autumn 2004, if she isn't staying with König⟩
[=CAV-0399] Caviar is counting the weeks until she goes home, and she feels terrible about counting.

## castLife.caviar.invites · what Caviar asks you to do tonight
⟨plays: at the start of a turn, when the living cast decides Caviar wants to see you. Accepting plays the matching scene above.⟩

⟨visit⟩
[=CAV-0408] INVITE: A note under your door in tiny round handwriting: “Are you free tonight? It’s fine if you’re not!! Sorry. C.”
⟨snack⟩
[=CAV-0409] INVITE: Your keitai: “Hi it’s Caviar!! Mum sent Tim Tams. Do you want some? Sorry for mailing so late.”
⟨dinner⟩
[=CAV-0410] INVITE: Caviar is hovering outside your door without knocking. When you open it she jumps. “Oh! Hi. Do you want to get dinner? You can say no.”
⟨phone · bond 25+⟩
[CAV-0411] INVITE: Caviar, at your door with two phone cards: “Mum and Dad want to say hi to you again. Only if you want!”
⟨hide · her stress 30+⟩
[=CAV-0412] INVITE: Caviar asks, very quietly, if she can sit in your room tonight. “Ours is fine. I just. Is that weird?”
⟨stars · bond 30+⟩
[=CAV-0413] INVITE: Your keitai: “Are you awake? You can see stars from the roof tonight. Not mine. But stars.”

## castLife.caviar.mail · Caviar’s keitai mail
⟨plays: texts from her keitai that turn up at the start of a turn. Lines under one note are separate messages sent in a row. She apologizes for mailing.⟩
⟨any time⟩
[=CAV-0416] MAIL: Hi! Did you eat today?
[=CAV-0416b] MAIL: Sorry. Just checking!
⟨you're entered in a race⟩
[=CAV-0417] MAIL: Good luck this week!!
[=CAV-0417b] MAIL: Sorry, is that too much? Good luck though.
⟨you won recently⟩
[=CAV-0418] MAIL: YOU WON!!! I watched in the common room!
[CAV-0418b] MAIL: I’m proud of you!
⟨you finished 4th or worse recently⟩
[=CAV-0419] MAIL: I saw the race.
[=CAV-0419b] MAIL: You were really good in the middle bit. Sorry. That’s all I wanted to say.
⟨now and then⟩
[=CAV-0420] MAIL: Mum says hello!
[=CAV-0420b] MAIL: She also says wear a jumper. She means it nicely.
⟨bond 35+, once⟩
[=CAV-0421] MAIL: Your sister left the light on again. Please don’t tell her I told you.
⟨she's suspicious and you're hungover, once⟩
[=CAV-0422] MAIL: I heard you come in really late last night. Our door was open, sorry.
[=CAV-0422b] MAIL: I won’t say anything.
[=CAV-0422c] MAIL: Are you okay?
⟨stress Strained or worse⟩
[=CAV-0423] MAIL: Are you okay? You looked really tired at lunch.
[=CAV-0423b] MAIL: You don’t have to answer! Sorry.
⟨she won at the weekend⟩
[=CAV-0424] MAIL: There’s a reporter in the lobby.
[CAV-0424b] MAIL: Can you please talk to them for me?
⟨January or February⟩
[=CAV-0425] MAIL: It’s snowing here and it’s summer at home.
[CAV-0425b] MAIL: You should visit with me!
⟨König won a G1⟩
[=CAV-0426] MAIL: König won!!
[=CAV-0426b] MAIL: She won’t tell anyone so I’m telling you.
⟨hyperacusis⟩
[=CAV-0427] MAIL: How are your ears today? One to ten.
[=CAV-0427b] MAIL: Dad asked me to ask.
⟨May 2004, if she isn't staying with König, once⟩
[=CAV-0428] MAIL: Seven more months.
[CAV-0428b] MAIL: Then I can visit you!! And. Your sister! Yaaay!
⟨she knows you drink⟩
[=CAV-0429] MAIL: Did you drink today?
[=CAV-0429b] MAIL: You don’t have to answer. I’m just asking like I said I would.

## castLife.caviar.goals · what Caviar’s after this month
⟨plays: shown in the monthly recap and in a peek at what she's up to.⟩
[=CAV-0432] GOAL: Call home every night, race nights too.
[CAV-0433] GOAL: Get through an interview calmly.
[=CAV-0434] GOAL: Keep her face out of the magazines.
[=CAV-0435] GOAL: Find a way to the track that doesn’t go past the reporters.
[=CAV-0436] GOAL: Post Mum a photo where she isn’t hiding behind somebody.
⟨September–October, through 2004⟩
[=CAV-0437] GOAL: Win the Sprinters Stakes without anyone making a fuss.
⟨February–March, 2003–2004⟩
[CAV-0438] GOAL: Win the Takamatsunomiya Kinen, the big spring sprint near Nagoya.
⟨Caviar–König 50+⟩
[=CAV-0439] GOAL: Make König laugh. Once.
⟨Khan–Caviar 20+⟩
[=CAV-0440] GOAL: Learn all the words to one of Khan’s hymns.
⟨October 2004 on, if she isn't staying with König⟩
[=CAV-0441] GOAL: Go home.
⟨2004, if she's staying with König⟩
[=CAV-0442] GOAL: Find out whether Bavaria has chickens.

## castLife.caviar.lines · what Caviar did with her own turn
⟨plays: one-line recaps of the living cast's turns. {a} is Caviar, {b} is whoever she spent it with.⟩

### with König
[=CAV-0447] {a} and {b} ate dinner in their room. {a} did the talking, and {b} let her.
[=CAV-0448] {a} talked {b} into watching a film. {b} watched all two hours of it standing up with her arms folded.
[=CAV-0449] {a} fell asleep at her desk. {b} put a blanket over her and turned the lamp down. Not off.
### with Flora
[=CAV-0452] {a} helped {b} repot the moonflowers and got soil on everything.
[CAV-0453] {b} made {a} a perfume that smells of eucalyptus. {a} cried a bit, and apologized for crying.
### with Khan
[=CAV-0456] {b} taught {a} a hymn. {a} hums it on the stairs now.
[=CAV-0457] {b} blessed {a}’s racing shoes at full volume. {a} thanked her at a much lower one.
### with Man O’ War
[CAV-0460] {b} dragged {a} to the middle table. {a} lasted ten minutes before she went and hid in the bathroom.
[=CAV-0461] {b} tried to give {a} a makeover. {a} came back wearing a cap.
### with Flight
[=CAV-0463] {a} held a ladder for {b} for an hour and never once asked what it was for.
### with anyone else
[CAV-0464] {a} spent an evening with {b} and apologized for nothing at least four times.
### training
[CAV-0467] {a} ran sprints in the rain, then apologized to the groundskeeper for the mud.
[=CAV-0468] {a} trained at six in the morning, before the photographers are up.
### resting
[=CAV-0470] {a} spent most of the night on the lobby payphone to Victoria.
[=CAV-0470b] {a} slept in, and felt guilty about it all day.
### out
[CAV-0472] {a} went into town in a cap and sunglasses and got recognized anyway.
[=CAV-0473] {a} went to the post office with a parcel for home. Choosing the stamps took her an hour.

## giftLines.caviar · when you give Caviar something
⟨plays: one line when you give her a gift, by how much she likes it, or one of the item lines.⟩

⟨she loves it⟩
[=CAV-0480] Caviar goes very quiet, then very pink. “You didn’t have to.”
⟨she likes it⟩
[=CAV-0481] Caviar says thank you three times, and once more at the door.
⟨she doesn't care either way⟩
[=CAV-0482] Caviar thanks you very politely, and then asks, also very politely, what it’s for.
⟨she dislikes it⟩
[=CAV-0483] Caviar smiles very hard. “Thank you!”
⟨you've given her this before⟩
[=CAV-0484] “Oh! Another one!” Caviar is delighted all over again.
⟨a phone card (one of three)⟩
[=CAV-0487] Caviar holds the phone card in both hands. “That’s fifty minutes. That’s Mum and Dad on Sunday.” She hugs you before she remembers she’s shy.
[CAV-0488] Caviar turns the phone card over to see the picture, a red bridge in the snow. “That’s going in the album! Sorry. Thank you. Is it rude if I go and call them right now? I’m going right now.”
[=CAV-0489] That night you hear her laughing at the lobby payphone downstairs. It goes on for most of the fifty minutes.
⟨chocolate⟩
[=CAV-0491] Caviar eats one and makes you have two. “Dad would love these. Is it okay if I post him one?”
⟨mandarins⟩
[=CAV-0492] Caviar peels a mandarin and passes you the segments one at a time while she talks.
⟨flowers⟩
[=CAV-0493] Caviar puts the flowers in a jam jar on the windowsill and takes a photo of them for her mum.
⟨tea⟩
[=CAV-0494] Caviar reads the tin twice. “Is it strong? I’ll have it with honey. Lots of honey. Thank you!”
⟨incense⟩
[=CAV-0495] Caviar sniffs the packet. “Khan’s room smells like this.” She seems to mean it kindly.
⟨machine parts⟩
[CAV-0496] Caviar turns the little servo motor over and over. “Should I give it to Flight for you? She’ll pretend she doesn’t want it.”
⟨seeds⟩
[=CAV-0497] “Mum grows tomatoes,” Caviar says, and puts the seeds in an envelope to post home.
⟨the newest gadget⟩
[=CAV-0498] Caviar says it’s lovely and asks you to show her how it works. Twice.

## crises · Caviar's two bad turns
⟨her first loss: if her bond is under 20, she mails you this instead of BEATEN. Three messages.⟩
[=CAV-0510] MAIL: I lost!
[=CAV-0510b] MAIL: Sorry. I don’t know why I’m telling you that.
[=CAV-0510c] MAIL: I feel sort of light?
⟨her fame: the race grades that set it off (data, not shown to the player)⟩
[=CAV-0516] G1
[=CAV-0516b] G2

## voice · the inner voice after Caviar speaks
⟨plays: the inner voice (???) cutting in after one of Caviar's lines in a story scene.⟩

[=CAV-0523] LINE: She’d be this nice to a lamppost.
[=CAV-0524] LINE: She talks to her parents every night. Nobody will even tell you where your mother is.
⟨alcohol 40+⟩
[=CAV-0525] LINE: Give it a month. She’ll work out what you are.
