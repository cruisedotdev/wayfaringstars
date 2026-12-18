# König test saves

Start-of-turn saves along König's career, for testing. Each one plays its turn from the top
when it loads, and a toast says which save it is.

**Load one:** title screen → IMPORT → SAVES → choose the `.wfs` file → pick a slot. Add `?dev` to
the URL for the dev panel (backtick key). It has ±20 buttons for every house, Pressure, Honor, the
treasury and the front, plus energy, money, stats and "jump: late Dec". (The treasury moves in steps of 100: it's in thousands of euros.)

The bot played these runs and made the story choices at random, so who König ended up with
and what Lüft did vary from save to save (columns below). Rebuild the saves after content changes
with `node tools/konig-saves.mjs`. They come out the same every time.

| Save | Date | What to test | State |
|---|---|---|---|
| 01-2002-01-program-start | the last prologue scene | the prologue's end, Tracen, the cohort, the houses' first races (entered for her) | avg 44.8 |
| 02-2002-first-house-race | Early April 2002 | the 3-turn and 1-turn house race warnings, then the race day lock | avg 47.1 |
| 03-2002-12-year-minimum | Early December 2002 | the 50% minimum at Late December, the new year | avg 52.5 |
| 04-2003-07-mother | Early July 2003 | the death fax (Late July), the oath, the funeral, the study | avg 58.2, Caviar stage 2 |
| 05-2003-08-succession-attack | Late August 2003 | the succession, the Star Exchange Cup (Zange's attack), the hospital, the first Head session | Head, avg 58.0 |
| 06-2003-10-vote | Early October 2003 | the vote of no confidence (houses lowered to rating 0: majors 62, minors 49) | Head, avg 52.2 |
| 07-2004-06-romance | Early June 2004 | Caviar in Room 216, dates, the Program's last summer | avg 65.0, Caviar stage 2 |
| 08-2004-12-graduation | Early December 2004 | the 65% minimum, graduation, Lüft's verdict, the hail, the grave, the coronation | partner Caviar, avg 65.2 |
| 09-2005-01-home | Early January 2005 | home in Bavaria: the grave, the coronation, Moka and the Linder chair, European house races | Lüft home |
| 10-2005-04-king-george | Early April 2005 | Müller's tapes on Venus, the squire, the King George summer | avg 67.5 |
| 11-2006-05-deadline | Early May 2006 | 3 turns to the 90% deadline: the warnings, then an ending (this run reaches The Uniter) | avg 85.6 |
| 12-zange-admit | Late November 2003 | Zange found: Room 6 next turn, and the choice (rehab, leash, or neither) | avg 62.4 |
| 13-2005-war-order | Early February 2005 | Zange on the leash. Socialize with her until she asks for a name (50% each time), say Venus: the war | Venus rivalry set to 75, Pressure 55 |
| 14-war-strasbourg | Early May 2005 | the talks have failed: Strasbourg next. Go back for Venus (peace in seven months) or go to the car | leash, Lüft crowned |
| 15-war-month-3 | Late August 2005 | three months in: the War Map, funding, the front, war race days | treasury 242 |
| 16-2004-12-failing | Early December 2004 | under the 65% minimum: the warning, then The Broken | avg 61.2, no partner |
| 17-zange-rehab | Early December 2003 | Zange taken in to get better: house rules, the voice on the phone, the laundry, Car 4 | avg 59.9 |

Endings you don't reach by playing on from these are quicker to see with `node tools/endings.mjs`,
which plays every ending.
