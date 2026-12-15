# ULF · js/ui/life.js · Evening panel, keitai, diary, month-end recap, entries, money and shop

## Notes for the author
- Kept nearly everything. The evening hints are already in Lüft's head and short ("You don't have to.", "Someone might notice.").
- KEITAI gets its gloss in the panel's subtitle ("on your flip phone"), since the word is never explained anywhere else on the UI (study 5.3).

### Fix pass
- The three drink-place hints now say the trade instead of a wry line: the room is private unless someone shares it, the machine is cheap but out in the open, and the bar helps most and hardly anyone you know goes there. Check the room line: "Nobody sees" was wrong, since Khan is the one most likely to notice in Room 214.

### Round three
- The Make a move tooltips now say the rule: it needs at least ♥ Thorn in your side, it only works once you're far enough along (too early, it fails), and a failed try locks it for 6 turns.
- “No gifts on hand (see SHOP)” pointed at a button that doesn't exist; the shop is under Money.
- Two mood lines are now status lines: the evening's shaking-hands warning is “You're in withdrawal.”, and the DRINK header at Dependent says “Someone might notice.” like the other one (was “You don't have to.”).


## EVENING panel
⟨Header meters, the withdrawal line, invitations, then the options.⟩
[=ULF-0024] EVENING
[=ULF-0027] Energy
[=ULF-0028] Stress
[ULF-0030] You’re in withdrawal.
[=ULF-0034] ASKED FOR YOU
[=ULF-0036] Go
[=ULF-0037] SUB: turning them down has a cost
[ULF-0066] Someone asked for you tonight. Doing anything else means saying no.
[=ULF-0066b] One more thing before the day is over.
[=ULF-0071] TONIGHT

## SEE SOMEONE / A DATE / Make a move
[=ULF-0085] Bring nothing
[=ULF-0085b] Bring: ${g.name}${g.n > 1 ? ` (${g.n})` : ''}
[=ULF-0088] SEE SOMEONE
[ULF-0088b] No gifts on hand (buy them under Money)
[=ULF-0096] Not yet
[=ULF-0096b] Make a move
[ULF-0096c] Locked for 6 turns after a failed move.
[ULF-0096d] Needs at least ♥ Thorn in your side.
[ULF-0096e] Try for the next romance stage. If it’s too early, it fails and locks for 6 turns.
[=ULF-0104] A DATE
[=ULF-0104b] with ${game.name(o.target)}
[=ULF-0106]  · loud

## DRINK
⟨Hints under each place.⟩
[=ULF-0114] DRINK
[ULF-0114b] Someone might notice.
[=ULF-0114c] Someone might notice.
[ULF-0117] ROOM: Private, unless someone shares your room.
[ULF-0117b] MACHINE: Quick and cheap, but out in the open.
[ULF-0117c] BAR: Helps the most. Hardly anyone you know goes there.

## INTRODUCE
[=ULF-0122] INTRODUCE
[=ULF-0122b] Charisma check

## KEITAI · mail
[=ULF-0143] NEW
[=ULF-0145] No mail.
[=ULF-0147] KEITAI
[ULF-0147b] ${inbox.length} message${inbox.length === 1 ? '' : 's'} on your flip phone · the last 60 are kept
[=ULF-0147c] Close

## DIARY
[=ULF-0166] DIARY
[=ULF-0167] In the back of the training notebook. Nobody else reads it.
[=ULF-0167b] The pages are empty.
[=ULF-0168] div.dentry${e.tone ? '.' + e.tone : ''}
[=ULF-0169] Close

## MONTH END · recap
[=ULF-0177] RACES
[=ULF-0178] TRAINING
[=ULF-0181] Money
[=ULF-0182] Debt
[=ULF-0183] CONDITION
[=ULF-0184] PEOPLE
[=ULF-0185] MEANWHILE
[=ULF-0186] NOTES
[=ULF-0188] MONTH END
[=ULF-0191] Next month

## ENTRIES
[=ULF-0197] No G1s or G2s in the next six months.
[=ULF-0199] ENTRIES
[=ULF-0199b] G1 closes 2 months out, G2 1 month. Doesn’t use the turn.
[ULF-0200] Being entered raises stress in the last turns before the race, most on race day. Not running costs standing. After the deadline, entry costs a fee.
[=ULF-0203] ENTERED
[=ULF-0203b] closed: late entry only
[=ULF-0205] Withdraw
[=ULF-0205b] WITHDRAW
[=ULF-0205c] Entries have closed. Pulling out of the ${r.name} now will cost you standing.
[=ULF-0205d] Withdraw
[=ULF-0206] Enter

## MONEY / shop
[=ULF-0221]  · owned
[=ULF-0221b]  · have ${r.have}
[=ULF-0226] MONEY
[=ULF-0226b] ${fmtMoney(s.m.money)} on hand${shop.debt ? ` · debt ${fmtMoney(shop.debt)}` : ''}
[=ULF-0227] MARGIN: 0 0 8px
[=ULF-0227b] You owe ${fmtMoney(shop.debt)}. 5% interest a month.
[=ULF-0227c] Pay ${fmtMoney(repayAmt)}
[=ULF-0228] FOR YOU
[=ULF-0230] GIFTS (give them in Socialize or the evening)
[=ULF-0232] SEND MONEY TO ${String(shop.sendHomeTo || 'home').toUpperCase()}

## Morning and mail tabs
[=ULF-0244] THIS MORNING
[=ULF-0245] Morning
[=ULF-0260] MAIL (${n})
[=ULF-0260b] MAIL
