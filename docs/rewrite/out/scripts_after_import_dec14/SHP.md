# SHP · js/content/shop.js · The shop: item names and descriptions, "Something new" names, default gift reactions

## Notes for the author
- Item names are kept short: "Soundproof panels" and "Handmade racing shoes". "Something new" has to stay as it is, because MOW-0032 shows it on a chip.
- Horses are myth, so the cobbler's "four Derby winners" are now "four Tokyo Yūshun winners", the real race name from races_real.js, with the macron.
- Spelling: Moulded → Molded, Grey → Gray, colour → color, film → movie.
- The phone card now says whose parents are in Victoria, Australia, without naming Caviar. The physio is glossed as a physical therapist.
- Every mechanic in the descriptions (+25 energy, half the stress and so on) is kept word for word. The default gift lines are all kept.

## ITEMS · the shop list
⟨plays: in the shop list, the name and price with the description under it. Upgrades are owned for good, the physio is used on the spot, gifts go in your bag.⟩

### earplugs · upgrade, ¥80,000 · hyperacusis only
[=SHP-0007] NAME: Custom earplugs
[SHP-0008] DESC: Molded to your ear canals at a clinic in Shinjuku. Training and outings stress you half as much, and they don’t slow your adaptation. A little help in races too.

### panels · upgrade, ¥250,000
[SHP-0011] NAME: Soundproof panels
[SHP-0012] DESC: Gray foam over the wall by your bed, bumpy like the inside of an egg carton. Rest does more, and you sleep badly less often.

### shoes · upgrade, ¥400,000
[SHP-0015] NAME: Handmade racing shoes
[SHP-0016] DESC: From an old cobbler in Asakusa who has made shoes for four Tokyo Yūshun winners. He measures your feet three times. A small edge in every race.

### physio · service, ¥30,000
[=SHP-0019] NAME: Private physio session
[SHP-0020] DESC: An hour on the table with a physical therapist who knows what she’s doing. +25 energy, and an injury heals a turn faster. Doesn’t use your turn.

### phonecard · gift, ¥5,000
[=SHP-0022] NAME: International phone card
[SHP-0022b] DESC: Fifty minutes to anywhere. Somebody you know calls her parents in Victoria, Australia, every night.

### seeds · gift, ¥3,000
[=SHP-0023] NAME: Heirloom seed packets
[SHP-0023b] DESC: Old varieties in brown paper, from a seed shop in Kichijoji where the owner writes every label by hand.

### parts · gift, ¥12,000
[=SHP-0024] NAME: Surplus aircraft parts
[SHP-0024b] DESC: A servo, a carbon spar and a bag of rivets from the junk market in Akihabara. You have no idea what any of it does.

### incense · gift, ¥2,500
[=SHP-0025] NAME: Temple incense
[SHP-0025b] DESC: Sandalwood sticks from the temple shop. The smell gets into everything you own.

### mandarins · gift, ¥1,500
[=SHP-0026] NAME: A bag of mandarins
[SHP-0026b] DESC: Ten of them, in a red net. Your fingers smell like them all day.

### tea · gift, ¥4,000
[=SHP-0027] NAME: Loose-leaf Assam
[SHP-0027b] DESC: A tin from the import shop. One cup and your heart runs laps without you.

### chess · gift, ¥3,000
[=SHP-0028] NAME: A book of endgame studies
[SHP-0028b] DESC: Secondhand, from the bookshop streets of Jimbōchō. Two hundred chess positions where every move but one loses.

### flowers · gift, ¥6,000
[=SHP-0029] NAME: A florist’s bouquet
[SHP-0029b] DESC: Roses and baby’s breath in cellophane. Pretty, sure. A little lazy.

### chocolate · gift, ¥3,500 · December to March
[=SHP-0030] NAME: Good chocolate
[SHP-0030b] DESC: A small box from a chocolate shop in Ginza, the kind where they hand it to you with both hands.

### newest · gift, ¥9,000 · rotates monthly
⟨the name must stay "Something new": MOW-0032 shows it on a chip in THE EAR GIRL DRINKS⟩
[=SHP-0031] NAME: Something new
[SHP-0031b] DESC: Whatever this month’s craze is. Every girl in the cafeteria will want one by Friday.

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
[=SHP-0070] {who} says thank you the way people do.
⟨dislike⟩
[=SHP-0071] {who} looks at it, then at you. “Oh. Thanks.”
⟨repeat⟩
[=SHP-0072] {who} holds it up. “You already gave me one of these.”
