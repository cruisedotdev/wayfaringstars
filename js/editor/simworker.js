// The editor's worker (PLAN §5.5, §5.6): simulate careers and fast-forward to a test date off the
// page's thread. Messages in: { cmd: 'sim', disc, games, seed } | { cmd: 'ff', disc, target, seed }.
// Out: { type: 'game', i, r } progress, then { type: 'report', report } | { type: 'ff', state,
// reached } | { type: 'error', msg }.
import { buildContent } from '../content/index.js';
import { compileDisc, discPathId } from '../disc/compile.js';
import { simulate, fastForward } from '../sim/sim.js';

let base = null;
self.onmessage = async (e) => {
  const m = e.data;
  try {
    base ||= buildContent();
    const world = compileDisc(m.disc, base);
    const pid = discPathId(m.disc);
    if (m.cmd === 'sim') {
      const report = await simulate(world, pid, { games: m.games || 20, seed: m.seed || 1, onGame: (r, i) => self.postMessage({ type: 'game', i, r }) });
      self.postMessage({ type: 'report', report });
    } else if (m.cmd === 'ff') {
      let n = 0;
      const out = await fastForward(world, pid, m.target, { seed: m.seed || 1, onTurn: (g) => { if (++n % 6 === 0) self.postMessage({ type: 'turn', date: g.dateShort() }); } });
      self.postMessage({ type: 'ff', ...out });
    }
  } catch (err) {
    self.postMessage({ type: 'error', msg: String(err?.message || err), stack: String(err?.stack || '') });
  }
};
