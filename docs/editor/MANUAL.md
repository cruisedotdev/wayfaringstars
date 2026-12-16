# Editor manual

Everything the editor does, in one page. The **Reference** at the bottom (conditions, effects,
moments) is generated from the game itself, so it's always current. Ctrl+F finds things.

## The disc

A disc is one career: one protagonist, her world, her people, her scenes, her endings. It's saved
as a project in this browser while you work, and shared as a `.wayfarer` file. Players import the
file (IMPORT on the title screen) and it goes on the record wall next to Lüft.

Everything you don't set comes from the game. A blank disc already has the six stats, the race
calendar, the world's runners, the shop, the Program's rules. You add what's yours and change what
you want changed.

## The screen

- **Left**: every part of the disc, in folding groups. Click a group's name to fold it. A section
  with a list (Events, Characters…) has ▸/▾ to fold its list. The ◂ at the top shrinks the whole
  column to a strip. Folds are remembered.
- **Middle**: the page you're on. Every boxed group folds when you click its title (remembered by
  title, so folding JSON folds it everywhere). HELP at the top of a page says what it's for.
- **Right**: problems on this page, and the project (saved, undo steps, MP3s). ▸ folds it.
- **Bottom bar**: the checker. Click it for the full list; click a problem to go to it.
- **Top bar**: ↶ ↷ undo/redo, CHECK, TEST, SIMULATE, EXPORT, BACKUP, PROJECTS.

Keys: Ctrl+Z undo, Ctrl+Y (or Ctrl+Shift+Z) redo, Ctrl+S save now. It saves as you type anyway.

## Projects

PROJECTS lists your projects. NEW DISC starts from the **Tracen Template** (Tracen and the world
without Lüft; a wizard asks her name, seat, roommate and house) or **Blank**. OPEN takes a
`.wayfarer` (if it's open, not play-only) or a backup. **BACKUP** saves the whole project as a
file. Projects live in the browser: clearing site data deletes them. Back up.

Ids: everything has an id (`ines`, `ines.first_meeting`). Scenes and conditions use ids, so
renaming a name is free, but changing an id means changing what points at it. The editor makes ids
from names when you create things.

## Disc

Title, author, version, the blurb, the sleeve (colours, symbol), the theme MP3, and access:
**Open** (anyone can open it in the editor) or **Play-only**. Raise the version each time you
share a new copy: players' saves move to the newest version they import.

## Protagonist

Her name (players can't change it), age, style, house, speaker colour, and where she starts:
stats, ceilings, aptitudes, traits, bars, money, bonds, flags. Empty boxes use the game's numbers
(shown grey).

## Characters

**Major** characters live: they take turns, socialize, invite her out, write, notice things,
can be romanced, race. **Minor** characters speak in scenes and can race if you tick it. Each has a
name, colour, voice, bio, racing profile (stats, style, aptitudes, traits, house), presence (when
she's around), and what they say in passing. The Library copies any game character in.

"Her words" (JSON) holds per-character invites, mail, monthly goals, recap lines and starting
relations between characters.

## Traits

A trait is a few sentences. Two kinds of sentence:

- **Changes a number**: "*raises/lowers* her *what* by *N*%", optionally *only while* a condition
  holds. What: stat gains from training (one stat or all), stats in races, a bar's gains, a bar's
  losses, bond gains, training fail risk, training energy cost, pay from shifts. Lowering by 100%
  stops it. Several parts multiply.
- **Something happens**: "When *moment*, *N*% of the time, *only if* …: *effects*", plus what the
  player reads (the cue), *only once*, and *at most every N turns*. Moments: after each of her
  actions (trains, rests, socializes, goes out, works, clinic, races) and every rule moment (a turn
  starts, a race ends, a month ends…).

The description is written from the sentences unless you write one. **Templates** (Insomniac,
Pumped Up, Worrier, Iron Lungs…) add a ready trait to edit. **The game's traits** can be copied to
change them for this disc. Folded underneath: race modifiers (awareness, intimidation, noise…),
bar multipliers, "counts as", and JSON.

Give traits through Protagonist (start), the character creator (Opening), or any effect
(`traits: { add: [...] }`).

## Bars

Bars of your own next to Energy, Stress and Money: range, start, how it shows (bar, band, hidden),
drift per turn, bands with names, thresholds that do something, knock-on effects on other bars.
Conditions read them (`meter`), effects change them (`m`).

## Rules and Stats

**Rules** is the game's numbers (training gains, costs, stress, Program years…): grey is the
game's, type to change it for this disc. **Stats** renames and retunes the six stats (each keeps
its race role: Speed is still top speed), grade bands, training gains.

## Opening

Prologue chapters play in order before enrollment (none: the game starts at enrollment). The
character creator lets the player pick a style, a trait and some stat points.

## Events (scenes)

An event is a scene plus when it plays:

- **On a date**: a Program or career year and a turn (0 = early January, 23 = late December).
- **At a moment**: turn start, before/after a race, year end, graduation…
- **From an action**: Socialize with someone (`social:ines`), Go out, Work, Rest, Train.
- **Only when called**: from the prologue, a rule, a choice, another scene's `queue`.

Settings: **Only if** (a condition), **Once**, priority, chance, a card (title shown first).

The scene is **blocks**: line, dialogue, choice, if/else, effects, check (a stat roll), random,
card, art, label/goto/end. Drag ⠿ to move a block anywhere, into or out of branches. **Script**
is the same scene as text (both stay in sync):

```
Plain narration.
~ Quiet narration.
!! A noise quicktime caption.
--                     (a pause / new page)
ines: A line by id.    me: the protagonist.
[do { bond: { ines: 4 }, m: { stress: -3 } }]
[art name]   [card TITLE | subtitle]   [label x] [goto x] [end]
if { bond: 'ines', gte: 20 }:
  ines: You again.
else:
  She doesn't look up.
choice: What do you do?
  * Stay.
    @do { bond: { ines: 3 } }
  * Leave.
    @req { meter: 'nerve', gte: 30 }
    @lockText You can't make yourself go.
check { stat: 'willpower', dc: 400 }:
  pass:
    You hold it.
  fail:
    You don't.
random:
  option:
    It rains.
```

Two-space indents. Option settings: `@req @if @do @check @hint @lockText @echo @say @kind @hide
@goto @end`. `{first}` in text is her first name. Full grammar: `docs/editor/SCRIPT.md`.

**PREVIEW** plays the scene in the editor with a fake state you set. Nothing is saved.

Scenes copied from the Library carry draft notes until you press "Done with these".

## Endings

Checked when the career ends, highest priority first; the first whose condition holds is hers. One
with no condition is the fallback, and you need at least one. Each has a tier, a hint (shown in the
codex) and a scene.

## Calendar & races

Start year (relabels every year the player sees). Add races (name, grade, month and half,
course, metres, surface, country, marquee); untick a game race to drop it.

## World

The final win (World No.1, or none), the everyday scenes of the world, the top five, tier names,
knights, scripted results (who wins what, when).

## Academies

An academy can replace Tracen as her school, be a hailing option at graduation (with a condition
and effects), and be a faction with colours and ancestors.

## Houses & inheritance

Houses and their ancestors (stars per stat are what she inherits). Inheritance sources: who she
inherits from, how strongly, and when.

## Goals

The Program's goals per year (miss one and she's expelled; "regular student" discs have none),
career objectives (shown in the hub, checked every turn end, with a reward and maybe an ending),
and the final win.

## Romance

Stage names, who can be romanced, when Make a move works, yes and no scenes (a romanceable
character needs both), NPC couples (roll once, flags `couple.a.b.together/apart`), date places.

## Shop & gifts

Your items (gift, upgrade, service; price, condition, effects on buying), who loves/likes/dislikes
which gift, sending money home. **The game's items**: untick **Sold** to take one off sale (scenes
can still give it); Sell none / Sell all.

## Hub actions

Extra buttons next to Train and Rest: a label, the line under it, a condition to show it. Each
costs the turn and applies its effects or plays a scene from its pool.

## Logic

Rules without code: **when** (a moment, or a watch like "a bar crosses 50"), **if** (a condition),
**do** (effects, a note, queue or play a scene), once, cooldown. Moments pass names to expressions
(a race result has `place`, `won`, `grade`…).

## Art and audio

**Art**: text pictures, shown by `[art name]`. Keep under about 60 columns.
**Audio & voices**: per speaker, the ticks they make when talking (sound, pitch, wobble, pace,
volume; ▶ plays it) and an MP3 theme for her races.

## Advanced

Code components with full access to the game. Each runs at a moment, at start/load (`init`), or
from a button it adds. The `wfs` object: `state, game, vars, apply(effects), cond(condition),
queue(id, n), play(beats|id), rng(), data` (saved), and `ui.hubButton, ui.statusWindow,
ui.statPanel, ui.modal`. An error turns the component off for that save and names it. Full API and
an example: `docs/editor/ADVANCED.md`. Stuck? Ask Soup!

## Library

The game's characters and scenes, read-only, searchable. Copy a character (profile and racing) or a
scene (as a draft with notes on what to check). Copies are yours.

## Test, Check, Simulate

- **CHECK**: errors stop export, warnings don't (unknown ids, unreachable scenes, flags set and
  never read, a romanceable character without yes/no scenes…).
- **TEST**: pick a date and a setup (stats, bars, flags, bonds, seen scenes, wins), ▶ RUN TEST.
  The bot plays up to that date and the game opens with a TEST toolbar: edit the state, ask why an
  event would or wouldn't play and fire it, skip turns, force the next race. Never saves.
- **SIMULATE**: a bot plays 20 careers: crashes (with scene and line), endings reached, Program
  reviews, balance. Rough, not a player.

## Export and sharing

EXPORT needs no errors, an author, a version and an ending. Send the `.wayfarer` however you like.
Saves move to the newest version a player imports; anything you removed is cleaned out of them.
Terminal tools: `node tools/disc.mjs check|pack|unpack|play <file>`.

## Conditions and effects, written by hand

Conditions: `{ stat: 'speed', gte: 400 }`, `{ meter: 'stress', lt: 40 }`, `{ bond: 'ines', gte: 20 }`,
`{ flag: 'x' }`, `{ notFlag: 'x' }`, `{ seen: 'id' }`, `{ careerYear: { gte: 2 } }`,
`{ chance: 0.3 }`, `{ all: [...] }`, `{ any: [...] }`, `{ not: {...} }`, or an expression:
`{ expr: "bond.ines >= 20 && stat.speed > 400" }`.

Effects: `{ stats: { speed: 10 }, m: { stress: -5, energy: 10, money: 5000 }, bond: { ines: 3 },
mood: 1, flags: { x: true }, traits: { add: ['insomniac'] }, queue: { id: 'scene', in: 2 } }`.
Numbers can be expressions: `{ m: { money: { expr: "random(1000, 5000)" } } }`.

The builders in the forms write these for you; the lists below are every key.
