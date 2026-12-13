// Traits are tags on the player or an NPC racer. `race` modifiers are read by the race simulator.
//   noiseSensitivity  — 0..1, how hard crowd/hoof noise hits (scaled down by the `adaptation` meter)
//   noiseImmune       — ignores noise entirely
//   intimidateImmune  — ignores intimidation
//   noiseAura         — makes noise for nearby runners (Königsstätten steel boots, Khan's chanting)
//   intimidate        — bonus to intimidation attempts (0..1)
//   awareness         — +/- to positioning reads (corner blocks, thread-the-gap)
//   bigStage          — bonus in G1s / big crowds (fraction of speed)

export const TRAITS = {
  hyperacusis: {
    name: 'Hyperacusis',
    kind: 'curse',
    desc: 'Since the stairs, every sound fucks you over. Adaptation dulls it. So would... other things.',
    race: { noiseSensitivity: 1 },
  },
  depressed: {
    name: 'Depressed',
    kind: 'curse',
    desc: 'It’s been grey since the stairs. Stress hits you twice as hard, and some days it picks what you do for you. Love, a quiet world, beating your sister, or not caring at all would end it.',
  },
  numb: {
    name: 'Numb',
    kind: 'scar',
    desc: 'You stopped caring the night you turned the dial up. Stress barely lands now, and nothing good does either. You’ll try things you used to know better than to try.',
  },
  silence: {
    name: 'Silence',
    kind: 'scar',
    desc: 'She turned the volume up until her ears gave out. Noise and intimidation can’t touch her now, and she can’t hear the field coming up behind her.',
    race: { noiseImmune: true, intimidateImmune: true, awareness: -0.12 },
  },
  ironboots: {
    name: 'Iron Boots',
    kind: 'gift',
    desc: 'Königsstätten boots with steel plates in the soles. Every stride rings.',
    race: { noiseAura: 1, intimidate: 0.1 },
  },
  doctrine: {
    name: 'Königsstätten Doctrine',
    kind: 'gift',
    desc: 'Taught from childhood to slow a field down. Tells you where to sit, where to look, and when to change the pace.',
    race: { intimidate: 0.25, awareness: 0.05 },
  },
  showboat: {
    name: 'Showboat',
    kind: 'gift',
    desc: 'Runs for the crowd and gets faster when it’s big. Gets louder too.',
    race: { bigStage: 0.012, noiseAura: 0.5 },
  },
  reluctant: {
    name: 'Shy Star',
    kind: 'quirk',
    desc: 'Unbeaten, and frightened of what that does to people. Shrinks a little on the biggest stages.',
    race: { bigStage: -0.006 },
  },
  zealot: {
    name: 'Zealot',
    kind: 'quirk',
    desc: 'Prays out loud on the gallop.',
    race: { noiseAura: 0.8, intimidate: 0.05 },
  },
  tinkerer: {
    name: 'Engineer',
    kind: 'gift',
    desc: 'Agnes blood. Yeah? Your perfect stride? She calculated how to beat it already.',
    race: { awareness: 0.1 },
  },
};
