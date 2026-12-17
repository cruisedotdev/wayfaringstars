# Editor update: overnight status

Run: 2026-12-16, 00:12 → 06:42 PST (6½ h). Branch `editor`. One commit per pass.
`main` had nothing new to merge (it is an ancestor of `editor`).

**Short version:** all 13 passes (0–12) are done and committed on `editor`, one commit each. Canon
plays the same (golden ✓ after every engine pass, the last at 02:05). Not merged into `main`: that's
yours, after the review questions below (command in Pass 12).

## Done

### Pass 0: safety net
- `npm run golden` (tools/golden.mjs): 11 bot games on Lüft's career, digest at every checkpoint,
  exact match. Details and the merge-from-main routine: docs/editor/ROUTINES.md.
- The sim bot moved to `tools/bot.mjs` (shared by sim and golden); `npm run sim` output unchanged.
- `tools/smoke.py`: headless Firefox over Marionette, random-clicks real games and reports any
  uncaught error, `console.error` or crash screen. `python3 tools/smoke.py --secs=90`.

### Pass 1: one world per game
- No file in `js/engine` or `js/ui` imports `js/content` any more. Everything reads `game.content`.
- `buildContent()` now also returns: `statIds, statById, gradeBands, standingBands, apt, aptKeys,
  distNames, moods, coreMeters, romanceStages, mornings, milestones, eveningText, newest, giftPrefs,
  giftBond, giftLinesDefault, sendHome, castAI, startRel, castSeeDefault, castActDefault`.
- New `js/engine/tables.js`: `grade(content, v)`, `standingLabel(content, v)`, `viceLevel(def, v)`.
- Signature changes: `scoreStats(game, stats, apt, distCat, surface)`, `stageName(game, n)`,
  `giftSpecial(game, castId, itemId)`, `npcStats(npc, cy, game, { star })`.
- `distCat()` moved from content/stats.js into engine/races.js (the four distance bands are race
  roles, like the six stats).
- Golden: unchanged. Smoke: 7 random games in the browser, no errors.

### Pass 2: Lüft's systems become blocks
Every Lüft-only rule left in the engine is now data, with her exact numbers supplied by canon data.
Golden: unchanged at every step. Checker knows every new field (typos are errors).
- **Trait modifiers** (`traits.js` `mods`): `gain{meter:×}`, `relief{meter:×}`, `bondGain`,
  `bondNoFloor`; `unlocks.evening`. Depressed = `gain.stress 2, relief.stress 1`; Numb =
  `gain.stress 0.5, gain.worth 0, bondGain 0.5, unlocks trouble`; Tyrannical = `as numb,
  bondGain 0.25, bondNoFloor`. `game.activeTraits()` resolves `as`. `config.stress.depressedRelief`
  moved onto the Depressed trait.
- **Meter gain curve**: `meters.worth.gainCurve { per: 100, floor: 0.2 }` (was hardcoded).
- **Reactions** (`path.reactions`, engine/blocks.js): gateRefusal, inquiry, raceDrinkSeen,
  giftLoved, dateLoved, loudDate, callHome. Send-home rows and morning mods take any meter key.
- **Quicktime affliction**: `config.qte.trait / meter / doneFlag / firstNote / goodAt` (canon:
  hyperacusis, adaptation, `adapted`). `afflicted()`, `adaptLevel()`, `hearsNoise()` in qte.js; the
  race screen and hub read them.
- **Race tactics**: the catalogue moved to `content/tactics.js` (world `tactics`). `needTrait`,
  `alt: [{ trait, label, desc }]` (was `cruelTactics`), `after: { chance, note, m, reaction,
  injury }` (was the hardcoded barge/redline aftermath in flow.js).
- **Partner notice**: `cast_ai.js` `NOTICE_BOOST` (Khan ×1.5 from stage 3, max 0.95).
- **Named races**: `marquee: true` and `theme: '<castId>'` on race data (Krönungsrennen → König's
  song) instead of two hardcoded lists.
- **Knights**: house and traits are data on the world's `knights` list.
- **Call home** lock: `path.callHome.lockIf / lockReason` (canon: Silence).
- Recap colours: any meter with `danger: true` reads "up is bad" (was `fracture` by name).
- Already data before this pass, left as is: lock text (`req` + `lockText`), the inner voice
  (`path.innerVoice`), forced coping (scenes with `lose: 'day'`).

### Pass 3: registry, rules, expressions
- **Conditions** are a registry (`CONDITIONS` in conditions.js: key → eval) with `CONDITION_INFO`
  (group, label, value type, ops, fixed words, describe). `describeCond` reads it; its output is
  byte-identical to before on all 4110 condition objects in canon. New: `explainCond(cond, ctx)` for
  "why didn't it fire?" (every part pass/fail, `chance` shown as random and not rolled), and the
  `expr` condition.
- **Effects** are an ordered registry (`EFFECTS` in effects.js, same order and guards as the old
  function) with `EFFECT_INFO`. Numbers in stats/roofs/m/bond/rivalry/add can be `{ expr }`.
- **Expressions** (`js/engine/expr.js`): + − × ÷ %, comparisons, && || !, ternary, min/max/round/
  floor/ceil/abs/clamp/sqrt/pow, seen(), wins(), random(); names read stats, meters, `flag.x`,
  `bond.x`, time, and whatever a rule's moment passes in. Compiled once to closures, no `eval`.
- **Rules** (`js/engine/rules.js`, `path.rules`): `{ id, trigger, when, do, play, queue, once,
  cooldown, priority, quiet, note }`. Moments wired into the flow: turnStart, turnEnd, monthEnd,
  yearEnd, raceBefore, raceResult, trainFail (adds to the failed training's own effects), hail,
  graduation, expelled, retire, rankMark, summit. Watches (checked at turn start and end): meter /
  stat / bond / rivalry crossing a value, romance stage change, flag set, event seen, trait
  gained/lost. Rules only add state (`ruleLog`, `ruleWatch`) when they use once/cooldown/watches.
- **Lüft rewritten as data, golden unchanged**: the Spießkönig oath inheritance (when + expression;
  1616-case grid test against the old function: identical), the turn-end Fracture tick (three quiet
  rules), failed-training Fracture (a trainFail rule with `injured ? 9 : 5`), Sound Therapy's
  effect (two expressions). The König rivalry pin stays a hook.
- Checker: effect keys come from the registry; rules, expressions (compile errors are errors,
  unknown names are warnings), data inheritance sources and path actions are checked.

### Pass 4: disc format and compiler
- `js/disc/`: `format.js` (format 1, sections, migrations, manifest, ids), `zip.js` (zip
  reader/writer over the platform's deflate-raw; MP3s stored, JSON deflated; reads zips made by
  `zip` too), `compile.js` (`compileDisc(disc, base)` → a world with one path `disc:<uuid>`),
  `check.js` (the content checker moved here so discs get all of it; `tools/check-content.mjs`
  output is byte-identical), `io.js` (`readDisc`, `writeDisc`, `validateDisc`).
- The schema, section by section: `docs/editor/DISC_FORMAT.md`.
- Test disc `tools/discs/test-disc.json` (two characters, five scenes, a custom bar "Nerve", two
  rules, two endings, Program goals as data). `node tools/disc.mjs play tools/discs/test-disc.json
  --games=4` plays it to an ending headless; `--text` prints every line. Pack → unpack → play from
  the `.wayfarer` works; a newer format or game version, garbage, and a flipped byte are refused
  with plain messages.
- Engine additions (canon untouched): `state.yearOffset` (a disc's start year relabels dates,
  `calYear`, `year`), Program rules as data (`items: [{ label, ok: 'expression' }]`),
  `config.world.summitEnds: false` (World No.1 doesn't end the game), a path with no prologue.
- Canon fix found by the disc's transcript: socializing with someone at bond 100 and stress 0 showed
  an empty notice. Golden: one game's io stream changed at that one notice (same state, same
  ending); re-recorded that game only.

### Pass 5: storage, saves, shelf
- `js/ui/db.js`: IndexedDB `wfs` (discs, assets, saves, projects, kv), quota errors in plain words,
  `navigator.storage.persist()` asked for; an in-memory fallback where IndexedDB is missing (saves
  then use localStorage as before).
- `js/ui/store.js`: **10 slots** in IndexedDB, metadata cached so the screens stay synchronous. The
  first v2.0 boot copies the localStorage saves into the same slot numbers; each old key is removed
  only after its copied save has loaded once (browser test: slots 1 and 3 moved, slot 1's old key
  gone after loading, slot 3's kept, second boot moves nothing, ten slots fill).
- `js/ui/shelf.js`: import (newer replaces; older asks first; a disc that doesn't compile is
  refused with the reason), delete (warns how many slots use it), compiled worlds cached per session,
  assets as blob URLs.
- Saves: `SAVE_VERSION` 3, `state.disc`. Loading a disc save finds the disc, compiles it, and if the
  disc is newer runs `upgradeForDisc` (drops queued scenes/characters that are gone, clamps bars,
  drops unknown traits) with a notice saying which versions. Missing disc: "NEEDS DISC" with the
  title, author and version, and an IMPORT button. Importing a code for a disc you don't have says
  which disc to get.
- IMPORT is a page with **SAVES** and **DISCS** tabs. Codex has a section per disc. Discs stand
  on the record wall after canon, past a gap with a dashed divider (same ledge); their panel shows
  title, author, version, blurb, content note, dossier, endings found. Disc characters with a
  `theme` MP3 join the race-music rule; the disc's own theme plays on its ending screen.
- Title says v2.0. `WFS.lib` exposes the store and shelf modules (console, smoke tests).
- `tools/smoke.py --disc=tools/discs/test-disc.wayfarer` imports the disc in the browser and plays
  it with the random clicker; it waits for `WFS.ready` now.

### Pass 6: editor shell
- `editor.html` + `js/editor/` (`boot.js` revalidates like the game, `main.js` the shell,
  `forms.js` bound fields, `sections.js` the forms) + `css/editor.css`. EDITOR button on the title.
- Layout as in §5.1: top bar (title · version, undo/redo, CHECK with the count, EXPORT, BACKUP,
  PROJECTS), sidebar tree, the form, an inspector (problems in this section, project info), a
  problems strip at the bottom (click an issue to go to its section).
- Projects in IndexedDB, autosave 0.8 s after a change, Ctrl+S, undo/redo (Ctrl+Z / Ctrl+Y,
  200 steps, this session only), the URL remembers project and section.
- New disc (Blank): title, author, protagonist name. Open a `.wayfarer` (play-only refused);
  "Open in editor" on the game's DISCS tab copies a shelf disc into a project.
- Forms: Disc (meta, blurb, dossier, warning, sleeve, theme MP3 upload), Protagonist (everything in
  `start`, bars, vice levels, flags, start bonds), Characters (profile, tier, racing, living cast,
  loved gifts; ids from names, never renamed), Traits (race modifiers, bar multipliers, bond rules,
  counts-as, unlocks), Bars (range, display incl. words, gain curve, knock-on per point lost), Rules
  (every config number with the game's value as the placeholder), Stats (names, grade bands).
  Every form has its JSON underneath.
- The other sections (Events, Endings, Logic, Goals, Calendar, World, …) are JSON editors for now,
  so a whole disc can already be made here; their forms are passes 7 and 8.
- Export: blocked by checker errors, no author, no version, or no ending (a list says which); then
  Open / Play-only (with the soft-lock note); downloads `<title>-<version>.wayfarer`. BACKUP writes
  the project as an open `.wayfarer` without checks.
- Browser test (Marionette): wizard, every section renders, typing saves, undo/redo, check, blocked
  export, autosave reaches IndexedDB, opening the test disc, a real export download.

### Pass 7: beat editor
- **Script grammar**: `docs/editor/SCRIPT.md` (please review, see Questions), `js/editor/script.js`.
  `node tools/script-roundtrip.mjs`: all 622 canon scenes without code in them go beats → text →
  beats unchanged, and the text is stable.
- **Blocks** (`js/editor/beats.js`): one block per beat (line with kind + speaker picker +
  placeholder menu, pause, choice with per-option settings, if/else, effects, check with pass/fail,
  random, card, art, label, go to, end, and "Other" for anything else as a value). Nested branches,
  drag to move (also into and out of branches), add after any block, duplicate, delete.
  **Script tab** shows the same scene; edits sync both ways; text with errors lists them by line
  and isn't saved until it parses.
- **Builders** (`js/editor/builders.js`) from the registries: conditions (all/any groups, not,
  pickers for stats, bars, characters, traits, items, events, races, flags with suggestions,
  comparisons, expressions, a value box for the rest) and effects (stat/bar/bond/flag maps, lists,
  traits, style, queue, ending, and a value box for the rest).
- **Events** and **Endings** have forms now (id with rename, title, when it plays: on a date / at a
  moment / from an action / only when called, condition, chance, once, cooldown, priority, weight,
  group; endings: tier, priority, hint, condition). **Opening** lists the prologue chapters.
- **Preview** (`js/editor/preview.js`): plays the scene in a panel against a fake state (phase,
  year, turn, bars, flags, bonds); choices are buttons, checks roll, effects show as chips, and at
  the end it lists what changed. Nothing is saved.
- Browser test: every block kind added from the menu, typing in a block, script edit and a broken
  script, undo back to the start, preview with a choice, a check scene and an ending.

### Pass 8: the rest of the sections
- New forms (`js/editor/sections8.js`): **Calendar & races** (start year; your races as a table;
  every game race with an on/off box and cells to override name, grade, course, distance),
  **World** (final win, keep the everyday scenes, the top five's rank targets, tier names, knights,
  JSON for house runner names and scripted results), **Academies**, **Houses & inheritance**
  (houses with ancestors and stars; inheritance sources with ancestor, strength and a condition),
  **Goals** (Program years and per-year goals, career objectives), **Romance** (stages, who's
  romanceable with ready rule / yes / no / cooldown, NPC couples, date places), **Shop & gifts**
  (items with effects, gift tastes per character, sending money home), **Hub actions**, **Logic**
  (rule form with moments and watches), **Art** (monospace canvas with ruler and size),
  **Audio & voices** (voice tick per character with ▶ preview, theme MP3 per character). Opening
  gained the **character creator**. Cast life and Career stay JSON (see own calls).
- Engine/compile additions, all inert for canon (golden ✓ unchanged, check-content same 1 warning):
  - Academies: `path.school` stands where Tracen does (hailing line, "<short> Alumna" tag, school
    inheritance); other academies as hailing options (`hailTag`/`hailName` on the career); factions
    compile into houses.
  - NPC couples compile into two `turnStart` rules (fate rolled once): flags
    `couple.<a>.<b>.together` / `.apart`.
  - Career objectives compile into `turnEnd` rules; a hub OBJECTIVES window shows them.
  - Character creator: a generated prologue scene (style, one trait, stat picks).
  - Voices: `world.voices` from the disc; `sfx.setVoices` per game; `sfx.previewVoice` for the editor.
  - Disc shop items can carry `effects`.
  - A protagonist with no house gets no "Hail <house>" option.
- The test disc now uses all of these; headless: creator plays, objective ticks, couple rolls both
  ways across seeds, hailing shows "Hail Kildare…" and "Hail Rook…". Browser: every section renders,
  the disc plays 2,682 random steps with no errors.

### Pass 9: test, check, simulate
- **Shared bot and sim**: the bot moved to `js/sim/bot.js` (`tools/bot.mjs` re-exports it; golden
  ✓ unchanged). `js/sim/sim.js`: `simOne`/`simulate`/`report` (crashes placed by event and last
  line, endings reached and never reached, events never played, review pass rate, medians for
  races, wins, peak rank, stress, money, debt) and `fastForward` (bot plays to a career year and
  turn, returns the state at that hub).
- **Editor worker** (`js/editor/simworker.js`, module worker) runs both off the page.
- **SIMULATE** (topbar): 20 careers (or 5) with a progress bar, then the report.
- **TEST** (topbar → Test section): presets saved in the disc (`testPresets`): date (very beginning,
  or career year + turn), world seed, stats, ceilings, style, status, hail, traits, bars and money,
  wins added this year (for goal checks), flags on (every flag the disc mentions), bonds per
  character, events already seen. ▶ RUN TEST fast-forwards in the worker, applies the setup, stores
  it in IndexedDB (kv `test`) and opens `index.html?test` in a new tab.
- **Test mode in the game** (`js/ui/testmode.js`): a TEST toolbar: State (edit m, stats, ceilings,
  flags, bonds, traits, time as JSON), Events (pick any event: why it would or wouldn't play, gate by
  gate with the condition explained; Fire now plays it at the hub whatever its conditions), Skip
  1/4/12/24 turns (the bot plays them), Next race #1/#2/#3/#8 (forces the next result). Test runs
  never write a save (autosave and SAVE are off). `?dev` still works for canon.
- Engine additions, inert for canon (golden ✓): `explainEvent` (events.js), `game.testForce` in
  runRace, `io.atHub` in the web IO.
- **Checker** (discs): events nothing can play (no date/moment/action and nothing queues them),
  flags set but never read. Gotos/labels and unknown speakers were already checked.
- Browser test: simulate 5 careers (9 s, report right), new preset, run test (state at E·MAR 2003
  with the setup applied), test page: toolbar, why-not on an event, fire an event, force #1 and skip
  4 turns, 0 saves written. `npm run check`, `npm run sim` work.

### Pass 10: library and Tracen Template
- **Library** section (`js/editor/library.js`): every canon character (Copy in: profile + racing
  only: name, short, colour, bio, house, voice tick, racer stats/apts/style/traits/circuit/schedule/
  star) and every canon scene (search, filter by group, read-only script view, Copy into disc as a
  draft). A copied scene loses any code (counted in a note) and gets notes in a COPIED FROM THE GAME
  box on its Events page: written for Lüft's career, mentions Lüft, speakers the disc lacks, canon
  flags it reads, timing kept. "Done with these" clears them.
- **Tracen Template** (`tools/build-template.mjs` → `presets/tracen-template.json`, `npm run
  template`): built from canon by rule, so it follows canon. 43 characters: the cohort as major
  (Khan, König, Caviar, Man O' War, Flight, Flora; romance off), world racers, cameos, staff,
  announcers, the Königsstätten elders. Left out: Lüft, Zange, Linder, the grandparents, Dr. Ono,
  the inner voice. Khan's reach/mail set like the rest of the cohort (her canon numbers are the
  roommate's). Living-cast words, chatter, canon cameos and the cohort's Socialize/invite/evening/
  gift/date scenes are kept only if they don't lean on Lüft (her name, her flags, her bars, her
  sister/grandparents/noise; list in the script). Result: 47 canon scenes kept, 151 left out; 10
  new reference scenes; 2 endings. Plays headless to its endings; 3 Program reviews pass.
- **Wizard**: NEW DISC → Tracen Template or Blank. Template asks title, author, her name, seat (WS
  Program, or a regular student with no Program goals), roommate (Khan, Man O' War, Flight, Flora,
  or no one), house; says all of it can be changed later (it's all in Protagonist and Goals).
- **Drafts for you** (`docs/editor/template/`): `scenes.txt` (10 reference scenes, drafted by a
  helper agent after reading WRITING_STUDY 6.0/14/16/17 and CONTINUITY; I read through them),
  `endings.txt` (2 endings, mine), `bios.txt` (Khan without "Your roommate", Spießkönig without
  Eureka, the trainer without "WS Program": fewest words changed). **`TEMPLATE_DRAFTS.docx`**
  holds all three, one paragraph per line. Edit it in LibreOffice, then `npm run template:import`
  (pulls the text back and rebuilds the template). Tested: a LibreOffice-resaved copy imports back
  byte for byte. `node tools/template-docx.mjs build` won't overwrite the DOCX without `--force`.
- Engine/format: a disc `goals.program.rules.default` now replaces canon's goals for every year
  (before, canon's year 1 stayed); an empty goal list is allowed (no goals that year). Checker: flags
  the engine sets (summitEnd, worldNo1…) count as set; a romanceable major character without yes/no
  scenes is an error (Make a move would crash). Condition builder: one-of words are checkboxes.
- Golden ✓, check-content unchanged, browser: template wizard (regular student, Flora, Mejiro) →
  0 errors, 43 characters, 57 events; scenes open in the block editor.

### Pass 11: advanced components
- `js/engine/components.js`: a disc's `advanced` components compile once per load (`new Function`),
  `init` runs at every start/load, the rest at the rule moments (hooked into `fireRules`, so they
  share the rules' moments and names). The `wfs` API as in PLAN §4.8: state, game, vars, apply,
  cond, queue, play, rng, data (saved in `state.discData`), ui.hubButton / statusWindow /
  statPanel / modal.
- UI slots: the hub draws status windows under column 1, stat panels under STATS, and buttons in
  a DISC window under ACTIONS; the web IO has `componentModal`; the bot answers 0.
- Errors: caught, shown with the component's name, and the component goes off for that save
  (`state.componentsOff`); crash reports name the disc and any failed components.
- Editor: **Advanced** section: name, when it runs, off switch, a monospace code box (Tab = two
  spaces) with a live syntax check, the API beside it, and **"Stuck? Ask Soup!"** on every page.
- `docs/editor/ADVANCED.md`: the API and the team-system example. The test disc carries it (and a
  component that fails on purpose). Headless: points add up from race results, the broken one is
  switched off with its message. Browser: the TEAM window and the Team talk button work. Golden ✓.

### Pass 12: docs, polish, release
- In-editor help: a HELP box (closed by default, remembers open/closed) at the top of every
  section, text in `js/editor/help.js`.
- `docs/DISC_GUIDE.md`: the author's guide (start, the parts, scenes, testing, sharing, code).
- Changelog: a 2.0 entry on the title screen's CHANGELOG (discs, editor, template, 10 slots, codex
  per disc). Short, in the same casual register as your 1.0 notes; rewrite freely.
- Humanizer pass on the drafted template text: cut a simile in the trainer scene and the closers in
  both endings (`Not in Japan, not in Europe, not anywhere.`, `Then you know.`, `She'll learn.`).
  TEMPLATE_DRAFTS.docx rebuilt from the txt (you hadn't touched it yet; git showed it unchanged).
- The whole suite, all green: golden ✓, check-content OK (1 warning, oathClaimed), every canon
  ending resolves and plays, `npm run sim`, 622 scenes round-trip, test disc and template check
  and play headless, browser random-play of canon (3005 clicks, 7 games, 0 errors) and of the
  template as an imported disc (3260 clicks into 2014, 0 errors).
- Found and fixed on the way: `tools/smoke.py --disc=` with a path outside the repo failed the
  import silently and played canon instead. It now counts as an error, and absolute paths in the
  repo work.
- **Not merged.** When you're happy: `git checkout main && git merge --no-ff editor -m "v2.0"`.

### After review (Dec 16, day): Soup's four changes
- **Traits tab** (its own sidebar group): traits are sentences. "Changes a number": raises/lowers
  her stat gains from training (one stat or all), stats in races, a bar's gains or losses, bond
  gains, training fail risk, training energy cost, shift pay, by N%, optionally only while a
  condition holds. "Something happens": when a moment comes (after each hub action, or any rule
  moment), N% of the time, only if…, effects, and the line the player reads; once / cooldown.
  Engine: `js/engine/traitparts.js`, hooks inert for canon (golden ✓). The description writes
  itself from the sentences. 14 templates (Insomniac, Pumped Up, Early Riser, Night Owl, Iron
  Lungs, Glass Legs, Thick Skin, Worrier, Stage Fright, Social Butterfly, Homesick, Hustler,
  Coasting, Late Bloomer); the game's traits can be copied to change them; the older blocks are
  folded underneath. Rules (Logic) can use the new "after she trains/rests/…" moments too.
- **Folding everywhere**: sidebar groups (People, Traits, Story, World, Systems, Code & JSON,
  Tools), fold all / open all, each section's list folds (long lists start folded), the sidebar and
  right panel shrink to strips, and every boxed group on a page folds by its title. All remembered.
- **Manual** tab under Disc and Protagonist: `docs/editor/MANUAL.md` as one page with a contents
  strip, plus a reference generated from the game (every condition, effect, moment, watch, trait
  change), so it can't go stale.
- **Shop**: the game's items have a Sold box (Sell none / Sell all). Off-sale items stay defined
  so scenes can still give them (`shop.remove`).

### Round 3 (Dec 16): art removed, humanizer pass
- Text art is gone from the game and the editor: `js/content/art.js`, the art beat and title-card
  art, the Art section, the Art block and `[art]` script line, the disc field, CSS and docs. Canon
  never used it, so golden is unchanged.
- Humanizer pass against the writing study, on everything written for 2.0 (canon text not touched;
  it already went through the rewrite pipeline with your DOCX edits on top):
  - Template scenes: Khan blessing the cucumbers became a drop of her blood in every seedling pot
    (the wacky-premise complaint, 17.2, and her vile side, 17.6); ear-flattening reactions rotated
    (14.4); wry narrator tails cut or turned into a plain feeling ("It's kind of sweet."); a
    callback ending replaced. Endings: "…" not "...", curly apostrophes, a plain feeling line in
    each. Khan's bio lost a clever closer. TEMPLATE_DRAFTS.docx rebuilt (you hadn't edited it).
  - Trait cues: "grey" and a counted gag fixed.
  - Changelog 2.0: rewritten closer to your 1.0 notes, with a line for custom traits.
  - Manual, Disc guide, help and editor labels: the first pass only fixed spelling and two lines.
    Redone in full after you asked: MANUAL.md, DISC_GUIDE.md and every HELP box rewritten as plain
    sentences (no bold labels, no semicolons, no noun-list sections), ADVANCED.md's prose fixed and
    its moment list brought up to date. The Manual tab now fetches with no-cache, so an old copy
    can't stick, and the Script tab's error message no longer mentions [art].

## My own calls
- §9 Pass 0: golden is **exact** (every field, every checkpoint). `Math.random` is seeded per golden
  game so Lüft's `pick()` text repeats.
- Golden suite picks: see ROUTINES.md. Only 1 in 80 strong-bot seeds graduates the Program, so the
  Linder/Zange/house-hail content is thin in the suite (416/753 events reached).

- Pass 2: the `?dev` panel still has Lüft-specific buttons (Khan stage, worth, König flags). It's the
  canon dev tool; plan §5.5 folds it into test mode, so I left it.
- Pass 2: `sfx.js` voice ticks are still keyed by canon speaker id in the UI. They move with "Audio &
  voices" (pass 8).
- Pass 2: the race-role tables (stat weights per distance, facility noise, distance bands) stay in
  the engine, as the plan's "six stats with fixed race roles" says.

- Pass 3: rules fire every rule that holds for a moment (priority order), not just the first.
  Effect lines from a rule show as one notice line unless `quiet`.
- Pass 3: watches are checked at turn start and turn end only (not after every scene). Cheap and
  predictable; finer timing can come later if a disc needs it.
- Pass 3: in expressions an unknown name reads as 0 (the checker warns) rather than crashing a game.
- Pass 4 (§9 default): one `disc.json` inside the zip, not a file per section.
- Pass 4: a disc inherits canon's config, stats, traits, races, items, houses, common events and
  the role speakers those events use (Director, Trainer Hisame, bartender…), but none of canon's
  cast, story, knights or Lüft's bars. A disc can rename a role by defining the same id. A canon
  race's `theme` is dropped when the disc doesn't have that character.
- Pass 4: `validateDisc` hides checker findings that belong to inherited canon content (e.g. the
  arcade outing's Adaptation choice, only reachable with hyperacusis); instead, if a disc can give
  the quicktime trait without defining its bar, that's an error.
- Pass 4: bars in a disc use `name` (the engine's `label`), like everything else in the editor.
- Pass 4: path-level blocks with no editor home yet live in a `career` section; pass 8 spreads them
  over the forms, the file keeps them there.
- Pass 4: in a disc world the bot wins about half its races (only generated NPCs plus the disc's
  own racers; no canon top five). That's the World section's job in pass 8 (top five, floors).
- Pass 5 (§9): discs on the **same ledge after a gap with a dashed divider**, not a second row. I
  didn't mock the second-row version; say if you want to see it.
- Pass 5 (§9): save codes **don't bundle the disc** (they'd balloon with MP3s). The import says which
  disc to get. A "bundle" checkbox on .wfs file export could come later.
- Pass 5 (§9): a disc for a newer game version or format is **refused** with "Update the game".
- Pass 5: importing an older version of a disc you have asks before replacing it (the plan says
  saves always move to the newest; this only guards against an accidental downgrade).
- Pass 6: sections without a form yet are raw JSON editors (with a pointer to DISC_FORMAT.md), so
  nothing is blocked on passes 7–8. Each form also shows its JSON at the bottom.
- Pass 6: undo history lives for the session only (not saved with the project). Saving it is easy
  if you want it.
- Pass 6: Rules shows the config keys as words ("start year"); proper labels and help for each
  number can come with pass 8.
- Pass 6: Preview, Test and Simulate aren't on the top bar yet (passes 7 and 9).

- Pass 7 (§9): I wrote the script grammar and built it, without your review first (you said no
  stopping tonight). It's question 1 below. Changing it is cheap until discs exist.
- Pass 7: commands are in square brackets (`[do …]`, `[card …]`, `[goto …]`) so a line of prose
  can never be mistaken for one; prose that starts with a bracket gets a backslash.
- Pass 7: preview shows the whole scene at once (no click per line) and skips quicktime events
  (they show as plain lines).
- Pass 8 (§9 NPC monthly goals): kept, as part of a major character's form ("Her words": the
  castLife JSON for her: invites, mail, monthly goals, recap lines). Not a separate form yet.
- Pass 8 (§9 removing canon world racers): a disc's world has only its own racers already (canon
  cast and knights never come along), so there is nothing to remove. Canon *races* can be switched
  off one by one in Calendar & races.
- Pass 8: an academy that's a hailing option supports her "like a house / like the school / like no
  one" (the engine's three kinds) instead of a new money model. Hailing a non-school academy uses
  her own house's ancestors for inheritance; I didn't add per-academy inheritance there.
- Pass 8: the creator's stat picks raise the stat and its ceiling by the same step.
- Pass 8: "Career" (reactions, callHome, innerVoice, mornings, diary, crises…) stays a JSON
  section. Spreading those across forms is a lot of small forms for rarely used blocks; Pass 12 can
  do it if you want.
- Pass 9 (§9 test from inside a real game): editor only for now. The toolbar code doesn't care
  where the state came from, so a "test from here" button in the game is small if you want it.
- Pass 9: "Fire now" only works at the hub (that's when the engine is waiting on you). Skip uses
  the bot, so it makes the bot's choices in those turns.
- Pass 9: the "unreachable endings" check is the simulate report's "never reached" list, not a
  static check (an ending's condition can depend on anything).
- Pass 9: test presets are stored in the disc and go out with the export; the game ignores them.
- Pass 10 (§9 cameo pool written to Lüft): dropped the ones that lean on her, didn't neutralize
  them (neutralizing means rewriting your approved text). 25 of 46 cameos stay.
- Pass 10: the same rule for the cohort's own scenes and words, which drops a lot: Khan keeps no
  invites or mail (all 49 were written as Lüft's roommate/love interest), König keeps no
  Socialize scenes. See question 3.
- Pass 10: the template's ids for kept canon scenes are `tracen.*` (canon's `luft.*` renamed).
- Pass 10: reference scenes play at turn start, 20% a turn, once, after she's met who's in them;
  the Director's hello is week one; the Flora scenes stop after 2003 (she leaves in canon).
- Pass 12: left the merge into `main` for you (see Questions 1–3; a release shouldn't ship
  unreviewed drafts).
- Pass 12: the template's checker shows 5 warnings: flags its kept canon scenes set
  (`mowBored`, `mowNews`, `floraToldRetire`, `floraSeeds`, `signLanguage`) whose readers were
  Lüft's scenes. Harmless; an author can use them or ignore them.
- Pass 11 (§9 code editor): a monospace box with a syntax check, no syntax colours. A vendored
  editor is a big file for a few authors; easy to add later if you want it.
- Pass 11: components can't watch (meter crosses etc.), only moments, init and buttons; a watch is
  a rule, and a rule can't call code. Say if you want rules able to run a component.

## Questions for you

1. **Review the script grammar** (`docs/editor/SCRIPT.md`, five minutes). Main choices: Python-style
   indents with `if …:` / `else:`, options as `* text` with `@settings`, commands in `[brackets]`,
   conditions and effects written the way the game's source writes them. Anything you'd rather
   read differently?


2. **Read `docs/editor/template/TEMPLATE_DRAFTS.docx`**: the 10 reference scenes, 2 endings and 3
   bio edits are unreviewed drafts. The template uses them until you edit them.


3. **The template's cohort is thin in places** after leaving out what's written to Lüft: Khan has
   no invites or keitai mail, König has no Socialize scenes, Man O' War one evening. Want a second
   drafting round (same DOCX route) for those, or leave them for disc authors?

4. **`oathClaimed` is never set anywhere in canon.** The oath inheritance (and the old code it
   replaced) reads it: a claimed oath keeps the inheritance after a revoke and pulls 25% harder.
   Only the `?dev` panel sets it. The checker now warns about it. Is there a scene that was meant
   to set it, or should the reads go?
