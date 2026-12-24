// Eureka Lüft as the oath: what Khan does to her, what it does to her, and the days after. The two of them as
// roommates and as a couple are in luft.js.
//
// Flags set here:
//   sore_luft     (if luft.js hasn't) read out of her diary
//   luftShutOut   she's next door in 216, or in the hospital, and won't see you. Cleared by khan.luft.open and
//                 khan.back.luft. After the second break it stays.
//   lu_split      she cut the drum
import { after, before, afterBreak, addStrain } from './mech.js';

const all = (...x) => ({ all: x });
const any = (...x) => ({ any: x });
const not = (x) => ({ not: x });

const SWORN = { flag: 'oath', eq: 'luft' };
const OATH = all(SWORN, { notFlag: 'oathLost' });
const RUNNING = all(OATH, { notFlag: 'oathOut' });
const LOVER = { rstage: 'luft', gte: 3 };
const SINGLE = { rstage: 'luft', lt: 3 };
const PROGRAM = { phase: 'program' };
const POST = { phase: 'post' };
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const JAPAN = not(STEPPE);
const SORE = { flag: 'sore_luft' };
const DEAD = after(2003, 14);          // her stepmother
const LETTER = { seen: 'khan.luft.letter' };
const DRINKS = { flag: 'luftDrinkKnown' };
// The room you both sleep in.
const HOME = any(
  all(PROGRAM, { notFlag: 'dormD' }, { notFlag: 'expelled' }, { notFlag: 'luftShutOut' }),
  all(POST, { flag: 'kHome', eq: 'follow' }, { notFlag: 'dormD' }, { notFlag: 'luftShutOut' }),
);
// Pushing in it, that is. You may have sworn to her that you wouldn't (luft.js khan.luft.both.rule).
const INSIDE = all(HOME, not({ flag: 'lu_rule', eq: 'sworn' }));
// Expelled (it's `post` from then on): the guard has your picture, so you're only on the grounds if you've
// climbed in. You don't go into the buildings.
const OUTSIDE = all(JAPAN, { flag: 'expelled' });
const GROUNDS = all(JAPAN, { notFlag: 'expelled' });

// Where a push happens: any time in Japan (the track counts: see OUTSIDE) · on the grounds, and you're allowed
// to be · in your own room · only while you're not together · only while you are · by letter from the steppe ·
// on the steppe, where she's come to live with you.
const jp = (...beats) => ({ when: JAPAN, beats });
const grounds = (...beats) => ({ when: GROUNDS, beats });
const room = (...beats) => ({ when: INSIDE, beats });
const nice = (...beats) => ({ when: HOME, beats });   // a kindness in the room: the rule's got nothing against it
const apart = (...beats) => ({ when: all(JAPAN, SINGLE), beats });
const CAMPUS = any(all(PROGRAM, { notFlag: 'expelled' }), HOME);
const campus = (...beats) => ({ when: CAMPUS, beats });
const school = (...beats) => ({ when: all(PROGRAM, { notFlag: 'expelled' }), beats });
const lover = (...beats) => ({ when: all(JAPAN, LOVER), beats });
const ger = (...beats) => ({ beats });
const IN_JP = JAPAN;
const BY_POST = all(STEPPE, SINGLE);
const IN_GER = all(STEPPE, LOVER);

// ═════════════════════════ PUSH ═════════════════════════

const OPEN = [
  { when: GROUNDS, text: 'Lüft’s on the outer track at six, by herself, with her earplugs in.' },
  { when: GROUNDS, text: 'You find Lüft behind the weight room, eating an egg sandwich in the only spot where she can’t hear the fans.' },
  { when: GROUNDS, text: 'Lüft’s doing gate practice. She has her shoulders up around her ears before it’s even opened.' },
  { when: all(GROUNDS, PROGRAM), text: 'Lüft has a corner of the canteen to herself, and her back’s against the wall, so that she’ll see you coming.' },
  { when: GROUNDS, text: 'Lüft’s at the far turn, stretching. She sees you, and she stands up very straight.' },
  { when: INSIDE, text: 'Lüft’s on her bed with her chess book. She turns a page when you come in, and then she turns it back.' },
  { when: INSIDE, text: 'Lüft’s polishing her boots. She has the rag around two fingers, and she stops moving it when she hears the door.' },
  { when: GROUNDS, text: 'It’s raining, so Lüft has the hill to herself. She’s been up and down it since breakfast.' },
  { when: OUTSIDE, text: 'They’ve given the guard your photograph, so you go in by the hole in the back fence. Lüft’s on the outer track by herself, with her earplugs in.' },
  { when: OUTSIDE, text: 'You climb over the fence behind the weight room, and you rip your sleeve on it. Lüft’s at the far turn, stretching. She looks at your sleeve, and she stands up very straight.' },
  { when: OUTSIDE, text: 'It’s raining, so the guard’s stayed in his box. You’re through the fence by six. Lüft has the hill to herself, and she thought that she’d have it to herself all day.' },
  { when: all(JAPAN, { rivalry: 'luft', gte: 45 }), text: 'Lüft hears your boots. You can see it go down her back.' },
  { when: all(JAPAN, { rivalry: 'luft', gte: 65 }), text: 'Lüft’s waiting for you. She has her arms folded. “Go on, then,” she says.' },
  { when: all(JAPAN, { rivalry: 'luft', gte: 65 }), text: 'Lüft’s running, and she’s talking to herself. When you get closer, you can hear that it’s you that she’s talking to.' },
  { when: all(JAPAN, LOVER), text: 'Lüft waves when she sees you. Then she sees your face, and she puts her arm down.' },
  { when: all(JAPAN, LOVER), text: 'Lüft has your scarf on. She’s been so happy today. You’ve watched her for an hour before you go over there.' },
  { when: all(JAPAN, { flag: 'oathBroken', gte: 1 }), text: 'Lüft’s icing her shin. There’s a lump on the bone where it healed.' },
  { when: BY_POST, text: 'There’s one telephone in the post office in Mörön, and one pen on a string. You have both of them to yourself.' },
  { when: BY_POST, text: 'You have a photograph of Lüft from the newspaper, and a sheet of paper. It’s eight days to Tokyo by air mail.' },
  { when: BY_POST, text: 'Emee’s asleep. You light the lamp, and you start with “Dear Lüft.”' },
  { when: IN_GER, text: 'Lüft’s out running on the flat. You can see her from an hour away. You wait for her by the fence.' },
  { when: IN_GER, text: 'Lüft’s sitting in the sun with your grandmother, shelling something. She looks up, and she smiles at you.' },
  { when: IN_GER, text: 'Lüft’s asleep on the furs, with her fists open.' },
];

const METHODS = [
  // ── mild ──
  { id: 'drum', label: 'Drum at her', level: 'mild', when: IN_JP, beats: [
    jp('She’s doing laps, so you sit up on the rail with the drum and play one beat for each of her steps. When she speeds up, you speed up.',
      'luft: Stop it! Stop fucking copying me!',
      'player: Then go faster than I can play!',
      'She does. You lose the beat at the far turn, and you have to put the drum down and shake your hand out.'),
    room('You play the morning prayer at four today, and you play it at the foot of her bed.',
      'luft: It’s four! It’s fucking four!',
      'player: They’re up early!',
      'She’s out on the track by ten past, with her pajama top on under her jacket. You watch her from the window. It’s a lovely morning for it.'),
    school('You haven’t brought the drum. You’ve brought two spoons, and you play them on the table all the way through her breakfast.',
      'luft: Can you not?',
      'player: The spirit’s moving the spoons, my dear! I’m only holding on!',
      'She takes her rice outside and eats it standing up in the rain. She does the hill three times before class.'),
    jp('You follow her around the stretching mats, and you drum on whatever she’s about to touch.',
      'player: Too slow! Too slow! Too slow!',
      'She tears her plugs out and throws them at you. Then she has to look for them in the grass, and you drum for that as well.'),
    room('You drum on the wall over her pillow with one knuckle. It’s very soft. You only stop when she’s nearly asleep, and then you start again.',
      'By one o’clock she’s sitting on the floor of the hallway with her blanket. By two, she’s given up, and she’s gone for a run.'),
  ] },
  { id: 'heels', label: 'Run at her heels', level: 'mild', when: IN_JP, beats: [
    jp('You run one length behind her for eight laps, and you sing.',
      'player: Oh, heathen! Oh, lazy, lumpy heathen! The goddesses have seen your thighs!',
      'luft: That’s not even a real hymn!',
      'player: It’s a new one!',
      'She drops you on the last lap. You had the third verse all ready.'),
    jp('You don’t say anything to her today. You only run in her shadow, so close that she can hear you breathing.',
      'luft: What?!',
      'You smile at her.',
      'luft: What do you want? Say it!',
      'She looks over her shoulder at each bend. She runs the last half mile so fast that you’ve lost sight of her.'),
    grounds('You pass her on the final bend. It nearly kills you, and your knee’s screaming, and you make sure that she sees all of your teeth.',
      'player: I’ve only got one good leg, duchess! What’s wrong with yours?!',
      'She chases you all the way back to the dormitory. You have to lock yourself in a toilet.'),
    lover('You run on her heels, and you flick her in the back of the neck whenever she slows down.',
      'luft: I’m not kissing you after this.',
      'player: You couldn’t catch me to do it!',
      'She catches you. She doesn’t kiss you. She goes by without even turning her head, and she does two more.'),
  ] },
  { id: 'board', label: 'Post her times', level: 'mild', when: IN_JP, beats: [
    school('You’ve written up Lüft’s times for the week on the noticeboard, in red, next to a list of girls who’ve beaten them.',
      'There’s a crowd in front of it by lunch. She comes over to see what they’re all looking at, and they move out of her way.',
      'luft: You spelled my name wrong.',
      'She rips it down. She takes it with her, though. You can see her reading it on the way to the track.'),
    school('You read her splits out loud in the changing room, in the voice of a man reading out a will.',
      'player: The third furlong! Thirteen flat! We are gathered here in grief!',
      'A couple of girls laugh. Lüft has one boot on. She sits there with the other one in her hand until they’ve stopped.'),
    jp('You’ve chalked her time from yesterday on the ground at the start, where she’ll have to put her feet on it. You’ve chalked König’s next to it.',
      'She rubs yours out with her boot. She leaves the other one.',
      'She’s still looking down at it when you’ve gone all the way up into the stand.'),
    jp('You’ve had it printed on a T-shirt. It has her worst time of the year on the front, and you wear it for three days.',
      'luft: Where did you even get that made?',
      'player: There’s a shop!',
      'She beats that time on Thursday, by a lot, and she reads the shirt out loud to you when she goes past. You get a new one printed.'),
  ] },
  { id: 'insult', label: 'Insult her', level: 'mild', when: IN_JP, beats: [
    jp('player: You run like a cow that’s had bad news!',
      'luft: What does that even mean?',
      'player: It means that you’re slow, and your face is long!',
      'luft: You’re so fucking annoying.',
      'She does another lap to get away from you, and another one, because you’re still standing there.'),
    jp('player: I’ve seen better legs on a table!',
      'luft: Then go and marry the table.',
      'player: I would! It’s got more fight in it than you do!',
      'It isn’t one of your best. She thinks about it all the way around, though. You can tell from her neck.'),
    jp('You tell her that you’ve had a word with the goddesses, and that they have her down as a spare.',
      'luft: A spare what?',
      'player: They didn’t say! They were laughing!',
      'She calls you something in German that you have to look up. It’s very good. She runs well on it.'),
    jp('player: Seat 7! There are only so many seats, and they’ve still put you near the bottom!',
      'luft: They went by the letter, dude.',
      'player: L is for lazy!',
      'luft: It’s for shut the fuck up!',
      'She goes back to the start and does it again, and she takes half a second off.'),
  ] },
  // ── hard ──
  { id: 'ear', label: 'Hurt her ears', level: 'hard', when: IN_JP, beats: [
    campus('One of her plugs has fallen in the sink, and she’s bending over it. You’ve been waiting for that.',
      'You put your mouth next to her ear, and you shout the Third Goddess’s name into it.',
      'She goes down on the tiles with both of her arms around her head. Her mouth’s wide open, and nothing’s coming out of it.',
      'player: There’ll be a hundred thousand of them at Fuchū! Get up!',
      'She gets up. There’s spit hanging off her chin. She looks at you, and then she goes and puts on her running shoes.'),
    jp('You’ve borrowed two pan lids from the kitchen. You wait behind the practice gate, and you bring them together right as it opens.',
      'She’s never come out of a gate like that in her life. She doesn’t stop at the line. She runs all the way to the fence, and she’s sick on it.',
      'trainer: What the hell was that?',
      'player: Practice, Hisame-sama!',
      'It’s the best start she’s had all year. Hisame-sama looks at the stopwatch, and at you, and she writes it down.'),
    lover('She’s asleep on the grass with her head on your bag. You know that ear so well. It has a small nick in the edge, and it twitches if you blow on it.',
      'You have a whistle.',
      'She doesn’t scream. She curls up on her side as tightly as she can go, and she stays like that, and there’s a thread of blood on the grass.',
      'player: They won’t wait until you’re ready, my dear! Up! Up!',
      'She runs for two hours. When she comes back, she sits down on your left, so that her good ear’s the one that’s next to you.'),
    school('You’ve paid six first-years a hundred yen each to clap for her.',
      'They follow her around all day, clapping. By four o’clock, she has her jacket tied over her head. By five, she’s on the hill, and they can’t keep up with her.',
      'One of the first-years gives you the hundred yen back. She doesn’t say why.'),
  ] },
  { id: 'boots', label: 'Go after her boots', level: 'hard', when: CAMPUS, beats: [
    campus('Her boots are in the pond.',
      'She doesn’t ask who did it. She wades in up to her waist, and she feels around in the mud with her feet, and there are girls on the bridge taking photographs.',
      'She used to polish those on Sundays.',
      'She runs barefoot that afternoon. She leaves little red marks all the way up the straight, and it’s a very good time.'),
    school('You wear Lüft’s boots to breakfast. They’re three sizes too big for you.',
      'luft: Take those off.',
      'player: I’m keeping them warm for somebody who’s going to win in them!',
      'She gets you down on the floor of the canteen, with her knee in your stomach, and she drags them off you by the heels. You’ve lost a corner off your tooth.',
      'She’s shaking all over. You’re so proud of her.'),
    room('You’ve cut her laces. You’ve cut all of them, the spare ones too, into pieces about as long as your finger.',
      'She sits on her bed and she ties them back together, one piece at a time, because there’s training in an hour. It’s mostly knots by the end.',
      'She’s late. Hisame-sama makes her do ten extra for it, and she doesn’t say whose fault it was.',
      'She has blisters where the knots were. She has one on each knot.'),
  ] },
  { id: 'sister', label: 'Tell her what König would do', level: 'hard', sore: true, when: all(IN_JP, SORE), beats: [
    jp('You wait until she’s bent over with her hands on her knees, trying to get her breath back.',
      'player: König would have finished.',
      'She doesn’t look at you. She stays bent over. You can see it go in.',
      'luft: I did finish.',
      'player: Did you? I thought that you’d only stopped.',
      'She goes back out. It’s starting to get dark. You leave her a lamp.'),
    campus('player: Somebody asked König about you, for the newspaper. She said that she doesn’t have a sister.',
      'luft: She didn’t say that.',
      'player: It’s in German. You could look it up.',
      'She looks for it all evening. She goes through the whole pile in the common room, with her finger under each line. You made it up on the stairs.',
      'She doesn’t find it, and she doesn’t believe that it isn’t there. She’s out on the track before you’ve gotten up.'),
    campus('You ask her how many people came down to the gate, on the day that the car took her away.',
      'She puts her spoon down next to her bowl. She lines it up with the edge of the tray.',
      'player: Was it nobody?',
      'luft: Shut up.',
      'player: They must’ve seen you go, from the windows. All of them.',
      'She gets up, and her legs won’t do it, so she sits down again. She tries it a second time. Then she’s gone, and you can hear her boots going down the hall, faster and faster.'),
    lover('She told you about it herself, one night, with the light off. How she used to run behind her sister in the yard, and how she could never catch up.',
      'player: You’re still behind her.',
      'It’s only the four words. You say it when she comes past you on the rail.',
      'She misses a step. You watch her work out where you got it from. Her face just falls to pieces.',
      'She breaks her best time by a second and a half, and she won’t let you touch her until Sunday.'),
    { when: all(JAPAN, { flag: 'beat_konig' }), beats: [
      'player: König let you win.',
      'luft: No, she didn’t.',
      'player: She felt sorry for you. They all saw it. Why do you think she didn’t say anything?',
      'luft: She did say something! She said–',
      'She stops. She’s thinking about what it was that König said, and about how she said it. You’ve taken that away from her now, and she’ll never get it back.',
      'She trains until she can’t stand up.',
    ] },
  ] },
  { id: 'bottle', label: 'Stop her drinking', level: 'hard', when: all(IN_JP, DRINKS), beats: [
    room('They’re in her boot box, under the rag and the polish. You line them up along the edge of the sink, and you wait for her to come in.',
      'You open them one after the other. She watches them all go down.',
      'luft: I’m not going to sleep now. You know that, right? I’m just not going to sleep.',
      'player: Then you’ll have plenty of time to run!',
      'She has her hands jammed under her arms, so that you can’t see them shake.'),
    jp('You’ve given the man with the vending machine a prayer card and four thousand yen, and he’s turned the plug around.',
      'She goes down there at two in the morning, and you’re sitting on the crate.',
      'player: Good evening!',
      'She kicks the machine until her foot’s bleeding. Then she looks at the track, because it’s the only other thing that’s open.'),
    grounds('You smell her breath in front of Hisame-sama. You do it with your eyes shut, like a cook.',
      'player: Mint! And what’s under the mint?',
      'luft: Khan. Please.',
      'She’s gone gray. Hisame-sama’s looking from you to her.',
      'player: More mint!',
      'You let her go. She’ll run herself half to death today to thank you for that.'),
  ] },
  { id: 'awake', label: 'Keep her awake', level: 'hard', when: all(IN_JP, INSIDE), beats: [
    room('You sit next to her bed with a bell. It’s only a very small bell. You ring it whenever her eyes close.',
      'luft: I’ve got a race on Sunday.',
      'player: And you’ll win it from memory!',
      'By four, she’s stopped asking. She’s lying there with her eyes open and running, looking at the ceiling, and her lips are moving. You bend down to hear it. She’s counting.'),
    room('You’ve taken her mattress. She finds you sitting on it, out in the hall.',
      'player: The Third Goddess slept on stones!',
      'She lies down on the slats. You can hear them creak all night long. In the morning, she has a row of stripes down her back, and she’s furious, and she’s fast.'),
    room('You talk. You have a chair, and a jug of tea, and you tell her about each race she’s ever lost, in order, with the times.',
      'luft: (at three) How do you remember all of this?',
      'player: I love you! I was watching!',
      'She pulls the pillow over her face. You move your chair closer.'),
  ] },
  // ── cruel ──
  { id: 'letter', label: 'Use her stepmother', level: 'cruel', sore: true, when: all(IN_JP, SORE), beats: [
    { when: all(HOME, PROGRAM, SINGLE, LETTER), beats: [
      'You get it out from under her mattress, and you take it to the canteen, and you stand on a bench.',
      'player: “Your left hand is still lazy at the turn!”',
      'People are laughing. They think that it’s one of your sermons.',
      'player: “Fix it! I am proud of you!”',
      'Lüft’s in the line with her tray. She’s trying to put it down. It takes her three goes, because there’s nothing under it.',
      { if: DEAD, then: ['player: She’s dead! And you never won anything big for her!'] },
      'She walks over to you. She holds out her hand for it. She’s trying to say something, but her jaw’s jumping so hard that she can’t.',
      'You give it back. You’ve torn the corner.',
    ] },
    { when: all(INSIDE, LETTER), beats: [
      'You’re holding the letter over the incense when she comes in.',
      'luft: Give me that.',
      'player: Two thousand meters. Two minutes. Then you can have it.',
      'luft: Khan, that’s all I’ve got of hers. Please.',
      'She runs it in 1:59.6. She’s down on her hands and knees behind the line, and her nose is bleeding into the grass, and you give her the letter.',
      'You’ve never seen anybody run like that. It works! It works so well.',
    ] },
    { when: all(GROUNDS, SINGLE), beats: ['You tell her how you think it went. You tell it to her on the bus home from Nakayama, at the top of your voice, and she has the window seat.',
      'You do the stepmother, and the sister, and the driver who had to carry her bag. You do her, crying in the back seat, with snot on her chin.',
      'luft: I wasn’t crying.',
      'player: No?',
      'She’s crying now. The other girls have all found something to look at in their bags.',
      'She climbs over you to get out, and the bus brakes, and she hits her mouth on the rail. She gets off four stops early with blood on her chin, and she runs the rest.'] },
    apart('player: What did she say to you, when she put you in the car?',
      'luft: Nothing. She didn’t come down.',
      'player: So what did you do?',
      'luft: Khan.',
      'player: Did you wave?',
      'She did. You can see that she did. She waved at a window, out of the back of a car, and there wasn’t anyone in it.',
      'She hits the rail with her open hand until the skin splits, and then she runs with it held up against her chest.'),
    lover({ if: { flag: 'lu_rule', eq: 'sworn' }, then: ['You swore to her that you’d never do it in the room, so you do it on the stairs.'], else: ['She’s sitting on the stairs outside, taking her shoes off. She looks up at you, and she’s smiling.'] },
      'player: It wasn’t your ears.',
      'luft: What wasn’t?',
      'player: They could’ve kept you, if it was your ears. There’s work for a girl like that. She sent you away because she’d seen you run.',
      'She puts her hands down flat on the step, one on each side of her, and she holds on.',
      'luft: Not that one, Khan. Please. Not from you.',
      'You step over her to get down.'),
    lover('You’ve made her a cake, and there’s a card on top of it with the black crest. You drew it yourself. You were always good at drawing.',
      'She thinks that it’s real. She thinks it for about as long as it takes to open it.',
      'It says, “Who is this?”',
      'She puts it back in the envelope. She eats some of the cake, because you made it, and it goes round and round in her mouth.',
      'luft: I’m going to go for a run.'),
  ] },
  { id: 'plugs', label: 'Take her earplugs', level: 'cruel', when: IN_JP, beats: [
    jp('You’ve been through all of her pockets. You have her four pairs of earplugs in your fist, and you have her by the arm.',
      'The pachinko hall by the station has three hundred machines in it. You pull her inside, and you stand with your back against the door.',
      'She lasts for about a minute. Then her legs go, and she’s on the carpet between the stools with her fingers in her ears, in up to the knuckle, and there’s blood coming down her wrists.',
      'An old man lifts up his feet for her. He goes on playing.',
      'player: It’s only this! It’s two minutes of this, and then you’ve won!',
      'She crawls to the door. She takes hold of you by the ankles, and she tries to move your feet.'),
    lover('She gave you her plugs to carry, because that skirt hasn’t got any pockets. You’re holding hands. She thinks that you’re going for noodles.',
      'You turn left at the station, and you pull her in under the railway bridge just as the express comes.',
      'luft: Khan, where are my– Khan! Khan!',
      'You have her by both wrists. She’s stronger than you are, and she could break your arm, but she doesn’t. She keeps on looking at your pocket.',
      'It takes eleven cars to go over. When it’s gone, she’s sitting in the gutter in her good skirt, and she’s been sick on it.',
      'She’s deaf until the evening. You buy her the noodles. She eats them.'),
    jp('There’s a parade through the shopping street today. You’ve told Lüft that Hisame-sama’s waiting for her on the other side of it, and you have her plugs.',
      'She stands on the curb for a long time. Then she goes for it.',
      'She gets as far as the brass band. You can see the top of her head, going around and around, with people clapping on all sides. She can’t find the way out. She has her hands up like she’s being shot at.',
      'A policeman brings her out in the end. He’s carrying her. He asks you if you know who she belongs to.',
      'player: She’s mine!'),
  ] },
  // ── mercy ──
  { id: 'sleep', label: 'Let her rest', level: 'mercy', when: IN_JP, beats: [
    nice('You’ve hung a blanket over the window and wrapped the radiator in a towel, so that it won’t clank. You sit in the hall, and you tell people to take their shoes off.',
      'She sleeps for fourteen hours. When she comes out, she has the pillow printed on her face.',
      'luft: What did you do?',
      'player: Nothing!',
      'luft: No, really. What did you do?',
      'She checks her bed, and her boots, and she checks under the bed. She’s still checking at supper.'),
    grounds('You tell Hisame-sama that Lüft’s been sick all night, and that she mustn’t run today.',
      'trainer: Has she?',
      'player: No, Hisame-sama.',
      'Hisame-sama looks at you for some time. Then she writes “sick” on her clipboard.',
      'You see Lüft that afternoon, asleep under a tree with her mouth open. You go home by the other path.'),
    apart('You walk by her. That’s all that you do. You don’t look at her, and you don’t say one word.',
      'She has her fists up. She’s standing there with her fists up, by herself, and you’re already on the other side of the track.',
      'It’s an hour before she sits down.'),
    lover('player: Come here.',
      'luft: What is it?',
      'player: I’m tired of it. Only for today.',
      'She looks at both of your hands first. Then she lies down on the grass next to you, a bit at a time, and she’s so stiff that it’s like holding a plank.',
      'She falls asleep in the middle of a word. You don’t pray. You just watch the ants go around her.'),
  ] },
  { id: 'food', label: 'Feed her', level: 'mercy', when: IN_JP, beats: [
    jp('You leave an egg sandwich on the rail for her, and you go and sit up at the top of the stand, where she can see that you’re not near it.',
      'She walks around it. She smells it. She looks up at you, and then she eats it in about three bites.',
      'She hasn’t been eating. You can see her ribs from up here.'),
    { when: all(HOME, SINGLE), beats: ['You’ve made her buuz. You put the plate on her side of the room and go back over to yours.',
      'luft: How many of them have something in them?',
      'player: They’ve all got mutton in them!',
      'She cuts each one open with her thumbs. She eats eleven, with her eyes on you.',
      'luft: They’re good. I fucking hate that they’re good.'] },
    apart('You’ve bought two egg sandwiches. You eat half of each one in front of her, so that she can see that you don’t fall over.',
      'luft: What do you want for it?',
      'player: Nothing.',
      'luft: You always want something.',
      'She takes the halves. She turns her back on you to eat them, and she’s so hungry that she gets some of the paper.'),
    lover('You take her to Kunitachi, and you buy her the black bread, and you carry it for her.',
      'luft: Is this a trick?',
      'player: It’s bread.',
      'She puts her arm through yours. She’s humming, a bit, on the way back. She does that when she thinks it’s over.'),
  ] },

  // ── from the steppe, by letter ──
  { id: 'w.times', label: 'Write about her times', level: 'mild', when: BY_POST, beats: [
    ger('You write her four pages. You’ve worked out her splits from the newspaper, and you’ve put a small drawing of a snail next to each one.', 'You sign it with love.'),
    ger('player: “I have shown your photograph to the neighbors, and they are ashamed for you!”', 'It goes on in that way. You’re very pleased with the part about her knees.', 'She sends it back three weeks later, with all of the spelling corrected in red.'),
    ger('You send her a race program with a ring around somebody else’s name.', 'There’s no letter with it. She’ll know who it’s from.'),
  ] },
  { id: 'w.ring', label: 'Ring her at four', level: 'mild', when: BY_POST, beats: [
    ger('It’s four in the morning in Tokyo. She picks it up on the second ring.', 'luft: Who is it?', 'You play the drum into the telephone.', 'luft: Khan, you’re in fucking Mongolia!', 'player: Yes! Can you hear me?!', 'She hangs up. She’ll be awake now, so she might as well run.'),
    ger('You don’t say a word when she answers. You only breathe.', 'luft: I know it’s you.', 'luft: I came fourth. Is that what you want? I came fourth, okay?', 'You put the phone down, and you pay the woman, and you walk home with the wind in your face.'),
  ] },
  { id: 'w.konig', label: 'Write to her about König', level: 'hard', sore: true, when: all(BY_POST, SORE), beats: [
    ger('You’ve cut König’s picture out of a magazine, on the steps of her castle, with all of her knights behind her.', 'You write on the back of it, “Find yourself.”', 'You post it before you can think about it.'),
    ger('player: “I have heard that they have given your old room to another girl. She is eleven. She is said to be very quick.”', 'You haven’t heard any such thing. You don’t know anybody in Bavaria.', 'The woman in the post office asks if it’s good news.'),
    ger('It’s one line, and it’s taken you all evening. It says, “Does she ever ask you to come home?”', 'You already know the answer to that. So does she.'),
  ] },
  { id: 'w.news', label: 'Send her another girl’s win', level: 'hard', when: BY_POST, beats: [
    ger('You congratulate her on winning. You have the wrong race, and the wrong girl. You tell her how beautiful she looked, coming home by six lengths, and that you wept.', 'You post it on the day after she’s lost.'),
    ger('You’ve found a new one. You tell Lüft all about her. She’s seventeen, she sleeps through thunderstorms, and she’s never once cried in front of you.', 'She doesn’t exist. Lüft writes back in a day, and it’s only a question mark, and she’s pressed so hard that it’s gone through the paper.'),
  ] },
  { id: 'w.house', label: 'Forge a letter from the house', level: 'cruel', sore: true, when: all(BY_POST, SORE), beats: [
    ger('You have the crest right. It took you a week. The paper’s good, and you’ve gotten somebody at the school to help you with the German.', 'It says that the house has considered her case again, and that there’ll be a car for her at Munich on the ninth.', 'She’d buy a ticket. She’d stand there with her bag. She’d be so happy on the plane.', 'You put the stamps on, and you give it to the woman, and you go outside and you’re sick against the wheel of a truck.'),
    ger('You send her a small box with some ash in it.', 'You tell her that König sent it on to you, and that it’s all of the letters she ever wrote home. You say that none of them had been opened.', 'It’s from your own stove. It’s dung, mostly.', 'Emee wants to know who the parcel’s for. You tell her that it’s for a friend.'),
  ] },
  { id: 'w.parcel', label: 'Send her a parcel', level: 'mercy', when: BY_POST, beats: [
    ger('You send her a pair of felt boots with a wolf on them, and some dried curd, and a hat with flaps that go down over the ears.', 'You leave the letter blank. You’d only have spoiled it.'),
    ger('You ring her at a normal time.', 'luft: What?', 'player: Did you eat?', 'The line hisses for a while.', 'luft: Yeah.', 'player: Good.', 'Neither of you hangs up for a minute, and it’s costing you a fortune.'),
  ] },

  // ── on the steppe, and she lives with you ──
  { id: 'g.chase', label: 'Chase her over the hill', level: 'mild', when: IN_GER, beats: [
    ger('You come up behind her on the truck with your hand on the horn, and you herd her across the flat like a sheep.', 'luft: You’re going to run me over!', 'player: Then don’t be there!', 'She outruns the truck for almost a kilometer. The neighbors have come out to watch, and one of them takes his hat off.'),
    ger('You tell her that supper’s at the river today, and that it’s going to be eaten in one hour. The river’s fourteen kilometers away.', 'She gets there while the soup’s still hot. She doesn’t talk to you. She has three bowls.'),
  ] },
  { id: 'g.mock', label: 'Mock her at supper', level: 'mild', when: IN_GER, beats: [
    ger('player: She’s the third-fastest thing in this district, Emee! After the bus, and the bus’s driver!', 'emee: Let the girl eat.', 'player: She’s got nothing to be hungry from!', 'Lüft puts her bowl down. She goes back out, in the dark, with her boots untied.'),
    ger('You do an impression of her running, with your elbows out. The neighbor’s children fall over laughing, and they do it as well.', 'She’s laughing too, at first. Then it keeps going. There are nine of them, all around the fire, being her.'),
  ] },
  { id: 'g.sister', label: 'Tell her what König would do', level: 'hard', sore: true, when: all(IN_GER, SORE), beats: [
    ger('player: König’s in Paris this week. She’s got a castle, and all of those knights. What have you got?', 'She looks around. There’s the ger, and the fence that she fixed, and there’s you.', 'luft: I thought I had this.', 'You watch her run until she’s gone over the edge of the hill. She isn’t back by dark.'),
    ger('You ask her why she really came out here with you.', 'luft: Because I love you, dude.', 'player: You came because it was far away. You’ve only ever been good at leaving.', 'She has the milk bucket in her hand. She puts it down, and it tips over, and neither of you picks it up.'),
  ] },
  { id: 'g.out', label: 'Shut her out for the night', level: 'hard', when: IN_GER, beats: [
    ger('You’ve tied the door shut. It’s well below zero out there.', 'luft: Khan? It’s stuck.', 'player: Run, and you’ll be warm!', 'She goes around the ger all night. You lie there next to the stove and listen to her feet. Emee doesn’t say anything to you. She’s sitting up, with her back very straight, looking at the door.'),
  ] },
  { id: 'g.gone', label: 'Tell her that you’re finished with her', level: 'cruel', sore: true, when: all(IN_GER, SORE), beats: [
    ger('Her bag’s outside in the snow. You’ve packed it yourself, and there’s a truck waiting on the road, with the engine running.', 'You see her see it. A car, and a bag that’s already in it.', 'She doesn’t shout. She gets down on the ground, and she takes hold of the bottom of your del, and she says your name, and she keeps on saying it. There’s ice in her eyelashes.', 'player: Then be worth the food.', 'You let the truck go. She’s running before it’s even over the hill, and there’s sick down the front of your coat, and it’s yours.'),
    ger('You talk to her in Mongolian for three days. You don’t use anything else. If she asks you something, you look at your grandmother.', 'luft: Did I do something? Khan. What did I do?', 'By the second night, she’s talking to the dog.', 'On the third, she runs until her nose bleeds, and she comes and she stands in front of you, and she shows you the blood on her glove like a kid with a drawing.', 'You answer her in Japanese. She cries so hard that she can’t hear what you said.'),
  ] },
  { id: 'g.rest', label: 'Let her rest', level: 'mercy', when: IN_GER, beats: [
    ger('You take her up the hill, and you don’t say anything. She keeps looking at you sideways.', 'After an hour, she lies down with her head on your leg. The wind’s in the grass, and it’s so big, and there isn’t one other sound.', 'luft: This is the good part.', 'player: Yes.'),
    ger('You and Emee put her to bed with a hot stone at her feet, and you rub her calves with mutton fat until they stop jumping.', 'emee: You were gentler with the sheep.', 'You keep on rubbing.'),
  ] },
];

// ═════════════════════════ RACE DAY ═════════════════════════

const RACEDAY = {
  open: [
    'Lüft’s in the parade ring in her white silks, with her hands over her ears. You’re in the same race.',
    'Lüft’s at the end of the tunnel, with her forehead against the concrete. The crowd’s shaking it, and you can see that in her back.',
    { when: { rivalry: 'luft', gte: 55 }, text: 'Lüft’s looking for you. She goes over the whole field with her eyes until she’s found you, and then she stops looking.' },
    { when: LOVER, text: 'Lüft fixed your collar for you this morning. Now she’s on the other side of the paddock, and she won’t look at you, because it’s a race.' },
    { when: { flag: 'oathBroken', gte: 1 }, text: 'Lüft has a strap around her shin. She’s tightening it, and she’s looking at you while she does.' },
    { when: { flag: 'beat_konig' }, text: 'They’re all chanting Lüft’s name. She has two pairs of plugs in, and she’s gray, and she’s the favorite.' },
  ],
  pray: [
    'You kneel down right in front of her and pray for her legs. You do it at full volume, by name, and you start with the toes. “I’m going to kick you in the head,” she says.',
    'You ask all three of them to forgive her for what she’s about to do. She wants to know what she’s about to do. “Lose,” you tell her, and you say amen for the both of you.',
    'You flick holy water at her. It’s from the tap in the washroom. She wipes it out of her eyes, and she goes into the gate with her teeth showing.',
    { when: LOVER, text: 'You put your forehead on hers, and you pray, very low. She lets you do it. “Don’t say the bad one,” she says. You weren’t going to. You’d only thought of it.' },
  ],
  heels: [
    'You’re going to sit on her tail for the entire race, and you tell her so. You tell her that when she can feel somebody’s breath on her neck, it’ll be yours.',
    '“I’m drawn right behind you, my dear!” She looks over her shoulder at the gate numbers. She looks over her shoulder all the way down to the start.',
    'You stand so close to her in the ring that you’re stepping on her heels. She walks faster. You walk faster. The two of you do the last lap of the paddock at a trot, and people laugh.',
  ],
  provoke: [
    { when: SORE, text: '“Your sister’s in the stand,” you tell her. She isn’t. Lüft looks up at all of those faces, row after row, and she’s still looking when they call her to the gate.' },
    'You reach over and take one of her plugs out. You do it in front of the cameras, and you put it in your mouth, and you swallow it. She stares at you. Then the noise gets to her, and she goes white, and then she goes red.',
    'You whisper to her what they’ll say about her on the news tonight if she loses. You do it in Itsuki-san’s voice. Her nails have gone into her palms, and there are four little red marks on each one.',
    { when: { rivalry: 'luft', gte: 60 }, text: 'You don’t need to say anything to her anymore. You only smile. She spits on the ground between your feet, and the front rows all go quiet.' },
    { when: LOVER, text: '“If you don’t win this, then don’t come home.” You kiss her on the cheek after you’ve said it. She nods. She’s stopped blinking.' },
  ],
  own: [
    'You leave her alone. She keeps one eye on you all the way down to the gate, and she nearly walks into it.',
    'You have your own race to run. You go and talk to the turf about it.',
    { when: SINGLE, text: 'You walk by her without a word. “What?” she says, behind you. “Is that it?”' },
    { when: LOVER, text: 'You blow her a kiss. She shows you her middle finger, and then she catches it.' },
  ],
};

// ═════════════════════════ THE OATH ═════════════════════════

const ev = (id, title, extra) => ({ id: `khan.luft.oath.${id}`, title, trigger: 'turn', group: 'luftOath', ...extra });
// Each milestone has a floor, so that a big jump doesn't play the smaller ones after the bigger one.
const FLOOR = { 50: 21, 20: 11, 10: 6, 5: 3, 2: 2 };
const ranked = (n) => ({ flag: 'oathBest', lte: n, gte: FLOOR[n] });

const OATH_DAYS = [
  ev('morning', 'THE FIRST MORNING', { sub: 'Room 214 · 05:00', priority: 76, when: all(RUNNING, HOME),
    beats: [
      'You wake up, and it’s done. You’ve sworn Eureka Lüft to the three goddesses, all the way to the top of the world.',
      'She’s asleep in the other bed. She has one foot sticking out, and her mouth’s open.',
      'You know how this goes. You’ve done it to four girls, and you never had to listen to any of them breathe.',
      { if: { bond: 'luft', gte: 40 }, then: ['She’s left you half of an egg sandwich on your desk. There’s a note on it that says “don’t let me eat this.”'], else: ['Her earplugs are in their tin on the windowsill, lined up next to each other.'] },
      'eejee: ..!',
      'They’re so happy with you! They want you to begin.',
      { choice: [
        { text: 'Pick up the drum.', eejee: 'byerley', words: ['Begin.', 'It’s five.'], do: { rivalry: { luft: 10 }, bond: { luft: -5 }, m: { heresy: -5, stress: 5 } },
          then: ['You stand over her, and you hit it with your whole arm.', 'She comes up off the mattress screaming. She gets tangled in the sheet, and she falls, and she hits her chin on the floor.', 'luft: What?! What happened?! What is it?!', 'She thinks that there’s a fire. She’s trying to get you to the door.', 'player: You’re late, heathen!'] },
        { text: 'Let her have this one.', do: { bond: { luft: 3 }, m: { heresy: 4 } },
          then: ['You tap it with two fingers. She turns over, and she mutters something in German, and she pulls her foot back in.', 'You go down to breakfast early.', 'You’ll start tomorrow.'] },
      ] },
      { if: LOVER, then: ['She was yours before she was theirs. You ask them if it makes a difference. It’s Eejee who answers, and they say that it’ll only make it quicker.'] },
    ] }),
  ev('diary', 'UNDER THE MATTRESS', { sub: 'Room 214', priority: 60, when: all(RUNNING, HOME, not(SORE), after(2003, 5)),
    beats: [
      'You’ve been at it for weeks, and she only gets annoyed. You haven’t found it yet. There’s always a place that’s softer than the others.',
      'Lüft’s in the bath. Eejee’s sitting on her bed, very low down, near the edge of the mattress.',
      'eejee: ..!',
      'It’s a school notebook, with a pencil through the rings. She’s written it in Japanese, for the practice, so you can read all of it.',
      'Most of it’s about food. There’s a page about the noise in the canteen, and one about you. It says that you’re insane, and that you have a nice laugh.',
      'Then there’s the other page. It’s been rubbed out and written over so many times that the paper’s gone thin.',
      '~ “They put my bag in the car before they told me. Koni’ was at the top of the stairs. I kept looking back, in case she came down.”',
      'You can hear the water running out of the bath.',
      { do: { flags: { sore_luft: true } }, silent: true },
      { choice: [
        { text: 'Put it back exactly how it was.', do: { m: { heresy: -3, stress: 3 } }, then: ['You put it back. You smooth the sheet.', 'luft: (in a towel) What are you smiling about?', 'player: Nothing, my dear!'] },
        { text: 'Leave it open on her pillow.', do: { rivalry: { luft: 14 }, bond: { luft: -12 }, m: { heresy: -4, stress: 6 }, fn: addStrain(10, 'luft') },
          then: ['She stops in the doorway. There’s water running off her hair, down onto the floor.', 'She doesn’t shout. She walks over and shuts it, and she holds it against her stomach with both arms.', 'luft: You read it.', 'player: I read all of it.', 'She sleeps in her clothes that night, with the light on.'] },
      ] },
    ] }),
  ev('split', 'THE SKIN', { sub: 'Room 214', priority: 58, chance: 0.5, when: all(RUNNING, HOME, { rivalry: 'luft', gte: 55 }, { flag: 'pushes', gte: 5 }),
    beats: [
      'You come back from the canteen, and Lüft’s sitting on your bed with your drum in her lap. She has the scissors out of the first aid box.',
      'There’s a cut in the skin. It starts at the rim, and it’s about as long as your hand.',
      'Your grandmother made that. She scraped it with a stone for nine days, and you sat next to her.',
      'luft: Look what you made me do.',
      'player: You did it.',
      'luft: Yeah! I did it! And it felt so fucking good! I’m not even like this! I don’t do this shit!',
      'Her teeth are chattering. She’s still holding on to the scissors, and she has them pointed at you, and you don’t think that she knows.',
      'eejee: ..!',
      'They’ve never seen so much of it in one person.',
      { choice: [
        { text: '“Good! More of that!”', eejee: 'darley', words: ['There she is!', 'More!'], do: { rivalry: { luft: 10 }, bond: { luft: -4 }, m: { heresy: -5, stress: 6 }, flags: { lu_split: true } },
          then: ['player: There you are! I’ve been waiting for you! Where have you been?!', 'She makes a noise in her throat, and she throws the scissors at the wall, and she runs. You can hear her all the way down the stairs.', 'She wins that night’s time trial by twelve lengths.', 'You sit on the floor with the drum. It buzzes now, when you touch it.'] },
        { text: 'Take the drum from her, gently.', do: { bond: { luft: 4 }, m: { stress: 10, heresy: 2 }, flags: { lu_split: true }, fn: addStrain(-6, 'luft') },
          then: ['You’re crying. You hadn’t meant to. It’s running down onto the skin, and you wipe it off, because it isn’t supposed to get wet.', 'luft: Don’t. Don’t you dare cry. You don’t get to cry.', 'She sits there and watches you do it. Then she gets the needle out of your sewing box, and she threads it for you, because you can’t see.'] },
      ] },
    ] }),
  ev('konig', 'THE SISTER', { sub: 'The second-floor hallway', priority: 55, chance: 0.5, when: all(RUNNING, HOME, PROGRAM, { rivalry: 'luft', gte: 45 }, { flag: 'cruelties', gte: 1 }),
    beats: [
      'König’s standing in the hallway, in between you and the stairs. She has her gloves on.',
      'konig: My sister has lost six kilos.',
      'player: She’s in training.',
      'konig: She talks in her sleep. I hear it through the wall. She is apologizing.',
      'player: To whom?',
      'konig: To you.',
      'You’ve never seen her look at anybody the way she’s looking at you. There’s nothing in her face at all. She’s only measuring.',
      'konig: What is it that you want from her?',
      { choice: [
        { text: '“I want her to beat you.”', do: { rivalry: { konig: 8, luft: 4 }, m: { heresy: -4 } },
          then: ['It takes her a while.', 'konig: She could have asked me to teach her.', 'player: You’d have said yes. That’s why she’d never have done it.', 'She steps to one side, and she lets you go by. She’s taken one of her gloves off, and she’s holding it so tightly that the leather creaks.'] },
        { text: '“What did you ever do for her?”', do: { rivalry: { konig: 12 }, m: { heresy: -2, stress: 4 } },
          then: ['konig: Nothing.', 'She says it right away. She’s thought about it before.', 'konig: That was my error. This is yours.', 'She goes back into her room. She leaves the door open that night, and the next one, and there’s a chair in it, facing yours.'] },
        { text: 'Go around her.', do: { rivalry: { konig: 6 }, add: { trouble: 5 } },
          then: ['She puts out her arm. She doesn’t touch you with it. You duck underneath, and you can hear her breathing.', 'konig: I have reported this.', 'Of course she has. She’s filled in a form.'] },
      ] },
    ] }),
  // ── sick about it ──
  ev('sick', 'SUPPER', { priority: 52, when: all(RUNNING, JAPAN, { flag: 'cruelties', gte: 1 }),
    beats: [
      'It went so well this week. You did what they asked you to do, and she’s faster for it.',
      'You’re eating your supper, and then you’re not. You only just make it to the sink.',
      'It goes on for a long time. When there’s nothing left, your stomach carries on without you.',
      'eejee: ..?',
      'player: It’s the mutton.',
      { if: all(HOME, SINGLE), then: ['The door’s open behind you. Lüft’s standing there with her toothbrush. She looks at the sink, and at you, and she goes and uses the one on the third floor.'] },
      { if: LOVER, then: ['There’s a hand on your back, going around in circles.', 'luft: You okay? Was it the mutton?', 'It’s the same hand. You look at the marks that you left on the wrist.'] },
      'You rinse it down. You had a proper dinner, and you think about who else hasn’t.',
      { do: { m: { stress: 7, energy: -8, heresy: 1 } } },
    ] }),
  ev('sick2', 'YOUR HANDS', { priority: 53, when: all(RUNNING, JAPAN, { flag: 'cruelties', gte: 3 }, { seen: 'khan.luft.oath.sick' }),
    beats: [
      'Your hands smell. You’ve washed them four times since morning, and you’ve used the brush.',
      'It isn’t anything. It’s only her soap. You must’ve touched her sleeve.',
      'You go to pray, and you put your palms together, and it’s right there in front of your nose.',
      { choice: [
        { text: 'Pray with them behind your back.', do: { m: { heresy: 3, stress: 4 } }, then: ['You’ve never done it like that before. It feels like you’re under arrest.', 'eejee: ...'] },
        { text: 'Wash them again.', do: { m: { stress: 6, heresy: -1 } }, then: ['You do them until the skin splits over your knuckles, and there’s a bit of red in the water. It smells of blood now. That’s much better.'] },
        { text: 'Go and look at her.', if: CAMPUS, do: { m: { stress: 5 }, bond: { luft: 1 } }, then: ['She’s asleep in the common room, in front of the television, with her chin on her chest. Somebody’s taken her shoes off for her. Her heels are raw meat.', 'You stand there with your hands in your sleeves until somebody comes in.'] },
      ] },
    ] }),
  ev('sick3', 'WHAT YOU’D SAY TO HER', { priority: 54, when: all(RUNNING, JAPAN, { flag: 'cruelties', gte: 6 }, { seen: 'khan.luft.oath.sick2' }),
    beats: [
      'You have a new one. You thought of it in the bath. It’s about why the old woman ever took her in to begin with, and it’s the worst thing that you’ve ever thought of.',
      'It’s so good. It would take a full second off.',
      'You say it out loud to the wall, to hear how it sounds.',
      'Then you’re on the floor of the bathroom with your cheek on the tiles. You’re biting your own arm, and there’s hair in your mouth, and you can hear somebody making a noise like a dog.',
      'eejee: ..?',
      'They’d like to know when you’re going to use it.',
      { choice: [
        { text: '“Never.”', do: { m: { heresy: 9, stress: -4 }, bond: { eejee: -3 } }, then: ['You have your teeth marks in your arm for a week. You keep your sleeve down.'] },
        { text: '“When she needs it.”', eejee: 'byerley', words: ['Write it down.'], do: { m: { heresy: -6, stress: 12 } }, then: ['You write it in the notebook, so that you won’t forget it. Your hand’s shaking so much that you can hardly read it afterward.', 'You can still read it.'] },
      ] },
    ] }),
  // ── next door ──
  ev('shut', 'THE OTHER SIDE OF THE WALL', { sub: 'Room 214', priority: 66, when: all(RUNNING, HOME, PROGRAM, SINGLE, { rivalry: 'luft', gte: 62 }, { flag: 'cruelties', gte: 2 }),
    beats: [
      'You wake up at five, and Lüft’s bed’s been stripped. The mattress is gone, too.',
      'You find it in 216. The door’s open a hand’s width, and there it is, on the floor between König’s bed and Caviar’s.',
      'She’d rather sleep on the floor, next to a sister who never says a word to her, with a lamp on all night, than in a room that has you in it.',
      'You knock. König comes to the door in her uniform. She must’ve slept in it.',
      'player: I’ve come for my roommate.',
      'konig: No.',
      'player: Lüft! You forgot your tin!',
      'You can see the shape of her under the blanket. She’s pulled it up over her head, and it’s going up and down very fast.',
      'konig: Leave it on the floor.',
      'You put her earplugs down on the floor. König waits until you’ve stepped back, and then she picks them up, and she shuts the door, and you hear the key.',
      { do: { flags: { luftShutOut: true }, m: { stress: 9 }, queue: { id: 'khan.luft.open', in: 5 }, fn: addStrain(-15, 'luft') } },
      'You play the morning prayer. You use your whole arm. There’s nobody here that it could hurt.',
    ] }),
  {
    id: 'khan.luft.open', title: 'THE LAMP', sub: 'Dormitory B', when: all({ flag: 'luftShutOut' }, RUNNING),
    beats: [{ if: any({ flag: 'dormD' }, { flag: 'expelled' }, POST), then: [
      { do: { flags: { luftShutOut: false } }, silent: true },
      'Lüft’s moved back into 214. It’s got no Khan in it now, so it’s safe.',
      'You hear it from Caviar, who’s so glad to have her floor back that she forgets who she’s talking to.',
    ], else: [
      'There’s a noise on the stairs. It’s Lüft, and she’s dragging her mattress.',
      { do: { flags: { luftShutOut: false } }, silent: true },
      'player: You’ve come back!',
      'luft: Caviar sleeps with her lamp on. And she kicks.',
      'She throws it onto the frame. She won’t look at you. She has circles under her eyes like somebody’s hit her.',
      'luft: And Koni’ gets up at four and stands there. She just stands there, dude, by the window. I can’t deal with it.',
      'She sits down on the bare mattress, and she gets her tin out, and she puts it back on the sill in the same place it used to be.',
      { choice: [
        { text: '“I missed you.”', do: { bond: { luft: 5 }, m: { stress: -4, heresy: 2 } }, then: ['luft: Don’t.', 'player: I did.', 'luft: I know you did. That’s what’s so fucked up about it.'] },
        { text: '“Did you run any faster over there?”', do: { rivalry: { luft: 6 }, m: { heresy: -2 } }, then: ['She doesn’t say anything for some time.', 'luft: No.', 'You both know what that means. She lies down with her boots on, and she turns her face to the wall.'] },
      ] },
    ] }],
  },
];

// ═════════════════════════ WINNING ═════════════════════════

// `far` is what plays when you're on the steppe and she isn't.
const star = (id, title, far, beats, extra = {}) => ({ id: `khan.luft.star.${id}`, trigger: 'turn', group: 'star', priority: 70, title, when: all(OATH, { flag: `beat_${id}` }), beats: [{ if: BY_POST, then: far, else: beats }], ...extra });

// How many of the five she still has to beat. They don't always come in the same order.
const NOT_YET = (...ids) => all(...ids.map((id) => ({ notFlag: `beat_${id}` })));
const BEATEN = (...ids) => all(...ids.map((id) => ({ flag: `beat_${id}` })));
const ONLY_KONIG = all(BEATEN('providence', 'opera', 'manowar', 'venus'), NOT_YET('konig'));

const STARS = [
  star('providence', 'NUMBER FIVE', [
    'The fax at the post office is out of paper, so the woman reads it to you off the screen. Eureka Lüft’s beaten Strike Providence.',
    'player: Read it again!',
    'She reads it again. There’s a line of people behind you, and you shake hands with all of them.',
    'That’s one of the five. You walk home, and you’re halfway there before you wonder if anyone took her out to dinner.',
    { do: { m: { heresy: -4, gDarley: 2 } } },
  ], [
    'Lüft’s beaten Strike Providence, in the {flag:oathLastRace}. That’s one of the five!',
    'Providence is a Godolphin girl. She’s very tall and very clean, and she comes over to shake hands. Lüft looks at the hand like she’s never seen one.',
    'providence: That was a wonderful race. Who trains you?',
    'Lüft turns around. She finds you, right at the back, behind the photographers. She doesn’t point. She only looks.',
    'providence: I see. She must be very proud of you.',
    'luft: Is she? I wouldn’t know.',
    { if: LOVER, then: ['You are. You’re so proud that you could burst. You mouth it at her over all of their heads, and she looks away before you’ve finished.'], else: ['She wipes her hand down her silks after she’s shaken it. She does it twice.'] },
    { if: NOT_YET('opera', 'manowar', 'venus', 'konig'), then: ['Four more.'] },
    { do: { m: { heresy: -4, gDarley: 2, stress: -4 } } },
  ]),
  star('opera', 'THE OLD KING', [
    'You see it on the television in the shop, between two wrestling matches. Lüft goes past T.M. Opera O like she’s standing still.',
    'They show Lüft’s face afterward, very close. The truck drivers stop talking.',
    'One of them asks you if that girl’s all right.',
    'player: She’s won!',
    'He says that he can see that. He buys you a tea.',
    { do: { m: { heresy: -3, gDarley: 2, stress: 3 } } },
  ], [
    'Lüft’s beaten T.M. Opera O. The Late Era herself, who won eight in a row, and she had her by the last furlong.',
    'Opera O goes down on one knee in the winner’s circle, with her cape all in the mud, and takes Lüft by the hand.',
    'opera: Splendid! Splendid! What a villain you make! Tell me, dear lady, what was in your heart when you passed me?',
    'luft: I wanted to kill somebody.',
    'opera: Ha! And whom?',
    'Lüft doesn’t say. The microphones have all come forward.',
    'Opera O’s smile stays where it is. She gets up, and she puts the cape around Lüft’s shoulders, and she says something into her ear that nobody else can hear.',
    { choice: [
      { text: 'Ask her what it was.', do: { rivalry: { luft: 2 }, bond: { luft: 2 }, m: { stress: 4 } }, then: ['luft: She asked if I’m safe.', 'player: And what did you say?', 'luft: I said I’m winning.'] },
      { text: '“Take that rag off! It isn’t yours!”', do: { rivalry: { luft: 6 }, m: { heresy: -4 } }, then: ['She’s had it on for ten minutes. She’d been holding it shut at the neck, with her eyes closed.', 'She takes it off. She folds it, and she puts it on the rail, and she’s shivering.'] },
    ] },
    { do: { m: { heresy: -3, gDarley: 2 } } },
  ]),
  star('manowar', 'FLASHY', [
    'There’s a postcard for you in Mörön. It has a cowboy on it, and it’s been written in pink.',
    '~ “hey freak. ur girl beat me!! it was SO flashy. she didnt even smile tho?? i bought her a cake and she asked me what it was for. fix it. xo MOW”',
    'So that’s how you find out. You read it to your grandmother, and you leave out the end.',
    { do: { m: { heresy: -2, gDarley: 2, stress: 4 } } },
  ], [
    'Lüft’s beaten Man O’ War, and Man O’ War’s taken it like you’d expect.',
    'manowar: That was so fucking flashy! You SMOKED me, Bavaria! Oh my goddess, look at your little face! Come out with me! I’m buying! I’m buying for everyone!',
    'luft: I’ve got training.',
    'manowar: Babe, you just won.',
    'luft: Yeah. I’ve got training.',
    'Man O’ War stops bouncing. She takes hold of Lüft’s chin and turns it toward the light, and she looks at her for a bit.',
    'manowar: When’s the last time you, like, ate a cake?',
    'luft: What?',
    'manowar: Dude, you look like shit. I mean it nice. You look like somebody’s been keeping you in a bag.',
    'She turns around then, and she sees you. You’ve never seen her not smile before.',
    'manowar: Hey, freak. C’mere a sec.',
    { choice: [
      { text: 'Go over there.', do: { rivalry: { manowar: 8 }, bond: { manowar: -5 }, m: { stress: 5, heresy: -2 } }, then: ['manowar: I don’t know what the fuck you’re doing to her, okay? But I’m, like, watching you. I’ve got a lot of free time and I’m really strong.', 'player: She beat you.', 'manowar: Yeah. She did. And she didn’t even smile, dude! What’s the point?!'] },
      { text: 'Take Lüft home.', do: { rivalry: { manowar: 4 }, m: { heresy: -2 } }, then: ['You take her by the elbow. She comes along like a lamb.', 'A cake turns up by the evening, with “EAT THIS” on it in pink. Lüft looks at it for a long time. She eats the E.'] },
    ] },
    { do: { m: { heresy: -2, gDarley: 2 } } },
  ]),
  star('venus', 'EUROPE’S CHAMPION', [
    'It’s in the newspaper, and the newspaper’s nine days old. Lüft’s beaten Venus Paques.',
    'In the photograph, Venus has both arms around her, and she’s laughing. Lüft’s looking over her shoulder. She’s looking for somebody in the crowd.',
    'You were asleep when they took it. You work it out on your fingers.',
    'You cut it out, and you put it up on the shelf with the goddesses.',
    { if: ONLY_KONIG, then: ['There’s only one left now.'] },
    { do: { m: { heresy: -4, gDarley: 3, stress: 4 } } },
  ], [
    'Venus Paques has won the Arc more than once, and she’s never lost to anybody from Japan. Lüft’s just beaten her in the {flag:oathLastRace}.',
    'You have no voice left. You’ve bitten straight through your sleeve.',
    'Venus is so happy for her that it takes three people to get her to let go.',
    'venus: You’re so fast!! I was running, and then you were just there! Do it again! Can we do it again?',
    'luft: Now?',
    'venus: Next week! I’ll come to you! Do you love it? I love it! What do you love the most?',
    'Lüft opens her mouth. She really does try to think of something.',
    'luft: When it stops.',
    'venus: Oh.',
    'She’s still got both of Lüft’s hands. She rubs them, like you’d do for a child who’s come in from the snow.',
    'venus: Mine’s the grass..',
    { if: LOVER, then: ['On the way to the airport, Lüft makes the bus stop. She gets out, and she lies down in a field, on her back, for a while.', 'luft: It just smells like grass.', 'player: Get up, my dear. You’ll catch cold.'], else: ['You see Lüft that night, out by the track. She’s pulled up a handful of it, and she’s holding it to her nose. She puts it down, and she wipes her hand off.'] },
    { if: ONLY_KONIG, then: ['There’s only one left.'] },
    { do: { m: { heresy: -4, gDarley: 3, stress: 3 } } },
  ]),
  star('konig', 'WELL RUN', [
    'The boy from the post office comes all the way out on his motorcycle. He’s been told to put it in your hand.',
    'It’s a telegram. You didn’t know that people still sent them.',
    '~ “EUREKA HAS BEATEN ME TODAY. IT WAS WELL RUN. SHE ASKED IF YOU KNEW. YOU MAY STOP NOW. Z. KÖNIG”',
    'You read it until it’s too dark to see. You sit down on the ground by the fence with your drum in your lap.',
    'She beat her sister. She’s wanted that since she was a little girl, and you did it from here, with a pen on a string.',
    'emee: Is it bad news?',
    'player: No, Emee! It’s the best there is!',
    'She looks at your face, and she goes to put the milk on.',
    { do: { m: { heresy: -4, gDarley: 3, stress: 6 } } },
  ], [
    'Zugzwang König comes across the line second. She’s hardly ever had to see what that looks like.',
    'Lüft doesn’t stop. She goes right around the bend, all by herself, and you can see her arms going, and it’s a good while before she notices that it’s over.',
    'She walks back. König’s waiting for her on the line, with her hands behind her.',
    'konig: That was well run, Eureka.',
    'luft: Say it again.',
    'konig: That was well run.',
    'luft: No. Say you saw it. Say you were looking.',
    'konig: I was right behind you. I could not look at anything else.',
    'And Lüft laughs, and then she has her face in the front of her sister’s silks, and she’s howling. She has hold of König’s collar with both of her fists. König puts one hand on the back of her head. She doesn’t know how to do it, and she’s doing it very carefully.',
    'The entire stand’s screaming, and she isn’t covering her ears.',
    'You did that. She’s wanted that since she was a little girl, and you’re the one who got it for her.',
    'konig: (over her head) Khan.',
    'player: Yes?',
    'konig: You may stop now.',
    { choice: [
      { text: '“Not until she’s first.”', eejee: 'darley', words: ['Not yet.', 'So close!'], do: { rivalry: { luft: 6, konig: 10 }, m: { heresy: -8 } }, then: ['Lüft lifts her head up. There’s snot all over the gold braid. She looks at you, and you watch it all go out of her face again.', 'luft: Okay. What’s next?'] },
      { text: 'Say nothing.', do: { bond: { luft: 4 }, m: { heresy: 6, stress: 6 }, fn: addStrain(-14, 'luft') }, then: ['You go and wait by the bus. You give them twenty minutes. You’ve never given her that much of anything.', 'eejee: ...'] },
    ] },
  ], { priority: 78 }),
];

const rank = (n, title, beats, extra = {}, where = JAPAN) => ({ id: `khan.luft.rank.${n}`, trigger: 'turn', group: 'star', priority: 40 + (60 - Math.min(n, 60)) / 6, title, when: all(RUNNING, { notFlag: 'luftShutOut' }, where, ranked(n)), beats, ...extra });

const RANKS = [
  rank(50, 'THE TOP FIFTY', [
    'The new world rankings are out, and Eureka Lüft’s in the top fifty. She’s never been on the front page of it before. She’s down at the bottom, in very small type.',
    'You’ve put a ring around it, and you’ve pinned it up next to the goddesses.',
    { if: HOME, then: ['luft: Did they spell it right?', 'player: They’ve forgotten the dots!', 'luft: Figures.', { if: SINGLE, then: ['She comes over to look. It’s the closest that she’s stood to you in weeks. She puts her finger on her own name, and she leaves it there.'], else: ['She comes over to look, with her chin on your shoulder. She puts her finger on her own name, and she leaves it there.'] }], else: ['You kiss the paper. It comes off on your lips.'] },
    'It’s working. You’ve known it all along, and now there’s a number on it.',
    { do: { m: { heresy: -3, stress: -3 } } },
  ]),
  rank(20, 'THE TOP TWENTY', [
    'She’s in the top twenty in the world! There’s a man here from a newspaper, and he’d like to know how she does it.',
    'luft: I’ve got a Khan.',
    'He laughs, and he writes it down. He thinks that it’s a joke.',
    'reporter: And what does your Khan think of your success?',
    'luft: Ask her.',
    { choice: [
      { text: '“It’s the goddesses who run in her!”', do: { rivalry: { luft: 5 }, m: { heresy: -4 }, add: { heard: 1 } }, then: ['You give him forty minutes on it. Lüft’s name’s in the headline, and there are two lines about her, and the rest’s about the church.', 'She cuts out the two lines.'] },
      { text: '“She did it herself.”', do: { bond: { luft: 5 }, m: { heresy: 5 } }, then: ['The man writes that down, too. Lüft’s staring at you.', 'luft: Who are you?', 'She’s in a strange mood for the rest of the day. She runs terribly.'] },
    ] },
  ]),
  rank(10, 'THE TOP TEN', [
    'Lüft’s in the top ten. She has a sponsor now, and a coat with her own name in it, and a first-year asked her to sign a cast.',
    'Lüft has no fingernails left. She had to hold the pen in her fist.',
    'You’ve seen the girl since. She’s started running at five in the morning, by herself, and she has a picture of Lüft inside the lid of her desk. In the picture, Lüft’s being sick.',
    { if: LOVER, then: ['luft: Top ten, dude. In the world.', 'player: In the world!', 'luft: So how many more is that?', 'You count them for her on her own toes. She falls asleep before you get to the other foot.'], else: ['luft: What do I have to get to?', 'It’s the first thing she’s said to you since Monday.', 'player: First.', 'luft: And then you’ll leave me alone?', 'player: Then you’ll never have to see me again!', 'She nods. She writes a one on the back of her hand.'] },
    { do: { m: { heresy: -4, stress: 2 } } },
  ]),
  rank(5, 'THE TOP FIVE', [
    'There are five names at the top of the world, and one of them’s Lüft’s. Somebody else has had to get off.',
    'The Director has a cake for her, and a banner. Lüft stands underneath it with a paper hat on. She has her plugs in, and people keep on hugging her from behind, and you can see her count to three each time before she turns around.',
    'director: Splendid! Simply splendid! Such spirit! What’s your secret, my dear?',
    'luft: I’m scared all the time.',
    'director: Ha ha ha! …Ha.',
    'Lüft cuts the first slice, and she brings it all the way across the room, on a napkin, and she gives it to you.',
    'You don’t know what it means. You eat it. It has strawberries in it. She stands there and watches until it’s gone.',
    { do: { m: { heresy: -5, stress: 6 }, rivalry: { luft: 3 } } },
  ], {}, GROUNDS),
  rank(2, 'SECOND', [
    'She’s second in the world. There’s one name above hers.',
    'You can’t sleep, and you can’t eat, and you’ve had to tell Eejee to calm down. They’re lighting up the entire street.',
    { if: LOVER, then: [
      'Lüft’s lying across your lap with her eyes open.',
      'luft: What if I get there, and I still need you to do it?',
      'player: To do what?',
      'luft: To say it.',
      'You have a hand in her hair. You leave it there. You don’t know what to do with it.',
      'player: You won’t.',
      'luft: You don’t know that.',
    ], else: [{ if: BY_POST, then: [
      'You walk to the post office twice a day, and there’s nothing for you. You’ve bought a bus ticket, and an air ticket, and you’ve sold the good saddlebag to do it.',
      'You don’t go. You’d only be standing there. She runs so well on what you’re not saying to her.',
    ], else: [
      'You go to look at her. She’s out on the straight in the dark, running at nothing, and she has her lips pulled back from her teeth.',
      'It’s the most beautiful thing that you’ve ever seen anyone do. There’s so little of her left. It’s all just legs.',
      'She sees you. She doesn’t slow down, and she doesn’t speed up. You don’t think you’re even what it’s about anymore.',
    ] }] },
    { do: { m: { heresy: -5, stress: 5 } } },
  ], {}, {}),
  {
    id: 'khan.luft.rank.steppe', trigger: 'turn', group: 'star', priority: 46, title: 'THE FAX', sub: 'The post office in Mörön', when: all(RUNNING, STEPPE, { flag: 'oathBest', lte: 10, gte: 3 }),
    beats: [
      { if: LOVER, then: [
        'The world rankings come on Tuesdays. Lüft waits outside, because of the machine, and you go in and get them.',
        'player: {flag:oathBest}!',
        'luft: Is that good?',
        'player: In the world, Lüft!',
        'She takes the paper from you. She has mud up to her knees, and a cut on her lip where she’s bitten it, because you told her to.',
        'luft: Your grandma’s going to make me eat a whole sheep.',
      ], else: [
        'The world rankings come on Tuesdays. The woman’s started putting a circle around Lüft for you, so that you’ll find her faster.',
        'She’s number {flag:oathBest}. In the world!',
        'She asks if it’s your sister.',
        'player: No. It’s my work.',
        'The woman looks at the photograph on the sheet for a bit, and then at you. She doesn’t draw a circle the week after.',
      ] },
      { do: { m: { heresy: -4, stress: 2 } } },
    ],
  },
  {
    id: 'khan.luft.oath.g1', trigger: 'turn', group: 'star', priority: 74, title: 'HER FIRST G1', when: all(RUNNING, not(BY_POST), { notFlag: 'luftShutOut' }, { flag: 'oathG1', gte: 1 }),
    beats: [
      'Lüft’s won a G1. She’s won the {flag:oathLastRace}, and she did it with her teeth bared, and she looked for you in the stand before she’d even looked at the clock.',
      { if: any(HOME, IN_GER), then: ['There’s a box from König outside the door.'], else: { if: OUTSIDE, then: ['She comes out to the gate to find you, and she sits down on the wall. She has a box with her, from König.'], else: ['There’s a box from König outside her door. She hasn’t picked it up, so you do it, and you bring it in to her.'] } },
      'It’s a pair of silver spurs. The card says “Ritterin Eureka. Z.”',
      'It’s what they give you in Bavaria when you’ve been made a knight. She’s wanted those since she was four.',
      'She has them in her lap. She isn’t crying, and she isn’t smiling, and she’s turning one of the little wheels with her thumb.',
      'luft: I thought it’d be louder.',
      'player: What would?',
      'luft: I don’t know. In here.',
      { choice: [
        { text: '“You were magnificent.”', do: { bond: { luft: 6 }, m: { heresy: 3, stress: -3 }, fn: addStrain(-8, 'luft') },
          then: ['She waits. She has her head on one side, and she’s waiting for the other half of it.', 'player: That’s all. You were magnificent.', 'luft: …You can’t do that, Khan. You can’t just do that.', 'Now she’s crying.'] },
        { text: '“Your left hand was lazy.”', eejee: 'byerley', words: ['Don’t let her rest.', 'Say it.'], do: { rivalry: { luft: 10 }, bond: { luft: -4 }, m: { heresy: -6, stress: 6 }, fn: addStrain(6, 'luft') },
          then: ['It’s what the old woman would’ve said to her. Lüft closes her eyes.', 'luft: Yeah. I know.', { if: any(HOME, IN_GER), then: ['She puts the spurs back in the box, and she puts the box under the bed, and you can hear her out there an hour later, turning left.'], else: ['She puts the spurs back in the box, and she goes off to train, and she does nothing but left turns for an hour.'] }] },
        { text: 'Put them on her.', do: { bond: { luft: 9 }, m: { stress: -5, heresy: 2 } },
          then: ['You kneel down and do up the buckles over her socks. She holds on to your shoulder for balance. She forgets to let go of it afterward.', 'She takes one step, and they jingle, and it hurts her. She takes another one.'] },
      ] },
    ],
  },
];

// ═════════════════════════ BROKEN ═════════════════════════

const BREAKS = [
  {
    id: 'khan.break.luft', title: 'BEFORE FIVE',
    beats: [
      { if: BY_POST, then: [
        'There’s a telephone call for you at the post office. The woman’s sent her son to run and get you, and he’s run all the way.',
        'trainer: It’s Hisame. I thought you’d want to hear it from me. Then I thought you wouldn’t. Then I thought you’d better.',
        'player: What is it, Hisame-sama?',
        'trainer: She was out there all night, kid. The night watchman saw her at two, and he figured she’d go in. Her leg went a bit before five.',
        'trainer: He says that she was talking the whole time. In somebody else’s voice, he said. He got scared, and he didn’t want to go near her.',
        'You have her last letter in your pocket. You sent her one on the same day. It’ll be there on Thursday.',
        'player: Is she asking for me?',
        'trainer: No.',
        'The line hisses for a while.',
        'trainer: She keeps asking what her time was.',
      ], else: [
        'Eejee wakes you before five. They want you out there, and they want you to hurry.',
        { if: IN_GER, then: ['It’s still dark on the flat. There’s a path worn into the grass out there, and it goes around the ger, and around it, and around it. She’s been running all night.'], else: [{ if: OUTSIDE, then: ['You’re through the hole in the back fence before you’ve got your coat done up.'] }, 'Lüft’s on the straight. She’s been out here all night. There’s a path worn into the dirt, and it only goes around.'] },
        'Her left foot’s coming down a bit crooked. Each time it lands, she makes a little noise.',
        'player: Lüft.',
        'luft: Time me.',
        'player: Stop. Come here to me.',
        'luft: I’m not done! Time me! Say the thing!',
        'player: Which thing?',
        'luft: You know which fucking thing! I can’t go if you don’t say it! I’ve been trying to say it, and I don’t do it right!',
        'She’s come right up to you. Her eyes are swollen half shut, and they won’t stay still. There’s blood in her socks, and she smells like something that’s been left in a bag.',
        { if: LOVER, then: ['You gave her that scarf. She’s sucked on one end of it until it’s soaked through.'] },
        'eejee: ..!',
        'They’re so bright.',
        { choice: [
          { text: 'Say it.', eejee: 'byerley', words: ['Say it.', 'She asked for it.', 'Now.'], do: { m: { heresy: -5, stress: 12 }, add: { cruelties: 1 } },
            then: ['You say it. You’ve said it so often that you don’t have to think.', 'She nods along with it. Her whole face goes smooth. Then she turns around, and she goes.'] },
          { text: '“No. It’s finished. Come inside.”', do: { m: { heresy: 5, stress: 8 } },
            then: ['luft: Please. Please, I can do it, I’ve just got to– Khan, please!', 'You don’t say it. So she says it to herself, out loud, in your voice. She has it exactly right, down to the “my dear.”', 'Then she turns around, and she goes.'] },
        ] },
        'She gets about two furlongs. You can hear the bone from where you’re standing.',
        'She doesn’t stop right away. She takes a few more steps on it.',
        'When you get to her, she’s on her back. There’s a bend in her shin, and it’s in the wrong place, and the sock’s filling up. She isn’t screaming. She’s looking straight up, and her lips are moving.',
        'player: What? What are you saying?',
        'You have to get down on your hands and knees to hear it.',
        'luft: Was it fast?',
      ] },
      { do: { m: { stress: 14 }, flags: { lu_broke: true } }, silent: true },
      { if: SINGLE, then: [{ do: { flags: { luftShutOut: true } }, silent: true }] },
    ],
  },
  {
    id: 'khan.luft.oath.ward', trigger: 'turn', group: 'luftOath', priority: 72, title: 'VISITING HOURS', sub: 'The hospital', when: all(OATH, { flag: 'oathOut' }, { flag: 'lu_broke' }, JAPAN),
    beats: [
      'There’s a steel frame on Lüft’s leg, with pins that go in through the skin. They’ve given her a room at the end of the hall, because of the noise.',
      { if: LOVER, then: [
        'You sleep in the chair. The nurses have stopped telling you to leave.',
        'luft: You’re snoring.',
        'player: I’m awake!',
        'luft: I know. I was just saying. You were, before.',
        'You clean around the pins for her with a cotton bud, twice a day. There are six of them. She looks out of the window while you do it, and she tells you what the cars are.',
        'luft: Blue one. White one. Truck.',
        'luft: Khan? When I’m better, are you going to do it again?',
        'You have the bud in your hand. It’s come away yellow.',
        { choice: [
          { text: '“I don’t know.”', do: { bond: { luft: 6 }, m: { stress: 5, heresy: 3 } }, then: ['luft: Okay.', 'luft: Red one.'] },
          { text: '“Yes.”', do: { bond: { luft: -2 }, m: { stress: 7, heresy: -4 } }, then: ['She nods. She goes on nodding for a while.', 'luft: White one.'] },
        ] },
      ], else: [
        'You aren’t on the list. There’s a list, on a clipboard, and the nurse has looked at it twice.',
        'So you stand in the parking lot. It’s the third window from the left. You’ve brought the drum, and you don’t play it.',
        'She comes to the window on the second day. She’s in a wheelchair, and she has her forehead on the glass.',
        'She looks at you. You look at her. She lifts up her hand, and you think that she’s going to wave.',
        'She’s pulling down the blind.',
        { choice: [
          { text: 'Stay until it’s dark.', do: { m: { stress: 7, heresy: 2 } }, then: ['You stay for five nights in a row. There’s a guard, and he gives you a can of coffee. He thinks that you’re family.'] },
          { text: 'Go to the church, and ask them why.', do: { m: { heresy: -5, stress: 4 } }, then: ['You ask them until your voice goes. The stove ticks. One of the old women puts her coat around you, and she goes home without it.'] },
        ] },
      ] },
    ],
  },
  {
    id: 'khan.back.luft', title: 'HER FIRST DAY BACK',
    beats: [
      { do: { flags: { luftShutOut: false } }, silent: true },
      { if: BY_POST, then: [
        'You ring Tokyo, on the day that the frame’s supposed to come off. She picks it up.',
        'luft: Hey.',
        'player: Is it off?',
        'luft: Yeah. It’s so skinny. It’s got hair on it.',
      ], else: [
        { if: IN_GER, then: [
          'They took the frame off Lüft’s leg on Monday, at the hospital in Mörön. She’s standing at the fence in her tracksuit, and she hasn’t gone through the gap.',
        ], else: [
          { if: OUTSIDE, then: ['You come in over the back fence, while the guard’s having his breakfast.'] },
          'They took the frame off Lüft’s leg on Monday. She’s standing at the rail in her tracksuit, and she hasn’t gone through the gate.',
        ] },
        'Her left calf’s about as thick as your wrist. There are two rows of small purple holes in it.',
        'She hears you coming. You see her shoulders go up.',
        'luft: Hey.',
        'player: Good morning.',
      ] },
      'luft: The doctor said I almost lost it. He said he’d never seen anyone run on one like that.',
      'You’ve prayed since it happened. You’ve asked all three of them the same question each night, and they haven’t told you the same thing twice.',
      'luft: So? What is it? Come on. I know you’ve got something.',
      { prompt: 'She’s waiting for it.', choice: [
        { text: 'Let her go.', hint: 'No more pushing, for good.', do: { fn: afterBreak('drop') },
          then: [
            'player: I haven’t got anything. I’ll never do it again.',
            'luft: What?',
            'player: You’re free of me.',
            'You’d thought that she’d be glad.',
            'luft: So what was it for? Khan! What was all of it fucking for, then?!',
            'You haven’t got an answer for her. You tell the goddesses what you’ve done, that night, on your knees. They don’t say one word.',
            { do: { m: { heresy: 10, stress: 6 }, bond: { luft: 10 }, queue: { id: 'khan.luft.after.drop', in: 3 } } },
          ] },
        { text: 'Say that you’re sorry.', hint: 'Heresy up · she hates you less', do: { fn: afterBreak('sorry') },
          then: [
            { if: BY_POST, then: ['player: I’m sorry.', 'You’ve never said it to her before. The woman behind the counter’s stopped stamping things.'], else: [
              'You get down on your knees in the dirt, and you put your forehead on her shoe.',
              'player: I’m sorry. I’m so sorry.',
              { if: IN_GER, then: ['luft: Get up. Dude, get up, your grandma can see.', 'player: Let her see!'], else: ['luft: Get up. Dude, get up, people can see.', 'player: Let them see!'] },
            ] },
            'luft: You’re still going to do it, though.',
            'player: Not like that.',
            'luft: But you’re still going to do it.',
            'You swore an oath. You can’t say no to her, so you say nothing, and she breathes out through her nose.',
            { if: BY_POST, then: ['luft: I’ve got to go. I’ve got physio.'], else: ['She hits you in the chest with her fist. It isn’t very hard. She does it again, and then she leaves it there, with your coat in it.'] },
            { do: { queue: { id: 'khan.luft.after.sorry', in: 3 } } },
          ] },
        { text: '“They’ve had all this time without you.”', hint: 'She hates you more · worn down already', eejee: 'byerley', words: ['Again.', 'She’s rested.', 'Now.'], do: { fn: afterBreak('again') },
          then: [
            'player: They’ve been running, and you’ve been lying in bed like a fat old queen! König hasn’t asked about you once!',
            'She goes white. Then she goes red, from the neck up.',
            'luft: There it is.',
            'She laughs. It goes on for too long, and it has no air in it.',
            'luft: Goddesses, I missed that. Isn’t that so fucked up?',
            { if: BY_POST, then: ['You can hear her tying her shoes.'], else: [{ if: IN_GER, then: ['She goes through the gap. She runs like there’s nothing the matter with her at all, and you go behind the ger, and you throw up on your boots.'], else: ['She goes through the gate. She runs like there’s nothing the matter with her at all, and you go behind the shed, and you throw up on your boots.'] }] },
            { do: { m: { stress: 10, heresy: -4 }, queue: { id: 'khan.luft.after.again', in: 3 } } },
          ] },
      ] },
    ],
  },
  {
    id: 'khan.break2.luft', title: 'OKAY',
    beats: [
      { if: BY_POST, then: [
        'You ring Lüft at four in the morning, and she picks it up on the first ring. She always does now.',
        'You tell her that she’s slow, and she says, “Okay.”',
        'You try the one about her sister, and the one about the car. She says okay to both of them. You can hear a tap dripping behind her.',
      ], else: [
        'You told Lüft this morning that she was slow, and she said, “Okay.”',
        'So you tried the one about her sister. You tried the one about the car. She said okay to both of them. She was tying her shoe.',
        { if: IN_GER, then: ['She’s sitting on the grass now, out on the flat, and the sheep are having to walk around her.'], else: ['She’s sitting on the grass now, in the middle of the track, and people are having to run around her.'] },
        'player: Get up!',
        'luft: Okay.',
        'She gets up, and she stands there. You wait for her to look at you the way she does, with all of her teeth.',
      ] },
      'player: You’re a coward and a fraud, and your own house threw you out with the slops!',
      'luft: Yeah.',
      'You’ve been hitting that wall for all this time, and there was always something on the other side of it that hit back. You listen for it.',
      'eejee: ..?',
      'They don’t know, either.',
      'player: Say something. Tell me to fuck off.',
      'luft: Fuck off.',
      'She says it like she’s reading it off a card.',
      'player: You hate me!',
      'luft: I don’t think I do. I’m just really tired, Khan.',
      { if: BY_POST, then: [
        'She doesn’t hang up on you. She’s put the receiver down on the table, and she’s walked away from it, and you can hear her feet, and then a door.',
        'You stay on the line until your money’s gone.',
        'Hisame-sama writes to you. It’s two lines. Lüft’s signed the form, and she’s given the boots to a first-year.',
      ], else: [
        'Her hand’s hanging open at her side. You pick it up, and you hit yourself in the face with it. When you let go of it, it falls straight back down again.',
        { if: LOVER, then: [
          'luft: I still love you, I think. I can’t really feel it.',
          { if: STEPPE, then: [
            'She signs the form that afternoon, at the post office in Mörön, and the woman faxes it for her. She’s never going to race again.',
            'You put her into the furs, and Emee puts a hot stone at her feet.',
          ], else: [
            'She signs the form that afternoon. She’s never going to race again.',
            'You put her into bed.',
          ] },
          'You take her running shoes off, and you tie the laces together, and then you stand there with them in your hand, and you don’t know where they go.',
        ], else: [
          { if: HOME, then: [
            'She signs the form that afternoon. By four, her bag’s in the hall, and there’s a taxi at the gate with its lights on.',
            'She’s left her boots behind. They’re next to the bed, side by side, and she’s polished them.',
            'You look for something else of hers. You take the drawers out, and you look under the radiator, and you look all night long.',
          ], else: [
            'She signs the form that afternoon. By four, there’s a taxi at the gate with its lights on, and her bag’s already in it.',
            'She gives her boots to the guard on her way out. She’s polished them. He doesn’t know what to do with them, so he gives them to you.',
            'You hold them in your lap all night.',
          ] },
        ] },
      ] },
      { do: { m: { stress: 22, heresy: 8 } }, silent: true },
      { if: SINGLE, then: [{ do: { flags: { luftShutOut: true }, bond: { luft: -20 } }, silent: true }] },
    ],
  },
  // ── a month later ──
  {
    id: 'khan.luft.after.drop', title: 'NOTHING TO DO',
    beats: [
      'You haven’t said a bad word to Lüft in a month. You wake up at five, and you have nobody to make great.',
      { if: BY_POST, then: ['There’s a letter from her. You’re so afraid of it that you make your grandmother open it.', 'It has no letter in it. It’s only a photograph. She’s on a beach somewhere, with a crutch, and her mouth’s full of egg sandwich.'], else: [
        { if: IN_GER, then: ['She jogs now, if she feels like it. You watch her from the roof of the truck. She goes as far as the river, and she stops, and she looks at a bird.'], else: [
          { if: OUTSIDE, then: ['You’ve come in over the back fence, and you’re right at the top of the stand, where the guard won’t look.'] },
          'She jogs now, if she feels like it. You watch her from the stand. She goes twice around, and she stops, and she looks at a bird.',
        ] },
        'She’s so slow! It makes your teeth hurt.',
        { if: LOVER, then: ['She sees you up there. She climbs up, one step at a time, with her bad leg first, and she sits down next to you. She doesn’t lean on you. She’s sitting very straight.'], else: ['She sees you up there. She thinks about it. Then she climbs up, one step at a time, with her bad leg first, and she sits down with four seats in between you.'] },
        'luft: I keep waiting for it.',
        'player: I know.',
        'luft: I don’t know how fast to go when nobody’s being a bitch to me.',
        'player: You could go at the speed that you like.',
        'luft: I don’t know what that is.',
      ] },
      'eejee: ...',
      'They’ve been sitting with their light turned to the wall.',
      { do: { bond: { luft: 6 }, m: { stress: -5, heresy: 3 } } },
    ],
  },
  {
    id: 'khan.luft.after.sorry', title: 'BEING NICE', when: OATH,
    beats: [
      { if: BY_POST, then: [
        'You’ve been writing her nice letters. You’ve sent her four. You’ve told her about the weather, and you’ve told her that she has lovely handwriting.',
        'She’s sent them all back in one envelope. She’s written on the front of it, “Which one of these is it in?”',
      ], else: [
        'You’ve been nice to Lüft for a month. You’ve held doors for her. You’ve told her that she has lovely handwriting.',
        { if: IN_GER, then: ['She’s stopped sleeping. She sits up behind the stove, where she can see the door and both of your hands.'], else: ['She’s stopped sleeping. She has her back to a wall in each room that she’s in.'] },
        'luft: When’s it coming?',
        'player: When’s what coming?',
        'luft: The big one. You’re being so nice, dude. It’s going to be so fucking bad.',
        'player: There isn’t one.',
        'luft: Just tell me what day.',
      ] },
      { choice: [
        { text: '“There isn’t a day. I promise you.”', do: { bond: { luft: 6 }, m: { heresy: 4 }, fn: addStrain(-10, 'luft') }, then: ['She doesn’t believe you. She writes something small on the calendar, on today’s square. It’s a little circle.', 'There are nine of them by the end of the month. On the tenth day, she sits with her back to the door.'] },
        { text: '“Thursday.”', do: { rivalry: { luft: 9 }, m: { heresy: -4, stress: 5 }, fn: addStrain(8, 'luft') }, then: ['You see all of the breath go out of her. Her shoulders come down.', 'luft: Okay. Thursday. Thank you.', 'She sleeps like a stone until Wednesday.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.after.again', title: 'FASTER', when: OATH,
    beats: [
      'She’s faster than she was before it broke. Hisame-sama doesn’t understand it. The doctor’s asked if he can write a paper about her.',
      'There’s a dent in the front of her shin that you could put your thumb in. She runs with her head tipped to the right now, away from it.',
      { if: BY_POST, then: ['She has a new thing that she does. When you ring her, she says it first.'], else: ['She has a new thing that she does. When you come in, she says it first.'] },
      'luft: Slow. Lazy. Thrown out with the trash. My sister’s ashamed of me. Did I miss one?',
      'player: No.',
      'luft: Good. Then I’ll go and do my laps.',
      'She’s so cheerful about it. You stand there with your mouth open. You’d had one all ready for her, and it was one of those.',
      { if: LOVER, then: ['She kisses you on her way out the door. Her lips are so dry that they catch on yours.'] },
      { do: { m: { stress: 8, heresy: -3 }, rivalry: { luft: 3 } } },
    ],
  },
];

// ═════════════════════════ AFTER YOU’VE LET HER GO ═════════════════════════

const LET_GO = all(SWORN, SINGLE, { flag: 'oathAfter', eq: 'drop' }, { bond: 'luft', lt: 40 }, JAPAN);
const FREE = [
  {
    id: 'khan.luft.s.free1', pool: 'social:luft', once: true, card: false, title: 'FOUR SEATS', when: all(LET_GO, GROUNDS, { seen: 'khan.luft.after.drop' }),
    beats: [
      'You sit down in the stand, and Lüft’s there already. There were four seats between you the last time. Today there are three.',
      'luft: What do you even do all day now?',
      'player: I pray.',
      'luft: What for?',
      'player: Your shin.',
      'She looks at her shin. She pulls her sock up over it.',
      'luft: It aches when it’s going to rain. It’s going to rain.',
      'It rains. Neither of you gets up. She has a hood, and after a while she holds one side of her jacket out over the empty seats, and you’re much too far away for it to be any use.',
      { do: { bond: { luft: 4 }, m: { stress: -3 } } },
    ],
  },
  {
    id: 'khan.luft.s.free2', pool: 'social:luft', once: false, cooldown: 4, weight: 6, card: false, title: 'TWO LAPS', when: LET_GO,
    beats: [
      { random: [
        ['Lüft’s jogging. You ask her if you can come, and she says that it’s a free country. You go around twice with her, at the back, with your mouth shut.', 'luft: You’re doing that breathing thing.', 'player: I’m sorry!', 'She slows down, and she makes you go in front.'],
        ['You’ve brought an egg sandwich. She takes it from you without making you try it first. You go around the corner, and you have to sit down for a minute.'],
        ['She’s playing chess by herself. She lets you watch. When she’s about to lose, she turns the board around, and she looks at it from the other side, and she’s about to lose there as well.', 'luft: Huh.', 'She thinks about that for the rest of the afternoon.'],
      ] },
      { do: { bond: { luft: 3 }, m: { stress: -2 } } },
    ],
  },
  {
    id: 'khan.luft.s.free3', pool: 'social:luft', once: true, card: false, title: 'SHE’S ANGRY', when: all(LET_GO, GROUNDS, { seen: 'khan.luft.s.free1' }),
    beats: [
      'Lüft comes up to you outside the canteen. You can tell from her walk that it’s been building up since the morning.',
      'luft: I was good! I was already good! I was going to be good on my own, and now I’ll never know, because you had to fucking– because you couldn’t just let me!',
      'People have stopped with their trays.',
      'luft: I liked you! You were my friend, dude! I’d only had, like, one!',
      'player: I know.',
      'luft: You don’t get to say that you know!',
      'She’s crying so hard that she has to hold on to the bicycle rack. You stand there. You have a mandarin in your pocket, and you’re holding on to it.',
      'You don’t say anything about the goddesses.',
      { do: { bond: { luft: 7 }, m: { stress: 4, heresy: 3 } } },
    ],
  },
  {
    id: 'khan.luft.e.free', pool: 'evening:luft', once: false, cooldown: 5, card: false, title: 'STILL HERE', when: LET_GO,
    beats: [
      { random: [
        ['You knock, and you wait. You never used to wait.', 'luft: What do you want?', 'player: Nothing! I’ve brought tea.', 'She drinks it in the doorway, with her foot against the bottom of the door. It takes her twenty minutes. She gives you the cup back, and she says good night.'],
        [{ if: PROGRAM, then: ['Lüft’s doing her homework, and you’re doing yours. You’re each at your own end of the table.'], else: ['Lüft’s reading, and you’re sewing. You’re each at your own end of the table.'] }, 'luft: You’re humming.', 'player: I’ll stop!', 'luft: No, it’s.. I was waiting for the words. There weren’t any.', 'You hum until ten.'],
      ] },
      { do: { bond: { luft: 3 }, m: { stress: -2 } } },
    ],
  },
  {
    id: 'khan.luft.s.cast', pool: 'social:luft', once: false, cooldown: 2, priority: 5, card: false, title: 'THE FRAME', when: all(OATH, { flag: 'oathOut' }, LOVER),
    beats: [
      { random: [
        ['Lüft can’t get up, so you’re doing her hair. You’re doing her nails, too, and her laundry.', 'luft: You don’t have to do all this.', 'player: Yes, I do.', 'She lets you. She has her eyes on the ceiling, and she’s flexing the toes that stick out at the end.'],
        [{ if: STEPPE, then: ['You’ve carried her outside, and you’ve put her down on a sheepskin by the fence. It hurt her, and she doesn’t say so.', 'She looks at the path that she ran around the ger. You turn her around, so that she’s facing the other way.', 'luft: Turn me back.'], else: ['You’ve pushed her outside in the chair, all the way out to the far turn, where the trees are. It’s very bumpy, and she doesn’t say so.', 'She looks at the track. You turn the chair around, so that she’s facing the other way.', 'luft: Turn it back.'] }],
        ['She beats you at chess three times. She does it with a thermometer in her mouth.', 'luft: You’re letting me win.', 'player: I’d never!', 'You’re not. You’ve only been looking at her leg.'],
      ] },
      { do: { bond: { luft: 3 }, m: { stress: 2 } } },
    ],
  },
];

export default {
  push: { luft: { open: OPEN, methods: METHODS } },
  raceday: { luft: RACEDAY },
  events: [...OATH_DAYS, ...STARS, ...RANKS, ...BREAKS, ...FREE],
};
