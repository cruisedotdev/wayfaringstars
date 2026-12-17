// Career summary block — used by post-stage reviews and the ending screen.
import { h, win } from './dom.js';
import { grade } from '../engine/tables.js';
import { fmtMoney } from '../engine/util.js';

export function careerSummaryView(game, sm) {
  const tiers = game.content.config.tiers;
  const houseName = (id) => game.content.houses[id]?.name || '—';
  const hail = sm.hailName || { house: houseName(game.state.house), tracen: 'Tracen Academy', free: 'No one (free racer)', solo: 'Solo-taught' }[sm.hail] || (sm.status === 'solo' ? 'Solo-taught' : '—');
  return h('div', { style: { textAlign: 'left' } },
    win('RECORD', [
      h('div.kv',
        h('span.k', 'Career'), h('span', `${sm.years} year${sm.years === 1 ? '' : 's'} · ${sm.starts} starts · ${sm.wins} wins`),
        h('span.k', 'Graded'), h('span', `G1 ×${sm.g1}  G2 ×${sm.g2}  G3 ×${sm.g3}`),
        h('span.k', 'Ran for'), h('span', hail),
        h('span.k', 'Peak'), h('span', tiers.map((t) => `${t.name} #${sm.peak?.[t.id] ?? '—'}`).join(' · ')),
        h('span.k', 'Purse'), h('span', fmtMoney(sm.money)),
        h('span.k', 'Renown'), h('span', Math.round(sm.renown).toLocaleString())),
      sm.bigWins.length ? h('div', { style: { marginTop: '8px' } }, h('span.dim', 'G1 victories: '), sm.bigWins.join(' · ')) : null,
    ]),
    win('FINAL STATS', h('div.row', { style: { flexWrap: 'wrap', gap: '14px' } },
      game.content.stats.map((st) => h('span', h('span.dim', st.short + ' '), h('span.pixel', { style: { fontSize: '22px' } }, grade(game.content, sm.stats[st.id])), ` ${Math.round(sm.stats[st.id])}`)))),
    sm.bonds.length ? win('BONDS', h('div.row', { style: { flexWrap: 'wrap', gap: '6px 16px' } },
      sm.bonds.filter((b) => !game.content.cast[b.id]?.noSocial).map((b) => h('span', b.name, h('span.dim', ` ♦${Math.round(b.bond)}`), b.rivalry >= 20 ? h('span.down', ` ⚔${Math.round(b.rivalry)}`) : null, b.romance ? h('span.up', ' ♥') : null)))) : null,
  );
}
