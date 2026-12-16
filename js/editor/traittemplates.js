// Ready-made modular traits for the Traits tab. Adding one copies it into the disc to edit freely.
const mod = (what, target, dir, pct, extra = {}) => ({ kind: 'mod', what, target, dir, pct, ...extra });
const when = (on, d, cue, extra = {}) => ({ kind: 'when', on, chance: 100, do: d, cue, ...extra });

export const TRAIT_TEMPLATES = [
  { id: 'insomniac', name: 'Insomniac', kind: 'curse', parts: [
    when('turnStart', { m: { energy: -15 } }, 'You were up until four again.', { chance: 30 }),
    mod('meterRise', 'energy', 'lower', 20),
  ] },
  { id: 'pumped_up', name: 'Pumped Up', kind: 'gift', parts: [
    mod('statGain', '*', 'raise', 10, { while: { meter: 'stress', lt: 40 } }),
    when('raceResult', { m: { energy: 10 } }, 'You’re still buzzing from the win.', { if: { expr: 'won' } }),
  ] },
  { id: 'early_riser', name: 'Early Riser', kind: 'gift', parts: [
    when('turnStart', { m: { energy: 8 } }, 'You’re up before the alarm.', { chance: 20 }),
  ] },
  { id: 'night_owl', name: 'Night Owl', kind: 'quirk', parts: [
    when('action:rest', { m: { energy: -5 }, stats: { intelligence: 3 } }, 'You read until the sky goes grey.', { chance: 40 }),
  ] },
  { id: 'iron_lungs', name: 'Iron Lungs', kind: 'gift', parts: [
    mod('statGain', 'stamina', 'raise', 20),
    mod('raceStat', 'stamina', 'raise', 3),
  ] },
  { id: 'glass_legs', name: 'Glass Legs', kind: 'curse', parts: [
    mod('trainFail', null, 'raise', 50),
  ] },
  { id: 'thick_skin', name: 'Thick Skin', kind: 'gift', parts: [
    mod('meterRise', 'stress', 'lower', 30),
  ] },
  { id: 'worrier', name: 'Worrier', kind: 'curse', parts: [
    mod('meterRise', 'stress', 'raise', 30),
    when('raceBefore', { m: { stress: 5 } }, 'You check your laces four times.', { chance: 50 }),
  ] },
  { id: 'stage_fright', name: 'Stage Fright', kind: 'curse', parts: [
    mod('raceStat', 'intelligence', 'lower', 8),
    when('raceBefore', { m: { stress: 4 } }, 'Your hands won’t stop shaking.', { chance: 40 }),
  ] },
  { id: 'social_butterfly', name: 'Social Butterfly', kind: 'gift', parts: [
    mod('bondGain', null, 'raise', 50),
  ] },
  { id: 'homesick', name: 'Homesick', kind: 'curse', parts: [
    when('monthEnd', { m: { stress: 6 } }, 'You think about home all evening.', { chance: 50 }),
  ] },
  { id: 'hustler', name: 'Hustler', kind: 'quirk', parts: [
    mod('workPay', null, 'raise', 25),
    when('action:work', { stats: { charisma: 2 } }, 'The regulars know your name now.', { chance: 30 }),
  ] },
  { id: 'coasting', name: 'Coasting', kind: 'quirk', parts: [
    mod('trainEnergy', null, 'lower', 20),
    mod('statGain', '*', 'lower', 10),
  ] },
  { id: 'late_bloomer', name: 'Late Bloomer', kind: 'gift', parts: [
    mod('statGain', '*', 'lower', 10, { while: { careerYear: { lte: 1 } } }),
    mod('statGain', '*', 'raise', 15, { while: { careerYear: { gte: 3 } } }),
  ] },
];
