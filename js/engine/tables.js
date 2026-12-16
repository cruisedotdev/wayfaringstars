// Lookups over the world's tables (stat grades, standing labels, vice levels, romance stage names).
// The tables live in the world (content/index.js for canon, the compiled disc otherwise); these read
// them from `content`, so the engine and UI never import content modules directly.

// Letter grade for a stat value: the first band whose minimum it reaches.
export function grade(content, v) {
  const bands = content.gradeBands;
  for (const [min, g] of bands) if (v >= min) return g;
  return bands.at(-1)?.[1] ?? 'G';
}

// Standing label: the first band whose `max` the value is at or under (`lt`: strictly under).
export function standingLabel(content, v) {
  const bands = content.standingBands;
  for (const b of bands) if (b.max != null ? v <= b.max : b.lt != null ? v < b.lt : true) return b.label;
  return bands.at(-1).label;
}

// A vice meter shown as a level name (def.levels spread evenly over 0–100).
export function viceLevel(def, v) {
  const lv = def.levels;
  return lv[Math.min(lv.length - 1, Math.floor(v / (100 / lv.length + 0.0001)))];
}
