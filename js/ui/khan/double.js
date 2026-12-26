// The game itself, with everything about it real except that none of it happened (Agnes Khan's horror, docs/khan/HORROR10.md).
//
//   morningWidget(io, { turns })   the false morning: her own menu, a turn or two of it, and then one of the buttons is a door
//   normalRace(io)                 a race, against fifteen people that she's never met, from the paddock to the results
//
// Both of them play on a copy of the game that's thrown away afterwards. While it's going on nothing is saved, and SAVE in the
// top bar still has the real one in it (docs/khan/HORROR2.md §3).
import { hubModel, performAction, placeBet, freeAction } from '../../engine/actions.js';
import { eveningModel, performEvening } from '../../engine/evening.js';
import { runRace, skipTurn } from '../../engine/flow.js';
import { racesThisTurn, homeCircuit } from '../../engine/races.js';
import { rollMorning } from '../../engine/life.js';
import { clear } from '../dom.js';
import { snd } from './snd.js';

async function withCopy(io, tweak, play) {
  const real = io.game; const state = structuredClone(real.state); const g = Object.assign(Object.create(Object.getPrototypeOf(real)), real, { state }); g.rng = new real.rng.constructor(state);
  const s = g.state; const f = s.flags; for (const k of ['horror', 'horrorAt', 'war']) delete f[k];
  Object.assign(s, { queue: [], invites: [], notices: [], pendingEnding: null, injury: null, lostDay: null }); s.log = s.log.filter((l) => !l.page && !/NIGHT$|^THE (HALL|DOOR)/i.test(l.text)); s.m.heresy = 22; s.m.stress = Math.min(s.m.stress, 24); s.m.energy = 86; s.m.mood = Math.max(s.m.mood, 1); s.time.step = 'hub'; tweak?.(g);
  const ui = io.hubUi; io.hubUi = null; io.game = g;
  // It isn't saved, and what SAVE shows is what's really in the slot.
  io.checkpoint = async () => { io.renderTopbar(); g.state.notices.length = 0; }; const show = io.showSave; io.showSave = () => { io.game = real; try { return show.call(io); } finally { io.game = g; } };
  try { return await play(g); } finally { delete io.checkpoint; delete io.showSave; io.game = real; io.hubUi = ui; io.story = null; clear(io.stage); }
}

const usable = (g) => ({ ...hubModel(g), actions: hubModel(g).actions.filter((a) => a.id !== 'retire') });
export function morningWidget(io, { turns = 1 } = {}) {
  return withCopy(io, (g) => rollMorning(g), async (g) => {
    for (let i = 0; ; i++) {
      let sel; for (;;) { io.renderTopbar(); sel = await io.hub(usable(g)); if (sel.action === 'bet') await io.notify(placeBet(g, sel.raceId, sel.runnerId, sel.stake).map((l) => l.text).join(' · ')); else if (sel.action === 'free') { const t = freeAction(g, sel); if (t) await io.notify(t); } else break; }
      // It's the same button as it always is.
      if (i >= turns) { snd.play('open', { v: 0.9 }); return sel.action; }
      await performAction(g, io, sel, (race, o) => runRace(g, io, race, o)); g.state.pendingEnding = null; g.state.queue = [];
      if (io.evening) { await performEvening(g, io, await io.evening(eveningModel(g))); g.state.pendingEnding = null; g.state.queue = []; }
      skipTurn(g); g.state.m.heresy = 22; g.state.invites = []; g.state.injury = null; rollMorning(g);
    }
  });
}

export function normalRace(io) {
  return withCopy(io, (g) => {
    const { state: s } = g; s.time.phase = 'post'; s.career.status = 'solo'; s.career.debuted = true; s.career.entries = []; s.m.money = Math.max(s.m.money, 9e6); s.m.renown = Math.max(s.m.renown, 60000); s.ranRaceId = null;
    // Nobody that she knows is in it.
    for (const [id, n] of Object.entries(s.world.npcs)) if (n.cast) delete s.world.npcs[id]; s.world.fields = {};
  }, async (g) => {
    // Something small, that she could've gone in for on any weekend. It's one that's really on at the time, in Tokyo if there is one, and if nothing's on it's the week before or after.
    const { time } = g.state; const turn = time.turn; let race = null;
    for (const d of [0, -1, 1, -2, 2]) {
      time.turn = (turn + d + 24) % 24; const l = racesThisTurn(g).filter((r) => /^G[23]$/.test(r.grade) && r.circuit === homeCircuit(g.content.config) && /^[34]yo\+$/.test(r.ages) && r.distance >= 1600);
      race = l.find((r) => r.course === 'Tokyo') || l.find((r) => r.course === 'Nakayama') || l.find((r) => r.grade === 'G3') || l[0]; if (race) break;
    }
    g.state.career.entries = [{ raceId: race.id, year: time.year, turn: time.turn, name: race.name, grade: race.grade, at: g.state.absTurn }]; await runRace(g, io, race, { late: true });
  });
}
