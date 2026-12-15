# LIX · js/content/paths/eureka_luft/index.js · The path's pitch, dossier, meters, actions and labels

## Notes for the author
- No mechanics changed. Code values (aptitude grades, G1/G2/G3, EU, the seed string) are kept as they are.
- The blurb is the first thing anybody reads, so it's built like your *Expatriation* backstory paragraph: who she was, what happened, what it did to her, where she ended up, plainly and in order. The card on the path screen only shows the first two lines, so those two carry the pitch by themselves. The stairs culprit isn't named or hinted at (“she still can't say who”).
- Hyperacusis is glossed in the blurb (a hearing disorder that makes ordinary sound hurt). “Cut like knives” was stock and is gone.
- The blurb now says why the codex let her go (four losses after the hospital, from prologue V) and what the seat means (three years, win or they send you home), both from the prologue.
- Khan isn't in the pitch, the same as before. I tried a line for her and cut it for length; if you want one, it would go before the last line, on the detail screen only: “Her new roommate, Agnes Khan, is a loud zealot of the three goddesses who drums the dawn prayer at five every morning and has decided, for reasons of her own, that Lüft is worth the trouble.”
- The title “Thematik Der Auswanderung” is kept as written. In German the “der” would be lowercase (“Thematik der Auswanderung”); your call whether it's a title-case choice.
- The content warning is kept word for word. “Self-inflicted harm” reads like a deliberate choice over “self-harm”, since what she does to herself is drinking, running into the ground and OVERLOAD.
- Meter descriptions now say what the meter is before what it does: Honor says how it feeds the oath (the higher it is, the more of Spießkönig's strength comes through), Fracture says it's how close you are to cracking, Adaptation says it's how much sound you can stand.
- The Akademi is glossed once, in the petition's description: the house's school in Bavaria, which everyone there calls the Institute (CONTINUITY section 0). Dr. Ono is placed as the Tracen audiologist, and pink noise is glossed.
- Continuity: the Bavarian kiosk line had “the man behind the glass”, but the kiosk by the station is Frau Pichler's (DEP, INT). It's her now, and she's known you since you were small. The Gasthaus is glossed as the village inn, matching DEP-2.
- Spelling: grey is now gray.

### Fix pass
- The blurb's “goes through her skull like a cannonball” is now “can put her on the ground”.
- The blurb no longer ends on “they send her home. She doesn't have one.” It now says the stake plainly: “if she doesn't win, she's out. She has nowhere else to go.”
- Sound Therapy lines: the radio-between-stations simile and “you try to climb with them” are gone.
- Frau Pichler's kiosk line is two sentences now, so it says why you're glad she doesn't look up.

### Round three
- Adaptation and Call Ibaraki now say what they do. König's lock reason is a plain list: "Bond 45+ or Rivalry 40+ or a truce".


## Path · name, title and pitch
⟨plays: the path card on CHOOSE A STAR shows the name, the title, the first two blurb lines and the dossier. Clicking it opens the detail window with the whole blurb and the content note. “Romance is non-explicit. Some scenes are intense, but nothing is graphic.” is added after the warning by the UI.⟩

[=LIX-0023] NAME: Eureka Lüft
[=LIX-0024] TITLE: Thematik Der Auswanderung
[=LIX-0028] German
[=LIX-0029] This path depicts alcohol addiction, self-inflicted harm, violence, family abuse, grief and gambling, and has strong language.
⟨blurb, one paragraph per line⟩
[LIX-0031] Eureka Lüft was the Duchess of Königsstätten Bayern, the strictest racing house in Bavaria, and half-sister to its heiress, Zugzwang König, by way of a father who cheated.
[LIX-0032] Then somebody pushed her down the forty-one steps of the east staircase, and she still can’t say who. Since then she’s had hyperacusis, a disorder that makes ordinary sound hurt, so a slammed door or the horn at the starting gate can put her on the ground.
[LIX-0033] After four straight losses the house’s codex released her, and she was shipped off to her grandparents in Japan. The Director of Tracen Academy found her drunk at the academy gates at 2 a.m. and gave her the one empty seat in the Star Exchange Program: three years, and if she doesn’t win, she’s out. She has nowhere else to go.
[LIX-0034] Win your honor back. Learn to stand the noise, or find some other way to make it stop.

## Dossier · the facts on the path card
⟨plays: the label/value table on the path card⟩

[=LIX-0037] House
[=LIX-0037b] Königsstätten Bayern (released)
[=LIX-0038] Standing
[=LIX-0038b] Exiled
[=LIX-0039] Inheritance
[=LIX-0039b] Oath of Spießkönig
[=LIX-0040] Strengths
[=LIX-0040b] Medium–Long, Turf
[=LIX-0041] Curse
[=LIX-0041b] Hyperacusis
[=LIX-0042] Endings

## Start · aptitude grades (code)
[=LIX-0048] A
[=LIX-0048b] D
[=LIX-0048c] D
[=LIX-0048d] B
[=LIX-0048e] A
[=LIX-0048f] B

## Meters · shown in CONDITION
⟨plays: the path's own meters in the status window, each with a hover description. Self-worth is hidden and has none.⟩
[=LIX-0058] LABEL: Honor
[LIX-0058b] DESC: Your standing in the eyes of the house. This is an exclusive feature to Zugzwang and Eureka.
[=LIX-0059] LABEL: Fracture
[LIX-0059b] DESC: How close you are to cracking. At 100, you will break.
[=LIX-0060] LABEL: Adaptation
[LIX-0060b] DESC: Noise costs you less in races and training. At 70, you’ve adapted.
[=LIX-0062] LABEL: Self-worth

## Hooks · code strings
⟨plays: not player text. Race grades for the honor and fracture math, and the seed for the König × Caviar coin toss.⟩

[=LIX-0080] G1
[=LIX-0080b] G2
[=LIX-0080c] G3
[=LIX-0085] G1
[=LIX-0108] kc-${s.seed}

## Actions · Sound Therapy and the petition
⟨plays: two extra hub buttons. Sound Therapy shows while she has hyperacusis (adaptation +6 and up, stress +6, energy −8, ¥8,000 after the Program); one of the three lines plays at random. Write to the Akademi shows during the Program and after it, unless she hailed the house (energy −4); one of three lines at random.⟩
[=LIX-0120] LABEL: Sound Therapy
[=LIX-0120b] TITLE: SOUND THERAPY
[LIX-0121] DESC: Raise Adaptation & Stress
[LIX-0124] Pink noise through headphones, a steady hiss, one decibel louder than last week. You grip the arms of the chair until it’s over.
[LIX-0125] You sit in a booth lined with gray foam while the tones get higher and louder, until your eyes water.
[LIX-0126] Dr. Ono, the Tracen audiologist, plays a recording of a starting gate opening, twenty times, a little louder each time. By the twelfth you’re shaking, and you tell her to keep going.
[=LIX-0132] LABEL: Write to the Akademi
[=LIX-0132b] TITLE: A PETITION
[LIX-0133] DESC: Based on Race Results, raise Honor.
[=LIX-0136] You send the Akademi registrar your results in your best German, and ask, politely, to be remembered.
[=LIX-0137] The Akademi doesn’t accept typed petitions. You copy your results out by hand and sign your full name.
[LIX-0138] It takes three drafts, because the first two are mostly swearing. You send the third.

## Relocation · home in Bavaria
⟨plays: after the Program, if she hailed the house and lives at the Institute. Anyone not with her shows as “In Tokyo.” The evening's drink options get Bavarian labels, titles and lines.⟩

[=LIX-0159] REASON: In Tokyo.
[=LIX-0160] LABEL: A bottle from the kiosk by the station
[=LIX-0160b] LABEL: The Gasthaus in the village
[=LIX-0161] TITLE: THE STATION KIOSK
[=LIX-0161b] TITLE: LIGHTS OFF
[=LIX-0161c] TITLE: THE GASTHAUS
[LIX-0163] Frau Pichler at the station kiosk sells you beer without looking up from the football on her little television. She’s known you since you were small enough to sit on her counter, so you’re glad she doesn’t.
[LIX-0164] The Gasthaus, the village inn, keeps a corner table behind the coat rack. Nobody from the Institute drinks here, which is why you do.
[=LIX-0165] You drink with the window open over the courtyard so the room won’t smell of it. The stone keeps the cold in all night.

## socialGate · who you can't see yet, and why
⟨plays: the reason shown on a locked name in See someone and Social⟩

[LIX-0171] REASON: Bond 45+ or Rivalry 40+ or a truce
[=LIX-0175] REASON: Moved to Chiba.
[=LIX-0179] REASON: Linder is back in Bavaria.

## circuitFor · code strings
[=LIX-0197] EU
[=LIX-0198] EU

## hailOptions · the graduation choice
⟨plays: at graduation, when she picks who she'll run for. These replace or add to the default options.⟩
[=LIX-0216] TEXT: Hail Königsstätten Bayern. Go home.
[LIX-0217] HINT: Honor 50+ or Direct Invite or Challenge
[=LIX-0222] TEXT: Hail no one. Run under your own name.
[LIX-0223] HINT: No stipend and no inheritance. A lone woman’s route.

## Money home and calls
⟨plays: “Sent ¥… to {this}.” in the log when she sends money home, and the Call Ibaraki evening option⟩

[=LIX-0232] your grandparents in Ibaraki
[=LIX-0233] LABEL: Call Ibaraki
[LIX-0233b] DESC: Call your grandparents. Lowers stress.
[=LIX-0233c] TITLE: IBARAKI, LONG DISTANCE
