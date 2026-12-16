# Editor update: routines

## Golden harness (canon must play the same)

`npm run golden` plays 11 fixed bot games on Lüft's career (tools/golden.mjs) and compares each
checkpoint against the recording in `tools/golden/*.json.gz`. A checkpoint is every `io.checkpoint()`
(prologue turns, each hub visit, before the evening).

Recorded per checkpoint: date/step, a hash of everything the io was shown since the last checkpoint
(lines, choices with lock state and odds, hub and evening menus, race calls and results, quicktime
captions, notices), stats, roofs, apts, style, traits, every meter, every flag, bonds, events seen,
queue, injury, race count and the last race, career status/hail/tier/rank/peak, the RNG position,
a hash of the cast state, mail/diary counts, and the world top 20 with points.

Strictness: **exact** (my default for the §9 question). Every field, every checkpoint.
`Math.random` is swapped for a seeded generator per game so text picks repeat.

- `npm run golden` → ✓ or the first differing checkpoint per game with the fields that moved.
- `node tools/golden.mjs --only=<name> --verbose` → every differing field for one game.
- `node tools/golden.mjs --coverage` → which canon events the suite reaches (416/753 at pass 0).
- `npm run golden:update` → re-record. **Only** after every difference is explained (to Soup, for
  engine passes) and accepted. Commit the new recordings in the same commit as the change.

Suite: six strong-bot careers (gray, wiped, rail ×2, lost), one strong graduate who hails Tracen
(seed 159380, the only graduate in 80 strong seeds), two default-bot early losses, two random-bot
runs. Not covered well: the Linder and Zange paths (0/17, 8/80), house hails, most romance.

## Merging `main` into `editor`

Before every pass, and after any fix lands on `main`:

```sh
git checkout main && git pull            # if there is a remote
git checkout editor
git merge main                           # resolve conflicts in favour of main's content fixes
npm run golden                           # main's fix may change canon play on purpose:
```

- If golden is unchanged: commit the merge, carry on.
- If golden changed: the change came from `main`, so it is a canon change Soup already made. Check the
  diff is in the area the fix touched (`--only=… --verbose`), then `npm run golden:update` and commit
  the recordings with the merge ("golden: re-record after merging main (<fix>)").
- Never merge `editor` into `main` before pass 12.
