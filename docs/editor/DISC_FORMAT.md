# The `.wayfarer` disc format (format 1)

A disc is a zip:

```
manifest.json     what the shelf needs without opening the disc
disc.json         every section, one JSON object
assets/…          MP3s (the theme, character themes), stored uncompressed
```

Code: `js/disc/format.js` (version, sections, migrations), `js/disc/zip.js` (zip read/write over
`CompressionStream('deflate-raw')`), `js/disc/compile.js` (`compileDisc(disc, base)` → a world),
`js/disc/check.js` (the content checker, shared with canon), `js/disc/io.js` (`readDisc`,
`writeDisc`, `validateDisc`). Tool: `node tools/disc.mjs check|pack|unpack|play <file>`.
The test disc is `tools/discs/test-disc.json`.

One `disc.json`, not a file per section (§9 default): one parse, one diff, and the DOCX route
works on the scene text either way.

## manifest.json

| field | |
|---|---|
| `format` | disc format number (this document: 1) |
| `id` | the disc's UUID (same as `meta.id`) |
| `title`, `author`, `version` | from `meta` |
| `access` | `open` or `play-only` (a soft lock the editor respects; the zip is still readable) |
| `minGame` | the oldest game version that can play it (`2.0.0`) |
| `basedOn` | credit line when the disc started from another (template, someone's disc) |
| `created`, `updated` | ISO times |
| `hasCode` | true when `advanced` has code components |
| `sizes` | bytes per asset |

A disc whose `format` is newer than the game's, or whose `minGame` is newer than the game, is refused
with "Update the game to play it." Older formats are upgraded in place by `MIGRATIONS` (none yet).

## Compiling

`compileDisc(disc, base)` returns the same shape `buildContent()` does, with exactly one path, id
`disc:<meta.id>`. The base is canon. A disc **inherits** from canon: config (deep-merged with the
disc's), stats, grade bands, aptitudes, styles, tactics, houses, traits, the race calendar, shop
items, mornings/evening text, romance stage names, NPC name parts, the common events (outings,
cravings, training scenes, the clinic; `world.commonEvents: false` drops them) and the role speakers
those events use (`director, trainer, announcer, reporter, bartender, stranger, clerk, nurse`; define a
character with the same id to rename one). A disc does **not** get canon's cast, story events,
knights, scripted world results, or Lüft's bars (Honor, Fracture, Adaptation, Self-worth).

Ids are lowercase letters, digits and `_`. Characters are referred to by id in scripts
(`ines: Lights out at nine.`).

## Sections

Every section is optional except `meta` and `protagonist`. Conditions, effects and beats are the
same as canon (docs/CONTENT_GUIDE.md); numbers in effects can be `{ "expr": "…" }`
(engine/expr.js).

### `meta`
`id` (UUID, required), `title` (required), `subtitle`, `author`, `version`, `access`
(`open`/`play-only`), `minGame`, `basedOn`, `created`, `blurb` (paragraphs for the record),
`dossier` (`[label, value]` rows), `warning` (content warning shown before starting).

### `record`
The record on the wall: `symbol` (one text glyph), `sleeve` (colour), `ink` (colour), `label`
(`[paper, ring]`), `theme` (`assets/…mp3`, plays when the record is out, in races and on endings).

### `protagonist`
`id` (speaker id, default `hero`), `name`, `short`, `color`, `age`, `nationality`, `house` (house
id), `bio`, `start` { `stats`, `roofs`, `apt`, `style`, `traits`, `m` (bars, money), `bonds`,
`flags` }, `careerStart` { `level`: { vice: level } }. Missing start values get plain defaults
(stats 250, roofs 550, money ¥20,000).

### `opening`
`prologue`: event ids played in order before the Program. Empty: the game starts at enrollment.

### `config`
Any part of canon's `config.js`, deep-merged. Arrays and numbers replace; objects merge.

### `stats`
Per stat id: `{ name, short, desc }` to relabel. `gradeBands`, `apt` replace the tables.

### `calendar`
`startYear` (relabels years: the engine still counts from 2002, the player sees `startYear`;
`calYear` conditions and `year` in expressions use the shown year; racer `circuit`/`schedule` keys
and `retireAfter` are in shown years too), `add` (races: `id, name, course, distance, surface,
grade, month, half, ages, intl, country, marquee, theme`), `remove` (race ids), `edit` (`{ raceId:
{ fields } }`).

### `world`
`knights` (`[{ name, house, traits, … }]`), `script` (scripted results, canon `WORLD_SCRIPT`
shape), `houseScions`, `commonEvents` (false drops canon's common events).
`location { circuit: 'JP'|'EU'|'US'|'OC'|'AS', country, region, courses }`: where the career is
based (compiled to `config.home`; Japan by default). A race is international when its circuit
isn't the home's. Its circuit is its `country`'s (USA, France, Australia…); with no country, the
game's races are Japan's and the disc's own are the home's. Racers on other circuits are abroad
(not `here`). Generated class races are held at `courses` (default: the circuit's own). Tier names
default to the home's (`region` and `country` name the first two) unless `config.tiers[i].name`
sets them. An attended academy with a `circuit` overrides `circuit` and `country`.

### `houses`
Houses by id, canon shape (`name, short, country, tier, colors, motto, desc, ancestors[{ id, name,
note, factors }]`). Added to canon's.

### `inheritance`
`sources`: `[{ id: ancestorId, when: condition, strength: number | { expr } }]`.

### `traits`
Traits by id (canon shape plus the blocks: `mods { gain, relief, bondGain, bondNoFloor }`,
`unlocks { evening: [...] }`, `as`, `bondExempt`). Added to canon's.

`parts` (modular traits, `js/engine/traitparts.js`), each one sentence:
- `{ kind: 'mod', what, target, dir: 'raise'|'lower', pct, while }`. `what`: `statGain` and
  `raceStat` (target a stat id or `'*'`), `meterRise`/`meterDrop` (target a bar id), `bondGain`,
  `trainFail`, `trainEnergy`, `workPay`. `while`: a condition, checked each time. Parts multiply.
- `{ kind: 'when', on, chance (0–100), if, do, cue, once, cooldown }`: compiled to a rule
  `trait.<id>.<n>` on moment `on` (any rule moment, or `action:train|rest|social|outing|work|clinic|race`),
  while she has the trait; `cue` is the line the player reads.
With no `desc`, the description is written from the parts.

### `meters` (Bars)
By id: `name`, `min` (0), `max` (100), `start` (0), `display` (`bar`/`band`), `danger`, `desc`,
`bands` (`[[from, word], …]`), `gainCurve { per, floor }`, `onDrop { meter: perPoint }`,
`fine` (true keeps fractions when a gain is scaled, instead of rounding to whole numbers).

### `cast`
Characters by id: `name`, `short`, `color`, `house`, `bio`, `romance`, `noSocial`, `global` (true:
reachable wherever she or the player is, never abroad or moved away), `socialGate {
req, reason }`, `tier` (`major`: takes turns in the living cast, Socialize, bonds; `minor`: a
speaker, maybe a world racer). `racer` { `cy` (career year at the start year), `peak` (six stats),
`apt`, `style`, `traits`, `circuit` (`{ year: 'JP'|'EU'|'US'|'OC'|'AS', default }`), `schedule`
(`{ year: [raceIds], auto: 0..1 }`), `retireAfter`, `star { rank, floor }` }.
Major characters: `life` { `social`, `train`, `rest`, `out` (weights), `reach` and `mailRate` (a
number or `{ expr }` with names `bond, rivalry, rstage, met, romance`), `hesitate`, `partners` (`{
id: weight }`), `decline`, `peek`, `rivalryTemper` }, `notice` (`{ where: chance }`), `gifts` (`{
love, like, dislike }` item ids), `giftLines`.

### `castLife`
`words` (canon `castLife` per character: invites, mail, goals, lines), `startRel` (`{ 'a:b': n }`),
`noticeBoost` (`{ id: { rstage, mult, max } }`).

### `romance`
`characters` (`{ id: { ready, yes, no, cooldown, thorn } }`), `stages` (`[{ name, sub }]`), `dates`
(date places: `id, name, price, desc, loud, when, taste { castId: 'love'|'like'|… }`; a date plays
an event from pool `date:<id>` or `date`). `couples`: `[{ a, b, chance }]`: rolled once on the
first turn, setting flag `couple.<a>.<b>.together` or `couple.<a>.<b>.apart` (two `turnStart`
rules, ids `couple.<a>.<b>.roll` / `.else`).

### `events`, `endings`
Canon shape (CONTENT_GUIDE). Endings: `priority`, `when`, `hint`, `tier`, `title`, `beats`; one
without `when` is the fallback.

### `academies`
By id: `name`, `short`, `place`, `desc`, `circuit`, `country` (where it is: the career's home if
she attends it). `attend: true` (one only): she attends it instead of
Tracen; the hailing's school option uses its name (`hail.text`, `hail.hint` override the line),
the post-stage tag reads "<short> Alumna", and hailing it inherits the faction's first ancestor
(Eclipse if it has none). `hail { on, text, hint, like: 'house'|'tracen'|'free', req, do }`: offered
at the hailing (stipend and travel like that kind; shown as "<short> Racer"). `faction { on, colors,
motto, country, tier, desc, ancestors }`: compiled into a house with the academy's id.

### `goals`
`program.rules`: `{ 1: { items: [{ label, ok, race, place, due }] }, default: { … } }` where `ok` is
an expression over the year's `starts, wins, gradedWins, minorGradedWins, g1Wins, g1Top3`. With
`race` (any race id, the disc's own included) the goal also needs her to finish that race that year
in `place` or better (default 1, a win); `label` can then be left out ("Win the …", "Top 3 in the …").
`due` is the turn of the year it's judged on, 0 (Early January) to 23 (Late December, the default):
a goal missed at its turn expels her on the spot, and one met by then stays met. A year can have any
number of goals. `program.years` (Program length). With a `default`, the disc's rules are the whole set (canon's year-1 goals no longer apply);
without one, the disc's years replace canon's one by one. An empty `items` list means no goals that year. `winCondition`: `summit` (World No.1 ends the game, the default) or `none`.
`objectives`: `[{ id, label, desc, hidden, when, race, place, reward, ending, due, failEnding }]`,
shown in the hub. Compiled to a `turnEnd` rule `objective.<id>` (once) that sets flag
`objective.<id>`, applies `reward` (effects) and, with `ending`, ends the career. `race` and `place`
add `{ raceResult: race, lte: place }` to `when` (her best finish in that race, any year). `due`
(`{ year: career year, turn: 0–23 }`) is a deadline: not met by the end of that turn, it fails, sets
flag `objective.<id>.failed` and, with `failEnding`, ends the career.

The condition `{ raceResult: '<race id>', lte: 3 }` (best finish in that race; `scope: 'year'` for
this career year only; without a comparison, "she ran it") works anywhere conditions do.

### `actions`
Extra hub actions (canon `path.actions` shape: `id, label, title, desc, req, hide, text, effects,
pool`). `effects` numbers can be `{ expr }`.

### `shop`
`items` (added to canon's), `sendHome` (rows), `remove` (canon item ids taken off sale; still
defined, so scenes can give them).

### `career`
Path-level blocks the engine reads (canon names): `reactions`, `callHome`, `sendHome`,
`hailOptions`, `hailStanding`, `innerVoice`, `mornings`, `eveningText`, `milestones`, `diary`,
`crises`, `refusals`, `relocation`, `socialGate`, `goneAfterRetire`, `summitTagline`, `epilogue`,
`chatter`. The editor will spread these over its Academies, Voices and Characters forms (pass 8);
the file keeps them here.

### `logic`
Rules (engine/rules.js): `[{ id, trigger, when, do, play, queue, once, cooldown, priority, quiet,
note }]`. Triggers: `turnStart, turnEnd, monthEnd, yearEnd, raceBefore, raceResult, trainFail,
hail, graduation, expelled, retire, rankMark, summit`, or a watch, checked at turn start and turn
end: `{ meter|stat|bond|rivalry: id, crosses: n, dir: 'up'|'down' }`, `{ rstage: id }`, `{ flag }`,
`{ seen }`, `{ trait }` (see the header of engine/rules.js).

### `opening`
`prologue` (event ids, in order). `creator { on, at: 'start'|'end', title, intro, styles, traits,
points, step }`: a generated prologue scene `disc.creator` where the player picks a running style,
one trait, and `points` times a stat (+`step` to the stat and its ceiling).

### Voices
`cast.<id>.voice` and `protagonist.voice`: `{ type: sine|triangle|square|sawtooth, f (Hz), jit,
len, gap, vol, bend? }` (ui/sfx.js `VOICES`). Missing fields fall back to the voice made from the id.

### Shop items
Disc items can carry `effects` (applied on buying, any kind).

### Reserved (stored, not compiled yet)
`dates`/`gifts` top-level (use `romance.dates`, `cast.*.gifts`).

### `advanced`
Code components: `[{ id, name, trigger: 'init'|'manual'|<rule moment>, code, off }]`. See
`docs/editor/ADVANCED.md`. The manifest records `hasCode` (for crash reports only).

### `testPresets` (editor only)
`[{ id, name, phase: 'pre'|'play', careerYear, turn, seed, stats, roofs, apt, style, traits, m,
flags: [names], bonds: { id: { met, bond, rivalry, rstage } }, seen: [ids], status, hail, record: {
G1, G2, G3, OP } }]`. The game ignores them.
