// Darley Arabian, the First Goddess: red, cheerful, boyish, wise under it. She teaches bravery, and she
// carries people on her back. Her story dreams (dream:darley) and everything small (DREAM.*.darley).
//
// What she asks for, in order: hold on · jump · go and touch it · be laughed at · tell her the truth ·
// your wins · my name · be hated · don't say sorry · your knee · the fire · even Emee · yes, before I ask.
import * as W from './when.js';
import { before } from '../mech.js';

const { H } = W;
const scene = (at, id, title, beats, extra = {}) => ({
  id, pool: 'dream:darley', once: true, priority: 100 - at, title, card: false,
  when: { all: [{ meter: 'gDarley', gte: at }, ...(extra.when ? [extra.when] : [])] }, beats,
});

export const EVENTS = [
  scene(-10, 'khan.dream.darley.0', 'THE RED LIGHT', [
    'You walk toward the red light until you can feel it on your face. It’s warm, and it smells of hot grass.',
    'There’s a girl inside it. All you can make out is her hair, which is long and red and all over the place.',
    'darley: Come here! Let’s have a look at you!',
    'You get down on your knees so fast that you bite your tongue.',
    'player: First Goddess! I am your servant! I have prayed to you since I was six years old!',
    'darley: Yeah, I heard you! All of us heard you! You’re so loud, little lamb!',
    'She sounds really happy about it.',
    'darley: Up, come on, your knees are getting wet. Get on my back.',
    { choice: [
      { text: 'Climb on.', do: { stats: { speed: 3 } }, then: ['Her shoulders are hot through your shirt. She hitches you up like a sack of feed, and you put your arms around the neck of a goddess.'] },
      { text: '“A servant does not ride on her goddess!”', do: { stats: { willpower: 3 } }, then: ['darley: Says who?', 'You don’t know who. While you’re trying to think of the verse, she picks you up.'] },
      { text: '“I am heavier than I look!”', do: { stats: { charisma: 3 } }, then: ['darley: You’re tiny, and you skipped your dinner! I’ve carried sheep that were worse than you!'] },
    ] },
    'Then she runs. You’ve chased fast girls since you were small, and none of them ran like this. The grass turns into one long line and your eyes stream, and you’re screaming, and you don’t want it to stop.',
    'darley: Hold on tight! That’s all you have to do!',
    'You hold on tight.',
    'When you wake up, your arms are still up around somebody’s neck.',
  ]),

  scene(5, 'khan.dream.darley.5', 'THE ROCK', [
    'Tonight the red light is on top of a rock, and it takes you ages to climb up to it. You can’t see the ground from there.',
    'darley: You made it! Right. Now jump.',
    'player: Jump where?',
    'darley: Off!',
    'You look over the edge again. It’s all black, and there’s a wind coming up out of it.',
    'player: Will you catch me?',
    'darley: Yeah!',
    'player: And if you miss?!',
    'darley: Then you’ll have jumped off a rock! That’s still pretty good!',
    { choice: [
      { text: 'Jump.', do: { stats: { willpower: 5 } }, then: [
        'You want to yell her name, but she’s never told you what it is, so you yell “First!” and you jump.',
        'You fall for so long that you get used to it. Then two hot arms close around you, and she’s laughing so hard that she nearly drops you.',
      ] },
      { text: '“Count to three with me!”', do: { stats: { willpower: 4 } }, then: [
        'darley: One!',
        'She pushes you.',
        'You call her something filthy in Mongolian on the way down. She catches you by the back of the shirt, and she wants to know what it means.',
      ] },
      { text: 'Climb back down.', do: { stats: { intelligence: 4 } }, then: [
        'You climb down, and it takes even longer than going up. She walks next to you on the air and chats about the weather.',
        'player: Are you angry with me?',
        'darley: What for? The rock’s here tomorrow, too.',
      ] },
    ] },
    'darley: You’ll be scared of plenty of things up there, little lamb. Do one tomorrow. Just a small one, for me.',
    'player: Which one?!',
    'darley: You’ll know it! It’ll make your stomach hurt!',
  ]),

  scene(12, 'khan.dream.darley.12', 'WHAT ARE YOU SCARED OF', [
    'She’s sitting on a gate and swinging her feet. She has sandals on, the kind with straps up the leg, and her toes are filthy.',
    'darley: What are you scared of?',
    'player: Nothing! I am the servant of the three goddesses!',
    'darley: Ha! Okay. And what are you scared of?',
    'She pats the gate next to her. You sit down. It’s hard to lie to her when she’s looking at you like that, with her chin on her fist.',
    { choice: [
      { text: '“Trucks. At night.”', do: { stats: { willpower: 4 }, m: { stress: -3 } }, then: [
        'You’ve never told anyone that. You wait for her to ask you why, but she only nods for a bit.',
        'player: It is the sound. When they change gear on the hill.',
        'darley: There’s one that brings the bread to your canteen, isn’t there? Before it’s light.',
        'player: Yes.',
        'darley: Go and put your hand on it. When it’s parked. Then come back and tell me what it did.',
        'You do it that same morning, in your slippers. The hood is warm and it ticks a little. The driver gives you a melon roll and asks if you’re lost.',
      ] },
      { text: '“That I’m stupid.”', do: { stats: { intelligence: 5 } }, then: [
        'player: I could not do long division until I was eleven. I had to use pebbles. They all think that I’m loud because I’m holy, and it’s also because I am slow.',
        'darley: I can’t do it at all!',
        'player: What?!',
        'darley: I’ve got no idea! What’s it for?',
        'You explain it to her on your fingers. She gets it wrong three times, and she thinks it’s hilarious.',
        'darley: Put your hand up in class tomorrow. When you don’t know the answer. Get it really wrong!',
      ] },
      { text: '“That Emee will die, and I’ll be here.”', do: { m: { stress: -4 } }, then: [
        'You didn’t mean to say that one. She stops swinging her feet.',
        'darley: Yeah. That’s a proper one.',
        'She puts an arm around you, and it’s like leaning on a stove. She doesn’t tell you that it won’t happen.',
        'darley: Be brave and tell her you love her, then. Out loud. I bet you never have.',
        'She’s right. You’ve told her that you pray for her, and that you’ve eaten.',
      ] },
      { text: '“Geese.”', do: { stats: { charisma: 4 } }, then: [
        'darley: GEESE?!',
        'player: They have teeth on their tongues! Have you ever looked inside of one?!',
        'She laughs until she falls off the gate. It’s true about the geese, though, and you did leave something out. She winks at you from the ground, so she probably knows.',
      ] },
    ] },
  ]),

  scene(20, 'khan.dream.darley.20', 'THE GREAT HALL', [
    'You’re on the stage of the great hall at Tracen, and it’s full to the back row. You’re in your pajamas, the ones with the ducks on.',
    'You know this dream. You’ve had it since you were fourteen. But the First Goddess is sitting in the front row tonight, with her feet up on the seat next to her.',
    'darley: Go on, then! What’ve you got?!',
    'player: I am in my PAJAMAS!',
    'darley: I can see that!',
    'Somebody at the back starts to laugh, and it goes along the rows until the hall is roaring.',
    { choice: [
      { text: 'Sing the dawn prayer.', do: { stats: { charisma: 5 } }, then: [
        'You sing it, and your voice cracks on the high part. They laugh harder. You sing the second verse even louder, and the First Goddess stands on her chair and joins in, and she’s completely flat.',
        'By the last line you’ve stopped looking at the crowd. It’s just the two of you, bellowing.',
      ] },
      { text: 'Tell them a filthy joke.', do: { stats: { charisma: 5 } }, then: [
        'It’s the one about the shepherd and the wrestler’s wife. You learned it from the man who sells diesel in Mörön, and you act out both of the parts.',
        'The hall goes silent. Then the First Goddess screams with laughter, all by herself, and slaps the chair in front of her until it breaks.',
      ] },
      { text: 'Bow, and walk off.', do: { stats: { willpower: 5 } }, then: [
        'You bow as low as you can, in your ducks, and you walk to the wings. You don’t run. Your ears are burning.',
        'darley: Did you see her?! She walked! I’d have legged it!',
      ] },
    ] },
    'She meets you behind the curtain and throws her jacket over you. It comes down to your knees.',
    'darley: That’s the worst thing they’ve got, you know. Laughing. And you’re still here!',
    'player: I hated it.',
    'darley: I know! Could you do it awake, though? If it was for me? Could you let them laugh at you?',
    'player: Yes! Of course!',
    'You say it before you’ve thought about it. She looks so pleased that you don’t want to take it back.',
  ]),

  scene(28, 'khan.dream.darley.28', 'THE BIGGEST THING', [
    'darley: Who’s the biggest person you know?',
    'You think of König, and that’s a mistake. The ground shakes, and she comes over the hill in her steel boots. She’s as tall as the dormitory. Birds are flying around her knees.',
    'darley: Wow! Is she always like that?',
    'player: Nearly!',
    'König hasn’t noticed you. You’re about as tall as her bootlaces.',
    'darley: Go and tell her something true!',
    { choice: [
      { text: '“Your sister cries at night, and you don’t come!”', do: { stats: { charisma: 5 } }, then: [
        'The boot stops in the air. Then the face comes down out of the clouds, very slowly, until there’s an eye in front of you the size of a door.',
        'You say it again. Your voice is shaking and you say it anyway.',
      ] },
      { text: '“I’m not afraid of you.”', do: { stats: { willpower: 5 } }, then: [
        'darley: I said something TRUE!',
        'player: I am afraid of you! You’re horrible! I hate how you look at my shoes!',
        'It echoes for a long time. The giant looks down, and then she looks at your shoes.',
      ] },
      { text: 'Kick her in the boot.', do: { stats: { strength: 5 } }, then: [
        'It’s solid steel. You hear your toe crack, and you hop in a circle and swear by all three of them, with one of them standing right there.',
        'darley: That’s true as well, I suppose!',
      ] },
    ] },
    'Then König is only König. She’s normal size, and she’s blinking at you, and she looks tired.',
    'darley: They all shrink. You just have to go right up to them.',
    'She musses up your hair. You’ve got red sparks in it.',
    'darley: From now on you tell me everything, too. Even if you think I won’t like it. Deal?',
    'player: Deal!',
  ]),

  scene(36, 'khan.dream.darley.36', 'LAST TO FIRST', [
    'She wants to race you. There’s a white post a long way off, and a line in the dirt that she’s scratched with her heel.',
    'player: I will lose!',
    'darley: Oh, massively!',
    'She goes, and you let her. You’ve always liked it best back there, where you can see all of it, with the dirt flying and the long straight in front of you. You sit still until your legs start to beg. Then you go.',
    'For a moment you’ve got her. You can hear her breathing. You’re close enough to grab a handful of that hair.',
    'Then she looks over her shoulder, and she grins, and she’s gone. She beats you by about a mile.',
    'player: You.. could have.. let me win!',
    'darley: You’d have hated that!',
    'You would have. You lie on your back and laugh until you get the hiccups.',
    'darley: That bit on the outside, when you went past everybody. What does that feel like, for you?',
    'player: It feels like you are pushing me.',
    'She goes a bit quiet at that. She lies down next to you, and the grass starts to smoke.',
    'darley: Can I have the next one? When you win. You cross the line, and you say it’s mine. Not yours. Would that be all right?',
    { choice: [
      { text: '“They have all been yours!”', do: { m: { gDarley: 1 } }, then: ['darley: Yeah, but you never said!', 'player: The next one is yours! And the one after it! All of them!', 'darley: All of them?! You’re the best, little lamb.'] },
      { text: '“Can I keep the money?”', do: { stats: { intelligence: 4 } }, then: ['darley: Ha! Yeah, you keep the money! What would I buy?'] },
      { text: '“I like it when it’s mine, a little.”', do: { stats: { willpower: 4 } }, then: ['darley: Course you do. That’s why I’m asking, and not just taking it.', 'You think it over. Then you nod, and she holds out her hand, and you shake on it.'] },
    ] },
  ]),

  // 40: her name. (Sets named_darley.)
  scene(40, 'khan.name.darley', 'HER NAME', [
    'She’s waiting for you tonight, and she’s walking up and down. You’ve never seen her nervous.',
    'darley: Okay. So. What do you call me? When you’re talking about me.',
    'player: The First Goddess!',
    'darley: That’s a number, though! How’d you like it if I called you Fourth?',
    'player: I would be very honored!',
    'darley: You would, wouldn’t you. Haha.',
    'She crouches down in front of you. For the first time she turns the light down enough that you can look straight at her. Her eyes are bright green. There’s a white streak right down the middle of her hair.',
    'The one on your shelf has a plain wooden face. You carved it yourself, when you were six, and you had no idea. You feel terrible.',
    'darley: It’s Darley. Darley Arabian. That’s me.',
    { do: { flags: { named_darley: true } }, silent: true },
    { choice: [
      { text: 'Say it.', do: { stats: { charisma: 4 } }, then: ['player: Darley.', 'It’s such an ordinary thing to be allowed to say. Her ears go up when she hears it.', 'darley: Again?', 'You say it again.'] },
      { text: 'Shout it.', do: { stats: { charisma: 5 } }, then: ['player: DARLEY ARABIAN!', 'It rolls off over the grass and comes back, and it comes back again. She’s stopped bouncing around. She’s listening to it with her mouth a little open.', 'darley: Do that again.'] },
      { text: 'Cry.', do: { m: { stress: -10 } }, then: ['You’ve waited since you were six to be told something like that. You cry all over her sandals. She pats your head and says her own name to you a few times, slowly, like you’re learning a word.'] },
    ] },
    'darley: Would you say it where people can hear you? It’s been so long since anyone did. You can’t imagine.',
    'player: I shall tell all of them!',
    'You do. You tell your class, and the cook, and a policeman. The policeman says that’s nice.',
    'It isn’t in any book. One of the girls laughs and asks you what the other two are called, then.',
  ]),

  scene(48, 'khan.dream.darley.48', 'THE BACKS', [
    'She takes you up a hill, and at the top there’s a crowd. You know everybody in it. They’re your cousins and your classmates, the cook, the girl who does your laundry. They’ve all got their backs to you.',
    'player: Flora! Flora, it’s me!',
    'Flora doesn’t turn around.',
    'darley: She can hear you. They all can. They just don’t like you anymore.',
    'player: Why are you showing me this?',
    'darley: Because I want to know if you could stand it.',
    'There’s a small one at the edge, in a brown del. You can’t look at that one.',
    'player: Not Emee. I couldn’t stand it from Emee.',
    'darley: Okay! Not her, then. I’d never ask you that.',
    'The small one goes away. The rest of them stay there.',
    'darley: You want to make a girl great, and you do it by being hated. That’s a brave thing to do. It’s about the bravest I ever heard of. But hate spreads, little lamb. It’s never only the one girl.',
    { choice: [
      { text: '“I can stand it.”', do: { stats: { willpower: 6 } }, then: ['You say it to all of the backs. One of them flinches, near the front.', 'darley: Yeah. I thought so. I just had to hear you say it.'] },
      { text: '“Will they ever turn around again?”', do: { stats: { intelligence: 5 } }, then: ['darley: Some of them. Maybe. I don’t want to lie to you.', 'You look at Flora’s back for a long time. She’s got dirt on her sleeve, the same as always.'] },
      { text: '“They already do it.”', do: { stats: { willpower: 4, charisma: 2 } }, then: ['darley: Do they?', 'player: They change tables! They think that I don’t see them do it. I see it.', 'She takes hold of your hand. Hers is so hot that it stings a bit, but you don’t let go.'] },
    ] },
    'darley: I won’t turn around. You know that, don’t you? The day all of them do, look for me. I’ll be the one facing you.',
    'You believe her. She means it with all her heart, you can hear that she does.',
  ]),

  scene(56, 'khan.dream.darley.56', 'SORRY', [
    'darley: You said sorry in your sleep last night.',
    'player: I did not!',
    'darley: You did! Three times! Who was it for?',
    H('You know who it was for. It was for {her}. You’ve been seeing her face at stupid moments, when you’re brushing your teeth, or when someone behind you laughs.'),
    'player: I don’t know. For nobody.',
    'darley: Little lamb.',
    H('player: It was for {her}.'),
    'She sits you down on the grass, and she sits down opposite with her knees touching yours.',
    'darley: Listen. When I was running, there’d be girls crying behind me. Every time. Good girls! And if I’d gone back and said sorry to them, what would they have had? They’d have had sorry. They wouldn’t have had anything to chase.',
    'It makes sense. You wish you’d thought of it yourself.',
    'darley: So don’t say it to her. Say it to me, if it’s got to come out. Okay? You tell me, and I’ll keep it.',
    { choice: [
      { text: '“I promise.”', eejee: 'darley', words: ['Promise her.', 'It’s kinder.', 'Don’t say sorry.'], do: { stats: { willpower: 6 } }, then: ['darley: Good girl!', 'You say sorry to her instead, for an hour or so, until there’s nothing left in you. She holds onto your hands and nods at each one.'] },
      { text: '“What if I’m wrong about it?”', do: { stats: { intelligence: 6 } }, then: ['darley: Then I’m wrong as well! We’ll both look so stupid!', 'She bumps her forehead against yours. You’d been awake for two nights over that question, and she’s made it sound like losing a hat.'] },
      { text: '“I already said it to her.”', do: { m: { stress: -4 } }, then: [
        { if: W.BY_POST, then: ['It’s a lie. You wrote it in a letter, and you got as far as the post office with it, and you carried it home again.'],
          else: [{ if: { all: [W.OATH('luft'), W.BY_LUFT] }, then: ['It’s a lie. You got as far as Lüft’s bed with a mandarin in your hand, and you stood there, and you ate it.'],
            else: [H('It’s a lie. You got as far as {her}’s door with a mandarin in your hand, and you stood there, and you ate it.')] }] },
        'darley: No you didn’t.', 'player: No.', 'darley: See? You’re braver than you think!'] },
    ] },
  ]),

  scene(66, 'khan.dream.darley.66', 'THE LEFT KNEE', [
    'You’re running next to her, at last, really next to her, when your left knee goes.',
    'It gives way with a click that you feel in your teeth. You roll over twice, and then you’re on your back with your leg folded under you. It’s a dream and it still hurts like hell.',
    'player: It’s nothing! Go on! I’ll catch up!',
    'Darley’s already on the ground. She takes your knee in both of her hands, and the heat goes right into the bone.',
    'darley: This one’s always been bad, hasn’t it.',
    'player: It’s only weak in the cold!',
    'darley: How much has it got left in it, do you think?',
    'player: As much as you want!',
    'She doesn’t laugh. She rubs her thumb over the kneecap, round and round, and she’s looking at it, not at you.',
    'darley: What if I did want it? If there was one day that really mattered, and I said run on it, and you didn’t get it back after?',
    { choice: [
      { text: '“Then you can have it.”', eejee: 'darley', words: ['It’s only a knee.', 'Give it to her.', 'Be brave.'], do: { stats: { willpower: 8 }, m: { stress: 2 } }, then: ['darley: You didn’t even stop to think!', 'player: What is there to think about? It is your knee.', 'She bends down and she kisses it. When you wake up there’s a red mark on it that takes two days to fade.'] },
      { text: '“I’d like to walk, when I’m old.”', do: { stats: { intelligence: 5 } }, then: ['You’re ashamed as soon as you’ve said it. Emee walks four kilometers a day behind the goats, and you always thought that you’d do that, too.', 'darley: That’s fair. That’s a fair thing to want.', 'She helps you up. She doesn’t say that she’ll never ask.'] },
      { text: '“Take the other one. It’s better.”', do: { stats: { charisma: 5 } }, then: ['darley: Haha! You can’t haggle with me over your own legs!', 'player: I haggle over everything! It’s a good knee! It has hardly been used!', 'She’s laughing again, and she carries you the rest of the way.'] },
    ] },
  ]),

  // 78: the fire.
  scene(78, 'khan.dream.darley.78', 'THE FIRE', [
    'She’s built a fire. It’s only a small one, a few sticks and some dried dung, like you’d make for tea.',
    'You stop about ten meters away from it.',
    'darley: Come and sit! It’s freezing!',
    'player: I am fine here.',
    'You light the incense every morning, and the stove at the church, and you’re always looking at something else while you do it. You thought that she hadn’t noticed.',
    'darley: You’ve smelled it before, haven’t you? A big one. When you were little.',
    'You can’t answer her. Your mouth’s gone dry. The wood pops, and you jump.',
    'darley: Okay. You don’t have to tell me. But it’s only fire. That’s what I’m made of! You’ve hugged me loads of times!',
    'She puts her arm into it, up to the elbow, and wiggles her fingers at you. Then she holds the other hand out.',
    'darley: Come here. I’ve got you.',
    { choice: [
      { text: 'Take her hand, and put yours in the fire.', eejee: 'darley', words: ['It won’t burn you.', 'Put it in.', 'She’s got you.'], do: { stats: { willpower: 10 } }, then: [
        'You shut your eyes and you do it. It’s warm. It runs around your fingers like water, and it doesn’t hurt you at all.',
        'You open your eyes, and you’re crying, and you put the other hand in, too.',
        'darley: There! See?! It was never going to hurt you!',
        'You sit there half the night, passing it back and forth from palm to palm. You’d forgotten that it’s pretty.',
      ] },
      { text: 'Sit down next to her, and just look at it.', do: { stats: { willpower: 6 }, m: { stress: -3 } }, then: [
        'It takes you a long time to cross ten meters. When you get there you sit so close to her that your sleeve scorches.',
        'You look at it until it’s only a small fire. Then you hold your hands out, a bit, like anybody would.',
        'darley: That’s it. That’s all it is.',
      ] },
      { text: '“Put it out. Please.”', do: { m: { stress: -2 } }, then: [
        'She steps on it at once, in her sandals. It hisses, and it’s dark, and you can breathe again.',
        'darley: It’s all right. It’s out. We’ll try it again some other time.',
        'player: Why?',
        'darley: Because I don’t want you to be scared of anything, little lamb. Not one thing.',
      ] },
    ] },
  ]),

  scene(90, 'khan.dream.darley.90', 'EVEN HER', [
    'It’s nearly morning, and you’re on her back. She’s been walking for hours. You’re so sleepy that you’ve got your cheek on the white part of her hair.',
    'darley: You remember that hill? With all the backs?',
    'player: Mm.',
    'darley: I said I’d never ask you about your grandmother.',
    'You’re awake now.',
    'darley: I’ve been thinking about it. I shouldn’t have promised. It’s not brave if there’s one thing you won’t put on the table, is it? I’m not saying it’ll happen! I’m only asking.',
    'darley: If it made the world better. Really better, for everybody. And the price was that she’d never speak to you again. Would you?',
    { choice: [
      { text: '“Yes.”', eejee: 'darley', words: ['Say yes.', 'It’s only a question.', 'For everybody.', 'She’d understand.'], do: { stats: { willpower: 10 }, m: { stress: 6 } }, then: [
        'It comes out very small. You think of her hands, and the kettle, and the way she shouts at the radio.',
        'Darley stops walking. She squeezes both of your legs, hard.',
        'darley: You’re the bravest person I ever met. I mean it. I’ve met kings.',
        { if: W.STEPPE, then: ['You wake up at ten past four. She’s asleep on the other side of the stove, and you lie still and listen to her breathe until it’s time to pray.'],
          else: ['You wake up at ten past four, and you want to call home. It’s the middle of the night there. You lie still and wait for it to be Sunday.'] },
      ] },
      { text: '“You promised me.”', do: { stats: { charisma: 6 } }, then: [
        'darley: Yeah. I did.',
        'She walks for a while without saying anything. You can hear her sandals in the wet grass.',
        'darley: Forget I said it, okay? Go back to sleep.',
        'You hold on to her, and you stay awake until it’s light.',
      ] },
      { text: '“Would she know why I did it?”', do: { stats: { intelligence: 6 }, m: { stress: 3 } }, then: [
        'darley: No. I don’t think so. That’s the bit that makes it hard.',
        'You hold on to her neck and you try to picture it, and you can, that’s the horrible thing. She’d go on setting out your bowl.',
        'player: Then I don’t know.',
        'darley: That’s all right! That’s honest! Keep thinking about it for me.',
      ] },
    ] },
  ]),

  // 100, before the summer of 2004 (after that it's the prophecy, war/campaign.js).
  scene(98, 'khan.dream.darley.100', 'SAY YES', [
    'It’s noon in the dream, and the sun’s right above you. You don’t have a shadow, and neither does she.',
    'She’s wearing something you haven’t seen on her before. It’s red and gold, and it looks heavy. She’s brushed her hair.',
    'player: Darley! You look like a queen!',
    'darley: Do I? It itches like mad.',
    'She doesn’t come running at you like she always does. She waits until you’ve walked all the way up to her.',
    'darley: There’s something I want to show you. I’ve been saving it up. I’ve wanted to show it to somebody for such a long time, and then you turned up, with your drum, yelling at us.',
    'player: Show me!',
    'darley: Not tonight. In the summer, when I’ve got it ready. But I’d like you to say yes to it now.',
    'player: Yes to what?',
    'darley: That’s the thing. I’m not going to tell you.',
    'She’s smiling, and she’s chewing on her lip.',
    { choice: [
      { text: '“Yes.”', eejee: 'darley', words: ['Yes.', 'Yes!', 'Say it.', 'She picked you.'], do: { stats: { willpower: 12 }, m: { gDarley: 2 } }, then: [
        'Darley picks you up off the ground and spins you around until you’re both dizzy, and the heavy red cloth flies out behind her.',
        'darley: You’re the one! I knew it! I told the other two!',
      ] },
      { text: '“Will it be hard?”', do: { stats: { intelligence: 8 } }, then: [
        'darley: It’ll be the hardest thing anyone’s ever done.',
        'player: Good!',
        'darley: Ha! Good, she says!',
        'She takes your face in both hands. They’re shaking a little, and you’ve never seen that.',
      ] },
      { text: '“Ask me in the summer.”', do: { stats: { charisma: 8 } }, then: [
        'She looks surprised. Then she laughs and scratches the back of her neck.',
        'darley: Fair enough. That’s fair! I’ll ask you in the summer, then.',
      ] },
    ] },
    'darley: Go on, wake up. You’ve got about a minute before your alarm.',
  ], { when: before(2004, 10) }),
];

const s = (tier, beats, when = null) => ({ tier, beats, ...(when ? { when } : {}) });
export const SMALL = [
  // ── strangers, and the first months ──
  s([0, 0], ['darley: Catch!', 'It’s a mandarin. You drop it, and you crawl around in the dark looking for it while she laughs.', 'player: It was a holy fruit! I was overcome!', 'darley: It’s just a mandarin! Eat it!', 'It’s warm all the way through, as if it’s been lying on a windowsill.']),
  s([0, 1], ['darley: What did you have for dinner?', 'player: Nothing! I fasted for you!', 'darley: Oh. What would you have had?', 'You tell her about the curry they had tonight. You tell her about it for quite a long time.', 'darley: Have it tomorrow, then, and tell me what it’s like.']),
  s([0, 1], ['darley: Race you to the tree!', 'player: What tree?', 'There’s nothing out there but grass. She scratches her head. Then there’s a tree.', 'darley: That tree!', 'You lose. You hug the tree, because you’ve never seen one get made before.']),
  s([0, 1], ['player: When I was six, I asked you to save a goat. Did you hear that?', 'darley: The one with the bad eye? Yeah, I heard.', 'player: She died.', 'darley: I know. I’m sorry, little lamb.', 'She doesn’t give you a reason. You sit next to each other, and you tell her what the goat was called.']),
  s([0, 1], ['She’s lying on her stomach with a blade of grass between her thumbs, and she’s blowing on it. It makes a noise like a duck being stepped on.', 'darley: Now you!', 'Yours only spits. You practice until morning, and when you wake up you’re blowing on your own thumbs.']),
  s([0, 1], ['darley: Is it true you’ve got a machine that prints words?', 'player: My label maker! Yes! I shall bring it to you!', 'darley: What would you put on me?', 'You think about it very seriously. You tell her that you’d put FIRST GODDESS, DO NOT TOUCH.', 'darley: Aw. Take off the second bit.']),
  s([0, 2], ['She’s asleep. She’s flat on her back in the grass with her mouth open, and there’s a beetle walking up her arm.', 'You sit down and guard her. You’ve never been so proud of anything.', 'darley: ...five more minutes...', 'You give her five more minutes. You give her about six hours.']),
  s([0, 2], ['darley: Teach me a bad word!', 'player: You are a goddess!', 'darley: Exactly! Who’s going to tell me off?', 'You whisper one in her ear, the one Emee uses for the ram. She says it back so wrong that it means “soup”.', 'darley: SOUP!']),
  s([1, 2], ['She wants to know how Mongolian wrestling works, so you show her where to put her hands.', 'You’re on your back before you’ve finished explaining.', 'player: That was not a legal throw!', 'darley: Do the bird thing! I won, so I get to do the bird thing!', 'She does the eagle dance around you with her arms out. Her form is terrible, and it’s the best one you’ve ever seen.']),
  s([1, 2], ['darley: What’s a hundred and forty-four divided by twelve?', 'Your whole body goes cold.', 'player: It.. it’s.. give me some pebbles!', 'darley: I don’t know either! I heard one of the girls in your class say it! I thought it was a spell!', 'You work it out together with stones, and it comes to twelve. She tells you that’s amazing.']),
  s([1, 2], ['You tell her the names of all of Emee’s goats, from the oldest to the kid that was born in March. It takes a while.', 'darley: And which one bites?', 'player: Biscuit. She bites everyone except for me.', 'darley: What do you do that’s different?', 'player: I bite her back!']),
  s([1, 3], ['Tonight you’re on her back again, but she’s running through Shinjuku with all of the signs lit up. She runs right down the middle of the road, over the roofs of the taxis.', 'darley: What’s that one say?!', 'player: Pachinko!', 'darley: And that one?!', 'player: I am not allowed to read that one to you!', 'She laughs so loudly that the lights go out for three blocks.']),
  s([1, 2], ['There’s a table in the grass, and it’s covered in buuz. There must be a hundred of them, and they’re steaming.', 'darley: First one to stop loses!', 'You eat like a pig. There’s fat running down your chin and up your sleeves. She stops at forty and lies down.', 'darley: Where does it GO?!', 'You wake up starving.']),
  s([1, 3], ['player: How did you get the white in your hair?', 'darley: I fell asleep in the sun!', 'player: But you are the sun!', 'darley: Yeah, it was really embarrassing.']),
  s([1, 3], ['She hugs you when you get there. It’s like opening an oven, and you hang on until your eyebrows start to curl.', 'darley: Sorry! Sorry. I forget.', 'player: More!', 'Your cheeks are still red at breakfast.']),
  s([1, 3], ['darley: Tell me about a race. Any one you like! Start from the gate.', 'You start from the gate, and you leave nothing out. You do the crowd and the mud, and the girl who sneezed. By the last corner she’s on her feet and yelling at you to go, and you’re only talking.', 'darley: And then?!', 'player: And then I came fifth!', 'darley: FIFTH! Oh, that’s so good! Do it again!']),
  s([2, 3], ['You’re both throwing stones at the moon. You’ve been at it for ages.', 'darley: What do you want? For you, I mean. Not for us.', 'player: I want to be useful!', 'darley: Yeah, but what do you WANT?', 'You throw another one. You can’t think of anything, and it starts to scare you a bit, so you tell her a new drum. She says that’s a good one.']),
  s([2, 3], ['A calf is stuck in the mud, and you’re both in there up to your waists, pulling. It screams the entire time.', 'It comes out all at once, and you land on your back with it on top of you. It licks your face. Then it treads on your stomach and walks off.', 'darley: That’s everybody I ever helped, right there!', 'She’s got mud in her teeth. You love her so much.']),
  s([2, 4], ['darley: What do they call me? In that church of yours, with the old ladies.', 'player: The First.', 'darley: Did you tell them?', 'player: I told them! They said that it was a very pretty name, and they gave me a rice cracker.', 'She nods for a while.', 'darley: Tell them again, would you? Next time you’re there.'], { flag: 'named_darley' }),
  s([2, 4], ['darley: What’s the snow smell like, where you are?', 'You try to explain it to her. You say that it’s like a coin, and like the inside of a clean cup.', 'player: Can’t you smell it for yourself?', 'darley: Nah. I can’t get there from here, little lamb. I’ve only got you!', 'She says it so cheerfully. You go out the next morning and you smell everything you can find for her, even the bins.']),
  s([3, 4], ['You don’t talk tonight. She runs, and you’re on her back, and the sun’s coming up on one side of you and going down on the other.', 'You think that if somebody asked you what you believe in, you’d just tell them about this.']),
  s([3, 4], ['She’s teaching you to fall. You go off the rock again and again, on your back with your arms out, and she’s stopped standing underneath.', 'player: You aren’t catching me!', 'darley: You haven’t needed it for the last six!', 'You look down. The ground’s coming up soft for you, all by itself.']),
  s([3, 4], ['darley: I had a statue once, as big as a house! Made of gold! People used to rub its foot for luck, and the toes wore off!', 'player: What happened to it?', 'darley: Dunno. Somebody needed the gold, I think.', 'She wiggles her toes at you. You take off your shoe, and you rub yours against hers for luck.']),
  s([4, 4], ['She’s so bright now that there’s no dark left around her at all. The other two have pulled their hats down.', 'darley: Hey, chosen one! You’ve got rice on your face!', 'You do. It’s from dinner. She picks it off and eats it.']),
  s([4, 4], ['darley: Don’t tell the others, but I’d have picked you even if you couldn’t run.', 'player: I tell them everything!', 'darley: I know you do. Tell them, then! I don’t care!', 'You yell it across the dark. Two voices yell back at her to go to bed.']),
  s([2, 4], ['darley: Do you ever wish we’d picked someone else?', 'player: Never!', 'darley: Not even on the bad days?', 'You think about the bad days. You take too long over it, and she sees you doing it.', 'darley: Haha. That’s okay! You can say so. Come on, get up here, I’ll run it off you.']),

  // ── about the day ──
  s([0, 4], [H('darley: So {her} cried, huh?'), 'player: Yes.', 'darley: How was it?', 'player: It was horrible.', 'darley: Yeah. That’s how you know it took guts. If it was easy, anyone would do it for her.', 'She lets you put your head on her shoulder. After a while your stomach stops hurting.'], W.pushedToday),
  s([0, 4], ['darley: You were really scared today! Before you did it!', 'player: I was not scared! I was preparing myself!', 'darley: You went to the toilet twice!', 'player: It is not right that you watch that!', H('darley: And you still went and did it. And then {her} ran like her tail was on fire! I was jumping up and down!')], W.pushedToday),
  s([1, 4], ['You don’t get as far as saying hello. She sees your face and she opens her arms, and you walk into them.', 'You shake for a long time. She’s so hot that your tears dry before they’ve gone anywhere.', H('darley: I know. I know it. But {her} went home faster today than she’s run all month. I saw it. You did that.'), 'player: She called me a monster.', 'darley: Well, she’s wrong! I know loads of monsters!'], { all: [W.cruelToday, W.NEAR_HER] }),
  s([0, 4], [H('darley: You let {her} off today.'), 'player: She was tired!', 'darley: Were you?', 'You open your mouth, and then you shut it again.', 'darley: It’s okay! I’m not cross! Have a night off! Want to see if we can hit that owl?'], W.letHerRest),
  s([0, 4], ['She’s doing cartwheels when you get there. She’s doing them very badly.', 'darley: First! First, first, first! Did you hear them all yelling?!', 'player: It was for you!', 'darley: I KNOW! I was yelling, too! I’ve got no voice left!', 'She has plenty of voice left.'], W.wonToday),
  s([0, 4], ['darley: Dead last!', 'player: I was biding my time!', 'darley: You bided it right past the post!', 'You throw yourself face down in the grass. She lies down next to you and does the same, and you both groan for a bit.', 'darley: Did you like it, though? Back there?', 'player: ...Yes.', 'darley: Then who cares! Again next time!'], W.lastToday),
  s([0, 4], ['darley: What did your grandmother say?', 'player: Eat.', 'darley: And then?', 'player: Pray.', 'darley: She’s so good. Do you think she’d like me?', 'You picture Emee looking her up and down, with the dirty feet and the bare arms, and telling her to put some clothes on. You start laughing, and you can’t stop.'], W.calledHome),
  s([0, 4], ['darley: How many came to hear you?', 'player: Three women! And a dog!', 'darley: Did the dog like it?', 'player: It fell asleep at the part about you.', 'darley: That’s how you know a dog feels safe! That’s a really good review!'], W.preachedToday),
  s([0, 4], ['darley: You’re flickering, little lamb.', 'You look down. She’s right. Your hands keep going out, like a bulb that’s about to die.', 'player: What is it?!', 'darley: You’ve been mumbling your prayers. You’ve got to hold on to your end, okay? I can’t do both.', 'She holds onto your wrists until they stay lit.'], W.HERESY(45)),
  s([0, 4], [H('player: {her} can’t get out of bed.'), 'darley: I know.', 'player: I did that.', 'darley: We did that. You and me. I’m not going to let you carry it by yourself.', 'She turns around and squats down, and you climb on. She walks very slowly tonight.'], { flag: 'oathOut' }),
  s([1, 4], ['darley: Ohhh, you KISSED her!', 'player: You were watching?!', 'darley: Only for a second! I covered my eyes! I had my fingers open a bit!', 'You chase her around the hill. You don’t catch her, and you don’t mind, because you’re grinning so hard that your face aches.'], W.IN_LOVE),
  s([0, 4], ['She’s lying in the snow with her arms out. It’s melted all around her, and there’s a perfect goddess-shaped hole down to the grass.', 'darley: Make one next to it!', 'You lie down. Yours is so small beside hers. In the morning there’s wet grass on the back of your nightshirt.'], W.WINTER),
  s([0, 4], ['It’s raining here, too, and it turns to steam before it gets to her. She holds her arm out so that you can get under it.', 'darley: It’s good for the ground! You can run on soft ground, can’t you?', 'player: I’m excellent in mud! I am like a pig!', 'darley: That’s the spirit!'], W.RAINS),
  s([0, 4], ['It’s so hot in your room that you’ve fallen asleep on the floor. It’s hot here as well. She’s fanning you with a hat.', 'darley: This might be my fault.', 'player: Turn it down!', 'darley: I’m TRYING!'], W.SUMMER),
  s([0, 4], ['darley: Show me where it hurts.', 'You show her. She puts a hot hand on it and she whistles through her teeth.', 'darley: Ow. Did you cry?', 'player: No!', 'darley: I’d have cried! I cried when I stubbed my toe once, and there was a flood!'], { injured: true }),
  s([0, 4], ['darley: Right! Shouting contest! Loudest wins!', { if: W.TRACEN, then: ['You both stand at the edge of the rock. You shout about your trainer, and your bills, and your knee, and the girl who took your seat in the canteen. You scream until you’re sick.'], else: ['You both stand at the edge of the rock. You shout about your bills, and your knee, and the cold, and a man who was rude to you about the drum. You scream until you’re sick.'] }, 'darley: Better?', 'player: One more.', 'You do one more.'], { meter: 'stress', gte: 55 }),
  s([1, 4], ['player: They went silent when I walked in today.', 'darley: Who did?', 'player: All of them. The entire table.', 'darley: Did you sit down anyway?', 'player: I sat down in the middle!', 'She’s so proud that she can’t stay on the ground. She goes up about a meter.'], { all: [{ flag: 'trouble', gte: 40 }, W.TRACEN] }),
  s([0, 4], [H('darley: She did it! {her} did it! Did you see her face?!'), 'player: She looked straight at me when she crossed the line!', 'darley: What did she look like?', 'player: She looked like she wanted to spit in my eye!', 'darley: Oh, that’s wonderful!', 'You dance around with her until you both fall over. It’s the best night you’ve had in weeks.'], { all: [W.sheWon, W.NEAR_HER] }),
  s([1, 4], [H('darley: {her} is in the top ten in the world, little lamb. In the WORLD.'), 'player: I know. I read it until the page came apart.', 'darley: A year ago, would anyone have believed you?', 'player: No!', 'darley: Would she?', { if: W.BOTH, then: ['player: She still says that she hates it.', 'darley: Yeah, well. That’s how it works!'], else: ['player: She still doesn’t speak to me.', 'darley: No, well. That’s how it works!'] }], { all: [W.SWORN, { flag: 'oathRank', lte: 10 }] }),
  s([1, 4], ['darley: You did the thing!', 'player: Which thing?', 'darley: The thing Eejee asked you! I saw! High five!', 'She has to explain what that is. Then she hits your hand so hard that you see stars, actual ones, going past you.'], W.obeyedToday),
  s([0, 4], ['darley: You didn’t do the thing today.', 'player: What thing?', 'darley: You know what thing.', 'You do know. You look at your feet.', 'darley: It’s fine. Just don’t make a habit of it, yeah? They get upset. Then I get upset.'], W.ignoredToday),
  s([0, 3], ['darley: You smell like a wedding!', 'player: I had a drink. A small one. Last week.', 'darley: I’m not mad! I like weddings! It’s only that I can’t find you, on those nights. I go looking, and there’s just a sort of fog.', 'You tell her you won’t do it again. She says okay, and she looks like she’s heard that before.'], { all: [{ meter: 'alcohol', gte: 12 }, { dry: { gte: 1 } }] }),
  s([0, 4], ['darley: So they kicked you out! So what? I’ve been kicked out of loads of places!', 'player: Which ones?', 'darley: Constantinople!', 'You don’t know what you’re supposed to say to that.', 'darley: You’ve still got your legs, and you’ve still got a mouth. And you live in a church now! That’s practically my house!'], { flag: 'expelled' }),
  s([0, 4], ['darley: It’s big out here!', 'She means the real one. You can hear the wind on the felt, even in your sleep.', 'player: You can see it?', 'darley: You’re dreaming it really well tonight. Is that the goat that bites?', 'Biscuit bites her. She’s delighted.'], W.STEPPE),
  s([2, 4], [H('darley: How much does {her} hate you now? Out of ten!'), 'player: Eleven!', 'darley: ELEVEN! Is that allowed?!', 'player: She crossed the road today so that she would not step on my shadow!', 'darley: Haha! Oh, that’s good. That’s so good. You’re nearly there.'], { all: [W.hating(80), W.NEAR_HER, { not: W.BOTH }] }),
  s([1, 4], [H('darley: {her} is nearly out of puff, you know.'), 'player: I know. Her hands were shaking.', 'darley: What do you want to do about it?', 'It’s the first time she’s asked you that. You say that you don’t know.', 'darley: I always kept going. But I had really good knees!'], { all: [W.straining(70), W.NEAR_HER] }),
];

export const IGNORED = [
  'She’s asleep in the grass with a hat over her face. You say good evening to the hat.',
  'The red light is running circles around the bottom of the hill, and she doesn’t slow down. You count laps until morning.',
  'She’s up a tree, and she’s talking to a crow. She puts one finger up at you to wait. The crow has a lot to say.',
  'You walk toward her for hours, and she’s always the same distance away. You think that she might be playing with you. You’re a bit too tired for it tonight.',
  'She’s singing to herself with her back to you. It’s the dawn prayer, and she’s got half of the words wrong. You don’t want to interrupt.',
  'There’s a warm patch in the grass where she was sitting. You sit down on it until it goes cold.',
  'She waves! Then she goes back to carving something, with her tongue between her teeth. She won’t show you what it is.',
  'darley: Not tonight, little lamb! Somebody’s having a baby!',
  'There’s a crowd of small girls around her, ones you’ve never seen, and she’s giving them all rides. You stand in the line. You wake up when it’s nearly your turn.',
  'She’s arguing with the blue light about the weather. They’re both enjoying it, and neither of them looks around.',
  'She’s looking at the horizon with her hand over her eyes. You stand next to her and look, too. You can’t see anything out there.',
  'The red light is so low tonight that it’s hardly a coal. You blow on it a little. It gets brighter, but nobody says anything.',
  'She’s got hiccups. She keeps trying to say hello and she can’t get it out, and then she’s laughing too much, and then it’s morning.',
  { when: W.WINTER, text: 'She’s wrapped up in all of the blankets there are, with only her nose out. The nose doesn’t want any visitors.' },
  { when: W.HERESY(60), text: 'You call out to her. She looks up, and she looks right through you, and she asks the others if they heard something.' },
  { when: W.pushedToday, text: 'She gives you a big thumbs up from the top of the hill, but she doesn’t come down. You sort of wanted her to come down.' },
];

// Once she's been refused she's gone, and there's only where she used to be.
export const TURNED = [
  { when: W.NOT_COLD, text: 'The red light has its back to you. You walk around it to see her face, and it turns, too.' },
  { when: W.NOT_COLD, text: ['player: First Goddess! Please!', 'darley: Not now.'] },
  { when: W.NOT_COLD, text: 'It’s cold on this side of her. You didn’t know there was a cold side.' },
  { when: W.NOT_COLD, text: 'She’s sitting on the gate with her feet still. You say that you’re sorry. She shrugs with one shoulder, and she keeps on looking the other way.' },
  { when: W.NOT_COLD, text: 'You follow her for miles. She never tells you to stop following. She just doesn’t slow down for you.' },
  { when: W.NOT_COLD, text: 'You sing her the dawn prayer with nothing left out. She listens to it with her back turned. At the end she says it was fine.' },
  { when: W.NOT_COLD, text: 'You bring her a mandarin. In the morning it’s still in your hand.' },
  { when: { flag: 'prophecyRefused' }, text: 'Where the red light was, there’s a patch of burned grass. You kneel down in it. It isn’t even warm.' },
  { when: { flag: 'prophecyRefused' }, text: 'You keep hearing how she said “okay.” She wasn’t shouting. You’d give anything for her to shout.' },
  { when: { flag: 'prophecyRefused' }, text: 'You can hear her laughing with somebody, a long way off. It used to be you who made her laugh like that.' },
  { when: { flag: 'prophecyRefused' }, text: 'Something warm goes past you, so close that your sleeve moves. You turn around, and it was only the wind.' },
  { when: { flag: 'prophecyRefused' }, text: ['player: Darley! It’s me!', 'You shout it until your voice goes. There’s a spark, right out at the edge, and then there isn’t.'] },
  { when: { flag: 'prophecyRefused' }, text: 'It rains on you the entire night, and only on you.' },
];
