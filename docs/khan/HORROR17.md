# Khan's horror, seventeenth pass: a fair last night, and a different run every time

After the first whole playthrough by a player who wasn't one of Soup's testers. They loved it and want to play it again. §1 is what Soup said, §2 is what Soup picked in seven question dialogs on Dec 26 2026 (don't re-ask). Where this and an earlier pass disagree, this one wins. `HORROR2.md` §3 (the limits) holds.

## 1. What Soup said
> Watching the last night with the lights though, it's clear they have no clue what to do, and that the light minigame is still unfair. We need more time for the people at the door, and for the questions they ask and how you askt to be direct.
>
> Secondly, Ive gotten word they want to replay the horror again. How are ways (deeply think and propose) we can completely randomize it , or atleast large parts of the entire horror sequence, to be nigh-completely different each run?

## 2. What Soup picked
**The last night**
| # | Question | Answer |
|---|---|---|
| 1 | The light while somebody's at the door | It crawls. Nothing new breaks open, and there are about two minutes. |
| 2 | Asking | Notes under the door. You pick a question, it goes under on paper, and her answer comes back in handwriting. No voice. |
| 3 | How sure you can be | Certain, if you use the rules. They're on the screen. (This overrules HORROR16 §1.14.) |
| 4 | The light part | Rounds: light, a knock, light, a knock. Never both at once, and a short break after each visitor. Not picked: practice first, markers with names and arrows, a second chance. |

**Different every run**
| # | Question | Answer |
|---|---|---|
| 5 | Big ideas | One goddess runs it. Nights from a deck. It remembers your last run. Not picked: one twist for the whole run (mirrored, six years old, water, snow indoors). |
| 6 | The first run | Shuffled from the start, too. |
| 7 | In every run | The first tape, the hallway, the church. And the last night: the same night with new details. |
| 8 | The four rules | They stay the same four. What you can ask and what she answers is new each time. |
| 9 | How it remembers | They bring it up. Somebody was here (notes in your own handwriting from the last run, about things that are really coming). They cheat a little (the friend you let in last time is the first one they pretend to be). Not picked: your last Khan on the tapes. |
| 10 | After it | One line: whose run it was, and how many of the nights you've seen. |
| 11 | What goes out first | The last night by itself, then the shuffling, then the new nights in batches. |

**New nights: yes to all 15 of these**
| Whose | Night | What Soup read |
|---|---|---|
| Darley | The race goes indoors | You're running a normal race on turf, and then the course turns left into the school. There are rails down the corridors and grass in the classrooms, and the finish line's in your own room. |
| Darley | The festival | A summer festival at night with all the lanterns on, and it's empty. The prizes at the stalls are things out of your room, and you have to win one back to get out. |
| Darley | Musical chairs | The jingle from the tapes plays, and there's a ring of chairs in a dark hall. When it stops, you sit down. There's one chair fewer each time, they're bigger each time, and the seats are warm. |
| Darley | The treasure hunt | Notes with a child's drawing on them send you all over the school. Each drawing shows the place that you're standing in, a few seconds from now. |
| Darley | Ghost stories | Five beds in a dark common room, and five voices that take turns telling a story. Nobody's in the beds. The last story's about tonight, and you have to finish it. |
| Godolphin | The aquarium | A closed aquarium, and you walk past the glass with only the blue light. One tank looks empty and goes on for minutes. It isn't empty, and you only ever see a part of it. |
| Godolphin | The sea upstairs | It's raining in your room, so you go up to see where it's coming from. The top floor of the dorm is a beach at night, with a ceiling, and the tide's going out. |
| Godolphin | The long ward | You wake up in a hospital bed, in a ward with hundreds of beds. They're all made, and each of them has a chart. Yours is at the far end, and it's been filled in up to next week. |
| Godolphin | The humming | Somebody's humming a lullaby inside the walls. You follow it through the dark, and when it stops, you have to stand still until it starts again. |
| Byerley | The exam | One desk with a lamp on it, in a hall with thousands of dark ones. The questions are about you, out of your real save, and the clock's going the wrong way. |
| Byerley | The fire drill | The alarm's going and you follow the green signs with the running man on them. They take you further in, and after a while the man on the signs has stopped running. |
| Byerley | The waiting room | You've got a paper number, and the sign on the wall is thousands away from it. The room goes on around the corner, and so do the chairs. You can wait, or you can go and find the counter. |
| Nobody | The staircase | One staircase, and you're going down. Somebody a few floors above you is going down too, and they stop whenever you stop. The numbers on the floors don't go down. |
| Nobody | Lost and found | You left your umbrella on the train. The counter's in the station basement, one level further down than the sign said, past shelves of umbrellas that go on and on. |
| Nobody | The day before the fair | The school fair's tomorrow and the classrooms are full of cardboard sets. One of them's a corridor, painted very well, and after a while you aren't sure when you left it. |

Soup on taste, in the middle of it: "resuggest more tamer ideas, like milk, or the racecourse you traverse. liminal levels like those are awesome."

Turned down (don't propose again): hide and seek, the stage, tag, the flooded dorm, the rowing boat, the well, dinner's ready, the night watch, the inspection, laps, the night march, roll call, the elevator, the last train, the same room, the crawlspace, the dollhouse, the moving shelves, the parking garage, the laundromat, the parcel, the night pharmacy, the station, the airport, the hotel, the rest stop, the department store, the water park, the office, the museum, the slope, Dormitory D, the ferry.

## 3. The last night, as built
- `ui/khan/tide.js` has four rounds of light: 46, 52, 58 and 36 seconds. After each of the first three there's a knock. The phases are `light`, `come`, `here` and `rest`, and the light and a visitor are never there together. While somebody's at the door nothing comes loose, wherever it's open it crawls (4.5 mm a second), and it leaves enough room to kneel. When she's gone it draws back for nine seconds.
- Visitors stay for 130 seconds (300 with Gentler horror). There's a line when it's down to thirty.
- `ui/khan/notes.js` is the paper. The four rules are four columns, each with two questions that try it, what Khan knows about them, and the answer right under the question. Opening the door and sending her away both ask if you're sure.
- `content/…/horror/ask.js` has 24 questions, six for each rule, and what eight different people would say. Somebody real never breaks a rule. The others break two of the four, or three if Khan's learned enough on the way (`knows`). So asking about all four always settles it, and asking about one or two doesn't. Everybody takes the same time to answer, and they all walk up the hall.
- Who comes, in what order, what can be asked and which rules get broken is made out of `kh.hor.run`, a number that's picked on the first night. Loading the save again doesn't change it.
- What to do next is at the top of the screen the entire night, with where that is (`todo` in `keep.js`). The first time it's one step after the other.
- Somebody who takes seven seconds to react gets through it every time in the simulation, and somebody who does nothing loses in the third round.
