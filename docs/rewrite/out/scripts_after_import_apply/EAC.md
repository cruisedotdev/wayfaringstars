# EAC · js/engine/actions.js · Hub actions: training, rest, socializing, outings, shifts, clinic, bets

## Notes for the author
- Labels and descriptions on the hub buttons are kept (study 10: never cute on a button pressed 300 times). "Socialize" stays because the evening already has "See someone".
- Rewritten: the one-line vignettes that play after a day action (training, rest, outings, shifts, the noise line). They say what you actually do, with a number or an object where it fits, and Lüft's ears where something is loud.
- Training lines get joined in code: facility line + "X trains beside you." + the friend line + the riverbank line + the noise line. Each piece still ends on a full stop so the joins read right.
- Banned formula fixed: "Another day in bed. It doesn't help the way it did." (the "X. It doesn't help." two-beat, study 14.4).
- Spelling: "metre", "practise" and "queue" are now "meter", "practice" and "line".
- "Konbini" gets its gloss in the shift line.
- Question for you: the willpower facility is called "The Wall". In Bavaria "the Wall" is the squires' punishment run. Same name on purpose? If not, "The Ice Bath" or "Wall Sits" would do. I left it.

### Fix pass
- The ramen shift line lost "until your fingers go wrinkly", to match how you cut the training lines.

### Round three
- Somewhere quiet and Into town now give their effect and price (the night district line is yours). Work a Shift says it raises stress. Clinic, when injured, says it heals two turns faster and lowers stress.
- Your "Only helpful when injured." doesn't match the code: uninjured, the clinic gives Energy +10 and Stress −20 (¥15,000 after the Program, free during it). Either the line or the code should change.


## FACILITY · training facilities
⟨One line plays at random when you train that stat. Names show in the TRAIN panel.⟩
[=EAC-0019] NAME: Sprint Track
[EAC-0019b] Gate drills, to stop yourself from flinching.
[EAC-0019c] Flying 200-meter sprints down the home straight.
[=EAC-0020] NAME: Pool & Long Loop
[EAC-0020b] Lengths in the pool, fifty meters at a time.
[EAC-0020c] Two laps of the long loop behind the dorms.
[=EAC-0021] NAME: Hill & Weights
[EAC-0021b] Hill repeats up the bank behind the track.
[=EAC-0021c] Squats and deadlifts in the weight room.
[=EAC-0022] NAME: The Wall
[EAC-0022b] Wall sits, held until you shake.
[EAC-0022c] Cold-water drills, where you sit in an ice bath up to your ribs.
[=EAC-0023] NAME: Film Room
[EAC-0023b] Race tape, frame by frame. The runners look strong.
[EAC-0023c] Pace charts and positioning.
[=EAC-0024] NAME: Media Room
[EAC-0024b] Mock press conferences, with a first-year playing the reporter. She kind of sucks at it.
[EAC-0024c] A fan event where you realize you have a surprising amount of oshi-admirers.

## hubModel · hub buttons
⟨The day actions on the hub, with their descriptions and lock reasons.⟩
[=EAC-0067] partners-${s.seed}-${s.absTurn}
[=EAC-0109] LABEL: Train
[EAC-0109b] DESC: Train your main stats.
[=EAC-0110] Injured (${s.injury.name})
[=EAC-0113] LABEL: Rest
[EAC-0113b] DESC: Restores energy, lowers stress.
[=EAC-0122] Unavailable
[=EAC-0124] LABEL: Socialize
[EAC-0124b] DESC: Spend the turn with someone.
[=EAC-0124c] You don’t know anyone yet
[=EAC-0126] LABEL: Go Out
[EAC-0126b] DESC: Leave for a while.
[=EAC-0128] LABEL: Somewhere quiet
[EAC-0128b] DESC: A shrine, the riverbank or the library. Lowers stress the most. ¥1,000.
[=EAC-0129] LABEL: Into town
[EAC-0129b] DESC: Arcades, cafés and karaoke. Lowers stress. ¥6,000.
[=EAC-0131] LABEL: The night district
[EAC-0131b] Bars and betting halls. Easy to find trouble here.
[EAC-0131c] Betting halls and bars. Easy to find trouble here.
[=EAC-0134] LABEL: Race
[=EAC-0134b] DESC: Enter a race this turn.
[=EAC-0134c] Nothing you can enter this turn
[=EAC-0135] LABEL: Work a Shift
[EAC-0135b] DESC: Earn some money. Costs energy, raises stress.
[=EAC-0138] LABEL: Clinic
[EAC-0138b] Heals your injury 2 turns faster. Lowers stress.
[EAC-0138c] Only helpful when injured.
[=EAC-0144] LABEL: Retire
[=EAC-0144b] DESC: Stop racing for good. This ends the game.
[=EAC-0161] LABEL: Summer Camp
[EAC-0161b] DESC: Raises two stat ceilings.
[=EAC-0161c] REASON: You can’t afford a camp

## TRAIN · resolving a training session
⟨Failure line, injury names, then the add-ons joined onto the facility line.⟩
[EAC-0194] Halfway through, your legs stop listening. Fuck.
[=EAC-0195] Pulled hamstring
[=EAC-0195b] Shin splints
[=EAC-0195c] Twisted ankle
[=EAC-0195d] Strained calf
[=EAC-0201] ${partners.map((id) => game.name(id)).join(' and ')} ${partners.length > 1 ? 'train' : 'trains'} beside you.
[=EAC-0208] ${game.name(best[0])} won’t let you quit on a rep, and you don’t.
[=EAC-0211] You can’t pay for the facility, so you train on the riverbank instead.
[=EAC-0214] The noise in here never lets up.
[=EAC-0214b] Every clang lands right behind your eyes.
[=EAC-0215] TRAINING · ${f.name.toUpperCase()}

## REST
⟨plays: Rest. First pair if you're Strained or worse; second pair if you've rested two turns running; otherwise the last three.⟩
[EAC-0230] You lie awake. The ceiling has a crack in it and you follow it for hours.
[=EAC-0230b] You lie awake and listen to the building. You don’t sleep so much as stop moving.
[EAC-0232] Another day in bed. It’s stopped working like it did the first time.
[EAC-0232b] You sleep, wake, sleep. Repetition.
[EAC-0233] You sleep straight through the afternoon with the blanket over your head.
[=EAC-0233b] You do nothing all day, and it helps more than you expected.
[=EAC-0233c] You lie on the floor with the lights off and the curtains shut.
[=EAC-0234] REST

## SOCIALIZE / GO OUT / CAMP
⟨Outing lines play when no outing event fires.⟩
[=EAC-0255] TIME WITH ${game.content.cast[id].short || game.name(id).toUpperCase()}
[=EAC-0268] OUT · ${dest.toUpperCase()}
[=EAC-0268b] QUIET: You walk until the city thins out.
[EAC-0268c] TOWN: You drift through the shopping arcade and spend more than you meant to.
[EAC-0268d] NIGHT: The night district smells like fryer oil and spilled beer.
[=EAC-0283] CAMP · ${c.name.toUpperCase()}
[=EAC-0283b] Two weeks at ${c.name}. ${c.desc}
[=EAC-0285] Summer camp: ${c.name}.

## WORK A SHIFT
[=EAC-0290] A SHIFT
[EAC-0290b] Stocking shelves at the konbini, the all-night convenience store, until midnight.
[EAC-0290c] Washing dishes behind a ramen counter.
[EAC-0290d] Hauling crates of ice and mackerel at the fish market before dawn.

## CLINIC
[EAC-0297] The doctors here are rude.
[=EAC-0300] You’re cleared.
[=EAC-0301] The ${s.injury.name.toLowerCase()} needs ${s.injury.turns} more turn${s.injury.turns === 1 ? '' : 's'}.
[=EAC-0303] CLINIC

## Log lines and bets
⟨Lines for the LOG and the bet ticket.⟩
[=EAC-0316] path:
[=EAC-0323] Unknown action ${sel.action}
[=EAC-0342] You spend the afternoon with ${game.name(id)}.
[=EAC-0351] Entered: ${game.content.calendar.byId[sel.raceId]?.name}.
[=EAC-0352] Withdrawn: ${game.content.calendar.byId[sel.raceId]?.name}.
[=EAC-0355] Paid ${fmtMoney(paid)} off your debt.
[=EAC-0376] Bet ¥${stake.toLocaleString()} on ${row.name} (${row.odds}×) in the ${board.race.name}.
[=EAC-0391] Your bet on ${b.runnerName} came in: +¥${payout.toLocaleString()}.
[=EAC-0391b] ${b.runnerName} finished ${ordinal(place)}. The ticket is worthless now.
