# The horror, fourth pass

Soup's edits of Dec 24 2026, and the answers given to two rounds of questions. Settled: don't re-ask.
Where this and `HORROR3.md` disagree, this one wins. **There was a fifth pass after it, `HORROR5.md`, and that one wins
over this** (the tape's screen, the scares, the last night's door, Clairvoyance). Everything in `HORROR2.md` §3 (the limits) still holds.

## 1. Asked for
- The moan gone completely. (It was the made-up `creak`: about the pitch of a voice, ringing like a vowel.)
- Nothing in the room moves by itself. It's only different from one day to the next, as if Khan had moved it.
- Clearer that the videotape has to be picked up.
- The pump sounds like a real crank.
- At the house it's the player who's forced in.
- The turn-around scare was nearly impossible to set off. (It turned with the player.)
- At the burned church you couldn't tell what to take a picture of.
- No lettering inside the 3D places.
- Better models, the boots first.
- Tapes: only the bar that rolled up and down had to go. Thin scanlines are fine. It should bulge like a tube and glow.
- No red on the tapes. The bad part stays blue and something else is wrong with it.
- A reason for the tapes, and for the girl who made them.
- A last few new ideas.

## 2. Decided
| # | Subject | Decision |
|---|---|---|
| 1 | Moan | The sound is deleted, everywhere. Doors and beds get no replacement that could be heard as a voice. |
| 2 | The race | Night 6 is run in first person on a track at night, with feet behind you. She's closer every time you look back. |
| 3 | Payphone | On the corridor night it rings, and you can pick it up. It's Mörön, and you're already on the other line. |
| 4 | The day you're not there | A fourth normal day. Your friends are talking to a black rectangle in your seat, and they call it Khan. |
| 5 | Second loud scare | In the race: you look back once too often, the track's empty, and she's in front of you when you face forward. |
| 6 | Not picked | Eyes shut, the A/V room on its own television, the hand behind the radiator, the black screen, long blinks. |
| 7 | Tape girl | Video letters. She and her mom mailed them to each other, and that's how they learned her mom's voice. Nobody believed her. She taped the rules over the letters, and made them look like the Academy's own safety tape, because people do what that says. |
| 8 | The CORRECTION | Still blue. The voice reads her own true rule, and the words on the screen say the false one. Nothing points it out. With the sound off, what the voice says is written small at the bottom. |
| 9 | The house | After the picture your legs walk to the door by themselves. Pulling back slows it down and never stops it. The door shuts behind you. |
| 10 | The church | It's whole when you get there, as if nothing had happened to it. Only the picture shows what did. |

## 3. Where it is
- `js/ui/khan/run.js`: the race (`LOOKS` in `nights.js` is how many looks it takes; `raceWidget` is the text version).
- `js/ui/khan/models.js`: boots, shoes, gloves, beds, coat, bag, payphone, clocks.
- `js/ui/khan/rooms.js`: the tape's outline and hints, the payphone (`CALL`), the canteen (`seatWidget`).
- `js/ui/khan/walk.js`: `HER` has the turn-around's times. She's placed once behind you and waits there. She's only placed again if she's out of sight, you've stopped turning, and you've walked away from her.
- `js/ui/khan/tape.js` and `.tape-tube` in `css/style.css`: the bulge and the glow. Safari leaves the words flat and bends only the pictures.
- `days.js` `khan.hor.d4`: the Wednesday, before night 12.
- Voice lines: `tools/tape-voice.py`. `heard` in `tapes.js` is what's said where the writing says something else.
- Nothing here has been judged by ear, and it's only been run in Firefox.
