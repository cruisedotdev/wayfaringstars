# König: the UI text pass (round three, after the playtest)

What Soup asked for, in their words:

> A lot of the buttons, text, and more should be simplified in text (shorter, concise explanation
> strings. no extra facts), and, like the war map, should cut into different sections in a unified
> list/list with the same starting point, visually, where the buttons are, like a table of sorts, just
> to make the information more easy to consume.

Read first: `docs/study/WRITING_STUDY.md` (§5: the UI is mechanical, plain), `docs/rewrite/CONTINUITY.md`.
Then run the humanizer skill over what you wrote. Soup's own style outranks it.

## What counts as UI text

- Choice `hint:` strings (the grey line under a button).
- `lockText`, unless it's an in-character line. Those stay as they are.
- `{ text, style: 'sys' }` lines (THE VOTE:, COUNCIL ·, KÖNIGSSTÄTTEN → …).
- `game.notice(...)`, `s.turnNotes.push(...)`, toasts (an action's `run()` return value).
- Panel `label` / `desc`, panel blocks (heads, subs, rows, text).
- Day-action labels and descs, statusLines, trait names and descriptions.

Story prose and dialogue are **not** part of this pass. Don't touch them.

## The rules

1. **A hint says what the choice costs or changes, nothing else.**
   - Numbers are fine: `Treasury −€80k. Self-worth −2.`
   - Aim for under ten words. Cut anything the player can already see:
     - the button's own text;
     - the vote tag under it (In Support / Against / Abstain / Other);
     - the window it's in.
   - No reasons, no flavour, no background, no "(What the generals do with no order.)".
2. **Vote choices:** a tag under each button now says the side, and the count plays out as a
   hemicycle. So drop the house natures from vote hints ("Schulz for. Beowulf against. Your mother:
   for."). Keep only what the choice does besides the vote (`Self-worth −2`, `If it carries: Treasury
   −€30k`). If nothing is left, delete the hint.
3. **Check every number against the code.**
   - A hint that names an effect must match the `do:`.
   - If they disagree, fix the hint, not the effect, and list it in your report.
4. **sys lines and notices:** one short sentence, or a label and a value. Explain a rule once, where
   it first matters, in one line. Don't repeat it in every window.
5. **Panels are tables.**
   - Use sections: `{ head, sub }`. The sub is a short status, e.g. `Funded: 1 more turn · 2 paid`.
   - Use `{ list: [...] }` rows for anything with a name and a value or an action:
     `{ name, desc, right, tone, act: { label, run, off } }`. See `js/ui/hub.js` panelBody.
   - A row's button sits in the first column, so every row starts at the same place.
   - Put the action in the row (`act`), not at the bottom. Mark the panel action `inline: true`, with
     an `id`, in the panel's `actions(game)`. The bots still press it from there (`js/sim/bot.js`
     reads `actions` and their `bot` predicates), so keep those.
   - `off: 'Not enough.'` disables a row's button and says why, in two or three words.
   - `desc` is at most one short sentence. `right` holds the numbers: cost, count, percent.
   - At most one dim line of rules per section.
   - `{ pre }` monospace tables become `{ list }` rows.
   - Bars (`{ rows }`) stay where a meter is shown, but shorten their `sub`.
   - **The model is the War Map:** `features/war_council.js` councilBlocks and `warmap.js` warMapView.
6. **Plain words.**
   - No "Head of Estate's prerogative" style.
   - Say `Pressure +3`, not "it weighs on you".
   - Use the game's meter names as the player sees them: Honor, Self-worth, Pressure, Treasury,
     Beowulf (the house's short name), Energy, Stress.
7. **Keep Soup's hand edits.** If a line reads like their voice (first-person, blunt, run-on,
   concrete), shorten it gently and don't rewrite it.

## Don't touch

These belong to the lead:
- `committee.js` motion(), motionVotes, tally, addVotePreviews, tagChoice;
- `engine/scenes.js`, `ui/vote.js`, `ui/webio.js`, `ui/hub.js`, `css/style.css`;
- the War Map's councilBlocks layout (you may shorten its strings).

If you need a new block feature, say so in your report.

## Checks before you report

- `node tools/check-content.mjs` (OK, 6 warnings)
- `node tools/golden.mjs` (✓)
- `timeout 900 node tools/endings.mjs`
- `timeout 600 node tools/sim.mjs 8 --path=zugzwang_konig --strong` (all complete)
- For a panel: `node /tmp/claude-1000/s/853132682577/scratchpad/dumppanels.mjs <save> <Panel>` prints
  it as text. The saves are in `tools/saves/konig/`; see its README.
