# The eleventh pass

Soup played the tenth pass and sent this back on December 24, 2026. This doc wins over the others where they don't agree. The limits in HORROR2.md §3 still hold, and so does everything in HORROR10.md that isn't changed here.

## 1. What Soup asked for
- Three bugs: the door you're supposed to go on through after holding the other one shut was still locked, the stadium door in the hallway let you through and then you were stuck on an invisible wall, and after taking the milk nothing happened.
- The milk should be in her hand, hovering.
- The racecourse should be more eerie, with a lot more variation. "a big contributor to this part being boring are the long halls."
- Going out for the tape and putting it in the television should be one seamless scene. She opens her door, goes out, and comes back in.
- The lamp should go on for longer, and it should be more off-putting, with variation.

## 2. What Soup picked
**The milk.** She has to pay, and it's clear: at the door with the milk she whispers that she hasn't. Nobody's ever there. The carton's only a carton, all the way home.

**In her hand:** the milk, the tape, and the lamp.

**The tape.**
- It starts in bed, and there's no text until the tape plays.
- She whispers that there's something outside.
- Her own room never changes. It stays safe.
- On one of the first three nights, and it isn't always the same one, something's off on the way back.
- The tape plays on the television, in the room, and she sits in front of it. She can look around, and behind her, and she can't get up until it's over. The answers are on the player's screen and not on the television, and the arrow keys pick one.
- There's never anything behind her, except on the last tape. The door's open a little.

**The lamp.**
- It stays exactly where she put it. It used to move, and that's out.
- 1.5 to 2 minutes, 4 to 6 doors, and different every run. Some of them need both hands, and some of them are open.
- A door that she shut is open. Different rooms on the way. The hum of the building goes away while the lamp's down, at one door only. The light reaches a little less far with each door, and nobody says so.
- On some runs she has to do the last of it without the lamp, along the wall, toward the light under the last door.

**The racecourse.**
- The halls are mostly gone. Rooms go straight into rooms, and what's left is short and has corners in it.
- New: the weighing room, the nap room, the room of screens, the finish photo room, under the seats, and a passage with a window onto the paddock.
- What's wrong with it: the crowd stops, the same room later, and it's too small.
- Only signs of people, and never a person.
- 3 to 4 minutes, 12 to 16 places. Once or twice a run there's something small to do, and she can't fail it.
- She gets out, and it's empty.
- The hallway's corridors stay the way they are.

## 3. What the research said
- Fisher's eerie is something that's there and shouldn't be, or nothing where there should be something (https://hkrbooks.com/2017/03/07/the-weird-and-the-eerie/). A crowd that you can hear and never see is both of them.
- Matches without a crowd sounded wrong, because you could hear the players (https://thesefootballtimes.co/2020/03/15/behind-closed-doors-what-football-is-like-when-theres-no-one-there-to-watch-it/).
- P.T. works because of its corner. You never see all of it at once (https://killscreen.com/pt-turns-corner-horror).
- What changes while you aren't looking is what people remember about Layers of Fear, and Darkwood shows things that have moved and not what moved them (gamedeveloper.com on both).
- Checking something over and over makes people trust their own memory less, and it hardly changes how right they are (https://pure.eur.nl/en/publications/ocd-like-checking-in-the-lab-a-meta-analysis-and-improvement-of-a/).
- Fiddly lights annoy people. Visage and Amnesia both got complaints about it. So there's no fuel, and picking it up and putting it down is quick.
- Tokyo Racecourse has a weighing room with numbered slots for the order they finished in, behind glass, and a jockeys' room with a scale in it (https://gigazine.net/news/20100510_jra_paddock). Its finish camera takes the picture as thin slices and joins them (https://www.jra.go.jp/kouza/yougo/ke_list.html).
- Nobody's got a number for how long a hall can be. Something new every 10 to 20 seconds, and no straight stretch over about 8 seconds, is our own guess.

## 4. What Claude decided
**The tape** (`js/ui/khan/tapenight.js`)
- Nothing comes up by itself except for what she whispers. The lines about the things in her room are still there, but only when she looks right at one of them. The television's line is one of those now.
- She pulls her door shut behind her when she comes back in with the tape. If it stayed open, an open door on the last tape wouldn't mean anything.
- What's off on the way back is one of three: her door's shut and she left it open, the light outside her door has gone off, or there's another piece of corridor. It happens while she's bent over the tape. Which night it is and what it is come from the career (`odd_night.js`), so it's the same if you load the save again.
- On the last tape the television's in the A/V room, and you can see it under the door from down the corridor. The door behind her opens a little about halfway through, and only while she isn't looking at it. The light's on out there, so there's a bright line.
- The chair that she'd put against her door on the third night is next to it now, because she has to get out.
- “Tonight you lock your door” is after the second tape, since she has to come back in first.
- The answers can be picked with 1 and 2 and the mouse as well, and the arrow keys don't turn her head while there's a question.
- The first tape doesn't ask about fullscreen any more. There's a button for it in the corner the whole time.

**The milk**
- She says that she hasn't paid whenever she comes back to the door with it, but not more than once every eleven seconds.
- You can put the money down from a bit farther away than before.

**The racecourse** (`js/ui/khan/late.js`, and the new rooms are in `officials.js` and `under.js`)
- She always starts in her changing room, turns left and goes up the ramp, since that's what she whispers. After that it's different every run: 12 to 16 places, and something with a corner in it between a lot of them.
- It's about three and a half minutes if you walk the whole time and don't look around much.
- About four runs in ten have one long place, either the hall where they sell the tickets or one long tunnel, and never both.
- One or two of the big things are wrong per run, sometimes all three (the crowd stops, a room comes back, it gets lower), and then two or three small ones, like the scale or the umbrella.
- The room that comes back is always the weighing room, the nap room, the room of screens or the finish photo room. She comes in where she went out of it, the lights are off, the clock says that it's the evening, and somebody's cleaned up.
- When the ceiling gets lower it's four corridors in a row. She ducks by herself, and the last one's as high as it ought to be.
- Her number's 10. It's a cloth on a string, and it's hanging on the inside of a door. She has to take it off before the door opens.
- The crowd gets louder for about six seconds before they stop, because it's less noticeable when they're quiet. It never happens in the last tunnel.
- When she comes out on the track everything stops at once, and it takes two seconds until she can see. You can walk around out there, and it cuts after about seven seconds, or later if you stay in the tunnel. The tunnel's dark behind her.
- Nothing tells her that she's late, the same as before. The race after it is still an ordinary one.
- The version in words has the new rooms, the crowd, the room that comes back and the new ending.

**The lamp** (`js/ui/khan/lamp.js`)
- It's one long stretch with 4 to 6 doors, and it's put together again every run. About 100 seconds if you look around a little. The rest of the hallway sequence isn't any shorter because of it.
- Some doors take both hands, so she puts the lamp down next to her, holds the door handle until it opens, and turns around for it. Some are open a crack and she pushes them with the lamp in her hand, and some are already open.
- The lamp stays where she put it. A door never shuts behind her while the lamp's on the other side of it, except on the dark runs, so she can always go back for it. She can go on without it too, and then all she sees is what she could touch.
- Two or three odd things per run. The light reaching less far is about 40% by the last door.
- About four runs in ten end in the dark. The next to last door shuts with the lamp behind it, she takes one step that you don't control, and then it's along the wall to the line of light under the last one.
- She breathes out loud once, quietly, the first time that she walks away from the lamp.
- With less motion on, the flame doesn't flicker.

## 5. What hasn't been checked
- Nobody's heard any of it. The sounds are in the right places and at the right times, but how loud they are next to each other is a guess, most of all the crowd stopping, the building's hum stopping, and how quiet the track is.
- How fast it runs on a slower computer. The space under the seats and the track draw the most.
- Both of them were walked from one end to the other by a script with real key presses, over and over, but not by a person. So how long they take is an estimate.

## 6. Where to start
- `28-horror-night-01`, `-02`, `-03` and `-08`: the four tapes
- `28-horror-night-11`: race day
- `35-horror-hallway`: the hallway. The lamp isn't in every run, so load it again if it doesn't come up
- `34-horror-milk`: the milk
