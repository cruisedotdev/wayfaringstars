# The horror, sixth pass

Soup's edits of Dec 24 2026, given with "no questions this pass". So section 2 is Claude's own calls, made alone:
change any of them freely. Where this and `HORROR5.md` disagree, this one wins. `HORROR2.md` §3 (the limits) holds.
**There was a seventh pass after it, `HORROR7.md`, and that one wins over this.**

## 1. Asked for
- The color glitches looked odd as squares and solid shapes. It should be one pixel that changes color, then smears and
  spreads like a virus.
- Screams that are guttural, like a machine glitching, louder and more jarring.
- The last night: going back and forth between the desk (label maker or notebook) and the door, printing questions and
  handing them over, with whoever's outside sliding notes back. A small tutorial for the first visitor.
- Real recordings of knocking.

## 2. Decided
| # | Subject | Decision |
|---|---|---|
| 1 | The virus | One effect for everything that breaks (`virus.js`, instead of the cable). While the game's hung, one dot on her face goes wrong and slowly grows. When the scream starts it's all over the screen in a few waves, dot by dot, with smears along the rows and drips, and each wave leaves the next picture behind it. The last one leaves black. |
| 2 | Colors | Green, magenta and cyan, as before. No red. |
| 3 | Smaller glitches | The smeared page (nights 10 and 11) and the figure in the corridor use the same thing. |
| 4 | The photographs | They used to come up in square patches. Now they come up in stains with uneven edges. |
| 5 | The screams | Growls and monster voices cut together with corrupted data and a broken Furby. No woman screaming any more. They start at full force, and they're a good deal louder than the old ones. While the game's hung there's a low growl under corrupted data, which gets louder and then stops dead just before the scream. |
| 6 | Nobody talks | On the last night everything is written, both ways. You hear knocking, paper, a pen, and somebody real walking. |
| 7 | The round trip | Pick up her note at the door. Print one label at the desk, or write one page if the label maker's been given away. Push it under. Wait for the answer. One label in your hand at a time, and printing another one replaces it. |
| 8 | COME IN and GO AWAY | They're labels too, and there's always tape for those. Questions still run out (three to seven, for all three visitors). |
| 9 | What's been said | Every note is kept on the desk, in a column for each visitor. |
| 10 | Real and not real | Somebody real takes longer, because she has to read it and find her pen, and you hear her write. The others have it ready. If they've got your label maker, they answer on your own tape, and somebody real still writes by hand. |
| 11 | The tutorial | One line at the top of the screen with the next thing to do, only while the first visitor's there. It never says whether she's real. |
| 12 | Time | Six minutes instead of five, because of the walking. |
| 13 | After the third | As before (nobody, then your own boots), and one last note: "That's everybody. We're coming in now, lamb." |
| 13b | The boots | Soup asked for this after playing it: they fade in and out slowly (about three seconds), and so do her own by the door at the end. The light doesn't blink any more. Nobody knocks, and nothing says there's anybody there, until they're all the way in. |
| 14 | The rest of the endings | Unchanged. Keeping it shut is by the bed, and your hand goes under the door at the door. |

## 3. Gentler, calmer, no 3D
- Gentler horror: no hang, no scream, no virus, no clock on the last night.
- Less motion: the pictures don't break up, and the camera doesn't dip to the floor or the desk.
- Without 3D: the last night is the same, with buttons for going to the desk and to the door.

## 4. Where it is
- `js/ui/khan/virus.js`: the glitch. `js/ui/khan/door.js`: the last night (`visits` is who's there and where every note is, and both versions are drawn from it).
- `js/ui/khan/snd.js`: `scream`, `stuck`, `knock`, and the door's sounds. `assets/horror/scream.mp3`, `assets/horror/door.mp3` (both CC0, credits in `README.md`).
- `js/ui/khan/places.js`: `desk` (where the label maker is), `sheet` (paper on the floor). `picture.js`: the stains.
- `js/content/paths/agnes_khan/horror/act3.js` (night 15), `voices.js` (what everybody answers).
- The handwriting is Reenie Beanie (`assets/fonts/`, SIL Open Font License).
- Test saves: 28-06 (race), 28-14 (church), 28-15, 29, 30 and 31 (the door).
