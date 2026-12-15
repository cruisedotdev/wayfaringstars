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
      'Two in the morning, and the heating in Room 214 comes on.',
      '!! The radiator knocks like someone wants to come in.',
      'You count the knocks. At forty-one you make yourself stop counting.',
    ]),
    amb('birthday', 'HAPPY BIRTHDAY', DORM, [
      'It’s somebody’s birthday on the second floor.',
      '!! Thirty girls sing it at once, straight through the ceiling.',
      'They do the whole song twice, because the first time somebody started too high.',
    ]),
    amb('drill', 'FIRE DRILL', { all: [DORM, PROGRAM] }, [
      'Fire drill. Nobody told the first-years, and nobody told you.',
      '!! The alarm bell goes off in the corridor outside your door.',
      'You stand in the car park in your socks for twenty minutes while a man with a clipboard counts everybody twice.',
    ]),
    amb('alarm', 'FOUR A.M.', ROOM, [
      '!! Khan’s alarm clock goes off on the desk beside your head.',
      'It’s four o’clock. She reaches over in her sleep, turns it off with one finger and doesn’t wake up.',
      'khan: (asleep) Five more minutes, goddesses.',
    ]),

    // ── Japan ──
    amb('crow', 'CROW', JAPAN, [
      '!! A crow lands on the window rail and screams at you.',
      'It does it four more times, looking straight at you, and then it leaves.',
    ]),
    amb('election', 'ELECTION SEASON', JAPAN, [
      'It’s election season. A white van crawls up the street with a loudspeaker on the roof.',
      '!! The candidate’s name comes in through the window, over and over.',
      'He thanks you for your support, and the whole street. Three streets away you can still hear him thanking people.',
    ]),
    amb('crossing', 'THE CROSSING', JAPAN, [
      '!! The bell at the level crossing starts up and doesn’t stop.',
      'Two trains, one each way. It keeps ringing until the second one has gone, and you hear it for a while after that.',
    ]),
    amb('scooter', 'SATURDAY NIGHT', JAPAN, [
      'Saturday night. Somebody has taken the baffles out of a scooter.',
      '!! It screams up the main road under your window, then back down it.',
      'He keeps it up until about one and then goes home. You don’t sleep.',
    ]),

    // ── Bavaria ──
    amb('yard', 'SIX O’CLOCK', HOUSE, [
      '!! Two hundred pairs of steel soles cross the yard under your window.',
      'Six o’clock, the same as every morning since the codex was written.',
    ]),
    amb('almabtrieb', 'ALMABTRIEB', { all: [HOUSE, { month: { in: [9, 10] } }] }, [
      'They’re bringing the herds down off the high pastures today.',
      '!! Every cow in the valley comes down the lane with its bell on.',
      'Forty cows, forty bells, none of them in tune with each other. The village calls it a festival.',
    ]),

    // ── Fuchu, a room of her own ──
    amb('laundromat', 'SPIN CYCLE', FREE, [
      '!! One of the dryers downstairs is tumbling something with a buckle on it.',
      'Clank, every second and a half. You time it. The laundromat stays open until midnight.',
    ]),
    amb('noodles', 'LUNCH RUSH', SOLO, [
      '!! The extractor fan over Mrs. Kanda’s stove roars into life under your floor.',
      'It runs until two, and the floorboards hum with it the whole time.',
    ]),
    amb('racecourse', 'SUNDAY', FUCHU, [
      'Sunday. The racecourse is four streets away.',
      '!! The grandstand PA reaches your window, calling the runners to post.',
      'You know half the names. You put the radio on to drown it out, and the radio has the same race on.',
    ]),

    // ── Anywhere ──
    amb('caralarm', 'CAR ALARM', HYPER, [
      '!! A car alarm goes off in the street and keeps going.',
      'Nobody comes for it. After eleven minutes it gives up by itself.',
    ], { weight: 4 }),
    amb('lid', 'NEXT DOOR', HYPER, [
      '!! Somebody drops a saucepan lid in the next room.',
      'It rolls a long way, round and round, before it falls flat.',
    ], { weight: 4 }),
  ],
};
