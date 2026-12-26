// Agnes Khan's first year (docs/khan/BRIEF.md §6 A): the arrival, the Program, Hisame-sama's training, her own
// first race, and the two girls of 2002 who come before the oath, Rosebud and Praetor. (Praetor used to have another
// name, and her id's still `sunrise`, because it's in people's saves.)
//
//   khan.y1.arrival     Early January 2002   goes on from the last line of the prologue
//   khan.y1.director    Early January 2002   the rules, and Flora's lunchbox
//   khan.y1.ceremony    Late January 2002    the great hall: König, Caviar
//   khan.y1.meet        Late January 2002    Rosebud
//   khan.y1.rose.*      group 'rosebud'      it works · the phone (sore_rosebud) · what it costs · the night before
//   khan.y1.sun.*       group 'sunrise'      the same for Praetor, from Late June 2002
//   khan.break.*        called by mech.js when strain fills
//   khan.y1.debut / .firstwin                her own first race, and the first one she wins
//   khan.y1.open2003 / .open2004             the Program's second and third years
//
// Flags set here: sore_rosebud, sore_sunrise · y1_ear (you know which of Lüft's ears is worse)
//   y1_konig 'told' | 'refused' | 'prayed'   what König got when she asked about her sister
//   y1_flora 'friend' | 'time' | 'ate'       what you said when Flora told you to just be her friend
//   y1_rose_stop 'yes' | 'no' | 'asked'      the night before the Yasuda Kinen
//   y1_sun_said 'no' | 'yes' | 'love'        the night before the autumn Tennō Shō
import { after, before, between, strainOf, addStrain } from './mech.js';

const all = (...x) => ({ all: x });
const not = (x) => ({ not: x });
const PROG = { phase: 'program' };
// One version of a push that needs something to be true (rites.js prefers these when they fit).
const V = (when, ...beats) => ({ when, if: when, then: beats });
// Race-day lines and first lines of more than one beat.
const T = (...text) => ({ text });
const TW = (when, ...text) => ({ when, text });

const hate = (id, gte) => ({ rivalry: id, gte });
const R_ON = all(PROG, { met: 'rosebud' }, { notFlag: 'rosebudEnd' }, between([2002, 2], [2002, 10]));
const S_ON = all(PROG, { met: 'sunrise' }, { notFlag: 'sunriseEnd' }, between([2002, 11], [2002, 20]));
const roseTired = strainOf('rosebud');
const sunTired = strainOf('sunrise');
const ROSE_END = (how) => ({ flag: 'rosebudEnd', eq: how });
const SUN_END = (how) => ({ flag: 'sunriseEnd', eq: how });

// ═════════════════════════ PUSHING ROSEBUD ═════════════════════════
const PUSH_ROSEBUD = {
  open: [
    'Rosebud’s on the inner track at seven, on her own, warming up with her headphones on.',
    'Rosebud’s in the canteen, at the end of the table by the window. She’s cutting up an omelet, and she isn’t eating it.',
    'Rosebud’s tying her shoes on the bench, the red ribbon and then the white one. She sees your felt boots first, and she goes on tying.',
    'Rosebud’s stretching at the rail. She’s picked the lane furthest from the gate, so you walk all the way across.',
    'You find Rosebud in the laundry room, sitting on top of a dryer with a magazine.',
    'It’s raining, and Rosebud’s the only one out on the grass.',
    'Rosebud’s coming out of class with two of her friends. They see you, and they each take one of her arms.',
    'Rosebud’s in the film room with the lights off. She’s watching the Oaks again, and she’s got it stopped on the last stride.',
    TW(hate('rosebud', 25), 'Rosebud hears you on the stairs and goes out by the fire door. You go around the building, and you’re there when it opens.'),
    TW(hate('rosebud', 32), 'Rosebud’s waiting for you. She’s already put her bag down, so that she’ll have both hands free.'),
    TW(roseTired({ gte: 45 }), 'Rosebud’s asleep in the changing room, sitting up on the bench with one shoe on.'),
    TW(roseTired({ gte: 70 }), 'You find Rosebud in the shower block with the water running. She’s got all her clothes on.'),
  ],
  methods: [
    { id: 'second', label: 'Talk to her about second place', level: 'mild', beats: [
      [
        'You run next to her, and when she slows down to a walk, you walk.',
        'player: Do you know what they give you for second? A smaller cup!',
        'rosebud: I know what they give you.',
        'player: Of course you do! You’ve got three!',
        'She goes faster, so you go faster, too.',
      ],
      [
        'player: Who won the Oaks in 1997?',
        'rosebud: Mejiro Dober.',
        'player: And who was second?',
        'She opens her mouth, and she can’t think of it.',
        'player: That’s you! In five years, that’s you!',
        'She doesn’t say anything for the rest of the lap, and it’s a very quick lap.',
      ],
      [
        'player: I asked my class who you were! One girl said you’re the nice one!',
        'rosebud: That’s… thank you?',
        'player: They don’t put up statues for nice, Rosebud!',
        'Her ears go back. She puts her headphones on, and you can see that she hasn’t pressed play.',
      ],
      V(hate('rosebud', 25),
        'player: Good morning, Second!',
        'rosebud: My name’s Rosebud.',
        'player: That isn’t what it says on the scoreboard!',
        'rosebud: Fuck off, Khan!',
        'She looks around straight away to see if a teacher heard her. Then she looks like she feels much better.'),
    ] },
    { id: 'watch', label: 'Stand on the finish line', level: 'mild', beats: [
      [
        'You stand on the finish line with your arms folded, and you don’t say anything.',
        'On the first lap she smiles at you. On the second lap she doesn’t.',
        'By the sixth she’s coming straight at you, flat out, and she doesn’t ease up at the line.',
        'player: There! Did you feel that?',
        'rosebud: Get off the track!',
      ],
      [
        'You’ve brought a stool and a flask of milk tea, and you sit down right on the line.',
        'player: One! Two! One! Two! One! Two!',
        'rosebud: Stop it!',
        'player: I’m only counting!',
        'rosebud: Then count to three!',
      ],
      [
        'You lie down across the line with your hands folded on your chest.',
        'player: Lady Pastel ran me over right here!',
        'She didn’t, but it’s a good lie. Rosebud jumps over you. She lands hard and keeps going, and it’s the best split she’s run all week.',
      ],
      V(roseTired({ gte: 45 }),
        'You stand on the line, and she comes around the turn with her head down.',
        'She doesn’t see you until she’s run into you. You both go over. She’s so light now that it doesn’t hurt.',
        'rosebud: Sorry. Sorry, I…',
        'player: Again! With your eyes open!'),
    ] },
    { id: 'praise', label: 'Congratulate her', level: 'mild', beats: [
      [
        'You clap for her when she’s finished, and you go on clapping.',
        'player: Well done! What a lovely, lovely try!',
        'rosebud: I was only warming up.',
        'player: And it showed!',
        'Two girls at the rail start laughing, and Rosebud thinks it’s at her.',
      ],
      [
        'You’ve bought her a ribbon. It’s the kind they sell for school sports days, and it’s got a 2 on it.',
        'player: For you! I chose it specially!',
        'She takes it, because she’s polite. Then she doesn’t know where to put it, and she’s still holding it when she goes in to lunch.',
      ],
      [
        'player: You should be so proud of the Oaks! You beat sixteen girls in one afternoon!',
        'rosebud: There were seventeen of them.',
        'player: I know!',
        'She’d been getting on with her stretches, and now she’s stopped.',
      ],
    ] },
    { id: 'marker', label: 'Write SECOND on her things', level: 'hard', beats: [
      [
        'You do it while she’s in the shower. You use a marker and your best capitals, and you do her bottle, her towel and both of her shoes.',
        'She comes out with wet hair, and she finds the bottle first. By the time she reads the towel, she’s already got it wrapped around her.',
        'rosebud: Why would you do this?',
        'player: So that you don’t lose them!',
      ],
      [
        'There’s a photograph of last year’s Oaks in the main corridor, behind glass. You write her name on it with an arrow, and the word, in case somebody misses it.',
        'By lunchtime there’s a crowd. She has to go past it to get to class, and they all make room for her.',
        'rosebud: Please take it down.',
        'player: It’s only your name!',
        'rosebud: Please.',
        'You tell her that she can take it down herself, when it isn’t true.',
      ],
      [
        'You write it on the bottoms of her shoes, so that she’ll leave it behind her in the dirt.',
        'It takes her two laps to notice. She stops on the back straight and looks at the ground, and at how far it goes.',
        'Then she takes her shoes off, and she runs the last lap in her socks.',
      ],
      V({ flag: 'life_labels' },
        'You print them at home, because the label maker’s loud, and you bring them in along your sleeve. There are fifteen strips of blue tape, and they all say SECOND.',
        'She pulls one off her locker and two off her bag. She gets as far as the gym before her friend peels another one off her back.',
        'Rosebud thanks her friend. Then she goes into the toilets, and she’s in there for twenty minutes.',
        'You stand outside and pray for her.'),
    ] },
    { id: 'ease', label: 'Race her, and let her win', level: 'hard', beats: [
      [
        'player: Race me! To the post!',
        'She shouldn’t say yes, but she does. You come from behind her, and you get your head in front with ten meters left.',
        'Then you ease up. You do it the way she does it, with the half step, and you let her have it.',
        'rosebud: You let me win.',
        'player: That’s what it looks like from behind!',
        'She’s gone white around the mouth. She walks back to the start on her own and runs it again without you.',
      ],
      [
        'You run next to her all morning, and you don’t say a word. At the line you drop back half a step, and on the next one you do it again.',
        'rosebud: What are you doing?!',
        'player: I’m being you!',
        'She hits you in the face with her towel. It’s wet, and it really stings!',
      ],
      [
        'You tell her that if she beats you, you’ll leave her alone for a week. She beats you by four lengths.',
        'player: Good! I lied!',
        'She sits down on the grass right where she is. She’s breathing too hard to say anything, and she looks up at you for a while.',
        'Then she gets up and goes back to the start.',
      ],
    ] },
    { id: 'mother', label: 'Repeat what her mother told her', level: 'hard', sore: true, when: { flag: 'sore_rosebud' }, beats: [
      [
        'player: Somebody has to be second, baby!',
        'She stops dead. She’s never told you that, and you watch her work out how you know it.',
        'rosebud: That was… I was on the phone.',
        'player: And it’s always been us!',
        'Her face goes red, and then it goes white, and then she runs. She doesn’t stop at the end of the track.',
      ],
      [
        'player: Does your mother keep them? Her little cups?',
        'rosebud: Don’t talk about my mom.',
        'player: Does she polish them? Does she show people?',
        'rosebud: They’re in a box in the garage. She doesn’t…',
        'Rosebud puts her hand over her mouth, because now she’s told you something else.',
        'player: Is there room in there for yours?',
      ],
      [
        'player: What did your mother say to you, after the Oaks?',
        'rosebud: She said she was proud of me.',
        'player: She must have been so happy! She’d finally got somebody to come second with!',
        'Rosebud comes at you with both hands. You’re on your back on the grass, and she’s kneeling on your arms, crying so hard that it drips onto your chin.',
        'player: Get up! Get up and run, you stupid girl!',
        'She gets up and runs.',
      ],
    ] },
    { id: 'say', label: 'Make her say it out loud', level: 'cruel', beats: [
      [
        'You stand in her lane.',
        'player: Say it, and I’ll move!',
        'rosebud: Say what?',
        'player: What you are!',
        'She tries to go around you, and you’re quicker than she is at this. It takes ten minutes, and there are people watching.',
        'rosebud: I’m second.',
        'player: I can’t hear you, and neither can they!',
        'rosebud: I’m second! I’m second, I’m fucking second, I’m always going to be second, all right?!',
        'You move out of the way. Her nose is running into her mouth, and she doesn’t wipe it. She runs the next mile faster than she’s ever run one.',
      ],
      [
        'You’ve told the first-years that it’s her nickname, and that she loves it.',
        'They line up along the rail and shout it at her when she comes past. They think they’re cheering for her.',
        'She waves at them. She’s smiling so hard that you can see the cords in her neck. She goes around again, and they shout it again.',
        'rosebud: Make them stop.',
        'player: Overtake somebody!',
      ],
      [
        'player: Look in the mirror and tell me who won the Oaks!',
        'You’ve got her by the back of the collar, over the sink. She’s taller than you, and she could get loose if she wanted to.',
        'rosebud: Lady Pastel.',
        'player: And who’s that?',
        'She looks at herself. There’s old blood around one of her nostrils.',
        'rosebud: Nobody.',
        'You let go of her. She washes her face, and she puts her shoes on, and she beats the others that afternoon by nine lengths.',
      ],
    ] },
    { id: 'ring', label: 'Bring her mother into it', level: 'cruel', sore: true, when: { flag: 'sore_rosebud' }, beats: [
      [
        'The number’s on the list by the phone. You wait until Rosebud’s on the stairs, so that she can hear you.',
        'player: Good evening! I’m calling from Tracen about your daughter’s results!',
        'You can hear her mother sit down.',
        'player: She came second again! In training! There were only two of them!',
        'Her mother laughs. She says to tell her that second is lovely, and you hold out the receiver so that Rosebud can hear it.',
        'Rosebud takes it out of your hand. She hangs up on her own mother.',
      ],
      [
        'player: I wrote to your mother!',
        'rosebud: You didn’t.',
        'player: I asked her what it’s like when they forget you! She sent me four pages back!',
        'It’s in your sleeve. You read out the end of it, where her mother says you do get used to it, and that it’s easier if you smile.',
        'Rosebud’s bitten through her lip. There’s blood along the bottoms of her teeth.',
        'rosebud: Give me that.',
        'You give it to her, and she runs with it in her fist until it’s pulp.',
      ],
      [
        'Her mother’s sent her a tin of cookies. There’s a card with it, and she’s sewn a number two onto the card, out of felt.',
        'You’ve read it to the changing room by the time Rosebud gets there.',
        'player: To my favorite runner-up!',
        'Three of them laugh. The others look at the floor.',
        'Rosebud opens the tin and eats the cookies. She eats all of them, standing up, looking at you. Then she goes out and runs until she throws them up at the far turn, and she wipes her mouth and keeps running.',
      ],
    ] },
    { id: 'alone', label: 'Leave her alone today', level: 'mercy', beats: [
      [
        'You stay behind the trees, and you don’t let her see you.',
        'She looks for you at the gate, and by the tap, and again at the top of the straight. After an hour she stops looking. She lies down on the grass with her arms out.',
      ],
      [
        'You sit in the canteen with your back to her. Her friend says something, and Rosebud laughs.',
        'You haven’t heard that since January.',
      ],
      [
        'You go for a walk by the river, and Rosebud sleeps until noon. Her friends have put a note on the door, asking people to please be quiet on the stairs.',
        'You’re quiet on the stairs.',
      ],
    ] },
    { id: 'food', label: 'Leave her something to eat', level: 'mercy', beats: [
      [
        'You put two rice balls on her bag, and you go and watch from the stairs.',
        'She looks at them, and she looks around, and she smells them. Then she eats them both so fast that she gets the hiccups.',
      ],
      [
        'You leave her a box of buuz outside her door, and you knock and run for it.',
        'rosebud: Thank you..?',
        'You’re behind the laundry cart with your hand over your mouth. She stands there for a bit, looking pleased.',
      ],
      V(roseTired({ gte: 40 }),
        'You bring her soup. She’s too tired to ask what you’ve done to it.',
        'rosebud: Why are you being nice to me?',
        'player: I want you strong by Thursday!',
        'rosebud: What happens on Thursday?',
        'player: Eat your soup!'),
    ] },
  ],
};

// ═════════════════════════ PUSHING SUNRISE ═════════════════════════
const PUSH_SUNRISE = {
  open: [
    'Praetor has knocked a hurdle over. She’s standing it up again, and she’s telling it that she’s sorry.',
    'Praetor is behind the gym, kicking a ball at the wall, where she can’t hurt anyone. She’s been at it so long that there’s a hole.',
    'Praetor is running stairs in the stand, two at a time. She only does it when it’s empty.',
    'Praetor is asleep under a tree with a towel over her face. She’s got her fists shut.',
    'Praetor is at lunch with a plastic fork, because she’s bent all the metal ones. The seats on both sides of her are empty.',
    'Praetor has the far lane to herself. She asked for it, so that she won’t run into anyone.',
    'Praetor is having her calves rubbed. It hurts, and she’s holding on to the table so that she won’t kick the physio.',
    'Praetor is on the roof, throwing gravel at the next roof. She’s a really good shot.',
    TW(hate('sunrise', 25), 'You haven’t said anything yet. Praetor can smell the incense on you from across the gym, and her ears have already gone back.'),
    TW(hate('sunrise', 36), 'Praetor sees you coming, and she takes off her watch and gives it to a girl to hold.'),
    TW(sunTired({ gte: 45 }), 'Praetor is sitting on the edge of the track with her hands under her thighs. She’s sitting on them so that they’ll stay there.'),
    TW(sunTired({ gte: 70 }), 'Praetor is walking along the corridor very close to the wall, and when a first-year comes the other way, she stops and waits until the girl’s gone past.'),
  ],
  methods: [
    { id: 'sing', label: 'Follow her around, singing', level: 'mild', beats: [
      [
        'You’ve got one hymn that has forty verses. She’s laughing at the second one, and at the ninth she asks you if you could please stop.',
        'At the nineteenth she starts running, and you’ve got the lungs to go with her.',
        'sunrise: Shut the fuck up! Shut up! SHUT UP!',
        'player: That’s the chorus!',
      ],
      [
        'You sing outside her classroom until the teacher shuts the window. Then you sing louder.',
        'She comes out through the fire door, and it was shut. She chases you twice around the pond, and she’d have had you if you hadn’t gone through it.',
      ],
      [
        'You’ve put her name into a hymn. You’ve rhymed it with something, too, in Mongolian.',
        'sunrise: What does that bit mean? The bit after my name?',
        'player: It means a kind of goat!',
        'She runs a personal best trying to get her hands on you.',
      ],
    ] },
    { id: 'correct', label: 'Correct her', level: 'mild', beats: [
      [
        'sunrise: Sorry. Could I get past?',
        'player: Louder! You’re the size of a wardrobe, and you talk like a mouse!',
        'sunrise: Can you move, please?',
        'player: LOUDER!',
        'sunrise: MOVE!',
        'The entire canteen moves. She goes out with her hands over her face, and she runs until it’s dark.',
      ],
      [
        'player: Your left foot turns out!',
        'sunrise: Oh. Does it?',
        'player: It does! It’s costing you a length! You run like a duck!',
        'She runs a lap looking at her own feet, and she’s in such a rage by the end of it that she forgets about them. She’s much faster like that.',
      ],
      [
        'You’ve made a list of everyone that she’s said sorry to today. You read it to her over lunch.',
        'player: You said it to a door! You said it to a SPOON! Third Goddess, forgive her, she’s got no spine!',
        'She calls you something in Italian. You have to find somebody who can translate it. It’s got a goat in it, and your grandmother, and you’re so impressed that you write it down.',
      ],
    ] },
    { id: 'way', label: 'Stand in her way', level: 'mild', beats: [
      [
        'You stand in the door of the gym. She asks you to move, and you tell her that she can go around.',
        'There isn’t any around. She picks you up by the back of your del and sets you down on the other side of the corridor. She’s really careful about it.',
        'You go back and stand in the door. The fourth time, she isn’t careful.',
      ],
      [
        'You’ve heard that a bull goes mad when it sees red, so you’ve borrowed the tablecloth from the Director’s office.',
        'player: Come on, then! Olé!',
        'sunrise: That’s Spain.',
        'player: What?',
        'sunrise: I’m from Italy. That’s Spain.',
        'You shake it in her face for the entire warm-up. In the end she goes straight through it, and through you, and she doesn’t stop until the far turn. Wow!',
      ],
      [
        'You take the lane inside hers, and you sit just in front of her, and you go exactly as slowly as you can.',
        'She can’t get past on the inside. She can’t get past on the outside, because you’re there, too.',
        'When you finally let her go, she takes the last three hundred meters so fast that she runs into the hedge.',
      ],
      [
        'She likes the third tap from the left. You’ve been standing at it since six.',
        'sunrise: Um. I always have that one.',
        'player: There are nine others! Go and drink from one!',
        'She doesn’t like the others. She runs the morning thirsty, and she’s magnificent.',
      ],
    ] },
    { id: 'trainers', label: 'Tell her which trainer left', level: 'hard', beats: [
      [
        'player: Four trainers! That’s one for each leg, if you were a bull!',
        'sunrise: They were nice.',
        'player: The second one’s got a girl in the Shūka Shō! She sent the school a card! She says she’s never been so happy!',
        'Praetor doesn’t say anything. She kicks the hurdle in front of her, and it goes clean over the rail.',
      ],
      [
        'You’ve asked at the office, and they let you see the forms. There’s a box where a trainer puts the reason.',
        'player: “Unsafe!” That’s what the third one wrote! Only the one word!',
        'sunrise: …She wrote that?',
        'player: She underlined it!',
        'She goes and runs. After twenty minutes you can hear her screaming, all the way over on the far side, where she thinks that she’s alone.',
      ],
      [
        'player: Who’s coming to watch you this week?',
        'sunrise: My parents can’t come. It’s too far.',
        'player: The others have each got somebody! Look! There’s a mother, there’s a trainer, there’s a man with a dog! And you’ve got me!',
        'She looks along the rail. You wave to her.',
      ],
    ] },
    { id: 'name', label: 'Call her by her Second Name', level: 'hard', beats: [
      [
        'You explain it to her first, because it’s only fair. The goddesses give each girl two names. The first one’s for people, and the second one’s what she really is.',
        'sunrise: Okay. What’s mine?',
        'You tell her. It’s one word, and it isn’t a nice one, and you say it to her for the next hour and ten minutes.',
        'She has to be held back by three people. She runs the evening gallop with a split lip, and she doesn’t even notice it.',
      ],
      [
        'You say her Second Name through the door of her room. You say it like it’s a prayer, over and over, without stopping to breathe.',
        'Something heavy hits the other side.',
        'You say it a bit louder. The door opens, and it’s a good thing you’re quick.',
      ],
      [
        'You write it down on a piece of paper, and you fold it up small, and you put it in her hand.',
        'player: Keep it in your shoe!',
        'She tears it up and drops it in the trash.',
        'player: You didn’t even read it!',
        'sunrise: I know what it fucking says!',
        'By noon she’s run fifteen kilometers. She’s been biting down so hard that she’s cracked a tooth.',
      ],
      [
        'player: Your mother and your father looked at a baby, and they called it Praetor! They wanted a girl who’d burn down cities! And you’re scared of a door handle!',
        'sunrise: Leave my mom and dad out of it.',
        'player: They must be so disappointed!',
        'She makes a noise that you’ve only ever heard from cattle. You start running, and you’re really glad that you’ve got a head start.',
      ],
    ] },
    { id: 'stick', label: 'Ask after the girl with the stick', level: 'hard', sore: true, when: { flag: 'sore_sunrise' }, beats: [
      [
        'player: How far can she walk now?',
        'Praetor knows who you mean. She was bouncing on her toes, and she’s stopped.',
        'player: Is it as far as that post? Is it as far as the first turn?',
        'sunrise: Don’t.',
        'player: Then you’d better run it for her!',
      ],
      [
        'It’s raining. You stand under your umbrella at the edge of the track, and you wait for her to come around.',
        'player: Her hip will be hurting today!',
        'She misses a step. She goes down on one hand in the mud, and she’s up again, and she doesn’t come in until the lights go off.',
      ],
      [
        'You’ve borrowed a stick from the lost property. You walk along beside the track with it, tap, tap, tap.',
        'You’re good at this. You’ve even got the little hitch.',
        'She takes it out of your hand and breaks it over her knee. Then she looks at the two halves, and she’s sick on the grass.',
        'player: Better! Now go again!',
      ],
    ] },
    { id: 'hit', label: 'Let her hit you', level: 'cruel', beats: [
      [
        'player: One! For free! I’ll put my hands behind my back!',
        'sunrise: I don’t want to hit you.',
        'player: You are, though! You’ve been hitting me in your head since the day you met me!',
        'It gets you on the cheekbone. You hear it before you feel it, and then you’re sitting down.',
        'She’s staring at her hand. There’s a bit of your eyebrow on it.',
        'player: How did it feel?',
        'sunrise: …Good.',
        'She’s about to cry. She runs until they turn the lights off, and you watch her with your good eye.',
      ],
      [
        'You don’t have to say anything anymore. You only have to stand close enough.',
        'She gets you by the front of your del and puts you against the lockers, and your head goes back and dents one of them.',
        'player: Harder than that!',
        'She lets go. She steps back with her palms up, and she’s shaking all the way down to her knees, and she says sorry to the locker.',
        'You ask her why she isn’t running.',
      ],
      [
        'You’ve told her that you’ll keep turning up until she knocks you down. She knocks you down at eight, and at ten, and at a quarter past four.',
        'The third time you don’t get up straight away, because the grass is going around.',
        'sunrise: Khan? Khan, get up. Get up. Oh, fuck. Oh, please.',
        'player: Ha! Did you hear yourself? You said please!',
        'She screams right in your face. Then she runs, and she’s never been so fast.',
      ],
    ] },
    { id: 'write', label: 'Read her a letter from the girl', level: 'cruel', sore: true, when: { flag: 'sore_sunrise' }, beats: [
      [
        'You wrote to the girl with the stick, and she wrote back. She’s got small, neat writing.',
        'player: “I used to be the fastest in our year! I think I was faster than Praetor, but it’s hard to remember now!”',
        'sunrise: She was.',
        'player: What?',
        'sunrise: She was faster than me. That’s why I did it.',
        'She’s never told anyone that. You can see it on her face. She walks out to the track, and she runs like there’s somebody just in front of her.',
      ],
      [
        'player: “Please tell her that I’m not angry! I’ve got a job in a library!”',
        'Praetor has her hands over her ears. You pull one of them down.',
        'player: “It’s nice! There’s an elevator!”',
        'She bites you. She gets the soft part under your thumb, and she doesn’t let go, and she’s crying through her nose. When she does let go she runs, with your blood all down her chin.',
      ],
      [
        'There’s a photograph in the envelope. It’s two little girls with their arms around each other, in the same tracksuit.',
        'You’ve pinned it up at the start line, at the height of her eyes.',
        'She stands in front of it for the gate drills, all twelve of them. She doesn’t take it down. She’s got four little cuts in each palm, from her fingernails.',
        'They’re the twelve best starts of her life.',
      ],
    ] },
    { id: 'bag', label: 'Hold the punching bag for her', level: 'mercy', beats: [
      [
        'You hold the bag, and she hits that. Your feet slide back a bit further each time.',
        'After half an hour she’s got her forehead against it, and she’s just leaning there.',
        'sunrise: You’re really nice when you’re quiet.',
        'You stay quiet.',
      ],
      [
        'She hits the bag until the stuffing comes out. You sweep it up together, and she tells you about her brother’s motorcycle.',
        'It’s a very long story, and there’s an accident in it, and she’s happy the entire time.',
      ],
      V(sunTired({ gte: 45 }),
        'You hold the bag for her, but she doesn’t want to hit it.',
        'sunrise: What if I miss?',
        'You tell her that you’ll sit down with her, then. You both sit there with your backs against the bag until dinner.'),
    ] },
    { id: 'alone', label: 'Leave her alone today', level: 'mercy', beats: [
      [
        'You go the other way when you see her. She waves at you. It’s a very small wave, and it’s nearly friendly.',
      ],
      [
        'You leave her be. She plays soccer with the first-years all afternoon. She stays in goal, so that she won’t kick any of them, and she lets the smallest one score.',
      ],
      [
        'You leave a cold tea on her windowsill and go away again.',
        'By the evening she’s drunk it, and she’s put the empty can on your windowsill. You think it’s a threat, and Lüft says it’s a thank-you.',
      ],
    ] },
  ],
};

// ═════════════════════════ BEFORE A RACE THEY’RE IN ═════════════════════════
const RACEDAY = {
  rosebud: {
    open: [
      'Rosebud’s got her number pinned on crooked. She’s seen your name on the card, and she’s looking at everything except you.',
      'Rosebud’s doing up her ribbons on the floor in the corner. She’s had to start the white one three times.',
      'Rosebud’s mother is at the rail with a camera. Rosebud’s pretending that she hasn’t seen her.',
      TW(roseTired({ gte: 45 }), 'Rosebud’s being sick into a bucket, neatly, holding back her own hair. She looks like she’s done it before.'),
    ],
    pray: [
      'You kneel down in front of her on the sawdust, and you ask the Third Goddess, out loud, to forgive her for being slow. People take photographs.',
      'You walk behind her all the way down the tunnel, praying for her mother. Her shoulders go up around her ears.',
      'You bless her shoes, the left and then the right. She’d love to kick you, but the stewards are looking.',
    ],
    heels: [
      T('You stand behind her at the start, so close that your breath moves her hair.', 'player: This is where I’ll be, Rosebud! All the way around!'),
      T('player: I shall be right behind you! You’ll hear me breathing!', 'rosebud: I always hear you breathing.', 'She hasn’t slept, and that’s your doing. She’s going to run so well.'),
      T('You tell her that you’re going to put your feet exactly where she puts hers.', 'She looks at your feet. She looks sick, and she looks ready.'),
    ],
    provoke: [
      T('player: Your mother’s brought the camera! Tell her to stand on the left! That’s where they put the runner-up!', 'Rosebud slaps you. It’s so loud that the band stops.'),
      T('player: They’ve engraved the small one already, Second! They only have to fill in the date!', 'rosebud: Say one more word to me. Say one.', 'player: Second!', 'It takes two stewards to walk her down to the start.'),
      T('You take a white ribbon out of your sleeve, the same kind as hers, and you tie it on the runner-up’s step of the podium.', 'She watches you do it. She doesn’t blink.'),
    ],
    own: [
      'You leave her alone and do up your laces. You’d like to know how fast you can go today.',
      'She’s waiting for you to start. You give her a nod, and she doesn’t know what to do with it.',
      'You’ve got your own race to run. You keep your mouth shut all the way to the gate, and it’s really hard.',
    ],
  },
  sunrise: {
    open: [
      'Praetor is walking up and down by the wall, counting her breaths. The other girls have moved their bags, just in case.',
      'Praetor has seen you. She’s put her sandwich down, and she’s looking for another way out.',
      'Praetor is saying sorry to the man who checks the shoes. She’s bent his ruler.',
      TW(sunTired({ gte: 45 }), 'Praetor is standing in the corner by herself, with her arms wrapped around her own ribs. She’s asked the others not to stand too close.'),
    ],
    pray: [
      'You pray for her in a loud, sorrowful voice, like she’s already dead. She asks you to stop, and then she throws her bottle at you.',
      'You ask the First Goddess to lend her a spine, only for two minutes. The girls next to you say amen.',
      'You draw a blessing on her back with your finger while she’s having her shoes checked. She can’t turn around until the man’s done.',
    ],
    heels: [
      T('player: I shall sit behind you, and I’ll sing!', 'sunrise: Please don’t. I’ll hurt you. I mean it, please.', 'You start to hum. Her ears go flat back.'),
      T('You stand so close behind her that you’re wearing her tail as a scarf.', 'She breathes in through her nose and lets it out through her teeth. You can feel her shaking.'),
      T('player: You’ll have to outrun me to get away from me!', 'sunrise: That’s… kind of the plan.', 'It’s a very good plan. You’re so happy with her.'),
    ],
    provoke: [
      T('You say her Second Name. You say it in front of the television camera.', 'She has to be turned around and walked in a circle until the gate’s ready.'),
      T('player: Four trainers have come to watch you today! They’re all sitting with other girls!', 'She looks up into the stand, and she finds one, and she finds another one.', 'She doesn’t say anything. She does up her shoes so tightly that a lace snaps.'),
      T('You blow her a kiss, and then you wipe it off on your sleeve.', 'She goes red, and she spits in your eye. You leave it there all the way to the start.'),
    ],
    own: [
      'You leave her to it. She keeps glancing over at you, and it’s making her nervous.',
      'You’ve got your own legs to think about. You stretch out your bad knee, and Praetor asks if you’re ill.',
      T('sunrise: Aren’t you going to say something?', 'player: Run well!', 'sunrise: …What are you going to do to me?'),
    ],
  },
};

// ═════════════════════════ JANUARY 2002 ═════════════════════════
const JANUARY = [
  {
    id: 'khan.y1.arrival', at: { calYear: 2002, turn: 0 }, priority: 100,
    title: 'EUREKA', sub: 'Room 214 · Dormitory B · Early January 2002',
    beats: [
      { do: { meet: ['luft', 'trainer'] }, silent: true },
      'You’re still smiling at her.',
      'luft: Dude, just shut up, or I’ll put you through the fucking window.',
      'It took Lady Pastel until March to talk to you like that!',
      'player: Two minutes! Oh, what a ferocious little temper.',
      'She drops her bag on the other bed. She’s much too thin, and her legs are magnificent.',
      { prompt: 'She’s going to be here for three years.', choice: [
        { text: '“Which ear is worse?”', do: { stats: { intelligence: 4 }, rivalry: { luft: 3 }, flags: { y1_ear: true } }, then: [
          'luft: …The left.',
          'player: Thank you!',
          'You write it on your hand.',
          'luft: Did you just write that down?',
          'player: No!',
        ] },
        { text: '“You smell like you’ve been sleeping in some shit.”', do: { stats: { charisma: 4 }, bond: { luft: 1 }, rivalry: { luft: 1 } }, then: [
          'player: Wash up, please!',
          'luft: I was on a plane for twelve hours.',
          'She smells her own sleeve, though. She’s in the shower for forty minutes, and she comes back out in the same shirt.',
        ] },
        { text: 'Sit down on her bag.', do: { stats: { strength: 4 }, rivalry: { luft: 2 } }, then: [
          'player: Unpack later. Talk to me first!',
          'luft: Get off my bag.',
          'player: Is Eureka your real name?',
          'She pulls the bag out from under you with one hand, and you land on the floor. She’s so strong! You thank the goddesses for her from down there.',
        ] },
      ] },
      '--',
      'Somebody knocks on the door, twice, quietly. It’s Hisame-sama, in her gray tracksuit, with her stopwatch on its string.',
      'trainer: Lüft. I’m Hisame, your trainer, for the next three years.',
      'trainer: Program rules. Year one, you break your maiden and win a graded race, or finish top three in a G1. Years two and three, two G2 or G3 wins, or one G1.',
      'trainer: Miss a year and you’re out. There are no appeals, and the Director can’t save you twice.',
      'luft: Cool.',
      'trainer: Yeah, cool. Meet with me weekly.',
      'player: Don’t fret one bit, Hisame-sama! I, the heaven-sent Agnes Khan, shall see her to victory!',
      'Your roommate’s hand goes over her left ear.',
      'trainer: Inside voice, Khan. Monday, seven a.m., Lüft. My office.',
      'You wait for her to go. She doesn’t go.',
      'trainer: Half past seven, Khan.',
      'player: Me, Hisame-sama?',
      'trainer: You’ve been here for nearly two years, and you haven’t raced.',
      'player: I’ve been busy with the others!',
      'trainer: I know you have. The Director wants you. Now, please.',
      '--',
      'When you turn around, your roommate’s lying on the bed with her boots on and the pillow over her head.',
      'You get down on your knees next to her, and you thank all three of the goddesses for her, by name.',
      'luft: Fuck off.',
    ],
  },
  {
    id: 'khan.y1.director', at: { calYear: 2002, turn: 0 }, priority: 90,
    title: 'WITH YOUR OWN LEGS', sub: 'The Director’s office · Early January 2002',
    beats: [
      { do: { meet: ['director'] }, silent: true },
      'director: Aha! Khan! Sit, sit, sit!',
      'You sit. There’s a plate of cookies on the desk, and you haven’t eaten since Tuesday.',
      'director: Nearly two years at my academy! And how many races have you won?',
      'player: The Oaks and the Takamatsunomiya Kinen!',
      'director: That was Lady Pastel and Trot Star, dearie.',
      'player: Yes!',
      'director: I meant with your own legs! It’s zero! You haven’t even entered one! Tazuna will have my head! Haha!',
      'She pushes a piece of paper across the desk. It’s the rules that Hisame-sama just read to your roommate, and it’s got your name at the top.',
      'director: Twelve girls from abroad, and you. That’s the Star Exchange! You win when they have to win, or in December you go home to your goats. How’s that?',
      'player: The goddesses have given me other work!',
      'director: Then do both!',
      { prompt: 'She’s stopped laughing. She’s waiting.', choice: [
        { text: '“Then I shall win it!”', do: { stats: { willpower: 4 } }, then: [
          'director: That’s the spirit! Which one?',
          'player: All of them!',
          'director: Start with one, dearie.',
        ] },
        { text: '“How’s Trot Star?”', do: { stats: { charisma: 4 }, m: { stress: 2 } }, then: [
          'director: Her mother rings me on the first of the month. She walks the dog now.',
          'player: That’s good!',
          'director: As far as the corner. Then she has to sit on a wall.',
          'She squares up the papers on her desk, and they were already square.',
        ] },
        { text: 'Look at the cookies.', do: { stats: { stamina: 4 }, m: { energy: 5 } }, then: [
          'director: Oh, for heaven’s sake. Take one!',
          'You take one. Then you take the plate.',
        ] },
      ] },
      'You sign it. You aren’t supposed to want anything for yourself, so you don’t say it, but you’d really like to know how fast you are.',
      '--',
      'Flora’s on the bench outside, with a lunchbox on her knees. She’s the eldest of your cousins, and she always knows when you’ve been fasting.',
      'flora: There you are, hon! Eat it slowly, okay? You’ll be sick.',
      'It’s rice porridge with an egg in it. You eat it so fast that you’re nearly sick.',
      'flora: So? What’s she like, your new roommate?',
      'player: She said she’d put me through the window!',
      'flora: Oh, no…',
      'player: She’s perfect!',
      'Flora wipes your chin with her sleeve. She’s got dirt under her nails from the greenhouse, and she looks tired.',
      'flora: You could just be her friend, you know, sweetheart.',
      { choice: [
        { text: '“I’m the best friend she’ll ever have!”', do: { bond: { flora: 2 }, m: { heresy: -1 }, flags: { y1_flora: 'friend' } }, then: [
          'flora: I’m sure you are.',
          'She doesn’t sound sure.',
        ] },
        { text: '“I haven’t got time for that.”', do: { stats: { willpower: 2 }, m: { heresy: -2 }, flags: { y1_flora: 'time' } }, then: [
          'flora: No? What about for me? You could come over on Sunday. You never come over.',
          'player: I have to pray on Sunday!',
          'flora: All day?',
          'player: Yes!',
        ] },
        { text: 'Keep on eating.', do: { m: { energy: 4 }, flags: { y1_flora: 'ate' } }, then: [
          'She waits for you to say something. You’ve got your mouth full, and you make sure it stays full.',
        ] },
      ] },
      'She tells you to bring the box back when you’re done with it.',
      'There’s only one photograph over your bed. It’s you at fourteen, on the day that you got here, in your felt boots. Flora’s got both of her arms around you, and you’re trying to get out.',
      'You take the box back that night, washed. You leave it outside her door, and you don’t knock.',
    ],
  },
  {
    id: 'khan.y1.ceremony', at: { calYear: 2002, turn: 1 }, priority: 95,
    title: 'TWELVE STARS', sub: 'The great hall · Late January 2002',
    beats: [
      { do: { meet: ['caviar', 'konig'] }, silent: true },
      'There’s a brass band, and they’ve let the school out of class to clap. You’re in the front row, because you got here at six.',
      'Twelve girls are coming up those steps, and they’re meant to be the best in the world. You look at their legs.',
      'Man O’ War waves with both arms, and the first-years scream. She’s got plenty of love already. You can’t do anything with that.',
      'Black Caviar has never lost a race, and when they cheer for her, she flinches. You write that down.',
      'Agnes Flight’s your cousin. She gives the hall a filthy look, and then she trips on the top step.',
      'player: Well done, Flight!',
      'She goes red all the way up her ears.',
      'Your roommate’s called seventh. She stands at the very back with her fingers in her ears.',
      'announcer: And from Königsstätten Bayern, the Heiress, Zugzwang König.',
      'The band stops. She’s the tallest girl in the room, and she crosses the stage in three steps, and she looks past all of you to the back of it.',
      'You turn around to see what she’s looking at.',
      'Your roommate’s taken her fingers out of her ears. She’s gone completely white.',
      'It took you months to find the thing with Lady Pastel. You’ve known this one for two weeks.',
      '--',
      'Afterwards there’s orange juice.',
      'caviar: H-Hi. Sorry. Are you the one with the drum?',
      'player: I am! Did it wake you?',
      'caviar: I’m next door, in 216. I was already awake. It… it was nice, actually. I liked it.',
      'You’ve played that drum for ten years, and you’ve never been told that before.',
      'caviar: Have you had anything to eat? You look a bit pale. I-I could get you a sandwich?',
      'She gets you two sandwiches. You look at the line you’ve written about her, and you cross it out. You’ll never do it to this one.',
      '--',
      'The Heiress is standing by herself at the end of the table, with a glass of water.',
      'player: You’re next door to me.',
      'konig: I am aware. You begin at five.',
      'player: You could kneel down and join in.',
      'konig: No, thank you.',
      'You don’t like her. She stands there like she made herself.',
      'konig: You share a room with Eureka Lüft. Does she sleep?',
      'She asks you like it’s about the weather. She’s holding the glass so tightly that the water’s shaking.',
      { choice: [
        { text: '“Badly.”', do: { bond: { konig: 3 }, flags: { y1_konig: 'told' } }, then: [
          'konig: I see.',
          'She puts the glass down on the table.',
          'konig: Thank you.',
        ] },
        { text: '“Ask her yourself.”', do: { rivalry: { konig: 4 }, flags: { y1_konig: 'refused' } }, then: [
          'konig: That is not possible.',
          'player: She’s over there. You have legs.',
          'She looks over there. She doesn’t move.',
        ] },
        { text: '“I will pray for you.”', do: { rivalry: { konig: 2 }, m: { heresy: -2 }, flags: { y1_konig: 'prayed' } }, then: [
          'konig: Please don’t.',
          'player: It’s already done.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.meet', at: { calYear: 2002, turn: 1 }, priority: 85,
    title: 'A NECK', sub: 'The training track · Late January 2002',
    beats: [
      { do: { meet: ['rosebud'], rivalry: { rosebud: 6 } }, silent: true },
      'You’ve asked the goddesses about your roommate, and they say not yet. She’s only just got here. They want you to finish what you started last year.',
      'Rosebud was second in the Oaks, by a neck. In the autumn she was second in the Shūka Shō, and then she was second in the Queen Elizabeth II Cup, by a nose.',
      'You’ve been watching her run for a week. She’s good enough to win all of them. She eases up at the line, half a step before it, and you don’t think she knows.',
      'player: Rosebud!',
      'rosebud: Oh! Hi. Do I know you?',
      'player: I am Agnes Khan! I’m the reason you lost the Oaks!',
      'She laughs. She’s got a lovely laugh, and she thinks you’re joking.',
      'rosebud: I thought that was Lady Pastel.',
      'player: She ran it! I made her! I sat across from her for eight months and told her what she was, until she’d have done anything to get away from me, and then she went out and beat you by a neck!',
      'Rosebud isn’t laughing anymore.',
      'rosebud: She was crying, at the finish. I thought she was happy.',
      'player: She was furious!',
      'rosebud: …Why are you telling me this?',
      { choice: [
        { text: '“Because it’s your turn!”', do: { rivalry: { rosebud: 4 }, m: { heresy: -2 } }, then: [
          'player: I shall do the same for you! You’ll have a G1 by June!',
          'rosebud: No, thank you.',
          'player: It wasn’t a question!',
        ] },
        { text: '“Because you said well done to her.”', do: { rivalry: { rosebud: 3 }, stats: { charisma: 2 } }, then: [
          'She did. You were at the rail. She’d just been sick, and she went up to Lady Pastel and put her hand on her back and said well done.',
          'rosebud: That’s just manners.',
          'player: It’s disgusting!',
        ] },
        { text: '“Because you let her.”', do: { rivalry: { rosebud: 3 }, stats: { intelligence: 2 } }, then: [
          'player: You eased up! Half a step! I’ve got it on tape!',
          'rosebud: I didn’t.',
          'player: You do it each time!',
          'She looks back over her shoulder at the finishing post. She’s trying to remember.',
        ] },
      ] },
      'rosebud: I think you should go away now.',
      'Her ears have gone back. You wave to her, and she goes off to do her laps, and you go and stand next to Hisame-sama at the rail.',
      'Hisame-sama clicks her stopwatch when Rosebud comes around.',
      'trainer: That’s two seconds quicker than her last one.',
      'player: Yes, Hisame-sama!',
      'trainer: She won’t sleep tonight, either. They only have so many of those laps in them, Khan.',
      'player: Indeed so, Hisame-sama.',
      'She writes both of the numbers down.',
    ],
  },
];

// ═════════════════════════ ROSEBUD ═════════════════════════
const ROSEBUD = [
  {
    id: 'khan.y1.rose.works', trigger: 'turn', group: 'rosebud', priority: 52,
    when: all(R_ON, { flag: 'pushes', gte: 1 }, hate('rosebud', 12)),
    title: 'THE BOARD', sub: 'Outside the canteen',
    beats: [
      'They run time trials on Thursdays, and the times go up on the board outside the canteen.',
      'Rosebud’s is at the top. It’s the best time she’s ever run, by a second and a half.',
      'Her friends are hugging her and jumping up and down. She’s looking over the tops of their heads, and she goes on looking until she’s found you.',
      'She wanted you to see it! She hates it that she did, and she’s gone bright red.',
      { prompt: 'She’s waiting.', choice: [
        { text: 'Hold up two fingers.', do: { rivalry: { rosebud: 5 }, m: { heresy: -2 } }, then: [
          { do: { fn: addStrain(4, 'rosebud') }, silent: true },
          'One of her friends thinks you mean peace, and she does it back to you.',
          'Rosebud knows what you mean. She takes her friend’s hand and pulls it down.',
        ] },
        { text: '“Is that all?”', do: { rivalry: { rosebud: 4 }, m: { heresy: -2 } }, then: [
          { do: { fn: addStrain(3, 'rosebud') }, silent: true },
          'Her smile goes. One of her friends says, “What’s wrong with you?”',
          'She’s talking to you, but it’s Rosebud who looks down.',
        ] },
        { text: 'Clap for her.', do: { rivalry: { rosebud: 1 }, bond: { rosebud: 3 }, m: { heresy: 1 } }, then: [
          'You mean it, too. You clap until your hands hurt.',
          'Rosebud looks behind you to see who else is there. She doesn’t enjoy the rest of her lunch.',
        ] },
      ] },
      'On Friday morning she’s out on the track before you are.',
    ],
  },
  {
    id: 'khan.y1.rose.phone', trigger: 'turn', group: 'rosebud', priority: 50,
    when: all(R_ON, after(2002, 3), hate('rosebud', 14)),
    title: 'SUNDAY, SEVEN O’CLOCK', sub: 'The phone in the hall · Dormitory B',
    beats: [
      'Rosebud rings her mother on Sundays. You’re behind the vending machine, because you followed her down.',
      'rosebud: No, I’m eating, Mom. I am. I’m just tired.',
      'Her mother has a big, happy voice, and you can hear most of it. She was a runner, too. She was second in nearly everything that she ever ran, and she tells it like a funny story.',
      '“You know what I always say, baby,” she says. “Somebody has to be second, and it’s always been us! Second’s lovely! You get the flowers, and you don’t have to give a speech!”',
      'Rosebud laughs in the right place. She’s wound the cord around her finger, and the end of the finger’s gone blue.',
      'rosebud: Yeah. I know, Mom. Love you, too.',
      'She hangs up, and she stands there with her forehead against the phone.',
      'rosebud: I don’t want it to be us.',
      { do: { flags: { sore_rosebud: true } }, silent: true },
      'So that’s it. You’ve been going on at her about the Oaks, and all along it was her mother.',
      { prompt: 'She hasn’t seen you.', choice: [
        { text: 'Step out.', do: { rivalry: { rosebud: 6 }, m: { heresy: -2 } }, then: [
          { do: { fn: addStrain(6, 'rosebud') }, silent: true },
          'player: Then tell her so!',
          'Rosebud screams. She’s got her hand on her chest, and then she sees that it’s you, and she looks at the machine, and at the phone.',
          'rosebud: How long were you there?',
          'player: “You get the flowers, and you don’t have to give a speech!”',
          'She’s crying before she gets to the stairs.',
        ] },
        { text: 'Write it down and go to bed.', do: { stats: { intelligence: 4 }, m: { heresy: -1 } }, then: [
          'You write it down word for word, with the date. It’s going to be so useful.',
        ] },
        { text: 'Wish that you hadn’t heard it.', do: { m: { heresy: 3, gGodolphin: 1 } }, then: [
          'You go back up the stairs on your toes.',
          'You lie there thinking about her finger. You’ve heard it now, though, and you know that you’re going to use it.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.rose.cost', trigger: 'turn', group: 'rosebud', priority: 54,
    when: all(R_ON, roseTired({ gte: 42 })),
    title: 'HER LOCKER', sub: 'The changing room',
    beats: [
      'Rosebud’s locker is open. There’s a piece of paper stuck inside the door, level with her eyes, and it says SECOND.',
      'You didn’t do that one. It’s her handwriting.',
      'rosebud: It helps.',
      'She’s behind you with her towel. Her skirt’s held shut with a safety pin, because it’s gotten too big for her.',
      'rosebud: I look at it before I go out.',
      'player: Good! What beautiful capitals!',
      'rosebud: Are you going to do anything today? I’d rather know.',
      'She isn’t being rude. She’s got her diary out.',
      { choice: [
        { text: '“Yes!”', do: { rivalry: { rosebud: 5 }, m: { heresy: -3 } }, then: [
          { do: { fn: addStrain(8, 'rosebud') }, silent: true },
          'rosebud: Before lunch, or after?',
          'player: Before!',
          'She writes it down.',
        ] },
        { text: '“Not today.”', do: { rivalry: { rosebud: -2 }, bond: { rosebud: 3 }, m: { heresy: 2 } }, then: [
          { do: { fn: addStrain(-14, 'rosebud') }, silent: true },
          'She breathes out. Then she looks at the paper on the door again.',
          'rosebud: Did I do something wrong?',
        ] },
        { text: 'Give her your lunch.', do: { rivalry: { rosebud: -1 }, bond: { rosebud: 4 }, m: { heresy: 1, energy: -5 } }, then: [
          { do: { fn: addStrain(-9, 'rosebud') }, silent: true },
          'You put it in her hands and tell her to eat it. She eats it standing up, facing the locker, with her back to you.',
          'She gives you back the box. She says thank you, because she always does.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.rose.eve', at: { calYear: 2002, turn: 10 }, priority: 70,
    when: all(PROG, { met: 'rosebud' }, { notFlag: 'rosebudEnd' }),
    title: 'THE NIGHT BEFORE', sub: 'The training track · Early June 2002',
    beats: [
      'The Yasuda Kinen’s tomorrow. It’s a mile at Tokyo Racecourse, and it’s a G1.',
      { if: hate('rosebud', 30), then: [
        'Rosebud’s sitting on the finish line in the dark. She doesn’t turn around.',
        'rosebud: I knew you’d come.',
        'You sit down next to her. You’ve known her since January, and you’ve never sat next to each other.',
        'rosebud: If I win, will you stop?',
        { choice: [
          { text: '“Yes.”', do: { flags: { y1_rose_stop: 'yes' }, rivalry: { rosebud: 2 }, m: { heresy: -2 } }, then: [
            'It’s true. You won’t have to do it anymore.',
            'rosebud: Okay.',
            'She holds out her hand, and you shake it. It’s freezing, and there’s nothing of it.',
          ] },
          { text: '“No!”', do: { flags: { y1_rose_stop: 'no' }, rivalry: { rosebud: 5 }, m: { heresy: -3 } }, then: [
            'It’s a lie, and it’s for her own good.',
            'rosebud: Then I’ll have to win by a lot.',
            'She means so that you can’t reach her. You’re so proud that you have to look at your boots.',
          ] },
          { text: '“Do you want me to?”', do: { flags: { y1_rose_stop: 'asked' }, rivalry: { rosebud: 1 }, bond: { rosebud: 3 } }, then: [
            'She doesn’t answer that. She pulls up some grass and lets go of it.',
            'rosebud: I’ve never run this fast in my life.',
            'She sounds ashamed of it.',
          ] },
        ] },
      ], else: [
        'Rosebud’s on the grass behind the finishing post with two of her friends and a bag of rice crackers. They’re lying on their backs, looking for satellites.',
        'rosebud: Oh, it’s you. Do you want one?',
        'She isn’t nervous. She says there are some really strong girls in it this year, and that she’d be over the moon with fifth.',
        { choice: [
          { text: 'Tell her what you think of fifth.', do: { rivalry: { rosebud: 5 }, m: { heresy: -2 } }, then: [
            'You tell her for ten minutes, and you spit a bit.',
            'rosebud: …Okay. Um. Good night, Khan.',
            'One of her friends starts to giggle before you’re out of the gate.',
          ] },
          { text: 'Take a cracker.', do: { bond: { rosebud: 3 }, m: { heresy: 3, stress: -3 } }, then: [
            'You lie down on the end of the row. One of them says she’s seen one, and it’s an airplane.',
            'It’s a nice evening, and you’ve failed her completely.',
          ] },
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.rose.won', trigger: 'turn', group: 'rosebud', priority: 78, when: all(PROG, ROSE_END('won')),
    title: 'THE YASUDA KINEN', sub: 'The dormitory stairs · Late June 2002',
    beats: [
      'Rosebud won the Yasuda Kinen!',
      'You were at the rail, and you screamed so loudly that you had no voice for a week. She didn’t ease up. She ran straight through the line and halfway around the next turn, and a steward had to go and fetch her.',
      'She’s on the front of the magazine in the canteen. In the picture everyone’s looking at her, and she’s looking at something behind the camera.',
      'She finds you on the stairs. She’s got the trophy in a plastic bag.',
      'rosebud: They keep asking me what I was thinking about, in the straight. I told them that it was my mom.',
      'player: And what was it?',
      'rosebud: You.',
      'player: Yes! That’s how it works!',
      'rosebud: I don’t remember winning. I’ve tried. I remember the gate, and then I remember your face. I shut my eyes at night, and I’ve got a G1, and it’s just your fucking face.',
      'You don’t know what to say to that, so you tell her congratulations.',
      'rosebud: My mom cried on the phone. She was so happy. She said it was a shame, though, because now we wouldn’t have it in common.',
      'She spits at you. It lands on your left shoe.',
      'rosebud: Don’t talk to me again.',
      'player: I won’t need to!',
      { do: { m: { heresy: -10, stress: -6 }, rivalry: { rosebud: 6 }, stats: { willpower: 6, charisma: 4 }, mood: 1 } },
      'eejee: ..!',
      'Eejee’s all over the stairwell, up the walls and across the ceiling. That’s three.',
    ],
  },
  {
    id: 'khan.y1.rose.lost', trigger: 'turn', group: 'rosebud', priority: 78, when: all(PROG, ROSE_END('lost')),
    title: 'MELON', sub: 'Outside the station · Late June 2002',
    beats: [
      'Rosebud lost the Yasuda Kinen. She was somewhere in the middle, and she waved to her mother on the way in.',
      'You find her on the wall outside the station with two of her friends. She’s got an ice cream, and she’s laughing.',
      'rosebud: Oh! Hey, Khan. Do you want some? It’s melon.',
      'player: You lost!',
      'rosebud: Yeah. I know. I was there.',
      'She’s fine. She’s got her color back. By the autumn she won’t even remember that she wanted it.',
      'You did that to her. You were too soft, and now those legs are going to spend the rest of their lives going to the station.',
      { choice: [
        { text: 'Tell her what she’s wasted.', do: { rivalry: { rosebud: 6 }, m: { heresy: 2, stress: 4 } }, then: [
          'player: You had the best legs in Japan, and you’re going to die with a box in your garage!',
          'Her friends have stopped laughing. Rosebud looks at her ice cream for a while.',
          'rosebud: You know, I was having a really nice day.',
          'She gets off the wall and puts it in the trash.',
        ] },
        { text: 'Take a bite.', do: { bond: { rosebud: 6 }, m: { heresy: 5, stress: -4 }, mood: 1 }, then: [
          'It’s really good! You hate it.',
          'rosebud: See? You can sit down, if you want.',
          'You can’t. You tell her that you’ve got to go and pray, and you do, for three hours, and the taste won’t go away.',
        ] },
        { text: 'Walk past.', do: { m: { heresy: 4, stress: 2 } }, then: [
          'You walk past. She waves at your back. You can see her doing it in the window of the bank.',
        ] },
      ] },
      'You’ll have to find somebody angrier.',
    ],
  },
  {
    id: 'khan.break.rosebud', title: 'SIX IN THE MORNING', sub: 'The training track',
    beats: [
      'You’re at the gate of the track at six. She’s on time.',
      'player: Come on, Second! Catch me!',
      'You go off in front of her, so that she’ll have something to chase. You can hear her shoes behind you. She gets to half a length, and she stays there.',
      'You slow down, and she slows down. You stop, and she stops.',
      'player: Go past me!',
      'rosebud: I can’t.',
      'player: You’re faster than I am! You’re so much faster than I am, you stupid girl!',
      'rosebud: I know. But this is where I go.',
      'Her face is perfectly calm. She looks better than she has in months.',
      'player: Rosebud. Go past me.',
      'She shakes her head. She’s waiting for you to start again, so that she can be behind you.',
      'The ribbon on her left shoe is red, and the ribbon on her right shoe’s supposed to be white. It’s red, too, and so is the shoe.',
      { do: { m: { stress: 9, heresy: 7 }, bond: { rosebud: -10 }, add: { trouble: 5 } } },
      '--',
      'They let her go home on the Saturday. Her mother comes for her in a small yellow car.',
      'You’ve carried her bag down. It was on the landing, and she was just standing next to it.',
      '“You must be one of her friends,” her mother says. She’s got Rosebud’s laugh. “Thank you, sweetheart. She’s told me so much about you all.”',
      { choice: [
        { text: '“You’re welcome!”', do: { m: { heresy: -2 } }, then: [
          'She squeezes your arm. She says you’re far too thin.',
        ] },
        { text: '“I’m not her friend.”', do: { m: { heresy: 3 }, stats: { willpower: 3 } }, then: [
          'Her mother thinks you’re being modest, and she squeezes your arm.',
        ] },
        { text: 'Put the bag in the trunk.', do: { m: { stress: 2 } }, then: [
          'There’s a cushion in there, and a blanket, and a tin of cookies for the road.',
        ] },
      ] },
      'Rosebud lets her mother button up her coat for her, right up to the chin.',
      'Then she gets into the back seat. Her mother says that the front’s free, baby.',
      'Rosebud says she’s fine where she is.',
    ],
  },
];

// ═════════════════════════ PRAETOR ═════════════════════════
const SUNRISE = [
  {
    id: 'khan.y1.sun.meet', trigger: 'turn', priority: 62, when: all(PROG, between([2002, 11], [2002, 18])),
    title: 'A HUNDRED AND TWENTY YEN', sub: 'Behind the gym',
    beats: [
      { do: { meet: ['sunrise'], rivalry: { sunrise: 6 } }, silent: true },
      'There’s a girl behind the gym, shaking a vending machine.',
      'She’s got it by both sides and she’s rocking it. It’s taken her money, and it hasn’t given her the tea.',
      'You’ve heard about Praetor. She’s from Italy. She runs the last three hundred meters faster than anyone in this school, and then she says sorry to the girls she beat. She’s had four trainers.',
      'She sees you, and she lets go. The machine rocks back onto its feet and drops four teas.',
      'sunrise: I wasn’t doing anything! It took my money!',
      'player: What a horrible waste!',
      'sunrise: It’s only a hundred and twenty yen.',
      'player: Not the money! You! You’re giving all of that to a box! You should be giving it to somebody who deserves it!',
      'sunrise: Um. Like who?',
      'player: Like me!',
      'She laughs, and then she hides her hands behind her back. There are dents in the machine where they were.',
      'player: What kind of a name is Praetor?',
      'sunrise: It’s Roman. They were, like, generals. My parents say it’s in our blood. Everybody in my family’s really strong.',
      'player: And are you?',
      'sunrise: …Yeah. I wish I wasn’t.',
      'She gives you one of the teas. It’s kind of her, and you’ll have to do something about that.',
      { if: ROSE_END('won'), then: [
        'sunrise: Wait. You’re the one who did that to Rosebud.',
        'player: She won a G1!',
        'sunrise: She cries in the showers.',
        'player: She cries in the showers with a G1!',
      ] },
      { if: ROSE_END('broke'), then: [
        'sunrise: Wait. You’re the one who did that to Rosebud. She’s gone home.',
        'player: She wasn’t strong enough. You are!',
        'Praetor stops smiling, and she takes a step back. You think that she’s scared for you.',
      ] },
      { if: ROSE_END('lost'), then: [
        'sunrise: Wait. You’re the one who was always following Rosebud around.',
        'player: I was too gentle with her! I shall not make that mistake with you!',
      ] },
      { prompt: 'The autumn Tennō Shō’s in November. She could win it.', choice: [
        { text: '“I bet you can’t hit me.”', do: { rivalry: { sunrise: 4 }, m: { heresy: -2, energy: -6 } }, then: [
          'sunrise: I don’t want to hit you.',
          'You take the tea out of her hand and pour it on her shoes.',
          'She goes red, right up to the tips of her ears, and then she hits you.',
          'You get up again with your ears ringing. Goddesses’ tits, what an arm!',
          'player: Now do that with your legs!',
          'She’s got both hands over her mouth. She’s saying sorry through them.',
        ] },
        { text: '“You’re frightened that you’ll lose it.”', do: { rivalry: { sunrise: 4 }, stats: { intelligence: 3 } }, then: [
          'sunrise: Lose what?',
          'player: Your temper! You only ever run three hundred meters of it! The rest of the way you’re holding on to yourself!',
          'She’s got nothing to say to that. The can bursts in her hand, and there’s tea all over both of you.',
        ] },
        { text: 'Bless her for the tea.', do: { rivalry: { sunrise: 3 }, m: { heresy: -2 } }, then: [
          'You put your hand on her forehead and do it properly, with all three names.',
          'sunrise: Please don’t touch me.',
          'player: I haven’t finished!',
          'sunrise: Get your fucking hand off me!',
          'They heard that in the gym. She looks a lot more scared of it than you are.',
        ] },
      ] },
      'There was a bull like that at home. He was so gentle that the children rode on him, and then one day he saw red.',
      'eejee: ..!',
      'Eejee’s so bright that you can read the label on the can. They like this one a lot.',
    ],
  },
  {
    id: 'khan.y1.sun.works', trigger: 'turn', group: 'sunrise', priority: 52,
    when: all(S_ON, after(2002, 12), hate('sunrise', 16)),
    title: 'THREE HUNDRED METERS', sub: 'The training track',
    beats: [
      'They’ve put Praetor in with eleven others this morning, over two thousand meters. You’re at the finish.',
      'She’s last at the turn. Then she sees you.',
      'You’ve never seen anyone run like it. She goes past all eleven of them, and she doesn’t look at one of them, and she doesn’t stop at the line, because you’re on the other side of it.',
      'She pulls up right in front of you, bright red, with her fist back.',
      'You wait for it. She’s breathing in your face, and you can feel the heat coming off her.',
      'Then she puts her hand down. She looks at it.',
      'sunrise: Huh.',
      'She’s so scared that she’ll hit somebody. You’ve just watched it go into her legs instead.',
      { choice: [
        { text: '“Again!”', do: { rivalry: { sunrise: 5 }, m: { heresy: -3 } }, then: [
          { do: { fn: addStrain(5, 'sunrise') }, silent: true },
          'sunrise: I’ve just run it!',
          'player: And you were last for most of it! Again!',
          'She does it again. She’s even faster, and she throws up on your boots.',
        ] },
        { text: '“Did you feel that?”', do: { rivalry: { sunrise: 2 }, bond: { sunrise: 3 }, stats: { charisma: 2 } }, then: [
          'sunrise: …Yeah.',
          'player: That’s what it’s for! That’s why the goddesses gave it to you!',
          'She looks at her hand again. She’s been told a lot of things about it, but never that.',
        ] },
        { text: 'Hold out your cheek.', do: { rivalry: { sunrise: 4 }, m: { heresy: -2 } }, then: [
          'She looks at your cheek. She really wants to.',
          'sunrise: What’s wrong with you? Really, what’s wrong with you?',
          'She goes back to the start on her own.',
        ] },
      ] },
      'The other eleven are still coming in. One of them asks you what you said to her.',
    ],
  },
  {
    id: 'khan.y1.sun.stick', trigger: 'turn', group: 'sunrise', priority: 50,
    when: all(S_ON, after(2002, 12), hate('sunrise', 14)),
    title: 'A BAG OF PEARS', sub: 'The school gate',
    beats: [
      'There’s a girl at the gate, asking for Praetor. She’s about your age. She’s got a bag of pears, and she walks with a stick.',
      'You run up to the third floor to tell her. Praetor gets as far as the window, and she sees who it is.',
      'sunrise: Tell her that I’m out.',
      'She’s already backing away from the glass.',
      '--',
      'player: She’s out!',
      'stranger: Oh. She’s always out.',
      'She isn’t upset about it. She gives you the pears.',
      'stranger: We were at school together, in Rome. We used to train together. She saw red one day, and she pushed me, and there was a fence. She didn’t mean it.',
      'player: Does it hurt?',
      'stranger: Not anymore. Only when it rains. I came here for the hospital, and they’re really good. Would you tell her that? I write it to her, but I don’t think she opens them.',
      'It’s starting to rain.',
      { do: { flags: { sore_sunrise: true } }, silent: true },
      { prompt: 'Praetor is sitting on the top stair when you get back.', choice: [
        { text: 'Give her the pears, and the message.', do: { bond: { sunrise: 5 }, rivalry: { sunrise: 1 }, m: { heresy: 2, gGodolphin: 1 } }, then: [
          'player: She says it doesn’t hurt anymore.',
          'sunrise: She said that?',
          'player: Yes!',
          'You leave out the rain. Praetor holds the bag on her knees with both arms around it.',
        ] },
        { text: 'Give her the pears, and say it’s raining.', do: { rivalry: { sunrise: 7 }, m: { heresy: -3 } }, then: [
          { do: { fn: addStrain(8, 'sunrise') }, silent: true },
          'player: It only hurts her when it rains!',
          'Praetor looks at the window. It’s really coming down now.',
          'She sits there until dark. The pears are still on the stair in the morning, and there’s a dent in the wall.',
        ] },
        { text: 'Eat a pear in front of her.', do: { rivalry: { sunrise: 5 }, m: { heresy: -1, energy: 3 } }, then: [
          'It’s a very good pear. You tell her so.',
          'sunrise: How was she walking?',
          'You chew, and you swallow.',
          'player: Slowly!',
        ] },
      ] },
      'She’s scared of her own hands. You can do so much with that.',
    ],
  },
  {
    id: 'khan.y1.sun.cost', trigger: 'turn', group: 'sunrise', priority: 54,
    when: all(S_ON, sunTired({ gte: 42 })),
    title: 'GOOD MORNING', sub: 'The corridor',
    beats: [
      'Praetor has stopped touching things.',
      'She waits in front of doors until somebody else opens them. She says good morning to the first-years from the other side of the corridor, in a small, careful voice, and it scares them.',
      'Her roommate’s asked to move out. Nothing happened. She woke up one night, and Praetor was sitting on the end of the bed, holding her own wrists.',
      'sunrise: Good morning, Khan.',
      'player: What’s wrong with you?',
      'sunrise: Nothing. I’m being good.',
      'Her knuckles are taped. She’s done it herself, and she’s taped the fingers together, so that they won’t shut.',
      'sunrise: I had a dream that I killed you. I went and had breakfast afterwards. It was a really nice breakfast.',
      { choice: [
        { text: '“That’s wonderful!”', do: { rivalry: { sunrise: 6 }, m: { heresy: -3 } }, then: [
          { do: { fn: addStrain(8, 'sunrise') }, silent: true },
          'sunrise: Please don’t say that.',
          'player: What did I look like?',
          'She walks away from you with her hands in her armpits. She’s nearly running.',
        ] },
        { text: 'Cut the tape off her hands.', do: { bond: { sunrise: 6 }, rivalry: { sunrise: -2 }, m: { heresy: 3 } }, then: [
          { do: { fn: addStrain(-14, 'sunrise') }, silent: true },
          'You do it with your nail scissors, at the sink. She looks at the ceiling the entire time.',
          'sunrise: Stand further back.',
          'You stand further back. Her fingers have gone white and soft, and she can’t open them at first.',
        ] },
        { text: '“What did you have?”', do: { bond: { sunrise: 3 }, m: { stress: -1 } }, then: [
          { do: { fn: addStrain(-5, 'sunrise') }, silent: true },
          'sunrise: …Pancakes.',
          'She nearly smiles. Then she remembers the rest of it.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.sun.eve', at: { calYear: 2002, turn: 20 }, priority: 70,
    when: all(PROG, { met: 'sunrise' }, { notFlag: 'sunriseEnd' }),
    title: 'FOUR IN THE MORNING', sub: 'Early November 2002',
    beats: [
      'The autumn Tennō Shō’s today. The Emperor gives a prize for it. The gates don’t open until nine.',
      { if: hate('sunrise', 36), then: [
        'Praetor is on the steps with her shoes in a bag. She’s been there all night. There’s frost on her sleeves.',
        'sunrise: You can sit down. Not that close.',
        'You sit down.',
        'sunrise: I’ve never wanted anything like I want to never see you again. I think about it when I’m brushing my teeth.',
        'player: Good.',
        'sunrise: Do you actually hate me?',
        'She’s asked you properly, so you have to think about it.',
        { choice: [
          { text: '“No.”', do: { flags: { y1_sun_said: 'no' }, rivalry: { sunrise: 3 } }, then: [
            'sunrise: Yeah. I know.',
            'She puts her face down on her knees.',
            'sunrise: That’s what makes me so fucking angry.',
          ] },
          { text: '“Yes.”', do: { flags: { y1_sun_said: 'yes' }, rivalry: { sunrise: 2 }, m: { heresy: 1 } }, then: [
            'She turns her head and looks at you.',
            'sunrise: You’re a really bad liar.',
          ] },
          { text: '“I love you.”', do: { flags: { y1_sun_said: 'love' }, rivalry: { sunrise: 5 }, m: { heresy: -2, stress: 2 } }, then: [
            'You do. You love all of them. You’d have thought they’d know.',
            'You’ve said the worst things to her that you could think of, and she’s never flinched like that.',
          ] },
        ] },
      ], else: [
        'You go up to Praetor’s room to get her ready. You can hear her snoring from the stairs.',
        'You stand over her bed. She’s got her mouth open, and there’s nothing wrong with her at all.',
        'She opens one eye.',
        'sunrise: Oh, no. It’s you. Wish me luck?',
        { choice: [
          { text: 'Wish her luck.', do: { bond: { sunrise: 4 }, m: { heresy: 3 } }, then: ['You wish her luck. She’s asleep again before you’ve finished.'] },
          { text: 'Tip her out of bed.', do: { rivalry: { sunrise: 5 }, m: { heresy: -2 } }, then: ['She lands on her elbow, and she calls you something, and she’s laughing. She isn’t angry at all, and the race is in a few hours.'] },
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.sun.won', trigger: 'turn', group: 'sunrise', priority: 78, when: all(PROG, SUN_END('won')),
    title: 'AN INTERVIEW', sub: 'Late November 2002',
    beats: [
      'Praetor won the autumn Tennō Shō.',
      'They’re showing it again on the television in the common room, with the interview. She’s wearing the sash, and she’s got her hands behind her back.',
      'reporter: And is there anybody you’d like to thank?',
      'sunrise: No.',
      'She says it right into the camera. She means you!',
      '--',
      'You wait for her in the corridor. You’ve got your eyes half shut already, because she’s going to swing at you, and she’s earned it.',
      'She doesn’t. She stops a few steps away from you.',
      'sunrise: You were the worst year of my life.',
      'It was less than half a year, but you don’t say so.',
      'sunrise: I won because I wanted to get as far away from you as a person can get on grass. I wanted you to know that I’ve thought about it, and I’m not angry when I say it.',
      'She isn’t. She’s looking you right in the eye, and she isn’t scared of anything. She used to say sorry to hurdles.',
      'sunrise: I’d like you to move, please.',
      { choice: [
        { text: 'Move.', do: { m: { heresy: 2 } }, then: ['You move, and she says thank you.'] },
        { text: '“You won!”', do: { rivalry: { sunrise: 5 } }, then: ['sunrise: I did.', 'She waits until you’ve moved.'] },
        { text: '“Call me something! Go on!”', do: { rivalry: { sunrise: 3 }, m: { stress: 4 } }, then: ['sunrise: No, thank you.', 'She goes back and takes the other stairs.'] },
      ] },
      { do: { m: { heresy: -12, stress: -4 }, stats: { willpower: 6, charisma: 4 }, mood: 1 } },
      'eejee: ..!',
      'Eejee’s so proud of you. You’d been hoping that Praetor would hit you, though.',
    ],
  },
  {
    id: 'khan.y1.sun.lost', trigger: 'turn', group: 'sunrise', priority: 78, when: all(PROG, SUN_END('lost')),
    title: 'FOUR TEAS', sub: 'Behind the gym · Late November 2002',
    beats: [
      'Praetor didn’t win the autumn Tennō Shō. She came with her run at the end, like she always does, and there wasn’t enough of it.',
      'She’s behind the gym, shaking the vending machine. She’s being really gentle with it.',
      'sunrise: Oh, don’t be sad! It’s only a race! There’s another one next year!',
      'She pats you on the back so hard that you cough, and then she says sorry.',
      'player: You could have had it! You weren’t angry enough!',
      'sunrise: I was! I was really angry! And then I got to the turn, and I thought, it’s okay, I don’t have to be. It’s such a nice day.',
      'It’s the worst thing you’ve ever been told.',
      { choice: [
        { text: 'Kick the machine.', do: { m: { stress: -5, heresy: 2 }, bond: { sunrise: 5 } }, then: [
          'You kick it with your good leg. It gives you a hot corn soup.',
          'sunrise: Ha! There you go!',
        ] },
        { text: '“Nice day?!”', do: { rivalry: { sunrise: 4 }, m: { stress: 3 } }, then: [
          'You shout at her until you’re hoarse. She drinks her tea and nods in the right places.',
          'sunrise: Are you done? Do you want one?',
        ] },
        { text: 'Go and tell the goddesses that you’re sorry.', do: { m: { heresy: -2, energy: -4 } }, then: [
          'You’re on your knees until midnight. The Third Goddess has got the same face on as always, and tonight you know what it’s for.',
        ] },
      ] },
      { do: { m: { heresy: 5 } } },
      { if: ROSE_END('won'), then: ['You could have had two of them this year.'], else: ['That’s two of them this year, and you didn’t get it right with either one.'] },
    ],
  },
  {
    id: 'khan.break.sunrise', title: 'THE CHAIR', sub: 'The film room',
    beats: [
      'You only ask her if she slept.',
      'She’s across the film room with the tape running. She picks up the chair next to her. It’s one of the metal ones.',
      'It gets you over the left eye. You go down between the desks, and there’s so much blood that you think the lights have gone off.',
      'She did it! She’s finally let go of it! You’re laughing, and it’s getting in your mouth.',
      'player: Yes! Yes! Now run! Go out there and run!',
      'She doesn’t run.',
      'She sits down on the floor next to you. She takes hold of her sleeve, and she presses it against your forehead, and she keeps it there.',
      'sunrise: I did it again.',
      'player: It’s good! It’s good, Praetor! It doesn’t even hurt!',
      'sunrise: I did it again. I did it again. I did it again.',
      'You tell her to get up. She’s rocking, and each time she rocks, her sleeve pulls the cut open.',
      { do: { m: { stress: 9, heresy: 7, energy: -12 }, bond: { sunrise: -10 }, add: { trouble: 5 } } },
      '--',
      'The nurse puts eleven stitches in you.',
      'nurse: How did this happen?',
      { choice: [
        { text: '“She hit me with a chair!”', do: { m: { heresy: -1 } }, then: [
          'nurse: I know. She’s told us already. She asked if there was somewhere that we could lock her up.',
        ] },
        { text: '“I fell.”', do: { m: { heresy: 3 }, bond: { sunrise: 4 } }, then: [
          'nurse: She’s been in here, Khan. She told us.',
          'She doesn’t say anything else until she’s cut the thread.',
        ] },
        { text: '“I did it.”', do: { m: { heresy: 5, stress: 3 } }, then: [
          'The nurse stops with the needle in.',
          'nurse: Hold still, please.',
        ] },
      ] },
      'Praetor won’t run with other people anymore. She’s given her number back, and she’s stopped going down to the track in case there’s somebody on it.',
      'On Monday there’s a letter under your door. It’s a page and a half, and she’s copied it out twice to get the writing neat.',
      'It says she’s sorry.',
    ],
  },
];

// ═════════════════════════ YOUR OWN RACES, AND THE NEXT TWO YEARS ═════════════════════════
const nameOf = (ctx) => ctx.game.name(ctx.game.state.flags.oath);
const YEARS = [
  {
    id: 'khan.y1.debut', trigger: 'race_before', priority: 65, when: { raceKind: 'debut' },
    title: 'THIS SIDE OF THE RAIL', sub: 'Your first race',
    beats: [
      'You’ve been to so many races, and you’ve always been on the other side of the rail.',
      'Hisame-sama pins your number on. She has to tell you to stand still four times.',
      'trainer: You’ll get excited, and you’ll want to go to the front. Don’t. Sit last and wait.',
      'player: And then, Hisame-sama?',
      'trainer: Then go past them.',
      'There isn’t anyone here that you have to make angry. You don’t know what to do with your mouth.',
      'eejee: ...',
      'Eejee hasn’t got anything to say about it. They’re looking at the other girls.',
      { choice: [
        { text: 'Pray.', do: { raceMod: { stats: { willpower: 1.04 }, label: 'a prayer' }, m: { heresy: -2 } }, then: [
          'You pray for the others. It would feel greedy to do it for yourself.',
        ] },
        { text: 'Look at their legs.', do: { raceMod: { stats: { intelligence: 1.04 }, label: 'a good look' } }, then: [
          'Number four’s going to go too fast. Number nine’s got a sore foot, and she hasn’t told her trainer. You’ve got a very good eye.',
        ] },
        { text: '“Am I any good, Hisame-sama?”', do: { raceMod: { stats: { speed: 1.02, charisma: 1.02 }, label: 'what she said' }, bond: { trainer: 2 } }, then: [
          'trainer: You’ve been quick since the day you got here. It’s annoyed me for nearly two years.',
          'You go bright red. You’re still red when they load you into the gate.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.firstwin', trigger: 'race_after', priority: 40, when: { lastRace: { won: true } },
    title: 'NUMBER ONE', sub: 'After the finish',
    beats: [
      'You won!',
      'You were last, and then you went past them, and each of them made a little noise when you did it. And then there wasn’t anyone in front of you, and it was only grass.',
      'You’ve told so many girls what this feels like. You’d been guessing.',
      'player: Again! Hisame-sama! Can I do it again?',
      'trainer: That’s the end of the race, Khan.',
      'She throws you a towel, and then she turns the stopwatch around and lets you see the number. She doesn’t usually do that.',
      'They want you for the photograph.',
      'eejee: ...',
      'Eejee would like to go home now.',
      { choice: [
        { text: 'Stay for the photograph.', do: { m: { heresy: 3, renown: 80, stress: -4 }, mood: 1 }, then: [
          'You’re in the middle of it. You’ve got your chin up, and all of your teeth are showing.',
          'You buy three copies. You put them in the drawer, under your socks, where the goddesses can’t see.',
        ] },
        { text: 'Go home with Eejee.', do: { m: { heresy: -4 }, bond: { eejee: 2 } }, then: [
          'Hisame-sama stands in for you. In the photograph there’s a bunch of flowers, and a woman in a tracksuit holding up your number.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.y1.open2003', at: { phase: 'program', calYear: 2003, turn: 0 }, priority: 90,
    title: 'THE SECOND YEAR', sub: 'Hisame-sama’s office · Early January 2003',
    beats: [
      'Hisame-sama has a new calendar on the wall. It’s got the same mountain on it as the old one.',
      'trainer: Second year. Two G2 or G3 wins, or one G1. You know the rest.',
      'player: Indeed so, Hisame-sama.',
      'She’s got two sheets on her clipboard. One of them’s yours, and she’s done with that one.',
      { if: ROSE_END('won'), then: ['trainer: Rosebud’s asked to move to another dormitory. It’s gone through.'] },
      { if: ROSE_END('broke'), then: ['trainer: Rosebud’s locker’s gone to a first-year. I had to scrape the inside of the door.'] },
      { if: ROSE_END('lost'), then: ['trainer: Rosebud’s well. She sends you her regards.', 'player: She would!'] },
      { if: SUN_END('won'), then: ['trainer: Praetor has a trainer now. She asked for a quiet one.'] },
      { if: SUN_END('broke'), then: ['trainer: Praetor still won’t come down to the track. I’ve been walking her around the parking lot.'] },
      { if: SUN_END('lost'), then: ['trainer: Praetor broke another vending machine. They’re sending us the bill.'] },
      'She turns to the second sheet. It’s got a line at the top for a name, and she hasn’t filled it in.',
      'trainer: Who is it this year?',
      { choice: [
        { text: '“They haven’t told me yet!”', do: { m: { heresy: -1 } }, then: [
          'trainer: When they do, tell me first.',
          'player: Why?',
          'trainer: So I can weigh her.',
        ] },
        { text: '“You could ask me not to.”', do: { bond: { trainer: 4 }, m: { stress: 2 } }, then: [
          'trainer: Would you stop?',
          'You think about it properly, because it’s her.',
          'player: No, Hisame-sama.',
          'trainer: Six o’clock tomorrow, Khan.',
        ] },
        { text: '“Somebody better than those two!”', do: { m: { heresy: -2 }, rivalry: { trainer: 2 } }, then: [
          'trainer: They were good.',
          'She writes the date on the sheet. She presses so hard that it goes through.',
        ] },
      ] },
      '--',
      'eejee: ..!',
      'Eejee’s been bright all day, brighter than you’ve ever seen them. You had to eat your lunch with your eyes shut.',
      'They want you in bed early tonight. They want you to wash first, and to put on something clean.',
      'It isn’t even dark. You lie there with your hands folded on your chest, and you’re so excited that you can’t feel your feet.',
    ],
  },
  {
    id: 'khan.y1.open2004', at: { phase: 'program', calYear: 2004, turn: 0 }, priority: 90,
    title: 'THE THIRD YEAR', sub: 'Hisame-sama’s office · Early January 2004',
    beats: [
      'The mountain’s back on Hisame-sama’s wall, with a new year under it.',
      'trainer: Last one. Two G2 or G3 wins, or a G1, and in December they give you a piece of paper, and you’re out in the world.',
      'She turns over to the second sheet. There’s a name on it now.',
      { if: { flag: 'oathLost' }, then: [
        (ctx) => [`She’s put a line through ${nameOf(ctx)}. It’s a very straight line. She used a ruler.`],
        'trainer: Is there going to be another one?',
        'player: I don’t know.',
        'trainer: That’s the first time I’ve heard you say that.',
      ], else: { if: { flag: 'oathBroken' }, then: [
        (ctx) => [`trainer: They’ve cleared ${nameOf(ctx)} to run. That’s all they’ve cleared her for.`],
        'player: She’s strong, Hisame-sama!',
        'trainer: She was in a bed, Khan. You were in the corridor. I had to step over you.',
      ], else: { if: { flag: 'oath' }, then: [
        { if: { flag: 'oathRank', lte: 10 }, then: [
          (ctx) => { const n = ctx.game.state.flags.oathRank; return [`trainer: ${nameOf(ctx)}’s ${n === 1 ? 'first' : `number ${n}`} in the world.`]; },
          'She reads it out, and then she waits. You can’t stop grinning.',
        ], else: [
          (ctx) => [`trainer: ${nameOf(ctx)}’s times are up again.`],
          'She doesn’t say the rank, because it isn’t enough yet, and you both know it.',
        ] },
        'trainer: She’s not sleeping. You’ll have seen that.',
        'player: Yes, Hisame-sama.',
        'trainer: I thought you would have.',
      ], else: [
        'It’s your own name. She’s written it twice, on both of the sheets.',
        'trainer: I had the paper.',
      ] } } },
      'trainer: What are you going to do with yourself, after?',
      { choice: [
        { text: '“Whatever the goddesses want!”', do: { m: { heresy: -2 } }, then: [
          'trainer: What if they don’t want anything?',
          'You laugh, because she’s being funny. She’s putting the cap back on her pen.',
        ] },
        { text: '“I’d like to keep racing.”', do: { m: { heresy: 3 }, bond: { trainer: 3 }, stats: { willpower: 4 } }, then: [
          'It’s out before you can stop it. You look around for Eejee.',
          'trainer: Good. Then we’ll work on your start.',
        ] },
        { text: '“I’d like to go home and see Emee.”', do: { bond: { emee: 2, trainer: 2 }, m: { stress: -3 } }, then: [
          'trainer: How old is she now?',
          'player: She says she’s seventy. She’s been seventy since I was eight.',
          'trainer: Go soon, then.',
        ] },
      ] },
      'trainer: Six o’clock tomorrow.',
      'player: Indeed so, Hisame-sama.',
    ],
  },
];

// ═════════════════════════ TRAINING WITH HISAME-SAMA ═════════════════════════
const train = (id, stat, title, beats, extra = {}) => ({ id: `khan.train.${id}`, pool: stat ? `train:${stat}` : 'train', cooldown: 9, card: false, title, when: PROG, beats, ...extra });
const TRAINING = [
  train('told', null, 'TWELVE LAPS', [
    'trainer: Twelve laps at one pace. I don’t want to see a sprint.',
    'You do ten and a half. Then there’s a girl in front of you, and she’s got a really annoying ponytail.',
    'trainer: What did I say?',
    'player: You said no sprinting, Hisame-sama!',
    'trainer: And what was that?',
    'player: I was only going past her!',
    { do: { stats: { speed: 3, stamina: 2, willpower: -1 } } },
    'You do twelve more.',
  ]),
  train('last', null, 'LAST TO FIRST', [
    'Hisame-sama’s put seven girls out in front of you, a few meters apart. You go off last, and you have to be first by the post.',
    'This is your favorite. They can hear you coming, and one after another their ears turn around.',
    'You get the last one right on the line. She says a very bad word.',
    'player: Hisame-sama! Put eight!',
    { do: { stats: { speed: 4, intelligence: 1 }, m: { stress: -2 } } },
  ]),
  train('whistle', null, 'THE WHISTLE', [
    'Hisame-sama has to take a phone call. She gives you the whistle and asks you to run the first-years’ sprints for her.',
    'player: FASTER, YOU LAZY LITTLE SLUGS! THE GODDESSES ARE LOOKING AT YOUR FAT KNEES!',
    'By the time she comes back, they’ve all run their best times. Two of them are crying, and one’s hiding in the shed with the hurdles.',
    'trainer: Give me the whistle.',
    'player: But look at their times, Hisame-sama!',
    'She does look at them. She writes them down, and then she goes to get the girl out of the shed.',
    { do: { stats: { charisma: 4, willpower: 1 }, m: { heresy: -1 }, add: { trouble: 1 } } },
  ], { once: true }),
  train('listen', null, 'EARS', [
    'trainer: Shut your eyes. Tell me who’s running.',
    'You listen. The first one’s heavy on her right foot. The next one’s short, and she’s holding her breath.',
    'player: The last one’s crying!',
    'trainer: How do you know?',
    'player: It’s in her breathing. It catches on the way in.',
    'Hisame-sama looks at the girl, and she’s right down at the other end of the straight.',
    'trainer: I didn’t know that you could do that.',
    'You thought that everybody could.',
    { do: { stats: { intelligence: 4 } } },
  ], { once: true }),
  train('rain', null, 'MUD', [
    'It’s been raining since Sunday, and they’ve all gone in. You’re still out, because you’re having such a nice time.',
    'There’s mud in your ears. You slide the last bit of the turn on your bottom and get up still running.',
    'trainer: In, Khan.',
    'player: One more, Hisame-sama!',
    'trainer: You said that at four.',
    { do: { stats: { stamina: 3, strength: 2 }, m: { stress: -3 } } },
  ]),
  train('speed.start', 'speed', 'GATE DRILLS', [
    'You’re slow out of the gate. You always have been. Hisame-sama’s got you doing it over and over with a bell.',
    'trainer: What are you doing in there?',
    'player: I’m letting the others go first!',
    'trainer: Why?',
    'player: So that I can catch them!',
    'She rubs her eyes. Then she rings the bell again, without telling you, and you jump so hard that you hit your head.',
    { do: { stats: { speed: 5 } } },
  ]),
  train('speed.kite', 'speed', 'THE LAST FURLONG', [
    'Hisame-sama’s hung a mandarin on a string from the finishing post. If you break ten and a half seconds for the furlong, it’s yours.',
    'You eat four of them that morning.',
    'trainer: I’ve only got one left.',
    'player: Then hang it higher!',
    { do: { stats: { speed: 5 }, m: { energy: 2 } } },
  ]),
  train('stamina.river', 'stamina', 'TWELVE BRIDGES', [
    'You run along the Tama River as far as the twelfth bridge, and then you turn around. You sing the entire way, because it’s good for the lungs.',
    'A man fishing under the fourth bridge puts his fingers in his ears. On the way back he’s gone, and he’s left his bucket.',
    { do: { stats: { stamina: 5 }, m: { stress: -2 } } },
  ]),
  train('stamina.long', 'stamina', 'THREE THOUSAND METERS', [
    'It’s three thousand meters, twice, with a ten-minute rest. Your roommate’s doing it with you, two lanes over. She’s got cotton in her ears.',
    'You’re both dying by the end of the second one. You look across at her, and she looks across at you.',
    'You both go faster.',
    'trainer: I didn’t ask for that!',
    { do: { stats: { stamina: 5, willpower: 1 }, rivalry: { luft: 1 }, bond: { luft: 1 } } },
  ], { when: all(PROG, { met: 'luft' }, { notFlag: 'dormD' }, { notFlag: 'luftShutOut' }, { not: { flag: 'oath', eq: 'luft' } }, { not: all({ flag: 'luftHurt' }, before(2003, 23)) }) }),
  train('strength.hill', 'strength', 'SANDBAG', [
    'It’s hill repeats, with a sandbag across your shoulders. It weighs about as much as a goat, and it’s much better behaved.',
    'On the eighth one, your left knee starts to click.',
    'trainer: That’s enough.',
    'player: It’s only talking, Hisame-sama!',
    'trainer: Sit down.',
    'She straps it for you. She does it firmly and quickly, and she doesn’t ask you how you hurt it, though you can tell that she wants to.',
    { do: { stats: { strength: 5 } } },
  ]),
  train('strength.wrestle', 'strength', 'THE GRIP', [
    'You’ve talked Hisame-sama into letting you wrestle for your strength work. She’s found you a shot-putter from the university, twice your size.',
    'She asks if you’re sure. You take hold of her belt, and you put your ear against her ribs.',
    'She lands on her back, and she lies there blinking at the ceiling.',
    'player: That is how we do it in Mörön! Shall I bless you?',
    { do: { stats: { strength: 5, charisma: 1 }, m: { stress: -2 } } },
  ]),
  train('will.ice', 'willpower', 'THE ICE BATH', [
    'The others hate the ice bath. You get in and sigh.',
    'trainer: Three minutes.',
    'It smells like home in the winter. You put your head under, and you can hear your own heart going, very slowly.',
    'trainer: Khan. It’s been nine.',
    { do: { stats: { willpower: 5 }, m: { stress: -3 } } },
  ]),
  train('will.quiet', 'willpower', 'NOT ONE WORD', [
    'trainer: Today you’re going to train without talking.',
    'player: At all?',
    'trainer: Starting now.',
    'You last for forty minutes, and it’s agony. Your roommate’s so far ahead of you by the end, and she’s running with her ears up. You’ve never seen her do that.',
    'When it’s over you scream into a towel.',
    { do: { stats: { willpower: 6 }, m: { heresy: 1 }, bond: { luft: 1 } } },
  ], { once: true, when: all(PROG, { met: 'luft' }, before(2003, 0)) }),
  train('int.film', 'intelligence', 'THE FILM ROOM', [
    'You’re meant to be watching how you take the turn. You’re watching the girl who came fourth.',
    'trainer: What’s she doing wrong?',
    'player: She looks at the crowd when she’s tired! She’s looking for somebody, and they aren’t there!',
    'trainer: I meant her feet.',
    'player: Her feet are fine.',
    { do: { stats: { intelligence: 5 } } },
  ]),
  train('int.pace', 'intelligence', 'SECONDS', [
    'Hisame-sama wants you to run two hundred meters in exactly thirteen seconds. She doesn’t want twelve, and she doesn’t want fourteen.',
    'You can’t count in Japanese and run at the same time. You try it with a hymn, and it comes out at thirteen, dead on.',
    'trainer: Do that again.',
    'You do it again. She asks how many verses there are.',
    { do: { stats: { intelligence: 5 }, m: { heresy: -1 } } },
  ]),
  train('cha.press', 'charisma', 'MOCK INTERVIEW', [
    'You’re doing mock interviews. A boy from the newspaper club’s got a tape recorder, and he’s shaking a bit.',
    'reporter: A-And who would you like to thank?',
    'You thank the First Goddess, the Second Goddess and the Third Goddess. You thank Emee, and Eejee, and the rain, and you’re just getting started on the people who hate you when the tape runs out.',
    'trainer: Shorter.',
    { do: { stats: { charisma: 5 } } },
  ]),
  train('cha.stage', 'charisma', 'THE WINNER’S DANCE', [
    'If you win, you have to sing and dance for the crowd afterwards. It’s the rules. You’re practicing it in front of the mirror with your class.',
    'The singing’s fine. They’ve moved you to the back for the singing, and then they’ve moved you outside.',
    'You’ve got no idea what your arms are supposed to be doing, so you do the eagle dance, which is what a wrestler does when she wins. The teacher watches it all the way through.',
    'She says you can keep it.',
    { do: { stats: { charisma: 5 }, m: { stress: -2 } } },
  ], { once: true }),
];

// ═════════════════════════ REST ═════════════════════════
const rest = (id, title, beats, extra = {}) => ({ id: `khan.rest.${id}`, pool: 'rest', cooldown: 14, card: false, title, when: PROG, beats, ...extra });
const REST = [
  rest('sofa', 'THE SOFA', [
    'Hisame-sama has a sofa in her office. You’ve told her that you’re only going to sit on it.',
    'When you wake up it’s dark, and she’s still doing her paperwork, with the lamp turned away from you. Her tracksuit jacket’s on top of you.',
    'trainer: You talk in your sleep.',
    'player: What do I say?',
    'She turns over a page.',
    'trainer: It’s in Mongolian.',
    { do: { m: { stress: -5, energy: 4 }, bond: { trainer: 3 } } },
  ], { once: true }),
  rest('boots', 'FELT AND WAX', [
    'You spend the afternoon mending your boots. You’ve got an awl, and waxed thread, and wrestling on the radio.',
    'You’ve had them since Mörön, and the left one’s worn right through. You put a new sole on it, and you rub the wax in with your thumbs until they shine.',
    'You haven’t thought about anybody for three hours.',
    { do: { m: { stress: -6 }, mood: 1 } },
  ]),
  rest('still', 'LYING DOWN', [
    'Hisame-sama’s told you to lie down and do nothing. You lie down, and you look at the ceiling.',
    'Your feet are still running. You can see the blanket moving.',
    'You try counting goats. You get to two hundred and nine, and then you start to worry about where they’re all going to sleep.',
    { do: { m: { stress: -2, energy: 3 } } },
  ]),
  rest('bath', 'THE PUBLIC BATH', [
    'There’s a public bath behind the station, and on weekday afternoons it’s you and six old women.',
    'They’ve asked you where you’re from, and if it’s true about the tents. One of them washes your back for you. Her hands are really rough, and she doesn’t ask first.',
    'You stay in until your fingers wrinkle. When you get out, one of them’s bought you a bottle of coffee milk.',
    { do: { m: { stress: -7, energy: 3, money: -400 }, mood: 1 } },
  ], { when: all(PROG, { meter: 'money', gte: 1500 }) }),
  rest('infield', 'THE INFIELD', [
    'If you lie flat in the long grass in the middle of the track, you can’t be seen from the rail.',
    'You can hear them going around you. You can tell who it is by the feet, and today you don’t have to do anything about it.',
    'You’ve got a bag of dried curds and the sun on your stomach. You eat all of them.',
    { do: { m: { stress: -5, energy: 3 } } },
  ], { when: all(PROG, { turn: { gte: 6, lte: 20 } }) }),
  rest('phone', 'MORNING IN MÖRÖN', [
    'You sit by the phone in the hall in your socks. It’s three hours until Emee gets to the wool shop to ring you, but you like to be early.',
    'The girls go past with their towels. One of them steps over your legs, and one of them goes back and takes the other stairs.',
    'When it rings you’ve got the receiver up before the first ring’s finished.',
    'emee: Are you eating?',
    'player: Yes, Emee!',
    'emee: What?',
    'You tell her what, and it takes ten minutes, because she wants to know who cooked it.',
    { do: { m: { stress: -5 }, bond: { emee: 1 } } },
  ], { cooldown: 20 }),
];

// ═════════════════════════ SPENDING TIME WITH THEM ═════════════════════════
const soc = (who, id, title, when, beats, extra = {}) => ({ id: `khan.y1.${who === 'rosebud' ? 'rose' : 'sun'}.s.${id}`, pool: `social:${who}`, once: true, card: false, title, when, beats, ...extra });
const SOCIAL = [
  soc('rosebud', 'umbrella', 'THE BUS STOP', all(R_ON, { rivalry: 'rosebud', lt: 28 }), [
    'It’s pouring. You’re at the bus stop without an umbrella, and Rosebud’s there with one.',
    'She thinks about it. Then she holds it over you, too.',
    'rosebud: You’ll catch a cold.',
    'player: I’m from Mongolia!',
    'rosebud: Do they not have colds?',
    'Her sleeve’s getting wet on the other side, because she’s giving you more than half.',
    'She tells you about a dog she used to have. You like her so much, and you can’t do this if you like her this much, so you get off two stops early and walk.',
    { do: { bond: { rosebud: 4 }, m: { heresy: 2, stress: -3 } } },
  ]),
  soc('rosebud', 'tell', 'WHY DON’T YOU', all(R_ON), [
    'rosebud: Can I ask you something?',
    'She’s sat down opposite you. You’ve still got your spoon in your mouth.',
    'rosebud: Why don’t you just tell people that they’re good? Has that ever worked?',
    'player: I tried it! I was polite to a girl for one summer!',
    'rosebud: And?',
    'player: She came twenty-third!',
    'Rosebud thinks about it.',
    'rosebud: Was she happy?',
    'You’ve never thought to ask. You tell her that it’s got nothing to do with it.',
    { do: { bond: { rosebud: 3 }, m: { heresy: 2 }, stats: { charisma: 2 } } },
  ]),
  soc('rosebud', 'friends', 'IN THE DOORWAY', all(R_ON, hate('rosebud', 24)), [
    'You’ve come to see Rosebud. There are two girls in her doorway, with their arms folded.',
    '“She’s asleep,” says the first one.',
    '“She was fine before you,” says the second one. She’s got a very wobbly voice, and she’s holding a hairbrush by the wrong end. “She was happy. She used to sing.”',
    'player: What did she use to win?',
    'They haven’t got an answer. They shut the door on you, and you hear them put a chair against it.',
    { do: { rivalry: { rosebud: 2 }, m: { standing: -1, heresy: -1 }, add: { trouble: 1 } } },
  ]),
  soc('rosebud', 'after', 'THE LIBRARY', ROSE_END('won'), [
    'Rosebud’s in the library, at a table for six. You sit down at the other end of it. You aren’t going to say anything. You only want to look at her.',
    'She turns a page, and she turns another one. Her pencil’s going up and down.',
    'She packs up her books, one at a time, and she goes and sits on the floor behind the atlases.',
    { do: { m: { stress: 2 } } },
  ]),
  soc('rosebud', 'karaoke', 'YOU CAN HAVE THE NEXT ONE', ROSE_END('lost'), [
    'Rosebud and her friends are going to karaoke, and she asks if you want to come. She really does. You check behind you.',
    'She can’t sing at all, and she does six songs. Her friends hold up napkins with scores on them, and she’s delighted with a four.',
    'rosebud: Do you want the next one?',
    { choice: [
      { text: 'Sing.', do: { bond: { rosebud: 5 }, m: { stress: -8, heresy: 4 }, mood: 1 }, then: ['You sing. The glasses hum on the table. When you’ve finished, they’re all holding up tens, and one of them’s crying.', 'You don’t think about her legs until you’re on the train.'] },
      { text: 'Go home.', do: { m: { heresy: -2, stress: 2 } }, then: ['You’ve got to be up at five. You can hear them from the street.'] },
    ] },
  ]),
  soc('sunrise', 'arm', 'BEST OF THREE', all(S_ON, { rivalry: 'sunrise', lt: 34 }), [
    'sunrise: Um. Arm wrestling? If I win, you leave me alone for a day.',
    'player: And if I win?',
    'sunrise: You won’t. Sorry.',
    'She wins the first one so fast that you knock over the salt. You win the second one, because you’ve licked your palm.',
    'sunrise: That’s disgusting!',
    'player: Yes!',
    'She wipes her hand down your del. She’s grinning, and she’s got a chipped tooth, and she’d make such a good friend for somebody.',
    { do: { bond: { sunrise: 4 }, stats: { strength: 2 }, m: { heresy: 1, stress: -3 } } },
  ]),
  soc('sunrise', 'cat', 'BEHIND THE BINS', all(S_ON), [
    'Praetor is crouching behind the bins with a can of tuna. There’s a cat. It’s got one ear, and it’s eating off her fingers.',
    'She’s talking to it in a baby voice.',
    'She sees you.',
    'sunrise: Please go away. You’ll scare her.',
    'player: What’s its name?',
    'sunrise: …Princess.',
    { if: sunTired({ gte: 40 }), then: [
      'The cat scratches her, just playing. Praetor snatches her hand back and holds it against her chest, and she’s gone gray.',
      'She pushes the can over to you with her foot. She asks if you’d mind doing it.',
    ], else: [
      'You sit down. Princess climbs into Praetor’s hood and goes to sleep there, and Praetor can’t move for an hour.',
    ] },
    { do: { bond: { sunrise: 5 }, m: { stress: -4 } } },
  ]),
  soc('sunrise', 'four', 'FOUR OF THEM', all(S_ON, { bond: 'sunrise', gte: 5 }), [
    'sunrise: The first one was scared of me. The second one wanted to fix me. She had a book.',
    'player: And the third?',
    'sunrise: She lasted for a week. The fourth one was nice, actually. I liked her.',
    'She’s peeling the label off her bottle.',
    'sunrise: I came in one day, and she’d gone, and she’d left her mug.',
    'player: I’m not going to leave!',
    'sunrise: No. I bet you’re not.',
    { do: { bond: { sunrise: 3 }, rivalry: { sunrise: 1 } } },
  ]),
  soc('sunrise', 'polite', 'EXCUSE ME', SUN_END('won'), [
    'Praetor is at the third tap from the left. You go and stand behind her.',
    'sunrise: Excuse me.',
    'She steps to one side so that you can get by. There’s a first-year with her, holding her towel, and the first-year asks who that was. She isn’t careful with you anymore, or shy.',
    'sunrise: That’s somebody I used to train with.',
    { do: { m: { stress: 2 } } },
  ]),
  soc('sunrise', 'corn', 'CORN SOUP', SUN_END('lost'), [
    'sunrise: Khan! Can you hold this? Please?',
    'She’s got you holding one side of the vending machine while she rocks the other. You get two corn soups and somebody’s umbrella.',
    'She tells you that she’s thinking of training kids after she graduates. She thinks she’d be good with the ones who are scared of themselves.',
    'You think so, too. You drink your soup, and you try to be sad about it.',
    { do: { bond: { sunrise: 4 }, m: { stress: -6, heresy: 2 }, mood: 1 } },
  ]),
];

// ═════════════════════════ IDLE LINES ═════════════════════════
// Not once she's won: Rosebud doesn't speak to you then, and Praetor isn't shy anymore.
const unlessWon = (end, ...lines) => lines.map((text) => ({ when: not(end('won')), text }));
const CHATTER = {
  rosebud: [
    ...unlessWon(ROSE_END,
      'Rosebud says good morning to you, and then she looks annoyed with herself.',
      'Rosebud’s got a photograph of her mother in her pencil case. They’re both holding up two fingers in it.',
      'You ask Rosebud what she’d do if she won. She says she’d ring home. Then she says she doesn’t know what she’d tell them.',
      'Rosebud lets a first-year go ahead of her in the lunch line, and then another one. You count them. It’s nine.',
      'Rosebud asks you if you’ve got any friends. She isn’t trying to be mean. She’d honestly like to know.'),
    { when: hate('rosebud', 20), text: 'Rosebud’s changed seats in the canteen, so that she’s got the wall behind her.' },
    { when: hate('rosebud', 30), text: 'Rosebud tells you to go to hell in front of a teacher. The teacher’s so surprised that she forgets to say anything.' },
    { when: roseTired({ gte: 40 }), text: 'Rosebud’s chewing the skin at the side of her thumb. She’s got a plaster on the other thumb already.' },
    { when: roseTired({ gte: 60 }), text: 'You say Rosebud’s name, and she stands up. You hadn’t asked her to.' },
    { when: ROSE_END('won'), text: 'Rosebud sees you, and she turns around and goes back into the room she just came out of.' },
    { when: ROSE_END('won'), text: 'There’s a new cup in the cabinet with Rosebud’s name on it. She’s asked them to put it on the bottom shelf.' },
    { when: ROSE_END('lost'), text: 'Rosebud’s joined the brass band. She plays the triangle, and she’s really happy with it.' },
  ],
  sunrise: [
    ...unlessWon(SUN_END,
      'Praetor asks if you want to die. She’s really worried about it. You tell her no, and that you’re looking forward to Tuesday.',
      'Praetor tries to peel a boiled egg, and it goes everywhere. She looks around to see if anyone saw.',
      'Praetor has written PLEASE DON’T COME IN on her door. You knock. She’s written it on the inside, too, for when it’s open.',
      'You tell Praetor that she’s got beautiful calves. She goes red and walks into a bin. The bin’s ruined.',
      'Praetor is teaching a first-year how to throw a punch. She won’t show her. She only tells her, with her hands in her pockets.'),
    { when: hate('sunrise', 20), text: 'Praetor has drawn you on the punching bag. It’s quite a good likeness. She’s got your eyebrows.' },
    { when: hate('sunrise', 34), text: 'Praetor can’t sit in the same room as you. She’s tried it, and her leg starts going, and then the table does.' },
    { when: sunTired({ gte: 40 }), text: 'Praetor puts her cup down very gently. She checks that it isn’t broken.' },
    { when: sunTired({ gte: 60 }), text: 'Praetor has moved her chair, so that there isn’t anyone within reach of it.' },
    { when: SUN_END('won'), text: 'Praetor nods to you in the corridor, like you’d nod to a teacher.' },
    { when: SUN_END('won'), text: 'They’ve put up a poster of Praetor by the gate. Somebody’s asked her to sign it, and she’s written “Best wishes.”' },
    { when: SUN_END('lost'), text: 'Praetor has named the vending machine after you. She says it’s because it takes your money and gives you nothing.' },
  ],
};

export default {
  push: { rosebud: PUSH_ROSEBUD, sunrise: PUSH_SUNRISE },
  raceday: RACEDAY,
  events: [...JANUARY, ...ROSEBUD, ...SUNRISE, ...YEARS, ...TRAINING, ...REST, ...SOCIAL],
  chatter: CHATTER,
  // Broken, they aren't there to sit with.
  socialGate: {
    rosebud: { req: not(ROSE_END('broke')), reason: 'She’s gone home.' },
    sunrise: { req: not(SUN_END('broke')), reason: 'She won’t sit with anyone now.' },
  },
};
