# Applying the script: the hand-placed part

`tools/apply_script.mjs` has already put the rewrite into the game code: 4,846 rewritten strings, 25 cuts and 819 new lines, each placed next to its neighbour by ID. What's left needs a person: new lines that start a branch or need a **new condition**, cuts of a value that isn't a list item, and the writers' proposed code changes. Your list is in the file the coordinator gives you. Each item has its script location (`scripts/<FILE>.md:<line>`), the scene, why the tool skipped it, and the lines.

## The source of truth

The scripts in `docs/rewrite/scripts/` are what the author approved. For each item, read the scene in the script (indentation = branch depth, `⟨if: …⟩` / `⟨else⟩` notes = conditions, `⟨CHANGE: …⟩` = a proposed code change), find the same scene in the code (search for the text of a neighbouring line: it is already in the code in its new wording), and make the code play exactly what the script shows.

- Copy every line's text exactly as the script has it, without the display label (`CHOICE:`, `MAIL:`, `TITLE:` and so on) and without `⟨notes⟩`. Keep speaker ids (`khan:`), `~ ` (inner voice) and `!! ` (noise quicktime) prefixes, since they are part of the string. Use curly quotes as written; escape the string's own quote character.
- Lines tagged `[NEW]` in the author's locked scenes (`docs/rewrite/locks.json`) are the author's own words: character for character.
- Don't change any other text. Don't reword anything. If the script and the code disagree somewhere outside your items, note it in your reply rather than fixing it.

## How scenes are built

Read `js/engine/scenes.js` (`runBeat`, about lines 50–100) and the header comment of `js/engine/conditions.js`. A scene's `lines`/`then`/`else` are arrays of beats. A beat is a string (one line) or an object: `{ if: COND, then: [...], else: [...] }`, `{ when: COND, text: '…' }`, `{ choice: … }` and so on. So:

- **A new conditional line:** insert a beat `{ if: { trait: 'hyperacusis' }, then: ['…'] }` (hyperacusis is the trait id; `LOUD` in some files is the same condition). For an else-beat, add `else: ['…']`.
- **A new line at the start of a branch:** put it first in that branch's array.
- **New lines after a branch** (the script shows them at a lower indent than the lines above): add them to the outer array after the beat that holds the branch.
- **A new line in a choice's outcome** that the script shows for every outcome of the choice: put it in each branch where it plays, or before the branching beat, whichever matches the script.
- **A cut of a chatter or object value:** remove the whole entry it belongs to (for example a chatter object `{ text: '…', when: … }`), unless that breaks something; then say so.
- Conditions you can use are listed in `conditions.js`. Look at how nearby scenes write the same condition before inventing one.

## When you're done

- `node --check <file>` for every file you touched.
- `npm test` from the repo root: it must pass, with no new warnings.
- Edit only your own files. Other agents are editing other files at the same time.
- Reply in under 200 words: items done, code changes made (one line each, with the condition you used), and anything you couldn't do or had to decide.
