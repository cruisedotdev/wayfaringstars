// Depth-pass content: Zugzwang König × Black Caviar. See ./index.js for the module shape and
// docs/CONTENT_GUIDE.md for the format.
//
// Canon in the user's story: they get together, nicely. Both are dense about their own feelings
// and do the most romantic things without noticing (König moves her whole training morning to
// Caviar's six o'clock; Caviar knits her a scarf in Königsstätten colours "because she looked
// cold"; one umbrella, two soaked outside shoulders). Lüft notices all of it. Keep it warm.
//
// The engine (paths/eureka_luft/index.js) rolls `kcFate` once per run: 'together' | 'apart'.
// Untouched, 'together' runs get there in autumn 2004 (OPPOSITION, on the dorm roof) and Caviar
// hails the Akademi with König at the year's end; 'apart' runs stall (König never says it) and
// Caviar goes home to Victoria (post.js has the Narita goodbye in January 2005).
//
// The arc, in order (turn triggers share group 'kcArc', one a turn):
//   2002 autumn  SIX O'CLOCK        timetable                 kcStage 1
//   2003 Q1      SAPPHIRE AND GOLD  the scarf                 kcStage 2
//   2003 June    ONE UMBRELLA       rainy season              kcStage 2
//   2003 Aug–Nov THE PINK LAMP      after the funeral         kcStage 3   PUSH (König) / BLOCK (rivalry)
//   2003 Dec     TWO KNOCKS         Christmas presents
//   2004 Feb–May LONG DISTANCE      Caviar's parents          PUSH (Caviar bond) / BLOCK (rivalry or Lüft's own feelings)
//   2004 autumn  OPPOSITION         together                  kcStage 4, kcTogether   (earlier if pushed)
//   2004 Oct–Nov TWO KINGS          'apart' runs              last PUSH
//   after        FRONT PAGE         BREAK (Caviar's fear of the papers) → THE LAMP IS OFF
//   year_end 2004: THE AKADEMI FORM (together) · THE LAST NIGHT (apart) · THE TWENTY-NINTH (broken)
// Evening: RESIGNS (evening:caviar). Post-Program (2005+, everyone an adult):
//   Bavaria (hail house, Caviar here): FIVE O'CLOCK (her oath), LIGHTS OUT, MATE (Christmas),
//     THE ELDERS ASK (BREAK no. 2); ILLEGAL (apart runs: König's postal chess with Victoria)
//   Japan (not house): LUFTPOST (her letter), DECOY (König runs a Japanese G1, Caviar comes);
//     HONEST (broken: her letter from Victoria)
//
// Flags set here: kcStage (0–4), kcTogether (they're together; Caviar doesn't retire), kcBroken
// (Lüft broke them up after; Caviar retires after all, index.js reads kcTogether && !kcBroken),
// kcPushed / kcBlocked (what Lüft did), kcConfessed (told König), kcToldCaviar (told Caviar),
// kcLetter. Turn stamps: kcPushAt, kcTogetherAt, kcBreakAt, kcOathAt. kcFate is index.js's, and
// Lüft's interventions overwrite it.
//
// Thresholds (mine): push via König needs bond 50+ or the truce (55+ late on); push via Caviar's
// parents needs Caviar bond 40+; blocking needs König rivalry 40+ (spite), or Caviar bond 55+ at
// the phone (her own feelings); breaking them up needs Caviar bond 45+ (she has to believe it),
// or in Bavaria honor 60+ or König rivalry 60+ (the elders have to listen).

// ───────────────────────── conditions ─────────────────────────
const PROG = { phase: 'program' };
// Expelled Lüft still lives in Fuchu, a street from Tracen, until the other two leave.
const SOLO_NEAR = { all: [{ phase: 'post' }, { status: 'solo' }, { calYear: { lte: 2004 } }] };
const NEAR = { any: [PROG, SOLO_NEAR] };
const BOTH = { all: [{ met: 'konig' }, { met: 'caviar' }] };
const NOT_YET = { notFlag: 'kcTogether' };
const FATE_T = { flag: 'kcFate', eq: 'together' };
const FATE_A = { not: FATE_T };
const KC_ON = { all: [{ flag: 'kcTogether' }, { notFlag: 'kcBroken' }] };
const stage = (n) => ({ flag: 'kcStage', gte: n });
// Sex can be referenced (never described) only after the Program, from 2005.
const ADULT = { all: [{ phase: 'post' }, { calYear: { gte: 2005 } }] };
const HOUSE = { all: [ADULT, { hail: 'house' }] };
const BAV_KC = { all: [HOUSE, KC_ON, { here: 'caviar' }] };
const JAPAN = { all: [ADULT, { not: { hail: 'house' } }] };
const LOUD = { trait: 'hyperacusis' };
const DEAF = { trait: 'silence' };

const PUSH_KONIG = { any: [{ bond: 'konig', gte: 50 }, { flag: 'konigTruce' }] };
const PUSH_KONIG_LATE = { any: [{ bond: 'konig', gte: 55 }, { all: [{ flag: 'konigTruce' }, { bond: 'konig', gte: 40 }] }] };

const since = (flag, n) => ({ fn: (ctx) => ctx.state.absTurn - (ctx.state.flags[flag] ?? -999) >= n });
const stampFx = (flag) => ({ fn: (ctx) => { ctx.state.flags[flag] = ctx.state.absTurn; } });
const stamp = (flag) => ({ do: stampFx(flag), silent: true });
// Never lowers it.
const toStage = (n) => ({ do: { fn: (ctx) => { const s = ctx.state; s.flags.kcStage = Math.max(s.flags.kcStage || 0, n); } }, silent: true });

// What Lüft can do to them.
const PUSH = [{ flags: { kcFate: 'together', kcPushed: true } }, stampFx('kcPushAt'), { fn: (ctx) => { const s = ctx.state; s.flags.kcStage = Math.max(s.flags.kcStage || 0, 3); } }];
const BLOCK = { flags: { kcFate: 'apart', kcBlocked: true } };

// König in a Japanese G1 last turn (after the Program the world's top five travel for them).
const JP_G1 = ['japan-cup', 'arima-kinen', 'takarazuka-kinen', 'tenno-sho-autumn', 'tenno-sho-spring'];
const konigJp = (ctx) => (ctx.state.lastCastResults || []).find((r) => r.id === 'konig' && JP_G1.includes(r.raceId)) || null;
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const ord = (n) => ORD[n - 1] || `${n}th`;

const EVENTS = [
  // ═════════════════════════ 2002: THE TIMETABLE ═════════════════════════
  {
    id: 'luft.kc.timetable', trigger: 'turn', group: 'kcArc', priority: 24, chance: 0.5,
    when: { all: [PROG, BOTH, { flag: 'kcStage', lt: 1 }, { any: [
      { all: [{ calYear: 2002 }, { month: { gte: 9 } }] },
      { all: [{ calYear: 2003 }, { month: { lte: 2 } }] },
    ] }] },
    title: 'SIX O’CLOCK', sub: 'The main track · first light',
    beats: [
      { if: DEAF,
        then: ['You’re out on the track at six because you can’t sleep past five any more.'],
        else: ['You’re out on the track at six because the radiator in 214 started knocking at five and your ears wouldn’t let it go.'] },
      'König is already out there. At six.',
      'Your sister has run at half past four every morning since she was eight, Institute hours. She once ran through a fever to keep them.',
      'Caviar is doing her stretches by the rail. She trains at six, before the photographers are up.',
      'König jogs past her, turns at the rail, and stretches the same hamstring.',
      'trainer: (on the rail, stopwatch running) Your sister’s changed her slot. Six to eight, every day. Her trainer was on the phone to Bavaria about it for an hour.',
      'player: Why?',
      'trainer: She says six is more efficient.',
      { prompt: 'Caviar waves at you with both hands.', choice: [
        { text: 'Ask König.',
          then: [
            'player: Efficient?',
            'konig: Yes.',
            'player: You ran through a fever at half four.',
            'konig: And now six.',
            'She goes back to the hamstring. Caviar switches legs, and König switches to match.',
          ] },
        { text: 'Ask Caviar if she’s noticed.', do: { bond: { caviar: 1 } },
          then: [
            'caviar: Noticed what? Oh! König! Isn’t it lucky? Her slot moved to mine.',
            'caviar: I’m never out here on my own now. I used to hate it in the dark.',
            'player: Lucky.',
            'caviar: So lucky!',
          ] },
        { text: 'Run your laps and keep your mouth shut.', do: { stats: { stamina: 2 } },
          then: ['Every time you come round they’re stretching in step, the same leg on the same count. Caviar is doing all the talking.'] },
      ] },
      toStage(1),
    ],
  },

  // ═════════════════════════ 2003: THE SCARF ═════════════════════════
  {
    id: 'luft.kc.scarf', trigger: 'turn', group: 'kcArc', priority: 24, chance: 0.5,
    when: { all: [PROG, BOTH, { bond: 'caviar', gte: 15 }, { flag: 'kcStage', lt: 2 }, NOT_YET, { calYear: 2003 }, { month: { lte: 3 } }] },
    title: 'SAPPHIRE AND GOLD', sub: 'Room 214 · between the beds',
    beats: [
      'Caviar has been knitting on the floor of 214 all week, between the beds. She can’t do it in her own room with König in it.',
      'It’s a scarf. It’s two metres long already and she says it needs another half.',
      'Sapphire and gold, in stripes as wide as your hand.',
      'player: Those are house colours.',
      'caviar: Are they? Whose?',
      'player: Mine. Hers. Königsstätten.',
      'caviar: Oh! I just picked the ones she looks nice in.',
      'caviar: She looked cold. On the track at six her ears go all red.',
      { prompt: 'She holds up the gold end for you to check.', choice: [
        { text: '“In Bavaria you’d be engaged by now.”', do: { bond: { caviar: 2 }, rel: { 'caviar:konig': 3 } },
          then: [
            'caviar: WHAT.',
            'caviar: That’s not true. Is it true? Sorry. Is it?',
            'player: No.',
            'caviar: Oh.',
            'For about a second she sounds disappointed. Then she goes back to the tassels.',
          ] },
        { text: 'Help her with the tassels.', do: { bond: { caviar: 3 }, m: { stress: -2 } },
          then: [
            'You do the gold and she does the blue.',
            { if: { met: 'khan' }, then: ['Khan blesses each tassel from her bed at full volume. Caviar thanks her for every one.'] },
          ] },
        { text: '“She doesn’t get cold.”', do: { rel: { 'caviar:konig': 2 } },
          then: ['caviar: Everyone gets cold. She just doesn’t say.'] },
      ] },
      '--',
      'Two weeks later König comes down to breakfast in it. Both ends hang past her knees.',
      'She wears it all through March. In May she wears it in the paddock at Kyoto, and the racing papers print a photograph of it.',
      'It’s twenty-four degrees.',
      'Nobody in Dorm B says a word about it to her face.',
      toStage(2),
    ],
  },

  // ═════════════════════════ 2003: THE UMBRELLA ═════════════════════════
  {
    id: 'luft.kc.umbrella', trigger: 'turn', group: 'kcArc', priority: 24,
    when: { all: [NEAR, BOTH, NOT_YET, { calYear: 2003 }, { turn: { gte: 10, lte: 12 } }] },
    title: 'ONE UMBRELLA', sub: 'Rainy season',
    beats: [
      { if: PROG,
        then: ['It’s rained for nine days. You’re under the eaves of the main building, waiting for it to ease off.'],
        else: ['It’s rained for nine days. You’re under the awning of Mrs. Kanda’s shop when they come up the high street from the station.'] },
      'König and Caviar are sharing König’s umbrella, which is black and about the size of a small tent.',
      'König holds it over Caviar. Caviar pushes the handle back over König. König moves it back, and Caviar pushes it back again.',
      'In the end it sits exactly over the middle, where nobody is, and they walk off in step with one shoulder each out in the rain.',
      { if: { met: 'khan' },
        then: ['You’re holding two umbrellas. One of them is Khan’s.'],
        else: ['You’re holding two umbrellas. You always carry a spare in June.'] },
      '--',
      { if: PROG,
        then: ['Ten minutes later you find them in the lobby, dripping side by side on the mat.'],
        else: ['At the corner they give up and come back to shelter under the awning next to you.'] },
      'König is soaked down her left side and Caviar down her right. Put together, they’d make one dry person.',
      'caviar: It’s a really bad umbrella. Sorry, König. It’s a lovely umbrella. It doesn’t work.',
      'konig: It works.',
      { prompt: 'Two wet faces turn to you, as if you’d know.', choice: [
        { text: 'Hold out your spare.', do: { rel: { 'caviar:konig': 2 } },
          then: ['They both look at it.', 'konig: We have one.', 'Caviar nods. They do have one.'] },
        { text: '“You’re both idiots.”', do: { rel: { 'caviar:konig': 3 }, bond: { caviar: 1 } },
          then: [
            'konig: Explain.',
            'You explain. It takes a while, because they keep stopping you to agree that the umbrella was fine.',
            'When you finish, König nods slowly.',
            'konig: Yes. It was raining.',
          ] },
        { text: 'Say nothing.', do: { m: { stress: -2 } },
          then: [{ if: { met: 'khan' },
            then: ['You leave them to drip. Khan’s umbrella turns out to be lime green with a goddess printed on it, and you use it anyway.'],
            else: ['You leave them to drip, and go home dry on both sides.'] }] },
      ] },
      toStage(2),
    ],
  },

  // ═════════════════════════ 2003: AFTER THE FUNERAL ═════════════════════════
  // The first place Lüft can change it: push (König trusts her enough to hear it) or block (out of
  // spite: rivalry). Either way König gets as close to knowing as she ever does on her own.
  {
    id: 'luft.kc.vigil', trigger: 'turn', group: 'kcArc', priority: 32,
    when: { all: [PROG, BOTH, NOT_YET, { flag: 'motherDead' }, { seen: 'luft.y2.coronation' }, { calYear: 2003 }, { month: { gte: 8, lte: 11 } }] },
    title: 'THE PINK LAMP', sub: 'Dorm B · half past one',
    beats: [
      { if: DEAF,
        then: ['Half past one. You can’t sleep, so you walk the corridor in your socks out of habit. You couldn’t hear your boots now anyway.'],
        else: ['Half past one. You can’t sleep, so you walk the corridor in your socks.'] },
      'König and Caviar’s door is open a hand’s width, and the pink lamp is on.',
      'König is sitting up on her bed in her uniform, the way she sat the night the letter came. Caviar is asleep against her shoulder with a torch in her lap.',
      'From the angle of König’s arm, she hasn’t moved in hours.',
      { if: DEAF,
        then: [
          'She sees you in the doorway. With her free hand she takes a pencil and a game score off the desk and writes on the back of it.',
          '~ “Don’t.”',
          'You write underneath: “Don’t what?”',
          '~ “Wake her.”',
          'After that she just keeps writing, and you read over her arm.',
        ],
        else: [
          'konig: (barely a breath) Don’t.',
          'player: (as low) Don’t what?',
          'konig: Wake her.',
        ] },
      '--',
      'You sit on the end of Caviar’s empty bed.',
      'konig: She came over at eleven. She said she couldn’t sleep.',
      'konig: She sleeps fine. I’ve listened for two years.',
      'konig: The elders wrote today. A Head of Estate can’t afford a weakness. Grandmother’s words, in the margin.',
      'She looks down at the top of Caviar’s head, then at you, as if you might know which weakness they meant.',
      { prompt: 'She won’t ask it twice.', choice: [
        { text: '“It isn’t a weakness, Zugzwang.”', req: PUSH_KONIG,
          lockText: 'She’s never once taken your advice. She won’t start at half one in the morning.',
          do: [PUSH, { bond: { konig: 4 }, rel: { 'caviar:konig': 8 } }],
          then: [
            'konig: No?',
            'player: Mother had the clock carried out of her study because of me. Was that a weakness?',
            'König doesn’t answer.',
            'After a while she shifts her arm, very slowly, so that Caviar’s head sits better on her shoulder.',
            'konig: Go to bed, Eureka.',
          ] },
        { text: '“Grandmother’s right.”', req: { rivalry: 'konig', gte: 40 },
          lockText: 'You don’t hate her that much. Not with Mother barely in the ground.',
          do: [BLOCK, { m: { worth: -2 }, rivalry: { konig: 3 }, rel: { 'caviar:konig': -10 } }],
          then: [
            'player: You’re Head of Estate now. She goes home to Victoria next December. Do the sums.',
            'König looks at you until you look away.',
            'konig: Yes.',
            'She slides a hand under Caviar’s cheek, lifts her off her shoulder and lays her down on the pillow. Then she spends the rest of the night at the desk with the lamp on.',
            'In the morning Caviar is back on her own side of the room, and nobody tells her why.',
          ] },
        { text: 'Say nothing. Keep her company until it’s light.', do: { m: { stress: -3 }, bond: { konig: 2 } },
          then: [
            'Around four König’s arm starts to shake. She doesn’t move it.',
            'When the birds start, Caviar wakes up, sees whose shoulder she’s on, and says sorry nine times.',
            'konig: Cramp.',
          ] },
      ] },
      toStage(3),
    ],
  },

  // ═════════════════════════ 2003: CHRISTMAS ═════════════════════════
  {
    id: 'luft.kc.knocks', trigger: 'turn', group: 'kcArc', priority: 24,
    when: { all: [PROG, BOTH, NOT_YET, { bond: 'caviar', gte: 20 }, { calYear: 2003 }, { month: 12 }] },
    title: 'TWO KNOCKS', sub: 'Room 214 · December',
    beats: [
      { if: DEAF,
        then: ['Ten at night. The door opens a crack, because Caviar knows you won’t hear a knock.'],
        else: ['Ten at night. A knock so soft you nearly miss it.'] },
      'caviar: Sorry! Quick question. What does König want for Christmas?',
      'caviar: She’ll say nothing. She always says nothing. Don’t tell her I asked.',
      'She’s gone before you can answer.',
      '--',
      { if: DEAF,
        then: ['Ten minutes later the door opens again, all the way.'],
        else: ['Ten minutes later, a second knock. This one shakes the frame.'] },
      { if: LOUD, then: ['!! König’s knock goes through the door like a starting gun.'] },
      'konig: Caviar. Christmas. What.',
      { prompt: 'Your sister fills the doorway, waiting.', choice: [
        { text: 'Tell her Caviar just asked you the same thing.', do: { rel: { 'caviar:konig': 4 } },
          then: [
            'konig: The same thing.',
            'player: What you want. Ten minutes ago.',
            'König looks down the corridor at her own door.',
            'konig: Why.',
            'She doesn’t wait for an answer. She goes back down the corridor and stands outside her own door for a while before she goes in.',
          ] },
        { text: 'Tell König a torch. In the morning, tell Caviar Milo.', do: { rel: { 'caviar:konig': 3 }, bond: { caviar: 1, konig: 1 } },
          then: [
            'On Christmas morning König gives Caviar a torch the size of a rolling pin, and Caviar gives König a tin of Milo the size of a bucket.',
            'Caviar falls asleep that night holding the torch. König has Milo at breakfast until March.',
          ] },
        { text: '“Nothing. She’d hate a fuss.” Tell Caviar the same.', do: { rel: { 'caviar:konig': 2 } },
          then: [
            'konig: Yes.',
            'On Christmas morning they give each other nothing, with enormous relief, and then go for a walk in the snow that lasts three hours.',
          ] },
      ] },
    ],
  },

  // ═════════════════════════ 2004: VICTORIA ON THE LINE ═════════════════════════
  // The second place to change it, through her parents, who worked it out in about 2002.
  {
    id: 'luft.kc.parents', trigger: 'turn', group: 'kcArc', priority: 30,
    when: { all: [NEAR, BOTH, NOT_YET, { notTrait: 'silence' }, { bond: 'caviar', gte: 30 }, { calYear: 2004 }, { month: { gte: 2, lte: 5 } }] },
    title: 'LONG DISTANCE', sub: 'Victoria, on the line',
    beats: [
      { if: PROG,
        then: ['Nine o’clock, the lobby payphone. Caviar puts the receiver in your hand, already apologising, and runs upstairs for another phone card.'],
        else: ['Caviar turns up at Mrs. Kanda’s with a handful of phone cards and takes you across the road to the grey payphone, the one that does international. Three sentences in, she hands you the receiver and runs to the konbini for more cards.'] },
      'It’s her dad. He asks about your ears first. He always does.',
      'Then he covers the mouthpiece and says something to her mum, and you hear her say, “Go on, then.”',
      '“Listen, love,” he says. “This König. Tall girl. Your sister.”',
      '“Caviar’s mentioned her.”',
      'In the background her mum says, “Mentioned!”',
      '“Every night for two years,” he says. “König made her Milo. König knows the chickens. Last week König stood in a doorway, and we’re still not sure what that one meant. So we wondered, her mum and I.”',
      'You can hear him deciding how to put it.',
      '“Is she a nice girl?”',
      { prompt: 'The line hisses. In the background her mum has gone quiet.', choice: [
        { text: '“Tell Caviar to bring her home for Christmas.”', req: { bond: 'caviar', gte: 40 },
          lockText: 'You? Telling somebody’s family what to do? Look at yours.',
          do: [PUSH, { bond: { caviar: 3 } }],
          then: [
            'A long pause on the line.',
            '“Right,” he says. “Right you are.”',
            'When Caviar comes back with the cards she takes the receiver, listens, and goes pink right down her neck.',
            'caviar: (after she hangs up) Dad says I have to bring König home for Christmas. Why would he say that? She doesn’t even like Christmas.',
            'caviar: Sorry. Why would he say that?',
            'player: No idea.',
          ] },
        { text: '“It’s not like that. They’re roommates.”', req: { any: [{ rivalry: 'konig', gte: 40 }, { bond: 'caviar', gte: 55 }] },
          lockText: 'Lie to her dad? He asked about your ears before anything else.',
          do: [BLOCK, { m: { worth: -2, stress: 3 } }],
          then: [
            '“Oh,” he says. “Right. Well. We only wondered.”',
            'Her mum says something you don’t catch. It sounds like “Oh, but.”',
            'When Caviar comes back, her dad tells her to come straight home in December. They’ll have her room ready.',
            'She’s so pleased she hugs the payphone.',
            // Not spite, then. Something else.
            { if: { rivalry: 'konig', lt: 40 }, then: ['~ You tell yourself it was for her sake.'] },
          ] },
        { text: '“You should ask Caviar.”',
          then: ['“We have,” he says. “She says König’s her roommate.”', '“Twice a night,” says her mum.'] },
      ] },
    ],
  },

  // ═════════════════════════ 2004 (or sooner, if pushed): OPPOSITION ═════════════════════════
  {
    id: 'luft.kc.together', trigger: 'turn', group: 'kcArc', priority: 34,
    when: { all: [PROG, BOTH, FATE_T, NOT_YET, { notFlag: 'kcBroken' }, stage(2), { any: [
      { all: [{ calYear: 2004 }, { month: { gte: 9 } }] },
      { all: [{ flag: 'kcPushed' }, since('kcPushAt', 1)] },
    ] }] },
    title: 'OPPOSITION', sub: 'The dorm roof · eleven at night',
    beats: [
      { if: { flag: 'kcPushed' },
        then: ['You’ve been up on the roof every night since you said it. You tell yourself it’s for the quiet.'],
        else: ['At eleven at night the roof is the only quiet place in Dorm B. You come up most nights.'] },
      { if: { meter: 'alcohol', gte: 40 }, then: ['There’s a can in your hand. Up here there usually is.'] },
      'Tonight the hatch opens behind you. König climbs out first, then turns and holds it for Caviar.',
      'You get behind the water tank before either of them sees you. The hatch is the only way down.',
      '~ Oh, for fuck’s sake.',
      'Caviar has a blanket. König has a magnetic pocket chess set.',
      'They sit on the blanket with the board between them. Under the roof light you can see it from where you are: two kings, one square apart, and nothing else.',
      { if: DEAF, then: [
        'You can’t hear them from behind the tank. You can see the board, though, and you know the shape of the word on your sister’s mouth. Mother said it every Sunday.',
        '~ Opposition.',
        'König points at the kings, then at the empty square between them. From Caviar’s face, she’s explained it before.',
        'Caviar frowns at the board.',
        'Then she picks up both kings and puts them down on the same square.',
      ], else: [
        'konig: Opposition.',
        'konig: The kings can’t stand next to each other. It’s illegal. So they stand like this, one square between, and whoever has to move first gives way.',
        'caviar: You told me. Three times. I wrote it on my hand.',
        'konig: Four.',
        'Caviar frowns at the board.',
        'caviar: That’s a stupid rule.',
        'She picks up both kings and puts them down on the same square.',
      ] },
      '--',
      'König looks at the board, then at Caviar.',
      'It goes on so long that both your legs go to sleep behind the tank.',
      { if: DEAF, then: ['König’s mouth makes one short word. You know that one too.'], else: ['konig: Yes.'] },
      'Caviar kisses her. Or König kisses Caviar. From behind the water tank you can’t tell, and afterwards neither of them can either.',
      { card: 'TOGETHER', sub: 'Zugzwang König · Black Caviar' },
      { do: { flags: { kcTogether: true, kcStage: 4 }, rel: { 'caviar:konig': 20 }, castMood: { caviar: 2, konig: 1 } }, silent: true },
      stamp('kcTogetherAt'),
      '--',
      { prompt: 'You’re still behind the water tank. They show no sign of leaving.', choice: [
        { text: 'Wait them out.', do: { m: { energy: -6, stress: -4 } },
          then: [
            'They stay until one. Caviar names the stars for König, every one of them in the wrong sky, and König lets her.',
            'When the hatch finally shuts behind them you climb down with no feeling in either foot.',
          ] },
        { text: 'Cough.', do: { bond: { konig: 2, caviar: 2 } },
          then: [
            'Caviar jumps a foot in the air and knocks the blanket off the roof.',
            'konig: Eureka.',
            'player: Zugzwang.',
            'konig: How long.',
            'player: Since the kings.',
            'konig: Hm.',
            { if: { meter: 'alcohol', gte: 40 }, then: [
              'Her eyes go to the can by your foot, then back to your face.',
              { do: { suspicion: { konig: 1 } }, silent: true },
            ] },
            'caviar: Sorry! We didn’t know! Oh my God. Sorry.',
            'You go down first. Somebody has to fetch the blanket.',
          ] },
      ] },
      '--',
      'At breakfast Caviar is glowing. She apologises to the girl at the toaster for nothing at all.',
      { if: { seen: 'luft.kc.scarf' },
        then: ['König is at the far end of the table, eating with the scarf on.'],
        else: ['König is at the far end of the table, eating, bolt upright.'] },
      'Under the table their boots are touching.',
      'konig: (without looking up) Don’t.',
      { prompt: 'Your sister has seen your face.', choice: [
        { text: 'Don’t.',
          then: ['You eat your rice and say nothing. You have to bite the inside of your cheek to manage it.'] },
        { text: '“Finally.”', do: { bond: { konig: 2 } },
          then: [
            'konig: Finally?',
            { if: { seen: 'luft.kc.timetable' },
              then: ['player: Since the timetable, Zugzwang.', 'König puts her chopsticks down.', 'konig: What timetable.', 'caviar: What timetable?'],
              else: [{ if: { seen: 'luft.kc.scarf' },
                then: ['player: Since the scarf, Zugzwang.', 'König looks down at the scarf she’s wearing.', 'konig: It was cold.'],
                else: ['player: Since about the first week.', 'konig: No.', 'caviar: (very small) Was it?'] }] },
          ] },
      ] },
    ],
  },

  // ═════════════════════════ 2004: 'apart' — she never says it ═════════════════════════
  {
    id: 'luft.kc.stall', trigger: 'turn', group: 'kcArc', priority: 30,
    when: { all: [NEAR, BOTH, FATE_A, NOT_YET, { calYear: 2004 }, { month: { gte: 10, lte: 11 } },
      { any: [{ bond: 'konig', gte: 35 }, { flag: 'konigTruce' }, { rivalry: 'konig', gte: 40 }] }] },
    title: 'TWO KINGS', sub: 'Late autumn',
    beats: [
      { if: PROG,
        then: ['König comes into 214 without knocking, sits on the end of your bed and opens a magnetic pocket chess set on her knee.'],
        else: ['König ducks under Mrs. Kanda’s noren at closing time, folds herself onto a stool at the counter and opens a magnetic pocket chess set next to the soy sauce.'] },
      'Two kings, one square apart. Nothing else on the board.',
      'konig: Victoria. How far.',
      'player: Nine thousand kilometres. About.',
      'konig: Hm.',
      'She moves the white king one square sideways, then back.',
      'konig: Her trunk’s been packed since Tuesday. She unpacks it every night to find her pyjamas.',
      { prompt: 'She closes the set and puts it in her pocket.', choice: [
        { text: '“Go and tell her. Whatever it is.”', if: { notFlag: 'kcBlocked' }, req: PUSH_KONIG_LATE,
          lockText: 'Tell her how to say what she feels? You’ve never managed it once.',
          do: [PUSH, { bond: { konig: 3 } }],
          then: [
            'konig: Tell her what.',
            'player: You know what.',
            'König sits there long enough for the fridge to cycle twice.',
            { if: PROG,
              then: ['Then she gets up, ducks under the doorframe and goes.', { if: { notTrait: 'silence' }, then: ['Her boots go up the stairs towards the roof, not down.'] }],
              else: ['Then she gets up, ducks out under the noren and walks back towards Tracen, fast.'] },
          ] },
        { text: '“I was wrong before. Go and tell her.”', if: { flag: 'kcBlocked' }, req: PUSH_KONIG_LATE,
          lockText: 'You put that wall up. You don’t get to knock it down now.',
          do: [PUSH, { bond: { konig: 3 }, m: { worth: 1 } }],
          then: [
            'konig: Before.',
            'player: What I said. It was wrong.',
            'She looks at you the way she looks at a position she’s already seen through.',
            'konig: I know.',
            { if: PROG,
              then: ['Then she gets up, ducks under the doorframe and goes.'],
              else: ['Then she gets up, ducks out under the noren and walks back towards Tracen, fast.'] },
          ] },
        { text: 'Hold your hand out for the set.',
          then: ['She gives it back to you. You stand the two kings one square apart. She looks at them for a while, then sets up the other thirty pieces and beats you in twenty moves without a word.'] },
        { text: '“She’s going home, Zugzwang. Let her.”', do: { flags: { kcBlocked: true }, m: { worth: -1 } },
          then: ['konig: Yes.', 'She takes the set with her when she goes.'] },
      ] },
    ],
  },

  // ═════════════════════════ BREAKING THEM UP (the Program) ═════════════════════════
  // Caviar's fear of the papers is the lever. She only believes it from someone she trusts.
  {
    id: 'luft.kc.break', trigger: 'turn', group: 'kcArc', priority: 31, chance: 0.5,
    when: { all: [PROG, BOTH, KC_ON, since('kcTogetherAt', 2), { bond: 'caviar', gte: 30 },
      { any: [{ calYear: 2003 }, { all: [{ calYear: 2004 }, { turn: { lte: 22 } }] }] }] },
    title: 'FRONT PAGE', sub: 'Room 214 · between the beds',
    beats: [
      'Caviar is sitting on the floor of 214 between the beds again. She hasn’t needed to in weeks.',
      'caviar: Can I ask you about Bavaria? You have to tell me the truth. You’re the only one who will.',
      'caviar: König says there are papers there. They print what the Head of Estate does. Who she has dinner with.',
      'caviar: Will they print me?',
      { prompt: 'She’s holding on to her knees.', choice: [
        { text: '“Some. And König will stand in the doorway. You know she will.”', kind: true, do: { bond: { caviar: 4 }, castStress: { caviar: -10 } },
          then: ['caviar: She does do that.', 'caviar: Okay. Okay.', 'She stays another hour and talks about chickens.'] },
        { text: '“Probably. You’ll hate it. You’ll do it anyway.”', req: { meter: 'worth', gte: 35 },
          lockText: 'Tell her she’s brave? You can’t even say it about yourself.',
          do: { bond: { caviar: 3 }, m: { worth: 1 } },
          then: ['caviar: Like you and the gates.', 'player: Like me and the gates.'] },
        { text: 'Tell her exactly how bad it will be. Make it worse than it is.', req: { bond: 'caviar', gte: 45 },
          lockText: 'She’d go straight to König and ask. König would tell her the truth.',
          do: [{ flags: { kcBroken: true }, m: { worth: -3, fracture: 8, stress: 6 }, rel: { 'caviar:konig': -40 }, castStress: { caviar: 30 }, castMood: { caviar: -2, konig: -2 },
            linger: { stress: 2, turns: 4, label: 'What you told Caviar' }, queue: { id: 'luft.kc.broken.after', in: 1 } }, stampFx('kcBreakAt')],
          then: [
            'So you tell her.',
            'The photographers at the Institute gates on race days, with lenses as long as your arm. The magazines in Munich that put the house on the cover every month and the Head of Estate’s girl on page two.',
            'Half of it is true. You make the rest up as you go, and you’re good at it.',
            'Caviar doesn’t cry. She listens to all of it and nods, the way she listens to her dad.',
            'caviar: Thank you. For telling me. Nobody else would have.',
            'caviar: Sorry.',
          ] },
      ] },
    ],
  },
  {
    // Queued by FRONT PAGE, a turn later.
    id: 'luft.kc.broken.after', priority: 31, when: PROG,
    title: 'THE LAMP IS OFF', sub: 'Dorm B',
    beats: [
      'Caviar ended it on Tuesday, in the corridor outside their room. It took her about a minute. Afterwards she came and told you, as if you’d want to know it went all right.',
      'They still share a room. There isn’t another one free.',
      'The pink lamp is off now. Caviar sleeps with her torch under the covers. König sleeps with her desk lamp on, facing the wall.',
      '--',
      'At one in the morning König is in the doorway of 214.',
      { if: DEAF, then: ['She’s written it on a card already, and she holds it out while you read.'] },
      'konig: She said it was the papers.',
      'konig: She was never afraid of the papers. Not with me in the doorway.',
      'konig: Did she say anything to you.',
      { prompt: 'Your sister has never asked you a straight question at one in the morning before.', choice: [
        { text: '“No. Nothing.”', req: { not: { lied: 'konig' } }, lockText: 'Not to her. Not twice.',
          do: { lied: 'konig', m: { worth: -2 } },
          then: ['konig: Hm.', 'She goes. Under her door the line of the desk lamp stays on until morning.'] },
        { text: 'Tell her what you did.', do: { flags: { kcConfessed: true }, bond: { konig: -15 }, rivalry: { konig: 15 }, m: { fracture: 6, worth: 1 } },
          then: [
            'player: I told her what the papers would do to her. I made it worse than it is.',
            'König doesn’t move.',
            'konig: Why.',
            { if: { rivalry: 'konig', gte: 50 },
              then: ['player: Because you got everything else.'],
              else: ['player: I don’t know.'] },
            'konig: Get out.',
            'player: It’s my room.',
            'konig: Yes.',
            { if: DEAF,
              then: ['So she goes. You feel the door of her room go through the floor.'],
              else: [{ if: { flag: 'konigQuietBoots' },
                then: ['So she goes. You hear her all the way down the corridor. She’s pulled the rubber off her heels.'],
                else: ['So she goes. Her boots ring all the way down the corridor.'] }] },
          ] },
        { text: 'Say nothing.', do: { bond: { konig: -8 }, rivalry: { konig: 8 } },
          then: ['König reads it off your face, the way she reads a position.', 'konig: I see.'] },
      ] },
    ],
  },

  // ═════════════════════════ THE END OF 2004 ═════════════════════════
  // One of these three plays at the year's end (before the Program review), whatever Lüft did.
  {
    id: 'luft.kc.yearend.together', trigger: 'year_end', priority: 55,
    when: { all: [{ calYear: 2004 }, BOTH, { notFlag: 'kcBroken' }, { any: [{ flag: 'kcTogether' }, FATE_T] }] },
    title: 'THE AKADEMI FORM', sub: 'Late December 2004',
    beats: [
      { if: PROG,
        then: ['Three days before Christmas Caviar knocks on 214 with a form in her hand.'],
        else: ['Three days before Christmas Caviar comes into Mrs. Kanda’s with a form in her hand and sits at the counter.'] },
      // Nobody saw the roof: she tells it.
      { if: { notFlag: 'kcTogether' }, then: [
        'caviar: Before you read it. I have to tell you something. Sorry. It’s about König.',
        'caviar: She was explaining the kings again. They can’t stand next to each other, it’s illegal, there has to be one square between.',
        'caviar: And I said that’s a stupid rule.',
        'caviar: And I moved them both onto the same square. Sorry.',
        'caviar: And she said “Yes.”',
        'She puts her face in her hands and laughs into them.',
        { card: 'TOGETHER', sub: 'Zugzwang König · Black Caviar' },
        { do: { flags: { kcTogether: true, kcStage: 4 }, rel: { 'caviar:konig': 20 } }, silent: true },
        stamp('kcTogetherAt'),
        '--',
      ] },
      'It’s the Akademi form. Two pages, in German. König has filled in everything Caviar can’t read and left the signature line for her.',
      'caviar: My flight’s on the twenty-ninth. I’m still going. For a week. Then Bavaria.',
      'caviar: It needs a witness. Anyone will do. I wanted it to be you.',
      'She phones home first. She always does.',
      { if: DEAF,
        then: ['You can’t hear the call. You watch her face instead. It does about six things in four minutes, and the last one is a grin.'],
        else: ['You can hear her dad from where you’re standing. “About bloody time,” he says. Then her mum takes the phone and cries for a while, happily.'] },
      'caviar: They said yes. They said they knew in 2002. How did they know in 2002? I didn’t know in 2002.',
      'She signs it: Black Caviar, of Hunter Victorium, hails the Akademi of Königsstätten Bayern.',
      'Then she looks up at you, horrified.',
      'caviar: I’m going to be your house. Sorry. Is that weird?',
      { prompt: 'The pen’s still in her hand.', choice: [
        { text: '“Welcome to Königsstätten.”', do: { bond: { caviar: 4 } },
          then: ['She hugs you so hard the form crumples, and she has to flatten it out with the side of her hand.'] },
        { text: '“It’s the weirdest thing that’s ever happened to it.”', do: { bond: { caviar: 2 }, m: { stress: -2 } },
          then: ['caviar: Weirder than you?', 'player: Much.'] },
        { text: '“They ring the bells at half past four, you know.”', if: { notTrait: 'silence' }, do: { bond: { caviar: 2 } },
          then: [
            'caviar: König says she’s going to talk to them about that.',
            'player: Nobody talks to the bells.',
            'caviar: She said that too. Then she said she’d talk to them anyway.',
          ] },
      ] },
      'You sign under her name, as the witness.',
      { do: { flags: { kcTogether: true, kcStage: 4 } }, silent: true },
    ],
  },
  {
    id: 'luft.kc.yearend.apart', trigger: 'year_end', priority: 55,
    when: { all: [{ calYear: 2004 }, BOTH, NOT_YET, FATE_A] },
    title: 'THE LAST NIGHT', sub: 'Late December 2004',
    beats: [
      { if: PROG, then: [
        'On Caviar’s last night in Dorm B you knock two doors down, because she asked you to.',
        'Her side of the room is bare. The chickens have come off the wall and gone into an envelope, in order.',
        'The trunk is shut, and she’s sitting on it. König is at her desk with the board. She hasn’t moved a piece since you came in.',
        'caviar: I’m not going to cry. I decided.',
        'caviar: König, you have to keep the lamp. It doesn’t fit in the trunk. Sorry. You can throw it away.',
        'konig: No.',
        'Caviar gives König her mum’s Anzac recipe, the one on the back of a race card. König gives Caviar a pocket chess set.',
        'caviar: I can’t play.',
        'konig: Keep it anyway.',
        '--',
        'You sit with them until Caviar falls asleep on top of her trunk, still in her coat.',
        'König gets up, puts a blanket over her and turns the pink lamp on.',
        'Then she sits back down at the board. Two kings, one square apart. She doesn’t move either of them.',
        { prompt: 'It’s two in the morning.', choice: [
          { text: 'Sit with your sister.', do: { bond: { konig: 3 }, m: { stress: -2 } },
            then: ['You sit with her until it’s light. Neither of you says anything, and the lamp stays on.'] },
          { text: 'Go to bed.',
            then: ['At the door you look back. König is turning the white king over in her fingers, the way Mother did when she was thinking.'] },
        ] },
      ], else: [
        'On Caviar’s last night in Japan she brings König to Mrs. Kanda’s. She asked, and König came.',
        'König sits at the counter with her knees nearly up at her chin. Caviar talks the whole time. Mrs. Kanda gives them an egg each, which she has never once done for you.',
        'Caviar gives König her mum’s Anzac recipe, the one on the back of a race card. König gives Caviar a pocket chess set.',
        'caviar: I can’t play.',
        'konig: Keep it anyway.',
        'They walk back to Tracen together at eleven, in step. You watch them from the door all the way to the corner. Neither of them reaches for the other’s hand.',
        { do: { m: { stress: 2 } } },
      ] },
    ],
  },
  {
    id: 'luft.kc.yearend.broken', trigger: 'year_end', priority: 55,
    when: { all: [{ calYear: 2004 }, BOTH, { flag: 'kcBroken' }] },
    title: 'THE TWENTY-NINTH', sub: 'Late December 2004',
    beats: [
      { if: PROG,
        then: [
          'Caviar’s trunk has been packed for a week. Her flight isn’t until January.',
          'König has turned her desk lamp to face the wall.',
          'On the twenty-ninth Caviar comes to the door of 214 in her coat, as if she’s leaving tonight, and hugs you.',
        ],
        else: ['Caviar comes to Mrs. Kanda’s on the twenty-ninth, with her coat on and her bag over her shoulder, and hugs you at the door.'] },
      'caviar: Thank you. For being honest. Nobody else was.',
      'caviar: Will you make sure she eats? You don’t have to. Sorry. Will you?',
      { prompt: 'She’s waiting for an answer.', choice: [
        { text: '“I will.”', do: { bond: { caviar: 2 }, m: { worth: -1 } },
          then: ['caviar: Okay. Okay. Thank you.'] },
        { text: 'Tell her the truth. All of it.', req: { meter: 'worth', gte: 40 },
          lockText: 'And lose her as well? She still thinks you’re the honest one.',
          do: { flags: { kcToldCaviar: true }, bond: { caviar: -15 }, m: { worth: 2, stress: 6 } },
          then: [
            'You tell her. It takes about two minutes.',
            'Caviar listens to all of it standing in the doorway in her coat, with her hands in the pockets.',
            'caviar: Oh.',
            'caviar: I have to go. Sorry. I have to go.',
            'She doesn’t hug you again.',
          ] },
        { text: 'Say nothing. Let her go.',
          then: [{ if: PROG,
            then: ['She goes. In the morning the pink lamp is in the bin outside König’s door.'],
            else: ['She goes. You don’t watch her to the corner.'] }] },
      ] },
    ],
  },

  // ═════════════════════════ EVENINGS ═════════════════════════
  {
    id: 'luft.kc.eve.resign', pool: 'evening:caviar', once: true, priority: 1, chance: 0.6, card: false,
    when: { all: [PROG, { met: 'konig' }, stage(1), NOT_YET] },
    title: 'RESIGNS', sub: 'Caviar’s room',
    beats: [
      'Caviar and König are at the desk with the board between them. Caviar has white, and Caviar is winning, which can’t be right.',
      'You look closer. It isn’t. König has mate in two.',
      'Caviar checks the back of her hand, where she’s written how the knight moves, and puts her knight somewhere it can be taken for nothing.',
      'König stares at the knight.',
      'konig: I resign.',
      'caviar: I WON? I won! Sorry! I won!',
      'She runs down to the lobby to phone her parents.',
      'player: That was mate in two.',
      'konig: I know.',
      'player: For you.',
      'konig: I know.',
      { prompt: 'She starts putting the pieces away.', choice: [
        { text: '“You’ve never resigned a won game in your life.”', do: { rel: { 'caviar:konig': 3 }, bond: { konig: 1 } },
          then: ['konig: No.', 'She shuts the box.', 'konig: She looked happy.'] },
        { text: 'Set it back up and play it out.', do: { stats: { intelligence: 3 } },
          then: ['You play it out from the knight. She mates you in two.', 'konig: See.'] },
        { text: 'Go down and listen to Caviar tell her parents.', if: { notTrait: 'silence' }, do: { bond: { caviar: 2 }, m: { stress: -3 } },
          then: [
            'caviar: (into the receiver) I beat König! At chess! No, really! Dad, I did! She resigned!',
            'On the stairs behind you König stops, listens to the whole call, and goes back up without a sound.',
          ] },
      ] },
    ],
  },

  // ═════════════════════════ BAVARIA (hail house, 2005+) ═════════════════════════
  {
    id: 'luft.kc.post.bells', trigger: 'turn', group: 'kcPost', priority: 40,
    when: { all: [BAV_KC, { calYear: 2005 }, { seen: 'luft.post.house' }] },
    title: 'FIVE O’CLOCK', sub: 'The Institute · the training yard',
    beats: [
      'Caviar has known since November what the Akademi oath means: the training yard at dawn, in front of whoever’s awake. At half past four that’s two hundred squires. She’s been sick twice this week.',
      'This morning the bells don’t ring at half past four.',
      { if: DEAF,
        then: ['You wake at half past four out of habit and wait for the boots to come through the floor. Nothing does.'],
        else: ['You wake at ten past four like always and lie there waiting. Half past comes and goes in silence. You check your ears with a finger, twice.'] },
      'At ten to five you go down to the yard.',
      'It’s empty. The Head of Estate is standing in the middle of it in the dark, with Caviar beside her in a coat that comes down to her ankles.',
      { if: { met: 'linder' }, then: ['Linder is by the gate, checking the hinges for no reason.'] },
      'konig: Bells at five. Today only.',
      'The bells haven’t moved since 1948. Last night she pinned one note to the chapel door, in her square handwriting.',
      'Caviar says the oath in German. She practised it on the phone to her dad for a week, and her accent is pure Victoria.',
      { prompt: 'A rider needs someone at her shoulder to answer for her.', choice: [
        { text: 'Stand at her shoulder.', do: { bond: { caviar: 5 }, m: { honor: 3 } },
          then: ['You step up beside her. She grabs a handful of your sleeve and doesn’t let go until it’s over.', 'player: I answer for her.'] },
        { text: 'Leave it to Linder.', if: { met: 'linder' }, do: { bond: { linder: 2 } },
          then: ['linder: I answer for her.', 'He says it as if he’s been waiting all morning to.'] },
      ] },
      'konig: I hold your oath. I answer for you.',
      'Then, and it isn’t part of the oath:',
      'konig: Good.',
      '--',
      'At five the bells ring. Two hundred squires pour out into an empty yard and never find out what they missed.',
      'By breakfast the elders have sent König four pages about the bells. She folds them up and puts them under the short leg of the table at board twenty.',
      { do: { m: { stress: -4 } } },
      stamp('kcOathAt'),
    ],
  },
  {
    // Post-Program and 2005+: referenced, never described.
    id: 'luft.kc.post.lamp', trigger: 'turn', group: 'kcPost', priority: 34, chance: 0.5,
    when: { all: [BAV_KC, { seen: 'luft.kc.post.bells' }, since('kcOathAt', 3)] },
    title: 'LIGHTS OUT', sub: 'The Institute · the east corridor',
    beats: [
      'Two in the morning, and you’re in the corridor because you can’t sleep.',
      'There’s been a line of light under König’s door every night for three years. She started leaving the lamp on in Dorm B, for somebody who was scared of the dark.',
      'Tonight there isn’t one.',
      'You stand there a second longer than you should. Then you go back to bed, fast.',
      '--',
      'At twenty past four, on your way down to the yard, you pass König’s door just as Caviar comes out of it with her boots in her hand and her hair everywhere. She walks straight into you.',
      'caviar: Morning! Sorry! Morning.',
      'She’s wearing König’s shirt. It comes down past her knees.',
      'König is in the doorway behind her, already dressed, already looking at you from a great height.',
      'konig: Eureka.',
      'player: Zugzwang.',
      { prompt: 'Two squires have stopped dead on the stairs.', choice: [
        { text: 'Walk past and say nothing.', do: { m: { stress: -2 } },
          then: ['You keep your face completely still all the way down to the boot room. It nearly kills you.'] },
        { text: '“Lamp broken?”', do: { bond: { caviar: 1 }, rivalry: { konig: 1 } },
          then: [
            'konig: No.',
            'Caviar makes a noise like a kettle and vanishes into her own room. As far as you can tell, nobody’s slept in there for a month.',
          ] },
        { text: 'Tell the squires on the stairs to mind their own business.', do: { bond: { konig: 3 }, m: { honor: 1 } },
          then: ['They go. König watches them all the way down.', 'konig: Thank you.'] },
      ] },
    ],
  },
  {
    id: 'luft.kc.post.christmas', trigger: 'turn', group: 'kcPost', priority: 36,
    when: { all: [BAV_KC, { seen: 'luft.kc.post.bells' }, { month: 12 }] },
    title: 'MATE', sub: 'The Institute · Christmas',
    beats: [
      'Caviar’s parents fly in for Christmas. Melbourne to Munich is thirty hours, and they bring a cool box of Anzac biscuits that customs nearly confiscates.',
      'Her dad shakes König’s hand at the gate and calls her “mate”.',
      'Nobody has ever called König mate. You watch her decide not to mind.',
      'Her mum hugs you before she hugs Caviar.',
      '“So you’re Eureka,” she says, into your shoulder. “We named a hen after you. She’s grumpy. Best layer we’ve got.”',
      '--',
      'Dinner is in the Institute hall. König has had the long table cleared for the five of you.',
      'Her dad tests König on the chickens back home. She names all thirteen, in order of age.',
      'He laughs so hard he has to put his fork down.',
      { if: LOUD, then: [{ if: { met: 'khan' }, then: ['!! His laugh bounces off the ceiling, louder than Khan’s.'], else: ['!! His laugh bounces off the high ceiling of the hall.'] }] },
      '--',
      'Late, out on the terrace in the snow, König and Caviar’s dad stand side by side looking at the yard. She’s a head taller than him.',
      { if: DEAF,
        then: ['You can’t hear them from the door. You see König say something very short, and her dad laugh and slap her on the back, which nobody has done in her entire life.'],
        else: [
          'From the door you catch two words from your sister.',
          'konig: May I.',
          '“Took you long enough, mate,” he says, and slaps her on the back, which nobody has done in her entire life.',
        ] },
      'Indoors, Caviar is showing her mum the chess room and hasn’t noticed a thing.',
      { prompt: 'Her dad comes back in red to the ears and winks at you. He’s a terrible winker. It takes his whole face.', choice: [
        { text: 'Keep your mouth shut.', do: { bond: { konig: 4 } },
          then: ['You don’t say a word all evening. On the way up to bed König puts her hand on your shoulder for about a second.'] },
        { text: 'Ask him what she asked.',
          then: ['“Ask your sister,” he says.', 'You do. She doesn’t even slow down on the stairs.', 'konig: Chess.'] },
      ] },
      { do: { m: { stress: -6 }, bond: { caviar: 3 } } },
    ],
  },
  {
    // The second way to break them up: give the elders the reason they're asking for.
    id: 'luft.kc.post.elders', trigger: 'turn', group: 'kcPost', priority: 33,
    when: { all: [BAV_KC, { seen: 'luft.kc.post.bells' }, since('kcOathAt', 8)] },
    title: 'THE ELDERS ASK', sub: 'A letter under your door',
    beats: [
      'House paper, from the elders, addressed to the Duchess.',
      '~ “The elders ask the Duchess, as the Head of Estate’s nearest blood, for her view of Miss Black Caviar of Hunter Victorium, and of the attention she brings to the house.”',
      'They want a reason. One line from you and they’ll have it.',
      'Downstairs Caviar is teaching two squires her mum’s Anzac biscuits in the Institute kitchen. Her German is terrible. She apologises in it perfectly.',
      { prompt: 'There’s a pen on the desk.', choice: [
        { text: 'Write that she’s the best thing to happen to the house since Mother.', do: { bond: { konig: 4 }, m: { honor: -2, worth: 1 } },
          then: ['The elders don’t answer.', 'The next Sunday König gives you white at board twenty without being asked.'] },
        { text: 'Put the letter in the stove.',
          then: ['It burns slowly. House paper is thick.'] },
        { text: 'Write that she’s a liability. Sign it Duchess.', req: { any: [{ meter: 'honor', gte: 60 }, { rivalry: 'konig', gte: 60 }] },
          lockText: 'They’d never act on a letter from you. They sent your petitions back unread.',
          do: [{ flags: { kcBroken: true }, m: { honor: 5, worth: -4, fracture: 12, stress: 8 }, bond: { konig: -15 }, rivalry: { konig: 10 }, rel: { 'caviar:konig': -40 },
            linger: { stress: 2, turns: 6, label: 'The letter to the elders' } }, stampFx('kcBreakAt')],
          then: [
            'You write it in your best German. Half a page. You use the word Belastung twice.',
            'The elders meet on Thursday.',
            'On Friday a photographer from a Munich magazine is waiting at the Institute gate when Caviar comes back from the gallops. Nobody can tell you who told him she’d be there.',
            'On Saturday she’s gone.',
            'She leaves König a note. She leaves you a tin of Anzac biscuits with “Thank you for everything” on the lid in round handwriting.',
            '--',
            'On Sunday König sits at board twenty and plays both sides.',
            'konig: (not looking up) The elders quoted your letter.',
            'It’s the last thing she says to you for a month.',
          ] },
      ] },
    ],
  },
  {
    // 'apart' runs in Bavaria: Caviar writes from Victoria. König answers in one word.
    id: 'luft.kc.post.illegal', trigger: 'turn', group: 'kcPost', priority: 30,
    when: { all: [HOUSE, NOT_YET, { met: 'caviar' }, { month: { gte: 4 } }] },
    title: 'ILLEGAL', sub: 'The chess room · Sunday',
    beats: [
      'There’s a stack of postcards on König’s side of board twenty, all with koala stamps.',
      'Caviar has decided they’re playing postal chess. Every card has a move on it in round handwriting, and every move is illegal.',
      '~ “Horse to the middle one! Sorry if that’s wrong!! The chickens say hi. C.”',
      'König answers each one the day it comes: one word, “Illegal”, with the position drawn underneath, very neatly.',
      'player: She just wants a letter, Zugzwang.',
      'konig: I do write back.',
      'player: One word.',
      'konig: It’s the right word.',
      { prompt: 'She squares the postcards into a stack.', choice: [
        { text: '“Write her a letter. A real one.”', req: { bond: 'konig', gte: 55 },
          lockText: 'Says the girl whose last real letter was a petition nobody answered.',
          do: { bond: { konig: 2 }, flags: { kcLetter: true } },
          then: ['konig: No.', 'On Monday the card she posts has two words on it. You don’t ask what the second one is.'] },
        { text: 'Leave it.',
          then: ['You play her at board twenty. She wins, and puts the newest postcard in her breast pocket instead of on the stack.'] },
      ] },
    ],
  },

  // ═════════════════════════ JAPAN (not the house, 2005+) ═════════════════════════
  {
    id: 'luft.kc.post.letter', trigger: 'turn', group: 'kcPost', priority: 30,
    when: { all: [JAPAN, KC_ON, { calYear: 2005 }, { month: { gte: 3, lte: 6 } }, { bond: 'caviar', gte: 20 }] },
    title: 'LUFTPOST', sub: 'An airmail envelope from Bavaria',
    beats: [
      'Round handwriting on the front, and a koala sticker over the flap.',
      '~ “The bells here ring at half past four!! König moved them to five for my oath. Just that once. The elders wrote her four pages about it.”',
      '~ “It snowed in March. She lent me the scarf back. It’s still too long.”',
      '~ “I said the oath in German. I practised on the phone to Dad for a week, and now he can say it too, and he does, at dinner.”',
      '~ “I don’t know how to write this without it being weird. I’m really happy. Is that okay to put in a letter? Mum says it is. Sorry.”',
      'At the bottom, in square upright handwriting, someone has added one word.',
      '~ “Eat. Z.”',
      { prompt: 'There’s an airmail form in the drawer.', choice: [
        { text: 'Write back.', do: { bond: { caviar: 3 }, m: { stress: -3 } },
          then: ['You write a page and a half about nothing. At the bottom you add one word for your sister: “No.”'] },
        { text: 'Keep it for later.',
          then: ['You put it in the drawer with the others. There aren’t any others yet.'] },
      ] },
    ],
  },
  {
    id: 'luft.kc.post.decoy', trigger: 'turn', group: 'kcPost', priority: 32,
    when: { all: [JAPAN, KC_ON, { fn: (ctx) => !!konigJp(ctx) }] },
    title: 'DECOY', sub: 'Fuchu',
    beats: [
      (ctx) => {
        const r = konigJp(ctx);
        if (!r) return ['König ran in Japan at the weekend, and Caviar came with her.'];
        const mine = ctx.state.career.races.at(-1);
        const ran = mine && mine.raceId === r.raceId && ctx.state.absTurn - mine.abs <= 1;
        return [
          `${r.place === 1 ? `König won the ${r.race}` : `König finished ${ord(r.place)} in the ${r.race}`} at the weekend. Caviar came with her.`,
          ...(ran ? [mine.place < r.place ? 'You were in it too, and you finished in front of her. She hasn’t mentioned it.' : 'You were in it too. You saw her back for most of it.'] : []),
        ];
      },
      { if: { hail: 'tracen' },
        then: ['On Monday they come to find you at Tracen. In the corridors the juniors flatten themselves against the walls for König, the way they always did.'],
        else: [{ if: { status: 'solo' },
          then: ['On Monday they come to find you at Mrs. Kanda’s. König has to fold herself in half to get under the noren.'],
          else: ['On Monday they climb the stairs to your room over the laundromat. König has to duck the whole way up.'] }] },
      'Caviar is in a cap and sunglasses.',
      'caviar: Nobody’s recognised me all weekend! Not once! I’m standing next to the tallest person in Japan. It’s the best disguise there is.',
      'konig: Decoy.',
      'caviar: She’s a decoy! She’s so good at it.',
      '--',
      'Caviar has a disposable camera and makes you take their picture.',
      'Through the viewfinder, König is looking at Caviar and Caviar is looking at the camera.',
      { prompt: 'Caviar wants one more.', choice: [
        { text: '“König. Look at the camera.”',
          then: ['konig: No.', 'You take it anyway. It comes out the same.'] },
        { text: 'Take it the way it is.', do: { bond: { caviar: 2, konig: 2 } },
          then: ['Two months later a print turns up in an airmail envelope. On the back, in round handwriting: “Your favourite!! Sorry. Mine too.”'] },
      ] },
      { do: { m: { stress: -4 } } },
    ],
  },

  // ═════════════════════════ AFTER THE BREAK ═════════════════════════
  {
    // She went home believing Lüft. This is what that costs.
    id: 'luft.kc.post.honest', trigger: 'turn', group: 'kcPost', priority: 30,
    when: { all: [ADULT, { flag: 'kcBroken' }, { seen: 'luft.kc.break' }, { notFlag: 'kcToldCaviar' }, { calYear: 2005 }, { month: { gte: 3, lte: 6 } }, { met: 'caviar' }] },
    title: 'HONEST', sub: 'A letter from Victoria',
    beats: [
      'Caviar’s handwriting is smaller than it used to be.',
      '~ “I’m home. The chickens are all fine. Dad’s built them a new house.”',
      '~ “I wanted to say thank you again for being honest with me. I think about it most days. You were right. I couldn’t have done it, I’d have made her miserable. Sorry. That’s not a nice thing to put in a letter.”',
      '~ “Is she eating? You don’t have to answer that.”',
      { if: { trait: 'depressed' }, then: ['You read it twice and put it face down on the desk.'] },
      { prompt: 'There’s an airmail form in the drawer.', choice: [
        { text: 'Write back about the weather.', do: { bond: { caviar: 2 }, m: { worth: -1 } },
          then: ['Two pages about the weather. You leave König out of it, and the truth with her.'] },
        { text: 'Write back and tell her what you did.', req: { meter: 'worth', gte: 40 },
          lockText: 'Then she’d know. She’s the last person who thinks you’re honest.',
          do: { flags: { kcToldCaviar: true }, bond: { caviar: -15 }, m: { worth: 2, stress: 5 } },
          then: ['It takes all night and four airmail forms.', 'She doesn’t write back.'] },
        { text: 'Don’t answer.',
          then: ['The letter goes in the drawer.'] },
      ] },
    ],
  },
];

// ───────────────────────── idle lines ─────────────────────────
const CHATTER = {
  konig: [
    { when: { all: [PROG, stage(1), NOT_YET] }, text: 'König trains at six now, never half past four. When you ask, she says “Efficient.” Six is also when Caviar trains.' },
    { when: { all: [PROG, { seen: 'luft.kc.scarf' }, NOT_YET] }, text: 'König is wearing the sapphire-and-gold scarf again. It’s far too warm for it, and both ends still reach her knees.' },
    { when: { all: [PROG, stage(2), NOT_YET] }, text: 'König asks you what Milo is. Then how you make it. Then, after a long pause, how many spoons.' },
    { when: { all: [PROG, KC_ON] }, text: 'König lets Caviar hold her hand in the corridor. Juniors still flatten themselves against the walls for her, and now they stare while they do it.' },
    { when: KC_ON, text: 'In the middle of a game König says “Caviar,” and then nothing else. It seems to be a complete thought.' },
    { when: BAV_KC, text: 'Sunday at board twenty. König plays you with Caviar asleep against her shoulder, and moves only with her left hand.' },
    { when: { all: [PROG, { flag: 'kcBroken' }] }, text: 'König plays both sides of the board now. She doesn’t turn it round to give you white.' },
    { when: { all: [HOUSE, NOT_YET, { met: 'caviar' }] }, text: 'There’s a bundle of envelopes with koala stamps in König’s desk drawer, under the house letters. You only know because she keeps checking it.' },
    { when: { all: [HOUSE, { flag: 'kcBroken' }] }, text: 'The lamp is on under König’s door every night again. Nobody in the Institute is scared of the dark.' },
  ],
  caviar: [
    { when: { all: [PROG, stage(1), NOT_YET] }, text: 'Caviar tells you König trains at six now too. “Isn’t that lucky?” It’s the fourth time she’s told you.' },
    { when: { all: [stage(2), NOT_YET, { calYear: { lte: 2004 } }] }, text: 'Caviar is learning German off a cassette. When you ask why, she says it’s a useful language, goes pink, and can’t name one use for it.' },
    { when: { all: [stage(2), NOT_YET, { calYear: { lte: 2004 } }] }, text: 'Caviar mentions König eleven times in twenty minutes. You count on your fingers under the table and run out.' },
    { when: { all: [PROG, KC_ON] }, text: 'Caviar holds König’s hand in the cafeteria queue, and apologises to the girl behind them for it.' },
    { when: { all: [PROG, KC_ON] }, text: 'Caviar tells you König said three sentences to her yesterday, in a row. She wrote them on the back of her hand. They’re still there.' },
    { when: BAV_KC, text: 'Caviar can say Entschuldigung nine different ways now, and uses every one of them on the squires.' },
    { when: BAV_KC, text: 'Caviar has found the one warm room in the Institute: the chess room on Sundays, at board twenty, next to König.' },
    { when: { all: [PROG, { flag: 'kcBroken' }] }, text: 'Caviar talks to you about everything except König, which takes some doing. They still share a room.' },
    { when: { all: [{ flag: 'kcBlocked' }, NOT_YET, { calYear: { lte: 2004 } }] }, text: 'Caviar asks if you’re all right. You’ve been a bit weird with her lately, she says. Sorry. It’s probably her.' },
  ],
};

export default {
  events: EVENTS,
  castLife: {
    konig: {
      goals: [
        { text: 'Teach Caviar the opposition. Properly this time.', when: { all: [PROG, stage(2), NOT_YET] } },
        { text: 'Move the bells. Once.', when: { all: [KC_ON, { calYear: 2004 }, { month: 12 }] } },
        { text: 'Keep the Munich photographers off the gallops.', when: BAV_KC },
      ],
      // One word. Only if Lüft had a hand in it.
      mail: [
        { id: 'k_kc_danke', text: 'Danke.', once: true, weight: 40, when: { all: [KC_ON, { flag: 'kcPushed' }, { seen: 'luft.kc.together' }] } },
      ],
      lines: {
        see: {
          caviar: [
            { text: '{a} moved her training to match {b}’s again, and called it efficient again.', when: { all: [PROG, stage(1), NOT_YET] } },
            { text: '{a} and {b} fell asleep over the same textbook. {a} woke first and didn’t move for an hour.', when: KC_ON },
            { text: '{a} walked {b} down to the payphone and held her hand through the gap in the booth door for the whole call.', when: { all: [PROG, KC_ON] } },
            { text: '{a} taught {b} the opposition again in the chess room. {b} still says it’s a stupid rule.', when: BAV_KC },
          ],
        },
      },
    },
    caviar: {
      invites: [
        { text: 'Caviar at your door at the Institute with two mugs of Milo: “König’s with the elders. Do you want to sit with me? You can say no!”', kind: 'visit', when: BAV_KC },
      ],
      goals: [
        { text: 'Work out why she can’t stop thinking about König. Probably the chess.', when: { all: [stage(2), NOT_YET, { calYear: { lte: 2004 } }] } },
        { text: 'Learn the Akademi oath in German before January.', when: { all: [KC_ON, { calYear: 2004 }] } },
        { text: 'Get through one Sunday in the chess room without saying sorry.', when: BAV_KC },
      ],
      mail: [
        { id: 'c_kc_umbrella', text: ['It’s raining!! Do you have a spare umbrella?', 'Sorry, never mind. König has one.'], once: true, when: { all: [PROG, stage(2), NOT_YET, { month: [6, 7] }] } },
        { id: 'c_kc_hi', text: ['König says hi!', 'She didn’t. She said “Eureka.” But she meant hi.'], cooldown: 24, when: KC_ON },
        { id: 'c_kc_cold', text: ['Is it always this cold here??', 'König lent me her coat. It goes down to my ankles. Sorry, I just wanted to tell somebody.'], once: true, when: { all: [BAV_KC, { month: [11, 12, 1, 2] }] } },
      ],
      lines: {
        see: {
          konig: [
            { text: '{a} taught {b} to make Anzac biscuits. {b} made forty-eight, all the same size.', when: { all: [stage(2), { calYear: { lte: 2004 } }] } },
            { text: '{a} knitted {b} gloves to go with the scarf. {b} is wearing both, indoors.', when: { all: [{ seen: 'luft.kc.scarf' }, { month: [11, 12, 1, 2] }] } },
            { text: '{a} phoned home and handed the receiver to {b}. {b} said one word to {a}’s dad, and he seemed to think it was plenty.', when: KC_ON },
          ],
        },
      },
    },
  },
  chatter: CHATTER,
  diary: [
    { id: 'd.kc.timetable', priority: 16, once: true, tone: 'warm', when: { seen: 'luft.kc.timetable' },
      text: 'Z. has moved her whole morning to six. SIX. The Institute couldn’t have got her off half past four with a court order. She says it’s efficient, Caviar says it’s lucky, and apparently I’m the only person in Dorm B with eyes.' },
    { id: 'd.kc.scarf', priority: 16, once: true, tone: 'warm', when: { seen: 'luft.kc.scarf' },
      text: 'Caviar knitted Z. a scarf in sapphire and gold “because she looked cold.” Two and a half metres of it. Z. came down to breakfast in it with both ends past her knees and nobody said a word, and I nearly choked on my rice..!' },
    { id: 'd.kc.umbrella', priority: 15, once: true, tone: 'warm', when: { seen: 'luft.kc.umbrella' },
      text: 'Z. and Caviar spent the whole walk pushing one umbrella back over each other until it ended up over the gap in the middle, and they both got soaked down one side. I was standing right there holding two umbrellas..!' },
    { id: 'd.kc.vigil', priority: 17, once: true, tone: 'flat', when: { all: [{ seen: 'luft.kc.vigil' }, { notFlag: 'kcBlocked' }] },
      text: 'Found Z. sitting up in her uniform at half one with Caviar asleep on her shoulder, and from the angle of her arm she hadn’t moved in hours, all so Caviar wouldn’t wake up. I keep thinking about Mother’s study with the clock gone out of it. I don’t know why that’s the thing.' },
    { id: 'd.kc.blocked', priority: 18, once: true, tone: 'dark', when: { all: [{ flag: 'kcBlocked' }, NOT_YET] },
      text: 'I did something tonight I’m not writing down. I’m writing down that I’m not writing it down, so I know I did it.' },
    { id: 'd.kc.together', priority: 22, once: true, tone: 'warm', when: { flag: 'kcTogether' },
      text: 'Kings can’t stand next to each other, it’s illegal, S. taught us that before we could read, and Caviar said that’s a stupid rule and put them on the same square. Two years of chess lessons and THAT’S what went in..! I laughed about it all through training. I’m happy for them. Mostly. Hell, I am.' },
    { id: 'd.kc.broken', priority: 20, once: true, tone: 'dark', when: { all: [{ flag: 'kcBroken' }, { seen: 'luft.kc.break' }] },
      text: 'Caviar thanked me for being honest with her, and then she said sorry. To me.' },
    { id: 'd.kc.apart', priority: 16, once: true, tone: 'flat', when: { seen: 'luft.kc.yearend.apart' },
      text: 'Caviar’s gone home. Z. kept the pink lamp. It doesn’t go with a single thing she owns, and she leaves it on all night anyway.' },
    { id: 'd.kc.bells', priority: 18, once: true, tone: 'warm', when: { seen: 'luft.kc.post.bells' },
      text: 'The bells rang at five this morning, first time since 1948, because my sister pinned one note to the chapel door. Caviar was sick twice this week over the oath and then said the whole thing in German, in that accent. At the end Z. said “Good.” That isn’t in the oath, I swore the same oath in the same yard, it is NOT in there..!' },
    { id: 'd.kc.lamp', priority: 18, once: true, tone: 'warm', when: { seen: 'luft.kc.post.lamp' },
      text: 'No light under Z.’s door last night. That’s all I’m writing about that, ever.' },
    { id: 'd.kc.christmas', priority: 18, once: true, tone: 'warm', when: { seen: 'luft.kc.post.christmas' },
      text: 'Caviar’s dad called Z. “mate” and slapped her on the back and she LET him. Her mum hugged me before her own daughter. There’s a grumpy hen in Victoria named after me, best layer they’ve got, apparently. I don’t know what to do with any of this, so it’s going in here.' },
    { id: 'd.kc.elders', priority: 20, once: true, tone: 'dark', when: { all: [{ flag: 'kcBroken' }, { seen: 'luft.kc.post.elders' }] },
      text: 'Belastung. I used it twice. I was proud of the grammar.' },
    { id: 'd.kc.decoy', priority: 15, once: true, tone: 'warm', when: { seen: 'luft.kc.post.decoy' },
      text: 'They came to see me! Z. stood in my doorway like a wardrobe and nobody in Fuchu looked at Caviar once, which Caviar says makes Z. the best disguise she’s ever had. Z. said “Decoy,” like it’s her job title now.' },
  ],
  voice: [
    { text: 'She moved her whole morning for that girl. She never moved a minute for you.', after: ['konig'], when: { all: [stage(1), NOT_YET, { calYear: { lte: 2004 } }] } },
    { text: 'She’s talking about your sister again. Count them.', after: ['caviar'], when: { all: [stage(2), NOT_YET, { calYear: { lte: 2004 } }] } },
    { text: 'Even your sister found somebody. Even her.', after: ['konig'], when: KC_ON },
    { text: 'Look at her. Happy. It doesn’t suit her. It does, though.', after: ['konig'], when: KC_ON },
    { text: 'You did that. Smile at her.', after: ['caviar'], when: { all: [{ flag: 'kcBlocked' }, NOT_YET] } },
    { text: 'She thanked you. She actually thanked you.', after: ['caviar'], when: { all: [{ flag: 'kcBroken' }, { seen: 'luft.kc.break' }] } },
    { text: 'Ask her why the lamp’s on. Go on. You know why.', after: ['konig'], when: { flag: 'kcBroken' } },
  ],
};
