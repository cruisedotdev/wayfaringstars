# Making a disc

A disc is one career: one runner, her world, her people, her scenes and her endings. You make it in
the editor and share it as a `.wayfarer` file. Players drop the file into IMPORT, and the disc
shows up on the record wall next to Lüft.

The editor runs in the browser, on a desktop. Open it with **EDITOR** on the title screen.

## 1. Start

**NEW DISC** offers two starts:

- **Tracen Template**: the game's Tracen and world without Lüft. The exchange cohort (Khan, König,
  Caviar, Man O' War, Flight, Flora) are living characters, the world's best race and the whole
  calendar are there, and canon cameos turn up. It asks for a title, your name, her name, her seat
  (WS Program or a regular student), her roommate and her house. All of it can be changed later.
- **Blank**: nothing but the game's rules. You add everyone.

Projects save in your browser as you type. **BACKUP** saves a whole project as a file; keep one
somewhere safe now and then, because clearing your browser data clears your projects.

## 2. The parts

The sidebar lists every section in folding groups. Each has a **HELP** box at the top, and
**Manual** (under Protagonist) has all of it on one page. In order of what you'll likely need:

1. **Disc**: title, author, version, the blurb on the wall, the sleeve's colors and symbol, a theme MP3.
2. **Protagonist**: her name (fixed for players), where she starts.
3. **Characters**: *major* characters live (they take turns, socialize, invite you out, write,
   notice things, can be romanced); *minor* ones speak and can race. **Library** copies
   any of the game's characters in (profile and racing only).
4. **Events**: the scenes. See section 3.
5. **Traits**: sentences like "lowers her Speed gains from training by 20%" or "when she rests,
   30% of the time, Energy −10". Start from a template (Insomniac, Pumped Up…) if you like.
6. **Endings**: at least one. The first whose condition holds is hers; one with no condition is the
   fallback.
7. **Goals**: the Program's yearly goals, career objectives, and the final win.
8. Everything else when you want it: **Calendar & races**, **World**, **Academies** (replace
   Tracen), **Houses & inheritance**, **Romance**, **Shop & gifts**, **Hub actions**, **Bars**
   (meters of your own), **Stats**, **Rules** (the game's numbers), **Logic** (rules
   without code), **Audio & voices**, **Advanced** (code).

## 3. Scenes

An event is a scene plus when it plays:

- **On a date**: a Program year (or career year) and a turn. Turn 0 is early January, 23 late December.
- **At a moment**: start of a turn, before or after a race, the end of the year, graduation…
- **From an action**: when she socializes with someone (`social:ines`), goes out, works, rests…
- **Only when called**: from the prologue, a rule, or another scene's queue.

**Only if** is a condition (has met Ines, Nerve under 20, it's 2003…). **Once** plays it once.

The scene itself is a list of **blocks**: lines, dialogue, choices, ifs, effects, checks, random
branches, cards. Drag a block by its ⠿ to move it, even into or out of a branch. **SCRIPT** shows
the same scene as text, if you'd rather type:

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

`docs/editor/SCRIPT.md` has the whole syntax. **PREVIEW** under each scene plays it right there
with a fake state you set; nothing is saved.

## 4. Testing

- **CHECK** (top bar) lists problems as you work: errors (it won't export) and warnings (it will).
  Click a problem to go to it.
- **TEST** opens the Test section: pick a date and a setup (stats, bars, flags, bonds, what she's
  seen, wins this year), press ▶ RUN TEST. The bot plays up to that date, your setup goes on top,
  and the game opens in a new tab with a TEST toolbar: edit the state, see why an event would or
  wouldn't play and fire it anyway, skip turns, force the next race result. Test runs never save.
- **SIMULATE** has a bot play 20 whole careers: crashes (with the scene and line), which endings it
  reaches, how the Program reviews go, rough balance. The bot isn't a player; treat the numbers as
  rough.

## 5. Sharing

**EXPORT** needs no checker errors, an author, a version and at least one ending. Choose:

- **Open**: anyone can open it in the editor and make their own version.
- **Play-only**: the editor won't open it.

Send the `.wayfarer` file however you like. Raise the version every time you send a new copy;
players' saves move to the newest version they import, with a notice, and anything you removed is
cleaned out of their save.

## 6. When forms aren't enough

**Logic** rules cover most things without code: *when a race ends, if she won and Nerve is under
30, add 10 Nerve and play this scene*. Past that, **Advanced** takes code with full access to the
game, and can add a hub button, a window or a box. `docs/editor/ADVANCED.md` has the API and a
worked example (a team system).

Stuck? Ask Soup!

## Reference

- `docs/editor/DISC_FORMAT.md`: every field in a disc.
- `docs/editor/SCRIPT.md`: the scene script.
- `docs/editor/ADVANCED.md`: code components.
- `node tools/disc.mjs check|pack|unpack|play <file>`: the same checks and a headless bot, from a terminal.
