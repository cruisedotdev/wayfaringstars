# CST · js/content/cast.js · Cast: names, bios, fixed world results, idle chatter

## Notes for the author
- Every name and short name is kept, including "The Director" and "Trainer Hisame" (CONTINUITY section 0). The racing data (aptitude letters, circuit codes) is kept as is.
- Where the bios show: the BONDS screen shows the whole bio on hover; Socialize shows the first ~110 characters; the evening "See someone" list shows only the **first sentence** (ui/life.js splits on ". "). So every rewritten bio opens with a sentence that works alone, and none has an abbreviation with ". " in its first sentence.
- Bios are in the lore register with the odd chatty aside (study section 3, D). They now say the things the scenes rely on: Lüft was struck from the register after the stairs; König is 186 cm, a front-runner, chess and coffee; Spießkönig is "Eureka's stepmother, and mother to both of them by oath" (CONTINUITY ruling); Linder was seventeen when the sisters learned to walk.
- "Placeholder name." is gone from the Director's and Hisame's bios (it was dev text the player could read in BONDS). The names stay as they are.
- New small facts, yours to keep or cut: Caviar sleeps with a lamp on (from "afraid of the dark", story.js:841); Flight's room has "a wing on the bed and three more under it"; Man O' War's new crêpe stand is in Harajuku (the sweep moved it from Fuchū station to match MOW-0489).
- Fixed world result for the 2005 King George: "first meeting in Europe" is now "first meeting on European turf" (CONTINUITY ruling: they raced each other in Japan first).
- CHATTER (idle Socialize lines): the counted gags are gone ("four words in an hour, and two of them…", "three numbers"). Each line now says what's actually happening and, where it fits, how Lüft feels about it. Khan's 5 a.m. drum is tapped soft for your ears (she never hurts them on purpose). The shamisen gets a gloss and an ear reaction. "Round" is "around".

### Fix pass
- Bios lost their figures: Man O' War's “royal court with worse manners”, Linder's “face of a bank that's closed for the weekend”, König “dares you to take it off her”, Khan's “volume that could crack the windows”, Caviar “says sorry to doors”, your grandmother “says she loves you in rice”.
- Khan's bio now has Eejee talking to her every day, from your edits, and ends “Doesn't care if she wins. She'd rather annoy you until you do.”
- Chatter premises replaced: Khan reading scripture through a rolled-up magazine is now Khan reciting it quietly on a lap with you, and the chicken photos come from Caviar's mum. Man O' War drops the shamisen to learn Korean (your lore) instead of fencing, which Gentildonna already took up in the news.
- Spießkönig's bio: “Strict but kind. She'll tell you she's proud of you and send you out for another lap.”

### Round three
- Caviar's bio now says she grew up on a farm in Victoria, with Filipino family on her mum's side and Ethiopian on her dad's.
- Khan's bio: she's a zealot "who would bleed for them, or for you, and says so." Her scripture lap is now her telling you what happens to heathens after they die.
- Man O' War's lock reason now says what unlocks her: "She dropped you. Win a graded race." In manowar.js, a graded win brings her back (a G1 in person, any graded win by mail).

## The player
⟨Name and bio. Shown in BONDS and the save screens.⟩
[=CST-0018] NAME: Eureka Lüft
[=CST-0018b] SHORT: LÜFT
[CST-0019] BIO: Once the Duchess of Königsstätten Bayern, until the stairs. Since then, an exile, struck from the house register and shipped off to Japan, where she is Seat 7 of the Star Exchange Program and the half-sister nobody in Bavaria is allowed to mention.

## The exchange cohort and Tracen's own
⟨Bios: full text on hover in BONDS, first ~110 characters in Socialize, first sentence only in the evening list. Aptitude letters and circuit codes are race data.⟩
[=CST-0024] NAME: Zugzwang König
[=CST-0024b] SHORT: KÖNIG
[CST-0025] BIO: Heiress of Königsstätten Bayern, later its Head of Estate. At 186 centimeters she’s the tallest runner in any field, steel-soled boots and all. She takes the lead out of the gate and keeps it. Chess, coffee she roasts herself, a fan on all night, and not one word, ever, about how she feels.
[=CST-0031] TURF: A
[=CST-0031b] DIRT: C
[=CST-0031c] SPRINT: D
[=CST-0031d] MILE: B
[=CST-0031e] MEDIUM: A
[=CST-0031f] LONG: A
[=CST-0033] JP
[=CST-0033b] JP
[=CST-0033c] JP
[=CST-0033d] DEFAULT: EU
[=CST-0044] NAME: Agnes Khan
[=CST-0044b] SHORT: KHAN
[CST-0045] BIO: Your roommate, and the loudest girl in Dormitory B. Agnes blood, raised in Mongolia by her grandmother, and a zealot of the three goddesses who would bleed for them, or for you, and says so. Eejee, a spirit only she can feel, talks to her every day, and she answers out loud. Has an adjective for everything and uses all of them on you. Doesn’t care if she wins. She’d rather annoy you until you do.
[=CST-0049] TURF: A
[=CST-0049b] DIRT: D
[=CST-0049c] SPRINT: C
[=CST-0049d] MILE: A
[=CST-0049e] MEDIUM: A
[=CST-0049f] LONG: B
[=CST-0051] DEFAULT: JP
[=CST-0061] NAME: Black Caviar
[=CST-0061b] SHORT: CAVIAR
[CST-0062] BIO: König’s roommate, from Hunter Victorium in Australia. Unbeaten, shy, friendly to everyone, and sorry for everything. Grew up on a farm in Victoria, with Filipino family on her mum’s side and Ethiopian on her dad’s. Calls her parents at nine every night without fail. Being famous frightens her worse than the dark does, and she sleeps with a lamp on.
[=CST-0066] TURF: A
[=CST-0066b] DIRT: C
[=CST-0066c] SPRINT: S
[=CST-0066d] MILE: B
[=CST-0066e] MEDIUM: E
[=CST-0066f] LONG: G
[=CST-0068] JP
[=CST-0068b] JP
[=CST-0068c] JP
[=CST-0068d] DEFAULT: OC
[=CST-0079] NAME: Man O’ War
[=CST-0079b] SHORT: MAN O’ WAR
[CST-0080] BIO: Three American G1s, and the biggest mouth at Tracen. Riddle’s Faraway sent her, and she runs the middle table of the cafeteria. Picks up new hobbies and new people every week, and drops both the second they get boring.
[CST-0081] REASON: She dropped you. Win a graded race.
[=CST-0086] TURF: B
[=CST-0086b] DIRT: A
[=CST-0086c] SPRINT: C
[=CST-0086d] MILE: A
[=CST-0086e] MEDIUM: A
[=CST-0086f] LONG: C
[=CST-0088] JP
[=CST-0088b] JP
[=CST-0088c] JP
[=CST-0088d] DEFAULT: US
[=CST-0098] NAME: Agnes Flight
[=CST-0098b] SHORT: FLIGHT
[CST-0099] BIO: Agnes blood, and the inventor of the family. Half her dorm room is an aircraft workshop. Tells you she’s the smartest person in the room, then spends a week scared she’s pushed you away.
[=CST-0103] TURF: A
[=CST-0103b] DIRT: E
[=CST-0103c] SPRINT: E
[=CST-0103d] MILE: C
[=CST-0103e] MEDIUM: A
[=CST-0103f] LONG: A
[=CST-0105] DEFAULT: JP
[=CST-0114] NAME: Agnes Flora
[=CST-0114b] SHORT: FLORA
[CST-0115] BIO: The eldest Agnes at Tracen, and everybody’s big sister whether they asked for one or not. Keeps the greenhouse behind Dormitory B, up at three in the morning with the moonflowers, and blends perfumes in little brown bottles. Every birthday in the dorm gets one of her bouquets. Even Khan lowers her voice for her.
[=CST-0119] TURF: A
[=CST-0119b] DIRT: D
[=CST-0119c] SPRINT: C
[=CST-0119d] MILE: A
[=CST-0119e] MEDIUM: A
[=CST-0119f] LONG: C
[=CST-0121] DEFAULT: JP
[=CST-0132] NAME: Venus Paques
[=CST-0132b] SHORT: VENUS
[CST-0133] BIO: Royal Stables of Versailles, and the happiest runner in Europe. Has won most of the continent’s big races and still runs over to thank the starter after every single one, beaming. She can go stride for stride with König, which almost nobody alive can, and has asked her more than once to take her on as a student. Her joy is exactly why König can’t stand her.
[=CST-0138] TURF: A
[=CST-0138b] DIRT: D
[=CST-0138c] SPRINT: E
[=CST-0138d] MILE: B
[=CST-0138e] MEDIUM: A
[=CST-0138f] LONG: A
[=CST-0140] DEFAULT: EU
[=CST-0151] NAME: T.M. Opera O
[=CST-0151b] SHORT: OPERA O
[CST-0152] BIO: The Late Era, still racing, but only about once a year now. Her private academy has yet to debut a single runner.
[=CST-0157] TURF: A
[=CST-0157b] DIRT: E
[=CST-0157c] SPRINT: E
[=CST-0157d] MILE: C
[=CST-0157e] MEDIUM: A
[=CST-0157f] LONG: A
[=CST-0159] DEFAULT: JP
[=CST-0165] NAME: Kentu Khrome
[=CST-0165b] SHORT: KHROME
[CST-0166] BIO: Claiborne Farm’s exchange student, sent over by the great American house. Happiest on dirt.
[=CST-0170] TURF: B
[=CST-0170b] DIRT: A
[=CST-0170c] SPRINT: D
[=CST-0170d] MILE: A
[=CST-0170e] MEDIUM: A
[=CST-0170f] LONG: C
[=CST-0172] JP
[=CST-0172b] JP
[=CST-0172c] JP
[=CST-0172d] DEFAULT: US
[=CST-0177] NAME: Strike Providence
[=CST-0177b] SHORT: PROVIDENCE
[CST-0178] BIO: Godolphin’s exchange student, from England, in the house’s royal blue.
[=CST-0183] TURF: A
[=CST-0183b] DIRT: D
[=CST-0183c] SPRINT: B
[=CST-0183d] MILE: A
[=CST-0183e] MEDIUM: B
[=CST-0183f] LONG: D
[=CST-0185] JP
[=CST-0185b] JP
[=CST-0185c] JP
[=CST-0185d] DEFAULT: EU

## Königsstätten and Bavaria
[=CST-0192] NAME: Spießkönig
[=CST-0192b] SHORT: SPIEßKÖNIG
[CST-0193] BIO: Head of Estate of Königsstätten Bayern. Zugzwang’s mother by blood, Eureka’s stepmother, and mother to both of them by oath. Strict but kind. She’ll tell you she’s proud of you and send you out for another lap.
[=CST-0196] NAME: Zwischenzug König
[=CST-0196b] SHORT: ZWISCHENZUG
[CST-0197] BIO: Former Head of Estate, now headmistress of the Königsstätten Bayern Institute for Raceumas (KBIR), the house’s own school, which everybody just calls the Institute. Spießkönig’s mother, and still a knight on the house list.
[=CST-0199] NAME: Leon Weber
[=CST-0199b] SHORT: WEBER
[=CST-0199c] BIO: Spießkönig’s husband. Father of two daughters, only one of them by his wife.
[=CST-0201] NAME: Moka Linder
[=CST-0201b] SHORT: LINDER
[CST-0202] BIO: Of the Linder training house at the Akademi in Bavaria, and König’s trainer for the Star Exchange. He was seventeen when the two sisters learned to walk. On duty his face shows nothing. He kept his mouth shut when the house sent you away, and he’s felt he owes you ever since. Being seen with you could cost him his post.

## Tracen
[=CST-0206] NAME: The Director
[=CST-0206b] SHORT: DIRECTOR
[CST-0206c] BIO: Director of Tracen Academy. A small woman in a long coat who says “Aha!” a lot, calls you “dearie”, and is a good deal sharper than she lets on.
[=CST-0207] NAME: Trainer Hisame
[=CST-0207b] SHORT: HISAME
[CST-0207c] BIO: Your WS Program trainer. Dry, tired, and never without the stopwatch on its string and the clipboard under her arm. Calls you “kid”.

## Ibaraki
[=CST-0210] NAME: Grandmother
[=CST-0210b] SHORT: OBAA-SAN
[CST-0210c] BIO: Your mother’s mother. Lives in a wooden house two streets from the sea in Ibaraki. She shows she loves you with rice and chores, never in words.
[=CST-0211] NAME: Grandfather
[=CST-0211b] SHORT: OJII-SAN
[CST-0211c] BIO: Your mother’s father. Answers the phone with “Yes” and hands it straight to your grandmother.
[=CST-0214] NAME: ???
[=CST-0214b] SHORT: ???

## Generic voices
⟨Speaker names for one-off lines in scenes.⟩
[=CST-0215] NAME: A squire
[=CST-0215b] SHORT: SQUIRE
[=CST-0216] NAME: Another squire
[=CST-0216b] SHORT: SQUIRE
[=CST-0217] NAME: Announcer
[=CST-0217b] SHORT: PA
[=CST-0218] NAME: Nurse
[=CST-0218b] SHORT: NURSE
[=CST-0219] NAME: Reporter
[=CST-0219b] SHORT: PRESS
[=CST-0220] NAME: Bartender
[=CST-0220b] SHORT: BARKEEP
[=CST-0221] NAME: Stranger
[=CST-0221b] SHORT: STRANGER
[=CST-0222] NAME: Clerk
[=CST-0222b] SHORT: CLERK
[=CST-0223] NAME: Dr. Ono
[=CST-0223b] SHORT: DR. ONO

## KNIGHTS · Königsstätten knights racing in Europe
⟨World-sim racers with the house traits. Names from the Umapedia knights list.⟩
[=CST-0229] NAME: Fürstin der Klingen
[=CST-0230] NAME: Die Fürstin im Nebel
[=CST-0231] NAME: Dornenfürstin
[=CST-0232] NAME: Nachtkaiserin
[=CST-0233] NAME: Aschenkönigin
[=CST-0234] NAME: Silberfürstin
[=CST-0235] NAME: Rabenherrin
[=CST-0236] NAME: Königin im Endspiel
[=CST-0237] NAME: Hannah Schulz

## WORLD_SCRIPT · fixed world results
⟨Notes on results the world sim fixes when you're not in the race. Shown with the G1 news.⟩
[=CST-0242] NOTE: König’s Japan debut. Man O’ War second, four lengths back.
[=CST-0243] NOTE: Venus Paques by three lengths.
[=CST-0244] NOTE: Venus Paques again.
[CST-0245] NOTE: Venus Paques beats König by a neck, at their first meeting on European turf.
[=CST-0246] NOTE: Zugzwang König beats Venus Paques in the Arc. Half a length.

## CHATTER · idle lines for Socialize
⟨plays: when you Socialize with someone and no social event fires. One line, picked at random.⟩
⟨Khan⟩
[CST-0256] Khan’s morning prayer starts at five, hand drum and all, tapped soft for your ears. You throw a pillow at her anyway. She thanks the goddesses out loud for your “deeply sincere offering” and keeps going.
[CST-0257] Khan runs a lap of the outer track with you and spends the whole way telling you, quietly, for your ears, what happens to heathens after they die. Every detail. You really want to trip her.
[CST-0258] Khan says your stride looks “apologetic, and a little damp.” You run the next lap furious, and she claps the whole way around.
[CST-0259] Khan left a mandarin on your desk with a note: “For the most glorious grump in Dormitory B.” You eat it standing up. It’s sweet of her, really.
⟨König⟩
[CST-0262] Chess with your sister for an hour. She hardly says a word, and the words she does say are all about your posture, exactly like when you were eight in the chess room at the Institute.
[CST-0263] You walk the outer track with König. Everyone coming the other way looks up, and up, and steps off the path for her, and she doesn’t even notice.
⟨Caviar⟩
[CST-0266] Caviar’s mum sent photos of the back garden in Victoria. Caviar shows you all eleven chickens and tells you every one’s name, and which ones don’t get along.
[CST-0267] Caviar asks if you’ve eaten and shoves half her lunch at you before you can answer. Then a first-year comes up for an autograph, and the unbeaten Black Caviar hides behind you until the girl goes away.
⟨Man O' War⟩
[CST-0270] Man O’ War drags you to a new crêpe stand in Harajuku. Halfway through hers she decides the old one was better. “This is shit,” she tells the owner, with her mouth full.
[CST-0271] Man O’ War spends the afternoon learning the shamisen, a three-stringed Japanese lute, and every twang of it goes straight into your back teeth. By dinner she’s given up and wants to learn Korean instead.
⟨Flight⟩
[CST-0274] Flight’s room smells of glue and machine oil, with a wing on the bed and three more under it. Every question you ask is “stupid as hell,” and she answers every one of them for ten minutes.
[CST-0275] Flight’s new glider makes it across the whole quad, and she grabs your arm hard enough to bruise, then tells you it was supposed to do that, obviously. Then, without looking at you, she asks if you’ll be around tomorrow for the next one.
⟨Flora⟩
[CST-0278] Flora hands you a watering can and talks about soil for an hour. She gets so worked up about peat moss that she has to sit down. You honestly don’t mind.
[CST-0279] Flora tucks a sprig of rosemary into your jacket pocket. “For your head, sweetheart.” It smells green and sharp all afternoon, and it does help, a bit.
[=CST-0280] You spend twenty minutes choosing the ribbon for one of Flora’s birthday bouquets. She doesn’t hurry you once.
⟨Linder⟩
[CST-0283] Linder watches you run one lap with his leather folio open and writes your split down without a word. “Better,” he says, and then he leaves before anybody sees him standing with you.
[CST-0284] Linder fixes your arm carriage with two fingers, exactly the way the knights did it in Bavaria when you were small, and checks the door twice while he does it.
⟨Hisame⟩
[CST-0287] Hisame walks the whole course with you, clipboard under her arm, and points out every patch where the turf runs soft.
[=CST-0288] Hisame buys you a canned coffee and says nothing for twenty minutes. It’s the easiest company you’ve had all week.
