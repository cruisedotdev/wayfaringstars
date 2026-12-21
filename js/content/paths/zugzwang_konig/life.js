// König's career, section G (docs/konig/BRIEF.md §5 G): her days. Mornings, the evening options'
// text at Tracen and at home, the fan, her first drink, cravings and bets, outings in Tokyo and in
// Bavaria, the ledger, the people who won't see her, and the words for Caviar's and Linder's lives.
//
// index.js takes `mornings`, `eveningText`, `relocationText` and `refusals` from the first part that
// has them: only this file should export them.
//
// The shared mornings and evening text (js/content/life.js) are Lüft's (Khan's drum in her room,
// the knocking radiator for her ears). König's list covers every priority the shared one uses, so
// none of those ever play here. The same goes for the outing pools in Bavaria: the shared outings
// are Japanese, so each pool has a Bavarian fallback at priority 1 once she's home.

const PROG = { phase: 'program' };
const POST = { phase: 'post' };
const TRACEN = { all: [PROG, { notFlag: 'funeralAway' }] };
// Room 216, with Caviar in the other bed.
const ROOM = { all: [TRACEN, { met: 'caviar' }, { here: 'caviar' }] };
// Her first drink, wherever it is.
const FIRST = { all: [{ notFlag: 'tried_alcohol' }, { meter: 'alcohol', lt: 1 }] };

// ───────────────────────── mornings ─────────────────────────
const ORDINARY = [
  { when: PROG, text: 'Half past four. Boots, left one first. Water at ninety-four degrees, four minutes in the press, and you’re out on the track before anyone else.' },
  { when: ROOM, text: 'You get up at half past four without the alarm. Caviar’s lamp is still on. You turn it down, not off, and go out.' },
  { when: { all: [PROG, { met: 'khan' }] }, text: 'Khan’s drum goes at five, two doors down. You’ve been up for half an hour.' },
  { when: POST, text: 'Two bells from the Institute at half past four. You’re already dressed.' },
  { when: POST, text: 'Breakfast in the long kitchen, standing up. The staff stop talking when you come in, and start again when you leave.' },
  'Gray sky over the track. You lace your boots and pull them tight.',
  'You make your coffee and drink it at the window, standing up.',
];

const MORNINGS = [
  {
    id: 'hungover', label: 'Hungover', priority: 50, when: { hangover: { gte: 1 } },
    mods: (game) => {
      const sev = Math.min(3, game.state.hangover || 1);
      return { energy: -8 * sev, fail: 0.06 * sev, train: 1 - 0.05 * sev, race: { stats: 1 - 0.025 * sev, noise: 1 + 0.15 * sev } };
    },
    text: [
      'You wake up with your boots still on and a horrible taste in your mouth.',
      'The light through the curtain hurts. You lie still and work out how much you drank, and you don’t like the number.',
      'You get up at half past four anyway, because you always do, and you’re sick in the sink.',
      { when: { all: [ROOM, { suspicion: 'caviar', gte: 1 }] }, text: 'There’s a glass of water on your desk. Caviar doesn’t say anything about it, and Caviar says something about everything.' },
      { when: POST, text: 'The two bells at half past four go straight through your head. You count them anyway.' },
    ],
  },
  {
    id: 'shaking', label: 'Shaking', priority: 45, when: { withdrawal: { gte: 1 } },
    mods: (game) => ({ fail: 0.05 + 0.02 * Math.min(3, game.state.vice?.dry || 1), train: 0.92, race: { stats: 0.98 } }),
    text: [
      'Your hands won’t hold still. You lace your boots three times before the knot holds.',
      'You sweat through the sheets and lie in them until the alarm.',
      'Your coffee spills on the way to your mouth. You drink it standing at the sink, with both hands.',
    ],
  },
  {
    id: 'grief', label: 'Grieving', priority: 40, when: { trait: 'grieving' }, chance: 0.6,
    mods: { energy: -6, train: 0.95 },
    text: [
      'You wake at half past four, and for a second you forget. Then you remember, and you lie there until five.',
      'You dream the fax machine is ringing. You wake up listening for it.',
      'Nothing is wrong with your legs. You check them twice anyway, and then you sit on the edge of the bed for twenty minutes.',
    ],
  },
  // The fan (PLAN §1, 96): Caviar turns it off in the night, less as she learns.
  {
    id: 'nofan', label: 'No fan', priority: 35, when: { all: [ROOM, { notFlag: 'cavFanLearned' }] },
    chance: (game) => { const b = game.bond('caviar').bond; return b < 30 ? 0.2 : b < 60 ? 0.1 : 0.03; },
    mods: { energy: -10, train: 0.95 },
    text: [
      'Caviar turned the fan off in the night. You woke up at two in the quiet and didn’t get back to sleep.',
      'The fan is off when you wake up. Caviar says sorry before you’ve even sat up. She was cold, she says. You slept about three hours.',
      { when: { month: [12, 1, 2] }, text: 'Caviar turned the fan off at midnight because it’s winter. You turned it back on at one. She turned it off again at two, and said sorry in the dark.' },
    ],
  },
  {
    id: 'badsleep', label: 'Slept badly', priority: 30, when: { meter: 'stress', gte: 60 },
    chance: (game) => (game.state.owned?.panels ? 0.35 : 0.65),
    mods: { energy: -10, train: 0.95 },
    text: [
      'You fall asleep at two. You’re up at half past four, because you always are.',
      'You run the whole of yesterday again in the dark, every split, until the window goes gray.',
      'You slept. About an hour.',
      { when: POST, text: 'The house is too quiet at night. You lie awake listening to the fan and the clock in the hall.' },
    ],
  },
  // Blocks the shared "Slept badly" (its lines are Lüft's) when the roll above misses.
  { id: 'ordinary', label: 'Ordinary', priority: 30, when: { meter: 'stress', gte: 60 }, mods: {}, text: ORDINARY },
  {
    id: 'rested', label: 'Rested', priority: 20,
    when: { any: [{ slept: 'early' }, { all: [{ meter: 'stress', lt: 35 }, { chance: 0.25 }] }] },
    mods: { energy: 8, train: 1.05 },
    text: [
      'You wake at half past four, before the alarm, and for once nothing hurts.',
      { when: PROG, text: 'Seven hours. You haven’t had seven hours since Bavaria.' },
      { when: ROOM, text: 'The fan ran all night. Caviar left it on. You slept seven hours straight.' },
      { when: POST, text: 'Your own bed, your own fan. Seven hours.' },
    ],
  },
  // Blocks the shared "Rested" when its chance misses.
  { id: 'ordinary', label: 'Ordinary', priority: 20, when: { meter: 'stress', lt: 35 }, mods: {}, text: ORDINARY },
  { id: 'ordinary', label: 'Ordinary', priority: 0, mods: {}, text: ORDINARY },
];

// ───────────────────────── the evening options ─────────────────────────
// At Tracen (Room 216, Dorm B).
const EVENING_TEXT = {
  sleep: [
    'Lights out at nine. The fan on two, your boots by the bed.',
    'You’re in bed by nine. Caviar reads with her lamp on, and you fall asleep to the fan.',
    'You turn the fan on and the light off, and you’re asleep before Caviar’s finished brushing her teeth.',
  ],
  call: [
    'The payphone in the lobby eats your coins. The house secretary says everyone is well and asks if you need anything. You say no.',
    'It’s lunchtime in Bavaria. You ask the house secretary about the weather and the committee, in that order, and hang up.',
    'You call the Institute and ask for the chess room. Nobody’s in it. You let it ring anyway.',
  ],
  drinkMachine: [
    'The machine behind Dorm B hums. You drink the can behind the bins, where the windows can’t see you.',
    'One can from the machine behind Dorm B. You drink it fast and put the empty in the bin at the station on the way back.',
  ],
  drinkBar: ['A bar by the station with six stools. Nobody in it knows who you are, or they’re polite about it.'],
  drinkRoom: ['Caviar is downstairs calling home. You drink at the window, fast, and rinse the glass before she’s back.'],
  trouble: ['You walk the streets around Fuchū until three in the morning with your hands in your pockets. Nothing happens. You come back cold.'],
};
// At home in Bavaria (index.js relocation).
const RELOCATION_TEXT = {
  sleep: [
    'Lights out at nine in your old room. The fan is the one you had at twelve, and it still rattles on three.',
    'The house goes quiet at nine. You’re in bed before the clock in the hall has finished striking.',
  ],
  call: [
    'You call Japan from the phone in the study. It’s the middle of the night there. You let it ring four times and hang up.',
    'You call Tracen from the study and ask for Dorm B. The dorm mother remembers you, and talks for six minutes about the weather in Fuchū.',
  ],
  drinkMachine: [
    'A bottle from the back of a rack in the cellar, one the house won’t miss. You drink it on the cellar steps in the dark.',
  ],
  drinkBar: ['The Gasthaus in the village. The landlord pours without asking, and the farmers at the other table talk about something else, loudly.'],
  drinkRoom: ['You drink in your room with the door locked and the fan on, so nobody in the corridor hears the bottle.'],
  trouble: ['You walk the lanes past the village until the sky goes gray, and come in through the kitchen before the staff are up.'],
};

// ───────────────────────── people who won't see her ─────────────────────────
const REFUSALS = {
  luft: [
    [{ if: PROG, then: ['You knock on 214. Khan opens the door a few inches.', 'khan: Not tonight, tall one. She says no.', 'The door shuts.'], else: ['Lüft’s door is locked. You knock twice. She doesn’t answer, and you know she’s in.'] }],
    ['Lüft sees it’s you, and shuts the door again without a word.'],
  ],
  caviar: [
    ['Caviar is on her bed with her back to the door. She says she’s tired. She says sorry. She doesn’t turn around.'],
    ['caviar: Can we not? Tonight? Sorry. I just. Can we not.'],
  ],
  manowar: [
    ['Man O’ War is at the middle table with eight girls around her. She sees you coming and starts a story, loudly, and there isn’t a seat.'],
    ['A mail from Man O’ War: “busy!!”'],
  ],
  khan: [['Khan is praying with her door open. She holds up one finger without turning around, and keeps it up until you leave.']],
  flight: [['Flight opens the workshop door, says “not now,” and shuts it.'], ['flight: I’m busy. I’m actually busy. Go away.']],
  flora: [['Flora is in the greenhouse with the door shut. She waves at you through the glass and shakes her head.']],
  // In person on a visit; otherwise it's the phone (venus_calls.js).
  venus: [
    [{ if: { here: 'venus' }, then: ['venus: König! I am sorry, not tonight. I cannot. Tomorrow, maybe? No?', 'She’s already closing the door.'],
      else: ['venus: König! I am sorry, not tonight. I cannot. Tomorrow, maybe? No?', 'She hangs up before you can say anything.'] }],
    [{ if: { here: 'venus' }, then: ['Venus’s hotel says she’s asleep. It’s seven in the evening.'],
      else: ['The stables office says she’s out on the training ground. They’ll tell her you called.'] }],
  ],
  linder: [['linder: Not tonight, Heiress. You have the track in the morning. Go to bed.']],
  zange: [['Zange stands in her doorway with her hands behind her back and looks at the floor.', 'zange: I am… not good today. Sorry. Sorry, König.']],
  _: [['{target} doesn’t want to see you tonight.']],
};

// ───────────────────────── events ─────────────────────────
const SLEEP = [
  {
    id: 'konig.life.sleep.fan', pool: 'sleep', once: false, cooldown: 10, card: false, when: ROOM,
    title: 'LIGHTS OUT', sub: 'Room 216',
    beats: [
      'Your fan dies at two in the morning. The motor clicks twice and stops.',
      'It’s very quiet. Caviar is asleep on the other side of the room with her lamp on, and you can hear the clock in the corridor.',
      { prompt: 'You can’t sleep without it.', choice: [
        { text: 'Fix it.', check: { stat: 'intelligence', dc: 600 },
          pass: ['You take the back off with a butter knife by the light of Caviar’s lamp. There’s a hair wound around the spindle. You pull it out, the fan comes back on, and you’re asleep before you’ve put the knife down.'],
          fail: ['You take the back off with a butter knife and can’t find anything wrong with it. You lie awake until half past four, and get up.', { do: { m: { energy: -10 } } }] },
        { text: 'Wake Caviar.', do: { bond: { caviar: 2 }, m: { energy: -2 } },
          then: ['caviar: Mm? W-What? Is it the drum?', 'player: The fan broke.', 'She gets up without a word and turns on the little radio on her desk, very low, between two stations, so it only plays static. She goes back to bed.', 'It sounds nothing like the fan. You sleep anyway.'] },
        { text: 'Lie there.', do: { m: { energy: -10 } },
          then: ['You lie there and count Caviar’s breathing. You get to four thousand and something, and the window goes gray.'] },
      ] },
    ],
  },
  {
    id: 'konig.life.sleep.winter', pool: 'sleep', once: true, card: false, when: { all: [ROOM, { month: [12, 1, 2] }] },
    title: 'LIGHTS OUT', sub: 'Room 216',
    beats: [
      'Caviar wants the fan off. It’s winter.',
      'caviar: It’s three degrees outside. Sorry. It’s just, it’s three degrees.',
      'player: It isn’t for the air. It’s for the noise.',
      'caviar: It’s blowing on my feet, though. The noise is blowing on my feet.',
      'player: Move your feet.',
      'caviar: Where to? It’s a really small room!',
      'You turn the fan to face the wall. It blows on the wall all night, and nobody’s feet are cold, and you sleep.',
      { do: { bond: { caviar: 1 } }, silent: true },
    ],
  },
  {
    id: 'konig.life.sleep.typhoon', pool: 'sleep', once: true, card: false, when: { all: [ROOM, { month: [8, 9, 10] }] },
    title: 'LIGHTS OUT', sub: 'A typhoon',
    beats: [
      'A typhoon comes in over Fuchū in the night, and at one in the morning the power goes.',
      'The fan stops. Caviar’s lamp goes out.',
      'caviar: König? König. Are you awake? Sorry. Are you?',
      'player: Yes.',
      'caviar: I can’t see anything. I can’t see my hands.',
      { prompt: 'It’s very dark.', choice: [
        { text: 'Talk until the power comes back.', do: { bond: { caviar: 3 }, m: { energy: -4 } },
          then: ['You tell her the 1972 world championship, game by game, from memory, in the dark. She falls asleep in the fourth game. The power comes back at three, and the fan starts, and you sleep too.'] },
        { text: 'Give her your flashlight.', do: { bond: { caviar: 2 }, m: { energy: -8 } },
          then: ['You keep a flashlight by your boots. You find it and put it in her hand.', 'caviar: Oh. Thank you. Sorry. Thank you.', 'She sleeps with it on, pointed at the ceiling. You don’t sleep at all.'] },
      ] },
    ],
  },
  {
    id: 'konig.life.sleep.tape', pool: 'sleep', once: false, cooldown: 12, card: false, when: ROOM,
    title: 'LIGHTS OUT', sub: 'Room 216',
    beats: [
      'You fall asleep to a wrestling tape with the sound down low. At midnight Caviar gets up and turns it off, and you wake up.',
      'caviar: Sorry! I thought you were asleep.',
      'player: I was.',
      'caviar: Then why do you need it on?',
      'player: So I stay asleep.',
      'She thinks about that for a while, standing in the dark in her socks. Then she turns it back on and gets into bed.',
    ],
  },
  {
    id: 'konig.life.sleep.home', pool: 'sleep', once: false, cooldown: 10, card: false, when: POST,
    title: 'LIGHTS OUT', sub: 'Home',
    beats: [
      { random: [
        ['The fan from when you were twelve still rattles on three. You fall asleep to it the way you did at twelve, on your side, facing the wall.', { do: { m: { energy: 4 } } }],
        ['The wind comes down off the hills at night here and pushes at the windows. You turn the fan up to cover it and sleep eight hours.', { do: { m: { energy: 6 } } }],
        ['The house creaks at night. You used to know every board. Now you lie awake listening for which ones have changed.', { do: { m: { energy: -4 } } }],
      ] },
    ],
  },
];

const DRINK = [
  // Her first drink is a scene, wherever it is.
  {
    id: 'konig.life.drink.first.machine', pool: 'drink:machine', once: true, priority: 5, when: FIRST,
    title: 'ONE DRINK',
    beats: [
      { if: PROG, then: [
        'The vending machine behind Dorm B sells beer. Nobody at Tracen talks about it, and everybody knows.',
        'You’ve walked past it every night since you got here. Tonight you put the coins in.',
        'The can is very cold. You read the whole label first, the way you read anything new. Five percent. 350 milliliters.',
        'It tastes bad. You drink all of it anyway, standing behind the bins where the dorm windows can’t see you.',
      ], else: [
        'The cellar under the house has wine going back to your great-grandmother. Nobody counts the bottles but House Schulz’s staff, and they count them once a year.',
        'You take one from the back of a rack and sit on the cellar steps in the dark.',
        'You’ve never had a drink in your life. It’s sour and warm, and you drink it out of the bottle.',
      ] },
      'Your shoulders come down. You hadn’t known they were up.',
    ],
  },
  {
    id: 'konig.life.drink.first.room', pool: 'drink:room', once: true, priority: 5, when: FIRST,
    title: 'ONE DRINK',
    beats: [
      { if: PROG, then: [
        'You bought a bottle at the konbini by Fuchū station with your hood up. The man at the till didn’t look at you twice.',
        'Caviar is downstairs calling home at nine. Twenty-two minutes. She’s never once been early.',
        'You pour the first glass at the window. It burns all the way down, and you cough, and you drink the second one slower.',
        'You rinse the glass and put the bottle at the back of your wardrobe, behind the trophy that faces the wall.',
      ], else: [
        'You brought a bottle up from the cellar under your coat. You lock the door and turn the fan up.',
        'You pour the first glass and look at it for a while. Then you drink it, and it burns, and you cough into your sleeve so the corridor won’t hear.',
      ] },
    ],
  },
  {
    id: 'konig.life.drink.first.bar', pool: 'drink:bar', once: true, priority: 5, when: FIRST,
    title: 'ONE DRINK',
    beats: [
      { if: PROG, then: [
        'There’s a bar by the station with six stools and no name over the door.',
        'You order what the man on the next stool is drinking, because you don’t know what else to say.',
        'He looks at your height and your hair, and then at the TV over the bar, where they’re showing your last race. He doesn’t say anything.',
        'It tastes bitter and wrong. You finish it.',
      ], else: [
        'The Gasthaus in the village has a table by the stove that nobody sits at, because it’s been the house’s table for fifty years.',
        'The landlord has known you since you were four. He brings you a beer without asking, and doesn’t say anything about it, and you know he’ll say something to somebody.',
        'You drink it anyway. All of it.',
      ] },
    ],
  },
  // Room 216 (the engine's default title says Room 214, which is Lüft and Khan's).
  {
    id: 'konig.life.drink.room', pool: 'drink:room', once: false, card: false, when: TRACEN,
    title: 'ROOM 216, LIGHTS OFF',
    beats: [
      { random: [
        ['Caviar is downstairs on the payphone, calling home. You drink at the window with the fan on, fast, and rinse the glass in the sink before she’s back.'],
        ['You drink in the dark with the window open, so the room won’t smell of it in the morning. The fan blows the curtain around.'],
        ['You pour it into your coffee mug in case anyone knocks, and drink it sitting on the end of your bed with your boots still on.'],
      ] },
    ],
  },
];

const CRAVE = [
  {
    id: 'konig.life.crave.alcohol', pool: 'craving:alcohol', priority: 1, once: false, cooldown: 2,
    title: 'THE PULL',
    beats: [
      { random: [
        ['You want a drink. It’s ten in the morning, and you want one anyway.'],
        ['Your hand goes to the back of the wardrobe before you’ve decided anything.'],
        ['You’re at the board, and you can’t see the position. All you can think about is the bottle.'],
      ] },
      { choice: [
        { text: 'One. Just tonight.', do: { m: { alcohol: 8, stress: -12, energy: -10, money: -2000 } } },
        { text: 'Count it down.', req: { stat: 'willpower', gte: 500 }, hide: true, do: { m: { alcohol: -5, stress: -3 }, stats: { willpower: 3 } },
          then: ['You count backwards from a hundred in German, then in Japanese. By forty it’s gone.'] },
        { text: 'Work a position until it passes.', check: { stat: 'willpower', dc: 300 },
          pass: ['You set up a study from the endgame book and work it until the pull goes. It takes most of the night.', { do: { m: { alcohol: -4 }, stats: { willpower: 5, intelligence: 2 } } }],
          fail: ['You hold on for an hour. Then you don’t.', { do: { m: { alcohol: 10, stress: -4, energy: -12 } } }] },
      ] },
    ],
  },
  {
    id: 'konig.life.crave.gambling', pool: 'craving:gambling', priority: 1, once: false, cooldown: 2,
    title: 'THE ODDS',
    beats: [
      { random: [
        ['You keep working out the odds on Sunday’s races in the margin of your notebook.'],
        [{ if: PROG, then: ['You walk past the betting hall twice on the way back from the station. The second time, you stop.'], else: ['You walk past the betting shop in the village twice. The second time, you stop.'] }],
      ] },
      { choice: [
        { text: 'One bet. A small one.', do: { m: { gambling: 6, money: -20000 } },
          then: [{ random: [
            ['It comes in at five to two. You had it right, and you knew you would.', { do: { m: { money: 50000, gambling: 6 } } }],
            ['It loses by a head.', { do: { m: { stress: 8 } } }],
          ] }] },
        { text: 'Work out the odds, and don’t bet.', check: { stat: 'willpower', dc: 280 },
          pass: ['You work out every race on the card and don’t bet on any of them. You’d have lost on four.', { do: { m: { gambling: -8 }, stats: { willpower: 5 } } }],
          fail: ['You work them out. Then you want to know if you were right, and there’s only one way to find out.', { do: { m: { stress: 6, gambling: 2 } } }] },
      ] },
    ],
  },
];

const BETS = [
  {
    id: 'konig.life.bet.won', pool: 'bet:won', priority: 1, once: false, cooldown: 4, card: false,
    title: 'PAYOUT',
    beats: [
      { random: [
        ['The ticket comes in. You check the number three times against the board. You were right about the pace.'],
        ['It pays. You had it worked out to the tenth of a second, and it came in exactly the way you said.'],
      ] },
      { do: { m: { gambling: 4 }, mood: 1 } },
    ],
  },
  {
    id: 'konig.life.bet.lost', pool: 'bet:lost', priority: 1, once: false, cooldown: 4, card: false,
    title: 'TORN TICKET',
    beats: [
      { random: [
        ['The ticket doesn’t come in. You work out where you went wrong. You went wrong on the ground. You’ll know next time.'],
        ['It loses. You fold the ticket in half, then in half again, and put it in your pocket with the others.'],
      ] },
      { do: { m: { stress: 4 } } },
    ],
  },
];

const OUTINGS = [
  // Tokyo
  {
    id: 'konig.life.out.books', pool: 'outing:quiet', cooldown: 6, when: TRACEN,
    title: 'JIMBŌCHŌ', sub: 'The bookshops',
    beats: [
      'You take the train to Jimbōchō, the street of secondhand bookshops in the middle of Tokyo. One of them has a whole floor of chess books.',
      'The old man at the desk knows you by now. He has put a book aside for you: a German endgame collection from 1931, with somebody’s pencil notes in the margins.',
      { choice: [
        { text: 'Buy it.', do: { m: { money: -4000 }, stats: { intelligence: 10 } }, then: ['You read the first forty studies on the train home and miss your stop.'] },
        { text: 'Read it standing in the shop.', do: { stats: { intelligence: 6 } }, then: ['You read until closing. He lets you.'] },
      ] },
    ],
  },
  {
    id: 'konig.life.out.beans', pool: 'outing:quiet', cooldown: 6, when: TRACEN,
    title: 'KICHIJŌJI', sub: 'A coffee roaster',
    beats: [
      'There’s a little roaster in Kichijōji that sells green coffee beans by the hundred grams, out of sacks on the floor.',
      'You buy three kinds and argue with the owner about how long to roast the Ethiopian. He says nine minutes. You say eleven.',
      'He roasts a handful both ways while you wait, and makes you taste them. He’s right. You buy a kilo of it to make up for it.',
      { do: { m: { money: -3000, stress: -3 } } },
    ],
  },
  {
    id: 'konig.life.out.wrestling', pool: 'outing:town', cooldown: 6, when: TRACEN,
    title: 'KŌRAKUEN HALL', sub: 'Saturday night',
    beats: [
      'There’s a wrestling show at Kōrakuen Hall, the little hall by Tokyo Dome. You buy a ticket at the door and sit in the back row, alone.',
      'Nobody looks at you twice. Everyone’s watching the ring.',
      { random: [
        ['A man in a red mask is thrown through the ropes into the front row, and the whole hall stands up, and so do you.'],
        ['The main event goes thirty minutes. You call the finish four moves out and get it right.'],
      ] },
      { if: { flag: 'mowWrestling' }, then: ['You buy Man O’ War a T-shirt at the stand on the way out. You tell yourself it’s because she’d be annoying about it if you didn’t.'] },
      { do: { m: { stress: -4 } } },
    ],
  },
  {
    id: 'konig.life.out.band', pool: 'outing:town', cooldown: 8, when: TRACEN,
    title: 'HIBIYA PARK', sub: 'The bandstand',
    beats: [
      'There’s a free concert at the bandstand in Hibiya Park on Sunday: a police brass band, forty players in white gloves.',
      'You stand at the back with your arms folded through the whole program. In the last march the timpani come in, and you unfold your arms.',
      { do: { m: { stress: -5 } } },
    ],
  },

  // Bavaria. One fallback per pool at priority 1, so the shared Japanese outings don't play here.
  {
    id: 'konig.life.out.home.quiet', pool: 'outing:quiet', priority: 1, once: false, when: POST,
    title: 'OUT', sub: 'Somewhere quiet',
    beats: [
      { random: [
        ['You walk down to the lake at Starnberg and along the shore until the path runs out. A man is fishing off the jetty. He doesn’t catch anything, and neither of you talks.'],
        ['The Institute chess room is empty on a weekday afternoon: forty boards on the second floor, all set up. You sit at board twenty, by the Z you carved in its corner when you were nine, and play both sides until it gets dark.', { do: { stats: { intelligence: 4 } } }],
        ['You run the lanes behind the estate, the long loop past the village and back, the one you ran every morning at fourteen. The steel soles are loud on the road.', { do: { stats: { stamina: 4 } } }],
      ] },
    ],
  },
  {
    id: 'konig.life.out.home.chapel', pool: 'outing:quiet', priority: 1, cooldown: 6, weight: 6, when: { all: [POST, { flag: 'motherDead' }] },
    title: 'THE CHAPEL', sub: 'Behind the Institute',
    beats: [
      'You go to the chapel behind the Institute. Mother is buried behind it.',
      'Somebody has cut the grass around the stone and left fresh flowers in the jar. It wasn’t you. You don’t know who it was.',
      'You stand there with your hands behind your back for about half an hour.',
      { do: { m: { stress: -6 } } },
    ],
  },
  {
    id: 'konig.life.out.home.town', pool: 'outing:town', priority: 1, once: false, when: POST,
    title: 'MUNICH', sub: 'Into town',
    beats: [
      { random: [
        ['You take the train into Munich and walk from the Hauptbahnhof to Marienplatz with your collar up. Somebody outside the town hall recognizes you, and asks for a photo, and you say no.'],
        ['There’s a record shop near the Viktualienmarkt that has a whole wall of brass band records. You buy two you already own, because these ones are first pressings.', { do: { m: { money: -6000 } } }],
        ['You sit in a café on Odeonsplatz and drink coffee that’s worse than yours, and watch the trams go by for an hour.'],
      ] },
      { if: { month: 12 }, then: ['The Christmas market is up on Marienplatz. You buy a bag of roasted almonds and eat them walking.'] },
    ],
  },
  {
    id: 'konig.life.out.home.gasthaus', pool: 'outing:night', priority: 1, once: false, when: POST,
    title: 'THE VILLAGE', sub: 'After dark',
    beats: [
      'You walk down to the village after dark.',
      { random: [
        ['Frau Pichler’s kiosk is closed, with the shutter down. The Gasthaus is open. The betting shop next to it is open too, and its window is lit up green.'],
        ['There’s a brass band practicing in the back room of the Gasthaus, eight old men and a tuba. You stand outside in the cold and listen to the whole rehearsal.', { do: { m: { stress: -3 } } }],
      ] },
      { prompt: 'Where now?', choice: [
        { text: 'The Gasthaus.', do: { m: { alcohol: 6, stress: -6, money: -2000 } }, then: ['The landlord pours you one without asking. You drink it at the bar, and the farmers at the corner table talk about something else, loudly.'] },
        { text: 'The betting shop.', do: { m: { gambling: 5, money: -10000 } },
          then: [{ random: [
            ['You put it on a race at Baden-Baden. It comes in second.', { do: { m: { stress: 4 } } }],
            ['You put it on a race in Cologne. It comes in. The man behind the glass counts it out twice.', { do: { m: { money: 25000, gambling: 4 } } }],
          ] }] },
        { text: 'Walk back up the hill.', do: { stats: { willpower: 3 } }, then: ['You walk back up the hill to the house. The lights in the kitchen are still on.'] },
      ] },
    ],
  },
];

const REST = [
  {
    id: 'konig.life.rest.stairs', pool: 'rest', cooldown: 8, card: false, when: { meter: 'stress', gte: 50 },
    title: 'A BAD NIGHT',
    beats: [
      'You dream about the stairs again. Not seeing it. You never saw it. You hear it, from the floor above, the way you heard it that night: the steps, then the sound, then nothing.',
      'Then you’re running down forty-one steps in your socks, and you wake up before you reach the bottom.',
      { do: { m: { energy: -12, stress: 5 } } },
    ],
  },
];

const LINDER = [
  {
    id: 'konig.life.linder.inv.tape', pool: 'invite:linder:tape', once: false, cooldown: 4, card: false,
    title: 'HIS OFFICE', sub: 'The tape',
    beats: [
      'Linder has the tape of the {race} cued up on the little TV in his office. He has a notebook open on his knee.',
      { if: { lastRace: { won: true } }, then: [
        'linder: You won. That is not why we are here. Watch the far turn.',
        'You watch the far turn. On the fourth time through you see it: your left heel, lazy, for six strides.',
        'linder: Six strides. At this level it is a length, sooner or later. Again.',
      ], else: [
        'linder: Do not look at the finish. Watch the start.',
        'You watch the start eleven times. He doesn’t say a word until you say it first.',
        'player: I was late out. A tenth.',
        'linder: Two tenths. Again.',
      ] },
      { do: { stats: { intelligence: 4 } } },
    ],
  },
  {
    id: 'konig.life.linder.inv.walk', pool: 'invite:linder:walk', once: false, cooldown: 6, card: false,
    title: 'THE OUTER TRACK', sub: 'Linder',
    beats: [
      'Linder asks if you would like to walk the outer track tonight. He says it is for your legs.',
      'You walk a lap in the dark. He doesn’t talk about training.',
      { random: [
        ['linder: My father wrote. Every second Sunday he writes, and every second Sunday it is about his knees. This time it was about his knees, and then, at the bottom, about you.', 'player: What about me?', 'linder: That you looked tired on television. I told him you were not. I lied to my father, Heiress. You should sleep more.'],
        ['linder: When you were eight you asked me what a trainer was for. I said, to make you faster. You said, then what are you for when I am fast?', 'player: I don’t remember that.', 'linder: I did not have an answer then either.'],
      ] },
      { do: { m: { stress: -6 } } },
    ],
  },
];

// ───────────────────────── words ─────────────────────────
const CAST_LIFE = {
  caviar: {
    mail: [
      { id: 'kcav.dinner', when: TRACEN, text: ['sorry! are you coming back for dinner? they have the fish you like', ':)'] },
      { id: 'kcav.mum', when: TRACEN, text: ['mum says hi', 'she says you should wear a jumper, it’s cold in Tokyo', 'sorry, she says that to everyone'] },
      { id: 'kcav.won', when: { lastRace: { won: true, recent: 2 } }, weight: 20, text: ['you won!! sorry, you know that. congratulations!!'] },
      { id: 'kcav.lost', when: { all: [TRACEN, { lastRace: { won: false, recent: 2 } }] }, weight: 20, text: ['I’m in the room if you want. Or not. I can go to the common room. :)'] },
      { id: 'kcav.fan', when: { all: [TRACEN, { bond: 'caviar', gte: 40 }] }, once: true, text: ['I turned your fan on before I went to bed so it’s already going when you get back :)', 'is that weird. sorry'] },
    ],
    lines: {
      see: {
        luft: ['{a} sat with {b} in the common room. Neither of them said much.'],
        manowar: ['{a} let {b} drag her to a purikura booth.'],
        flora: ['{a} helped {b} repot the basil.'],
        khan: ['{a} let {b} bless her shoes.'],
        _: ['{a} spent the afternoon with a girl from the first floor.'],
      },
      train: ['{a} ran 1,000s on the turf until it got dark.'],
      rest: ['{a} slept all afternoon with the lamp on.'],
      out: ['{a} went to the shops in Fuchū and came back with nothing.'],
    },
  },
  linder: {
    invites: [
      { kind: 'tape', when: { lastRace: { recent: 2 } }, text: 'Linder wants you in his office after dinner. He has the tape of the {race}.' },
      { kind: 'tape', when: { lastRace: { recent: 2 } }, text: 'A note in your shoe locker, in Linder’s handwriting: “See me after class to review your tapes.”' },
      { kind: 'walk', text: 'Linder asks if you would like to walk the outer track tonight. He says it is for your legs.' },
    ],
    goals: [
      { text: 'Two seconds off her 2,000.' },
      { text: 'Fix the left heel.' },
      { text: 'Write to his father.' },
      { text: 'Keep the house out of her training.' },
      { when: POST, text: 'Learn to run House Linder.' },
    ],
    lines: {
      see: {
        luft: ['{a} asked {b} if she was eating. She told him to mind his business.'],
        caviar: ['{a} gave {b} a split sheet she didn’t ask for. She thanked him for it anyway.'],
        zange: ['{a} watched {b} run from the far rail, and wrote nothing down.'],
        _: ['{a} spent the evening writing to his father.'],
      },
      train: ['{a} spent the afternoon at the rail with his brass stopwatch.'],
      rest: ['{a} took a day off and spent it reading race reports.'],
    },
  },
};

const GIFT_LINES = {
  linder: {
    love: ['{who} looks at it for a long time. “Thank you, Heiress,” he says, and puts it in his inside pocket.'],
    like: ['{who} says thank you, and means it, and doesn’t smile.'],
    neutral: ['{who} says thank you and puts it on his desk, squared up with the edge.'],
    dislike: ['{who} says “I see,” and puts it in a drawer.'],
    repeat: ['{who} says, “You gave me one of these. I still have it. It is in the drawer.”'],
  },
};

const CHATTER = {
  caviar: [
    'Caviar calls her mum at nine from the payphone downstairs. You time it without meaning to. It’s always about twenty-two minutes.',
    'Caviar asks if it’s rude to bring her own Vegemite to the cafeteria. You tell her it isn’t against the rules.',
    'You play Caviar at chess. She says sorry every time she takes one of your pieces.',
    'Caviar tells you about her mum’s garden in Victoria. You ask how big. She doesn’t know in meters, so she shows you with her arms.',
  ],
  linder: [
    'Linder reads you your morning splits off a card. He doesn’t round anything.',
    'Linder walks the straight with you and stops every hundred meters to look at the grass.',
    'On Mondays Linder asks about the house. You tell him the house is fine. He writes it down, and you can see he doesn’t believe it.',
    { when: { flag: 'motherDead' }, text: 'Linder brings you coffee from the machine in the hall. It’s bad coffee. He brings it every day anyway.' },
    { when: { met: 'luft' }, text: 'Linder mentions, to his notebook, that your sister’s split at the 400 came down a tenth this month.' },
  ],
};

const DIARY = [
  { id: 'k.win', when: { lastRace: { won: true, recent: 1 } }, priority: 1, cooldown: 4, tone: 'flat', text: ['{race}. First. The second half was slack.', '{race}. Won. Nothing to add.', '{race}. Won by less than I wanted.'] },
  { id: 'k.loss', when: { lastRace: { won: false, recent: 1 } }, priority: 2, cooldown: 4, tone: 'dark', text: ['{race}. {place}. Not acceptable.', '{race}. {place}. Watched the tape twice. Then a third time.'] },
  { id: 'k.fan', when: { morning: 'nofan' }, priority: 1, cooldown: 8, tone: 'flat', text: 'Caviar turned the fan off. Three hours.' },
  { id: 'k.coffee', priority: 0, cooldown: 40, tone: 'flat', text: ['Ethiopian. Eleven minutes was wrong. Nine.', 'Coffee: water at 94. Four minutes. Same as always.'] },
  { id: 'k.postal', priority: 0, cooldown: 30, tone: 'flat', text: ['Postcard from Grandmother. Her move: Nf3. She wants the Réti. She will not get the Réti.', 'Sent my move to Grandmother. Two words on the card under it. She will not like them.'] },
  { id: 'k.wrestling', when: PROG, priority: 0, cooldown: 40, tone: 'flat', text: 'Tape from Kōrakuen Hall. The champion lost. Watched the last six minutes four times.' },
  { id: 'k.caviar', when: ROOM, priority: 0, cooldown: 40, tone: 'flat', text: 'Caviar called home at nine. Twenty-two minutes. It is always twenty-two minutes.' },
  { id: 'k.pressure', when: { meter: 'pressure', gte: 50 }, priority: 2, cooldown: 16, tone: 'dark', text: 'Slept four hours. Ran well. Do not need more than four.' },
  { id: 'k.hollow', when: { all: [{ meter: 'worth', lt: 30 }, { lastRace: { won: true, recent: 1 } }] }, priority: 3, cooldown: 12, tone: 'dark', text: 'Won. Felt nothing about it. Noted.' },
  { id: 'k.drink', when: { flag: 'tried_alcohol' }, priority: 4, once: true, tone: 'dark', text: 'One drink. Not again.' },
  { id: 'k.drink2', when: { meter: 'alcohol', gte: 40 }, priority: 3, cooldown: 20, tone: 'dark', text: 'Three this week. Will stop on Monday.' },
  { id: 'k.bet', when: { flag: 'tried_gambling' }, priority: 4, once: true, tone: 'flat', text: 'Bet on a race I was not in. Lost. Worked out the odds afterwards. They were bad. Should have worked them out before.' },
  { id: 'k.mother', when: { flag: 'motherDead' }, priority: 5, once: true, tone: 'dark', text: 'Mother. 03:12. By fax.' },
  { id: 'k.grief', when: { trait: 'grieving' }, priority: 4, cooldown: 6, tone: 'dark', text: ['Did not write yesterday.', 'Ran. Ate. Slept. Nothing else to write.'] },
  { id: 'k.home', when: POST, priority: 2, once: true, tone: 'flat', text: 'Home. My room is the same. The fan still rattles on three.' },
  { id: 'k.war', when: { flag: 'warOn' }, priority: 6, once: true, tone: 'dark', text: 'War.' },
];

export default {
  events: [...SLEEP, ...DRINK, ...CRAVE, ...BETS, ...OUTINGS, ...REST, ...LINDER],
  mornings: MORNINGS,
  eveningText: EVENING_TEXT,
  relocationText: RELOCATION_TEXT,
  refusals: REFUSALS,
  castLife: CAST_LIFE,
  giftLines: GIFT_LINES,
  chatter: CHATTER,
  diary: DIARY,
};
