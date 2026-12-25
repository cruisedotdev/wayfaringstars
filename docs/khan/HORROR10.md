# The horror, tenth pass

Soup's edits of Dec 24 2026, after showing the ninth pass to friends. §1 is what Soup asked for, §2 is what Soup picked in the
questions, and §3 is what Claude decided alone. Where this and the earlier passes disagree, this one wins. `HORROR2.md` §3 (the
limits) holds.

## 1. Asked for
- The breathing's quieter and never nonstop. It's for the worst moments. "The sound of nothing is the best suspense."
- Every jumpscare goes, except the church on night 14, where you turn around.
- Overwhelming gameplay in their place, after Subliminal. Stress over shock, and paranoia most of all. The player should not want to keep playing.
- Don't overshow. The black figures were everywhere, and people got used to them.
- More rooms in the hallway.
- Unpredictable and random. A build-up can backfire, because it gets the player ready. What works is when everything's normal and something's off, and they aren't ready.
- The fast run of doors was good. A random number of them, closing behind you.
- No window ever comes on in the courtyard. "Dread."
- More stretches like the hallway, and old ones changed to be like it, each researched against these complaints first.

## 2. Picked
| # | Question | Answer |
|---|---|---|
| 1 | Too much at once | Everything's on. Keep the doors shut. The countdown. Orders. |
| 2 | Checking behind you | Jobs that face the wall. One step too many. Carry the light. What did you see? |
| 3 | Normal, then off | The false morning (not in every run). Pausing isn't safe. The nice room. |
| 4 | Control | Her body stops obeying. Hold it shut. Talk yourself down. |
| 5 | The race, after four looks back | It goes silent and you run the rest alone. The results have two names on them, and both are Agnes Khan. |
| 6 | Figures in the hallway | One in a run at most, somewhere random, sometimes too far off to notice. Some runs have none. |
| 7 | How much goes wrong | Different every run. One's almost empty, and the next hardly lets go. |
| 8 | Where | All fifteen nights. |
| 9 | New rooms | Elevator, laundry room, bathhouse, staff room, konbini, grandstand. |
| 10 | The run of doors | 3 to 30. It can come back later. Sometimes one doesn't shut. Sometimes they open ahead of you. |
| 11 | Breathing | Only when she's stuck: holding a door, or in the dark without the lamp. |
| 12 | New stretches | The milk run. Under the stands. |
| 13 | Changed nights | Fetching the tapes. The village nights. |
| 14 | How long the hallway is | Random, 5 to 9 minutes. |
| 15 | The second countdown | The lights go out for a few seconds, and then every door in the room's open. |
| 16 | A way out | No button. When the mouse is let go and goes to the top right, where MENU and saving are, Khan jitters and shakes her head no. It has to look like a person with a mouse is doing it. |
| 17 | Remembered | On the last night, one of them at the door knows something that the player did in there. It doesn't change the endings. |
| 18 | The nice room | No catch. It's only in about half of the runs. |
| 19 | The milk run's end | It just ends, after a random number of times past the konbini. |
| 20 | Under the stands' end | Nobody noticed. It's a completely normal race in the game's own race screen, against ordinary runners, played to the end. |
| 21 | The tapes | The corridor's the same for several nights, and then it's longer. |
| 22 | How rough | Rough, never unfair. Everything can be finished, and nothing lasts longer than about two minutes. |

## 3. What the research said
- **Subliminal.** It's at its scariest before it's shown anything, when you're carrying your own light and there are doors that you have to shut. What spoiled it for people was a monster you can see, being chased, puzzles that nobody could work out, and the same thing twice.
- **The Exit 8.** Change nothing the first few times, and one thing at most after that. Never say that anything's changed.
- **P.T.** The same corridor works because it's exactly the same.
- **Routines** need about three or four visits that are the same before the one that isn't. Let people miss it.
- **People who are lost** walk in circles, and what frightens them is finding their own footprints. A stretch like that shouldn't last more than a minute or two.
- **Shaking your head** is about a quarter of a radian each way, and it takes about a second.

## 4. Claude's own calls
- **`heat`** is how much a hallway goes wrong, from 0 to 1, and it's rolled first. Everything else depends on it: how many of the hard rooms there are, how many ordinary ones have something wrong with them, and how often somebody shuts a door behind her.
- **Most rooms are only rooms.** The pool, the classroom, the greenhouse and the rest have a version where nothing happens, and that's the one you get most of the time.
- **It doesn't build up.** `dread.js` used to get worse toward the end. Now it's random, and mostly it's silent. The hum of the building's only there about half of the time.
- **After everything's on,** all of the sound's gone for the next three rooms.
- **The hanger in the changing room** isn't in front of her face any more, and the person who used to stand halfway down a corridor is gone with it.
- **The false morning's the real menu**, on a copy of the game that's thrown away (`double.js`). Nothing's saved while it's going on, and the SAVE window still shows the real save. She plays a turn and an evening, and the next thing that she picks is the door. It's in about two runs out of five.
- **The normal race** is on the same kind of copy, with everybody that she knows taken out of it.
- **The tapes.** She has to go and get them now. It's the same corridor on nights 1, 2 and 3, and on night 8 it's more than twice as long.
- **The village.** On night 13 the road goes on past her house and joins onto itself. Her own footprints are what's in front of her. It lets go after about a minute, or a minute and a half at the most.
- **The milk run** goes past the konbini two to five times, which is four to six and a half minutes. Nothing's wrong on the first walk home, and after that it's one small thing at the most.
- **The milk run's before night 9** and **under the stands is before night 11.** Afterwards nobody says anything about either of them.
- **The nights that are only something to read** get one small thing in about half of them (`page.js`): the sound goes, or a clock counts down, or somebody tells you to sit up straight. Never on the last night.
- **The last night.** One of the copies knows what she did in the hallway. The real one never does, so it's also a clue, and a fair one.
- **Four small shocks were softened** too: the bang on night 3, the bang when the mouse breaks, the door of her house, and a loud glitch.
- **Gentler horror** has no orders, no clocks and no false morning, one hard room at most, and nobody standing anywhere. **Reduced motion** turns off the head shake, the jitter and her turning her head by herself.

## 5. How she moves
Soup asked for this one after the rest was done: "Sway, simulated breathing, sprint turning the camera here and there, tilts, simulated steps, etc, everything to make it feel more as if your movement is human." All of it's in `js/ui/khan/body.js`, and every 3D place has it.

- **What she sees isn't where she is.** `cam` is exact, and walls, doors and everything that's out of sight go by it. The picture's drawn from her eyes, which are on top of a neck and two legs.
- **Steps.** She's lowest when a foot comes down, and that's when the sound is. She shifts from one leg to the other, no two steps are the same length, and they get longer when she's faster. When she stops halfway through one, the other foot comes down next to it.
- **Tilts.** Into a turn, into a step to the side, back when she starts and forward when she stops. Looking down takes her eyes down and forward.
- **Breathing.** You see it and you don't hear it. After about ten seconds of running she's out of breath, and it takes longer than that to get it back. It's faster when she's holding a door shut, or in the dark.
- **Running.** Her head swings, and every few seconds she looks to the side.
- **Standing still.** She sways a little, and she changes legs.
- **When something's moving her,** she only breathes.
- **The cameras on the tapes** are held by somebody now, and it's the same body.
- `MUCH`, at the top of `body.js`, is how much of it there is. 1 is how it was made, and 0.6 is a lot calmer.
- With less motion there isn't any of it.

## 6. Not checked
- **Nothing's been heard.** Every volume and every fade in this pass was set by number: the breathing, the crowd, the fanfare, the elevator, the laundry, the alarms when everything's on.
- **Chrome, Safari and a real phone.** All of the tests ran in Firefox, without a window. The pieces fit a phone's screen, and nobody's walked them with a thumb.
- **How smooth it is on a normal computer.** The staffroom, the bathhouse and the grandstand are the biggest places so far, at 60,000 to 75,000 triangles, and building one takes up to a tenth of a second.
- **Whether it makes anybody feel sick.** The swaying's been measured, and nobody's sat in front of it for ten minutes.
- **What it feels like.** A bot walks straight to the way out. How long the hard rooms seem when you're the one in them is something that only a person can say.

## 7. Where to start
`tools/saves/khan/35-horror-hallway.wfs` goes straight to the hallway, and it's different every time you load it. `34-horror-milk.wfs` goes straight to the milk run. `28-horror-night-11.wfs` has the race day under the stands, and then the hallway. The other `28-horror-night-…` ones are the nights one at a time, and `29-horror-the-door-good.wfs` has a copy at the door that remembers something.
