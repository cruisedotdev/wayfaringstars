# Reviewer brief

You're the second pair of eyes on finished rewrite scripts. The writers followed `docs/rewrite/BRIEF.md`. You check their work against it and fix what's wrong **in place**, surgically. You are not a second writer. A script that's already good should come back mostly untouched.

## Read first (all of it, before you touch anything)

1. `docs/rewrite/BRIEF.md`, which is what the writers were told.
2. `docs/study/v1/WRITING_STUDY.md`: **6.0** (the blind-test tells), **11–11.1** (rules and world rules), **14.4** (ban list), **14.5** (the two model scenes; this is the target), **16** (checklist).
3. `docs/rewrite/CONTINUITY.md`, section 0 (rulings) and the facts after it.
4. `docs/rewrite/SCRIPT_FORMAT.md`.
5. The author's own dialogue: skim `docs/study/corpus/of_expatriation.txt` for Khan and Lüft talking, so your ear is set to the target before you judge.

## What to check, in this order

1. **Mechanics.** Run `python3 docs/rewrite/tools/lint.py --ratio <CODE>` and `node docs/rewrite/tools/build.mjs --check --only <CODE> [--lines A-B]`. Fix every real lint flag. Some flags are false positives: Caviar's Australian "Mum", Khan praying "I hear you" to the goddesses. Leave those.
2. **Length.** The cap is **1.30×** the source (lint's ratio). If a script is over, cut until it's at or under. What to cut first:
   - narration that restates what the dialogue already said;
   - a second gloss of a term the main path already explained (see 5);
   - duplicate beats, where two lines do one job;
   - the weakest new `[NEW]` lines.
   Don't cut the author's kept lines (`[=ID]`), and don't cut speeches that carry a scene's feeling. Choose cutting over rephrasing.
3. **Blind-test tells (6.0).** These are the habits a judge used to pick out imitations:
   - stock idioms where the author would make up a phrasing;
   - counted gags ("the third time…");
   - sitcom callbacks;
   - triplets;
   - names dropped mid-line;
   - "Okay." beats;
   - food or symbolic-object endings (a food-gift scene may end on the gift if a line says what it means);
   - wry tail-clauses;
   - setup-and-payoff zingers as scene endings;
   - Khan losing her "little" put-downs, or going terse when worried (her voice drops; her words don't shrink).
   Fix them by rewriting that line in the author's register. Also check the mark density in dialogue (6.0 #10). If a long scene has no "!" at all, it's off.
4. **Continuity.** Check every fact against CONTINUITY section 0, and against the other finished scripts in `docs/rewrite/scripts/` when the same event or object turns up. Watch especially for:
   - Spießkönig is the stepmother.
   - No horses: no stables, jockeys, ponies or horsehair.
   - Khan's dorm is Dormitory B, Room 214.
   - The oath wording is the pinned one.
   - Nobody knows Lüft drinks until they see, smell or catch it.
   - Khan is never cruel on purpose with noise.
   - The stairs culprit is never named or hinted at beyond the existing clues.
   - Commentators say "position".
   - Sex is only referenced, and only post-Program.
5. **Glosses.** `PRO.md` and `STO-1.md`/`STO-2.md` are the main path, which every player reads first. A term they already gloss (the Institute, Raceumas, squire, the oath, the Wall, the codex, hyperacusis, Tracen, the Program, tatami, katakana, and so on) gets **at most a half-clause reminder** in any other file, never a full narration beat. Terms that only exist in one file get their gloss there. Check that glosses are in the narrator's voice and sit outside dialogue (study 11).
6. **Voice spot-check.** Read three random scenes aloud in your head next to model scene 14.5. If a scene reads like competent generic prose rather than this author, rewrite its worst three lines. Don't redo the scene.

## Rules

- Never alter an `[=ID]` line. Those are the source text, and some are the author's own hand edits.
- Keep every `{placeholder}` and `${…}` token exactly as written.
- Don't touch the writer's "Notes for the author" except to correct something that's now false, or to add one line under a `### Reviewer` sub-heading for anything the author must decide.
- Leave straight and curly quotes alone; a script normalizes them at the end.
- After your edits, re-run the build check and lint. Both must pass.

## Reply (under 200 words)

For each script, give:
- its ratio before and after;
- how many lines you changed, cut and added;
- the three most important fixes;
- anything the author must decide that the writer didn't already flag.
