// The normal days that go in between the nights (horror_mech.js dayBefore, docs/khan/HORROR3.md 20). The
// interface behaves on all three of them.
//
//   d1   before the fourth night: three friends tell her the same thing, word for word
//   d2   before the ninth night: there's nothing wrong with it at all, and it's the longest
//   d3   before the fourteenth or the fifteenth: somebody she's given away is still there
import { hor, PEOPLE } from '../horror_mech.js';
import { home } from './act1.js';

const calm = [{ fx: 'horror', on: false }, { fx: 'tab' }];
const met = (ctx, id) => !!ctx.game.state.bonds[id]?.met;
const DINNER = 'You should come to dinner on Sunday. We never see you any more.';
const BAR = '██████';

export const DAYS = [
  {
    id: 'khan.hor.d1', title: 'THURSDAY', sub: '{date}', card: true,
    beats: (ctx) => {
      const H = home(ctx); const f = ctx.game.state.flags;
      return [
        ...calm,
        'You get up and wash your hair. You’re going to have a normal day today. You’ve written it on the back of your hand, so that you won’t forget.',
        ...(H.who === 'priestess' ? [
          'The priestess gives you a brush and a bucket, and you scrub the three steps down to the road.',
          'priestess: You’ve missed a bit.',
          'player: Where?',
          'priestess: The steps.',
          'You do them again. Your knees hurt, and the water’s freezing, and it’s the best that you’ve felt in weeks.',
          'She sits down on the top one with her tea and puts her good shawl around you.',
          `priestess: ${DINNER}`,
          'player: I will come! I shall bring the milk!',
          'priestess: Please don’t bring the milk.',
        ] : [
          'You get to the track at six. Hisame-sama’s already there with her stopwatch.',
          'trainer: You’re late.',
          'player: I am here!',
          'trainer: You’re here, and you’re late. Three laps.',
          'You do the three laps. Your legs shake all the way around the last one, and you throw up a bit of milk on the grass, but you finish it.',
          'She gives you her own towel. You can tell that she’s happy that you came, because she forgets to stop the watch.',
          `trainer: ${DINNER}`,
          'player: I will come, Hisame-sama! I shall bring the milk!',
          'trainer: Please don’t bring the milk.',
        ]),
        '--',
        'Flora rings you at lunch. There’s something hissing behind her.',
        'flora: Khan! You picked up! Okay, I’ve got a question. If a pot’s gone black on the inside, is it still a pot?',
        'player: No.',
        'flora: Oh no. It’s Flight’s!',
        'She laughs, and something falls over, and she says ow.',
        `flora: ${DINNER}`,
        'player: What will you cook it in?',
        'flora: I’ll buy a new one! Bye!',
        '--',
        ...(f.zWithKhan ? [
          'Zange’s waiting for you outside with her hood up. She’s got two melon breads, and she’s already eaten one of them.',
          'zange: I was hungry. This one is you.',
          'player: Thank you.',
          'zange: It is good? It is a yesterday one. They give it me for free.',
          'It’s a bit hard, but it’s good. You tell her so, and she goes red.',
          `zange: ${DINNER}`,
          'player: I live with you.',
          'zange: Yes.',
          'She holds on to your sleeve all the way back.',
        ] : [
          'Lüft’s sitting on the stairs with one boot off, picking at a blister.',
          'luft: You got a Band-Aid?',
          'You’ve got one in your pocket. It’s pink, and it’s got rabbits on it.',
          'luft: Great.',
          'She puts it on. She’s got horrible feet. You’ve always liked them.',
          `luft: ${DINNER}`,
          'player: You hate dinner.',
          'luft: Yeah, I do.',
          'She pulls the boot back on, and she goes off down the corridor.',
        ]),
        '--',
        'That’s three dinners, and all of them are on Sunday. You’ll have to eat very fast.',
        'You lie down that night and feel popular.',
      ];
    },
  },

  {
    id: 'khan.hor.d2', title: 'SUNDAY', sub: '{date}', card: true,
    beats: (ctx) => {
      const H = home(ctx); const f = ctx.game.state.flags; const church = H.who === 'priestess'; const there = !(f.kHome || f.dormD || f.expelled);
      const cav = met(ctx, 'caviar'); const mow = met(ctx, 'manowar'); const red = met(ctx, 'reddesire');
      return [
        ...calm,
        ...(church ? [
          'The priestess wakes you up by putting a cup of tea down on your stomach.',
          'priestess: You’ve got visitors. They’ve been in my kitchen since eight, and they’ve already burned something.',
        ] : there ? [
          'Something soft hits you in the face. It’s a sock.',
          'luft: Get up. Flora’s been calling since eight, and I’ve run out of stuff to say to her.',
          'player: What did you say to her?',
          'luft: That you’re in the shower.',
          'player: For two hours?!',
          'luft: I said you were really dirty.',
        ] : [
          'Your keitai rings until you pick it up.',
          'flora: Are you still in bed?! Khan! We’re all here! You said ten!',
        ]),
        'You’ve slept for nine hours. There’s sun all over the floor, and your back’s warm, and Eejee’s on the end of the bed being pleased with you.',
        'It’s Sunday. You told everybody that you’d teach them how to make buuz, and then you forgot that you’d said it.',
        '--',
        `They’ve taken over ${church ? 'the church kitchen' : 'the canteen kitchen'}. Flora’s got flour in her hair, and she’s brought four kilograms of mutton on the train in a picnic bag.`,
        'flora: You’re here! Quick, quick. I did the dough by myself, and I think I’ve killed it!',
        'You push your thumb into it, and the hole stays there.',
        'player: You have made a brick, Flora.',
        'flora: I knew it!!',
        'You throw it out and roll your sleeves up and start again. You haven’t bossed anybody around for ages, and it feels wonderful.',
        'player: You will all wash your hands, up to the elbow! Flight, you will chop! Lüft, you will not touch anything!',
        'luft: What did I do?',
        'player: You ate the meat the last time! It was raw!',
        'luft: It was a bit raw.',
        ...(cav ? [
          'Caviar cuts up one onion, and then she has to go and stand outside.',
          'caviar: I’m okay! I’m not sad! It’s the onion!',
          'player: Nobody said that you were sad!',
          'caviar: Okay! I just wanted you to know!',
        ] : []),
        'You show them how to do the top. You go around it with your thumb and pinch it, and you leave a hole in the middle for the steam.',
        'Flight’s brought a ruler.',
        'flight: You said eighteen pleats. This one has sixteen.',
        'player: It is a dumpling, cousin. Somebody is going to chew it.',
        'flight: Then why is there a number?!',
        'You’ve got no idea. Your grandmother said eighteen, and she was holding a spoon.',
        ...(f.zWithKhan ? [
          'Zange does hers down at the end of the table. She only watched you once, and hers are better than yours.',
          'zange: It is right? I can do it again.',
          'player: It’s very right.',
          'zange: Oh! Good. I make fifty.',
        ] : []),
        ...(red ? [
          'reddesire: Dearest Khan! Mine has fallen open! Is it a sign?',
          'player: It’s a hole.',
          'reddesire: I shall eat that one myself, as a penance.',
          'She’s eaten it before she’s finished the sentence, and it hasn’t been cooked.',
        ] : []),
        ...(mow ? [
          'Man O’ War wasn’t invited. She smelled the onions from the road.',
          'manowar: Yo, Mongolia! Look! I made a butt!',
          'She did. It’s a really good butt.',
          'flora: That one’s going in the front!',
        ] : []),
        { prompt: 'There’s a bit of dough left over.', choice: [
          { text: 'Make one for Eejee.', then: [
            'You make a very small one, and you put it down on your left side. They can’t eat it, but they’re so happy with it that the flour goes yellow.',
          ] },
          { text: 'Throw it at Flight.', then: [
            'It gets her in the ear.',
            'flight: You absolute CHILD!',
            'She throws the ruler at you. Then she throws the flour, and it takes Flora and Lüft together to stop the two of you.',
          ] },
          { text: 'Let Lüft roll it out.', then: [
            'She leans on it with her entire weight and rolls it out until you can see the table through it. Then it tears.',
            'luft: Fuck.',
            'She holds her hand out for another bit. She’s having a nice time, and she’d hate it if you said so.',
          ] },
        ] },
        '--',
        'They need twenty minutes in the steamer. You tell everybody that they’re not allowed to lift the lid, and you have to tell Lüft twice.',
        'Then you carry them over to the table, and everyone goes quiet for a second because it smells so good.',
        'player: Listen to me! You will bite a small hole in it first, and you will drink the soup out of it. If you don’t, then it’s going to-',
        'luft: FUCK! Hot! Hot!',
        'player: I was still saying it!',
        'It’s gone all down her chin. Flora laughs until she gets the hiccups, and then she can’t stop having them, and that sets everybody else off.',
        'You eat nineteen. You know that, because Flight’s been counting.',
        'flight: Nineteen! That’s more than a kilogram! Where are you putting it?!',
        'player: I’m still hungry.',
        'You are, too. You reach over and take one off Lüft’s plate, and she lets you.',
        'flora: You’ve got some color in your face! Oh, I like that so much.',
        '--',
        'Somebody finds a radio, and it’s playing the song from the convenience store. You know all the words, so you sing it, as loud as you can, standing on a chair.',
        cav ? 'Caviar does the high part with you. She’s good! She goes bright red when you point at her, but she keeps going.' : 'Flora does the high part with you, and she can’t get up there, and she does it all the same.',
        'luft: You’re so flat, dude.',
        'player: I have a gift!',
        'luft: Take it back to the store.',
        'You get down off the chair and chase her around the table with the spoon.',
        '--',
        'You and Lüft do the dishes. She washes, and she’s terrible at it, and you hand half of them back to her.',
        'luft: What are you doing next Sunday?',
        'player: I shall be very busy. I’m an important woman.',
        `luft: You’re making pancakes with me${cav ? ' and Cavi’' : ''}.`,
        'player: Am I?',
        `luft: Yeah. ${cav ? 'I already told her you’d do it.' : 'I already bought the eggs.'}`,
        'You’d like that. You tell her that you’d like that, and she nods, and she hands you a pan with egg still on it.',
        'Flora goes around with the leftovers, and everybody gets a bag for the freezer. She squeezes you at the door until your back cracks.',
        'flora: Love you! Wear socks in bed!',
        'player: I love you as well! Go home!',
        '--',
        'You have a bath. You get into bed with wet hair and a hot water bottle, and you’re so full that you’ve got to lie on your back.',
        'eejee: ..?',
        'They want to know if you’ve eaten.',
        'player: Nineteen!',
        'They think that’s the best thing that they’ve ever heard.',
        'You were going to pray. You fall asleep before you’ve got your hands together.',
        { do: { m: { stress: -20, energy: 20 } }, silent: true },
      ];
    },
  },

  {
    id: 'khan.hor.d3', title: 'FRIDAY', sub: '{date}', card: true,
    beats: (ctx) => {
      const given = hor(ctx.game).given.filter((id) => PEOPLE.includes(id));
      // Whoever's with the two of you still has her name.
      const flora = !given.includes('flora'); const old = home(ctx).who;
      const by = flora ? 'flora' : old; const say = (a, b) => `${by}: ${flora ? a : b}`; const her = flora ? 'Flora' : old === 'trainer' ? 'Hisame-sama' : 'The priestess';
      return [
        ...calm,
        'Your grandmother says that you’ve got to go into the New Year with a clean floor. So you go out to buy a broom.',
        'It’s cold and bright, and the shopping street’s full of people carrying oranges home.',
        `${her}’s outside the station${flora ? ' with her scarf up to her eyes' : ' with a list'}, and ${BAR}’s with her.`,
        say(`There you are! ${BAR} was about to go without you!`, `There you are. ${BAR} was going to go without you.`),
        'bar: ████ ██ ███████.',
        say('You were! You said it twice!', 'You were. You said it twice.'),
        'player: Who?',
        say(`Huh? ${BAR}!`, `${BAR}. Have you got something in your ears?`),
        'You can’t hear it. You watch her mouth while she says it, and there’s nothing wrong with her mouth.',
        '--',
        `You buy the broom. ${BAR} carries it for you, because you came out with no gloves on. You look at her hands, so that you’ll know whose they are.`,
        'There’s something black in the way. It goes all the way up.',
        'bar: ███ ██████ ████ ██?',
        say(`Oh, yes! Khan, are you coming over for New Year’s Eve? ${BAR}’s making the noodles.`, `That’s right. New Year’s Eve, Khan. ${BAR}’s making the noodles. Are you coming?`),
        'player: I’ll come.',
        say('She makes them way too salty.', 'She puts too much salt in them.'),
        'bar: ██████!',
        say('You do!', 'You do.'),
        'They both laugh, and you laugh as well, a bit after them. You really wish that you knew what she’d said.',
        '--',
        `${her} ${flora ? 'holds her phone out as far as her arm goes and gets the three of you in' : 'gets a man with a dog to take a picture of the three of you'}. Then she shows you.`,
        `You’re on the left with your eyes shut, and ${flora ? 'Flora’s' : 'she’s'} in the middle. There’s a black bar down the right side, from the top to the bottom.`,
        say(`Aw! That’s such a nice one of ${BAR}!`, `That’s a good one of ${BAR}.`),
        'You put her on the table. You said her name, and you put your hand down flat, and they thanked you for it.',
        'You try to work out which one she is. You go through all your friends, one at a time, and you don’t get to anybody who’s missing.',
        '--',
        'bar: ███ ███, ████.',
        'She gives you the broom back. She keeps hold of the other end of it for a second, and then she lets go.',
        say('Say bye, Khan!', 'Say goodbye to her, Khan.'),
        'You can’t. You haven’t got the word. You put your hand up and wave at her until she’s gone around the corner.',
      ];
    },
  },
];
