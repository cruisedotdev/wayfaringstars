# URC · js/ui/race.js · The race screen: paddock, course, field, decision, call, result

## Notes for the author
- Labels kept. The CALL window's subtitle "race commentary" is kept; the call itself is now Itsuki-san and Yuki (see ERS).
- One fix in the paddock line: "drawn in gate 3" is now "drawn position 3" (the commentators' word, CONTINUITY section 0), and "favourite" is "favorite".


## Race header and windows
⟨Window titles on the race screen. CALL is the commentary window.⟩
[=URC-0032] Dirt
[=URC-0032b] Turf
[=URC-0033] ${paddock.length} runners · ${this.game.dateShort()}
[=URC-0034] Crowd noise ${'▮'.repeat(Math.ceil(r.noise || 1))}${'▯'.repeat(Math.max(0, 4 - Math.ceil(r.noise || 1)))}
[=URC-0036] COURSE
[=URC-0036b] THE FIELD
[=URC-0036c] DECISION
[=URC-0037] YOU
[=URC-0037b] CALL
[=URC-0037c] SUB: race commentary

## The track strip and the field
[=URC-0058] START
[=URC-0058b] FINISH
[=URC-0061] ▲ leader  ◆ you   ·  ${left > 0 ? `${Math.round(left)}m to go` : 'finished'}
[=URC-0071] YOU
[=URC-0084] of ${view.runners.length}
[=URC-0085] Stamina

## THE PADDOCK
⟨Before the race: the field, your draw and the odds.⟩
[=URC-0097] THE PADDOCK
[=URC-0098] tr${p.isPlayer ? '.me' : ''}
[=URC-0100] ${p.name} (you)
[=URC-0104] They’re in the paddock for the ${this.view.race.name}.
[URC-0106] You’ve drawn position ${me.gate}, ${ordinal(me.fav)} favorite at ${me.odds}×.
[=URC-0109] Runner
[=URC-0109b] Style
[=URC-0109c] Odds
[=URC-0109d] Fav
[=URC-0112] TO THE GATE

## Decisions and the run
[=URC-0126] button.btn${o.reckless ? '.reckless' : ''}
[=URC-0129] LOCKED: ${o.reason}
[=URC-0145] Running…  (click to speed up)
[=URC-0159] NOISE

## RESULT
[=URC-0172] RESULT
[=URC-0173] tr${r.isPlayer ? '.me' : ''}
[=URC-0181] WINNER
[=URC-0181b] of ${result.order.length} · ${lengthsShort(me.behindM)} lengths back
[=URC-0183] GAP: 4px 6px
[=URC-0184] span.tag${l.tone === 'up' ? '.good' : l.tone === 'down' ? '.bad' : ''}
[=URC-0185] CONTINUE
