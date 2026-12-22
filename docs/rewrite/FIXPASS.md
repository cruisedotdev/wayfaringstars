# Fix pass brief (round two, Dec 14)

The author read the rewrite script and started editing it. Their edits are already imported into `docs/rewrite/scripts/*.md`. They sent three complaints, and you're fixing them in the scripts assigned to you:

1. Way too many similes and metaphors.
2. A lot of random events are "out there": wacky, quirky. "Just be simple and concise, like, 'Flora wants to hangout.' It's that simple!"
3. Some dialogue still flows horribly.

## Read first, in this order

1. `docs/study/v1/WRITING_STUDY.md` **section 17** (all of it). It's built from the author's own edits, and it wins over everything older.
2. The rest of the study only as needed: 6.0 (dialogue findings), 8 (voice sheets), 11 (punctuation), 16 (checklist).
3. `docs/rewrite/SCRIPT_FORMAT.md` (the line format) and `docs/rewrite/CONTINUITY.md` section 0, including the new "author's DOCX edits" entry.
4. `docs/rewrite/locks.json`: the lines you must not touch, per script file.
5. Your scripts, whole, before changing anything. Then read some of the author's edited scenes in them (the ones listed under `scenes_you_edited` in locks.json) to hear what the author is doing.

## What you must not touch

- **Locked lines** in `locks.json`: every ID in `your_edited_ids` and `your_original_game_lines`, and every `[NEW]` line whose text is in `your_new_lines`. These are the author's words. Don't change a character, not even quotes or dots.
- **Scenes in `scenes_you_edited`:** the author has already worked these. You may only remove similes and metaphors from the lines in them that aren't locked. No other changes in those scenes: no new lines, no cuts, no reflowing the dialogue.
- `${…}` and `{…}` tokens, speaker ids (`khan:`), display labels (`CHOICE:`, `MAIL:`, `DESC:`…), ⟨notes⟩ and ⟨CHANGE⟩ notes stay as they are, except that you update a note when you change the line it describes.
- Don't change mechanics, flags or conditions. You're fixing words.

Every other line is fair game, including `[=ID]` lines (most "kept" lines were written by an earlier AI pass, not by the author). When you change a `[=ID]` line, retag it as `[ID]`.

## What to do, in priority order

1. **Similes and metaphors (study 17.1).** Run `python3 docs/rewrite/tools/similes.py <your files>` for the list, then also read for bare metaphors and objects that want, know or owe things. Most go entirely: say the plain thing. Keep at most one per scene, only for pain, noise, fear or a body pushed past its limit, and only if it's plain. Nothing decorative in menus, descriptions, mail, invitations, goals or chatter.
2. **Event premises (study 17.2).** For every event, invitation, mail, goal and chatter line, ask: is the premise something that happens to teenage athletes in a dorm, and is it said in one plain sentence first? If it's a staged comic bit, replace the premise with a plain one: "Flora wants to hang out." "Khan's back late." "Caviar's mum sent photos." Then let the people in it talk normally. Remove whimsical props and set pieces. Keep the scene's mechanics and its emotional point.
3. **Dialogue flow (study 17.3).** Read every exchange out loud as two people. Each line answers, questions or reacts to the one before. Split long explaining speeches with a reaction; cut speeches down where a short reply does it; add the stalls and restarts people do when they're moved or caught out (sparingly); give Lüft teenage reactions ("Huh?", "Oh, fuck.", "That's really weird."). Cut button lines and wry tails. Fix the joins between lines rather than polishing the words.
4. **Menus and descriptions (17.5):** what it does, nothing more.
5. **Voices (17.6):** match the updated sheets: Khan's mail formal and intense without emoji, Man O' War's mail in lowercase slang, König terser, the Director sillier, Linder warmer.

## Style rules that still apply

No em dashes. "…" for the ellipsis, but keep the author's ".." and "..!" where they wrote them. American spelling, except Caviar's family's "Mum" and "torch". No horses in this world (gates, training strips, the last 200 meters). Nobody knows about the drinking until they see, smell or catch it. Khan is never cruel with noise on purpose. Swearing is fine and ordinary.

## Length

Shorter is fine. Most of these fixes cut words. Don't pad.

## When you're done

- `node docs/rewrite/tools/build.mjs --check --only <CODE>` must show full coverage for every script you touched (`--only` takes the code prefix, e.g. `KHL`).
- `python3 docs/rewrite/tools/lint.py <your files>` shows 0 real flags. Lint may flag the author's locked lines (for example "Umamusume" in the About page): leave those.
- Re-run `similes.py` on your files. Report the before and after counts.
- Under the file's `## Notes for the author`, add a `### Fix pass` sub-heading with at most five bullets: what you changed in a way the author should check (a premise you replaced, a scene you reflowed), in plain sentences.
- Reply in under 150 words: files, simile counts before → after, premises replaced (count and two examples), and anything the author must decide.
