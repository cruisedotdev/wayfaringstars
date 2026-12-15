# EQT · js/engine/qte.js · Noise quicktime results and the first-time note

## Notes for the author
- All kept. The result labels (DEAD QUIET, QUIET, LOUD, PEAK, TOO LATE) are plain on purpose. The gray note after the first quicktime event says what you asked it to say (chat, Dec 14), so it stays word for word.


## Quicktime result labels and the first-time note
[=EQT-0025] PERFECT: DEAD QUIET
[=EQT-0025b] QUIET: QUIET
[=EQT-0025c] LOUD: LOUD
[=EQT-0025d] PEAK: PEAK
[=EQT-0025e] LATE: TOO LATE
[=EQT-0122] qte-${s.seed}-${s.absTurn}-${s.qteN}
[=EQT-0141] TEXT: Quicktime events from now on last ${Math.round(cfg.ms / 1000)} seconds instead of ${Math.round(cfg.firstMs / 1000)}. They only stop if you find a way to deal with your hyperacusis.
