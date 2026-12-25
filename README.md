# Wayfaring Stars

A text-based racing RPG set in the **Wayfaring Stars** AU: houses, bloodlines, the 2002–2004 racing calendar, and the girls who run it. White-on-black terminal windows, glyph art, 17776-style story beats. Non-profit fan work.

> Contains mature themes: addiction (alcohol, gambling), violence, grief, family abuse, self-inflicted hearing loss. Romance is non-explicit.

## Play

It's a static site — no build step, no server code.

```sh
python3 -m http.server 8080     # or: npm run serve
# open http://localhost:8080
```

(Opening `index.html` straight from disk won't work: browsers block ES modules on `file://`.)

**Host it 24/7:** push to GitHub → Settings → Pages → deploy from `main` / root. Saves live in the player's browser (3 slots, autosave every turn) and can be moved between devices with an export code.

## The loop

1. **Pre-enrollment** — 6 prologue chapters of the character's backstory. Choices set starting stats, bonds and flags.
2. **The WS Program** — 3 years at Tracen, 24 turns a year (early/late each month). Each turn: a morning (rested, hungover, slept badly…), one day action (train, rest, socialize, go out, work, race), then an **evening** (see someone, a date, a drink, call home, sleep early, or answer someone who asked for you). Free actions don't use the turn: bets, race entries, the shop, money. A recap closes every month. Year 1: break your maiden + a graded win (or G1 top-3). Years 2–3: two G2/G3 wins or one G1 — or you're expelled.
3. **Post-stage** — expelled racers go solo (no stipend, rough training). Graduates *hail* a house (the old bloodline, Tracen, or — on some paths — no one), which sets stipend, support and inheritance. Race on, internationally, until you retire or age forces it.
4. **The climb** — rolling ranking points: Kantō → Japan → Asia & Middle East → World. Top 3 opens the next tier. The goal is World No.1.
5. **Endings** — each path has many, decided by bonds, stats, races, meters and choices.

Six stats (Speed, Stamina, Strength, Willpower, Intelligence, Charisma) with ceilings that rise with age and events; four aptitudes; running styles; a five-phase tactical race sim against ~550 simulated NPCs.

Underneath:

- **Stress tiers** (Frayed 40+, Strained 60+, Breaking 80+) that make talking, resting and racing harder. G1s and G2s need entering in advance (two months and one), and waiting for the day wears on you. Miss the deadline and a late entry costs a fee.
- **Vices with weight**: hangovers, withdrawal, cravings that hijack a turn, people who notice (and remember the lie), chasing a lost bet, debt with interest.
- **A living cast**: everyone takes their own turns, has moods, goals and opinions of each other, invites you out, sends keitai mail, and has crises you can miss.
- **Romance stages** (Lüft and Khan): Roommates → Thorn in your side → Something there → Together → Steady.
- **Money**: the Program keeps 80% of prize money; post-stage you pay rent. A shop (earplugs, soundproofing, shoes, physio, gifts), money home to Ibaraki, hush money.
- **The inside of her head**: a hidden self-worth that locks some choices in plain sight, a diary, and a voice that isn't anyone.
- **Sound**, synthesized in the browser: a tick voice for each character, interface clicks, cues when mood, stress, money or a bond moves, race calls, and static under every noise quicktime event that rises and falls with the wave. Options → Sound / Voice ticks.
- **Music**: each character has a theme (`assets/soundtracks/`). New Game opens a wall of records, one per path; pull one out and its theme plays. A race plays the theme of its highest world-ranked runner who has one, never your own (the Krönungsrennen always plays König’s), over a bar visualizer; your own theme plays on the ending screen. Options → Music.

## Paths

| Path | Status |
|---|---|
| **Eureka Lüft** — *The Exiled Duchess* | Playable demo, 7 endings |
| **Zugzwang König** — *The New Age King of Europe* | Playable |
| **Agnes Khan** — *Khanate of the Goddesses* | Playable, 11 endings |
| Man O' War, Agnes Flight, Black Caviar | Sealed (planned) |

## Develop

```sh
npm run check     # validate content (speakers, conditions, ids, labels)
npm run endings   # every ending resolves and plays
npm run sim       # headless full playthroughs: crashes + balance readout
node tools/sim.mjs 40 --peaks      # more games, per-game peak ranks
```

Add `?dev` to the URL for a dev panel (press `` ` ``).

- `js/engine/` — UI-agnostic game logic (runs in Node too).
- `js/ui/` — the browser front-end.
- `js/content/` — everything the player reads. See [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md).

## Credits

- Wayfaring Stars AU and its original characters: the project author.
- Font: [VT323](https://fonts.google.com/specimen/VT323) by Peter Hull, SIL Open Font License (`assets/fonts/OFL.txt`).
- Handwriting: [Reenie Beanie](https://fonts.google.com/specimen/Reenie+Beanie) by James Grieshaber, SIL Open Font License (`assets/fonts/OFL-ReenieBeanie.txt`).
- Music: VHS Dreams by Shane Ivers - https://www.silvermansound.com, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Shortened and worn down for the training tapes (`assets/horror/jingle.mp3`).
- Footsteps in snow (`assets/horror/snow.mp3`): recordings by Corsica_S and IgnasD on Freesound, CC0.
- The hand pump in the village (`assets/horror/pump.mp3`): "Manual water pump and metal bucket" from BigSoundBank (no. 0542), CC0.
- Breathing on training tape 3, and Khan’s own (`assets/horror/breath.mp3`): ["Woman, female, inhale, exhale, sigh, breathing"](https://freesound.org/people/SpliceSound/sounds/218311/) by SpliceSound on Freesound, CC0.
- Indoor footsteps, the milk, and the doors (`assets/horror/house.mp3`), all from Freesound and all CC0: ["Footsteps Sneaker Linoleum"](https://freesound.org/people/Kinoton/sounds/546826/) by Kinoton, ["Footsteps, Tile, Male Sneakers, Slow Pace"](https://freesound.org/people/SpliceSound/sounds/170506/) by SpliceSound, ["Barefoot Footsteps On Laminated Wooden Floors"](https://freesound.org/people/puZZelZ/sounds/538596/) by puZZelZ, ["Water pouring into glass bowl 02"](https://freesound.org/people/Rudmer_Rotteveel/sounds/700353/) by Rudmer_Rotteveel, ["Opening Door Handle"](https://freesound.org/people/amholma/sounds/344355/) by amholma, ["Modern Door Handle Turn"](https://freesound.org/people/Sudd/sounds/445802/) by Sudd, ["Door Handle"](https://freesound.org/people/acc71000/sounds/484147/) by acc71000, ["Door Open & Close 2 (Off-Axis)"](https://freesound.org/people/ahriik/sounds/627769/) by ahriik and ["Door Handle Open"](https://freesound.org/people/RutgerMuller/sounds/104020/) by RutgerMuller.
- The screams (`assets/horror/scream.mp3`), cut together from recordings on Freesound, all CC0: ["Monster screams"](https://freesound.org/s/391552/) by gpag1, ["growling zombie"](https://freesound.org/s/221688/) by nigelnix, ["FreakenFurby_Glitch_37"](https://freesound.org/s/90335/) by greysound, ["Glitchy Robotic Vocalizations"](https://freesound.org/s/848756/) by ItsThatRoboGuy, ["Data Corruption 2"](https://freesound.org/s/729585/) by staticpony1, ["Data Corruption Spreading"](https://freesound.org/s/881755/) by Qvantor and ["elaine-growl"](https://freesound.org/s/63668/) by Miselaineous.
- The last night at the door (`assets/horror/door.mp3`), also from Freesound and all CC0: ["Apartment Door Knock"](https://freesound.org/s/828194/) by Ultra-Edward, ["Knock on the door"](https://freesound.org/s/256513/) by HunteR4708, ["label maker"](https://freesound.org/s/430065/) by BeeProductive, ["PaperSlide"](https://freesound.org/s/464302/) by eyesonlegs, ["Fast Paper Rip"](https://freesound.org/s/342541/) by sgrowe, ["Writing On Paper"](https://freesound.org/s/234016/) by rivernile7 and ["Opening a creaking door"](https://freesound.org/s/125957/) by Ryding.
- The corridor on Khan's eleventh night (`assets/horror/hall.mp3`), cut together from recordings on Freesound, all CC0: ["Japanese Wooden Sliding Door with Frosted Glass"](https://freesound.org/s/874658/) by KoimeMatsuchiya, ["Close door on hallway 2"](https://freesound.org/s/434772/) by jakobhandersen, ["Close door on hallway 1"](https://freesound.org/s/434773/) by jakobhandersen, ["door close distant 1"](https://freesound.org/s/478076/) by IanStarGem, ["locked door"](https://freesound.org/s/829092/) by -+Fugu+-, ["dragging chair on concrete floor, wide room 05"](https://freesound.org/s/871017/) by funkysandwich, ["Chair Moving on Wood"](https://freesound.org/s/593180/) by dannydandanshababaloo, ["Wooden Chair Dragged Across Floor 3_3"](https://freesound.org/s/485145/) by Joao_Janz, ["basketball"](https://freesound.org/s/461118/) by vhschool2019, ["Upright Piano Remeau up close XY - G4"](https://freesound.org/s/794463/) by Sadiquecat, ["School Bell Chime"](https://freesound.org/s/662162/) by melokacool, ["Faucet Turned on and off"](https://freesound.org/s/352714/) by Jofae, ["WATR_DRIPPING FAUCET"](https://freesound.org/s/807590/) by Patricio_San, ["Kill Switch (Large Breaker Switch)"](https://freesound.org/s/131599/) by EchoCinematics, ["Circuit Breaker 1 SP"](https://freesound.org/s/130152/) by sribubba, ["Breaker-1"](https://freesound.org/s/404049/) by Deathscyp, ["FXLM neon lights flicker bathroom"](https://freesound.org/s/202612/) by LudwigMueller, ["Old Phone Ring"](https://freesound.org/s/870608/) by CHallSmith, ["Phone, old wired handset, pick up hang up, cu the"](https://freesound.org/s/616840/) by TRP, ["dial_tone"](https://freesound.org/s/80355/) by hyderpotter, ["Shower Curtain Slide"](https://freesound.org/s/344363/) by amholma, ["Open Close Curtain"](https://freesound.org/s/521218/) by shelbyshark, ["sfx_swing_hojdacka"](https://freesound.org/s/387896/) by bajko, ["Fence Rattle 1 Rear"](https://freesound.org/s/189219/) by Starvolt, ["Locker"](https://freesound.org/s/185053/) by justeluis, ["20131203_Closing Locker _ZoomH2nXY"](https://freesound.org/s/209656/) by Soundscape_Leuphana, ["Lockerdoor slamming"](https://freesound.org/s/558857/) by DigPro120, ["Book Drop - 10"](https://freesound.org/s/484906/) by SpaceJoe, ["Books Dropping"](https://freesound.org/s/178611/) by deleted_user_3280201, ["neighbour's footsteps"](https://freesound.org/s/210592/) by Yuval, ["Low Pitch Knocking 1"](https://freesound.org/s/457742/) by Osiruswaltz, ["Ice cracking"](https://freesound.org/s/342546/) by timbreknight, ["hit - glass - window 01"](https://freesound.org/s/406261/) by Anthousai, ["Door Smash 1"](https://freesound.org/s/218890/) by qubodup, ["Door slam - Gun shot"](https://freesound.org/s/266915/) by coolguy244e, ["Metal Boom"](https://freesound.org/s/209772/) by Johnnyfarmer, ["Fox Screams"](https://freesound.org/s/634005/) by Soundburst and ["metalScreech"](https://freesound.org/s/70888/) by spukkin.
- What the corridor sounds like in between, and the wind (`assets/horror/hum.mp3`, `empty.mp3`, `inside.mp3`, `gale.mp3`, and `line.mp3`, which is made out of `empty.mp3`), also from Freesound and all CC0: ["Fluorescent lightbulb hum buzz (Extended)"](https://freesound.org/s/638895/) by Developer_Jake, ["Parking Garage Wind 2"](https://freesound.org/s/516040/) by Filmscore, ["Wind, interior, very slow howling, window, winter"](https://freesound.org/s/576970/) by TRP and ["AMB_Wind_Howling_empty Church close to window_48k"](https://freesound.org/s/557380/) by Tonmeister88.
- More for the corridor, the konbini at night, and the stands on a race day (`assets/horror/more.mp3`, `hums.mp3`, `crowd.mp3` and `night.mp3`), cut together from recordings on Freesound, all CC0: ["laundromat washer washing machine rumble spin"](https://freesound.org/s/454444/) by kyles, ["elevator closing and opening"](https://freesound.org/s/322128/) by vacuumfan7072, ["elevator old doors open and close"](https://freesound.org/s/434571/) by gamedog74, ["Elevator Bell"](https://freesound.org/s/556700/) by NachtmahrTV, ["AutomaticDoor"](https://freesound.org/s/232957/) by ArnyDnD, ["Shop Door Chime"](https://freesound.org/s/879804/) by Qvantor, ["Coins Fall on Table Free"](https://freesound.org/s/842173/) by AardsReal, ["11 - coins on a table"](https://freesound.org/s/419469/) by 14G_Panska_Vagnerova_Adela, ["fridge door"](https://freesound.org/s/209533/) by jackjames_tomknevitt, ["Folding chair"](https://freesound.org/s/852927/) by randbsoundbites, ["Real Trumpet Fanfare 2"](https://freesound.org/s/855458/) by qubodup, ["iron gate 1"](https://freesound.org/s/621169/) by ibrizie, ["Metal gate opening and closing"](https://freesound.org/s/767058/) by ThabzMalik, ["Body Hitting Wooden Door"](https://freesound.org/s/211450/) by FlatHill, ["WashingMachineSpinning"](https://freesound.org/s/351506/) by hansfbaier, ["Fridge, freezer, hum, convenience store, shop"](https://freesound.org/s/616829/) by TRP, ["Vending Machine Hum"](https://freesound.org/s/730438/) by HECKFRICKER, ["Inside the elevator while moving"](https://freesound.org/s/723108/) by nomerodin1, ["Fire in the stove"](https://freesound.org/s/532191/) by mcmikai, ["ANALOG TV Static"](https://freesound.org/s/870607/) by CHallSmith, ["Twin Bell Alarm Clock Continuous Ringing"](https://freesound.org/s/743963/) by cryptidcat, ["Alarm Clock, Mechanical Buzzer"](https://freesound.org/s/870474/) by CHallSmith, ["kettle.whistle"](https://freesound.org/s/322953/) by crharvey12, ["Vacuum cleaner"](https://freesound.org/s/271460/) by bdunis4, ["Kitchen extractor fan"](https://freesound.org/s/472881/) by bolkmar, ["radio_static"](https://freesound.org/s/161083/) by jascha23, ["Washing hands"](https://freesound.org/s/257960/) by FillSoko, ["Wall Clock Ticking"](https://freesound.org/s/830193/) by Filmscore, ["CRWDReac-SOCCER_Millerntor Stadium Crowd Reaction"](https://freesound.org/s/829456/) by itmightgetloud, ["Atmo_Quiet_Street_Night"](https://freesound.org/s/403489/) by LamaMakesMusic and ["Crickets At Night - Raw sound"](https://freesound.org/s/522299/) by Defelozedd94.
- The town's loudspeakers, the railroad crossing, the van, and the rest of the walk home from the konbini (`assets/horror/town.mp3` and `town2.mp3`), cut together from recordings on Freesound, all CC0: ["Hatoyama Chime 4:55pm"](https://freesound.org/s/812140/) by mateo2322, ["PA message near mt fuji"](https://freesound.org/s/262429/) by jatten, ["Train passes by (near)"](https://freesound.org/s/141274/) by OroborosNZ, ["landline phone 3"](https://freesound.org/s/723325/) by Anonio82, ["Frogs at Night - Lots of Them"](https://freesound.org/s/687212/) by Traviow, ["Confluence of Concrete Drainage Channels"](https://freesound.org/s/885092/) by hoshisato, ["Japanese Railway Level Crossing Electronic Beeping Loop"](https://freesound.org/s/650317/) by JotrainG, ["Van Engine Start then Idle"](https://freesound.org/s/842194/) by joeffl, ["Vehicle_Car_Peugeot_308_Idle_Exterior_Loop_Mono_02"](https://freesound.org/s/522225/) by Nox_Sound, ["Electrical mechanism (small chain motor)"](https://freesound.org/s/869543/) by xkeril, ["Water Dripping in Cave"](https://freesound.org/s/177958/) by Sclolex, ["Tunnel_1(rain, dripping water, wind)"](https://freesound.org/s/475476/) by o_ciz and ["street lamp incandescent electric hum before all LEDs"](https://freesound.org/s/637854/) by kyles.
- The car alarm in the parking lot (`assets/horror/horn.mp3`), cut down and slowed to a stop at the end, from ["230707 Car alarm horn honks, roof, EM272s Toronto 12pm"](https://freesound.org/s/717865/) by TRP on Freesound (CC0).
- The cart and the eggs in Khan's last ending (`assets/horror/cart.mp3`, `eggs.mp3`): ["Hospital food cart wheeled"](https://freesound.org/people/hja/sounds/67286/) by hja and ["Frying an Egg"](https://freesound.org/people/karinalarasart/sounds/541884/) by karinalarasart on Freesound, CC0.
- The Tracen Academy crest on the training tapes (`assets/horror/crest.png`) is from Umamusume: Pretty Derby and belongs to Cygames.
- Race calendar based on the real 2003 JRA graded schedule and international G1s.

Apart from that crest, no art, music or text from any commercial game is used. License: BSD-3-Clause.
