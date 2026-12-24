# The horror, second pass

Soup's edits of Dec 23 2026, and the answers given to five rounds of questions. Settled: don't re-ask.
Where this and `PLAN.md` disagree (8, 57 and the ten nights), this one wins.
**There was a third pass: `HORROR3.md` wins over this file.** It has fifteen nights, one black rectangle for each person, two real downloads, and nothing in the menus after Psychosis. §3 here still holds.

## 1. Asked for
- The drone sounded like waves.
- Real 3D places. Most people play on a computer.
- UI sounds that change and switch on and off.
- Much more about the person playing.
- More of everything: more built-up horror, more things that seem off, more features.
- Glitches that look like the game broke. The window scare looks like the graphics card failing.
- More sound effects.
- Tapes with an analogue voice. No clicking past: the game sets the pace.
- A bad ending that follows the player into menus and new games.

## 2. Decided
| # | Subject | Decision |
|---|---|---|
| 1 | Drone | B, mains hum, no noise in it. Variations of that one only. Can be cut dead. |
| 2 | Tape voice | A, the calm woman, recorded ahead (Piper `ljspeech`, public domain data). When tapes go wrong, effects distort her. Captions always. |
| 3 | 3D look | Black and white dots everywhere, inside the tapes too. Real fog. Far more detail than the demo had. |
| 4 | Window scare | "It gets out": smears, shatters, spreads to the whole page, then black. Her modelled body is gone. Flat, unlit black blocks stand in the room where her face and limbs should be. The scream is more violent, scratchy and glitchy. |
| 5 | Player info | Machine, place and time, how they play, their other saves. Only what can be guaranteed. The time zone's city is never claimed as home. Read locally, never sent. |
| 6 | Outside the page | A photo that downloads, the browser tab, fullscreen, copy and paste, `.txt` files. No `.bat`: browsers and antivirus flag them. |
| 7 | Camera | The browser asks. Whatever the answer, the game never shows a picture, and the camera is off again at once. No location, no microphone, no notifications. Refusing costs nothing. |
| 8 | Files | About five, telling a story, in order. They give away what Eejee is before the game does. |
| 9 | Fake bugs | All the way: broken text, wrong names, frozen buttons, the SOMETHING BROKE screen, a fake restart, and once a save list where Khan's slots look empty for a few seconds. |
| 10 | Top bar | Can refuse once: the first press sometimes does something wrong. The second always works. |
| 11 | After Psychosis | Only Psychosis follows the player. Small things in any career and menu. No stats, choices or endings change. It fades over three careers. Clairvoyance ends it at once. |
| 12 | Length | Fourteen nights. |
| 13 | 3D places | The village, inside the tapes, your own room on the door night. The empty academy stays text. |
| 14 | Followed | Something is there, and it can catch you. You wake up in bed, and it costs one answer on the door night. |
| 15 | New nights | Somebody else's career. A race with nobody in it. The letter. The night that plays itself, from the player's own mouse recorded on the PRAY night. |
| 16 | Tape pace | Leaving pauses it. It rewinds a little and she says so. Never skippable. Different the second time. |
| 17 | Tape quiz | About twelve seconds, then she answers for you, pleased, and it counts. |
| 18 | Before it | A slow leak from Heresy 40: about twenty-five small wrong things, rare at first and common by 85, never explained. |
| 19 | Buttons | Knocks, and now and then something knocks back. Hover on a button too long and it clicks for you. Stretches of normal sound and of silence between. |
| 20 | Warning | Flashing lights and loud noise, plainly. Otherwise vague: "This career doesn't always stay inside the game. Gentler horror, in OPTIONS, keeps it there." |
| 21 | Gentler horror | Same story, no attacks. Off: scare, flashing, loud sounds, fake crashes, camera, files, other saves, being caught, the haunting. Timers three times longer. |

## 3. Limits that hold whatever the scene
- No real save, setting or file is ever changed. Other saves are read, never written.
- Nothing is sent anywhere. No network request comes from any of this.
- Nothing tells the player to close the tab, restart the computer or install anything.
- Nothing flashes more than three times a second.
- Self-clicking buttons never include the top bar, or anything that deletes or overwrites a save.
- The mouse recording holds positions and presses inside the PRAY night only. It lives in that career's save.
- Sound is never the only carrier. Tapes have captions.
- No WebGL: every 3D place has a text and picture version, and nothing is lost by it.

## 4. The fourteen nights
| Night | Title | What it is | New in it |
|---|---|---|---|
| 1 | THE FIRST NIGHT | Tape 1, somebody knocks | Voice, 3D corridor, the real time, file 1 |
| 2 | THE SECOND NIGHT | Tape 2, two mails | Weekday, how long you took to answer, the tab |
| 3 | THE THIRD NIGHT | Tape 3 and its correction, a visit | The voice goes wrong for the first time |
| 4 | THE FOURTH NIGHT | Somebody else's career | A save that isn't yours. She made the tapes |
| 5 | THE FIFTH NIGHT | The empty academy | Knocks for clicks |
| 6 | THE SIXTH NIGHT | A race with nobody in it | |
| 7 | THE SEVENTH NIGHT | EATEN, SLEPT, COAT | The camera, at the mirror |
| 8 | THE EIGHTH NIGHT | Tape 4, then the letter | The player's computer. File 2 |
| 9 | THE NINTH NIGHT | PRAY | Mouse recorded, crash, restart, false title, empty slots |
| 10 | THE TENTH NIGHT | It plays itself | The recording, played back |
| 11 | IN 3 DAYS | One thing, the pump | 3D village |
| 12 | IN 2 DAYS | Two things, the house | Small footsteps. File 3 |
| 13 | TOMORROW | Three things, the church | The man with the lamp. File 4. The window |
| 14 | TODAY | The door | 3D room. File 5 |

**The woman on the tapes** had Room 214 before Khan. She heard them too, and she recorded what she'd learned for
whoever came next. Rules One to Four are hers and they're true. The CORRECTION isn't her: it's them, using her voice.
She has no name in the game, because she never typed one in. Khan got the room when she was gone.

**What follows you** on night 12 is a child. On night 13 it's a man with a lamp, looking for who's left.
Black, unlit blocks for both, and for her mother. Only the man can catch you, and it costs one answer, once.

## 5. How it's built
| File | Holds |
|---|---|
| `js/ui/khan/snd.js`, `drone.js` | Every sound. `snd.play(name, { v, pan, rate, at, far })` |
| `js/ui/khan/gl.js` | WebGL: meshes, dots, fog, lamp, snow, black blocks, smear, shatter, tear |
| `js/ui/khan/places.js` | What the 3D places are made of |
| `js/ui/khan/walk.js` | `walkWidget`, `windowWidget`, `roomWidget`, `reel(canvas, spec)`, `supported3d()` |
| `js/ui/khan/tape.js` | The tape player: voice, captions, pace, timed questions |
| `js/ui/khan/nights.js` | Letter, empty race, the other career, the replay, false title |
| `js/ui/khan/knows.js` | What's known about the player. Read only |
| `js/ui/khan/outside.js` | Files, camera, tab, fullscreen, clipboard |
| `js/ui/khan/wrong.js` | Buttons, top bar, fake crash and restart, broken text |
| `js/ui/khan/leak.js` | Small wrong things from Heresy 40 |
| `js/ui/khan/haunt.js` | What Psychosis leaves behind, for three careers |

## 6. Numbers
- Questions at the door: 2, +1 for each person read right (up to 3), +1 for writing back, +1 for five tape questions right, −1 if he caught you. At least 1.
- Nights 1 to 10 are spread over the time that's left. Nights 11 to 14 are Late December 2005.
- A save from when there were ten nights goes on at the matching night (`horror_mech.js` `OLD_NIGHTS`).
- Tapes: twelve seconds for a question (36 in Gentler horror). Each tape is one to two minutes.
- The man with the lamp: slower while you look at him. After he's caught you twice he's gone.
- Its own localStorage keys: `wfs.tapes` (which career first saw each tape), `wfs.played`, `wfs.haunt`. sessionStorage: `wfs.visit`, `wfs.leaks`, `wfs.haunted`. No save or setting is touched by any of them.

## 7. Testing it
- `tools/saves/khan/28-horror-night-01` to `-14`, one for each night. `29`, `30` and `31` are three versions of the last one.
- The page with `?test` turns the haunting off.
