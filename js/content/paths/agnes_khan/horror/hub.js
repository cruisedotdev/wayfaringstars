// A hub that isn't the hub (ui/khan/nights.js hubWidget), and the scenes behind its buttons.
const S = (game) => ['speed', 'stamina', 'strength', 'willpower', 'intelligence', 'charisma'].map((k) => Math.round(game.state.stats[k]));

// The false hub (widget `emptyhub`): play `n` things in it, each once.
//   { stats: [labels], values?: [numbers], name?, people: [names], actions: [{ id, label, desc, off, beats }], note, log }
export function academy(ctx, spec, n, seen = []) {
  if (n <= 0) return [];
  const g = ctx.game;
  const v = spec.values || S(g);
  const acts = spec.actions.filter((a) => !a.off && !seen.includes(a.id));
  if (!acts.length) return [];
  return [{
    widget: 'emptyhub',
    spec: {
      name: spec.name ?? g.state.name, rank: spec.rank, when: spec.when, stats: spec.stats.map((label, i) => [label, v[i]]), people: spec.people, clock: spec.clock,
      actions: spec.actions.map((a) => ({ id: a.id, label: a.label, desc: a.desc, off: !!a.off || seen.includes(a.id) })), status: spec.status, note: spec.note, log: spec.log, left: n,
      bot: (r) => acts[Math.floor(r() * acts.length)].id,
    },
    done: (c, id) => {
      const a = acts.find((x) => x.id === id) || acts[0];
      return [...(typeof a.beats === 'function' ? a.beats(c) : a.beats), () => academy(c, spec, n - 1, [...seen, a.id])];
    },
  }];
}
