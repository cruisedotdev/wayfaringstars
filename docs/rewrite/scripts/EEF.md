# EEF · js/engine/effects.js · Effect chips and log lines

## Notes for the author
- All kept. These are the small chips after a scene ("Mood ↑", "Khan noticed", "The day is gone") and log lines. "Unknown meter" is a developer error.

### Round three
- Two chips now say what they do: a lingering effect reads “…: stress for 3 turns” (it adds stress every turn until it runs out), and “The day is gone” is “No day action this turn” (the hub is skipped; the evening still happens).


## Effect chips
[=EEF-0045] ${statById[k].name} at its ceiling
[=EEF-0052] Ceilings ${signed(entries[0][1])} (all)
[=EEF-0053] ${statById[k].name} ceiling ${signed(v)}
[=EEF-0058] Unknown meter "${k}"
[=EEF-0077] Mood ${eff.mood > 0 ? '↑' : '↓'}
[=EEF-0084] Met ${g.name(id)}
[=EEF-0124] ${g.content.cast[id]?.short || g.name(id)} noticed
[=EEF-0143] Something on your mind
[EEF-0144] ${l.label || 'It stays with you'}: stress for ${l.turns ?? 3} turns
[=EEF-0153] Next race: ${eff.raceMod.label}
[=EEF-0162] Got: ${g.content.items?.[id]?.name ?? id}
[=EEF-0170] Lost trait: ${g.content.traits[t]?.name ?? t}
[=EEF-0173] Trait: ${g.content.traits[t]?.name ?? t}
[=EEF-0176] Aptitude ${k}: ${v}
[=EEF-0177] Running style: ${g.content.styles[eff.style].name}
[EEF-0178] No day action this turn
[=EEF-0182] Injury: ${eff.injury.name} (${eff.injury.turns} turns)
[=EEF-0184] Injury healed
