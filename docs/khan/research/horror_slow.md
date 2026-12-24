# Horror route research, second round: slow dread and making it last

Dec 24 2026. `horror.md` is the first round. **[R]** = the page was read (through a summarizing tool, so check a quote
before repeating it). **[S]** = only seen in search results. The proposals at the end are Claude's. **Soup approved 1, 2, 5, 6 and F (the form, with a change: see below), and said not to build them yet.** The others weren't picked.

## What keeps working
- **Wear down something they already know.** Anatomy: the same house and tapes, worse each time you start it again [R] https://gamerswithglasses.com/features/whats-in-a-house. howling dogs: the same room every day, and it gets dirtier [R] https://if50.substack.com/p/2012-howling-dogs. The Caretaker: old dance tunes over six albums, until they're noise [S] https://en.wikipedia.org/wiki/Everywhere_at_the_End_of_Time
- **Take things away.** Petscop: the narrator stops talking. Its maker says that what's removed "leaves behind a ghost" [R] https://jackrotk.substack.com/p/interview-with-tony-domenico
- **Something that comes very slowly and never jumps.** Pulse [R] https://faroutmagazine.co.uk/the-horrifying-ghost-walk-in-kiyoshi-kurosawas-kairo/
- **Say what, never when.** FAITH [R] https://www.gamedeveloper.com/design/eight-tools-for-creating-chilling-horror-from-the-maker-of-i-faith-i-
- **Let the player choose the harm.** Optional risk scared people more than forced [R] https://frictionalgames.blogspot.com/2019/10/9-years-9-lessons-on-horror.html
- **Uncertainty is what's stressful**, most of all at about even odds [R] https://pmc.ncbi.nlm.nih.gov/articles/PMC4820542
- **A dry record of something horrible.** This House Has People in It [R] https://thhpii.wikidot.com/00451
- **Somebody else saw nothing.** Candle Cove [R] https://en.wikipedia.org/wiki/Candle_Cove
- **The next run remembers.** Inscryption's death cards [R] https://en.wikipedia.org/wiki/Inscryption, Buddy Simulator 1984 [R] https://waytoomany.games/2022/11/21/review-buddy-simulator-1984/
- **A long wait, cut off.** Paratopic [R] https://www.gamedeveloper.com/design/disturbing-players-with-unsettling-camerawork-in-i-paratopic-i-
- **Rare things that most people never see.** Yume Nikki's Uboa, 1 in 64 [S] https://www.pcgamer.com/au/the-horrifying-legacy-of-yume-nikki-the-homebrew-game-that-became-a-phenomenon/

## What wears off, or annoys
- The same trick more than two or three times. A different one brings the reaction back (general research, not about horror) [R] https://pmc.ncbi.nlm.nih.gov/articles/PMC2754195/
- Late nights that sag: Static Dread, also fifteen nights [R] https://www.sidequesting.com/2025/09/static-dread-the-lighthouse-turns-papers-please-into-eldritch-horror-review
- Reading the same event twice: World of Horror [R] https://rpgfan.com/review/world-of-horror
- Random changes that don't build on anything [R] https://itch.io/post/10738873
- Analog horror clichés: stretched faces, emergency alerts, "alternates", faces hidden in the frame, text over stills, over-explaining [R] https://www.slasher.pub/p/the-shocking-decline-of-analog-horror, https://workingdraftmagazine.com/echoes-of-fear/
- Weights, amounts eaten and methods, in a story about not eating (Beat's guidance, written for journalists) [S] https://beateatingdisorders.org.uk/media-centre/media-guidelines

Nothing useful turned up on Omori's nights at home, KinitoPET, Fears to Fathom, Chilla's Art, Greylock or The Mortuary Assistant.
Infrasound still isn't worth trying: laptop speakers can't play it, and the ghost claims don't hold up.

## Proposals
| # | Idea | Size |
|---|---|---|
| 1 | A minute in her room before every night. One thing's different each time, never pointed out. | medium |
| 2 | The bowl of milk. You fill it every night and it's empty in the morning. She's been drinking it herself. | small, needs 1 |
| 3 | Somebody in the yard, a little nearer each night. On night 14 the yard's empty. | small, needs 1 |
| 4 | The diary. You pick a line each night, and later the old ones aren't what you picked. The last night's notebook pages are torn out of it. | medium |
| 5 | The interface loses one thing for good every night or two, and gets it all back at once. | medium |
| 6 | The jingle turns up in ordinary places, and wears out. | small |
| 7 | The last bus: one new night between the corridor and the village. Nothing happens on it. | large |
| 8 | The night register: a duty at the dorm's front desk. Whoever you let up is one of the three at the door. | medium |
| 9 | The copies remember your last run, and use what the real one told you then. | medium |
| 10 | The warden's log, after an ending: what Khan was really doing on each of those nights. | small |
| 11 | The girl's mom's number, hidden in the tape counters. You can ring it from the payphone. | medium |
| 12 | About a dozen rare things, one or two in a run. | small each |

The milk (2) is planted already: in `act1.js`, if she opens the door on the first night, the bowl's been drunk by morning.

## More new nights (Soup asked for them after picking those four, and picked F)
| # | Night | What it is | Where | Size |
|---|---|---|---|---|
| A | The exam | Long division in an empty hall, with 499 pens writing. They stop when you stop. Every answer has 1 left over. | after 8 | small |
| B | The missing night | The card skips a number, and nobody says so. The next night has what you did in it. | around 10 | small |
| C | The evening service | 1991. Her mother asks her to come to church, and this time she can say yes. | between 13 and 14 | large |
| D | The drum game | The arcade at night. The only song left is the jingle, and you have to hit notes that aren't there any more. | after 6 | medium |
| E | Roll call | Names over the loudspeaker in the yard, and somebody answers to yours before you do. | after 5 | medium |
| F | The form | The school nurse's questionnaire. If you're honest, somebody really helps. | after 7 | small |
| G | The laundry | Sorting clothes by name. They get smaller. | after 7 | medium |
| H | Sunday again | The Sunday before night 9, word for word, with one person fewer each time. | after 9 | small |
| I | Behind the camera | You're the girl, filming the tapes. The odd pauses you've heard are her listening to the door. | after 8 | large |
| J | The goats | Bright day on the steppe. You take out twelve and count thirteen. | between 11 and 12 | large |

### F, the way Soup wants it
Somebody has reported Khan for being mentally unwell, and the school counselor has to check up on her. The rest is Claude's:
- She won't say who it was. The tapes have taught the player to test people, so they'll test her, and by all four rules she's real.
- The girl on the tapes told the nurse, and got a leaflet about sleep (night 4). The counselor knows, and doesn't want to do that again.
- No weights and no amounts on the form.
- Honest: she really helps, and it counts on the last night. If there isn't anybody left who'd come (save 31), she could be the real one at the door.

## Places that don't make sense (Soup asked for these: the corridor night, Mouthwashing, the Backrooms; none picked yet)
Khan narrates them herself, in whispers, and admits that she's losing her mind (Soup). Claude's part: the usual narrator ("you", who turns out to
be the goddesses) goes quiet in these places. That puts "I" in the horror before Clairvoyance, which used to be the first time. Text, with recorded breathing under it.
In her own room nothing moves while you're in it (`HORROR4.md`), and these would be exceptions.

| # | Place | What doesn't make sense | Size |
|---|---|---|---|
| L1 | Four steps | Her bed's four steps from the door, and it gets further away the more you walk toward it. Walk backward and you're there. | small |
| L2 | Down the stairs | The stairs only go down, and the window on each landing is higher up than the last. | medium |
| L3 | One room behind | Her door opens into her room. You keep hearing yourself leave the next one. | medium |
| L4 | The canteen | No walls, only tables. The food gets older the further in you go, and the steam's the way back. | medium |
| L5 | On the ceiling | Her room, upside down. In the corridor everybody's shoes are lined up over her head, so it's her that's wrong. | small |
| L6 | The left turn | The bend on the track doesn't stop, and it gets tighter until it's a corridor. | medium |
| L7 | Too big | Each door handle's higher than the last one, until she's the size of a six-year-old. | small |
| L8 | The labels | She sticks labels on the doors to prove that she's not mad, and finds one that she hasn't stuck up yet. | medium |
| L9 | The wrong doors | One walk with no cuts through the places in her life, further and further back. | large |
| L10 | The log | It scrolls back further than the start of the game. | small |

Each one has a single rule to work out and lasts two or three minutes. Liminal places without a point are what reviewers got bored of (Pools [S]
https://gameindustry.com/reviews/game-review/taking-a-dip-into-the-aquatic-liminal-horror-of-pools). Also looked at, all [S]: House of Leaves
https://en.wikipedia.org/wiki/House_of_Leaves, MyHouse.wad https://en.wikipedia.org/wiki/MyHouse.wad, Mouthwashing's reviews. No interview with its
makers about the corridors turned up.
