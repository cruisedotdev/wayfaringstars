# UFN · js/ui/finale.js · The World No.1 finale screens

## Notes for the author
- All kept: section titles (THE BOARD, THE ROAD, THE FIVE, WHERE THEY ARE NOW, FROM THE FIRST DAY), stat labels and the SVG chart markup. They're headings over your own numbers, and plain is right for them.


## Finale
[=UFN-0015] (prefers-reduced-motion: reduce)
[=UFN-0038] WORLD RANKINGS · ${sm.summitAt || s.time.year}
[=UFN-0039] No.1
[=UFN-0049] WHERE THEY ARE NOW
[=UFN-0052] CONTINUE
[=UFN-0067] THE BOARD
[=UFN-0069] div.rank-row.frow${r.player ? '.me' : ''}
[=UFN-0078] --from
[=UFN-0105] <svg viewBox="0 0 ${W} ${H}" class="road" role="img" aria-label="World rank over time">${ticks}${rankTicks}<path d="${d}" class="line" pathLength="1"/>${dots}<text x="${x(t1) - 4}" y="${y(1) - 8}" class="top" text-anchor="end">No.1</text></svg>
[=UFN-0106] THE ROAD
[=UFN-0106b] World rank, month by month. Dots are G1 wins.
[=UFN-0111] STARTS
[=UFN-0111b] WINS
[=UFN-0111c] ABROAD
[=UFN-0111d] SEASONS
[=UFN-0127] THE FIVE
[=UFN-0132] Beaten ×${st.beaten} · lost to her ×${st.lost}
[=UFN-0138] FROM THE FIRST DAY
[=UFN-0163] &amp;
[=UFN-0163b] &lt;
