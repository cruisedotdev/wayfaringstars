// Eejee's scenes (docs/khan/BRIEF.md §6 C). A yellow light only Khan can see, always they/them, who never
// says a word ("..?", "..!", "..."). The narration takes them as plain fact and never wonders about them.
//
//   khan.eejee.first        Late February 2002: the first lit option
//   social:eejee            khan.eejee.s.*   a day with them (steppe ones for 2005)
//   evening:eejee           khan.eejee.e.*   an evening with them
//   khan.eejee.obey1–3      how it feels to do what they want (eejeeObeyed 8, 22, 45)
//   khan.eejee.ignore1–3    and not to (eejeeIgnored 5, 12, 24)
//   khan.eejee.c.*          they want something: outings, training, resting, and turn scenes (group 'eejee')
//
// Flags set here: ee_wallet, ee_letter (what you did with them; nothing else reads them).
import { after, before, target, addStrain } from './mech.js';

const STEPPE = { flag: 'kHome', eq: 'steppe' };
const JP = { not: STEPPE };
const DORM = { phase: 'program' };
const R214 = { all: [DORM, { notFlag: 'dormD' }] };
const notOath = (id) => ({ not: { flag: 'oath', eq: id } });
// Lüft in the other bed, on speaking terms, and not in a hospital.
const LUFT = { all: [R214, { met: 'luft' }, { notFlag: 'luftShutOut' }, notOath('luft'), { not: { all: [{ flag: 'luftHurt' }, before(2003, 23)] } }] };
const near = (id) => ({ all: [{ met: id }, { here: id }, notOath(id)] });
// Eejee doesn't come into the church. While she lives there they're at the window, or on the step with the shoes.
const HOME = { not: { flag: 'kHome', eq: 'church' } };
// The room she shares with Zange.
const DORM_D = { all: [{ flag: 'dormD' }, { notFlag: 'expelled' }, { not: { flag: 'kHome', in: ['church', 'steppe'] } }] };
const TARGET = { fn: (ctx) => !!target(ctx.game) };

const day = (id, title, when, beats, extra = {}) => ({ id: `khan.eejee.s.${id}`, pool: 'social:eejee', once: true, title, card: false, when, beats, ...extra });
const eve = (id, title, when, beats, extra = {}) => ({ id: `khan.eejee.e.${id}`, pool: 'evening:eejee', once: true, title, card: false, when, beats, ...extra });
const turn = (id, title, sub, when, beats, extra = {}) => ({ id: `khan.eejee.c.${id}`, trigger: 'turn', group: 'eejee', priority: 6, chance: 0.22, title, sub, when, beats, ...extra });
const out = (id, pool, title, when, beats, extra = {}) => ({ id: `khan.eejee.c.${id}`, pool, once: true, priority: 1, weight: 14, title, card: false, when, beats, ...extra });

// ═════════════════════════ THE FIRST ONE ═════════════════════════
const FIRST = {
  id: 'khan.eejee.first', at: { calYear: 2002, turn: 3 }, priority: 80, group: 'eejee',
  title: 'EEJEE', sub: 'Room 214 · Late February 2002',
  beats: [
    { fx: 'eejee', side: 'left' },
    'You don’t own an alarm clock. Eejee gets you up at ten to five.',
    'They’re a yellow light. They’ve been with you since the winter you were six, and you’re the only one who can see them. They come in at the corner of your eye and get brighter until you sit up.',
    'eejee: ..!',
    'player: Yes! I am awake! I am praying!',
    'luft: (into her pillow) Who the fuck are you talking to?',
    'player: Eejee!',
    'luft: Tell them it’s five in the morning.',
    'They know that. They’re the one who woke you.',
    '--',
    'Breakfast is grilled mackerel, and you get the last piece. The girl behind you holds out her tray, and the cook shows her the empty pan.',
    'She says it’s fine. She’s got a time trial at nine, and she’s going to run it on plain rice.',
    'The light moves off your shoulder and onto your fish.',
    'eejee: ..!',
    { choice: [
      { text: 'Give it to her.', eejee: 'godolphin', words: ['Give it to her.', 'You’re not hungry.', 'This is love.', 'All of it.'], do: { m: { energy: -6 } },
        then: [
          'You put your plate down on her tray. She says thank you about six times.',
          'player: Do not thank me! Run well! Or I shall come and take it back out of your stomach!',
          'Eejee’s so warm against your left side that you don’t feel hungry at all. By third period your hands are shaking, and you have to sit on them.',
        ] },
      { text: 'Cut it in half.', do: { m: { energy: 3 }, stats: { charisma: 3 } },
        then: [
          'You saw it down the middle with a chopstick, and the two of you eat standing up. It’s fair, and she tells you you’re nice.',
          'It isn’t what you were asked for. The light goes out, and it stays out until lunch.',
        ] },
      { text: 'Eat it. You were first.', do: { m: { energy: 7 } },
        then: [
          'You eat it in four bites, skin and bones and all, looking her right in the eye.',
          'It’s very good. But the light’s gone out, and you don’t like the left side of the table without it.',
        ] },
    ] },
    'A girl across from you asks who you keep looking at.',
    'player: Eejee!',
    'She looks at the empty chair next to you. Then she picks up her tray and goes to sit with her friends.',
    'They’re bright again by the time you’ve washed your bowl. They’ve gone on ahead of you, out into the corridor, and stopped next to something else they want.',
  ],
};

// ═════════════════════════ A DAY WITH THEM ═════════════════════════
const DAYS = [
  day('photo', 'FOUR POSES', JP, [
    'There’s a booth in the game center that takes your picture and prints it as stickers. You pay for four poses, since there are two of you.',
    'player: Get in! Closer! You are out of the frame!',
    'eejee: ..!',
    'A girl in the line lifts the curtain to see who else is in there. She says sorry and lets it down again.',
    'You do a fist, then your tongue, then the wrestler’s arms, and then a holy face.',
    'The stickers drop into the slot still warm. There’s a yellow smear over your eyes in all four of them. Apart from that, you look very happy.',
    'player: You stood in FRONT of me! You vain, selfish creature!',
    'eejee: ..?',
    'They thought that was how you do it.',
    { choice: [
      { text: 'Pay for four more.', do: { m: { money: -400, stress: -3 } },
        then: ['They’re even closer in these. You can only make out your mouth.', 'player: Magnificent! Look at us!'] },
      { text: 'Stick one on your phone.', do: { bond: { eejee: 2 } },
        then: ['Girls ask about it for weeks. You tell them it’s you and Eejee, and they tell you the machine must’ve been broken.'] },
    ] },
  ]),

  day('closing', 'THE CLOSING SONG', JP, [
    'Eejee’s favorite song is the one supermarkets play when they want you to leave.',
    'It’s “Hotaru no Hikari,” on a kind of electric organ, and the one by the station puts it on at ten to nine. You go in at half past eight and buy a single mandarin, so that you’ve got a reason to be there.',
    'Then you stand by the freezers and wait. When it starts, the light goes completely still.',
    'player: (whispering) Here it is! This is your part!',
    'eejee: ...',
    'A man with a mop works his way around you. He says it’s closing time, miss, the same as he did last week.',
    'player: It is not finished! One more verse!',
    'He looks at the air you’re looking at. Then he leans on the mop and lets it finish. What a good man. You’ll pray for his knees.',
    'Eejee doesn’t want to go. The lights are off and the shutter’s down, and they’re still in there by the frozen peas, and you have to stand in the parking lot and call them until they come out through the wall.',
    { do: { m: { stress: -4 } } },
  ]),

  day('wrestle', 'THE EAGLE DANCE', JP, [
    'You’re teaching Eejee to wrestle, down on the riverbank. It’s a disgrace that they can’t.',
    'player: There is one rule! If your knee touches the ground, or your elbow, or your fat behind, you lose!',
    'eejee: ..?',
    'They haven’t got a knee or an elbow. You tell them it’s not very sporting to bring that up.',
    'You take a good grip on the light, heave it over your hip, and land flat on your back in the wet grass.',
    'player: Excellent! AGAIN!',
    'A man with a dog comes over and asks if he should call somebody.',
    'player: No, thank you! I am losing!',
    'The winner has to dance like an eagle, with the arms out, around and around the loser. Eejee hasn’t got arms, so you do it for them, and they go around you the other way until you’re so dizzy that you sit down.',
    'Your back’s purple for a week. You can’t remember when you last laughed that hard.',
    { do: { stats: { strength: 6 }, m: { stress: -5, energy: -4 } } },
  ]),

  day('baby', 'THE KEIŌ LINE', JP, [
    'You and Eejee are going to Shinjuku to look at the big bookshop. There’s a baby on the seat across from you, tied to her father’s front.',
    'She’s looking just to the left of your head, and she’s stopped chewing her fist.',
    'player: Eejee! She can see you! Wave! Do something charming!',
    'eejee: ..!',
    'They go across the aisle to say hello, and they get right up close to her.',
    'The baby stares. Her face folds up, and she screams until she’s dark red. Her father tries a rattle, and a biscuit, and then he gets up and takes her into the next car, and he looks at you as if you’d pinched her.',
    'player: You were too bright! You must be gentle with the small ones!',
    'eejee: ...',
    'They sit low on the floor by your boots for the rest of the ride. You feel awful for them. They only wanted to meet her.',
    { choice: [
      { text: 'Tell them they were very charming.', do: { bond: { eejee: 3 } }, then: ['player: She was overcome! I scream too, when I am overcome!', 'They come up as far as your knee.'] },
      { text: 'Read them your book until Shinjuku.', do: { stats: { intelligence: 4 } }, then: ['You read them the Second Goddess’s book, out loud, at a volume the train can enjoy. By Chōfu you’ve got the entire bench to yourselves.'] },
    ] },
  ]),

  day('room', 'THE THIRD FLOOR', { all: [JP, R214] }, [
    'There’s an empty room at the end of the third floor that Eejee likes. You take them up there some afternoons, with a packet of rice crackers.',
    'It’s got one bare mattress in it and a calendar from 1997. You asked the dorm leader about it, and she said the window doesn’t close properly.',
    'You sit on the mattress and eat. Eejee goes along the walls, very slowly, and stops in front of the wardrobe. They always stop there.',
    'player: What is it?',
    'eejee: ...',
    'You get up and look for them. There’s one coat hanger in it.',
    'player: It is empty!',
    'They’re not upset. They just like you to check.',
    { choice: [
      { text: 'Check under the mattress too.', do: { bond: { eejee: 3 } }, then: ['There’s nothing under there but dust. Eejee’s so pleased with you for being thorough that the wall goes yellow.'] },
      { text: 'Finish the crackers.', do: { m: { energy: 3, stress: -4 } }, then: ['It’s peaceful up here. It’s the only room in Dormitory B where you’ve never been asked to keep it down.'] },
    ] },
    'When you leave, you say good night to the wardrobe. They like it when you’re polite.',
  ]),

  day('umbrella', 'STANDING IN EEJEE', { all: [JP, DORM, near('flora'), { month: { in: [4, 5, 6, 9, 10] } }] }, [
    'It’s raining, and you’re walking to the track with your umbrella held out to the left. Your right side’s soaked.',
    'flora: Khan! Oh, hon, you’re drenched! Scooch over!',
    'She ducks in under the umbrella, on the dry side.',
    'player: You are standing in Eejee!',
    'flora: I’m.. oh! I’m so sorry! Sorry, Eejee!',
    'She hops back out into the rain and bows to your elbow. Eejee’s nowhere near your elbow, but it was kindly meant.',
    'flora: Do they get wet, then?',
    'player: Of course not! They are a light!',
    'flora: So who’s the umbrella for?',
    'You think about it all the way to the track. The light’s gone out. It does that, when Flora’s being nice to you.',
    { do: { bond: { flora: 3 } } },
  ]),

  day('label', 'NAME TAG', { all: [JP, DORM, { flag: 'life_labels' }] }, [
    'You’ve put a label on everything you own, and now Eejee wants one.',
    'You dial it out on the label maker, E, E, J, E, E, and peel the back off. They hold very still for you.',
    'It falls straight through them and sticks to the floor.',
    'eejee: ..?',
    'player: Do not despair! I shall find a place for it!',
    'You put it on your left shoulder, since that’s where they usually are, and you go to class and forget about it.',
    'By lunch, three different people have read it off your shoulder and called you Eejee. The math teacher hands your test back to Eejee.',
    'player: I am not Eejee! EEJEE is Eejee! I am CARRYING them!',
    'You’ve never seen them so happy. They’re so bright by the afternoon that you walk into a door.',
    { choice: [
      { text: 'Leave it on.', do: { bond: { eejee: 4 }, add: { trouble: 1 } }, then: ['You wear it for nine days. Toward the end you’ve started to turn around when people say it.'] },
      { text: 'Take it off and stick it in your drum.', then: ['It’s on the inside, where the skin meets the wood. They go and look at it before bed.'] },
    ] },
  ]),

  day('drum', 'PLAYER TWO', { all: [JP, { flag: 'life_drum' }] }, [
    'The drum game in the Fuchū game center is the only machine in Japan that was made for you personally. There are two big drums and a screen, and you hit them when the notes come. You’re extremely good at it.',
    'Eejee wants to play today, so you put another two hundred yen in for the second drum.',
    'player: Red is the middle, and blue is the rim! Do not embarrass me!',
    'You play yours. The other drum sits there with the sticks lying on top of it while the notes go by.',
    'Some boys have stopped to watch. One of them asks who’s on the other side.',
    'player: Eejee! They are a beginner!',
    'The song ends, and the machine adds it up. You’ve got eight hundred thousand points. Player two has three hundred.',
    'That’s one good hit.',
    'The boys look at the sticks. The sticks are exactly where they were.',
    'player: You got ONE! I am so proud of you! AGAIN!',
    'eejee: ..!',
    'You’re there until your money runs out. The boys went home a while ago.',
    { do: { stats: { charisma: 3 }, m: { money: -1600, stress: -5 } } },
  ]),

  day('buuz', 'TWO PLATES', { all: [JP, { seen: 'khan.life.out.shinokubo' }] }, [
    'You’re in Shin-Ōkubo, at the Mongolian place, and you order buuz for two. The cook used to ask who’s coming. He just puts the second plate down in front of the empty chair now.',
    'Eejee doesn’t eat. They like to watch you do it. They get right in over the steam, and you have to reach through them for the vinegar.',
    'player: Do not hover! I am eating as fast as I can!',
    'You finish all eight of yours, and the soup, and you undo a button. The light moves over to the other plate.',
    'eejee: ..!',
    { choice: [
      { text: 'Eat theirs too.', eejee: 'godolphin', words: ['Finish it.', 'It’s getting cold.', 'There’s more.', 'For us.'], do: { m: { money: -2400, energy: 6, stress: 2 } },
        then: ['It takes you an hour. The cook watches the last three through his hatch, and he looks impressed.', 'You’re sick in the gutter outside the station. Then you feel fine, and Eejee’s warm on your back the entire way home.'] },
      { text: 'Ask for a box.', do: { m: { money: -2400, energy: 5 } },
        then: ['The cook packs them up with extra vinegar. He tells you to give them to somebody who’s hungry.', 'player: They were for somebody!', 'He says he knows.'] },
      { text: 'Give the plate to the man at the next table.', do: { m: { money: -2400 }, stats: { charisma: 4 } },
        then: ['He’s just off a building site, and he’s got plaster in his eyebrows. He eats all eight and wants to know your name so he can put a bet on you.', 'player: Never bet on me! Bet on whoever is running away from me!'] },
    ] },
  ]),

  day('hide', 'HIDE AND SEEK', { all: [JP, DORM] }, [
    'You’re playing hide and seek with Eejee in the trees behind the outer track.',
    'You go first. You get in under the hurdles in the equipment shed and pull a tarpaulin over your head, and you’ve hardly stopped breathing when it goes yellow in there.',
    'eejee: ..!',
    'player: You looked! You did not count!',
    'It’s no good hiding from them. You tried it for years when you were small.',
    'Then it’s their turn. You put your face against a tree and count to a hundred, and you go and look.',
    'You look in the shed, the ditch, the long grass and the sand pit. It gets dark. You start to shout for them, and you notice that you don’t sound very good.',
    'player: Eejee! I give up! You have won! Eejee?!',
    'You turn around, and they’re right behind you. They were there the entire time.',
    'player: That is not hiding! That is standing there!',
    'eejee: ..!',
    'You’re so happy to see them that you forget to be angry.',
    { do: { m: { energy: -3, stress: -3 }, bond: { eejee: 2 } } },
  ]),

  day('snow', 'FOOTPRINTS', { all: [JP, { month: { in: [12, 1, 2] } }] }, [
    'It snowed in the night. Eejee wants to go out before anyone’s walked on it.',
    'They go across the big field ahead of you, a little above the snow, and it turns yellow underneath them and white again after. You jump in with both feet at each step so that it’ll look nice from the windows.',
    'At the far side you turn around to admire it. There’s one line of footprints.',
    'player: You did not walk at all! I carried you! You lazy, spoiled light!',
    'eejee: ..!',
    'It’s nothing like real snow. At home it squeaks, and you can cry and have it freeze before it gets to your chin. You tell them about it anyway, although they were there.',
    { choice: [
      { text: 'Make a snow goddess.', do: { stats: { strength: 3 }, m: { energy: -4, stress: -5 } }, then: ['You make the Third, as tall as you can reach, with gravel for buttons and a very stern mouth. The groundskeeper comes by with the plow, salutes her, and goes around.'] },
      { text: 'Lie down in it for a while.', do: { m: { energy: -4, stress: -7 } }, then: ['They stay over your face, so that you’re looking up at the snow coming down through yellow. You don’t feel the cold until you try to stand up and your legs won’t do it.'] },
    ] },
  ]),

  day('tell', 'BEHIND THE GYM', { all: [JP, DORM] }, [
    'There’s a low wall behind the gym where you tell Eejee things. You’ve brought a can of corn soup from the machine.',
    'player: The girls at my table got up when I sat down. All four! At the same moment!',
    'eejee: ...',
    'They come and settle next to you on the wall, where a person would sit.',
    'player: I am not complaining! It is a sign that I am doing well!',
    'player: Do they talk about me, when I go out of the room?',
    'eejee: ..!',
    'That’s a yes. They’re proud of you for it.',
    'You drink your soup. The last of the corn’s stuck in the bottom, and you bang on the can until you’ve got every bit of it, and Eejee waits for you.',
    'It’s nice to have somebody who always wants to hear about your day.',
    { do: { m: { stress: -6 } } },
  ]),

  day('run', 'THE 200 POST', { all: [JP, DORM] }, [
    'You and Eejee have the outer track to yourselves at six in the morning. They go in front.',
    'You’ve never caught them. You go up through the gears on the back straight and they go up too, always the same two lengths ahead, and you chase them around the last turn with your lungs on fire.',
    'player: I SHALL HAVE YOU! I SHALL PUT YOU IN A JAR!',
    'Then they stop dead at the 200 post. They always do. They won’t go past it, and you’ve never found out why.',
    'You go through them at full speed. It’s warm for a second, and your ears pop.',
    'trainer: (at the rail) Khan. That’s your best split in months. What were you chasing?',
    'player: Eejee, Hisame-sama!',
    'trainer: Hm. Chase them on Sunday as well.',
    { do: { stats: { speed: 9 }, m: { energy: -6 } } },
  ]),

  day('sun', 'BETWEEN ELEVEN AND THREE', { all: [JP, { month: { in: [7, 8] } }] }, [
    'You lose Eejee in the summer. It’s too bright out, and between eleven and three you can’t tell where they stop and the day starts.',
    'You don’t care for it at all. You go and stand under the stairs of the grandstand with your hands cupped together, and you look in through your thumbs.',
    'player: Eejee? Are you in there?',
    'eejee: ..!',
    'There they are. You can breathe again.',
    'A first-year stops with her water bottle and asks if you’ve caught something.',
    'player: Eejee! Do you want to see? Be polite to them!',
    'She puts her eye to your thumbs and looks for a good while. Then she says they’re very pretty.',
    'What a nice girl. She’s lying, but it’s the nicest lie you’ve been told all summer.',
    { do: { m: { stress: -5 }, stats: { charisma: 2 } } },
  ]),

  day('line', 'THE END OF THE LINE', JP, [
    'Eejee wants to go for a train ride, so you go for one. You take the Keiō line all the way out to where the mountains start.',
    'They like the window seat. You put your bag next to you so that it isn’t taken, and when a man asks if the seat’s free, you tell him no, and he looks at the bag for a bit.',
    'You show them things. The river, a school with a swimming pool on the roof, a woman hitting a carpet.',
    'eejee: ..?',
    'player: That is a golf course! It is for men with no friends!',
    'Then there’s a tunnel, and they go out. They always go out in tunnels. When the daylight comes back, they’re at the other end of the car, right up against an old lady who’s asleep.',
    'player: Eejee! Leave her alone! Come and sit down!',
    'They come back. The old lady wakes up and pulls her coat closed.',
    'You have cold noodles at the last station and look at the mountain, and then you go home. It’s the best day you’ve had in ages. You didn’t do one useful thing.',
    { do: { m: { money: -1200, stress: -8 } } },
  ]),

  // ── the steppe (2005) ──
  day('goats', 'THE NORTH FENCE', STEPPE, [
    'You’re on goat duty with Eejee. They’re easier to see out here. There’s nothing else for them to get mixed up with.',
    'The goats won’t go near them. You’ve got sixty goats squashed up against the north fence, treading on each other, and Eejee at the south end wondering what they did.',
    'eejee: ..?',
    'player: They are stupid! They are frightened of plastic bags as well!',
    'You take the oldest one by the horns and drag her over to be introduced. She pisses down both of your boots.',
    'player: This is Eejee, you horrible goat! They mean you no harm!',
    'It takes you until dark to get the herd to eat. You have to stand between them and the light with your coat held open.',
    { do: { m: { energy: -6, stress: -5 }, stats: { strength: 4 } } },
  ]),
  day('van', 'TWO SEATS TO MÖRÖN', STEPPE, [
    'The van to Mörön leaves when it’s full, and the driver wants to put a sack of flour on the seat next to you.',
    'player: That seat is taken! I have paid for it!',
    'He says he’s been driving this road for thirty years, and he’s never seen anyone pay for an empty seat.',
    'player: It is not empty!',
    'There are fourteen people in the back holding each other’s children and chickens. They all look at the seat. An old man in the corner takes off his hat to it.',
    'You ride for five hours with the flour on your lap, and Eejee has the window.',
    'Your legs go dead at the river crossing. It was worth it. They love going to town.',
    { do: { m: { money: -900, stress: -4 } } },
  ]),
  day('chase', 'NO POSTS', STEPPE, [
    'You go running with Eejee. There’s no track here, and no rail, and no 200 post for them to stop at.',
    'They go off across the grass, two lengths ahead, and you go after them. You run until you can’t see the smoke from the ger, and you’re laughing so hard that you’ve got a stitch.',
    'player: You see?! I could do this all DAY!',
    'eejee: ..!',
    'They’d like that.',
    'It’s nearly dark when your left knee goes, and you sit down and have a look around you. You don’t recognize any of it.',
    { choice: [
      { text: 'Ask them which way is home.', do: { bond: { eejee: 3 }, m: { energy: -12 } }, then: ['eejee: ..?', 'They’d thought you were still going.', 'You walk back by the stars, and you get in at four in the morning.'] },
      { text: 'Follow your own tracks back.', do: { stats: { intelligence: 4 }, m: { energy: -8 } }, then: ['You go back along the flat grass with your nose nearly on the ground. Eejee comes along behind you, and they’re a bit sulky about it.'] },
    ] },
    { do: { stats: { stamina: 8 } } },
  ]),
];

// ═════════════════════════ AN EVENING WITH THEM ═════════════════════════
const EVENINGS = [
  eve('read', 'AFTER LIGHTS OUT', LUFT, [
    'Lights out is at eleven. It makes no difference to you, because you’ve got Eejee.',
    'You sit up in bed with the Second Goddess’s book on your knees, and they come in over your shoulder so that you can see the page.',
    'player: (whispering) “And she went down to the water, and she asked it its name…”',
    'luft: Khan. What are you doing?',
    'player: Reading!',
    'luft: It’s pitch dark, dude.',
    'player: It is not dark over here!',
    'You hear her roll over and look at you for a while.',
    'luft: You know that book by heart.',
    'That’s true, you do. But you weren’t reciting. You were reading.',
    { choice: [
      { text: 'Read her the part about the water.', do: { bond: { luft: 3 } }, then: ['You do it in your smallest voice. She says it’s kind of nice, for a book that threatens her that much. She’s asleep before the flood.'] },
      { text: 'Go under the blanket with it.', do: { stats: { intelligence: 4 } }, then: ['It’s bright as noon under there. You read until your eyes sting.'] },
    ] },
  ]),

  eve('cards', 'OLD MAID', { all: [LUFT, { bond: 'luft', gte: 25 }] }, [
    'You’re playing old maid with Eejee on the floor of Room 214. You’re not allowed to look at their cards, so you hold them up facing the other way and pick with your eyes shut.',
    'They’re ahead by nine games to two.',
    'luft: …Who’s winning?',
    'player: They are! They’re a disgusting cheat!',
    'She stands there in her towel, dripping on the boards, looking at the hand of cards you’re holding up for the empty half of the rug.',
    'luft: Deal me in, I guess.',
    'She sits down cross-legged and plays three rounds against you and a light she can’t see, and she’s completely serious about it. She loses the first, you lose the second, and in the third, you and Lüft are out of cards and there’s one left in the hand you’re holding for Eejee. It’s the joker.',
    'luft: Ha. They lost.',
    'eejee: ...',
    'player: They say it doesn’t count.',
    'luft: That’s bullshit. Tell them that’s bullshit.',
    'You tell them. You’re so happy that your face hurts.',
    { do: { bond: { luft: 4 }, m: { stress: -5 } } },
  ]),

  eve('questions', 'YES OR NO', HOME, [
    'You’re asking Eejee questions in the dark. Brighter means yes, and dimmer means no.',
    'player: Is Emee well?',
    'Brighter.',
    'player: Will it snow this year?',
    'Dimmer.',
    'player: Am I the most devoted girl in the world?',
    'Much brighter. You knew that one already.',
    'player: Do you ever sleep?',
    'Dimmer. You feel a bit bad for never having asked.',
    'player: Is it nice, where the goddesses live?',
    'eejee: ...',
    'The light doesn’t move. You wait, and you ask again, louder, in case they didn’t hear.',
    { choice: [
      { text: 'Ask if they love you.', do: { bond: { eejee: 4 }, m: { stress: -5 } }, then: ['It gets so bright that you have to put your arm over your eyes. You laugh and tell them to stop it.'] },
      { text: 'Ask if they’ll ever leave.', do: { m: { stress: -3 } }, then: ['Dimmer. It goes right down until you can’t see your own hands, and then it comes back.', 'player: That was a no! You did not have to be so dramatic!'] },
    ] },
  ]),

  eve('birthday', 'A BIRTHDAY', { all: [JP, HOME, { month: { in: [2, 3, 4] } }] }, [
    'You asked Eejee when their birthday is, and they don’t know. They’ve never been asked before.',
    'player: That is horrible! That is the saddest thing I have ever heard! You shall have one tonight!',
    'You run to the konbini and buy the last cake they’ve got. It’s a strawberry one with a dent in the side.',
    'The girl at the register wants to know if you need candles, and how old they are.',
    'player: No, thank you! They are the candle!',
    'You put it on the floor and turn the lamp off, and Eejee gets down over the strawberries. You sing to them. You do all the verses, and you do the harmony as well.',
    'player: Now you wish for something! And you must not tell me, or it’s ruined!',
    'eejee: ...',
    'They take a very long time over it. They’re looking at you.',
    'Then it goes black, and you sit in the dark clapping until they come back.',
    'You eat all of the cake, since they can’t. It’s only fair that they get to choose the day.',
    { do: { m: { money: -800, stress: -6, energy: 3 }, bond: { eejee: 4 } } },
  ]),

  eve('fever', 'THIRTY-NINE POINT TWO', { all: [JP, R214] }, [
    'You’ve got a fever. You’ve been in bed since noon with your teeth going, and Eejee’s been right over you the entire time.',
    'They want you to drink something. They keep going to the tap and back.',
    'player: I am coming. I am getting up. Do not fuss.',
    'You get up, and it’s wonderful. You’re not even hot anymore. You feel as light as anything, and the room’s so yellow that you could sing, so you do sing.',
    { if: LUFT, then: [
      'luft: Khan. Hey. Khan!',
      'You’re standing at the open window in your nightshirt with your arms out, and it’s sleeting in. Your feet are blue. She says you’ve been there for an hour.',
      'luft: What the fuck, dude? Get in the bed.',
      'player: Eejee wanted me to have some water…',
      'luft: You didn’t have any water. The cup’s dry.',
      'She sits on the end of your mattress until morning and swears at you if you so much as move. Eejee stays at the window.',
      { do: { bond: { luft: 4 } } },
    ], else: [
      'You wake up on the floor by the open window. It’s sleeting in, and your nightshirt’s stuck to you. The cup’s still in your hand, and it’s dry.',
      'eejee: ..?',
      'They thought you were feeling better.',
    ] },
    { do: { m: { energy: -10 } } },
  ], { when: { all: [JP, R214, { month: { in: [11, 12, 1, 2, 3] } }] } }),

  eve('needle', 'FELT BOOTS', HOME, [
    'Your boots have worn through at the heel, and you’re sewing a patch on. It’s slow. Felt that thick bends the needle.',
    'Eejee holds the light where you need it. You don’t have to ask. They’re better than the lamp, because the lamp gives you a headache.',
    'player: You see this stitch? This is a perfect stitch! I should be paid!',
    'eejee: ..!',
    'You talk to them about the girls at practice, and who’s limping, and who’s been crying in the showers. They want to hear that one twice.',
    'Then you drop the needle. You go over the floor on your hands and knees, and the light waits for you to give up, and then it goes across to your bed and stops on the sheet.',
    'It’s standing straight up out of the mattress, just where your back goes.',
    'player: How did it get up THERE?',
    'You’d have lain down on it. You thank them, and you kiss the air about where they are.',
    { do: { m: { stress: -5 }, stats: { willpower: 2 } } },
  ]),

  eve('static', 'NOTHING ON', { all: [JP, R214, near('caviar')] }, [
    'Eejee likes television best when the programs are over.',
    'So it’s two in the morning, and you’re on the sofa in the common room in your blanket, watching the gray fuzz. They’re right up against the screen. You like the noise it makes. You can almost fall asleep to it.',
    'caviar: K-Khan? Is it.. is it broken?',
    'She’s in the doorway with a glass of water and her little flashlight.',
    'player: No! It is very good tonight!',
    'caviar: Oh. What.. what is it?',
    { choice: [
      { text: '“Sit down! You’ve missed the beginning!”', do: { bond: { caviar: 4 } },
        then: ['She perches on the arm of the sofa, because she’s too kind to say no. She watches it with you for ten minutes, and she asks if that bit’s a person.', 'You look. It’s only fuzz.', 'player: Which bit?', 'caviar: No, it’s.. it’s gone now. Good night!'] },
      { text: '“It is for Eejee.”', do: { bond: { caviar: 2 }, stats: { charisma: 2 } },
        then: ['caviar: Right! That’s.. that’s nice! Hi, Eejee!', 'She waves at the set. She goes back up two steps at a time with the flashlight pointed at her own feet.'] },
    ] },
    { do: { m: { stress: -4, energy: -3 } } },
  ]),

  eve('bath', 'THE PUBLIC BATH', JP, [
    'The boiler’s broken, so you walk to the public bath with your basin under your arm and Eejee on your shoulder.',
    'You sing in the big tub. The tiles make you sound like four of you. Eejee goes back and forth on the ceiling, and the drips light up when they fall through.',
    'player: Higher! Do the corner! Beautiful!',
    'An old woman gets in at the other end with a towel on her head. She watches you talk to the ceiling for a bit.',
    'pilgrim: Is your friend getting in, dear?',
    'player: They cannot! They have no body!',
    'pilgrim: Ah. My husband’s like that.',
    'She shuffles along to make room anyway, and the three of you sit there until your fingers are wrinkled. She knows all the words to the one about the ferry.',
    'You drink a cold milk on the step afterward. It’s been a really lovely night.',
    { do: { m: { money: -500, stress: -8 } } },
  ]),

  eve('blackout', 'NO POWER', { all: [JP, R214, near('caviar')] }, [
    'The power’s gone out in all of Dormitory B, and there’s a lot of shrieking. You can see perfectly well.',
    'eejee: ..!',
    'The light’s at your door. Then it’s in the corridor, at 216, and it stays there.',
    'You go in without knocking. König’s away, and Caviar’s on the floor between the bed and the wall, with both hands around a flashlight that’s stopped working. She sleeps with a lamp on, and the lamp’s dead.',
    'player: Do not be afraid! I have brought Eejee!',
    'caviar: I c-can’t see them. I can’t see anything!',
    'player: Then I will tell you! They are by the window. Now they are on your blanket. It is yellow, with a rabbit on it, and the rabbit looks stupid.',
    'caviar: Th.. that’s right. That’s my blanket.',
    'It is. She’s holding on to your sleeve, and she’s stopped shaking so hard.',
    'You tell her where they are for two hours, until the lamp comes back on and she’s asleep with her face on your arm. Eejee was very good about it. They hardly moved from the wall behind her.',
    { do: { bond: { caviar: 7 }, m: { energy: -4, stress: -3 }, stats: { charisma: 3 } } },
  ]),

  eve('circle', 'EEJEE DRAWS', { all: [JP, HOME] }, [
    'Eejee wants to draw something. You hold the pencil for them, very loosely, and you put the tip wherever the light is.',
    'player: Go on! Express yourself!',
    'It’s a circle. You go around it, and then around it again on the same line, because that’s where they are.',
    'eejee: ..!',
    'They want it darker.',
    'You go around until your wrist aches and the paper’s shiny, and then it tears, and the circle drops out onto the desk. There’s a neat hole in the page.',
    'player: Is that it? Is it finished?',
    'They get down close and look through the hole for a long time. They’re delighted with it.',
    { choice: [
      { text: 'Put it up on the wall.', do: { bond: { eejee: 4 } }, then: ['You use four pins, so that it’s straight. From your bed you can see the wall through it.'] },
      { text: 'Ask what it is.', do: { stats: { intelligence: 3 } }, then: ['eejee: ..?', 'They want to know what you think it is.', 'player: An egg!', 'That’s fine. They’re happy with egg.'] },
    ] },
  ]),

  eve('roof', 'UP AMONG THE OTHERS', { all: [JP, DORM] }, [
    'You take Eejee up on the roof to look at the stars. There’s a gap in the cloud over the racecourse, and you lie down on your coat.',
    'player: That big one is the Second Goddess’s little brother! And those are the Third’s nieces! And that one is an airplane!',
    'eejee: ..?',
    'They go up to have a look. They go a long way up, until you can’t say which one’s them.',
    'You squint. You try the big one, and you try the airplane. Your chest gets tight.',
    'player: That is far enough! Come back now! Eejee!',
    'You’re on your feet and shouting it before one of them starts to come down. It’s only a light in the sky, and then it’s Eejee, warm on your left side again.',
    'player: Do not do that to me. Please.',
    'eejee: ...',
    'They’re sorry. They stay in your hood all the way down the stairs.',
    { do: { bond: { eejee: 3 }, m: { stress: -2 } } },
  ]),

  eve('face', 'TOO BRIGHT TO SEE', { all: [HOME, { flag: 'cruelties', gte: 1 }] }, [
    'You can’t sleep. You keep seeing the face she made.',
    'It isn’t guilt. You did what you were asked to, and it was good work, and she’ll be faster for it. It’s just that her mouth went a funny shape, and it’s still there when you close your eyes.',
    'player: Eejee? Are you awake?',
    'eejee: ..!',
    'They come down off the ceiling, and they come in close. They get right up against your eyes, first the one and then the other, until it’s yellow all the way to the edges.',
    'You can’t see her face anymore. You can’t see the room, either.',
    'player: Oh. That is much better.',
    'You sleep like that. In the morning there are spots in front of everything, and they don’t go until lunchtime.',
    { do: { m: { stress: -10, energy: 4, heresy: -1 } } },
  ], { priority: 1 }),

  eve('party', 'ROOM 109', { all: [JP, DORM, { flag: 'trouble', gte: 22 }] }, [
    'There’s a birthday party in 109. You can hear the paper horns through the floor. All of the corridor’s down there, and they’ve got a sign on the door that says COME IN!!',
    'It doesn’t mean you. One of them came up especially to tell you so.',
    'player: We shall have our own! It will be better!',
    'eejee: ..!',
    'You get out two cups and a bottle of orange juice, and the rice crackers with the little fish in. You put your good del on. You say a few words in praise of yourself, and Eejee goes around the lampshade.',
    'player: This is excellent! We do not have to share with anyone!',
    'They start singing downstairs. You know the song, so you join in, and you’re louder than all of them put together.',
    'Downstairs it stops in the middle of a line. You finish it on your own.',
    'You drink both of the juices.',
    { do: { m: { stress: -4, energy: 3 }, stats: { willpower: 3 } } },
  ], { priority: 1 }),

  eve('sorry', 'A LIST', { all: [JP, HOME, { meter: 'heresy', gte: 50 }] }, [
    'Eejee’s very dim tonight. You have to turn off the lamp to find them, and they’re all the way down by the baseboard.',
    'player: Come up. Please. What have I done?',
    'eejee: ...',
    'So you tell them. You say sorry for sleeping late on Tuesday. The light comes up a little.',
    'You say sorry for the second helping of rice, and for laughing during the evening prayer, and for the times they asked you for something and you pretended to look at your shoe. They get a bit brighter at each one, and you start to go faster.',
    'Then you run out. They’re only as high as your knee.',
    'You think as hard as you can. In the end you say sorry for some things that you didn’t do.',
    'eejee: ..!',
    'That works just as well. They’re back on your shoulder by midnight.',
    { do: { m: { heresy: -5, stress: 2, energy: -3 } } },
  ], { priority: 1 }),

  eve('desk', 'ON HER SIDE OF THE ROOM', { all: [R214, { rstage: 'luft', gte: 3 }, { here: 'luft' }] }, [
    'Lüft’s asleep with her mouth open and one foot out of the blanket. You’re allowed to look at her as much as you like now, so you do.',
    'Eejee’s looking as well. They’re on her side of the room, over the pillow, and they’ve been there since she dropped off.',
    'player: (whispering) Isn’t she lovely? Look at that nose!',
    'eejee: ...',
    'The light goes along her arm, down to the wrist, and back up. It stops at her throat, where you can see her pulse going.',
    'Her nose wrinkles. She shivers and pulls the blanket up over her ear.',
    'player: You’re cold! You will wake her! Come here!',
    'They come back to you, but slowly. You get into her bed so that she’ll warm up, and you’re asleep with your face in her hair before you’ve said good night to anyone.',
    { do: { bond: { luft: 3 }, m: { stress: -6 } } },
  ], { priority: 2 }),

  eve('zange', 'A PLACE FOR EEJEE', { all: [DORM_D, { flag: 'zWithKhan' }, near('zange')] }, [
    'You’re telling Eejee about your day, and Zange’s watching you do it from the floor.',
    'zange: Who is it, please?',
    'player: Eejee! They are a light! You cannot see them, but they are very close to me!',
    'She thinks about that. She gets up, folds her blanket in half, and puts it down next to your bed. She smooths it with the side of her hand.',
    'zange: Is for them. If they are tired.',
    'eejee: ..?',
    'They go over and have a look at it. They don’t know what to do with a blanket.',
    'player: They love it! They are lying on it now!',
    'zange: Good night, Eejee.',
    'She says it to the lamp. She does it again the next night, and the next, always to the lamp, and you don’t have the heart to tell her. Eejee never does lie on the blanket.',
    { do: { bond: { zange: 4 }, m: { stress: -4 } } },
  ], { priority: 1 }),

  // ── the steppe (2005) ──
  eve('smoke', 'THE SMOKE HOLE', STEPPE, [
    'The stove’s out, and you’re on your back under four blankets, looking up through the smoke hole. There’s a round piece of sky with Eejee in the middle of it.',
    'player: Come in! You will let the cold in!',
    'eejee: ..!',
    'They’d rather look at you from there tonight.',
    'You tell them about Tokyo, which they saw, and the food at Tracen, and how the hot water came out of the wall if you hit it. You tell them who you miss. It’s more people than you’d thought.',
    'You fall asleep halfway through the list. When you wake up it’s nearly light, and the snow’s come in on your blankets in a perfect circle, and they’re still up there, in the same place, looking down.',
    { do: { m: { stress: -6 } } },
  ]),
  eve('hum', 'WHAT THE WIND IS FOR', STEPPE, [
    'It’s too windy to sleep, so you and Eejee sing at it.',
    'You sit up against the lattice in your coat and do the long ones, where you hold a note until you see spots. Out here, you can go as loud as you like. There’s no wall to bang on.',
    'player: AND THE FIRST SAID TO THE SECOND! …Eejee, you come in here!',
    'eejee: ...',
    'player: Very good!',
    'The dogs start up. Then your neighbor’s dogs do, half a kilometer off. By the last verse there’s howling all along the valley, and you’ve got tears running down your face from laughing.',
    'In the morning a man comes over on his motorbike to ask who died.',
    { do: { m: { stress: -8 }, stats: { charisma: 4 } } },
  ]),
  eve('lamp', 'THE OTHER LAMP', STEPPE, [
    'You go out to the woodpile in the dark without a flashlight. You’ve got Eejee for that.',
    'It’s forty steps, and you look back when you’re halfway. There’s a lamp in the door of the ger, where you left it.',
    'There’s another one, just like it, a bit further out to the left.',
    'player: Eejee! You are supposed to be with ME!',
    'eejee: ..!',
    'They are with you. They’re at your shoulder, and they’re lighting up the logs very nicely.',
    'You look again. There’s only the one lamp now.',
    'player: Hm! I need to eat more liver!',
    'You carry in as much as you can hold and bolt the door.',
    { do: { m: { stress: -2 }, stats: { strength: 3 } } },
  ]),
];

// ═════════════════════════ DOING WHAT THEY SAY, AND NOT ═════════════════════════
const COUNTS = [
  {
    id: 'khan.eejee.obey1', trigger: 'turn', group: 'eejee', priority: 12, title: 'WHICHEVER ONE', sub: 'The canteen',
    when: { all: [JP, DORM, { flag: 'eejeeObeyed', gte: 8 }] },
    beats: [
      'You don’t read the menu anymore. Eejee lights up what you’re having, and you have it.',
      'It saves you such a lot of time. They do your socks, and which side of the path to walk on, and when it’s time to leave. You haven’t been stuck on anything in weeks.',
      'Today there are two kinds of noodles, and neither of them’s lit.',
      'player: Eejee? Which?',
      'eejee: ...',
      'You stand there with your tray. The line goes around you. The cook asks you what you’d like, and then she asks if you’re feeling all right.',
      { choice: [
        { text: 'The buckwheat ones.', do: { m: { energy: 5 } }, then: ['You point at them. It feels like jumping off something.', 'You’re not sure if you like buckwheat. You eat it all, and you think you probably do.'] },
        { text: 'The fat white ones.', do: { m: { energy: 5 } }, then: ['You used to have these all the time, your first year. You’d forgotten about them. You get a second bowl.'] },
        { text: 'Wait until they tell you.', eejee: 'byerley', words: ['Wait.', 'We’ll tell you.', 'Stand there.', 'Not yet.'], do: { m: { energy: -8 }, stats: { willpower: 5 } },
          then: ['You wait until the shutter comes down and the floor’s been mopped. Then the light comes on over the door.', 'They wanted you to skip lunch.', 'player: Ah! You could have said so!'] },
      ] },
    ],
  },
  {
    id: 'khan.eejee.obey2', trigger: 'turn', group: 'eejee', priority: 12, title: 'BEFORE THEY ASK',
    when: { all: [JP, { flag: 'eejeeObeyed', gte: 22 }] },
    beats: [
      'You’ve gotten very good at this. This morning you put your coat on, and then the coat lit up.',
      'player: You see?! I knew! I did not even have to look!',
      'eejee: ..!',
      'It goes on like that all day. You turn left, and the left side lights up. You put down your chopsticks, and they wanted you to put them down. You can’t tell which of you is first anymore.',
      'A girl calls out to you at the crossing. She’s smiling, and she’s asking how you’ve been.',
      'You wait to see if she’s somebody you’re supposed to talk to. She isn’t lit. So you walk on.',
      'player: I am becoming extremely holy, Eejee!',
      'They’re so proud of you that your eyes water.',
      'You sat next to that girl for a year. You think her name started with an M.',
      { do: { m: { heresy: -4, stress: -3 }, bond: { eejee: 3 } } },
    ],
  },
  {
    id: 'khan.eejee.obey3', trigger: 'turn', group: 'eejee', priority: 12, title: 'SOMETHING FOR EEJEE',
    when: { flag: 'eejeeObeyed', gte: 45 },
    beats: [
      'It’s just come to you that you’ve never asked Eejee what they’d like. It’s always what the goddesses would like.',
      'player: I shall get you a present! What do you want? Not them! You!',
      'eejee: ..?',
      { if: { all: [JP, HOME] }, then: ['They think about it. They go around the room, and stop on the drum, and the window, and your boots. They stop on your pillow for a while.'],
        else: ['They think about it. They go along the row of boots by the door, and they stop on yours for a while.'] },
      'Then they come over and stop on you, in the middle of your chest.',
      'player: Me?! You have me! That is a terrible present!',
      'eejee: ..!',
      'You laugh until you get the hiccups. They don’t move. It’s been warm there for a while, and now it’s heavy as well, and your hiccups have stopped.',
      { choice: [
        { text: 'Tell them they can have you.', eejee: true, words: ['Yes.', 'All of you.', '..!', 'Say it.'], do: { m: { stress: -8, energy: -6 } },
          then: ['player: Then I am yours! Wrap me up!', 'They go right through you, all the way to your back. You have to sit down on the floor.', 'You feel wonderful. You don’t get up again until the next day.'] },
        { text: 'Ask them to stop now.', do: { stats: { willpower: 6 } },
          then: ['player: Eejee. That is enough. Stop it.', 'They stop, the second time you ask.', 'You buy them a ribbon instead, a yellow one, and tie it on the drum. They never look at it.'] },
      ] },
    ],
  },
  {
    id: 'khan.eejee.ignore1', trigger: 'turn', group: 'eejee', priority: 12, title: 'TWO DAYS',
    when: { flag: 'eejeeIgnored', gte: 5 },
    beats: [
      'Eejee’s gone. You didn’t do what they wanted again, and the light went out, and this time it hasn’t come back.',
      'It’s been two days. You overslept both mornings. You keep turning to your left to say something and finding a wall there.',
      'You leave a mandarin out for them. You leave the best one, with the leaf on.',
      'player: Eejee? I know that you’re busy! I only wanted to say that there is a mandarin!',
      'The second night you lie there with your eyes open. It’s very dark, for a room. You’d never noticed how dark it gets.',
      { choice: [
        { text: '“I will do anything you want.”', eejee: 'godolphin', words: ['Say it.', 'Anything?', '..!', 'We’re here.'], do: { m: { stress: -8 } },
          then: [{ fx: 'eejee', side: 'left' }, 'You haven’t finished the word before they’re back. It’s so bright that you shout.', 'eejee: ..!', 'You cry a bit, you’re so relieved. They let you. They must have been very close by.'] },
        { text: 'Wait for them. They’ll come.', do: { m: { stress: 6 }, stats: { willpower: 6 } },
          then: ['They come on the fourth day, while you’re brushing your teeth. They’re thin and pale, and they won’t look at you directly.', 'player: Good morning! I am glad to see you!', 'You are. Your hand’s shaking so much that you get toothpaste up your nose.'] },
      ] },
      'The mandarin’s still where you left it. You eat it. It’s gone dry inside.',
    ],
  },
  {
    id: 'khan.eejee.ignore2', trigger: 'turn', group: 'eejee', priority: 12, title: 'IN THE CORNER',
    when: { all: [JP, { flag: 'eejeeIgnored', gte: 12 }] },
    beats: [
      'You and Eejee aren’t speaking.',
      'They’re in the corner by the door, down near the floor, and they’ve been there since you said no to them. They won’t come out. They won’t go out, either.',
      'player: I had my reasons! I am allowed a reason!',
      'eejee: ...',
      { if: DORM, then: ['You eat your dinner with your back to them. You do your homework. You can feel them on your neck the entire time, and you get four problems wrong.'],
        else: ['You eat your dinner with your back to them. You can feel them on your neck the entire time, and you bite your tongue twice.'] },
      { choice: [
        { text: 'Drag your mattress over to the corner.', do: { bond: { eejee: 8 }, m: { stress: -4, heresy: -3 } },
          then: ['There’s a draft, and it smells of shoes. You lie down with your nose nearly on the baseboard.', 'player: I’m still right. But I do not like it when you’re over here.', 'They come up onto the blanket after a while. You don’t talk about it.'] },
        { text: 'Tell them they’re being childish.', do: { stats: { willpower: 6 }, m: { heresy: 3, stress: 4 } },
          then: ['player: You are a messenger of the goddesses! Have some dignity!', 'eejee: ..!', 'The bulb over your head pops, and you spend the rest of the night picking glass out of the rug.'] },
        { text: 'Put a cardboard box over them.', do: { m: { stress: 2, heresy: 2 }, bond: { eejee: -4 } },
          then: ['It works, for about a minute. Then the box starts to glow at the corners.', 'You take it off again. You’re very sorry about the box.'] },
      ] },
    ],
  },
  {
    id: 'khan.eejee.ignore3', trigger: 'turn', group: 'eejee', priority: 12, title: 'ALL NIGHT',
    when: { flag: 'eejeeIgnored', gte: 24 },
    beats: [
      'Eejee doesn’t go out anymore when you tell them no. They stay on.',
      { if: HOME, then: ['They’re on the ceiling over your bed, and they’re as bright as an operating room.'], else: ['They’re at the church window, and they’re as bright as an operating room.'] },
      'You’ve tried an arm over your eyes, and a pillow, and a scarf. It comes through your eyelids.',
      'player: What do you WANT?',
      'eejee: ..?',
      'They’re not angry. They only want to know why you won’t.',
      'It’s the fourth night. You put salt in your tea this morning, and it took you the whole cup to remember that you always do.',
      { choice: [
        { text: 'Tell them why.', do: { m: { stress: -6, heresy: 3 }, stats: { charisma: 5 } },
          then: ['You talk for an hour. You say that some of it felt wrong. You say you kept hearing people crying in other rooms, and you know that’s silly.', 'eejee: ...', 'They listen to all of it, very nicely. Then they ask you again.'] },
        { text: 'Say sorry, and mean it.', eejee: 'byerley', words: ['Kneel.', 'Louder.', 'Again.', 'Good.'], do: { m: { stress: -10 } },
          then: ['You get out of bed and put your forehead on the boards, and you say it until it’s true.', 'It goes dark. You’re asleep before you can get back up, and you wake up on the floor with the grain of the wood printed on your face.'] },
        { text: 'Stay awake with them, then.', do: { m: { energy: -14, stress: 4 }, stats: { willpower: 10 } },
          then: ['player: Fine! We shall see who gets tired!', 'You sit up and stare back at them. You get as far as Thursday.'] },
      ] },
    ],
  },
];

// ═════════════════════════ THEY WANT SOMETHING: outings, training, resting ═════════════════════════
const ASKS_OUT = [
  out('wallet', 'outing:town', 'FORTY THOUSAND YEN', { all: [JP, { flag: 'churchFound' }] }, [
    'There’s a wallet on the sidewalk outside the bank. It’s got forty thousand yen in it, a photo of a dachshund, and a commuter pass for a man who’s sixty-one.',
    'player: Eejee! We are rich!',
    'eejee: ..!',
    'They’re already off down the street, in the direction of the church. They want it in the box.',
    { choice: [
      { text: 'Put it in the church box.', eejee: 'godolphin', words: ['It’s ours.', 'They’re cold in there.', 'He’d only spend it.', 'Go on.'], do: { flags: { ee_wallet: 'church' }, m: { gGodolphin: 1 } },
        then: ['You push the notes through the slot one at a time. It’ll keep the stove going until spring. You throw the wallet in the river, but you keep the dachshund, because he’s got a nice face.', 'On your way home there’s a man outside the bank, bent double, looking under the parked bicycles. He asks if you’ve seen a wallet. You tell him you’ll pray for him.'] },
      { text: 'Take it to the police box.', do: { flags: { ee_wallet: 'police' }, stats: { charisma: 4 } },
        then: ['It takes an hour, and you have to spell Khan for them four times. While you’re still filling in the form, a man runs in with his tie over his shoulder. He bows to you so low that he hits his head on the desk.', 'You feel rather good about it. The light doesn’t come back until bedtime.'] },
      { text: 'Keep it.', do: { flags: { ee_wallet: 'kept' }, m: { money: 40000, heresy: 5 } },
        then: ['You buy yourself a coat with it. It’s a very warm coat.', 'You wear it for a week, and then you give it to one of the old women, and you tell her it was a present.'] },
    ] },
  ]),

  out('goodbye', 'outing:town', 'PLATFORM TWO', JP, [
    'You’re waiting for the train at Fuchū, and Eejee’s found somebody they like. It’s an old man in a good gray suit, with a cake box on his knees.',
    'eejee: ..!',
    'They want you to say goodbye to him.',
    'player: Hello, you mean!',
    'eejee: ...',
    'No. They don’t mean hello.',
    { choice: [
      { text: 'Say goodbye to him.', eejee: 'godolphin', words: ['Say it.', 'Be nice.', 'He’s so tired.', 'Goodbye.'], do: { stats: { charisma: 3 } },
        then: ['player: Goodbye, sir! You have been very good!', 'He looks up. He asks if you’re one of his students.', 'player: No! Goodbye!', 'He laughs and says goodbye to you, too, and he lifts the cake box a little. He gets on his train, and Eejee stays on the platform until you can’t see the back of it anymore. Then they’re ready to go shopping.'] },
      { text: 'Ask him what’s in the box.', do: { m: { stress: -3 } },
        then: ['It’s chestnut cake, for his granddaughter, and he’s taking it to Hachiōji. She’s seven today. He tells you about her until his train comes in.', 'Eejee won’t look at either of you.'] },
      { text: 'Leave the poor man alone.', then: ['You move down the platform. The light doesn’t come with you. It stays by his bench until he’s gone.'] },
    ] },
  ]),

  out('drunk', 'outing:town', 'THE LAST EXPRESS', JP, [
    'It’s the last express home, and there’s a man in a suit leaning over a girl in a school uniform. He’s got one hand on the strap over her head and the other on her hair. He’s telling her that she should smile.',
    'There are thirty people in this car, and they’re all reading.',
    { fx: 'eejee', side: 'left' },
    'eejee: ..!',
    'It’s so bright that you’re on your feet already.',
    { choice: [
      { text: 'Tell him what the First does to men like him.', eejee: 'darley', words: ['Up!', 'Louder!', 'Be brave.', 'Now, now, now.'], do: { stats: { charisma: 8, willpower: 4 } },
        then: ['player: SIR! There is a hell for you, and it is HOT! She will pull your fingers off one at a time and make you count them! She’ll make you SMILE!', 'You do four stops of it at the top of your voice, walking him backward down the car. Thirty people have put down their books. He gets off at Chōfu, and he doesn’t live in Chōfu.', 'The girl’s crying and laughing at once. You sit down next to her and give her a mandarin, and you see her all the way to her own front door.'] },
      { text: 'Sit down between them.', do: { stats: { willpower: 5 } },
        then: ['You shove in and spread your knees. You don’t say anything, and you look at his tie until he goes away.', 'The girl says thank you very quietly. Eejee wanted more than that, but she didn’t need any more than that.'] },
      { text: 'Pretend to read, too.', do: { m: { stress: 7, heresy: 2 } },
        then: ['You read an ad for hair tonic. You read it over and over.', 'She gets off at the next stop and runs. You don’t think it was her stop.'] },
    ] },
  ]),

  out('mandarins', 'outing:town', 'BY THE REGISTER', JP, [
    'You’re in the supermarket with a net of mandarins. They’re for the goddesses, and they’re a bit more than you’ve got.',
    'eejee: ..!',
    'The light isn’t on the register. It’s on the door.',
    'player: (whispering) But I haven’t paid!',
    'They know. It’s fruit, and all the fruit there is belongs to the Second Goddess. You’d only be bringing it to her.',
    { choice: [
      { text: 'Walk out with them.', eejee: 'godolphin', words: ['They’re ours.', 'Nobody pays for the sun.', 'Just walk.', 'Trust me.'], do: { stats: { willpower: 3 } },
        then: ['You walk out with your head up, and nothing happens. They’re the best mandarins you’ve ever had. The goddesses get two, and you get the rest.', 'You’re back there on Friday. The girl on the register isn’t much older than you, and she’s telling a friend that they took a net of fruit out of her pay.'] },
      { text: 'Put half of them back and pay.', do: { m: { money: -300 } },
        then: ['player: Four, please! The Second Goddess will have to share!', 'The girl on the register says she hopes she likes them.'] },
    ] },
  ]),

  out('hat', 'outing:quiet', 'A YELLOW HAT', JP, [
    'A boy’s hat has blown into the Tama. It’s one of those yellow ones they make the first-graders wear, and it’s going downstream quite fast. He’s running along the bank and howling.',
    'eejee: ..!',
    'The light’s out over the middle of the river.',
    { choice: [
      { text: 'Jump!', eejee: 'darley', words: ['Jump!', 'It’s only water.', 'Be brave.', 'Ha!'], do: { m: { energy: -10, stress: -5 }, stats: { willpower: 7 } },
        then: ['player: FOR THE FIRST GODDESS!', 'You take a run at it, and you go in off the bank with your knees up. It’s about as deep as a bathtub. You sit down very hard on a rock.', 'You get the hat. The boy puts it on, and it empties itself down his neck, and he howls even louder.', 'Eejee’s going around and around over the water. You think they’re laughing. So are you, but you can’t feel your legs.'] },
      { text: 'Hook it out with a branch.', do: { stats: { intelligence: 5 } },
        then: ['It takes you three tries and two hundred meters. You get it on the end of a stick and hand it to him with a bow.', 'He says thank you, big sister. The light sinks a bit, and goes out. You’d have looked very silly if you’d jumped.'] },
      { text: 'Tell him the river has it now.', do: { stats: { charisma: 2 }, m: { heresy: 1 } },
        then: ['player: It was a sacrifice! You should be honored!', 'He stops howling to look at you. Then he starts again, and his teacher comes, and you leave.'] },
    ] },
  ]),

  out('rain', 'outing:quiet', 'THE BUS SHELTER', { all: [JP, { month: { in: [5, 6, 7, 9, 10] } }] }, [
    'It starts to pour when you’re an hour’s walk from anywhere, but you’ve got your umbrella, because Eejee made you go back for it this morning.',
    'There’s a woman in the bus shelter with a cello on her back and no umbrella. She’s looking at the rain, then her watch, then the rain.',
    'eejee: ..!',
    'So that’s what it was for.',
    { choice: [
      { text: 'Give it to her.', eejee: 'godolphin', words: ['Give it to her.', 'You’ll dry.', 'This is love.', 'Go on.'], do: { m: { energy: -8, stress: -6 }, stats: { charisma: 3 } },
        then: ['player: Take it! The goddesses want your cello to be dry!', 'She tries to give you money, and you run away from her, right down the middle of the road.', 'You’re wet to the bone by the time you’re home, and you’ve been singing for an hour. You have a cold for a week. It was worth it.'] },
      { text: 'Walk her to where she’s going.', do: { m: { energy: -5 }, stats: { charisma: 4 } },
        then: ['It’s a wedding, and she’s the band. You hold the umbrella over the cello the entire way, and she gives you a slice of the cake in a napkin.', 'Eejee’s a bit put out. You were only supposed to give it to her.'] },
      { text: 'Keep your umbrella.', then: ['You go by without looking at her. You’re perfectly dry. You can hear the rain hitting it, and you wish that you couldn’t.'] },
    ] },
  ]),

  out('lap', 'train', 'ONE MORE', { all: [JP, HOME, { meter: 'energy', gte: 25 }] }, [
    'You’re done for the day. Your left knee’s hot, and you’ve got your hand on the gate.',
    'eejee: ..!',
    'The light’s back out on the track.',
    'player: I have done ten! Hisame-sama said ten!',
    'eejee: ...',
    { choice: [
      { text: 'Do one more.', eejee: 'byerley', words: ['One more.', 'It’s only pain.', 'Did we say stop?', 'Up, greenhorn.'], do: { stats: { stamina: 12, willpower: 6 }, m: { energy: -14 } },
        then: ['You do one more, and then one more after that, since they’re still out there. The last of it you do on one leg, more or less.', 'The knee’s the size of a grapefruit by dinner. You wrap it in a wet towel and put your foot up on your drum. Eejee stays on it all night, and it does feel better. You’re nearly sure it does.'] },
      { text: 'Go in.', do: { m: { energy: 4 }, stats: { intelligence: 3 } },
        then: ['trainer: Good. I was about to come out there and carry you.', 'She’s got a bag of ice under her arm. She’d brought it with her.'] },
    ] },
  ], { weight: 12 }),

  out('soup', 'rest', 'SOUP', { all: [JP, DORM, near('flora')] }, [
    'You’re in bed in the middle of the day, and there’s a knock.',
    'flora: Khan? It’s only me, hon! They said you weren’t at practice! I made soup!',
    'You sit up. You can smell it. It’s the one with the radish.',
    'eejee: ...',
    'The light’s on the door handle. They’d like it if you didn’t. You’re supposed to be sleeping, and she’ll only stay and ask you things.',
    { choice: [
      { text: 'Don’t make a sound.', eejee: 'byerley', words: ['Shh.', 'She’ll go.', 'You’re asleep.', 'Lie down.'], do: { m: { energy: 6 }, bond: { flora: -3 } },
        then: ['You hold your breath. She knocks again, softer, and says your name. After a bit you hear her put something down on the floor.', 'You don’t open the door until it’s dark. There’s a skin on the soup, and a note under the bowl with a smiling face on it. You drink it cold, standing up.'] },
      { text: '“Come in!”', do: { m: { energy: 10, stress: -6 }, bond: { flora: 6 } },
        then: ['She feels your forehead and opens the curtains and tells you all about her beans. You eat three bowls. You haven’t laughed like that in ages, and you fall asleep while she’s still talking.', 'It’s dark when you wake up, and Eejee’s not in it.'] },
    ] },
  ]),
];

// ═════════════════════════ THEY WANT SOMETHING: turn scenes ═════════════════════════
const ASKS_TURN = [
  turn('exam', 'HER LEFT PALM', 'Term exams', { all: [DORM, JP, { month: { in: [7, 12] } }] }, [
    'It’s the history exam. You’ve finished, and you’ve drawn the Third Goddess in the margin, with feathers.',
    'The girl in front of you keeps looking at her left hand. You lean over. There are dates on it, in blue pen, all the way down to the wrist.',
    'eejee: ..!',
    { choice: [
      { text: 'Stand up and say so.', eejee: 'byerley', words: ['Stand up.', 'She’s lying.', 'Discipline.', 'Everyone should know.'], do: { stats: { willpower: 4 }, add: { trouble: 5 } },
        then: ['player: SENSEI! This girl has written the Meiji Restoration on her hand!', 'She puts the hand under her desk. She’s gone white, and then she wets her thumb and tries to rub it off while the teacher’s walking over, and it only smears.', 'They take her paper away. She’s got to sit there with nothing in front of her until the bell.', 'You did right. She’ll be honest for the rest of her life now, and she’s got you to thank for it.'] },
      { text: 'Cough, so she knows you’ve seen.', do: { stats: { charisma: 4 } },
        then: ['She closes her fist. She doesn’t look at it again, and she leaves half of the page blank.', 'She waits for you outside. She says her mother’s been in the hospital, and she didn’t study, and please don’t tell.', 'player: I shall not! But the Third Goddess saw you! Study tonight!'] },
      { text: 'Go back to the feathers.', do: { stats: { intelligence: 3 } },
        then: ['You give the Third a bigger hat. The light stays on the back of the girl’s neck until the bell goes.', 'She gets an 84. You get a 61.'] },
    ] },
  ], { chance: 0.5, priority: 7 }),

  turn('letter', 'THE WRONG LOCKER', 'Dormitory B · the shoe lockers', { all: [R214, JP, after(2002, 5)] }, [
    'There’s an envelope in your shoe locker. It’s pink, and it’s got a sticker of a bear on it.',
    'player: At LAST!',
    'It isn’t for you. It’s for the girl one locker up. “I think about your ears all the time,” it says. “I’m sorry. I’m the one who always sits by the window.”',
    'eejee: ..!',
    'They want you to see that it gets there. They’re off down the corridor, to the canteen, where everyone is.',
    { choice: [
      { text: 'Deliver it. Out loud.', eejee: 'darley', words: ['Read it!', 'Love is brave.', 'Louder!', 'Stand on the table.'], do: { stats: { charisma: 6 }, add: { trouble: 4 }, flags: { ee_letter: 'loud' } },
        then: ['You get up on a table and read it to two hundred people. You do it with feeling. You do the bear.', 'The girl one locker up has both hands over her mouth. The one by the window gets up so fast that her chair goes over, and she runs.', 'player: She ran from LOVE!', 'You don’t see her at her window for the rest of the term. But the other one goes up there now, at lunch, and sits in her chair and looks at the door. So it did get there.'] },
      { text: 'Put it in the right locker.', do: { flags: { ee_letter: 'quiet' }, stats: { willpower: 3 } },
        then: ['You press the bear back down with your thumb and post it one up.', 'By Thursday there are two of them sitting by that window, not saying a word to each other, both bright red. You did that! You want to tell everyone, and you don’t.'] },
      { text: 'Write back.', do: { flags: { ee_letter: 'back' }, stats: { charisma: 3, intelligence: 2 } },
        then: ['You write her a very good answer, on behalf of the ears. You promise her a number of things.', 'That’s the last you hear of it, until you see the girl one locker up holding two letters and looking extremely confused.'] },
    ] },
  ]),

  turn('shoes', 'SECOND TO LAST', 'The changing rooms', { all: [DORM, JP, after(2002, 7)] }, [
    'There’s a girl crying by the lockers. She’s got one shoe off. She ran her maiden this afternoon and came in second to last, and she’s been in here since.',
    'player: What are you doing down there?',
    'She says she doesn’t think she’s good enough. She says it into her knees.',
    'eejee: ..!',
    'The light’s right on top of her head.',
    { choice: [
      { text: '“You aren’t.”', eejee: 'darley', words: ['Say it.', 'Make her angry.', 'It’s kind, really.', 'Look at her.'], do: { stats: { willpower: 5 }, add: { trouble: 5 } },
        then: [
          'player: You are not good enough! You’re slow, and you cry like a calf! I would be ashamed to be second to last! I would crawl into a hole!',
          'She stops crying. She looks up at you with her mouth open. Then she pulls her other shoe off and throws it at your head, and she goes out of the door in her bare feet, and you can hear her start to run.',
          'You’re very pleased. That’s how it’s done.',
          'You go past at midnight, and her shoes are still there. You put them side by side.',
        ] },
      { text: 'Sit down with her.', do: { bond: { eejee: -1 }, stats: { charisma: 5 }, m: { stress: -3 } },
        then: ['You sit on the tiles until your behind goes numb. You tell her you once came last by so far that they’d started to put the rail away.', 'She laughs, and then she has the hiccups. She asks if it gets better.', 'player: No! But you’ll get louder!'] },
      { text: 'Get her other shoe and go.', do: { stats: { willpower: 2 } },
        then: ['It’s under the bench. You put it down next to her. She says thanks, and you say it’s nothing, and it was nothing. The light stays behind when you leave.'] },
    ] },
  ]),

  // Whoever you're pushing, asleep over her books.
  {
    id: 'khan.eejee.c.asleep', trigger: 'turn', group: 'eejee', priority: 8, chance: 0.3, title: 'QUARTER TO SIX', sub: 'The library',
    when: { all: [DORM, JP, TARGET, after(2002, 6)] },
    beats: (ctx) => {
      const id = target(ctx.game) || 'rosebud';
      const her = `{cast:${id}}`;
      return [
        `${her} has fallen asleep in the library. She’s got her cheek on her race notes and a little travel clock by her ear, set for a quarter to six, so that she’ll have the track to herself before breakfast.`,
        'She looks about ten years old. She’s dribbled on her own handwriting.',
        'eejee: ..!',
        'The light’s on the clock.',
        { choice: [
          { text: 'Switch it off.', eejee: 'byerley', words: ['Click.', 'She’s weak.', 'Let her find out.', 'It’s so easy.'], do: [{ rivalry: { [id]: 6 }, add: { trouble: 2 } }, { fn: addStrain(6, id) }],
            then: ['It’s a tiny click. She doesn’t stir.', 'You’re out on the track at a quarter to six, right in the middle, doing her laps for her. She turns up at half past eight with ink on her face.', 'player: Good morning! I kept it warm for you!', 'You can see her work it out. She doesn’t say anything. She goes and stands at the start with her fists shut, and she runs her best time of the month.'] },
          { text: 'Read her notes.', do: { stats: { intelligence: 6 }, rivalry: { [id]: 2 } },
            then: ['She’s got a page on each girl she’s running against. Yours only says LOUD, and then, underneath, DON’T LISTEN.', 'You’re flattered. You put it back under her cheek.'] },
          { text: 'Put your coat over her.', do: [{ bond: { [id]: 2 } }, { fn: addStrain(-8, id) }],
            then: ['You do it before you’ve thought about it. The light goes out, and you stand there in the dark in your shirt.', 'She finds you the next day and holds your coat out at arm’s length. She asks what you did to it.'] },
        ] },
      ];
    },
  },

  turn('dinner', 'COLD CURRY', 'Room 214', { all: [LUFT, after(2002, 4)] }, [
    'Lüft hasn’t been to dinner. She’s at her desk with the lamp on, writing something she covers up when you come in, and there’s a rice cracker next to her with one bite out of it.',
    'player: Have you eaten?',
    'luft: Yeah.',
    'eejee: ..!',
    'She hasn’t. They’d know.',
    { choice: [
      { text: 'Bring her a plate, and stand there until it’s gone.', eejee: 'godolphin', words: ['Feed her.', 'She’s so thin.', 'Don’t move.', 'This is love.'], do: { bond: { luft: 4 }, rivalry: { luft: 2 }, stats: { willpower: 3 } },
        then: ['It’s curry, and it’s stopped being hot. You put it down on top of her writing and fold your arms.', 'luft: Dude.', 'player: Eat! Or I will chew it for you, like a bird!', 'luft: That’s the worst thing you’ve ever said to me.', 'She eats it. You watch each spoonful go in. She scrapes the plate, and then she asks if there’s any more, and you could dance.'] },
      { text: 'Leave half a mandarin on her desk.', do: { bond: { luft: 3 } },
        then: ['You don’t say anything about it. When you look over, she’s eating it and still writing, and there’s juice on the page.'] },
      { text: 'Let her write.', do: { stats: { charisma: 1 } },
        then: ['She writes until one in the morning. You can hear her stomach from across the room.'] },
    ] },
  ]),

  turn('hair', 'A PIECE THIS LONG', 'Late', after(2002, 9), [
    'You burn some hair for the goddesses now and then. It’s an old thing, and Emee does it for the new year. You only need a pinch.',
    'eejee: ..!',
    'The light goes past the pinch. It goes down your braid, and it stops about a hand’s length from the end.',
    { choice: [
      { text: 'Cut it there.', eejee: 'byerley', words: ['There.', 'Vanity.', 'It grows back.', 'Snip.'], do: { m: { heresy: -4, stress: 2 }, stats: { willpower: 5 } },
        then: ['You don’t look. It’s thicker than you thought, and it takes the scissors four bites.', 'It stinks like nothing on earth. You have to open the window in your nightshirt and flap it with a towel.',
          { if: LUFT, then: ['luft: What died?', 'player: My vanity!', 'luft: It smells like a dog.'] },
          'You keep reaching back for the end of it. It isn’t where it used to be.'] },
      { text: 'Burn the pinch.', do: { m: { heresy: -1 } },
        then: ['It curls up and goes out in a second. That’s all it’s ever been. Emee’s never given more than that in her life, and she’s the holiest person you know.'] },
      { text: 'Put the scissors away.', then: ['You like your hair. You brush it a hundred times and braid it again, and you look at the wall while you do it, because the light’s in the mirror.'] },
    ] },
  ]),

  turn('phone', 'LET IT RING', 'Sunday', { all: [JP, after(2004, 10), { met: 'emee' }] }, [
    'It’s Sunday, and your phone’s ringing. It’s Emee. She goes to the wool shop in Mörön for it, and she has to wait her turn.',
    'You’re on your knees in the middle of a prayer.',
    'eejee: ...',
    'They’d like you to finish.',
    { choice: [
      { text: 'Finish the prayer.', eejee: 'byerley', words: ['We’re talking.', 'Stay down.', 'She’ll ring again.', 'Eyes shut.'], do: { bond: { emee: -4 }, m: { heresy: -2, stress: 4 } },
        then: ['You shut your eyes and go on, louder, over the top of it. It rings eleven times. It stops.', 'You get to the end. You say all of the names, and you don’t skip any.', 'When you look, there’s a message. She’s never used one before. It’s mostly somebody weighing wool, and then she says your name, as if she’s asking whether this is the right place.'] },
      { text: 'Pick up.', do: { bond: { emee: 5 }, m: { stress: -8 } },
        then: ['player: EMEE!', 'emee: Eat.', 'player: I AM eating!', 'emee: The brown goat had two.', 'You shout about the goat for so long that her money runs out. By the time you hang up, the light’s gone as far away from you as it can get.'] },
    ] },
  ], { chance: 0.35 }),

  turn('platform', 'THE WRONG STATION', 'The Keiō line · 22:40', { all: [JP, after(2004, 14)] }, [
    'You’re on your way home, half asleep, and Eejee wants you to get off.',
    'player: This is not our stop.',
    'eejee: ..!',
    'The doors are open. It’s one of those little stations between two others. There’s a bench, a vending machine, and a bicycle with no wheels.',
    { choice: [
      { text: 'Get off.', eejee: 'byerley', words: ['Here.', 'Now.', 'Don’t ask.', 'Obey.'], do: { m: { energy: -14, stress: 3 }, stats: { willpower: 8 } },
        then: ['The train goes. You sit on the bench with your hands on your knees and wait to be told what it’s for.', 'You wait for an hour. The last train comes in, and you look at Eejee, and they don’t move, so you let it go. A man comes out of the office, and he turns the lights off and pulls the gate across.', 'eejee: ...', 'That was all. You can go home now.', 'It’s nineteen kilometers. You sing for most of it. You’re certain that there was a reason.'] },
      { text: 'Stay in your seat.', do: { m: { energy: 3 } },
        then: ['The doors shut. The light’s out there on the platform, by the bench, and it slides away with the rest of the station.', { if: HOME, then: ['They’re already in your room when you get home. They’re on your pillow.'], else: ['They’re home before you are. They’re on the step, with the shoes.'] }] },
    ] },
  ], { chance: 0.35 }),

  // The kind one: well done.
  {
    id: 'khan.eejee.c.welldone', trigger: 'turn', group: 'eejee', priority: 7, chance: 0.18, title: 'TWO WORDS',
    when: { all: [JP, { notFlag: 'expelled' }, TARGET, { flag: 'oath' }, after(2003, 8), { fn: (ctx) => (ctx.game.state.kh?.push?.[ctx.game.state.flags.oath]?.strain ?? 0) >= 40 }] },
    beats: (ctx) => {
      const id = ctx.game.state.flags.oath || 'luft';
      const her = `{cast:${id}}`;
      return [
        `${her} is on her own on the far side of the track, bent over with her hands on her knees. She’s been at it since before it was light. There’s a string of spit hanging off her lip, and she hasn’t noticed.`,
        'You’ve got your lungs full. You’ve got a really vile one ready for her.',
        'eejee: ...',
        'They don’t want that today. They want you to tell her that she ran well.',
        'player: What?! She’ll go soft!',
        'eejee: ..!',
        { choice: [
          { text: '“You ran well.”', eejee: 'godolphin', words: ['She did.', 'Say it.', 'Two words.', 'Gently.'], do: [{ rivalry: { [id]: -5 }, bond: { [id]: 6 } }, { fn: addStrain(-16, id) }],
            then: ['You walk over there and say it. It comes out hoarse.', 'She looks up at you with her entire face braced for the rest of it. You can see her waiting. There isn’t any rest of it, so you nod at her and go.', 'When you look back from the gate, she’s sat down on the grass. She’s still watching you.'] },
          { text: 'Give her the vile one.', do: [{ rivalry: { [id]: 6 }, add: { trouble: 3 } }, { fn: addStrain(8, id) }],
            then: ['player: LOOK AT THE STATE OF YOU! I HAVE SEEN GOATS DIE WITH MORE GRACE!', 'She wipes her mouth, and she goes again. Good. That’s the only thing that works on her. The light’s gone, and you don’t know what they were thinking.'] },
          { text: 'Go home and say nothing.', do: { m: { stress: 2 } },
            then: ['You let the air out again. She never knew you were there. You think about it in the bath, what her face would’ve done.'] },
        ] },
      ];
    },
  },
];

export default {
  events: [FIRST, ...DAYS, ...EVENINGS, ...COUNTS, ...ASKS_OUT, ...ASKS_TURN],

  // Idle lines, when every scene has been seen.
  chatter: {
    eejee: [
      'You tell Eejee about your entire week, in order, and they don’t interrupt you a single time.',
      { when: HOME, text: 'You lie on your back, and Eejee goes around and around on the ceiling. You fall asleep trying to keep count.' },
      'You sing to Eejee for an hour. They get brighter on the low notes. They don’t care for the high ones.',
      'You walk for miles with Eejee on your shoulder and don’t pass a single thing you’d call interesting. It’s lovely.',
      'You split a mandarin with Eejee. Their half’s still on the plate in the evening, so you eat that too.',
      'You ask Eejee if you’re doing well, and they get so bright that you have to look at the floor.',
      'You do your stretches, and Eejee does them with you. You tell them their form’s appalling.',
      'You and Eejee sit in the sun. You’ve got two shadows today, and you wave at them both.',
      'You read Eejee the newspaper. They only want to hear the page with the deaths on it.',
      'Eejee wants to be told the one about the wolf and the thirteen goats again. You do all of the goats.',
      'You talk to Eejee until you’re hoarse. A woman walking by asks if you’re on the phone, and you say yes, to be polite.',
      'You nap with Eejee over you. When you open your eyes, they’re closer than they were.',
      'You try to teach Eejee a clapping game. You have to do both sides.',
      'You show Eejee all of your scars and tell them where you got each one. They look at them for a long time.',
      { when: { all: [JP, DORM] }, text: 'You take Eejee around the shoe lockers and read them all the names. They go back to some of them.' },
      { when: { all: [JP, DORM] }, text: 'You and Eejee watch the evening practice from the top of the grandstand. The light keeps going to the same girl.' },
      { when: { all: [JP, { month: { in: [3, 4] } }] }, text: 'You sit under the cherry trees with Eejee. The petals come down through them, and they go yellow and then pink again.' },
      { when: { all: [JP, { month: { in: [10, 11] } }] }, text: 'You kick leaves with Eejee all the way up the avenue. An old couple stops to watch you argue about whose turn it is.' },
      { when: { flag: 'trouble', gte: 30 }, text: 'Three people cross the road when they see you. Eejee stays right where they are. You tell them they’re the best friend you’ve ever had.' },
      { when: { flag: 'pushes', gte: 10 }, text: 'You tell Eejee what you said to her today. They want to know what she did with her hands.' },
      { when: { meter: 'heresy', gte: 60 }, text: 'Eejee’s so faint today that you keep asking if they’re there. They’re there. They’re just not saying much.' },
      { when: { meter: 'heresy', lt: 20 }, text: 'Eejee’s as bright as a kitchen window tonight, and you feel like there’s nothing you couldn’t do.' },
      { when: STEPPE, text: 'You sit on the hill with Eejee and watch the weather come. You can see it a full hour before it gets to you.' },
      { when: STEPPE, text: 'You milk the goats by Eejee’s light. The goats would rather you’d brought the lamp.' },
    ],
  },
  // A present for somebody with no hands.
  giftLines: {
    eejee: {
      love: ['You put it down where {who} is, and it goes gold right to the edges. They won’t leave it. You have to go to bed without them.'],
      like: ['{who} gets down very close to it and stays there. You think that’s a thank you.', '{who} goes around it twice, and then around you twice. They’re pleased.'],
      neutral: ['You hold it out to {who}. Nothing takes it. You put it on the shelf and tell them it’s theirs.', '{who} would like to know what it does. You show them. They’d like to see it again.'],
      dislike: ['{who} goes to the other side of the room and waits there until you’ve put it away.'],
      repeat: ['{who} has got one of those already. They look at the two of them side by side, and then they look at you.'],
    },
  },
};
