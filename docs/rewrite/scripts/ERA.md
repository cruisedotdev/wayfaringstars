# ERA · js/engine/races.js · Race calendar data, class names, entry lock reasons

## Notes for the author
- All kept. Venues, circuit codes, age classes, the made-up OP race names (Lantern, Kingfisher, Paper Crane…) and the entry lock reasons are data or short plain reasons. The age classes ("2yo", "3yo+") match the real calendar data.

### Round three
- "Break your maiden first" is now "Win a race first".


## Venues, circuits, OP race names, classes
[=ERA-0008] Tokyo
[=ERA-0008b] Nakayama
[=ERA-0008c] Fukushima
[=ERA-0008d] Niigata
[=ERA-0010] UK: EU
[=ERA-0010b] FRANCE: EU
[=ERA-0010c] IRELAND: EU
[=ERA-0010d] GERMANY: EU
[=ERA-0011] USA: US
[=ERA-0011b] AUSTRALIA: OC
[=ERA-0011c] UAE: AS
[=ERA-0011d] Hong Kong
[=ERA-0011e] AS
[=ERA-0011f] SINGAPORE: AS
[=ERA-0023] Nakayama
[=ERA-0023b] Kyoto
[=ERA-0023c] Tokyo
[=ERA-0023d] Kyoto
[=ERA-0023e] Kokura
[=ERA-0023f] Nakayama
[=ERA-0023g] Hanshin
[=ERA-0023h] Chukyo
[=ERA-0024] Nakayama
[=ERA-0024b] Hanshin
[=ERA-0024c] Fukushima
[=ERA-0024d] Tokyo
[=ERA-0024e] Kyoto
[=ERA-0024f] Niigata
[=ERA-0024g] Tokyo
[=ERA-0024h] Hanshin
[=ERA-0024i] Fukushima
[=ERA-0025] Fukushima
[=ERA-0025b] Hanshin
[=ERA-0025c] Hakodate
[=ERA-0025d] Kokura
[=ERA-0025e] Niigata
[=ERA-0025f] Kokura
[=ERA-0025g] Sapporo
[=ERA-0025h] Nakayama
[=ERA-0025i] Hanshin
[=ERA-0025j] Sapporo
[=ERA-0026] Tokyo
[=ERA-0026b] Kyoto
[=ERA-0026c] Niigata
[=ERA-0026d] Tokyo
[=ERA-0026e] Kyoto
[=ERA-0026f] Fukushima
[=ERA-0026g] Nakayama
[=ERA-0026h] Hanshin
[=ERA-0026i] Chukyo
[=ERA-0028] Lantern
[=ERA-0028b] Kingfisher
[=ERA-0028c] Ashen Moon
[=ERA-0028d] Hazel
[=ERA-0028e] Ferryman
[=ERA-0028f] Whitecap
[=ERA-0028g] Cicada
[=ERA-0028h] Harvest Moon
[=ERA-0028i] Paper Crane
[=ERA-0029] Snowmelt
[=ERA-0029b] Ginkgo
[=ERA-0029c] Lighthouse
[=ERA-0029d] Wisteria
[=ERA-0029e] Night Heron
[=ERA-0029f] First Frost
[=ERA-0029g] Tidewater
[=ERA-0029h] Cormorant
[=ERA-0029i] Bellflower
[=ERA-0039] EU
[=ERA-0039b] JP
[=ERA-0051] Duplicate race id ${r.id}
[=ERA-0064] 2yo
[=ERA-0065] 3yo
[=ERA-0066] 3yo+
[=ERA-0067] 4yo+
[=ERA-0072] 2yo
[=ERA-0072b] Junior
[=ERA-0072c] 3yo
[=ERA-0072d] Classic
[=ERA-0072e] 3yo+
[=ERA-0072f] Classic+
[=ERA-0072g] 4yo+
[=ERA-0072h] Senior
[=ERA-0077] class-${calYear}-${turn}
[=ERA-0085] OP
[=ERA-0085b] ${rng.pick(OP_NAMES)} Stakes
[=ERA-0087] 2yo
[=ERA-0091] Make Debut
[=ERA-0092] Make Debut
[=ERA-0094] Maiden
[=ERA-0095] 1-Win Class
[=ERA-0096] OP
[=ERA-0096b] OP
[=ERA-0096c] Open
[=ERA-0128] EU
[=ERA-0140] REASON: Injured (${s.injury.name})
[=ERA-0141] REASON: International races open after the Program
[=ERA-0142] REASON: Already debuted
[=ERA-0144] REASON: Debut first
[=ERA-0145] REASON: Already won
[=ERA-0147] REASON: Debut first
[ERA-0148] REASON: Win a race first
[=ERA-0149] REASON: You’ve outgrown this class
[=ERA-0150] REASON: ${agesText(race.ages)} runners only
[=ERA-0156] REASON: Needs ${need} renown (you have ${eff})
[=ERA-0160] REASON: Can’t afford travel (¥${cost.toLocaleString()})
[=ERA-0163] REASON: Not entered. Late entry ¥${fee.toLocaleString()}
[=ERA-0164] REASON: Late entry costs ¥${fee.toLocaleString()} (you have ¥${Math.max(0, s.m.money).toLocaleString()})
