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

## 3. Calls Claude made on its own

Any of these can be changed.

- **Which one's where.** The shutter always gets its own tunnel. The loudspeaker's in a tunnel, the ticket hall, the way past the kitchen or the oval. The chairs are only in tunnels, because they didn't fit anywhere else. Neither of the hallway's is ever in a room where something's wrong.
- **The chairs** are folded and stacked flat, with an open one on top, and that's the one that slips.
- **The crossing** that doesn't go off never rings at all. It's only open and quiet.
- **The can** stays stuck in the flap.
- **The dog's street and the drinks machine's street** don't have anything else standing in them, so that there's room.
- **How far apart.** At least 95 meters in the raceway and 125 in milk, and 225 from the van. There are always at least 40 seconds between two of them, 100 seconds from one of them to the alarm, and 2 minutes after the alarm. If you'd get to the next one before that, it just doesn't go off.
- **When she wakes up halfway through the hallway**, the loud one's in the first half.
- **More strange rooms in the hallway** come from the group with the pool, the lamps and the big dark room, which is picked more often now.
- **Gentler horror** has all of them, but they're quiet and nothing pushes her. With reduced motion there's no push and nothing shakes.
- **The text versions** have all eight, on two pages: what's there, and then, about half of the time, what it does. The raceway's text is one page longer.
- **What it remembers** is only which ones somebody's had (`wfs.frights` in the browser's storage). It isn't in the save.
- **The changelog** is the way it was. The line about the horror route covers this, and 2.2.0 isn't out yet.

Fixed on the way:

- In the bathhouse she could walk through the front wall of the big room, on both sides of the changing room.
- The piano's lid had a corner missing, in the ordinary music room, too.
- The raceway took up to a second and a half to work out which rooms there are and in what order. It's about 50 milliseconds on average now, and half a second at the most, with other tests running at the same time.

## 4. What was measured

| | |
|---|---|
| Dots | 949 across in a 1920 window, on Low, Medium and High. A tape's 370. |
| Raceway | 370 meters on average, 342 to 438. 360 with gentler horror. |
| Hallway | About 9 minutes and a quarter, 6:27 to 12:48 in 150 routes, by the estimate in `route.js`. |
| Milk | 514 meters, the same as before. The van's there on 44 to 49% of the runs. |
| How many go off | None in 28% of the walks, one in 49%, two in 23% (raceway, 2,000 deals). |
| Holes in the walls | 676 different rooms in the hallway and the raceway, and all of them are closed. The snow outside has its own edge. |
| Walking into walls | 704 rooms and streets, and she never got out of one. |
| Things loading in | At most 118 of the picture's 230,000 dots (in a 1280 window), when something's switched on ahead of her. Lamps change up to 738. In the last pass it was 255 and 654. |
| Text versions | 480 times through each of them, with nothing missing. |
| The story | 16 times from Heresy 100, without errors. |

All eight were seen going off in Firefox. The three in milk were also tried when they don't go off, with gentler horror and with reduced motion. One raceway was walked from beginning to end. The hallway was only tested room by room, and milk in pieces from two walks.

Not checked: **nobody's listened to the sounds.** How loud they are next to each other and next to the van's alarm is a guess.

## 5. Where to start

`js/ui/khan/fright.js` says which ones are out there and when they can go off, and `bang()` is what they all use. The loudness of each one is the `v` where it calls `bang()`, in `loose.js` (raceway), `slam.js` (hallway), `beside.js` (dog, can) and `railway` in `spots.js` (crossing). `net.js` is what puts her back if a room ever changes around her. The recordings are in `assets/horror/bangs.mp3`, and they're credited in the README and in the game.

## 6. Afterwards: the television

Soup, on December 25: "That blue glow the TV has interferes horrible with the tapes. Try to make light emit from the pixels of the tape's screen instead. Also, make it mandatory for khan to shut the lights off before the tapes play, to add eerieness."

- The television used to have a blue light of its own in front of it. That's gone. `js/ui/khan/shine.js` looks at what's on the tape, and how bright its left and right halves are is how much light there is in the room (`shine` in `tvSet`, `places.js`). If something dark comes up to the camera on the tape, it's dark in the room, too. The bright dots also shine a little on the glass around them.
- Titles and questions are still on the blue. The light from those is only a little cold.
- The tape doesn't go in before she's turned the light off, with the switch next to the door. It was already there in her room and in the kitchen, and the A/V room's got one now. If she tries it with the light on, she says why she can't, and there's a reminder after a while. Once it's off, the window and the lamps are black. The text version has the same step.
- The light doesn't go up and down more than twice in a second (all of tape 1 and the end of tape 4). With reduced motion it changes slowly.
- Tried in Firefox in all three rooms, on Low, Medium and High (the last two rooms only on High), with gentler horror, with reduced motion and without WebGL. The stove in the kitchen goes dark with the lamp, although it says that it's nearly out on the first night.
- The television in the corridor where everything's on (`racket`, `strain.js`) uses the same set, so it isn't blue anymore either. There were thin lines across its glass before this, and those are gone.
