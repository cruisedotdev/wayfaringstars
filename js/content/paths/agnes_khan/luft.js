// Eureka Lüft, Khan's roommate: the friend, the girl she falls in love with, and (when the oath is hers) the
// girl she's hurting. The pushing itself, the breaks and what winning does to her are in rival_luft.js.
//
// Flags set here:
//   sore_luft       you know where it hurts: the house, and her sister (she tells you, or the letter does)
//   luftDrinkKnown  you've seen her drink · toldRaid: 'luft'  you've told her about the raid
//   lu_drum         'loud' | 'soft'  how you play at five · lu_chess  you've played her
//   lu_noted        you wrote it down · lu_swim  0–3, how well you swim · lu_told  people know about the two of you
//   lu_rule         'sworn' | 'refused'  no pushing inside the room (together, and she's your oath)
import { after, before, between, addStrain } from './mech.js';

const all = (...x) => ({ all: x });
const any = (...x) => ({ any: x });
const not = (x) => ({ not: x });

const SWORN = { flag: 'oath', eq: 'luft' };
const OATH = all(SWORN, { notFlag: 'oathLost' });
// An ordinary friend: she was never your oath, or you let her go and she's come round.
const PAL = any(not(SWORN), all(SWORN, { flag: 'oathAfter', eq: 'drop' }, { bond: 'luft', gte: 40 }));
const LOVER = { rstage: 'luft', gte: 3 };
const SINGLE = { rstage: 'luft', lt: 3 };
const LET_GO = all(SWORN, SINGLE, { flag: 'oathAfter', eq: 'drop' }, { bond: 'luft', lt: 40 });
const POST = { phase: 'post' };
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const CHURCH = any({ flag: 'kHome', eq: 'church' }, { flag: 'expelled' });
const JAPAN = not(STEPPE);
const PROGRAM = { phase: 'program' };   // over as soon as you're expelled: then it's `post` too
// Friendly with you, one way or the other. A sworn rival who's in your bed counts (BOTH); one who isn't doesn't.
const WARM = any(PAL, LOVER);
const COLD = not(WARM);
// She can't get about. HURT: the attack, a collarbone and two ribs (zange.js), until January 2004. FRAME: you
// broke her leg, and it's in the frame (rival_luft.js).
const HURT = all({ flag: 'luftHurt' }, before(2004, 0));
const FRAME = all(OATH, { flag: 'oathOut' });
const FIT = all(not(HURT), not(FRAME));
// She trains and races: not hurt, not let go, and not finished for good after the second break.
const RACING = all(FIT, not(all(SWORN, { flag: 'oathLost' })));
// You still share Room 214: the Program, and not moved out or thrown out.
// (luftShutOut: she's next door, or gone.)
const SHARE = all(PROGRAM, { notFlag: 'dormD' }, { notFlag: 'expelled' }, { notFlag: 'luftShutOut' });
// The same, and she's on her feet.
const ROOM = all(SHARE, FIT);
// The same room as alumnae, once you've followed her.
const HOME = any(ROOM, all(POST, { flag: 'kHome', eq: 'follow' }, { notFlag: 'dormD' }, { notFlag: 'luftShutOut' }, FIT));
// Under the same roof, wherever it is.
const WITH = any(HOME, all(POST, STEPPE, LOVER));
const FRIEND = all(ROOM, PAL);
const HURTING = all(OATH, SINGLE);     // she's your oath, and she isn't yours
const BOTH = all(OATH, LOVER);         // she's your oath, and she's in your bed
const LOUD = { flag: 'lu_drum', eq: 'loud' };
const KNOWS_DRINK = { flag: 'luftDrinkKnown' };

// ═════════════════════════ THE STORY ═════════════════════════

const STORY = [
  {
    id: 'khan.luft.drum', trigger: 'turn', group: 'luftArc', priority: 45, when: all(between([2002, 1], [2002, 6]), ROOM),
    title: 'FIVE O’CLOCK', sub: 'Room 214 · Dormitory B',
    beats: [
      { do: { meet: ['luft'] }, silent: true },
      'You’ve played the drum at five in the morning since you were six, and the goddesses have never complained about it.',
      'Your new roommate has. She’s sitting up in the other bed with a pillow folded over her head and both elbows clamped against it.',
      'luft: Dude. It’s five.',
      'player: Yes! It is always five! That is when they listen!',
      'luft: It hurts.',
      'player: Prayer hurts! That is how you know it’s working!',
      'luft: No, my ears. It really hurts, like getting hit. I told the staff. They said they told you.',
      'They did tell you. You’d thanked the goddesses for it on the spot, because it sounded so convenient.',
      'Her eyes are watering. She wipes them on the pillowcase and glares at you like you’re the one who made her cry, and you did.',
      'You’re still holding the drum. Your grandmother stretched that skin for you by hand.',
      'eejee: ..?',
      'They’d like it to be played the way it’s always been played.',
      { prompt: 'It’s two minutes past five.', choice: [
        { text: '“The goddesses were here first!” Play it through.', eejee: 'byerley', words: ['Louder.', 'It’s five.'],
          do: { rivalry: { luft: 7 }, bond: { luft: -3 }, m: { heresy: -2 }, flags: { lu_drum: 'loud' } },
          then: [
            'You play it through to the end, like at home.',
            'She doesn’t shout at you. She pulls her boots on without any socks, and she goes out, and a minute later you can see her from the window, running laps in the dark.',
            'She’s so fast when she’s angry!',
          ] },
        { text: 'Play it with two fingers.',
          do: { bond: { luft: 6 }, rivalry: { luft: 3 }, m: { heresy: 1, gGodolphin: 1 }, flags: { lu_drum: 'soft' } },
          then: [
            'You play it with two fingers, out by the rim. It’s a pitiful noise, and you say sorry to all three of them for it.',
            'Lüft takes the pillow off her head and listens for a while.',
            'luft: That’s fine, actually.',
            'player: It is humiliating!',
            'luft: Thanks.',
          ] },
        { text: 'Put the drum down and sing it instead.',
          do: { bond: { luft: 3 }, rivalry: { luft: 5 }, flags: { lu_drum: 'soft' } },
          then: [
            'player: Then I shall sing!',
            'luft: No. Wait–',
            'You have a very large voice for your size. You’ve been told so in two countries.',
            'A boot hits the wall next to your head. Then there’s a knock from the other side of it, twice, very evenly.',
            'luft: Great. Now you’ve woken up my sister.',
            'player: Good! She could do with some religion!',
            'luft: Play the drum, dude. Just do it softly.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.luft.chess', trigger: 'turn', group: 'luftArc', priority: 35, chance: 0.5, when: all(between([2002, 4], [2002, 16]), ROOM),
    title: 'NINE MOVES', sub: 'Sunday afternoon',
    beats: [
      { do: { meet: ['luft'], flags: { lu_chess: true } }, silent: true },
      'Lüft plays chess against herself on Sundays, with a book of endgames open on her knee and her earplugs in.',
      'You’ve been watching for an hour. She’s just taken her own bishop, and she seems pleased and furious about it.',
      'player: Who is winning?!',
      'She takes one earplug out.',
      'luft: What?',
      'player: Who is winning?',
      'luft: Me.',
      'player: Then I shall play the one who’s losing! Move over!',
      'You’ve never played this game before, and you don’t mention it. You ask her which one’s the queen, and she puts her hand over her face.',
      'luft: The one with the crown, dude.',
      'player: They’ve all got crowns!',
      'You lose in nine moves. She’s reading her book in between them.',
      'player: You cheated!',
      'luft: At chess? How?',
      'player: You hid something from me!',
      'luft: I said check. Like, twice.',
      { prompt: 'She’s already putting the pieces back.', choice: [
        { text: '“Again!”', do: { rivalry: { luft: 6 }, bond: { luft: 4 }, stats: { intelligence: 4 } },
          then: [
            'You lose in eleven. Then you lose in seven, and you tell her that one was a test of her character.',
            'She’s laughing. She does it through her nose, with her mouth shut, and you’ve lived with her all this time and hadn’t heard it until now.',
            'luft: You keep running at me with everything you’ve got. Your king’s just standing there on his own.',
            'player: The king has the goddesses!',
            'luft: The king has a pawn.',
          ] },
        { text: '“Teach me, little German.”', do: { bond: { luft: 7 }, stats: { intelligence: 7 } },
          then: [
            'luft: Seriously?',
            'player: I am always serious!',
            'She clears off most of the board and starts you with a king and two rooks. She’s bossy about it, and a lot more patient than you’d expected.',
            'You learn how to walk a king into the corner, one row at a time, until there’s nowhere left for him to stand.',
            'player: That’s horrible! I love it!',
            'luft: Yeah. It’s my favorite.',
          ] },
        { text: 'Tip the board over.', do: { rivalry: { luft: 8 }, bond: { luft: -3 } },
          then: [
            'The pieces go everywhere. One of them rolls under the radiator.',
            'She gets down on her hands and knees and counts them back into the box. She counts them again, because there’s one missing.',
            'luft: What the fuck is wrong with you?',
            'player: You were going to win!',
            'luft: Yeah! That’s the point!',
            'You get it out for her with a ruler. It’s a pawn. She wipes the fluff off it with her shirt, and she doesn’t say thank you.',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.luft.farturn', trigger: 'turn', group: 'luftArc', priority: 40, chance: 0.4, when: all(between([2002, 8], [2002, 21]), ROOM),
    title: 'THE FAR TURN', sub: 'The training track · past eleven',
    beats: [
      { do: { meet: ['luft'] }, silent: true },
      'You’re at the window asking the goddesses for a sign when Eejee goes out through the glass and down toward the track.',
      'eejee: ..!',
      'So you go too, in your felt boots and your nightshirt.',
      'Lüft’s on the far turn, where the trees keep the traffic out. She runs there at night with her ears bare. In the daytime she runs with her shoulders up, waiting for the next bang. This is something else.',
      'Her feet hardly make a sound. She leans into the bend so hard that you’re sure she’ll go over, but she doesn’t, and on the next lap she leans harder.',
      'There’s so much in her! It’s right there in her legs, and she’s been using about a third of it.',
      'eejee: ..!',
      'You’ve never seen them so bright.',
      { prompt: 'She hasn’t seen you.', choice: [
        { text: 'Stay in the trees and watch.', do: { bond: { luft: 4 }, m: { gDarley: 2, heresy: -2 }, flags: { lu_saw: true } },
          then: [
            'You stay until your toes go numb.',
            'When she’s done, she stands there with her hands on her knees, grinning at the grass. She looks about ten years old.',
            'You don’t tell her that you were there. You tell the goddesses, at length.',
          ] },
        { text: 'Run out and race her.', eejee: 'darley', words: ['Run!', 'Catch her!'], do: { rivalry: { luft: 7 }, bond: { luft: 5 }, stats: { speed: 5 }, m: { energy: -6 }, flags: { lu_saw: true } },
          then: [
            'player: Heathen! Behind you!',
            'luft: Fuck! What the fuck, Khan?!',
            'She jumps about a meter sideways. Then she sees what you’re wearing.',
            'luft: Is that a nightshirt?',
            'player: Run!',
            'You start from the back, the way you like it, and you make up ground on her all the way around the bend. Then she hears you coming, and she just goes. You don’t get close to her again.',
            'You throw up in the hedge afterwards. She holds your hair back, and she’s laughing at you.',
            'luft: That was fun. You’re so weird.',
          ] },
        { text: 'Time her.', do: { rivalry: { luft: 5 }, bond: { luft: 1 }, stats: { intelligence: 5 }, flags: { lu_saw: true } },
          then: [
            'You count it on your rosary, one bead to the second. It’s the best lap she’s run all year, and she’s run it for a hedge.',
            'player: Why do you run like a coward in the daytime?!',
            'luft: Goddesses! How long have you been there?!',
            'player: Answer me!',
            'luft: Because there’s people in the daytime, dude.',
            'player: Then something shall have to be done about the people!',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.luft.sectionc', at: { calYear: 2002, turn: 22 }, group: 'luftArc', priority: 40, when: ROOM,
    title: 'SECTION C', sub: 'A week after the Tokyo Sports Hai',
    beats: [
      { do: { meet: ['luft'] }, silent: true },
      'Lüft ran the Tokyo Sports Hai last week, and you were in the stand with a banner.',
      'You’d worked on it for three evenings. It said SEAT 7 SHALL DEVOUR YOU ALL, and there was a wolf on it that came out looking like a potato.',
      'When the field came into the straight, the people around you all screamed at the same time, and you saw what it did to her. Her head went down, and she ran the last furlong like she was running through hail.',
      'So you turned your back on the race, and you told section C to be silent, or you’d eat their hands.',
      { if: { castRace: { id: 'luft', won: true } }, then: ['Section C stopped clapping. The rest of the stand didn’t, but she won in spite of them.'], else: ['Section C stopped clapping. The rest of the stand didn’t, so it wasn’t much help to her.'] },
      'Today Flora’s shown her a photograph of it. You’re standing on a seat with your mouth open.',
      'luft: Did you threaten to eat people?',
      'player: Only their hands!',
      'She holds the photograph up close to her face. She’s trying really hard not to laugh.',
      { choice: [
        { text: '“I shall do it at all of your races!”', do: { bond: { luft: 7 }, rivalry: { luft: 2 } },
          then: ['luft: Please don’t.', 'player: You would rather have the noise?!', 'luft: …Okay. Maybe just section C.', 'She keeps the photograph. It’s in the back of her chess book.'] },
        { text: '“They were only clapping, and you let it beat you!”', do: { rivalry: { luft: 8 }, bond: { luft: -2 } },
          then: ['She stops smiling.', 'luft: I know. I was there.', 'player: Then be angry about it!', 'luft: I am fucking angry about it!', 'She goes out to train, and she isn’t back until after lights out. Good! You can work with angry.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.bell', at: { calYear: 2002, turn: 23 }, group: 'luftArc', priority: 40, when: ROOM,
    title: 'NEW YEAR’S EVE', sub: 'Room 214 · 23:40',
    beats: [
      { do: { meet: ['luft'] }, silent: true },
      'The temple up the hill rings its bell a hundred and eight times on New Year’s Eve, to drive out people’s desires. You think it’s a stupid idea. You have excellent desires.',
      'Lüft read about it in a leaflet, and she’s been white in the face since lunch. She has her earplugs in, and a hat, and a blanket, and she’s in the wardrobe.',
      'player: Come out of there! You look ridiculous!',
      'luft: (through the door) How long does it go on for?',
      'player: A hundred and eight!',
      'luft: Minutes?!',
      'player: Bells!',
      'luft: Fuck.',
      'Then it starts. It isn’t even that loud from here, but you hear her head hit the back of the wardrobe.',
      { choice: [
        { text: 'Get in with her, and count.', do: { bond: { luft: 12 }, rivalry: { luft: 2 }, m: { stress: -6, gGodolphin: 1 } },
          then: [
            'There isn’t any room for two. You get in on top of her boots, and you pull the door shut.',
            'You hold your rosary up in front of her nose and move one bead along for each bell, so that she can see how many there are left.',
            'By the fortieth, she’s stopped jumping in between them. By the seventieth, she’s taken the beads off you, and she’s doing it herself.',
            'luft: Your elbow’s in my ribs.',
            'player: My elbow is holding you up!',
            'It’s over a little after midnight. You’re both soaked with sweat, and she still hasn’t given you your beads back.',
            'luft: Happy New Year, dude.',
          ] },
        { text: 'Drum in between the bells.', do: { rivalry: { luft: 10 }, bond: { luft: -1 }, m: { heresy: -2 } },
          then: [
            'She can’t be frightened if she’s angry, so you take the drum off its nail and hit it in between the bells.',
            'It works! By the thirtieth she’s out of the wardrobe with the hat still on, screaming at you in German, and she’s forgotten about the temple.',
            'She doesn’t have any voice left on New Year’s Day. You leave a mandarin on her pillow, and she throws it out of the window.',
          ] },
        { text: 'Go up there and make them stop.', do: { bond: { luft: 6 }, m: { energy: -5 } },
          then: [
            'It takes you twenty minutes to get there, and there’s a line of families waiting for their turn on the rope.',
            'player: You must stop at once! You are hurting a duchess!',
            'The old monk is very polite. He asks if you’d like a go.',
            'You ring number ninety-one yourself. It’s a magnificent noise, and you feel awful about it all the way home.',
            'luft: (in bed, with the hat on) Did it get louder at one point?',
            'player: No!',
          ] },
      ] },
    ],
  },
  {
    id: 'khan.luft.letter', trigger: 'turn', group: 'luftArc', priority: 55, when: all(between([2003, 2], [2003, 5]), ROOM),
    title: 'THE BLACK CREST', sub: 'Room 214',
    beats: [
      'There’s a letter on Lüft’s bed with a crest on the back of it, and she’s been sitting on the floor across from it since lunch.',
      'You know that crest. It’s on König’s jacket and König’s luggage, and very likely on König’s underwear.',
      'player: Is it a bomb?',
      'luft: It’s from my stepmother.',
      'player: So it is!',
      'She opens it with her thumb. It’s only a few lines. You watch her get to the end, and go back up to the top, and get to the end again.',
      'luft: She says my left hand’s lazy at the turn.',
      'player: It is!',
      'luft: She says she’s proud of me.',
      'Then she’s crying. It comes out of her nose, too, and she wipes it off on her sleeve.',
      'You don’t understand. It’s a perfectly good letter.',
      'luft: She threw me out, Khan! She had my bag put in the car before she’d even told me! And she’s been sitting there watching all my races?!',
      { do: { flags: { sore_luft: true } }, silent: true },
      { choice: [
        { text: 'Sit down next to her.', do: { bond: { luft: 9 }, m: { stress: -3 } },
          then: ['You sit down on the floor, and she leans on you. She’s heavier than she looks.', 'luft: Don’t pray.', 'player: I am not praying!', 'You are, a bit. You’re asking them to let the old woman write again.', 'She stays there until it gets dark, and then she gets up and washes her face.'] },
        { text: 'Ask to read it out loud.', do: { bond: { luft: 7 }, rivalry: { luft: 2 } },
          then: ['It’s in German, so you can’t. You read it out to her anyway, with all of the words wrong, in your best impression of König.', 'She laughs so hard that she gets the hiccups.', 'luft: That’s not even.. That says ‘left hand,’ dude, not ‘leather pants.’', 'She puts it under her mattress, with her diary.'] },
        { text: '“Then beat her precious daughter!”', eejee: 'darley', words: ['Say it.', 'She’s ready.'], do: { rivalry: { luft: 8 }, m: { heresy: -3 } },
          then: ['She looks up. Her eyes are red, and she looks like she’d bite you.', 'luft: You think I can beat Koni’?', 'player: I think you are a coward if you don’t!', 'She folds the letter up very small. Then she gets her boots out from under the bed, and she goes to train, at nine at night, in the rain.'] },
      ] },
      { if: OATH, then: ['You remember the bag, and the car. You have a very good memory for this sort of thing.'] },
    ],
  },
  {
    id: 'khan.luft.told', trigger: 'turn', group: 'luftArc', priority: 34, chance: 0.4, when: all(FRIEND, { bond: 'luft', gte: 45 }, after(2002, 10), { notFlag: 'sore_luft' }),
    title: 'SHE TELLS YOU', sub: 'Room 214',
    beats: [
      'The light’s been off for an hour. You can hear Lüft scratching at the wallpaper with her thumbnail, so she isn’t asleep either.',
      'luft: Khan.',
      'player: Yes, my dear?',
      'luft: The goddesses. Do they know where we are?',
      'player: Always!',
      'luft: Even if you move?',
      'player: Especially then!',
      'She thinks about that.',
      'luft: I had a room at the Institute. I was the Duchess and shit. I was going to live there until I died.',
      'luft: Then my ears got fucked up, and I lost four races, so they released me. There was a car at the gate, and my bag was already in it.',
      'It’s the most she’s ever said to you in one go.',
      'luft: And now I live next door to my sister, and she says good morning to me like I’m some lady at the bank.',
      { do: { flags: { sore_luft: true } }, silent: true },
      { choice: [
        { text: '“Then they are fools, and they shall burn.”', do: { bond: { luft: 9 } },
          then: ['luft: Thanks.', 'player: I can arrange it!', 'luft: Go to sleep, Khan.'] },
        { text: '“Do you want to go back?”', do: { bond: { luft: 7 }, stats: { intelligence: 3 } },
          then: ['It takes her a long time to answer. A truck goes by on the road, and you hear her breath catch, and then let go.', 'luft: I want them to ask me to.'] },
        { text: 'Write it down once she’s asleep.', eejee: 'byerley', words: ['Remember this.', 'It’s soft there.'], do: { m: { heresy: -4 }, flags: { lu_noted: true } },
          then: ['You wait until she’s breathing slowly. Then you get out the notebook you keep behind the statues, and you write it down in the dark. The sister. The car. The bag.', 'It’s only so you won’t forget. You’ve found the softest place on her, and she showed it to you herself.'] },
      ] },
    ],
  },
  {
    // The background's own result (Early May 2003, worldScript). If she's your oath, rival_luft.js has her wins.
    id: 'khan.luft.graded', trigger: 'turn', group: 'luftArc', priority: 42, when: all(FRIEND, between([2003, 9], [2003, 12]), { castRace: { id: 'luft', won: true } }),
    title: 'HER FIRST TROPHY', sub: 'Room 214',
    beats: [
      'Lüft’s won the Kyoto Shimbun Hai. It’s a graded race, and there’s a trophy, and she’s put it on the windowsill next to her toothbrush.',
      'She’s been back since last night, and she keeps getting up to look at it.',
      'player: You are allowed to be proud, heathen!',
      'luft: I’m not. I’m just checking it’s straight.',
      'It has a big thumbprint on it now, from all the checking.',
      'player: How was the noise?',
      'luft: Horrible. I threw up in the tunnel. But, dude. There was this gap on the rail, and I just went. I didn’t hear anything. For, like, ten seconds there was nothing.',
      'She’s talking with her hands. You didn’t know that she did that.',
      { choice: [
        { text: 'Cook for her.', do: { bond: { luft: 9 }, m: { money: -1500, stress: -4 } },
          then: ['You make buuz on the hot plate behind the box marked SCRIPTURE, enough for six people. The two of you eat all of it off the back of a race program.', 'luft: My stepmother’s going to say my left hand was shit.', 'player: Your left hand was perfect! I watched it!', 'luft: You did?', 'You watched all of her. You have it on tape.'] },
        { text: '“One! The goddesses can count higher than one!”', do: { rivalry: { luft: 7 }, bond: { luft: 1 }, stats: { willpower: 3 } },
          then: ['luft: Dude, I just won.', 'player: And what will you do next?', 'luft: I don’t know! Lie down?', 'player: Coward!', 'She throws a sock at you. Then she sits there and thinks about it, and she asks what’s on in the autumn.'] },
        { text: 'Polish it for her.', do: { bond: { luft: 6 } },
          then: ['You breathe on it and rub it with the sleeve of your del until you can see both your faces in it. Yours is wider.', 'luft: You’re putting it back crooked.', 'player: I am putting it back facing the goddesses!', 'She leaves it like that.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.can', trigger: 'turn', group: 'luftArc', priority: 38, chance: 0.22, when: all(between([2003, 7], [2004, 21]), ROOM, { notFlag: 'luftDrinkKnown' }),
    title: 'BEHIND THE DORMITORY', sub: '03:10',
    beats: [
      'It’s three in the morning, and Eejee wants you downstairs.',
      'eejee: ..!',
      'You follow them down the back steps and out past the bins. There’s a vending machine there, humming away. You’ve walked by it for ages and never looked at what it sells.',
      'Lüft’s sitting next to it on a milk crate with a can in her hand. There are two more by her foot, and they’re empty.',
      'player: What are you drinking?',
      'luft: Fuck. Cola.',
      'You take it off her and you smell it. You know that smell.',
      'player: This is beer.',
      'luft: It’s just so I can sleep, dude.',
      'You think about the mouthwash in her locker, and about her headaches. You thought that she was ill. You’ve been praying for it.',
      'player: How long?',
      'luft: Since before I got here. Are you going to tell Hisame?',
      'player: They gave you that body! It is a gift!',
      'luft: They can have it back.',
      'She doesn’t say it like a joke, and it scares you so much that you forget to shout.',
      { do: { flags: { luftDrinkKnown: true } }, silent: true },
      { choice: [
        { text: 'Pour it out and take her upstairs.', do: { bond: { luft: 3 }, rivalry: { luft: 6 }, m: { heresy: -2, stress: 5 } },
          then: ['You tip it down the drain. She grabs for it, and you hold her off with one arm, and she’s so strong, even now.', 'luft: I paid for that!', 'You sit against the door of 214 until it gets light, so that she can’t go down again. She doesn’t say a word to you, and she doesn’t sleep.'] },
        { text: 'Sit down on the other crate.', do: { bond: { luft: 10 }, m: { heresy: 3, energy: -5 } },
          then: ['You sit down. It’s freezing, and the machine rattles, and you can see her flinch from it. She’d rather sit next to that than lie awake up there.', 'player: The next time, you shall wake me up.', 'luft: What for?', 'player: I’ll sit here.', 'luft: You don’t have to do that.', 'player: I know that I don’t!', 'You take the empties back up in your sleeves, so that the dorm mother won’t find them.'] },
        { text: 'Give it back to her, and remember it.', if: OATH, eejee: 'byerley', words: ['Keep it.', 'You’ll need it.'], do: { rivalry: { luft: 5 }, m: { heresy: -4 } },
          then: ['You put the can back in her hand.', 'luft: That’s it?', 'player: That’s it.', 'She watches you all the way up the steps. She’s afraid of you, and you’ll be able to use that.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.july', at: { calYear: 2003, turn: 13 }, priority: 70, when: ROOM,
    title: 'THE DIRECTOR KNOCKS', sub: 'Room 214 · Late July 2003',
    beats: [
      'The Director comes to your room herself, in the middle of the night, without her fan. She tells Lüft to sit down.',
      'director: Bavaria called. Your stepmother had a heart attack at her desk. She’s gone, dearie.',
      'You’re in your bed with the blanket up to your chin, and it’s too late to pretend that you’re asleep.',
      'luft: Okay.',
      'luft: Does Koni’ know?',
      'The Director says that she’s being told now. Then she pats Lüft on the head, twice, and she goes.',
      'Lüft stays where she is. There’s no sound at all from the other side of the wall.',
      'luft: She only wrote me the one letter.',
      'player: Yes.',
      'luft: I was going to win something big, and send her the.. I don’t know. The newspaper.',
      { choice: [
        { text: 'Hold on to her.', do: { bond: { luft: 14 }, m: { stress: 4, gGodolphin: 2 } },
          then: ['You get out of bed and put your arms around her from behind, with your forehead against her spine. You can feel it when she starts.', 'She’s so loud. She claps her own hands over her ears because she’s hurting herself with it, and she still can’t stop.', 'You don’t let go until the birds start. Your nightshirt’s wet through.'] },
        { text: 'Pray for the old woman, out loud.', do: { bond: { luft: 6 }, m: { heresy: -4 } },
          then: ['You light the incense, and you ask all three of them to find her a place, even though she was a heathen and a horrible mother.', 'luft: She’d hate this so much.', 'player: She has no say in it!', 'Lüft laughs. Then it turns into something else, and you go on praying over the top of it, louder, so that she doesn’t have to hear herself.'] },
        { text: '“She died before you won anything big.”', if: OATH, eejee: 'byerley', words: ['Now.', 'It has to be now.'], do: { rivalry: { luft: 18 }, bond: { luft: -16 }, add: { cruelties: 1 }, m: { heresy: -6, stress: 12 }, fn: addStrain(18, 'luft') },
          then: ['You say it from your bed, tonight, because it’ll never hurt her more than it does tonight.', 'She turns her head and looks at you. Her mouth’s open, and there’s spit on her chin.', 'She doesn’t shout. She goes over to the window and holds on to the frame, and her legs are shaking so much that her knees knock on the radiator.', 'You lie there and listen to it until morning.'] },
      ] },
    ],
  },
  {
    // The girl in the pale jacket got her at Nakayama, and you know who it was (zange.js).
    id: 'khan.luft.infirmary', trigger: 'turn', group: 'luftArc', priority: 58, when: all({ flag: 'luftHurt' }, between([2003, 17], [2003, 22]), { notFlag: 'expelled' }, { notFlag: 'luftShutOut' }),
    title: 'GRAPES', sub: 'The infirmary',
    beats: [
      'Lüft’s been flat on her back since the race, and she’s so bored that she’s started being nice to the nurse.',
      { if: HURTING, then: ['You’ve brought her grapes. She can’t lift her head to chew properly, and the nurse has gone to lunch, so she lets you peel them for her. She doesn’t take her eyes off your fingers.'], else: ['You’ve brought her grapes. You peel them for her, because she can’t lift her head to chew properly.'] },
      'luft: Did you see who it was?',
      'You have a grape in your hand. You take the rest of the skin off it.',
      'player: No.',
      'luft: They came out of nowhere, dude. They hit me like they meant it.',
      'player: Eat.',
      'luft: Who the fuck would do that? I’m Seat 7. I’m not even good yet.',
      'The bruise comes up over the top of the bandage, as wide as a hand, and it’s gone yellow at the edges. You keep looking at it.',
      { if: { flag: 'zSeen' }, then: ['You’ve seen that pale jacket. You know where she used to sleep.'], else: ['You saw her face. You were right by the turn. She was only a kid.'] },
      { choice: [
        { text: '“The goddesses will find her.”', do: { bond: { luft: 6 }, m: { heresy: 5, stress: 6 } },
          then: ['luft: Her?', 'You peel another grape.', 'player: Whoever it was!', 'luft: Okay. Well, tell them to hurry up.', 'You tell her that you will.'] },
        { text: 'Play chess with her.', do: { bond: { luft: 9 }, m: { stress: 3 } },
          then: ['You put the board on her stomach and move the pieces for both of you. She tells you where hers go with her eyes shut.', 'luft: Knight takes. You always leave that one hanging.', 'She wins, and she’s asleep before you’ve put it away. You sit there with her queen in your fist until the nurse makes you leave.'] },
        { text: '“Then get up and be good!”', if: OATH, do: { rivalry: { luft: 10 }, bond: { luft: -3 }, m: { heresy: -2, stress: 6 } },
          then: ['luft: I can’t get up, Khan. Look at me.', 'player: König would have got up!', 'She tries. She gets as far as her elbows, and then all the blood goes out of her face, and she’s sick on the sheet.', 'The nurse throws you out. You’ve still got the grapes.'] },
      ] },
    ],
  },
];

// ═════════════════════════ THE TWO OF YOU ═════════════════════════

// What she tells her about the winter she was six: the same words on the steps and in the dark.
const TELL = [
  'You’ve never said it before, so you don’t have it ready, and it comes out in the wrong order.',
  'player: There were trucks.',
  'player: I was six. It was winter. They came at night, and they had gasoline.',
  'luft: Who did?',
  'player: Men. They didn’t like the church.',
  'player: My mother always wanted me to go in with her, after supper. I said that it was boring, and that it smelled. So I was at home. My father put me in the dung box, by the door, and he shut the lid.',
  'Lüft’s stopped moving.',
  'player: She wasn’t dead when I found her. She could still talk.',
  'luft: Khan.',
  'player: She said that it was because of me. That they had punished all of us because I wouldn’t pray, and they would follow me until I died.',
  'Then you say it the way your mother said it, in Mongolian. You’ve still got her voice right.',
  'luft: You were six.',
  'player: I was old enough to walk in.',
  'She’s crying so hard that she can’t get any words out, and it’s making her furious. You pat her on the back. You aren’t crying. You’re only very tired.',
  'player: You mustn’t tell anyone.',
  'luft: Who the fuck would I tell?',
  'luft: Is that why? The drum, and the.. all of it?',
  'player: I owe them.',
  { if: OATH, then: ['luft: And what you do to me?', 'player: Yes.', 'She wipes her face on her arm, and she looks at you for a long time.', 'luft: Okay.'] },
];
const TOLD = { flags: { toldRaid: 'luft' }, bond: { luft: 18 }, rstage: { luft: 4 }, m: { heresy: 4, stress: -12, gGodolphin: 3 } };

const TOGETHER = [
  {
    // Stage 1 → 2, from 2004.
    id: 'khan.luft.away', trigger: 'turn', group: 'luftArc', priority: 50, chance: 0.6,
    when: all({ calYear: { gte: 2004 } }, { phase: 'program' }, ROOM, { rstage: 'luft', eq: 1 }, { bond: 'luft', gte: 45 }, { not: { rstage: 'zange', gte: 2 } }),
    title: 'THREE DAYS', sub: 'Room 214, all to yourself',
    beats: [
      'Hisame-sama’s taken Lüft to Kansai for three days, to run on the hills there. You have Room 214 to yourself.',
      'You’ve been waiting for this for two years. On the first morning you take the drum off its nail and you play it at full volume, with your whole arm.',
      'It’s magnificent! König bangs on the wall, and Caviar shouts something polite.',
      'Then you look over at the other bed, to see how angry she is.',
      'It’s made. She tucks the corners in like they taught her at the Institute. Her earplugs are in their little tin on the windowsill.',
      'On the second morning you play it with two fingers. There’s no reason to. You just do.',
      'On the third night, your keitai rings.',
      { if: OATH, then: [
        'luft: Did you do something to my bed?',
        'player: No!',
        'luft: Okay. You didn’t say anything when I left, that’s all. I’ve been waiting for it for two days.',
        'player: Waiting for what?',
        'luft: For the thing. Whatever it is. I can’t sleep, I just lie here and wait for it.',
      ], else: [
        'luft: Hey. What are you doing?',
        'player: Drumming!',
        'luft: I can’t hear it.',
        'player: I’ve stopped!',
        'luft: Oh. Okay. I can’t sleep. There’s nobody snoring.',
      ] },
      'Your face has gone hot, and you’re alone in the room.',
      { choice: [
        { text: '“Come home.”', do: { bond: { luft: 8 }, m: { gGodolphin: 1 } },
          then: ['It comes out very small. It doesn’t sound like you at all.', 'luft: I’m back tomorrow, dude. Are you sick?', 'player: Yes!', 'You sit there holding the keitai long after she’s hung up. You go through the last two years, and it’s in all of them.'] },
        { text: 'Snore for her.', do: { bond: { luft: 10 }, m: { money: -4000, stress: -5 } },
          then: ['You lie down with the keitai on your pillow, and you do an impression of yourself.', 'luft: That’s disgusting.', 'luft: Keep going.', 'It costs you four thousand yen. You wake up at five with the line still open, and you can hear her breathing, and you miss the start of prayers because you’re listening to it.'] },
        { text: '“The goddesses command you to sleep!”', do: { bond: { luft: 4 }, rivalry: { luft: 4 }, m: { heresy: -2 } },
          then: ['luft: Night, Khan.', 'She hangs up. You’re furious with her for an hour, and you can’t work out why, and then you can.', 'player: Oh, no.', 'eejee: ..!', 'They’ve known for months.'] },
      ] },
      { do: { rstage: { luft: 2 } } },
    ],
  },
  {
    id: 'khan.luft.move.yes', title: 'PERMISSION',
    beats: [
      { if: ROOM, then: [
        'It has to be done properly. You put your good del on, and you wash your ears, and you go next door, because König’s the head of that family and you have to ask her first.',
        'player: I intend to court your sister. I will feed her, and I will pray for her, and I will bury her with my own hands when she dies.',
        'König puts her coffee down.',
        'konig: Have you told her this?',
        'player: I’m telling you first. You’re the one with the castle.',
        'caviar: (from the other bed) Oh my gosh!! König! Oh my gosh!',
        'konig: It isn’t mine to give. Ask Eureka.',
        'luft: I can hear you, you know.',
        'She’s in the hall behind you in her socks, with a toothbrush in her mouth. The walls in this building are thin, and she has the best ears in Japan.',
        'luft: What the fuck, Khan? Bury me?',
        'player: When you are very old!',
      ], else: [
        'You’ve been carrying it around with you for months, and tonight it’s coming out, whether you like it or not.',
        'Lüft’s on the step next to you with an egg sandwich. She has mayonnaise on her thumb.',
        'player: Eureka Lüft! I have something to tell you!',
        'luft: Is it the goddesses?',
        'player: No!',
        'luft: Is it my left hand?',
        'player: It is me!',
      ] },
      'You had a speech for this. It had the goddesses in it, and her legs, and there was a very good part about blood. You can’t remember any of it.',
      'player: I.. What I mean to say is.. You’re very..',
      'luft: I’m very what?',
      'player: I like you.',
      { if: ROOM, then: ['There’s toothpaste running down her chin. She doesn’t seem to know that it’s there.'], else: ['She’s stopped chewing.'] },
      { if: OATH, then: [
        'luft: You hate me.',
        'player: I haven’t hated you for one single day.',
        'luft: Then what the fuck is it all for?! All the shit you do to me?',
        'player: It’s for you.',
        'luft: Are you going to stop?',
        { choice: [
          { text: '“No.”', do: { rivalry: { luft: 6 }, m: { heresy: -4 } }, then: ['She looks at you for a long time. Her hands are shaking.'] },
          { text: '“Yes.”', hint: 'You won’t.', do: { bond: { luft: 6 }, flags: { lu_lied: true }, m: { heresy: 4, stress: 6 } }, then: ['You swore to the goddesses, so it’s a lie, and it’s the first one you’ve ever told her. She wants it so badly that she doesn’t even check your face.'] },
        ] },
        'luft: I think about you all day. I wake up and I’m already thinking about you. I can’t tell what it is anymore.',
        'Then she grabs you by the collar and she kisses you, so hard that your teeth knock together.',
        'It’s the best thing that’s ever happened to you. Your lip’s bleeding, and so is hers.',
      ], else: [
        'luft: Okay.',
        'player: Okay?!',
        'luft: Yeah. Me too. I like you too.',
        { if: ROOM, then: ['caviar: (crying) I’m so happy!!', 'konig: Close the door, please.'], else: ['luft: Can you stop yelling now? There’s a guy looking.', 'player: Let him look!'] },
        { if: ROOM, then: ['She pulls you back into 214 by the sleeve, and she kisses you. It tastes like mint.'], else: ['She wipes her thumb on your sleeve, and then she kisses you. It tastes like egg.'] },
        'Your eyes are still open. You don’t want to miss any of it.',
      ] },
      { do: { rstage: { luft: 3 }, bond: { luft: 10 }, m: { stress: -15, gGodolphin: 4 }, flags: { lu_together: true } } },
    ],
  },
  {
    id: 'khan.luft.move.no', once: false, title: 'NOT TONIGHT',
    beats: [
      { if: any({ flag: 'dormD' }, { rstage: 'zange', gte: 3 }), then: [
        'You go all the way over there to say it, and she hears you out in the doorway with her arms folded.',
        { if: { rstage: 'zange', gte: 3 }, then: ['luft: Does Zange know you’re here?', 'player: No.', 'luft: Then what the fuck is wrong with you? Go home.'], else: ['luft: You moved out, Khan.', 'player: Yes.', 'luft: You packed your statues and you left. So go home.'] },
        'You go home. She’s right, and it’s a long walk.',
        { do: { bond: { luft: -4 }, m: { stress: 6 } } },
      ], else: [
        { if: any(HURTING, LET_GO), then: [
          'You put your hand on the back of her neck, the way people do it in films.',
          'She’s across the room before you’ve even finished. She has the lamp in her fist.',
          'luft: What’s that? Is that a new one?',
          'player: No. I was only–',
          'luft: Don’t do that one. Do the other ones. Don’t you fucking do that one.',
          { if: HOME, then: ['You tell her that you won’t. She keeps the lamp next to her pillow that night.'], else: ['You tell her that you won’t. She doesn’t put the lamp down until you’ve gone.'] },
          { do: { rivalry: { luft: 3 }, bond: { luft: -3 }, m: { stress: 9 } } },
        ], else: [
          { if: { calYear: { lte: 2003 } }, then: [
            'Lüft’s on her bed doing her history homework, and you decide that it’s time.',
            'player: Eureka Lüft! I have decided that we shall be wed!',
            'luft: What? No. Dude, I’ve got a test tomorrow.',
            'player: After the test!',
            'luft: No! What year’s the Edo thing?',
            '1603. You help her with the rest of it. You have plenty of time to wear her down.',
          ], else: [{ random: [
            [
              'You tell her that she has the most beautiful ears in Japan.',
              'luft: Are you being weird on purpose?',
              'player: I’m never weird!',
              'luft: Okay. Thanks. Can you stop looking at them?',
              'You look at the ceiling for the rest of the evening. You’ll have to pray about this.',
            ],
            [
              'You’ve practiced it on Eejee all week. You walk up to her, and you open your mouth, and you tell her that her boots are well polished.',
              'luft: Thanks.',
              'player: They’re very shiny!',
              'luft: …Do you want me to do yours?',
              'She does yours. You sit there in your socks and you hate yourself.',
              'eejee: ...',
            ],
          ] }] },
          { do: { rivalry: { luft: 3 }, m: { stress: 3 } } },
        ] },
      ] },
    ],
  },
  {
    id: 'khan.luft.announce', trigger: 'turn', group: 'luftArc', priority: 60, when: all(LOVER, ROOM),
    title: 'YOU HAVE NEWS', sub: 'The canteen',
    beats: [
      'You’ve told the goddesses, Eejee, the dorm mother, both of the cooks, and the man who comes to fix the radiator.',
      'luft: Did you stand on a table?',
      'player: It was a bench!',
      'luft: A first-year just asked if she could shake my hand. I don’t even know her.',
      'She’s red all the way up to the tips of her ears. You’d like to pinch one.',
      { if: OATH, then: [
        'The girl next to you in the line whispers something to her friend, and the friend looks at Lüft and says it a bit too loudly. She says, “The one who makes her cry?”',
        'luft: Ignore them.',
        'You weren’t going to say anything. You’re looking at Lüft’s hands. She’s peeled all of the skin off around her thumbnail.',
      ] },
      { choice: [
        { text: 'Get back up on the bench.', do: { rivalry: { luft: 5 }, bond: { luft: 3 }, m: { standing: 2 }, flags: { lu_told: true } },
          then: ['player: Attention! For those of you who were late–', 'She pulls you down by the belt. She has her other hand over her face, and her shoulders are shaking, and she’s laughing.', 'luft: I’m going to kill you.'] },
        { text: 'Hold her hand all the way to class.', do: { bond: { luft: 9 }, m: { stress: -5 }, flags: { lu_told: true } },
          then: ['luft: Your hand’s freezing.', 'player: Then warm it up! That’s what you’re for!', 'She puts both of your hands in her jacket pocket. It makes it very hard to walk, and you nearly go down the stairs together.'] },
        { text: 'Be silent about it for one day.', do: { bond: { luft: 7 }, stats: { willpower: 5 }, m: { heresy: 1 }, flags: { lu_told: true } },
          then: ['It’s the hardest thing the goddesses have ever asked of you, and it wasn’t even them who asked.', 'You last until supper. Man O’ War sits down and says that you look like you need the toilet, and it all comes out at the same time.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.gap', trigger: 'turn', group: 'luftArc', priority: 36, chance: 0.4, when: all(LOVER, HOME, { seen: 'khan.luft.announce' }),
    title: 'THE GAP', sub: 'Room 214',
    beats: [
      'You’ve pushed the two beds together, and there’s a gap in the middle that’s exactly as wide as Lüft.',
      'She’s found it twice tonight.',
      'luft: (from the floor) Ow. Fuck.',
      'player: Again?!',
      'luft: You pushed me!',
      'player: I was asleep! I’m a very peaceful sleeper!',
      'luft: You punched me in the neck, dude. You said something about a goat.',
      { choice: [
        { text: 'Tie the legs together with her bootlaces.', do: { bond: { luft: 6 }, stats: { strength: 3 } },
          then: ['It holds beautifully. In the morning she’s late for training, because she has no bootlaces, and Hisame-sama asks her why.', 'luft: What did you want me to say?!', 'player: The truth!', 'luft: She wrote it down!'] },
        { text: 'Get down there with her.', do: { bond: { luft: 9 }, m: { stress: -6 } },
          then: ['You roll over, and you fall in on top of her.', 'luft: Ow! What are you doing?', 'player: Keeping you company!', 'The floor’s cold, and the radiator’s right next to your head, and neither of you can be bothered to get up. She’s warm all the way down one side.'] },
        { text: 'Move the beds back.', do: { rivalry: { luft: 3 }, bond: { luft: 2 } },
          then: ['You put them back against their own walls. You lie there, and she lies there.', 'luft: This sucks.', 'player: It’s horrible!', { if: PROGRAM, then: ['You push them together again at two in the morning, and König bangs on the wall.'], else: ['You push them together again at two in the morning, and somebody bangs on the ceiling.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.luft.steady', trigger: 'turn', group: 'luftArc', priority: 54, chance: 0.5,
    when: all(HOME, { rstage: 'luft', eq: 3 }, { bond: 'luft', gte: 78 }, { fn: (ctx) => ctx.game.state.absTurn - (ctx.game.bond('luft').rstageAt ?? 0) >= 5 }),
    title: 'THURSDAY',
    beats: [
      'You’ve been fasting since Monday. You’re on the washroom floor, and you can’t remember lying down.',
      'Lüft has you under the armpits. She’s in all her clothes, and the shower’s still running on the two of you.',
      'luft: When did you last eat?',
      'player: Monday.',
      'luft: It’s fucking Thursday!',
      'She props you up against the tiles. She’s shouting, and it’s so loud in here that it has to be hurting her, and she doesn’t cover her ears.',
      'luft: You don’t get to do that! You don’t get to lie there and go blue, and I walk in with a fucking towel!',
      'player: It’s an offering.',
      'luft: You’re my girlfriend, you stupid bitch!',
      'She’s never called you either one before.',
      'There’s an egg sandwich in her jacket. It’s soaked. She tears the wet crust off and holds it up to your mouth, and her hand won’t keep still.',
      'eejee: ...',
      'They’d like you to finish. It’s only three more days.',
      { choice: [
        { text: 'Eat it.', do: { bond: { luft: 12 }, m: { heresy: 6, gByerley: -2, stress: -10, energy: 10 } },
          then: ['It’s disgusting. She makes you eat all of it, and she watches your throat to make sure that it goes down.', 'luft: You’re so fucking annoying.', 'player: I know.', 'luft: I’d have to find a whole new roommate.', 'She’s crying. She takes your wet socks off, one at a time, and she wrings them out in the sink.'] },
        { text: '“Three more days.”', eejee: 'byerley', words: ['Finish it.', 'Three days.'], do: { bond: { luft: 6 }, m: { heresy: -7, stress: 8, energy: -15 }, raceMod: { turns: 2, stats: { stamina: 0.94 }, label: 'still fasting' } },
          then: ['She looks at the sandwich. Then she puts it on the tiles, where you can reach it, and she sits down against the other wall.', 'luft: Then I’m not eating either.', 'She means it. By Saturday she’s the color of the sink, and Hisame-sama’s asked her twice if she’s ill, and she still hasn’t moved out of your sight.', 'You break it on Sunday night, together, standing up in the konbini. She has four egg sandwiches, and she cries into the third.'] },
      ] },
      { do: { rstage: { luft: 4 } } },
    ],
  },
  {
    id: 'khan.luft.sirens', trigger: 'turn', group: 'luftArc', priority: 52, chance: 0.3,
    when: all(LOVER, JAPAN, FIT, { notFlag: 'toldRaid' }, { bond: 'luft', gte: 72 }, after(2004, 10)),
    title: 'THE HOUSE AT THE END', sub: 'The shopping street · 22:00',
    beats: [
      'You’ve been out for noodles, and you’re walking home with Lüft along the shopping street when you smell it.',
      'It’s wood. It’s old, dry wood, with paint on it, and there are little black flakes coming down on her hair.',
      'The house at the end of the street is on fire. It’s only a small one. They have everyone out, and there’s an old man in slippers telling people about it.',
      'Then the trucks come around the corner with their lights on, and you can’t move.',
      'luft: Khan?',
      'They pull up right next to you. Men jump down off the back, and they’re shouting to each other, and the doors are banging.',
      'You’re standing up very straight. There’s something warm running down your leg, and you don’t know what it is until it’s in your shoe.',
      'The siren’s still going. Lüft’s gone gray from it, and her eyes are streaming. She has both of her hands up already.',
      'She puts them over your ears.',
      'luft: Look at me. Not at that. Look at me, dude.',
      'She walks you backwards around the corner to the steps of the bank, and she sits you down. She doesn’t take her hands off you, and you can feel them jump whenever a door bangs.',
      'luft: What was that?',
      { choice: [
        { text: 'Tell her.', kind: 'grave', do: TOLD,
          then: [...TELL, 'She takes you home. She washes your shoe in the sink and puts it on the radiator to dry, and she gets into bed next to you with all of her clothes on.'] },
        { text: '“I was cold.”', do: { bond: { luft: 3 }, m: { stress: 12, heresy: -2 }, flags: { lu_cold: true } },
          then: ['luft: You pissed yourself, Khan.', 'player: I was cold.', 'She takes her jacket off and ties it around your waist by the sleeves, so that people won’t see.', 'She keeps looking at you all the way home. You sing, so that she can’t ask you again.'] },
      ] },
    ],
  },
  {
    // She asked, you said you were cold. The second chance.
    id: 'khan.luft.asked', pool: 'evening:luft', once: true, priority: 6, when: all(LOVER, { flag: 'lu_cold' }, { notFlag: 'toldRaid' }),
    title: 'SHE ASKS AGAIN', card: false,
    beats: [
      'Lüft’s been good about it. She’s waited for weeks. Now the light’s off, and she’s lying there with her chin on your shoulder.',
      'luft: It wasn’t cold.',
      'player: Pardon?',
      'luft: The night with the fire. You weren’t cold. You don’t have to say, but I’m not stupid.',
      'You look at the ceiling. Eejee’s by the window, very dim and very still.',
      { choice: [
        { text: 'Tell her.', do: TOLD, then: [...TELL, 'She doesn’t let go of you all night. Your arm goes dead, and hers must have too.'] },
        { text: '“Go to sleep, my dear.”', do: { bond: { luft: -3 }, m: { stress: 8 } }, then: ['luft: Okay.', 'She turns over. It takes her a long time to fall asleep, and it takes you longer.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.ibaraki', trigger: 'turn', group: 'luftArc', priority: 33, chance: 0.25, when: all(LOVER, JAPAN, FIT, after(2004, 5), { notFlag: 'expelled' }),
    title: 'THE GRANDPARENTS', sub: 'Ibaraki, two streets from the sea',
    beats: [
      'Lüft’s going to see her grandparents, and you’ve told her that you’re coming. You’ve put on the good del and brought them a boiled sheep’s head, because that’s what you give to people you’d like to impress.',
      'Her grandmother looks at it for some time. Then she puts a dish towel over it.',
      'They aren’t cruel to her. They ask Lüft if the train was on time, and they give her the good cushion, and then they talk to you across the top of her head as if she were a lamp.',
      'Her grandfather’s going deaf, and he can hear every word that you say! He hasn’t had a proper conversation in years. He tells you about the war, and squid, and his bowels.',
      'Lüft’s out on the porch step with her earplugs in. She’s been out there for an hour.',
      'grandfather: You’re a good, loud girl.',
      'player: I am! Why don’t you speak to your granddaughter?',
      'He looks at the porch.',
      'grandfather: She has his face.',
      { choice: [
        { text: '“It’s a wonderful face! Get used to it!”', do: { bond: { luft: 10 }, rivalry: { luft: 2 } },
          then: ['player: That face won a graded race! That face eats like a wolf, and it’s in there on your step, with your daughter’s blood behind it! I’d fight you for it!', 'The old woman’s stopped cutting the pears.', 'Lüft’s in the doorway. She has one earplug out.', 'luft: Khan. Stop yelling at my grandpa.', 'The old man gets up. It takes him a while. He goes out to the step, and he asks her if she’s cold.'] },
        { text: 'Go and sit with her instead.', do: { bond: { luft: 11 }, m: { stress: -5 } },
          then: ['You leave him in the middle of the squid, and you go and sit on the step.', 'luft: They like you.', 'player: They’ve got no taste!', 'luft: Yeah, no.', 'At five o’clock the speaker on the fishermen’s co-op plays a children’s song, and you have your hands over her ears before the first note’s finished.'] },
        { text: 'Pray at their shelf.', do: { bond: { luft: 6 }, m: { heresy: -4 } },
          then: ['There’s a shrine shelf in the back room, with a gap in the dust where a photograph used to be.', 'You kneel down and pray to the gap, at full volume, for the mother of Eureka Lüft, wherever she is.', 'When you get up, her grandmother’s standing behind you with the plate of pears. She doesn’t ask you to leave. She gives you the biggest one.'] },
      ] },
      'She sleeps on your shoulder all the way back to Tokyo. You get off the train smelling of sheep.',
    ],
  },
  {
    // Her first G1 on her own legs (the background's QEII Cup, Late November 2004). It doesn't fit the theory.
    // Only if you never swore her: "you never pushed her."
    id: 'khan.luft.g1', trigger: 'turn', group: 'luftArc', priority: 57, when: all(not(SWORN), PROGRAM, { calYear: 2004 }, { turn: { gte: 22 } }, { castRace: { id: 'luft', won: true, grade: 'G1' } }),
    title: 'HALF A LENGTH', sub: 'After the Queen Elizabeth II Cup',
    beats: [
      'Lüft’s won the Queen Elizabeth II Cup. It’s a G1. She came down the middle of the track with her ears flat and all of her teeth showing, straight through the worst of the noise, and she won it by half a length.',
      'There’s a small box on her bed. König brought it over by herself, and she wouldn’t stay.',
      'It’s a pair of spurs, in silver. There’s a card that says “Ritterin Eureka. Z.”',
      'luft: It means knight.',
      'player: So they want you back!',
      'luft: No. It just means Koni’ does.',
      'She has them in her lap, and she’s crying on them, and she looks so happy.',
      'You ought to be shouting. You have a theory about how people get to be great. You’ve bled for it. And you never pushed her. She did this on egg sandwiches and bad sleep, with nobody hating her but herself.',
      { choice: [
        { text: '“How did you do it?”', do: { bond: { luft: 8 }, m: { heresy: 8 }, stats: { intelligence: 6 } },
          then: ['luft: I don’t know. I wanted to.', 'player: Whom did you hate?', 'luft: What? Nobody. I was thinking about lunch.', 'You go up to the roof and you ask all three of them about it. It’s cloudy.'] },
        { text: '“The goddesses did this!”', do: { bond: { luft: 3 }, m: { heresy: -5 } },
          then: ['luft: Sure. Tell them thanks.', 'player: I shall!', 'You do tell them. You tell them for two hours, until you believe it.'] },
        { text: '“I’m proud of you.”', do: { bond: { luft: 13 }, m: { stress: -8, gGodolphin: 2, heresy: 2 } },
          then: ['luft: What did you say?', 'player: I’m proud of you!', 'luft: No, you said it normal the first time.', 'She puts one of the spurs on over her sock, and she jingles it, and it hurts her ears. She does it again.'] },
      ] },
    ],
  },
];

// ═════════════════════════ TOGETHER, AND SHE’S YOUR OATH ═════════════════════════

const BOTHWAYS = [
  {
    id: 'khan.luft.both.rule', trigger: 'turn', group: 'luftArc', priority: 56, when: all(BOTH, HOME, { notFlag: 'lu_rule' }),
    title: 'NOT IN HERE', sub: 'Eleven at night',
    beats: [
      'Lüft’s standing at the end of your bed with her pillow under her arm.',
      { if: { flag: 'lu_lied' }, then: ['luft: You said you’d stop.', 'player: I did say that.', 'luft: You’re not going to.', 'You don’t answer her, and she nods like you have.'] },
      'luft: I’ve got a rule.',
      'player: What rule?',
      'luft: Not in here. Out there you can say whatever the fuck you want to me. I’ll run. But when that door’s shut, you’re just Khan.',
      'eejee: ...',
      'The goddesses have never stopped at a door before.',
      { choice: [
        { text: '“I swear it.”', do: { flags: { lu_rule: 'sworn' }, bond: { luft: 12 }, m: { heresy: 5, stress: -8 } },
          then: ['She holds her hand out, and you shake on it. Then she gets in and puts her feet on your legs.', 'luft: Say something normal.', 'player: Your feet are like two dead fish!', 'luft: Thanks.'] },
        { text: '“I’m always Khan.”', eejee: 'byerley', words: ['No doors.'], do: { flags: { lu_rule: 'refused' }, rivalry: { luft: 7 }, bond: { luft: -4 }, m: { heresy: -4, stress: 5 } },
          then: ['luft: Yeah. I thought you’d say that.', 'She gets in anyway, and she lies on the very edge with her back to you.', 'You wake up at three, and she has hold of your sleeve.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.both.whisper', trigger: 'turn', group: 'luftArc', priority: 44, chance: 0.4, when: all(BOTH, HOME, { flag: 'lu_rule', eq: 'sworn' }, { seen: 'khan.luft.both.rule' }, { flag: 'cruelties', gte: 1 }),
    title: 'ONE IN THE MORNING',
    beats: [
      'She’s asleep on your arm with her mouth open. She was slow this week. She’s been laughing too much.',
      'Eejee’s right over the bed, so bright that you can see the crumbs in the sheets.',
      'eejee: ..!',
      'They want you to wake her up and tell her what she is. She’d never get over it, if it came from in here.',
      { choice: [
        { text: 'Put your mouth to her ear.', eejee: 'byerley', words: ['Now.', 'She trusts you.', 'Say it.'],
          do: { rivalry: { luft: 17 }, bond: { luft: -15 }, flags: { lu_rule: 'broken' }, add: { cruelties: 1 }, m: { heresy: -8, stress: 16 }, fn: addStrain(17, 'luft') },
          then: [
            'You say it very softly, so that it won’t hurt her ears.',
            'player: König would have won by three lengths. She’s ashamed that you’ve got the same name.',
            'You feel her wake up. She doesn’t open her eyes. After a minute, your arm’s wet.',
            'luft: You said not in here.',
            'She doesn’t move away from you.',
          ] },
        { text: 'Let her sleep.', do: { bond: { luft: 4 }, m: { heresy: 6, stress: -4 } },
          then: ['You tell Eejee that you’re tired. They go over to the window, and they stay dim until the morning.', 'Your arm’s gone dead underneath her, and you leave it where it is.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.both.ask', trigger: 'turn', group: 'luftArc', priority: 46, chance: 0.35, when: all(BOTH, HOME, { rivalry: 'luft', gte: 60 }),
    title: 'SAY SOMETHING', sub: 'The night before a race',
    beats: [
      'Lüft can’t sit still. She’s put her silks on a day early, and she’s going up and down between the door and the window.',
      'luft: Say something.',
      'player: What do you want me to say?',
      'luft: You know. Something bad.',
      'player: Now?',
      'luft: I don’t go right if you don’t say it.',
      'You’ve waited for your entire life to have somebody ask you for it. You feel sick.',
      { choice: [
        { text: 'Say it.', eejee: 'darley', words: ['She asked.'], do: { rivalry: { luft: 10 }, bond: { luft: 2 }, m: { heresy: -5, stress: 10 }, fn: addStrain(9, 'luft') },
          then: ['You tell her the one about her sister, and the car. She shuts her eyes, and her lips move along with it. She knows it by heart.', 'luft: Okay. Thanks.', 'She kisses you on the forehead, and she goes to bed, and she sleeps like a baby.'] },
        { text: '“You look beautiful.”', do: { bond: { luft: 5 }, m: { heresy: 4 }, fn: addStrain(-14, 'luft') },
          then: ['luft: Don’t. Don’t do that, dude, I’ve got a race.', 'She looks really frightened. You have to say it to her four more times before she’ll sit down.'] },
        { text: '“No.”', do: { rivalry: { luft: 4 }, m: { heresy: 3, stress: -2 } },
          then: ['luft: What do you mean, no? You do it all the time!', 'player: Not tonight.', 'She says it to herself in the end. You can hear her at it in the washroom, with the tap running.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.both.why', trigger: 'turn', group: 'luftArc', priority: 37, chance: 0.3, when: all(BOTH, FIT, { flag: 'oathBest', lte: 25 }),
    title: 'THE LIST',
    beats: [
      { if: STEPPE, then: ['Lüft’s looking at the world rankings. They come once a week, on the fax in the post office, and she’s read them on the way home.'], else: ['Lüft’s cut the world rankings out of the newspaper, and she’s lying on her stomach reading them.'] },
      'luft: If I get to the top of this, will you stop?',
      'player: Yes.',
      'luft: Like, stop stop? No more of the shit about my family?',
      'player: I’ll never say one bad word to you again. I’ll carry you to the bath. I’ll cut up your meat.',
      'luft: I can cut up my own meat.',
      'She counts how many names there are above hers. She uses her finger.',
      { choice: [
        { text: '“Then hurry.”', do: { rivalry: { luft: 6 }, bond: { luft: 4 }, m: { heresy: -3, stress: 4 } },
          then: ['luft: I am fucking hurrying.', 'She pins the list up over the bed, and she crosses herself off the bottom of it.'] },
        { text: '“We could stop tonight.”', do: { bond: { luft: 9 }, m: { heresy: 9, stress: -4 }, fn: addStrain(-12, 'luft') },
          then: ['It’s out before you’ve thought about it. The room gets darker on one side.', 'luft: And then what?', 'player: I don’t know.', 'luft: I’m so close, dude. Don’t you dare.'] },
      ] },
    ],
  },
];

// ═════════════════════════ 2005 ═════════════════════════

const YEAR4 = [
  {
    id: 'khan.luft.05.gutters', trigger: 'turn', group: 'luftArc', priority: 40, chance: 0.4, when: all(POST, WARM, FIT, { calYear: 2005 }, { flag: 'kHome', eq: 'follow' }, { bond: 'luft', gte: 30 }),
    title: 'ALUMNAE', sub: 'Tracen Academy',
    beats: [
      'Tracen lets its alumnae keep their rooms, as long as they help with the juniors. You and Lüft have been given fourteen of them, and a whistle.',
      'She’s thrown the whistle in the pond.',
      'luft: Okay. Run to that tree and come back.',
      'They run to the tree. One of them falls over, and she lies there and cries about it.',
      'luft: Dude, you’re fine. You’ve still got both knees.',
      'player: When I was your age, I trained in the snow with a sheep on my back!',
      'One of them asks if that’s true.',
      'player: No! But I would have!',
      { choice: [
        { text: 'Let Lüft do the talking.', do: { bond: { luft: 7 }, m: { stress: -4 } },
          then: ['She shows them how to lean into a bend. She’s very bad at explaining it, so she just does it, over and over, until all fourteen of them are leaning.', 'The smallest one asks you if she’s always this nice.', 'player: Never!', 'She has chalk on her nose. She’s been smiling for an hour, and she doesn’t know.'] },
        { text: 'Make them race for it.', do: { rivalry: { luft: 5 }, bond: { luft: 4 }, add: { heard: 2 } },
          then: ['Seven on her side and seven on yours. Yours have been told that the goddesses are watching, and hers have been told that there’s ice cream.', 'Hers win.', 'luft: Ice cream, dude. Works on everybody.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.05.roof', trigger: 'turn', group: 'luftArc', priority: 40, chance: 0.4, when: all(POST, CHURCH, FIT, { notFlag: 'luftShutOut' }, { bond: 'luft', gte: 35 }),
    title: 'THE TIN ROOF', sub: 'The church in Fuchū',
    beats: [
      'It’s been raining for three days, and Lüft’s come over with a ladder.',
      'luft: How do you live in this?',
      'The rain on the tin is so loud that you have to shout. She has her earplugs in, and a hat, and she has nails in her mouth.',
      'player: You hate this noise!',
      'luft: Yeah! That’s why I’m fixing it!',
      { if: HURTING, then: ['She hasn’t come for you. She’s told you that twice. One of the old women carries her a cup of tea up the ladder, and Lüft says thank you to her, and she won’t look down at you.'], else: ['The old women have been bringing her tea and dumplings all morning. They’ve decided that she’s too thin, and that she’s a saint.'] },
      { choice: [
        { text: 'Hold the ladder.', do: { bond: { luft: 7 }, m: { stress: -3 } },
          then: ['You hold it for four hours. You can only see her boots.', 'When she comes down, she’s stuffed the gaps with old race programs, and the rain’s gone soft. You can hear the stove for the first time since you moved in.', 'luft: There. Now you can hear yourself snore.'] },
        { text: 'Get up there and help.', do: { bond: { luft: 5 }, rivalry: { luft: 3 }, stats: { strength: 4 } },
          then: ['You hit your thumb straight away.', 'player: Goddesses’ tits!', 'luft: Khan! You’re on a church!', 'player: They’ve heard worse!'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.05.eleven', trigger: 'turn', group: 'luftArc', priority: 50, when: all(POST, STEPPE, LOVER, FIT),
    title: 'ELEVEN HOURS', sub: 'Near Mörön',
    beats: [
      'Lüft came home with you. She brought one bag, and a chessboard, and three boxes of earplugs.',
      'It’s her first morning in the ger, and she isn’t awake. It’s nine. She’s usually up at five, and she’s usually up at three.',
      'Emee’s been in twice to hold a mirror under her nose.',
      'emee: Is she ill?',
      'player: She’s German!',
      'You go and sit next to her. There’s the stove, and the wind on the felt, and there’s nothing else for forty kilometers. Her hands are open. She sleeps with her fists shut in Tokyo, and you’d thought that was just how her hands were.',
      'She wakes up at eleven. She lies there for a while, and then she sits up very fast.',
      'luft: Did I go deaf?',
      'player: No!',
      'luft: There’s no.. Where’s the noise?',
      'player: There isn’t any!',
      'She goes outside in her socks and stands there. You find her with her face all wet, listening to it.',
      { choice: [
        { text: '“Eleven hours, you lazy heathen!”', do: { bond: { luft: 6 }, rivalry: { luft: 2 }, m: { stress: -6 } },
          then: ['luft: Shut up. You’re the loudest thing in this country.', 'player: Thank you!'] },
        { text: 'Leave her out there.', do: { bond: { luft: 8 }, m: { stress: -6, gGodolphin: 2 } },
          then: ['You bring her boots out and put them down next to her, and you go back in to help with the milk.', 'emee: She’s crying.', 'player: She’s happy.', 'Emee gives her the big bowl.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.05.naadam', trigger: 'turn', group: 'luftArc', priority: 44, when: all(POST, STEPPE, LOVER, FIT, { turn: { gte: 12, lte: 14 } }),
    title: 'THE SUMMER FESTIVAL', sub: 'Mörön · July',
    beats: [
      'The children race at the summer festival. It’s fifteen kilometers, with no rail and no track, and the whole district comes to watch the dust.',
      'You’ve told them that your girlfriend’s a famous racer from Japan, so they’ve put her in with the nine-year-olds.',
      'luft: This isn’t fair. I’ve won money doing this.',
      'player: They’ve been told to go easy on you!',
      'She laughs. An hour later there’s a line of dust on the hill, and there’s a very small girl with plaits in front of it, and then there are six more very small girls.',
      'Lüft’s ninth. She’s been in two marmot holes, and she has a grasshopper in her teeth.',
      'luft: It’s all bumps! It’s just fucking bumps!',
      'The winner’s seven. She pats Lüft on the arm and tells her something.',
      'luft: What did she say?',
      { choice: [
        { text: 'Translate it honestly.', do: { rivalry: { luft: 5 }, bond: { luft: 5 }, stats: { charisma: 2 } },
          then: ['player: She says that you run like you’re carrying soup!', 'luft: I’m coming back next year. Tell her. Tell her I’m going to destroy her.', 'You tell her. The girl shakes on it.'] },
        { text: 'Lie.', do: { bond: { luft: 7 }, m: { stress: -5 } },
          then: ['player: She says that you’re very beautiful!', 'luft: She did not.', 'player: She says you’ve got a face like the moon!', 'luft: That’s a round face, Khan. You’re calling me fat.', 'She has airag all over her chin. She’s never been so pretty.'] },
      ] },
    ],
  },
  {
    id: 'khan.luft.05.december', trigger: 'turn', group: 'luftArc', priority: 62, when: all(POST, LOVER, FIT, between([2005, 21], [2005, 22])),
    title: 'THE LAST MONTH', sub: 'December 2005',
    beats: [
      'You’ve stopped sleeping. The last day of December’s written on the inside of your wrist in pen, and you go over it again whenever it washes off.',
      'Lüft gets up and sits down next to you on the floor. She’s brought the blanket.',
      'luft: What happens on New Year’s?',
      'player: They decide.',
      'luft: Decide what?',
      'player: If I was any use.',
      'She picks up your wrist and reads it. She licks her thumb and rubs at it, but it’s gone in too deep.',
      { if: OATH, then: ['luft: And that’s me, right? That’s if I’m number one.', 'player: Yes.', 'luft: I ran until I threw up today. I’m doing it, okay? I’m doing it.'] },
      { choice: [
        { text: '“And if I wasn’t?”', do: { bond: { luft: 8 }, m: { stress: -4, heresy: 2 } },
          then: ['luft: Then I’ll make breakfast.', 'player: You can’t cook.', 'luft: I’ll go to the shop, then. Fuck, Khan, I don’t know. It’ll be a Sunday.', 'She puts half the blanket around you, and she stays there until five, and she hums the prayer with you. She has all of the words wrong.'] },
        { text: '“Pray with me.”', eejee: 'godolphin', words: ['Ask her.'], do: { bond: { luft: 6 }, m: { heresy: -6 } },
          then: ['luft: I don’t know how.', 'player: You kneel down and you ask.', 'She kneels down. She shuts her eyes, and she’s frowning like she’s doing long division.', 'player: What did you ask for?', 'luft: For you to go to sleep.'] },
      ] },
    ],
  },
];

// ═════════════════════════ SOCIALIZE ═════════════════════════

const day = (id, title, when, beats, extra = {}) => ({ id: `khan.luft.s.${id}`, pool: 'social:luft', once: true, title, when, card: false, beats, ...extra });
const often = (cooldown = 10) => ({ once: false, cooldown, weight: 7 });

const DAYS = [
  // ── roommates and friends ──
  day('bread', 'REAL BREAD', all(FRIEND, { bond: 'luft', gte: 15 }), [
    'Lüft says that Japanese bread is cake. She’s found a bakery in Kunitachi that does a proper German rye, and she wants company on the walk, because it’s nearly an hour.',
    'She doesn’t want company. She’s told you where she’s going, and you’ve followed her.',
    'The loaf’s black, and it weighs about the same as a brick. She tears the end off and gives it to you.',
    'player: It’s sour! Someone has poisoned it!',
    'luft: It’s supposed to be sour.',
    'player: You eat this for pleasure?!',
    'She has her eyes shut, and she’s chewing. You’ve seen people pray with less feeling.',
    { choice: [
      { text: 'Eat the end she gave you.', do: { bond: { luft: 4 }, m: { energy: 4 } }, then: ['You chew on it all the way home. By the station, you’ve started to like it, and you’re furious about it.', 'luft: You want the other end?', 'player: Yes!'] },
      { text: '“I shall make you proper bread!”', do: { rivalry: { luft: 3 }, bond: { luft: 2 }, m: { money: -500 } }, then: ['You fry her a flat one on the hot plate that night, in mutton fat. She eats it standing up over the sink, because it’s dripping.', 'luft: That’s really good.', 'player: Say that it’s better!', 'luft: It’s not better, dude. It’s a donut.'] },
    ] },
  ]),
  day('jokes', 'GERMAN JOKES', all(FRIEND, { bond: 'luft', gte: 12 }), [
    'Lüft’s in a good mood today, and when she’s in a good mood, she tells jokes. They’re dreadful.',
    'luft: Two hunters meet. Both dead.',
    'player: Who killed them?!',
    'luft: No, it’s.. In German, ‘meet’ is the same word as ‘hit.’ So they meet, and they also–',
    'player: They shot each other?',
    'luft: Yeah.',
    'player: And that’s funny to your people?',
    'luft: It’s really funny!',
    'You tell her that you’ll pray for both of the hunters. She laughs so hard at that, she has to sit down on the curb.',
    { do: { bond: { luft: 3 }, m: { stress: -4 } } },
  ]),
  day('jokes2', 'ANOTHER ONE', all(FRIEND, { seen: 'khan.luft.s.jokes' }), [
    'luft: What’s orange and goes hiking?',
    'player: A monk!',
    'luft: No. A wander-ine.',
    'player: What’s a wander-ine?',
    'luft: Like a mandarin. But it wanders.',
    'You look at the mandarin in your hand. You have a whole net of them.',
    'player: They’re called mandarins in German?',
    'luft: Mandarine. Yeah.',
    { choice: [
      { text: 'Laugh.', do: { bond: { luft: 5 }, m: { stress: -5 } }, then: ['It gets you a minute late. You laugh until you have snot on your face, and you tell it to Caviar, and to the dorm mother, and you get it wrong both times.'] },
      { text: 'Tell her one of yours.', do: { bond: { luft: 3 }, rivalry: { luft: 2 } }, then: ['player: A man goes to a priestess! He says, my wife is barren and my ewe is barren! She says, have you been keeping them in the right beds?!', 'luft: …Dude.', 'player: That’s the joke!', 'luft: That’s so gross.', 'She’s telling it to somebody on the telephone that night, very badly, in German.'] },
    ] },
  ]),
  day('swim1', 'THE TRAINING POOL', all(FRIEND, { notFlag: 'lu_swim' }, after(2002, 5)), [
    'Lüft swims laps before breakfast. You’ve only just found out, because she’s been telling you that she’s at the library.',
    'player: Why would you lie about the pool?!',
    'luft: Because you’d come.',
    'She likes it because there isn’t any noise under there. She does a length on one breath, right along the bottom, with her hair all streaming out behind her.',
    'You’re standing at the edge in your del. You’ve never been in water that’s deeper than a bathtub. There was a river at home, and people drowned in it.',
    'luft: Are you getting in?',
    { choice: [
      { text: '“I’m a magnificent swimmer!”', do: { rivalry: { luft: 3 }, bond: { luft: 5 }, m: { stress: 3 }, flags: { lu_swim: 1 } }, then: ['You jump. It’s a very good jump. Then you go straight to the bottom, and you stand there.', 'She has to come and get you. She tows you to the side by the back of your collar, and you’ve coughed up most of the pool before you can talk.', 'luft: Why didn’t you say you can’t swim?!', 'player: The goddesses were going to teach me!', 'luft: What the fuck, Khan? I’ll teach you!'] },
      { text: '“I can’t swim.”', do: { bond: { luft: 6 }, flags: { lu_swim: 1 } }, then: ['You say it rather fast.', 'luft: Huh? Like, at all?', 'player: Where would I have learned it? In the sheep?', 'She gets out. She’s dripping all over your boots, and she’s thinking about it, and you wait for her to laugh.', 'luft: Come back on Thursday. Bring a swimsuit. Not the coat.'] },
    ] },
  ]),
  day('swim2', 'THURSDAY LESSON', all(FRIEND, { flag: 'lu_swim', eq: 1 }), [
    'You have a school swimsuit on, and your rosary, and an orange float under each arm. Lüft’s in the shallow end with her hand flat under your stomach.',
    'luft: Stop kicking me.',
    'player: I’m not kicking you! I’m swimming!',
    'luft: You’re standing up.',
    'She’s a good teacher. She doesn’t explain anything. She just puts your arm where it ought to go, and then she puts it there again.',
    'luft: Okay. I’m going to take my hand away.',
    'player: If you do, I’ll haunt you!',
    'She’s already taken it away. She has both of her hands up in the air to show you.',
    'You go for about four meters. Then you notice, and you sink.',
    'luft: That was swimming, dude!',
    'player: I did it! Did you see it?! Did you see?!',
    'You scream so loudly that it bounces off the tiles, and she goes under with her hands on her ears. When she comes up, she’s still smiling.',
    { do: { bond: { luft: 5 }, stats: { stamina: 5 }, m: { stress: -4 }, flags: { lu_swim: 2 } } },
  ]),
  day('homework', 'A FAIR TRADE', all(FRIEND, { bond: 'luft', gte: 10 }), [
    'Lüft can’t read half of her history book. She speaks good Japanese, but nobody in Bavaria ever taught her more than a few hundred kanji, and she’s been stuck on the same page since dinner.',
    'You can read it. What you can’t do is the math on the other side of the room. You failed long division until you were eleven, and it hasn’t got any friendlier since.',
    'player: I propose a trade!',
    'luft: Deal.',
    'player: You haven’t heard it yet!',
    'luft: I do your math, you tell me what this fucking squiggle is.',
    'player: That is ‘tax.’',
    'luft: Of course it is.',
    { choice: [
      { text: 'Teach her properly.', do: { bond: { luft: 4 }, stats: { intelligence: 5 } }, then: ['You make her draw it twenty times. She has horrible handwriting in three languages.', 'You both pass on Friday. She gets a 71, and she puts it on the wall.'] },
      { text: 'Teach her some rude ones.', do: { bond: { luft: 5 }, rivalry: { luft: 2 } }, then: ['By nine o’clock, she can write ‘shit’ in kanji. There are two ways to do it, and she likes the old one better.', 'She uses it in the test. Her teacher writes “Beautiful brushwork” next to it, and takes off five points.'] },
    ] },
  ]),
  day('library', 'THE LIBRARY', all(FRIEND, { bond: 'luft', gte: 18 }), [
    'Lüft wants to go to the library, because it’s the only room at Tracen where people get thrown out for being loud. She’s asked if you’re coming, and she’s looking at you like it’s a dare.',
    'You go. You sit down across from her. You fold your hands.',
    'It’s horrible. You can hear your own stomach. Eejee’s having a lovely time, going up and down the shelves.',
    'After ten minutes, you have so many things to tell her that your eyes are watering.',
    'player: (whispering) How long do you do this for?',
    'luft: (whispering) Three hours.',
    'player: (whispering) Goddesses’ tits!',
    'She snorts. It’s very loud, and the librarian stands up.',
    'You both get thrown out. Lüft’s been coming here since she got to Tracen, and she has the best record in the building, and she’s so offended that she doesn’t speak until dinner. Then she starts laughing again.',
    { do: { bond: { luft: 4 }, rivalry: { luft: 2 }, stats: { willpower: 4 } } },
  ]),
  day('suplex', 'WRESTLING NIGHT', all(FRIEND, { bond: 'luft', gte: 20 }), [
    'Lüft’s borrowed a wrestling tape. She watches them with the sound off and her feet up on the radiator, and she knows all their names.',
    'You do the commentary for her, softly. You’re rather good at it. You’ve wrestled, and you know what it feels like to get your face put in the dirt.',
    'luft: How do they do that one without breaking their neck?',
    'player: I’ll show you!',
    'luft: No, you– Khan. Khan, put me down.',
    'You get her around the middle, and you go over backwards with her onto your bed. It’s a beautiful throw. Then the bed goes too.',
    'You’re both lying on the floor in the slats. Next door, König knocks on the wall.',
    { choice: [
      { text: '“Did I kill you?!”', do: { bond: { luft: 6 }, m: { stress: -5 } }, then: ['luft: Do it again.', 'You can’t, because there’s no bed. You sleep on the mattress on the floor for a week, and you tell the dorm mother that it was the weight of your sins.'] },
      { text: '“Now you do me!”', do: { rivalry: { luft: 5 }, bond: { luft: 4 }, stats: { strength: 5 } }, then: ['She picks you up like you’re a sack, and she gets you with your head pointing at the floor, and then she stops.', 'luft: You’re really small.', 'player: Finish it, coward!', 'She finishes it. You see all three goddesses at the same time.'] },
    ] },
  ]),
  day('fringe', 'THE HAIRCUT', all(FRIEND, { bond: 'luft', gte: 30 }), [
    'Lüft’s hair’s in her eyes, and she won’t go to a salon because of the dryers. So she’s sitting on the edge of the bath with a towel around her neck, and she’s given you the scissors.',
    'luft: Just the front. Just a bit.',
    'player: I’ve cut a hundred sheep!',
    'luft: Do not cut me like a sheep.',
    'You hold her by the chin to keep her still. She shuts her eyes. She has a small scar at her hairline that you hadn’t seen before.',
    'You cut it. Then you cut the other side, so that it matches. Then you have to go back and do the first side again.',
    'luft: Khan. How much is on the floor?',
    { choice: [
      { text: '“It’s perfect!”', do: { bond: { luft: 3 }, rivalry: { luft: 4 } }, then: ['She looks in the mirror. You can see all of her forehead. You hadn’t known that there was so much of it.', 'luft: I look like a fucking egg.', 'player: You look like a very noble egg!', 'She wears a hat for two weeks.'] },
      { text: '“I’m sorry.”', do: { bond: { luft: 6 } }, then: ['luft: Oh, Goddesses. If you’re saying sorry, it’s bad.', 'It’s bad. She looks at it for a long time, and then she holds her hand out for the scissors, and she nods at the edge of the bath.', 'luft: Your turn.', 'You both go to breakfast like that.', { if: { here: 'flora' }, then: ['Flora has to leave the room.'], else: ['Hisame-sama has to go and stand in the hall.'] }] },
    ] },
  ]),
  day('writing', 'WHAT SHE’S WRITING', all(FRIEND, { bond: 'luft', gte: 25 }), [
    'It’s been raining since morning, and Lüft’s on her bed, writing. She writes a lot. She does it in pencil, very small, with her knees up so that you can’t see.',
    'You’ve lasted for forty minutes.',
    'player: What’s it about?',
    'luft: My day.',
    'player: You’ve been in here all day! With me!',
    'luft: Yeah.',
    'player: So it’s about me!',
    'She puts the pencil behind her ear and turns the page back, and she reads you one line of it.',
    'luft: “Khan ate a whole jar of mustard because I said she couldn’t.”',
    'player: That was yesterday!',
    'luft: I was behind.',
    { choice: [
      { text: '“Read me another!”', do: { bond: { luft: 4 } }, then: ['luft: “She was sick in my boot.”', 'player: You mustn’t write that down! That’s for history!', 'luft: It’s pretty good, isn’t it?', 'It is good. It’s short, and it has you in it. You tell her that she ought to write books, and she goes red and tells you to shut up.'] },
      { text: 'Take it off her.', do: { rivalry: { luft: 6 }, bond: { luft: -3 } }, then: ['You get it out of her hands and you make it as far as the door. She hits you behind the knees with her entire body.', 'luft: Give it! Khan, give it back, I’m serious!', 'She isn’t laughing. You give it back. She sleeps with it under her that night, and you can hear the pages bend.'] },
    ] },
  ]),
  day('squirrel', 'A LANGUAGE LESSON', all(FRIEND, { bond: 'luft', gte: 14 }), [
    'You’ve decided to learn German, so that you can threaten König in it.',
    'luft: Okay. Say ‘Eichhörnchen.’ Nobody can ever say it.',
    'player: Eichhörnchen!',
    'luft: What the fuck?',
    'player: Eichhörnchen! Eichhörnchen!',
    'luft: How are you doing that? It took me until I was six!',
    'It has the same noise in the middle as half of the words you grew up with. It’s a fine language. It sounds like someone clearing out a drain.',
    'player: What did I say? Was it filthy?',
    'luft: It’s ‘squirrel.’',
    'You go next door right away. König opens it, and you look her dead in the eye, and you call her a squirrel.',
    'konig: …Yes. Good evening.',
    { do: { bond: { luft: 4 }, rivalry: { konig: 2 }, stats: { charisma: 3 } } },
  ]),
  day('voice', 'LOST VOICE', all(FRIEND, { month: [1, 2, 3, 11, 12] }), [
    'Lüft has a cold, and she’s lost her voice. She’s written “DON’T TALK FOR ME” on a piece of paper and stuck it to her shirt.',
    'You talk for her. Somebody has to.',
    'player: She says good morning, Hisame-sama! She says that she worships you!',
    'Lüft’s shaking her head.',
    'trainer: Does she want to run today, or not?',
    'player: She says that she’d run until her feet fall off!',
    'Lüft writes something down and holds it up. It says “kill her.”',
    { choice: [
      { text: 'Get her out of training.', do: { bond: { luft: 6 }, m: { heresy: 1 } }, then: ['player: She says that she’s got a fever, and she’d like to be put to bed.', 'Hisame-sama feels her forehead, and she looks at you, and she says that’s the first true thing you’ve said today.', 'You make her salty tea with butter in it. She writes “gross” on the paper, and she drinks it.'] },
      { text: '“She says make it ten laps!”', do: { rivalry: { luft: 7 }, bond: { luft: -2 }, stats: { stamina: 3 } }, then: ['Lüft runs ten laps. She can’t swear at you, so she does it with her hands, all the way around.', 'Her voice comes back on Sunday. She’s been saving it up.'] },
    ] },
  ]),
  day('silks', 'THE TEAL LINE', all(FRIEND, RACING, { bond: 'luft', gte: 22 }), [
    'The teal line’s coming off the collar of Lüft’s silks. She’s trying to fix it with a stapler.',
    'player: Give that to me before I weep!',
    'You were sewing hides when you were seven. You turn the collar inside out and unpick it, and you do it again by hand, with stitches so small that you have to hold your breath.',
    'luft: That’s really neat.',
    'player: Of course it is! What do you take me for?',
    'luft: I don’t know. You eat with your hands.',
    'She’s leaning over you to see. You put one extra stitch on the inside, where it’ll sit against her neck.',
    'luft: What’s that one for?',
    { choice: [
      { text: '“So that they can find you.”', do: { bond: { luft: 5 }, m: { heresy: -2 } }, then: ['luft: Who?', 'player: You know who!', 'She pokes at it with her finger. She doesn’t ask you to take it out.'] },
      { text: '“So that you’ll itch, and run faster!”', do: { rivalry: { luft: 4 }, bond: { luft: 2 }, m: { heresy: -1 } }, then: ['luft: Khan!', 'It does itch. She complains about it for a month, and she takes two tenths off her time, and she still won’t let you unpick it.'] },
    ] },
  ]),
  day('drumgame', 'THE DRUM GAME', all(FRIEND, { bond: 'luft', gte: 24 }, { money: { gte: 3000 } }, any({ flag: 'life_drum' }, { flag: 'ppl_top' })), [
    'There’s a drum game at the arcade by the station, and you have the four highest scores on it. You’ve brought Lüft along so that she can admire them.',
    'She has her plugs in and her hood up, and she’s standing as close to the exit as she can get.',
    'player: Watch me, heathen!',
    'You’re glorious. You’re sweating like a pig, and children have gathered.',
    'luft: Can I try?',
    'She can’t hear a single note of it. She doesn’t need to. She watches the marks come down the screen, and you can see her lips moving, because she’s counting them.',
    'She doesn’t miss one. She hits them all with exactly the same face, like she’s stamping letters.',
    'The machine plays a fanfare and asks her for her name. She puts in LUFT, above all four of yours.',
    { choice: [
      { text: '“Again! Best of three!”', do: { rivalry: { luft: 7 }, bond: { luft: 3 }, m: { money: -1200 } }, then: ['It’s best of eleven by the time the man turns the lights out. She has a headache, and she’s won all of them.', 'luft: It’s only counting, dude.', 'You don’t speak to her until the next morning, at five, and then you have a lot to say.'] },
      { text: 'Lift her up in the air.', do: { bond: { luft: 6 }, m: { stress: -5 } }, then: ['You get her around the knees and hold her up in front of the children.', 'player: Behold! My roommate!', 'luft: Put me down. Khan. People are looking.', 'The children clap. She puts her hands over her ears, and she’s laughing.'] },
    ] },
  ]),
  day('labels', 'LOUD', all(FRIEND, { bond: 'luft', gte: 8 }, before(2004, 0)), [
    'You have a label maker, and you’ve labeled all of Room 214, so that Lüft will know where things are. You’ve done the lamp, and the window, and her pillow.',
    'You wake up this morning, and there’s something stuck to your forehead.',
    'It says LOUD.',
    'There’s one on your drum as well, and it says VERY LOUD. There’s one on each of the goddesses. The Third Goddess is ANGRY ONE.',
    'player: This is blasphemy!',
    'luft: Is she not the angry one?',
    'player: She is! But you can’t just write it!',
    { choice: [
      { text: 'Leave them on.', do: { bond: { luft: 5 }, m: { heresy: 2 } }, then: ['You tell the Third Goddess that it’s meant with respect. You wear yours to breakfast.', 'Man O’ War thinks it’s the best thing she’s ever seen, and she asks Lüft to make her one that says HOT.'] },
      { text: 'Get your revenge.', do: { rivalry: { luft: 5 }, bond: { luft: 3 } }, then: ['Lüft runs the whole of her morning training with GRUMPY BITCH stuck between her shoulder blades.', 'Hisame-sama doesn’t tell her until the end. She says that she’d assumed it was a German thing.'] },
    ] },
  ]),
  // ── again and again ──
  day('rematch', 'CHESS', all(SHARE, PAL, { flag: 'lu_chess' }), [
    'Lüft has the board out. She doesn’t ask. She only looks at you, and then at the empty side.',
    { random: [
      ['She’s attacking you from the third move, as always. She never leaves anything at home to guard her king.', 'You have your eye on it.'],
      ['You bring all of your pieces out at the same time and you march them down the middle. She calls it the Khan. It’s never worked.', 'luft: You could just move one.', 'player: And leave the others out?!'],
      ['She’s playing with one plug out, so that she can hear you complain.', 'luft: Your knight can’t do that.', 'player: He’s a very good knight!'],
      ['You’ve been studying. You found her endgame book and you took it into the bath with you, and now it’s twice as thick.', 'luft: Is that my book?', 'player: Play!'],
    ] },
    { choice: [
      { text: 'Try to win.', hint: 'Intelligence', check: { stat: 'intelligence', dc: 460 }, do: { stats: { intelligence: 4 } },
        pass: ['You take her queen. You have it in your hand before you believe it.', 'luft: What? No. Wait, no. Put that back.', 'player: I’ll be buried with it!', 'luft: Again. Right now. Set it up.', { do: { rivalry: { luft: 6 }, bond: { luft: 3 } } }],
        fail: ['She gets you in the corner with two rooks. She does it slowly, because she knows how much you like it.', 'luft: Good game.', 'player: It was a massacre!', 'luft: Yeah. That’s what I said.', { do: { rivalry: { luft: 3 }, bond: { luft: 2 } } }] },
      { text: 'Talk the whole way through it.', do: { bond: { luft: 3 }, rivalry: { luft: 2 }, m: { stress: -3 } }, then: ['You tell her about the lunch, and about the First Goddess, and about a boil that you had once. She loses her place twice, and she wins.', 'luft: It was where?!'] },
    ] },
  ], often(7)),
  day('pace', 'LAPS', all(FRIEND, RACING), [
    { random: [
      ['Lüft wants to do intervals, and she wants somebody behind her. You’re made for being behind somebody.'],
      ['It’s drizzling, so there’s hardly anyone on the track, so Lüft’s in heaven. She’s waved you over before you have your shoes on.'],
      ['Hisame-sama’s put the two of you together for the hill. Lüft goes up it like it owes her money.'],
      ['Lüft has new spikes, and she wants to see what they do. What they do is throw mud in your face for eight furlongs.'],
    ] },
    { random: [
      ['She doesn’t talk when she runs. You do, a little, softly, about what happens to the souls of people who slow down.', 'luft: You’re breathing wrong.', 'player: I am praying!', 'luft: Well, breathe first.'],
      ['Your bad knee starts to go at the end. She hears it click before you’ve felt it, and she drops back, and she doesn’t say why.', 'luft: I’m tired. Let’s walk one.', 'She isn’t tired at all. She’s a horrible liar.'],
      ['You catch her on the last bend, for the first time ever. You’re so surprised that you shout about it, and she swerves, and you both end up in the hedge.', 'luft: You had me! You idiot, you had me!'],
    ] },
    { do: { stats: { stamina: 4, speed: 3 }, rivalry: { luft: 3 }, m: { energy: -5 } } },
  ], often(5)),
  day('konbini', 'THE KONBINI', all(any(FRIEND, all(PAL, POST, JAPAN, FIT)), { bond: 'luft', gte: 10 }), [
    'Lüft wants an egg sandwich. She’s wanted one since about eleven, and she’s run out of ways to pretend that it’s a walk.',
    { random: [
      ['She picks through all of them on the shelf to find the one with the most egg. She does it with great care, holding them up to the light.', 'player: They’re the same, my dear!', 'luft: They’re not. Look at this one. This one’s been robbed.'],
      ['The jingle over the door plays, and she winces, and she goes in anyway. She must really love those things.', 'You buy six mandarins and a fried chicken, and you eat the chicken in the doorway, bones and all.', 'luft: Dude, you’re supposed to leave the bones.'],
      ['There’s one left. You both put a hand on it.', 'player: The goddesses set this here for me!', 'luft: The guy set it there. I watched him.', 'You split it. She gives you the half with less egg, and she isn’t even ashamed of it.'],
      ['She eats it on the curb in four bites with her eyes on the road. She has egg on her chin.', 'You lick your thumb and wipe it off for her, like your grandmother does.', 'luft: Don’t spit on me!', 'player: It’s holy!'],
    ] },
    { do: { m: { money: -600, energy: 3 }, bond: { luft: 1 } } },
  ], often(6)),
  day('polish', 'BOOT POLISH', all(FRIEND, { bond: 'luft', gte: 14 }), [
    'It’s Sunday, so there’s newspaper all over the floor, and Lüft’s doing her boots. She does them like they taught her at home, with a rag around two fingers, in little circles. The room reeks of it.',
    { random: [
      ['luft: Give me yours.', 'player: Mine are felt.', 'luft: Oh. Yeah.', 'She brushes them for you instead. She’s never seen boots with a face on them, and she wants to know who it is.', 'player: That’s you!', 'It isn’t. It’s a wolf. She’s pleased, though.'],
      ['You like to watch her at it. She doesn’t hear the trucks, or the radiator. Her tongue sticks out.', 'player: You love those boots more than me!', 'luft: They don’t snore.'],
      ['She’s doing your running shoes, too. You haven’t asked her to. She’s found the hole in the left one, and she’s holding it up to the window with one eye shut.', 'luft: You’ve been racing in this?', 'player: The goddesses keep the stones out!', 'luft: They really don’t, dude.'],
    ] },
    { do: { m: { stress: -4 }, bond: { luft: 1 } } },
  ], often(12)),
  // ── after you moved out of 214 ──
  day('visit', 'THE OTHER BED', all(PAL, { phase: 'program' }, { flag: 'dormD' }), [
    'You’ve come back to 214 for your hot plate, and because you miss the radiator.',
    'Lüft hasn’t moved into your half. There’s a clean square on the wall where the shelf was, and your bed’s made, with the corners tucked in.',
    'player: You could push the beds together! You’d have a palace!',
    'luft: Yeah. I’ll get around to it.',
    'She gives you the hot plate. She’s cleaned it.',
    'luft: I sleep through until six now. It’s nice.',
    'player: Good! That’s good!',
    'luft: I still wake up at five. I just lie there.',
    { choice: [
      { text: '“I could come and drum on Sundays.”', do: { bond: { luft: 7 } }, then: ['luft: Two fingers.', 'player: Two fingers!', 'She thinks about it, and she holds the door open for you with her foot, because you have your arms full.', 'luft: Bring mandarins.'] },
      { text: 'Go.', do: { bond: { luft: 2 }, m: { stress: 3 } }, then: ['You carry it all the way back around the track. It’s heavier than you remember.'] },
    ] },
  ]),
  day('sunday', 'SUNDAY DRUM', all(PAL, { phase: 'program' }, { flag: 'dormD' }, { seen: 'khan.luft.s.visit' }), [
    'You go over to 214 with a net of mandarins.',
    { random: [
      ['Lüft has the board set up. She’s put all of your pieces on, and she’s given you white.', 'luft: You go first. You always want to go first.'],
      ['Her washing’s hanging where your statues used to be. You say good morning to the socks, out of habit.', 'luft: That’s the First Goddess. She’s got a hole in her.'],
      ['She’s asleep, at noon, on her stomach, with her boots on. You sit on your old bed and you peel all six of the mandarins, and she wakes up from the smell.'],
    ] },
    'You stay until it’s dark. She doesn’t ask about your new room, and you don’t tell her.',
    { do: { bond: { luft: 2 }, m: { stress: -4 } } },
  ], often(5)),
  day('expelled', 'THROUGH THE FENCE', all(PAL, { flag: 'expelled' }, FIT), [
    'You aren’t allowed on the grounds, so you’re standing on a bin behind the back fence, and Lüft’s on the other side of it in her tracksuit.',
    'luft: You look like a burglar.',
    'player: I am in exile!',
    'luft: Yeah. It sucks, right?',
    'She’d know. She passes you an egg sandwich through the hole in the wire, and it gets a bit torn on the way.',
    'luft: You left your nail in the wall. The one for the drum.',
    'player: Then pull it out!',
    'luft: No. I look at it. It’s five o’clock, and I’m awake, and I just lie there and look at it.',
    { do: { bond: { luft: 6 }, m: { stress: -6 } } },
  ]),

  // ── she’s your oath, and she’s only got the one roommate ──
  day('o.tray', 'HER TABLE', all(HURTING, PROGRAM, FIT), [
    'You don’t want anything from her today. You’d only like to have your lunch. You sit down across from Lüft with your tray.',
    'She picks hers up and moves two tables over.',
    'You pick yours up. The girls in between are all looking down into their soup.',
    { choice: [
      { text: 'Follow her.', do: { rivalry: { luft: 4 }, bond: { luft: -3 }, m: { heresy: -1 }, add: { trouble: 2 } }, then: ['player: I’m only eating!', 'luft: Can I have one fucking meal? One?', 'She leaves it there. It’s curry, and she likes the curry. You finish it for her, so that it doesn’t go to waste.'] },
      { text: 'Eat where you are.', do: { bond: { luft: 3 }, m: { heresy: 2 } }, then: ['You sit back down. She looks over at you about once a minute, to see where you are.', 'She eats very fast. She has one arm around the bowl.'] },
    ] },
  ]),
  day('o.chess', 'NO TALKING', all(HURTING, HOME), [
    'Lüft’s playing chess against herself. You sit down on the other side of the board, and you wait for her to throw you out.',
    'She looks at you for a while. Then she turns it around, so that you’re white.',
    'luft: No talking.',
    'She’s gotten so good. She used to leave her king standing out in the open, and she doesn’t anymore. She doesn’t leave anything out in the open.',
    'She takes your pieces one at a time and lines them up on her side of the board, all facing you.',
    'luft: Check.',
    'You move.',
    'luft: Mate. Get off my bed.',
    { do: { rivalry: { luft: 3 }, bond: { luft: 2 }, stats: { intelligence: 4 } } },
  ], often(9)),
  day('o.sandwich', 'AN EGG SANDWICH', all(HURTING, JAPAN), [
    'You’ve bought Lüft an egg sandwich. It’s a good one, with plenty of egg. You put it down in front of her.',
    'She doesn’t touch it.',
    'luft: What did you do to it?',
    'player: Nothing!',
    'luft: Eat some.',
    'You take a bite out of the corner. She watches you chew it, and she watches you swallow, and she waits for a bit longer after that.',
    'Then she eats it. She does it with her back against the wall.',
    { choice: [
      { text: '“I wouldn’t poison you.”', do: { bond: { luft: 3 } }, then: ['luft: I know.', 'luft: I thought you’d spit in it.'] },
      { text: 'Bring her another tomorrow.', do: { bond: { luft: 5 }, m: { heresy: 3, money: -400 } }, then: ['You bring one the next day, too, and the day after that. By Friday, she’s stopped making you take the first bite.', 'It’ll make it so much worse for her next week. You hadn’t thought about that, and now you have.'] },
    ] },
  ]),
  day('o.why', 'SHE ASKS YOU', all(HURTING, HOME, { rivalry: 'luft', gte: 40 }), [
    'You’re both at the sinks. Lüft’s brushing her teeth, and she’s watching you in the mirror. She spits.',
    'luft: What did I do to you?',
    'player: Nothing.',
    'luft: No, I want to know. I’ve been trying to work it out. Was it something I said when I moved in?',
    'player: You’ve never done anything to me. You’ve been a wonderful roommate.',
    'She’s still holding her toothbrush. There’s foam running down her wrist, into her sleeve.',
    'luft: Then what the fuck is it for?',
    { choice: [
      { text: '“You’re faster.”', do: { rivalry: { luft: 6 }, m: { heresy: -4 } }, then: ['She opens her mouth, and she shuts it again. You can see her looking for a way that it isn’t true.', 'She leaves her toothbrush in the sink.'] },
      { text: '“For them.”', do: { rivalry: { luft: 3 }, bond: { luft: 1 }, m: { heresy: -2 } }, then: ['luft: For who? The dolls?', 'player: The goddesses.', 'luft: You’re doing this to me for three fucking dolls?', 'You ought to be angry about that. You’re only thinking that it’s the longest talk the two of you have had since the spring.'] },
      { text: 'Don’t answer.', do: { bond: { luft: -1 }, m: { stress: 5, heresy: 2 } }, then: ['You rinse out your cup. She waits. She goes on waiting after you’ve left, and you can hear the tap still running from the stairs.'] },
    ] },
  ]),
  day('o.laugh', 'SHE FORGETS', all(HURTING, HOME, { rivalry: 'luft', gte: 30 }), [
    'The dorm mother’s wig has blown out of a second-floor window, and you and Lüft both happen to be looking out of yours.',
    'It goes over the bicycle shed. A crow picks it up.',
    'You look at each other, and you both start laughing. She has to hold on to the curtain. She laughs through her nose, just like she used to.',
    'luft: Did you see his little face? He’s so happy!',
    'She has her hand on your arm.',
    'Then she looks at it. She takes it off you, and she wipes it down the side of her leg, and she goes and sits on her bed with her back to you.',
    { do: { bond: { luft: 3 }, m: { stress: 7, heresy: 2 } } },
  ]),
  day('o.knee', 'IODINE', all(HURTING, ROOM), [
    'Lüft came off on the far turn. She has half of the track in her knee, and she’s sitting on the side of the bath, trying to pick the stones out with her nails.',
    'You have iodine, and tweezers. You kneel down in front of her.',
    'luft: Don’t touch me.',
    'player: It’ll go bad.',
    'It’s ten at night, and the nurse has gone home. She looks at the door. Then she sticks her leg out, and she turns her face away.',
    'You’re good at this. You get all of them out, and you count them into the soap dish for her. She doesn’t make one sound. She’s holding on to the edge of the bath so hard that her nails have gone white.',
    'luft: Why were you even waiting up?',
    { choice: [
      { text: '“You can’t run on that leg if it rots.”', do: { rivalry: { luft: 4 }, m: { heresy: -1 }, fn: addStrain(-6, 'luft') }, then: ['luft: Right. Yeah. Of course.', 'She pulls her sock up over the bandage, and she goes to bed.'] },
      { text: '“I heard you fall.”', do: { bond: { luft: 5 }, m: { heresy: 3 }, fn: addStrain(-10, 'luft') }, then: ['It was the other side of the track. You’d been standing at the window since nine.', 'She looks down at the top of your head for a while.', 'luft: You’re so fucked up, Khan.'] },
    ] },
  ]),
  day('o.pool', 'UNDER THE WATER', all(HURTING, PROGRAM, FIT), [
    'Lüft’s at the training pool. She’s there for two hours every morning now, instead of one.',
    'You haven’t come to push her. You sit down on the edge and put your feet in.',
    'She comes up at your end, and she sees your feet, and she goes back down.',
    'She lies on the bottom with her eyes open. There are little bubbles coming out of her nose, and then there aren’t.',
    'You count it on your beads. You get to ninety, and your heart’s going like mad.',
    { choice: [
      { text: 'Take your feet out and go.', do: { bond: { luft: 2 }, m: { stress: 4 }, fn: addStrain(-6, 'luft') }, then: ['You’re at the door when you hear her come up. She’s coughing. She’d have stayed down there until you left.'] },
      { text: 'Go in after her.', do: { bond: { luft: 4 }, rivalry: { luft: 3 }, m: { stress: 5 } }, then: [{ if: { flag: 'lu_swim', gte: 2 }, then: ['She’s the one who taught you how to do this. You get her by the wrist.'], else: ['You can’t swim. You’d forgotten. You’re both on the bottom now.'] }, 'She drags you up by the hair and shoves you against the side.', 'luft: What is wrong with you?! I was fine! It’s the only place you’re not in!'] },
    ] },
  ]),

  // ── together ──
  day('l.lunch', 'HOLDING HANDS', all(LOVER, JAPAN), [
    'You’re holding hands with Lüft under the table. It’s her left and your right, so she’s eating with the wrong hand, and it’s going badly for her.',
    { random: [
      ['luft: You could just let go for a second.', 'player: Never!', 'She gets a noodle on her forehead. You eat it off.', 'luft: Oh my– Khan! There’s people!'],
      ['luft: Everyone’s looking.', 'player: They’re jealous!', 'luft: Of what?', 'player: Of me!', 'She goes so red that the cook asks her if she’s choking.'],
      ['She’s telling you about a book she’s reading. You aren’t listening. She has a very nice wrist.', 'luft: So then he kills him. Are you even listening?', 'player: I’d kill him, too!', 'luft: Kill who?', 'player: Whoever you like!'],
    ] },
    { do: { bond: { luft: 2 }, m: { stress: -5 } } },
  ], often(6)),
  day('l.fight', 'THE WINDOW', all(LOVER, FIT, WITH), [
    'You sleep with the window open, because that’s healthy. Lüft sleeps with it shut, because of the road. You’ve been fighting about it for three days.',
    { if: STEPPE, then: ['There isn’t a window here. There’s only the smoke hole. It turns out that you can fight about that, too.'] },
    'player: You’re stewing in your own filth!',
    'luft: I’m stewing in yours! You ate an onion!',
    'player: It’s good for the lungs!',
    'luft: Then breathe on somebody else!',
    { if: STEPPE, then: ['You take your pillow, and you go and sleep in the truck. You lie there for an hour. It’s freezing, and you have nobody to tell about it.'], else: ['You take your pillow, and you go and sleep in the hall. You lie there for an hour. It’s freezing, and you have nobody to tell about it.'] },
    'The door opens. She has the blanket around her.',
    'luft: Half open.',
    'player: Half?',
    'luft: I’ll put my hat on. Come back to bed, you stink.',
    { do: { bond: { luft: 5 }, rivalry: { luft: 3 }, m: { stress: -4 } } },
  ]),
  day('l.fever', 'YOU’RE ILL', all(LOVER, JAPAN, RACING), [
    'You have a fever, and you’re dying. You’ve told Lüft what you’d like done with your body.',
    'luft: It’s 37.9, dude.',
    'player: Burn me on a hill!',
    'luft: I made you soup.',
    'She’s never made soup before. It’s hot water with a carrot in it. The carrot’s still got its hair on.',
    'She sits there and watches you, with her elbows on her knees. She’s missed training for this, and Hisame-sama’s going to skin her.',
    { choice: [
      { text: 'Drink all of it.', do: { bond: { luft: 6 }, m: { energy: 8 } }, then: ['player: It’s the best soup that I’ve ever had!', 'luft: Is it?', 'player: It tastes of nothing at all!', 'She’s so pleased with herself that she goes and makes you some more.'] },
      { text: '“Sing to me.”', do: { bond: { luft: 7 }, m: { stress: -7 } }, then: ['luft: I can’t sing.', 'player: I’m dying!', 'She does one about ninety-nine balloons, in German, under her breath. She has a voice like a door. You fall asleep somewhere in the forties.'] },
    ] },
  ]),
  day('l.swim3', 'ONE LENGTH', all(LOVER, JAPAN, FIT, { notFlag: 'expelled' }, { flag: 'lu_swim', eq: 2 }), [
    'You’re going to swim a length today. Lüft’s at the far end of the pool, treading water, and she has her arms out.',
    'You go in off the side, and you thrash. You have water in both nostrils. You can hear her shouting your name, and she’s the loudest thing in the building.',
    'luft: Come on! Khan! Come on, come on!',
    'Your hand hits her in the face. That’s how you know that you’ve gotten there.',
    'player: I did it! I’ve conquered it!',
    'luft: Ow. Yeah, you did!',
    'Her nose is bleeding, and she has her arms around you, and she’s holding both of you up with only her legs. You kiss her. It tastes of chlorine.',
    { do: { bond: { luft: 7 }, stats: { stamina: 6 }, m: { stress: -8 }, flags: { lu_swim: 3 } } },
  ]),
  day('l.write', 'WHAT SHE WROTE', all(LOVER, JAPAN, { bond: 'luft', gte: 70 }), [
    'Lüft’s asleep, and her diary’s open on her chest with the pencil still in it. You aren’t reading it. It’s only that it’s facing you.',
    'It has your name on this page four times. It has your name on all of them.',
    { if: OATH, then: ['Some of the days have a cross in the corner, and there’s nothing else written on them. You work out what the crosses are. They’re yours.'], else: ['The last line says, “She snores like a tractor. I don’t think I could sleep without it now. Shit.”'] },
    { choice: [
      { text: 'Shut it and put it on the desk.', do: { bond: { luft: 3 }, m: { gGodolphin: 1 } }, then: ['You take the pencil out from under her arm, so that she won’t roll on it.', 'luft: (asleep) Did you read it?', 'player: No!', 'luft: (asleep) Liar.'] },
      { text: 'Write something in it.', do: { bond: { luft: 5 }, rivalry: { luft: 2 } }, then: ['You write that the author’s very beautiful, and that she drools.', 'She finds it on Monday, on the train. She sends you a mail that’s only your name.'] },
    ] },
  ]),
  // ── 2005 ──
  day('p.church.o', 'THE BACK PEW', all(POST, CHURCH, HURTING, FIT, { bond: 'luft', gte: 20 }), [
    'Lüft’s in the back pew when you come in to do the candles. You hadn’t expected her. She has her tracksuit on, and both of her plugs in.',
    { random: [
      ['One of the old women’s put a shawl on her, and another one’s given her a bun. She eats it with her eyes on you.', 'You do the candles. You go the long way around, so that you won’t have to walk behind her.', 'luft: I’m not here for you. I just wanted to sit down somewhere.', 'player: Then sit!', 'She stays for an hour. She moves her feet whenever you come down that side.'],
      ['She takes one of them out.', 'luft: Which one is it?', 'player: Which one is what?', 'luft: The one who told you to do this to me.', 'You have to point at all three of them.', 'She looks up at them with her hands in her pockets. Then she puts her plug back in, and she goes.'],
    ] },
    { do: { bond: { luft: 2 }, m: { stress: 2, heresy: 1 } } },
  ], often(8)),
  day('p.church', 'THE BACK PEW', all(POST, CHURCH, WARM, FIT, { bond: 'luft', gte: 20 }), [
    { if: RACING, then: ['Lüft’s in the back pew when you come in to do the candles. She comes by after training, and she says that it’s because of the stove.'], else: ['Lüft’s in the back pew when you come in to do the candles. She comes by in the afternoons, and she says that it’s because of the stove.'] },
    { random: [
      ['She’s asleep, sitting up. One of the old women’s put a shawl on her, and another one’s put a hat on her.', 'You do the candles as softly as you can. You knock one over.', 'luft: Fuck!', 'All nine of them turn around. Then the oldest one starts to laugh.'],
      ['luft: Which one’s mine?', 'player: Which one is your what?', 'luft: If I was going to ask one of them for something.', 'You think about it. You show her the First Goddess, because she’s the brave one, and Lüft looks up at her with her hands in her pockets.', 'luft: She’s got a chip in her nose.', 'She’s there for a long time. She puts five hundred yen in the box on her way out.'],
      ['She’s brought her boots, and she’s polishing them in the pew. The priestess has given her the brass to do, too.', 'luft: I’m not religious.', 'player: I know!', 'luft: She just handed it to me.'],
    ] },
    { do: { bond: { luft: 2 }, m: { stress: -4, heresy: -2 } } },
  ], often(5)),
  day('p.friend', 'STILL FRIENDS', all(POST, PAL, SINGLE, JAPAN, { calYear: 2005 }), [
    'Lüft has a day off. She’s an alumna now, and she has a wallet with money in it, and she wants to buy you lunch.',
    { random: [
      ['She takes you for the curry. She orders for both of you, and she has it right, down to the extra egg.', 'luft: Do you ever think about Room 214?', { if: HOME, then: ['player: We live in it!'], else: ['player: You live in it!'] }, 'luft: Yeah, but, like. Before.', 'You do. You think about the pillow over her head.'],
      ['She beats you at chess on a bench, and an old man stops to watch, and she beats him as well.', 'luft: I’ve still got it.', 'player: You’ve got nothing else to do!', 'luft: Rude.'],
      ['She wants to know if you’re eating. She asks you three times. The third time, she just puts her sandwich in your hand.', 'luft: You look like shit, dude. Are you sleeping?', 'player: The end is very near!', 'luft: Okay. Eat that first.'],
    ] },
    { do: { bond: { luft: 2 }, m: { stress: -4 } } },
  ], often(4)),
  day('p.ger', 'NEAR MÖRÖN', all(POST, STEPPE, LOVER, FIT), [
    { random: [
      ['Emee’s teaching Lüft to milk. Lüft’s holding on like it’s a live wire.', 'luft: It’s looking at me.', 'player: She thinks you’re ugly!', 'luft: She’s got a point. I’ve got shit in my hair.', 'She gets half a bucket, and she carries it in like it’s the Japan Cup.'],
      ['Lüft runs in the mornings, all the way out until you can’t see her, and then all the way back. There’s nothing out there for her to be scared of. You sit on the roof of the truck and watch the dust.', 'emee: She runs like she’s been let out.', 'player: She has!'],
      ['There’s one bad noise out here, and it’s the neighbor’s motorcycle. He comes past on Tuesdays. Lüft’s out in front of the ger on Tuesdays now, with her arms folded, until he gets off and pushes it.'],
      ['It’s snowing sideways. You’ve all been inside for two days, and Emee’s beaten Lüft at knucklebones eleven times.', 'luft: She’s cheating.', 'player: She’s my grandmother!', 'luft: I didn’t say she was bad at it.'],
    ] },
    { do: { bond: { luft: 2 }, m: { stress: -5 } } },
  ], often(4)),
];

// ═════════════════════════ EVENINGS ═════════════════════════

const eve = (id, title, when, beats, extra = {}) => ({ id: `khan.luft.e.${id}`, pool: 'evening:luft', once: true, title, when, card: false, beats, ...extra });

const EVENINGS = [
  eve('stars', 'THE ROOF', all(any(FRIEND, all(LOVER, HOME)), { month: { gte: 3, lte: 11 } }), [
    'The padlock on the roof door’s been broken since before you got here. Lüft goes up there because the cars don’t reach that far.',
    { random: [
      ['luft: That’s Vega.', 'player: That’s the Second Goddess’s lantern!', 'luft: It’s twenty-five light-years away.', 'player: She has very long arms!'],
      ['luft: Cassiopeia. The one like a W.', 'player: I know her! She was a queen, and she boasted, and they nailed her to a chair in the sky!', 'luft: That’s actually right.', 'You’re very pleased. You’d been guessing.'],
      ['Lüft’s brought the last of the rye bread. You have it with mandarins, and it’s a horrible combination, and you’ve both had thirds.', 'luft: Do you miss it? How dark it gets?', 'player: You could see your own shadow by the stars!', 'luft: Bullshit.', 'player: I shall show you one day!'],
      ['She’s lying flat on the concrete with her plugs out. You can hear her listening. You do your very best not to say anything, and you hold out until your ears are cold.', 'luft: Thanks.', 'player: What for?!', 'luft: Never mind.'],
    ] },
    { do: { bond: { luft: 2 }, m: { stress: -4 } } },
  ], often(6)),
  eve('back', 'THE DRUM ON HER BACK', all(any(FRIEND, LOVER), HOME, { bond: 'luft', gte: 35 }), [
    'Lüft wants to know how the morning prayer goes. She’s lived with it all this time, and she’s only ever heard it through a pillow.',
    'luft: But don’t play it. Can you, like.. do it here?',
    'She turns around and points at her own back.',
    'You haven’t ever done that. You put your hand flat between her shoulder blades, and she jumps, hard, like you’ve burned her.',
    'luft: Sorry. Sorry. Not there. Lower down.',
    'You move it. You tap it out for her, all of it, with your fingertips, and you say the words very low, so that she knows where you are in it.',
    'She has her head down. You can feel her breathing change to fit.',
    'luft: Oh. It’s a walk.',
    'player: What?',
    'luft: The beat. It’s somebody walking.',
    'It’s a rider’s prayer. You’ve played it for all of your life, and you’d never noticed.',
    { do: { bond: { luft: 8 }, m: { stress: -8, heresy: -2, gGodolphin: 2 } } },
  ]),
  eve('noodles', 'SCRIPTURE', all(any(FRIEND, all(LOVER, HOME)), { bond: 'luft', gte: 12 }), [
    'There’s a hot plate behind a box marked SCRIPTURE. It’s against the rules, so it’s only for emergencies. Tonight, the emergency is that Lüft’s hungry.',
    { random: [
      ['You make noodles with mutton. She picks out all of the mutton and eats it first.', 'player: You’re like a dog!', 'luft: It’s the best bit.', 'You give her yours. She doesn’t ask why, and she doesn’t say no.'],
      ['You’ve made salty milk tea. She’s tried it once a month since she moved in, and she’s hated it each time.', 'She drinks it. She holds it in her mouth for a while.', 'luft: Shit. I think I like it.', 'player: They’ve reached you!', 'luft: It’s soup. I was drinking it wrong. It’s just soup.'],
      ['The dorm mother knocks. Lüft sits down on top of the hot plate.', 'player: We’re at prayer!', 'The dorm mother says that it smells of onions.', 'player: It’s a very old prayer!', 'When she’s gone, there’s a perfect ring burned into the seat of Lüft’s tracksuit.'],
    ] },
    { do: { bond: { luft: 2 }, m: { stress: -3, energy: 4, money: -300 } } },
  ], often(7)),
  eve('questions', 'IN THE DARK', all(any(FRIEND, all(LOVER, HOME)), { bond: 'luft', gte: 20 }), [
    'The light’s off. That’s when Lüft asks things.',
    { random: [
      ['luft: If you eat a goat, does the goat go to heaven?', 'player: No! It’s in you!', 'luft: So it goes when you go.', 'You have to think about that one. You’re still thinking about it at midnight, and she’s been asleep for an hour.'],
      ['luft: Who’d win? You or Koni’.', 'player: On the track?', 'luft: In a fight.', 'player: I would! I’d go for the knees!', { if: PROGRAM, then: ['There’s a voice from the other side of the wall.', 'konig: You would lose.', 'You both lie there with the blankets over your heads until you can breathe again.'], else: ['luft: She’d just hold you off by the forehead.', 'player: Then I’d bite her!', 'luft: Yeah. Okay. You’d win.'] }],
      ['luft: Do they ever say no to you?', 'player: Who?', 'luft: The goddesses.', 'player: They’ve never said yes, either!', 'luft: So how do you know?', 'player: How do you know when it’s going to be loud?', 'She doesn’t say anything for a bit.', 'luft: Okay. That’s fair.'],
      ['luft: What are you going to do after? When you’re old.', 'player: I’ll be dead!', 'luft: No, like, thirty.', 'player: Yes! Dead!', 'luft: I think I’d like a dog.', 'You go on to discuss the dog. By one in the morning it has a name, and it isn’t allowed on the bed.'],
    ] },
    { do: { bond: { luft: 3 }, m: { stress: -4 } } },
  ], often(5)),
  eve('balloons', 'ONE EARPHONE', all(any(FRIEND, all(LOVER, HOME)), { bond: 'luft', gte: 28 }), [
    'Lüft has a cassette that she’s had since she was nine. She listens to it at volume one, and she’s giving you the left earphone.',
    'You’re sitting on the floor with your heads together, because the cord’s short.',
    'player: Is it broken?',
    'luft: No. Listen.',
    'It’s a woman singing in German about some balloons. It sounds like she’s down a well. It’s very cheerful, and Lüft has her eyes shut.',
    'player: What’s she so happy about?',
    'luft: It’s about a nuclear war.',
    'You make her play it four more times. By the end, you’re both singing it under your breath, and you have one word in ten.',
    { do: { bond: { luft: 6 }, m: { stress: -7 } } },
  ]),
  eve('cram', 'THE NIGHT BEFORE', all(FRIEND, { month: [3, 7, 12] }), [
    'There’s a test tomorrow. Lüft’s known about it for two weeks, and you’ve known about it for ten minutes.',
    'player: You didn’t tell me!',
    'luft: I told you every day. You said the goddesses would handle it.',
    'player: And they’ve sent me you!',
    'She throws a pencil at you, and she makes you sit down. She asks you questions until two in the morning, and when you get one wrong, she flicks you in the ear.',
    { choice: [
      { text: 'Study.', do: { stats: { intelligence: 6 }, bond: { luft: 3 }, m: { energy: -6 } }, then: ['You get a 58. You’ve never been given a 58 before. You kiss the paper, and then you kiss Lüft on the top of the head, and she says that the paper was first.'] },
      { text: 'Flick her back.', do: { rivalry: { luft: 4 }, bond: { luft: 4 }, m: { stress: -5 } }, then: ['It gets out of hand. There’s ink on the ceiling now, next to the old stain.', 'You both fail. Hisame-sama reads your marks out loud, one after the other, and she has to sit down.'] },
    ] },
  ], often(14)),
  eve('blackout', 'NO POWER', all(any(FRIEND, all(LOVER, HOME)), { month: { gte: 6, lte: 9 } }), [
    'The power’s gone out in all of Dormitory B. Girls are screaming in the hall. Next door, Caviar’s screaming the most, because her lamp’s off.',
    'Lüft sits up in the dark.',
    'luft: Do you hear that?',
    'player: Hear what?',
    'luft: Nothing. The fridge is off. The lights are off. The machine’s off. I didn’t know the lights made a noise until just now.',
    'She sounds like somebody’s given her a present. You light one of your candles, so that you can see her face.',
    { choice: [
      { text: 'Take the candle next door.', do: { bond: { luft: 4, caviar: 4 } }, then: ['You give it to Caviar, and she thanks you about nine times.', 'When you come back, Lüft’s moved over on the floor so that there’s room for you by the window. You sit there and listen to nothing with her. It isn’t so bad.'] },
      { text: 'Tell her a horrible story.', do: { bond: { luft: 3 }, rivalry: { luft: 3 } }, then: ['It’s about a girl who wouldn’t pray, and what they found of her. You do all the voices.', 'luft: Why was it her teeth?', 'player: That’s what they like!', 'She doesn’t want you to blow the candle out. She says that it’s for Caviar’s sake.'] },
    ] },
  ], often(20)),
  eve('visit', 'BACK AT 214', all(PAL, { phase: 'program' }, { flag: 'dormD' }), [
    'You knock, because it isn’t your door anymore. Lüft opens it with her toothbrush in her mouth.',
    { random: [
      ['luft: Did you forget something?', 'player: Yes! You!', 'She rolls her eyes and lets you in. You sit on your old bed, and she sits on hers, and she tells you what the radiator’s been up to.'],
      ['She has the wrestling on with the sound off. She moves over.', 'You do the voices for her until the tape runs out.'],
      ['She’s reading. She doesn’t need you to talk, so you peel mandarins, and you put every second one on her knee.', 'luft: It’s weird without the incense.', 'player: You hated the incense!', 'luft: Yeah.'],
    ] },
    { do: { bond: { luft: 1 }, m: { stress: -3 } } },
  ], often(3)),

  // ── the oath ──
  eve('o.desk', 'THE DESK', all(HURTING, ROOM, { rivalry: 'luft', gte: 35 }), [
    'Lüft’s moved her desk. It’s standing between your bed and hers now, lengthways, with her books piled on top of it.',
    'You can only see her feet.',
    'player: Good night, Lüft.',
    'Her feet stop moving.',
    { choice: [
      { text: 'Leave it there.', do: { bond: { luft: 3 }, m: { heresy: 1 } }, then: ['You lie down. A bit later, one of the books slides off by itself, and you hear her suck her breath in and hold it.', 'You don’t move until she’s let it go.'] },
      { text: 'Sing her the evening prayer over the top.', do: { rivalry: { luft: 5 }, bond: { luft: -2 }, m: { heresy: -3 }, fn: addStrain(5, 'luft') }, then: ['It has eleven verses. You do all of them, and you do them nicely, and her feet draw up under the blanket and don’t come out again.'] },
    ] },
  ]),
  eve('o.awake', 'STILL AWAKE', all(HURTING, ROOM), [
    { random: [
      ['Lüft’s pretending that she’s asleep. She isn’t very good at it. When she’s asleep, she drools.', 'You sit on your bed and pray for her legs, out loud, one muscle at a time. She has her back to you, and her shoulders are up around her ears.'],
      ['You come in, and the light goes off. You can hear her breathing through her mouth.', 'luft: What do you want?', 'player: Nothing. I live here.', 'luft: Yeah.', 'She lies there and waits. You brush your teeth, and you go to bed, and she’s still waiting.'],
      ['Her light’s on. She’s writing, with her knees up, and she shuts it when she sees you. The pencil’s gone right through the page in places.', 'player: What did you write?', 'luft: That it’s Tuesday.'],
    ] },
    { choice: [
      { text: 'Say good night and leave her be.', do: { m: { stress: -1 }, fn: addStrain(-5, 'luft') }, then: ['She doesn’t say it back. Around two, she starts snoring, and you can go to sleep as well.'] },
      { text: 'Put a mandarin on her desk.', do: { bond: { luft: 3 }, m: { heresy: 1 } }, then: ['It’s still there in the morning. It’s there on Friday, too, and it’s gone soft on one side.'] },
      { text: '“You were slow today.”', do: { rivalry: { luft: 5 }, m: { heresy: -2 }, fn: addStrain(5, 'luft') }, then: ['luft: I know.', 'She gets up and puts her boots on. It’s half past eleven.'] },
    ] },
  ], often(3)),
  eve('o.caviar', 'THROUGH THE WALL', all(HURTING, ROOM, { rivalry: 'luft', gte: 45 }), [
    'Lüft isn’t in the room, so you sit and wait for her. You can hear her. She’s next door.',
    'caviar: But why don’t you tell someone?',
    'luft: Tell them what? That she’s mean to me?',
    'caviar: Yes!',
    'luft: I’m winning, Cavi’. I’ve never won so much in my life. If I tell someone, they’ll make her stop.',
    'It takes you a moment. Then you look up at the three of them on the shelf, and your heart’s pounding.',
    'It’s working! She knows that it’s working!',
    'caviar: You’ve got blood on your sock.',
    'luft: Yeah, that’s from yesterday.',
    { do: { m: { heresy: -4, stress: 4 }, rivalry: { luft: 2 } } },
  ]),

  // ── together ──
  eve('l.braid', 'YOUR HAIR', all(LOVER, any(HOME, FRAME, all(POST, any(CHURCH, STEPPE)))), [
    'Lüft’s learning how to braid. She’s sitting behind you with her tongue between her teeth, and she has you by the hair.',
    { random: [
      ['player: Ow!', 'luft: Hold still.', 'player: You’re pulling my brain out!', 'luft: There’s not a lot of it.', 'It comes out with a kink in the middle. You sleep on your face, so that it won’t get spoiled.'],
      ['She’s gotten good. She does it fast now, without looking, and she’s telling you about the wrestling.', 'She ties it off with a bootlace, and she puts her chin on the top of your head, and she leaves it there.', 'luft: You smell like sheep.', 'player: Thank you!'],
      ['She does it in total silence, and it takes her an hour. When she’s done, she turns you around by the shoulders to look at you.', 'luft: You’re really pretty, you know.', 'You can’t think of one word to say. She’s so alarmed that she feels your forehead.'],
    ] },
    { do: { bond: { luft: 3 }, m: { stress: -6 } } },
  ], often(6)),
  eve('l.late', 'SHE’S BACK', all(LOVER, HOME, not(SWORN)), [
    'Lüft’s been away for a race. She gets in after midnight with her bag over her shoulder, and she’s trying so hard not to wake you that she walks straight into the door.',
    'You’ve been up since nine. You have a speech.',
    'player: You’re late! I’ve been abandoned! I have wasted away!',
    'luft: The train was slow. Hi.',
    'player: I’m a skeleton!',
    'luft: You’ve got crumbs on you.',
    'She drops her bag, and then she drops herself, face down, right across your legs. She smells of the train.',
    'luft: I missed you. It was so fucking quiet.',
    { do: { bond: { luft: 5 }, m: { stress: -8 } } },
  ], often(12)),
  eve('l.both', 'AFTER SUPPER', all(BOTH, JAPAN, FIT), [
    { random: [
      ['Lüft comes in from training, and she stops in the doorway to look at your face.', 'luft: Is it you, or is it the other thing?', 'player: It’s me.', 'She lets her breath out. She comes and lies down with her head in your lap, and you pick the grass out of her hair.'],
      ['You’re washing the blood out of her socks. She’s next to you at the sink, washing the soup out of your sleeves.', 'luft: We’re like some old couple.', 'player: We’re a beautiful couple!', 'The water in your side’s gone pink. You change it.'],
      ['She’s asleep before you’ve finished your prayers. She’s been running twice a day. Her feet stick out of the bottom of the blanket, and two of the toenails have gone black.', 'You kiss them. You ask the Third Goddess to keep the others on.'],
      ['luft: Tell me something nice. You owe me, like, a hundred.', 'player: You’ve got the best legs in Asia!', 'luft: Something that’s not my legs.', 'player: You’ve got.. Your nose is good!', 'luft: Okay. Ninety-nine.'],
    ] },
    { do: { bond: { luft: 3 }, m: { stress: -4, heresy: 1 }, fn: addStrain(-6, 'luft') } },
  ], often(3)),
  eve('l.ger', 'THE STARS', all(LOVER, POST, STEPPE), [
    'You’ve brought Lüft out behind the ger with a sheepskin. There’s no moon tonight.',
    'player: Look down!',
    'She looks at the ground. She has a shadow. It’s faint, and it has two ears.',
    'luft: No fucking way.',
    'player: I told you! By the stars! You called me a liar!',
    'luft: I said bullshit.',
    'She moves her arms up and down, to watch it move. She does that for a very long time.',
    'luft: I don’t know any of these. There’s too many. I can’t even find Vega.',
    'You show her where it is.',
    { do: { bond: { luft: 6 }, m: { stress: -9, gDarley: 2 } } },
  ]),
];

// ═════════════════════════ WHEN SHE ASKS YOU ═════════════════════════
// What she asks is in CAST_LIFE.luft.invites, below. The scenes are for a friend or a girlfriend, unless they say.

const inv = (kind, title, when, beats, extra = {}) => ({ id: `khan.luft.i.${kind}`, pool: `invite:luft:${kind}`, once: false, title, when, card: false, beats, ...extra });

const INVITES = [
  inv('walk', 'A WALK', WARM, [
    'Lüft wants to go for a walk. She likes it after ten, when the trucks have stopped.',
    { random: [
      ['She takes you along the river. She doesn’t talk until the second bridge.', 'luft: I’m glad you came.', 'player: I’d follow you into a pit of snakes!', 'luft: Cool. It’s just the river.'],
      ['You find a cat on a wall. Lüft crouches down in front of it, and she tells it something in German, in a voice that you’ve never heard before.', 'player: What did you say to it?!', 'luft: Nothing.', 'player: You said something sweet!', 'luft: I told it to fuck off.'],
      ['There’s a wedding coming out of a restaurant, and everyone’s cheering. You steer her around the block before they can start on the firecrackers.', 'luft: How’d you know they’d have firecrackers?', 'player: I’d have firecrackers!'],
    ] },
    { do: { m: { stress: -5 } } },
  ]),
  inv('konbini', 'THE KONBINI, LATE', WARM, [
    'It’s Lüft, and she can’t sleep, and she wants an egg sandwich.',
    { random: [
      ['You eat on the curb. She gives you the crusts. She says that she doesn’t like them, but you’ve seen her eat them when she’s by herself.'],
      ['The man at the counter knows both of you by now. He’s put two of the good ones aside, under the cigarettes.', 'luft: That’s the nicest thing anyone’s ever done for me.', 'player: I bled for you!', 'luft: Yeah, but that’s gross.'],
      ['You’ve bought her a toy out of the capsule machine. It’s a tiny plastic squid.', 'luft: What’s this for?', 'player: For you!', 'She hangs it on her keitai. It’s still there in the spring.'],
    ] },
    { do: { m: { stress: -3, money: -500 } } },
  ]),
  inv('chess', 'ONE GAME', WARM, [
    'Lüft wants one game before bed. It’s never been only one.',
    { random: [
      ['You last for thirty moves. She’s sitting up straight by the end, and she’s stopped fiddling with her sleeve.', 'luft: You’re getting good. It’s annoying.'],
      ['You lose all of your pawns in the first five minutes, and then you hold her off for an hour with a king and a knight, out of spite.', 'luft: Just die, dude!', 'player: Never!'],
      ['You fall asleep in the middle of it, with your face in the pieces. When you wake up, there’s a blanket on you, and she’s moved your queen somewhere safe.'],
    ] },
    { do: { stats: { intelligence: 4 }, rivalry: { luft: 3 } } },
  ]),
  // The sworn rival asks for one too, and it isn't the same game.
  inv('chess', 'ONE GAME', HURTING, [
    'Lüft’s put the board on the floor, halfway between your bed and hers. She’s given you white. She doesn’t say hello.',
    { random: [
      ['She plays it without one word, and she has your queen by the tenth move. When it’s over, she tips your king onto its side with her finger, and she puts the board away under her bed.', 'luft: I just wanted to beat you at something.'],
      ['You start to tell her about the lunch, and she puts her plugs in. You play for an hour, and you can hear yourself swallow.', 'She walks your king into the corner with her two rooks, one row at a time, and she watches your face while she does it.', 'luft: Mate.', 'player: Again?', 'She’s already putting the pieces back in the box.'],
    ] },
    { do: { stats: { intelligence: 4 }, rivalry: { luft: 3 } } },
  ], { id: 'khan.luft.i.chess.o' }),
  inv('track', 'THE TRACK, AFTER DARK', WARM, [
    'Lüft wants to train. She doesn’t like doing it alone as much as she says that she does.',
    { random: [
      ['You run behind her in the dark, and you can only see the soles of her shoes.', 'luft: You still there?', 'player: Always!', 'She goes faster.'],
      ['She wants to practice being passed. She hates it. So you pass her, and you pass her again, and you shout something horrible into her ear each time.', 'luft: Again.'],
      ['Neither of you has the legs for it tonight. You do two laps, and then you lie on the infield, and she tells you which of the lights are planes.'],
    ] },
    { do: { stats: { speed: 4, stamina: 4 }, rivalry: { luft: 2 }, m: { energy: -6 } } },
  ]),
  inv('swim', 'THE POOL', WARM, [
    'Lüft has the key to the training pool. She won’t say how.',
    { if: { flag: 'lu_swim', gte: 2 }, then: ['You do your four meters, and then you do four more. She swims underneath you the whole time, on her back, and she’s making faces at you.'], else: ['You sit on the side with your feet in, and you count her lengths for her on your beads. She does forty.', 'luft: You could come in.', 'player: I’m guarding the towels!'] },
    'The lights are off, and the water’s going up and down on the ceiling. It’s so still in here that you’re whispering without having been told to.',
    { do: { m: { stress: -6 }, stats: { stamina: 3 } } },
  ]),
];

// ═════════════════════════ GIFTS ═════════════════════════
// She has no taste list in the shop, so the bond for a good guess is given here. With no `when`, they're for a
// friend or a girlfriend. Anyone colder than that gets the ones at the end, whatever the present is.

const gift = (item, when, beats, bond) => ({ id: `khan.luft.gift.${item}${when ? `.${beats.length}` : ''}`, pool: `gift:luft:${item}`, once: false, weight: when ? 40 : 10, when: when || WARM, title: 'A GIFT', card: false, beats: [...beats, { do: { bond: { luft: bond } } }] });

const GIFTS = [
  gift('chess', undefined, [
    'It’s a book of chess problems. Lüft goes straight to the back, where the hard ones are.',
    'luft: Where’d you find this? It’s in German!',
    'player: The goddesses led me to it! And a man in Jinbōchō!',
    'She’s already got the board out. You’ve lost her until Sunday.',
  ], 7),
  gift('chocolate', undefined, [
    'Lüft eats the first one to be polite. Then she looks at the box, and she sits down on the floor with it.',
    'player: You might leave me one!',
    'luft: No.',
    'She leaves you the one with the cherry, because she hates cherries.',
  ], 5),
  gift('mandarins', undefined, [
    'player: Mandarines!',
    'luft: That’s how you say it, yeah.',
    'Lüft peels one all in one go, and she puts the peel on your head like a hat. You wear it until it dries out.',
  ], 3),
  gift('tea', undefined, [
    'Lüft smells the tin. She’s holding it with both hands.',
    'luft: It’s not the salty one, is it?',
    'player: No!',
    'luft: Okay. Good. Thank you.',
    'She drinks it black, and it’s far too strong, and she says that it’s the first proper cup she’s had since Bavaria.',
  ], 4),
  gift('incense', undefined, [
    'luft: Is this for me, or is it for them?',
    'You look at the shelf. You look at the incense.',
    'player: You may sit next to it!',
  ], -1),
  gift('flowers', undefined, [
    { if: LOVER, then: ['Lüft takes them, and she doesn’t know where to put her other hand.', 'luft: Nobody’s ever got me flowers.', 'player: Then they’re all dogs!', { if: STEPPE, then: ['She puts them in the milk bucket. Your grandmother takes them out again.'], else: ['She puts them in her drinking glass. She has to drink out of the tap for a week.'] }], else: ['luft: Did somebody die?', 'player: They’re for you!', 'luft: …Okay. Thanks? They’re nice.', 'She puts them in the sink, because she hasn’t got a vase.', { if: { here: 'flora' }, then: ['Flora comes by and nearly cries about it.'] }] },
  ], 3),
  gift('phonecard', undefined, [
    'Lüft turns it over. There’s a picture of Mount Fuji on it.',
    'luft: Who am I going to call?',
    'player: Me!',
    { if: STEPPE, then: [
      'luft: It’s for Japan, dude.',
      'You both look at Mount Fuji. She puts it up over the bed.',
    ], else: { if: HOME, then: [
      'luft: You sleep over there.',
      'She calls you from the lobby on Sunday. You talk for ten minutes, and you can hear each other through the floor.',
    ], else: [
      'luft: Okay.',
      'She calls you on Sunday, and she lets it run until the card’s empty. She’s in the middle of telling you about a sandwich when it cuts her off.',
    ] } },
  ], 4),
  gift('seeds', undefined, [
    'luft: I’m going to kill them. You know that, right?',
    'player: Then they’ll die loved!',
    { if: { here: 'flora' }, then: ['She waters them so much that they float. She takes what’s left over to Flora, in a bowl, and says sorry to it.'], else: ['She waters them so much that they float. She buries what’s left outside, and says sorry to it.'] },
  ], 1),
  gift('parts', undefined, [
    'luft: What’s it do?',
    'player: I’ve got no idea!',
    'luft: Cool.',
    { if: all({ here: 'flight' }, { notFlag: 'fl_gone' }), then: ['It’s on Flight’s workbench by the evening. Flight asks where the rest of it is.'], else: ['She keeps her place in her chess book with it.'] },
  ], 0),
  gift('newest', undefined, [
    'luft: Is this what people have now?',
    'player: The girl in the shop said it was very ‘in!’',
    'You both look at it. Neither of you can work out how to switch it on. She keeps it next to her bed, and it beeps on the hour, and she keeps it anyway until it beeps at four in the morning.',
  ], 1),
  gift('chocolate', all(OATH, HOME), [
    'Lüft looks at the box, and then at you, and then she goes and puts it down in the hall, outside of the door.',
    'Caviar’s eating them by the evening. She thinks that they’re from Lüft.',
  ], -3),
  gift('chess', COLD, [
    'It’s a book of chess problems, and it’s in German. Lüft wants it. You can see how much.',
    'luft: What’s the catch?',
    'player: There’s no catch.',
    'She holds it by the spine and shakes it, to see if anything falls out. Then she takes it over to her bed, and she reads it with her back to you.',
  ], 3),
  // Everything else, from somebody she doesn't trust.
  ...['like', 'neutral'].map((tier) => ({
    id: `khan.luft.gift.cold.${tier}`, pool: `gift:luft:${tier}`, once: false, when: COLD, title: 'A GIFT', card: false,
    beats: [{ random: [
      [
        'You hold out your present. Lüft doesn’t take her hands out of her pockets.',
        'luft: Why?',
        'player: It’s a present!',
        'luft: Yeah. Why?',
        { if: HOME, then: ['You leave it on her desk. It’s back on yours by the evening.'], else: ['You put it down next to her, and you go. When you look back, she’s poking at it with a pencil.'] },
      ],
      [
        'Lüft takes it, and she looks at it from all sides.',
        'luft: What’s wrong with it?',
        'player: There’s nothing wrong with it!',
        'She smells it, too. She says thanks like it’s a question, and she carries it away from her body, in two fingers.',
      ],
    ] }],
  })),
];

// ═════════════════════════ DATES ═════════════════════════
// The list is for either girl. The scenes here are Lüft's ({ target }), and `line` is for when there's none.
// UPRIGHT: not while it's Lüft you're taking, and her leg's in the frame.
const UPRIGHT = not(all(LOVER, FRAME));

const DATES = [
  { id: 'roof', name: 'The roof of Dormitory B', price: 0, taste: { luft: 'love', zange: 'like' }, when: all(UPRIGHT, any({ phase: 'program' }, { flag: 'kHome', eq: 'follow' })), desc: 'A blanket and some mandarins.', line: 'You lie on the roof until your backs are cold, and you name all of the stars after people you know.' },
  { id: 'riverbank', name: 'The Tama riverbank', price: 0, taste: { luft: 'love', zange: 'love' }, when: all(UPRIGHT, JAPAN), desc: 'The river, at night.', line: 'You walk along the river, and you hold her hand the entire way, and you get mud up to the knees.' },
  { id: 'pool', name: 'The training pool, after hours', price: 0, taste: { luft: 'love', zange: 'neutral' }, when: all(UPRIGHT, { phase: 'program' }, { notFlag: 'expelled' }), desc: 'The lights are off.', line: 'You float on your backs in the dark. It’s very cold, and you’re both far too proud to say so.' },
  { id: 'bakery', name: 'The bakery in Kunitachi', price: 1200, taste: { luft: 'love', zange: 'love' }, when: JAPAN, desc: 'German rye, and melon bread.', line: 'You buy one of everything, and you eat it on the bench outside until neither of you can stand up.' },
  { id: 'planetarium', name: 'The planetarium in Ikebukuro', price: 3000, taste: { luft: 'love', zange: 'like' }, when: JAPAN, desc: 'An hour in the dark.', line: 'An hour of stars on a ceiling. You correct the narrator twice, and an usher comes.' },
  { id: 'aquarium', name: 'The aquarium in Shinagawa', price: 2500, taste: { luft: 'like', zange: 'love' }, when: JAPAN, desc: 'Lots of fish.', line: 'You press your faces to the glass. A ray goes over with its mouth open, and you both do the face back.' },
  { id: 'okubo', name: 'The Mongolian place in Shin-Ōkubo', price: 7000, taste: { luft: 'like', zange: 'love' }, when: JAPAN, desc: 'You’ll eat like pigs.', line: 'You eat like fat pigs. The cook comes out to look at her, and tells you in Mongolian that she’s too thin.' },
  { id: 'wrestling', name: 'The wrestling at Kōrakuen Hall', price: 5000, loud: true, taste: { luft: 'like', zange: 'dislike' }, when: all(UPRIGHT, JAPAN), desc: 'Loud. Sweaty. Somebody will bleed.', line: 'You scream until you’ve lost your voice. A man gets thrown into the second row, and you help to throw him back.' },
  { id: 'onsen', name: 'A hot spring inn in Hakone', price: 38000, taste: { luft: 'love', zange: 'love' }, when: all(UPRIGHT, POST, JAPAN), desc: 'Wow. So posh.', line: 'You sit in the hot water with a towel on your head and your knees touching, and you don’t want to be anywhere else.' },
  { id: 'hill', name: 'The hill above the ger', price: 0, taste: { luft: 'love', zange: 'love' }, when: STEPPE, desc: 'You can see the whole sky from it.', line: 'You sit on the hill with a sheepskin around the two of you, and you can’t see one light that isn’t yours.' },
  { id: 'lake', name: 'Lake Khövsgöl', price: 6000, taste: { luft: 'love', zange: 'love' }, when: all(UPRIGHT, STEPPE), desc: 'Half a day on the bus. Very cold.', line: 'The water’s so clear that you can see the stones forty feet down. You both get in, and you both get out again.' },
];

const date = (id, title, versions, extra = {}) => ({ id: `khan.luft.date.${id}`, pool: `date:${id}`, once: false, title, sub: '{date}', when: { target: 'luft' }, card: false, beats: [{ random: versions }], ...extra });

const DATE_SCENES = [
  date('roof', 'THE ROOF', [
    [
      'You’ve carried up a blanket and a net of mandarins. Lüft’s carried up the chessboard, because she has no idea what a date is.',
      'player: Put that away! I’m trying to woo you!',
      'luft: You can do both.',
      'You lose in eleven moves, and you woo her in between them. She has to take the last one back, because she’s kissed you, and she’s knocked her own king over.',
    ],
    [
      'It’s so cold tonight that the mandarins have frozen. You’re both inside of your coat, with one arm each.',
      'luft: We look like a two-headed cow.',
      'player: A beautiful one!',
      'She tells you that you can see seven of the Pleiades, if you have good eyes. You can see nine. She makes you point at them, one after the other, and she gets so annoyed that she forgets to be cold.',
    ],
    [
      'Lüft’s fallen asleep on the blanket. She hasn’t got her plugs in. She’s only got you, and the wind.',
      'A truck backfires on the main road, and she doesn’t wake up. She just grabs hold of your sleeve.',
      'You sit there until two with your legs gone numb, and you tell all three of them about her. They’ve heard most of it already.',
    ],
  ]),
  date('riverbank', 'THE TAMA', [
    [
      { if: BOTH, then: [
        'Lüft’s been watching you ever since you left the gate. She’s walking a bit to one side of you, with a gap in between.',
        'luft: Is this a real one?',
        'player: A real what?',
        'luft: A date. Or are you going to do something?',
        'player: It’s a date.',
        'She walks the whole first kilometer without saying a word. Then the gap closes up, and she puts her hand in your pocket, on top of yours. It’s soaking wet.',
      ], else: [
        'The river smells like mud and cut grass. Lüft’s showing you how to skip a stone.',
        'luft: You’ve got to hold it flat.',
        'You hold it flat, and you throw it as hard as you can. It goes straight through the surface like a cannonball.',
        'luft: Wow.',
        'player: I’ve killed a fish!',
        'She stands behind you and holds your wrist. You have it by the second try. You do nine more wrong, so that she won’t stop.',
      ] },
    ],
    [
      'There’s a man on the other bank practicing the trumpet, and he’s horrible at it. Lüft has her shoulders up already.',
      'player: Shall I swim across and end him?',
      'luft: You can’t swim that far.',
      'player: I’d drown trying!',
      'She laughs, and she takes one plug out of her pocket, and she gives you the other one. You sit there, half deaf, the two of you, and you watch his cheeks going in and out.',
    ],
    [
      'You’ve run all the way out to the weir, because Lüft said that you couldn’t. Now you have to get home.',
      'luft: Get on.',
      'player: I’m not a child!',
      'luft: Your knee’s the size of a melon. Get on.',
      'She carries you on her back for four kilometers. You tell her where all of the puddles are, and you’re wrong about some of them on purpose.',
    ],
  ]),
  date('pool', 'AFTER HOURS', [
    [
      'The water’s black, and the exit sign’s green, and Lüft’s hair looks like weeds.',
      { if: { flag: 'lu_swim', gte: 3 }, then: ['You race her to the deep end. She gives you half a length’s start, and she still gets there before you, and she’s waiting with her chin on the side.', 'luft: You’re getting fast.', 'player: I’m being chased!'], else: ['She tows you up and down on your back by the armpits. You feel like a barge.', 'player: Faster!', 'luft: You’re so heavy. What did you eat?', 'player: Everything!'] },
      'You hang on to the edge, side by side, with only your heads out. She has water on her eyelashes. She kisses you, and she forgets to hold on, and you both go under.',
    ],
    [
      'Lüft wants to show you what it’s like at the bottom. She counts to three on her fingers, and you go down together, holding hands.',
      'It’s so odd. There’s nothing. You can’t hear the pump, or yourself. You can only hear your own heart, and it sounds like the drum.',
      'You look at her, and she’s looking at you, and she has both of her ears up.',
      'You come up because you have to breathe. She’s still smiling when she comes up after you.',
      'luft: See?',
    ],
  ]),
  date('bakery', 'KUNITACHI', [
    [
      'The old man who owns it did his training in Hamburg, thirty years ago. He speaks German to Lüft, very badly, and she’s so polite to him.',
      'player: What did he say?!',
      'luft: He asked if you’re my sister.',
      'player: Tell him the truth!',
      'She tells him. She goes pink. The old man looks at you, and then he goes into the back, and he comes out with a cake that he hasn’t put out yet.',
      'luft: He says congratulations.',
    ],
    [
      'Lüft’s let you choose. You’ve chosen a pretzel as big as your head, and you’re wearing it.',
      'luft: Take that off. You’re going to get salt in your hair.',
      'player: It’s a holy wreath!',
      'She leans over the table and takes a bite out of the side of it, right next to your ear, and she carries on reading her newspaper.',
      'You’ve never been so happy. You don’t say so, in case somebody up there’s listening and wants it back.',
    ],
  ]),
  date('planetarium', 'STARS, INDOORS', [
    [
      'The lights go down, and a man with a very soft voice tells you about Orion. Lüft’s lying back in her seat with her mouth open.',
      'player: (whispering) He’s got the wrong name for that one!',
      'luft: (whispering) It’s a recording, dude.',
      'player: (whispering) Then I’ll write to it!',
      'She reaches over in the dark to put her hand over your mouth. She leaves it there. It smells of boot polish, and you can feel her pulse in it.',
    ],
    [
      'They’re doing the southern sky today. Lüft doesn’t know any of it, and it’s making her restless.',
      'luft: (whispering) What’s that one?',
      'You haven’t got any idea, either. You tell her that it’s the Three Sisters’ Laundry.',
      'luft: (whispering) And that?',
      'player: (whispering) The Fat Bishop!',
      'She laughs so hard that she has to bend over. The lights come up, and she has tears on her cheeks, and she makes you tell her what the Fat Bishop did.',
    ],
  ]),
  date('aquarium', 'SHINAGAWA', [
    [
      'It’s all blue in here, and there’s a carpet, so you can’t even hear people’s feet. Lüft’s been in front of the jellyfish for twenty minutes.',
      'player: They’ve got no brains!',
      'luft: Yeah. Lucky.',
      'player: They’ve got no bones! No ears!',
      'luft: Stop. You’re making me jealous.',
      'You buy her one in the shop. It’s plush, and it has a face, and she says that it’s stupid. It’s on her pillow by the evening.',
    ],
    [
      'There’s a seal here that’s very fat, and it hates everyone. It’s lying with its face to the wall.',
      'luft: That’s me.',
      'player: No! You’re much thinner than that!',
      'luft: I meant how it’s lying.',
      'You sing to it, softly. It turns over, and it looks at you for quite some time, and it honks.',
      'Lüft’s hands fly up to her ears. She’s laughing. She does the honk back.',
    ],
  ]),
  date('okubo', 'SIX TABLES AND A RUG', [
    [
      'The cook’s from Ulaanbaatar, and he’s known you since you were fourteen. He looks Lüft up and down, and he asks you in Mongolian if she can work.',
      'luft: What’s he saying?',
      'player: He says that you’re radiant!',
      'She thanks him. He puts a sheep’s rib in front of her that’s as long as her arm.',
      'You show her how to do it, with a knife, cutting toward your own face. She does it wrong, and there’s fat all down her chin, and the cook tells you that he’s changed his mind.',
    ],
    [
      'Lüft burned her mouth on the buuz last time, so she’s being careful. She bites a tiny hole in the side, and she drinks out the soup, and she looks up at you with her eyes wide.',
      'luft: I did it.',
      'player: You did it! You’re a Mongol!',
      'You make the cook come out and watch her do it again. By the end of the night, all six tables have watched her do it, and she’s had fourteen.',
      'You have to go home very slowly.',
    ],
  ]),
  date('wrestling', 'KŌRAKUEN HALL', [
    [
      'Lüft has her plugs in, and earmuffs over the plugs, and her hood up over the earmuffs. She’s been white since the station.',
      'player: We can go home!',
      'luft: What?!',
      'player: WE CAN GO HOME!',
      'luft: NO! That’s Kobashi!',
      'He throws a man off the top rope, and the building shakes. Lüft’s on her feet. She has tears running down her face from the noise, and she’s screaming louder than you are.',
      'She’s deaf for two days. She says that it’s the best date she’s ever been on.',
    ],
    [
      'A man in green trunks gets his forehead opened on the ring post, and it goes on the people in the front row. You’re in the front row.',
      'player: I’ve been blessed!',
      'luft: Khan, that’s so gross. It’s in your hair.',
      'She wipes it off with her sleeve. She’s grinning. She’s forgotten that she has her hand on the back of your neck, and she has it there until the main event.',
    ],
  ]),
  date('hill', 'THE HILL', [
    [
      { if: FRAME, then: ['The neighbor’s truck gets you most of the way up, and you carry her for the rest of it, with her leg sticking out in front. There isn’t anything at the top. Lüft looks all the way around.'], else: ['It takes an hour to walk up there, and there isn’t anything at the top. Lüft turns all the way around.'] },
      'luft: Where’s the.. thing? What are we looking at?',
      'player: This!',
      'She looks around again. She has the wind in her face. There’s the river, and there are the sheep, and there’s your grandmother’s smoke, and it’s the size of your thumbnail.',
      'luft: You grew up with this, and you moved to Tokyo?',
      'player: You weren’t here!',
      'She hits you in the arm. Then she holds on to it.',
    ],
  ]),
  date('lake', 'KHÖVSGÖL', [
    [
      'You dared her. She’s from Bavaria, and she says that she’s swum in colder. She’s in up to the neck before she finds out that she hasn’t.',
      'luft: Fuck! Fuck! Oh, fuck!',
      'player: Is it refreshing?!',
      'luft: Get in here!',
      { if: { flag: 'lu_swim', gte: 3 }, then: ['You take your coat off, and you run in screaming. You learned to swim for this girl, and you have four hundred feet of water under you, and all three of the goddesses watching.'], else: ['You take your coat off, and you run in screaming. You can’t really swim. You hang on to her neck, with four hundred feet of water under you, and all three of the goddesses watching.'] },
      'You last for about a minute. You spend the afternoon in front of somebody’s stove, in one blanket, with your teeth knocking together.',
    ],
  ]),
];

// ═════════════════════════ HER LIFE ═════════════════════════

const CAST_LIFE = {
  luft: {
    goals: [
      { text: 'Win a race.', when: { calYear: 2002 } },
      { text: 'Win a graded race.', when: { calYear: 2003 } },
      { text: 'Win a G1.', when: all({ calYear: 2004 }, not(all(SWORN, { flag: 'oathLost' }))) },
      { text: 'Beat König at chess.' },
      { text: 'Sleep past five.' },
      { text: 'Find better bread.' },
      { text: 'Finish her history homework.', when: { phase: 'program' } },
      { text: 'Get away from you.', when: all(HURTING, { rivalry: 'luft', gte: 40 }) },
      { text: 'Be number one, so that it stops.', when: all(OATH, { flag: 'oathBest', lte: 25 }) },
      { text: 'Teach you to swim.', when: all(WARM, FIT, { flag: 'lu_swim', in: [1, 2] }) },
      { text: 'Learn to braid.', when: LOVER },
    ],
    invites: [
      { kind: 'konbini', text: 'Lüft’s sitting up in the dark. She wants an egg sandwich.', when: all(HOME, WARM) },
      { kind: 'konbini', text: 'Your keitai buzzes. It’s Lüft. “You up? Konbini”', when: all(JAPAN, WARM, FIT) },
      { kind: 'walk', text: 'Lüft has her boots on. She wants to go for a walk, and she wants you to come.', when: all(JAPAN, WARM, FIT) },
      { kind: 'chess', text: 'Lüft’s set the board up on your bed. She wants one game.', when: all(WARM, any(SHARE, WITH)) },
      { kind: 'track', text: 'Lüft wants to train tonight, once the track’s empty.', when: all(JAPAN, WARM, RACING, { notFlag: 'expelled' }) },
      { kind: 'swim', text: 'Lüft has the key to the pool. “Khan. Bring a towel.”', when: all(FRIEND, { flag: 'lu_swim' }) },
      { kind: 'chess', text: 'Lüft wants a game. She’s the one who’s asking, and she won’t look at you.', when: all(HURTING, HOME), weight: 4 },
    ],
    mail: [
      { id: 'kl_eat', text: 'Did you eat', when: all(WARM, JAPAN), cooldown: 16 },
      { id: 'kl_drum', text: ['It’s 4:58', 'Two fingers', 'Please'], when: all(ROOM, PAL), cooldown: 24 },
      { id: 'kl_sock', text: 'Is this your sock. Why is it wet', when: all(ROOM, PAL), once: true },
      { id: 'kl_bread', text: 'They have the seed one today. Come to Kunitachi', when: all({ seen: 'khan.luft.s.bread' }, WARM, FIT, JAPAN), cooldown: 24 },
      { id: 'kl_won', text: ['I won', 'Did you see it'], when: all({ castRace: { id: 'luft', won: true } }, WARM, JAPAN), weight: 30, cooldown: 8 },
      { id: 'kl_youwon', text: 'You won?? You were last. How do you do that', when: all({ lastRace: { won: true, recent: 2 } }, WARM, JAPAN), weight: 25, cooldown: 10 },
      { id: 'kl_youlost', text: 'That sucked. You okay', when: all({ lastRace: { placeGte: 5, recent: 2 } }, WARM, JAPAN), weight: 25, cooldown: 8 },
      { id: 'kl_hisame', text: 'Hisame wants to know why there’s a candle in the locker room', when: all(PROGRAM, WARM, FIT), once: true },
      { id: 'kl_konig', text: ['Did you call my sister a squirrel', 'She asked me what it means'], when: all({ seen: 'khan.luft.s.squirrel' }, PROGRAM, WARM), once: true, weight: 40 },
      { id: 'kl_kanji', text: 'What’s the kanji with the roof and the pig', when: all({ seen: 'khan.luft.s.homework' }, PROGRAM, WARM), once: true },
      { id: 'kl_kanji2', text: 'It’s house. Why is it a pig', when: all({ seen: 'khan.luft.s.homework' }, PROGRAM, WARM), once: true },
      { id: 'kl_cafe', text: 'Flora says you didn’t come to dinner again. Go to dinner', when: all(PROGRAM, WARM, { here: 'flora' }), cooldown: 30 },
      { id: 'kl_snow', text: 'It’s snowing. It’s so quiet out here. Come outside', when: all({ month: [1, 2, 12] }, WARM, FIT, JAPAN), cooldown: 24 },
      { id: 'kl_dorm', text: 'You left a mandarin behind the radiator. I found it', when: all(PAL, { flag: 'dormD' }), once: true, weight: 40 },
      { id: 'kl_dorm2', text: 'I woke up at 5. Again. This is your fault', when: all(PAL, { flag: 'dormD' }), cooldown: 14 },
      { id: 'kl_love', text: 'You looked good today', when: all(LOVER, JAPAN), cooldown: 14 },
      { id: 'kl_love2', text: ['Where are you', 'I got you the fried chicken', 'I’m going to eat it'], when: all(LOVER, JAPAN, FIT), cooldown: 18 },
      { id: 'kl_love3', text: 'I rang Flora and told her about us. She cried. Is that good', when: all(LOVER, PROGRAM), once: true },
      { id: 'kl_love4', text: 'Khan', when: all(LOVER, JAPAN), cooldown: 20 },
      { id: 'kl_church', text: 'One of your old ladies gave me a cabbage. What do I do with it', when: all(POST, CHURCH, WARM), once: true },
      { id: 'kl_o1', text: 'Leave my boots alone', when: all(HURTING, FIT, { flag: 'pushes', gte: 2 }), cooldown: 16 },
      { id: 'kl_o2', text: 'What do you want from me', when: all(HURTING, { rivalry: 'luft', gte: 45 }), cooldown: 24 },
      { id: 'kl_o3', text: ['I won', 'Are you happy now'], when: all(HURTING, { castRace: { id: 'luft', won: true } }), weight: 35, cooldown: 8 },
      { id: 'kl_o4', text: 'I ran 32 today. Say something', when: all(BOTH, FIT, JAPAN, { rivalry: 'luft', gte: 50 }), cooldown: 14 },
      { id: 'kl_steppe', far: true, text: 'It’s so quiet in here since you left. I hate that I miss it', when: all(PAL, STEPPE, SINGLE), once: true, weight: 40 },
      { id: 'kl_steppe2', far: true, text: 'How cold is it there. Are you wearing a hat', when: all(PAL, STEPPE, SINGLE), cooldown: 12 },
    ],
    lines: {
      see: {
        konig: [
          { when: ROOM, text: 'Lüft and König played chess until one, and you didn’t hear a single word through the wall. That’s how they say that they like each other.' },
          { when: ROOM, text: 'Lüft came back from next door looking pleased. She’d taken König’s queen, and then she’d lost.' },
        ],
        flora: ['Lüft’s been in the greenhouse all day. She smells of tomatoes, and she has dirt on her nose.', 'Flora has Lüft carrying bags of soil. She’s told her that it’s training.'],
        flight: ['Lüft’s been holding a wing up for Flight since lunch. Her arms are shaking, and she says that it was interesting.'],
        caviar: ['Lüft and Caviar went for ice cream. Caviar’s told her all about somebody’s chicken.'],
        manowar: ['Man O’ War took Lüft to get her nails done. She’s come back with nine of them pink. She’d had enough by the last one.'],
        trainer: ['Lüft’s been in Hisame-sama’s office, watching her own tapes. She walks around the room afterward with her left hand held out.'],
        zange: ['Lüft and Zange sat on a wall and shared a melon bread. Neither of them said anything. They both looked happy.'],
        _: ['Lüft went out with {b}. She came back without her plugs in, so it can’t have been too bad.'],
      },
      // Some of these you'd only see if you lived with her, and none of them happen while she's laid up.
      train: [
        { when: all(RACING, WITH), text: 'Lüft did hills all day. She’s come home with grass in her teeth.' },
        { when: all(RACING, JAPAN, { notFlag: 'expelled' }), text: 'Lüft’s been practicing the left-hand turn. She did it again in the hallway, in her socks, and she took out a fire extinguisher.' },
        { when: all(OATH, FIT, WITH), text: 'Lüft trained until they turned the lights off. Then you could hear her out there in the dark.' },
        { when: all(OATH, FIT, JAPAN, { notFlag: 'expelled' }), text: 'Lüft’s been doing extra laps. She’s put your name on the lap sheet, at the top, and crossed it out.' },
        { when: all(LOVER, RACING, WITH), text: 'Lüft trained all day. She came home and lay down on top of you, and she won’t move.' },
      ],
      rest: [
        { when: HOME, text: 'Lüft slept until noon with a pillow over her head. You told everyone in the hall to shut up, at the top of your voice.' },
        { when: all(HOME, WARM), text: 'Lüft’s been reading her endgame book in the bath. The water’s been cold since three.' },
        { when: any(SHARE, WITH), text: 'Lüft stayed in and wrote. She’s gone through two pencils.' },
        { when: all(OATH, any(SHARE, WITH)), text: 'Lüft didn’t get up today. She’s lying with her face to the wall, and her eyes are open.' },
      ],
      out: [
        { when: all(JAPAN, FIT), text: 'Lüft walked to Kunitachi and back for a loaf of bread.' },
        { when: all(HOME, WARM), text: 'Lüft went to the river by herself. There’s mud on her boots, and she’s in a good mood.' },
        { when: all(JAPAN, WARM, FIT), text: 'Lüft took a train to the sea, looked at it, and took a train home. She says that it was great.' },
        { when: all(HURTING, HOME), text: 'Lüft went out before breakfast, and she stayed out until they locked the doors. She didn’t say where.' },
      ],
    },
  },
};

const GIFT_LINES = {
  luft: {
    love: ['Lüft turns it over and over in her hands. “Dude. Seriously? Thank you.”'],
    like: ['Lüft says thanks, and she goes a bit pink about it.'],
    neutral: [
      'Lüft takes it. “Thanks, dude.” It goes on her shelf, next to the chess book.',
      'Lüft looks at it, and then at you. “What’s the occasion?” You tell her that it’s Tuesday.',
    ],
    dislike: ['Lüft holds it as far away from herself as she can. “Okay. Wow. Thanks.”'],
    repeat: ['“You already gave me one of these, Khan.” She keeps it anyway.'],
  },
};

const CHATTER = {
  luft: [
    { when: FRIEND, text: 'You and Lüft lie on your beds and throw a mandarin back and forth across the room for an hour. She drops it once, and you’ve never let her forget it.' },
    { when: FRIEND, text: 'Lüft’s trying to teach you to whistle. You sound like a kettle, and she has to put her plugs in. “It’s good, though,” she says. “You’re really trying.”' },
    { when: FRIEND, text: 'You walk the outer track with Lüft and tell her what happens to heathens after they die. “All of them?” she says. “Even the nice ones?” You tell her that you’ll put in a word.' },
    { when: FRIEND, text: 'Lüft has a new pair of bootlaces. They’re red. She’s been walking around all afternoon waiting for you to say something, and you can’t work out what.' },
    { when: FRIEND, text: 'It’s curry day. Lüft has three plates of it, and you have four, and you both lie on the grass behind the canteen and groan.' },
    { when: FRIEND, text: 'Lüft’s asked you to test her on her German poems. You can’t tell if she’s right or not, so you just clap when she stops.' },
    { when: all(FRIEND, LOUD), text: 'Lüft’s bought new earplugs. She shows them to you, and she puts them in while you’re talking.' },
    { when: all(FRIEND, { rivalry: 'luft', gte: 30 }), text: 'You race Lüft to the canteen, and to the bath, and up the stairs. She wins all three, and you tell her that the goddesses don’t count stairs.' },
    { when: all(FRIEND, { bond: 'luft', gte: 50 }), text: 'Lüft’s saved you a seat. She’s put her bag on it, and she’s glaring at anyone who looks at it.' },
    { when: all(FRIEND, { bond: 'luft', gte: 50 }), text: 'Lüft does your left sock up for you, because you have your arms full of incense. “You’re like a toddler,” she says. She ties the other one, too.' },
    { when: all(FRIEND, { rstage: 'luft', gte: 2, lte: 2 }), text: 'Lüft’s telling you about lap times. She has a crumb on her lip. You hear about one word in five.' },
    { when: all(PAL, KNOWS_DRINK, ROOM), text: 'Lüft’s breath smells of toothpaste, and nothing else. You’ve checked. She’s seen you check, and she breathes on you again, right up your nose.' },
    { when: all(HURTING, SHARE), text: 'You spend the afternoon in the same room as Lüft. She does her homework, and you do yours. She hasn’t turned a page in an hour.' },
    { when: all(HURTING, SHARE), text: 'You ask Lüft how her day was. “Fine,” she says. You ask her what she had for lunch. “Why?” she says.' },
    { when: all(HURTING, { rivalry: 'luft', gte: 50 }), text: 'Lüft doesn’t say anything to you all afternoon. She has a way of looking at your throat.' },
    { when: all(HURTING, JAPAN, FIT, { notFlag: 'expelled' }), text: 'You sit on the grass and watch Lüft run. She knows you’re there. She’s two seconds faster when she knows that you’re there.' },
    { when: all(LOVER, JAPAN, FIT), text: 'You and Lüft go to buy a lamp. You come back with a fish, a hat, and no lamp, and you’ve kissed her in three separate shops.' },
    { when: all(LOVER, JAPAN), text: 'Lüft wants to have one afternoon with no goddesses in it. You last until ten past two. “New record,” she says.' },
    { when: all(LOVER, HOME), text: 'Lüft’s wearing your del. It comes down to her knees, and she says that it’s the ugliest thing she’s ever put on, and she won’t give it back.' },
    { when: all(BOTH, FIT), text: 'You hold Lüft’s feet in your lap and rub them. They’re all blister. “You did that,” she says, and she wiggles them, so that you’ll keep going.' },
    { when: all(PAL, POST, JAPAN), text: 'Lüft has a new coat. She’s bought it with her own prize money, and she keeps putting her hands in and out of the pockets.' },
    { when: all(PAL, JAPAN, { flag: 'dormD' }, { notFlag: 'expelled' }), text: 'You meet Lüft at the pond. She feeds the carp, and you tell them about hell.' },
    { when: all(POST, STEPPE, LOVER, FIT), text: 'Lüft’s helping your grandmother with the fence. She has a mouthful of nails, and neither of them can understand a word that the other one’s saying, and they’ve been at it for hours.' },
    { when: all(PAL, JAPAN, FIT), text: 'You and Lüft split a net of mandarins on a wall. She builds a small tower out of the peel, and she won’t let you touch it.' },
    { when: FRIEND, text: 'Lüft tells you that you have something on your face. She won’t say what. She waits for an hour, and it’s a sticker, and it says LOUD.' },
    // Her collarbone, autumn 2003.
    { when: all(PAL, HURT), text: 'Lüft has her arm strapped to her chest, so she’s eating with the wrong hand, and most of it goes down her front. “Don’t help,” she says. You help.' },
    { when: all(PAL, HURT), text: 'Lüft isn’t allowed to laugh, because of her ribs. You didn’t know that, and you’ve told her a filthy joke about a priestess. “Stop,” she says. “Ow. Fuck. Stop.” You tell her that you’re sorry, and you tell her how it ends.' },
    { when: all(PAL, HURT), text: 'You do Lüft’s laces up for her, because she can’t bend down. She asks you if you’ve heard anything about who it was. “No,” you say. You do the other one.' },
    { when: all(HURTING, HURT), text: 'Lüft can’t do up her own buttons with her arm like that. You put your hand out, and she turns away from you, and she goes to look for Caviar.' },
    // Her leg, after you broke it, and she’s still yours.
    { when: all(LOVER, FRAME), text: 'You wash Lüft’s hair in a bowl, with her head hanging off the end of the bed. She keeps her eyes shut. “You’re being really nice,” she says. “I don’t know what to do with it.”' },
    { when: all(LOVER, FRAME, any(SHARE, { flag: 'kHome', eq: 'follow' })), text: 'Lüft wants to know who’s out on the track. You go to the window and tell her that you can’t see it from there. You can see all of it.' },
    // You don’t live with her, and she hates you.
    { when: all(HURTING, CHURCH), text: 'You wait for Lüft outside of the gates. She comes out with two other girls, and when she sees you, she gets in between them.' },
    // You let her go.
    { when: all(LET_GO, JAPAN), text: 'You sit on one end of the bench, and Lüft sits on the other. She asks you if you’re cold, and you say no. That’s all of it. You’re still thinking about it when you go to bed.' },
    { when: all(LET_GO, JAPAN), text: 'Lüft says hello to you first. You didn’t have anything ready. You say it back so loudly that she winces.' },
  ],
};

export default {
  events: [...STORY, ...TOGETHER, ...BOTHWAYS, ...YEAR4, ...DAYS, ...EVENINGS, ...INVITES, ...GIFTS, ...DATE_SCENES],
  dates: DATES,
  castLife: CAST_LIFE,
  giftLines: GIFT_LINES,
  chatter: CHATTER,
};
