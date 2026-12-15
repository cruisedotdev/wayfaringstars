# EVI · js/engine/vice.js · Withdrawal, cravings (YOU MEANT TO), the flask before a race

## Notes for the author
- Kept nearly all of it: the craving scene is already in Lüft's head and blunt ("Feed it the coins.", "until the machine is just a machine").
- Says what she drinks (study 5.2): beer from the machine, and the flask is shōchū, glossed once. If you'd rather the flask held something else, change both lines.
- "Six dry turns" was game-speak; it's now "Three months without a drink" (a turn is half a month). Likewise "Another dry month" fired every four dry turns, which is two months, so it says two. "Metres" is gone from the flask line.

### Round three
- The third withdrawal stage was labeled “The worst of it”, but in the code it's the mildest (after six dry turns: stress +4, energy capped at 80, against +5 and 75 for “The sweats”). It's now “Climbing out”, the word the hub already uses for it.


## Withdrawal
⟨Stage labels, then notices when she stays dry.⟩
[=EVI-0035] Shaky hands
[=EVI-0035b] The sweats
[EVI-0035c] Climbing out
[EVI-0052] Three months without a drink. You finally recover.
[=EVI-0053] Still dry. The shaking comes less often now.
[EVI-0056] Two more months dry. The thirst is a little quieter.
[=EVI-0092] TEXT: ${game.content.cast[id]?.short || game.name(id)} noticed

## YOU MEANT TO · a craving takes the day
⟨plays: sometimes when you pick a day action while a craving is strong. "You meant to [train / see someone / go out / work a shift] today."⟩
[=EVI-0106] WORK: work a shift
[=EVI-0106b] TRAIN: train
[=EVI-0106c] SOCIAL: see someone
[=EVI-0106d] OUTING: go out
[=EVI-0111] do something else
[=EVI-0114] TITLE: YOU MEANT TO
[=EVI-0114b] SUB: A craving
[=EVI-0115] TEXT: You meant to ${meant} today.
[EVI-0116] TEXT: Instead you’re standing in front of the beer machine behind Dormitory B with a fistful of hundred-yen coins, and you don’t remember walking here.
[=EVI-0119] TEXT: Turn around and go back.
[=EVI-0119b] CHECKLABEL: Willpower
[=EVI-0120] TEXT: Breathe it down, one count at a time.
[=EVI-0120b] Willpower B
[=EVI-0120c] Always works. Costs energy.
[=EVI-0121] TEXT: Feed it the coins.
  ⟨check: Willpower · pass⟩
  [=EVI-0126] LABEL: Willpower
  [=EVI-0128] TEXT: You put the coins back in your pocket. Your hand doesn’t want to let go of them.
  ⟨breathe it down⟩
  [EVI-0132] TEXT: In for four, hold for four, out for eight.
  ⟨feed it the coins, or the check fails⟩
  [EVI-0136] TEXT: The first can goes down right there at the machine, cold enough to hurt your gums. You stop counting after that.
  [=EVI-0138] A craving took the day. You meant to ${meant}.

## THE FLASK · before a race
⟨plays: before a race, if you still have hyperacusis and drinking is a habit (Thirsty or worse).⟩
[=EVI-0149] TITLE: THE FLASK
[=EVI-0150] TEXT: The stand is filling up. You can already hear it in your teeth.
[EVI-0151] TEXT: There’s a flask in the side pocket of your bag, full of cheap shōchū, which is basically Japanese vodka. It would help the noise problem.
[=EVI-0153] TEXT: Two mouthfuls.
[EVI-0153b] HINT: Much less noise this race. Someone might notice.
[=EVI-0154] TEXT: Leave it in the bag.
  ⟨Two mouthfuls⟩
  [EVI-0160] TEXT: It burns going down, then it’s warm, then it’s quiet, and the whole crowd seems to take a few steps back from you.
  [=EVI-0166] Seen drinking before the ${race.name}.
  ⟨Leave it in the bag⟩
  [=EVI-0170] TEXT: You zip the pocket shut and keep your hand on it until they call you to the gate.
