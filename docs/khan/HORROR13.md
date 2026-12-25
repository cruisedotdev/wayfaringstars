# The thirteenth pass

It wins over HORROR12.md and everything before it.

## 1. What Soup asked for (Dec 25)
- "z fighting on the windows in the academy."
- "the copies of the konbini have the glass and glass doors invisible. make the likelihood of the doors opening over and over again less, and the sound of that less audible from a distance."
- "make the car somewhere in a parking lot, with a chance of appearing some runs and some not. it wont move anymore, but going a bit past it causes the car alarm to go off, making the player look back, a bit scared for a bit. :)"
- "i mean the loudspeaker van, yes. take that stuff away. this is allowed to be an exception." (It's parked and doesn't drive anymore. Hiding, being found and the announcement about where she was all go. The alarm may be a jumpscare.)
- "clothing elements in the left turn look undetailed and ai generated"
- "loading times are significant now. this is expected though, so atleast add some sort of 3d scene loading indicator in the bottom left, like a very well animated yet simple glass of milk filling up, then tipping over, then filling up, etc etc. this loading indicator can also be played around with in horror ways. brainstorm on your own. :)"
- "general lighting changes, making it feel less like a pointlight object for things, and more volumetric. quality increase."
- "more rooms/streets, in both raceway hallways and milk, where geometry spits in your face and doesn't make sense. you turn a corner, it's a dead end. you turn back around? an entire wall has moved or shifted, dissapeared, made way for a new path. extreme liminality"
- "you don't experiment with curves much, i realize! no rooms with smooth angles, etc etc. try to trickle some in."
- "you can and should go back to asking alot of questions. napping after all of them are done tho. :)"

## 2. What Soup picked (don't ask again)
**Places that don't make sense** (raceway and milk)
- All four kinds: a dead end and then a new way, places that get longer or shorter, geometry in your face, going around in circles that don't close. Soup added: "play around with turning around alot. imagine glancing off to the left for a bit, then turning back, and seeing a seamless change in something!"
- Nobody ever sees or hears anything move. It's only different once she looks back.
- It builds up: nothing in the first minute, then a small one, and two or three big ones close to the end. The glances are small at first, and at the end one's enough to change the whole street.
- Same length as before. They take the place of ordinary streets and rooms.
- Khan never says anything about it.
- If somebody's stuck for about 30 seconds, the next look around opens the right way. No hint.
- Glances also happen in the hallway on night 11, and nowhere else.

**Curves:** a corridor along the oval, round rooms (a hall with doors all around, a spiral ramp or stairs), streets that bend and a round square, vaults and pipes.

**The van:** parked in the parking lot on about half of the runs. The alarm's loud and sudden once she's a bit past it, she flinches, and turning around is up to the player. It runs for about 15 seconds and dies like an empty battery. Afterward one of its doors is open (light on, empty seats), and windows come on all around, one after the other.
- Nothing takes its place, but the quiet comes closer: the frogs, the machines and her own steps drop out one by one.
- The konbini's doors open for nobody at only one of the returns, two or three times with long breaks, and you only hear it up close.

**Light:** you can see it in the air, lamps have a real shape, soft corners and bounce, real shadows. Darker, with pools of light. In all of the 3D. A quality choice in Options, and it's on high unless somebody changes it. Soup's computer is an Acer Aspire Go 15 (Ryzen 3 7000, integrated Radeon, 8 GB) and it runs smoothly now.

**The glass:** a clean line drawing, in every 3D scene in the horror. Two things happen with it: it's standing somewhere in the scene that just loaded, exactly as full as it was, and the milk leans toward the mouse, until one night when it leans away. It can keep on loading a few seconds longer than it has to on one or two nights.
- Turned down: overflowing, spilling out, staying in the corner, cracks, something darker than milk, rings, somebody drinking it, a door instead, a surface that isn't level, running backward, a shadow that's late.

**Clothes:** just a towel on the left turn, no jacket. All of the other cloth that looks weak gets redone.

**A bug that Soup found:** in the hallway that swirls, the swirl isn't there for a moment when the door opens.

**Hands off:** the tape scene (only its light changes). Everything else can change.

## 3. What Claude decided
**The van** (`van.js`)
- It goes off when she's between 2 and 14 meters past it and isn't looking at it. If she keeps looking at it, it waits until she's 5.5 meters past.
- The alarm goes on without her. If she's more than 30 meters away when it dies, the door's already open when she comes back. Otherwise it opens once she's looked away for half a second.
- The horn honks 1.35 times a second and the lights go with it, so it stays under three flashes a second.
- The windows that come on are the closest ones within 38 meters of where she is when it dies, one every 0.5 to 1.6 seconds. The loudspeakers wait until that's over.
- Gentler horror: the horn's a lot quieter, the flashing's at half, and she doesn't flinch.
- The sound's a real car alarm (Freesound 717865, CC0), slowed to a stop at the end.

**The quiet** (`milk.js`), by how far along the way home she is: the frogs go at 5 to 22 percent, the night itself at 26 to 42, everything that hums at 44 to 58, and her own steps at 60 to 77. After "They found her" everything's back except for her steps.

**The konbini's doors** (`ends.js`): two or three times, with 6 to 12 seconds in between, and only when she's within 15 meters. The glass was invisible at the returns because all of the shops share it, and it was deleted along with the first one.

**The glass** (`glass.js`)
- It's worked out once and then the browser moves it by itself, so it stays smooth while the page is busy. The town's built in slices now, too: the page used to be stuck for 6 and 7 seconds at a time.
- The milk leans toward the mouse on the left turn, the milk run and the raceway, and away from it on night 11.
- The same glass stands by the dormitory's gate on the milk run, and on the floor of the hallway on night 11, as full as it was. Those are also the two nights where loading can take a bit longer than it has to: the glass has to be upright and have something in it.
- With reduced motion it only fills up and fades, and it doesn't tip over or lean.

**The dormitory's windows** (`academy.js`): the panes of the long wing were 2 millimeters in front of the wall. They're 12 now, and the curtains are 1 to 2 centimeters in front of the glass.

**The raceway's rooms** (`fold.js`, `round.js`, `late.js`)
- Dead end, then a new way: `shut`, one with a wall and one with a door that's been bricked up. Longer or shorter: `longer`, `tee`, `toy`. In her face: `slit`, `well`, `nowhere`. Going around: `ring` and `four`, where every wall's different each time she turns around.
- Curves: `oval` (along the track), `rotunda` (the same door all the way around), `spiral`, `vault` (a brick arch or a pipe), `bow` (a corner with no corner in it).
- Every run has two or three of the first kind and two or three with curves. Together with the odd things from before that's three to five big ones. The first odd thing's about a minute in, the first big one's later than that.
- It's 316 meters on average, and it was 301.
- When she's shut in, looking around once opens the way, or twice at most.
- Gentler horror has one fewer, and she's never shut in on both sides.

**Glances** (`glance.js`, `halls.js`)
- Raceway: a clock that's on another wall, a lamp that's out, a door on the other side, the officials' chairs turned toward her while she's on the scale, and a rack on wheels that's closer each time. One or two a run. About one run in a hundred has none.
- Night 11: a pair of shoes that's gone, a tube that's out, a door that's open, or a pair of shoes in the middle of the floor that's pointing at her. They wait while anything else is going on. With gentler horror it's only the small ones.

**The cloth** (`cloth.js`)
- Every piece was cut, sewn and dropped by a simulation that ran beforehand (`tools/cloth/all.sh`), and the game only gets the finished shapes. That's about 155 KB.
- The left turn has a towel: over the rail, askew, sliding off, in a heap, and in the end a torn scrap of it.
- New: racing outfits, towels, coats, aprons, beds, curtains, the shower curtain, the drying rack, the napping room's blankets and the sheet over the parked cars.
- Coats and outfits hang flat, so that none of them looks like somebody's in it. For the same reason there aren't any boots under a coat anymore.
- The tape scene keeps its old cloth.

**The light** (`light.js`, `gl.js`)
- Every lamp throws shadows, soft at the edges. A tube lights a room along all of its length. There's light in the air, the corners are darker, and some light comes back up from the floor.
- Options has "3D light and shadows": Low, Medium and High, and it starts out on High. Low is the old light. It counts from the next 3D scene on.
- When it's too slow, it first takes fewer samples, then draws fewer dots, and then it lights the next place the old way. If the computer can't do it at all, it's the old light from the start.
- Measured on Soup's laptop (Radeon 610M): 4 to 7 milliseconds a frame on High in the heaviest scenes. 16 would be too slow.
- On High and Medium there are 1.5 times as many dots each way as on the screen, and there used to be twice as many. Next to each other it's hard to tell them apart, and it's a third faster.
- Light in the air stops at a set distance from its lamp, and past that the sky's pure black. The village and the grandstand kept the mist that they had before, because the trees and the skyline can only be seen in front of it.
- On the milk run every street lamp has a pool on the ground and a small cone under it, with next to nothing in between. The konbini, the drinks machines and the dormitory's gate are the bright spots. There's a bit of light around her, about 7 meters, so that the nearest walls can be made out.
- In the school there's moonlight on the classroom's floor, and just enough light to make out the library's shelves, the nurse's room, the gym, the staffroom, the pool and the greenhouse.
- The reels on the tape keep the old light, or the gate can't be seen on them.

**The streets** (`astray.js`, `bends.js`, `curve.js`, `milk.js`)
- Two big ones near the end of every way home, picked from four: `shut` (a dead end, then a wall where she came in, then a new street), `longer` (ten steps in and forty back), `shorter` (the end of a long street is suddenly right in front of her), `around` (four corners that never close).
- One thing that's in her way: a house on the road, stairs up to a wall, front doors halfway up a wall, poles in the middle of the road, or the same house over and over.
- Two curved places: a round 90 degree bend, an S-shaped street, a round square with a tree or a water tower, an arched tunnel or a pipe.
- Glances: small ones first (a pole, a window, a mirrored house, one more floor, a traffic mirror). In the last street before the dormitory every house is a different one each time she looks.
- The first two streets are always ordinary. The first glance comes after 75 to 90 meters at the earliest.
- Whatever changes hasn't got a real shadow, only a painted one, because a wall's shadow would've changed in front of her.
- It's 473 to 560 meters, and it was 459 to 566. Gentler horror is 363 to 419 meters, with one big one and two glances, and the way behind her never closes.
- The parking lot's in 70 percent of the runs and the van's in it 75 percent of the time, so it's there on about half of them.
- Without 3D there are three new pages, and two with gentler horror.

## 4. What's been measured, and what hasn't been checked
- Whole ways home in a browser, on High, on Medium and with gentler horror, all of them until "They found her." That was right before the last changes to the light under the street lamps, around her and in the alley. After those it was nearly all of one more, and the second half of two others.
- Whenever something was switched on ahead of her, 255 of the picture's 230,000 dots changed at most. Lamps change up to 654.
- A whole run through the raceway on the finished files, and both of the saves below that start right in a 3D scene.
- A frame takes 5 to 8 milliseconds on High in the heaviest streets (Radeon 610M), and 8 to 15 when all of the shadows are drawn again. That was measured before the last changes to the light.
- There's still one hitch of 0.1 to 0.2 seconds on some of the ways home, and the version before this one had the same one.
- **Nobody's listened to any of it.** The alarm, the quiet coming closer and the konbini's doors were only checked by which sound plays, when, and how loud it's set.
- **Nobody's played it.** A program walked around in it, and somebody who plays it looks at other things.
- Low and Medium were only looked at in some of the places.
- When she's stuck with her nose right up against a wall, the way might not open until she steps back.
- The heaviest streets (`longer`, `restless`, `shorter`) have two to three times as much in them as the others. If it's ever slow, it's there.

## 5. Where to start
- `34-horror-milk`: the way home. Load it a few times, since it's different every time and the van's only there on about half of them
- `28-horror-night-11`: race day, and then the hallway
- `28-horror-night-08`: the left turn, with the towel
- `35-horror-hallway`: the hallway by itself, with the glass on the floor
- OPTIONS → "3D light and shadows"
