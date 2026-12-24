# The horror, fifth pass

Soup's edits of Dec 24 2026, given with "no questions this pass". So section 2 is Claude's own calls, made alone:
change any of them freely. Where this and `HORROR4.md` disagree, this one wins. `HORROR2.md` §3 (the limits) holds.
**There was a sixth pass after it, `HORROR6.md`, and that one wins over this** (the cable, the screams, how the last
night's door works).

## 1. Asked for
- The tapes are only the bulged screen: bigger, no border, no glow.
- Nobody asleep under the covers.
- The scare on the track hangs the game first, and then the game glitches out at once.
- The scream was artificial, and so was most of the scare. No parts of the screen moving left and right. It should
  look like an HDMI cable that's half plugged in: the monitor gets half the data and scrambles it.
- In the picture of the church, the figure was cut by the window.
- Clairvoyance has to hit harder.
- The boots under the door don't move. One visitor at a time. Sending away the real one, or sending away the third
  and waiting for a new pair, is the bad ending. Opening it to the wrong one: the door opens on black, and the black
  slowly takes the entire screen. It's the goddesses eating her.

## 2. Decided
| # | Subject | Decision |
|---|---|---|
| 1 | The tape's own writing | PLAY, the tape's number and the counter are on the glass now, and they bend with it. |
| 2 | Night 3's other bed | Made, and nothing's said about it. |
| 3 | The cable | One effect for everything that breaks (`cable.js`). Part of the screen gets the new picture and the rest is stuck on the old one. Rows hold their last dot to the edge, blocks land in the wrong place, and there are dots in colors the game never uses. Nothing on the page moves. Three changes a second at most. |
| 4 | The scream | Two recordings of real women (CC0). When the signal drops, the sound drops with it. While the game's hung you hear one twentieth of a second of it, over and over, which is what a real crash sounds like. |
| 5 | Which is louder | The church, still. The race's hang is half as long (1.5 seconds against 3) and its scream gets cut off. |
| 6 | Older glitches | The smeared page (nights 10 and 11) and the man with the lamp use the cable too. |
| 7 | The church window | She's in the opening with fire on both sides of her and over her, and nothing crosses her. The lamp's gone from the wall when she's holding it. |
| 8 | Questions | They're for whoever's at the door now, and you've got two more of them than before (three to seven), for all three. |
| 8b | Who's out there | Three of them. With somebody real there used to be four in the list, and only the first three were ever shown, so in about three runs in ten the real one never came to the door and Clairvoyance couldn't be reached. Now it's her, a copy of her, and one more. |
| 9 | Telling them apart | The answers, as before. And somebody real has feet: you hear her come up the corridor, and you hear her go. The others are just there. It's written as well as heard. |
| 10 | Sending the real one away | The game doesn't tell you. She goes, and the next one comes, and nothing after that can end well except keeping it shut. The ending tells you who it was. |
| 11 | After the third | Nobody comes for a while. Then it's a pair of boots, and they're yours, and they aren't by the door in your room any more. The door opens by itself. |
| 12 | Keeping it shut | Still Offerance, and so is running out of time. Putting your hand under the door is still Psychosis. |
| 13 | The black | It comes out of the doorway and it doesn't stop at the edge of the picture. It takes the game's own window too, and the lines after it are written on it. The page comes back at the start of the ending. |
| 14 | The right one | The door opens on white. |
| 15 | Clairvoyance | More scenes, less summing up. It starts in the dark and gets light. Whoever came to the door is asleep in the chair by the hospital bed, and asks her if she's hurt, which is what her mother asked her, and Khan tells somebody all of it. (If she never turned around in the church, she tells it without that question.) In the spring she answers the things that Eejee used to say, and says sorry for being late to church. The cart in the corridor and the eggs are recordings. |
| 16 | What Eejee means | It's Mongolian for Mom. The game had never said so. The doctor asks, and Emee knew all along. |
| 17 | An old question | In the prologue Emee asks if her daughter said anything, and nothing ever came of the answer. It does now. |

## 3. Gentler, calmer, no 3D
- Gentler horror: no hang, no scream, no cable. The black still comes, in five seconds.
- Less motion: the pictures don't break up. She's there, and then it's black.
- Without 3D: the hang, the cable and the black all work over the drawings.

## 4. Where it is
- `js/ui/khan/cable.js`: the half-plugged cable, for every scare and glitch. `js/ui/khan/dark.js`: the black, and giving the page back.
- `js/ui/khan/walk.js` (church, `hang`), `run.js` (race), `rooms.js` (the door), `places.js` (window, door leaf, feet), `tape.js`, `picture.js`, `snd.js`.
- `js/ui/khan/horror.js`: `doorText` (the door without 3D), `dawn`, `dark`. `nights.js`: the race without 3D.
- `js/content/paths/agnes_khan/horror/act3.js` (night 15 and its four ends), `horror_mech.js` (`asks`), `endings.js` (Clairvoyance, `CHAIR`).
- Test saves: 28-06 (race), 28-14 (church), 28-15, 29, 30 and 31 (the door).
