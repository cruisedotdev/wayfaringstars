// The Holy War, the campaign (docs/khan/BRIEF.md §6 J; the machinery is ../war_mech.js).
//   khan.war.prophecy   dream:special. Darley at 100, from Early June 2004. Refuse, or the war.
//   khan.war.leave      the first morning.
//   khan.war.t.*        war:turn, one every other turn: what the war does while she’s busy with it.
//   khan.war.p.*        war:preach, and one place each (war:preach:<region>) · u.* unheard · c.* convert ·
//                       s.* strike · h.* hide · v.* travel
// The narration believes her. What’s wrong is only ever in the plain details, and nobody points at them.
// Runners in it: the driver (a woman from Mörön), the old woman from the church in Fuchū, the priestess
// (she’s right, and it costs her), Emee, and the yellow string people tie on for Eejee’s light.
//
// Flags ←  war_from ('214' | 'dormD' | 'church' | 'steppe': where she was the night before; staying on in
//   Fuchū after graduation is still one of the two dormitories) ·
//   war_told ('truth' | 'lie' | 'nothing': what she said when she was asked if anyone would get hurt) ·
//   war_box (the thing she said in the van) · war_pills (she let the old woman wait) · war_mother (what
//   she did about the woman with the knife) · war_boot (the runner who walked on it)
import { startWar, faith, danger, war } from '../war_mech.js';
import { refuseProphecy, ABS, BOTH, COUPLE } from '../mech.js';

const S = (ctx) => ctx.game.state;
const F = (ctx) => ctx.game.state.flags;
const since = (n) => ({ fn: (ctx) => S(ctx).absTurn - (F(ctx).warAt ?? 999) >= n });
const from = (y, t) => ({ fn: (ctx) => S(ctx).absTurn >= ABS(y, t) });
const until = (y, t) => ({ fn: (ctx) => S(ctx).absTurn < ABS(y, t) });
const FELL = (n) => ({ flag: 'warFell', gte: n });
const FAITH = (n) => ({ flag: 'warFaith', gte: n });
const LOVER = (id) => ({ rstage: id, gte: 3 });
const FREE = (id) => ({ notFlag: `judge_${id}` });
const STANDS = (id) => ({ notFlag: `fell_${id}` });
const WITH = (id) => ({ flag: `judge_${id}`, eq: 'converted' });
// Snow in the text needs a winter to be in.
const WINTER = { fn: (ctx) => { const t = S(ctx).absTurn % 24; return t <= 5 || t >= 21; } };
const FROM = (...ids) => ({ flag: 'war_from', in: ids });
const AT = (region) => ({ fn: (ctx) => war(ctx.game)?.at === region });
// Faith where she’s standing.
const here = (n) => ({ fn: (ctx) => { const w = war(ctx.game); return w ? faith(w.at, n)(ctx) : []; } });
const hot = (n) => ({ fn: danger(n) });
const note = (ctx) => {
  const s = S(ctx);
  const home = s.flags.expelled ? 'church' : s.time.phase === 'post' ? s.flags.kHome : null;
  s.flags.war_from = ['church', 'steppe'].includes(home) ? home : s.flags.dormD ? 'dormD' : '214';
  return [];
};
const sys = (text) => ({ text, style: 'sys' });

// ═════════════════════════ THE PROPHECY ═════════════════════════
const PROPHECY = {
  id: 'khan.war.prophecy', pool: 'dream:special', priority: 95, once: true, title: 'VAJD VE SARVAR',
  when: { all: [{ meter: 'gDarley', gte: 100 }, from(2004, 10), { notFlag: 'prophecyRefused' }] },
  beats: [
    'There’s only the red light tonight, and it fills up the entire sky.',
    'Darley’s sitting on a fence, swinging her feet. Her sisters are behind her, farther back than they usually stand.',
    'darley: There you are, little lamb! Get on.',
    'player: On what?',
    'darley: On my back! You’re slow, and I want to show you something before it gets light.',
    'You climb on. She’s warm all the way through, and she smells of dust and sun. Then she runs.',
    'You’ve run behind the best legs in Japan, and they were standing still. The grass goes by under you, and then the sea, and then a lot of cities with their lamps on.',
    'darley: Look down. What are they doing?',
    'They’re praying. There’s a woman on a roof with a bowl of milk. There’s a man who’s stopped his truck in the middle of the road to do it, and the cars behind him are waiting.',
    'Girls are running down the streets with no numbers on their backs. You can’t see a grandstand anywhere, or a single ticket window.',
    'player: Is this real?',
    'darley: Not yet. That’s December of 2005.',
    'You’re crying into the back of her neck. You’ve wanted this since you were six years old, and you didn’t know it would be so pretty.',
    '--',
    'She stops on a hill in the snow and lets you slide down.',
    'darley: There’s an old story about it. It’s older than the churches. Vajd ve Sarvar.',
    'player: What does it mean?',
    'darley: Vajd’s the joy that picks you up off the ground. Sarvar’s joy too, or it’s the one who walks in front. Depends who’s saying it!',
    'darley: It says there’ll be a girl with no mother and no father, from out in the grass, in the years when everyone’s forgotten us. She’ll get up, and she’ll go and remind them.',
    'darley: That’s you, little lamb.',
    'Behind her, Byerley salutes you. She’s never done that before.',
    'byerley: Stand up straight, greenhorn. She’s giving you a command.',
    'Godolphin has a cat in her lap. She’s stroking it, and she doesn’t look up.',
    'player: What about the ones who won’t be reminded? What becomes of them?',
    'darley: They stop.',
    'player: How many?',
    'Darley starts counting on her fingers. She goes round twice, and then she laughs and shakes her hand out.',
    'darley: A lot! I won’t lie to you. But they’re grass, little lamb. You cut it and it comes back. I’ve watched it come back since before there were fences.',
    'She means it kindly. She reaches over and fixes your collar.',
    '--',
    'If you say yes, you leave in the morning, and you’ll never race again.',
    'eejee: ..!',
    'Eejee’s right beside your hand. They want you to say yes. They’ve wanted it for a very long time.',
    { choice: [
      { text: '“I’m not the idol you speak of. I am only capable of so much, Madam Arabian.”', hint: 'Refuse · Darley turns away for good',
        then: [
          'Darley’s face doesn’t move for a second.',
          'darley: Okay.',
          'player: I could do it slowly! One girl at a time, as I have been! I could still–',
          'darley: I said okay.',
          'Her light goes out. It’s the middle of the night on a hill in the snow, and her sisters have already left. You have to walk back by yourself, and it takes until morning.',
          '--',
          'When you wake up it’s raining against the window, and your feet are blue.',
          { do: { fn: refuseProphecy } },
          'Eejee isn’t in the room. They come back in the evening, and they stay on the far side of it.',
        ] },
      { text: '“Then send me.”', hint: 'The Holy War · no more racing', eejee: 'darley', words: ['Yes.', 'Say yes.', 'We’re so proud of you.', 'Get up.'],
        then: [
          'darley: Ha! I knew it! I told them, didn’t I tell you?',
          'She picks you up and spins you around until you feel sick. You’re laughing so hard that you can’t hear anything else.',
          'darley: You’ll need a name they can shout. Ariun Baildan Daguulagch.',
          'It’s in your grandmother’s language. It means the holy one who conquers, and has the others follow her.',
          'player: That is far too long to shout!',
          'darley: They’ll manage.',
          'Godolphin gets up with the cat and walks off toward the sea. You wave at her.',
          '--',
          'You wake up at ten to five with your hands shaking, and you start to pack.',
          { do: [{ fn: note }, { fn: startWar }] },
        ] },
    ] },
  ],
};

// ═════════════════════════ THE FIRST MORNING ═════════════════════════
const ASKED = (who) => ({ choice: [
  { text: '“Only the ones who won’t listen.”', do: { flags: { war_told: 'truth' } },
    then: [`${who}: How many is that?`, 'player: I do not know! She ran out of fingers.'] },
  { text: '“No.”', do: { flags: { war_told: 'lie' } },
    then: ['You’ve never lied to her before. It’s easy, and it makes her shoulders come down.'] },
  { text: 'Pick up your bag.', do: { flags: { war_told: 'nothing' } },
    then: ['She waits for you to answer. You check the strap on the bag, and then you check it again.'] },
] });

const ZANGE_COMES = { if: { flag: 'zWithKhan' }, then: [
  'Zange’s in the doorway in her jacket. She’s already got her boots on.',
  'zange: You go somewhere. I come?',
  { if: { flag: 'zLearnedNo' }, then: ['player: You do not have to! You know that you may say no.', 'zange: I know. I say yes.'], else: ['player: Yes! Bring your bowl.', 'zange: I have it.'] },
  { if: LOVER('zange'), then: ['She takes the heavy end of the bag, and then she takes your hand, too. She’s so happy to be asked along that she forgets to ask where.'] },
  { if: BOTH, then: ['zange: Lüft comes also?', 'player: Lüft is staying here.', 'zange: Then she will be sad.'] },
  { if: COUPLE, then: ['She takes off her hat, and she hangs it on the door, where Lüft’s going to see it.'] },
] };

const LEAVE = {
  id: 'khan.war.leave', pool: 'war:turn', once: true, priority: 100,
  title: 'FIVE IN THE MORNING', sub: 'The first day',
  beats: [
    { if: FROM('steppe'), then: [
      'You carry the three statues out of the ger and stand them on the hood of a van. It belongs to a woman from Mörön who used to fix buses. She heard about your dream at the well, and she says she’ll drive you.',
      'Emee has the stove going. She puts a bowl in your hands before you can tell her anything.',
      'emee: Eat.',
      'player: Emee, I have been called! I am to go out and remind the world!',
      'emee: Is it far?',
      'player: It is everywhere!',
      'She looks at your boots, and then she goes and gets the other pair, the ones with the thicker felt.',
      { if: LOVER('luft'), then: [
        'Lüft’s asleep in the furs with cotton in her ears. You lift a bit of it out.',
        'player: I am going out. We have no milk.',
        'luft: We have goats, dude.',
        'She’s asleep again before you’ve put it back. You kiss her ear, very lightly, because of how much she hears.',
      ] },
      ZANGE_COMES,
      'There are people coming over the hill. You count nine, and then a truck comes over behind them with the back full.',
      'emee: Will they want to eat?',
    ], else: [
      'You pack the three statues, the drum, your del and your label maker, and it all fits in one bag. The milk’s gone off, so you pour it down the sink.',
      { if: FROM('214'), then: [
        { if: LOVER('luft'), then: [
          'Lüft’s asleep with one foot sticking out of the blanket. You tuck it back in, and that’s what wakes her.',
          'luft: What time is it?',
          'player: Five. Go back to sleep.',
          'luft: Where are you going, dude?',
          'You had a speech ready. It had the goddesses in it, and the end of the world.',
          'player: Out. We have no milk.',
          'luft: Get the one with the blue lid.',
          'She’s asleep again before you’ve found your boots. You kiss her ear, very lightly, because of how much she hears. She’ll find out from the television.',
        ], else: [{ if: { flag: 'luftShutOut' }, then: [
          'Lüft’s bunk is empty. She won’t sleep in the same room as you now, so you say goodbye to her pillow.',
        ], else: [{ if: { flag: 'oath', eq: 'luft' }, then: [
          'Lüft’s awake. She’s pretending not to be, but you can tell by her ears.',
          'player: I am leaving you! You may have the shelf!',
          'luft: For the weekend?',
          'player: For good! I have a much larger job now!',
          'She sits up. You swore this girl to the top of the world, and you’ve made her miserable every day since. She’s staring at your empty hook where the drum was.',
          'luft: So who’s going to yell at me?',
          'You hadn’t thought about that. You tell her that somebody will.',
        ], else: [
          'Lüft lifts her head up off the pillow.',
          'luft: Is it the drum?',
          'player: No drum today! Go back to sleep.',
          'luft: Oh. Thanks, dude.',
          'She pulls the blanket over her ears. You’ve lived in this room with her for years, and it’s the nicest morning you’ve ever given her.',
        ] }] }] },
      ] },
      ZANGE_COMES,
      (ctx) => {
        const id = F(ctx).oath;
        if (!id || id === 'luft') return [];
        return [`You swore ${ctx.game.name(id)} to the goddesses, and this is as far as you got her. You leave a note under her door. “You did well! I have a bigger job now!”`];
      },
      '--',
      { if: FROM('214', 'dormD'), then: [
        'Hisame’s at the front gate with a canned coffee. She’s here at five every morning, and you’d forgotten that.',
        'trainer: That’s a lot of luggage for a run.',
        'player: I am leaving, Hisame-sama! I have been called to something greater than this!',
        'trainer: Who by?',
        'You tell her. It takes a while, and she finishes the coffee while you’re talking.',
        'trainer: Is somebody going to get hurt, Khan?',
        ASKED('trainer'),
        'She steps out of the way. Then she looks at her stopwatch and writes the time down on her clipboard, because that’s what she always does when you leave.',
      ], else: [
        'The priestess is on her knees by the stove in the church, blowing on the kindling. She sees the bag first.',
        'priestess: Is it your grandmother? Is she ill?',
        'player: It is the First Goddess! She has given me the world, and I am to go and get it!',
        'You tell her about it. She sits back on her heels with ash on her sleeve, and she listens to all of it.',
        'priestess: Will people be hurt, Khan?',
        ASKED('priestess'),
        'She gives you the bread she was going to have for breakfast. She doesn’t bless you, and you only notice on the train.',
      ] },
      '--',
      'One of the old women from the church in Fuchū is waiting at the bus stop, with her coat buttoned up wrong and a suitcase.',
      'pilgrim: I’m eighty-one. I’ve packed for two weeks. Is that enough?',
      'player: It is the end of the age of heresy! It will be more than two weeks!',
      'pilgrim: Then I’ll have to wash things. Is there a toilet where we’re going?',
      'player: There is a hole!',
      'She thinks about it, and then she gives you her suitcase to carry.',
    ] },
    { do: { m: { stress: -10, energy: 20 } }, silent: true },
  ],
};

// ═════════════════════════ WHAT HAPPENS MEANWHILE (war:turn) ═════════════════════════
const TURN = [
  {
    id: 'khan.war.t.home', priority: 60, when: since(2),
    title: 'THE GER', sub: 'Outside Mörön',
    beats: [
      'You go home for two nights. You can see the ger from a long way off now, because there’s a rope around it and people standing along the rope.',
      'They go down on their knees when the van comes past. You wave at them, and you’re embarrassed, and you’re also very pleased.',
      'Emee’s inside with the door shut.',
      'emee: They took a piece of the felt. For luck, the man says. It’s cold in here now.',
      'player: I shall have it brought back!',
      'emee: How many are there out there?',
      'player: Six hundred! Is it not wonderful?',
      'emee: There’s one pot.',
      'She’s been feeding them. She’s cooked for all six hundred, a few at a time, since Tuesday, and there are only four goats left in the pen.',
      { choice: [
        { text: 'Tell them to bring their own food.', do: { bond: { emee: 4 } },
          then: ['They bring it. By evening there’s a pile of flour sacks by the door as high as the roof. Emee looks at it for a while and goes back inside.', 'emee: That’s somebody’s winter.'] },
        { text: 'Tell her that she’s blessed.', do: { fn: faith('mongolia', 4) },
          then: ['emee: I’m tired.', 'You kiss her on both cheeks. Outside they’re telling each other that the soup never runs out.'] },
        { text: 'Cook with her.', do: { bond: { emee: 6 }, m: { stress: -10 } },
          then: ['You pinch buuz shut with her until your fingers cramp up. She does three to your one, and she fixes yours without a word. You’re happy, and you sing, and she lets you.'] },
      ] },
      'You sleep there on your old side of the stove. In the night you hear a knife going through the felt.',
    ],
  },
  {
    id: 'khan.war.t.names', priority: 40, when: { all: [since(3), FAITH(16)] },
    title: 'WHAT SHE CALLS YOU', sub: 'In the van',
    beats: [
      'The driver’s from Mörön. She fixed buses for eleven years, and she smokes with the window up, and you like her very much. In the first week she called you Khan, and told you to get your feet off her dashboard.',
      'Then it was egch, older sister, though she’s got twenty years on you.',
      'This morning you put your feet up on the dashboard. She looks at them, and she doesn’t say a thing.',
      'player: You hate it when I do that!',
      '“Put them where you like,” she says. “Ariun Baildan Daguulagch.”',
      'It takes her a long time to say. She’s been practicing it.',
      { choice: [
        { text: '“Call me Khan!”', do: { m: { stress: 4 } },
          then: ['“I couldn’t,” she says, and she’s horrified.', 'player: You called me an idiot on Thursday!', 'She pulls over. She gets out, and she kneels down in the road in front of the headlights, and she’s crying so hard that you have to help her back up.'] },
        { text: 'Let her say it.', do: here(3), eejee: 'darley', words: ['It’s your name.', 'Let her.', 'You earned it.'],
          then: ['It’s nice to hear. You leave your feet where they are, but it isn’t as comfortable as it was.', 'She’s stopped smoking in the van, too. You tell her that you never minded, and she says of course.'] },
      ] },
      'She opens your door for you after that, and she looks at the ground when she does it.',
    ],
  },
  {
    id: 'khan.war.t.ticker', priority: 38, when: { all: [since(4), STANDS('tracen')] },
    title: 'THE TICKER', sub: 'A television in a bus station',
    beats: [
      'There’s a television bolted up over the ticket window. You’re on it.',
      'It’s a bad picture. Your mouth’s open, and you look about twelve. The words are going by underneath.',
      sys('… followers of the runaway Tracen runner Agnes Khan now said to number 200,000 …'),
      sys('… URA calls on families to keep daughters at home until the situation is clear …'),
      sys('… church of the three goddesses in Fuchū denies any link to the girl and asks for calm …'),
      { if: FROM('church'), then: ['player: Denies! She gave me her breakfast!'], else: ['player: Denies! She knows me!'] },
      sys('… and in Nakayama, Sunday’s card goes ahead, going good to firm …'),
      'A man’s eating noodles under the screen. He has a yellow string tied around his wrist. They’ve all started to wear one, for Eejee’s light.',
      'stranger: She’s taller than that. I’ve seen her.',
      'player: You have?',
      'stranger: She’s over two meters, and she doesn’t blink.',
      'You’re sitting right beside him with your chin at about the height of his elbow. He offers you an egg, and you eat it.',
      { if: LOVER('luft'), then: [{ if: FREE('luft'), then: [
        'They’ve found a photograph with Lüft in it, next to you at the fence at Fuchū. They’ve drawn a ring around you and cut her off at the ear.',
      ] }] },
    ],
  },
  {
    id: 'khan.war.t.roads', priority: 39, when: since(3),
    title: 'THREE ROADS', sub: 'Asleep, somewhere in the back of the van',
    beats: [
      { fx: 'dream', on: true },
      'You’re on the hill again. The snow’s gone from it, and there are three roads down.',
      'darley: Go on! Have a look. You can see to the end of all of them from up here.',
      'On the first one you’re an old woman, and you’re fat. Somebody’s shouting your name from a kitchen to come and eat, and the three churches in the valley have fallen down. There are swallows in one of them.',
      'darley: That’s if you go home.',
      'On the second road you’re lying in a street in the rain, and there are so many people walking behind you that the end of them goes over the edge of the world.',
      'darley: That one works. It’s just not very nice for you.',
      'player: What about the third?',
      'She points. It’s very narrow, and there’s only a bit of it that you can see. You’re walking on it, and you’re walking on something soft.',
      'darley: There’s one way through, little lamb, and it’s about as wide as you are.',
      'player: Who is it that is shouting? On the first road?',
      'Darley looks. She squints, and she puts her hand up against the sun.',
      'darley: Couldn’t say. I never watch that one.',
      { fx: 'dream', on: false },
      { do: { stats: { willpower: 6 }, m: { stress: 3 } } },
      'You wake up hungry. The driver’s got the radio on low, and she tells you what day it is.',
      'You know what she’s going to say before she says it. It’s Wednesday.',
    ],
  },
  {
    id: 'khan.war.t.mail', priority: 58, when: { all: [FROM('214'), LOVER('luft'), FREE('luft'), since(1), until(2005, 0)] },
    title: '31 NEW MESSAGES', sub: 'Your keitai',
    beats: [
      'Your keitai has been in the bottom of the bag since the first morning. You plug it in at a gas station, and it shakes itself right off the counter.',
      'They’re all from Lüft.',
      '~ “Did you go to the one by the station”',
      '~ “They have the blue one at the gate dude”',
      '~ “Khan”',
      '~ “I’m not mad. Where are you”',
      '~ “You’re on TV”',
      { if: { all: [BOTH, { flag: 'zWithKhan' }] }, then: [{ if: COUPLE, then: ['~ “She left me her hat. She’ll be freezing. Khan, where is she”'], else: ['~ “Is Zange with you? Is she warm enough”'] }] },
      '~ “Your drum’s gone so I guess you planned it. I looked for a note”',
      '~ “I slept till nine and it was horrible”',
      '~ “You don’t have to explain it. You can just come back and be loud”',
      'You sit down on a crate of engine oil and read them all from the start.',
      'eejee: ...',
      'Eejee’s over by the door. They’re waiting for you.',
      { choice: [
        { text: 'Write back. “I am well! Eat something!”', do: { bond: { luft: 3 }, m: { stress: 8 } },
          then: ['It goes with a small beep. She answers before you’ve put it down.', '~ “Come home”', 'You turn it off.'] },
        { text: 'Write “I will come for you.”', do: { rivalry: { luft: 4 }, bond: { luft: 2 }, flags: { war_promise: true } },
          then: ['You mean it lovingly. You look at it for a while after it’s gone.', 'She doesn’t answer that one.'] },
        { text: 'Leave it on the counter.', do: { bond: { luft: -4 }, m: { stress: 12 } }, eejee: 'byerley', words: ['Leave it.', 'It weighs you down.', 'On your feet.'],
          then: ['You’re forty kilometers down the road before you say anything.', 'player: Did we bring any milk?', 'The driver thinks that it’s for the offering. She finds you some.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.zange', priority: 42, when: { all: [{ flag: 'zWithKhan' }, FREE('zange'), since(4)] },
    title: 'THE BUCKET', sub: 'Behind the van',
    beats: [
      'Zange washes the boots at night. There are a lot of them. She has a bucket and a brush, and she does them all in pairs and lines them up by size.',
      'zange: This one is not from us.',
      'She’s holding a small brown shoe with a buckle on it.',
      'player: Where did you find it?',
      'zange: In the road. After. I look for the other one also, but it was dark.',
      'You sit down next to her. She’s got her sleeves rolled up, and her hands are red from the water.',
      { if: LOVER('zange'), then: ['She leans on you while she scrubs. She’s been so quiet since you left, and you’ve been so busy.'] },
      'zange: At the small school they say, is for the house. Then I do it, and I don’t ask. Now is for goddess.',
      'player: It is completely different!',
      'zange: Yes?',
      'player: Yes! The house wanted a race! They want everyone to be happy!',
      'She thinks about it hard. You can see her trying.',
      'zange: Okay.',
      'She washes the small shoe too, and she puts it at the end of the row, where a second one would fit.',
    ],
  },
  {
    id: 'khan.war.t.fuchu', priority: 36, when: since(5),
    title: 'A LETTER FROM FUCHŪ', sub: 'From the priestess',
    beats: [
      'The priestess writes on the backs of old hymn sheets, because she never wastes paper.',
      '~ “Khan. There are 400 people here. The church holds 30. They sleep in the road, and the neighbors have been very patient. I’ve asked them to go home, and they tell me that I’m testing them.”',
      '~ “They’ve taken down the tin roof to put up a gold one. It isn’t gold. It’s paint, and it’s started raining in.”',
      '~ “Come and tell them to stop. They’ll listen to you. I’m not angry. Are you sleeping?”',
      'player: A gold roof!',
      'You’re so happy for her. That roof leaked on your head for years.',
      { choice: [
        { text: 'Send money for the roof.', do: { bond: { priestess: 2 }, fn: faith('japan', 3) },
          then: ['You send it with two men who have yellow strings on. She writes back that the men have stayed, and that they’re standing on each side of her when she prays.'] },
        { text: 'Write “Be patient with them!”', do: { bond: { priestess: -3 } },
          then: ['She doesn’t waste any paper on answering.'] },
        { text: 'Write to the 400 and tell them to go home.', do: { bond: { priestess: 6 }, fn: faith('japan', -3) },
          then: ['They read your letter out loud in the road. Then they frame it. There are 900 of them the week after.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.present', priority: 45, when: { all: [since(4), FAITH(18)] },
    title: 'A PRESENT', sub: 'The morning after',
    beats: [
      'There was a man on the radio last night. He does voices. He did yours, and he did you praying, with a goat in the background, and the driver turned it off.',
      'player: Turn it back on! I hope that somebody cuts his tongue out! I hope that they feed it to a dog!',
      'You’ve always talked like that. You’ve said worse than that to Lüft over breakfast, and she’d tell you to pass the rice.',
      '--',
      'In the morning there’s a box on the step of the van. It used to have shoes in it. Someone’s tied it up with yellow string, and they’ve made a very nice bow.',
      { choice: [
        { text: 'Open it.', then: [
          'There’s a cloth on top, folded in four. You unfold it.',
          'It’s a lot smaller than you’d think. It’s gray, and it’s curled up at the end.',
          'You put the lid back on.',
        ] },
        { text: 'Ask the driver what it is.', then: [
          'She takes the lid off and looks for you. She puts it back on, and she holds the box against her chest with both arms.',
          '“It’s what you asked for,” she says.',
        ] },
      ] },
      'There are about twenty of them standing by the fence. They’re shy. They look like the first-years do when they’ve baked something.',
      'stranger: We couldn’t find a dog, Ariun Baildan Daguulagch. We’re sorry about that.',
      'eejee: ..!',
      'Eejee’s delighted. They say that you’ve never been listened to like this in your life.',
      { choice: [
        { text: 'Thank them.', do: [here(5), hot(3), { flags: { war_box: 'thanked' } }], eejee: 'byerley', words: ['Thank them.', 'They obeyed.', 'Don’t waste it.'],
          then: ['They hug each other. One of them asks if you’d mind saying another one.'] },
        { text: '“I did not mean it.”', do: [here(-3), { flags: { war_box: 'sorry' }, m: { stress: 10 } }],
          then: ['They look at one another. You can see them working it out.', 'stranger: She’s testing us.', 'They nod. They’ve all got it now, and they’re so relieved.'] },
        { text: 'Say nothing.', do: { m: { stress: 14 }, flags: { war_box: 'silent' } },
          then: ['You go back in the van and shut the door. They stay by the fence all day in case there’s anything else.'] },
      ] },
      'You don’t talk much for the rest of the week. You’re trying to remember everything you’ve said since you left.',
    ],
  },
  {
    id: 'khan.war.t.pills', priority: 44, when: { all: [since(7), { not: FROM('steppe') }] },
    title: 'EIGHTY-ONE', sub: 'On the road at night',
    beats: [
      'The old woman from Fuchū has been with you for months. She sews buttons on for people. She’s told you about both of her husbands, and she likes the second one better.',
      'Tonight she knocks on the window behind your seat.',
      'pilgrim: Khan, dear. I left my heart pills on the sink at the last place. It’s only forty minutes back.',
      'There are 5,000 people waiting for you in the next town, and they’ve been standing since noon.',
      { choice: [
        { text: 'Turn around.', do: [here(-4), { flags: { war_pills: 'back' }, bond: { priestess: 2 } }],
          then: [
            'You turn the van around. She’s mortified, and she says sorry the entire way. The pills are right there beside the tap in their little plastic week.',
            'You’re three hours late. Two men from the crowd had an argument about why you hadn’t come, and one of them’s dead when you get there. They’ve put a blanket on him, so that you wouldn’t be upset.',
            'pilgrim: Well, I feel awful now.',
          ] },
        { text: 'Tell her it can wait until morning.', do: [here(3), { flags: { war_pills: 'wait' }, m: { stress: 6 } }], eejee: 'darley', words: ['They’re waiting.', 'She’ll be fine.', 'Drive.'],
          then: [
            'pilgrim: Of course, dear. You’ve got your people.',
            'You preach until one in the morning, and it’s the best you’ve ever done. When you get back to the van she’s sitting up with a coat in her lap, and the needle’s still in it.',
            'You sit down next to her and tell her how it went. You’ve told her nearly all of it before you take her hand.',
            '--',
            'They carry her through the town on a door. They call her the first saint of the war, and they say that she chose it. You heard her ask twice.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.baby', priority: 34, when: { all: [since(6), FAITH(20)] },
    title: 'KHAN', sub: 'A village hall',
    beats: [
      'A woman holds a baby up to you over the heads of the others. She’s only just had it. She’s still got the hospital band on.',
      'stranger: We’ve named her for you!',
      'player: You have called her Agnes?',
      'stranger: Khan!',
      'There are three more of them in the hall this evening, all called Khan. Somebody’s lined them up on a table for you, on a blanket, and one of them’s sneezing.',
      'You love babies. You tell this one that she’s a fat little sausage, and she grabs your rosary and won’t let go.',
      'stranger: What should I tell her about you? When she’s big?',
      { choice: [
        { text: '“That I was last in my class!”', do: here(3),
          then: ['She laughs, and then she sees that you mean it. She promises you that she won’t repeat it to anyone.'] },
        { text: '“Tell her to run.”', do: here(3), eejee: 'darley',
          then: ['stranger: She will. She’ll run for you. They’ll all run for you.', 'She says it very seriously. She’s looking at the four of them on the blanket.'] },
        { text: '“Call her something else.”', do: [here(-2), { m: { stress: 5 } }],
          then: ['Her face falls. She’s holding the baby out a bit farther from her body than she was before.', 'stranger: Is something wrong with her?', 'You say no. You say it four or five times, but she’s already looking at it differently.'] },
      ] },
      'The mother’s about your age. You ask where the father is, and she says he’s with you. She says it proudly, and you’ve no idea who she means.',
    ],
  },
  {
    id: 'khan.war.t.tape', priority: 34, when: { all: [since(6), FAITH(22)] },
    title: 'THE CASSETTE', sub: 'A gas station',
    beats: [
      'They’re selling you by the till, between the chewing gum and the maps. It’s a cassette with your face on it. You’re drawn with much better hair.',
      'player: I never made a cassette!',
      'The driver puts it in. It’s a man’s voice, and he’s good. He sounds like he’s got a glass of water next to him.',
      '~ “And she said to the runner, give me your feet. And the runner gave them.”',
      'player: What?',
      '~ “And she said, whoever sells a seat to watch a daughter run, let him never sit again.”',
      'You did say something about seats. You said that they pay to watch girls run, and they won’t even run for a bus themselves. People laughed.',
      'The man at the till can’t stand up properly. He’s holding on to the counter, and there’s a crutch behind him. He used to have a betting slip machine, and you can see the marks on the floor where it was.',
      { choice: [
        { text: 'Tell him who you are.', do: [here(2), { m: { stress: 5 } }],
          then: ['He looks at you, and he looks at the picture on the cassette.', 'stranger: You’re much shorter.', 'player: Who did that to your legs?', 'He tells you that you did. He isn’t angry about it. He asks you to sign the box.'] },
        { text: 'Buy it.', do: { m: { money: -900 } },
          then: ['You listen to it all the way to the border. By the second side you’re not sure anymore which parts you said, and some of it’s really beautiful.'] },
        { text: 'Tell the driver to find the man with the voice.', do: [here(2), hot(-3)], eejee: 'byerley',
          then: ['They find him. He’s a schoolteacher, and he’s never met you. He’s made eleven more, and there are 40,000 of each.', 'You tell him to stop. He says of course, and he asks if you’d mind saying it into the machine.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.light', priority: 33, when: { all: [since(5), FAITH(20)] },
    title: 'THE CORNER', sub: 'A back room, before you go on',
    beats: [
      'You’re waiting to go on, and Eejee’s by the door. They’re very yellow tonight, and they’re warm all down your left side.',
      'eejee: ..?',
      'They want to know if you’ve eaten. You say yes, a sausage.',
      'The people in the room have gone still. One of them’s got her hand over her mouth.',
      'stranger: Are they here? Are they here now?',
      'player: Yes! Of course!',
      'stranger: I can see them.',
      'You’ve waited since you were six for someone to say that to you. Your heart’s going so hard that you have to hold on to the table.',
      'stranger: They’re so bright..!',
      'Then the others can see them too. They’re all crying, and they’re pointing, and they’re all pointing at the corner by the window.',
      'eejee: ...',
      'Eejee’s by the door.',
      { choice: [
        { text: '“Yes. That is them.”', do: [here(4), { bond: { eejee: -3 }, m: { stress: 6 } }],
          then: ['They kneel down to the corner. There’s a coat rack in it. You stand there with your back to the door, and your left side goes a bit cold.'] },
        { text: '“They are over here.”', do: [here(-2), { bond: { eejee: 5 } }],
          then: ['All of their heads turn around at the same time. It takes them about a second to see them there, too.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.jars', priority: 30, when: { all: [since(8), FAITH(26)] },
    title: 'THE SHELF', sub: 'Someone’s spare room',
    beats: [
      'You’re looking for a towel, and you open the wrong cupboard.',
      'It’s full of jam jars, in rows. They’ve been labeled with your label maker. You’ve been looking for that for weeks.',
      'HAIR, WEEK 6. HAIR, WEEK 7. BATH, BLESSED. There’s one that says TOOTH, and you check with your tongue, and it’s the one you lost on a frozen dumpling.',
      'There’s a jar at the back with no date. It says CRIED ON.',
      'player: What is this?!',
      'The woman whose house it is comes running with her apron on. She’s mortified. You think that it’s because of the jars, but she’s only upset that you’ve seen the dust.',
      'stranger: They’re not for selling! I’d never sell you. They’re for after.',
      'player: After what?',
      'She looks at you. She’s very fond of you, and she’s made up the good bed.',
      'stranger: You know. After.',
      { choice: [
        { text: 'Take your label maker back.', then: ['She gives it to you wrapped in a clean cloth. It’s got a label on it that says HERS.', 'You sit on the good bed that night and print your own name out, over and over, until the tape’s gone.'] },
        { text: 'Give her some hair for this week.', do: here(4), eejee: 'godolphin',
          then: ['You cut it yourself. She has the jar ready.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.konig', priority: 37, when: { all: [since(6), { notFlag: 'fell_bayern' }] },
    title: 'A LETTER FROM BAVARIA', sub: 'Königsstätten Bayern',
    beats: [
      'It’s on thick paper with a blue seal, and it’s four lines long.',
      '~ “Khan. You have said in public that my house will fall. If you have something to say to it, come to the gate and say it to me. I will be standing there. I will not bring anybody with me. Zugzwang König.”',
      { if: until(2005, 0), then: ['You look at the stamp. She’s supposed to be in Room 216 until December, and she’s left Tracen and gone home to hold the house.'] },
      'player: Why is she not frightened of me?',
      'The driver doesn’t know. You read it again. There’s no insult in it. You turn it over in case the insult’s on the back.',
      { if: { flag: 'beat_konig' }, then: ['You had her beaten, too. You stood at the rail and watched it, and she shook hands afterward.'] },
      'König’s never prayed in her life. She gets up at half past four, she does everything properly, and she’s kind to her horrible family, and she does it all for a building.',
      { if: WITH('luft'), then: [
        'Lüft reads it over your shoulder.',
        'luft: She means it. She’ll be out there by herself, like an idiot.',
        'player: Good. Then it will be short.',
        'luft: That’s my sister, Khan.',
        'You tell her that you know that.',
      ] },
      { choice: [
        { text: 'Write back. “I will come when it suits the goddesses.”', do: { fn: danger(2) },
          then: ['You don’t put an exclamation mark on it. You never have, with her.', 'She answers by return. “Then I will stand there every morning.”'] },
        { text: 'Burn it.', do: { m: { stress: -3 } },
          then: ['It’s such good paper that it takes three matches.'] },
      ] },
      'You hear that she does stand there. It’s at half past four, for an hour, in all weathers, and she’s got a chair for the gatekeeper but she won’t use it herself.',
    ],
  },
  {
    id: 'khan.war.t.mow', priority: 32, when: since(6),
    title: 'CHANNEL NINE', sub: 'Live from Kentucky',
    beats: [
      'Man O’ War’s on television in a white fur coat. They’ve asked her about you, since you were at school together.',
      'manowar: Okay, so. I knew her, right? She used to sing in the shower. She’d sing the whole damn thing, all the verses, and we’d all be out in the hall like, girl, I’ve got shampoo in my eyes!',
      'reporter: And what would you say to her now?',
      'She laughs, and then she stops. You can see her looking for the camera.',
      'manowar: Dude, what the fuck are you doing?',
      'reporter: We’re live, Miss War.',
      'manowar: I don’t care! There’s a guy who did our lights. He ran the scoreboard, he had like, two little kids, and they pulled him off the ladder! He didn’t even like racing! What did he do to you?!',
      'manowar: You held my hair back when I was sick that one time. You were so fucking nice about it. Just stop, okay? Just say you’re sorry and stop..!',
      'There’s mascara all the way down to her chin. They cut to a commercial for tires.',
      'player: I do not remember a man on a ladder.',
      'The driver says there’ve been a few.',
      { choice: [
        { text: '“Leave her alone. She is only loud.”', do: { fn: faith('kentucky', -2) },
          then: ['She’s on again the week after, and the week after that. Then the channel says that she’s taking a break. You did say to leave her alone, and you say it again, and they promise you that they are.'] },
        { text: '“She should be quiet now.”', do: [{ fn: faith('kentucky', 6) }, hot(3)], eejee: 'byerley',
          then: ['By Friday there’s no Channel Nine. They took the tower down with a tractor. You ask what happened to her, and they say she’s very quiet.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.rosebud', priority: 31, when: { all: [since(5), { any: [{ flag: 'rosebudEnd', eq: 'won' }, { flag: 'sunriseEnd', eq: 'won' }] }] },
    title: 'THE ONE WHO WON', sub: 'In the line to see you',
    beats: [
      (ctx) => {
        const id = F(ctx).rosebudEnd === 'won' ? 'rosebud' : 'sunrise';
        const n = ctx.game.name(id);
        return [
          `You’re blessing people in a school corridor, and the next one in the line is ${n}.`,
          'She’s cut her hair off. She’s got a yellow string on, tied in a double knot.',
          'player: You won! I made you win!',
          `${id}: Yeah. You did.`,
          'You’re thrilled to see her. You called this girl a lame cow every day for months, and she won her G1 because of it, and she spat at you in the tunnel afterward.',
          `${id}: I hated you so much. It’s the best I ever ran.`,
          `${id}: I’ve been trying to get it back. I got a job, and I got a dog. I couldn’t hate anybody that much again. It’s all kind of nothing.`,
          'player: And so you have come to the goddesses!',
          `${id}: I came for you. Could you say something? Like you used to?`,
          { choice: [
            { text: 'Tell her she’s a lame cow.', do: here(3),
              then: [`Her eyes fill up. She stands up straighter than she has since she came in.`, `${id}: Thank you.`, 'She gets back in at the end of the line.'] },
            { text: 'Tell her that you’re proud of her.', do: { m: { stress: 6 } },
              then: [`${id}: Oh.`, 'She waits a bit longer in case there’s anything else. Then she thanks you politely and goes home to her dog.'] },
          ] },
        ];
      },
    ],
  },
  {
    id: 'khan.war.t.oath', priority: 35, when: { all: [since(5), { flag: 'oath' }, { fn: (ctx) => !F(ctx)[`judge_${F(ctx).oath}`] }] },
    title: 'THE ONE YOU SWORE', sub: 'A page out of a racing paper',
    beats: [
      (ctx) => {
        const id = F(ctx).oath;
        const n = ctx.game.name(id);
        const best = F(ctx).oathBest;
        return [
          `Someone’s sent you a page out of a racing paper, from before they stopped printing it. ${n} pulled up in her last start. They’ve asked her about it.`,
          best && best <= 30 ? `You got her as high as number ${best} in the world. It says 60 here.` : 'You meant to get her to the top of the world. It says 211 here.',
          '~ “I don’t know. I come out of the gate, and I listen for her, and there’s nobody there.”',
          '~ “She made my life hell. Don’t print that I miss it.”',
          'They printed it.',
          'You cut her picture out and put it in with the statues. You swore her to the goddesses, and you didn’t finish. Darley says that it doesn’t matter now.',
          id === 'luft' && ctx.game.bond('luft').rstage >= 3 ? 'She’s sitting on the grass in the picture with her hands over her ears. There’s no crowd in it. She used to do that when she wanted you to come over.' : 'She’s sitting on the grass in the picture, and she’s looking back over her shoulder at the empty track.',
        ];
      },
      { do: { m: { stress: 5 } }, silent: true },
    ],
  },
  {
    id: 'khan.war.t.knife', priority: 48, when: { all: [since(6), { flag: 'warDanger', gte: 50 }] },
    title: 'THE LINE', sub: 'People waiting to be blessed',
    beats: [
      'You knew about this one. You saw it on Sunday with your eyes shut. She’ll be the ninth in the line, and she’ll have a green coat on.',
      'You bless eight people. You’re not even nervous, which is strange.',
      'The ninth one has a green coat on. She’s about fifty, and she has a kitchen knife up her sleeve with the price still stuck to it.',
      'player: Good evening! It will be your left hand.',
      'She stops. She’s been crying for so long that her face has gone a funny shape.',
      'stranger: My son worked in the ticket office.',
      'player: Which one?',
      'stranger: What do you mean, which one? He’s got a name.',
      'She tells you his name. You’ve never heard it. The guards have got hold of her by now, and one of them’s bent her arm up the wrong way, and the knife’s on the floor with its little orange sticker.',
      { choice: [
        { text: '“Let her go home.”', do: [here(3), { flags: { war_mother: 'home' } }],
          then: ['You mean it, and they let go of her. She picks up her bag. She walks out through six hundred people, and they all make way for her.', 'You find out in the morning that she didn’t get as far as the bus. You’d told them to let her go, and they had.'] },
        { text: 'Let her do it.', do: [hot(8), { flags: { war_mother: 'cut' }, m: { energy: -20 }, stats: { willpower: 10 } }], eejee: 'darley', words: ['Let her.', 'It won’t kill you.', 'They’ll never forget it.'],
          then: ['You pick the knife up and give it to her, handle first. The room goes silent.', 'She does it. It goes in under your collarbone, and it’s cold, and then she lets go of it as though it’s hot.', 'You stay standing, because you saw that part as well. When you look up, six hundred people are on their faces on the floor, and she’s the only one who’s still looking at you.'] },
        { text: '“Take her outside.”', do: [here(2), hot(-6), { flags: { war_mother: 'out' } }],
          then: ['They take her outside. She doesn’t shout. She just keeps saying his name to them, one after the other, in case one of them knew him.', 'You bless the tenth.'] },
      ] },
      'You try to say the name again that night when you’re praying. You had it a minute ago.',
    ],
  },
  {
    id: 'khan.war.t.tomorrow', priority: 29, when: { all: [since(9), { any: [FELL(1), FAITH(30)] }] },
    title: 'TOMORROW', sub: 'Breakfast',
    beats: [
      'You know that the driver’s going to spill the tea, so you’ve moved your sleeve.',
      'She spills the tea.',
      'It’s been like this for a month. You see the day the night before, all of it, and then you get up and it happens. You’ve stopped being surprised by weather. You laughed at a joke yesterday before he’d told it, and he cried, and they’ve put that on the cassettes.',
      'darley: It’s good, isn’t it? No more waiting!',
      'She comes in the daytime now. She’s sitting on the counter by the sink, all red, eating your toast.',
      'player: I had the toast last night, too.',
      'darley: So?',
      'player: So I am not hungry.',
      'You used to love breakfast. You’d hold the bowl up to your face with both hands and burn your tongue.',
      { choice: [
        { text: 'Ask her to leave you one day.', do: { m: { stress: -6 } },
          then: ['darley: Which one?', 'player: Any of them! A Tuesday.', 'She licks the jam off her thumb and thinks about it.', 'darley: Okay! Next Tuesday. I won’t look, and you won’t look.', 'On Tuesday it rains, and you get lost, and a dog bites you. It’s the best day you’ve had all year.'] },
        { text: 'Eat the toast.', do: { stats: { intelligence: 8 } }, eejee: 'darley',
          then: ['It’s exactly the toast you thought it would be.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.run', priority: 30, when: { all: [since(8), FELL(1)] },
    title: 'LAST TO FIRST', sub: 'Two in the morning',
    beats: [
      'You haven’t run in months. You climb out of the window in your socks, and you find a road.',
      'It’s cold, and there’s a bit of a moon. You start slowly because of your left knee. Then it stops hurting, and you go.',
      'There’s no field to come through, so you make one up. You put Lüft on the rail and Flight on her shoulder, and König miles out in front. You pass them one after another down a dirt road, and you beat König by a head, and you scream so loudly that a light goes on in a farmhouse.',
      'player: Did you see that?! Did anybody see that?!',
      'You turn around with your arms up.',
      'There are three guards behind you. They must have started when you did. Two of them are bent over with their hands on their knees, and the third one’s sitting down in the road.',
      'player: Go back to bed! I was only running!',
      'stranger: We’re not… allowed… to lose sight of you.',
      'The one in the road coughs into his glove, and he looks at what’s in the glove. He’s fifty at least. He’s run five kilometers in work boots at the pace of a G1.',
      'stranger: You were beautiful, Ariun Baildan Daguulagch.',
      { do: { m: { stress: -8 }, stats: { speed: 6 } } },
      'You walk back so that they can keep up. You don’t go out of the window again, because of them.',
    ],
  },
  {
    id: 'khan.war.t.last', priority: 28, when: { all: [since(7), FAITH(28)] },
    title: 'THE CHILDREN’S RACE', sub: 'A field with flags in it',
    beats: [
      'They’ve put on a race for you. It’s for the little ones, the under-tens, 500 meters over grass, and they’ve all got yellow string on.',
      'You love this. Where you grew up, the last one home gets a song. The grown-ups sing it to her, about how she’ll be first the year after, and she gets a sweet. You got that song every year until you were nine.',
      'They come around the flag in a big squealing lump. There’s one a long way back. She’s five or so, and she’s got a stitch, and she’s holding her side and running anyway.',
      'You’re up on your feet.',
      'player: Come on! Come on, you fat little dumpling! You are nearly there!',
      'She gets there. You start the song, and you’re the only one singing.',
      'The others have all taken a step back from her. It’s the children who’ve done it. They’ve left a circle of grass around her, and she’s standing in the middle with her head down, and she knows where to stand.',
      'player: Why does she not get the song?',
      'stranger: You said that the last ones hold back the rest.',
      'You did say that. It was about the URA.',
      { choice: [
        { text: 'Go and pick her up.', do: [here(2), { m: { stress: 5 } }],
          then: ['You put her on your shoulders and sing it to her yourself, all four verses. She doesn’t know what you’re doing. She holds on to your ears, and you can feel her shaking right down your neck.'] },
        { text: 'Give the winner her ribbon.', do: here(4), eejee: 'byerley',
          then: ['The winner’s seven. She thanks you, and she looks over at the circle.', 'stranger: That’s her sister.', 'She doesn’t wave to her.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.list', priority: 32, when: { all: [since(7), FELL(1)] },
    title: 'THE LIST', sub: 'Half past eleven at night',
    beats: [
      'There’s a list now. It comes in the evening, after you’ve eaten, and you put your name at the bottom of it. It’s four pages tonight.',
      'It’s the people who’ve been asked twice.',
      'You did read them, at the beginning. You prayed for each one by name, and it took until sunrise, and you fell asleep in your soup.',
      'stranger: It’s only the bottom, Ariun Baildan Daguulagch. You’ve got a long day.',
      { choice: [
        { text: 'Read it.', do: { m: { energy: -14, stress: 10 }, stats: { willpower: 6 } },
          then: [
            'They’re in alphabetical order. There’s a dentist. There’s a man who made the bells for the starting gates, and two sisters with the same birthday.',
            'On page three there’s a woman of 71 who kept a betting shop, and somebody’s written next to her in pencil that she’s asked for her glasses.',
            'You cross off the ones that you can’t stand to leave on. It’s nine names. In the morning there are nine new ones on it, because the form has two hundred lines.',
          ] },
        { text: 'Sign it.', do: here(3), eejee: 'byerley', words: ['Sign.', 'It’s late.', 'They were asked twice.'],
          then: ['You’ve got a lovely signature. You practiced it for autographs, for when you’d won something.', 'You sleep well. The man blows on the ink before he folds it.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.fuchu2', priority: 41, when: { all: [since(12), { seen: 'khan.war.t.fuchu' }, FAITH(24)] },
    title: 'THE GOLD ROOF', sub: 'News from Fuchū',
    beats: [
      'A man’s come from the church in Fuchū with good news. He’s very neat. He has a folder.',
      'stranger: The former priestess was hiding people under the floor.',
      'player: What people?',
      'stranger: Two trainers. A steward, and the steward’s mother. She’d put a stove down there for them.',
      'You know that floor. There’s a loose board by the stove, and she keeps the sugar under it so that the old women won’t find it.',
      'player: And what did she say?',
      'He looks it up.',
      'stranger: She said, “They were cold.”',
      'He turns the page. He tells you that the congregation judged her themselves, so as not to bother you with it. He tells you how they did it. It has the new roof in it, and a rope.',
      { do: { m: { stress: 15 } }, silent: true },
      { if: FROM('church'), then: ['You have to sit down. She gave you her breakfast. She sat up with you for four nights when you had the flu, and she told you off the entire time.'], else: ['You have to sit down. She sat up with you for four nights when you had the flu, and she told you off the entire time.'] },
      'eejee: ...',
      'Eejee’s gone very small. They’re behind you, where you can’t see them properly.',
      { choice: [
        { text: '“Who told you to do that?”', do: [here(-3), { m: { stress: 8 } }],
          then: ['He’s confused. He goes back through the folder, and he finds it, and he turns it around so that you can read it. It’s from the second week. It says, “Whoever hides the enemies of the three is one.”', 'It’s in quotation marks. You were shouting at a goalkeeper.'] },
        { text: '“She was a good woman.”', do: here(2),
          then: ['stranger: She was. She was no trouble at all.', 'He writes that down as well. You find out later that they’ve put it on the wall there, under the roof, and it says that you forgave her.'] },
        { text: 'Ask what happened to the stove.', then: ['stranger: The stove?', 'He doesn’t have anything about the stove. He says that he’ll find out for you, and he writes to you about it every week after that, for months.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.photo', priority: 33, when: { all: [since(9), FELL(2)] },
    title: 'THE PHOTOGRAPH', sub: 'Outside Mörön',
    beats: [
      'Emee can’t read the newspapers, but she likes the pictures. She cuts the ones with you in them out and sticks them to the lattice by the stove.',
      'There’s a new one up. It’s from the last house. You’re standing in front in your good del with your fist in the air, and behind you there’s a roof with no middle in it.',
      'player: It is a good one of me!',
      'Emee doesn’t answer. She’s standing with her nose nearly touching it. She isn’t looking at you, she’s looking at the roof.',
      'emee: Who lived there?',
      'player: Heretics, Emee.',
      'emee: How many?',
      'You tell her you don’t know. You say that you weren’t the one who counted.',
      'She takes it down. She pulls the pins out one at a time and puts them in the dish. Then she opens the stove and lays the photograph in it, with your face down.',
      { do: { bond: { emee: -8 }, m: { stress: 12 } } },
      'She sits outside with the goats until it’s dark. It’s the first night in your life that she hasn’t told you to eat.',
    ],
  },
  {
    id: 'khan.war.t.sea', priority: 34, when: { all: [since(9), FELL(1)] },
    title: 'THE SECOND', sub: 'Asleep',
    beats: [
      { fx: 'dream', on: true },
      'You’re on a beach at night, and the blue one is sitting in the shallow part with her skirt wet. She has a cat inside her jacket. You can see its ears.',
      'godolphin: You haven’t come to see me in such a long time.',
      'player: I have been winning!',
      'godolphin: I know. I hear them all. They pray to me at the end, mostly. They ask for their mothers.',
      'You sit down in the water next to her. It’s warm.',
      'godolphin: Tell me who did your hair.',
      'You touch it. You’d forgotten about it. It hasn’t been washed in nine days.',
      'player: Nobody did it.',
      'godolphin: Who told you that you looked tired?',
      'player: They would not dare!',
      'godolphin: No.',
      'She doesn’t say it nastily. She gives you the cat to hold. It’s heavy, and it goes straight to sleep on your arm.',
      'player: Are you angry with me?',
      'godolphin: I asked for you as well, Khan. We all three did. I’d have liked you to be loved. My sister wanted you to be followed, and she’s the eldest.',
      'She says it the way you’d talk about who got the window seat.',
      { fx: 'dream', on: false },
      { do: { m: { stress: -6, gGodolphin: 2 } } },
      'When you wake up your arm’s asleep.',
    ],
  },
  {
    id: 'khan.war.t.drill', priority: 27, when: { all: [since(8), FELL(1)] },
    title: 'INSPECTION', sub: 'Asleep',
    beats: [
      { fx: 'dream', on: true },
      'The amber one has them drawn up in rows on a plain. They’re the ones who’ve died for you. They go back so far that they turn into weather.',
      'byerley: Your army, greenhorn. Inspect it.',
      'You walk along the front with your hands behind your back. They look very smart. She’s made them all polish their boots.',
      'There’s the old man with the van that broke down. There are two girls from the kitchen. They’ve got their chins up, and they’re so proud that you’ve come.',
      { if: { flag: 'war_pills', eq: 'wait' }, then: ['pilgrim: Hello, dear! Did you find my pills?'] },
      'player: I did not know that it was so many.',
      'byerley: You didn’t ask. An officer asks.',
      'player: Would it have been fewer, if I had?',
      'Byerley fixes a boy’s collar for him. There’s a small white feather tucked in the band of her cap, and she thinks that you can’t see it.',
      'byerley: No.',
      { fx: 'dream', on: false },
      { do: { stats: { willpower: 8 }, m: { gByerley: 2 } } },
      'In the morning you ask for the number. It takes them two days to add it up, and you wish you’d asked before breakfast instead of after.',
    ],
  },
  {
    id: 'khan.war.t.sick', priority: 30, when: { all: [since(10), WINTER, { any: [FELL(2), FAITH(38)] }] },
    title: 'A DAY OFF', sub: 'Under the blankets',
    beats: [
      'You don’t get up today.',
      'You’re not ill. You heard them singing outside when you woke up, and you put the pillow over your head, and you thought about Lüft doing that, and then you didn’t want to get up.',
      'player: Tell them that I am sick.',
      'The driver goes out to tell them. It goes silent, and then there’s a sort of groan, and it goes on back and back through all of them until you can’t hear where it stops.',
      'They pray for your health. They do it out loud, in the snow, and they don’t stop at lunch.',
      'player: Tell them that I am better!',
      '“They won’t believe it unless they see you,” she says.',
      { choice: [
        { text: 'Go out to them.', do: here(4),
          then: ['You go out in your blanket, with your hair standing up. They scream until your ears ring.', 'You ask them all to please go home and get warm. They think it’s the kindest thing that’s ever been said to them, so they stay.'] },
        { text: 'Stay in bed.', do: [here(5), { m: { stress: -4, energy: 20 } }],
          then: ['You sleep, a bit. They sing for you for nine hours.', 'In the morning six of them want to show you their feet. The toes have gone black. They’re holding their socks in their hands, and they’re beaming at you, and they’d like you to say which one of them prayed the hardest.'] },
      ] },
    ],
  },
  {
    id: 'khan.war.t.ticker2', priority: 36, when: FELL(2),
    title: 'THE TICKER', sub: 'The only channel left in the hotel',
    beats: [
      (ctx) => {
        const f = F(ctx);
        const L = [];
        if (f.fell_bayern) L.push('… in Bavaria the bells of the Institute have been taken down and melted …');
        if (f.fell_versailles) L.push('… visitors to Versailles are asked to bring their own water …');
        if (f.fell_agnes) L.push('… Agnes Tachyon, researcher, is reported to have died in a laboratory fire in Chitose. No one from the family could be reached …');
        if (f.fell_tracen) L.push('… the former Director of Tracen Academy was found on Thursday. She was 41 kilometers from Fuchū, on foot, with a class of first-years. The first-years are well …');
        L.push('… Symboli Kris S, Tokai Teio and Fuji Kiseki have been added to the names read at Nakayama …');
        L.push('… there is no racing today …');
        return [
          'It’s a different reader. This one has a yellow string on, and she’s sitting up very straight.',
          ...L.map(sys),
          'player: Which Teio? The little one with the ponytail?',
          'There’s only the one. She used to run down the corridor and make somebody time it. You timed her once.',
          'You’d always thought that you’d be told about somebody like that. You thought that someone would come and knock.',
          sys('… and finally, a goose in Osaka has adopted a kitten …'),
          'They show the goose for a long time. You watch it to the end.',
        ];
      },
      { do: { m: { stress: 8 } }, silent: true },
    ],
  },
  {
    id: 'khan.war.t.eejee', priority: 28, when: { all: [since(8), { bond: 'eejee', gte: 40 }] },
    title: 'EEJEE', sub: 'After everyone’s gone',
    beats: [
      'You get an hour to yourself, so you spend it with Eejee. You split an orange with them. You always eat both halves, but you ask.',
      'eejee: ..!',
      'They’re so proud of you. They’ve been saying it all week.',
      'They’re bigger than they used to be. They were a bit of yellow in the corner of your eye when you were small, and you’d lose them if you turned your head too fast. Now they go right up to the ceiling, and you’ve got to squint.',
      'player: You have grown fat!',
      'eejee: ...',
      'They’re only like that because so many people are thinking about them.',
      'player: Do you remember when it was just us?',
      'Eejee’s light goes soft, and it comes all the way around you. It’s very warm. It’s always just you, they say. They don’t know who the others are.',
      { do: { bond: { eejee: 5 }, m: { stress: -10 } } },
      'You fall asleep sitting up. When you wake, the skin on that side of your face is pink, as though you’d been out in the sun.',
    ],
  },
  {
    id: 'khan.war.t.trade', priority: 26, when: { all: [since(9), FAITH(30)] },
    title: 'THE GOOD PART', sub: 'A town you’ve forgotten',
    beats: [
      'You came through here in the first month, and they had one doctor for nine villages. You’d told them to share.',
      'There’s a clinic now. There’s a school with a stove in it, and a woman with one leg is teaching thirty girls to read out of your cassette booklets. They’ve got soup going for anyone who wants it, and they won’t take your money.',
      'player: Who did all of this?',
      'stranger: You did!',
      'You go around twice. You try the soup. You’re so happy that you have to go behind the wall and have a cry.',
      'You ask who paid for the stove. They tell you it came out of the big house on the hill, with the beds and the piano, and that the family didn’t need it anymore.',
      { do: [here(4), { m: { stress: -12 } }] },
      'One of the girls reads to you. She does it with her finger under the words, and she gets stuck on ‘heretic,’ and the others all help her.',
    ],
  },
  {
    id: 'khan.war.t.december', priority: 70, when: from(2005, 20),
    title: 'THE HILL', sub: 'November 2005',
    beats: [
      { fx: 'dream', on: true },
      'You’re on the hill, and the snow’s come back.',
      'darley: Nearly there, little lamb! Can you see it?',
      'You can. It’s the city with the lamps on, and the woman on the roof with her bowl of milk. You’ve met her since. She used to have a husband.',
      { if: { fn: (ctx) => (F(ctx).warFaith || 0) >= 58 }, then: [
        'darley: Told you it was pretty.',
        'player: It is. It’s very pretty.',
        'There’s nobody in the streets, though. You look for the girls with no numbers on. Darley says that they’re all at prayers.',
      ], else: [
        'darley: It’s a bit thin on this side, isn’t it? You’ve got until the end of December.',
        'player: And if I am late?',
        'darley: Then I suppose it was some other girl.',
        'She says it cheerfully. She’s already looking down the hill at something.',
      ] },
      'player: You said you would carry me back.',
      'darley: Did I? When?',
      'She didn’t. You only thought so, because she carried you there.',
      { fx: 'dream', on: false },
      { do: { m: { stress: 6 } }, silent: true },
    ],
  },
].map((e) => ({ pool: 'war:turn', once: true, ...e }));

// ═════════════════════════ PREACHING ═════════════════════════
const pool = (name, list, extra = {}) => list.map((e) => ({ pool: `war:${name}`, card: false, cooldown: 14, ...extra, ...e, id: `khan.war.${e.id}` }));

const PREACH = pool('preach', [
  {
    id: 'p.field', title: 'A BEET FIELD',
    beats: [
      'There are four thousand people in a beet field, and the microphone’s broken. You climb up on the roof of the van and shout.',
      'player: Can you hear me at the back?!',
      'They can. You’ve been told off for your voice your entire life, and today it’s the only thing that works.',
      'player: I could not do long division until I was eleven! I was the stupidest girl in my school! The goddesses came to me anyway, and they will come to you, and you had better have some milk in!',
      'They laugh. Then a lot of them are crying, and you’re surprised, because you thought that was one of the funny ones.',
      'The van’s stuck in the mud after that, so they lift it out by hand with you still on the roof. A woman has her fingers under the wheel arch when it comes down. She holds the hand up to show you, and she’s smiling.',
      'You wave back at her. You’re starving, and somebody finds you a sausage.',
    ],
  },
  {
    id: 'p.shins', title: 'THE WHEELBARROW',
    beats: [
      'They bring you a runner in a wheelbarrow. She’s twenty. Her shins split in her last season, and she wants you to touch them.',
      'You don’t do miracles. You’ve told them that. But she’s looking at you, and there are nine hundred people holding their breath, so you get down and put your hands on her legs and pray as hard as you can.',
      'She stands up. She takes a step, and then another one, and the noise they make nearly knocks you over.',
      'You hear the click. You’re right next to her, so it’s only you who does.',
      { choice: [
        { text: '“Sit down now.”', do: [here(-3), { flags: { war_boot: 'sat' } }],
          then: ['She sits. The roar dies off, and her father looks at you as though you’d slapped her.', 'stranger: She was walking!', 'player: She was. That’s enough for one day.', 'You hold her foot still in your lap until somebody finds a splint. She’s asking you what she did wrong.'] },
        { text: 'Take her hands and walk with her.', do: [here(6), { flags: { war_boot: 'walked' } }], eejee: 'darley', words: ['Walk.', 'Look at her face!', 'They’re all watching.'],
          then: ['You walk backward and she walks toward you. She gets as far as the road. Her face is gray and it’s soaking wet, and she’s never been so happy.', 'They sing her all the way to the truck. She won’t race again, but she wasn’t going to anyway.'] },
      ] },
    ],
  },
  {
    id: 'p.trophy', title: 'THE CRATE',
    beats: [
      'You tell them that racing for money is a disease, and you ask them to bring you whatever they’ve got of it.',
      'You meant betting slips. You get those, and then they start to bring the rest. They bring shoes and rosettes, and framed photographs with the glass still in.',
      'A man puts a silver cup in the crate. It’s a small one, for a school sports day. He’s got a girl of about ten beside him, and her ears are flat against her head.',
      'player: Is that yours?',
      'She nods. She isn’t crying. She’s just watching which way up it goes in.',
      { choice: [
        { text: 'Give it back to her.', do: here(-1),
          then: ['She takes it, and she looks up at her father. He holds the crate open. She puts it in again herself, and she says sorry to you.'] },
        { text: 'Bless her for it.', do: here(3), eejee: 'byerley',
          then: ['You tell her that she’s braver than half of Tracen. She asks if she can still run at school. You say of course, and her father says that they’ll see.'] },
      ] },
    ],
  },
  {
    id: 'p.asked', title: 'A QUESTION FROM THE FLOOR',
    beats: [
      'A girl puts her hand up in the third row, like she’s in class.',
      'stranger: How do you know if it’s them talking, or if it’s you?',
      'Somebody hisses at her. You tell them to shut up. It’s a good question, and you’ve never been asked it before.',
      { choice: [
        { text: '“They are kinder than me.”', do: here(4),
          then: ['She writes it down. You think about it again in the van, and about what they’ve asked you to do this month, and you decide that you phrased it badly.'] },
        { text: '“I can’t always tell.”', do: here(3),
          then: ['It just comes out. You wait for them to get up and leave.', 'They’re moved. There’s an old man in the front with tears running into his moustache. “So humble,” he’s saying. “She won’t even say it.”'] },
        { text: '“It has never been me!”', do: here(4), eejee: 'darley',
          then: ['They stamp on the floor until the dust comes down. The girl’s still got her hand up. She has another one.'] },
      ] },
    ],
  },
  {
    id: 'p.rain', title: 'THE PARKING LOT',
    beats: [
      'You preach in a parking lot for an hour, and it goes really well. You finish at two, and you go in to have soup and a nap.',
      'At seven the driver wakes you up. It’s been pouring for hours.',
      '“They’re still out there,” she says.',
      'player: Why?',
      '“You didn’t say that they could go.”',
      'You go to the window. They’re all there, with their hoods up, standing in the same rows. There’s a woman near the front with a stroller, and she’s put her own coat over it.',
      { choice: [
        { text: 'Tell them to go home.', do: here(3),
          then: ['They go home. They thank you for it. You sit on the edge of the bath with your heart pounding, and you try to work out if you ever said it in the last place.'] },
        { text: 'Go out and sing with them.', do: [here(5), { m: { energy: -10 } }], eejee: 'godolphin',
          then: ['You sing until midnight. It’s wonderful, and you forget to say it again.'] },
      ] },
    ],
  },
  {
    id: 'p.lap', title: 'NO NUMBERS',
    beats: [
      'Afterward, some of them want to run. There’s a dirt track behind the hall, and about sixty girls and women, and a few of them haven’t run since they were at school.',
      'You take your boots off, too. There’s no starter and no gate. You all just go when you feel like it.',
      'You sit at the back, the way you like it. You come through them on the outside, and you pat them on the bottom as you go by, and you shout that they run like wet hens. They’re shrieking with laughter. A woman of seventy tries to trip you up.',
      'Someone wins. You’re never sure who.',
      'You all lie on the grass with your chests going up and down, and you look at the sky. This is what it’s for. You’d forgotten.',
      { do: [here(4), { m: { stress: -12 } }] },
    ],
  },
  {
    id: 'p.translator', title: 'WHAT YOU SAID',
    beats: [
      'You have a translator in this town. She’s a thin woman with a cold. You talk for a bit, and she turns it into something else, and they cheer.',
      'player: And so you will go home, and feed somebody who is hungry!',
      'She talks for a long time. They’re on their feet. Somebody at the back has started to break up a chair.',
      'player: That was longer than mine.',
      'stranger: I only put in what you meant.',
      'player: What did I mean?',
      'She wipes her nose. She’s got a lovely smile.',
      'stranger: Don’t worry. They understood.',
      { do: [here(4), hot(2)] },
      'You can hear glass breaking all the way back to the van. You did hear the word for ‘hungry’ in it, at one point.',
    ],
  },
  {
    id: 'p.dawn', title: 'FIVE O’CLOCK',
    beats: [
      'You get up at five to pray, as always. You take the drum out behind the tents so that you won’t wake anyone.',
      'You hit it once, and something answers.',
      'They’re all awake. They’ve been lying there waiting for you. They haven’t got drums, so they use pots, and a bucket, and the side of a truck. There’s about nine thousand of them, and they’ve learned the whole prayer off the cassettes, and they even stop for breath where you do.',
      'You’ve said this by yourself every morning since you were six. You’ve been hit with pillows for it.',
      'You can’t get to the end. You stand there with the drum against your stomach and bawl, and they finish it for you.',
      { do: [here(5), { m: { stress: -8 }, bond: { eejee: 2 } }] },
      'They leave a gap in it where you started crying. They do it that way from then on.',
    ],
  },
  {
    id: 'p.hated', title: 'LOVED',
    beats: [
      'You used to be good at being hated. You’d walk into a room and forty girls would put their ears back.',
      'Tonight you walk in, and seven thousand people say your name as if it’s something to eat.',
      'You don’t know what to do with your face. You try insulting them.',
      'player: Look at you! You sit there like a lot of boiled potatoes! You have not run anywhere in your lives except to the toilet!',
      'They roar. They love it, and they turn to each other and say, potatoes. There’s a man with a tray selling boiled potatoes at the door by the time you leave.',
      'You swore once that you’d be hated, and that it’d make somebody great. You look for someone in the front row who hates you, just one, so you’ll have something to aim at.',
      { do: here(4) },
    ],
  },
]);

const PREACH_AT = [
  {
    at: 'mongolia', id: 'p.mongolia', title: 'THE SPORTS HALL', sub: 'Mörön',
    beats: [
      'They’ve given you the sports hall in Mörön. You came last in the shuttle run here when you were eight.',
      'Your old teacher’s in the front row. She taught you long division for five years, and she used to pinch the top of her nose when you came to the board.',
      'player: You said that I would never amount to anything!',
      'stranger: I said you’d have to learn to carry the one.',
      'Everyone laughs. You laugh as well. You look at her a second time, and she’s gone white. She’s looking at the people on either side of her, who’ve stopped.',
      'She gets down on her knees. She’s got bad hips, and it takes her a long time, and they all watch her do it.',
      'stranger: I didn’t know who you were. I’m sorry. I didn’t know.',
      { choice: [
        { text: 'Help her up.', do: [{ fn: faith('mongolia', 2) }, { m: { stress: 4 } }],
          then: ['You put your arm around her. She’s shaking so hard that her earrings are rattling. You whisper to her that you can do it now, you can do three figures into five, and she says yes, yes, very good.'] },
        { text: 'Ask her for a sum.', do: { fn: faith('mongolia', 4) }, eejee: 'darley',
          then: ['She gives you 144 by 12. You do it out loud, on your fingers, and you get it wrong.', 'stranger: That’s right. That’s exactly right.', 'The entire hall claps.'] },
      ] },
    ],
  },
  {
    at: 'siberia', id: 'p.siberia', title: 'THE HEATING PLANT', when: WINTER, sub: 'Irkutsk',
    beats: [
      'It’s thirty-one below in Irkutsk, and the only warm building is the heating plant. They let you stand on a pipe.',
      'It’s the night shift, mostly, and they’ve brought their kids because the apartments are freezing. They’re not here for the goddesses. They tell you so.',
      'player: Good! Then we will have the soup first!',
      'You’ve got two trucks of it, and four thousand pairs of felt boots from home. You hand them out yourself until your back aches. A little boy puts his on his hands.',
      'You only talk for about ten minutes, because you’re tired. You tell them that the Third Goddess was once cold as well.',
      'A big man with burn scars asks what they’ve got to do in return.',
      'player: Nothing!',
      'You mean it. He looks at his daughter’s feet for a while.',
      'stranger: No. We’ll do something.',
      { do: { fn: faith('siberia', 4) } },
    ],
  },
  {
    at: 'steppe', id: 'p.steppe', title: 'THE BOARDED CHURCH', sub: 'Outside Karaganda',
    beats: [
      'The church has had planks over the door since before you were born. You pull them off with a crowbar, and about two hundred swallows come out over your head.',
      'Somebody’s taken the faces off the three statues. It was done neatly, with a plane.',
      'You put your three little wooden ones up in front of them. They look very small.',
      'An old couple have walked nine kilometers. The man remembers this place with candles in it. His mother used to hold him up to kiss the Second’s foot.',
      'stranger: I helped nail it shut. I was nineteen, and they gave us boots for it.',
      'player: Then you will help to open it!',
      'He’s got his hand on a plank. He’s looking at the nail holes.',
      'You preach to forty people and a lot of birds. The swallows keep coming in to see where their nests have gone. Someone’s already swept them out with a broom, to make it nice for you.',
      { do: { fn: faith('steppe', 4) } },
    ],
  },
  {
    at: 'japan', id: 'p.japan', title: 'THE RIVERBANK', sub: 'Fuchū, two in the morning',
    beats: [
      'You can’t preach in Fuchū in the daytime anymore, so you do it under the railway bridge by the Tama.',
      'There are girls here who you used to know. There’s one who shared your bathroom. She dropped out in her second year when her tendon went, and Tracen sent a fruit basket.',
      'Their mothers have come, too. One of them has an X-ray in a plastic sleeve, and she passes it around.',
      'stranger: She was sixteen. They told us that it was a wonderful opportunity.',
      'player: They put a number on her back, and they sold the seats!',
      'You’re so angry that your voice cracks. It’s all true, every bit of it. You pushed two girls yourself, that same year, until one of them was sick in a bucket, but you did it for love.',
      'The mother with the X-ray has a yellow string on. She asks you which of the trainers live near here.',
      { choice: [
        { text: 'Tell her.', do: [{ fn: faith('japan', 5) }, hot(4)], eejee: 'byerley', words: ['Tell her.', 'She has a right to know.', 'They knew.'],
          then: ['You know where all of them live. You used to take them mandarins at New Year.', 'She thanks you, and she writes it on the plastic.'] },
        { text: '“Go home and look after her.”', do: { fn: faith('japan', 2) },
          then: ['stranger: She doesn’t want looking after. She hasn’t left her room in three years.', 'She puts the X-ray back into her bag very carefully. She says that it’s all right, and that she’ll ask someone else.'] },
      ] },
    ],
  },
  {
    at: 'japan', id: 'p.japan2', title: 'THE CROSSING', sub: 'Shibuya, noon',
    beats: [
      'You walk out into the middle of Shibuya crossing when the light goes green, and you stand still.',
      'It takes them three changes of the lights to notice. Then the yellow strings come out from under their sleeves. It’s office workers, and schoolgirls, and a man dressed up as a crab for a restaurant.',
      'You don’t even have to shout. You hold up the milk, and it goes so still that you can hear the traffic signal ticking.',
      'player: They told you to be fast, and to be quiet! They told me that, too! I was only ever good at one of them!',
      'The crab has taken his head off. He’s crying.',
      { do: [{ fn: faith('japan', 4) }, hot(3)] },
      'There’s an ambulance stuck on the far side with its light going around. It’s turned the siren off, out of respect.',
    ],
  },
  {
    at: 'aleppo', id: 'p.aleppo', title: 'WHERE SHE WAS BORN', sub: 'Aleppo',
    beats: [
      'The First Goddess was born behind a wall in Aleppo, in a yard with an apricot tree. The family who own it now have moved the washing out of the way.',
      'You take your boots off. You’ve dreamed about standing here since you were nine.',
      'You get down and put your forehead on the stone where she lay. You wait. There are eight hundred people in the street, and on the walls, and they’re all waiting too.',
      'It’s cold. There’s a bit of grit in it. You can hear the family’s baby.',
      'player: (quietly) Darley?',
      'You stay down there until your neck hurts. Then you stand up, and you turn around to face them.',
      { choice: [
        { text: '“She is here!”', do: { fn: faith('aleppo', 6) }, eejee: 'darley',
          then: ['The noise is unbelievable. They pour in over the wall to touch the stone, and they all say that it’s warm. The apricot tree comes down in the crush.'] },
        { text: '“It is a yard.”', do: { fn: faith('aleppo', 2) },
          then: ['They look at each other. An old man comes and puts his own hand on it.', 'stranger: It’s a good yard, though.', 'The mother of the house gives you apricots in a bag. You eat them in the van, and you’re in a horrible mood for two days.'] },
      ] },
    ],
  },
  {
    at: 'anatolia', id: 'p.anatolia', title: 'THE SCHOOL YARD', sub: 'Outside Konya',
    beats: [
      'This is the Third Goddess’s country, and they like things in rows. The headmaster has lined up the entire school for you, tallest at the back.',
      'You think that she’d love it. You straighten up without meaning to.',
      'player: The Third Goddess has a scar over her eye, and she has never once been late!',
      'The front row are about six. They’ve been told not to move, and a wasp has landed on one of them. It’s walking up her cheek. She’s watching it with one eye, and she doesn’t even twitch.',
      'It goes into her ear and comes back out, and you’ve completely lost your place.',
      'stranger: Look at the discipline!',
      'He’s so proud. Her hands are flat against her skirt, and there’s a dark patch spreading down the front of it.',
      'player: You are dismissed! All of you, go and play!',
      'They don’t know how to do that in front of a visitor. They march to the climbing frame.',
      { do: { fn: faith('anatolia', 4) } },
    ],
  },
  {
    at: 'tunis', id: 'p.tunis', title: 'THE HARBOR', sub: 'Tunis',
    beats: [
      'You’ve got the harbor steps in Tunis, and the sea behind you, and there’s a cat on your podium.',
      'You put it on the ground, and it gets up again. It’s orange, and it’s missing half of its tail.',
      'player: The Second Goddess was born here! She was small, and she was hungry, and they all said that she was ugly, and she– Get off my notes!',
      'It lies down on them. Everyone’s laughing, and so are you, and you give the rest of it from memory with the cat purring into the microphone.',
      'It’s the nicest crowd that you’ve had anywhere. They bring you fish. An old woman combs your hair with her own comb and tells you that you’re too thin, and you nearly fall asleep standing up.',
      'They don’t ask for anybody’s name. They don’t want to know who’s to blame. They just wanted to hear about her.',
      { do: [{ fn: faith('tunis', 3) }, { m: { stress: -12, gGodolphin: 2 } }] },
      'The driver says that they’re lukewarm here, and you ought to send some better preachers. You say you’ll think about it. They’ve already been sent.',
    ],
  },
  {
    at: 'bavaria', id: 'p.bavaria', title: 'THE KIOSK', when: STANDS('bayern'), sub: 'The village under the Institute',
    beats: [
      'You’re standing on a crate next to the newspaper kiosk, and the Institute’s on the hill above you with its lights on.',
      'There are about thirty people. They’re mostly mothers. Their girls are up there, being squires, and they’re let down here for two hours on the last Sunday of the month.',
      'player: They have put steel on your daughters’ feet! They get them up in the dark, and they tell them that a crown has to hurt!',
      'You’ve heard all about it. Lüft used to talk in her sleep.',
      'stranger: Mine’s stopped saying Mama. She says ma’am.',
      'She laughs about it, sort of, and then she puts her glove up to her mouth.',
      'Up on the hill the two bells go. All thirty of them turn their heads and look at it.',
      { do: [{ fn: faith('bavaria', 4) }, hot(2)] },
      'They tell you which door the laundry goes in by, and at what time. You hadn’t even asked them yet.',
    ],
  },
  {
    at: 'bavaria', id: 'p.bavaria2', title: 'THE RELEASED', sub: 'A gym in Rosenheim',
    beats: [
      'The codex lets a squire go if she can’t finish. They call it being released. There’s a room full of them here, on folding chairs, and none of them are sitting back.',
      'player: How many of you still wake up at half past four?',
      'It’s all of them.',
      'You have a sermon, but you don’t use it. You go along the rows, and you ask each one what her name is, and who told her to leave. You tell every one of them that the house was a fool.',
      'You’re good at this. You mean it. One of them’s about thirty, with a baby at home, and she puts her face in your neck and howls.',
      'stranger: I’d have died for that house.',
      'player: I know, my dear.',
      'stranger: I still would. I don’t know where to put it.',
      'You tell her that you know somewhere.',
      { do: { fn: faith('bavaria', 5) } },
    ],
  },
  {
    at: 'versailles', id: 'p.versailles', title: 'THE STUDIO', when: STANDS('versailles'), sub: 'Paris, live at nine',
    beats: [
      'They’ve put you on a yellow sofa, between a chef and a man who’s written a book about wine.',
      'The host is very charming. He asks if Eejee would like a glass of water. The audience are in stitches.',
      'player: Yes, please! They are by the lamp!',
      'They laugh so hard that the chef has to wipe his eyes. A girl brings the glass out and sets it down by the lamp, and she doesn’t laugh. She’s the one who did your makeup. She moves it a bit to the left, so that they can reach.',
      'player: What is your name?',
      'stranger: Me? I’m no one. I’m just makeup.',
      'player: You are the only person in France with any manners!',
      { do: { fn: faith('versailles', 4) } },
      'The papers call you a clown in the morning. The makeup girl’s sister works in the kitchens at the Royal Stables, and so do four of her cousins, and they all watched it.',
    ],
  },
  {
    at: 'versailles', id: 'p.versailles2', title: 'THE GATE', when: STANDS('versailles'), sub: 'The Royal Stables',
    beats: [
      'You preach outside the gate of the Royal Stables, on the public side of the road. It’s white and gold, and there’s a guard with a feather in his hat.',
      'You’re halfway through when a window goes up on the fourth floor.',
      'venus: Bonjour! Is it you? Do you want to come in? It’s so cold!',
      'It’s Venus Paques, leaning out in her pajamas. She’s the second best runner alive, and she’s waving a sock at you.',
      'player: I have come to bring down your house!',
      'venus: Oh! Today?',
      'player: Not today!',
      'venus: Okay! I’ll bring out some coffee, then!',
      'She does. She brings a tray with thirty cups on it, and she asks everybody how they take it, and she gets a scolding from the guard. Half of your people have a biscuit in their hand, and they don’t know where to look.',
      'She’s so nice that you could spit. You drink it, and it’s very good coffee.',
      { do: { fn: faith('versailles', 2) } },
    ],
  },
  {
    at: 'newmarket', id: 'p.newmarket', title: 'THREE STONES', sub: 'Newmarket Heath',
    beats: [
      'All three of them are buried near here, under grass, in the rain. The stones are about as high as your knee.',
      'There’s a small crowd in green coats. They’ve brought a flask, and they clap at the end of each sentence. It’s awful. You’ve never been listened to so politely.',
      'player: They made you! They gave you your legs, and your ears, and when they were dead you gave them a lawn!',
      'stranger: It’s a very nice lawn.',
      'You kneel down in the wet, and you kiss each of the stones. You expected to cry, but it’s mostly moss.',
      'A man with a stick tells you that they’ve got it all written down, who came from whom, back to the beginning. He offers to look you up. He goes through the big book with a wet thumb.',
      'stranger: Khan, Khan. No. I’m afraid you’re not in it.',
      { do: [{ fn: faith('newmarket', 3) }, { m: { stress: 4 } }] },
      'He’s genuinely sorry. You ask him where they keep the book at night.',
    ],
  },
  {
    at: 'hokkaido', id: 'p.hokkaido', title: 'THE NEIGHBORS', when: STANDS('agnes'), sub: 'Chitose',
    beats: [
      'You’re preaching in a potato shed, about four kilometers from the Agnes farm. The farmers know the family. They’ve got their name on the crates.',
      'stranger: The eldest girl used to bring us cress. In a little tray.',
      'That’s Flora. You see her for a second, about eight years old, with dirt up to her elbows. You’ve never seen her at that age, and you don’t know why it makes your throat hurt.',
      'player: They have a laboratory on that farm! They cut up the goddesses’ gift, and they weigh it!',
      'stranger: They mended my tractor.',
      'You give it everything you’ve got. By the end they’re ashamed of the tractor. There’s one old man who keeps on shaking his head, and you go over to him afterward and hold his hands in yours until he stops.',
      { do: { fn: faith('hokkaido', 4) } },
      'He asks if you’re the cousin. He says that they always put out a bowl for you at New Year. You tell him that he’s thinking of somebody else.',
    ],
  },
  {
    at: 'hokkaido', id: 'p.hokkaido2', title: 'SNOW', when: { all: [WINTER, STANDS('agnes')] }, sub: 'The road to the farm',
    beats: [
      'You’ve got nine hundred people walking behind you in the snow. You only meant to go for a walk.',
      'It’s so white that you can’t tell the road from the fields. It smells like home. You start to sing, and it all comes back from behind you a beat late.',
      'You can see the Agnes gate from the top of the rise. It’s only a wooden gate. Somebody’s dug the snow away from it on both sides, and they’ve put a lamp on the post.',
      'There’s a person standing next to it. They’re too far off to make out, but they’ve seen you, and they’re waving with their entire arm.',
      { choice: [
        { text: 'Wave back.', do: { m: { stress: -4 }, fn: faith('hokkaido', 1) },
          then: ['You wave. Nine hundred people behind you all put their arms up and wave, too.', 'The person at the gate stops. Then the lamp goes out.'] },
        { text: 'Turn everyone around.', do: { fn: faith('hokkaido', 3) },
          then: ['stranger: Are we not going down?', 'player: Not today.', 'They’re disappointed. One of them had brought a can.'] },
      ] },
    ],
  },
  {
    at: 'kentucky', id: 'p.kentucky', title: 'CALL-IN', sub: 'Lexington, channel 61',
    beats: [
      'America’s given you half an hour between a church choir and a program about knives.',
      'There’s a phone, and it lights up when someone wants you. It hasn’t stopped since you sat down.',
      'player: Speak! You are on the air with the goddesses!',
      'stranger: Hi, hon. Is this the girl? I’m calling about my hip.',
      'You pray for her hip. You pray for a truck, two divorces and a boy who won’t eat. You’re having a marvelous time. You’d have been good at this, you think, if the world had been all right.',
      'The next one just breathes for a while.',
      'stranger: I did what you said. I did it an hour ago. What do I do now?',
      'player: What did I say?',
      'You can hear a tap running behind them, and it’s been left on. The man in the headphones makes a circle with his finger, and he goes to the commercial.',
      { do: [{ fn: faith('kentucky', 5) }, { m: { stress: 6 } }] },
    ],
  },
  {
    at: 'australia', id: 'p.australia', title: 'THE SHOWGROUND', when: { all: [WINTER, { any: [FREE('caviar'), WITH('caviar')] }] }, sub: 'Outside Melbourne',
    beats: [
      'It’s forty-one degrees, and you’re in a felt del. You refuse to take it off, and you faint in the middle of the Second Goddess.',
      'When you come round you’re under a tree with a wet hat on your face, and about sixty people are fanning you with a racing calendar.',
      'stranger: You right, love?',
      'player: I shall burn your grandstand to the ground!',
      'stranger: Yeah, no worries. Drink that first.',
      'You drink it. You tell them the rest lying down. They’re from Caviar’s town, some of them, and they’ve known her since she was in diapers, and they tell you how she’d hide in the feed bin when the photographers came.',
      { if: WITH('caviar'), then: ['She’s in the van now, with the curtain shut. You don’t mention it.'] },
      { do: { fn: faith('australia', 4) } },
      'They’re lovely people. By the end of the week they’ve burned it down for you. They send a photograph, and they’re all in it, with their thumbs up and soot on their teeth.',
    ],
  },
].map(({ at, ...e }) => ({ pool: `war:preach:${at}`, card: false, once: true, ...e, id: `khan.war.${e.id}` }));

const UNHEARD = pool('unheard', [
  {
    id: 'u.voice', title: 'THE IMPRESSION',
    beats: [
      'There’s a man near the front who can do your voice. He does you doing the prayer. It’s perfect, he’s even got the bit where you run out of breath.',
      'They’re howling. You can’t help it, and you laugh, too.',
      'player: Do it again! Do the part with the milk!',
      'He does the part with the milk. You clap. You’ve lost them completely, and you’ve had a nice evening.',
      { if: { flag: 'war_box' }, then: [
        'You see the driver writing something down.',
        'player: No. You will leave him alone. Do you hear me? He was funny.',
        'She says yes. She doesn’t cross it out, so you take the paper off her and eat it.',
      ], else: ['The driver isn’t laughing. She’s asking somebody what he’s called.'] },
    ],
  },
  {
    id: 'u.chairs', title: 'THE CLEANER',
    beats: [
      'You’ve put out four hundred chairs, and seven people have come. Two of them thought it was bingo.',
      'You do all of it anyway, at full volume. When you’re done there’s only the cleaner left, leaning on her mop.',
      'stranger: My daughter’s loud as well.',
      'player: Is she devout?',
      'stranger: She’s in insurance.',
      'You help her stack the chairs. She does them six at a time, and you try to do eight, and you drop them on your foot. She tells you that you look worn out, and she gives you half of her sandwich.',
      { do: { m: { stress: -8 } } },
      'Nobody’s told her to be frightened of you. You wish you could stay and mop.',
    ],
  },
  {
    id: 'u.races', title: 'SATURDAY',
    beats: [
      'You’ve picked the wrong day. There’s a race meeting across the river. Every time you get going, there’s a roar from over there, and all of their heads turn.',
      'player: You would rather look at that?!',
      'stranger: It’s the last furlong.',
      'You stop, because you can’t hear yourself. You can tell from the noise what’s happening. The one in front’s gone too early, and there’s one coming from a long way back.',
      'Your hands have made themselves into fists.',
      'player: Go on. Go on, go on, go ON!',
      'She gets up on the line. You can hear it. The entire crowd’s jumping up and down, on both sides of the river, and you’re jumping with them.',
      'Then you remember, and you’re so ashamed that you preach for another hour to make up for it. They’ve all gone to see who won.',
    ],
  },
  {
    id: 'u.egg', title: 'EGGS',
    beats: [
      'The first egg gets you on the ear. The second one gets the First Goddess.',
      'You wipe her off with your sleeve. You’re not angry. You used to pay good money for this. You’d stand under a girl’s window with a drum until she threw something at you, and she’d go out and run a second faster in the morning.',
      'player: Is that all? You throw like a baby! My grandmother throws harder than that!',
      'They throw harder. It’s nearly like old times.',
      { do: { m: { stress: -3 }, stats: { willpower: 4 } } },
      'Then somebody throws a stone, and it’s one of yours who steps in front of it. She’s holding her eye, and there’s something running out between her fingers that isn’t blood.',
      'She asks if you’re all right.',
    ],
  },
  {
    id: 'u.ears', title: 'THE WOMAN IN THE FRONT',
    beats: [
      'A woman near the front has got her hands over her little girl’s ears.',
      'You’ve seen that before. You go down to a whisper without thinking about it, the way that you used to in Room 214.',
      'player: Is it too loud for her?',
      'stranger: No.',
      'She doesn’t take her hands away. She’s looking straight at you. The girl’s smiling and trying to wave.',
      'You lose your place, and you never really find it again. People start to go for their buses.',
      { do: { m: { stress: 6 } } },
    ],
  },
  {
    id: 'u.picture', title: 'THE PICTURE',
    beats: [
      'It’s going well until a man in the fifth row stands up on his chair. He’s holding a picture in a frame.',
      'stranger: This is my wife! Tell them what she did! Go on!',
      'It’s a wedding picture. She’s got her eyes shut in it. You don’t know who she is.',
      'player: Sit down! You will have your turn!',
      'stranger: She sold programs!',
      'He says it three or four times. She sold programs, at the gate, on Sundays, for the money. The people around him have begun to shuffle away. Two of yours come down the side aisle, and they take him under the arms, and he goes with them easily enough. He’s only worried about the glass.',
      'You start again from the top, but they’re all looking at the empty chair.',
      { do: [hot(3), { m: { stress: 8 } }] },
    ],
  },
  {
    id: 'u.throat', title: 'NO VOICE',
    beats: [
      'You open your mouth, and a squeak comes out.',
      'You’ve shouted every day for months. You try again, and it’s like an old gate. There are three thousand people here, and they’re very kind about it, and after a while they start to talk among themselves.',
      'You sit down on the edge of the stage with your legs hanging over. A small boy comes and sits next to you, and he gives you a cough drop.',
      'stranger: Are you the one who’s going to end the world?',
      'You nod.',
      'stranger: When?',
      'You hold up your fingers for how many months. He counts them, and he goes back to tell his mother.',
    ],
  },
]);
const UNHEARD_AT = [
  {
    at: 'versailles', id: 'u.versailles', title: 'THE LIGHTS', when: STANDS('versailles'),
    beats: [
      'You’ve hired a theater in Paris. It’s full. You think it’s a miracle, until you see that they’ve all brought red noses.',
      'They put them on when you walk out. There are eight hundred of them. They’re quite polite, and they laugh where you’d stop for breath.',
      'You keep going to the end. You do the prayer. You put your forehead on the boards, and somebody honks.',
      { do: { m: { stress: 10 } } },
      'The lighting man turns the big lamp off when you’re finished, so that you can get to the door without being looked at. He’s holding it open for you. He has a string on.',
      'stranger: I took all of the names off the bookings, Ariun Baildan Daguulagch. In case you want them.',
    ],
  },
  {
    at: 'bavaria', id: 'u.bavaria', title: 'FROM THE HILL', when: STANDS('bayern'),
    beats: [
      'You’re about to start when the squires come down the hill. It’s all of them, in step. The noise of it comes up through your feet.',
      'They stop along the edge of the square, and they stare at you. That’s all they do. It’s what they’re taught.',
      'Everyone in the crowd starts looking at their shoes. You’ve been stared at by experts, and you stare right back, and you manage it with the first forty or so.',
      'There’s a little one at the end of the front row with her chin wobbling. She can’t be more than twelve. She’s staring at you as hard as she can, and she needs to blow her nose.',
      'player: Go home. You will catch a cold!',
      'She looks at the older girl next to her. The older girl hasn’t moved, so she doesn’t.',
      { do: [{ fn: danger(3) }, { m: { stress: 4 } }] },
    ],
  },
].map(({ at, ...e }) => ({ pool: `war:unheard:${at}`, card: false, once: true, ...e, id: `khan.war.${e.id}` }));

// ═════════════════════════ WINNING OVER SOMEONE WHO MATTERS ═════════════════════════
const CONVERT = pool('convert', [
  {
    id: 'c.mayor', title: 'THE MAYOR’S KITCHEN',
    beats: [
      'The mayor’s asked you to tea. His wife’s got the best cups out, and she can’t seem to put hers down on the saucer without it rattling.',
      'player: You have a beautiful home! Are you devout?',
      'stranger: Yes.',
      'player: Since when?',
      'He looks at his wife.',
      'stranger: Since Tuesday.',
      'You’re delighted. You tell him all about the Second Goddess, and he nods at everything. He signs the paper about the roads before you’ve even taken it out of the envelope.',
      'There’s a child’s drawing on the fridge, and two school bags by the door, but the house is very quiet. You ask where the children are.',
      'stranger: At my sister’s. In the country.',
      'His wife’s cup goes over. You help her mop it up, and you tell her not to cry over a bit of tea.',
    ],
  },
  {
    id: 'c.editor', title: 'THE FRONT PAGE',
    beats: [
      'The editor’s got his sleeves rolled up and ink on his nose, and he’s not scared of you at all. You like him right away.',
      'stranger: I’ll print what you say. I’ll print it word for word, and I’ll print what they found in the canal as well.',
      { choice: [
        { text: '“Print both!”', do: [here(-2), { m: { stress: -2 } }],
          then: ['He does. It’s fair. It has your picture on one side and the canal on the other, and people tear it down the middle and keep the half that they want.'] },
        { text: 'Ask him about his family.', do: [here(5), hot(-3)], eejee: 'byerley', words: ['Ask him.', 'Everybody has someone.', 'Smile.'],
          then: ['You’re only being polite. You like to know about people.', 'He stops smiling. He looks at the photograph on his desk, and he turns it face down.', 'stranger: Word for word, then.', 'He doesn’t see you to the door.'] },
      ] },
    ],
  },
  {
    id: 'c.steward', title: 'THE PHOTO FINISH',
    beats: [
      'He’s been a racing official for thirty-eight years. He takes you down to the basement to show you the photo finishes. He has all of them, back to 1954.',
      'He knows them all by heart. He runs his finger along the drawers, and he tells you who had it by a nose, and who never got over it.',
      'stranger: I’ve always thought that they look like they’re praying. Look at the necks.',
      'They do. You’ve got one in each hand, and your eyes have gone all blurry.',
      'stranger: They’ll burn these, won’t they? Your lot.',
      { choice: [
        { text: '“I shall not let them!”', do: { m: { stress: -4 } },
          then: ['He believes you, and he gives you the keys to the building. You have a guard put on the basement door. The guard gets cold in the second week, and there’s a stove, and it’s all just paper.'] },
        { text: '“Yes.”', do: here(3),
          then: ['He nods. He thinks for a bit, and then he opens a drawer and takes one out, and he puts it inside his shirt.', 'stranger: The rest’s yours. Mind the third step.'] },
      ] },
    ],
  },
  {
    id: 'c.champion', title: 'A CHAMPION',
    beats: [
      'She won eleven big races before you were born, and there’s a street named after her. She’s fifty-four now, and she’s got a stairlift.',
      'stranger: Both hips, both knees. I had the best surgeons in the country. They were very excited about me.',
      'player: Would you do it again?',
      'You always ask. They always think for a second, and then they say yes.',
      'stranger: No.',
      'She says it straight off. She’s looking at the garden. There’s a girl out there, her granddaughter, doing laps of the apple tree with her arms out.',
      'stranger: What’ll happen to that one, in your world? Will someone put a clock on her?',
      'player: No! She shall run when she likes, and she shall lie down when she likes!',
      'It’s true. It’s the truest part of it, and you’d forgotten to say it lately.',
      'stranger: Then I’ll read out whatever you’ve got.',
      { do: here(3) },
      'She reads it on the radio that night. She’s got a wonderful voice, and seven hundred people sign up, and you don’t have the heart to tell her what for.',
    ],
  },
  {
    id: 'c.captain', title: 'THE POLICE STATION',
    beats: [
      'You’ve come to turn the captain of police. You’ve prayed about it for two days, and you’ve got a speech.',
      'He’s already got a yellow string on. So does the man on the desk. They’ve done the bulletin board up with ribbon.',
      'player: Oh! Since when?',
      'stranger: My wife started it. Then it was just easier.',
      'He shows you around. He’s very proud of the cells. They used to have four people in each of them, and he’s got it up to thirty.',
      'stranger: They were going to be a problem for you.',
      'It’s hot in there, and it stinks, and they’ve all gone silent because you’re standing at the bars. An old man’s being held up by the ones around him. There isn’t the room to lie down.',
      { choice: [
        { text: '“Let the old one out.”', do: here(1),
          then: ['They let him out. He thanks you. He walks as far as the desk, and he sits down on the bench there, and he asks if he can wait for his brother.'] },
        { text: 'Bless the station.', do: [here(4), hot(-4)], eejee: 'byerley',
          then: ['You flick a bit of milk over the desk and the door and the keys. The captain takes his cap off for it.', 'Someone in the third cell has a cough, and it goes on right through the prayer.'] },
      ] },
    ],
  },
  {
    id: 'c.doctor', title: 'THE DOCTOR',
    beats: [
      'The doctor’s been up for two days. She’s got blood on her clogs, and it’s mostly from your people and partly from the others. She doesn’t sit down.',
      'stranger: I’ll say whatever you want. I’ll say it on television. I need insulin, and I need you to let the trucks through at the bridge.',
      'player: What is at the bridge?',
      'stranger: Yours. They’re checking for heretics. It’s been nine days.',
      { choice: [
        { text: 'Go to the bridge yourself.', do: [here(3), hot(4), { m: { energy: -12 } }],
          then: ['They’re thrilled to see you at the bridge. They’ve lined all of the boxes up at the side of the road, in the sun, so that you can bless them.', 'player: How long have they been out of the refrigerator?', 'They don’t know what you mean. It’s nine days.'] },
        { text: 'Write her a pass.', do: here(3),
          then: ['You write it in your best handwriting. She reads it, and she puts it in her pocket with four others that look exactly like it.', 'She goes on television and she says the words. She says them looking slightly above the camera.'] },
      ] },
    ],
  },
  {
    id: 'c.singer', title: 'THE LOVE SONGS',
    beats: [
      'He sings love songs. Your driver’s mad about him. She’s got both of his cassettes, and she went red when you said that you were going to see him.',
      'stranger: I’ve written you one. Is that all right?',
      'He plays it for you on the edge of his bed. It’s about a girl with a drum who walks through the snow, and all the doors open for her. It’s beautiful. It’s got nothing in it that happened.',
      'player: Can it have the names of the houses in it?',
      'stranger: They don’t really rhyme.',
      'You work on it together all afternoon, and you eat a packet of biscuits. You find a rhyme for ‘Königsstätten,’ and you’re both extremely pleased with yourselves.',
      { do: [here(4), { m: { stress: -6 } }] },
      'You hear it everywhere after that. They sing it when they’re marching, and they sing it on their way back. You start to get tired of the second verse.',
    ],
  },
  {
    id: 'c.official', title: 'THE CAREFUL MAN',
    beats: [
      'He works in the ministry, and he’s brought a lawyer, and a list of what he’d like to be when you’ve won.',
      'stranger: I’m not a believer. I want to be honest with you. But I can count.',
      'player: And what do you count?',
      'stranger: How many people are in the square, and how many policemen are in the square.',
      'He’s got soft hands and a nice watch. He’s the first person in months who’s talked to you like you’re a person who wants something.',
      { choice: [
        { text: 'Take him.', do: [here(5), hot(-6)],
          then: ['He’s very useful. The trains run, and the phones work. He sends out forms.', 'It turns out that you can end a lot of people with a form. He’s got a different color for each kind.'] },
        { text: 'Throw him out.', do: here(1),
          then: ['player: You shall not have a chair in the house of the goddesses! You have a bottom like a banker!', 'He isn’t offended. He leaves you his card, and he says that they always need somebody in the end.'] },
      ] },
    ],
  },
]);
const CONVERT_AT = [
  {
    at: 'versailles', id: 'c.versailles', title: 'THE KITCHENS', when: STANDS('versailles'), sub: 'The Royal Stables, the back door',
    beats: [
      'You don’t go in by the gold gate. You go around the back, past the bins, where the kitchens are.',
      'There are forty people in there chopping. They’ve got burns up their arms. The makeup girl’s cousin does the sauces, and she lifts you a stool over.',
      'stranger: They’re not bad people upstairs. They say please.',
      'player: Do they know your name?',
      'She thinks about it for quite a while. She’s stirring the entire time.',
      'stranger: Mademoiselle Venus does.',
      'You eat a bowl of something with butter in it, and it’s the best thing that’s ever been in your mouth. They show you where the lights are turned off. They show you which of the stairs creak.',
      { do: { fn: faith('versailles', 5) } },
      'On your way out she asks you what’ll happen to Venus. You say that it’s up to the goddesses, and she goes back to her sauce.',
    ],
  },
  {
    at: 'bavaria', id: 'c.bavaria', title: 'THE LAUNDRY', when: STANDS('bayern'), sub: 'Königsstätten, Thursdays at six',
    beats: [
      'The woman who does the Institute’s laundry lets you sit in the back of the van, in with the sheets.',
      'stranger: Two hundred beds. You can tell a lot from a bed.',
      'She tells you which of the girls cry, and which ones have stopped. She tells you who wets it before the inspections. She sews a bit of ribbon inside the pillowcases of the smallest ones, where the knights won’t find it.',
      'stranger: I’ve done it for thirty years. I’m not supposed to talk to them.',
      'You love her so much that you kiss her on the forehead.',
      'player: I shall send them all home to their mothers.',
      'stranger: All of them?',
      'player: I swear it on the First Goddess!',
      { do: { fn: faith('bavaria', 5), flags: { war_laundry: true } } },
      'She gives you her key. She’s had it on a string around her neck for thirty years, and there’s a green mark on her skin where it was.',
    ],
  },
  {
    at: 'japan', id: 'c.japan', title: 'THE NIGHT PORTER', when: STANDS('tracen'), sub: 'Tracen Academy, the back gate',
    beats: [
      'The night porter at Tracen let you in after curfew about a hundred times. He never wrote you up. You’d give him a mandarin.',
      'You give him a mandarin.',
      'stranger: You’ve got thin, Khan.',
      'player: I have come about the gate!',
      'stranger: I thought it’d be that.',
      'He peels it all the way around in one go, like he always does. He tells you that the first-years are sleeping in the gym now, in their shoes, and that they’ve got a drill for it. He made up the drill.',
      'stranger: They’re quick. They can be over the back wall in four minutes.',
      { choice: [
        { text: '“Then I will give them five.”', do: { fn: faith('japan', 3), flags: { war_five: true } },
          then: ['He puts his hand out, and you shake on it. His hand’s sticky with juice.', 'He gives you the key. He says that he’s sorry about the rest of them, the grown-ups, but he’s only got the one key.'] },
        { text: 'Take the key.', do: { fn: faith('japan', 6) }, eejee: 'byerley',
          then: ['He lets you take it off the hook. He turns his chair around so that he’s facing the wall, and he finishes the mandarin.'] },
      ] },
    ],
  },
  {
    at: 'hokkaido', id: 'c.hokkaido', title: 'THE SCHOOLTEACHER', when: STANDS('agnes'), sub: 'Chitose',
    beats: [
      'She taught Flora and Flight, both of them, and she was the first person to tell anybody that Tachyon was a genius.',
      'stranger: I had a photograph of you, too. Flora brought it in for show and tell. “This is my cousin, she lives very far away and she’s got a drum.”',
      'You didn’t know that. You ask to see it, and she can’t find it. She turns out three drawers.',
      'You end up telling her about yourself for an hour. You don’t get around to the goddesses at all.',
      'stranger: You’ve had a hard time of it, haven’t you?',
      'You’re out of the chair before you know it. You say that she’ll read your letter to the parents, on Friday, or there won’t be a school.',
      'She looks at you, and then she looks very tired.',
      'stranger: Yes, all right.',
      { do: [{ fn: faith('hokkaido', 5) }, { m: { stress: 7 } }] },
    ],
  },
].map(({ at, ...e }) => ({ pool: `war:convert:${at}`, card: false, once: true, ...e, id: `khan.war.${e.id}` }));

// ═════════════════════════ STRIKING ═════════════════════════
const STRIKE = pool('strike', [
  {
    id: 's.mast', title: 'THE RADIO MAST',
    beats: [
      'They’ve been reading your license plate out on the radio, so tonight you’re taking down the mast.',
      'It’s eighty meters high. It takes six of you with a cutting torch, and it’s very exciting. It groans, and then it goes over slowly into the pines with all of its red lights still on.',
      'player: Ha! Did you see that?! Like a drunk!',
      'You’re all dancing. Then you hear the music. It’s coming from the hut at the bottom. There’s a transistor radio on the windowsill, and it’s gone to static, and there’s a hand under the edge of the roof with a pen in it.',
      'stranger: There wasn’t supposed to be anyone on tonight.',
      'There’s a crossword on the floor with three clues left. You’ve done one of them in your head before you get back to the van, and you feel sick.',
    ],
  },
  {
    id: 's.watchman', title: 'THE WATCHMAN',
    beats: [
      'There’s one watchman, and he’s asleep. He’s got his shoes off, and his socks don’t match. His lunch is on the desk in a box with a cartoon rabbit on it.',
      'You need forty minutes with the filing cabinets.',
      { choice: [
        { text: 'Tie him up.', do: hot(3),
          then: ['He wakes up while you’re doing his wrists. He’s seen your face now, and everyone in the room knows it, and they’re looking at you.', 'You leave a woman with him when you go. You tell her to wait an hour and then let him loose. She gets back to the van after about ten minutes, and she doesn’t want a cup of tea.'] },
        { text: 'Let him sleep. Work quietly.', do: hot(1),
          then: ['You’ve never been so quiet in your life. You carry the cabinets out on blankets.', 'You set the fire on the ground floor at the other end. You’ve left the door open for him, and you bang on it as hard as you can. You wait for him by the road until the driver says that it’s time.'] },
      ] },
    ],
  },
  {
    id: 's.roadblock', title: 'THE ROADBLOCK',
    beats: [
      'There’s a roadblock on the bridge with two policemen at it. One of them’s about twenty-two, and his hat’s too big for him.',
      'The driver doesn’t slow down.',
      'You see him very clearly. He’s got his hand up flat, like he’s been shown. He thinks that you’re going to stop, because people do.',
      'The noise isn’t what you’d expect. It’s more like hitting a big bird.',
      '--',
      'They hose the front of the van down at the next farm. You sit on the step with a blanket around you, and someone brings you an egg.',
      'player: He put his hand up.',
      '“They all do that,” says the driver.',
      'She finds his hat stuck under the bumper, and she asks if you want it. You don’t.',
    ],
  },
  {
    id: 's.press', title: 'THE PRINTERS',
    beats: [
      'They’ve printed a poster with your face on it and the word ‘WANTED’ in four languages, so you’ve come to see the printers.',
      'You take the sledgehammer to the press yourself. It takes you about twenty goes, and there’s black ink up the walls and in your teeth.',
      'player: That is a horrible picture of me! Who chose that picture?!',
      'The three men who work there are sitting on the floor with their hands on their heads. One of them puts his up a bit higher.',
      'stranger: It was the only one that they gave us.',
      'You feel bad for him, and you tell him that it isn’t his fault. You go outside to wash the ink off, and you’ve got your head under the pump when you hear it, twice.',
      'You run back in with your hair dripping. The one you talked to is still sitting there with his hands up. He’s looking at the other two.',
      'player: I said that it was not his fault!',
      '“That’s why there’s him,” says the driver.',
    ],
  },
  {
    id: 's.stand', title: 'THE GRANDSTAND',
    beats: [
      'You burn a grandstand. It’s an old wooden one, painted green, and it goes up so fast that your eyebrows curl.',
      'You’ve always hated them. You used to stand down on the grass and look up at all of those faces eating sausages. You sing, and they all join in, and the heat’s lovely on your face.',
      'Then a man comes running around the end of it with a wheelbarrow and a hose. He’s the groundsman. He’s got a hose with a sprinkler on it.',
      'stranger: It’s all right! It’s all right, I’ve got it!',
      'He thinks you’ve come to help. He’s shouting at you to go and find the tap.',
      { choice: [
        { text: 'Go and find the tap.', do: hot(3),
          then: ['You run and turn it on. You don’t know why you do it. The water comes out in a pretty little fan, and it turns into steam before it gets there.', 'You both stand and look at it. He tells you that he’d just had the seats painted.'] },
        { text: 'Hold on to him.', do: hot(2),
          then: ['You get your arms around his middle. He’s strong for an old man, and he keeps saying that he’s only got to wet the back stairs. You hold on until it falls in.', 'He sits down on the grass, and he winds the hose up. He does it properly, elbow and hand.'] },
        { text: 'Keep singing.', do: here(3), eejee: 'darley',
          then: ['He goes in under the stairs with his sprinkler. You’re on the last verse. It’s a long verse, and you sing it to the end.'] },
      ] },
    ],
  },
  {
    id: 's.gates', title: 'THE GATES',
    beats: [
      'You’ve found the shed where they keep the starting gates.',
      'You were in one of these forty times. It’s so narrow that you can feel your own breath come back. They shut the back of it on your tail once, and laughed.',
      'You cut it into pieces with a grinder, and the sparks are beautiful. Some of the others used to run, and they line up for a turn. A woman with gray hair does hers slowly, crying, and she keeps the bell off it to put on her cat.',
      { do: { m: { stress: -10 }, stats: { strength: 5 } } },
      'You get home at six with your eyebrows singed. There isn’t a scratch on anybody, and you sleep until noon.',
    ],
  },
  {
    id: 's.gun', title: 'HOW TO HOLD IT',
    beats: [
      'The driver’s showing you how to hold a rifle, because it’s silly that you can’t.',
      'It’s heavier than you thought. It’s got a smell, like a coin that you’ve had in your hand all day. She puts your shoulder in the right place and kicks your feet apart.',
      '“Breathe out,” she says. “Then squeeze it. Don’t pull.”',
      'player: That is what Hisame-sama says about the gate!',
      'You miss the bottle by a very long way. You’re shrieking with laughter. You’ve got a purple bruise coming up already, and you want to go again.',
      'It’s a sunny morning, and there are bees about. She gets the bottle every time, and you clap for her, and she nearly smiles like she used to.',
      '“You won’t ever need to,” she tells you. “It’s just so you know what it’s like for us.”',
      { do: [hot(-2), { m: { stress: -4 } }] },
    ],
  },
  {
    id: 's.office', title: 'THE THIRD FLOOR',
    beats: [
      'It’s an office block, and it’s the third floor that you want. They do the prize money there. They’ve got carpets and a coffee machine.',
      'Yours go in ahead of you. By the time you’ve got up the stairs it’s all over, and it’s very bright, because the ceiling lights are still on.',
      'It’s a lot of desks. There’s a birthday card going around, and it’s got to the fourth desk along. Someone’s written ‘Don’t work too hard!’',
      'You step over a man’s legs to get to the window, and you say excuse me to him.',
      'eejee: ..!',
      'Eejee wants you to look at how clean it all is now. They’re on the ceiling, going from light to light.',
      { do: { m: { stress: 12 }, stats: { willpower: 5 } } },
      'The telephones start to ring at about ten past nine. One stops and the next one starts. It’ll be their families, you suppose. You stand there with your hands over your ears, and you’ve never understood Lüft so well.',
    ],
  },
]);
const STRIKE_AT = [
  {
    at: 'japan', id: 's.japan', title: 'HISAME’S OFFICE', when: { all: [STANDS('tracen'), FREE('trainer')] }, sub: 'Tracen Academy, at night',
    beats: [
      'You’ve only come for the files. It’s strange to be in Hisame’s office with the light off.',
      'She’s kept yours. It’s the thickest one in the drawer. It has all of your splits in it, back to the first week, in pencil. She’s written little notes at the edges. ‘Knee?’ and ‘Didn’t eat.’',
      'You turn the page to 2002. It’s in the same neat pencil. ‘Khan at R. again before dawn. R. in tears. R. 0.6 faster over the mile.’',
      'She’s underlined the last part.',
      { if: { flag: 'cruelties', gte: 1 }, then: ['There’s a lot more like that. There’s one for nearly every week, and always with the time next to it.'] },
      'player: She knew.',
      'You’d always hoped that she did. You put the file inside your del, and you burn the rest.',
      { do: { flags: { war_file: true }, fn: danger(2) } },
    ],
  },
  {
    at: 'versailles', id: 's.versailles', title: 'THE COLUMNIST', when: STANDS('versailles'), sub: 'Paris',
    beats: [
      'He’s the one who wrote that you smell of mutton. You’ve kept the cutting.',
      'You only want to talk to him. He opens the door in a silk dressing gown, and he’s so funny. He’s frightened to death, and he can’t stop being funny. It just keeps coming out of him.',
      'stranger: Come in, come in. Mind the rug, it’s older than the government.',
      'You snort. You can’t help it.',
      'The driver hits him in the mouth with the butt of the rifle. He sits down on the rug. He spits a tooth into his hand, and he looks at it.',
      'stranger: Well, that one was… overdue…',
      { choice: [
        { text: '“That is enough. Leave him.”', do: { fn: faith('versailles', -1) },
          then: ['You leave him there with his tooth. His column’s blank on the Friday. It’s a white square with his name on it, and it’s there again the week after that.'] },
        { text: 'Let her hit him again.', do: [{ fn: faith('versailles', 4) }, hot(3)], eejee: 'byerley',
          then: ['He gets two more jokes out. You can’t make out the second one, but you can tell from the rhythm that it’s a joke.'] },
      ] },
    ],
  },
  {
    at: 'bavaria', id: 's.bavaria', title: 'THE GATEHOUSE', when: STANDS('bayern'), sub: 'Königsstätten',
    beats: [
      'The knights have a gatehouse at the bottom of the hill. There are four of them in it tonight, playing cards.',
      'You wait in the ditch with thirty others. You can hear them through the window. They’re arguing about whether one of them’s cheating.',
      'They’re grown women, and they’ve got rifles, and swords as well, which you think is stupid. It’s over quickly. They’re very brave, and the last of them stands in the doorway for so long that you have to look away.',
      'She’s still got her cards in her hand. She was the one who was cheating. She’s got two of the same king.',
      { do: [{ fn: danger(4) }, { m: { stress: 8 } }] },
      'Up on the hill all of the windows go dark, one floor at a time, from the bottom.',
    ],
  },
].map(({ at, ...e }) => ({ pool: `war:strike:${at}`, card: false, once: true, ...e, id: `khan.war.${e.id}` }));

// ═════════════════════════ LYING LOW ═════════════════════════
const HIDE = pool('hide', [
  {
    id: 'h.arcade', title: 'THE DRUM GAME',
    beats: [
      'You’re supposed to be in hiding. You’re in an arcade at one in the morning, in a baseball cap, and there’s a drum game.',
      'You’ve only got enough coins for one go. You put it on the hardest setting.',
      'You don’t drop a note. Your hands remember everything, and there’s sweat flying off your chin, and for three minutes and forty seconds you don’t think about a single thing.',
      'NEW RECORD, it says. ENTER YOUR NAME.',
      { choice: [
        { text: 'Put KHAN.', do: [hot(6), { m: { stress: -14 } }],
          then: ['You can’t resist. You’re on the top, over somebody called BUTT.', 'You have to leave through the toilet window about a minute later. It was completely worth it.'] },
        { text: 'Put BUTT.', do: { m: { stress: -12 } },
          then: ['BUTT is first and BUTT is second. You laugh until you get hiccups, and the boy at the counter laughs, and he’s got no idea who you are.'] },
      ] },
    ],
  },
  {
    id: 'h.bedroom', title: 'SOMEBODY’S BEDROOM',
    beats: [
      'A farmer and his wife hide you in their daughter’s bedroom. She’s away. It’s got a pink lamp and a desk with stickers all over it.',
      'There are posters of runners up on the walls. Someone’s been around with a marker and scribbled out the faces, but they’ve missed one, behind the door.',
      (ctx) => [`It’s ${ctx.game.name(F(ctx).oath || 'konig')}, coming up the straight at Tokyo with her mouth open. The girl’s drawn a heart on it.`],
      'player: Where is your daughter?',
      'The farmer’s wife is tucking in the blanket. She does the corners very tightly.',
      'stranger: She’s with you. She went to hear you one Sunday, and she stayed on.',
      'stranger: She’s got a mole, here. She’d be with the kitchens, I think. She said that she’d write.',
      'You tell them that you’re sure you’ve seen her. It’s a nice room, and you sleep for eleven hours, with your face to the wall.',
      { do: { m: { energy: 25, stress: -4 } } },
    ],
  },
  {
    id: 'h.bath', title: 'THE BATH',
    beats: [
      'You have an apartment to yourself for three days, and it has a bath in it.',
      'You fill it up to the top and get in with a bar of chocolate, and you sing. You do all of the hymns, and then the one from the noodle advertisement.',
      'Somebody bangs on the wall.',
      'stranger: Shut up! Some of us have got work!',
      'You stop. You’ve got your hand over your mouth. Then you start to cry, and it takes you a while to notice that you’re happy.',
      'player: Sorry!',
      'stranger: You will be!',
      { do: { m: { stress: -18, energy: 10 } } },
      'You lie there until it’s gone cold. You never tell anyone about the neighbor, in case they do something nice for you.',
    ],
  },
  {
    id: 'h.wedding', title: 'THE WEDDING',
    beats: [
      'The safest place in the village is the middle of a wedding, so they put you in a borrowed dress and sit you at the table with the aunts.',
      'They don’t know you. The bride’s five months gone, and the groom’s drunk, and there’s a band with an accordion. You haven’t danced since you were small.',
      'You dance with the aunts. You dance with a butcher, and you lead. You eat an entire cake.',
      'stranger: And what do you do, dear?',
      'player: I work with people!',
      'The bride throws her flowers, and you catch them, because you jump higher than anybody. They all cheer. Somebody asks if there’s a lucky man.',
      { if: { any: [LOVER('luft'), LOVER('zange')] }, then: [{ if: BOTH, then: ['player: There are two girls.'], else: ['player: There is a girl.'] }, 'Your voice comes out wrong. One of the aunts gives you her napkin, and she pats your knee, and she doesn’t ask.'] },
      { do: { m: { stress: -15 } } },
      'You leave before it’s light. You tell the driver that this village is to be left out of it, and she puts a small cross next to it on her map. It’s the only cross on there.',
    ],
  },
  {
    id: 'h.wash', title: 'THE SINK',
    beats: [
      'There’s nothing to do in this cellar, so you wash your del. It’s the good one, the blue one, and your grandmother embroidered the collar.',
      'You use cold water, and salt, the way that she showed you.',
      'The water goes brown. You change it, and it goes brown again. You change it eleven times.',
      'You find a button in the cuff that isn’t yours, and you don’t know whose it is. It’s mother-of-pearl. It’s got a bit of white thread in it still.',
      { choice: [
        { text: 'Sew it on.', do: { m: { stress: 2 } }, then: ['It looks nice there. The driver says so. You find yourself holding on to it when you’re talking to people.'] },
        { text: 'Put it down the drain.', do: { m: { stress: 4 } }, then: ['It gets stuck. You can see it down there, shining, every time that you brush your teeth.'] },
      ] },
    ],
  },
  {
    id: 'h.wrestling', title: 'WRESTLING', when: WINTER,
    beats: [
      'It’s snowed in for the week, and the television only gets wrestling. You and the driver watch it with your feet in one bucket of hot water.',
      'player: Bite him! He has an ear right there! Bite it!',
      'She’s laughing. She’d forgotten that she isn’t supposed to. She tells you that you’ve got no idea about the rules, and you say that you’re the one who makes the rules, and she throws a sock at you.',
      'It hits you in the face. You both stop.',
      'You can see her remembering who you are.',
      '“Ariun Baildan Daguulagch,” she says, “I didn’t–”',
      'player: Throw the other one! Please.',
      { do: { m: { stress: -8 } } },
      'She doesn’t throw it. She folds it up, and she takes her feet out of the bucket so that you can have the water to yourself.',
    ],
  },
  {
    id: 'h.goats', title: 'THE SHED', when: WINTER,
    beats: [
      'You spend nine days in a goat shed with the snow up to the hinges. You’ve been in worse hotels.',
      'You milk them in the morning, and you’re still good at it. One of them takes against you and eats your notes. You read them the Second Goddess’s book, and the brown one likes it best.',
      'It smells like when you were small. You sleep in a heap with them. You don’t pray at five on the third day, because you’ve slept straight through it, and nothing happens at all.',
      'eejee: ..?',
      'Eejee’s been in the rafters all this time. They’d like to know when you’re going back.',
      { choice: [
        { text: '“Tomorrow.”', do: { m: { stress: -8, energy: 20 }, bond: { eejee: 3 } }, eejee: 'byerley', then: ['You go back tomorrow.'] },
        { text: '“I could stay here.”', do: { m: { stress: -14, energy: 20 }, bond: { eejee: -4 } },
          then: ['You could. You could really just do that. You think about it for an hour with your hands under a warm goat.', 'Then there’s a knock at the door. They’ve followed your footprints. There are forty of them out there, and they’ve brought you your drum.'] },
      ] },
    ],
  },
  {
    id: 'h.red', title: 'GRAPE JUICE', once: true, when: { all: [AT('japan'), { flag: 'redMoved' }, FREE('reddesire')] }, priority: 2,
    beats: [
      'You’re cold, and you’ve got a fever, and Red Desire’s room over the rice shop is the nearest place. She opens the door in her red headband and her slippers.',
      'reddesire: Dearest Khan! You are a trial to look at. Take those boots off.',
      'She puts you in her bed. She makes you soup, and she drinks her grape juice out of a wine glass at the bedside, and she tells you about her week. She’s lost a glove. The woman next door has let her hold the baby.',
      'player: Do you not watch the news?',
      'reddesire: I pray for everybody in it.',
      'player: Which side?',
      'She looks at you as if you’d asked her which leg she walks on.',
      'reddesire: I don’t understand the question.',
      { do: { bond: { reddesire: 6 }, m: { stress: -14, energy: 20 } } },
      'She sleeps in the armchair. She prays out loud for you when she thinks you’re asleep, and she only asks for small things. She asks if you could be warm. You put the pillow over your head.',
    ],
  },
  {
    id: 'h.poster', title: 'THE BARBER',
    beats: [
      'They say you’ve got to cut your hair off, because there’s a poster. The barber’s about eighty, and his hands are perfectly steady.',
      'stranger: Bit off the ends?',
      'player: All of it!',
      'It comes off in one long tail, and you feel your neck get cold. You look like a boy with big ears.',
      'He tells you about his wife the entire time. She died a few months ago. She was coming home from the market, and there were some people in the road singing.',
      'stranger: They weren’t bad kids. They’d just got themselves worked up.',
      'He’s got the razor against the back of your ear. He brushes you down, and he holds the mirror up so that you can see behind you, and he looks at you in it for a while.',
      'stranger: There you are. No charge.',
      { do: [hot(-6), { m: { stress: 8 } }] },
      'You ask him what he did with the hair, and he says he always throws it out for the birds.',
    ],
  },
]);

// ═════════════════════════ ON THE ROAD ═════════════════════════
const TRAVEL = pool('travel', [
  {
    id: 'v.plane', title: 'SEAT 22B',
    beats: [
      'You’re in the middle seat in a wig, on a plane full of people who are going to see their families.',
      'The man by the window has photographs. He shows you all of his grandchildren. He’s got nine, and there’s one who’s just started to run, and he does an impression of it with two fingers on his tray table.',
      'stranger: My wife wants us to move out to the coast. Until it’s blown over. That girl, you know. The one with the drum.',
      'player: Are you frightened of her?',
      'stranger: Me? No.',
      'He thinks about it over the peanuts.',
      'stranger: I think someone ought to give her a hug, and then hang her.',
      'You laugh so loudly that the stewardess comes. He’s very pleased with that, and he gives you his peanuts.',
    ],
  },
  {
    id: 'v.truck', title: 'THE BACK OF THE TRUCK',
    beats: [
      'It’s three days in the back of a truck, on sacks of onions. You’ve got the statues between your knees so that they won’t chip.',
      'You love it, honestly. You lie on your back and watch the stars go by backward. You teach the others the rude version of the Third Goddess’s hymn.',
      'On the second night you stop to let a line of people cross. They’re coming the other way, with strollers and mattresses, and one of them’s carrying a sewing machine.',
      'player: Where are they going?',
      '“Away from where we’re going,” says the driver.',
      'You wave to them, and you hold up the First Goddess to give them a blessing. A woman sees her, and she picks up her little boy and starts to run, straight off the road and into the dark.',
      { do: { m: { stress: 5 } } },
    ],
  },
  {
    id: 'v.sea', title: 'THE FERRY',
    beats: [
      'You’d only seen the sea from the shore before. Now there’s nothing else, and it’s four in the morning, and you’ve been sick over the rail.',
      'You pray to the Second Goddess. It’s hers, after all. You tell her that it’s very big and that you don’t care for it.',
      'eejee: ..!',
      'Eejee loves it. They go skipping off over the water, and it turns yellow wherever they’ve been.',
      'You watch them for ages. You’re thinking of when you were small, and you asked them what the sea was like, and they didn’t know either.',
      { do: { m: { stress: -8, gGodolphin: 1 }, bond: { eejee: 2 } } },
      'There’s a suitcase floating by, and then a few more. The man at the rail says that a boat went down here on Sunday. They were trying to get out before you came.',
    ],
  },
  {
    id: 'v.border', title: 'THE STAMP',
    beats: [
      'The border guard opens your passport. He looks at the picture, and he looks at your face, and he doesn’t say a thing.',
      'You’ve got your hand on the door handle. The driver’s got hers under the seat.',
      'He stamps it. He leans down to the window to give it back to you, and his sleeve rides up, and there’s a bit of yellow string.',
      'stranger: Go well, Ariun Baildan Daguulagch.',
      'You’re a kilometer down the road before anyone breathes. Then you’re all shouting and hitting each other, and the driver leans on the horn.',
      'Behind you there’s a long line of cars at the barrier, and he’s having them all get out.',
      { do: hot(-3) },
    ],
  },
  {
    id: 'v.seatbelt', title: 'THE BACK SEAT',
    beats: [
      'The three statues get the back seat. You’ve put a seat belt on them. The First Goddess always wants to be by the window.',
      'You play a game with the driver, where you’ve got to spot things. She’s not allowed to beat you anymore, so she lets a red car go by and says nothing.',
      'player: You saw that! You are throwing the game!',
      '“I didn’t see it.”',
      'It’s a long road. You see eleven red cars, and a stork, and a school with the windows out. You both see the thing in the tree. You wait for her to say it, and she’s waiting for you.',
      'player: I do not want to play this now.',
      { do: { m: { stress: 4 } } },
    ],
  },
  {
    id: 'v.station', title: 'THE WAITING ROOM',
    beats: [
      'The train’s nine hours late, so you’re all asleep on the floor of a station. You’ve got your head on somebody’s boots.',
      'You wake up, and there’s a girl of about four looking at you with a biscuit.',
      'player: Hello! What are you called?',
      'She won’t say. She’s got a door key on a string around her neck, and a coat on over her pajamas.',
      'player: Where is your mother?',
      'She points at the ticket office. It’s been boarded up. She gives you the biscuit, and it’s been sucked, and you eat it because it’s rude not to.',
      'You look at the key. It’s got the name of a street on it, on a bit of tape, and you preached in that street two weeks ago. There isn’t a lot of it left.',
      { do: { m: { stress: 7 } } },
      'You put your scarf on her, and you go to find somebody who works here. When you come back there’s a woman kneeling down in front of her, doing her coat up, and she’s crying and laughing, and she’s so angry with her for wandering off.',
      'She sees your scarf. Then she sees you. She picks the girl up and backs away the entire length of the platform, and she doesn’t turn around until she’s at the stairs.',
    ],
  },
], { cooldown: 10 });

export default {
  events: [PROPHECY, LEAVE, ...TURN, ...PREACH, ...PREACH_AT, ...UNHEARD, ...UNHEARD_AT, ...CONVERT, ...CONVERT_AT, ...STRIKE, ...STRIKE_AT, ...HIDE, ...TRAVEL],
};
