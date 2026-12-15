# Rewrite status (2026-12-14)

## State
All 75 scripts are written, reviewed and pass the build check: 11362/11362 original strings accounted for. Reviews done for every file (REVIEW.md brief), plus a cross-file sweep for clashing invented details (ledger: INVENTED.md, printed as the PDF's appendix).

## To rebuild after the author edits anything
`sh docs/rewrite/tools/finalize.sh` runs everything in order:
1. retag_kept.py (typography-only "rewrites" become kept lines),
2. normquotes.py (curly quotes and …, except in kept lines, `${…}` and chess notation),
3. `build.mjs --check` and lint,
4. INVENTED.md → APPENDIX.html,
5. build, then print the PDF (docs/rewrite/WAYFARING_STARS_REWRITE_SCRIPT.pdf) and the Word file (.docx).
The study PDF is separate: `sh docs/rewrite/tools/render_study.sh`.

## Round two (Dec 14)
The author edited the DOCX (331 places, saved 18:14) and sent three complaints: too many similes and metaphors, random events too "out there", dialogue that doesn't flow. What happened:
1. `tools/import_docx.py` read their edits back into the scripts (229 scenes; verified word for word). Their snapshot and the DOCX they started from are kept in `out/` (author_snapshot_dec14_1814.docx, docx_base_dec14_0307.docx).
2. `locks.json` lists their lines; `tools/verify_locks.py out/scripts_after_import_dec14` proves none changed. lint, normquotes and retag_kept all skip them.
3. Study section 17 (from their edits) and `FIXPASS.md` (the brief); 15 agents fixed every script. Similes (tools/similes.py) went from 405 to 159, and most of what's left is literal "like this".
4. The DOCX is now built from `out/script_docx.html` (one paragraph per line, the script's own text), and `out/docx_base.docx` is kept as the base for the next import.

**Next time the author edits the DOCX:** snapshot it, then `python3 docs/rewrite/tools/import_docx.py AUTHOR.docx docs/rewrite/out/docx_base.docx`, then `python3 docs/rewrite/tools/make_locks.py <copy of the scripts from before the import>`, and only then change or regenerate anything.

## Round three (Dec 14, evening)
The author's notes on round two: THE BOX needs a Khan reply to "Waver" (written), the "I love you" mail waits for THREE WORDS (code change in INTRO), Yamanote reverted, the Form overrules the Stride, Caviar is Filipino (Mum) and Ethiopian (Dad), "Umamusume" replaces every horse, feature explanations say what the button does (checked against the code), and Khan is vile. The brief is `ROUND3.md`; seven agents did it, and the reference for `verify_locks.py` is now `out/scripts_round3_ref`. A last pass cut Khan's blood from about 50 places to the big moments.

## Applied to the game (Dec 14)
The author's last DOCX edits (6 scenes) were imported first. Then `tools/apply_script.mjs` put the scripts into the code by ID: 4,846 rewrites, 25 cuts and 819 new lines automatically, with code inside `${…}` taken from the original. 60 spots that needed a new condition or a branch were placed by hand (`APPLY_MANUAL.md`), along with the writers' ⟨CHANGE⟩s. `node docs/rewrite/tools/apply_script.mjs --verify` reads the code back and finds every script line (the 7 it lists are kept words inside `${…}` code, which it can't see). `npm test`, a 40-game sim and a headless browser boot all pass. The code before this pass is in `out/js_before_apply/`. Nothing is committed.

**From now on the code is the live copy.** Don't re-run `apply_script.mjs` on it: the ID table points at the old line numbers, and it would add every new line a second time. If the author edits the DOCX again, import it with `import_docx.py`, apply the changed lines to the code by hand (each one is a single string; the import report lists the scenes), and then run `apply_script.mjs --verify`.

## Open questions for the author (from writers)
Oath wording (pinned in CONTINUITY 0) · König's four words in END ("My sister had none.") · whether the endings should say she or you · invented details listed in each script's Notes · Hisame's clinic as a Kokubunji psychiatrist · Obstler from Frau Pichler's kiosk · König's tea scene is now coffee and chess · Linder's one contraction slip · Lüft's crush on Caviar (KCV-0349) · the König/Lüft acknowledgment ban isn't in the code · roof hatch vs door · "a few weeks later" in ROM · Tennō Shō macrons vs races_real.js · stairs culprit (left open everywhere) · Flora's lily-perfume clue (four options in STO-2 Notes) · old Sakuma's catchphrase "Nobody buys a whisper!" (MON) · the 2002 New Year card's cartoon horse kept as a zodiac myth creature (MON) · "FACING THE WALL" rename (ROM-2) · Lüft's "Danke." after König's "Mother would have been proud" (SUM) · Khan's breakup drum moved to the Dorm B roof (KHA) · KCV-2: König asks Caviar's dad before proposing ("Not until I've asked her."), with no follow-up later · GRP: ~10 new ear-reaction lines need a hyperacusis gate in code; König's public distance vs private warmth · PST-2: Lüft tells the junior squire about the stairs (or revert to "You tell her.") · INT: Bat-Erdene the goat, the danshukai wife who saves Lüft a chair · STO-1: the Crown scene trigger change (race_before on the Krönungsrennen) · STO-1 Notes: three ideas for who was on the stairs · CAV: Caviar's fear of the dark comes from a bushfire power cut at seven; two chickens named Doris; her dad calls her "Cav" · Is Khan's drinking uncle the same man as the uncle Flora's mom lectured? (KHA/STO-2) · Hisame's "Now get out before I say something nice" replaced (restore?) (DEP-2) · Zwischenzug's "b. 1962" removed from the house page: was it a birth year or tenure? · the willpower facility "The Wall" shares its name with the squires' punishment · Linder's Bavaria invitations can never fire (cast_ai needs NEAR) · FLI beer mail has no place check · FLO: "Tell her where you learned to drink" sets no floraKnows · the first time a first-year calls Lüft senpai: INT's SENPAI (during the Program) vs PST-1046 (after it, written as a first); keep both or soften one · Caviar's mother is "her mum" in narration too (coordinator ruling; flip to "mom" if you prefer) · MON-0458 smoke alarm has no hyperacusis gate · MOW: YOUR SISTER can fire before the Takarazuka race it mentions (CHANGE proposed) · PST: THE JUNIOR TRIAL's "first time said out loud" can come after THE BOOT ROOM's "Forty-one steps." · what "Blink three" means: PRO now glosses it as "three seconds to the doors, 'Aye' means you're ready, after 'Set' nobody gets to change her mind" (your phrase from Expatriation; meaning assumed, study 14.6) · END: endings mix "she" and "you" on purpose (reviewer note in END.md) · ILLEGAL's second word spelled out as "Write more."

## Done this session besides scripts
40 missing strings added to idtable.json (`"added": "gap-fill"`) · build.mjs `--lines` and ordering fix · lint.py, normquotes.py, REVIEW.md · PRO-0359 restored to the author's exact text · Khan never uses noise to punish (study 11.1).
