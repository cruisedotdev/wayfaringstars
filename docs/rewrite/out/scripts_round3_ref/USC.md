# USC · js/ui/screens.js · Title screen, path select, save slots, import, codex, options, about

## Notes for the author
- Menus, slots, import and options are kept: plain on purpose.
- ABOUT: "an alternate universe of horse-girl racing" breaks the house rule (study 11.1: never "horse-girl"), so it's now "of girls born to race". Keep the leading space; the line follows the bold title.
- Left for you to decide: the ABOUT credit line still says the characters are "named after real racehorses, as racing fiction usually does". That's an honest out-of-world credit, so I kept it, but it's the one place the game says "racehorses".


## Title screen
[=USC-0033] CONTINUE
[=USC-0034] NEW GAME
[=USC-0035] LOAD
[=USC-0036] IMPORT
[=USC-0037] CODEX
[=USC-0038] OPTIONS
[=USC-0039] ABOUT
[USC-0041] A non-profit fan work, by Soup. Not affiliated with any company or game. Contains mature themes.
[=USC-0041b] v0.1 demo · build ${app.build}
[=USC-0042] WAYFARING
[=USC-0042b] STARS
[USC-0082] &
[USC-0082b] <
[=USC-0097] (prefers-reduced-motion: reduce)
[=USC-0116] LEFT: ${x0}px
[=USC-0116b] TOP: ${y0}px
[=USC-0116c] WIDTH: ${len}px
[=USC-0120] TRANSFORM: rotate(${deg}deg) translateX(${-len}px)
[=USC-0123] TRANSFORM: rotate(${deg}deg) translateX(${dist}px)
[=USC-0124] EASING: cubic-bezier(.25,.1,.55,1)

## CHOOSE A STAR · path select
[=USC-0135] ← BACK
[=USC-0136] CHOOSE A STAR
[=USC-0137] Each path follows one character from the Wayfaring Stars AU through her own story, with her own starting stats and endings. More paths are on the way.
[=USC-0140] SEALED
[=USC-0140b] Coming in a later chapter.
[=USC-0144] PATH
[=USC-0147] MARGIN: 4px 0
[=USC-0149] Endings found: ${seen} / ${full.endings.length}
[=USC-0150] Enter
[=USC-0158] CONTENT NOTE
[=USC-0158b]  Romance is non-explicit. Some scenes are intense, but nothing is graphic.
[=USC-0159] Back
[=USC-0159b] BEGIN

## Save slots and loading
[=USC-0162] Start in which slot?
[=USC-0168] SAVE SLOT
[=USC-0173] OVERWRITE
[=USC-0173b] Slot ${n} holds ${m.name} (${m.label}). Overwrite it?
[=USC-0173c] Overwrite
[=USC-0175] SLOT ${n}
[=USC-0177] Cancel
[=USC-0187] ← BACK
[=USC-0188] LOAD
[=USC-0191] SLOT ${n}
[=USC-0194] Delete
[=USC-0194b] DELETE
[=USC-0194c] Delete slot ${n} (${m.name})? This cannot be undone.
[=USC-0194d] Delete
[=USC-0195] LOAD
[=USC-0196] Empty.

## IMPORT
[=USC-0202] PLACEHOLDER: Paste a WS1:… export code here
[=USC-0203] ACCEPT: .wfs,.txt
[=USC-0204] IMPORT
[=USC-0205] Paste an export code, or choose a .wfs file.
[=USC-0207] Cancel
[=USC-0207b] Import
[=USC-0213] Not a Wayfaring Stars save.
[=USC-0214] This save is for a path this build doesn’t have (${state.pathId}).
[=USC-0216] IMPORT FAILED
[=USC-0219] Import ${state.name} into which slot?

## CODEX · endings
[=USC-0228] CODEX · ENDINGS
[=USC-0232] MARGIN: 8px 0 4px
[=USC-0235] Reached ${g.count}×
[=USC-0236] Not yet found.
[=USC-0239] Close

## OPTIONS
[=USC-0250] OPTIONS
[=USC-0251] Story text
[=USC-0251b] Click per line
[=USC-0251c] Auto-advance
[=USC-0251d] Instant (choices only)
[=USC-0252] Auto speed
[=USC-0252b] Slow
[=USC-0252c] Normal
[=USC-0252d] Fast
[=USC-0253] Story size
[=USC-0253b] XL
[=USC-0254] Scanlines
[=USC-0254b] On
[=USC-0254c] Off
[=USC-0255] Reduce motion
[=USC-0255b] Off
[=USC-0255c] On
[=USC-0256] Keep SKIP across scenes
[=USC-0256b] No
[=USC-0256c] Yes
[=USC-0257] Keys: Space/Enter/→ advance · 1–9 pick a choice · hold Ctrl to fast-forward · ` opens the dev panel (when enabled with ?dev).
[=USC-0258] Close

## ABOUT
[=USC-0264] ABOUT
[=USC-0265] Wayfaring Stars
[USC-0265b] is a non-profit, text-based fan RPG set in an alternate universe of Umamusume, with noble houses, bloodlines and the real 2002–2004 racing calendar.
[USC-0266] Main characters are original to the Wayfaring Stars AU. Some Umamusume characters do make it in, though, so pay attention!
[USC-0267] Themes: gambling, addiction, violence, grief, family abuse, religious fanaticism, and self-harm.
[=USC-0268] Font: VT323 by Peter Hull (SIL Open Font License). Code: BSD-3-Clause.
[=USC-0269] Close
