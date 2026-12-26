// What comes before the first night in one save only: tools/saves/khan/00-horror-only.wfs, for people who only want to play
// the horror. It's the one place in her career that talks to the player and not to Khan. It says what an Umamusume is,
// who she is, what she's done so far and what the goddesses think of it, and then it asks.
//
// flags.horrorOnly is the page it's on, from 1. horror_mech.js plays them in order and takes the flag away after the last one,
// so no other career ever gets here. "Read it again" puts it back to 0.
//
// It's written for that save. What it says about Rosebud, Praetor, Flora and Lüft happened in that one: read this again if the save
// is ever made from a different run. The rank and the races come out of the save.
import { standings } from '../../../../engine/world.js';

const TINT = { darley: '#ff6f6f', godolphin: '#7fb6ff', byerley: '#d99a3c' };
const god = (id, text) => ({ text, tint: TINT[id] });

const PAGES = [
  {
    title: 'BEFORE YOU START', sub: 'Read this first',
    beats: [
      'This save is for people who only want to play the horror part of Agnes Khan’s career.',
      'You’d normally get there after two years of racing, praying and bad decisions. This save skips all of that, so the next few pages tell you what you’ve missed. After that you confirm, and the first night starts.',
      '--',
      'It’s about religion, losing a parent, bullying, self-harm, suicide and psychosis, and there’s violence and strong language in it. It has flashing lights and sudden loud noise. It doesn’t always stay inside the game, either.',
      'If that’s too much, turn on Gentler horror in OPTIONS. You get the same story, but nothing attacks you and it stays inside the game.',
      'It’s best on a computer, with headphones on. The game saves at the start of each night, so you can stop between them and come back later.',
    ],
  },
  {
    title: 'THE WORLD', sub: 'Umamusume and the Wayfaring Stars',
    beats: [
      'Umamusume is a Japanese series by Cygames about girls who race each other. They look like people, except that they’ve got long ears on top of their heads and a tail, and they can run as fast as a car.',
      'They love running more than anything. The big races are on television, the best runners are as famous as pop stars, and people bet their rent on them.',
      '--',
      'Wayfaring Stars is a fan game with its own version of that world, and most of the girls in it are new. A lot of the great ones come from a few old families, who care about bloodlines and have far too much money.',
      'It starts in 2002 at Tracen Academy in Tokyo, the best racing school there is. That year Tracen opens the Star Exchange Program for runners from all over the world. They get three years to win or go home, and later on the newspapers call them the Wayfaring Stars.',
    ],
  },
  {
    title: 'AGNES KHAN', sub: 'Who you’re playing',
    beats: [
      'You’re playing as Agnes Khan. She’s eighteen, small and very loud, and she grew up in Mongolia. The Agnes family is one of the old ones, and she’s from the side of it that keeps goats.',
      'There was a little church for the three goddesses in her village. When she was six, her mother used to ask her to come along in the evenings, and Khan didn’t want to. One night that winter some men drove up in trucks, barred the church door and burned it down with the people inside. Her father hid her in a box at home and went out to talk to them, and they shot him.',
      'She found her mother in the snow behind the church. She was badly burned, and she could still talk. She told Khan that it was her fault, and that the goddesses would never leave her, and then she died.',
      'Khan believed her. She’s never told anybody about it.',
      '--',
      'Her grandmother took her in. Khan calls her Emee. A few weeks later a yellow light came to Khan, and it’s been with her ever since. She calls the light Eejee. Nobody else can see them, and they don’t use words, but she always knows what they want. She’s sure that the goddesses sent them.',
      'So she prays at five every morning with a drum, she leaves a bowl of milk out for the goddesses, and she does what Eejee tells her to.',
    ],
  },
  {
    title: 'HER CAREER SO FAR', sub: 'January 2002 to March 2004',
    beats: (ctx) => {
      const s = ctx.game.state;
      const rank = standings(ctx.game, 'world').find((x) => x.id === 'caviar')?.rank;
      const races = s.career.races.length;
      const won = s.career.races.filter((r) => r.place === 1).length;
      return [
        'Khan wants the world to pray again. Her plan is to make one girl the best runner alive, so that people have to ask who did it.',
        'She doesn’t think that anybody gets great by being loved. She thinks that you need somebody to hate, and she’s happy to be that person. She picks a girl with good legs, and she makes her life hell until she wins.',
        'It works. Rosebud and Praetor both won huge races, and they both can’t stand her. It worked on Trot Star too, but she kept running until her shins split, and she had to go home.',
        `In January 2003 Khan swore to the goddesses that it would be Black Caviar, a sprinter from Australia. Caviar’s ${rank ? `number ${rank} in the world now` : 'getting there'}, and she hates Khan’s guts.`,
        `Khan races as well. She’s been in ${races} races, and she’s won ${won} of them.`,
        '--',
        'Some people love her anyway. Eureka Lüft is her roommate in Room 214. She’s from Germany, and loud noise hurts her, so living with Khan is a lot. There’s something going on between the two of them, and they aren’t together yet.',
        'Agnes Flora and Agnes Flight are her cousins. Flora’s the oldest, and she looked after Khan at school until she moved away in January. Flight builds things that fly, mostly.',
      ];
    },
  },
  {
    title: 'THE THREE GODDESSES', sub: 'Who they are, and what they think of her',
    beats: [
      'The three goddesses are sisters, and they made the Umamusume. The ears, the tails and the legs were all their idea.',
      god('darley', 'Darley Arabian is the First Goddess, and her light is red. She’s the brave one, and she laughs a lot.'),
      god('godolphin', 'Godolphin Barb is the Second Goddess, and her light is blue. She’s the gentle one, and she can tell what you’re worried about before you’ve said it.'),
      god('byerley', 'Byerley Turk is the Third Goddess, and her light is amber. She’s the strict one, and she talks to Khan like a drill sergeant.'),
      'For two years they’ve come to Khan in her dreams, nearly every night, and taught her things. They were good to her, and there’s no one that she loves more.',
      '--',
      'They also expect her to do as she’s told. The game calls it Heresy when she doesn’t. It goes up when she ignores Eejee, or drinks, or gambles, and at 100 they’ve had enough of her.',
      { text: 'HERESY 100 / 100', style: 'sys' },
      'That’s where Khan is now, and her standing with the goddesses couldn’t be worse. All three of them are furious with her, and they’ve got a punishment in mind.',
    ],
  },
  {
    title: 'READY?', sub: 'The first night is next',
    beats: [
      'That’s all you need to know. From here on the game calls Khan “you”, and you decide what she does.',
      { prompt: 'Start the first night?', choice: [
        { text: 'CONFIRM' },
        { text: 'Read it again', do: { flags: { horrorOnly: 0 } } },
      ] },
    ],
  },
];

// A button under each page: with the Instant text setting, or SKIP, the story only stops at choices.
const next = { choice: [{ text: 'Next' }] };
const beats = (p, i) => (i === PAGES.length - 1 ? p.beats : typeof p.beats === 'function' ? (ctx) => [...p.beats(ctx), next] : [...p.beats, next]);
export const INTRO = PAGES.map((p, i) => ({ id: `khan.hor.i${i + 1}`, card: true, ...p, beats: beats(p, i) }));
