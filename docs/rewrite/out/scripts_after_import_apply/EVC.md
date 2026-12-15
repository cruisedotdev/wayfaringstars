# EVC · js/content/events_common.js · Common events: outings, cravings, training, rest, betting, debt, ranks, the racing paper

## Notes for the author
- Glossed at first mention: omikuji, karaoke box, the off-track betting hall, pachinko, physio. The bar lines and the betting lines keep their numbers and effects.
- On Lüft's path THE PULL (crave.alcohol) is replaced by story.js's craving scene, so it reads path-neutral.
- Most choices are kept word for word. EVC-0157 keeps the Akademi line.
- STOPWATCH gets two new lines (Lüft: "I'm gonna puke." / Hisame: "Puke after. Again, kid.").
- The library woman in teal silks (EVC-0037) runs with her mouth shut, "the same way you run", so the kinship is said plainly.
- News in the racing paper's register. Gentildonna's fencing line now says "Kantō fencing world" with the macron. Vodka/Daiwa, Opera O and Fenomeno keep their facts, and Fenomeno gets the macron in Tennō Shō.
- NO ONE ABOVE (EVC-0270/0271) is now about the quiet at the top, which is a good thing for Lüft.

### Fix pass
- About fifteen similes and wry tails are gone (the fish tanks, the oiled hips, the pinball chest, the storm under the kitchen table, “out of pure spite”, the claw “doing it on purpose”). The game center keeps one: your back teeth ache “like you bit down on foil”.
- Premises made plain: the debt collector opens “A man in a suit is waiting outside your door.” Gentildonna's “the fencers are nervous” punchline is cut. Vodka and Daiwa's muddy boots are gone: they turn the photographer away, so the paper runs old photos. Fenomeno's item says who she is first, and her quote is just “Keep it moving, please!”
- The collector's failed-refusal line was “He makes sure you'll remember him.” Now he twists your hand until you're on your knees, which is what the bruised hand comes from. Check it isn't too much.
- NO ONE ABOVE now says “You always thought being number one would be loud, all crowds and cameras. It's quiet.”

## out.shrine · SHRINE STEPS
⟨plays: sometimes when you go out somewhere quiet; at most every 6 turns. One of three fortunes at random.⟩

[=EVC-0010] TITLE: SHRINE STEPS
[EVC-0012] A tiny shrine sits squeezed between a laundromat and a parking lot. Somebody keeps it swept, though you never see who.
[EVC-0013] You buy a fortune for a hundred yen, an omikuji, a paper slip rolled up tight.
⟨random, variant 1⟩
  ⟨WIL +6⟩
  [=EVC-0015] ~ 小吉, small blessing: "What you lost will not come back the way it was."
  [NEW] You think about your ears, and fold it into your wallet anyway, because at least it’s honest.
⟨random, variant 2⟩
  ⟨stress −6, INT +4⟩
  [=EVC-0016] ~ 末吉, future blessing: "Wait. The road will come around to you."
⟨random, variant 3⟩
  ⟨WIL +8⟩
  [EVC-0017] ~ 凶, misfortune. You tie it to the rack by the gate so the bad luck stays at the shrine, and walk off without looking back.

## out.river · THE RIVERBANK
⟨plays: sometimes when you go out somewhere quiet; at most every 4 turns.⟩

[=EVC-0022] TITLE: THE RIVERBANK
[EVC-0024] The river is wide, brown and slow. A few joggers go by, and an old man in a bucket hat fishes without catching anything.
⟨if: hyperacusis⟩
  [EVC-0025] For once the loudest thing around is water, and you sit on the bank until your shoulders come down from around your ears.
⟨else⟩
  [EVC-0026] You sit and watch the water carry a plastic bag all the way down past the bridge.
⟨choice⟩
  [=EVC-0028] CHOICE: Run the bank until the light goes.
    ⟨STA +10, energy −10⟩
  [=EVC-0029] CHOICE: Just sit.
    ⟨stress −8⟩

## out.library · LIBRARY HOURS
⟨plays: sometimes when you go out somewhere quiet; at most every 5 turns. INT +12.⟩

[=EVC-0034] TITLE: LIBRARY HOURS
[EVC-0036] The city library has a racing section nobody visits, bound race programs and results tables going back decades.
[EVC-0037] In a German race report from the 1960s you find a photo of a woman in teal silks, caught mid-stride with her mouth shut, the same way you run. You look at it until closing.

## out.arcade · GAME CENTER
⟨plays: sometimes when you go out into town; at most every 5 turns.⟩
[=EVC-0044] TITLE: GAME CENTER
⟨if: hyperacusis⟩
  [EVC-0047] !! The doors slide open, and the beeping of a hundred machines hits your ears.
  [EVC-0048] Every machine plays its own song at its own volume, all at once, and your back teeth ache like you bit down on foil.
  ⟨choice⟩
    [EVC-0050] CHOICE: Turn around and leave.
      ⟨stress +4⟩
    [=EVC-0051] CHOICE: Stay, and practice not flinching.
      ⟨check: WIL 260⟩
      ⟨pass · adaptation +4, stress +6, WIL +6⟩
      [EVC-0052] You last ten minutes, then twenty. The noise never lets up once, and you stay anyway.
      ⟨fail · stress +12⟩
      [EVC-0053] You last four minutes and end up outside on the curb, palms pressed flat over your ears.
⟨else, if: deaf (Silence)⟩
  [EVC-0056] The machines flash with no sound at all. You play a rhythm game by watching the notes, and it turns out you’re scary good at it.
⟨else⟩
  [EVC-0057] You lose ¥2,000 at a crane game trying to win a plush of some idol. The claw drops it at the chute every time.
⟨either of the last two · INT +4, stress −4⟩

## out.cafe · A CORNER CAFÉ
⟨plays: sometimes when you go out into town; at most every 4 turns.⟩

[=EVC-0063] TITLE: A CORNER CAFÉ
[EVC-0065] The old man who owns this café plays jazz so quietly you can barely tell it’s on.
[EVC-0066] Somebody at the next table recognizes the Tracen jacket and asks for a photo.
⟨choice⟩
  [=EVC-0068] CHOICE: Smile for the photo.
    ⟨CHA +8, renown +30⟩
  [=EVC-0069] CHOICE: Politely decline.
    ⟨stress −6⟩

## out.karaoke · KARAOKE BOX
⟨plays: sometimes when you go out into town; at most every 6 turns.⟩
[=EVC-0074] TITLE: KARAOKE BOX
[EVC-0076] Some classmates drag you into a karaoke box, a padded little room you rent by the hour, with a TV and one tambourine.
⟨if: hyperacusis⟩
  [=EVC-0078] !! The backing track starts, and the bass comes up through the seat.
  ⟨choice⟩
    [=EVC-0080] CHOICE: Sing anyway, hands over one ear.
      ⟨CHA +10, stress +10⟩
    [=EVC-0081] CHOICE: Slip out after one song.
      ⟨CHA +3⟩
⟨else⟩
  ⟨choice⟩
    [=EVC-0085] CHOICE: Take the mic.
      ⟨CHA +12, stress −8⟩
    [EVC-0086] CHOICE: Take over the song list.
      ⟨INT +4, CHA +6⟩

## out.bar · A BAR WITH NO NAME
⟨plays: often when you go out at night, once your drinking has started (alcohol 20+); at most every 3 turns.⟩
[=EVC-0094] TITLE: A BAR WITH NO NAME
[=EVC-0096] Six stools, and a bartender who, from what you’ve heard, doesn’t care how old you are.
[=EVC-0097] bartender: What’ll it be.
⟨choice⟩
  [=EVC-0099] CHOICE: Just water.
    ⟨check: WIL 220⟩
    ⟨pass · WIL +8, stress −4⟩
    [EVC-0100] He pours it without a word. You drink it slowly, and you’re a little proud of yourself.
    ⟨fail · alcohol +10, stress −10, ¥4,000, energy −10⟩
    [EVC-0101] You mean to say water. Something else comes out of your mouth. What the hell is wrong with you?
  [=EVC-0102] CHOICE: One drink. Just one.
    ⟨alcohol +8, stress −14, ¥3,000⟩
  [=EVC-0103] CHOICE: Keep them coming.
    ⟨alcohol +18, stress −20, ¥12,000, energy −25, standing −2⟩
    [EVC-0104] Later you remember the night in pieces, out of order. In one of them the bartender is putting your shoes back on you.

## out.wins · THE OFF-TRACK BETTING HALL
⟨plays: sometimes when you go out at night; at most every 4 turns.⟩
[=EVC-0109] TITLE: THE OFF-TRACK BETTING HALL
[EVC-0111] The off-track betting hall, where you bet on races you’re not at, is ten floors of TV screens and men in windbreakers holding folded newspapers.
⟨if: hyperacusis⟩
  [EVC-0112] !! Every screen in the hall calls a different race at once.
[=EVC-0113] One screen shows a race you know. Another shows a girl you know, losing.
⟨choice⟩
  [=EVC-0115] CHOICE: Put ¥10,000 on a long shot.
    ⟨−¥10,000, gambling +8 · one of three at random⟩
    ⟨random, variant 1 · +¥400,000, gambling +14⟩
      [EVC-0117] It comes in at forty to one. The machine counts out ¥400,000 in new bills, and your hands won’t stop shaking.
    ⟨random, variant 2 · stress +6⟩
      [=EVC-0118] It finishes ninth. You tear the ticket in half and drop it with the others.
    ⟨random, variant 3 · gambling +6, stress +4⟩
      [=EVC-0119] It finishes second by a nose. You keep the ticket anyway.
  [EVC-0121] CHOICE: Study the racing form.
    ⟨INT +10, gambling +2⟩
  [=EVC-0122] CHOICE: Walk out.
    ⟨WIL +4⟩

## out.pachinko · PACHINKO
⟨plays: sometimes when you go out at night; at most every 6 turns.⟩

[=EVC-0127] TITLE: PACHINKO
⟨if: deaf (Silence) · stress −6, gambling +3, −¥5,000⟩
  [EVC-0130] Pachinko is upright pinball you play for prizes. The hall has rows and rows of it, thousands of silver balls pouring down, and for you none of it makes a sound. You stay longer than you meant to.
⟨else, if: hyperacusis · stress +15⟩
  [=EVC-0134] !! The doors slide open on ten thousand steel balls falling at once.
  [EVC-0135] You’re back out on the sidewalk, hands over your ears, before you’ve decided to leave.
⟨else · −¥5,000, gambling +5, stress −5⟩
  [EVC-0138] The hall is all pachinko machines, those upright pinball things, and cigarette smoke. You feed one ¥5,000 and lose every last ball.

## out.fight · BACK ALLEY
⟨plays: sometimes when you go out at night, during or after the Program; at most every 8 turns.⟩

[=EVC-0145] TITLE: BACK ALLEY
[=EVC-0148] Three upperclassmen from a rival academy are drunk and looking for something to do.
[EVC-0149] stranger: Hey, Tracen! Heard they let anybody in now.
⟨choice⟩
  [=EVC-0151] CHOICE: Keep walking.
    ⟨check: WIL 280 · fail starts the fight⟩
    [EVC-0152] You keep walking. You can hear them laughing for a block.
    [=EVC-0153] You make it three steps before you turn around.
  [=EVC-0154] CHOICE: Talk them down.
    ⟨check: CHA 320 · fail starts the fight⟩
    [EVC-0155] You make a joke at your own expense, a dumb one, and they laugh and lose interest.
    [=EVC-0156] Whatever you said, it was the wrong thing.
  [=EVC-0157] CHOICE: The Akademi never taught you to be a pussy.
    ⟨starts the fight⟩
⟨the fight · check: STR 360⟩
  ⟨pass · STR +6, standing −3, stress −5⟩
  [EVC-0162] It’s short and ugly, and they’re the ones who leave. Your knuckles are split, and you can’t stop grinning, and that scares you a little.
  ⟨fail · cracked ribs for 3 turns, standing −3, stress +15⟩
  [EVC-0163] It’s short and ugly, and you end up on the ground with somebody’s sneaker in your ribs.
  [=EVC-0163b] NAME: Cracked ribs

## crave.alcohol · THE PULL
⟨plays: when an alcohol craving hits at the start of a turn; at most every 2 turns. On Lüft's path THE CABINET UNDER THE SINK (story.js) plays instead, so this one is for other paths.⟩

[=EVC-0169] TITLE: THE PULL
[EVC-0171] It starts as a dryness at the back of your throat and turns into a stabbing, and then it’s all you can think about.
⟨choice⟩
  [=EVC-0173] CHOICE: Give in. Just tonight.
    ⟨alcohol +8, stress −12, energy −10, −¥2,000⟩
  [=EVC-0174] CHOICE: Breathe it down.
    ⟨needs WIL 500 · alcohol −5, stress −3, WIL +3⟩
    [=EVC-0174b] LOCK: You’d need steadier hands than these.
    [EVC-0175] You count your breaths, in for four, out for four, until it eases off.
  [=EVC-0176] CHOICE: Ride it out.
    ⟨check: WIL 300⟩
    [EVC-0177] It passes, eventually. It takes most of the night.
    [=EVC-0178] You hold on for an hour, and then you don’t.

## crave.gambling · JUST ONE MORE
⟨plays: when a gambling craving hits at the start of a turn; at most every 2 turns.⟩
[=EVC-0183] TITLE: JUST ONE MORE
[=EVC-0185] Your hand keeps drifting to the pocket where the betting slips used to be.
⟨choice⟩
  [=EVC-0187] CHOICE: Place a bet. A small one.
    ⟨−¥20,000, gambling +6 · one of two at random⟩
    ⟨random, variant 1 · +¥50,000⟩
      [EVC-0188] It wins. ¥50,000. And you already know you’re going to do it again.
    ⟨random, variant 2 · stress +8⟩
      [=EVC-0188b] It loses.
  [=EVC-0189] CHOICE: Delete the betting number from your phone.
    ⟨check: WIL 280⟩
    [=EVC-0190] You delete it and put the phone face down.
    [=EVC-0191] You delete it, but you already know the number by heart.

## train.breakthrough · SOMETHING CLICKS
⟨plays: sometimes when you train; at most every 8 turns. The stat you trained +15, its ceiling +10.⟩

[=EVC-0198] TITLE: SOMETHING CLICKS
[EVC-0200] Halfway through the session your stride just… gets easier, all of a sudden, and it stays that way.

## train.trainer · STOPWATCH
⟨plays: sometimes when you train during the Program; at most every 6 turns. WIL +5, Hisame bond +4.⟩

[=EVC-0205] TITLE: STOPWATCH
[=EVC-0208] trainer: Again.
[EVC-0209] You do it again, and your lungs are burning.
[=EVC-0210] trainer: Better. Still not good.
[NEW] player: I’m gonna puke.
[NEW] trainer: Puke after. Again, kid.

## rest.nightmare · A BAD NIGHT
⟨plays: sometimes when you rest with stress at 50+; at most every 6 turns. energy −15, stress +5.⟩

[=EVC-0215] TITLE: A BAD NIGHT
[EVC-0218] You dream about falling again. You wake up with your heart slamming and the blanket on the floor.

## rest.good · SLEEP
⟨plays: sometimes when you rest; at most every 6 turns. energy +10, mood up.⟩

[=EVC-0223] TITLE: SLEEP
[EVC-0224] You sleep twelve hours straight and wake up actually rested.

## work.tip · A REGULAR
⟨plays: sometimes when you work a shift; at most every 8 turns. +¥10,000, renown +20, CHA +4.⟩

[=EVC-0227] TITLE: A REGULAR
[EVC-0228] An old man at the counter recognizes you from the racing paper and leaves a tip that’s way too big. He won’t take it back.

## clinic.doctor · SPORTS MEDICINE
⟨plays: sometimes at the clinic; at most every 8 turns. STA +6, energy +5.⟩

[=EVC-0231] TITLE: SPORTS MEDICINE
[EVC-0232] The physio, the physical therapist down in sports medicine, shows you a hip stretch you’ll do every night for the rest of your career.

## bet.won · PAYOUT
⟨plays: when a bet comes in; at most every 4 turns.⟩

[=EVC-0235] TITLE: PAYOUT
[EVC-0236] You hold the payout slip up to the light and read the number again. It feels really good.

## bet.lost · TORN TICKET
⟨plays: when a bet loses; at most every 4 turns.⟩

[=EVC-0239] TITLE: TORN TICKET
[EVC-0240] You tell yourself the next one will come in. You’ve told yourself that about every one since the first.

## debt.collector · INTEREST
⟨plays: at the start of a turn when you owe ¥50,000 or more; at most every 6 turns.⟩
[=EVC-0245] TITLE: INTEREST
[EVC-0248] A man in a suit is waiting outside your door. He isn’t from the academy.
[=EVC-0249] stranger: You owe some people money. They’d like it back, with interest.
⟨choice⟩
  [=EVC-0251] CHOICE: Hand over what you have.
    ⟨debt −¥30,000, stress +8, standing −2⟩
    [=EVC-0251b] You hand over your watch, your good shoes, and hold back tears as he rips away the wallet you tried to hide. It takes a little off what you owe, nowhere near all of it.
  [=EVC-0252] CHOICE: Refuse.
    ⟨check: STR 400⟩
    ⟨pass · stress +10⟩
    [=EVC-0253] He looks at you for a long time, then leaves. He’ll be back.
    ⟨fail · bruised hand for 2 turns, stress +18, standing −4⟩
    [EVC-0254] He doesn’t argue. He grabs your hand and twists it until you’re on your knees.
    [=EVC-0254b] NAME: Bruised hand

## rank.ascend · ASCENSION
⟨plays: when you move up a ranking tier (Kantō Circuit, Japan, Asia & Middle East, World). CHA +10, renown +300.⟩

[=EVC-0261] TITLE: ASCENSION
[EVC-0263] Your name moves up a list you used to read about other people on. You read it three times to make sure.

## rank.summit · NO ONE ABOVE
⟨plays: once, when you reach No. 1 in the world. Every ceiling +30, renown +2,000. The game ends after.⟩

[=EVC-0268] TITLE: NO ONE ABOVE
[EVC-0270] You’re ranked first in the world. First! Out of everyone, everywhere, it’s you.
[EVC-0271] You always thought being number one would be loud, all crowds and cameras. It’s quiet. You sit down for a while and just breathe.

## news.era · THE RACING PAPER
⟨plays: no title card. Sometimes (15%) at the start of a turn in 2002, during the Program; once.⟩

[=EVC-0281] TITLE: THE RACING PAPER
[=EVC-0281b] SUB: End of an era
[EVC-0283] The weekend supplement runs eight pages on Oguri Cap’s generation, who packed every grandstand in Japan not so long ago. Nearly all of them have retired.
[EVC-0284] Half the photos are the same ones Tracen still prints in its brochure.

## news.gentildonna · THE RACING PAPER
⟨plays: no title card. Sometimes (12%) at the start of a turn through 2003; once.⟩

[=EVC-0290] TITLE: THE RACING PAPER
[=EVC-0290b] SUB: Retirement
[=EVC-0292] ~ GENTILDONNA RETIRES “FOR FUN”
[EVC-0293] Asked why, she said racing had stopped being difficult. She quit chess the same way at twelve, once she’d beaten every adult in her prefecture.
[EVC-0294] She has taken up fencing.

## news.farm · THE RACING PAPER
⟨plays: no title card. Sometimes (10%) at the start of a turn from 2003; once.⟩

[=EVC-0300] TITLE: THE RACING PAPER
[=EVC-0300b] SUB: Where are they now
[EVC-0302] Vodka and Daiwa Scarlet won on just about every continent with a racetrack. Now they’re married, and keep a small farm.
[EVC-0303] They turned the magazine’s photographer away at the gate, so the article runs with old race photos.

## news.fenomeno · THE RACING PAPER
⟨plays: no title card. Sometimes (10%) at the start of a turn from your second year; once.⟩

[=EVC-0309] TITLE: THE RACING PAPER
[=EVC-0309b] SUB: Local news
[EVC-0311] Fenomeno, two-time Tennō Shō winner, joined the police straight out of Tracen. On race days she directs traffic outside Tokyo Racecourse, and the crowds keep stopping to stare.
[EVC-0312] ~ “Keep it moving, please! Keep it moving!”

## news.opera · THE RACING PAPER
⟨plays: no title card. Sometimes (10%) at the start of a turn from 2003; once.⟩

[=EVC-0318] TITLE: THE RACING PAPER
[=EVC-0318b] SUB: Academies
[=EVC-0320] ~ T.M. OPERA O ACADEMY: STILL NO DEBUT
[=EVC-0321] Eleven students, no race entries. Her staff say the first debut is “imminent,” same as every year.

## generic.end · THE END OF THE ROAD
⟨plays: the fallback ending, when no path ending matches.⟩

[=EVC-0327] TITLE: THE END OF THE ROAD
[=EVC-0328] Your career ends the way most do. One day you don’t race again, and nobody makes an announcement.
