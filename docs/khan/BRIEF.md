# Writers' brief: Agnes Khan's career (v2.2.0)

You're writing one part of Agnes Khan's career for *Wayfaring Stars*, a text racing RPG (static site, plain ES modules, no build). The engine and the machinery are done and run with stub text. Your job is the words: scenes, choices, mail, chatter. They go straight into the game, and the author (Soup) plays it and hand-edits afterwards.

## 0. Read before you write a line, in this order

1. `docs/khan/PLAN.md` and `docs/khan/APPROVED_PLAN.md`: Soup's 93 decisions and the approved plan. Final. Don't contradict or re-decide them.
2. `docs/study/WRITING_STUDY.md`, **all of Part 1**. This is how the game is written, and it outranks every other habit you have. Read the voices section for everyone in your part.
3. `docs/khan/FACTS.md` (what the game already says about Khan) and `docs/khan/research/lore.md` A1–A7 (the goddesses, Red Desire).
4. `docs/CONTENT_GUIDE.md`: the event format.
5. `js/content/paths/agnes_khan/mech.js`, `rites.js`, `eejee.js` and `index.js`: the machinery you write against. Then Lüft's career for the tone and how a scene is built: `js/content/paths/eureka_luft/prologue.js`, `story.js` (skim), `depth/khan.js`, `depth/khan_life.js`.
6. Your section (§6).

## 1. What this career is about

A girl who believes she was put on earth to make other people great by being hated. The player presses the buttons, and it works. **What a first run should leave you with is complicity.** So the bullying must work, feel justified in the moment, and look different two scenes later.

- **The narration believes her.** Second person, present tense ("you" is Khan). It's as sure of the goddesses as she is: cruel things are told as good works, and Eejee is simply in the room. Now and then it slips: it says a plain true detail (somebody's hands, a door that stays shut) and moves on without comment. Never wink at the reader. Never say "you're wrong". Never call it madness, psychosis, a hallucination, a delusion.
- She is not a joke and not a monster. She's loud, funny, vile, tender, hardworking, proud, and she loves people with her whole body. Give her likes and days that have nothing to do with God: buuz, wrestling, the drum arcade game, her label maker, singing in the shower, goats, cold weather, running last to first.
- **What only the horror may say:** that Eejee was her mother, and that the goddesses are using her. Do not hint at who Eejee was anywhere. The raid (the winter she was six, §3) is known to nobody; only prologue, Lüft's and Zange's "telling" scenes, dreams and the horror mention it.

## 2. The voice, in short (the study wins where this is shorter)

- Say it outright. Whole connected sentences, mixed lengths, narration about 8 words on average with some long run-ons. No decorative similes: one homely one per scene at most, only at a peak.
- Lines answer each other. A reaction tells you something new. Cut the last clever line of every scene; end on the plain thing that happened. No take-backs, no "not X but Y", no triads for rhythm, no echo of the scene's title.
- Rude and silly is good. Swear by the goddesses ("Goddesses' tits") and with ordinary swear words.
- Dark scenes find a sore spot, keep looking at the body, and stop cold.
- Love is a stumble, then one plain sentence.
- **Khan speaks in decrees** with "shall" and "will", at full volume, with "!". Vile and loving in one breath. When she's scared or it matters she goes short and blunt, and the "!" is gone. To König she's cold and never uses "!". She calls her trainer "Hisame-sama", her grandmother "Emee". Pet names for Lüft: cutie, my dear, duchess, my gloomy one, heathen, little German. She doesn't do whimsy, puns, kaomoji, or brackets.
- Her mail is formal, with "!" ("I will devour you.").
- **Eejee** never says a word. Only `eejee: ..?`, `eejee: ..!` and `eejee: ...`, and the narration says what they mean as plain fact ("They want you to eat something."). Always **they/them**. No body, no face, no hands: a yellow light, a warmth on one side, a shimmer at the edge of things. Really kind, slightly off.
- **The goddesses** (dreams only): Darley, the First, red: cheerful, boyish, wise under it, calls Khan "little lamb". Godolphin, the Second, blue: soft, reads her worry before she says it, tests her, cats, the sea. Byerley, the Third, amber: a drill officer, "greenhorn", severe because she cares, secretly likes feathers. They're sisters, fond of each other, never jealous. They mean it when they're warm. Their lines are `darley:`, `godolphin:`, `byerley:` (names show as ??? until told).
- **UI text** (choice hints, descriptions, methods' labels) is mechanical and under ten words. Choice text is what she says or does, plainly.

Hard rules: no "horse" anywhere (Umamusume). Gold Ship never appears. No em dashes, no semicolons, no colons inside narration or dialogue, no emoji or kaomoji. Curly quotes and apostrophes (“ ” ’). No sexual content before 2005, only ever mentioned after, never described. Self-harm (fasting, blood in the milk) is stated and never shown as method. Nobody's suicide is ever explained. Don't invent named characters. Use they/them for anyone whose gender isn't known; every runner is a girl.

Last check: the study's own checklist. (The prologue's writer also tries the humanizer skill and reports whether it caught anything the checklist didn't. Nobody else needs it.)

## 3. Khan's facts

- Sixteen in January 2002. Small, dark-haired, a wooden rosary twice round one wrist, hand drum, del and felt boots. Deep closer. Weak left knee.
- Born in a steppe village. Its church was small, wooden, with three statues and a stove. When she was little she wouldn't go in. The winter she was six (1991–92) a gang of men who hated the church came on trucks at night, after the old order fell. They burned it. Her mother cursed her as she died. Khan has never told anyone, and says only that her parents "are with the goddesses".
- Eejee came that same winter, in her grandmother's ger near Mörön. She's prayed at five every morning since. One visit to Japan at four (Flight's frog). Second Goddess's book by heart at nine. Failed long division until eleven. Tracen at fourteen.
- Her theory: nobody becomes great for love. They become great to beat somebody. So somebody has to be the one they beat, and she's volunteered.
- Before the career, two runners it worked on, or nearly: **Lady Pastel** (hated her all the way to winning the 2001 Oaks) and **Trot Star** (won the 2001 Takamatsunomiya Kinen, then broke). In 2002: **Rosebud** (second by a neck in that same Oaks, never a G1) for the Yasuda Kinen, and **Praetor** (shy, from Italy, scared of her own strength, good stretch, id `sunrise`) for the autumn Tennō Shō. Each can win, break, or just lose.
- Room 214, Dormitory B, with Lüft (Seat 7, German, hyperacusis: noise physically hurts her). A shelf with three wooden statues, incense, a bowl of milk with a few drops of her blood. König and Caviar are next door in 216.
- **Khan does not know Lüft drinks** until she has seen, smelled or caught it.
- The church in **Fuchū**: small, poor, a tin roof, a stove, about nine old women and one unnamed priestess. Tracen has none.
- The rite for children to the Second Goddess is old church lore most people call a legend.
- Deadline: everything ends in Late December 2005.

## 4. Machinery

### Time
24 turns a year (0 Early January … 23 Late December). 2002–2004 are the Program (`programYear` 1–3), 2005 is `phase: 'post'`. Conditions from `./mech.js`: `after(2003, 6)`, `before(2003, 16)`, `between([2003, 6], [2003, 15])`. Fixed slots: `at: { calYear: 2003, turn: 16 }`. **Two trigger events a turn at most play**, so give arcs a `group`, use `priority`, and don't rely on an exact turn unless it's `at`.

### A turn
Day action → evening → **the dream** (every night she sleeps early, visits, calls; not after drink, trouble or a vigil).

### Meters
`heresy` 0–100, the only number shown (at 100 the horror starts). Hidden: `gDarley`, `gGodolphin`, `gByerley` (−60…100; name told at 40; a full career of nights maxes one around mid-2004). Core: `stress`, `energy`, `money`, `standing`, `renown`, `alcohol`, `gambling`, `mood`. A scene moves Heresy by ±2–6, a big one ±10–15. Goddesses ±1–4 from scenes outside dreams (dreams pay on their own).

### Eejee's option
In any choice, one option can be the one Eejee wants: `{ text: '…', eejee: 'darley' }` (or `'godolphin'`, `'byerley'`), optionally `words: ['Do it.', 'She can take it.']` (short lines that pop in and out of the button). It shimmers on its own, and obeying or ignoring pays out on its own. Use it on about one choice in five, more in 2004–2005, for ordinary, cruel, costly and kind things alike. At most one per choice.

### The oath and pushing
`flags.oath` is `'luft' | 'flight' | 'flora' | 'caviar'` once sworn (Early 2003, in a dream). PUSH is a day action: `rites.js` plays your `push` texts and adds the numbers. **Hate** is the rivalry (0–100). **Strain** breaks her at 100. Levels: `mercy` (she rests), `mild`, `hard`, `cruel`. `sore: true` marks her sore spot.

```js
push: { luft: {
  open: ['She’s on the outer track at six, alone, with cotton in her ears.', …8+],          // first line on finding her
  methods: [
    { id: 'drum', label: 'Drum under her window', level: 'mild', beats: [ ['narration', 'khan line as `player: …`', 'luft: …'], […3+ versions] ] },
    { id: 'letter', label: 'Read her sister’s letter out loud', level: 'cruel', sore: true, when: {…}, beats: […] },
    { id: 'water', label: 'Leave her a mandarin and go', level: 'mercy', beats: […] },
  ] } }
```
Each entry of `beats` is one version: a string or an array of beats. They never repeat until the others are used, and one with `{ when, beats }` is preferred when it applies. Every rival needs 3 mild, 3 hard, 2 cruel (at least one of hard/cruel is `sore`), 1–2 mercy. The sore ones have `when: { flag: 'sore_<id>' }`: you find them out in a scene first (set that flag there).

`raceday: { luft: { open: […4], pray: […3], heels: […3], provoke: […3], own: […3] } }`: before a race she's in too.

Flags set for you: `oathRank` (her world rank now), `oathBest`, `oathG1` (G1s won), `oathLast` (last place), `beat_providence|opera|manowar|venus|konig` (counts), `oathOut`, `oathBroken` (1, 2), `oathLost`, `oathAfter` (`'drop' | 'sorry' | 'again'`), `pushes`, `cruelties`, `trouble` (0–100, how much people have had enough), `eejeeObeyed`, `eejeeIgnored`, `dreams`, `heard` (how many have listened to her preach), `vigilRun`.

Helpers: from `./mech.js` `swear(id)`, `afterBreak('drop'|'sorry'|'again')`, `hurtNpc(id, turns)`, `addStrain(n, id?)`, `addDrive(n, id?)`, `strainOf(id)({ gte })` (a condition), `refuseProphecy`; from `./war_mech.js` `startWar`, `faith(region, n)`, `danger(n)`, `judged(id, how)`, `fell(house)`. All used as `{ do: { fn: swear('luft') } }`.

### Events the machinery calls by id (exact ids)
- `khan.break.<id>` when strain fills (rosebud, sunrise and the four), `khan.back.<id>` about eight turns later (her first day back: one choice with all three `afterBreak`s), `khan.break2.<id>` the second time (it's over).
- `khan.hail.follow|church|steppe` at graduation. `khan.luft.move.yes|no`, `khan.zange.move.yes|no` when the player makes a move.
- `khan.war.fall.bayern|versailles|agnes|tracen`, `khan.war.judge.<id>`.

### Pools
Yours to fill: `social:<id>`, `evening:<id>`, `invite:<id>` or `invite:<id>:<kind>`, `gift:<id>:<loved|liked|neutral|disliked>`, `date:<place>`, `train`, `train:<stat>`, `rest`, `sleep`, `outing:quiet|town|night`, `call:home`, `home:letter`, `race:after`, `drink:machine|room|bar`, `craving:alcohol|gambling`, `bet:won|lost`, `clinic`, `work`, `stretch:start`, `canon` (once, a 20% roll each turn), `evening:trouble`.
Dreams: `dream:darley|godolphin|byerley` (once, gated on the meter), `dream:special` (plays instead of the choice, whatever the night). Church: `church:pray|work|offer|preach`, `vigil`. War: `war:<travel|preach|unheard|convert|strike|hide>` (add `:<region>` for one place), `war:turn`.
**Dream, church, vigil, push and social-inside scenes are played inside another scene: no `label`/`goto` in those**, use `choice`/`then`/`if`.

### Flags: who owns what
Set only your own, read anyone's. Prefix new ones with your area (`pro_`, `y1_`, `lu_`, `fl_` Flight, `flo_` Flora, `cav_`, `z`, `red_`, `ppl_`, `tr_`, `post_`, `war_`).
- `churchFound` ← church. `sore_<id>` ← each rival's file. `rosebudEnd`, `sunriseEnd` (`'won' | 'broke' | 'lost'`, set for you).
- `toldRaid` ← (`'luft' | 'zange'`: the one person she's told) luft.js / zange.js.
- `luftDrinkKnown` ← luft.js. `luftShutOut` ← rival_luft.js (Lüft won't open the door; clear it later).
- `zSeen` ← (Eejee pointed at her), `zWithKhan` ← (she's turned, reachable), `dormD` ← (Khan left 214 to live with her in Dormitory D), `zKeitai` ←, `zLearnedNo` ←, `zStairs` ← (`'told' | 'hid' | 'found'`), `luftHurt` ← (the attack happened), all zange.js.
- `redMoved` ← letters.js (she lives nearby, from 2004). `named_<goddess>` ← dreams.js. `prophecyRefused` is set by `refuseProphecy`.
- `expelled` (engine), `kHome` ← post.js (`'follow' | 'church' | 'steppe'`). `partner`: read `{ rstage: 'luft', gte: 3 }` / `{ rstage: 'zange', gte: 3 }`.
- `war`, `warFaith`, `warDanger`, `warFell`, `fell_<house>`, `judge_<id>`, `warEnd` (war_mech.js). `horror` (horror).

### Who's who and where
Socialize opens when `met`. Met at the start: Eejee, Emee (home, by phone), Flora, Flight. `meet: ['caviar']` in your first scene with someone. Zange only once `zWithKhan`. Red Desire once `redMoved`. If Flight, Flora, Caviar or Lüft is the oath, her ordinary friend scenes should mostly be gated off or change (`{ not: { flag: 'oath', eq: 'flora' } }`): she's being bullied by you.

### Mail, invites, chatter
`castLife: { flora: { mail: [{ id, text: '…' | ['…', '…'], when, once, cooldown }], invites: [{ kind: 'walk', text: '…', when }], lines: { see: { flight: ['{a} …'] } } } }`, `chatter: { flora: ['…', { when, text }] }` (idle Socialize text, 10+ per person), `giftLines`. Mail is how that person really types (study §4).

## 5. How you check

```sh
node -e "import('./js/content/index.js').then(m=>m.buildContent())"    # boots; duplicate ids throw
node tools/check-content.mjs                                           # 0 errors in your file
node tools/khan-sim.mjs 4 --jobs=2                                     # no crash (add --oath=flight, --god=byerley … for your part)
```
Nine other writers are in this folder at the same time. If a check fails in somebody else's file, wait or ignore it and say so. Edit **only your own files**. Never touch `index.js`, `mech.js`, `rites.js`, `eejee.js`, `cast.js`, the engine, or `tools/golden/`. If you need a change there, say so in your report. Keep every id and export your stub has. Don't commit, don't push, don't use `git stash`/`checkout`/`restore`.

Report at the end, short: the ids you wrote (counts are fine for pools), facts you invented so Soup can check them, anything you needed that doesn't exist, and what you're least sure of.

## 6. Sections

A story scene is 12–35 beats, usually with a choice that matters. Pool scenes are 5–12. Write enough that 96 turns don't repeat.

### A · `prologue.js` and `year1.js`
- **`PROLOGUE`**: six events `khan.pro.1`–`6`, first person, past tense ("I"), small choices with small stat effects. I. The village, and the church she won't go to. II. The raid (dark: the body, the smoke, her mother's curse in Mongolian and what it means; no gore for its own sake; stops cold). III. The ger, Emee, and the winter Eejee came. IV. Her theory, and Japan. V. Lady Pastel (won) and Trot Star (broke). VI. Room 214: a three-day fast, unpacking, and Lüft walks in (match `eureka_luft/story.js:22-50` from the other side). The last line is the last "I".
- **`year1.js`**: arrival (Early January 2002: Hisame-sama, the Director, König cold, Caviar, Flora's welcome), Program openers for 2003 and 2004 (`at: { calYear, turn: 0 }`), a few `train`, `train:<stat>` and `rest` scenes with Hisame, her first own race. **Rosebud** (meet at turn 1–2 with rivalry 8–10, push texts, race day texts, `khan.break.rosebud`, her outcome scenes on `rosebudEnd` won/lost, small scenes between) and **Praetor** (meet at turn 11, the same). They're the tutorial: the first push should teach hate and strain without explaining a rule. The reader should see it work and see what it cost.

### B · `dreams.js`
- `DREAM`: `open` (20+ first lines of a dream, conditional ones for how things are going), `stay` (8+), `turned.<g>` (6+ each: she's turned away from Khan), `ignored.<g>` (8+ each: they're there and don't look up), `small.<g>`: 26+ short scenes each, mostly `{ tier: [0, 1], beats: ['…', '…'] }` with 3–6 beats (tier 0 stranger, 1 small, 2 medium, 3 strong, 4 chosen), some with a small choice, many with `when` about what's happening in the day (she pushed somebody, she won, Heresy is high, the rival broke, she's in love, Emee is old).
- Story dreams: `dream:<g>`, once, 12–14 per goddess, spaced by the meter (0, 5, 12, 20, 28, 36, **40: she tells you her name, sets `named_<g>`**, 48, 56, 66, 78, 90, 100). Each is a real scene with a choice. Each goddess teaches her own thing (bravery, love, discipline) through Khan's life, and each asks for a little more as it goes.
- `dream:special`: `khan.dream.first` (the first night, all three lights), **`khan.oath`** (from Early January 2003, priority 90, once: she swears one of the four; option text must contain her full name via `{cast:luft}`; `swear(id)`), Godolphin's warnings from 60+ if there's nobody (she steers her to Lüft or Zange, three over time), the raid dream, one after each kind of `khan.break`, one after `prophecyRefused`, a handful for 2005 as the last December comes. The prophecy itself is §J.

### C · `eejee_text.js` and `church.js`
- Eejee: `khan.eejee.first` (`at: { calYear: 2002, turn: 3 }`, priority 80: the first command, shows what the lit button is without explaining a rule), `social:eejee` and `evening:eejee` (14+ each, warm, odd, 6–12 beats, people see her talking to nobody), scenes when they've been obeyed or ignored a lot (`eejeeObeyed`, `eejeeIgnored`), about 15 trigger or pool scenes where Eejee wants something in a choice, chatter.
- Church: `khan.church.found` (`at: { calYear: 2002, turn: 2 }`; `churchFound`, `meet: ['priestess']`), the exported `CHURCH` lists (`open` 14+, `pray` 12+, `work` 12+, `offer` 10+, `preach` 10+, `heard` 8+, `unheard` 8+, `vigil` 8+), scenes for the pools `church:*` and `vigil` (3–5 each), the priestess (`social:priestess`: tired, practical, kind, worries about her), the old women, the legend of the rite, the overdoing (fasting, vigils, blood in the milk: the priestess stops her once).

### D · `luft.js` and `rival_luft.js`
- `luft.js`: Lüft as her roommate, 2002–2005. Start from what she likes and does: chess, writing, training, bakeries, bad jokes, swimming laps, not from her problems. `social:luft` (16+), `evening:luft`, invites, mail, chatter, gifts, dates (`dates`: 10 places with `taste: { luft, zange }`, scenes for six), noise and Khan's drum, how she finds out Lüft drinks (`luftDrinkKnown`), the romance from 2004 (`khan.luft.move.yes/no`, stage scenes, Steady), telling her about the raid (`toldRaid`), 2005 together. If she's also the oath: together scenes where the pushing is in the bed with them.
- `rival_luft.js`: her push and raceday texts (sore: König and the exile), the three break scenes, first reactions after the oath, a scene the first time she beats each of the five (trigger 'turn', `{ flag: 'beat_konig' }`, group 'star'), rank milestones, her first G1, `luftShutOut`. Khan is sick about it afterwards.

### E · `flight.js`
Flight as cousin and as rival. Abrasive, brilliant, wings that don't fly, lonely (sore: everyone leaves her). Cousin side: `social:flight` (14+), evenings, invites, mail, chatter, gifts, the frog, she keeps trying in her rude way and Khan keeps away. Rival side: everything in §D's `rival_luft.js` list for Flight.

### F · `flora.js`
Flora as the eldest cousin and as rival. Gardener, mothers everyone, tired, stopped winning, still runs (sore: her sisters outrun her). Cousin side: `social:flora` (14+), evenings, invites, mail, chatter, gifts, the monthly Agnes table, she worries about Khan and is sent away. Rival side as above; under the oath she doesn't retire after 2003, and that costs her.

### G · `caviar.js` and `people.js`
- `caviar.js`: Caviar next door: never beaten, hates being looked at, sleeps with a lamp on, rings her parents at nine every night (sore: her parents, and being looked at). Friend side and rival side as above; under the oath a sprinter is dragged up to 2400 metres and it breaks her body.
- `people.js`: König (cold; a rival faith in discipline; no friendship, a few real scenes), Man O' War, Hisame-sama (`social:trainer`, `evening:trainer`, the one who sees too much), Tachyon, Digital and other canon runners for the `canon` pool (16+, once each, from Khan's side; look at `eureka_luft/depth/canon.js` and `docs/canon/`), `race:after` scenes, `train:friend`.

### H · `zange.js` and `letters.js`
- `zange.js`: Eejee's light points at a girl in a pale jacket (spring 2003, 2–3 scenes, `zSeen`). The room by the river; one interrogation, one hard Charisma check, before the end of August (offer it more than once until Late August; one try). **Turned:** no attack; she's reachable (`zWithKhan`), then the choice to leave 214 and live with her in Dormitory D (`dormD`) or stay with Lüft while Zange sleeps at the church. She learns that no is a word (`zLearnedNo`), a keitai (`zKeitai`), late 2004 romance (hand holding and kisses only; she's about 17; `khan.zange.move.yes/no`), telling her about the raid. **Failed or never tried:** `khan.zange.attack` at `{ calYear: 2003, turn: 16 }`: Lüft is rammed at Nakayama (`hurtNpc('luft', 8)`, `luftHurt`), Khan in the stands knows who it was and never says so. The stairs (2004–05): she tells Khan she's the one who pushed Lüft; tell Lüft, hide it, or Lüft recognizes her (`zStairs`). `social:zange` (12+), evenings, mail, chatter.
- `letters.js`: Red Desire's monthly letter (24+, "Dearest Khan", a self-made saint, grape juice, no suffering in it at all), her visits, moving to Fuchū in 2004 (`redMoved`), `social:reddesire`. Lady Pastel and Trot Star, later Rosebud and Praetor: letters and news items, one or two each a year. Emee's calls (`call:home`, 16+) and letters (`home:letter`, 6+).

### I · `life.js`, `trouble.js`, `post.js`
- `life.js`: `mornings` (cover every priority the shared list in `js/content/life.js` uses, plus after a vigil, after a dream, Eejee at the window), `eveningText`, `relocationText` (the steppe), `sleep`, `drink:*` (her first drink is a scene, and it costs her), `craving:*`, `bet:*`, `outing:*` (8+ each for quiet and town), `work`, `clinic`, `stretch:start`, `evening:trouble`, `diary` (40+; a prayer book with accounts in the margins), `refusals`, chatter for anyone missing.
- `trouble.js`: what the bullying costs, by `trouble` (hidden, 0–100): whispers at 15, a complaint at 25, the Director's office at 45, somebody hits back at 60, the Director again at 75; doors closing, a petition, a first-year who's afraid of her, one who copies her. Expulsion (`trigger: 'expelled'`): Hisame-sama, the bus, the church.
- `post.js`: Early December 2004 on: the last weeks, graduation (`trigger: 'graduation'`), the three `khan.hail.*` scenes (set `kHome`), 2005 in each home (church, steppe with letters to her rival, following her): 20+ trigger and pool scenes, and the feeling of the last December. The ending beats are not yours.

### J · `war/campaign.js`, `war/judge.js`, `war/falls.js`
- `campaign.js`: `khan.war.prophecy` (`dream:special`, priority 95: Darley at 100, from Early June 2004: they show her a world that prays. Refuse → `refuseProphecy`; accept → `startWar`), leaving Tracen, `war:turn` scenes (16+: followers, visions, what's preached in her name when she isn't there, a child named after her, the ticker), `war:*` pools with several per action and some per region.
- `judge.js`: long scenes for Lüft, Flora, Flight, Caviar, Hisame, Red Desire, Zange: Khan comes herself. Three arguments; the right one depends on who she is and what you did to her; bond or high rivalry carries it. Refused: exile, prison or death, and Khan chooses. With Lüft or Zange as her lover it's the worst scene in the game.
- `falls.js`: Königsstätten Bayern, Versailles, the Agnes family, Tracen and the URA. Each is its own graphic scene. **Nobody under eighteen dies on screen** (students flee or are taken), canon characters die only in reports. The narration still believes her.
