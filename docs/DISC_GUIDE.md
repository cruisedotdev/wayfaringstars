# Making a disc

A disc is one career: one runner, plus her world, her people, her scenes and her endings. You make
it in the editor and share it as a `.wayfarer` file. Players drop the file into IMPORT, and the disc
shows up on the record wall next to Lüft.

The editor runs in the browser, on a computer. Open it with EDITOR on the title screen.

## 1. Starting

NEW DISC gives you two ways to start.

The Tracen Template is the game's Tracen and world, without Lüft. The exchange cohort (Khan, König,
Caviar, Man O' War, Flight and Flora) are living characters, the world's best race and the whole
calendar are there, and canon runners still turn up. It asks for a title, your name, her name, her
seat (WS Program or a regular student), her roommate and her house. You can change all of it later.

Blank has nothing but the game's rules. You add everyone yourself.

Projects save in your browser as you type. BACKUP saves a whole project as a file. Keep a backup
somewhere safe now and then, because clearing your browser data clears your projects too.

## 2. The parts

The sidebar lists every section, in groups that fold. Each section has a HELP box at the top, and
the Manual (under Protagonist) has all of it on one page. Here they are, roughly in the order
you'll need them:

1. Disc: the title, author, version, the blurb on the wall, the sleeve's colors and symbol, and a
   theme MP3.
2. Protagonist: her name (players can't change it) and where she starts.
3. Characters: major characters live. They take turns, socialize, invite her out, write to her,
   notice things, and can be romanced. Minor ones speak and can race. The Library can copy any of
   the game's characters in (profile and racing only).
4. Events: the scenes. See section 3.
5. Traits: sentences like "lowers her Speed gains from training by 20%" or "when she rests, 30% of
   the time, Energy −10". You can start from a template, like Insomniac or Pumped Up.
6. Endings: you need at least one. The first one whose condition holds is hers, and one with no
   condition is the fallback.
7. Goals: the Program's goals for each year, career objectives, and the final win. The player gets
   a warning three turns and one turn before a goal or an objective's deadline, if it isn't met yet.
8. The rest, when you want them: Calendar & races, World, Academies (to replace Tracen), Houses &
   inheritance, Romance, Shop & gifts, Hub actions, Bars (meters of your own), Stats, Rules (the
   game's numbers), Logic (rules without code), Audio & voices, and Advanced (code).

## 3. Scenes

An event is a scene plus when it plays. It can play:

- On a date: a Program year (or career year) and a turn. Turn 0 is early January, 23 is late
  December.
- At a moment: a turn starts, before or after a race, the year ends, graduation…
- From an action: when she socializes with someone (`social:ines`), goes out, works, rests…
- Only when something calls it: the prologue, a rule, or another scene's queue.

Only if is a condition, like "has met Ines", "Nerve under 20" or "it's 2003". Once means it plays
one time only.

The scene itself is a list of blocks: lines, dialogue, choices, ifs, effects, checks, random
branches and cards. Drag a block by its ⠿ to move it, even into or out of a branch. If you'd rather
type, SCRIPT shows the same scene as text:

```
The other bed is already made.
ines: You're Vale. I'm Rook. Lights out at nine.
choice:
  * Fine by me.
    [do {bond: {ines: 4}}]
    ines: Good.
  * Nine is early.
    ines: Then sleep early.
```

The whole syntax is in `docs/editor/SCRIPT.md`. PREVIEW under each scene plays it right there, with
a fake state you set. Nothing gets saved.

## 4. Testing

CHECK (in the top bar) lists problems as you work. Errors stop an export, warnings don't. Click a
problem to go to it.

TEST opens the Test section. Pick a date and a setup (stats, bars, flags, bonds, what she's seen,
wins this year), then press ▶ RUN TEST. A bot plays up to that date, your setup goes on top, and
the game opens in a new tab with a TEST toolbar. From there you can edit the state, see why an
event would or wouldn't play and fire it anyway, skip turns, and force the next race result. Test
runs never save.

SIMULATE has a bot play 20 whole careers. It shows crashes (with the scene and line), which endings
it reached, how the Program reviews went, and rough balance. The bot isn't a real player, so take
the numbers loosely.

## 5. Sharing

EXPORT needs no checker errors, an author, a version and at least one ending. Then pick who can
open it. Open means anyone can open it in the editor and make their own version. Play-only means
the editor won't open it.

Send the `.wayfarer` file however you like. Raise the version every time you send a new copy.
Players' saves move to the newest version they import, with a notice, and anything you removed gets
cleaned out of their saves.

## 6. When the forms aren't enough

Logic rules cover most things without code, like "when a race ends, if she won and Nerve is under
30, add 10 Nerve and play this scene". Past that, Advanced takes code with full access to the game.
Code can add a hub button, a window or a pop-up box. `docs/editor/ADVANCED.md` has the API and a
worked example (a team system).

Stuck? Ask Soup!

## Reference

- `docs/editor/DISC_FORMAT.md`: every field in a disc.
- `docs/editor/SCRIPT.md`: the scene script.
- `docs/editor/ADVANCED.md`: code components.
- `node tools/disc.mjs check|pack|unpack|play <file>`: the same checks, and a headless bot, from a
  terminal.
