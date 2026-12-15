// Everyday noise: short scenes that exist to carry a quicktime event. The flow plays one from the
// pool 'noise:ambient' when a two-month window reaches its last turn without any (config.qte).
// Each is gated on where she's living; the last two fit anywhere and weigh less.
const HYPER = { trait: 'hyperacusis' };
const PROGRAM = { phase: 'program' };
const POST = { phase: 'post' };
const DORM = { all: [HYPER, { any: [PROGRAM, { hail: 'tracen' }] }] };
const HOUSE = { all: [HYPER, POST, { hail: 'house' }] };
const JAPAN = { all: [HYPER, { not: { all: [POST, { hail: 'house' }] } }] };
const FREE = { all: [HYPER, POST, { hail: 'free' }] };
const SOLO = { all: [HYPER, POST, { status: 'solo' }] };
const FUCHU = { all: [HYPER, POST, { not: { hail: ['house', 'tracen'] } }] };
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
const ROOM = { all: [DORM, { met: 'khan' }, SHARED, { notFlag: 'khanLeft' }] };

const amb = (id, title, when, beats, extra = {}) => ({ id: `luft.noise.${id}`, pool: 'noise:ambient', card: false, kind: 'quiet', cooldown: 24, title, when, beats, ...extra });

export default {
  events: [
    // ── Dormitory B ──
    amb('radiator', 'TWO IN THE MORNING', DORM, [
      'Two in the morning, and the radiator in Room 214 comes on.',
      '!! The radiator starts screaming, right by your head.',
      'Some girls are laughing outside, giggling as they sneak past the dormitory watch. Way too loud to be ‘stealthy’.',
    ]),
    amb('birthday', 'HAPPY BIRTHDAY', DORM, [
      'It’s somebody’s birthday on the third floor.',
      '!! Thirty girls sing it at once, straight through your ceiling.',
      'They do the whole song twice, for some damned reason, and you lie there with your pillow folded over both ears.',
    ]),
    amb('drill', 'FIRE DRILL', { all: [DORM, PROGRAM] }, [
      'Fire drill. Nobody told the first-years, and nobody told you.',
      '!! The fire bell goes off in the corridor right outside your door.',
      'You stand in the parking lot in your socks for twenty minutes, the bell still going in your head long after it stops, while a man with a clipboard counts everybody twice.',
    ]),
    amb('alarm', 'FOUR A.M.', ROOM, [
      '!! Khan’s alarm clock goes off on the desk beside your head.',
      'It’s four o’clock. She reaches over in her sleep, turns it off with one finger and doesn’t wake up. Your heart’s going like you just ran the 1600.',
      'player: Khan. What the fuck?!',
      'khan: (asleep) Five more minutes...',
    ]),

    // ── Japan ──
    amb('crow', 'CROW', JAPAN, [
      '!! A crow lands on the window rail and screams through the glass at you.',
      'It does it four more times, staring right at you with one black eye, and your ears stay pinned flat until it flaps off.',
    ]),
    amb('election', 'ELECTION SEASON', JAPAN, [
      'It’s election season, which in Japan means white vans crawling the streets with loudspeakers on the roof, shouting one candidate’s name all day.',
      '!! The candidate’s name comes in through the window, over and over.',
      'He thanks you for your support, and the whole street. When he’s three streets away you can still hear him thanking people, and there’s a headache sitting right behind your eyes. Great.',
    ]),
    amb('crossing', 'THE CROSSING', JAPAN, [
      '!! The bell at the railroad crossing starts up and doesn’t stop.',
      'Two trains, one each way. It rings, and keeps ringing until the second one’s gone, and your teeth decide to have fun and try and start ringing to mimic them, too! Wow!',
    ]),
    amb('scooter', 'SATURDAY NIGHT', JAPAN, [
      'Saturday night. Somebody’s taken the muffler off his scooter.',
      '!! It screams up the main road under your window, then back down it.',
      'He keeps it up until about one and then goes home. You don’t sleep.',
    ]),

    // ── Bavaria ──
    amb('yard', 'HALF PAST FOUR', HOUSE, [
      '!! A raging crowd of aspirants and squires cross the yard under your window.',
      'Two bells, then the boots, every morning since the codex, the house’s law, was written. You used to be down there with them.',
    ]),
    amb('almabtrieb', 'ALMABTRIEB', { all: [HOUSE, { month: { in: [9, 10] } }] }, [
      'It’s the Almabtrieb, when the farmers walk the cows down off the summer pastures with flowers on their heads.',
      '!! Every cow in the valley comes down the lane with its bell on.',
      'The village calls it a festival, and you did too, at a time. You sit on your bed for an hour with your tail clamped tight around your leg.',
    ]),

    // ── Fuchu, a room of her own ──
    amb('laundromat', 'SPIN CYCLE', FREE, [
      '!! One of the dryers downstairs is tumbling something with a buckle on it.',
      'Clank, every second and a half, up through the floor into your feet. The laundromat stays open until midnight.',
    ]),
    amb('noodles', 'LUNCH RUSH', SOLO, [
      '!! The exhaust fan over Mrs. Kanda’s stove roars on, right under your floor.',
      'It runs until two, and the floorboards hum with it, so you sit on the bed with your earplugs in and wait it out.',
    ]),
    amb('racecourse', 'SUNDAY', FUCHU, [
      'Sunday. The racecourse is four streets away.',
      '!! The grandstand loudspeakers reach your window, calling the runners to the gate.',
      'You know half the names. Today you’re not on the card, so you’re here in your socks with the window shut, hearing every one.',
    ]),

    // ── Anywhere ──
    amb('caralarm', 'CAR ALARM', HYPER, [
      '!! A car alarm goes off in the street and keeps going.',
      'Nobody comes for it. You lie there with a finger in each ear, and after about ten minutes it stops by itself.',
    ], { weight: 4 }),
    amb('lid', 'NEXT DOOR', HYPER, [
      '!! Somebody drops a saucepan lid in the next room.',
      'It rolls a long way, around and around, before it falls flat, and your shoulders are up by your ears the whole time.',
    ], { weight: 4 }),
  ],
};
