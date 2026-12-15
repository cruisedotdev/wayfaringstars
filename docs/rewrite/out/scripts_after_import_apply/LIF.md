# LIF · js/content/life.js · Day-to-day life: romance stages, mornings, stat milestones, evening flavor

## Notes for the author
- The romance subtitles (LIF-0007b to LIF-0011b) are written for Khan, since on Lüft's path she's the romance. If another path ever uses ROMANCE_STAGES, LIF-0007b (the drum) will need its own line.
- EVENING_TEXT: on Lüft's path core.js overrides sleep, call and the three drink lines, so only the title and "trouble" show from here. They're edited lightly anyway.
- LIF-0084 (Khan's drum) now hits the ear, with no capitals. LIF-0044's aspirin with no note follows the rule that Khan only knows about drinking once she's seen or smelled it, and the line's condition already requires that.
- Milestone cards are kept, except LIF-0094c, which says what reading the pace means before naming the tactic. The mechanics are unchanged.

### Fix pass
- Romance subtitles: “gets under your skin” is now “annoys you”, and Steady's “It's been through the worst of you, and it held” is now “She's seen you at your worst, and she stayed.”
- Metaphors out: the old-coins taste, the pipes that “have something to say”, the building that “hums you under”, the payphone that “eats” your coins.
- Kept “Your head is a struck bell.” for the hangover, since it's pain and noise, and plain.

### Round three
- Milestone cards: "Snap Start" now matches the button, Read the pace lost its flavor sentence, and Small Talk says "New evening option: Introduce two people."


## ROMANCE_STAGES · the romance track's five stages
⟨plays: the stage name and its subtitle, in BONDS and on the full-screen card each time the stage goes up. On Lüft's path this is Khan.⟩

[=LIF-0007] NAME: Roommates
[LIF-0007b] SUB: She drums at five in the morning, and you have to live with her.
[=LIF-0008] NAME: Thorn in your side
[LIF-0008b] SUB: She annoys you, and she’s doing it on purpose.
[=LIF-0009] NAME: Something there
[LIF-0009b] SUB: You notice when she isn’t in the room, and you hate that you notice.
[=LIF-0010] NAME: Together
[LIF-0010b] SUB: Neither of you has a word for it yet, so you’re using “together,” and it makes your face hot every time.
[=LIF-0011] NAME: Steady
[LIF-0011b] SUB: She’s seen you at your worst, and she stayed.

## MORNINGS · how you wake up
⟨plays: one line at the start of every turn, under the morning's label. The first state that matches wins; Lüft's path adds a few of its own (core.js). Lines marked "can hear" only show when she isn't deaf.⟩

### hungover · after a night of drinking
[=LIF-0033] LABEL: Hungover
⟨can hear⟩
[=LIF-0039] Your head is a struck bell. Every sound in the corridor lands twice.
[LIF-0040] You wake up with your shoes still on and a horrible taste in your mouth.
⟨can hear⟩
[LIF-0041] The light through the curtain hurts. So does the radiator, and the birds outside, and your own pulse.
⟨deaf⟩
[LIF-0042] The light through the curtain hurts. Your pulse is thudding in your teeth.
[=LIF-0043] You stand up too fast, and the room tips over to the left and stays there.
⟨together with Khan, she sleeps in your room, and she knows or suspects you drink⟩
[LIF-0044] Khan has left a glass of water and two aspirin on your desk, and no note, and Khan leaves notes for everything, so you know exactly how mad she is.

### shaking · withdrawal
[=LIF-0048] LABEL: Shaking
[LIF-0051] Your hands won’t hold still. You sit on them until they stop, and they don’t stop.
[LIF-0052] You sweat through the sheets, and then the sheets go cold, and you lie in them anyway.
[LIF-0053] Your toothbrush rattles against the cup the whole time you hold it.

### badsleep · stress 60+
[=LIF-0057] LABEL: Slept badly
⟨can hear⟩
[LIF-0061] You lie awake listening to the building settle. Every pipe in the walls is knocking tonight.
⟨can hear⟩
[LIF-0062] A tap is dripping two floors down, and you lie there and count it until the window goes light.
⟨deaf⟩
[LIF-0063] You lie awake in the quiet. It’s worse at night, when there’s nothing to look at but the ceiling.
[=LIF-0064] You fall asleep at four and the alarm goes at six.
[LIF-0065] You slept. Technically. Like, an hour.

### rested · an early night, or a calm stretch
[=LIF-0069] LABEL: Rested
[LIF-0073] You wake up before the alarm, and for a whole minute nothing hurts.
[LIF-0074] Eight hours! You’d forgotten what eight hours does to a person.
⟨together with Khan, she sleeps in your room, can hear⟩
[LIF-0075] Five o’clock. Khan hums the dawn prayer under her breath instead of drumming it, for you, and you fall back asleep to it.

### ordinary · everything else
[=LIF-0079] LABEL: Ordinary
⟨during the Program, can hear⟩
[LIF-0081] An ordinary morning. Rice and miso soup, and the radiator knocking away by the window.
[LIF-0082] You eat breakfast standing up at the window and don’t taste a bite of it.
[LIF-0083] Gray sky over the track. You lace up your shoes.
⟨not together yet, she sleeps in your room, can hear⟩
[LIF-0084] Khan’s drum goes off at five o’clock sharp, three booms, and every one of them goes straight through your pillow and into your skull.
⟨together, she sleeps in your room, can hear⟩
[LIF-0085] Khan hums the dawn prayer, sitting on the edge of your bed. She hasn’t touched the drum in weeks.
⟨together, she sleeps in your room, deaf⟩
[LIF-0086] Khan signs the dawn prayer at the shelf, slowly, turned so you can follow along.

## MILESTONES · stat milestone cards
⟨plays: a card, once, the first time a stat crosses its line. It unlocks what the line says.⟩

[=LIF-0094] TITLE: READ THE PACE
[=LIF-0094b] SUB: Intelligence B
[LIF-0094c] DESC: New race tactic in the early and middle stages: Read the pace.
[=LIF-0095] TITLE: BREATHE
[=LIF-0095b] SUB: Willpower B
[LIF-0095c] DESC: New way out of cravings: Breathe it down. Always works. Costs energy.
[=LIF-0096] TITLE: SNAP START
[=LIF-0096b] SUB: Speed B
[LIF-0096c] DESC: New gate tactic: Snap Start.
[=LIF-0097] TITLE: SHOULDERS
[=LIF-0097b] SUB: Strength B
[=LIF-0097c] DESC: New final-corner tactic: Force a lane.
[=LIF-0098] TITLE: SECOND WIND
[=LIF-0098b] SUB: Stamina B
[=LIF-0098c] DESC: New middle-stage tactic: Second wind.
[=LIF-0099] TITLE: SMALL TALK
[=LIF-0099b] SUB: Charisma E
[LIF-0099c] DESC: New evening option: Introduce two people.

## EVENING_TEXT · one line of flavor for each evening option
⟨plays: one line when you pick an evening option. Plain lines only (the engine can't gate them). Lüft's path replaces sleep, call and the three drink lines with its own (core.js), so on her path only the title and "trouble" show from here.⟩

[=LIF-0104] TITLE: EVENING
⟨sleep⟩
[=LIF-0105] You’re in bed by nine with the light off.
[LIF-0105b] Lights out early. You fall asleep to the building humming.
⟨call home⟩
[LIF-0106] The payphone in the lobby goes through your ten-yen coins fast.
⟨drink at the machine⟩
[=LIF-0107] The machine behind Dormitory B hums at fifty hertz. The can is very cold.
⟨go looking for trouble (Numb only)⟩
[LIF-0108] You walk until four in the morning and nothing much happens, except you come home with somebody else’s lighter in your pocket and no memory of how it got there.
⟨drink at the bar⟩
[=LIF-0109] Six stools and a bartender who doesn’t ask.
⟨drink in your room⟩
[=LIF-0110] You drink in the dark with the window open, so the room won’t smell of it.
