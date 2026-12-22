# Writers' brief: Zugzwang König's career (v2.1.2)

You're writing one part of König's career for *Wayfaring Stars*, a text racing RPG (static site,
plain ES modules, no build). The engine and the career's machinery are done. Your job is the words:
scenes, choices, mail, chatter, lines. Everything you write goes straight into the game, and the
author (Soup) hand-edits it there afterwards.

## 0. Read before you write a line

1. `docs/konig/PLAN.md` §1: the 108 decisions Soup made. They are final. Don't contradict them,
   don't re-decide them.
2. `docs/study/WRITING_STUDY.md`: **Part 1, all of it.** §1 first (the rules that matter most), then §2
   (dialogue), §3 (narration), §4 (mail), §8 (the voices you need), §9 and §10 (editing, checklist).
3. `docs/rewrite/CONTINUITY.md` §0 (rulings) and whatever sections touch your area.
4. `docs/CONTENT_GUIDE.md`: the event format (beats, choices, conditions, effects, pools).
5. Lüft's career, for the house, the people and the tone: `js/content/paths/eureka_luft/`
   (prologue.js, story.js, depth/*.js). Her career is the model for how scenes are built. König's
   career is the same world from the other sister's side; facts must match, unless PLAN.md changes
   them (König is a year older; she hears the fall but sees nothing; and so on).
6. Your section of this brief (§5), and the machinery you'll touch:
   `js/content/paths/zugzwang_konig/index.js`, `mech.js`, `committee.js`.

Load the `humanizer:humanizer` skill and use it as the last check on every line you write. Where it
would strip Soup's habits (run-on comma chains, "..!", stated feelings, a big homely simile at a
peak), the study wins: "My Dialogue > My Style of Writing > Humanizer Results".

## 1. The voice, in short

- Second person, present tense, for narration: "you" is König. Her own lines are `player:`.
- **König has no inner voice.** No `voice:` lines, no `???`. What she feels shows in what she does,
  in her hands, in petty complaints, and in narration that says it plainly after a picture ("You
  don't cry. You fold the fax in half, then in half again.").
- König's register (study §8; where this differs, the study is newer): adult on the surface, seventeen underneath. Short
  declaratives, orders, questions that are refusals. Chess words for life, used straight (tempo, a
  bad trade, zugzwang). Talks about the house as rules. Petty when caught off guard ("That'd be
  stupid."). Never wise, never aphoristic, rarely says "I love you" (she can, plainly: study §8), little warm said
  straight. No tea. Chess, coffee she roasts herself, a fan at night, wrestling on TV, brass bands.
  Very tall (186 cm), white hair, steel-soled boots, front runner.
- Plain premises: one sentence of who wants what. Dorm life, the house, the track. No wacky setups.
- Vary line length hard. Real speeches (30–70 words, short sentences) next to one-word turns.
  Each line answers the last. Cut weak lines.
- Similes: at most one a scene, only at a peak of pain or fear. None in menus, mail, chatter.
- Menu text, choice hints and descriptions say what the thing does, nothing cool.
- Swearing is fine and wanted. Violence brief and non-graphic. Romance: hand-holding, kisses,
  adoration; non-sexual during the Program; after the Program (2005+) intimacy can be referenced,
  never described.
- "Umamusume" replaces every "horse". The game never says "horse".
- Gold Ship never appears.

## 2. The machinery you write against

### Time
24 turns a year. Turn 0 = Early January, 1 = Late January … 13 = Late July, 14 = Early August,
15 = Late August, 16 = Early September … 23 = Late December. The prologue is six turns before
January 2002 (`phase: 'pre'`). The Program is 2002–2004 (`programYear` 1–3). After it (`phase:
'post'`) she's home in Bavaria. **König starts in career year 2**: use `calYear` and `programYear`,
never `careerYear`.

Fixed slots: `at: { calYear: 2003, turn: 13 }` (or `{ programYear: 2, turn: 13 }`). Turn triggers:
`trigger: 'turn', when: {...}` (up to two play per turn; give arc beats a shared `group`).

### Ids
- Every event id starts `konig.<area>.`: `konig.pro.*`, `konig.y1.*`, `konig.mother.*`,
  `konig.house.*`, `konig.session.*`, `konig.luft.*`, `konig.zange.*`, `konig.cav.*`,
  `konig.venus.*`, `konig.mow.*`, `konig.cohort.*`, `konig.canon.*`, `konig.life.*`, `konig.war.*`,
  `konig.post.*`, `konig.end.*`. Duplicate ids crash the game and the editor: grep before you add.
- Speakers: any cast id in `js/content/cast.js`, plus `player` (König). New in this update, the
  committee heads: `heinrich` (Heinrich Beowulf), `margarethe` (Margarethe Fritz), `anselm` (Anselm
  Linder, Moka's father), `konrad` (Konrad Müller), `ilse` (Ilse Asche), `walburga` (Walburga
  Schulz), `ottokar` (Ottokar Auzmuerzer), `hedwig` (Hedwig Geriat). Existing ones you'll want:
  `spiesskonig` (Mother), `zwischenzug` (grandmother), `leon` (father), `linder` (Moka), `luft`,
  `caviar`, `venus`, `manowar`, `khan`, `flight`, `flora`, `zange`, `director`, `reporter`,
  `announcer`, `itsuki`, `yuki`, `nurse`, `clerk`, `stranger`, `reporter`, `whisper1`/`whisper2`
  (squires), and new generic ones: `knight`, `guard`, `secretary` (the committee's), `negotiator`,
  `officer`, `minister`, `judge`. If you need another speaker, add it to `cast.js` with the Edit tool
  only (never rewrite the file; others edit it too), `noSocial: true`, and say so in your report.

### Meters (König's career only)
`honor` (her name in the house, 0–100, starts 60), `worth` (Self-worth, starts 82, degrades;
under 30 wins stop raising it; each point lost adds 2 Pressure), `pressure` (Lüft's Fracture
renamed: 100 ends the run as The Broken), `treasury` (House Treasury in thousands of euros; only
shown once she's Head; can go negative), `front` (the war, 0 French victory ↔ 100 German), and
the eight houses: `hBeowulf`, `hFritz`, `hLinder`, `hMuller`, `hAsche`, `hSchulz`, `hAuz`,
`hGeriat` (0–100). Core meters as everywhere: `stress`, `energy`, `money` (yen, personal),
`standing`, `renown`, `alcohol`, `gambling`, `mood`.

House changes in effects: write `m: { hBeowulf: 4, hFritz: -2 }`. While her mother lives König only
advises, so when a scene is about **her own** House Business or her own word at a session, the
change should be about half (write the half number; the mechanics already halve House Business).
Sizes: a session motion ±2–6 per house; a big story turn ±8–15; the rehab exposure crashes
Beowulf (−40) and drops Geriat (−15).

Shared events (no path) may never touch these meters: only the core ones. König's own events can.

### Flags: the contract between files
Set flags with `do: { flags: { x: value } }`. Read with `{ flag: 'x' }`, `{ flag: 'x', eq: 'v' }`,
`{ notFlag: 'x' }`. **Only set the flags your section owns** (marked ← below); read anyone's.

Set by the machinery (read-only for you):
- `sessionNow` (a committee session is due this turn), `sabotage` (`'beowulf'`…`'geriat'` when a
  house under 25% acts against her this turn, else false), `voteNow` (no-confidence vote due),
  `warMonth` (`'german' | 'stalemate' | 'french'`: how this month went at the front), `funeralAway`,
  `luftEnd` (`'canon' | 'crown' | 'home' | 'own'`, set at Late December 2004 before graduation, or
  at the recall), `luftHail` (`'free' | 'house' | 'tracen'`), `khanWithLuft`, `klFate`
  (`'together' | 'apart'`, a coin per run), `warEnd`, `crownRun`/`crownKept`/`crownLost`, `recalled`,
  `tried_alcohol`/`tried_gambling`, `endBy`, `failWhy`, `zRacing`, `worldNo1`.

By section (← = that section sets it):
- Prologue: `hearing` ← (`'shout' | 'silent' | 'codex'`), `stairsOath` ← (she swore to find out
  who), `stairsClue` ← (`'steel'`: she heard a steel sole click on the landing below).
- Mother: `motherDead` ←, `head` ←, `griefUntil` ← (absolute turn, ~8 turns after the death),
  `luftOath` ← (`'renewed' | 'revoked'`), `crowned` ←, `graveVisited` ←, `studySeen` ←,
  `knights` ← (`'raced' | 'faced'`), `trophySold` ←, `leonCalls` ← (count via `add`).
- Houses: `voteAt` ← (absolute turn of the last vote), `voteLost` ← (ends the run: The Broken),
  `viceFound` ←.
- Lüft: `luftShutOut` ← (she won't see König), `luftDrinking` ← (her habits, background),
  `klTogether` ← / `klBroken` ← (Khan × Lüft), `luftKnowsZange` ←, `luftChallenge` ←.
- Zange: `zKnown` ←, `zRoute` ← (`'luft'`: Lüft investigates · `'rehab'` · `'leash'` ·
  `'broken'`), `zRehab` ← (stage 1–6), `schoolExposed` ←, `zWithKonig` ← (she lives near König
  and follows her), `zKeitai` ←, `zSentRacing` ←, `leashUnpaid` ←, `sic_<id>` (set by the helper),
  `warStage` ← (1 once Venus is sent; the war section takes it from there).
- Romance: `partner` ← (`'caviar' | 'venus'`, once only; picking one closes the other),
  `venusVisit` ← (Venus is around this month, post-Program), `photo` ← (`'buried' | 'ran'`),
  `caviarGoodbye` ←.
- War: `warStage` ← (2–6), `venusSaved` ← / `venusLeft` ←, `warOn` (set by `M.warStart`).

### Helpers (import from `./mech.js` in your file)
- `{ do: { fn: sideline('venus') } }`: out for three years, rivalry locked at 100, sets `sic_venus`.
- `{ do: { fn: hurtNpc('luft', 6) } }`: a world racer out for N turns.
- `{ do: { fn: (ctx) => warStart(ctx.game) } }`: the war begins (recall if still in the Program).
- Romance stage: `{ do: { rstage: { caviar: 3 } } }` (cards show automatically).
- Bonds: `bond: { luft: 5 }`, `rivalry: { venus: 4 }`, `meet: ['zange']`.

### Pools and gates the machinery plays
- `social:<id>`, `evening:<id>`, `invite:<id>`, `gift:<id>:<tier>`, `race:after`, `canon`, `sleep`,
  `drink:machine|room|bar`, `call:home` (the Call Bavaria evening option), `craving:alcohol`,
  `craving:gambling`, `bet:won`, `bet:lost`, `stretch:start`, `noise:ambient` (none for König).
- Race scenes: `trigger: 'race_before'|'race_after'` with `{ inField: 'venus' }`, `{ raceId: … }`,
  `{ raceGrade: 'G1' }`, `{ lastRace: { won: true } }`, `{ castRace: { id: 'luft', won: true } }`.
- Sessions: `trigger: 'turn', group: 'session', when: { all: [{ flag: 'sessionNow' }, …] }`.
- Sabotage: `trigger: 'turn', when: { flag: 'sabotage', eq: 'fritz' }`.
- The vote: `trigger: 'turn', when: { flag: 'voteNow' }`, `once: false`, sets `voteAt`.
- War months: `trigger: 'turn', group: 'war', when: { flag: 'warMonth', eq: 'german' }`.

### Your file
Each section has its own file in `js/content/paths/zugzwang_konig/` that default-exports
`{ events, castLife, chatter, giftLines, diary, crises, dates }` (any you need). `index.js` merges
them. Don't edit another section's file, `index.js`, `mech.js` or `committee.js`; if you need a
change there, say so in your report.

## 3. The people, in König's career

- **König**: see §1. Seat 1 of the Star Exchange Program, Room 216 with Caviar (two doors from
  Lüft and Khan's 214), trained by Moka Linder. World No.1 from the first day.
- **Spießkönig** (Mother): strict but kind, instructions and praise in one breath. Alive until
  Late July 2003 (heart attack at her desk, 52; König made Head by fax at 03:12). While she lives,
  König advises and Mother decides. She lays the house's pressure on König.
- **Zwischenzug** (grandmother): b. ~1928, Head from 1962, headmistress of the Institute. The hard
  voice: postal chess, cold notes. Not on the committee; everyone listens to her anyway.
- **Leon Weber** (father): small and sore. Calls after the death, wants to help; she keeps him at
  arm's length and resents that he never fought for either daughter.
- **Moka Linder**: her trainer; stone-faced on duty, no contractions on duty, logically caring;
  owes Lüft. Becomes Head of House Linder after the Program, replacing his father Anselm.
- **Lüft**: her half-sister, a year younger, exiled after the stairs, Seat 7. In König's career
  she's a person König can reach or lose: rising racer (graded winner 2003, a G1 by 2004), habits
  König sees but can't change, hyperacusis. Calls König "Koni'" when it's warm. König can never be
  made to hate her, and never sends Zange at her.
- **Caviar**: roommate. Timid, friendly, sorry for everything, scared of fame, calls her parents
  at nine every night, sleeps with a lamp on. König and Caviar are both dense about their own
  feelings and do the most romantic things without noticing. Together only in 2004.
- **Venus Paques**: Royal Stables of Versailles, World No.2. Joyful, humble, keeps asking König to
  teach her; her joy is exactly why König can't stand her. Speaks German to Germans with a thick
  French accent. Comes to Japan for most big G1s during the Program.
- **Man O' War**: König's real Japanese rival, loud, popular, explosive, chases new things, drops
  the boring. Second to König in the 2002 Takarazuka. Rival turned friend. Texts in lowercase slang.
- **Zange Fesse**: the girl from the satellite school who pushed Lüft (on orders from Heinrich
  Beowulf and Geriat's purists, through the school). Broken German-English, hands behind her back,
  waits for permission, no self-worth. Worships König as the house itself, which König hates.
- **Khan, Flight, Flora**: lighter here (a few scenes each, chatter, mail). Khan is a vile zealot of
  the three goddesses who never wants Lüft hurt; Flight an abrasive inventor; Flora everyone's big
  sister and a gardener.
- **The committee heads** (`committee.js` HOUSES has each house's domain and tastes): give each a
  distinct, plain way of talking. Heinrich Beowulf: military, short, contempt for softness.
  Margarethe Fritz: smooth, press-minded, always a step ahead. Anselm Linder: tired, decent, proud of
  his son and won't say it. Konrad Müller: a theorist, talks in diagrams. Ilse Asche: dry, clinical.
  Walburga Schulz: blunt, practical, speaks for the staff. Ottokar Auzmuerzer: fussy, numbers and
  timetables. Hedwig Geriat: very old, very polite, certain about blood.

## 4. How you check your work

```sh
node -e "import('./js/content/index.js').then(m=>m.buildContent())"   # boots (duplicate ids throw)
node tools/check-content.mjs                                          # 0 errors in your file
node tools/sim.mjs 3 --path=zugzwang_konig                            # no crash
```

Other writers are working in the same folder at the same time. If a check fails in someone else's
file, ignore it and say so; fix only your own. Don't commit. Don't touch `tools/golden/`.

At the end, report: what you wrote (ids), any flag or helper you needed that doesn't exist, any
new speaker, any fact you had to invent (so Soup can check it), and anything you were unsure of.

## 5. Sections

Each section lists the scenes it owes. Write enough that a run feels lived in; where the brief says
"pool", write several so they don't repeat too soon (`cooldown`).

### A · Prologue and the Program's frame (`prologue.js`, `year1.js`)
- `prologue.js`: export `PROLOGUE` (six events, `konig.pro.1`–`6`, played in order before January
  2002). I. 04:30 at the Institute: König's morning, the squires, Mother, Lüft as the Duchess.
  II. The forty-one steps: from the floor above she hears the fall and sees nothing; runs down; finds
  Lüft; a door clicking shut below and a steel sole on the landing (`stairsClue: 'steel'`); swears
  to find out who (`stairsOath`). III. Her first committee session is Lüft's exile hearing: all eight
  heads in their first appearance; Lüft is always exiled; König's stance (`hearing`: shout / stay
  silent / side with the codex) sets Lüft's starting bond/rivalry and a few houses' start values.
  Mother lays the weight of the house on her. IV. The car at the gate (Lüft leaving). V. The WS
  invitation. VI. The farewell ceremony, bittersweet. Small stat choices like Lüft's prologue.
- `year1.js`: the Program's frame. Arrival at Tracen (Early January 2002): Seat 1, Room 216, Caviar
  meeting her, the Director, Linder; the empty Seat 7 and then who fills it (Lüft found at the
  gates; the shock); Japan, the dorm, the track. The houses naming their races in January (a short
  scene each year 2002–2004, flavor only; the machinery picks the races). Program-year openers for
  2003 and 2004. The graduation (trigger `'graduation'`, December 2004) and her last night at
  Tracen. A handful of `train` / `train:<stat>` and `rest` pool scenes for König, Linder scenes
  (`social:linder`, `evening:linder`). Write the hailing aftermath line if needed (the hail is
  forced: she is the house).

### B · Mother (`mother.js`)
- Calls with Mother while she lives (pool `call:home`, gated `{ notFlag: 'motherDead' }`), and
  after (who König calls when there's no one: Zwischenzug, the Institute, nobody).
- Foreshadowing she can notice and can't act on: a tired voice, a missed session, a letter in the
  wrong hand (2003, before July).
- The death: `at: { calYear: 2003, turn: 13 }`, priority 100. Sets `motherDead`, `head`, adds the
  trait `grieving` (`traits: { add: ['grieving'] }`) and `griefUntil` (absolute turn + 8; the
  absolute turn of Late July 2003 is 37, so 45). The fax at 03:12. Caviar in the other bed.
- The funeral trip (August 2003, turns 14–15; she can't race): the funeral, Leon, Zwischenzug, the
  committee in black. **The succession session** (the houses test her while she's raw: real choices
  with house effects). **The oath choice**: she renews or revokes Lüft's oath (`luftOath`).
  **Mother's study** (`studySeen`): letters showing Mother fought for Lüft, a page about König she
  never sent, the clock she had taken out.
- Leon, small and sore (a call after the death, one or two more later).
- Zwischenzug: postal chess and cold notes (mail, a scene or two).
- **The knights' doubt** (late 2003 or 2004): old knights won't follow a seventeen-year-old; race
  them at the Galopprennbahn or face them in session (`knights`).
- **The treasury crisis** (2004, once Head): sell an ancestor's trophy, cut a house's budget, or pay
  from her own winnings (`trophySold`; effects on `treasury`, houses, `money`).
- After the Program: **the grave**, a quick early visit on her first turn home (`graveVisited`;
  `trigger: 'turn'`, `when: { all: [{ phase: 'post' }, { notFlag: 'graveVisited' }] }`, priority
  high). **The coronation**: a dawn ceremony in the yard soon after (`crowned`; houses at 50%+
  attend, houses under snub it, by name). Both also fire after a war recall (`recalled`).
- House Geriat's quiet heir remarks (rare, 2–3 lines across the career).

### C · The committee (`houses_text.js`)
- `export const BUSINESS = { beowulf: { arrive, visit, envoy_linder, envoy_luft, envoy_zange,
  envoy, pay, gift }, … }`: arrays of single lines for House Business (mech.js `businessBeats`
  picks one). `arrive` = the first line on picking the house; `visit` = what going yourself looks
  like; `envoy_*` = how that envoy's visit went; `pay` = paying for something they want (Head);
  `gift` = a gift from her own pocket (before she's Head). 2–4 lines each, all eight houses.
- Sessions (`konig.session.*`, ~16): motions on real business (budgets, the knights, the satellite
  school's funding, press, uniforms, Lüft's name in the register, the stairs inquiry, travel, the
  kitchens…). Before the death they're by phone/fax from Japan and Mother decides (König's word moves
  a few houses a little); after, she chairs (by phone during the Program, in person in Bavaria).
  Gate with `{ flag: 'sessionNow' }`, `{ flag: 'head' }` / `{ notFlag: 'head' }`, `{ phase }`.
  Some `once: true`, some repeatable with `cooldown`.
- Sabotage, one or two per house (`{ flag: 'sabotage', eq: '<id>' }`): Fritz leaks, Auzmuerzer
  loses the luggage, Schulz's staff go slow, Beowulf's guard looks away, Geriat finds an old rule…
- The no-confidence vote (`konig.vote`, `once: false`, `{ flag: 'voteNow' }`): whip votes (spend
  treasury, call in favors, a speech with a check). Lost: `voteLost` (the run ends). Always set
  `voteAt` to the current absolute turn (`{ fn: (ctx) => { ctx.game.state.flags.voteAt = ctx.game.state.absTurn; } }`).
- A house's first time at 70%+ and first time under 25%: a short scene each (gate on the meter and
  a `notSeen`/`once`).
- The addiction found out (`alcohol` 60+, `once`): Honor and several houses crash (`viceFound`).
- The heads' recurring voices across all of the above.

### D · Lüft (`luft.js`)
- Lüft across the Program as someone König can reach: `social:luft`, `evening:luft`, chess with
  her, invites and mail (`castLife.luft`), chatter (`chatter.luft`), gift lines. Her bond/rivalry
  move by what König does. She's hostile or wary at first depending on `hearing`.
- Her rise: race_after scenes when she wins (`{ castRace: { id: 'luft', won: true } }`; her
  scripted days: the Kyoto Shimbun Hai 2003 and the Queen Elizabeth II Commemorative Cup 2004),
  König watching from the stands or beside her in the field.
- Her habits in the background (König sees, can't change; `luftDrinking` if they get bad).
- Khan × Lüft (`klFate` coin): scenes where König can push them together, keep them apart, or break
  them up, by her bond/rivalry with each (`klTogether` / `klBroken`).
- Lüft learns about Zange (big scene; differs for rehab and leash; `luftKnowsZange`; bond/rivalry
  move hard). If `zRoute` is `'luft'`, Lüft's side of it: she forgives Zange off-screen, Zange turns
  up around her as a friend.
- The graduation verdict: **one event, `konig.luft.verdict`** (already stubbed in `luft.js`; no
  trigger: a rule plays it right after the graduation, or it's queued after a war recall), branching
  with `if` on `luftEnd`: canon (she hails no one, stays on her own), crown (she'll come for the
  crown), home (she follows König to Bavaria), own (her own pick; `luftHail` says where).
- 2005: the challenge (`luftChallenge`) and the Krönungsrennen (late September 2005,
  `konigsstatten-kronungsrennen`): `crownKept` → she kneels; `crownLost` is the ending's job.
  Lüft at home in Bavaria (`luftHail: 'house'`), or letters from wherever she went.

### E · Zange (`zange.js`)
- The attack (`at: { calYear: 2003, turn: 16 }`, the Star Exchange Cup, König's own race, shortly
  after the funeral): a girl in white rams Lüft right beside König. Narrated race; König's choice
  (keep running / stop for her). `hurtNpc('luft', 8)`.
- The hospital: Lüft tells König about the girl she yelled at, and the flyer. König takes the flyer
  (she investigates) or lets Lüft investigate (`zRoute: 'luft'`, and Zange is never hers).
- The search (2–3 scenes: the satellite school, the room by the river, the Thursday payphone), the
  interrogation (Zange admits it; the order came through the school), and the choice:
  **rehab**, **leash**, or **break her** (`zRoute`).
- Break: brief, non-graphic; Zange hospitalised, the press catches a whiff, Fritz buries it (Fritz
  down), Honor and Self-worth down, Pressure up. Zange is gone.
- Leash: Zange near König, a cold shadow (`zWithKonig`); the monthly treasury drain is mechanical;
  a scene where König can stop paying (`leashUnpaid`, Beowulf turns cold). Sending her to race
  (`zSentRacing`). **The sic**: an order, leash only, at any rival with rivalry 60+, **never Lüft**
  (the option doesn't exist): `sideline('<id>')`, `m: { hBeowulf: 5, hFritz: -6 }`. At Venus, only
  with Venus rivalry 70+ and (Pressure 50+ or stress 80+), and never if `partner` is `'venus'`: that
  order sets `warStage: 1` and queues `konig.war.talks1` (`queue: { id: 'konig.war.talks1', in: 2 }`).
- Rehab: 4–6 scenes (Zange's trust, the payphone, the school behind the Institute, proof of the
  order: Heinrich Beowulf and Geriat's purists) and a session where König forces the closure
  (`schoolExposed`, `m: { hBeowulf: -40, hGeriat: -15 }`, Zange is hers: `zWithKonig`, `zKeitai`).
  Rehab life: a normal kid (keitai, small scenes). Not possible if `zRoute` is `'luft'`.
- `castLife.zange`, `chatter.zange` for her life near König.

### F · Romance (`romance.js`)
- Caviar, 2002–2004: the room, her nine o'clock calls, the lamp vs König's fan (the sleep routine:
  Caviar leaving the fan off costs König; Caviar learns), chess evenings, romantic moments neither
  of them notices, choices that push or hold back (bond, `rstage` up to 2). Together only in 2004:
  one late scene is the confession (`partner: 'caviar'`, `rstage: { caviar: 3 }`). No Make-a-move.
- Venus: race days in Japan (`race_after` with `{ inField: 'venus' }`), calls and mail between,
  Europe if König flies out. Bond only (rivalry can stay low). Together possible in 2004, long
  distance (`partner: 'venus'`, `rstage: { venus: 3 }`); in person after the Program (`venusVisit`
  for her visits; König to Versailles).
- One or the other: once `partner` is set the other route closes. If Venus: Caviar retires after
  2004 with a quiet goodbye where she almost says it (`caviarGoodbye`), friends by letter.
- **The photograph**: a tabloid catches König with her partner; Fritz buries it at a price, or she
  lets it run (`photo`).
- Dates (`dates`), romance-stage scenes, `castLife`/`chatter`/`giftLines` for Caviar and Venus.

### G · The cohort, the cameos and her days (`cohort.js`, `life.js`)
- `cohort.js`: Man O' War, the full rivalry turned friendship (the 2002 Takarazuka, the cafeteria
  table, race-day trash talk, mail in lowercase slang, the moment it turns). Khan, Flight, Flora:
  a few scenes each, chatter, mail. Canon cameos rewritten for König (pool `canon`, `once: true`;
  draw on `paths/eureka_luft/depth/canon.js` and `docs/canon/`; drop the Lüft-only ones). Need about
  25 so the 20%-a-turn roll keeps finding one.
- `life.js`: `mornings` (König's morning states, the routine), `eveningText` and `relocationText`
  (drink places at Tracen and in Bavaria for her), `sleep` pool (the fan), `drink:*` pool scenes for
  König (her first drink is a scene), `craving:*` for her, `diary` (König keeps a ledger, not a
  diary: terse), `refusals` (people who won't see her), `castLife` mail/invites/recap lines for
  Caviar, Khan, Flight, Flora, Man O' War, Linder in König's career, `chatter` for all of them.
- **Audit `js/content/events_common.js`**: every shared event plays in König's career too. Any that
  only make sense for Lüft (her ears, Ibaraki, Hisame as *her* trainer, Room 214, Khan as roommate,
  hyperacusis, adaptation, honor/worth/fracture meters) gets `path: 'eureka_luft'` added (that
  scopes it to Lüft without changing it). Write König versions where a pool would be left empty
  (outings, cravings, bets). `node tools/check-content.mjs` already flags `out.arcade` (it touches
  `adaptation`): fix that one this way.

### H · The war (`war.js`, `warmap.js`)
- The order is Zange's section. From `warStage` 1: `konig.war.talks1` (House Beowulf attends for
  König, since it was Zange; it ends in a shouting match), talks2 (Beowulf with armed security; the
  French negotiator shoves Heinrich; a guard shoots the negotiator), the press war (German and French
  papers proxy for the two houses), and **The Massacre of Strasbourg** (König attends; Venus is
  there with government officials; Beowulf's detachment massacres the French delegation whatever
  König chooses; she can save Venus (`venusSaved`, most of the rivalry gone) or leave her to die
  (`venusLeft`; retire her: `{ fn: (ctx) => { const n = ctx.game.state.world.npcs.venus; if (n) n.ret = true; } }`),
  then `warStart`). Space them a turn or two apart with `queue`.
- War months (`warMonth`): at least three each of German gains, stalemate and French gains, plus the
  academy at war, girls sent off to help, Beowulf and Fritz leaning on the government, the satellite
  school going public and taking in students. Darker race-day lines (`race_before`/`race_after`
  gated `{ flag: 'warOn' }`).
- The finals: German (`warEnd: 'german'`: the Bundeswehr takes Reims, France surrenders), French
  (`warEnd: 'french'`: the French army reaches Munich and raids the Akademi), peace (`warEnd:
  'peace'`: UN/EU talks seven months in, which König and Venus both push).
- `warmap.js`: `export function warMapText(game)`: a dense HOI-style text map in a window, about
  100×40 characters: France, Germany, Benelux, Switzerland; provinces shaded in glyph densities;
  rivers (Rhine, Moselle, Meuse, Seine), cities (Paris, Reims, Strasbourg, Metz, Munich, Stuttgart,
  Frankfurt, Brussels…), unit markers; a front line that moves with `game.state.m.front` (0–100);
  the front meter and the funding state underneath (`flags.warFundedAt`, `flags.warFunds`). White on
  black, monospace, no colour.

### I · After the Program and the endings (`post.js`, `endings.js`)
- `post.js`: Bavaria as Head of Estate in person: Moka becomes Head of House Linder (January 2005,
  replacing Anselm); the European season (King George vs Venus, Baden, the Arc; Venus beats her by a
  neck at the King George in canon); the committee across the table; the deadline (Late June 2006)
  coming; Caviar or Venus in her life if they are; scenes with Linder, Zange, Lüft (if home). A
  handful of race_after scenes for big EU wins and losses.
- `endings.js`: the beats for all nine (the `when` conditions are set; keep them). Soup's lines go on
  the war cards verbatim (already on the cards: keep them). The Uniter (Lüft at her side changes the
  text), the Broken (text by `failWhy`; alcohol has its own; a lost #1 darkens it), Canon (House
  Beowulf disbanded, its duties to House Linder under Moka), the Cruel (Lüft's Tyrant ending in
  König's key), the Ungovernable (with Caviar or Venus, a small town in northern Bavaria; the papers
  call them the top two), the Checkmated (she hands Lüft the ring and leaves Bavaria the same night),
  the Kaiser, the Penitent (the trial; the narration cuts off), the Forgiven (sweet ties with Venus).
