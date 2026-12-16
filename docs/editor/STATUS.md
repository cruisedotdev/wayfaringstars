# Editor update: overnight status

Run: 2026-12-16, 00:12 → 06:42 PST (6½ h). Branch `editor`. One commit per pass.
`main` had nothing new to merge (it is an ancestor of `editor`).

## Done

### Pass 0: safety net
- `npm run golden` (tools/golden.mjs): 11 bot games on Lüft's career, digest at every checkpoint,
  exact match. Details and the merge-from-main routine: docs/editor/ROUTINES.md.
- The sim bot moved to `tools/bot.mjs` (shared by sim and golden); `npm run sim` output unchanged.
- `tools/smoke.py`: headless Firefox over Marionette, random-clicks real games and reports any
  uncaught error, `console.error` or crash screen. `python3 tools/smoke.py --secs=90`.

### Pass 1: one world per game
- No file in `js/engine` or `js/ui` imports `js/content` any more. Everything reads `game.content`.
- `buildContent()` now also returns: `statIds, statById, gradeBands, standingBands, apt, aptKeys,
  distNames, moods, coreMeters, romanceStages, mornings, milestones, eveningText, newest, giftPrefs,
  giftBond, giftLinesDefault, sendHome, castAI, startRel, castSeeDefault, castActDefault`.
- New `js/engine/tables.js`: `grade(content, v)`, `standingLabel(content, v)`, `viceLevel(def, v)`.
- Signature changes: `scoreStats(game, stats, apt, distCat, surface)`, `stageName(game, n)`,
  `giftSpecial(game, castId, itemId)`, `npcStats(npc, cy, game, { star })`.
- `distCat()` moved from content/stats.js into engine/races.js (the four distance bands are race
  roles, like the six stats).
- Golden: unchanged. Smoke: 7 random games in the browser, no errors.

## My own calls
- §9 Pass 0: golden is **exact** (every field, every checkpoint). `Math.random` is seeded per golden
  game so Lüft's `pick()` text repeats.
- Golden suite picks: see ROUTINES.md. Only 1 in 80 strong-bot seeds graduates the Program, so the
  Linder/Zange/house-hail content is thin in the suite (416/753 events reached).

## Questions for you
