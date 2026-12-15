# EEC · js/engine/economy.js · Stipend, rent, debt, shop and sending money home

## Notes for the author
- All kept. Money chips and log lines; they need to be read at a glance.


## Turn-start money
[=EEC-0021] stipend +${fmtMoney(st)}
[=EEC-0023] rent −${fmtMoney(rent)}
[=EEC-0027] interest on your debt +${fmtMoney(interest)}
[EEC-0039] Short ${fmtMoney(short)}.
[=EEC-0040] You’re short ${fmtMoney(short)}. It goes on the books at ${Math.round(game.content.config.debt.interest * 100)}% a month.
[=EEC-0049] Paid ${fmtMoney(pay)} off your debt.

## The shop
⟨"Something new" marks a new item; the rest are effect chips and log lines.⟩
[=EEC-0062] newest-${s.seed}-${s.time.year}-${Math.floor(s.time.turn / 2)}
[=EEC-0071] Something new
[=EEC-0102] Got: ${it.name}
[=EEC-0106] TEXT: Energy +25
[=EEC-0107] TEXT: Injury healed
[=EEC-0110] Bought: ${it.name} (${fmtMoney(it.price)}).
[=EEC-0125] TEXT: Standing +${o.standing}
[=EEC-0129] TEXT: Stress ${st}

## Sending money home
[=EEC-0132] Sent ${fmtMoney(o.amount)} to ${game.path.sendHome.to}.
