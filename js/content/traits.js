// Traits are tags on the player or an NPC racer. `race` modifiers are read by the race simulator.
//   noiseSensitivity  — 0..1, how hard crowd/hoof noise hits (scaled down by the `adaptation` meter)
//   noiseImmune       — ignores noise entirely
//   intimidateImmune  — ignores intimidation
//   noiseAura         — makes noise for nearby runners (Königsstätten steel boots, Khan's chanting)
//   intimidate        — bonus to intimidation attempts (0..1)
//   awareness         — +/- to positioning reads (corner blocks, thread-the-gap)
//   bigStage          — bonus in G1s / big crowds (fraction of speed)
// `mods` bend the player's meters and bonds (engine/game.js scaleGain / scaleBond):
//   gain: { meter: × }   multiplies rises (0 stops them)
//   relief: { meter: × } multiplies drops
//   bondGain: ×          multiplies bond rises, except toward anyone in a held trait's `bondExempt`
//   bondNoFloor: true    with bondGain, a rise can round down to 0 (otherwise at least 1)
// `unlocks: { evening: [optionIds] }` opens extra evening options while the trait is held.
// `as: [traitIds]` makes the trait count as those too (their mods, unlocks and checks apply).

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
    mods: { gain: { stress: 2 }, relief: { stress: 1 } },
  },
  numb: {
    name: 'Numb',
    kind: 'scar',
    desc: 'You stopped caring the night you turned the dial up.',
    mods: { gain: { stress: 0.5, worth: 0 }, bondGain: 0.5 },
    unlocks: { evening: ['trouble'] },
  },
  // Counts as Numb everywhere (`as`), cuts every bond gain but Zange's hard (`mods.bondGain`,
  // `bondExempt`, engine/game.js scaleBond), and words the reckless race moves the way she means them
  // (content/tactics.js `alt`).
  tyrannical: {
    name: 'Tyrannical',
    kind: 'scar',
    desc: 'You had your sister broken for a ring. You feel about as much as Numb lets you, and nobody gets close anymore. Except Zange.',
    as: ['numb'], bondExempt: ['zange'],
    mods: { bondGain: 0.25, bondNoFloor: true },
  },
  zangeShadow: {
    name: 'Zange at Your Back',
    kind: 'gift',
    desc: 'Zange goes where you go. Your Willpower ceiling is gone, and the field can feel her behind you: better intimidation.',
    race: { intimidate: 0.2 },
  },
  // König's career: a few months after her mother's death (paths/zugzwang_konig/mech.js griefUntil).
  grieving: {
    name: 'Grieving',
    kind: 'scar',
    desc: 'Your mother is dead. Stress hits you half again as hard, and nothing you do makes you think any better of yourself.',
    mods: { gain: { stress: 1.5, worth: 0 } },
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
