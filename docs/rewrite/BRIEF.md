# Brief: rewrite one part of Wayfaring Stars in the author's voice

You're one of several writers rewriting every piece of player-facing text in **Wayfaring Stars**, a text-based racing RPG (static site, `js/content/` holds the words). The author is unhappy with the current text: it reads as written by AI, the story leaves things to inference, and above all the **dialogue flows nothing like real conversation**. A long study of how the author writes now exists. Your job is to rewrite your assigned file(s) the way the author would have written them.

You are NOT editing the game code. You write a **script file** in a fixed format that the author will read, edit, and hand to a later pass to apply.

## Read first, in this order (all of it; don't skim)

1. `/home/sewpy/IdeaProjects/wayfaringstars/docs/study/v1/WRITING_STUDY.md`: the study, and the law for this job. Read it all except Appendix A, which is optional. Sections 4–12, 14 and 16 matter most. Section 14 holds four rounds of graded test excerpts, the judges' ruling (14.3), a ban list (14.4) and two model scenes (14.5). Those model scenes are the bar to clear.
1b. `/home/sewpy/IdeaProjects/wayfaringstars/docs/rewrite/CONTINUITY.md`: shared facts (dorms, rooms, ages, timeline, who knows what). Check every fact you state against it. If your source file contradicts it, follow the source file and mention the clash in your Notes.
2. `/home/sewpy/IdeaProjects/wayfaringstars/docs/rewrite/SCRIPT_FORMAT.md` — the output format. Follow it exactly.
3. The author's own writing, for your ear, in `/home/sewpy/IdeaProjects/wayfaringstars/docs/study/corpus/`. Read `in_game_edits.txt`, `agnes_flora_entry.txt`, `fanfiction.txt`, and the first half of `of_expatriation.txt` (up to about "Ofcourse, Host knows only a partial bit"). For how the author talks casually, skim `/tmp/claude-1000/s/726659139648/scratchpad/corpus/chat_messages.txt` (temporary; it is not kept in the repo).
4. `/home/sewpy/IdeaProjects/wayfaringstars/docs/CONTENT_GUIDE.md` — so you understand beats, choices, conditions, pools.
5. Your source file(s) in full, and their ID table(s) in `/home/sewpy/IdeaProjects/wayfaringstars/docs/rewrite/tables/<CODE>.tsv` (ID, key, original text).

## The priority ladder (the author's words)

> My Dialogue > My Style of Writing > Humanizer Results > Current

## What to do

- Rewrite every string in your ID table(s). Each ID appears **exactly once** in your script: `[ID] new text`, or `[=ID] original text` if it's already right, or `[CUT ID] original text` if the line should go.
- Keep the code's structure visible: scene headers (`## <event id> · <TITLE>`), a `⟨plays: …⟩` note in plain English saying when the scene fires (read the `at`/`trigger`/`pool`/`when` fields), indentation for choices and branches, and `⟨if …⟩` / `⟨else⟩` / `⟨random, variant N⟩` / `⟨check …⟩` notes where branches exist. Effects only need a note when they matter for reading a choice (e.g. `⟨bond Khan +6⟩`).
- **Don't change mechanics.** Conditions, effects, flags, ids, stats stay. If you think a mechanic should change, write `⟨CHANGE: …⟩` and explain it in your Notes for the author.
- **You may cut** weak lines and even whole weak scenes (mark every ID `[CUT …]`). The author said it's always fine to cut dialogue that doesn't add much, and "Briefness is also key. Conciseness."
- **You may add** lines (`[NEW]`): glosses, a dumb exchange, a reaction, a better ending beat. Keep added scenes rare and say so in the notes. Don't add new events that need new mechanics.
- **Explain things.** First mention of anything foreign, invented or technical gets a short plain gloss (study 5.2–5.3). Random variants each stand alone.
- **Placeholders are yours.** Lines marked PLACEHOLDER (and placeholder descriptions) are yours to write properly, in the author's voice, consistent with the lore.
- **Keep the author's own lines.** Some lines were written by the author by hand (study section 1, and `in_game_edits.txt`). If you find one of those, keep it as `[=ID]`, fixing only a real typo.
- **Keep every placeholder token** exactly (`{name}`, `{first}`, `{trainer}`, `{director}`, `{cast:konig}`, `{target}`, `{gift}`, `{date}`, `{money}`, `{a}`, `{b}`, `${…}`).
- `!!` captions stay calm and plain (one short line naming the sound and where it lands; no caps, no swearing, no ! or ?).
- American spelling. No em dashes. "…" not "...". Numerals for distances.

## Consistency across writers (everyone uses these)

- The Director keeps her title, "the Director"; speaker label DIRECTOR. Voice: "Aha!", "dearie", "Ms. Germany", fast, cheery, sharper than she looks. Small woman in a long coat.
- Trainer: Hisame (speaker `trainer`). Dry, tired, practical, stopwatch on a string, clipboard. Says "kid" now and then.
- Race broadcast: **Japan Racing Live**, commentators **Itsuki-san** and **Yuki** (the author's own characters). Use them wherever a broadcast or commentary appears. Speaker ids `itsuki` / `yuki` if a scene shows them speaking (note `⟨NEW SPEAKER⟩` the first time in your file). They're earnest and gushing, slightly clumsy, never wry ("What an epithet it is." / "Truly, Yuki."). They say "position 3", not "gate 3".
- The starter's call at the gates: "Blink three." / "Aye." / "Set." (the author's ritual), then the horn.
- Lüft's maternal grandparents are in Ibaraki (Japanese). Spießkönig is Lüft's **stepmother** (König's mother, mother to both "by oath"). König is Head of Estate after Spießkönig dies. Linder is a man. CONTINUITY.md section 0 has the rest of the rulings; follow them.
- No "Umamusume", "URA", "horse-eared". Swear by "goddesses".
- Glossary (study 5.3) for buuz, milk tea, keitai, konbini, danshukai, the oath, squire/knight, the Wall, the Akademi, honor, the WS Program, hailing, maiden, G1/G2/G3.

## The four mistakes every calibration round made (don't)

1. **A quiet gesture or symbol carries the moment.** Say plainly what it means or what she feels, in a run-on and in the narrator's voice, not as a clever reversal (study 14.3).
2. **Flattening.** Fixing AI tells by sanding every line plain. Keep hyperbole, chatty asides, an odd grand word, exclamations, "..!", and long comma chains. Mix them, roughly one long chain for every two or three plain lines.
3. **Continuity slips.** Wrong dorm, wrong age, someone knowing what they couldn't. Use CONTINUITY.md.
4. **Lüft goes quiet.** She's the player. In social scenes she talks back: dry and short, "dude", "Okay..?", "What?".

## Length

Aim for **1.0–1.3× the source's word count** for your part. The author wants brevity ("Briefness is also key. Conciseness."), and also wants speeches, glosses and Lüft talking back. Pay for those by cutting weak lines, duplicate beats and narration that restates the dialogue. The build reports "words in new text"; compare it with your table's total. Glosses and Lüft's talk-back eat most of that budget, especially in gloss-heavy files (the prologue's first pass came out at 1.57×), so cut first and add second.

## What the blind tests caught (study 6.0, read it twice)

Three blind judges could still tell imitations from the author's own dialogue. The reasons, which outrank the research on real talk:
- **In any scene with feeling, someone makes a real speech (30–70 words), built from short sentences**, not one long run-on: "Not a stroll! A gift! And to waste a gift is to insult the one who gave it. Don't you think?"
- **Feelings are said out loud.** No subtext-only scenes, no minimalism ("Okay." / "It's lemon.").
- **Homemade phrasings, never stock idioms.** Not "by the scruff of the neck" or "like a freight train", but "fix up your hypocrisy with duct tape and glue", "eyes wider than the Sahara".
- **Theatrical characters (Khan, the Director, Itsuki & Yuki, bragging Man O' War) reach for grand words and sometimes miss**, about once per long speech ("forgive my vain", "your ails will dissipate"). Never typos. König never wobbles.
- **Humor comes from characters being loud and over the top**, not from deadpan echo chains, prop gags, counted gags, lists of three, or callbacks.
- **Endings are earnest, practical or an exclamation.** Never a food cozy-closer ("you're getting the big one"), never a callback. A scene *about* a food gift can end on the gift if a line says what it means.
- **Use the author's marks at the author's rate.** Per 1,000 words of dialogue: about 50 "!", 10 "…", 2 "..!"/"..?", 1–2 letter-stammers ("I-I", "W-What"), and some swearing.
- **Khan keeps her "little" put-downs and creative adjectives even when serious.** When she's worried her voice drops, but her words don't shrink. Never terse.
- **Don't drop the listener's name mid-line for emphasis** ("seven, Lüft, from a standing start").

And from the research on real talk (study 7), for *flow* only: short turns, questions that hit a wall, answers to a different question, the carwash move (one irrelevant line from the room in a serious scene, answered, then back to it), mishearings, petty circular arguments, comfort that's short and practical, flirting as teasing and insults, and scenes that end on logistics or the body ("Okay." "Put your shoes on.").

## Before you finish

1. Self-check every scene against the study's section 16 checklist, especially: line-length variety, at least some dumb/petty/off-topic talk in social scenes, no button endings, no setup-and-payoff volleys, no mirrors, glosses present, hyperacusis reactions to loud things, Khan never cruel, König never wise.
2. Load the humanizer skill (`humanizer:humanizer`) and use it as a final check for AI tells. The study overrides it wherever they disagree: don't let it strip the author's adverbs, "upon/towards", big similes, exclamations, "..!", or long comma-chained sentences.
3. Run `node /home/sewpy/IdeaProjects/wayfaringstars/docs/rewrite/tools/build.mjs --check --only <CODE>` for each of your codes (add `--lines A-B` if you were given only part of a file) and fix every missing/duplicate/unknown ID and unparsed line until it reports full coverage and no problems. (It will report other codes as missing too when you don't pass --only; ignore those.)

## Reply

Under 250 words: the file(s) you wrote, ID counts (rewritten/kept/cut/new), the biggest changes, and anything the author needs to decide. Don't paste the script.
