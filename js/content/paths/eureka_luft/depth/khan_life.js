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
  'You end up on the Azuma Bridge, shoulder to shoulder with ten thousand strangers and their paper fans, waiting for dark.',
  { if: { trait: 'silence' }, then: [
    'You can’t hear a single one. You feel each one land in your chest a second after the flash.',
    'Khan keeps checking your face, because you’re smiling at something loud, and she can’t tell if that’s good or very bad.',
    { do: { m: { stress: -6 } } },
  ], else: [{ if: { notTrait: 'hyperacusis' }, then: [
    'It’s loud, the whole sky booming over the river, and none of it hurts anymore.',
    { do: { m: { stress: -4 } } },
  ], else: [{ if: { owned: 'earplugs' }, then: [
    '!! The first shell bursts over the bridge and gets straight through your earplugs.',
    'Then the custom plugs settle, and every shell after that is a dull thud. You can stand that.',
    { do: { m: { stress: 4, adaptation: 3 } } },
  ], else: [{ if: { meter: 'adaptation', gte: 70 }, then: [
    '!! Shells start going off over the river, one after another.',
    'Months of sound therapy have taught your brain to turn itself down, mostly. You watch the whole show with your jaw clenched so hard your back teeth ache.',
    { do: { m: { stress: 6, adaptation: 2 } } },
  ], else: [
    '!! The first shell cracks open above the bridge and goes straight into your skull.',
    'Every one after it is a rifle going off next to your head. You last ten minutes, teeth shut, fists balled up in your sleeves.',
    'Then Khan’s behind you with her hands clamped over your ears, and she keeps them there for the whole hour and twenty minutes that’s left, until her arms shake, and never once looks up at the sky.',
    'khan: (into your hair) Look at the river, not at me! I’ve got your ears, they’re mine till it’s over. I’d cut my own off for you, so this is nothing!',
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
            'You haul a net of mandarins up the fire stairs. Khan hauls a blanket and her prayer drum, which you make her leave on the landing, because you are not getting drummed at on a date.',
            'khan: Look! The bright blue one! That’s the Second Goddess’s little brother. He sulks.',
            'player: Dude… that’s Vega.',
            'khan: Vega! Who told you that, some heathen with a telescope? No wonder he sulks!',
            'You peel mandarins while she tells you the rest of his family, star by star.',
            'khan: …and that one’s his aunt, and she can’t stand him either. Are you listening?',
            'player: Yeah. I’m listening.',
          ],
          [
            'Up on the roof, Tokyo is only a low hum.',
            'Khan lies with her head on your stomach, praying at the sky under her breath, and every so often she stops to tell you which star she’s asking for what. It’s mostly your knees.',
            'khan: That one’s for your left knee. Stop laughing, I can feel your stomach laughing!',
            'You fall asleep up there. When you wake, her coat’s over you and she’s sitting there in a T-shirt with her teeth chattering.',
            'player: Dude, you’re freezing.',
            'khan: I’m not cold! The goddesses keep me warm. Give me my coat.',
          ],
          [
            'It’s clear enough tonight for the real stars. Khan names every one of them wrong, and every time you correct her, she’s outraged.',
            'Somewhere around Cassiopeia she stops being outraged and kisses you instead, her nose cold against your cheek.',
            'player: W-What was that for?',
            'khan: For Cassiopeia! She was getting on my nerves. Come here, I’m not done with you.',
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
            'At night the Tama River smells of cut grass and diesel. On the far bank a man is practicing the same four bars of trumpet.',
            { if: LOUD, then: [
              'Every high note hurts. Khan sees you flinch, marches fifty meters down the bank, and bellows a hymn across the water until he packs up and leaves.',
              'khan: He started it! Four notes, for forty minutes. Nobody plays like that at my duchess.',
              'player: You can’t just yell at strangers, Khan.',
              'khan: I sang at him! Singing’s allowed! And I asked the Second Goddess to split his lip, so he can’t play for a month!',
            ], else: [
              'Khan claps for every attempt from across the river, louder each time, until he packs up and goes home.',
            ] },
            'You walk two kilometers downstream after that, her hand in your coat pocket with yours, because her coat doesn’t have any.',
          ],
          [
            'You skim stones off the Tama. Khan can’t skim at all. Every one of hers goes straight in.',
            'khan: Again! That one was cursed. Again!',
            'player: Dude. You’re throwing them straight down. Flat, from the side.',
            'khan: Then show me! Stand behind me and move my arm. I’m a very quick learner!',
          ],
          [
            'The grass on the Tama’s bank is soaking. Khan spreads her coat out for you and sits on the wet ground herself. She says the goddesses made her waterproof.',
            'You lie back. Every few minutes a train goes over the Keiō line bridge, lit up and far away.',
            { if: LOUD, then: ['From down here the trains are only a long hush, and your shoulders come down for the first time all week.'] },
            'She kisses you between trains. Then through one, and the next one too.',
            'player: Your jeans are soaked, dude.',
            'khan: I know! I don’t care. Don’t move.',
          ],
        ] },
      ],
    },
    {
      id: 'luft.khan.date.planetarium', pool: 'date:planetarium', title: 'THE DOME', sub: '{date}', card: false,
      beats: [
        'The planetarium up in Ikebukuro has two hundred seats under a gray dome. Tonight eleven of them are taken.',
        { if: LOUD, then: ['The narrator’s voice is soft and recorded, and for a whole hour nothing in the room is louder than he is. You could live in here.'] },
        'Halfway through the autumn sky, Khan leans over and whispers, at what she thinks is a whisper,',
        'khan: The Pleiades are the Third Goddess’s seven nieces! Everybody knows that! He’s a liar..!',
        'Somebody in row C shushes her. She turns all the way around and shushes him back, louder.',
        'player: Khan. Turn around.',
        'In the dark she finds your hand on the armrest and holds it through the whole winter sky, squeezing your fingers at every new star, and she doesn’t argue with a single one.',
        { do: { stats: { intelligence: 3 } } },
      ],
    },
    {
      id: 'luft.khan.date.aquarium', pool: 'date:aquarium', title: 'THE BIG TANK', sub: '{date}', card: false,
      beats: [
        'The aquarium in Shinagawa is blue and dim, and everybody murmurs.',
        'Khan doesn’t murmur. She puts both hands flat on the glass of the big tank and tells a sand tiger shark, out loud, that he’s magnificent.',
        'The shark swims past without turning its eye.',
        'khan: Rude! Did you see that? So disrespectable! I was complimenting him, the toothy little–',
        'player: It’s a shark, dude. It doesn’t speak Japanese.',
        'khan: Then I’ll say it in Mongolian! He’s getting his compliment whether he wants it or not.',
        'In the jellyfish room she finally goes quiet, chin in her hands, watching them pulse so long you nudge her with your knee.',
        'khan: No brains at all, and look how happy they are! Ask the goddesses to make me one of these next time. No races. Just floating.',
      ],
    },
    {
      id: 'luft.khan.date.mongolian', pool: 'date:mongolian', title: 'SHIN-ŌKUBO', sub: '{date}', card: false,
      beats: [
        { random: [
          [
            'The only Mongolian place Khan trusts is in Shin-Ōkubo, Tokyo’s Koreatown: six tables, a felt hanging of a white Umamusume, and a cook from Ulaanbaatar who yells hello at her across the room.',
            'She yells back, then remembers your ears and drops to a hiss.',
            '~ Buuz, if you didn’t know, are Mongolian dumplings: mutton and onion steamed in dough, with hot broth sealed inside.',
            'khan: No, no, no! Bite a little hole, drink the soup, then the rest. You’re squeezing it!',
            'player: Ow. Fuck, that’s hot.',
            'The cook yells something through the hatch, and Khan throws a napkin at him.',
            'player: What’d he say?',
            'khan: That you’re too thin, and I talk about you too much. He’s a liar, and he burns his onions!',
          ],
          [
            'At the one Mongolian place in Shin-Ōkubo, Tokyo’s Koreatown, Khan orders you suutei tsai, steppe milk tea, salted, not sweet.',
            'You hate it. You drink the whole bowl anyway, because she’s watching you with her chin in her hands.',
            'khan: My grandmother makes it with a ladle. Up and down, a hundred times, till it froths. Hers is better.',
            'khan: You’d like her. She’s so quiet! She says about ten words a day, and nine of them are to the goats. I’ll take you one day, a whole day on the bus to Mörön.',
          ],
        ] },
        { do: { m: { energy: 6 } } },
      ],
    },
    {
      id: 'luft.khan.date.festival', pool: 'date:festival', title: 'THE TEMPLE FESTIVAL', sub: '{date}', card: false,
      beats: [
        'The festival fills three streets with stalls and lanterns, and on a stage by the main hall there’s a taiko troupe: huge barrel drums, beaten with sticks thick as your wrist.',
        { if: LOUD, then: [
          '!! Forty drums start up at once and land in your ears.',
          { if: { owned: 'earplugs' }, then: ['The molded plugs take the top off it. What’s left you can mostly stand.'],
            else: ['You last ten minutes by the stage with your ears pinned back so hard your scalp hurts. Then Khan sees your face, swears in Mongolian, and steers you out behind the stalls.'] },
        ], else: [{ if: { trait: 'silence' }, then: ['You can’t hear the taiko. You feel all forty drums in your chest at once, and you stand there and let them hit you.'] }] },
        'Khan wins you a goldfish at the scooping stall. She tears through a whole stack of paper scoops to get him.',
        'khan: Look at him! He’s ours. He’s going on the shelf next to the goddesses, and you’re feeding him.',
        'On the way out she prays at the main hall, two claps and a bow, to a god who isn’t even hers.',
        'player: Since when do you pray to him?',
        'khan: Since he invited me! It’s his festival, cutie. You say thank you at somebody’s party.',
      ],
    },
    {
      id: 'luft.khan.date.karaoke', pool: 'date:karaoke', title: 'BOX SIX', sub: '{date}', card: false,
      beats: [
        'Karaoke here means a box, a little private room you rent by the hour. Box six is two meters by three, with a vinyl sofa and a fat songbook.',
        { if: { all: [LOUD, { not: { owned: 'earplugs' } }] }, then: ['Before she picks up the microphone, Khan turns the machine down to two and shoves the tambourine under the sofa, for your ears.'] },
        'There are no hymns on the machine, so she sings an enka ballad, one of those weepy old songs about fishermen’s wives, to the goddesses, with the words changed.',
        { prompt: 'Your turn.', choice: [
          { text: 'Sing the harmony with her.', do: { stats: { charisma: 3 } },
            then: ['Your harmony is a semitone flat the whole way through. The machine gives it a 61.', 'khan: Sixty-one? This machine is a heathen! A hundred. The goddesses have decided.'] },
          { text: 'Find the one German song in the book.', do: { stats: { charisma: 2, willpower: 2 } },
            then: ['It’s “99 Luftballons,” a German pop song about ninety-nine balloons, with your name in the title minus the dots. You sing it start to finish with a perfectly straight face.', 'khan: (crying laughing) It’s about you! There’s ninety-nine of you! Ninety-nine grumpy little Lüfts floating off into the sky!'] },
          { text: 'Make her sing alone.', do: { m: { stress: -2 } },
            then: ['khan: A solo, for my gloomy little nightingale! Sit down. Sit. Down. You’re the audience, and audiences clap.', 'She sings for forty minutes, standing on the sofa for the high notes, and you never once want the microphone.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.date.arcade', pool: 'date:arcade', title: 'THE GAME CENTER', sub: '{date}', card: false,
      beats: [
        { if: LOUD, then: ['!! A hundred arcade machines blare at you as the doors slide open.', 'Every machine in the building plays its own song at once, and none of them stop. You keep a hand cupped over one ear all night.'] },
        'Khan doesn’t see the point of crane games. She spends ¥1,500 on one anyway, out of spite, and wins a plush seal on her last try.',
        'Then she finds the drum cabinet: two big taiko drums in front of a screen, and you hit them when a note scrolls past.',
        'She plays it on the hardest setting, both sticks a blur, and a crowd of middle-school boys gathers to watch her hit every note.',
        'khan: I’ve been training for this since I was six, and I didn’t even know it existed! They built a machine for my entire life!',
        'player: Those kids think you’re a god now.',
        'On the train home she shoves the plush seal into your arms.',
        'khan: His name is Ochir, and he’s yours now. If you leave him on this train, I’ll know.',
      ],
    },
    {
      id: 'luft.khan.date.french', pool: 'date:french', title: 'GINZA', sub: '{date}', card: false,
      beats: [
        'The French place in Ginza has white tablecloths and a waiter in a bow tie. When he pulls Khan’s chair out for her, she just stands there looking at it.',
        'The first course is one scallop. One. On a very large plate.',
        'khan: Is that it? Is the rest coming separately?',
        { if: LOUD, then: ['Everybody in here talks in a murmur. For once you’re the one at ease, and Khan’s sitting with her shoulders up around her ears.'] },
        'khan: (in a whisper, and it’s killing her) How do people live like this? It’s barbaric.',
        'player: This is how I grew up… Every dinner. Nobody talked unless my stepmother talked first.',
        'khan: Every dinner? Your whole life? Oh, you poor little thing..!',
        'She spends the cheese course with her ankle hooked around yours under the table.',
        'On the walk to the station she makes up for the whole silent dinner.',
        'khan: Twenty-eight thousand yen! For a scallop and some cheese! Never again, cutie. Next time I pick.',
      ],
    },
    {
      id: 'luft.khan.date.fireworks', pool: 'date:fireworks', title: 'THE SUMIDA', sub: '{date}', card: false,
      beats: [
        'Twenty thousand shells over the Sumida River in ninety minutes, and nearly a million people on the banks to watch them.',
        { if: { trait: 'silence' }, then: [
          'You can’t hear a single one. You feel them land in your chest after each flash, and Khan squeezes your hand at the big ones so you’ll know which were big.',
        ], else: [{ if: LOUD, then: [
          { if: { owned: 'earplugs' }, then: [
            '!! The first shell over the river gets through your earplugs.',
            'Once the plugs settle, the rest are bearable. Khan watches half the show, and the other half she watches your face.',
          ], else: [
            '!! The first shell cracks open over the river and goes right through you.',
            'You last eleven of them, teeth gritted. Before the twelfth, Khan’s behind you with her hands over your ears, and she keeps them there till the last one’s gone.',
          ] },
        ] }] },
        'khan: Gold! Gold and green! Look, that one’s a jellyfish! Look at it, it’s a jellyfish!',
      ],
    },
    {
      id: 'luft.khan.date.kamakura', pool: 'date:kamakura', title: 'KAMAKURA', sub: '{date}', card: false,
      beats: [
        'You take the Enoden down the coast after training, the little seaside train that runs right past people’s backyards. It’s two green carriages long and rattles the whole way.',
        'Khan bows to every shrine you pass, quickly, without stopping.',
        'player: Do you have to bow to every single one?',
        'khan: Yes! They’re on duty too, cutie. It’s only polite.',
        'On the beach at Yuigahama she wades in up to her knees in her jeans and shouts at the sea that it’s cold.',
        'player: Get out of the water, you idiot.',
        { if: LOUD, then: ['The sea is the loudest thing for a kilometer in every direction, and it doesn’t hurt at all. You stand on the sand trying to work out why, while Khan drips.'] },
        'You catch the last train back with sand in your shoes. She’s asleep on your shoulder before Fujisawa, drooling on your coat.',
        'khan: –and the Third Goddess said– What? Where are we?',
        'player: Get up. We change here.',
      ],
    },
    {
      id: 'luft.khan.date.batting', pool: 'date:batting', title: 'THE BATTING CENTER', sub: '{date}', card: false,
      beats: [
        { if: LOUD, then: [
          '!! Aluminum bats ring out from all twelve cages and straight into your ears.',
          { if: { owned: 'earplugs' }, then: ['With the plugs in, it’s a lot of dull clanking. You can take that.'],
            else: ['You stand way at the back by the vending machines with a finger in one ear, where it’s a bit quieter.'] },
        ] },
        'Khan takes the 120 km/h cage, the fastest one. She misses the first nine pitches and swears at the machine in two languages.',
        'Then she hits one so hard it smacks the back net, and spins around with both arms in the air.',
        'khan: Did you see?! Did you SEE that? Did the goddesses see?!',
        'player: Holy shit. Yeah, I saw. Do it again.',
      ],
    },

    // ═════════════════════════ SHE COMES TO YOUR RACES ═════════════════════════
    {
      id: 'luft.khan.gate', trigger: 'race_before', once: false, cooldown: 4, chance: 0.4, priority: 5,
      when: { all: [TOGETHER, { here: 'khan' }] },
      title: 'AT THE GATE', card: false,
      beats: [
        { if: { inField: 'khan' }, then: [
          'Khan’s in the field today, two gates down from you.',
          'While the gate staff fuss with the doors, she leans out as far as they’ll let her and prays across the gap at you.',
          'khan: There! You’re blessed. Now beat me, cutie, beat me by ten lengths! I’ll be furious!',
          'player: You’re gonna get us both disqualified, dude.',
        ], else: [{ if: { hangover: { gte: 1 } }, then: [
          'Khan’s at the rail by the gate. She smells last night on you before you’re close, and her face doesn’t change at all, and that’s how you know she’s upset.',
          'She prays anyway, a little longer than usual, with her hand flat on the rail next to yours.',
          'khan: (quietly) Run it all out of you, duchess, every drop of last night. Then we’ll talk.',
          { do: { suspicion: { khan: 1 } } },
        ], else: [
          { random: [
            [
              'Khan has talked her way past two stewards to the rail by the gate.',
              'For once she keeps her voice down, both hands flat on the rail, praying in Mongolian just loud enough for you.',
              'khan: Done! They heard. Now go and be insufferable, you glorious little menace. Make every one of them hate you! And if one of them puts an elbow in you, I’ve asked for her knees.',
            ],
            [
              'You find her at the rail by the gate with a stick of incense. A steward is telling her she can’t light it here.',
              'As the staff walk you past, she bites her thumb till it bleeds, reaches over the rail, and presses it to your forehead with three words in Mongolian.',
              'player: What the fuck, Khan? Is that blood?',
              'khan: Only mine! The words are between me and them. You just need to win. Go, before he takes my incense!',
            ],
            [
              'The stand’s already roaring when you walk out. Underneath all of it, from the rail by the gate, somebody’s humming.',
              'It’s the dawn prayer, the quiet version Khan taught herself so she wouldn’t wake you.',
              { if: LOUD, then: ['The roar already hurts, but you pick out the hum anyway. You wake up to that tune every morning.'] },
              'khan: Ears up, duchess! Up! There. Now go.',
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
        'Valentine’s Day. In Japan it’s the girls who give the chocolate, and there are rules.',
        { if: { notFlag: 'calValExplained' }, then: [
          '~ Giri-choco, ‘obligation chocolate’, goes to everyone you owe: teammates, your trainer, the man at the konbini. Honmei-choco, ‘true-feeling chocolate’, goes to one person, and you make it yourself if you can.',
          { do: { flags: { calValExplained: true } }, silent: true },
        ] },
        { if: { rstage: 'khan', lte: 1 }, then: [
          'Khan has bought a sack of the cheapest konbini chocolate and is handing it out down the corridor, with a blessing for each girl.',
          'She gets to you last and drops one square into your palm.',
          'khan: Obligation chocolate! I’m so deeply obliged to you, my grumpy little houseguest. You exhaust me every day, and still I’m obliged!',
          { do: { flags: { khanChoco: 'giri' } }, silent: true },
        ] },
        { if: { rstage: 'khan', eq: 2 }, then: [
          'Khan hands out giri-choco all down the corridor, with a loud blessing for every girl on the floor.',
          'You don’t get a square, and it bugs you more than it should.',
          'That night there’s a box outside your door, wrapped in newspaper and tied with the red cord off her drum. Inside is a homemade chocolate Umamusume, or maybe a dog.',
          'At breakfast Khan won’t look at you. She prays over her rice, louder than usual, ears bright red.',
          'khan: (not looking up) It’s giri! Obligation! I’m extremely obliged to you, that’s all.',
          'player: Giri doesn’t come tied up with your drum cord, dude.',
          'khan: I-It was the only string I had! I’m a poor girl from the steppe! Stop smiling!',
          { do: { flags: { khanChoco: 'honmei' } }, silent: true },
        ] },
        { if: TOGETHER, then: [{ if: CAMPUS, then: [
          'Khan has told the entire corridor that giri-choco is canceled this year by order of the goddesses.',
          'She made yours in the dormitory kitchen at four in the morning. The whole floor heard her drop the tray twice and swear in Mongolian.',
        ], else: [{ if: HOME, then: [
          'Khan made yours in the kitchen at four in the morning. You were asleep two meters away until she dropped the tray, twice.',
        ], else: [
          'Khan turns up at your door before training with a parcel in newspaper. She made it in the Dormitory B kitchen at four this morning, she says.',
        ] }] },
          'It’s a slab of dark chocolate the size of a paperback, with a lopsided crown scratched into it with a fork.',
          'khan: Honmei, obviously! Look how serious it is. That’s a crown, for my duchess. I did it with a fork, and I bled one drop into the mix so it’s binding. I’ll take no criticism.',
          { do: { flags: { khanChoco: 'honmei' } }, silent: true },
        ] },
        { prompt: 'And from you?', choice: [
          { text: 'Give her the chocolate from Ginza.', req: { has: 'chocolate' }, lockText: 'Needs Good chocolate from the shop.',
            do: { inv: { chocolate: -1 }, bond: { khan: 5 }, flags: { luftChoco: 'honmei' } },
            then: [{ if: { rstage: 'khan', lte: 1 }, then: [
              'Khan reads the gold lettering on the lid out loud, slowly. Then, for once in her life, she’s got nothing to say.',
              'khan: This… this isn’t obligation chocolate. This is from Ginza.',
              'player: It’s chocolate, dude. Don’t make it weird.',
              'She puts the box on the shelf next to the goddesses, very carefully, and keeps looking from it to you all night.',
              'khan: I’m not eating it. I’m keeping it. Don’t ask me why, I don’t know why!',
            ], else: [
              'Khan eats one piece with her eyes shut, very slowly, then puts the box up on the shelf next to the goddesses.',
              'khan: There. They can look all they like. If one piece goes missing, it was the Second Goddess!',
            ] }] },
          { text: 'Buy her a square of giri-choco at the konbini.', do: { m: { money: -100 }, flags: { luftChoco: 'giri' } },
            then: [{ if: { rstage: 'khan', lte: 1 }, then: [
              'khan: Obligation, from you! Oh, I’ll treasure the insult forever, cutie. I’ll be buried with it in my sarcophagus!',
              { do: { rivalry: { khan: 3 } } },
            ], else: [
              'She takes it and thanks you, very politely.',
              'For the rest of the night she doesn’t call you anything but Lüft, and you didn’t know you’d miss the rest this much.',
              { do: { bond: { khan: -3 } } },
            ] }] },
          { text: 'Nothing. Some chocolate company made this holiday up.', do: { flags: { luftChoco: 'none' } },
            then: [{ if: { rstage: 'khan', lte: 1 }, then: [
              'khan: A purist! Oh, the goddesses love a purist. No chocolate, just a cold little heart. I respect it so much!',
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
          '~ White Day is a month after Valentine’s. Whoever got chocolate gives something back, worth three times as much.',
          { do: { flags: { calWhiteExplained: true } }, silent: true },
        ], else: ['White Day again. Three times the value, same as always.'] },
        { if: { flag: 'luftChoco', eq: 'honmei' }, then: [{ if: TOGETHER, then: [
          'Khan’s present is a cassette tape, in a case she’s covered with little moon stickers.',
          'Side A is forty-five minutes of her humming the dawn prayer under a blanket, so it’d be quiet enough for you. Side B is the Tama River at night.',
          'khan: For when I’m away at races! Three times the value, I did the math. The tape was four hundred yen, and my voice is priceless.',
          'player: You recorded yourself under a blanket…',
          'khan: For forty-five minutes! I nearly suffocated for you!',
          { do: { m: { stress: -6, fracture: -4 }, flags: { khanTape: true } } },
        ], else: [
          'Khan lines up three things on your desk: a handkerchief folded into a crane, three mandarins, and a stick of her good incense.',
          'khan: Three! Three times. I don’t make the rules, I just follow them better!',
          { do: { bond: { khan: 3 }, m: { stress: -4 } } },
        ] }] },
        { if: { flag: 'khanChoco', eq: 'honmei' }, then: [
          { if: { flag: 'luftChoco', eq: 'honmei' }, then: ['Your turn.'], else: ['Your turn. Khan’s pretending very hard not to know what day it is, ears swiveled round at you.'] },
          { prompt: 'What do you give her?', choice: [
            { text: 'The good chocolate from Ginza.', req: { has: 'chocolate' }, lockText: 'Needs Good chocolate from the shop.',
              do: { inv: { chocolate: -1 }, bond: { khan: 4 } },
              then: ['khan: Ginza, again! That’s three times the value at least. Five! I’ll make myself sick with it, and I don’t care!'] },
            { text: 'Incense and mandarins from the temple shop.', req: { money: { gte: 4000 } },
              do: { m: { money: -4000 }, bond: { khan: 5 } },
              then: ['She lights a stick right away and waves the smoke at the goddesses, then at you, so you’re blessed too, and you cough.'] },
            { text: 'Write her something.', req: { meter: 'worth', gte: 30 }, lockText: 'Self-worth too low.',
              do: { bond: { khan: 6 }, m: { worth: 1 } },
              then: [
                'Four lines in German, with the Japanese written underneath, badly.',
                'Of course she reads them out loud. Twice. The second time quietly, with her finger under every word.',
                'khan: Again. The German ones. I don’t understand a single word, and I don’t care! I want them in your voice, all four, again and again, until I can say them back to you.',
                'That night she cuts off a lock of her hair and burns it over your poem, as an offering. You can smell it on her for two days.',
              ] },
            { text: 'Forget all about it.', do: { bond: { khan: -4 }, rivalry: { khan: 3 } },
              then: [{ if: TOGETHER,
                then: ['She doesn’t mention it. The next morning she hums the dawn prayer as softly as always, but there’s no “good morning” after it.'],
                else: ['khan: Forgotten! Completely, gloriously forgotten! Oh, you heartless little icicle. I’ll tell the goddesses all about you tonight.'] }] },
          ] },
        ], else: [
          { if: { flag: 'luftChoco', eq: 'giri' }, then: [
            'Khan counts three squares of konbini chocolate onto your desk, one at a time.',
            'khan: Three! Three times the value. The goddesses are sticklers. They’d strike me down for two.',
            { do: { bond: { khan: 1 }, rivalry: { khan: 1 } } },
          ] },
          { if: { flag: 'luftChoco', eq: 'none' }, then: [
            'Khan follows you around all day, even through the shower curtain, reminding you that you owe her for one square of obligation chocolate.',
            'In the end you buy her three squares at the konbini just to make it stop.',
            'player: Happy now?',
            'khan: Delirious! Thank you, my stingy little banker!',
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
        { if: CAMPUS, then: ['Somebody’s tied a bamboo branch to the railing outside Dormitory B, and by evening it’s sagging under paper strips.'],
          else: ['The shopping arcade by Fuchū station has put up its Tanabata bamboo, sagging under paper strips by evening. Khan meets you there after training.'] },
        { if: { notFlag: 'calTanaExplained' }, then: [
          '~ Tanabata is the star festival. Two stars, a weaver girl and a herdsman, live on opposite sides of the Milky Way and get to meet one night a year. You write a wish on a strip of paper and tie it to the bamboo.',
          { do: { flags: { calTanaExplained: true } }, silent: true },
        ] },
        'khan: Two minor sky spirits with a scheduling problem! Not my department. I’m writing to them anyway, it’s only polite.',
        { if: { rstage: 'khan', lte: 1 }, then: [{ if: ROOM,
          then: ['Her strip goes right on the top branch, in letters three centimeters high: MAY MY ROOMMATE GROW TO HATE ME ENOUGH TO WIN.'],
          else: ['Her strip goes right on the top branch, in letters three centimeters high: MAY MY RIVAL GROW TO HATE ME ENOUGH TO WIN.'] }] },
        { if: { rstage: 'khan', eq: 2 }, then: ['She writes hers hunched over with her back to you and ties it so high you’d need a ladder.'] },
        { if: TOGETHER, then: ['She writes hers in Mongolian so you can’t read it, then reads it out to you anyway, in front of everybody. It’s all about you, for some reason.'] },
        { prompt: 'What do you write?', choice: [
          { text: '“Let me win.”', do: { stats: { willpower: 4 } }, then: ['khan: Greedy! Good. The goddesses like a girl who asks for things.'] },
          { text: '“Let it be quiet.”', if: LOUD, do: { m: { stress: -4 } },
            then: ['You tie it low on the branch, where nobody will look. Khan finds it anyway, and talks at half volume all night without saying why.'] },
          { text: '“Let me go home.”', do: { m: { honor: 1, fracture: 2 } },
            then: ['khan: Home? …Home to Bavaria?', 'You don’t answer.'] },
          { text: '“Let her stay.”', if: TOGETHER, req: { meter: 'worth', gte: 25 }, lockText: 'Self-worth too low.',
            do: { bond: { khan: 4 }, m: { worth: 1 } },
            then: [
              'You don’t say who “her” is. You don’t have to. Khan reads it and goes quiet for so long you think you’ve screwed up.',
              'khan: One night a year… That’s all those two get, and a whole river of stars to cross for it. Amateurs! Amateurs of the heart, both of them. I’m not crossing anything. I live here. They’d have to break both my legs to move me, and then I’d crawl back. You’re stuck with me, you hear? Every night, not just the one!',
            ] },
        ] },
        { random: [
          ['It starts raining at nine, so the weaver and the herdsman don’t get to cross. Khan goes out and yells at the clouds on their behalf, far enough down the street to be a small noise, until she’s soaked.'],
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
        'Saturday is the Sumida River fireworks: twenty thousand shells in ninety minutes, and nearly a million people on the banks.',
        { if: { rstage: 'khan', lte: 1 }, then: [
          'Khan’s going with half of Dormitory B. She invites you in the corridor, loud enough for everybody to hear you say no.',
          'khan: Twenty thousand explosions, duchess! You’ll hate it, it’ll be so good for you!',
          { prompt: 'The whole corridor is listening.', choice: [
            { text: 'Go, to spite her.', do: { rivalry: { khan: 3 } },
              then: [...FIREWORKS_GO, 'On the train home she doesn’t gloat once.', 'khan: Thank you for coming… I mean it. Don’t make that face, I’m allowed to mean things.', { do: { bond: { khan: 4 } } }] },
            { text: 'Say no.', do: { rivalry: { khan: 2 } },
              then: [
                { if: LOUD, then: ['You spend the evening with the window shut and a pillow over your head, and you still hear the first one go up.'] },
                'She comes back at eleven with a paper fan for you, a goldfish printed on it, and a burn on her thumb.',
                'khan: For your face, for the heat! The thumb’s an offering. I held it over a sparkler and prayed for you till it went out.',
              ] },
          ] },
        ], else: [
          'Khan has wanted to see the Sumida fireworks for years. She bought a yukata for it in May, a thin cotton summer kimono. She’s spent two weeks very carefully not asking you to come, because of your ears.',
          'khan: I don’t have to go. Truly… It’s only fire. The goddesses have seen plenty of fire.',
          { prompt: 'She’s already holding the yukata.', choice: [
            { text: 'Go with her.',
              then: [...FIREWORKS_GO, 'khan: You came. You actually came, you stubborn, wonderful idiot. Next year we watch from Chiba! From a hill, as far away as they’ll let us, as long as you’re there.', { do: { bond: { khan: 6 } } }] },
            { text: 'Tell her to go without you.', kind: true, do: { bond: { khan: 2 }, castMood: { khan: -1 } },
              then: [
                'khan: Are you sure? I’ll be back by ten… By nine! I’ll leave halfway.',
                'She goes. At eight your keitai rings, and it’s her on the bridge, holding it up so you can hear one shell go off, tiny through the speaker.',
                'khan: That was a gold one! Did you hear it? A huge one! I’m hanging up, this is so expensive, bye..!',
                { if: HOME, then: ['She comes home at ten, quieter than she left, and tells you the gold ones weren’t as good on her own.'],
                  else: ['At ten she knocks on your door on her way back and tells you the gold ones weren’t as good on her own.'] },
              ] },
            { text: 'Let her stay in with you.', do: { bond: { khan: 2 }, m: { stress: -4, worth: -1 }, castMood: { khan: -1 } },
              then: [
                'She stays, and makes a show of not minding: barley tea, the window shut, the radio on low, the yukata folded on her bed.',
                'At half past seven the shells start going up. You watch her not look at the window for an hour and a half, and you feel like garbage all night.',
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
        'Khan’s talked about the Sumida fireworks since May. This week, since the Director came to the door about your stepmother, she hasn’t mentioned them once.',
        'She hasn’t eaten since then, either. She says it’s for your stepmother, and that’s all she’ll say about it. It’s kind of horrifying, and you don’t tell her to stop.',
        { if: LOUD, then: ['At half past seven the first shells go up thirty kilometers away. You hear them anyway through the shut window, faint, and flinch at every one.'],
          else: ['At half past seven the curtains flicker. The fireworks have started, thirty kilometers away.'] },
        'Khan gets up, pulls the curtains, and sits on the floor with her back against the side of your bed.',
        { if: { trait: 'silence' }, then: ['She sits with her shoulder against your knee and doesn’t move until it’s over.'],
          else: ['khan: I’m not going to say anything. I’m terrible at this. If I open my mouth it’ll be scripture, and you’ll throw a shoe at me, and you’d be right to. So I’m just going to sit here.', 'player: I’m not gonna throw a shoe at you…', 'She hums all evening instead, some old tune from the steppe that isn’t a prayer, so you’ll have something else to hear.'] },
        { do: { bond: { khan: 4 }, m: { stress: -4 } } },
      ],
    },
    {
      id: 'luft.khan.cal.christmas', trigger: 'turn', once: false, cooldown: 20, priority: 20,
      when: { all: [{ turn: 23 }, { met: 'khan' }, NOT_LEFT, NEAR] },
      title: 'CHRISTMAS EVE', sub: 'Late December',
      beats: [
        'In Japan, Christmas Eve is a night for couples, and every bakery in Tokyo has a line out the door for strawberry shortcake.',
        { if: { rstage: 'khan', lte: 1 }, then: [{ if: CAMPUS, then: [
          'Khan has opinions about other people’s gods, and tonight she’s sharing them with the little plastic tree in the dormitory lobby.',
          'khan: Born in a stable, with all the animals watching! I like him. He’d have done very well on the steppe.',
          'She leaves a mandarin under the tree for his birthday and bows to it.',
          'Then she plants herself at the lobby window and narrates the couples going past, loudly, through the glass.',
        ], else: [
          'Khan turns up at your door at nine, scandalized. She had to wait behind forty couples just to get on the bus.',
          'khan: Born in a stable, with all the animals watching! I like him. He’d have done very well on the steppe.',
          'She left a mandarin under the plastic tree in the Dormitory B lobby for his birthday, she tells you.',
          'Then she plants herself at your window and narrates the couples in the street, loudly, through the glass.',
        ] },
          'khan: Them? March, tops, look at his shoes. And her! Oh, my darling, you could do so much better, run while you still can!',
          'You nearly laugh. She sees it and spins around, delighted.',
          'khan: Ha! You laughed on Christmas Eve! You’re a couple-hater, just like me!',
          { do: { bond: { khan: 3 }, rivalry: { khan: 2 } } },
        ] },
        { if: { rstage: 'khan', eq: 2 }, then: [
          { if: ROOM, then: ['Khan has found out what Christmas Eve is for in this country. She’s outraged about it, at length, without looking at you once.'],
            else: ['Khan turns up at your door at eight. She’s found out what Christmas Eve is for in this country, and she’s outraged, at length, without looking at you once.'] },
          'khan: A god’s birthday! A god’s! And they spend it holding hands under some light bulbs. If it were the Second Goddess’s birthday…',
          'player: What would you do?',
          'khan: Something much louder! Drums from here to Mörön, and nobody holding hands at all! Stupid!',
          'She’s got a shortcake with her, in a box from the bakery by the station. It’s the size for two.',
          'khan: It was the only size they had…',
          'player: Dude. They have like nine sizes in the window.',
          { prompt: 'The cake is sitting there.', choice: [
            { text: 'Get two forks.', do: { bond: { khan: 4 } }, then: ['khan: Fine! It’s for the god. It’s his birthday. This means nothing.'] },
            { text: 'Say nothing about the cake.', do: { rivalry: { khan: 3 } }, then: ['She eats the whole thing by herself, staring at you, then says “Merry Christmas” to the wall and doesn’t speak to you again all night.'] },
          ] },
        ] },
        { if: TOGETHER, then: [
          'Khan has decided you’re going to see the Christmas lights in Shinjuku, because every couple in Tokyo will be there, and she wants them all to see you.',
          { prompt: 'Where do you spend it?', choice: [
            { text: 'Shinjuku, with everyone else.', do: { bond: { khan: 6 } }, then: [
              'Every tree on the south side of Shinjuku station is wrapped in white lights, and fifty thousand people shuffle along underneath, murmuring.',
              { if: LOUD, then: ['Fifty thousand murmurs add up to a roar, and your ears ache with it. You keep her hand in your coat pocket and count your breaths.', { do: { m: { stress: 4 } } }] },
              'khan: (to a total stranger) Don’t look at her! She’s spoken for, by order of the three goddesses! Look again and I’ll have your eyes out!',
              'player: Khan. He was looking at the tree.',
              'khan: He was looking near you!',
              'On the way back a church has its doors open and a choir going. She stops, hat off, for the whole carol, then critiques it all the way to the platform.',
              'khan: The tenor was wonderful! The theology was very heretic, a baby in a barn, honestly. We’re coming back next year. I want the front row.',
            ] },
            { text: 'Stay in. The floor, the cake, two forks.', do: { bond: { khan: 4 }, m: { stress: -5 } }, then: [
              { if: ROOM, then: ['You eat a strawberry shortcake off the lid of its box on the floor of Room 214, with two forks and the radiator knocking.'],
                else: ['You eat a strawberry shortcake off the lid of its box on the floor, with two forks and the kerosene heater ticking in the corner.'] },
              'khan: Yours is the one with the stable?',
              'player: He’s not mine.',
              'khan: Well, he’s somebody’s! And it’s his birthday, and nobody in this whole country is singing to him. Somebody should.',
              'She sings him a Mongolian birthday song, very softly. Then she starts a second verse to the same tune, and stops halfway to tell you it’s yours.',
              'khan: Don’t argue, my dear. I don’t care whose birthday it is.',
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
          'khan: You came in at two last night, and you were so careful with the door. You’re never careful with the door!',
          'khan: Then you got into bed smelling like old beer, and I lay there smelling it till the birds started.',
        ], else: [
          'The second you come in, Khan sniffs the air, ears forward.',
          { if: CAMPUS, then: ['khan: You stink of beer, my sour little sunrise! Where did you get beer? The machine behind the dorm?'],
            else: ['khan: You stink of beer, you shifty little badger! Where were you? Don’t say nowhere.'] },
        ] },
        { prompt: 'She’s waiting.', choice: [
          { text: 'Say somebody spilled a beer on you.', then: [{ if: { lied: 'khan' }, then: [
            'khan: Somebody spilled it. You told me that one before, and I believed you, stupid me!',
            'She goes back to her hymn, and when the lamp goes off she doesn’t say goodnight.',
            { do: { bond: { khan: -4 }, rivalry: { khan: 3 } } },
          ], else: [
            'khan: Ah. Somebody! How careless of somebody. I’ll pray for boils on their clumsy little hands.',
            'She looks at you a while longer, then turns back to her hymn. You watch her decide to let it go, just this once, and you feel like shit about it.',
            { do: { lied: 'khan', suspicion: { khan: -2 }, m: { worth: -1 } } },
          ] }] },
          { text: 'Tell her the truth. A can. Maybe two.', do: { bond: { khan: 4 }, m: { stress: 4, alcohol: -3 }, suspicion: { khan: -1 }, flags: { khanKnowsDrink: true } },
            then: [
              'Khan doesn’t say anything for a while, and with Khan, that’s the worst sign there is.',
              'khan: Thank you for not lying to me. Truly. I’d have known, and then I’d have had to pretend I didn’t, and I’m a terrible pretender! The goddesses gave me no talent for it.',
              'player: …It’s not a big deal, Khan.',
              'khan: It is to me! Next time you want one, wake me up. Kick my bed, pull my blanket off, I don’t care! I love a fight at three in the morning.',
            ] },
          { text: '“That’s none of your business.”', do: { rivalry: { khan: 4 }, bond: { khan: -2 } },
            then: [
              { if: ROOM, then: ['khan: It’s a very small room, duchess! Everything in it is my business, and that smell is the most my business of anything in here!'],
            else: ['khan: I sleep two meters from you, duchess! Everything in here is my business, and that smell is the most my business of anything!'] },
              'In the morning she goes to the track without waking you, and waking you is her favorite part of the day.',
            ] },
        ] },
      ],
    },
    {
      id: 'luft.khan.caught.2', trigger: 'turn', priority: 26,
      when: { all: [{ suspicion: 'khan', gte: 4 }, { seen: 'luft.khan.caught.1' }, HOME] },
      title: 'EVIDENCE', sub: 'Khan noticed again',
      beats: [
        // Same split as the "Tell her" branch below: Bavaria after the hailing, Japan otherwise.
        { if: { all: [{ phase: 'post' }, { hail: 'house' }] },
          then: ['You come back from training to three empty beer cans and half a bottle of Obstler, clear fruit schnapps from Frau Pichler’s kiosk, lined up on your desk, labels out.'],
          else: [
            'You come back from training to three empty beer cans and half a bottle of shōchū lined up on your desk, labels out.',
            '~ Shōchū is Japanese liquor, clear, cheap and about as strong as vodka.',
          ] },
        'Khan’s sitting on the edge of her bed with her hands in her lap, not praying, not talking. There’s a bowl of uncooked rice on the floor in front of the shelf, with two dents in it where her knees were.',
        'khan: I was looking for your muscle rub, the stinky one. I went in your bag without asking, I’m sorry. And there they were, wrapped up in your towel!',
        'player: Khan. Your knees.',
        'khan: I knelt on the rice so they’d listen to me. That isn’t the point!',
        { if: TOGETHER,
          then: ['khan: I counted them. I didn’t want to! Then I counted again in case I’d gotten it wrong, and then I sat here two hours waiting for you.'],
          else: ['khan: I’m not your mother. I’m nobody’s mother, the goddesses forbid it! But I live with you. If something happens to you some night, I’m the one who finds you. Do you understand?'] },
        { prompt: 'The bottle is between you.', choice: [
          { text: 'Say they’re old. Months old. You forgot to throw them out.', then: [{ if: { lied: 'khan' }, then: [
            'khan: No. You lied to me once already, and I let you have it, because I’m soft. Not twice.',
            'She pours the bottle down the sink while you watch, then sets the cans in the bin one at a time, carefully, so they don’t make a sound.',
            { do: { bond: { khan: -5 }, rivalry: { khan: 4 }, m: { stress: 6 }, castMood: { khan: -1 } } },
          ], else: [
            'khan: Months..?',
            'She picks up the nearest can. Your thumbprint’s still in the dent. She looks at that, then at you.',
            'khan: All right. Months, then. I’ll believe you, because I want to, and that’s my sin, not yours.',
            'She puts them in the bin herself and doesn’t ask anything else all night.',
            { do: { lied: 'khan', suspicion: { khan: -2 }, m: { worth: -2 } } },
          ] }] },
          { text: 'Tell her. All of it, or most of it.', do: { bond: { khan: 6 }, m: { stress: 6, alcohol: -6, worth: 1 }, suspicion: { khan: -1 }, flags: { khanKnowsDrink: true } },
            then: [
              { if: { all: [{ phase: 'post' }, { hail: 'house' }] },
                then: ['You tell her about Frau Pichler’s kiosk, and the corner table at the Gasthaus, the inn down in the village, and how long it’s been going on. She doesn’t interrupt once.'],
                else: ['You tell her about the vending machines, and the six-stool bar with no name down in Fuchū, and how long it’s been going on. She doesn’t interrupt once.'] },
              'khan: Right. Okay. I’m not going to cry. I’m going to be useful, and I’ll cry later, in the shower.',
              'She pours the bottle down the sink, rinses it out, and stands it up on the goddesses’ shelf with a stick of incense in it.',
              'khan: There. It’s a holy bottle now, and nobody drinks from a holy bottle. And I’m checking your bag every Sunday. Don’t argue! I’m a holy woman, I’m allowed.',
            ] },
          { text: 'Say nothing. Put them in your bag.', do: { rivalry: { khan: 5 }, bond: { khan: -4 } },
            then: [
              'She watches you pack every can back into the bag, and doesn’t say a word all evening.',
              'At five there’s no prayer. She’s awake, you can hear her breathing, but she just lies there staring at the ceiling.',
            ] },
        ] },
      ],
    },
    {
      id: 'luft.khan.caught.3', trigger: 'turn', priority: 27,
      when: { all: [{ suspicion: 'khan', gte: 6 }, { seen: 'luft.khan.caught.2' }, HOME] },
      title: 'TWO IN THE MORNING', sub: 'Khan stops pretending',
      beats: [
        'It’s two in the morning, and you’re easing the door shut behind you with a can still clinking in your coat pocket, when the lamp clicks on.',
        'Khan’s sitting up on her bed, fully dressed, shoes and all, and when she talks she keeps her voice lower than you’ve ever heard it.',
        'khan: Sit down. No, on my bed, where I can see you. And take the can out of your pocket, I heard it.',
        'player: Why’ve you got your shoes on?',
        'khan: In case I had to go out and find you! Sit.',
        { if: TOGETHER, then: [
          'khan: There were four girls before you. I made every one of them hate me, and they won, and walked away from me, and I didn’t mind! That was the job.',
          'khan: But you don’t get to walk away from me into a bottle. I won’t allow it! I’ll sit up every night till you come home, and I won’t eat a thing till you stop. Don’t think I won’t.',
        ], else: [
          'khan: I make girls hate me so they run. That’s my whole job! I’m loud, I’m awful, and they run faster to get away from me. I don’t make them drink.',
          { if: LOUD, then: ['khan: Is it me? The noise? The drum, my singing? Tell me if it’s the noise and I’ll stop. I’ll learn how.'], else: ['khan: Is it me? Tell me if it’s me, and I’ll fix it.'] },
        ] },
        { prompt: 'She means it.', choice: [
          { text: '“It was one drink.”', then: [{ if: { lied: 'khan' }, then: [
            'khan: No. No, it wasn’t, and I’m done being a fat little fool about it.',
            'She doesn’t argue. She turns the lamp off and lies down facing the wall, and neither of you sleeps till it’s light.',
            { do: { bond: { khan: -6 }, m: { stress: 8, worth: -2 }, castMood: { khan: -1 } } },
          ], else: [
            'She looks at you until you have to look at the floor. Then she reaches over and turns off the lamp.',
            'khan: One drink. All right. It’s two in the morning, and I’m too tired to call you a liar to your face. Goodnight, duchess.',
            'In the morning you can’t tell if she slept at all, and neither of you brings it up.',
            { do: { lied: 'khan', suspicion: { khan: -3 }, m: { worth: -3, stress: 4 } } },
          ] }] },
          { text: 'Tell her it isn’t her.', kind: true,
            do: { bond: { khan: 8 }, m: { stress: 8, alcohol: -8, worth: 2 }, suspicion: { khan: -2 }, flags: { khanKnowsDrink: true, khanPact: true } },
            then: [
              'player: It’s not you. Okay? You’re the loudest thing in my whole life, and it’s still not you.',
              'player: Everything’s so loud, Khan. Doors, trays, trains, the fucking horn at the gate. And after two cans it all just… gets quieter. Like somebody turned the world down. Nothing else does that.',
              'khan: Then I’ll learn to turn things down for you. I learned the whole Book of the Second Goddess by heart when I was nine. I can learn this.',
              'She says it so quietly you have to lean in, and you’ve never once had to lean in to hear Khan.',
              'khan: So you wake me. Every time you want one, you wake me up, and we sit here till it passes. I’m not asking, duchess.',
            ] },
          { text: '“Leave it alone, Khan.”', do: { rivalry: { khan: 6 }, bond: { khan: -3 }, m: { stress: 5 } },
            then: [
              'khan: No! If you want somebody who’ll leave it alone, find somebody who doesn’t care about you. It isn’t me. It’s never going to be me.',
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
            'Khan drags you up onto the Dormitory B roof, through the door with the broken padlock, with a bag of mandarins and a thermos. It’s too cloudy for stars.',
            'khan: Not one! Not a single star, and I brought tea! …They’re up there, cutie. I can feel them.',
            'player: It’s Tokyo, dude. You never see any.',
            'You sit against the water tank and peel mandarins while she grumbles at the clouds, and tonight, honestly, you don’t mind her voice at all.',
          ],
          [
            'Up on the Dormitory B roof, Khan lies flat on the concrete and tells you about her grandmother’s ger, the round felt tent on the steppe where she grew up, whose walls move in and out with the wind.',
            'khan: You could sleep for a week in there, duchess! Nothing to hear for forty kilometers but sheep and goats.',
            'player: I’d hear the sheep.',
            'khan: Then I’d go out and cut their throats for you, one by one! My grandmother taught me how when I was seven. It’s quick, they hardly make a sound.',
            'player: …Dude.',
          ],
        ] },
        { do: { m: { fracture: -2 } } },
      ],
    },
    {
      id: 'luft.khan.inv.prayer', pool: 'invite:khan:prayer', cooldown: 4, title: 'EVENING PRAYER', sub: 'Tonight', card: false,
      beats: [
        { random: [
          ['Three sticks of incense in front of the three little wooden goddesses. Khan sits cross-legged with her hand drum on her knee, and you kneel on the second cushion.'],
          ['Khan lights the incense in front of her three little wooden goddesses and tells you who’s on duty tonight.', 'khan: The Second! She’s in a mood this week, so kneel up straight, and don’t look her in the eye.'],
        ] },
        'Before she starts, she pricks her ring finger with a sewing pin and squeezes one drop into the bowl of milk on the shelf. She does it every night. You still look away.',
        { if: LOUD, then: ['She plays the drum with her palm flat on the skin so it thuds instead of ringing. It’s for your ears, and she’d never say so.'] },
        'khan: Repeat after me. No, louder! No, no, too loud, the Second’s wincing. Who taught you to pray, a goose?',
        { choice: [
          { text: 'Repeat after her.', do: { stats: { willpower: 2 } }, then: ['You get through the whole prayer in a flat mumble. She looks so stupidly pleased you almost wish you hadn’t.'] },
          { text: 'Kneel there and say nothing.', do: { rivalry: { khan: 2 }, m: { stress: -2 } }, then: ['So she prays for both of you, her lines in her voice and yours in a grumpy mumble that’s meant to be you, and it’s a pretty good impression.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.inv.food', pool: 'invite:khan:food', cooldown: 4, title: 'BUUZ', sub: 'Tonight', card: false,
      beats: [
        { random: [
          [
            'Khan’s back from Shin-Ōkubo, Tokyo’s Koreatown, with a bag of buuz, Mongolian dumplings full of mutton, onion and hot broth.',
            'You don’t listen, and your first one squirts boiling broth down your chin.',
            'player: Ow! Fuck!',
            'khan: Bite a little hole first! Then drink the soup, then eat. A Mongolian child does it at two years old, half asleep! Stupid, really!',
            'She hands you a tissue, very sweetly, and while you’re mopping off your chin she eats two of yours.',
            'khan: Tuition. Lessons aren’t free, my dear. Now do it properly, I’m watching.',
          ],
          [
            'Khan’s back from the Mongolian place in Shin-Ōkubo with a bag of buuz, mutton dumplings with hot broth inside, twenty-four minus the five she ate on the train.',
            'khan: The cook sent extra! He says the German girl is too skinny.',
            'player: Tell him thanks, I guess.',
            'khan: I told him you’d say something rude! Say something rude, I promised. Don’t make me a liar in front of a cook.',
            'You eat till your stomach hurts, with her watching every bite.',
            'khan: More! Where I grew up, if your guest can still stand after dinner, you’ve insulted her. Eat, cutie.',
          ],
        ] },
        { do: { m: { energy: 5 } } },
      ],
    },
    {
      id: 'luft.khan.inv.tea', pool: 'invite:khan:tea', cooldown: 4, title: 'MILK TEA', sub: 'Room 214', card: false,
      beats: [
        'Khan keeps a hot plate under her bed. It’s against dorm rules, and she doesn’t care.',
        'She makes suutei tsai, Mongolian milk tea, salted, not sweet, pouring it up and down with a soup ladle until it froths. There’s a brown splash on the ceiling from last time.',
        'khan: One bowl for you, one for the goddesses. I drink theirs after.',
        'player: It’s salty.',
        'khan: It’s supposed to be salty, heathen! Drink.',
        { do: { m: { stress: -2 } } },
      ],
    },
    {
      // She left you (khan.js). She still asks, sort of.
      id: 'luft.khan.inv.left', pool: 'invite:khan:left', title: 'TONIGHT', card: false,
      beats: [
        { random: [
          ['You eat dinner at the same table. She talks to the girl on her other side the whole meal, and still passes you the soy sauce before you reach for it, because she still knows how you eat.'],
          ['She walks back from the track at your pace, half a step behind, talking about the weather in Ulaanbaatar, Mongolia’s capital. She’s doing it so there’s something to say that isn’t about you two.'],
          [{ if: ROOM, then: ['She reads scripture on her own bed, facing the wall, and you read on yours, and neither of you wants to be the one who turns off the light, so it stays on till one.'],
            else: ['Your phone rings at ten. It’s her. She doesn’t say anything for a whole minute, just breathes, and then she says goodnight, very softly, and hangs up.'] }],
        ] },
      ],
    },
    {
      id: 'luft.khan.inv.drum', pool: 'invite:khan:drum', once: true, title: 'THE DRUM', sub: 'Room 214', card: false,
      beats: [
        'Khan sits you on the floor and sets her hand drum in your lap, very carefully: goatskin stretched over a round wooden frame, worn dark in the middle by her palm.',
        'khan: This drum crossed the Gobi on a camel, so be respectful! Thumb here. Heel of your hand there. Gently, gently…',
        { if: LOUD, then: [
          'Your first tap goes straight through your back teeth. Khan sees you wince, lays her hand over yours, and shows you how to press the skin so it thuds instead of rings.',
          { do: { m: { adaptation: 2 } } },
        ], else: ['You whack it as hard as you can. Khan yelps and clutches her chest, and you enjoy that way more than you should.'] },
        'khan: Again! Softer. You’ve got the hands of a bricklayer, but the goddesses can work with a bricklayer. Again!',
      ],
    },
    {
      id: 'luft.khan.inv.tv', pool: 'invite:khan:tv', cooldown: 6, title: 'THE TAPES', sub: 'Tonight', card: false,
      beats: [
        'Khan’s taped the weekend’s races off the common-room TV, and she plays them for you with the sound off so she can do the commentary herself.',
        'khan: And there goes the favorite! A mournful little potato of a runner, carrying the hopes of a nation that should know better. Look at her elbows! The goddesses weep.',
        'player: She won, Khan.',
        'khan: She won, yeah, whatever!',
        { if: { lastRace: { recent: 2 } }, then: ['She taped your race too. She fast-forwards to the last 200 meters and makes you watch it four times, pausing on your face every time.'] },
        { do: { stats: { intelligence: 3 } } },
      ],
    },
    {
      id: 'luft.khan.inv.steppe', pool: 'invite:khan:steppe', once: true, title: 'A PARCEL FROM MÖRÖN', card: false,
      beats: [
        'The parcel from Khan’s grandmother in Mörön, a little town in the north of Mongolia, comes wrapped in an old flour sack and tied with goat-hair string.',
        'Inside: a brick of pressed tea, a bag of aaruul, dried curd hard enough to crack a tooth, and a letter in Mongolian that Khan reads out loud, translating as she goes.',
        'khan: She says eat. She says pray. She says, is the German girl still angry? I told her all about you.',
        'player: What did you tell her?',
        'khan: That you’re angry! Angry, and too thin, and you run too hard. And that you’re… fine company. Don’t look at me.',
        'She gives you a lump of aaruul. You can’t bite it, so you suck on it while she reads the letter again under her breath, for herself, and you can tell she misses her grandmother something awful.',
        { do: { bond: { khan: 3 }, m: { stress: -3 } } },
      ],
    },
    {
      id: 'luft.khan.inv.quiet', pool: 'invite:khan:quiet', cooldown: 4, when: TOGETHER, title: 'A QUIET NIGHT', sub: 'Her words', card: false,
      beats: [
        'Khan’s idea of a quiet night: the lamp off, the window open a crack, and her drum wrapped in a towel on the shelf.',
        'Neither of you says anything for ages. You keep waiting for her to start humming. She doesn’t. She lies there very still, and you can tell it’s killing her.',
        'khan: (very low) Is this right? Is this how you do it? You just… lie here?',
        'player: Yeah, dude. You just lie here.',
        'khan: It’s horrible! My whole body wants to sing. But your shoulders came down ten minutes ago, I felt them. So I’m going to lie here and be horrible all night, if you’ll let me.',
        { do: { m: { stress: -4, fracture: -3 } } },
      ],
    },

    // ═════════════════════════ EVENINGS IN THE ROOM ═════════════════════════
    {
      id: 'luft.khan.eve.letter', pool: 'evening:khan', once: true, chance: 0.45,
      when: { all: [ROOM, { rstage: 'khan', lt: 3 }, NOT_LEFT] },
      title: 'SUNDAY LETTERS', sub: 'Room 214', card: false,
      beats: [
        'Khan writes to her grandmother in Mörön every Sunday, pages of Mongolian in Cyrillic, with her tongue poking out the corner of her mouth.',
        'khan: How do you spell your name? The one with the dots on it.',
        'player: Why?',
        'khan: She asks about you in every letter, and I complain about you in every letter, and I want to spell it right when I complain!',
        'You spell it, dots and all. She writes it in big Latin letters in the middle of all that Cyrillic and underlines it twice.',
        'khan: There! Now she’ll know exactly who I mean.',
      ],
    },
    {
      id: 'luft.khan.eve.study', pool: 'evening:khan', cooldown: 10, chance: 0.4, when: { all: [SCHOOL, NOT_LEFT] },
      title: 'THE MEIJI RESTORATION', sub: 'Room 214', card: false,
      beats: [
        'Khan’s supposed to be studying for the history exam. Instead she reads the textbook aloud as the Second Goddess, who is unimpressed by the Meiji Restoration, when Japan got rid of the shoguns.',
        'khan: (deep and bored) “In 1868, the emperor…” Pathetic! I was ancient in 1868. I have sandals older than your emperor.',
        'player: Khan. The exam’s tomorrow.',
        'khan: So? I am having my recreation.',
        'You get through two chapters anyway. Afterward she makes you quiz her, and she gets every answer right, somehow.',
        { do: { stats: { intelligence: 3 } } },
      ],
    },
    {
      id: 'luft.khan.eve.tape', pool: 'evening:khan', once: true, chance: 0.4, when: { all: [ROOM, LOUD, NOT_LEFT] },
      title: 'WEATHER STRIPPING', sub: 'Room 214', card: false,
      beats: [
        'They’ve been jackhammering the main road all week, from eight every morning. Khan comes back from the hardware store with two rolls of foam weather stripping and spends the evening sealing up the window, catching herself every time she gets loud.',
        'khan: This one’s for the jackhammer! This one’s for the man who shouts at the jackhammer. I hate him most of all! I’ve asked the goddesses to burst his eardrums, so he knows how it feels.',
        'Next morning the jackhammer starts at eight, and it still hurts, but it sounds a street further off. You thank her at breakfast, out loud, and she nearly drops her chopsticks.',
        { do: { m: { stress: -2 } } },
      ],
    },
    {
      id: 'luft.khan.eve.braid', pool: 'evening:khan', cooldown: 12, chance: 0.5, when: TOGETHER,
      title: 'A PATTERN FOR TRAVELING', card: false,
      beats: [
        'Khan wants to braid your hair the way her grandmother braided hers, tight to the head, in an old steppe pattern meant for traveling.',
        'khan: It’s for going somewhere far. My grandmother did it every time I left, tight enough to make my scalp bleed, so I’d come back to her. And I always did! So it works. Sit still.',
        'It takes forty minutes and pulls the whole time, and you don’t tell her to stop, because you like her hands in your hair more than you’ll ever say.',
        { do: { m: { worth: 1 } } },
      ],
    },
  ],

  // ═════════════════════════ THE LIVING CAST: KHAN ═════════════════════════
  castLife: {
    khan: {
      invites: [...notLeft([
        { kind: 'roof', text: 'A mandarin on your pillow with ROOF written on it in marker.', when: ROOM },
        { kind: 'roof', text: 'Khan sticks her head around the door: “Roof! Now! The stars are out.”', when: ROOM },
        { kind: 'roof', text: 'A note in Khan’s enormous fat handwriting, pushed under the door while you were in the shower: Please converse with me. Great.', when: { all: [{ rstage: 'khan', gte: 2 }, ROOM] } },
        { kind: 'prayer', text: 'Khan wants you at evening prayer.' },
        { kind: 'prayer', text: 'Khan has lit three sticks of incense and put a cushion out on your side of the shelf.', when: ROOM },
        { kind: 'food', text: 'Khan’s back from Shin-Ōkubo with twenty-four buuz, the Mongolian dumplings. “Help me! I’m only one woman.”', when: NEAR },
        { kind: 'tea', text: 'Khan’s making milk tea, the salty Mongolian kind, for both of you!', when: ROOM },
        { kind: 'food', text: 'Khan calls your keitai, your flip phone: the cook in Shin-Ōkubo made too many buuz again, and she’s on the train with a bag for you.', when: { all: [{ phase: 'post' }, NEAR] } },
        { kind: 'drum', text: 'Khan wants to teach you her prayer drum. “Gently, I promise! I know how to do gently. I’ve been practicing on my pillow.”', when: { all: [{ notSeen: 'luft.khan.inv.drum' }, ROOM] } },
        { kind: 'run', text: 'Khan’s in the doorway in her running shoes. “Night run! Ten kilometers. Now! Callate, amiga!”' },
        { kind: 'tv', text: 'Khan’s taped the weekend’s races off the common-room TV and needs an expert to heckle them with. “That’s you. Don’t let it go to your head.”' },
        { kind: 'steppe', text: 'A parcel has come from Khan’s grandmother in Mörön, and Khan won’t open it unless you’re there.', when: { all: [{ bond: 'khan', gte: 40 }, { notSeen: 'luft.khan.inv.steppe' }] } },
        { kind: 'quiet', text: 'Khan asks, at a completely normal volume, if you’d like a quiet night in with her. You can tell she’s been rehearsing it.', when: TOGETHER },
        { kind: 'roof', text: 'Khan leans over your desk and says, very low, right by your ear: “Roof?”', when: { all: [TOGETHER, ROOM] } },
      ]),
        { kind: 'left', text: 'A mandarin on your desk when you get back. Nothing written on it this time, no note, but you know it’s from her.', when: LEFT },
        { kind: 'left', text: 'Khan asks, without looking at you, whether you’re eating dinner tonight.', when: LEFT },
      ],
      mail: [...notLeft([
        { id: 'k.morning', text: 'GOOD MORNING' },
        { id: 'k.lunch', text: ['Curry in the cafeteria today!!!', 'We will eat like fat pigs!', 'Big, fat, gorgeous pigs!'], when: { phase: 'program' } },
        { id: 'k.split', text: 'Run better! You run like a little boy!' },
        { id: 'k.flight', text: ['Flight has started a small fire!', 'Would you like to see? It is not my controlled incense, but it is a wonderful ember.', 'Maybe we will put you in it if you don’t respond.'], when: NEAR },
        { id: 'k.flora', text: 'Do you like lavender? I will bathe you in lavender soap and bless your skin with this beautiful, goddess-given scent!', when: { all: [{ calYear: { lte: 2003 } }, ROOM] } },
        { id: 'k.knees', text: 'I will devour you.' },
        { id: 'k.mandarin', text: 'I have left a mandarin on the desk! Please eat!', when: { all: [HOME, { calYear: { lte: 2004 } }] } },
        { id: 'k.rain', text: 'The rain is quite loud! Would you like me to bite your ears to soothe this harsh, horrible ache?', when: LOUD },
        { id: 'k.konig', text: 'Your sister keeps ignoring me! It is quite rude! Rude rude! Horrible!', when: { any: [{ phase: 'program' }, { hail: 'house' }] } },
        { id: 'k.exam', text: 'Would you like assistance studying together? I will devote my time to you!', when: SCHOOL },
        { id: 'k.race', text: ['You have a race oncoming!', 'I will be at the rail!', 'I will be loud at the rail!'], when: { all: [{ registered: true }, { rstage: 'khan', lt: 3 }] } },
        { id: 'k.race3', text: ['Race soon!', 'I shall be near the gates! You will admire my lovely smile!'], when: { all: [{ registered: true }, TOGETHER] } },
        { id: 'k.won', text: 'Beautiful win! I will reward you.', when: { lastRace: { won: true, recent: 1 } }, cooldown: 4 },
        { id: 'k.lost', text: ['That loss was your fault! Horrible!', 'Pray more!', 'Stupid!'], when: { lastRace: { placeGte: 4, recent: 1 } }, cooldown: 4 },
        { id: 'k.g1', text: 'Congrats on your podium placement! You will receive one blessing tonight! Ok? Ok', when: { lastRace: { grade: 'G1', placeLte: 3, recent: 1 } }, cooldown: 4 },
        { id: 'k.s2.dinner', text: ['Where are you?', 'Dinner is cold!', 'You are defiling a meal made with the goddesses’ love.'], when: { rstage: 'khan', eq: 2 } },
        { id: 'k.s2.heart', text: ['Goodnight!', 'Send me a goodnight message as well, you rat!'], when: { rstage: 'khan', eq: 2 } },
        { id: 'k.s3.hum', text: 'Hello! I love you. That will be all!', when: { all: [TOGETHER, { any: [{ flag: 'khanLoveSaid', eq: 'mn' }, { flag: 'khanLoveSaid', eq: 'de' }] }] }, once: true },
        { id: 'k.s3.lamp', text: ['I have trained rather late.', 'Leave the lamp on for me?', 'I intend to do a scripture study tonight.'], when: { all: [TOGETHER, HOME] } },
        { id: 'k.s3.duchess', text: 'I want you.', when: TOGETHER },
        { id: 'k.s3.whisper', text: 'Eejee says we’re gay! Did you know that? Little gay girl. Dating another girl.', when: { all: [TOGETHER, { phase: 'program' }, { met: 'caviar' }] }, once: true },
        { id: 'k.drink', text: ['You smelled like beer at breakfast.', ], when: { suspicion: 'khan', gte: 1 } },
        { id: 'k.grey', text: 'You look gray. Eat an orange.', when: { meter: 'stress', gte: 60 } },
        { id: 'k.fireworks', text: 'Sumida Fireworks this month! Wondrous, like the goddesses! We should go!', when: { all: [{ month: 7 }, { rstage: 'khan', gte: 2 }, { not: { programYear: 2 } }, NOT_LEFT, NEAR] }, cooldown: 20 },
        { id: 'k.floragone', text: ['Went to water Flora’s plants. I must confide that I miss her.', 'Do you do, too?'], when: { all: [{ calYear: 2004 }, { turn: { lte: 3 } }] }, once: true },
      ]),
        // After she left: no capitals, no emoji.
        { id: 'k.left.night', text: 'Goodnight', when: LEFT, cooldown: 6 },
        { id: 'k.left.count', text: 'I’m proud of you', when: { all: [LEFT, { dry: { gte: 4 } }] }, cooldown: 8 },
      ],
      goals: [
        { text: 'Make the German girl angry enough to win something.', when: { all: [{ rstage: 'khan', lt: 2 }, NOT_LEFT] } },
        { text: 'Count the dry days.', when: LEFT },
        { text: 'Learn to whisper.', when: TOGETHER },
        { text: 'Go buy mandarins.', when: TOGETHER },
        { text: 'Read the Book of the Second Goddess aloud in the common room in one sitting.' },
        { text: 'Get the cook in Shin-Ōkubo to give her free food.' },
        { text: 'Burn something.' },
        { text: 'Get Flora to take one evening off.', when: { calYear: { lte: 2003 } } },
        { text: 'Run the Classics.', when: { calYear: 2003 } },
        { text: 'Keep Lüft sober.', when: { suspicion: 'khan', gte: 2 } },
      ],
      lines: {
        see: {
          flora: [
            '{b} made {a} sit still long enough for a haircut.',
            '{a} helped {b} in the greenhouse and prayed over every seedling. {b} let her.',
            '{b} sent {a} to bed at ten. {a} went.',
            { when: { rstage: 'khan', eq: 2 }, text: '{a} spent an evening in the greenhouse asking {b} questions about you, and pretending they were about somebody else.' },
          ],
          flight: [
            '{a} and {b} argued about aerodynamics and the afterlife for three hours. Both claim they won.',
            '{a} blessed {b}’s new glider. {b} says if it crashes, she’s blaming {a}.',
            '{a} and {b} called each other names all through lunch. They had dinner together afterward.',
          ],
          caviar: [
            '{a} taught {b} a Mongolian lullaby to sing down the phone to her parents.',
            '{a} told {b} her fame was a gift from the goddesses, then told her what they do to girls who waste one. {b} went white.',
          ],
          manowar: [
            '{b} tried to add {a} to her table. {a} preached at the whole table until it broke up.',
            '{a} and {b} had a shouting contest in the cafeteria. Nobody knows who won.',
          ],
          konig: [
            '{a} spent breakfast telling {b} what the goddesses do to heathens after they die. {b} didn’t blink, and finished her eggs.',
            '{a} followed {b} around the outer track for a lap, praying. {b} let her, and nobody can work out why.',
          ],
          _: ['{a} spent an evening with {b} and did all the talking.'],
        },
        train: [
          '{a} trained all week with a stone in her shoe, for a vow. By Friday her sock was red.',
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
        '{who} holds it up to the light, then to her nose, then over her head, and thanks the goddesses for you, out loud.',
        '{who} doesn’t say anything at all, for a good few seconds, and then she hugs you so hard your ears fold.',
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
        '{who} grins. “Another one! You’re learning. Slowly.”',
      ],
      items: {
        incense: [
          '{who} lights a stick right away. The room smells like sandalwood for a week, and so do you.',
          '“From the temple shop? The good one?” {who} sets one stick aside for the Third Goddess and puts the rest under her pillow.',
        ],
        mandarins: [
          '{who} eats three before you’ve got your coat off. She peels the fourth in one long spiral and gives it back to you.',
          '{who} lines the mandarins up on the shelf in front of the goddesses. “Thank you.”',
        ],
        chocolate: [
          '{who} reads the gold lettering on the lid. “Ginza..?” She looks at you a good while. “This isn’t giri-choco. Nobody buys obligation chocolate in Ginza.”',
          '{who} eats one piece very slowly with her eyes shut, then hides the box from herself.',
        ],
        flowers: [
          '{who} looks at the bouquet for a long time. “Cut flowers. They’re already dead. You’ve brought me a funeral.”',
        ],
      },
    },
  },

  // ═════════════════════════ CHATTER (Socialize and evening visits) ═════════════════════════
  // Plain lines, then stage lines (chance-gated so they don't crowd out everything else), then
  // her reading your state, then wins that echo. Chatter isn't run through placeholders.
  chatter: {
    khan: [
      'Three words of Mongolian from Khan today. Two of them are insults, which she explains what they mean in detail.',
      'Khan decides your desk lamp looks “spiritually malnourished” and props a photograph of her grandmother against it.',
      { when: { all: [ROOM, { chance: 0.4 }] }, text: 'You stretch on the floor of Room 214 while Khan reads the racing paper aloud and makes up a scandal for every runner on the page.' },
      'Khan eats a mandarin whole, peel and all, to prove a point. You never find out what the point was.',
      { when: { all: [{ phase: 'program' }, { chance: 0.4 }] }, text: 'Khan sits on the end of your bed doing your math homework wrong on purpose, out loud, until you snatch the pencil off her.' },
      'Khan holds your stopwatch for a lap and calls the split “disappointing, but in a hopeful way.”',
      'Khan bets you a mandarin she can pray longer than you can hold a plank. She’s still going when you collapse. She eats the mandarin standing over you.',
      { when: CAMPUS, text: 'Two bowls of curry come back from the cafeteria with Khan. She eats most of yours and calls it a tithe.' },
      'You ask Khan to keep it down. She does, for about five seconds, then brags about it at full volume until she sees your ears go back and finishes in a whisper.',
      'Khan narrates your warm-up as a temple oracle. Stretch, says the oracle. Now the other leg. Now repent.',
      'Khan finds a cicada shell on the windowsill and holds a short funeral for it. Attendance is compulsory.',
      { when: { all: [ROOM, { chance: 0.4 }] }, text: 'Khan knows which floorboards in Room 214 creak and steps over every one of them when she comes in late. She still sings in the shower.' },

      // Thorn in your side
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6 }, text: 'Khan tells the whole lunch table how slow you were this morning. It isn’t true. She times your afternoon session anyway, and beams at the number.' },
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6 }, text: 'A note on your pillow in Khan’s beautiful handwriting: “The goddesses find your stride adequate. I find it hilarious.”' },
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6 }, text: 'Khan calls you a predictable little creature in front of Hisame, who looks at you, then at her, and writes something on her clipboard she won’t show either of you.' },
      { when: { rstage: 'khan', eq: 1, notFlag: 'khanLeft', chance: 0.6, all: [CAMPUS] }, text: 'Khan prays over you in the middle of the cafeteria, one hand on your head, for your “sad little knees.”' },
      // Something there
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'Khan starts to call you a predictable little creature. The fuck?' },
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'You catch Khan watching you lace your shoes. She says she’s checking the knots for... sin.' },
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'Khan nods off in the middle of evening prayer with her head on your shoulder. You sit very still for forty minutes.' },
      { when: { rstage: 'khan', eq: 2, chance: 0.6 }, text: 'Khan buys two canned coffees from the machine and pretends the second one fell out by itself.' },
      // Together
      { when: { all: [TOGETHER, CAMPUS] }, text: 'Khan yells it across the whole cafeteria, “My prickly duchess!”, and then glares around the room in case anybody wants to make something of it.' },
      { when: TOGETHER, text: 'Five o’clock, and Khan is praying, same as ever. Now she keeps one hand flat on the drum so it can’t ring, and hums the parts she used to shout.' },
      { when: TOGETHER, text: 'Your new haircut, says Khan, is “virulent.” You’ve lived with her long enough to know that’s good.' },
      { when: TOGETHER, text: 'On the track Khan still reads scripture at you, but she stops at the corner to fix your collar.' },
      { when: { all: [TOGETHER, ROOM] }, text: 'Khan swapped beds with you in the spring so you’d get the wall away from the radiator. She’s never said so. You worked it out.' },
      { when: TOGETHER, text: 'Khan’s word for you this week is “unforgivable.” Once, late at night, it slips out as “mine” instead, and she pretends it didn’t.' },
      { when: { all: [TOGETHER, LOUD] }, text: 'You come back from sound therapy with your ears ringing. Khan holds a cold mandarin against each of them and doesn’t say a word for an hour.' },
      { when: { all: [TOGETHER, ROOM] }, text: 'At night Khan reaches across the gap between the beds and holds your wrist till she falls asleep, and you don’t move your arm, even when it goes numb.' },
      // Steady
      { when: { rstage: 'khan', gte: 4 }, text: 'Khan has moved the goddesses’ shelf a hand’s width to the left, so the incense smoke doesn’t drift over your bed.' },
      { when: { rstage: 'khan', gte: 4 }, text: 'Khan introduces you to a first-year as “my duchess, so keep your voice down.” The first-year whispers at you for a month.' },
      { when: { all: [{ flag: 'khanNewMethod' }, TOGETHER] }, text: 'Khan still shouts at you from the rail, from the far end, where it won’t hurt. Now it’s all praise: your splits, your knees, your breakfast, loud enough to reach the parking lot.' },

      // Your state
      { when: { all: [{ hangover: { gte: 1 } }, { rstage: 'khan', lt: 3 }] }, text: 'Khan smells last night on you the second you walk in. She doesn’t say a word. She opens the window as wide as it goes and prays at it under her breath.' },
      { when: { all: [{ hangover: { gte: 1 } }, TOGETHER] }, text: 'Khan can smell last night on you. She doesn’t mention it, and all day she doesn’t call you one silly name, and you miss them.' },
      { when: { stressTier: ['strained', 'breaking'] }, text: 'Khan takes one look at you and drops her blanket over your head. “There,” she says. “Now nothing can see you.”' },
      { when: { withdrawal: { gte: 1 } }, text: 'Khan puts a mandarin in each of your shaking hands and tells you to hold them still for the goddesses. You can’t. She pretends you can.' },

      // Wins that echo
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Khan has cut your win out of the racing paper and pinned it up next to the incense, where the goddesses can see it.' },
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Khan tells everyone in the corridor that you won, then how ugly it was. “Crooked,” she keeps saying, delighted. “So crooked.”' },
      { when: { all: [{ lastRace: { grade: 'G1', placeLte: 3, recent: 2 } }, TOKYO] }, text: 'Khan bought every copy of the racing paper at the konbini by the station, the all-night convenience store, and is handing them out to strangers.' },
      { when: { all: [{ lastRace: { placeGte: 4, recent: 2 } }, { rstage: 'khan', lt: 2 }] }, text: 'Khan replays your last race on the common-room tape deck, pausing at every mistake to tell you what the Second Goddess thinks of it.' },
      { when: { all: [{ lastRace: { placeGte: 4, recent: 2 } }, { rstage: 'khan', gte: 2 }] }, text: 'Khan won’t talk about the race. She’s furious on your behalf with the gate, the turf, the weather, and a man in the stand who was wearing a hat. She’s praying for his teeth to fall out.' },
      { when: { all: [{ lastRace: { beat: 'konig', recent: 3 } }, { phase: 'program' }] }, text: 'Khan slid a drawing of the three goddesses under your sister’s door, unsigned. Everybody knows it was her. Nobody else draws goddesses with that many teeth.' },
    ],
  },

  crises: [],
  diary: [],
  voice: [],

  // Two more places to take her (core.js has the rest).
  dates: [
    {
      id: 'kamakura', name: 'An evening in Kamakura', price: 5000, taste: { khan: 'like' }, when: TOKYO,
      desc: 'The Enoden, the little seaside train, down the coast to the beach at Yuigahama.',
      line: 'You take the Enoden down to the sea at Yuigahama and walk the beach until the last train.',
    },
    {
      id: 'batting', name: 'The batting center in Fuchū', price: 1500, loud: true, taste: { khan: 'like' }, when: TOKYO,
      desc: 'Machines that throw baseballs at you at 120 km/h.',
      line: 'Khan swings at every pitch as hard as she can.',
    },
  ],
};
