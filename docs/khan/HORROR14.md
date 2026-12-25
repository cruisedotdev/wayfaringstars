# Khan's horror, fourteenth pass (Dec 25, 2026)

This one wins over HORROR13.md and everything before it.

## 1. What Soup asked for

- "Increase the screen quality / the amount of pixels on the screen made by the dither."
- Buildings generate with their walls inside konbinis.
- In rooms that don't make sense, a corridor can disappear while you're in it, and you're stuck out of bounds. It was in the raceway: "I had tried to walk through a door, and it was locked. Turning around, I saw another door, and part of a corridor that went into a dead end. Curious, I went into that corridor, and it disappeared, and I was out of bounds."
- "Very well done on the liminality stuff."
- The hallway and the raceway a bit longer, so there's a better chance of getting the strange rooms. Milk's fine as it is.
- "That car alarm caught me off guard, even when I saw the model and knew it was coming." More small jumpscares that build up like that, anywhere, and never guaranteed.

## 2. What Soup picked

| | Question | Answer |
|---|---|---|
| 1 | Dots | 950 across in a full HD window (2 pixels each). It was 630. |
| 2 | Where | Everything in 3D. The tapes stay rough. |
| 3 | Length | A sixth longer: the raceway's about 370 meters, the hallway's 6 to 10 minutes, and there's one more strange room in each on most runs. |
| 4 | Raceway | The shutter, the loudspeaker, the stack of chairs. (Not the starting gate.) |
| 5 | Hallway | The piano, the locker. (Not the alarm clock, not the elevator.) |
| 6 | Milk | The dog, the vending machine, the crossing. (Not the bicycles.) |
| 7 | Anywhere else | Nothing. Her room and the ordinary days stay safe. (Not the lunch tray, the toaster, the window, the tape.) |
| 8 | How often | Up to two in a walk. Often one, sometimes two, sometimes none, and never close together. |
| 9 | There, but it doesn't go off | Yes, about half of them. |
| 10 | On the same run as the van | Yes, with a couple of minutes between them at least. |
| 11 | Something strange afterwards | Nothing. They're ordinary accidents, and the van stays the only one with something after it. |
| 12 | How loud | Different for each. The shutter, the dog and the loudspeaker are as loud as the van. The piano, the chairs, the locker and the crossing are a bit quieter. The vending machine's only a small bang. |
| 13 | The crossing | The bell starts when you're in the middle of the tracks. There's more than enough time, and then the train goes by behind you with nobody in it. |
| 14 | Repeats | The ones you haven't had come first. When you've had all of them, they can come back. |

What each of them is, as it was offered:

- **The shutter.** It's stuck halfway down, and its chain's still swinging. You duck under it. A few meters later it comes down behind you.
- **The loudspeaker.** It hangs from its cable and hums and crackles, louder the closer you get. It's quiet when you're under it. Once you're past it, it plays one second of the fanfare at full volume.
- **The stack of chairs.** Folding chairs are piled up way too high next to a wall, and one of them's slipping a little at a time. You hear it scrape. It goes over after you've gone by.
- **The piano.** The lid's held up by a thin stick, and the stick's slipping. It slams shut behind you, and the strings ring for a while.
- **The locker.** One locker in a row of them is rattling. It stops when you get close. A few steps past it the door bangs open, and it's empty except for a ball that rolls out.
- **The dog.** A bowl, and a chain that goes under a closed gate. You hear the chain drag. When you're right next to it something hits the gate, barking. You never see it.
- **The vending machine.** It buzzes and its light stutters. As you go past, a can drops into the tray with a bang.
- **The crossing.** See 13.

## 3. Where it stands (stopped partway on Dec 25, 2026)

Everything in §2 is built and can be played. It isn't finished being checked.

Built: the dots, no houses in the konbinis, nobody ends up behind a wall (`net.js`), the longer raceway and hallway, and all eight of the scares (`fright.js` says which and when, `loose.js` raceway, `slam.js` hallway, `beside.js` and the crossing in `spots.js` for milk).

Measured:

- Raceway 375 m on average (344 to 435). Hallway about 9 minutes and a quarter (6:27 to 12:48 in 150 routes, by the estimate in `route.js`). Milk 514 m, the same as before.
- The van's parked on 44 to 49% of the runs. The dog, the can and the crossing are at least 125 m from each other and 225 m from the van.
- She was walked into the walls of 357 rooms and streets, with the scares in them. She never got out of one.
- All eight have been seen going off in Firefox.
- In the bathhouse she could walk through the front wall of the big room, on both sides of the changing room. That's closed now (`annex.js`), and checked by the numbers, not by walking there.

Still to do:

1. Check every room for a hole like the bathhouse's. The first try at it tested the wrong side of the door, so its results don't mean anything, and the second one was stopped before it finished.
2. Some raceway routes took up to 1.5 seconds to lay out, with other tests running at the same time (half of them take 42 ms or less). Find out which ones and make it faster (`lateRoute` in `late.js`).
3. Look at the milk ones when they don't go off, with gentler horror and with reduced motion. Look at the piano's lid again after its last change.
4. The text versions don't have any of the new things in them.
5. Pictures of the finer dots in the raceway, the hallway and a tape (a tape has to stay 360 across), and on Low and Medium.
6. Things loading in, whole walks of all three, no WebGL, the headless story check, and whether it remembers which ones somebody's had.
7. The changelog in `screens.js`, and the credits for `assets/horror/bangs.mp3` in the README and `screens.js`. They're below.
8. Nobody's listened to the sounds yet.

The recordings in `bangs.mp3`, all from Freesound and CC0 (`https://freesound.org/s/<number>/`): 250515 "Garagedeur-Sluiten3.mp3" by abro, 587442 "Dropping sheet metal" and 587443 "Scrap metal dropping / crashing" by SamsterBirdies, 162156 "metal chain" by Mediapaja2009, 764969 "SPKRstatic_speaker static feedback_CL_SERP" by 241002, 568244 "Bad Connection Plug" by danlucaz, 411441 "Microphone Feedback" by CreationsByJacobFilms, 178202 "CrashingMetalObjects.wav" by Sclolex, 115924 "Two chairs crash.wav" by issalcake, 533483 "Folding Chair being placed and then picked up.m4a" by Elijahman, 188219 "Unfolding metal chair.wav" by SpliceSound, 478081 "Piano slam lid move chair" by kentspublicdomain, 338284 "Piano Lid Tap (Open)" by Werra, 528280 "Baldwin Upright Piano Lid Open Close" by C_Sander, 391724 "jp_circuitbox_locked01.flac" by JPolito, 763084 "Dog Chain Rattling (2)" by Theatre_Veritas, 474007 "Body Hit On Metal Fence 1" by Gammelsmurfen778, 440866 "Angry big dog barking - Close [d15].wav" by v23, 250194 "Vending machine" by Emma7073. The loudspeaker also has a second of the fanfare from `more.mp3`, and the locker has a bit of `hall.mp3`. Both of those are credited already.
