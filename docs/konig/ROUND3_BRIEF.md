# König, round three: the brief every writer gets

You're one of several agents working at once on Zugzwang König's career in Wayfaring Stars (a
static-site text racing RPG; plain ES modules, no build). Repo: `/home/sewpy/IdeaProjects/wayfaringstars`,
branch `zugzwang-konig-career`. **Don't run git** (no add/commit/stash/checkout); the lead commits.
Don't touch `docs/study/sources/Wayfaring Stars Career Outline ZK.pdf` or `docs/rewrite/tools/__pycache__/`.

## Read first

- `docs/konig/PLAN.md`: §1 (decisions 1–108), §4 (round two, 109–127, and "How round two came out"),
  **§5 (round three, 128–147: your feature's decision is there)**. Don't contradict a decision.
- `docs/konig/BRIEF.md` (round one's brief: König, the houses, the people, the voice).
- `docs/study/WRITING_STUDY.md` (how the user writes; Part 1, §1 especially) and `docs/CONTENT_GUIDE.md` (scene
  format: `'id: text'` dialogue, `'~ '` quiet narration, `'<3 caption'` heartbeat quicktime, `'!! '`
  noise quicktime (Lüft only, not König), `'--'` pause, `{ prompt, choice: [...] }`, conditions, effects).
- The existing König files in `js/content/paths/zugzwang_konig/`: `committee.js` and `mech.js` (the
  machinery), `index.js` (the path), the text files. Read what you hook into before writing.

## Where your work goes

Round three's features each own one module in `js/content/paths/zugzwang_konig/features/`
(see `features/index.js` for everything a module may export: events, mail, rules, panels, day
actions, hooks, raceDayMods, checkPenalty, traitDefs). `index.js` already merges them. Put your
scenes, rules and code **in your own module** (and new files you create), plus only the shared files
your task names. Other agents are editing other files at the same time: if an Edit fails because a
file changed, re-read it and redo the edit; never overwrite a whole shared file.

State: keep your feature's state under `s.kp.<feature>` or flags with a short prefix of your own.
Event ids: `konig.<feature>.*`.

## The facts (the user's)

- **The academy has three tiers** (PLAN §5, 130): the **knights** (recognized runners of House
  König), the **squires** (200, chosen from the aspirants, hoping to be knighted), the **aspirants**
  (a little over a thousand: runners from the other houses who want to race under König's banner,
  and premier intakes from Germany and Europe). Don't repeat the numbers ("two hundred squires",
  "steel soles") every time; say "the squires" or "the yard".
- König: very tall, looming, intimidating without saying much; a front runner; a chess person (her
  scenes lean on chess). Bad at showing feelings. Calls the house "the house".
- Venus Paques: NOT egotistical: super happy, humble, keeps asking König to teach her; that joy is
  why König can't stand her. Man O' War: explosive, the popular girl, chases new things, drops you if
  you're boring, texts in lowercase slang ("hey bro", "lowk", "FLASHY ASF"). Agnes Flora: the nicest,
  motherly, a gardener (floristry, perfume). Agnes Flight: egotistical recluse, inventor, aircraft,
  abrasive tsundere, scared of pushing people away. Agnes Khan: loud vile zealot of the three
  goddesses, talks to Eejee (spiritual, it/they), annoying on purpose, never wants Lüft hurt. Black
  Caviar: timid, friendly, scared of being popular, Filipino-Ethiopian, from Victoria. Lüft (Eureka
  Lüft) is König's sister; she calls her "Koni'". Spießkönig (the mother) is dead from mid-2003.
- Words: the world has no "horse": **Umamusume** everywhere a horse would be. Never Gold Ship.
  Romance during the Program (2002–04) is non-sexual. Real officials by title only (the Chancellor,
  the French President). People whose pronouns aren't known: they/them.

## How to write

- Plain, not quirky. One plain premise per scene (who wants what). Similes only at a peak of pain or
  fear, at most one a scene. Dialogue: each line answers the last; mix very short beats with longer
  real speeches; stalls and teen reactions are fine; swearing is fine. No button lines, no wry tails,
  no "not X but Y", no triads, no one-line closers. Menus and hints say only what the thing does
  ("House +5. Costs the day.").
- `<3 caption` heartbeat lines: one short calm caption ("Your heart is going hard."), at most one per
  scene path, only at real stress peaks.
- **Run the `humanizer:humanizer` skill over every new or edited player-facing line**, then check it
  against `docs/study/WRITING_STUDY.md`; where they disagree the study wins.

## Test before you report

- `node tools/check-content.mjs` (must end "OK", no new warnings from your files)
- `node tools/golden.mjs` (must print "✓ canon plays the same": Lüft's career must not change)
- `node tools/sim.mjs 12 --path=zugzwang_konig` and `--strong` (no crashes; see your feature fire)
- `node tools/endings.mjs` if you touch anything near the endings
- If you add UI: `python3 tools/smoke.py --path=zugzwang_konig --secs=60` (errors must be `[]`), and
  `--script=` / `--shot=` to look at it (see the top of tools/smoke.py).
- Bots: `js/sim/bot.js` (BotIO) must answer any new io method you add, and `tools/golden.mjs`
  (GoldenIO extends BotIO) must stay unchanged in output.

## Report

What you added (files, ids, flags, state, hooks), how to see it in play, test results, anything you
invented that the user should approve (names, places, numbers), and anything left for the lead
(wiring you couldn't do in your own files).
