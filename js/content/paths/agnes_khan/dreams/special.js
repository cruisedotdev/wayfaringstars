// The dreams that come by themselves (dream:special): they play instead of the three lights.
//   khan.dream.first   the first night · khan.oath  the first night of 2003 · the two winters in the village
//   after what happened to Rosebud, Praetor and the one she swore · after she's told somebody · Lüft's fall
//   the Second's warnings, if there's nobody by the end · the prophecy refused · 2005, up to the last night
//   and nights with nothing in them but the three of them.
// Darley never comes again once she's been refused (prophecyRefused, from June 2004): W.NOT_COLD, or W.three(with
// all three, with two) around the beat. The 2002 nights and the oath are always before that.
import * as W from './when.js';
import { GOD, GODS, OATHS, after, before, between, closest, kh, swear } from '../mech.js';

const { H } = W;
const c = (g) => GOD[g].color;
// A night like this counts for the one she's been going to, so it doesn't cost her anything.
const counts = (g = null) => (ctx) => {
  const who = g || kh(ctx.game).lastGod || closest(ctx.game);
  return [{ do: { m: { ...Object.fromEntries(GODS.map((x) => [GOD[x].m, x === who ? 1.9 : 0.4])), heresy: -1 } }, silent: true }];
};
const special = (id, priority, title, when, beats, g = null) => ({ id, pool: 'dream:special', once: true, priority, title, card: false, when, beats: [...beats, counts(g)] });

// ───────────────────────── the first night ─────────────────────────
const FIRST = special('khan.dream.first', 100, 'THREE LIGHTS', null, [
  'You’ve dreamed about them before. They were always made of wood, like the ones on your shelf, and they never moved.',
  'Tonight it’s dark, and there’s wet grass under your bare feet, and there are three lights standing in it. One is red, one is blue, and one is amber.',
  'They’re looking at you. You couldn’t say how a light does that, but you’ve gone hot all over.',
  'darley: Hey! It’s her! It’s the loud one!',
  'godolphin: Don’t shout, she’s shaking.',
  'byerley: She’s slouching, is what she’s doing!',
  'You’ve prayed at five in the morning since you were six years old. You prayed with a fever, and you prayed on the airplane. It’s always been Eejee who told you what they want. You’ve never heard it from them.',
  'You’ve got nine different hymns ready for this. You open your mouth.',
  'player: It’s me.',
  'darley: Yeah! We know!',
  { choice: [
    { text: 'Throw yourself on the ground.', do: { stats: { willpower: 3 } }, then: ['You go down flat with your arms out. You get a mouthful of grass, and it tastes like grass.', 'byerley: Up! You can’t see anything from down there!'] },
    { text: '“Why tonight?”', do: { stats: { intelligence: 3 } }, then: ['godolphin: You were ready.', 'byerley: You were on time.', 'darley: We’ve been trying for ages! You’re such a heavy sleeper!'] },
    { text: '“I, Agnes Khan, am your servant until I die!”', do: { stats: { charisma: 3 } }, then: ['It echoes for a while.', 'darley: Haha! She even does it here!'] },
  ] },
  'godolphin: You want to know if you’re allowed to come back. You are. We’ll be here every night.',
  'darley: You go to sleep, and you pick one of us, and you come on over! That’s it!',
  'byerley: ONE. There’s only one of you, and a night’s short.',
  'player: But I love all of you! How can I choose?!',
  'godolphin: We know you do. But we’re very old, and we’re slow to get to know anybody. It takes years. If you go to someone different every night, you won’t get much further than hello.',
  'player: And the other two will be angry?',
  'They laugh, all three of them, and it flattens the grass.',
  'darley: Us? Nah! We’re sisters!',
  'byerley: And you’ve got to be ASLEEP. If you’re up all night, drinking or praying or running about, you won’t find us. I don’t want to hear any excuses.',
  'player: What shall I call you?',
  'The lights look at each other.',
  'godolphin: We’ll tell you that when we know you a little better.',
  { prompt: 'It’s nearly five. There’s time for one of them.', choice: [
    { text: 'The red light', light: c('darley'), do: { m: { gDarley: 2 } }, then: ['You run at her. It’s so warm that your eyes water, and somebody ruffles your hair with a very hot hand.', 'darley: You’re all right, little lamb! Come and see me again!'] },
    { text: 'The blue light', light: c('godolphin'), do: { m: { gGodolphin: 2 } }, then: ['You walk up to her. Before you can say it, she tells you that no, she isn’t disappointed, and yes, your singing is lovely.', 'You’ve got nothing left to ask her. You just stand there and breathe.'] },
    { text: 'The amber light', light: c('byerley'), do: { m: { gByerley: 2 } }, then: ['byerley: You came to me FIRST?', 'player: Yes, Third Goddess!', 'byerley: ...Nobody does that. Chin up. Dismissed!'] },
  ] },
  'You wake up with your face soaking wet, and your heart’s going like the drum.',
  { if: W.ROOM214, then: [
    'luft: Dude. Are you crying?',
    'player: YES!',
    'luft: ...Do you want me to, like, get someone?',
    'You tell her that you’ve already got everyone. She puts the pillow over her head.',
  ] },
]);

// ───────────────────────── the oath (early 2003): the hinge of the game ─────────────────────────
// Who each of them is, why it should be her, and what it'd cost. The goddesses don't pick for you.
const ROW = {
  luft: [
    'Lüft’s first. She’s in her socks, and her ears are flat, even here. Her house threw her out, and her sister sleeps next door and wins everything there is to win. A dropped spoon hurts her. She gets up and runs on that every day.',
    'byerley: She’s the best of the four, today. She’s got the engine for it.',
    'godolphin: She’s already hurt, though. She’ll tear sooner than the others. And you’d have to lie there every night, two meters away from her, and listen.',
  ],
  flight: [
    'Then there’s Flight, your cousin, with grease on her chin. She watched you try to eat a frog when you were four. She’s the cleverest person you know, and she tells everybody so, and she eats by herself.',
    'darley: She gets so ANGRY! I love her! You look at her wrong and she’s off like a rocket!',
    'byerley: She learns fast. Hate would go straight to her legs. But she’s no better than good, today, and good is a long way down.',
  ],
  flora: [
    'Flora’s got dirt under her nails. She’s the eldest, and she’s spent years wiping noses and making soup for the rest of you. She won the Ōka Shō in her mother’s old boots, a long time ago now. Both of her little sisters are faster than she is, and she claps for them.',
    'byerley: It’s late for her. I won’t lie to you, greenhorn, it might be too late. But she’ll take more than the other three put together before she goes down.',
    'godolphin: She’s never hated anybody. You’d have to teach her how.',
  ],
  caviar: [
    'The last one is Black Caviar, from next door. She’s built like a barn. She’s never been beaten, not once, and she still hides behind König when somebody asks for her autograph. You can see the light of her lamp under the door at night.',
    'darley: She’s never LOST, little lamb! What if she never did?!',
    'byerley: She’s a sprinter. The top of the world is twenty-four hundred meters. You’d be dragging that body to twice what it’s made for, and it’ll fight you all the way there.',
  ],
};
const HINT = {
  luft: 'Fast already. Wears down quickly. Your roommate',
  flight: 'Hate makes her faster than the others. Your cousin',
  flora: 'Hard. Oldest and slowest, and takes the most',
  caviar: 'Very hard. A sprinter, and she breaks easily',
};
const LOOK = {
  luft: [
    'You stop in front of Lüft. She’s frowning in her sleep. You’ve shared a room with her for a year, and you know that she does that until about three.',
    'player: She has been thrown away. If she was number one, nobody could ever do it to her again.',
    'godolphin: She might have been your friend, you know. She’s starting to be.',
    'player: I know.',
  ],
  flight: [
    'You stop in front of Flight. She’s talking in her sleep, and it’s all numbers.',
    'player: They laugh at her. She says that she’ll fly, and they all laugh. They wouldn’t laugh at number one.',
    'godolphin: She’s asked you to come and look at her wings four times now.',
    'player: I know. I’ve got no time to look at wings.',
  ],
  flora: [
    'You stop in front of Flora. She’s smiling. Somebody has buttoned her cardigan wrong, and it must’ve been her.',
    'player: She gave it all to us. She gave us the soup, and the good blanket, and her races, too. Somebody must give it back to her.',
    'byerley: Like this?',
    'player: How else?',
  ],
  caviar: [
    'You stop in front of Caviar. You only come up to her collarbone. Her hands are balled up in her sleeves.',
    'You promised yourself once, in the great hall, that you’d never do this to her. She’d just offered you a sandwich.',
    'player: She has been given the best body in the world, and she’s sorry about it! She says sorry to doors! She must never be sorry again!',
    'darley: She’s going to be so scared of you.',
    'player: Yes. She will run.',
  ],
};
const WAKE = {
  luft: [
    'You wake up, and she’s right there. She’s got one arm hanging out of the bed, and her mouth’s open.',
    'player: Good morning, my champion.',
    'luft: ...What? It’s four in the morning, dude.',
    'You lie on your side and look at her until it’s time to pray. You get to do this for her. You’ve never been so happy, and you feel like you’re going to be sick.',
  ],
  flight: [
    'You wake up. There’s a drill going, one floor above you, at four in the morning. It stops, and somebody says “fuck”, and it starts again.',
    'She has no idea. She’s up there in her goggles, all alone, and she’s going to be the best in the world.',
    'You tell her so, through the ceiling, in a whisper. It’s the last nice thing that you’re going to say to her.',
  ],
  flora: [
    'You wake up. When you lean out of the window you can see the greenhouse, and the lamp’s already on in there. She’s always up at three.',
    'She’d make you cocoa if you went down now. She’d put a blanket around you, and she’d ask you what you dreamed about.',
    'You shut the window. You can’t go down there for cocoa anymore.',
  ],
  caviar: [
    'You wake up. You go out into the corridor in your socks, and there’s a strip of yellow light under the door of 216.',
    'You sit down across from it with your back against the wall. You can hear her turning over in there.',
    'player: I am so sorry. You will be magnificent.',
    'You stay until it’s time to pray.',
  ],
};
const choose = () => [{
  prompt: 'Who will you swear to them?',
  choice: OATHS.map((id) => ({ text: `{cast:${id}}`, hint: HINT[id], then: () => [
    ...LOOK[id],
    { prompt: 'It’s for good. You can’t swear another one.', choice: [
      { text: `Swear {cast:${id}} to them.`, do: { fn: swear(id), m: { heresy: -5, gDarley: 1, gGodolphin: 1, gByerley: 1 }, stats: { willpower: 10 } }, then: () => [
        `player: I swear {cast:${id}} to you! I will make her the greatest runner in the world, and she shall hate me for it until the day that I die!`,
        'The red hand comes down on your head first, and it’s hot. Then the blue one, and then the amber one, and that one’s heavy. They’re all so gentle. It’s quiet for a while.',
        'godolphin: Thank you, Khan.',
        'You look up. All of the others are gone, and the one you chose has opened her eyes. She’s looking straight at you, and she’s already angry.',
        { if: id === 'luft' ? W.ROOM214 : W.TRACEN, then: WAKE[id], else: [
          'You wake up, and it’s still dark. You say her name out loud, to see what it sounds like now.',
          'It sounds the same. You say it until it’s time to pray.',
        ] },
      ] },
      { text: 'Look at the others again.', then: () => choose() },
    ] },
  ] })),
}];
const OATH = {
  id: 'khan.oath', pool: 'dream:special', priority: 90, once: true, title: 'THE OATH', card: false,
  when: { all: [{ calYear: { gte: 2003 } }, { notFlag: 'oath' }] },
  beats: [
    'You don’t have to walk tonight. All three of them are right in front of you, side by side, and the grass is white with frost.',
    'None of them makes a joke. The First has got her hands behind her back.',
    { if: { any: [{ flag: 'rosebudEnd', eq: 'won' }, { flag: 'sunriseEnd', eq: 'won' }] }, then: [
      'darley: It works. We weren’t sure! But you made a girl hate you, and she went out there and won. You really did that!',
    ], else: [
      'byerley: You’ve been at it for a year, and you’ve got nothing to show for it. We’re not here to shout about that. You were learning.',
    ] },
    { if: { any: [{ flag: 'rosebudEnd', eq: 'broke' }, { flag: 'sunriseEnd', eq: 'broke' }] }, then: [
      'player: One of them broke.',
      'godolphin: Yes. You learned from that, too.',
    ] },
    'byerley: Last year was practice.',
    'player: Practice for what?',
    'darley: For the real one!',
    'godolphin: We’d like you to give us somebody, Khan. One girl. You’ll make her the best there is.',
    'player: In the Tennō Shō?',
    'byerley: In the WORLD. Number one. With every other name there is written underneath hers.',
    'Your knees go. You know who’s number one. You see her at breakfast. She’s two meters tall in her steel boots, and she’s never once lost her temper.',
    'player: That will take years!',
    'byerley: You’ve got three. The last night of December, 2005.',
    'player: And if I am not finished by then?',
    'darley: You will be!',
    'godolphin: She’ll have to hate you. It won’t be for one race, this time. It’ll be all of it, every day, for as long as it takes. She won’t ever thank you. Some of the others will hate you for it, too.',
    'You’ve known since you were a child that this was what you were for. You’ve just never had it said to your face.',
    'player: Who is it?',
    'byerley: That’s up to you. Pick with your head on. Once you’ve sworn her there’s no swapping. You can’t give her back because she’s slow, or because she cries. You can’t give her back because you like her.',
    'The frost lights up behind them. There are four girls standing in it with their eyes shut, asleep on their feet. You know all of them.',
    '--',
    ...ROW.luft, '--', ...ROW.flight, '--', ...ROW.flora, '--', ...ROW.caviar, '--',
    'They step back, all three of them, to give you room.',
    choose,
  ],
};

// ───────────────────────── the village ─────────────────────────
const VILLAGE = [
  special('khan.dream.raid', 70, 'TRUCKS', { all: [after(2002, 21), W.WINTER, W.NOT_COLD] }, [
    'There aren’t any lights tonight. There’s snow, and you’re very small, and you’re lying on your stomach.',
    'You know where you are. You can see the back of the church over the top of the snowbank, and the window’s lit.',
    'You hear them before you see them. They’re changing gear on the hill.',
    'player: No.',
    'There are three of them. The men get down, and they’re stamping their feet, because it’s cold. One’s telling a joke. You can hear that it’s a joke, and you can hear that the others have heard it already.',
    'Then the snow turns orange. The icicles let go of the roof, one after the other. It smells like when Emee singes the hair off a sheep’s head, and it’s so much, it’s in your mouth.',
    'Somebody comes out through the window, headfirst, and drops. She tries to get up on her elbows. The backs of her hands have come open, and they’re leaving marks on the snow. You know who it is.',
    'She’s seen you. She lifts up her head and she takes a breath.',
    'You know what comes now. You’ve known every word of it since that night.',
    'Then there’s a hand over your eyes, and it’s cool, and it smells of rain.',
    'godolphin: Not that part.',
    { choice: [
      { text: 'Let her cover your eyes.', do: { m: { stress: -6, gGodolphin: 1 } }, then: [
        'It goes dark, and there’s the sound of the sea, very close, right on top of everything. You can tell that somebody’s still talking behind it.',
        'godolphin: You don’t need that one, Khan. You’ve got us.',
        'You hold on to her wrist with both hands, and you don’t look.',
      ] },
      { text: 'Pull her hand away.', do: { stats: { willpower: 8 }, m: { stress: 12 } }, then: [
        'You get it off. You’re six years old and you’re stronger than you look.',
        'Your mother says it. She says it straight at you, with smoke coming out of her mouth, and she gets all the way to the end.',
        'Then she puts her cheek down on the snow, and it hisses.',
        'Somebody hot picks you up from behind and runs with you. She doesn’t stop running.',
        'darley: That’s enough. That’s enough, I’ve got you. Don’t look back.',
      ] },
    ] },
    'You wake up with your own hand clamped over your mouth. You’ve bitten it.',
    { if: W.ROOM214, then: [
      'luft: You okay?',
      'player: I was dreaming about dinner!',
      'She doesn’t believe you. She turns over, and she doesn’t ask, and you’ve never been so grateful to anybody.',
    ] },
  ], 'godolphin'),

  special('khan.dream.raid2', 68, 'THE STEP', { all: [after(2004, 20), W.WINTER, { seen: 'khan.dream.raid' }, W.NOT_COLD] }, [
    'It’s still standing.',
    'It’s a winter afternoon, and the sun’s out, and the smoke’s going straight up from the stovepipe like it should. The door’s open. Your mother’s standing in it with her sleeves pushed up.',
    '“It’s warm in here,” she says. “Come in, you stubborn thing.”',
    'You’re out in the road with your arms folded. You’re six. You don’t like it in there. It’s dark, and there are three wooden ladies at the back, and they stare at you.',
    { choice: [
      { text: 'Go in.', do: { stats: { willpower: 6 }, m: { stress: 6 } }, then: [
        'You unfold your arms, and you run. You’ve never wanted to win anything like this. The road gets longer.',
        'She holds the door for you as long as she can. She’s letting all of the heat out.',
      ] },
      { text: 'Stay out here, with the goats.', do: { m: { stress: 8 } }, then: [
        'You shake your head. You did that every time.',
        'She sighs, and then she laughs, and she says that she’ll leave you a dumpling. She shuts the door, so it stays warm for the others.',
      ] },
      { text: 'Tell her about the trucks.', do: { stats: { intelligence: 6 }, m: { stress: 8 } }, then: [
        'You’ve only got the words that you had when you were six. You tell her that there’s trucks.',
        '“What trucks?” she says. She looks over your head, at the road. It’s empty, and it’s such a nice day.',
      ] },
    ] },
    'The three lights are by the gate. They’re waiting for you to be finished.',
    'godolphin: Come away now, Khan.',
    'You go. She’s right, it’s getting dark. You look back at the turn in the road, and there’s smoke coming out of the pipe.',
  ], 'godolphin'),
];

// ───────────────────────── 2002: Rosebud and Praetor ─────────────────────────
const PRACTICE = [
  special('khan.dream.won.rosebud', 65, 'ROSEBUD’S MILE', { flag: 'rosebudEnd', eq: 'won' }, [
    'They’re doing the race when you get there. They’re doing all of it, right there in the grass, and the First is being Rosebud.',
    'darley: And I’m coming! I’m coming on the outside! I’m so ANGRY!',
    'byerley: You’re not angry enough. She had her teeth showing.',
    'darley: GRAAAH!',
    'The Second’s being the other seventeen runners. She’s strolling along behind and falling over at the right moments.',
    'You have to sit down, because you’re laughing too hard to stand. Then you’re crying a bit. She was second by a neck. She told everyone that second was fine, and she had this horrible smile on when she said it. She’ll never have to do that again.',
    'byerley: Did she thank you?',
    'player: She spat on my shoe!',
    'darley: That’s so GOOD!',
    'You show them which shoe. The Third gets down on one knee to look at it.',
    'player: She says that she can’t remember winning. She only remembers my face.',
    'godolphin: That bothers you.',
    'player: ...It was such a good stretch. She should have it.',
    { choice: [
      { text: '“You remember it for her. All of it.”', do: { stats: { intelligence: 5 } }, then: ['godolphin: We will.', 'She says it back to you, the gate and the turn and the last hundred meters. She’s got every stride. You wish that Rosebud could hear it.'] },
      { text: '“I’d have liked to congratulate her.”', do: { m: { stress: -4 } }, then: ['godolphin: I know. Tell us, then. Go on, congratulate us.', 'You shake hands with all three of them, and you tell them what a wonderful stretch it was.'] },
      { text: '“Can we do it again? From the gate?”', do: { stats: { charisma: 5 } }, then: ['You do it nine more times. You get to be Rosebud for the last one, and the three of them stand at the line and scream for you.'] },
    ] },
    'It works. That’s all you can think about when you wake up. It really works.',
  ]),
  special('khan.dream.won.sunrise', 65, 'THE AUTUMN SHIELD', { flag: 'sunriseEnd', eq: 'won' }, [
    'There’s a picnic on the finishing line at Tokyo Racecourse. They’ve got the big shield from the Tennō Shō lying flat on the turf, and they’re using it as a plate.',
    'darley: Sit, sit! Have a sausage! She was AMAZING!',
    'They all look so happy. The Second’s taken her shoes off. You eat a sausage off the most famous shield in the country, and you tell them about the last furlong, and the First keeps on grabbing your arm at the good parts.',
    'player: She was very calm with me, afterward.',
    'byerley: Calm?',
    'player: She said that I was the worst year of her life, and she’d like me to move, please. She wasn’t even red.',
    'The First stops chewing.',
    'byerley: It was five months.',
    'player: That’s what I thought!',
    'godolphin: You were waiting for her to shout at you. You miss it.',
    { choice: [
      { text: '“Where did it go? She was always so scared of it.”', do: { stats: { intelligence: 5 } }, then: ['byerley: She ran it. It’s in the turf, about two hundred meters out.', 'You look over at the place. It’s only grass, and it’s been mowed.'] },
      { text: '“She had the shield in her arms.”', do: { stats: { willpower: 5 } }, then: ['godolphin: Yes. She’ll have it for the rest of her life. She’ll have the other thing, too.', 'You think about the two of them next to each other, on a shelf.'] },
      { text: 'Have another sausage.', do: { m: { stress: -5, energy: 4 } }, then: ['darley: That’s the spirit!', 'You have four.'] },
    ] },
    'byerley: You’re getting good at this, greenhorn. We’ve been talking about you.',
    'She won’t say what they’ve been saying. The First winks.',
  ]),
  special('khan.dream.lost.practice', 63, 'NOT ENOUGH', { any: [{ flag: 'rosebudEnd', eq: 'lost' }, { flag: 'sunriseEnd', eq: 'lost' }] }, [
    'They’ve got a fire bucket and three stools out, and they’ve left one for you. You don’t sit down.',
    'player: She lost.',
    'byerley: We saw.',
    'player: I made her hate me, and she lost anyway!',
    'byerley: You made her annoyed. There’s a difference. Annoyed is good for about two lengths.',
    'You feel sick. You were awake for nights over that girl, and you’d thought that it was so much.',
    'godolphin: You held back. You kept seeing her face.',
    'player: Yes.',
    'darley: That’s only because you’re nice! It’s not a bad thing to be!',
    'byerley: It’s a bad thing for HER. She’s gone home without the one race that she wanted, and she’ll be wondering about it when she’s eighty. Was that nice?',
    { choice: [
      { text: '“No.”', do: { stats: { willpower: 6 } }, then: ['It’s true, you can’t get around it. If you’d been worse, she’d have won. You turn it over and over, and it’s still true.'] },
      { text: '“She smiled at me afterward.”', do: { m: { stress: -4 } }, then: ['godolphin: Did you like it?', 'player: ...Very much.', 'None of them says anything for a moment. The First gives you a mandarin.'] },
      { text: '“I shall be horrible next time!”', do: { stats: { charisma: 6 } }, then: ['darley: Haha! There she is!', 'byerley: I’ll hold you to it.'] },
    ] },
  ]),
  special('khan.dream.break.rosebud', 82, 'HER SHOES', { flag: 'rosebudEnd', eq: 'broke' }, [
    'There’s a pair of running shoes in the grass, side by side, with the laces tied together. You know whose they are. There’s a red ribbon on the left one. The ribbon on the right one’s supposed to be white, and it’s red, too.',
    'The three of them are sitting around the shoes, and they’ve left a gap for you.',
    'player: She’s gone home. I carried her bag down. Her mother thanked me for it.',
    'None of them tells you off. You’d been waiting for it all day.',
    'player: I told her to go past me, and she wouldn’t. She wanted to be behind me. I broke her.',
    'darley: Yeah. Come here.',
    'player: Is that what you wanted?',
    'darley: No! Of course not! None of us wanted that!',
    'You believe it. She’s got tears dripping off her chin, and they’re sizzling in the grass.',
    { choice: [
      { text: '“I went too fast.”', do: { stats: { intelligence: 7 } }, then: ['byerley: You did. You saw that she was tired and you leaned on it. What’ll you do next time?', 'player: Let her rest, before she needs it.', 'byerley: Say it again.', 'You say it until it’s only words.'] },
      { text: '“I don’t want to do it again.”', do: { m: { stress: -6 } }, then: ['godolphin: No. Not tonight, you don’t.', 'She’s got your head in her lap. She’s combing your hair with her fingers.', 'godolphin: You’d leave the next one to be second all her life, then?', 'You hadn’t thought about the next one.'] },
      { text: '“Will she be all right?”', do: { stats: { charisma: 6 } }, then: ['godolphin: She’ll be somebody who used to run. There are a lot of those. They have gardens.', 'player: She didn’t want a garden.', 'godolphin: No.'] },
    ] },
    'byerley: You’ll be better at it. That’s the only thing you can do for her now.',
    'When you leave, you look around for the shoes, to straighten them. Somebody’s already put them away.',
  ]),
  special('khan.dream.break.sunrise', 82, 'THE EMPTY GATE', { flag: 'sunriseEnd', eq: 'broke' }, [
    'Your eye doesn’t hurt here. You put your hand up, and the stitches are gone.',
    'You’re at Tokyo Racecourse, in the infield, and it’s the autumn Tennō Shō. Eighteen gates are open. One of them’s got nobody in it.',
    'The bell goes, and the field goes, and it all goes on without her. She’d have been on the outside by now. She’d have been bright red.',
    'byerley: Call the roll.',
    'She’s standing next to you with a clipboard. The other two are behind her, and they’re being very quiet.',
    'player: I don’t want to.',
    'byerley: I know. Call it.',
    'You call it. You call out seventeen names, and they answer you from the back straight. Then you get to hers.',
    { choice: [
      { text: '“Praetor.”', do: { stats: { willpower: 7 } }, then: ['You say it loudly, the way that you say everything. It goes across the turf and up into the empty stand, and it takes a long time to come back.', 'byerley: Again. She was somebody.', 'You say it again.'] },
      { text: '“Absent.”', do: { stats: { intelligence: 7 } }, then: ['byerley: Reason?', 'player: ...Me.', 'She writes it down. She’s got very small handwriting, and she shows you the page, so you know that it’s been written.'] },
      { text: 'You can’t say it.', do: { m: { stress: -5 } }, then: ['Your mouth’s open, and there’s nothing in it. The First comes over and says it for you, very softly, with her hand on the back of your neck.'] },
    ] },
    'godolphin: She was scared of herself before she ever met you, Khan. She was so tired of it.',
    'player: That doesn’t help.',
    'godolphin: No. But it’s true.',
    'The race finishes. You don’t look to see who won.',
  ]),
];

// ───────────────────────── the one she swore ─────────────────────────
// yes: who's with her if she goes on · two: the same, once Darley's gone.
const AFTER_BREAK = (yes, two = yes) => ({ prompt: 'She’ll be back in a few months. What then?', choice: [
  { text: '“I’ll leave her alone.”', do: { m: { stress: -5 } }, then: ['byerley: Then she’ll have been through that for nothing.', 'player: Yes.', 'byerley: ...We’d have nobody, greenhorn. There isn’t a second one. I’m only telling you what it costs.'] },
  { text: '“I’ll tell her that I’m sorry.”', do: { m: { stress: -3 }, stats: { charisma: 5 } }, then: ['godolphin: You could. She’d have less to run from. You’d both have to start over.', 'She doesn’t tell you not to do it. She only looks tired.'] },
  { text: '“I’ll go on.”', do: { stats: { willpower: 8 }, m: { stress: 5 } }, then: [W.three(yes, two), 'byerley: She won’t get up a second time. Remember that. There’s no third try.'] },
] });
const SWORN = [
  special('khan.dream.break.luft', 85, 'HER BED', { all: [W.OATH('luft'), { flag: 'oathOut' }, { flag: 'oathBroken', eq: 1 }] }, [
    'It’s your room. It’s 214, right down to the stain on the ceiling. Lüft’s bed has been made. She never makes it.',
    { if: { phase: 'post' }, then: [{ if: { flag: 'expelled' }, then: ['You don’t live here anymore. It’s where she always is when you think of her.'], else: ['You don’t live here anymore. Neither of you does. It’s where she always is when you think of her.'] }],
      else: [{ if: { flag: 'dormD' }, then: ['You moved out of here. It’s still where she is when you think of her.'] }] },
    W.three('The three of them are sitting on it in a row, squashed up against each other, with their knees together.',
      'The two of them are sitting on it side by side, with their knees together.'),
    'player: Get off of there.',
    'You’ve never talked to them like that. It comes out before you can stop it.',
    'player: That’s hers. Get off of her bed.',
    'They get up, and the Third’s up first. She smooths the blanket flat behind her.',
    'It’s so quiet. You’ve been told to be quiet for a year and more, and now you’ve finally got it, and you can hear the radiator, and you want to put your head through the wall.',
    { if: W.BY_POST, then: ['player: She was out there all night, and I was asleep. I was eight days away, in my bed.'], else: ['player: She was lying there with her leg the wrong way around, and she asked me if it was fast.'] },
    'godolphin: I heard her.',
    'player: I only had to leave her alone for one day.',
    W.three('The First’s crouched down in front of the bed. There’s a sock underneath it. She picks it up, and she doesn’t know what to do with it, and she puts it on the pillow.',
      'The Second’s crouched down in front of the bed. There’s a sock underneath it. She picks it up, and she doesn’t know what to do with it, and she puts it on the pillow.'),
    AFTER_BREAK('darley: Yeah? You’re sure? ...Okay. Okay, then we’re with you.', 'godolphin: You’re sure? ...All right. Then we’re with you, Khan.'),
  ]),
  special('khan.dream.break.flight', 85, 'THE WING', { all: [W.OATH('flight'), { flag: 'oathOut' }, { flag: 'oathBroken', eq: 1 }] }, [
    'There’s a wing in the grass, a big one, made of cloth and wire. It’s got a hole in it that you could climb through.',
    W.three('All three of them are trying to mend it. The First’s holding a piece of wire in her teeth, and she’s melted the glue. The Second’s sewing, but it’s sideways.',
      'The two of them are trying to mend it. The Third’s got glue all over her gloves. The Second’s sewing, but it’s sideways.'),
    'byerley: This goes in there! No! THERE!',
    W.three('darley: It doesn’t fit there!', 'godolphin: I don’t think that it fits there.'),
    'player: You’re doing it wrong! Flight does the ribs first, and THEN the cloth!',
    'You hadn’t known that you knew that. She told you once, when you weren’t listening. She told you for an hour.',
    'You get down on your knees and you try to do it the way she does. Your fingers are too thick. She’d have called you an ape, and pushed you out of the way.',
    'player: It needs two people. One of them has to hold it down by the nose. She couldn’t get anybody to hold it for her.',
    'godolphin: I know.',
    'player: She couldn’t get anybody because of me.',
    'You cut your thumb on the wire, and you bleed on the cloth.',
    AFTER_BREAK('darley: Right! Then we’ll get it mended by the time that she’s back!', 'godolphin: Then we’ll have it mended by the time that she’s back.'),
  ]),
  special('khan.dream.break.flora', 85, 'WATERING', { all: [W.OATH('flora'), { flag: 'oathOut' }, { flag: 'oathBroken', eq: 1 }] }, [
    'It’s the greenhouse, and it’s the middle of the night, and it’s all hanging. The moonflowers have dropped their heads. Nobody’s been in here to water them.',
    'You run around with the can. It’s got a hole in it, so half of it goes in your shoes.',
    W.three(['The First’s trying to help, but wherever she stands, the leaves go brown. She backs up into the corner and pulls her elbows in.', 'darley: Sorry! Sorry. I’ll wait outside.'],
      ['The Second’s trying to help, but all the water that she’s got is out of the sea, and the leaves go brown. She stops, and she holds her sleeves up out of the way.', 'godolphin: I’m sorry. I’m only making it worse.']),
    'player: She got up at three o’clock every day to do this. I thought that she liked getting up at three o’clock.',
    'godolphin: She was tired for years. You used to think that it was just what her face looked like.',
    'You sit down on the bench. Her gloves are on it, and they’ve still got the shape of her hands.',
    'player: She always tells me that it isn’t my fault. Whatever I’ve done. She’s been telling me that since I was four.',
    'They haven’t got anything to say to that, not even the Third.',
    AFTER_BREAK('byerley: She’ll take it. She’s got more in her than all of us. That’s what’s so terrible about her.'),
  ]),
  special('khan.dream.break.caviar', 85, 'NINE O’CLOCK', { all: [W.OATH('caviar'), { flag: 'oathOut' }, { flag: 'oathBroken', eq: 1 }] }, [
    'You’re in the lobby of the dormitory. It’s dark, and the payphone’s ringing. The clock over it says nine.',
    'It rings and it rings. You know who it is. She calls them at nine every night, and if she doesn’t, they call her.',
    W.three(['The three lights are on the stairs. They’re sitting on three different steps, and they’re looking at the phone, too.', 'darley: Shouldn’t somebody get that?'],
      ['The two lights are on the stairs. They’re sitting on the same step, and they’re looking at the phone, too.', 'godolphin: You’re hoping that somebody else will get it.']),
    { choice: [
      { text: 'Pick it up.', do: { stats: { willpower: 7 }, m: { stress: 8 } }, then: [
        '“Sweetheart?” says a woman, a very long way off. There are chickens behind her. “Is that you? We’ve been so worried. Did you have your tea?”',
        'You breathe. You can’t think of one thing to say. You’ve got the Second Goddess’s book by heart and there’s nothing in there for this.',
        '“You just take your time, darling,” says the woman. “We’re right here.”',
        'You hang up. You do it as softly as you can.',
      ] },
      { text: 'Let it ring.', do: { m: { stress: 6 } }, then: [
        'It rings for forty minutes. You sit on the bottom step with your fingers in your ears, and you can feel it in the floor.',
        'It stops. Then it starts again.',
      ] },
      { text: 'Pull the cord out.', do: { stats: { strength: 5 }, m: { stress: 8 } }, then: [
        'You rip it out of the wall. There’s plaster in your hair. It’s silent.',
        'godolphin: They’ll think that she’s asleep.',
        'She says it to be kind. You put your forehead on the wall.',
      ] },
    ] },
    AFTER_BREAK('darley: She’s never lost, little lamb. She hasn’t lost this one yet, either.', 'godolphin: She’s never lost, Khan. She hasn’t lost this one yet, either.'),
  ]),
  special('khan.dream.break2', 86, 'NO SECOND ONE', { all: [{ flag: 'oathLost' }, { flag: 'oathBroken', gte: 2 }] }, [
    'It’s the same field, with the same frost on it. There were four girls standing here, that night. Now there’s only a pair of footprints where she was.',
    'You get down, and you put your hands in them. They’re so small.',
    H('player: She’s gone. {her}’s gone. I did it twice.'),
    W.three('You’re not shouting. It scares them, you can tell. The First’s come so close that the frost is melting around you both.',
      'You’re not shouting. It scares them, you can tell. The Second’s come so close that her sleeve’s touching yours.'),
    'player: I swore her to you. Give me another one.',
    'byerley: It doesn’t work like that.',
    'player: Then what am I FOR?!',
    'It goes out over the dark, and there’s nothing out there for it to come back from.',
    { if: W.NOT_COLD, then: ['darley: You’re ours! You were ours before her! You don’t have to bring us anything!'], else: ['godolphin: You were ours before you ever brought us anyone.'] },
    'godolphin: You’ve still got your voice, and your legs. You’ve got somebody who’d open the door, if you knocked on it. And you’ve got us.',
    'byerley: There’s other work, greenhorn. There always is. You fall out, you have your cry, and you fall back in.',
    { choice: [
      { text: 'Have your cry.', do: { m: { stress: -15 } }, then: [W.three('You do it properly, with your face in the footprints. They sit down around you, one on each side and one behind, so the wind can’t get at you.', 'You do it properly, with your face in the footprints. They sit down next to you, one on each side, so the wind can’t get at you.')] },
      { text: '“What was the last thing she said?”', do: { stats: { willpower: 6 } }, then: ['godolphin: You were there.', 'player: I want you to say it.', 'She says it. Her voice doesn’t shake, and yours would have. You nod, and you put it with the others.'] },
      { text: '“Fall in.” Stand up.', do: { stats: { willpower: 8 }, m: { stress: 6 } }, then: ['You get up. Your knees have got frost on them. The Third salutes you, and you’ve never seen her do it first.'] },
    ] },
  ]),
  special('khan.dream.drop', 84, 'YOU LET HER GO', { all: [{ flag: 'oathAfter', eq: 'drop' }] }, [
    'They’re waiting for you, and they’ve got their coats on, as if they’d been about to leave.',
    H('player: I let {her} go.'),
    'byerley: We heard.',
    'player: I swore an oath to you, and I broke it. I am ready to be punished!',
    'You kneel down, and you pull your hair away from your neck. It’s very quiet for a while.',
    'godolphin: How did she take it?',
    { if: W.BY_POST, then: ['player: I don’t know. I wasn’t there. I was in the shop in Mörön.'], else: ['player: She looked like she was waiting for the rest of it.'] },
    { if: W.NOT_COLD, then: ['darley: That’s all? After everything you did for her?', 'She really looks like she could cry.'] },
    'byerley: Get up. I’m not going to hit you. We’re disappointed, and you can carry that home with you. It weighs more.',
    { choice: [
      { text: '“She’ll sleep tonight. I keep thinking about it.”', if: { not: W.TRACEN }, do: { m: { stress: -10 } }, then: ['You can’t help it, you’re smiling a bit when you say it.', 'godolphin: You’re happy for her.', 'It sounds like a question, but she doesn’t ask it again.'] },
      { text: '“She ate her lunch today. I saw her.”', if: W.TRACEN, do: { m: { stress: -10 } }, then: ['You can’t help it, you’re smiling a bit when you say it. It was a big lunch. She had pudding.', 'godolphin: You’re happy for her.', 'It sounds like a question, but she doesn’t ask it again.'] },
      { text: '“What do you want from me now?”', do: { stats: { willpower: 6 } }, then: ['godolphin: The same as always. Come here at night, and don’t be alone too much, and pray.', 'byerley: And find something to do! I can’t stand an idle pair of hands!'] },
    ] },
  ]),
  special('khan.dream.sorry', 60, 'WHAT YOU SAID TO HER', { all: [{ flag: 'oathAfter', eq: 'sorry' }] }, [
    H('byerley: You apologized to {her}.'),
    'player: Yes.',
    { if: W.BY_POST, then: ['byerley: From three and a half thousand kilometers away.'], else: ['byerley: Out loud.'] },
    'player: Yes, Third Goddess.',
    'She’s got her stick behind her back, and she’s bending it. You can hear it creak.',
    { if: { all: [W.NOT_COLD, { seen: 'khan.dream.darley.56' }] }, then: [
      'darley: You were supposed to say it to me, though. That was the deal. You say it to me, and I keep it.',
      'She’s not angry. She’s hurt, and it’s so much worse.',
    ] },
    'godolphin: You feel lighter. You’re afraid to tell us so.',
    { choice: [
      { text: '“I do feel lighter.”', do: { m: { stress: -10 } }, then: ['godolphin: Yes. And she’s sleeping, for the first time in months.', 'player: Then why do you look like that?', 'She thinks about how to say it.', 'godolphin: Because she’s slower.'] },
      { text: '“It won’t happen again.”', do: { stats: { willpower: 6 }, m: { heresy: -4, stress: 4 } }, then: ['byerley: See that it doesn’t. You can be sorry when she’s number one. I’ll be sorry with you. I’ll bring a bottle.'] },
      { text: '“She was BROKEN!”', do: { stats: { charisma: 6 }, m: { heresy: 3 } }, then: ['You’ve shouted at the goddesses. The echo takes a while to go away.', 'byerley: Yes. She was.', 'She puts the stick down. She doesn’t bring it up again that night.'] },
    ] },
  ]),
  special('khan.dream.again', 60, 'THEY’RE SO PROUD', { all: [{ flag: 'oathAfter', eq: 'again' }] }, [
    'There’s a table, with a cloth on it. They’ve lit candles.',
    W.three('They stand up when you come in, all three of them, and they clap for you.', 'They stand up when you come in, both of them, and they clap for you.'),
    { if: W.NOT_COLD, then: ['darley: She did it! She went back in there! I couldn’t have done it, I swear I couldn’t!'] },
    H('byerley: {her} was hardly back on her feet, and you went straight at her. That’s nerve. I’ve known generals who’d have sent a card.'),
    'You sit down at the head of the table. There’s mutton, and the good dumplings. The Second’s peeled a mandarin for you and laid it out in a flower.',
    { if: W.BY_POST, then: [H('You keep thinking about the letter, and where {her} will be when she opens it. She’ll be standing up, probably. She’ll have thought that it was from somebody else.')], else: [H('You can still see it. {her} had been humming something, this morning. Then she saw who it was.')] },
    'godolphin: You’re not eating.',
    { choice: [
      { text: 'Eat.', do: { m: { energy: 6, stress: 3 } }, then: ['You eat everything that they put in front of you. It’s very good. It’s perfect, really. It sits in your stomach like a stone, and you ask for more, so they won’t notice.'] },
      { text: '“She’d only just gotten better.”', if: W.BY_POST, do: { m: { stress: -3 }, stats: { intelligence: 5 } }, then: ['They don’t ask who you mean. The Third refills your cup.', 'byerley: She’ll be better still when she’s won.'] },
      { text: '“She stopped humming.”', if: W.NEAR_HER, do: { m: { stress: -3 }, stats: { intelligence: 5 } }, then: ['They don’t ask who you mean. The Third refills your cup.', 'byerley: She’ll hum when she’s won.'] },
      { text: '“May I be excused?”', do: { stats: { willpower: 5 } }, then: ['godolphin: Of course you may.', 'You go and stand outside, where the light doesn’t reach. You can hear them in there, being so happy about you.'] },
    ] },
  ]),
  special('khan.dream.g1', 62, 'THE BIG CUP', { all: [W.SWORN, { flag: 'oathG1', gte: 1 }, W.NOT_COLD] }, [
    H('darley: {her} WON A G1! A G1! A big one!'),
    'You’re already running. You hit her at full speed, and you both go rolling down the hill. The Second’s laughing. The Third’s marching up and down with no idea where to put herself.',
    'byerley: Clean start! Good line! She hit the front at the right moment! I’ve got nothing! I’ve got NOTHING to say!',
    'player: They asked her how she did it! With a microphone!',
    'godolphin: And what did she say?',
    { if: W.BOTH, then: ['player: She said that there’s somebody who makes her so angry, and she thought about her all the way around!'], else: ['player: She said that there’s somebody she can’t stand, and she thought about her all the way around!'] },
    'You all go quiet. You look at each other. Then all four of you scream.',
    { choice: [
      { text: '“She said it on TELEVISION!”', do: { stats: { charisma: 6 }, mood: 1 }, then: ['The First makes you tell it again, with the voices. She falls down at the same place every time.'] },
      { text: '“That’s me. She means me.”', do: { m: { stress: -8 } }, then: ['godolphin: Yes, Khan. That’s you.', 'You’ve got your hands over your face. You’ve never been in anybody’s speech before.'] },
      { text: '“How many more?”', do: { stats: { willpower: 6 } }, then: ['byerley: THAT’S the question I wanted! All of them, greenhorn! All of the ones above her!', 'She’s got a list. She’s had it in her pocket the entire time.'] },
    ] },
    'byerley: There are five that matter. She has to beat every one of them to the line. The tall one goes last.',
  ]),
  special('khan.dream.year2', 56, 'TWO YEARS LEFT', { all: [W.SWORN, between([2004, 0], [2004, 4]), W.NOT_COLD] }, [
    'The grass is white again. It’s been a year since you stood here and swore her to them.',
    'byerley: Report.',
    { if: { flag: 'oathOut' }, then: ['player: She is hurt. I hurt her.', 'byerley: And when she gets up?', 'You don’t answer. She lets you not answer.'],
      else: [{ if: { flag: 'oathRank', lte: 12 }, then: [H('player: {her} is number {flag:oathRank} in the world!'), 'darley: You’re JOKING! After ONE year?!', 'You aren’t joking. You’ve got the newspaper in your sleeve, and it’s been folded so many times that it’s soft.'],
        else: [{ if: { flag: 'oathRank', lte: 60 }, then: [H('player: {her} is number {flag:oathRank}.'), 'byerley: That’s on schedule.', 'darley: It’s good! It’s really good! There were hundreds in front of her!'],
          else: [H('player: {her} is number {flag:oathRank}.'), 'It sounds much worse out loud. The Third writes it down.', 'byerley: You’re behind. You’ve been too soft on her or you’ve been too hard on her. You’ll know which one it is.'] }] }] },
    'godolphin: And how are you?',
    'It catches you out. You had figures for everything else.',
    { choice: [
      { text: '“I am tired.”', do: { m: { stress: -8, energy: 6 } }, then: ['godolphin: Yes. Sit down for a bit. She’ll keep.', 'You sit in between them. The First’s warm on one side, and the Second’s cool on the other, and you fall asleep in the middle of a sentence.'] },
      { text: '“I miss her. She used to talk to me.”', do: { stats: { charisma: 5 } }, then: ['darley: Oh, little lamb.', 'byerley: That’s how you know that you’re doing it properly.', 'It’s supposed to help. It does help, a bit.'] },
      { text: '“I am a weapon of the goddesses!”', do: { stats: { willpower: 6 } }, then: ['godolphin: That’s not what I asked you.', 'You stick out your chin. She doesn’t press you about it.'] },
    ] },
    'byerley: Two years. The last night of 2005. Don’t look at your feet.',
  ]),
];

// ───────────────────────── what else happened ─────────────────────────
const LIFE = [
  special('khan.dream.hurt', 78, 'THE FAR TURN', { all: [{ flag: 'luftHurt' }, { notFlag: 'zWithKhan' }, W.NOT_COLD] }, [
    'It’s Nakayama, and it’s the far turn, and it’s the same four seconds. Lüft’s on the rail. The girl in white comes up on her outside, and puts her shoulder down. Then there’s the noise.',
    'It starts again. Lüft’s on the rail.',
    'player: Stop it. Turn it off.',
    'It stops in the middle. Lüft’s in the air with her hands out in front of her. You can see her face, and she’s only surprised.',
    'All three of them are standing at the rail with you.',
    { if: { flag: 'zSeen' }, then: [
      'player: Eejee showed her to me, in the spring. You knew what she was going to do.',
      'godolphin: We knew what she might do. That’s why they showed you.',
      'player: You could have TOLD me!',
      'byerley: You were told. Eejee pointed at that girl until their light went out.',
      'It’s true. You watched her for weeks. You know which window’s hers.',
    ], else: [
      'player: You knew. You must have known what she was going to do.',
      'godolphin: We knew what she might do. Eejee tried to show you, in the spring.',
      'player: They could have TOLD me!',
      'byerley: They pointed until their light went out. You were busy.',
      'You try to remember what it was that you were so busy with.',
    ] },
    'godolphin: It isn’t your fault, Khan. You didn’t do it to her.',
    { choice: [
      { text: '“I’ll tell Lüft.”', do: { stats: { willpower: 5 }, m: { stress: 4 } }, then: ['darley: That’d be really brave.', 'You think about her, lying there with the curtains shut. You’ll tell her when she’s stronger. You’ll tell her when it’s a good moment.', 'You don’t find a good moment.'] },
      { text: '“She can’t ever find out.”', do: { m: { stress: 8 }, stats: { charisma: 4 } }, then: ['byerley: Then don’t talk in your sleep.', 'The First elbows her. You put your sleeve in your mouth, that night and a lot of the nights after it.'] },
      { text: 'Go under the rail, and catch her.', do: { stats: { strength: 5 }, m: { stress: 6 } }, then: ['You duck under, and you run, and you get your arms out underneath her. You’re in exactly the right place.', 'It starts again. She goes straight through your hands.'] },
    ] },
  ]),
  special('khan.dream.love', 58, 'INTERROGATION', { all: [W.IN_LOVE, W.NOT_COLD] }, [
    'They’re all three on the same rock tonight, in a row, and they’ve been waiting up for you.',
    'darley: WELL?!',
    'player: Well what?',
    'darley: Don’t you well-what me! What did you SAY? What did she say?! Who started it?!',
    'byerley: I don’t need to hear any of this. ...Who did start it?',
    { if: W.WITH('zange'), then: [
      'player: I did! I asked her if I could kiss her, and she said yes, and I MISSED!',
      'The First has slid off the rock. She’s lying in the grass with her hat over her face.',
      'darley: (muffled) You missed!',
      'player: She held still for me, so I could try it again! She tastes of sewing thread!',
      'godolphin: You worry that you’ll be too much for her. You won’t be. She counts how many times you laugh.',
    ], else: [
      { if: { all: [W.OATH('luft'), { notFlag: 'oathLost' }] }, then: [
        'player: I did! I had a speech, and I forgot all of it! And she said, “You hate me.”',
        'darley: She DIDN’T!',
        'player: She did! And then she got me by the collar, and she kissed me, and our teeth knocked together! I BLED!',
      ], else: [
        'player: I did! I shouted it! There were people looking! And she said, “Okay.”',
        'darley: OKAY?!',
        'player: That’s what I said! And then she said, “Me too”!',
      ] },
      'The First has slid off the rock. She’s kicking her feet in the air, and her hat’s gone rolling down the hill.',
      'godolphin: You worry that you’re too loud for her. She’d tell you. She’s told you lots of times.',
    ] },
    { if: W.BOTH, then: [
      'Then the Third coughs into her fist.',
      'byerley: And the other thing. The oath.',
      'player: I haven’t forgotten.',
      'byerley: It’ll hurt her twice as much, coming from you. I’m only making sure that you’ve thought about it.',
      'You’ve thought about it. You think about it when she’s asleep on your arm, and you can’t feel your fingers, and you don’t want to move.',
    ] },
    { choice: [
      { text: '“Do I have your blessing?”', do: { stats: { charisma: 6 }, mood: 1 }, then: ['They look at one another. They’re trying to do it in a dignified way, and then the First whoops, and it’s ruined.', 'godolphin: You’ve had it for months. We were getting impatient.'] },
      { text: '“How do I keep her?”', do: { stats: { intelligence: 6 } }, then: ['darley: Tell her the truth!', 'godolphin: Notice when she’s cold.', 'byerley: Be on time.', 'You write all of it on your arm. It’s gone when you wake up, but you remember it.'] },
      { text: 'Tell them all of it, from the beginning.', do: { m: { stress: -10 } }, then: ['You tell them all of it. You do the voices. It takes until the birds start, and the Third has to walk away twice to look at a tree.'] },
    ] },
  ]),
  special('khan.dream.told', 66, 'OURS', { flag: 'toldRaid' }, [
    W.three('The sea’s come right up over the grass tonight. The Second’s sitting in it on her own, and the other two are further off.',
      'The sea’s come right up over the grass tonight. The Second’s sitting in it on her own, and the Third’s further off.'),
    'godolphin: You told her about the village.',
    'player: Yes.',
    'You’d thought that you would feel awful. You slept for nine hours, and you ate two breakfasts. You keep wanting to tell somebody about how good it was to tell somebody.',
    'player: She didn’t run away! She let me get all the way to the end! And then she said–',
    'godolphin: I know what she said.',
    'She’s combing a cat, and she’s going over the same place again and again. The cat gets up and moves.',
    'godolphin: I’m glad that it helped. I am. I’d only thought of that as ours.',
    { choice: [
      { text: '“It’s still yours!”', do: { m: { gGodolphin: 1, stress: 3 } }, then: ['godolphin: No, it’s all right.', 'You spend the rest of the night trying to cheer her up. You do your impression of a goose. She smiles at it, in the end, and you’re so relieved that your legs shake.'] },
      { text: '“You knew about it already. You never asked me.”', do: { stats: { intelligence: 6 } }, then: ['godolphin: I didn’t want to hurt you.', 'player: She asked.', 'The water’s gone very flat. She doesn’t say anything else, and it’s the first time that you’ve seen her not know what to say.'] },
      { text: '“I’m going to tell her everything from now on.”', do: { stats: { willpower: 6 }, m: { stress: -8 } }, then: ['godolphin: Everything?', 'player: Yes!', W.three('Behind her, the red light and the amber light have both stopped moving.', 'Behind her, the amber light has stopped moving.'), 'godolphin: Then she’s very lucky.'] },
    ] },
  ], 'godolphin'),
  special('khan.dream.refused', 88, 'TWO LIGHTS', { flag: 'prophecyRefused' }, [
    'There are two of them. You count again.',
    'There’s a round patch of black grass where the red one used to be. The Second’s standing at the edge of it with her sleeves over her hands. The Third’s at attention, and she’s looking straight ahead.',
    'player: Where is she?',
    'byerley: Gone for a walk.',
    'player: When will she be back?',
    'The Third’s jaw moves. It’s the Second who tells you.',
    'godolphin: She won’t be, Khan. Not for you. She’d been waiting such a long time, and she’d told everyone that it was going to be you.',
    'You go cold, from the feet up. You’d never noticed how much of the warmth in here was hers.',
    'player: I only said no.',
    'godolphin: I know.',
    'byerley: It’ll rain on you. When you race. You’ll have rotten luck, and you’ll lose money, and it won’t stop. She isn’t doing it to be cruel. She’s just not holding it off you anymore.',
    { choice: [
      { text: 'Go after her.', do: { stats: { stamina: 6 }, m: { stress: 8 } }, then: ['You run until you’ve got no breath left to call with. You see a spark once, right on the edge of the world, and then you don’t see it.', 'The Third comes and gets you. She doesn’t say anything about your form.'] },
      { text: '“I’d say no again.”', do: { stats: { willpower: 10 }, m: { stress: -4 } }, then: ['byerley: ...Would you.', 'player: Yes. It was wrong. I don’t know why it was wrong.', 'They look at each other, over your head. You’ve seen people at the church do that.', 'godolphin: You’re very tired. Come and sit down.'] },
      { text: '“Are you going to go, too?”', do: { m: { stress: -6 } }, then: ['godolphin: No.', 'byerley: Don’t be stupid.', 'They each take one of your hands. You hold on so tightly that it must hurt them.'] },
    ] },
  ], 'godolphin'),
];

// ───────────────────────── the Second's warnings ─────────────────────────
// Her ending needs somebody holding Khan's hand by the last December (PLAN 3).
const RIVER = { flag: 'zWithKhan' };
const steer = (both, luft, zange) => ({ if: { flag: 'dormD' }, then: zange, else: [{ if: RIVER, then: both, else: luft }] });
const LONELY = { all: [W.ALONE, { meter: 'gGodolphin', gte: 60 }] };
const WARNINGS = [
  special('khan.dream.alone1', 75, 'AN EMPTY BOAT', { all: [LONELY, after(2004, 0)] }, [
    'There’s a boat pulled up on the sand, a small one, with two seats. She’s sitting in the back. She doesn’t pat the other seat for you.',
    'player: Is that my place?',
    'godolphin: No. It’s for whoever you’re going to bring.',
    'player: I came by myself.',
    'godolphin: You always do.',
    'She isn’t scolding you. She trails her fingers in the water, and you can tell that she’s been thinking about how to say it.',
    'godolphin: You’ve got me at night. That’s lovely, I wouldn’t give it up for anything. But who’s got you in the daytime? Who’d notice, if you didn’t come down to breakfast?',
    'You’re about to say Eejee. You don’t say it.',
    { if: W.STEPPE, then: ['godolphin: Emee would. But she’s eighty, Khan. Who’d do it after her?'], else: [steer(
      ['godolphin: Lüft would. She’d say that she was happy about the quiet, and then she’d go and look for you. And there’s the one from the river. She’d stand outside your door all day long, and she’d never think to knock.'],
      ['godolphin: Lüft would. She’d say that she was happy about the quiet. Then she’d go and look for you.'],
      ['godolphin: Zange would. She’d wait by your door with two rolls until they went hard.'],
    )] },
    { choice: [
      { text: '“They don’t like me like that!”', do: { stats: { charisma: 5 } }, then: ['godolphin: Have you asked?', W.three('You go the color of the First. She laughs, and pushes the boat out by herself.', 'You go red all the way down your neck. She laughs, and pushes the boat out by herself.')] },
      { text: '“I’ve got work to do.”', do: { stats: { willpower: 5 } }, then: ['godolphin: You do. It’ll still be there after supper.', 'She lets it drop. The empty seat’s right there in front of you all night.'] },
      { text: '“Would you mind it? If I had someone?”', do: { m: { stress: -6 } }, then: ['godolphin: Mind it? Khan, it’s the only thing that I’ve ever wanted for you.', 'She means it so much that the sea goes up a step.'] },
    ] },
  ], 'godolphin'),
  special('khan.dream.alone2', 75, 'ONE CUP', { all: [LONELY, { seen: 'khan.dream.alone1' }, after(2004, 14)] }, [
    'She’s set out tea on a flat rock, and there’s one cup.',
    'godolphin: You’re wondering if I’m angry with you. I’m not. I’m worried, and I’m not used to it. It’s usually me who knows what’s going to happen.',
    'player: What’s going to happen?',
    { if: { calYear: { lte: 2004 } }, then: ['godolphin: At the end of next year, all of this will be over. When it is, I want to come and get you.'], else: ['godolphin: At the end of this year, all of this will be over. When it is, I want to come and get you.'] },
    'player: YES!',
    'godolphin: Let me finish. I’m not like the Third. She’ll take anyone who’s strong enough. I can only take someone who’s loved. It’s how I’m made. If you’re standing there by yourself, I’ll have to go home without you.',
    { if: { seen: 'khan.dream.godolphin.100' }, then: ['You’ve gone cold right through. She’s told you that before, and you’d hoped that she didn’t mean it.'], else: ['You’ve gone cold right through. You hadn’t known that there was a rule.'] },
    'player: Loved by whom?!',
    steer(
      ['godolphin: There’s a German girl who counts your breathing when you’re ill. And there’s another one, who learned to say your name before she learned to say “please”. You could try looking at one of them.'],
      ['godolphin: There’s a German girl who counts your breathing when you’re ill. You could try looking at her. Not at her times.'],
      [{ if: { flag: 'expelled' }, then: ['godolphin: She comes all the way over to see you on Sundays. She thinks that she isn’t allowed to say it first.'], else: ['godolphin: She’s asleep a meter away from you. She’s got your spare blanket. She thinks that she isn’t allowed to say it first.'] }],
    ),
    { choice: [
      { text: '“How do I make her love me?”', do: { stats: { intelligence: 6 } }, then: ['godolphin: You don’t make her. Put the drum down, and go and sit with her. Do it a lot. Ask her what she wants for dinner.', 'player: That’s all?', 'godolphin: You’ve never tried it.'] },
      { text: '“And if I can’t?”', do: { m: { stress: 5 } }, then: ['She reaches out, and wipes something off your cheek.', 'godolphin: You’ve still got time. Don’t leave it until the winter, that’s all I’m asking.'] },
    ] },
  ], 'godolphin'),
  special('khan.dream.alone3', 75, 'PLEASE', { all: [LONELY, { seen: 'khan.dream.alone2' }, after(2005, 5)] }, [
    'She’s standing up when you get there. Her eyes are open. She’s got you by both arms before you’ve said a word.',
    'godolphin: It’s this year, Khan. It’s this December.',
    'player: I know that!',
    'godolphin: You go to church, and you come here, and you talk to Eejee. When did you last hold somebody’s hand?',
    'You try to remember. You think that it was a doctor.',
    'godolphin: I can’t change what I am. I’ve tried. I went to the other two, and I asked them if there was some way around it. If there’s no one with you on that night, I can’t come. I’ll be able to see you, and I won’t be able to come.',
    'She’s crying. The sea’s all over the place.',
    steer(
      ['godolphin: Go to Lüft. Or go to Zange. I don’t mind which. Tell her tomorrow. You don’t need a speech.'],
      ['godolphin: Go to Lüft. Tell her tomorrow. She already knows how loud you are. You don’t need a speech.'],
      ['godolphin: Tell Zange. Do it tomorrow, over the bread. She’ll only need to hear it once.'],
    ),
    { choice: [
      { text: '“I’ll tell her.”', do: { stats: { charisma: 8 }, m: { stress: -5 } }, then: ['godolphin: Promise me.', 'player: I promise!', 'She lets go of your arms. There are ten little wet marks on your sleeves, and they’re there in the morning, too.'] },
      ...[['“You three are enough for me.”', W.NOT_COLD], ['“The two of you are enough for me.”', W.REFUSED]].map(([text, when]) => ({ text, if: when, do: { stats: { willpower: 6 }, m: { stress: 3 } }, then: ['You’d thought that it would make her happy. It’s the greatest thing you know how to say.', 'godolphin: I know we are. That’s what frightens me.'] })),
    ] },
  ], 'godolphin'),
];

// ───────────────────────── nights with nothing in them ─────────────────────────
const SISTERS = [
  special('khan.dream.shelf', 22, 'THE SHELF', { all: [between([2002, 3], [2003, 23]), { flag: 'dreams', gte: 4 }, W.NOT_COLD, W.TRACEN] }, [
    'You’ve brought them the shelf. You don’t know how you got it here. You’re carrying it in front of you like a tray, with all three of the wooden ones on it, and the incense, and the milk.',
    'player: Behold! I have kept you safe since I was six!',
    'The First picks up the one on the left. She holds it next to her own face.',
    'darley: Is that supposed to be ME?',
    'player: Yes!',
    'darley: Where’s my nose?!',
    'player: You fell off the shelf! In the earthquake! I glued it, but then Lüft stepped on it!',
    'The Third has got hers at arm’s length, and she’s squinting.',
    'byerley: Why do I look so angry? I’m not angry. WHO TOLD YOU THAT I’M ANGRY?!',
    'godolphin: I look like a potato.',
    'She does look like a potato. You’ve prayed to that potato every day for years, and now you’re all looking at it, and somebody snorts.',
    { choice: [
      { text: '“I shall carve new ones!”', do: { stats: { strength: 4 }, m: { stress: -4 } }, then: ['You buy a block of wood and a knife the next day. You make something with four legs. They tell you that it’s very good.'] },
      { text: '“I love that potato!”', do: { stats: { charisma: 4 }, m: { stress: -4 } }, then: ['godolphin: I know. You dust her first.', 'She holds the potato for the rest of the night. You think that she’s touched.'] },
    ] },
    'darley: You put milk out for us, too! What’s it like?',
    'player: You’ve never tasted it?',
    'darley: We can’t! It just sort of goes off!',
    'They all three look at the bowl. You drink it for them, and you tell them that it’s delicious.',
  ]),
  special('khan.dream.bones', 20, 'ANKLE BONES', { all: [after(2002, 9), { notFlag: 'oathOut' }, W.NOT_COLD, { chance: 0.3 }] }, [
    'You’ve brought your bag of shagai. They’re sheep’s ankles, and you throw them like dice. They’ve got four sides, for the sheep and the goat, the camel and the Umamusume.',
    'byerley: What are the stakes?',
    'player: At home we play for chores!',
    'darley: Loser has to do the sunrise!',
    'They throw. The Third’s very serious, and she blows on hers. The Second wins four times in a row without looking.',
    'darley: She’s cheating! She knows where they’re going to land!',
    'godolphin: I can’t help that.',
    'player: You must close your mind, Second Goddess! It is dishonorable!',
    'You catch the First with a camel up her sleeve about an hour later. There’s a fight. It’s a proper one, with hair in it, and you get an elbow in the eye from a goddess, and you’ve never felt so much like you had a family.',
    { choice: [
      { text: 'Bite the First.', do: { stats: { strength: 4 }, mood: 1 }, then: ['darley: OW! She BIT me!', 'byerley: Good technique.'] },
      { text: 'Quietly win while they’re fighting.', do: { stats: { intelligence: 4 }, mood: 1 }, then: ['You throw four Umamusume. It’s the best throw there is. By the time that they notice, you’ve got all of the bones, and you’re sitting on them.'] },
    ] },
    'The First does the sunrise that morning, with a black eye. It comes up a bit crooked. You see it from your window.',
  ]),
  special('khan.dream.canteen', 20, 'THE CANTEEN', { all: [after(2003, 4), W.TRACEN, W.NOT_COLD, { chance: 0.3 }] }, [
    'It’s the canteen at Tracen, in the middle of the night, with the chairs up on the tables. You’re so excited that you’re walking backward.',
    'player: And this is where the trays are! And here’s the lady who puts the rice! She isn’t here now! That is her spoon!',
    'They’re following you in a line. The First keeps on trying to touch everything, and her hand goes through it. She tries the spoon about ten times.',
    'darley: What’s that smell?',
    'player: Curry! You can smell it?!',
    'darley: No. I can see you smelling it.',
    'The Third’s reading the menu on the wall as if it was a map of the enemy. The Second’s found the lost property box.',
    'godolphin: What do they talk about in here?',
    'player: Races! And hair! And which trainer is handsome!',
    'godolphin: Do they talk about us?',
    { choice: [
      { text: '“Yes! All the time!”', do: { stats: { charisma: 5 } }, then: ['It’s a lie, and she knows it, of course. She knew before you’d opened your mouth. She smiles at you all the same.', 'godolphin: Thank you, Khan.'] },
      { text: '“They make a wish at your fountain. Before exams.”', do: { stats: { intelligence: 5 } }, then: ['darley: What do they wish for?', 'player: Not to fail in mathematics.', 'byerley: That’s it? That’s all we get?', 'The three of them stand there for a while in between the tables.'] },
      { text: '“I do. I never shut up.”', do: { m: { stress: -6 } }, then: ['darley: That’s true! She never does!', 'The First goes to thump you on the back. Her hand does land, on you.'] },
    ] },
    'You take down a chair and you eat a bowl of cold curry, and you tell them about each bite. They sit across from you with their chins on their hands. They’re leaning in so far that they’re nearly in the bowl.',
  ]),
  special('khan.dream.tsagaan', 40, 'WHITE MONTH', { all: [{ turn: { in: [2, 3] } }, after(2003, 0), before(2005, 6), { flag: 'dreams', gte: 15 }, W.NOT_COLD, { not: W.STEPPE }] }, [
    'It’s the new year at home, and you’ve been homesick all day. You ate noodles out of a cup, standing up.',
    'There’s a ger in the grass tonight. The stove’s lit. Somebody’s stacked up the long biscuits in a tower, with sugar lumps on top, and they’ve got it a little bit wrong.',
    'godolphin: You were thinking about it so loudly that we thought we’d try.',
    'You have to hold on to the door frame for a moment.',
    'player: You have to do the greeting! The younger one holds up the older one’s arms! From underneath!',
    'darley: Okay! Who’s the oldest?',
    'It goes very quiet in the ger.',
    'byerley: I am.',
    'godolphin: You are not.',
    'darley: You two are both ANCIENT!',
    'It takes them an hour. You’ve got a goddess shouting dates in your ear, and one of them has started crying, and it’s perfect. It’s just like home.',
    { choice: [
      { text: 'Hold up their arms, all three.', do: { m: { stress: -10 } }, then: ['You put your hands under their elbows, one after the other, and you ask them if they’ve wintered well. That’s what you say. The First’s arms are hot, and the Second’s are cold. The Third’s are shaking a little.', 'byerley: ...We wintered well. Thank you for asking.'] },
      { text: '“You must eat until it hurts!”', do: { stats: { stamina: 5 }, m: { energy: 6 } }, then: ['You make them sit, and you feed them dumplings with your own hands. The Third eats nineteen. She says that she’s doing it for morale.'] },
    ] },
    'The First falls asleep against the stove. You stay awake as long as you can, and you count them. There’s one, and two, and three, all in the same room as you.',
  ]),
];

// ───────────────────────── 2005 ─────────────────────────
const RANKED = (then, otherwise) => ({ if: { all: [W.SWORN, { flag: 'oathRank', lte: 10 }] }, then, else: otherwise });
const LAST = [
  special('khan.dream.last.1', 57, 'ONE YEAR', between([2005, 0], [2005, 3]), [
    'There’s a calendar nailed to a post in the grass. It’s only got twelve pages left on it.',
    'byerley: One year, greenhorn.',
    'player: One year, Third Goddess!',
    'You’re nineteen, and you haven’t got a uniform anymore. It’s strange to be here in your own coat.',
    { if: W.SWORN, then: [RANKED(
      [H('byerley: And {her}?'), H('player: Number {flag:oathRank}! She can SEE it from there!'), 'byerley: Seeing it isn’t having it. Push.'],
      [H('byerley: And {her}?'), 'player: She is still climbing.', 'byerley: She’d better climb faster.'],
    )], else: [
      'player: I have nobody to push.',
      'godolphin: No. But you’re here. We still have you.',
    ] },
    { if: W.NOT_COLD, then: ['darley: What are you going to do with it? Your year?'], else: ['godolphin: What would you like to do with it? With your year?'] },
    { choice: [
      { text: '“Finish what I swore to you!”', do: { stats: { willpower: 6 } }, then: ['byerley: Good.', 'It’s the right answer. The Second tucks your scarf in for you.'] },
      { text: '“I’d like to see the sea. The real one.”', do: { m: { stress: -5 } }, then: [{ if: W.STEPPE, then: ['godolphin: Oh, Khan. Go. I know that it’s a long way.'], else: ['godolphin: Oh, Khan. Go. It’s only an hour on the train.'] }, 'She looks more excited about it than you are. She wants you to tell her if the real one’s bigger.'] },
      { text: '“And after that? What’s after December?”', do: { stats: { intelligence: 6 } }, then: [W.three('They all start to answer you at the same time, and they all stop.', 'They both start to answer you at the same time, and they both stop.'), 'byerley: Let’s get there first.'] },
    ] },
    'The Third tears off the first page. She folds it up small, and she puts it in your pocket.',
  ]),
  special('khan.dream.last.2', 52, 'THE GARDEN CHAIR', between([2005, 8], [2005, 13]), [
    'You’re old in this one. You’ve got spots on your hands, and you’re sitting in a chair with a blanket nailed to it. There are goats.',
    'It’s so nice. Your knee aches. Somebody’s banging pots inside of the ger, and swearing, and you know who it is, and you’re about to call out to her.',
    'godolphin: This isn’t one of ours.',
    'She’s standing behind the chair, with her hand on the back of it. She looks confused.',
    'player: What is it?',
    'godolphin: You must have dreamed it by yourself.',
    'She walks around it, and she looks at the goats, and the washing on the line. She touches the blanket.',
    { choice: [
      { text: '“Can I stay in it for a while?”', do: { m: { stress: -12 } }, then: ['godolphin: ...Yes. Of course you can.', 'She sits down in the grass next to your chair, and she stays there with you. She’s careful not to look at you too much. In a while the pots stop, and it gets light.'] },
      { text: '“Will it happen?”', do: { stats: { intelligence: 6 }, m: { stress: 4 } }, then: ['She’s always told you what you were worried about. She’s always done it before you could ask.', 'godolphin: Shall we go down to the water?', 'You get up out of the chair. Your knee’s fine again.'] },
      { text: 'Get up. There’s work to do.', do: { stats: { willpower: 7 } }, then: ['You fold up the blanket, as far as it’ll fold. You pat the nearest goat.', 'godolphin: You’re very good, Khan.', 'She takes your hand to lead you out of there. Hers is wet.'] },
    ] },
  ], 'godolphin'),
  special('khan.dream.last.3', 52, 'THE LAST SUMMER', { all: [between([2005, 14], [2005, 17]), W.NOT_COLD] }, [
    'She doesn’t say hello tonight. She squats down with her back to you, and you climb on, and she runs.',
    'You know all of it by now. There’s the hill, and the rock, and the gate that she likes to sit on. She goes past the lot of them, and she goes so fast that you can’t keep your eyes open.',
    'player: Where are we going?!',
    'darley: Nowhere! I just wanted to!',
    'She runs for hours. She isn’t showing off. When she finally slows down there’s sweat in her hair, and you’ve never seen her sweat.',
    'darley: You were so small, when you first got on. You weighed nothing!',
    'player: I have grown four centimeters!',
    'darley: I know! I can feel it!',
    'She doesn’t put you down. She stands there with her hands under your knees and gets her breath back.',
    'darley: Whatever happens, I had such a good time. You know that, yeah?',
    { choice: [
      { text: '“You sound like you’re saying goodbye.”', do: { stats: { intelligence: 6 } }, then: ['darley: Do I? No! No, no. I’m rubbish at goodbyes. I’d cry all over you.', 'She’s got her face turned away. You put your cheek on her hair, and it’s wet, and it’s hot.'] },
      { text: '“Again!”', do: { mood: 1, stats: { stamina: 5 } }, then: ['darley: HA! Again, she says!', 'She goes again. She goes until the sun comes up, and it catches the both of you by surprise.'] },
      { text: '“I had a good time, too.”', do: { m: { stress: -8 } }, then: ['You’ve never told her that. You’ve told her that you’re honored, and that you’re unworthy. She squeezes your knees.', 'darley: Yeah? Good. That’s good. I’m so glad.'] },
    ] },
  ], 'darley'),
  special('khan.dream.last.4', 52, 'WHAT TO PACK', between([2005, 18], [2005, 20]), [
    'byerley: Pack.',
    'There’s a bag on the parade ground. It’s empty, and it’s very small.',
    'player: What shall I bring?',
    'byerley: What do you think that you’ll need?',
    'You think. You hold up a coat, and she shakes her head. You hold up your boots. You hold up a mandarin.',
    'byerley: It isn’t cold where we’re going. You won’t be hungry.',
    'player: Then what’s the bag for?',
    'She opens her mouth, and she looks at the bag. You’ve never seen her be asked something that she didn’t have an order for.',
    'byerley: It’s regulation.',
    { choice: [
      { text: 'Pack the photograph of the ger.', do: { bond: { emee: 3 }, m: { stress: -4 } }, then: ['She sees you do it. She buckles up the bag, and she doesn’t say that it’s against the rules.'] },
      { text: 'Pack something of hers.', if: { any: [W.SWORN, W.IN_LOVE] }, do: { stats: { charisma: 5 } }, then: ['It’s only a hair tie. You picked it up off the floor, and you’ve had it for a year. You don’t know what you’d say if somebody asked you.', 'byerley: Whose is that?', 'You tell her. She nods, and she makes room for it.'] },
      { text: 'Leave it empty.', do: { stats: { willpower: 7 } }, then: ['You buckle it shut with nothing in it, and you put it on your back. It’s the lightest thing that you’ve ever carried.', 'byerley: Perfect kit.', 'She clears her throat, and she has to do it twice.'] },
    ] },
    'byerley: December. I’ll call you. Don’t oversleep.',
  ], 'byerley'),
  special('khan.dream.last.5', 54, 'NEARLY', between([2005, 21], [2005, 22]), [
    'They’ve gone quiet, lately. You come here and they’re already looking at you. They move over, and they put you in the middle.',
    'The grass is white. It’s the same frost as it was that first winter, and it creaks when you sit down.',
    { if: { all: [W.SWORN, { flag: 'oathRank', gte: 2 }] }, then: [H('byerley: {her}’s at number {flag:oathRank}.'), 'player: There’s still time.', 'byerley: Yes. There’s a bit of time.'], else: [{ if: { flag: 'oathLost' }, then: ['You look at the place where she stood. There’s nothing on it but frost.'] }] },
    'player: What’s going to happen?',
    { if: W.IN_LOVE, then: ['godolphin: Is she kind to you?', 'player: Yes. She’s horrible in the mornings. She’s so kind to me.', 'godolphin: Then don’t be afraid.'],
      else: ['godolphin: You’re afraid. You’ve been afraid since about October.', 'player: Tell me not to be!', 'She holds you, and she rocks you a little. She doesn’t tell you not to be.'] },
    { if: W.NOT_COLD, then: ['darley: You’re the best, little lamb. I’m not just saying that.'], else: ['There’s a gap in the row. You keep on leaving room for her.'] },
    { choice: [
      { text: '“Did I do well?”', do: { m: { stress: -6 } }, then: ['byerley: You did as you were told.', 'She says it as if it was the highest praise that there is. You suppose that it is.'] },
      { text: '“I want more time.”', do: { stats: { willpower: 5 }, m: { stress: 5 } }, then: ['You’ve said it out loud. You feel like you’ve spat in a church.', 'godolphin: I know you do. It’s all right to want it.', W.three('She doesn’t say that you can’t have it. She looks at the other two.', 'She doesn’t say that you can’t have it. She looks at the Third.')] },
      { text: 'Don’t say anything. Stay in the middle.', do: { m: { stress: -8 } }, then: ['You pull their sleeves around you. There’s frost on your eyelashes, and you’re not cold at all.'] },
    ] },
  ]),
  special('khan.dream.last.6', 99, 'THE LAST NIGHT', after(2005, 23), [
    'It’s dark, and there’s grass under your feet. It’s just like the first time.',
    { if: W.NOT_COLD, then: ['There are three lights, and they’re close together.'], else: ['There are two lights. You look for the other one, a long way behind them, and it isn’t there. You’d hoped that she’d come for this.'] },
    'player: It’s me.',
    'byerley: We know, greenhorn.',
    'You laugh, and it hurts in your chest. You were so small. You had nine hymns ready.',
    { if: { flag: 'oathLost' }, then: ['player: I didn’t do it. What you asked me for.', 'godolphin: No.'],
      else: [{ if: { all: [{ flag: 'oath' }, { flag: 'oathRank', gte: 2 }] }, then: ['player: She isn’t number one.', 'byerley: No, she isn’t.', 'player: I tried so hard.', 'byerley: I know. I was there for all of it.'] }] },
    'You wait for them to say what comes next. The Second’s got your hand. The Third is fixing your collar, and she keeps on fixing it.',
    { if: W.IN_LOVE, then: [{ if: W.BESIDE, then: ['godolphin: Somebody’s holding your other hand, out there. Can you feel it?', 'You can feel it. It’s warm, and it’s a bit sweaty, and she’s snoring.'],
      else: ['godolphin: Somebody’s awake, on the other side of town, and she’s thinking about you. Can you feel it?', 'You can feel it. She’s worried about you, and you wish that she wasn’t so far off.'] }],
      else: ['godolphin: There’s no one there with you.', 'player: No.', 'She shuts her eyes. She’d only just got used to having them open.'] },
    { if: { all: [W.IN_LOVE, { meter: 'gGodolphin', gte: 100 }] }, then: ['godolphin: I’ll come and get you. Just stay where you are.'] },
    { if: { meter: 'gByerley', gte: 100 }, then: ['byerley: And you’ve still got the feather on. Good. When you hear me, you come.'] },
    { choice: [
      { text: '“I love you. All of you.”', do: { m: { stress: -10 } }, then: ['godolphin: We love you, too.', W.three('She does. They all do. You’ve never been surer of anything in your life.', 'She does. They both do. You’ve never been surer of anything in your life.')] },
      { text: '“Will you sing with me?”', do: { m: { stress: -10 } }, then: ['You sing the dawn prayer, and you do it softly, for once. The Third knows all of the words, and she’s got a lovely voice. You’d never have guessed.'] },
      { text: '“I don’t want to go.”', do: { m: { stress: 5 } }, then: [W.three('None of them tells you that you don’t have to.', 'Neither of them tells you that you don’t have to.'), 'byerley: Chin up.', 'You put your chin up.'] },
    ] },
    'It’s getting light. You stand there for as long as you can, and you look at them.',
    'Then it’s five o’clock.',
  ]),
];

export const SPECIAL = [FIRST, OATH, ...VILLAGE, ...PRACTICE, ...SWORN, ...LIFE, ...WARNINGS, ...SISTERS, ...LAST];
