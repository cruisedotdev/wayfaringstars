# MAI · js/main.js · Boot, load errors, crash screen

## Notes for the author
- All kept. These are load and crash messages; they're already plain and clear, and the crash report text is for bug reports.


## Loading a save
[=MAI-0035] That slot is empty.
[=MAI-0036] This save is from a newer build (version ${state.v}; this build reads up to ${SAVE_VERSION}).
[=MAI-0038] LOAD FAILED

## Header label
[=MAI-0048] Prologue

## Crash screen
⟨Shown if the engine throws mid-turn.⟩
[=MAI-0071] SOMETHING BROKE
[=MAI-0072] The engine hit an error. Your last autosave (start of this turn) is safe in its slot. If you report this, include the text below.
[=MAI-0073] ${err.stack || err}\n\npath=${game.state.pathId} phase=${game.state.time.phase} year=${game.state.time.year} turn=${game.state.time.turn} step=${game.state.time.step}
[=MAI-0074] Back to title

## Content failed to load
[=MAI-0084] Content failed to load:\n\n${err.stack || err}
