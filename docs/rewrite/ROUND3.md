# Fix pass brief (round three, Dec 14)

The author read the round-two DOCX and sent new rulings. The ones for you:

1. **Feature explanations:** "Explanation of features doesn't need to sound cool. It needs to say what it does, or what this button does, concise and fast. I already fixed some for you."
2. **Khan:** "Khan should be a bit more… 'vile'. She's a zealot, not just a devout follower, and *would* do some gruesome things like say she'd bleed for someone, etc etc. Insane, yeah."
3. **Caviar:** "Caviar has Filipino heritage, on her mother's side, Ethiopian on her father's."
4. **Umamusume:** "Umamusume as a word and a concept as a whole needs to replace EVERY mention of the word horse."

The coordinator has already done the small fixes the author named: the Yamanote date, "the Gaze, the Pace and the Form", Khan's new reply in THE BOX, the "I love you" mail gate, and the six places that had a horse. Don't redo them.

## Read first

1. `docs/study/v1/WRITING_STUDY.md` **section 17** (look for the "Round three" paragraphs in 17.5, 17.6 and 17.7) and the first bullets of **11.1**.
2. `docs/rewrite/FIXPASS.md`: the round-two brief. Its "What you must not touch", "Style rules" and "Length" sections still apply, with the exceptions below. Round two's fixes (fewer similes, plain event premises, dialogue that flows) are done: don't undo them, and don't add new similes or set pieces.
3. `docs/rewrite/CONTINUITY.md`: the two "author's rulings / DOCX edits, Dec 14" entries at the top.
4. `docs/rewrite/locks.json` and your scripts, whole, before changing anything.

## Locks, and the author's scenes

- Locked lines (locks.json) are still untouchable, character for character.
- **Exception to round two:** in `scenes_you_edited` you may now also (a) rewrite unlocked feature lines (the author left you the rest to finish), and (b) make **at most one** unlocked Khan line per scene darker. No new lines, cuts or reflowing in those scenes.
- Everywhere else, every unlocked line is fair game. Retag a changed `[=ID]` as `[ID]`.

## 1. Feature explanations (study 17.5)

Every DESC, HINT, LOCK, REASON, LABEL, tooltip, help line and status line that explains a button, stat, meter, trait, item, action, tactic, facility or requirement. Look at the author's own fixes in your files first (the locked ones): "Raise Adaptation & Stress." "Less bad start chance." "Quicker start. Chance to fail." "Spend stamina for an early lead." "Honor 50+ or Direct Invite or Challenge". "Top speed."

- Effect first, in the game's terms (stat, meter, person, direction). Then the cost or catch, if any, in a few words. A requirement is a list.
- No mood, scene-setting, jokes or second sentence that only adds flavor.
- **Check the code.** `docs/rewrite/idtable.json` gives each ID's source file and line. Read the effect at that spot (and the engine function it calls if you must) so the description says what really happens. If the code does something the old text doesn't mention, or the text promises something the code doesn't do, say what the code does. Put numbers only when the code has fixed ones and they help.
- Story text (narration, dialogue, mail, diary, scene titles, invitations) is not a feature explanation. Leave it to its own rules.

## 2. Khan is vile (study 17.6)

She's a zealot. Her devotion is physical and frightening, and she says it like it's normal: she'd bleed for you, open her palm on the shelf, fast until she drops, wish broken bones and plagues on whoever hurts you, bloodlet them for sacrifice (the author's own phrase), describe a heathen's afterlife over breakfast. The love is real, and so is the blood. Nobody winks and the narration doesn't make it cute.

- Put it in what she says and does inside the scenes that already exist. **No new wacky set pieces** (round two's rule 2 still holds).
- Her big moments get it fully. Small scenes get it in passing, like weather. Not every line: her energy, caps, pet names, jokes and tenderness stay. Her mail keeps proper capitals and no emoji.
- She's never cruel with noise on purpose, and she doesn't know about the drinking until she sees, smells or catches it.
- Others react like people would: Lüft says "Dude." or "What the fuck, Khan?", Caviar goes pale, König doesn't blink.

## 3. Caviar's family (CAV group only)

Australian, from Victoria. Mum's side is Filipino, Dad's side is Ethiopian. The author's "eleven aunts and uncles" and Uncle Paolo (who bites) are Mum's Filipino family. Keep the Tim Tams, Milo, Anzac biscuits, Five Hundred and the chickens: she grew up Australian.

- Light touches, plainly said, one per scene at most, about 8–12 in total: her mum's cooking (pancit, lumpia, ube, adobo), her lola, a Tagalog word her mum calls her ("anak"), her dad's coffee ceremony (buna) or injera on Sundays, her dad's mother, the Christmas visit in Victoria. Gloss a word once, at first mention.
- It's a family, not a costume. No jokes about it, and no lessons.

## 4. Umamusume (everyone)

There are no horses in this world. If any horse word is left in your files, it becomes "Umamusume" where the world would have one (statues, the chess knight, a picture) or goes. Lint flags horse words. Don't force "Umamusume" into lines that never had a horse; "runner" is still the word for someone in a race.

## When you're done

- `python3 docs/rewrite/tools/verify_locks.py docs/rewrite/out/scripts_round3_ref <your files>` must say 0. (Use this reference, not the round-two one.)
- `node docs/rewrite/tools/build.mjs --check --only <CODE>` shows full coverage; `python3 docs/rewrite/tools/lint.py <your files>` 0 real flags; no em dashes.
- Under `## Notes for the author`, add `### Round three` with at most four plain bullets: what the author should check.
- Keep your scratch files in `/tmp/claude-1000/s/726659139648/scratchpad/fix3-<GROUP>/` and edit only your own files.
- Reply in under 150 words: files, what you changed for each ruling (counts and one or two examples), and anything the author must decide.
