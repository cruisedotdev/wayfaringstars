# Khan test saves

Start-of-turn saves along Agnes Khan's career, for testing. Each one plays its turn from the top when it
loads, and a toast says which save it is.

**Load one:** title screen → IMPORT → SAVES → choose the `.wfs` file → pick a slot. Add `?dev` to the URL
for the dev panel (backtick key).

The bot played these runs and made most of the story choices at random. They're kept alive on purpose: Heresy
is held under 35, nobody fails the yearly review, and the bullying doesn't get her expelled, except where the
save is about that. Most are nudged so the thing they test is one click away. They're for testing scenes, not
the balance.

Rebuild them (and this table) after content changes with `node tools/khan-saves.mjs`.

| Save | Date | What to test | State |
|---|---|---|---|
| 00-horror-only | L·MAR 2004 | For people who only want to play the horror. It isn’t a test save, and it’s the one to hand out. A few pages tell the player about the world, Khan and the goddesses, and then they confirm and the first night starts. | oath caviar #21, Heresy 100, night 1 |
| 01-2002-01-program-start | PROLOGUE | The last prologue scene (Room 214), then Early January 2002. | Heresy 8 |
| 02-2002-01-first-dream | E·JAN 2002 | Early January 2002. The first night is the first dream. | Heresy 8 |
| 03-2002-02-first-command | L·FEB 2002 | Late February 2002: Eejee’s first command. Obey it or don’t. | Heresy 2 |
| 04-2002-05-rosebud-breaking | L·MAY 2002 | Rosebud’s about to break. Push her hard and she does. Leave her alone and she runs the Yasuda Kinen in June. | Heresy 2 |
| 05-2002-10-praetor-tenno-sho | L·OCT 2002 | Late October 2002. Praetor hates you enough: she wins the autumn Tennō Shō this month unless you break her. | Heresy 0 |
| 06-2003-01-the-oath | E·JAN 2003 | Early January 2003: go to bed, and tonight they ask you who it’s going to be. | Heresy 0 |
| 07-2003-zange-interrogation | L·APR 2003 | Late April 2003. Zange’s in the room by the river. Go up, and it’s one hard Charisma check, and you only get it once. | oath caviar #37, Heresy 1 |
| 08-2003-09-the-attack | E·SEP 2003 | Early September 2003, and you never turned Zange. Lüft runs at Nakayama this turn. | oath flora #33, Heresy 1 |
| 09-2003-zange-turned | E·AUG 2003 | Zange’s with you now. She does what you tell her, and she doesn’t know yet that no is a word. | oath caviar #21, Heresy 1 |
| 10-2004-luft-romance | E·FEB 2004 | Lüft likes you and can’t stand you (bond 78, rivalry 48). Spend time with her until you can tell her. | oath luft #54, Heresy 9 |
| 11-2004-both-of-them | E·OCT 2004 | You’re with Lüft and Zange. The scenes, evenings, dates and mail for all three of you. In a turn or two you’ll see Lüft and Zange holding hands, and you can push them together or keep them apart. | oath caviar #16, Heresy 2 |
| 11-2004-luft-confesses | E·OCT 2004 | You’re with Zange, and Lüft’s at the door. Talk your way into both (Charisma), or stay with Zange. | oath caviar #16, Heresy 2 |
| 11-2004-zange-confesses | E·OCT 2004 | You’re with Lüft, and Zange’s got something to say about it. Talk your way into both (Charisma), or stay with Lüft. | oath caviar #16, Heresy 2 |
| 11-2004-zange-romance | E·OCT 2004 | Dormitory D, Early October 2004. Zange has learned to say no. (Hands and kisses.) | oath caviar #16, Heresy 2 |
| 12-2004-the-stairs | E·MAY 2004 | Early May 2004. Zange tells you that she’s the one who pushed Lüft down the stairs. Tell Lüft, or hide it. | oath caviar #10, Heresy 2 |
| 13-2004-first-break | E·APR 2004 | Your oath is Lüft, and she’s about to break for the first time. Push her. | oath luft #78, Heresy 6 |
| 14-second-break | E·AUG 2004 | She came back once. She’s about to break again, and that time she doesn’t come back. | oath luft #36, Heresy 9 |
| 15-darley-nearly-chosen | E·MAY 2004 | The red light at 97. One more dream with her, and what she wants from you after that. | oath flight #13, Heresy 26 |
| 16-godolphin-nearly-chosen | L·MAY 2004 | The blue light at 97. One more dream with her. (At the last day with somebody you love, this is an ending.) | oath flight #13, Heresy 28 |
| 17-byerley-nearly-chosen | L·JUN 2004 | The amber light at 97. One more dream with her. (At the last day, this is an ending.) | oath flight #10, Heresy 32 |
| 18-the-prophecy | E·JUL 2004 | Darley’s chosen you: tonight, the prophecy. Say yes and it’s the Holy War. Say no and she never looks at you again. | oath flight #9, Heresy 22 |
| 19-2004-12-graduation | E·DEC 2004 | Early December 2004: the last weeks, graduation, and where you go after it. | oath flora #28, Heresy 9 |
| 20-expelled | L·JUL 2004 | What you did to people has a file with your name on it. This turn, the Director. Then expulsion, and the church. | oath flight #9, Heresy 21 |
| 21-one-win-from-no1 | E·NOV 2004 | Your rival’s number 2 in the world, and she’s racing. The next good result ends the run (Canon). | oath flight #2, Heresy 17 |
| 22-war-start | L·AUG 2004 | The Holy War, first turn: the war map. Pick a place, and give one order a turn. | oath luft #6, Heresy 15, war, danger 6 |
| 23-war-the-judging | E·JAN 2005 | January 2005. One of the people closest to you is waiting to be judged. Go to her. | oath luft #6, Heresy 10, war, danger 55 |
| 24-war-one-house-left | E·MAR 2005 | Three of the four houses have fallen, and the last one’s ready. Strike. | oath luft #6, Heresy 14, war, danger 20 |
| 25-war-high-danger | L·FEB 2005 | They’re at the door (danger 96). One more loud order and it’s over, unless you hide. | oath luft #6, Heresy 7, war, danger 96 |
| 26-heresy-warning | L·FEB 2004 | Heresy at 85: the last warning, this turn. | oath caviar #21, Heresy 86 |
| 27-heresy-95 | E·MAR 2004 | Heresy at 95. Drink, bet, or ignore Eejee, and it comes. Pray, and it doesn’t. | oath caviar #15, Heresy 95 |
| 28-horror-night-01 | L·MAR 2004 | The horror, night 1, in the order that the nights were in before they got shuffled: get up, open your door, get the first tape from the other end of the corridor, and put it in. You can look around while it’s on, and the arrow keys pick an answer. Leave the tab while it’s playing. Let a question run out. | oath caviar #21, Heresy 100, night 1 |
| 28-horror-night-02 | L·MAY 2004 | Night 2: the second tape, and two mails. Your own door won’t be the way you left it. | oath caviar #16, Heresy 100, night 2 |
| 28-horror-night-03 | L·JUL 2004 | Night 3: the third tape, and its correction: listen to what she says and read what’s written. Then a visit. | oath caviar #11, Heresy 100, night 3 |
| 28-horror-night-04 | E·SEP 2004 | A normal day with three invitations in it, the first minute before bed (fill the bowl, or don’t), and then night 4: somebody else’s career. Your own saves are in the list. | oath caviar #11, Heresy 100, night 4 |
| 28-horror-night-05 | E·NOV 2004 | Night 5: the empty academy. The buttons start to knock. Rest the mouse on one for four seconds. | oath caviar #9, Heresy 100, night 5 |
| 28-horror-night-06 | E·JAN 2005 | Race day: you’re under the stands and you can’t find the way out to the track. It’s different every time you load it. There’s a rule in it, a place where you pick the dark way or the lit one, and the archive. Then it’s an ordinary race, and the evening, and night 6: the race that nobody else has come to. (36-horror-race-alone goes straight to that one.) | oath caviar #10, Heresy 100, night 6 |
| 28-horror-night-07 | E·MAR 2005 | The school counselor comes to see her with a form, and there’s a report on the desk. Tell the truth three times out of five and it helps on the last night. Then night 7: EATEN and SLEPT. Wash, and your browser asks for the camera. | oath caviar #10, Heresy 100, night 7 |
| 28-horror-night-08 | E·MAY 2005 | The left turn: run until it’s too tight, and then turn around. Then night 8: a longer corridor, the A/V room, and the fourth tape. Look behind you while it’s on, early and late. Then the letter (type anything), and something to read. | oath caviar #11, Heresy 100, night 8 |
| 28-horror-night-09 | E·JUL 2005 | A Sunday with nothing wrong with it, a walk to the konbini for milk (34-horror-milk goes straight to that), and then night 9: PRAY. Your mouse is recorded until you open the mail. Then it breaks. | oath caviar #12, Heresy 100, night 9 |
| 28-horror-night-10 | L·AUG 2005 | Night 10: it plays itself, with your mouse from night 9. Hold on to the pointer, or hold Space. Afterwards, scroll to the bottom of the log. | oath caviar #12, Heresy 100, night 10 |
| 28-horror-night-11 | L·OCT 2005 | The evening, and night 11: the hallway. (35-horror-hallway goes straight to it.) | oath caviar #12, Heresy 100, night 11 |
| 28-horror-night-12 | L·DEC 2005 | A Wednesday that somebody else is having instead of you, and the canteen afterwards: follow whoever’s in your seat. Then night 12, the blizzard: take one thing out of your room, open your door, and find the table and the pump. (37-horror-blizzard goes straight to it.) | oath caviar #15, Heresy 100, night 12 |
| 28-horror-night-13 | L·DEC 2005 | A drink of water: every door’s bigger than the last one. Then night 13: two things, the walk to your house, and home over the lake. (38-horror-lake goes straight to it.) | oath caviar #15, Heresy 100, night 13 |
| 28-horror-night-14 | L·DEC 2005 | Night 14, and the Friday before it, because you’ve given Flight away. Then three things, the village with nobody in it, and the church. Turn around when you’re told to, or don’t. (39-horror-church goes straight to it.) | oath caviar #15, Heresy 100, night 14 |
| 28-horror-night-15 | L·DEC 2005 | Night 15, the last one. Keep the light out of your room, and do what it says at the top. It stops three times, because somebody’s knocking. Write to her, and see if she keeps all four rules. It’s a different three each time you load it. | oath caviar #15, Heresy 100, night 15 |
| 29-horror-the-door-good | L·DEC 2005 | The last night, with everything done right: you gave little away and kept every rule, so there’s a lot in your room to hold the light back with. One of the three knocks is real. Open the door to her for Clairvoyance. | oath caviar #15, Heresy 100, night 15 |
| 30-horror-the-door-bad | L·DEC 2005 | The last night, with everything done wrong: you gave your things away and broke every rule, so the light starts a long way into your room. Open the door to the wrong one, or run out of floor. | oath caviar #15, Heresy 100, night 15 |
| 31-horror-nobody-comes | L·DEC 2005 | The last night, and there’s nobody left who’d come for you. All three knocks are theirs. Hold out until morning. | oath caviar #15, Heresy 100, night 15 |
| 31-horror-only-the-counselor | L·DEC 2005 | The last night, and all your friends have stopped coming, but you told the school counselor the truth. One of the three knocks is hers. | oath caviar #15, Heresy 100, night 15 |
| 32-2005-10-last-months | E·OCT 2005 | Early October 2005, and nobody’s first yet. Three months to the last day. | oath flora #27, Heresy 33 |
| 33-2005-12-the-last-day | L·DEC 2005 | Late December 2005, the last day. No canon, no war: the rite (Offerance), unless a goddess has chosen you. | oath flora #35, Heresy 20 |
| 34-horror-milk | E·JUL 2005 | Straight to the milk run: two streets to the konbini at three in the morning, buy a carton, and walk home. The way home’s different whenever you load it. There’s a van in the parking lot on about half of them. | oath caviar #12, Heresy 100, night 9 |
| 35-horror-hallway | L·OCT 2005 | Straight to night 11, and the hallway. It’s different every time you load it: how long it is, what’s in it, how much goes wrong, and whether there’s a morning in the middle of it. Some of them have the long dark part with the lamp, so load it again if yours doesn’t. Let go of the mouse in there (Esc), and take it to the top right. | oath caviar #12, Heresy 100, night 11 |
| 36-horror-race-alone | E·JAN 2005 | Straight to the race on night 6. Look back four times, and look at what’s past the hedge when you do. Or don’t look, and slow down until she catches up. | oath caviar #10, Heresy 100, night 6 |
| 37-horror-blizzard | L·DEC 2005 | Straight to night 12, the blizzard. | oath caviar #15, Heresy 100, night 12 |
| 38-horror-lake | L·DEC 2005 | Straight to night 13: your house, and home over the lake. | oath caviar #15, Heresy 100, night 13 |
| 39-horror-church | L·DEC 2005 | Straight to night 14: the village with nobody in it, and the church. | oath caviar #15, Heresy 100, night 14 |
| 40-horror-darley-run | L·MAR 2004 | The first night of Darley’s run. The nights are shuffled, and they’re different every time you load it. | oath caviar #21, Heresy 100, night 1 |
| 41-horror-godolphin-run | L·MAR 2004 | The first night of Godolphin’s run. The nights are shuffled, and they’re different every time you load it. | oath caviar #21, Heresy 100, night 1 |
| 42-horror-byerley-run | L·MAR 2004 | The first night of Byerley’s run. The nights are shuffled, and they’re different every time you load it. | oath caviar #21, Heresy 100, night 1 |
| 43-horror-second-run | L·MAR 2004 | The first night, as if you’d played it before. The last time was Darley’s, and you let Flora in, and she wasn’t real. They bring that up, there are pages in your own handwriting under your pillow, and on the last night they try Flora first. | oath caviar #21, Heresy 100, night 1 |
| 44-horror-race-indoors | E·MAR 2005 | Straight to the race that goes indoors. | oath caviar #10, Heresy 100, night 7 |
| 45-horror-festival | E·MAR 2005 | Straight to the festival. | oath caviar #10, Heresy 100, night 7 |
| 46-horror-musical-chairs | E·MAR 2005 | Straight to musical chairs. | oath caviar #10, Heresy 100, night 7 |
| 47-horror-treasure-hunt | E·MAR 2005 | Straight to the treasure hunt. | oath caviar #10, Heresy 100, night 7 |
| 48-horror-ghost-stories | E·MAR 2005 | Straight to the ghost stories. | oath caviar #10, Heresy 100, night 7 |
| 49-horror-aquarium | E·MAR 2005 | Straight to the aquarium. | oath caviar #10, Heresy 100, night 7 |
| 50-horror-sea-upstairs | E·MAR 2005 | Straight to the sea upstairs. | oath caviar #10, Heresy 100, night 7 |
| 51-horror-long-ward | E·MAR 2005 | Straight to the long ward. | oath caviar #10, Heresy 100, night 7 |
| 52-horror-humming | E·MAR 2005 | Straight to the humming. | oath caviar #10, Heresy 100, night 7 |
| 53-horror-exam | E·MAR 2005 | Straight to the exam. | oath caviar #10, Heresy 100, night 7 |
| 54-horror-fire-drill | E·MAR 2005 | Straight to the fire drill. | oath caviar #10, Heresy 100, night 7 |
| 55-horror-trench | E·MAR 2005 | Straight to the trench. Three of its six events are in it, and they’re different every time you load it. | oath caviar #10, Heresy 100, night 7 |
| 56-horror-staircase | E·MAR 2005 | Straight to the staircase. | oath caviar #10, Heresy 100, night 7 |
| 57-horror-lost-and-found | E·MAR 2005 | Straight to lost and found. | oath caviar #10, Heresy 100, night 7 |
| 58-horror-day-before-the-fair | E·MAR 2005 | Straight to the day before the fair. | oath caviar #10, Heresy 100, night 7 |
