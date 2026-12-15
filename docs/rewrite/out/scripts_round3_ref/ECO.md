# ECO · js/engine/conditions.js · Lock reasons and condition text

## Notes for the author
- All kept. These are the short reasons shown on locked choices and buttons ("Bond: Khan 40+", "Moved away"), plus one developer error ("Unknown condition key").


## Developer error
[=ECO-0132] Unknown condition key "${key}"

## describeCond · lock reasons on choices
⟨Shown on a locked choice when it has no lockText.⟩
[=ECO-0208] Bond: ${game.name(val)} ${opText(cond)}
[=ECO-0209] Rivalry: ${game.name(val)} ${opText(cond)}
[=ECO-0210] Know ${game.name(val)}
[=ECO-0211] Together with ${game.name(val)}
[=ECO-0213] Own: ${game.content.items?.[val]?.name ?? val}
[=ECO-0214] Carry: ${game.content.items?.[val]?.name ?? val}
[=ECO-0215] Trait: ${game.content.traits[val]?.name ?? val}
[=ECO-0216] Not: ${game.content.traits[val]?.name ?? val}
[=ECO-0217] Money ${opText(val)}
[=ECO-0218] ${val} wins ${opText(cond)}
[=ECO-0219] ${val} rank ${opText(cond)}
[=ECO-0220] Injured
[=ECO-0220b] Not injured

## presence · why someone isn't around
[=ECO-0253] REASON: Moved away
[=ECO-0258] Far away
[=ECO-0261] JP
[=ECO-0261b] REASON: Abroad
