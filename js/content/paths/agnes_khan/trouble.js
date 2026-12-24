// Agnes Khan's career, section I (docs/khan/BRIEF.md §6): the bill for the bullying.
//
// `flags.trouble` (0–100, never shown) goes up with every push and drops by one a turn. A gentle career
// peaks around 20–30 and a cruel one goes past 75, so the later scenes can also open on `cruelties` with a
// lower number. At most one of these a turn (group 'trouble'), and most of them wait on a chance.
//
//   list        the names on the toilet door (Early 2003, before the oath)
//   whispers    15 · door 18 · table 20 · pairs 20 · please · complaint 25 · afraid 20 · bath 30
//   copy        28, then the suitcase (queued) · drum 35 · office 45 · petition 50 · hitback 60 · office2 75
//   flowers     your rival's in the hospital, and nobody will take yours in
//   reporter    a magazine · seat: it's gone quiet, and somebody sits down
//   expelled    out of the Program (trigger 'expelled'): the bus and the church, then the first night, and
//               Hisame-sama comes to look at the roof
//
// Flags set here: tr_complaint ('sorry' | 'proud') · tr_copy ('blessed' | 'stopped') · tr_hit ('took' |
// 'fought') · tr_warned (the Director's first) · tr_suspended · kHome 'church' (expelled).
import { after, before, between, oathOf, target } from './mech.js';

const PROG = { all: [{ phase: 'program' }, { notFlag: 'expelled' }] };
const FROM = (t, c) => ({ any: [{ flag: 'trouble', gte: t }, ...(c ? [{ all: [{ flag: 'cruelties', gte: c }, { flag: 'trouble', gte: Math.round(t * 0.6) }] }] : [])] });
const oath = (id) => ({ flag: 'oath', eq: id });
const JAPAN = { not: { flag: 'kHome', eq: 'steppe' } };
// Lüft's in 214 with you: you haven't moved out, she hasn't, and she isn't in the infirmary (the attack) or the hospital.
const WITH_LUFT = { all: [{ notFlag: 'dormD' }, { here: 'luft' }, { notFlag: 'luftShutOut' },
  { not: { all: [{ flag: 'luftHurt' }, between([2003, 16], [2003, 22])] } }, { not: { all: [oath('luft'), { flag: 'oathOut' }] } }] };
const ROOM = { all: [PROG, WITH_LUFT] };
const PUSHING = { fn: (ctx) => !!target(ctx.game) };
// Whoever she's on at the moment, by name.
const herName = (ctx) => ctx.game.name(target(ctx.game) || oathOf(ctx.game) || 'rosebud');

const BILL = [
  {
    id: 'khan.tr.whispers', trigger: 'turn', group: 'trouble', priority: 26, chance: 0.6,
    when: { all: [PROG, { any: [FROM(15), { flag: 'pushes', gte: 5 }] }] },
    title: 'THE TEA URN', sub: 'The cafeteria',
    beats: [
      'There are four girls by the tea urn with their heads together. You hear “Khan,” and you hear “eyes,” and then one of them sees you, and all four start talking about a test.',
      'You get your cup. They move over to let you in, a good meter and a half.',
      'You know what this is. The Second Goddess’s book has an entire chapter on it. The righteous walk into the hall, and the hall falls silent.',
      'player: Good morning! What are we saying about me?!',
      '“Nothing,” says the one with the braids. Her ears are flat against her head.',
      'The tea runs over the top of your cup and onto your hand. You leave it there.',
      { choice: [
        { text: '“Say it louder. I like to be hated.”', eejee: 'darley', words: ['Tell them!', 'Stand up straight.', 'Let them look.'], do: { stats: { willpower: 4 }, m: { heresy: -2 }, add: { trouble: 1 } },
          then: ['They look at each other. The one with the braids puts her cup down without drinking any of it, and she goes, and the other three go after her.', 'It’s a very good urn. You have it to yourself.'] },
        { text: 'Tell them what you’re doing for her.', check: { stat: 'charisma', dc: 330 },
          pass: ['You tell them about the times. You have them written on your arm. She’s four tenths quicker over the last three furlongs than she was in the winter.', '“Four tenths?” says the smallest one.', 'She’s thinking about it. You can see her thinking about it. The one with the braids takes her by the sleeve.', { do: { stats: { charisma: 5 }, add: { trouble: -3 } } }],
          fail: ['You tell them about the times. You’ve got them written on your arm, and you pull your sleeve up to show them.', '“You wrote her on yourself,” says the one with the braids.', { do: { stats: { charisma: 2 }, add: { trouble: 1 } } }] },
        { text: 'Drink your tea.', do: { m: { stress: 3 } },
          then: ['You drink it standing there. It’s too hot, and it takes the skin off the roof of your mouth. They wait for you to finish before they come back for theirs.'] },
      ] },
    ],
  },
  {
    // Before there's an oath: they've kept count.
    id: 'khan.tr.list', trigger: 'turn', group: 'trouble', priority: 27, chance: 0.7,
    when: { all: [PROG, between([2003, 0], [2003, 6]), { flag: 'pushes', gte: 3 }] },
    title: 'THE THIRD STALL', sub: 'The second-floor toilets',
    beats: [
      'There’s a list on the back of the door in the third stall. It’s in blue pen, and it’s been there for a while, because different people have done bits of it.',
      '~ LADY PASTEL ✓',
      '~ TROT STAR ✗',
      { if: { flag: 'rosebudEnd' }, then: [{ if: { flag: 'rosebudEnd', eq: 'won' }, then: ['~ ROSEBUD ✓'], else: ['~ ROSEBUD ✗'] }] },
      { if: { flag: 'sunriseEnd' }, then: [{ if: { flag: 'sunriseEnd', eq: 'won' }, then: ['~ SUNRISE PEGASUS ✓'], else: ['~ SUNRISE PEGASUS ✗'] }] },
      'Under that there’s a line with a question mark on it, and nothing else.',
      'You read it sitting down, and you’re so touched. They’ve kept count!',
      'Someone’s put money on it, too. You can see the odds, very small, next to the hinge.',
      { prompt: 'There’s a pen on a string.', choice: [
        { text: 'Write “PRAY FOR HER” on the empty line.', do: { m: { heresy: -2, stress: -2 }, add: { trouble: 2 } },
          then: ['You write it neatly. When you come back after lunch there’s a line through it, and underneath it says, “we do.”'] },
        { text: 'Wash it off.', do: { m: { stress: 3, heresy: 1 }, add: { trouble: -2 } },
          then: ['You do it with toilet paper and spit. The blue comes off onto your fingers. The crosses are the hardest to get off, because whoever did them pressed.', 'It’s back on Monday, on the front of the door this time.'] },
        { text: 'Correct the odds.', do: { stats: { intelligence: 3 }, m: { heresy: -1 } },
          then: ['They have you at evens to break the next one. You cross it out and you write in ten to one.', 'You sit there until your legs go numb. You’re trying to remember if Trot Star had been smiling, that last morning.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.door', trigger: 'turn', group: 'trouble', priority: 24, chance: 0.5,
    when: { all: [PROG, FROM(18, 1)] },
    title: 'ONE WORD', sub: 'Your door',
    beats: [
      { if: { flag: 'life_labels' }, then: ['There’s a strip of blue tape on your door that says AGNES KHAN. This morning there’s a word next to it. It’s been scratched into the paint with a key.'],
        else: ['There’s a word on your door this morning. It’s been scratched into the paint with a key, right at the height of your eyes.'] },
      'It’s a short word. She’s spelled it wrong.',
      { if: ROOM, then: [
        'Lüft’s already out in the corridor in her socks, looking at it. She’s got a wet cloth in her hand, and there’s blue on it, so there must have been some in pen too.',
        'luft: It doesn’t come off.',
        'player: She has forgotten a letter!',
        'luft: Yeah. That’s the problem with it.',
      ], else: ['A girl comes out of the room across from you, sees you reading it, and goes back in.'] },
      { choice: [
        { text: 'Scratch the missing letter in.', do: { stats: { willpower: 3 }, m: { heresy: -1 } },
          then: ['You use your room key. It takes a lot longer than you’d think to get through paint. She must have stood here for ten minutes, and you slept right through it.'] },
        { text: 'Paint over it.', do: { m: { money: -900, stress: 2 }, add: { trouble: -2 } },
          then: ['The only white that they have at the shop is the wrong white. Now there’s a clean square on your door, and it draws the eye.'] },
        { text: 'Find out who it was, and thank her.', do: { m: { standing: -1, heresy: -2 }, add: { trouble: 3 } },
          then: ['You go down both corridors and look at everybody’s keys. It’s a second-year with a bad back. She’s got paint under the ring.', 'player: You have a gift for hatred! Use it! RUN with it!', 'She’s crying before you’ve gotten to the end of the sentence. She tells you that she only came to Tracen because of Trot Star.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.table', trigger: 'turn', group: 'trouble', priority: 25, chance: 0.5,
    when: { all: [PROG, FROM(20, 1), { seen: 'khan.tr.whispers' }] },
    title: 'EIGHT SEATS', sub: 'The cafeteria',
    beats: [
      'It’s curry today. You carry your tray over to the long table by the window, and you sit down, and you say grace.',
      'When you open your eyes there’s only you at it.',
      'There were seven of them. They’ve gone so quickly that one of them has left her spoon. It’s still going around in a little circle on the tabletop.',
      'You can see them over by the kitchen, with their trays, looking for somewhere. There isn’t anywhere. Three of them eat standing up.',
      { choice: [
        { text: 'Take the spoon back to her.', do: { m: { stress: 4 }, add: { trouble: -1 } },
          then: ['player: You have dropped your spoon!', 'She holds her hand out flat, the way you’d feed a goat, so that you won’t touch her fingers. You put it down on her palm.', '“Thank you,” she says. Her curry’s gone cold. It’s got a skin on it.'] },
        { text: 'Spread out.', do: { m: { stress: -2, heresy: -1 } },
          then: ['You put your bag on one chair, your coat on another, and your feet on a third. You eat all of your curry, and then you eat what they left. It’s your best lunch since Sunday.'] },
        { text: 'Preach. They’re already standing.', do: { stats: { charisma: 5 }, add: { trouble: 2, heard: 1 }, m: { heresy: -2 } },
          then: ['You get up on the table. You give them the feast in the seventh hell, where there’s meat piled up to the roof and nobody will pass it to you.', 'A cook comes out and asks you to please get down. She asks you by your name. Everybody in the building knows it now.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.pairs', trigger: 'turn', group: 'trouble', priority: 22, chance: 0.35,
    when: { all: [PROG, FROM(20, 1)] },
    title: 'FIND A PARTNER', sub: 'The gym',
    beats: [
      'It’s raining, so it’s the gym, and it’s stretching in pairs.',
      'You stand on the blue line and wait. They all find each other, two by two, and sit down, and then there are nineteen girls on the floor and you.',
      'It’s an odd number. You tell yourself that it’s an odd number.',
      'There’s a group of three over by the bars. One of them could come over. They’ve all started stretching very hard.',
      'trainer: Khan. Here.',
      'Hisame-sama puts her clipboard down on the floor. She sits down in front of you in her good trousers, and she puts the soles of her shoes against the soles of yours, and she holds out both her hands.',
      'You take hold of them. She pulls. Your hamstrings scream.',
      'trainer: How many is it now?',
      'player: How many what, Hisame-sama?',
      'trainer: People who’ll do this with you.',
      { choice: [
        { text: '“One!”', do: { bond: { trainer: 4 }, m: { stress: -2 } }, then: ['She doesn’t laugh. She pulls you a bit further down, and she holds you there for the full thirty seconds, and then she makes you do the other leg.'] },
        { text: '“I have three goddesses and Eejee, Hisame-sama.”', eejee: 'godolphin', words: ['Tell her about us.', 'We’ll hold your feet.', 'You have us.'], do: { m: { heresy: -2 }, bond: { trainer: -1, eejee: 2 } }, then: ['trainer: Can they reach your feet?', 'You think about it for longer than you’d like. She’s let go of your hands.'] },
        { text: 'Look at the floor.', do: { m: { stress: 4 }, bond: { trainer: 2 } }, then: ['There’s a lot of old tape on it, red and yellow, for games that they don’t play in here anymore. She counts to thirty for you out loud.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.complaint', trigger: 'turn', group: 'trouble', priority: 34,
    when: { all: [PROG, FROM(25, 2)] },
    title: 'IN WRITING', sub: 'Hisame-sama’s office',
    beats: [
      'Hisame-sama has a sheet of paper on her desk, face down. She tells you to sit.',
      'You don’t usually sit in here. The chair’s low, and it’s got a cushion with a cat on it.',
      'trainer: There’s been a complaint. I have to read it out to you. You’re going to be quiet while I do it.',
      'She puts her glasses on. She reads the way that she reads out times.',
      'trainer: “She waits outside the bathroom. She knows when I’m going to be there. She said that my mother would be better off if I’d been a boy.”',
      'trainer: “I’ve started going at three in the morning. She was there at three in the morning.”',
      'trainer: “She smiles when she does it. I think she thinks that we’re friends.”',
      'trainer: “I don’t want her to be punished. I just want to know when it stops.”',
      'She turns it back over. There’s a name at the bottom, and she puts her hand on it before you can read it. It isn’t the name you’d thought. You hadn’t even been trying with that one.',
      'You’re listening to how good it is! You could never have gotten her to write four paragraphs before. She couldn’t look at you.',
      'trainer: Did you say those things?',
      { prompt: 'Hisame-sama takes her glasses off.', choice: [
        { text: '“Indeed so. And she is faster.”', do: { flags: { tr_complaint: 'proud' }, m: { heresy: -4, standing: -4 }, bond: { trainer: -5 }, add: { trouble: 3 } },
          then: [
            'trainer: She’s four kilos lighter. I weighed her this morning.',
            'player: Thin is fast, Hisame-sama.',
            'She looks at you, and then she looks at your wrists.',
            'trainer: I’m putting this in your file. The next one goes upstairs.',
          ] },
        { text: '“I am sorry, Hisame-sama.”', do: { flags: { tr_complaint: 'sorry' }, m: { stress: 6, heresy: 4 }, bond: { trainer: 4 }, add: { trouble: -8 } },
          then: [
            'trainer: Are you?',
            'You open your mouth. You’ve never lied to her before, and it turns out that you can’t do that either.',
            'player: I am sorry that it hurts.',
            'trainer: It isn’t rain, Khan. It’s you.',
            'She makes you write the girl a note. You do it five times until there’s nothing in it that Hisame-sama has to cross out. It’s one line long.',
          ] },
        { text: 'Ask if you can keep it.', eejee: 'darley', words: ['Ask her for it.', 'It’s a love letter!', 'It’s yours.'], do: { flags: { tr_complaint: 'proud' }, m: { heresy: -2, standing: -5 }, bond: { trainer: -7 }, add: { trouble: 4 } },
          then: [
            'trainer: …What?',
            'player: The letter. It’s very well written.',
            'Hisame-sama opens her drawer, and she puts the letter in it, and she locks the drawer. You’ve never seen her lock anything.',
            'trainer: Go and run, Khan. I don’t care where.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.tr.afraid', trigger: 'turn', group: 'trouble', priority: 23, chance: 0.45,
    when: { all: [PROG, after(2003, 2), FROM(20, 2)] },
    title: 'LAUNDRY', sub: 'The stairs · Dormitory B',
    beats: [
      'There’s a first-year on the stairs with a basket of laundry. She’s coming down, and you’re going up.',
      'She’s about thirteen. She has a gap in her teeth. You’ve never spoken to her in your life.',
      'She sees you, and she stops, and she takes hold of the rail.',
      'player: Good evening!',
      'She doesn’t say anything. Then you hear it, dripping, quite slowly, from one step down to the next one.',
      'She’s looking straight at you. Her chin’s going. She’s put the basket in front of herself.',
      '“I didn’t do anything,” she says.',
      { prompt: 'You’re in her way.', choice: [
        { text: 'Sit down on the stairs, below her, and shut your eyes.', do: { m: { heresy: 3, stress: 6 }, add: { trouble: -6 } },
          then: ['You sit with your back against the wall and your hands over your face, and you count to a hundred out loud.', 'At about thirty you hear her go by, on tiptoe. At sixty there’s a door.', 'When you open your eyes there’s a sock. You go and get a mop, and you do the stairs, and you leave the sock on the rail where she’ll see it.'] },
        { text: 'Bless her.', do: { m: { heresy: -2, standing: -2 }, add: { trouble: 4 } },
          then: ['You put your hand out toward her forehead, and she screams.', 'It’s a very big scream for someone her size. Doors open on two floors. By the time that anybody gets there she’s on her knees with the laundry all over the steps, and you’ve still got your hand out.'] },
        { text: '“What have they told you about me?”', do: { m: { stress: 5 }, stats: { intelligence: 2 } },
          then: ['She tells you all of it, very fast, like a test.', '“You know what people’s moms are called, even if they haven’t said it. You don’t sleep. You choose one every year, and in the end she can’t walk.”', 'It’s mostly right.', '“Is it me?” she says.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.please', trigger: 'turn', group: 'trouble', priority: 28, chance: 0.5,
    when: { all: [PROG, between([2003, 8], [2003, 15]), { any: [{ flag: 'oathG1', gte: 1 }, { flag: 'rosebudEnd', eq: 'won' }, { flag: 'sunriseEnd', eq: 'won' }] }, { flag: 'pushes', gte: 6 }] },
    title: 'A REQUEST', sub: 'Behind the bicycle shed',
    beats: [
      'There’s a girl waiting for you by the bicycle shed. You know her a bit. She’s in your year. She’s run fourteen times, and her best is a sixth.',
      'She’s put lipstick on. You don’t know why that’s the thing you notice.',
      '“I want you to pick me,” she says.',
      'player: What?',
      '“For your thing. What you did to them. I’ve got until September, and then they’re sending me home. My dad’s sold his van.”',
      'She’s holding out a piece of paper. She’s written it all down for you, to save time. It has numbers. Number one is her brother. Number two is her skin.',
      'You look at her. You really do look. You look at her legs, and her shoulders, and the way that she’s standing on the outsides of her feet.',
      'There isn’t anything there. The goddesses haven’t put anything in her.',
      { prompt: 'She’s waiting, with her eyes shut, for you to start.', choice: [
        { text: '“No. It wouldn’t work.”', do: { m: { stress: 6 }, stats: { willpower: 3 } },
          then: ['“Why not?”', 'player: Because you’re slow.', 'You weren’t doing it. You were only telling her. But she opens her eyes, and her face has gone red, and she says, “Is that it? Is that you starting?”', 'You tell her no. She waits for you every day until September.'] },
        { text: 'Read number one out loud.', eejee: 'byerley', words: ['She asked.', 'Read it.', 'Don’t waste it.', 'It’s all there.'], do: { m: { heresy: -4, stress: 4 }, add: { trouble: 8, cruelties: 1 } },
          then: ['You read it out in your big voice. You add some of your own.', 'She stands there with her arms by her sides, and she takes it. When you’ve gotten to the end of number one she’s shaking all over, and she says thank you, and she runs back to the track.', 'She’s eleventh on Sunday. She comes and finds you afterward. She’s brought another list.'] },
        { text: 'Give her your lunch and tell her about goats.', do: { m: { heresy: 3, stress: -2, energy: -4 }, add: { trouble: -4 } },
          then: ['You sit down on the wall with her. You tell her that you failed long division until you were eleven, and that you were going to be a goat person, and you’d have been a very good one.', 'player: What do you like?', 'She thinks about it with her mouth full. It takes her so long that you think she hasn’t heard you.', '“I like buses,” she says.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.bath', trigger: 'turn', group: 'trouble', priority: 22, chance: 0.4,
    when: { all: [PROG, FROM(30, 3)] },
    title: 'HOT WATER', sub: 'The dormitory baths',
    beats: [
      'You slide the door open, and there’s steam, and laughing, about ten of them in the big bath up to their necks.',
      'You wash first, on the little stool, the way that you’re supposed to. You scrub your heels. You’re singing.',
      'When you’ve rinsed the soap out of your eyes there’s only the water in there, still slopping up and down.',
      'You get in. It’s wonderful. It’s so hot that your knee stops hurting for the first time in days.',
      'There’s a girl who hasn’t gone. She’s right at the far end, up to her chin. She has hold of the edge behind her, and she’s holding on so tightly that her arms are shaking.',
      { choice: [
        { text: '“You didn’t go!”', do: { m: { stress: 2 } },
          then: ['“I can’t,” she says. “My towel’s on your side.”', 'You shut your eyes, and you hold it out behind you, and you feel it go. You hear her slip on the tiles, and get up again.', 'You stay in until your fingers have gone white and wrinkled. You sing the long one. It sounds very good in here with nobody in it.'] },
        { text: 'Move up to the other end from her and float.', do: { m: { stress: -6, energy: 6 } },
          then: ['You float on your back with your ears under. You can only hear your own heart.', 'When you sit up she’s gone, and so are your slippers.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.drum', trigger: 'turn', group: 'trouble', priority: 30, chance: 0.6,
    when: { all: [PROG, FROM(35, 3)] },
    title: 'THE NAIL', sub: 'Five in the morning',
    beats: [
      'You reach up for the drum, and there’s only the nail.',
      'You’ve hung it there every night since you were fourteen. You put your hand flat on the wall and feel around, as if it has to be there somewhere.',
      { if: ROOM, then: ['luft: What?', 'player: Where is it?', 'Lüft gets up, and she looks under both of the beds.'] },
      'You find it at ten past six. It’s in the pond by the front gate, face down, with a carp looking at it.',
      'Emee made it. She stretched that skin herself, and she sat on the hoop to bend it, and she sewed you up a bag to bring it in on the plane. The skin’s gone soft and gray. It hangs down in the middle.',
      { do: { m: { stress: 10 } } },
      'You wade out and get it. It’s January, or it feels like January. There are faces in the second-floor windows, a lot of them, in a row.',
      { prompt: 'The water’s up to your thighs.', choice: [
        { text: 'Hold it up and play it.', eejee: 'byerley', words: ['Show them.', 'It’s five o’clock somewhere.', 'Hit it.'], do: { m: { heresy: -5, standing: 1 }, stats: { willpower: 6 }, bond: { eejee: 3 } },
          then: ['You hit it. It doesn’t boom, it slaps, and water comes out of it and runs down your arm. You do the entire dawn prayer standing in the pond.', 'None of them laugh. One of the faces goes away from the window after the first verse, and then another one.', 'Your feet have cut themselves on something. You don’t find out until you’re back on the path.'] },
        { text: '“Which one of you did it?”', do: { m: { standing: -2 }, add: { trouble: 3 }, stats: { charisma: 2 } },
          then: ['They look down at you. You look up at them. You’re dripping.', '“All of us,” someone says.', 'Then they shut the windows, one after another, all the way along.'] },
        { text: 'Carry it inside and get it dry.', do: { m: { stress: -2 }, bond: { luft: 2 } },
          then: [{ if: ROOM, then: ['Lüft has the hair dryer out. She hates the hair dryer. She’s got her earplugs in, and she’s holding it out at the end of her arm, and she does it for two hours, very low, an inch at a time.', 'luft: It’s shrinking back. I think. Is it meant to do that?', 'It’s never been in tune since. It’s a bit flat.'],
            else: ['You sit with it by the radiator in the laundry, and you turn it a little at a time. By lunch it’s tight again. It has a crease across it now.'] }] },
      ] },
    ],
  },
  {
    // One who copies her.
    id: 'khan.tr.copy', trigger: 'turn', group: 'trouble', priority: 29, chance: 0.6,
    when: { all: [PROG, after(2003, 5), before(2004, 20), FROM(28, 2)] },
    title: 'A HUNDRED-YEN ROSARY', sub: 'The cafeteria steps',
    beats: [
      'There’s a first-year sitting on the steps with a rosary on. It’s plastic, from the hundred-yen shop, and she’s got it twice around her left wrist, the same as you.',
      'She gets up when she sees you. She bows so low that her bag falls off.',
      '“Khan-senpai! I did it!”',
      'player: Did what?',
      '“I did it to my roommate. She’s so much faster than me, and she never tries, so I thought, that’s what you’d look for. So I started in April.”',
      'She’s so happy. She’s got jam on her collar.',
      '“I read her diary out at lunch, like you’d do. And I put her shoes in the toilet. And I told everybody about her dad.”',
      'player: What about her dad?',
      '“He’s dead,” she says. “It really works! She’s stopped eating and everything.”',
      'eejee: ...',
      '“So is she going to win now?”',
      { prompt: 'She’s looking up at you like you’re the statue.', choice: [
        { text: '“How fast is she?”', eejee: 'darley', words: ['Your first one!', 'A little lamb of your own.', 'Bless her.', 'Isn’t she sweet?'], do: { flags: { tr_copy: 'blessed' }, m: { heresy: -4, stress: 3 }, add: { heard: 1, trouble: 5 } },
          then: [
            'She doesn’t know. She’d never thought of timing her.',
            'You tell her that you always have to time them. You show her the numbers on your arm. You tell her about food, and sleep, and when you have to stop and leave a mandarin, and she writes all of it down on the back of her hand.',
            'You put your hand on her head and give her the blessing. She’s your first one.',
            'She says it back to you, and she’s got every word right.',
          ] },
        { text: '“Stop it. Today.”', do: { flags: { tr_copy: 'stopped' }, m: { heresy: 5, stress: 8 }, add: { trouble: -3 } },
          then: [
            '“But it’s what you do.”',
            'player: I love them.',
            '“I love her, too,” she says. “She’s my best friend.”',
            'You haven’t got anything after that. You can hear the plates being stacked inside. She’s started to unwind the rosary from her wrist, and her lip’s going, and it leaves pink marks where it’s been.',
          ] },
        { text: 'Take the rosary off her.', do: { flags: { tr_copy: 'stopped' }, m: { heresy: 2, stress: 6 }, add: { trouble: 1 } },
          then: [
            'You pull it, and the string breaks. The beads go down the steps, tick, tick, tick, all the way to the bottom.',
            'player: You’re not her friend! You are only being horrible to her!',
            'She stares at you.',
            '“That’s what I said about you,” she says. “Before I got it.”',
          ] },
      ] },
      { do: { queue: { id: 'khan.tr.suitcase', in: 5 } } },
    ],
  },
  {
    id: 'khan.tr.suitcase', group: 'trouble', when: { phase: 'program' },
    title: 'SHOES, SIZE 23', sub: 'The front gate',
    beats: [
      'There’s a woman at the front gate with an empty suitcase. She’s in her work clothes, with a name badge on from a supermarket.',
      '“Excuse me,” she says. “Dormitory A? I’ve come for my daughter’s things.”',
      'player: Has she graduated?',
      '“No. She’s at home. She’s having a rest.” She smiles at you. “She’s not a big eater at the moment.”',
      'You carry the suitcase for her, because she’s somebody’s mother. She thanks you three times between the gate and the door.',
      'It’s a room for two. One bed’s been stripped, and there’s a pile of folded clothes on it. On the other one there’s a girl with jam on her collar, sitting on her hands. She doesn’t look at you.',
      'It doesn’t take long to pack. There’s a tracksuit, a bear, and a school certificate for the hundred meters. There’s a diary with the lock broken off. The woman picks it up, and turns it over, and puts it in her handbag, not in the suitcase.',
      'She can’t find the shoes. She asks the girl on the bed if she’s seen any shoes, size twenty-three.',
      '“No,” says the girl.',
      { choice: [
        { text: 'Tell the mother whose idea it was.', do: { m: { stress: 12, heresy: 8 }, add: { trouble: 4 } },
          then: [
            'player: It was me. She got it from me.',
            'She looks at you, and at your wrist.',
            { if: { flag: 'tr_copy', eq: 'blessed' }, then: ['She looks at the plastic rosary on the wrist of the girl on the bed.'], else: ['She looks at the pale mark on the wrist of the girl on the bed.'] },
            '“You carried my case,” she says.',
            'She says it twice. Then she shuts the case and she carries it down all of the stairs by herself. You can hear it hit each one.',
          ] },
        { text: 'Carry it down for her.', do: { m: { stress: 8, heresy: -1 } },
          then: [
            'It weighs almost nothing. You carry it all the way to the bus stop, and you wait there with her.',
            'She gives you a mandarin out of her bag. She says that it’s nice to know there are kind girls here. She says that her daughter never told her about any of the kind ones.',
            'You say thank you. You put it in your pocket, and it’s there until it goes soft.',
          ] },
      ] },
    ],
  },
  {
    // Your rival's in the hospital. (If she's Lüft and she's yours, you're the one in the chair: rival_luft.js.)
    id: 'khan.tr.flowers', trigger: 'turn', group: 'trouble', priority: 36,
    when: { all: [{ any: [PROG, { flag: 'kHome', eq: 'follow' }] }, { flag: 'oathOut' }, { notFlag: 'oathLost' }, { not: { all: [oath('luft'), { rstage: 'luft', gte: 3 }] } }] },
    title: 'VISITING HOURS', sub: 'The hospital in Fuchū',
    beats: [
      'There are so many flowers outside her room that you have to walk around them. There’s a card as big as a door, and all of the dormitory has signed it.',
      'You’ve brought some too. They’re yellow. They were ¥600.',
      'Two of her friends are sitting on the floor on either side of the door with their legs out. They’ve been there since Tuesday, in shifts. There’s a rota on the wall.',
      '“No,” says the one on the left.',
      'player: I’ve only come to bring her these!',
      '“I know. No.”',
      'player: I will leave them with you, then.',
      '“She asked us who it’d be from, if there was a yellow one,” says the other one. She’s got a very soft voice. “She said to say that she’s asleep.”',
      'You can hear her in there. She’s talking to somebody. She sounds like she has a cold.',
      { choice: [
        { text: 'Put them down at the end of the row.', do: { m: { stress: 6 }, add: { trouble: -2 } },
          then: ['You put them down right at the end, by the fire extinguisher, with no card.', 'They’re still there on Friday. All of the others have been taken in and put in water.'] },
        { text: 'Pray for her through the door.', eejee: 'godolphin', words: ['She’ll hear you.', 'Louder, love.', 'Let her know you’re there.'], do: { m: { heresy: -5, stress: 4 }, add: { trouble: 5 } },
          then: ['You kneel down between the two of them, and you do it properly, at the top of your voice, with her whole name in it.', 'The talking in the room stops. Then there’s a noise, and something falls over, and a nurse is running.', 'The one with the soft voice gets you by the collar. She’s stronger than she sounds.'] },
        { text: 'Ask if there’s a space on the rota.', do: { m: { stress: 8, heresy: 2 } },
          then: ['The one on the left laughs. She’s so surprised that she can’t stop, and she ends up with her forehead on her knees, and it isn’t laughing by then.', '“You’ve got a fucking nerve,” she says into her knees.', 'The two till four on Sunday’s empty. You saw it. You stand out on the grass from two till four on Sunday, where you can see the window.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.reporter', trigger: 'turn', group: 'trouble', priority: 24, chance: 0.4,
    when: { all: [JAPAN, { flag: 'oathG1', gte: 1 }, { notFlag: 'oathLost' }, FROM(20, 1)] },
    title: 'OFF THE RECORD', sub: 'The press room',
    beats: [
      (ctx) => [
        `There’s a reporter who’s come about somebody else. She’s doing eight pages on ${herName(ctx)}, and she’s been to see everyone who knows her.`,
        'reporter: You’re the last one on my list. I left you to the end.',
        'player: You’ve saved the best!',
        'reporter: I asked her what changed, and she said your name, and then she asked me to turn the tape off.',
      ],
      'She has a small tape recorder on the table between you. The red light’s on.',
      'reporter: So what did you do?',
      { choice: [
        { text: '“I made her great.”', do: { m: { heresy: -3, renown: 60, standing: -2 }, add: { trouble: 6 } },
          then: ['You tell her. You tell her all of it, with dates. You’re proud of it, and why shouldn’t you be? It takes forty minutes, and she turns the tape over.', 'It’s two lines in the magazine. It says that a fellow student spoke to us at length. There’s a photograph of you, taken through the glass, and you’re smiling in it with your hands spread out.'] },
        { text: '“She did it herself.”', do: { m: { heresy: -4, stress: 2 }, stats: { willpower: 4 }, add: { trouble: -3 } },
          then: ['player: I don’t matter. You must not put me in it.', 'reporter: That isn’t what I asked.', 'player: She’s going to be the best in the world. That’s all! Write that down!', 'She writes it down. She writes something else after it, and she turns the page so that you can’t see.'] },
        { text: 'Ask what she sounded like when she said your name.', do: { m: { stress: 8 } },
          then: ['The reporter thinks about it. She’s got nice eyes, and she looks tired.', 'reporter: Like she was checking if you were in the room.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.office', trigger: 'turn', group: 'trouble', priority: 38,
    when: { all: [PROG, { any: [{ flag: 'trouble', gte: 45 }, { all: [{ seen: 'khan.tr.complaint' }, FROM(45, 4)] }] }] },
    title: 'THE BIG OFFICE', sub: 'The third floor',
    beats: [
      'The Director’s desk is as big as a cart. She’s sitting on top of it, in her long coat, with her feet swinging.',
      'director: Aha! The famous Agnes Khan! Come in, dearie, come in! Mind the train set!',
      'There’s a train set. You step over it.',
      'director: I’ve been hearing about you all week! Tazuna’s had to buy a second folder!',
      'She has both of the folders on her knee. She picks up a sheet, reads some of it, and lets it drop on the carpet. She picks up another one.',
      'director: Bathroom. Bathroom. Diary. A poem? Oh, that’s rather good. Sick in a hat. Bathroom.',
      'She’s still smiling. The papers keep on coming down, one after another, until they’ve covered the station and most of the level crossing.',
      'director: Forty-one! And do you know what I can’t work out, dearie? Half of these girls have never run better!',
      'player: Yes! That is it! That’s what I’m for!',
      'director: Haha! Yes! I thought you’d say that!',
      'She hops down. She’s even smaller than you are. She comes up very close, and she’s not laughing, and you can smell the peppermint on her.',
      'director: The other half have gone home.',
      { prompt: 'The little train’s stuck. Its wheels are still going around.', choice: [
        { text: '“They would have gone home anyway.”', do: { m: { standing: -8, heresy: -3 }, add: { trouble: -8 }, flags: { tr_warned: true } },
          then: ['director: Would they? Goodness! How restful that must be, to know that!', 'She gives you a peppermint. She tells you that she’s going to write to your trainer, and that there’ll be some bathrooms you’re not to go in, and Tazuna’s got a map.', 'director: You’ve got one more of these in you, I’d say. Then I’ll have to do something, and I do so hate that. Off you pop!'] },
        { text: '“Tell me to stop, and I’ll stop.”', do: { m: { stress: 10, standing: -4 }, add: { trouble: -14 }, flags: { tr_warned: true } },
          then: ['You don’t know why you’ve said it. Your hands have gone cold.', 'She looks at you with her head on one side for quite a while.', 'director: Oh, no, dearie. I’m not going to do that for you.', 'She gets down on her hands and knees, and she starts to pick the papers up, and after a moment you get down and help. You try not to look at the names. You see eleven that you know.'] },
        { text: 'Bless the train.', do: { m: { heresy: -2, standing: -6 }, add: { trouble: -4 }, flags: { tr_warned: true } },
          then: ['You put your finger on it and say the blessing for travelers, and you give it a push. It goes. It goes all the way around and into the tunnel.', 'director: Well! Would you look at that! It hasn’t gone for a year!', 'She claps. Then she stops clapping, and she says that you’re confined to your dormitory after six until the end of the month, and she’s still watching the train.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.petition', trigger: 'turn', group: 'trouble', priority: 32, chance: 0.7,
    when: { all: [PROG, { any: [{ flag: 'trouble', gte: 50 }, { all: [{ seen: 'khan.tr.office' }, { flag: 'trouble', gte: 34 }] }] }, { notFlag: 'dormD' }] },
    title: 'SIXTY-TWO SIGNATURES', sub: 'The lobby of Dormitory B',
    beats: [
      'There’s a table in the lobby with a cloth on it, and a clipboard, and two girls sitting behind it. They’ve got a tin for pens.',
      'You think it’s for the summer festival. You’re halfway through writing your name down before you read the top.',
      '~ We, the residents of Dormitory B, ask that AGNES KHAN (Room 214) be moved.',
      'There are sixty-two names on it already. There are only seventy of you.',
      'The two girls have gone the color of milk. One of them has her hand over the tin.',
      'You run your finger down it. You know most of the handwriting. You’ve fixed a zipper for that one. That one had nine buuz.',
      { if: ROOM, then: [{ if: { bond: 'luft', gte: 45 }, then: ['Lüft’s isn’t on it. There’s a gap with her room number next to it, and somebody’s written “won’t” in pencil.'], else: ['Number four’s Lüft’s. She has awful handwriting. She’s pressed so hard that it’s gone through.'] }] },
      { prompt: 'You’ve got the pen in your hand.', choice: [
        { text: 'Finish signing it.', do: { m: { heresy: -3, stress: 5, standing: 2 }, stats: { willpower: 5 }, add: { trouble: -8 } },
          then: ['You write the rest of your name, big, with the flourish. Sixty-three.', 'player: There! It’s a good petition! You should have put it by the cafeteria!', 'They don’t know what to do. One of them says thank you.', 'It gets turned down in the end. There isn’t another dormitory that’ll take you.'] },
        { text: 'Read all of the names out.', do: { m: { stress: 4, standing: -3 }, stats: { charisma: 4 }, add: { trouble: 5 } },
          then: ['You do it slowly, in the voice that you use for the dead. You say a prayer after each one.', 'People come out on the landing to see what it is, and they hear their own names. It takes twenty minutes. By the end there’s somebody crying on every floor.'] },
        { text: 'Put the pen back in the tin.', do: { m: { stress: 9 } },
          then: ['You put it back. You ask them where they got the cloth, because it’s a nice cloth.', '“It’s from home,” says one of them.', 'You go up to your room, and you sit on your bed, and you listen to the front door going, and the pen being picked up and put down.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.hitback', trigger: 'turn', group: 'trouble', priority: 40, chance: 0.7,
    when: { all: [PROG, { any: [{ flag: 'trouble', gte: 60 }, { all: [{ flag: 'cruelties', gte: 6 }, { flag: 'trouble', gte: 38 }] }] }, { not: { injured: true } }] },
    title: 'THE EQUIPMENT SHED', sub: 'After practice',
    beats: [
      'You’re putting the hurdles away when the light goes. Somebody’s pulled the shed door shut.',
      'There are three of them, in tracksuits, with towels around their faces. They’ve thought about it. One of them has a starting block in a pillowcase.',
      'You could tell them who they are. You know all of their shoes.',
      'stranger: Trot Star can’t feel her foot.',
      'She’s practiced it. You can tell.',
      'stranger: Did you know that? She’s nineteen. She can’t feel her fucking foot. My mom still sends her New Year’s cards.',
      'The pillowcase is going around in a little circle.',
      { prompt: 'There’s one window. It’s too small, even for you.', choice: [
        { text: 'Take your jacket off, and hold still.', eejee: 'byerley', words: ['Stand up straight.', 'Take it.', 'Don’t make a sound.', 'Good girl.'],
          do: { flags: { tr_hit: 'took' }, injury: { name: 'Cracked ribs', turns: 3 }, m: { energy: -30, heresy: -8, stress: 6 }, add: { trouble: -20 } },
          then: [
            'You fold it up and put it on the hurdles. You get down on your knees on the concrete, and you put your hands together.',
            'player: I forgive you.',
            'That’s what does it. She’d been going to stop, you think, up until then.',
            'The first one gets you in the side, and you hear it, inside your own head. It creaks. You can’t get any air. You’re looking at a bag of chalk. You’re trying to say the third verse.',
            'They’re all crying. You can hear them. One of them keeps on saying, “Stop praying, stop praying, stop it.”',
            'When you wake up the door’s open, and it’s dark out, and there’s a towel under your head. Somebody’s folded it.',
          ] },
        { text: 'Fight.', check: { stat: 'strength', dc: 410 },
          pass: [
            'The tall one’s got long arms, and there’s no room to swing them in here. You go in under the pillowcase and you get her by the belt, and she goes over your hip and into the hurdles, and they all come down.',
            'The second one gets a fistful of your hair out. You bite her. The third one hasn’t moved. She’s standing by the door with her hands up in front of her chest.',
            'The towel’s come off the tall one. Her lip’s split, and she has a tooth in her hand, and she’s looking at it.',
            'You’re the only one who’s standing. You help her to look for the other half.',
            { do: { flags: { tr_hit: 'fought' }, stats: { strength: 6 }, m: { energy: -20, stress: 8, standing: -6 }, add: { trouble: 6 } } },
          ],
          fail: [
            'You get one of them by the belt, and you’ve almost got her over, and then your left knee goes.',
            'They don’t stop when you’re down. It’s feet, mostly. You get your arms around your head. There’s a drain in the middle of the floor, and there’s a hair clip in it, a pink one, and you look at that.',
            'Your eye’s shut by the time you get to the infirmary, and two of your nails are gone. You tell them that you fell off a hurdle. The nurse writes it down. She’s written it down before.',
            { do: { flags: { tr_hit: 'fought' }, injury: { name: 'Concussion', turns: 3 }, m: { energy: -35, stress: 14 }, add: { trouble: -15 } } },
          ] },
        { text: '“Which foot?”', do: { flags: { tr_hit: 'took' }, m: { stress: 16, heresy: 6, energy: -10 }, add: { trouble: -18 } },
          then: [
            'stranger: …What?',
            'player: Which foot can’t she feel?',
            'The pillowcase stops going around.',
            'stranger: The right one.',
            'You didn’t know that. You’d thought that it was only her shins. You’ve been praying for her shins.',
            'You say so. You say it in a very small voice. The one by the door has started to cry under her towel, and the tall one drops the pillowcase, and the block hits the concrete so hard that it chips.',
            'stranger: You don’t get to ask about her.',
            'She spits on you. It hits you on the neck, and it’s warm. They leave the door open behind them.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.tr.office2', trigger: 'turn', group: 'trouble', priority: 42,
    when: { all: [PROG, { flag: 'tr_warned' }, { any: [{ flag: 'trouble', gte: 75 }, { all: [{ flag: 'cruelties', gte: 8 }, { flag: 'trouble', gte: 48 }] }] }] },
    title: 'TWO CHAIRS', sub: 'The third floor',
    beats: [
      'The train set’s gone. There are two chairs in front of the desk. Hisame-sama’s in one of them, with her cap in her lap.',
      'You’ve never seen her with her cap off. Her hair’s flat, and there’s some gray in it.',
      'The Director’s sitting behind the desk like anyone would.',
      'director: Sit down, Khan.',
      'She doesn’t say dearie. You sit.',
      'director: I had a mother in here this morning. She wanted to know how it is that a girl can go to school with an entire building full of grown-ups in it, and come home weighing thirty-six kilos.',
      'director: I didn’t have an answer for her. I’m usually so good at answers!',
      'She tries to smile, and it doesn’t come off. She straightens her pen.',
      'director: I’d send you home tomorrow. I’ve got the letter here. I’ve signed it.',
      'You look at Hisame-sama. She’s looking at her cap.',
      'trainer: I’ve asked her not to.',
      'trainer: I said that I’d resign.',
      { do: { m: { standing: -8 }, bond: { trainer: 2 }, flags: { tr_suspended: true } } },
      'You can hear the clock. You can hear girls out on the track, a long way down, shouting out their splits.',
      { prompt: 'It’s the first time that anybody’s asked for you.', choice: [
        { text: '“Why?”', do: { m: { stress: 12, heresy: 3 }, bond: { trainer: 6 }, add: { trouble: -25 } },
          then: [
            'trainer: Because I had you at fourteen. I saw you do it to the first one. I had it written down that her times were up.',
            'She turns the cap around by the brim.',
            'trainer: I wrote “good.”',
            'You wait for the rest of it. That’s all of it.',
          ] },
        { text: '“You should not have done that, Hisame-sama. I’m not worth it.”', do: { m: { stress: 6, heresy: -2 }, bond: { trainer: 3 }, add: { trouble: -20 } },
          then: ['trainer: I know what you’re worth. I’ve got it on a sheet.', 'She puts her cap on, and she gets up, and she waits for you by the door. She’s never waited for you before.'] },
        { text: '“Then send me. She’s almost there.”', eejee: 'darley', words: ['She’s nearly there!', 'Don’t stop now.', 'They don’t understand.', 'So close, little lamb.'], do: { m: { heresy: -8, standing: -10, stress: 6 }, bond: { trainer: -12 }, add: { trouble: -10 } },
          then: ['Hisame-sama makes a sound. It’s only a breath, but you’ve heard people breathe like that. You’ve stood outside of bathrooms and listened to it.', 'director: Take her out, please, Hisame. I’m going to have a peppermint.', 'She’s got the tin open. She doesn’t take one.'] },
      ] },
      'It’s two weeks’ suspension. You’re not to go on the track, or in the cafeteria, or up to the second floor. They give you a room by the boiler with a bed in it.',
      { do: { lose: 'day', m: { energy: 10 } } },
    ],
  },
  {
    // It's gone quiet.
    id: 'khan.tr.seat', trigger: 'turn', group: 'trouble', priority: 20, chance: 0.5,
    when: { all: [PROG, { seen: 'khan.tr.table' }, { flag: 'trouble', lt: 8 }] },
    title: 'IS THIS TAKEN', sub: 'The cafeteria',
    beats: [
      'You’re at the long table by the window, by yourself, with a bowl of udon.',
      '“Is this taken?”',
      'You look behind you, to see who she’s asking.',
      'She’s a second-year with a Band-Aid on her chin. She has a tray, and there isn’t another seat in the room, but still. She sits down two along from you.',
      'She doesn’t say anything else. She eats her udon. She’s reading a comic, and she’s got it propped up on the soy sauce.',
      'You’re sitting so still that your neck hurts. You haven’t heard somebody else chew in months.',
      { choice: [
        { text: 'Pass her the chili.', do: { m: { stress: -8 }, mood: 1 }, then: ['She says thanks without looking up. She takes too much, and her eyes water. You laugh, and she laughs.', 'You don’t find out her name. You think about it all afternoon.'] },
        { text: 'Tell her that she has beautiful form.', do: { m: { stress: -4 }, stats: { charisma: 2 } }, then: ['player: I’ve seen you on the bend! You have a beautiful, beautiful left turn!', 'She stops chewing.', '“Thank you,” she says. She thinks it over. She moves her tray one seat further down, but she doesn’t get up.'] },
        { text: 'Work out how good she could be.', eejee: 'darley', words: ['Oh, look at her.', 'She has something.', 'Ask her about her father.', 'What’s she ashamed of?'], do: { m: { heresy: -3 }, add: { trouble: 4 } }, then: ['You can’t help it. She could be very good. There’s a lot in there, and she’s got no idea.', 'player: Tell me. Who didn’t come to your last race?', 'The comic slides down off the soy sauce.'] },
      ] },
    ],
  },
];

// ═════════════════════════ OUT ═════════════════════════
// Expelled: she missed a goal of the Program. She can go on racing, and she sleeps at the church.
const OUT = [
  {
    id: 'khan.tr.expelled', trigger: 'expelled', priority: 10,
    title: 'NO SEAT', sub: 'Tracen Academy',
    beats: [
      { do: { flags: { kHome: 'church' } }, silent: true },
      'Hisame-sama tells you herself. She’s come up to your room to do it, and she knocks, and she has a cardboard box under her arm.',
      'trainer: You’re out, Khan. You missed the mark. They’ve given your seat to a girl from Chiba.',
      'player: Is she fast?',
      'trainer: Yes.',
      'player: Good! What is she afraid of?',
      'trainer: Khan.',
      'She holds the box out. It’s for your things.',
      'You haven’t got a lot. There’s the drum, and the del, and two tracksuits that you have to give back. You wrap the goddesses up in your towels, one in each. You pour their milk down the sink, and you rinse out the bowl.',
      { if: WITH_LUFT, then: [ // (not ROOM: she's already out of the Program when this plays)
        { if: { bond: 'luft', gte: 45 }, then: [
          'Lüft’s sitting on her bed with her elbows on her knees. She’s been up all night. She’s done a list of races that you can enter without a school, with all of the fees added up.',
          'luft: You can still run. It’s just more expensive.',
          'player: You did this for me?',
          'luft: I can’t sleep when you’re quiet. It’s fucking weird.',
        ], else: [
          'Lüft’s sitting on her bed with her back to you. She has a book open. She hasn’t turned the page since you came in.',
          'player: Goodbye, my gloomy one! You can sleep until six now!',
          'luft: …Yeah.',
          'She doesn’t look relieved. You’d thought that she’d look relieved.',
        ] },
      ] },
      { if: { flag: 'dormD' }, then: [
        'Zange’s packed too. Her bag’s by the door, and she’s standing next to it with her coat buttoned up wrong.',
        'zange: Where do we go?',
        'player: You’re not expelled, you silly thing. You stay here. You’ve got a bed.',
        'She looks at the bed, and at you. You can see her trying to work out if it’s an order.',
        'zange: I come on Sundays. I say this. Nobody told me to.',
      ] },
      { if: { flag: 'trouble', gte: 30 }, then: ['All of the doors in the corridor are open a crack. You carry your box down the middle. When you’ve gotten to the stairs you hear somebody start to clap, and somebody else tell her to shut up.'],
        else: ['Two first-years hold the front door open for you. One of them says, “Bye, Khan-senpai,” and she waves.'] },
      'It’s the number nine bus. Hisame-sama waits at the stop with you, with her hands in her pockets. It’s ¥210, and she’s got it ready in her hand.',
      { prompt: 'You can see it at the lights.', choice: [
        { text: '“Thank you for having me, Hisame-sama.”', do: { bond: { trainer: 6 }, m: { stress: 4 } },
          then: ['You bow, with the box in your arms, and the Third Goddess falls out. Hisame-sama picks her up and wipes the mud off of her with her sleeve.', 'trainer: Five o’clock tomorrow. The river, by the railway bridge. I’m not your trainer. I’ll just be there.'] },
        { text: '“I have not finished with her.”', if: PUSHING, do: { bond: { trainer: -2 }, m: { heresy: -4 } },
          then: ['trainer: I know.', 'She looks back at the gate.', 'trainer: They’ll tell the guard about you. I’ll have to be the one who tells him.', 'player: Of course, Hisame-sama! I’ll use the fence!'] },
        { text: 'Get on the bus.', do: { m: { stress: 8 } },
          then: ['You get on. You put the box on the seat next to you, and Eejee gets on top of it. Hisame-sama’s still standing there with the ¥210 in her hand. The driver’s already let you on for free.'] },
      ] },
      'The priestess opens the door with her sleeves rolled up. She sees the box. She doesn’t ask you anything. She goes and moves the coal away from the wall behind the stove, where it’s warm.',
      { do: { meet: ['priestess'], flags: { churchFound: true }, m: { stress: 6 }, queue: [{ id: 'khan.tr.firstnight', in: 1 }, { id: 'khan.tr.bridge', in: 4 }] } },
    ],
  },
  {
    id: 'khan.tr.firstnight', when: { flag: 'expelled' },
    title: 'BEHIND THE STOVE', sub: 'The church in Fuchū',
    beats: [
      'You have a mattress, two blankets, and a candle box to put your clothes in. Your feet touch the wall.',
      'The first week, you kept on waking up at ten to five with your hand out for the nail. There isn’t a nail here. The priestess has given you a hook, by the hymn books.',
      'The three of them are ten times as big as the ones on your shelf. You’ve put the little ones down in front of them. They look like their children.',
      'Eejee won’t come in. They’re out on the step with the shoes. You’ve left the door open a hand’s width, so that they’ll know you’re there.',
      'You’ve got nothing to be late for. You sweep. You do the lamps. An old woman comes in at seven with her shopping, and she finds you sitting on the step with your racing shoes on.',
      'pilgrim: No school?',
      'player: They’ve thrown me out!',
      'pilgrim: They threw me out, too. 1943. I bit a colonel.',
      { choice: [
        { text: '“What did you do afterward?”', do: { m: { stress: -6, heresy: -2 } },
          then: ['She has to think about it. She worked in a shop that sold buttons. She got married, and he was all right. She had a dog that could count.', 'pilgrim: You just sort of keep going in the mornings, dear.', 'She gives you a leek out of her shopping.'] },
        { text: 'Run. It’s seven, and you’re late.', do: { stats: { stamina: 6 }, m: { energy: -8, stress: -3 } },
          then: ['You run to the river and along it. You can see the lights of the track from the bridge, and the little figures going around. You count them. There’s the right number.'] },
      ] },
    ],
  },
  {
    id: 'khan.tr.bridge', when: { all: [{ flag: 'expelled' }, { not: { flag: 'kHome', eq: 'steppe' } }] },
    title: 'JUST THERE', sub: 'The river, by the railway bridge',
    beats: [
      'Hisame-sama’s on the bank at five. She’s been there every morning. She has the stopwatch, and she’s got two cans of coffee, and one of them’s for you.',
      'She doesn’t write anything down now. She clicks it, and she looks at it, and she tells you.',
      'She’s never told you your time before. You’ve had to guess for years.',
      'trainer: You dropped your shoulder.',
      'player: Yes, Hisame-sama.',
      'trainer: You don’t have to call me that.',
      'player: Yes, Hisame-sama!',
      'You drink the coffee. It’s so sweet that it makes your teeth ache. There’s a heron standing in the shallows. The first train goes over with all of its lights on.',
      { if: PUSHING, then: [
        'trainer: She asked me where you’d gone.',
        'You stop drinking.',
        'player: Was she happy?',
        'trainer: She keeps looking behind her on the back straight. She’s lost a second and a half.',
        { choice: [
          { text: '“Then I shall come to the fence tomorrow.”', do: { m: { heresy: -4 }, bond: { trainer: -3 } }, then: ['Hisame-sama crushes her can flat with her heel. She picks it up, and she puts it in her pocket.', 'trainer: I shouldn’t have told you that.'] },
          { text: '“Is she eating?”', do: { m: { stress: 3 }, bond: { trainer: 4 } }, then: ['trainer: Better. Since you left.', 'You nod. You look at the heron.', 'trainer: You asked.'] },
        ] },
      ], else: [
        { choice: [
          { text: 'Go again.', do: { stats: { speed: 6, stamina: 4 }, m: { energy: -8 }, bond: { trainer: 3 } }, then: ['You go again. She clicks it, and she tells you, and it’s better by three tenths. She holds up three fingers so that you can see it from the far end.'] },
          { text: 'Ask why she comes.', do: { bond: { trainer: 5 }, m: { stress: -3 } }, then: ['trainer: I’m up anyway.', 'She lives in Chōfu. It’s two trains.'] },
        ] },
      ] },
    ],
  },
];

export default { events: [...BILL, ...OUT] };
