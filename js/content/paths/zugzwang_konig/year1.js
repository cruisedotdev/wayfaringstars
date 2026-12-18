// Zugzwang König's career: the Program's frame (docs/konig/BRIEF.md §5 A). Arrival at Tracen, Seat 7
// filled, the houses naming their races each January, the openers for 2003 and 2004, the last night
// and the graduation, and her days: training, rest, and Moka Linder.
//
// Sets no flags. Lüft's arrival is luft.js's to own: here König only hears who has Seat 7, and
// doesn't knock. konig.y3.hailed has no trigger: it's written for the house hail option's `then`
// in index.js, if the lead wants a line after the hailing.
import { goalsThisYear } from './committee.js';

const PROG = { phase: 'program' };

// What each head writes beside the race their house names, one line a Program year (2002, 2003, 2004).
const ASK = {
  beowulf: [
    (n) => `House Beowulf asks for the ${n}. Win it. H. B.`,
    (n) => `The ${n}. From the front, all the way. Nothing pretty. H. B.`,
    (n) => `The ${n}. Win it by enough that nobody asks how. H. B.`,
  ],
  fritz: [
    (n) => `House Fritz would love the ${n}. The Japanese papers will be there, and so will ours. M. F.`,
    (n) => `The ${n}, please. I’ve already promised the Süddeutsche a photograph. M. F.`,
    (n) => `The ${n}. Do tell me first if you mean to lose it. M. F.`,
  ],
  linder: [
    (n) => `The ${n}, if Moka thinks you can. He will. A. L.`,
    (n) => `House Linder asks for the ${n}. My son says it suits you. I don’t argue with him about running. A. L.`,
    (n) => `The ${n}. Listen to Moka. A. L.`,
  ],
  muller: [
    (n) => `The ${n}. Best field you’ll see all year. Diagram enclosed. K. M.`,
    (n) => `The ${n}. Look at who’s in it. I’ve drawn you where they’ll all be at the 1,000. K. M.`,
    (n) => `The ${n}. Take the field apart the way the codex says, in order. K. M.`,
  ],
  asche: [
    (n) => `The ${n}. Sleep before it. Four hours is not sleep. I. A.`,
    (n) => `House Asche asks for the ${n}. Also, your exams. I. A.`,
    (n) => `The ${n}. Win it carefully. I. A.`,
  ],
  schulz: [
    (n) => `The kitchen picked the ${n}. Don’t ask me how. Win it for them. W. S.`,
    (n) => `The ${n}. The laundry has a pool on it. Don’t make me pay out. W. S.`,
    (n) => `The ${n}. The girls want to listen to it on the radio in the kitchen. W. S.`,
  ],
  auzmuerzer: [
    (n) => `House Auzmuerzer asks for the ${n}. Travel booked, hotel booked, car at 06:15 on the day. O. A.`,
    (n) => `The ${n}. I have the train times. Please be on the train. O. A.`,
    (n) => `The ${n}. Your uniform is being re-cut for it. Please don’t grow. O. A.`,
  ],
  geriat: [
    (n) => `If it isn’t too much trouble, the ${n}. The blood expects it, dear. H. G.`,
    (n) => `The ${n}, please. Japanese turf, I know. Do your best on it. H. G.`,
    (n) => `The ${n}. We are all so proud of the blood. H. G.`,
  ],
};

// The three requests on this year's fax, each with its head's note (goals are picked at turn start).
function housesAsk(ctx) {
  const g = ctx.game;
  const goals = goalsThisYear(g);
  if (!goals.length) return ['~ This year the fax is one line long. None of the houses has asked for anything. That’s never happened before, and it bothers you more than three races would have.'];
  const i = Math.max(0, Math.min(2, (g.state.time.programYear || 1) - 1));
  return goals.map((x) => `~ “${(ASK[x.house] || ASK.beowulf)[i](x.name)}”`);
}

export default {
  events: [
    // ═════════════════════════ 2002 ═════════════════════════
    {
      id: 'konig.y1.arrival', at: { programYear: 1, turn: 0 }, priority: 100,
      title: 'SEAT 1', sub: 'Tracen Academy · Fuchū · Early January 2002',
      beats: [
        'Tracen Academy is in Fuchū, on the west side of Tokyo. It’s the biggest racing school in Japan, everybody here wears a red tracksuit, and this year it has twelve foreign runners on the Star Exchange Program. You’re the first of them. Seat 1.',
        'The Director meets your car at the gate herself, a small woman in a long coat.',
        'director: Aha! The Heiress! Goodness. You just keep going up, don’t you?',
        'player: Good morning.',
        'director: Mind my floors, dearie, please, they were waxed on Tuesday! What on earth have you got on your feet?',
        'player: Steel. In the soles. It’s in the codex.',
        'director: The what?',
        'player: Our law.',
        'director: Well, my floors are in my law! Ha! Come on, come on, I’ll show you your seat.',
        'Outside her office there’s a board with the twelve exchange seats typed on a card, one name to a line. Seat 1 is yours.',
        'Seat 7 has a strip of white tape over it.',
        'director: A very nice girl from Lyon broke her leg skiing! At the very apex of her youth! And the seat has to go to a foreign student, which is ridiculous, and I have until Friday.',
        'player: Leave it empty. Eleven is plenty.',
        'director: Oh, you’re funny. Are you funny? I can’t tell with you yet.',
        'player: No.',
        'director: Ha! Dormitory B, dearie. Room 216.',
        '--',
        'Room 216 is on the second floor of Dormitory B: two beds, two desks, one window, and a girl sitting on the left-hand bed with her knees pulled up. She jumps to her feet when you duck in under the door frame.',
        'caviar: Oh! Hi! Sorry. Hi. I’m Caviar. Black Caviar. I took this bed, is that okay? I can move. Sorry. I’ll move.',
        'player: Stay there.',
        '~ Black Caviar, of Hunter Victorium in Australia: a sprinter, and unbeaten. You read it on the seat card. Right now she looks terrified of you.',
        'You unpack the fan first. Somebody at home wrapped it up in your sweaters.',
        'caviar: Is that a heater?',
        'player: It’s a fan.',
        'caviar: It’s January.',
        'player: I know what month it is.',
        'caviar: Sorry! No, that’s fine, that’s totally fine. Is it loud? I sleep with a lamp on, is that– does that bother you? It’s only a small lamp.',
        'player: How bright?',
        'caviar: It’s pink.',
        'player: That isn’t what I asked.',
        { prompt: 'She’s waiting to find out if she’s in trouble.', choice: [
          { text: 'Tell her the rules of the room.', do: { bond: { caviar: 3 }, stats: { intelligence: 4 } },
            then: [
              'player: Lights out at nine. I’m up at four. The fan stays on all night. You can keep the lamp.',
              'caviar: Four. In the morning? Okay! Yes. Four. Can I ask why?',
              'player: No.',
              'She writes it on the back of her hand in pen, so she won’t forget.',
            ] },
          { text: 'Ask where she’s from.', do: { bond: { caviar: 6 }, stats: { charisma: 4 } },
            then: [
              'She talks for ten minutes without stopping. A farm in Victoria. Her mum and her dad, and eleven chickens, and more aunts and uncles than she can count, Filipino on her mum’s side and Ethiopian on her dad’s, and she misses every single one of them already.',
              'caviar: I call home at nine. Every night. The payphone’s down in the lobby, so I’ll be in and out, I’m sorry–',
              'player: Then be quiet when you come back up.',
              'caviar: Oh. Okay! Quiet. Yes. Sorry. Thanks.',
            ] },
          { text: 'Say nothing and unpack.', do: { bond: { caviar: 2 }, stats: { willpower: 4 } },
            then: [
              'She talks anyway, to fill the quiet up. You hang up your uniforms and don’t look at her once.',
              'You hear every word, though. If anybody asked, you could tell them how many chickens her parents keep.',
            ] },
        ] },
        '--',
        'Moka Linder flew out with you. At four the next morning he’s at the rail of the outer track before you are, in his gray coat, with the brass stopwatch.',
        'linder: Heiress. The turf here is softer than ours. Your left heel will sink. Do not let it.',
        'player: My heel is fine.',
        'linder: It was lazy in Munich. I watched you walk to the gate.',
        'It’s dark, and the track is empty, and somewhere past the trees Tokyo is already making noise. There are no bells here. You miss them a bit, which you didn’t expect.',
        'You run. Japan is cold in a wetter way than Bavaria, and your steel soles sound wrong on the soft turf, and by the third lap you’ve stopped noticing either.',
        { do: { meet: ['caviar', 'director'], stats: { speed: 4 } } },
      ],
    },
    {
      id: 'konig.y1.races', at: { programYear: 1, turn: 0 }, priority: 90, card: false,
      title: 'THE HOUSES’ RACES', sub: 'A fax from Bavaria · January 2002',
      beats: [
        'There’s a fax for you at the dorm office, four pages on house paper. The committee met about you on Thursday. You weren’t there.',
        '~ Every January, three of the houses each name a race they want you to win that year. Win it, and that house is pleased with you. Lose it, or don’t run it, and they remember.',
        housesAsk,
        '~ At the bottom, in pencil, Mother has added a line: “Three is not many. Win them. Breakfast. S.”',
        'player: They could have asked me.',
      ],
    },
    {
      // Lüft at Seat 7 is luft.js's scene. König only hears it, and stands outside 214.
      id: 'konig.y1.seat7', at: { programYear: 1, turn: 0 }, priority: 80,
      title: 'SEAT 7', sub: 'Tracen Academy · three days later',
      beats: [
        'Three days later Linder finds you at breakfast and puts his folio down on the table, and doesn’t open it. He never does that.',
        'linder: Seat 7 is filled.',
        'player: Good. Who?',
        'linder: The Director found her at the main gate at two in the morning, sitting against it, with one bag. She gave her the seat on the spot.',
        'player: Who, Linder?',
        'linder: Your sister.',
        '--',
        'You put your cup down. Then you pick it up again, because your hand wants something to hold.',
        'player: She’s in Ibaraki. I called her there. In December.',
        'linder: She is in Room 214. Two doors from yours.',
        'player: Nobody told the house.',
        'linder: The Director does not ask the house about her seats.',
        'You sit there long enough for your coffee to go cold. Linder waits the whole time and doesn’t look at his watch once.',
        '--',
        'You don’t finish breakfast. You walk back to Dormitory B and stop in the corridor outside 214. Somebody inside is talking very loudly about goddesses.',
        'Your steel soles rang the whole way down the corridor. If she’s in there, she heard you stop.',
        'You stand there for a minute with your hand up. You don’t knock.',
        'You go to the track instead, and run until Linder makes you stop.',
        { do: { m: { stress: 6 }, stats: { stamina: 4 } } },
      ],
    },

    // ═════════════════════════ 2003 ═════════════════════════
    {
      id: 'konig.y2.open', at: { programYear: 2, turn: 0 }, priority: 100,
      title: 'YEAR TWO', sub: 'Tracen Academy · Early January 2003',
      beats: [
        'The Program’s second year starts on a Wednesday, in sleet.',
        'Every other seat has to meet the Program’s rules again this year, or go home. Seat 1 doesn’t. The Director told you so on your first day, and you wish she hadn’t. You’d have met them anyway.',
        'Linder already has the year written out in his folio, one race to a line, in pencil, so he can rub out the ones you won’t need.',
        'linder: Year two. The fields are older now, and every one of them has watched every race you ran last year. They know you go from the front.',
        'player: Everyone has always known I go from the front.',
        'linder: Yes. Now they have it on tape.',
        '--',
        'The houses’ fax comes on the second day, four pages again.',
        housesAsk,
        '~ At the bottom, in Mother’s hand: “Three again. Win them. I’m proud of you. Sleep. S.”',
        'You read the last line twice. It’s nearly the same thing she wrote last year, and it’s still nice to read.',
      ],
    },

    // ═════════════════════════ 2004 ═════════════════════════
    {
      id: 'konig.y3.open', at: { programYear: 3, turn: 0 }, priority: 100,
      title: 'YEAR THREE', sub: 'Tracen Academy · Early January 2004',
      beats: [
        'The last year of the Program. In December you graduate, and hail the house, and go home for good.',
        '~ The hailing is how the Program ends: every graduate stands up in front of the whole academy and says out loud whose name she’ll run under from now on. You already know what you’ll say. You’re the house.',
        { if: { flag: 'head' }, then: [
          'This year the houses’ fax comes addressed to the Head of Estate, which is you. It has been since a fax at 03:12 in July.',
          'Three races, same as always. Under each one there’s a line for your signature, to say you’ve read it.',
          housesAsk,
          'You sign all three. There’s nobody at the bottom of the page this year telling you to sleep.',
          'linder: Heiress. Head of Estate. I am sorry, I do not know which one you want this morning.',
          'player: Either. Time me.',
        ], else: [
          'The houses’ fax comes on the second day.',
          housesAsk,
          '~ At the bottom, in Mother’s hand: “Last one. Win them. Come home. S.”',
        ] },
      ],
    },
    {
      id: 'konig.y3.graduation', trigger: 'graduation',
      title: 'THE LAST NIGHT', sub: 'Room 216 · Late December 2004',
      beats: [
        'Your last night at Tracen. The trunks are packed, two of them, blue and black, the same ones House Auzmuerzer sent you out with three years ago. The fan goes in last, in the morning.',
        'Tomorrow is the graduation in the great hall, and then the hailing.',
        { if: { flag: 'partner', eq: 'caviar' }, then: [
          'Caviar’s trunk is next to yours, because she’s coming with you to Bavaria. The committee has already written to ask what she eats.',
          'caviar: Are they going to like me?',
          'player: Some of them. It doesn’t matter.',
          'caviar: It matters to me! A bit.',
          'player: Then I’ll make them.',
          'caviar: You can’t make people like people, Zugzwang.',
          'player: I can make them sit at a table with you. It’s nearly the same.',
          'Caviar laughs at you for a long time. You meant it.',
        ], else: [
          'Caviar flies home to Victoria the day after tomorrow. She’s already called her mum twice tonight to tell her so.',
          'caviar: I’m going to miss your fan. Isn’t that stupid? Three years I hated that thing.',
          'player: It’s a good fan.',
          'caviar: It’s a really good fan.',
          'Her lamp’s already packed. For the first time in three years the room is dark except for the window, and neither of you says anything about it.',
        ] },
        '--',
        'You don’t sleep your four hours. At half past four you’re at the rail of the outer track in the dark, because there were never any bells here, and your body still knows when they’d go.',
        'Linder is already there.',
        'linder: I thought you would come.',
        'You run one lap. He times it. He doesn’t read you the split.',
        'linder: I have trained you since you were small. Tomorrow we go home, and in that house nobody will let me say this to you again, so I am saying it now. You were good here. You were very good, Zugzwang.',
        'He’s never called you by your first name before.',
        'player: …Time me again.',
        'He does.',
        '--',
        'At nine the brass band starts up in the great hall, the best thing you’ve heard in three years in Japan. You stand at the front, Seat 1, with your face doing nothing at all.',
        'director: Zugzwang König! Seat 1! Three years, dearie, and you never once scuffed my floors. Well. Twice.',
        'You sit back down. The hailing comes after the last seat.',
        { do: { m: { honor: 5 }, stats: { charisma: 4 } } },
      ],
    },
    {
      // No trigger: for the house hail option's `then` (index.js hailOptions), if wanted.
      id: 'konig.y3.hailed', title: 'THE HAILING', sub: 'The great hall', card: false,
      beats: [
        'player: Königsstätten Bayern.',
        'You don’t say anything else. Nobody expected you to.',
        'In the front row Linder stands up, the only one who does, and sits back down again.',
        'Tomorrow you fly home, and on Thursday you sit at the end of the long table.',
      ],
    },

    // ═════════════════════════ training ═════════════════════════
    {
      id: 'konig.train.heel', pool: 'train', cooldown: 10, card: false, when: PROG,
      title: 'LEFT HEEL',
      beats: [
        'linder: Again. Your left heel.',
        'player: It’s fine.',
        'linder: It is better. It is not fine.',
        { if: { flag: 'motherDead' }, then: [
          'Mother used to say that, the exact same words in the same order, on frosty mornings in the yard. You run it again before he can see your face.',
        ], else: [
          'Mother says that too, in the exact same words.',
        ] },
        { do: { stats: { speed: 4, strength: 2 } } },
      ],
    },
    {
      id: 'konig.train.gate', pool: 'train:speed', cooldown: 8, card: false, when: PROG,
      title: 'TEN STARTS',
      beats: [
        'Gate drills. Ten starts, and Linder times your first 200 meters from each one.',
        'linder: Nine of ten were clean.',
        'player: Ten.',
        'linder: On the fourth one you looked left.',
        'player: Some first-year at the rail shouted my name.',
        'linder: Then next time some first-year will shout your name. Again.',
        { do: { stats: { speed: 5 } } },
      ],
    },
    {
      id: 'konig.train.loop', pool: 'train:stamina', cooldown: 8, card: false, when: PROG,
      title: 'THE LONG LOOP',
      beats: [
        'Two laps of the long loop behind the dorms, then two more, because Linder only wrote down two and you don’t like being predictable.',
        'A group of first-years is doing the same loop the other way round. Every time you pass them they go completely silent, and every time they’re behind you again you hear them start up. You kind of like it.',
        { do: { stats: { stamina: 5 }, m: { renown: 40 } } },
      ],
    },
    {
      id: 'konig.train.hill', pool: 'train:strength', cooldown: 8, card: false, when: PROG,
      title: 'TWELVE',
      beats: [
        'Hill repeats up the bank behind the track. Twelve of them.',
        'On the ninth your legs start shaking, and on the tenth Linder looks at his stopwatch instead of at you, which is how he tells you he’s noticed.',
        'linder: Two more. Or stop. Either is correct.',
        'player: Two more.',
        'You do two more. Your legs shake the whole way back.',
        { do: { stats: { strength: 5, willpower: 2 } } },
      ],
    },
    {
      id: 'konig.train.ice', pool: 'train:willpower', cooldown: 8, card: false, when: PROG,
      title: 'SIX MINUTES',
      beats: [
        'Cold-water drills: an ice bath up to your ribs, for as long as you can stand it.',
        'Linder reads out the time every thirty seconds and says nothing else. At four minutes your teeth start going.',
        'player: Wh-What’s the house record?',
        'linder: Yours. From when you were fourteen. Six minutes and ten.',
        'player: Then stop reading it out.',
        'You get out at six minutes and eleven. You don’t say anything about it, and neither does he.',
        { do: { stats: { willpower: 5 } } },
      ],
    },
    {
      id: 'konig.train.tape', pool: 'train:intelligence', cooldown: 8, card: false, when: PROG,
      title: 'ARROWS',
      beats: [
        'Race tape in the film room, frame by frame.',
        'Konrad Müller has posted you diagrams again: every runner in your next field drawn as a little circle, with arrows for where she’ll be at the 1,000 meters, and at the 400.',
        'His arrows are right about two thirds of the time. You go through the tape, mark the other third in red, and post the whole thing back to him.',
        { do: { stats: { intelligence: 5 }, m: { hMuller: 1 } } },
      ],
    },
    {
      id: 'konig.train.press', pool: 'train:charisma', cooldown: 10, card: false, when: PROG,
      title: 'MOCK PRESS',
      beats: [
        'Mock press conferences in the media room, with a first-year playing the reporter. She’s using a hairbrush as the microphone.',
        'reporter: Zugzwang-san! How do you prepare for a big race?',
        'player: Is this required?',
        'reporter: Um. Yes? It’s the… it’s the exercise.',
        'player: What if I don’t say anything? A quote seems stupid. I’m not sharing any information about how I race. That’d be stupid.',
        'The first-year looks over at the trainer running the session. The trainer writes something down.',
        { do: { stats: { charisma: 4 } } },
      ],
    },

    // ═════════════════════════ rest ═════════════════════════
    {
      id: 'konig.rest.overslept', pool: 'rest', cooldown: 12, card: false,
      title: 'EIGHT HOURS',
      beats: [
        'You wake up at ten past eight.',
        'Eight hours. You haven’t slept eight hours since you were nine. You feel incredible, and you’re furious about it all morning.',
        { do: { m: { energy: 8 } } },
      ],
    },
    {
      id: 'konig.rest.wrestling', pool: 'rest', cooldown: 10, card: false, when: PROG,
      title: 'MAIN EVENT',
      beats: [
        'There’s pro wrestling on the common-room TV, a big show from Tokyo, and you get the good chair because nobody else wants to watch.',
        'You watch all three hours of it without moving. Halfway through, a first-year asks you if you know who’s going to win.',
        'player: It’s decided before they go out. That isn’t the point.',
        'player: Watch his feet. Watch how he lands. He’s done that for twenty years and he’s never once been hurt doing it.',
        'By the main event there are five first-years sitting on the floor around your chair, and you’re explaining a suplex.',
        { do: { m: { stress: -4 }, mood: 1 } },
      ],
    },
    {
      id: 'konig.rest.coffee', pool: 'rest', cooldown: 10, card: false,
      title: 'SUNDAY',
      beats: [
        'Sunday, so you roast coffee: half a kilo of green beans in a dry pan, stirred until they crack, and then crack again.',
        { if: PROG, then: [
          'The dorm kitchen fills up with smoke. Somebody opens the window. Somebody else comes in to ask what’s burning, smells it, and asks if she can have some.',
        ], else: [
          'The staff kitchen fills up with smoke, and the cook opens every window without being asked. She’s done it for you every Sunday since you were twelve.',
        ] },
        'You let her have some. It’s good coffee.',
        { do: { m: { stress: -3 } } },
      ],
    },
    {
      id: 'konig.rest.brass', pool: 'rest', cooldown: 10, card: false,
      title: 'BRASS',
      beats: [
        'You lie on your bed with your headphones on and play a record of a brass band, start to finish, very loud.',
        'There’s a march near the end, all trumpets and timpani, and nobody can see your face, so for four minutes you let it do whatever it wants.',
        { do: { m: { stress: -5 } } },
      ],
    },
    {
      id: 'konig.rest.board', pool: 'rest', cooldown: 10, card: false,
      title: 'AN OLD GAME',
      beats: [
        'You set up the board and play through an old game from the chess book Mother gave you when you were nine, one move every few minutes.',
        'By dark you’ve played it through twice, and found the move where Black lost it, and you’re pleased with yourself for the rest of the evening.',
        { do: { stats: { intelligence: 3 }, m: { stress: -3 } } },
      ],
    },

    // ═════════════════════════ Moka Linder ═════════════════════════
    {
      id: 'konig.linder.chess', pool: 'social:linder', priority: 0, cooldown: 3, card: false,
      title: 'LINDER', sub: 'Chess, after training',
      beats: [
        { random: [
          [
            'You play Linder after training, on the travel board he keeps in his folio case. He opens with the same move he’s opened with since you were eight.',
            'player: Why always that?',
            'linder: It is the one I know.',
            'player: Learn another.',
            'linder: No.',
            'He resigns on move thirty-one, and sets the pieces up again without asking.',
          ],
          [
            'linder: Your bishop is bad.',
            'player: My bishop is fine.',
            'linder: It is behind its own pawns. It has been behind its own pawns for twenty moves. It is a very well-protected bishop that does nothing.',
            'You lose that one, the first time in a year. You make him play again straight away.',
          ],
          [
            'Neither of you says a word for an hour. He plays slowly and you play fast, and he loses on time, and it’s the nicest hour of your week.',
          ],
        ] },
        { do: { stats: { intelligence: 4 }, m: { stress: -2 } } },
      ],
    },
    {
      id: 'konig.linder.walk', pool: 'social:linder', priority: 3, once: true, when: { bond: 'linder', gte: 60 },
      title: 'WHEN YOU LEARNED TO WALK', sub: 'The back straight',
      beats: [
        'linder: You walked first. A whole year before your sister.',
        'player: I know.',
        'linder: And when she finally walked, you were furious.',
        'player: I was not.',
        'linder: You had been the only one walking for a year. You sat down in the middle of the yard and would not get up until she sat down too.',
        'linder: Your mother laughed until she had to hold on to the fence. It is the only time I ever saw her laugh like that.',
        'He tells it with no expression at all, except the part about the fence, where his voice goes up half a note.',
        'player: That’d be stupid. I wouldn’t have done that.',
        'linder: You were two.',
        'player: Still.',
        { if: { flag: 'motherDead' }, then: ['You think about Mother holding on to the fence, laughing, and you have to look at the far turn for a while.'] },
        'He clicks the stopwatch for the next 200 like nothing happened.',
        { do: { m: { worth: 2, stress: -4 }, bond: { linder: 3 } } },
      ],
    },
    {
      id: 'konig.linder.hello', pool: 'social:linder', priority: 2, once: true, when: PROG,
      title: 'LIGHT HELLO', sub: 'The back straight',
      beats: [
        'The Tracen girls say Linder likes Light Hello, the academy’s event coordinator. You’ve heard it in the cafeteria four times this week.',
        'player: The girls say you like Light Hello.',
        'linder: That is not a training matter.',
        'player: Do you?',
        'linder: She ran the Sprinters Stakes fan day very efficiently.',
        'player: That’s a yes.',
        'linder: It is an observation about a fan day.',
        'player: You went red.',
        'linder: It is cold. Spikes on, Heiress.',
        { do: { bond: { linder: 2 }, m: { stress: -2 } } },
      ],
    },
    {
      id: 'konig.linder.father', pool: 'social:linder', priority: 2, once: true, when: PROG,
      title: 'EVERY SECOND SUNDAY', sub: 'Linder’s office',
      beats: [
        'Linder’s father writes to him every second Sunday. The letters sit on the corner of his desk, opened, in a stack with a rubber band around it.',
        'player: What does he write about?',
        'linder: His knees. The weather in Bavaria, which he blames on his knees. The committee.',
        'linder: And you. He asks about you first, every time, and then his knees.',
        'player: Does he ask about you?',
        'linder: He would not need to. He knows how I am.',
        'player: He wrote “if she wants him” twice. In his note to Mother, when Tracen asked for me.',
        'Linder stops writing.',
        'linder: …Twice?',
        'player: Twice. Mother read it out.',
        'He goes back to his notes. He doesn’t write anything for a long while, though. The pencil just sits there in his hand.',
        { do: { bond: { linder: 4 }, m: { hLinder: 1 } } },
      ],
    },
    {
      id: 'konig.linder.eve.splits', pool: 'evening:linder', priority: 0, cooldown: 4, card: false,
      title: 'THE BACK STRAIGHT', sub: 'After dark',
      beats: [
        { random: [
          [
            'Linder has you run four 200s back to back, then reads the splits off his brass stopwatch.',
            'linder: Eleven-eight. Eleven-eight. Eleven-nine. Eleven-six.',
            'player: The third one was the wind.',
            'linder: There was no wind.',
            'player: There was some wind.',
          ],
          [
            'linder: Again. You dropped your left shoulder at the 150.',
            'You run it again with your shoulder up.',
            'linder: There. That is much better.',
          ],
          [
            'He walks the straight with you after the run, and every 50 meters he makes you guess your split before he reads you his. You’re right every time, to the tenth. He writes that down too.',
          ],
        ] },
        { do: { stats: { speed: 2, willpower: 2 }, m: { stress: -2 } } },
      ],
    },
    {
      id: 'konig.linder.eve.monday', pool: 'evening:linder', priority: 3, once: true,
      when: { all: [PROG, { any: [{ programYear: { gte: 2 } }, { turn: { gte: 6 } }] }] },
      title: 'SIX O’CLOCK', sub: 'The back straight',
      beats: [
        'Linder walks the back straight with you after the evening session. Halfway down it, you ask him.',
        'player: Is she eating?',
        'linder: I train you. I would not know.',
        'player: You watch the outer track at six. She’s on it at six.',
        'Linder clicks the stopwatch for nothing, and resets it.',
        'linder: She ran four 200s on Tuesday. Twelve-one, all four. You do not run four twelve-ones on an empty stomach.',
        'player: So she’s eating.',
        'linder: I would not know.',
        { prompt: 'He’s waiting to see if you’ll ask anything else.', choice: [
          { text: '“Keep watching.”', do: { bond: { linder: 3 } },
            then: ['linder: I was going to.'] },
          { text: '“Don’t tell her I asked.”', do: { bond: { linder: 2 }, stats: { willpower: 2 } },
            then: ['linder: I have never told anybody anything in my life, Heiress.'] },
        ] },
      ],
    },
    {
      id: 'konig.linder.eve.tape', pool: 'evening:linder', priority: 0, cooldown: 8, card: false,
      title: 'TWO FRAMES', sub: 'Linder’s office',
      beats: [
        'Linder’s office has a television on a trolley and a stack of tapes, every race you’ve ever run, labeled in his small, flat handwriting.',
        'He plays your last one with the sound off and stops it every few seconds.',
        'linder: There. You looked back.',
        'player: I didn’t.',
        'linder: Your ear did.',
        'He rewinds it. Your left ear turns back toward the field for two frames, then forward again.',
        'player: …That’s two frames.',
        'linder: Venus Paques would only need one.',
        { do: { stats: { intelligence: 3 }, m: { stress: -1 } } },
      ],
    },
  ],
};
