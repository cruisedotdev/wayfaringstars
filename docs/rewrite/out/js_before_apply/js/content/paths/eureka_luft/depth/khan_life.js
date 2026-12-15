// Depth-pass content: Khan's daily life (plan §7 dates, visible changes, races, calendar; §8 living cast).
// The romance arc itself (stage changes, making a move, her method breaking, relapse stakes) lives in
// ./khan.js. Nothing in this file moves `rstage`.
//
// Flags set here: khanChoco / luftChoco (Valentine's → White Day, cleared after), khanTape (her White
// Day cassette), khanKnowsDrink (Lüft told her the truth), khanPact ("wake me, every time"),
// calValExplained / calWhiteExplained / calTanaExplained (the custom is explained once).

const TOGETHER = { rstage: 'khan', gte: 3 };
const LOUD = { trait: 'hyperacusis' };
// Lüft is in Japan (Japanese calendar beats, Tokyo places). Khan is in Japan too unless she
// followed Lüft to Bavaria, and then Lüft is in Bavaria, so this is enough for both.
const NEAR = { not: { hail: 'house' } };
// Still sharing Room 214: the Program, or staying on at Tracen as alumnae, and she hasn't moved to
// Dormitory D after "Then go." (khan.js).
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
const ROOM = { all: [{ any: [{ phase: 'program' }, { hail: 'tracen' }] }, SHARED] };
// Room 214 during the Program itself (classes, exams).
const SCHOOL = { all: [{ phase: 'program' }, SHARED] };
const NOT_LEFT = { notFlag: 'khanLeft' }; // khan.js: she left you after the ultimatum
// Under one roof: Room 214, or the flat in Fuchu or the Institute if she followed the hailing.
const HOME = { any: [ROOM, { all: [{ phase: 'post' }, { flag: 'khanFollowed', in: ['free', 'house'] }, NOT_LEFT, { here: 'khan' }] }] };
const LEFT = { flag: 'khanLeft' };
// Dates and the calendar beats that need Tokyo (core.js DATES uses the same split).
const TOKYO = { not: { all: [{ phase: 'post' }, { hail: 'house' }] } };
// On the Tracen campus: the Program, or hailed back to Tracen afterwards.
const CAMPUS = { any: [{ phase: 'program' }, { hail: 'tracen' }] };
// Mail and invitations stop sounding like her old self once she's left you.
const notLeft = (list) => list.map((x) => ({ ...x, when: x.when ? { all: [x.when, NOT_LEFT] } : NOT_LEFT }));

// Going to the Sumida fireworks (the calendar beat): how it lands depends on her ears.
const FIREWORKS_GO = [
  'You stand on the Azuma Bridge with ten thousand strangers, shoulder to shoulder, waiting for dark.',
  { if: { trait: 'silence' }, then: [
    'You can’t hear them. You feel each one land in your sternum a beat after the light.',
    'Khan keeps checking your face. You’re smiling, and it seems to worry her.',
    { do: { m: { stress: -6 } } },
  ], else: [{ if: { notTrait: 'hyperacusis' }, then: [
    'It’s loud the way the sea is loud, and you let it be.',
    { do: { m: { stress: -4 } } },
  ], else: [{ if: { owned: 'earplugs' }, then: [
    '!! The first shell bursts over the bridge, straight through your earplugs.',
    'Then the moulded plugs settle, and the rest are doors slamming in a building down the street. You can stand it. You can even look up.',
    { do: { m: { stress: 4, adaptation: 3 } } },
  ], else: [{ if: { meter: 'adaptation', gte: 70 }, then: [
    '!! Shells start going off over the river, one after another.',
    'The door you built in your head swings on its hinges, and holds. You watch the whole display with your jaw clenched.',
    { do: { m: { stress: 6, adaptation: 2 } } },
  ], else: [
    '!! The first shell cracks open above the bridge.',
    'Every shell is a rifle shot, and then the next one, and the next. You get through ten minutes with your teeth shut and your fists balled up in your sleeves.',
    'Then Khan is behind you with her hands over your ears. She keeps them there for an hour and twenty minutes. Her arms are shaking by the end, and she never once looks up at the sky.',
    { do: { m: { stress: 12, adaptation: 5, fracture: 4 } } },
  ] }] }] }] },
];

export default {
  events: [
    // ═════════════════════════ DATES (engine applies bond, stress, money) ═════════════════════════
    {
      id: 'luft.khan.date.roof', pool: 'date:roof', title: 'THE ROOF', sub: '{date}', card: false,
      beats: [
        { random: [
          [
            'You carry the mandarins up the fire stairs. Khan carries a blanket, two cushions and the hand drum, which you make her leave on the landing.',
            'khan: That one is the Second Goddess’s little brother. He sulks.',
            'player: That’s Vega.',
            'khan: He sulks either way.',
            'She peels a mandarin in one long spiral and hands you the peel first.',
          ],
          [
            'The city is a low roar from up here, far enough off to pass for weather.',
            'Khan lies with her head on your stomach and prays at the sky under her breath. Now and then she stops to tell you which star she’s asking.',
            'khan: That one owes me a favour.',
            'You fall asleep up there. When you wake, her coat is over you and she’s shivering, and she says she isn’t.',
          ],
          [
            'It’s clear enough tonight for the real stars. Khan names them all wrong, and you correct every one, and she’s outraged every time.',
            'Somewhere around Cassiopeia she stops being outraged and kisses you instead.',
            'player: That isn’t a star.',
            'khan: It’s the Third Goddess’s favourite. She told me. Hush.',
          ],
        ] },
        { do: { m: { fracture: -3 } } },
      ],
    },
    {
      id: 'luft.khan.date.riverbank', pool: 'date:riverbank', title: 'THE TAMA', sub: '{date}', card: false,
      beats: [
        { random: [
          [
            'The Tama smells of cut grass and diesel at night. On the far bank a man is practising the same four bars of trumpet, over and over.',
            { if: LOUD, then: [
              'You flinch at every high note. Khan gets up, cups her hands and bellows a hymn across the water until he packs the trumpet away.',
              'khan: Mercy is for the goddesses. I’m only staff.',
            ], else: [
              'Khan applauds every attempt, louder each time, until he gives up and goes home.',
            ] },
            'You walk two kilometres downstream with her hand in your coat pocket, because her coat doesn’t have any.',
          ],
          [
            'You skim stones. Khan can’t skim stones. She throws them overarm, to hurt the river.',
            'khan: It had it coming.',
            'player: What did the river do?',
            'khan: Ask it.',
          ],
          [
            'The grass on the bank is wet. Khan spreads her coat out for you and sits on the bare ground herself. She says the goddesses made her waterproof.',
            'You lie back. Every few minutes a train goes over the Keiō bridge, lit up and far away.',
            { if: LOUD, then: ['From down here the trains are only a long hush, like the sea.'] },
            'She kisses you between trains. Then through one.',
          ],
        ] },
      ],
    },
    {
      id: 'luft.khan.date.planetarium', pool: 'date:planetarium', title: 'THE DOME', sub: '{date}', card: false,
      beats: [
        'The planetarium in Ikebukuro has two hundred seats under a grey dome. Tonight eleven of them are taken.',
        { if: LOUD, then: ['The narrator is soft and recorded, and for a whole hour nothing in the room is louder than he is. You could live in here.'] },
        'Halfway through the autumn sky, Khan leans over and whispers, at what she believes is a whisper, that the Pleiades are seven nieces of the Third Goddess and the narrator is a liar.',
        'Somebody in row C shushes her. She shushes him back with enormous dignity.',
        'In the dark she finds your hand on the armrest and holds it through the whole winter sky, which she doesn’t argue with at all.',
        { do: { stats: { intelligence: 3 } } },
      ],
    },
    {
      id: 'luft.khan.date.aquarium', pool: 'date:aquarium', title: 'THE BIG TANK', sub: '{date}', card: false,
      beats: [
        'The aquarium at Shinagawa is blue and dim, and everyone in it talks in a murmur, as if the fish might mind.',
        'Khan doesn’t murmur. She puts both hands on the glass of the big tank and tells a sand tiger shark it’s a magnificent, cold-blooded servant of nothing.',
        'The shark goes past without looking at her.',
        'khan: Rude. Like you, the first week.',
        'player: I’m still rude.',
        'khan: To other people.',
        'In the jellyfish room she goes quiet. You time it: nine minutes, a record.',
      ],
    },
    {
      id: 'luft.khan.date.mongolian', pool: 'date:mongolian', title: 'SHIN-ŌKUBO', sub: '{date}', card: false,
      beats: [
        { random: [
          [
            'The place in Shin-Ōkubo has six tables, a felt hanging of a white horse, and a cook from Ulaanbaatar who greets Khan by shouting at her.',
            'She shouts back. It sounds like a fight. Later she tells you they were discussing the weather.',
            'khan: Bite the buuz, drink the soup out, then the rest. No. Bite. You’re squeezing it like it owes you money.',
            'The cook says something from the kitchen, and Khan throws a napkin at him.',
            'player: What did he say?',
            'khan: That you’re too thin, and I talk about you too much. He’s wrong on both counts.',
          ],
          [
            'The milk tea is salted. You hate it. You drink the whole bowl anyway, because she’s watching you drink it with her chin in her hands.',
            'khan: My grandmother makes it with a ladle. Up and down, a hundred times, to wake it up.',
            'khan: You’d like her. She’s quiet. Like a cliff.',
          ],
        ] },
        { do: { m: { energy: 6 } } },
      ],
    },
    {
      id: 'luft.khan.date.festival', pool: 'date:festival', title: 'THE TEMPLE FESTIVAL', sub: '{date}', card: false,
      beats: [
        'The festival fills three streets, and there’s a taiko troupe on a stage in front of the main hall.',
        { if: LOUD, then: [
          '!! Forty drums start at once.',
          { if: { owned: 'earplugs' }, then: ['The moulded plugs take the top off it. What’s left, you can mostly stand.'],
            else: ['You last ten minutes by the stage. Then Khan sees your face and steers you round the back of the stalls, where it’s only very loud.'] },
        ], else: [{ if: { trait: 'silence' }, then: ['You can’t hear the taiko. You feel all forty drums in your chest at once, and you stand there and let them hit you.'] }] },
        'Khan wins you a goldfish, loses it, wins it again, and names it after the Third Goddess’s least favourite cousin.',
        'khan: Disgraceful little thing. I love him.',
        'On the way out she prays at the main hall, briskly, to a god who isn’t hers.',
        'khan: He’s got a good crowd tonight. Good for him.',
      ],
    },
    {
      id: 'luft.khan.date.karaoke', pool: 'date:karaoke', title: 'BOX SIX', sub: '{date}', card: false,
      beats: [
        'The karaoke box is two metres by three, with a vinyl sofa and a songbook as thick as a dictionary.',
        { if: { all: [LOUD, { not: { owned: 'earplugs' } }] }, then: ['Before she picks up the microphone, Khan turns the volume down to two and hides the tambourine under the sofa.'] },
        'There are no hymns on the machine. She sings an enka ballad about a fishing village to the three goddesses anyway, with the words changed.',
        { prompt: 'Your turn.', choice: [
          { text: 'Sing the harmony with her.', do: { stats: { charisma: 3 } },
            then: ['Your harmony is a semitone flat the whole way through. The machine gives it 61. Khan overrules the machine and gives it a hundred.'] },
          { text: 'Find the one German song in the book.', do: { stats: { charisma: 2, willpower: 2 } },
            then: ['It’s “99 Luftballons.” You sing it start to finish in German with a perfectly straight face.', 'khan: (crying with laughter) It’s about you! There are ninety-nine of you!'] },
          { text: 'Make her sing alone.', do: { m: { stress: -2 } },
            then: ['khan: A solo for my prickly duchess. Sit down. Sit DOWN.', 'She sings for forty minutes, and you never touch the microphone.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.date.arcade', pool: 'date:arcade', title: 'THE GAME CENTRE', sub: '{date}', card: false,
      beats: [
        { if: LOUD, then: ['!! A hundred arcade machines play at you as the doors open.', 'Every machine in the building is playing its own tune, and none of them will stop.'] },
        'Khan doesn’t see the point of crane games. She spends ¥1,500 on one anyway, out of spite, and wins a plush seal on the last go.',
        'Then she finds the drum cabinet: two taiko drums in front of a screen of scrolling notes.',
        'She plays it on the hardest setting, the way she plays the prayer drum at five in the morning. A crowd of middle-school boys gathers to watch her hit every note.',
        'khan: I’ve been training for this since I was six. I didn’t even know it existed.',
        'On the train home she hands you the seal without a word. It sits on your desk for the rest of the year.',
      ],
    },
    {
      id: 'luft.khan.date.french', pool: 'date:french', title: 'GINZA', sub: '{date}', card: false,
      beats: [
        'The waiter pulls out Khan’s chair for her. She looks at it as though it might bite.',
        'The first course is one scallop on a very large plate.',
        'khan: Is that it? Is the rest coming separately?',
        { if: LOUD, then: ['Everyone here talks at library volume. You can hear cutlery three tables away and nothing else, and for once you’re the one at ease. Khan sits with her shoulders up round her ears.'] },
        'khan: (whispering, which costs her) How do people live like this?',
        'player: This is how I grew up.',
        'She spends the cheese course looking at you as if you’d told her a secret.',
        'On the way home she buys two bowls of ramen at the station and eats both.',
      ],
    },
    {
      id: 'luft.khan.date.fireworks', pool: 'date:fireworks', title: 'THE SUMIDA', sub: '{date}', card: false,
      beats: [
        'Twenty thousand shells over the river, and nearly a million people on the banks to watch them.',
        { if: { trait: 'silence' }, then: [
          'You can’t hear a single one. You feel them land in your chest a beat after the light, and you don’t flinch once.',
        ], else: [{ if: LOUD, then: [
          { if: { owned: 'earplugs' }, then: [
            '!! The first shell over the river gets through your earplugs.',
            'With the plugs settled, the rest are doors slamming somewhere down the street. Khan watches about half the display. The other half she watches you.',
          ], else: [
            '!! The first shell cracks over the river like a gunshot.',
            'You last eleven of them. Khan has her hands over your ears before the twelfth, and she keeps them there.',
          ] },
        ] }] },
        'khan: Gold! Gold and green! That one looks like a jellyfish!',
      ],
    },
    {
      id: 'luft.khan.date.kamakura', pool: 'date:kamakura', title: 'KAMAKURA', sub: '{date}', card: false,
      beats: [
        'You take the Enoden down the coast after training. It’s one carriage long and rattles like a biscuit tin.',
        'Khan bows to every shrine you pass, short and brisk, the way you’d nod to a colleague.',
        'khan: Professional courtesy. They’re working too.',
        'On the beach at Yuigahama she wades in up to her knees and shouts at the sea that it’s cold. It is.',
        { if: LOUD, then: ['The sea is the loudest thing for a kilometre in any direction, and it doesn’t hurt at all. Khan watches you work that out.'] },
        'You catch the last train back with sand in your shoes. She’s asleep on your shoulder before Fujisawa.',
      ],
    },
    {
      id: 'luft.khan.date.batting', pool: 'date:batting', title: 'THE BATTING CENTRE', sub: '{date}', card: false,
      beats: [
        { if: LOUD, then: [
          '!! Aluminium bats ring in all twelve cages.',
          { if: { owned: 'earplugs' }, then: ['With the plugs in, it’s a building site two streets away. You can bear it.'],
            else: ['You stand at the back by the vending machines, where it’s only a building site.'] },
        ] },
        'Khan takes the 120 km/h cage. She misses the first nine pitches and swears at the machine in two languages.',
        'Then she hits one so hard it rings off the back net, and turns round with both arms in the air as if she’s won the Derby.',
        'khan: Did you SEE? Did the goddesses see?',
        'player: All of Fuchu saw.',
      ],
    },

    // ═════════════════════════ SHE COMES TO YOUR RACES ═════════════════════════
    {
      id: 'luft.khan.gate', trigger: 'race_before', once: false, cooldown: 4, chance: 0.4, priority: 5,
      when: { all: [TOGETHER, { here: 'khan' }] },
      title: 'AT THE GATE', card: false,
      beats: [
        { if: { inField: 'khan' }, then: [
          'Khan is in the field today, two stalls down from you.',
          'While the handlers fuss with the doors, she leans out as far as they’ll let her and prays across the gap, low and fast. The handler beside her pretends not to hear.',
          'khan: There. Now try and beat me.',
        ], else: [{ if: { hangover: { gte: 1 } }, then: [
          'Khan is at the rail by the gate. She smells it on you before you get there. Her face doesn’t change.',
          'She prays anyway, a little longer than usual, with her hand flat on the rail next to yours.',
          'khan: (quietly) Run. We’ll talk after.',
          { do: { suspicion: { khan: 1 } } },
        ], else: [
          { random: [
            [
              'Khan has talked her way past two stewards to the rail by the gate. Nobody has managed to tell her she isn’t allowed there.',
              'For once she keeps her voice down: both hands flat on the rail, praying in her grandmother’s language, just loud enough for you.',
              'khan: Done. They’ve heard. Now go and be insufferable.',
            ],
            [
              'You find her by the gate holding a stick of incense she isn’t allowed to light. A steward is explaining this to her slowly. She nods along as if he’s the one who doesn’t understand.',
              'As the handlers lead you past, she reaches over the rail and presses her thumb to your forehead. Three words. You don’t know what they mean.',
              'player: What was that?',
              'khan: Between me and them. You just have to win.',
            ],
            [
              'The stand is already roaring when you walk out. Underneath it, from the rail by the gate, somebody is humming.',
              'It’s the dawn prayer, the quiet version she learned for you.',
              { if: LOUD, then: ['You shouldn’t be able to pick it out of all that. You can.'] },
              'khan: Ears up, duchess.',
            ],
          ] },
        ] }] },
        { do: { raceMod: { noise: 0.85, stats: { willpower: 1.03 }, label: 'Khan prayed at the gate' } } },
      ],
    },

    // ═════════════════════════ CALENDAR ═════════════════════════
    {
      id: 'luft.khan.cal.valentine', trigger: 'turn', once: false, cooldown: 20, priority: 20,
      when: { all: [{ month: 2, half: 'early' }, { met: 'khan' }, NOT_LEFT, NEAR, { any: [CAMPUS, TOGETHER] }] },
      title: 'GIRI', sub: 'Valentine’s Day',
      beats: [
        'Valentine’s Day. In Japan the girls give the chocolate, and there are rules.',
        { if: { notFlag: 'calValExplained' }, then: [
          '~ Giri-choco, obligation chocolate, goes to everyone you owe: teammates, your trainer, the man at the konbini. Honmei-choco goes to one person, and if you can help it, you make it yourself.',
          { do: { flags: { calValExplained: true } }, silent: true },
        ] },
        { if: { rstage: 'khan', lte: 1 }, then: [
          'Khan has bought a sack of the cheapest chocolate in the konbini and is handing it out along the corridor like alms, with a blessing for each girl.',
          'She gets to you last and drops one square into your palm.',
          'khan: Obligation chocolate! I’m so deeply obliged to you. You exhaust me.',
          { do: { flags: { khanChoco: 'giri' } }, silent: true },
        ] },
        { if: { rstage: 'khan', eq: 2 }, then: [
          'Khan hands out giri-choco all along the corridor, a square and a blessing for every girl on the floor.',
          'You don’t get a square.',
          'That night there’s a box outside your door, wrapped in newspaper and tied with the red cord off her drum. Inside is a lump of handmade chocolate shaped roughly like a horse. Or a goddess. Possibly both.',
          'At breakfast Khan won’t look at you. She prays at her rice, louder than usual.',
          'khan: (without looking up) It’s giri. Obligation. I’m extremely obliged.',
          'player: Giri doesn’t come tied up with your drum cord.',
          'khan: ...It was the only string I had.',
          { do: { flags: { khanChoco: 'honmei' } }, silent: true },
        ] },
        { if: TOGETHER, then: [{ if: CAMPUS, then: [
          'Khan has told the whole corridor that giri-choco is suspended this year by order of the goddesses.',
          'She made yours in the dormitory kitchen at four in the morning. You know because you heard her. Everyone heard her. She dropped the tray twice.',
        ], else: [{ if: HOME, then: [
          'Khan made yours in the kitchen at four in the morning. You know because you were asleep two metres away until she dropped the tray. She dropped it twice.',
        ], else: [
          'Khan turns up at your door before training with a parcel wrapped in newspaper. She made it in the Dormitory B kitchen at four in the morning, she says, and got thrown out of the kitchen twice.',
        ] }] },
          'It’s a slab of dark chocolate with a lopsided crown scratched into the top with a fork.',
          'khan: Honmei. Obviously. Look at it. Look how serious it is.',
          { do: { flags: { khanChoco: 'honmei' } }, silent: true },
        ] },
        { prompt: 'And from you?', choice: [
          { text: 'Give her the chocolate from Ginza.', req: { has: 'chocolate' }, lockText: 'You didn’t buy any. Of course you didn’t.',
            do: { inv: { chocolate: -1 }, bond: { khan: 5 }, flags: { luftChoco: 'honmei' } },
            then: [{ if: { rstage: 'khan', lte: 1 }, then: [
              'Khan reads the gold lettering on the lid. Then she looks at you for a long time.',
              'khan: That isn’t obligation chocolate.',
              'player: It’s whatever I say it is.',
              'She doesn’t eat it. It goes up on the shelf with the goddesses, and it stays there.',
            ], else: [
              'Khan eats one piece with her eyes shut. Then she closes the box and puts it up on the shelf with the goddesses.',
              'khan: They can look. They can’t have any.',
            ] }] },
          { text: 'Buy her a square of giri-choco at the konbini.', do: { m: { money: -100 }, flags: { luftChoco: 'giri' } },
            then: [{ if: { rstage: 'khan', lte: 1 }, then: [
              'khan: Obligation! From you! I’ll treasure the insult forever.',
              { do: { rivalry: { khan: 3 } } },
            ], else: [
              'She takes it and thanks you, very properly.',
              'For the rest of the night she doesn’t call you anything, not duchess, not creature.',
              { do: { bond: { khan: -3 } } },
            ] }] },
          { text: 'Nothing. The confectioners made this holiday up.', do: { flags: { luftChoco: 'none' } },
            then: [{ if: { rstage: 'khan', lte: 1 }, then: [
              'khan: A purist! The goddesses respect a purist.',
            ], else: [
              'khan: Hm.',
              'That’s all she says about it, all night.',
              { do: { bond: { khan: -2 } } },
            ] }] },
        ] },
      ],
    },
    {
      id: 'luft.khan.cal.whiteday', trigger: 'turn', once: false, cooldown: 20, priority: 20,
      when: { all: [{ month: 3, half: 'early' }, { met: 'khan' }, { any: [{ flag: 'khanChoco' }, { flag: 'luftChoco' }] }, NOT_LEFT, NEAR] },
      title: 'WHITE DAY', sub: 'A month later',
      beats: [
        { if: { notFlag: 'calWhiteExplained' }, then: [
          '~ White Day: a month after Valentine’s, whoever got chocolate gives something back. The rule is three times the value. Nobody has ever checked.',
          { do: { flags: { calWhiteExplained: true } }, silent: true },
        ], else: ['White Day again. Three times the value.'] },
        { if: { flag: 'luftChoco', eq: 'honmei' }, then: [{ if: TOGETHER, then: [
          'Khan’s present is a cassette tape, in a case she has covered with moon stickers.',
          'Side A is forty-five minutes of her humming the dawn prayer, recorded under a blanket to keep it quiet. Side B is the Tama at night.',
          'khan: For when I’m away at races. Three times the value. I did the maths.',
          { do: { m: { stress: -6, fracture: -4 }, flags: { khanTape: true } } },
        ], else: [
          'Khan lines three things up on your desk: a white handkerchief folded into a crane, three mandarins, and a stick of her good sandalwood.',
          'khan: Three times. I counted. Don’t look at me like that.',
          { do: { bond: { khan: 3 }, m: { stress: -4 } } },
        ] }] },
        { if: { flag: 'khanChoco', eq: 'honmei' }, then: [
          { if: { flag: 'luftChoco', eq: 'honmei' }, then: ['Your turn.'], else: ['Your turn. Khan is pretending very hard not to know what day it is.'] },
          { prompt: 'What do you give her?', choice: [
            { text: 'The good chocolate from Ginza.', req: { has: 'chocolate' }, lockText: 'You haven’t got any. Great.',
              do: { inv: { chocolate: -1 }, bond: { khan: 4 } },
              then: ['khan: Ginza! That’s three times the value at least. Five.'] },
            { text: 'Incense and mandarins from the temple shop.', req: { money: { gte: 4000 } },
              do: { m: { money: -4000 }, bond: { khan: 5 } },
              then: ['She lights a stick straight away and eats a mandarin in the smoke, very pleased with you.'] },
            { text: 'Write her something.', req: { meter: 'worth', gte: 30 }, lockText: 'Every line sounds like somebody else’s. Forget it.',
              do: { bond: { khan: 6 }, m: { worth: 1 } },
              then: [
                'Four lines in German, with the Japanese underneath, badly.',
                'Of course she reads them out loud. Twice. The second time, quietly.',
                'khan: Again. The German ones.',
              ] },
            { text: 'Forget.', do: { bond: { khan: -4 }, rivalry: { khan: 3 } },
              then: [{ if: TOGETHER,
                then: ['She doesn’t mention it. The next morning she drums the dawn prayer at full volume for the first time in months.'],
                else: ['khan: Forgotten! Completely, gloriously forgotten. I’ll put it in my prayers.'] }] },
          ] },
        ], else: [
          { if: { flag: 'luftChoco', eq: 'giri' }, then: [
            'Khan counts three squares of konbini chocolate onto your desk, one at a time.',
            'khan: Three times. The goddesses are sticklers.',
            { do: { bond: { khan: 1 }, rivalry: { khan: 1 } } },
          ] },
          { if: { flag: 'luftChoco', eq: 'none' }, then: [
            'Khan follows you around all day reminding you that you owe her for one square of obligation chocolate, at three times the value.',
            'In the end you buy her three squares at the konbini to make it stop. She counts them twice.',
            { do: { m: { money: -300 }, rivalry: { khan: 2 } } },
          ] },
        ] },
        { do: { flags: { khanChoco: false, luftChoco: false } }, silent: true },
      ],
    },
    {
      id: 'luft.khan.cal.tanabata', trigger: 'turn', once: false, cooldown: 20, priority: 20,
      when: { all: [{ turn: 12 }, { met: 'khan' }, NOT_LEFT, NEAR] },
      title: 'TANABATA', sub: 'Early July',
      beats: [
        { if: CAMPUS, then: ['Somebody has tied a bamboo branch to the railing outside Dormitory B, and by evening it’s heavy with paper strips.'],
          else: ['The shopping arcade by Fuchu station has put its Tanabata bamboo up, and by evening it’s heavy with paper strips. Khan meets you there after training.'] },
        { if: { notFlag: 'calTanaExplained' }, then: [
          '~ Once a year the weaver and the herdsman are allowed across the river of stars to meet. You write a wish on a strip of paper and tie it to the bamboo, and maybe it comes true.',
          { do: { flags: { calTanaExplained: true } }, silent: true },
        ] },
        'khan: Two minor sky spirits with a scheduling problem. Not my department. I’m writing to them anyway, it’s polite.',
        { if: { rstage: 'khan', lte: 1 }, then: [{ if: ROOM,
          then: ['Her strip goes on the top branch, in letters three centimetres high: MAY MY ROOMMATE GROW TO HATE ME ENOUGH TO WIN.'],
          else: ['Her strip goes on the top branch, in letters three centimetres high: MAY MY RIVAL GROW TO HATE ME ENOUGH TO WIN.'] }] },
        { if: { rstage: 'khan', eq: 2 }, then: ['She writes hers with her back to you and ties it so high you’d need a ladder.'] },
        { if: TOGETHER, then: ['She writes hers in Mongolian so you can’t read it, then tells you what it says anyway. It’s about you. It goes on for some time.'] },
        { prompt: 'What do you write?', choice: [
          { text: '“Let me win.”', do: { stats: { willpower: 4 } }, then: ['khan: Greedy. Good.'] },
          { text: '“Let it be quiet.”', if: LOUD, do: { m: { stress: -4 } },
            then: ['You tie it low on the branch, where nobody will look. Khan finds it anyway. She talks at half volume for the rest of the night and doesn’t say why.'] },
          { text: '“Let me go home.”', do: { m: { honor: 1, fracture: 2 } },
            then: ['khan: Home to them?', 'You don’t answer. She doesn’t push.'] },
          { text: '“Let her stay.”', if: TOGETHER, req: { meter: 'worth', gte: 25 }, lockText: 'Not where she could read it. Not ever.',
            do: { bond: { khan: 4 }, m: { worth: 1 } },
            then: [
              'You don’t say who “her” is. Khan reads it and doesn’t say anything for a long time.',
              'khan: The weaver and the herdsman get one night a year. Amateurs.',
            ] },
        ] },
        { random: [
          ['It starts to rain at nine, which means the weaver and the herdsman don’t get across this year. Khan goes out and shouts at the sky on their behalf until she’s soaked through.'],
          [],
          [],
        ] },
      ],
    },
    {
      id: 'luft.khan.cal.fireworks', trigger: 'turn', once: false, cooldown: 20, priority: 20,
      when: { all: [{ turn: 13 }, { met: 'khan' }, { not: { programYear: 2 } }, NOT_LEFT, NEAR, { any: [CAMPUS, { rstage: 'khan', gte: 2 }] }] },
      title: 'TWENTY THOUSAND', sub: 'The Sumida River fireworks',
      beats: [
        'Saturday is the Sumida River fireworks: twenty thousand shells over the river in ninety minutes, and nearly a million people on the banks.',
        { if: { rstage: 'khan', lte: 1 }, then: [
          'Khan is going with half of Dormitory B. She invites you in the corridor, at the top of her voice, where everyone can hear you say no.',
          'khan: Twenty thousand explosions, duchess! Every one a little prayer!',
          { prompt: 'The whole corridor is listening.', choice: [
            { text: 'Go, to spite her.', do: { rivalry: { khan: 3 } },
              then: [...FIREWORKS_GO, 'On the train home she doesn’t gloat once. You keep waiting for it.', { do: { bond: { khan: 4 } } }] },
            { text: 'Say no.', do: { rivalry: { khan: 2 } },
              then: [
                { if: LOUD, then: ['You spend the evening with the window shut and a pillow over your head, and you still hear the first one go up.'] },
                'She comes back at eleven with a paper fan for you, a goldfish printed on it, and a burn on her thumb she won’t explain.',
              ] },
          ] },
        ], else: [
          'Khan has wanted to see them for years. She bought a yukata for it in May. She hasn’t asked you to come. She’s spent two weeks not asking.',
          'khan: I don’t have to go. Truly. It’s only fire. The goddesses have seen plenty of fire.',
          { prompt: 'She’s already holding the yukata.', choice: [
            { text: 'Go with her.',
              then: [...FIREWORKS_GO, 'khan: Next year we watch from very far away. Chiba. The moon.', { do: { bond: { khan: 6 } } }] },
            { text: 'Tell her to go without you.', kind: true, do: { bond: { khan: 2 }, castMood: { khan: -1 } },
              then: [
                'khan: Are you sure? I’ll be back by ten. By nine.',
                'She goes. At eight your keitai rings, and it’s her, on the bridge, holding the phone up to the sky so you can hear one shell go off, small and far away, like a knock on a door down the corridor.',
                'khan: That was a gold one!',
                { if: HOME, then: ['She comes home at ten, quieter than she left.'],
                  else: ['At ten she knocks on your door on her way back, quieter than she left.'] },
              ] },
            { text: 'Let her stay in with you.', do: { bond: { khan: 2 }, m: { stress: -4, worth: -1 }, castMood: { khan: -1 } },
              then: [
                'She stays, and makes a show of not minding: barley tea, the window shut, the radio on low.',
                'At half past seven the shells start going up thirty kilometres away. You watch her not look at the window for an hour and a half.',
              ] },
          ] },
        ] },
      ],
    },
    {
      // 2003: the fireworks fall in the same fortnight as Spießkönig's death (luft.y2.mother, same turn).
      id: 'luft.khan.cal.fireworks.quiet', trigger: 'turn', priority: 30,
      when: { all: [{ programYear: 2 }, { turn: 13 }, { met: 'khan' }, SHARED] },
      title: 'SATURDAY', sub: 'The Sumida River fireworks', card: false,
      beats: [
        'Khan has talked about the Sumida fireworks since May. This week she doesn’t mention them once.',
        { if: LOUD, then: ['At half past seven the first shells go up thirty kilometres away. You hear them anyway through the shut window, faint as knocking.'],
          else: ['At half past seven the curtains flicker. The fireworks have started, thirty kilometres away.'] },
        'Khan gets up, pulls the curtains, and sits on the floor with her back against the side of your bed.',
        { if: { trait: 'silence' }, then: ['She sits with her shoulder against your knee and doesn’t move until it’s over.'],
          else: ['She hums all evening, some tune from the steppe that isn’t a prayer, so you have something else to listen to.'] },
        { do: { bond: { khan: 4 }, m: { stress: -4 } } },
      ],
    },
    {
      id: 'luft.khan.cal.christmas', trigger: 'turn', once: false, cooldown: 20, priority: 20,
      when: { all: [{ turn: 23 }, { met: 'khan' }, NOT_LEFT, NEAR] },
      title: 'CHRISTMAS EVE', sub: 'Late December',
      beats: [
        'In Japan, Christmas Eve is a night for couples. Every bakery in Tokyo has a queue out the door for strawberry shortcake.',
        { if: { rstage: 'khan', lte: 1 }, then: [{ if: CAMPUS, then: [
          'Khan has opinions about other people’s gods, and tonight she shares them with the little plastic tree in the dormitory lobby.',
          'khan: Born in a stable with the animals watching. I like him. He’d have done well on the steppe.',
          'She leaves a mandarin under the tree for him, one professional to another.',
          'Then she sits at the lobby window and narrates the couples going past, loudly, through the glass.',
        ], else: [
          'Khan turns up at your door at nine, scandalised. She had to queue behind forty couples for the bus.',
          'khan: Born in a stable with the animals watching. I like him. He’d have done well on the steppe.',
          'She left a mandarin under the plastic tree in the Dormitory B lobby, she says, one professional to another.',
          'Then she stands at your window and narrates the couples going past in the street, loudly, through the glass.',
        ] },
          'khan: You, March. You, never. You, the tall one, you could do better.',
          'You nearly laugh. She sees it, and she’ll be insufferable about it for a week.',
          { do: { bond: { khan: 3 }, rivalry: { khan: 2 } } },
        ] },
        { if: { rstage: 'khan', eq: 2 }, then: [
          { if: ROOM, then: ['Khan has found out what Christmas Eve is for in this country. She’s outraged about it, at length, to the room in general, without once looking at you.'],
            else: ['Khan turns up at your door at eight. She has found out what Christmas Eve is for in this country, and she’s outraged about it, at length, without once looking at you.'] },
          'khan: A god’s birthday, and they spend it holding hands under some light bulbs. If it were the Second Goddess’s birthday...',
          'player: What would you do?',
          'khan: Something much louder.',
          'She has a shortcake with her, in a box from the bakery by the station. It’s the size for two.',
          'khan: It was the only size they had.',
          'The bakery has a window full of every size there is. You walk past it every day.',
          { prompt: 'The cake is sitting there.', choice: [
            { text: 'Get two forks.', do: { bond: { khan: 4 } }, then: ['khan: Fine. For the god. It is his birthday.'] },
            { text: 'Say nothing about the cake.', do: { rivalry: { khan: 3 } }, then: ['She eats the whole thing herself, very slowly, staring at you the entire time.'] },
          ] },
        ] },
        { if: TOGETHER, then: [
          'Khan has decided the two of you are going to see the Christmas lights in Shinjuku, because every couple in Tokyo will be there and she wants them to see you.',
          { prompt: 'Where do you spend it?', choice: [
            { text: 'Shinjuku, with everyone else.', do: { bond: { khan: 6 } }, then: [
              'Every tree on the south side of the station is strung with white lights, and fifty thousand people shuffle under them at a murmur.',
              { if: LOUD, then: ['Fifty thousand murmurs add up to a roar. You keep your hand in her coat pocket and your eyes on the lights.', { do: { m: { stress: 4 } } }] },
              'Khan tells three separate strangers that you’re spoken for, by order of the three goddesses. None of them asked.',
              'On the way back a church has its doors open and a choir going. She stops and listens to the whole carol with her hat in her hands, then critiques it all the way to the platform.',
              'khan: Good tenor. Weak theology. I’d go again.',
            ] },
            { text: 'Stay in. The floor, the cake, two forks.', do: { bond: { khan: 4 }, m: { stress: -5 } }, then: [
              { if: ROOM, then: ['You eat a strawberry shortcake off the lid of its box on the floor of your room, with two forks and the radiator knocking.'],
                else: ['You eat a strawberry shortcake off the lid of its box on the floor, with two forks and the kerosene heater ticking.'] },
              'khan: Yours is the one with the stable?',
              'player: He’s not mine.',
              'khan: He’s somebody’s, and it’s his birthday.',
              'She sings him a Mongolian birthday song, very softly. Then a second verse to the same tune, which is for you.',
            ] },
          ] },
        ] },
      ],
    },

    // ═════════════════════════ SHE NOTICES YOUR DRINKING (suspicion ladder) ═════════════════════════
    {
      id: 'luft.khan.caught.1', trigger: 'turn', priority: 25,
      when: { all: [{ suspicion: 'khan', gte: 2 }, { met: 'khan' }, HOME] },
      title: 'THE SMELL', sub: 'Khan noticed', card: false,
      beats: [
        { if: TOGETHER, then: [
          'khan: You came in at two last night. You were very careful with the door.',
          'khan: You’re never careful with the door.',
        ], else: [
          'Khan sniffs the air when you come in, like a dog at a picnic.',
          { if: CAMPUS, then: ['khan: You smell like the machine behind Dormitory B, my sour little sunrise. Did you lie down in it?'],
            else: ['khan: You smell like the bottom of a beer crate, my sour little sunrise. Did you sleep in one?'] },
        ] },
        { prompt: 'She’s waiting.', choice: [
          { text: 'Say somebody spilled a beer on you.', then: [{ if: { lied: 'khan' }, then: [
            'khan: You told me something like that before. I believed you before.',
            'She goes back to her prayers and doesn’t say goodnight.',
            { do: { bond: { khan: -4 }, rivalry: { khan: 3 } } },
          ], else: [
            'khan: Ah. Somebody. How careless of somebody.',
            'You watch her decide to let it go.',
            { do: { lied: 'khan', suspicion: { khan: -2 }, m: { worth: -1 } } },
          ] }] },
          { text: 'Tell her the truth. A can. Maybe two.', do: { bond: { khan: 4 }, m: { stress: 4, alcohol: -3 }, suspicion: { khan: -1 }, flags: { khanKnowsDrink: true } },
            then: [
              'She goes quiet for a while. With Khan, that’s the bad sign.',
              'khan: Thank you for not lying. I’d have known, and then I’d have had to pretend I didn’t, and I’m terrible at pretending.',
              'khan: Next time, wake me up. I love being woken up for a fight.',
            ] },
          { text: '“That’s none of your business.”', do: { rivalry: { khan: 4 }, bond: { khan: -2 } },
            then: [
              { if: ROOM, then: ['khan: It’s a very small room, duchess. Everything in it is my business.'],
            else: ['khan: I sleep two metres from you, duchess. Everything in here is my business.'] },
              'The drum the next morning is louder than it’s been in weeks.',
            ] },
        ] },
      ],
    },
    {
      id: 'luft.khan.caught.2', trigger: 'turn', priority: 26,
      when: { all: [{ suspicion: 'khan', gte: 4 }, { seen: 'luft.khan.caught.1' }, HOME] },
      title: 'EVIDENCE', sub: 'Khan noticed again',
      beats: [
        'You come back from training to three empty cans and half a bottle of shōchū lined up on your desk, labels facing out.',
        'Khan is sitting on her bed with her hands in her lap. She isn’t praying. You’ve never seen her sit still without praying.',
        { if: TOGETHER,
          then: ['khan: I counted. I didn’t want to count. Then I counted again, in case I’d got it wrong.'],
          else: ['khan: I’m not your mother. I’m nobody’s mother, the goddesses forbid it. But I’m the one who’d find you.'] },
        { prompt: 'The bottle is between you.', choice: [
          { text: 'Say they’re old. Months old. You forgot to throw them out.', then: [{ if: { lied: 'khan' }, then: [
            'khan: You lied to me once already. I let you have that one.',
            'She pours the shōchū down the sink while you watch, then drops the cans in the bin one at a time.',
            { do: { bond: { khan: -5 }, rivalry: { khan: 4 }, m: { stress: 6 }, castMood: { khan: -1 } } },
          ], else: [
            'khan: Months.',
            'She looks at the can with your thumbprint still in the dent. Then at you.',
            'khan: All right.',
            'She puts them in the bin herself.',
            { do: { lied: 'khan', suspicion: { khan: -2 }, m: { worth: -2 } } },
          ] }] },
          { text: 'Tell her. All of it, or most of it.', do: { bond: { khan: 6 }, m: { stress: 6, alcohol: -6, worth: 1 }, suspicion: { khan: -1 }, flags: { khanKnowsDrink: true } },
            then: [
              { if: { all: [{ phase: 'post' }, { hail: 'house' }] },
                then: ['You tell her about the kiosk by the station, and the corner table at the Gasthaus, and how long it’s been going on. She listens to the whole thing without interrupting once.'],
                else: ['You tell her about the machine, and the bar with no name, and how long it’s been going on. She listens to the whole thing without interrupting once.'] },
              'khan: Right.',
              'She pours the bottle down the sink, rinses it, and stands it on the goddesses’ shelf with a stick of incense in it.',
              'khan: Now it’s holy. Now you can’t touch it.',
            ] },
          { text: 'Say nothing. Put them in your bag.', do: { rivalry: { khan: 5 }, bond: { khan: -4 } },
            then: [
              'She watches you do it, and doesn’t say a word all evening.',
              'In the morning there’s no drum. There’s no prayer at all.',
            ] },
        ] },
      ],
    },
    {
      id: 'luft.khan.caught.3', trigger: 'turn', priority: 27,
      when: { all: [{ suspicion: 'khan', gte: 6 }, { seen: 'luft.khan.caught.2' }, HOME] },
      title: 'TWO IN THE MORNING', sub: 'Khan stops pretending',
      beats: [
        'It’s two in the morning. The lamp clicks on before you’ve got the door shut.',
        'Khan is sitting up in bed, fully dressed. She’s been waiting.',
        'khan: Sit down. No, on my bed, where I can see you.',
        { if: TOGETHER, then: [
          'khan: There were four before you. I watched every one of them win and walk away from me, and I didn’t mind, because that was the job.',
          'khan: You don’t get to walk away from me into a bottle. I won’t have it. I’ll drum at five every morning for the rest of your life if I have to.',
        ], else: [
          'khan: I make girls hate me so they run. That’s all I do. I don’t make them drink.',
          { if: LOUD, then: ['khan: Is it me? The noise I make? Tell me if it’s the noise.'], else: ['khan: Is it me? Tell me if it’s me.'] },
        ] },
        { prompt: 'She means it.', choice: [
          { text: '“It was one drink.”', then: [{ if: { lied: 'khan' }, then: [
            'khan: No.',
            'That’s all. She doesn’t argue. She turns the lamp off and lies down facing the wall, and neither of you sleeps.',
            { do: { bond: { khan: -6 }, m: { stress: 8, worth: -2 }, castMood: { khan: -1 } } },
          ], else: [
            'She looks at you for a long time. Then she turns off the lamp.',
            'khan: One drink. All right. Goodnight, duchess.',
            'At five there’s no drum. You can’t tell if she’s asleep.',
            { do: { lied: 'khan', suspicion: { khan: -3 }, m: { worth: -3, stress: 4 } } },
          ] }] },
          { text: 'Tell her it isn’t her. It’s the quiet it buys.', kind: true,
            do: { bond: { khan: 8 }, m: { stress: 8, alcohol: -8, worth: 2 }, suspicion: { khan: -2 }, flags: { khanKnowsDrink: true, khanPact: true } },
            then: [
              'player: It isn’t you. You’re the loudest thing in my life, and you’re not why.',
              'player: It makes everything step back. Nothing else does that.',
              'khan: I could learn to.',
              'She says it so quietly you nearly miss it.',
              'khan: Wake me. Every time. I’m not asking.',
            ] },
          { text: '“Leave it alone, Khan.”', do: { rivalry: { khan: 6 }, bond: { khan: -3 }, m: { stress: 5 } },
            then: [
              'khan: No. If you want someone who’ll leave it alone, find someone who doesn’t care. That isn’t me.',
              'She doesn’t turn the lamp off. She sits up with it on until you fall asleep.',
            ] },
        ] },
      ],
    },

    // ═════════════════════════ INVITATIONS (she asked; engine applies the small bond) ═════════════════════════
    {
      id: 'luft.khan.inv.roof', pool: 'invite:khan:roof', cooldown: 3, title: 'THE ROOF', sub: 'Tonight', card: false,
      beats: [
        { random: [
          [
            'She’s brought a bag of mandarins and a thermos of tea gone lukewarm. It’s too cloudy for stars, so she prays at the clouds instead, to shame them.',
            'They stay put. She takes it personally.',
            'You sit with your back against the water tank and eat four mandarins. It’s the quietest place in Fuchu, apart from her.',
          ],
          [
            'Up on the roof the traffic is a long way down. Khan lies flat on her back and tells you about her grandmother’s ger, and how the felt walls breathe in and out with the wind.',
            'khan: You could sleep for a week there. Nothing to hear but sheep.',
            'player: I’d hear the sheep.',
            'khan: I’d shout at them for you.',
          ],
        ] },
        { do: { m: { fracture: -2 } } },
      ],
    },
    {
      id: 'luft.khan.inv.prayer', pool: 'invite:khan:prayer', cooldown: 4, title: 'EVENING PRAYER', sub: 'Tonight', card: false,
      beats: [
        { random: [
          ['Three sticks of incense, the drum on her knee, and you on the second cushion, sullen as required.'],
          ['Khan lights the incense and tells you which goddess is on duty tonight. The Second. She’s in a mood, so kneel up straight.'],
        ] },
        { if: LOUD, then: ['She plays with her palm flat on the skin so it thuds instead of ringing, and doesn’t mention it.'] },
        'khan: Repeat after me. No, louder. No, that’s too loud. Who taught you to pray, a goose?',
        { choice: [
          { text: 'Repeat after her.', do: { stats: { willpower: 2 } }, then: ['You get through the whole prayer. She looks so pleased you almost regret it.'] },
          { text: 'Kneel there and say nothing.', do: { rivalry: { khan: 2 }, m: { stress: -2 } }, then: ['She prays for both of you, twice as loud, to make up the volume.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.inv.food', pool: 'invite:khan:food', cooldown: 4, title: 'BUUZ', sub: 'Tonight', card: false,
      beats: [
        { random: [
          [
            'Khan has a bag of buuz from Shin-Ōkubo, still warm, and a great many opinions about how you eat them.',
            'Your first one squirts hot soup down your chin.',
            'khan: You BITE first. Then you drink. Then you eat. A child could do it.',
            'She hands you a tissue, and while you’re using it she eats two of yours.',
          ],
          [
            'Twenty-four buuz in a paper bag. Khan ate five of them on the train.',
            'khan: The cook sent extra. He says the German girl looks like a coat hanger.',
            'player: Tell him thanks.',
            'khan: I told him you’d say something rude. Don’t make me a liar.',
            'You eat nine. She counts every one out loud.',
          ],
        ] },
        { do: { m: { energy: 5 } } },
      ],
    },
    {
      id: 'luft.khan.inv.tea', pool: 'invite:khan:tea', cooldown: 4, title: 'MILK TEA', sub: 'Room 214', card: false,
      beats: [
        'The hot plate lives under Khan’s bed, behind a box marked SCRIPTURE. The dorm mother has never opened a box marked SCRIPTURE.',
        'She pours the tea from a height with a soup ladle, again and again, until it froths. There’s a brown spot on the ceiling over her desk from last winter.',
        'khan: Two bowls. One for you and one for the goddesses. I drink theirs. They don’t mind.',
        { do: { m: { stress: -2 } } },
      ],
    },
    {
      // She left you (khan.js). She still asks, sort of.
      id: 'luft.khan.inv.left', pool: 'invite:khan:left', title: 'TONIGHT', card: false,
      beats: [
        { random: [
          ['You eat dinner at the same table. She talks to the girl on her other side the whole time, loudly, and passes you the soy sauce before you ask for it.'],
          ['She walks you back from the track at your pace, half a step behind, and talks about the weather in Ulaanbaatar. She’s never once talked about the weather.'],
          [{ if: ROOM, then: ['She reads scripture on her own bed, facing the wall, under her breath. You read on yours. Neither of you turns the light off until one.'],
            else: ['She rings at ten and says nothing for a minute. Then she says goodnight and hangs up.'] }],
        ] },
      ],
    },
    {
      id: 'luft.khan.inv.drum', pool: 'invite:khan:drum', once: true, title: 'THE DRUM', sub: 'Room 214', card: false,
      beats: [
        'Khan sits you on the floor and puts the hand drum in your lap.',
        'khan: It crossed the Gobi on a camel, so be respectful. Thumb here. Heel of the hand there. Gently.',
        { if: LOUD, then: [
          'Your first beat is barely a tap, and it still goes through your teeth. She puts her hand over yours and shows you how to damp the skin so it thuds instead of ringing.',
          { do: { m: { adaptation: 2 } } },
        ], else: ['You hit it hard. She winces. You enjoy that more than you should.'] },
        'khan: Good. Now you can wake me up at five for a change.',
      ],
    },
    {
      id: 'luft.khan.inv.tv', pool: 'invite:khan:tv', cooldown: 6, title: 'THE TAPES', sub: 'Tonight', card: false,
      beats: [
        'Khan has taped the weekend’s races off the common-room television. She plays them for you with the sound off and does the commentary herself.',
        'khan: And there goes the favourite, a mournful little potato of a runner, carrying the hopes of a nation that should know better.',
        { if: { lastRace: { recent: 2 } }, then: ['She taped your race too. She fast-forwards to the last furlong and makes you watch it four times.'] },
        { do: { stats: { intelligence: 3 } } },
      ],
    },
    {
      id: 'luft.khan.inv.steppe', pool: 'invite:khan:steppe', once: true, title: 'A PARCEL FROM MÖRÖN', card: false,
      beats: [
        'The parcel is wrapped in a flour sack and tied with horsehair.',
        'Inside there’s a brick of tea, a bag of dried curd hard enough to crack a tooth, and a letter in Mongolian that Khan reads aloud, translating as she goes.',
        'khan: She says eat. She says pray. She says, is the German girl still angry. I told her about you.',
        'player: What did you tell her?',
        'khan: That you’re angry.',
        'She gives you a piece of the curd. You can’t bite it, so you suck on it for an hour while she reads the letter again, quietly, for herself.',
        { do: { bond: { khan: 3 }, m: { stress: -3 } } },
      ],
    },
    {
      id: 'luft.khan.inv.quiet', pool: 'invite:khan:quiet', cooldown: 4, when: TOGETHER, title: 'A QUIET NIGHT', sub: 'Her words', card: false,
      beats: [
        'Her idea of a quiet night: the lamp off, the window open a crack, the drum wrapped in a towel on the shelf where neither of you can see it.',
        'For a long time neither of you says anything. You keep waiting for her to crack. She doesn’t.',
        'khan: (very low) Is this right? Is this how you do it?',
        'player: You’re doing fine.',
        'khan: It’s horrible. I love it.',
        { do: { m: { stress: -4, fracture: -3 } } },
      ],
    },

    // ═════════════════════════ EVENINGS IN THE ROOM ═════════════════════════
    {
      id: 'luft.khan.eve.letter', pool: 'evening:khan', once: true, chance: 0.45,
      when: { all: [ROOM, { rstage: 'khan', lt: 3 }, NOT_LEFT] },
      title: 'SUNDAY LETTERS', sub: 'Room 214', card: false,
      beats: [
        'Khan writes to her grandmother every Sunday, at enormous length, with her tongue between her teeth.',
        'khan: How do you spell your name? The one with the dots.',
        'player: Why?',
        'khan: She asks about you. I complain about you. I want to spell it properly when I complain.',
        'You spell it for her. She writes it a centimetre high and underlines it twice.',
      ],
    },
    {
      id: 'luft.khan.eve.study', pool: 'evening:khan', cooldown: 10, chance: 0.4, when: { all: [SCHOOL, NOT_LEFT] },
      title: 'THE MEIJI RESTORATION', sub: 'Room 214', card: false,
      beats: [
        'Khan is supposed to be studying for the history exam. Instead she reads the textbook aloud in the voice of the Second Goddess, who is not impressed by the Meiji Restoration.',
        'khan: “In 1868 the emperor...” Pathetic. She was old in 1868.',
        'You get through two chapters of your own anyway. Afterwards she quizzes you on hers and gets every answer right, in the wrong order, on purpose.',
        { do: { stats: { intelligence: 3 } } },
      ],
    },
    {
      id: 'luft.khan.eve.tape', pool: 'evening:khan', once: true, chance: 0.4, when: { all: [ROOM, LOUD, NOT_LEFT] },
      title: 'DRAUGHT TAPE', sub: 'Room 214', card: false,
      beats: [
        'They’ve been digging up the main road all week. Khan comes back with two rolls of draught tape and spends the evening sealing the window, explaining every strip at full volume.',
        'khan: This one is for the drill. This one is for the man who shouts at the drill.',
        'It doesn’t do much. It does a little.',
        { do: { m: { stress: -2 } } },
      ],
    },
    {
      id: 'luft.khan.eve.braid', pool: 'evening:khan', cooldown: 12, chance: 0.5, when: TOGETHER,
      title: 'A PATTERN FOR TRAVELLING', card: false,
      beats: [
        'Khan wants to braid your hair the way her grandmother braided hers, tight, in a pattern for travelling.',
        'khan: For when you go somewhere. So you come back.',
        'It takes forty minutes and pulls the whole time. You don’t tell her to stop.',
        { do: { m: { worth: 1 } } },
      ],
    },
  ],

  // ═════════════════════════ THE LIVING CAST: KHAN ═════════════════════════
  castLife: {
    khan: {
      invites: [...notLeft([
        { kind: 'roof', text: 'A mandarin on your pillow with ROOF written on it in marker.', when: ROOM },
        { kind: 'roof', text: 'Khan bangs on the door from the corridor: “Roof. Now. The stars are misbehaving and I need a witness.”', when: ROOM },
        { kind: 'roof', text: 'A note in Khan’s enormous capitals, slid under the bathroom door: COME UP. BRING NOTHING. I HAVE MANDARINS.', when: { all: [{ rstage: 'khan', gte: 2 }, ROOM] } },
        { kind: 'prayer', text: 'Khan wants you at evening prayer. “You don’t have to believe,” she says. “Kneel near me and look sullen. They like it.”' },
        { kind: 'prayer', text: 'Khan has lit three sticks of incense and put a cushion out on your side of the shelf.', when: ROOM },
        { kind: 'food', text: 'Khan has a bag of buuz from Shin-Ōkubo and says she can’t possibly eat twenty-four by herself. She can.', when: NEAR },
        { kind: 'tea', text: 'Khan is making milk tea on a hot plate that is absolutely against dormitory rules, and there are two bowls out.', when: ROOM },
        { kind: 'food', text: 'Khan rings your keitai: the cook in Shin-Ōkubo made too many buuz again, and she’s bringing you a bag.', when: { all: [{ phase: 'post' }, NEAR] } },
        { kind: 'drum', text: 'Khan wants to teach you the drum. “Gently,” she says, a word she has never before used about the drum.', when: { all: [{ notSeen: 'luft.khan.inv.drum' }, ROOM] } },
        { kind: 'run', text: 'Khan is in the doorway in her running shoes. “Night run. Ten kilometres. I’ll read you scripture the whole way.”' },
        { kind: 'tv', text: 'Khan has taped the weekend’s races off the common-room television and wants to heckle them with an expert.' },
        { kind: 'steppe', text: 'A parcel has come from Khan’s grandmother in Mörön, and Khan won’t open it unless you’re there.', when: { all: [{ bond: 'khan', gte: 40 }, { notSeen: 'luft.khan.inv.steppe' }] } },
        { kind: 'quiet', text: 'Khan asks, at an ordinary volume, whether you’d like a quiet night in with her. She’s practising the words.', when: TOGETHER },
        { kind: 'roof', text: 'Khan leans over your desk and says, very low, right by your ear: “Roof?”', when: { all: [TOGETHER, ROOM] } },
      ]),
        { kind: 'left', text: 'A mandarin on your desk when you get back. No note, no marker pen.', when: LEFT },
        { kind: 'left', text: 'Khan asks, without looking at you, whether you’re eating dinner tonight.', when: LEFT },
      ],
      mail: [...notLeft([
        { id: 'k.morning', text: 'GOOD MORNING my sour little sunrise ☆☆☆ the goddesses are UP (≧▽≦) are you up?? you are now ♪♪' },
        { id: 'k.lunch', text: ['curry in the cafeteria today!!! ★', 'saving you a seat by the window (far from MOW ♡)', 'the seat is guarded. i am the guard (｀・ω・´)ゞ'], when: { phase: 'program' } },
        { id: 'k.split', text: 'saw your 1000m split from the stand ☆ “apologetic” (^_^;) run it again ANGRIER 🔥🔥🔥' },
        { id: 'k.flight', text: ['FLIGHT set fire to a rug (#｀Д´)', 'small fire!! small!!', 'she says it was a “controlled test” ← it was not controlled ★'], when: NEAR },
        { id: 'k.flora', text: 'flora gave me lavender for our room ♪ she says it is for YOUR head (´・ω・`) i said my head is fine. she gave me another bag', when: { all: [{ calYear: { lte: 2003 } }, ROOM] } },
        { id: 'k.knees', text: 'praying for your knees tonight 🙏🙏🙏 both of them!! even the sulky one (￣▽￣)' },
        { id: 'k.mandarin', text: 'left a mandarin on your desk 🍊 do NOT give it to caviar, she has had FOUR (｀ε´)', when: { all: [HOME, { calYear: { lte: 2004 } }] } },
        { id: 'k.rain', text: 'the rain is so loud on the roof ☂☂☂ are you ok?? i can sing over it if you want ♪ (joke) (unless you want)', when: LOUD },
        { id: 'k.konig', text: 'blessed your sister in the corridor ☆ she did not even slow down!! like a tall cold mountain ⛰ i respect it (≧∇≦)', when: { any: [{ phase: 'program' }, { hail: 'house' }] } },
        { id: 'k.exam', text: 'exam tomorrow (T_T) i know all the answers. i will write them in the wrong order to see if anyone notices ★', when: SCHOOL },
        { id: 'k.race', text: ['you have a race coming!!! ☆☆☆', 'i will be at the rail', 'i will be LOUD at the rail \\(^o^)/'], when: { all: [{ registered: true }, { rstage: 'khan', lt: 3 }] } },
        { id: 'k.race3', text: ['race soon ☆', 'i will be at the gate. quiet. (quiet for me) ♡'], when: { all: [{ registered: true }, TOGETHER] } },
        { id: 'k.won', text: 'YOU WON YOU WON YOU WON ★★★★★ crooked ugly beautiful win (≧▽≦)(≧▽≦)(≧▽≦) the goddesses SAW', when: { lastRace: { won: true, recent: 1 } }, cooldown: 4 },
        { id: 'k.lost', text: ['that was not your fault', 'ok some of it was your fault (￣ー￣)', 'the rest was the turf!!! i will go and pray at the turf ☆'], when: { lastRace: { placeGte: 4, recent: 1 } }, cooldown: 4 },
        { id: 'k.g1', text: 'G1 PODIUM ☆☆☆ i told the whole dorm. then the dorm next door. then the man at the konbini \\(≧▽≦)/ he says congratulations', when: { lastRace: { grade: 'G1', placeLte: 3, recent: 1 } }, cooldown: 4 },
        { id: 'k.s2.dinner', text: ['where are you?? ☆', 'dinner is going cold', 'MY dinner. i am not waiting for you. i am just sitting here (｀へ´) ♡'], when: { rstage: 'khan', eq: 2 } },
        { id: 'k.s2.heart', text: ['goodnight predictable little creature ☆♪♡', 'that heart was a typo', 'this phone puts them in by itself (￣▽￣;)'], when: { rstage: 'khan', eq: 2 } },
        { id: 'k.s3.hum', text: 'learned a new way to do the dawn prayer ♪ very small. like a cat purring (=^･ω･^=) you will hear tomorrow ♡', when: TOGETHER, once: true },
        { id: 'k.s3.lamp', text: ['training ran late (T_T)', 'leave the lamp on for me?', 'the small one. not the big one. the big one hums at you ♡'], when: { all: [TOGETHER, HOME] } },
        { id: 'k.s3.duchess', text: 'my prickly duchess ★ my glorious grump ★ my virulent little thundercloud ★ i ran out of adjectives on the bus (T_T) more tonight ♡', when: TOGETHER },
        { id: 'k.s3.whisper', text: 'whispered the whole morning prayer today ☆ caviar asked if i was ill (´・ω・`) i said no i am in LOVE. she ran away ♡', when: { all: [TOGETHER, { phase: 'program' }, { met: 'caviar' }] }, once: true },
        { id: 'k.drink', text: ['you smelled like the machine this morning', 'i am not saying anything', 'i am praying very loudly about it (｀・ω・´)🙏'], when: { suspicion: 'khan', gte: 1 } },
        { id: 'k.grey', text: 'you looked very grey at breakfast ☁ i put a mandarin in your bag. and a hymn. the hymn is on paper. read it or don’t (´・ω・`)', when: { meter: 'stress', gte: 60 } },
        { id: 'k.fireworks', text: 'sumida fireworks this month ☆☆☆ twenty thousand shells (≧▽≦) i know. i KNOW. we could watch from very far away ♡', when: { all: [{ month: 7 }, { rstage: 'khan', gte: 2 }, { not: { programYear: 2 } }, NOT_LEFT, NEAR] }, cooldown: 20 },
        { id: 'k.floragone', text: ['went to water flora’s greenhouse out of habit (T_T)(T_T)', 'she left me the key and a whole box of lavender', 'i am not crying. the lavender is very strong'], when: { all: [{ calYear: 2004 }, { turn: { lte: 3 } }] }, once: true },
      ]),
        // After she left: no capitals, no emoji.
        { id: 'k.left.night', text: 'goodnight', when: LEFT, cooldown: 6 },
        { id: 'k.left.count', text: 'still counting', when: { all: [LEFT, { dry: { gte: 4 } }] }, cooldown: 8 },
      ],
      goals: [
        { text: 'Make the German girl angry enough to win something.', when: { all: [{ rstage: 'khan', lt: 2 }, NOT_LEFT] } },
        { text: 'Count the dry days. Say nothing about it.', when: LEFT },
        { text: 'Learn to whisper. Properly, this time.', when: TOGETHER },
        { text: 'Get through a whole dawn prayer without waking anyone. One person in particular.', when: TOGETHER },
        { text: 'Read the Book of the Second Goddess aloud in the common room, all of it, in one sitting.' },
        { text: 'Get the cook in Shin-Ōkubo to admit his buuz are worse than her grandmother’s.' },
        { text: 'Keep Flight from burning down Dormitory B.' },
        { text: 'Get Flora to take one evening off.', when: { calYear: { lte: 2003 } } },
        { text: 'Run the Classics and make every girl in the field hate her a little faster.', when: { calYear: 2003 } },
        { text: 'Keep Lüft away from the machine behind Dormitory B.', when: { suspicion: 'khan', gte: 2 } },
      ],
      lines: {
        see: {
          flora: [
            '{b} made {a} sit still long enough for a haircut. It took all afternoon.',
            '{a} helped {b} in the greenhouse and prayed over every seedling. {b} let her.',
            '{b} sent {a} to bed at ten like a child. {a} went.',
            { when: { rstage: 'khan', eq: 2 }, text: '{a} spent an evening in the greenhouse asking {b} questions about you, and pretending they were about somebody else.' },
          ],
          flight: [
            '{a} and {b} argued about aerodynamics and the afterlife for three hours. Both claim they won.',
            '{a} blessed {b}’s new glider. {b} says that’s why it crashed.',
            '{b} called {a} “a medieval foghorn.” {a} called {b} “a lonely little toaster.” They had dinner together afterwards.',
          ],
          caviar: [
            '{a} taught {b} a Mongolian lullaby to sing down the phone to her parents.',
            '{a} told {b} her fame was a gift from the goddesses. {b} went white.',
          ],
          manowar: [
            '{b} tried to add {a} to her table. {a} preached at the whole table until it broke up.',
            '{a} and {b} had a shouting contest in the cafeteria. Nobody knows who won. Nobody could hear.',
          ],
          konig: [
            '{a} blessed {b} in the corridor. {b} didn’t slow down.',
            '{a} followed {b} round the outer track for a lap, praying. {b} let her, which surprised everyone.',
          ],
          _: ['{a} spent an evening with {b} and did all the talking.'],
        },
        train: [
          '{a} trained with her eyes shut, “to listen to the goddesses.” She ran into a hurdle.',
          '{a} ran laps reading scripture aloud and lapped two girls who were trying to get away from her.',
        ],
        rest: [
          '{a} slept until noon and called it a fast.',
          '{a} spent the whole day praying. Nobody on the second floor got any sleep.',
          { when: TOGETHER, text: '{a} spent a day praying, quietly. People on the second floor keep asking if she’s ill.' },
        ],
        out: [
          '{a} went to Shin-Ōkubo and argued with a cook for four hours.',
          '{a} went into Tokyo to pray at a shrine that isn’t hers, out of courtesy.',
        ],
      },
    },
  },

  // ═════════════════════════ GIFTS ═════════════════════════
  giftLines: {
    khan: {
      love: [
        '{who} holds it up to the light, then to her nose, then over her head like a trophy. She thanks the goddesses for you, out loud, by name.',
        '{who} goes quiet for a whole second, which is a long time for her.',
      ],
      like: [
        '“Adequate!” {who} says. “Gloriously adequate.” She’s grinning.',
        '{who} thanks you very properly, then spends the evening showing it to people.',
      ],
      neutral: [
        '{who} turns it over in her hands. “Thank you, cutie. What’s it for?”',
        '{who} puts it on the shelf next to the goddesses, where things go when she doesn’t know what they are.',
      ],
      dislike: [
        '{who} looks at it, then at you. “Did Man O’ War tell you to buy me this?”',
      ],
      repeat: [
        '{who} grins. “Another one! You’re learning. Slowly, like a tortoise with a grudge.”',
      ],
      items: {
        incense: [
          '{who} lights a stick straight away. The room smells of sandalwood for a week, and so do you.',
          '“From the temple shop? The good one?” {who} sets one stick aside for the Third Goddess and puts the rest under her pillow.',
        ],
        mandarins: [
          '{who} eats three before you’ve got your coat off. She peels the fourth in one long spiral and gives it back to you.',
          '{who} lines the mandarins up on the shelf in front of the goddesses. “They get first pick,” she says. “They never pick.”',
        ],
        chocolate: [
          '{who} reads the lid. “Ginza?” She looks at you for a long time. “This isn’t giri-choco, is it.”',
          '{who} eats one piece very slowly with her eyes shut, then hides the box from herself.',
        ],
        flowers: [
          '{who} looks at the bouquet for a long time. “Cut flowers. They’re already dead. You’ve brought me a funeral.” She puts them in water anyway, and prays over them every morning until they go.',
        ],
      },
    },
  },

  // ═════════════════════════ CHATTER (Socialize and evening visits) ═════════════════════════
  // Plain lines, then stage lines (chance-gated so they don't crowd out everything else), then
  // her reading your state, then wins that echo. Chatter isn't run through placeholders.
  chatter: {
    khan: [
      'Three words of Mongolian from Khan today. Two of them are insults, and she won’t say which.',
      'Khan decides your desk lamp looks “spiritually malnourished” and props a photograph of her grandmother against it.',
      { when: { all: [ROOM, { chance: 0.4 }] }, text: 'You stretch on the floor of Room 214 while Khan reads the racing paper aloud and makes up a scandal for every runner on the page.' },
      'Khan eats a mandarin whole, peel and all, to prove a point. You never find out what the point was.',
      { when: { all: [{ phase: 'program' }, { chance: 0.4 }] }, text: 'Khan sits on the end of your bed doing your maths homework wrong on purpose, out loud, until you take the pencil off her.' },
      'Khan holds your stopwatch for a lap and calls the split “disappointing, but in a hopeful way.”',
      'Khan bets you a mandarin she can pray longer than you can hold a plank. She’s still going when you collapse. She eats the mandarin standing over you.',
      { when: CAMPUS, text: 'Two bowls of curry come back from the cafeteria with Khan. She eats most of yours and calls it a tithe.' },
      'You ask Khan to keep it down. She manages nine seconds, a personal best, and tells you so at full volume.',
      'Khan narrates your warm-up as a temple oracle. Stretch, says the oracle. Now the other leg. Now repent.',
      'Khan finds a cicada shell on the windowsill and holds a short funeral for it. Attendance is compulsory.',
      { when: { all: [ROOM, { chance: 0.4 }] }, text: 'Khan knows which floorboards in Room 214 creak and steps over every one of them when she comes in late. She still sings in the shower.' },

      // Thorn in your side
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6 }, text: 'Khan tells the whole lunch table how slow you were this morning. It isn’t true. She times your afternoon session anyway, and beams at the number.' },
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6 }, text: 'A note on your pillow in Khan’s beautiful handwriting: “The goddesses find your stride adequate. I find it hilarious.”' },
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6 }, text: 'Khan calls you a predictable little creature six times in one afternoon. You start counting out loud. She goes for seven.' },
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6, all: [CAMPUS] }, text: 'Khan prays over you in the middle of the cafeteria, one hand on your head, for your “sad little knees.”' },
      // Something there
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'Khan starts to call you a predictable little creature and stops halfway. She covers it with a hymn.' },
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'You catch Khan watching you lace your shoes. She says she’s checking the knots for sin.' },
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'Khan nods off in the middle of evening prayer with her head on your shoulder. You sit very still for forty minutes.' },
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'Khan buys two canned coffees from the machine and pretends the second one fell out by itself.' },
      // Together
      { when: { all: [TOGETHER, CAMPUS] }, text: 'Across the whole cafeteria: “My prickly duchess!” Then Khan looks round to see if anyone wants to make something of it. Nobody does.' },
      { when: TOGETHER, text: 'Five o’clock, and Khan is praying, same as ever. Now she keeps one hand flat on the drum so it can’t ring, and hums the parts she used to shout.' },
      { when: TOGETHER, text: 'Your new haircut, says Khan, is “virulent.” You’ve lived with her long enough to know that’s good.' },
      { when: TOGETHER, text: 'On the track Khan still reads scripture at you, but she stops at the corner to fix your collar.' },
      { when: { all: [TOGETHER, ROOM] }, text: 'Khan swapped beds with you in the spring so you’d get the wall away from the radiator. She’s never said so. You worked it out.' },
      { when: TOGETHER, text: 'Khan’s word for you on Monday is “unforgivable.” On Thursday, very quietly, it’s “mine.”' },
      { when: { all: [TOGETHER, LOUD] }, text: 'You come back from sound therapy with your ears ringing. Khan holds a cold mandarin against each of them and doesn’t say a word for an hour.' },
      { when: { all: [TOGETHER, ROOM] }, text: 'At night Khan reaches across the gap between the beds and holds your wrist until she falls asleep. The gap is forty centimetres. She measured.' },
      { when: TOGETHER, text: 'Khan whispers now. Badly, at about the volume of anyone else talking, but she whispers.' },
      { when: TOGETHER, text: 'Khan still tells anyone who’ll listen that you’re a sulking little gremlin. Then she makes you tea.' },
      // Steady
      { when: { rstage: 'khan', gte: 4 }, text: 'Khan has moved the goddesses’ shelf a hand’s width to the left, so the incense smoke doesn’t drift over your bed.' },
      { when: { rstage: 'khan', gte: 4 }, text: 'Khan introduces you to a first-year as “my duchess, so keep your voice down.” The first-year whispers at you for a month.' },
      { when: { all: [{ flag: 'khanNewMethod' }, TOGETHER] }, text: 'Khan still shouts at you from the rail. Now it’s your splits, your knees and your breakfast, all of it glorious, loud enough to reach the car park.' },

      // Your state
      { when: { all: [{ hangover: { gte: 1 } }, { rstage: 'khan', lt: 3 }] }, text: 'Khan doesn’t mention the smell on you. She throws the window open and prays at it, very loudly, until you leave.' },
      { when: { all: [{ hangover: { gte: 1 } }, TOGETHER] }, text: 'Khan doesn’t mention last night. All day she doesn’t call you a single name.' },
      { when: { stressTier: ['strained', 'breaking'] }, text: 'Khan takes one look at you and drops her blanket over your head. “There,” she says. “Now nothing can see you.”' },
      { when: { withdrawal: { gte: 1 } }, text: 'Khan puts a mandarin in each of your shaking hands and tells you to hold them still for the goddesses. You can’t. She pretends you can.' },

      // Wins that echo
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Khan has cut your win out of the racing paper and pinned it up next to the incense, where the goddesses can see it.' },
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Khan tells everyone in the corridor that you won, then how ugly it was. “Crooked,” she keeps saying, delighted. “So crooked.”' },
      { when: { all: [{ lastRace: { won: true, recent: 2 } }, TOGETHER] }, text: 'Khan has stuck your race number inside her locker door. She says it’s a relic now.' },
      { when: { all: [{ lastRace: { grade: 'G1', placeLte: 3, recent: 2 } }, TOKYO] }, text: 'Khan bought every copy of the racing paper at the station konbini and is handing them out to strangers.' },
      { when: { all: [{ lastRace: { placeGte: 4, recent: 2 } }, { rstage: 'khan', lt: 2 }] }, text: 'Khan replays your last race on the common-room tape deck, pausing at every mistake to tell you what the Second Goddess thinks of it.' },
      { when: { all: [{ lastRace: { placeGte: 4, recent: 2 } }, { rstage: 'khan', gte: 2 }] }, text: 'Khan won’t talk about the race. She’s furious on your behalf with the gate, the turf, the weather, and a man in the stand who was wearing a hat.' },
      { when: { all: [{ lastRace: { beat: 'konig', recent: 3 } }, { phase: 'program' }] }, text: 'Khan slid a drawing of the three goddesses under your sister’s door. Unsigned. Everybody knows.' },
    ],
  },

  crises: [],
  diary: [],
  voice: [],

  // Two more places to take her (core.js has the rest).
  dates: [
    {
      id: 'kamakura', name: 'An evening in Kamakura', price: 5000, taste: { khan: 'like' }, when: TOKYO,
      desc: 'The Enoden down the coast, the sea at Yuigahama, and a shrine on every corner for her to be polite to.',
      line: 'You take the Enoden down to the sea at Yuigahama and walk the beach until the last train.',
    },
    {
      id: 'batting', name: 'The batting centre in Fuchu', price: 1500, loud: true, taste: { khan: 'like' }, when: TOKYO,
      desc: 'Machines that throw baseballs at you at 120 km/h. She takes it personally.',
      line: 'Khan swings at every pitch as if it had insulted her grandmother.',
    },
  ],
};
