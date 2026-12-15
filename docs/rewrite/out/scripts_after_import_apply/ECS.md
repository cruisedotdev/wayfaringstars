# ECS · js/engine/castsim.js · The living cast: invites and recap notes

## Notes for the author
- All kept. "player?" and "crisis_…" are internal ids. The invitation fallback and the two recap notes are plain and clear.


## Internal ids and the fallback invitation
⟨The invite line plays only if a path gives no invite text of its own.⟩
[=ECS-0126] player?
[=ECS-0130] ${game.name(id)} wants to see you tonight.
[=ECS-0175] crisis_${cr.id}

## castRaceResults · recap notes
⟨Month-end recap, when a cast member wins, or finishes sixth or worse in a G1.⟩
[=ECS-0201] ${short(game, r.id)} won the ${r.race}.
[=ECS-0202] ${short(game, r.id)} finished ${r.place}th in the ${r.race}.
