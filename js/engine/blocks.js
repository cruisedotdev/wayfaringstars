// Small lookups for the generic building blocks that used to be Lüft-only code (PLAN §4.2).
//
// Reactions: path.reactions = { moment: { meter: delta } }. The engine adds them to its own effects
// at fixed moments; meters the path doesn't have are skipped. Moments:
//   gateRefusal    she wouldn't go into the gate (breaking point)
//   inquiry        a stewards' inquiry after a tactic (content/tactics.js `after.reaction`)
//   raceDrinkSeen  seen drinking on race day
//   giftLoved      a gift she loved (evening visit)
//   dateLoved      a date at a place she loved
//   loudDate       a date at a loud place, while noise gets to the player
//   callHome       a call home
export function reaction(game, moment) {
  const r = game.path.reactions?.[moment];
  if (!r) return {};
  const out = {};
  for (const [k, v] of Object.entries(r)) if (game.meterDef(k)) out[k] = v;
  return out;
}

// Extra options a held trait opens up (traits.js `unlocks: { evening: [...] }`), `as` included.
export function traitUnlocks(game, kind) {
  const out = [];
  for (const t of game.activeTraits()) for (const id of game.content.traits?.[t]?.unlocks?.[kind] || []) if (!out.includes(id)) out.push(id);
  return out;
}
