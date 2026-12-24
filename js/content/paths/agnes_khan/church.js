// The church in Fuchū (docs/khan/BRIEF.md §6 C): a tin roof, a stove, nine old women and one tired
// priestess. It's the healthiest part of Khan's faith.
//
//   khan.church.found     Early February 2002: churchFound, meets the priestess
//   CHURCH                the lines rites.js plays: open · pray · work · offer · preach · heard · unheard · vigil
//   church:pray|work|offer|preach, vigil   longer scenes, once each, played inside those
//   social:priestess, evening:priestess    khan.church.p.* / khan.church.pe.*
//   khan.church.typhoon   Early October 2002 · khan.church.incense  early 2004 (one of the nine dies)
//
// Flags set here: churchFound · chu_stopped ('vigil' | 'milk', the priestess put a stop to it, once) ·
//   chu_rite (she's heard the legend of the rite) · chu_knows ('told' | 'lied' | 'asked': the girl in the
//   back row) · chu_named (she told them a goddess's name).
//
// Eejee doesn't come in. They stay by the door with the shoes. Khan is never the one who lights the stove.
// (Neither is explained anywhere.) On the steppe in 2005 there's no church, so every line has a home: F()
// is Fuchū, S() is a hill near Mörön.
import { after, before, between, target, addStrain } from './mech.js';

const STEPPE = { flag: 'kHome', eq: 'steppe' };
const JP = { not: STEPPE };
const DORM = { phase: 'program' };
// She sleeps at the church (thrown out of Tracen, or hailed nobody).
const LIVES = { any: [{ flag: 'kHome', eq: 'church' }, { all: [{ flag: 'expelled' }, { notFlag: 'kHome' }] }] };
const VISITS = { not: LIVES };
const TARGET = { fn: (ctx) => !!target(ctx.game) };
const BROKE = { any: [{ flag: 'oathBroken' }, { flag: 'rosebudEnd', eq: 'broke' }] };
// It was her legs that went (the first time Caviar breaks, it isn't).
const LEGS = { all: [BROKE, { not: { all: [{ flag: 'oath', eq: 'caviar' }, { flag: 'oathBroken', eq: 1 }] } }] };
const COLD = { month: { in: [12, 1, 2] } };
const HOT = { month: { in: [7, 8] } };
const FIRE = { month: { in: [10, 11, 12, 1, 2, 3, 4] } }; // the months the stove's lit
const LUFT = { all: [DORM, { notFlag: 'dormD' }, { met: 'luft' }, { notFlag: 'luftShutOut' }, { not: { all: [{ flag: 'luftHurt' }, between([2003, 16], [2003, 22])] } }] };

const F = (text, when = null) => ({ when: when ? { all: [JP, when] } : JP, text });
const S = (text, when = null) => ({ when: when ? { all: [STEPPE, when] } : STEPPE, text });

// ═════════════════════════ THE LINES (rites.js) ═════════════════════════
export const CHURCH = {
  open: [
    F('The stove’s going. Four of the old women are asleep on the benches, and the other five are playing cards for matches.', FIRE),
    F(['The door sticks. You kick it at the bottom, the way you were shown, and nine old women say hello to you one after another, because they don’t all hear it at the same time.']),
    F(['You leave your boots on the shelf by the door, next to a row of small black shoes.', 'eejee: ...', 'Eejee stays there. They like to look after the shoes.']),
    F('Somebody’s made soup. You’ve got a bowl of it in your hands before you’ve said a word.'),
    F(['The priestess is asleep sitting up, with a hymn book open on her knees. You take your boots off very, very slowly.', 'priestess: I wasn’t asleep. Have you eaten?']),
    F(['The priestess is up the ladder with a hammer.', 'priestess: There’s a new one. Come and look. It’s a big one.', 'You can see a cloud through it.']),
    F('It’s the day when the men from the bridge come in for a wash, so you wait in the alley until the last of them’s done. He’s wet his hair down for the goddesses, and it’s got a parting in it.'),
    F(['pilgrim: Here she is! Shut the door, dear, you’ll let the warm out.', 'You shut the door. You like being told to shut a door.'], FIRE),
    F('There are two children in here from next door, eating biscuits under the front bench. They look at you and put the lid back on the tin.'),
    F('It’s raining, and there are seven buckets on the floor. You could walk between them with your eyes shut by now.', { month: { in: [5, 6, 7, 9, 10] } }),
    F('The alley hasn’t been cleared, so you do it yourself, with a dustpan. There’s snow on the tin roof as thick as a mattress, and it’s warm underneath.', COLD),
    F('It’s thirty-five degrees outside, and a good deal more than that under a tin roof. The old women have their feet in buckets. So does the priestess. There’s a bucket for you.', HOT),
    F('It’s nearly New Year, so the three goddesses are down off their stands and having a bath in the sink. The priestess hands you a toothbrush.', { turn: { gte: 22 } }),
    F('They’ve cut your race out of the newspaper and pinned it up next to the oil bill. You can’t see your face in the picture. Someone’s drawn an arrow.', { wins: 'any', gte: 1 }),
    F('You say hello, and all of them look up and smile. You’d gotten out of the habit of that.', { flag: 'trouble', gte: 30 }),
    F('You don’t have far to come. You roll up your bedding, wash your face in the church sink, and you’re at church.', LIVES),
    F('You’ve swept the step before the first of them gets here. She looks it over and tells you that you’ve missed a bit.', LIVES),
    F(['pilgrim: You look thin.', 'She says it to you each time. She said it the day after New Year, when you couldn’t buckle your belt.'], { all: [VISITS, between([2003, 0], [2004, 0])] }),
    S('The nearest church is two days away in a van. You’ve got a hill, with a pile of stones on top of it that’s older than anyone. You go around it three times and put another one on.'),
    S('You climb the hill with the three goddesses inside your coat, and you stand them up out of the wind.'),
    S('It’s Sunday, so the neighbors have come. That’s eleven people and a truck.'),
    S('The wind’s so strong on the hill today that you have to do it lying down.'),
  ],

  pray: [
    F(['You get down between two of the old women and start. You’re a line ahead of them, and you’re three times as loud, and they have to hurry.', 'By the third verse they’ve given up on the tune, and all of them are yelling it with you.', 'pilgrim: Oh, that was lively!']),
    F(['The rain’s so loud on the tin that you can’t hear yourself. You scream the entire litany at the top of your lungs, and for the first time in your life you’re not too loud for the room.', 'Then it stops, all at once, and everyone in the church hears the end of what you’ve asked for about Zugzwang König’s bowels.'], { month: { in: [5, 6, 7, 9, 10] } }),
    F(['You take the Second today. You ask her for Emee’s hip, and for the goats, and for a letter.', 'Then you ask her not to let anyone die this winter. You don’t shout that one.'], { month: { in: [10, 11, 12, 1, 2] } }),
    F(['You kneel down in front of the First.', 'player: I am not afraid of anything! But make me brave, in case!', 'pilgrim: I’ve got the dentist on Thursday.', 'player: And make HER brave! On THURSDAY!', 'pilgrim: It’s at ten.', 'player: At TEN!']),
    F(['You do your bows to the Third, all the way down with your forehead on the boards and all the way up again, until there’s sweat in your eyes.', 'The woman with the bad hip’s doing hers next to you with one finger. It goes down, and it comes up.', 'You ask the priestess about it. She says it counts.']),
    F(['pilgrim: And please look after my son, because his wife’s leaving him.', 'player: AND GIVE HER BOILS! ON HER BACKSIDE, WHERE SHE CANNOT REACH THEM!', 'pilgrim: Oh, no, dear! She’s lovely! It’s him!', 'You take it back, and you redirect the boils.']),
    F(['Nothing much happens today. You kneel, and you say it. The sun comes in at the window and gets as far as your hands.', 'It’s very nice.']),
    F(['You close your eyes to pray, and when you open them again it’s dark out. You’ve got a cardigan over you that smells of mothballs, and somebody’s put a cushion under your cheek.', 'priestess: Leave it on. It’s cold, and she’s got another one.'], { all: [{ meter: 'energy', lt: 55 }, FIRE] }),
    F(['You pray for your rival, the same as you do each day. You ask them to make her hate you.', 'pilgrim: Is she sick, your friend?', 'You didn’t know you’d said her name out loud.', 'player: She is not my friend!', 'pilgrim: Well, I’ve asked for her as well now.'], TARGET),
    F(['You tell the goddesses what you did this week. You’ve always done it out loud.', 'It sounds different in here. The woman in front of you has stopped moving her beads, and her back’s gone stiff.', 'You do the rest of it in Mongolian.'], { flag: 'cruelties', gte: 1 }),
    F(['You pray for her legs. You know the names of all the bones now. The nurse has a chart.', 'You go through them one at a time, from the hip down.', 'Someone puts a cup of tea next to your knee. It’s stone cold when you get to it.'], LEGS),
    F(['You open your mouth, and the words aren’t there. You’ve said them at five o’clock each morning since you were six, and you’re kneeling there like a cow.', 'pilgrim: “Keep us warm,”', 'player: …“and keep us fed.”', 'pilgrim: “Keep the door open,”', 'player: “And the wolf out.”', 'She does half, and you do half. It’s not a very holy one. It’s the one they teach to babies.'], { meter: 'heresy', gte: 45 }),
    F(['There’s a box where people put names on slips of paper, and the priestess reads them out. There’s a cousin with shingles, and a cat, and an exam.', 'priestess: “For the loud girl, that she gets some rest.”', 'Nobody looks at you. They’re not very good at it.', 'player: I am PERFECTLY well rested!'], { any: [{ flag: 'trouble', gte: 20 }, { meter: 'stress', gte: 50 }] }),
    F(['You thank them for her. It takes you forty minutes, and you do her nose twice.', 'pilgrim: Is she pretty?', 'player: She is REVOLTING! She’s the most beautiful thing that has ever walked on this earth!', 'pilgrim: Bring her along, then. We’ve got soup.'], { any: [{ rstage: 'luft', gte: 3 }, { rstage: 'zange', gte: 3 }] }),
    F(['There’s a mosquito on the Third’s cheek. You don’t know if you’re allowed to hit it.', 'player: Forgive me, Lady!', 'She rocks. She goes right over, and you catch her by the neck an inch off the floor. Nine old women have stopped breathing.', 'priestess: She’s been dropped before.'], HOT),
    F(['It’s five in the morning, and you’ve got the church to yourself. You keep it down, because the woman across the alley’s got a new baby.', 'You’ve gotten rather good at keeping it down. You can hear the pipes, and the first train, and all of the words.'], LIVES),
    S(['You kneel in the stones and let them have it. There’s no roof and no wall and nobody to wake. It goes out over the valley, and a second later it comes back, and it sounds as if there’s another one of you over there, agreeing.']),
    S(['Emee does hers standing up, with her stick. It takes her about as long as a sneeze.', 'player: That was four WORDS!', 'emee: She’s busy.']),
    S(['You pray for all of them in Tokyo, by name. You do the nine old women, and the priestess, and the roof.', 'You do your rival last. It’s six thousand steps from here to the road, and you don’t suppose she can feel it.']),
    S(['It’s so cold that the prayer freezes on your scarf. You have to crack it to get your chin out.', 'You laugh, and that freezes, too.'], COLD),
  ],

  work: [
    F(['You’re on the roof with a bucket of tar and a mouthful of nails.', 'priestess: (from below) Don’t stand on the green part!', 'You’re standing on the green part.', 'Your leg goes through up to the thigh. From the shriek, you’ve come out over the card table.', 'They give you a bun and a Band-Aid, and you mend that one as well.']),
    F(['It’s Thursday, so it’s rice balls. You salt your hands and sing. The old women make a hundred small neat ones, and you make eleven the size of a baby’s head.', 'priestess: Smaller, Khan. They’ve got to go around.', 'You take one apart and make it into six. You’ve never been so careful with anything.']),
    F(['You take the rice balls down to the men under the bridge. They live there in blue tarpaulins, and one of them’s got tomatoes growing in a bathtub.', 'He asks you if there’s going to be a sermon.', 'player: There is!', 'He says all right, but he’d like to eat first. So you sit on a crate and wait until he’s finished, and then he puts his hands on his knees and listens to all of it.', 'He tells you it was good, but you should slow down in the middle. He used to teach.']),
    F(['The kerosene’s come. You carry the cans in from the alley, two in each hand.', 'You put them down inside the door, and one of the old women takes them from there. You’ve told them that you don’t know how the stove works.', 'They’ve never offered to show you.'], FIRE),
    F(['The one with the bad hip lives on the fourth floor, and there’s no elevator. You carry ten kilos of rice up for her. Then you go back down and carry her up.', 'player: You weigh NOTHING! The rice was heavier!', 'pilgrim: You ought to have seen me in 1950.', 'She gives you a hundred yen, and a candy that’s been in her purse so long it’s got a comb stuck to it. You eat it. You leave the comb.']),
    F(['The drain’s blocked, and you’ve got your arm down it as far as the shoulder.', 'You bring it up a handful at a time. There’s hair, and there’s gray fat, and there’s half a set of teeth.', 'player: WHOSE ARE THESE?!', 'pilgrim: Oh! I’ve been looking all over for those!', 'You make her let you boil them first.']),
    F(['The hymn books are falling to bits, so you sit with a roll of tape and put them back together.', 'People have written in them. There are names, and a recipe for eggplant, and in the back of one, in pencil, “I’m so bored,” from 1958.', 'You tape that page in extra firmly.']),
    F(['You’ve been given the two children from next door for an hour. You’re telling them about the hell with the teeth.', 'priestess: Khan. Less hell.', 'player: But that’s the good part!', 'priestess: Tell them what she does when she gets there.', 'You’d forgotten there was a bit after that. She goes down and gets everyone out. The boy wants to know if they get to keep the teeth.']),
    F(['You take the deaf one to the clinic. They’ve called number seventeen three times, very politely, and she’s reading a magazine.', 'player: SEVENTEEN! THEY ARE READY FOR YOU!', 'All of the waiting room stands up.', 'pilgrim: There’s no need to shout, dear.'], before(2004, 1)),
    F(['There’s a strip of dirt behind the church about as wide as a coffin, and you’ve been put in charge of the radishes.', 'You talk to them, like you’re supposed to. You tell them what’ll happen if they don’t come up.', 'They come up. They’re all bent double.', 'priestess: What did you SAY to them?']),
    F(['The First needs painting. The priestess gives you a brush with about six hairs in it and shows you the hem.', 'You hold your breath and do the hem. You do each fold. It takes you two hours, and there’s red on your chin.', 'priestess: I didn’t know you could do that.', 'player: Paint?', 'priestess: Be quiet for that long.']),
    F(['It’s bingo tonight, and you’ve been asked to call the numbers.', 'player: TWENTY-TWO! THE NUMBER OF THE HELLS YOU HAVE EARNED!', 'priestess: Just the numbers, Khan.', 'player: SIXTY-ONE! …Which is only a number!', 'pilgrim: Bingo.', 'player: LIAR! Show me!', 'She’s got bingo. She’s won a tin of peaches, and you carry it home for her to make up for it.']),
    F(['You wash the altar cloths in the yard and hang them up, and by the time you’ve hung the last one, the first one’s frozen solid.', 'You carry them in under your arm like a stack of doors, and you stand them around the walls to thaw.'], COLD),
    F(['They’re making rice cakes for the new year, and you’ve got the big wooden hammer. An old woman turns the rice over between the blows with her bare hand. She isn’t even looking.', 'player: Take your hand away! I shall CRUSH it!', 'pilgrim: You won’t, dear. Keep going.', 'You keep going. You’ve never been so frightened in your life, and you don’t miss once.'], { turn: { in: [0, 1, 22, 23] } }),
    S(['The river’s frozen, so you go down with an ax and a sled and bring it home in blocks. The neighbors pay you to do theirs as well.', 'They pay you in flour, and a bit of money, and a hat.'], { month: { in: [11, 12, 1, 2, 3] } }),
    S(['You’re collecting dung for the fires. You’ve got a basket on your back and a fork, and you flick it over your shoulder without looking. It’s a skill.', 'A neighbor’s boy tells you they don’t have to do this in Tokyo.', 'player: They have buttons! It’s very sad!']),
    S(['It’s kidding season, and you’ve got your arm in a goat. She’s got one coming out the wrong way around, and it’s two in the morning.', 'You pull, and you pray, and you call her something you wouldn’t say in church. It comes out all at once and lands in your lap, and it doesn’t move.', 'You rub it with your scarf until it sneezes in your face.', 'The man who owns her pays you. You’d have paid him.'], { month: { in: [3, 4, 5] } }),
    S(['Somebody’s taking their camp down, and you hold up the roof ring while they pull the poles out. It’s all on the truck in an hour, the walls and the stove and the grandmother.', 'You get an envelope, and a lift home on top of the mattresses.']),
  ],

  offer: [
    F('The offering box is a biscuit tin with a slot cut into the lid. There’s a picture of a castle on it.'),
    F(['There’s already a mandarin in front of each of them, and a cigarette in front of the Third.', 'pilgrim: She looks like she’d want one.']),
    F(['The priestess sees you getting your purse out.', 'priestess: Keep your train fare.', 'player: I shall WALK!', 'priestess: It’s raining. Keep your train fare.'], VISITS),
    F('You’ve brought the good bowl, the one from your shelf. You carried it through the middle of Fuchū in both hands, and you made people get off the sidewalk.', VISITS),
    F('You give the stand a rub with your sleeve before you start. You’re not putting anything down in front of a goddess with dust on her feet.'),
    F(['There’s an old woman ahead of you, putting in five yen. She does it each time she comes, and she rubs the coin first.', 'pilgrim: It’s for luck. Give me yours.', 'She rubs yours, too.']),
    F('You kneel down and tell them what it cost you. They like to know what a thing cost.'),
    F(['Somebody goes by behind you with a tray of rice balls, on her way to the bridge.', 'pilgrim: That’s you, that is! That’s last week’s tin!', 'You look at the tray until it’s out of the door. You hadn’t thought of it as being anything.'], { flag: 'church_offer', gte: 2 }),
    F(['eejee: ..!', 'You can see them from here, all the way back by the shoes. They always perk up when you get your purse out.']),
    F('It’s prize money. You’ve still got it in the envelope with the crest on, and you’ve got the bow they gave you, and you put that down as well.', { wins: 'any', gte: 1 }),
    F('There’s a brown thumbprint on the rim of the bowl from the last time. You wipe it off with your sleeve.', { all: [{ flag: 'blood', gte: 1 }, { notFlag: 'chu_stopped' }] }),
    F('Your fingers are so cold that the coins stick to them. You have to breathe on your hand before you can let go.', COLD),
    S('You put it down on the flat stone, on the side that faces the sun, and you hold on to it so that it doesn’t blow into China.'),
    S(['The goats have eaten what you left here yesterday. They’ve eaten the bowl of rice, and the ribbon, and some of the paper.', 'You suppose the goddesses let them.']),
    S('You flick the milk up at the sky with your finger, the way Emee does it. Most of it comes back down on your face.'),
  ],

  preach: [
    F(['It’s half past five, and everyone’s coming home. You get up on a milk crate in front of the station.', 'player: YOU ARE ALL GOING TO DIE!', 'It’s a strong opening. You’ve been working on it.', 'player: And when you do, she will ask you what you did with your LEGS!']),
    F(['You set up on the shopping street, next to the fishmonger. He’s got a very good pair of lungs himself.', 'He yells mackerel. You yell damnation. He yells three for five hundred, and you yell that the Third Goddess sees into their hearts, and it goes on like that until neither of you has any voice left.', 'He gives you a mackerel. Now you’ve got the street to yourself.']),
    F(['The last race is over at the racecourse, and the men are coming out through the gate, dropping their tickets.', 'player: You have lost EVERYTHING! GOOD! NOW you’ll listen to me!', 'They’ve got nowhere to be, and they can’t afford the train.']),
    F(['The barrier comes down at the level crossing. That’s ninety seconds, with forty people on each side of it who can’t go anywhere.', 'You’ve got it timed. You do the First during the bells, the Second while the train goes by, which nobody hears, and the Third as the barrier goes up.', 'player: SHE STANDS BEHIND YOU! STAND UP STRAIGHT!']),
    F(['The deaf one’s come with you, with a folding stool. She sits in the front row. She is the front row.', 'pilgrim: Speak up!', 'You’ve waited all your life for someone to say that.', 'player: THE SECOND GODDESS SAID TO THE SEA!'], before(2004, 1)),
    F(['You’ve printed a hundred leaflets, and you did them all by hand on the label maker. They say THE SECOND GODDESS KNOWS WHAT YOU DID.', 'player: Take one! Take it, sir! It’s for YOU in particular!', 'You hold it out until he takes it. You’ve got strong arms.'], { flag: 'life_labels' }),
    F(['It’s the middle of a cloudburst, and thirty people are stuck under the arcade roof with their shopping. They were hoping it would let up.', 'player: She has SENT you to me!', 'You’ve got them for as long as it rains, and you look up and ask her for a bit more.'], { month: { in: [5, 6, 7, 8, 9, 10] } }),
    F(['You do it in the park, for the old men playing shogi.', 'player: She made her sister out of EARTH! She made her out of dirt, and she loved her, and she said get UP!', 'One of them moves a piece. It’s a terrible move, and you tell him so, and then you go on.']),
    F(['You’ve been thinking about this one for years.', 'player: Nobody ever became great because she was LOVED! You love a thing, and it sits down! It gets fat! I know a girl who hated me from the bottom of her stomach, and she won the OAKS!', 'You tell them about her. You tell them how she used to look at you. You hold your hand up to show how far ahead she was.'], { any: [{ flag: 'pushes', gte: 4 }, after(2002, 8)] }),
    F(['The number 3 bus is full, and the driver’s a friend of the church. He lets you do two stops.', 'player: Hold on to your straps! And hold on to your SOULS!', 'He brakes for a cat just as you get to the abyss. It’s very effective.']),
    F(['You’ve hardly started when some girls come by in red tracksuits. You know them. One of them says your name, and it isn’t to you.', 'They cross over to the other side of the road. All of the people in front of you have turned their heads to see who you are.', 'player: …And the FIRST Goddess said!'], { all: [DORM, { flag: 'trouble', gte: 25 }] }),
    S(['There’s a market day in Mörön, and you stand up on the back of a truck, between a motorbike and a sheep.', 'player: People of Mörön! I have been to TOKYO! They have forgotten EVERYTHING there!', 'They want to know what you had to eat.']),
    S(['Four families have come up to the hill in a storm, because somebody told them there’d be singing.', 'You’d prepared an hour on obedience. You look at the children, who’ve got ice in their eyebrows, and you start with the singing.']),
    S(['The van to town has broken down, and there are fourteen people standing around it in the snow, looking at the engine.', 'player: She is testing you! And while you wait, I shall tell you WHY!']),
  ],

  heard: [
    F(['A woman puts down both of her bags. She stays to the very end, with ice cream running out of the corner of one.', 'She asks if you do weddings.']),
    F(['An old man’s taken his hat off. You didn’t see at which part, and you wish you had, because you’d do it again.', 'He comes up to you afterward and shakes your hand for a long time. He doesn’t say anything.']),
    F(['A schoolboy wants to know if there’s truly a hell for people who spit.', 'player: Yes! It is wet!', 'He swallows. He brings two of his friends to hear it, and they carry your crate for you.']),
    F(['The man at the back was laughing at you. He’s stopped. He wants to know where this church is, and whether it’s heated.', 'player: There’s a stove! And soup!', 'He writes it down on his hand.']),
    F(['There are four people, and then there are nine, and then someone’s got a child up on their shoulders so she can see. You forget your next line. You look at all their faces, and you say something about the wind, and it’s the truest thing you’ve said all day.', 'You don’t remember a word of it afterward. You’re shaking, and you’re so happy that you could bite somebody.']),
    F(['A girl in a convenience store uniform’s crying. She’s got a sister in Nagoya, and they haven’t talked in two years, and it was about a bicycle.', 'player: Then call her! Now! Here!', 'You give her your phone. It costs you nine hundred yen, and you stand there grinning with your hands over your ears, so that you won’t listen.']),
    F(['A drunk man goes down on his knees in front of you, right there on the bricks, and says that he’s sorry.', 'You tell him she knows. Then he can’t get up, so you take one arm and a lady with a stroller takes the other.']),
    F(['People know you now. A man says to his wife, “It’s the loud one,” and they sit down on the wall and get their sandwiches out.', 'They know the chorus. They come in on it with their mouths full.'], { flag: 'heard', gte: 4 }),
    F(['They wait for you when it’s over. There are six or seven of them, and they don’t want to ask you anything. They want to touch your sleeve.', 'You let them. One of them’s pressing hard enough to leave a mark.', 'eejee: ..!'], { flag: 'heard', gte: 7 }),
    S(['An old man asks you to come over and say that last bit again, slowly, to his wife. She can’t see, and she’d like to hold on to your face while you do it.', 'She’s got very cold hands. She nods at each word.']),
    S(['They sing it back at you, all four parts, and they know a verse that you’ve never heard. Someone’s grandmother had it from hers.', 'You make them do it six times until you’ve got it.']),
    S(['They go on standing there after you’ve finished. Somebody gives you a piece of dried curd, and then they all do, until your pockets are full.', 'It’s how people pay a singer out here. You did do quite a lot of singing.']),
  ],

  unheard: [
    F(['A man turns his radio up. It’s a quiz. You turn yourself up, and he turns it up again.', 'The answer’s Portugal. The entire street knows that now.']),
    F(['A policeman gets off his bicycle and asks if you’ve got a permit.', 'player: My permit is from HEAVEN!', 'He says it’s got to be from the city office. They’re open until four.']),
    F(['A lady puts a hundred yen in your hand and tells you to get yourself something hot.', 'player: I am not begging! I am SAVING you!', 'She says of course you are, and she pats you. You buy a can of corn soup with it. It’s very good, and you’re furious.']),
    F(['A dog sits down in front of you, and he listens to it from beginning to end. He’s the only one who does.', 'You bless him. His owner picks him up.']),
    F(['There’s a girl on the same corner, handing out packets of tissues with an ad for loans on them. She’s been here since eight, and nobody’ll look at her, either.', 'You give her a leaflet, and she gives you nine packets of tissues. She says you’ve got a nice voice, but she had her headphones in.']),
    F(['People are laughing, and it’s in the wrong places. You turn around. There’s a small boy behind you doing your arms.', 'He’s rather good. You’d never noticed that you did that with your chin.']),
    F(['It’s an egg. You don’t see who threw it. It hits you on the collarbone and goes down inside your shirt.', 'You finish the verse. You’ve got yolk in your belt. What a waste of a good egg.'], { any: [{ flag: 'trouble', gte: 15 }, after(2003, 0)] }),
    F(['Somebody looks at her watch, and then they all do, and it turns out that they’ve got somewhere to be.', 'You do the ending for the lamppost. You’re not going to stop in the middle. It’s rude to the goddesses.']),
    F(['A man in a tie stops. You’ve got him. You can see it going in.', 'Then he asks if you know the way to the tax office. You do, as it happens. You walk him there, and you do the Third on the way, but he’s in a hurry.']),
    F(['You get to the part about love, and your voice cracks right down the middle. It comes out like a goat.', 'Somebody’s child laughs. You laugh as well, in the end, but you can’t get back up to where you were.']),
    S(['They listen politely. They pass you a bowl of tea. An old woman asks if you’re Emee’s girl. Then they all want to hear about her hip, and you never do get back to the goddesses.']),
    S(['Somebody’s dog starts to howl along with you. He’s got the stronger voice, and in the end you stop and let him finish.', 'It gets a bigger laugh than anything you’d planned.']),
    S(['The wind takes it. You can see them watching your mouth, and holding on to their hats, and nodding when they think you’ve got to the end of something.']),
  ],

  vigil: [
    F(['You do it up on the roof of Dormitory B, with your coat on and your rosary around your fist.', 'At one, the last train goes by. At two, there’s nothing at all but the light on top of the racecourse, going on and off. You’ve got the prayers for the hours, and you’ve got the ones in between that you made up yourself.', 'Around four you can’t feel your lips anymore, and what you’re saying’s mostly spit. You keep your place by counting knots.', 'Then a bird starts, and then all of them do, and the sky goes gray behind the hospital. You did it! You’re so tired that you laugh at the stairs.'], { all: [DORM, { notFlag: 'dormD' }, FIRE] }),
    F(['You keep it in your own room, on the boards in front of the shelf. You do it in a hum, so low that you can only feel it in your teeth, because she’s asleep four feet away with her ears flat.', 'Around three she says something in German, very clearly, and rolls over. She’s got a crease down her cheek from the pillow.', 'You put in a word for her. You put in quite a few.', 'You make it to five. You take the drum down off its nail, and you look at her, and you hang it back up and go and do it outside.'], LUFT),
    F(['The church is yours for the night. The priestess leaves you the key and a thermos, and she’s written EAT on a bag of rice crackers.', 'The stove goes out at two. The matches are on the shelf, in a saucer.', 'It gets very cold. You take the cloth off the altar and get in underneath it, and you ask to be excused.', 'You do the names of all the stars you know, and then the hells, and then all of your classmates and which hells they’re for. When the window goes gray, there’s frost on the inside of it, and you’ve still got all your toes.'], { all: [VISITS, COLD] }),
    F(['Your head drops at midnight, and again at half past. You stand up. You do it on one leg, and you give the bad knee the first turn.', 'player: “She did not sleep, and she did not sit, and she said to her sister, I am STILL HERE!”', 'You slap your own face on the good lines. You sing the ones with a tune.', 'At four in the morning you’re still upright, on the left leg, with your eyes streaming. The Third had better have seen that.']),
    F(['Eejee stays up with you. They don’t get tired.', 'You go through it all together, the long ones and the short ones. Somewhere after three it gets so cozy that you put your head down on their shoulder.', 'You hit the floor with your ear. They haven’t got a shoulder.', 'eejee: ..?', 'player: I was RESTING! It was a rest!', 'There’s a lump there in the morning, and the two of you are very proud of it.'], VISITS),
    F(['You take the vigil in the alley outside the church, since it’s a fine night. The paperboy comes through at ten to four on his bicycle.', 'The first time he saw you, he rode into a wall. Now he rings his bell, and you raise one hand, and he puts a newspaper down next to you on the step.', 'You don’t read it. You sit on it. Your behind’s been wet since midnight.', 'You’ve prayed for him so often by now that you’d be upset if he moved.']),
    F(['Tonight you’re doing names. You do Emee, and each goat, and the cousins. You do the old women and the priestess, and the cook in Shin-Ōkubo. You do Hisame-sama, and her knees.', 'Then you do the ones who hate you. You’ve kept a list, so that you don’t leave anyone out.', 'It used to take you a few minutes. It’s after four when you get to the end of it.', 'You’re hoarse, and there’s a noise in your ears like a kettle. You say amen to it, and you go and wash.'], { all: [{ flag: 'pushes', gte: 8 }, { seen: 'khan.life.out.shinokubo' }] }),
    F(['It’s raining, so there’s a job to go with it. Each bucket in the church has to be emptied when it’s full, and there are seven of them, and they fill up at different speeds.', 'You get it worked out by one in the morning. It’s two verses and the small one, five verses and the blue one. You run between them in your socks.', 'player: “And the WATER came UP!” …Yes! I am coming! I can see you!', 'The priestess finds you at dawn, soaked to the knees and beaming. You haven’t spilled any, and you got all the way through the flood.'], { month: { in: [5, 6, 7, 9, 10] } }),
    F(['It’s your second in a short while, and it doesn’t go like the first one did.', 'Your hands look like they belong to somebody else. You watch them hold the beads. There’s a taste in your mouth like a coin, and it won’t go, and you’ve bitten your tongue, and you don’t remember when.', 'At four in the morning the Second turns her head. You know that she didn’t. You look at her until your eyes burn, and she doesn’t do it again.', 'You finish. You’re sick on the way home, but there’s nothing in there, so it’s only noise.'], { all: [VISITS, { flag: 'vigilRun', eq: 2 }] }),
    F(['The nights are so short in the summer that it almost feels like cheating. You’ve hardly gotten going when there’s a line of pink over the roofs.', 'You do an extra hour, to be fair to them. The sweat’s running down inside your collar, and there’s a frog somewhere that knows only one word.', 'By six you’re kneeling in full sun with your eyes shut, and it’s all gone red in there. It’s lovely. You could stay like that forever.', 'An old woman steps over you to get to the broom.'], { month: { in: [6, 7] } }),
    F(['You live here now, so nobody has to leave you a key. You wait until the last of them’s gone home and you lock up.', 'It’s a different church at night. It ticks. It smells of soup and mothballs and wet coats, and you kneel in the middle of it, in the worn part.', 'You don’t get through very many prayers. You keep stopping to listen to it.', 'When it gets light, you put the kettle on for them. You’re not even that tired.'], LIVES),
    S(['You take a sheepskin up to the stones, and you sit out the night. There’s no lamp for thirty kilometers. There are so many stars that it’s hard to pick one to pray at.', 'The dogs come up to see what you’re doing, and they lie down on your feet. You do the long prayers. Your breath’s frozen your scarf to your chin.', 'Something walks around the hill at about three. The dogs lift their heads. You go up a bit in volume, and it leaves.', 'In the morning Emee’s standing at the bottom with a bowl of tea. She doesn’t say anything. She waits until you’ve drunk it.']),
    S(['You stay up with the goats in the pen, since there’s snow coming and somebody’s got to. It counts. You’ve decided that it counts.', 'You do the hours, out loud, and after a while they stop looking up. They’re packed around you so tight that you couldn’t fall over if you tried.', 'It snows from two until five. You sing the entire time, and you dig them out as you go, first the small ones and then the rest.', 'They’re all alive. You’re not sure if that was a prayer or a night’s work, and you’re too tired to mind.'], { month: { in: [10, 11, 12, 1, 2, 3, 4] } }),
    S(['The wind drops around midnight, and it’s so still that you can hear your own eyelids. You’ve never kept a vigil that was this quiet.', 'You think about the other one, in Tokyo, the one with the tin roof. It’s an hour later there. They’ll be asleep.', 'You say their names. You find that you remember all nine pairs of shoes.', 'You’re very stiff when it gets light. You put a stone on the pile for each of them, and you go down to see about breakfast.']),
  ],
};

// ═════════════════════════ FINDING IT ═════════════════════════
const FOUND = {
  id: 'khan.church.found', at: { calYear: 2002, turn: 2 }, priority: 70,
  title: 'THREE BOXES OF INCENSE', sub: 'Fuchū · Early February 2002',
  beats: [
    'You’re out of incense. There’s one shop by the station that keeps the good kind, and the old woman ahead of you has just bought all three boxes.',
    'player: Madam! That incense is for the GODDESSES!',
    'pilgrim: What’s that, dear?',
    'player: THE GODDESSES!',
    'pilgrim: Yes. That’s who it’s for.',
    'She pats your arm and walks out with it. She’s clearly deaf, or a thief. You shall have to follow her and get it back.',
    '--',
    'It’s sleeting, and she’s slow. She goes past the pickle shop and down an alley that you’ve never noticed in two years of living here.',
    'eejee: ..!',
    'They go on ahead of you, around the corner, and they stop.',
    'At the end there’s a small building with a tin roof and one window. It looks like somewhere you’d keep a lawnmower. But somebody’s carved three Umamusume over the door, side by side, and the one in the middle has lost her nose.',
    'You know what it is. You’ve told all of Tracen that there isn’t one in this town. You’ve been praying on a roof.',
    'The old woman holds the door open with her behind. It’s warm inside. There’s a stove going, and the smell of the smoke comes out at you.',
    'You’ve got one foot on the step. The other one doesn’t come.',
    'pilgrim: In or out, dear. You’re letting the warm go.',
    'player: I am coming in! I was examining the DOOR!',
    '--',
    'There are three benches, and eight more old women in their coats, and they all turn around to look at you. The goddesses are at the front. They’re made of wood, and they’re about as tall as your arm, and each of them’s wearing a knitted scarf.',
    'A woman with her sleeves rolled up is standing on a ladder underneath a hole in the ceiling.',
    'priestess: You’re tall enough. Hold this. No, higher. Thank you.',
    'You’re not tall. You hold the bucket over your head for ten minutes while she nails something flat across the hole, and it drips down your sleeve.',
    'priestess: I look after the place. Who are you?',
    'player: Agnes Khan! Servant of the three goddesses! I have prayed to them at five o’clock each morning since I was six years old!',
    'priestess: Oh, you’re the one on the roof. We can hear you from here when the wind’s right.',
    'pilgrim: I set my clock by her!',
    'priestess: Aren’t you cold up there?',
    'You’ve never been asked that before, and you find that you don’t have an answer.',
    { prompt: 'They’re all waiting to see what you’ll do.', choice: [
      { text: 'Lead them in a prayer. Full volume.', do: { stats: { charisma: 6 }, m: { heresy: -4, stress: -8 }, bond: { priestess: 5 } },
        then: [
          'player: “AND THE FIRST SAID TO THE SECOND..!”',
          'They answer you. All nine of them know it. They’re late, and they’re out of tune, and one of them’s doing a different verse, and it fills up that little tin room until the window buzzes.',
          'You’ve only ever done it by yourself. You didn’t know that it had a second part. You have to stop in the middle, because your throat’s gone tight, and they carry on without you until you can come back in.',
        ] },
      { text: 'Kneel down, and don’t say anything.', do: { stats: { willpower: 6 }, m: { heresy: -4, stress: -10 }, bond: { priestess: 5 } },
        then: [
          'You get down on the boards in front of the Second. Someone taps you on the hip with a cushion until you lift one knee, and then the other.',
          'You’re there for a long time. You can hear cards being shuffled, and rain in the bucket, and somebody blowing her nose. You usually have to do all of the noise yourself.',
        ] },
      { text: '“What else is broken?”', do: { stats: { strength: 6 }, m: { heresy: -3, stress: -6, money: 3000 }, bond: { priestess: 8 } },
        then: [
          'priestess: Everything.',
          'She gives you the hammer. You do a bench, and a hinge, and the leg of the card table, and you sing while you do it, and they tell you that you’ve got lovely arms.',
          'priestess: Come back, if you like. I can pay a bit. It’s not much.',
        ] },
    ] },
    'It’s dark when you go. Eejee’s by the door, on the shelf where everyone leaves their shoes. They never came in.',
    'eejee: ...',
    'They’ve been looking after your boots. You thank them, and you tell them all about it on the way home.',
    'You’ve got one box of incense. She made you pay for it.',
    { do: { flags: { churchFound: true }, meet: ['priestess'] } },
  ],
};

// ═════════════════════════ PRAY ═════════════════════════
const inside = (id, pool, title, when, beats, extra = {}) => ({ id: `khan.church.${id}`, pool, once: true, title, card: false, when: when ? { all: [JP, when] } : JP, beats, ...extra });

const PRAY = [
  inside('shout', 'church:pray', 'THE NEXT TOWN', null, [
    'You’ve got your chest full and your arms out, and you’re halfway through the First.',
    'player: “AND SHE LIT THE SUN WITH HER OWN TWO HANDS, AND SHE SAID..!”',
    'priestess: Khan. They’re not in the next town.',
    'player: What?',
    'priestess: You don’t have to throw it. They’re only there.',
    'She points with her chin. The First’s about two meters away from you, in a red scarf with a dropped stitch in it.',
    { choice: [
      { text: 'Try it her way.', do: { m: { stress: -6 }, stats: { willpower: 4 } },
        then: ['You say it in the voice you’d use for “pass the salt.” It feels like going out with no pants on.', 'player: “…and she said, there. Now you can see each other.”', 'You’ve never listened to that part before. You were always busy getting to the next line.'] },
      { text: 'Louder. In case they’re busy.', do: { stats: { charisma: 4 } },
        then: ['A bit of the ceiling comes down.', 'priestess: All right.', 'She goes to get the ladder. She doesn’t seem to mind very much, and one of the old women asks you to do it again.'] },
    ] },
  ]),
  inside('candles', 'church:pray', 'THE LITTLE CANDLES', { all: [{ flag: 'church_pray', gte: 3 }, { half: 'early' }] }, [
    'There’s a tray of sand by the window, with candles in it for people who’ve died. It’s the first of the month, so everyone’s doing theirs.',
    'pilgrim: That’s my husband, and that’s my other husband. Have you got anybody, dear?',
    'player: My parents are with the goddesses!',
    'You always say it like that. It’s a good place to be, and you’ve never seen why people make a face.',
    'She doesn’t make a face. She holds out the matches.',
    { choice: [
      { text: 'Take them.', do: { m: { stress: 5, heresy: -3 }, stats: { willpower: 5 } },
        then: [
          'You light incense each morning of your life. You strike one now, and you drop it. You strike another one, and you drop that as well.',
          'There’s quite a lot of them on the floor before she puts her hand over yours. She does it for you, one candle and then the second one.',
          'You watch them for as long as you can. It isn’t very long.',
        ] },
      { text: '“They have plenty of light where they are!”', do: { m: { stress: 2 } },
        then: ['pilgrim: Yes, I expect they do.', 'She lights two more anyway, at the end of the row, away from hers. You see them from the door when you put your boots on.'] },
    ] },
  ]),
  inside('ask', 'church:pray', 'WHAT YOU ASK FOR', TARGET, [
    'You’re on the front bench with your beads, asking for the usual thing. You ask them to put you in her head when she wakes up. You ask them to make her sick at the sound of your name.',
    'The old woman next to you’s got a list. She licks her finger and turns it over.',
    'pilgrim: Do you want me to put your girl down? The one you’re always on about?',
    'player: You may! Ask them to make her furious!',
    'pilgrim: I was going to do her knees. I do knees on Tuesdays.',
    { choice: [
      { text: '“Furious. Write it down.”', eejee: 'darley', words: ['Yes!', 'That’s love, too.', 'Write it.', 'Ha!'],
        do: { fn: (ctx) => { const id = target(ctx.game); if (id) ctx.game.bond(id).rivalry = Math.min(100, ctx.game.bond(id).rivalry + 4); return id ? [{ text: `${ctx.game.name(id)} ⚔ +4`, tone: 'info' }] : []; } },
        then: ['She writes it down, between a bladder and a nephew. She’s got lovely handwriting.', 'pilgrim: “Fu-ri-ous.” There. I’ve never had one of those.'] },
      { text: '“Do her knees.”', do: { fn: (ctx) => { const id = target(ctx.game); return id ? addStrain(-10, id)(ctx) : []; } },
        then: ['You do them together. She does the left one and you do the right.', 'It’s a perfectly good thing to ask for. You can’t make somebody run away from you on a bad knee.'] },
    ] },
  ]),
  inside('three', 'church:pray', 'THREE HOURS', BROKE, [
    'priestess: You’ve been there for three hours. Do you want to tell me about it?',
    'player: No, thank you.',
    'She sits down on the bench behind you anyway. She’s got a bag of potatoes, and she starts to peel them.',
    'You can hear the peel dropping into the bucket.',
    'player: There was a girl. She was fast, and I made her faster. And then she broke.',
    'priestess: Is she going to be all right?',
    'You tell her what the doctor said. You do it in one breath, with your eyes on the Third’s boots.',
    'priestess: And you? Have you had anything since?',
    'player: It is not about ME!',
    'It comes out so loud that a potato goes in the bucket. She gets it out and wipes it.',
    { choice: [
      { text: 'Peel potatoes with her.', do: { m: { stress: -10, heresy: 1 }, bond: { priestess: 4 } },
        then: ['She gives you the other knife. You do the entire bag. You’re no good at it, and yours come out square.', 'You don’t feel better, but it’s dark by then, and there’s dinner.'] },
      { text: 'Go on praying.', do: { m: { stress: 3 }, stats: { willpower: 6 } },
        then: ['You go on. She stays until her last potato’s done, and then she leaves the lamp on for you.'] },
    ] },
  ], { priority: 2 }),
];

// ═════════════════════════ WORK ═════════════════════════
const WORK = [
  inside('rite', 'church:work', 'AN OLD STORY', { flag: 'church_work', gte: 2 }, [
    'You’re folding altar cloths with four of the old women, and they’re talking over your head about babies.',
    'pilgrim: Of course, in my grandmother’s village, two girls could go and ask the Second for one.',
    'player: Ask her for one WHAT?',
    'pilgrim: A baby, dear! If they loved each other. You took her a bowl of milk and a blanket, and the both of you stayed the night in front of her, and if she thought you’d do, there’d be three of you walking home.',
    'priestess: It’s a story. Somebody wrote it in the back of the book a long time ago.',
    'player: It’s on the LAST PAGE! After the flood! I know it by HEART!',
    'pilgrim: My grandmother knew a pair in the next valley. The little one had one of each of their eyes.',
    'priestess: Your grandmother also knew a man who’d married a crane.',
    'They all laugh, and one of them says that all she ever got out of a night on that floor was a cold.',
    { choice: [
      { text: '“I believe it!”', do: { m: { heresy: -3 }, stats: { charisma: 3 } },
        then: ['pilgrim: Good for you.', 'player: And I shall have TEN!', 'priestess: Find somebody who’ll have you first. Hold your end up.'] },
      { text: 'Ask her what the blanket’s for.', do: { stats: { intelligence: 4 } },
        then: ['pilgrim: To carry it home in, silly! You can’t take a baby home in your hands. It’d be February.', 'You hadn’t thought of that. The book doesn’t mention the walk back.'] },
      { text: 'Fold your cloth.', do: { m: { stress: -3 } },
        then: ['You think about it for longer than you’d admit. You’d thought it was only on that page because there was room.'] },
    ] },
    { do: { flags: { chu_rite: true } }, silent: true },
  ], { priority: 1 }),

  inside('faint', 'church:work', 'AN EMPTY STOMACH', { meter: 'energy', lt: 32 }, [
    'You’ve got one end of a bench, and the priestess has the other. You’re on the second day of a fast. It’s going very well, and you feel like you’re made of glass.',
    'priestess: Mind the step. Khan? Mind the–',
    'You’re looking at the ceiling. There’s a stain on it shaped like Hokkaido. Someone’s got your feet up on a stack of hymn books.',
    'pilgrim: She went down like a sack of rice!',
    'priestess: What have you had today?',
    'player: Water! And it was more than enough!',
    'The back of your head’s wet. She looks at her hand, and she wipes it on her apron, and she doesn’t say what it was.',
    { choice: [
      { text: 'Let them feed you.', do: { m: { energy: 16, stress: -6 }, bond: { priestess: 4 } },
        then: ['It’s rice, and a pickled plum, and a bit of grilled salmon from somebody’s own lunch. Nine old women watch you chew.', 'priestess: You can fast when you’re forty. You’ll have something to lose by then.', 'You have seconds. You’d forgotten what salt’s like.'] },
      { text: 'Get up and finish the bench.', eejee: 'byerley', words: ['Up.', 'It’s nothing.', 'You promised us three days.', 'Lift.'], do: { m: { energy: -6 }, stats: { willpower: 8 } },
        then: ['You get up. The floor comes up as well, and then it settles down. You carry your end to the wall and put it down so gently that it doesn’t make a sound.', 'No one says well done. They’re all looking at the back of your collar.'] },
    ] },
  ], { priority: 3 }),

  inside('chairs', 'church:work', 'FOLDING CHAIRS', { flag: 'church_work', gte: 3 }, [
    'There’s a funeral this afternoon, and you’re putting out the chairs. The priestess says that twelve will do.',
    'player: Who is it for?',
    'priestess: He was in one of the apartments behind the depot. The city hasn’t found anyone for him. They ask me, when they can’t find anyone.',
    'player: You did not know him?',
    'priestess: No.',
    'His coffin’s very plain, and there isn’t a photograph. The old women have come in their black. They’ve each brought him something to eat.',
    'The priestess does all of it, the long version, with the names, and where he hasn’t got a name for something she leaves a bit of space. One of the old women cries. You ask her afterward if she’d met him, and she says no, but it’s only polite.',
    { choice: [
      { text: 'Sing for him.', do: { m: { stress: -6, heresy: -4 }, stats: { charisma: 5 } },
        then: ['You do the one for a long road. You do it properly, and not too loud. You’ve got no idea whether he liked music.', 'You take a corner of him out to the car. He’s heavier than he looked, and you’re glad about that. It’s good that he was somebody heavy.'] },
      { text: 'Carry a corner of him out.', do: { m: { stress: -4, heresy: -3 }, stats: { strength: 5 } },
        then: ['There’s you and the driver, and the priestess, and a man from the city who keeps looking at his watch. You put your shoulder under it and don’t let it tip.', 'The old women bow until the car’s gone around the corner. Then you go back in, and everyone eats his lunch.'] },
    ] },
    'You put the chairs away, and she gives you your envelope.',
  ]),

  inside('runner', 'church:work', 'HER OLD SHOES', { flag: 'church_work', gte: 2 }, [
    'One of the old women wants help getting a box down off her wardrobe. There’s a pair of racing shoes in it, wrapped in a newspaper from 1953.',
    'player: You were a RUNNER?!',
    'pilgrim: Oh, for a bit. I won some.',
    'There’s a photograph, too. She’s a mile in front, with her mouth wide open and her hat gone. There’s nobody else in the picture.',
    'player: Who did you hate?',
    'pilgrim: Sorry?',
    'player: You must have hated someone! Who were you running from?',
    'She thinks about it. She turns the shoe over and picks a bit of dirt out of it that’s fifty years old.',
    'pilgrim: Well, there was one girl who was very nasty to me. She used to put things in my bed.',
    'player: AHA! And she made you great!',
    'pilgrim: No, dear. She put me off my food. I won that one the year after she left.',
    { choice: [
      { text: '“Then you were great already. It doesn’t count.”', do: { stats: { willpower: 3 } },
        then: ['pilgrim: I expect that’s it.', 'She lets you try the shoes on. They’re tiny, and they’re as stiff as wood, and you can feel all of her toes.'] },
      { text: 'Ask her what she was running for, then.', do: { stats: { intelligence: 4 }, m: { heresy: 2, stress: -4 } },
        then: ['pilgrim: It was a lovely day!', 'You wait for the rest of it. She’s looking at the photograph, and there isn’t any more.'] },
      { text: 'Ask what became of the nasty one.', do: { stats: { charisma: 3 } },
        then: ['pilgrim: I couldn’t tell you. Nobody kept up with her.', 'She folds the shoes back into the newspaper. You get the box up onto the wardrobe again, and you push it right to the back.'] },
    ] },
  ]),

  inside('stove', 'church:work', 'THE STOVE', { all: [COLD, { flag: 'church_work', gte: 1 }] }, [
    'It’s only you and the priestess this morning, and you can see your breath. She’s got her arms full of laundry.',
    'priestess: Light the stove, would you? The matches are in the saucer.',
    'player: I shall sweep the step!',
    'priestess: You swept the step.',
    'player: I shall sweep it BETTER!',
    'You go out and sweep it. There’s nothing on it. You sweep the alley as far as the pickle shop, and you sweep the pickle shop’s step as well, and your ears hurt with the cold.',
    'When you come back in, it’s lit, and she’s hanging up the washing. She’s moved your cushion. It used to be next to the stove, because that’s where she puts anyone she’s worried about. It’s on the far side of the room now, under the window, and there’s an extra blanket on it.',
    'priestess: It’s less smoky over there.',
    'It is. It’s much better.',
    { do: { bond: { priestess: 6 }, m: { stress: -5 } } },
  ], { priority: 1 }),
];

// ═════════════════════════ OFFER ═════════════════════════
const OFFER = [
  inside('milk', 'church:offer', 'WHAT’S IN THE MILK', { all: [{ flag: 'blood', gte: 2 }, { notFlag: 'chu_stopped' }] }, [
    'priestess: Khan. What’s in the milk?',
    'You’ve just put it down. It’s a little bit pink. You’d hoped that it wouldn’t show.',
    'player: An offering!',
    'priestess: Show me your hands.',
    'You don’t want to. She waits, and she’s got more patience than you have, so in the end you hold them out. It’s the tips of the fingers, all along the left. The newest one’s gone yellow around the edge, and it’s hot.',
    'She picks the bowl up off the stand. She walks out to the yard with it, and you hear it go down the drain.',
    'player: That was HERS! You have no RIGHT!',
    'The cards have stopped. You’re shaking so much that your beads rattle.',
    'priestess: I’ve swept up in front of her for twenty years. People bring her oranges, and drawings, and their gas bills. She’s never asked one of them for that.',
    'player: She asks ME.',
    'priestess: Then somebody’s made a mistake. Sit down.',
    'She does it with hot water and a nailbrush, and it hurts more than you’d expected. It hurts so much that you say a word in front of the First. Then she does each finger up in gauze, one at a time, with her glasses on the end of her nose.',
    { choice: [
      { text: 'Sit still for it.', do: { m: { stress: -8 }, bond: { priestess: 8 } },
        then: ['You look at the top of her head. She’s got a lot of gray in her parting, and there’s a grain of rice stuck in it.', 'priestess: You’re sixteen kinds of stupid. Does it throb?', 'player: Yes.', 'priestess: Then it’s clean.'] },
      { text: '“You’ll go to hell for that.”', do: { m: { stress: -2, heresy: 2 }, bond: { priestess: 4 } },
        then: ['priestess: All right. Other hand.', 'You give her the other hand.'] },
    ] },
    'She gives you a clean bowl and fills it out of the bottle from her own lunch.',
    'priestess: Just milk.',
    { do: { flags: { chu_stopped: 'milk' } }, silent: true },
  ], { priority: 8 }),

  inside('tin', 'church:offer', 'YOUR SHOES', { all: [{ flag: 'church_offer', gte: 3 }] }, [
    'You go to the tin, and the priestess has gotten there first. She’s sitting next to it with an envelope on her knee.',
    'priestess: This is yours.',
    'It’s got eight thousand yen in it.',
    'player: That is the GODDESSES’ money!',
    'priestess: The oil’s paid for. The roof isn’t, but the roof’s never going to be. Get your boots mended.',
    'You both look at your feet. You can see your sock through the left one, and it’s wet.',
    'player: They did not send you to give it BACK!',
    'priestess: How do you know?',
    { choice: [
      { text: 'Take it.', do: { m: { money: 8000, stress: -4 }, bond: { priestess: 4 } },
        then: ['You take it to the man by the station, and he puts a patch on each. You walk home through all the puddles, on purpose.'] },
      { text: 'Put it straight back in the tin.', eejee: 'byerley', words: ['It’s ours.', 'Feet dry.', 'Give it back.', 'All of it.'], do: { m: { heresy: -3 }, stats: { willpower: 5 } },
        then: ['It won’t go through the slot in the envelope, so you have to push the bills in one by one while she watches you.', 'There’s a pair of rubber boots on the shelf next time you come. They’re a size too big, and they’ve got somebody’s grandson’s name in them. No one will say who brought them.'] },
    ] },
  ]),

  inside('cat', 'church:offer', 'WHO DRINKS IT', { flag: 'church_offer', gte: 2 }, [
    'You’ve always known that they drink the milk. You put it down at night, and the bowl’s dry in the morning. You’ve told people about it.',
    'Tonight you’ve forgotten your hat, so you come back in for it, and there’s a cat up on the stand.',
    'It’s one of those gray ones with a torn ear and no neck. It looks at you over the rim. It’s got milk on its chin.',
    'player: You THIEF! You HEATHEN! I shall make you into MITTENS!',
    'It goes on drinking. It’s purring so hard that the First’s wobbling on her base.',
    { choice: [
      { text: 'Chase it out.', do: { m: { energy: -4 }, stats: { speed: 4 } },
        then: ['You go around the benches four times and out through the yard, and it goes up over the wall. You’ve got one sock on and you’re standing in the radishes.', 'You fill the bowl up again and sit there guarding it until midnight. You fall asleep, and when you wake up it’s empty.'] },
      { text: 'Kneel down and think about it.', do: { m: { heresy: -4, stress: -8 } },
        then: ['The Second loves cats. It’s in the book. You’ve said that line a thousand times, and it’s never occurred to you that somebody would have to feed them.', 'player: …Good evening.', 'It lets you scratch it behind the bad ear. You bring sardines on Sunday.'] },
      { text: 'Ask the priestess if she knew.', do: { stats: { intelligence: 3 }, bond: { priestess: 3 } },
        then: ['priestess: He’s been coming for nine years.', 'player: But I told everyone it was HER!', 'priestess: He’s very grateful, whoever it is.'] },
    ] },
  ], { priority: 1 }),

  inside('oranges', 'church:offer', 'WHERE IT GOES', { all: [VISITS, { flag: 'church_offer', gte: 1 }] }, [
    'You’ve come back for your scarf, and the old women are clearing the stands. They’re putting the goddesses’ mandarins into a shopping bag.',
    'player: STOP! Those have been GIVEN!',
    'pilgrim: Yes, and they’ve been here since Sunday, and they’ll go soft.',
    'priestess: There’s a woman upstairs from the pickle shop with three small ones. They go to her on Wednesdays.',
    'player: But they’re for the SECOND GODDESS!',
    'pilgrim: Well, she’s had a good look at them.',
    'You’re speechless. You’ve been carrying your best fruit here for weeks with your own two hands, and you’d thought of it as going up.',
    { choice: [
      { text: 'Carry the bag there yourself.', do: { m: { stress: -7, heresy: -2 }, stats: { charisma: 4 } },
        then: ['It’s up some outside stairs. A small girl opens the door on the chain and puts her entire arm through.', 'player: These are from the Second Goddess!', 'She says tell her thank you, and can she send bananas.'] },
      { text: 'Take yours back.', do: { m: { heresy: 2, energy: 2 } },
        then: ['You pick yours out of the bag. You know them. You eat one on the way home, very angrily, and it’s sweet all the way through.', 'You can’t finish the others. You leave them on the pickle shop’s stairs, and you ring the bell and run.'] },
    ] },
  ]),
];

// ═════════════════════════ PREACH ═════════════════════════
const PREACH = [
  inside('sermon', 'church:preach', 'THE FIRST SERMON', { flag: 'church_preach', eq: 1 }, [
    'The priestess lets you try it out on the nine of them before you’re let loose on the public.',
    'You’ve prepared for three days. You’ve got it on cards. You stand up at the front between the First and the Second, and you find out that your knees are knocking.',
    'player: SISTERS! You are WORMS!',
    'pilgrim: Can you start again, dear? I hadn’t got my ear in.',
    'player: YOU ARE WORMS!',
    'pilgrim: Oh, yes. Lovely.',
    'You do the seven hells. You do the crows and the eyes. Around the fourth hell, three of them are asleep, and one of them’s counting stitches under her breath. But the priestess is listening, with her chin on her hand, so you do it to her.',
    'priestess: That’s a lot of hell.',
    'player: Thank you!',
    'priestess: What do you want them to do, though? When they get up?',
    'You look at your cards. You hadn’t written anything down for that.',
    { choice: [
      { text: '“To be AFRAID!”', do: { stats: { charisma: 4 } }, then: ['priestess: They’re eighty, Khan. They’re ahead of you.', 'She gives you the milk crate, though. She says that if you’re going to do it at the station, you’ll need to be taller.'] },
      { text: '“To be kind to their feet.”', do: { stats: { charisma: 5 }, m: { stress: -4 } }, then: ['You don’t know where that came from. It’s just that you’re looking at their feet.', 'pilgrim: Well, that’s the best thing anybody’s said up there in years!', 'She gives you the milk crate, for the station. All nine of them come out to wave.'] },
    ] },
  ], { priority: 6 }),

  inside('potato', 'church:preach', 'THE POTATO TRUCK', COLD, [
    'The sweet potato man’s parked his truck right where you preach. He’s got a stove in the back and a loudspeaker on the roof, and it’s playing that long, sad song about potatoes.',
    'player: Sir! You are drowning out the GODDESSES!',
    'He looks at you, and at your crate, and at the crowd, which is one woman with a stroller. He’s got a cold, and he hasn’t sold a thing since noon.',
    'He holds the microphone out of the window.',
    'player: …May I?',
    'He shrugs.',
    { choice: [
      { text: 'Preach.', do: { stats: { charisma: 5 } },
        then: ['player: (over the loudspeaker) CITIZENS OF FUCHŪ! IT IS COLD, AND YOU ARE ALONE, AND YOU ARE GOING TO DIE!', 'Windows open all the way up the street.', 'player: BUT THE FIRST GODDESS PUT FIRE IN THE EARTH, AND IT IS IN HERE! IT’S THREE HUNDRED YEN!', 'He sells out in half an hour. He gives you the last one for nothing, split down the middle with butter in it, and he says you can come back any time.'] },
      { text: 'Do the potato song for him.', do: { stats: { charisma: 4 }, m: { stress: -8 } },
        then: ['You know all of it. You do it with your full chest and a bit of steppe in it, and an old man across the road takes his cap off.', 'You never get around to the sermon until it’s nearly dark, and by then they all think you’re from the potatoes.'] },
    ] },
  ]),

  inside('suit', 'church:preach', 'THE MAN ON THE BENCH', after(2002, 8), [
    'There’s a man who’s been at all of your sermons this week. He sits on the same bench in a good suit, with a briefcase on his knees, from nine in the morning.',
    'player: You, sir! You have been listening! What did I say on Tuesday?',
    'He says you said that no one’s so far down that they can’t be made use of. He’s got a very quiet voice. He says that he hadn’t heard it put like that.',
    'It’s eleven o’clock. You ask him why he isn’t at his work.',
    'He opens his briefcase to show you. There’s a lunch box in it, and a newspaper, and nothing else. They let him go in March, and he hasn’t told his wife. She makes him the lunch.',
    'eejee: ..!',
    { choice: [
      { text: '“Go home and tell her. Today!”', eejee: 'godolphin', words: ['Tell her.', 'She knows.', 'This is love.', 'Go home.'], do: { stats: { charisma: 6 }, m: { stress: -3 } },
        then: ['player: Get UP! You’re going NOW! I shall walk you to the station!', 'You walk him to the station, and you stand on the platform with your arms folded until he’s gotten on the train.', 'He’s not on the bench the next day, or the one after. On Friday there’s a lunch box on your crate, wrapped in a blue cloth. It’s got a fish in it, and a note that says it’s from both of them.'] },
      { text: '“Who fired you? Give me his name.”', do: { m: { heresy: -1 }, stats: { willpower: 4 } },
        then: ['He gives it to you. You do him at the top of your voice, for an hour, him and his children’s teeth.', 'The man in the suit laughs until he has to take his glasses off. He says that’s done him a lot of good. He goes home at six, the usual time.'] },
      { text: 'Share his lunch with him.', do: { m: { energy: 6, stress: -5 } },
        then: ['It’s rolled omelet, and she’s cut the carrots into flowers. He gives you two of the flowers.', 'You don’t preach at him. You talk about where you’re from, and he says that he’s always wanted to see a camel.'] },
    ] },
  ]),

  inside('notes', 'church:preach', 'SHE WROTE IT DOWN', { all: [{ flag: 'heard', gte: 2 }, { flag: 'pushes', gte: 5 }] }, [
    'A girl’s waiting by your crate before you’ve gotten there. She’s twelve or so, in a middle school uniform, and she’s got a notebook with a rabbit on the front.',
    'She says that she was here last week. She wrote it all down, so that she’d get it right. She reads it to you.',
    '~ “Nobody gets great because they are loved. Somebody has to be hated. If you love her you have to be the one.”',
    'player: YES! You see? She has UNDERSTOOD! This child is a genius!',
    'She goes pink. She says that she’s got a little sister who’s started to run, and she’s good, but she’s lazy.',
    'eejee: ..!',
    'She wants to know how you start.',
    { choice: [
      { text: 'Tell her.', eejee: 'darley', words: ['Tell her.', 'She asked.', 'One more.', 'It’s working.'], do: { add: { heard: 1 }, m: { gDarley: 1 } },
        then: ['You sit down on the crate with her, and you tell her how it’s done. You start with the small things. You tell her to do it in the mornings, when she’s still half asleep.', 'She writes fast, with her tongue between her teeth. She does a little box around the important ones.', 'She bows to you. You watch her all the way up the street, and she’s practically skipping.'] },
      { text: '“Not yet. You are too small for it.”', do: { m: { heresy: 3 }, stats: { willpower: 4 } },
        then: ['She says she’s nearly thirteen.', 'player: Then come back when you’re thirty! Go home, and.. go home and help her tie her shoes!', 'She crosses something out. You don’t know why you said that. It isn’t in the sermon.'] },
    ] },
  ], { priority: 1 }),
];

// ═════════════════════════ VIGIL ═════════════════════════
const VIGIL = [
  inside('stop', 'vigil', 'THREE IN THE MORNING', { all: [{ flag: 'vigilRun', gte: 3 }, { notFlag: 'chu_stopped' }] }, [
    'You’re on your knees in front of the Second, and it’s either three in the morning or four. You’ve stopped being able to read the clock.',
    'You haven’t slept since the day before yesterday. You haven’t eaten, because there’s no sense in doing half of it. Your lips have split, and you keep licking them, and it tastes like pennies.',
    'player: “…and she did not.. and she did not sleep, and she..”',
    'You’ve said that line already. You’ve been saying it for an hour.',
    'Then the light comes on. It’s only the bulb.',
    'priestess: Khan. Get up.',
    'player: I have not finished!',
    'That’s what you mean to say. It comes out as a kind of bark.',
    'She’s in the white overalls from the lunch factory, with a hairnet on. She was on her way to her shift. She gets you under the arms and lifts, and you’re ashamed of how easy it is.',
    'priestess: When did you last eat?',
    'You have to think about it. She doesn’t like how long you have to think.',
    'She puts you on two benches pushed together, and she heats up some rice porridge and puts an egg in it. The first spoonful comes right back up and goes down your chin. She wipes it off with her sleeve and gives you a smaller one.',
    'priestess: I’ve looked after her for twenty years, and she’s never asked anyone in here for this.',
    'player: She asks me.',
    'priestess: Then you tell her she can go through me first.',
    { choice: [
      { text: 'Eat it.', do: { m: { energy: 16, stress: -12 }, bond: { priestess: 8 } },
        then: ['You eat it. It takes you an hour, and you cry into it for some of that, and neither of you brings it up.', 'She’s missed her shift. You find that out weeks later, from somebody else.'] },
      { text: 'Get back on your knees.', eejee: 'byerley', words: ['Up.', 'She’s soft.', 'We didn’t say stop.', 'On your knees.'], do: { m: { energy: 6, stress: 4 }, bond: { priestess: 5 }, stats: { willpower: 6 } },
        then: ['You get as far as standing. Then your legs fold up, and you go down on your face, and you split your chin open on the edge of the step.', 'It’s a lot of blood, for a chin. She sits on the floor in her white overalls and holds a dishcloth on it with your head in her lap, and she doesn’t let you up, and after a while you stop trying.'] },
    ] },
    'She makes you promise. It’s one night a month, and you eat first, and you tell her when it is.',
    { if: LIVES, then: ['You promise. She turns off the bulb and puts her coat over you, and she sits there until you’re asleep.'],
      else: ['You promise. She locks up, and she walks you all the way home in her hairnet, holding on to your belt.'] },
    { do: { flags: { chu_stopped: 'vigil' } }, silent: true },
  ], { priority: 10 }),

  inside('thermos', 'vigil', 'THE OTHER ONE WHO’S UP', { flag: 'churchFound' }, [
    'You’re keeping it at the church. It’s ten past two when the door gets kicked at the bottom.',
    'pilgrim: Oh! It’s you. I saw the light.',
    'She’s in a nightgown and a fur coat, and she’s got a thermos. She’s the one who cheats at cards.',
    'player: I am keeping VIGIL!',
    'pilgrim: Is that what it’s called? I just can’t sleep.',
    'She lets herself down onto the front bench with a hand on your head. She hasn’t slept through since 1974. She comes over most nights and talks to them.',
    'player: What do you say?',
    'pilgrim: What I had for dinner. What was on. She likes to know who’s been murdered, on the Tuesday one.',
    { choice: [
      { text: 'Teach her the prayers for the hours.', do: { stats: { charisma: 4 } },
        then: ['She’s hopeless at it. She puts the detective in. You’re both laughing so much at three o’clock that you have to start four o’clock again from the top.'] },
      { text: 'Ask what was on tonight.', do: { m: { stress: -9 } },
        then: ['It was the dentist. He’d done it with a golf club. She does all of the voices, and the Second’s looking at the both of you with her wooden face, and you’d swear she wants to know what happened to the wife.'] },
    ] },
    'She stays until it’s light. She’s had the whole bench’s worth of blanket, and she’s left you the last of the tea.',
  ]),

  inside('luft', 'vigil', 'TWENTY MINUTES', { all: [LUFT, COLD, { bond: 'luft', gte: 30 }, { not: { flag: 'oath', eq: 'luft' } }] }, [
    'You’re keeping it up on the roof. It’s one in the morning, and it’s so cold that the beads burn.',
    'The door scrapes. It’s Lüft, in her coat and her pajama bottoms, with a blanket around her neck.',
    'luft: You left your gloves on the radiator.',
    'player: I am not supposed to be WARM!',
    'luft: Okay. Then I’ll hold them.',
    'She sits down against the water tank and looks at the town. You go on with it. You keep it down for her.',
    'luft: So what are you waiting for? Is something supposed to happen?',
    'player: No! I am keeping them company! They are up all night, and it’s rude to sleep!',
    'She thinks about that for a while.',
    'luft: That’s kind of nice, actually.',
    'She lasts for twenty minutes. Her teeth are going like a sewing machine. When she gets up, she drops the blanket on your head as if it was an accident, and the gloves are inside it.',
    { choice: [
      { text: 'Put the gloves on.', do: { m: { stress: -8, energy: 5 }, bond: { luft: 4 } },
        then: ['They’re still warm. She’s been sitting on them.', 'You tell the goddesses about her until the sun comes up. You leave out the swearing.'] },
      { text: 'Kneel on them. It’s a compromise.', do: { m: { energy: 3 }, stats: { willpower: 4 }, bond: { luft: 2 } },
        then: ['Your knees are having a lovely time. You feel a bit guilty about it.', 'luft: (in the morning) Did you wear them?', 'player: In a way!'] },
    ] },
  ], { priority: 1 }),

  inside('newyear', 'vigil', 'THE YEAR’S LAST NIGHT', { turn: { in: [22, 23, 0] } }, [
    'They all keep vigil at the turn of the year, so you’ve got company. There are nine old women in here with nine hot water bottles, and there’s a pot of noodles the size of a drum.',
    'You’re the only one who’s kneeling. They’ve given you a cushion for each knee.',
    'priestess: We say what we’re sorry for, and then we say what we’d like. And then it’s midnight.',
    'They go around the room. One of them’s sorry that she didn’t go to see her sister. One of them’s sorry about the business with the matches, on Wednesday, when she had the ace in her sleeve, and there’s an uproar.',
    'Then they’re looking at you.',
    { choice: [
      { text: '“I am sorry that I was not louder!”', do: { stats: { charisma: 4 }, m: { stress: -4 } },
        then: ['It gets a laugh. You hadn’t meant it to be funny.', 'priestess: And what would you like?', 'player: A roof!', 'They cheer.'] },
      { text: 'Say what you’re sorry for.', do: { m: { stress: -8, heresy: 2 }, stats: { willpower: 5 }, bond: { priestess: 3 } },
        then: ['You think about it. There’s a girl’s face that comes to you, with her mouth open.', 'player: I am sorry that it hurts them.', 'No one asks you who. The one next to you takes your hand and puts it on her hot water bottle.'] },
      { text: '“I’m not sorry about anything.”', do: { stats: { willpower: 6 } },
        then: ['pilgrim: Good for you! I wasn’t either, at your age.', 'She pats your cheek. It isn’t an insult, and you spend the rest of the night trying to work out why it felt like one.'] },
    ] },
    'At midnight they bang on the pots. You’re allowed to use your drum, as hard as you like, and the pickle shop bangs back.',
  ], { priority: 2 }),

  inside('four', 'vigil', 'FOUR O’CLOCK', { all: [VISITS, { flag: 'vigilRun', gte: 1 }, after(2002, 12)] }, [
    'Four o’clock’s the bad one. There’s nothing after three but more of it, and there’s nothing before five.',
    'You’ve sat down on your heels. You only meant to do it for a verse.',
    'eejee: ..!',
    'They’re right in front of you, at the level of your eyes. They’ve been wonderful company. But it’s a bit like looking into a headlight.',
    'player: One minute. I will put my head down for one minute, and then I shall be..',
    'eejee: ..!',
    { choice: [
      { text: 'Get up. Stay awake.', eejee: 'byerley', words: ['Eyes open.', 'Look at us.', 'Not one minute.', 'Up!'], do: { m: { energy: -8, stress: 2 }, stats: { willpower: 9 } },
        then: ['You get up. You do the next hour on your feet with your eyes held open by your own fingers, looking right into the yellow, because it’s the only thing in the room that isn’t moving.', 'When the sun comes up, there’s a hole in the middle of everything you look at. It’s gone by noon.'] },
      { text: 'Put your head down.', do: { m: { energy: 12, heresy: 2 } },
        then: ['It isn’t one minute. You wake up at seven with a floorboard printed on your cheek, and there’s sun on your back.', 'You feel terribly guilty, and very well.'] },
    ] },
  ]),
];

// ═════════════════════════ THE PRIESTESS ═════════════════════════
const NAMED = { any: [{ flag: 'named_darley' }, { flag: 'named_godolphin' }, { flag: 'named_byerley' }] };
const who = (id, title, when, beats, extra = {}) => ({ id: `khan.church.p.${id}`, pool: 'social:priestess', once: true, title, card: false, when: when ? { all: [JP, when] } : JP, beats, ...extra });
const late = (id, title, when, beats, extra = {}) => ({ id: `khan.church.pe.${id}`, pool: 'evening:priestess', once: true, title, card: false, when: when ? { all: [JP, when] } : JP, beats, ...extra });

const PRIESTESS = [
  who('roof', 'SINCE 1981', null, [
    'You’re holding the ladder. The priestess is at the top of it with her head through the ceiling.',
    'player: How did they call you? Was it in a dream? Was there FIRE?',
    'priestess: How did who call me?',
    'player: The GODDESSES!',
    'She comes down two rungs so that she can see you. She’s got a cobweb in her eyebrow.',
    'priestess: I came to fix the roof. The old priestess put a card up in the post office. It was 1981, and I needed the money.',
    'player: And THEN they called you?',
    'priestess: Then it rained.',
    'She goes back up. You wait for more, but there’s only hammering.',
    { choice: [
      { text: '“That is a TERRIBLE story!”', do: { bond: { priestess: 3 }, stats: { charisma: 2 } },
        then: ['priestess: I know. I tell people there was a light.', 'player: WAS there?', 'priestess: There was a flashlight. Pass me the long ones.'] },
      { text: '“Why did you stay?”', do: { bond: { priestess: 5 }, m: { stress: -4 } },
        then: ['priestess: They were all sitting in here with umbrellas up, and they were singing. I thought, well, I can’t leave them like that.', 'You look at them. They’ve got a tarpaulin over the card table.'] },
    ] },
  ], { priority: 2 }),

  who('next', 'THE NEXT LINE', { any: [{ flag: 'pushes', gte: 3 }, { bond: 'priestess', gte: 25 }] }, [
    'You’re shelling beans with the priestess, and you’re reciting to pass the time.',
    'player: “And the Second Goddess said, the slow shall be left for the crows!” I shouted that at a girl for a month! It took a full second off her!',
    'priestess: Did you tell her the next line?',
    'player: What next line?',
    'priestess: “So go back and carry her.”',
    'You’ve known that book by heart since you were nine. You go through it in your head, and there it is. It’s right there, at the top of the next page.',
    'player: That is another verse! There is a NUMBER in between!',
    'priestess: Somebody put the numbers in so that people could find their place. I don’t think she talked in numbers.',
    'You’ve squashed the beans. They’re coming out between your fingers.',
    { choice: [
      { text: 'Say the two of them together.', do: { stats: { intelligence: 6 }, m: { heresy: 2 } },
        then: ['You try it under your breath. “The slow shall be left for the crows, so go back and carry her.”', 'It sounds like someone else. It sounds like someone telling you off, and you don’t like how much shorter it is.', 'You do it the old way the next day, at the track. You stop after “crows.”'] },
      { text: '“That wouldn’t have made her any faster.”', do: { stats: { willpower: 4 } },
        then: ['priestess: No. I don’t suppose it would.', 'She holds the bowl out for what’s left of your beans.'] },
    ] },
  ], { priority: 2 }),

  who('shoes', 'WHO’S MINDING THE SHOES', { flag: 'church_pray', gte: 1 }, [
    'priestess: Who are you talking to out there?',
    'You’re in the doorway with one boot on.',
    'player: Eejee! They bring me the goddesses’ word! They’re a light, and only I can see them!',
    'She looks at the shoe shelf. She’s perfectly polite about it.',
    'priestess: Well, ask them in. There’s tea.',
    'player: Eejee! Come in! It is your HOUSE!',
    'eejee: ...',
    'player: They would rather stay with the shoes.',
    'priestess: Every time?',
    'player: Someone has to watch them!',
    'She’s got the teapot in her hand, and she’s forgotten about it.',
    'priestess: I don’t know an Eejee, Khan. There isn’t one in the book.',
    'player: Then there is a page missing!',
    'priestess: What sort of thing do they want?',
    { choice: [
      { text: '“They want me to eat! They want me to go to bed!”', do: { bond: { priestess: 4 }, m: { stress: -3 } },
        then: ['priestess: Oh. Well, that’s all right, then.', 'You can see her shoulders come down. She pours you your tea, and she puts a second cup on the shelf, between somebody’s galoshes. It’s still there on Sunday, full, with a skin on it.'] },
      { text: '“They want what the goddesses want!”', do: { bond: { priestess: 2 }, m: { heresy: -1 } },
        then: ['priestess: And how do you know what that is?', 'player: Eejee tells me!', 'She doesn’t say anything for a moment. Then she says that you should come and see her, if they ever want something you’re not sure of. She says it twice.'] },
      { text: '“They do not want to be talked about.”', eejee: 'byerley', words: ['Shh.', 'Boots on.', 'Not to her.', 'Time to go.'], do: { m: { stress: 2 } },
        then: ['You get your other boot on. The light’s at the end of the alley already.', 'priestess: Khan? You’ve left your tea.'] },
    ] },
  ], { priority: 1 }),

  who('name', 'HER NAME', NAMED, (ctx) => {
    const f = ctx.game.state.flags;
    const [name, order, reply] = f.named_darley ? ['Darley', 'First', 'It sounds like a soap.'] : f.named_godolphin ? ['Godolphin', 'Second', 'It sounds like a fish.'] : ['Byerley', 'Third', 'It sounds like a barley drink.'];
    return [
      `player: Her name is ${name.toUpperCase()}!`,
      'You’ve run all the way here. You’ve got a stitch, and you’re holding on to the end of a bench.',
      'priestess: Whose is?',
      `player: The ${order}! She TOLD me! Last night! I have her NAME!`,
      'The cards stop. They’re all looking at you, and then they’re all looking at the priestess, to see what you’re supposed to do about a thing like that.',
      'priestess: They haven’t got names, Khan. That’s why we say the First, and the Second, and the Third.',
      'player: They HAVE! She has had one all along, and nobody ever ASKED her!',
      `pilgrim: ${name}? ${reply}`,
      { choice: [
        { text: `Make them say it. All nine.`, do: { stats: { charisma: 5 }, m: { heresy: -2 }, bond: { priestess: -1 } },
          then: [`They say it for you, one after another, because you’ve got tears in your eyes and they’re not made of stone. ${name}, ${name}, ${name}. One of them says it as if it’s a question.`, 'You look at the statue the entire time. You’d thought that she might do something.'] },
        { text: 'Say it once more, to her.', do: { m: { stress: -6, heresy: -2 } },
          then: [`You go up to the front, and you get close to that little wooden ear, and you say it so that only she can hear.`, 'priestess: What was she like?', 'player: She was kind to me.', 'priestess: Good.', 'She believes that part. You can tell.'] },
      ] },
      { do: { flags: { chu_named: true } }, silent: true },
    ];
  }, { priority: 5 }),

  who('factory', 'FOUR HUNDRED LUNCHES', null, [
    'The priestess is asleep on the back bench with her mouth open. She’s got a rubber glove on one hand still.',
    'pilgrim: She does the early shift at the lunch factory. Four until nine. It’s for the oil.',
    'player: But she’s a PRIESTESS! The goddesses should send her the money!',
    'pilgrim: They sent her the factory, dear.',
    'You think about her putting a pickled plum on four hundred lunches at five in the morning, while you’re banging your drum.',
    { choice: [
      { text: 'Do her jobs for her while she sleeps.', do: { bond: { priestess: 7 }, stats: { strength: 4 }, m: { energy: -8 } },
        then: ['You do the floor, and the buckets, and the radishes. You take the phone off the hook. You tell two different salesmen that if they ring that bell again, you’ll wear them as a hat, and you do it in a whisper.', 'She wakes up at noon, and she looks at the floor for a while.', 'priestess: Did somebody come?', 'player: No.'] },
      { text: 'Pray for the factory to burn down.', do: { m: { stress: -2 } },
        then: ['pilgrim: Then who’d pay for the oil?', 'You hadn’t thought it through. You take it back, and you ask for a very small fire, just in the office.'] },
    ] },
  ]),

  who('rice', 'MOST WEEKS', { bond: 'priestess', gte: 20 }, [
    'You’re washing up together. She washes and you dry. She does it like she does most things, a bit too fast, looking at the next one.',
    'player: Did you ever doubt them?',
    'You’re only asking so that she can say no.',
    'priestess: Most weeks.',
    'You nearly drop a bowl.',
    'player: WHICH weeks?!',
    'priestess: It’s usually Wednesday. I’m up a ladder, and it’s cold, and I think, there’s nobody there, is there? It’s only me and a lot of old wood.',
    'player: And then? What do they DO to you?',
    'priestess: Nothing. I come down and put the rice on. There’s nine of them wanting lunch.',
    'player: That is not a PUNISHMENT!',
    'priestess: No. It’s lunch.',
    { choice: [
      { text: 'Tell her you’ve never doubted. Ever.', do: { stats: { willpower: 4 } },
        then: ['priestess: I believe you.', 'She says it as if you’ve told her that you’ve got a fever. She gives you the last bowl, and you dry it until it squeaks.'] },
      { text: '“What if I did?”', do: { m: { stress: -8 }, bond: { priestess: 5 } },
        then: ['priestess: Then you’d come here, and I’d find you something to carry.', 'You’ve got a wet dish towel in your hands, and you can’t think of a single thing to yell.'] },
    ] },
  ]),

  who('oil', 'THE GAS COMPANY', { month: { in: [10, 11, 12, 1, 2, 3] } }, [
    'priestess: You’ve got good handwriting. Help me with this.',
    'It’s a letter to the oil people. She’s three weeks behind, and she’d like another two.',
    'player: I shall write it! They will WEEP!',
    'priestess: Just ask them nicely.',
    'You write for half an hour with your arm around the paper. She reads it out.',
    'priestess: “Merchants of filth. There is a lake of your own oil waiting for you, and it will be lit. You will swim in it, and your wives will watch, and they will have brought sandwiches.”',
    'player: I thought that the sandwiches were rather nice!',
    'priestess: It’s very vivid.',
    { choice: [
      { text: 'Write a nice one.', do: { stats: { intelligence: 4, charisma: 2 }, bond: { priestess: 4 } },
        then: ['You write, “We are sorry. There are nine old ladies here, and it is cold.” You look at it. It’s hardly anything.', 'They give her until April. She pins the answer up, and you’re a little bit put out about the lake.'] },
      { text: 'Send yours.', do: { m: { money: -4000 }, bond: { priestess: 3 }, stats: { charisma: 4 } },
        then: ['She lets you put the stamp on. She must have been tired.', 'A man comes around on Monday to cut it off. He’s about twenty, and he’s got the letter with him, and he asks who wrote it. Then he asks if she’s got any more. You pay him four thousand on the spot, and he sits down and has some soup.'] },
    ] },
  ]),

  who('girl', 'THE BACK ROW', { all: [DORM, TARGET, { flag: 'pushes', gte: 6 }, { flag: 'cruelties', gte: 1 }] }, [
    'You’re folding sheets with the priestess. You’ve got two corners, and she’s got two.',
    'priestess: There was a girl in here from your school on Tuesday. She sat in the back, and she didn’t take her coat off.',
    'player: To pray?',
    'priestess: No. She wanted somewhere warm where she wouldn’t be found.',
    'You fold when she folds. You walk up to meet her, and you give her your corners.',
    'priestess: She says there’s somebody who waits for her in the mornings. She’s stopped eating in the canteen because of it. I gave her a cup of tea, and she couldn’t hold it still.',
    'She picks up the next sheet and finds the ends.',
    'priestess: You wouldn’t know who that is?',
    { choice: [
      { text: '“It is me.”', do: { flags: { chu_knows: 'told' }, m: { stress: 4, heresy: 1 }, bond: { priestess: 2 } },
        then: ['priestess: I thought it might be.', 'player: It WORKS! She is faster than she has ever been in her life! The goddesses–', 'priestess: She’s about this big, Khan.', 'She’s holding her hand up, level with her own chin. She doesn’t shout at you. She waits until you’ve picked up your end of the sheet, and you do all of the rest without a word.'] },
      { text: '“No.”', do: { flags: { chu_knows: 'lied' }, m: { stress: 6, heresy: 4 } },
        then: ['It’s the first lie you’ve ever told in here. It didn’t feel like anything. You look over at the Second, and she’s looking at the wall.', 'priestess: All right. If you hear who it is, tell her she can come and see me, too. She can’t be very happy.'] },
      { text: 'Ask what else she said.', eejee: 'darley', words: ['Ask.', 'What else?', 'It’s working.', 'Everything.'],
        do: [{ flags: { chu_knows: 'asked' }, stats: { intelligence: 4 } }, { fn: (ctx) => { const id = target(ctx.game); if (id) ctx.game.bond(id).rivalry = Math.min(100, ctx.game.bond(id).rivalry + 5); return id ? [{ text: `${ctx.game.name(id)} ⚔ +5`, tone: 'info' }] : []; } }],
        then: ['She tells you, because she’s worried, and she thinks that you’re worried as well. The girl dreams about it. She’s scared of the sound of her own door. She’s started to count the steps to places.', 'You remember every bit of it. It’ll be extremely useful.', 'priestess: You’re a good girl to ask.', 'You get the corners wrong on that one, and you have to do it again.'] },
    ] },
  ], { priority: 4 }),

  who('after', 'IS SHE EATING', { all: [{ flag: 'chu_knows', eq: 'told' }, TARGET] }, [
    'priestess: Is she eating?',
    'She asks you every time now. She doesn’t have to say who.',
    'player: She had rice! And half of an egg!',
    'priestess: Half.',
    'player: I took the other half! It was for her own.. it made her very angry!',
    'She’s sewing a button on your coat while you’re still in it, so you can’t go anywhere.',
    'priestess: You told me that somebody has to be hated so the other one can be great.',
    'player: Yes!',
    'priestess: Who told you that it had to be you?',
    'You open your mouth. It’s the easiest question in the world, and you’ve got the answer right there.',
    { choice: [
      { text: '“I volunteered.”', do: { stats: { willpower: 5 }, m: { stress: 3 } },
        then: ['She bites off the thread. She’s very close, and she smells of rice.', 'priestess: I wish you hadn’t.', 'She does the top one up for you, right under your chin.'] },
      { text: '“Eejee did.”', do: { m: { heresy: -2, stress: 2 } },
        then: ['She stops with the needle in the air.', 'priestess: How old were you?', 'player: Six!', 'She finishes the button. She puts far too much thread on it, around and around. It’ll never come off.'] },
    ] },
  ], { priority: 3 }),

  who('fringe', 'A TRIM', { bond: 'priestess', gte: 30 }, [
    'priestess: You can’t see out. Sit down.',
    'She puts a tablecloth around your neck and gets the kitchen scissors. Your bangs have been in your eyes for months.',
    'player: Make me look FEARSOME!',
    'priestess: Close your eyes.',
    'It’s nice. The scissors are cold on your forehead. One of the old women’s doing a crossword out loud behind you, and it’s raining into the blue bucket.',
    'Hair goes down your neck. She blows it off your nose.',
    'priestess: There.',
    'You look at yourself in the back of a spoon. It’s crooked. You look like a boy of about eight.',
    { choice: [
      { text: '“I am BEAUTIFUL!”', do: { bond: { priestess: 5 }, m: { stress: -7 }, mood: 1 },
        then: ['pilgrim: You are, dear! Do mine next!', 'By dinner there are four of you who look like boys of about eight.'] },
      { text: 'Ask for the hair, to burn it.', do: { m: { heresy: -2 }, bond: { priestess: 2 } },
        then: ['priestess: Not in here, you’re not. It took me a week to get the smell out the last time.', 'She gives it to the birds. There’s a nest over the door by April, and some of it’s you.'] },
    ] },
  ]),

  who('bucket', 'WHEN I’M TOO OLD', { all: [after(2004, 10), { bond: 'priestess', gte: 35 }] }, [
    'The priestess has got her bad back today, so you’re the one up the ladder. She’s got the bucket.',
    'priestess: You’re good at this.',
    'player: I am good at EVERYTHING!',
    'priestess: I meant them. They like you. They’ve been doing their hair on the days you come.',
    'You look down. There’s a perm down there that wasn’t there last week.',
    'priestess: I won’t be able to get up there forever, you know. Somebody’s going to have to hold the bucket.',
    'player: I will hold the bucket!',
    'priestess: I don’t mean today, Khan.',
    'You’ve got two nails in your mouth. It takes you a while to work out what she’s asking, and then you don’t know where to look.',
    { choice: [
      { text: '“I would like that.”', do: { bond: { priestess: 8 }, m: { stress: -10, heresy: 1 } },
        then: ['It’s out before you’ve thought about it. You can see it, too. You can see yourself with a bad back and a cobweb in your eyebrow, and somebody else’s kid holding the ladder.', 'eejee: ..!', 'The light’s gone very bright, out by the shoes.', 'player: But I have to finish something first.', 'priestess: Yes. I thought you might say that.'] },
      { text: '“The goddesses have something bigger for me.”', do: { stats: { willpower: 6 }, m: { heresy: -3 } },
        then: ['priestess: Have they? What is it?', 'You don’t know. You only know that it’s bigger.', 'She holds up the bucket, and you go back to the hole. You can see right out through it, all the way up.'] },
    ] },
  ], { priority: 3 }),
];

const LATE = [
  late('dishes', 'THE LAST ONE TO LEAVE', null, [
    'You stay behind to help her close up. There’s an order to it. It’s the cards, the cups, the buckets, and then the goddesses.',
    'player: What do you do to the goddesses?',
    'priestess: I say good night.',
    'She does it from the light switch. “Good night,” she says, like you’d say it to someone in the next room, and she’s already looking for her keys.',
    'player: That’s all?! There are ELEVEN night prayers!',
    'priestess: Do them, if you like. I’ve got to be up at three.',
    'You do them. You do the short versions. She waits for you with her coat on, asleep against the door frame.',
    { do: { bond: { priestess: 3 }, m: { stress: -5 } } },
  ]),
  late('count', 'COUNTING THE TIN', null, [
    'Tonight she’s counting the offerings. She tips the tin out on the card table, and you make the piles.',
    'There’s mostly fives and tens in it. There’s a pachinko ball, and a button, and an IOU for a hundred yen signed by one of the old women, and three more the same.',
    'priestess: Six thousand, two hundred and fifteen.',
    'player: That is not even one lunch in Ginza!',
    'priestess: It’s a week of oil. That’s good, for us.',
    'She writes it down in a notebook. You look over her arm. It goes back for pages and pages, and it’s never once a big number.',
    'She lets you put the button in the button jar.',
    { do: { bond: { priestess: 3 }, stats: { intelligence: 3 }, m: { stress: -3 } } },
  ]),
  late('walk', 'THE FLASHLIGHT', VISITS, [
    'You walk the priestess home, since there’ve been bag snatchers. You go in front, with a flashlight and a broom handle.',
    'player: COME OUT, YOU COWARDS! I WILL FEED YOU YOUR OWN HANDS!',
    'priestess: It’s nine o’clock. People have children.',
    'player: (whispering) Come out, you cowards!',
    'She lives over a dry cleaner’s, up a flight of iron stairs. She’s got one room. You can see the end of her bed from the door, and there’s a towel drying on it.',
    'priestess: Will you be all right getting back?',
    'player: I have Eejee!',
    'She looks past you, down the steps, and then she gives you the good flashlight out of her own bag.',
    'priestess: Take this as well.',
    { do: { bond: { priestess: 4 }, m: { stress: -4 } } },
  ]),
  late('radio', 'ENKA HOUR', null, [
    'There’s a radio in the back room, and on Fridays it’s ballads. The priestess puts her feet up on the rice sack and shuts her eyes.',
    'It’s one about a woman who waits at a harbor. He’s not coming back. He’s never coming back in these.',
    'player: She should burn down his HOUSE!',
    'priestess: She loves him.',
    'player: So? She can do both!',
    'She laughs so hard at that that she gets her feet tangled up in the rice. You didn’t know she had a laugh like that. It’s filthy.',
    'You sing the next one together. She does the woman, and you do the sea.',
    { do: { bond: { priestess: 4 }, m: { stress: -7 }, stats: { charisma: 2 } } },
  ]),
  late('teacher', 'WHAT SHE’S HEARD', { all: [DORM, { flag: 'trouble', gte: 30 }] }, [
    'It’s late, and it’s just the two of you with a pot of tea. She’s been turning her cup around for some time.',
    'priestess: A teacher from your school came by. She wanted to know what we teach here.',
    'player: And you told her about the THREE?',
    'priestess: I told her that we teach people to make rice balls.',
    'She’s got dark rings under her eyes. You can see that she’s picking her words, and she’s not used to it.',
    'priestess: They think you got it from us. The way that you are with those girls. I said you didn’t. I’d like to be sure that was the truth.',
    { choice: [
      { text: '“It is all in the book.”', do: { stats: { willpower: 4 }, m: { stress: 3 }, bond: { priestess: -2 } },
        then: ['priestess: I’ve read the book.', 'She drinks her tea. It must be cold by now, and she drinks all of it.'] },
      { text: '“It isn’t from you.”', do: { bond: { priestess: 5 }, m: { stress: -2, heresy: 1 } },
        then: ['player: It is not from here. You’ve only ever given me soup.', 'priestess: Then where is it from?', 'The light’s in the window, on the outside of the glass.', 'You tell her it’s late, and you’d better be going.'] },
    ] },
  ], { priority: 3 }),
];

// ═════════════════════════ TWO DAYS THAT AREN'T LIKE THE OTHERS ═════════════════════════
const DAYS = [
  {
    id: 'khan.church.typhoon', trigger: 'turn', group: 'church', priority: 18, title: 'THE TIN ROOF', sub: 'Fuchū · the typhoon',
    when: { all: [JP, { flag: 'churchFound' }, between([2002, 18], [2002, 19])] },
    beats: [
      'There’s a typhoon coming up the coast, and Tracen’s told everyone to stay indoors. So you’re the only one on the street, and you’re running, and there’s a bicycle rolling along next to you with no one on it.',
      'You kick the door in. All nine of them are in there with their shoes on. The priestess is on the ladder, hanging on to the ceiling with both hands.',
      'priestess: It’s lifting! Khan! I need something heavy!',
      'player: I am HERE!',
      'The entire roof’s going up and down like it’s breathing. Each time it comes up, you can see the sky.',
      '--',
      'You go out of the window with a rope around your middle and seven sandbags, one at a time. The rain’s going sideways. You lie down flat on the tin with your fingers through the holes and your face in the gutter.',
      'player: YOU SHALL NOT HAVE IT! IT IS A VERY POOR ROOF! GO AND TAKE SOMEBODY ELSE’S!',
      'pilgrim: (from inside) What’s she say?',
      'priestess: Khan! That’s enough! Come in now!',
      'eejee: ..!',
      'They’re up there with you! They came all the way up, and they’re whipping about on the top of the ridge, laughing.',
      { fx: 'eejee', side: 'left' },
      { choice: [
        { text: 'Stay up there until it’s over.', eejee: 'darley', words: ['Stay!', 'Look at it!', 'Be brave!', 'Ha ha ha!'], do: { stats: { willpower: 10, strength: 6 }, m: { energy: -20, stress: -4 }, bond: { priestess: 6 } },
          then: ['You’re on that roof for three hours. You sing the entire book. When a sheet goes, you grab it, and it takes the skin off the inside of your arm from the elbow to the wrist, and you put it back and lie on it.', 'Then it’s just rain. You can’t open your hands. The priestess has to come up and undo your fingers one by one, and she’s crying, and she’s so angry that she can’t speak.', 'It held.'] },
        { text: 'Come in. Hold it from the inside.', do: { stats: { strength: 8 }, m: { energy: -12, stress: -8 }, bond: { priestess: 8 } },
          then: ['She pulls you in by the rope. Then it’s all eleven of you, on the benches, with your hands flat on the ceiling, pushing. The one with the bad hip’s standing on the card table.', 'You go up when it goes up, and you hang on. You do all of the hymns, and they do the harmony. The far corner tears off around four and it takes the scarves with it.', 'The rest of it held. There are eleven of you soaked to the skin and yelling, and somebody goes to put the soup on.'] },
      ] },
      'You sleep on the front bench under six cardigans. In the morning the sky’s completely clean, and there’s a stranger’s bicycle in the radishes.',
    ],
  },
  {
    id: 'khan.church.incense', trigger: 'turn', group: 'church', priority: 18, title: 'ELEVEN BOXES', sub: 'Fuchū · winter',
    when: { all: [JP, { flag: 'churchFound' }, between([2004, 1], [2004, 6])] },
    beats: [
      'There are eight pairs of shoes on the shelf. You count them again.',
      'The priestess is sitting on the front bench. She hasn’t got anything in her hands, and you’ve never seen that before.',
      'priestess: It was in her sleep, Khan. She was eighty-eight. Her neighbor went in with the paper.',
      'It’s the deaf one. It’s the one who stole your incense. She said that you looked thin on Sunday.',
      'player: But I prayed for her. I pray for all of you. I did it yesterday.',
      'priestess: I know that you did.',
      'player: I asked them not to! I said nobody this winter!',
      'You’ve got her cushion. You don’t know when you picked it up. It’s got a dent in it.',
      { choice: [
        { text: '“Then they didn’t hear me.”', do: { m: { stress: 6, heresy: 3 }, bond: { priestess: 4 } },
          then: ['priestess: Nobody in this whole town could miss hearing you.', 'She’s holding on to the back of your coat, and you’re letting her.', 'priestess: They don’t do it like that. I wish that they did. I’d have asked for a few things myself.'] },
        { text: '“She is with the goddesses!”', do: { m: { stress: 3, heresy: -2 }, stats: { willpower: 4 } },
          then: ['You say it the way that you always say it. It comes out much too loud, and it stops very suddenly.', 'priestess: Yes. And we’ve still got to do the dishes.', 'You cry all the way through the dishes. She gives you the big pot, so that it’ll last.'] },
      ] },
      '--',
      'You carry her. You have the front left corner. The eight of them walk behind you in their black coats, very slowly, because of the hip.',
      'You sing the entire way, and for the first time you don’t have to hold any of it back. She always did like to be able to hear it.',
      'Her neighbor’s waiting at the church when you get back, with a shopping bag. She says that this was in the closet, and there’s a label on it with a drawing of a girl on a roof.',
      'It’s incense. It’s eleven boxes, the good kind. It must’ve been every one that shop ever had in.',
      'You light one stick from somebody’s candle and stand it in front of the Second. You put the rest under your bed. You’re not going to be out of it for years.',
      { do: { m: { stress: -6 }, bond: { priestess: 6 } } },
      '--',
      'It’s eight for a month. Then the woman from the pickle shop comes in one Sunday to get out of the rain, and she asks if anyone’s sitting there.',
    ],
  },
];

export default {
  events: [FOUND, ...PRAY, ...WORK, ...OFFER, ...PREACH, ...VIGIL, ...PRIESTESS, ...LATE, ...DAYS],

  chatter: {
    priestess: [
      'The priestess hands you a hammer. You don’t get to sit down until four, and then there’s soup.',
      '“Eat something,” the priestess says. You do, and she watches you do it with her elbows on the table.',
      'You and the priestess wash all the cups. She tells you which of the old women was a beauty. It was all of them, apparently.',
      'The priestess is asleep, so you sit next to her and glare at anyone who coughs.',
      'You read the priestess your new sermon. She asks if the part with the entrails could be shorter.',
      'You help the priestess carry the oil in from the alley. She takes it from the door.',
      'The priestess teaches you how to get candle wax out of a tablecloth. You need brown paper and an iron, and you’ve got to not talk.',
      'You tell the priestess about your week. She stops you now and then to ask if somebody was all right.',
      'The priestess has got a cold. You make her sit down, and you run the church for an afternoon, and there’s only one fight.',
      'You and the priestess plant the radishes. She says it might be best if you didn’t speak to them.',
      { when: COLD, text: 'You scrape the frost off the inside of the window with a card from the old maid deck. The priestess is wearing two hats.' },
      { when: HOT, text: 'It’s too hot to pray. The priestess cuts up a watermelon, and you all sit on the step and spit the seeds at the drain.' },
      { when: { flag: 'chu_stopped', eq: 'milk' }, text: 'The priestess looks at your hands before she says hello. Then she says hello.' },
      { when: { flag: 'chu_knows', eq: 'told' }, text: 'The priestess asks after her again. You say that she’s very well. You say it to the floor.' },
      { when: { flag: 'trouble', gte: 40 }, text: 'You’re at the church most of the day. The priestess finds you things to do, and she doesn’t ask why you’re not with your friends.' },
      { when: { wins: 'graded', gte: 1 }, text: 'The priestess heard your race on the radio at the factory. She says that she put her glove in somebody’s rice.' },
    ],
  },
  giftLines: {
    priestess: {
      love: ['{who} turns it over a few times. “You shouldn’t have,” she says, and she goes into the back for a while, and her eyes are pink when she comes out.'],
      like: ['{who} thanks you, and asks what it cost, and thanks you again. She uses it the same day.', '{who} says it’s just what they needed. It’s in the middle of the card table by Sunday.'],
      neutral: ['{who} says thank you. She’ll find somebody who can use it.', '{who} puts it on the shelf with the lost gloves, but at the front.'],
      dislike: ['{who} says that it’s very kind of you. She’s holding it a bit away from herself.'],
      repeat: ['{who} says that they’ve got one, but the man under the bridge hasn’t, so he can have this one.'],
    },
  },
};
