# ERS · js/engine/racesim.js · Race sim: segments, tactics, the race call, noise captions

## Notes for the author
- **The race call is now Itsuki-san and Yuki of Japan Racing Live** (CONTINUITY section 0). Every line in the default "call" style (other runners' breaks, boxes, fades, the leader at each stage, the finish) now starts with the commentator's name, "Itsuki-san:" or "Yuki:", taking turns, and sounds like them: earnest, gushing, a big word now and then, "And they're off!". They show in the CALL window, whose subtitle is already "race commentary". If you'd rather the names were drawn by the UI than typed into the strings, that's a small code change (⟨CHANGE⟩ below the first call line); the words stay the same either way.
- They do call international and Bavarian races too. If that feels wrong for the Krönungsrennen, the lines read fine with the name tags taken off.
- Lines about Lüft herself ("you" style) stay in the narrator's second person and are mostly kept; they're already blunt and physical. Two fixes: "a beat late" (study bans "a beat" as a noun) and "looks at you the way the house taught her to", which played for any runner who intimidates you, Man O' War included; now it's just the stare.
- Tactic labels and descriptions are kept: they're buttons, and the reckless ones ("Go through them", "Past the redline") are already in Numb Lüft's voice.
- Noise captions (NOISE_LINES, BOOT_LINES) are the quicktime captions: calm, no ! or ?, so they're kept, with "round the turn" changed to "around the turn".
- All `${…}` expressions are copied exactly.
- For the pass that applies this: these race-sim strings aren't scene beats, so "Yuki:" and "Itsuki-san:" at the start of a line are literal text inside the string, not speaker ids.

### Reviewer
- ERS-0531b: "stall" (horse-racing talk) is now "gate", per the horses-are-myth ruling (coordinator).

### Fix pass
- Yuki's "like a shadow that learned to run" is gone from the race call.
- The gate caption "goes off like a gunshot" is kept: it's a noise line, it's plain, and you left it when you edited that section.

### Round three
- Six tactic descriptions now say what the race sim does: Take the lead, Track the leaders, both Intimidate the field, Press the pace and Measured drive.
- Your "Read the pace" lines (early and middle) say "Lose some length", but the code never costs length. If two or more runners fight for the lead it cuts your stamina use; otherwise you gain a little speed and save a little stamina. Slipstream is mostly a stamina saving too; its speed gain is small.
- "Go through them" and "Past the redline" don't mention their cost after the race: a 45% chance of a stewards' inquiry (Standing −8, Honor −3), and Energy −15 with a 30% chance of a torn hamstring.


## SEGMENTS · race stages
[=ERS-0010] NAME: THE BREAK
[=ERS-0011] NAME: EARLY POSITIONING
[=ERS-0012] NAME: MIDDLE STAGE
[=ERS-0013] NAME: FINAL CORNER
[=ERS-0014] NAME: THE STRETCH

## TACTICS · choices at each stage
⟨Buttons in the DECISION window, label and description. "Go through them" and "Past the redline" only show while Numb.⟩
[ERS-0054] LABEL: Break Focus
[ERS-0054b] DESC: Less bad start chance.
[ERS-0055] LABEL: Snap Start
[ERS-0055b] DESC: Quicker start. Chance to fail.
[=ERS-0056] LABEL: Break hard
[ERS-0056b] DESC: Spend stamina for an early lead.
[=ERS-0057] LABEL: Let them go
[=ERS-0057b] DESC: Start easy and save stamina.
[=ERS-0060] LABEL: Take the lead
[ERS-0060b] DESC: Go to the front. Costs stamina, more if others fight for it.
[=ERS-0061] LABEL: Track the leaders
[ERS-0061b] DESC: Sit just behind the leaders.
[=ERS-0062] LABEL: Settle in the pack
[ERS-0062b] DESC: Pack in with most of the other runners.
[=ERS-0063] LABEL: Drop back
[ERS-0063b] DESC: Lose some length, but spend less stamina.
[=ERS-0064] LABEL: Intimidate the field
[ERS-0064b] DESC: Slow and tire up to two nearby runners (CHA + WIL vs their WIL).
[=ERS-0065] LABEL: Read the pace
[ERS-0065b] DESC: Lose some length, but spend less stamina.
[=ERS-0068] LABEL: Hold the pace
[=ERS-0068b] DESC: Stay where you are.
[=ERS-0069] LABEL: Press the pace
[ERS-0069b] DESC: Speed up, and the runners just ahead tire faster. Costs stamina.
[=ERS-0070] LABEL: Slipstream
[ERS-0070b] DESC: Gain speed if there is a runner ahead of you.
[=ERS-0071] LABEL: Conserve
[ERS-0071b] DESC: Ease off and save stamina for the final push.
[=ERS-0072] LABEL: Intimidate the field
[ERS-0072b] DESC: Slow and tire up to two nearby runners (CHA + WIL vs their WIL).
[=ERS-0073] LABEL: Read the pace
[ERS-0073b] DESC: Lose some length, but save some stamina.
[=ERS-0074] LABEL: Second wind
[ERS-0074b] DESC: Attempt to regain some stamina.
[=ERS-0077] LABEL: Swing wide
[=ERS-0077b] DESC: Lose ground, but nobody can box you in.
[=ERS-0078] LABEL: Thread the gap
[ERS-0078b] DESC: Gamble to gain extra length.
[=ERS-0079] LABEL: Hold your line
[ERS-0079b] DESC: Stay put and hope you can break out of the pack.
[=ERS-0080] LABEL: Go now
[ERS-0080b] DESC: Start the spurt before the turn ends. High stamina cost.
[=ERS-0081] LABEL: Force a lane
[ERS-0081b] DESC: With high power, force yourself out of the crowd.
[=ERS-0082] LABEL: Go through them
[ERS-0082b] DESC: Somebody’s going to get hurt and you don’t care who.
[=ERS-0085] LABEL: All out
[=ERS-0085b] DESC: Full spurt. Uses whatever stamina you have left.
[=ERS-0086] LABEL: Measured drive
[ERS-0086b] DESC: Half spurt. Uses less stamina than All out.
[=ERS-0087] LABEL: Dig deep
[=ERS-0087b] DESC: If your stamina runs out, keep going on willpower (WIL check).
[=ERS-0088] LABEL: Past the redline
[ERS-0088b] DESC: Everything you have and then some.

## Running out of stamina
[=ERS-0160] Nobody close enough
[=ERS-0163] No one just ahead
[ERS-0243] You somehow find more energy.
[=ERS-0243b] You reach for more and there isn’t any.

## THE BREAK
⟨Bad starts: yours, then a named runner's, called by the commentators.⟩
[ERS-0303] The gates crash open and you’re half a second late. Bad start.
[ERS-0304] Yuki: Oh no! ${r.name} misses the break! That’s going to cost her, Itsuki-san!
⟨CHANGE (optional): pass the commentator as a speaker to say() so the UI draws the name, instead of typing "Itsuki-san:" / "Yuki:" into each string.⟩

## Intimidation and reading the pace
[=ERS-0315] You let ${target.name} feel you there. She flinches.
[ERS-0316] ${r.name} looks you right in the eyes, and holds it. Scary.
[=ERS-0318] ${target.name} doesn’t give you an inch.
[=ERS-0326] The front is burning itself up. You sit off it and let them.
[=ERS-0327] The pace is soft. You ease forward into the space it leaves.
[ERS-0338] Yuki: ${fronts.length} runners fighting over the lead already! The pace is getting hot, Itsuki-san, hot!

## FINAL CORNER · gaps and boxes
[=ERS-0351] A gap opens on the rail. You’re through it before it closes.
[=ERS-0352] The gap slams shut. You’re boxed in.
[ERS-0352b] Itsuki-san: ${r.name} is boxed in on the rail! There’s nowhere for her to go, Yuki, nowhere at all!
[=ERS-0361] Runners close in on every side and you have nowhere to go.
[ERS-0362] Yuki: ${r.name} has nowhere to run! She’s walled in on every side!

## commentary() · the call at each stage
⟨Itsuki-san and Yuki take turns. The "you" line after each stage is your own place and legs.⟩
[ERS-0453] Itsuki-san: And they’re off! ${lead.name} breaks best and goes straight to the front!
[ERS-0457] Yuki: The field settles, with ${lead.name} in front and ${second.name} right at her shoulder!
[ERS-0458] Itsuki-san: Down the back straight, and ${lead.name} ${lead !== leaderBefore ? 'has taken over in front' : 'is still in front'}, with ${second.name} tracking her every step. Truly, Yuki, a race!
[ERS-0459] Yuki: And don’t forget ${r.name}, sitting ${ordinalWord(order.indexOf(r) + 1)}!
[ERS-0461] Itsuki-san: Oh dear, ${fader.name} is already struggling, she’s dropping back, and it’s so early, Yuki!
[ERS-0463] Yuki: Into the final corner, and ${lead.name} ${lead !== leaderBefore ? 'has taken the lead' : 'still leads'}! Here they come!
[ERS-0465] Itsuki-san: ${mover.name} has gone for home already! Is that bravery or a mistake, Yuki? I truly can’t tell!
[=ERS-0469] Your legs feel fresh.
[=ERS-0469b] Your breathing is steady.
[=ERS-0469c] Your legs are starting to burn.
[=ERS-0469d] There’s almost nothing left.
[=ERS-0469e] Your stamina is gone.
[=ERS-0470] You’re ${ordinalWord(pIdx + 1)}, ${gapToLead < 1 ? 'right there' : `${(gapToLead / 2.4).toFixed(1)} lengths off the lead`}. ${hpWord}
⟨The finish⟩
[ERS-0476] Yuki: They hit the line together! PHOTO FINISH!
[ERS-0477] Itsuki-san: ${w.name.toUpperCase()} WINS${s2 ? ` by ${marginText(s2.marginM)} from ${s2.name}` : ''}! Oh, my heart, Yuki!
[=ERS-0480] You crossed the line first. The sound arrives a second later.
[=ERS-0481] You finish ${ordinalWord(me.place)}, ${marginText(me.behindM)} behind the winner.

## Status tags
⟨Shown beside runners in THE FIELD.⟩
[=ERS-0502] BOXED IN
[=ERS-0502b] RATTLED
[=ERS-0502c] OVERWHELMED
[=ERS-0502d] EMPTY

## NOISE_LINES / BOOT_LINES · noise captions
⟨The caption over a race quicktime event, or a plain line when the hit resolves on its own. One per stage, picked at random. BOOT_LINES play when a Königsstätten runner in steel boots is beside you.⟩
[=ERS-0531] The gates crash open right beside your head.
[ERS-0531b] The latch on your gate goes off like a gunshot.
[=ERS-0531c] Every gate on the line bangs open at once.
[=ERS-0532] Spikes hammer the ground on both sides of you.
[=ERS-0532b] The runner behind you lands every stride right at your heels.
[=ERS-0533] The girl beside you is breathing hard, right at your ear.
[=ERS-0533b] The running rail rattles as the field brushes along it.
[ERS-0534] The stands get louder as you come around the turn.
[=ERS-0534b] The grandstand comes into view, and the roar with it.
[=ERS-0535] The whole stand is on its feet and screaming.
[=ERS-0535b] The crowd noise comes down on you in the straight.
[ERS-0538] ${n}’s boots ring on the turf beside you.
[=ERS-0539] ${n}’s boots clang right next to your ear.
