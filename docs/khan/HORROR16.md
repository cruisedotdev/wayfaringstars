# Khan's horror, sixteenth pass: after the playtest

Not built yet. What the players said and the research are in `PLAYTEST1.md`. §1 is what Soup picked in six question dialogs on Dec 25 2026 (don't re-ask). §2 is how Claude would put it together, and all of that is open to change. Where this and an earlier pass disagree, this one wins. `HORROR2.md` §3 (the limits) holds.

The six players all finished, in less than about an hour and a half.

## 1. What Soup picked
| # | Question | Answer |
|---|---|---|
| 1 | Pacing | Race day moves to before night 6. |
| 2 | Danger on the walks | A dark way or a lit way. A rule that counts. |
| 3 | How a rule's given | "You know how in SuperHot, the game's level displays text to you splashed across the screen with that weird analogue voice? Have the rules do that. Suspense plays, adnd either your heartbeat or breathing will too." |
| 4 | Who says it | The goddesses. |
| 5 | Breaking a rule | Both: something happens right away, and it counts on the last night. |
| 6 | Huge things, each only once | The shaft, the archive, the grandstand that grows, the drained pool, the endless report. |
| 7 | The shaft | "take good inspo from the Backroom's Movie 'Chunk Loss', or giant hole in the floor." The picture that Soup sent: a building that's been cut open, so you see into every floor of it, with single lamps, a chair, hanging ducts, and a narrow ledge along the wall to stand on. |
| 8 | The village | "Keep 3, make each night new. I'm also thinking seamless playthrough, where you open your dorm door, and it goes out into the snow, and it closes behind you, you get the picutre, and walk back to the door (opened), and go to bed." |
| 9 | What's new in them | The blizzard. Everybody just left. The frozen lake. |
| 10 | The table | She carries something out of her room and puts it on the table in the snow herself. It's gone from the room after that. |
| 11 | Eejee and her mother | The pages stay. |
| 12 | The church's jumpscare | "Keep it there. I'm thinking we make it shorter, no jump of the figure up to the screen. You should only make it at the edge, when you turn. Violent, though, much more appalling." |
| 13 | The last night | Keep the light out. It takes the floor. |
| 14 | Which knock's real | You can't be sure. |
| 15 | The payoff | All of it, once: only the light, so big that you only ever see a part of it. The ordinary hallway, if somebody real comes. They read it all back. |
| 16 | The doors that get bigger | Leave it. |

Not picked, or turned down: a shorter hallway, a lamp to walk toward, every run building up, losing things on the walks, the lamps going out behind her, things coming back, her room remembering, the chair again, the hem, three lights in the fog, fewer nights, photos that undo the fire, the giant door, inside the box, the field of doors, the buried village, her own window, the light behind her, 94 pairs of boots, the door that follows her, checking with her hands, being the third visitor, orders, the last tape, one phone call, taking it back, running through everything, under the blanket, the other bed, the label maker printing by itself, the scream moving to the last night, the full grandstand and the thousand rooms as the reveal.

## 2. How it'd fit together (Claude's own calls)
**Order.** Race day before night 6. The hallway stays on night 11 and keeps its length, but it's got the shaft, the pool, a rule and a dark way in it now, and no other long walk in front of it.

**The huge things.** One place each, and nobody ever says anything about them.
- The grandstand's in the race on night 6. It has more rows every time she looks back, and the last time the seats are folded down.
- The archive's on race day, behind the room where they develop the photos. The pictures are real ones of this playthrough, taken from behind her.
- The pool and the shaft are both in the hallway, the pool early and the shaft late, in every run.
- In the shaft the rooms that are cut open are ones that she's been in. She goes along the ledge. A long way down a door opens and shuts.
- The report's on the counselor's desk after the form, before night 7. It's made out of the log of the career.

**The rules.** One or two on each long walk, never the same one twice. The words fill the screen one at a time with a hit on each, the voice is under them, and then there's only the heartbeat until it's over. For example: DON'T LOOK BACK. DON'T RUN. KEEP TO THE LIGHT. Breaking one puts the lamps out, or she's somewhere else in the building, and the light starts further into her room on the last night. Never more than three flashes a second. Gentler horror has the words, smaller, without the voice.

**The dark way.** Once in each of race day, the milk run and the hallway. It's half as long, and she can hear that before she picks.

**The village.** Night 12 is the blizzard, and the pump: she can't see further than her hand, and she goes by the sound of it. Night 13 is her house, and the way home goes over the frozen lake. Night 14 is everybody just left, and the church: nothing's burnt, the lamps are on, the food's steaming, and there are 94 coats in there. Each of them starts and ends at her dorm door, and in her bed.

**The church.** The figure's still a flat black rectangle, only at the edge of the picture while she turns, for less than a second, and it never comes at the screen. What makes it violent is the sound and what it does to the picture.

**The last night.** No label maker, no notes, no clock. The light comes in under the door, at the window, out of the television and the tap, and she holds it back with what's in the room: blankets, curtains, the wardrobe. Whatever she's given away isn't there to use. Three knocks come while that's going on, and one of them could be somebody real. There are small hints, and none of them is certain.
- She lets the wrong one in, or there isn't any floor left: the wall goes, and there's the light. They read everything back. Psychosis.
- She lets in somebody real: the two of them walk out through the same hallway with its lamps on. It's 40 meters and eleven doors. Clairvoyance.
- She holds out until morning and doesn't open it for anybody: Offerance.

## 3. What's built (December 25)
Everything here is Claude's own call where §1 doesn't say it.

**Rules** (`rule.js`). Each of the five is used once: race day DON'T RUN, the milk run DON'T LOOK BACK, the hallway KEEP TO THE LIGHT, night 12 and night 13 one each in the village. Broken rules are counted in `H.broke`.

**Race day, before night 6** (`late.js`, `split.js`, `archive.js`)
- The dark way is 22 m and the lit one is about 42 m, and they come out at the same door. There's somebody between the shelves in the dark.
- DON'T RUN is in a 35 m tunnel with a door sliding shut at the end of it.
- The archive has a drawer with up to six real pictures of this walk in it, taken from 2.5 m behind her. The last one is of the drawer.
- The ordinary race afterwards is one that's really on at the date that she's at (`double.js`).

**The race on night 6** (`run.js`, `rows.js`). There's a stand along the outside of the course behind her: 13 rows the first time she looks back, then 50, then 165. The last time all the seats are folded down. It only ever changes while she's looking ahead.

**The report** (`report.js` in ui and in content). It's on the counselor's desk after the form. It starts like a school's, and in the end it writes down how she's reading it. It only uses what's in the save, where she's scrolled to, and the time.

**The milk run** (`behind.js`, `fork.js`). The konbini comes after her when she's told not to look back. If she looks, she's in it again, without the milk. The alley's the dark way.

**The hallway** (`shaft.js`, `pool.js`, `ways.js`). All four are in every run, once: the pool, the way that splits, the canteen with the rule, and the shaft. The old pool, the T and the grandstand aren't in new routes any more.

**Nights 12 and 13** (`outside_door.js`, `blizzard.js`, `lake.js`, `given.js`, `village_nights.js`)
- One walk from bed to bed. She picks up what she's giving, opens her door, and there's snow where the corridor should be. The door shuts behind her and stands there by itself. Afterwards it's open, and she walks back in.
- To give a person, she writes the name on a page out of her notebook and carries the page.
- Night 12 is 4 minutes. The pump clanks, and she can only place it when she stands still. DON'T STOP comes while footprints go past her, one at a time (§5). The hollow where it isn't snowing isn't explained by anybody.
- Night 13 is 5 to 7 minutes, depending on how often she's found in the box. What's under the ice is 78 m long, and she only ever sees parts of it.

**Night 14** (`left.js`, `coats.js`, `edge.js`, `left_night.js`). Everybody's just left, and the closer she gets to the church, the shorter ago it was. In the scare the black rectangle is only at the edge on the side she turns to. Then every coat's on fire, and the picture is torn off to that side.

**The last night** (`tide.js`, `keep.js`, `bundles.js`). It's 5 minutes and 12 seconds until morning. Three knocks come. The real one has two signs out of three (feet in the light, tired and uneven, steps), and one of the others always has one of them.
- What she's learned counts here (`knows` in `horror_mech.js`): people she's read right, the letter, the questions on the tapes, and the form. It takes back some of what her broken rules cost, and from three up the real one has all three signs.
- Nobody can be asked anything, although rule one on the tapes says to. They tell her why: they're too loud. The second rule, that a real person gets small things wrong, is what's left to go by.

**The endings** (`gone.js`, `homeward.js`, `walkout.js`). The light, with everything read back to her out of this save. The ordinary hallway, 40 m and eleven doors, with lines for each of the seven people who could've come. Or it gets light, and it's only morning.
- There are four ways into Psychosis, and all of them get the whole of it: the wrong one let in, no floor left, a friend sent away, and the door shut on her hand (that one used to be over after four lines).

**Taken out**: the old village walk (`walk.js`, `row.js`, the village in `places.js`), the old last night (`door.js` in ui). The moving pictures on the tapes are in `reel.js` now.

## 4. What was checked, and what wasn't
Everything was checked in Firefox on Soup's own laptop (the Acer with the Ryzen 3), with its real graphics chip. HORROR15.md §3 says that a real Ryzen 3 wasn't checked, and that was wrong.
- Every night opened out of the story with what the story gives it: normal, with gentler horror, without WebGL, with reduced motion, and on Low. Not every night in every one of those, but every new part in each.
- Saves from before all of this (nights 6, 9, 11, 13, 14 and 15).
- 24 playthroughs of the story by the bot, with all three endings.
- Whole milk runs and whole hallways walked by a script, nights 12 and 13 walked at normal speed, the rooms under the grandstand searched for holes and for walls that let her through.
- How smooth it is, in full HD: the middle frame takes 17 ms everywhere (60 pictures a second). Right after a place opens, up to one frame in twenty takes about 80 ms, in the hallway and on night 14. The hallway takes 3 to 7 seconds to open. Both were like that before.

Not checked:
- Any sound, by ear. The ones that matter most: the goddesses' voice on the rules, the feet running past, the pump in the storm, the church.
- Whether any of it's scary.
- In a test that runs into everything many times as fast as a player, she sometimes gets outside of the walls on the milk run, and is put back. That happened in the old version, too, and nobody's found out why yet.

## 5. After Soup played it (Dec 25)
Soup's list, and what came of it. This is newer than everything above.
- **The left turn flickered**, more so the tighter it got. Most of it was the grain of the hedges and the grass: they're so close there that the leaves jumped by more than their own size from one picture to the next. The bend has its own grass now (`lawn` in `places.js`), and it gets blurry while she runs and sharp when she stands still (`SOFT` in `bend.js`). In the tight part 28,000 dots change per picture instead of 66,000, out of 461,000. The circle also lay on top of itself for up to 3 m on the far side, mostly behind the hedge. Both ends meet exactly now (`from`, `upto`).
- **The konbini's top strip flickered.** The stripes were 4 mm in front of it, and on the short sides they were in the very same place. They're 14 mm in front all the way around now, and there are two of them instead of three.
- **The grandstand in the race was cut off in the sky.** Nothing's cut off for being too far away anymore (`gl.js`), there's less haze, and the upper third of the rows gets darker bit by bit.
- **Sounds**: real recordings for puddles (under the stands and in the underpass), for steps on the turf, and for the wind when she's running. Credits are in the README.
- **The person in the library** is gone. A book still falls down behind her.
- **The crowd in the blizzard** is gone. Claude's own call: footprints come past her toward the pump, with nobody in them. If she stops, there are eleven pairs around her, all turned toward her, and the snow thins out for a moment so that she can see them. On the way home the handle starts clanking again behind her. None of it with gentler horror.
- **Her body doesn't stop by itself anymore** (`nerves.js`). It overrules what HORROR10.md says about that.
- **The light at the end** comes in as threads and fingers, between the floorboards first, and what's in the room can be made out in it for a while. It takes 5.9 s until it has her, and it was 3.7.
- **The last night is fairer.** A clumsy simulated player holds out until morning in 64 to 67 % of the runs after giving everything away and breaking six rules, and it was none before. With everything kept and nothing broken it's 88 to 97 %, and it was 60 to 87. Doing nothing still loses every time.

Nobody has listened to the new sounds, and nobody's played the new last night from beginning to end.
