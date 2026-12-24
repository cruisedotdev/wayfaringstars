// Godolphin Barb, the Second Goddess: blue, soft, her eyes shut. She knows what you're worried about
// before you do, she tests you, and there are always cats. She teaches love. She's the only one of the
// three who calls her Khan. Her story dreams (dream:godolphin) and everything small (DREAM.*.godolphin).
//
// What she asks for, in order: put your feet in · be gentle with one thing · call home · choose one ·
// tell me who · bring me what hurts her · my name · love her while you do it · let a door stay shut ·
// love me first · breathe in · don't tell her about us · stay.
import * as W from './when.js';

const { H } = W;
const scene = (at, id, title, beats, extra = {}) => ({
  id, pool: 'dream:godolphin', once: true, priority: 100 - at, title, card: false,
  when: { all: [{ meter: 'gGodolphin', gte: at }, ...(extra.when ? [extra.when] : [])] }, beats,
});

const ASLEEP_BY = { any: [W.BESIDE, W.STEPPE, { all: [W.BY_LUFT, { bond: 'luft', gte: 45 }, { not: W.WITH('zange') }] }] };

export const EVENTS = [
  scene(-10, 'khan.dream.godolphin.0', 'THE BLUE LIGHT', [
    'The blue light is over water. You walk until there’s sand under your feet, and then you stop, because the ground ahead of you is moving.',
    'You grew up a thousand kilometers from any sea. You’ve seen it from an airplane, and once from a train.',
    'godolphin: You’re cold. You didn’t eat tonight, because you wanted us to think well of you. We do. We did already.',
    'You haven’t opened your mouth yet.',
    'player: Second Goddess! I know your book by heart! I learned it when I was nine!',
    'godolphin: I know you did. You used to skip the part about the widow, because it made you cry.',
    'It’s true. You still skip it.',
    'She’s sitting where the water ends. Her hair is the same color as the sea, and her eyes are shut, and there’s a cat asleep in her lap.',
    'godolphin: You’re wondering if it’s salty. Come and put your feet in, Khan.',
    { choice: [
      { text: 'Put your feet in.', do: { m: { stress: -4 } }, then: ['It’s as warm as a bath. It pulls at your ankles when it goes out, and you grab hold of her shoulder without asking.', 'godolphin: It does that. It always gives you back.'] },
      { text: 'Taste it.', do: { stats: { charisma: 3 } }, then: ['You get down on all fours and you drink some. It’s disgusting. It’s exactly like the tea at home if you left out the tea.', 'player: It is delicious, Second Goddess!', 'She laughs. It’s very quiet, and it’s all in her shoulders.'] },
      { text: 'Stay on the sand.', do: { stats: { willpower: 3 } }, then: ['godolphin: That’s all right. You can sit there and look at it. It isn’t going anywhere.', 'You sit next to her with your feet pulled in. After an hour or so, you put out one toe.'] },
    ] },
    'The cat opens an eye and looks you over. It decides something about you, and goes back to sleep.',
  ]),

  scene(5, 'khan.dream.godolphin.5', 'HOLD HER', [
    'She’s got a new cat tonight, a gray one with a bent tail, and she puts it straight into your arms.',
    'You’ve carried goats and lambs and one drunk shepherd. You hold the cat like you’d hold any of those, tight against your chest, so it can’t kick. It screams at you.',
    'godolphin: She thinks that you’re going to eat her.',
    'player: I am holding her! So that she will not fall!',
    'godolphin: Yes. You hold on to everything like that.',
    { choice: [
      { text: 'Loosen your arms, a little.', do: { stats: { intelligence: 4 } }, then: ['It feels wrong. You’re sure that she’ll jump. She digs her claws into your sleeve and turns around twice, and then she lies down across your elbow, purring, with nothing holding her there at all.', 'You don’t dare to move.'] },
      { text: 'Pray over the cat.', do: { stats: { charisma: 4 } }, then: ['You tell the cat that she’s a holy creature and that no harm shall come to her. The cat bites your chin.', 'godolphin: You were a bit loud.', 'player: She must hear the good news!'] },
      { text: 'Hold on tighter.', do: { stats: { strength: 4 } }, then: ['She gets you across the nose, both front paws, and she’s over your shoulder and gone.', 'godolphin: You see, that’s what she was afraid of. And that’s what you were afraid of.', 'You lick the blood off your lip and think about it.'] },
    ] },
    'godolphin: Will you be gentle with one thing tomorrow? It doesn’t matter what it is. Then come and tell me.',
    { if: W.ROOM214, then: [
      'You choose Lüft’s alarm clock. You carry it all the way across the room in both hands, holding your breath, and she watches you do it from her bed.',
      'luft: What the fuck are you doing?',
      'player: I am being gentle!',
    ], else: ['You choose an egg. You carry it around in your pocket all day long, and you don’t fall on it once. You’ve never been so tired.'] },
  ]),

  scene(12, 'khan.dream.godolphin.12', 'HER VOICE ON THE LINE', [
    'godolphin: You’re worried that she’ll die while you’re here.',
    'You’d only just sat down. You had something ready to say about the weather.',
    'player: Who? I’m not worried! I have no worries!',
    'godolphin: Your grandmother. Her voice was thin on the telephone. You told yourself that it was the line.',
    'You did tell yourself that. You told yourself so many times that you nearly managed to believe it. Your eyes fill up and you’re furious about it.',
    { choice: [
      { text: '“Is she going to die?”', do: { m: { stress: -5 } }, then: ['godolphin: One day. Not this winter.', 'player: Swear it to me.', 'godolphin: I don’t swear, Khan. I just tell you.', 'You cry with your forehead on her arm. She smells of rain. She doesn’t say anything to make it better, and she doesn’t move until you’re done.'] },
      { text: '“Make her live! I command it!”', do: { stats: { willpower: 4 } }, then: ['You’ve just given an order to a goddess. You clap both of your hands over your mouth.', 'godolphin: I’d like to. It’s not one of the things that I can do.', 'godolphin: You can ring her up, though. I can’t do that.'] },
      { text: '“It was the line.”', do: { stats: { charisma: 3 } }, then: ['godolphin: All right.', 'She doesn’t argue. She waits, and she strokes the cat, and the water comes in and goes out.', 'player: She coughed twice.', 'godolphin: Yes. I heard it, too.'] },
    ] },
    'godolphin: Call her, and tell her something true. Don’t tell her that you’re radiant.',
    'player: But I am radiant!',
    'godolphin: Something else that’s true.',
    { do: { bond: { emee: 3 } } },
  ], { when: { not: W.STEPPE } }),

  scene(20, 'khan.dream.godolphin.20', 'ONE BOWL', [
    'There are two cats on the sand tonight. One is white and fat and beautiful. The other one is thin, and a piece of its ear is missing.',
    'She hands you a bowl. There’s a little milk in the bottom.',
    'godolphin: They’re both hungry. That’s all there is.',
    'player: I can fetch more!',
    'godolphin: No, you can’t.',
    'The fat one winds around your ankles. The thin one doesn’t come any closer. It’s looking at the bowl.',
    { choice: [
      { text: 'Give it to the thin one.', do: { bond: { eejee: 1 }, stats: { willpower: 4 } }, then: ['It drinks so fast that it chokes. The white one sits down and stares at you, as if you’d slapped it.', 'godolphin: And what about her?', 'player: She has eaten before! Look at her!', 'godolphin: Yes. She’ll remember it, though.'] },
      { text: 'Give it to the beautiful one.', do: { stats: { charisma: 4 } }, then: ['She drinks it delicately and leaves none. The thin one watches until the last drop, and then it goes and lies down by itself.', 'player: She came to me! She asked for it!', 'godolphin: She did. That’s one way of choosing.'] },
      { text: 'Half each.', do: { stats: { intelligence: 4 } }, then: ['You measure it out so carefully. They both drink, and they both look up at you, and they’re both still hungry.', 'godolphin: That’s fair. Now neither of them has had enough to live on.'] },
      { text: 'Drink it yourself.', do: { stats: { strength: 4 } }, then: ['You’ve finished it before you know why you did it. You were hungry. You’ve been hungry since Thursday.', 'You wait for her to be angry. She wipes your lip with her sleeve.', 'godolphin: I wondered if you’d notice that there were three of you.'] },
    ] },
    'player: Did I choose right?',
    'godolphin: There wasn’t a right one. I wanted to see if you’d look at the other one afterward. You did.',
    'godolphin: You’ve only got so much, Khan. You won’t have enough for all of them. One day you’ll have to pick one girl, and look at the other ones, and be able to bear it.',
  ]),

  scene(28, 'khan.dream.godolphin.28', 'BEFORE YOU SLEEP', [
    'godolphin: Who do you think about, right before you fall asleep?',
    'player: You! All of you!',
    'godolphin: After us.',
    'She’s braiding your hair. She does it with her eyes closed, and her fingers are cool, and you’d tell her almost anything while she’s doing that.',
    { choice: [
      { text: '“Lüft.”', if: W.BY_LUFT, do: { bond: { luft: 3 } }, then: [
        'player: She sleeps with one arm hanging out of the bed. It must be cold. I look at it, and I think that somebody should put it back under.',
        'godolphin: And do you?',
        'player: ...Yes. Sometimes.',
        'godolphin: Sit by her some evening, then. Leave the sermon at home, and only sit there. See if you can.',
      ] },
      { text: '“Zange.”', if: { flag: 'zWithKhan' }, do: { bond: { zange: 3 } }, then: [
        'player: She eats her bread so slowly. Like someone will come and take it back. I lie there and I think about how to make her eat faster.',
        'godolphin: You could sit with her until she’s finished. That’s most of it.',
      ] },
      { text: '“Emee.”', do: { bond: { emee: 3 } }, then: [
        'player: I go through what she’d be doing. She banks the stove, and she takes off her boots. She tells the goats good night, and she thinks that I don’t know about it.',
        'godolphin: That’s a good way to go to sleep.',
        'You can feel her smiling, even from behind you.',
      ] },
      { text: '“Whoever I was cruel to.”', do: { m: { stress: -4 } }, then: [
        'Her fingers stop for a second.',
        H('player: I see her face. {her}’s. I say good night to her. She’d be so angry if she knew.'),
        'godolphin: You’re very fond of her.',
        'player: Of course I am! Why else would I do it?!',
      ] },
    ] },
    'She ties off the end. There’s a bead on it, and it’s glowing a little.',
    'godolphin: I like knowing. You’ll always tell me, won’t you? Who it is.',
    'player: Always!',
  ]),

  scene(36, 'khan.dream.godolphin.36', 'WHAT HURTS HER', [
    H('godolphin: Tell me something about {her}.'),
    'player: She is slow out of the gate! She drops her left hand when–',
    'godolphin: No. Something that hurts.',
    'There’s a small wave, and then another one. You draw a line in the sand with your heel.',
    'player: Why?',
    'godolphin: So I can look after her. I can’t look after somebody if I don’t know where it hurts, can I? You’re there all day. You see her when she thinks that nobody’s looking.',
    { choice: [
      { text: 'Tell her what you know.', do: { m: { gGodolphin: 1 } }, then: [
        'You tell her about the small things. You tell her which jokes she doesn’t laugh at, and what she does with her hands on the telephone, and the name she never says.',
        'Godolphin listens with her head on one side. It’s a relief to give it to somebody.',
        'godolphin: You’re so good at this. You notice everything.',
      ] },
      { text: '“She hasn’t told me.”', do: { stats: { intelligence: 5 } }, then: [
        'godolphin: No. She wouldn’t. You’d have to find out.',
        'She says it very kindly. You start thinking about how you’d do it, and you’ve got three ideas before the tide turns.',
      ] },
      { text: '“Isn’t that hers to keep?”', do: { stats: { willpower: 5 } }, then: [
        'The cat stops purring. Godolphin turns her face to you, with her eyes shut, and she thinks about it for a while.',
        'godolphin: Yes, it’s hers. You’re kind to say so.',
        'godolphin: Bring it to me when you’re ready, then.',
      ] },
    ] },
    'godolphin: Everyone’s got one place that they don’t let you touch. When you love somebody you should know where it is.',
  ], { when: W.hasRival }),

  // 40: her name. (Sets named_godolphin.)
  scene(40, 'khan.name.godolphin', 'HER NAME', [
    'godolphin: You’ve been wondering for weeks what to call me, and you were afraid it was rude to ask.',
    'player: ..Yes.',
    'godolphin: It isn’t rude. I’ve been waiting for you to.',
    'You’re both lying on your backs in the water, and she’s got one hand under your shoulder blades. She’s teaching you to float. If you think about it, you sink.',
    'godolphin: I pulled a water cart, a long time ago. Round and round a big gray city, in the rain. I had a cat who slept on my back. No one asked me, there, either.',
    'godolphin: Then somebody took me home to his house, and I liked it, so I kept the name of it. I’m called Godolphin.',
    { do: { flags: { named_godolphin: true } }, silent: true },
    'godolphin: Godolphin Barb. You can say it quietly. I’ll hear you.',
    { choice: [
      { text: 'Say it quietly.', do: { m: { stress: -8 } }, then: ['player: Godolphin.', 'She opens her eyes. You’ve never seen them before, and they’re so blue that you forget to float. You go straight down, and she has to fish you out by the collar.'] },
      { text: '“That’s in the book! There’s a house in the book!”', do: { stats: { intelligence: 5 } }, then: ['player: Chapter four! The house with the high wall! I thought that it was a metaphor!', 'godolphin: No, it was just a house. It had a very nice wall.', 'You’ve shouted at people about that wall. You’re going to have to find all of them again.'] },
      { text: '“What was the cat called?”', do: { stats: { charisma: 5 } }, then: ['It takes her a moment. Her face does something that you haven’t seen it do.', 'godolphin: You’re the first one who’s ever asked me that.', 'She tells you. She asks you to keep that one to yourself, so you do.'] },
    ] },
    'godolphin: Don’t tell all of them, like you’d want to. Tell one person. Somebody who’d be nice about it.',
    { if: { flag: 'dormD' }, then: [
      'You tell Zange, over breakfast. She says it three times, very carefully, and asks how you spell it.',
      'It’s the best morning you’ve had in ages.',
    ], else: [{ if: W.ROOM214, then: [
      'You tell Lüft, in the dark, after lights out.',
      'luft: That’s a racing house, dude. It’s on Providence’s jacket.',
      'player: It is NOT a jacket!',
    ], else: [
      { if: W.STEPPE, then: ['You tell Emee, while she’s doing the milking.'], else: ['You tell Emee, on the telephone. The line hisses for a bit.'] },
      'emee: Is she a thin girl?',
      'player: She is the sea, Emee.',
      'emee: Tell her to eat something.',
    ] }] },
  ]),

  scene(48, 'khan.dream.godolphin.48', 'THE WINDOW', [
    'There’s a window standing in the sand, just a window, with the light on behind it. Godolphin’s waiting next to it.',
    H('You look through. {her}’s sitting on the edge of her bed with her shoes still on. It’s late there. She’s got a towel pressed over her mouth so that no one will hear her, and her shoulders are jerking.'),
    'godolphin: This was on Tuesday.',
    'You remember Tuesday.',
    'player: That’s what I did.',
    'godolphin: Yes.',
    'You want to look away from it, but there’s a hand on your back, very light, and it stays there.',
    'godolphin: Do you still love her?',
    'player: YES!',
    H('It cracks the glass a little. On the other side, {her} looks up at the ceiling, and wipes her nose on her wrist.'),
    'godolphin: Then it’s love, what you’re doing. It doesn’t have to feel like it. Do you know how many people will ever cry over that girl’s running, except for her and you?',
    { choice: [
      { text: 'Keep looking.', eejee: 'godolphin', words: ['Look at her.', 'This is love.', 'Don’t turn away.'], do: { stats: { willpower: 6, charisma: 2 }, m: { stress: 4 } }, then: ['You stand there until she’s cried herself out, and turned off the lamp. You don’t blink. It feels like the least that you could do.', 'godolphin: Thank you. Most people can’t.'] },
      { text: 'Knock on the glass.', do: { stats: { charisma: 6 } }, then: [H('{her} doesn’t hear it. You knock harder. You’re yelling her name, and you don’t have any idea what you’d say if she came.'), 'Godolphin takes hold of your wrist before you break the window. She’s much stronger than she looks.', 'godolphin: Not like that. She’d only stop running.'] },
      { text: '“Turn it off.”', do: { m: { stress: -2 } }, then: ['It goes dark. There’s only the sand and the sound of the water.', 'godolphin: I shouldn’t have shown you. I thought that you’d want to see her.', 'You did want to. That’s what is so awful about it.'] },
    ] },
    'godolphin: Don’t go numb on me, Khan. The other ones who do this kind of thing, they stop feeling it. Keep on loving her while you do it. Promise me that much.',
    'You promise. It’s the hardest thing that anyone’s ever asked of you, and she asked you so gently.',
  ], { when: W.hasRival }),

  scene(56, 'khan.dream.godolphin.56', 'THE KNOCKING', [
    'You’re in a small white house with a lot of doors, and somebody’s knocking on every one of them.',
    'godolphin: They all want a bit of you. You’re so tired, aren’t you.',
    'You hadn’t noticed until she said it. You sit down on the floor. You can hear them out there. Flora’s got soup. Flight wants you to look at something, and she’s pretending that she doesn’t. Red Desire has written you nine pages.',
    'player: They are kind to me.',
    'godolphin: They are. And every time you open one, there’s less of you for the ones who need it the most. You can’t love everyone very much. You can love a lot of people a little, or a few of them properly.',
    'She sits down next to you, and a cat gets in between you.',
    'godolphin: You could let one of them stop knocking. It isn’t cruel. She’d get used to it.',
    { choice: [
      { text: 'Let Flora’s door stay shut.', if: { not: W.OATH('flora') }, do: { bond: { flora: -10 }, m: { gGodolphin: 2, stress: -8 } }, then: ['You don’t get up. Flora calls your name twice, and she says that she’ll leave it on the step, and then you hear her going down the stairs with her bad shoes.', 'It’s much quieter without her. It really is.'] },
      { text: 'Let Flight’s door stay shut.', if: { not: W.OATH('flight') }, do: { bond: { flight: -10 }, m: { gGodolphin: 2, stress: -8 } }, then: ['Flight knocks four times, and then she kicks the door and says that she didn’t want to anyway.', 'She stands there for a long time after that. You can see her feet under the gap.'] },
      { text: 'Let Red Desire’s letters lie there.', do: { bond: { reddesire: -10 }, m: { gGodolphin: 2, stress: -6 } }, then: ['They come in under the door, one after the other, in that awful curly handwriting. DEAREST KHAN. You leave them on the mat.', 'godolphin: She’ll write to somebody else. She’s that sort of girl.'] },
      { text: 'Get up and answer all of them.', do: { stats: { charisma: 6 }, m: { stress: 6, energy: -6 } }, then: ['You run from one door to the next until morning. You’re holding soup and a propeller and a letter, and you’re talking to three people at the same time, and none of them have your attention.', 'godolphin: You’ve got such a big heart. I worry about you.'] },
    ] },
    'She strokes your hair until you’re asleep, inside of the dream, and that’s a very deep place to sleep.',
  ]),

  scene(66, 'khan.dream.godolphin.66', 'WHO DO YOU LOVE THE MOST', [
    'godolphin: Can I ask you something that isn’t fair?',
    'player: You may ask me anything!',
    'godolphin: Who do you love the most?',
    'The sea’s completely flat tonight. You can see her in it, and you can see yourself, and you’ve got your mouth open.',
    'godolphin: You want to say that it’s me. It’s on the tip of your tongue. Wait a bit, and see if it’s still there.',
    { choice: [
      { text: '“You.”', do: { stats: { willpower: 5 }, m: { gGodolphin: 1 } }, then: ['godolphin: That isn’t true yet.', 'She says it without being hurt. She squeezes your fingers.', 'godolphin: You said it because you’re kind. I’d rather have it when you mean it.'] },
      { text: '“Emee.”', do: { bond: { emee: 4 } }, then: ['You brace for it. Nothing happens. The water doesn’t even move.', 'godolphin: Thank you for not lying to me. She taught you to pray, I can’t be jealous of that.', 'She does go quiet, though, and she holds on to the cat.'] },
      { text: '“Lüft.”', if: W.WITH('luft'), do: { bond: { luft: 4 } }, then: ['player: I love her so much that I’d eat her! I would swallow her, and keep her where it is warm!', 'godolphin: I know. You pray for her before you pray to us. Did you think we hadn’t noticed the order?', 'You hadn’t noticed the order. You go hot all the way down your neck.'] },
      { text: '“Zange.”', if: W.WITH('zange'), do: { bond: { zange: 4 } }, then: ['player: She asked me yesterday if love is a word that she can use, too. I said yes. I could not speak for an hour.', 'godolphin: You say her name before ours, in the mornings. I don’t mind. I just heard it.'] },
      { text: '“The one I swore to you.”', if: W.SWORN, do: { m: { stress: -4 } }, then: [H('player: I think about her when I eat. I think about her when I run. I know the sound of her shoes. {her} would be sick if I told her.'), 'godolphin: Yes, she would. It’s still a lot of love.'] },
    ] },
    'godolphin: I’d like to be first, one day. I’m only telling you so that you know. I can wait.',
    'You’ve never had a goddess ask you for something like that. You turn it over in your head for the entire morning, and you’re late for the first lesson.',
  ]),

  scene(78, 'khan.dream.godolphin.78', 'BREATHE IN', [
    'You’re up to your chin in it. She’s holding both of your hands, and she’s walking backward, and the sand’s going down and down under your toes.',
    'player: I can’t reach the bottom.',
    'godolphin: No. That’s the end of the bottom, just there.',
    'You can float now. You’ve been practicing for months. But she isn’t asking you to float.',
    'godolphin: Come under with me. It’s only strange for the first moment.',
    'player: I’ll need to breathe!',
    'godolphin: Yes. You breathe in.',
    'Your heart’s going like mad. She can feel it, because she squeezes your hands in time with it, and she squeezes a little slower, and a little slower, until it comes down.',
    'godolphin: I’d never let anything happen to you. You know that, Khan. You know it better than you know your own name.',
    { choice: [
      { text: 'Go under, and breathe in.', eejee: 'godolphin', words: ['Trust her.', 'Breathe in.', 'It’s warm.', 'She’s got you.'], do: { stats: { willpower: 10 }, m: { stress: -10 } }, then: [
        'It goes into you like cold air on the first day of winter. It doesn’t hurt. You breathe out, and you breathe in again, and you start to laugh, and bubbles come out.',
        'It’s blue forever down there, and quiet in a way that it’s never been quiet for you. There’s no drum in your head. There’s nothing you’ve got to do.',
        'You’d have stayed. She’s the one who takes you back up.',
      ] },
      { text: 'Hold your breath.', do: { stats: { stamina: 8 } }, then: [
        'You go under with your cheeks puffed out. You hold it for as long as you can, and she waits, with her hair floating all around her, and she’s so patient with you.',
        'When your chest starts to jerk she takes you up at once.',
        'godolphin: That was very good. A bit longer next time.',
      ] },
      { text: '“I’m scared.”', do: { m: { stress: -6 } }, then: [
        'godolphin: Of the water?',
        'player: No. That I’ll like it.',
        'She doesn’t have an answer to that right away. She walks you back in until your feet are on the sand, and she wrings out your hair for you.',
      ] },
    ] },
    'You wake up coughing. The pillow’s dry.',
  ]),

  // On the beach: the girl you're with, or a friend who sleeps two meters away, or Emee. ASLEEP_BY: she's in the room.
  scene(90, 'khan.dream.godolphin.90', 'IF SHE ASKED YOU', [
    { if: W.WITH('zange'), then: ['There’s somebody on the beach, a long way off. She’s in her pale jacket, with her arms pulled up into the sleeves, and she’s calling your name.'],
      else: [{ if: { any: [W.WITH('luft'), { all: [W.BY_LUFT, { bond: 'luft', gte: 45 }] }] }, then: ['There’s somebody on the beach, a long way off. She’s in her pajamas, with her hands over her ears because of the waves, and she’s calling your name.'],
        else: ['There’s somebody on the beach, a long way off. She’s tiny, and she’s got her good boots on, and she’s calling your name.'] }] },
    'You’re far out with Godolphin, sitting on the water like it’s a carpet. You stand up.',
    { if: ASLEEP_BY, then: ['godolphin: She woke up, and you were talking in your sleep. She couldn’t wake you. She’s frightened.'],
      else: ['godolphin: She’s having a dream about you, a long way off. You won’t turn around in it. She’s frightened.'] },
    'player: Then I must go!',
    'godolphin: In a minute. I want to ask you something first.',
    'godolphin: If she asked you to stop coming here, would you stop?',
    { choice: [
      { text: '“No.”', eejee: 'godolphin', words: ['Say no.', 'She wouldn’t understand.', 'Stay with us.', 'You belong here.'], do: { stats: { willpower: 8 }, m: { stress: 3 } }, then: [
        'You say it quickly, before you can hear yourself think. The one on the beach has cupped her hands around her mouth. You can’t make out the words at this distance.',
        'godolphin: I’m glad. I was a little bit afraid to ask.',
      ] },
      { text: '“She’d never ask me that.”', do: { stats: { charisma: 6 } }, then: [
        { if: ASLEEP_BY, then: ['godolphin: No? You’d look very strange to me, if I was lying next to you and I couldn’t see what you see.'],
          else: ['godolphin: No? You’d sound very strange to me, if I was on the telephone with you and I couldn’t see what you see.'] },
        'player: She knows who I am!',
        'godolphin: Yes. I think that she loves you a great deal.',
      ] },
      { text: '“...Maybe. If she cried.”', do: { stats: { intelligence: 6 }, m: { stress: -4 } }, then: [
        'You’re sorry the second that it’s out. Her face doesn’t change at all, and the water gets very cold under you.',
        'godolphin: That’s honest.',
        'She helps you up. She holds your hand for longer than she has to.',
      ] },
    ] },
    { if: ASLEEP_BY, then: ['godolphin: I’d leave us out of it, when you talk to her tomorrow. It only frightens her. Tell her that it was a dream about food.'],
      else: ['godolphin: I’d leave us out of it, the next time that you talk to her. It only frightens her. If she asks you what you dream about, tell her that it’s food.'] },
    'It’s good advice. That’s what you tell her.',
  ]),

  scene(98, 'khan.dream.godolphin.100', 'STAY', [
    'You don’t walk to her anymore. You close your eyes in your bed and you open them in the water, and she’s already holding you.',
    'It’s a very long night. You float, and she tells you the names of the cats, and which one was whose mother. You can hear your own heart, and it’s slow, and you’re so happy that you’ve got no words for it.',
    'Then you see that the sky’s getting light.',
    'player: It’s nearly five. I have to go and pray to you.',
    'godolphin: I know what time it is.',
    'She hasn’t let go.',
    'godolphin: Stay a little longer. I’m right here. You don’t have to go away from me to pray to me.',
    { choice: [
      { text: 'Stay.', eejee: 'godolphin', words: ['Stay.', 'Five more minutes.', 'It’s cold out there.', 'Stay with her.'], do: { stats: { willpower: 6, charisma: 6 }, m: { stress: -20, energy: 10, gGodolphin: 2 } }, then: [
        'You sleep through the five o’clock prayer for the first time since you were six. You sleep through breakfast and the first bell.',
        'You wake up at noon, and your face is wet, and you’ve never been so rested in your life. It takes you a while to remember what room you’re in.',
      ] },
      { text: 'Go and pray.', do: { stats: { willpower: 12 } }, then: [
        'She opens her hands. It’s the hardest thing you’ve ever climbed out of.',
        'godolphin: Go on, then. Wear your coat.',
        'You kneel in front of the shelf with your teeth chattering, and you can feel her right behind you the entire time.',
      ] },
      { text: '“For how long?”', do: { stats: { intelligence: 8 } }, then: [
        'godolphin: Oh, not for good. Not yet.',
        'She kisses your forehead. Her lips are cold.',
        'godolphin: There’s a time for it. I’ll come and get you, and you won’t have to do anything at all.',
      ] },
    ] },
    { if: W.IN_LOVE, then: ['godolphin: And I’m so glad you’ve got someone. I couldn’t have taken you if you were all alone. I’d never have forgiven myself.'],
      else: ['godolphin: Find somebody, before then. Please. When I come for you at the end, I want there to be somebody who’s holding your hand. I can’t take you if you’re alone.'] },
  ]),
];

const s = (tier, beats, when = null) => ({ tier, beats, ...(when ? { when } : {}) });
export const SMALL = [
  // ── strangers, and the first months ──
  s([0, 0], ['godolphin: You’ve got a stone in your left shoe. You put it there yourself.', 'player: It is for my sins!', 'godolphin: Which ones?', 'You can only think of two. She holds out her hand, and you take off your shoe, and you give her the stone.']),
  s([0, 1], ['godolphin: You’re wondering if we like you.', 'You were just about to ask her about the tides.', 'godolphin: Yes. We do.', 'You don’t remember anything else about that night.']),
  s([0, 1], ['godolphin: It’s the back one, on the left side. Your tooth.', 'player: It does not hurt! Pain is a gift!', 'godolphin: Go to the dentist, Khan.', 'player: Yes, Second Goddess.', 'You go to the dentist. You tell him who sent you, and he says that he’ll need your insurance card all the same.']),
  s([0, 1], ['You recite the Second Goddess’s book to the Second Goddess. You do six chapters without a mistake.', 'godolphin: You always stop in the same place, dear.', 'player: Where?!', 'godolphin: After the crows. There’s a bit more of that one.', 'You’ve shouted that verse at people for years. You tell her that it’s a very good place to stop.']),
  s([0, 1], ['A cat’s asleep on your stomach, so you can’t get up. Those are the rules.', 'godolphin: You had something important to do tonight.', 'player: It will have to wait!', 'godolphin: Yes. It will, won’t it.']),
  s([0, 1], ['You sit next to her and look at the water, and she doesn’t say a thing for a very long time. You last about four minutes.', 'player: Is this a test?', 'godolphin: No.', 'player: Did I pass?', 'She pats the sand, and you sit back down.']),
  s([0, 2], ['She tells you to wait there, and she walks off along the beach until you can’t see the light.', 'You wait. It gets cold. You get up twice, and you sit back down twice, and you count all of your fingers.', 'When she comes back she’s got a shell for you.', 'godolphin: You stayed.', 'player: You told me to!', 'godolphin: Yes, but people don’t.']),
  s([0, 2], ['She’s made you salty milk tea. She made it with the sea.', 'You drink it all. There’s sand at the bottom, and something that moves.', 'godolphin: You don’t have to finish it.', 'player: It is an honor!', 'You throw up behind a rock, and she holds your hair, and she’s laughing so hard that she can’t say sorry.']),
  s([1, 2], ['godolphin: You’re worried about the rent on the goat shed. Then your knee, then the history exam. And then that you smell.', 'player: Do I smell?', 'godolphin: Of incense. It’s nice.', 'player: Then why did the girl next to me open the window?', 'She thinks about that for a while. She says that it could’ve been a very hot day.']),
  s([1, 2], ['You’ve brought the label maker, and you’re doing the cats. There’s one called CAT, one called OTHER CAT, and one called BASTARD.', 'godolphin: She isn’t a bastard. She’s only shy.', 'BASTARD bites you on the thumb. You’re both very fond of her.']),
  s([1, 2], ['She washes your hair in the sea. Her hands are cool, and she gets all of the soap out from behind your ears.', 'You try to remember who used to do that for you, before. It won’t come. You stop trying, because it’s so nice.']),
  s([1, 3], ['She’s humming, and you know the song. You go cold all over, and then warm.', 'player: That’s Emee’s! She sings that to the kids when they won’t drink! How do you know it?', 'godolphin: You sing it in the shower.', 'player: You can hear me in the shower?!', 'godolphin: Khan, they can hear you in Yokohama.']),
  s([1, 3], ['You’re collecting shells for Emee. You’ve got a sackful, and you’re dragging it along behind you.', 'godolphin: You can’t take them back with you. You know that.', 'player: I know.', 'You keep on picking them up. In the morning you draw her one instead, on the back of an envelope. It looks like an ear.']),
  s([1, 3], ['godolphin: Why do you shout?', 'player: So that you’ll hear me!', 'godolphin: I hear you when you’re thinking.', 'You consider that. Then you shout again, because it’s also fun.', 'She covers the cat’s ears.']),
  s([1, 3], ['player: Why do you keep your eyes shut?', 'godolphin: People are different when you look at them. They tidy themselves up.', 'player: I do not!', 'godolphin: You’re sucking your stomach in right now.', 'You are. You let it go.']),
  s([2, 3], ['You float on your back, and she’s only got one finger under you. Then she hasn’t got any.', 'You float for almost a minute before you notice. Then you scream, and you swallow half of the ocean.', 'godolphin: You were doing it! You were doing it by yourself!', 'It’s the loudest that you’ve ever heard her.']),
  s([2, 3], ['The gray cat had kittens. They’re in your hood. You’re not allowed to stand up until they’ve gone to sleep, so she feeds you mandarins, one piece at a time.', 'godolphin: Say ah.', 'player: I am a holy warrior!', 'godolphin: Yes. Say ah.']),
  s([2, 3], ['She’s got a letter in her lap. It’s the one that you wrote to Lady Pastel, and never sent.', 'godolphin: It’s a nice letter. You spelled “proud” wrong.', 'player: Should I send it?', 'godolphin: What do you want her to do with it?', 'You think about that until you wake up. The letter’s still in the drawer.']),
  s([2, 4], ['godolphin: If I told you that I didn’t love you, what would you do?', 'player: I’d pray harder!', 'godolphin: And if I still didn’t?', 'player: Harder than that!', 'She pulls your hood up for you and she tucks in your hair. She does it very slowly.', 'godolphin: It was only a question.']),
  s([2, 4], ['You’re walking along the edge of the water, and she asks you to describe Tokyo. She doesn’t want the buildings. She wants to know what people have in their shopping bags.', 'You tell her about leeks. She’s fascinated by the leeks.', 'godolphin: Do any of them look up? When they walk past a church?', 'player: No. But I do! I look up twice!']),
  s([3, 4], ['Her eyes are open tonight. They’re the bluest thing in the world, and they’re looking at you.', 'godolphin: You’ve got a crumb on your chin, Khan.', 'She could tell you that the sun had gone out, and you’d think that it was good news.']),
  s([3, 4], ['You fall asleep on her shoulder, and you have a dream in there. It’s about a tin roof, and rain on it, and a stove. There’s bread.', 'godolphin: What did you dream?', 'player: I dreamed that I was home.', 'godolphin: Which one?', 'You can’t tell her. You didn’t recognize the kitchen.']),
  s([3, 4], ['godolphin: You’re thinking about growing old. That’s a new one.', 'player: I was thinking that I’d like a chair like Emee’s. With the blanket nailed onto it.', 'She doesn’t say that you’ll have one. She takes your hand, and she looks at the lines in it, and closes it up again.']),
  s([3, 4], ['She’s letting you brush her hair. It takes hours, because there’s so much of it, and there are fish in it.', 'You sing to her. You don’t shout it, you really sing, down low, like Emee does. When you’ve finished she’s asleep.', 'You’ve put a goddess to sleep. You sit there and keep the crabs off her.']),
  s([4, 4], ['You think of something funny, and she laughs before you’ve said it.', 'You think of something filthy. She goes pink all the way to her ears.', 'godolphin: Khan!']),
  s([4, 4], ['The water’s so calm that it’s got all of the stars in it. You’re lying in the middle of them, and she’s got your head in her lap.', 'godolphin: What are you worried about?', 'You look for something. You look for quite a while.', 'player: Nothing.', 'godolphin: No. I couldn’t find anything, either.']),
  s([4, 4], ['godolphin: You were lonely, before us. I don’t think you knew it. You thought that it was the wind.', 'player: And now?', 'godolphin: You tell me.', 'You listen for it. There’s only the sea.']),

  // ── about the day ──
  s([0, 4], [H('godolphin: Tell me what {her}’s face did.'), 'player: Her chin went. She bit the inside of her cheek so it would stop.', 'godolphin: And you wanted to give her your handkerchief.', 'player: I had it in my hand!', 'godolphin: I know. I saw. That was love, too, not giving it to her.'], W.pushedToday),
  s([0, 4], [H('godolphin: You’re wondering if {her} got home all right.'), 'player: She was running. She did not look before she crossed the road.', 'godolphin: She’s home. She’s got the pillow over her head.', 'You breathe out. You didn’t know that you’d been holding it since four o’clock.'], W.pushedToday),
  s([1, 4], ['She takes your hands and she puts them in the water, and she washes them. She does each finger.', 'player: There’s nothing on them.', 'godolphin: I know. Hold still.', 'She keeps going for a long time. You watch the water, and you can’t help it, you’re checking to see if it changes color.'], W.cruelToday),
  s([0, 4], [H('godolphin: You were kind to {her} today. You’re afraid that we’ll mind.'), 'player: Do you?', 'godolphin: Byerley minds. I don’t.', H('She makes room for you on the rock. You tell her how {her} looked at you, as if you were about to explode, and you both laugh a little.')], { all: [W.letHerRest, W.NEAR_HER, { flag: 'named_byerley' }] }),
  s([0, 4], [H('godolphin: You were kind to {her} today. You’re afraid that we’ll mind.'), 'player: Do you?', 'godolphin: One of us does. It isn’t me.', 'She gives you the good cat, the one that doesn’t scratch.'], W.letHerRest),
  s([0, 4], ['godolphin: You won, and you looked for her in the stands.', 'player: She is in Mongolia! She does not even own a television!', 'godolphin: You looked, though.', 'You did. You looked for a brown del in the front row.'], W.wonToday),
  s([0, 4], ['godolphin: You said that you didn’t mind losing. You said it to four people.', 'player: The goddesses don’t need me to win!', 'godolphin: No. But you wanted to, today.', 'You kick at the water. She lets you be a bad loser for as long as you like.'], W.lostToday),
  s([0, 4], ['The water’s cold tonight, and it’s only cold around you. The cats have gone to sit on the far side.', 'godolphin: It’s been a long time since you really prayed. You’ve been saying the words, but you were thinking about something else.', 'player: I’ve been tired.', 'godolphin: I know you have. Come back to us, Khan. I can’t hold you if you don’t hold on.'], W.HERESY(45)),
  s([0, 4], [H('godolphin: {her}’s sleeping a lot. That’s good. It’s where she isn’t angry.'), 'player: Will she get up again?', 'godolphin: Do you want her to?', 'player: Yes!', 'godolphin: Is that because you love her, or because you’re not done?', 'You don’t know. You tell her that you don’t know, and she says that it’s a good answer.'], { flag: 'oathOut' }),
  s([1, 4], ['godolphin: She has cold feet. She puts them on you.', 'player: Every night! Like two dead fish! She does it on purpose!', 'godolphin: Would you like me to do something about it?', 'player: NO!', 'The entire beach goes still. Godolphin’s got her hand over her mouth, and her shoulders are shaking.'], { all: [W.WITH('luft'), W.BY_LUFT] }),
  s([1, 4], ['godolphin: She keeps the paper that the bread came in. It’s under the mattress, all of it, folded up.', 'player: I know. I found it.', 'godolphin: You didn’t say anything to her.', 'player: I put mine in there with it.', 'She doesn’t speak for a bit. Then she asks you if she can tell the cats.'], W.WITH('zange')),
  s([1, 4], ['godolphin: You counted how many times she looked at you today.', 'player: I did not!', 'godolphin: Six.', 'player: SEVEN! She looked in the spoon!', 'She lets that one hang there until you hear yourself.'], W.FALLING),
  s([0, 4], ['godolphin: You told her that you were eating well.', 'player: I am! I ate on Tuesday!', 'godolphin: She was quiet after that. Did you notice?', 'You noticed. You’ve been hearing that quiet since you hung up.', 'godolphin: Call her again soon. It costs less than you’d think.'], W.calledHome),
  s([0, 4], ['godolphin: You went and sat with Lüft tonight.', 'player: I only went to steal her crackers!', 'godolphin: You were there for two hours, and there were four crackers.', 'You pull your collar up over your nose.'], { all: [W.sawTonight('luft'), { not: W.WITH('luft') }] }),
  s([0, 4], ['godolphin: Flora made you laugh tonight.', 'player: She put a flowerpot on her head! She is a grown woman!', 'godolphin: You had a nice time.', 'player: ...Yes.', 'godolphin: That’s all right. You don’t have to look so guilty about it.'], { all: [W.sawTonight('flora'), { not: W.OATH('flora') }] }),
  s([0, 4], ['godolphin: You stood up in front of all those empty chairs, and your knees were knocking. You talked about me.', 'player: Did I do it well?', 'godolphin: You said that I was as wide as the sky. I’m not very wide, Khan.', 'player: It was a metaphor!', 'godolphin: Oh, good.'], W.preachedToday),
  s([0, 4], ['The sea’s frozen, all the way out to where you can’t see. She’s walking on it in bare feet.', 'player: The lake at home does this! It sings at night, when it cracks!', 'You both lie down with an ear on the ice. For a long time there’s nothing. Then it groans, a long way under you, and she grabs your arm.', 'godolphin: Oh! I didn’t know it did that!'], W.WINTER),
  s([0, 4], ['It’s so hot that you’ve kicked off your blanket. You can tell, because the cats are all lying in the shallows on their backs, and they hate the shallows.', 'She pours a hat full of water over your head.', 'player: AGAIN!', 'She does it until you’ve cooled down. She must’ve been doing it for hours.'], W.SUMMER),
  s([0, 4], ['godolphin: It’s worse than you told the nurse.', 'player: It’s nothing!', 'godolphin: You said a two. It’s a six.', 'She lays a wet cloth over it. It aches, and then the ache floats off somewhere.', 'godolphin: Tell her that it’s a six tomorrow. For me.'], { injured: true }),
  s([0, 4], ['You don’t even get to sit down. She’s got her arms around you already.', 'godolphin: Don’t talk. You’ve been talking all day so nobody would see it.', 'You stand there with your face in her hair. Something in the back of your neck lets go, and you didn’t know that it was holding on.'], { meter: 'stress', gte: 55 }),
  s([1, 4], ['godolphin: They’ve stopped saying good morning to you.', 'player: It’s a sign that it’s working!', 'godolphin: Yes. You still say it to them, though. You said it to nineteen people today.', 'You didn’t know that anyone was counting.'], { all: [{ flag: 'trouble', gte: 40 }, W.TRACEN] }),
  s([0, 4], ['The cats won’t come out tonight. You can see their eyes in the grass.', 'godolphin: There’s a girl by the river. She hums, because it’s too quiet in her room.', 'player: The one that Eejee showed me.', 'godolphin: Yes. Somebody ought to knock on her door before the summer’s over. I wish it was you.'], { all: [{ flag: 'zSeen' }, { notFlag: 'zWithKhan' }, { calYear: { eq: 2003 } }, { turn: { lte: 15 } }] }),
  s([0, 4], ['godolphin: You know who it was.', 'You were going to talk about something else. You had it all ready.', 'player: I don’t know what you mean.', 'godolphin: On the far turn. The girl in white. You knew it before Lüft had even landed.', 'She isn’t angry. She waits for you, and you don’t say it, and it gets light.'], { all: [{ flag: 'luftHurt' }, { flag: 'zSeen' }, { notFlag: 'zWithKhan' }] }),
  s([0, 4], [H('godolphin: She was thinking about you when she crossed the line. {her}.'), 'player: What was she thinking?', 'godolphin: You wouldn’t want to repeat it.', 'player: Tell me! Tell me!', 'She whispers it in your ear. It’s the filthiest thing that anyone’s ever said about you. You’re so happy that you roll in the sand.'], W.sheWon),
  s([1, 4], [H('godolphin: {her}’s hair is coming out. She hides it in the bin, under the paper.'), 'player: ..I didn’t know that.', 'godolphin: No. I thought that you’d want to.', 'You look at your hands, and you ask her if you should stop for a while. She says that it’s up to you, and she says it so nicely.'], W.straining(70)),
  s([1, 4], ['godolphin: You’ve got a letter in your pocket. You’ve read it nine times.', 'player: It’s from Red Desire! She has bought a new candlestick!', 'godolphin: You do like her.', 'player: She’s an idiot! She thinks that a saint should have eight hours of sleep!', 'You read it to her out loud, with the voice. She asks to hear the part about the candlestick again.']),
  s([0, 4], ['godolphin: You were happy when Eejee smiled at you today.', 'player: They were so bright! I walked into a door!', 'godolphin: I know. I’ve got the bruise here.', 'She touches your forehead. She’s right, there is one.'], W.obeyedToday),
  s([0, 4], ['godolphin: You pretended not to see it today. When they were pointing.', 'player: I was busy.', 'godolphin: You were ashamed. It’s different.', 'She moves over for you anyway. It’s a smaller space than it was yesterday, or it feels like it.'], W.ignoredToday),
  s([0, 4], ['godolphin: You packed in ten minutes. You left the towel behind.', 'player: It was their towel.', 'godolphin: You cried on the bus. A man gave you his newspaper to hide behind.', 'You’d forgotten about the man. You never thanked him. She says that she’ll see to it.'], { flag: 'expelled' }),
  s([0, 4], ['You can smell the stove here, and the goats. The sea comes right up to the door of the ger tonight, and it stops there, like a dog that knows it isn’t allowed in.', 'godolphin: Can I come in?', 'You bring her inside. She sits down next to Emee, who’s asleep, and she looks at her for a long time.', 'godolphin: She’s much smaller than I thought.'], W.STEPPE),
  s([1, 4], ['godolphin: It’s been a while since you called home.', 'player: It is expensive!', 'godolphin: You bought a strap for the drum, and a hat.', 'You did buy a hat. It was a very good hat.', 'godolphin: She doesn’t ask you why you didn’t call. She tells the goats that the lines must be down.'], { all: [W.noCallFor(8), { not: W.STEPPE }] }),
];

export const IGNORED = [
  'She’s asleep, and there are nine cats on top of her. You lie down at the edge, and one of them lets you have a corner.',
  'The tide’s gone out so far that the blue light is only a line. You walk toward it until you can feel the bed under you.',
  'She’s got her hand up for you to be quiet. She’s listening to somebody, but it isn’t you.',
  { text: ['godolphin: In a moment, Khan.', 'You sit down and wait for the moment.'] },
  'She’s crying. She smiles at you and shakes her head, and you know that you aren’t supposed to ask.',
  'There’s fog on the water. You can hear her humming in it. You hum back, and for a while you’re taking turns.',
  'She’s in the middle of moving all of the kittens from one side of the beach to the other. She’s carrying them one at a time. You’d help, but you haven’t been asked, and it looks as if it matters which one goes first.',
  'She doesn’t look up. She pats the sand next to her, though, and that’s as far as it gets tonight.',
  'A fat white cat sits down on your foot, and it won’t let you go any closer. You think that it’s acting on orders.',
  'The sea’s very loud tonight. You can see her mouth moving, but you can’t hear a word.',
  'She’s writing on the sand with her finger. By the time that you get there, the water’s taken it.',
  'You find her sandals, and a warm cup. You wait next to them until it’s morning.',
  [W.three('She’s braiding the First Goddess’s hair, and they’re both giggling about something. You back away before they see you. It’s the nicest thing you’ve seen all month.',
    'She’s sitting with the Third Goddess, and neither of them is saying anything. They miss her, too. You back away before they see you.')],
  { when: W.HERESY(60), text: 'You call her name, and she tilts her head, like you do when there’s a fly in the room.' },
  { when: W.pushedToday, text: 'She’s holding somebody. You can’t see who it is, only a pair of running shoes. You know the shoes.' },
  { when: W.WINTER, text: 'The sea’s got a skin of ice on it, and she’s sitting on the other side. She breathes on it and draws you a cat.' },
];

export const TURNED = [
  'The tide’s out. You walk for hours over wet sand, and there’s no blue anywhere.',
  'She’s there, but her eyes are shut in a different way.',
  'The cats see you coming. They get up, all of them, and they leave.',
  { text: ['godolphin: You’re wondering what you did.', 'She doesn’t tell you what it was.'] },
  'You put your feet in the water. It’s only water.',
  'You sit down next to her. She moves over, politely, like you would for a stranger on a train.',
  { text: ['player: I’m worried about something! Don’t you want to guess?', 'The sea comes in, and it goes out again.'] },
  'She has your hair ribbon on her wrist, so she hasn’t thrown it away. You look at that until you wake up.',
];
