// Agnes Khan's career, section I (docs/khan/BRIEF.md §6): her days. Mornings, the evening options'
// text at Tracen and on the steppe, food, wrestling, the drum game, the label maker, snow, money, bad
// singing, a first drink, bets, outings in Tokyo, shifts, the clinic, bad stretches, the diary, and the
// people who won't see her. What the bullying costs is trouble.js. 2005 and the steppe are post.js.
//
// index.js takes `mornings`, `eveningText`, `relocationText` and `refusals` from the first part that
// has them: only this file should export them.
//
// The shared mornings, evening text and pool scenes (js/content/life.js, events_common.js) are written
// for Lüft's life. The lists here cover every priority and every pool the shared ones use, so none of
// them play in this career. That's why the pool scenes below sit at priority 1, and why each pool has
// one plain fallback with no cooldown.
//
// Flags set here: life_labels (she owns the label maker) · life_drum (the drum game: 1 found it, 2 met
// the boy) · life_boy ('cruel' | 'kind': what she told him) · tried_alcohol / tried_gambling.
import { ABS, after, before, between, kh, target, strainOf } from './mech.js';

const PROG = { phase: 'program' };
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const JAPAN = { not: STEPPE };
const CHURCH = { flag: 'kHome', eq: 'church' };
const FOLLOW = { flag: 'kHome', eq: 'follow' };
// On the grounds: the Program, or staying on as an alumna.
const CAMPUS = { any: [PROG, FOLLOW] };
// Room 214, with Lüft in the other bed and speaking to her (and not in the infirmary, fall 2003).
const ROOM = { all: [CAMPUS, { notFlag: 'dormD' }, { met: 'luft' }, { here: 'luft' }, { notFlag: 'luftShutOut' }, { not: { all: [{ flag: 'luftHurt' }, between([2003, 16], [2003, 22])] } }] };
const DORM_D = { all: [CAMPUS, { flag: 'dormD' }] };
const WINTER = { month: [12, 1, 2] };
const oath = (id) => ({ flag: 'oath', eq: id });
const notOath = (id) => ({ not: oath(id) });
const FIRST = { all: [{ notFlag: 'tried_alcohol' }, { meter: 'alcohol', lt: 1 }] };

// Last night.
const lastNight = (f) => ({ fn: (ctx) => { const k = kh(ctx.game); return f(k, ctx.game.state.absTurn - 1); } });
const KEPT_VIGIL = lastNight((k, t) => k.vigils.includes(t));
const DREAMT_OF = (g) => lastNight((k, t) => k.dreamt === t && k.lastGod === g);
// Your own rival is coming apart, and she's still out there training.
const SHE_IS_WORN = { fn: (ctx) => { const id = target(ctx.game); return !!id && (ctx.game.state.kh?.push?.[id]?.strain ?? 0) >= 60; } };

// The drum game: which part she's on, and when the last one was.
const drumStep = (n) => ({ fn: (ctx) => { const f = ctx.game.state.flags; f.life_drum = n; f.life_drumAt = ctx.game.state.absTurn; } });
const sinceDrum = (turns) => ({ fn: (ctx) => ctx.game.state.absTurn >= (ctx.game.state.flags.life_drumAt ?? 0) + turns });

// ═════════════════════════ MORNINGS ═════════════════════════
const ORDINARY = [
  { when: CAMPUS, text: 'Five o’clock. You drum for the goddesses until your palm is hot, and then you go and run.' },
  { when: { all: [ROOM, { bond: 'luft', lt: 45 }] }, text: 'You drum at five, and a pillow hits you in the back of the head. Lüft has a good arm. You’ll have to tell Hisame-sama.' },
  { when: { all: [ROOM, { bond: 'luft', gte: 45 }, notOath('luft')] }, text: 'You tap the drum with two fingers instead of your hand. Lüft’s ears go back in her sleep, but she doesn’t wake up.' },
  { when: { all: [ROOM, { rstage: 'luft', gte: 3 }] }, text: 'You hum the dawn prayer instead of drumming it. Lüft sleeps through it with her mouth open. You look at her for so long that you’re late to the track.' },
  { when: CAMPUS, text: 'You sing in the shower, all four verses. The girl in the next stall leaves with soap in her hair.' },
  { when: CAMPUS, text: 'It’s natto again at breakfast. You ask the goddesses what you did, and you eat two bowls of plain rice.' },
  { when: DORM_D, text: 'Zange is up already, sitting on her bed with her shoes on, waiting for you to say good morning. You say it in Mongolian, and she says it back.' },
  { when: CHURCH, text: 'You sweep the church before the first old woman gets here. She sweeps it again when you’re done.' },
  { when: CHURCH, text: 'The priestess gives you the bigger egg. You swap the plates when she turns around, and she swaps them back.' },
  { when: CHURCH, text: 'You drum as loudly as you like at five now. The dog next door joins in, and then the man next door does, but he isn’t singing.' },
  { when: FOLLOW, text: 'You’re the oldest on the corridor. The first-years stop talking when your door opens, and you wish them all a blessed morning.' },
  { when: STEPPE, text: 'You milk the goats with your forehead against the brown one’s side. She kicks. You’ve been kicked by better.' },
  { when: STEPPE, text: 'There’s tea with salt and a lump of butter in it. Emee pours yours first. She says eat.' },
  { when: STEPPE, text: 'You run out to the road and back, eleven kilometers, and you don’t see one person.' },
  { when: { all: [CAMPUS, { flag: 'trouble', gte: 25 }] }, text: 'The bathroom empties when you walk in with your towel. You get all of the hot water!' },
  { when: { all: [CAMPUS, SHE_IS_WORN] }, text: 'A girl is being sick in the toilets before practice. You know her shoes. She’s only nervous because she cares now, and that’s your doing.' },
  { when: { all: [{ flag: 'cruelties', gte: 3 }, JAPAN] }, text: 'You wake up thinking about her face. You tell the goddesses about it, in detail, and then you have breakfast.' },
  { when: after(2005, 20), text: 'The calendar only goes as far as December. You haven’t bought the next one.' },
  { when: after(2005, 20), text: 'You drum the dawn prayer slowly, and you get every word right. You want them all to be right now.' },
  'You change the milk on the shelf, light the incense and say good morning to all three, in order.',
  'You’re up before the sun. You tell it to hurry.',
  'Your left knee clicks when you stand up. You bless it and keep going.',
];

const MORNINGS = [
  {
    id: 'hungover', label: 'Hungover', priority: 50, when: { hangover: { gte: 1 } },
    mods: (game) => {
      const sev = Math.min(3, game.state.hangover || 1);
      return { energy: -8 * sev, fail: 0.06 * sev, train: 1 - 0.05 * sev, race: { stats: 1 - 0.025 * sev, noise: 1 + 0.15 * sev } };
    },
    text: [
      'You sleep through five o’clock. You haven’t missed it since you were six. The drum is on its nail, and you can’t look at it.',
      'You throw up in the washbasin, rinse it, and throw up in it again. Then you pray, and the words come out in the wrong order.',
      'Your mouth tastes of the can. You say the dawn prayer lying down with your cheek on the floor, because the floor is cold.',
      { when: ROOM, text: 'Lüft has closed the curtains and put a bottle of water next to your bed. She doesn’t say anything about it. You don’t know how she knew what you’d need.' },
      { when: CHURCH, text: 'The priestess lights the stove at six, right next to your head, and bangs the door of it three times.' },
      { when: STEPPE, text: 'Emee has left a bowl of sour curds by your head and gone out to the goats. She used to do that for other people.' },
    ],
  },
  {
    id: 'shaking', label: 'Shaking', priority: 45, when: { withdrawal: { gte: 1 } },
    mods: (game) => ({ fail: 0.05 + 0.02 * Math.min(3, game.state.vice?.dry || 1), train: 0.92, race: { stats: 0.98 } }),
    text: [
      'Your hands shake so hard that you can’t light the incense. You burn your thumb on the fourth match and leave it.',
      'You put the milk on the shelf for the goddesses, and the bowl rattles, and half of it goes down your sleeve.',
      'You sweat through your nightshirt and lie there smelling yourself. It’s past five. You should be up.',
    ],
  },
  // After a vigil: she never went to bed.
  {
    id: 'vigil', label: 'After the vigil', priority: 42, when: KEPT_VIGIL,
    mods: { fail: 0.03, heresy: -1 },
    text: [
      'You stayed up for all of it. Your knees are purple, and the edge of a floorboard is printed across both of them.',
      'The sun comes up, and you’re still kneeling. You feel so clean that you could cry! It takes you ten minutes to get your legs to unfold.',
      'You didn’t sleep. You’ve run two kilometers before you see that your shoes are on the wrong feet.',
      'There’s a thin bright line around everything this morning, the cups, the door, people’s faces. You must have done it properly.',
      { when: { flag: 'vigilRun', gte: 3 }, text: 'You’re not tired anymore, and you’re not hungry. Your teeth feel loose. The goddesses must be holding you up.' },
      { when: { flag: 'vigilRun', gte: 3 }, text: 'You close your eyes for a second on your way out of the door, and when you open them you’re sitting down, and it’s twenty minutes later.' },
      { when: ROOM, text: 'Lüft asks if you slept. You tell her that the goddesses don’t sleep. She says that isn’t what she asked.' },
    ],
  },
  {
    id: 'badsleep', label: 'Slept badly', priority: 30, when: { meter: 'stress', gte: 60 },
    chance: (game) => (game.state.owned?.panels ? 0.35 : 0.65),
    mods: { energy: -10, train: 0.95 },
    text: [
      'You prayed until three. After about one you were only saying the words.',
      'You slept for an hour, and your jaw hurts from grinding it.',
      { when: ROOM, text: 'You snore so badly that you wake yourself up. Lüft is sitting in the dark with both hands over her ears. She says it’s fine.' },
      { when: DORM_D, text: 'Zange doesn’t sleep much either. You lie there and listen to her count to eleven under her breath, and start again.' },
      { when: CHURCH, text: 'It rains on the tin roof until morning. You get up twice to move the bucket.' },
      { when: STEPPE, text: 'The wind gets in under the felt and pulls at it all night. You lie there and listen to the dogs.' },
      { when: { flag: 'cruelties', gte: 2 }, text: 'You go over what you said to her. It was the right thing to say. You go over it until it gets light.' },
    ],
  },
  // Blocks the shared "Slept badly" when the roll above misses.
  { id: 'ordinary', label: 'Ordinary', priority: 30, when: { meter: 'stress', gte: 60 }, mods: {}, text: ORDINARY },
  // After a dream: whose light it was.
  {
    id: 'red', label: 'The red light', priority: 26, when: DREAMT_OF('darley'), chance: 0.28, mods: { energy: 4 },
    text: [
      'You wake up laughing, and you don’t know what at. It’s still red behind your eyelids.',
      'The blanket’s on the floor, and the room is freezing. You’re so warm that you’re sweating.',
      { when: { flag: 'named_darley' }, text: 'Darley told you a joke last night, and you can’t remember how it ended. You try to through breakfast and two laps.' },
      { when: { flag: 'prophecyRefused' }, text: 'You looked for the red light last night, and there was only the patch of burned grass. You wake up cold.' },
    ],
  },
  {
    id: 'blue', label: 'The blue light', priority: 26, when: DREAMT_OF('godolphin'), chance: 0.28, mods: { stress: -4 },
    text: [
      'There’s salt on your lips when you wake up, and the pillow is wet. You slept so well!',
      'You wake up with your hand open on the pillow next to you. You’d like to go back.',
      { when: { flag: 'named_godolphin' }, text: 'You can still hear Godolphin. You don’t speak to anyone until after breakfast, so that you can keep it.' },
    ],
  },
  {
    id: 'amber', label: 'The amber light', priority: 26, when: DREAMT_OF('byerley'), chance: 0.28, mods: { energy: 2, train: 1.02 },
    text: [
      'You wake up standing at attention next to your bed. It’s ten to five.',
      'Your calves ache from the drills. You check your nails for the dirt, and there isn’t any.',
      { when: { flag: 'named_byerley' }, text: 'Byerley doesn’t like how you make your bed, so you make it twice.' },
    ],
  },
  // Eejee.
  {
    id: 'eejee', label: 'Eejee', priority: 24, chance: 0.09, when: { bond: 'eejee', gte: 30 }, mods: { stress: -3 },
    text: [
      { when: JAPAN, text: 'Eejee is at the window when you wake up. They’re a yellow patch on the glass, and they don’t move when you do.' },
      { when: STEPPE, text: 'There’s yellow in the smoke hole when you wake up, and it isn’t the sun yet. It’s Eejee, and they want you to get up.' },
      { when: { not: CHURCH }, text: 'It’s still dark, and there’s a warm spot at the end of your bed. You put your feet on it.' },
      'You wake up at ten to five because Eejee wants you to. They wait while you look for your other sock.',
      { when: CHURCH, text: 'There’s yellow under the door. Eejee’s been out on the step all night with the shoes. Yours are warm when you put them on.' },
      { when: { all: [{ bond: 'eejee', gte: 75 }, { not: CHURCH }] }, text: 'Your pillow is warm on both sides. Eejee’s been here all night. They want you to know that it’s going to be a good day.' },
    ],
  },
  {
    id: 'noeejee', label: 'No Eejee', priority: 24, chance: 0.12, when: { bond: 'eejee', lt: 30 }, mods: { stress: 3 },
    text: [
      { when: CAMPUS, text: 'Eejee isn’t at the window this morning. You leave the curtain open in case.' },
      { when: CHURCH, text: 'Eejee isn’t out on the step this morning. You leave the door open in case, until the priestess shuts it.' },
      { when: STEPPE, text: 'Eejee isn’t here this morning. You move your feet over and leave some room on the blanket in case.' },
      'You say good morning to Eejee, and you wait. You say it again, louder.',
    ],
  },
  {
    id: 'rested', label: 'Rested', priority: 20,
    when: { any: [{ slept: 'early' }, { all: [{ meter: 'stress', lt: 35 }, { chance: 0.25 }] }] },
    mods: { energy: 8, train: 1.05 },
    text: [
      { when: CAMPUS, text: 'You slept like a stone, and you’re up before the drum. It’s a beautiful day, and everyone’s still in bed, the lazy pigs!' },
      { when: CAMPUS, text: 'Eight hours! You pray so loudly that a girl downstairs bangs on the pipe.' },
      { when: CAMPUS, text: 'You wake up starving. You eat your breakfast and then you eat what’s left on the next tray.' },
      { when: { not: CAMPUS }, text: 'You wake up starving. You eat your breakfast, and then you eat what’s left in the pot.' },
      { when: ROOM, text: 'You slept straight through, and Lüft says you didn’t snore. She looks like she slept, too.' },
      { when: CHURCH, text: 'You slept right up against the stove. Your left side is roasted, and your right side is lovely.' },
      { when: { all: [STEPPE, { month: [10, 11, 12, 1, 2, 3, 4] }] }, text: 'You wake up under three blankets and a sheepskin with your nose frozen. There’s tea on already.' },
    ],
  },
  // Blocks the shared "Rested" when its chance misses.
  { id: 'ordinary', label: 'Ordinary', priority: 20, when: { all: [{ meter: 'stress', lt: 35 }, { not: WINTER }] }, mods: {}, text: ORDINARY },
  {
    id: 'cold', label: 'Cold', priority: 20, chance: 0.35, when: WINTER, mods: { energy: 3 },
    text: [
      { when: CAMPUS, text: 'It’s two below zero, and all of the dormitory is complaining about it. You run your first lap in a T-shirt. This is a spring day!' },
      { when: CAMPUS, text: 'There’s ice on the inside of the window. You scratch a prayer into it with your thumbnail.' },
      { when: JAPAN, text: 'It snowed in the night, and you’re out in your felt boots before there’s a single footprint in it.' },
      { when: CHURCH, text: 'The priestess is wearing her coat over her other coat. You put your blanket on top of both of them, and she looks like a cupboard.' },
      { when: STEPPE, text: 'It’s thirty-eight below. The bucket has ice on it as thick as your hand, and you break it with your elbow.' },
      { when: STEPPE, text: 'Your eyelashes freeze together on the way out to the goats. You pull them apart with your fingers and keep walking.' },
    ],
  },
  { id: 'ordinary', label: 'Ordinary', priority: 20, when: { meter: 'stress', lt: 35 }, mods: {}, text: ORDINARY },
  { id: 'ordinary', label: 'Ordinary', priority: 0, mods: {}, text: ORDINARY },
];

// ═════════════════════════ THE EVENING OPTIONS ═════════════════════════
const EVENING_TEXT = {
  title: 'EVENING',
  sleep: [
    'You kiss all three statues goodnight, and you’re in bed by nine.',
    'You’re in bed by nine, because the goddesses don’t like to be kept waiting.',
    'You pray until your knees hurt, and then you lie down.',
    'You lie on your back with your hands on your stomach and start the evening prayer. You’re asleep before the second verse.',
    'You rub your knee with the ointment that Emee sends, which smells like a wet goat, and you go to sleep.',
    'You change the milk on the shelf, say goodnight to Eejee, and pull the blanket over your head.',
    'You fall asleep with the rosary still wound around your wrist. It’ll leave a row of little dents.',
    'It’s lights out at nine. You leave your boots by the bed with the toes pointing at the door.',
  ],
  call: [
    'The line crackles and cuts out. You get four minutes of Emee, and you spend two of them shouting “What?”',
    'You tell Emee everything you did this week, very fast, because it’s expensive. She says, “Good. And what did you eat?”',
    'Emee doesn’t talk much. She holds the phone out so that you can hear the wind, and you stand there and listen to it.',
    'Emee says it snowed. Emee says the brown goat had twins. You ask what she called them, and she says, “Goats.”',
    'Emee asks if you’ve made any friends. You tell her about the weather.',
    'You sing Emee the evening prayer down the telephone. She says you’re flat. She says to do it again.',
  ],
  drinkMachine: [
    'The beer machine hums. You take your rosary off and put it in your pocket before you open the can.',
    'The can is very cold, and you don’t like the taste. You finish it.',
    'You drink it facing the wall. You can feel them behind you anyway.',
  ],
  drinkBar: [
    'It’s a bar with six stools and a man who doesn’t ask how old you are. You tell him about the goddesses. He turns the television up.',
    'You order something brown because the woman next to you is drinking it. You pay in coins, and it takes a while.',
  ],
  drinkRoom: [
    'You turn the three statues to face the wall before you open the bottle.',
    'You drink it out of a tea bowl. You eat a mandarin afterward to cover up the smell, and then you smell of both.',
  ],
  trouble: [
    'You walk until four in the morning, singing. A policeman asks where you live, and you point up.',
    'You walk along the river as far as the railway bridge with your hands in your sleeves. A man on a bicycle shouts something at you. You bless him.',
    'You sit on the steps outside the station until the first train, and you watch people’s shoes.',
  ],
};
// At home on the steppe (index.js relocation). `call` rings a friend in Japan, whoever she is.
const RELOCATION_TEXT = {
  sleep: [
    'Emee banks the stove. You’re under three blankets by eight, and the dog is on your feet.',
    'You look up at the stars through the smoke hole until you’re asleep. There isn’t another light for forty kilometers.',
    'You pray out loud, as loud as you like, and the goats answer. Then you go to bed.',
    'The wind drops at about nine. You can hear Emee breathing, and you listen to it until you fall asleep.',
  ],
  call: [
    'You ring Japan from the wool shop, and you shout all of your news in one breath, because it’s expensive. She couldn’t hear any of it. You shout it again.',
    'The line’s slow tonight, so you keep talking over each other. You both stop, and then you both start again. It’s so nice to hear her voice!',
    'She asks you if it’s cold there. You can hear a train going past behind her, and you stand at the counter and listen to it until it’s gone.',
  ],
  drinkMachine: [
    'Airag is only milk that’s been left until it bites. Emee pours you a bowl, and she looks at you when you hold it out for the fourth.',
  ],
  drinkBar: [
    'The shop in Mörön keeps its vodka on the shelf behind the matches. You drink it out on the step with two truck drivers, and they say you pray like a grandmother.',
  ],
  drinkRoom: [
    'You wait until Emee’s asleep, and you drink with the blanket over your head. The dog can smell it. He gets up and goes to lie by the door.',
  ],
  trouble: [
    'You walk out past the last of the ropes with no coat on. You come back when you can’t feel your hands.',
  ],
};

// ═════════════════════════ PEOPLE WHO WON'T SEE HER ═════════════════════════
const REFUSALS = {
  luft: [
    [{ if: ROOM,
      then: ['Lüft is on her bed with her face to the wall and two pillows over her head. You sit down next to her and tell the pillows about your day.', 'She reaches down for a third one.'],
      else: ['Lüft opens the door, sees that it’s you, and shuts it on your foot.'] }],
    ['luft: Not tonight, dude.', 'player: But I have brought you a mandarin!', 'luft: Khan. Fuck off.', 'You leave the mandarin where she’ll see it.'],
    ['Lüft looks at you for a while with her ears flat.', 'luft: Do you even know what you’re like?', 'player: Yes!', 'luft: No. You don’t.', 'She puts her headphones on. They aren’t plugged into anything.'],
  ],
  flight: [
    ['flight: No! I’m busy. You’re standing on my wire.', 'She shuts the workshop door, and you hear her push a chair up under the handle.'],
    ['There’s a light on under Flight’s door. You knock for five minutes. The light goes off.'],
  ],
  flora: [
    ['flora: Not tonight, sweetheart..! I’m just so tired. Tomorrow?', 'She’s still smiling when she closes the door. Her eyes are red.'],
    [{ if: { flag: 'life_labels' }, then: ['There’s a strip of blue tape on Flora’s door that says RESTING. You made it for her with your label maker. It’s the first time you’ve seen it up.'], else: ['Flora’s door is shut, and there’s a towel along the bottom of it.'] }],
  ],
  caviar: [
    ['caviar: S-Sorry. I’ve got to ring Mum.', 'It’s six o’clock. She rings her mum at nine.'],
    ['You knock on 216. The lamp’s on. You hear Caviar stop breathing, so you’ll think there isn’t anyone there.'],
  ],
  konig: [
    ['konig: No.', 'She closes the door.'],
    ['König looks at the wall over the top of your head.', 'konig: You have the wrong room.'],
  ],
  manowar: [
    ['manowar: Nah. Not tonight, dude. You’re kinda freaking people out.', 'She moves her bag onto the empty chair.'],
  ],
  zange: [
    [{ if: { flag: 'zLearnedNo' }, then: ['zange: Today I stay in. I can say no. I say it now. No.', 'She shuts the door, and opens it again.', 'zange: Goodnight Khan.', 'You’re so proud of her that you forget to be upset.'],
      else: ['Zange is on the floor with her back against the bed and her hands under her arms.', 'zange: Not good today. Sorry, Khan. Sorry.'] }],
  ],
  reddesire: [['reddesire: Dearest Khan, I love you very much, and I would like to be by myself tonight.', 'She says it so nicely that you’re on the stairs before you understand it.']],
  trainer: [['trainer: Not tonight, Khan. Go home. Sleep.']],
  priestess: [['priestess: Not now. I’ve got the candles to do, and you’ve got a bed.']],
  _: [
    ['{target} doesn’t want to see you tonight.', 'You say a prayer for her outside in the corridor, at the top of your voice, so that she’ll know.'],
    ['{target} has gone out. You can hear her in there, being out.'],
  ],
};

// ═════════════════════════ DAYS ═════════════════════════
const DAYS = [
  {
    id: 'khan.life.labels', trigger: 'turn', group: 'life', priority: 14, chance: 0.6,
    when: { all: [PROG, between([2002, 4], [2002, 18]), { met: 'luft' }] },
    title: 'LABELS', sub: 'Room 214',
    beats: [
      'You’ve bought a label maker. It has a wheel on top. You turn it to a letter and squeeze, and the letter comes out white on a strip of blue tape.',
      'It was ¥2,400, and it’s the best thing you’ve ever owned.',
      'By dinner you’ve done your bed, your drum, your left boot and your right boot. You’ve done the three goddesses too, underneath, so that it isn’t rude.',
      'It cracks each time you squeeze it. By the second boot, Lüft has her hands over her ears.',
      'luft: What the fuck is that?',
      'player: It prints what a thing is, and whose! Thieves shall read it and be ashamed!',
      'luft: It’s a boot, dude.',
      'player: It is MY boot!',
      { prompt: 'There’s a lot of tape left.', choice: [
        { text: 'Do the rest of the room.', do: { rivalry: { luft: 5 }, m: { heresy: -1 } },
          then: ['You do the lamp, the desk, the door and the window. Each letter cracks. By the time you’ve gotten to the window she’s sitting out on the stairs with her coat on.', 'It’s a kindness. She’ll always know which one’s the window now.'] },
        { text: 'Put it in the drawer and do the rest in marker.', do: { bond: { luft: 4 } },
          then: ['You put it away, and you get a marker. Lüft takes her hands down from her ears one at a time.', 'luft: Thanks.', 'player: What is your pillow called?', 'luft: It’s called pillow, Khan.'] },
        { text: 'Go next door and do König.', if: notOath('caviar'), do: { rivalry: { konig: 2 }, m: { stress: -4 } },
          then: ['You put KÖNIG on the door of 216, underneath the brass plate that already says it.', 'It’s gone in an hour. When you wake up in the morning there’s a strip of tape on your own door. It says NÖ. She must have cut it out of the one that you made.'] },
      ] },
      { do: { flags: { life_labels: true }, m: { money: -2400 } } },
    ],
  },
  {
    id: 'khan.life.buuz', trigger: 'turn', group: 'life', priority: 10, chance: 0.35,
    when: { all: [PROG, after(2002, 8)] },
    title: 'FIFTY BUUZ', sub: 'The dormitory kitchen',
    beats: [
      'You’re making buuz tonight, for the corridor. That’s mutton and onion in dough, steamed until there’s soup inside.',
      'It’s hard to find mutton in Tokyo. The butcher had to order it, and he wanted to know what a girl your size was going to do with four kilos.',
      'You roll and fill and pinch. There’s flour up to your elbows and in your hair. You’re singing.',
      'The smoke alarm goes off. You tell it that it’s steam, and it doesn’t listen.',
      'By seven there are fifty of them on the table.',
      { if: { flag: 'trouble', gte: 20 }, then: [
        'player: DINNER IS SERVED! COME AND EAT LIKE PIGS!',
        'Doors open along the corridor, and most of them close again when they see who it is.',
        'Two first-years come, because they’re hungry. They stand up to eat, near the door.',
      ], else: [
        'player: DINNER IS SERVED! COME AND EAT LIKE PIGS!',
        'They come! They come in their slippers with their own bowls, and they sit on the counter and on the floor.',
        'player: Bite a little hole! Drink the soup, and then the rest! If you spill it, the Second Goddess shall scald your chin!',
        'A girl spills it. She’s delighted.',
      ] },
      { prompt: 'There are a lot left.', choice: [
        { text: 'Eat until you can’t stand up.', do: { m: { energy: 12, stress: -8 }, mood: 1 },
          then: ['You eat nineteen. You lie down on the kitchen floor with your hands on your stomach. It’s the happiest you’ve been since New Year.'] },
        { text: 'Take a plate next door, to 216.', if: { all: [notOath('caviar'), { notFlag: 'dormD' }] }, do: { meet: ['caviar'], bond: { caviar: 4 } },
          then: ['Caviar opens the door about as wide as her nose.', 'caviar: Oh! For us? Thank you! Oh, these smell amazing!!', 'König is behind her at the desk, and she doesn’t turn around. When you come back for the plate it’s been washed, and there’s one buuz missing that Caviar swears she didn’t eat.'] },
        { text: 'Put the best three on the shelf for the goddesses.', do: { m: { heresy: -3 } },
          then: ['You put them down in front of the statues while they’re still steaming, and you explain about the hole.', { if: ROOM, then: ['The room smells of sheep for a week. Lüft sleeps with the window open and her coat on.'], else: ['The room smells of sheep for a week.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.life.maths', trigger: 'turn', group: 'life', priority: 11, chance: 0.4,
    when: { all: [PROG, { calYear: { lte: 2003 } }, { month: [6, 7, 11, 12] }] },
    title: 'ELEVEN OUT OF A HUNDRED', sub: 'Hisame-sama’s office',
    beats: [
      'The term results are up. You got eleven in math.',
      'You couldn’t do long division until you were eleven years old, and now there are letters in it.',
      'trainer: Out of a hundred, Khan.',
      'player: The goddesses do not count, Hisame-sama!',
      'trainer: The academy does. Under thirty on the retake and you’re off the gallops until you pass.',
      'The retake is on Friday.',
      { choice: [
        { text: 'Sit down and learn it.', check: { stat: 'intelligence', dc: 330 },
          pass: ['You do it for four nights with a wet towel around your head. On Friday you get thirty-four. You run a lap of honor around the math building.', { do: { stats: { intelligence: 10 }, m: { energy: -8, stress: 2 }, mood: 1 } }],
          fail: ['You do it for four nights with a wet towel around your head. On Friday you get twenty-eight. You’re off the gallops for a week, and you spend it shouting at the letters.', { do: { stats: { intelligence: 8 }, m: { energy: -8, stress: 8 } } }] },
        { text: 'Ask Flight.', if: { all: [{ here: 'flight' }, notOath('flight')] }, do: { bond: { flight: 5 }, stats: { intelligence: 8 } },
          then: ['flight: What’s that supposed to be?', 'player: It is a seven!', 'flight: That isn’t a seven. That’s a goat.', 'She takes the pencil off you and does it again underneath, slowly, with her tongue between her teeth. She does eleven pages like that. She misses dinner.', 'flight: You aren’t stupid. You were just taught by idiots.', 'You get fifty-one. You bring her the paper, and she pretends she doesn’t know what it is.'] },
        { text: 'Pray for a thirty.', do: { m: { heresy: -2 } },
          then: [{ random: [
            ['You keep your eyes shut for most of the retake and write down what comes. You get thirty exactly. Hisame-sama counts it twice.', { do: { mood: 1, m: { heresy: -2 } } }],
            ['You keep your eyes shut for most of the retake and write down what comes. You get four.', 'trainer: You did better when you weren’t helped.', { do: { m: { stress: 8, standing: -1 } } }],
          ] }] },
      ] },
    ],
  },
  {
    id: 'khan.life.snow', trigger: 'turn', group: 'life', priority: 16, chance: 0.5,
    when: { all: [ROOM, WINTER, { any: [after(2002, 22), { turn: { gte: 2 } }] }] },
    title: 'SNOW', sub: 'Room 214 · five in the morning',
    beats: [
      'You wake up, and the light on the ceiling is wrong. It’s blue.',
      'It snowed! It snowed all night. The bicycles are gone, and so is the hedge, and there isn’t one footprint in it.',
      'You reach for the drum, and then you see that Lüft is already up. She’s standing at the window in her socks with her hands hanging down by her sides.',
      'You’ve never seen her stand like that. She’s usually got one hand halfway to her ear.',
      'luft: There’s no noise.',
      'player: What?',
      'luft: Listen. There’s nothing. It’s the first time since I got here.',
      { prompt: 'It’s five o’clock. You have a drum in your hand.', choice: [
        { text: 'Put the drum down and stand there with her.', do: { bond: { luft: 7 }, m: { stress: -6, heresy: 2 } },
          then: ['You hang the drum back on its nail. You stand next to her in your nightshirt.', 'You can hear her breathing. You can hear snow slide off the gutter. Neither of you says anything for twenty minutes, and that’s the longest you’ve ever gone.', 'luft: Thanks.'] },
        { text: 'Drum the snow in.', eejee: 'darley', words: ['Wake them!', 'Look at it! Look!', 'Louder.'], do: { rivalry: { luft: 6 }, m: { heresy: -3 } },
          then: ['You open the window and lean out as far as you can, and you drum until the crows go up.', 'When you turn around, Lüft’s on the floor between the beds with her arms wrapped around her head. Then windows start opening. All of Dormitory B is awake to see it!'] },
        { text: 'Run outside and lie down in it.', do: { m: { stress: -8, energy: -3 }, mood: 1 },
          then: ['You go down the stairs three at a time and out of the front door, and you throw yourself flat on your face.', 'It smells the same as it does at home. You didn’t think it would.', 'When you roll over, Lüft’s still at the window. She waves, a bit.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.piles', trigger: 'turn', group: 'life', priority: 8, once: false, cooldown: 26, chance: 0.3,
    when: { all: [PROG, { flag: 'churchFound' }, { half: 'early' }, { money: { gte: 25000 } }] },
    title: 'THREE PILES', sub: 'Your bed',
    beats: [
      'It’s stipend day. You sit on your bed with the envelope and make three piles.',
      'One is for the church, one is for Emee, and one is for food.',
      'You count it twice, because you know what you’re like. There isn’t much in the food pile. You’ve also written down a debt of ¥400 to the girl on the first floor who lent you her umbrella and then wanted money for it.',
      { choice: [
        { text: 'Move some of the food to the church.', eejee: 'byerley', words: ['You don’t need it.', 'Empty is clean.', 'Give it here.'], do: { m: { money: -12000, heresy: -5, energy: -10 } },
          then: ['You’ll have rice, and tea, and whatever’s left on other people’s trays. It’s a good, light feeling. By the second week you’re dizzy on the stairs.'] },
        { text: 'Move some of the church to the food.', do: { m: { money: -6000, energy: 10, heresy: 3, stress: -4 } },
          then: ['You buy six eggs, a chicken leg and a jar of pickled plums, and you eat all of it in one go behind the bicycle shed.', 'The three of them watch you wipe your chin. You tell them it’s for the race.'] },
        { text: 'Leave the piles alone.', do: { stats: { willpower: 3 } },
          then: [{ if: { flag: 'life_labels' }, then: ['You put each pile in its own sock. You’ve labeled the socks.'], else: ['You put each pile in its own sock, and you put the socks under your pillow.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.life.shower', trigger: 'turn', group: 'life', priority: 9, chance: 0.35,
    when: { all: [ROOM, { calYear: { lte: 2003 } }, after(2002, 6)] },
    title: 'PLEASE STOP', sub: 'The second-floor showers',
    beats: [
      'There’s a note taped up in the showers. It says “PLEASE STOP SINGING. THANK YOU. FROM THE SECOND FLOOR.”',
      'You’ve been singing in there twice a day since January. You’ve got a big voice, and the tiles make it bigger.',
      'You take the note back to 214 and show it to Lüft.',
      'player: They said please! They must be shy about it!',
      'luft: They want you to stop, dude.',
      'player: Why?',
      'luft: Because it’s really bad.',
      'player: Bad how?',
      'She thinks about it. She’s being fair.',
      'luft: Like, all of it.',
      { choice: [
        { text: 'Sing louder tomorrow.', do: { m: { heresy: -2, standing: -1 }, stats: { charisma: 4 } },
          then: ['You do the long one, with all fourteen verses. By verse nine you have the showers to yourself.'] },
        { text: '“Then teach me!”', do: { bond: { luft: 5 }, stats: { charisma: 3 } },
          then: ['luft: I don’t sing.', 'player: Hum it!', 'She hums you one note, very low, with her hand flat on her chest. You try to do it back.', 'luft: No. Lower. No. Dude, that’s higher.', 'You’re at it for an hour. She laughs once, through her nose.'] },
        { text: 'Stop singing.', do: { m: { stress: 5, heresy: 2 } },
          then: ['You last three days. On the third day a girl you don’t know asks if you’re ill.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.relay', trigger: 'turn', group: 'life', priority: 12, chance: 0.5,
    when: { all: [PROG, { notFlag: 'dormD' }, { month: 10 }, { not: { injured: true } }] },
    title: 'ANCHOR', sub: 'The dormitory sports day',
    beats: [
      'It’s the dormitory sports day. There’s a tug of war, and a race where you have to eat a bun off a string, and at the end there’s the relay. The baton’s a white radish.',
      'You’re running last for Dormitory B. You asked for it in January, and you’ve gone on asking.',
      'Your third runner falls over. She gets up, and she falls over again. By the time the radish gets to you it’s broken in half, and the last girl from Dormitory A is sixty meters up the road, waving to her mother.',
      'It’s perfect! Everybody’s in front of you!',
      'The girl who fell is on her hands and knees. She’s got gravel in her chin. She’s saying sorry to the radish.',
      { choice: [
        { text: 'Run them all down.', check: { stat: 'speed', dc: 320 },
          pass: ['You put your head back and you go. You take them on the outside, one after another, with half a radish in your fist, and you’re laughing so hard that you get a fly in your mouth. You catch the last one two strides from the tape. She’s still waving.', 'Then there are hands under you, eleven or twelve of them, and you’re up in the air on your back.', 'It wasn’t for anybody. You were only running. You’re going to have to tell them about it tonight.', { do: { stats: { speed: 6 }, m: { stress: -12, standing: 3, heresy: 1 }, mood: 2 } }],
          fail: ['You put your head back and you go. You take them on the outside, one after another, with half a radish in your fist. You’re a meter short when she breaks the tape.', 'You lie there on the road with your arms out. Somebody puts a wet towel on your face. “What the hell WAS that?” they keep saying, and they’re laughing. You eat your half of the radish.', { do: { stats: { speed: 4 }, m: { stress: -8, standing: 2 }, mood: 1 } }] },
        { text: 'Go back for the girl who fell.', do: { m: { standing: 3, stress: -4, heresy: 1 }, add: { trouble: -5 }, stats: { strength: 4 } },
          then: ['You put her on your back with the radish in her hand, and you run it like that. You’re last by four minutes. They’ve started on the lunch.', 'She won’t get down when you’re over the line. She has her face in your neck. “Everyone said that you’d kill me,” she says.'] },
        { text: '“LOOK at them! Look at what you’ve done!”', eejee: 'darley', words: ['Tell her!', 'She’ll never fall again.', 'In front of everyone.', 'Louder!'], do: { m: { heresy: -4, standing: -2 }, add: { trouble: 5 } },
          then: ['You say it with your hand under her chin, so that she has to look. All of Dormitory B’s sitting there on the bank with their flags.', 'Then you run. You get two of them. When you come back there’s only a bit of radish on the road, with a tooth mark in it. She’s bitten it to keep from making a noise.', 'She wins her first race in March.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.lost', trigger: 'turn', group: 'life', priority: 7, chance: 0.3,
    when: { all: [PROG, { flag: 'life_labels' }, after(2002, 10)] },
    title: 'LOST PROPERTY', sub: 'The lobby',
    beats: [
      'The lost property box in the lobby is a disgrace. It’s been there for years. There’s a mitten in it, and a retainer.',
      'You take it all upstairs, and you label it. UMBRELLA, SINFUL, RED. RETAINER, LEFT IN A NAPKIN BY A FOOL.',
      'Then you go door to door and give it all back.',
      { if: { flag: 'trouble', gte: 20 }, then: ['They open up when they hear what it is, and they take it through the gap with two fingers. You get rid of the box in an hour.'],
        else: ['It takes you all evening, because they keep telling you things. A girl on the third floor cries when she sees the mitten. Her sister knitted it.'] },
      'At the end you’ve got one thing left, a little cloth bag with a bell on it, and no name.',
      { choice: [
        { text: 'Hang it on your door until she comes.', do: { m: { standing: 1, stress: -3 } },
          then: ['You label it YOURS. Two weeks later it’s gone, and there’s a caramel on the handle.'] },
        { text: 'Give it to Eejee.', do: { bond: { eejee: 3 }, m: { heresy: -1 } },
          then: ['eejee: ..!', 'You hang it on the end of the bed. Some nights it rings, and the window’s shut.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.quake', trigger: 'turn', group: 'life', priority: 15, chance: 0.12,
    when: { all: [PROG, after(2002, 6)] },
    title: 'ON THE GRASS', sub: 'Three in the morning',
    beats: [
      'Your bed walks across the room, and that’s what wakes you up.',
      'It’s an earthquake. It lasts for about as long as the second verse. Then it stops, and all of the car alarms in Fuchū are going.',
      'They make you go outside while somebody checks the gas. There are a hundred and forty girls on the lawn in their blankets, and you have your boots on, because you’ve always got your boots on.',
      'You’ve brought the three goddesses out in your pillowcase.',
      'The first-years are all in one lump by the flagpole. One of them’s crying so hard that she can’t get her breath in between.',
      { prompt: 'It might be an hour.', choice: [
        { text: 'Sit down in the middle of them and tell them a story.', do: { m: { standing: 3, stress: -6 }, add: { trouble: -5 }, stats: { charisma: 6 } },
          then: [
            'You sit down on the wet grass, and you tell them about the fourth hell, where the greedy have to eat soup with their elbows. You do all of the voices.',
            'They come and sit in a ring. The one who was crying has hold of your sleeve. It’s too dark for her to see whose sleeve it is.',
            'They put the big lights on at four. She looks at the sleeve, and up at you, and she lets go of it.',
          ] },
        { text: 'Drum for the next one.', do: { m: { heresy: -3, stress: -6, energy: -4 }, rivalry: { luft: 2 }, add: { trouble: 2 } },
          then: ['There’s always another one. You kneel down with your ear on the ground, and when you feel it coming you hit the drum, and the ground answers you! It’s right on the beat!', 'You think it’s the best thing that’s ever happened. You look around to see if they heard it too. They’re all holding on to each other.'] },
        { text: 'Go and find the one who’s crying.', eejee: 'godolphin', words: ['That one.', 'Over there. Go on.', 'She thinks she’s by herself.'], do: { m: { standing: 2, stress: -4 }, add: { trouble: -3 }, bond: { eejee: 2 } },
          then: ['Eejee goes ahead of you, very low, over the grass.', 'You get in under her blanket. You put your hand on her back, and you breathe in and out, loudly, until she’s doing it with you.', '“Who are you?” she says.', 'You tell her that it doesn’t matter.'] },
      ] },
    ],
  },
  {
    // The white month. She greets the oldest person she can find.
    id: 'khan.life.whitemoon', trigger: 'turn', group: 'life', priority: 13,
    when: { all: [PROG, { calYear: { gte: 2003 } }, { turn: [2, 3] }] },
    title: 'THE WHITE MONTH', sub: 'Early in the morning',
    beats: [
      'It’s the new year at home, the proper one, in February. The tent’s been scrubbed, and there are two hundred buuz frozen on boards outside the door.',
      'On the first morning you put on your best del and go around to everyone older than you. You hold your arms out under theirs, so you’re holding them up by the elbows, and you ask if they’ve wintered well.',
      'Your del’s short in the arms now. You put it on anyway, and you go out to find somebody old.',
      { prompt: 'There’s snow on the track.', choice: [
        { text: 'Hisame-sama.', do: { bond: { trainer: 6 }, m: { stress: -5 } },
          then: ['She’s at the rail with her stopwatch. You put your arms out under hers, and she looks at them.', 'player: Have you wintered well, Hisame-sama?', 'trainer: …It’s been all right.', 'player: Are your animals fat?', 'trainer: I’ve got a cat.', 'player: Is he fat?', 'trainer: He’s very fat.', 'player: Then it is a good year!', 'She lets you hold her elbows for a bit longer than she needs to.'] },
        { text: 'Flora. She’s the eldest.', if: { all: [{ here: 'flora' }, notOath('flora'), { notFlag: 'flo_gone' }] }, do: { bond: { flora: 7 }, m: { stress: -5, heresy: 1 } },
          then: ['She opens the door in her bathrobe and sees the del, and she knows exactly what day it is. She’s looked it up.', 'flora: Oh, sweetheart! Is it this, with the arms? Am I doing it right?', 'You hold her up by the elbows. She’s made dumplings. They’re pork, and they’re the wrong shape, and she’s made far too many for two people.', 'You eat three, and you tell her that you have to pray. She stands in the doorway with the plate until you’re around the corner.'] },
        { text: 'Go up on the roof and shout it to Emee.', do: { m: { heresy: -2, stress: -3 } },
          then: ['You face what you think is northwest and hold your arms out under nothing.', 'You shout it as loud as you can. It’s three and a half thousand kilometers. A man down in the street looks up and says he’s fine, thank you.'] },
      ] },
    ],
  },
  {
    // Your rival's broken, and there's nobody to push.
    id: 'khan.life.nothing', trigger: 'turn', group: 'life', priority: 18, chance: 0.6,
    when: { all: [CAMPUS, { flag: 'oathOut' }, { notFlag: 'oathLost' }] },
    title: 'A DAY OFF', sub: 'Six in the morning',
    beats: [
      'You get up, you drum, you lace your shoes, and you’re halfway to the outer track before you remember that she isn’t there.',
      'She’s going to be out for months. There’s nobody to shout at.',
      'You sit on the bench by the rail. You’ve brought two mandarins. You eat yours.',
      'It’s twenty past six. You don’t know what people do.',
      { choice: [
        { text: 'Run her laps for her.', do: { stats: { stamina: 8 }, m: { energy: -14 } },
          then: ['You run them at her pace, on the inside, where she runs. You know where she breathes. You know where she looks up.', 'You leave the other mandarin on the rail.'] },
        { text: 'Go and do something you like.', do: { m: { stress: -8, heresy: 2 } },
          then: ['You stand outside the gate for a long time, trying to think what that is.', { if: { flag: 'life_drum' }, then: ['You go to the game center and play the drums until your arms give out, and then you have a crêpe with a sausage in it. It’s a nice day. You keep turning around to tell her things.'],
            else: ['You go to the river and throw rocks in it until your arms give out, and then you have a crêpe with a sausage in it. It’s a nice day. You keep turning around to tell her things.'] }] },
        { text: 'Pray for her to come back angry.', do: { m: { heresy: -4, energy: -5 } },
          then: ['You kneel down in the wet grass, and you ask them for her knees, and her lungs, and her temper. You don’t ask for the rest of her. It seems like too much.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.photo', trigger: 'turn', group: 'life', priority: 7, chance: 0.3,
    when: { all: [PROG, { calYear: { gte: 2003 } }, { month: [4, 5] }] },
    title: 'THE CLASS PHOTOGRAPH', sub: 'The front steps',
    beats: [
      'The photographer wants your year in four rows, with the tall ones at the back.',
      'You’re in the front, on the ground, with your knees together and your rosary showing.',
      'stranger: You, in the front. Can you move in a bit? There’s a gap.',
      'player: That is Eejee!',
      'stranger: Sorry?',
      'player: That is where Eejee’s sitting!',
      'You can hear it go back through the rows behind you, that little breath that people do.',
      { choice: [
        { text: 'Stay where you are.', eejee: 'godolphin', words: ['Don’t move.', 'I have my nice light on.', 'Stay with me.'], do: { bond: { eejee: 4 }, m: { standing: -1 } },
          then: ['He takes it. When they hand the prints out, there’s a girl’s width of bare step next to you, and you’re leaning toward it, and smiling.', 'There’s a yellow mark on the print, right there. He says that it’s the developer.'] },
        { text: 'Move in.', do: { m: { stress: 3 } },
          then: ['You shuffle over until your shoulder’s touching the next girl’s. She keeps hers very still.', 'You blinked. You’re the only one who did.'] },
      ] },
    ],
  },
];

// ═════════════════════════ NIGHTS IN ═════════════════════════
// (Now and then, on an early night. The dream comes after.)
const SLEEP = [
  {
    id: 'khan.life.sleep.snore', pool: 'sleep', once: true, card: false, when: { all: [ROOM, notOath('luft')] },
    title: 'LIGHTS OUT', sub: 'Room 214',
    beats: [
      'A shoe hits the wall over your head.',
      'luft: Khan. KHAN. You sound like a fucking truck.',
      'player: I was asleep!',
      'luft: Yeah. I know.',
      { choice: [
        { text: 'Sleep on your side for her.', do: { bond: { luft: 3 }, m: { energy: -2 } }, then: ['You hate it on your side. You lie there with your nose against the wall until she stops moving around.'] },
        { text: '“It’s the breath of the goddesses!”', do: { rivalry: { luft: 3 } }, then: ['luft: Then they’ve got a cold.', 'She takes her blanket and goes to sleep in the bath.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.sleep.stories', pool: 'sleep', once: true, card: false, when: PROG,
    title: 'LIGHTS OUT', sub: 'The common room',
    beats: [
      'On your way to bed you pass the common room. Six first-years are under a blanket with a flashlight, telling ghost stories. Theirs is about a girl with no face in the third-floor toilets.',
      'player: Is that all?',
      'You sit down. You tell them about the ninth hell, where they take your skin off in one piece and hang it up where you can see it. You tell them how it’s done.',
      { choice: [
        { text: 'Tell them how to get out of it.', do: { m: { standing: 1, heresy: -1 } }, then: ['You teach them the prayer. They all learn it, even the one who’s crying. In the morning four of them have written it on their hands.'] },
        { text: 'Go to bed.', do: { m: { stress: -2 } }, then: ['You sleep beautifully. The light in the common room is still on at five, and they’re all in there, sitting up in a ring.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.sleep.noodles', pool: 'sleep', once: false, cooldown: 14, card: false, when: CAMPUS,
    title: 'LIGHTS OUT', sub: 'Your bed',
    beats: [
      'You’re in bed by nine, and someone down the corridor is making noodles.',
      'You didn’t have dinner. You gave it to the goddesses. You can smell the pork, and the egg.',
      { choice: [
        { text: 'Follow the smell.', do: { m: { energy: 8, heresy: 1 }, mood: 1 }, then: ['It’s two girls from the first floor with a camping stove. You don’t ask. You just stand there. They give you a bowl so that you’ll go away.'] },
        { text: 'Put the pillow over your face.', do: { m: { heresy: -2, energy: -4 } }, then: ['Your stomach talks until midnight. You talk back.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.sleep.warm', pool: 'sleep', once: false, cooldown: 12, card: false, when: { all: [{ bond: 'eejee', gte: 45 }, { not: CHURCH }] },
    title: 'LIGHTS OUT', sub: 'Your bed',
    beats: [
      { random: [
        ['You can’t get warm. You lie there with your feet tucked up, and then the light comes in under the door and up over the end of the bed.', 'eejee: ...', 'They stay on your feet until you’re asleep.'],
        ['You tell Eejee what you did today, from the beginning. They like the part with the soup. They want that part again.'],
        ['The yellow’s so bright tonight that you could read by it. You do. You read them the Second Goddess’s book until you can’t see straight, and they turn themselves down.'],
      ] },
      { do: { m: { stress: -3 }, bond: { eejee: 1 } } },
    ],
  },
  {
    id: 'khan.life.sleep.roof', pool: 'sleep', once: false, cooldown: 12, card: false, when: CHURCH,
    title: 'LIGHTS OUT', sub: 'Behind the stove',
    beats: [
      { random: [
        ['A cat gets in under the back door and sleeps on your chest. It weighs about as much as a goat. The Second Goddess sent it, so you don’t move.'],
        ['The three statues look different from down here, lying on your back. You can see the chisel marks under their chins. Whoever made them didn’t think anyone would sleep on the floor.'],
        ['The priestess is doing the bills at the table with her glasses on. She thinks you’re asleep. She does them again, and they come out the same.'],
      ] },
      { do: { m: { energy: 3 } } },
    ],
  },
];

// ═════════════════════════ DRINK ═════════════════════════
// Hers to pay for: the engine moves the meter, turnStart (mech.js) puts Heresy on top the next
// morning, and she doesn't dream. The first one costs more.
const FALL = { do: { flags: { tried_alcohol: true }, m: { heresy: 5 }, bond: { eejee: -8 } } };
const DRINK = [
  {
    id: 'khan.life.drink.first.machine', pool: 'drink:machine', once: true, priority: 5, when: { all: [FIRST, JAPAN] },
    title: 'ONE CAN',
    beats: [
      'There’s a vending machine that sells beer. You’ve walked past it hundreds of times with your nose in the air.',
      'Tonight you’re so tired that your skin hurts. You put the coins in. It takes them all, one after another, and the can drops.',
      'eejee: ..?',
      'player: It is only one. I am very tired.',
      'eejee: ...',
      'They want you to put it down. They don’t want anything else. They wait next to you, very small, down by your ankle.',
      { choice: [
        { text: 'Open it.', then: [
          'It hisses, and it tastes like a coin. You drink it with your eyes shut.',
          'It works. That’s the horrible part. Your shoulders come down, and your chest goes warm, and for about ten minutes there isn’t anything you’re supposed to do.',
          'When you open your eyes, there’s no yellow anywhere. You look behind the machine. You look up.',
          'It’s dark on the way back, and you sing so that they’ll be able to find you.',
          FALL,
        ] },
        { text: 'Pour it down the drain.', eejee: 'byerley', words: ['Good girl.', 'Down the drain.', 'Pour it.'], do: [{ flags: { life_poured: true }, m: { heresy: -4 }, stats: { willpower: 5 } }, { fn: (ctx) => { const k = kh(ctx.game); k.vice = (k.vice ?? 0) + 8; } }],
          then: ['You hold it out at arm’s length and tip it up, and it goes on for a long time. The yellow comes right up over the drain and dances on it.', 'You can still smell it on your fingers when you’re in bed.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.drink.first.room', pool: 'drink:room', once: true, priority: 5, when: { all: [FIRST, JAPAN] },
    title: 'ONE BOTTLE',
    beats: [
      'You buy the bottle at the konbini with your hood up. The boy at the register looks at your rosary, and then he looks at the bottle, and he gives you a straw.',
      'You sit on your bed with it between your knees. The three of them are on the shelf across from you, looking down, the way they always do.',
      'You get up and turn them around, one at a time. You say sorry to each of them.',
      { if: { met: 'emee' }, then: ['There was a man from Mörön who drank. He drove the van out, and he’d come in to Emee’s in the mornings with the smell on him, and she’d put a bowl of curds in front of him and not say one word.'] },
      'It burns. You cough, and your eyes run, and you drink some more so that it’ll stop.',
      { if: ROOM, then: [
        'You don’t hear Lüft come in. She stops in the doorway. She looks at the statues’ backs, and then she looks at the bottle for quite a long time.',
        'You wait for her to say something. She goes over and opens the window for you, and she gets into bed with her face to the wall.',
      ], else: [
        'The room goes soft at the edges. You keep looking at the corner where the yellow usually is.',
      ] },
      'eejee: ...',
      'It comes from a long way off. Then you can’t hear it anymore.',
      FALL,
    ],
  },
  {
    id: 'khan.life.drink.first.bar', pool: 'drink:bar', once: true, priority: 5, when: { all: [FIRST, JAPAN] },
    title: 'SIX STOOLS',
    beats: [
      'It’s a bar with six stools and no name. You’ve prayed at the outside of it before.',
      'bartender: You’re the one with the drum.',
      'player: Yes! I shall have what she is having!',
      'The woman next to you is about fifty. She’s having whisky, and she’s having it at half past six. She lifts her glass at you.',
      'You drink it in one go, because you don’t know that you’re not supposed to. Your eyes run, and your nose.',
      'stranger: What’d you do that for, hon?',
      { choice: [
        { text: '“I’m tired.”', do: { m: { stress: -4 } }, then: ['stranger: Yeah.', 'She pushes her bowl of peanuts across to you. You eat all of them. You could stay here. It’s warm, and none of these people want you to be anything.'] },
        { text: 'Tell her about the goddesses.', do: { m: { heresy: -1 } }, then: ['You tell her about the First and the Second and the Third, and it doesn’t come out right. The Second keeps doing things that the First did.', 'She listens to all of it with her chin on her hand. She says that it sounds nice.'] },
      ] },
      'Outside it’s raining, and you stand there and wait for the yellow light to come and show you which way the bus is.',
      'It doesn’t. You walk.',
      FALL,
    ],
  },
  // After that, each place has its ordinary nights.
  {
    id: 'khan.life.drink.machine', pool: 'drink:machine', once: false, priority: 1, card: false, when: { all: [{ not: FIRST }, JAPAN] },
    title: 'THE MACHINE',
    beats: [
      { random: [
        ['The machine takes your coins. You take your rosary off first, and you put it in your pocket, and you do up the button.'],
        ['You drink it behind the trash cans. A girl comes out with a bag of trash, and she sees you, and she says sorry and takes the trash back inside with her.'],
        ['You say grace over the can out of habit. You get as far as the Second Goddess’s name, and you stop.'],
        ['It isn’t even cold tonight. You have two.', { do: { m: { alcohol: 3, stress: -2 } } }],
      ] },
      { do: { bond: { eejee: -3 } } },
    ],
  },
  {
    id: 'khan.life.drink.room', pool: 'drink:room', once: false, priority: 1, card: false, when: { all: [{ not: FIRST }, JAPAN] },
    title: 'LIGHTS OFF',
    beats: [
      { random: [
        ['You turn the statues around and pour it into your tea bowl. It’s the bowl you use for their milk. You only see that when it’s empty.'],
        ['You drink in the dark with your hand over the mouth of the bottle in between, so that the smell won’t get up as far as the shelf.'],
        [{ if: ROOM, then: ['Lüft’s bed is empty when you start. When you wake up on the floor she’s in it, and there’s a blanket on you that smells like her.'], else: ['You wake up on the floor with your cheek stuck to the boards.'] }],
        ['You try to pray, drunk, and it goes very well! You cry, and you promise them everything. In the morning you can’t remember what you promised.', { do: { m: { heresy: 2 } } }],
      ] },
      { do: { bond: { eejee: -3 } } },
    ],
  },
  {
    id: 'khan.life.drink.bar', pool: 'drink:bar', once: false, priority: 1, card: false, when: { all: [{ not: FIRST }, JAPAN] },
    title: 'SIX STOOLS',
    beats: [
      { random: [
        ['bartender: Same again?', 'You didn’t know that you had a same.'],
        ['There’s a race on the television over the bar, and there’s a girl in it that you know. You tell the man next to you. He says sure you do.'],
        ['You sing. They let you get through one verse, and then the bartender puts a towel on your head, quite gently.'],
        ['The woman with the whisky isn’t here tonight. You sit on her stool. You ask where she is, and the bartender wipes the same bit of the counter for a while.'],
      ] },
      { do: { bond: { eejee: -3 } } },
    ],
  },
  {
    id: 'khan.life.drink.steppe', pool: 'drink:machine', once: false, priority: 2, card: false, when: { all: [STEPPE, FIRST] },
    title: 'AIRAG', sub: 'The ger',
    beats: [
      'Emee pours you a bowl of airag. All the children here have had it by the time they’re ten. You always held your hand over the bowl, for the goddesses.',
      'You take your hand away tonight. She looks at the bowl, and then at you, and she pours.',
      'It’s sour, and it fizzes on your teeth. You hold it out again.',
      'emee: Slowly.',
      FALL,
    ],
  },
];

// ═════════════════════════ THE PULL ═════════════════════════
const PULL = [
  {
    id: 'khan.life.crave.alcohol', pool: 'craving:alcohol', once: false, priority: 1,
    title: 'THIRST',
    beats: [
      { random: [
        ['You’re halfway through the evening prayer when your mouth goes dry. You say the next line, and all you can taste is the can.'],
        ['You want a drink. You’re holding the milk for the goddesses, and you want a drink.'],
        ['There’s a song about the third hell, where the river runs just under your chin and you can’t bend your neck. You used to think it was a funny one.'],
      ] },
      { choice: [
        { text: 'Have one.', do: { m: { alcohol: 8, stress: -12, energy: -10, money: -2000 }, bond: { eejee: -3 } }, then: ['You have one. You have it quickly, like medicine, and then you stand there holding the empty.'] },
        { text: 'Drum until it stops.', check: { stat: 'willpower', dc: 300 },
          pass: ['You drum until your palm splits. It doesn’t want a drink anymore, it wants a bandage.', { do: { m: { alcohol: -4, heresy: -2 }, stats: { willpower: 5 } } }],
          fail: ['You drum for an hour. Then you put the drum down and get your coat.', { do: { m: { alcohol: 10, stress: -4, energy: -12 } } }] },
        { text: 'Hold on to the rosary and count.', req: { stat: 'willpower', gte: 500 }, lockText: 'You keep losing your place.', do: { m: { alcohol: -5, stress: -3, heresy: -2 }, stats: { willpower: 3 } },
          then: ['There are a hundred and eight beads. You go around three times, and by then it’s only a cup of milk you’re holding.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.crave.gambling', pool: 'craving:gambling', once: false, priority: 1,
    title: 'SIGNS',
    beats: [
      { random: [
        ['There are four crows on the rail, and there’s a runner in gate four on Sunday. You know a sign when you see one.'],
        ['The red light was laughing in your dream, and it held up three fingers. You haven’t been able to think about anything else.'],
        ['You had a feeling about the last one, and you didn’t bet, and it came in. They must be disappointed in you.'],
      ] },
      { choice: [
        { text: 'Put ¥20,000 on it.', do: { m: { gambling: 6, money: -20000 } },
          then: [{ random: [
            ['It comes in! You shout so loudly that a man drops his soup.', { do: { m: { money: 50000, gambling: 6 } } }],
            ['It comes in second to last. You read the sign again. You must have been standing on the wrong side of it.', { do: { m: { stress: 8 } } }],
          ] }] },
        { text: 'Ask Eejee if it’s really a sign.', check: { stat: 'willpower', dc: 280 },
          pass: ['eejee: ...', 'It isn’t. They’re quite definite about it. You put your purse away, and you feel stupid.', { do: { m: { gambling: -8 }, stats: { willpower: 5 }, bond: { eejee: 2 } } }],
          fail: ['eejee: ...', 'You ask it another way. You ask until you get something that you can call a yes.', { do: { m: { stress: 6, gambling: 3 } } }] },
      ] },
    ],
  },
  {
    id: 'khan.life.bet.won', pool: 'bet:won', once: false, priority: 1, card: false,
    title: 'IT CAME IN',
    beats: [
      { if: STEPPE, then: ['It came in! The boy in the wool shop takes the number down off the telephone, and you make him ring back to check. You pray your thanks right there, between the scales and the sacks.'], else: [{ random: [
        ['It came in. You knew that it would! You tell the woman at the window that the First Goddess loves you, and she counts it out and says next please.'],
        ['You fold the notes into your sock. You’ll give some of it to the church. You work out how much, and then you work it out again, a bit lower.'],
        ['You won. Your hands are hot. You pray your thanks right there in the hall, on your knees, on the old tickets.'],
      ] }] },
      { do: { m: { gambling: 4, heresy: 2 }, mood: 1, flags: { tried_gambling: true } } },
    ],
  },
  {
    id: 'khan.life.bet.lost', pool: 'bet:lost', once: false, priority: 1, card: false,
    title: 'IT DIDN’T',
    beats: [
      { if: STEPPE, then: ['It didn’t come in. The boy in the wool shop holds the telephone up for you, and you tell Tokyo what you think of it.'], else: [{ random: [
        ['It didn’t come in. You keep the ticket. You’re going to ask them about it tonight.'],
        ['You lost. That was a month of rice. You stand in front of the board with your mouth open until a man asks you to move.'],
        ['It lost by a head. You curse her in Mongolian, the runner, her trainer, and whoever sewed her silks.'],
      ] }] },
      { do: { m: { stress: 4 }, flags: { tried_gambling: true } } },
    ],
  },
];

// ═════════════════════════ OUT ═════════════════════════
// Tokyo and Fuchū. The steppe's outings are in post.js.
const QUIET = [
  {
    id: 'khan.life.out.tama', pool: 'outing:quiet', priority: 1, cooldown: 14, when: JAPAN,
    title: 'ONE FISH', sub: 'The Tama River',
    beats: [
      'The river’s low and brown. There’s an old man on the gravel with a rod and a radio. He’s been there since breakfast, and he hasn’t caught anything.',
      'You tell him that you’ll pray for it.',
      'stranger: For the fish, or for me?',
      'player: For you! The fish is going to die!',
      { choice: [
        { text: 'Pray until he gets one.', do: { m: { heresy: -2, energy: -4 } }, then: ['You kneel down on the wet stones with your hands up, and you ask the goddesses for one fish. It takes an hour and ten minutes.', 'He gets a small one. He laughs so hard that he drops it back in.', 'stranger: Same time next week?'] },
        { text: 'Run the bank.', do: { stats: { stamina: 10 }, m: { energy: -10 } }, then: ['You run to the railway bridge and back until the light goes. He waves at you each time you pass him. He still hasn’t got one.'] },
        { text: 'Sit down and listen to his radio.', do: { m: { stress: -8 } }, then: ['It’s baseball. You don’t understand baseball. He explains it to you for three hours, and you still don’t, and he gives you half of his rice ball.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.goats', pool: 'outing:quiet', priority: 1, cooldown: 20, when: JAPAN,
    title: 'PLEASE DO NOT LIFT THE GOATS', sub: 'The zoo in Tama',
    beats: [
      'There’s a pen of goats in the children’s corner at the zoo. They’re fat, and very clean, and bored out of their minds.',
      'You climb in. You put your face in the neck of the nearest one, and it smells right, and your eyes sting.',
      'There’s a small boy at the fence with an ice cream.',
      'stranger: Are you allowed to do that?',
      'player: I am from Mongolia!',
      'He thinks about it, and he climbs in too.',
      { choice: [
        { text: 'Do their hooves.', do: { m: { stress: -10, energy: -4 }, mood: 1 }, then: ['They want trimming. You tell the keeper so, and you go on telling him until he hands you the clippers. You do all six goats. The boy holds their heads.', 'The keeper asks if you want a job. You tell him that you’ve got one.'] },
        { text: 'Lift one.', do: { stats: { strength: 6 }, m: { stress: -8 } }, then: ['You pick up the big one across your shoulders, and you walk twice around the pen with him. He doesn’t mind at all. There’s a sign about it, and you see it on your way out.'] },
        { text: 'Go home before you cry.', do: { m: { stress: -3 } }, then: ['You get as far as the ticket barrier.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.takao', pool: 'outing:quiet', priority: 1, cooldown: 18, when: { all: [JAPAN, { month: [3, 4, 5, 6, 9, 10, 11] }] },
    title: 'A SMALL MOUNTAIN', sub: 'Mount Takao',
    beats: [
      'They call it a mountain. It’s five hundred and ninety-nine meters. At home this would be somewhere to keep the sheep.',
      'You run up it, past a long line of pensioners with bells on their bags. They say good morning to you, all of them, one after another, and you bless all of them.',
      'At the top you can see Fuji.',
      { choice: [
        { text: 'Shout at Fuji.', do: { m: { stress: -8, heresy: -1 } }, then: ['You tell it whose world it’s standing in. You have a good voice for mountains. A hiking club claps, and one of them asks if you do weddings.'] },
        { text: 'Preach to the hiking club.', check: { stat: 'charisma', dc: 330 },
          pass: ['They have their lunch out, and they can’t go anywhere. You give them the First and the Second and the Third. They’re very nice about it. An old man writes down the address of the church on his map.', { do: { stats: { charisma: 8 }, m: { heresy: -3 }, add: { heard: 1 } } }],
          fail: ['You give them the First and the Second. During the Third they start putting their lids back on.', { do: { stats: { charisma: 4 }, m: { stress: 3 } } }] },
        { text: 'Run down and do it again.', do: { stats: { stamina: 8, strength: 4 }, m: { energy: -12 } }, then: ['You do it three times. The pensioners you passed on the way up see you go by again and again, and they start cheering.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.graves', pool: 'outing:quiet', priority: 1, cooldown: 22, when: JAPAN,
    title: 'SOMEONE’S GRAVE', sub: 'The Tama cemetery',
    beats: [
      'The cemetery’s so big that it has its own streets. You cut through it on a run, and you see one that hasn’t been washed in years. There’s moss in the name.',
      { choice: [
        { text: 'Wash it.', do: { m: { heresy: -3, stress: -5 } }, then: ['You borrow a bucket and a brush from the gatehouse, and you scrub until you can read it. It’s a woman, from 1951. You tell her who you are, and that she’s clean now.', 'You haven’t got one of your own to wash.'] },
        { text: 'Wash the whole row.', eejee: 'byerley', words: ['All of them.', 'Don’t stop at one.', 'Finish the row.'], do: { m: { heresy: -6, energy: -14 }, stats: { willpower: 6 } }, then: ['You’ve done nineteen of them by dark. Your knuckles are bleeding into the bucket, and you change the water so that it won’t streak.', 'eejee: ..!', 'They go along the row ahead of you with their light on the names.'] },
        { text: 'Keep running.', do: { stats: { stamina: 6 }, m: { energy: -6 } }, then: ['You bow to it, and you keep running. You think about it all week.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.shrine', pool: 'outing:quiet', priority: 1, cooldown: 12, when: JAPAN,
    title: 'SOMEBODY ELSE’S GOD', sub: 'Ōkunitama Shrine',
    beats: [
      'You’re not supposed to pray to other people’s gods, so you only say hello.',
      'He seems all right. He’s got big trees. You buy a fortune for a hundred yen, to be polite.',
      { random: [
        ['~ A small blessing. “What you are looking for is behind you.”', 'You turn around, and it’s Eejee.', { do: { bond: { eejee: 2 }, m: { stress: -4 } } }],
        ['~ Misfortune. “Speak less.”', 'You take it back to the window and tell the girl that it’s broken. You tell her why. There’s a line behind you by the end. She gives you another one, for free.', { do: { stats: { charisma: 4 } } }],
        ['~ A great blessing. “You will be loved by many.”', 'That’s no use to you. You tie it up on the rack for somebody who needs it.', { do: { m: { heresy: -2 } } }],
        ['~ A future blessing. “She will thank you.”', 'You read it over and over, and you put it in your boot. It doesn’t say who.', { do: { m: { stress: -6 } } }],
      ] },
    ],
  },
  {
    id: 'khan.life.out.atlas', pool: 'outing:quiet', priority: 1, once: true, when: { all: [JAPAN, after(2002, 6)] },
    title: 'THE BIG ATLAS', sub: 'Fuchū city library',
    beats: [
      'The library has an atlas so big that it has its own table. You find Mongolia. You find the lake, and you find Mörön.',
      'You put your finger down a bit to the south and leave it there.',
      'There’s a little girl on the other side of the table with her chin on it.',
      'stranger: What’s there?',
      'player: That is where I was born!',
      'stranger: There’s nothing written.',
      'player: It is a small place!',
      'She looks at your finger, and she looks at the page. She goes and gets a pencil off the desk and holds it out to you.',
      { choice: [
        { text: 'Write the name in.', do: { m: { stress: -5, standing: -1 }, stats: { willpower: 4 } }, then: ['You write it in very small. The librarian sees you do it, and you’re not allowed back until June.', 'The page was warm where your finger was.'] },
        { text: 'Shut the atlas.', do: { m: { stress: 3 } }, then: ['You thank her for the pencil. You read the comics until closing time.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.laundry', pool: 'outing:quiet', priority: 1, once: true, when: { all: [JAPAN, after(2002, 9)] },
    title: 'ONE SHIRT', sub: 'A coin laundry in Fuchū',
    beats: [
      'You go in to get out of the rain. There’s a man in there in a good suit, sitting in front of a dryer with one shirt in it, and he’s crying.',
      'He’s doing it properly. He has snot on his tie.',
      'player: Who did it? I shall have their hands cut off!',
      'stranger: No, no. Sorry. It’s my wife. She used to… I don’t know what setting it is. Sorry.',
      'You look at the dryer. There are nine settings.',
      { choice: [
        { text: 'Sit down next to him and hold his hand.', do: { m: { stress: -4, heresy: -2 }, stats: { charisma: 4 } },
          then: ['He looks at your hand. Then he holds on to it as hard as he can, and your fingers go white.', 'The dryer stops, and he puts another coin in with his other hand, and the two of you watch it go around again. He does that four times. It’s got tiny blue checks.', 'It’s about the right size for a dog when it comes out. He bows to you, and he puts it in his briefcase.'] },
        { text: 'Pray for her at the top of your voice.', do: { m: { heresy: -3 }, stats: { charisma: 3 } },
          then: ['You ask the Second Goddess to look after her, and to send down the setting. He starts to laugh about halfway through, and then it turns back into the other thing.', '“Medium,” he says. “She’d have said medium.”', 'He turns the knob.'] },
        { text: 'Give him your mandarin.', do: { m: { stress: -2 } },
          then: ['He peels it in one piece, very carefully, without looking at it. He gives you half.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.stand', pool: 'outing:quiet', priority: 1, cooldown: 24, when: JAPAN,
    title: 'EMPTY SEATS', sub: 'Tokyo Racecourse on a Tuesday',
    beats: [
      'There’s no racing on a Tuesday, and the gate by the kitchens is open. You go up to the very top of the grandstand, where you can see the whole straight.',
      'It’s five hundred and twenty-five meters. From up here the winning post is as thick as a match.',
      { if: { all: [{ flag: 'oath' }, { notFlag: 'oathLost' }] }, then: ['You can see her come down it. You can see her go by all of them, one after the other. You know exactly what her face is going to look like, because you’ve been working on it.'], else: ['You think about whoever it’s going to be.'] },
      { choice: [
        { text: 'Preach to the empty seats.', do: { stats: { charisma: 8 }, m: { heresy: -2, energy: -4 } }, then: ['You stand on a bench and give it to a hundred thousand of them. It’s the best you’ve ever done! There’s a man down there with a hose, and he turns it off to listen.'] },
        { text: 'Go down and run it.', do: { stats: { speed: 8 }, m: { energy: -10 } }, then: ['You do it from the back, the way you like, with an entire field in front of you that isn’t there. You catch the last one at the post.', 'The man with the hose shouts at you to get off the damned grass.'] },
        { text: 'Have your lunch.', do: { m: { stress: -6 } }, then: ['It’s two rice balls and an egg. The wind’s nice up here. You fall asleep, and you wake up with a gull looking at your egg.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.shovel', pool: 'outing:quiet', priority: 1, cooldown: 18, weight: 24, when: { all: [JAPAN, WINTER] },
    title: 'SHOVEL', sub: 'The hill behind the station',
    beats: [
      'It’s snowed twelve centimeters, and Fuchū has fallen to pieces. There’s a bus sideways across the road. There are grown men holding on to fences.',
      'Halfway up the hill an old woman is digging out her front step with a dustpan.',
      { choice: [
        { text: 'Take the dustpan off her.', do: { m: { energy: -10, stress: -6, standing: 1 }, stats: { strength: 6 } }, then: ['You do her step, and her neighbor’s step, and the rest of the hill. By the time you’re at the top there are people at their windows with their thumbs up.', 'She gives you sweet red bean soup in a mug with a cartoon frog on it. You drink three.'] },
        { text: 'Show the grown men how to walk.', do: { m: { stress: -6 }, stats: { charisma: 4 } }, then: ['player: Like a duck! Bend your knees! You are not better than a duck!', 'There’s a line of six salarymen going down the hill behind you with their briefcases, bending their knees.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.heat', pool: 'outing:quiet', priority: 1, cooldown: 18, weight: 24, when: { all: [JAPAN, { month: [7, 8] }] },
    title: 'THIRTY-SIX DEGREES', sub: 'The Tama River',
    beats: [
      'It’s thirty-six degrees, and the air’s like soup. The cicadas are screaming. You didn’t know that air could be wet until you came here.',
      'You walk straight into the river in your tracksuit, and you lie down on your back.',
      'There are some boys on the bank with a dog. They watch you go past.',
      { choice: [
        { text: 'Float.', do: { m: { stress: -10, energy: 4 } }, then: ['You float as far as the railway bridge with your ears under. It’s cool and green, and you can’t hear anything but yourself. You walk back barefoot, and the road burns your feet.'] },
        { text: 'Baptize the dog.', do: { m: { stress: -8, heresy: -1 }, mood: 1 }, then: ['He’s called Pochi. He takes it very seriously. The boys want to be done as well, so you do all four of them, and one of their mothers comes down the bank, running.'] },
      ] },
    ],
  },
  {
    // The fallback: no cooldown, so the shared outings never play.
    id: 'khan.life.out.quiet', pool: 'outing:quiet', priority: 1, weight: 3, when: JAPAN, card: false,
    title: 'OUT', sub: 'Somewhere quiet',
    beats: [
      { random: [
        ['You walk as far as the rice fields at the edge of the city, and you stand on the path between two of them and sing the evening prayer to the frogs. They know most of it.'],
        ['There’s a playground behind the post office with one good swing. You swing until you feel sick.'],
        ['You follow the railway line west until the houses stop touching each other. You can see further here. You sit on a wall and look at as far as it goes.'],
        ['You lie down on the grass by the river and try to find a cloud that looks like Emee’s ger. They all do.'],
        ['You walk with Eejee along the canal. They like the bridges. They go under, and you go over, and you meet them on the other side.', { do: { bond: { eejee: 1 } } }],
      ] },
    ],
  },
];

const TOWN = [
  // ── the drum game: three scenes, and what she says to a boy of ten ──
  {
    id: 'khan.life.drum.1', pool: 'outing:town', priority: 2, once: true, when: { all: [JAPAN, { notFlag: 'life_drum' }] },
    title: 'TWO DRUMS AND A SCREEN', sub: 'The game center by Fuchū station',
    beats: [
      'There’s a game center by the station with four floors of noise in it. You only go in to tell them about their souls.',
      'Then you see it, up on the second floor. There are two drums side by side, as big as washtubs, in front of a screen.',
      'A song plays, and notes come rolling in from the right, and you hit the drum when they get to the circle. Red’s for the skin, and blue’s for the rim. That’s all it is!',
      'You’ve drummed at five in the morning since you were six years old. You didn’t know there was a machine for it.',
      { choice: [
        { text: 'Put in a hundred yen, on the hardest one.', check: { stat: 'speed', dc: 300 },
          pass: ['Your arms go, and you stop thinking. It’s only skin and rim and skin. When it’s over there are twenty people behind you, and the machine wants three letters for its top score.', 'You put in KHN.', { do: { m: { stress: -10 }, mood: 1, stats: { charisma: 3 } } }],
          fail: ['A song about a cartoon cat beats you in forty seconds. You put in another hundred yen. You put in eleven hundred.', 'By nine o’clock you have the cat. The machine wants three letters for its top score, and you put in KHN with your blister bleeding.', { do: { m: { stress: -8, money: -1100, energy: -4 }, mood: 1 } }] },
        { text: 'Ask the attendant which one’s the hymn.', do: { m: { stress: -6 }, stats: { charisma: 2 } },
          then: ['There isn’t one. He shows you the list. There’s a cat, a robot, a boy band and some Mozart. You play the Mozart, and you sing over it, and you get the top score anyway. You put in KHN.', 'You write to the company about the hymns. They send you a sticker.'] },
      ] },
      { do: drumStep(1) },
    ],
  },
  {
    id: 'khan.life.drum.2', pool: 'outing:town', priority: 2, once: true, when: { all: [JAPAN, { flag: 'life_drum', eq: 1 }, sinceDrum(4)] },
    title: 'AAA', sub: 'The game center by Fuchū station',
    beats: [
      'Your score’s gone! There’s one above it, by four thousand points. It says AAA.',
      'You wait. You have a melon soda and you wait two hours, and then a boy comes up the stairs. He’s about ten. He has a school bag on, and out of it he takes a cloth roll, and out of the roll he takes his own two sticks.',
      'player: You! Are you AAA?',
      'He nods. He doesn’t look at your face.',
      'player: I am KHN!',
      '“I know,” he says. “I put AAA because my name’s too long. My grandpa made the sticks.”',
      { check: { stat: 'speed', dc: 330, label: 'The hardest song' },
        pass: ['You both put in a hundred yen, and you play the cat, side by side. He’s good. He’s really good! You beat him by a nose.', 'He looks at the number. He doesn’t cry, but his chin goes.'],
        fail: ['You both put in a hundred yen, and you play the cat, side by side, and he beats you. He isn’t even sweating.', 'He looks at the number, and then he looks up at you to see if he’s in trouble.'] },
      'You know what he could be. You can always tell. All it would take is somebody he couldn’t stand.',
      { prompt: 'He’s waiting for you to say something.', choice: [
        { text: '“Your grandfather makes ugly sticks, and you will never be any good.”', eejee: 'darley', words: ['Go on.', 'He’ll be the best there is.', 'It’s kind, really.', 'Do it.'], do: { flags: { life_boy: 'cruel' }, m: { heresy: -3 } },
          then: ['You say it in a big voice, so that the people behind you can hear it too.', 'He goes red from the neck up. He rolls the sticks up in the cloth, and he gets the string wrong, and he has to do it again. Then he goes down the stairs very fast.', 'There! You did that in under ten seconds.'] },
        { text: '“Again! I will buy!”', do: { flags: { life_boy: 'kind' }, m: { money: -1500, stress: -8, heresy: 2 }, mood: 1 },
          then: ['You play until you’re both out of coins. He shows you how he does the rolls, with his wrists loose. You show him how to breathe.', 'His bus is at seven. He’s halfway down the stairs when he turns around.', '“What’s KHN?” he says.', 'You shout it down the stairwell for him, with all your titles.'] },
      ] },
      { do: drumStep(2) },
    ],
  },
  {
    id: 'khan.life.drum.3', pool: 'outing:town', priority: 2, once: true, when: { all: [JAPAN, { flag: 'life_drum', eq: 2 }, sinceDrum(8)] },
    title: 'EVERY SONG', sub: 'The game center by Fuchū station',
    beats: [
      { if: { flag: 'life_boy', eq: 'cruel' }, then: [
        'It’s AAA on the cat. It’s AAA on the robot, and the boy band, and the Mozart. You go through the entire list, and it’s AAA at the top of all of them.',
        'It worked!',
        'He’s there now, on the left-hand drum. It’s eleven in the morning on a Wednesday. He sees you in the screen, and he doesn’t turn around, and he doesn’t miss.',
        'He hasn’t got the cloth roll. He’s using the machine’s sticks, the plastic ones on the strings. There’s tape on three of his fingers, and one of them has bled through.',
        'You stand behind him and watch a whole song. He’s perfect. You’ve never seen anything so perfect.',
        { choice: [
          { text: '“Better!”', do: { m: { heresy: -2 } }, then: ['He puts in another hundred yen.'] },
          { text: 'Ask where his sticks are.', do: { m: { stress: 6 } }, then: ['He says he threw them away.', 'He says it to the screen. The next song starts, and he hits the first note right in the middle of it.'] },
        ] },
        'A woman comes up the stairs with her coat open and her hair coming down. She’s out of breath. She’s got his school bag.',
      ], else: [
        'KHN and AAA have been swapping places for months. You have the cat. He has the robot. The Mozart changes hands once a week.',
        'He’s there today, and he’s saved you the right-hand drum with his jacket.',
        '“You’re late,” he says. “I’ve had to play with my sister.”',
        'He’s grown. He’s brought you something, rolled up in a cloth. It’s a pair of sticks. The grain’s a bit crooked.',
        '“Grandpa made them for you,” he says. “He says you’ve got big hands for a girl.”',
        { choice: [
          { text: 'Play until they turn the lights off.', do: { m: { stress: -14, energy: -6 }, mood: 1 }, then: ['He beats you by two hundred points. You’ve never been so pleased to lose anything. You don’t tell the goddesses about it.'] },
          { text: 'Pray over the sticks.', do: { m: { heresy: -2, stress: -10 } }, then: ['You hold them up over the crane games and ask for a blessing on the hands that made them. He looks around to see who’s watching. Then he puts his palms together too.'] },
        ] },
      ] },
      { do: drumStep(3) },
    ],
  },
  {
    id: 'khan.life.out.drumming', pool: 'outing:town', priority: 1, cooldown: 9, when: { all: [JAPAN, { flag: 'life_drum' }] },
    title: 'THE GAME CENTER', sub: 'Fuchū station',
    beats: [
      { random: [
        ['You play the drums for two hours with a towel around your neck. A couple on a date stops to watch, and then they have a fight about whose turn it is to go.'],
        ['There’s a new song on the machine. It has a part in the middle that goes so fast the notes touch. You fail it nine times. On the tenth you scream so loud that they come and check on you.', { do: { m: { money: -900 }, stats: { willpower: 4 } } }],
        ['Somebody’s broken the left-hand drum. There’s a bit of paper on it that says SORRY. You play the right one, and you lay your hand on the left one before you go.'],
        ['The attendant has a new badge. He says that you’re why. The drum took in more last month than the crane games did.'],
      ] },
      { do: { m: { stress: -6, money: -500 } } },
    ],
  },
  // ── the rest of town ──
  {
    id: 'khan.life.out.shinokubo', pool: 'outing:town', priority: 2, once: true, when: { all: [JAPAN, after(2002, 3)] },
    title: 'TROUSERS', sub: 'A Mongolian place in Shin-Ōkubo',
    beats: [
      'You smell it from across the road. That’s mutton fat! You go through the door so fast that you take the curtain with you.',
      'It’s six tables and a hatch. The cook’s from Ulaanbaatar. You order in Mongolian, all in one breath, and he comes out from behind the hatch with his spoon in his hand.',
      'stranger: Say that again.',
      'You say it again.',
      'stranger: You talk like my grandmother! Who taught you to talk like that? That’s not even what we call trousers!',
      'player: MY grandmother!',
      'He calls the dishwasher out. They want you to say trousers. They want you to say “good afternoon” and “bucket.” He has to hold on to the wall.',
      { choice: [
        { text: 'Say all of it, as loud as you like.', do: { m: { stress: -12, energy: 8 }, mood: 1 },
          then: ['You haven’t talked this much in your own language since you left. Your mouth’s tired. He gives you a plate you didn’t order, and then another one.', 'He won’t take money for it. He says to come back on Thursday, because his wife’s going to be here on Thursday.'] },
        { text: 'Ask him if he’s heard from the north.', do: { m: { stress: 3, energy: 6 } },
          then: ['He stops laughing. There were three bad winters in a row, he says. His cousin had two hundred head before the first one, and he’s got nine now.', 'He lets you use the telephone in the back. You get the wool shop, and a boy runs to find her. You listen to them weighing wool for ten minutes. Then Emee says hello, and you can’t think of one thing to say.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.buuz', pool: 'outing:town', priority: 1, cooldown: 10, when: { all: [JAPAN, { seen: 'khan.life.out.shinokubo' }] },
    title: 'SHIN-ŌKUBO', sub: 'Six tables and a hatch',
    beats: [
      { random: [
        ['The cook’s in a temper, and he’s burned the onions. You tell him so. You go around behind the hatch and do it yourself, and you eat standing up, shoulder to shoulder with him, not speaking.'],
        ['There’s a table of truck drivers from Khövsgöl tonight. They sing, you sing, and the cook sings through the hatch. You’re all out by a different amount.'],
        ['The cook’s wife has made you a jar of clotted cream to take home. She holds your face and says that you’re too thin, and she has Emee’s exact voice for it.', { do: { m: { energy: 4 } } }],
        ['The cook has a tape of the Naadam wrestling from last summer. You watch it over and over on the little television, the final, with your buuz going cold. The fat one should have lost.'],
      ] },
      { do: { m: { energy: 6, stress: -6 } } },
    ],
  },
  {
    id: 'khan.life.out.hundred', pool: 'outing:town', priority: 1, once: true, when: JAPAN,
    title: 'EVERYTHING IN HERE', sub: 'The hundred-yen shop',
    beats: [
      'You ask how much the bucket is, and the girl says it’s a hundred yen. You ask how much the slippers are. You ask about the clock.',
      'It’s all a hundred yen! You’ve been in Japan for years, and nobody told you!',
      'You get a basket. You get three little cushions for the goddesses, a sieve, a frog for the bath, and some string.',
      'Then you get to the end of the aisle, and there they are, on a hook, between the shoelaces and the hair bands. They’re plastic rosaries. They’re pink, and they’ve got a hundred and eight beads, and one of the beads is a battery. It lights up.',
      { choice: [
        { text: 'Buy all of them, so that nobody else can.', do: { m: { money: -2600, heresy: -3 } },
          then: ['There are twenty-six of them. The girl at the register puts them through one at a time.', { if: CAMPUS, then: ['You bury them in the flower bed behind the dormitory, with a prayer. You can see it from your window at night. It blinks.'], else: ['You bury them in the yard behind the church, next to the radishes, with a prayer. You can see it when you take the ashes out at night. It blinks.'] }] },
        { text: 'Put one on.', do: { m: { money: -100, stress: -8, heresy: 2 }, mood: 1 },
          then: ['It’s very ugly. You wear it all the way home on the other wrist, with your sleeve pulled down. You stop under the railway bridge to have a proper look at it.', 'It plays a tune, too.'] },
        { text: 'Tell the girl at the register what she’s selling.', do: { stats: { charisma: 4 }, m: { heresy: -1 } },
          then: ['You tell her. She listens to it with her chin on the scanner. She’s been on since six.', '“They’re mostly for Halloween,” she says. She lets you turn the hook around, so that they’re facing the wall.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.sumo', pool: 'outing:town', priority: 2, once: true, when: { all: [JAPAN, between([2003, 0], [2003, 5])] },
    title: 'THE SHOP WINDOW', sub: 'An electrical shop in Fuchū',
    beats: [
      'There’s a crowd outside the electrical shop. All the televisions in the window have the sumo on, eleven of them, and in all of them a Mongolian is about to be made grand champion.',
      'It’s never happened before. You push through to the front. You have your hands on the glass.',
      'There’s an old man next to you in a windbreaker with his arms folded.',
      'stranger: Sixty years I’ve been watching this, and now it’s a Mongolian.',
      'player: Yes! Isn’t it wonderful?!',
      'He looks down at you, and at the del, and he works it out.',
      'stranger: He’s got no manners.',
      'player: None! None at all!',
      { choice: [
        { text: 'Offer to wrestle him for it.', do: { m: { stress: -10 }, stats: { strength: 5 }, mood: 1 },
          then: ['He’s seventy-two. He says that he did it at school. He hands his bag to a stranger.', 'You put him down on the sidewalk next to the washing machines, very gently, with your hand behind his head.', 'stranger: …Best of three.'] },
        { text: 'Sing the national anthem.', do: { m: { stress: -8 }, stats: { charisma: 5 } },
          then: ['You don’t know all of the words, so you do the first part twice. The old man takes his cap off, and then he looks at it as if he doesn’t know how it got into his hand.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.coat', pool: 'outing:town', priority: 1, once: true, when: { all: [JAPAN, { month: [10, 11, 12] }, { money: { gte: 15000 } }] },
    title: 'A COAT FOR EMEE', sub: 'A department store in Shinjuku',
    beats: [
      'The coat’s on a stand by itself with a light on it. It’s long, and dark blue, and it’s lined with something so soft that you put your face in it.',
      'Emee’s coat is older than you are. She’s got string holding the front of it shut.',
      'It’s ¥38,000. A shop assistant comes and stands near you in case you’re going to put your face in it again.',
      { choice: [
        { text: 'Buy it.', req: { money: { gte: 38000 } }, do: { m: { money: -38000, stress: -10, standing: 1 } },
          then: ['You take the bus to the post office with the box on your knees. It’s another ¥6,200 to send.', 'She writes back in a month. She says it’s too good to wear, so she’s hung it up where she can see it.'] },
        { text: 'Buy the scarf instead.', do: { m: { money: -6000, stress: -4 } },
          then: ['It’s red. You put a mandarin in each end and tie it up for the post.'] },
        { text: 'Tell the assistant it’s a sin to charge that.', do: { stats: { charisma: 4 }, m: { heresy: -1 } },
          then: ['You tell her about the people in the fifth hell who sold blankets. She goes to get somebody. He’s very tall, and he walks you to the escalator.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.karaoke', pool: 'outing:town', priority: 1, cooldown: 16, when: JAPAN,
    title: 'A PARTY OF ONE', sub: 'Karaoke',
    beats: [
      'player: One, please! For three hours!',
      'The boy at the desk looks behind you for the others. He gives you a room for eight.',
      'It has padded walls, and two tambourines. You can be as loud as you want in here. You’ve never been anywhere that you could be as loud as you want.',
      { random: [
        ['You do eleven sad songs about boats. The machine gives you a score at the end of each one, and your best is a twenty-three. It’s very hard on foreigners.', { do: { m: { stress: -8 } } }],
        ['You find a song that everyone in Japan seems to know, about a train in the snow, and you sing it nine times running. By the last one you have both of the tambourines going, and you’re crying your eyes out. It’s wonderful!', { do: { m: { stress: -10 } } }],
        ['You turn the music off and sing the evening prayer into the microphone. It comes back at you off the walls, enormous. When you’ve finished, there’s a knock. It’s the people in the next room. They want to know what song that was, so they can not pick it.', { do: { m: { heresy: -3, stress: -6 } } }],
      ] },
    ],
  },
  {
    id: 'khan.life.out.bigdrums', pool: 'outing:town', priority: 3, cooldown: 20, when: { all: [JAPAN, { month: 5 }] },
    title: 'THE BIGGEST DRUM IN JAPAN', sub: 'The Darkness Festival · Ōkunitama Shrine',
    beats: [
      'They put the lights out on the main street of Fuchū, and then they bring out the drums.',
      'They’re on carts, and it takes a hundred people to pull one. The skin’s two meters across. A man stands on top of the drum in white and leans out into the dark, and the ones below him swing at it with a bat.',
      'You feel it in your knees first, and then in your teeth. A baby near you stops crying.',
      'player: Oh, goddesses. Oh, that’s good. OH, THAT IS GOOD!',
      { choice: [
        { text: 'Ask for a go.', check: { stat: 'charisma', dc: 360 },
          pass: ['You talk to the man at the front of the rope for ten minutes. You show him your palm. He turns it over, and he runs his thumb along the callus, and he hands you the bat.', 'You hit it once. All the windows in the street hit you back.', { do: { m: { stress: -16, heresy: -3 }, mood: 1, stats: { strength: 6 } } }],
          fail: ['You talk to the man at the front of the rope for ten minutes. He says it’s for the parish. You tell him that it’s for everyone. He says it’s for the parish.', 'You walk along beside it instead, all night, close enough to touch the wood.', { do: { m: { stress: -10 } } }] },
        { text: 'Get on the rope and pull.', do: { m: { stress: -12, energy: -10 }, stats: { strength: 8 } },
          then: ['There’s a gap between two butchers. You get in and lean. They’re all shouting something, and you shout it too, and you never do find out what it means.', 'Your hands are raw by two in the morning. One of the butchers gives you his headband.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.tape', pool: 'outing:town', priority: 1, cooldown: 24, when: { all: [JAPAN, { flag: 'life_labels' }] },
    title: 'MORE TAPE', sub: 'A stationery shop in Fuchū',
    beats: [
      'You’ve run out of tape again. The woman in the stationery shop sees you coming, and she gets it down.',
      'They’ve got a new color. It’s green.',
      { random: [
        ['You buy both. By Sunday the shoe racks all say whose they are, and one says NOBODY’S, SHAME ON HER.'],
        ['She asks what you label. You tell her. She says that when her husband was ill she did that with the cupboards, so he’d know where the cups were. You buy an extra roll.'],
        ['You make one for the shop while you’re there. THE FINEST STATIONER IN THIS OR ANY WORLD. She puts it on the register.'],
      ] },
      { do: { m: { money: -900, stress: -5 } } },
    ],
  },
  {
    // The fallback: no cooldown, so the shared outings never play.
    id: 'khan.life.out.town', pool: 'outing:town', priority: 1, weight: 3, when: JAPAN, card: false,
    title: 'OUT', sub: 'In town',
    beats: [
      { random: [
        ['A man is handing out packets of tissues by the station. You take one, and you thank him, and he gives you another. You go home with thirty.'],
        ['You eat a crêpe with a sausage in it, and one with cheesecake in it, and you’re sick on the train platform. You’d do it again.'],
        ['You try on a pair of platform sandals. You’re as tall as other people for about four minutes.'],
        ['There’s a department store that sells melons for ¥12,000. You stand and look at one. Emee could live on that for two months!'],
        ['The butcher has your mutton in. He’s put a bow on it.', { do: { m: { money: -2500, energy: 5 } } }],
        ['You sit in the window of a hamburger place and watch the crossing. They all go at once, hundreds of them, and none of them touch. You bless them in batches.', { do: { m: { heresy: -1 } } }],
      ] },
    ],
  },
];

const NIGHT = [
  {
    // Betting on the girl she's pushing.
    id: 'khan.life.out.tote', pool: 'outing:night', priority: 2, cooldown: 14, when: { all: [JAPAN, { fn: (ctx) => !!target(ctx.game) }] },
    title: 'HER NAME ON THE BOARD', sub: 'The off-track betting hall',
    beats: [
      'It’s ten floors of televisions and men in windbreakers. You’ve come to preach in it.',
      'Then you see her name up on the board. She’s twelve to one on Sunday.',
      'Twelve to one! None of these men have seen her face at six in the morning. You have. You put it there.',
      { choice: [
        { text: 'Put ¥10,000 on her.', do: { m: { money: -10000, gambling: 7 }, flags: { tried_gambling: true } },
          then: [{ random: [
            ['She wins it. The man at the window counts ¥120,000 out onto the counter, and you don’t know where to put your hands. She ran like something was behind her.', { do: { m: { money: 120000, gambling: 8, heresy: 4 } } }],
            ['She comes in fourth. You tear the ticket in half. You’re angrier about it than you’ve ever been, and it isn’t about the goddesses, it’s about the ten thousand yen.', { do: { m: { stress: 8, heresy: 3 } } }],
            ['She comes in second by a neck. You look at the ticket for a long time. You go through what you said to her this week, and you find the place where you went easy.', { do: { m: { stress: 5, gambling: 3 } } }],
          ] }] },
        { text: 'Tell the men about her.', do: { stats: { charisma: 8 }, m: { heresy: -2 } },
          then: ['You stand on a chair and tell them who she is, and what she’s been through, and what she’s going to do to that field. You leave out who did it.', 'Her odds come down to nine while you’re still talking.'] },
        { text: 'Preach, the way you meant to.', do: { m: { heresy: -3, stress: 2 } },
          then: ['You start with the sixth hell, the one with the dice. A man puts a coin in your boot.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.three', pool: 'outing:night', priority: 1, cooldown: 18, when: JAPAN,
    title: 'THREE OF THEM', sub: 'An alley behind the station',
    beats: [
      'There are three of them, from another academy, and they’ve been drinking.',
      'stranger: Look at that! What’s that supposed to be, a bathrobe?',
      'player: It is a del! My grandmother made it!',
      'stranger: Is she blind?',
      { choice: [
        { text: 'Put her on the ground.', check: { stat: 'strength', dc: 370 },
          pass: ['She has a long coat on, and that’s a gift from the goddesses. You take hold of it and turn your hip, and she lands flat on her back in a puddle with all of the air gone out of her.', 'The other two help her up. You do the eagle for them until they’re around the corner.', { do: { stats: { strength: 7 }, m: { stress: -8, standing: -2 } } }],
          fail: ['You get one of them down. There are three of them.', 'You come around with your cheek in the gravel and a sleeve torn off. Two of your fingers don’t bend. You find the sleeve. You don’t know how you’re going to tell Emee.', { do: { injury: { name: 'Sprained hand', turns: 2 }, m: { stress: 10, standing: -2 } } }] },
        { text: 'Tell her what the goddesses do to people like her.', check: { stat: 'charisma', dc: 340 },
          pass: ['You walk right up to her until your nose is on her collarbone, and you tell her, very quietly, about the hooks. You tell her what they’re for.', 'She laughs, and it isn’t a good one. They go. One of them looks back.', { do: { stats: { charisma: 8 }, m: { heresy: -2 } } }],
          fail: ['You get as far as the hooks, and she pushes you over with one finger. They think that’s so funny that they have to sit down.', { do: { m: { stress: 6 }, stats: { charisma: 3 } } }] },
        { text: 'Keep walking.', do: { stats: { willpower: 5 }, m: { stress: 3 } }, then: ['You keep walking. You ask the Third Goddess to give them all piles.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.out.lastrain', pool: 'outing:night', priority: 1, cooldown: 16, when: JAPAN,
    title: 'THE LAST TRAIN', sub: 'Kabukichō',
    beats: [
      'You’ve been preaching outside the station since ten. You’ve converted a man who thought you were his daughter.',
      'There’s a woman smoking by the lockers in a gold dress and somebody else’s anorak. She’s been listening to you the entire time.',
      'stranger: You’re going to lose your voice, sweetie.',
      'player: Then I shall write it down!',
      'She laughs, and she takes a hand warmer out of her bra and gives it to you. It’s hot.',
      { choice: [
        { text: 'Sit with her until the first train.', do: { m: { stress: -8, energy: -6 }, stats: { charisma: 4 } }, then: ['She takes her shoes off. Her heels are bleeding. She’s got a boy at home who’s seven, and he’s frightened of the wind.', 'You tell her that wind’s only the sky going somewhere. She says she’ll try that one on him.'] },
        { text: 'Go into the bar across the road.', do: { m: { alcohol: 8, stress: -12, money: -3000, energy: -8 } }, then: ['They don’t ask how old you are. You put your rosary in your pocket, and you hold on to the hand warmer with your other hand until it goes cold.'] },
        { text: 'Walk home, all of it.', do: { stats: { stamina: 8 }, m: { energy: -12, heresy: -1 } }, then: ['It’s twenty-six kilometers to Fuchū. The sky goes gray over the expressway. You get in at five to five, and you pick up the drum.'] },
      ] },
    ],
  },
  {
    // The fallback: no cooldown, so the shared night outings never play.
    id: 'khan.life.out.night', pool: 'outing:night', priority: 1, weight: 4, when: JAPAN, card: false,
    title: 'OUT', sub: 'After dark',
    beats: [
      { random: [
        ['It’s all signs down here, pink ones and green ones, and they all buzz. A boy with bleached hair tries to get you into a club until he sees the rosary.'],
        ['A pachinko hall opens its doors as you go by, and the noise falls out onto the street. An old woman comes out after it with her purse open, looking into it.'],
        ['There’s a man asleep on the sidewalk with his shoes placed neatly next to his head. You put your hand on his forehead, and you turn the shoes so that they point home.'],
      ] },
      { prompt: 'It’s late.', choice: [
        { text: 'Bless the street and go home.', do: { m: { heresy: -2 }, stats: { charisma: 3 } }, then: ['You do it from the top of a phone box. A few people clap. One of them wants you to do his car.'] },
        { text: 'Have a drink.', do: { m: { alcohol: 7, stress: -12, money: -3000 } }, then: ['You have it standing up, by the door. The yellow stays outside on the sidewalk, and it doesn’t come in.'] },
        { text: 'Put a coin in one of the machines.', do: { m: { gambling: 5, money: -5000, stress: -4 }, flags: { tried_gambling: true } }, then: ['The balls go down through the pins, hundreds of them, and they click. You could watch it forever. It costs ¥5,000 to watch it for nine minutes.'] },
      ] },
    ],
  },
];

// ═════════════════════════ WORK, THE CLINIC, BAD STRETCHES ═════════════════════════
const WORK = [
  {
    id: 'khan.life.work.konbini', pool: 'work', priority: 1, cooldown: 10,
    title: 'UPSIDE DOWN', sub: 'A shift', when: JAPAN,
    beats: [
      { random: [
        ['You’ve faced all of the rice balls toward the goddesses. The manager wants to know why the tuna’s upside down.', 'player: So that they can read it!', 'He lets you keep the ones that are out of date.', { do: { m: { energy: 5 } } }],
        ['A drunk man wants to pay for a pudding with his wedding ring. You put it back on his finger for him, and you tell him what’s waiting for adulterers, and you pay for the pudding.', { do: { m: { money: -200, heresy: -1 } } }],
        ['You say “Welcome!” like you mean it, so loudly that a man drops his change. He comes back the next night with his wife, to show her.', { do: { stats: { charisma: 4 }, m: { renown: 10 } } }],
      ] },
    ],
  },
  {
    id: 'khan.life.work.fish', pool: 'work', priority: 1, cooldown: 10,
    title: 'ICE', sub: 'A shift', when: JAPAN,
    beats: [
      'The men at the fish market bet on whether you can lift the crate. You always can. They always bet.',
      { random: [
        ['The foreman gives you a tuna head as big as your chest. You carry it home on the train on your knees, and you get a row to yourself.', { do: { m: { energy: 8, stress: -3 } } }],
        ['Your hands go so numb that you don’t feel the knife. You see the ice go pink, and you think it’s the fish.', { do: { m: { energy: -4 }, stats: { strength: 5 } } }],
      ] },
    ],
  },
  {
    // The fallback: no cooldown.
    id: 'khan.life.work.any', pool: 'work', priority: 1, weight: 4, card: false,
    title: 'A SHIFT', when: JAPAN,
    beats: [
      { random: [
        ['An old man recognizes you from the racing paper. He says that you have a kind face. He leaves a tip that’s far too big, and he won’t take it back.', { do: { m: { money: 8000, renown: 15 } } }],
        ['You sing while you work. They ask you to stop, and then they ask you to do it further away.'],
        ['You drop a stack of bowls. You say the prayer for broken things, and the cook takes ¥3,000 off you for the bowls.', { do: { m: { money: -3000 } } }],
      ] },
    ],
  },
];
const CLINIC = [
  {
    id: 'khan.life.clinic.knee', pool: 'clinic', priority: 2, once: true, when: JAPAN,
    title: 'THE LEFT ONE', sub: 'Sports medicine',
    beats: [
      'The nurse presses her thumb in under your left kneecap, and you go up to the ceiling.',
      'nurse: How long has it been like that?',
      'player: Always!',
      'She holds the X-ray up to the light. She says it isn’t a running injury. She says she’s only ever seen a knee like that on a carpet layer.',
      'nurse: How much time do you spend kneeling, would you say?',
      { choice: [
        { text: 'Tell her.', do: { m: { stress: -2 }, stats: { intelligence: 3 } }, then: ['You add it up on your fingers, and you tell her. She writes it down, and she looks at what she’s written.', 'nurse: You could stop. That’s the treatment, you stop.', 'player: Is there another treatment?', 'She gives you a cushion with a hole in it.'] },
        { text: '“Not enough!”', do: { m: { heresy: -2 } }, then: ['nurse: Right.', 'She gives you a cushion with a hole in it. You give it to the church.'] },
      ] },
    ],
  },
  {
    id: 'khan.life.clinic.blood', pool: 'clinic', priority: 2, once: true, when: { all: [JAPAN, { any: [{ flag: 'vigilRun', gte: 2 }, { flag: 'blood', gte: 2 }, { meter: 'energy', lt: 40 }] }, after(2002, 12)] },
    title: 'IRON', sub: 'Sports medicine',
    beats: [
      'They take your blood, and then they come back and take it again, because they think that there’s been a mistake.',
      'nurse: This is very low. Do you eat meat?',
      'player: I love meat!',
      'nurse: When did you last have some?',
      'You can’t remember. You know when you last cooked some. You look at the Band-Aid on your arm.',
      'nurse: What are these?',
      'She has hold of your hand. She’s looking at the pads of your fingers, where the pin goes in.',
      { choice: [
        { text: '“They’re for the milk.”', do: { m: { stress: 3 } }, then: ['She doesn’t say anything for a bit. She gets out a box of iron tablets, and she writes the number of somebody you could talk to on the lid.', 'You take the tablets. You put the lid in the trash by the door, and you say thank you.'] },
        { text: 'Take your hand back.', do: { m: { heresy: -1 } }, then: ['nurse: One of these a day. With food. With FOOD.', 'You put half of them in the offering bowl. You’re not greedy.'] },
      ] },
      { do: { m: { energy: 8 } } },
    ],
  },
  {
    // The fallback: no cooldown.
    id: 'khan.life.clinic.any', pool: 'clinic', priority: 1, weight: 5, card: false, when: JAPAN,
    title: 'SPORTS MEDICINE',
    beats: [
      { random: [
        ['The physiotherapist cracks your back, and you scream a hymn. She’s got four people waiting outside. Two of them leave.'],
        ['They show you a stretch for your hip. You do it every night after the evening prayer, and before long it has words.', { do: { stats: { stamina: 4 } } }],
        ['They tell you to rest. You tell them that you’ll rest when you’re dead, and none of them laugh.'],
      ] },
    ],
  },
  {
    // The fallback on the steppe: no cooldown.
    id: 'khan.life.clinic.steppe', pool: 'clinic', priority: 1, weight: 5, card: false, when: STEPPE,
    title: 'THE HOSPITAL', sub: 'Mörön',
    beats: [
      { random: [
        ['The doctor bends your knee, and it clicks so loudly that she calls the nurse in to hear it. They do it four more times.'],
        ['There’s a line all down the corridor, and they all know Emee. By the time it’s your turn you’ve got two jars of jam, and you’ve heard about everybody’s kidneys.'],
        ['They tell you to rest. You tell them that you’ve got goats. They write that down, and they tell you to rest.'],
      ] },
    ],
  },
];
const STRETCH = [
  {
    id: 'khan.life.stretch.milk', pool: 'stretch:start', once: false, cooldown: 16, card: false,
    title: 'THE MILK’S TURNED',
    beats: ['You put fresh milk on the shelf last night, and this morning it has a skin on it, and it stinks. It’s the third time this week. You wash the bowl. You wash it again. You can’t think what you did.'],
  },
  {
    id: 'khan.life.stretch.statue', pool: 'stretch:start', once: true, card: false,
    title: 'A CHIP',
    beats: [
      'You reach up to dust the shelf, and your sleeve catches, and the Second Goddess goes over.',
      'There’s a chip out of her cheek the size of a grain of rice. You crawl around on the floor with your face on the boards for two hours, and you don’t find it.',
      'It’s only wood. You’ve been told that by a lot of people today.',
    ],
  },
  {
    id: 'khan.life.stretch.voice', pool: 'stretch:start', once: false, cooldown: 20, card: false,
    title: 'NO VOICE',
    beats: ['You open your mouth at five in the morning, and there isn’t anything in it. You’ve lost your voice. You drum without the words, and the goddesses wait for the rest of it.'],
  },
  {
    id: 'khan.life.stretch.gray', pool: 'stretch:start', once: false, cooldown: 14, card: false,
    title: 'A BAD FEW WEEKS',
    beats: [
      { random: [
        ['You eat, and it doesn’t taste of anything. You run, and your legs are somebody else’s. You ask the goddesses what they’re teaching you, and you write down what you’ve got so far, and it’s a blank page.'],
        ['Everyone’s talking too fast. You keep saying “What?” You wake up at three, and at four, and there’s no yellow anywhere in the room.'],
        [{ if: ROOM, then: ['Lüft asks if you’re okay. You tell her that you’ve never been better, and she keeps looking at you, so you tell her again, louder.'], else: ['You put your shoes on, and then you sit there on the edge of the bed with your shoes on until it’s lunchtime.'] }],
      ] },
    ],
  },
];
// Only offered while she's numb.
const TROUBLE_NIGHT = [
  {
    id: 'khan.life.night.walk', pool: 'evening:trouble', once: false, card: false, when: JAPAN,
    title: 'OUT',
    beats: [
      { random: [
        ['You walk straight through every red light between here and the river with your eyes on the sky. A taxi stops so close that you can feel the heat off it. The driver gets out, and he’s shaking a lot more than you are.', { do: { m: { stress: -8, energy: -8, standing: -1 } } }],
        ['You go up to the biggest woman outside the biggest bar and tell her that she’s going to hell. She’s heard it before. She buys you some chicken.', { do: { m: { stress: -6, energy: 2 } } }],
        ['You go up to the biggest woman outside the biggest bar and tell her that she’s going to hell. She hits you once, quite lazily, on the ear. It rings until Thursday.', { do: { m: { stress: -10, energy: -12, standing: -3 } } }],
      ] },
    ],
  },
];

// ═════════════════════════ WORDS ═════════════════════════
const CHATTER = {
  rosebud: [
    'Rosebud ties her shoes at the far end of the bench. She has a red ribbon for the left one and a white ribbon for the right, and she won’t say why.',
    'You ask Rosebud if she’s ever thought about how short life is. She moves her towel.',
    { when: { rivalry: 'rosebud', gte: 25 }, text: 'Rosebud has started leaving the room when you come into it. She does it quicker each time. It’s good for her acceleration.' },
  ],
  sunrise: [
    'Praetor has pulled the handle off the locker room door again. She’s standing there with it, and she’s gone bright red. You applaud.',
    'Praetor eats lunch with a plastic fork. You ask her what happened to the metal ones, and she asks you to please not tell the kitchen.',
    { when: { rivalry: 'sunrise', gte: 25 }, text: 'Praetor asks you to please stop following her. Then she goes red, and she tells you exactly where she’s going to put her foot. You’ve never heard it put so well. You ask her to write it down.' },
  ],
  manowar: [
    'Man O’ War wants to know if there’s a hell for people who wear socks with sandals. You tell her which one. She sends it to everybody she knows.',
    'Man O’ War has put glitter on one of your eyelids. She says to come back tomorrow for the other one.',
    { when: { all: [CAMPUS, { flag: 'trouble', gte: 30 }] }, text: 'Man O’ War lets you sit down at the middle table. Then she remembers that she has to be somewhere, and so do the other seven.' },
  ],
  konig: [
    { when: PROG, text: 'You sit down across from König in the cafeteria. She finishes chewing, she wipes her mouth, she squares up her knife and fork, and she leaves.' },
    'You tell König that you’ve prayed against her every night since January. She thanks you for letting her know.',
  ],
  trainer: [
    { when: { notFlag: 'expelled' }, text: 'Hisame-sama clicks the stopwatch and doesn’t tell you the number. You ask. She says, “You heard yourself.”' },
    { when: { flag: 'expelled' }, text: 'Hisame-sama clicks the stopwatch and tells you the number. She hands you your can of coffee. It’s too hot to hold, so you hold it in your sleeves.' },
    { when: CAMPUS, text: 'Hisame-sama eats her lunch standing up at the rail. You’ve started doing it, too. You’ve both got rice on your shoes.' },
    { when: { flag: 'pushes', gte: 6 }, text: 'Hisame-sama has two sheets on her clipboard, yours and hers. She turns hers over when you lean in.' },
  ],
};

// The prayer book, with the accounts in the margins.
const HER_RACE = { all: [{ flag: 'oath' }, { notFlag: 'oathLost' }, { notFlag: 'oathOut' }] };
const DIARY = [
  // ordinary days
  { id: 'kh.d.rice', cooldown: 24, when: JAPAN, text: ['Rice, ¥380. Incense, ¥250. Band-Aids for my heel, ¥90. Dear goddesses, I ran well today, and I thought about you for almost all of it.', 'Eggs, ¥210. I ate them all. I will not eat tomorrow, so that is fair.'] },
  { id: 'kh.d.knee', cooldown: 30, text: 'Dear Third Goddess! My knee hurts, and I am not complaining, I am only informing you.' },
  { id: 'kh.d.birds', cooldown: 40, when: JAPAN, text: 'There was a crow on the rail for nine laps. If that was one of you, hello!' },
  { id: 'kh.d.candle', cooldown: 34, when: { all: [JAPAN, { flag: 'churchFound' }] }, text: ['Candles, ¥300. The priestess says I light too many. How many is too many? She did not have an answer!', 'I swept the church twice. The old women say I have the arms for it.'] },
  { id: 'kh.d.sing', cooldown: 40, when: CAMPUS, text: 'I sang the entire evening prayer in the shower without a mistake. Three girls had come to listen, and they had all gone by the end, because they were so moved.' },
  { id: 'kh.d.luft', cooldown: 24, when: { all: [ROOM, { rstage: 'luft', lt: 3 }] }, text: ['Lüft said four sentences to me today. One of them did not have a swear word in it!', 'The heathen in the other bed talks in her sleep. It is German. I have written it down the way it sounds, in case it matters.', 'Lüft dropped a pencil, and I picked it up, and she said thanks. I will burn some incense for her ears.'] },
  { id: 'kh.d.zange', cooldown: 24, when: DORM_D, text: ['Zange asked if she was allowed to have the second egg. I said yes. She asked who she should thank. I have been thinking about it all day.', 'I bought Zange a melon bread, ¥120. She ate it so slowly that the bell went.'] },
  { id: 'kh.d.eejee', cooldown: 20, when: { bond: 'eejee', gte: 50 }, text: ['Eejee stayed with me all day. We went the long way home so that it would last.', 'I asked Eejee if I am doing it right. They were warm about it. I will take that as a yes!'] },
  { id: 'kh.d.eejeegone', cooldown: 16, priority: 2, when: { bond: 'eejee', lt: 25 }, tone: 'dark', text: 'Eejee did not come. I sat with the light off so that I would see them better. I said sorry for all the things that I could think of, in order.' },
  { id: 'kh.d.emee', cooldown: 30, when: JAPAN, text: ['¥2,000 for the telephone. Emee says it is cold, and she says it like she is bragging.', 'I dreamed in Japanese again. I am going to say everything twice tomorrow, once in each, so that I do not lose any.'] },
  { id: 'kh.d.snow', cooldown: 30, when: { all: [JAPAN, WINTER] }, text: 'Four degrees! In winter! These people do not know that they have been born.' },
  { id: 'kh.d.heat', cooldown: 30, when: { all: [JAPAN, { month: [7, 8] }] }, text: 'It is too hot to be holy. I lay on the bathroom floor and said my prayers to the drain.' },
  { id: 'kh.d.debt', cooldown: 24, when: { all: [{ money: { lt: 6000 } }, { notSeen: 'khan.post.owed' }] }, priority: 1, text: ['I have {money}, and I owe the umbrella girl ¥400. The goddesses will provide. I have asked them to do it before Thursday.', 'There were eleven yen in the lining of my coat. Thank you!!'] },
  { id: 'kh.d.rich', cooldown: 40, when: { money: { gte: 300000 } }, text: 'I have {money}. I do not like it. It makes me look at coats.' },
  { id: 'kh.d.drum', cooldown: 36, when: { all: [JAPAN, { flag: 'life_drum' }] }, text: 'Game center, ¥700. It counts as practice, and I will not be taking questions about it.' },
  // races
  { id: 'kh.d.win', priority: 2, cooldown: 5, when: { lastRace: { won: true, recent: 1 } }, tone: 'warm', text: ['I won the {race}! It was for you, all of it. Please do not think that I enjoyed it. I enjoyed it a little.', '{race}. First! I looked for Eejee in the stand, and the stand was on fire with them.'] },
  { id: 'kh.d.loss', priority: 1, cooldown: 6, when: { all: [JAPAN, { notFlag: 'expelled' }, { lastRace: { won: false, recent: 1 } }] }, text: '{race}. {place}. I was not there for myself. That is what I told Hisame-sama, and she wrote it down, and she underlined something.' },
  { id: 'kh.d.loss2', priority: 1, cooldown: 6, when: { lastRace: { won: false, recent: 1 } }, text: 'I came {place}. They clapped for the others. I clapped, too, louder than anyone.' },
  { id: 'kh.d.g1', priority: 4, cooldown: 20, when: { lastRace: { won: true, grade: 'G1', recent: 1 } }, tone: 'warm', text: 'A G1. They put a sash on me, and thousands of people said my name. I will fast until Sunday, to be safe.' },
  // the work
  { id: 'kh.d.push', cooldown: 14, priority: 1, when: { all: [JAPAN, HER_RACE, { flag: 'pushes', gte: 4 }] }, text: ['She did not look at me today. She looked at the ground where I was. Good! It is working!', 'She was two tenths faster. I wrote it on my hand so that I could look at it all day.', 'She called me a word that I had to look up. Dictionary, ¥0, I did it in the shop.'] },
  { id: 'kh.d.push2002', cooldown: 12, priority: 1, when: { all: [{ calYear: 2002 }, { flag: 'pushes', gte: 2 }] }, text: ['She hates me a bit more than she did on Monday. I can tell from her shoulders. Dear goddesses, she has such good shoulders.', 'I said it, and her face did the thing. I have been so happy all day. I gave my pudding away.'] },
  { id: 'kh.d.cruel', cooldown: 14, priority: 3, when: { all: [JAPAN, { flag: 'cruelties', gte: 1 }, { any: [{ flag: 'oath' }, { calYear: 2002 }] }] }, tone: 'dark', text: ['I said the worst one today. I do not want to write it down. You heard it.', 'She sat on the floor afterward. I stood outside for a while in case she needed anything. She did not know that I was there.', 'It was right. It was right. It was right. Soap, ¥110.'] },
  { id: 'kh.d.luftoath', cooldown: 16, priority: 3, when: { all: [oath('luft'), ROOM, { flag: 'pushes', gte: 6 }] }, tone: 'dark', text: ['I heard her come in, and I pretended to be asleep. I know how she breathes when she has been crying, because I have been learning her.', 'Lüft left the light on for me. I do not know why she did that. I had been so horrible.'] },
  { id: 'kh.d.worn', cooldown: 14, priority: 3, when: { all: [CAMPUS, HER_RACE, SHE_IS_WORN] }, tone: 'dark', text: ['She is so thin now. Thin is fast.', 'There was hair in the sink, and it was not mine. I washed it away for her.'] },
  { id: 'kh.d.broke', once: true, priority: 8, when: { flag: 'oathOut' }, tone: 'dark', text: 'She did not get up. They sent me out of the room. Dear First Goddess, dear Second, dear Third. I do not have anything to put after that.' },
  { id: 'kh.d.lost', once: true, priority: 9, when: { flag: 'oathLost' }, tone: 'dark', text: 'I have finished with her. That is one way to say it.' },
  { id: 'kh.d.oath', once: true, priority: 8, when: { flag: 'oath' }, text: 'I have sworn it! {cast:khan} swore it, with her whole name. Now there is only the work. Bread, ¥130.' },
  { id: 'kh.d.star', cooldown: 20, priority: 5, when: { all: [JAPAN, { any: [{ flag: 'beat_providence' }, { flag: 'beat_opera' }, { flag: 'beat_manowar' }, { flag: 'beat_venus' }, { flag: 'beat_konig' }] }] }, tone: 'warm', text: ['SHE BEAT ONE OF THE FIVE! I screamed so much that I tasted blood! She did not look for me in the crowd, and that is exactly as it should be.', 'I have cut her photograph out of the newspaper. It is behind the statues, where I cannot be asked about it.'] },
  { id: 'kh.d.rank', cooldown: 26, priority: 3, when: { all: [HER_RACE, { flag: 'oathRank', lte: 10 }] }, tone: 'warm', text: 'She is number {flag:oathRank} in the world. In the WORLD! Not long ago she could not look at me without laughing.' },
  { id: 'kh.d.rosewon', once: true, priority: 7, when: { flag: 'rosebudEnd', eq: 'won' }, tone: 'warm', text: 'Rosebud won. She did not thank me. She spat! It landed on my shoe, and I have not wiped it off.' },
  { id: 'kh.d.rosebroke', once: true, priority: 7, when: { flag: 'rosebudEnd', eq: 'broke' }, tone: 'dark', text: 'They have taken Rosebud’s name off her locker. You can still read it, because the paint is a different color underneath.' },
  { id: 'kh.d.sunwon', once: true, priority: 7, when: { flag: 'sunriseEnd', eq: 'won' }, tone: 'warm', text: 'Praetor did it. She said on television that she had nobody to thank. She said it right into the camera, and I knew that she meant me!' },
  { id: 'kh.d.sunbroke', once: true, priority: 7, when: { flag: 'sunriseEnd', eq: 'broke' }, tone: 'dark', text: 'Praetor does not even ask me to stop anymore. I went past her door on purpose, singing, and there was not a sound.' },
  // what it costs
  { id: 'kh.d.alone', cooldown: 20, priority: 2, when: { all: [CAMPUS, { flag: 'trouble', gte: 22 }] }, text: ['I had a table to myself again. It seats eight! I put my things on all of it.', 'Someone wrote a word on my door. She spelled it wrong. I corrected it.', 'I counted, and today I was spoken to by four people, and two of them were on the telephone.'] },
  { id: 'kh.d.trouble', cooldown: 18, priority: 4, when: { all: [JAPAN, { flag: 'trouble', gte: 50 }] }, tone: 'dark', text: 'They all look at me in the same way now. I used to be able to tell them apart.' },
  { id: 'kh.d.drank', once: true, priority: 8, when: { flag: 'tried_alcohol' }, tone: 'dark', text: 'I drank. I will not write how much. I have turned this page toward the wall.' },
  { id: 'kh.d.drink', cooldown: 14, priority: 4, when: { meter: 'alcohol', gte: 30 }, tone: 'dark', text: ['It is for sleeping. I do not dream when I do it, so it is not even very good for that.', 'I bought a bottle, and I wrote it down as candles. You know that it was not candles.'] },
  { id: 'kh.d.bet', once: true, priority: 6, when: { flag: 'tried_gambling' }, text: 'I bet on a race. I will tithe if it goes on winning. I will tithe if it stops, too, but less.' },
  { id: 'kh.d.vigil', cooldown: 10, priority: 3, when: { flag: 'vigilRun', gte: 1 }, text: ['I stayed up with you. I hope that you noticed. I know that you noticed.', 'I kept vigil. At four in the morning the floor was going up and down, very slowly, and I thought how nice it was to be breathed.'] },
  { id: 'kh.d.vigil3', cooldown: 12, priority: 5, when: { flag: 'vigilRun', gte: 3 }, tone: 'dark', text: 'I have forgotten how to spell my name. I looked it up at the front.' },
  { id: 'kh.d.heresy', cooldown: 12, priority: 5, when: { meter: 'heresy', gte: 60 }, tone: 'dark', text: ['There is something wrong with the prayers. I say them, and they do not go up. They just stay in the room.', 'I am sorry. I am sorry. I am sorry. Milk, ¥180.'] },
  { id: 'kh.d.refused', once: true, priority: 9, when: { flag: 'prophecyRefused' }, tone: 'dark', text: 'I said no to her. I said NO. To HER. My hands are still shaking, and it is Tuesday.' },
  { id: 'kh.d.named', once: true, priority: 7, when: { any: [{ flag: 'named_darley' }, { flag: 'named_godolphin' }, { flag: 'named_byerley' }] }, tone: 'warm', text: 'She told me her NAME. I have written it here, and I have crossed it out, because it is not for paper. I am going to say it to myself on the bus.' },
  { id: 'kh.d.together', once: true, priority: 9, when: { any: [{ rstage: 'luft', gte: 3 }, { rstage: 'zange', gte: 3 }] }, tone: 'warm', text: 'She said yes. SHE SAID YES! I have run eleven kilometers, and I am still not tired. Flowers, ¥1,200. A second lot of flowers, ¥1,200.' },
  { id: 'kh.d.lover', cooldown: 18, priority: 3, when: { any: [{ rstage: 'luft', gte: 3 }, { rstage: 'zange', gte: 3 }] }, tone: 'warm', text: ['I looked at her for a bit too long today, and she told me to stop, and I did not.', 'I have asked for nothing for myself all week. I did not need to.'] },
  { id: 'kh.d.expelled', once: true, priority: 10, when: { flag: 'expelled' }, text: 'Bus, ¥210. I have a bed behind a stove. The Program is finished with me, and I am not finished with anything.' },
  // 2005
  { id: 'kh.d.home', once: true, priority: 8, when: STEPPE, tone: 'warm', text: 'I am home. I put my hand on the door frame, and it was in the right place. Airplane, ¥74,000. Van, 30,000 tögrög and a mandarin.' },
  { id: 'kh.d.steppe', cooldown: 12, priority: 1, when: STEPPE, text: ['I saw nobody. I saw sixty goats, one dog, one grandmother and one truck, far away, going somewhere else.', 'It is so big here. I shouted for a while today, and it did not come back.'] },
  { id: 'kh.d.steppemail', cooldown: 24, priority: 1, when: { all: [STEPPE, HER_RACE, { flag: 'post_wrote' }] }, text: 'Stamps, 2,400 tögrög. I have written to her on both sides of the paper.' },
  { id: 'kh.d.churchhome', cooldown: 14, priority: 1, when: { all: [CHURCH, { phase: 'post' }] }, text: ['Rent, ¥0. I offered, and the priestess laughed until she had to sit down on the coal scuttle.', 'I can hear the statues at night. It is only the wood drying. I say goodnight to it anyway.'] },
  { id: 'kh.d.followhome', cooldown: 14, priority: 1, when: { all: [FOLLOW, HER_RACE, { not: { all: [oath('luft'), { rstage: 'luft', gte: 3 }] } }] }, text: 'Train to where she was racing, ¥8,300. Train back, ¥8,300. She saw me on the platform and got into the next carriage.' },
  { id: 'kh.d.followhome2', cooldown: 14, priority: 1, when: FOLLOW, text: 'The new girls call me Khan-senpai, and they do not come closer than a door.' },
  { id: 'kh.d.dec1', once: true, priority: 9, when: after(2005, 20), tone: 'flat', text: 'I have added it all up, the candles, the trains, the milk. It is a lot of money. I do not owe anyone anything now.' },
  { id: 'kh.d.dec2', once: true, priority: 9, when: after(2005, 21), tone: 'flat', text: 'There are only a few pages left in this book. I bought it for four years, so that is very good counting.' },
  { id: 'kh.d.dec3', once: true, priority: 9, when: after(2005, 22), tone: 'flat', text: 'Dear goddesses. I have been thinking about what to say to you, and it is just hello.' },
];

export default {
  events: [...DAYS, ...SLEEP, ...DRINK, ...PULL, ...QUIET, ...TOWN, ...NIGHT, ...WORK, ...CLINIC, ...STRETCH, ...TROUBLE_NIGHT],
  mornings: MORNINGS,
  eveningText: EVENING_TEXT,
  relocationText: RELOCATION_TEXT,
  refusals: REFUSALS,
  chatter: CHATTER,
  diary: DIARY,
  hooks: {
    // Any drink or bet, wherever it came from, uncovers the meter (path.hideVices).
    turnStart: (game) => {
      const { m, flags } = game.state;
      // She poured the first one away (khan.life.drink.first.machine): the evening counted it as a drink.
      if (flags.life_poured) { delete flags.life_poured; const k = kh(game); m.alcohol = Math.max(0, (m.alcohol ?? 0) - 8); k.vice = Math.max(0, (k.vice ?? 0) - 8); }
      if ((m.alcohol ?? 0) >= 1) flags.tried_alcohol = true;
      if ((m.gambling ?? 0) >= 1) flags.tried_gambling = true;
    },
  },
};
