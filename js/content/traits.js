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
    desc: 'Since the stairs, every sound fucks you over. Noise costs you speed and stamina in races, and stress everywhere else. Adaptation dulls it. So would… other things.',
    race: { noiseSensitivity: 1 },
  },
  depressed: {
    name: 'Depressed',
    kind: 'curse',
    desc: 'Everything’s been gray since the stairs. Stress hits you twice as hard, and some days it decides what you do instead of you.',
  },
  numb: {
    name: 'Numb',
    kind: 'scar',
    desc: 'You stopped caring the night you turned the dial up.',
  },
  // Counts as Numb everywhere (`as`), cuts every bond gain but Zange's hard (`bondMult`,
  // `bondExempt`, engine/game.js scaleBond), and words the reckless race moves the way she means them.
  tyrannical: {
    name: 'Tyrannical',
    kind: 'scar',
    desc: 'You had your sister broken for a ring. You feel about as much as Numb lets you, and nobody gets close anymore. Except Zange.',
    as: ['numb'], bondMult: 0.25, bondExempt: ['zange'], cruelTactics: true,
  },
  zangeShadow: {
    name: 'Zange at Your Back',
    kind: 'gift',
    desc: 'Zange goes where you go. Your Willpower ceiling is gone, and the field can feel her behind you: better intimidation.',
    race: { intimidate: 0.2 },
  },
  silence: {
    name: 'Silence',
    kind: 'scar',
    desc: 'Noise and intimidation can’t touch you now, and you can’t hear the field coming up behind you either.',
    race: { noiseImmune: true, intimidateImmune: true, awareness: -0.12 },
  },
  ironboots: {
    name: 'Iron Boots',
    kind: 'gift',
    desc: 'Makes noise for nearby runners. Slight intimidation bonus.',
    race: { noiseAura: 1, intimidate: 0.1 },
  },
  doctrine: {
    name: 'Königsstätten Doctrine',
    kind: 'gift',
    desc: 'Strong intimidation. Slightly better at finding gaps. Taught at the Institute, the house’s school: the Gaze, the Pace and the Form.',
    race: { intimidate: 0.25, awareness: 0.05 },
  },
  showboat: {
    name: 'Showboat',
    kind: 'gift',
    desc: 'Faster in G1s. Makes noise for nearby runners.',
    race: { bigStage: 0.012, noiseAura: 0.5 },
  },
  reluctant: {
    name: 'Shy Star',
    kind: 'quirk',
    desc: 'A little slower in G1s.',
    race: { bigStage: -0.006 },
  },
  zealot: {
    name: 'Zealot',
    kind: 'quirk',
    desc: 'Makes noise for nearby runners. Prays out loud the whole race.',
    race: { noiseAura: 0.8, intimidate: 0.05 },
  },
  tinkerer: {
    name: 'Engineer',
    kind: 'gift',
    desc: 'Better at finding gaps, and boxed in less often.',
    race: { awareness: 0.1 },
  },
};
