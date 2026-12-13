// Depth-pass content: interior. Lüft's inside: the diary, the inner voice, hollow wins, stress
// breakdowns, drinking scenes, withdrawal, quitting and relapse, and the compliments she can't take.
// See ./index.js for the module shape and docs/CONTENT_GUIDE.md for the format.
//
// Flags this module sets: innerBreakAt (absTurn of the last breakdown / sleepless night, a shared
// cooldown), breakdowns (count), hollowWins (count), complimentTaken (count), danshukai (went to a
// Danshukai meeting). It clears the engine's relapsePending (when Khan is below Together, or in
// Tokyo while Lüft is in Bavaria) and otherSideNew.

const hollowNow = { fn: (ctx) => ctx.game.state.flags.hollowWin === ctx.game.state.absTurn };
const notHollow = { fn: (ctx) => ctx.game.state.flags.hollowWin !== ctx.game.state.absTurn };
const HOLLOW_MARK = { do: { add: { hollowWins: 1 } }, silent: true };

// Breakdowns and sleepless nights share one cooldown so they never stack up turn after turn.
const quietFor = (n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags.innerBreakAt ?? -99) >= n });
const BREAK_MARK = { do: (ctx) => ({ flags: { innerBreakAt: ctx.game.state.absTurn }, add: { breakdowns: 1 } }), silent: true };
const AWAKE_MARK = { do: (ctx) => ({ flags: { innerBreakAt: ctx.game.state.absTurn } }), silent: true };
const BREAKING = { all: [{ stressTier: 'breaking' }, quietFor(3)] };
const STRAINED = { all: [{ stressTier: 'strained' }, quietFor(3)] };

const RELAPSE_DONE = { do: { flags: { relapsePending: false } }, silent: true };

// Where Khan is (index.js relocation decides whether she's `here` under the house hail).
// APART: Lüft is in Bavaria and Khan isn't (she didn't follow and it isn't winter, or she left).
// KHAN_NEAR: Khan is around, in the same country as Lüft.
// KHAN_ROOM: Khan still sleeps in Room 214: the Program, or Tracen alumnae (not moved to Dormitory D
// after "Then go." in story.js).
// KHAN_HOME: they share a roof: Room 214, or the Fuchu flat or the Institute if she followed the hailing.
const APART = { all: [{ phase: 'post' }, { hail: 'house' }, { not: { here: 'khan' } }] };
const KHAN_NEAR = { all: [{ met: 'khan' }, { here: 'khan' }] };
const KHAN_ROOM = { all: [{ met: 'khan' }, { any: [{ phase: 'program' }, { hail: 'tracen' }] }, { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } }] };
const KHAN_HOME = { any: [KHAN_ROOM, { all: [{ met: 'khan' }, { phase: 'post' }, { flag: 'khanFollowed', in: ['free', 'house'] }, { notFlag: 'khanLeft' }, { here: 'khan' }] }] };
const NOT_HOME = { not: { hail: 'house' } }; // still in Japan
// DORM: she lives in Dormitory B (the Program, or hailed back to Tracen): the machine out the back,
// the knocking radiator, the stain on the ceiling of Room 214, the communal showers.
const DORM = { any: [{ phase: 'program' }, { hail: 'tracen' }] };
const LOUD = { trait: 'hyperacusis' };
// KHAN_HOME for diary text functions (a follower who hasn't left is always here: index.js relocation).
const khanHome = (s) => !!s.bonds?.khan?.met && (
  ((s.time.phase === 'program' || s.career?.hail === 'tracen') && !(s.flags.khanDeclined && !s.flags.khanMovedBack))
  || (s.time.phase === 'post' && ['free', 'house'].includes(s.flags.khanFollowed) && !s.flags.khanLeft));
// DORM for diary text functions.
const inDorm = (s) => s.time.phase === 'program' || s.career?.hail === 'tracen';
const inHouse = (s) => s.time.phase === 'post' && s.career?.hail === 'house';

// ═════════════════════════ EVENTS ═════════════════════════

const HOLLOW = [
  {
    id: 'luft.inner.hollow.stand', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: hollowNow,
    title: 'THE STAND',
    beats: [
      'The stand is on its feet. You can hear every one of them. You always can.',
      'You wait for it to reach you.',
      '--',
      'It doesn’t. You stand in the winner’s circle with the whole stand chanting your name and feel about what you’d feel at a bus stop.',
      { choice: [
        { text: 'Raise a hand to them anyway.', do: { stats: { charisma: 3 } },
          then: ['They roar louder. You put your hand down.'] },
        { text: 'Look at the board until it says your name.', do: { m: { worth: 1 } },
          then: ['It says your name. It keeps saying it. You read it until the photographer gives up on you.'] },
      ] },
      HOLLOW_MARK,
    ],
  },
  {
    id: 'luft.inner.hollow.luck', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: hollowNow,
    title: 'LUCK',
    beats: [
      'You pull up past the post, and the first thing in your head isn’t yours.',
      'voice: Luck.',
      'voice: The favourite missed the break. Two of them clipped heels on the turn. You happened to be behind them.',
      'You go back through the race looking for a part you did yourself. You find a few. They don’t feel like evidence.',
      { choice: [
        { text: 'Agree with it. It’s easier.', do: { m: { worth: -1, stress: -2 } },
          then: ['It goes quiet, satisfied.'] },
        { text: 'Say your splits out loud, every one.', check: { stat: 'intelligence', dc: 300 },
          pass: ['Twelve-four, eleven-nine, eleven-six, eleven-eight. Those were your legs. The voice has nothing to say to arithmetic.', { do: { m: { worth: 2 } } }],
          fail: ['You lose count at the third furlong. The voice doesn’t.', { do: { m: { stress: 3 } } }] },
      ] },
      HOLLOW_MARK,
    ],
  },
  {
    id: 'luft.inner.hollow.photo', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: { all: [hollowNow, NOT_HOME] },
    title: 'SMILE',
    beats: [
      'reporter: Lüft-san! A smile, please! Just one!',
      'You do something with your face.',
      { if: LOUD, then: ['!! CLACK CLACK CLACK. GET THAT THING OUT OF MY FACE.'] },
      'reporter: Maybe… a bigger one?',
      'You try. Whatever comes out, he lowers the camera and thanks you very politely, the way people thank you at a funeral.',
      'The next morning the paper runs a picture of the girl who came second. She’s crying, and she looks happier than you do.',
      { do: { m: { stress: 2 }, add: { hollowWins: 1 } } },
    ],
  },
  {
    id: 'luft.inner.hollow.khan', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: { all: [hollowNow, KHAN_NEAR, { notFlag: 'khanLeft' }] },
    title: 'THE RAIL',
    beats: [
      'khan: (vaulting the rail) EUREKA! You magnificent little wretch! Did you HEAR them?',
      'You heard them. You hear everything.',
      'She hugs you, shouting into your shoulder, and you stand there inside it like a coat on a hook.',
      { if: { any: [{ bond: 'khan', gte: 40 }, { rstage: 'khan', gte: 2 }] }, then: [
        'khan: (stepping back, at a normal volume) …You’re not in there, are you.',
        'She doesn’t wait for an answer. She keeps a hand on your arm all the way back to the weighing room.',
        { do: { bond: { khan: 3 } } },
      ], else: [
        'khan: Say something! Gloat! Insult my mother!',
        'player: I won.',
        'khan: You said that like a weather report.',
        { do: { rivalry: { khan: 2 } } },
      ] },
      HOLLOW_MARK,
    ],
  },
  {
    id: 'luft.inner.hollow.drawer', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: hollowNow,
    title: 'THE ROSETTE',
    beats: [
      'That night you put the winner’s rosette on your desk. After a while you turn it to face the wall.',
      'Then you put it in the drawer.',
      { if: { all: [{ bond: 'khan', gte: 30 }, KHAN_HOME, { notFlag: 'khanLeft' }] }, then: [
        'In the morning it’s back on the desk, facing the room, with a mandarin beside it.',
        'You don’t look at it much. You don’t put it away again either.',
        { do: { m: { worth: 1 } } },
      ], else: [
        'It stays in the drawer.',
        { do: { m: { stress: 2 } } },
      ] },
      HOLLOW_MARK,
    ],
  },
];

const BREAKDOWNS = [
  {
    id: 'luft.inner.break.shower', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: { all: [BREAKING, { any: [DORM, { hail: 'house' }] }] },
    title: 'THE SHOWER', sub: 'Eleven at night',
    beats: [
      'You go to the showers at eleven because they’re empty at eleven.',
      { if: LOUD, then: ['!! FUCK! TURN IT DOWN! TURN IT DOWN!', 'The water hits the tiles like gravel on a tin roof.'] },
      'You turn it down. You turn it off. Then you sit down on the floor of the stall with your knees up, wet and cold, and find you can’t get up again.',
      '--',
      'At midnight someone tries the door and goes away.',
      'At one your legs decide to stand, and you let them.',
      { do: { m: { stress: -8, energy: -10, worth: -1 } } },
      BREAK_MARK,
    ],
  },
  {
    id: 'luft.inner.break.floor', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: BREAKING,
    title: 'TILE', sub: 'Three in the morning',
    beats: [
      'You come to on the bathroom floor with your cheek against the tile. You don’t remember lying down.',
      'The tile is cold, and it’s the only thing in the building that isn’t humming.',
      'You count the grout lines. When you get to forty-one you stop counting, fast.',
      { choice: [
        { text: 'Get up and go back to bed.', do: { m: { stress: -4, energy: 4 } },
          then: ['You get up one joint at a time, like an old woman. You don’t sleep, but the bed is warm.'] },
        { text: 'Stay down until it’s light.', do: { m: { stress: -8, energy: -8 } },
          then: ['The window goes grey, then white. Somewhere in the building a toilet flushes, and you feel it along your spine. Then you get up.'] },
      ] },
      BREAK_MARK,
    ],
  },
  {
    id: 'luft.inner.break.class', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: { all: [BREAKING, { phase: 'program' }] },
    title: 'ABSENT', sub: 'Second period',
    beats: [
      'You get as far as the classroom door.',
      'Behind it are thirty voices and the clock over the blackboard, which is louder than all of them. Your hand is on the handle, and it stays there.',
      '--',
      'You spend second period on a bench behind the gym, watching a crow take a bento box apart with tremendous care.',
      { do: { m: { stress: -6, standing: -1 }, log: 'Skipped class.' } },
      BREAK_MARK,
    ],
  },
  {
    id: 'luft.inner.break.pillow', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: BREAKING,
    title: 'INTO THE PILLOW',
    beats: [
      { if: KHAN_HOME, then: ['The room is empty for once.'] },
      'You press your face into the pillow and scream until there’s nothing left in your chest.',
      { if: { trait: 'hyperacusis' }, then: ['It comes out as almost nothing, feathers and cotton. You can hear the moth on the window better than you can hear yourself.'],
        else: ['You can’t hear it at all. You feel it in your throat instead.'] },
      'You do it again.',
      'Afterwards your throat is raw and your head is quieter than it’s been all week.',
      { do: { m: { stress: -10, energy: -6 } } },
      BREAK_MARK,
    ],
  },
  {
    id: 'luft.inner.break.khan', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: { all: [BREAKING, KHAN_ROOM] },
    title: 'FOUND', sub: 'Room 214',
    beats: [
      'Khan comes in from the bath singing and stops in the doorway.',
      'You’re on the floor between the beds with your hands over your ears. You don’t know how long you’ve been there.',
      { if: LOUD, then: ['!! SHUT UP. SHUT UP, SHUT UP, SHUT UP.', 'You mean the radiator. It doesn’t.'] },
      'khan: Oh.',
      'She doesn’t shout. She closes the door so slowly the latch doesn’t click, and sits down on the floor facing you, not touching.',
      { if: { bond: 'khan', gte: 40 }, then: [
        'khan: I’m going to hum. Very low. Tell me if it hurts.',
        'She hums the dawn prayer so quietly it’s mostly breath. The radiator gets further away.',
        { do: { bond: { khan: 4 }, m: { stress: -12 } } },
      ], else: [
        'khan: I don’t know what to do with you, you impossible creature. So I’m going to sit here.',
        'She sits there until you take your hands off your ears. It takes nearly two hours. She doesn’t say a word the whole time.',
        { do: { bond: { khan: 3 }, m: { stress: -8 } } },
      ] },
      BREAK_MARK,
    ],
  },
];

const AWAKE = [
  {
    id: 'luft.inner.awake.pipes', trigger: 'turn', once: false, cooldown: 10, chance: 0.3, priority: 15,
    when: { all: [STRAINED, { notTrait: 'silence' }] },
    title: 'YOU LIE AWAKE', sub: '02:40',
    beats: [
      'You lie awake.',
      { if: KHAN_HOME, then: ['The radiator and the pipes in the wall, a moped on the road below, Khan breathing, your own pulse in the pillow.'],
        else: ['The pipes in the wall, a moped on the road below, a fridge somewhere downstairs, your own pulse in the pillow.'] },
      'You try naming them so you can put them away. They keep coming back out.',
      { choice: [
        { text: 'Get up and walk the corridor.', do: { m: { energy: -4, stress: -3 } },
          then: ['The corridor is green from the exit sign. You walk it end to end until the floor stops tilting.'] },
        { text: 'Lie still and wait.', do: { m: { energy: -8 } },
          then: ['The window goes grey at five. You slept, maybe, for twenty minutes, somewhere around four.'] },
        { text: 'Think about the machine behind Dormitory B.', if: { all: [{ meter: 'alcohol', gte: 40 }, DORM] }, do: { m: { stress: 2 } },
          then: ['You think about it until thinking about it is almost as good. It isn’t.'] },
        { text: 'Think about the bottle in your boot.', if: { all: [{ meter: 'alcohol', gte: 40 }, { not: DORM }] }, do: { m: { stress: 2 } },
          then: ['You think about it until thinking about it is almost as good. It isn’t.'] },
      ] },
      AWAKE_MARK,
    ],
  },
  {
    id: 'luft.inner.awake.stain', trigger: 'turn', once: false, cooldown: 10, chance: 0.3, priority: 15,
    when: { all: [STRAINED, DORM] },
    title: 'THE CEILING', sub: 'Three in the morning',
    beats: [
      'There’s a water stain on the ceiling over your bed. If you squint, it’s Bavaria. You’ve been squinting since one.',
      'Training is at six. You work out how much sleep that leaves, then work it out again, and each time it’s less.',
      'voice: Half past four, at home. You’ve gone soft.',
      { do: { m: { energy: -8, stress: 2 } } },
      AWAKE_MARK,
    ],
  },
  {
    id: 'luft.inner.awake.list', trigger: 'turn', once: false, cooldown: 10, chance: 0.3, priority: 15,
    when: STRAINED,
    title: 'THE LIST',
    beats: [
      'You can’t sleep, so you make a list in the dark of everything you have to do this week.',
      'It gets longer every time you go through it. By three it has things on it like “be someone else”.',
      { if: { all: [{ bond: 'khan', gte: 30 }, KHAN_HOME, { notFlag: 'khanLeft' }] }, then: [
        'khan: (from the other bed, half asleep) Stop thinking so loudly.',
        'player: You can’t hear me thinking.',
        'khan: The goddesses can. They’re complaining. Go to sleep.',
        'You do, eventually.',
        { do: { m: { stress: -2 }, bond: { khan: 1 } } },
      ], else: [
        { do: { m: { energy: -6 } } },
      ] },
      AWAKE_MARK,
    ],
  },
];

// The engine pours the drink (alcohol, stress, money) and rolls who notices, after the scene.
// Conditions here see her state before this drink.
const DRINKS = [
  {
    id: 'luft.inner.drink.machine.hum', pool: 'drink:machine', cooldown: 4, card: false,
    when: { all: [{ meter: 'alcohol', lt: 60 }, DORM] },
    title: 'BEHIND DORMITORY B',
    beats: [
      'The machine hums the same note as the fridge in your grandmother’s kitchen.',
      'The first mouthful is cold enough to hurt your teeth. By the second, the hum has moved somewhere behind you.',
      'You sit on the step with your back against the warm side of the machine, and for twenty minutes nothing is too loud.',
      'You buy another can for the walk back, so it’ll keep working.',
    ],
  },
  {
    id: 'luft.inner.drink.machine.shaking', pool: 'drink:machine', cooldown: 4, card: false,
    when: { all: [{ withdrawal: { gte: 1 } }, DORM] },
    title: 'BEHIND DORMITORY B',
    beats: [
      'Your hands are shaking so badly you drop the first coin. It rolls under the machine, and you get down on your knees on the wet concrete for it.',
      'The can drops. You can’t get the tab open.',
      '--',
      'Then you can. Halfway down the can your hands go still, as if someone had switched them off.',
      'You look at them for a long time.',
      { do: { m: { worth: -1 } } },
    ],
  },
  {
    id: 'luft.inner.drink.machine.worn', pool: 'drink:machine', cooldown: 5, card: false,
    when: { all: [{ meter: 'alcohol', gte: 60 }, DORM] },
    title: 'BEHIND DORMITORY B',
    beats: [
      'Third time down the back stairs in your socks since Sunday.',
      'The beer button is worn paler than the others. Some of that is you.',
      'The noise goes back to wherever it lives. You don’t go back upstairs until the sky is going grey.',
    ],
  },
  {
    id: 'luft.inner.drink.room.mug', pool: 'drink:room', cooldown: 4, card: false,
    when: { meter: 'alcohol', lt: 60 },
    title: 'LIGHTS OFF',
    beats: [
      'The bottle lives in one of your boots at the back of the wardrobe, wrapped in a training top.',
      { if: KHAN_ROOM, then: ['Khan’s up on the roof, praying at the city. Forty minutes, if the faith doesn’t take her.'] },
      { if: { all: [DORM, LOUD] }, then: ['Three fingers in the toothbrush mug. The radiator stops knocking, or you stop hearing it. You can’t tell which, and you don’t care.'],
        else: ['Three fingers in the toothbrush mug. After the second, the edges of the room go soft, and you stop minding where they are.'] },
      { if: KHAN_ROOM, then: ['When she comes back you’re in bed with your face to the wall, breathing slowly. She stands in the doorway a long time before she turns on the light.'] },
    ],
  },
  {
    id: 'luft.inner.drink.room.floor', pool: 'drink:room', cooldown: 4, card: false,
    when: { meter: 'alcohol', gte: 60 },
    title: 'LIGHTS OFF',
    beats: [
      'You don’t bother with the mug.',
      'You sit on the floor with your back against the bed and drink until the room is the size of your body and nothing outside it can get in.',
      'voice: There. Isn’t that better?',
      'It goes quiet after that. Everything does.',
    ],
  },
  {
    id: 'luft.inner.drink.room.morning', pool: 'drink:room', cooldown: 4, card: false,
    when: { withdrawal: { gte: 1 } },
    title: 'LIGHTS OFF',
    beats: [
      'This morning you told yourself you were done. You tell yourself a lot of things in the morning.',
      'The bottle is where you hid it from yourself. It isn’t much of a hiding place when you’re the one looking.',
      'The first swallow burns, and the second stops the shaking. A little later you can’t remember why stopping mattered so much at breakfast.',
      { do: { m: { worth: -1 } } },
    ],
  },
  {
    id: 'luft.inner.drink.bar.tv', pool: 'drink:bar', cooldown: 4, card: false,
    when: NOT_HOME,
    title: 'THE BAR WITH NO NAME',
    beats: [
      'Six stools and a door you have to know is a door.',
      'The bartender sees you come in and turns the television down without being asked. Sumo highlights, silent now: two enormous men shoving each other with nothing to hear.',
      'bartender: The usual.',
      'He doesn’t say it like a question. You don’t remember when you started having a usual.',
    ],
  },
  {
    id: 'luft.inner.drink.bar.closing', pool: 'drink:bar', cooldown: 5, card: false,
    when: { all: [{ meter: 'alcohol', gte: 60 }, NOT_HOME] },
    title: 'THE BAR WITH NO NAME',
    beats: [
      'You’re still on your stool at closing. The bartender turns the other five upside down on the bar one at a time, carefully, so the legs don’t knock.',
      'He puts a glass of water in front of you and doesn’t pour the last one until you’ve finished it.',
      'bartender: Train or taxi?',
      'player: I live by the track.',
      'bartender: Then walk. Slowly.',
      'Fuchu at two in the morning is as quiet as it ever gets, and tonight you can’t hear even that.',
    ],
  },
  {
    id: 'luft.inner.drink.bar.napkin', pool: 'drink:bar', cooldown: 8, card: false,
    when: { all: [{ wins: 'graded', gte: 1 }, NOT_HOME] },
    title: 'THE BAR WITH NO NAME',
    beats: [
      'A girl at the end of the bar keeps looking over. Eventually she comes down with a napkin and a biro.',
      'stranger: Sorry, are you Eureka Lüft? The racer? My dad has your picture up in his shop!',
      'You sign the napkin. Your signature leans hard to the right.',
      'Tomorrow she’ll tell her father she met you. She’ll tell him where.',
      { do: { m: { standing: -2 } } },
    ],
  },
];

// Withdrawal and quitting: the first dry days, a bad night, the worst of it, Danshukai, the other side.
const QUITTING = [
  {
    id: 'luft.inner.dry.first', trigger: 'turn', priority: 30,
    when: { all: [{ withdrawal: { gte: 1 } }, { any: [{ phase: 'program' }, { hail: 'tracen' }] }] },
    title: 'SHAKING', sub: 'Breakfast',
    beats: [
      'At breakfast your chopsticks rattle against the bowl.',
      'You put them down and pick them up again. They rattle.',
      { prompt: 'Your hands won’t stop.', choice: [
        { text: 'Sit on one hand and eat with a spoon.', do: { stats: { willpower: 3 }, m: { stress: 3 } },
          then: ['Nobody says anything. Everybody at Tracen has seen worse at breakfast.'] },
        { text: 'Tell Hisame you’re ill and go back to bed.', do: { m: { energy: 6, stress: -2 }, bond: { trainer: 1 } },
          then: ['She looks at your hands first, then your face.', 'trainer: Water. A lot of it. Eat something, even if it comes back up.', 'She knows. She doesn’t say she knows.'] },
        { text: 'Go down to the machine. Just enough to stop the shaking.', do: { m: { alcohol: 6, stress: -6 } },
          then: ['It stops the shaking.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.dry.night', trigger: 'turn', once: false, cooldown: 10, chance: 0.6, priority: 28,
    when: { all: [{ withdrawal: { gte: 1 } }, { dry: { gte: 2, lte: 3 } }] },
    title: 'THE BAD NIGHT', sub: 'One in the morning',
    beats: [
      'You wake at one, soaked through, and the sheets are cold.',
      { if: LOUD, then: ['!! I CAN HEAR THE FUCKING MOTH. I CAN HEAR MY OWN HEART.', 'A fridge somewhere below you, the moth on the window, your heart going much too fast.'],
        else: ['Your heart is going too fast. You can feel it in your teeth.'] },
      'One can would fix all of it. You think that very clearly, about forty times.',
      { choice: [
        { text: 'Ride it out.', check: { stat: 'willpower', dc: 320 },
          pass: ['Five o’clock. Six. You’re still in the bed, and you didn’t go.', { do: { stats: { willpower: 6 }, m: { alcohol: -3, worth: 1 } } }],
          fail: [{ if: DORM, then: ['At half past three you’re on the back stairs in your socks with coins in your fist.'],
            else: ['At half past three you’re on your knees at the wardrobe, digging the bottle out of your boot.'] }, { do: { m: { alcohol: 8, stress: -6 } } }] },
        { text: 'Wake Khan.', if: KHAN_HOME, req: { any: [{ bond: 'khan', gte: 30 }, { flag: 'khanPact' }] }, do: { bond: { khan: 3 }, m: { stress: -4, alcohol: -3 } },
          then: ['khan: (instantly awake) What? Who? Is it the goddesses?', 'player: Talk to me. About anything. Quietly.', 'She talks about her grandmother’s goats until six, in a whisper, and makes every one of them sound like a war criminal.'] },
        { text: 'Go and get it.', do: { m: { alcohol: 8, stress: -8 } },
          then: ['The shaking stops on the second mouthful. You sit there until the sweat dries, then crawl back into bed and sleep like the dead.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.dry.worst', trigger: 'turn', once: false, cooldown: 6, chance: 0.5, priority: 27,
    when: { any: [{ withdrawal: { gte: 3 } }, { all: [{ withdrawal: 2 }, { dry: { gte: 5 } }] }] },
    title: 'THE WORST OF IT',
    beats: [
      { if: { phase: 'program' }, then: ['You can’t keep food down. The pen shakes too much to sign the training sheet, so Hisame signs it for you without a word.'],
        else: ['You can’t keep food down. The pen shakes too much to sign for a parcel, and the delivery man looks at your hands and signs it himself.'] },
      'Everything tastes of metal.',
      'In the afternoon there’s someone at the end of the corridor in a grey coat. You blink, and it’s a fire extinguisher.',
      { choice: [
        { text: 'Go to the clinic and tell the truth.', do: { m: { alcohol: -6, stress: -4, energy: 6, worth: 1 } },
          then: ['nurse: When was your last drink?', 'You tell her. She writes it down, then writes down a lot of other things, and gives you a bed by the window for the afternoon.'] },
        { text: 'Keep going. It has to end.', check: { stat: 'willpower', dc: 360 },
          pass: ['It does end, slowly, the way a fever does. By night you can hold a cup.', { do: { stats: { willpower: 6 }, m: { alcohol: -4 } } }],
          fail: ['It ends the usual way, with a can, standing up.', { do: { m: { alcohol: 10, stress: -8 } } }] },
      ] },
    ],
  },
  {
    id: 'luft.inner.danshu', trigger: 'turn', chance: 0.35, priority: 26,
    when: { all: [{ dry: { gte: 2 } }, { meter: 'alcohol', gte: 50 }, { phase: ['program', 'post'] }, NOT_HOME] },
    title: 'DANSHUKAI', sub: 'A community hall in Fuchu · Tuesday, 7 p.m.',
    beats: [
      'On the noticeboard at the konbini, between a lost cat and a karate class, there’s a photocopied flyer: DANSHUKAI · FUCHU BRANCH · TUESDAYS 19:00 · FAMILIES WELCOME.',
      'Danshu means cutting off the drink. Somebody has torn one phone-number tab off the bottom. Only one.',
      { prompt: 'Tuesday.', choice: [
        { text: 'Go.', then: [
          'The community hall smells of floor wax. Twelve men and two women on folding chairs, and an urn of barley tea by the door.',
          'Nobody here is anonymous. A man stands up and gives his full name and his company, then talks for ten minutes about the night he drove into a rice paddy. His wife sits beside him holding his coat.',
          'The rule is that you only talk about yourself. Nobody gives advice.',
          'When it gets to you, the room goes quiet. You’re a foreign girl in a tracksuit, and the youngest person here is about your father’s age.',
          { prompt: 'Your turn.', choice: [
            { text: 'Say your name. Your real one.', do: { m: { alcohol: -8, stress: -6, worth: 3 }, flags: { danshukai: true } }, then: [
              'player: Eureka Lüft. I started in my grandmother’s kitchen. It makes the world quieter.',
              'Nobody gasps. A few of them nod, the way you nod at weather you’ve been out in too.',
              'Afterwards the woman with the coat brings you tea in a paper cup and says she hopes to see you next Tuesday.',
              { if: { trait: 'hyperacusis' }, then: ['She means it. You can always hear when people mean it.'] },
            ] },
            { text: 'Shake your head. Just listen.', do: { m: { alcohol: -5, stress: -4, worth: 1 }, flags: { danshukai: true } }, then: [
              'The chair moves on to the next man, and nobody holds it against you.',
              'At the end they all stand and read a pledge off a laminated card. You don’t say it. You read along.',
            ] },
          ] },
        ] },
        { text: 'Don’t go.',
          then: ['You don’t go. At seven on Tuesday you’re lying on your bed watching the clock.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.danshu.again', trigger: 'turn', once: false, cooldown: 10, chance: 0.25, priority: 12, card: false,
    when: { all: [{ flag: 'danshukai' }, { dry: { gte: 1 } }, { meter: 'alcohol', gte: 20 }, NOT_HOME] },
    title: 'TUESDAY', sub: 'The community hall in Fuchu',
    beats: [
      'Tuesday, seven o’clock, folding chairs. The rice-paddy man has been dry for nine years and still says it as if it happened this morning.',
      { random: [
        ['The woman with the coat saves you a chair now.'],
        ['A new man comes in shaking and sits by the door. You give him your tea. He holds it in both hands and doesn’t drink it.'],
        ['You say your name and how many days. It’s a small number. They clap anyway, the polite way they clap for everybody.'],
      ] },
      { do: { m: { alcohol: -4, stress: -3, worth: 1 } } },
    ],
  },
  {
    // The engine sets otherSideNew after six dry turns at Dependent.
    id: 'luft.inner.otherside', trigger: 'turn', once: false, cooldown: 2, priority: 40,
    when: { flag: 'otherSideNew' },
    title: 'THE OTHER SIDE', sub: 'Three months dry',
    beats: [
      { if: { flag: 'otherSide', gte: 2 }, then: [
        'Three months again. Your hands are still again.',
        'It doesn’t feel like a miracle this time. You know exactly how easy it is to undo.',
        'You write the number on the inside cover of your diary, under the last one.',
      ], else: [
        'You wake up and your hands are still.',
        'You hold them out over the blanket to check. They stay where you put them.',
        { if: { all: [LOUD, { any: [DORM, { hail: 'house' }] }] }, then: ['The radiator knocks, as loud as ever. It doesn’t make you want anything.'] },
        { if: { all: [LOUD, { not: { any: [DORM, { hail: 'house' }] } }] }, then: ['The building hums, as loud as ever. It doesn’t make you want anything.'] },
        { if: { trait: 'silence' }, then: ['The room is as silent as it always is now. It doesn’t make you want anything.'] },
        { if: KHAN_HOME, then: ['Khan looks round from the shelf in the middle of her prayer.', 'khan: You’re smiling. Stop it, it’s unsettling.'] },
        'You write the number on the inside cover of your diary, small, where nobody will see it.',
      ] },
      { do: { flags: { otherSideNew: false }, m: { worth: 3, stress: -6 }, stats: { willpower: 6 } } },
    ],
  },
  {
    id: 'luft.inner.dry.machine', trigger: 'turn', chance: 0.3, priority: 10, card: false,
    when: { all: [{ dry: { gte: 10 } }, { meter: 'alcohol', gte: 1, lt: 45 }, NOT_HOME] },
    title: 'THE MACHINE',
    beats: [
      { if: DORM, then: [
        'On the way back from the track you walk past the machine behind Dormitory B and realise, halfway past, that you didn’t look at it.',
        'You go back and look at it on purpose.',
        'It hums. So does the fridge in the common room, and the lights in the gym.',
      ], else: [
        'On the way back from the track you walk past the machine on the corner and realise, halfway past, that you didn’t look at it.',
        'You go back and look at it on purpose.',
        'It hums. So does your fridge, and the lights in the station.',
      ] },
      'It’s a machine.',
      { do: { m: { worth: 2 }, stats: { willpower: 4 } } },
    ],
  },
];

// Relapse while Khan is below Together, or in Tokyo while Lüft is in Bavaria. (Otherwise khan.js plays luft.khan.relapse.)
const RELAPSE = [
  {
    id: 'luft.inner.relapse.first', trigger: 'turn', once: false, cooldown: 4, priority: 60,
    when: { all: [{ flag: 'relapsePending' }, { any: [{ rstage: 'khan', lt: 3 }, APART] }, { flag: 'relapses', lte: 1 }] },
    title: 'AGAIN',
    beats: [
      'You wake up with the taste in your mouth and the can still on the desk.',
      'You’d been dry. You were starting to believe it.',
      'voice: There she is.',
      { choice: [
        { text: 'Pour the rest down the sink.', do: { m: { alcohol: -3, worth: 1 } },
          then: ['It glugs down the drain, loud as anything. You stand there and listen to all of it.'] },
        { text: 'It doesn’t matter now. Finish it.', do: { m: { alcohol: 6, worth: -2 } },
          then: ['It doesn’t taste of anything.'] },
        { text: 'Go and find Flora.', if: { calYear: { lte: 2003 } }, req: { bond: 'flora', gte: 25 }, do: { bond: { flora: 3 }, m: { stress: -4, worth: 1 } },
          then: ['She’s in the greenhouse at three, as always. You tell her. She doesn’t stop repotting.', 'flora: My uncle stopped and started for years, sweetheart. Then one spring he stopped and it held. Pass me the trowel.'] },
      ] },
      RELAPSE_DONE,
    ],
  },
  {
    id: 'luft.inner.relapse.again', trigger: 'turn', once: false, cooldown: 4, priority: 60,
    when: { all: [{ flag: 'relapsePending' }, { any: [{ rstage: 'khan', lt: 3 }, APART] }, { flag: 'relapses', gte: 2 }] },
    title: 'AGAIN, AGAIN',
    beats: [
      'You knew how this would go. You knew on the way down the stairs.',
      { if: { flag: 'relapses', gte: 3 }, then: ['You’ve lost count of the times. The diary hasn’t.'] },
      'voice: You were always going to. Sit up straight while you do it.',
      { choice: [
        { text: 'Start counting again from one.', req: { meter: 'worth', gte: 25 }, lockText: 'One. As if you’ll ever get to two.',
          do: { stats: { willpower: 4 }, m: { alcohol: -3, worth: 1 } },
          then: ['One. You write it on the inside cover under the others.'] },
        { text: 'Stop pretending you were ever going to stop.', do: { m: { worth: -2, stress: -4 } },
          then: ['For one evening it’s a relief.'] },
        { text: 'Go to the hall on Tuesday.', if: { flag: 'danshukai' }, do: { m: { alcohol: -4, stress: -2 } },
          then: ['You say your name and the number of days, which is zero. The rice-paddy man nods as if zero were a perfectly good number to have.'] },
      ] },
      RELAPSE_DONE,
    ],
  },
];

// Compliments she can't take. "Accept the compliment" stays visible and opens once self-worth is 35+.
const PRAISE = [
  {
    id: 'luft.inner.praise.director', pool: 'train', once: true, priority: 2, card: false,
    when: { all: [{ phase: 'program' }, { stat: 'speed', gte: 400 }] },
    title: 'AHA!', sub: 'The training track',
    beats: [
      'The Director is at the rail in her long coat, eating a meat bun and watching your last lap.',
      'director: Aha! Ms. Germany! That last furlong, dearie! Hisame-san nearly smiled!',
      'director: I knew at the gates, you know. Two in the morning, sick in my flowerbed, and I thought: that one’s a runner!',
      { prompt: 'She’s beaming at you.', choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Firm ground. Anyone could have run it.',
          do: { m: { worth: 2, stress: -3 }, add: { complimentTaken: 1 } },
          then: ['player: Thank you. I worked for it.', 'director: You did! Write that down somewhere.'] },
        { text: '“The ground was firm. Anyone could have run that.”', do: { m: { worth: -1 } },
          then: ['director: Anyone didn’t, dearie. You did.', 'She’s off to bother someone else before you can argue.'] },
        { text: 'Nod, and go back to the gate.', do: { stats: { willpower: 2 } },
          then: ['She waves the meat bun at you all the way down the straight.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.praise.ono', pool: 'therapy', once: true, priority: 3, card: false,
    when: { meter: 'adaptation', gte: 20 },
    title: 'THE CURVE', sub: 'The audiology clinic',
    beats: [
      'audiologist: Look. Your tolerance curve from your first week, and today’s.',
      'She lays one printout over the other. The new line sits higher all the way across.',
      'audiologist: I didn’t do that, and neither did the pink noise. You came in every week and sat in that booth when you didn’t want to. That’s you.',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Say thank you. Come on. ...No.',
          do: { m: { worth: 2, stress: -2 }, add: { complimentTaken: 1 } },
          then: ['player: …Thank you. It was me.', 'audiologist: It was. I’m writing that in your file, in those words.'] },
        { text: '“It’s the machine.”', do: { m: { adaptation: 2 } },
          then: ['audiologist: The machine is a speaker and a dial, Eureka.', 'She lets it go. She doesn’t take the printouts back.'] },
        { text: 'Ask how far there is to go.', do: { stats: { intelligence: 3 } },
          then: ['audiologist: To normal? A long way. To the cafeteria at lunchtime? Closer than you think.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.praise.junior', pool: 'train', once: true, priority: 2, card: false,
    when: { all: [{ wins: 'graded', gte: 1 }, { phase: 'program' }] },
    title: 'SENPAI', sub: 'The locker room',
    beats: [
      'A first-year is waiting by your locker with a racing paper folded open at your photograph.',
      '“Lüft-senpai! I watch all your races. The way you come off the far turn, the whole first year is copying it. Badly. But we’re copying it.”',
      'She bows so fast she nearly hits her head on the locker door.',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Copying you. God help her.',
          do: { m: { worth: 2 }, stats: { charisma: 3 }, add: { complimentTaken: 1 } },
          then: ['player: Thank you. Come to the track at six and I’ll show you the left hand. Everyone gets that bit wrong.', 'She makes a noise like a kettle and runs off to tell someone.'] },
        { text: '“Copy someone better.”', do: { m: { worth: -1 } },
          then: ['Her face falls about a metre. She bows again, smaller, and goes.', 'You stand there with the locker open until the bell goes.'] },
        { text: '“Your left hand will be wrong. Everyone’s is.”', do: { stats: { charisma: 2 } },
          then: ['She nods as if you’ve handed her scripture and writes it on her arm in biro.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.praise.reporter', pool: 'race:after', once: true, weight: 8, card: false,
    when: { all: [{ lastRace: { placeLte: 3, recent: 0 } }, NOT_HOME] },
    title: 'A FEW WORDS', sub: 'The mixed zone',
    beats: [
      'reporter: Lüft-san! That was a beautiful run. A lot of people wrote you off when you got here. How does it feel to prove them wrong?',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Proved them wrong? Not yet you haven’t.',
          do: { m: { worth: 2, renown: 30 }, add: { complimentTaken: 1 } },
          then: ['player: It feels good. I earned it.', 'He writes it down word for word. Next morning it’s the headline, and you read it four times in the konbini without buying the paper.'] },
        { text: '“Ask me when I’ve won something that matters.”', do: { m: { renown: 20 } },
          then: ['He likes that even more. It runs as THE DUCHESS IS NOT SATISFIED.'] },
        { text: 'Walk past him.', do: { m: { stress: 2 } },
          then: [{ if: LOUD, then: ['!! CLICK CLICK CLICK. FUCK OFF WITH THAT THING!', 'His shutter fires six times at your back as you go.'],
            else: ['His shutter fires six times at your back.'] }] },
      ] },
    ],
  },
  {
    id: 'luft.inner.praise.hisame', pool: 'train', once: true, priority: 2, card: false,
    when: { all: [{ bond: 'trainer', gte: 30 }, { phase: 'program' }] },
    title: 'SPLITS', sub: 'The back straight',
    beats: [
      'Hisame clicks the stopwatch, looks at it, and clicks it again to make sure.',
      'trainer: That’s good.',
      'She has never said that before. She lets the stopwatch drop back on its string as if she hadn’t said it now.',
      'trainer: Don’t make it weird.',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Say anything and she’ll take it back.',
          do: { m: { worth: 2 }, bond: { trainer: 3 }, add: { complimentTaken: 1 } },
          then: ['player: It is good.', 'trainer: Yeah. It is.', 'Neither of you says anything else all session. It’s the best session of the month.'] },
        { text: '“It’ll be bad again tomorrow.”', do: { stats: { willpower: 2 } },
          then: ['trainer: Probably. Today it was good. Both go in the book.'] },
        { text: 'Ask for another rep.', do: { stats: { stamina: 3 }, m: { energy: -6 } },
          then: ['trainer: …Fine. Again.', 'It’s slower. She writes it down next to the good one without a word.'] },
      ] },
    ],
  },
];

// ═════════════════════════ DIARY ═════════════════════════
// Her own hand. One entry a turn, at turn end; the highest-priority match wins.
// At turn end `{ dry: 0 }` means she drank this turn, and `recent: 0` means a race this turn.

const won = { lastRace: { won: true, recent: 0 } };
const lost = { lastRace: { won: false, recent: 0 } };

const DIARY = [
  // ── milestones ──
  { id: 'd.first', priority: 90, once: true, tone: 'flat', when: { programYear: 1, turn: { lte: 2 } },
    text: 'Room 214. Two beds, one radiator, one roommate with a drum on a nail. She said my name thirty-one times today. I counted. Nobody here reads German, so I’ll talk in here.' },
  { id: 'd.firstwin', priority: 85, once: true, when: { all: [{ flag: 'firstWin' }, won] },
    text: (ctx) => (ctx.game.state.flags.hollowWin === ctx.game.state.absTurn
      ? 'First win. My name at the top of the board, and I waited for it to mean something. Still waiting.'
      : 'First win. For one whole second the noise hadn’t caught up with me. I want that second again. I want it more than a drink, which is a sentence I never expected to write.') },
  { id: 'd.knighted', priority: 84, once: true, tone: 'warm', when: { flag: 'knighted' },
    text: (ctx) => (ctx.game.state.flags.selfKnighted
      ? 'Bought brass spurs at a tack shop in Fuchu and put them on myself. Ritterin Eureka. Nobody at home was going to say it.'
      : 'Silver spurs in the post, and three words in her hand if you count the Z. I slept with the card under my pillow like a child. Who would I tell.') },
  { id: 'd.mother', priority: 95, once: true, tone: 'dark', when: { flag: 'motherDead' },
    text: 'Spießkönig is dead. Fifty-two. Her heart, at her desk, in the study with no clock in it. I almost wrote Mutter. She wasn’t mine. She was the only one who acted like it.' },
  { id: 'd.mother.better', priority: 15, once: true, tone: 'dark', when: { flag: 'motherDead' },
    text: 'A girl in the cafeteria pushed her chair in with her foot, the way S. always told me not to, and I had to go and sit in the stairwell for twenty minutes.' },
  { id: 'd.mother.letter', priority: 16, once: true, tone: 'dark', when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.letter' }] },
    text: 'Read her letter again. “Your left hand is still lazy at the turn.” Fixed it today. There’s nobody to tell.' },
  { id: 'd.sletter', priority: 70, once: true, tone: 'warm', when: { seen: 'luft.y2.letter' },
    text: 'S. wrote. Lazy left hand at the turn, fix it, proud of you, in that order. I’ve read it eleven times. Twelve.' },
  { id: 'd.truce', priority: 80, once: true, tone: 'warm', when: { flag: 'konigTruce' },
    text: 'Sat with Z. until the birds started. She said four sentences all night and I didn’t say any. My shoulder still feels warm where it touched hers, which is stupid, it was hours ago.' },
  { id: 'd.war', priority: 80, once: true, tone: 'flat', when: { flag: 'konigWar' },
    text: 'Told Z. I want her crown. She made me say it twice. My hands didn’t start shaking until I was back in my room.' },
  { id: 'd.oathRevoked', priority: 82, once: true, tone: 'dark', when: { flag: 'oathRevoked' },
    text: 'House paper. “The oath of Spießkönig ends with Spießkönig.” Signed with her whole title. She could have just written Z.' },
  { id: 'd.oathRenewed', priority: 81, once: true, tone: 'warm', when: { flag: 'oathRenewed' },
    text: 'Z. is keeping the oath. I read it standing up in the corridor and then I had to sit down on the floor.' },
  { id: 'd.khan.together', priority: 85, once: true, tone: 'warm', when: { rstage: 'khan', gte: 3 },
    text: 'Khan. I’ve started this line four times. She’s asleep, quiet for once, and I’m lying here listening to her breathe as if it’s a record I paid for. Disgusting. I’m leaving it in.' },
  { id: 'd.khan.steady', priority: 84, once: true, tone: 'warm', when: { rstage: 'khan', gte: 4 },
    text: 'Steady, she calls it. She says it the way other people say amen.' },
  { id: 'd.khan.rejected', priority: 75, once: true, tone: 'dark', when: { flag: 'khanRejected' },
    text: 'She said I love the noise she makes because it drowns out the other noise. She said it gently. I wanted her to laugh. “Hate me properly for a while.” I’m trying.' },
  { id: 'd.rockbottom', priority: 92, once: true, tone: 'dark', when: { flag: 'rockBottom', gte: 1 },
    text: 'Hospital. Different city, same ceiling tiles. Khan slept in the chair with her shoes on. I can’t write the rest yet.' },
  { id: 'd.overload', priority: 93, once: true, tone: 'flat', when: { flag: 'overload' },
    text: 'Nothing. The radiator is knocking, I can see the pipe jump, and I can’t hear it. Khan’s mouth is moving. I should be frightened. I slept nine hours.' },
  { id: 'd.adapted', priority: 80, once: true, tone: 'warm', when: { flag: 'adapted' },
    text: 'Slept through the radiator. I checked this morning, it’s still knocking. I just stopped answering the door.' },
  { id: 'd.linderRecalled', priority: 78, once: true, tone: 'dark', when: { flag: 'linderRecalled' },
    text: 'Linder’s gone. A note in my shoe locker: write your name larger. Tonight I wrote it across a whole page. It looks like a child’s homework.' },
  { id: 'd.footsteps', priority: 76, once: true, tone: 'shaky', when: { flag: 'footstepsHeard' },
    text: 'Footsteps on the east stairs tonight, and nobody there. I counted the steps on the way up to make sure. Twenty-six. I counted them three times.' },
  { id: 'd.beatKonig', priority: 82, once: true, tone: 'warm', when: { flag: 'beatKonig', gte: 1 },
    text: 'Finished ahead of Z. She found me afterwards, still in her silks, and for a second I didn’t know if she’d hit me or hold me. I’d have taken either.' },
  { id: 'd.expelled', priority: 90, once: true, tone: 'flat', when: { flag: 'expelled' },
    text: 'Out of the Program. A room above a noodle shop in Fuchu, and an extractor fan that runs until two. Hisame called me the most stubborn pain in the ass she ever put a stopwatch on. Put that on the headstone.' },
  { id: 'd.graduate', priority: 88, once: true, tone: 'warm', when: { all: [{ phase: 'post' }, { notFlag: 'expelled' }] },
    text: 'Graduated. Seat seven. The Director called me dearie in front of the whole hall. I came in through the flowerbed. She told them that too.' },
  { id: 'd.hail.house', priority: 87, once: true, tone: 'flat', when: { hail: 'house' },
    text: 'Home. Two bells at half past four. I was awake at ten past, like before. Nobody here knows how to look at me yet. Neither do I.' },
  { id: 'd.hail.tracen', priority: 87, once: true, tone: 'warm', when: { hail: 'tracen' },
    text: 'Sewed the Tracen crest on over the place where the old one was. The stitches are terrible. It’ll hold.' },
  { id: 'd.hail.free', priority: 87, once: true, tone: 'flat', when: { hail: 'free' },
    text: 'White silks with one black line at the collar. Whose racer are you, they keep asking. Mine. It still sounds made up.' },
  { id: 'd.relapse', priority: 70, cooldown: 4, tone: 'dark', when: { flag: 'relapsePending' },
    text: [
      'Drank. After all of it. I counted the dry days on the calendar, and then I made them not count.',
      'Started again. It took four minutes. The days took weeks.',
      'I almost wrote that I slipped. Nobody slips down two flights of stairs and puts coins in a machine.',
    ] },
  { id: 'd.otherside', priority: 72, cooldown: 6, tone: 'warm', when: { flag: 'otherSideNew' },
    text: (ctx) => ((ctx.game.state.flags.otherSide || 0) >= 2
      ? 'Out the other side again. I know the way now. I wish I didn’t.'
      : 'Three months dry. My hands stopped shaking on Tuesday and I didn’t notice until Thursday.') },
  { id: 'd.danshukai', priority: 74, once: true, tone: 'warm', when: { flag: 'danshukai' },
    text: 'Community hall in Fuchu. Folding chairs, barley tea, twelve men and two wives. Everybody says their real name. I said mine. Nobody said Duchess.' },
  { id: 'd.compliment', priority: 60, once: true, tone: 'warm', when: { flag: 'complimentTaken', gte: 1 },
    text: 'Said thank you today and didn’t add anything after it. Just thank you. Then I went and stood in the toilets for a while.' },
  { id: 'd.hollow.third', priority: 66, once: true, tone: 'flat', when: { all: [hollowNow, { flag: 'hollowWins', gte: 3 }] },
    text: 'Another win. I’ve started keeping a list. Next to each one I write what I felt. That column’s empty.' },
  { id: 'd.y2', priority: 40, once: true, tone: 'flat', when: { programYear: 2, turn: 0 },
    text: '2003. Still here. Khan says the goddesses arranged it. I passed a review.' },
  { id: 'd.akademi', priority: 60, once: true, tone: 'warm', when: { flag: 'akademiNoticed' },
    text: 'A handwritten reply from the headmistress. “The Institute remembers its squires, even the inconvenient ones.” I’m an inconvenient one. It’s in writing now.' },
  { id: 'd.flora.gone', priority: 35, once: true, tone: 'flat', when: { all: [{ met: 'flora' }, { calYear: { gte: 2004 } }] },
    text: 'Flora’s gone. The greenhouse light is off at three in the morning for the first time since I got here.' },

  // ── a race this turn ──
  { id: 'd.hollowwin', priority: 58, cooldown: 4, tone: 'flat', when: hollowNow,
    text: [
      'Won the {race}. Nothing. I checked the board twice to make sure.',
      'Another win. The voice says luck. I looked for the place where it’s supposed to land and couldn’t find it.',
      'First. They all stood up. I watched them like a television in somebody else’s flat.',
    ] },
  { id: 'd.win', priority: 55, cooldown: 4, tone: 'warm', when: { all: [won, notHollow] },
    text: [
      'Won the {race}. Wrote it in German and in Japanese so both halves of me would get the news.',
      'Won. The noise came after, the way it always does, but this time I stood in it on purpose.',
      'Won. Ate a whole dinner. Slept.',
    ] },
  { id: 'd.loss.konig', priority: 52, cooldown: 8, tone: 'dark', when: { lastRace: { lostTo: 'konig', recent: 0 } },
    text: 'Sapphire and gold, getting smaller. I heard her boots over the whole stand. Every step.' },
  { id: 'd.loss', priority: 50, cooldown: 4, tone: 'flat', when: lost,
    text: [
      '{place} in the {race}. Stared at backs the whole straight.',
      'Lost. My legs were there. I wasn’t.',
      '{place}. Hisame wrote three things in her notebook and didn’t show me any of them.',
    ] },

  // ── the drink ──
  { id: 'd.wd3', priority: 44, cooldown: 6, tone: 'shaky', when: { withdrawal: 3 },
    text: [
      'The worst of it, supposedly. Can’t keep food down. The pen shakes so much this looks like Khan’s handwriting.',
      'Saw someone at the end of the corridor in a grey coat. It was a fire extinguisher. I think.',
    ] },
  { id: 'd.wd2', priority: 43, cooldown: 6, tone: 'shaky', when: { withdrawal: 2 },
    text: (ctx) => {
      const s = ctx.state;
      const loud = s.traits.includes('hyperacusis');
      return [
        loud && (inDorm(s) || inHouse(s))
          ? 'Bad. The radiator is in my teeth. Everything’s too loud and I can’t turn it down the usual way.'
          : 'Bad. Can’t hold the pen still. Can’t hold anything still.',
        ...(loud && inDorm(s) ? ['Didn’t sleep. Sheets soaked. I can hear the machine behind Dorm B from up here. I can’t, it’s two hundred metres away. I can.'] : []),
        ...(loud && inHouse(s) ? ['Didn’t sleep. Sheets soaked. I can hear the kiosk shutter going down in the village. I can’t, it’s two kilometres away. I can.'] : []),
        'Lost count of the days. Writing so my hands have something to hold.',
      ];
    } },
  { id: 'd.wd1', priority: 42, cooldown: 6, tone: 'shaky', when: { withdrawal: 1 },
    text: (ctx) => [
      'Handwriting’s bad today. Hands.',
      ...(ctx.state.time.phase === 'program' ? ['Sweats at lunch. Told Hisame I had a cold. She looked at my hands instead of my nose.'] : []),
    ] },
  { id: 'd.wd1.khan', priority: 42, cooldown: 12, weight: 5, tone: 'shaky', when: { all: [{ withdrawal: 1 }, KHAN_NEAR] },
    text: 'Spilled my tea twice at dinner. Khan asked if I was cold. I said yes.' },
  { id: 'd.drunk.heavy', priority: 39, cooldown: 4, tone: 'dark', when: { all: [{ dry: 0 }, { meter: 'alcohol', gte: 75 }] },
    text: [
      'cant find the line',
      'When I drink, the house stops talking. Writing it down so tomorrow I can’t pretend I didn’t know.',
      'Counted the stairs on the way up. Wrong number. Counted again. Still wrong. Good.',
    ] },
  { id: 'd.drunk', priority: 38, cooldown: 4, tone: 'shaky', when: { all: [{ dry: 0 }, { meter: 'alcohol', gte: 40, lt: 75 }] },
    text: (ctx) => [
      inDorm(ctx.state) || inHouse(ctx.state) ? 'quiet now. good. the radiator is somebody else’s problem' : 'quiet now. good. the fridge is somebody else’s problem',
      'Two cans. Then three. The room went soft at the edges and I could hear myself think, and I didn’t like what I was thinking, so, three.',
      'dont read this tomorrow',
      'Grandmother’s cabinet had better sake than this. I never thought I’d miss that house.',
    ] },
  { id: 'd.dry.long', priority: 24, cooldown: 16, tone: 'warm', when: { all: [{ dry: { gte: 8 } }, { meter: 'alcohol', gte: 1, lt: 60 }] },
    text: (ctx) => [
      inDorm(ctx.state) ? 'Walked past the machine behind Dorm B. It’s just a machine. It hums. So does the fridge.'
        : inHouse(ctx.state) ? 'Walked past the kiosk by the station. It’s just a kiosk. Frau Pichler waved. I waved back with both hands empty.'
        : 'Walked past the machine on the corner. It’s just a machine. It hums. So does the fridge.',
      'Dry long enough that I count it in weeks now. Dr. Ono would call that a trend.',
    ] },
  { id: 'd.dry.early', priority: 22, cooldown: 10, tone: 'flat', when: { all: [{ dry: { gte: 2, lte: 5 } }, { meter: 'alcohol', gte: 25, lt: 60 }] },
    text: 'Nothing to drink today. Nothing yesterday. Not writing anything about tomorrow until it happens.' },
  { id: 'd.dry.early.khan', priority: 22, cooldown: 10, tone: 'flat', when: { all: [{ dry: { gte: 2, lte: 5 } }, { meter: 'alcohol', gte: 25, lt: 60 }, KHAN_NEAR] },
    text: 'Dry again today. Khan noticed and didn’t say anything, which for Khan is a speech.' },

  // ── stress, mornings ──
  { id: 'd.breaking', priority: 36, cooldown: 4, tone: 'dark', when: { stressTier: 'breaking' },
    text: [
      'Can’t.',
      'Everything is too loud and nothing is happening.',
      'If I write it down it gets smaller. It hasn’t.',
      'Sat on the shower floor until the water ran cold. Then a while longer.',
    ] },
  { id: 'd.stairs.lilies', priority: 35, cooldown: 16, tone: 'dark', when: { all: [{ morning: 'stairs' }, { flag: 'stairsClue', eq: 'lilies' }] },
    text: 'Lilies again. I woke up and smelled my own wrist to make sure it was a dream.' },
  { id: 'd.stairs.humming', priority: 35, cooldown: 16, tone: 'shaky', when: { all: [{ morning: 'stairs' }, { flag: 'stairsClue', eq: 'humming' }] },
    text: (ctx) => (khanHome(ctx.state)
      ? 'I almost had the tune. Hummed it into the pillow so Khan wouldn’t hear, and lost it by breakfast.'
      : 'I almost had the tune. Hummed it into the pillow, and lost it by breakfast.') },
  { id: 'd.stairs.boots', priority: 35, cooldown: 16, tone: 'dark', when: { all: [{ morning: 'stairs' }, { flag: 'stairsClue', eq: 'boots' }] },
    text: 'Steel on stone behind me. Every Königsstätten girl wears them. That’s the point.' },
  { id: 'd.stairs', priority: 34, cooldown: 6, tone: 'dark', when: { morning: 'stairs' },
    text: ['Forty-one again. Woke up on thirty-nine.', 'The hand again. I almost turned round this time.'] },
  { id: 'd.strained', priority: 26, cooldown: 6, tone: 'flat', when: { stressTier: 'strained' },
    text: [
      'Awake at three. Awake at four. The building has a pulse and I know every beat of it.',
      'Lay awake listening to the pipes argue.',
      'Tired in a place sleep doesn’t get to.',
    ] },
  { id: 'd.injured', priority: 18, cooldown: 8, tone: 'flat', when: { injured: true },
    text: 'Leg strapped. The others go out to the track at six and I listen from bed. I know everybody’s footsteps now.' },
  { id: 'd.debt', priority: 16, cooldown: 10, tone: 'dark', when: { meter: 'debt', gte: 50000 },
    text: 'I owe {debt}. I wrote the number on the inside of my wrist so I’d stop pretending. It washed off.' },
  { id: 'd.broke', priority: 14, cooldown: 10, tone: 'flat', when: { money: { lt: 3000 } },
    text: '{money} to my name. Rice and furikake. I’ve eaten worse in nicer houses.' },

  // ── self-worth ──
  { id: 'd.worth.low', priority: 12, cooldown: 10, tone: 'dark', when: { meter: 'worth', lt: 12 },
    text: [
      'Nothing worth writing. That covers it.',
      'Somebody asked me to sit with them at lunch and I said I’d eaten. I hadn’t. I don’t know why I do that.',
      'The house was right to let me go. I wrote it down to see if it looks true. It does.',
    ] },
  { id: 'd.voice.house', priority: 11, cooldown: 14, tone: 'dark', when: { meter: 'worth', lt: 25 },
    text: 'The house talked all through dinner. I finished my rice anyway, out of spite.' },
  { id: 'd.worth.high', priority: 7, cooldown: 14, tone: 'warm', when: { meter: 'worth', gte: 55 },
    text: [
      'Sat at the middle table today. Nobody asked me to move. Nobody was going to.',
      'Caught myself standing up straight and nobody had told me to.',
    ] },
  { id: 'd.worth.mid', priority: 6, cooldown: 14, tone: 'flat', when: { meter: 'worth', gte: 35, lt: 55 },
    text: [
      'Decent day. I’m allowed to write that. Nobody checks.',
      'Hisame said “good” and I said “I know.” I nearly crossed it out. It stays.',
    ] },

  // ── people ──
  { id: 'd.khan.daily', priority: 6, cooldown: 12, tone: 'warm', when: { all: [{ rstage: 'khan', gte: 3 }, KHAN_NEAR] },
    text: [
      'Khan swapped our pillows because hers is “more devout.” It smells of incense. I’m not giving it back.',
      'She holds my hand under the cafeteria table when it gets loud. She doesn’t look at me while she does it.',
      'Woke at five to her humming the prayer, very low, for me. Went back to sleep inside it.',
    ] },
  { id: 'd.tape', priority: 5, cooldown: 30, tone: 'warm', when: { all: [{ flag: 'khanTape' }, { notTrait: 'silence' }] },
    text: 'Played Khan’s tape again. Side A. She coughs at about minute twenty-two, under the blanket, and I wait for it every time.' },
  { id: 'd.khan.something', priority: 5, cooldown: 14, tone: 'warm', when: { all: [{ rstage: 'khan', eq: 2 }, KHAN_ROOM] },
    text: [
      'Khan wasn’t in the room when I got back and I noticed. I’ll be annoyed about that later.',
      'She hummed the prayer this morning instead of drumming it. Probably a sore wrist.',
    ] },
  { id: 'd.silence', priority: 5, cooldown: 16, tone: 'flat', when: { trait: 'silence' },
    text: 'It’s so quiet. I keep touching things to check they’re still there.' },
  { id: 'd.silence.khan', priority: 5, cooldown: 16, tone: 'warm', when: { all: [{ trait: 'silence' }, { flag: 'signLanguage' }, KHAN_NEAR] },
    text: 'Khan signed good morning. I signed it back wrong and it meant something filthy. She was delighted.' },
  { id: 'd.khan.annoy', priority: 4, cooldown: 14, tone: 'flat', when: { all: [KHAN_ROOM, { rstage: 'khan', lt: 2 }, { notFlag: 'khanLeft' }] },
    text: [
      'Five a.m. drum. One day I’ll drown it in the bath. Note for the police: she had it coming.',
      'Khan called me a “damp little thundercloud” today. That’s seven new names this week. I’m keeping a list for the trial.',
    ] },
  { id: 'd.konig', priority: 3, cooldown: 20, tone: 'flat', when: { all: [{ met: 'konig' }, { any: [{ phase: 'program' }, { hail: 'house' }] }] },
    text: [
      'Passed Z. in the corridor. She nodded. With us that counts as a conversation.',
      'Z. slowed down on the stairs so her boots wouldn’t be behind me. Or I made that up.',
    ] },
  { id: 'd.flora', priority: 3, cooldown: 24, tone: 'warm', when: { all: [{ bond: 'flora', gte: 20 }, { calYear: { lte: 2003 } }] },
    text: 'Greenhouse at three. Flora didn’t ask. She gave me a seedling tray and the night went past.' },
  { id: 'd.linder', priority: 3, cooldown: 24, tone: 'warm', when: { all: [{ met: 'linder' }, { notFlag: 'linderRecalled' }, { notFlag: 'linderStopped' }, { any: [{ phase: 'program' }, { hail: 'house' }] }] },
    text: 'Linder: three numbers and “better.” From him, that’s a parade.' },

  // ── the year ──
  { id: 'd.snow', priority: 2, cooldown: 20, tone: 'warm', when: { month: [1, 2] },
    text: 'Snow overnight. Everything sounds wrapped in cotton. I want it to snow until March.' },
  { id: 'd.sakura', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ month: 4 }, NOT_HOME] },
    text: 'Blossom parties all along the river. Drums, karaoke machines on extension leads. I went the long way round, through the cemetery.' },
  { id: 'd.tsuyu', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ month: 6 }, NOT_HOME] },
    text: 'Rainy season. Rain on the window all night, the same note every time. I can live with a sound that doesn’t change.' },
  { id: 'd.cicadas', priority: 2, cooldown: 20, tone: 'shaky', when: { all: [{ month: [7, 8] }, { trait: 'hyperacusis' }, NOT_HOME] },
    text: 'Cicadas. A dentist’s drill left running in every tree in Tokyo.' },
  { id: 'd.typhoon', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ month: 9 }, NOT_HOME] },
    text: (ctx) => (khanHome(ctx.state)
      ? 'Typhoon. The shutters banged all night. Khan stood at the window and cheered it on.'
      : 'Typhoon. The shutters banged all night. I lay there and let them.') },
  { id: 'd.autumn', priority: 2, cooldown: 20, tone: 'flat', when: { month: [10, 11] },
    text: (ctx) => (inDorm(ctx.state) || inHouse(ctx.state)
      ? 'Cold enough for the radiator to start knocking again. Welcome back, you bastard.'
      : 'Cold enough for the kerosene heater. It ticks when it warms up. Welcome back, you bastard.') },
  { id: 'd.yearend', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ turn: 23 }, NOT_HOME] },
    text: 'Last page of the year. Every temple in Tokyo rings a hundred and eight times tonight. I’ve already started counting.' },
  { id: 'd.noise', priority: 1, cooldown: 20, tone: 'shaky', when: { trait: 'hyperacusis' },
    text: [
      'Somebody dropped a tray in the cafeteria and I was under the table before I knew I’d moved. Nobody laughed. That was worse.',
      'Train horn at Fuchu-Honmachi. I felt it in my back teeth for an hour.',
      'Earplugs, both, and my hands over them. I still heard the brass band practising across the quad.',
    ] },

  // ── ordinary days ──
  { id: 'd.base.track', cooldown: 16, tone: 'flat', when: NOT_HOME,
    text: [
      'Track at six. Left stride still short. Hisame says better. I’ll believe it when the stopwatch does.',
      'Ran the back straight until the stand was a smudge. The far turn is the quietest place in Fuchu.',
    ] },
  { id: 'd.base.konbini', cooldown: 16, tone: 'flat', when: NOT_HOME,
    text: [
      'The night clerk at the konbini says irasshaimase at about four decibels. I think I’m in love with him.',
      'Onigiri at midnight, eaten on the wall outside the konbini. Tuna mayo. Fine.',
    ] },
  { id: 'd.base.class', cooldown: 16, tone: 'flat', when: { phase: 'program' },
    text: [
      'Japanese literature. We’re reading Sōseki. I understand one word in three and they’re all the sad ones.',
      'Fell asleep in history. Woke up when the chalk squeaked and the whole row turned round.',
    ] },
  { id: 'd.base.room', cooldown: 16, tone: 'flat', when: { all: [KHAN_ROOM, { notFlag: 'khanLeft' }] },
    text: [
      'Khan’s incense set off the smoke alarm again. I put a towel over it and we both got shouted at. Worth it.',
      'Tidied my half of the room. Khan says my desk looks like a coffin. It’s called tidy.',
    ] },
  { id: 'd.base.german', cooldown: 16, tone: 'flat',
    text: [
      'Spoke German to the mirror to check I still can. I can. My accent sounds like the house.',
      'Dreamed in Japanese. I was apologising to someone.',
    ] },
  { id: 'd.base.plain', cooldown: 12, tone: 'flat',
    text: [
      'Grey again. Fine by me.',
      'Nothing happened today. I liked it.',
      'An ordinary day. I’d forgotten they come in that size.',
    ] },
  { id: 'd.base.letter', cooldown: 16, tone: 'flat', when: { not: { hail: 'house' } },
    text: [
      'Wrote to the Akademi again in my best German. Third draft. The first two were rude.',
      'No reply from Bavaria. Carbon copy in the shoebox with the others. The box is getting heavy.',
    ] },
];

// ═════════════════════════ THE VOICE ═════════════════════════
// The house, living in her head: cold, well-bred, maternal in the worst way. It cuts in after
// someone else speaks. Lines with `after` only follow that speaker.

const VOICE = [
  // anyone
  { text: 'Forty-one.' },
  { text: 'Back straight.' },
  { text: 'Count them. You always count them.' },
  { text: 'Released. Say the word.' },
  { text: 'The Weber girl.' },
  { text: 'Nobody asked you to stay.' },
  { text: 'Better. Not good enough.' },
  { text: 'Again.' },
  { text: 'Untidy.' },
  { text: 'Don’t make a scene, Eureka.' },
  { text: 'The blood’s fake. Everyone knows.' },
  { text: 'A vacancy. That’s all you filled.' },
  { text: 'Haltung.' },
  { text: 'Your mother left. Sensible woman.' },
  { text: 'Sit up. Someone might be looking.' },
  { text: 'She asked the codex once. Only once.' },
  { text: 'Thirty-eight. Thirty-nine.', when: { meter: 'stress', gte: 60 } },
  { text: 'Don’t cry in company.', when: { meter: 'stress', gte: 60 } },
  { text: 'You know where the bottom is.', when: { stressTier: 'breaking' } },
  { text: 'One more and I’ll be quiet.', when: { meter: 'alcohol', gte: 40 }, weight: 14 },
  { text: 'They can smell it on you.', when: { meter: 'alcohol', gte: 40 } },
  { text: 'The machine’s still lit.', when: { meter: 'alcohol', gte: 40 } },
  { text: 'There, you see? Shaking.', when: { withdrawal: { gte: 1 } }, weight: 14 },
  { text: 'A drink would fix your hands.', when: { withdrawal: { gte: 1 } } },
  { text: 'Luck.', when: { lastRace: { won: true, recent: 0 } }, weight: 16 },
  { text: 'They’ll forget your name by Sunday.', when: { lastRace: { won: true, recent: 0 } } },
  { text: 'Behind again. Of course.', when: { lastRace: { won: false, recent: 0 } } },
  { text: 'Dead women don’t write back.', when: { flag: 'motherDead' } },
  { text: 'She died at her desk, working. Unlike some.', when: { flag: 'motherDead' } },
  { text: 'Listen. Boots.', when: { flag: 'stairsClue', eq: 'boots' } },
  { text: 'Lilies. Can you smell them?', when: { flag: 'stairsClue', eq: 'lilies' } },
  { text: 'Hum it. You know how it goes.', when: { flag: 'stairsClue', eq: 'humming' } },
  { text: 'Who said you could take up space?', when: { meter: 'worth', lt: 25 } },
  { text: 'Fine. Have it, then.', when: { meter: 'worth', gte: 45 } },
  { text: 'You’re not even listening.', when: { meter: 'worth', gte: 55 }, weight: 16 },

  // after Khan
  { text: 'She does this for all of them.', after: ['khan'] },
  { text: 'Four before you. None of them call her.', after: ['khan'] },
  { text: 'Cutie. She says it to pigeons.', after: ['khan'] },
  { text: 'Loud girls leave. Ask Flora.', after: ['khan'] },
  { text: 'She’ll pack the box again.', after: ['khan'], when: { rstage: 'khan', gte: 2 } },
  { text: 'She’ll get tired of nursing you.', after: ['khan'], when: { rstage: 'khan', gte: 3 } },
  { text: 'She can smell it. She’s choosing not to say.', after: ['khan'], when: { all: [{ rstage: 'khan', gte: 3 }, { meter: 'alcohol', gte: 40 }, { any: [{ flag: 'khanKnowsDrink' }, { suspicion: 'khan', gte: 1 }] }] } },

  // after König
  { text: 'She stood in the corridor. She let them.', after: ['konig'] },
  { text: 'Heiress. Not sister.', after: ['konig'] },
  { text: 'She swore on the oath. Years ago.', after: ['konig'] },
  { text: 'Look up at her. You always will.', after: ['konig'] },
  { text: 'Head of Estate. Kneel.', after: ['konig'], when: { flag: 'motherDead' } },

  // after the others
  { text: 'Her parents ring every night. Yours never had the number.', after: ['caviar'] },
  { text: 'Sorry, sorry. She apologises for you.', after: ['caviar'] },
  { text: 'This week’s hair dye.', after: ['manowar'] },
  { text: 'She’s already bored.', after: ['manowar'] },
  { text: 'Interesting. For now.', after: ['manowar'] },
  { text: 'Everyone stops coming back. She told you.', after: ['flight'] },
  { text: 'She likes the plane better.', after: ['flight'] },
  { text: 'Sweetheart. She calls the seedlings that.', after: ['flora'] },
  { text: 'She mothers everyone. Don’t flatter yourself.', after: ['flora'] },
  { text: 'He said nothing in the hall.', after: ['linder'] },
  { text: 'A debt. You’re a line in his ledger.', after: ['linder'] },
  { text: 'She’s paid to say that.', after: ['trainer'] },
  { text: 'Three years. Then you’re someone else’s problem.', after: ['trainer'] },
  { text: 'She found you in a flowerbed.', after: ['director'] },
  { text: 'A seat went empty. You were nearby.', after: ['director'] },
  { text: 'His face. She can’t look at it.', after: ['grandmother'] },
  { text: 'Their daughter’s shame. Say thank you.', after: ['grandfather'] },
  { text: 'She’s measuring how broken.', after: ['audiologist'] },
  { text: 'They’ll print the one where you look drunk.', after: ['reporter'] },
  { text: 'He turns it down for you. Pity.', after: ['bartender'] },
];

export default {
  events: [...HOLLOW, ...BREAKDOWNS, ...AWAKE, ...DRINKS, ...QUITTING, ...RELAPSE, ...PRAISE],
  castLife: {},
  giftLines: {},
  chatter: {},
  crises: [],
  diary: DIARY,
  voice: VOICE,
  dates: [],
};
