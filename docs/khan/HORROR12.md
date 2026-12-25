# The twelfth pass

It wins over HORROR11.md and everything before it. Don't ask about §2 again.

## 1. What Soup asked for
- The milk walk comes first. It has the problem that the racecourse had: it's boring, it's the same thing over and over, it feels like a chore, and nothing in it builds up any dread.
- Bugs on the milk walk: things load in where you can see them, houses and garages clip into each other, and you can see past them through gates.
- The faucet where you wash your hands: the water isn't lined up with the pipe.
- The window in the racecourse: cut it, or make what's outside of it much more detailed. (Claude's call.)
- More that's eerie and more that goes wrong in the racecourse.
- The left turn's a chore too.
- No light means pure black everywhere in 3D, with no dots in it, and things only show a little when they're right in front of her.
- The changelog and the version (2.2.0) can already be done, on the branch. Nothing's merged or pushed.

## 2. What Soup picked
**The milk walk**
- It's built around the town looking for her. The loudspeakers on the poles play a chime, and somebody reads out that a girl's missing. The voice is too far off to understand, and Khan whispers what she makes out of it. It's polite the whole time: a girl hasn't come home, then it's her coat, her pajamas and the milk, then it asks everybody not to talk to her, then to put their lights on, and then it says which street she's on.
- She's slow to get it. At first she's sorry for the girl, and she hopes that they find her. Then it's “I've got a coat like that.” Then “I'm not missing.” After that she stops saying anything.
- What else shows it: posters (a black rectangle where the girl would be), windows that light up as she goes past and stay lit, and front doors and gates that are all open a little. There's never anybody. The only black rectangle is the one on the posters.
- She stays out of the light of a slow car, two or three times at the most. It rolls by with its headlights on and there's nobody behind the wheel. If it finds her nothing attacks her, but everything goes quiet, and the next announcement says where she was. She can't lose.
- The way there is short and normal: two streets, about 35 seconds. On the way home the streets are new every time, and the konbini turns up two or three times where home ought to be. 5 to 6 minutes for all of it, and something new every 15 to 25 seconds.
- Places, some of them on each run: a railroad crossing, road work with a mechanical dummy (it's a board now, §6), an apartment block, an underpass, a path along a canal with frogs, a small park with a phone booth, a parking lot, and an alley that gets narrower.
- The konbini, when she's back there: posters all over the inside of the glass, and the door won't stop opening for nobody.
- The sky's black, and the streets are about as bright as they were.
- The end: it's the dormitory. The chime plays one last time, she whispers that they've found her, the frogs start again, and she goes in.
- After that the chime's heard once more in the hallway on night 11, on some of the runs.

Turned down: following herself, the lights going out, flashlights, the dormitory's lights all going off at once, somebody in a window, a poster on an ordinary day, a mail from the city, the konbini closing down, cartons on the counter.

**The racecourse**
- New things that can go wrong: the crowd's behind one of the doors and it's silent when she opens it (betting slips are still coming down), the way back's gone when she turns around, one of the screens shows a room that she gets to later, the lights go off one room behind her, and wet footprints that stop in the middle of a floor.
- Six to eight per run, and it builds: next to nothing in the first minute, small things in the second, the big ones after that, and never two big ones in a row.
- The ending stays the way it is.

Turned down: the race going over her head, her number on every peg, a first aid room.

## 3. What Claude decided
**The milk walk** (`js/ui/khan/milk.js`, `town.js`, `lots.js`, `ends.js`, `search.js`, and the places are in `spots.js` and `spots2.js`)
- The streets are built a different way now. Every lot has its own piece of ground, and there's always something behind it, so nothing clips into anything else and there's nothing to see past. The light and the shadows are worked out while it's being built, and four pieces ahead of her are always finished before she can see them.
- The first two streets are the same every time. When she comes out of the konbini it's the same street that she came down, and only what's around the next corner is different.
- About 490 meters on the way home, five of the eight places, and about half of the runs have three returns to the konbini where the others have two. It takes about six minutes if you walk the whole time.
- The konbini on the way back is the same shop, and she can go in again. The milk's still paid for.
- They read something out six times, spread evenly over the way home. When the van finds her, the next one is about her, and it's extra.
- She whispers that she must have turned the wrong way, but only at the first return.
- The van comes around the corner behind her and it never runs her over. It stops and waits until she's out of the way. Its lights have to be on her for about a second before it counts. Being behind the truck, in a gateway, in somebody's parking space or around the corner is enough.
- When it finds her it stops for three seconds, and there isn't any sound at all for a while. Then it drives on.
- The windows only come on behind her, once she's gone past the house.
- The board from the road work is on another street later, and there's only the helmet on it there (§6).
- The frogs get quieter the whole way home, and they're back when she's been found.
- Gentler horror: two returns, one van, three places, and it doesn't go quiet when the van finds her.
- The version in words has the same story, and three of the eight places by chance.

**What happens in the eight places**
- Railroad crossing: the bell starts, the barrier comes down in front of her, and she waits. Either there's a train with its lights on and nobody in it, and then there's an umbrella on the other side, or the barrier goes up and there wasn't any train.
- Road work: half of the street's dug up, and there's a board in front of the hole (§6).
- Apartment block: every time she looks up there's one more door standing open. If she looks at all four and looks away, only the bottom one's still open.
- Underpass: her steps come back late, and there are two more when she stops. There are lamps in there that don't work, and they're on in the puddle.
- Canal: the frogs go quiet around her, and later there's another quiet spot behind her. The chain across the bridge is unhooked when she looks back.
- Park: a swing's moving a little, and the phone in the booth rings once she's nearly past it. In the end the receiver's hanging, and the rocking animals face the street.
- Parking lot: a car's running with its doors open, and they're shut when she looks back. A seat belt's still hanging out of one of them.
- Alley: it gets down to less than a meter, and there's a television on behind a window that goes off when she's next to it.
- With gentler horror on, nothing changes behind her in the last four.

The dormitory's gate doesn't open until "They found her" has come up, so she can't run past the ending.

**The racecourse** (`late.js`, `officials.js`, `under.js`, `stands.js`)
- I kept the window. It's a yard across a brick path now, with a long roof and open stalls, coats, buckets and hoses, and the back of the stand over it. The umbrella out there is still gone the second time.
- Every changing room that isn't hers has a shower in it, because the wet footprints have to come from somewhere.
- Two or three of the big things per run, and the first one's after about a minute and a half.
- The door that isn't there any more shuts quietly behind her first.

**The left turn** (`bend.js`)
- It takes about 50 seconds until it's too tight, and nothing's ever the same for longer than nine seconds.
- She leaves her towel on the rail and her bottle on the post, and they're different every time that she comes past them. (It was her jacket until the thirteenth pass.) At the end even the post's gone.
- On the other side there's one thing per run: a broken rail, a gap in the hedge, or a pole that loses its stripes.
- Somebody runs behind the hedge a little later than she does. It's her own steps.
- Her whispers never came up in there before, because of a bug. They do now, so those lines are new.

**Pure black**
- Anything that no light gets to is black now, in all of the 3D scenes. The dots only start where there's some light. Things within about two meters of her still show a little.
- The rectangle on the posters is as black as the people are. No light gets onto it.

**The hallway, night 11**
- The chime plays once, far away, in about four runs out of ten. Nobody reads anything out after it.

**The recordings**
- All of the new sounds are real recordings, and all of them are CC0. The chime's from a town in Saitama, and the voice is from loudspeakers near Mount Fuji, and it's muffled until you can't make out the words. The names are in the README and in ABOUT.
- A few of them aren't from Japan: the train's from Melbourne, the frogs are from California, and the phone is an office phone.

## 4. What hasn't been checked
- Nobody's heard any of it. The loudspeakers matter most: the voice has to be too muffled to understand, and it's a real announcement, so somebody who speaks Japanese should listen to it once. How loud the van, the chime and the shop's jingle are next to each other is a guess, too.
- A script walked it from the gate to bed again and again, but nobody's played it. How long it takes and whether the van's fair are estimates.
- How fast it runs on a slower computer. The streets have more in them than anything else in the game. It doesn't stutter here.

**Changed in the thirteenth pass** (`HORROR13.md`): the van doesn't drive anymore, so hiding, being found and the announcement about where she was are gone. It's parked in the parking lot on about half of the runs.

## 5. Where to start
- `34-horror-milk`: the walk. Load it a few times, since it's different every time
- `28-horror-night-11`: race day
- `28-horror-night-08`: the left turn is the evening before
- `35-horror-hallway`: the chime's only in some of the runs

## 6. After Soup's first look (Dec 25)
What Soup said:
- "I can still see alot of parts load in as i walk to them above walls and such in the milk section."
- "Remove the mannequins at work that wave and look at you. Maybe make them detailed geometry posterboards? hard to do people/humanoids here. Be very careful with this."
- "Have the car that patrols be much more detailed and fleshed out. Extremely realistic turning and movement, speakers, etc."
- "MAke there be primitive background buildings i can somewhat make out as well, for atmosphere."
- "Missing grass in the academy part. ALso make the academy dorm building much bigger."

What Claude decided:
- **Loading:** streets were switched on by how many streets away they were, and they curl back on themselves, so one could turn on right behind a wall. It goes by distance now. A street's finished long before she could see it, and it's put there all at once at 49 meters, where it's too dark to see. Until then there's a rough shape in its place. Lamps fade in and out instead of jumping.
- **The rest of the town** (`far.js`): houses, apartment blocks, pylons, a chimney or a water tower. All of it's there from the start, and it's the same town on the way there and on the way home. It's only a little lighter than the sky, and it's the only thing that can be seen without any light on it.
- When everybody's told to put their lights on, windows come on over there, too. Some of the blocks have an empty billboard on the roof, and after the halfway point there's a black rectangle on it. Neither of them ever changes while she's looking at it.
- **The board:** it doesn't move. There's a helmet on it, and a black rectangle under the helmet where the worker ought to be. When she looks back, there's only the helmet. Two streets later it's standing in a street where nobody's working on anything. With gentler horror on it stays the same.
- **The van** (`van.js`): it's got a real shape now, with gaps between its panels, windows you can see through, four loudspeakers on the roof with their cables going in at the door, two empty seats, a microphone hanging from the dashboard, and a steering wheel that turns by itself. The front wheels steer and the back ones follow, so it swings out before a corner. It slows down first, leans, dips when it brakes, and uses its blinkers. Now and then it stops at somebody's gate.
- It waits at the end of the last street that it fits into. If she keeps hiding next to it for 13 seconds, it turns its lights and its engine off, and it can't find her then. It's only ever gone when she isn't looking.
- **The dormitory** (`academy.js`): five floors and 43 meters wide, and it used to be three and 25. There's an entrance hall with shoe lockers that you can see into, open corridors, and lit stairwells. There's grass from wall to wall, a path, hedges, trees, and a bicycle rack. Nobody's in any of the windows, and all of them are dark.

What was measured: on the old code up to 130,000 of the picture's 230,000 dots changed at once when a street came on. With the new code, on one whole way home and parts of seven others, it's never more than about 1,400. The biggest ones on the finished code are doors that are supposed to open. The way home is 440 to 580 meters, the way it was.

What nobody's checked:
- Nobody's listened to the van. Its engine is the recording from before, and one of it standing still.
- All of the frame times are from a browser without a graphics card, so they don't say how it runs on Soup's computer. There's a lot more in the picture than there was before.
- The way there takes about a second longer to load.

