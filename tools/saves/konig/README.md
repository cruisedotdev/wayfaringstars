# König test saves

Start-of-turn saves along König's career, for testing. Each one plays its turn from the top
when it loads, and a toast says which save it is.

**Load one:** title screen → IMPORT → SAVES → choose the `.wfs` file → pick a slot. Add `?dev` to
the URL for the dev panel (backtick key). It has ±20 buttons for every house, Pressure, Honor, the
treasury and the front, plus energy, money, stats and "jump: late Dec". (The treasury moves in steps of 100: it's in thousands of euros.)

The bot played these runs and made most story choices at random, so who König ended up with and
what Lüft did vary from save to save (columns below). The runs are kept alive on purpose (the
houses held 3 points over the year's minimum and Pressure under 60; after the Program, the average
held under 84 so the deadline save exists) and Zange's route is steered for the war and rehab
saves: they're for testing scenes, not the balance. Rebuild them after content changes with
`node tools/konig-saves.mjs`. They come out the same every time.

| Save | Date | What to test | State |
|---|---|---|---|
| 01-2002-01-program-start | the last prologue scene | the prologue's end (Spießkönig, shorter), Tracen, the cohort, the first session and its motion, the houses' first races | Pressure 5 |
| 02-2002-first-house-race | Early April 2002 | the 3-turn and 1-turn house race warnings, the race day lock, the heartbeat at the gate | avg 60.3 |
| 18-2002-venus-phone | Early January 2003 | Venus met at a race: Socialize → Venus is a phone call (BY PHONE), her mail | avg 67.6 |
| 03-2002-12-year-minimum | Early December 2002 | the 55% minimum at Late December, the new year | avg 68.4 |
| 19-2003-pressure-48 | Early March 2003 | Pressure set to 48: the next rise past 50 plays the heartbeat, then races and the room go worse | avg 69.0, Pressure 48 |
| 04-2003-07-mother | Early July 2003 | the death fax (Late July, a heartbeat), the oath, the funeral, the study | avg 70.4 |
| 05-2003-08-succession-attack | Late August 2003 | the succession, the Star Exchange Cup (Zange's attack), the hospital, the first Head session (the vote rules change) | Head, avg 71.9, Pressure 48 |
| 06-2003-10-vote | Early October 2003 | the vote of no confidence (houses lowered to rating 0: majors 62, minors 49) | Head, avg 52.3 |
| 12-zange-admit | Late November 2003 | Zange found: Room 6 next turn, and the choice (rehab, leash, or neither) | Head, avg 73.3 |
| 17-zange-rehab | Early December 2003 | Zange taken in to get better: house rules, the voice on the phone, the laundry, Car 4 | Head, Pressure 60 |
| 07-2004-06-romance | Early June 2004 | Caviar in Room 216, dates, the Program's last summer | Head, avg 76.1 |
| 08-2004-12-graduation | Early December 2004 | the 72% minimum, graduation, Lüft's verdict, the hail, the grave, the coronation | Head, avg 77.2, partner Caviar |
| 16-2004-12-failing | Early December 2004 | pulled under the 72% minimum (to 68): the warning, then The Broken | Head, avg 68.0 |
| 09-2005-01-home | Early January 2005 | home in Bavaria: the grave, Moka and the Linder chair, European house races, faster decay | partner Caviar, avg 77.4 |
| 10-2005-04-king-george | Early April 2005 | Müller's tapes on Venus, the squire, the King George summer | partner Caviar, avg 76.1 |
| 11-2006-05-deadline | Early May 2006 | 3 turns to the 90% deadline: the warnings, then an ending (this run is short of 90) | avg 83.0 |
| 13-2005-war-order | Early February 2005 | Zange on the leash. Socialize with her until she asks for a name (50% each time), say Venus: the war | Venus rivalry set to 75, Pressure 55 |
| 14-war-strasbourg | Early May 2005 | the talks have failed: Strasbourg next. Go back for Venus (peace in seven months) or go to the car | leash |
| 15-war-month-3 | Late August 2005 | three months in: the drawn War Map, funding, the front, the wire in THIS MORNING, the ceremony and diplomacy scenes | front 34 |
| 20-war-at-reims | Late August 2005 | the front set to 99: a good month takes Reims, then the aftermath (terms, The Hague, Frankfurt, the parade) and The Kaiser | front 99 |

Endings you don't reach by playing on from these are quicker to see with `node tools/endings.mjs`,
which plays every ending.
