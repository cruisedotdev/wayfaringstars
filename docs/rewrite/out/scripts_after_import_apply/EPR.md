# EPR · js/engine/progression.js · Race rewards, ranking points, aging, ascension

## Notes for the author
- All kept: reward chips, log lines and rank notices, which have to be read at a glance.


## Rewards and rankings
[=EPR-0045] scalp_${id}
[=EPR-0046] scalp_${id}
[=EPR-0046b] scalp_${id}
[=EPR-0068] TEXT: Program keeps ${fmtMoney(purse - prize)}
[=EPR-0069] TEXT: +${pts} ranking pts
[=EPR-0070] TEXT: Beat ${game.name(x.id)}: +${x.v} pts, and she drops ${Math.round(x.v * W.dentShare)}
[=EPR-0072] NAME: Overexertion strain
[=EPR-0076] ${race.name}: finished ${ordinal(place)} of ${field}.${prize ? ` ${fmtMoney(prize)}.` : ''}
[=EPR-0134] TEXT: −${loss} ${statById[k].name} (age)
[=EPR-0205] ASCENSION: top ${cfg.unlockRank} in ${cur.name}. You now count in the ${next.name} rankings.
[=EPR-0212] WORLD No.1: nobody is ranked above you.
[=EPR-0237] scalp_${id}
