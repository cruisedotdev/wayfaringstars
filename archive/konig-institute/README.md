# Running König's Institute (cut)

The Institute is the house's school: the knights, the squires and the aspirants. In 2.1.2's round three
(docs/konig/PLAN.md §5, 130, 134, 140, 144) König ran it from a window and a day action. It was cut on
2026-12-20. The user's words: "Training the squires knights and aspirants isn't exactly required. It
feels more like a subtask. Throw that feature into the archive, but still keep them in lore."

The knights, squires and aspirants are still in the story. `features/institute.js` now holds only the
roster the war uses (sending knights and squires to the front, a knight falling), with the same API, and
the duels and crises pick knights from it. Nothing here is loaded by the game.

## What's here

- `institute.js` is a verbatim copy of the file before the cut.

## What it did

- **THE INSTITUTE window:** the knights with ratings and status, the yard, the regime, the knights'
  league table and the last results.
- **The day action, The Institute:** hold trials (aspirants to squires), put a squire up for a G1 (win it
  and she's a knight: `konig.institute.spurs`), or spend the day with the knights, the squires or the
  aspirants. During the Program it went by letter through Zwischenzug and counted half.
- **The regime:** steady, hard drill, race the league, go easy. It moved ratings, injuries, league form,
  the yard's mood, and Beowulf against Schulz.
- **The knights' league:** a round a month from March to November, six teams, judged in December
  (Honor, Beowulf, Pressure). Suspended at war.
- **Retirements:** knights left at the end of their last season.
- **Beloved of the Institute:** a trait for enough days with all three tiers (`konig.institute.beloved`):
  Honor +1 a month, and the squires come out for her. The trait's definition stays in the game so old
  saves still show it. The lines that read `flags.beloved` (the duels' rail, Flight's gates in
  `features/npcs.js`) went with it.

## What changed with it

- `features/duels.js`: the knight's challenge came when the regime was Go easy for four turns or she
  hadn't been to the Institute in twelve; now it's Honor under 45. The squire's challenge (a squire
  passed over for a G1) is gone.
- `js/sim/bot.js`: the bot's Institute visits and its choices there.
- `js/engine/events.js`: a queued scene that no longer exists is skipped, so a save with
  `konig.institute.spurs` or `konig.institute.beloved` waiting still loads.
- `tools/konig-saves.mjs`: the `21-2005-institute` save.

## To bring it back

Copy `institute.js` over `js/content/paths/zugzwang_konig/features/institute.js`, put back the duels'
knight condition and the squire's challenge (git history: before the 2.1.2 commit "Institute archived"),
and the bot's lines.
