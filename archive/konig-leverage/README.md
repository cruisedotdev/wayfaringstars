# König's leverage on the houses (cut)

Leverage was half of `js/content/paths/zugzwang_konig/features/intrigue.js` (2.1.2, round three,
docs/konig/PLAN.md §5, 135). König found things out about the houses, and each secret became a card.
She could hold four. She could spend one to turn a house's vote at a committee motion, or to stop a
hostile house's sabotage. A house she used a card on might find out later and hit back.

It was cut on 2026-12-20. The user's words: "House leverage adds very little to the game, so cut and
archive its content for now." The other half of the file, the six crises, stayed in the game. They
live in `features/crises.js` now and keep the old scene ids (`konig.intrigue.crisis.<id>.<n>`) and
state key (`s.kp.intrigue`). Nothing here is loaded by the game.

## What's here

- `intrigue.js` is a verbatim copy of the file as it was before the cut, leverage and crises both.

## How it was wired

- **The cards.** `SECRETS` holds the facts, one house each. `giveCard` adds a card to
  `s.kp.intrigue.cards`, and `cardFor(game, house)` finds one. Cards came from four places:
  - `konig.intrigue.overheard`: two heads talking after a session
  - `konig.intrigue.tapes`: a Müller tape that ran on after the race, when House Müller was at 60%+
  - `konig.intrigue.zange`: Socialize with Zange, once she lives near König
  - gossip: the `afterAction` hook, after House Business, as a notice
- **The crises that gave cards.** Four crisis endings gave one, through `give(id, 'crisis')`:
  - threat 3, "Leave him to the guard" (`beowulf.cells`)
  - heir 2, "Take the lists" (`geriat.lists`)
  - doping 2, "Keep it to yourself" (`asche.doctor`)
  - fire 2, "Tell Heinrich, alone" (`beowulf.gate`)

  `crises.js` dropped those cards. Each of these choices except "Take the lists" adds to `kp.hard`
  now.
- **At a motion.** `committee.js` exported `setMotionLeverage(fn)`. intrigue.js set the hook, and
  `motion()` called it before the count. It offered to turn up to two houses voting against her side.
  `count(ctx, turned)` put the turned houses on her side and left them out of the +1 for voting with
  her.
- **On a sabotage.** `mech.js` sets `flags.sabotage` to a house under 25%. A turnStart rule
  (`konig.intrigue.sabotage`) played the scene of the same id first, if she had a card on that house.
  Spending the card cleared the flag, so the house's own `konig.house.sabotage.<id>` didn't play. The
  flag and the house's scene still work without it.
- **Feared.** Every spend added 1 to `kp.hard`. `hardness()` in `features/traits.js` counts it toward
  Feared (4 or more).
- **The backlash.** A spent card could come back on her: 20% the first time on a house, +20% for each
  earlier spend on it, 80% at most. 2–5 turns later `konig.intrigue.backlash` played: that house −15
  (−10 before she was Head), Honor −3, Pressure +6, stress +5.
- **The panel.** KÖNIGSSTÄTTEN → Leverage (`id: 'leverage'`) listed the cards, the spent ones, and
  any crisis going on. `crises.js` has a 'Crisis' panel in its place, shown only while a crisis is on.
- **The changelog.** The 2.1.2 notes in `js/ui/screens.js` mention it: "leverage on the houses, and
  crises that take a few turns to get out of".

## Putting it back

1. Copy `intrigue.js` back to `js/content/paths/zugzwang_konig/features/`.
2. In `features/index.js`, import it in place of `crises.js` (`intrigue` in `FEATURES`, same spot),
   and delete `features/crises.js`. The archived file has the crises in it, with the cards.
3. In `committee.js`, put back the hook: `let leverageHook = null;`, `export const setMotionLeverage =
   (fn) => { leverageHook = fn; };`, the `turned` argument to `count` (and its two uses), and
   `motion()`'s `fn` calling `leverageHook?.(ctx, mo, motionVotes(...), count) || count(ctx)`.
   Check that against the motion() of the day, since it was rewritten after the cut.
4. The archived file has no `kp.hard` on the crisis choices (`crises.js` added those when the cards
   went). Spending cards was Feared's main source.
