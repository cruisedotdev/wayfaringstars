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
  'The greenhouse light is on. Through the fogged-up glass Flora straightens up from her seed trays and looks right at you, then at the can, then goes back to her seedlings very slowly, and you know she saw exactly what it was.',
  { do: { suspicion: { flora: 1 } } },
], [], []] }] };

const since = (flag, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags[flag] ?? -999) >= n });
const TROUBLE = (key) => ({ do: (ctx) => ({ add: { numbTrouble: 1 }, flags: { numbLast: key, numbTroubleAt: ctx.game.state.absTurn } }), silent: true });

// ═════════════════════════ ONSET ═════════════════════════

const ONSET = [
  {
    id: 'luft.depr.onset', trigger: 'turn', group: 'depr', priority: 150,
    when: { all: [PROGRAM, { notFlag: 'deprOnset' }] },
    title: 'GRAY', sub: 'Room 214 · lights out',
    beats: [
      { if: { all: [{ programYear: 1 }, { turn: 0 }] }, then: [
        'Khan falls asleep with a rosary in her hands, unbothered, unlike you.',
        'You lie on the new bed in the clothes you’ve had on since Ibaraki, your hair still smelling like the train. You’ve got Seat 7 in the Program and a trainer with a stopwatch, and you wait to feel something about it.',
      ], else: [
        'Lights out. You lie on your bed in the clothes you trained in and wait to feel something about the day.',
      ] },
      'Nothing comes. What comes instead is the thing from Ibaraki, the one that kept you in bed from the radio exercises to the five o’clock song, while your grandmother left a tray outside your door at noon and took it away full at night.',
      'You’d hoped it lived in that house, in the tatami and the paper doors, and that it would stay there when you left.',
      'voice: Did you really think it was the house?',
      'It got on the last train with you, and now it’s sitting on the end of this bed like it’s your best damned friend, making everything weigh twice what it should.',
      'It’s depression. You know the word. You’ve just never said it out loud to anybody, because nobody likes a self-diagnosis.',
      { if: LOUD, then: ['The radiator knocks, and every knock lands in your back teeth. You count them until the window goes gray.'], else: ['You lie there until the window goes gray.'] },
      { do: (ctx) => ({ traits: { add: ['depressed'] }, flags: { deprOnset: true, deprEdgeAt: ctx.game.state.absTurn } }) },
      { card: 'DEPRESSED', sub: 'Stress lands twice as hard, and some days it forces you to pick actions without choice.' },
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
      'You slept nine hours and woke up heavier than you went to bed. Your hair’s stuck to your face. You haven’t washed it since Sunday.',
      { if: { all: [AT_TRACEN, LOUD] }, then: ['Down on the track somebody’s already doing strides. You can hear every footfall from up here, each one a little tap on your eardrum, and your legs don’t give one single damn about any of them.'] },
      { if: OWN_FLAT, then: ['The flat is cold. The kettle is four steps away, and four steps is a lot this morning.'] },
      { prompt: 'Ten past six.', choice: [
        { text: 'Pull the blanket over your head.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -12, energy: 10, standing: -2 } }, then: [
          'You stay under it while the light crawls across the ceiling. You get up once, to pee, and get right back in. You don’t eat.',
          { if: PROGRAM, then: [
            'At four a note slides under the door in Hisame’s blocky capitals: TRACK. SIX. TOMORROW. She’s underlined TOMORROW twice, so she’s angry, and probably worried too.',
            { do: { bond: { trainer: -2 } } },
          ] },
          mark('bed'),
        ] },
        { text: 'The bottle in your boot.', if: { all: [HAS_DRINK, AT_TRACEN] }, do: { m: { alcohol: 8, stress: -10, money: -1500 } }, then: [
          'It’s a flat little bottle of shōchū, clear Japanese liquor, basically cheap vodka. You pour two fingers into your toothbrush mug before you’ve brushed your teeth and drink it in one go.',
          'It burns going down. After a minute your arms feel a little lighter, not all the way, but enough to get your boots on.',
          khanSmells('Khan comes back from the showers and stops in the doorway with the towel still on her head. She sniffs, once, and looks at your toothbrush mug the whole time she’s drying her hair, without a word. She simply hums, staring behind her suddenly as if a friend started talking to her. She murmurs, ‘I know.’, before continuing on with her day. Gossip with her spiritual friend, or whatever. It gets under your skin.'),
          mark('drink'),
        ] },
        { text: 'The bottle under the sink.', if: { all: [HAS_DRINK, OWN_FLAT] }, do: { m: { alcohol: 8, stress: -10, money: -1500 } }, then: [
          'It’s the four-liter jug of shōchū from the discount store, cheap clear liquor with a handle like milk. You drink it at the sink out of a teacup, while the kettle you never filled sits there cold.',
          khanSmells('Khan pads in behind you for the kettle and stops with her hand out. She breathes in through her nose with a slight pause in her step, then, she fills the kettle and stands with her back to you until it boils.'),
          mark('drink'),
        ] },
        { text: 'Get up and run until it stops.', do: RUN_FX, then: [
          { if: AT_TRACEN, then: ['You go out in yesterday’s clothes, no watch, no warm-up, and run laps of the outer track until your lungs are louder than your head.'],
            else: ['You go out in yesterday’s clothes, no watch, no warm-up, and run along the river until your lungs are louder than your head.'] },
          oneIn(3, ['Somewhere past the hour, something at the back of your thigh goes twang like a guitar string snapping, and you hop home on one leg.', { do: { injury: { name: 'Strained hamstring', turns: 2 } } }],
            ['You stop when your legs stop. Your head stays quiet for most of an hour.']),
          mark('run'),
        ] },
        { text: 'Count to sixty. Then get up.', req: RIDE_HOME, lockText: 'Sixty, then up, then what? …No.', do: RIDE_FX, then: [
          'You count to sixty with your eyes open. Then you do it again.',
          'Somewhere in the fourth sixty you put one foot on the floor, and then the other. You even wash your hair.',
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
      'You give up on sleep at a quarter to four, pull your jacket on over your pajamas, and go down to the track.',
      'The floodlights are off and the rail’s soaking wet. Out on the infield the sprinklers tick around, and at this hour, with nothing else awake, even your ears can stand them.',
      { prompt: 'The rail is cold under your hands.', choice: [
        { text: 'Run until something gives.', do: { m: { energy: -30, stress: -16 }, stats: { stamina: 4, speed: 2 } }, then: [
          '2,000 meters, then another 2,000, then another. You stop counting after the fifth.',
          oneIn(2, ['Somewhere on the far turn your left shin starts to burn. You keep going, because at least it’s something to listen to that isn’t you.', { do: { injury: { name: 'Shin splints', turns: 3 } } }],
            ['The sun comes up while you’re flat on your back on the wet grass with your heart banging away. Your head is completely empty. It’s the best you’ve felt all week.']),
          mark('run'),
        ] },
        { text: 'The can in your jacket pocket.', if: HAS_DRINK, do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'It’s a tall can of beer from the machine behind Dormitory B. You bought it last night for later, and you honestly don’t remember deciding to.',
          'You drink it sitting on the rail, warm and flat by now, while the lights come on one by one in the dorm windows across the track.',
          { if: PROGRAM, then: [{ random: [[
            'At six Hisame comes through the gate and stops 10 meters off. She looks at the can, then at you, and writes something on her clipboard.',
            'trainer: Throw that out. Warm-up in ten, kid.',
            { do: { suspicion: { trainer: 1 }, bond: { trainer: -2 } } },
          ], []] }] },
          mark('drink'),
        ] },
        { text: 'Go back to bed and stay there.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 8, standing: -1 } }, then: [
          'You climb the stairs again and get into bed in your running shoes and your wet jacket. That’s the day.',
          mark('bed'),
        ] },
        { text: 'Hold the rail and let it come.', req: RIDE_SOLO, lockText: 'Stand here and feel all of it? On purpose? No.', do: RIDE_FX, then: [
          'You stand there with both hands on the rail.',
          'It’s bad, and then it’s bad for longer than you thought anything could be, and then the first girls come jogging out for the six o’clock session and you’re still on your feet, holding the rail.',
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
      'You don’t remember putting your shoes on. You’re standing in front of the vending machine behind Dormitory B in your pajamas, the one with beer on the bottom row, and the coins are already warm in your hand.',
      { if: LOUD, then: ['It hums at fifty hertz, the same low note day and night.'] },
      { prompt: 'The beer button is lit.', choice: [
        { text: 'One can.', do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'You drink it on the back step. It takes about four minutes for your chest to loosen up.',
          FLORA_SEES,
          mark('drink'),
        ] },
        { text: 'Keep feeding it.', do: { m: { alcohol: 16, stress: -18, money: -1800, energy: -8, honor: -1 } }, then: [
          'Three. Four. You line the empties up on the step. Somewhere in the fourth you start crying, not about anything, it just leaks out of you, and you keep drinking right through it. They’re ugly sobs, and you have to wipe your tears and face before going back to the dormitories.',
          FLORA_SEES,
          khanSmells('You get back after midnight and sleep on the floor in your shoes. In the morning Khan steps over you to get to her shelf, stops halfway, and breathes in. You hear her kneel and pray over the milk bowl with your name in every line, and you keep your eyes shut until she’s gone.'),
          mark('drink'),
        ] },
        { text: 'Walk past it and keep walking.', do: { m: { energy: -20, stress: -10 } }, then: [
          'You walk out the gate in your pajamas and all the way around the outside of the Tracen fence, twice. It’s past two when you get back, with a blister on each heel.',
          mark('run'),
        ] },
        { text: 'Put the coins back in your pocket.', req: RIDE_HOME, lockText: 'Go back up and lie there wanting it? No.', do: RIDE_FX, then: [
          { if: { all: [KHAN_HOME, { bond: 'khan', gte: 60 }] }, then: [
            'You put them away, go back upstairs and sit on the end of Khan’s bed in the dark, because you can’t face your own. She wakes, squints at you, and pulls her feet in to make room.',
            'khan: (in a sleepy croak) Bad night? Sit, then. Sit as long as you need. I’ll pray you a nice dream.',
            'She’s asleep again inside a minute. You stay there with her feet against your hip until the wanting eases off.',
          ], else: [
            'You put the coins back in your pocket one at a time, and stand there with your hand over them until the wanting eases off.',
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
      { if: AT_TRACEN, then: ['It’s Sunday, and the racecourse twenty minutes down the road is full.'], else: ['Sunday, and the racecourse at Fuchū is full.'] },
      { if: LOUD, then: ['!! The fanfare starts, and seventy thousand people cheer over the top of it.', 'You’ve got both earplugs in, and the cheer still gets through and makes your head ache.'] },
      'You were going to spend the day with a pillow over your head. Instead you’re in line at window fourteen, one of the betting windows under the grandstand, with thirty thousand yen in an envelope.',
      'The clerk doesn’t ask how old you are.',
      'clerk: Next.',
      { prompt: 'The eleventh race goes off in nine minutes.', choice: [
        { text: 'All of it on number seven.', do: { m: { money: -30000, gambling: 10, stress: -12 } }, then: [
          'For two minutes and twenty-six seconds you don’t feel anything at all.',
          { random: [
            ['Seven is last at the top of the straight and wins by a neck. The window pays you out in ten-thousand-yen notes, and your hands don’t shake once while you count them.', { do: { m: { money: 75000, gambling: 4 } } }],
            ['Seven finishes eleventh. You fold the ticket up as small as it’ll go. You had plans for that money. You can’t remember what they were.'],
            ['Seven gets beaten by a nose. The photo goes up on the big board, and the board takes forever, and then it’s the other number, and thirty thousand yen is gone.'],
          ] },
          mark('bet'),
        ] },
        { text: 'A thousand yen, just to hold a ticket.', do: { m: { money: -1000, gambling: 4, stress: -6 } }, then: [
          'You hold the ticket all the way around, and for two and a half minutes it’s the only thing you think about.',
          { random: [['It comes in at four to one.', { do: { m: { money: 4000 } } }], ['It doesn’t come in.'], ['It doesn’t come in.']] },
          mark('bet'),
        ] },
        { text: 'The beer stand under the grandstand.', do: { m: { alcohol: 10, stress: -12, money: -1500 } }, then: [
          'Two plastic cups of draft beer by the trash cans, with the men who lost on the tenth race.',
          { if: { wins: 'graded', gte: 1 }, then: [{ random: [[
            'A man with a racing paper keeps glancing over. He looks at your cup, then folds the paper back to your picture, and you know somebody’s going to hear about this by tomorrow.',
            { do: { m: { standing: -2 } } },
          ], []] }] },
          mark('drink'),
        ] },
        { text: 'Step out of line.', req: RIDE_SOLO, lockText: 'Walk away with the envelope still full? …No.', do: RIDE_FX, then: [
          'You step out of line and stand against a pillar with the envelope in both hands, and let the eleventh go off without you.',
          'The roar goes up and comes back down, and the envelope’s still full. You don’t feel any better. You walk home holding onto it with both hands the whole way.',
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
      'The konbini on the corner, the convenience store that never shuts, is the only lit thing for two streets.',
      'You don’t need anything. You go in for the lights, and for the night clerk, who says irasshaimase, welcome in, so quietly it doesn’t hurt.',
      'You walk the aisles twice. The third time around you stop at the fridge with the cup sake, single servings of sake in a glass jar with a peel-off lid.',
      { prompt: 'The clerk is pretending not to watch you.', choice: [
        { text: 'Two cup sakes, and a rice ball so it looks like shopping.', do: { m: { alcohol: 9, stress: -10, money: -700 } }, then: [
          'He rings them up without once looking at your face. Maybe he’s being kind, maybe he’s just tired, and either way you could hug him for it.',
          'You drink the first one on the wall outside in four gulps and the second slower.',
          mark('drink'),
        ] },
        { text: 'Buy nothing. Go home to bed and stay there.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 10, standing: -1 } }, then: [
          'You sleep until three in the afternoon, wake up with drool dried on the pillow, and decide that counts as the day.',
          mark('bed'),
        ] },
        { text: 'Run home the long way. The very long way.', do: RUN_FX, then: [
          'Out past the cemetery and back through streets you’ve never seen, until you’re properly lost and the sky’s going pale over the rooftops.',
          oneIn(3, ['At the bottom of a dark street you come down on the edge of the curb, and your ankle rolls right over.', { do: { injury: { name: 'Turned ankle', turns: 2 } } }],
            ['You get home at five and fall asleep in your shoes.']),
          mark('run'),
        ] },
        { text: 'A rice ball. Just a rice ball.', req: RIDE_SOLO, lockText: 'Walk past the sake like it isn’t there? Can’t. No.', do: RIDE_FX, then: [
          'You buy a tuna mayo rice ball and eat it on the wall outside, slowly, all of it, with nothing to wash it down. It’s the first thing you’ve eaten since lunch yesterday.',
          'Then you walk home and go to bed, and you actually sleep.',
          mark('ride'),
        ] },
      ] },
    ],
  },
  {
    id: 'luft.depr.edge.pachinko', trigger: 'turn', group: 'depr', once: false, priority: 20, chance: 0.15, card: false,
    when: EDGE(60, IN_JAPAN),
    title: 'PACHINKO', sub: 'Fuchū-Honmachi',
    beats: [
      STAMP,
      'There’s a pachinko parlor across from Fuchū-Honmachi station, and you’ve crossed the street to stay away from its doors every day since you got here.',
      '~ Pachinko is pinball stood on its end. You feed little steel balls into a machine, and if they drop in the right holes it spits out more, which you swap for prizes, which a window around the back swaps for cash.',
      'Today you walk straight in.',
      { if: LOUD, then: [
        '!! The doors slide open, and the noise of the whole parlor hits your ears.',
        'Ten thousand steel balls rattling through three hundred machines, each one playing its own jingle, and a man on a microphone who never stops for breath. Your teeth hurt so bad you’d rather be back on the stairs in Bavaria.',
        'Then your head goes white, like TV static, and you can’t hear yourself think, and goddesses, that’s what you came for.',
      ], else: [
        'Three hundred machines and ten thousand steel balls, all going at once. There’s no room left in your head for anything else, and that’s what you came for.',
      ] },
      { prompt: 'There’s an empty stool by the window.', choice: [
        { text: 'Buy a tray. Then another one.', do: { m: { money: -8000, gambling: 10, stress: -14, fracture: 4 } }, then: [
          'You sit there for three hours and watch the balls fall.',
          { random: [
            ['Around four the machine lights up and pays out, steel balls pouring into your tray. The man next to you claps you on the back. You barely feel it.', { do: { m: { money: 14000 } } }],
            ['The trays go, and then the money goes. You walk out at dusk, and the whole street sounds muffled.'],
            ['The trays go, and then the money goes. You walk out at dusk, and the whole street sounds muffled.'],
          ] },
          mark('bet'),
        ] },
        { text: 'Back outside. The machine by the bike racks sells beer.', do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'You drink a can with your back against the parlor wall, which is still shaking a little from everything going on inside it.',
          mark('drink'),
        ] },
        { text: 'Turn around and walk back out.', req: RIDE_SOLO, lockText: 'Leave? It’s finally quiet in your head. No.', do: RIDE_FX, then: [
          'You make yourself walk out. The doors slide shut behind you, and the whole week comes back at once.',
          'You stand there while people step around you, until it’s only very bad. Then you walk home.',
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
      'Dormitory B has a back stairwell nobody uses after ten, four flights of concrete under a green exit sign. It’s ten to midnight, about the time it was on the east staircase, and you come down anyway.',
      'You count them on the way down, the way you count every staircase. Forty-eight. You count again to make sure. Forty-eight.',
      'Then you turn around and run back up as hard as you can.',
      { prompt: 'Your legs are already burning.', choice: [
        { text: 'Up and down until your legs quit.', do: { m: { energy: -30, stress: -16 }, stats: { strength: 3, stamina: 2 } }, then: [
          'Up, down, up. You lose count of the trips somewhere in the twenties, but every flight is still twelve steps, every time, and you count every one.',
          oneIn(2, [
            'Somewhere past the thirtieth trip down, your foot misses the edge of a step.',
            'For half a second you’re on the east staircase in Bavaria with a hand between your shoulder blades. Then you’re on the landing gripping the rail, with your ankle swelling up over your sock, and you’re crying, the ugly kind with your mouth open, for ten whole minutes.',
            { do: { injury: { name: 'Turned ankle', turns: 2 }, m: { fracture: 3 } } },
          ], ['At one in the morning your legs fold on the bottom step, and you sit there soaked through, panting like a dog under the exit sign.']),
          mark('run'),
        ] },
        { text: 'Sit down on the landing and don’t get up.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 6, standing: -2 } }, then: [
          'You’re still there at seven when the cleaner comes in. She mops around you, does the next flight, comes back and mops around you again, and neither of you says good morning.',
          'You go up to bed at noon and stay in it.',
          mark('bed'),
        ] },
        { text: 'Sit down and breathe, the way Dr. Ono showed you.', req: RIDE_HOME, lockText: 'Breathing exercises. Like that ever fixed anything. No.', do: RIDE_FX, then: [
          'You sit with your head between your knees and do the breathing Dr. Ono, the ear doctor, taught you for the gate. In for four, hold for four, out for eight.',
          'It takes forty minutes. You walk back up slowly, one step at a time, and you don’t count them, not one.',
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
      'The Tama River runs along the bottom of Fuchū, wide and brown and slow, and the wind off it covers most of the noise, even the trains rattling over the bridge.',
      'You came down to train. You’ve been sitting on the concrete steps for an hour with your laces undone.',
      { prompt: 'The light’s already going.', choice: [
        { text: 'Run to Futako-Tamagawa and back.', do: { m: { energy: -35, stress: -18 }, stats: { stamina: 5 } }, then: [
          'It’s 17 kilometers there and 17 back. You know that before you start, and you start anyway.',
          oneIn(3, ['By the turn your knee is clicking on every stride. You walk the last 8 kilometers.', { do: { injury: { name: 'Sore knee', turns: 2 } } }],
            ['You get back in the dark with salt dried white on your face and nothing at all left to think with.']),
          mark('run'),
        ] },
        { text: 'A can from the machine by the baseball fields.', do: { m: { alcohol: 8, stress: -10, money: -600 } }, then: [
          'It’s grapefruit chūhai, cheap liquor cut with soda so it tastes like juice, and you drink it on the steps while a boys’ team does fielding drills, very badly and very seriously.',
          mark('drink'),
        ] },
        { text: 'Stay on the steps.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 6, standing: -1 } }, then: [
          'You’re still there when the floodlights come on over the baseball fields, and still there when they go off.',
          mark('bed'),
        ] },
        { text: 'Tie your laces.', req: RIDE_SOLO, lockText: 'Train? Like this? Look at you. No.', do: RIDE_FX, then: [
          'You tie your left shoe. It takes a while. Then the right one.',
          'You jog half your session, very slowly, and you don’t stop, and you decide that counts.',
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
        { if: LOUD, then: ['Mrs. Kanda’s noodle shop downstairs shut at two, but its extractor fan is still going, and you can hear every blade of it chopping into the bones behind your ears.'],
          else: ['Mrs. Kanda’s noodle shop downstairs shut at two. The flat still smells of pork broth, the way your clothes always do now.'] },
      ], else: [
        { if: LOUD, then: ['The coin laundry downstairs never closes. Somebody’s left a dryer going with what sounds like sneakers in it, and it thumps under your floorboards every two seconds, and every thump lands in your jaw.'],
          else: ['The coin laundry downstairs is still lit. Somebody’s left a dryer going, and the floor is faintly warm.'] },
      ] },
      'You haven’t slept. You’ve been lying on the floor since eleven in a T-shirt you’ve worn for three days, looking at a water stain on the ceiling shaped a bit like Bavaria if you squint. You’ve been squinting for hours.',
      { prompt: 'Three in the morning.', choice: [
        { text: 'The bottle in the fridge.', if: HAS_DRINK, do: { m: { alcohol: 10, stress: -12, money: -1500 } }, then: [
          'It’s shōchū, the cheap clear stuff, basically Japanese vodka. You drink it lying on the floor, straight from the neck, and don’t wipe what spills down your chin.',
          khanSmells('In the morning Khan kisses the top of your head on her way to the kettle and stops halfway through, with her nose in your hair, breathing in. Then she makes the tea without singing, and you know she smelled it.'),
          mark('drink'),
        ] },
        { text: 'The mahjong parlor by the station is open until five.', do: { m: { money: -12000, gambling: 10, stress: -12 } }, then: [
          'Three old men and a table that clacks every time anyone moves. Mahjong is a tile game, like rummy with a hundred extra rules. They stop taking you seriously after one hand.',
          { random: [
            ['You win the last hand of the night on a tile you didn’t know was a tile.', { do: { m: { money: 20000 } } }],
            ['You lose steadily and politely until five.'],
            ['You lose steadily and politely until five.'],
          ] },
          mark('bet'),
        ] },
        { text: 'Stay on the floor.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -10, energy: 8, standing: -1 } }, then: [
          'The stain goes from gray to yellow to gray again. You’re still watching it at dusk.',
          mark('bed'),
        ] },
        { text: 'Get up off the floor.', req: RIDE_HOME, lockText: 'Get up and do what? Nothing. No.', do: RIDE_FX, then: [
          { if: { all: [KHAN_HOME, { bond: 'khan', gte: 60 }] }, then: [
            'Khan finds you there when she gets up for water. She doesn’t ask. She lies down on the floor next to you with her head by yours and squints up at the stain.',
            'khan: (low, for her) That’s not Bavaria, cutie. That’s a goat. There’s his horns, and his little beard, and that bit’s him eating your Bavaria. He’s a good goat. He’s on my side, and if he ever isn’t, he goes in the pot.',
            'player: …It’s Bavaria, dude.',
            'It’s a goat, a bit. The two of you stay there on the floor arguing about it until you’re both cold enough to go to bed.',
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
      'The bells go at half past four, two of them, and two hundred pairs of steel-soled boots hit the stone floors of the Institute, the house’s own racing school.',
      { if: LOUD, then: ['!! Both bells ring right over your bed.'] },
      'You used to be awake by ten past, waiting for the first note. This morning you lie under the eiderdown with your hair in a greasy knot and listen to the whole house go to work without you.',
      { prompt: 'The corridor empties.', choice: [
        { text: 'Stay under the eiderdown.', if: NO_RACE_TODAY, do: { lose: 'day', m: { stress: -12, energy: 10, standing: -3, honor: -2 } }, then: [
          'By breakfast your name is chalked on the absence board outside the refectory, where every squire walking past can read it, and they all do.',
          { if: { met: 'konig' }, then: ['At noon somebody rubs it out. A minute before, you heard König’s boots go down the stairs, and you’d know that stride anywhere. The head of the whole house came down to wipe your name off a blackboard, and you don’t know what to do with that.'] },
          mark('bed'),
        ] },
        { text: 'Down to the yard. Run until you can’t feel your feet.', do: RUN_FX, then: [
          { if: { month: [11, 12, 1, 2, 3] }, then: ['There’s frost on the rail, like there always was.'], else: ['The rail is wet with dew, and the yard still smells of yesterday’s rain.'] },
          'You run the yard in the dark until your own breath is the only thing you can hear.',
          oneIn(3, ['On the far corner your feet go out from under you on the wet stone.', { do: { injury: { name: 'Bruised hip', turns: 2 } } }],
            ['When the squires come out for first lesson you’re bent double by the gate, soaked through, and every one of them stares.']),
          mark('run'),
        ] },
        { text: 'The bottle behind the wardrobe.', if: HAS_DRINK, do: { m: { alcohol: 9, stress: -11, money: -800 } }, then: [
          'Obstler, clear fruit schnapps from Frau Pichler’s kiosk in the village, the cheap kind that tastes of pears and burns all the way down. You drink it from the bottle with the window open over the courtyard so the room won’t smell.',
          { if: { met: 'konig' }, then: [{ random: [[
            'At noon König passes you on the stairs and stops one step below, which makes you the same height. She breathes in, looks up toward your room, where you left the window open, then back at you. You can see her working it out, and you go on up the stairs before she’s done.',
            { do: { suspicion: { konig: 1 } } },
          ], [], []] }] },
          mark('drink'),
        ] },
        { text: 'Get up. Late, but up.', req: RIDE_HOME, lockText: 'Up like a good little squire? For who? No.', do: RIDE_FX, then: [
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
      'You walked down the hill to the village for stamps. The kiosk by the station is pulling its shutter halfway down, and you duck under it before you’ve even thought about why.',
      'Frau Pichler has known you since you were small enough to get lifted up onto her counter for a sweet. She looks at your Institute coat, then at your face, which you haven’t washed since yesterday, and waits.',
      'Behind her the little single-shot bottles of schnapps stand in rows, and under the glass counter there’s a fan of scratch cards.',
      { prompt: 'She has her hand on the shutter.', choice: [
        { text: 'Four of the little bottles, for the walk.', do: { m: { alcohol: 9, stress: -11, money: -800 } }, then: [
          'She puts them in a paper bag and counts your change into your palm with her mouth gone thin, and you know she’s thinking about the little girl on the counter, and so are you.',
          'You drink two before the first bend and the other two at the top, looking down at the station lights.',
          { if: { met: 'konig' }, then: [{ random: [[
            'Somebody in the village tells somebody at the Institute. At supper König looks at you down the whole length of the table, once, for longer than she needs to, and you look at your soup until she stops.',
            { do: { suspicion: { konig: 1 } } },
          ], [], []] }] },
          mark('drink'),
        ] },
        { text: 'Scratch cards. A row of them.', do: { m: { money: -6000, gambling: 8, stress: -10 } }, then: [
          'You scratch them on the counter with a ten-cent coin while she sweeps around your feet.',
          { random: [
            ['The seventh one comes up three little pink pigs in a row, the lucky ones. Frau Pichler counts it out to you from the till, slowly.', { do: { m: { money: 15000 } } }],
            ['Every one of them is nothing. You leave the gray curls of foil on the counter, and she sweeps those up too.'],
          ] },
          mark('bet'),
        ] },
        { text: 'Run back up the hill. Don’t stop at the bend.', do: RUN_FX, then: [
          'You run it in your coat in the dark, 3 kilometers of switchbacks, with the stamps in your fist.',
          oneIn(3, ['On the last bend your foot goes down a rut you’ve known about since you were eight.', { do: { injury: { name: 'Turned ankle', turns: 2 } } }],
            ['At the gate you’re sick into the hedge, and then you feel much better.']),
          mark('run'),
        ] },
        { text: 'Just the stamps.', req: RIDE_HOME, lockText: 'Just stamps, with all those bottles right there? No.', do: RIDE_FX, then: [
          'You buy the stamps. She gives you a sweet from the jar with your change, a raspberry one, same as when you were small, and you’re out under the shutter before you start crying in front of her.',
          'You walk back up the hill with it in your cheek. It’s the first time in weeks anybody’s been nice to you without wanting something back.',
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
      'The Wettbüro, the betting shop by the village station, sits between the kiosk and a bakery that shut years ago. There’s English racing on all three televisions, and a man behind the glass who never looks up.',
      'Nobody from the Institute would set one steel sole in here, and that’s most of what you like about it.',
      { prompt: 'Newmarket, the 3:40.', choice: [
        { text: 'Everything in your wallet on number four.', do: { m: { money: -25000, gambling: 10, stress: -12 } }, then: [
          { random: [
            ['Four gets up on the line. The man behind the glass counts out your winnings and looks up, once, at your face.', { do: { m: { money: 60000, gambling: 4 } } }],
            ['Four fades into fifth. You stay for the 4:15 anyway, with nothing on it.'],
            ['Four is never in it. You leave the slip on the counter.'],
          ] },
          mark('bet'),
        ] },
        { text: 'A Weißbier from the kiosk next door. Then another.', do: { m: { alcohol: 10, stress: -12, money: -900 } }, then: [
          'Weißbier is cloudy Bavarian wheat beer. You drink yours on the bench outside the dead bakery, where the bus stops twice an hour and nobody gets off.',
          mark('drink'),
        ] },
        { text: 'Walk back the long way, over the hill.', do: RUN_FX, then: [
          '9 kilometers in the wrong shoes. By the top of the hill your heels are bleeding into your socks, and you’re glad of it, because it’s something to think about.',
          mark('run'),
        ] },
        { text: 'Watch it with nothing on it.', req: RIDE_SOLO, lockText: 'Watch it with a full wallet and not bet? No.', do: RIDE_FX, then: [
          'You stand at the back with your hands in your pockets and your wallet still full.',
          'Four wins, of course. You call it a bastard under your breath most of the way up the hill, in German and then in Japanese.',
          mark('ride'),
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ LIFTS ═════════════════════════

const LIFT_CARD = (sub) => ({ card: 'THE GRAY LIFTS', sub });

const LIFTS = [
  {
    id: 'luft.depr.lift.khan', trigger: 'turn', group: 'depr', priority: 140,
    when: { all: [DEPR, { rstage: 'khan', gte: 3 }] },
    title: 'LIGHTER', sub: 'Five in the morning',
    beats: [
      { if: KHAN_HOME, then: [
        { if: LOUD, then: ['Khan is kneeling at the shelf in the dark, humming the dawn prayer into her cupped hands instead of drumming it, so it won’t wake you. It always wakes you, and she knows, and she does it for you every morning anyway.'],
          else: ['The floorboards creak as Khan gets up to pray, and you wake.'] },
      ], else: [
        'You wake at five with your keitai, the flip phone everyone here carries, open on the pillow at last night’s mail from Khan: “Goodnight, my gloomy one. I will pray for you until I fall asleep. I have not eaten since Tuesday, so they will listen. You will sleep! Do not argue.”',
      ] },
      'You lie there and wait for the heaviness to come down on you, the way it does the second you remember who you are. It’s come every morning since the stairs, in Ibaraki, in Room 214.',
      'It doesn’t come.',
      'It’s still there when you go looking, just further off. You could go find it. You don’t want to.',
      'You lift your arm to see. It weighs what an arm weighs.',
      { if: KHAN_HOME, then: [
        'A laugh gets out of you, once, into your sleeve.',
        'khan: (without turning around) Did you just laugh? You did! At five in the morning! You sulky little miracle. Oh, goddesses, did you hear that? She laughed! I’m telling all three of you, and the Second one twice, because she never believes a word I say about this girl.',
        'player: Don’t you dare.',
        'She’s already telling them, hands up. Then she climbs into your bed and gets right in your face.',
        'khan: Is it gone? The heavy thing. Tell me the truth. If it isn’t, I’ll keep cutting for it at the shelf until it is. I have plenty of hand left.',
        'player: Dude.',
        'khan: Is it gone?',
        'player: I don’t know. I think so. Get off, you’re on my hair.',
      ], else: [
        'A laugh gets out of you, once, into the pillow. Then you read her mail again.',
      ] },
      { do: { traits: { remove: ['depressed'] }, flags: { deprLifted: 'khan' } } },
      LIFT_CARD('Depressed is gone. Stress lands normally again.'),
    ],
  },
  {
    id: 'luft.depr.lift.adapt', trigger: 'turn', group: 'depr', priority: 139,
    when: { all: [DEPR, { meter: 'adaptation', gt: 90 }] },
    title: 'NORMAL VOLUME', sub: 'Morning',
    beats: [
      { if: BAVARIA, then: [
        'The bells go at half past four, both of them, and then the boots. You’re halfway into your socks before you notice you didn’t brace for any of it, for the first time since the stairs.',
      ], else: [{ if: AT_TRACEN, then: [
        'On the way to the track you cut through the quad, where the brass band is practicing. You’ve gone the long way around that quad since the intake ceremony and that goddess-damned tuba.',
        'The tuba is flat. Really flat. You stop in the middle of the quad and listen to it go wrong, with your hands at your sides and nothing hurting, and you start laughing, right there in front of the whole band.',
      ], else: [
        'The busker outside Fuchū station is murdering the same song on his trumpet as always.',
        'You stop and listen to the whole thing with your hands in your pockets, every sour note, and none of it hurts. You drop a hundred yen in his case.',
      ] }] },
      'Dr. Ono said your brain had turned the gain up and forgotten to turn it back down. All those months of drills and earplugs, and at some point it finally did, and you never noticed.',
      'With the noise down there’s room in your head. You can hear yourself think, and what you think, standing there, is that you’re hungry.',
      'You go and get breakfast, and you eat all of it, and you can’t remember the last time you finished a plate without somebody watching you do it.',
      { do: { traits: { remove: ['depressed'] }, flags: { deprLifted: 'adapt' } } },
      LIFT_CARD('Depressed is gone. Stress lands normally again.'),
    ],
  },
  {
    // A pool event, not a race_after trigger: only one race_after event plays, and story.js's
    // CHECK (her reaction, the beatKonig count) has to keep playing. This plays straight after it.
    id: 'luft.depr.lift.konig', pool: 'race:after', once: true, priority: 20,
    when: { all: [DEPR, { lastRace: { with: 'konig', beat: 'konig', recent: 0 } }] },
    title: 'THE WALK BACK', sub: 'After the race',
    beats: [
      'You’re halfway down the tunnel under the stands before you notice.',
      'Your legs are shaking and the crowd’s still going above you, loud enough that the concrete hums. Under all that, for the first time since Ibaraki, you don’t feel heavy.',
      'Zugzwang König, your sister, a head taller than anybody else in the field, crossed the line behind you. Behind you.',
      'You wait for the voice to say luck, or say she let you. It doesn’t say anything.',
      'player: I beat her. Holy shit. I beat her.',
      'You want to sleep for a week. Then you want to do it all again.',
      { do: { traits: { remove: ['depressed'] }, flags: { deprLifted: 'konig' } } },
      LIFT_CARD('Depressed is gone. Stress lands normally again.'),
    ],
  },
  {
    id: 'luft.depr.lift.numb', trigger: 'turn', group: 'depr', priority: 190,
    when: { all: [{ trait: 'silence' }, DEPR] },
    title: 'NOTHING', sub: 'The week after',
    beats: [
      'It’s been a week since you turned Khan’s tape player up to thirty and the world went quiet for good.',
      'The gray is gone too.',
      'You wait for something else to come instead, the fear or the stairs or anything. Nothing does.',
      { if: PROGRAM, then: [
        'You eat breakfast and you train. In class the clock over the blackboard ticks without a sound, and you watch the second hand go around and feel about it exactly what you feel about everything now, which is nothing.',
      ], else: [
        'You eat breakfast and you train. You feel about both exactly what you feel about everything now, which is nothing.',
      ] },
      'You keep pressing on it the way you’d press a bruise. It doesn’t hurt anywhere.',
      '--',
      { if: IN_JAPAN, then: [
        'On Thursday you cross Kōshū Kaidō, the big road through Fuchū, without looking. A delivery truck stops so hard it leaves rubber on the road. You see the driver’s mouth going behind the windshield, and you don’t hear a thing.',
      ], else: [
        'On Thursday you cross the village road without looking. A tractor stops so hard its trailer slews across both lanes. You see the farmer’s mouth going in the cab, and you don’t hear a thing.',
      ] },
      'You keep walking. Your heart doesn’t even speed up.',
      { if: KHAN_NEAR, then: [
        'Khan was a step behind you. When you look around she’s frozen on the curb with both hands over her mouth.',
        'She catches up, grabs your sleeve and turns you to face her, so you can read her lips.',
        'khan: (slowly, shaping every word big so you can read it) You didn’t look.',
        'player: No.',
        'You smile at her, because her face is honestly very funny right now, all scrunched up and white, and somewhere far off you know it shouldn’t be.',
        'She lets go of your sleeve fast.',
        'khan: Don’t. Eureka, don’t smile at me like that.',
        'khan: That truck nearly put you all over the road! And you’re smiling at me like I told a joke. If he’d hit you, I’d have dragged him out of his cab and broken his hands, and bled him on the curb for the goddesses, and I’d have meant every drop! Say you were scared. Lie to me if you have to, you awful little ghost. Just say it.',
        'player: Slower, dude. You went too fast. I got “truck” and “goddesses.”',
        { if: KHAN_HOME, then: ['That night she doesn’t pray, not one word, and she has never once skipped. She sits up in bed with the lamp on and watches you sleep, all night, and you sleep fine.'] },
      ], else: [
        'Nobody you know saw it. You find you don’t mind that either.',
      ] },
      { do: (ctx) => ({ traits: { remove: ['depressed'], add: ['numb'] }, flags: { deprLifted: 'numb', numbAt: ctx.game.state.absTurn } }) },
      { card: 'NUMB', sub: 'Stress lands half as hard. Self-worth stops rising, and bonds grow half as fast.' },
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
      'You take the Keiō line, the train from Fuchū into the city, all the way to Shinjuku. It’s the loudest place in Tokyo, and you can’t hear a single bit of it.',
      'Kabukichō is the part of Shinjuku that’s open all night: hostess bars and love hotels under the neon, and a tout on every corner, a man in a suit paid to grab people off the street and talk them through a door. A salaryman is asleep in a doorway with his tie flung over his shoulder.',
      'A man in a white suit steps into your way and starts talking. His mouth is very busy. You don’t bother reading it.',
      'You walk through him, and he grabs your arm.',
      'player: Let go.',
      { prompt: 'His hand is on your arm.', choice: [
        { text: 'Hit him.', do: { m: { stress: -10, energy: -10 } }, then: [
          { random: [
            ['He goes down on the wet sidewalk, more surprised than hurt. Heads turn all the way along the street with their mouths open, and since you can’t hear what anybody’s shouting, you don’t see why you should stop.', { do: { m: { standing: -3, honor: -2 }, stats: { strength: 3 } } }],
            ['He has friends. You don’t remember much after the second one, except the sidewalk, very close to your face, and not minding it at all.', { do: { injury: { name: 'Cracked ribs', turns: 3 }, m: { standing: -2, honor: -2 } } }],
          ] },
          { if: KHAN_HOME, then: [
            'You get back at two. Khan is up with the lamp on. She takes your hand and turns it over under the light to look at your knuckles.',
            'khan: (low, and slow enough to read) Whose blood is that? Is any of it yours? If any of it’s yours, give me his name, and I’ll go and take the rest of his out of him for the shelf. No. Don’t tell me. Sink. Wash it off. Then bed, and I’m sitting up, and we are not discussing it tonight, you frightening little thing.',
            { do: { bond: { khan: -2 }, castStress: { khan: 10 } } },
          ] },
        ] },
        { text: 'Smile at him until he lets go.', do: { m: { stress: -6 }, stats: { charisma: 2 } }, then: [
          'He lets go. Whatever he sees in your face, he doesn’t want any of it.',
        ] },
        { text: 'Pick him up by his lapels.', req: { stat: 'strength', gte: 450 }, hide: true, do: { m: { stress: -10, standing: -2 }, stats: { strength: 2 } }, then: [
          'He’s lighter than he looks. You hold him up with his shoes dangling and his mouth still going, then put him down very gently in the doorway next to the salaryman.',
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
        'The Gasthaus, the inn down in the village, keeps a corner table behind the coat rack. The landlord takes one look at your face and brings you the whole bottle of plum schnapps.',
      ], else: [
        'At the bar with no name, six stools near Fuchū station and no sign over the door, the bartender sees you come in and reaches for the remote to turn the television down, the way he always does for you.',
        'You tell him not to bother, you can’t hear it either way. He looks at you for a second, then turns it back up for the others.',
      ] },
      'You drink one after another, fast, without tasting any of it.',
      { prompt: 'Somewhere around the sixth, the room starts to tilt.', choice: [
        { text: 'Keep going until they cut you off.', do: { m: { alcohol: 20, stress: -12, energy: -15, money: -9000 } }, then: [
          { random: [
            ['You wake up on a bench at the station with your shoes on the wrong feet. A schoolgirl is taking your picture with her keitai, her flip phone, and her friend is laughing so hard she’s bent double.', { do: { m: { standing: -3 } } }],
            ['You don’t remember leaving. You remember stairs, a lot of them, and that you didn’t count them, and you’ve counted every staircase since the Institute.', { do: { m: { energy: -5 } } }],
          ] },
        ] },
        { text: 'Stop when the bottle’s empty.', do: { m: { alcohol: 12, stress: -8, money: -5000 } }, then: [
          'It’s empty by one. You walk home in a perfectly straight line, very carefully.',
        ] },
        { text: 'Buy the whole bar a round. Then another.', req: { money: { gte: 30000 } }, hide: true, do: { m: { alcohol: 16, stress: -10, money: -30000, standing: -2 } }, then: [
          'Five strangers toast you. One of them cries on your shoulder about his wife, and you pat his back the whole time and don’t feel a thing about it.',
        ] },
      ] },
      { if: KHAN_HOME, then: [
        'Khan smells it on you from across the room before you’ve got the door shut.',
        { do: { suspicion: { khan: 2 } } },
      ] },
      { if: { all: [BAVARIA, { met: 'konig' }] }, then: [{ random: [[
        'By breakfast the whole Institute knows where the Duchess spent the night. König doesn’t look at you once, in front of two hundred squires, and every one of them knows that means the Head of Estate is ashamed of you.',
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
      'You go up to the roof of Dormitory B. The padlock on the door has been broken since before you came.',
      'A parapet runs around the edge of the roof, knee-high and a hand wide. You step up onto it.',
      'Below, there’s the parking lot, and the glass roof of the greenhouse shining under the lamps.',
      'You walk it heel to toe, the long way around, the way you used to walk the beam at the Institute when you were nine, with the wind pushing at you and you leaning into it.',
      'You look down at the drop, and you don’t feel anything about it at all.',
      { prompt: 'One lap done.', choice: [
        { text: 'Go around again. Faster.', do: { m: { stress: -10, energy: -6 } }, then: [
          { random: [
            ['On the north corner your heel goes off the edge. You come down on the roof side, on your hip, and lie on the gravel looking up at the sky.', 'You laugh. You can’t tell what it sounds like.', { do: { injury: { name: 'Bruised hip', turns: 2 } } }],
            ['You do a third lap with your hands in your pockets, and a fourth, and then you get bored.'],
          ] },
        ] },
        { text: 'Sit on the parapet and wait for morning.', do: { m: { stress: -8, energy: -4 } }, then: [
          'You sit there knocking your heels against the brick with your legs over the drop. A cat crosses the parking lot. The lamps go off one at a time, and somewhere around five you get bored and go in.',
        ] },
      ] },
      { if: KHAN_HOME, then: [{ random: [[
        'Through the soles of your feet you feel the roof door bang open.',
        'Khan, barefoot, in her nightdress. She prays up here every night, so of course it was the first place she looked. Her mouth is going fast, but she’s too far off, and it’s too dark to read.',
        'She sees you squinting and stops, comes as far as the lamp over the door and no farther, sits down on the gravel under it where you can see her face, and holds her hand out, palm up.',
        'khan: (slowly, giving every word its own shape) I’m not coming any closer. If I come closer, I’ll grab you, and if I grab you, we both go over. So I’m sitting here. I’ll sit here all night and pray till my knees bleed into this gravel, my stubborn little gargoyle. Come and get my hand. Please.',
        'player: You’re gonna freeze, dude.',
        'You get down eventually. She doesn’t let go of your hand all the way down four flights of stairs, and on every landing she squeezes it so hard your fingers go white.',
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
      'Man O’ War finds you on the back straight of the outer track, with five of her friends and a bottle of something blue.',
      'manowar: (holding a flashlight under her chin so you can read her mouth) Bavaria! Everybody’s saying you went deaf and now you don’t care about anything. Like, literally anything. Is that true? Because holy shit, that is so metal. That’s the most metal thing that’s ever happened at this boring school, in the whole history of the institution!',
      'She forgets to go slow about halfway through, and you lose the end of it.',
      'player: What?',
      'manowar: (slow again, enormous) LITERALLY. ANYTHING.',
      'player: Yeah. Literally anything.',
      'manowar: Oh my goddesses. Okay. Prove it.',
      'She swings the flashlight up at the floodlight tower over the back straight, 40 meters of steel with a maintenance ladder up one side and a red warning sign at the bottom.',
      { prompt: 'Six girls are watching you.', choice: [
        { text: 'Climb it.', check: { stat: 'strength', dc: 380 },
          pass: [
            'You’re at the top before they’ve finished laughing. You sit on the lamp housing with your legs dangling and wave down at them.',
            'manowar: (you can read this one from 40 meters) LEGEND!',
            { do: { bond: { manowar: 8 }, add: { mowNews: 1 }, m: { stress: -10, standing: -2 } } },
          ],
          fail: [
            'Two-thirds of the way up, a rung is wet. Your hand comes off it, and you hang there by the other one for a while, 30 meters up, thinking about nothing in particular.',
            'You climb down with your wrist already swelling. Under the flashlight Man O’ War’s face has gone white.',
            { do: { injury: { name: 'Sprained wrist', turns: 3 }, bond: { manowar: 4 }, add: { mowNews: 1 }, m: { stress: -6, standing: -2 } } },
          ] },
        { text: 'Climb it with her bottle in your teeth.', req: { flag: 'numbTrouble', gte: 3 }, hide: true, check: { stat: 'strength', dc: 430 },
          pass: [
            'At the top you take the bottle out of your teeth and drink it, all of it, with your legs over the edge. It’s sweet and strong, and it burns.',
            'Down on the grass nobody’s laughing anymore, not even Man O’ War.',
            { do: { bond: { manowar: 10 }, add: { mowNews: 1 }, m: { alcohol: 6, stress: -12, standing: -3 } } },
          ],
          fail: [
            'The bottle goes first. You nearly follow it, catch the ladder with your elbow, and climb down one-handed into the broken glass at the bottom.',
            { do: { injury: { name: 'Cut hand', turns: 2 }, bond: { manowar: 5 }, add: { mowNews: 1 }, m: { stress: -8, standing: -3 } } },
          ] },
        { text: '“You climb it.”', do: { rivalry: { manowar: 5 }, m: { stress: -4 } }, then: [
          'manowar: ...What?',
          'For a second all her friends look at her. Then she shoves the bottle at one of them and goes up the ladder.',
          'She gets halfway and comes down a lot faster. Her hands are shaking so hard she can’t get the cap back on the bottle, and you just watch them shake.',
          'manowar: Boring! That was so fucking boring. Who even wants to go up there? Nobody. Literally nobody, Bavaria.',
          { do: { bond: { manowar: 3 } } },
        ] },
      ] },
      { if: PROGRAM, then: [{ random: [[
        'By Monday Hisame has heard. She doesn’t mention it once all session. She just watches you the entire time, because she’s honestly scared you’ll get yourself killed.',
        { do: { bond: { trainer: -2 }, m: { standing: -1 } } },
      ], []] }] },
      TROUBLE('dare'),
    ],
  },
  {
    id: 'luft.numb.trouble.bike', pool: 'evening:trouble', once: false, cooldown: 10, card: false,
    when: { all: [NUMB, IN_JAPAN] },
    title: 'SOMEBODY’S BICYCLE', sub: 'Fuchū station',
    beats: [
      'There are four hundred bicycles parked outside Fuchū station, and about half of them aren’t locked, even with the koban, the little police box, right across the road.',
      'You take a pink one with a basket and a bell. You ring the bell all the way down Kōshū Kaidō, the old highway through the middle of town, and never hear it once.',
      { prompt: 'The hill down to the river is right there.', choice: [
        { text: 'No hands, all the way down.', do: { m: { stress: -10, energy: -6 } }, then: [
          { random: [
            ['At the bottom the front wheel catches a drain cover and throws you over the handlebars, and you skid down the asphalt on your forearms and the side of your face.', { do: { injury: { name: 'Road rash', turns: 2 } } }],
            ['You hit the bottom doing fifty kilometers an hour with your arms out, and roll to a stop by the river with the front wheel still spinning.'],
          ] },
        ] },
        { text: 'Ride it straight past the koban.', do: { m: { stress: -8 } }, then: [
          { random: [
            [
              'The officer is out of his box and waving before you’re past. You can’t hear his whistle. You can see his cheeks puff out around it, though.',
              { if: PROGRAM, then: [
                'He walks you back to the koban and talks at you for a while before he works out you’re deaf, then writes his questions out in his notebook, very slowly, and that takes till one in the morning, when Hisame turns up in her tracksuit to collect you.',
                'trainer: (one word, easy to read) Car.',
                'She doesn’t say another word the whole taxi ride, not even to the driver, and with Hisame that means she’s too angry to trust her mouth.',
                { do: { m: { standing: -5, honor: -2 }, bond: { trainer: -3 } } },
              ], else: [
                'He writes in his notebook for a long time. Two days later it’s a paragraph in a sports paper, under the race results: a racer, a stolen bicycle, a koban, and your name.',
                { do: { m: { standing: -5, honor: -2 } } },
              ] },
            ],
            ['He looks up from his paperwork a second too late.'],
          ] },
        ] },
        { text: 'Ride it into the river.', do: { m: { stress: -10, energy: -8 } }, then: [
          'You ride it down the concrete steps of the bank and straight into the shallows of the Tama.',
          'You stand there up to your knees in the river in the dark, holding somebody’s pink bicycle. The water’s so cold you can feel it in your back teeth.',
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
      'You go down to the Tama at night. Along this stretch of the river the railway runs on top of the embankment for half a kilometer before the bridge, behind a chain-link fence, with the footpath right beside it.',
      'You used to run here with your hands over your ears whenever a train came. Now you can’t hear them at all. You feel them, though, through your soles, a long way off.',
      'One is coming now.',
      { prompt: 'The fence has started to shiver.', choice: [
        { text: 'Race it to the bridge.', check: { stat: 'speed', dc: 420 },
          pass: [
            'For 200 meters you’re level with the driver’s window. He’s up out of his seat with his mouth hanging open.',
            'You beat him to the bridge by a length. Then the train is past you, and the wind off the back of it nearly knocks you flat.',
            { do: { stats: { speed: 6 }, m: { stress: -12, energy: -15 } } },
          ],
          fail: [
            'It pulls away from you at the halfway mark, one car at a time, a row of lit windows full of people not looking at you.',
            'You run until you can’t, then stand on the path with your hands on your knees.',
            { do: { stats: { speed: 3 }, m: { stress: -8, energy: -20 } } },
          ] },
        { text: 'Stand at the fence and let it go by.', do: { m: { stress: -10 } }, then: [
          'It goes by an arm’s length away. The fence shakes, your teeth shake, and you feel it in your chest like a second heart going much too fast, and for those few seconds you very nearly feel something.',
          'The next one’s due in eight minutes. You hook your fingers through the wire and wait for that one too.',
        ] },
      ] },
      { random: [[
        { if: PROGRAM, then: [
          'The driver reports it: a girl in a Tracen jacket on the embankment at night, much too close to his train. By Wednesday it’s reached the Director, and a page off her memo pad comes under your door in big friendly handwriting.',
          'director: (on the memo) Ms. Germany! A train driver called me. A TRAIN DRIVER, dearie! Please don’t race the trains. It’s terribly irresponsive of you, and the poor man had to go and sit down afterwards. Come and see me on Thursday!',
          { do: { m: { standing: -3 } } },
        ], else: [
          'The driver reports it. The next night a railway policeman walks the embankment with a flashlight, looking for a girl who isn’t there.',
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
      'A man at the bar with no name, the six-stool place by Fuchū station, tells you about a card game for real money in Kabukichō, Shinjuku’s all-night district. It’s in a room above a pachinko parlor.',
      'Pachinko is pinball stood on its end, a whole hall of machines full of little steel balls, and it’s one of the loudest places there is. You can’t hear any of it. You feel it in the stair rail all the way up.',
      'Five men around a green table in smoke you can taste, and a sixth by the door who isn’t playing. They look at your Tracen jacket, then at each other. The one by the door says something you can’t read.',
      'player: I can’t hear you. Write it down or deal.',
      'He writes ¥10,000 on a cigarette packet with a ballpoint and holds it up. That’s the buy-in.',
      { prompt: 'They deal you in.', choice: [
        { text: 'Play until the money’s gone.', do: { m: { gambling: 12, stress: -10, energy: -10 } }, then: [
          { random: [
            ['It goes the other way. By four you’ve got a stack of notes you didn’t bring, and five men who’ve stopped smiling.', { do: { m: { money: 60000 } } }],
            ['It goes, all of it, and then forty thousand more on a slip of paper with your name on it, written out by the man at the door.', { do: { m: { money: -60000 } } }],
            ['By three your wallet’s empty, and you keep playing anyway, and the man at the door keeps your tab on the back of the cigarette packet until it says forty thousand yen. You sign it.', { do: { m: { money: -60000 } } }],
          ] },
        ] },
        { text: 'One hand. Everything on it.', do: { m: { gambling: 14, stress: -12 } }, then: [
          { random: [
            ['You turn your cards over and the table goes still. The man at the door laughs, which you can’t hear, and claps.', { do: { m: { money: 90000 } } }],
            ['You turn your cards over. The man across the table turns his over too, slowly, and lights a cigarette.', { do: { m: { money: -50000 } } }],
          ] },
        ] },
        { text: 'Watch their hands instead of their faces.', req: { stat: 'intelligence', gte: 450 }, hide: true, do: { m: { money: 70000, gambling: 8, stress: -8 } }, then: [
          'You can’t hear them muttering to each other, and honestly that helps. You watch their hands instead. The one with the gold ring taps the table twice whenever he’s bluffing.',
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
      'Tokyo Racecourse, twenty minutes’ walk from Tracen, has a fence 3 meters high all the way around. On the Fuchū-Honmachi side somebody’s left a dumpster pushed up against it.',
      'The turf course at night is the biggest empty place in Tokyo. The stand and the big screen are both dark, and the grass is wet and very short and goes on forever.',
      'You take your shoes off.',
      { prompt: '2,000 meters of somebody else’s turf.', choice: [
        { text: 'Run the whole course flat out.', do: { m: { stress: -12, energy: -20 }, stats: { speed: 4, stamina: 3 } }, then: [
          { random: [
            ['On the back straight a flashlight comes on by the groundskeepers’ sheds. Then three. You can’t hear them shouting, but you see the beams swing around toward you.', 'You finish the lap anyway and go out over the fence at the far end with a guard ten meters behind you and your lungs burning, and the burn is the first thing you’ve properly felt in weeks.'],
            [
              'A flashlight picks you out at the top of the straight and stays on you.',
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
      'You climb the Institute’s bell tower before the two bells go at half past four. There’s a ladder inside that nobody’s climbed in years, and a trapdoor at the top you open with your shoulder.',
      'You sit on the beam beside the big bell with your legs over the drop and wait.',
      'It goes. You can’t hear it. It goes through you like a truck going over a bridge, every bone in your body at once, and the beam shakes under you, and pigeons burst out of the louvers all around you.',
      { prompt: 'Down in the yard, two hundred squires are coming out in their steel-soled boots.', choice: [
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
        'When you climb down, your sister is at the bottom of the ladder, holding it steady, and she keeps her hand on it until your feet touch the floor. She came straight up from the yard in front of every squire in the house. She’s scared, you can see that much, even with nothing left in you to be scared back with.',
        'player: You can let go now.',
        'konig: (in German, slowly, so you can read it) No. If you fall off my tower, I have to write to Ibaraki. I’m not writing that letter.',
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
      'The desk lamp is on. Khan is sitting up in bed in her coat with a wet cloth wrapped around her left hand, and six sticks of incense have burned down to stubs on her shelf, so she’s been up praying since about midnight.',
      'She writes in her notebook and turns it around so you can see it: WHERE.',
      'player: Out.',
      'She writes again, harder, and the pen goes through the paper: WHAT ARE YOU DOING TO YOURSELF',
      'You think about it, you really do, and you can’t find anything in you that minds.',
      'player: Your incense went out.',
      'khan: (throwing the pen down and just saying it, big and slow) I know it went out! It went out at two! I ran out of sticks..!',
      'khan: (lower now, and slow enough that you can read every word) I can’t even make you angry. I’ve tried! I can’t make you hate me, I can’t make you anything. I’ve been praying since midnight. I held my hand over the candle till the skin went, so they’d know I mean it, and the goddesses are being very unforthcome about it, and so are you. What am I supposed to do with you? Tell me. What do I do with you, you beautiful, empty little girl?',
      { prompt: 'She’s waiting.', choice: [
        { text: 'Shrug.', do: { bond: { khan: -3 }, castStress: { khan: 15 } }, then: [
          'She turns the lamp off.',
          'You can’t hear her. You feel her bed shaking through the floorboards, though, the big ugly kind of crying, and it goes on a long time, and you’re asleep before it stops.',
        ] },
        { text: 'Sit on the end of her bed until she sleeps.', kind: true, do: { bond: { khan: 3 }, castStress: { khan: 5 } }, then: [
          'You don’t feel anything doing it. You do it anyway, and you couldn’t say whether that counts.',
          'A bit after five she falls asleep against your shoulder with her coat still on.',
        ] },
        { text: 'Tell her exactly where you were.', req: { flag: 'numbTrouble', gte: 2 }, hide: true, do: { bond: { khan: -2 }, rivalry: { khan: 5 }, castStress: { khan: 20 } }, then: [
          'You tell her all of it. She listens without moving once.',
          'Then she gets up, takes the drum off its nail and hits it once, as hard as she can, a foot from your head.',
          'You feel it in your teeth and your breastbone. You can’t be hurt that way anymore, and she knows it. She just wants to see you feel something, anything at all.',
          'khan: There! Did you feel that? Did you feel THAT?',
          'player: Yes.',
          'She sits down on the floor with the drum in her lap and cries, properly, with her mouth open. Through the wall at your back you feel somebody next door start banging, and Khan bangs the drum back at them twice without even looking up.',
        ] },
      ] },
    ],
  },
  {
    id: 'luft.numb.react.konig', trigger: 'turn', group: 'numbReact', priority: 44, chance: 0.4,
    when: { all: [NUMB, { met: 'konig' }, { any: [PROGRAM, BAVARIA] }, since('numbAt', 3)] },
    title: 'EN PRISE', sub: 'The corridor',
    beats: [
      'Your sister stops you in the corridor with one hand flat on the wall in front of you, her arm across your way, the way she’s stopped you since you were six.',
      'She looks at your face for a while, and her jaw goes tight. She’s worried about you.',
      'konig: (slowly, every word separate, so you can read it) You’re playing en prise. Every piece. You don’t even look up when they get taken. It’s sloppy and it’s ugly, and I don’t like watching it.',
      '~ En prise is chess for a piece left hanging, free for anybody to take.',
      'player: So don’t watch.',
      'konig: I have to. You’re on my corridor.',
      'A girl comes around the corner, sees König’s arm across the corridor and says something you can’t read.',
      'konig: (without looking at her) Later.',
      { prompt: 'Her hand is still on the wall.', choice: [
        { text: '“Move your hand.”', do: { rivalry: { konig: 5 }, bond: { konig: -2 } }, then: [
          'She moves it. She walks off down the corridor on the outsides of her feet so the steel won’t ring, for ears that don’t work anymore, and she knows that, and she does it anyway.',
        ] },
        { text: 'Laugh at her.', do: { bond: { konig: -4 }, castStress: { konig: 10 } }, then: [
          'For a second her face goes completely wrong, the corners of her mouth pulling down like a little kid’s, and it’s more than you’ve seen her feel about anything in years.',
          'Then it stops, and she takes her hand off the wall.',
        ] },
        { text: 'Let her look.', do: { bond: { konig: 2 } }, then: [
          'She looks until she’s finished.',
          'konig: Eight o’clock. My room. I’ll set the board up.',
          'You go, because it’s easier than not going. You lose in nineteen moves without defending a single piece. She sets them all back up.',
          'konig: Again.',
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
      'Hisame has turned her chair around so you can see her mouth, and bent the desk lamp so it shines right on her face.',
      { if: { flag: 'numbTrouble', gte: 2 }, then: [
        'She reads from her clipboard, slowly, so you can follow. It’s a list of the nights you went out, with dates, and it’s longer than you thought anybody knew.',
      ], else: [
        'trainer: You ran twenty-four hundred on a bad hamstring on Tuesday and didn’t tell me. And you’ve stopped flinching at the gate. Don’t tell me that’s progress.',
      ] },
      'The phone on her desk starts flashing. She picks it up.',
      'trainer: (into it) Not now.',
      'trainer: Are you trying to get hurt?',
      'player: I don’t care if I get hurt.',
      'trainer: Yeah, cool. I hate that.',
      'trainer: I’ve had girls run through injuries because they wanted it too much. That I can work with.',
      'player: So?',
      'trainer: So you don’t want anything, kid. I don’t know how to train that. I’m sending you to somebody who does.',
      'She tears a page out of her notebook and pushes it across the desk: the name of a psychiatrist’s clinic in Kokubunji, the next town north, and a phone number. Under it, underlined twice, I’M NOT ASKING.',
      { prompt: 'The page is on the desk.', choice: [
        { text: 'Fold it into your pocket.', do: { bond: { trainer: 3 }, flags: { numbClinic: true } }, then: [
          'trainer: Good. Call them today. I’m calling them Friday to check you did.',
        ] },
        { text: 'Leave it on the desk.', do: { bond: { trainer: -3 } }, then: [
          'She doesn’t pick it up. It stays on her desk all week under her coffee mug, where you have to look at it every time you come in for your splits.',
          'trainer: It’s not going anywhere, kid. Track.',
        ] },
      ] },
    ],
  },
  {
    id: 'luft.numb.react.caviar', trigger: 'turn', group: 'numbReact', priority: 42, chance: 0.35,
    when: { all: [NUMB, AT_TRACEN, { met: 'caviar' }, { calYear: { lte: 2004 } }, since('numbAt', 3)] },
    title: 'THE LAUNDRY', sub: 'Dormitory B · 03:00',
    beats: [
      'Caviar catches you climbing in through the ground-floor laundry window at three in the morning with gravel in both palms. She’s afraid of the dark, so when she can’t sleep she comes down here, where the strip light stays on all night.',
      'caviar: (mouthing it very carefully) Oh. Oh no. Are you hurt? Should I get someone? Sorry, I’m... sorry.',
      'player: Get a what?',
      'caviar: (slower) Some. One.',
      'player: No.',
      'She gets the first-aid box off the wall anyway. She picks the gravel out of your hands one piece at a time with the tweezers, crying the whole way through without making any fuss about it, and saying sorry every few pieces, even though none of it’s her fault.',
      'caviar: Mum does this for Dad when he comes off the quad bike. Every time! She just goes at him with the tweezers and tells him to hold still, you big baby. I used to think that was so mean of her. It’s not, though. It’s so he doesn’t look. Don’t look. Sorry.',
      'Behind her a dryer stops turning, and she jumps, then shakes her head at herself and goes back to your hands.',
      'You watch her do it. You can’t make yourself care that they’re your hands.',
      { prompt: 'She’s on the last piece.', choice: [
        { text: '“Stop crying.”', do: { bond: { caviar: -2 }, castStress: { caviar: 10 } }, then: [
          'caviar: I know. I can’t, though. Sorry.',
          'She finishes, puts a Band-Aid on, and smooths it down with her thumb.',
        ] },
        { text: 'Let her finish.', do: { bond: { caviar: 2 } }, then: [
          'She puts a Band-Aid on each palm and smooths them down with her thumb.',
          'caviar: I won’t tell anyone. I should. I really, really should. I won’t.',
        ] },
        { text: 'Thank her.', kind: true, do: { bond: { caviar: 3 } }, then: [
          'She looks up so fast she nearly drops the tweezers.',
          'caviar: Y-You… okay. Okay! You’re welcome. Please don’t do whatever that was again. Please..?',
          'You don’t promise. She waits a second in case you’re going to, then wipes her nose on her sleeve and packs the tweezers away.',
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
  dare: 'Floodlight tower on the back straight. Man O’ War’s girls all had their mouths open. Couldn’t hear a thing.',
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
      tracen: 'The band was practicing in the quad and the tuba was flat, I mean really flat, and I stood there in the middle of it and laughed like an idiot. I HATED that tuba..! I still do, a bit. But I listened to the whole thing and nothing hurt, and then I went and ate breakfast, all of it.',
      house: 'Counted the bells this morning and forgot to brace for them. Two bells, every morning since I was small, and today I just heard them. Ate a whole breakfast with everyone.',
      flat: 'The trumpet man outside the station is still terrible. I listened to the whole song anyway, start to finish, with my hands in my pockets, and then I went and ate.',
    }[where(ctx.state)]) },
  { id: 'd.depr.lift.konig', priority: 89, once: true, tone: 'warm', when: { flag: 'deprLifted', eq: 'konig' },
    text: 'Beat Z. I keep writing it. Beat Z., beat Z. Something has gone from my chest and I think it’s the weight. Ate two dinners. Hell, I might eat a third.' },
  { id: 'd.depr.lift.numb', priority: 94, once: true, tone: 'flat', when: { flag: 'deprLifted', eq: 'numb' },
    text: 'The gray’s gone. Waited all week for something to come in after it. Nothing has. Crossed the road without looking. Didn’t mind.' },

  // ── what she did with the edge ──
  { id: 'd.depr.bed', priority: 46, cooldown: 4, tone: 'dark', when: { all: [DEPR, lostToday] },
    text: (ctx) => ({
      tracen: 'Didn’t get up. I want to write a reason here and there isn’t one, I just didn’t. I lay there and listened to everybody else’s day happen in the corridor. Hisame’s going to ask. I’ll think of something by tomorrow.',
      house: 'Didn’t get up for the bells. My name went up on the absence board in chalk, and somebody rubbed it off at noon, and I know whose boots those were. I still didn’t get up.',
      flat: 'Didn’t get up. There isn’t a reason, I just didn’t. The stain on the ceiling went yellow and then gray and I watched the whole thing. Tomorrow I’ll at least go out and buy milk.',
    }[where(ctx.state)]) },
  { id: 'd.depr.run', priority: 45, cooldown: 6, tone: 'shaky', when: { all: [DEPR, edgeWas('run')] },
    text: [
      'Ran until my legs went. It’s the only time my head shuts up, when my body is louder than it is. I know that isn’t a plan.',
      'Ran it into the ground again. My shins are killing me.',
    ] },
  { id: 'd.depr.bet', priority: 45, cooldown: 6, tone: 'dark', when: { all: [DEPR, edgeWas('bet')] },
    text: 'Gambled again. While it was going I didn’t feel a single thing, not even about the money, and I’m pretty sure that’s what I was paying for. I wish somebody sold it cheaper.' },
  { id: 'd.depr.drink', priority: 45, cooldown: 6, tone: 'dark', when: { all: [DEPR, edgeWas('drink')] },
    text: [
      'Drank. It wasn’t even a craving, I just wanted everything softer around the edges, and it was, for a bit.',
      'It took the weight off for about an hour and then put it all back heavier. I knew it would, too.',
    ] },
  { id: 'd.depr.ride', priority: 47, cooldown: 6, tone: 'warm', when: { all: [DEPR, edgeWas('ride')] },
    text: 'Didn’t do anything about it today. Just sat with it. It was worse than doing something, honestly, much worse, and I’m still glad I did. I don’t know what to make of that.' },

  // ── depressed days ──
  { id: 'd.depr.breaking', priority: 37, cooldown: 10, tone: 'dark', when: { all: [DEPR, { stressTier: 'breaking' }] },
    text: (ctx) => `Hell, I don’t even know. I’m so tired of being this person. I’d like to be someone else for a day, anybody, ${where(ctx.state) === 'house' ? 'Frau Pichler at the kiosk, she seems all right' : 'the konbini clerk, he seems all right'}. One day off from me.` },
  { id: 'd.depr.strained', priority: 27, cooldown: 10, tone: 'dark', when: { all: [DEPR, { stressTier: 'strained' }] },
    text: 'Everything is loud and everything is heavy and today it was both at once, all day, I couldn’t get one single minute where it was only one of them.' },
  { id: 'd.depr.win', priority: 57, cooldown: 10, tone: 'flat', when: { all: [DEPR, { lastRace: { won: true, recent: 0 } }] },
    text: 'Won. I keep waiting to feel it. Everybody else got it straight away, they were cheering before I’d even pulled up. I still haven’t.' },
  { id: 'd.depr.morning', priority: 10, cooldown: 12, tone: 'dark', when: DEPR,
    text: 'Woke up at six and lay there doing the sums on whether getting up was worth it. Got up. It was close.' },
  { id: 'd.depr.weight', priority: 10, cooldown: 14, tone: 'dark', when: { all: [DEPR, PROGRAM] },
    text: 'Everything weighs twice what it should today, even the spoon. I could barely get my tray across the cafeteria, and everybody else just carried theirs.' },
  { id: 'd.depr.who', priority: 9, cooldown: 18, tone: 'flat', when: DEPR,
    text: 'Who is this even for, honestly. Me in a year, I suppose. Hello. I hope you’re less tired than I am. I hope you finally fixed the left hand.' },
  { id: 'd.depr.food', priority: 9, cooldown: 14, tone: 'flat', when: DEPR,
    text: (ctx) => (khanNear(ctx.state) && !ctx.state.flags.khanLeft
      ? 'Forgot to eat until four. Wasn’t hungry at four either. Khan stood over me with a rice ball and said she’d fast for every meal I skip, and she means it, so I ate it.'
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
      ? ['Khan keeps writing me notes. One of them’s in blood, I think. They’re nice notes.', 'Khan left a rice ball on my pillow with a face drawn on the wrapper. I ate it.']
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
  d('It’ll be gray tomorrow, too.'),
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
  d('Look at her. She got to stay.', null, { after: ['konig'] }),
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
