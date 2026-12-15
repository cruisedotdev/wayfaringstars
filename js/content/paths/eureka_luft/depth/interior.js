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
      'The whole stand is on its feet for you.',
      'You wait for it to hit you.',
      '--',
      'It doesn’t. You stand in the winner’s circle with thirty thousand people yelling your name, and you feel nothing at all.',
      { choice: [
        { text: 'Raise a hand to them anyway.', do: { stats: { charisma: 3 } },
          then: ['They roar louder, and it feels like lying to them, so you put it back down.'] },
        { text: 'Stare at the board until it says your name.', do: { m: { worth: 1 } },
          then: ['It says your name. It keeps saying it, in big orange lights, until the photographer gives up on you.'] },
      ] },
      HOLLOW_MARK,
    ],
  },
  {
    id: 'luft.inner.hollow.luck', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: { all: [hollowNow, { notFlag: 'deprLifted' }] },
    title: 'LUCK',
    beats: [
      'You pull up past the post, and before you can feel anything, the voice starts.',
      'voice: Luck.',
      'voice: The favorite missed the start. Two of them tripped on the turn, and you happened to be behind them. Congratulations.',
      'You go back through the race looking for one part you did yourself. You find a few, the gap on the rail, the last 200 meters, but none of it feels like proof.',
      { choice: [
        { text: 'Agree with it. It’s easier.', do: { m: { worth: -1, stress: -2 } },
          then: ['It goes quiet. You don’t feel any better.'] },
        { text: 'Say your splits out loud, every one.', check: { stat: 'intelligence', dc: 300 },
          pass: ['Twelve-four, eleven-nine, eleven-six, eleven-eight, your time for every 200 meters, out loud. Those were your legs, and nobody tripped for those. The voice shuts up.', { do: { m: { worth: 2 } } }],
          fail: ['You lose track around the 600. The voice doesn’t.', { do: { m: { stress: 3 } } }] },
      ] },
      HOLLOW_MARK,
    ],
  },
  {
    id: 'luft.inner.hollow.photo', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: { all: [hollowNow, NOT_HOME] },
    title: 'SMILE',
    beats: [
      'reporter: Lüft-san! Over here! A smile, please, just one!',
      'You do something with your face. You’re not totally sure what.',
      { if: LOUD, then: ['!! His shutter goes off a dozen times a foot from your face.'] },
      'reporter: Ah… maybe a bigger one?',
      'player: That was the big one.',
      'You try anyway. Whatever comes out, he lowers the camera and thanks you very politely. He looks a bit sorry for you.',
      'Next morning the paper runs the girl who came second instead. She’s crying so hard her nose is running, and she still looks happier than you did.',
      { do: { m: { stress: 2 }, add: { hollowWins: 1 } } },
    ],
  },
  {
    id: 'luft.inner.hollow.khan', pool: 'race:after', once: false, cooldown: 4, weight: 6, card: false,
    when: { all: [hollowNow, KHAN_NEAR, { notFlag: 'khanLeft' }] },
    title: 'THE RAIL',
    beats: [
      'khan: (vaulting the rail) Eureka! You magnificent little wretch! Did you see them? The whole stand, on its feet, for you! I fasted three days for this race, and look!',
      'Halfway across the dirt she remembers your ears, and the rest comes out at what she thinks is a whisper.',
      'She hugs you hard enough to lift your boots off the ground, and you just hang there and wait for her to put you down.',
      { if: { any: [{ bond: 'khan', gte: 40 }, { rstage: 'khan', gte: 2 }] }, then: [
        'khan: (stepping back, quietly) Hm…? Ah. You don’t feel a thing, do you, my gloomy one? The whole stand screaming for you, and nothing.',
        'player: I’m fine. I won.',
        'She doesn’t argue. She keeps a hand on your arm all the way to the changing rooms and talks about the girl in position 4 the whole way, so you don’t have to.',
        { do: { bond: { khan: 3 } } },
      ], else: [
        'khan: Say something! Gloat! I’ll even let you insult my mother, just this once!',
        'player: I won.',
        'khan: Goddesses, say it like you mean it! You won, you ungrateful little lump, act like it!',
        'player: Can we go? I want to sit down.',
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
      'Then you put it in the drawer, under your socks.',
      { if: { all: [{ bond: 'khan', gte: 30 }, KHAN_HOME, { notFlag: 'khanLeft' }] }, then: [
        'In the morning it’s back on the desk, facing the room, with a mandarin next to it, and Khan’s at her shelf praying like nothing happened.',
        'khan: Don’t look at me. The goddesses put it there. They were very upset about the socks.',
        'player: Dude. You went through my drawer?',
        'khan: Lovingly! You bled for that, you stubborn little mole. It stays out, or I’ll pin it to your pillow.',
        'You don’t put it away again. She’d only dig it out, and some small, stupid part of you likes that somebody thinks it should be out.',
        { do: { m: { worth: 1 } } },
      ], else: [
        'It stays in the drawer, under the socks.',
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
      'You go down to the showers at eleven, because at eleven they’re empty.',
      { if: LOUD, then: ['!! The water hits the tiles like gravel on a tin roof.'] },
      'You turn it down. Then off. Then you sit down on the floor of the stall with your knees under your chin, wet and freezing, and when you try to stand up, you can’t. You’re not even crying. You just sit there.',
      '--',
      'At midnight someone tries the door and goes away.',
      'At one you finally manage to stand, and you go back up the hall with your teeth chattering and your T-shirt on inside out.',
      { do: { m: { stress: -8, energy: -10, worth: -1 } } },
      BREAK_MARK,
    ],
  },
  {
    id: 'luft.inner.break.floor', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: BREAKING,
    title: 'TILE', sub: 'Three in the morning',
    beats: [
      'You come to on the bathroom floor with your cheek flat on the tile. You don’t remember lying down.',
      'The tile’s cold against your face, and that helps a little, so you stay.',
      'You count the grout lines. At forty-one you stop, fast, because forty-one is the stairs.',
      { choice: [
        { text: 'Get up and go back to bed.', do: { m: { stress: -4, energy: 4 } },
          then: ['You get up slowly, knees first, then hands, then the sink. You don’t sleep, but the bed’s warm.'] },
        { text: 'Stay down until it’s light.', do: { m: { stress: -8, energy: -8 } },
          then: ['The window goes gray, then white. Somebody upstairs flushes and you feel it right up your spine. Then you get up, because people will want the bathroom.'] },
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
      'Behind it are thirty girls talking at once and the clock over the blackboard, louder than all of them, and your hand stays on the handle until the bell goes and the corridor’s empty.',
      '--',
      'You spend second period on a bench behind the gym, watching a crow pick at somebody’s leftover bento, and you don’t think about anything at all.',
      { do: { m: { stress: -6, standing: -1 }, log: 'Skipped class.' } },
      BREAK_MARK,
    ],
  },
  {
    id: 'luft.inner.break.pillow', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: BREAKING,
    title: 'INTO THE PILLOW',
    beats: [
      { if: KHAN_HOME, then: ['For once Khan’s out, and the room’s all yours.'] },
      'You shove your face into the pillow and scream until you run out of breath.',
      { if: { trait: 'hyperacusis' }, then: ['It comes out as almost nothing, feathers and cotton. You can hear the moth on the window better than you can hear yourself.'],
        else: ['You can’t hear it at all. You feel it scrape your throat instead.'] },
      'So you do it again.',
      'Afterwards your throat’s raw and your head is quieter than it’s been all week.',
      { do: { m: { stress: -10, energy: -6 } } },
      BREAK_MARK,
    ],
  },
  {
    id: 'luft.inner.break.khan', trigger: 'turn', once: false, cooldown: 8, chance: 0.4, priority: 20,
    when: { all: [BREAKING, KHAN_ROOM] },
    title: 'FOUND', sub: 'Room 214',
    beats: [
      'Khan comes in from the bath singing, towel on her head, and stops dead in the doorway.',
      'You’re on the floor between the beds with your arms over your head. You don’t know how long you’ve been down there, long enough that your feet have gone to sleep.',
      { if: LOUD, then: ['!! The radiator knocks against the wall behind your head.'] },
      'khan: Oh.',
      'She shuts the door so slowly the latch doesn’t click, which you didn’t know she could do, and sits on the floor across from you, not touching.',
      { if: { bond: 'khan', gte: 40 }, then: [
        'khan: My poor prickly duchess, listen to me. I’m going to hum, very low, the dawn prayer, the boring one. If it hurts, put your hand up and I’ll stop. I swear it on all three of them.',
        'She hums it so quietly you can barely hear it, and after a while your breathing slows down.',
        'player: …Don’t stop.',
        { do: { bond: { khan: 4 }, m: { stress: -12 } } },
      ], else: [
        'khan: I don’t know what to do with you, you impossible creature. Nobody ever wrote a prayer for this! If the goddesses want a finger for you, they can have one. I’m sitting right here, and you can hate me for it later.',
        'She sits there for almost two hours without saying a word, her hair dripping on the floor, until you take your arms off your head.',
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
      'Awake again, and nothing to do at night but listen.',
      { if: KHAN_HOME, then: ['The radiator, the pipes in the wall, a moped going up the road, Khan breathing through her mouth, your own pulse thudding into the pillow.'],
        else: ['The pipes in the wall, a moped going up the road, a fridge somewhere downstairs, your own pulse thudding into the pillow.'] },
      'You try naming them one by one so you can stop listening. It doesn’t work.',
      { choice: [
        { text: 'Get up and walk the corridor.', do: { m: { energy: -4, stress: -3 } },
          then: ['The corridor’s green from the exit sign. You walk it end to end in your socks until the floor stops tilting.'] },
        { text: 'Lie still and wait.', do: { m: { energy: -8 } },
          then: ['The window goes gray at five. You slept maybe twenty minutes, somewhere around four, and it doesn’t count.'] },
        { text: 'Think about the beer machine behind Dormitory B.', if: { all: [{ meter: 'alcohol', gte: 40 }, DORM] }, do: { m: { stress: 2 } },
          then: ['You think about it, the cold can, the clunk, until your mouth waters and you have to get up and drink from the tap instead.'] },
        { text: 'Think about the bottle in your boot.', if: { all: [{ meter: 'alcohol', gte: 40 }, { not: DORM }] }, do: { m: { stress: 2 } },
          then: ['You think about it, the cap coming off, the smell, until you’re sitting on your hands to keep them in bed.'] },
      ] },
      AWAKE_MARK,
    ],
  },
  {
    id: 'luft.inner.awake.stain', trigger: 'turn', once: false, cooldown: 10, chance: 0.3, priority: 15,
    when: { all: [STRAINED, DORM] },
    title: 'THE CEILING', sub: 'Three in the morning',
    beats: [
      'There’s a water stain on the ceiling over your bed. You’ve been staring at it since one.',
      'Training’s at six. You work out how much sleep that leaves, then work it out again, and it’s less every time.',
      'voice: At home the bells go at half past four. You used to be up before them. Soft.',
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
        'khan: (from the other bed, mostly asleep) Stop thinking so loud…',
        'player: You can’t hear me thinking.',
        'khan: The goddesses can, and they’re complaining, at three in the morning! Go to sleep, you noisy little brain..!',
        'You do, eventually, somewhere in the middle of her snoring.',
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
      'The beer machine behind Dormitory B hums on the same note as the fridge in your grandmother’s kitchen, the one you sat beside all that summer.',
      'The first mouthful’s cold enough to hurt your teeth. By the second, you’ve stopped noticing the hum.',
      'You sit on the step with your back against the warm side of the machine, and for twenty minutes nothing is too loud.',
      'You buy one more for the walk back, so it lasts till you’re asleep.',
    ],
  },
  {
    id: 'luft.inner.drink.machine.shaking', pool: 'drink:machine', cooldown: 4, card: false,
    when: { all: [{ withdrawal: { gte: 1 } }, DORM] },
    title: 'BEHIND DORMITORY B',
    beats: [
      'Your hands shake so badly you drop the first coin. It rolls under the machine, and you get down on your knees on the wet concrete to fish it out.',
      'The can drops. You can’t get the tab open.',
      '--',
      'Then you can. Halfway down the can your hands go still, all at once.',
      'You hold them up in the light from the machine. They went still way too fast, and that scares you more than the shaking did.',
      { do: { m: { worth: -1 } } },
    ],
  },
  {
    id: 'luft.inner.drink.machine.worn', pool: 'drink:machine', cooldown: 5, card: false,
    when: { all: [{ meter: 'alcohol', gte: 60 }, DORM] },
    title: 'BEHIND DORMITORY B',
    beats: [
      'Third time down the back stairs in your socks since Sunday, and it’s Wednesday.',
      'The beer button’s worn paler than the others, and a good chunk of that is your thumb.',
      'After a couple of cans you can’t hear much of anything. You don’t go back upstairs until the sky’s going gray over the track.',
    ],
  },
  {
    id: 'luft.inner.drink.room.mug', pool: 'drink:room', cooldown: 4, card: false,
    when: { meter: 'alcohol', lt: 60 },
    title: 'LIGHTS OFF',
    beats: [
      'The bottle’s in one of your boots at the back of the wardrobe, wrapped in an old training top so it doesn’t clink.',
      { if: KHAN_ROOM, then: ['Khan’s up on the roof praying. She’ll be gone forty minutes at least.'] },
      { if: { all: [DORM, LOUD] }, then: ['Three fingers in the toothbrush mug. The radiator stops knocking, or you stop hearing it, and honestly you don’t care which.'],
        else: ['Three fingers in the toothbrush mug. After the second, everything goes a little blurry, and you feel better than you have all day.'] },
      { if: KHAN_ROOM, then: ['When she gets back you’re in bed with your face to the wall and the mug rinsed. She tiptoes, badly, and whispers goodnight to the goddesses, then to you.'] },
    ],
  },
  {
    id: 'luft.inner.drink.room.floor', pool: 'drink:room', cooldown: 4, card: false,
    when: { meter: 'alcohol', gte: 60 },
    title: 'LIGHTS OFF',
    beats: [
      'You don’t bother with the mug anymore.',
      'You sit on the floor against the bed frame and drink straight from the bottle until you can’t feel much of anything.',
      { if: { notFlag: 'deprLifted' }, then: ['voice: There. Isn’t that better?', 'It goes quiet after that. Everything does, even the voice.'],
        else: ['It goes quiet after that. Everything does.'] },
    ],
  },
  {
    id: 'luft.inner.drink.room.morning', pool: 'drink:room', cooldown: 4, card: false,
    when: { withdrawal: { gte: 1 } },
    title: 'LIGHTS OFF',
    beats: [
      'This morning you swore you were done. You swear that most mornings.',
      'The bottle’s still in your boot, where you hid it.',
      'The first swallow burns, the second stops the shaking, and an hour later you can’t remember why stopping mattered so much at breakfast.',
      { do: { m: { worth: -1 } } },
    ],
  },
  {
    id: 'luft.inner.drink.bar.tv', pool: 'drink:bar', cooldown: 4, card: false,
    when: NOT_HOME,
    title: 'THE BAR WITH NO NAME',
    beats: [
      'Six stools and no sign, down an alley in Fuchū you’d walk straight past if you didn’t know it was there.',
      'The bartender turns the TV down when you come in, without being asked. Sumo highlights, on mute.',
      'bartender: The usual.',
      'He doesn’t say it like a question. You can’t remember when you started having a usual, and that scares you a little, and you drink it anyway.',
    ],
  },
  {
    id: 'luft.inner.drink.bar.closing', pool: 'drink:bar', cooldown: 5, card: false,
    when: { all: [{ meter: 'alcohol', gte: 60 }, NOT_HOME] },
    title: 'THE BAR WITH NO NAME',
    beats: [
      'You’re still on your stool at closing. The bartender turns the other five upside down on the bar one at a time, gently, because he figured out about your ears months ago.',
      'He puts a glass of water in front of you and doesn’t pour the last one until you’ve finished it.',
      'bartender: Train or taxi?',
      'player: I live by the track.',
      'bartender: Then walk. Slowly.',
      'Fuchū at two in the morning is as quiet as Tokyo gets, and tonight you can’t even hear that.',
    ],
  },
  {
    id: 'luft.inner.drink.bar.napkin', pool: 'drink:bar', cooldown: 8, card: false,
    when: { all: [{ wins: 'graded', gte: 1 }, NOT_HOME] },
    title: 'THE BAR WITH NO NAME',
    beats: [
      'A girl at the end of the bar keeps looking over. Eventually she comes down with a napkin and a pen.',
      'stranger: Sorry! Are you Eureka Lüft? The racer? My dad’s got your picture up in his shop, right by the register!',
      'player: …Yeah. Hi.',
      'You sign the napkin. Your signature leans hard to the right and comes out twice its normal size.',
      'Tomorrow she’ll tell her dad she met you, and he’ll ask where, and then he’ll know where Eureka Lüft spends her nights.',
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
      'At breakfast your hands shake so much your chopsticks rattle against the bowl.',
      'You put them down. You pick them up again. They rattle.',
      { prompt: 'Your hands won’t stop.', choice: [
        { text: 'Sit on one hand and eat with a spoon.', do: { stats: { willpower: 3 }, m: { stress: 3 } },
          then: ['Nobody says anything. Half of Tracen comes to breakfast straight off a five o’clock session, shaking worse than you.'] },
        { text: 'Tell Hisame you’re sick and go back to bed.', do: { m: { energy: 6, stress: -2 }, bond: { trainer: 1 } },
          then: ['She looks at your hands first, then your face.', 'trainer: Water. A lot of it. Eat something, kid, even if it comes back up.', 'If she’s worked it out, she doesn’t say, and you don’t ask.'] },
        { text: 'Go down to the machine. Just enough to stop the shaking.', do: { m: { alcohol: 6, stress: -6 } },
          then: ['It stops the shaking. It’s not even eight in the morning.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.dry.night', trigger: 'turn', once: false, cooldown: 10, chance: 0.6, priority: 28,
    when: { all: [{ withdrawal: { gte: 1 } }, { dry: { gte: 2, lte: 3 } }] },
    title: 'THE BAD NIGHT', sub: 'One in the morning',
    beats: [
      'You wake at one, soaked through, and the sheets have gone cold under you.',
      { if: LOUD, then: ['!! A moth keeps hitting the window over your bed.', 'Then a fridge somewhere below, and your heart, going way too fast.'],
        else: ['Your heart’s going way too fast. You can feel it in your teeth.'] },
      'One can would fix all of it. You think it again and again, very clearly.',
      { choice: [
        { text: 'Ride it out.', check: { stat: 'willpower', dc: 320 },
          pass: ['Two o’clock. Three. Five. Six, and the light’s gray, and you’re still in bed, and you didn’t go.', { do: { stats: { willpower: 6 }, m: { alcohol: -3, worth: 1 } } }],
          fail: [{ if: DORM, then: ['At half past three you’re on the back stairs in your socks with a fistful of coins.'],
            else: ['At half past three you’re on your knees at the wardrobe, digging the bottle out of your boot.'] }, { do: { m: { alcohol: 8, stress: -6 } } }] },
        { text: 'Wake Khan.', if: KHAN_HOME, req: { any: [{ bond: 'khan', gte: 30 }, { flag: 'khanPact' }] }, do: { bond: { khan: 3 }, m: { stress: -4, alcohol: -3 } },
          then: ['khan: (bolt upright) What? Who? Is it the goddesses? Is it a fire?', 'player: No. Just… talk to me. About anything. Quietly.', 'She talks about her grandmother’s goats until six, in a whisper, every one by name.', 'khan: …and Bat-Erdene ate a whole tent flap and looked me in the eye while he chewed! A heathen goat! Grandmother cut his throat for the spring offering, and I held the bowl. Still awake? Good. Now, his mother…'] },
        { text: 'Go and get it.', do: { m: { alcohol: 8, stress: -8 } },
          then: ['The shaking stops on the second mouthful. You sit there till the sweat dries, then crawl back into bed, and you’re asleep before you’ve pulled the blanket up.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.dry.worst', trigger: 'turn', once: false, cooldown: 6, chance: 0.5, priority: 27,
    when: { any: [{ withdrawal: { gte: 3 } }, { all: [{ withdrawal: 2 }, { dry: { gte: 5 } }] }] },
    title: 'THE WORST OF IT',
    beats: [
      { if: { phase: 'program' }, then: ['You can’t keep anything down. Your pen shakes too much to sign the training sheet, so Hisame signs it for you without a word.'],
        else: ['You can’t keep anything down. Your hand shakes too much to sign for a parcel, so the delivery man signs it himself.'] },
      'Everything tastes of metal.',
      'In the afternoon there’s someone at the end of the corridor in a long gray coat. You blink, and it’s a fire extinguisher.',
      { choice: [
        { text: 'Go to the clinic and tell the truth.', do: { m: { alcohol: -6, stress: -4, energy: 6, worth: 1 } },
          then: ['nurse: When was your last drink?', 'player: …Sunday. No, Saturday. Saturday night.', 'She writes it down, then a lot of other things, and gives you the bed by the window for the afternoon.'] },
        { text: 'Keep going. It has to end.', check: { stat: 'willpower', dc: 360 },
          pass: ['It does end, slowly. By night you can hold a cup without spilling it.', { do: { stats: { willpower: 6 }, m: { alcohol: -4 } } }],
          fail: ['It ends the way it always ends, with a can, standing up.', { do: { m: { alcohol: 10, stress: -8 } } }] },
      ] },
    ],
  },
  {
    id: 'luft.inner.danshu', trigger: 'turn', chance: 0.35, priority: 26,
    when: { all: [{ dry: { gte: 2 } }, { meter: 'alcohol', gte: 50 }, { phase: ['program', 'post'] }, NOT_HOME] },
    title: 'DANSHUKAI', sub: 'A community hall in Fuchū · Tuesday, 7 p.m.',
    beats: [
      'On the noticeboard at the konbini, the all-night convenience store, between a lost cat and a karate class, there’s a photocopied flyer: DANSHUKAI · FUCHŪ BRANCH · TUESDAYS 19:00 · FAMILIES WELCOME.',
      'Danshu means cutting off the drink. A danshukai is a group for quitting, like AA, except everybody uses their real name. Somebody’s torn one phone-number tab off the bottom. Just one.',
      { prompt: 'Tuesday.', choice: [
        { text: 'Go.', then: [
          'The hall smells of floor wax. Twelve men and two women on folding chairs, and an urn of barley tea by the door.',
          'A man stands up, gives his full name and his company, and talks for ten minutes about the night he drove into a rice paddy. His wife sits beside him holding his coat.',
          'The rule is you only talk about yourself. Nobody gives advice.',
          'When it gets to you, the room goes quiet. You’re a foreign girl in a tracksuit, and the next youngest person here is about your dad’s age.',
          { prompt: 'Your turn.', choice: [
            { text: 'Say your name. Your real one.', do: { m: { alcohol: -8, stress: -6, worth: 3 }, flags: { danshukai: true } }, then: [
              'player: Eureka Lüft. I run. I… started in my grandmother’s kitchen, the summer before I came here. Sake, under the sink. Three cups and the whole world turns down, the fridge, the sea, everything. I have a thing with my ears. So. That’s why. I don’t– I don’t know what else you say.',
              'Nobody gasps. A few of them nod.',
              'Afterwards the woman with the coat brings you barley tea in a paper cup and says she hopes to see you next Tuesday.',
              { if: { trait: 'hyperacusis' }, then: ['She talks so softly it doesn’t hurt at all, and you realize she’s been doing that on purpose since you walked in.'] },
            ] },
            { text: 'Shake your head. Just listen.', do: { m: { alcohol: -5, stress: -4, worth: 1 }, flags: { danshukai: true } }, then: [
              'The chair moves on to the next man, and nobody holds it against you.',
              'At the end they stand and read a pledge off a laminated card. You don’t say it out loud. You read along in your head.',
            ] },
          ] },
        ] },
        { text: 'Don’t go.',
          then: ['You don’t go. At seven on Tuesday you’re lying on your bed watching the clock go 7:00, 7:01, 7:02.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.danshu.again', trigger: 'turn', once: false, cooldown: 10, chance: 0.25, priority: 12, card: false,
    when: { all: [{ flag: 'danshukai' }, { dry: { gte: 1 } }, { meter: 'alcohol', gte: 20 }, NOT_HOME] },
    title: 'TUESDAY', sub: 'The community hall in Fuchū',
    beats: [
      'Tuesday, seven o’clock, folding chairs. The man who drove into the rice paddy has been dry nine years, and his voice still shakes when he tells it.',
      { random: [
        ['His wife saves you a chair now, with her handbag on it so nobody else takes it.'],
        ['A new man comes in shaking and sits by the door. You give him your tea. He holds it in both hands the whole hour and never drinks any.'],
        ['You say your name and how many days. It’s a small number. They clap anyway, the polite clap they give everybody, and your face still goes hot.'],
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
        'It doesn’t feel like a miracle this time. You know how easy it is to undo: four minutes and a coin.',
        'You write the number on the inside cover of your diary, under the last one.',
      ], else: [
        'You wake up and your hands are still.',
        'You hold them out over the blanket to check. They stay right where you put them.',
        { if: { all: [LOUD, { any: [DORM, { hail: 'house' }] }] }, then: ['The radiator knocks as loud as ever, and for once it doesn’t make you want anything.'] },
        { if: { all: [LOUD, { not: { any: [DORM, { hail: 'house' }] } }] }, then: ['The building hums as loud as ever, and for once it doesn’t make you want anything.'] },
        { if: { trait: 'silence' }, then: ['The room is silent, the way it always is now, and for once that doesn’t make you want anything.'] },
        { if: KHAN_HOME, then: ['Khan looks round from the shelf in the middle of her prayer.', 'khan: You’re smiling. Why are you smiling? Stop it, you’re frightening the goddesses!', 'player: I’m not smiling.', 'khan: You are! With teeth!'] },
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
        'On the way back from the track you walk past the beer machine behind Dormitory B and realize, halfway past, that you didn’t look at it.',
        'So you go back and look right at it, on purpose, the stupid glowing thing.',
        'It hums. So does the fridge in the common room, and the lights in the gym.',
      ], else: [
        'On the way back from the track you walk past the vending machine on the corner and realize, halfway past, that you didn’t look at it.',
        'So you go back and look right at it, on purpose, the stupid glowing thing.',
        'It hums. So does your fridge, and the lights in the station.',
      ] },
      'It’s just a machine. It sells beer, and you don’t have to buy any.',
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
      'You wake up with the taste still in your mouth and the can still on your desk, half full and gone flat.',
      'You’d been dry for weeks. You were starting to believe it.',
      'voice: There she is.',
      { choice: [
        { text: 'Pour the rest down the sink.', do: { m: { alcohol: -3, worth: 1 } },
          then: ['It glugs down the drain, loud in the quiet. You stand there and listen to all of it go.'] },
        { text: 'It doesn’t matter now. Finish it.', do: { m: { alcohol: 6, worth: -2 } },
          then: ['It’s warm and flat and tastes of nothing. You finish it anyway.'] },
        { text: 'Go and find Flora.', if: { calYear: { lte: 2003 } }, req: { bond: 'flora', gte: 25 }, do: { bond: { flora: 3 }, m: { stress: -4, worth: 1 } },
          then: ['She’s in the greenhouse behind Dormitory B at three in the morning, repotting under a camping lamp. You tell her everything. She doesn’t stop repotting, which makes it easier.', 'flora: Oh, hon. My uncle stopped and started for years, you know. Years! Everybody gave up on him except my mom. Then one spring he just stopped, and it held, and it’s still holding. Hell, I don’t know why that spring and not the others. Pass me the trowel, sweetheart.'] },
      ] },
      RELAPSE_DONE,
    ],
  },
  {
    id: 'luft.inner.relapse.again', trigger: 'turn', once: false, cooldown: 4, priority: 60,
    when: { all: [{ flag: 'relapsePending' }, { any: [{ rstage: 'khan', lt: 3 }, APART] }, { flag: 'relapses', gte: 2 }] },
    title: 'AGAIN, AGAIN',
    beats: [
      'You knew how this would go. You knew on the way down the stairs, with the coins already warm in your hand.',
      { if: { flag: 'relapses', gte: 3 }, then: ['You’ve lost count of the times now. It’s all in the diary.'] },
      'voice: You were always going to. At least sit up straight while you do it.',
      { choice: [
        { text: 'Start counting again from one.', req: { meter: 'worth', gte: 25 }, lockText: 'One. As if you’ll ever get to two.',
          do: { stats: { willpower: 4 }, m: { alcohol: -3, worth: 1 } },
          then: ['One. You write it on the inside cover under all the others, and underline it twice.'] },
        { text: 'Stop pretending you were ever going to stop.', do: { m: { worth: -2, stress: -4 } },
          then: ['For one evening it’s a relief, not pretending.'] },
        { text: 'Go to the hall on Tuesday.', if: { flag: 'danshukai' }, do: { m: { alcohol: -4, stress: -2 } },
          then: ['You say your name and the number of days, which is zero. The rice-paddy man nods at you, same as he nods at everybody.'] },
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
      'The Director’s leaning on the rail in her long coat, eating a meat bun out of a paper bag, watching your last lap.',
      'director: Aha! Ms. Germany! That last 200, dearie! Did you see Hisame-san’s face? She nearly smiled!',
      'director: I knew at the gates, you know! Two in the morning, you sick in my flowerbed, all over my poor pansies, and I thought, aha, now that’s a runner of the very highest calibration!',
      { prompt: 'She’s beaming at you.', choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Firm ground. Anyone could have run it.',
          do: { m: { worth: 2, stress: -3 }, add: { complimentTaken: 1 } },
          then: ['player: Thank you. I-I worked for it.', 'director: You did! Write that down somewhere, dearie. In pen!'] },
        { text: '“The ground was firm. Anyone could have run that.”', do: { m: { worth: -1 } },
          then: ['director: Anyone! Pfft! Anyone was in the canteen having curry, dearie. You were out there.', 'She’s off to bother someone else before you can argue.'] },
        { text: 'Nod, and go back to the gate.', do: { stats: { willpower: 2 } },
          then: ['She waves the whole paper bag at you all the way down the back straight.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.praise.ono', pool: 'therapy', once: true, priority: 3, card: false,
    when: { meter: 'adaptation', gte: 20 },
    title: 'THE CURVE', sub: 'The audiology clinic',
    beats: [
      'audiologist: Look. Your tolerance curve from your first week, and today’s.',
      '~ The curve is a graph of how loud a sound can get before it hurts you.',
      'She lays one printout over the other and holds them up to the window. The new line sits higher all the way across.',
      'audiologist: I didn’t do that, Eureka. Neither did the pink noise. You came in here every single week and sat in that booth when you didn’t want to. You hated it. You came anyway. That’s you.',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Say thank you. Come on. ...No.',
          do: { m: { worth: 2, stress: -2 }, add: { complimentTaken: 1 } },
          then: ['player: …Thank you. It was me.', 'audiologist: It was. I’m writing that in your file, in those words.'] },
        { text: '“It’s the machine.”', do: { m: { adaptation: 2 } },
          then: ['audiologist: The machine is a speaker and a dial, Eureka. It doesn’t drag itself out of bed to come here.', 'She lets it go, and leaves the printouts in your hands.'] },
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
      'A first-year is waiting by your locker with a racing paper folded open at your photo, holding it in both hands.',
      '“Lüft-senpai! I watch all your races! The way you come off the far turn, the whole first year’s copying it! Badly! But we’re all copying it!”',
      'Senpai is what the younger girls call the older ones. She bows so fast she nearly cracks her head on the locker door.',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Copying you. Goddesses help her. …Don’t.',
          do: { m: { worth: 2 }, stats: { charisma: 3 }, add: { complimentTaken: 1 } },
          then: ['player: Thank you. Seriously. Come to the track at six and I’ll show you the left hand. Everybody gets that bit wrong.', 'She squeaks and runs off to tell someone.'] },
        { text: '“Copy someone better.”', do: { m: { worth: -1 } },
          then: ['Her whole face drops, ears and all. She bows again, smaller this time, and goes.', 'You stand there with the locker open until the bell goes, feeling like the worst person in the building.'] },
        { text: '“Your left hand will be wrong. Everyone’s is.”', do: { stats: { charisma: 2 } },
          then: ['She nods very seriously and writes it on her arm in pen.'] },
      ] },
    ],
  },
  {
    id: 'luft.inner.praise.reporter', pool: 'race:after', once: true, weight: 8, card: false,
    when: { all: [{ lastRace: { placeLte: 3, recent: 0 } }, NOT_HOME] },
    title: 'A FEW WORDS', sub: 'The mixed zone',
    beats: [
      'The mixed zone is the fenced-off walkway where the press waits to shout questions at you.',
      'reporter: Lüft-san! That was a beautiful run! A lot of people wrote you off when you got here, the girl with the bad ears and all that. How does it feel to prove them wrong?',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Proved them wrong? Not yet you haven’t.',
          do: { m: { worth: 2, renown: 30 }, add: { complimentTaken: 1 } },
          then: ['player: It feels good. I earned it.', 'He writes it down word for word. Next morning it’s the headline, and you read it four times in the konbini without buying the paper.'] },
        { text: '“Ask me when I’ve won something that matters.”', do: { m: { renown: 20 } },
          then: ['He likes that even better. It runs as THE DUCHESS IS NOT SATISFIED, in letters as tall as your hand.'] },
        { text: 'Walk past him.', do: { m: { stress: 2 } },
          then: [{ if: LOUD, then: ['!! His shutter fires six times at your back as you go.'],
            else: ['His camera clicks six times at your back, and you don’t turn around.'] }] },
      ] },
    ],
  },
  {
    id: 'luft.inner.praise.hisame', pool: 'train', once: true, priority: 2, card: false,
    when: { all: [{ bond: 'trainer', gte: 30 }, { phase: 'program' }] },
    title: 'SPLITS', sub: 'The back straight',
    beats: [
      'Hisame clicks the stopwatch, looks at it, and clicks it again to make sure it isn’t broken.',
      'trainer: That’s good.',
      'She’s never once said that before. She lets the stopwatch drop back on its string and looks off at the stand.',
      'trainer: Don’t make it weird, kid.',
      { choice: [
        { text: 'Accept the compliment.', req: { meter: 'worth', gte: 35 }, lockText: 'Say anything and she’ll take it back.',
          do: { m: { worth: 2 }, bond: { trainer: 3 }, add: { complimentTaken: 1 } },
          then: ['player: It is good.', 'trainer: Yeah. Cool.', 'Neither of you says anything else all session. It’s the best session of the month.'] },
        { text: '“It’ll be bad again tomorrow.”', do: { stats: { willpower: 2 } },
          then: ['trainer: Probably. Today it was good. Both go in the book.'] },
        { text: 'Ask for another rep.', do: { stats: { stamina: 3 }, m: { energy: -6 } },
          then: ['trainer: …Fine. Again.', 'It’s slower. She writes it down next to the good one without a word, and she’s trying not to look pleased that you asked.'] },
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
    text: 'Room 214. My roommate is Agnes Khan. She has a drum on a nail over her bed and says she plays it at five every morning for the goddesses, like that’s a normal first-day thing to say. I’m going to die here. At least nobody here reads German.' },
  { id: 'd.firstwin', priority: 85, once: true, when: { all: [{ flag: 'firstWin' }, won] },
    text: (ctx) => (ctx.game.state.flags.hollowWin === ctx.game.state.absTurn
      ? 'First win. My name went up on the board and I stood there waiting to feel something. Still waiting. Everybody said congratulations. I said thanks. I don’t know what’s wrong with me.'
      : 'First win..! For one second at the line I couldn’t hear anything yet, it was just me and my legs, and I want that second back so bad. More than a drink. Didn’t think I’d ever write that.') },
  { id: 'd.knighted', priority: 84, once: true, tone: 'warm', when: { flag: 'knighted' },
    text: (ctx) => (ctx.game.state.flags.selfKnighted
      ? 'Bought brass spurs in Fuchū and put them on my own boots on the bench outside. Ritterin Eureka. Knight. Nobody back home was going to say it, so I said it, and a man walking his dog stared at me.'
      : 'Silver spurs from Bavaria, with a card. Three words if you count the Z. Ritterin Eureka. Z. I slept with it under my pillow like a little kid. I’ve got nobody to tell, so I’m telling you, diary. Pathetic. I don’t care.') },
  { id: 'd.mother', priority: 95, once: true, tone: 'dark', when: { flag: 'motherDead' },
    text: 'Spießkönig is dead. Heart attack at her desk, in the study she took the clock out of for me. Fifty-two. I almost wrote Mutter just now, Mother, like she was mine. She wasn’t. She was just the only one who acted like it, and the last real thing I said to her face was that I’m not her daughter.' },
  { id: 'd.mother.better', priority: 15, once: true, tone: 'dark', when: { flag: 'motherDead' },
    text: 'A girl in the cafeteria pushed her chair in with her foot, which S. always told us never to do, and I had to go sit in the stairwell for twenty minutes. It was a chair. I cried over a chair.' },
  { id: 'd.mother.letter', priority: 16, once: true, tone: 'dark', when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.letter' }] },
    text: 'Read her letter again. “Your left hand is still lazy at the turn.” Fixed it today. Took the whole session. There’s nobody to tell who’d care, so I’m telling her, in here.' },
  { id: 'd.sletter', priority: 70, once: true, tone: 'warm', when: { seen: 'luft.y2.letter' },
    text: 'S. wrote to me. Lazy left hand at the turn, fix it, proud of you, in that order. Not crying over a letter from the woman who let them throw me out. …Cried a little.' },
  { id: 'd.truce', priority: 80, once: true, tone: 'warm', when: { flag: 'konigTruce' },
    text: 'Sat with Z. on her bed till the birds started. She said four sentences all night and I didn’t say any. My shoulder still feels warm where it touched hers, which is stupid, that was hours ago.' },
  { id: 'd.war', priority: 80, once: true, tone: 'flat', when: { flag: 'konigWar' },
    text: 'Told Z. I want her crown. She made me say it twice. My hands didn’t start shaking till I got back to my room. They’re still going. Good. I meant it.' },
  { id: 'd.oathRevoked', priority: 82, once: true, tone: 'dark', when: { flag: 'oathRevoked' },
    text: 'House paper, with the crest. “The oath of Spießkönig ends with Spießkönig.” Then her whole title typed underneath. She could have just written Z. She always used to just write Z.' },
  { id: 'd.oathRenewed', priority: 81, once: true, tone: 'warm', when: { flag: 'oathRenewed' },
    text: 'Z. is keeping the oath. I read it in the corridor and my legs went and I sat on the floor, and a second-year stepped right over me. She’s keeping it.' },
  { id: 'd.khan.together', priority: 85, once: true, tone: 'warm', when: { rstage: 'khan', gte: 3 },
    text: 'Khan. I’ve started this line four times. She’s asleep, quiet for once in her whole life, and I’m lying here listening to her breathe. I could do it all night. Disgusting. I’m leaving it in.' },
  { id: 'd.khan.steady', priority: 84, once: true, tone: 'warm', when: { rstage: 'khan', gte: 4 },
    text: '“Steady,” she calls us now. I didn’t argue. I’m too happy to argue. That’s new.' },
  { id: 'd.khan.rejected', priority: 75, once: true, tone: 'dark', when: { flag: 'khanRejected' },
    text: 'She said I only love the noise she makes because it drowns out the other noise. She said it so gently. I wanted her to laugh at me. “Hate me properly for a while.” I’m trying.' },
  { id: 'd.rockbottom', priority: 92, once: true, tone: 'dark', when: { flag: 'rockBottom', gte: 1 },
    text: 'Hospital. Different city, same ceiling tiles as Munich. Khan slept in the chair with her shoes on and a fresh bandage on her hand, and got told off three times for praying too loud. I can’t write the rest yet. I’m sorry.' },
  { id: 'd.overload', priority: 93, once: true, tone: 'flat', when: { flag: 'overload' },
    text: 'Nothing. The radiator’s knocking, I can see the pipe jump, and I can’t hear it. Khan’s mouth keeps moving. I should be scared out of my mind. I slept nine hours straight.' },
  { id: 'd.adapted', priority: 80, once: true, tone: 'warm', when: { flag: 'adapted' },
    text: 'Slept through the radiator. All night! It’s still knocking, I checked, I just didn’t wake up for it. Dr. Ono’s going to be unbearable. I’m going to let her.' },
  { id: 'd.linderRecalled', priority: 78, once: true, tone: 'dark', when: { flag: 'linderRecalled' },
    text: 'Linder’s gone, recalled to Bavaria because of me. Note in my shoe locker: write your name larger. I wrote it across a whole page. It looks like a kid’s homework.' },
  { id: 'd.footsteps', priority: 76, once: true, tone: 'shaky', when: { flag: 'footstepsHeard' },
    text: 'Footsteps behind me on the east stairs tonight, and nobody there. I counted the steps all the way up to make sure I was at Tracen and not home. Twenty-six. Counted three times. Sleeping with the light on.' },
  { id: 'd.beatKonig', priority: 82, once: true, tone: 'warm', when: { flag: 'beatKonig', gte: 1 },
    text: 'I finished ahead of Z.! She found me after, still in her silks, and for a second I didn’t know if she’d hit me or hug me. I’d have taken either. She did neither. I’m still shaking.' },
  { id: 'd.expelled', priority: 90, once: true, tone: 'flat', when: { flag: 'expelled' },
    text: 'Out of the Program. Room above a noodle shop in Fuchū, with an extractor fan under my bed that runs till two. Hisame called me the most stubborn pain in the ass she ever put a stopwatch on. Put it on my gravestone.' },
  { id: 'd.graduate', priority: 88, once: true, tone: 'warm', when: { all: [{ phase: 'post' }, { notFlag: 'expelled' }] },
    text: 'Graduated. Seat 7, three years, done. The Director called me dearie in front of the whole hall and told everybody I came in through her flowerbed. Everybody laughed. So did I.' },
  { id: 'd.hail.house', priority: 87, once: true, tone: 'flat', when: { hail: 'house' },
    text: 'Home. Two bells at half past four. I was awake at ten past, waiting for them like I’m still twelve. Nobody here knows how to look at me yet. Neither do I.' },
  { id: 'd.hail.tracen', priority: 87, once: true, tone: 'warm', when: { hail: 'tracen' },
    text: 'Sewed the Tracen crest onto my silks over the old one. Stabbed my thumb about a hundred times. The stitches are terrible. It’ll hold.' },
  { id: 'd.hail.free', priority: 87, once: true, tone: 'flat', when: { hail: 'free' },
    text: 'Plain white silks, one teal line at the collar. Everybody keeps asking whose racer I am. Mine. It still sounds made up out loud.' },
  { id: 'd.relapse', priority: 70, cooldown: 4, tone: 'dark', when: { flag: 'relapsePending' },
    text: [
      'Drank. After all of that. I had the dry days crossed off on the calendar in red pen. It’s under the bed now.',
      'Started again. Four minutes to undo weeks, and two of those were the walk.',
      'I almost wrote “slipped.” Nobody slips down two flights of stairs and feeds coins into a machine. I walked there.',
    ] },
  { id: 'd.otherside', priority: 72, cooldown: 6, tone: 'warm', when: { flag: 'otherSideNew' },
    text: (ctx) => ((ctx.game.state.flags.otherSide || 0) >= 2
      ? 'Three months dry again. I know how it goes now, the shakes, the bad nights, all of it, and I really wish I didn’t.'
      : 'Three months dry..! My hands stopped shaking on Tuesday and I didn’t notice till Thursday.') },
  { id: 'd.danshukai', priority: 74, once: true, tone: 'warm', when: { flag: 'danshukai' },
    text: 'Went to a Danshukai thing in Fuchū. Folding chairs, barley tea, twelve men and two wives. Everybody says their real name. I said mine. Nobody said Duchess.' },
  { id: 'd.compliment', priority: 60, once: true, tone: 'warm', when: { flag: 'complimentTaken', gte: 1 },
    text: 'Said thank you today. Just thank you, no but, no it was luck. Then I hid in the bathroom for ten minutes because my face was hot. Still counts.' },
  { id: 'd.hollow.third', priority: 66, once: true, tone: 'flat', when: { all: [hollowNow, { flag: 'hollowWins', gte: 3 }] },
    text: 'Another win. I’ve started a list in the back of this book, every win, and next to each one what I felt. That column’s empty.' },
  { id: 'd.y2', priority: 40, once: true, tone: 'flat', when: { programYear: 2, turn: 0 },
    text: '2003. Still here! Khan says the goddesses arranged it personally, because she fasted all of December to make sure. I passed my year review. I’m going with the review.' },
  { id: 'd.akademi', priority: 60, once: true, tone: 'warm', when: { flag: 'akademiNoticed' },
    text: 'A handwritten letter from the headmistress herself. “The Institute remembers its squires, even the inconvenient ones.” So I’m an inconvenient one, officially, in her handwriting. It went in the shoebox.' },
  { id: 'd.flora.gone', priority: 35, once: true, tone: 'flat', when: { all: [{ met: 'flora' }, { calYear: { gte: 2004 } }] },
    text: 'Flora’s gone, to her aunt’s nursery in Chiba. The greenhouse light was off at three this morning. I didn’t know I looked for it every night.' },

  // ── a race this turn ──
  { id: 'd.hollowwin', priority: 58, cooldown: 4, tone: 'flat', when: hollowNow,
    text: [
      'Won the {race}. Felt nothing. Checked the board twice to make sure it was my name.',
      'Another win. Luck, probably. I looked for the good part and couldn’t find it. Ate dinner anyway.',
      'First. They all stood up and cheered, and I just watched them.',
    ] },
  { id: 'd.win', priority: 55, cooldown: 4, tone: 'warm', when: { all: [won, notHollow] },
    text: [
      'Won the {race}..! Wrote it in German and again in Japanese so both halves of me get the news.',
      'Won! The noise came after, like always, but today I stood in it on purpose.',
      'Won. Ate a whole dinner, seconds even. Slept eight hours. Best entry ever.',
    ] },
  { id: 'd.loss.konig', priority: 52, cooldown: 8, tone: 'dark', when: { lastRace: { lostTo: 'konig', recent: 0 } },
    text: 'Lost to Z. Sapphire and gold the whole way, getting smaller. I could hear her boots over the entire stand, every step.' },
  { id: 'd.loss', priority: 50, cooldown: 4, tone: 'flat', when: lost,
    text: [
      '{place} in the {race}. Stared at backs the whole straight.',
      'Lost. I don’t even remember most of the race.',
      '{place}. Hisame wrote three things in her notebook and wouldn’t show me any. I’m guessing none said “great job.”',
    ] },

  // ── the drink ──
  { id: 'd.wd3', priority: 44, cooldown: 6, tone: 'shaky', when: { withdrawal: 3 },
    text: [
      'The worst of it, supposedly. Can’t keep food down. My pen’s shaking so bad this looks like Khan’s handwriting.',
      'Saw somebody at the end of the corridor in a gray coat. It was a fire extinguisher. I think. Didn’t check.',
    ] },
  { id: 'd.wd2', priority: 43, cooldown: 6, tone: 'shaky', when: { withdrawal: 2 },
    text: (ctx) => {
      const s = ctx.state;
      const loud = s.traits.includes('hyperacusis');
      return [
        loud && (inDorm(s) || inHouse(s))
          ? 'Bad. The radiator’s in my teeth, and I can’t turn it down the usual way, because the usual way is the problem.'
          : 'Bad. Can’t hold the pen still. Can’t hold anything still.',
        ...(loud && inDorm(s) ? ['Didn’t sleep. Sheets soaked. I can hear the machine behind Dorm B from up here. I can’t, it’s two flights down and round the back. I can.'] : []),
        ...(loud && inHouse(s) ? ['Didn’t sleep. Sheets soaked. I can hear Frau Pichler pulling the kiosk shutter down in the village. I can’t, it’s 2 kilometers away. I can.'] : []),
        'Lost count of the days. Writing so my hands have something to hold.',
      ];
    } },
  { id: 'd.wd1', priority: 42, cooldown: 6, tone: 'shaky', when: { withdrawal: 1 },
    text: (ctx) => [
      'Handwriting’s bad today. Hands.',
      ...(ctx.state.time.phase === 'program' ? ['Sweats at lunch. Told Hisame I had a cold. She looked at my hands instead of my nose. I’m going to pretend she believed me.'] : []),
    ] },
  { id: 'd.wd1.khan', priority: 42, cooldown: 12, weight: 5, tone: 'shaky', when: { all: [{ withdrawal: 1 }, KHAN_NEAR] },
    text: 'Spilled my tea twice at dinner. Khan asked if I was cold and put her scarf on me. I said yes.' },
  { id: 'd.drunk.heavy', priority: 39, cooldown: 4, tone: 'dark', when: { all: [{ dry: 0 }, { meter: 'alcohol', gte: 75 }] },
    text: [
      'cant find the line',
      'When I drink, the house stops talking in my head. Writing that down so tomorrow I can’t pretend I don’t know why I do it.',
      'Counted the stairs on the way up. Wrong number. Counted again. Still wrong. Good.',
    ] },
  { id: 'd.drunk', priority: 38, cooldown: 4, tone: 'shaky', when: { all: [{ dry: 0 }, { meter: 'alcohol', gte: 40, lt: 75 }] },
    text: (ctx) => [
      inDorm(ctx.state) || inHouse(ctx.state) ? 'quiet now. good. the radiator can be somebody elses problem' : 'quiet now. good. the fridge can be somebody elses problem',
      'Two cans. Everything got quieter and I could finally hear myself think, and I didn’t like what I was thinking, so, a third.',
      'dont read this tomorrow',
      'Grandmother’s cabinet had better sake than this. I don’t miss that house. I miss the cabinet.',
    ] },
  { id: 'd.dry.long', priority: 24, cooldown: 16, tone: 'warm', when: { all: [{ dry: { gte: 8 } }, { meter: 'alcohol', gte: 1, lt: 60 }] },
    text: (ctx) => [
      inDorm(ctx.state) ? 'Walked past the machine behind Dorm B. It’s just a machine. It hums. So does the fridge.'
        : inHouse(ctx.state) ? 'Walked past Frau Pichler’s kiosk by the station. It’s just a kiosk. She waved and I waved back with both hands empty.'
        : 'Walked past the machine on the corner. It’s just a machine. It hums. So does the fridge.',
      'Dry long enough that I count it in weeks now. Dr. Ono would make a graph.',
    ] },
  { id: 'd.dry.early', priority: 22, cooldown: 10, tone: 'flat', when: { all: [{ dry: { gte: 2, lte: 5 } }, { meter: 'alcohol', gte: 25, lt: 60 }] },
    text: 'Nothing to drink today. Nothing yesterday. Not writing anything about tomorrow until it happens.' },
  { id: 'd.dry.early.khan', priority: 22, cooldown: 10, tone: 'flat', when: { all: [{ dry: { gte: 2, lte: 5 } }, { meter: 'alcohol', gte: 25, lt: 60 }, KHAN_NEAR] },
    text: 'Dry again today. My hands shook at dinner and Khan made me drink half her milk tea because she thinks I’m always cold. I let her.' },

  // ── stress, mornings ──
  { id: 'd.breaking', priority: 36, cooldown: 4, tone: 'dark', when: { stressTier: 'breaking' },
    text: [
      'Can’t.',
      'Everything’s too loud and nothing’s happening.',
      'Writing it down is supposed to make it smaller. It didn’t.',
      'Sat on the shower floor till the water ran cold. Then a while longer.',
    ] },
  { id: 'd.stairs.lilies', priority: 35, cooldown: 16, tone: 'dark', when: { all: [{ morning: 'stairs' }, { flag: 'stairsClue', eq: 'lilies' }] },
    text: 'Lilies again. Woke up and smelled my own wrist to make sure it was a dream.' },
  { id: 'd.stairs.humming', priority: 35, cooldown: 16, tone: 'shaky', when: { all: [{ morning: 'stairs' }, { flag: 'stairsClue', eq: 'humming' }] },
    text: (ctx) => (khanHome(ctx.state)
      ? 'I almost had the tune. Hummed it into the pillow so Khan wouldn’t hear, and lost it by breakfast.'
      : 'I almost had the tune. Hummed it into the pillow, and lost it by breakfast.') },
  { id: 'd.stairs.boots', priority: 35, cooldown: 16, tone: 'dark', when: { all: [{ morning: 'stairs' }, { flag: 'stairsClue', eq: 'boots' }] },
    text: 'Steel on stone behind me again. Every girl at the Institute wears those boots. It could’ve been anyone.' },
  { id: 'd.stairs', priority: 34, cooldown: 6, tone: 'dark', when: { morning: 'stairs' },
    text: ['Forty-one again. Woke up on thirty-nine.', 'The hand on my back again. I almost turned around this time.'] },
  { id: 'd.strained', priority: 26, cooldown: 6, tone: 'flat', when: { stressTier: 'strained' },
    text: [
      'Awake at three. Awake at four. I know every noise this building makes by now, down to the girl upstairs who grinds her teeth.',
      'Lay awake listening to the pipes. I could tell you which room flushed.',
      'Tired. Not sleepy, tired. Sleep doesn’t fix this kind.',
    ] },
  { id: 'd.injured', priority: 18, cooldown: 8, tone: 'flat', when: { injured: true },
    text: 'Leg strapped. The others go to the track at six and I lie here listening. I can tell who’s who by their feet now.' },
  { id: 'd.debt', priority: 16, cooldown: 10, tone: 'dark', when: { meter: 'debt', gte: 50000 },
    text: 'I owe {debt}. Wrote it on my wrist in pen so I’d stop pretending. It washed off in the shower.' },
  { id: 'd.broke', priority: 14, cooldown: 10, tone: 'flat', when: { money: { lt: 3000 } },
    text: '{money} to my name. Rice and furikake, the seaweed sprinkles. I’ve eaten worse in nicer houses.' },

  // ── self-worth ──
  { id: 'd.worth.low', priority: 12, cooldown: 10, tone: 'dark', when: { meter: 'worth', lt: 12 },
    text: [
      'Nothing worth writing. That covers it.',
      'Somebody asked me to sit with them at lunch and I said I’d eaten. I hadn’t. I don’t know why I do that.',
      'The house was right to let me go. I wrote it down to see if it looks true. It does.',
    ] },
  { id: 'd.voice.house', priority: 11, cooldown: 14, tone: 'dark', when: { meter: 'worth', lt: 25 },
    text: 'The house talked in my head all through dinner. I finished my rice anyway, out of spite.' },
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
      'Khan swapped our pillows because hers is “more devout.” It smells like incense. I’m not giving it back.',
      'She holds my hand under the cafeteria table when it gets loud. She doesn’t look at me while she does it.',
      'Woke at five to her humming the prayer, really low, instead of the drum. For me. Best alarm I’ve ever had.',
    ] },
  { id: 'd.tape', priority: 5, cooldown: 30, tone: 'warm', when: { all: [{ flag: 'khanTape' }, { notTrait: 'silence' }] },
    text: 'Played Khan’s tape again. Side A. She coughs at about minute twenty-two, under the blanket, and I wait for it every time. I’m so stupid about her.' },
  { id: 'd.khan.something', priority: 5, cooldown: 14, tone: 'warm', when: { all: [{ rstage: 'khan', eq: 2 }, KHAN_ROOM] },
    text: [
      'Khan wasn’t in the room when I got back and I noticed. I’ll be annoyed about that later.',
      'She hummed the prayer this morning instead of drumming it. Probably hurt her wrist. Probably.',
    ] },
  { id: 'd.silence', priority: 5, cooldown: 16, tone: 'flat', when: { trait: 'silence' },
    text: 'It’s so quiet. I keep touching things to check they’re still there.' },
  { id: 'd.silence.khan', priority: 5, cooldown: 16, tone: 'warm', when: { all: [{ trait: 'silence' }, { flag: 'signLanguage' }, KHAN_NEAR] },
    text: 'Khan signed good morning. I signed it back wrong and it meant something filthy. She was thrilled! She’s been signing it at me all day.' },
  { id: 'd.khan.annoy', priority: 4, cooldown: 14, tone: 'flat', when: { all: [KHAN_ROOM, { rstage: 'khan', lt: 2 }, { notFlag: 'khanLeft' }] },
    text: [
      'Five a.m. drum again. One day I’m going to drown that thing in the bath. Note for the police: she had it coming.',
      'Khan called me a “damp little thundercloud” today. New one! I’m writing them all down for the trial.',
    ] },
  { id: 'd.konig', priority: 3, cooldown: 20, tone: 'flat', when: { all: [{ met: 'konig' }, { any: [{ phase: 'program' }, { hail: 'house' }] }] },
    text: [
      'Passed Z. in the corridor. She nodded. With us that counts as a conversation.',
      'Z. slowed down on the stairs so her boots wouldn’t be behind me. Or I made that up because I wanted it.',
    ] },
  { id: 'd.flora', priority: 3, cooldown: 24, tone: 'warm', when: { all: [{ bond: 'flora', gte: 20 }, { calYear: { lte: 2003 } }] },
    text: 'Greenhouse at three. Flora didn’t ask anything. She handed me a seedling tray and the night went by.' },
  { id: 'd.linder', priority: 3, cooldown: 24, tone: 'warm', when: { all: [{ met: 'linder' }, { notFlag: 'linderRecalled' }, { notFlag: 'linderStopped' }, { any: [{ phase: 'program' }, { hail: 'house' }] }] },
    text: 'Linder’s notebook: three numbers and “better.” From him that’s a lot.' },

  // ── the year ──
  { id: 'd.snow', priority: 2, cooldown: 20, tone: 'warm', when: { month: [1, 2] },
    text: 'Snow overnight. Everything’s so quiet. I want it to snow forever..!' },
  { id: 'd.sakura', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ month: 4 }, NOT_HOME] },
    text: 'Cherry blossom parties all down the river, drums and karaoke machines on extension cords. I went the long way, through the cemetery.' },
  { id: 'd.tsuyu', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ month: 6 }, NOT_HOME] },
    text: 'Rainy season. Rain on the window all night, the same note every time. I can live with a sound that doesn’t change.' },
  { id: 'd.cicadas', priority: 2, cooldown: 20, tone: 'shaky', when: { all: [{ month: [7, 8] }, { trait: 'hyperacusis' }, NOT_HOME] },
    text: 'Cicadas. Every tree in Tokyo sounds like a dentist’s drill. My teeth hurt.' },
  { id: 'd.typhoon', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ month: 9 }, NOT_HOME] },
    text: (ctx) => (khanHome(ctx.state)
      ? 'Typhoon. The shutters banged all night. Khan stood at the window and cheered for it, and said it was the goddesses come to drown the heathens in Shinjuku.'
      : 'Typhoon. The shutters banged all night. I lay there and let them.') },
  { id: 'd.autumn', priority: 2, cooldown: 20, tone: 'flat', when: { month: [10, 11] },
    text: (ctx) => (inDorm(ctx.state) || inHouse(ctx.state)
      ? 'Cold enough for the radiator to start knocking again. Welcome back, you bastard.'
      : 'Cold enough for the kerosene heater. It ticks when it warms up. Welcome back, you bastard.') },
  { id: 'd.yearend', priority: 2, cooldown: 20, tone: 'flat', when: { all: [{ turn: 23 }, NOT_HOME] },
    text: 'Last page of the year. Every temple in Tokyo rings a hundred and eight times tonight, one for each bad desire or something. I’ve already started counting.' },
  { id: 'd.noise', priority: 1, cooldown: 20, tone: 'shaky', when: { trait: 'hyperacusis' },
    text: [
      'Somebody dropped a tray in the cafeteria and I was under the table before I knew I’d moved. Nobody laughed. I wish they had.',
      'Train horn at Fuchū-Honmachi. Felt it in my back teeth for an hour.',
      'Earplugs, both, and my hands over them. I still heard the brass band practicing across the quad.',
    ] },

  // ── ordinary days ──
  { id: 'd.base.track', cooldown: 16, tone: 'flat', when: NOT_HOME,
    text: [
      'Track at six. Left stride still short. Hisame says better. I’ll believe it when the stopwatch says so.',
      'Ran the back straight over and over. The far turn’s the quietest place in Fuchū.',
    ] },
  { id: 'd.base.konbini', cooldown: 16, tone: 'flat', when: NOT_HOME,
    text: [
      'The night guy at the konbini, the 24-hour shop, says irasshaimase, welcome, so quietly it’s practically a whisper. I think I’m in love with him.',
      'Onigiri at midnight, the triangle rice balls, eaten on the wall outside the konbini. Tuna mayo. Fine.',
    ] },
  { id: 'd.base.class', cooldown: 16, tone: 'flat', when: { phase: 'program' },
    text: [
      'Japanese literature. We’re reading Sōseki, some old novelist. I understand one word in three and they’re all the sad ones.',
      'Fell asleep in history. Woke up when the chalk squeaked and the whole row turned around.',
    ] },
  { id: 'd.base.room', cooldown: 16, tone: 'flat', when: { all: [KHAN_ROOM, { notFlag: 'khanLeft' }] },
    text: [
      'Khan’s incense set off the smoke alarm again. I put a towel over it and we both got yelled at. Worth it.',
      'Tidied my half of the room. Khan says my desk looks like a coffin. It’s called tidy, Khan!',
    ] },
  { id: 'd.base.german', cooldown: 16, tone: 'flat',
    text: [
      'Spoke German to the mirror to check I still can. I can. I sound like the house.',
      'Dreamed in Japanese. I was apologizing to somebody the whole time.',
    ] },
  { id: 'd.base.plain', cooldown: 12, tone: 'flat',
    text: [
      'Gray again. Fine by me.',
      'Nothing happened today. I liked it.',
      'An ordinary day. I forgot I could have those.',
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
  { text: 'A vacancy with legs. That’s all you ever were here.' },
  { text: 'Haltung. Shoulders back, like she taught you.' },
  { text: 'Your mother left. Sensible woman.' },
  { text: 'Sit up. Someone might be looking.' },
  { text: 'She asked the codex to bend. Once. Then she let it.' },
  { text: 'Thirty-eight. Thirty-nine.', when: { meter: 'stress', gte: 60 } },
  { text: 'Don’t cry in company.', when: { meter: 'stress', gte: 60 } },
  { text: 'You know where the floor is. Go lie on it.', when: { stressTier: 'breaking' } },
  { text: 'One more and I’ll be quiet.', when: { meter: 'alcohol', gte: 40 }, weight: 14 },
  { text: 'They can smell it on you.', when: { meter: 'alcohol', gte: 40 } },
  { text: 'The machine’s still lit.', when: { meter: 'alcohol', gte: 40 } },
  { text: 'There, you see? Shaking.', when: { withdrawal: { gte: 1 } }, weight: 14 },
  { text: 'A drink would fix your hands.', when: { withdrawal: { gte: 1 } } },
  { text: 'Luck.', when: { lastRace: { won: true, recent: 0 } }, weight: 16 },
  { text: 'They’ll forget your name by Sunday.', when: { lastRace: { won: true, recent: 0 } } },
  { text: 'Behind again. Course you were.', when: { lastRace: { won: false, recent: 0 } } },
  { text: 'Dead women don’t write back.', when: { flag: 'motherDead' } },
  { text: 'She died at her desk, working. Unlike some.', when: { flag: 'motherDead' } },
  { text: 'Listen. Boots.', when: { flag: 'stairsClue', eq: 'boots' } },
  { text: 'Lilies. Can you smell them?', when: { flag: 'stairsClue', eq: 'lilies' } },
  { text: 'Hum it. You know how it goes.', when: { flag: 'stairsClue', eq: 'humming' } },
  { text: 'Who said you could take up space?', when: { meter: 'worth', lt: 25 } },
  { text: 'Fine. Have it, then.', when: { meter: 'worth', gte: 45 } },
  { text: 'You’re not even listening anymore, are you.', when: { meter: 'worth', gte: 55 }, weight: 16 },

  // after Khan
  { text: 'She does this for all of them.', after: ['khan'] },
  { text: 'Four before you. None of them call her.', after: ['khan'] },
  { text: 'Cutie. She says it to pigeons.', after: ['khan'] },
  { text: 'Loud girls get bored. Wait for it.', after: ['khan'] },
  { text: 'She’ll find a better project. Some girl who wins happy.', after: ['khan'], when: { rstage: 'khan', gte: 2 } },
  { text: 'She’ll get tired of nursing you.', after: ['khan'], when: { rstage: 'khan', gte: 3 } },
  { text: 'She can smell it. She’s choosing not to say.', after: ['khan'], when: { all: [{ rstage: 'khan', gte: 3 }, { meter: 'alcohol', gte: 40 }, { any: [{ flag: 'khanKnowsDrink' }, { suspicion: 'khan', gte: 1 }] }] } },

  // after König
  { text: 'She stood in the corridor. She let them.', after: ['konig'] },
  { text: 'Heiress. Not sister.', after: ['konig'] },
  { text: 'She swore the oath too. The house comes first. It always will.', after: ['konig'] },
  { text: 'Look up at her. You always will.', after: ['konig'] },
  { text: 'Head of Estate. Kneel.', after: ['konig'], when: { flag: 'motherDead' } },

  // after the others
  { text: 'Her parents call every night. Yours never even got the number.', after: ['caviar'] },
  { text: 'Sorry, sorry. She’s sorry she sat near you.', after: ['caviar'] },
  { text: 'She gets bored of people every week. You’re this week.', after: ['manowar'] },
  { text: 'She’s already bored.', after: ['manowar'] },
  { text: 'Interesting. For now.', after: ['manowar'] },
  { text: 'Everyone stops coming back. She told you so herself.', after: ['flight'] },
  { text: 'She likes the plane better.', after: ['flight'] },
  { text: 'Sweetheart. She calls the seedlings that.', after: ['flora'] },
  { text: 'She mothers everyone. Don’t flatter yourself.', after: ['flora'] },
  { text: 'He said nothing when they threw you out. Not one word.', after: ['linder'] },
  { text: 'A debt. You’re a line in his ledger.', after: ['linder'] },
  { text: 'She’s paid to say that.', after: ['trainer'] },
  { text: 'Three years. Then you’re someone else’s problem.', after: ['trainer'] },
  { text: 'She found you puking in a flowerbed.', after: ['director'] },
  { text: 'A seat went empty. You were nearby.', after: ['director'] },
  { text: 'His face. She can’t look at it.', after: ['grandmother'] },
  { text: 'Their daughter’s shame. Say thank you.', after: ['grandfather'] },
  { text: 'She’s measuring how broken you are. In decibels.', after: ['audiologist'] },
  { text: 'They’ll print the one where you look drunk.', after: ['reporter'] },
  { text: 'He turns the TV down for you. That’s pity, you know.', after: ['bartender'] },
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
