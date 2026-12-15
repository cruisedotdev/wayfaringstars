# COR · js/content/paths/eureka_luft/depth/core.js · Date places, the stairs and heavy mornings, evening lines

## Notes for the author
- No mechanics changed. Most of this file is one-liners that already work, so most of it is kept.
- The Institute bells: CONTINUITY has two bells at 04:30 everywhere, and the heavy morning in Bavaria said “The bells go at six… lose count at four”. Now it's the two bells at half past four, and she lies there while the boots go down to the yard without her (COR-0080).
- Glosses in the date list, since a menu line can be the first time a player meets the word: buuz and milk tea, taiko, the karaoke box, the ryokan. The game center's “rhythm cabinet” is now the drum game, which is what the scene shows (KHL).
- Karaoke's desc was a setup and payoff inside one line (“She knows every hymn on the machine. There are no hymns on the machine.”). It now says what the place is and that she'll sing hymns anyway.
- The three Bavarian date LINEs (fallbacks; romance.js has the real scenes) say what you feel: the chapel is the quietest hour you've had, the swan scene runs on, and at the Christmas market Khan stands under the brass band while you wait with the almonds at the back, so she isn't dragging your ears under it.
- Stairs dream: the first line now has her wake on step forty, one short of the floor (the inner voice's first word in the prologue is “Forty.”). The clue lines (lilies, boots, humming) are kept word for word and still don't point at anyone.
- The drink lines say what she drinks (beer from the machine) where the line can know. The machine is “around the back”, not “of Dormitory B”, because these lines can't check where she lives.
- Spelling: game centre, grey, Fuchu and “round the back” are now game center, gray, Fuchū and “around the back”.

### Fix pass
- The three date descriptions you hadn't touched are cut down to match yours: “Dark water and the odd jogger.”, “Big blue tanks and a quiet crowd.”, “An hour on the loop line after the rush.” If you left the old ones on purpose, put them back.
- Metaphors out of kept lines in your edited sections: the building no longer “hums you under”, the beer's “first mouthful is very quiet” is cut, the heavy morning's “lie under it” and “the light crawl” are plain now, and your grandmother no longer answers “as if she's been sitting by the phone”.

### Round three
- The two date lines you didn't touch, “Dark water and the odd jogger.” and “Big blue tanks and a quiet crowd.”, are already at the length of yours, so they stay. The list marks loud places and prices by itself, so the lines don't need to.

## DATES · where you can take Khan
⟨plays: the list you pick from for an evening date with Khan (Together or above, so Program year 3 on). Each place shows its name and the line under it. Places marked loud cost a hyperacusic Lüft stress unless she has the custom earplugs. Tokyo places are out while she lives at the Institute; the last four are Bavaria's, for when Khan is there with her. Every place has its own scene in khan_life.js or romance.js; LINE is a fallback that plays only if that scene can't.⟩
[COR-0011] NAME: The roof
[COR-0011b] DESC: A clear sky.
[=COR-0012] NAME: The Tama riverbank at night
[COR-0012b] DESC: Dark water and the odd jogger.
[=COR-0013] NAME: The planetarium in Ikebukuro
[COR-0013b] DESC: Dark and quiet for a whole hour.
[=COR-0014] NAME: The aquarium at Shinagawa
[COR-0014b] DESC: Big blue tanks and a quiet crowd.
[=COR-0015] NAME: A Mongolian place in Shin-Ōkubo
[COR-0015b] DESC: Buuz, the Mongolian mutton dumplings, salty milk tea, and a really loud cook.
[=COR-0016] NAME: A temple festival
[COR-0016b] DESC: Taiko, the huge festival drums, food stalls and a crowd you can’t move through. She’ll be in heaven.
[=COR-0017] NAME: Karaoke
[COR-0017b] DESC: A little room you rent by the hour with a microphone in it.
[COR-0018] NAME: The game center
[COR-0018b] DESC: A loud arcade with a shit ton of games.
[=COR-0019] NAME: A French restaurant in Ginza
[COR-0019b] DESC: Tiny portions on white tablecloths. Wow. So posh.
[=COR-0020] NAME: The Sumida River fireworks
[COR-0020b] DESC: Twenty thousand vibrant firework shells over the river. Why do they even do this?
[=COR-0022] NAME: The Yamanote line, all the way round
[COR-0022b] DESC: An hour on the loop line after the rush.
[COR-0023] NAME: Fuchū under snow
[COR-0023b] DESC: The one night a year it settles. ⟨January and February⟩
[=COR-0024] NAME: A night in Hakone
[COR-0024b] DESC: A ryokan by a creek. ⟨after the Program⟩
⟨Bavaria⟩
[=COR-0026] NAME: The old chapel above the village
[COR-0027] DESC: A Christian church, yet, Khan will make do.
[COR-0028] LINE: Khan lights a candle for each of her three goddesses in somebody else’s church and asks you, very seriously, not to tell the priest. Then you sit in the back pew together for an hour, and nothing in the whole building makes a sound. You can tell she, despite being such a zealot, respects the establishment and the ideals made for it. A rare, rare piece of kindness from her soul. The Khan you know would ask the priest to convert.
[=COR-0031] NAME: The lake at Starnberg
[COR-0032] DESC: Murky gray water with nice swans.
[COR-0033] LINE: You walk the shore until it’s dark. Khan tries to bless a swan, arms up, full scripture, and it hisses and comes at her with its wings out. She tries to let it bite her, but you pull her away and scold her like crazy. The girl kind of likes it. Freaky.
[=COR-0036] NAME: The Christmas market in Munich
[COR-0037] DESC: A town hall parade. ⟨loud · December⟩
[COR-0038] LINE: Khan buys a wooden star and a paper cone of almonds for you, then goes and stands right under the band with her eyes shut, while you wait at the back of the crowd, as far from the trumpets as you can get.
[=COR-0041] NAME: The hut above the treeline
[COR-0042] DESC: Khan says it’s the nearest thing to the steppe in Europe. ⟨June to September⟩

## MORNINGS · how the turn starts
⟨plays: a morning state at the start of a turn, with one of its lines. “Dreamt of the stairs”: 30% of turns while fracture is 40+ or stress 50+ (stress +4, self-worth −1); the last three lines only for the clue she chose in the prologue. “Heavy”: 60% of turns during a bad stretch (energy −5).⟩
[=COR-0060] LABEL: Dreamt of the stairs
[COR-0064] Forty-one steps. In the dream you count them on the way down, the way you did that night, and you always wake up on forty, one short of the floor. Fuck. You really want to know who did that to you.
[=COR-0065] A hand between your shoulder blades. You always wake before the bottom.
[=COR-0066] The stairwell smelled of lilies again. You can still smell them with your eyes open. ⟨clue: lilies⟩
[=COR-0067] Steel soles on stone, coming down after you. You wake up with your hands over your ears. ⟨clue: boots⟩
[=COR-0068] Somebody humming on the landing above. You almost know the tune this time. ⟨clue: humming⟩
[=COR-0073] LABEL: Heavy
[=COR-0076] The alarm goes three times before your body does anything about it.
[COR-0077] You sit on the edge of the bed, dissasociating for 20 minutes.
[=COR-0078] You find yourself at the sink with the toothbrush in your mouth and no idea how long you’ve been standing there.
[=COR-0079] Breakfast is a cup of tea that goes cold next to your hand.
[COR-0080] The two bells go at half past four. You hear both of them, and you lie there anyway while two hundred pairs of footsteps go down to the yard without you. ⟨at the Institute · CONTINUITY ruling: was “at six… lose count at four”⟩
[COR-0081] Nothing happened. Nothing’s going to happen. You lie there anyway and watch the light move across the ceiling. ⟨Depressed⟩

## EVENING_TEXT · plain evening lines
⟨plays: one line picked at random for an evening action (an early night, calling Ibaraki, drinking at the machine, the bar or in your room). The engine can't check anything for these, so none of them assumes Khan is in the room or that you're still at Tracen. Bavaria has its own drink lines in index.js.⟩
⟨an early night⟩
[=COR-0090] You’re in bed by nine with the light off and the blanket over your head.
[COR-0091] Lights out early. You fall asleep to the building humming.
[=COR-0092] Lights out at half past eight. You’re asleep before you’ve decided to be.
⟨calling Ibaraki⟩
[COR-0095] Your grandmother answers on the second ring, the way she always does.
[=COR-0096] Your grandfather picks up, says “Yes,” and holds the receiver out into the room. You hear your grandmother’s slippers on the tatami.
⟨the vending machine⟩
[COR-0099] The beer machine around the back hums at fifty hertz, low enough that you can stand it. The can is very cold.
[COR-0100] Two cans of beer from the machine around the back. You finish the first one standing right there, with the coins for the second still in your other hand.
⟨the bar⟩
[COR-0102] Six stools say dormant, and the bartender already knows you. He turns the television down as you walk in.
⟨your room⟩
[=COR-0103] You drink in the dark with the window open so the room won’t smell of it.
