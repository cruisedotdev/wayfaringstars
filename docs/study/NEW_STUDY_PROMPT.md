# Prompt: write the new Wayfaring Stars writing study

*For Soup: start a fresh Claude Code session in this repo on Opus 5.6 at xhigh effort and send:*
`Read docs/study/NEW_STUDY_PROMPT.md and do all of it.`

Everything below is for Claude.

---

## The job

Write a new study of how Soup, the author of this game, writes. It replaces `docs/study/WRITING_STUDY.md` (called v1 here, written Dec 13–14, 2026 with Opus 5.5).

The reader is a future Claude session that has never seen Soup's writing and is about to write or edit game text: dialogue, narration, keitai mail, invites, menus, news. After reading the study it should produce lines Soup keeps instead of rewriting. That is the only measure of success. Soup also reads it, to correct what you got wrong.

This is one run with no check-ins. Don't stop to ask questions: make the call, write it down, and put open questions in the final report. Don't change game text or anything in `js/`. Don't commit.

Soup's order of priority, in their words: **My Dialogue > My Style of Writing > Humanizer Results > Current.** Things Soup has said outright (`later_edits/8_rulings.md`, the memory files) beat anything you infer.

## What to read

All of it is Soup's own writing unless the table says otherwise.

| Path (under `docs/study/`) | What it is |
|---|---|
| `corpus/of_expatriation.txt` | 11,000 words of third-person fiction with this cast. The best long dialogue there is. The second half is in a smoother register; v1 section 13 covers which half to follow. |
| `corpus/fanfiction.txt` | Two romance scenes, 3,300 words |
| `corpus/agnes_flora_entry.txt` | First-person confessional, 1,250 words |
| `corpus/konig_profile.txt`, `corpus/bayern_wiki.txt` | Mock database page and mock encyclopedia article |
| `corpus/design_outline.txt`, `corpus/konig_career_outline.txt`, `sources/plan.txt` | Planning notes: how Soup talks, and what they want from a scene |
| `corpus/in_game_edits.txt` | Early hand edits in the game |
| `corpus/later_edits/1` and `2` | **Dec 14: 332 before/after edits to Claude's script, plus six later scenes** |
| `corpus/later_edits/3` to `5` | Dec 15: canon-cameo drafts, record-wall descriptions, Zange's mail |
| `corpus/later_edits/6` | **Dec 20: 68 before/after edits to mail and invites, across nine characters** |
| `corpus/later_edits/7` and `8` | Changelog lines, and what Soup has said about the writing |
| `WRITING_STUDY.md`, `v1/calibration/` | v1 and its tests. Claude's work: a source of claims to check, never of voice. |

Also read the memory files on voice, dialogue rhythm, plain-not-quirky, Zange, noise lines, content boundaries and character personalities, and `docs/rewrite/CONTINUITY.md` for facts.

Two traps in this material:

- **In a before/after pair, only the change is Soup's.** Most of the words in a `+` line are still Claude's. Study what was cut, added and swapped. Don't quote a whole `+` line as Soup's prose, and don't count statistics over the `+` lines as if they were.
- **The game's current text is mostly Claude's.** So are the short bios in `js/content/cast.js` and the 2.0 and 2.0.2 changelogs. Don't use any of it as evidence of voice. An unedited line isn't an approved one either, because Soup didn't read everything.

## What went wrong with v1

Fix these. They're the reason for a new study.

1. **It argues with itself.** Section 17 was added on top of 16 older sections and says it wins where they disagree, but the older text is still there. The checklist in section 16 says a line shouldn't always answer the one before it, and then says each line should follow from the one before. The König sheet says never write her saying "I love you" outright; 17.6 says she can. A reader has to work out which rule is live. In the new study each question gets one answer, in one place.
2. **It teaches from Claude's writing.** The voice sheets have "sample lines" Claude invented, and 14.5 holds up two scenes Claude wrote as the target. Every example of good writing in the new study must be Soup's, with its source file. Claude's lines appear only as the "before" in a pair.
3. **It was tested on the wrong thing.** The person writing the imitations was the person who had just read the whole corpus, and three blind tests reused nearly the same four author passages. Nobody tested whether a fresh writer with only the study does better, or whether it predicts Soup's edits, which is what the study is for.
4. **It missed what came later.** Everything after Dec 14 is new, and mail is where Soup has rewritten Claude the most.
5. **It's 27,000 words**, 7,000 of them an appendix on real conversation. The rules a writer needs are spread through all of it.

Some of v1 is good, especially 6.0 (what the blind judges caught), 11 (mechanics) and 17. Keep what survives checking against the corpus, in your own arrangement. Don't use v1's outline as your outline.

## Leads to check

I noticed these while collecting the later edits. They're starting points, not findings. Test each one against all the evidence and drop it if it doesn't hold.

- Soup deletes a verbal tic once it becomes a formula. Twelve of Flight's mails ended in "nvm" and Soup took it off all twelve. "Sorry" came off many of Caviar's, often replaced with ":)". Compare the rulings on "200 steel boots" and "the Gaze, the Pace, the Form". This could be the most useful rule in the study: a character trait is not a catchphrase.
- Soup cuts the coda, the last small line that adds a wry or tender touch ("You're welcome.", "Don't make it weird.", "Just so you know."), and often puts a direct request, a crude joke or a plain feeling there.
- The Dec 14 edits took the exclamation marks in those lines from 88 to 163. v1 already lists Soup's punctuation rates; see whether Claude is still too quiet.
- Soup's edits are about the same length as what they replace (173 shorter, 138 longer). "Make it shorter" is true for UI text and maybe not for scenes. Find out where each applies.
- Humor gets ruder, sillier and more random ("Furlong is a funny word. Heh."), where Claude's was dry and constructed.
- Characters differ in mechanics as well as mood: Lüft's mail now starts with capitals, Man O' War's stays lowercase with texting spellings. Work out each character's typing separately.

## How to work

### 1. Set aside test material before you read

Write a script that does this in the scratchpad **without printing what it picks**, using a fixed random seed:

- **60 edit pairs** from `later_edits/1` and `6`, where the `+` side has at least 6 words and isn't quoted in v1 (no shared 5-word run). 20 are for development, 40 for the final test. Spread them across scenes and characters.
- **8 dialogue passages** of roughly 100–200 words from `of_expatriation.txt` and `fanfiction.txt`, also not quoted in v1. 3 for development, 5 for the final test. If there aren't 8 good ones, use fewer and say so.
- Leave out the `luft.romance.adult` scenes from tests and from the study's examples.

Have the script write copies of those corpus files with the held-out parts removed, and read only the copies. Don't open the development items until step 4, or the final ones until step 5. If you see one by accident, replace it and note it.

### 2. Study

Read the corpus yourself, in full. It's about 45,000 words and this judgment is the job, so don't hand it to an agent and work from a summary. Count things with scripts where counting helps, and say what was counted.

For each pair, ask what Soup wanted that the line wasn't doing. Then look for the same preference in the fiction. A rule supported by both the edits and the fiction is solid. When they disagree, the edits win for game text, because they're Soup working in this format.

Give each rule its strength: how many examples support it, and what goes against it. Say so when something is a guess from one or two cases.

### 3. Write the draft to `docs/study/v2_draft.md`

One file, two parts:

- **Part 1: the guide.** Everything a writer needs, readable in one sitting, up to about 7,000 words. The few rules that matter most come first. Then dialogue, narration, mail and invites, UI text, punctuation, and one voice section per character. Each rule says what to do and why Soup wants it, and shows it with one or two real pairs or quotes. End with a short checklist for reviewing finished lines.
- **Part 2: the evidence.** As long as it needs to be. Support and counterexamples for each rule, the counts, more pairs by character, which v1 claims you kept, changed or dropped and why, the test results, and a list of settings Soup can change.

Move v1's Appendix A (real conversations) to `docs/study/REAL_TALK.md` unchanged and point to it from Part 2. Facts about the world belong in `CONTINUITY.md`: link there instead of repeating them, and list any fact you think is missing from it in the report.

Write it plainly. Soup finds decorated, quirky or padded prose annoying, and a style guide full of it teaches the wrong thing.

### 4. Test on the development items, up to three rounds

**The writer** is a fresh Opus 5.6 agent (`model: opus`, default effort) that gets one study and the task, and is told to open no other file in the repo. Run it twice per round with identical tasks: once with v1, once with the draft. Same model on both sides, so the difference is the study.

- *Edit task:* the `-` side of each pair, with the scene and speaker. "Edit each line the way the author would. Leaving a line alone is allowed."
- *Scene task:* a neutral two- or three-sentence brief of what happens in each held-out passage, with who's there and the length. Have a separate agent write the briefs, and check that they don't leak Soup's phrasing.

**The judges** are three fresh Sonnet 5.6 agents (`model: sonnet`, high effort). They don't know what the versions are or that studies are being compared. Shuffle the order separately for every item and keep the key in a file.

- *Edits:* show Soup's real edit, then three candidates: v1's, the draft's, and the original line untouched. Which is closest to what the author did, and why?
- *Scenes:* give the judge the cut corpus and three versions of each scene (Soup's, v1's, the draft's). Rank them by how likely the author wrote them, and why.

Put all items for one task in one agent call. That's about five calls a round. Run at most three agents at once.

Use the judges' reasons to fix the draft. Fix the general rule, never the single item: a rule that only explains one test line is overfitting. Stop early if a round teaches you nothing.

### 5. Final test, once

Run the same two tasks on the 40 pairs and 5 passages. Don't edit the study's rules afterward. Report raw counts: how often each candidate won, how often the draft beat v1, how often anything passed for Soup, and how much the judges agreed. This is a small sample, so describe it that way. v1's old scores (7.3 style, 15% on the blind test) came from other judges and other items, so don't compare against them.

A reader being able to tell the imitations from Soup is an expected result. Say it plainly if it happens.

### 6. Put it in place

If the draft did as well as v1 or better:

1. `git mv` the old `WRITING_STUDY.md` and `.pdf` into `docs/study/v1/`, and make the draft the new `docs/study/WRITING_STUDY.md`. That path is permanent, and other files point to it.
2. Fix the section numbers in files still in use, since they cite v1's: `docs/konig/BRIEF.md`, `docs/konig/ROUND3_BRIEF.md`, `docs/konig/UI_TEXT_BRIEF.md`, `docs/editor/PLAN.md`. The briefs in `docs/rewrite/` are finished work: point their study references at `docs/study/v1/WRITING_STUDY.md` and leave the rest.
3. Save the test material, outputs, judgments and keys in `docs/study/v2/`.
4. Run `sh docs/study/tools/render_study.sh` and look at a few pages of the PDF.
5. Update `docs/study/README.md`, and the memory files that cite study sections (`project-writing-study-rewrite`, `feedback-plain-not-quirky`, `feedback-dialogue-rhythm`, `feedback-humanizer-always`), plus their lines in `MEMORY.md`.

If v1 clearly won, leave it in place, keep the draft and results, and explain what happened.

## Before you finish, check

- Every quote attributed to Soup matches its source file. Do this with a script.
- No example of good writing is Claude's.
- No held-out item is quoted in the study.
- No two rules in Part 1 contradict each other. Reread Part 1 from the top just for this.
- `git status` shows changes only under `docs/`.

## Final report to Soup

Short, and in plain words: whether the new study beat the old one, with the counts; the three to five most useful things it says that v1 didn't; anything in it you're unsure of; and questions only Soup can answer.
