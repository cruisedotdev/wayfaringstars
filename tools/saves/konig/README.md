# König test saves

Start-of-turn saves along König's career, for testing. Each one plays its turn from the top
when it loads, and a toast says which save it is.

**Load one:** title screen → IMPORT → SAVES → choose the `.wfs` file → pick a slot. Add `?dev` to
the URL for the dev panel (backtick key). It has ±20 buttons for every house, Pressure, Honor, the
treasury and the front, plus energy, money, stats and "jump: late Dec". (The treasury moves in steps of 100: it's in thousands of euros.)

The bot played these runs and made most story choices at random, so who König ended up with and
what Lüft did vary from save to save (columns below). The runs are kept alive on purpose (the
houses held 3 points over the year's minimum and Pressure under 60; after the Program, the average
held under 84 so the deadline save exists), Zange's route is steered, and every run says no to Heinrich's offer, for the war and rehab
saves. They're for testing scenes, not the balance. Rebuild them after content changes with
`node tools/konig-saves.mjs`. They come out the same every time.

| Save | Date | What to test | State |
|---|---|---|---|
| 01-2002-01-program-start | the last prologue scene | the prologue's end (Spießkönig, shorter), Tracen, the cohort, the first session and its motion, the houses' first races | Pressure 8 |
| 02-2002-first-house-race | Early April 2002 | the 3-turn and 1-turn house race warnings, the race day lock, the heartbeat at the gate | avg 60.0, Pressure 3 |
| 23-2002-parcae-meet | Early February 2002 | Parcae in the data room this turn or the next (he’s always met now). Then Socialize → Parcae | avg 58.9, Pressure 6 |
| 24-parcae-hint | Late May 2002 | a house race this turn, Parcae set to 41: race it, and THE READ puts his hint up before every move, in green, and marks three or four squares, one of them right. (Or Socialize with him first: the earpiece scene, where he says he’ll help) | avg 61.1, Pressure 3 |
| 18-2002-venus-phone | Early January 2003 | Venus met at a race: Socialize → Venus is a phone call (BY PHONE), her mail | avg 69.6, Pressure 0 |
| 03-2002-12-year-minimum | Early December 2002 | the 55% minimum at Late December, the new year | avg 67.4, Pressure 2 |
| 19-2003-pressure-48 | Early March 2003 | Pressure set to 48: the next rise past 50 plays the heartbeat, then races and the room go worse | avg 70.6, Pressure 48 |
| 25-parcae-answer | Early June 2003 | a house race this turn, Parcae set to 81: race it, and in THE READ he tells you every move and marks the one square. (Or Socialize with him first: the scene where he stops hinting) | avg 72.0, Pressure 0 |
| 04-2003-07-mother | Early July 2003 | the death fax (Late July, a heartbeat), the oath, the funeral, the study | avg 71.5, Pressure 18 |
| 05-2003-08-succession-attack | Late August 2003 | the succession, the Star Exchange Cup (Zange's attack), the hospital, the first Head session (the vote rules change) | Head, avg 72.1, Pressure 43 |
| 06-2003-10-vote | Early October 2003 | the vote of no confidence (houses lowered to rating 0: majors 62, minors 49) | Head, avg 52.3, Pressure 53, Zange: luft |
| 12-zange-admit | Late November 2003 | Zange found: Room 6 next turn, and the choice (rehab, leash, or neither) | Head, avg 75.7, Pressure 18 |
| 17-zange-rehab | Early December 2003 | Zange taken in to get better: house rules, the voice on the phone, the laundry, Car 4 | Head, avg 69.7, Pressure 21, Zange: rehab |
| 07-2004-06-romance | Early June 2004 | Caviar in Room 216, dates, the Program's last summer | Head, avg 78.0, Pressure 33, Zange: luft |
| 08-2004-12-graduation | Early December 2004 | the 72% minimum, graduation, Lüft's verdict, the hail, the grave, the coronation | Head, avg 80.6, Pressure 38, Zange: luft |
| 16-2004-12-failing | Early December 2004 | pulled under the 72% minimum (to 68): the warning, then The Broken | Head, avg 68.0, Pressure 38, Zange: luft |
| 09-2005-01-home | Early January 2005 | home in Bavaria: the grave, Moka and the Linder chair, European house races, faster decay | Head, avg 80.0, Pressure 33, Zange: luft |
| 22-beowulf-offer | Late February 2005 | House Beowulf set to 88: Heinrich offers to get Venus out of the way this turn. Say no and he asks again in six months; say yes and the war starts without Zange (Venus can’t be saved at Strasbourg) | Head, avg 83.4, Pressure 33, Zange: luft |
| 27-parcae-two-squares | Early October 2003 | a house race in the second half of 2003, Parcae set to 61: THE READ shows his hint and only two squares in green, one of them right | Head, avg 71.6, Pressure 53, Zange: luft |
| 26-2005-parcae-home | Early March 2005 | home in Bavaria, Parcae set to 60: he followed her onto the study computer. Socialize → Parcae | Head, avg 81.9, Pressure 28, Zange: luft |
| 10-2005-04-king-george | Early April 2005 | Müller's tapes on Venus, the squire, the King George summer | Head, avg 82.8, Pressure 26, Zange: luft |
| 11-2006-05-deadline | Early May 2006 | 3 turns to the 95% deadline: the warnings, then an ending (this run is short of 95) | Head, avg 83.1, Pressure 1, Zange: luft |
| 13-2005-war-order | Early February 2005 | Zange on the leash. Socialize with her until she asks for a name (50% each time), say Venus: the war | Head, avg 81.6, Pressure 55, partner Caviar, Zange: leash |
| 14-war-strasbourg | Early May 2005 | the talks have failed: Strasbourg next. Go back for Venus (peace in seven months) or go to the car. The massacre’s music starts with the shooting, and the war’s loop comes in after it | Head, avg 83.6, Pressure 7, partner Caviar, Zange: leash |
| 15-war-month-3 | Late August 2005 | three months in: the War Map with the council (orders, knights, squires), funding, Go to the Front, the wire in THIS MORNING. The war’s music loops under everything but a racer’s theme | Head, avg 84.0, Pressure 16, partner Caviar, Zange: leash, front 58 |
| 20-war-at-reims | Late August 2005 | the front set to 99: the next good turn takes Reims, then the aftermath (terms, The Hague, Frankfurt, the parade) and The Kaiser | Head, avg 84.0, Pressure 16, partner Caviar, Zange: leash, front 99 |

Endings you don't reach by playing on from these are quicker to see with `node tools/endings.mjs`,
which plays every ending.
