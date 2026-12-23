// Dev panel — enable with ?dev in the URL, toggle with the backtick key (OPTIONS › KEYBINDS).
// Edits apply to the live state; most changes show on the next hub render.
import { h, clear, win, btn, toast } from './dom.js';
import { isKey, keyName } from './keys.js';

export function installDev(app) {
  const on = new URLSearchParams(location.search).has('dev');
  if (!on) return;
  let panel = null;
  const toggle = () => {
    if (panel) { panel.remove(); panel = null; return; }
    panel = h('div.dev');
    document.body.appendChild(panel);
    render();
  };
  const render = () => {
    if (!panel) return;
    clear(panel);
    const g = app.game;
    if (!g) { panel.append(win('DEV', h('p.dim', 'Start or load a game first.'))); return; }
    const s = g.state;
    const act = (label, fn) => btn(label, () => { fn(s, g); toast(`dev: ${label}`); render(); });
    const bond = (id, k, d) => { const b = g.bond(id); b.met = true; b[k] = Math.max(0, Math.min(100, (b[k] || 0) + d)); };
    panel.append(win('DEV', [
      h('div', act('+100 all stats', () => g.content.statIds.forEach((k) => { s.roofs[k] = Math.max(s.roofs[k], s.stats[k] + 100); s.stats[k] += 100; })),
        act('+100 roofs', () => g.content.statIds.forEach((k) => { s.roofs[k] += 100; })),
        act('energy 100', () => { s.m.energy = 100; s.m.stress = 0; }),
        act('+¥1M', () => { s.m.money += 1e6; }),
        act('+2000 renown', () => { s.m.renown += 2000; })),
      // Steps of 20 within the meter's own range (König's treasury runs into the thousands: steps of 100).
      h('div', ...Object.entries(g.path.meters || {}).flatMap(([k, d]) => { const st = (d.max ?? 100) > 1000 ? 100 : 20; return [act(`${k} +${st}`, () => { s.m[k] = Math.min(d.max ?? 100, (s.m[k] || 0) + st); }), act(`${k} −${st}`, () => { s.m[k] = Math.max(d.min ?? 0, (s.m[k] || 0) - st); })]; })),
      h('div', act('alcohol +20', () => { s.m.alcohol = Math.min(100, s.m.alcohol + 20); }), act('alcohol 0', () => { s.m.alcohol = 0; }), act('gambling +20', () => { s.m.gambling = Math.min(100, s.m.gambling + 20); })),
      h('div', ...Object.keys(s.bonds).filter((id) => g.content.cast[id]?.racer || id === 'trainer').flatMap((id) => [act(`${id} ♦+20`, () => bond(id, 'bond', 20)), act(`${id} ⚔+20`, () => bond(id, 'rivalry', 20))])),
      h('div', act('khan stage +1', () => { const b = g.bond('khan'); b.met = true; b.rstage = Math.min(4, (b.rstage || 0) + 1); b.romance = b.rstage >= 3; }),
        act('stress +20', () => { s.m.stress = Math.min(100, s.m.stress + 20); }), act('debt +100k', () => { s.m.debt = (s.m.debt || 0) + 100000; }),
        act('worth +20', () => { if ('worth' in s.m) s.m.worth = Math.min(100, s.m.worth + 20); }), act('worth −20', () => { if ('worth' in s.m) s.m.worth = Math.max(0, s.m.worth - 20); }), act('trait: silence', () => { s.traits = s.traits.filter((t) => t !== 'hyperacusis'); if (!s.traits.includes('silence')) s.traits.push('silence'); }), act('heal', () => { s.injury = null; })),
      h('div', act('jump: late Dec', () => { s.time.turn = 23; }), act('flag oathClaimed', () => { s.flags.oathClaimed = true; }), act('flag konigChallenge', () => { s.flags.konigChallenge = true; })),
      h('p.dim', 'Changes show after the next action or hub refresh.'),
      h('pre', JSON.stringify({ time: s.time, m: s.m, flags: s.flags, traits: s.traits, career: { status: s.career.status, hail: s.career.hail, tier: s.career.tier, rank: s.career.rank } }, null, 1)),
      btn('close', toggle),
    ]));
  };
  document.addEventListener('keydown', (e) => { if (isKey(e, 'dev')) { e.preventDefault(); toggle(); } });
  toast(`Dev mode is on. ${keyName('dev') ? `Press ${keyName('dev')} for the panel.` : 'The panel has no key: OPTIONS, Keybinds.'}`);
}
