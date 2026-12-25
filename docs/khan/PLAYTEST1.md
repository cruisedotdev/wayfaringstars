# First playtest of the horror with other people (6 players, Dec 25, 2026)

Nothing in here is decided. §1 is Soup's own words, §2 is what the game does now, §3 is what the research said, §4 is Claude's ideas, waiting for Soup's picks.

## 1. What Soup got and noticed
> - Players are engaged from start all the way to approximately the part where you become smaller after each door and onward, or sometime in the middle of the hallways. ("When does this end?!"
> - Player scaryness buildup worked, they were a bit scared, but it got easy to bear after a while since nothing really happened.
> - Ending dissatisfaction. The one jumpscare at the end made a few people say, "That's it?", as if the buildup for that wasn't worth it.
> - General boredom over the snow burnt down village sections.
> - One player suggested what he called "megascaled comprehension." Not just making the game impossible to understand with those liminal rooms and walls that change when you look away, but things up in your face that are so complicated, so huge, so in detatail or explanation that it takes the player a while to understand what they're even looking at, and creates a sense of the unknown. He said, "I felt this most at the little racing thingy, where I look behind at that huge ass empty seating in the racecourse. I wondered what the hell happened. Same with that lamp sequence, uhh,, a little less though. Where you're in that completely dark, open room with one chair. Fear of the unknown is powerful as shit.". I like this!
> - SOme sort of refactor/rework to the final night with the label maker / notepad is probably needed.

## 2. What the game does now
- Race day (before night 11, about 4 minutes) and the hallway (night 11, about 9 minutes, 6:27 to 12:48 by the estimate in route.js) come right after each other. Only the ordinary race is in between.
- After that: Wednesday and the canteen, night 12 (table, pump), the doors that get bigger, night 13 (table, row, house, box), night 14 (table, church), night 15 (the door, up to 6 minutes). The three village nights have the same steps: read, put things on the table, walk through dark snow, take a picture, read.
- Nothing in the walks costs the player anything. "Most rooms are only rooms" and "It doesn't build up" (HORROR10.md §4) were Claude's calls. "A sixth longer" (HORROR14.md §2) and "stress over shock" were Soup's.
- The loudest scare and the biggest reveal are both on night 14. Night 15 is quieter, and what comes in through the door is only read.

## 3. Research
[R] the page was read, [S] only seen in search results. Nothing that was found studies a threat that never does anything, or measures how long tension lasts, so that part is inferred.
- "Sustaining a really high level of terror is only possible in shorter bursts", and he suggests three hours or less for a horror game [R] https://gamedeveloper.com/design/10-ways-horror-games-need-to-evolve
- Players "will try to optimize the feeling away". Scares that are further apart were scarier. Going in by choice is scarier than being made to [R] https://frictionalgames.blogspot.com/2019/10/9-years-9-lessons-on-horror.html
- Alien: Isolation: too much tension "resulted in a flat pacing" [R] http://www.theastronauts.com/?p=3346, "the death of horror is repetition" [R] https://www.pcgamesn.com/alien-isolation/runtime
- Left 4 Dead goes build up, peak, relax [S] https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf
- Danger that the player's worked out stops being scary. It doesn't have to be death, but it has to cost something [S] https://www.pcgamer.com/why-horror-games-need-to-quit-killing-us
- Awe is something vast that doesn't fit into what you already know [S] https://en.wikipedia.org/wiki/Awe. About a quarter of it's threatening, and that kind goes with feeling powerless, not only small [R] https://www.bps.org.uk/2017/02/15/feeling-awe-can-sometimes-be-awful/
- A familiar kind of scene gave less awe than an unfamiliar one, 4.0 against 4.6 out of 7, 40 people [R] https://pmc.ncbi.nlm.nih.gov/articles/PMC9992215/
- Godzilla (2014): from a person's eye height, in pieces, against the light, in haze, with things you know in front, and all of it only near the end [R] https://theasc.com/article/king-of-the-monsters-2014/
- Things around it have to react, and too close kills the scale [R] https://nofilmschool.com/indie-monster-movie-vfx-scale
- "Bigger is not better if it is just sparse" [R] https://cxong.github.io/2023/11/big-without-scale
- NaissanceE: "a world that does not care about you", tight places that open onto huge ones [R] https://www.electrondance.com/?p=8884
- No, I'm not a Human: few checks, and none of them is certain. Guests "blur together", talking became "an obligation", "more befuddled than afraid", and the first ending "served to wrap up absolutely nothing" [R] https://gamingtrend.com/reviews/no-im-not-a-human-review-are-you-alone/, https://adventuregamehotspot.com/review/5252/no-im-not-a-human
- People remember how hard a game was by its peak and its end. For fun it was mixed [S] https://www.cs.mcgill.ca/~jeromew/data/COMP766/CHI2016/p5608-gutwin.pdf

## 4. Ideas (S, M, L: how much work. * Claude would build these)
### Pacing
1. * S. Race day moves to before night 6, the race that nobody came to. Then the two corridor walks are five nights apart.
2. * S. The hallway's about 6 minutes. Rooms that don't fit turn up in other runs.
3. * M. A lamp at the far end that she can see from the first corridor on, and it gets closer. Near the end it's behind her.
4. * S. Every run has at least three things that really happen, and the biggest one's last.
5. * M. Three doors that get bigger, not five. The last one's as tall as a building, and she's been walking along the bottom of it before anybody can tell that it's a door.
6. * M. Thirteen nights instead of fifteen (goes with 24).
### Something happens
7. * M. It takes things. When a walk goes wrong she loses something for good: a question at the door, something out of her room, the milk.
8. * M. Once in each walk, at a random place, the lamps go out behind her, room by room, at walking speed. If it gets her: black, and she's somewhere else, and something's missing (7).
9. M. The short way's dark and the long way's lit, and the player picks.
10. M. What the player did comes back in a place where it can't be: the door left open, the lamp put down.
11. S. Her room keeps something from every walk.
12. S. One rule from the tapes that holds on every walk, and breaking it costs something.
### Too big to understand
13. * L. The shaft. An ordinary door, and behind it hundreds of floors of the same dormitory doors, with a lamp on each, down to where it's black. A long way down, one of them opens and shuts.
14. * S. The chair again, a few nights later. Four posts in the dark that go up out of the light. She has to walk around them to see that it's the same chair.
15. M. The grandstand has more rows every time she looks back, and the seats are folded down.
16. * M. The hem. She walks along a cloth wall with folds in it for most of a minute. Then it's got a hem and stitches, and it moves a little.
17. * M. The archive. Drawers out to where the light stops. One's open, and it's full of real pictures of this run, taken from behind her.
18. M. A model of the academy with a tiny lamp moving in it, where she is. Then light comes down from above her.
19. M. Something goes over the street behind the fog. It's three lights, and it takes 40 seconds, and it's one thing.
20. M. The drained pool. The ladder goes down further than the light does.
21. S. The report. A page about the player that's far too exact and doesn't end, made out of the real log of the career.
22. S. The stars over the village are in rows. It's a ceiling.
23. * S. All of them are parts of one thing, and nobody ever says so (goes with 36).
### The village
24. * L. One night and one walk: pump, row, house, box, church, with no pages in between. The table's there once.
25. * L. The camera puts things back. Every picture brings a part of the village back to the evening before the fire. At the end it's whole and warm, and she knows what comes next.
26. M. The door that stands by itself in the snow looks close. She walks and it doesn't get closer, because it's enormous.
27. M. The raid from inside the box: a slit of light, and sound.
28. * S. She finally opens the door in the snow, and it's the outside of 214. That starts the last night.
29. S. The cheap way: nights 12 and 14 are a page each, and only night 13 is walked.
### The last night
30. * L. Checking with her hands. Look under the door, open it on the chain, ask for a hand, ring her number, push the milk out. Two checks for each visitor, and every one of them's a risk.
31. * M. No clock. The light under the door comes further into the room with every mistake, and there's less floor to stand on.
32. M. They push things under the door instead of sentences: a bread wrapper, a blue thread, a button.
33. S. The label maker prints by itself.
34. L. The third one's you. She's outside of 214, and whoever's in there asks her the questions. The answers have to match what the player did.
35. S. The cheap way: two visitors and three minutes.
### The payoff
36. * L. If she opens it for them, the wall's gone, and it's all of it, once. It's what 13 to 22 were parts of.
37. * M. If somebody real comes, they walk out together down the same hallway with the lights on. It's 40 meters long and it's got eleven doors, and everything that scared her is an ordinary thing.
38. * M. The loudest scare's on the last night. At the church she turns around and it's the hem (16), without a sound.
39. S. They read back everything that was taken and given.
