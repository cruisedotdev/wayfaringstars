// Zugzwang König — endings (docs/konig/PLAN.md §1, 88–94). The mechanics (mech.js endCareer) set
// flags.endBy ('ninety' | 'fail' | 'war' | 'crown') and flags.failWhy, then resolve: highest
// `priority` first, first `when` that holds. The Broken has no `when`: it's the floor.
const NINETY = { flag: 'endBy', eq: 'ninety' };
const WAR = { flag: 'endBy', eq: 'war' };

export const ENDINGS = [
  { id: 'konig.end.checkmated', tier: 'BAD', priority: 100, title: 'THE CHECKMATED',
    hint: 'Let your sister take the crown from you at the Krönungsrennen.',
    when: { flag: 'endBy', eq: 'crown' },
    beats: [{ card: 'ENDING · THE CHECKMATED', sub: '' }] },
  { id: 'konig.end.kaiser', tier: 'WAR', priority: 99, title: 'THE KAISER',
    hint: 'Win the war.',
    when: { all: [WAR, { flag: 'warEnd', eq: 'german' }] },
    beats: [{ card: 'ENDING · THE KAISER', sub: 'I feel bloodthirsty. I want more power.' }] },
  { id: 'konig.end.forgiven', tier: 'WAR', priority: 98, title: 'THE FORGIVEN',
    hint: 'Save Venus at Strasbourg.',
    when: { all: [WAR, { flag: 'warEnd', eq: 'peace' }] },
    beats: [{ card: 'ENDING · THE FORGIVEN', sub: 'I feel sorry. There truly were more answers than violence.' }] },
  { id: 'konig.end.penitent', tier: 'WAR', priority: 97, title: 'THE PENITENT',
    hint: 'Lose the war, or let the houses fall during it.',
    when: WAR,
    beats: [{ card: 'ENDING · THE PENITENT', sub: 'I feel chained. I could have been a better woman, I could have stopped all this.' }] },
  { id: 'konig.end.cruel', tier: 'BAD', priority: 90, title: 'THE CRUEL',
    hint: 'Reach a 90% committee average with House Beowulf at 95%+, Zange on a leash, and nobody at your side.',
    when: { all: [NINETY, { meter: 'hBeowulf', gte: 95 }, { flag: 'zRoute', eq: 'leash' }, { notFlag: 'partner' }] },
    beats: [{ card: 'ENDING · THE CRUEL', sub: '' }] },
  { id: 'konig.end.canon', tier: 'CANON', priority: 89, title: 'THE NEW AGE KING OF EUROPE',
    hint: 'Reach a 90% committee average after exposing the satellite school yourself, with Lüft free and on her own, and Venus not at your side.',
    when: { all: [NINETY, { flag: 'luftEnd', eq: 'canon' }, { flag: 'zRoute', eq: 'rehab' }, { flag: 'schoolExposed' }, { not: { flag: 'partner', eq: 'venus' } }] },
    beats: [{ card: 'ENDING · THE NEW AGE KING OF EUROPE', sub: '' }] },
  { id: 'konig.end.uniter', tier: 'HIGH HONOR', priority: 88, title: 'THE UNITER',
    hint: 'Meet every year’s minimum and reach a 90% committee average.',
    when: NINETY,
    beats: [{ card: 'ENDING · THE UNITER', sub: '' }] },
  { id: 'konig.end.ungovernable', tier: 'MIDDLE HONOR', priority: 80, title: 'THE UNGOVERNABLE',
    hint: 'Fail the committee while you’re still World No.1, with someone at your side.',
    when: { all: [{ flag: 'endBy', eq: 'fail' }, { flag: 'failWhy', in: ['minimum', 'deadline', 'pressure'] }, { flag: 'partner' }, { rank: 'world', lte: 1 }] },
    beats: [{ card: 'ENDING · THE UNGOVERNABLE', sub: '' }] },
  { id: 'konig.end.broken', tier: 'BAD', priority: 10, title: 'THE BROKEN',
    hint: 'Miss a year’s minimum, miss the deadline, lose the vote, drink, or break.',
    beats: [{ card: 'ENDING · THE BROKEN', sub: '' }] },
];
