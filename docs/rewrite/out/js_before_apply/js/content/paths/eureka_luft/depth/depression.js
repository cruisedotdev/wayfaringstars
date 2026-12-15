// Depression: Lüft starts Depressed (stress gains ×2). Forced "edge" events, the four ways it
// lifts (Together, adaptation over 90, beating König, going deaf at OVERLOAD → Numb), and the
// Numb/reckless aftermath. See docs/CONTENT_GUIDE.md "Depression and Numb".
//
//   Onset:   luft.depr.onset (first turn of the Program; old Program saves get it too)
//   Edges:   luft.depr.edge.*  forced coping at turn start: drink, bed (lose: 'day'), bet, run.
//            One edge at most every few turns, sooner the higher her stress (EDGE_READY).
//   Lifts:   luft.depr.lift.khan / .adapt / .numb (turn) · luft.depr.lift.konig (race:after pool,
//            so it plays after story.js CHECK instead of replacing it; race_after plays only one)
//   Numb:    luft.numb.trouble.* (pool evening:trouble) · luft.numb.react.* (people notice)
//
// Flags set here: deprOnset, deprEdgeAt (absTurn of the last edge), deprEdge ('drink' | 'bed' |
// 'bet' | 'run' | 'ride', what she did), deprLifted ('khan' | 'adapt' | 'konig' | 'numb'),
// numbAt (absTurn she went numb), numbTrouble (count of trouble nights), numbLast (the last one's
// key), numbTroubleAt (its absTurn), numbClinic (took Hisame's clinic number).
// Reads: khanDeclined, khanMovedBack, khanLeft, khanFollowed (Khan's whereabouts), innerBreakAt
// (interior.js breakdowns, so an edge doesn't land on top of one), mowNews (Man O' War).
//
// Everyone who isn't Lüft can only reach her by mouth, pen or hands once she's numb: numb only
// comes from OVERLOAD, so she's deaf by then.

const DEPR = { trait: 'depressed' };
const NUMB = { trait: 'numb' };
const LOUD = { trait: 'hyperacusis' };
const PROGRAM = { phase: 'program' };
// Where she lives: Room 214 (the Program, or staying on at Tracen), a flat of her own (hailed no
// one, or expelled), or the Institute in Bavaria.
const AT_TRACEN = { any: [{ phase: 'program' }, { hail: 'tracen' }] };
const IN_JAPAN = { not: { hail: 'house' } };
const BAVARIA = { all: [{ phase: 'post' }, { hail: 'house' }] };
const OWN_FLAT = { all: [{ phase: 'post' }, { not: { hail: ['house', 'tracen'] } }] };
// Khan sleeps where Lüft sleeps: Room 214 in the Program (unless she moved to Dormitory D after
// "Then go."), or wherever Lüft went after the hailing, if she followed her.
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
const KHAN_HOME = { all: [{ met: 'khan' }, { here: 'khan' }, { any: [
  { all: [PROGRAM, SHARED] },
  { all: [{ phase: 'post' }, { flag: 'khanFollowed' }, { notFlag: 'khanLeft' }] },
] }] };
const KHAN_NEAR = { all: [{ met: 'khan' }, { here: 'khan' }, { any: [PROGRAM, { flag: 'khanFollowed' }] }] };
// There's still a bottle at home if she's still drinking.
const HAS_DRINK = { meter: 'alcohol', gte: 15 };
// No registered race today: losing the day would scratch her.
const NO_RACE_TODAY = { fn: (ctx) => {
  const s = ctx.game.state;
  return !(s.career.entries || []).some((e) => e.year === s.time.year && e.turn === s.time.turn);
} };

// ── Edge timing ──
// One edge at most every 8 turns while she's steady, 4 when frayed, 3 when strained, 2 when
// breaking; each edge also rolls its own chance. Not straight after an interior.js breakdown.
const EDGE_READY = { fn: (ctx) => {
  const s = ctx.game.state;
  const st = s.m.stress ?? 0;
  const gap = st >= 80 ? 2 : st >= 60 ? 3 : st >= 40 ? 4 : 8;
  if (s.absTurn - (s.flags.deprEdgeAt ?? -99) < gap) return false;
  return s.absTurn - (s.flags.innerBreakAt ?? -99) >= 2;
} };
const EDGE = (min, ...more) => ({ all: [DEPR, { notTrait: 'silence' }, { meter: 'stress', gte: min }, EDGE_READY, ...more] });
const STAMP = { do: (ctx) => ({ flags: { deprEdgeAt: ctx.game.state.absTurn, deprEdge: null } }), silent: true };
const mark = (kind) => ({ do: { flags: { deprEdge: kind } }, silent: true });

// "Ride it out" only opens when she's thought better of herself lately, or (at home) when Khan's
// close enough to sit with.
const RIDE_SOLO = { meter: 'worth', gte: 45 };
const RIDE_HOME = { any: [RIDE_SOLO, { all: [KHAN_HOME, { bond: 'khan', gte: 60 }] }] };
const RIDE_FX = { m: { stress: -6, energy: -5, worth: 1 }, stats: { willpower: 3 } };
const RUN_FX = { m: { energy: -25, stress: -14 }, stats: { stamina: 3 } };

const oneIn = (n, hurt, ok) => ({ random: [hurt, ...Array.from({ length: n - 1 }, () => ok)] });
// Khan smells it (half the time), if she sleeps here. Narration only: she says nothing yet.
const khanSmells = (line) => ({ if: KHAN_HOME, then: [{ random: [[line, { do: { suspicion: { khan: 1 } } }], []] }] });
const FLORA_SEES = { if: { all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] }, then: [{ random: [[
  'The greenhouse light is on. Through the glass Flora straightens up from her seedlings and looks right at you. Then she goes back to them, slowly.',
  { do: { suspicion: { flora: 1 } } },
], [], []] }] };

const since = (flag, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags[flag] ?? -999) >= n });
const TROUBLE = (key) => ({ do: (ctx) => ({ add: { numbTrouble: 1 }, flags: { numbLast: key, numbTroubleAt: ctx.game.state.absTurn } }), silent: true });

// ═════════════════════════ ONSET ═════════════════════════

const ONSET = [
  {
    id: 'luft.depr.onset', trigger: 'turn', group: 'depr', priority: 150,
    when: { all: [PROGRAM, { notFlag: 'deprOnset' }] },
    title: 'GREY', sub: 'Room 214 · lights out',
    beats: [
      { if: { all: [{ programYear: 1 }, { turn: 0 }] }, then: [
        'Khan falls asleep in the middle of her night prayer, somewhere between one goddess and the next.',
        'You lie on the new bed in your clothes. There’s a seat in the Program with your name on it, and a trainer with a stopwatch. You wait to feel something about it.',
      ], else: [
        'Lights out. You lie on your bed in your clothes and wait to feel something about the day.',
      ] },
      'Nothing comes. The thing from Ibaraki comes instead, the one that kept you in bed between the radio exercises and the five o’clock song.',
      'You’d hoped it would stay in that house. It got on the last train with you, and now it’s sitting on the end of this bed.',
      'voice: Did you really think it was the house?',
      'It makes everything weigh twice what it should, from your boots to the next thing you have to say.',
      { if: LOUD, then: ['The radiator knocks. You count the knocks until the window goes grey.'], else: ['You lie there until the window goes grey.'] },
      { do: (ctx) => ({ traits: { add: ['depressed'] }, flags: { deprOnset: true, deprEdgeAt: ctx.game.state.absTurn } }) },
      { card: 'DEPRESSED', sub: 'Stress lands twice as hard, and some days it picks what you do.' },
    ],
  },
];

// ═════════════════════════ EDGES ═════════════════════════
// Forced coping. Every way out lowers stress and costs something. "Ride it out" is the one that
// doesn't cost much, and it's locked unless she's in a better place than usual.

const EDGES = [
  {
    id: 'luft.depr.edge.alarm', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(10, { any: [AT_TRACEN, OWN_FLAT] }),
    title: 'SIX O’CLOCK', sub: 'Morning',
    beats: [
      STAMP,
      'The alarm goes at six. You turn it off and lie there.',
      'You slept nine hours and woke up heavier than you went to bed, as if somebody had filled you with wet sand while you were out.',
      { if: { all: [AT_TRACEN, LOUD] }, then: ['Down on the track somebody is already doing strides. You can hear every footfall from up here, and your legs couldn’t care less about any of them.'] },
      { if: OWN_FLAT, then: ['The flat is cold. The kettle is four steps away, and four steps is a lot this morning.'] },
      { prompt: 'The day is waiting.', choice: [
        { text: 'Pull the blanket over your head.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -12, energy: 10, standing: -2 } }, then: [
          'You stay under it while the light goes all the way across the ceiling.',
          { if: PROGRAM, then: [
            'At four a note comes under the door in Hisame’s capitals: TRACK. SIX. TOMORROW. She has underlined TOMORROW twice.',
            { do: { bond: { trainer: -2 } } },
          ] },
          mark('bed'),
        ] },
        { text: 'The bottle in your boot.', if: { all: [HAS_DRINK, AT_TRACEN] }, do: { m: { alcohol: 8, stress: -10, money: -1500 } }, then: [
          'Two fingers in the toothbrush mug, before you’ve brushed your teeth.',
          'The sand drains out of your arms. Enough of it to get your boots on, anyway.',
          khanSmells('Khan comes back from the showers and stops in the doorway. She sniffs, once, and then she looks at the mug, and keeps looking at it the whole time she’s drying her hair.'),
          mark('drink'),
        ] },
        { text: 'The bottle under the sink.', if: { all: [HAS_DRINK, OWN_FLAT] }, do: { m: { alcohol: 8, stress: -10, money: -1500 } }, then: [
          'You drink it standing at the sink, out of a teacup, while the kettle you didn’t fill stays cold.',
          khanSmells('Khan pads in behind you for the kettle and stops with her hand out. She breathes in through her nose. Then she fills the kettle and stands there with her back to you until it boils.'),
          mark('drink'),
        ] },
        { text: 'Get up and run until it stops.', do: RUN_FX, then: [
          { if: AT_TRACEN, then: ['You go out in yesterday’s clothes and run with no watch, lap after lap, until your lungs are louder than your head.'],
            else: ['You go out in yesterday’s clothes and run along the river with no watch, until your lungs are louder than your head.'] },
          oneIn(3, ['Somewhere past the hour, something at the back of your thigh goes twang like a guitar string.', { do: { injury: { name: 'Strained hamstring', turns: 2 } } }],
            ['You stop when your legs stop. Your head stays quiet for most of an hour.']),
          mark('run'),
        ] },
        { text: 'Count to sixty. Then get up.', req: RIDE_HOME, lockText: 'A normal day. Sure. Whose?', do: RIDE_FX, then: [
          'You count to sixty with your eyes open. Then you do it again.',
          'Somewhere in the fourth sixty you put one foot on the floor, and the rest of you follows it.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.track', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(40, AT_TRACEN),
    title: 'THE TRACK', sub: '04:00',
    beats: [
      STAMP,
      'You give up on sleep at a quarter to four and go down to the track.',
      'The floodlights are off and the rail is wet. Out on the infield the sprinklers tick round, and at this hour you can stand them.',
      'Something has to give before six. You don’t know what yet.',
      { prompt: 'The rail is cold under your hands.', choice: [
        { text: 'Run until something gives.', do: { m: { energy: -30, stress: -16 }, stats: { stamina: 4, speed: 2 } }, then: [
          'Two thousand metres, then another two. You stop counting after the fifth.',
          oneIn(2, ['Somewhere on the far turn your left shin starts to burn. You keep going, because at least it’s something to listen to that isn’t you.', { do: { injury: { name: 'Shin splints', turns: 3 } } }],
            ['The sun comes up while you’re flat on your back on the wet grass with your heart banging away. Your head is completely empty. It’s the best you’ve felt all week.']),
          mark('run'),
        ] },
        { text: 'The can in your jacket pocket.', if: HAS_DRINK, do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'You bought it at the machine last night and put it in your pocket for later. You don’t remember deciding to.',
          'You drink it sitting on the rail while the lights come on one by one in the stable block.',
          { if: PROGRAM, then: [{ random: [[
            'At six Hisame comes through the gate with her stopwatch and stops ten metres away. She looks at the can, then at you, and writes something in her notebook.',
            { do: { suspicion: { trainer: 1 }, bond: { trainer: -2 } } },
          ], []] }] },
          mark('drink'),
        ] },
        { text: 'Go back to bed and stay there.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 8, standing: -1 } }, then: [
          'You climb the stairs again and get into bed in your running shoes. That’s the day.',
          mark('bed'),
        ] },
        { text: 'Hold the rail and let it come.', req: RIDE_SOLO, lockText: 'Feel all of it? No chance.', do: RIDE_FX, then: [
          'You stand there with both hands on the rail.',
          'It’s bad, and then it’s bad for longer than you thought it could be. Then the first string comes out for the six o’clock gallops and you’re still standing there.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.machine', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(50, AT_TRACEN),
    title: 'BEHIND DORMITORY B', sub: '22:40',
    beats: [
      STAMP,
      'You don’t remember putting your shoes on. You’re standing in front of the machine behind Dormitory B in your pyjamas, and the coins are already in your hand.',
      { if: LOUD, then: ['It hums at fifty hertz. Tonight it’s the only thing in the world that sounds like it knows what it’s doing.'] },
      { prompt: 'The beer button is lit.', choice: [
        { text: 'One can.', do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'You drink it on the back step. It takes about four minutes for the weight on your chest to shift over and make room.',
          FLORA_SEES,
          mark('drink'),
        ] },
        { text: 'Keep feeding it.', do: { m: { alcohol: 16, stress: -18, money: -1800, energy: -8, honor: -1 } }, then: [
          'Three. Four. You line the empties up on the step in the order you stopped tasting them.',
          FLORA_SEES,
          khanSmells('You get back to Room 214 after midnight and miss the bed by a foot. In the morning Khan steps over you to get to the shelf, and stops, and breathes in.'),
          mark('drink'),
        ] },
        { text: 'Walk past it and keep walking.', do: { m: { energy: -20, stress: -10 } }, then: [
          'You walk out of the gate in your pyjamas and all the way round the outside of the Tracen fence, twice. It’s gone two when you get in, and the soles of your feet are raw.',
          mark('run'),
        ] },
        { text: 'Put the coins back in your pocket.', req: RIDE_HOME, lockText: 'And lie there wanting it? Great plan.', do: RIDE_FX, then: [
          { if: { all: [KHAN_HOME, { bond: 'khan', gte: 60 }] }, then: [
            'You put them away, go back upstairs and sit on the end of Khan’s bed in the dark. She wakes, looks at you, and moves her feet over without a word.',
            'You stay there until the want comes down to something you can carry.',
          ], else: [
            'You put the coins back in your pocket one at a time, and stand there with your hand over them until the want comes down to something you can carry.',
          ] },
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.window', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    // Tokyo Racecourse meetings: February, May–June, October–November.
    when: EDGE(40, IN_JAPAN, { month: [2, 5, 6, 10, 11] }),
    title: 'WINDOW FOURTEEN', sub: 'Tokyo Racecourse · Sunday',
    beats: [
      STAMP,
      { if: AT_TRACEN, then: ['Sunday, and the racecourse next door is full.'], else: ['Sunday, and the racecourse at Fuchu is full.'] },
      { if: LOUD, then: ['!! The fanfare starts, and seventy thousand people cheer over it.'] },
      'You were going to spend the day with the pillow over your head. Instead you’re in the queue at window fourteen with an envelope of cash.',
      'The clerk doesn’t ask how old you are. Nobody at window fourteen has ever asked anybody anything.',
      'clerk: Next.',
      { prompt: 'The eleventh race goes off in nine minutes.', choice: [
        { text: 'All of it on number seven.', do: { m: { money: -30000, gambling: 10, stress: -12 } }, then: [
          'For two minutes and twenty-six seconds you don’t feel anything at all.',
          { random: [
            ['Seven is last at the top of the straight and wins by a neck. The window pays you out in ten-thousand-yen notes, and your hands don’t shake once while you count them.', { do: { m: { money: 75000, gambling: 4 } } }],
            ['Seven finishes eleventh. You look at the ticket for a long time, then fold it very small.'],
            ['Seven is beaten a nose. You watch the photo go up on the board, and the board takes its time.'],
          ] },
          mark('bet'),
        ] },
        { text: 'A thousand yen, just to hold a ticket.', do: { m: { money: -1000, gambling: 4, stress: -6 } }, then: [
          'You hold the ticket all the way round, and for two and a half minutes it’s the only thing you think about.',
          { random: [['It comes in at four to one.', { do: { m: { money: 4000 } } }], ['It doesn’t come in.'], ['It doesn’t come in.']] },
          mark('bet'),
        ] },
        { text: 'The beer stand under the grandstand.', do: { m: { alcohol: 10, stress: -12, money: -1500 } }, then: [
          'Two plastic cups of draught, standing by the bins with the men who lost on the tenth.',
          { if: { wins: 'graded', gte: 1 }, then: [{ random: [[
            'A man with a racing paper keeps glancing over. He looks at the cup in your hand, then folds the paper back to your picture.',
            { do: { m: { standing: -2 } } },
          ], []] }] },
          mark('drink'),
        ] },
        { text: 'Step out of the queue.', req: RIDE_SOLO, lockText: 'With the envelope still full? Funny.', do: RIDE_FX, then: [
          'You step out of the queue and stand by a pillar with the envelope in both hands, and let the race go off without you.',
          'The roar goes up and comes down, and the envelope is still full. You feel about the same as before, plus thirty thousand yen.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.konbini', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(40, IN_JAPAN),
    title: 'THE KONBINI', sub: '02:10',
    beats: [
      STAMP,
      'The konbini on the corner is the only lit thing for two streets.',
      'You don’t need anything. You go in for the cold air and the night clerk, who says irasshaimase at about four decibels.',
      'You walk the aisles twice. The third time round you stop at the end, where they keep the cup sake.',
      { prompt: 'The clerk is pretending not to watch you.', choice: [
        { text: 'Two cup sakes, and a rice ball so it looks like shopping.', do: { m: { alcohol: 9, stress: -10, money: -700 } }, then: [
          'He rings them up without looking at your face. That’s kind of him, or he’s just tired.',
          'You drink the first one on the wall outside, and the second one slower.',
          mark('drink'),
        ] },
        { text: 'Buy nothing. Go home to bed and stay there.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 10, standing: -1 } }, then: [
          'You sleep until three in the afternoon, wake up, and decide that counts as the day.',
          mark('bed'),
        ] },
        { text: 'Run home the long way. The very long way.', do: RUN_FX, then: [
          'Out past the cemetery and back through streets you don’t know, until you’re lost and the sky is going pale.',
          oneIn(3, ['At the bottom of a dark street you find the kerb with your ankle.', { do: { injury: { name: 'Turned ankle', turns: 2 } } }],
            ['You get home at five and fall asleep in your shoes.']),
          mark('run'),
        ] },
        { text: 'A rice ball. Just a rice ball.', req: RIDE_SOLO, lockText: 'Like a normal person. Good one.', do: RIDE_FX, then: [
          'You buy a tuna mayo rice ball and eat it on the wall outside, slowly, all of it, with nothing to wash it down.',
          'Then you walk home and go to bed like a normal person, more or less.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.pachinko', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(60, IN_JAPAN),
    title: 'PACHINKO', sub: 'Fuchu-Honmachi',
    beats: [
      STAMP,
      'There’s a pachinko parlour across from Fuchu-Honmachi station. You’ve crossed the road to avoid its doors every day since you got here.',
      'Today you walk straight in.',
      { if: LOUD, then: [
        '!! The doors slide open, and it’s like standing inside a cymbal.',
        'Ten thousand steel balls going through three hundred machines, and a man on a microphone who never stops for breath. For a full minute you’d rather be back on the stairs.',
        'Then something in your head gives up and goes white, and you can’t hear yourself think at all.',
      ], else: [
        'Three hundred machines and ten thousand steel balls, all going at once. There’s no room left in your head for anything else.',
      ] },
      'The old woman on the next stool doesn’t look up. Nobody in here looks at anything but the balls.',
      { prompt: 'There’s an empty stool by the window.', choice: [
        { text: 'Buy a tray. Then another one.', do: { m: { money: -8000, gambling: 10, stress: -14, fracture: 4 } }, then: [
          'You sit there for three hours and watch the balls fall.',
          { random: [
            ['Around four the machine goes mad, all lights, and pays out in a silver waterfall. The man next to you claps you on the back. You barely feel it.', { do: { m: { money: 14000 } } }],
            ['The trays go, and then the money goes. You walk out at dusk and the whole street sounds like cotton wool.'],
            ['The trays go, and then the money goes. You walk out at dusk and the whole street sounds like cotton wool.'],
          ] },
          mark('bet'),
        ] },
        { text: 'Back outside. The machine by the bike racks sells beer.', do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'You drink it with your back against the parlour wall, which is still shaking a little.',
          mark('drink'),
        ] },
        { text: 'Turn round and walk back out.', req: RIDE_SOLO, lockText: 'Leave? Your head’s finally quiet.', do: RIDE_FX, then: [
          'You make yourself walk out. The doors slide shut behind you and the whole week comes back at once, right there on the pavement.',
          'You stand in it while people step round you, until it’s only very bad.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.stairs', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(60, AT_TRACEN),
    title: 'THE BACK STAIRS', sub: 'Dormitory B · 23:50',
    beats: [
      STAMP,
      'Dormitory B has a back stairwell nobody uses after ten: four flights of concrete under a green exit sign.',
      'You count them on the way down, the way you count every staircase. Forty-eight. You count again to make sure. Forty-eight.',
      'Then you turn round and run back up.',
      { prompt: 'Your legs are already burning.', choice: [
        { text: 'Up and down until your legs quit.', do: { m: { energy: -30, stress: -16 }, stats: { strength: 3, stamina: 2 } }, then: [
          'Up, down, up. You lose count of the trips somewhere in the twenties, but every flight is still twelve steps, every time, and you count every one.',
          oneIn(2, [
            'Somewhere past the thirtieth trip down, your foot misses the edge of a step.',
            'For half a second you’re on the east staircase in Bavaria with a hand between your shoulder blades. Then you’re sitting on the landing holding the rail, and your ankle is already swelling.',
            { do: { injury: { name: 'Turned ankle', turns: 2 }, m: { fracture: 3 } } },
          ], ['At one in the morning your legs fold on the bottom step, and you sit there soaked through, panting like a dog under the exit sign.']),
          mark('run'),
        ] },
        { text: 'Sit down on the landing and don’t get up.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 6, standing: -2 } }, then: [
          'You’re still there when the cleaner comes in at seven with her mop. She mops round you, does the next flight, then comes back and mops round you again.',
          'You go up to bed at noon and stay in it.',
          mark('bed'),
        ] },
        { text: 'Sit down and breathe, the way Dr. Ono showed you.', req: RIDE_HOME, lockText: 'In for four, out for eight. That’ll fix it.', do: RIDE_FX, then: [
          'You sit on the step with your head between your knees. In for four, hold for four, out for eight.',
          'It takes forty minutes. You walk back up slowly, one step at a time, and you don’t count them.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.river', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(40, IN_JAPAN),
    title: 'THE TAMA', sub: 'The riverbank · afternoon',
    beats: [
      STAMP,
      'The Tama is wide and brown and slow down here, and the wind off it takes the edge off most things, even the trains on the bridge.',
      'You came down to do your session. You’ve been sitting on the concrete steps for an hour with your laces undone.',
      { prompt: 'The light’s already going.', choice: [
        { text: 'Run to Futako-Tamagawa and back.', do: { m: { energy: -35, stress: -18 }, stats: { stamina: 5 } }, then: [
          'It’s seventeen kilometres there. You know that before you start, and you start anyway.',
          oneIn(3, ['By the turn your knee is clicking on every stride. You walk the last eight.', { do: { injury: { name: 'Sore knee', turns: 2 } } }],
            ['You get back in the dark with salt dried white on your face and nothing at all left to think with.']),
          mark('run'),
        ] },
        { text: 'A can from the machine by the baseball pitches.', do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'You drink it on the steps while a boys’ team does fielding drills, very badly and very seriously.',
          mark('drink'),
        ] },
        { text: 'Stay on the steps.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 6, standing: -1 } }, then: [
          'You’re still there when the floodlights come on over the baseball pitches.',
          mark('bed'),
        ] },
        { text: 'Tie your laces.', req: RIDE_SOLO, lockText: 'And train? Look at you.', do: RIDE_FX, then: [
          'You tie your left shoe. It takes a while. Then the right one.',
          'You jog half your session at a pace Hisame would laugh at, and you don’t stop.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.flat', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.18, card: false,
    when: EDGE(40, OWN_FLAT),
    title: 'THE FLAT', sub: '03:00',
    beats: [
      STAMP,
      { if: { status: 'solo' }, then: [
        { if: LOUD, then: ['The noodle shop downstairs shut at two. Its extractor fan is still going, and you can hear every blade of it through the floor.'],
          else: ['The noodle shop downstairs shut at two. The flat still smells of its broth.'] },
      ], else: [
        { if: LOUD, then: ['The coin laundry downstairs never shuts. Somebody has left a dryer going, and it thumps round under the floorboards with their towels in it, every two seconds, for an hour.'],
          else: ['The coin laundry downstairs is still lit. Somebody has left a dryer going, and the floor is faintly warm.'] },
      ] },
      'You haven’t slept. You’ve been lying on the floor of the main room with your knees up, looking at a water stain on the ceiling that’s shaped a bit like Bavaria if you squint. You’ve been squinting.',
      { prompt: 'Three in the morning.', choice: [
        { text: 'The bottle in the fridge.', if: HAS_DRINK, do: { m: { alcohol: 10, stress: -12, money: -1500 } }, then: [
          'You drink it on the floor, straight from the neck.',
          khanSmells('In the morning Khan kisses the top of your head on her way past, and stops halfway through. She stays there a second longer than she needs to, breathing in.'),
          mark('drink'),
        ] },
        { text: 'The mahjong parlour by the station is open until five.', do: { m: { money: -12000, gambling: 10, stress: -12 } }, then: [
          'Three old men and a table that clacks every time anyone moves. They take you seriously for exactly one hand.',
          { random: [
            ['You win the last hand of the night on a tile you didn’t know was a tile.', { do: { m: { money: 20000 } } }],
            ['You lose steadily and politely until five.'],
            ['You lose steadily and politely until five.'],
          ] },
          mark('bet'),
        ] },
        { text: 'Stay on the floor.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 8, standing: -1 } }, then: [
          'The stain goes from grey to yellow to grey again. You’re still watching it at dusk.',
          mark('bed'),
        ] },
        { text: 'Get up off the floor.', req: RIDE_HOME, lockText: 'And do what?', do: RIDE_FX, then: [
          { if: { all: [KHAN_HOME, { bond: 'khan', gte: 60 }] }, then: [
            'Khan finds you there when she gets up for water. She doesn’t ask. She lies down on the floor next to you with her head by yours and tells the stain it looks nothing like Bavaria, it looks like a goat.',
            'It does, a bit. You stay there together until you’re cold enough to go to bed.',
          ], else: [
            'You get up and fill the kettle. You drink the tea standing at the window while the street goes blue, and the first bicycle goes past, and then the paper boy.',
          ] },
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.bells', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.22, card: false,
    when: EDGE(10, BAVARIA),
    title: 'HALF PAST FOUR', sub: 'The Institute',
    beats: [
      STAMP,
      'The bells go at half past four, and two hundred pairs of steel-soled boots hit the stone.',
      { if: LOUD, then: ['!! The bells keep ringing above your bed.'] },
      'You used to be up at ten past, waiting for them. This morning you lie under the eiderdown and listen to the whole house go to work without you.',
      { prompt: 'The corridor empties.', choice: [
        { text: 'Stay under the eiderdown.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -12, energy: 10, standing: -3, honor: -2 } }, then: [
          'By breakfast your name is chalked on the absence board outside the refectory, where everyone walking past can read it.',
          { if: { met: 'konig' }, then: ['At noon somebody rubs it out. You heard the boots go down the stairs a minute before, and you’d know that stride anywhere.'] },
          mark('bed'),
        ] },
        { text: 'Down to the yard. Run until you can’t feel your feet.', do: RUN_FX, then: [
          { if: { month: [11, 12, 1, 2, 3] }, then: ['There’s frost on the rail, like there always was.'], else: ['The rail is wet with dew, and the yard still smells of yesterday’s rain.'] },
          'You run the yard in the dark until your own breath is the only thing you can hear.',
          oneIn(3, ['On the far corner your feet go out from under you on the wet stone.', { do: { injury: { name: 'Bruised hip', turns: 2 } } }],
            ['When the squires come out for first lesson you’re bent double by the gate, soaked through.']),
          mark('run'),
        ] },
        { text: 'The bottle behind the wardrobe.', if: HAS_DRINK, do: { m: { alcohol: 9, stress: -11, money: -800 } }, then: [
          'Kiosk schnapps, the cheap kind that tastes of pears and paint thinner. You drink it with the window open over the courtyard so the room won’t smell.',
          { if: { met: 'konig' }, then: [{ random: [[
            'At noon König passes you on the stairs and stops one step below, which makes you the same height. She breathes in. Then she looks up the stairs toward your room, where you left the window open.',
            { do: { suspicion: { konig: 1 } } },
          ], [], []] }] },
          mark('drink'),
        ] },
        { text: 'Get up. Late, but up.', req: RIDE_HOME, lockText: 'Like a good little squire? Please.', do: RIDE_FX, then: [
          'You get up at a quarter to five, late, and walk into the yard with your back straight, because that’s the one part you can still do.',
          'It isn’t much. It gets you as far as breakfast.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.kiosk', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.18, card: false,
    when: EDGE(40, BAVARIA),
    title: 'THE KIOSK', sub: 'The village station · 21:00',
    beats: [
      STAMP,
      'You came down the hill for stamps. The kiosk by the station is pulling its shutter halfway down, and you duck under it before you’ve thought about why.',
      'Frau Pichler has known you since you were small enough to be lifted onto the counter for a sweet. She looks at the Institute coat, then at your face, and waits.',
      'Behind her the little bottles stand in rows, and under the glass there are scratch cards in a fan.',
      { prompt: 'She has her hand on the shutter.', choice: [
        { text: 'Four of the little bottles, for the walk.', do: { m: { alcohol: 9, stress: -11, money: -800 } }, then: [
          'She puts them in a paper bag and counts your change into your hand. Her mouth has gone thin.',
          'You drink two before the first bend and the other two at the top, looking down at the station lights.',
          { if: { met: 'konig' }, then: [{ random: [[
            'Somebody in the village tells somebody at the Institute. At supper König looks at you down the length of the table, once, for longer than she needs to.',
            { do: { suspicion: { konig: 1 } } },
          ], [], []] }] },
          mark('drink'),
        ] },
        { text: 'Scratch cards. A row of them.', do: { m: { money: -6000, gambling: 8, stress: -10 } }, then: [
          'You scratch them on the counter with a ten-cent coin while she sweeps round your feet.',
          { random: [
            ['The seventh one comes up three pigs in a row. Frau Pichler counts it out to you from the till, slowly, as if she might change her mind.', { do: { m: { money: 15000 } } }],
            ['Every one of them is nothing. You leave the grey curls of foil on the counter, and she sweeps those up too.'],
          ] },
          mark('bet'),
        ] },
        { text: 'Run back up the hill. Don’t stop at the bend.', do: RUN_FX, then: [
          'You run it in your coat in the dark, three kilometres of switchbacks, with the stamps in your fist.',
          oneIn(3, ['On the last bend your foot goes down a rut you’ve known about since you were eight.', { do: { injury: { name: 'Turned ankle', turns: 2 } } }],
            ['At the gate you’re sick into the hedge, and then you feel much better.']),
          mark('run'),
        ] },
        { text: 'Just the stamps.', req: RIDE_HOME, lockText: 'Like a grown-up? Since when?', do: RIDE_FX, then: [
          'You buy the stamps. She gives you a sweet from the jar with your change, the same as when you were small, and you’re out under the shutter before your face can do anything about it.',
          'You walk back up the hill with it in your cheek.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.wettburo', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.18, card: false,
    when: EDGE(40, BAVARIA),
    title: 'THE WETTBÜRO', sub: 'By the station',
    beats: [
      STAMP,
      'The betting shop by the village station sits between the kiosk and a bakery that shut years ago. There’s English racing on all three televisions, and a man behind the glass who never looks up.',
      'Nobody from the Institute would be seen dead in here, which is most of what you like about it.',
      { prompt: 'Newmarket, the 3.40.', choice: [
        { text: 'Everything in your wallet on number four.', do: { m: { money: -25000, gambling: 10, stress: -12 } }, then: [
          { random: [
            ['Four gets up on the line. The man behind the glass counts out your winnings and looks up, once, at your face.', { do: { m: { money: 60000, gambling: 4 } } }],
            ['Four runs on into fifth. You stay for the 4.15 anyway, with nothing on it, and watch it like it’s yours.'],
            ['Four is never in it. You leave the slip on the counter.'],
          ] },
          mark('bet'),
        ] },
        { text: 'A Weißbier from the kiosk next door. Then another.', do: { m: { alcohol: 10, stress: -12, money: -900 } }, then: [
          'You drink them on the bench outside the shut bakery, where the bus stops twice an hour and nobody gets off.',
          mark('drink'),
        ] },
        { text: 'Walk back the long way, over the hill.', do: RUN_FX, then: [
          'Nine kilometres in the wrong shoes. By the top of the hill your heels are bleeding into your socks, and you’re glad of it, because it’s something to think about.',
          mark('run'),
        ] },
        { text: 'Watch it with nothing on it.', req: RIDE_SOLO, lockText: 'The Duchess, being sensible. Sure.', do: RIDE_FX, then: [
          'You stand at the back with your hands in your pockets and your wallet still full.',
          'Four wins, of course. You call it a bastard under your breath most of the way up the hill.',
          mark('ride'),
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ LIFTS ═════════════════════════

const LIFT_CARD = (sub) => ({ card: 'THE GREY LIFTS', sub });

const LIFTS = [
  {
    id: 'luft.depr.lift.khan', trigger: 'turn', group: 'depr', priority: 140,
    when: { all: [DEPR, { rstage: 'khan', gte: 3 }] },
    title: 'LIGHTER', sub: 'Five in the morning',
    beats: [
      { if: KHAN_HOME, then: [
        { if: LOUD, then: ['Khan is kneeling at the shelf, humming the dawn prayer into her hands so it won’t wake you. It wakes you anyway.'],
          else: ['The floorboards creak as Khan gets up to pray, and you wake.'] },
      ], else: [
        'You wake at five with your keitai on the pillow, still open at last night’s mail from Khan.',
      ] },
      'You lie there and wait for it to land on your chest, the way it does the second you remember who you are. It has landed every morning since the stairs.',
      'It doesn’t land.',
      'When you go looking for it, it’s still around, further off, like a radiator in another room.',
      'You lift your arm to see. It weighs what an arm weighs.',
      { if: KHAN_HOME, then: [
        'A laugh gets out of you, once, into your sleeve.',
        'khan: (without turning round) Did you just laugh? You sulky little miracle. I’m telling the goddesses.',
        'player: Don’t you dare.',
        'She’s already telling them.',
      ], else: [
        'A laugh gets out of you, once, into the pillow. Then you read her mail again.',
      ] },
      { do: { traits: { remove: ['depressed'] }, flags: { deprLifted: 'khan' } } },
      LIFT_CARD('Depressed is gone. Stress lands at its normal weight again.'),
    ],
  },
  {
    id: 'luft.depr.lift.adapt', trigger: 'turn', group: 'depr', priority: 139,
    when: { all: [DEPR, { meter: 'adaptation', gt: 90 }] },
    title: 'NORMAL VOLUME', sub: 'Morning',
    beats: [
      { if: BAVARIA, then: [
        'The bells go at half past four, both of them, and then the boots. You’re halfway into your socks before you notice you didn’t brace for any of it.',
      ], else: [{ if: AT_TRACEN, then: [
        'On the way to the track you cut through the quad, where the brass band is practising. You’ve gone the long way round it since the day you got here.',
        'The tuba is flat. You stop in the middle of the quad and listen to it go wrong, one fat brass note at a time, with your hands down at your sides.',
      ], else: [
        'The busker outside Fuchu station is murdering the same song on his trumpet as always.',
        'You stop and listen to the whole thing with your hands in your pockets, and drop a hundred yen in his case.',
      ] }] },
      'Everything has come down to the volume everybody else lives at.',
      'With the noise down there’s room in your head. You can hear yourself think, and what you think, standing there, is that you’re hungry.',
      'You go and get breakfast, and you eat all of it.',
      { do: { traits: { remove: ['depressed'] }, flags: { deprLifted: 'adapt' } } },
      LIFT_CARD('Depressed is gone. The world is at a normal volume.'),
    ],
  },
  {
    // A pool event, not a race_after trigger: only one race_after event plays, and story.js's
    // CHECK (her reaction, the beatKonig count) has to keep playing. This plays straight after it.
    id: 'luft.depr.lift.konig', pool: 'race:after', once: true, priority: 20,
    when: { all: [DEPR, { lastRace: { with: 'konig', beat: 'konig', recent: 0 } }] },
    title: 'THE WALK BACK', sub: 'After the race',
    beats: [
      'You’re halfway to the weighing room before you notice.',
      'Your legs are shaking and the stand is still going. Under all that, in the place where the grey has sat since Ibaraki, there’s room.',
      'Zugzwang König, a head taller than anybody on the card, crossed the line behind you.',
      'You wait for the voice to say luck. It doesn’t say anything.',
      'You want to eat something, and sleep for a week, and then do it again.',
      { do: { traits: { remove: ['depressed'] }, flags: { deprLifted: 'konig' } } },
      LIFT_CARD('Depressed is gone. You beat your sister.'),
    ],
  },
  {
    id: 'luft.depr.lift.numb', trigger: 'turn', group: 'depr', priority: 190,
    when: { all: [{ trait: 'silence' }, DEPR] },
    title: 'NOTHING', sub: 'The week after',
    beats: [
      'The grey has gone.',
      'You wait for something to come in after it, the way water comes into a footprint. Nothing does.',
      { if: PROGRAM, then: [
        'You eat breakfast and you train. In class the clock over the blackboard ticks without a sound, and you watch the second hand go round and feel about it exactly what you feel about everything else now.',
      ], else: [
        'You eat breakfast and you train. You feel about both exactly what you feel about everything else now.',
      ] },
      'You keep pressing on it the way you’d press a bruise. It doesn’t hurt anywhere.',
      '--',
      { if: IN_JAPAN, then: [
        'On Thursday you cross Kōshū Kaidō without looking. A lorry stops so hard it leaves black rubber on the road. You see the driver’s mouth going behind the windscreen.',
      ], else: [
        'On Thursday you cross the village road without looking. A tractor stops so hard its trailer slews across both lanes. You see the farmer’s mouth going in the cab.',
      ] },
      'You keep walking. Your heart doesn’t even speed up.',
      { if: KHAN_NEAR, then: [
        'Khan was a step behind you. When you look round she’s on the kerb with both hands over her mouth.',
        'She catches you up and takes your sleeve and turns you, so you can see her face.',
        'khan: (slowly, giving every word its own shape so you can read it) You didn’t look.',
        'player: No.',
        'You smile at her, because her face is very funny right now.',
        'She lets go of your sleeve as if it were hot.',
        'khan: Don’t. Eureka, don’t smile at me like that.',
        { if: KHAN_HOME, then: ['That night she doesn’t pray. She sits up in bed with the lamp on and watches you sleep, and you sleep fine.'] },
      ], else: [
        'Nobody you know saw it. You find you don’t mind that either.',
      ] },
      { do: (ctx) => ({ traits: { remove: ['depressed'], add: ['numb'] }, flags: { deprLifted: 'numb', numbAt: ctx.game.state.absTurn } }) },
      { card: 'NUMB', sub: 'The grey is gone, and so is the fear. Stress barely lands now. Nothing good does either.' },
    ],
  },
];

// ═════════════════════════ NUMB: TROUBLE ═════════════════════════
// "Go looking for trouble" in the evening. The engine applies nothing for these, so each one
// carries its own costs.

const TROUBLE_EVENTS = [
  {
    id: 'luft.numb.trouble.shinjuku', pool: 'evening:trouble', once: false, cooldown: 8, card: false,
    when: { all: [NUMB, IN_JAPAN] },
    title: 'KABUKICHŌ', sub: 'Shinjuku · 23:40',
    beats: [
      'You take the Keiō line into Shinjuku because it’s the loudest place in Tokyo, and you can’t hear any of it.',
      'Kabukichō at twenty to midnight: touts and neon, and a crowd parting round a salaryman asleep in a doorway with his tie over his shoulder.',
      'A man in a white suit steps into your path and starts talking. His mouth is very busy. You don’t bother reading it.',
      'You walk through him, and he grabs your arm.',
      { prompt: 'His hand is on your arm.', choice: [
        { text: 'Hit him.', do: { m: { stress: -10, energy: -10 } }, then: [
          { random: [
            ['He goes down on the wet pavement, more surprised than hurt. Heads turn all along the street. You can’t hear what anybody’s shouting, so you don’t stop.', { do: { m: { standing: -3, honor: -2 }, stats: { strength: 3 } } }],
            ['He has friends. You don’t remember much after the second one, except the pavement, very close, and not minding.', { do: { injury: { name: 'Cracked ribs', turns: 3 }, m: { standing: -2, honor: -2 } } }],
          ] },
          { if: KHAN_HOME, then: [
            'You get back at two. Khan is awake. She looks at your knuckles and doesn’t say or sign anything at all.',
            { do: { bond: { khan: -2 }, castStress: { khan: 10 } } },
          ] },
        ] },
        { text: 'Smile at him until he lets go.', do: { m: { stress: -6 }, stats: { charisma: 2 } }, then: [
          'He lets go. Whatever he sees in your face, he doesn’t want any of it.',
        ] },
        { text: 'Pick him up by his lapels.', req: { stat: 'strength', gte: 450 }, hide: true, do: { m: { stress: -10, standing: -2 }, stats: { strength: 2 } }, then: [
          'He weighs about as much as a starting-gate door. You hold him up with his shoes dangling, then put him down very gently in the doorway next to the salaryman.',
        ] },
      ] },
      TROUBLE('shinjuku'),
    ],
  },
  {
    id: 'luft.numb.trouble.binge', pool: 'evening:trouble', once: false, cooldown: 6, card: false,
    when: NUMB,
    title: 'LAST ORDERS', sub: 'Closing time',
    beats: [
      { if: BAVARIA, then: [
        'The Gasthaus keeps a corner table behind the coat rack. The landlord takes one look at your face and brings the bottle instead of a glass.',
      ], else: [
        'At the bar with no name, the bartender sees you come in and reaches for the remote to turn the television down.',
        'You tell him not to bother. You can’t hear it either way. He looks at you a second, then turns it back up for the others.',
      ] },
      'You drink like it’s a job you’re trying to get promoted at.',
      { prompt: 'Somewhere around the sixth, the room starts to tilt.', choice: [
        { text: 'Keep going until they cut you off.', do: { m: { alcohol: 20, stress: -12, energy: -15, money: -9000 } }, then: [
          { random: [
            ['You wake up on a bench at the station with your shoes on the wrong feet. A schoolgirl is taking your picture with her phone.', { do: { m: { standing: -3 } } }],
            ['You don’t remember leaving. You remember the stairs, and that you didn’t count them.', { do: { m: { energy: -5 } } }],
          ] },
        ] },
        { text: 'Stop when the bottle’s empty.', do: { m: { alcohol: 12, stress: -8, money: -5000 } }, then: [
          'It’s empty by one. You walk home in a straight line, very carefully, as if somebody’s marking you.',
        ] },
        { text: 'Buy the whole bar a round. Then another.', req: { money: { gte: 30000 } }, hide: true, do: { m: { alcohol: 16, stress: -10, money: -30000, standing: -2 } }, then: [
          'Five strangers toast you. One of them cries on your shoulder about his wife, and you pat his back the whole time and feel nothing about it.',
        ] },
      ] },
      { if: KHAN_HOME, then: [
        'Khan smells it on you from across the room before you’ve got the door shut.',
        { do: { suspicion: { khan: 2 } } },
      ] },
      { if: { all: [BAVARIA, { met: 'konig' }] }, then: [{ random: [[
        'By breakfast the whole Institute knows where the Duchess spent the night. König doesn’t look at you once.',
        { do: { suspicion: { konig: 1 }, m: { honor: -2 } } },
      ], []] }] },
      TROUBLE('binge'),
    ],
  },
  {
    id: 'luft.numb.trouble.ledge', pool: 'evening:trouble', once: false, cooldown: 10, card: false,
    when: { all: [NUMB, AT_TRACEN] },
    title: 'THE PARAPET', sub: 'Dormitory B · the roof',
    beats: [
      'The padlock on the roof door of Dormitory B hasn’t locked anything since before you came.',
      'A parapet runs round the edge of the roof, knee-high and a hand wide. You step up onto it.',
      'Below there’s the car park, and the glass roof of the greenhouse catching the lamps.',
      'You walk it heel to toe, the long way round, the way you walked the beam at the Institute when you were nine. The wind leans on you and you lean back.',
      'You look down at the drop the way you’d look at a puddle.',
      { prompt: 'One lap done.', choice: [
        { text: 'Go round again. Faster.', do: { m: { stress: -10, energy: -6 } }, then: [
          { random: [
            ['On the north corner your heel goes off the edge. You come down on the roof side, on your hip, and lie on the gravel looking up at the sky.', 'You laugh. You can’t tell what it sounds like.', { do: { injury: { name: 'Bruised hip', turns: 2 } } }],
            ['You do a third lap with your hands in your pockets, and a fourth, and get bored before the wind does.'],
          ] },
        ] },
        { text: 'Sit on the parapet and wait for morning.', do: { m: { stress: -8, energy: -4 } }, then: [
          'You sit there knocking your heels against the brick. A cat crosses the car park. The lamps go off one at a time, and somewhere around five you get bored.',
        ] },
      ] },
      { if: KHAN_HOME, then: [{ random: [[
        'Through the soles of your feet you feel the roof door bang open.',
        'Khan, barefoot, in her nightdress. She doesn’t come any closer. She sits down on the gravel a long way off and holds her hand out, palm up, and waits.',
        'You get down eventually. She doesn’t let go of your hand all the way down four flights.',
        { do: { castStress: { khan: 15 }, bond: { khan: 2 }, rivalry: { khan: 2 } } },
      ], [], []] }] },
      TROUBLE('ledge'),
    ],
  },
  {
    id: 'luft.numb.trouble.dare', pool: 'evening:trouble', once: false, cooldown: 12, card: false,
    when: { all: [NUMB, AT_TRACEN, { met: 'manowar' }, { calYear: { lte: 2004 } }] },
    title: 'THE FLOODLIGHT', sub: 'The back straight · midnight',
    beats: [
      'Man O’ War’s court finds you on the back straight: six girls with a green streak in their hair, and Man O’ War in the middle with a bottle of something blue.',
      'manowar: (big and slow, so you can read it) BAVARIA. Is it true? You went deaf and now you don’t care about anything? Like, literally anything?',
      'player: Literally anything.',
      'manowar: Oh my GOD. Okay. Prove it.',
      'She points up at the floodlight tower over the back straight, forty metres of steel with a maintenance ladder up one side. The sign at the bottom is red and mostly exclamation marks.',
      { prompt: 'Six girls are watching you.', choice: [
        { text: 'Climb it.', check: { stat: 'strength', dc: 380 },
          pass: [
            'You’re at the top before they’ve finished laughing. You sit on the lamp housing with your legs dangling and wave down at them.',
            'manowar: (you can read this one from forty metres) LEGEND!',
            { do: { bond: { manowar: 8 }, add: { mowNews: 1 }, m: { stress: -10, standing: -2 } } },
          ],
          fail: [
            'Two-thirds of the way up, a rung is wet. Your hand comes off it, and you hang by the other one for a while, thinking about nothing in particular.',
            'You climb down with your wrist already swelling.',
            { do: { injury: { name: 'Sprained wrist', turns: 3 }, bond: { manowar: 4 }, add: { mowNews: 1 }, m: { stress: -6, standing: -2 } } },
          ] },
        { text: 'Climb it with her bottle in your teeth.', req: { flag: 'numbTrouble', gte: 3 }, hide: true, check: { stat: 'strength', dc: 430 },
          pass: [
            'At the top you take the bottle out of your teeth and drink it, all of it, with your legs over the edge.',
            'Down on the grass six girls stand with their mouths shut, which for Man O’ War’s court is a first.',
            { do: { bond: { manowar: 10 }, add: { mowNews: 1 }, m: { alcohol: 6, stress: -12, standing: -3 } } },
          ],
          fail: [
            'The bottle goes first. You nearly follow it, and catch the ladder with your elbow, and climb down one-handed through the broken glass.',
            { do: { injury: { name: 'Cut hand', turns: 2 }, bond: { manowar: 5 }, add: { mowNews: 1 }, m: { stress: -8, standing: -3 } } },
          ] },
        { text: '“You climb it.”', do: { rivalry: { manowar: 5 }, m: { stress: -4 } }, then: [
          'manowar: ...What?',
          'For a second her whole court looks at her. Then she hands the bottle to one of them and goes up the ladder as if it had been her idea.',
          'She gets halfway and comes down a lot faster, and says it was boring. Her hands are shaking, and you watch them shake.',
          { do: { bond: { manowar: 3 } } },
        ] },
      ] },
      { if: PROGRAM, then: [{ random: [[
        'By Monday Hisame has heard. She runs the whole session without mentioning it, and watches you the entire time as if you might come apart in her hands.',
        { do: { bond: { trainer: -2 }, m: { standing: -1 } } },
      ], []] }] },
      TROUBLE('dare'),
    ],
  },
  {
    id: 'luft.numb.trouble.bike', pool: 'evening:trouble', once: false, cooldown: 10, card: false,
    when: { all: [NUMB, IN_JAPAN] },
    title: 'SOMEBODY’S BICYCLE', sub: 'Fuchu station',
    beats: [
      'There are four hundred bicycles outside Fuchu station, and about half of them aren’t locked.',
      'You take a pink one with a basket and a bell. You ring the bell all the way down Kōshū Kaidō and never hear it once.',
      { prompt: 'The hill down to the river is right there.', choice: [
        { text: 'No hands, all the way down.', do: { m: { stress: -10, energy: -6 } }, then: [
          { random: [
            ['At the bottom the front wheel finds a drain cover, and you find the road.', { do: { injury: { name: 'Gravel rash', turns: 2 } } }],
            ['You hit the bottom doing fifty with your arms out, and roll to a stop by the river with the front wheel still spinning.'],
          ] },
        ] },
        { text: 'Ride it straight past the koban.', do: { m: { stress: -8 } }, then: [
          { random: [
            [
              'The officer is out of his box and waving before you’re past. You can’t hear the whistle. You see his cheeks puff out.',
              { if: PROGRAM, then: [
                'He walks you back to the station and writes in his notebook for a long time. At one in the morning Hisame comes to collect you in her tracksuit, and spends the whole taxi ride looking out of her own window.',
                { do: { m: { standing: -5, honor: -2 }, bond: { trainer: -3 } } },
              ], else: [
                'He writes in his notebook for a long time. Two days later it’s in a sports paper: a racer, a stolen bicycle, a koban. They get the colour of the bicycle wrong.',
                { do: { m: { standing: -5, honor: -2 } } },
              ] },
            ],
            ['He looks up from his paperwork a second too late.'],
          ] },
        ] },
        { text: 'Ride it into the river.', do: { m: { stress: -10, energy: -8 } }, then: [
          'You ride it down the concrete steps of the bank and straight into the shallows.',
          'You stand up to your knees in the Tama in the dark, holding somebody’s pink bicycle. The water is so cold you can feel it in your back teeth.',
          oneIn(2, ['By morning you’re coughing.', { do: { injury: { name: 'Chest cold', turns: 2 } } }], []),
        ] },
      ] },
      TROUBLE('bike'),
    ],
  },
  {
    id: 'luft.numb.trouble.train', pool: 'evening:trouble', once: false, cooldown: 10, card: false,
    when: { all: [NUMB, IN_JAPAN] },
    title: 'THE EMBANKMENT', sub: 'The Tama · 21:00',
    beats: [
      'Along this stretch the railway runs on top of the embankment for half a kilometre before the bridge, behind a chain-link fence, and the path runs right beside it.',
      'You used to run here with your hands over your ears whenever a train came. Now you can’t hear them at all. You feel them, though, through your soles, a long way off.',
      'One is coming now.',
      { prompt: 'The fence has started to shiver.', choice: [
        { text: 'Race it to the bridge.', check: { stat: 'speed', dc: 420 },
          pass: [
            'For two hundred metres you’re level with the driver’s window. He’s on his feet with his mouth wide open.',
            'You beat him to the bridge by a length. Then the train is past, and the wind off it nearly knocks you flat.',
            { do: { stats: { speed: 6 }, m: { stress: -12, energy: -15 } } },
          ],
          fail: [
            'It pulls away from you at the halfway mark, one carriage at a time, a row of lit windows full of people not looking at you.',
            'You run until you can’t, then stand on the path with your hands on your knees.',
            { do: { stats: { speed: 3 }, m: { stress: -8, energy: -20 } } },
          ] },
        { text: 'Stand at the fence and let it go by.', do: { m: { stress: -10 } }, then: [
          'It goes by an arm’s length away. The fence shakes, your teeth shake, and you can feel it in your chest like a second heart going much too fast.',
          'The next one’s due in eight minutes. You hook your fingers through the wire and wait for that one too.',
        ] },
      ] },
      { random: [[
        { if: PROGRAM, then: [
          'The driver reports it: a girl in a Tracen jacket on the embankment at night, much too close to his train. By Wednesday it has reached the Director.',
          'director: (on her memo pad, in big friendly capitals, underlined) PLEASE DON’T RACE THE TRAINS, DEARIE.',
          { do: { m: { standing: -3 } } },
        ], else: [
          'The driver reports it. A railway policeman walks the embankment the next night with a torch, looking for a girl who isn’t there.',
          { do: { m: { standing: -2 } } },
        ] },
      ], [], []] },
      TROUBLE('train'),
    ],
  },
  {
    id: 'luft.numb.trouble.cards', pool: 'evening:trouble', once: false, cooldown: 10, card: false,
    when: { all: [NUMB, IN_JAPAN] },
    title: 'THE BACK ROOM', sub: 'Kabukichō · 01:00',
    beats: [
      'A man at the bar with no name knows a man who knows a room above a pachinko parlour where they play cards for real money.',
      'You can’t hear the pachinko. You feel it in the stair rail all the way up.',
      'Five men round a green table in smoke you can taste, and a sixth by the door who isn’t playing. They look at your Tracen jacket, then at each other.',
      { prompt: 'They deal you in.', choice: [
        { text: 'Play until the money’s gone.', do: { m: { gambling: 12, stress: -10, energy: -10 } }, then: [
          { random: [
            ['It goes the other way. By four you have a stack of notes you didn’t bring, and five men who’ve stopped smiling.', { do: { m: { money: 60000 } } }],
            ['It goes, all of it, and then forty thousand more on a slip of paper with your name on it, written out by the man at the door.', { do: { m: { money: -60000 } } }],
            ['It goes, all of it, and then forty thousand more on a slip of paper with your name on it, written out by the man at the door.', { do: { m: { money: -60000 } } }],
          ] },
        ] },
        { text: 'One hand. Everything on it.', do: { m: { gambling: 14, stress: -12 } }, then: [
          { random: [
            ['You turn your cards over and the table goes still. The man at the door laughs, which you can’t hear, and claps.', { do: { m: { money: 90000 } } }],
            ['You turn your cards over. The man across the table turns his over too, slowly, and lights a cigarette.', { do: { m: { money: -50000 } } }],
          ] },
        ] },
        { text: 'Watch their hands instead of their faces.', req: { stat: 'intelligence', gte: 450 }, hide: true, do: { m: { money: 70000, gambling: 8, stress: -8 } }, then: [
          'You can’t hear them muttering to each other, and it turns out that helps. You watch their hands. The one with the gold ring taps twice when he’s bluffing.',
          'By three you’ve cleaned out the table. Two of them are waiting at the bottom of the stairs.',
          { random: [
            ['You don’t remember the next part well. You remember keeping hold of the money.', { do: { injury: { name: 'Black eye', turns: 1 } } }],
            ['You walk straight between them with the money in your fist. Neither of them moves.'],
          ] },
        ] },
      ] },
      TROUBLE('cards'),
    ],
  },
  {
    id: 'luft.numb.trouble.turf', pool: 'evening:trouble', once: false, cooldown: 10, card: false,
    when: { all: [NUMB, IN_JAPAN] },
    title: 'TRESPASS', sub: 'Tokyo Racecourse · 02:00',
    beats: [
      'The racecourse fence is three metres high. On the Fuchu-Honmachi side somebody has left a bin pushed up against it.',
      'The turf course at night is the biggest empty place in Tokyo. The stand and the big screen are both dark, and the grass is wet and very short and goes on forever.',
      'You take your shoes off.',
      { prompt: 'Two thousand metres of somebody else’s turf.', choice: [
        { text: 'Run the whole course flat out.', do: { m: { stress: -12, energy: -20 }, stats: { speed: 4, stamina: 3 } }, then: [
          { random: [
            ['On the back straight a torch comes on by the stables. Then three. You can’t hear them shouting, but you see the beams swing round toward you.', 'You finish the lap anyway and go out over the fence at the far end with a guard ten metres behind you.'],
            [
              'A torch picks you out at the top of the straight and won’t let go.',
              { if: AT_TRACEN, then: ['The guard copies your name off your jacket, very neatly. By morning the Director has it too.'],
                else: ['The guard copies your name out of your wallet, very neatly. By Tuesday a racing paper has it too.'] },
              { do: { m: { standing: -4, honor: -2 } } },
              { if: PROGRAM, then: [{ do: { bond: { trainer: -2 } } }] },
            ],
            ['Nobody comes. You run it twice and walk back to your shoes with grass stuck to your feet.'],
          ] },
        ] },
        { text: 'Lie down on the finish line.', do: { m: { stress: -8, energy: -4 } }, then: [
          'You lie there with your arms out, right where the photo-finish camera would be pointing, while the grass soaks through your shirt.',
          'A long time later the sky over the stand starts to go pale. You put your shoes back on.',
        ] },
      ] },
      TROUBLE('turf'),
    ],
  },
  {
    id: 'luft.numb.trouble.belltower', pool: 'evening:trouble', once: false, cooldown: 10, card: false,
    when: { all: [NUMB, BAVARIA] },
    title: 'THE BELL TOWER', sub: 'The Institute · 04:25',
    beats: [
      'The bell tower has a ladder inside it that nobody has climbed in years, and a trapdoor at the top you open with your shoulder.',
      'You sit on the beam beside the big bell with your legs over the drop and wait for half past four.',
      'It goes. You can’t hear it. It goes through you like a lorry over a bridge, every bone at once. The beam bucks, and pigeons burst out of the louvres all round you.',
      { prompt: 'Down in the yard, two hundred squires are coming out.', choice: [
        { text: 'Stay for the second bell.', do: { m: { stress: -10, energy: -6 } }, then: [
          { random: [
            ['The second one shakes you off the beam. You catch the frame with both arms and hang over the drop until it stops, then climb back up.', { do: { injury: { name: 'Bruised ribs', turns: 2 } } }],
            ['The second one is better. You close your eyes for it.'],
          ] },
        ] },
        { text: 'Stand up on the beam and wave at the yard.', do: { m: { stress: -12, standing: -4, honor: -3 } }, then: [
          'Two hundred faces turn up toward the tower at once.',
          'One of them is a head taller than the rest.',
          { if: { met: 'konig' }, then: [{ do: { bond: { konig: -2 }, castStress: { konig: 15 } } }] },
        ] },
      ] },
      { if: { met: 'konig' }, then: [
        'When you climb down, your sister is at the bottom of the ladder with one hand on it, holding it steady. She keeps it there until you’re all the way down.',
      ] },
      TROUBLE('belltower'),
    ],
  },
];

// ═════════════════════════ NUMB: PEOPLE NOTICE ═════════════════════════

const REACTIONS = [
  {
    id: 'luft.numb.react.khan', trigger: 'turn', group: 'numbReact', priority: 45, chance: 0.5,
    when: { all: [NUMB, KHAN_HOME, since('numbAt', 2)] },
    title: 'WHERE', sub: '04:10',
    beats: [
      'You come in at ten past four with your shoes in your hand.',
      'The desk lamp is on. Khan is sitting up in bed in her coat, and six sticks of incense have burned down to stubs on the shelf.',
      'She writes in her notebook and turns it round so you can see it. WHERE.',
      'player: Out.',
      'She writes again, harder, and the pen goes through the paper. WHAT ARE YOU DOING TO YOURSELF',
      'You think about it, you really do, and you can’t find anything in you that minds.',
      'khan: (out loud and slow, so you can read every word) I can’t make you hate me. I can’t make you anything. What am I supposed to do with you, you beautiful empty girl?',
      { prompt: 'She’s waiting.', choice: [
        { text: 'Shrug.', do: { bond: { khan: -3 }, castStress: { khan: 15 } }, then: [
          'She turns the lamp off.',
          'You can’t hear her. You can feel her bed shaking through the floorboards, though, and it goes on a long time, and you’re asleep before it stops.',
        ] },
        { text: 'Sit on the end of her bed until she sleeps.', kind: true, do: { bond: { khan: 3 }, castStress: { khan: 5 } }, then: [
          'You don’t feel anything doing it. You do it anyway, and you couldn’t say whether that counts.',
          'A bit after five she falls asleep against your shoulder with her coat still on.',
        ] },
        { text: 'Tell her exactly where you were.', req: { flag: 'numbTrouble', gte: 2 }, hide: true, do: { bond: { khan: -2 }, rivalry: { khan: 5 }, castStress: { khan: 20 } }, then: [
          'You tell her all of it. She listens without moving.',
          'Then she gets up, takes the drum off its nail and hits it once, as hard as she can, a foot from your head.',
          'You feel it in your teeth and your breastbone.',
          'khan: There. Did you feel THAT?',
          'player: Yes.',
          'She sits down on the floor with the drum in her lap. She might be laughing. With Khan it’s hard to tell when you can’t hear it.',
        ] },
      ] },
    ],
  },
  {
    id: 'luft.numb.react.konig', trigger: 'turn', group: 'numbReact', priority: 44, chance: 0.4,
    when: { all: [NUMB, { met: 'konig' }, { any: [PROGRAM, BAVARIA] }, since('numbAt', 3)] },
    title: 'EN PRISE', sub: 'The corridor',
    beats: [
      'Your sister stops you in the corridor with one hand flat on the wall in front of you. She has stopped you that way since you were six.',
      'She looks at you for a long time. She’s looking for something, and you can watch her not finding it.',
      'konig: (slowly, so you can read it) You’re giving your pieces away. A bishop on Tuesday, a rook on Friday, and you don’t even look at what you get for them.',
      'player: So?',
      'konig: So I’m keeping count.',
      { prompt: 'Her hand is still on the wall.', choice: [
        { text: '“Move your hand.”', do: { rivalry: { konig: 5 }, bond: { konig: -2 } }, then: [
          'She moves it. She walks off down the corridor on the outsides of her feet, so the steel won’t ring.',
        ] },
        { text: 'Laugh at her.', do: { bond: { konig: -4 }, castStress: { konig: 10 } }, then: [
          'Her face does something it hasn’t done since the hospital.',
          'Then it stops, and she takes her hand off the wall.',
        ] },
        { text: 'Let her look.', do: { bond: { konig: 2 } }, then: [
          'She looks until she’s finished.',
          'Next morning there’s a chessboard on the floor outside your door, set up, with White’s king’s pawn already pushed two squares. You always took Black against her.',
          'You step over it on your way to the track.',
        ] },
      ] },
    ],
  },
  {
    id: 'luft.numb.react.trainer', trigger: 'turn', group: 'numbReact', priority: 43, chance: 0.4,
    when: { all: [NUMB, PROGRAM, { met: 'trainer' }, since('numbAt', 2)] },
    title: 'THE CLIPBOARD', sub: 'Hisame’s office',
    beats: [
      'trainer: Sit.',
      'Hisame has turned her chair round so you can see her mouth.',
      { if: { flag: 'numbTrouble', gte: 2 }, then: [
        'She reads from her clipboard, slowly. It’s a list. She has heard about more of it than you thought.',
      ], else: [
        'trainer: You ran 2400 on a bad hamstring on Tuesday and didn’t tell me. You’ve stopped flinching at the gate.',
      ] },
      'trainer: Are you trying to get hurt?',
      'player: I don’t care if I get hurt.',
      'trainer: Yeah, cool. I hate that.',
      'She tears a page out of her notebook and pushes it across the desk: a clinic in Kokubunji, and a phone number. Under it, underlined twice, I’M NOT ASKING.',
      { prompt: 'The page is on the desk.', choice: [
        { text: 'Fold it into your pocket.', do: { bond: { trainer: 3 }, flags: { numbClinic: true } }, then: [
          'trainer: Good. Now get out before I say something nice.',
        ] },
        { text: 'Leave it on the desk.', do: { bond: { trainer: -3 } }, then: [
          'She doesn’t pick it up. When you come in the next morning it’s still there, exactly where you left it, with a mug on top so it can’t blow away.',
        ] },
      ] },
    ],
  },
  {
    id: 'luft.numb.react.caviar', trigger: 'turn', group: 'numbReact', priority: 42, chance: 0.35,
    when: { all: [NUMB, AT_TRACEN, { met: 'caviar' }, { calYear: { lte: 2004 } }, since('numbAt', 3)] },
    title: 'THE LAUNDRY', sub: 'Dormitory B · 03:00',
    beats: [
      'Caviar catches you climbing in through the ground-floor laundry window at three in the morning with gravel in both palms.',
      'caviar: (mouthing it very carefully) Oh. Oh no. Are you hurt? Should I get someone? Sorry, I’m... sorry.',
      'player: No.',
      'She gets the first-aid box off the laundry wall anyway. She picks the gravel out of your hands one piece at a time, crying the whole way through without making a fuss of it, and saying sorry every few pieces as if she’d done it.',
      'You watch her do it. It’s like watching it happen to someone in a film.',
      { prompt: 'She’s on the last piece.', choice: [
        { text: '“Stop crying.”', do: { bond: { caviar: -2 }, castStress: { caviar: 10 } }, then: [
          'caviar: I know. I can’t, though.',
          'She finishes, puts a plaster on, and smooths it down with her thumb.',
        ] },
        { text: 'Let her finish.', do: { bond: { caviar: 2 } }, then: [
          'She puts a plaster on each palm and smooths them down with her thumb.',
          'caviar: I won’t tell anyone. I should. I won’t.',
        ] },
        { text: 'Thank her.', kind: true, do: { bond: { caviar: 3 } }, then: [
          'She looks up so fast she nearly drops the tweezers.',
          'caviar: You... okay. Okay. You’re welcome. Please don’t do whatever that was again.',
          'You don’t promise. She waits a second in case you’re going to.',
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ DIARY ═════════════════════════
// Her own hand. Depressed entries run on; numb ones are flat and short.

const edgeWas = (kind) => ({ fn: (ctx) => { const s = ctx.game.state; return s.flags.deprEdgeAt === s.absTurn && s.flags.deprEdge === kind; } });
const lostToday = { fn: (ctx) => ctx.game.state.lostDay === ctx.game.state.absTurn };
const troubleToday = { fn: (ctx) => ctx.game.state.flags.numbTroubleAt === ctx.game.state.absTurn };
const khanNear = (s) => !!s.bonds?.khan?.met && (s.time.phase === 'program' || !!s.flags.khanFollowed);
const where = (s) => (s.time.phase === 'post' && s.career.hail === 'house' ? 'house' : (s.time.phase === 'program' || s.career.hail === 'tracen') ? 'tracen' : 'flat');

const TROUBLE_LINES = {
  shinjuku: 'Kabukichō. Man in a white suit grabbed my arm. He didn’t keep it long.',
  binge: 'Drank. Lost the end of the night somewhere. Didn’t go looking for it.',
  ledge: 'Roof. Walked the edge. Nice view.',
  dare: 'Floodlight tower. Man O’ War’s lot screamed. Couldn’t hear it. Could see it.',
  bike: 'Took a bike. Pink. Left it somewhere.',
  train: 'Train along the river. Felt it in my teeth.',
  cards: 'Cards in Kabukichō. Money changed hands. Can’t remember which way.',
  turf: 'Racecourse in the dark, shoes off. Wet feet.',
  belltower: 'Bell tower. Felt the bell in my spine. Z. held the ladder.',
};

const DIARY = [
  // ── onset and the lifts ──
  { id: 'd.depr.onset', priority: 60, once: true, tone: 'dark', when: { all: [DEPR, { flag: 'deprOnset' }] },
    text: 'It came with me. I honestly thought it might stay in Ibaraki with the cabinet and the five o’clock song, I thought a new country and a trainer with a stopwatch might be enough, and it got on the train with me and sat there the whole way. It’s on the end of the bed now. I’m too tired to even be angry with it.' },
  { id: 'd.depr.lift.khan', priority: 89, once: true, tone: 'warm', when: { flag: 'deprLifted', eq: 'khan' },
    text: (ctx) => (khanNear(ctx.state)
      ? 'Woke up and it wasn’t there. Or it was, but further off, down the corridor maybe. Khan was humming. I lay there and thought, oh. This is what other people wake up to. Every day? Every single day? Nobody told me..!'
      : 'Woke up and it wasn’t there. Or it was, but further off, in another room. Read Khan’s mail six times. This is what other people wake up to, apparently. Every single day. Nobody told me..!') },
  { id: 'd.depr.lift.adapt', priority: 89, once: true, tone: 'warm', when: { flag: 'deprLifted', eq: 'adapt' },
    text: (ctx) => ({
      tracen: 'The band was practising in the quad and the tuba was flat, I mean really flat, and I stood there in the middle of it and laughed like an idiot. I HATED that tuba..! I still do, a bit. But I listened to the whole thing and nothing hurt, and then I went and ate breakfast, all of it.',
      house: 'Counted the bells this morning and forgot to brace for them. Two bells, every morning since I was small, and today I just heard them. Ate a whole breakfast with everyone.',
      flat: 'The trumpet man outside the station is still terrible. I listened to the whole song anyway, start to finish, with my hands in my pockets, and then I went and ate.',
    }[where(ctx.state)]) },
  { id: 'd.depr.lift.konig', priority: 89, once: true, tone: 'warm', when: { flag: 'deprLifted', eq: 'konig' },
    text: 'Beat Z. I keep writing it. Beat Z., beat Z. Something has gone from my chest and I think it’s the weight. Ate two dinners. Hell, I might eat a third.' },
  { id: 'd.depr.lift.numb', priority: 94, once: true, tone: 'flat', when: { flag: 'deprLifted', eq: 'numb' },
    text: 'The grey’s gone. Waited all week for something to come in after it. Nothing has. Crossed the road without looking. Didn’t mind.' },

  // ── what she did with the edge ──
  { id: 'd.depr.bed', priority: 46, cooldown: 4, tone: 'dark', when: { all: [DEPR, lostToday] },
    text: (ctx) => ({
      tracen: 'Didn’t get up. I want to write a reason here and there isn’t one, I just didn’t. I lay there and listened to everybody else’s day happen in the corridor. Hisame’s going to ask. I’ll think of something by tomorrow.',
      house: 'Didn’t get up for the bells. My name went up on the absence board in chalk, and somebody rubbed it off at noon, and I know whose boots those were. I still didn’t get up.',
      flat: 'Didn’t get up. There isn’t a reason, I just didn’t. The stain on the ceiling went yellow and then grey and I watched the whole thing like it was television. Tomorrow I’ll at least go out and buy milk.',
    }[where(ctx.state)]) },
  { id: 'd.depr.run', priority: 45, cooldown: 6, tone: 'shaky', when: { all: [DEPR, edgeWas('run')] },
    text: [
      'Ran until my legs went. It’s the only time my head shuts up, when my body is louder than it is. I know that isn’t a plan.',
      'Ran it into the ground again. My shins are writing a formal complaint.',
    ] },
  { id: 'd.depr.bet', priority: 45, cooldown: 6, tone: 'dark', when: { all: [DEPR, edgeWas('bet')] },
    text: 'Gambled again. While it was going I didn’t feel a single thing, not even about the money, and I’m pretty sure that’s what I was paying for. I wish somebody sold it cheaper.' },
  { id: 'd.depr.drink', priority: 45, cooldown: 6, tone: 'dark', when: { all: [DEPR, edgeWas('drink')] },
    text: [
      'Drank. It wasn’t even a craving, I just wanted everything softer round the edges, and it was, for a bit.',
      'It took the weight off for about an hour and then put it all back heavier, like it was charging me interest. I knew it would, too.',
    ] },
  { id: 'd.depr.ride', priority: 47, cooldown: 6, tone: 'warm', when: { all: [DEPR, edgeWas('ride')] },
    text: 'Didn’t do anything about it today. Just sat with it. It was worse than doing something, honestly, much worse, and I’m still glad I did. I don’t know what to make of that.' },

  // ── depressed days ──
  { id: 'd.depr.breaking', priority: 37, cooldown: 10, tone: 'dark', when: { all: [DEPR, { stressTier: 'breaking' }] },
    text: (ctx) => `Hell, I don’t even know. I’m so tired of being this person. I’d like to be someone else for a day, anybody, ${where(ctx.state) === 'house' ? 'Frau Pichler at the kiosk, she seems all right' : 'the konbini clerk, he seems all right'}. One day off from me.` },
  { id: 'd.depr.strained', priority: 27, cooldown: 10, tone: 'dark', when: { all: [DEPR, { stressTier: 'strained' }] },
    text: 'Everything is loud and everything is heavy and today it was both at once, all day, I couldn’t get one single minute where it was only one of them.' },
  { id: 'd.depr.win', priority: 57, cooldown: 10, tone: 'flat', when: { all: [DEPR, { lastRace: { won: true, recent: 0 } }] },
    text: 'Won. I keep waiting for it to reach me. Everybody else got it straight away, they were cheering before I’d even pulled up. Mine’s still in the post somewhere.' },
  { id: 'd.depr.morning', priority: 10, cooldown: 12, tone: 'dark', when: DEPR,
    text: 'Woke up at six and lay there doing the sums on whether getting up was worth it. Got up. It was close.' },
  { id: 'd.depr.weight', priority: 10, cooldown: 14, tone: 'dark', when: { all: [DEPR, PROGRAM] },
    text: 'Everything weighs twice what it should today, even the spoon. I carried my tray across the cafeteria like it was full of bricks, and everybody else was walking about with air on theirs.' },
  { id: 'd.depr.who', priority: 9, cooldown: 18, tone: 'flat', when: DEPR,
    text: 'Who is this even for, honestly. Me in a year, I suppose. Hello. I hope you’re less tired than I am. I hope you finally fixed the left hand.' },
  { id: 'd.depr.food', priority: 9, cooldown: 14, tone: 'flat', when: DEPR,
    text: (ctx) => (khanNear(ctx.state) && !ctx.state.flags.khanLeft
      ? 'Forgot to eat until four. Wasn’t hungry at four either. Ate a rice ball because Khan stood over me with it until I did, like a guard at a border.'
      : 'Forgot to eat until four. Wasn’t hungry at four either. Ate a rice ball standing at the window so it would count.') },
  { id: 'd.depr.like', priority: 9, cooldown: 18, tone: 'flat', when: { all: [DEPR, PROGRAM] },
    text: 'I like running. I do! I just can’t remember why at six in the morning, and by the time I remember I’ve already told Hisame my hamstring is tight.' },
  { id: 'd.depr.good', priority: 8, cooldown: 16, tone: 'warm', when: { all: [DEPR, { meter: 'stress', lt: 30 }] },
    text: 'Good day today..! Not writing anything else in case it hears me and changes its mind.' },

  // ── numb ──
  { id: 'd.numb.trouble', priority: 46, cooldown: 2, tone: 'flat', when: { all: [NUMB, troubleToday] },
    text: (ctx) => TROUBLE_LINES[ctx.state.flags.numbLast] || 'Went out. Came back.' },
  { id: 'd.numb.khan', priority: 30, once: true, tone: 'flat', when: { all: [NUMB, { seen: 'luft.numb.react.khan' }] },
    text: 'Khan sat up all night. I slept fine. Wrote that down to see if it looks bad. It does. Still don’t mind.' },
  { id: 'd.numb.race', priority: 59, cooldown: 4, tone: 'flat', when: { all: [NUMB, { lastRace: { recent: 0 } }] },
    text: ['Raced. Didn’t flinch at the gate. Nothing to flinch at now.', '{place}. Fine.', 'Raced. Somebody went down on the turn. Wasn’t me.'] },
  // Above the worth-low and house entries (11–12): numb freezes worth, and her diary should go flat.
  { id: 'd.numb.day', priority: 13, cooldown: 3, tone: 'flat', when: NUMB,
    text: ['Fine.', 'Nothing to report.', 'Trained. Ate. Didn’t mind any of it.', 'Slept nine hours. No dreams.', 'Same as yesterday.', 'Rain, I think. The window was wet.'] },
  { id: 'd.numb.week', priority: 13, cooldown: 7, tone: 'flat', when: NUMB,
    text: (ctx) => (khanNear(ctx.state) && !ctx.state.flags.khanLeft
      ? ['Khan keeps writing me notes. I keep reading them. They’re nice notes.', 'Khan left a rice ball on my pillow with a face drawn on the wrapper. I ate it.']
      : ['Read this diary back from the start. Who was that girl? She cried a lot.', 'Somebody asked if I was all right. I said yes. It wasn’t even a lie.']) },
];

// ═════════════════════════ THE VOICE ═════════════════════════
// Depressed: heavy and tired, her own counting voice turned on her. Numb: cold, amused, egging her on.

// Lines that say "she" only follow the women of the cast.
const FEMALE = ['khan', 'konig', 'caviar', 'manowar', 'flight', 'flora', 'trainer', 'director', 'venus', 'grandmother', 'spiesskonig'];
const won0 = { lastRace: { won: true, recent: 0 } };
const lost0 = { lastRace: { won: false, recent: 0 } };
const d = (text, extra, more = {}) => ({ text, weight: 8, when: extra ? { all: [DEPR, extra] } : DEPR, ...more });
const n = (text, extra, more = {}) => ({ text, weight: 14, when: extra ? { all: [NUMB, extra] } : NUMB, ...more });

const VOICE = [
  d('Why bother, honestly.'),
  d('They’re only being nice because they have to be.'),
  d('You should have stayed in bed.'),
  d('They’re all sick of you by now. Hell, I am.'),
  d('Look at your left hand. Still sloppy.'),
  d('Ten more minutes. Then you can be a person.'),
  d('Smile. Go on, they’re looking.'),
  d('You used to like this. I’m nearly sure you used to like this..!'),
  d('It’ll be grey tomorrow, too.'),
  d('Nobody would notice if you stopped turning up. Hisame would, I suppose. For the paperwork.', PROGRAM),
  d('Just get through lunch. Then just get through the afternoon.'),
  d('What do you even want? You don’t know, do you.'),
  d('Say something normal. Anything. Come on.'),
  d('You’re boring her. Look at her face.', null, { after: FEMALE }),
  d('Why does everything weigh so much?'),
  d('You could sleep for a year and wake up worse.'),
  d('Don’t cry in front of anyone. Not again.'),
  d('Everybody here is so awake. How do they do it?'),
  d('In for four, out for eight. You can’t even breathe right.'),
  d('Of course it went wrong. What did you expect?', lost0),
  d('You won, and you feel like a wet sock. Great..!', won0),
  d('One drink and this would be bearable. You know it would.', HAS_DRINK),
  d('Stay in bed tomorrow. Nobody will mind.', { meter: 'stress', gte: 60 }),
  d('She’ll leave. Everybody does in the end, and honestly, so would I.', null, { after: ['khan'] }),
  d('She got the house and a mother. You got the stairs.', null, { after: ['konig'] }),
  d('She says sorry for everything. You’re the one who should be.', null, { after: ['caviar'] }),
  d('She’s writing it down. She writes everything down.', null, { after: ['trainer'] }),

  n('Huh.'),
  n('Funny. She looks scared.', null, { after: FEMALE }),
  n('What happens if you just don’t slow down?'),
  n('Go on. See what happens.'),
  n('Doesn’t matter.'),
  n('Who cares? Seriously, who?'),
  n('Through the gap. Somebody moves or somebody falls.'),
  n('The parapet’s wider than it looks.', AT_TRACEN),
  n('There’s a train at nine. Race it.', IN_JAPAN),
  n('She’s crying again. Interesting.', null, { after: ['khan'] }),
  n('Look at her face. You did that.', null, { after: ['khan'] }),
  n('She wants you to move. Don’t.', null, { after: ['konig'] }),
  n('Sorry, sorry, sorry. Boring.', null, { after: ['caviar'] }),
];

export default {
  events: [...ONSET, ...EDGES, ...LIFTS, ...TROUBLE_EVENTS, ...REACTIONS],
  diary: DIARY,
  voice: VOICE,
};
