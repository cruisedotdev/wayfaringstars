// The Holy War, the four houses (docs/khan/BRIEF.md §6 J; docs/khan/PLAN.md §1, 47–48). Each is one scene,
// played by ../war_mech.js when the faith where it stands is high enough and she gives the order. fell(id)
// is the last beat of each, outside every choice, so no way through can miss it.
//
// Rules: nobody under eighteen dies here. The squires, the Agnes children and Tracen’s students are taken
// or get away. Canon characters are only ever heard about (Tachyon at the farm, the Director at Tracen).
//
// They can come in any order from late 2004, so each looks at who’s been judged and where they are.
// Flags ←  war_konig ('kneel' | 'exile' | 'dead') · war_venus ('held' | 'gone') · war_table (she ate with
//   the family) · war_run ('stopped' | 'on')
// Reads: judge_* · zWithKhan · war_laundry, war_five (campaign.js) · oath
import { fell, danger } from '../war_mech.js';
import { ABS } from '../mech.js';

const F = (ctx) => ctx.game.state.flags;
const WITH = (id) => ({ flag: `judge_${id}`, eq: 'converted' });
const HOW = (id, ...hows) => ({ flag: `judge_${id}`, in: hows });
const LOVER = (id) => ({ rstage: id, gte: 3 });
const ZANGE = { all: [{ flag: 'zWithKhan' }, { not: HOW('zange', 'exile', 'prison', 'death') }] };
const inOrder = (id) => ({ fn: (ctx) => !!ctx.game.state.kh?.war?.order?.includes(id) });
const hot = (n) => ({ fn: danger(n) });
const until = (y, t) => ({ fn: (ctx) => ctx.game.state.absTurn < ABS(y, t) });

// ═════════════════════════ KÖNIGSSTÄTTEN BAYERN ═════════════════════════
const KONIG_ASKS = [
  'konig: What happens to the squires?',
  'player: They will go home. They will run when they feel like it.',
  'konig: Sixty-one of them have no home. They live here.',
  'You didn’t know that.',
  'konig: The youngest has a cough. She is to have honey at night, and not the syrup. Will somebody remember that?',
  'player: Yes.',
  'You look around for somebody to tell. The driver’s looking at her boots.',
];

const BAYERN = {
  id: 'khan.war.fall.bayern', title: 'THE TWO BELLS', sub: 'Königsstätten Bayern · twenty past four',
  beats: [
    'You’re lying in wet grass under the wall with two thousand people behind you, and somebody’s stomach is rumbling.',
    { if: WITH('luft'), then: [
      'Lüft’s next to you with cotton in her ears. They carried her out of here on a stretcher, and she hasn’t been back.',
      'luft: Koni’ walks out. Okay? That’s the deal.',
      'player: She will walk out.',
      'luft: Say it like you mean it.',
      'player: I swear it, my dear.',
      'She goes along the wall to a little green door by the boot room. It sticks. She lifts it while she pulls, and she does it without a sound.',
    ], else: [{ if: ZANGE, then: [
      'Zange’s next to you. She knows which door it is. It’s the little green one by the boot room, and she lifts it while she pulls.',
      'Then she’s at the foot of the east staircase, and she won’t go any farther.',
      'zange: I pushed her here.',
      { if: { flag: 'zStairs' }, then: ['player: I know.'], else: ['player: Pushed whom?', 'zange: Your Lüft. They tell me, and I do it.', 'You’ve cursed whoever did that in your prayers for years. You look at her. There are two thousand people waiting behind you, and you haven’t got the time for it.'] },
      'zange: I wait by the door. I hold it open.',
    ], else: [{ if: { flag: 'war_laundry' }, then: [
      'You’ve got the laundry woman’s key. It’s still on her string. It’s for a little green door by the boot room, and it turns the first time.',
    ], else: [
      'The little green door by the boot room opens from the inside. There’s a squire holding it, about fifteen, in her nightshirt. She’s been listening to your cassette under the blankets.',
      'stranger: Is it true that we’re all going home?',
      'player: Yes!',
      'She’s got her suitcase with her already.',
    ] }] }] },
    'It smells of floor wax in there. You’ve got mud up to your knees, and you feel bad about the floor.',
    '--',
    { fx: 'thump' },
    'At half past four the two bells go, one after the other, and two hundred pairs of boots hit the boards over your head.',
    'That’s how you find them. They’re standing at the ends of their beds in two lines, in nightshirts and steel-soled boots, with their chins up.',
    'player: Come with us, please!',
    'So they come. Somebody’s given an order, and they’ve never been told to check who. They go down past you in pairs, in step, and the bigger ones have the smaller ones by the hand.',
    'They’re all crying, and you don’t notice until they’re right in front of you, because they do it without any noise. It’s something that they’re taught.',
    'One of them puts her hand up.',
    'stranger: Ma’am? We haven’t made the beds.',
    'There are nine trucks in the yard with their engines running. A girl of about seven stops dead when she sees them. She’s looking at the back of the first one, where it’s dark.',
    'You pick her up and put her in yourself. She doesn’t weigh anything. She says thank you.',
    '--',
    'The knights are awake by then.',
    'They’re grown women, there are forty of them, and they’re coming down the east staircase with their rifles. One of yours has put an axe through the big water pipe on the landing.',
    'It’s forty-one steps, in stone, with the water running down them. They’ve got steel on their feet.',
    'The first one slips, and she takes the next three with her. You can hear each step. Your people only have to stand at the bottom.',
    'They keep coming, because nobody’s told them to stop. They climb over the ones who are down, and they slip on them. A woman with gray hair sits up at the bottom with her leg on backward, and she tries to find her place in the line.',
    { if: WITH('luft'), then: ['Lüft’s got her back against the wall, right by the payphone. It’s where she landed.', 'luft: That one used to do my laces.', 'player: Do not look at it.', 'luft: I’m not looking. I can hear it, dude.'] },
    'When it’s finished the water’s still coming down, and it’s pink all the way to the boot room.',
    '--',
    'There’s a man in the upstairs corridor in his slippers and a cardigan. He’s got his hands up.',
    'leon: I’m sorry. I’m sorry to bother you. Is my daughter with you?',
    { if: WITH('luft'), then: [
      'Lüft comes out from behind you. He looks at the blood on her shoes.',
      'leon: Eureka. You’re not wearing a coat.',
      'luft: Dad, go outside. Go out the front, and don’t stop to get anything.',
      'leon: Yes. I’m sorry. I’ll just find your sister’s coat, she went out without–',
      'luft: Dad!',
      'He’s already gone back for it. He never could go anywhere without checking that they’d all got their coats.',
    ], else: [
      'player: No. She isn’t here.',
      'He nods, as if that’s what he’d expected.',
      'leon: I’m sorry for the trouble. I’ll just find her sister’s coat. She went out without it.',
    ] },
    'The roof on that side comes down at about ten to six.',
    '--',
    { if: { seen: 'khan.war.t.konig' }, then: ['König’s at the front gate. She told you that she’d be standing there, and you came in by the back.'], else: [
      { if: until(2005, 0), then: ['König was supposed to be at Tracen until December. She left early, and she came home to hold the house.'] },
      'König was at the front gate, on her own, waiting for you to come in by it. You came in by the back.',
    ] },
    'She walks up the drive with the light of it on her face. She’s in her good white coat, and she’s got her hands open so that you can see there’s nothing in them. She stops at the right distance to talk to somebody.',
    'konig: Good morning, Khan.',
    'You’ve wanted to see her frightened for years. She’s only gone rather pale. The chapel’s burning, and her mother’s in it, under the floor.',
    'player: You could have run.',
    'konig: They are my squires.',
    KONIG_ASKS,
    { if: WITH('luft'), then: ['konig: Is Eureka with you?', 'player: Yes.', 'konig: Is she wearing something over her ears?', 'player: Cotton.', 'konig: Good. Thank you.'] },
    'konig: Then tell me what you want from me. I should like it to be over before they have to see it.',
    'The trucks haven’t left yet. The girls are all looking out of the backs of them.',
    { choice: [
      { text: 'Tell her to kneel.', do: { flags: { war_konig: 'kneel' } }, then: [
        'She does it immediately. She folds her coat under her so that it won’t crease, and she gets down on both knees in the mud with her back straight.',
        'She’s so tall that her eyes are level with yours.',
        'konig: Is that all?',
        'It was going to be the best moment of your life. You look at the parting in her hair.',
        'konig: May they have their coats now? They are on the hooks in the east hall.',
        'You both look at the east hall.',
        'You let her go with the sixty-one. You hear about it later. She’s walking them over the mountains, two by two, because she won’t put them in a truck. She carries the one with the cough.',
      ] },
      { text: 'Tell her to leave.', do: { flags: { war_konig: 'exile' } }, then: [
        'konig: Where?',
        'player: Out of Europe. If you come back, they will kill you.',
        'konig: I understand. May I have a minute?',
        'She walks over to the chapel, as close as she can get. The heat’s making her coat smoke. She stands there with her hands behind her back, and her lips move. She says it in order, whatever it is, and it takes exactly a minute.',
        'Then she goes down the drive. She stops at each truck, and she looks in, and she says their names. She does all nine. She gets every name right.',
        'You’d told her to go straight to the gate. You don’t mention it.',
      ] },
      { text: '“You.”', hint: 'Death', eejee: 'darley', words: ['She never prayed.', 'Not once.', 'They’re watching you.'], do: { flags: { war_konig: 'dead' } }, then: [
        'She nods.',
        'konig: Then have the trucks drive on first.',
        'You wave to them, and they go. She stands with her heels together until the last one’s through the gate, and one of the squires salutes her out of the back of it, and she salutes back.',
        'She takes the chain off over her head. There’s a ring on it.',
        { if: HOW('caviar', 'death'), then: ['konig: This was for Black Caviar.', 'She looks at it. She puts it back on, and she tucks it down inside her collar.'], else: ['konig: This is for Black Caviar. Please do not post it. She worries when there is a package.', 'She puts it in your hand. It’s warm.'] },
        'The driver has to point it upward. The first one goes in under the ribs, and she takes half a step back, and then she steps forward again to where she was.',
        'She looks down. It’s coming through the white very fast. She does up the button over it.',
        'konig: Again, please.',
        'The second one turns her halfway around. She sits down on the edge of the fountain, and she gets her back straight, and she puts one hand on each knee. You wait for her to say something else.',
        'It’s about a minute before you see that she’s dead. She hasn’t leaned on anything.',
        'She’s too long for the van. They try it a few different ways. In the end they leave the doors open and tie them together with yellow string, and her boots stick out of the back all the way down the hill.',
        { if: WITH('luft'), then: [
          '--',
          'Lüft’s sitting on the wall by the road. She’s got her hands over her ears, and she sees the boots go by.',
          'luft: You said she’d walk out.',
          'player: She did walk out.',
          'It’s true, too. She walked right up the drive to you. You put your arm around Lüft, and she lets you, and it’s like holding a chair.',
        ] },
      ] },
    ] },
    '--',
    'By lunchtime there’s only the Wall left. You have the bells cut down, and they’re so heavy that they go straight through the roof of the truck.',
    'You put the girls up in a school hall forty kilometers away. You’ve bought them cocoa. You go around and tell them all, one by one, that they never have to get up early again.',
    'At half past four in the morning you hear all of their feet hit the floor.',
    'There aren’t any bells. They’re standing next to their blankets in two lines, with their chins up and their eyes shut. Some of them are still asleep.',
    { do: [{ fn: fell('bayern') }, { m: { stress: 10 } }] },
  ],
};

// ═════════════════════════ VERSAILLES ═════════════════════════
const RACE = (order) => [
  'You line up on the grass in your good boots. She’s got bare feet, because she’s hung her socks over the railing to keep them clean.',
  'Four cars have put their headlights on along the old training grounds, where the kings used to come and watch. The grass is silver, and it’s gone midnight, and it smells wonderful.',
  'venus: Ready? Un, deux…',
  'She lets you go first. You’re three lengths up at the first turn. You haven’t raced in so long, and your knee’s holding, and you’re laughing out loud.',
  { fx: 'thump' },
  'On the back straight you hear it. It’s flat, and it’s a long way off, like somebody beating a carpet. There’s one, and then there are a lot of them.',
  'venus: What is that?',
  ...(order === 'start' ? ['player: Fireworks!', 'venus: Oh, how nice!'] : ['player: I do not know!', 'You really don’t. You’d told them to wait.']),
  'She comes past you at the top of the straight like you’re a tree. There isn’t any effort in it at all. Her hair’s all over the place, and she’s smiling so hard that you can see it from behind.',
  'She’s fifteen lengths clear. She runs through the finish and all the way around again, because she’s happy.',
  { do: { stats: { speed: 5 }, m: { energy: -15 } }, silent: true },
  '--',
  'venus: I won! I won, so you go home, yes?',
  'She’s got her hands on her knees. She’s pink, and there’s steam coming off her.',
  'venus: You are good! You go too early, but you are really good. Do you want to stay for the cake first? There is so much cake.',
  'Then she looks up at the house.',
  'All of the windows on the second floor are lit. There’s somebody leaning out of one of them with their arms hanging down, and they aren’t moving.',
];

const VERSAILLES = {
  id: 'khan.war.fall.versailles', title: 'THE SUPPER', sub: 'The Royal Stables of Versailles · a Saturday',
  beats: [
    'There’s a gala on. You come in through the kitchens, and forty people take their aprons off at the same time and hang them on the hooks.',
    'They’ve got the soup going up on time. They’d thought that it would look strange if it was late.',
    'stranger: There are three hundred guests, and the council’s at the long table. It’s duck.',
    'You go up the back stairs. The woman who does the sauces tells you which of them creak.',
    '--',
    'The hall’s all white and gold, and there are more candles than you’ve ever seen. When you walk out in your del with the drum on your back, they clap.',
    'They think you’re part of the evening. Somebody shouts for you to do the one with the milk.',
    'player: This house is over! You have sold your own daughters by the ticket since 1682, and it is finished tonight!',
    'There’s a man at the near table with a white moustache, and he’s laughing so hard that he’s crying. He’s holding his napkin to his eyes. His wife’s got her hand on his arm, and she’s stopped.',
    'The staff have shut the doors, and they’re standing in front of them. They’re still in their white gloves. One after another, the guests put down their spoons.',
    'He can’t stop, though. He looks at the rifles, and at his wife, and he shakes his head, and he waves his hand at you to say sorry. It’s coming out of him in squeaks.',
    'stranger: I’m so sorry– it’s only– her little hat–',
    'The driver’s looking at you.',
    { choice: [
      { text: 'Wait until he’s finished.', then: [
        'You stand and wait. It takes four or five minutes, and you can hear the candles. He gets it down to a hiccup, and he wipes his face, and then he looks at your hat, and he’s off again.',
        'You start to laugh yourself. It’s an awful, silly laugh, and you can’t breathe. The two of you are leaning on the same table.',
        'He’s the first one that they shoot. You were still laughing.',
      ] },
      { text: 'Nod to her.', eejee: 'byerley', words: ['Now.', 'He’s laughing at them.', 'Nod.'], then: [
        'It’s one shot, and it’s very loud under that ceiling. He goes back with his chair.',
        'His wife’s still got her hand out on the tablecloth, where his arm was. She’s got some of him in her soup. She moves the plate a bit to one side.',
      ] },
    ] },
    'And that’s when somebody comes down the big staircase in her socks.',
    'venus: Bonsoir! It is so loud! Is it a party?',
    'Venus had a cold, so she’d been sent to bed. She’s got a blanket around her. She looks at the man on the floor, and at the doors, and at you, and you can see her adding it up. She isn’t slow. People always think that she is.',
    'venus: Ah. It’s today.',
    'player: Yes.',
    'venus: Okay.',
    'She comes the rest of the way down. She’s thinking so hard that her ears have gone sideways.',
    'venus: You like to race. We race? If I win, everybody goes home. You also. If you win, I don’t know. You can have my medals. I have a lot.',
    'She’s the second fastest runner in the world. She’s holding out her hand for you to shake on it, and her nose is running.',
    { choice: [
      { text: '“Then if you win, we go home.”', hint: 'Tell them to wait', then: [
        'You shake on it, and you mean it. You tell the driver to keep them all here and give them their duck.',
        RACE('wait'),
        'player: I told them to wait!',
        'You run back up with her. The driver meets you on the steps. She’s so pleased.',
        '“You got her out of the way,” she says. “We couldn’t have done it with her there. That was so kind of you.”',
      ] },
      { text: '“Then if you win, we go home.” Tell them to start while you’re running.', eejee: 'darley', words: ['Keep her outside.', 'She’ll never know.', 'It’s kinder.'], then: [
        'You shake on it. You say the other part to the driver in your own language, over your shoulder.',
        'venus: What did you say?',
        'player: I told them to save us some duck.',
        RACE('start'),
      ] },
    ] },
    '--',
    'The council are at the long table. There are nineteen of them. Whoever did it has picked their napkins up off the floor and laid them back in their laps.',
    'The rest of them were let out by the garden door, the ones who’d kneel. There’s an earring on the steps, and a lot of shoes.',
    'Some of the candles have gone over. The curtains catch, and then it’s the ceiling, and all of that gold starts to run. It comes down in drops.',
    'venus: There are people upstairs. There’s the man who does the lamps, he has a bad leg.',
    { choice: [
      { text: 'Hold on to her.', do: { flags: { war_venus: 'held' } }, then: [
        'You get her around the waist. She could throw you over the hedge if she wanted to. She pulls, and then she stops pulling, and she just stands there with your arms around her.',
        'You sit down on the grass together. It takes about an hour. The lamps on the top floor go out one after another, from left to right, as if somebody’s still going around doing them.',
        'venus: It’s a little bit sad, no?',
        'player: Yes.',
        'She’s shaking all over. She leans across and fixes the collar of your del, because it’s got turned under.',
        'She goes home to her mother’s in the morning, on the bus. She’s got somebody’s tablecloth around her shoulders. She forgets her socks, and they’re still out on the railing months later.',
      ] },
      { text: 'Let her go in.', do: { flags: { war_venus: 'gone' } }, then: [
        'She’s so fast. She comes out with the lamp man over her shoulder before you’ve worked out that she’s gone. She puts him on the grass and gives him her blanket.',
        'venus: There’s also the lady who does the sheets.',
        'She brings out the lady who does the sheets. Her hair’s smoking. She’s coughing, and she’s laughing about it, and she pats out her own sleeve.',
        'venus: One more! It’s only one more.',
        'player: Venus, stop!',
        'venus: I’m quick!',
        'She gives you a thumbs up, and she goes back in up the big stairs, three at a time.',
        'You count. It was eleven seconds for the first one, and fourteen for the second. You’re still counting when the roof comes in.',
        'They find her weeks later, on the second floor. She was curled up around somebody very small. It was a dog.',
      ] },
    ] },
    '--',
    'The papers don’t laugh at you after that. There’s only the one paper left, and it’s got a prayer on the front.',
    'The makeup girl’s cousin comes to find you in the morning. She’s got an apron full of silver spoons, and she wants to know who she’s supposed to give them to.',
    { do: [{ fn: fell('versailles') }, { m: { stress: 8 } }] },
  ],
};

// ═════════════════════════ THE AGNES FAMILY ═════════════════════════
const AGNES = {
  id: 'khan.war.fall.agnes', title: 'THE BOWL', sub: 'The Agnes farm · Chitose',
  beats: [
    'You go down to the house on your own. You tell the others to wait at the gate until it’s dark.',
    'It’s a big old wooden farmhouse with a laboratory stuck onto the side of it. Someone’s swept the path for you, and there’s a lamp lit in the porch.',
    'An old man opens the door in a lab coat and an apron. He’s your great-uncle. You’ve met him once.',
    'stranger: You’re late, the rice is getting cold. Boots off, please.',
    { if: WITH('flora'), then: ['Flora’s in the van. She said that she’d a headache. She’s asked you twice if you’d just talk to them.'] },
    { if: WITH('flight'), then: ['Flight’s up on the hill with the others. She told you where the gas line runs. She was very exact about it, and then she went and sat by herself.'] },
    'There are fourteen of them around a long table. They’re all inventors, and they’re all talking at once. There’s an engine on the sideboard, and a baby in a drawer.',
    'They’ve left a place. There’s a bowl at it, a small blue one, and it’s got KHAN on the side in a child’s paint.',
    'stranger: Flora made it, when you came to stay. You were four. You wouldn’t eat out of anything else.',
    'stranger: We put it out at New Year. It’s only a habit.',
    'Your great-aunt’s at the top of the table in a high-backed chair. She’s ninety-three, and she’s got your grandmother’s ears.',
    'eejee: ...',
    { choice: [
      { text: 'Sit down and eat.', do: { flags: { war_table: 'ate' }, m: { stress: -6 } }, then: [
        'You eat three bowls. They keep putting things in it. A cousin of about nine shows you a machine that peels eggs, and it throws one at the wall, and everyone cheers.',
        'Your great-uncle asks if you’re still last out of the gate. They’ve watched all of your races. They’ve got them on a graph.',
        'You haven’t been teased in months. You’ve got rice on your chin, and you think, I could tell the others that nobody was home.',
        'Somebody’s flashlight goes across the window.',
      ] },
      { text: 'Stay on your feet.', do: { flags: { war_table: 'stood' } }, eejee: 'byerley', words: ['Stand up straight.', 'Don’t touch it.', 'You’re on duty.'], then: [
        'You tell them that you’re not hungry. Your stomach makes a noise like a drain, and a little cousin laughs, and somebody shushes her.',
        'They don’t start without you. They sit there politely with their chopsticks down, and it all goes cold.',
      ] },
    ] },
    '--',
    'You tell them what you’ve come for. The laboratory has to go, with everything that’s in it, and they’re to come out and kneel and ask the goddesses to forgive them for it.',
    'It’s very quiet. The baby’s hiccuping.',
    'stranger: What did we do?',
    'It’s your great-uncle who asks. He really wants to know. He’s got a pencil behind his ear, and he looks as though he might write it down.',
    'player: You took them apart to see how they worked!',
    'stranger: Well, yes. How else would you see?',
    { if: { any: [HOW('flora', 'exile', 'prison', 'death'), HOW('flight', 'exile', 'prison', 'death')] }, then: [
      (ctx) => {
        const lost = ['flora', 'flight'].filter((id) => ['exile', 'prison', 'death'].includes(F(ctx)[`judge_${id}`]));
        const both = lost.length === 2;
        const name = ctx.game.name(lost[0]).replace(/^Agnes /, '');
        return [
          `A woman at the far end hasn’t taken her eyes off you. She’s got ${both ? 'Flight’s chin and Flora’s hands' : `${name}’s chin`}.`,
          `stranger: ${both ? 'The girls haven’t' : `${name} hasn’t`} called in a while. ${both ? 'They call' : 'She calls'} on Sundays.`,
          'player: I know.',
          `She waits for you to go on. Then she gets up very quickly and starts clearing the plates, and she drops one.`,
        ];
      },
    ] },
    'Your great-aunt hasn’t said anything. She holds her hand out, and you go to her before you’ve thought about it.',
    'stranger: You’ve had your hair cut.',
    'player: You must come outside now, Great-Aunt.',
    'stranger: No, I don’t think so. I was born in this chair.',
    'stranger: Not in the chair. You know what I mean.',
    '--',
    'You get the children out first. You do it yourself. There are six of them, counting the baby, and you do up all of their coats, and you tell them it’s a drill.',
    'Your great-uncle and two of the others have gone the wrong way, back down the corridor to the laboratory. They’re shouting to each other about notebooks. Somebody says that Tachyon’s in there already.',
    { choice: [
      { text: 'Carry your great-aunt out.', then: [
        'You pick the chair up with her in it. She’s as light as a coat. She takes hold of the door frame on both sides with her little hands, and she doesn’t let go.',
        'You pull. You could break her fingers. You can feel how easy it would be, they’re like twigs.',
        'stranger: Put me down, Khan. There’s a good girl.',
        'You put her down. You turn her around so that she’s facing the garden, and you tuck the blanket in around her knees.',
      ] },
      { text: 'Leave her where she is.', then: [
        'You tell her that you’ll pray for her.',
        'stranger: That’s nice, dear. Shut the door, would you? There’s a draft.',
        'You shut it.',
      ] },
    ] },
    { fx: 'glow', color: '#ff7a3a' },
    'You know how long a wooden house takes.',
    'The fields go orange all the way out to the trees. The bottles in the laboratory are going off, blue and green, and it’d be pretty if you didn’t look at the front window. She’s still sitting up in it. Then the chair’s burning, and she’s still sitting up.',
    'One of the uncles comes out of the side door with his arms full of paper, and he’s on fire. He runs in a very straight line. He gets as far as the pump, and he puts the papers down carefully before he falls over.',
    'You can smell it, so you breathe through your mouth.',
    { if: WITH('flora'), then: ['Flora’s got out of the van. She doesn’t scream. She’s going from one of the children to the next, and she’s checking their feet, and she’s saying, “There we are. There we are.” She says it to you, too, when she gets to you.'] },
    { if: WITH('flight'), then: ['flight: It’s 9 minutes for the roof. I said 10.', 'She says it to no one. She’s watching her bedroom.'] },
    '--',
    'Someone’s put a blanket on one of the children, out by the road. She’s about six. The trucks are behind her with their lamps on.',
    'She isn’t crying. She’s looking at the house, and then she’s looking at you.',
    'You get down on your knees in the road so that you won’t be so tall.',
    'player: What’s your name?',
    'She doesn’t tell you. She’s stopped looking at your face. She’s looking at something a little way over your left shoulder.',
    'eejee: ..!',
    { choice: [
      { text: 'Give her your scarf.', then: ['You wind it around her neck, twice, and you tuck in the ends. She lets you do it. She’s still looking past you.'] },
      { text: 'Get up and walk away.', then: ['You get up too fast, and you slip, and you walk straight past the van and out into the field. You walk until you can’t see the light anymore. The driver finds you at about three.'] },
      { text: '“Don’t listen to them.”', do: { bond: { eejee: -6 }, m: { stress: 12 } }, then: ['You don’t know why you say it. You say it very quietly.', 'eejee: ...', 'She looks at you as if she’d just noticed that you were there. She pulls the blanket up over her head.'] },
    ] },
    'In the morning you find that you’ve got the blue bowl in your bag. You can’t remember going back for it. You put it with the three statues, and then you put it somewhere else.',
    { do: [{ fn: fell('agnes') }, { m: { stress: 14 } }] },
  ],
};

// ═════════════════════════ TRACEN AND THE URA ═════════════════════════
const TRACEN = {
  id: 'khan.war.fall.tracen', title: '2400 METERS', sub: 'Tracen Academy · before dawn',
  beats: [
    'You go in through the front gate with the drum. You’d always imagined it with a lot more singing.',
    { if: { flag: 'war_five' }, then: [
      'You wait five minutes first, as you’d promised. You sit on the wall with your watch out, and you hear them going over the back, six hundred pairs of feet, and somebody giggling because she’s scared.',
      'You’re nearly sure that it was only five. The driver says that it was closer to twenty.',
    ], else: [
      'The gym’s empty. There are six hundred sleeping bags in rows, and a lot of them are still warm. The back wall’s got a mattress over the top of it, for the glass.',
      'Some of the slow ones are still in the corridor. They’re first-years, and they’ve got their shoes on the wrong feet. Yours take them out to the buses. One’s brought her math homework.',
    ] },
    'The Director got the rest of them out. They say that she went over the wall last, with her little hat on, and that she was carrying two of them.',
    { if: WITH('trainer'), then: ['Hisame’s got her clipboard. She walks through the building ahead of you turning off the lights, because it’s wasteful.'] },
    '--',
    'It’s the URA that you’ve come for. They’d been having a meeting about you. There are eleven of them, and they’re in good suits, and yours have lined them up on the little training oval. It’s 400 meters around, so it’ll be six laps.',
    'They’re old men, mostly, and one lady with pearls. They made the calendar. They decided how many times in a season a girl of sixteen could run on a bad leg.',
    'player: How many of you have run it?',
    'They don’t understand the question.',
    'player: 2400 meters! You sell the tickets to it! How many of you have ever run it?!',
    'Nobody has. You’re amazed. You’d thought that they must at least have tried.',
    'You’re so excited that you’re hopping. It’s perfect. You’ll teach them. They’ll do it once, all together, and they’ll understand, and then maybe you can all go home.',
    { if: WITH('trainer'), then: ['trainer: They’re in dress shoes, Khan.'], else: [{ if: HOW('trainer', 'death'), then: ['You’ve got Hisame’s stopwatch. It’s still going. You’ve never been able to find out which button it is, so you’ll have to count.'], else: ['You found a stopwatch in Hisame’s desk, on a string. You put it on.'] }] },
    'player: Elbows in! Look where you are going, and not at your feet! Breathe out when your left foot lands! Go!',
    '--',
    'They go. It’s terrible to look at. They’ve got their ties over their shoulders. Two of them have lost a shoe before the first turn.',
    'You run next to them, up and down the line, and you’re shouting yourself hoarse. You’re a good coach. You tell the lady with the pearls that she’s got a lovely stride, and she has.',
    'The last one comes past the post at the end of the first lap. He’s seventy, and he’s got his hand on his side. One of yours takes him by the arm and helps him off onto the grass.',
    { fx: 'thump' },
    'The other ten hear it. They don’t turn around. You see it go through their backs.',
    'They run faster after that. All of them do. You’d been telling them about their elbows for ten minutes, and now they’ve got them in.',
    { choice: [
      { text: '“Stop that! They are only learning!”', do: [{ flags: { war_run: 'stopped' } }, hot(4)], then: [
        'You run at the one who did it, and you hit him in the chest.',
        'stranger: He was last, Ariun Baildan Daguulagch.',
        'player: I was always last! I was last every year until I was nine!',
        'He’s very sorry. He puts it down on the grass. When you look back at the track, they’ve all stopped, and there are nine people standing in the middle of the home straight with their hands on their knees.',
        'Yours are closing in around them from both sides, because they’ve stopped, and that makes all of them last.',
        'There’s one who hasn’t. He’s still running.',
      ] },
      { text: 'Call out the split.', do: [{ flags: { war_run: 'on' } }, { m: { stress: 6 } }], eejee: 'byerley', words: ['They’re going faster.', 'Keep counting.', 'You were never helped.'], then: [
        'You call the split. It’s four seconds better than the last one.',
        'There’s a last one every time around, and then it’s the last two. You hear it from the grass, and you call the split, and you hear it again. The lady with the pearls gets as far as the fifth lap. She takes her earrings off while she’s running and drops them, one and then the other.',
        'By the end there’s only the one of them left.',
      ] },
    ] },
    'He’s a small, bald man from the accounts department. He’s fifty-eight. He’s got his jacket off, and he’s running in his socks, and something’s happened to him.',
    'His knees are coming up. His chin’s down. He isn’t looking at anybody. You know what that is, you’ve only seen it four or five times, and it was always on girls who went on to win everything.',
    'player: Go on! Go on, go ON! Oh, look at him! Look at him go!',
    'You’re running down the rail beside him with tears streaming down your face. He’s smiling. He’s got no idea that you’re there. He gets his head down for the last hundred, and there isn’t another soul on the track, and he beats all of them.',
    'He goes under the wire with his arms out.',
    'He takes three more steps, and he sits down on the turf. He looks at his hand, and he’s very surprised, and then he lies back.',
    'You get to him first. His lips are blue. You put your ear on his shirt, and there’s nothing going on in there at all.',
    { if: WITH('trainer'), then: ['trainer: Nine fifty-one point two.', 'She writes it down. She writes his name next to it. She’d asked him for it before they started.'], else: ['player: Nine fifty-one! You did it in nine fifty-one!', 'You tell him his time. You tell him twice, because it’s really very good.'] },
    'You sing him the song that they sing to the last one home. It’s the wrong song, he was first, but it’s the only one you know that’s for a runner.',
    '--',
    { if: { all: [{ not: inOrder('trainer') }, { notFlag: 'judge_trainer' }, { met: 'trainer' }] }, then: ['Hisame isn’t in the building. She’s left her tracksuit jacket folded on the rail of the outer track, and there’s a can of coffee standing on it, and it’s still hot. She must have seen all of it.'] },
    { if: { any: [{ flag: 'war_from', eq: '214' }, { flag: 'war_from', eq: 'dormD' }, { seen: 'khan.war.leave' }] }, then: [
      'You go up to Dormitory B before they light it. You’ve got the statues in your arms, and you only want to see the shelf.',
      '214’s been locked up. It still smells of your incense. There’s a clean patch in the dust, with three round marks where the goddesses stood, and the nail’s there where you hung the drum.',
      { if: { all: [LOVER('luft'), { flag: 'war_from', eq: '214' }] }, then: [
        'There’s a shopping list on the back of the door in Lüft’s handwriting. It’s from the week that you left.',
        'It says MILK. Underneath, in another pen, it says MILK again. She’d gone over it a third time, in pencil, pressing hard.',
      ], else: [
        'There are pencil marks on the wall by Lüft’s bunk, in fives. She was counting how many times you’d woken her up. They go all the way along to the window.',
        { if: { notFlag: 'luftShutOut' }, then: ['There’s one more row after you left. She’s written ‘woke up anyway’ next to it.'] },
      ] },
      { if: HOW('luft', 'death'), then: ['You get into her bunk with your boots on and pull the blanket over your ears. They have to come up and get you. The stairs are already going.'], else: [{ if: WITH('luft'), then: ['She’s downstairs in the van with her ears stuffed, waiting for you. You don’t tell her that you went in.'], else: ['You stand and look at it until somebody shouts up the stairs that it’s time.'] }] },
    ] },
    'It burns until noon. You sit on the rail of the outer track and eat an egg. The wind’s blowing the ash across the grass, and it’s getting in the lanes, and somebody will have to roll it.',
    { do: [{ fn: fell('tracen') }, { m: { stress: 10 } }] },
  ],
};

export default { events: [BAYERN, VERSAILLES, AGNES, TRACEN] };
