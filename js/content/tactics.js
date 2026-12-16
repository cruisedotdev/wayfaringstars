// Race tactics, per race segment (engine/racesim.js reads them from the world as `tactics`).
//   v          m/s modifier          drain      stamina multiplier
//   check      'intelligence' | 'willpower' (a roll; odds shown)
//   minStat    { stat: n } locks the tactic below that stat
//   needTrait  only offered to a player who has (or counts as having) that trait
//   reckless   drawn as a reckless button
//   alt        [{ trait, label, desc }]: the first whose trait the player holds rewords the tactic
//   after      what it costs after the line: { chance (rolled; absent = always), note, m (meters),
//              reaction (a path.reactions moment, added to m), injury: { chance, name, turns } }
//   (and flags the sim reads: noBlock, intimidate, read, press, needsCover, secondWind)
export const TACTICS = {
  gate: [
    { id: 'focus', label: 'Break Focus', desc: 'Less bad start chance.', check: 'intelligence' },
    { id: 'snap', label: 'Snap Start', desc: 'Quicker start. Chance to fail.', v: 0.12, drain: 1.05, minStat: { speed: 500 } },
    { id: 'explode', label: 'Break hard', desc: 'Spend stamina for an early lead.', v: 0.2, drain: 1.2 },
    { id: 'settle', label: 'Let them go', desc: 'Start easy and save stamina.', v: -0.2, drain: 0.85 },
  ],
  early: [
    { id: 'lead', label: 'Take the lead', desc: 'Go to the front. Costs stamina, more if others fight for it.', v: 0.25, drain: 1.25 },
    { id: 'stalk', label: 'Track the leaders', desc: 'Sit just behind the leaders.', v: 0.08, drain: 1.05 },
    { id: 'settle', label: 'Settle in the pack', desc: 'Pack in with most of the other runners.', v: 0, drain: 0.95 },
    { id: 'save', label: 'Drop back', desc: 'Lose some length, but spend less stamina.', v: -0.18, drain: 0.82 },
    { id: 'intimidate', label: 'Intimidate the field', desc: 'Slow and tire up to two nearby runners (CHA + WIL vs their WIL).', v: 0, drain: 1.08, intimidate: true },
    { id: 'read', label: 'Read the pace', desc: 'Lose some length, but spend less stamina.', v: 0, drain: 1, read: true, minStat: { intelligence: 500 } },
  ],
  middle: [
    { id: 'hold', label: 'Hold the pace', desc: 'Stay where you are.', v: 0, drain: 1 },
    { id: 'press', label: 'Press the pace', desc: 'Speed up, and the runners just ahead tire faster. Costs stamina.', v: 0.2, drain: 1.3, press: true },
    { id: 'slip', label: 'Slipstream', desc: 'Gain speed if there is a runner ahead of you.', v: 0.05, drain: 0.8, needsCover: true },
    { id: 'conserve', label: 'Conserve', desc: 'Ease off and save stamina for the final push.', v: -0.15, drain: 0.75 },
    { id: 'intimidate', label: 'Intimidate the field', desc: 'Slow and tire up to two nearby runners (CHA + WIL vs their WIL).', v: 0, drain: 1.08, intimidate: true },
    { id: 'read', label: 'Read the pace', desc: 'Lose some length, but save some stamina.', v: 0, drain: 1, read: true, minStat: { intelligence: 500 } },
    { id: 'secondwind', label: 'Second wind', desc: 'Attempt to regain some stamina.', v: -0.05, drain: 0.7, secondWind: true, minStat: { stamina: 500 } },
  ],
  corner: [
    { id: 'wide', label: 'Swing wide', desc: 'Lose ground, but nobody can box you in.', v: -0.35, drain: 1, noBlock: true },
    { id: 'gap', label: 'Thread the gap', desc: 'Gamble to gain extra length.', check: 'intelligence' },
    { id: 'hold', label: 'Hold your line', desc: 'Stay put and hope you can break out of the pack.', v: 0, drain: 1 },
    { id: 'early', label: 'Go now', desc: 'Start the spurt before the turn ends. High stamina cost.', v: 0.3, drain: 1.5 },
    { id: 'force', label: 'Force a lane', desc: 'With high power, force yourself out of the crowd.', v: -0.05, drain: 1.15, noBlock: true, minStat: { strength: 500 } },
    { id: 'barge', label: 'Go through them', desc: 'Somebody’s going to get hurt and you don’t care who.', v: 0.3, drain: 1.15, noBlock: true, needTrait: 'numb', reckless: true,
      alt: [{ trait: 'tyrannical', label: 'Break them', desc: 'Put somebody into the rail. They’re in your way, and you’ve done worse to your own blood.' }],
      after: { chance: 0.45, note: 'Stewards’ inquiry: you went through them.', m: { standing: -8 }, reaction: 'inquiry' } },
  ],
  spurt: [
    { id: 'allout', label: 'All out', desc: 'Full spurt. Uses whatever stamina you have left.', v: 0.3, drain: 1.6 },
    { id: 'measured', label: 'Measured drive', desc: 'Half spurt. Uses less stamina than All out.', v: 0.15, drain: 1.25 },
    { id: 'grit', label: 'Dig deep', desc: 'If your stamina runs out, keep going on willpower (WIL check).', check: 'willpower', v: 0.1, drain: 1.25 },
    { id: 'redline', label: 'Past the redline', desc: 'Everything you have and then some.', v: 0.45, drain: 1.9, needTrait: 'numb', reckless: true,
      alt: [{ trait: 'tyrannical', label: 'Spend the body', desc: 'Run your legs until they give out. They’re yours to waste.' }],
      after: { m: { energy: -15 }, injury: { chance: 0.3, name: 'Torn hamstring', turns: 3 } } },
  ],
};
