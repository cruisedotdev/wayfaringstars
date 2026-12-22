# The Editor Update (v2.0): plan

Branch: `editor`. `main` stays open for bug fixes; after every fix lands on `main`, merge `main`
into `editor` so the two never drift far.

This is the plan for every pass that builds the update. Read it whole before starting a pass, then
read the pass's own section again. Nothing here has been coded yet (planning pass, 2026-12-15/16).

What the update is: players build their own careers in an in-browser editor, export them as
`.wayfarer` files ("discs"), send them to each other, import them, and play them from the record
wall like canon careers. Saves work with discs too.

---

## 1. Decisions (Soup's answers, 2026-12-15/16)

Don't re-ask these. If one turns out to be impossible, say so and ask; don't quietly change it.

| Topic | Decision |
|---|---|
| Where the editor lives | An **EDITOR** button on the title screen opens `editor.html` on the same site. Same engine, same storage, same shelf. Open to everyone from the start. **Desktop only** (discs still play anywhere the game does). |
| Sharing | **Files only, forever.** A `.wayfarer` file sent by hand (Discord etc.). No online workshop. |
| What a disc is | **One career (one racer protagonist) plus its own world.** It can add or change cast, races, houses, traits and rules, but only inside its own career. |
| Mods | **Sandbox only.** A disc never touches canon careers. |
| Protagonist | **Always a racer.** Name **always fixed** by the author (no player renaming). |
| Writing scenes | **Hybrid**: a block list of beats (lines, choices, ifs, checks as draggable blocks with forms) plus a **Script** tab with the same scene as plain text. Both stay in sync. Like Ren'Py's visual editor. |
| Editor look | **Game style, tool layout**: the black-and-white terminal look and fonts, laid out like a tool (sidebar tree, main panel, inspector, tabs). |
| Audience | **Mostly non-coders.** Everything except advanced components must be doable through forms and pickers. |
| Scene preview | **Yes**: play any single event in a preview pane with a fake state you can tweak. Separate from Test. |
| Canon format | **Canon stays code, exposed read-only.** Lüft is not ported to the disc format. The editor reads canon as a library. |
| Lüft-only systems | Become **generic building blocks** (a stress-multiplier trait, a hidden meter that locks choices, a quicktime affliction with your own caption/meter…). Lüft keeps hers, rebuilt on the same blocks with her exact numbers. |
| What discs can change | **All of it**: rules & numbers, calendar & era, stats & aptitudes, world & ranking. |
| Stats | **Rename + retune, still six.** Each keeps its race role. Names, caps, ceilings, grade bands, training gains are editable. |
| Era | **Same calendar, years relabelled.** A disc can shift the start year; the race schedule keeps its shape. Discs can still add their own races. |
| Custom bars | **Full rule builder**: range, display (bar/band/hidden), per-turn drift with conditions, threshold events, knock-on effects on other meters (like Self-worth → Fracture), race modifiers. |
| Canon imports (characters) | **Always a copy**, and **profile + racing only** (name, bio, colour, voice, racer stats and schedule). None of their Lüft-path lines come along. |
| Canon imports (scenes) | A **read-only library** of every canon event (Lüft's, common, cameos). Any one can be copied into a disc as an editable draft; Lüft references and code-only bits get flagged. |
| Logic without code | **Yes, rules**: trigger + conditions + effects ("when a race ends, if X, do Y"). |
| Advanced components | Code typed into the disc, with or without triggers. **Full access, no warning** (Soup's players know Soup). Can add UI **in set slots** (hub button, status window, modal, stat panel). Note on the advanced panel: **"Stuck? Ask Soup!"** No contact details. |
| Academies | An academy can be **the school you attend** (replaces Tracen), **a hailing option**, and/or **a house-like faction** (colours, motto, ancestors, opinions of you). |
| Goals | **Pass/expel rules**, **career objectives** (shown to the player, with rewards or endings), and **the final win condition** (canon: World No.1). |
| NPC tiers | **Major = living cast** (own turns, bonds, rivalry, moods, invites, mail, gifts, crises, romance if on, maybe racing). **Minor = speaker** (name, colour, voice tick, bio; can race in the world sim). Promote a minor to major in one click. |
| Inheritance | **Sources + rule builder**: ancestors with stars per stat; sources from blood (house), an oath/bond (strength follows a meter or flag), or custom rules; fires at Program start, after hailing, or on custom triggers. |
| Romance | Authors can shape **stage names & count**, **ready rules** (when Make a move can succeed, yes/no scenes, cooldown), **dates & gifts**, and **NPC × NPC couples** (rolled fate per run, scenes to push or break them). |
| Opening | **Any length, optional**: 0 to N prologue chapters, or straight to enrollment; a built-in character-creator step is an option. |
| Media | Disc theme MP3, **character theme MP3s** (join the race-music rule), **voice ticks** per character (tune + preview), **text art** blocks. No images. |
| Sleeve | **Colours + symbol**: sleeve colour, ink, label colours, one text symbol. Same flat style as canon. |
| Shelf | Discs sit **on the record wall** next to canon records. **IMPORT** becomes saves + disc management. |
| Storage & slots | **IndexedDB.** Save slots grow from 3 to **10**, shared by canon and discs, with the disc's name on each slot. |
| Disc updates | **Always move to newest.** A save loads on the newest version of its disc, with a notice; missing events/characters are skipped or cleaned up. |
| Disc size | **No limits.** |
| Remixing | **Author chooses** on export: *open* (anyone can open it in the editor) or *play-only* (soft lock). |
| Export requires | **No checker errors** (warnings OK), **at least one ending**, **author + version**. A content warning is optional. |
| Canon world rules in discs | **Author's call.** "Umamusume" for "horse", no Gold Ship etc. are not enforced or hinted on player discs. |
| Codex | **Per-disc codex**: each disc's endings get their own section, with the author's hints. |
| Test button | Drop in at any date. The world is **fast-simmed to that date**. Setups saved as **test presets; runs never save**. Tools: **live state panel, fire any event, why didn't it fire?, skip/jump time** (plus force a race result). |
| Checks | **Live checker + a "Simulate 20 careers" button** (crashes, endings reached, balance). |
| First milestone | Soup's call: "whatever logically should go first". Order in section 7. |
| Version | **v2.0**. |

### Tracen Template preset

"Lüft's career without Lüft." Ships with the game as the one preset to start a disc from.

- **Lüft is gone entirely.** She never came to Tracen; nothing mentions her.
- **Creation wizard** asks: Program seat or regular Tracen student, who the roommate is, which house.
  The wizard must say plainly that all of this **can be changed later** (Protagonist section), and
  the Protagonist section must actually allow it.
- **Systems on:** living cast (**no romance enabled by default**, but the romance framework is
  there to switch on per character), vices + money, world climb + top 5, canon cameos.
- **Cast kept:** the exchange cohort, the world's top five, world racers, canon cameos, staff,
  announcers, and **the Königsstätten elders** (Spießkönig, Zwischenzug König, Leon Weber) as
  speakers/lore. **Left out** (still copyable from the library): Zange Fesse, Linder, the Ibaraki
  grandparents, Dr. Ono, the inner voice (`???`).
- **Khan is on equal footing** with the rest of the cohort: no extra invite weight or room-214
  centrality, even when she's the roommate.
- **Events:** small reference scenes between characters, no big plot. **Claude drafts them in
  Soup's style; Soup edits them** through the DOCX pipeline (docs/rewrite/ tools) before they ship.
- Cast bios are written to Lüft today ("Your roommate…"). The template needs neutral bios: same
  drafting route.

---

## 2. Words

- **Disc**: one custom career. A `.wayfarer` file when exported; a stored disc once imported.
- **Project**: a disc being edited (lives in the editor's storage, autosaved).
- **Shelf**: the stored discs. Shown on the record wall; managed in IMPORT → Discs.
- **Library**: the read-only canon browser in the editor (characters, events, races, houses…).
- **Preset**: a disc to start a new project from (Tracen Template; Blank).
- **Block / component**: a generic mechanic a disc configures (stress-multiplier trait, quicktime
  affliction, bar…).
- **Rule**: a no-code logic block: trigger + conditions + effects.
- **Advanced component**: code in the disc.
- **Test preset**: a saved Test setup (date, stats, flags, bonds…).
- **World**: everything the engine reads for one career (today: what `buildContent()` returns).

---

## 3. Where the code is today (facts the plan rests on)

- **Content is JS modules with escape hatches.** Lüft's career has ~200 inline functions (`fn:` in
  conditions/effects, `hooks`, `text: () => pick(…)`, `(ctx) => [...]` beats, `inheritance.sources`).
  `config.programRules.check` is a function too. Discs are JSON, so every one of these needs a data
  form (rules, expressions, blocks) or goes to advanced code.
- **The engine imports content directly**, so it can't switch worlds per game:
  `engine/actions.js, castsim.js, conditions.js, economy.js, effects.js, evening.js, game.js, life.js,
  progression.js, racesim.js, races.js, romance.js, scenes.js, world.js` and `ui/dev.js, finale.js,
  hub.js, race.js, summary.js` import from `content/stats.js, cast_ai.js, shop.js, life.js`.
- **Lüft-only rules are hardcoded in the engine:**
  - `game.js`: Depressed ×2 stress and its relief factor; Numb ×0.5 stress, halved bond gains,
    no Self-worth gains; Self-worth gain scaling.
  - `economy.js`, `evening.js`, `life.js`, `flow.js`, `actions.js`: `worth`/`adaptation`/`fracture`
    bumps on gifts, visits, solo life, adaptations.
  - `qte.js`, `racesim.js`, `ui/race.js`, `ui/hub.js`: the noise quicktime event is tied to the
    `hyperacusis` trait and the `adaptation` meter.
  - `vice.js`: Khan notices drinking more at romance stage 3+; Honor −4 when caught.
  - `flow.js`: the stewards' inquiry costs Honor; `racesim.js`: reckless tactics need `numb`.
  - `world.js`: Königsstätten knights; `races.js`: the Krönungsrennen is in a hardcoded list.
  - `scenes.js` / `conditions.js` / `effects.js` mention `luft`/`khan`/`konig` in places beyond comments.
- **Storage:** localStorage, 3 slots, gzip+base64 (`ui/store.js`). Saves carry `pathId`, `v: 2`.
  Export codes are `WS1:…`; IMPORT takes a code or a `.wfs` file. MP3 themes are 3–8 MB, far beyond
  localStorage.
- **One content build per page load:** `main.js` calls `buildContent()` once; `Game` takes `content`
  as a constructor argument (good: the seam already exists).
- **Tools:** `tools/check-content.mjs`, `tools/sim.mjs`, `tools/endings.mjs` run in Node on canon.
- **Text pipeline:** docs/rewrite/ (DOCX import, locks, writing study). Template text goes through it;
  player-written disc text never does.

---

## 4. Target architecture

### 4.1 One world per game

A disc **compiles to the same shape `buildContent()` returns**, and the engine runs it like canon.
That keeps one engine, one race sim, one UI, and canon untouched.

```
canon modules ──buildContent()──┐
                                ├──> World ──> new Game(world, state) ──> runGame()
.wayfarer ──load──compileDisc()─┘
```

- `compileDisc(disc, base)` starts from a copy of the base world's tables when the disc asks for them
  (calendar, stats, config), applies the disc's sections, turns rules into hooks/closures, compiles
  advanced code, and returns a world containing one path.
- Engine and UI read **everything** through `game.content` (no direct content imports). Stats, cast
  AI profiles, shop items, romance stage names, morning states, evening text, aptitude tables: all
  become world fields with canon defaults.
- The game page builds canon once at boot and compiles a disc only when one is played (and caches it
  for the session).

### 4.2 Lüft's systems become blocks

Each hardcoded rule becomes data on a trait, a meter, or a path rule, with **Lüft's path supplying
her exact numbers**. Proposed blocks (names provisional):

| Block | Generalizes | Knobs |
|---|---|---|
| Trait **modifiers** | Depressed, Numb, Tyrannical | stress gain ×, stress relief ×, bond gain × (with exemptions), meter gain × per meter, `as` (counts as another trait), unlocks (evening options, race tactics) |
| **Forced coping** | Depressed's coping scenes | trigger chance, pool of choices, `lose: 'day'` |
| Meter **reactions** | worth/adaptation/fracture bumps scattered in the engine | per engine moment (gift loved, visit, win, loss, caught drinking, inquiry…): meter deltas |
| Meter **gain curve** / **onDrop** | Self-worth's diminishing gains; worth → fracture | curve type and strength; per-point knock-on |
| **Lock text** | Self-worth locks with lockText, the hover flashlight | already data (`req` + `lockText`); the block just exposes it |
| **Quicktime affliction** | hyperacusis + adaptation + `!!` | the trait that enables it, the meter it trains, captions, pacing (`config.qte`), immunity trait, race penalty, sound |
| **Inner voice** | `voice` speaker, intrusions, `innerVoice.when` | speaker, when it wakes, when it's gone, intrusion odds |
| **Partner notice** | Khan noticing drinks more | per character and romance stage: notice multiplier |
| **Race tactics** | reckless tactics needing `numb` | tactic list with trait requirements and labels per trait |
| **Named races** | Krönungsrennen hardcoded | race flags in calendar data (marquee, house race, theme override) |

The checker has to know every block's fields so it can catch typos in discs.

### 4.3 Conditions, effects and rules as a registry

Today `conditions.js` and `effects.js` are switch statements. Turn each key into a **registry
entry**: `{ key, params (typed: stat, meter, castId, flag, number, op…), eval/apply, describe,
label, group }`. The same registry drives:

- the engine (eval/apply),
- the checker (unknown keys, wrong types, unknown ids),
- the editor's pickers (a non-coder picks "Bond with…" → character → "at least" → 60),
- "why didn't it fire?" (describe each part, mark pass/fail).

**Rules** (no-code logic): `{ id, trigger, when, do, once, cooldown, priority }`.
Triggers: turn start/end, month end, year end, race before/after/result, meter crosses a value
(up/down), bond/rivalry crosses, romance stage changes, flag set, event seen, trait gained/lost,
training failed, injury, hail, graduation, expelled, retire, tier/rank mark, scalp, summit, plus the
existing pools.

**Expressions** for computed numbers ("6 + willpower / 120", "honor / 100 × 0.75 + 0.25"): a small
safe arithmetic language over stats, meters, flags, bonds, time (no general JS). Lüft's
`inheritance.sources` and Sound Therapy's effect are the test cases: both must be writable as
rules + expressions.

`fn` stays legal **in canon only**. In a disc, anything that needs real code is an advanced
component.

### 4.4 The `.wayfarer` file

A zip:

```
manifest.json     format version, disc id (uuid), title, author, version, open | play-only,
                  min game version, based-on credit, created/updated, hasCode, sizes
disc.json         every section (or one file per section: decide in pass 4)
assets/…          MP3s (theme, character themes)
```

MP3s are stored uncompressed in the zip, JSON deflated. Use the browser's `CompressionStream
('deflate-raw')` and a small zip reader/writer in `js/` (no build step, so no npm bundling; a
vendored MIT library like fflate is the fallback).

`disc.json` sections (each maps to an editor section in 5.2):
`meta, record, protagonist, opening, rules(config), stats, calendar, world, academies, houses,
inheritance, traits, meters, cast, castLife, romance, events, endings, goals, actions, shop, dates,
gifts, art, voices, logic(rules), advanced, testPresets`.

- **Format version + migrations** from day one. A disc made in a newer build than the game shows a
  clear "update the game" error.
- **Play-only** is a manifest flag the editor respects. It's a soft lock (the zip is readable);
  say so in the export dialog.
- **Ids**: every entity has a stable id generated from its name at creation and never shown unless
  asked; renaming changes the name, not the id. Disc career id in saves: `disc:<uuid>`.

### 4.5 Storage

IndexedDB database `wfs`:

| Store | Holds |
|---|---|
| `discs` | imported discs: manifest + disc data, newest version only (updates replace) |
| `assets` | MP3 blobs, keyed by disc + path |
| `saves` | slots 1–10 (state + meta: disc id/title, label, ended) |
| `projects` | editor projects: data, assets, autosave, undo history (capped) |
| `kv` | small things that outgrow localStorage |

- Settings and the codex can stay in localStorage (small). The codex gains a section per disc id.
- **First boot of v2.0 migrates the 3 localStorage saves** into slots 1–3 and keeps the old keys
  until a migrated save has loaded once.
- Ask for persistent storage (`navigator.storage.persist()`) so the browser doesn't evict discs, and
  remind authors to export project backups.
- No size limits (decision), but a failed write must give a clear "browser storage is full" message.

### 4.6 Saves with discs

- State gains `disc: { id, version, title, author }` (absent for canon). `SAVE_VERSION` → 3, with an
  upgrade step.
- Load: find the disc on the shelf → compile → `new Game(world, state)`.
  - **Disc missing**: the slot says "Needs disc: <title> by <author>" and offers IMPORT.
  - **Disc newer than the save**: load on the newest version with a notice. `upgradeState` grows a
    disc pass: drop queued/pending events that no longer exist, drop bonds/cast state for removed
    characters, fill new meters with their start values, clamp to new ranges, mark seen ids that
    vanished as harmless.
- Export codes carry the disc reference, not the disc. Importing a code for a disc you don't have
  says which disc to get.

### 4.7 Title, IMPORT, wall, codex, music

- Title: **EDITOR** button. Version line says **v2.0**.
- **IMPORT** becomes two tabs: **Saves** (today's code/file import, into 10 slots) and **Discs**
  (import a `.wayfarer`, see title/author/version/size/open-or-play-only, update, delete, open in
  editor when it's open).
- **Record wall**: discs after the canon records, visibly set apart (a divider or a second shelf
  row: show Soup both). Sleeve = the disc's colours + symbol, theme = the disc's MP3, panel = the
  disc's blurb/dossier/warning.
- **Race music**: disc characters with theme MP3s join the "highest-ranked runner with a theme"
  rule; the player's own theme plays on the ending screen, as in canon.
- **Codex**: a section per disc with the author's hints.

### 4.8 Advanced components

`{ id, name, trigger: <rule trigger> | 'init' | 'manual', code }`. Code is compiled with
`new Function('wfs', code)` at disc load and called with an API object:

- `wfs.state`, `wfs.game` (full access, per decision), `wfs.apply(effects)`, `wfs.cond(cond)`,
  `wfs.queue(eventId, inTurns)`, `wfs.play(beats)`, `wfs.rng()`, `wfs.data` (a per-disc bag saved
  inside the save: `state.discData`).
- UI slots: `wfs.ui.hubButton({ label, desc, onClick })`, `wfs.ui.statusWindow({ title, render })`,
  `wfs.ui.modal(…)`, `wfs.ui.statPanel(…)`, all drawn with the game's CSS vocabulary.
- Errors are caught and reported with the component's name; a broken component can be turned off
  without losing the save.
- The advanced panel always shows **"Stuck? Ask Soup!"**
- `hasCode` is recorded in the manifest for crash reports only; it isn't shown as a warning
  (decision: no warning).

Example to document: a custom team system (a TEAM window, team members as major NPCs, a rule on
race result that adds team points).

---

## 5. The editor

### 5.1 Page and layout

`editor.html` + `js/editor/` (the engine and game UI modules are imported, not copied).
Desktop only. Game look: black, white, VT323 headings, thin rules, terminal windows.

```
┌ top bar: disc title · version · [Preview] [Test] [Check ⚠3] [Simulate] [Export] ┐
│ sidebar tree │ main editor (forms / beat editor / script tab) │ inspector       │
│ (sections)   │                                                │ (selected item) │
├──────────────┴────────────────────────────────────────────────┴─────────────────┤
│ problems / preview strip                                                        │
└─────────────────────────────────────────────────────────────────────────────────┘
```

Autosave to IndexedDB, undo/redo, "Export project backup", project list with New (Blank / Tracen
Template) and Open (own projects, open discs).

### 5.2 Sections

| Section | Holds |
|---|---|
| Disc | title, subtitle, author, version, open/play-only, blurb, dossier lines, content warning (optional), record (colours, symbol), theme MP3 |
| Protagonist | name (fixed), speaker colour, voice tick, house, age, nationality, start stats/roofs/apts/style/traits/meters/bonds/flags, vice start levels; seat/roommate/house from the wizard, editable |
| Opening | prologue chapters (0–N, ordered), optional character-creator step |
| Rules | everything in `config.js`, as forms with canon values shown as defaults |
| Stats | six stats: names, short names, caps, ceilings, grade bands, training gains; aptitude labels |
| Calendar & races | start year (relabel), add/edit/remove races (name, track, distance, surface, grade, month/half, marquee, theme override) |
| World | top five (who, floors), tier ladder, whether World No.1 ends the game, NPC pool size, scripted results |
| Academies | school attended (name, place, rooms, staff, stipend, facilities, Program rules), hailing options (stipend, support, home, rent, standing), factions |
| Houses & inheritance | houses (colours, motto, desc, ancestors with stars), inheritance sources (blood / oath / rule) and when they fire |
| Characters | major and minor; profile, racer block, living-cast profile (invite rate, who she seeks, notice table), castLife (invites, mail, goals, recap lines), chatter, gift lines, crises; promote/demote |
| Romance | per character: on/off, stage names and count, ready rule, yes/no scenes, cooldown; dates; NPC × NPC couples |
| Traits | name, kind, desc, race modifiers, trait modifiers (4.2) |
| Bars | custom meters with the full rule builder |
| Goals | pass/expel rules per year, career objectives, final win condition |
| Events | every scene: when it fires (at / trigger / pool), conditions, once/cooldown/priority, beats |
| Endings | endings with priority, condition, hint, scene |
| Hub actions | extra day actions (like Sound Therapy) |
| Shop, gifts, dates | items, gift tastes, date places |
| Logic | rules (4.3) |
| Advanced | code components, UI slots, "Stuck? Ask Soup!" |
| Art | text art blocks with a monospace canvas |
| Audio & voices | character themes, voice tick tuning with preview |
| Library | canon browser (read-only): copy a character (profile + racing) or an event into the disc |
| Test presets | saved Test setups |

### 5.3 Beat editor (the Ren'Py part)

- **Blocks**: one block per beat (narration, quiet line, noise line, dialogue, divider, art, card,
  effects, if/else, random, check, label/goto/end, prompt with choices). Drag to reorder; nested
  blocks for branches; a speaker picker for dialogue; a placeholder menu (`{name}`, `{cast:…}`…).
- **Script tab**: the same scene as text, close to how scenes already read (`khan: Hello.`,
  `~ quiet`, `!! caption`, `--`). The grammar has to round-trip exactly with the blocks; it gets its
  own spec in pass 7, and Soup reviews it before it's built.
- **Condition/effect builders** from the registry (4.3): pickers, never raw keys for non-coders.
- **Preview**: Play runs the scene in a game window inside the editor, against a fake state set in a
  small panel (stats, meters, flags, bonds, date). Effects show as chips; nothing persists.

### 5.4 Library and imports

- Characters copy as **profile + racing only**; the copy is fully detached.
- Events copy as editable drafts. Flags on the copy: "mentions Lüft / speaker `luft`", "uses
  canon-only code here (rebuild as a rule)", "refers to characters not in this disc".
- Canon functions inside a copied event are replaced by a visible placeholder block, never silently
  dropped.

### 5.5 Test mode

- **Test** opens a setup dialog: date (phase, year, turn), stats/roofs/apts/style/traits, meters,
  money/debt, flags (a checklist of every flag the disc mentions), bonds/rivalry/romance stage per
  character, events already seen, career status/hail, career record (wins by grade, so goal checks
  can be tested). Save as a test preset.
- The world sim runs headless up to the date (a Web Worker, with progress), then the game opens in
  test mode (`index.html?test=…`) with a toolbar:
  - live state panel (edit anything),
  - fire any event now (ignores conditions),
  - why didn't it fire? (each condition, pass/fail, from `describe`),
  - skip N turns / jump to date / force a race result.
- Test runs never touch save slots.
- The current `?dev` panel becomes part of this (keep `?dev` working for canon).

### 5.6 Checker and simulate

- Move the checks in `tools/check-content.mjs` into a shared module that runs on a world object, so
  `npm run check` (canon) and the editor (discs) use the same code. Add disc checks: unknown ids,
  broken gotos/labels, unreachable endings, missing speakers, flags read but never set (warning),
  set but never read (warning), events that can never fire (warning).
- Move the bot in `tools/sim.mjs` into a shared module; the editor runs it in a Web Worker: crashes
  (with the event and beat), endings reached, year reviews passed, peak ranks, stress peaks, money.
- Export is blocked by errors, by a missing author/version, and by having no ending.

---

## 6. Rules for every pass

- **Canon must play the same.** Pass 0 builds a golden harness; every engine pass must leave its
  output unchanged, or explain each difference to Soup and get a yes.
- Keep engine code UI-agnostic (it must run in Node for the tools).
- **No build step.** Plain ES modules, as today.
- Player-facing text Claude writes (editor UI copy, template scenes, help) follows
  docs/study/WRITING_STUDY.md and the memory feedback (plain, not quirky; rhythm; humanizer, with Soup's
  style ranked above it). Editor UI text is mechanical and short (study §5).
- Template scenes go through the DOCX route: draft → DOCX → Soup edits → `import_docx.py` → game.
  Never overwrite Soup's DOCX edits.
- Soup asked not to run tests unless they're really needed. Engine refactors need the golden
  harness; UI passes mostly don't. Use Marionette (memory: ui-testing-marionette) for browser checks
  when needed.
- Ask before inventing lore or mechanics; list my own calls at the end of each pass.
- Merge `main` into `editor` before each pass.

---

## 7. Passes, in order

Each pass ends with something that runs. Milestone 1 (play a hand-made disc end-to-end) lands at
pass 5, before any editor UI, so the pipeline is proven before forms are built on it.

**Pass 0: Safety net.**
Golden harness: N fixed seeds of the sim bot on Lüft's career, recording a per-turn digest (stats,
meters, flags, seen events, race results, world top 20) to `tools/golden/`. `npm run golden` compares
against it. Write down the merge-from-main routine.

**Pass 1: One world per game.**
Remove every direct content import from `js/engine` and `js/ui` (list in section 3); everything reads
`game.content` / the world. `buildContent()` returns the full world (stats, cast AI, shop, life
tables included). Golden unchanged.

**Pass 2: Lüft's systems become blocks.**
The table in 4.2. Lüft's path data reproduces her rules exactly. Remove the remaining hardcoded
`luft`/`khan`/`konig` logic from the engine. Golden unchanged.

**Pass 3: Registry, rules, expressions.**
Conditions/effects as registry entries with typed params and `describe`. Rule triggers wired into
the flow. The expression language. Rewrite a few of Lüft's functions as rules to prove it (not all:
canon stays code). Golden unchanged.

**Pass 4: Disc format and compiler.**
JSON schema for every section, format versioning, `compileDisc()`, zip read/write, a validator. A
small hand-written test disc (a few scenes, two characters, one custom bar, one rule, one ending)
plays through in the Node sim.

**Pass 5: Storage, saves, shelf (Milestone 1).**
IndexedDB, migration of the old saves, 10 slots, disc-aware saves and the disc upgrade step, IMPORT
with Saves/Discs tabs, discs on the record wall, per-disc codex, disc and character themes in race
music, v2.0 on the title. The test disc imports from a file and plays start to ending in the browser.

**Pass 6: Editor shell.**
`editor.html`, layout, projects in IndexedDB, autosave, undo/redo, new-project wizard (Blank only
for now), Disc / Protagonist / Characters / Traits / Bars / Rules / Stats forms, export and import of
`.wayfarer` (open/play-only), export requirements.

**Pass 7: Beat editor.**
Script grammar spec (Soup reviews it first), block editor, two-way sync, condition/effect builders,
scene preview pane.

**Pass 8: The rest of the sections.**
Calendar & races, world, academies, houses & inheritance, goals, romance (incl. NPC couples), shop/
gifts/dates, hub actions, logic rules UI, art canvas, audio and voice ticks, opening/prologue and the
character-creator step.

**Pass 9: Test, check, simulate.**
Test setup + presets, fast-sim worker, test toolbar, shared checker in the editor, sim worker and
report. `npm run check/sim` keep working on canon through the shared modules.

**Pass 10: Library and Tracen Template.**
Canon library browser with copy-in and flags. A generator (`tools/build-template.mjs`) that builds
the Tracen Template disc from canon content (Lüft removed; cast per 1; systems per 1), shipped as a
preset. Wizard for the template (seat/roommate/house, "you can change this later"). Neutral bios and
the small reference scenes drafted → DOCX → Soup edits → imported. (Drafting can start in parallel
with passes 6–9.)

**Pass 11: Advanced components.**
The `wfs` API, UI slots, code editor panel (monospace textarea first; a vendored code editor only if
Soup wants one), error reporting, "Stuck? Ask Soup!", the team-system example in the docs.

**Pass 12: Docs, polish, release.**
In-editor help for every section, `docs/DISC_GUIDE.md` for authors, changelog, the whole golden suite,
a full browser run of canon and of the template, merge `editor` → `main` as v2.0.

---

## 8. Risks

- **Canon regressions** from passes 1–3 (the engine is touched everywhere). The golden harness is the
  guard; any unexplained change stops the pass.
- **Full-access code** (decision): a disc's code can read or wipe saves and other discs. Discs are
  shared among people who know Soup; still, crash reports should name the component at fault.
- **Always move to newest**: an update that removes things can strand a save mid-scene. The upgrade
  step must be defensive, and a save that can't be repaired should say why rather than crash.
- **Storage eviction**: browsers can clear IndexedDB. Persistent storage + backup reminders.
- **No size limits**: big discs are hard to send on Discord (10 MB free). Show the size on export.
- **Play-only is soft**: the export dialog says so.
- **Era relabel**: real race names stay attached to shifted years. Author's call.
- **Six stats with fixed race roles**: renaming "Speed" to "Grace" still makes it the speed stat in
  races. The Stats section has to say what each one does in a race.
- **Scope.** This is the biggest update so far. Passes 6–11 are where it can sprawl; each pass
  should ship its forms with canon defaults filled in, then deepen later.

---

## 9. Still open (ask at the start of the pass named)

- Pass 0: how strict golden is: exact match, or exact except listed fields?
- Pass 4: one `disc.json` or one file per section inside the zip (affects diffing and DOCX-style
  review of disc text)?
- Pass 5: record wall layout for discs: a divider on the same ledge, or a second shelf row? Mock both.
- Pass 5: should a save export be able to bundle its disc, so a friend can open your save without
  importing the disc first?
- Pass 5: a disc built for a newer game version: refuse, or try and warn?
- Pass 7: the script grammar (Soup reviews the spec before it's built).
- Pass 8: NPC monthly goals ("what she's after"): Soup didn't pick them under Goals. Keep them as part
  of a major character's living-cast form (my assumption), or drop them for discs?
- Pass 8: can a disc remove canon world racers, or only add its own? (Era answer says "relabel", the
  world answer says customizable.)
- Pass 9: should test mode also be reachable from inside a real game (a "test from here" button), or
  only from the editor?
- Pass 10: the Tracen Template's canon cameo pool is written to Lüft in places. Neutralize those
  scenes in the same DOCX round, or drop the ones that don't work without her?
- Pass 11: does Soup want a real code editor (syntax colours) for advanced components, or is a
  monospace box enough?
