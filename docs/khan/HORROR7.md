# The horror, seventh pass

Soup's picks of Dec 24 2026, out of the proposals in `research/horror_slow.md`, and the answers to one round of questions.
Settled: don't re-ask. Where this and the earlier passes disagree, this one wins. `HORROR2.md` §3 (the limits) holds.

**There was an eighth pass after it, `HORROR8.md`, and that one wins over this.**

## 1. Asked for
- A minute in her room before every night, with one thing different each time that's never pointed out.
- The bowl of milk. She fills it, it's empty in the morning, and she's been drinking it herself.
- The interface loses things for good. The normal days bring them back for a while.
- The jingle turns up in ordinary places and wears out.
- Somebody reports Khan for being mentally unwell, and the school counselor has to check up on her.
- Places that make no sense, narrated by Khan in whispers as she admits that she's losing her mind:
  - **Too big**: every door handle's higher than the last.
  - **The log**: it goes back further than the game does.
  - **The canteen**, joined to the Khan who isn't her: she's further away at first, she stands up when you get close and walks into the fog, and you have to find the way out.
  - **The left turn**: the bend on the track that gets tighter.
  - **The wrong doors**, inside the corridor night, with no cuts. Turns, T-junctions, anything that disorients.
- One light jumpscare in all of it, with no sound and no glitch. (A coat hanger moving right behind you.)

## 2. Answered
| Question | Answer |
|---|---|
| One long walk, or spread out? | Spread out. Only the wrong doors go into the corridor night. |
| Who reported her? | Her closest friend: whoever would really come on the last night. The counselor won't say, and the friend admits it in Clairvoyance. |
| Can the counselor be the real one at the door? | Yes, if there's nobody left who'd come and Khan was honest with her. |
| How lost can you get? | Lost, with quiet help. There's a rule to work out, and after about two minutes a sound or a whisper points the way. |

## 3. Claude's own calls
Nobody's approved these one by one. Change any of them freely.

| # | Subject | Decision |
|---|---|---|
| 1 | Order | On a night with more than one part: the normal day or the strange place, then the minute before bed, then the night. `horror_mech.js` `BEFORE` has the list. |
| 2 | Where each one went | Night 4: Thursday. 7: the counselor's form. 8: the left turn. 9: Sunday. 10: the log, at the end of the night. 11: the wrong doors. 12: Wednesday and the canteen. 13: Too big. 14 or 15: Friday, if a friend's been given away. |
| 3 | Too big is before night 13 | That's one past "5 to 12". It ends with her small and out in the snow, and the next night she's six and in the box. |
| 4 | The bedtime minute | Nights 4 to 14 (`horror/evenings.js`, `ui/khan/evening.js`). Fill the bowl or don't, look around, lie down. What's different: her boots next to the bed, chalk marks around the chair, the other bed turned down, a fourth figure on the shelf, a child's coat, the room the wrong way around, milk on a floor that's too long, one boot, no window, the box from her own house, a second door. |
| 5 | The milk | She drinks it asleep, and the last night says so. If she filled it on fewer than half of the nights she's weak: one question fewer at the door, and the room won't stay level. The goddesses only noticed last week, and they'd like to know who's been waking her up. Nobody answers that. |
| 6 | What the interface loses | Date (5), the key hints (6), her name (7), the lines around the windows (8), who's talking when it's her (9), the game's name (10), the word on CONTINUE (11), who's talking at all (13). Nothing stops working, a screen reader still gets all of it, and the normal days put it all back. None of it in Gentler horror. |
| 7 | The jingle | Flora's oven (Thursday), the radio in the empty canteen (night 5), the counselor's phone, the radio in the kitchen that shows the way out (Wednesday), and Khan humming it (after Too big). Each one's more worn than the last. |
| 8 | The counselor | Ms. Sakuma. About fifty, a bad hip, a cardigan done up one button out. She burns her toast, and her watch has stopped. She passes all four rules, so she's real. |
| 9 | The form | Four real questions and one more at the end. Three honest answers out of five and she stays until four o'clock while Khan sleeps, she gives her own number, it's worth a question at the door, and she comes herself if there's nobody else left who would. |
| 10 | The mother's questions | They come out of the same voice in the middle of the form, and the paper's only got four questions on it. Nobody explains it. |
| 11 | Who's talking | In the strange places there's no "you". Khan whispers to herself (`ui/khan/whisper.js`), and her breathing's the CC0 recording from training tape 3. |
| 12 | How far gone she is | The bend: "I've counted it wrong." The log: "I can't tell if this is really here." The doors: "There's something wrong with me." The canteen: "I don't know where I am." Too big: "I'm losing my mind," which is the only thing that opens the last door. |
| 13 | The rules | Bend: turn around, the gate's right behind you. Doors: follow the prints of one boot and one bare foot. Canteen: the food's hotter near the way out, and the other Khan always goes the wrong way. |
| 14 | The help | After about two minutes: the gate beeping behind her, one boot and one bare foot walking on ahead, the radio and the smell of rice. |
| 15 | The hanger | In the changing room behind a cupboard door, night 11. It's followed her down the rail, and it's in front of her face when she turns around. It swings and stops. No sound, no glitch, and nobody mentions it. It isn't there in Gentler horror, and it doesn't swing with less motion on. |
| 16 | The log | It's the game's own, newest first. Under the first entry there's more: the goats, one blank day in January 1992, the night she was born, and one before that. CLOSE works the entire time. When she gets to the bottom there's a new one at the top. |
| 17 | Who told | Whoever would really come to her door. In Clairvoyance she says it herself if she's in the chair, and if it's somebody else Khan finds out from the card on some flowers. |

## 4. How the joined-up places work
`ui/khan/maze.js` joins pieces from `halls.js` end to end with no cut. She's always in the middle of her own piece, and
the next ones are drawn through their doorways, so they never have to fit in one building. What's behind her can be
swapped as long as it's out of sight. `doors.js` (night 11) and `toobig.js` are lists of pieces for it. `lunch.js`
(tables that go on forever) and `bend.js` (a track that gets tighter) do the same trick their own way. Each one has a
version in words for when there's no 3D.
