# The horror, eighth pass

Soup's ten edits of Dec 24 2026, after playing the seventh pass. No questions this time: what Soup asked for is §1, and
what Claude decided along the way is §2. Where this and the earlier passes disagree, this one wins. `HORROR2.md` §3 (the
limits) holds.

**There was a ninth pass after it, `HORROR9.md`, and that one wins over this.**

## 1. Asked for
| # | Asked | What was done |
|---|---|---|
| 1 | The bowl should sound like liquid | A recording of something being poured into a bowl (`pour`, `house.mp3`). The milk comes up for as long as the sound lasts. |
| 2 | Sounds in the story stop after two or three lines, or at the next scene | `ui/khan/cue.js`. Every sound that the story plays fades on the third line after it, at the next scene, or as soon as a widget opens. Room tone (`hum`) isn't one of those and stays. |
| 3 | The left turn has to be seamless, and go back to normal when she's out of it | `bend.js`, rewritten. The track's one curve that gets tighter with every meter she runs, so there's no moment when a smaller one's put in. Once she's out and none of it is in view, it's the ordinary bend again. |
| 4 | Too big: nothing in view with the door open behind you, and real door sounds | The doors were being scaled twice and there was no wall around the smaller one. Fixed. Every door in the horror now has a real handle and a real hinge, lower and slower the bigger the door. |
| 5 | The corridor night as long as possible, and faster | 11 pieces on the way before, 36 now (`doors.js`, and ten new kinds in `odd.js`). Running the whole way without stopping takes a little over three minutes. Pieces are built ahead of time and reused, walls that are out of sight aren't drawn. |
| 6 | Khan's breathing | A woman's, slow and calm, and a good deal quieter. It only comes up a little while she's whispering. |
| 7 | Real footsteps on tiles and in corridors | `floor`, `tile` and `bare`, twelve, nine and eleven different steps, picked by what she's standing on and what she's got on each foot. |
| 8 | The canteen couldn't be won, and it was dull | Rewritten (`lunch.js`). Follow her. She stays a little way in front and waits for you, the lamps come on over her, and the way out is where she goes. It's five different places on the way. |
| 9 | Fewer subtitles | One line on the screen at a time, never two. The corridor went from 40 to 18, the canteen has 5, and in the rooms and the village a hint only comes after about 26 seconds of getting nowhere. Lines that said what you can already hear or see are gone. |
| 10 | Remove the man on the last night in the village | Gone, with his lamp, and everything that he did: being caught, starting again, the question it cost on the last night. |
| 11 | Going into the house should be smooth and human | Her legs start slowly, push with every step and turn her a little at a time. At the step she holds on to the frame, her foot goes over the sill and comes down too hard, there are two more steps before she's got her balance, and she's turning around when the door swings shut. |

## 2. Claude's own calls
Nobody's approved these one by one. Change any of them freely.

| # | Subject | Decision |
|---|---|---|
| 1 | How the canteen's won | The seventh pass had the hot food as the clue and the other Khan going the wrong way. Nobody could tell. It's the other way around now: she always knows the way. |
| 2 | What the canteen goes through | Her own table and the tables around it, tables stacked up to the ceiling with one way through, one long table with everybody's lunch on it that goes from hot to furry while she walks level with you on the other side, the canteen upside down on the ceiling with the lamps on the floor, tables that come up to your ankles, and a line of people for the hatch. |
| 3 | If you stop in the canteen | She stops as well. After a while Khan whispers that she's waiting, and then there's the radio, from where she is. |
| 4 | New pieces in the corridor | Five rooms inside one another, a washroom, a corridor that gets too low, a door that keeps moving away until you look at the floor, stairs that go down too far, a corridor with its doors on the ceiling, five left turns that get shorter, a room full of chairs that face you, a corridor with another one next to it, washing on lines, a corridor that turns all the way over, an empty swimming pool, one lamp that follows you, and a hall with no other side. |
| 5 | The phone call | Twelve lines down to seven. |
| 6 | The corridor's lines | Khan still says that there's something wrong with her. The places say the rest. |
| 7 | The bend resets | It has to be out of sight first, so you'll never see it happen. If you look back at it the entire time it stays tight. |
| 8 | Night 14's tab | "He's looking for you" is "They want you to look". |
| 9 | The door in Too big | Its hint is still that you have to say it out loud. |
| 10 | Old saves | A save where he'd already caught you just doesn't lose the question any more. |
