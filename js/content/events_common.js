// Shared event pools any path can draw on. Path events with the same pool and a higher
// `priority` override these. Text branches on traits so hyperacusis/silence read correctly.

const LOUD = { trait: 'hyperacusis' };
const DEAF = { trait: 'silence' };

export const COMMON_EVENTS = [
  // ───────────────────────── outings: quiet ─────────────────────────
  {
    id: 'out.shrine', pool: 'outing:quiet', title: 'SHRINE STEPS', cooldown: 6,
    beats: [
      'A tiny shrine sits squeezed between a laundromat and a parking lot. Somebody keeps it swept, though you never see who.',
      'You buy a fortune for a hundred yen, an omikuji, a paper slip rolled up tight.',
      { random: [
        ['~ 小吉, small blessing: "What you lost will not come back the way it was."', 'You think about your ears, and fold it into your wallet anyway, because at least it’s honest.', { do: { stats: { willpower: 6 } } }],
        ['~ 末吉, future blessing: "Wait. The road will come around to you."', { do: { m: { stress: -6 }, stats: { intelligence: 4 } } }],
        ['~ 凶, misfortune. You tie it to the rack by the gate so the bad luck stays at the shrine, and walk off without looking back.', { do: { stats: { willpower: 8 } } }],
      ] },
    ],
  },
  {
    id: 'out.river', pool: 'outing:quiet', title: 'THE RIVERBANK', cooldown: 4,
    beats: [
      'The river is wide, brown and slow. A few joggers go by, and an old man in a bucket hat fishes without catching anything.',
      { if: LOUD, then: ['For once the loudest thing around is water, and you sit on the bank until your shoulders come down from around your ears.'],
        else: ['You sit and watch the water carry a plastic bag all the way down past the bridge.'] },
      { choice: [
        { text: 'Run the bank until the light goes.', do: { stats: { stamina: 10 }, m: { energy: -10 } } },
        { text: 'Just sit.', do: { m: { stress: -8 } } },
      ] },
    ],
  },
  {
    id: 'out.library', pool: 'outing:quiet', title: 'LIBRARY HOURS', cooldown: 5,
    beats: [
      'The city library has a racing section nobody visits, bound race programs and results tables going back decades.',
      'In a German race report from the 1960s you find a photo of a woman in teal silks, caught mid-stride with her mouth shut, the same way you run. You look at it until closing.',
      { do: { stats: { intelligence: 12 } } },
    ],
  },

  // ───────────────────────── outings: town ─────────────────────────
  {
    id: 'out.arcade', pool: 'outing:town', title: 'GAME CENTER', cooldown: 5,
    beats: [
      { if: LOUD, then: [
        '!! The doors slide open, and the beeping of a hundred machines hits your ears.',
        'Every machine plays its own song at its own volume, all at once, and your back teeth ache like you bit down on foil.',
        { choice: [
          { text: 'Turn around and leave.', do: { m: { stress: 4 } } },
          { text: 'Stay, and practice not flinching.', check: { stat: 'willpower', dc: 260 },
            pass: ['You last ten minutes, then twenty. The noise never lets up once, and you stay anyway.', { do: { m: { adaptation: 4, stress: 6 }, stats: { willpower: 6 } } }],
            fail: ['You last four minutes and end up outside on the curb, palms pressed flat over your ears.', { do: { m: { stress: 12 } } }] },
        ] },
      ], else: [
        { if: DEAF, then: ['The machines flash with no sound at all. You play a rhythm game by watching the notes, and it turns out you’re scary good at it.'],
          else: ['You lose ¥2,000 at a crane game trying to win a plush of some idol. The claw drops it at the chute every time.'] },
        { do: { stats: { intelligence: 4 }, m: { stress: -4 } } },
      ] },
    ],
  },
  {
    id: 'out.cafe', pool: 'outing:town', title: 'A CORNER CAFÉ', cooldown: 4,
    beats: [
      'The old man who owns this café plays jazz so quietly you can barely tell it’s on.',
      'Somebody at the next table recognizes the Tracen jacket and asks for a photo.',
      { choice: [
        { text: 'Smile for the photo.', do: { stats: { charisma: 8 }, m: { renown: 30 } } },
        { text: 'Politely decline.', do: { m: { stress: -6 } } },
      ] },
    ],
  },
  {
    id: 'out.karaoke', pool: 'outing:town', title: 'KARAOKE BOX', cooldown: 6,
    beats: [
      'Some classmates drag you into a karaoke box, a padded little room you rent by the hour, with a TV and one tambourine.',
      { if: LOUD, then: [
        '!! The backing track starts, and the bass comes up through the seat.',
        { choice: [
          { text: 'Sing anyway, hands over one ear.', do: { stats: { charisma: 10 }, m: { stress: 10 } } },
          { text: 'Slip out after one song.', do: { stats: { charisma: 3 } } },
        ] },
      ], else: [
        { choice: [
          { text: 'Take the mic.', do: { stats: { charisma: 12 }, m: { stress: -8 } } },
          { text: 'Take over the song list.', do: { stats: { intelligence: 4, charisma: 6 } } },
        ] },
      ] },
    ],
  },

  // ───────────────────────── outings: night district ─────────────────────────
  {
    id: 'out.bar', pool: 'outing:night', title: 'A BAR WITH NO NAME', cooldown: 3, weight: 12, when: { meter: 'alcohol', gte: 20 },
    beats: [
      'Six stools, and a bartender who, from what you’ve heard, doesn’t care how old you are.',
      'bartender: What’ll it be.',
      { choice: [
        { text: 'Just water.', check: { stat: 'willpower', dc: 220 },
          pass: ['He pours it without a word. You drink it slowly, and you’re a little proud of yourself.', { do: { stats: { willpower: 8 }, m: { stress: -4 } } }],
          fail: ['You mean to say water. Something else comes out of your mouth. What the hell is wrong with you?', { do: { m: { alcohol: 10, stress: -10, money: -4000, energy: -10 } } }] },
        { text: 'One drink. Just one.', do: { m: { alcohol: 8, stress: -14, money: -3000 }, mood: 1 } },
        { text: 'Keep them coming.', do: { m: { alcohol: 18, stress: -20, money: -12000, energy: -25, standing: -2 }, add: { binges: 1 } },
          then: ['Later you remember the night in pieces, out of order. In one of them the bartender is putting your shoes back on you.'] },
      ] },
    ],
  },
  {
    id: 'out.wins', pool: 'outing:night', title: 'THE OFF-TRACK BETTING HALL', cooldown: 4, weight: 9,
    beats: [
      'The off-track betting hall, where you bet on races you’re not at, is ten floors of TV screens and men in windbreakers holding folded newspapers.',
      { if: LOUD, then: ['!! Every screen in the hall calls a different race at once.'] },
      'One screen shows a race you know. Another shows a girl you know, losing.',
      { choice: [
        { text: 'Put ¥10,000 on a long shot.', do: { m: { money: -10000, gambling: 8 } },
          then: [{ random: [
            ['It comes in at forty to one. The machine counts out ¥400,000 in new bills, and your hands won’t stop shaking.', { do: { m: { money: 400000, gambling: 14 }, mood: 1 } }],
            ['It finishes ninth. You tear the ticket in half and drop it with the others.', { do: { m: { stress: 6 } } }],
            ['It finishes second by a nose. You keep the ticket anyway.', { do: { m: { gambling: 6, stress: 4 } } }],
          ] }] },
        { text: 'Study the racing form.', do: { stats: { intelligence: 10 }, m: { gambling: 2 } } },
        { text: 'Walk out.', do: { stats: { willpower: 4 } } },
      ] },
    ],
  },
  {
    id: 'out.pachinko', pool: 'outing:night', title: 'PACHINKO', cooldown: 6, weight: 7,
    beats: [
      { if: DEAF, then: [
        'Pachinko is upright pinball you play for prizes. The hall has rows and rows of it, thousands of silver balls pouring down, and for you none of it makes a sound. You stay longer than you meant to.',
        { do: { m: { stress: -6, gambling: 3, money: -5000 } } },
      ], else: [
        { if: LOUD, then: [
          '!! The doors slide open on ten thousand steel balls falling at once.',
          'You’re back out on the sidewalk, hands over your ears, before you’ve decided to leave.',
          { do: { m: { stress: 15 } } },
        ], else: [
          'The hall is all pachinko machines, those upright pinball things, and cigarette smoke. You feed one ¥5,000 and lose every last ball.',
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
      'stranger: Hey, Tracen! Heard they let anybody in now.',
      { choice: [
        { text: 'Keep walking.', check: { stat: 'willpower', dc: 280 },
          pass: ['You keep walking. You can hear them laughing for a block.', { do: { stats: { willpower: 6 } } }],
          fail: ['You make it three steps before you turn around.', { goto: 'fight' }] },
        { text: 'Talk them down.', check: { stat: 'charisma', dc: 320 },
          pass: ['You make a joke at your own expense, a dumb one, and they laugh and lose interest.', { do: { stats: { charisma: 8 } } }],
          fail: ['Whatever you said, it was the wrong thing.', { goto: 'fight' }] },
        { text: 'The Akademi never taught you to be a pussy.', then: [{ goto: 'fight' }] },
      ] },
      { end: true },
      { label: 'fight' },
      { check: { stat: 'strength', dc: 360 },
        pass: ['It’s short and ugly, and they’re the ones who leave. Your knuckles are split, and you can’t stop grinning, and that scares you a little.', { do: { stats: { strength: 6 }, m: { standing: -3, stress: -5 }, add: { fights: 1 } } }],
        fail: ['It’s short and ugly, and you end up on the ground with somebody’s sneaker in your ribs.', { do: { injury: { name: 'Cracked ribs', turns: 3 }, m: { standing: -3, stress: 15 }, add: { fights: 1, beatings: 1 } } }] },
    ],
  },

  // ───────────────────────── cravings ─────────────────────────
  {
    id: 'crave.alcohol', pool: 'craving:alcohol', title: 'THE PULL', cooldown: 2,
    beats: [
      'It starts as a dryness at the back of your throat and turns into a stabbing, and then it’s all you can think about.',
      { choice: [
        { text: 'Give in. Just tonight.', do: { m: { alcohol: 8, stress: -12, energy: -10, money: -2000 } } },
        { text: 'Breathe it down.', req: { stat: 'willpower', gte: 500 }, lockText: 'You’d need steadier hands than these.', do: { m: { alcohol: -5, stress: -3 }, stats: { willpower: 3 } },
          then: ['You count your breaths, in for four, out for four, until it eases off.'] },
        { text: 'Ride it out.', check: { stat: 'willpower', dc: 300 },
          pass: ['It passes, eventually. It takes most of the night.', { do: { m: { alcohol: -4 }, stats: { willpower: 6 } } }],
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
          then: [{ random: [['It wins. ¥50,000. And you already know you’re going to do it again.', { do: { m: { money: 50000, gambling: 6 } } }], ['It loses.', { do: { m: { stress: 8 } } }]] }] },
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
      'Halfway through the session your stride just… gets easier, all of a sudden, and it stays that way.',
      { do: (ctx) => ({ stats: { [ctx.stat || 'speed']: 15 }, roofs: { [ctx.stat || 'speed']: 10 } }) },
    ],
  },
  {
    id: 'train.trainer', pool: 'train', title: 'STOPWATCH', cooldown: 6, weight: 8,
    when: { phase: 'program' },
    beats: [
      'trainer: Again.',
      'You do it again, and your lungs are burning.',
      'trainer: Better. Still not good.',
      'player: I’m gonna puke.',
      'trainer: Puke after. Again, kid.',
      { do: { stats: { willpower: 5 }, bond: { trainer: 4 } } },
    ],
  },
  {
    id: 'rest.nightmare', pool: 'rest', title: 'A BAD NIGHT', cooldown: 6,
    when: { meter: 'stress', gte: 50 },
    beats: [
      'You dream about falling again. You wake up with your heart slamming and the blanket on the floor.',
      { do: { m: { energy: -15, stress: 5 } } },
    ],
  },
  {
    id: 'rest.good', pool: 'rest', title: 'SLEEP', cooldown: 6,
    beats: ['You sleep twelve hours straight and wake up actually rested.', { do: { m: { energy: 10 }, mood: 1 } }],
  },
  {
    id: 'work.tip', pool: 'work', title: 'A REGULAR', cooldown: 8,
    beats: ['An old man at the counter recognizes you from the racing paper and leaves a tip that’s way too big. He won’t take it back.', { do: { m: { money: 10000, renown: 20 }, stats: { charisma: 4 } } }],
  },
  {
    id: 'clinic.doctor', pool: 'clinic', title: 'SPORTS MEDICINE', cooldown: 8,
    beats: ['The physio, the physical therapist down in sports medicine, shows you a hip stretch you’ll do every night for the rest of your career.', { do: { stats: { stamina: 6 }, m: { energy: 5 } } }],
  },
  {
    id: 'bet.won', pool: 'bet:won', title: 'PAYOUT', cooldown: 4,
    beats: ['You hold the payout slip up to the light and read the number again. It feels really good.', { do: { m: { gambling: 4 }, mood: 1 } }],
  },
  {
    id: 'bet.lost', pool: 'bet:lost', title: 'TORN TICKET', cooldown: 4,
    beats: ['You tell yourself the next one will come in. You’ve told yourself that about every one since the first.', { do: { m: { stress: 4 } } }],
  },

  // ───────────────────────── money trouble ─────────────────────────
  {
    id: 'debt.collector', trigger: 'turn', title: 'INTEREST', once: false, cooldown: 6, priority: 20,
    when: { meter: 'debt', gte: 50000 },
    beats: [
      'A man in a suit is waiting outside your door. He isn’t from the academy.',
      'stranger: You owe some people money. They’d like it back, with interest.',
      { choice: [
        { text: 'Hand over what you have.', do: { m: { debt: -30000, stress: 8, standing: -2 } }, then: ['You hand over your watch, your good shoes, and hold back tears as he rips away the wallet you tried to hide. It takes a little off what you owe, nowhere near all of it.'] },
        { text: 'Refuse.', check: { stat: 'strength', dc: 400 },
          pass: ['He looks at you for a long time, then leaves. He’ll be back.', { do: { m: { stress: 10 } } }],
          fail: ['He doesn’t argue. He grabs your hand and twists it until you’re on your knees.', { do: { injury: { name: 'Bruised hand', turns: 2 }, m: { stress: 18, standing: -4 } } }] },
      ] },
    ],
  },

  // ───────────────────────── ranking ─────────────────────────
  {
    id: 'rank.ascend', trigger: 'tier', title: 'ASCENSION', once: false,
    beats: [
      'Your name moves up a list you used to read about other people on. You read it three times to make sure.',
      { do: { stats: { charisma: 10 }, m: { renown: 300 }, mood: 1 } },
    ],
  },
  {
    id: 'rank.summit', trigger: 'summit', title: 'NO ONE ABOVE', once: true,
    beats: [
      'You’re ranked first in the world. First! Out of everyone, everywhere, it’s you.',
      'You always thought being number one would be loud, all crowds and cameras. It’s quiet. You sit down for a while and just breathe.',
      { do: { roofs: { all: 30 }, m: { renown: 2000 } } },
    ],
  },

  // ───────────────────────── the racing paper (AU world news) ─────────────────────────
  // Short items about the wider world. No title card; each shows up once, at random, from the
  // canon pool (config.canon), with the canon cameos in depth/canon.js.
  {
    id: 'news.era', pool: 'canon', once: true, card: false,
    when: { calYear: 2002, phase: 'program' },
    title: 'THE RACING PAPER', sub: 'End of an era',
    beats: [
      'The weekend supplement runs eight pages on Oguri Cap’s generation, who packed every grandstand in Japan not so long ago. Nearly all of them have retired.',
      'Half the photos are the same ones Tracen still prints in its brochure.',
    ],
  },
  {
    id: 'news.gentildonna', pool: 'canon', once: true, card: false,
    when: { calYear: { lte: 2003 }, phase: ['program', 'post'] },
    title: 'THE RACING PAPER', sub: 'Retirement',
    beats: [
      '~ GENTILDONNA RETIRES “FOR FUN”',
      'Asked why, she said racing had stopped being difficult. She quit chess the same way at twelve, once she’d beaten every adult in her prefecture.',
      'She has taken up fencing.',
    ],
  },
  {
    id: 'news.farm', pool: 'canon', once: true, card: false,
    when: { calYear: { gte: 2003 }, phase: ['program', 'post'] },
    title: 'THE RACING PAPER', sub: 'Where are they now',
    beats: [
      'Vodka and Daiwa Scarlet won on just about every continent with a racetrack. Now they’re married, and keep a small farm.',
      'They turned the magazine’s photographer away at the gate, so the article runs with old race photos.',
    ],
  },
  {
    id: 'news.fenomeno', pool: 'canon', once: true, card: false,
    when: { phase: ['program', 'post'], careerYear: { gte: 2 } },
    title: 'THE RACING PAPER', sub: 'Local news',
    beats: [
      'Fenomeno, two-time Tennō Shō winner, joined the police straight out of Tracen. On race days she directs traffic outside Tokyo Racecourse, and the crowds keep stopping to stare.',
      '~ “Keep it moving, please! Keep it moving!”',
    ],
  },
  {
    id: 'news.opera', pool: 'canon', once: true, card: false,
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
