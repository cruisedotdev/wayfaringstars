# EEV · js/engine/evening.js · The evening: options, drinking, calling home, introductions

## Notes for the author
- Option labels and descriptions are kept nearly as they are; they're already short and in Lüft's head ("Takes the edge off. Leaves one in the morning.").
- The machine option now says what it sells: "A can of beer from the machine behind Dormitory B" (study 5.2: say what she drinks).
- "Any more" is "anymore", and the deaf lock reason says she writes letters.
- The failed introduction is back to the original line (fix pass: one short sentence of what happened).

### Fix pass
- The failed introduction is back to the original single line: "It goes badly. You spend the evening refereeing."
- "Go looking for trouble" still ends "You don't much care what." It's in a section you edited, so I left it for you.

### Round three
- A date, the withdrawal version of Drink and Go looking for trouble now say what they do. Trouble's "You don't much care what." is gone.


## eveningModel · evening options
⟨The evening menu after every day action. Lock reasons first.⟩
[=EEV-0051] Moved away
[=EEV-0051b] Unavailable
[=EEV-0063] LABEL: See someone
[EEV-0063b] DESC: Bring a gift, socialize, or romance.
[=EEV-0063c] REASON: No one to see
[=EEV-0066] LABEL: A date
[EEV-0066b] DESC: Take ${partner.name} out. Raises bond and lowers stress, if she likes the place.
[=EEV-0072] LABEL: Drink
[EEV-0073] Ends withdrawal. Takes the edge off.
[EEV-0073b] Takes the edge off.
[EEV-0075] LABEL: A can of beer from the machine behind Dormitory B
[=EEV-0076] LABEL: Alone in your room
[=EEV-0077] LABEL: The bar with no name
[=EEV-0082] Call home
[EEV-0083] Deaf. You write letters instead.
[=EEV-0085] LABEL: Go looking for trouble
[EEV-0085b] DESC: Lowers stress. Risks injury, standing and money.
[=EEV-0086] LABEL: Sleep early
[EEV-0086b] DESC: Extra energy & stress reduction.
[=EEV-0088] LABEL: Introduce two people
[EEV-0088b] DESC: Get two of them talking.
[=EEV-0088c] REASON: Charisma E (200)
[CUT EEV-0082b] Hear a voice from home.

## Evening scenes and log lines
⟨Titles and log lines for visits, gifts, dates and invitations turned down.⟩
[=EEV-0121] You spend the evening with ${game.name(id)}.
[=EEV-0133] You let ${declined.map((iv) => game.name(iv.from)).join(' and ')} down tonight.${lines.length ? ' ' + lines.map((l) => l.text).join(' · ') : ''}
[=EEV-0164] ${game.content.cast[id]?.short || game.name(id).toUpperCase()} · TONIGHT
[=EEV-0189] EVENING · ${game.content.cast[id]?.short || game.name(id).toUpperCase()}
[=EEV-0214] A GIFT · ${it.name.toUpperCase()}
[=EEV-0255] A DATE · ${place.name.toUpperCase()}
[=EEV-0255b] You take ${game.name(id)} to ${place.name}.
[=EEV-0257] A date with ${game.name(id)}: ${place.name}. (${stageName(b.rstage)})

## DRINK · where she drinks
⟨Titles for the drinking vignette. The "corner" and "LIGHTS OFF" versions are for when she lives off campus after the Program.⟩
[=EEV-0261] TITLE: THE MACHINE BEHIND DORM B
[=EEV-0262] TITLE: ROOM 214, LIGHTS OFF
[=EEV-0263] TITLE: A BAR WITH NO NAME
[EEV-0275] LABEL: A can of beer from the machine on the corner
[=EEV-0275b] TITLE: THE MACHINE ON THE CORNER
[=EEV-0276] TITLE: LIGHTS OFF

## Calling home, going out, sleeping early
[=EEV-0314] CALLING HOME
[=EEV-0322] OUT
[=EEV-0332] LIGHTS OUT

## INTRODUCTIONS
⟨plays: "Introduce two people" (Charisma 200+), when no intro scene fires. A Charisma check decides it.⟩
[=EEV-0344] TITLE: INTRODUCTIONS
[=EEV-0345] LABEL: Charisma
[=EEV-0352] TITLE: INTRODUCTIONS
[=EEV-0353] TEXT: You sit ${game.name(a)} and ${game.name(b)} down at the same table.
[=EEV-0354] LABEL: Charisma
[=EEV-0355] By the end of the evening they’re talking to each other more than to you.
[=EEV-0355b] It goes badly. You spend the evening refereeing.
