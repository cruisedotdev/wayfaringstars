# Writing content for Wayfaring Stars

Everything the player reads lives in `js/content/`. The engine (`js/engine/`) never needs to change to add scenes, characters, races or a new playable path. After editing, run:

```sh
npm run check     # static checks: speakers, conditions, ids, labels, flags
npm run endings   # every ending resolves and plays
npm run sim       # 20 headless full playthroughs (crashes + balance readout)
```

## Map

| File | What it holds |
|---|---|
| `config.js` | Rules: program requirements, race-entry renown, rewards, stipends, training gains, aging. |
| `stats.js` | The 6 stats, grade bands, aptitudes, running styles, core meters (energy, stress, vices…). |
| `cast.js` | Every speaker and NPC racer. `racer` = races in the world sim. `noSocial` = can't be befriended. `CHATTER` = idle social lines. |
| `houses.js` | Houses and their lore ancestors (inheritance factors). |
| `traits.js` | Traits and their race effects (`noiseSensitivity`, `noiseImmune`, `intimidate`…). |
| `races_real.js` | JRA 2003 graded calendar + international G1s (generated; edit by hand if needed). |
| `races_au.js` | AU-only races. |
| `art.js` | Text art blocks, referenced by key. |
| `events_common.js` | Events any path can get (outings, cravings, training, betting…). |
| `life.js` | Romance stage names, morning states, stat milestones, default evening lines. |
| `cast_ai.js` | The living cast: how often each character reaches out, who she seeks out, starting relationships, who notices a drink where. |
| `shop.js` | Shop items, gift likes and dislikes, sending money home. |
| `paths/<id>/` | A playable character: `index.js` (definition), `prologue.js`, `story.js`, `endings.js`, and `depth/` (evening, cast life, diary, voice; see Depth systems below). |
| `index.js` | Registers paths. Sealed paths appear in the menu as "coming later". |
| `records.js` | The New Game record wall: each path's sleeve symbol, colours and theme song (the theme also plays in races and on the ending screen). An entry keyed `theme:<cast id>` with only `cast` and `song` is a theme with no record (Venus Paques): it plays in races by the same rule. |

## Events

```js
{
  id: 'luft.y1.arrival',            // unique, path-prefixed
  title: 'ROOM 214', sub: 'Tracen Academy · Dormitory',
  art: 'gates',                      // optional art key shown on the title card
  card: true,                        // full title card first (default true); false = small header
  // ── when does it fire? (pick one) ──
  at: { programYear: 1, turn: 0 },   // fixed slot, fires at the start of that turn
  trigger: 'turn',                   // 'turn' | 'race_before' | 'race_after' | 'year_end' | 'expelled'
                                     // | 'graduation' | 'tier' | 'summit' | 'retire' | 'inheritance'
  pool: 'social:khan',               // drawn when the player does something; see pools below
  when: { meter: 'alcohol', gte: 20 },   // extra condition
  chance: 0.4, once: true, cooldown: 6, priority: 5, weight: 10,
  beats: [ ... ],
}
```

`once` defaults to `true` for `at`/`trigger` events and `false` for pool events.

**Pools:** `outing:quiet` `outing:town` `outing:night` · `social:<castId>` · `train` `train:<stat>` · `rest` · `work` · `clinic` · `craving:alcohol` `craving:gambling` · `bet:won` `bet:lost` · any pool a path action names (Lüft: `therapy`, `letter`).

Turn order: stipend → inheritance (program start / after hailing) → `at` events → up to 2 `turn` triggers → cravings → hub.

## Beats

A scene is a list of beats played top to bottom, one click each.

```js
beats: [
  'Plain narration.',
  '~ Quiet, dim, italic narration.',
  '!! Khan’s yell hits your ears.',        // noise quicktime event (see below)
  '--',                                     // a breath (divider)
  'khan: Dialogue from a cast id.',         // 'player:' or 'me:' = the path's own speaker
  { art: 'stairs', caption: 'optional' },
  { card: 'BIG CARD', sub: 'a subtitle' },  // waits for a click
  { do: { stats: { speed: 10 }, m: { stress: -5 } } },   // effects (shown as chips)
  { do: {...}, silent: true },              // effects without chips
  { if: { bond: 'khan', gte: 20 }, then: [...], else: [...] },
  { random: [[...beats], [...beats]] },
  { check: { stat: 'willpower', dc: 400 }, pass: [...], fail: [...] },   // visible % roll
  { label: 'loop' }, { goto: 'loop' }, { end: true },   // labels must be top-level
  { when: {...}, text: 'only if the condition holds' },
  { prompt: 'What do you do?', choice: [
      { text: 'Option', do: {...}, then: [...] },
      { text: 'Gated', req: { stat: 'charisma', gte: 300 } },       // shown locked with the reason
      { text: 'Hidden unless', req: {...}, hide: true },
      { text: 'Only if', if: {...} },                              // not shown at all otherwise
      { text: 'Gamble', check: { stat: 'intelligence', dc: 350 }, pass: [...], fail: [...] },
      { text: 'Said aloud', echo: 'The line your character speaks.' },
  ] },
  (ctx) => [...],                           // escape hatch: compute beats in code
]
```

Placeholders in any text: `{name}` `{first}` `{race}` `{place}` `{year}` `{house}` `{trainer}` `{director}` `{cast:konig}` `{m:honor}` `{flag:x}` `{stat:speed}`.

### Noise quicktime events (`!!`)

`'!! caption'` is a hyperacusis moment played as a quicktime event (engine/qte.js, ui/qte.js). The caption sits small above a waveform that swings between loud and quiet and scrolls past a marker; the player presses Space or clicks once, and the level under the marker decides the cost: a dead-quiet gap raises adaptation, low costs nothing, middling costs stress, the peak (or no press) costs stress and adaptation. Tuning is `config.qte`.

- Write the caption as calm narration that names the sound and where it lands: `'!! Khan’s yell hits your ears.'` Lüft doesn't shout about it. The checker warns on caps and on captions over 110 characters.
- Pacing. The prologue has three (hospital, plane, phone). After it, every two-month window (Jan–Feb, Mar–Apr…; `config.qte.window/min/max`) gets at least one and at most two, shared with races, and never two in one scene. Past two, a `!!` line plays as plain narration, so write captions that also read well as an ordinary line after the one before. A window that reaches its last turn with none gets an everyday noise scene from the pool `noise:ambient` (depth/noise.js: the radiator, a crow, the level crossing, the yard in Bavaria…), gated on where she lives.
- The first one ever (the hospital, in the prologue) runs 12 seconds and is followed by a grey note; every later one runs 6. Skip and auto never get past one: the event turns skip off and waits for a press or the timer.
- They stop once she's adapted (flag `adapted`, THE VOLUME KNOB at 70 adaptation; then `!!` plays as a dim line) or deaf (Silence; then `!!` doesn't play). Keep gating `!!` lines on hyperacusis anyway.
- `!!` only works in a plain string beat, not in `{ text: … }`.
- Races: the first noise hit of a graded race (crowd noise ≥ `config.qte.raceMinNoise`) is a quicktime event too when one is due, and its result scales that segment's noise penalty (`config.qte.race`). Every other hit resolves on its own with a commentary line. Captions are `NOISE_LINES` and `BOOT_LINES` in engine/racesim.js.
- A beat `{ text: '…', style: 'sys' }` is a small grey system note (used for the quicktime notes).

### Heartbeat quicktime events (`<3`)

`'<3 caption'` plays the heartbeat (engine/heart.js, ui/heart.js), after the closet minigame in Roblox Doors. Her heart beats in pairs, lub then dub, faster for a few seconds, then stops. Each beat is one half of the heart rolling in from its side (the two tides): the player presses left (Q, A, ←, or the left half of the box) or right (E, D, →, the right half) as that half lines up with the heart in the middle, within 180 ms (240 the first time). A beat let past, the wrong side, or a press with no beat near is a miss.

- The career's `path.heart` sets the costs: `{ meter, miss: { …per missed beat }, missCap, clean: { … }, window, max, thresholds, highAt, highChance, raceBefore(game, race), captions }`. König: each miss Pressure +2 and stress +2 (six misses at most), every beat clean Pressure −1 and stress −1; more pairs, and faster, as Pressure climbs. Discs get a plain one: misses stress +2, clean stress −1. A career with no `path.heart` reads the line as quiet narration.
- Written `<3` lines always play. The ambient ones (König: Pressure crossing 50 and 75, now and then above 60, at the gate before a house race or a G1) keep to `max` per `window` turns.
- `motion()` (König's committee, committee.js) plays one while the secretary reads the count; don't add another to that scene.
- Write the caption as calm narration about her body: `'<3 Your heart is going hard.'`, `'<3 You can hear your heart in your ears.'` At most one per scene, and only where it matters: it's a minigame, and it costs the player time. The checker warns on caps and on captions over 110 characters.
- `<3` only works in a plain string beat, not in `{ text: … }`.
- The first one in a save is the tutorial. `path.heart.intro` (optional; König has four lines) plays one line at a time over the box, blurred black, on click, Enter or Space. Then the first left half and the first right half each stop just short of the heart, the screen goes dark but for a light on that half, and a popup says what to press; nothing counts until both are pressed. The rest plays as normal. Discs get the two stops without the lines.
- Optional in `path.heart`: `rate(level)` (how often the ambient ones come by the meter, 0–1: König 0.45× under 25, 2.2× at 80+; with it, spacing replaces the window), `calm(game)` (fewer, slower beats: König's Cold Blood), `off(game)` (no heartbeats; `<3` lines read as quiet narration: König's Hollow).

### The chess read (`path.chess`)

engine/chess.js (the puzzle), engine/chessrules.js (the rules and a mate solver), ui/chess.js (the board); König's config is `features/chess.js`, her positions `features/chess_puzzles.js`. Before the races its `when(game, race)` picks, THE READ sets a real chess position: "White to move. Mate in 2." The player moves the pieces (click or drag). One wrong move gets one retry; a second ends it. `tier(game, race, { me, rival })` (1–5) picks how hard, from her strongest rival in the paddock; she gets a puzzle she hasn't had yet. Solved: nothing changes. Failed: race-day stats × (1 + `fail`). With `hint` (a stat over a line), a HINT button gives one short hint a move. With `helper(game)` → `{ mode: 'hint' | 'answer', name, color, lines, seed, marks }`, someone puts the hint (or the move itself) up before each of her moves, in their colour, and marks `marks` squares on the board, one of them where the move goes: König's Parcae, from bond 40 (3–4 squares), 60 (2) and 80 (the move, 1). The io answers `chess(spec)`; BotIO plays it through the same engine. A path without `chess` never sees it.

A puzzle is `{ id, name, source, tier, n, fen | pgn + ply, line, quiet? }`: `line` is the book solution with both sides' moves in SAN, and any other move that still mates in time counts too. Take positions from real games or published problems, never make them up, and run `node tools/chess-check.mjs`: it proves each one is a forced mate in exactly `n`.

### One more action (`path.extraAction`)

`extraAction(game)` → true: after the day's action the hub opens once more (never after a race or a rest; once a turn), with `extraActionText` as the note. König: Sleepless.

### Agnes Khan's own hooks (all optional; the engine ignores them when a path has none)

Her files are in `content/paths/agnes_khan/`. `mech.js` holds the numbers, `eejee.js` the commands, `rites.js` the church, dreams and pushing, `war_mech.js` and `horror_mech.js` the two hubs. Her browser parts are in `ui/khan/`. Facts to keep straight are in `docs/khan/FACTS.md`.

- `path.turnMode(game)` → null, or a function that plays the whole turn its own way (the Holy War, the horror). It gets `{ endTurn, skipTurn, drainCards, beginTurn }`. `skipTurn` lets a half-month go by unseen.
- `path.night(game, evening)` → the event for tonight's dream, or null. The night is its own step, so a reload comes back to it.
- `path.eveningOptions`: `[{ id, label, desc, when, req, reason, event | pool }]`, more evenings (the vigil).
- `path.shimmerAt(game, sel)` → words if this button is the one Eejee wants, else null. On a choice option, `eejee: 'darley'` (or `godolphin`, `byerley`) lights it, and `words: [...]` are what floats over it. `path.onEejee(game, option, obeyed)` → effects.
- `light: '#c33'` on an option makes it a colored light. `{ text, tint }` is a line in a color. A cast entry's `tint: true` does it for everything she says. `path.speakerName(game, id)` → `{ name, short }` renames a speaker as the game goes.
- `{ fx: 'dream', on: true }` is an effect in the browser, and `{ widget: 'village', spec, done: (ctx, result) => beats }` is a small game inside a scene. A bot plays `spec.bot`.
- The horror's own effects and widgets are in `ui/khan/horror.js` (`HORROR_FX`, `HORROR_WIDGETS`), and what they may and mayn't do is in `docs/khan/HORROR2.md` §3 (then `HORROR3.md` to `HORROR10.md`, and the later one wins). The ones that scenes use:
  - `{ fx: 'wrong', n }` how wrong the interface is on night n · `{ fx: 'tab', title, away }` · `{ fx: 'clip', line }` what copying gives them · `{ fx: 'paper', which }` a fake Notepad window with a text from `horror/files.js` (only `you` downloads) · `{ fx: 'photo' }` · `{ fx: 'crash', message, lines, wait: true }` · `{ fx: 'restart', wait: true }` · `{ fx: 'smear', ms, wait: true }` · `{ fx: 'buttons', mode: 'silent' }`
  - `{ fx: 'snd', name, v, pan, far, n }` a sound (`ui/khan/snd.js`: made in code, except the snow, the pump, the breathing, everything in `house.mp3` (indoor steps, the milk, the doors), the screams, the knocking and everything else at the last night's door, `cart` and `eggs`) · `{ fx: 'voice', id }` a recorded line · `{ fx: 'hum', bed }` · `{ fx: 'silence' }`
  - `{ fx: 'dawn', secs }` black, then it gets light, slowly, and then the page is there · `{ fx: 'dark', on: false }` the page comes back after the black has taken it (`ui/khan/dark.js`, which only the door starts) · everything that breaks up on the screen is `ui/khan/virus.js`
  - `{ fx: 'nerves', n }` one small thing somewhere in the middle of the night, or nothing (`ui/khan/page.js`; every night starts with it)
  - widgets that play the real game on a copy of it that's thrown away (`ui/khan/double.js`): `morning` (`{ turns }`, her own menu) and `anyrace` (an ordinary race). Nothing's saved while they're on
  - widgets that are one long walk (`ui/khan/maze.js`): `doors`, `toobig`, `bend`, `tapenight` (`{ no, title, pages, room, look, sees, hint, odd, more }`), `milk`, `late`. `tapenight` is a whole night with a tape: getting up, the corridor, and watching it on the television, with the answers on the player’s own screen (`tape.js` plays it, with `spec.on`). `E.carry(items, { at, k, ry, rx })` puts something in her hand from one place into the next, until `E.carry(null)`. `row` is the road to her house. A walk's pieces are in `halls.js`, `odd.js`, `school.js`, `grounds.js`, `annex.js`, `street.js`, `stands.js`, `officials.js` and `under.js`, the one with the lamp is `lamp.js`, and the ones that are hard work are in `strain.js`. Every one of them has a version in words, for when there isn't any WebGL
  - how she moves in all of them (steps, tilts, breathing) is `ui/khan/body.js`. `cam` is where she is, and what's drawn is seen from `V.body.pose()`, so never put a bob into `cam` yourself. `V.body.kick({ f, y, pitch, roll })` pushes her, and `V.body.scare(k)` makes her breathe faster
  - widgets: `tape`, `emptyhub`, `slots`, `norace`, `mirror`, `letter`, `pray`, `replay`, `falsetitle`, `names`, `quota`, `village`, `picture`, `door` (`ui/khan/door.js`: notes under the door, one visitor at a time; gives back `{ open: id }`, `{ left }`, `{ lights }` or `{ shut }`, and `sent`, the ids that were sent away), `room` (Room 214 or the kitchen, before a tape), `corridor`, `box`, `seat` (the canteen, with somebody in her place). `norace` is run in first person (`ui/khan/run.js`), and `raceWidget` in `nights.js` is what it is without WebGL. A tape line with `heard` is spoken as that and written as `t`
- The tapes' voice is recorded ahead: change a line in `horror/tapes.js`, then run `tools/tape-voice.py` (it says how at the top), which rewrites `assets/horror/*.mp3` and `horror/voice_index.js`.
- Bars: `fine: true` on a meter keeps fractions when a gain is scaled. `path.gainScale(game, meter)` and `path.bondScale(game, id)` multiply rises. `bondWords: [up, down]` on a cast entry shows words where the bond's number would be.
- The world: `state.world.lift = { id, beat }` is the one runner who may pass the five. `npc.push` multiplies her form. `path.fieldMods(game, race, field)` changes the others at the gate, `path.fixResult(game, race, result)` can set a finish, and `path.hooks.worldResults(game, results)` sees what the named cast did.

### Music cues (`{ cue }`) and ambience

`{ cue: 'assets/soundtracks/X.mp3' }` starts a track at that moment in the scene (ui/score.js). It plays through once, over every screen after it; a racer's theme pauses it and it picks up on the next screen without one. While it plays, the bars of the race visualizer rise behind whatever screen is up. Only the browser plays it. A path's `ambience(game)` → a URL or null loops that track (at `ambienceVol`, 0.7 if unset; muffled by a low-pass at `ambienceMuffle` Hz if set) for as long as it returns it, under everything but themes and cues: König's war.

### Vote beats (`{ vote }`) and choice tags

`{ vote: { title, seats: [{ id, name, short, vote }], head: { name, vote }, fors, ags, abs, tie, tieText, carried, won } }` plays a committee count: in the browser a semicircle of seats that fill in one by one (ui/vote.js), elsewhere the FOR / AGAINST / ABSTAINING lines. `vote` is `'for'`, `'against'` or `'abstain'`. König's `motion()` builds it; you don't write one by hand.

A choice option can carry `tag` (a short label under the button) and `tagTone` (`'for'`, `'against'`, `'abstain'`, `'other'`: its colour). König tags every option of a choice that leads to a motion itself (committee.js `addVotePreviews`): In Support, Against, Abstain, Other.

### Panel tables (`{ list }`)

A panel block `{ list: [{ name, desc, right, tone, act: { label, run(game), off } }] }` is a table: the name, or its button, in the first column, so every row starts at the same place; `desc` in the middle; `right` (numbers) on the right. `off` disables the button and says why. A panel action shown in a row is marked `inline: true` in `actions(game)`, so it isn't repeated under the panel (the bots still find it there).

### König's feature modules

Round three's König features each live in `paths/zugzwang_konig/features/<name>.js` and are merged by its index.js (scenes, rules, panels, day actions, hooks, race-day mods, check penalties, traits): see `features/index.js` for the list. That's König's own arrangement, not an engine feature.

## Conditions

```js
{ stat: 'willpower', gte: 300 }   { roof: 'speed', gte: 700 }   { meter: 'honor', lt: 40 }
{ flag: 'oath' }   { flag: 'losses', gte: 3 }   { notFlag: 'x' }
{ bond: 'khan', gte: 60 }   { rivalry: 'konig', gte: 75 }   { met: 'konig' }   { romance: 'khan' }
{ trait: 'silence' }   { notTrait: 'silence' }
{ phase: 'program' }   { programYear: 2 }   { careerYear: { gte: 2 } }   { calYear: 2003 }
{ turn: 13 }   { month: 7 }   { half: 'early' }   { age: { gte: 20 } }
{ status: 'solo' }   { hail: 'house' }   { injured: true }   { money: { gte: 5000 } }
{ wins: 'G1', gte: 1 }   { wins: 'graded', gte: 2, scope: 'year' }
{ rank: 'world', lte: 3 }   { peakRank: 'world', lte: 10 }   { tier: { gte: 2 } }
{ lastRace: { won: true } }   { lastRace: { grade: 'G1', placeLte: 3 } }   { lastRace: { beat: 'konig' } }
{ seen: 'event.id' }   { notSeen: 'event.id' }   { chance: 0.3 }
// race_before / race_after only:
{ raceKind: 'debut' }   { raceGrade: ['G1', 'G2'] }   { raceId: 'arima-kinen' }   { marquee: true }   { inField: 'konig' }
{ all: [...] }   { any: [...] }   { not: {...} }   { fn: (ctx) => boolean }
```

Operators: `gte gt lte lt eq ne in`. Unknown keys throw — `npm run check` catches them.

## Effects

```js
{
  stats: { speed: 10 },  roofs: { all: 20 },  m: { stress: -5, honor: 3, money: 20000 },
  mood: 1,  flags: { oath: true },  add: { losses: 1 },
  meet: ['khan'],  bond: { khan: 6 },  rivalry: { konig: 4 },  romance: { khan: true },
  traits: { add: ['silence'], remove: ['hyperacusis'] },
  apt: { long: 'A' },  style: 'closer',  injury: { name: 'Sprain', turns: 3 },  heal: true,
  queue: { id: 'some.event', in: 2 },  log: 'text for the log',  ending: 'luft.end.lost',
  fn: (ctx) => { /* anything */ },
}
```

Stats respect ceilings (roofs). Vice meters (alcohol, gambling) show as levels, never numbers.

## A new path

Copy `paths/eureka_luft/` and edit `index.js`:

- `start` — stats, roofs, aptitudes, style, traits, meters, bonds, flags.
- `meters` — path-only meters shown in CONDITION (`display: 'bar'`, `danger: true` turns red).
- `prologue` — event ids played in order before enrollment (6 pre-enroll turns).
- `events` — everything else; `endings` — evaluated by `priority`, first `when` that matches wins; one without `when` is the fallback.
- `hooks.raceResult(game, rec)` / `hooks.turnEnd(game)` / `hooks.turnStart(game)` — return effects.
- `actions` — extra hub buttons (`req`, `hide`, `text`, `effects`, `pool`).
- `inheritance.sources(game)` — `[{ id: ancestorId, strength }]` (Lüft's comes from an oath, not blood).
- `socialGate` — who can't be socialized with yet, and why.
- `hailOptions` — graduation choices that replace or add to the defaults (house / Tracen).
- `careerStart.level` — `{ meter: level }`: where a vice meter sits when the Program starts, whatever the prologue did (levels count from 0, so with five levels, 2 = 40–59). The prologue's value picks the spot inside the band.

Optional fields a career can set (all added for König in 2.1.2; Lüft's career uses none of them,
so a path without them plays as before):

- `content` — per-career overrides of shared data, applied when a game starts (`contentFor` in
  `engine/game.js`): `{ cast: { luft: {...} }, castAI, noticeTable, startRel }` merge per id;
  a function (`worldScript: (list) => list`) replaces that table. `scopedChatter: true` uses only
  this path's `chatter`, not the cast's own idle lines.
- `start.careerYear` (a career that begins mid-way), `start.career` (`races`, `debuted`, `tier`,
  `marks`: a record from before the game), `playerStar: { floor }` (world-points floor, like the stars).
- `noProgramReview` (no year-end review; she always passes), `noRetire` (no retire action, no post
  review), `hideVices` (a vice meter shows once `flags.tried_<meter>` is set), `drinkOptionAt`
  (alcohol level for the evening drink option), `hideActions: ['work']`.
- `trainMult` (number or `(game) => number`), `gainScale(game, meterId)` (multiplies meter gains),
  `raceDayMods(game)` (stat modifiers on race day), `travelCost(game, race)`,
  `intlInProgram(game, race)` / `intlReason` (abroad during the Program), `raceLock(game, race)`
  (a reason string blocks the race), `castTravels(game, npcId, race)`, `castWantsRace`.
- `hooks.afterAction(game, sel)` — effects after any hub action.
- `deadlines(game)` → `[{ head, away, label }]`: this career's own deadlines for the goal warnings
  (engine/progression.js `goalWarnings`: three turns and one turn out, `away` in turns, only what
  isn't met yet). The Program's goals and a disc's objectives with a deadline are warned for already.
  König: the house races, the year's minimum, the 90 by June 2006.
- Assigned entries (engine/entries.js `assign(game, raceId, year, by)`): someone else enters her.
  No deadline, no withdrawing, travel paid, and a clashing entry of hers is dropped without a
  penalty. On race day every other day action is locked (free actions stay open), if she can run
  it. König's houses enter her for their races this way.
- Hub: `goal(game)` (replaces the goal window), `statusLines(game)` (extra CONDITION rows),
  `panels: [{ id, label, text(game), actions(game) }]` (buttons in a window titled `panelsTitle`
  that open a monospace text panel; each action is `{ label, run(game) → toast text }`).
  Meters can be `display: 'value'` with `unit`/`k`, and `show: <condition>`.
- `actions: [{ id, event, ... }]` — an action that is only a scene (plays `event`).
- `skipShared: [eventIds]` — shared (pathless) events this career leaves out; other careers and
  discs keep them. The checker then lets those events use meters this career lacks.
- `callHome.label` / `desc` / `title` may be functions of the game (König: "Call Japan" once she
  lives in Bavaria).
- A hidden meter (`display: 'hidden'`) can still show change chips with `chip: true`.

Then register it in `js/content/index.js` (replace its sealed placeholder). Its record on the New Game wall comes from `records.js`; a path with no entry there gets a sleeve with its initial and no music.

## Depth systems (evening, living cast, money, the voice)

Each turn now runs: **turn start** (stipend/rent/interest, morning state, withdrawal, entry dread,
the cast's own turns, events, cravings) → **hub** (free actions, then one day action) → **evening**
(one more choice) → **turn end** (world, bets, vices, debt, diary, month-end recap). Engine files:
`engine/evening.js`, `engine/castsim.js`, `engine/life.js`, `engine/vice.js`, `engine/economy.js`,
`engine/entries.js`, `engine/romance.js`, `engine/inbox.js`.

Lüft's depth content lives in `js/content/paths/eureka_luft/depth/`, one module per area. Each
default-exports `{ events, castLife, giftLines, chatter, crises, diary, voice, dates }` (all
optional) and `depth/index.js` merges them into the path.

### Event pools the engine plays

| pool | when | ctx extras |
|---|---|---|
| `invite:<id>:<kind>` · `invite:<id>` | you accept someone's invitation for the evening | `target`, `invite {from, kind, text}` |
| `evening:<id>` | you drop by someone's room in the evening | `target` |
| `gift:<id>:<itemId>` · `gift:<id>:<tier>` | you give a gift (tier: love/like/neutral/dislike/repeat) | `target`, `gift {id, name, tier}` |
| `date:<placeId>` · `date` | an evening date (romance stage 3+) | `target`, `date {id, name, price, tier}` |
| `drink:machine` · `drink:room` · `drink:bar` | drinking in the evening | `where` |
| `call:home` | calling Ibaraki | |
| `home:letter` | a couple of turns after sending money home | |
| `intro:<a>:<b>` · `intro` | introducing two people (CHA 200+) | `pair [a, b]`, `introOk` |
| `sleep` | rarely, on an early night | |
| `race:after` | after every race, after `race_after` triggers | `race`, `lastRace` |
| `canon` | at turn start, after `turn` triggers, with chance `config.canon.chance` (0.2) | |
| `parcae` | the Ask Parcae action (Lüft) | |
| `social:<id>` · `craving:<vice>` · `bet:won`/`bet:lost` | as before | |

The engine applies the base effects for these (bond, stress, money) itself, so a pool event only
needs its own extra effects. Keep evening scenes short: 3–8 beats.

### Romance stages

`rstage` 0 Roommates → 1 Thorn in your side → 2 Something there → 3 Together → 4 Steady. Separate
from bond, shown in BONDS, and every rise shows a full-screen card. `{ romance: 'khan' }` (old
condition and effect) means stage 3+. Stage 0→1 is automatic once rivalry passes 20. Content
moves the rest: `{ do: { rstage: { khan: 2 } } }` raises her to at least stage 2 (never lowers);
`'+1'` / `'-1'` move one step; `'=1'` sets it exactly (use that to knock it back). "Make a move" in the evening plays `path.romances.khan.yes`
when stage ≥ 2 and the `ready` condition holds, otherwise `.no` and a 6-turn cooldown.
The turn a stage last changed is kept in `bond.rstageAt` (absolute turn), for "together for N
turns" checks.

Turn-trigger events can share a `group` (e.g. `group: 'khanArc'`): at most one event from a group
plays in a turn, so a character's arc beats don't stack. `socialGate.<id>` (path data) locks a
person in See someone and Social with a `reason` (and stops Linder's invites). `relocation: { when,
with: { id: true | cond }, reason, drinkLabels, drinkTitles, eveningText }` moves the player (Lüft home in
Bavaria): only the people in `with` are around; the rest are locked with `reason`. With `mail: true` they can still
write, but only the `mail` entries marked `far: true`.
Cast listed in `path.goneAfterRetire` count as "Moved away" (not `here`) once their `retireAfter`
year has passed.

### New conditions

```js
{ rstage: 'khan', gte: 3 }        { suspicion: 'khan', gte: 3 }   { lied: 'khan' }  // lied to her before
{ rel: 'flora:khan', gte: 40 }    { castStress: 'caviar', gte: 60 }   { castMood: 'manowar', lte: -1 }
{ castRace: { id: 'caviar', won: true, grade: 'G1' } }   // something the cast did on the track this turn
{ owned: 'earplugs' }   { has: 'mandarins' }               // upgrade owned / gift in inventory
{ dry: { gte: 4 } }     { withdrawal: { gte: 1 } }          // turns without a drink; withdrawal stage 0–3
{ hangover: { gte: 1 } } { morning: 'stairs' }  { slept: 'early' }  { drank: true }   // drank today
{ here: 'khan' }   // she's where the player is (see path.relocation)
{ lastRace: { won: true, recent: 2, intl: true } }   // recent: within 2 turns; intl: abroad
{ stressTier: 'strained' }  // steady (<40) · frayed (40+) · strained (60+) · breaking (80+); also { in: [...] }
{ registered: 'tenno-sho-autumn' }   { target: 'khan' }   { inviteKind: 'roof' }   { datePlace: 'roof' }
{ gift: 'incense' }   { giftTier: 'love' }
{ meter: 'worth', lt: 25 }   // Lüft's hidden self-worth (0–100, starts 18)
{ meter: 'debt', gte: 50000 }
```

### New effects

```js
{ rstage: { khan: '+1' } }   { suspicion: { khan: 2 } }   { lied: 'khan' }   { rel: { 'flora:khan': 5 } }
{ castMood: { caviar: -1 } }  { castStress: { flight: 20 } }
{ linger: { stress: 2, turns: 4, label: 'The letter' } }   // stress every turn for a while
{ raceMod: { noise: 0.7, stats: { willpower: 1.03 }, label: 'Khan prayed at the gate' } }  // next race only
{ inv: { mandarins: 1 } }  { own: 'earplugs' }
{ mail: { from: 'khan', text: ['line one', 'line two'] } }   { invite: { from: 'flight', kind: 'hangar', text: '…' } }
{ peek: 'KHAN · Pray → Eureka Lüft (62)' }   { diary: 'a line in her diary' }   { card: { title, sub } }
{ m: { worth: 2, debt: -30000 } }
```

### Choices

```js
{ text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'You can’t make yourself say it.' }
{ text: 'Tell her it’s fine.', kind: true }   // a kind reply: costs stress when Frayed or worse
```

Locked choices stay visible. With `lockText` the reason is shown in her voice instead of the
requirement. Charisma checks are harder when Frayed or worse (the UI shows the label).

### Path data

- `castLife.<id>`: the words for the living cast (profiles in `content/cast_ai.js`):
  - `invites: [{ text, kind, when, weight }]` the invitation line ("Khan bangs on the wall: roof, now.")
  - `mail: [{ id, text: string | [strings], when, once, cooldown, weight }]` keitai mail. Each string
    in an array is a separate message. Khan uses too many emoji; Flight sends three, then "nvm";
    König sends one word.
  - `hesitateMail`: mail sent when she wanted to invite you and talked herself out of it (Flight).
  - `goals: [{ text, when }]` what she's after this month (shown in the peek/recap).
  - `lines: { see: { <otherId>: [...], _: [...] }, train: [...], rest: [...], out: [...] }`
    recap lines for what she did with her own turn; `{a}` = her short name, `{b}` = the other's.
- `giftLines.<id>`: `{ love, like, neutral, dislike, repeat: [lines], items: { <itemId>: [lines] } }`.
- `chatter.<id>`: extra idle lines for Socialize and evening visits; `{ when, text }` lines are
  preferred when they match (wins that echo, romance stages, her state).
- `crises: [{ id, cast, when, need, event, missed, missedMail, turns }]`: a cast member's own bad
  turn. If `need` holds you get `event` (queued now), otherwise you hear secondhand (`missed`
  event next turn, and/or `missedMail`). Fires once.
- `diary: [{ id, when, text | [texts], weight, priority, cooldown (30), once, tone }]` one entry is
  written at the end of each turn if any match; highest priority tier wins.
- `voice: [{ text, when, after: [castIds], weight }]` the inner voice (`voice:` speaker, "???").
  It cuts in uninvited after someone else's line in story scenes, at most once a scene, more often
  when self-worth is low, stress high, or she's drinking. Lines with `after` only follow that speaker.
- `dates: [{ id, name, price, loud, taste: { khan: 'love' }, desc, line, when }]`.

### Depression and Numb (Lüft)

Lüft is `depressed` from the start of the Program (`luft.depr.onset` in depth/depression.js adds
the trait). While it lasts every stress gain is doubled, and turn events in depression.js force a
coping choice (drink, stay in bed with `lose: 'day'`, gamble, run herself into the ground). It
lifts four ways, each a scene in depression.js: Khan reaching Together, adaptation over 90,
beating König in a race, or OVERLOAD's "Turn it all the way up" (she goes deaf; `depressed` becomes
`numb`). While `numb`: stress gains are halved, positive bond gains halved, self-worth can't rise;
the evening has "Go looking for trouble" (pool `evening:trouble`), and races offer the reckless
tactics "Go through them" (corner) and "Past the redline" (stretch), which risk a stewards'
inquiry or a torn hamstring.

Effect `lose: 'day'` from a turn-start scene skips that turn's day action ("You lost the day");
the evening still happens.

A choice with `req` + `lockText` renders like any other choice. Hovering it greys a circle under
the cursor and shows the lockText there, labelled with the player's name, in the inner voice's
wobbling hand: write lockText as her talking herself out of it. The inner voice (`???`) only
speaks once `path.innerVoice.when` holds (for Lüft, from her first scripted line in prologue IV,
which sets `voiceAwake`).

### After the Program

`path.onHail(game, hail)` runs at the hailing; Lüft's sets `flags.khanFollowed` to the hail when
Khan is Together or Steady (she hails whoever Lüft hails). Tracen alumnae stay at the academy rent
free; hailing no one means a flat (¥90,000, halved by `path.rentShare` when Khan moved in);
expelled (`solo`) means a room of your own at ¥70,000. Under the house hail `path.relocation` puts
Lüft in Bavaria with König and Linder; Khan is there if she followed, or December–February when
her bond is 50+.

`path.circuitFor(game, id)` can move a cast racer's world-sim circuit at the new year (Khan races in
Europe once she follows Lüft to the house). `WORLD_SCRIPT` in cast.js fixes results of named races:
2005: Venus Paques beats König in the King George by a neck, then König beats her in the Arc by half a length (applied only when the player isn't in the race; post.js reads results from `s.lastCastResults`).
Khan can't say yes before the third Program year (`ROMANCES.khan.ready`, the rooftop scene and
THE BOX all check `careerYear`), so the first two years are the slow burn (depth/romance.js).

### The climb to World No.1

The world's top five are cast racers with `racer.star: { rank, floor }` (König, Venus Paques,
Man O' War, T.M. Opera O, Strike Providence). On the board each has at least her `floor` in points
(scaled down before 2005, rising 2% a year after), less a dent each time the player beats her.
After the Program:
- **Scalps**: finishing top 3 with one of the five behind you pays `config.world.scalp[rank]`
  extra points and dents her by `dentShare` of it for a year. `flags.scalp_<id>` counts them. The
  first time each is beaten, every roof rises (`firstScalpRoofs`) and trigger `'scalp'` plays
  (gate on `{ flag: 'scalp_<id>', eq: 1 }`, `once`).
- **Rank marks** (`world.marks`): first time inside each, every roof rises; trigger `'rankmark'`
  with condition `{ mark: N }` (only the best mark crossed that turn plays).
- **Roofs** after the Program rise by `trickle` each month and `newYearRoofs` at New Year (instead of
  the age table), plus marks, scalps and camps.
- **Summer camp** (action, June–August, once a year): `config.camps`; pool `camp:<id>`, condition
  `{ camp: id }`.
- **Rank pressure**: `world.pressure`, stress per turn near the top.
- **Summit**: World No.1 plays trigger `'summit'` and ends the game: the ending resolves as usual,
  then ui/finale.js shows the board, the road (rank history), the five, stat growth and
  `path.epilogue` ([{ who, when, text }], first match per person) under `path.summitTagline`.
- The five also travel to marquee G1s abroad after 2004 (world.js `starTravels`).

### Stress pressure, bonds and friendship

`config.stress`: Depressed doubles gains (`game.scaleGain`); **bad stretches** start at random
(`stretch.chance` after `gap` turns), last 3–4 turns, add `perTurn` stress each turn and blunt
relief (`stretchRelief`). Pool `stretch:start` plays at the start; condition `{ stretch: true }`.
`config.bondGain` scales every positive bond change; `stress.trustBond` is the bond at which time
with someone lowers stress. `config.friendship.levels` names bond levels and sets the training
bonus beside a partner; Trusted and up is friendship training (pool `train:friend`, context
`target`). Partners are any met cast racers who are around (`presence`). The evening Drink option
only shows from `config.drinkOptionAt` alcohol.

### NPC romance (König × Caviar)

`flags.kcFate` ('together' | 'apart') is rolled once per run in the path's `hooks.turnStart`.
`flags.kcTogether` keeps Caviar racing (path `retireYear`, `circuitFor`: Europe from 2005) and puts
her in Bavaria (relocation); `kcBroken` undoes it. `retireYear(game, id)` in conditions.js is the
one place retirement is decided.

### Canon cameos

Where the Umamusume cast is in 2002–2005, in small scenes: `paths/eureka_luft/depth/canon.js`,
from the author-approved proposals in `docs/canon/` (`proposals*.mjs`, `round*_marks.json`, the
marked DOCX files). Most are in pool `canon`, `once: true`: each turn has a `config.canon.chance`
roll to play one, so a run sees some and never all of them. Give an item with a short window (one
month, one race day) `priority: 1` so it wins the roll when it's live. The `news.*` items in
`events_common.js` share the pool. Scenes that belong to an action go in that action's pool
(`train`, `outing:town`, `clinic`, `drink:bar`, `race:after`…), `once: true`.

The canon speakers and racers are in `cast.js` (all `noSocial`). The world racers (Kris S, Gimlet,
Neo Universe, Still in Love, Rob Roy, Orfevre) peak below the top five, and `WORLD_SCRIPT` gives
them their real wins only in races the main cast isn't scheduled for. Dream Journey's payment plan
sets `flags.debtPlan`: no interest, `config.debt.planPayment` (¥20,000) off the debt each month.

Gold Ship is never in the game. Only Stay Gold and Neo Universe may say “horse”.

### Placeholders

Also `{target}` (`{target:short}`), `{gift}`, `{date}`, `{money}`, `{debt}`.
