// Zugzwang König's career: romance (docs/konig/BRIEF.md §5 F; PLAN §1, 54–60, 93, 95, 96).
//
//   Caviar, 2002–2004, Room 216: the fan and the lamp, the nine o'clock call, the chickens, chess,
//   the things neither of them notices. Choices are "Pursue" / "Waver" (study 17.6). rstage 1 when
//   she learns the fan, 2 from the scarf, the umbrella or the night after the funeral. Together only
//   in 2004: OPPOSITION on the roof (Sept–Nov), or one last chance the night she packs.
//   The nights she leaves the fan off are life.js's (morning 'nofan', the sleep pool); this file has
//   the first night and the night she learns. Phones: there's none in 216. Calls go through the
//   lobby payphone in Dorm B, with phone cards (as in Lüft's career).
//   Venus: race days (race_after / the race:after pool, gated on lastRace.with, since inField only
//   works before a race), calls and mail between. She rings the lobby at eight in the evening
//   (lunchtime at Versailles); König rings her after the track. Together possible in 2004, long
//   distance; in person after the Program (venusVisit on for a couple of turns at a time; König
//   goes to Versailles). Race-day scenes keep below Lüft's (luft.js, 38/42) and out of the big
//   European races, which are post.js's.
//   One or the other: every romance scene checks `partner`. If it's Venus, or nobody, Caviar packs
//   in December 2004 (caviarGoodbye) and writes from Victoria.
//   The photograph: Margarethe Fritz buries it at a price, or König lets it run (photo).
//   Bavaria with Caviar: the cold, the stairs, her parents at Christmas, board twenty. (Her oath at
//   five is post.js: konig.post.caviar.oath.)
//
// Flags set here:
//   partner ('caviar' | 'venus'), partnerAt (abs turn), photo ('buried' | 'ran'), caviarGoodbye,
//   venusVisit, venusVisitAt / venusVisitEnd (abs turns),
//   cavFanAt, cavFanLearned, cavSix, cavScarf, cavWaver (count), cavPush (count), cavHeld (she
//   wavered on the roof), cavHails, cavAsked, cavEngaged,
//   venusNumber, venusFirstAt, venusRaceAt, venusPlan, venusWaver (count), venusHeld.
//
// romanceStages (exported below) are König-voiced stage names; the shared ones are written for Khan
// ("Roommates", "Thorn in your side"). index.js would need content: { romanceStages: () => romanceStages }.

const PROG = { phase: 'program' };
const POST = { phase: 'post' };
const CAV = { met: 'caviar' };
const FREE = { notFlag: 'partner' };
const WITH_CAV = { flag: 'partner', eq: 'caviar' };
const WITH_VEN = { flag: 'partner', eq: 'venus' };
const NOT_CAV = { not: WITH_CAV };
const NOT_VEN = { not: WITH_VEN };
// Not in Bavaria for the funeral (August 2003).
const HOME = { notFlag: 'funeralAway' };
// Venus is out of reach once the sic or Strasbourg has happened.
const VEN_OK = { all: [{ notFlag: 'sic_venus' }, { notFlag: 'venusLeft' }, { notFlag: 'warStage' }] };
// Bavaria, crowned, no war (the same gate post.js uses for its people).
const BAVARIA = { all: [POST, { notFlag: 'warOn' }, { flag: 'crowned' }] };
const BAV_CAV = { all: [BAVARIA, WITH_CAV, { here: 'caviar' }] };
const BAV_VEN = { all: [BAVARIA, WITH_VEN, VEN_OK] };
const VEN_RACE = { lastRace: { with: 'venus' } };

// Venus counts down to December 2004 in words.
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
const word = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ''}`);
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const abs = (ctx) => ctx.game.state.absTurn;
const since = (flag, n) => ({ fn: (ctx) => ctx.game.state.flags[flag] != null && abs(ctx) - ctx.game.state.flags[flag] >= n });
const stampFx = (flag) => ({ fn: (ctx) => { ctx.game.state.flags[flag] = abs(ctx); } });
const stamp = (flag) => ({ do: stampFx(flag), silent: true });

const TOGETHER_CAV = [{ flags: { partner: 'caviar' }, rstage: { caviar: 3 }, bond: { caviar: 8 }, castMood: { caviar: 2 }, m: { stress: -10 } }, stampFx('partnerAt')];
const TOGETHER_VEN = [{ flags: { partner: 'venus' }, rstage: { venus: 3 }, bond: { venus: 8 }, rivalry: { venus: -10 }, m: { stress: -8 } }, stampFx('partnerAt')];

export const romanceStages = [
  { name: 'Nothing yet', sub: 'You share a room, or a racecourse. That’s all it is.' },
  { name: 'Noticed', sub: 'You know where she is in a room without looking.' },
  { name: 'Something there', sub: 'Everybody has noticed except the two of you.' },
  { name: 'Together', sub: 'You said yes, and you meant it.' },
  { name: 'Steady', sub: 'She’s part of the routine now, and you guard the routine.' },
];

// ═════════════════════════ CAVIAR, 2002: THE FAN ═════════════════════════

const CAV_2002 = [
  {
    id: 'konig.cav.fan', trigger: 'turn', group: 'cavArc', priority: 22,
    when: { all: [PROG, CAV, { calYear: 2002 }, { turn: { gte: 1, lte: 6 } }] },
    title: 'THE FAN', sub: 'Room 216 · ten past two',
    beats: [
      'Caviar turned your fan off in the night.',
      'You wake at ten past two because the room has gone quiet. The fan runs every night, all year, winter too. You haven’t slept without it since you were small. Getting to sleep takes you forty minutes on a good night, in the same order every time.',
      'It’s January. Caviar is asleep in a beanie and two jumpers, with the blanket up to her nose and her pink lamp on.',
      'You turn the fan back on. The click wakes her.',
      'caviar: Mm? Oh. Oh no. Sorry! I only turned it off for a minute, because my nose was cold, and I was going to turn it back on, and then I fell asleep. Sorry!',
      'player: Go to sleep.',
      'You lie down again. You don’t sleep. At half past four you get up anyway, because that’s when you get up.',
      { do: { m: { energy: -12, stress: 4 } } },
      stamp('cavFanAt'),
      '--',
      'At breakfast Caviar sits down across from you with a tray she hasn’t touched.',
      'caviar: I’m really sorry about the fan. I lay awake after, because I felt so bad. And because it was blowing on me. Sorry. That part’s not your fault.',
      { prompt: 'She’s waiting to be told off.', choice: [
        { text: '“The fan stays on. All night.”', do: { bond: { caviar: 1 } },
          then: [
            'caviar: All night. Okay. Even if…',
            'player: All night.',
            'She writes FAN ON on the back of her hand in pen.',
            'caviar: Mum says one day I’ll run out of hand.',
          ] },
        { text: '“It’s fine.”', kind: true, do: { bond: { caviar: 2 }, m: { stress: 2 } },
          then: [
            'caviar: Are you sure? You look really tired.',
            'player: It’s fine.',
            'It isn’t fine. You lay awake for two hours listening to her breathe, and you were on the track at half past four.',
            'caviar: Okay! Good. Thank you. Sorry!',
          ] },
        { text: 'Tell her why.', do: { bond: { caviar: 3 } },
          then: [
            'player: I can’t sleep when it’s quiet. I never could. At the Institute there was always something. The boiler. The squires on the stairs. The bells. Here there’s nothing, so I lie there and go over every mistake I made that day, in order.',
            'You didn’t mean to say the last part.',
            'caviar: Oh.',
            'caviar: I can’t sleep in the dark. That’s why the lamp. I’m too old to need a lamp, and I need a lamp. So.',
            'caviar: So we’re even? Sorry. Is that a weird thing to say?',
            'player: It’s accurate.',
          ] },
      ] },
    ],
  },
  {
    // The nights she leaves it off are life.js's (morning 'nofan'). This is the night she learns.
    id: 'konig.cav.fan.learned', trigger: 'turn', group: 'cavArc', priority: 20,
    when: { all: [PROG, CAV, HOME, { seen: 'konig.cav.fan' }, { notFlag: 'cavFanLearned' }, { bond: 'caviar', gte: 30 }, since('cavFanAt', 6)] },
    title: 'FAN ON', sub: 'Room 216 · after midnight',
    beats: [
      'You get back to 216 after midnight. The committee kept you on the speakerphone in Linder’s office until the session in Bavaria rose.',
      'The room is cold, and loud. The fan is on, pointed at your bed, the way you leave it, except it’s on three. You never use three.',
      'Caviar is asleep in her beanie, a scarf, and a ski jacket three sizes too big, with the blanket up to her ears. Her lamp is on. There’s a note on your pillow in round handwriting.',
      '~ “Fan ON!! I put it on the most one so it’s extra. I asked Mum to post Dad’s old ski jacket. I’m fine now. Sorry it took me so long. C.”',
      'It’s been on since she went to bed at ten. She lay there in the cold for two hours and let it blow on her, so it would be on when you came in.',
      { prompt: 'The fan is on three.', choice: [
        { text: 'Turn it back to two.', do: { bond: { caviar: 3 }, m: { energy: 4 } },
          then: [
            'You turn it back to two, where it lives. It’s quieter. It’s enough.',
            'In the morning she notices before you have your boots on.',
            'caviar: You turned it down! Is two enough? You can tell me if it isn’t.',
            'player: Two is where it goes.',
            'caviar: Oh! I thought more was better. Sorry.',
          ] },
        { text: 'Put your blanket over hers.', do: { bond: { caviar: 3 }, m: { energy: 2 } },
          then: [
            'You don’t need it. You never feel the cold. You lay it over her on top of everything else, and she makes a small noise without waking up.',
            'In the morning she asks where the extra blanket came from.',
            'player: The dorm.',
            'caviar: The dorm gave me a blanket? That’s so nice of them!',
          ] },
        { text: 'Leave it on three.', do: { m: { energy: 8 } },
          then: [
            'It’s louder than you’d have it. You sleep six hours straight anyway, the first time since you got here.',
            'In the morning Caviar has a red nose, and she’s cheerful about it. You feel worse than you would if she’d complained.',
          ] },
      ] },
      { do: { flags: { cavFanLearned: true }, rstage: { caviar: 1 } } },
    ],
  },
  {
    // The house's weekly call from Bavaria and Caviar's call home both want the line at nine.
    id: 'konig.cav.nine', trigger: 'turn', group: 'cavArc', priority: 18, chance: 0.5,
    when: { all: [PROG, CAV, HOME, { notFlag: 'motherDead' }, { calYear: 2002 }, { turn: { gte: 3, lte: 12 } }, { seen: 'konig.cav.fan' }] },
    title: 'NINE O’CLOCK', sub: 'Dorm B · the lobby payphone',
    beats: [
      'The house wants the payphone at nine on Thursdays, and so does Caviar.',
      'Mother’s secretary rings the payphone in the Dorm B lobby at nine every Thursday, lunchtime in Bavaria, with the week’s house business. Caviar calls her parents from the same phone at nine every night. It’s ten or eleven at night in Victoria, depending on the season, and they wait up for it.',
      'Tonight is Thursday. You come down at five to nine, and she’s already in the booth with the door open and a stack of phone cards on the shelf.',
      'caviar: …and then the girl from Kyushu said… Mum? Mum, König’s here. Mum says hi. She says hi!',
      'player: Hello.',
      'caviar: She says hello! Mum, she’s really tall. I told you she was tall.',
      'It’s three minutes past nine. The house will be getting the engaged tone.',
      { prompt: 'Caviar hasn’t looked at the clock.', choice: [
        { text: 'Tell her you need the line.', do: { bond: { caviar: -1 }, m: { hFritz: 1 } },
          then: [
            'She goes red and says goodbye to her mum in the middle of a sentence about a chicken.',
            'caviar: Sorry! Sorry. I didn’t know. Sorry.',
            'The phone rings the second she hangs it up. The secretary has been trying for four minutes, and says so.',
          ] },
        { text: 'Let her finish.', do: { bond: { caviar: 2 }, m: { stress: 2 } },
          then: [
            'She talks until twenty-two minutes past, the same as every night. You sit on the bench by the shoe lockers with the house’s papers and read the same page about the kitchens’ budget nine times.',
            'Then you call Bavaria yourself. The secretary says Mother waited. She doesn’t say Mother was pleased about it.',
          ] },
        { text: 'Move the house to half past nine.', do: { bond: { caviar: 4 }, m: { hAuz: -1 } },
          then: [
            'You write it on a fax form while she talks, and send it from the Director’s office before she’s hung up.',
            '~ “From next week: half past nine, not nine. The line is busy at nine. Z.”',
            'House Auzmuerzer runs the house’s timetables, and faxes back an hour later to ask what could possibly be busier than the house.',
            'You don’t answer. Caviar never finds out, and calls home at nine every night for the next three years.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.cav.chooks', trigger: 'turn', group: 'cavArc', priority: 18, chance: 0.5,
    when: { all: [PROG, CAV, HOME, { calYear: 2002 }, { turn: { gte: 6, lte: 15 } }, { bond: 'caviar', gte: 15 }] },
    title: 'ELEVEN', sub: 'Dorm B · nine o’clock',
    beats: [
      'Caviar’s dad wants to talk to you.',
      'She comes running up from the lobby payphone and stands in the door of 216, out of breath, already apologizing.',
      'caviar: He asked. Sorry! He asks about everyone. You can say no. He’ll talk for ages. He’s holding.',
      'You go down. She holds the receiver out to you with both hands.',
      '“So you’re König,” he says. There’s wind on the line. He’s outside. “The tall one with the fan.”',
      'player: Yes.',
      '“She says you get up at four. Every day?”',
      'player: Every day.',
      '“Good on you. I’m up at five for the chooks. Chickens, love. Eleven of them.”',
      'Then he tells you about all eleven: their names, their ages, which one bullies the others, which one lays in the shed instead of the coop, which one Caviar cried over when it got out on the road. He talks for nine minutes. Caviar stands next to you with her face in her hands the whole time.',
      { prompt: 'He stops to ask if you’re still there.', choice: [
        { text: 'Ask him to go through them again, slower.', do: { bond: { caviar: 4 } },
          then: [
            'You take a chess score sheet out of your pocket and write them down against the side of the booth, in order of age, with the bully marked.',
            '“Are you writing this down?” he says. Then, away from the phone: “She’s writing it down, love!” Somewhere behind him Caviar’s mum laughs.',
            'caviar: Why are you writing it down?',
            'player: So I know them.',
            'That night she asks you to read the list back to her, in bed, with the lamp on. You get them all right. She laughs so hard she has to put her face in the pillow.',
          ] },
        { text: '“How many eggs a week?”', do: { bond: { caviar: 2 } },
          then: [
            '“Depends on the season,” he says, delighted, and tells you, season by season, for another six minutes.',
            'caviar: (in a whisper) He’s going to love you forever now. Sorry.',
          ] },
        { text: 'Give the phone back.', do: { bond: { caviar: 1 } },
          then: ['“Lovely to talk to you, love,” he says, as you hand it over. Caviar takes it and says sorry to him, for some reason.'] },
      ] },
    ],
  },
  {
    id: 'konig.cav.six', trigger: 'turn', group: 'cavArc', priority: 20,
    when: { all: [PROG, CAV, HOME, { calYear: 2002 }, { turn: { gte: 16, lte: 21 } }, { bond: 'caviar', gte: 20 }] },
    title: 'SIX O’CLOCK', sub: 'The outer track · first light',
    beats: [
      'Caviar trains at six, because the photographers aren’t up yet.',
      'Your slot on the outer track is half past four to half past six. It’s been half past four since you were eight, and it hasn’t moved once since you got to Japan.',
      'This morning you’re at the rail at six, finished, and she’s just come out. She stretches on her own in the dark. Her ears are red at the tips from the cold. She sees you and waves with both hands.',
      'linder: Your cooldown is finished, Heiress. You are standing at the rail.',
      'player: I’m aware.',
      'linder: Is there something wrong with the rail?',
      { prompt: 'Caviar is still waving.', choice: [
        { text: 'Pursue', do: { bond: { caviar: 4 }, flags: { cavSix: true }, m: { stress: -2 } },
          then: [
            'player: Move my slot to six. Six to eight. From tomorrow.',
            'linder: Your slot has been half past four for nine years.',
            'player: Six is more efficient. The track’s been harrowed by six.',
            'linder: The track is harrowed at four.',
            'player: Six, Linder.',
            'He looks at you, then at Caviar, then writes it down. He’s on the phone to Bavaria about it for an hour that afternoon. You don’t ask what Mother said.',
            '--',
            'At six the next morning you stretch your hamstring at the rail, next to Caviar.',
            'caviar: You moved to six! Isn’t that lucky? Now I’m not the only one out here!',
            'player: It’s more efficient.',
            'caviar: Oh, good. That’s good. I hate it out here in the dark on my own. Sorry. I talk heaps in the mornings.',
            'She switches legs. You switch on the same count.',
          ] },
        { text: 'Waver', do: { add: { cavWaver: 1 } },
          then: [
            'player: Nothing.',
            'You go in. At the door you look back. She’s doing her laps on her own in the dark, the way she does every morning.',
          ] },
      ] },
    ],
  },
];

// ═════════════════════════ CAVIAR, 2003 ═════════════════════════

const CAV_2003 = [
  {
    id: 'konig.cav.flu', trigger: 'turn', group: 'cavLife', priority: 16, chance: 0.4,
    when: { all: [PROG, CAV, HOME, NOT_VEN, { calYear: 2003 }, { turn: { lte: 4 } }, { bond: 'caviar', gte: 20 }] },
    title: 'FLU', sub: 'Room 216 · before training',
    beats: [
      'Caviar has the flu, and she’s trying to get up for training anyway.',
      'She’s on the edge of her bed with her boots in her hands and her face gray. She’s been sick twice since midnight. You know because you were awake for both.',
      'caviar: I’m fine. I’m fine! I just need to get my boots on.',
      'player: You have a temperature of thirty-nine.',
      'caviar: How do you know that?',
      'player: I took it at two. You were asleep.',
      'caviar: You what?',
      { prompt: 'You’re due on the track.', choice: [
        { text: 'Pursue', do: { lose: 'day', bond: { caviar: 6 }, castStress: { caviar: -10 } },
          then: [
            'You take her boots off her, one and then the other, and put her back into bed.',
            'Then you call Linder and tell him you won’t be at the track. It’s the first session you’ve missed since you were eight. He doesn’t ask why. He asks if you’re ill. You say no.',
            'You make her a Milo, the chocolate malt drink her mum posts from home, with the milk at the exact temperature on the tin, and do the house’s papers at your desk while she sleeps.',
            'Every two hours you wake her up for water, whether she wants it or not.',
            'caviar: (at noon, hoarse) You’re really bossy when somebody’s sick.',
            'player: You’re really bad at being sick.',
          ] },
        { text: 'Waver', do: { bond: { caviar: 2 }, add: { cavWaver: 1 } },
          then: [
            'You take her boots off her, put her back into bed, and tell the dorm mother on your way out.',
            'You come back from the track two hours later. There’s an empty mug on her desk from the Milo you left her. She’s asleep with the lamp on in broad daylight.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.cav.scarf', trigger: 'turn', group: 'cavArc', priority: 22,
    when: { all: [PROG, CAV, HOME, NOT_VEN, { calYear: 2003 }, { turn: { lte: 5 } }, { bond: 'caviar', gte: 20 }] },
    title: 'SAPPHIRE AND GOLD', sub: 'Room 216',
    beats: [
      'Caviar has a present for you, and she’s been hiding it for a month.',
      'For a month she’s gone out every evening after dinner and come back just before nine, in time for her call, with blue fluff on her sleeves. She said she was in the laundry room.',
      'Tonight she comes in with something behind her back that’s too long to be behind her back. One end of it is dragging on the floor.',
      'caviar: Okay. Okay. Close your eyes. No, don’t, that’s silly. Here.',
      'It’s a scarf, two and a half meters long, in stripes as wide as your hand: sapphire and gold.',
      'player: These are the house colors.',
      'caviar: Are they? Whose house?',
      'player: Mine. Königsstätten.',
      'caviar: Oh! I didn’t know. I just picked the ones you look nice in.',
      'She hears herself and goes red to the tips of her ears.',
      'caviar: Because you look cold! At six. Your ears go red at the tips, I’ve seen them. My lola taught me to knit, my mum’s mum, and I’ve only ever made one before, for Dad, and it’s awful, and he wears it anyway. This one’s better. I think. Sorry it’s so long. I didn’t know when to stop.',
      'Every scarf you’ve ever owned was gray wool and came from the house, folded in tissue paper, with your initials sewn in the corner.',
      { prompt: 'She’s holding it out with both hands.', choice: [
        { text: 'Pursue', do: { bond: { caviar: 5 }, rstage: { caviar: 2 }, flags: { cavScarf: true } },
          then: [
            'You put it on. Both ends hang past your knees.',
            'player: It’s too long.',
            'caviar: I know. Sorry.',
            'player: It’s good. It’s warm.',
            'You wear it to the track every morning until April. In May you wear it in the paddock before a race, where the runners parade for the crowd, and the papers print a photo of it. It’s twenty-four degrees.',
            { if: { notFlag: 'motherDead' }, then: ['Mother faxes you the clipping with one line under it: “Explain the scarf.” You fax back one word, “Warm,” and she doesn’t ask again.'] },
          ] },
        { text: 'Waver', do: { bond: { caviar: 2 }, add: { cavWaver: 1 } },
          then: [
            'player: Thank you. It’s very well made.',
            'You fold it in three and put it in your trunk, on top of the gray ones, because that’s where scarves go.',
            'caviar: Oh. Good! Good. It’s for when it’s cold. Obviously.',
            'She says goodnight earlier than usual.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.cav.umbrella', trigger: 'turn', group: 'cavArc', priority: 20, chance: 0.6,
    when: { all: [PROG, CAV, HOME, NOT_VEN, { calYear: 2003 }, { turn: { gte: 10, lte: 12 } }, { bond: 'caviar', gte: 20 }] },
    title: 'ONE UMBRELLA', sub: 'Rainy season',
    beats: [
      'Caviar forgot her umbrella, and it’s rained for nine days straight.',
      'It’s tsuyu, the rainy season. She’s under the eaves of the main building after training with her jacket over her head, working out if she can run for it.',
      'Your umbrella is black and very large, and it’s the only one you own. You open it over her.',
      'caviar: Oh! No, it’s fine, you’ll get wet. Hold it over you.',
      'She pushes the handle back toward you. You move it back over her. She pushes it back.',
      { prompt: 'It’s two hundred meters to Dorm B.', choice: [
        { text: 'Pursue', do: { bond: { caviar: 4 }, rstage: { caviar: 2 } },
          then: [
            'player: It’s my umbrella. I hold it where I like.',
            'caviar: Then hold it over you!',
            'player: No.',
            'In the end it sits in the middle, and you walk back in step with one shoulder each out in the rain. Halfway, the wind catches it, and her hand ends up on the handle under yours to help hold it. Neither of you moves your hand after the wind drops.',
            'In the lobby you drip side by side on the mat. You’re soaked down your left side and she’s soaked down her right.',
            'caviar: It’s a really bad umbrella. Sorry! It’s a lovely umbrella. It just doesn’t work.',
            'player: It works.',
          ] },
        { text: 'Waver', do: { bond: { caviar: 2 }, add: { cavWaver: 1 } },
          then: [
            'You give her the umbrella and walk back in the rain. You don’t mind rain. You’ve run in worse.',
            'She brings it to your desk that night, dried and folded, with a note tied to the handle: “You’re mad. Thank you. C.”',
          ] },
      ] },
    ],
  },
  {
    // After the funeral. Caviar says she can't sleep. She lies.
    id: 'konig.cav.vigil', trigger: 'turn', group: 'cavArc', priority: 26,
    when: { all: [PROG, CAV, HOME, NOT_VEN, { flag: 'motherDead' }, { calYear: 2003 }, { turn: { gte: 16, lte: 21 } }, { bond: 'caviar', gte: 20 }] },
    title: 'THE PINK LAMP', sub: 'Room 216 · eleven at night',
    beats: [
      'Caviar says she can’t sleep, and asks if she can sit with you.',
      'It’s eleven. You’re sitting up on your bed in full uniform with your boots on, the way you sat the night Linder came to the door about Mother. You haven’t decided to go to bed yet. You’ve stopped deciding things after nine o’clock.',
      'caviar: Is that okay? I won’t talk. I’ll be really quiet.',
      'player: Yes.',
      'She sits next to you with her flashlight in her lap, and talks for twenty minutes about her cousin in Geelong. Then she stops in the middle of a sentence.',
      'She’s asleep against your shoulder.',
      'She sleeps fine. She’s asleep four minutes after she gets into bed, every night, and you know, because you’ve heard it every night since January of last year. So she lied. She’s bad at it.',
      'On your desk is a letter from the Institute, opened. Your grandmother added one line in the margin, in pencil: “A Head of Estate cannot afford a weakness.”',
      { prompt: 'Her head is heavy on your shoulder. Your arm is going numb.', choice: [
        { text: 'Pursue', do: { bond: { caviar: 5 }, rstage: { caviar: 2 }, m: { energy: -10, stress: -8 } },
          then: [
            'You don’t move.',
            'Around one you reach over with your free hand, slowly, and drag the blanket off her bed onto her feet, because they’re cold.',
            'Around four your arm starts to shake. You don’t move it.',
            'When the birds start, she wakes up, sees whose shoulder she’s on, and goes scarlet.',
            'caviar: Oh no. Was I on you all night? Your arm! Sorry! Why didn’t you wake me up?',
            'player: It’s cramp. It’s fine.',
            'caviar: It’s not fine! Give it here.',
            'She takes your arm in both hands and rubs it until the pins and needles go, still apologizing, still pink.',
          ] },
        { text: 'Waver', do: { bond: { caviar: 1 }, add: { cavWaver: 1 }, m: { stress: 2 } },
          then: [
            'You slide a hand under her cheek and lay her down on your pillow. She doesn’t wake up.',
            'You sit at your desk until it gets light, with the letter in front of you, and read the line in the margin until you could write it out yourself.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.cav.christmas', trigger: 'turn', group: 'cavArc', priority: 22,
    when: { all: [PROG, CAV, NOT_VEN, { calYear: 2003 }, { turn: { gte: 22 } }, { bond: 'caviar', gte: 25 }] },
    title: 'CHRISTMAS', sub: 'Room 216 · December',
    beats: [
      'You want to buy Caviar a Christmas present, and she won’t tell you what she wants.',
      'player: What do you want for Christmas?',
      'caviar: Nothing! Honestly. Anything is fine.',
      'player: Anything isn’t a present. I can’t buy anything.',
      'caviar: Then nothing! What do you want?',
      'player: Nothing.',
      'caviar: See? Now we’re both stuck. Sorry.',
      'At nine she goes down for her call and shuts the door of the booth, which she never does, so nobody hears what she asks her mum. You sit at your desk and write down everything you know about her on the back of a score sheet. It runs to both sides.',
      { prompt: 'The list.', choice: [
        { text: 'A flashlight. A good one.', do: { bond: { caviar: 5 } },
          then: [
            'You buy the biggest flashlight in the hardware shop by Fuchū station, the kind the night guards carry, and batteries for a year.',
            'On Christmas morning she unwraps it and turns it on and off three times.',
            'caviar: So I’m never in the dark. Is that why?',
            'player: The lamp can break. That can’t.',
            'She gives you a tin of Milo, the chocolate malt powder her mum posts from home, with a ribbon round it.',
            'caviar: It’s for the mornings. Instead of coffee. Not instead! As well as. Sorry.',
            'It’s far too sweet. You have it every morning until March.',
          ] },
        { text: 'Phone cards. Forty of them.', do: { bond: { caviar: 4 }, m: { money: -200000 } },
          then: [
            'She buys her phone cards one at a time from the machine at Fuchū station, and every Sunday she counts what’s left out loud and worries about it. You buy forty. It empties the machine twice, and the man from the station has to come and refill it.',
            'On Christmas morning you give them to her in a shoebox, with a rubber band round every ten.',
            'caviar: Forty? König. That’s heaps. That’s too much.',
            'player: Fifty minutes a card. You talk for twenty-two minutes a night. That’s ninety nights. The end of March.',
            'caviar: You worked it out?',
            'player: It’s the right amount.',
            'She gives you a tin of Milo, the chocolate malt powder her mum posts from home, with a ribbon round it. She keeps the cards in the shoebox under her bed, and uses them from the back, so the box looks full for longer.',
          ] },
        { text: 'Nothing. She said nothing.', do: { bond: { caviar: 3 }, m: { stress: -3 } },
          then: [
            'On Christmas morning you give each other nothing at all, and you’re both so relieved that you go for a walk along the river in the cold.',
            'It lasts three hours. She talks for most of it. You don’t mind.',
          ] },
      ] },
    ],
  },
];

// ═════════════════════════ CAVIAR, 2004 ═════════════════════════

const CAV_2004 = [
  {
    // Her parents worked it out in about 2002.
    id: 'konig.cav.parents', trigger: 'turn', group: 'cavArc', priority: 22,
    when: { all: [PROG, CAV, HOME, FREE, { calYear: 2004 }, { turn: { gte: 2, lte: 11 } }, { bond: 'caviar', gte: 30 }] },
    title: 'VICTORIA', sub: 'Dorm B · the lobby payphone',
    beats: [
      'Caviar’s dad wants a word with you, on his own.',
      'Caviar hands you the receiver in the booth and goes to wait outside it, because he asked her to. She watches you through the glass, worried.',
      '“König,” he says. “How are you going, love?”',
      'player: Well. Thank you.',
      '“Good. Good.” He covers the mouthpiece and says something to Caviar’s mum. You hear her say, “Go on, then.”',
      '“Listen,” he says. “She talks about you every night. Two years now. She tells us what you had for breakfast.”',
      { if: { seen: 'konig.cav.flu' }, then: ['“You made her a Milo when she had the flu.”'] },
      { if: { flag: 'cavSix' }, then: [
        '“And you moved your whole training for her, she says, and she says it like it was luck.”',
        'player: It was more efficient.',
        '“Right,” he says. “Course it was.”',
      ] },
      'You can hear him deciding how to put it.',
      '“So her mum and I wondered. Do you like our girl?”',
      { prompt: 'Caviar is watching you through the glass.', choice: [
        { text: 'Pursue', do: { bond: { caviar: 4 }, add: { cavPush: 1 } },
          then: [
            'player: Yes.',
            'The line goes quiet. Then he laughs, once, very loud, and you hold the receiver away from your ear.',
            '“Right you are, love,” he says. “Right you are.”',
            'Caviar comes back in and takes the phone. She listens for a while. She goes pink right down to her collar.',
            'caviar: (after she hangs up) Dad says I have to bring you home for Christmas. Why would he say that? It’s forty degrees at home at Christmas. You’d melt!',
            'player: I don’t mind heat.',
            'caviar: That’s not the point! Is it?',
          ] },
        { text: 'Waver', do: { add: { cavWaver: 1 } },
          then: [
            'player: She’s a good roommate.',
            '“Right,” he says. “Right. Well. We only wondered.”',
            'Her mum says something in the background that you don’t catch. It sounds like “Oh, but.”',
            'Caviar comes back into the booth, already saying sorry, and takes the phone.',
          ] },
      ] },
    ],
  },
  {
    // The turn after she wins a G1: reporters in Dorm B.
    id: 'konig.cav.doorway', trigger: 'turn', group: 'cavLife', priority: 16,
    when: { all: [PROG, CAV, HOME, { castRace: { id: 'caviar', won: true, grade: 'G1' } }, { bond: 'caviar', gte: 20 }] },
    title: 'THE DOORWAY', sub: 'Dorm B',
    beats: [
      'Caviar won a G1 at the weekend, and now there are reporters in Dorm B.',
      'Three of them and a photographer. The dorm mother let them in out of the cold. Caviar saw them from the stairs and came straight back up.',
      'She’s on the floor between the beds with her knees up and her hands over her ears.',
      'caviar: They want me to say how it feels. I don’t know how it feels! It feels like I want to go home. I can’t say that. Can I say that?',
      { prompt: 'Footsteps on the stairs.', choice: [
        { text: 'Stand in the doorway.', do: { bond: { caviar: 5 }, castStress: { caviar: -15 }, m: { honor: -1 } },
          then: [
            'You stand in the doorway of 216 with your arms folded. You fill most of it.',
            'The first reporter gets to the top of the stairs, sees you, and stops.',
            'reporter: Miss König. We were hoping for a word with Miss Caviar.',
            'player: No.',
            'reporter: Just a quote. One line.',
            'player: She won. That’s the line. Goodbye.',
            'They go. Behind you Caviar takes her hands off her ears.',
            'caviar: Can you just do that? Say no to the papers?',
            'player: Yes. Get up off the floor.',
          ] },
        { text: 'Go down and talk to them for her.', do: { bond: { caviar: 3 }, castStress: { caviar: -8 }, m: { honor: 2, hFritz: 1 } },
          then: [
            'You go down and give them ten minutes in the lobby: her split at the 600, the line she took, how her trainer had her eating. You know all of it. You watched the race twice.',
            'reporter: And how does she feel about the win?',
            'player: Tired. She’s asleep. Goodbye.',
            'She isn’t asleep. She’s on the landing, listening, with her hand over her mouth.',
          ] },
        { text: 'Tell her she has to go down.', do: { bond: { caviar: -1 }, castStress: { caviar: 10 }, stats: { charisma: 2 } },
          then: [
            'player: You’ll have to do it every time you win. Better to learn now.',
            'caviar: I know. I know. Sorry.',
            'She goes down. You watch from the top of the stairs. She says thank you eleven times and doesn’t answer a single question.',
          ] },
      ] },
    ],
  },
  {
    // OPPOSITION: the confession. Two kings on one square.
    id: 'konig.cav.confession', trigger: 'turn', group: 'cavArc', priority: 40,
    when: { all: [PROG, CAV, HOME, FREE, { notFlag: 'cavHeld' }, { calYear: 2004 }, { turn: { gte: 16, lte: 21 } },
      { rstage: 'caviar', gte: 2 }, { bond: 'caviar', gte: 40 }] },
    title: 'OPPOSITION', sub: 'The dorm roof · eleven at night',
    beats: [
      'Caviar wants to go up on the roof, and she wants you to bring the chess set.',
      'caviar: You can see the stars tonight. Not mine. But stars. And you can teach me the king thing again. I keep forgetting it.',
      'At eleven you climb out of the hatch first and hold it for her. She has a blanket. You have the magnetic pocket chess set you carry everywhere.',
      'In December she goes home to Victoria for good. Her trunk is already out from under her bed. She packs a little more of it every Sunday.',
      'You sit on the blanket with the board between you. You take everything off it but the two kings, and stand them one square apart.',
      'player: Opposition.',
      'player: Two kings can’t stand next to each other. It’s illegal. So they stand like this, with one square between. Whoever has to move first gives way. Mother made us play it every Sunday.',
      'caviar: You told me. Three times. I wrote it on my hand.',
      'player: Four.',
      'caviar: Four. Sorry.',
      'She frowns at the board for a while.',
      'caviar: It’s a stupid rule, though.',
      'She picks up both kings and puts them down on the same square.',
      '--',
      'You look at the board, and then at her. She’s gone red to the tips of her ears, and she doesn’t take them back.',
      '<3 You can hear your heart.',
      { prompt: 'Two kings on one square. It isn’t a legal position.', choice: [
        { text: 'Pursue', do: TOGETHER_CAV,
          then: [
            'player: Yes.',
            'caviar: Yes to what?',
            'You don’t know how to say the rest of it, so you kiss her. Or she kisses you. Afterwards neither of you can say who moved first.',
            'caviar: Oh.',
            'caviar: Oh, goddesses. Sorry. No! Not sorry. I’m not sorry at all.',
            'She laughs into your shoulder. Her ears are pink, and her tail hasn’t stopped going since the kings.',
            'You stay until one. She names the stars over Victoria for you, the ones you can’t see from Tokyo, and points to where they would be. You let her.',
            '--',
            'At breakfast she can’t stop smiling. She apologizes to the girl at the toaster for nothing at all.',
            'Under the table your boots are touching. You don’t move yours.',
          ] },
        { text: 'Waver', do: { flags: { cavHeld: true }, bond: { caviar: -2 }, castMood: { caviar: -1 } },
          then: [
            'You pick up the white king and put it back one square away, where it’s legal.',
            'player: That isn’t allowed.',
            'caviar: No. Sorry. I know.',
            'She laughs, but it’s small. She looks up at the sky so she doesn’t have to look at the board.',
            'caviar: You can see the Southern Cross from our porch at home. You can’t see it here. I keep looking anyway.',
            'You put the set back in your pocket. She folds the blanket very neatly, and you go down.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.cav.form', trigger: 'turn', group: 'cavArc', priority: 40,
    when: { all: [PROG, WITH_CAV, { notFlag: 'cavHails' }, { calYear: 2004 }, { turn: { gte: 21 } }] },
    title: 'THE AKADEMI FORM', sub: 'Room 216 · December',
    beats: [
      'Caviar needs the form for the Akademi, and she can’t read it.',
      'It’s two pages in German. The Akademi is the house’s school in Bavaria. Everyone there calls it the Institute. At graduation every runner hails a house, which means saying out loud who she’ll run for, and to hail Königsstätten from outside the house you need this form, signed, by the thirty-first.',
      'You fill in everything she can’t read. Name. House of origin: Hunter Victorium. Date of birth. Next of kin. You know all of it without asking.',
      'caviar: How do you know my mum’s middle name?',
      'player: You told me.',
      'caviar: When?',
      'player: March. Last year. You were on the phone.',
      'You leave the signature line for her.',
      'She phones home before she signs anything. She always does. She asks you to come down to the lobby with her, so you do.',
      'Her dad is so loud you can hear him through the glass of the booth: “About bloody time!” Then her mum takes the phone and cries for a while, happily, calling her ‘anak’ over and over. It’s Tagalog for ‘my child’.',
      'caviar: (with her hand over the receiver) They said they knew in 2002. How did they know in 2002? I didn’t know in 2002!',
      'player: Neither did I.',
      'She signs it: Black Caviar, of Hunter Victorium, hails the Akademi of Königsstätten Bayern.',
      'Then she looks up, horrified.',
      'caviar: Wait. Do I have to swear something? In German? In front of people?',
      'player: The oath. In the training yard, at half past four in the morning, in front of the whole yard.',
      'caviar: Half past four?',
      { prompt: 'She’s gone very pale.', choice: [
        { text: '“Look at me. Not at them.”', do: { bond: { caviar: 3 }, m: { stress: -2 } },
          then: [
            'player: I hold the oath. I’ll be standing in front of you. Look at me, and not at the squires.',
            'caviar: What if I get a word wrong?',
            'player: Then you say it again. I’ll wait.',
            'caviar: In front of everybody?',
            'player: I’ll still wait.',
          ] },
        { text: '“I’ll teach you the words.”', do: { bond: { caviar: 3 }, stats: { intelligence: 2 } },
          then: ['You write it out for her that night, in German, with the sounds underneath in English letters. She practices it on her dad at nine. He says it sounds lovely. He doesn’t speak German either.'] },
      ] },
      { do: { flags: { cavHails: true } }, silent: true },
    ],
  },
  {
    // December 2004, three nights before her flight: she packs. If nobody's said anything, the last
    // chance; if it's Venus, she almost says it. (year1.js's graduation, the night after, has her
    // lamp packed and her flight "the day after tomorrow".)
    id: 'konig.cav.goodbye', trigger: 'year_end', priority: 50,
    when: { all: [PROG, CAV, { calYear: 2004 }, NOT_CAV, { notFlag: 'caviarGoodbye' }] },
    title: 'THE TRUNK', sub: 'Room 216 · December',
    beats: [
      'Caviar is packing, and she wants you to sit with her while she does it.',
      'Her flight to Melbourne is in three days. Her side of the room is bare. The photos of her parents’ chickens have come off the wall and gone into one envelope, in order of age. The trunk won’t shut unless she sits on it, so she’s sitting on it.',
      'The only thing still out is her pink plastic lamp.',
      'caviar: Should I leave you the lamp? It won’t fit. You could have it, so it isn’t dark. Sorry. You don’t even like the dark. I mean, you don’t mind it.',
      'player: Take it. You’re the one who needs it.',
      'caviar: Right. Yes. Okay.',
      { if: WITH_VEN, then: [
        'She knows about Venus. She worked it out from the lobby payphone at a quarter to seven every morning, and the way you come back up the stairs afterwards.',
        'caviar: Is she nice to you? Venus?',
        'player: Yes. Too nice. All the time.',
        'caviar: Good. That’s good. You need somebody who’s too nice.',
        'She picks at the lamp’s cord.',
        'caviar: I was going to say something to you. Ages ago. Before. I had it all worked out, I practiced it on the roof. I wrote it on my…',
        'She stops. She looks at the back of her hand. There’s nothing written on it.',
        'caviar: It doesn’t matter now. It’s fine! It’s really fine. I’m glad. I am.',
        { prompt: 'She isn’t going to say it.', choice: [
          { text: '“Write to me.”', do: { bond: { caviar: 4 } },
            then: [
              'caviar: Every week. You don’t have to write back. You can write one word! I’ll know what it means.',
              'player: I’ll write back.',
              'caviar: One word, though.',
              'player: Two.',
            ] },
          { text: 'Sit with her.', do: { bond: { caviar: 2 }, m: { stress: 4 } },
            then: ['You sit on the end of her bare bed until she falls asleep on top of the trunk, still in her coat. You put a blanket over her and turn the lamp on.'] },
        ] },
      ], else: [{ if: { rstage: 'caviar', gte: 2 }, then: [
        'caviar: I’ll write heaps. Every week. You don’t have to write back, I know you hate it. You can write one word. Sorry. I’m doing the thing where I talk.',
        'Your board has been open on the desk all evening. Two kings, one square apart, and nothing else on it.',
        '<3 Your heart is going too fast.',
        { prompt: 'Her flight is in three days.', choice: [
          { text: 'Pursue', do: [...TOGETHER_CAV, { flags: { cavHails: true } }],
            then: [
              'You open the desk drawer and take out a form: two pages in German, for the Akademi. You filled it in in September, everything but her signature, and it’s been in the drawer since.',
              'player: Stay. Not here. Come to Bavaria.',
              'caviar: W-What?',
              'player: You hail the Akademi. You run for the house, or you don’t run at all, I don’t care which. There’s a form. I have it. It needs your signature by the thirty-first.',
              'caviar: You filled it in? In September? König, it’s December!',
              'player: Yes.',
              'caviar: Why didn’t you say anything?',
              'player: I didn’t know how.',
              'She looks at the board on your desk. Then she gets up off the trunk, picks up both kings and puts them down on the same square.',
              'caviar: Like that?',
              'player: Yes. Like that.',
              'She runs down to the lobby payphone at one in the morning to tell them. You can hear her dad from the top of the stairs: “About bloody time!”',
            ] },
          { text: 'Waver', do: { m: { stress: 6 } },
            then: [
              'You sit with her until she falls asleep on top of the trunk, still in her coat.',
              'You put a blanket over her and turn her lamp on. Then you sit down at the board again, and don’t move a piece.',
            ] },
        ] },
      ], else: [
        'caviar: Thank you for putting up with the lamp. And the talking. And me, in general. Sorry, that’s a lot of things.',
        'player: The lamp was fine.',
        'caviar: It was really bright. I know it was.',
        'player: I slept.',
        'caviar: You did, didn’t you? In the end. Sorry. I’m glad.',
      ] }] },
      { if: NOT_CAV, then: [
        '--',
        'In the morning she gives you her mum’s Anzac biscuit recipe, the oat cookies from home, written out on the back of a race card. You give her the magnetic chess set you carry everywhere.',
        'caviar: But I can’t play!',
        'player: Keep it anyway.',
        { do: { flags: { caviarGoodbye: true }, bond: { caviar: 2 } }, silent: true },
      ] },
    ],
  },
];
// ═════════════════════════ CAVIAR: EVENINGS, DAYS, INVITES ═════════════════════════
// The engine adds the usual bond and stress for the evening or the visit; these only add extras.

const CAV_POOLS = [
  {
    id: 'konig.cav.eve.knight', pool: 'evening:caviar', cooldown: 8, card: false,
    when: { all: [PROG, CAV, NOT_VEN] },
    title: 'CHESS',
    beats: [
      'Caviar wants to learn chess, because you play every night and she feels left out.',
      'You set up the board on your bed. She sits cross-legged on the other side with her tongue between her teeth.',
      'caviar: Okay. The little Umamusume. Why does she get to jump over everybody? Nobody else gets to jump.',
      'player: She moves in an L. Two and one. Nothing can block an L.',
      'caviar: That’s not a reason! That’s just what she does.',
      'player: That’s what a rule is.',
      'caviar: Well, I think she’s showing off.',
      'She brings her knight out first every game, and loses it by the fifth move every game. She says sorry each time you take a piece, and thank you each time you show her what she did wrong.',
      'By half past eight she’s asleep sitting up. You pack the board away around her, and wake her at ten to nine for her call.',
      { do: { stats: { intelligence: 2 }, m: { stress: -2 } } },
    ],
  },
  {
    id: 'konig.cav.eve.buna', pool: 'evening:caviar', once: true, card: false,
    when: { all: [PROG, CAV, { bond: 'caviar', gte: 20 }] },
    title: 'BUNA',
    beats: [
      'Caviar wants to smell your coffee tin.',
      'You keep the beans you roast on Sundays in a tin on your desk. She picks it up, takes the lid off and goes quiet.',
      'caviar: It smells like home. Like Sunday at home.',
      'caviar: Dad roasts beans in a pan on the stove on Sundays, for buna. That’s coffee the Ethiopian way. His mum taught him. She makes it for anybody who comes to the door, the postman, people she’s never met. You have to drink three cups or it’s rude.',
      'player: How dark does he take them?',
      'caviar: What?',
      'player: The roast. Until the first crack, or the second?',
      'caviar: I don’t know! Until they smell right? He shakes the pan and sings.',
      'player: That isn’t a method.',
      'caviar: It’s Dad’s method.',
      'At nine she takes you down to the lobby payphone and puts him on. The two of you talk about roasting for forty minutes while Caviar sits on the floor of the booth and listens. He does it by smell and by the sound of the crack. You do it by the clock and a thermometer. Neither of you gives an inch.',
      'At the end he says, “Come to Victoria, love, and I’ll show you.” You write down the name of the beans.',
      { do: { bond: { caviar: 2 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.cav.eve.cards', pool: 'evening:caviar', cooldown: 12, card: false,
    when: { all: [CAV, { any: [PROG, { here: 'caviar' }] }] },
    title: 'FIVE HUNDRED',
    beats: [
      'Caviar wants to teach you Five Hundred, the card game her family plays every Christmas.',
      'It takes her twenty minutes to explain the bidding. She gets it wrong twice and starts again. You win the first hand.',
      'player: You let me win.',
      'caviar: I didn’t! Sorry. I did. A bit. It’s your first go!',
      'player: Don’t do that.',
      'caviar: Okay.',
      'She wins the next four hands without blinking and apologizes for every one of them. The fifth time you ask for a rematch, she still looks delighted.',
    ],
  },
  {
    id: 'konig.cav.eve.vegemite', pool: 'evening:caviar', once: true, card: false,
    when: { all: [PROG, CAV] },
    title: 'VEGEMITE',
    beats: [
      'Caviar wants you to try Vegemite, the black spread her mum posts from home in a yellow jar.',
      'caviar: You have to have it on toast, with butter. Just a little bit. A tiny bit. People always have too much the first time.',
      'You eat a spoonful of it out of the jar.',
      'caviar: NO. Oh, no. Not a spoonful! Are you okay? Spit it out. You can spit it out!',
      'player: It’s salt. And yeast. It’s efficient.',
      'caviar: It’s not supposed to be efficient! It’s supposed to be nice!',
      'player: Can I have another one?',
      'She stares at you for a while, then hands you the jar and runs down to the lobby to phone her dad.',
    ],
  },
  {
    // RESIGNS: mate in two, and she puts her knight en prise.
    id: 'konig.cav.eve.resigns', pool: 'evening:caviar', once: true, priority: 1, card: false,
    when: { all: [PROG, CAV, NOT_VEN, { calYear: { gte: 2003 } }, { bond: 'caviar', gte: 35 }] },
    title: 'MATE IN TWO',
    beats: [
      'Caviar has lost every game of chess she’s played against you since October. On Thursday she cried about it in the bathroom. She doesn’t know you know.',
      'Tonight she has white, and she’s concentrating so hard her ears are flat.',
      'You have mate in two. Two more moves and her king is trapped, and she has no idea.',
      'caviar: Sorry, is it two up and one across, or one up and two across?',
      'player: Both.',
      'caviar: Both?! That’s not fair.',
      'She checks the back of her hand, where she’s written how the knight moves, and puts her knight where you can take it for nothing.',
      { prompt: 'Mate in two.', choice: [
        { text: 'Resign.', do: { bond: { caviar: 4 }, m: { stress: -4 } },
          then: [
            'You tip your king over.',
            'player: I resign.',
            'caviar: I won?! I WON! Sorry! I won!',
            'She runs straight down to the lobby payphone. You follow her down and stand outside the booth for the whole call.',
            'caviar: Dad! I beat König! At chess! No, really! She resigned! I don’t know what it means either!',
            'You have never resigned a won position in your life.',
          ] },
        { text: 'Play it out.', do: { stats: { intelligence: 2 } },
          then: [
            'You take the knight, then mate her in two.',
            'caviar: Oh. Oh, there it is. I see it now. Sorry.',
            'You show her the mate three times, slowly, until she can find it herself. She writes it on her other hand.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.cav.eve.freundin', pool: 'evening:caviar', once: true, priority: 1, card: false,
    when: { all: [PROG, WITH_CAV] },
    title: 'FREUNDIN',
    beats: [
      'Caviar wants to know what the German word is for her.',
      'caviar: For me. Now. What am I? In German.',
      'player: Freundin.',
      'caviar: Doesn’t that just mean friend?',
      'player: It means both.',
      'caviar: Both? How do people know which one?',
      'player: They know.',
      'caviar: Well, I don’t know! How do you say it so it means the other one?',
      'player: You say it the same.',
      'caviar: That’s a terrible language. Sorry. Say it again.',
      'player: Freundin.',
      'caviar: Was that the other one?',
      'player: Yes.',
      'She writes it on her hand, and at nine she says it to her mum on the phone, very carefully, and her mum has no idea what it means either.',
    ],
  },
  {
    id: 'konig.cav.eve.together', pool: 'evening:caviar', cooldown: 6, card: false,
    when: { all: [PROG, WITH_CAV] },
    title: 'ROOM 216',
    beats: [
      { random: [
        ['Caviar wants to hold your hand while you do the house’s papers.', 'So you sign them left-handed, all of them, for an hour, rather than let go. House Asche faxes the next morning to ask whether you’ve hurt your right hand.'],
        ['Caviar falls asleep on your bed while you read, with her head in your lap and her lamp on across the room.', 'You read the same chess book for two hours and turn a page about every twenty minutes, because turning it moves your knee.'],
        ['Caviar pushes the two desks together so she can do her homework next to you.', 'They don’t fit. The window side of the room is now blocked. Neither of you says anything about it, and they stay like that until you both pack in December.'],
      ] },
      { do: { m: { stress: -3 } } },
    ],
  },
  {
    // Bavaria: board twenty in the Institute's chess room.
    id: 'konig.cav.eve.board', pool: 'evening:caviar', cooldown: 6, card: false,
    when: BAV_CAV,
    title: 'BOARD TWENTY',
    beats: [
      { random: [
        ['Caviar wants a game at board twenty, after the squires have gone to bed.', 'She still loses. She loses faster now, because she’s stopped saying sorry before every move.', 'caviar: I’m getting better, though. Aren’t I? Tell me the truth.', 'player: You lasted nineteen moves.', 'caviar: Is that good?', 'player: It’s more than eighteen.'],
        ['Caviar has carved a C into the corner of board twenty, very small, next to the Z you carved when you were nine.', 'caviar: Is that allowed? Sorry. I asked the cook and she said you’d either love it or have me shot.', 'player: It’s allowed.', 'You run your thumb over it. It’s crooked.'],
        ['Caviar is teaching two squires Five Hundred at board nineteen instead of playing chess at board twenty.', 'She’s winning. The squires are too frightened of her to bid properly, because of whose she is.', 'You sit at board twenty on your own and watch the whole game.'],
      ] },
      { do: { stats: { intelligence: 1 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.cav.inv.chess', pool: 'invite:caviar:kr_chess', cooldown: 4, card: false,
    title: 'A CHESS LESSON',
    beats: [
      { random: [
        ['Caviar wants you to explain the kings again.', 'player: Two kings can’t stand next to each other. It’s illegal. There’s always one square between them, and whoever has to move first gives way. It’s called the opposition.', 'caviar: That’s sad, though. They never get to stand together.', 'player: It’s not sad. It’s a rule.', 'caviar: It’s a sad rule.', 'She writes OPPOSITION on the back of her hand, and spells it wrong, and you correct it with your own pen.'],
        ['Caviar wants to know why the pawns don’t all become queens.', 'player: They can. If they reach the far side.', 'caviar: All of them? Then why doesn’t everyone just walk the pawns to the end?', 'player: Because I take them.', 'caviar: Oh. Right. Sorry.', 'She spends the rest of the lesson trying to walk all eight of hers to the end anyway. Two of them make it. You let her keep the queens.'],
        ['Caviar wants to know about castling.', 'caviar: So the king and the castle swap? Why? Where’s the king going?', 'player: Somewhere safe. Behind the pawns.', 'caviar: So he hides.', 'player: He moves to a better square.', 'caviar: He hides, though.', 'player: …He hides.'],
      ] },
      { do: { stats: { intelligence: 1 }, bond: { caviar: 1 } } },
    ],
  },
  {
    id: 'konig.cav.inv.roof', pool: 'invite:caviar:kr_roof', cooldown: 4, card: false,
    title: 'THE ROOF',
    beats: [
      { random: [
        ['Caviar wants to go up on the roof tonight. She brings the blanket. You bring the chess set and don’t open it.', 'She leans on your shoulder and tells you about the farm: the dam behind the shed, the gum trees, the noise the cockatoos make at dawn, which she says is worse than your fan. You hold her hand inside your coat pocket, because hers are always cold.'],
        ['Caviar wants to show you the Southern Cross, and you can’t see it from Tokyo.', 'She points to where it would be, low on the horizon, behind a block of flats in Fuchū. You look where she’s pointing for a long time.', 'caviar: It’s there. Trust me.', 'player: I do.', 'She kisses you on the cheek and then hides her face in the blanket for a minute.'],
      ] },
      { do: { m: { stress: -4 } } },
    ],
  },
  {
    id: 'konig.cav.inv.board', pool: 'invite:caviar:kr_board', cooldown: 4, card: false,
    title: 'BOARD TWENTY',
    beats: [
      'Caviar wants a game at board twenty.',
      'She brings two mugs of Milo and sets them down on the edge of the board, and you move them to the table, and she moves them back.',
      'You play three games. She loses all three, and you kiss her between each one, because she asked if that was allowed and you checked the codex and it doesn’t say.',
      { do: { stats: { intelligence: 1 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'konig.cav.soc.track', pool: 'social:caviar', cooldown: 10, chance: 0.5, card: false,
    when: { all: [PROG, CAV] },
    title: 'TWO HUNDRED METERS',
    beats: [
      'Caviar wants to race you, over two hundred meters.',
      'She’s a sprinter. You’re not. She beats you by three lengths and is horrified.',
      'caviar: Sorry! Sorry. That wasn’t fair. You do the long ones.',
      'player: Again.',
      'She beats you again. You make her run four more. On the last one you lose by a length and a half, and you walk back to the rail looking pleased about it.',
      { do: { stats: { speed: 2 } } },
    ],
  },
  {
    id: 'konig.cav.soc.letter', pool: 'social:caviar', cooldown: 12, chance: 0.5, card: false,
    when: { all: [PROG, CAV, { bond: 'caviar', gte: 20 }] },
    title: 'A LETTER FROM VICTORIA',
    beats: [
      'Caviar’s mum has written, and there’s a page in it for you.',
      'Caviar reads it out at lunch, in the cafeteria, with her finger under each line.',
      'caviar: “Tell König thank you for keeping an eye on you. Tell her to eat more. Tell her we watched her last race on the satellite, and her dad shouted so much the chooks went off the lay.”',
      'caviar: Sorry. She does that. She adopts people. Dad’s worse.',
      'player: Tell her I eat enough.',
      'caviar: I’m not telling her that. She’ll post you food.',
    ],
  },
  {
    id: 'konig.cav.soc.hands', pool: 'social:caviar', cooldown: 8, card: false,
    when: WITH_CAV,
    title: 'THE LONG WAY',
    beats: [
      { if: PROG,
        then: ['Caviar wants to walk back from the track the long way, by the river, so it takes longer.', 'She holds your hand the whole way. At the dorm door she lets go, because of the first-years in the lobby. Then she takes it again, because she’s decided she doesn’t care.'],
        else: ['Caviar wants to walk the wall of the Institute’s grounds with you, all the way round, after training.', 'It takes an hour. She holds your hand the whole way, through two pairs of gloves, and asks the name of every building. You know all of them, and who built them, and when.'] },
      { do: { m: { stress: -2 } } },
    ],
  },
];

// ═════════════════════════ CAVIAR IN BAVARIA (2005+) ═════════════════════════
// Referenced, never described: post-Program only.

const CAV_POST = [
  {
    id: 'konig.cav.post.cold', trigger: 'turn', group: 'cavPost', priority: 30,
    when: { all: [BAV_CAV, { calYear: 2005 }, { month: { lte: 3 } }] },
    title: 'MINUS EIGHT', sub: 'The Institute · January',
    beats: [
      'Caviar has never been this cold in her life, and she wants you to know.',
      'It’s minus eight in the yard. She came to Bavaria with a jacket her dad lent her, which is a Victoria jacket, meant for Victoria, and she’s wearing it over three jumpers.',
      { if: { flag: 'cavScarf' },
        then: ['She has the sapphire-and-gold scarf on too. She borrowed it back from you in the first week.'],
        else: ['She found the sapphire-and-gold scarf at the bottom of your trunk, folded in three, and she’s wearing that too. She hasn’t said anything about where it was.'] },
      'caviar: My face hurts. Is that normal? Does your face hurt?',
      'player: No.',
      'caviar: Everyone’s face hurts! You just don’t say.',
      { prompt: 'Her teeth are chattering.', choice: [
        { text: 'Give her your coat.', do: { bond: { caviar: 4 } },
          then: ['Your coat comes down to her ankles. She disappears into it up to the ears.', 'caviar: Now you’ll be cold!', 'player: I don’t get cold.', 'caviar: You do. You just don’t say. Thank you.'] },
        { text: 'Put her hands in your pockets.', do: { bond: { caviar: 4 }, m: { stress: -4 } },
          then: ['You take her hands, which are freezing, and put them in your coat pockets with yours, and walk her across the yard like that.', 'It’s a stupid way to walk. You both nearly fall on the ice twice. Two squires coming the other way see the Head of Estate walking backward across the yard with the Australian in her pockets, and remember they have somewhere else to be.'] },
        { text: 'Take her into Munich for a coat.', do: { bond: { caviar: 3 }, m: { money: -90000 } },
          then: ['You take her to the shop in Munich where the house has bought its coats for fifty years. The tailor looks at her jacket, then at you, then measures her without a word.', 'The coat is sapphire. She didn’t pick it, and she doesn’t know why the tailor looks so pleased with himself.'] },
      ] },
    ],
  },
  {
    // The fan and the lamp, in one room. Referenced only.
    id: 'konig.cav.post.lights', trigger: 'turn', group: 'cavPost', priority: 30, chance: 0.5,
    when: { all: [BAV_CAV, { calYear: 2005 }, { any: [{ seen: 'konig.post.caviar.oath' }, { month: { gte: 4 } }] }] },
    title: 'LIGHTS OUT', sub: 'The Institute · the top floor',
    beats: [
      'The squires have noticed that Caviar doesn’t sleep in her own room.',
      'You find this out at twenty past four in the morning, on the stairs down from the top floor. Caviar is in front of you with her boots in her hand and her hair everywhere, in one of your shirts. It comes down past her knees.',
      'Two squires on their way up have stopped dead on the landing to stare.',
      'caviar: Morning! Sorry! Morning. It was chess! Very late chess.',
      'The room she was given in January is down the corridor. The bed in it is made, and nobody has slept in it for a month. Upstairs your fan runs all night on two, and her lamp is on your desk now, next to the board. She says she sleeps better with both. So do you.',
      { prompt: 'The squires are still staring.', choice: [
        { text: '“Laps. Until I say stop.”', do: { m: { hBeowulf: 1 }, bond: { caviar: 1 } },
          then: ['They go. You watch them all the way down.', 'caviar: That was mean.', 'player: They were staring.', 'caviar: I was staring! I’m wearing your shirt!'] },
        { text: 'Walk past them.', do: { bond: { caviar: 2 } },
          then: ['You walk past them with your face completely still. Caviar follows you down saying “Morning” to each of them, and “Sorry,” and “Morning.”'] },
        { text: 'Take her hand on the stairs.', do: { bond: { caviar: 4 }, m: { hGeriat: -1 } },
          then: [
            'You take her hand and walk her down past them.',
            'By lunch the whole Institute knows. By dinner Hedwig Geriat has asked you, very politely, in a note, whether Miss Caviar has been shown to her own room.',
            'You write “Yes.” on the bottom of the note and send it back.',
          ] },
      ] },
      { do: { rstage: { caviar: 4 } } },
    ],
  },
  {
    id: 'konig.cav.post.blood', trigger: 'turn', group: 'cavPost', priority: 28, chance: 0.4,
    when: { all: [BAV_CAV, { seen: 'konig.cav.post.cold' }, { meter: 'hGeriat', lt: 60 }] },
    title: 'BLOOD', sub: 'The committee room',
    beats: [
      'Hedwig Geriat wants to know where Caviar’s family comes from.',
      'She asks at the end of a session on the kitchens, very politely, with both hands folded on her cane.',
      'hedwig: Forgive an old woman, dear. Miss Caviar’s people. Australian, one is told. And before that?',
      'The room goes quiet. Seven heads look down at their papers.',
      { prompt: 'Geriat is smiling at you.', choice: [
        { text: 'Tell her. All of it.', hint: 'Geriat down. Honor up.', do: { m: { hGeriat: -3, honor: 2 }, bond: { caviar: 3 } },
          then: [
            'player: Her mother’s family is Filipino. Her father’s is Ethiopian. Her grandmother makes coffee for anyone who comes to the door. Her uncle Paolo bites. Her parents keep thirteen chickens. I know their names, in order of age. Would you like them?',
            'hedwig: That won’t be necessary.',
            'player: Then the session is closed.',
          ] },
        { text: '“That isn’t on the agenda.”', hint: 'Geriat down a little.', do: { m: { hGeriat: -1 } },
          then: ['hedwig: Of course. Of course not. Forgive me.', 'She writes something in the margin of her agenda. You can see her pencil moving from the head of the table.'] },
        { text: 'Let it go.', hint: 'Geriat up a little. Stress up. Self-worth down.', do: { m: { hGeriat: 1, stress: 6, worth: -1 } },
          then: ['You move on to the next item. Geriat nods, satisfied, as if you’d answered.', 'That night Caviar asks how the session went. You tell her it was about the kitchens.'] },
      ] },
    ],
  },
  {
    // MATE: her parents at Christmas, and two words on the terrace.
    id: 'konig.cav.post.christmas', trigger: 'turn', group: 'cavPost', priority: 34,
    when: { all: [BAV_CAV, { calYear: 2005 }, { month: 12 }] },
    title: 'MATE', sub: 'The Institute · Christmas',
    beats: [
      'Caviar’s parents fly in for Christmas: thirty hours from Melbourne to Munich, with a cooler of Anzac biscuits that customs nearly takes off them.',
      'Her dad shakes your hand at the gate and calls you “mate.”',
      'Nobody in the history of the house has ever called the Head of Estate mate. You decide, with your whole face, not to mind.',
      'Her mum hugs you. Nobody has hugged you at the gate of the Institute before either.',
      '--',
      'Dinner is in the great hall. You had the long table cleared, so the four of you sit at one end of forty meters of oak.',
      'Her mum spent the afternoon in the Institute kitchen with House Schulz’s cooks, and there’s pancit, the Filipino noodles she makes for every family party. Walburga Schulz sends up a note afterward asking for the recipe.',
      'Her dad tests you on the chickens. There are thirteen now. You name all thirteen, in order of age.',
      'He laughs so hard he has to put his fork down.',
      '--',
      'Late, on the terrace in the snow, you stand next to him and look out at the yard. You’re a head taller than he is.',
      'You’ve rehearsed this since October. It was longer when you rehearsed it.',
      'player: May I.',
      '“Took you long enough, mate,” he says, and slaps you on the back.',
      'Nobody has slapped you on the back in your life. You stand there and let him.',
      'Indoors Caviar is showing her mum the chess room, and hasn’t noticed a thing.',
      { do: { flags: { cavAsked: true }, bond: { caviar: 4 }, m: { stress: -8, hSchulz: 2 } } },
    ],
  },
  {
    // MATE IN ONE: the ring on the square between the kings.
    id: 'konig.cav.post.propose', trigger: 'turn', group: 'cavPost', priority: 34, chance: 0.5,
    when: { all: [BAV_CAV, { flag: 'cavAsked' }, { calYear: 2006 }, { turn: { lte: 10 } }] },
    title: 'MATE IN ONE', sub: 'The chess room · board twenty',
    beats: [
      'You want to ask Caviar to marry you, and you’ve set it up as a chess problem.',
      'Board twenty, after the squires have gone to bed: two kings, one square apart, and on the empty square between them, a ring from a jeweler in Munich. You kept the receipt. You keep every receipt.',
      'Caviar comes in with two mugs of Milo and stops in the doorway.',
      'caviar: Are we doing the king thing again? I know it now. I wrote it on my…',
      'She sees the ring.',
      'caviar: König.',
      'player: Your father said yes at Christmas. I asked him first. I know that’s the wrong order. I looked it up afterward.',
      'caviar: You asked Dad? At Christmas? He didn’t say anything! He winked at me for a week, I thought he had something in his eye!',
      'player: Will you.',
      'caviar: Will I what? You have to say the whole thing. Sorry. You do.',
      { prompt: 'She’s holding two mugs and can’t put them down anywhere.', choice: [
        { text: '“Marry me.”', do: { flags: { cavEngaged: true }, bond: { caviar: 8 }, m: { stress: -10, hGeriat: -3, hSchulz: 2 } },
          then: [
            'player: Marry me. Please.',
            'She puts both mugs down on the board. One of them knocks your king over.',
            'Then she picks the ring up off the square and puts it on herself, because you’re taking too long, and holds her hand out to show you, as if you hadn’t seen it.',
            'caviar: Yes. Obviously yes. Sorry. I have to phone Mum.',
          ] },
        { text: 'Say it in German.', do: { flags: { cavEngaged: true }, bond: { caviar: 8 }, m: { stress: -10, hGeriat: -3, hSchulz: 2 } },
          then: [
            'player: Heirate mich.',
            'caviar: I don’t know what that means!',
            'player: It means marry me.',
            'caviar: Yes! Then yes! Why would you say it in German?! Yes.',
            'She puts both mugs down on the board to hug you. One of them knocks your king over. Neither of you picks it up.',
          ] },
      ] },
    ],
  },
  {
    // ILLEGAL: friends by letter, if she went home.
    id: 'konig.cav.letters', trigger: 'turn', group: 'cavPost', priority: 20,
    when: { all: [POST, { flag: 'caviarGoodbye' }, NOT_CAV, { calYear: 2005 }, { month: { gte: 3 } }] },
    title: 'ILLEGAL', sub: 'Postcards from Victoria',
    beats: [
      'Caviar has been playing you at chess by post since February, and she’s losing.',
      'Every Monday a postcard comes from Victoria with a koala stamp: one move, in notation she copied out of a library book, and the news about the chickens.',
      'This week her knight has gone three squares straight up the board.',
      '~ “Knight to e5!! It went straight up, is that okay? Dad says hi. Number seven laid in the shed again. Mum says you look too thin in the papers. Sorry. She means it nicely. C.”',
      { prompt: 'There’s a postcard of the Institute on your desk, and a pen.', choice: [
        { text: 'Write “Illegal.”', do: { bond: { caviar: 3 } },
          then: ['You write it, and under it, smaller: “The little Umamusume moves in an L. Two and one. Try again. Z.”', 'Two weeks later the knight comes back in an L, and the card has three exclamation marks on it.'] },
        { text: 'Let the move stand.', do: { bond: { caviar: 4 }, m: { stress: -2 } },
          then: ['You play on as if the knight could do that, and answer with a pawn. It’s the first illegal move you’ve ever let stand on a board. You don’t tell her.'] },
      ] },
    ],
  },
];
// ═════════════════════════ VENUS ═════════════════════════
// During the Program she's in Japan only for the big G1s (index.js castTravels), so race days are
// the meetings, and the lobby payphone is the rest of it.

// Post's own scenes cover these races after the Program (post.js); the race:after pool stays out.
const BIG_EU = ['king-george-vi-and-queen-elizabeth-stakes', 'prix-de-larc-de-triomphe', 'grosser-preis-von-baden', 'konigsstatten-kronungsrennen'];
const NOT_BIG = { fn: (ctx) => !BIG_EU.includes(ctx.race?.id || ctx.lastRace?.raceId) };

const VENUS = [
  {
    id: 'konig.venus.race.first', trigger: 'race_after', priority: 40,
    when: { all: [VEN_RACE, VEN_OK, PROG] },
    title: 'VENUS PAQUES', sub: '{race} · after the finish',
    beats: [
      { if: { lastRace: { lostTo: 'venus' } },
        then: ['Venus Paques beat you, and she’s running across the turf to tell you how good you were.'],
        else: ['Venus Paques finished behind you, and she’s running across the turf to congratulate you.'] },
      'Royal Stables of Versailles. World No.2, and the only runner who has ever made you work for it. She flew in from Paris for this race.',
      'First she stops at the starter’s stand and shakes the starter’s hand in both of hers, beaming, the way she does after every race she runs. Then she comes to you.',
      'She speaks German to you, because you’re German. Her accent is so thick it takes you a moment every time.',
      'venus: König! You were magnifique. At the thousand meters you just go, and nobody can follow. I tried! I couldn’t! How do you do that?',
      'player: I run faster.',
      'venus: Yes! But how? Teach me. Please. I know I ask every time. I will ask until you say yes.',
      'player: You asked twice in Germany.',
      'venus: And you said no! Both times! You remember..!',
      'She looks delighted that you remember.',
      { prompt: 'She’s bouncing on her toes.', choice: [
        { text: '“No.”', do: { bond: { venus: 2 }, rivalry: { venus: 2 } },
          then: ['venus: Third time! Next time, then.', 'She shakes your hand in both of hers, the same as the starter, and runs off to thank the girl who came last.'] },
        { text: 'Tell her about the thousand.', do: { bond: { venus: 5 }, rivalry: { venus: -3 } },
          then: [
            'player: You wait for the last turn. That’s too late. I go at the thousand because nobody wants to go at the thousand. It hurts. If I go there, everyone behind me has to decide whether to follow, and deciding costs them a length.',
            'venus: It hurts?',
            'player: Yes.',
            'venus: Oh, that’s wonderful. Thank you! Thank you. I will try it, and it will hurt, and I will think of you.',
            'player: Don’t think of me. Think of the distance.',
            'venus: Both!',
          ] },
        { text: 'Walk away.', do: { rivalry: { venus: 3 } },
          then: ['You walk to the tunnel. She calls “Next time!” after you, happily, in French and then in German in case you missed it.'] },
      ] },
      'Before she goes she writes a phone number on the back of your race card. Her handwriting is enormous.',
      'venus: The stables office, at Versailles. Ask for me, they will find me. Call me to say no a fourth time!',
      { do: { flags: { venusNumber: true }, meet: ['venus'] }, silent: true },
      stamp('venusFirstAt'),
      stamp('venusRaceAt'),
    ],
  },
  {
    // Every race day after the first, as an afterthought to the race (so it survives other scenes).
    id: 'konig.venus.race', pool: 'race:after', priority: 2, cooldown: 1, card: false,
    when: { all: [VEN_RACE, VEN_OK, NOT_CAV, NOT_BIG, { seen: 'konig.venus.race.first' }, since('venusRaceAt', 1)] },
    title: 'VENUS',
    beats: [
      { if: WITH_VEN, then: [{ random: [
        ['Venus runs over after the race and kisses you on both cheeks in front of the stand, and then once more, not on the cheek.', 'venus: Sorry! I couldn’t wait. Are you angry?', 'player: No.', 'venus: You look angry.', 'player: I always look like this.', 'venus: I know. I love it.'],
        ['Venus has four hours before her flight, and she wants to spend every one of them with you.', 'You spend them in a café by the station. She holds your hand across the table the whole time and drinks her coffee left-handed, and tells you about every runner in the race, including the ones who beat you both.', 'At the barrier she does la bise twice, and then a third time, because she says the first one didn’t count.'],
        ['Venus wants to know what you thought of her race, honestly.', 'player: You went at the thousand. Good. Your arms still go wide at the end. You eat too much before.', 'venus: I love you.', 'player: Your arms, Venus.', 'venus: I love you, and I will fix my arms.'],
      ] }], else: [{ if: { lastRace: { lostTo: 'venus' } }, then: [
        'Venus beat you today, and she’s the one apologizing.',
        'venus: I’m sorry! I didn’t mean… I mean, I did, it’s a race. But I’m sorry. Are you angry? You look angry.',
        'player: I always look like this.',
        'venus: Ah. Good. Then teach me how you lost! No. Wait. That’s a terrible thing to say. I’m so happy I’m saying terrible things.',
        'player: You went at the thousand.',
        'venus: I did! Like you!',
        'You walk off before she can hug you. She hugs the starter instead.',
        { do: { rivalry: { venus: 2 } }, silent: true },
      ], else: [{ random: [
        ['Venus catches up with you in the tunnel under the stands.', 'venus: Again! Again, please! Can we run it again tomorrow? I know we can’t. I wish we could.', 'player: The race is over.', 'venus: I know! That’s the sad part.', 'She walks the whole tunnel with you, talking in her terrible German about the turf, the crowd, the girl in pink who cried at the start, your stride at the thousand, and the starter, who had a very kind face. At the end she runs back the other way to thank him again.'],
        ['The press puts you next to Venus at the long table after the race, because they want a picture of the world’s top two.', 'reporter: Miss König, what do you think of Miss Paques?', 'player: She’s fast.', 'reporter: Miss Paques? The same question.', 'venus: She’s the best runner in the world, and one day she will teach me, and then I will be the second best runner in the world, but closer. Also your microphone is very nice.', 'Under the table she taps your boot with hers, twice. You move your boot. She finds it again.'],
        [{ if: PROG,
          then: ['Venus finds you outside the stands with two crêpes from a stall in the car park.', 'venus: They aren’t French. They’re Japanese crêpes. There’s cream, and a whole strawberry, and… cake? Inside? I don’t understand it. I love it. One is yours.', 'player: I don’t eat before my cooldown.', 'venus: Then after! I’ll hold it!', 'She holds it for the full twenty minutes, standing at the rail, and gives it to you when you’re finished. The cream has gone everywhere.', 'venus: You see? I can be patient. Now teach me.'],
          else: ['Venus finds you outside the stands with two paper cones of frites from a van in the car park.', 'venus: One is yours. With mayonnaise. Don’t argue, it’s the correct way.', 'player: I don’t eat before my cooldown.', 'venus: Then after! I’ll hold it!', 'She holds it for the full twenty minutes, standing at the rail. By the time you’re finished it’s stone cold, and she’s eaten half of it.', 'venus: You see? I can be patient. Mostly.'] }],
        ['Venus is in the room next to yours at the hotel by the course, and at one in the morning she knocks.', 'venus: I’m so sorry! I can hear your fan through the wall. I can’t sleep.', 'player: I can’t turn it off.', 'venus: No, no! I want one! At Versailles the stables are never quiet. Here it’s so quiet. I lie there listening to your fan through the wall, and I think, ah, she has the right idea.', 'You don’t lend her yours. You go down to the front desk at one in the morning and make them find her another one.'],
      ] }] }] },
      { do: { bond: { venus: 3 }, m: { stress: -3 } } },
      stamp('venusRaceAt'),
    ],
  },
  {
    id: 'konig.venus.call.first', trigger: 'turn', group: 'venArc', priority: 20,
    when: { all: [PROG, VEN_OK, NOT_CAV, { flag: 'venusNumber' }, since('venusFirstAt', 2)] },
    title: 'LONG DISTANCE', sub: 'Dorm B · eight in the evening',
    beats: [
      'Venus Paques calls Dorm B at eight in the evening, and asks for you.',
      'The payphone in the lobby rings. A first-year answers it, listens, and runs up two flights to knock on 216. She says it’s a call from France, very fast, and runs away again.',
      { if: CAV, then: [
        'caviar: (from her bed) France? Who do you know in France?',
        'player: Nobody.',
        'caviar: Then who’s calling you from France? Sorry. It’s not my business. Who is it?',
      ] },
      'You go down. It’s lunchtime at Versailles. Venus is calling from the stables office, and somebody behind her is shouting about a delivery.',
      'venus: König! It’s me! It’s Venus! The Tracen office gave me the number. I said I was your cousin. I’m sorry. Is it late? It’s lunch here.',
      'player: It’s eight. I go to bed at nine.',
      'venus: At nine! Then I have one hour. What were you doing?',
      'player: Reading. A chess book.',
      'venus: Read me some!',
      'player: It’s upstairs.',
      'venus: I’ll wait!',
      { prompt: 'She means it.', choice: [
        { text: 'Go up and get the book.', do: { bond: { venus: 4 }, rstage: { venus: 1 } },
          then: [
            'You go up two flights for the book and come down again. She’s still on the line, humming.',
            'You read her a page of endgames, putting it into German as you go. She doesn’t understand any of it, says so, and asks for another page. You read her four.',
            'At the end the line is quiet for so long you think she’s hung up.',
            'venus: Again tomorrow?',
            'player: It’s an international call.',
            'venus: I know! I’ll pay. Again tomorrow!',
          ] },
        { text: '“What do you want?”', do: { bond: { venus: 2 }, rstage: { venus: 1 } },
          then: [
            'venus: Nothing! To say hello. To say your race was beautiful. To ask you to teach me, and you will say no. Now you said no. Okay! Goodnight, König!',
            'She hangs up. The whole call took a minute and a half.',
          ] },
        { text: 'Hang up.', do: { rivalry: { venus: 2 } },
          then: [
            'You put the receiver down.',
            'It rings again a minute later. You pick it up.',
            'venus: I think we were cut off!',
            { do: { bond: { venus: 1 } }, silent: true },
          ] },
      ] },
    ],
  },
  {
    id: 'konig.venus.call', trigger: 'turn', group: 'venLife', once: false, cooldown: 4, chance: 0.35,
    when: { all: [PROG, VEN_OK, NOT_CAV, { seen: 'konig.venus.call.first' }] },
    title: 'LONG DISTANCE', sub: 'Dorm B · the lobby payphone',
    beats: [
      { if: WITH_VEN, then: [{ random: [
        ['You call Venus from the lobby payphone at a quarter to seven, after the track. It’s nearly midnight at Versailles, and she stays up for it every night.', 'venus: Tell me about your fan.', 'player: It’s a fan.', 'venus: Tell me anyway. I want to hear what you hear when you sleep.', 'So you tell her. It has three settings, and you use two. On three it rattles on the left. The blades are gray, and there’s a crack in the guard from the plane.', 'By the rattle she’s asleep. You can hear her breathing down the line from nearly ten thousand kilometers away, and you stay on until the card runs out.'],
        ['Venus says something in French at the end of every call, and every time you say “Yes.”', 'venus: That isn’t the answer, you know. To what I said.', 'player: What’s the answer?', 'venus: You say it back. In German is fine. In French is better.', 'player: Yes.', 'She laughs so loud that somebody in the stables office tells her to be quiet.'],
        [(ctx) => {
          const w = Math.max(1, Math.round((24 - ctx.game.state.time.turn) * 2.17));
          return [
            'Venus has the last day of your Program circled on the calendar over her bed, and she counts down to it on the phone every week.',
            `venus: ${w === 1 ? 'One week' : `${cap(word(Math.min(w, 59)))} weeks`}! Then you’re in Bavaria, and I drive. Eight hours. I looked at the map. I’ll bring croissants.`,
            'player: The house has a kitchen.',
            'venus: Not with my croissants in it!',
          ];
        }],
      ] }], else: [{ random: [
        ['Venus calls the lobby at eight to tell you she tried the thousand.', 'venus: I went at the thousand meters on Sunday! It hurt! You were right, it hurt so much. I came fourth.', 'player: Where?', 'venus: Longchamp.', 'player: You went too early. Longchamp has the false straight. It bends once before the real one.', 'venus: The what?', 'You explain the false straight for ten minutes.', 'venus: Again, please! Slower! I’m writing it down!'],
        ['Venus calls the lobby at eight to play you a record.', 'venus: You like brass! You said so to the press in Tokyo. “Brass and percussion. Nothing with strings.” So listen!', 'She holds the receiver up to a record player: a military band from Paris, all trumpets and drums. It sounds terrible down a phone line from France. You listen to the whole side anyway.'],
        ['Venus calls the lobby at eight, and she’s bought a chess set.', 'venus: Okay. It’s on my bed. Tell me what to do.', 'player: e4.', 'venus: What is e4?', 'player: The pawn in front of your king. Two squares forward.', 'venus: Which one is the king?', 'player: The tall one with the cross.', 'venus: They’re all tall!', 'It takes forty minutes to get the board set up. You never get as far as move two.'],
        ['Venus calls the lobby at eight and doesn’t have a reason.', 'venus: I don’t have a reason. Is that allowed?', 'player: It’s expensive.', 'venus: Then tell me your whole day, and make it expensive.', 'So you tell her: up at half past four, boots, left one first, water at ninety-four degrees, four minutes in the press, the track until half past six. She stops you after every line.', 'venus: Ninety-four! Why ninety-four?', 'player: Ninety-five burns it.', 'venus: Of course. Of course it does. Go on!'],
      ] }] },
      { do: { bond: { venus: 3 }, m: { stress: -3 } } },
      // However the first call went, she keeps calling, and it starts to work.
      { if: { all: [{ bond: 'venus', gte: 20 }, { rstage: 'venus', lt: 1 }] }, then: [{ do: { rstage: { venus: 1 } }, silent: true }] },
    ],
  },
  {
    // Caught waiting by the phone.
    id: 'konig.venus.call.wait', trigger: 'turn', group: 'venArc', priority: 22,
    when: { all: [PROG, VEN_OK, FREE, { seen: 'konig.venus.call.first' }, { rstage: 'venus', gte: 1 }, { rstage: 'venus', lt: 2 }, { bond: 'venus', gte: 28 }] },
    title: 'EIGHT O’CLOCK', sub: 'Dorm B · the lobby',
    beats: [
      'It’s ten to eight, and you’re sitting on the bench in the Dorm B lobby, next to the payphone, for no reason.',
      'You have a chess book open. You’ve been on the same page since half past seven.',
      { if: CAV, then: [
        'Caviar comes in from the konbini with a bag of instant noodles, and stops.',
        'caviar: Are you waiting for a call?',
        'player: No.',
        'caviar: You’re sitting next to the phone.',
        'player: I’m reading.',
        'caviar: You haven’t turned the page. Sorry! I’m not watching. I’m going. I’m gone.',
      ] },
      'At eight exactly the payphone rings, and you have it off the hook before the first ring has finished.',
      { if: CAV, then: ['Halfway up the stairs, Caviar stops for a second. Then she goes on up.'] },
      'venus: König! You answered so fast. Were you sitting by the phone?',
      { prompt: 'She sounds delighted.', choice: [
        { text: 'Pursue', do: { bond: { venus: 4 }, rstage: { venus: 2 } },
          then: ['player: Yes.', 'venus: Oh. Oh! Me too. I’ve been sitting by this one since breakfast. The stables manager thinks I’m mad.'] },
        { text: 'Waver', do: { bond: { venus: 1 }, add: { venusWaver: 1 } },
          then: ['player: It was next to me.', 'venus: Ah. Lucky!', 'She talks until five to nine. You don’t mention how long you’d been sitting there.'] },
      ] },
    ],
  },
  {
    id: 'konig.venus.plan', trigger: 'race_after', priority: 36,
    when: { all: [VEN_RACE, VEN_OK, PROG, FREE, { calYear: { gte: 2003 } }, since('venusRaceAt', 1), { rstage: 'venus', gte: 1 }, { bond: 'venus', gte: 22 }] },
    title: 'FOUR PAGES', sub: '{race} · the bus to the airport',
    beats: [
      'Venus asked you to teach her again today. This time you’ve written it down.',
      'Four pages, both sides, on the back of the race program and the starter’s list, in your square handwriting: her stride at the thousand, her habit of looking back at the last turn, her arms, which go wide when she’s tired, and what she eats before a race, which is too much. A plan for twelve weeks, by the day.',
      'You didn’t decide to write it. You sat down after the race to write to the house, and this came out instead.',
      'Her bus to the airport leaves in ten minutes.',
      { prompt: 'The pages are in your hand.', choice: [
        { text: 'Pursue', do: { bond: { venus: 6 }, rstage: { venus: 2 }, flags: { venusPlan: true } },
          then: [
            'You give it to her at the bus door. She reads the first page standing right there, while the driver waits.',
            'venus: You wrote me a plan. Four pages. You put what I eat!',
            'player: You eat too much before a race.',
            'venus: I know! Everyone says! Nobody ever wrote it down!',
            'She’s crying and laughing at the same time, and she hugs you before you can step back, pages and all.',
            'venus: I will do all of it. Every day. Thank you. Thank you!',
            'She reads it the whole way out of the car park with her face against the window.',
          ] },
        { text: 'Waver', do: { add: { venusWaver: 1 } },
          then: ['You fold the pages in four and put them in your bag. She waves from the bus with both hands. You lift one.'] },
      ] },
      stamp('venusRaceAt'),
    ],
  },
  {
    // LA BISE: the confession, on a race day in 2004.
    id: 'konig.venus.confess', trigger: 'race_after', priority: 40,
    when: { all: [VEN_RACE, VEN_OK, PROG, FREE, { notFlag: 'venusHeld' }, { calYear: 2004 }, { rstage: 'venus', gte: 2 }, { bond: 'venus', gte: 40 }] },
    title: 'LA BISE', sub: '{race} · the bus to the airport',
    beats: [
      'Venus flies home tonight, and she’s come to say goodbye at the bus.',
      'In France you kiss people on both cheeks to say hello and goodbye. It’s called la bise. Venus does it to everyone: the starter, the girl who came last, the bus driver, the reporters. She’s never done it to you, because the first time she tried, you stepped back.',
      'venus: Okay. I go. Next time, Paris? You come for the Arc? You won’t. Okay! Next time in Tokyo, then.',
      'She leans in for la bise, and stops halfway, because she remembers.',
      'venus: Ah. Sorry. I forget you don’t like it.',
      '<3 Your heart is going hard.',
      { prompt: 'She’s stopped a hand’s width from your face.', choice: [
        { text: 'Pursue', do: TOGETHER_VEN,
          then: [
            'You don’t step back.',
            'She kisses your left cheek, then your right, and then she stops and looks at you, and doesn’t move away.',
            'venus: König.',
            'venus: Je t’aime. I think. No. I know. Sorry. I’m sorry. In German… Ich liebe dich. Is that right? My German is so bad.',
            'player: Your accent is terrible.',
            'venus: Yes. Is that a yes?',
            'player: Yes.',
            'She kisses you properly, beside the bus, in front of the driver and the two photographers at the gate.',
            'Then she gets on, because the plane won’t wait, and presses both hands flat on the window, and waves with both of them all the way out of the car park.',
          ] },
        { text: 'Waver', do: { flags: { venusHeld: true }, bond: { venus: -2 } },
          then: [
            'You step back, the same as always.',
            'venus: Of course! Sorry. Goodbye, König. I’ll call.',
            'She does la bise to the bus driver instead, and he goes red to the neck.',
          ] },
      ] },
      stamp('venusRaceAt'),
    ],
  },
  {
    // The same, by phone, if no race day comes in time.
    id: 'konig.venus.confess.call', trigger: 'turn', group: 'venArc', priority: 30, chance: 0.4,
    when: { all: [PROG, VEN_OK, FREE, { notFlag: 'venusHeld' }, { notSeen: 'konig.venus.confess' }, { calYear: 2004 }, { turn: { gte: 18 } },
      { rstage: 'venus', gte: 2 }, { bond: 'venus', gte: 40 }] },
    title: 'IN GERMAN', sub: 'Dorm B · the lobby payphone',
    beats: [
      'Venus says something in French at the end of the call, and won’t tell you what it means.',
      'venus: …bonne nuit, König. Je t’aime.',
      'player: What was the last part?',
      'venus: Nothing! Goodnight!',
      'player: Venus.',
      'The line from France goes very quiet.',
      'venus: Okay. In German. Ich… liebe dich. Is that how you say it? Tell me if it’s wrong.',
      { prompt: 'She’s waiting, nearly ten thousand kilometers away.', choice: [
        { text: 'Pursue', do: TOGETHER_VEN,
          then: [
            'player: Your accent is terrible.',
            'venus: Is that a yes?',
            'player: Yes.',
            'She shrieks. Somebody in the stables office shouts at her in French. She shouts back that she’s in love and she doesn’t care who knows.',
            { if: CAV, then: ['When you get back up to 216, Caviar has the blanket pulled over her head. You can’t tell if she’s asleep.'] },
          ] },
        { text: 'Waver', do: { flags: { venusHeld: true }, bond: { venus: -2 } },
          then: ['player: Goodnight, Venus.', 'venus: Goodnight! Sorry. Goodnight.', 'She hangs up first, for the first time.'] },
      ] },
    ],
  },
  {
    // Caviar works it out.
    id: 'konig.venus.ld.caviar', trigger: 'turn', group: 'cavArc', priority: 30,
    when: { all: [PROG, WITH_VEN, CAV, HOME, since('partnerAt', 1), { calYear: 2004 }] },
    title: 'ROOMMATES', sub: 'Room 216',
    beats: [
      'Caviar wants to know who you call from the lobby every morning after the track.',
      'caviar: Is it Venus? It’s Venus. You come back up the stairs smiling. You don’t smile at anything.',
      'player: I don’t smile.',
      'caviar: You do on the stairs.',
      'caviar: That’s good! That’s really good. She seems so nice. She hugged me at the Japan Cup, and I’d never even met her.',
      'She turns back to her side of the room and refolds a jumper that was already folded.',
      'caviar: Sorry. I’m really happy for you. I am.',
      { prompt: 'She’s folding it again.', choice: [
        { text: 'Thank her.', do: { bond: { caviar: 1 } },
          then: ['player: Thank you.', 'caviar: What for? Sorry. You’re welcome!', 'She takes her phone cards down to the lobby an hour early and calls home, very quietly.'] },
        { text: 'Ask if she’s all right.', do: { bond: { caviar: 2 } },
          then: ['caviar: Me? I’m fine! I’m always fine.', 'player: You’ve folded that four times.', 'caviar: It’s a hard jumper to fold.', 'She doesn’t turn round.'] },
      ] },
    ],
  },

  // ── Bavaria: her visits, and Versailles ──
  {
    id: 'konig.venus.visit.first', trigger: 'turn', group: 'venVisit', priority: 32,
    when: { all: [BAV_VEN, { notFlag: 'venusVisit' }] },
    title: 'CROISSANTS', sub: 'The Institute gate',
    beats: [
      'Venus has driven to Bavaria for the weekend, and she’s brought croissants for the whole Institute.',
      'The last time she came it was on the night train. This time it’s eight hours from Versailles in a small car with French plates, and the guard at the gate wouldn’t let it in until you came down yourself. On the back seat are four paper bags of croissants.',
      'venus: I didn’t know what kind you like. So I brought every kind. And for the girls! How many girls do you have?',
      'player: Two hundred squires. A thousand and twelve aspirants.',
      'venus: Oh. I need more croissants.',
      'Every window on the yard side of the Institute has squires in it. Heinrich Beowulf’s guard captain is watching the French car from the gatehouse, and hasn’t blinked.',
      { prompt: 'She’s holding out a croissant, and the whole house is watching.', choice: [
        { text: 'Kiss her in the yard.', hint: 'Geriat and Beowulf down a little. Self-worth up.', do: { bond: { venus: 5 }, m: { hGeriat: -2, hBeowulf: -1, worth: 2 } },
          then: [
            'You kiss her in the middle of the yard, in front of every window.',
            'venus: Oh! In front of everyone? You?',
            'player: Let them look.',
            'By evening House Geriat has asked, by note, how long the French car will be staying. You write “The weekend” at the bottom, then cross it out and write “Every weekend.”',
          ] },
        { text: 'Take the croissant.', do: { bond: { venus: 3 } },
          then: ['You take the croissant. She watches you eat the whole thing with her hands clasped under her chin.', 'venus: Good? It’s good. I knew it. I asked the baker which one a German would like, and he was very rude about Germans, and I didn’t listen.'] },
        { text: 'Walk her inside.', do: { bond: { venus: 1 }, m: { stress: 3 } },
          then: ['You take her bags and walk her inside, fast, away from the windows.', 'venus: Are you ashamed of me? You can say. I’ll understand.', 'player: No. They stare.', 'venus: Let them! I’m very nice to look at.'] },
      ] },
      { do: { flags: { venusVisit: true } }, silent: true },
      stamp('venusVisitAt'),
    ],
  },
  {
    id: 'konig.venus.visit.end', trigger: 'turn', group: 'venVisit', priority: 40, once: false, card: false,
    when: { all: [{ flag: 'venusVisit' }, { any: [since('venusVisitAt', 2), { not: BAV_VEN }] }] },
    title: 'GOODBYE', sub: 'The Institute gate',
    beats: [
      { random: [
        ['Venus drives back to Versailles on Sunday night.', 'She does la bise with the guard at the gate, who has stopped trying to prevent it.', 'venus: Two weeks! Maybe three. Call me every night.', 'player: At nine.', 'She honks twice at the bottom of the drive. Up at the windows, two squires wave back before they remember they aren’t supposed to.'],
        ['Venus has to go back early. Versailles has entered her for a race on Sunday, and she found out from the newspaper.', 'venus: Nobody tells me anything! I read it in L’Équipe like a stranger.', 'player: Win it.', 'venus: For you?', 'player: For the distance.', 'venus: For the distance, and for you, and you can’t stop me.'],
        ['Venus leaves at four in the morning so she won’t wake anybody, and the bells go at half past while she’s still trying to get the car to start.', 'Six squires push it down the drive in their nightclothes. She thanks every one of them by name. She asked them their names on Friday.'],
      ] },
      { do: { flags: { venusVisit: false } }, silent: true },
      stamp('venusVisitEnd'),
    ],
  },
  {
    id: 'konig.venus.visit.start', trigger: 'turn', group: 'venVisit', priority: 24, once: false, chance: 0.4, card: false,
    when: { all: [BAV_VEN, { notFlag: 'venusVisit' }, { seen: 'konig.venus.visit.first' }, since('venusVisitEnd', 5)] },
    title: 'VENUS', sub: 'The Institute gate',
    beats: [
      { random: [
        ['Venus is here for the week, between races. She says Versailles is too quiet without your fan on the other end of the phone.'],
        ['Venus came straight from a race at Saint-Cloud, still in her silks under her coat, with her number pinned on. She won. She wants to tell you about every meter of it.'],
        ['Venus turns up on Friday with a crate of apples for the kitchen. Walburga Schulz is so pleased she lets her into the kitchen, where nobody is let in.'],
        ['Venus came on the night train from Paris, and she’s in the yard at half past four to watch you run, wrapped up in your spare coat.'],
      ] },
      { do: { flags: { venusVisit: true }, bond: { venus: 2 } }, silent: true },
      stamp('venusVisitAt'),
    ],
  },
  {
    id: 'konig.venus.versailles', trigger: 'turn', group: 'venVisit', priority: 26,
    when: { all: [BAV_VEN, { notFlag: 'venusVisit' }, { seen: 'konig.venus.visit.first' }, since('venusVisitEnd', 2)] },
    title: 'VERSAILLES', sub: 'The Royal Stables',
    beats: [
      'Venus wants you to come to Versailles for once, and see where she lives.',
      'You take the night train from Munich to Paris on a Friday. It’s the first time you’ve left Bavaria for anything that wasn’t a race or the house’s business.',
      'The Royal Stables are across the square from the palace: a long stone building put up for the king’s runners three hundred years ago, where the runners of Versailles still live and train. Venus shows you all of it. She knows everybody. Everybody kisses you on both cheeks, and you let them.',
      'Her room is at the top, under the roof. It’s small. One wall is covered in photographs of every runner she’s ever raced, with the dates. You’re on there more than anyone.',
      'By the bed there’s a desk fan, new, with the price sticker still on.',
      'venus: For you! So you can sleep. I tested it. It’s very loud. I hope it’s loud enough.',
      'player: Which setting?',
      'venus: The highest! Obviously!',
      'player: …It’s loud enough.',
      '--',
      'In the morning the fan is still going, and she’s asleep against your back with her arm over you. You don’t get up at half past four. You don’t get up until eight, for the first time since you were eight years old.',
      { do: { rstage: { venus: 4 }, bond: { venus: 6 }, m: { stress: -12, energy: 10, hGeriat: -1 } } },
    ],
  },
  {
    id: 'konig.venus.eve.board', pool: 'evening:venus', cooldown: 4, card: false,
    when: BAV_VEN,
    title: 'BOARD TWENTY',
    beats: [
      { random: [
        ['Venus wants a chess lesson at board twenty.', 'She loses in eleven moves and claps.', 'venus: Again! Again, please!', 'You play her nine times. She loses nine times, gets one move further every time, and tells you so every time.'],
        ['Venus wants to know why there’s a Z carved into the corner of board twenty.', 'player: I was nine. Mother had it sanded out. I carved it again.', 'venus: Twice?', 'player: Four times.', 'venus: And then she stopped?', 'player: Then she had it varnished over.'],
      ] },
      { do: { stats: { intelligence: 1 } } },
    ],
  },
  {
    id: 'konig.venus.eve.fan', pool: 'evening:venus', cooldown: 8, card: false,
    when: BAV_VEN,
    title: 'THE TOP FLOOR',
    beats: [
      'Venus wants to fall asleep to your fan, and she wants to talk until she does.',
      'She lies with her head on your stomach and tells you about every runner in Europe: who’s good, who’s kind, who cheats at cards. She keeps losing her place, because the fan blows her hair in her face.',
      'venus: How do you sleep with this? It’s a storm.',
      'player: Badly, without it.',
      'venus: Then I will learn. I will learn everything.',
      'A few minutes later she’s asleep in the middle of a sentence, in French.',
    ],
  },
  {
    id: 'konig.venus.soc.run', pool: 'social:venus', cooldown: 4, card: false,
    // In person only (a visit); on the phone it's venus_calls.js.
    when: { all: [BAV_VEN, { here: 'venus' }] },
    title: 'HALF PAST FOUR',
    beats: [
      'Venus wants to train with you, at half past four, in the yard.',
      'She comes down in your spare coat, yawning, with her hair in a knot. The squires who run behind you every morning spend all twelve laps staring at her.',
      'At the eighth lap she goes early, at what would be the thousand, and you let her go, and then you go past her anyway.',
      'venus: You let me go!',
      'player: You went too early. Again.',
      'venus: Again! Again, please!',
      { do: { stats: { speed: 1, stamina: 1 } } },
    ],
  },
];
// ═════════════════════════ THE PHOTOGRAPH ═════════════════════════
// A tabloid has König and her partner. Margarethe Fritz can bury it, at a price, or it runs.

const PHOTO_BURY = {
  text: 'Bury it. (Treasury −€60k)', req: { meter: 'treasury', gte: 60 }, lockText: 'The treasury can’t cover it.', hint: 'Fritz up. Self-worth down.',
  do: { flags: { photo: 'buried' }, m: { treasury: -60, hFritz: 4, worth: -2 } },
  then: [
    'margarethe: Done. It won’t run anywhere. I’ll let you know about the favor.',
    { if: WITH_CAV,
      then: [
        'You tell Caviar that night. She sits down on the end of her bed very fast.',
        'caviar: My parents would have seen it. Everyone at home would have seen it. Thank you. Thank you. I’m sorry it cost anything.',
        'player: It cost the house. Not you.',
        { do: { bond: { caviar: 3 } }, silent: true },
      ],
      else: [
        'You tell Venus that night. There’s a pause on the line from France.',
        'venus: You hid me?',
        'player: I bought the photograph.',
        'venus: Then can I have it? If it’s yours now? I want to put it on my wall.',
        { do: { bond: { venus: -1 } }, silent: true },
      ] },
  ],
};
const PHOTO_RUN = {
  text: 'Let it run.', hint: 'Fritz, Geriat and Beowulf down. Self-worth up.',
  do: { flags: { photo: 'ran' }, m: { hFritz: -4, hGeriat: -5, hBeowulf: -2, worth: 3 } },
  then: [
    'margarethe: As you like. I’ll be at my desk on Monday, answering the telephone.',
    { if: WITH_CAV,
      then: [
        'It runs on Monday, on page two, with her name under it.',
        'By Tuesday there are photographers at the gate, and Caviar won’t leave the room. She sits on the floor with her back against the bed and her hands over her ears.',
        'You stand in the doorway with your arms folded for two days. Nobody gets past the top of the stairs.',
        'caviar: (on the second night) You could have stopped it. Margarethe said. Why didn’t you?',
        'player: Because it’s true. I won’t pay to make it not true.',
        'She thinks about that for a long time, still on the floor.',
        'caviar: Okay. Okay. Then stay in the doorway.',
        { do: { bond: { caviar: 4 }, castStress: { caviar: 20 } }, silent: true },
      ],
      else: [
        'It runs in Paris on Saturday and in Munich on Monday.',
        'Venus buys forty copies at the Gare Saint-Lazare and calls you from the kiosk.',
        'venus: You let it run! You let it run! We’re on the front page. My stables manager is furious. I don’t care!',
        'venus: My mother has cut it out and put it on the fridge. Your committee will be very angry. I’m so happy.',
        { do: { bond: { venus: 4 } }, silent: true },
      ] },
  ],
};

const PHOTO = [
  {
    id: 'konig.photo', trigger: 'turn', group: 'photo', priority: 36, chance: 0.4,
    when: { all: [{ flag: 'partner' }, { notFlag: 'photo' }, { notFlag: 'warOn' }, since('partnerAt', 2)] },
    title: 'THE PHOTOGRAPH', sub: 'House Fritz',
    beats: [
      'Margarethe Fritz has a photograph of you, and she wants to know what to do with it.',
      { if: PROG,
        then: ['She rings the lobby payphone in Dorm B at seven in the morning, and a first-year runs up to fetch you. It’s the middle of the night in Munich, and Margarethe is still at her desk.'],
        else: ['She’s in your study at seven in the morning with a brown envelope, waiting to be asked to sit.'] },
      { if: WITH_CAV,
        then: [
          { if: PROG,
            then: ['A weekly in Munich has bought it from a photographer in Tokyo: you and Caviar by the river at night, holding hands. Your face is clear. Hers is half turned away, because she was laughing at something.'],
            else: ['A weekly in Munich has bought it from a photographer at Starnberg: you and Caviar on the lake path, her arm through yours. Your face is clear. Hers is half turned away, because she was laughing at something.'] },
          'margarethe: Page two, on Monday. “The Head of Estate’s Australian.” They have her name, her house and the farm in Victoria. They want a quote from her parents.',
        ],
        else: [
          { if: { seen: 'konig.venus.confess' },
            then: ['A Paris paper has bought it from a photographer at a racecourse: you and Venus Paques, kissing, beside the airport bus. A Munich weekly wants it the Monday after.'],
            else: ['A Paris paper has bought it from a photographer at a station: you and Venus Paques at the barrier, in the middle of la bise, the third one, the one that isn’t on the cheek. A Munich weekly wants it the Monday after.'] },
          'margarethe: The Head of Königsstätten and the Royal Stables of Versailles. The front page, in Paris. They’re calling it a treaty. Hedwig Geriat has called me twice already.',
        ] },
      'margarethe: I can make it go away. It will cost the house sixty thousand, and one favor, of my choosing. Or I let it run, and you read about yourself on Monday with everyone else.',
      'margarethe: I would have liked to be told first. I always like to be told first.',
      { prompt: 'She’s waiting for an answer.', choice: [
        PHOTO_BURY,
        PHOTO_RUN,
        { text: 'Ask her first.',
          then: [
            'player: Wait. I’ll call you back.',
            { if: WITH_CAV,
              then: [
                'You tell Caviar. She goes white, and then she goes and sits on her bed with her knees up.',
                'caviar: My parents. The whole of Victoria reads those. My uncle would cut it out. Sorry. I know it costs. Can she… can it not?',
                { do: { bond: { caviar: 1 } }, silent: true },
              ],
              else: [
                'You call Versailles. Venus listens to the whole thing without interrupting once, which she has never done before.',
                'venus: Let it run! Let it run, let it run. I want everyone to know. Unless you don’t. Do you?',
                { do: { bond: { venus: 1 } }, silent: true },
              ] },
            { prompt: 'You call Margarethe back.', choice: [PHOTO_BURY, PHOTO_RUN] },
          ] },
      ] },
    ],
  },
];

// ═════════════════════════ DATES ═════════════════════════
// Tokyo during the Program (only Caviar can be here), Bavaria after it (Caviar, or Venus on a visit).

const DATES = [
  { id: 'roof', name: 'The Dorm B roof', price: 0, taste: { caviar: 'love' }, when: PROG, desc: 'A blanket and the chess set.' },
  { id: 'yamanote', name: 'The Yamanote line, all the way round', price: 400, taste: { caviar: 'like' }, when: PROG, desc: 'An hour on the loop line after the rush.' },
  { id: 'zoo', name: 'Tama Zoo', price: 1200, taste: { caviar: 'love' }, when: PROG, desc: 'They have koalas.' },
  { id: 'planetarium', name: 'The planetarium in Ikebukuro', price: 3000, taste: { caviar: 'like' }, when: PROG, desc: 'An hour in the dark under the stars.' },
  { id: 'riverbank', name: 'The Tama riverbank at night', price: 0, taste: { caviar: 'like' }, when: PROG, desc: 'The river and the odd jogger.',
    line: 'You walk the riverbank until ten to nine. Caviar names every dog that goes past after a chicken from home, and you tell her which ones are wrong. You hold hands the whole way back, and let go at the dorm door, and she takes your hand again in the lobby and keeps it right up to the booth.' },
  { id: 'chessclub', name: 'A chess club in Jimbōchō', price: 1500, taste: { caviar: 'neutral' }, when: PROG, desc: 'Forty boards and a lot of old men.',
    line: 'You play six old men in a row and beat all six. Caviar sits beside you with a can of hot coffee from the machine and applauds every win, quietly, which nobody has ever done in that room. By the sixth game the old men are clapping too.' },
  { id: 'starnberg', name: 'The lake at Starnberg', price: 3000, taste: { caviar: 'like', venus: 'love' }, when: BAVARIA, desc: 'A walk round the water.' },
  { id: 'christkindl', name: 'The Christmas market in Munich', price: 6000, loud: true, taste: { caviar: 'love', venus: 'love' }, when: { all: [BAVARIA, { month: 12 }] }, desc: 'Stalls, lights and a brass band.' },
  { id: 'hut', name: 'A hut in the mountains', price: 30000, taste: { caviar: 'like', venus: 'love' }, when: { all: [BAVARIA, { month: [6, 7, 8, 9] }] }, desc: 'A night above the tree line.' },
  { id: 'board', name: 'Board twenty, after hours', price: 0, taste: { caviar: 'love', venus: 'like' }, when: BAVARIA, desc: 'The Institute’s chess room, once the squires are in bed.' },
  { id: 'riem', name: 'The racecourse at Riem, at dawn', price: 0, taste: { caviar: 'like', venus: 'love' }, when: BAVARIA, desc: 'Munich’s racecourse, before anyone else is up.',
    line: 'You walk {target} round the racecourse at Riem at five in the morning, before the groundsmen. The grass is gray with frost. You show her where you won your first race, at nine, and the rail you hit at ten, and she makes you stand where you stood then.' },
  { id: 'brass', name: 'A brass concert in Munich', price: 12000, loud: true, taste: { caviar: 'neutral', venus: 'like' }, when: BAVARIA, desc: 'Two hours of trumpets and timpani.',
    line: 'Two hours of a military band in a hall in Munich. In the march at the end you don’t notice you’ve taken {target}’s hand until the applause, when you need it back to clap.' },
];

const DATE_SCENES = [
  {
    id: 'konig.date.roof', pool: 'date:roof', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      'Caviar wants to lie on the roof and look at the stars, and she wants you to lie down too.',
      'You don’t lie on roofs. You lie down on the blanket next to her.',
      'caviar: That one’s not a star. That’s a plane. That one’s a star. That one… I think that’s a plane too. Sorry. Tokyo has a lot of planes.',
      'player: Third from the left is Sirius.',
      'caviar: How do you know that?',
      'player: Mother made us learn them. For navigation.',
      'caviar: In case you got lost? In a boat?',
      'player: In case.',
      'She takes your hand under the blanket. Her fingers are freezing. You hold on to them until they aren’t.',
    ],
  },
  {
    id: 'konig.date.yamanote', pool: 'date:yamanote', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      'Caviar wants to ride the Yamanote line all the way round, because she never has.',
      'It takes an hour. You sit side by side with your knees touching, and she reads out every station name as you pull in, and gets most of them wrong, and you correct every one.',
      'caviar: Takadanobaba. Takadanobaba! That’s the best one. Say it.',
      'player: No.',
      'caviar: Please?',
      'player: Takadanobaba.',
      'She’s so pleased she leans her head on your shoulder and stays there until Shinagawa.',
    ],
  },
  {
    id: 'konig.date.zoo', pool: 'date:zoo', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      'Caviar wants to see the koalas, because she misses home.',
      'The koala house at Tama Zoo is warm and smells of eucalyptus. There are three koalas, and all three are asleep.',
      'caviar: They sleep twenty hours a day. Twenty! Isn’t that the best thing you’ve ever heard?',
      'player: It’s inefficient.',
      'caviar: It’s not! They have to. Eucalyptus has no food in it. They’re saving energy.',
      'player: Then it’s efficient.',
      'caviar: It’s cute, König. It can be cute.',
      'You stand at the glass for forty minutes while she tells you everything she knows about koalas.',
      'On the way out she buys you a koala mug from the shop with her own money, and won’t let you pay her back.',
      'caviar: For your coffee. Instead of the house one with the crest on.',
      'You drink your coffee out of nothing else for the rest of the year.',
    ],
  },
  {
    id: 'konig.date.planetarium', pool: 'date:planetarium', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      'Caviar wants to see the southern sky, and the planetarium in Ikebukuro has a show about it.',
      'It’s dark for a whole hour. She’s scared of the dark. She knows that and she came anyway.',
      'When the lights go down she grabs your hand in both of hers, hard.',
      'Then the dome fills up with the sky over Australia: the Southern Cross, the two bright pointers next to it, the Milky Way straight down the middle.',
      'caviar: (in a whisper) That’s what it looks like from our porch. That’s exactly it. Look.',
      'She doesn’t let go of your hand for the whole hour, even when she stops being scared, about ten minutes in.',
    ],
  },
  {
    id: 'konig.date.starnberg', pool: 'date:starnberg', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      { if: { target: 'caviar' },
        then: [
          'Caviar wants to walk the whole way round the lake, because it’s the first lake she’s seen in Germany.',
          'It’s gray, and cold, and there are swans. She gives each swan a name. Most of them are the names of her parents’ chickens.',
          'caviar: Is it rude to name a swan after a chicken?',
          'player: The swan doesn’t know.',
          'caviar: The chicken might!',
          'You walk until dark with your arm through hers.',
        ],
        else: [
          'Venus wants to row you across the lake, and she’s never rowed a boat.',
          'She hires one at the jetty and sits you in the back, and goes round in a circle for ten minutes, laughing too hard to fix it.',
          'venus: Teach me!',
          'player: I can’t row either.',
          'venus: You can’t?! Then we learn together!',
          'You get to the far side in forty minutes, soaked to the knees. She kisses you on the jetty, in front of the man who hired you the boat.',
        ] },
    ],
  },
  {
    id: 'konig.date.christkindl', pool: 'date:christkindl', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      { if: { target: 'caviar' },
        then: [
          'Caviar wants to see a real Christmas, with snow, because at home it’s forty degrees.',
          'The market in Munich is all lights and wooden stalls. She stops at every one of them.',
          'caviar: It’s so cold. It’s so good. It’s like a Christmas card. Mum is never going to believe this.',
          'You buy her a wooden star at the third stall. She hangs it on her lamp that night, and tells her mum about it on the phone for twenty minutes.',
        ],
        else: [
          'Venus wants to see a German Christmas, because she says the French ones are too tasteful.',
          'There’s a brass band on the steps of the town hall. You stand right under it, with your eyes shut, for the whole march. Venus stands next to you with her hands over her ears, grinning.',
          'venus: You love this.',
          'player: It’s a good band.',
          'venus: You love it! Your tail is going.',
        ] },
    ],
  },
  {
    id: 'konig.date.hut', pool: 'date:hut', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      { if: { target: 'caviar' },
        then: [
          'Caviar wants to see the mountains up close, and it takes four hours to walk to the hut.',
          'She stops every ten minutes to look back down the valley and say “Oh,” and then apologize for stopping.',
          'At the top there’s one room, one stove and one bed. There’s no fan, so she hums until you fall asleep. It takes forty minutes. She hums the whole time.',
          'You don’t come down until the afternoon of the next day.',
        ],
        else: [
          'Venus wants to race you to the hut, four hours uphill, and she wants you to give her a start.',
          'You give her ten minutes. You catch her at the halfway cross, and she laughs so hard she has to sit down on the path.',
          'At the top there’s one room, one stove and one bed. There’s no fan. She lies awake listening to the wind with you and says it’s nearly as loud.',
          'You don’t come down until the afternoon of the next day.',
        ] },
    ],
  },
  {
    id: 'konig.date.board', pool: 'date:board', card: false, title: 'A DATE', sub: '{date}',
    beats: [
      { if: { target: 'caviar' },
        then: [
          'Caviar wants to play at board twenty after the squires are in bed, with the lights off and only her lamp on.',
          'She loses. She loses again. On the third game she sits on your side of the board instead, against your shoulder, and plays black for you, very badly, while you play white against her, and nobody wins at all.',
        ],
        else: [
          'Venus wants a chess lesson at board twenty, after hours, by candlelight, because she says the electric light isn’t romantic.',
          'You can’t see the pieces. She knocks the candle over twice. On the third game you turn the lights on, and she sulks for a whole minute, and then forgets to.',
        ] },
    ],
  },
];
// ═════════════════════════ THE LIVING CAST: MAIL, INVITES, GOALS ═════════════════════════
// (life.js has the rest of Caviar's; arrays are merged.)

const CAST_LIFE = {
  caviar: {
    invites: [
      { text: 'Caviar wants a chess lesson.', kind: 'kr_chess', when: { all: [PROG, NOT_VEN, { bond: 'caviar', gte: 25 }] }, weight: 6 },
      { text: 'Caviar wants to go up on the roof.', kind: 'kr_roof', when: { all: [PROG, WITH_CAV] }, weight: 10 },
      { text: 'Caviar wants a game at board twenty.', kind: 'kr_board', when: BAV_CAV, weight: 10 },
    ],
    goals: [
      { text: 'Remember the opposition rule.', when: { all: [PROG, NOT_VEN, { seen: 'konig.cav.inv.chess' }] } },
      { text: 'Finish the scarf before König sees it.', when: { all: [PROG, { calYear: 2003 }, { turn: { lte: 5 } }, { notSeen: 'konig.cav.scarf' }, { bond: 'caviar', gte: 20 }] } },
      { text: 'Win one game of chess against König.', when: { all: [CAV, { bond: 'caviar', gte: 30 }, NOT_VEN] } },
      { text: 'Get the Akademi form right.', when: { all: [PROG, WITH_CAV] } },
      { text: 'Learn the oath in German.', when: { all: [POST, WITH_CAV, { notSeen: 'konig.post.caviar.oath' }] } },
      { text: 'Stop being cold.', when: { all: [BAV_CAV, { month: [11, 12, 1, 2, 3] }] } },
    ],
    mail: [
      { id: 'kr_cav_fan', text: ['Sorry about the fan!!', 'It’s back on. I checked twice. C.'], when: { all: [PROG, { seen: 'konig.cav.fan' }, { notFlag: 'cavFanLearned' }] }, once: true, weight: 20 },
      { id: 'kr_cav_six', text: ['See you at six!!', 'Sorry, that’s obvious. See you at six though.'], when: { all: [PROG, { flag: 'cavSix' }] }, cooldown: 16 },
      { id: 'kr_cav_scarf', text: 'Are you wearing the scarf? It’s really cold today. You don’t have to. It’s just cold.', when: { all: [PROG, { flag: 'cavScarf' }, { month: [1, 2, 3, 12] }] }, cooldown: 20 },
      { id: 'kr_cav_roof', text: ['Roof after training?', 'I have the blanket. Sorry. You don’t have to.'], when: { all: [PROG, WITH_CAV] }, cooldown: 10 },
      { id: 'kr_cav_lunch', text: ['Save me a seat at lunch!', 'Next to you. Sorry. Obviously next to you.'], when: { all: [PROG, WITH_CAV] }, cooldown: 12 },
      { id: 'kr_cav_mum', text: 'Mum says she’s knitting you a jumper. I told her you don’t get cold. She says everybody gets cold.', when: WITH_CAV, once: true },
      { id: 'kr_cav_won', text: ['YOU WON!! I watched on the TV in the common room!', 'I screamed. Sorry. Everyone looked.'], when: { all: [PROG, CAV, NOT_VEN, { rstage: 'caviar', gte: 2 }, { lastRace: { won: true, recent: 2 } }] }, cooldown: 8, weight: 15 },
      { id: 'kr_cav_minus', text: 'It’s minus eleven. MINUS. Where are you? Can I come and stand next to you?', when: { all: [BAV_CAV, { month: [1, 2] }] }, cooldown: 20 },
      // From Victoria, after she went home.
      { id: 'kr_cav_home1', text: 'Dear König. It’s forty degrees and the chooks are sulking. Dad says hi. I bought a fan. It’s for the heat. Mostly. C.', when: { all: [POST, { flag: 'caviarGoodbye' }] }, once: true, weight: 30 },
      { id: 'kr_cav_home2', text: ['I watched your race on the satellite at four in the morning! Dad stayed up too. You didn’t look back once.', 'Sorry, is that weird to notice? C.'], when: { all: [POST, { flag: 'caviarGoodbye' }, { lastRace: { won: true, recent: 2 } }] }, cooldown: 10, weight: 20 },
      { id: 'kr_cav_home3', text: 'Mum asks if you’re eating. I said yes. Are you? C.', when: { all: [POST, { flag: 'caviarGoodbye' }] }, cooldown: 14 },
      { id: 'kr_cav_home4', text: ['I bought a new lamp for my room at home. It’s pink again. Sorry. I like pink.', 'Say hello to Venus from me. C.'], when: { all: [POST, { flag: 'caviarGoodbye' }, WITH_VEN] }, once: true },
      { id: 'kr_cav_home5', text: ['Uncle Paolo bit my cousin at Christmas. Not hard!', 'Everyone says hi. Even him. C.'], when: { all: [POST, { flag: 'caviarGoodbye' }, { month: [1, 2] }] }, once: true },
    ],
  },
  venus: {
    goals: [
      { text: 'Get König to teach her.', when: { all: [NOT_VEN, NOT_CAV] } },
      { text: 'Go at the thousand, like König.', when: { seen: 'konig.venus.race.first' } },
      { text: 'Learn chess, properly this time.', when: WITH_VEN },
      { text: 'Drive to Bavaria again.', when: { all: [POST, WITH_VEN] } },
    ],
    mail: [
      { id: 'kr_ven_hello', text: ['Bonjour König!! It’s Venus. The Tracen office gave me your mail address. Is that okay? I hope that’s okay.', 'Teach me? V.'], when: { all: [PROG, NOT_CAV, { seen: 'konig.venus.race.first' }] }, once: true, weight: 30 },
      { id: 'kr_ven_won', text: ['You won!! I watched in the stables office and screamed.', 'Again! V.'], when: { all: [{ bond: 'venus', gte: 15 }, { lastRace: { won: true, recent: 2 } }] }, cooldown: 8, weight: 20 },
      { id: 'kr_ven_lost', text: 'I saw. It was one bad race. You’re still the best runner in the world. I checked the list. V.', when: { all: [{ bond: 'venus', gte: 15 }, { lastRace: { placeGte: 4, recent: 2 } }] }, cooldown: 10, weight: 20 },
      { id: 'kr_ven_herwin', text: ['I won on Sunday!! I went at the thousand like you said. It hurt so much.', 'Merci! Merci. V.'], when: { all: [{ seen: 'konig.venus.race.first' }, { castRace: { id: 'venus', won: true } }] }, cooldown: 8, weight: 25 },
      { id: 'kr_ven_plan', text: ['Week three of your plan. I ate less before the race!! Only a little less.', 'My trainer asked who wrote it. I said my teacher. V.'], when: { flag: 'venusPlan' }, once: true, weight: 20 },
      { id: 'kr_ven_german', text: 'Mein Deutsch ist besser! My trainer says no. V.', when: { bond: 'venus', gte: 20 }, once: true },
      { id: 'kr_ven_jp', text: ['I’m coming to Tokyo for the Japan Cup!!', 'Will you be there? Of course you will. V.'], when: { all: [PROG, { seen: 'konig.venus.race.first' }, { registered: 'japan-cup' }] }, cooldown: 20 },
      { id: 'kr_ven_jt', text: ['Je t’aime.', 'In German: ich liebe dich. I’m practicing. V.'], when: WITH_VEN, cooldown: 8 },
      { id: 'kr_ven_croissant', text: 'What kind of croissant do you like? For when I come. I will bring every kind. V.', when: { all: [PROG, WITH_VEN] }, once: true },
      { id: 'kr_ven_fan', text: ['I bought a fan for my room. For when you come.', 'It’s very loud. I can’t sleep with it. I’m practicing. V.'], when: { all: [WITH_VEN, { seen: 'konig.venus.visit.first' }, { notSeen: 'konig.venus.versailles' }] }, once: true },
      { id: 'kr_ven_photo', text: 'My mother has the photograph on the fridge. She says you are very tall. V.', when: { all: [WITH_VEN, { flag: 'photo', eq: 'ran' }] }, once: true },
      { id: 'kr_ven_miss', text: ['The stables are too quiet.', 'Call me at nine? V.'], when: { all: [POST, WITH_VEN, { notFlag: 'venusVisit' }] }, cooldown: 10 },
    ],
    lines: {
      train: ['{a} trains in the park at Versailles and thanks the groundsman afterward.', '{a} runs the long loop at Chantilly twice and asks to run it a third time.'],
      rest: ['{a} spends the day at the stables writing letters.', '{a} sleeps until noon.'],
      out: ['{a} goes into Paris and comes back with crêpes for everyone at the stables.'],
    },
  },
};

// No letters from Versailles while the houses are at war with it.
for (const m of CAST_LIFE.venus.mail) m.when = m.when ? { all: [VEN_OK, m.when] } : VEN_OK;

const CHATTER = {
  caviar: [
    { when: { all: [PROG, NOT_VEN, { rstage: 'caviar', gte: 1 }] }, text: 'Caviar tells you about her whole day while you stretch, in order, and asks about yours. You tell her your splits.' },
    { when: { all: [PROG, { flag: 'cavScarf' }, { month: [1, 2, 3, 11, 12] }] }, text: 'Caviar checks you have the scarf on before you go out. You do. You always do.' },
    { when: { all: [PROG, FREE, { rstage: 'caviar', gte: 2 }] }, text: 'Caviar falls asleep facing your side of the room now. She used to face the wall.' },
    { when: { all: [PROG, WITH_CAV] }, text: 'Caviar holds your hand under the table at dinner and eats left-handed rather than let go.' },
    { when: { all: [PROG, WITH_CAV] }, text: 'Caviar asks if you’ll be in the papers again this week, and then says it doesn’t matter, and then asks again.' },
    { when: { all: [PROG, WITH_VEN] }, text: 'Caviar asks how Venus is, every evening, and listens to the answer very carefully.' },
    { when: BAV_CAV, text: 'Caviar has learned to say “Guten Morgen” to the squires. She says it to the cook at six in the evening.' },
    { when: BAV_CAV, text: 'Caviar still calls home at nine, from the phone in your study, with her feet in your lap. It’s seven in the morning in Victoria, and her dad has already done the chooks.' },
    { when: BAV_CAV, text: 'Caviar is teaching the kitchen to make Anzac biscuits. The kitchen is teaching her to swear in Bavarian.' },
  ],
  venus: [
    { when: BAV_VEN, text: 'Venus asks the squires their names, all of them, and writes them down so she can thank them properly.' },
    { when: BAV_VEN, text: 'Venus wants to know what every room in the Institute is for. You tell her. She says “Ah!” at every one, as if it were the best room yet.' },
    { when: BAV_VEN, text: 'Venus reads you the French racing papers at breakfast, putting them into German as she goes, and stops to argue with every reporter.' },
    { when: BAV_VEN, text: 'Venus tries your coffee at ninety-four degrees, burns her tongue, and asks for another cup.' },
  ],
};

const GIFT_LINES = {
  caviar: {
    love: ['Caviar holds it in both hands and goes very pink. “You didn’t have to. Sorry. Thank you. You didn’t have to.”'],
    like: ['Caviar says thank you three times, and once more when you’ve gone back to your desk.'],
    neutral: ['Caviar thanks you very politely, and then asks, also very politely, what it’s for.'],
    repeat: ['“Another one!” Caviar is delighted all over again, and puts it next to the first one.'],
    items: {
      chess: ['Caviar opens the endgame book at the first study, reads it out loud, and asks you what an endgame is. You explain. She writes it on her hand.'],
      phonecard: ['Caviar holds the phone card in both hands. “That’s two whole nights to Mum. Sorry. Thank you. That’s two nights!”'],
      flowers: ['Caviar puts the flowers in her toothbrush mug, because it’s all she has, and moves them to wherever the light is, every hour.'],
    },
  },
  venus: {
    love: ['Venus opens it in front of everyone and holds it up so they can all see. “From König! Look!”'],
    like: ['Venus thanks you in French, and then again in German, in case the first one didn’t count.'],
    neutral: ['Venus opens it in front of everyone and holds it up so they can all see. “From König! Look!”', 'Venus thanks you in French, and then again in German, in case the first one didn’t count.'],
    repeat: ['“Another!” Venus is exactly as happy as she was the first time.'],
    items: {
      chess: ['Venus opens the endgame book on the spot, gets the first study wrong, and makes you show her, standing up, with the salt and pepper for kings.'],
      chocolate: ['Venus eats one, gives you one, and takes the rest to the squires.'],
      flowers: ['Venus puts the flowers behind her ear, all of them, one at a time.'],
    },
  },
};

// König keeps a ledger, not a diary.
const DIARY = [
  { id: 'kr.fan', priority: 6, once: true, tone: 'flat', when: { all: [{ seen: 'konig.cav.fan' }, { notFlag: 'cavFanLearned' }] }, text: 'Fan off at 02:10. Back on at 02:11. Did not sleep.' },
  { id: 'kr.fanon', priority: 6, once: true, tone: 'warm', when: { flag: 'cavFanLearned' }, text: 'Fan on when I came in. She wore a ski jacket to bed. Slept.' },
  { id: 'kr.six', priority: 6, once: true, tone: 'flat', when: { flag: 'cavSix' }, text: 'Slot moved to six. More efficient.' },
  { id: 'kr.scarf', priority: 6, once: true, tone: 'warm', when: { flag: 'cavScarf' }, text: 'Scarf. 2.5 m. Too long. Warm.' },
  { id: 'kr.vigil', priority: 7, once: true, tone: 'warm', when: { all: [{ seen: 'konig.cav.vigil' }, { rstage: 'caviar', gte: 2 }] }, text: 'Didn’t move. Arm fine by noon.' },
  { id: 'kr.roof', priority: 8, once: true, tone: 'warm', when: { all: [WITH_CAV, { seen: 'konig.cav.confession' }] }, text: 'Roof. Two kings, one square. Illegal. Yes.' },
  { id: 'kr.held', priority: 7, once: true, tone: 'dark', when: { flag: 'cavHeld' }, text: 'Put the king back. Legal position.' },
  { id: 'kr.venus', priority: 8, once: true, tone: 'warm', when: WITH_VEN, text: 'Venus. Said yes. Accent terrible.' },
  { id: 'kr.trunk', priority: 7, once: true, tone: 'dark', when: { flag: 'caviarGoodbye' }, text: 'Caviar packed. Gave her the chess set.' },
  { id: 'kr.photo.cav', priority: 6, once: true, tone: 'flat', when: { all: [WITH_CAV, { flag: 'photo', eq: 'ran' }] }, text: 'Page two. Doorway, two days.' },
  { id: 'kr.photo.ven', priority: 6, once: true, tone: 'flat', when: { all: [WITH_VEN, { flag: 'photo', eq: 'ran' }] }, text: 'Front page in Paris. Geriat called twice.' },
  { id: 'kr.photo.buried', priority: 6, once: true, tone: 'flat', when: { flag: 'photo', eq: 'buried' }, text: 'Bought the photograph. Sixty thousand. Fritz is owed one.' },
  { id: 'kr.mate', priority: 8, once: true, tone: 'warm', when: { flag: 'cavAsked' }, text: 'Asked him. “Mate.” Yes.' },
  { id: 'kr.engaged', priority: 9, once: true, tone: 'warm', when: { flag: 'cavEngaged' }, text: 'Board twenty. She said yes before I finished. Receipt filed.' },
  { id: 'kr.versailles', priority: 8, once: true, tone: 'warm', when: { seen: 'konig.venus.versailles' }, text: 'Versailles. Her fan. Slept until eight.' },
];

export default {
  events: [...CAV_2002, ...CAV_2003, ...CAV_2004, ...CAV_POOLS, ...CAV_POST, ...VENUS, ...PHOTO, ...DATE_SCENES],
  castLife: CAST_LIFE,
  chatter: CHATTER,
  giftLines: GIFT_LINES,
  dates: DATES,
  diary: DIARY,
  // For index.js, if the lead wants König-voiced stage cards: content: { romanceStages: () => romanceStages }.
  romanceStages,
};
