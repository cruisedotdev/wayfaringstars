// Zugzwang König's career: the war map (hub panel). (Written in pass 3; see docs/konig/BRIEF.md.)
export function warMapText(game) {
  return `FRONT ${Math.round(game.state.m.front ?? 50)}`;
}
