// Shared event pools any path can draw on. Path events with the same pool and a higher
// `priority` override these. Text branches on traits so hyperacusis/silence read correctly.

const LOUD = { trait: 'hyperacusis' };
const DEAF = { trait: 'silence' };

export const COMMON_EVENTS = [
  // ───────────────────────── outings: quiet ─────────────────────────
  {
    id: 'out.shrine', pool: 'outing:quiet', title: 'SHRINE STEPS', cooldown: 6,
    beats: [
      'A small shrine sits between a laundromat and a parking lot. Somebody keeps it swept.',
      'You buy a fortune for a hundred yen.',
      { random: [
        ['~ 小吉, small blessing: "What you lost will not come back the way it was."', { do: { stats: { willpower: 6 } } }],
        ['~ 末吉, future blessing: "Wait. The road will come around to you."', { do: { m: { stress: -6 }, stats: { intelligence: 4 } } }],
        ['~ 凶, misfortune. You tie it to the rack by the gate and leave it behind.', { do: { stats: { willpower: 8 } } }],
      ] },
    ],
  },
  {
    id: 'out.river', pool: 'outing:quiet', title: 'THE RIVERBANK', cooldown: 4,
    beats: [
      'The river is wide, brown and slow. A few joggers go by, and a man fishes without catching anything.',
      { if: LOUD, then: ['For once, the loudest thing is water. You sit until your shoulders come down from your ears.'],
        else: ['You sit and watch the water carry things away.'] },
      { choice: [
        { text: 'Run the bank until the light goes.', do: { stats: { stamina: 10 }, m: { energy: -10 } } },
        { text: 'Just sit.', do: { m: { stress: -8 } } },
      ] },
    ],
  },
  {
    id: 'out.library', pool: 'outing:quiet', title: 'LIBRARY HOURS', cooldown: 5,
    beats: [
      'The city library keeps a racing section nobody visits, with decades of bound race programs and results tables.',
      'In a 1960s German race report you find a photograph of a woman in teal silks, caught mid-stride with her mouth shut.',
      { do: { stats: { intelligence: 12 } } },
    ],
  },

  // ───────────────────────── outings: town ─────────────────────────
  {
    id: 'out.arcade', pool: 'outing:town', title: 'GAME CENTER', cooldown: 5,
    beats: [
      { if: LOUD, then: [
        '!! WHY IS EVERYTHING BEEPING? WHO NEEDS THIS MANY FUCKING BEEPS?',
        'Every machine plays its own song at its own volume. Your teeth hurt.',
        { choice: [
          { text: 'Leave immediately.', do: { m: { stress: 4 } } },
          { text: 'Stay, and practice not flinching.', check: { stat: 'willpower', dc: 260 },
            pass: ['You last ten minutes, then twenty. The noise never lets up, and you stay anyway.', { do: { m: { adaptation: 4, stress: 6 }, stats: { willpower: 6 } } }],
            fail: ['You last four minutes and end up outside, pressing your palms against your ears.', { do: { m: { stress: 12 } } }] },
        ] },
      ], else: [
        { if: DEAF, then: ['The machines flash in complete silence, like fish tanks. You play a rhythm game by watching the notes and turn out to be good at it.'],
          else: ['You lose ¥2,000 at a crane game trying to win a plush of some idol.'] },
        { do: { stats: { intelligence: 4 }, m: { stress: -4 } } },
      ] },
    ],
  },
  {
    id: 'out.cafe', pool: 'outing:town', title: 'A CORNER CAFÉ', cooldown: 4,
    beats: [
      'The owner of this café plays jazz so quietly it sounds like an apology.',
      'Someone at the next table recognises the Tracen jacket and asks for a photo.',
      { choice: [
        { text: 'Smile for the photo.', do: { stats: { charisma: 8 }, m: { renown: 30 } } },
        { text: 'Politely decline.', do: { m: { stress: -6 } } },
      ] },
    ],
  },
  {
    id: 'out.karaoke', pool: 'outing:town', title: 'KARAOKE BOX', cooldown: 6,
    beats: [
      'Classmates drag you into a karaoke box, a padded room with a television and one tambourine.',
      { if: LOUD, then: [
        '!! WHO TURNED THE BASS UP? I CAN FEEL IT IN MY GODDAMN SPINE!',
        { choice: [
          { text: 'Sing anyway, hands over one ear.', do: { stats: { charisma: 10 }, m: { stress: 10 } } },
          { text: 'Slip out after one song.', do: { stats: { charisma: 3 } } },
        ] },
      ], else: [
        { choice: [
          { text: 'Take the mic.', do: { stats: { charisma: 12 }, m: { stress: -8 } } },
          { text: 'Manage the song queue harshly.', do: { stats: { intelligence: 4, charisma: 6 } } },
        ] },
      ] },
    ],
  },

  // ───────────────────────── outings: night district ─────────────────────────
  {
    id: 'out.bar', pool: 'outing:night', title: 'A BAR WITH NO NAME', cooldown: 3, weight: 12,
    beats: [
      'Six stools, and a bartender who, from what you’ve heard, doesn’t care how old you are.',
      'bartender: What’ll it be.',
      { choice: [
        { text: 'Just water.', check: { stat: 'willpower', dc: 220 },
          pass: ['He pours it without comment. You drink it slowly, like it’s something else.', { do: { stats: { willpower: 8 }, m: { stress: -4 } } }],
          fail: ['You mean to say water. You order something else. What is wrong with you?', { do: { m: { alcohol: 10, stress: -10, money: -4000, energy: -10 } } }] },
        { text: 'One drink. Just one.', do: { m: { alcohol: 8, stress: -14, money: -3000 }, mood: 1 } },
        { text: 'Keep them coming.', do: { m: { alcohol: 18, stress: -20, money: -12000, energy: -25, standing: -2 }, add: { binges: 1 } },
          then: ['Later you remember the night in pieces, and not in the right order.'] },
      ] },
    ],
  },
  {
    id: 'out.wins', pool: 'outing:night', title: 'THE OFF-TRACK BETTING HALL', cooldown: 4, weight: 9,
    beats: [
      'The off-track betting hall has ten floors of television screens and men in windbreakers holding folded newspapers.',
      { if: LOUD, then: ['!! A HUNDRED RACES AT ONCE? PICK ONE, YOU ANIMALS!'] },
      'One screen shows a race you know. Another shows a girl you know, losing.',
      { choice: [
        { text: 'Put ¥10,000 on a long shot.', do: { m: { money: -10000, gambling: 8 } },
          then: [{ random: [
            ['It comes in at forty to one. The machine counts out ¥400,000 in new bills, and your chest lights up like a pinball table.', { do: { m: { money: 400000, gambling: 14 }, mood: 1 } }],
            ['It finishes ninth. You tear the ticket in half and drop it with the others.', { do: { m: { stress: 6 } } }],
            ['It finishes second by a nose. You keep the ticket anyway.', { do: { m: { gambling: 6, stress: 4 } } }],
          ] }] },
        { text: 'Study the form.', do: { stats: { intelligence: 10 }, m: { gambling: 2 } } },
        { text: 'Walk out.', do: { stats: { willpower: 4 } } },
      ] },
    ],
  },
  {
    id: 'out.pachinko', pool: 'outing:night', title: 'PACHINKO', cooldown: 6, weight: 7,
    beats: [
      { if: DEAF, then: [
        'Thousands of silver balls pour through rows of flashing machines, and none of it makes a sound. You stay longer than you meant to.',
        { do: { m: { stress: -6, gambling: 3, money: -5000 } } },
      ], else: [
        { if: LOUD, then: [
          'The doors slide open on ten thousand steel balls falling at once.',
          '!! NO. NO. ABSOLUTELY FUCKING NOT.',
          'You are back on the pavement before you decide to leave.',
          { do: { m: { stress: 15 } } },
        ], else: [
          'The hall is all machines and cigarette smoke. You feed one ¥5,000 and it takes every ball.',
          { do: { m: { money: -5000, gambling: 5, stress: -5 } } },
        ] },
      ] },
    ],
  },
  {
    id: 'out.fight', pool: 'outing:night', title: 'BACK ALLEY', cooldown: 8, weight: 5,
    when: { phase: ['program', 'post'] },
    beats: [
      'Three upperclassmen from a rival academy are drunk and looking for something to do.',
      'stranger: Hey, Tracen. Heard they let anybody in now.',
      { choice: [
        { text: 'Keep walking.', check: { stat: 'willpower', dc: 280 },
          pass: ['You keep walking. Their laughter follows you for a block and then fades away.', { do: { stats: { willpower: 6 } } }],
          fail: ['You make it three steps before you turn around.', { goto: 'fight' }] },
        { text: 'Talk them down.', check: { stat: 'charisma', dc: 320 },
          pass: ['You make a joke at your own expense and they lose interest.', { do: { stats: { charisma: 8 } } }],
          fail: ['Whatever you said, it was the wrong thing.', { goto: 'fight' }] },
        { text: 'The Akademi never taught you to be a pussy.', then: [{ goto: 'fight' }] },
      ] },
      { end: true },
      { label: 'fight' },
      { check: { stat: 'strength', dc: 360 },
        pass: ['It’s short and ugly, and they’re the ones who leave. Your knuckles are split.', { do: { stats: { strength: 6 }, m: { standing: -3, stress: -5 }, add: { fights: 1 } } }],
        fail: ['It’s short and ugly, and you end up on the ground.', { do: { injury: { name: 'Cracked ribs', turns: 3 }, m: { standing: -3, stress: 15 }, add: { fights: 1, beatings: 1 } } }] },
    ],
  },

  // ───────────────────────── cravings ─────────────────────────
  {
    id: 'crave.alcohol', pool: 'craving:alcohol', title: 'THE PULL', cooldown: 2,
    beats: [
      'It starts as a dryness at the back of your throat and turns into a stabbing.',
      { choice: [
        { text: 'Give in. Just tonight.', do: { m: { alcohol: 8, stress: -12, energy: -10, money: -2000 } } },
        { text: 'Breathe it down.', req: { stat: 'willpower', gte: 500 }, lockText: 'You’d need steadier hands than these.', do: { m: { alcohol: -5, stress: -3 }, stats: { willpower: 3 } },
          then: ['You count breaths until the want is small enough to carry.'] },
        { text: 'Ride it out.', check: { stat: 'willpower', dc: 300 },
          pass: ['It passes, the way bad weather does if you wait it out.', { do: { m: { alcohol: -4 }, stats: { willpower: 6 } } }],
          fail: ['You hold on for an hour, and then you don’t.', { do: { m: { alcohol: 10, stress: -4, energy: -12 } } }] },
      ] },
    ],
  },
  {
    id: 'crave.gambling', pool: 'craving:gambling', title: 'JUST ONE MORE', cooldown: 2,
    beats: [
      'Your hand keeps drifting to the pocket where the betting slips used to be.',
      { choice: [
        { text: 'Place a bet. A small one.', do: { m: { gambling: 6, money: -20000 } },
          then: [{ random: [['It wins, which is how it keeps you coming back.', { do: { m: { money: 50000, gambling: 6 } } }], ['It loses.', { do: { m: { stress: 8 } } }]] }] },
        { text: 'Delete the betting number from your phone.', check: { stat: 'willpower', dc: 280 },
          pass: ['You delete it and put the phone face down.', { do: { m: { gambling: -8 }, stats: { willpower: 5 } } }],
          fail: ['You delete it, but you already know the number by heart.', { do: { m: { stress: 6 } } }] },
      ] },
    ],
  },

  // ───────────────────────── action pools ─────────────────────────
  {
    id: 'train.breakthrough', pool: 'train', title: 'SOMETHING CLICKS', cooldown: 8, weight: 6,
    beats: [
      'Halfway through the session, your stride gets easier all of a sudden, and it stays that way.',
      { do: (ctx) => ({ stats: { [ctx.stat || 'speed']: 15 }, roofs: { [ctx.stat || 'speed']: 10 } }) },
    ],
  },
  {
    id: 'train.trainer', pool: 'train', title: 'STOPWATCH', cooldown: 6, weight: 8,
    when: { phase: 'program' },
    beats: [
      'trainer: Again.',
      'You do it again.',
      'trainer: Better. Still not good.',
      { do: { stats: { willpower: 5 }, bond: { trainer: 4 } } },
    ],
  },
  {
    id: 'rest.nightmare', pool: 'rest', title: 'A BAD NIGHT', cooldown: 6,
    when: { meter: 'stress', gte: 50 },
    beats: [
      'You dream about falling again.',
      { do: { m: { energy: -15, stress: 5 } } },
    ],
  },
  {
    id: 'rest.good', pool: 'rest', title: 'SLEEP', cooldown: 6,
    beats: ['You sleep twelve hours and wake up feeling like a person.', { do: { m: { energy: 10 }, mood: 1 } }],
  },
  {
    id: 'work.tip', pool: 'work', title: 'A REGULAR', cooldown: 8,
    beats: ['An old man at the counter recognises you from the racing paper and leaves a tip that’s far too big.', { do: { m: { money: 10000, renown: 20 }, stats: { charisma: 4 } } }],
  },
  {
    id: 'clinic.doctor', pool: 'clinic', title: 'SPORTS MEDICINE', cooldown: 8,
    beats: ['The physio shows you a stretch for your hips that you will do every night for the rest of your career.', { do: { stats: { stamina: 6 }, m: { energy: 5 } } }],
  },
  {
    id: 'bet.won', pool: 'bet:won', title: 'PAYOUT', cooldown: 4,
    beats: ['You hold the payout slip up to the light. It feels like being chosen.', { do: { m: { gambling: 4 }, mood: 1 } }],
  },
  {
    id: 'bet.lost', pool: 'bet:lost', title: 'TORN TICKET', cooldown: 4,
    beats: ['You tell yourself the next one will come in, and then notice you’ve said that before.', { do: { m: { stress: 4 } } }],
  },

  // ───────────────────────── money trouble ─────────────────────────
  {
    id: 'debt.collector', trigger: 'turn', title: 'INTEREST', once: false, cooldown: 6, priority: 20,
    when: { meter: 'debt', gte: 50000 },
    beats: [
      'A man who isn’t from the academy is waiting outside your door.',
      'stranger: You owe some people money. They’d like it back, with interest.',
      { choice: [
        { text: 'Hand over what you have.', do: { m: { debt: -30000, stress: 8, standing: -2 } }, then: ['You hand over your watch, your good shoes, and hold back tears as he rips away the wallet you tried to hide. It takes a little off what you owe, nowhere near all of it.'] },
        { text: 'Refuse.', check: { stat: 'strength', dc: 400 },
          pass: ['He looks at you for a long time, then leaves. He’ll be back.', { do: { m: { stress: 10 } } }],
          fail: ['He doesn’t argue. He makes sure you’ll remember him.', { do: { injury: { name: 'Bruised hand', turns: 2 }, m: { stress: 18, standing: -4 } } }] },
      ] },
    ],
  },

  // ───────────────────────── ranking ─────────────────────────
  {
    id: 'rank.ascend', trigger: 'tier', title: 'ASCENSION', once: false,
    beats: [
      'Your name moves up a list you used to read about other people on.',
      { do: { stats: { charisma: 10 }, m: { renown: 300 }, mood: 1 } },
    ],
  },
  {
    id: 'rank.summit', trigger: 'summit', title: 'NO ONE ABOVE', once: true,
    beats: [
      'You are ranked first in the world.',
      'You always imagined it would be loud at the top. It’s quiet.',
      { do: { roofs: { all: 30 }, m: { renown: 2000 } } },
    ],
  },

  // ───────────────────────── the racing paper (AU world news) ─────────────────────────
  // Short items about the wider world. No title card; each shows up once, at random.
  {
    id: 'news.era', trigger: 'turn', card: false, chance: 0.15, priority: 2,
    when: { calYear: 2002, phase: 'program' },
    title: 'THE RACING PAPER', sub: 'End of an era',
    beats: [
      'The weekend supplement does eight pages on Oguri Cap’s generation. Nearly all of them have retired.',
      'Half the photos are also in the current Tracen brochure.',
    ],
  },
  {
    id: 'news.gentildonna', trigger: 'turn', card: false, chance: 0.12, priority: 2,
    when: { calYear: { lte: 2003 }, phase: ['program', 'post'] },
    title: 'THE RACING PAPER', sub: 'Retirement',
    beats: [
      '~ GENTILDONNA RETIRES “FOR FUN”',
      'Asked why, she said racing had stopped being difficult. She quit chess the same way at twelve.',
      'She’s fencing now. The fencers are nervous.',
    ],
  },
  {
    id: 'news.farm', trigger: 'turn', card: false, chance: 0.1, priority: 2,
    when: { calYear: { gte: 2003 }, phase: ['program', 'post'] },
    title: 'THE RACING PAPER', sub: 'Where are they now',
    beats: [
      'Vodka and Daiwa Scarlet won all over the world. Now they’re married and keep a small farm.',
      'They threw the magazine’s photographer off the property before lunch. The one shot he got is of two pairs of muddy boots by a back door.',
    ],
  },
  {
    id: 'news.fenomeno', trigger: 'turn', card: false, chance: 0.1, priority: 2,
    when: { phase: ['program', 'post'], careerYear: { gte: 2 } },
    title: 'THE RACING PAPER', sub: 'Local news',
    beats: [
      'Race-day crowds outside Tokyo Racecourse keep stopping to stare at the traffic officer. It’s Fenomeno, two-time Tenno Sho winner. She joined the police after graduating.',
      '~ “Keep it moving.”',
    ],
  },
  {
    id: 'news.opera', trigger: 'turn', card: false, chance: 0.1, priority: 2,
    when: { phase: ['program', 'post'], calYear: { gte: 2003 } },
    title: 'THE RACING PAPER', sub: 'Academies',
    beats: [
      '~ T.M. OPERA O ACADEMY: STILL NO DEBUT',
      'Eleven students, no race entries. Her staff say the first debut is “imminent,” same as every year.',
    ],
  },

  // ───────────────────────── fallback ending ─────────────────────────
  {
    id: 'generic.end', title: 'THE END OF THE ROAD', ending: true,
    beats: ['Your career ends the way most do. One day you don’t race again, and nobody makes an announcement.'],
  },
];
