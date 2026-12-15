# EFL · js/engine/flow.js · Turn flow: withdrawal and dread notices, inheritance, refusing the gate, chasing a lost bet, the hailing

## Notes for the author
- Most of this is notices and log lines, kept as they are.
- Horses are myth: "The handler is holding the gate open", "until they lead you away" and "Refused to load" are horse-racing talk. Now it's a gate attendant, two attendants walking you off the track, and "Wouldn't go into the gate".
- WIN IT BACK (chasing a lost bet): the favorite is a runner, a girl, so "it" is now "she" ("She wins.", "She finishes fourth."). "Favourite" is "favorite", and "the furlong pole" is "200 meters to go".
- THE HAILING now glosses the word once, in its opening line (study 5.3): you stand up and say out loud whose name you'll run under.

### Fix pass
- WIN IT BACK's win line is now "She wins. You were right." ("You were always going to be right." is cut.)

### Round three
- Hailing hints: the house's "European support" is now "European travel covered", and Tracen's adds "stipend" and "all travel covered". That's what the code pays for.


## Turn start notices
⟨Lost day, withdrawal, entry dread, bad stretches, invitations and mail.⟩
[=EFL-0069] You lost the day.
[EFL-0127] ${wd.label}: stress +${wd.stress}${wd.cap < 100 ? , energy capped at ${wd.cap} : ''}.
[=EFL-0130] ${lg.labels.join(' · ')}: stress +${lg.total}.
[=EFL-0131] Race day: the ${d.name}. Stress +${d.stress}.
[EFL-0131b] The ${d.name} is ${d.away === 1 ? 'next turn' : ${d.away} turns away}. Stress +${d.stress}.
[=EFL-0136] Tonight: ${s.invites.map((iv) => game.name(iv.from)).join(' and ')} asked for you.
[=EFL-0137] ✉ ${unreadMail(s)} unread mail.
[=EFL-0185] A bad stretch: stress +${game.scaleGain('stress', S.perTurn)}.
[EFL-0193] A bad stretch starts. Stress +${game.scaleGain('stress', S.perTurn)}, and nothing helps.

## INHERITANCE
⟨plays: at the start of the Program and after the hailing. Each ancestor line reads "Name: note", then this.⟩
[=EFL-0203] TITLE: INHERITANCE
[=EFL-0206] TEXT: The bond is ${r.strength < 0.4 ? 'faint' : r.strength < 0.8 ? 'strained' : 'strong'} (${Math.round(r.strength * 100)}%).

## THE GATE · refusing to load
⟨plays: before a race when you're at Breaking stress. A Willpower check.⟩
[=EFL-0236] Can’t enter: ${el.reason}
[=EFL-0241] TITLE: THE GATE
[EFL-0242] TEXT: A gate attendant is holding your gate open. There’s a line of girls staring at you.
[=EFL-0243] LABEL: Willpower
  [EFL-0245] TEXT: Your legs won’t take you in. You just stand there, shaking, until two attendants walk you off the track.
  [EFL-0248] Wouldn’t go into the gate for the ${race.name}.
  [=EFL-0252] TEXT: You go in. You don’t know how.

## After the race
[=EFL-0255] Supplementary entry for the ${race.name}: ${fmtMoney(el.fee)}.
[=EFL-0274] race-${s.seed}-${s.absTurn}-${race.id}
[=EFL-0302] ${race.name}: ${ordinal(summary.rec.place)} of ${summary.rec.field}.

## WIN IT BACK · chasing a lost bet
⟨plays: after a lost bet, while the gambling meter is high. Up to five rounds, the stake doubling each time.⟩
[=EFL-0326] Kokura
[=EFL-0326b] Niigata
[=EFL-0326c] Fukushima
[=EFL-0326d] Hakodate
[=EFL-0326e] Chukyo
[=EFL-0326f] Sapporo
[=EFL-0328] TITLE: WIN IT BACK
[=EFL-0328b] SUB: Race ${race} at ${venue}
[EFL-0329] The next race is already on another screen: race ${race} at ${venue}. The favorite is ${odds} to one.
[EFL-0329b] Race ${race} at ${venue}. The favorite is ${odds} to one. You’re down ${fmtMoney(down)} tonight.
[=EFL-0330] TEXT: You don’t have it. The man at the window will take an IOU.
[EFL-0332] TEXT: Win it back: ${fmtMoney(stake)} on the favorite.
[EFL-0332b] HINT: Pays ${fmtMoney(Math.round(stake * odds))} if she wins.
[=EFL-0333] TEXT: Walk away.
  ⟨if: she wins⟩
  [EFL-0346] TEXT: She wins. You were right.
  [=EFL-0348] Won it back at ${venue}: +${fmtMoney(eff.m.money)}.
  ⟨else, one at random⟩
  [EFL-0353] She finishes fourth.
  [EFL-0353b] She misses the break and never gets into the race.
  [=EFL-0353c] Beaten a neck.
  [EFL-0353d] She fades with 200 meters to go.
  [=EFL-0355] Chased it at ${venue} and lost ${fmtMoney(stake)}.

## Turn end notices
⟨Injury recovery, G1 news, bet results, world rank marks, the numb tactics' aftermath.⟩
[=EFL-0367] Recovered from ${s.injury.name}.
[=EFL-0376] ${n.race}: ${n.winner} wins.
[=EFL-0379] BET: ${bet.runnerName} wins the ${bet.raceName}! +¥${bet.payout.toLocaleString()}
[=EFL-0379b] BET: ${bet.runnerName} finished ${bet.place > 90 ? 'nowhere' : ordinal(bet.place)}. You lose ¥${bet.stake.toLocaleString()}.
[=EFL-0392] WORLD TOP ${best}. ${lines.map((l) => l.text).join(' · ')}
[=EFL-0482] Stewards’ inquiry: you went through them.
[=EFL-0486] NAME: Torn hamstring

## THE HAILING
⟨plays: at graduation, after the third year. The path can add or replace options (Lüft's does).⟩
[=EFL-0497] TEXT: Hail ${house?.name || 'your old bloodline'} and run under your family’s name again.
[EFL-0497b] HINT: House inheritance · stipend · European travel covered
[=EFL-0498] TEXT: Hail Tracen and make the academy your bloodline.
[EFL-0498b] HINT: Eclipse’s inheritance · stipend · best training · all travel covered
[=EFL-0502] TITLE: THE HAILING
[=EFL-0502b] SUB: Graduation · WS Program
[EFL-0503] TEXT: The three years are over. Now comes the hailing. This is important. You stand up in front of everyone and say, out loud, whose name you’ll run under from now on.
[=EFL-0504] PROMPT: Whom do you hail?
