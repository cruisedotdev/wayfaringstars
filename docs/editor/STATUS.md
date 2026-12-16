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

### Pass 2: Lüft's systems become blocks
Every Lüft-only rule left in the engine is now data, with her exact numbers supplied by canon data.
Golden: unchanged at every step. Checker knows every new field (typos are errors).
- **Trait modifiers** (`traits.js` `mods`): `gain{meter:×}`, `relief{meter:×}`, `bondGain`,
  `bondNoFloor`; `unlocks.evening`. Depressed = `gain.stress 2, relief.stress 1`; Numb =
  `gain.stress 0.5, gain.worth 0, bondGain 0.5, unlocks trouble`; Tyrannical = `as numb,
  bondGain 0.25, bondNoFloor`. `game.activeTraits()` resolves `as`. `config.stress.depressedRelief`
  moved onto the Depressed trait.
- **Meter gain curve**: `meters.worth.gainCurve { per: 100, floor: 0.2 }` (was hardcoded).
- **Reactions** (`path.reactions`, engine/blocks.js): gateRefusal, inquiry, raceDrinkSeen,
  giftLoved, dateLoved, loudDate, callHome. Send-home rows and morning mods take any meter key.
- **Quicktime affliction**: `config.qte.trait / meter / doneFlag / firstNote / goodAt` (canon:
  hyperacusis, adaptation, `adapted`). `afflicted()`, `adaptLevel()`, `hearsNoise()` in qte.js; the
  race screen and hub read them.
- **Race tactics**: the catalogue moved to `content/tactics.js` (world `tactics`). `needTrait`,
  `alt: [{ trait, label, desc }]` (was `cruelTactics`), `after: { chance, note, m, reaction,
  injury }` (was the hardcoded barge/redline aftermath in flow.js).
- **Partner notice**: `cast_ai.js` `NOTICE_BOOST` (Khan ×1.5 from stage 3, max 0.95).
- **Named races**: `marquee: true` and `theme: '<castId>'` on race data (Krönungsrennen → König's
  song) instead of two hardcoded lists.
- **Knights**: house and traits are data on the world's `knights` list.
- **Call home** lock: `path.callHome.lockIf / lockReason` (canon: Silence).
- Recap colours: any meter with `danger: true` reads "up is bad" (was `fracture` by name).
- Already data before this pass, left as is: lock text (`req` + `lockText`), the inner voice
  (`path.innerVoice`), forced coping (scenes with `lose: 'day'`).

### Pass 3: registry, rules, expressions
- **Conditions** are a registry (`CONDITIONS` in conditions.js: key → eval) with `CONDITION_INFO`
  (group, label, value type, ops, fixed words, describe). `describeCond` reads it; its output is
  byte-identical to before on all 4110 condition objects in canon. New: `explainCond(cond, ctx)` for
  "why didn't it fire?" (every part pass/fail, `chance` shown as random and not rolled), and the
  `expr` condition.
- **Effects** are an ordered registry (`EFFECTS` in effects.js, same order and guards as the old
  function) with `EFFECT_INFO`. Numbers in stats/roofs/m/bond/rivalry/add can be `{ expr }`.
- **Expressions** (`js/engine/expr.js`): + − × ÷ %, comparisons, && || !, ternary, min/max/round/
  floor/ceil/abs/clamp/sqrt/pow, seen(), wins(), random(); names read stats, meters, `flag.x`,
  `bond.x`, time, and whatever a rule's moment passes in. Compiled once to closures, no `eval`.
- **Rules** (`js/engine/rules.js`, `path.rules`): `{ id, trigger, when, do, play, queue, once,
  cooldown, priority, quiet, note }`. Moments wired into the flow: turnStart, turnEnd, monthEnd,
  yearEnd, raceBefore, raceResult, trainFail (adds to the failed training's own effects), hail,
  graduation, expelled, retire, rankMark, summit. Watches (checked at turn start and end): meter /
  stat / bond / rivalry crossing a value, romance stage change, flag set, event seen, trait
  gained/lost. Rules only add state (`ruleLog`, `ruleWatch`) when they use once/cooldown/watches.
- **Lüft rewritten as data, golden unchanged**: the Spießkönig oath inheritance (when + expression;
  1616-case grid test against the old function: identical), the turn-end Fracture tick (three quiet
  rules), failed-training Fracture (a trainFail rule with `injured ? 9 : 5`), Sound Therapy's
  effect (two expressions). The König rivalry pin stays a hook.
- Checker: effect keys come from the registry; rules, expressions (compile errors are errors,
  unknown names are warnings), data inheritance sources and path actions are checked.

## My own calls
- §9 Pass 0: golden is **exact** (every field, every checkpoint). `Math.random` is seeded per golden
  game so Lüft's `pick()` text repeats.
- Golden suite picks: see ROUTINES.md. Only 1 in 80 strong-bot seeds graduates the Program, so the
  Linder/Zange/house-hail content is thin in the suite (416/753 events reached).

- Pass 2: the `?dev` panel still has Lüft-specific buttons (Khan stage, worth, König flags). It's the
  canon dev tool; plan §5.5 folds it into test mode, so I left it.
- Pass 2: `sfx.js` voice ticks are still keyed by canon speaker id in the UI. They move with "Audio &
  voices" (pass 8).
- Pass 2: the race-role tables (stat weights per distance, facility noise, distance bands) stay in
  the engine, as the plan's "six stats with fixed race roles" says.

- Pass 3: rules fire every rule that holds for a moment (priority order), not just the first.
  Effect lines from a rule show as one notice line unless `quiet`.
- Pass 3: watches are checked at turn start and turn end only (not after every scene). Cheap and
  predictable; finer timing can come later if a disc needs it.
- Pass 3: in expressions an unknown name reads as 0 (the checker warns) rather than crashing a game.

## Questions for you

1. **`oathClaimed` is never set anywhere in canon.** The oath inheritance (and the old code it
   replaced) reads it: a claimed oath keeps the inheritance after a revoke and pulls 25% harder.
   Only the `?dev` panel sets it. The checker now warns about it. Is there a scene that was meant
   to set it, or should the reads go?
