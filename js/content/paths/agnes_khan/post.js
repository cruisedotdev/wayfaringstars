// Agnes Khan's career, section I (docs/khan/BRIEF.md §6): the end of the Program, and 2005.
//
//   the last weeks   form · boxes · five (Late November to Late December 2004)
//   graduation       trigger 'graduation', then index.js hailOptions play one of
//   khan.hail.follow | church | steppe    each sets kHome
//   2005             follow.* · church.* (some of these also play for a girl expelled earlier) · steppe.*
//   any home         rank checks in Late March and Late June, `empty` (your rival's finished, and there's
//                    nobody to push), and the last December: ten weeks, owed, whose, asked, eve, last
//   the steppe's own pools: social:emee, evening:emee, outing:quiet|town|night, work, call:home
//
// The endings themselves are endings.js. The raid isn't told here: when a road goes north, she won't
// take it, and that's all that's said.
//
// Flags set here: kHome · post_five ('soft' | 'loud') · post_wrote (letters sent from the steppe) ·
// post_reply · post_kept (she put something by for after December) · post_next (she said what she'd do).
import { after, before, between, addDrive, addStrain, oathOf, partnerOf, BOTH } from './mech.js';

const PROG = { phase: 'program' };
const POST = { all: [{ phase: 'post' }, { calYear: 2005 }] };
const STEPPE = { all: [{ phase: 'post' }, { flag: 'kHome', eq: 'steppe' }] };
const FOLLOW = { all: [POST, { flag: 'kHome', eq: 'follow' }] };
const CHURCH = { all: [{ phase: 'post' }, { flag: 'kHome', eq: 'church' }] };
const OUT = { flag: 'expelled' };
const oath = (id) => ({ flag: 'oath', eq: id });
const LUFT = { rstage: 'luft', gte: 3 };
const ZANGE = { rstage: 'zange', gte: 3 };
const LOVER = { any: [LUFT, ZANGE] };
const SWORN = { all: [{ flag: 'oath' }, { notFlag: 'oathLost' }] };
const LOST = { flag: 'oathLost' };
// Lost because she broke, or because you let her go (then she's all right, and still around).
const LET_GO = { all: [LOST, { flag: 'oathAfter', eq: 'drop' }] };
const BROKE = { all: [LOST, { not: { flag: 'oathAfter', eq: 'drop' } }] };
// She's out there, running, and you aren't sharing a bed with her.
const HERS = { all: [SWORN, { notFlag: 'oathOut' }] };
const HERS_ALONE = { all: [HERS, { not: { all: [oath('luft'), LUFT] } }] };
// The river's ice, up there.
const FROZEN = { month: [11, 12, 1, 2, 3] };

const name = (ctx) => ctx.game.name(oathOf(ctx.game) || 'luft');
const lover = (ctx) => ctx.game.name(partnerOf(ctx.game) || 'luft');
// One block of beats for whichever of the four it is.
const her = ({ luft, flight, flora, caviar, _ }) => ({
  if: oath('luft'), then: luft || _ || [],
  else: [{ if: oath('flight'), then: flight || _ || [],
    else: [{ if: oath('flora'), then: flora || _ || [],
      else: [{ if: oath('caviar'), then: caviar || _ || [], else: _ || [] }] }] }],
});
// At graduation: her name's read out, and she isn't there.
const CHAIR = [
  (ctx) => `When they get to ${name(ctx)}’s name there’s only a chair. They read it out anyway. The Director leaves a space after it, about as long as it’d take someone to walk up nine steps.`,
  'You count them.',
];
const rank = (c) => ({ flag: 'oathRank', ...c });

// ═════════════════════════ THE LAST WEEKS ═════════════════════════
const LEAVING = [
  {
    id: 'khan.post.form', trigger: 'turn', group: 'kPost', priority: 46, when: { all: [PROG, between([2004, 19], [2004, 21])] },
    title: 'WHERE WILL YOU BE', sub: 'Hisame-sama’s office',
    beats: [
      'There’s a form. All of the third-years have to do one before they graduate.',
      'It’s one page. It wants your name, your address, and a number for somebody to call. Then there’s a box that says, “Where do you see yourself in five years?”',
      'You’ve had it for nine days. The rest of it’s filled in.',
      'trainer: It’s only for the files, Khan. Put anything.',
      'player: I cannot put anything, Hisame-sama. It would be a lie.',
      'trainer: Then put “racing.”',
      'player: In five years it will be 2009.',
      'trainer: Yes.',
      'You look at the box. It’s about as big as a matchbox. You try to think of 2009, and there isn’t anything there.',
      'You have until the end of next year. The goddesses were very clear about it. You’ve never thought about there being anything on the other side of that, and now there’s a box for it.',
      { prompt: 'She holds out her pen.', choice: [
        { text: 'Write “With the goddesses.”', do: { m: { heresy: -4 }, bond: { trainer: -2 } },
          then: ['Hisame-sama reads it. She reads it again. She’s stopped clicking the stopwatch.', 'trainer: That’s what you say about your parents.', 'player: Yes!', 'She doesn’t put it in the pile with the others. She folds it up small, and it goes in her own pocket.'] },
        { text: 'Write “Goats.”', do: { m: { stress: -6, heresy: 2 }, bond: { trainer: 4 }, flags: { post_next: 'goats' } },
          then: ['trainer: Goats.', 'player: I would be very good at it!', 'trainer: I believe you.', 'She writes the date on it for you and puts it in the pile. She squares the pile up. You feel strange all day. You keep wanting to go and get it back.'] },
        { text: 'Leave it empty.', do: { m: { stress: 5 }, stats: { willpower: 3 } },
          then: ['You hand it back with the box empty. She looks at it, and she looks at you, and she doesn’t say that you’ve missed one.', 'trainer: Come and see me in January. Wherever you end up. That’s not a question.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.boxes', trigger: 'turn', group: 'kPost', priority: 45, when: { all: [PROG, { calYear: 2004 }, { turn: 22 }] },
    title: 'BOXES', sub: 'The dormitory corridor',
    beats: [
      'The corridor’s full of boxes. All of the third-years are packing, and they have the radio on, and there’s a pair of curtains going past with somebody’s legs under it.',
      'They’re giving things away. There’s a rice cooker going, and a fan with one speed, and a poster of Tokai Teio that’s been on four different walls.',
      { if: { flag: 'life_labels' }, then: ['You’ve got your label maker out. You go along the row and do all of the boxes for them. BOOKS. WINTER. SHOES, NOT ALL OF THEM HERS.'], else: ['You carry. You’re small, but you can take three at a time, and you have a good voice for getting people out of the way.'] },
      { if: { flag: 'trouble', gte: 25 }, then: [
        'They let you do it. They’re too tired to be careful. Then a girl you came in with, in the very same week, stands up with a lamp in her arms and finds herself nose to nose with you.',
        '“Three years,” she says.',
        'player: Yes! Three!',
        '“I used to put a chair under my door handle.”',
        'She isn’t angry about it. She’s just telling you. She steps around you with the lamp.',
      ], else: [
        'A girl you came in with, in the very same week, sits down on her biggest box and starts to cry, and then they’re all doing it. You’re pulled in by the sleeve. You have somebody’s hair in your mouth.',
        '“You were so loud,” she says into your shoulder. “I’m not going to be able to sleep.”',
      ] },
      'By nine o’clock there are pale squares all along the walls where the pictures used to be.',
      { choice: [
        { text: 'Take the rice cooker.', do: { flags: { post_kept: true }, m: { stress: -3 } }, then: ['You carry it back to your room, and you put it on the bed, and you look at it. It’s got a ten-year guarantee.'] },
        { text: 'Give something of yours away.', do: { m: { heresy: -2, standing: 1 } }, then: ['You put your winter boots out with the rest, the good ones, from Shinjuku. They’re gone before you’ve gotten to the end of the corridor. It’s so easy. You go back and see what else you have.'] },
        { text: 'Go along and shut all of the doors.', do: { m: { stress: 3 } }, then: ['They’re not locked anymore. You look into each of them first. There’s a hair band, and a dead bee, and one perfectly good sock.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.five', at: { calYear: 2004, turn: 23 }, group: 'kPost', priority: 45, when: PROG,
    title: 'THE LAST ONE', sub: 'Five in the morning',
    beats: [
      'It’s the last five o’clock of the Program. You worked it out on your fingers. You’ve done about a thousand of them in this building.',
      'You take the drum down off its nail. There’s a ring on the wall where it hangs, a gray one, from the skin.',
      { if: { all: [{ notFlag: 'dormD' }, { here: 'luft' }, { notFlag: 'luftShutOut' }] }, then: [
        'Lüft’s awake. She’s lying on her back with her hands behind her head and her earplugs in, looking up at the ceiling.',
        'luft: Go on, then.',
        'player: You’re not going to throw anything?',
        'luft: It’s Christmas.',
        'It isn’t. It was Christmas last week.',
      ] },
      { if: { flag: 'dormD' }, then: ['Zange’s kneeling next to you already. She’s got her hands together, and she’s watching yours to see when to start.'] },
      'Eejee’s up on the shelf, in between the First and the Second. They’ve made themselves small, like they do when they don’t want to get in the way.',
      { choice: [
        { text: 'Play it so softly that only the goddesses hear.', do: { flags: { post_five: 'soft' }, bond: { luft: 3, zange: 2 }, m: { heresy: 1, stress: -6 } },
          then: ['You use one finger. You do all of it, even the long part in the middle that you usually rush.', 'You can hear the pipes. You can hear somebody walk across the floor upstairs, and stop, and stand there for a while.', 'When you’ve finished you leave your hand flat on the skin until it’s stopped moving.'] },
        { text: 'Play it so loudly that they’ll remember you.', eejee: 'darley', words: ['Wake them all!', 'One more time!', 'Make the windows go!'], do: { flags: { post_five: 'loud' }, m: { heresy: -4, stress: -8 }, rivalry: { luft: 3 } },
          then: ['You open the door and the window and you give it to them. You give it to both of the corridors, and the track, and the river.', '“KHAN!” somebody shouts from two floors down. Someone else starts to laugh. There’s a bang on the pipes, and then there’s another one, and before the end of the second verse there are six or seven of them banging on the pipes in time.', 'You don’t know if they’re angry. It sounds wonderful!'] },
      ] },
      'You take the nail out of the wall afterward, and you fill up the hole with toothpaste.',
    ],
  },
  {
    id: 'khan.post.graduation', trigger: 'graduation',
    title: 'GRADUATION', sub: 'Tracen Academy',
    beats: [
      'The hall’s so cold that you can see the Director’s breath. She’s standing on a box behind the lectern, and it’s been covered with a flag so that nobody will notice that it’s a box.',
      'director: Three years! Goodness! I’ve got socks that are older than that! You’ve all done terribly well, and some of you have done well terribly! Haha!',
      'Tazuna pulls gently on the back of her coat.',
      'You’re in the row at the front, because you’re small. You have the red uniform on, and your del over it. They told you not to. There’s a khadag around your neck, a blue silk one. It came from Emee in an envelope, with no letter.',
      'They do it by the alphabet, so you’re almost the first.',
      'director: Agnes Khan!',
      'You go up. It’s nine steps. Your boots are the only thing that you can hear.',
      { if: { flag: 'trouble', gte: 40 }, then: [
        'It’s supposed to be clapping. There’s Hisame-sama, over by the wall, with her cap under her arm, and she’s got big hands. There’s someone at the back. That’s it. You can hear each clap.',
        'You wave to them with both arms.',
      ], else: [{ if: { flag: 'trouble', gte: 18 }, then: [
        'They clap. It’s polite, and it stops all at once.',
      ], else: [
        'They clap. They actually clap! Somebody whistles, and a first-year shouts, “Khan-senpai!” and gets told off for it.',
      ] }] },
      'director: And what did we learn, dearie?',
      'She doesn’t ask the others that.',
      { prompt: 'She has your certificate in her hand, and she isn’t letting go of it.', choice: [
        { text: '“That it works.”', do: { m: { heresy: -4, stress: 2 } }, then: ['The Director looks at you. She’s still smiling. She lets go.', 'director: Yes. That’s what I was afraid of.', 'She says it with her hand over the microphone.'] },
        { text: '“Long division!”', do: { m: { stress: -6, standing: 2 }, mood: 1 }, then: ['She laughs so hard that she has to hold on to the lectern, and the box wobbles, and Tazuna has both arms out. Even some of the parents are laughing. You bow. You’ve got the certificate upside down.'] },
        { text: '“I am not finished.”', do: { stats: { willpower: 5 } }, then: ['director: No. You never are, you lot.', 'She pats your cheek. Her hand’s freezing.'] },
      ] },
      { if: BROKE, then: [
        her({
          luft: CHAIR,
          caviar: CHAIR,
          _: ['The family’s come. They’ve left a seat empty in the middle of the row, and there’s a program on it. You look at it for the entire ceremony.'],
        }),
      ], else: [{ if: { flag: 'oath' }, then: [
        her({
          luft: [{ if: LUFT, then: ['Lüft goes up with the E’s, in a borrowed tie, with her ears back. On her way down she looks for you, and she finds you, and she goes red, and she walks into the piano.'], else: ['Lüft goes up in a borrowed tie, with her ears back and her jaw tight. She doesn’t look at the front row. She’s gotten taller since you started on her, or she’s gotten thinner.'] }],
          caviar: ['Caviar goes up the steps with her head down and one arm across her face. She’s had enough people looking at her to last her for the rest of her life.'],
          _: ['She’s in the audience, with the family, in a good coat. You look at her for the entire ceremony. She knows. She has two spots of red on her cheeks, and she’s looking straight in front of her at the flag.'],
        }),
        'You’ve never been so proud of anybody.',
      ] }] },
      { if: ZANGE, then: ['Zange’s standing at the very back by the fire door, because you told her that she could sit anywhere, and she couldn’t choose. She’s clapping for everybody. She’s clapped so much that she’s had to sit on her hands.'] },
      { do: { m: { standing: 4, stress: -4 } } },
    ],
  },
];

// ═════════════════════════ THE HAILING ═════════════════════════
const HAIL = [
  {
    id: 'khan.hail.follow', title: 'HER', sub: 'The hailing',
    beats: [
      { do: { flags: { kHome: 'follow' } }, silent: true },
      'Most of them say a trainer’s name, or a house, or their mother’s.',
      'player: I hail the academy! I shall stay here!',
      'There’s some muttering at that. The Director’s eyebrows have gone right up under her bangs.',
      'You could leave it there. It’s what you have to say to keep the room.',
      { if: SWORN, then: [
        (ctx) => `player: I shall stay until ${name(ctx)} is first in the world! Where she runs, I will be at the rail! Where she sleeps, I will be next door!`,
        { if: { all: [oath('luft'), LUFT] }, then: [
          'luft: Oh, fuck.',
          'She has her program over her face. You can see her ears over the top of it, and they’re bright red.',
          'luft: Sit DOWN, Khan.',
        ], else: [
          her({
            luft: ['Lüft’s three rows back. She shuts her eyes. She doesn’t open them again until the next girl’s up.'],
            flight: ['flight: You will NOT!', 'Flight’s on her feet, in the middle of the family row, with her hat coming off. Her aunt’s pulling her down by the coat.', 'flight: I’ve had two YEARS of you!'],
            flora: ['Flora puts her hand up to her mouth. She’s been handing out tissues all morning, and she’s got the packet in her lap, and she takes one out for herself.'],
            caviar: ['Caviar’s row is all looking at her now. They’ve turned right around in their seats to do it. She’s gone down so low that you can only see the top of her head.'],
          }),
        ] },
      ], else: [{ if: LOVER, then: [
        { if: BOTH, then: ['player: And I shall stay for Lüft and Zange! Because I want to!'], else: [(ctx) => `player: And I shall stay for ${lover(ctx)}! Because I want to!`] },
        'You’ve said it before you thought about it. It’s the first thing that you’ve said into a microphone in your life that wasn’t for the goddesses. You feel dizzy.',
      ], else: [
        'player: There is somebody here who needs me! I don’t know who she is yet!',
        'You look along the rows. They’ve all found something to read.',
      ] }] },
      'eejee: ..!',
      'Tazuna gives you a form for the room. You get to keep 214 for as long as you help out with the juniors, and there’s a stipend, and it’s less than the last one.',
      { if: { flag: 'dormD' }, then: ['You ask for Dormitory D instead. She’s so pleased that somebody wants it that she gives you two pillows.'] },
      { do: { m: { heresy: -3 } } },
    ],
  },
  {
    id: 'khan.hail.church', title: 'NOBODY', sub: 'The hailing',
    beats: [
      { do: { flags: { kHome: 'church' } }, silent: true },
      'player: I hail nobody!',
      'It gets very quiet. A girl did that in 1998, and people still talk about it.',
      'player: I hail the First, and the Second, and the Third! I will not run for a house, or a school, or for you, or for myself! I am a broom! I am a bucket! I belong to them!',
      'You have your fist up. You hadn’t planned on the fist.',
      'director: A bucket! Well! I don’t think we’ve ever had a bucket!',
      'Right at the back a door’s banging. There are nine old women in their funeral coats standing by the wall. They’ve come on the number nine bus. They got lost, and they’ve missed all of it but this.',
      'They think that it’s the end, so they start clapping. The priestess is with them in her good cardigan. She isn’t clapping. She’s looking at you like you look at a kettle that’s been left on.',
      { prompt: 'She catches up with you on the steps outside.', choice: [
        { text: '“I have come to live with you!”', do: { bond: { priestess: 5 }, m: { stress: -6 } },
          then: ['priestess: I know. You told eighty people before you told me.', 'She takes the drum so that you can carry the box.', 'priestess: You’re doing the gutters. And you’re eating breakfast. It isn’t a church rule, it’s mine.'] },
        { text: '“May I?”', do: { bond: { priestess: 8 }, m: { stress: -8, heresy: 1 } },
          then: ['She stops. She hadn’t been expecting that.', 'priestess: You’re nineteen. You ought to want an apartment, and a stupid boyfriend, or a girlfriend. You should want a car.', 'player: I want to sleep behind the stove.', 'priestess: …Well, I’ve moved the coal.'] },
      ] },
      'All eleven of you go back on the bus. One of the old women has stolen a centerpiece.',
      { do: { meet: ['priestess'], m: { heresy: -6 } } },
    ],
  },
  {
    id: 'khan.hail.steppe', title: 'HOME', sub: 'The hailing',
    beats: [
      { do: { flags: { kHome: 'steppe' } }, silent: true },
      'You had a speech. It had all three goddesses in it, and a bit about fire.',
      'You get up there, and you put your hands on the lectern, and you have the end of Emee’s khadag in your fingers. It smells of the inside of the chest where she keeps it.',
      'player: I hail my grandmother.',
      'You didn’t even shout. They’ve all looked up.',
      'player: She made this. And this. She taught me to read. She’s eighty, or she’s eighty-three, she doesn’t know. I’m going home.',
      'You can’t think of the rest of it. You step down.',
      { if: { any: [LUFT, { flag: 'zWithKhan' }] }, then: [
        { if: LUFT, then: ['Lüft’s waiting for you at the bottom of the steps. She’s been there since the word “grandmother.”', 'luft: How cold is it there?', 'player: In January? Forty below.', 'luft: Is it loud?', 'player: No.', 'She’s quiet for a bit. She scratches the back of her neck.', 'luft: Can I come?', { if: { rstage: 'zange', gte: 3 }, then: ['Zange’s right behind her with her coat on and her bag on her back.', 'zange: I am ready. I packed for Lüft also.'] }],
          else: ['Zange’s waiting for you by the fire door with her coat on and her bag on her back. She heard “home.” She’s ready.', 'player: It’s a very long way. There aren’t any melon breads.', 'You watch her think about it. It’s a real one, and it takes a while.', 'zange: I bring six.'] },
      ] },
      { if: HERS_ALONE, then: [
        (ctx) => `${name(ctx)}’s looking at you. She’s sitting very straight. You watch it get to her, a bit at a time, that you’re leaving, and that there are three and a half thousand kilometers.`,
        'She breathes out. You can see her shoulders come down from all the way over here.',
        'You mouth it at her across the hall, so that she’ll know. “I will write.”',
      ] },
      'eejee: ...',
      'They’re very quiet on the bus. They don’t want to talk about it.',
      { choice: [
        { text: 'Ask Eejee if they’re mad.', do: { bond: { eejee: 3 }, m: { heresy: 2 } }, then: ['eejee: ...', 'They aren’t mad. They’d like you to hold on to the rail, because the driver’s going too fast.'] },
        { text: 'Buy the ticket.', do: { m: { stress: -8 } }, then: ['You do it at the counter in Shinjuku before you can change your mind. It’s one way. The girl asks if you want insurance, and you tell her that you’ve got it.'] },
      ] },
      { do: { m: { money: -74000, stress: -6 } } },
    ],
  },
];

// ═════════════════════════ FOLLOWING HER ═════════════════════════
const FOLLOWING = [
  {
    id: 'khan.post.f.senpai', trigger: 'turn', group: 'kPost', priority: 42, when: { all: [FOLLOW, before(2005, 4)] },
    title: 'KHAN-SENPAI', sub: 'Tracen Academy · January 2005',
    beats: [
      'They’ve given you a badge. It says ALUMNA. You have the same bed, and the same natto, and a new hole in the wall for the nail.',
      'All of the faces are different. You knew that they would be. You go down to breakfast, and there are two hundred children in there, and you don’t know one of them.',
      'They know you.',
      '“That’s her,” you hear. “That’s the one my sister said.”',
      'You sit down. They don’t get up. These ones have been taught to be polite. They go on eating, very neatly, with their elbows in, and not one of them says another word until you’ve finished your rice.',
      'It’s like eating in a photograph.',
      { choice: [
        { text: 'Learn all of their names by Friday.', do: { stats: { intelligence: 5, charisma: 3 }, m: { stress: 2, standing: 2 } }, then: ['You get a list from Tazuna, and you walk up and down the corridor with it at night. By Friday you have all of them.', 'You say good morning to each of them by name at the gate. One of them asks how you knew. Another one’s changed her name badge by Monday.'] },
        { text: 'Eat upstairs from now on.', do: { m: { stress: -2, energy: -3 } }, then: ['You take your tray up to your room. You put it down on the bed, and you say grace, and you eat with your back against the wall. Eejee takes the chair.'] },
        { text: 'Pick out the fastest one.', eejee: 'darley', words: ['There. By the window.', 'For afterward.', 'She’s the next one.'], do: { m: { heresy: -4, stress: 3 } }, then: ['It takes you about four minutes. She’s by the window. She’s about fourteen, and she’s got rice on her chin.', 'You look at her until you remember that there isn’t going to be a next one. There’s only a year left. You go back to your rice.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.f.train', trigger: 'turn', group: 'kPost', priority: 36, chance: 0.5, when: { all: [FOLLOW, HERS_ALONE, between([2005, 3], [2005, 16])] },
    title: 'CAR SEVEN', sub: 'The bullet train to Kyoto',
    beats: [
      (ctx) => `You have ${name(ctx)}’s race calendar, and you have the seat across the aisle from hers. It was ¥13,000, and it was worth it.`,
      'She gets on at Shinagawa with her bag over her shoulder and a lunch box in her hand. She sees you.',
      'She stands there until the doors shut. Then she sits down, because it’s a reserved seat.',
      'player: Good morning! What have you got?',
      her({
        luft: ['luft: Eel.', 'She says it to the window.'],
        flight: ['flight: It’s none of your business! It’s salmon.'],
        flora: ['flora: Chicken. There’s two. I.. I always get two, I don’t know why I still do that.', 'She looks at the second one for a while, and then she puts it on your tray.'],
        caviar: ['caviar: S-Salad.', 'She hasn’t taken her hood down.'],
      }),
      'You can see Fuji today. You both look at it. For about a minute you’re just two people on a train.',
      'It’s two hours and twenty minutes to Kyoto. You’ve brought notes.',
      { choice: [
        { text: 'Read them to her.', do: [{ m: { heresy: -4, energy: -4 }, add: { trouble: 3, pushes: 1 } }, { fn: addDrive(4) }, { fn: addStrain(9) }],
          then: ['You start before Atami, and you’re still going at Nagoya. You go through all of it, her starts, and her turns, and what they say about her in the locker room. You do it quite quietly, because it’s a train.', 'She’s holding the lunch box in both hands. She never opens it. When she gets off at Kyoto there are eight little dents in the lid.', 'On Sunday she runs like something’s got hold of her coat.'] },
        { text: 'Put them back in your bag, and look at Fuji.', do: [{ m: { heresy: 4, stress: -6 } }, { fn: addStrain(-8) }],
          then: ['You put them back. You say that there’s snow on it, and she says yeah.', 'She’s asleep by Shizuoka. Her mouth’s open. She has a gray hair, just the one, over her ear, and you spend the rest of the way to Kyoto looking at it.'] },
        { text: 'Swap seats with the man next to her.', do: [{ m: { heresy: -2 }, add: { trouble: 2 } }, { fn: addDrive(2) }, { fn: addStrain(5) }],
          then: ['He’s very nice about it. You sit down. Your sleeve’s touching her sleeve.', 'She turns around and looks out of the window, and she stays like that, with her neck right around, for two hours. It must hurt.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.f.hotel', trigger: 'turn', group: 'kPost', priority: 35, chance: 0.4, when: { all: [FOLLOW, HERS_ALONE, between([2005, 8], [2005, 20]), { seen: 'khan.post.f.train' }] },
    title: 'ROOM 611', sub: 'A business hotel in Osaka',
    beats: [
      'She’s in 611. You’re in 612. You asked for it at the desk, and they thought that it was sweet.',
      'It’s ten at night, and she’s racing at 3:40 tomorrow. You have your ear on the wall.',
      'The bath runs. The television goes on, and off, and on. She’s calling somebody.',
      her({
        luft: ['luft: No, I’m good. I’m fine. She’s next door. …Yeah. No, she got the room next door.'],
        flight: ['flight: I’m perfectly all right! I only rang to say that the shower’s an insult. …Don’t hang up yet.'],
        flora: ['flora: How are the beans doing? Mhm. Did you water them from the bottom? …No, sweetheart, I’m not crying, I’ve got a cold.'],
        caviar: ['caviar: Hi Mum. It’s only me. …Can you just stay on? You don’t have to say anything. I’ll put it on the pillow.'],
      }),
      'You’ve brought the drum.',
      { prompt: 'It’s eleven minutes past ten.', choice: [
        { text: 'Play.', eejee: 'byerley', words: ['She sleeps too well.', 'Again. Till she’s up.', 'It’s for tomorrow.', 'Hit it.'], do: [{ m: { heresy: -5, energy: -8 }, add: { trouble: 6, pushes: 1 } }, { fn: addDrive(6) }, { fn: addStrain(14) }],
          then: ['You play until the man from the desk comes up. You bow to him, and you wait until the elevator’s gone, and you play some more.', 'There isn’t any shouting from next door. You’d thought that there’d be shouting. At four in the morning you hear the bath running again, and it runs, and it runs.'] },
        { text: 'Go to bed.', do: [{ m: { heresy: 4, energy: 6 } }, { fn: addStrain(-6) }],
          then: ['You put the drum in the closet. You lie down on your side with your back against the wall, and you can feel it when she turns over.'] },
        { text: 'Order her a breakfast, and don’t say who it’s from.', do: [{ m: { money: -2800, heresy: 2, stress: -4 } }, { fn: addStrain(-10) }],
          then: ['It has grilled fish, and an egg, and the good pickles. You hear the cart at seven.', 'You hear her ask who sent it. You hear the cart being pushed back out into the corridor, and the door, and the chain. She hasn’t touched it. You eat it yourself, sitting on the carpet.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.f.wall', trigger: 'turn', group: 'kPost', priority: 33, chance: 0.35, when: { all: [FOLLOW, HERS_ALONE, between([2005, 5], [2005, 19])] },
    title: 'SHE WON ON SUNDAY', sub: 'The common room',
    beats: [
      'There’s a party. You can hear it from the stairs. They have a cake, and they’ve got the good speaker, and there’s a paper chain across the door.',
      'It’s for her, for Sunday. There are about twenty people in there, and she has a hat on.',
      'You’ve never heard her laugh like that. It’s a stupid laugh. It goes up at the end.',
      'You’re standing on the other side of the glass with your hand on the door.',
      'She hasn’t seen you yet. She has icing on her nose. She doesn’t look like somebody who’s going to be the best in the world. She looks like she’s having a lovely time.',
      { prompt: 'All you’d have to do is go in.', choice: [
        { text: 'Go in.', do: [{ m: { heresy: -4, stress: 3 }, add: { trouble: 5, pushes: 1 } }, { fn: addDrive(4) }, { fn: addStrain(10) }],
          then: ['You go in. You don’t even say anything. You help yourself to some cake.', 'The laugh’s stopped halfway up. She takes the hat off, and she folds it, and she says that she’s got an early start.', 'The speaker goes on playing. It’s a song about a beach.'] },
        { text: 'Stay out there and listen.', do: { m: { heresy: 3, stress: 6 } },
          then: ['You sit down on the stairs with your back to it. You can feel the music in the step.', 'They do the song. You sing it too, but not loudly. At eleven they start to come out, and you go up to your room, so that they won’t find you there.'] },
        { text: 'Slide your present under the door.', do: [{ m: { heresy: 1, money: -1500 } }, { fn: addStrain(-3) }],
          then: ['It’s a very good pair of socks. They go under with a bit of a push.', 'The next morning they’re on the handle of your door in a plastic bag. She’s put them back in the wrapping.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.f.late', trigger: 'turn', group: 'kPost', priority: 34, chance: 0.4, when: { all: [FOLLOW, HERS_ALONE, between([2005, 12], [2005, 21])] },
    title: 'TEN PAST SIX', sub: 'The outer track',
    beats: [
      'You’ve overslept. You’ve never overslept, and your knee’s so bad that you have to come down the stairs sideways. It’s ten past six by the time you get to the rail.',
      (ctx) => `${name(ctx)}’s there. She isn’t running. She’s standing at the start with her hands on her hips, looking up at the dormitory.`,
      'She sees you. She looks away, and she gets down into her stance.',
      'player: Were you waiting for me?',
      her({
        luft: ['luft: No.', 'She’s been there for ten minutes. There’s a dry patch where she’s been standing, and it’s raining everywhere else.'],
        flight: ['flight: Certainly not! I was calibrating!', 'She hasn’t got anything with her to calibrate.'],
        flora: ['flora: I thought you might be ill.', 'She looks horrified. She’s said it before she could stop herself.'],
        caviar: ['caviar: I didn’t know if I could start.', 'She looks horrified. She puts her hand over her mouth.'],
      }),
      'You hold on to the rail.',
      'She can’t do it by herself. You’ve been in her ear for so long that there’s a hole there when you’re not. You’ve wondered what it would look like when it was finished, and maybe it looks like this.',
      { choice: [
        { text: 'Start.', do: [{ m: { heresy: -4 }, add: { pushes: 1, trouble: 2 } }, { fn: addDrive(7) }, { fn: addStrain(7) }],
          then: ['You take a breath, and you give it to her, all of it, all the way down the back straight. She goes. She’s so fast! You could swear that she looked relieved.'] },
        { text: '“You don’t need me for this.”', do: [{ m: { heresy: 6, stress: 6 } }, { fn: addStrain(-10) }],
          then: ['She stays down in her stance. She’s waiting. The rain’s running off her chin.', 'player: Go on. I’m not going to say anything.', 'It’s a long time before she goes, and when she does it’s slow, and she looks back at you the entire way around.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.f.year', trigger: 'turn', group: 'kPost', priority: 30, chance: 0.35, when: { all: [FOLLOW, between([2005, 6], [2005, 18])] },
    title: 'THE TROPHY CASE', sub: 'The main hall',
    beats: [
      'They have you cleaning the trophy case with a first-year. She’s the only one who put her hand up.',
      'You do the cups, and she does the glass. She asks you which one’s yours.',
      { if: { fn: (ctx) => ctx.game.state.career.races.some((r) => r.grade === 'G1' && r.place === 1) }, then: ['You show her. It’s on the second shelf. It’s smaller than you remember, and somebody’s put a dead moth in it.'], else: ['You tell her that you haven’t got one.'] },
      { if: { flag: 'oathG1', gte: 1 }, then: ['Then you show her the good one. It’s on the top shelf, and you’ve polished it so often that the name’s going.', 'player: That is mine as well.', 'She reads it. She spells it out.', '“That’s not your name,” she says.'],
        else: ['Then you show her the photograph from the 2001 Oaks. You point at the winner, who’s crying.', 'player: That is mine as well.', '“That’s Lady Pastel,” she says.'] },
      'player: Yes!',
      'She thinks it over, and she breathes on the glass and rubs it with her sleeve.',
      '“Did she say you could have it?”',
      { choice: [
        { text: '“She doesn’t know that she gave it to me.”', do: { m: { heresy: -2, stress: 3 } }, then: ['“Oh,” she says. “My sister’s got a sweater of mine like that.”'] },
        { text: 'Give her the cloth, and go and do the floor.', do: { m: { stress: 5 } }, then: ['You do the floor. You do it very thoroughly. When you look up she’s fogged up the bit of glass in front of the top shelf, and she’s drawn a smiling face.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.f.trainer', trigger: 'turn', group: 'kPost', priority: 31, chance: 0.4, when: { all: [FOLLOW, HERS, between([2005, 10], [2005, 19])] },
    title: 'THE GRAPH', sub: 'Hisame-sama’s office',
    beats: [
      'Hisame-sama has graph paper up on the wall. It has two lines on it. She’s drawn them with a ruler.',
      (ctx) => `trainer: The blue one’s ${name(ctx)}’s times. That’s since you swore whatever it was that you swore.`,
      'It goes up. It’s beautiful. You’d like to have it framed.',
      'trainer: The red one’s how many hours she’s off the track with something. Shins, stomach, whatever. I’ve had to stick on another piece at the top.',
      'player: They both go up, Hisame-sama!',
      'trainer: Where do they cross?',
      'You have a look. You follow them along with your finger, off the end of the paper and onto the wall.',
      'It’s about at the light switch.',
      'player: December.',
      'trainer: I got December, too.',
      { choice: [
        { text: '“December is all that I need.”', do: { bond: { trainer: -6 }, m: { heresy: -5 } }, then: ['She takes the paper down. She does it very carefully, with her nail under the tape, so that the paint won’t come off.', 'trainer: And she just stops there, does she? On the wall?'] },
        { text: '“What should I do?”', do: [{ bond: { trainer: 6 }, m: { heresy: 5, stress: 6 } }, { fn: addStrain(-14) }], then: ['trainer: Leave her alone for a month.', 'You think about a month. There are only so many of them.', 'player: Two weeks.', 'trainer: You’re not buying a carpet, Khan.', 'She leaves it at that. You do manage the two weeks. You sit on your hands in church.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.f.lover', trigger: 'turn', group: 'kPost', priority: 29, chance: 0.4, when: { all: [FOLLOW, LOVER, between([2005, 4], [2005, 17])] },
    title: 'TWO ROOMS', sub: 'A real estate window in Fuchū',
    beats: [
      { if: BOTH, then: ['You’re on your way back from the shops with Lüft and Zange, and they’ve stopped in front of a real estate office. There are little cards in the window with floor plans on them.'],
        else: [(ctx) => `You’re on your way back from the shops with ${lover(ctx)}, and she’s stopped in front of a real estate office. There are little cards in the window with floor plans on them.`] },
      { if: BOTH, then: ['luft: That one’s got two rooms. You could drum in one, and we could be in the other one. With the door shut.', 'zange: It has three doors.', 'player: That one’s a closet.', 'zange: For us?', 'luft: For coats.', 'Zange looks at it with her nose on the glass. She can’t get over it. It’s an entire room for coats.'],
        else: [{ if: LUFT, then: ['luft: That one’s got two rooms. You could drum in one, and I could be in the other one. With the door shut.', 'player: There’s a balcony!', 'luft: You’re not having a goat, Khan.', 'player: It says “pets, please ask”!'],
        else: ['zange: This one has a door here, and a door here.', 'player: That’s a closet.', 'zange: For us?', 'player: For coats!', 'She looks at it with her nose on the glass. She can’t get over it. It’s an entire room for coats.'] }] },
      'It’s ¥78,000 a month. You could do that, just about, with the shifts.',
      'The card says that it’s available from January.',
      'You read that bit again.',
      { choice: [
        { text: 'Go in and ask.', do: { flags: { post_kept: true, post_next: 'flat' }, m: { stress: -6, heresy: 4 }, mood: 1 }, then: [{ if: BOTH, then: ['A man with a comb-over gives you a tape measure, and he takes you to see it. Zange measures the closet. Lüft shuts herself in the small room, and you shout at her through the wall, to find out how much of it she can hear. She can hear all of it.'], else: ['A man with a comb-over gives you a tape measure, and he takes you to see it. You lie down on the floor in the big room, the two of you, to find out where the bed would go.'] }, 'There’s sun on the ceiling. You can smell somebody’s curry. You sign up on a waiting list with your real name.'] },
        { text: '“Perhaps next year.”', do: { m: { stress: 6, heresy: -2 } }, then: [{ if: LUFT, then: ['luft: Yeah. Okay.', 'She looks at you for a second longer. She takes the heavy bag off you, and she carries both of them.', { if: BOTH, then: ['Zange waves goodbye to the coat closet.'] }], else: ['zange: Next year is good. I will wait.', 'She waves goodbye to the coat closet.'] }] },
      ] },
    ],
  },
];

// ═════════════════════════ THE CHURCH ═════════════════════════
const AT_CHURCH = [
  {
    id: 'khan.post.c.first', trigger: 'turn', group: 'kPost', priority: 42, when: { all: [CHURCH, { not: OUT }, before(2005, 4)] },
    title: 'THE COAL CORNER', sub: 'The church in Fuchū · January 2005',
    beats: [
      'You live in a church! You’ve wanted to since you were nine.',
      'You have the corner behind the stove where the coal used to be. It’s two meters by one and a half. There’s a mattress, a candle box for your clothes, and a hook for the drum. The wall’s still black, and by the second morning so are you.',
      'You get up at five. You play. The three of them look down at you with their paint coming off, and the sound goes up into the tin, and it comes back down twice as big.',
      'player: Did you HEAR that?!',
      'The priestess comes in with her hair in a net and a coat over her nightgown.',
      'priestess: They heard it in Chōfu.',
      'She puts a bowl down on the stove. It has an egg in it. She stands there with her arms folded until you’ve picked up the spoon.',
      'priestess: There are three rules. You eat what I put down. You don’t kneel for more than an hour at a time without telling me. And if I say that it’s bedtime, then it’s bedtime.',
      'player: The Second Goddess knelt for nine days!',
      'priestess: The Second Goddess had somebody to do her laundry.',
      { choice: [
        { text: 'Eat the egg.', do: { bond: { priestess: 4 }, m: { energy: 8, heresy: 1 } }, then: ['You eat it. She waits until it’s all gone. She checks under the bowl, too.'] },
        { text: 'Give it to the First Goddess.', eejee: 'byerley', words: ['You’re not hungry.', 'Give it up.', 'Put it down.'], do: { bond: { priestess: -3 }, m: { heresy: -4, energy: -6 } }, then: ['You put it down in front of her with a bow.', 'The priestess picks it up, and she eats it herself, standing right there, looking at you. She’s got yolk on her chin.', 'priestess: She says thank you. Now have some rice.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.c.boy', trigger: 'turn', group: 'kPost', priority: 32, chance: 0.35, when: { all: [CHURCH, { month: [2, 3, 4, 5, 6, 7, 9, 10, 11] }] },
    title: 'THE BOY WITH THE KEY', sub: 'The church in Fuchū · after school',
    beats: [
      'There’s a boy who’s started to come in after school. He’s about eight. He has his door key on a string around his neck, and he does his homework in the back row, because it’s warm.',
      'He asked you once if he had to believe in it. You told him yes, obviously. He’s been thinking about it.',
      '“What do they do to you if you don’t?”',
      'You put your broom down. You tell him. You’re very good at this bit. You do the hooks, and the river, and the one with the soup.',
      'He listens to it with his pencil in his mouth.',
      '“My mom doesn’t,” he says. “She works on Sundays.”',
      'player: Then you must pray for her!',
      '“Every day?”',
      'player: As hard as you can!',
      '“What if I forget one?”',
      'He isn’t being funny. He’s holding on to the key.',
      { prompt: 'It’s a fair question. You were six when you asked it.', choice: [
        { text: '“Then you say sorry, and you do two.”', do: { m: { heresy: -3 }, add: { heard: 1 } }, then: ['He nods, and he writes it down on the back of his homework. “DO TWO.”', 'He’s there on Monday with gray bags under his eyes. He’s up to forty.'] },
        { text: '“Then nothing. They’ll wait.”', do: { m: { heresy: 5, stress: -4 }, bond: { priestess: 3 } }, then: ['You’ve never said that before. You don’t know where that is in the book. It might not be.', '“Oh,” he says. “Okay.”', 'He goes back to his homework. It’s long division, and you go and hide in the vestry until he’s done it.'] },
        { text: 'Let him have a go on the drum.', do: { m: { stress: -6 }, mood: 1 }, then: ['He’s terrible. He has no rhythm at all, and he hits it like he’s mad at it. He laughs until he gets the hiccups. The priestess comes to see what’s died.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.c.back', trigger: 'turn', group: 'kPost', priority: 31, chance: 0.35, when: { all: [CHURCH, { month: [1, 2, 3, 11, 12] }] },
    title: 'THIRD FLOOR, NO ELEVATOR', sub: 'The church in Fuchū · Sunday',
    beats: [
      'The one who gives you leeks isn’t here. She’s never late. The others have left her cushion for her, and they’re all being very careful not to look at it.',
      'She lives four streets away. You take the stairs two at a time. The door’s open, because she never locks it.',
      'She’s on the kitchen floor with a blanket over her that she’s pulled down off the chair. She’s been there since last night. She’s quite cheerful about it.',
      'pilgrim: Oh, good. I thought that it’d be the gas man.',
      'Her hip’s wrong. Her foot’s pointing out to the side.',
      'player: I’m going to pick you up now, and it’s going to hurt, and you can swear.',
      'You get her on your back. She weighs less than the goat. She doesn’t swear, she sings, right in your ear, all the way down the three flights and along the road to the hospital. It’s a song about soldiers. It’s filthy.',
      { do: { stats: { strength: 5, stamina: 4 }, m: { energy: -12 } } },
      'They keep her for six weeks. They’ve put a pin in it.',
      { choice: [
        { text: 'Carry her cushion over to the hospital on Sundays.', do: { m: { heresy: -5, stress: -6 }, bond: { priestess: 5 } }, then: ['You bring the cushion and you bring the drum, and you do a short one at the end of the ward. By the third week there are nine beds joining in. A nurse asks you to leave, and she asks if you’re coming back next Sunday.'] },
        { text: 'Pray for her hip all night.', do: { m: { heresy: -4, energy: -10 } }, then: ['You do it until it gets light. You bargain for it. You offer them your left knee, because it isn’t much good to anybody.', 'In the morning she’s asking for eel. Your knee’s so swollen that you can’t get your pants on. That’s fair.'] },
      ] },
      'She’s back on her cushion by the spring, with a stick, and she hits people with it.',
    ],
  },
  {
    id: 'khan.post.c.wedding', trigger: 'turn', group: 'kPost', priority: 30, chance: 0.35, when: { all: [CHURCH, { month: [4, 5, 6, 10] }] },
    title: 'SEVEN GUESTS', sub: 'The church in Fuchū',
    beats: [
      'There’s a couple who want to get married here. They’re both about sixty. He drives the number nine bus, and she’s been getting on it for eleven years.',
      'There hasn’t been a wedding in this church since 1988. The priestess has to look it up.',
      'They’ve got seven guests and no music. All of them look at you.',
      { prompt: 'You have your drum on already.', choice: [
        { text: 'Play them the steppe wedding, all of it.', do: { m: { stress: -10, heresy: -2, energy: -4 }, mood: 1 },
          then: ['It’s forty minutes long. It has a part where you pretend to steal the bride, so you do. You run around the block with her over your shoulder, and she’s screaming with laughter, and he’s running after you in his good shoes, and there’s a policeman.', 'When you bring her back in he’s crying. He holds on to her face.', '“Eleven years,” he keeps saying. “I used to wait for you. I used to be late on purpose.”'] },
        { text: 'Sing something short, and quietly.', do: { m: { stress: -8, heresy: 1 }, bond: { priestess: 4 } },
          then: ['You sing them the one that Emee sings when she’s milking. It isn’t about the goddesses. It’s only about a man who’s got a brown goat and a wife.', 'You get most of it right. The priestess is wiping her glasses on her sleeve. She does it for the rest of the song.'] },
      ] },
      'They send the church a cake the size of a tire. The groom lets you ride for free.',
      'You think about it at night, behind the stove. He’d been late on purpose. He didn’t shout at her even once.',
    ],
  },
  {
    id: 'khan.post.c.fence', trigger: 'turn', group: 'kPost', priority: 33, chance: 0.45, when: { all: [CHURCH, HERS_ALONE, after(2003, 4)] },
    title: 'THE FENCE', sub: 'Tracen Academy, from the road',
    beats: [
      'There’s a place on the north side where you can get your face right up against the wire. You’ve worn the grass away.',
      'The guard knows you. He has a photograph of you in his hut. He comes over with his thermos, and he stands next to you, on his side.',
      'guard: You know I’ve got to ask you to move on.',
      'player: Yes!',
      'guard: Move on, please.',
      'player: No, thank you!',
      'guard: Right you are.',
      'He pours you some tea through a gap in the wire. That’s how you do it now.',
      (ctx) => `It’s twenty past six. ${name(ctx)} comes around the top bend on her own. She’s gotten into the habit of running wide just here, on the far side, as far from the fence as she can get. It costs her two meters a lap.`,
      { choice: [
        { text: 'Tell her so, at the top of your voice.', do: [{ m: { heresy: -4 }, add: { trouble: 3, pushes: 1 } }, { fn: addDrive(5) }, { fn: addStrain(7) }],
          then: ['player: TWO METERS! YOU ARE GIVING AWAY TWO METERS BECAUSE YOU ARE FRIGHTENED OF A FENCE!', 'The guard’s spilled his tea.', 'She comes around again. She doesn’t go wide. She comes right down the rail, a hand’s width from the wire, with her teeth showing, and the wind of it moves your hair.'] },
        { text: 'Bless her quietly, and go to work.', do: [{ m: { heresy: 2, stress: -2 } }, { fn: addStrain(-4) }],
          then: ['You do it under your breath. The guard takes his cap off for it.', 'guard: My daughter’s fast.', 'player: How old is she?', 'guard: She’s nine.', 'He looks at you, and he puts his cap back on, and he goes back to his hut.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.c.sermon', trigger: 'turn', group: 'kPost', priority: 30, chance: 0.4, when: { all: [CHURCH, POST, { month: [6, 7, 8, 9] }] },
    title: 'THE PRIESTESS HAS A COLD', sub: 'The church in Fuchū · Sunday',
    beats: [
      'The priestess has lost her voice. She holds up a piece of paper. It says, “You do it. TWENTY MINUTES. NO HOOKS.”',
      'You’ve waited for this your entire life!',
      'You stand up there in the good shawl, and it comes down over your hands. There are fourteen people here today. You can see all of their faces, because it’s so small.',
      'You had it ready. It’s about hate, and what it’s for. You’ve been writing it since you were nine.',
      { if: LOST, then: ['You open your mouth to tell them what it’s for, and all you’ve got in there is her name. You shut it again.'] },
      { prompt: 'One of the old women gives you a thumbs-up.', choice: [
        { text: 'Preach it.', check: { stat: 'charisma', dc: 460 },
          pass: ['You tell them that love’s a warm bath, and nobody ever ran anywhere to get out of one. You tell them that somebody has to be the cold water. You’re so good at it. You can feel them coming with you, all of them, a bit at a time.', 'There’s a man in the third row that you don’t know. He’s nodding. He goes on nodding. Afterwards he shakes your hand, and he says that he’s going to go home and tell his son.', 'You didn’t ask him what.', { do: { stats: { charisma: 8 }, m: { heresy: -7 }, add: { heard: 6 } } }],
          fail: ['You tell them that love’s a warm bath. You lose your place. You say that somebody has to be the cold water, and one of the old women says, “What for, dear?”', 'She really wants to know. You look down at your notes for what for.', { do: { stats: { charisma: 5 }, m: { heresy: -2, stress: 6 }, add: { heard: 1 } } }] },
        { text: 'Tell them about Emee instead.', do: { m: { heresy: 2, stress: -8 }, stats: { charisma: 5 }, bond: { priestess: 5 } },
          then: ['You don’t know why. You tell them how she warms your boots on the stove pipe. You tell them that she’s never once said that she loves you, and that she stood out in the snow for four hours to get you on the telephone.', 'It only takes you six minutes. You don’t know how to end it, so you say, “That’s all,” and you sit down.', 'It’s quiet for a while, and then they all go and find their handkerchiefs. The priestess has written something on her paper. She holds it up at the back. It says, “MORE.”'] },
      ] },
    ],
  },
  {
    id: 'khan.post.c.next', trigger: 'turn', group: 'kPost', priority: 44, when: { all: [CHURCH, between([2005, 19], [2005, 21])] },
    title: 'THE GOOD ROOM', sub: 'The church in Fuchū · the vestry',
    beats: [
      'The priestess has cleared out the vestry. She’s had the hymn books in there since before you were born. She’s painted it, too. She has yellow on her glasses.',
      'priestess: It’s for you. It’s got a window. You can’t live behind a stove when you’re twenty.',
      'It’s a small room, and it smells of paint. There’s a bed in it. There’s a shelf, and she’s put it at the right height for the three of them. She’s measured.',
      'priestess: It won’t be dry until about New Year. The heater’s coming on the tenth of January. I’ve paid for it, so you’re going to have to put up with it.',
      'You’re standing in the door. You can’t make your feet go in.',
      'priestess: Don’t you like it?',
      { choice: [
        { text: '“It’s the most beautiful room I’ve ever seen.”', do: { flags: { post_kept: true }, m: { stress: 6, heresy: 3 }, bond: { priestess: 6 } },
          then: ['She’s so pleased that she has to go and look at the baseboard.', 'You go in after she’s gone, and you put your hand on the wall. It’s still wet. You’ve left a print in it, all five fingers, down near the bed.'] },
        { text: '“You should give it to somebody.”', do: { m: { stress: 4, heresy: -3 }, bond: { priestess: 2 } },
          then: ['priestess: I am giving it to somebody.', 'player: I mean, for afterward.', 'She has the paintbrush in her hand. She’s put it down on the bed. It’s a new blanket, and she doesn’t notice.', 'priestess: After what, Khan?', 'You tell her that you’re going to be late for the lamps.'] },
      ] },
    ],
  },
];

// ═════════════════════════ THE STEPPE ═════════════════════════
const HOME = [
  {
    id: 'khan.post.s.road', trigger: 'turn', group: 'kPost', priority: 44, when: { all: [STEPPE, before(2005, 3)] },
    title: 'TWENTY-ONE HOURS', sub: 'Ulaanbaatar to Mörön · January 2005',
    beats: [
      'The plane’s four and a half hours, and the van’s twenty-one. It’s a gray Russian one with no heater. There are sixteen people in it, a washing machine, and a man with an accordion.',
      'You talk the entire way. You have three years of it saved up. They can’t believe how you talk. The driver says that he hasn’t heard anybody call it that since his great-aunt.',
      'It breaks down twice. The second time, all of you get out and stamp around in a ring to keep warm, and the accordion man plays, and it’s thirty-six below, and there are so many stars that it makes your teeth hurt.',
      'You’d forgotten. You’d told people about it so often that you’d thought you remembered it.',
      { if: LUFT, then: ['Lüft’s got her scarf up to her eyes. She hasn’t said anything for an hour. She has her head tipped right back.', 'luft: It’s so fucking big.', 'You’re so proud that you could burst.'] },
      { if: { flag: 'zWithKhan' }, then: ['Zange’s holding the accordion man’s hat for him. He gave it to her to hold, and she’s holding it out in front of her with both hands, very level.'] },
      'It’s getting light when they let you off. There isn’t a stop. There’s a pole with a blue scarf on it, and tire marks, and one line of smoke.',
      'There’s somebody standing next to the smoke, very small, in a big coat. She’s been standing there for a while. She has snow on her shoulders.',
      'You run. You’ve run in front of a hundred thousand people. You fall over twice.',
      'player: EMEE!',
      'She takes your face in her hands, and she turns it one way and the other. Her thumbs are like bark. She’s so small! She used to be up here.',
      'emee: Thin.',
      { choice: [
        { text: 'Pick her up.', do: { bond: { emee: 5 }, m: { stress: -18 }, mood: 2 }, then: ['You pick her right up off the ground, coat and all, and she hits you on the head with her ladle until you put her down. She’s laughing. She’s got two teeth.'] },
        { text: 'Kneel, and do it properly.', do: { bond: { emee: 5 }, m: { stress: -15, heresy: -3 }, mood: 1 }, then: ['You get down on both knees in the snow, and you hold up the khadag across your hands. She takes it. She smells the top of your head, on the one side and on the other.', 'emee: Eat.'] },
      ] },
      'There are buuz. She’s made a hundred and ten. You eat until you have to lie down, and you fall asleep with one in your hand.',
    ],
  },
  {
    id: 'khan.post.s.post', trigger: 'turn', group: 'kPost', priority: 40, when: { all: [STEPPE, HERS_ALONE, { notFlag: 'post_wrote' }, { seen: 'khan.post.s.road' }] },
    title: 'POST RESTANTE', sub: 'The post office in Mörön',
    beats: [
      'It’s half a day to the post office, and it’s open on Tuesdays and Fridays. There’s a counter, a stove, and a woman with a stamp. You can hear her from the road.',
      (ctx) => `You ask for paper. You ask for a lot of it. You write “${name(ctx)}” at the top, and you underline it.`,
      'It’s hard to do it from here. You can’t see her face. You used to be able to say half a sentence and watch where it went in.',
      'You try, “You are nothing.” It looks silly. It’s in blue pen, on paper with a flower on it.',
      'You think about her for a good hour. The woman with the stamp feeds the stove. You think about how she stands when she’s tired, with her weight on the left, and that thing she does with her sleeve. You think about what she’s doing right now, this minute, with nobody watching her.',
      { prompt: 'There’s a line behind you. It’s one man, with a parcel of cheese.', choice: [
        { text: 'Write the worst thing you know.', do: [{ m: { heresy: -4, stress: 4, money: -1500 }, flags: { post_wrote: 1 }, add: { pushes: 1, cruelties: 1 } }, { fn: addDrive(7) }, { fn: addStrain(12) }],
          then: ['It’s only one line, when it comes to it. You don’t sign it. She’ll know.', 'The man with the cheese is reading over your shoulder. He can’t read Japanese, but he looks at your face, and he takes a step back.'] },
        { text: 'Write to tell her that she’s slow.', do: [{ m: { heresy: -2, money: -1500 }, flags: { post_wrote: 1 }, add: { pushes: 1 } }, { fn: addDrive(4) }, { fn: addStrain(5) }],
          then: ['You do both sides. You have all of her times from the newspaper, and you go through them one at a time. By the end your hand hurts, and you’ve drawn her a little diagram of her own elbow.'] },
        { text: 'Write to her about the goats.', do: [{ m: { heresy: 4, stress: -8, money: -1500 }, flags: { post_wrote: 1 } }, { fn: addStrain(-6) }],
          then: ['You don’t know how it happens. You start with “You are nothing,” and by the second page it’s about the brown one, and how she got into the flour.', 'You read it through. There’s nothing in there that would make anybody run. You put the stamp on before you can think about it.'] },
      ] },
      'It’ll take three weeks. You stand and watch it go in the sack.',
    ],
  },
  {
    id: 'khan.post.s.reply', trigger: 'turn', group: 'kPost', priority: 41, chance: 0.5, when: { all: [STEPPE, HERS_ALONE, { flag: 'post_wrote' }, { notFlag: 'post_reply' }, after(2005, 6)] },
    title: 'ONE SHEET', sub: 'The ger',
    beats: [
      'There’s a letter. A boy brings it over on a motorbike, inside his shirt. It has a stamp on it with a crane.',
      'You take it around to the back, where the goats are, and you wash your hands before you open it.',
      her({
        luft: ['~ I put your letter in the fridge so I wouldn’t read it again. Then I got hungry. So thanks for that. Stop writing to me. It rained all week and I thought of you, fuck off. L'],
        flight: ['~ Khan. There were four mistakes in your letter. I have enclosed a corrected one. Do not reply to this. Flight.', '~ P.S. How cold is it? I need the figure for something.'],
        flora: ['~ I read it in the greenhouse. I had to sit down. I don’t know what I ever did to you, sweetheart. I’ve gone over and over it. Did I do something? If I did something, I wish you’d tell me what it was. Are you warm enough? F.'],
        caviar: ['~ Hi Khan. I won! I threw up first, but I won. I’m not writing to say thank you. My mum says I should tell you to stop. So, please stop. Sorry. Caviar'],
      }),
      'You read it standing up, and you read it sitting down. You smell it. It smells of Tokyo, that’s all, of trains and laundry soap.',
      'She’s pressed quite hard with the pen. That’s good. That’s what you wanted.',
      { do: { flags: { post_reply: true } } },
      { choice: [
        { text: 'Put it inside the prayer book, and write back.', do: [{ m: { heresy: -4 }, add: { pushes: 1, post_wrote: 1 } }, { fn: addDrive(5) }, { fn: addStrain(6) }], then: ['You write back that night by the stove. It’s so easy, now that you’ve got her voice in your head.', 'Emee watches you do it. She can’t read it.', 'emee: Who’s that for?', 'player: Somebody I love.', 'emee: You’re making a face.'] },
        { text: 'Do as she asks.', do: [{ m: { heresy: 6, stress: 4 } }, { fn: addStrain(-14) }], then: ['You go for the whole month without writing. You go out to the pole on Tuesdays and on Fridays anyway, when the van comes, in case she’s changed her mind.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.dish', trigger: 'turn', group: 'kPost', priority: 36, chance: 0.4, when: { all: [STEPPE, HERS_ALONE, between([2005, 7], [2005, 19]), { seen: 'khan.post.s.road' }] },
    title: 'CHANNEL NINE', sub: 'The neighbors’ ger',
    beats: [
      'The neighbors have a satellite dish, and a car battery to run it off, and on Sundays you can get Japan.',
      'It’s twelve kilometers. You bring curds. There are nineteen people in there by the time it starts, and three babies, and they’ve hung a sheet over the smoke hole so that you can see the picture.',
      (ctx) => `It’s mostly snow. Then somebody holds the wire up, and there’s green, and there’s a line of girls going into the gate, and one of them’s ${name(ctx)}.`,
      'player: That’s HER! In the blue! That’s MINE!',
      'They all want to know which one. They want to know if she’s a cousin.',
      'She looks small. She’s doing the thing with her sleeve. The camera goes right past her.',
      { do: { fn: (ctx) => { ctx.game.state.flags.post_dish = (ctx.game.state.flags.oathRank || 99) <= 12 ? 1 : 0; } }, silent: true },
      { if: { flag: 'post_dish' }, then: [
        'The gates open. She’s fifth, and she’s fourth. The picture goes. All of you scream. Someone hits the battery with a boot, and it comes back, and she’s in front, she’s in front by such a long way that you think that it must be a replay.',
        'You’re on the floor. There’s a grandfather kissing you. You’ve kicked over the milk.',
        'The camera’s on her face now, very close. Everyone’s gone quiet to look.',
        '“Why’s she crying?” says one of the kids.',
        'player: Because she’s happy!',
        'The kid looks at the screen, and at you, and at the screen again.',
      ], else: [
        'The gates open. She’s fifth, and she’s sixth. The picture goes. When they get it back it’s a commercial for noodles.',
        'You wait to see if they’ll say. They show the first three. They don’t say.',
        '“Was she good?” says the neighbor.',
        'player: She will be.',
        'They give you a big bowl of tea, and none of them talk about it. You walk the twelve kilometers home in the dark, working out what to write.',
      ] },
      { choice: [
        { text: 'Pray for her on the way home.', do: { m: { heresy: -4, energy: -6 } }, then: ['You pray all of the way, out loud. There’s a lot of sky for it to get into.'] },
        { text: 'Call her from the wool shop tomorrow.', do: [{ m: { money: -4000, heresy: -2, stress: 3 }, add: { pushes: 1 } }, { fn: addDrive(3) }, { fn: addStrain(4) }], then: ['You get up at four to catch the van. The line’s so bad that you have to shout. You shout for three minutes. When it clears there’s only a man’s voice telling you that the number isn’t in use.', 'She’s changed it. You ask him for the new one.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.comb', trigger: 'turn', group: 'kPost', priority: 32, when: { all: [STEPPE, { month: [4, 5] }] },
    title: 'COMBING', sub: 'The north pasture · spring',
    beats: [
      'It’s combing time. The goats have grown a soft gray coat under the rough one, for the winter, and now it’s coming loose, and you have to comb it out of them before the wind has it.',
      'You tie their feet together, three and one. You lie down on them. You have a comb with bent teeth. It takes an hour a goat, and you have sixty.',
      'A man comes in a jeep, and he buys it by the kilo. In Shinjuku they sell it in a glass case with a light on it. He pays you enough for flour, and candles, and Emee’s tablets.',
      'By the second week your hands have split open. There’s grease up to your armpits. You smell so bad that the dog won’t sleep on your feet.',
      'You haven’t thought about the world rankings since Thursday.',
      'You sit up when you notice it. You’ve got a goat in your lap, and she’s looking at you with her stupid sideways eyes.',
      { choice: [
        { text: 'Do some extra prayers, quickly.', eejee: 'byerley', words: ['Four days.', 'You forgot her.', 'Up. On your knees.'], do: { m: { heresy: -5, energy: -10, money: 24000 } }, then: ['You do them on the spot, with your hands stinking. You do Thursday’s, and Friday’s, and both of the weekend’s. The goat gets up and goes off half combed.'] },
        { text: 'Finish the goat.', do: { m: { heresy: 4, stress: -14, money: 32000 }, stats: { strength: 5 }, mood: 1 }, then: ['You finish the goat. You do four more before the light goes.', 'You sleep for ten hours, and you don’t remember one thing about it.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.north', trigger: 'turn', group: 'kPost', priority: 28, chance: 0.4, when: { all: [STEPPE, { month: [6, 7, 8, 9] }] },
    title: 'THE NORTH ROAD', sub: 'The pole with the blue scarf',
    beats: [
      'There’s a truck stopped at the pole. The driver has his head under the hood, and you hold the lamp for him.',
      'It’s only the fan belt. You have a stocking that’ll do. He’s so grateful that he offers you a ride. He’s going up north, past the river. He’s got wool to pick up.',
      '“There’s good grass up there now,” he says. “It used to be a village. You wouldn’t know it.”',
      'player: No, thank you.',
      '“I’ll have you back by dark.”',
      'player: No.',
      'You’ve still got hold of the lamp. It’s daylight. You’ve been holding it up over nothing for some time.',
      'eejee: ...',
      'They’re behind you. They’ve gone right around behind you, on the side that’s away from the road.',
      'He says suit yourself. You watch the dust until it’s over the hill, and then you walk home, and you scrub the pots.',
      'Emee’s seen the truck. She looks at which way the dust’s gone. She puts her hand flat on the middle of your back for a moment on her way past.',
      { do: { m: { stress: 7, heresy: 2 }, bond: { emee: 3 } } },
    ],
  },
  {
    id: 'khan.post.s.wrestle', trigger: 'turn', group: 'kPost', priority: 38, when: { all: [STEPPE, { calYear: 2005 }, { turn: [12, 13] }, { not: LUFT }] },
    title: 'THE OPEN JACKET', sub: 'The summer festival, Mörön · July',
    beats: [
      'It’s Naadam! There’s wrestling, and archery, and the children’s race. There’s a man selling melons from the back of a truck. You’ve spent all of your money by ten o’clock.',
      'The wrestlers come out with their arms spread, like eagles. They have tiny red pants, big boots, and a jacket that’s only sleeves. It’s open all down the front.',
      'There’s a story about that. There was a stranger once who threw all of the men. He threw them one after another, and nobody knew his name. When his jacket came open, he was a woman.',
      'So now the front has to be open, and they check.',
      'You’ve been telling that story to people in Tokyo for three years as if it was a funny one.',
      { prompt: 'There’s a gap in the third row. They’re one short.', choice: [
        { text: 'Borrow somebody’s jacket and get in line.', check: { stat: 'strength', dc: 430 },
          pass: ['You’ve tied a scarf around your chest, and you’ve put your cap down over your ears. You get as far as the second round. You throw a tax inspector.', 'Then the cap comes off.', 'There’s a silence. You’ve never heard three thousand people do that. Then an old man in the front row starts to laugh, and he laughs until his hat falls in his tea, and it goes all around the ring.', 'They throw you out. The tax inspector walks under your arm on your way to the gate. That’s the rule.', { do: { stats: { strength: 8 }, m: { stress: -14, standing: 3, renown: 40 }, mood: 2 } }],
          fail: ['You’ve tied a scarf around your chest, and you’ve put your cap down over your ears. The first man picks you up by your belt, and he looks at you.', '“You’re Emee’s girl,” he says.', 'He puts you down very gently on your backside. He walks you off with his hand on your shoulder, and he buys you a melon.', { do: { stats: { strength: 4 }, m: { stress: -8 }, mood: 1 } }] },
        { text: 'Take the little girls behind the melon truck and teach them.', do: { m: { stress: -12, energy: -6 }, stats: { charisma: 5 }, mood: 1 },
          then: ['There are eleven of them. You show them the hold, and the trip, and the hip. You show them the eagle.', 'By the afternoon they’re throwing each other all over the grass, with their hair full of melon seeds. One of them’s much quicker than the rest. You see it. You don’t say anything to her about it. You tell her that she’s terrific.'] },
        { text: 'Go and sit with Emee.', do: { bond: { emee: 5 }, m: { stress: -10 } },
          then: ['She’s got a good spot, on a box, by the finish. The children are coming in from the long race, over the hill, all dust and elbows. She has two teeth, and she’s using both of them on a melon.', 'emee: You ran that.', 'player: I was seventh!', 'emee: You were crying.', 'You’d forgotten that. When you tell people about that race, you tell them about the tooth.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.storm', trigger: 'turn', group: 'kPost', priority: 34, chance: 0.5, when: { all: [STEPPE, { month: [2, 3, 11] }] },
    title: 'ROPES', sub: 'The ger · night',
    beats: [
      'The wind gets up at midnight, and by one o’clock the stove’s walking.',
      'You’re out of bed before you’re awake. There’s a rope that hangs down in the middle, from the crown, for nights like this. You take hold of it, and you sit down on the floor, and you put all of your weight on it.',
      'The roof lifts. It lifts you with it, right up onto your toes, and it puts you down again. The poles are screaming.',
      'Emee has the other end. She’s sitting on the chest with the rope around her fist, and she’s got her eyes shut, and she’s chewing on something.',
      { if: LUFT, then: ['Lüft has her arms around your middle. She has no earplugs in, and she’s shaking. She doesn’t let go of you.', 'luft: Is this normal?!', 'player: YES!'] },
      { if: { flag: 'zWithKhan' }, then: ['Zange’s lying flat across the door, because the door was moving. Nobody told her to.'] },
      'The goats are out there. You can hear them, and then you can’t.',
      { choice: [
        { text: 'Tie yourself to the rope and go out for them.', check: { stat: 'stamina', dc: 450 },
          pass: ['You can’t see your own hands. You go along on your knees by the smell. You find them jammed up against the sledge in one lump, and you lie down on the outside of it, on the side that the wind’s coming from.', 'It drops at five. You’ve lost two. You’ve got no feeling in your ears, and there’s a kid asleep inside your coat.', { do: { stats: { stamina: 10, willpower: 5 }, m: { energy: -20, stress: -4 }, bond: { emee: 5 } } }],
          fail: ['You can’t see your own hands. The rope runs out before you’ve found them. You stand there at the end of it and you shout, and the wind pushes it straight back into your mouth.', 'You’ve lost seven. In the morning you go and get them on the sledge. The one with the torn ear is there. Her eyes are open, and they’re full of snow.', { do: { stats: { stamina: 5 }, m: { energy: -20, stress: 12 }, bond: { emee: 3 } } }] },
        { text: 'Hold on, and pray.', do: { m: { heresy: -6, energy: -12, stress: 5 } }, then: ['You do all fourteen verses of the long one at the top of your lungs. You can’t hear it. You’re only doing it with your mouth.', 'It drops at five. The roof’s still there. You’ve lost four of the goats, and the skin off both of your palms.', 'emee: Next time, sing after. Pull first.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.kids', trigger: 'turn', group: 'kPost', priority: 30, chance: 0.5, when: { all: [STEPPE, { month: [3, 4] }] },
    title: 'TWO IN THE MORNING', sub: 'The goat shed',
    beats: [
      'The brown one’s in trouble. The kid has a leg back. You have your arm in up to the elbow, and your cheek against her side, and you’re feeling for a knee.',
      'It’s minus twenty. Your arm’s the only warm bit of you.',
      'player: Come on, you stupid, precious thing. Come on. I’ve got you.',
      'You find it. You cup your hand around the little hoof so that it won’t tear her, and you bring it forward, and you wait for her to push.',
      'It comes out all at once, into your lap, gray and wet and flat. It isn’t breathing.',
      'You wipe its nose. You blow in it. You rub it with straw, hard, harder than you’d think, and you swing it by the back legs, and you swear at it, and you call it all of the names that you know.',
      'It sneezes.',
      'You sit there with it inside your del against your skin. You can feel its heart going. The brown one’s trying to lick it through your clothes, and she’s mostly licking you.',
      'You weren’t horrible to it for very long. It was about a minute, and then it was over, and you got to be nice.',
      { choice: [
        { text: 'Name it.', do: { m: { stress: -14, heresy: 1 }, mood: 1, bond: { emee: 2 } }, then: ['You tell Emee in the morning. You’ve called it Tazuna.', 'emee: Goat.', 'player: Tazuna!', 'emee: That one’s a goat, too.'] },
        { text: 'Hold it up to the smoke hole, and give thanks.', do: { m: { stress: -10, heresy: -5 } }, then: ['You hold it up as high as you can. It pees down your sleeve. All of the stars are out.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.photo', trigger: 'turn', group: 'kPost', priority: 24, chance: 0.4, when: { all: [STEPPE, { month: [6, 7, 8] }] },
    title: 'AUTHENTIC', sub: 'The ger · summer',
    beats: [
      'Some tourists have come in a jeep. There are four of them, with hats. The guide says that they’d like to photograph a real nomad.',
      'Emee’s listening to the wrestling on the radio in a Chicago Bulls sweatshirt. She doesn’t get up.',
      '“Could she put on something more traditional?” says the lady with the camera, in English.',
      'player: She made this whole country! She can wear what she likes!',
      'The lady’s very surprised. She asks where you learned your English.',
      { choice: [
        { text: 'Put on the good del, and charge them.', do: { m: { money: 18000, stress: -6 }, stats: { charisma: 4 } }, then: ['You put on the good del, and the hat, and you stand on a rock with a goat on your shoulders looking into the distance. You charge them by the goat.', 'You find out afterward that you had your running shoes on.'] },
        { text: 'Convert them.', do: { m: { heresy: -3 }, add: { heard: 2 }, stats: { charisma: 5 } }, then: ['You give them the First and the Second, and they think it’s part of the tour. They clap. One of them’s crying when they leave. She has your address, and she’s going to write.'] },
        { text: 'Give them tea, and let them go.', do: { m: { stress: -4 }, bond: { emee: 2 } }, then: ['It has salt in it. They all drink it, and they’re all very brave. Emee turns the radio up, and she moves over on the bed so that the lady can sit down.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.shout', trigger: 'turn', group: 'kPost', priority: 33, chance: 0.4, when: { all: [STEPPE, between([2005, 14], [2005, 20])] },
    title: 'WHAT EMEE SAYS', sub: 'The ger · evening',
    beats: [
      'You’re peeling potatoes, and Emee’s mending the bridle for the sledge. It’s been raining since lunch.',
      'emee: You talk in the night.',
      'player: I pray in the night!',
      'emee: No.',
      'She pulls the thread through. She bites it.',
      'emee: You say, “I’ll be good.”',
      'You’ve stopped peeling. There’s a long bit hanging off the knife.',
      'emee: Who wants you to be so good?',
      'It’s more words than she’s used since Sunday.',
      { choice: [
        { text: '“All of them.”', do: { m: { stress: 4, heresy: -2 }, bond: { emee: 3 } }, then: ['She nods. She looks up at the three on the shelf, where your milk is. She looks at them for as long as she’d look at somebody who owed her money.', 'emee: Hm.'] },
        { text: '“You do.”', do: { m: { stress: -5, heresy: 4 }, bond: { emee: 5 } }, then: ['emee: I want potatoes.', 'You start to laugh, and you can’t stop, and your nose is running. She goes on sewing. She’s moved her foot over, though, so that it’s on top of yours.'] },
        { text: 'Peel the potatoes.', do: { m: { stress: 6 } }, then: ['You do all of them. You do some that you didn’t need. She lets you.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.s.del', trigger: 'turn', group: 'kPost', priority: 43, when: { all: [STEPPE, between([2005, 19], [2005, 21])] },
    title: 'A SIZE UP', sub: 'The ger · fall 2005',
    beats: [
      'Emee’s been sewing something, and she puts it under the blanket whenever you come in. You’ve pretended not to see it for a month.',
      'It’s a new del. It’s dark green, and it’s got a sheepskin lining and silver buttons. The buttons are off her own wedding one.',
      'You put it on. It comes down over your hands.',
      'player: It’s too big!',
      'emee: For next winter.',
      'She’s going around you on her knees with pins in her mouth. She’s turning up the hem. She’s left a lot in it, so that it can be let down again, and she shows you, with her finger, where to cut.',
      'emee: And the one after.',
      'You look at the wall over the top of her head. There’s your certificate, and a calendar from the bank. There are only two pages left on it.',
      { choice: [
        { text: 'Stand still for the pins.', do: { m: { stress: 8 }, bond: { emee: 5 } }, then: ['You stand still. It takes her an hour. She pats your hip when it’s time to turn.'] },
        { text: '“Leave the hem, Emee. It’s fine as it is.”', do: { m: { stress: 6, heresy: -3 }, bond: { emee: 1 } }, then: ['She takes the pins out of her mouth. She looks up at you from down there on the floor, with her bad eyes, trying to get you in focus.', 'emee: You’ll grow.', 'player: I’m nineteen!', 'emee: You’ll grow.', 'She does the hem.'] },
      ] },
      { do: { flags: { post_kept: true } } },
    ],
  },
];

// ═════════════════════════ WHEREVER SHE IS ═════════════════════════
const ANYWHERE = [
  {
    id: 'khan.post.spring', trigger: 'turn', group: 'kPost', priority: 39, when: { all: [POST, { turn: 5 }, HERS] },
    title: 'NINE MONTHS', sub: 'Late March 2005',
    beats: [
      { if: STEPPE, then: ['The rankings come on the van with the flour, three weeks old and folded into a hat. You flatten them out on the lid of the stove.'], else: ['The rankings come out on Wednesdays. You’ve been at the news stand since it was dark, and the man lets you cut the string.'] },
      (ctx) => ({ text: `WORLD · ${ctx.game.state.flags.oathRank && ctx.game.state.flags.oathRank < 900 ? `No.${ctx.game.state.flags.oathRank}` : 'UNRANKED'} · ${name(ctx).toUpperCase()}`, style: 'sys' }),
      { if: rank({ lte: 5 }), then: [
        'She has only those few in front of her. You could fit them all in a taxi.',
        'You can’t feel your legs. You sit down right where you are.',
      ], else: [{ if: rank({ lte: 20 }), then: [
        'It’s good. It’s really good. If you’d shown her this three years ago she’d have laughed at you.',
        'It isn’t first. You put your finger on her, and you count up with your other hand, saying their names. There are a lot of names.',
      ], else: [
        'You have to turn over to find her.',
        'You read it with your lips moving. There are nine months left, and you do the division, how many places that is a month. You get it wrong, and you do it again, and you’d liked it better when it was wrong.',
      ] }] },
      'eejee: ..?',
      { choice: [
        { text: '“We must go harder.”', eejee: 'byerley', words: ['Harder.', 'She has room in her.', 'No more mandarins.', 'Nine months.'], do: [{ m: { heresy: -4, stress: 5 } }, { fn: addDrive(4) }, { fn: addStrain(4) }], then: ['You make a list of all the things that you haven’t said to her yet. You’d been saving some of them. You’d thought that you wouldn’t need to.'] },
        { text: '“There’s time.”', do: { m: { stress: -6, heresy: 3 } }, then: ['You fold it up. You say it again on the way home, and at breakfast, and when you’re brushing your teeth.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.summer', trigger: 'turn', group: 'kPost', priority: 39, when: { all: [POST, { turn: 11 }, HERS] },
    title: 'SIX MONTHS', sub: 'Late June 2005',
    beats: [
      'It’s the longest day of the year, or it was last week. It’s half gone.',
      (ctx) => ({ text: `WORLD · ${ctx.game.state.flags.oathRank && ctx.game.state.flags.oathRank < 900 ? `No.${ctx.game.state.flags.oathRank}` : 'UNRANKED'} · ${name(ctx).toUpperCase()}`, style: 'sys' }),
      { if: { all: [oath('luft'), LUFT] }, then: ['Lüft’s asleep on her front with one arm hanging off of the bed. You can count her ribs from here. You do count them. She used to be so soft.'], else: [
        { if: STEPPE, then: ['You haven’t heard her voice since December. You’ve got her handwriting, and you have a photograph out of the paper with a crease through it.', 'You try to think of what her face does when she’s angry. You can’t get the mouth.'],
          else: ['You see her on the platform at Fuchū with her bag. She’s by herself. She’s eating a rice ball, and she’s looking down at the rails, and she has her toes over the yellow line.', 'She steps back when the train comes. You hadn’t been breathing.'] },
      ] },
      'You’ve got six months to make her the best that there’s ever been. You did it to Lady Pastel in eight.',
      { choice: [
        { text: 'Take a week off from her.', do: [{ m: { heresy: 5, stress: -4 } }, { fn: addStrain(-16) }], then: ['You don’t write, or shout, or drum. You sweep things. It’s so quiet. On the sixth day somebody tells you that she’s been singing.'] },
        { text: 'Tell the goddesses that they picked the right one.', do: { m: { heresy: -5 } }, then: ['You tell them for an hour, with your forehead on the floor. You tell them about her shoulders, and her temper. You tell them what she’s like.', 'You realize that you’re asking them to be careful with her.'] },
      ] },
    ],
  },
  {
    // The oath's broken for good, and there's nobody to push.
    id: 'khan.post.empty', trigger: 'turn', group: 'kPost', priority: 41, when: { all: [POST, LOST, { not: { all: [oath('luft'), LUFT] } }, between([2005, 2], [2005, 18])] },
    title: 'HER SHOES', sub: '',
    beats: [
      'You wake up at five, and you play, and there isn’t anybody to be hated by.',
      (ctx) => `You’ve still got ${name(ctx)}’s times on your arm. You’ve gone over them so often that they don’t wash off now. The last one’s from the day before it ended.`,
      { if: STEPPE, then: [{ if: { flag: 'post_wrote' }, then: ['You have a parcel. It’s come all this way. It has no letter in it, only your own letters, all of them, tied up with a shoelace. Two of them haven’t been opened.'], else: ['The newspaper comes on the van with the flour. You look for her in the list out of habit, and you’ve got your finger halfway down it before you remember.'] }],
        else: [{ if: LET_GO, then: ['You let her go. You still look for her in the mornings, and you’ve still got a mandarin in each pocket.'], else: ['They’ve cleaned out her locker. There’s a box by the trash cans with a sweater in it, half a box of Band-Aids, and a pair of racing shoes. They’re worn right down on the outside.'] }] },
      'You do what you always do. You start to look. There has to be another one, with good legs, and something she’s ashamed of. You have until December.',
      { if: STEPPE, then: ['You go to town, and you stand by the school gate. There’s a girl who runs home with her bag bouncing. She’s fast. She’s about nine.'], else: ['There’s a girl on the back straight. She’s fast. She has a brace on her teeth, and she’s singing.'] },
      'You open your mouth.',
      { choice: [
        { text: 'Say it.', eejee: 'darley', words: ['Try this one!', 'There’s still time.', 'She’s quick.', 'Go on, little lamb.'], do: { m: { heresy: -6, stress: 10 }, add: { trouble: 5 } },
          then: ['You say it. It comes out just like it always does. It’s about her teeth.', 'She stops singing. She puts her hand up over her mouth.', 'It isn’t any use. You can see that from here. There isn’t the time to do it properly. You’ve only hurt her.'] },
        { text: 'Shut it again.', do: { m: { heresy: 8, stress: 4 } },
          then: ['She goes by. She waves. You’ve got your teeth in your tongue, and you can taste it.', 'eejee: ..?', 'You tell them that you’re tired. You tell them maybe tomorrow.'] },
      ] },
    ],
  },
  // ── the last December ──
  {
    id: 'khan.post.weeks', trigger: 'turn', group: 'kPost', priority: 47, when: { all: [POST, { turn: 18 }] },
    title: 'THREE MONTHS', sub: 'Early October 2005',
    beats: [
      'You have a calendar with a picture for each month. October’s is a bridge.',
      'You’ve started to do it without noticing. You buy soap, and you think, that’ll see me out. You think it about your shoes, and a jar of ointment, and a book that you’re halfway through.',
      'It isn’t sad. It’s only math. You’d always wondered how much soap you’d need.',
      { if: HERS, then: [(ctx) => ctx.game.state.flags.oathRank && ctx.game.state.flags.oathRank < 900 ? `${name(ctx)} is number ${ctx.game.state.flags.oathRank}.` : `${name(ctx)} isn’t even on the list.`, 'She has three races left this year, perhaps four. You’ve written them on the back of October.'] },
      { if: LOST, then: ['You haven’t got anything to write on the back of it.'] },
      { if: LOVER, then: [(ctx) => `${lover(ctx)} asks what you’re counting.`, 'player: Nothing!', 'You’ve never been any good at that word.'] },
      'eejee: ...',
      { if: CHURCH, then: ['Eejee’s been staying close. They’re at the window when you wake up, and they come right up to the edge of the step for you. They’d like you not to worry.'], else: ['Eejee’s been staying close. They’re there when you wake up now, and they’re there when you’re washing. They’re very warm. They’d like you not to worry.'] },
      { choice: [
        { text: '“What happens in January?”', do: { m: { stress: 8, heresy: 4 }, bond: { eejee: -2 } }, then: ['eejee: ...', 'You wait for the rest of it. You’ve asked them a thousand things, and they’ve always wanted something.', 'They go and wait by the door.'] },
        { text: '“I am not worried!”', do: { m: { heresy: -4, stress: 2 }, bond: { eejee: 3 } }, then: ['eejee: ..!', 'You say it again in the bath. It’s got a nice echo.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.owed', trigger: 'turn', group: 'kPost', priority: 46, when: { all: [POST, { turn: 20 }, { money: { gte: 3000 } }] },
    title: 'FOUR HUNDRED YEN', sub: 'Early November 2005',
    beats: [
      'You go through your prayer book from the front, and you write down on a separate sheet who you owe.',
      'It isn’t much. There’s ¥400 for an umbrella, from 2002. There’s a library book with a page that you wrote on. There’s ¥120 for a melon bread.',
      { if: STEPPE, then: ['You do it by mail. You put the coins in little twists of paper, and you write the name on each one, and what it was for. The woman with the stamp weighs them. She wants to know who’s died.'],
        else: ['You do it in one afternoon, on foot. The girl with the umbrella works in a bank now. She has a lanyard. You go up to her window and you count out four hundred-yen coins.', '“What’s this?” she says.', 'player: You lent me your umbrella! It was raining!', 'She has no idea what you’re talking about. Then she does. Her face goes strange.', '“Khan? That was three years ago. Are you all right?”', 'player: I am very well! Now we’re even!'] },
      'You cross them off. It’s a lovely feeling. It’s like when you’ve cleaned a room, and you stand in the door of it and don’t want to walk on the floor.',
      { if: SWORN, then: ['There’s one name left at the bottom. You can’t think what you’d put in the paper for that one.'] },
      { if: LOST, then: ['There’s one name left at the bottom. You look at it for a long time. You turn the sheet over.'] },
      { do: { m: { money: -1800, stress: -5, heresy: -3 } } },
    ],
  },
  {
    id: 'khan.post.whose', trigger: 'turn', group: 'kPost', priority: 48, when: { all: [POST, { turn: 22 }] },
    title: 'WHOSE IS WHOSE', sub: 'Early December 2005',
    beats: [
      { if: { flag: 'life_labels' }, then: ['There’s about a meter of tape left in the label maker. It’s the blue. You sit down on the floor with everything that you own.'], else: ['You’ve got some paper and some string. You sit down on the floor with everything that you own.'] },
      'It’s only tidy. If something has a name on it then it won’t get lost.',
      'The boots are for the priestess. She has the same feet. The big pot’s Emee’s, it always was. The prayer book can go to Red Desire, because she’ll like the pictures.',
      { if: BOTH, then: ['You’ve done one that says LÜFT and one that says ZANGE, and you can’t decide what to put them on. They’re stuck to your thumbs.', 'luft: What are you doing?', 'They’re both in the door with their coats half off. Lüft looks at the boots, and the pot. She looks at your thumbs.', 'player: It’s only tidy!', 'luft: No, it’s not. Fuck. Stop it. Khan, stop.', 'zange: Which thing is for me?', 'player: The drum. I’d like you to have it.', 'zange: No.', 'She puts the drum back on its nail, and she stands in front of it. Lüft sits down on top of the rest of it, right on top of the pot, and she holds on to both of your wrists.'],
        else: [{ if: LUFT, then: ['You do one that says LÜFT, and you can’t decide what to put it on. You’ve got it stuck to your thumb.', 'luft: What are you doing?', 'She’s in the door with her coat half off. She looks at the boots, and the pot. She looks at your thumb.', 'luft: Why are you doing that?', 'player: It’s only tidy!', 'luft: No, it’s not. Fuck. Stop it. Khan, stop.', 'She sits down on top of the lot of it, right on top of the pot, and she holds on to your wrist.'],
        else: [{ if: ZANGE, then: ['Zange picks up the string to help. She reads the labels. She’s getting very good at reading.', 'zange: This says Zange.', 'player: That’s for you.', 'zange: It is yours. It is your drum.', 'player: Yes. I’d like you to have it.', 'zange: No.', 'She’s so quick with it. It took you a year to teach her that. She puts the drum back on its nail, and she stands in front of it.'],
          else: [{ if: STEPPE, then: ['Emee’s watching you from the bed. She doesn’t say anything. She gets up, and it takes her a while. She takes the label off the pot, and she puts it in the stove.'], else: [{ if: CHURCH, then: ['There’s somebody in the door. It’s only one of the old women. She has a leek in her hand, and she looks at the piles for a long time.', 'pilgrim: Are you going somewhere, dear?', 'player: No!', 'She puts the leek down on top of the boots. She sits on your bed. She doesn’t go home until it’s dark.'],
            else: ['There’s a first-year in the door. They don’t usually come any closer than that. She looks at the piles for a long time.', '“Are you moving out, senpai?”', 'player: No!', 'She comes in. She sits down on your bed, and she doesn’t go until it’s dark.'] }] }] }] }] },
      { prompt: 'There’s a bit of tape left.', choice: [
        { text: 'Take the labels off again.', do: { flags: { post_kept: true }, m: { heresy: 6, stress: -4 } }, then: ['They come off, mostly. They leave a sticky patch. You put the boots back on, because it’s cold, and you need them.'] },
        { text: 'Finish.', eejee: 'godolphin', words: ['All tidy.', 'You’re nearly home.', 'What a good girl.', 'Just the drum.'], do: { m: { heresy: -5, stress: 6 } }, then: ['It takes you until midnight. You have it all in rows.', 'The last bit of tape’s too short for a name. You print one letter on it, a K, and you stick it on the inside of your own wrist. You don’t know what that’s for.'] },
      ] },
    ],
  },
  {
    // What she thinks happens if it doesn't come off, and somebody asks her.
    id: 'khan.post.asked', trigger: 'turn', group: 'kPost', priority: 40, when: { all: [POST, HERS_ALONE, { turn: 21 }, { not: STEPPE }] },
    title: 'WHAT IF I DON’T', sub: 'Late November 2005',
    beats: [
      (ctx) => `${name(ctx)}’s waiting for you. She’s outside the church, on the wall, with her hood up. She’s never come to you before.`,
      'She doesn’t get up. She’s looking at her shoes.',
      her({
        luft: ['luft: People say you’ve got a date. Like a deadline.', 'player: Yes.', 'luft: So what if I don’t? What if I’m third? What happens to me?'],
        flight: ['flight: I’ve been doing the arithmetic. I can’t get there by the thirty-first. I’ve tried it six ways.', 'player: You must!', 'flight: And if I do not? What is it that happens to me?'],
        flora: ['flora: I’m so tired, Khan. I just need to know. What happens to me, if I’m not first?'],
        caviar: ['caviar: Um. Can I ask you something? What happens if I’m not first? To me?', 'Her teeth are chattering.'],
      }),
      'You’ve never thought about it.',
      'player: Nothing.',
      'player: Nothing happens to you.',
      'She looks up at you for the first time.',
      her({
        luft: ['luft: Then who does it happen to?'],
        flight: ['flight: Then what is it all FOR?!', 'It echoes down the street. She puts her hand on the wall.', 'flight: Who does it happen to?'],
        flora: ['flora: Oh.', 'She’s gotten there before you have. She always was quick, with people.', 'flora: Oh, Khan. What happens to you?'],
        caviar: ['caviar: Oh! Okay. That’s good. That’s…', 'She stops. She counts something up on her fingers.', 'caviar: What happens to you?'],
      }),
      { prompt: 'It’s started to rain.', choice: [
        { text: '“Run, and we won’t have to find out!”', do: [{ m: { heresy: -4, stress: 6 }, add: { pushes: 1 } }, { fn: addDrive(8) }, { fn: addStrain(6) }],
          then: ['You say it at full volume, with your arms out. She gets down off the wall, and she goes. She’s running before she’s gotten to the corner.', 'You don’t know if that was hate. It looked like something else. It doesn’t matter, if it’s fast.'] },
        { text: '“I don’t know.”', do: [{ m: { heresy: 6, stress: 4 } }, { fn: addStrain(-6) }],
          then: ['You haven’t said that out loud since long division.', 'She moves over on the wall. There’s a dry bit next to her. You look at it, and neither of you says anything, and then you go and sit down on it.', 'You stay there until it’s dark. You don’t talk about running. When she leaves she says goodnight, and she seems surprised about it, too.'] },
      ] },
    ],
  },
  {
    // The same question, from the steppe.
    id: 'khan.post.asked.steppe', trigger: 'turn', group: 'kPost', priority: 40, when: { all: [STEPPE, POST, HERS_ALONE, { turn: 21 }] },
    title: 'LONG DISTANCE', sub: 'The wool shop in Mörön · Late November 2005',
    beats: [
      'The boy on the motorbike says there’s going to be a telephone call for you, at the wool shop, at six. He doesn’t know who from. They’re paying for it.',
      'You stand next to the telephone for an hour with your hat in your hands. There are four people in there buying wool very slowly.',
      'It rings.',
      (ctx) => `It’s ${name(ctx)}. There’s a hiss on the line, and you hear her breathing before you hear her.`,
      her({
        luft: ['luft: I got the number off Flora. Don’t say anything. I just want to ask you one thing.', 'luft: What happens if I don’t make it? By New Year’s. What happens to you?'],
        flight: ['flight: This is costing me nine hundred yen a minute, so be quiet!', 'flight: I can’t get there by the thirty-first. I’ve tried it six ways. What is it that happens to you?'],
        flora: ['flora: Hello, sweetheart. Is it very cold?', 'flora: You put a date in your last letter. I’ve been thinking about it all week, I couldn’t sleep. What happens to you, Khan? On the date?'],
        caviar: ['caviar: H-Hi. It’s me. I’m using all my coins.', 'caviar: You keep writing about December. What happens in December? Is it something bad? For you?'],
      }),
      'You look at the shelf. There’s soap, and candles, and a tin of pineapple that’s been there since you were ten.',
      { prompt: 'The people with the wool have stopped pretending.', choice: [
        { text: '“Hang up and train!”', do: [{ m: { heresy: -4, stress: 6 }, add: { pushes: 1 } }, { fn: addDrive(6) }, { fn: addStrain(4) }], then: ['You shout it. There’s the hiss, and there’s the breathing.', 'Then she’s gone, and you’re holding on to it with both hands. The shopkeeper takes it from you after a while, and he hangs it up.'] },
        { text: '“I don’t know.”', do: [{ m: { heresy: 6, stress: -2 } }, { fn: addStrain(-6) }], then: ['There’s a long, long hiss. You think that you’ve lost her.', '“Okay,” she says.', 'She doesn’t hang up. Neither do you. You listen to each other’s lines until her money runs out.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.last', at: { calYear: 2005, turn: 23 }, priority: 50, when: { phase: 'post' },
    title: 'LATE DECEMBER', sub: 'Five in the morning',
    beats: [
      'You wake up before the drum. You lie there and listen to it being dark.',
      { if: STEPPE, then: ['Emee’s breathing on the other side of the stove. The dog’s on your feet. There’s a bit of blue in the smoke hole.'],
        else: [{ if: CHURCH, then: ['The stove’s ticking. The three of them are up there, with the light from the street on the sides of their faces.'], else: ['The pipes are knocking. There’s a girl laughing in her sleep, two doors along.'] }] },
      { if: LOVER, then: [(ctx) => `${lover(ctx)} has hold of a handful of your nightshirt. She does it when she’s asleep. You undo her fingers one at a time, and you put the corner of the pillow in there.`] },
      'You put the milk out. You light the incense, and it takes on the first match.',
      'You do the prayer, all four verses. You’ve said it every morning since you were six. You’ve never once gotten to the end of it without thinking about breakfast.',
      { if: { all: [HERS, { fn: (ctx) => (ctx.game.state.flags.oathRank || 999) < 900 }] }, then: [(ctx) => `${name(ctx)}’s number ${ctx.game.state.flags.oathRank}. You say her name in the place where the names go.`], else: [{ if: { flag: 'oath' }, then: ['You say her name in the place where the names go.'] }] },
      'eejee: ...',
      { if: CHURCH, then: ['They’re out on the step. Their light’s coming in under the door, and it’s so bright that you can see the grain in the floor.'], else: ['They’re so bright that you can see the grain in the floor.'] },
      { choice: [
        { text: 'Play it loud.', do: { m: { heresy: -5, stress: -5 } }, then: ['You hit it so hard that the bowl jumps. You give them everything that you’ve got, right to the end.', 'Then you hang it up, and you go and run.'] },
        { text: 'Play it softly.', do: { m: { heresy: -2, stress: -8 } }, then: ['You play it with your fingertips. You go slowly. It’s such a nice tune, when you listen to it.', 'Then you hang it up, and you go and run.'] },
        { text: 'Go back to bed.', if: { any: [LOVER, { flag: 'post_kept' }] }, do: { m: { heresy: 6, stress: -14, energy: 10 } }, then: ['You’ve never done that. You put the drum down on the floor, and you get back in under the blankets, where it’s still warm.', 'eejee: ..?', 'You tell them five more minutes. It gets light without you.'] },
      ] },
    ],
  },
];

// ═════════════════════════ EMEE ═════════════════════════
// She can only be visited on the steppe.
const EMEE = [
  {
    id: 'khan.post.emee.teeth', pool: 'social:emee', once: true, priority: 1, when: STEPPE,
    title: 'THE PHOTOGRAPH', beats: [
      'Emee keeps her photographs in a cookie tin. She has nine.',
      'There’s you at the airport, with a label around your neck. There’s you with a goat. There’s one of a girl of about seventeen with braids, on a tractor, laughing with her head thrown back.',
      'player: Who’s that?',
      'emee: Me.',
      'You hold it up next to her. She has her lips folded in, and she’s looking at the stove. She was so beautiful! She had such enormous arms.',
      'player: Who were you laughing at?',
      'emee: The man with the camera.',
      'She takes it back. She has a look at it herself, a proper one, at the end of her arm.',
      'emee: He fell in the ditch.',
      { do: { bond: { emee: 4 }, m: { stress: -6 } } },
    ],
  },
  {
    id: 'khan.post.emee.eyes', pool: 'social:emee', once: true, priority: 1, when: STEPPE,
    title: 'THREADING', beats: [
      'Emee wants you to thread her needles. She’s got thirty of them, and she wants the lot done, so that she’ll have some for when you’re out.',
      'You sit in the door where the light is and you do them, and you stick them in a row in a piece of felt. Black, black, white, black.',
      'player: How long haven’t you been able to see it?',
      'emee: Two winters.',
      'player: You didn’t say so on the telephone!',
      'emee: You didn’t ask. You talked about girls.',
      { choice: [
        { text: '“I’m asking now.”', do: { bond: { emee: 6 }, m: { heresy: 2 } }, then: ['She holds up her hand and counts them off. Her eyes. Her back. Her left ear. The tooth. She doesn’t complain about them, she’s only going through the list.', 'She gets to the end of her fingers, and she uses one of yours.'] },
        { text: 'Do sixty.', do: { bond: { emee: 4 }, m: { stress: -4 } }, then: ['You do sixty. It takes you until it’s too dark to see. You’ve stuck them in the shape of a goat.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.emee.airag', pool: 'social:emee', once: false, cooldown: 8, priority: 1, when: STEPPE, card: false,
    title: 'CURDS', beats: [
      { random: [
        ['You and Emee put the curds out on the roof to dry. You go up, because she can’t now. She stands at the bottom and points at the places that you’ve missed.'],
        ['You sing to Emee while she’s churning. She makes you do the second line again. She makes you do it nine times. At the end she says “Hm,” and that’s the one that means good.'],
        ['Emee wins at knucklebones. She’s won fourteen games in a row. You don’t know how, because she can’t see them.', { do: { m: { stress: -4 } } }],
        ['You brush the dog together, one side each. The dog can’t believe his luck.'],
        ['You tell Emee about long division. She listens to all of it. She says that when she has ten goats and three children, she just gives them to the one who’s good with goats.'],
      ] },
      { do: { bond: { emee: 2 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'khan.post.emee.rival', pool: 'social:emee', once: true, priority: 2, when: { all: [STEPPE, HERS_ALONE, { flag: 'post_wrote' }] },
    title: 'WHAT’S SHE LIKE', beats: [
      'emee: This girl you write to.',
      'player: Yes?',
      'emee: What’s she like?',
      'You have your mouth open to tell her. You’ve got all of it ready, her stride, and her last three furlongs.',
      'player: She hums when she’s by herself. She thinks that nobody can hear it.',
      'You hear yourself say it. You go on.',
      her({
        luft: ['player: She writes in a book, and she puts it under her mattress. She’s frightened of being by herself, but she always sits by herself.'],
        flight: ['player: She puts her tongue between her teeth when she’s working something out, and she forgets to have her dinner. She’s frightened that people are going to get bored of her.'],
        flora: ['player: She always gets two lunches, so that there’s one for somebody. She’s so tired, and she says that she isn’t.'],
        caviar: ['player: She sleeps with a lamp on, and she rings her mum at nine. She can’t say no to dogs.'],
      }),
      'Emee nods along to it. She’s shelling nuts.',
      'emee: She sounds nice.',
      'player: She is!',
      'emee: Do you tell her?',
      { choice: [
        { text: '“That isn’t how it works, Emee.”', do: { m: { heresy: -3, stress: 5 }, bond: { emee: 2 } }, then: ['emee: Hm.', 'It’s the other “Hm.” She pushes the nuts over to your side.'] },
        { text: 'Write it down, and send it.', do: [{ m: { heresy: 5, stress: -5 }, bond: { emee: 4 } }, { fn: addStrain(-12) }], then: ['You write down about the humming. You don’t put any more than that. It looks so short.', 'She doesn’t write back to that one, but it isn’t returned either.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.emee.church', pool: 'social:emee', once: true, priority: 1, when: STEPPE,
    title: 'WHY SHE STOPPED', beats: [
      'Emee doesn’t pray out loud. She moves her lips, and she’s done in about the time that it takes to boil an egg.',
      'You do an hour and a half. She sits with you for it with her hands in her sleeves. Usually she’s asleep by the end.',
      'player: Do you ever ask them for anything?',
      'emee: No.',
      'player: Why not?!',
      'She picks some fluff off of your collar.',
      'emee: I asked once. I got you.',
      { do: { bond: { emee: 5 }, m: { stress: -8, heresy: 1 } } },
      'She gets up to see to the stove. You have twenty minutes of prayers left, and you can’t remember which one you were on.',
    ],
  },
  {
    id: 'khan.post.emee.eve', pool: 'evening:emee', once: false, cooldown: 6, priority: 1, when: STEPPE, card: false,
    title: 'THE STOVE', beats: [
      { random: [
        ['There’s a play on the radio about a doctor in Ulaanbaatar who’s in love with a married woman. Emee’s heard it before. She tells you what’s going to happen just before it does.', 'emee: He’s going to cry now.'],
        ['You wash Emee’s feet for her. They’re all knuckle. She tells you to stop fussing, and she puts the other one in.'],
        ['Emee’s teaching you to make boots. You’ve stuck yourself nineteen times. She holds up the one that you’ve finished, and she turns it around, and she asks you which way the leg goes in.'],
        ['You play the drum for her, not a prayer, only a tune. She taps along on the pot with a spoon. The neighbor’s dog starts to howl, and she says that it’s the best singer in the family.', { do: { mood: 1 } }],
      ] },
      { do: { bond: { emee: 3 }, m: { stress: -8 } } },
    ],
  },
  {
    id: 'khan.post.emee.eve.years', pool: 'evening:emee', once: true, priority: 2, when: { all: [STEPPE, after(2005, 12)] },
    title: 'THE CHEST', beats: [
      'Emee wants to show you where everything is.',
      'She’s got the big chest open. The money’s in the boot. The papers for the goats are in the tea tin, and the good silver’s sewn into the pillow. She takes out a white dress, and a comb, and she unfolds a sheet with nothing in it.',
      'emee: That’s for me.',
      'player: Emee! You’re not dying!',
      'emee: Not today.',
      'She folds it up again along the same lines. It’s been folded so often that it’s gone thin there.',
      'emee: So you’ll know. After.',
      'You’ve been counting for three years, and you’d never gotten as far as this. You’d always thought that you’d go first.',
      { choice: [
        { text: 'Ask her to show you again.', do: { bond: { emee: 7 }, m: { stress: 6, heresy: 4 }, flags: { post_kept: true } }, then: ['The boot. The tea tin. The pillow. She makes you say them back.', 'emee: Good. Now you can’t go anywhere.'] },
        { text: 'Shut the lid.', do: { bond: { emee: 2 }, m: { stress: 8 } }, then: ['You shut it, and you sit down on top of it. She lets you. She pats the lid next to your leg, twice.'] },
      ] },
    ],
  },
];

// ═════════════════════════ OUT, ON THE STEPPE ═════════════════════════
const AWAY = [
  {
    id: 'khan.post.out.ovoo', pool: 'outing:quiet', priority: 1, cooldown: 8, when: STEPPE,
    title: 'STONES', sub: 'The ovoo on the ridge',
    beats: [
      'There’s an ovoo on the ridge, a big heap of stones with a pole in it, and it’s covered in blue scarves. You walk around it three times and put a stone on.',
      'It isn’t for your goddesses. It’s for the hill. Emee says that you can be polite to a hill.',
      'People have left things for it. There’s a steering wheel, and a crutch, and half a bottle of vodka. There’s a very old running shoe. It’s a child’s size, and you’re almost sure that it’s yours.',
      { choice: [
        { text: 'Put on a stone for her.', do: { m: { stress: -6, heresy: -1 } }, then: ['You find a good one, flat, with a white line through it. You carry it up from the river, and it takes you an hour. It looks just like all of the other ones when you’ve put it down.'] },
        { text: 'Take your shoe back.', do: { m: { stress: -4, heresy: 1 }, mood: 1 }, then: ['It fits on two of your fingers. You make it walk home along the top of the wall.'] },
        { text: 'Sit with your back against it, out of the wind.', do: { m: { stress: -10, energy: 4 } }, then: ['You can see four storms from here, all of them somewhere else.'] },
      ] },
    ],
  },
  {
    id: 'khan.post.out.lake', pool: 'outing:quiet', priority: 1, cooldown: 10, when: STEPPE,
    title: 'THE BLUE LAKE', sub: 'Khövsgöl',
    beats: [
      'A cousin of a cousin’s driving up to the lake, and there’s room on the sacks.',
      { if: { month: [12, 1, 2, 3, 4] }, then: ['It’s frozen a meter thick, and you can see right down into it. There are white cracks going down and down, and it groans. The trucks drive across it in a line with their doors open, in case.'],
        else: ['It’s so clear that you can see your own shadow on the bottom. You put your face in and drink. It hurts all the way down to your stomach.'] },
      { choice: [
        { text: 'Shout into it.', do: { m: { stress: -10 } }, then: ['You lie down on your front and shout all of the names that you have, hers, and theirs, and your own. It’s two hundred and sixty meters deep. It has room.'] },
        { text: 'Run across to the other side.', do: { stats: { stamina: 10 }, m: { energy: -14 } }, then: [{ if: { month: [12, 1, 2, 3, 4] }, then: ['You run on the ice with your arms out. You fall over eleven times. There’s a fisherman with a hole, and he’s been watching you come for forty minutes. He’s got soup.'], else: ['It’s a hundred and thirty kilometers long, so you run along it until you’re sick, and that’s as far as the first bay.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.post.out.track', pool: 'outing:quiet', priority: 1, cooldown: 6, when: STEPPE,
    title: 'NO RAIL', sub: 'The flat, past the river',
    beats: [
      { random: [
        ['You’ve marked out twenty-four hundred meters with goat bones. You run it from the back of a field of nobody. The wind’s against you in the straight, and it’s like leaning on a door.'],
        ['There’s an eagle that’s started to follow you when you run. It isn’t a sign. It thinks that you’re going to scare up a marmot, and you do, and it’s got it before you’ve finished swearing.'],
        ['There are some boys on motorbikes. They race you to the river. You win, because one of them stops to help the other one, and they say that you’re not a normal girl, and you say thank you.', { do: { mood: 1 } }],
      ] },
      { do: { stats: { stamina: 6, speed: 3 }, m: { energy: -8, stress: -4 } } },
    ],
  },
  {
    // The fallback on the steppe: no cooldown.
    id: 'khan.post.out.quiet', pool: 'outing:quiet', priority: 1, weight: 4, card: false, when: STEPPE,
    title: 'OUT', sub: 'The steppe',
    beats: [
      { random: [
        ['You walk until the smoke from the ger is only a thread, and you lie down in the grass. There’s so much sky that you have to hold on.'],
        [{ if: FROZEN, then: ['You go down to the river, and you break the ice, and you wash your hair. By the time you’re home it’s a helmet.', { do: { m: { energy: -2 } } }], else: ['You go down to the river and wash your hair, and you lie on the bank until it’s dry. A goat eats some of it.'] }],
        ['You follow a fox for an hour. It keeps stopping to let you catch up.'],
        ['You dig up wild onions with Eejee. They always know where there’s one. Your pockets stink for a month.', { do: { bond: { eejee: 1 } } }],
      ] },
    ],
  },
  {
    id: 'khan.post.out.market', pool: 'outing:town', priority: 1, cooldown: 7, when: STEPPE,
    title: 'MARKET DAY', sub: 'Mörön',
    beats: [
      'Mörön has a square, a bank, a museum with a stuffed wolf in it, and a market made out of shipping containers. You can get saddles there, and shampoo, and any part of a Russian van.',
      { random: [
        ['A man’s selling DVDs off a blanket. There’s one that says JAPAN RACING BEST 2004. You’re on it for about four seconds, at the back, with your mouth open. You buy both copies.', { do: { m: { money: -1500 }, mood: 1 } }],
        ['You find mandarins. They’re from China, and they’re ¥90 each, and they’re more pith than anything. You buy six. You eat one in the square with your eyes shut.', { do: { m: { money: -540, energy: 3 } } }],
        ['You have your fortune told by a woman with a hundred little stones. She counts them out in heaps on a cloth, and then she sweeps it all together again very fast, and she says that she’s made a mistake, and she won’t take your money.', { do: { m: { stress: 6 } } }],
        ['There’s a new game center. It’s one room behind the bank, and it has a pool table, a punching machine, and no drums. You ask the boy if he’s getting any. He says what would he want drums for.'],
      ] },
      { choice: [
        { text: 'Preach on the steps of the bank.', do: { stats: { charisma: 6 }, m: { heresy: -3 }, add: { heard: 1 } }, then: ['It’s nice to do it in your own language. You’re so much funnier. They bring out chairs.'] },
        { text: 'Get Emee something.', do: { m: { money: -3000, stress: -6 }, bond: { emee: 3 } }, then: ['You get her a pair of glasses off a rack. They’re pink, and they’re plus four. She puts them on, and she looks at you, and she takes hold of your chin.', 'emee: You got old.'] },
      ] },
    ],
  },
  {
    // The fallback in town: no cooldown.
    id: 'khan.post.out.town', pool: 'outing:town', priority: 1, weight: 4, card: false, when: STEPPE,
    title: 'OUT', sub: 'Mörön',
    beats: [
      { random: [
        ['It’s half a day there, and the post office is shut, and it’s half a day back. You had an ice cream.', { if: FROZEN, then: ['It was minus eighteen, and you had to bite it.'], else: ['It was all down your arm before you’d gotten across the square.'] }],
        ['You sit in the café by the square, and you have a coffee, a real one, with foam. They’ve got the news on. There’s been a typhoon in Tokyo. You look for somebody that you know.'],
        ['You meet the boy who used to put frogs in your hood. He’s a policeman now. He has a wife, and he has a mustache. He calls you “ma’am.”'],
      ] },
    ],
  },
  {
    // The fallback at night: no cooldown.
    id: 'khan.post.out.night', pool: 'outing:night', priority: 1, card: false, when: STEPPE,
    title: 'OUT', sub: 'After dark',
    beats: [
      { random: [
        ['There’s a dance at the school. There’s a generator and a boy with two cassettes. You dance with all of the grandfathers in turn, in your boots.'],
        ['You ride over to the neighbors’ on the back of the motorbike. They’re playing cards for matches, and somebody’s uncle’s singing with his throat, two notes at a time, and it makes the cups buzz.'],
        ['You go out to look for a lost kid with a flashlight, and you find him, and you find a wolf that’s found him too. You’re louder than the wolf is.', { do: { stats: { willpower: 4 } } }],
      ] },
      { choice: [
        { text: 'Have what they’re having.', do: { m: { alcohol: 7, stress: -8 } }, then: ['It goes around in a silver bowl, and you’re supposed to flick some at the sky first, with your ring finger. You flick some. You drink the rest.'] },
        { text: 'Stay out until the stars turn over.', do: { m: { stress: -10, energy: -6, heresy: -1 } }, then: ['You walk home on your own. You don’t need a flashlight. You can see your shadow by the stars.'] },
      ] },
    ],
  },
  {
    // The fallback for a shift: no cooldown.
    id: 'khan.post.work.steppe', pool: 'work', priority: 1, card: false, when: STEPPE,
    title: 'A SHIFT', sub: 'Mörön',
    beats: [
      { random: [
        ['You unload the flour truck behind the market. It’s fifty kilos a sack. They pay you in notes that are so old that you can’t read them.'],
        ['You mind a shop for a woman who’s having a baby in the back of it. You sell nine candles and a tire. It’s a girl.', { do: { mood: 1 } }],
        [{ if: FROZEN, then: ['You haul ice for the school. You cut it out of the river in blocks, and you can see little fish in some of them, stopped.'], else: ['You haul water up from the river for the bathhouse, all day, in milk cans. At the end they let you have a bath in some of it.'] }, { do: { stats: { strength: 4 } } }],
      ] },
    ],
  },
];

const CHATTER = {
  emee: [
    'Emee gives you the bowl with the most meat in it. She watches it go in.',
    'You ask Emee how she slept. She says, “Lying down.”',
    'Emee’s telling the weather by her knee. There’s wind coming. You ask your knee, and it says the same.',
    'Emee looks at your running shoes for a long time. She asks what’s wrong with boots.',
    'You read Emee the newspaper. She likes the obituaries. She says “Good” at one of them.',
    'Emee’s got a hen that hates you. She’s called it after you.',
    'You ask Emee if you were a good baby. She says you were loud. You ask her if you were a good girl. She says, “You were loud.”',
    'Emee turns your hand over and looks at your fingertips. She gets out the goose fat, and she does them one at a time.',
    'Emee asks who the money’s for. You tell her that it’s for the goddesses. She wants to know what they need it for.',
    { when: { rstage: 'luft', gte: 3 }, text: 'Emee’s decided that Lüft’s deaf, so she doesn’t talk to her, she only feeds her. Lüft says that it’s the best relationship she’s ever had.' },
    { when: { flag: 'zWithKhan' }, text: 'Emee and Zange sit side by side on the chest and don’t speak for an entire afternoon. They’ve both had a very nice time.' },
    { when: after(2005, 20), text: 'Emee’s started to hold on to your sleeve when you go past. She doesn’t want anything. She lets go after a bit.' },
  ],
  priestess: [
    { when: CHURCH, text: 'The priestess counts the collection plate, and she takes a button out of it. She says that it’s the same button every week.' },
    { when: CHURCH, text: 'The priestess tells you to go out and see some people of your own age. You bring back a man of seventy. She says that isn’t what she meant.' },
  ],
};

export default {
  events: [...LEAVING, ...HAIL, ...FOLLOWING, ...AT_CHURCH, ...HOME, ...ANYWHERE, ...EMEE, ...AWAY],
  chatter: CHATTER,
};
