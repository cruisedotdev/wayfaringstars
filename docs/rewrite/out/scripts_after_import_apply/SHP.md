# SHP · js/content/shop.js · The shop: item names and descriptions, "Something new" names, default gift reactions

## Notes for the author
- Item names are kept short: "Soundproof panels" and "Handmade racing shoes". "Something new" has to stay as it is, because MOW-0032 shows it on a chip.
- Horses are myth, so the cobbler's "four Derby winners" are gone (the fix pass cut the line to what the shoes do).
- Spelling: Moulded → Molded, Grey → Gray, colour → color, film → movie.
- The phone card now says whose parents are in Victoria, Australia, without naming Caviar. The physio is glossed as a physical therapist.
- Every mechanic in the descriptions (+25 energy, half the stress and so on) is kept word for word. The default gift lines are kept, except the neutral one.

### Fix pass
- Item descriptions now say what the thing is and stop. Cut: the egg-carton simile, the tea that makes your heart run laps, the mandarin smell, "Pretty, sure. A little lazy.", the Ginza both-hands bit and the other tails.
- The shoes are now just "Made to measure by an old cobbler in Asakusa." The physio is "An hour with a physical therapist."
- The neutral gift reaction ("says thank you the way people do") is now "{who} says thanks and puts it aside."

### Round three
- The four things you buy for yourself now say what the code does, with its numbers: earplugs halve noise stress in training, cost less stress on loud dates and cut race noise by 12% (they do nothing on outings, which the old line claimed); panels make Rest lower 25% more stress and make “Slept badly” mornings rarer; the shoes give Speed +2.5% and Strength +1.5% in races; the physio is Energy +25 and one turn off an injury.
- Gift lines say what the thing is and stop. The phone card keeps its hint about whose family is in Australia, and “Something new” now says it changes every month.


## ITEMS · the shop list
⟨plays: in the shop list, the name and price with the description under it. Upgrades are owned for good, the physio is used on the spot, gifts go in your bag.⟩

### earplugs · upgrade, ¥80,000 · hyperacusis only
[=SHP-0007] NAME: Custom earplugs
[SHP-0008] DESC: Halves noise stress from training. Loud dates cost less stress, and Adaptation still rises. 12% less noise in races.

### panels · upgrade, ¥250,000
[SHP-0011] NAME: Soundproof panels
[SHP-0012] DESC: Rest lowers 25% more stress. Fewer “Slept badly” mornings.

### shoes · upgrade, ¥400,000
[SHP-0015] NAME: Handmade racing shoes
[SHP-0016] DESC: Speed +2.5% and Strength +1.5% in every race.

### physio · service, ¥30,000
[=SHP-0019] NAME: Private physio session
[SHP-0020] DESC: Energy +25. An injury heals one turn sooner. Doesn’t use your turn.

### phonecard · gift, ¥5,000
[=SHP-0022] NAME: International phone card
[SHP-0022b] DESC: Fifty minutes of calls abroad. Someone you know calls home to Australia every night.

### seeds · gift, ¥3,000
[=SHP-0023] NAME: Heirloom seed packets
[SHP-0023b] DESC: Old varieties from a seed shop in Kichijoji.

### parts · gift, ¥12,000
[=SHP-0024] NAME: Surplus aircraft parts
[SHP-0024b] DESC: A servo, a carbon spar and a bag of rivets.

### incense · gift, ¥2,500
[=SHP-0025] NAME: Temple incense
[SHP-0025b] DESC: Sandalwood sticks from the temple shop.

### mandarins · gift, ¥1,500
[=SHP-0026] NAME: A bag of mandarins
[SHP-0026b] DESC: Ten mandarins in a red net.

### tea · gift, ¥4,000
[=SHP-0027] NAME: Loose-leaf Assam
[SHP-0027b] DESC: A tin of strong black tea.

### chess · gift, ¥3,000
[=SHP-0028] NAME: A book of endgame studies
[SHP-0028b] DESC: Two hundred chess endgames where only one move wins. Secondhand.

### flowers · gift, ¥6,000
[=SHP-0029] NAME: A florist’s bouquet
[SHP-0029b] DESC: Roses and baby’s breath in cellophane.

### chocolate · gift, ¥3,500 · December to March
[=SHP-0030] NAME: Good chocolate
[SHP-0030b] DESC: A small box from a chocolate shop in Ginza.

### newest · gift, ¥9,000 · rotates monthly
⟨the name must stay "Something new": MOW-0032 shows it on a chip in THE EAR GIRL DRINKS⟩
[=SHP-0031] NAME: Something new
[SHP-0031b] DESC: This month’s craze. It changes every month.

## NEWEST · what "Something new" is this month
⟨plays: the name of the month's "Something new" when it's in your bag or given as a gift.⟩

[SHP-0036] NAME: A Game Boy Advance in this season’s color
[=SHP-0037] NAME: A camera-phone strap and case set
[=SHP-0038] NAME: Tapioca tea from the new stand
[=SHP-0039] NAME: A purikura sticker album
[=SHP-0040] NAME: A MiniDisc of this week’s chart
[=SHP-0041] NAME: Platform sandals
[=SHP-0042] NAME: A new-model virtual pet
[=SHP-0043] NAME: A waterproof disposable camera
[=SHP-0044] NAME: Glitter nail art kit
[=SHP-0045] NAME: A folding kick scooter
[SHP-0046] NAME: A region-free DVD of a movie not out here yet
[=SHP-0047] NAME: This week’s manga anthology, the day it came out

## GIFT_LINES_DEFAULT · reactions when a cast member has no line of her own
⟨plays: one line after you give a gift, by how much she likes it: love, like, neutral, dislike, repeat.⟩

⟨love⟩
[=SHP-0068] {who} goes quiet, then very pleased. She keeps turning it over in her hands.
⟨like⟩
[=SHP-0069] {who} thanks you, and means it.
⟨neutral⟩
[SHP-0070] {who} says thanks and puts it aside.
⟨dislike⟩
[=SHP-0071] {who} looks at it, then at you. “Oh. Thanks.”
⟨repeat⟩
[=SHP-0072] {who} holds it up. “You already gave me one of these.”
