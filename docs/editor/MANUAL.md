# Editor manual

This is everything the editor does, on one page. The reference at the bottom lists every condition,
effect and moment. It comes from the game itself, so it's always up to date. Use Ctrl+F to find
things.

## The disc

A disc is one career. It has one protagonist, plus her world, her people, her scenes and her
endings. While you work, it's saved as a project in this browser. You share it as a `.wayfarer`
file. Players import the file with IMPORT on the title screen, and it shows up on the record wall
next to Lüft.

Anything you don't set comes from the game. A blank disc already has the six stats, the race
calendar, the world's runners, the shop and the Program's rules. You only add what's yours, and
change what you want to change.

## The screen

The left column lists every part of the disc, in groups. Click a group's name to fold it. A section
with a list, like Events or Characters, has a ▸ or ▾ to fold the list. The ◂ at the top shrinks the
whole column to a thin strip.

The middle is the page you're on. HELP at the top says what the page is for. Click the title of any
boxed group to fold it. Folds go by title, so folding JSON on one page folds it on every page.

The right column shows the problems on this page and the project info (saved, undo steps, MP3s).
The ▸ shrinks it.

The bar at the bottom is the checker. Click it for the full list, and click a problem to go to it.
Each problem says where it is, like Goals › Year 1 › Goal 3, and going there flashes the box it's
in. The ▸ beside a problem opens its trace. The trace shows the spot in the disc's JSON, what the
problem was made from (an objective's deadline becomes a rule, a trait's "when" part does too), which
check found it, and the checker's own tag.

The top bar has undo and redo (↶ ↷), CHECK, TEST, SIMULATE, EXPORT, BACKUP and PROJECTS.

The editor remembers every fold.

Keys: Ctrl+Z undoes, Ctrl+Y or Ctrl+Shift+Z redoes, Ctrl+S saves now. It saves as you type anyway.

## Projects

PROJECTS lists your projects. NEW DISC starts from the Tracen Template or from Blank. The Tracen
Template is Tracen and the world without Lüft, and a wizard asks for her name, seat, roommate and
house. OPEN takes a `.wayfarer` file (if it's open, not play-only) or a backup.

BACKUP saves the whole project as a file. Projects live in the browser, so clearing site data
deletes them. Back them up now and then.

Everything has an id, like `ines` or `ines.first_meeting`. Scenes and conditions point at ids. You
can rename a name freely, but if you change an id, you have to change everything that points at it.
The editor makes ids from names when you create things.

## Disc

This page has the title, author, version, blurb, the sleeve's colors and symbol, the theme MP3, and
who can open it. Open means anyone can open it in the editor. Play-only means nobody can. Raise the
version every time you share a new copy. Players' saves move to the newest version they import.

## Protagonist

Her name (players can't change it), age, style, house and speaker color. Then where she starts:
stats, ceilings, aptitudes, traits, bars, money, bonds and flags. An empty box uses the game's
number, shown in gray.

## Characters

Major characters live. They take turns, socialize, invite her out, write to her, notice things, race
and can be romanced. Minor characters speak in scenes, and race if you tick the box.

Each character has a name, color, voice, bio, racing profile (stats, style, aptitudes, traits,
house), presence (when they're around) and things they say in passing. The Library can copy any game
character in.

"Her words" is JSON. It holds each character's invites, mail, monthly goals and recap lines, and the
relations between characters at the start.

A racer on another circuit than the career's is abroad, and you can't reach her. Tick Global and she
can be socialized with, invite her out and turn up wherever either of you is. It also covers her
moving away after she retires.

## Traits

A trait is a few sentences. There are two kinds.

"Changes a number" raises or lowers something by a percent. It can be her stat gains from training
(one stat or all of them), her stats in races, a bar's gains or losses, bond gains, training fail
risk, training energy cost, or pay from shifts. You can add "only while" with a condition. Lowering
by 100% stops it completely. If several parts change the same thing, they multiply.

"Something happens" fires at a moment. You set how often (a percent), an optional "only if", the
effects, and the line the player reads. You can also make it happen only once, or at most every few
turns. The moments are after each of her actions (training, resting, socializing, going out,
working, the clinic, racing) plus every rule moment (a turn starts, a race ends, a month ends…).

If you don't write a description, the game writes one from the sentences. Templates like Insomniac,
Pumped Up, Worrier and Iron Lungs add a ready trait you can edit. You can also copy one of the
game's traits to change it for this disc. Folded at the bottom of a trait are the older settings:
race modifiers (awareness, intimidation, noise…), bar multipliers, "counts as", and the JSON.

She gets traits from Protagonist (at the start), from the character creator (Opening), or from any
effect (`traits: { add: [...] }`).

## Bars

Bars are meters of your own, next to Energy, Stress and Money. Each has a range, a start, a look (a
bar, a named band, or hidden), drift per turn, named bands, thresholds that do something, and
knock-on effects on other bars. Conditions read them with `meter`, and effects change them with `m`.

## Rules and Stats

Rules has the game's numbers, like training gains, costs, stress and Program years. Gray numbers are
the game's. Type a number to change it for this disc.

Stats renames and retunes the six stats, plus the grade bands and training gains. Each stat keeps
its job in races. Speed is still top speed, whatever you call it.

## Opening

Prologue chapters play in order before enrollment. With none, the game starts at enrollment. Add one
from the list or click an event's card. ↑ and ↓ move a chapter, ✕ takes it out. The character
creator lets the player pick a style, a trait and some stat points.

## Events (scenes)

An event is a scene plus when it plays. It can play:

- On a date: a Program or career year and a turn. Turn 0 is early January, 23 is late December.
- At a moment: a turn starts, before or after a race, the year ends, graduation…
- From an action: socializing with someone (`social:ines`), going out, working, resting, training.
- Only when something calls it: the prologue, a rule, a choice, or another scene's `queue`.

You can also set Only if (a condition), Once, priority, chance, and a title card shown first.

A scene is a list of blocks: line, dialogue, choice, if/else, effects, check (a stat roll), random,
card, label, go to and end. Drag a block by its ⠿ to move it anywhere, even into or out of a branch.
The Script tab shows the same scene as text. Edit either one, and the other follows.

```
Plain narration.
~ Quiet narration.
!! A noise quicktime caption.
--                     (a pause / new page)
ines: A line by id.    me: the protagonist.
[do { bond: { ines: 4 }, m: { stress: -3 } }]
[card TITLE | subtitle]   [label x] [goto x] [end]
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

Indents are two spaces. Options take these settings: `@req @if @do @check @hint @lockText @echo
@say @kind @hide @goto @end`. `{first}` in any text becomes her first name. The full grammar is in
`docs/editor/SCRIPT.md`.

PREVIEW plays the scene right in the editor, with a fake state you set. Nothing gets saved.

Scenes copied from the Library come with draft notes. They stay until you press "Done with these".

## Endings

When the career ends, the game checks endings from the highest priority down. The first one whose
condition holds is hers. An ending with no condition is the fallback, and every disc needs at least
one ending. Each has a tier, a hint (shown in the codex) and a scene.

## Calendar & races

The start year relabels every year the player sees. You can add races (name, grade, month and half,
course, meters, surface, country, marquee). Untick a game race to drop it.

## World

The final win (World No.1, or none), the world's everyday scenes, the location, the top five, the
tier names, knights, and scripted results (who wins what, and when).

Location is where the career is based: Japan, Europe, America, Oceania or Asia, with a country (it
names the national ranking, so France, or United States) and a region. Races held elsewhere are
international. They open after the Program and cost travel. Racers based elsewhere are abroad. The
generated debuts, maidens and class races are held at the location's racecourses. The circuit has
some by default, or list your own. Your own races with no country are held at the location.
The game's races keep their real countries, so in an American career Japan's races are the
international ones. Outside Japan the game only has a few G1s for older racers, so add your own
G2 and G3 races there, some for juniors (ages 2yo), or the Program's graded goals are close to
impossible. The checker warns when they're missing.

## Academies

An academy can replace Tracen as her school. It can also be a hailing option at graduation, with a
condition and effects, and a faction with colors and ancestors. Give the academy she attends a
circuit and a country, and the career is based there, whatever World says.

## Houses & inheritance

Houses and their ancestors. The stars an ancestor has in each stat are what she inherits.
Inheritance sources set who she inherits from, how strongly, and when.

## Goals

The Program's goals for each year. If she misses one, she's expelled. Discs where she's a regular
student have none. A year can have as many goals as you want. A goal can be a race, yours or the
game's: pick it and the place she has to finish in (1 is a win). Each goal has a Due turn. Late
December is the default, but it can be any half-month, and she's expelled the moment she misses one.

Career objectives show in the hub, get checked at the end of every turn, and give a reward and maybe
an ending. They can be a race too. Give one a deadline (a career year and a turn) and it gets
crossed out if she misses it. The flag `objective.<id>.failed` is set, and it can end the career.
The final win is here too.

## Romance

Stage names, who can be romanced, when Make a move works, and the yes and no scenes. A romanceable
character needs both. NPC couples roll once and set the flags `couple.a.b.together` or
`couple.a.b.apart`. Date places are here too.

## Shop & gifts

Your own items are gifts, upgrades or services, each with a price, a condition and effects when
bought. You also set who loves, likes or dislikes each gift, and sending money home. Under the
game's items, untick Sold to take one off sale. Scenes can still give it. Sell none and Sell all do
the whole list.

## Hub actions

Extra buttons next to Train and Rest. Each has a label, the line under it, and a condition to show
it. Using one costs the turn, then applies its effects or plays a scene from its pool.

## Logic

Rules without code. When something happens (a moment, or a watch like "a bar crosses 50"), if a
condition holds, do something (effects, a note, or queue or play a scene). A rule can be once-only
or have a cooldown. Some moments pass names you can use in expressions. A race result has `place`,
`won`, `grade` and more.

## Audio & voices

Each speaker's talking ticks: sound, pitch, wobble, pace and volume. ▶ plays it. You can also give
her races an MP3 theme.

## Advanced

Code components, with full access to the game. Each one runs at a moment, at start or load (`init`),
or from a button it adds. The `wfs` object has `state, game, vars, apply(effects), cond(condition),
queue(id, n), play(beats|id), rng(), data` (saved), and `ui.hubButton, ui.statusWindow,
ui.statPanel, ui.modal`. If a component throws an error, it's switched off for that save, and the
player sees its name. The full API and an example are in `docs/editor/ADVANCED.md`. Stuck? Ask Soup!

## Library

The game's characters and scenes, read-only and searchable. You can copy a character (profile and
racing) or a scene. A copied scene comes as a draft, with notes on what to check. Copies are yours.

## Test, Check, Simulate

CHECK lists problems, each with its trace (see The screen). Errors stop an export, warnings don't. It catches unknown ids, scenes that
can't play, flags set but never read, a romanceable character without yes and no scenes, and more.

TEST lets you pick a date and a setup (stats, bars, flags, bonds, scenes seen, wins), then press ▶
RUN TEST. A bot plays up to that date, your setup goes on top, and the game opens with a TEST
toolbar. From there you can edit the state, see why an event would or wouldn't play and fire it
anyway, skip turns, and force the next race result. Test runs never save.

SIMULATE has a bot play 20 careers. It reports crashes (with the scene and line), the endings it
reached, how the Program reviews went, and rough balance. The bot isn't a real player, so take the
numbers loosely.

## Export and sharing

EXPORT needs no errors, an author, a version and at least one ending. Send the `.wayfarer` file
however you like. Players' saves move to the newest version they import, and anything you removed
gets cleaned out of their saves. From a terminal: `node tools/disc.mjs check|pack|unpack|play
<file>`.

## Writing conditions and effects by hand

Conditions look like `{ stat: 'speed', gte: 400 }`, `{ meter: 'stress', lt: 40 }`,
`{ bond: 'ines', gte: 20 }`, `{ flag: 'x' }`, `{ notFlag: 'x' }`, `{ seen: 'id' }`,
`{ careerYear: { gte: 2 } }`, `{ chance: 0.3 }`, `{ all: [...] }`, `{ any: [...] }` and
`{ not: {...} }`. Or write an expression: `{ expr: "bond.ines >= 20 && stat.speed > 400" }`.

Effects look like `{ stats: { speed: 10 }, m: { stress: -5, energy: 10, money: 5000 }, bond: { ines: 3 },
mood: 1, flags: { x: true }, traits: { add: ['insomniac'] }, queue: { id: 'scene', in: 2 } }`.
A number can be an expression: `{ m: { money: { expr: "random(1000, 5000)" } } }`.

The builders in the forms write these for you. The lists below have every key.
