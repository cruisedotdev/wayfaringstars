# Rewrite script format

The rewrite of all game text lives in `docs/rewrite/scripts/<CODE>.md`, one file per source file (big files may be split: `PST-1.md`, `PST-2.md`). `docs/rewrite/idtable.json` lists every player-facing string in the game with its ID, file, source line and original text. `docs/rewrite/tools/build.mjs` checks the scripts against that table and builds the PDF and DOCX.

**For the author:** edit the text after the ID tag. Leave the tag alone. To restore a cut line, change `[CUT XXX-0000]` to `[XXX-0000]`. To add a line, write `[NEW]` and your text where it should go. To keep the original wording of a line, change its tag to `[=XXX-0000]` (the later pass will leave the code as it is).

**For the later pass that applies this to the code:** each `[ID]` points at `file:line` in `idtable.json`. Replace that string's text with the script's text. `[CUT ID]` removes the beat (or the choice/branch it belongs to, if the script says so). `[NEW]` lines are inserted at that position, in the same array as their neighbours. `[=ID]` lines are unchanged. Mechanics notes in `⟨ ⟩` say what conditions and effects the line carries; keep the code's conditions and effects unless a note says `⟨CHANGE: …⟩`. Run `npm test` after applying.

## IDs

Line numbers are from commit `b2fc978` (Dec 13, 2026). If the code has moved since, find the string by its original text, which `idtable.json` keeps next to each ID.

`<CODE>-<line>` with a letter suffix when one source line holds more than one string: `STO-0027`, `STO-0027b`. CODE is the file (see the table at the end).

## File layout

```
# STO · js/content/paths/eureka_luft/story.js · Story events

## Notes for the author
- One bullet per big decision: scenes cut or merged, new scenes, renamed things,
  proposed mechanic changes, questions.

## luft.y1.arrival · ROOM 214
⟨plays: first turn of Program Year 1 (early January 2002) · sets: meets Khan and Hisame⟩

[STO-0023] TITLE: ROOM 214
[STO-0023b] SUB: Tracen Academy · Dormitory B · Early January 2002
[STO-0025] Room 214 is at the end of the hall on the second floor of Dormitory B…
[NEW] khan: …
[STO-0029] !! Khan's yell hits your ears.
[STO-0032] PROMPT: What do you say to her?
  [STO-0033] CHOICE: “Shut up, or I'll put you through the fucking window.” ⟨rivalry Khan +10, STR +4⟩
    [STO-0034] khan: Two minutes! Oh, what a ferocious little temper.
  [STO-0035] CHOICE: “Eureka Lüft. Nice to meet you.” ⟨bond Khan +6, rivalry +4, CHA +4⟩
    …
[CUT STO-0045] trainer: …Good luck with that.
```

## Line grammar

One string per line. A line is one of:

| Line | Meaning |
|---|---|
| `[ID] text` | Rewritten string. |
| `[=ID] text` | Kept exactly as the original (shown for reading). |
| `[CUT ID] original text` | Removed. The original is shown so it can be restored. |
| `[NEW] text` | Added. Goes where it sits. |
| `⟨…⟩` alone on a line | A note about structure or mechanics: `⟨if: hyperacusis⟩`, `⟨else⟩`, `⟨random, variant 2⟩`, `⟨check: WIL 400 · pass⟩`, `⟨effects: bond Khan +6⟩`, `⟨CHANGE: …⟩`. |
| `## <event id> · <TITLE>` | A scene/event header. Non-event data (cast bios, UI labels) uses a plain section header instead. A shared constant that several events use (e.g. `FIREWORKS_GO`) gets `## <CONSTANT_NAME> · <what it is>` and a `⟨plays: …⟩` note saying which events use it. |

Inside the text, keep the game's beat syntax exactly:

- `name: line` is dialogue, `name` = the cast id used in the code (`khan`, `konig`, `player`, `voice`…). Directions in brackets are fine for a single line: `khan: (from the bed, at full volume) …`. If a direction holds for the whole scene (whispering, two rooms away), say it once in narration instead of tagging every line (study 11.1).
- `~ text` is quiet italic narration.
- `!! text` is a noise quicktime caption: one calm line naming the sound, no caps, no swearing, no `!` or `?`.
- Plain text is narration.
- Keyed strings name their key in caps: `TITLE:`, `SUB:`, `PROMPT:`, `CHOICE:`, `ECHO:`, `LOCK:` (lockText), `CAPTION:`, `CARD:`, `NAME:`, `SHORT:`, `DESC:`, `BIO:`, `LABEL:`, `REASON:`, `LOG:`, `DIARY:`, `MAIL:`, `INVITE:`, `GOAL:`, `LINE:`, `NOTE:`. Use the key the table shows (its second column).
- Keep every placeholder exactly: `{name}`, `{first}`, `{trainer}`, `{director}`, `{cast:konig}`, `{target}`, `{gift}`, `{date}`, `{money}`, `{a}`, `{b}`, and every `${…}` code expression in UI strings.
- Indent nested lines two spaces per level (choices under a prompt, the lines a choice leads to under the choice, if/else branches under their note).

## File codes

| Code | File | Code | File |
|---|---|---|---|
| PRO | paths/eureka_luft/prologue.js | KHA | depth/khan.js |
| STO | paths/eureka_luft/story.js | KHL | depth/khan_life.js |
| END | paths/eureka_luft/endings.js | KON | depth/konig.js |
| LIX | paths/eureka_luft/index.js | KCV | depth/konig_caviar.js |
| CAV | depth/caviar.js | LIN | depth/linder.js |
| COR | depth/core.js | MOW | depth/manowar.js |
| DEP | depth/depression.js | MON | depth/money.js |
| FLI | depth/flight.js | NOI | depth/noise.js |
| FLO | depth/flora.js | PST | depth/post.js |
| GRP | depth/group.js | ROM | depth/romance.js |
| INT | depth/interior.js | STR | depth/stress.js |
| SUM | depth/summit.js | DIX | depth/index.js |
| CST | content/cast.js | CAI | content/cast_ai.js |
| CFG | content/config.js | EVC | content/events_common.js |
| HOU | content/houses.js | LIF | content/life.js |
| RAU | content/races_au.js | SHP | content/shop.js |
| STA | content/stats.js | TRT | content/traits.js |
| ART | content/art.js | CIX | content/index.js |
| E** | js/engine/*.js (EAC actions, EFL flow, ERS racesim, EVI vice, EEV evening, EEF effects, EEC economy, ERA races, EPR progression, ECO conditions, ECA calendar, EEN entries, EQT qte, ECS castsim, ESC scenes, EGA game, EUT util, ERO romance, ELI life, EIN inbox, EWO world, EVT events) | U** | js/ui/*.js (UHB hub, UWB webio, ULF life, USC screens, URC race, UFN finale, UDV dev, UDM dom, USM summary, UQT qte, UST store); MAI main.js |

Not rewritten (data, listed in the PDF appendix only): `content/names.js` (the NPC name pool) and the real race names and course notes in `content/races_real.js`.

## Notes for the pass that applies this script to the code

- **Quotes.** The game source uses curly quotes and apostrophes (’ “ ” ‘). Writers typed a mix. `tools/normquotes.py` converts every script to curly before the PDF is built. Inside `${…}` it leaves code alone. Use curly in the code.
- **Gap-fill IDs.** 60 strings were missing from the first ID table: `house:` keys in the tracen/house/flat variants, clock-time titles and subtitles (`05:02`), a few `DO_WHAT`/`to:`/`country:` values, the voice's `???` name, and template-literal log lines in js/engine and js/ui. They were added later with the normal `<CODE>-<line>` scheme and carry `"added": "gap-fill"` in idtable.json. Apply them like any other ID.
- **Not in the script on purpose:** `js/content/races_real.js` (real race data and developer notes), `js/content/names.js` (name pools), house `colors`, code comments, CSS class names, save-format prefixes.
