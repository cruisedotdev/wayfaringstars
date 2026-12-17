// Romance stages: a track separate from bond (0 Roommates … 4 Steady; names in game.content.romanceStages,
// canon: content/life.js).
// The old boolean `bond.romance` is kept in sync (true at stage 3+), so endings and older content
// that read it keep working.

export function stageName(game, n) { return game.content.romanceStages[n]?.name ?? '—'; }

// value: a number raises the stage to at least that; '+1' / '-1' move it; '=n' sets it exactly.
// Shows a full-screen card when the stage rises.
export function setStage(game, id, value, { silent = false, exact = false } = {}) {
  const b = game.bond(id);
  const before = b.rstage ?? 0;
  let next;
  if (typeof value === 'string' && /^[+-]/.test(value)) next = before + parseInt(value, 10);
  else if (typeof value === 'string' && value.startsWith('=')) next = Number(value.slice(1));
  else next = exact ? Number(value) : Math.max(before, Number(value));
  next = Math.max(0, Math.min(game.content.romanceStages.length - 1, next));
  if (next === before) return null;
  b.rstage = next;
  b.rstageAt = game.state.absTurn;
  b.romance = next >= 3;
  b.met = true;
  const st = game.content.romanceStages[next];
  if (!silent && next > before) game.pushCard(st.name.toUpperCase(), `${game.name(id)} · ${st.sub}`, 'romance');
  game.log(`${game.name(id)}: ${before < next ? '' : 'back to '}${st.name}.`);
  return { from: before, to: next, up: next > before };
}

// Turn-start bookkeeping: the first stage comes on its own once she has got under your skin.
export function romanceTick(game) {
  const s = game.state;
  for (const [id, r] of Object.entries(game.path.romances || {})) {
    const b = s.bonds[id];
    if (!b?.met) continue;
    if ((b.rstage ?? 0) === 0 && r.thorn && evalThorn(game, r.thorn)) setStage(game, id, 1);
  }
}

function evalThorn(game, cond) {
  return typeof cond === 'function' ? !!cond(game) : (game.bond(cond.id).rivalry >= (cond.rivalry ?? 20));
}

// Can the player make a move on `id` now? Returns { ok, ready, cooling }.
export function moveState(game, id) {
  const r = game.path.romances?.[id];
  if (!r) return { ok: false };
  const b = game.bond(id);
  const cooling = (b.rcool ?? -1) > game.state.absTurn;
  const stage = b.rstage ?? 0;
  return { ok: stage >= 1 && stage < 3 && !cooling, cooling, stage, def: r };
}
