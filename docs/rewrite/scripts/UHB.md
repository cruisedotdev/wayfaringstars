# UHB · js/ui/hub.js · The hub: status, condition, stats, actions, train/socialize/race panels, bets, calendar, rankings, bonds, log

## Notes for the author
- Almost all kept: these are labels and panel text read every turn. WITHDRAWAL keeps "climbing out" (the round-4 judge found it clearer than the alternative).
- "Free action. Doesn't use the turn." is now "Doesn't use up your turn." (the round-4 judge's own suggestion), and the bet panel matches.
- The Frayed hint said "Talking people round"; it's now "around", and says the kindness cost plainly.

### Fix pass
- The broke warning on the bet panel now says what happens: "You're broke. Anything you bet goes on your debt."
- The stress hints under ACTIONS (Frayed, Strained, Breaking) are in a section you edited, so they're untouched.

### Round three
- The stress-tier notes now list what each tier does in the code: Frayed makes Charisma checks harder and kind replies cost stress; Strained also weakens Rest and training and adds training fails; Breaking adds the Willpower check at the gate.
- The bet panel's “You know how this usually ends.” (shown at Gambling 25+) now says what that level means: every bet raises Gambling, and cravings can start.
- The Socialize hint names the real threshold: time with someone lowers stress only at bond 35+.


## STATUS
[=UHB-0028] STATUS
[=UHB-0032] Age
[=UHB-0033] Style
[=UHB-0034] Mood
[=UHB-0035] Money
[=UHB-0036] Debt
[=UHB-0037] Renown
[=UHB-0039] Energy
[=UHB-0040] Stress
[UHB-0051] TITLE: ${d.label} habit, shown as a level. The higher it is, the more cravings.

## CONDITION
⟨Meters, injury, hangover and withdrawal tags.⟩
[=UHB-0057] CONDITION
[=UHB-0061] INJURED · ${s.injury.name} · ${s.injury.turns} turn${s.injury.turns === 1 ? '' : 's'}
[=UHB-0062] HUNGOVER
[=UHB-0063] WITHDRAWAL · ${['', 'shaky', 'sick', 'climbing out'][withdrawalStage(s)]}

## STATS
[=UHB-0071] STATS
[=UHB-0078] TITLE: ${st.name}: ${v} / ceiling ${roof}
[=UHB-0083] SUB: ceiling ▏

## Free actions: ticket, entries, money
[=UHB-0089] Ticket
[=UHB-0089b] Bet
[=UHB-0089c] Your ticket on this turn’s card.
[UHB-0089d] Free action. Doesn’t use up your turn.
[=UHB-0092] LABEL: Entries
[=UHB-0092b] ${entered} entered · free action
[=UHB-0092c] Enter G1s and G2s ahead of time. Free action.
[=UHB-0093] LABEL: Money
[=UHB-0093b] Shop, home, debt (${fmtMoney(s.m.debt)}). Free.
[=UHB-0093c] Shop, gifts, send money home. Free action.

## Confirm dialogs: retire, clinic on credit
[=UHB-0101] RETIRE
[=UHB-0101b] Retire now? This ends the game and plays your ending.
[=UHB-0101c] Retire
[=UHB-0102] CLINIC
[=UHB-0102b] It costs ${fmtMoney(a.cost)} and you have ${fmtMoney(s.m.money)}. Go anyway and run up debt?
[=UHB-0102c] Go

## ACTIONS
⟨Stress-tier hints, then the line under ACTIONS, which says why things are hard right now.⟩
[=UHB-0112] MARGIN: 4px 2px 0
[=UHB-0124] ACTIONS
[UHB-0140] FRAYED: Charisma checks are harder. Kind replies cost stress.
[UHB-0141] STRAINED: Rest helps less. Training is weaker and fails more. Charisma checks are much harder.
[UHB-0142] BREAKING: Willpower check to enter the gate. Rest helps less. Training is much weaker.
[=UHB-0152] You’re hurt. Rest or see the clinic.
[UHB-0153] Your energy is low. Training could fail or get you hurt.
[UHB-0154] Your stress is high. Training suffers, and rest helps less.
[=UHB-0155] Choose how to spend this half-month.

## PROGRAM GOAL / THE CLIMB
[=UHB-0162] PROGRAM GOAL
[=UHB-0163] Year ${s.time.programYear} of ${game.content.config.programYears} · reviewed Late December
[=UHB-0164] span.${it.ok ? 'up' : 'dim'}
[=UHB-0165] This year: ${rev.summary.starts} starts · ${rev.summary.wins} wins · ${rev.summary.gradedWins} graded
[=UHB-0172] THE CLIMB
[=UHB-0174] Circuit
[=UHB-0175] Rank
[=UHB-0176] Points
[=UHB-0177] World
[=UHB-0177b] #${s.career.rank.world ?? '—'} (peak #${s.career.peak.world ?? '—'})
[=UHB-0178] Top ${game.content.config.unlockRank} in ${cur.name} opens the ${next.name} rankings.
[=UHB-0178b] World No.1. Stay there.
[=UHB-0178c] Become World No.1.

## TRAIN panel
[=UHB-0186] TRAIN
[=UHB-0186b] Fail risk ${Math.round(a.options[0].fail * 100)}%
[=UHB-0191] −${o.energy} energy
[=UHB-0193] ${fmtMoney(o.cost)} coaching
[=UHB-0194] no coach, rough gains
[=UHB-0195] noise ${'▮'.repeat(Math.ceil(noise))}
[=UHB-0196] friends +${Math.round(o.partnerBonus * 100)}%
[=UHB-0197] button.btn.opt${o.friendship ? '.friend-train' : ''}
[=UHB-0200]  · with 
[=UHB-0202]  Lv${l.lv}
[=UHB-0203]  ♦ FRIENDSHIP TRAINING

## SOCIALIZE / GO OUT / SUMMER CAMP panels
[=UHB-0212] Bring nothing
[=UHB-0212b] Bring: ${g.name}${g.n > 1 ? ` (${g.n})` : ''}
[UHB-0213] Charisma helps the bond · stress drops only at bond 35+
[=UHB-0214] SOCIALIZE
[=UHB-0217] Lv${friendLevel(game, o.bond).lv} ♦${Math.round(o.bond)}
[=UHB-0230] GO OUT
[=UHB-0238] SUMMER CAMP
[=UHB-0238b] Ceilings +${T.campRoofs} in two stats

## RACE panel and late entry
[=UHB-0247] No races for you this turn.
[=UHB-0248] RACE
[=UHB-0248b] ${opts.filter((o) => o.elig.ok).length} open to you
[=UHB-0249] MARGIN: 0 0 6px
[UHB-0249b] At this much stress, you might not make it into the gate.
[=UHB-0255] Dirt
[=UHB-0255b] Turf
[=UHB-0259] LATE ENTRY
[=UHB-0259b] You missed the entry deadline for the ${r.name}. A supplementary entry costs ${fmtMoney(elig.fee)}.
[=UHB-0259c] Pay and run
[=UHB-0262] Not entered · late entry ${fmtMoney(elig.fee)}
[=UHB-0262b] Not entered · late entry ${fmtMoney(elig.fee)} (you can’t afford it)
[=UHB-0265] 1-WIN
[=UHB-0265b] · ENTERED
[=UHB-0268] · travel ${fmtMoney(elig.cost)}
[=UHB-0268b] · in the field:

## TICKET / BET
⟨Betting is a free action on any turn with a big race on the card.⟩
[=UHB-0277] TICKET
[=UHB-0277b] ${fmtMoney(b.stake)} on ${b.runnerName} to win the ${b.raceName} at ${b.odds}×. Settles at the end of the turn.
[=UHB-0294] BET
[UHB-0294b] Win bets only. Doesn’t use up your turn.
[=UHB-0296] Stake ¥
[=UHB-0297] Place bet
[UHB-0302] You’re broke. What you can’t cover goes on your debt.
[UHB-0303] Every bet raises Gambling. Cravings can hit at this level.

## CALENDAR / RANKING / GOAL · WORLD No.1
[=UHB-0316] div.cal-row${i === 0 ? '.now' : ''}
[=UHB-0320] CALENDAR
[=UHB-0320b] SUB: G1s · +other graded
[=UHB-0333] Top ${game.content.config.unlockRank} in ${tiers[i - 1].name} to unlock
[=UHB-0334] RANKING
[=UHB-0334b] Rolling points over the last 24 turns.
[=UHB-0346] GOAL · WORLD No.1
[=UHB-0349]  ${above.pts - me.pts + 1} pts to pass ${above.name}
[=UHB-0349b]  Nobody above you.
[=UHB-0352] scalp_${r.id}
[=UHB-0353] div.rank-row${r.rank < (me?.rank ?? 9999) ? '' : '.passed'}
[=UHB-0356]  beaten ×${beat}
[=UHB-0356b]  +${W.scalp[r.star]} if you beat her
[=UHB-0360] Finish ahead of any of the five for bonus points. ${next ? `Top ${game.content.config.unlockRank} in ${cur.name} opens the ${next.name} board.` : ''} No.1 ends the game.
[=UHB-0366] div.rank-row${r.player ? '.me' : ''}
[=UHB-0366b] JP

## BONDS
[=UHB-0377] TITLE: ${friendLevel(game, b.bond).name} · training beside her +${Math.round(friendLevel(game, b.bond).train * 100)}%
[=UHB-0377b]  Lv${friendLevel(game, b.bond).lv}
[=UHB-0378] TITLE: Bond ${Math.round(b.bond)}
[=UHB-0378b] TITLE: Rivalry ${Math.round(b.rivalry)}
[=UHB-0380] BONDS
[=UHB-0380b] No one yet.
[=UHB-0380c] SUB: ♦ bond  ⚔ rivalry

## G1 NEWS / LOG
[=UHB-0390]  over ${n.second}
[=UHB-0391] No G1s run yet.
[=UHB-0395] TITLE: Reread this scene
[=UHB-0398] Nothing yet.
[=UHB-0402] LOG
[=UHB-0403] G1 NEWS
[=UHB-0405] LOG
[=UHB-0405b] Full log
[=UHB-0405c]  Click an entry marked › to reread it.
