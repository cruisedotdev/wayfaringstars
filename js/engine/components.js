// Advanced components (PLAN §4.8): code a disc author types in, with full access (decision: no
// sandbox, no warning). A component is { id, name, trigger: 'init' | 'manual' | <rule moment>, code,
// off }. Its code is the body of a function called with one argument, `wfs`:
//
//   wfs.state, wfs.game          the live game (anything goes)
//   wfs.vars                     what the moment passes in (place, grade, raceId… see rules.js)
//   wfs.apply(effects)           apply effects (effects.js), shown like a rule's; returns the lines
//   wfs.cond(condition)          check a condition (conditions.js) → true/false
//   wfs.queue(eventId, inTurns)  queue an event
//   await wfs.play(beats|eventId) play beats (or an event) now
//   wfs.rng()                    0..1 from the game's seeded RNG
//   wfs.data                     this disc's own bag, saved in the save (state.discData)
//   wfs.ui.hubButton({ id, label, desc, onClick })     a button in the hub's DISC window
//   wfs.ui.statusWindow({ id, title, render })         a window in the hub's first column
//   wfs.ui.statPanel({ id, title, render })            a window under STATS
//   await wfs.ui.modal({ title, text, buttons })       a box; resolves with the button's index
//   (render() returns a string of text, or a DOM element in the browser.)
//
// An error is caught, shown with the component's name, and the component is switched off for this
// save (state.componentsOff), so a broken one never takes the save down with it.
import { applyEffects } from './effects.js';
import { evalCond } from './conditions.js';
import { eventById } from './events.js';
import { playEvent } from './scenes.js';

export const COMPONENT_TRIGGERS = ['init', 'manual'];

function compile(c) {
  // eslint-disable-next-line no-new-func
  return new Function('wfs', `"use strict";\nreturn (async () => {\n${c.code || ''}\n})();`);
}

// Compile a disc's components for a game (once per load). Returns the list, or null if none.
export function setupComponents(game) {
  const list = (game.path.components || []).filter((c) => c && c.code && !c.off);
  if (!list.length) return null;
  game.ui = { hubButtons: [], statusWindows: [], statPanels: [] };
  game.components = list.map((c) => {
    try { return { ...c, fn: compile(c) }; } catch (e) { return { ...c, fn: null, compileError: e.message }; }
  });
  return game.components;
}

function api(game, io, comp, vars) {
  const s = game.state;
  const add = (list, spec) => { const id = spec.id || `${comp.id}.${list.length}`; const i = list.findIndex((x) => x.id === id); const v = { ...spec, id, comp: comp.id }; if (i >= 0) list[i] = v; else list.push(v); };
  return {
    state: s, game, vars,
    apply: (eff) => { const lines = applyEffects(eff, game.ctx({ vars })); if (lines.length) io.notify?.(lines.map((l) => l.text).join(' · ')); return lines; },
    cond: (c) => !!evalCond(c, game.ctx({ vars })),
    queue: (id, inTurns = 0) => applyEffects({ queue: { id, in: inTurns } }, game.ctx()),
    play: async (what) => playEvent(game, io, typeof what === 'string' ? eventById(game, what) : { id: `${comp.id}.play`, title: '', card: false, beats: [].concat(what) }),
    rng: () => game.rng.next(),
    data: (s.discData ||= {}),
    ui: {
      hubButton: (spec) => add(game.ui.hubButtons, { ...spec, run: (extra) => runOne(game, io, comp, extra, spec.onClick) }),
      statusWindow: (spec) => add(game.ui.statusWindows, spec),
      statPanel: (spec) => add(game.ui.statPanels, spec),
      modal: async (spec) => (io.componentModal ? io.componentModal(spec) : 0),
    },
  };
}

async function runOne(game, io, comp, vars = {}, fn = null) {
  const off = (game.state.componentsOff ||= {});
  if (off[comp.id]) return;
  try {
    if (comp.compileError) throw new Error(comp.compileError);
    const w = api(game, io, comp, vars);
    await (fn ? fn(w) : comp.fn(w));
  } catch (e) {
    off[comp.id] = true;
    (game.componentErrors ||= []).push({ id: comp.id, name: comp.name, msg: String(e?.message || e), stack: String(e?.stack || '') });
    await io.notify?.(`Component "${comp.name || comp.id}" failed and is off for this save: ${e?.message || e}`);
  }
}

// At a moment (the same moments rules use), and 'init' when the game is set up or loaded.
export async function runComponents(game, io, trigger, vars = {}) {
  for (const c of game.components || []) if (c.trigger === trigger) await runOne(game, io, c, vars);
}
