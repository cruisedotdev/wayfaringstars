# UWB · js/ui/webio.js · The scene window: header, menu, log, save, auto/skip, cards, checks, year review, retirement, endings

## Notes for the author
- Kept nearly everything. The year-review verdicts are already blunt and a little mean in the right way ("The board signs off without looking up.", "says it's sorry, and doesn't sound it").
- The KEITAI button's tooltip now glosses the word: "Keitai mail, on your flip phone".


## Header and menu
[=UWB-0026] Control
[=UWB-0041] WAYFARING STARS
[=UWB-0042] ${s.name} · Before
[UWB-0044] TITLE: Keitai mail, on your flip phone
[=UWB-0045] DIARY
[=UWB-0045b] TITLE: Her diary
[=UWB-0046] LOG
[=UWB-0046b] TITLE: Recent events and past scenes
[=UWB-0047] SAVE
[=UWB-0047b] TITLE: Save slot and export code
[=UWB-0048] OPTIONS
[=UWB-0049] MENU
[=UWB-0049b] RETURN TO TITLE
[=UWB-0049c] Anything since the last autosave at the start of this turn will be lost.
[=UWB-0049d] Return

## LOG and rereading scenes
[=UWB-0066] TITLE: Reread this scene
[=UWB-0066b] Enter
[=UWB-0070] Entries marked › open the full scene. The last 40 scenes are kept.
[=UWB-0070b] Nothing has happened yet.
[=UWB-0072] Close
[=UWB-0079] ‹ Back to log
[=UWB-0079b] Close
[=UWB-0083] LOG

## SAVE
[=UWB-0091] SAVE
[=UWB-0092] Autosaving to slot ${this.app.slot} at the start of every turn and in the hub.
[=UWB-0092b]  Last save: ${new Date(meta.updated).toLocaleString()}.
[=UWB-0093] Export code. Paste it into IMPORT on the title screen, on any device:
[=UWB-0096] Copy code
[=UWB-0096b] Copied.
[=UWB-0096c] Couldn’t copy. Select the text and copy it yourself.
[=UWB-0097] Download file
[=UWB-0098] DOWNLOAD: wayfaring-${s.pathId}-${s.time.year}.wfs
[=UWB-0101] Close

## Scene player: auto, skip, lines, cards, checks, choices
[=UWB-0110] CONTINUE
[=UWB-0126] button, a, input, select, textarea
[=UWB-0128] Enter
[=UWB-0129] Enter
[=UWB-0129b] ArrowRight
[=UWB-0150] AUTO
[=UWB-0150b] TITLE: Advance automatically
[=UWB-0151] SKIP »
[=UWB-0151b] TITLE: Fast-forward to the next choice (or hold Ctrl)
[=UWB-0169] BEGIN
[=UWB-0192] SCENE
[=UWB-0196] : you said “${t}”
[=UWB-0210] div.ln.say${l.intrude ? '.intrude' : ''}
[=UWB-0218] div.ln.${l.style || 'narr'}
[=UWB-0236] div.card${c.kind ? '.' + c.kind : ''}
[=UWB-0236b] UNLOCKED
[=UWB-0240] CONTINUE
[=UWB-0247] span.${l.tone || 'info'}
[=UWB-0256] SUCCESS
[=UWB-0256b] FAILED
[=UWB-0279] Check
[=UWB-0282] LOCKED: ${o.reason}
[=UWB-0327] Prologue
[=UWB-0329] Autosave failed: ${e.message}

## WS PROGRAM · YEAR REVIEW
⟨plays: Late December of each Program year.⟩
[=UWB-0376] WS PROGRAM · YEAR ${m.year} REVIEW
[=UWB-0377] div.verdict.${m.pass ? 'pass' : 'fail'}
[=UWB-0377b] CONTINUE
[=UWB-0377c] EXPELLED
[=UWB-0378] REQUIREMENTS
[=UWB-0378b] span.${it.ok ? 'up' : 'down'}
[=UWB-0379] THE YEAR
[=UWB-0380] Starts
[=UWB-0381] Wins
[=UWB-0382] Graded wins
[=UWB-0383] G1 top-3
[=UWB-0385] You’ve finished the Program. What happens next is up to you.
[=UWB-0385b] The board signs off without looking up. You have another year.
[UWB-0386] The board says it’s sorry. Your seat goes to someone else. The tracks are still open to anyone who can pay the entry fee.
[=UWB-0387] CONTINUE

## END OF CAREER YEAR · retirement
⟨After the Program, each New Year from 25.⟩
[=UWB-0391] END OF CAREER YEAR ${m.year} · AGE ${s.age}
[=UWB-0392] TIME
[=UWB-0392b] ANOTHER YEAR?
[=UWB-0394] Your body has made the decision for you.
[=UWB-0394b] Racers start to decline at 25 and must retire at 30.
[=UWB-0396] KEEP RACING
[=UWB-0397] RETIRE

## Endings
[=UWB-0414] WORLD No.1
[=UWB-0415] ${m.tier} ENDING
[=UWB-0418] Endings found on this path: ${Object.keys((JSON.parse(localStorage.getItem('wfs.codex') || '{}'))[s.pathId] || {}).length} / ${m.total}
[=UWB-0420] CODEX
[=UWB-0421] TITLE SCREEN
[=UWB-0439] div.ln.say${r.x ? '.intrude' : ''}
[=UWB-0443] SUCCESS
[=UWB-0443b] FAILED

## Locked-choice flashlight
⟨The circle that grays a locked choice under the cursor and shows its lockText, labelled with your name.⟩
[=UWB-0474] YOU
[=UWB-0475] --mx
[=UWB-0475b] ${x}px
[=UWB-0475c] --my
[=UWB-0475d] ${y}px
