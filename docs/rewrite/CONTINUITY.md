# Continuity sheet: Eureka Lüft path

What the game text says as of commit `b2fc978`. Citations are `file:line`. Bare names are in `js/content/paths/eureka_luft/`; `depth/` is its depth folder; `cast.js`, `houses.js`, `config.js` etc. are in `js/content/`. Where files disagree, section 6 has both versions: don't settle it alone.

---

## 0. Rulings for the rewrite

The files disagree in places (section 6). These rulings were made for this rewrite pass so 25 writers settle each clash the same way. The author can overrule any of them; each one is flagged in the script where it changes a line.

- **Spießkönig is Lüft's stepmother.** König's mother, and mother to both girls "by oath". Narration calls her "your stepmother". König calls her "Mother". Lüft calls her "Mother" only to her face, formally. Lüft's birth mother was Japanese, from the Ibaraki coast, and is "your mother". Never call Spießkönig "your mother" in narration.
- **Lüft and König are half-sisters** (same father; Lüft "has his face"). Don't state birth years or exact ages for either. König is one racing class ahead.
- **The oath, in one wording** (from PRO.md; echo it, don't reinvent it): every squire swears it to the Head of Estate, "to keep the house's code and train under her until she releases you." The codex can release a squire from the *house*, but only Spießkönig can release her from the *oath*, and she won't (prologue.js:220).
- **Caviar's mother is "her mum"**, in narration too: it's Caviar's word and Lüft picked it up. Caviar and her parents say "Mum" and "torch"; the narration otherwise stays American ("flashlight"). Only American characters (Man O' War) say "mom" about her.
- **The gate ritual** is "Blink three." / "Aye." / "Set." / the horn. It's written as narration in quotes, since there's no starter speaker id. Lüft loved the sound before the stairs, and after them, hearing "Blink three" alone can lock her up.
- **Zwischenzug:** don't state her birth year or age in any line. Flagged for the author.
- **Institute bells:** two bells, 04:30, everywhere.
- **Lüft's room in Bavaria** is on the second floor. König's is two floors up, on the top floor.
- **`luft.y3.offer` subtitle:** "Early October 2004".
- **Flight** missed Air Shakur's 2000 Triple Crown by "two years", not one.
- **Spelling:** "gray" everywhere (American).
- **Linder** uses no contractions on duty, so story.js:1068 becomes "I am telling you". In private, starstruck, he slips.
- **Akademi and Institute are the same school:** the Königsstätten Akademi, which everyone in the house calls the Institute. Gloss it once per file.
- **Horses are myth in this world** (the author's rule, from *Of Expatriation*). No riders, jockeys, ponies or horseback. Where "rider" means a trainer, write "trainer". Where a line needs an animal, use something else, or make it a joke about the myth.
- **Brecher's blood:** don't give a number of years ("the first in the house's history without Brecher's blood").
- **Venus and König:** 2005 is their first meeting *on European turf*. They've raced each other before, in Japan.
- **Romanization:** macrons in prose for Fuchū, Shō, Yūshun, Tennō, Kantō, Ōkubo, Keiō and Kabukichō. "Tokyo" stays plain for the city. Race names that come from data files (races_real.js) aren't touched.
- **No "Sister Oyuun", no Tracen chapel.** Khan prays on the Dormitory B roof (the padlock's broken) or at her shelf in Room 214. Don't invent named NPCs unless a scene really needs one. If you do, list them in your Notes.
- **Commentators.** The game has none named yet. The rewrite adds **Itsuki-san and Yuki of Japan Racing Live** (the author's own characters) wherever a broadcast speaks. They say "position 3", not "gate 3".
- **The author's rulings, Dec 14, round three (these win over anything older):** "Umamusume" replaces every mention of the word horse: where the world would have a horse it has an Umamusume (the goddess statues are Umamusume, the chess knight is "the little Umamusume", Khan's restaurant has a felt hanging of a white Umamusume, the 2002 zodiac animal is an Umamusume), and the game never says "horse". The house's three teachings are **the Gaze, the Pace and the Form**. The date is "The Yamanote line, all the way round" again. **Caviar** is from Victoria, Australia, with **Filipino heritage on her mum's side and Ethiopian on her dad's** (so Uncle Paolo and the many aunts and uncles are her mum's Filipino family). **Khan is vile:** a zealot who would bleed for someone and says so; gruesome devotion said plainly, still loving. Khan's "Hello! I love you." mail waits until after THREE WORDS. In THE BOX, "Waver" means Lüft says nothing, and Khan answers the silence.
- **The author's DOCX edits, Dec 14 (these win over anything older):** Tracen tracksuits are red, not blue. Lüft's silks are plain white with a **teal** line at the collar. Hisame calls Khan "Khan", never "Agnes". Venus Paques speaks German to Lüft with a thick French accent. Tracen gossip says Linder likes Light Hello, the event coordinator (the author wants a Linder bonding scene about a bar date with her). The Director's assistant is Tazuna. Man O' War is learning Korean. Khan prays with a rosary, and Eejee (a spirit) talks to her in everyday life; her zeal is fierce and strange ("break their bones and bloodlet them for sacrifice"), not cute. Lüft calls König "Koni'" and Caviar "Cavi'". The papers call Lüft the Silent Duchess and the Traitor King. Flight and Flora are full sisters (author, Dec 14). The author deleted the prologue's gloss of "Blink three": the ritual isn't explained. Caviar's family: she has lots of aunts and uncles, and Uncle Paolo bites (the chickens line in STO was changed to this). The house teaches the Gaze, the Pace and the Stride (STO-0133); PRO-0043's choice says "The Form" (open question). The About page names Umamusume as the setting; the author wrote that, so leave it.
- **Hisame and the Director:** keep "Hisame" (speaker `trainer`) and "the Director" (speaker `director`) as written.
- **Room 214's shelf:** Khan's goddess statues are just "the three goddesses", small wooden ones. Never "horse-eared".

---

## 1. Places

**Tracen Academy, Fuchū** (prologue.js:349). The game writes "Fuchu"; the rewrite uses "Fuchū" (section 0). Tokyo Racecourse is a twenty-minute walk away (depth/post.js:138).
- **Dormitory B** is Lüft's (story.js:23). **Room 214** is on the second floor (depth/khan_life.js:963). It has two beds, two desks, one window, and a knocking radiator (story.js:25), plus a ceiling stain and communal showers down the hall (depth/interior.js:35). Khan's shelf over the far bed holds three horse-eared goddess statues, incense, a bowl of milk, and a hand drum on a nail (story.js:26).
- **Rooms:** Lüft and Khan share 214. König and Caviar are two doors down on the same corridor, "through two walls" (depth/caviar.js:17; story.js:374). Flight and Flora also live in Dorm B (depth/khan_life.js:925; cast.js:115).
- **Dormitory D** is where Khan transfers in THE BOX (story.js:630). It's "on the far side of the track" (depth/khan.js:273).
- **"The east dormitory"** nearly got sold for a car park and gets a new roof in 2005+ (depth/post.js:186, 378). It has no letter.
- **Behind Dorm B:** the greenhouse with its moonflowers (story.js:97, 101), the long flower bed (story.js:975), and the beer vending machine humming at 50 Hz (story.js:145–146). The roof door's padlock is broken (depth/depression.js:748). The back stairwell has four flights of twelve steps (depth/depression.js:348–353).
- **Campus:**
  - The great hall: intake ceremony, graduation, brass band (story.js:57, 462).
  - The cafeteria, where Man O' War runs the middle table (story.js:113).
  - The lobby payphone (story.js:811), and the common-room TV (story.js:129).
  - The outer track, back straight and far turn (story.js:161, 345).
  - Hisame's office, the audiology clinic in the sports-medicine wing (story.js:1095), and the main gate with its flowerbed (prologue.js:355).
- **Tracen's east stairwell** is in the main building (story.js:330). One diary line counts 26 steps there (depth/interior.js:728). It is not the Institute staircase.

**Tokyo**
- **Fuchu:**
  - Fuchu station and its trumpet busker (depth/depression.js:607).
  - The pachinko parlour opposite Fuchu-Honmachi station (depth/depression.js:310).
  - The nameless six-stool bar (depth/core.js:102; endings.js:9), and a konbini (story.js:390).
  - The Danshukai, Tuesdays at 19:00 (depth/interior.js:452–454), and the city library (depth/romance.js:278).
  - The Darkness Festival at Ōkunitama Shrine in May (depth/group.js:528).
- **Post-Program housing:** a room over Mrs. Kanda's noodle shop if expelled, a room over a laundromat if she hails no one (depth/post.js:10–11).
- **Tama riverbank:** solo training and dates (story.js:516; depth/core.js:12).
- **Dates** (depth/core.js:11–24): the roof with mandarins, the Ikebukuro planetarium, the Shinagawa aquarium, and a Mongolian place in **Shin-Ōkubo** (buuz, milk tea, a cook from Ulaanbaatar; depth/khan_life.js:144). Also a temple festival, karaoke, a Ginza French restaurant, the **Sumida River** fireworks (July–August), the Yamanote line, Fuchu under snow, and Hakone (post-Program only).
- **Also:** the Keiō line, Shinjuku/Kabukichō and Shibuya (depth/romance.js:652; depth/depression.js:681; story.js:900).

**Bavaria**
- **Königsstätten Bayern Institute for Raceumas (KBIR)** (prologue.js:8; cast.js:197). It wakes at **04:30 with two bells**, then "two hundred pairs of steel-soled boots" (prologue.js:10).
  - The training yard, and the Head of Estate's study, which has no clock (prologue.js:191).
  - The headmistress's study, which holds the house register (depth/post.js:965).
  - The chess room on the second floor, with forty boards. Lüft carved an E under board 19 at age eight; König carved a Z under board 20 (depth/konig.js:353–354).
  - The one payphone, at the foot of the east stairs by the boot room (depth/khan.js:794).
  - The chapel. Spießkönig is buried behind it (depth/post.js:1009).
- **The east staircase** has **forty-one steps**. She was pushed at 23:52 (prologue.js:79–81).
- **Lüft's room after hailing the house:** a narrow room over the yard (depth/post.js:7), listed as "East stair, top floor" (depth/stress.js:131).
- **Galopprennbahn Königsstätten** is the house track, built in 1966, where the 2400 m Krönungsrennen is run (races_au.js:21–23).
- **The village**, about 2 km away (depth/interior.js:800): Frau Pichler's kiosk by the station (depth/depression.js:495), a betting shop, and the Gasthaus (index.js:160–165). "The old chapel above the village" (depth/core.js:26). Also Starnberg lake, the Munich Christmas market, a hut above the treeline (depth/core.js:31–41), and a clinic in Munich (prologue.js:119).

**Ibaraki: the grandparents' house.** A wooden house two streets from the sea (prologue.js:265). It has paper doors, tatami, a phone in the hall, and a shrine shelf with a gap where a photo used to stand (prologue.js:268, 314). Sake sits under the sink (prologue.js:274). The co-op loudspeaker plays a children's song at five (prologue.js:295). Neighbours: Mrs. Aoki at the fish shop and Mr. Ishida the barber (depth/money.js:94, 138). Mito is nearby (depth/money.js:73).

---

## 2. People

The speaker id is the code in beats (`khan: …`). Lüft speaks as `player:`.

| id | Name / short | Facts |
|---|---|---|
| `player` (cast `luft`) | **Eureka Lüft** / LÜFT | German, 16 at the start of the Program (index.js:27–28). König's half-sister: same father, Japanese mother (index.js:2; prologue.js:265–271). Was given the title Duchess at twelve (prologue.js:54). Squired under Spießkönig, then released (prologue.js:193). WS Program **Seat 7** (prologue.js:378). Called "Eureka" by family; "Lüft" by Hisame (story.js:43); "Ms. Germany"/"dearie" by the Director (prologue.js:363–369); "Bavaria" by Man O' War (story.js:121); "Duchess" by Linder (story.js:348); "the Weber girl" by squires (prologue.js:13). |
| `konig` | **Zugzwang König** / KÖNIG | Heiress, then Head of Estate from July 2003 (story.js:375). Very tall and terse (story.js:10). Front-runner; traits Iron Boots and Doctrine (cast.js:32). Caviar's roommate. Calls Spießkönig "Mother" and signs "Z." (prologue.js:27; story.js:247). Plays chess; her mail is one word (depth/konig.js:3–6). Linder trains her Mondays (story.js:1077). |
| `khan` | **Agnes Khan** / KHAN | Lüft's roommate and the romance (cast.js:44–45). Born in Mongolia and raised there by her grandmother; one visit to Japan at four, and she came back at fourteen (story.js:987). Grandmother's ger is outside Mörön (story.js:716). Cousin to Flight and to Flora, who is 3 years older (depth/flight.js:4; depth/flora.js:95). Drums at 5 a.m. (story.js:651). Four girls before Lüft; three won G1s (story.js:703; depth/khan.js:459–465). Not in the exchange intake. |
| `caviar` | **Black Caviar** / CAVIAR | Hunter Victorium, Australia; unbeaten, shy, says "sorry" often (story.js:64). Calls her parents in Victoria at nine every night (depth/konig.js:312). Afraid of the dark (story.js:841). Her parents keep **11 chickens** during the Program, 13 later, one named Eureka (story.js:832; depth/post.js:1266). |
| `manowar` | **Man O' War** / MAN O' WAR | Riddle's Faraway, USA; three American G1s (story.js:63). Holds court and drops people who bore her (cast.js:80). Signs "MOW" (story.js:311). |
| `flight` | **Agnes Flight** / FLIGHT | Agnes, Japan (depth/post.js:288). Her room is half workshop (story.js:912). Rejected by the institute in Tsukuba (story.js:915). Sends three mails, then "nvm" (depth/flight.js:5–6). |
| `flora` | **Agnes Flora** / FLORA | Eldest Agnes at Tracen. Gardener and perfumer who calls people "sweetheart" (depth/flora.js:3–4). Up at 3 a.m. (story.js:101). After 2003 she goes to her aunt's nursery in Chiba: forty greenhouses and a dog, Kuri (depth/flora.js:5–6, 375). |
| `trainer` | **Hisame** / HISAME | A woman with a stopwatch on a string (story.js:42). Always "she". Name is a **placeholder** (cast.js:207). |
| `director` | **The Director** | A small woman in a long coat who says "Aha!" (prologue.js:359–360). Name is a **placeholder** (cast.js:206). |
| `spiesskonig` | **Spießkönig** | Head of Estate. König's mother by blood, Lüft's by oath (cast.js:193). Dies of a heart attack in late July 2003, aged **52** (story.js:371–372). Signs "S." (story.js:323). |
| `zwischenzug` | **Zwischenzug König** | Former Head of Estate, now KBIR headmistress (cast.js:197). Born 1962 (houses.js:15). "Mother's mother" (depth/konig.js:260). Signs "Z. K." (story.js:1120). |
| `leon` | **Leon Weber** | Spießkönig's husband and both girls' father (cast.js:199). |
| `linder` | **Moka Linder** | Male. From the Linder training house "at the Akademi"; König's exchange trainer (cast.js:202). Was 17 when the sisters learned to walk (story.js:347). Uses no contractions (depth/linder.js:5). |
| `grandmother` / `grandfather` | OBAA-SAN / OJII-SAN | Maternal grandparents. "Our daughter's shame" (prologue.js:271). |
| `audiologist` | **Dr. Ono** | Tracen audiologist, a woman (depth/interior.js:613). Not the same person as the unnamed male Munich specialist (prologue.js:122). |
| `voice` | ??? | Inner voice. Its first word is "Forty." (prologue.js:169). |
| `venus` | **Venus Paques** | Royal Stables of Versailles; world No.2; keeps asking König to teach her (cast.js:132–133). |
| (no lines) | T.M. Opera O, Kentu Khrome, Strike Providence | Opera O is a canon cameo. Khrome (Claiborne) and Providence (Godolphin) are exchange students (cast.js:150–188; depth/summit.js:307). |
| generic | `whisper1`/`whisper2`, `announcer`, `nurse`, `reporter`, `bartender`, `stranger`, `clerk` | cast.js:215–222. No named nurse, no commentators, and **no "Sister Oyuun"** anywhere. |

**Minor NPCs**
- Mrs. Kanda and her nephew (depth/post.js:11, 316).
- Mr. Sugawara, the riverbank trumpeter (depth/post.js:1184).
- Mr. Hara, who plays cards (depth/post.js:1111).
- The girl from Lyon. Her skiing injury freed Seat 7; she joins the second intake (prologue.js:366; depth/post.js:225).
- A girl from Seville, who gets the seat if Lüft is expelled (story.js:475).
- Hannah Schulz, a knight (cast.js:237), and her sister, a squire on the exchange (story.js:1067).

**Canon cameos already used:** Oguri Cap's generation, Gentildonna, Vodka and Daiwa Scarlet, Fenomeno (events_common.js:283–311), Biwa Hayahide (story.js:825), Air Shakur (story.js:956).

---

## 3. Timeline

**Prologue** (9 chapters, I–IX)
- I–II: squire life; she becomes Duchess at 12 (prologue.js:54).
- III: the stairs, in winter (prologue.js:79; story.js:1002). Hyperacusis starts here (prologue.js:90).
- IV: the Munich clinic; the inner voice wakes.
- V: she is released.
- VI: Frankfurt to Narita (prologue.js:228).
- VII: Ibaraki, in cicada season (2001).
- VIII: König calls in December; it's 10 p.m. in Bavaria (prologue.js:314–319).
- IX: the Tracen gates at 02:14 (prologue.js:349). Later, König greets her "after a year" (story.js:82).
- Lüft's exact age at the stairs is never given.
- **Who pushed her (ruled 2026-12-15):** Zange Fesse, a Selbstmordläufer from the Akademi's unregistered satellite school, a year younger than Lüft, sent by elders who call the Duchess's blood a stain. Her age at the time is never given either ("I am little then"). König has never heard of the satellite school; Linder has only heard rumors from above. Satellite runners wear white and cream-blue with no crest. Story in depth/zange.js. Zange doesn’t know her own birthday or exact age (“Sixteen, I think. Maybe seventeen.”, depth/zange_life.js). Her name in katakana is ザンゲ, which a Tracen teacher tells her is already a Japanese word, 懺悔, repentance. On the forgiven path in Bavaria, König has the satellite school chained shut (zSchoolShut). Tracen has no school tie: uniforms are the red tracksuit (author, Dec 15).

**The Program.** 24 turns a year; turn 0 is Early January; each year is assessed in Late December (config.js:6–13).

| Year | Events |
|---|---|
| **2002** (Junior) | Early Jan: Room 214 (story.js:23). Late Jan: intake (story.js:54). Late Jun: König wins the Takarazuka Kinen by four lengths over Man O' War; Lüft watches the replay in July (cast.js:242; story.js:126). Oct: Venus wins the Arc by three lengths (story.js:258). Year end: snow (story.js:159). |
| **2003** (Classic) | Feb: letter from Spießkönig (story.js:320). Late Jul: Spießkönig dies (story.js:366). Aug: König returns from the funeral with the ring on a chain (story.js:407). Autumn: Flight's glider crashes (depth/flight.js:8). Late Dec: Flora's last race, the Hanshin Himba Stakes (depth/flora.js:5); the 108 temple bells (story.js:427). |
| **2004** (Senior) | Romance with Khan can now reach Together (depth/core.js:49–50). Autumn: König and Caviar get together, if that run's coin toss says so (depth/konig_caviar.js:10). The "what comes after" letter (story.js:442). Graduation; the Akademi form in Late December (depth/konig_caviar.js:572). |
| **2005+** | Graduates' post-stage begins; an expelled Lüft's can begin in 2003 (depth/post.js:49, 11). Sex may be mentioned, never shown (depth/konig_caviar.js:53). Second intake in April (depth/post.js:210). King George: Venus beats König by a neck. Arc: König beats Venus by half a length (cast.js:245–246). Late Sep: the Krönungsrennen (story.js:527). |

- **Ages:** Lüft is 16 in 2002 and gains a year each January (config.js:173). Forced retirement at 30 (config.js:178).
- **Rival schedules** (cast.js:33–127):
  - König: 2002 Takarazuka, Kikuka, Japan Cup, Arima; Europe from 2005.
  - Khan (same class as Lüft): 2003 classics.
  - Caviar: sprints; retires after 2004 unless she's with König.
  - Man O' War: Japan through 2004, then the US.
  - Flora: retires after 2003.

---

## 4. Conditions and mechanics

- **Hyperacusis:** "Since the stairs, every sound fucks you over. Adaptation dulls it. So would... other things." (traits.js:70). Dr. Ono: the brain "turning the gain up… and forgetting to turn it back down" (story.js:1097).
- **Adaptation** (0–100):
  - 35: FILTERS (story.js:567).
  - 70: adapted. Noise quicktime events stop (story.js:577–585).
  - Over 90: lifts Depressed (depth/depression.js:2).
- **Fracture** (0–100): "At 100, something breaks." (index.js:59). That's **OVERLOAD**: Khan's tape player, dial up to thirty (story.js:545).
  - Turning it up gives **Silence**. She's deaf, immune to noise and intimidation, and can't hear the field behind her (traits.js:86). It also makes her Numb.
  - After that, people reach her only by mouth, pen or hands (depth/depression.js:19). Khan learns sign language (story.js:750).
  - She can resist once, with WIL 450 (story.js:560).
- **Depressed:** from the first turn of the Program; doubles every stress gain (traits.js:76; depth/depression.js:84). It lifts with Khan at Together, adaptation over 90, beating König, or deafness (CONTENT_GUIDE.md:271–276).
- **Numb:** stress gains halved, good things halved, reckless options open (traits.js:81).
- **Self-worth:** hidden, starts at 18. It shows only in the choices she can't make herself take (index.js:62).
- **Vices:** alcohol runs Sober → Thirsty → Craving → Dependent → Drowning. Gambling runs Clean → Curious → Hooked → Chasing → Ruined (stats.js:50–51). Show levels, never numbers. Drinking in the evening becomes an option from alcohol 20 (config.js:111). Alcohol 95 is ROCK BOTTOM; a second time is the Lost ending (story.js:589–594).
- **Debt:** 5% a month; a collector comes at ¥50,000 (config.js:71).
- **Stress tiers:** Frayed 40+, Strained 60+, Breaking 80+ (config.js:128–131).
- **Honor** (starts at 10): "Standing in the eyes of the house. Feeds the oath." (index.js:58). Hailing the house needs 50+ or König's challenge (index.js:217–218).
- **The oath:** "The codex can release you from the house. It can't release you from my oath." (prologue.js:220). It carries Spießkönig's inheritance, scaled by honor (index.js:66–73). After her death, König either renews it ("Her oath is mine now. I keep it. Z.") or revokes it (story.js:395–399).
- **Knight:** any G1 win makes a squire a knight. König sends silver spurs, or Lüft buys brass ones herself (story.js:243–253).
- **Money:** the Program stipend is ¥30,000 a month, and the Program keeps 80% of prize money (config.js:64, 69). Rent: ¥90,000 if she hails no one, ¥70,000 if expelled (config.js:67). A call home costs ¥1,200 (index.js:233).
- **Who knows she drinks.** Nobody knows until they see, smell or are told.
  - Khan: the suspicion ladder or the night she's woken (depth/khan_life.js:576–681; story.js:613). Flag `khanKnowsDrink`.
  - Told one by one: Caviar (`caviarKnows`, depth/caviar.js:332), Flora (`floraKnows`, depth/flora.js:257), König (`konigDrinkTold`, depth/konig.js:524).
  - Flora also finds a bottle (story.js:1011). Man O' War spreads it (`mowGossip`, depth/manowar.js:368).
  - Odds of being noticed, by place: cast_ai.js:92–98.
- **`!!` lines:** one calm caption naming the sound, never in caps (CONTENT_GUIDE.md:89–99).
- **Khan romance:** Together is possible only from Year 3 (depth/core.js:50). If they're together, Khan hails whomever Lüft hails (index.js:188–192).

---

## 5. Terms

| Term | How the text explains it |
|---|---|
| **Star Exchange (WS) Program** | Three years; failing a year means you're out, "no appeals" (story.js:44–45). The first intake was twelve students, January 2002 (depth/post.js:285). "WS" is never expanded. |
| **Wayfaring Stars** | The papers' 2005 nickname for the first intake (depth/post.js:284). |
| **Hailing** | At graduation, choosing who you run for: the house, Tracen, or no one (index.js:213–225). The word itself is never explained. |
| **Houses** | Great, major and minor bloodlines (houses.js:2). Königsstätten: sapphire and gold; "The crown is not inherited. It is endured." (houses.js:9–10). |
| **Squire / Knight (Ritterin)** | story.js:243; houses.js:11. |
| **Codex** | House law. It releases any squire who can't finish (prologue.js:193). The steel soles are written into it (prologue.js:155). |
| **The Wall** | A squires' punishment ("The Wall, until I say stop", prologue.js:29). Never explained. |
| **Gaze, Pace, Boots** | The house's debuffing lessons (prologue.js:41–43). |
| **Akademi / Institute** | Both are used for the Bavarian school (cast.js:202; index.js:132–137). |
| **Raceumas** | Appears only in the school's name (prologue.js:8). |
| **Danshukai** | "Danshu means cutting off the drink." (depth/interior.js:455). |
| **Keitai** | Used in Japan; "phone" in Bavaria (depth/stress.js:478–479). Never glossed. |
| **Buuz** | Glossed by context only (depth/core.js:15; depth/khan_life.js:146). |
| **Eejee** | A spirit only Khan feels; "they"; "they come in like weather" (story.js:11, 674). |
| **The three goddesses** | First, Second and Third Goddess (depth/romance.js:243). |
| **Money** | Yen: "¥90,000", "a thousand yen". |
| **Race grades** | Debut, maiden, allowance, OP, G3, G2, G1 (config.js:43–49). AU races in races_au.js. |
| **Rankings** | Kantō Circuit → Japan → Asia & Middle East → World (config.js:55–60). The world's top five: König, Venus, Man O' War, Opera O, Providence. |
| **Romance stages** | Roommates → Thorn in your side → Something there → Together → Steady (life.js:6–12). |
| **Press names** | "Glass Ears" (depth/money.js); "Silent Duchess", "Deaf Queen" (endings.js:26). |
| **Spelling** | British: grey, metres, apologise, pyjamas, mum. "Meters" appears only in code. |

---

## 6. Contradictions and loose ends

**Contradictions**
1. **Zwischenzug's age.** Born 1962 (houses.js:15) but called "Mother's mother" (depth/konig.js:260). Spießkönig dies aged 52 in 2003 (story.js:372), so she was born around 1951: the mother is younger than her daughter.
2. **Institute bells.** 04:30, two bells (prologue.js:10; story.js:486; endings.js:95; depth/summit.js:778). But depth/core.js:80 has "The bells go at six… lose count at four".
3. **Lüft's floor in Bavaria.** Her room is on the "top floor" (depth/stress.js:131), yet König is "two floors up" (depth/stress.js:478).
4. **Letter date.** `luft.y3.offer` fires on turn 18, which is Early October, but its subtitle says "Late September 2004" (story.js:442–443).
5. **Prologue length.** README.md:22 says "6 prologue chapters" and CONTENT_GUIDE.md:144 says 6 turns. prologue.js has 9 chapters.
6. **Ending count.** README.md:43 says 7 endings. The dossier (index.js:42) and endings.js both have 8.
7. **Flight's age.** She blames Air Shakur's 2000 Triple Crown on being "born a year late" (story.js:958). But her Classic year is 2002 (cast.js:100, 107), which makes it two years.
8. **Grey/gray.** "Grey" is used 48 times, but one ending is titled "GRAY" (endings.js:124–132).
9. **Caviar's notice odds.** depth/caviar.js:13 says Caviar isn't in NOTICE_TABLE. cast_ai.js:94 lists her at 0.08.
10. **Linder's contractions.** He supposedly uses none (depth/linder.js:5), but story.js:1068 has "I'm telling you".

**Loose ends**
11. **Spießkönig's title.** She is called "your mother" (prologue.js:35; story.js:1028), "Mother" (depth/konig.js:127), and "your stepmother" (prologue.js:56; story.js:322; depth/stress.js:135). The birth mother is also "your mother" (prologue.js:57, 268), and has no name or known whereabouts.
12. **Akademi vs Institute.** It's never stated whether they're the same place (cast.js:202 vs story.js:346, 1119). Also, standard German is "Akademie".
13. **The sisters' ages.** König is one racing class ahead and says "better than mine was at your age" (prologue.js:69). But Lüft walked eleven days before König, who was "one and a half" (story.js:1026–1027). Neither has a birth year.
14. **König and Venus.** In 2002, Venus is the only runner who "ever made her work for it" (story.js:262). Yet 2005 is "their first meeting in Europe" (cast.js:245), and both are entered in the 2003–04 Japan Cups.
15. **Flight as an exchange student.** She's Japanese (story.js:65; depth/post.js:288). But the seat "has to go to a foreign student" (prologue.js:366), and the AU race calendar contrasts exchange students with "Tracen's own" (races_au.js:13).
16. **Horses and riders.** Some lines imply horses and riders exist: "A rider who hails the Akademi" (depth/khan.js:856; depth/konig_caviar.js:736), a retired jockey (depth/post.js:1109), König's pony (depth/manowar.js:210), and "I was on a HORSE" (depth/flight.js:150).
17. **Brecher's blood.** "First in seventy years without Brecher's blood" (endings.js:57) doesn't fit a house founded in 1948 and Brecher's dates, 1919–1968 (houses.js:11–13).
18. **`oathClaimed`.** The code reads it (index.js:69–71) but nothing ever sets it.
19. **Pairs to keep apart.**
    - Staircases: the Institute's has 41 steps, Tracen's 26.
    - Chapels: the Institute chapel (depth/post.js:1009) and the village chapel (depth/core.js:26).
    - Trumpeters: the busker at Fuchu station (depth/depression.js:607) and Mr. Sugawara on the riverbank.
    - Signatures: "Z." is König, "Z. K." is Zwischenzug, "S." is Spießkönig.
20. **Romanization.**
    - "Fuchu" has no macron, while Shin-Ōkubo, Keiō, Kantō and Kabukichō do.
    - Race names: "Tenno Sho" (races_real.js) vs "TENNŌ SHŌ" and "YŪSHUN HIMBA" (depth/khan.js:460–463).
    - "Second Goddess" vs "second goddess" (depth/khan.js:236, 753).
21. **Intakes.** The first intake is in January (story.js:54), later ones in April (depth/post.js:210, 395). "The east dormitory" has no letter.
22. **Spießkönig's oath.** She is mother "to two by oath" (houses.js:16) but "Eureka's by oath" (cast.js:193). These are compatible; word them the same way.
23. **Placeholder names.** "Hisame" and "the Director" are placeholders (cast.js:206–207), yet "Hisame" is written out in full throughout. A `{trainer}` placeholder exists (CONTENT_GUIDE.md:87).
