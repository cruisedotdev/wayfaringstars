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
        then: ['You’re out on the track at six because you can’t sleep past five anymore.'],
        else: ['You’re out on the track at six because the radiator in 214 started knocking at five, every knock straight into your back teeth.'] },
      'König is already out there. At six.',
      'Your sister has been up at half past four every morning since she was eight. That’s when the bells ring at the Institute, the house’s school in Bavaria.',
      'Caviar is stretching by the rail. She trains at six because the photographers aren’t up yet.',
      'König jogs past her, turns at the rail, and stretches the same hamstring, right next to her.',
      'trainer: (on the rail, stopwatch running) Your sister’s changed her slot, kid. Six to eight, every morning. Her trainer was on the phone to Bavaria about it for an hour.',
      'player: Why?',
      'trainer: She says six is more efficient. Her word, not mine.',
      'Your sister has never moved her timetable for anybody, and now she’s moved her whole morning to the one slot with Caviar in it.',
      { prompt: 'Caviar spots you and waves with both hands.', choice: [
        { text: 'Ask König.',
          then: [
            'player: Efficient?',
            'konig: (to the hamstring, not to you) Yes.',
            'player: Dude, you ran through a fever to keep four-thirty.',
            'konig: Twice. And now six. Six is more efficient.',
            'She goes back to the hamstring. Caviar switches legs, and König switches to match, on the same count, without looking.',
          ] },
        { text: 'Ask Caviar if she’s noticed.', do: { bond: { caviar: 1 } },
          then: [
            'caviar: Noticed what? Oh! König! Isn’t it lucky? Her slot moved to mine!',
            'caviar: I used to hate it out here in the dark. Now she’s here. She doesn’t say much, but she’s here.',
            'player: Yeah. Real lucky.',
            'caviar: Isn’t it? Sorry, I’m talking heaps. Go! Run!',
          ] },
        { text: 'Run your laps and keep your mouth shut.', do: { stats: { stamina: 2 } },
          then: ['Every time you come around they’re stretching in step. Caviar does all the talking, and König nods along to every word. You’ve never seen her do that for anybody.'] },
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
      'Caviar has been knitting on the floor of 214 all week, between the beds, because she can’t do it in her own room with König in it.',
      'It’s a scarf. It’s two meters long already, and she says it needs another half.',
      'Sapphire and gold, in stripes as wide as your hand.',
      'player: Those are house colors.',
      'caviar: Are they? Whose?',
      'player: Königsstätten. Hers. Mine, kind of.',
      'caviar: Oh! I didn’t know! I just picked the ones she looks nice in.',
      'caviar: She looked cold. On the track at six her ears go all red at the tips. So I thought, a scarf. Lola taught me, my mum’s mum. I’ve only made one before, for Dad. He still wears it, and it’s awful.',
      { prompt: 'She holds up the gold end for you to check.', choice: [
        { text: '“In Bavaria you’d be engaged by now.”', do: { bond: { caviar: 2 }, rel: { 'caviar:konig': 3 } },
          then: [
            'caviar: W-What?',
            'caviar: That’s not true. Is it true? Sorry. Is it..?',
            'player: No. Dude, no.',
            'caviar: Oh…',
            'For about a second she sounds disappointed. She hears it too, goes red to the tips of her ears, and goes back to her knitting.',
          ] },
        { text: 'Help her with the tassels.', do: { bond: { caviar: 3 }, m: { stress: -2 } },
          then: [
            'You do the gold tassels and she does the blue.',
            { if: { met: 'khan' }, then: ['Khan blesses each one from her bed as you finish it, in a whisper. For the gold ones she pulls a hair out of her own braid and ties it into the knot, and says anyone who unpicks it will go blind. Caviar goes pale, and thanks her for every single one.'] },
          ] },
        { text: '“She doesn’t get cold.”', do: { rel: { 'caviar:konig': 2 } },
          then: ['caviar: Everyone gets cold! She just doesn’t say. She goes red and keeps running. Somebody has to notice.'] },
      ] },
      '--',
      'Two weeks later König comes down to breakfast in it. Both ends hang past her knees.',
      'She wears it all through March. In May she wears it in the paddock at Kyoto, where the runners parade before the race, and the papers print a photo of it.',
      'It’s twenty-four degrees.',
      'Nobody says a word to her face. Your sister has worn exactly what the house told her to since she was five, and now she wears a scarf Caviar knitted on your floor.',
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
        then: ['It’s tsuyu, the rainy season, and it’s rained for nine days straight. You’re under the eaves of the main building, waiting for it to ease off.'],
        else: ['It’s tsuyu, the rainy season, and it’s rained for nine days straight. You’re under the awning of Mrs. Kanda’s noodle shop, where you live upstairs, when they come up the street.'] },
      'König and Caviar are sharing König’s umbrella, which is black and huge.',
      'König holds it over Caviar. Caviar pushes the handle back over König. König moves it back, and Caviar pushes it back again.',
      'In the end it sits in the middle, and they walk off in step with one shoulder each out in the rain.',
      'Your sister has never shared anything with anybody, not a bench, not a towel. You’ve never seen her do this.',
      { if: { met: 'khan' },
        then: ['You’re holding two umbrellas. One of them is Khan’s.'],
        else: ['You’re holding two umbrellas. You always carry a spare in June.'] },
      '--',
      { if: PROG,
        then: ['Ten minutes later you find them in the lobby, dripping side by side on the mat.'],
        else: ['At the corner they give up and come back to shelter under the awning next to you.'] },
      'König is soaked down her left side and Caviar down her right.',
      'caviar: It’s a really bad umbrella. Sorry, König. It’s a lovely umbrella! It just doesn’t work.',
      'konig: It works.',
      { prompt: 'They both turn to you, dripping.', choice: [
        { text: 'Hold out your spare.', do: { rel: { 'caviar:konig': 2 } },
          then: ['They both look at it.', 'konig: We have one. Two umbrellas is stupid.', 'caviar: We’re fine, honestly! Thanks, though. Sorry!'] },
        { text: '“You’re both idiots.”', do: { rel: { 'caviar:konig': 3 }, bond: { caviar: 1 } },
          then: [
            'konig: Explain.',
            'player: You spent five minutes pushing it back and forth, and now you’re both soaked, dude.',
            'konig: She kept moving it.',
            'caviar: Because it’s yours! You should be under your own umbrella. Sorry.',
            'konig: It’s my umbrella. I hold it where I like.',
            'caviar: Then hold it over you!',
            'konig: No.',
            'player: Go get changed, both of you. You’re dripping on my shoes.',
          ] },
        { text: 'Say nothing.', do: { m: { stress: -2 } },
          then: [{ if: { met: 'khan' },
            then: ['You leave them to drip and use Khan’s umbrella, which is lime green with a goddess printed on it.'],
            else: ['You leave them to drip. Neither of them notices you go.'] }] },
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
        then: ['Half past one in the morning. You can’t sleep, so you walk the corridor in your socks, out of habit. You couldn’t hear your boots now anyway.'],
        else: ['Half past one in the morning. You can’t sleep, so you walk the corridor in your socks.'] },
      'König and Caviar’s door is open a hand’s width, and the pink lamp is on, Caviar’s bedside lamp, because she’s scared of the dark.',
      'König is sitting up on her bed in her full uniform, the way she sat the night the news came about her mother. Caviar is asleep against her shoulder with a flashlight in her lap.',
      'From the angle of König’s arm, she hasn’t moved in hours.',
      { if: DEAF,
        then: [
          'She sees you in the doorway. With her free hand she takes a pencil and one of her chess score sheets off the desk, and writes on the back of it.',
          '~ “Don’t.”',
          'You write underneath: “Don’t what?”',
          '~ “Wake her.”',
          'After that she keeps writing, and you read it over her arm.',
        ],
        else: [
          'konig: (barely a breath) Don’t.',
          'player: (as low) Don’t what?',
          'konig: Wake her.',
        ] },
      '--',
      'You sit on the end of Caviar’s empty bed.',
      'konig: She came over at eleven. She said she couldn’t sleep.',
      'konig: She sleeps fine. She’s asleep four minutes after she gets into bed, every night. I’ve listened for two years. So she lied. She’s bad at it.',
      'player: Yeah. She is.',
      'konig: The blanket. Behind you. Her feet are cold.',
      'You pass it over. She tucks it around Caviar’s feet one-handed.',
      'konig: The elders wrote today. Grandmother added a line in the margin. A Head of Estate can’t afford a weakness.',
      'She looks down at Caviar’s head, then at you, waiting for you to tell her which weakness her grandmother meant.',
      { prompt: 'She won’t ask it twice.', choice: [
        { text: '“It isn’t a weakness, Koni’.”', req: PUSH_KONIG,
          lockText: 'She’s never listened to you once. Not about this. Forget it.',
          do: [PUSH, { bond: { konig: 4 }, rel: { 'caviar:konig': 8 } }],
          then: [
            'konig: No?',
            'player: Your mother had the clock taken out of her study the week I came home from the hospital, because the ticking hurt my head. She never said a word about it. Was that a weakness? Was she weak?',
            'König doesn’t answer.',
            'After a while she shifts her arm, very slowly, so Caviar’s head sits better on her shoulder, and you know your sister well enough to know that’s the only yes you’re ever going to get.',
            'konig: Go to bed, Eureka.',
          ] },
        { text: '“Your grandmother’s right.”', req: { rivalry: 'konig', gte: 40 },
          lockText: 'You don’t hate her that much. Not with her mother just buried.',
          do: [BLOCK, { m: { worth: -2 }, rivalry: { konig: 3 }, rel: { 'caviar:konig': -10 } }],
          then: [
            'player: You’re Head of Estate now. She goes home to Victoria next December. Do the math, Zugzwang.',
            'König looks at you until you look away.',
            'konig: Yes.',
            'She slides a hand under Caviar’s cheek, lifts her off her shoulder and lays her down on the pillow. Then she sits at her desk with her own lamp on for the rest of the night.',
            'In the morning Caviar is back on her own side of the room, and nobody tells her why. You feel awful about it.',
          ] },
        { text: 'Say nothing. Keep her company until it’s light.', do: { m: { stress: -3 }, bond: { konig: 2 } },
          then: [
            'Around four König’s arm starts to shake. She doesn’t move it.',
            'When the birds start, Caviar wakes up, sees whose shoulder she’s on, and goes scarlet.',
            'caviar: Oh no. Oh, no, sorry! Was I on you all night? Your arm! Sorry, König. Oh… hi, Lüft. Why are you here? Sorry!',
            'konig: It’s… cramp. It’s fine. Breakfast is at seven.',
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
      'caviar: I asked her and she said nothing. She always says nothing! You’re her sister. Don’t tell her I asked..!',
      'She’s gone before you can answer.',
      '--',
      { if: DEAF,
        then: ['Ten minutes later the door opens again, all the way.'],
        else: ['Ten minutes later, a second knock. This one shakes the frame.'] },
      { if: LOUD, then: ['!! König’s knock hits your ears.', 'Your tail puffs up.'] },
      'konig: Caviar. Christmas. What.',
      'konig: She says anything is fine. Anything isn’t a present. I can’t buy anything. That’s stupid.',
      'player: Dude. It’s ten at night.',
      { prompt: 'Your sister fills the doorway, waiting.', choice: [
        { text: 'Tell her Caviar just asked you the same thing.', do: { rel: { 'caviar:konig': 4 } },
          then: [
            'konig: The same thing.',
            'player: What you want for Christmas. Ten minutes ago. Same door.',
            'König looks down the corridor at her own door.',
            'konig: Why.',
            'She doesn’t wait for an answer. You watch her work it out. She goes back down the corridor and stands outside her own door for a while before she goes in.',
          ] },
        { text: 'Tell König: a flashlight. Tell Caviar, in the morning: Milo.', do: { rel: { 'caviar:konig': 3 }, bond: { caviar: 1, konig: 1 } },
          then: [
            'On Christmas morning König gives Caviar a big flashlight, so she’s never in the dark, and Caviar gives König a tin of Milo, the chocolate malt powder her mum posts from home.',
            'Caviar falls asleep that night holding the flashlight. König says the Milo is far too sweet, with the spoon still in her mouth, and has it every morning until March.',
          ] },
        { text: '“Nothing. She’d hate a fuss.” Tell Caviar the same.', do: { rel: { 'caviar:konig': 2 } },
          then: [
            'konig: Yes. Good.',
            'On Christmas morning they give each other nothing at all, and they’re so relieved about it they go for a walk in the snow that lasts three hours.',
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
        then: ['Nine o’clock, the lobby payphone, where Caviar calls home every night. Tonight she puts the receiver in your hand, already apologizing, and runs upstairs for another phone card.'],
        else: ['Caviar turns up at Mrs. Kanda’s with a handful of phone cards and walks you to the gray payphone across the road. Three sentences in, she hands you the receiver and runs to the konbini, the all-night store, for more.'] },
      'It’s her dad, in Victoria. He asks about your ears first. He always does.',
      'Then he covers the mouthpiece and says something to her mum, and you hear her say, “Go on, then.”',
      '“Listen, love,” he says. “This König. Tall girl. Your sister.”',
      'player: Caviar’s mentioned her.',
      'In the background her mum says, “Mentioned!”',
      '“Every night for two years,” he says. “König made her a Milo when she had the flu. König knows all eleven chooks by name. So we wondered. Her mum and I.”',
      'You can hear him deciding how to put it.',
      '“Is she a nice girl?”',
      'The line crackles right over the end of it.',
      'player: Sorry, is she a what?',
      '“A nice girl,” he says again, louder, and behind him: “Don’t shout down the phone at her, love, her ears!”',
      { prompt: 'The line hisses. In the background her mum has gone quiet.', choice: [
        { text: '“Tell Caviar to bring her home for Christmas.”', req: { bond: 'caviar', gte: 40 },
          lockText: 'You? Telling somebody’s family what to do? Look at yours.',
          do: [PUSH, { bond: { caviar: 3 } }],
          then: [
            'A long pause on the line.',
            '“Right,” he says. “Right you are, love.”',
            'When Caviar comes back with the cards she takes the receiver, listens, and goes pink right down her neck.',
            'caviar: (after she hangs up) Dad says I have to bring König home for Christmas. Why would he say that? She doesn’t even like Christmas!',
            'caviar: It’s forty degrees at home at Christmas. She’d melt! Sorry. Why would he say that?',
            'player: No idea, dude.',
          ] },
        { text: '“It’s not like that. They’re roommates.”', req: { any: [{ rivalry: 'konig', gte: 40 }, { bond: 'caviar', gte: 55 }] },
          lockText: 'Lie to her dad? He asked about your ears first. No.',
          do: [BLOCK, { m: { worth: -2, stress: 3 } }],
          then: [
            '“Oh,” he says. “Right. Well. We only wondered.”',
            'Her mum says something you don’t catch. It sounds like “Oh, but.”',
            'When Caviar comes back, her dad tells her to come straight home in December. They’ll have her room ready.',
            'She’s so pleased she hugs you.',
            // Not spite, then. Something else.
            { if: { rivalry: 'konig', lt: 40 }, then: ['~ You tell yourself it was for her sake. It wasn’t. You like her, maybe more than a friend should, and you’d rather she went home than went to Bavaria with your sister.'] },
          ] },
        { text: '“You should ask Caviar.”',
          then: ['“We have,” he says. “She says König’s her roommate.”', '“Twice a night,” says her mum.', 'Then Caviar comes pelting back with three more phone cards, out of breath, already saying sorry.'] },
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
        then: ['You’ve come up to the roof every night since you got involved, mostly to see what happens.'],
        else: ['At eleven at night the roof is the only quiet place in Dorm B. You come up most nights.'] },
      { if: { meter: 'alcohol', gte: 40 }, then: ['There’s a can of beer in your hand from the machine behind the dorm. Up here there usually is.'] },
      'Tonight the hatch opens behind you. König climbs out first, then turns and holds it for Caviar.',
      'You get behind the water tank before either of them sees you. The hatch is the only way down.',
      '~ Oh, for fuck’s sake.',
      'Caviar has a blanket. König has a magnetic pocket chess set.',
      'They sit on the blanket with the board between them. Under the roof light you can see it from where you are: two kings, one square apart, and nothing else.',
      { if: DEAF, then: [
        'You can’t hear them from behind the tank, but you know the shape of the word on your sister’s mouth. Your stepmother said it at the board every Sunday.',
        '~ Opposition: two kings can’t stand side by side, so they face off with one square between, and whoever moves first gives way.',
        'König points at the kings, then at the empty square between them.',
        'Caviar frowns at the board.',
        'Then she picks up both kings and puts them down on the same square.',
      ], else: [
        'konig: Opposition.',
        'konig: The kings can’t stand next to each other. It’s illegal. So they stand like this, one square between. Whoever has to move first gives way. Mother made us play it every Sunday.',
        'caviar: You told me. Three times. I wrote it on my hand.',
        'konig: Four.',
        'Caviar frowns at the board.',
        'caviar: Well, it’s a stupid rule.',
        'She picks up both kings and puts them down on the same square.',
      ] },
      '--',
      'König looks at the board, then at Caviar.',
      'It goes on so long that both your legs go to sleep behind the tank.',
      { if: DEAF, then: ['König’s mouth makes one short word. You know that one too.'], else: ['konig: Yes.'] },
      'Caviar kisses her. Or König kisses Caviar. From behind the water tank you can’t tell.',
      'Your sister has never done a thing she wasn’t told to, and she just said yes. You’re so happy for her you could throw up.',
      { card: 'TOGETHER', sub: 'Zugzwang König · Black Caviar' },
      { do: { flags: { kcTogether: true, kcStage: 4 }, rel: { 'caviar:konig': 20 }, castMood: { caviar: 2, konig: 1 } }, silent: true },
      stamp('kcTogetherAt'),
      '--',
      { prompt: 'You’re still behind the water tank. They show no sign of leaving.', choice: [
        { text: 'Wait them out.', do: { m: { energy: -6, stress: -4 } },
          then: [
            'They stay until one. Caviar names the stars for König, the ones over Victoria you can’t see from Tokyo, and König lets her.',
            'When the hatch finally shuts behind them you climb down with no feeling in either foot.',
          ] },
        { text: 'Cough.', do: { bond: { konig: 2, caviar: 2 } },
          then: [
            'Caviar jumps and knocks the blanket off the roof.',
            'konig: Eureka.',
            'player: Hey. The hatch is the only way down.',
            'konig: How long.',
            'player: Since the kings.',
            'konig: …Hm.',
            { if: { meter: 'alcohol', gte: 40 }, then: [
              'Her eyes go to the can by your foot, then back to your face.',
              { do: { suspicion: { konig: 1 } }, silent: true },
            ] },
            'caviar: Sorry! We didn’t know! Oh, goddesses. Sorry!',
            'You go down first. Somebody has to fetch the blanket.',
          ] },
      ] },
      '--',
      'At breakfast Caviar can’t stop smiling. She apologizes to the girl at the toaster for nothing at all.',
      { if: { seen: 'luft.kc.scarf' },
        then: ['König is at the far end of the table, eating, with the scarf on.'],
        else: ['König is at the far end of the table, eating, bolt upright.'] },
      'Under the table their boots are touching, and you nearly choke on your rice, because your sister doesn’t touch anybody.',
      'konig: (without looking up) Don’t.',
      { prompt: 'Your sister has seen your face.', choice: [
        { text: 'Don’t.',
          then: ['You eat your rice and say nothing. You have to bite the inside of your cheek to manage it.'] },
        { text: '“Finally.”', do: { bond: { konig: 2 } },
          then: [
            'konig: Finally?',
            { if: { seen: 'luft.kc.timetable' },
              then: ['player: Since the timetable. You moved your whole morning for her.', 'König puts her chopsticks down.', 'konig: Six is efficient.', 'caviar: You said it was the light! Was it not the light?', 'konig: Eat your breakfast.'],
              else: [{ if: { seen: 'luft.kc.scarf' },
                then: ['player: Since the scarf, Zugzwang.', 'König looks down at the scarf she’s wearing.', 'konig: It was cold.', 'player: It was May, dude. In Kyoto.', 'konig: Eat your rice.'],
                else: ['player: Since about the first week.', 'konig: No.', 'caviar: (very small) It was a bit, though. Sorry. It was a bit.'] }] },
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
        else: ['At closing time König ducks under the noren at Mrs. Kanda’s, the cloth curtain over the door, sits down at the counter and opens a magnetic pocket chess set next to the soy sauce.'] },
      'Two kings, one square apart. Nothing else on the board.',
      'konig: Victoria. How far.',
      'player: Nine thousand kilometers. About.',
      'konig: Hm.',
      'She moves the white king one square sideways, then back.',
      'konig: Her trunk’s been packed since Tuesday. She unpacks it every night to find her pajamas. It’s inefficient. I told her to leave the pajamas out. She said she’d forget them. She won’t. She’s never… She’s never forgotten anything.',
      { prompt: 'She closes the set and puts it in her pocket.', choice: [
        { text: '“Go and tell her. Whatever it is.”', if: { notFlag: 'kcBlocked' }, req: PUSH_KONIG_LATE,
          lockText: 'Tell her how to say it? You’ve never said yours once.',
          do: [PUSH, { bond: { konig: 3 } }],
          then: [
            'konig: Tell her what.',
            'player: You know what, Koni’. Don’t make me say it..!',
            'König doesn’t move for a long time.',
            { if: PROG,
              then: ['Then she gets up, ducks under the doorframe and goes.', { if: { notTrait: 'silence' }, then: ['Her boots go up the stairs towards the roof, not down.'] }],
              else: ['Then she gets up, ducks out under the noren and walks back towards Tracen, fast.'] },
          ] },
        { text: '“I was wrong before. Go and tell her.”', if: { flag: 'kcBlocked' }, req: PUSH_KONIG_LATE,
          lockText: 'You kept them apart. You don’t get to undo it now.',
          do: [PUSH, { bond: { konig: 3 }, m: { worth: 1 } }],
          then: [
            'konig: Before.',
            'player: What I said. About Victoria. It was wrong. I was being a dick.',
            'She looks at you for a while.',
            'konig: I know.',
            { if: PROG,
              then: ['Then she gets up, ducks under the doorframe and goes.'],
              else: ['Then she gets up, ducks out under the noren and walks back towards Tracen, fast.'] },
          ] },
        { text: 'Hold your hand out for the set.',
          then: ['She gives it to you. You stand the two kings one square apart. She looks at them a while, then sets up the other thirty pieces and beats you in twenty moves without a word.'] },
        { text: '“She’s going home, Zugzwang. Let her.”', do: { flags: { kcBlocked: true }, m: { worth: -1 } },
          then: ['konig: Yes.', 'She takes the set with her when she goes. You feel sick about it all night, and you don’t take it back.'] },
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
      'Caviar is sitting on the floor of 214 between the beds again, hugging her knees. She hasn’t needed to in weeks.',
      'caviar: Can I ask you about Bavaria? You have to tell me the truth. König just says “it’s fine.”',
      'caviar: König says there are papers there. They print what the Head of Estate does. Who she has dinner with.',
      'caviar: Will they print me?',
      { prompt: 'She’s holding on to her knees, hard.', choice: [
        { text: '“Some, Cavi’. But König will stand in the doorway with her arms folded, and nobody gets past that.”', kind: true, do: { bond: { caviar: 4 }, castStress: { caviar: -10 } },
          then: ['caviar: She does do that.', 'caviar: Okay. Okay. She really does.', 'She stays another hour and talks about chickens.'] },
        { text: '“Probably. You’ll hate it. You’ll do it anyway.”', req: { meter: 'worth', gte: 35 },
          lockText: 'Tell her she’s brave? You can’t even say it about yourself.',
          do: { bond: { caviar: 3 }, m: { worth: 1 } },
          then: ['caviar: Like you and the gates?', 'player: Yeah, kind of. Except I throw up first. You can skip that part.', 'caviar: I might not skip it! Sorry.'] },
        { text: 'Tell her exactly how bad it will be. Make it worse than it is.', req: { bond: 'caviar', gte: 45 },
          lockText: 'She’d ask König. König would tell her the truth. Don’t.',
          do: [{ flags: { kcBroken: true }, m: { worth: -3, fracture: 8, stress: 6 }, rel: { 'caviar:konig': -40 }, castStress: { caviar: 30 }, castMood: { caviar: -2, konig: -2 },
            linger: { stress: 2, turns: 4, label: 'What you told Caviar' }, queue: { id: 'luft.kc.broken.after', in: 1 } }, stampFx('kcBreakAt')],
          then: [
            'So you tell her.',
            'player: They wait outside the Institute gates on race days. Lenses as long as your arm. There’s a magazine in Munich that puts the house on the cover every month, and whoever the Head of Estate is seeing goes on page two. They’ll find your parents. They’ll find the chickens.',
            'Half of it’s true. You make up the rest as you go, and you’re good at it, and you know exactly what you’re doing.',
            'Caviar doesn’t cry. She listens to all of it and nods, the way she listens to her dad on the phone.',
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
      'Caviar ended it on Tuesday, in the corridor outside their room. It took her about a minute. Afterwards she came and told you it went all right. She thought you’d want to know.',
      'They still share a room. There isn’t another one free.',
      'The pink lamp is off. Caviar would rather sleep with a flashlight under the covers than leave it on in front of König. König sleeps with her desk lamp on, facing the wall.',
      '--',
      'At one in the morning König is in the doorway of 214.',
      { if: DEAF, then: ['She’s written it on a card already, and she holds it out while you read.'] },
      'konig: She said it was the papers.',
      'konig: She was never afraid of the papers. Not with me in the doorway. She told me so.',
      'konig: Did she say anything to you.',
      { prompt: 'Your sister is standing in your doorway at one in the morning, asking you a straight question.', choice: [
        { text: '“No. Nothing.”', req: { not: { lied: 'konig' } }, lockText: 'Not to her. Not twice.',
          do: { lied: 'konig', m: { worth: -2 } },
          then: ['konig: Hm.', 'She goes. When you get up at six, the line of her desk lamp is still showing under her door.'] },
        { text: 'Tell her what you did.', do: { flags: { kcConfessed: true }, bond: { konig: -15 }, rivalry: { konig: 15 }, m: { fracture: 6, worth: 1 } },
          then: [
            'player: I told her what the papers would do to her. I made it worse than it is. On purpose.',
            'König doesn’t move.',
            'konig: Why.',
            { if: { rivalry: 'konig', gte: 50 },
              then: ['player: Because you got everything else! You got the house and the name and your mother’s ring on a chain around your neck, and I got a plane ticket to Narita. And then you got her too.'],
              else: ['player: I don’t know. I don’t know, Zugzwang. I just did.'] },
            'konig: Get out.',
            'player: It’s my room.',
            'konig: Yes.',
            { if: DEAF,
              then: ['So she goes. A second later you feel the door of her room slam through the floor.'],
              else: [{ if: { flag: 'konigQuietBoots' },
                then: ['So she goes, and you hear every step to her door. She’s pulled off the rubber she glued over her heel plates for your ears.'],
                else: ['So she goes. Her steel heels ring on every step to her door.'] }] },
          ] },
        { text: 'Say nothing.', do: { bond: { konig: -8 }, rivalry: { konig: 8 } },
          then: ['König reads it off your face.', 'konig: I see.', 'She goes, and you sit on your bed knowing she’ll never ask you anything again.'] },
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
        then: ['Three days before Christmas, Caviar knocks on 214 with two pages held flat against her chest in both hands.'],
        else: ['Three days before Christmas, Caviar ducks into Mrs. Kanda’s, the noodle shop under your room, and sits down next to you at the counter with two pages in her hand.'] },
      // Nobody saw the roof: she tells it.
      { if: { notFlag: 'kcTogether' }, then: [
        'caviar: Before you read it, I have to tell you something. Sorry. It’s about König.',
        'caviar: She was explaining the kings again. They can’t stand next to each other, it’s illegal, there has to be a square in between.',
        'caviar: And I said that’s a stupid rule.',
        'caviar: So I picked them both up and put them on the same square. Sorry.',
        'caviar: And she said “Yes.”',
        'player: Yes to what?',
        'caviar: I don’t know! I didn’t ask! And then we… Sorry. You’re her sister. You don’t want the next bit.',
        'She puts her face in her hands and laughs into them, ears pink to the tips.',
        { card: 'TOGETHER', sub: 'Zugzwang König · Black Caviar' },
        { do: { flags: { kcTogether: true, kcStage: 4 }, rel: { 'caviar:konig': 20 } }, silent: true },
        stamp('kcTogetherAt'),
        '--',
      ] },
      'It’s the form for the Akademi, the house’s school in Bavaria, which everyone calls the Institute. Two pages in German. König has filled in everything Caviar can’t read and left the signature line for her.',
      'caviar: My flight’s on the twenty-ninth. I’m still going home for a week. Then Bavaria!',
      'caviar: It needs a witness. König says anyone will do. I wanted it to be you.',
      'player: Why me?',
      'caviar: Because you’re her sister! And you watched the whole thing. You saw it before I did. Before she did, even. Sorry. You must’ve thought I was so thick.',
      'player: Little bit.',
      'She phones home first. She always does.',
      { if: DEAF,
        then: ['You can’t hear the call, so you watch her face instead, and it goes worried, then pink, then wet, and settles on a grin so wide it pushes her ears back.'],
        else: ['Her dad’s so loud you wince from two steps away: “About bloody time!” Then her mum takes the phone and cries for a while, happily, calling her ‘anak’, Tagalog for ‘my child’, over and over.'] },
      'caviar: They said yes! They said they knew in 2002. How did they know in 2002? I didn’t know in 2002..!',
      'She signs it: Black Caviar, of Hunter Victorium, hails the Akademi of Königsstätten Bayern. Hailing is declaring, at graduation, who you’ll run for.',
      'Then she looks up at you, horrified.',
      'caviar: Wait. I’m going to be your house. Sorry! Is that weird? That’s weird.',
      { prompt: 'The pen’s still in her hand.', choice: [
        { text: '“Welcome to Königsstätten.”', do: { bond: { caviar: 4 } },
          then: ['She hugs you so hard the form crumples, and she has to flatten it out on her knee.'] },
        { text: '“It’s the weirdest thing that’s ever happened to it.”', do: { bond: { caviar: 2 }, m: { stress: -2 } },
          then: ['caviar: Weirder than you? Sorry! I didn’t mean it like that–', 'player: No, way weirder. They’ve had decades of tall, scary women in steel boots. Never one who says sorry.'] },
        { text: '“They ring the bells at half past four, you know.”', if: { notTrait: 'silence' }, do: { bond: { caviar: 2 } },
          then: [
            'caviar: König says she’s going to have a word with them about that.',
            'player: Nobody has a word with the bells.',
            'caviar: That’s what she said! Then she said she’d have a word with them anyway.',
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
        'Her side of the room is bare. The photos of her parents’ chickens have come off the wall and gone into one envelope, in order of age.',
        'The only thing still out is her pink plastic lamp, the one she’s slept next to since 2002 because she’s scared of the dark.',
        'She’s sitting on her shut trunk. König is at her desk with the chessboard, and she hasn’t moved a piece since you came in.',
        'caviar: I’m not going to cry. I decided.',
        'player: You decided..?',
        'caviar: Yes. König, you have to keep the lamp. It won’t fit in the trunk. Sorry. You can throw it away.',
        'konig: No.',
        'konig: It’s an ugly lamp. It stays on the desk.',
        'Caviar gives König her mum’s Anzac biscuit recipe, the oat-and-golden-syrup cookies from home, on the back of a race card. König gives Caviar the magnetic chess set she carries everywhere.',
        'caviar: But I can’t play!',
        'konig: Keep it anyway.',
        'caviar: I’ll write heaps. Every week. You don’t have to write back, I know you hate it. You can write one word! I’ll know what it means. Sorry. I’m doing the thing where I talk.',
        '--',
        'You sit with them until Caviar falls asleep on top of her trunk, still in her coat.',
        'König gets up, puts a blanket over her and turns the pink lamp on.',
        'Then she sits back down at the board. Two kings, one square apart, and nothing else. You want to shake her: your sister, who has never given up a won position in her life, sitting there letting the best thing she’s ever had get on a plane.',
        { prompt: 'It’s two in the morning.', choice: [
          { text: 'Sit with your sister.', do: { bond: { konig: 3 }, m: { stress: -2 } },
            then: ['You sit with her until the window goes gray. Around five she says one thing, under her breath.', 'konig: She snores. Every night since 2002. Louder than the fan.', 'Your sister can’t sleep without noise, and for three years her noise was Caviar. She means she doesn’t know how she’ll sleep without her.'] },
          { text: 'Go to bed.',
            then: ['At the door you look back. König is turning the white king over in her fingers, the way your stepmother did when she was stuck. You’ve got nothing that would help, so you go.'] },
        ] },
      ], else: [
        'On Caviar’s last night in Japan she brings König to Mrs. Kanda’s, the noodle shop under your room. She asked, and König came.',
        'König sits at the counter with her knees nearly up at her chin. Caviar talks the whole time. Mrs. Kanda gives them an egg each, which she has never once done for you, and you live upstairs.',
        'player: Dude. An egg?',
        'Caviar gives König her mum’s Anzac biscuit recipe, the oat cookies from home, on the back of a race card. König gives Caviar the magnetic chess set she carries everywhere.',
        'caviar: But I can’t play!',
        'konig: Keep it anyway.',
        'They walk back to Tracen at eleven, in step. You watch them all the way to the corner, and neither of them reaches for the other’s hand, and you want to run after them and shove them together, and you don’t.',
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
          'Caviar’s trunk has been packed for a week, and her flight isn’t until January.',
          'König sleeps with her desk lamp turned to the wall now, and Caviar with her flashlight under the covers.',
          'On the twenty-ninth Caviar comes to the door of 214 with her coat already on, and hugs you.',
          'Down the hall, somebody’s yelling that the hot water’s gone again.',
          'caviar: (over her shoulder) It goes at nine! Sorry!',
        ],
        else: ['Caviar comes into Mrs. Kanda’s on the twenty-ninth with her coat on and her bag over her shoulder, and hugs you at the door.', 'Mrs. Kanda yells through the hatch about the door and the cold.', 'caviar: Sorry! Shutting it!'] },
      'caviar: Thank you. For being honest. Nobody else was.',
      'caviar: Will you make sure she eats? She forgets when she’s thinking. She’ll sit at that board through dinner and say she isn’t hungry. She’s always hungry! Sorry. You don’t have to. Will you?',
      { prompt: 'She’s waiting for an answer.', choice: [
        { text: '“I will.”', do: { bond: { caviar: 2 }, m: { worth: -1 } },
          then: ['caviar: Okay. Okay. Thank you.', 'She hugs you again, and you let her, and you didn’t earn a second of it.'] },
        { text: 'Tell her the truth. All of it.', req: { meter: 'worth', gte: 40 },
          lockText: 'And lose her too? She thinks you’re the honest one. No.',
          do: { flags: { kcToldCaviar: true }, bond: { caviar: -15 }, m: { worth: 2, stress: 6 } },
          then: [
            'You tell her. It takes about two minutes.',
            'player: Half of it I made up. I don’t even know why. Maybe because she got everything, and I wanted one thing to go wrong for her. That’s all it was. I’m sorry, Caviar. I’m so fucking sorry.',
            'Caviar listens to all of it standing in the doorway in her coat, with her hands in the pockets.',
            'caviar: Oh.',
            'caviar: I have to go. Sorry. I have to go.',
            'She doesn’t hug you again.',
          ] },
        { text: 'Say nothing. Let her go.',
          then: [{ if: PROG,
            then: ['She goes. In the morning her pink lamp is sticking out of the bin outside their door, and you stand over it knowing you did that.'],
            else: ['She goes. You don’t watch her to the corner. You go upstairs and lie on your bed in your shoes.'] }] },
      ] },
    ],
  },

  // ═════════════════════════ EVENINGS ═════════════════════════
  {
    id: 'luft.kc.eve.resign', pool: 'evening:caviar', once: true, priority: 1, chance: 0.6, card: false,
    when: { all: [PROG, { met: 'konig' }, stage(1), NOT_YET] },
    title: 'RESIGNS', sub: 'Caviar’s room',
    beats: [
      'Caviar and König are at the desk with the board between them. Caviar has white, and Caviar is winning, which can’t possibly be right.',
      'You look closer. It isn’t. König has mate in two: two more moves and Caviar’s king is trapped, and Caviar has no idea.',
      'caviar: Sorry, is it two up and one across, or one up and two across?',
      'konig: Both.',
      'caviar: Both?! That’s not fair.',
      'Caviar checks the back of her hand, where she’s written how the knight moves, and puts her knight somewhere it can be taken for nothing.',
      'König stares at the knight.',
      'konig: I resign.',
      'caviar: I won?! I WON! Sorry! I won!',
      { if: LOUD, then: ['It goes straight through both your ears, and your teeth ache.'] },
      'She runs down to the lobby payphone to call her parents.',
      'player: Dude. That was mate in two.',
      'konig: I know.',
      'player: For you. You had her.',
      'konig: I can count, Eureka.',
      { prompt: 'She starts putting the pieces away.', choice: [
        { text: '“You’ve never resigned a won game in your life.”', do: { rel: { 'caviar:konig': 3 }, bond: { konig: 1 } },
          then: ['konig: No.', 'She shuts the box.', 'konig: She’s lost every game since October. On Thursday she cried about it in the bathroom.', 'konig: Don’t tell her.'] },
        { text: 'Set it back up and play it out.', do: { stats: { intelligence: 3 } },
          then: ['You play it out from the knight. She mates you in two.', 'konig: Two. You haven’t moved your bishop since move nine.'] },
        { text: 'Go down and listen to Caviar tell her parents.', if: { notTrait: 'silence' }, do: { bond: { caviar: 2 }, m: { stress: -3 } },
          then: [
            'caviar: (into the receiver) Dad! I beat König! At chess! No, really! She resigned! I don’t know what it means either!',
            'On the stairs behind you König has stopped halfway down. She listens to the whole call, then goes back up without a sound. You’d swear she only came down to hear Caviar be happy.',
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
      'Everyone who hails the house swears the oath, the vow to the Head of Estate and the house’s code, out loud in the training yard at dawn. At half past four that’s in front of two hundred squires. Caviar’s been sick twice this week.',
      'This morning the two bells don’t ring at half past four.',
      { if: DEAF,
        then: ['You wake at half past four out of habit and wait for two hundred pairs of boots to come through the floor. Nothing does.'],
        else: ['You wake at ten past four and lie there waiting for the bells, jaw clenched. Half past comes and goes in silence. You check your ears with a finger, twice, because for a second you honestly think you’ve gone deaf.'] },
      'At ten to five you go down to the yard.',
      'It’s empty. The Head of Estate is standing in the middle of it in the dark, with Caviar beside her in a coat that comes down to her ankles.',
      { if: { met: 'linder' }, then: ['Linder, her trainer, is by the gate, checking the hinges for no reason.'] },
      'konig: Bells at five. Today only.',
      'player: You moved the bells.',
      'konig: I’m Head of Estate. They’re my bells.',
      'The bells haven’t moved since 1948. Last night she pinned one note to the chapel door, in her square handwriting.',
      'caviar: (in a whisper) I told her not to! I said it’s tradition, and she said “I can,” and I said sorry. Sorry. I’m shaking. Is it cold? It’s so cold.',
      'Caviar says the oath in German. She practiced it over the phone to her dad for a week, and her accent is pure Victoria.',
      { prompt: 'Whoever swears needs someone at her shoulder to answer for her.', choice: [
        { text: 'Stand at her shoulder.', do: { bond: { caviar: 5 }, m: { honor: 3 } },
          then: ['You step up beside her. She grabs a fistful of your sleeve and doesn’t let go till it’s over.', 'player: I answer for her.'] },
        { text: 'Leave it to Linder.', if: { met: 'linder' }, do: { bond: { linder: 2 } },
          then: ['linder: I answer for her.', 'He says it a little too quickly. He must have been practicing it since four.'] },
      ] },
      'konig: I hold your oath. I answer for you.',
      'Then one more word, which isn’t in the oath. You swore the same oath in this yard as a kid.',
      'konig: Good.',
      '--',
      'At five the bells ring.',
      { if: LOUD, then: ['You get a hand over your right ear in time for the second bell. You never manage the first.'] },
      'Two hundred squires come out into the yard, and it’s already over.',
      'By breakfast the elders have sent König four pages about the bells. She folds them up and wedges them under the short leg of the table at board twenty.',
      { do: { m: { stress: -4 } } },
      stamp('kcOathAt'),
    ],
  },
  {
    // Post-Program and 2005+: referenced, never described.
    id: 'luft.kc.post.lamp', trigger: 'turn', group: 'kcPost', priority: 34, chance: 0.5,
    when: { all: [BAV_KC, { seen: 'luft.kc.post.bells' }, since('kcOathAt', 3)] },
    title: 'LIGHTS OUT', sub: 'The Institute · the top floor',
    beats: [
      'Two in the morning. You can’t sleep, so you climb two floors in your socks to walk past your sister’s door, like most nights.',
      'There’s been a line of light under it every night for three years, ever since she started leaving her lamp on in Dorm B for Caviar, who’s scared of the dark.',
      'Tonight there isn’t one.',
      'You stand there a second longer than you should before it clicks: Caviar doesn’t need a lamp if she isn’t sleeping alone. You go back down a lot faster than you came up.',
      '--',
      'At twenty past four Caviar comes running down the stairs from the top floor with her boots in her hand and her hair everywhere, and walks straight into you.',
      'caviar: Morning! Sorry! Morning.',
      'She’s wearing one of König’s shirts. It comes down past her knees.',
      'König is three steps up behind her, already dressed, looking down at you from a great height.',
      'konig: Eureka.',
      'player: Zugzwang.',
      'caviar: We were… it was chess! Very late chess. Sorry. Morning!',
      { prompt: 'Two squires on their way down have stopped dead on the stairs to stare.', choice: [
        { text: 'Walk past and say nothing.', do: { m: { stress: -2 } },
          then: ['You keep your face completely still all the way down to the boot room.'] },
        { text: '“Lamp broken?”', do: { bond: { caviar: 1 }, rivalry: { konig: 1 } },
          then: [
            'konig: No.',
            'Caviar squeaks and runs into her own room. The bed in there is made. Nobody’s slept in it for a month.',
          ] },
        { text: 'Tell the squires on the stairs to mind their own business.', do: { bond: { konig: 3 }, m: { honor: 1 } },
          then: ['They go. König watches them all the way down.', 'konig: Thank you.', 'konig: The tall one can run laps tonight. Until I say stop.'] },
      ] },
    ],
  },
  {
    id: 'luft.kc.post.christmas', trigger: 'turn', group: 'kcPost', priority: 36,
    when: { all: [BAV_KC, { seen: 'luft.kc.post.bells' }, { month: 12 }] },
    title: 'MATE', sub: 'The Institute · Christmas',
    beats: [
      'Caviar’s parents fly in for Christmas, thirty hours from Melbourne to Munich, with a cooler of Anzac biscuits, the oat cookies Caviar grew up on, which customs nearly confiscates.',
      'Her dad shakes König’s hand at the gate and calls her “mate.”',
      'Nobody in the history of the house has ever called König mate. You watch her decide, with her whole face, not to mind.',
      'Her mum hugs you before she hugs Caviar.',
      '“So you’re Eureka!” she says, into your shoulder. “We named a hen after you, love. She’s grumpy. Best layer we’ve got.”',
      'player: …Thanks?',
      '--',
      'Dinner is in the Institute hall. König has had the long table cleared, so the five of you sit at one end of forty meters of oak.',
      'Her mum spent the afternoon in the Institute kitchen, so there’s pancit, the Filipino noodles she makes for every family party.',
      'Her dad tests König on the chickens back home. She names all thirteen, in order of age.',
      'He laughs so hard he has to put his fork down.',
      { if: LOUD, then: [{ if: { met: 'khan' }, then: ['!! His laugh bounces off the high ceiling, louder than Khan’s ever got.'], else: ['!! His laugh bounces off the high ceiling of the hall.'] }] },
      '--',
      'Late, out on the terrace in the snow, König and Caviar’s dad stand side by side looking at the yard. She’s a head taller than him.',
      { if: DEAF,
        then: ['You can’t hear them from the door, but you know your sister’s mouth. Two words: May I. Her dad laughs and slaps her on the back, which nobody has done in her entire life.'],
        else: [
          'From the door you catch two words from your sister.',
          'konig: May I.',
          '“Took you long enough, mate,” he says, and slaps her on the back, which nobody has done in her entire life.',
        ] },
      'She just asked him for Caviar’s hand. You’d swear to it on the codex.',
      'Indoors, Caviar’s showing her mother the chess room and hasn’t noticed a thing.',
      { prompt: 'Her dad comes back in, red to the ears, and winks at you.', choice: [
        { text: 'Keep your mouth shut.', do: { bond: { konig: 4 } },
          then: ['You don’t say a word all evening. On the stairs up to bed, König puts her hand on your shoulder for about a second.', 'konig: Not a word. Not until I’ve asked her.'] },
        { text: 'Ask him what she asked.',
          then: ['“Ask your sister,” he says.', 'You do. She doesn’t even slow down on the stairs.', 'konig: Chess.', 'player: Dude.', 'konig: Chess, Eureka. Goodnight.'] },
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
      'House paper under your door, addressed to the Duchess, from the elders, the house’s old guard who advise the Head of Estate.',
      '~ “The elders ask the Duchess, as the Head of Estate’s nearest blood, for her view of Miss Black Caviar of Hunter Victorium, and of the attention she brings to the house.”',
      'They want Caviar gone, and they want a reason. One line from the Head of Estate’s own sister would do it.',
      'Downstairs Caviar is teaching two squires to make her mum’s Anzac biscuits, the oat cookies from home, in terrible German.',
      { prompt: 'There’s a pen on the desk.', choice: [
        { text: 'Write that she’s the best thing to happen to the house since your stepmother.', do: { bond: { konig: 4 }, m: { honor: -2, worth: 1 } },
          then: ['The elders don’t answer.', 'The next Sunday König gives you white at board twenty, the side that moves first, without being asked. She hasn’t since you were eight. Somebody showed her your letter.'] },
        { text: 'Put the letter in the stove.',
          then: ['House paper’s thick. It takes forever to burn.'] },
        { text: 'Write that she’s a liability. Sign it Duchess.', req: { any: [{ meter: 'honor', gte: 60 }, { rivalry: 'konig', gte: 60 }] },
          lockText: 'They sent your petitions back unread. They won’t read this either.',
          do: [{ flags: { kcBroken: true }, m: { honor: 5, worth: -4, fracture: 12, stress: 8 }, bond: { konig: -15 }, rivalry: { konig: 10 }, rel: { 'caviar:konig': -40 },
            linger: { stress: 2, turns: 6, label: 'The letter to the elders' } }, stampFx('kcBreakAt')],
          then: [
            'You write it in your best German, half a page. You use the word Belastung, a burden, twice.',
            'The elders meet on Thursday.',
            'On Friday a photographer from a Munich magazine is waiting at the Institute gate when Caviar comes back from the training track. Nobody can tell you who told him she’d be there.',
            'On Saturday she’s gone.',
            'She leaves König a note. She leaves you a tin of Anzac biscuits with “Thank you for everything” on the lid in round handwriting.',
            'She doesn’t know. She went home thinking you were on her side.',
            '--',
            'On Sunday König sits at board twenty and plays both sides, so there’s no seat for you.',
            'konig: (not looking up) The elders quoted your letter. Belastung. Twice.',
            'player: Zugzwang, I–',
            'konig: Don’t.',
            'It’s the last word she says to you for a month.',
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
      'There’s a stack of postcards on König’s side of board twenty, all from Victoria, all with koala stamps.',
      'Caviar has decided they’re playing postal chess, one move per letter. Every card has a move on it in round handwriting, and every move is illegal.',
      '~ “Umamusume to the middle one! Sorry if that’s wrong!! The chickens say hi. C.”',
      'König answers each one the day it comes: one word, “Illegal,” with the position drawn underneath, very neatly.',
      'player: Dude. She doesn’t care about the chess. She wants a letter.',
      'konig: I write back.',
      'player: One word! You write one word.',
      'konig: Her moves are illegal. What should I write? “Legal”?',
      { prompt: 'She squares the postcards into a stack.', choice: [
        { text: '“Write her a letter. A real one.”', req: { bond: 'konig', gte: 55 },
          lockText: 'You? Your last real letter was a petition nobody answered.',
          do: { bond: { konig: 2 }, flags: { kcLetter: true } },
          then: ['player: A real one. Pages. Tell her about the snow and the bells. She sends you a card every week from the other side of the planet, and she can’t even move the pieces.', 'konig: No.', 'On Monday the card she posts has two more words under “Illegal”: “Write more.” You have to go and stand in the corridor for a minute.'] },
        { text: 'Leave it.',
          then: ['You play her at board twenty. She wins, and slips the newest postcard into her breast pocket, and she’ll carry it all week and still write one word back, and you want to throw the board at her.'] },
      ] },
    ],
  },

  // ═════════════════════════ JAPAN (not the house, 2005+) ═════════════════════════
  {
    id: 'luft.kc.post.letter', trigger: 'turn', group: 'kcPost', priority: 30,
    when: { all: [JAPAN, KC_ON, { calYear: 2005 }, { month: { gte: 3, lte: 6 } }, { bond: 'caviar', gte: 20 }] },
    title: 'LUFTPOST', sub: 'An airmail envelope from Bavaria',
    beats: [
      'A letter from Caviar: round handwriting, a koala sticker, and LUFTPOST stamped in the corner. It’s German for airmail, and it’s nearly your name.',
      '~ “The bells here ring at HALF PAST FOUR!! König moved them to five for my oath, just that once. The elders wrote her four pages about it. She put them under a table leg.”',
      '~ “It snowed in March! She lent me the scarf back. It’s still too long.”',
      '~ “I said the oath in German. I practiced on the phone to Dad for a week, and now he can say it too, and he does, at dinner.”',
      '~ “I don’t know how to write this without it being weird. I’m really happy. Like, heaps. Is that okay to put in a letter? Mum says it is. Sorry.”',
      'At the bottom, in square upright handwriting, someone has added one word.',
      '~ “Eat. Z.”',
      'Your sister, from the other side of the world, in somebody else’s letter, telling you to eat. You laugh out loud, alone, and then your eyes sting.',
      { prompt: 'There’s an airmail form in the drawer.', choice: [
        { text: 'Write back.', do: { bond: { caviar: 3 }, m: { stress: -3 } },
          then: ['You write a page and a half about nothing. At the bottom you add one word for your sister: “No.”'] },
        { text: 'Keep it for later.',
          then: ['You put it in the drawer, to answer when you’ve got something to say.'] },
      ] },
    ],
  },
  {
    id: 'luft.kc.post.decoy', trigger: 'turn', group: 'kcPost', priority: 32,
    when: { all: [JAPAN, KC_ON, { fn: (ctx) => !!konigJp(ctx) }] },
    title: 'DECOY', sub: 'Fuchū',
    beats: [
      (ctx) => {
        const r = konigJp(ctx);
        if (!r) return ['König ran in Japan at the weekend, and Caviar flew over with her.'];
        const mine = ctx.state.career.races.at(-1);
        const ran = mine && mine.raceId === r.raceId && ctx.state.absTurn - mine.abs <= 1;
        return [
          `${r.place === 1 ? `König won the ${r.race}` : `König finished ${ord(r.place)} in the ${r.race}`} at the weekend, and Caviar flew over with her.`,
          ...(ran ? [mine.place < r.place ? 'You were in it too, and you finished in front of her. She hasn’t mentioned it, and you can tell she hates it.' : 'You were in it too. You saw the back of her white uniform for most of it.'] : []),
        ];
      },
      { if: { hail: 'tracen' },
        then: ['On Monday they come to find you at Tracen. In the corridors the juniors flatten themselves against the walls for König, the way they always did.'],
        else: [{ if: { status: 'solo' },
          then: ['On Monday they come to find you at Mrs. Kanda’s. König has to fold herself in half to get under the noren, the cloth curtain over the shop door.'],
          else: ['On Monday they climb the stairs to your room over the laundromat. König has to duck the whole way up.'] }] },
      'Caviar’s in a cap and huge sunglasses.',
      'caviar: Nobody’s recognized me all weekend! Not once! I’m standing next to the tallest person in Japan, and everybody looks at her. It’s the best disguise there is.',
      'konig: Decoy.',
      'caviar: She’s a decoy! She’s so good at it.',
      'konig: A man at Fuchū station asked me to sign his head.',
      'player: His what?',
      'konig: His head. He was bald. I signed it.',
      '--',
      'Caviar has a disposable camera and makes you take their picture.',
      'Through the viewfinder Caviar’s grinning at the camera, and König is looking down at Caviar.',
      { prompt: 'Caviar wants one more.', choice: [
        { text: '“König. Look at the camera.”',
          then: ['konig: No.', 'You take it anyway. When it’s developed, she’s still looking at Caviar.'] },
        { text: 'Take it the way it is.', do: { bond: { caviar: 2, konig: 2 } },
          then: ['Two months later a print turns up in an airmail envelope. On the back, in round handwriting: “Look at her face!! She says she was looking at a bird. There wasn’t a bird. Sorry.”'] },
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
      'She went home because you lied to her, and she’s thanking you, and saying sorry.',
      { if: { trait: 'depressed' }, then: ['You read it twice and put it face down on the desk. You can’t look at her handwriting.'] },
      { prompt: 'There’s an airmail form in the drawer.', choice: [
        { text: 'Write back about the weather.', do: { bond: { caviar: 2 }, m: { worth: -1 } },
          then: ['Two pages about the weather. You leave König out of it, and what you did.'] },
        { text: 'Write back and tell her what you did.', req: { meter: 'worth', gte: 40 },
          lockText: 'Then she’d know. She’s the last one who thinks you’re honest. No.',
          do: { flags: { kcToldCaviar: true }, bond: { caviar: -15 }, m: { worth: 2, stress: 5 } },
          then: ['It takes all night and four airmail forms.', '~ “There weren’t any photographers, not like I said. I made half of it up. I knew you’d believe me, because you trusted me. She’d have stood in the doorway every time. I’m so sorry.”', 'She doesn’t write back.'] },
        { text: 'Don’t answer.',
          then: ['The letter goes in the bottom of the drawer, under everything.'] },
      ] },
    ],
  },
];

// ───────────────────────── idle lines ─────────────────────────
const CHATTER = {
  konig: [
    { when: { all: [PROG, stage(1), NOT_YET] }, text: 'König trains at six now, never half past four. When you ask, she says “Efficient.” Six is also, by coincidence, when Caviar trains.' },
    { when: { all: [PROG, { seen: 'luft.kc.scarf' }, NOT_YET] }, text: 'König’s wearing the sapphire-and-gold scarf Caviar knitted her again. It’s far too warm for a scarf, and both ends still hang past her knees.' },
    { when: { all: [PROG, stage(2), NOT_YET] }, text: 'König asks you what Milo is, the chocolate malt Caviar drinks by the bucket. Then how you make it. Then, after a long pause, how many spoons.' },
    { when: { all: [PROG, KC_ON] }, text: 'König lets Caviar hold her hand in the corridor. Juniors still flatten themselves against the walls for her, and now they stare while they do it.' },
    { when: KC_ON, text: 'In the middle of a game König says “Caviar,” out of nowhere, and nothing else, and moves her rook.' },
    { when: BAV_KC, text: 'Sunday at board twenty. König plays you with Caviar asleep against her shoulder, and moves only with her left hand so she won’t wake her.' },
    { when: { all: [PROG, { flag: 'kcBroken' }] }, text: 'König plays both sides of the board by herself now, white and black. She doesn’t turn it around to give you a game anymore.' },
    { when: { all: [HOUSE, NOT_YET, { met: 'caviar' }] }, text: 'There’s a bundle of Caviar’s koala-stamped postcards in König’s desk drawer, under the house letters. You only know because she keeps checking it.' },
    { when: { all: [HOUSE, { flag: 'kcBroken' }] }, text: 'The light’s on under König’s door every night again. Caviar’s gone, and she still can’t turn it off.' },
  ],
  caviar: [
    { when: { all: [PROG, stage(1), NOT_YET] }, text: 'Caviar tells you König trains at six now too. “Isn’t that lucky?” It’s the fourth time she’s told you this week.' },
    { when: { all: [stage(2), NOT_YET, { calYear: { lte: 2004 } }] }, text: 'Caviar is learning German off a cassette. When you ask why, she says it’s a useful language, goes pink, and can’t name one use for it.' },
    { when: { all: [stage(2), NOT_YET, { calYear: { lte: 2004 } }] }, text: 'Caviar talks about König all through lunch, how she eats, how she folds her socks, then asks you why you’re grinning.' },
    { when: { all: [PROG, KC_ON] }, text: 'Caviar holds König’s hand in the cafeteria line, and apologizes to the girl behind them for it.' },
    { when: { all: [PROG, KC_ON] }, text: 'Caviar tells you König said three sentences to her yesterday, in a row! She wrote them on the back of her hand. They’re still there.' },
    { when: BAV_KC, text: 'Caviar can say Entschuldigung, German for sorry, about nine different ways now, and she uses every one of them on the squires.' },
    { when: BAV_KC, text: 'Caviar has found the one warm room in the Institute: the chess room on Sundays, at board twenty, next to König.' },
    { when: { all: [PROG, { flag: 'kcBroken' }] }, text: 'Caviar talks to you about the chickens and her mum’s knee, anything except König, and they still share a room.' },
    { when: { all: [{ flag: 'kcBlocked' }, NOT_YET, { calYear: { lte: 2004 } }] }, text: 'Caviar asks if you’re all right. You’ve been a bit weird with her lately, she says. Sorry. It’s probably her.' },
  ],
};

export default {
  events: EVENTS,
  castLife: {
    konig: {
      goals: [
        { text: 'Teach Caviar the rule about the two kings. Properly this time.', when: { all: [PROG, stage(2), NOT_YET] } },
        { text: 'Move the bells. Once.', when: { all: [KC_ON, { calYear: 2004 }, { month: 12 }] } },
        { text: 'Keep the Munich photographers off the training track.', when: BAV_KC },
      ],
      // One word. Only if Lüft had a hand in it.
      mail: [
        { id: 'k_kc_danke', text: 'Danke.', once: true, weight: 40, when: { all: [KC_ON, { flag: 'kcPushed' }, { seen: 'luft.kc.together' }] } },
      ],
      lines: {
        see: {
          caviar: [
            { text: '{a} moved her training to match {b}’s again, and called it efficient again.', when: { all: [PROG, stage(1), NOT_YET] } },
            { text: '{a} and {b} fell asleep over the same textbook. {a} woke first and didn’t move for an hour, so {b} wouldn’t wake.', when: KC_ON },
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
            { text: '{a} taught {b} to make Anzac biscuits, her mum’s oat cookies. {b} made forty-eight, all exactly the same size.', when: { all: [stage(2), { calYear: { lte: 2004 } }] } },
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
      text: 'Z. has moved her whole morning to six. SIX. The Institute couldn’t have gotten her off half past four with a court order. She says it’s efficient, Caviar says it’s lucky, and apparently I’m the only person in Dorm B with eyes.' },
    { id: 'd.kc.scarf', priority: 16, once: true, tone: 'warm', when: { seen: 'luft.kc.scarf' },
      text: 'Caviar knitted Z. a scarf in sapphire and gold “because she looked cold.” Two and a half meters of it. Z. came down to breakfast in it with both ends past her knees and nobody said a word, and I nearly choked on my rice..!' },
    { id: 'd.kc.umbrella', priority: 15, once: true, tone: 'warm', when: { seen: 'luft.kc.umbrella' },
      text: 'Z. and Caviar spent the whole walk pushing one umbrella back over each other until it ended up over the gap in the middle, and they both got soaked down one side. I was standing right there holding two umbrellas..!' },
    { id: 'd.kc.vigil', priority: 17, once: true, tone: 'flat', when: { all: [{ seen: 'luft.kc.vigil' }, { notFlag: 'kcBlocked' }] },
      text: 'Found Z. sitting up in her uniform at half past one with Caviar asleep on her shoulder, and from the angle of her arm she hadn’t moved in hours, all so Caviar wouldn’t wake up. I keep thinking about S. having the clock carried out of her study for me. I don’t know why that’s the thing. It just is.' },
    { id: 'd.kc.blocked', priority: 18, once: true, tone: 'dark', when: { all: [{ flag: 'kcBlocked' }, NOT_YET] },
      text: 'I did something tonight I’m not writing down. I’m writing down that I’m not writing it down, so I know I did it.' },
    { id: 'd.kc.together', priority: 22, once: true, tone: 'warm', when: { flag: 'kcTogether' },
      text: 'Kings can’t stand next to each other, it’s illegal, S. taught us that before we could read, and Caviar said that’s a stupid rule and put them on the same square. Two years of chess lessons and THAT’S what went in..! I laughed about it all through training. I’m happy for them. Mostly. Hell, I am.' },
    { id: 'd.kc.broken', priority: 20, once: true, tone: 'dark', when: { all: [{ flag: 'kcBroken' }, { seen: 'luft.kc.break' }] },
      text: 'Caviar thanked me for being honest with her, and then she said sorry. To me.' },
    { id: 'd.kc.apart', priority: 16, once: true, tone: 'flat', when: { seen: 'luft.kc.yearend.apart' },
      text: 'Caviar’s gone home. Z. kept the pink lamp. It doesn’t go with a single thing she owns, and she leaves it on all night anyway. I think that’s her saying she misses her.' },
    { id: 'd.kc.bells', priority: 18, once: true, tone: 'warm', when: { seen: 'luft.kc.post.bells' },
      text: 'The bells rang at five this morning, first time since 1948, because my sister pinned one note to the chapel door. Caviar was sick twice this week over the oath and then said the whole thing in German, in that accent. At the end Z. said “Good.” That isn’t in the oath, I swore the same oath in the same yard, it is NOT in there..!' },
    { id: 'd.kc.lamp', priority: 18, once: true, tone: 'warm', when: { seen: 'luft.kc.post.lamp' },
      text: 'No light under Z.’s door last night. That’s all I’m writing about that, ever.' },
    { id: 'd.kc.christmas', priority: 18, once: true, tone: 'warm', when: { seen: 'luft.kc.post.christmas' },
      text: 'Caviar’s dad called Z. “mate” and slapped her on the back and she LET him. Her mum hugged me before her own daughter. There’s a grumpy hen in Victoria named after me, best layer they’ve got, apparently. I don’t know what to do with any of this, so it’s going in here.' },
    { id: 'd.kc.elders', priority: 20, once: true, tone: 'dark', when: { all: [{ flag: 'kcBroken' }, { seen: 'luft.kc.post.elders' }] },
      text: 'Belastung. I used it twice. I was proud of the grammar.' },
    { id: 'd.kc.decoy', priority: 15, once: true, tone: 'warm', when: { seen: 'luft.kc.post.decoy' },
      text: 'They came to see me! Nobody in Fuchū looked at Caviar once all weekend, because everybody was looking at Z., and Caviar says that makes Z. the best disguise she’s ever had. Z. just said “Decoy.” I think she’s proud of it..!' },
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
