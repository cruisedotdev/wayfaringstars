// Agnes Khan's career: Black Caviar, next door in 216. Two complete sides in one file.
//   FRIENDS  the girl who's scared of the wardrobe and calls home at nine (until she's the oath)
//   OATH     the unbeaten sprinter Khan swears to the top of the world, 1,200 meters to 2,400
// push / raceday are played by rites.js. khan.break(2).caviar and khan.back.caviar are called by mech.js.
//
// Flags set here: sore_caviar (her parents at nine, and being looked at) · cav_mum (Khan's talked to her
// mum on the phone) · cav_looked (the photographer) · cav_cover (she knitted the drum a cover) ·
// cav_hymn · cav_dark (the bushfire) · cav_wardrobe · cav_told (she knows about the oath) · cav_guard
// (König walks her down to the phone) · cav_hate (she's said it out loud) · cav_parcel · cav_losses (races
// she's lost, counted at turn start) · cav_heard (Khan was outside 216 when she broke)
import { afterBreak, addStrain, addDrive, strainOf } from './mech.js';

const OATH = { flag: 'oath', eq: 'caviar' };
const FRIEND = { not: OATH };
const PROG = { all: [{ phase: 'program' }, { notFlag: 'expelled' }] };
const F = { all: [FRIEND, PROG] };
// Next door: during the Program, until Khan moves out of 214.
const HALL = { all: [PROG, { notFlag: 'dormD' }] };
const FH = { all: [FRIEND, HALL] };
// Under oath and running.
const RUN = { all: [OATH, { notFlag: 'oathLost' }, { notFlag: 'oathOut' }] };
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const HERE = { not: STEPPE };
// Khan can still walk into Dormitory B: she's a student, or she stayed on in 2005.
const DORM = { all: [{ notFlag: 'expelled' }, { not: { flag: 'kHome', in: ['church', 'steppe'] } }] };
// In 214, through the wall from her (2005 too). HERE and not DORM: at the church, or expelled.
const NEXT = { all: [DORM, { notFlag: 'dormD' }] };
const OUT = { all: [HERE, { not: DORM }] };
// 2005: König's in Europe, and Caviar has 216 to herself. (Not `phase: post`: being expelled starts that early.)
const ALONE = { calYear: { gte: 2005 } };
// Flora's still at Tracen, and she's still speaking to Khan.
const FLORA = { all: [{ met: 'flora' }, { here: 'flora' }, { not: { flag: 'oath', eq: 'flora' } }] };
const WINTER = { month: [11, 12, 1, 2, 3] };
const drive = (n) => ({ fn: (ctx) => (ctx.game.state.kh?.push?.caviar?.drive ?? 0) >= n });
const LONG_G1 = { fn: (ctx) => (ctx.game.state.lastCastResults || []).some((r) => r.id === 'caviar' && r.place === 1 && r.grade === 'G1' && (ctx.game.content.calendar.byId[r.raceId]?.distance ?? 0) >= 2000) };
const under = (n) => ({ fn: (ctx) => (ctx.game.state.kh?.push?.caviar?.drive ?? 0) < n });
const ranking = (n) => ({ flag: 'oathBest', gte: 1, lte: n });
// Khan let her go after the first break, and she's still about (a second break and the war set oathLost too).
const DROPPED = { all: [OATH, PROG, { flag: 'oathAfter', eq: 'drop' }] };
// König isn't standing outside the phone booth with her arms folded.
const NO_GUARD = { any: [{ notFlag: 'cav_guard' }, ALONE] };
const cost = (n) => ({ do: { fn: addStrain(n, 'caviar') }, silent: true });

// ═════════════════════════ FRIENDS ═════════════════════════

const MEET = [
  {
    id: 'khan.cav.meet', trigger: 'turn', group: 'cavArc', priority: 7, chance: 0.7,
    when: { all: [PROG, { calYear: 2002 }, { turn: { gte: 2, lte: 9 } }, { met: 'caviar' }] },
    title: 'ROOM 216', sub: 'Dormitory B',
    beats: [
      'The doors on the second floor haven’t been blessed, so you’re doing them from left to right with a bowl of milk and two fingers.',
      'You’ve just finished 216 when it opens. Caviar’s got a towel around her neck, and she looks at the milk running down the paint.',
      'caviar: Oh! Did I spill that? I’ll get a cloth!',
      'player: You shall not touch it! That is a blessing!',
      'caviar: Oh. Okay! Thank you. Do I wipe it off later, or does it stay?',
      'player: It stays!',
      'caviar: Will it smell?',
      'It will, by about Thursday. You tell her that’s how she’ll know it’s working.',
      'You’ve been meaning to ask her about something since the ceremony.',
      'player: Is it true that you have never lost?',
      'caviar: Not yet! I’ve been really lucky.',
      'player: Then who do you hate?',
      'caviar: Sorry, who do I what?',
      'player: When you run! There is a girl in front of you, and you want to break her in half! Who is she?',
      'caviar: There, um. There isn’t usually a girl in front of me.',
      'You’ve never heard of such a thing. You feel rather sorry for her. What does she get out of bed for?',
      { prompt: 'She’s still holding the towel.', choice: [
        { text: 'Bless her legs too.', do: { bond: { caviar: 5 } },
          then: [
            'You crouch down and paint a stripe of milk on each shin. She hops on the spot.',
            'caviar: That’s freezing!',
            'player: Good! Now they will not break!',
            'caviar: Can you do my roommate’s? She’s really tall, so you might need more milk. Actually, maybe don’t do my roommate.',
          ] },
        { text: '“Somebody will beat you one day.”', do: { bond: { caviar: 2 }, rivalry: { caviar: 2 } },
          then: [
            'player: A girl shall come along one day and beat you! You should look forward to it!',
            'caviar: I do, a bit. Is that bad?',
            'You had a lot more to say about it, but you weren’t ready for that answer.',
          ] },
        { text: 'Ask about the lamp behind her.', do: { bond: { caviar: 4 } },
          then: [
            'There’s a small pink lamp on her bedside table. It’s on, at ten in the morning.',
            'player: Are you afraid of the dark?',
            'caviar: Yeah.',
            'She just says it. Most girls would’ve told you it’s for reading.',
            'player: Then I shall leave you a candle as well! You will need a spare!',
          ] },
      ] },
    ],
  },
];

// social:caviar — ordinary days next door.
const social = (ev) => ({ pool: 'social:caviar', card: false, sub: 'Black Caviar', ...ev, when: ev.when ? { all: [F, ev.when] } : F });
const SOCIAL = [
  social({
    id: 'khan.cav.s.milo', once: true, title: 'MILO', when: HALL,
    beats: [
      'Caviar’s made you a Milo. It’s a chocolate malt drink that her mum posts over in a green tin, and Caviar gives it to anyone who sits down.',
      'You put salt in it.',
      'caviar: Oh! Is that what you do?',
      'player: Milk without salt is for calves!',
      'caviar: Can I try yours?',
      'She takes a mouthful and doesn’t swallow it. Her eyes are watering.',
      'caviar: It’s really nice!',
      'player: You lie like a small child! Swallow it!',
      'She gets it down. Then she wants to know how to make the real one, the salty milk tea you grew up on, so you tell her, and she writes it on the back of a phone card. You only know the amounts in handfuls.',
      'A week later there’s a flask outside 214. She’s made it with a tea bag and about half a cup of table salt. It’s horrible. You drink all of it.',
      { do: { bond: { caviar: 4 }, m: { stress: -4 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.cards', once: true, title: 'FIVE HUNDRED', when: { all: [{ met: 'konig' }, FLORA] },
    beats: [
      'Caviar needs a fourth for cards. König’s already sitting down, and Flora’s your partner.',
      'The game’s called Five Hundred. You say how many tricks you’re going to take, and then you have to take them.',
      'player: Ten! No trumps! The goddesses are in my hand!',
      'flora: Show me your face a second, hon. Oh, hell.',
      'You take two.',
      'Caviar takes the rest. She doesn’t blink and she doesn’t talk, and she puts her last card down so gently that it takes you a moment to see it’s killed you.',
      'caviar: Good game! You were really brave!',
      'konig: You had no aces.',
      'player: I had faith.',
      { prompt: 'Caviar’s already shuffling.', choice: [
        { text: 'Bid ten again.', do: { bond: { caviar: 2, flora: -1 }, stats: { willpower: 3 } },
          then: ['You bid ten again. Flora puts her head down on the table.', 'flora: Sweetheart, I’m begging you.', 'You take three this time, so it’s going up.'] },
        { text: 'Ask her how she does it.', do: { bond: { caviar: 3 }, stats: { intelligence: 4 } },
          then: ['caviar: I just count what’s gone! And you shout when you’ve got a good one, so that helps.', 'player: I do not shout!', 'The girl in the next room bangs on the wall.'] },
      ] },
    ],
  }),
  social({
    id: 'khan.cav.s.drum', once: true, title: 'THE DRUM', when: { all: [{ bond: 'caviar', gte: 12 }, HALL] },
    beats: [
      'Caviar wants to know if she’s allowed to hit your drum.',
      'caviar: Just one go. I hear it every morning, so I feel like I know it a bit.',
      'She taps it with two fingers.',
      'player: What was that? Are you waking up a baby? Hit it!',
      'caviar: I did!',
      'player: Hit it as if you hate it!',
      'caviar: I don’t hate it, though!',
      'She looks at the door first. Then she lifts her arm and hits it with all of twelve hundred meters behind it, and the milk jumps out of the bowl.',
      'caviar: Oh my goodness! Sorry! Was that– can I do it again?',
      'She does it again. She does it until the girl upstairs starts stamping, and then she stops dead with both hands behind her back, laughing so hard that she has to sit down on your floor.',
      'You didn’t know she had that in her. She should let it out more.',
      { do: { bond: { caviar: 4 }, castStress: { caviar: -12 }, m: { stress: -5 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.wrestle', once: true, title: 'WRESTLING', when: { all: [{ bond: 'caviar', gte: 10 }, HALL] },
    beats: [
      'You want to wrestle. Flight said no, and Lüft said “dude, no,” so you’ve come next door.',
      'caviar: What are the rules?',
      'player: There is one! If anything touches the ground except your feet, you lose!',
      'caviar: That’s it? Is there a time limit?',
      'player: Some of them last until it is dark!',
      'You go out on the grass behind the dorm in bare feet, and you get a good grip on the back of her jacket. You’ve been doing this since you could stand up. She’s been told about it for four minutes.',
      'Next thing you’re looking at the sky.',
      'caviar: Are you okay?! I just stood up! I only stood up, I swear!',
      'Her legs are the size of your waist. You forgot about that.',
      { prompt: 'She’s got both hands over her mouth.', choice: [
        { text: 'Again.', do: { bond: { caviar: 4 }, stats: { strength: 5 }, m: { energy: -4 } },
          then: ['player: Again! AGAIN! That was magnificent!', 'She throws you nine more times. By the end she’s stopped saying sorry, and you’ve got grass in your ears, and you haven’t had this much fun since you left the steppe.'] },
        { text: 'Teach her the winner’s dance.', do: { bond: { caviar: 5 }, m: { stress: -6 } },
          then: ['The winner has to dance like an eagle, with her arms out, around the loser. You explain that it’s the law.', 'caviar: Here? Outside? People can see!', 'She does about a third of it, bright red, flapping from the elbows, and then she runs in through the laundry door.'] },
      ] },
    ],
  }),
  social({
    id: 'khan.cav.s.wardrobe', once: true, title: 'THE WARDROBE', when: { all: [{ bond: 'caviar', gte: 15 }, HALL] },
    beats: [
      'Caviar’s wardrobe door won’t stay shut, and she doesn’t like it.',
      'caviar: It opens in the night. By itself. König says it’s the hinge.',
      'player: And what do you say?',
      'caviar: I say it’s the hinge too, in the daytime.',
      'So you go and look. There’s a coat in there, some shoes and a bag of wool. You get in, and you pull the door shut behind you so hard that it jams, to show her that a person can be in there and be completely fine.',
      'It’s very dark, and it smells of mothballs. After a while you feel around for the handle.',
      'There’s only a handle on the outside.',
      'player: Caviar.',
      'caviar: Yeah?',
      'player: Open the door.',
      'caviar: Is there something in there?',
      'player: I am in here! Open it!',
      'She has to stand there for a bit first, with her hand on it, working up to it. You can hear her breathing. Then she pulls it open, and she’s gone white, and she grabs you by the sleeve and drags you out.',
      'caviar: It’s okay! I got you! It’s okay!',
      'She’s so proud of herself that you don’t tell her you were never in any danger.',
      { do: { bond: { caviar: 6 }, flags: { cav_wardrobe: true }, castStress: { caviar: -8 }, m: { stress: -4 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.hymn', once: true, title: 'THE SHOWERS', when: { all: [{ bond: 'caviar', gte: 8 }, HALL] },
    beats: [
      'You sing in the shower. Today somebody two stalls down is humming along.',
      'player: Who dares?!',
      'caviar: Sorry! It’s me! I just know it by now. You do that one on Wednesdays.',
      'You make her come in at the second verse. She’s got a small, clear voice that goes where she points it, and she doesn’t know a word of Mongolian, so she sings the noises.',
      'She sings “my enemies are ash” as if it’s about a nice day out.',
      'caviar: What’s it about?',
      'player: The Third Goddess burning a city!',
      'caviar: Oh. It’s such a happy tune, though!',
      'By the last verse there are four girls in the shower room telling you both to shut up. You take it as an encore.',
      { do: { bond: { caviar: 4 }, flags: { cav_hymn: true }, stats: { charisma: 3 }, m: { stress: -6 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.buna', once: true, title: 'SUNDAY COFFEE', when: { all: [{ bond: 'caviar', gte: 20 }, HALL] },
    beats: [
      'Caviar’s dad has posted her a bag of green coffee beans and a little clay pot, and she wants to do it properly, the way he does it on Sundays.',
      'She roasts them in a pan on the hot plate until 216 is full of smoke. Then she lights a lump of incense on a saucer.',
      'You sit up.',
      'player: Why is there incense?',
      'caviar: You just always have it! It’s how they do it where Dad’s from. And you have to have three cups, or it’s rude.',
      'player: Three?',
      'caviar: Yeah, there’s a name for each one. Um, abol, tona, and the third one’s baraka. That one means blessing.',
      'You put your cup down. You have to, because your hand’s shaking.',
      'player: Incense. Three cups. And a blessing on the third! Caviar, your father is one of the faithful!',
      'caviar: He’s a farmer.',
      'player: Does he know?!',
      { prompt: 'She’s pouring you the second one.', choice: [
        { text: 'Drink one for each goddess.', do: { bond: { caviar: 5 }, m: { heresy: -4, stress: -4, gGodolphin: 1 } },
          then: ['You say a prayer over each cup, and she waits for you to finish before she pours the next. It’s very bitter, and it’s the best coffee you’ve ever had.', 'You don’t sleep until Tuesday.'] },
        { text: 'Write her father a letter.', do: { bond: { caviar: 4 }, stats: { charisma: 3 } },
          then: ['You write him two pages about his destiny. Caviar translates it at her desk, with a lot of crossing out.', 'He writes back the next month. He says thank you for the lovely letter, he’s glad she’s got a friend with some spirit, and he’s put in a photo of his best hen.'] },
      ] },
    ],
  }),
  social({
    id: 'khan.cav.s.kanji', once: true, title: 'THE JAPANESE TEST',
    beats: [
      'Caviar has a Japanese test on Friday, and she’s asked you to help, because you’re “so good at talking.”',
      'You learned most of your reading from scripture. It takes about ten minutes for this to become a problem.',
      'player: This one! Read it!',
      'caviar: Um. “Repent”?',
      'player: Perfect! And this?',
      'caviar: “Slaughter.” Khan, is there going to be “slaughter” on the test?',
      'player: There is slaughter in every test!',
      'caviar: I think it’s going to be about a train station.',
      'You don’t know the one for “ticket gate” yourself, if you’re honest. You look it up together. She writes it out in neat little rows with her tongue between her teeth, and you do a row as well.',
      'She gets seventy-one. For the question “What will you do at the weekend?” she wrote “I will atone,” and the teacher gave her a circle and a question mark.',
      { do: { bond: { caviar: 3 }, stats: { intelligence: 4 }, m: { stress: -2 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.sick', once: true, title: 'THE SECOND TOILET', when: { bond: 'caviar', gte: 18 },
    beats: [
      'Caviar wants to ask you something, and she wants you to say if it’s weird.',
      'caviar: Before a race, are you sick?',
      'player: Sick how?',
      'caviar: Like sick, sick. I always go in the second toilet, because the first one’s got no lock. And then I wash my face and go out and win. And then they put me in front of the cameras, and I think they can smell it.',
      'You’ve seen her on the podium. You thought she held the flowers up to her face because she liked them.',
      { prompt: 'She’s picking at the edge of her sleeve.', choice: [
        { text: 'Teach her a prayer for it.', do: { bond: { caviar: 5 }, m: { heresy: -2, gGodolphin: 1 } },
          then: ['You teach her the short one to the Second Goddess, the one for before a storm. It’s eleven words long. She gets it in two goes and says it under her breath the way you’d hum in a lift.', 'caviar: Does it work if I don’t, um. If I’m not sure about her?', 'player: She does not mind! She is sure about you!'] },
        { text: 'Tell her you are, too.', do: { bond: { caviar: 6 }, castStress: { caviar: -10 } },
          then: ['player: Every time.', 'caviar: Really? You?', 'player: In Hanshin I was sick in my own hat.', 'It’s true, too. She laughs until she’s got the hiccups, and she asks you which toilet you use, and it’s the second one.'] },
        { text: 'Offer to break the cameras.', do: { bond: { caviar: 3 } },
          then: ['player: Give me the names of the newspapers, and I shall break every camera they own!', 'caviar: No! No, please. That’d make them come more.', 'She’s right about that. You put it off for now.'] },
      ] },
    ],
  }),
  social({
    id: 'khan.cav.s.fan', once: true, title: 'A LETTER FROM BALLARAT', when: { fn: (ctx) => ctx.game.state.absTurn >= 14 },
    beats: [
      'Caviar’s had a letter from a nine-year-old in Ballarat, and she’s been trying to answer it for three days.',
      'It’s in green felt pen. The girl wants to know if Caviar’s ever scared, and what her favorite animal is, and if she can have one of her shoes.',
      'caviar: What do I say? If I say I’m scared, she’ll be scared. If I say I’m not, that’s a lie.',
      'player: Tell her fear is a dog! You feed it, and it guards you!',
      'caviar: Is that in your book?',
      'player: It should be!',
      'She writes it down. Then she writes for an hour with her arm curled around the page so you can’t see, and she puts one of her old racing shoes in a box, wrapped in a tea towel.',
      'caviar: I like this bit. When it’s just one of them and I can’t see her looking at me.',
      { do: { bond: { caviar: 4 }, m: { stress: -3 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.want', once: true, title: 'THE BACK STEPS', when: { bond: 'caviar', gte: 35 },
    beats: [
      'You and Caviar are sitting on the back steps with your boots off, sharing a bag of mandarins.',
      'caviar: What do you want to win?',
      'player: I? Nothing!',
      'caviar: But you train so hard. You’re out there before me sometimes.',
      'player: I must be close behind them when they turn around! If I am slow, they have no reason to be afraid of me!',
      'caviar: So it’s all for them.',
      'player: Yes!',
      'caviar: And then what do you get?',
      'You’ve got a very good answer to this one. You’ve given it to priests. You open your mouth and it isn’t there, so you eat a mandarin.',
      'caviar: I’d clap for you. If you won something. I’d be really loud.',
      { do: { bond: { caviar: 5 }, m: { stress: -4, mood: 0 }, stats: { willpower: 3 } } },
      'She’s got a bit of peel stuck on her chin.',
    ],
  }),
  social({
    id: 'khan.cav.s.biscuits', once: true, title: 'THE COMMUNAL KITCHEN', when: { bond: 'caviar', gte: 14 },
    beats: [
      'Caviar’s in the kitchen with oats and golden syrup, making Anzac biscuits. You’re in there making buuz. There’s one table.',
      'caviar: You can have that end! I’ll scrunch up!',
      'You roll the dough out thin and show her how to pinch the dumplings shut, eighteen folds, with a hole left at the top for the steam. Hers look like they’ve been in a fight. She keeps them all on one plate so that no one else gets a bad one.',
      'caviar: My lola does these with pork and a wrapper you buy. She’s so fast. She does them while she’s telling you off.',
      'player: My grandmother also!',
      'Her biscuits come out flat and stuck together. You eat fourteen. You have to chew each one for about a minute.',
      'player: These are like leather!',
      'caviar: That’s how they’re meant to be!',
      'player: They are excellent! Soldiers should eat this!',
      'caviar: They did, actually. That’s what they’re for.',
      { do: { bond: { caviar: 4 }, m: { energy: 8, stress: -5 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.shoes', once: false, cooldown: 7, title: 'HER RACING SHOES', when: { bond: 'caviar', gte: 10 },
    beats: [
      'Caviar brings you her racing shoes to bless. She started asking after the second time.',
      { random: [
        ['You do the left one for speed and the right one for the way home.', 'caviar: Which one’s which again?', 'player: Do not mix them up!', 'She writes L and R on the insoles in pen, even though they’re shoes.'],
        ['You say the long one over them, with the drum. She stands there holding her elbows and says thank you after each verse, so it takes a while.'],
        ['There’s a stone stuck in the tread. You dig it out with your thumbnail and keep it for your shelf.', 'caviar: Is it a special stone?', 'player: It has been to the finish line before anybody else!', 'She goes pink. She says it’s probably from the car park.'],
        ['You put a drop of milk in the toe of each one.', 'caviar: So it’s going to be a bit wet?', 'player: Only for the first two hundred meters!'],
      ] },
      { do: { bond: { caviar: 3 }, m: { heresy: -1, stress: -2 } } },
    ],
  }),
  social({
    id: 'khan.cav.s.small', once: false, cooldown: 4, weight: 6, title: '216', when: HALL,
    beats: [
      { random: [
        ['Caviar’s knitting. You hold the wool for her with both arms out, and you’re not allowed to talk with your hands, so you hardly say a thing for half an hour.', 'caviar: You’re being so good!'],
        ['She’s sorting the floor’s recycling into three bags. You help. She rinses the yogurt pots, all of them, even the ones that aren’t hers.', 'player: Why do you wash other people’s rubbish?', 'caviar: So it doesn’t smell for the man who picks it up.', 'That hadn’t crossed your mind, and you’ve read a lot of books about goodness.'],
        ['You lie on 216’s floor and she lies on her bed, and she reads you a magazine her mum sent from home. It’s all about a cricketer who left his wife.', 'player: He shall burn!', 'caviar: He’s got a new show, actually.'],
        ['She asks you to do the back of her hair, because she can’t reach. You braid it the way your grandmother braids yours, tight enough to lift her eyebrows.', 'caviar: Ow! It’s lovely! Ow!'],
        ['She’s got a cold. You bring her an onion to hold.', 'caviar: Do I eat it?', 'player: You hold it!', 'She holds it for the entire afternoon. When you look in at dinner she’s asleep with it in her fist.'],
      ] },
      { do: { bond: { caviar: 3 }, m: { stress: -4 } } },
    ],
  }),
];

// evening:caviar and her invitations.
const evening = (ev) => ({ pool: 'evening:caviar', card: false, sub: 'Black Caviar', ...ev, when: ev.when ? { all: [F, ev.when] } : F });
const EVENING = [
  evening({
    id: 'khan.cav.e.nine', once: true, priority: 3, title: 'NINE O’CLOCK', when: { all: [HALL, { bond: 'caviar', gte: 8 }] },
    beats: [
      'At nine every night Caviar’s in the phone booth in the lobby with a stack of phone cards on the shelf. Tonight she sees you through the glass and pushes the door open with her foot.',
      'caviar: …no, Mum, I’m eating! I had two bowls! Khan’s here, she’s the one with the drum. Do you want to say hi? She wants to say hi!',
      'The receiver’s warm from her ear.',
      '“Is that the loud one?” says her mum. “Hello, darling!”',
      'player: Greetings! I am Agnes Khan! Your daughter has excellent legs and a good heart!',
      '“Oh, she’s lovely! Hon, she’s lovely!” There’s a man’s voice behind her, and a dog. “Now listen. Are you two girls looking after each other?”',
      'player: I have prayed for her!',
      '“Good. You keep an eye on her for me, all right? She won’t tell you when she’s sad. She just gets very helpful.”',
      'Then she wants her daughter back. Caviar says love you, love you, bye, love you, and hangs up, and stands there with her hand still on the receiver.',
      'caviar: They wait up for it. It’s really late there. If I miss one, I don’t think any of us would sleep.',
      'player: Have you ever missed one?',
      'caviar: Not one! Not since I got here.',
      'eejee: ..!',
      'The light has come in close and filled up the glass of the booth. They want you to remember what time it is.',
      { do: { flags: { sore_caviar: true, cav_mum: true } }, silent: true },
      { prompt: 'Caviar’s squaring up her used cards.', choice: [
        { text: '“You are lucky.”', do: { bond: { caviar: 5 } },
          then: [
            'player: You are lucky.',
            'caviar: I know. Do you call your mum?',
            'player: She is with the goddesses. My father also.',
            'caviar: Oh. Oh, Khan.',
            'She’s hugging you before you can do anything about it. She’s very strong. You wait for it to be over, and then you notice it is over, and you’re the one still holding on.',
          ] },
        { text: 'Wait with her tomorrow too.', do: { bond: { caviar: 4 }, m: { stress: -4 } },
          then: ['You’re on the bench by the shoe lockers the next night, too. She talks for twenty minutes about nothing and laughs at all of it. You eat a bag of crisps and listen to somebody else’s family.'] },
        { text: 'Ask what the used cards are for.', do: { bond: { caviar: 3 }, stats: { intelligence: 2 } },
          then: ['caviar: I keep them! I’ve got an album. That one’s Mt. Fuji, and that one’s from the night I won the Centaur. No, hang on, that’s the night Biscuit ate the soap.', 'Biscuit’s the dog. He’s fourteen, he’s deaf, and he was fine.'] },
      ] },
    ],
  }),
  evening({
    id: 'khan.cav.e.dark', once: true, priority: 2, title: 'NO POWER', when: { all: [HALL, { bond: 'caviar', gte: 18 }, { month: [7, 8, 9, 10] }] },
    beats: [
      'There’s a typhoon over Fuchū, and at twenty to ten the lights go out in Dormitory B.',
      'Girls scream for fun up and down the corridor. Under that, from next door, there’s one who isn’t doing it for fun.',
      'You take your candle and go. König’s stuck at the gym. Caviar’s sitting on the floor with her back against the bed and her hands flat on the carpet, looking at the place where her lamp is.',
      'player: I am here! I have fire!',
      'caviar: Not fire. Please, not– can you put it in something?',
      'You stand the candle in the sink and leave the door open, so there’s only a bit of yellow on the tiles. She looks at that instead.',
      'caviar: When I was seven, there was a bushfire two farms over. The power went, and Dad went out with the truck to help, and he didn’t come back until it was light. You could see it from the kitchen. It just sat there on the hill.',
      'player: Did he come back?',
      'caviar: Yeah. He had no eyebrows. It was fine. It’s stupid, it was completely fine.',
      { do: { flags: { cav_dark: true } }, silent: true },
      { prompt: 'The window’s rattling. She’s got hold of your sleeve.', choice: [
        { text: 'Stay until the lights come on.', do: { bond: { caviar: 7 }, castStress: { caviar: -15 }, m: { gGodolphin: 1.5 } },
          then: ['You sit down next to her. You don’t tell her a story, and you don’t tell her to pray, because she hasn’t asked. The two of you look at the sink.', 'At ten past two the lamp comes on by itself, very pink, and she lets go of your sleeve. The wool’s stretched. It never goes back.'] },
        { text: 'Tell her you hate fire as well.', do: { bond: { caviar: 8 }, m: { stress: 3 } },
          then: ['player: I do not like it either.', 'caviar: Really? But you’ve got candles all over your shelf.', 'player: That is how I know where it is.', 'She thinks that over for a while. Then she moves up, so that you can lean on the bed as well.'] },
      ] },
    ],
  }),
  evening({
    id: 'khan.cav.e.tape', once: true, title: 'HER MUM’S SOAP', when: HALL,
    beats: [
      'Caviar’s mum tapes a soap for her and posts it over, six episodes to a cassette. Tonight you’re allowed to watch, if you don’t shout.',
      'It’s about people who live on one street in Melbourne. A man in a tie is kissing a woman who isn’t his wife.',
      'player: Who is that? Where is his wife?!',
      'caviar: She’s at the hospital. She’s a doctor. No, he’s the doctor.',
      'player: She must be told! Caviar, she must be TOLD!',
      'caviar: It’s from last April. She knows by now.',
      'You watch all six. The wife finds out in the fifth one, in the kitchen, with a tea towel over her shoulder, and she doesn’t scream at him, she just asks how long. You have to walk around the room.',
      'caviar: There’s another tape coming on the eleventh!',
      'player: I shall fast until then!',
      { do: { bond: { caviar: 5 }, m: { stress: -9 } } },
    ],
  }),
  evening({
    id: 'khan.cav.e.stars', once: true, title: 'THE WRONG STARS', when: { bond: 'caviar', gte: 25 },
    beats: [
      'Caviar wants to see the stars from the roof, so you hold the fire door open with your boot and the two of you lie down on the concrete.',
      'caviar: They’re all wrong here. I keep looking for the Cross, and it isn’t there.',
      'player: What cross?',
      'caviar: The Southern Cross. It’s on our flag! You can only see it from the bottom half.',
      'There are stars you’ve never seen. You knew that, you suppose, the way you know there are countries. But you’ve been naming the sky since you were six, and it turns out you’ve only got half of it.',
      'player: Who looks after those ones?',
      'caviar: I don’t know. Do they need looking after?',
      { prompt: 'She’s waiting to hear what you think.', choice: [
        { text: 'Ask her to draw them for you.', do: { bond: { caviar: 5 }, m: { gGodolphin: 1.5 }, stats: { intelligence: 3 } },
          then: ['She draws them on your arm in biro, four big ones and a little one. You leave it on for as long as you can. By Sunday it’s only the little one.'] },
        { text: 'Give them to her.', do: { bond: { caviar: 6 } },
          then: ['player: You will! From today, those are yours! I have too many already!', 'caviar: You can’t just give me stars.', 'player: I have done it! It is done!', 'She’s quiet for a bit. Then she asks if she has to feed them.'] },
      ] },
    ],
  }),
  evening({
    id: 'khan.cav.e.floor', once: true, title: 'A SLEEPOVER', when: { all: [HALL, { bond: 'caviar', gte: 30 }, { met: 'konig' }] },
    beats: [
      'Caviar’s never been to a sleepover, so you’re having one, on the floor of 216.',
      'There’s a plan. She’s written it down. It says “snacks, nails, scary story, breakfast.”',
      'You do the snacks. You let her paint your nails black and salmon pink, one of each, because those are the only two she’s got. Then you tell her the scary story, and you get as far as the bit with the well.',
      'caviar: Can the story be about something else?',
      'player: It gets better!',
      'caviar: Does the girl get out?',
      'She does not get out. You look at Caviar’s face, and you tell her the girl gets out.',
      'You wake up at four because König is stepping over you with her boots in her hand. She looks down at you. You look up at her. She’s got the fan pointed away from Caviar’s side, so that it won’t blow on her.',
      'konig: You snore.',
      'player: I know.',
      { do: { bond: { caviar: 6 }, m: { stress: -8, energy: 5 } } },
    ],
  }),
  evening({
    id: 'khan.cav.e.track', once: true, title: 'EASY LAPS', when: { bond: 'caviar', gte: 12 },
    beats: [
      'Caviar jogs in the evenings when the track’s empty, and she asks if you want to come.',
      'She’s hopeless at slow. She keeps drifting up until she’s going at a speed that would kill you, and then she looks around, and comes back for you.',
      'caviar: Sorry! I was thinking about something!',
      'player: What do you think about?',
      'caviar: What we’re having for dinner, mostly.',
      'The fastest girl over twelve hundred meters in the world, and that’s what’s in there.',
      'After a kilometer she’s puffing, and after two she’s finished, and you haven’t even warmed up. She lies down on the grass while you go around her.',
      'caviar: How do you do the long ones?! It’s so far! Don’t you get bored?',
      { do: { bond: { caviar: 4 }, stats: { speed: 4, stamina: 2 }, m: { energy: -4, stress: -3 } } },
    ],
  }),
  evening({
    id: 'khan.cav.e.small', once: false, cooldown: 3, weight: 6, title: 'EVENING', when: HALL,
    beats: [
      { random: [
        ['You wait on the bench by the shoe lockers until she’s done with her call. She comes out of the booth smiling, and she’s brought you half a Tim Tam in a tissue.', 'caviar: Mum says hi! She says are you wearing a singlet?'],
        ['Caviar tests you on English. You can say “the train is late” and “I will feed your bones to dogs.”', 'caviar: You don’t really need the second one.', 'player: That is not for you to know!'],
        ['She’s writing to all her aunties, one page each. There’s a stack. You lick the stamps, and by the end your tongue’s stuck to the roof of your mouth.'],
        ['The two of you play cards for matches until lights out. You lose the matches, and then you lose a candle.', 'caviar: You can have the candle back! Please have the candle back.'],
        ['You eat crisps on her bed with the lamp on and tell each other what you’d have for your last meal. You say buuz. She says her dad’s toast.', 'player: Toast?!', 'caviar: He does it on the barbecue!'],
      ] },
      { do: { bond: { caviar: 3 }, m: { stress: -5 } } },
    ],
  }),
];

const invite = (kind, ev) => ({ id: `khan.cav.i.${kind}`, pool: `invite:caviar:${kind}`, once: false, card: false, sub: 'Black Caviar', ...ev, when: ev.when ? { all: [F, ev.when] } : F });
const INVITES = [
  invite('snack', { title: 'THE KONBINI',
    beats: [
      'Caviar doesn’t like going to the konbini alone after dark, so you go with her.',
      { random: [
        ['She can’t choose between two ice creams. You buy both and tell her the goddesses have ruled on it.', 'caviar: I’ll pay you back!', 'player: You will not! You shall eat them!'],
        ['A boy by the magazines says “Is that Black Caviar?” to his friend. She goes behind the crisps. You walk over to the boy and stand very close to him until he remembers he’s got a train to catch.', 'caviar: What did you say to him?', 'You tell her you asked him the time.'],
        ['She reads the back of every packet out loud to practice. It takes an hour. You learn what’s in a sausage.'],
        ['She buys a phone card with a kingfisher on it and holds it up to the light the whole walk home.'],
      ] },
      { do: { m: { money: -500, stress: -5 } } },
    ] }),
  invite('hide', { title: 'HIDING', when: HALL,
    beats: [
      'Caviar’s asked if she can sit in 214 for a bit, because there’s somebody downstairs who wants a photo.',
      { random: [
        ['She sits under your desk. You sit on it. When the dorm mother comes up looking for her, you tell her you’re in the middle of a cleansing, and that she’ll be cursed if she steps on the salt.', 'There isn’t any salt. She doesn’t step on it.'],
        ['You go down and talk to the man yourself. You ask him if he’s been saved. He’s got a very big camera and a car parked across the road, and in four minutes he’s in it.', 'caviar: What did you do?', 'player: I invited him to church!'],
        ['She sits on your bed with her knees up and looks at the three statues.', 'caviar: Which one do I ask to make people go away?', 'player: The Third!', 'caviar: Hi. Um. Please.'],
      ] },
      { do: { bond: { caviar: 1 }, castStress: { caviar: -8 }, m: { stress: -2 } } },
    ] }),
  invite('cook', { title: 'THE COMMUNAL KITCHEN', when: HALL,
    beats: [
      'Caviar’s cooking, and she’s made too much on purpose.',
      { random: [
        ['It’s her lola’s chicken, with vinegar and about a fistful of garlic. You have three plates, and your sweat smells of it until the weekend.', 'player: Your grandmother is a general!'],
        ['It’s her dad’s stew, the red one with an egg in it. It’s so hot that you can’t feel your lips, and she keeps topping up your water and asking if you’re all right.', 'player: I am in heaven! I cannot see!'],
        ['It’s toast with Vegemite. You put it on as thick as butter before she can stop you.', 'caviar: No! No no, just a scrape!', 'You finish it, because you’ve started. She’s never been so impressed with anyone.'],
      ] },
      { do: { m: { energy: 8, stress: -5 } } },
    ] }),
  invite('six', { title: 'SIX O’CLOCK',
    beats: [
      'Caviar trains at six, before the photographers are up, and she’d like some company in the dark.',
      { random: [
        ['She does her starts. You stand at the rail and yell. By the fifth one she’s smiling before she goes.'],
        ['You run the first two hundred with her, and then she’s gone, and you’ve got the best seat in Japan. You’ve never seen anything leave like that.'],
        ['It’s so cold that the grass crunches. She’s brought you a pair of gloves. They’re knitted, and one’s got an extra finger.', 'caviar: I lost count. You can use it for storage.'],
      ] },
      { do: { stats: { speed: 4 }, m: { stress: -3, energy: -3 } } },
    ] }),
  invite('knit', { title: 'THE LAUNDRY ROOM', when: HALL,
    beats: [
      'Caviar’s teaching you to knit in the laundry room, where it’s warm.',
      { random: [
        ['You drop a stitch and call it a word that your grandmother doesn’t know you know.', 'caviar: That’s okay! You just go back and pick it up!', 'player: I shall not go back for it! It has deserted!'],
        ['You’ve made four rows. They’re all different widths. She says it’s got a lot of personality.'],
        ['You talk so much with the needles in your hands that you’ve knitted your own sleeve into it. She has to cut you out with nail scissors.'],
      ] },
      { do: { m: { stress: -7 } } },
    ] }),
];

// Fixed moments, 2002–2004, while she's a friend.
const FRIEND_ARC = [
  {
    // Being looked at (sore).
    id: 'khan.cav.looked', trigger: 'turn', group: 'cavArc', priority: 8, chance: 0.6,
    when: { all: [FH, { met: 'caviar' }, { bond: 'caviar', gte: 10 }, { fn: (ctx) => ctx.game.state.absTurn >= 12 }] },
    title: 'THE GIRL OUT FRONT', sub: 'Dormitory B',
    beats: [
      'There’s a girl with a camera on the wall opposite the dorm, and Caviar’s been standing behind the front door for ten minutes with her bag on her shoulder.',
      'caviar: I’m just waiting for her to go. I think she’ll go soon.',
      'player: Is she an enemy?',
      'caviar: No! She’s nice. She’s here most days. She’s got a folder of me.',
      'She’s smiling. Her neck’s gone red in patches, all the way down into her collar, and she keeps wiping her hands on her skirt.',
      'caviar: It’s just when people look at me. It feels like, um. Like when you’ve got soup and you’re carrying it, and someone says don’t spill it. All the time. And I haven’t lost yet, so they’re all sort of waiting.',
      'player: Waiting for what?',
      'caviar: For the soup.',
      { do: { flags: { sore_caviar: true, cav_looked: true } }, silent: true },
      { prompt: 'The girl out front has seen the door move. She’s got the camera up.', choice: [
        { text: 'Go out and take the film.', do: { bond: { caviar: 6 }, m: { standing: -2 }, add: { trouble: 3 } },
          then: [
            'You cross the road. The girl says you can’t do that, and you do it. The film comes out in one long brown strip, and you give her the empty camera back.',
            'player: You shall not come here again! If I see you, I will eat this!',
            'She cries all the way to the bus stop. She’s about twelve.',
            'Caviar’s watching through the gap in the door. She says thank you, and then she asks if the girl’s all right.',
          ] },
        { text: 'Take Caviar out through the laundry.', do: { bond: { caviar: 6 }, castStress: { caviar: -10 } },
          then: ['There’s a door behind the dryers. You go through it and over the wall by the bins, with you on the bottom and her on your shoulders, and she lands in a hedge.', 'caviar: Was she looking?', 'player: There is no one!', 'She stands there in the empty car park with leaves in her hair and breathes out for what seems like a minute.'] },
        { text: 'Walk out in front of her, singing.', eejee: 'darley', do: { bond: { caviar: 4 }, m: { stress: -3 } },
          then: ['You march out with the drum, right up to the lens, at the top of your voice. The girl gets thirty-six pictures of you.', 'Caviar walks behind you to the gate with her head down, and she doesn’t get looked at once.'] },
      ] },
    ],
  },
  {
    // She wins, and hides from it.
    id: 'khan.cav.flowers', trigger: 'turn', group: 'cavArc', priority: 9,
    when: { all: [F, { bond: 'caviar', gte: 10 }, { castRace: { id: 'caviar', won: true, grade: 'G1' } }] },
    title: 'STILL UNBEATEN', sub: 'The lobby',
    beats: [
      'Caviar won on Sunday, and there are flowers all the way up the stairs of Dormitory B.',
      'She’s sitting on the bottom step in her pajamas, reading the cards. She’s got a pen, and she’s writing down who to thank.',
      'caviar: This one’s from a bank. I don’t even have a bank.',
      'player: You have crushed them all! They were eating your dirt! Why are you not singing?',
      'caviar: I am happy! I am. It’s just that’s one more now.',
      'player: One more what?',
      'caviar: One more that I haven’t lost.',
      { if: { flag: 'cav_looked' }, then: ['You think about the soup.'] },
      { prompt: 'She’s got about sixty cards to go.', choice: [
        { text: 'Write half of them for her.', do: { bond: { caviar: 5 }, stats: { charisma: 3 } },
          then: ['You take the left-hand pile. You tell the bank that their lilies have been accepted, and that the Third Goddess knows where they keep the money.', 'A man from the bank rings the dorm on Wednesday. Tazuna has to talk to him.'] },
        { text: 'Take the flowers to the church.', if: { flag: 'churchFound' }, do: { bond: { caviar: 4, priestess: 3 }, m: { heresy: -4 } },
          then: ['The two of you carry them across Fuchū in a shopping trolley. The old women at the church put them in jam jars, all along the wall and up both sides of the stove, and one of them sits down in the front row and just looks.', 'caviar: That’s so much better. They look like they’re for someone now.'] },
        { text: 'Tell her to enjoy it, damn it.', do: { bond: { caviar: 3 }, castStress: { caviar: -6 } },
          then: ['player: You will enjoy this! I command it!', 'caviar: Okay! Okay. Um. Woo?', 'player: Louder!', 'caviar: WOO!', 'A petal falls off something. She’s covered her mouth, but she’s grinning under there.'] },
      ] },
    ],
  },
  {
    // The Christmas rolls.
    id: 'khan.cav.lumpia', at: { calYear: 2003, turn: 23 }, group: 'cavArc', priority: 5, card: false,
    when: { all: [FH, { bond: 'caviar', gte: 15 }] },
    title: 'CHRISTMAS EVE', sub: 'The communal kitchen',
    beats: [
      'It’s summer where Caviar’s from, and she says it isn’t Christmas unless somebody’s sunburned.',
      'She’s making her lola’s lumpia instead, spring rolls no thicker than your finger, and she needs hands. You’ve been put on rolling. König is on cutting, in an apron, and all her carrots are the same length.',
      'caviar: At home there’s about thirty of us. Uncle Paolo falls in the pool. And we all have to sing.',
      'player: Then sing!',
      'caviar: On my own?',
      'You don’t know any of her songs, so you give her the one about the shepherd who froze, because it’s the nearest thing you’ve got to a carol. She picks up the chorus. König doesn’t sing, but she’s cutting in time.',
      'You burn your mouth on the first one. They’re so good that you eat eleven more with a burned mouth.',
      'At nine she takes a plate down to the phone booth with her and eats them into the receiver, so that they can hear the crunch in Victoria.',
      { do: { bond: { caviar: 5, konig: 1 }, m: { stress: -9, energy: 6 } } },
    ],
  },
  {
    // She loses for the first time, and she's glad (outside the oath).
    id: 'khan.cav.lost', trigger: 'turn', group: 'cavArc', priority: 10,
    when: { all: [F, { bond: 'caviar', gte: 8 }, { castRace: { id: 'caviar', won: false } }, { flag: 'cav_losses', eq: 1 }] },
    title: 'BLACK CAVIAR LOSES', sub: 'The canteen',
    beats: [
      'Black Caviar’s lost a race. It’s on the front of all the papers, and it’s the only thing anybody in the canteen is talking about, until she walks in.',
      'Then it goes silent, and she gets a tray, and she takes two puddings.',
      'You sit down across from her. You haven’t slept. You’ve been up since three asking for a curse on the girl who did it.',
      'player: Tell me what you need! I will hold the drum, and you shall scream!',
      'caviar: I’m okay! I’m actually really okay.',
      'player: You are in shock!',
      'caviar: No, I slept in. I slept until eight. I don’t think I’ve ever done that.',
      'She means it. Her shoulders are about two inches lower than they were last week.',
      'You look at her eating her pudding. She ought to be on fire. She ought to be sick with it, and up at four, with that girl’s name written on the wall over her bed. She could be the greatest sprinter who ever lived if somebody would only make her angry.',
      'eejee: ..?',
      { prompt: 'They’ve noticed it too.', choice: [
        { text: '“You should hate her.”', eejee: 'byerley', do: { bond: { caviar: -2 }, rivalry: { caviar: 6 } },
          then: ['player: You should hate her! She has taken it from you!', 'caviar: She was just faster. She was really nice about it after.', 'player: That is worse!', 'caviar: Is it?', 'She pushes the second pudding across to you. She thinks you need it.'] },
        { text: 'Eat pudding with her.', do: { bond: { caviar: 6 }, m: { stress: -6, heresy: 1 } },
          then: ['You eat pudding. It’s coffee jelly. She tells you all about the girl who won, and what color her ribbons were, and how the board looked with someone else’s name on top.', 'You don’t understand it. But it’s nice to see her eat.'] },
      ] },
    ],
  },
  {
    // The knitted cover (used again on the other side).
    id: 'khan.cav.cover', trigger: 'turn', group: 'cavArc', priority: 6, chance: 0.5,
    when: { all: [FH, { bond: 'caviar', gte: 22 }] },
    title: 'FOR THE DRUM', sub: 'Room 214',
    beats: [
      'Caviar came by last week and measured your drum with a piece of string. She wouldn’t say why, and she’s a terrible liar, so she just went red and left.',
      'Now she’s back with something flat under her arm.',
      'caviar: It gets scratched when you put it on the shelf. I noticed. So I made it a– it’s a cover. It’s only the wool I had left.',
      'It’s round and thick, black with a salmon-pink edge, and there’s a drawstring in it. She’s knitted three little marks on the front. You look closer. They’re your three statues. The middle one’s got her arms the wrong way around.',
      'caviar: I didn’t know if there were rules. About covering it.',
      'player: It’s… you made this. For the– for my drum.',
      'caviar: Is it okay?',
      'player: My grandmother made that drum. There has not been anything on it that…',
      'You put it on. It fits.',
      'You’d like to say thank you, but you’ve never been any good at saying it at a normal size.',
      'player: If anybody is ever cruel to you, you will tell me her name! I shall hang her from the bicycle shed by her ears!',
      'caviar: Aw! Thank you! That’s really nice. I think.',
      { do: { bond: { caviar: 7 }, flags: { cav_cover: true }, m: { stress: -6 } } },
    ],
  },
  {
    // The word gets round (somebody else is the oath, or the two of 2002).
    id: 'khan.cav.asks', trigger: 'turn', group: 'cavArc', priority: 12, chance: 0.6,
    when: { all: [FH, { bond: 'caviar', gte: 10 }, { flag: 'trouble', gte: 28 }] },
    title: 'A QUESTION', sub: 'Room 214',
    beats: [
      'Caviar knocks. She doesn’t come in when you tell her to. She stays on the mat.',
      'caviar: Can I ask you something? You don’t have to answer.',
      'player: Ask! I hide nothing!',
      'caviar: There’s a girl in the canteen who said you made somebody cry on purpose. I said that you wouldn’t. I said they must have got it wrong.',
      'She’s looking at you with her eyebrows up. She’s already decided. She’s only come up here so that you can say no, and she can go back down and tell them.',
      { prompt: 'She’s waiting.', choice: [
        { text: 'Tell her it’s true.', do: { bond: { caviar: -4 }, m: { heresy: -2 }, castStress: { caviar: 8 } },
          then: [
            'player: It is true! I did it on purpose!',
            'caviar: Oh.',
            'player: It makes them fast! You will see! In a year she shall thank me!',
            'caviar: Did she ask you to?',
            'player: They never ask.',
            'She nods a few times. She says okay, and then she says good night, and it’s only four in the afternoon.',
          ] },
        { text: 'Tell her they got it wrong.', do: { bond: { caviar: 3 }, m: { heresy: 3, stress: 3 }, flags: { cav_lied: true } },
          then: [
            'player: They are heathens, and they lie!',
            'caviar: I knew it! I told them. I said, she blessed my shoes.',
            'She hugs you on the way out. Later on you can hear her through the floor, down in the common room, telling them.',
          ] },
        { text: 'Ask who said it.', do: { bond: { caviar: -2 } },
          then: ['player: Who said this?', 'caviar: I don’t want to say who.', 'player: Give me her name.', 'caviar: Khan, that’s… you’re kind of doing it now.'] },
      ] },
    ],
  },
  {
    id: 'khan.cav.scared', trigger: 'turn', group: 'cavArc', priority: 13, chance: 0.5,
    when: { all: [FH, { met: 'caviar' }, { flag: 'trouble', gte: 62 }] },
    title: 'THE STAIRS', sub: 'Dormitory B',
    beats: [
      'You’re coming up the stairs and Caviar’s coming down. She sees you, and she turns around and goes back up.',
      'You catch her at the door of 216. She’s dropped her keys.',
      'player: Why do you run? It is only me!',
      'caviar: I forgot my bag.',
      'She’s got her bag. It’s on her shoulder. She looks at it, and then she looks at you, and her chin starts to go.',
      { if: { flag: 'cav_lied' }, then: ['caviar: You said they got it wrong. I told everyone they got it wrong.'] },
      'caviar: You’re not going to do it to me, are you?',
      { prompt: 'Her keys are on the floor between you.', choice: [
        { text: 'Pick them up for her.', do: { bond: { caviar: 2 }, m: { stress: 4 } },
          then: ['You pick them up and hold them out. She takes them by the ring, so that she doesn’t touch your hand.', 'caviar: Thanks.', 'The door shuts. You hear the chain go on, and you hadn’t known there was a chain.'] },
        { text: '“Not you.”', do: { bond: { caviar: 4 }, m: { stress: 2 } },
          then: ['player: Not you. I give you my word.', 'caviar: Okay.', 'She doesn’t ask why it’s other people and not her. She goes in, and she says good night to you, and there’s a click, and then a chain.'] },
      ] },
      'The chain stays on for six days. Then there’s a knock at 214, and it’s Caviar, with a mug of Milo in each hand.',
      'caviar: I don’t like being scared of you. It’s horrible. Can you just not do it to anybody?',
      'You tell her that it isn’t up to you. She thinks about that. Then she comes in and sits down on your floor, right by the door, and she drinks hers so fast that she burns her tongue.',
    ],
  },
  {
    // She goes home (every run where she isn't the oath).
    id: 'khan.cav.bye', at: { calYear: 2004, turn: 22 }, group: 'cavArc', priority: 14,
    when: { all: [F, { met: 'caviar' }, { bond: 'caviar', gte: 10 }] },
    title: 'GOING HOME', sub: 'Room 216',
    beats: [
      'Caviar’s finished racing. She’s going home to Victoria after graduation, for good, and she’s packing three weeks early, because she’s worried about it.',
      'Half the room’s in boxes already. The other half is König’s, and it hardly looks like anyone lives there.',
      'caviar: I’m going to help Dad with the fences. And I’m going to sleep in. And I’m going to get fat!',
      'player: You shall be enormous!',
      'caviar: I really hope so!',
      { if: { flag: 'cav_cover' }, then: ['She asks if the drum’s still got its cover on. You show her. It’s gone bobbly, and there’s a wax stain on the middle goddess. She fixes the drawstring for you with her teeth.'] },
      'player: Who will you run against, over there?',
      'caviar: The dog, probably.',
      { prompt: 'She’s sitting on the lid of a trunk to make it close.', choice: [
        { text: 'Sit on it with her.', do: { bond: { caviar: 5 }, m: { stress: -4 } },
          then: ['You sit on it with her. It shuts. The two of you stay there for a bit, since it’s comfortable, and she puts her head on your shoulder and cries a small wet patch into your sleeve, and says she isn’t sad.'] },
        { text: 'Bless the trunk.', do: { bond: { caviar: 4 }, m: { heresy: -2 } },
          then: ['You bless it with milk. It goes in at the hinge.', 'caviar: Will it smell?', 'player: By Thursday!', 'She laughs at that for a long time. She says she’s going to miss how bad it smells here.'] },
        { text: 'Tell her what she could have been.', do: { bond: { caviar: -2 }, rivalry: { caviar: 3 } },
          then: ['player: You could have been the greatest there has ever been.', 'caviar: I was all right, though. Wasn’t I?', 'You tell her yes, she was all right.'] },
      ] },
    ],
  },
];

// ── words: friends ──
const FRIEND_MAIL = [
  { id: 'kc.milk', once: true, weight: 14, when: { all: [FH, { calYear: 2002 }] }, text: ['Hi Khan! It’s Caviar, from 216!', 'The door does smell now. Does that mean it’s working??'] },
  { id: 'kc.mum', cooldown: 10, when: { all: [F, { flag: 'cav_mum' }] }, text: ['Mum says hi!! She asks about you every night now.', 'She wants to know if you’ve got a warm coat. Do you??'] },
  { id: 'kc.hair', cooldown: 12, when: F, text: 'You looked so pretty with your hair down today! You should do it more!!' },
  { id: 'kc.eat', cooldown: 8, when: F, text: ['You didn’t come to breakfast. Are you fasting again?', 'I put a bun in your shoe. The left one. It’s wrapped up!'] },
  { id: 'kc.win', cooldown: 4, weight: 20, when: { all: [F, { lastRace: { won: true, recent: 2 } }] }, text: ['YOU WON!!', 'I screamed so loud in the common room that König came down to check!'] },
  { id: 'kc.lose', cooldown: 5, weight: 16, when: { all: [F, { lastRace: { won: false, recent: 2 } }] }, text: ['I watched your race. You came from so far back!! I thought you were in a different race.', 'Do you want to come over for a Milo?'] },
  { id: 'kc.spider', once: true, when: FH, text: ['There’s a spider in the bath. It’s only small but it’s looking at me.', 'Can you please come and talk to it??'] },
  { id: 'kc.lola', cooldown: 14, when: F, text: 'My lola wants to know if you go to church. I said you never leave!! Is that okay??' },
  { id: 'kc.drum', cooldown: 12, when: { all: [FH, { met: 'konig' }] }, text: ['You were a bit late today! 5:04!', 'König noticed. She was already on the stairs with her watch.'] },
  { id: 'kc.nervous', cooldown: 8, when: { all: [F, { bond: 'caviar', gte: 18 }] }, text: ['There’s a TV person coming to talk to me tomorrow.', 'Can you please stand next to me? You don’t have to say anything. Actually you can say whatever you want!'] },
  { id: 'kc.wool', once: true, when: { all: [F, { bond: 'caviar', gte: 15 }] }, text: 'What’s your favorite color?? It’s not for anything. It’s for a normal reason.' },
  { id: 'kc.soap', once: true, when: { seen: 'khan.cav.e.tape' }, text: ['The new tape came!!', 'He told her in the CAR. In the first five minutes. Come over!!'] },
  { id: 'kc.prayer', cooldown: 14, when: { all: [F, { seen: 'khan.cav.s.sick' }] }, text: 'I did the prayer in the toilet and I wasn’t sick! Can you please tell her thank you from me??' },
  { id: 'kc.sleep', cooldown: 10, when: { all: [FH, { meter: 'energy', lte: 40 }] }, text: 'I can hear you walking up and down in there. Are you sleeping?? You can come and sit with me if you want. The lamp’s on.' },
  { id: 'kc.flora', once: true, when: { all: [F, { met: 'flora' }, { calYear: { lte: 2003 } }] }, text: ['Flora let me water everything!! I think I drowned a mint.', 'She said it’s fine. Is it fine?? What does her face do when it’s not fine?'] },
  { id: 'kc.hisame', once: true, when: { all: [F, { met: 'trainer' }] }, text: 'Your trainer smiled at me today. I didn’t know what to do so I bowed. Then I bowed again. Then I ran into the gate.' },
  // On the steppe (path.relocation.mail).
  { id: 'kc.steppe', far: true, once: true, weight: 20, when: { all: [FRIEND, STEPPE, { month: [11, 12, 1, 2, 3] }] }, text: ['I looked up Mörön!! It’s minus 24!!', 'Is your grandmother warm enough? Mum wants to send her a jumper.'] },
  { id: 'kc.steppe2', far: true, cooldown: 16, when: { all: [FRIEND, STEPPE] }, text: 'I told the new girls about your drum and they don’t believe me. Can you please send me a picture??' },
];
const FRIEND_INVITES = [
  { kind: 'snack', when: F, text: 'Caviar wants to go to the konbini, and she doesn’t want to go alone.' },
  { kind: 'snack', when: F, text: 'A mail from Caviar: “Are you hungry?? I need milk but it’s dark out!”' },
  { kind: 'hide', when: FH, text: 'Caviar asks if she can sit in your room for a while. There’s somebody downstairs with a camera.' },
  { kind: 'cook', when: FH, text: 'Caviar’s making dinner, and she’s made you some.' },
  { kind: 'cook', when: FH, text: 'A mail from Caviar: “I made the red stew!! It’s REALLY hot. Do you want some??”' },
  { kind: 'six', when: F, text: 'Caviar wants you to come to the track with her tomorrow at six, before it’s light.' },
  { kind: 'knit', when: FH, text: 'Caviar’s in the laundry room with her wool, and she’s offered to teach you.' },
];
const FRIEND_CHATTER = [
  { when: FH, text: 'Caviar’s got the hiccups. You try to scare them out of her, and now she’s got the hiccups and she’s crying a bit.' },
  { when: F, text: 'Caviar holds the canteen door open for you, and then for eleven more girls, because she can’t find a gap to let go in.' },
  { when: FH, text: 'Caviar’s drying her socks on the radiator, in pairs, in rainbow order. She does yours too.' },
  { when: F, text: 'You tell Caviar about the seventh hell. She asks if there’s anywhere to sit down in it.' },
  { when: F, text: 'Caviar’s learned to say “good morning” in Mongolian. She says it to you at dinner. You’re so pleased that you say it back.' },
  { when: FH, text: 'Caviar’s written “please knock!” on a card and stuck it to 216. You’ve knocked with your forehead since the first week, so she’s added “gently.”' },
  { when: F, text: 'Caviar eats her rice with her head down whenever anyone at the next table says her name. They say it a lot. You move your chair so that you’re in the way.' },
  { when: F, text: 'Caviar shows you the newest photo of her parents’ chickens. You ask which one is for eating. She turns the photo around so they can’t hear you.' },
  { when: { all: [F, { flag: 'cav_hymn' }] }, text: 'Caviar’s humming the one about the burning city while she waits for the kettle.' },
  { when: { all: [F, { month: [12, 1, 2] }] }, text: 'Caviar’s wearing two scarves, two hats and a blanket. She says it’s thirty-eight degrees at home. She says it like it’s a person she misses.' },
  { when: { all: [F, { month: [6, 7, 8] }] }, text: 'It’s so hot that the track’s gone soft. Caviar’s the only one who looks happy. She’s lying flat on the concrete with her eyes shut.' },
  { when: FH, text: 'You and Caviar carry the recycling down together. She waves to the truck.' },
  { when: { all: [F, { flag: 'trouble', gte: 40 }] }, text: 'Caviar sits with you at lunch. It takes her a few goes to walk over, and the girls at her old table watch her do it.' },
  { when: { all: [F, { bond: 'caviar', gte: 40 }] }, text: 'Caviar falls asleep on your shoulder on the bus. You need the toilet for forty minutes, and you don’t move.' },
];
const GOALS = [
  { when: F, text: 'Talk to one stranger.' },
  { when: F, text: 'Sleep with the lamp off.' },
  { when: F, text: 'Get on Mum’s fridge.' },
  { when: F, text: 'Learn “ticket gate.”' },
  { when: { all: [F, { calYear: 2002 }, { month: [8, 9] }] }, text: 'The Sprinters Stakes.' },
  { when: { all: [F, { calYear: { gte: 2003 } }, { month: [2, 3] }] }, text: 'The Takamatsunomiya Kinen.' },
  { when: RUN, text: 'Twenty-four hundred meters.' },
  { when: RUN, text: 'Don’t cry on the phone.' },
  { when: RUN, text: 'Beat Khan. Beat all of them, and then stop.' },
  { when: { all: [OATH, { flag: 'oathOut' }] }, text: 'Eat something.' },
];
const LINES = {
  see: {
    konig: ['{a} and {b} did their stretches on the same count.', '{a} saved {b} the crusty end of the bread.', '{b} carried all of {a}’s shopping up the stairs and didn’t say why.'],
    flora: ['{a} helped {b} repot the basil and got soil in both ears.', '{b} made {a} sit down for ten minutes.'],
    flight: ['{b} fixed {a}’s lamp without being asked. {a} hugged her, and {b} stood there with a screwdriver in her hand.'],
    manowar: ['{b} did {a}’s makeup. {a} wore it for an hour and washed it off before dinner.', '{b} taught {a} to say no. They’ll try again next week.'],
    luft: ['{a} lent {b} a pair of socks. {b} says they’re hers now.'],
    zange: ['{a} gave {b} her pudding, and {b} saluted.'],
    _: ['{a} said yes to something she didn’t want to do.', '{a} carried somebody’s books and got the wrong building.'],
  },
  train: ['{a} did starts until the light came up, and went in before anyone could take a picture.', '{a} ran twelve hundred meters, and lay down.'],
  rest: ['{a} spent the day in bed with her wool and a tape of her mum’s soap.', '{a} slept until eight and told everyone about it.'],
  out: ['{a} went to buy a phone card and came back with five.', '{a} went to the zoo in Tama to see the koalas. She said they looked homesick.'],
};
const GIFTS = {
  love: ['{who} says “Oh!” and then she can’t say anything else, so she hugs it, and then you.'],
  like: ['{who} thanks you four times, and once more through the wall.'],
  neutral: ['{who} says it’s lovely, and she puts it on the shelf where visitors can see it.'],
  dislike: ['{who} says it’s lovely. She’s holding it a long way from her body.'],
  repeat: ['“Oh! Another one! Now they’ve got a friend,” says {who}.'],
  items: { phonecard: [
    '{who} counts the units on it. “That’s nine nights,” she says. “Khan, that’s nine whole nights!”',
    '{who} reads the picture side first, then the back, and then she looks at the clock to see how long it is until nine.',
  ] },
};

// ═════════════════════════ OATH ═════════════════════════
// Twelve hundred meters to twenty-four, and what it does to her body.

const OATH_ARC = [
  {
    id: 'khan.cav.oath.first', trigger: 'turn', group: 'oathArc', priority: 45,
    when: { all: [RUN, HERE] },
    title: 'ROOM 216', sub: 'Dormitory B',
    beats: [
      { if: OUT, then: ['They won’t let you in at the front anymore, so you come in through the laundry, by the door behind the dryers, and you go up to 216 to tell her the good news.'], else: ['You go next door to tell her the good news.'] },
      'König’s out. Caviar’s on her bed with her lamp on, sewing a button back onto a blouse. It’s one of König’s.',
      'player: You have been chosen!',
      'caviar: Oh! For what? Is it the festival thing?',
      'player: I have sworn you to the goddesses! You shall be the best runner in the world! I swore it in the night, and it cannot be taken back!',
      'caviar: You prayed for me? That’s so nice! Thank you!',
      'player: You will need twenty-four hundred meters!',
      'caviar: Sorry?',
      'player: You cannot be World Number One over twelve hundred! You will run twenty-four, and you shall beat them all in turn, and König last!',
      'caviar: But I run twelve hundred, Khan.',
      'player: For now!',
      'She laughs. Then she looks at your face, and she puts the blouse down.',
      'caviar: I don’t think my body does that. I tried a mile once and I couldn’t feel my hands. And I don’t want to beat König. She’s König.',
      'player: You shall want to. That part is my work.',
      { do: { flags: { cav_told: true }, meet: ['caviar'] }, silent: true },
      { prompt: 'She’s waiting for you to say you’re joking.', choice: [
        { text: 'Tear her race schedule off the wall.', do: { rivalry: { caviar: 12 }, bond: { caviar: -6 }, add: { trouble: 4 } },
          then: [
            'It’s a page from a calendar. She’s written the Takamatsunomiya Kinen on it in pink, with a star, and under that, “call Mum first!!” You take it down and put it in your pocket.',
            'caviar: That’s mine.',
            'player: It was.',
            'She holds out her hand for it. She keeps it out until you’ve shut the door.',
          ] },
        { text: 'Tell her that she’ll hate you for it.', do: { rivalry: { caviar: 5 }, bond: { caviar: 1 }, m: { heresy: -2 } },
          then: [
            'player: You are going to hate me. I wanted to tell you so myself.',
            'caviar: I’m not going to hate you! Why would I hate you?',
            { if: { flag: 'cav_cover' }, then: ['She looks over at your drum, in its cover.', 'caviar: I made you a hat for that.'] },
            'You don’t explain it to her. They run better when they work it out by themselves.',
          ] },
        { text: 'Ask her to pray with you.', do: { rivalry: { caviar: 1 }, bond: { caviar: 3 }, m: { heresy: -4, gGodolphin: 1 } },
          then: [
            'She gets down on the carpet next to you and shuts her eyes, because you’ve asked her to. You thank the three of them for her legs, her lungs, and her good temper, which won’t last.',
            'She thanks them too, out loud, one after another. She’s holding your hand.',
          ] },
      ] },
    ],
  },
  {
    // If Khan never stood at the phone booth with her.
    id: 'khan.cav.oath.sore', trigger: 'turn', group: 'oathArc', priority: 40,
    when: { all: [RUN, DORM, { seen: 'khan.cav.oath.first' }, { notFlag: 'sore_caviar' }] },
    title: 'NINE O’CLOCK', sub: 'The lobby',
    beats: [
      'You’re carrying the milk back up from the kitchen at nine when Eejee stops on the stairs.',
      'eejee: ..!',
      'They want you to look.',
      'Caviar’s in the phone booth in the lobby, with her back to the glass and a stack of phone cards on the shelf. She’s got one finger in her other ear. You can hear most of it.',
      '~ “No, I’m good! I’m really good, Mum. I had two bowls. Did Dad fix the gate? Oh, good. Can you put him on? I just want to hear him say it.”',
      'She laughs at something. She wipes her face with the back of her wrist while she’s laughing.',
      'A girl comes through the front door with a disposable camera, sees who it is, and holds it up. Caviar turns to the wall so fast that she cracks her elbow on the phone. She doesn’t stop talking. She pulls her hood up and gets as far down into the corner as the cord will let her.',
      'She does this at nine every night. You’ve been walking past that booth for a year.',
      { do: { flags: { sore_caviar: true } }, silent: true },
      'eejee: ...',
      'The light goes back down to where it was. You carry the milk up.',
    ],
  },
  {
    // She won't tell you when she's sad. She just gets very helpful.
    id: 'khan.cav.oath.helpful', trigger: 'turn', group: 'oathArc', priority: 28,
    when: { all: [RUN, DORM, { seen: 'khan.cav.oath.first' }, strainOf('caviar')({ gte: 38 })] },
    title: 'THE LAUNDRY ROOM', sub: 'Dormitory B',
    beats: [
      'Caviar’s done the laundry for the entire second floor.',
      'It’s on the table in piles, with names on slips of paper. She’s done the recycling as well, for all three floors, and somebody’s scrubbed the grout in the showers with what looks like a toothbrush.',
      'She doesn’t hear you come in. She’s ironing a pillowcase that doesn’t need it.',
      { if: { flag: 'cav_mum' }, then: ['Her mum told you about this. She won’t tell you when she’s sad, she said. She just gets very helpful.'] },
      'Your own tracksuit’s on the end of the table, folded, with the sleeves tucked in. There’s a slip on it that says Khan.',
      'caviar: I did yours too. I didn’t want you to think I’d left you out.',
      'eejee: ..!',
      { prompt: 'She’s got the iron in her hand and she’s looking at your shoes.', choice: [
        { text: 'Tip your tracksuit onto the floor.', eejee: 'byerley', do: { rivalry: { caviar: 9 }, bond: { caviar: -5 }, add: { trouble: 4 } },
          then: [
            'You push it off the edge with one finger. It lands in the water from the mop bucket.',
            'caviar: Why would you do that?',
            'player: Because you will not do it to me!',
            'She picks it up, wrings it out, and puts it back in the machine. She’s crying, and she still remembers to check the pockets.',
            cost(8),
          ] },
        { text: 'Take your tracksuit and say thank you.', do: { rivalry: { caviar: -4 }, bond: { caviar: 5 }, m: { heresy: 3 } },
          then: [
            'player: Thank you. It is well folded.',
            'She looks up at you then, all lit up, as if everything might be about to go back to how it was. She asks if you’ve got anything else that needs doing.',
            cost(-12),
          ] },
        { text: 'Ask when she last slept.', do: { rivalry: { caviar: -2 }, bond: { caviar: 3 }, m: { heresy: 2 } },
          then: ['caviar: What day is it?', 'It’s Thursday. She thinks about it. Then she goes on ironing.', cost(-6)] },
      ] },
    ],
  },
  {
    // Drive ≥ .06: the mile.
    id: 'khan.cav.oath.mile', trigger: 'turn', group: 'oathBody', priority: 26,
    when: { all: [RUN, HERE, drive(0.06)] },
    title: 'THE MILE', sub: 'The outer track',
    beats: [
      'Black Caviar can run a mile now.',
      'She did it this morning with you forty meters behind her, telling her what the Third Goddess does to girls who slow down. Her trainer checked the watch twice and wrote it down in pen.',
      'She’s sitting on the grass with her socks rolled down. There’s a red line down the front of each shin where the tape was, and she’s pressing on the bone with her thumb, a bit at a time, going down it. Halfway down, she stops, and she sucks in her breath.',
      'Her legs were made to go as fast as they can for a minute and then stop. You’re asking them for another half a minute. They don’t have it, so they’re getting it out of her somewhere else.',
      'player: You see! You said that you could not feel your hands!',
      'caviar: I can’t.',
      'She holds them up to show you. They’re the wrong color.',
      { prompt: 'She’s trying to get her socks back up, and her fingers won’t do it.', choice: [
        { text: 'Pull them up for her.', do: { bond: { caviar: 3 }, rivalry: { caviar: -2 }, m: { heresy: 2 } },
          then: ['You kneel down and do it. She lets you. You tie her laces as well, double, the way you do your own.', 'caviar: I don’t understand you at all.', cost(-6)] },
        { text: '“Tomorrow, eighteen hundred.”', do: { rivalry: { caviar: 7 }, bond: { caviar: -2 } },
          then: ['player: Tomorrow, eighteen hundred!', 'She puts her forehead on her knees. After a while she says a word into them that you’ve never heard her use, and you’re delighted.', cost(5)] },
      ] },
    ],
  },
  {
    // She used to love one thing about it.
    id: 'khan.cav.oath.slower', trigger: 'turn', group: 'oathBody', priority: 25,
    when: { all: [RUN, HERE, drive(0.13), { seen: 'khan.cav.oath.mile' }] },
    title: 'TWELVE HUNDRED', sub: 'The outer track, before six',
    beats: [
      'Caviar’s on the track in the dark. You’ve got there first, so you’re sitting under the rail with your knees up, and she hasn’t seen you.',
      'She isn’t doing the long work. She’s got a stopwatch hung around her neck on a hair ribbon, and she’s lined herself up on the old start.',
      'She goes. A year ago you’d have felt that in the ground. It’s good. It’s still better than nearly any girl alive could do. But you’ve seen her do it properly, and so has she.',
      'She looks at the watch, and shakes it, and looks again.',
      'Her thighs used to fill the legs of those shorts. There’s room for a hand in there now.',
      'She goes back and does it again, and then again after that, and the last one’s the slowest. Then she sits down on the turf at the finish.',
      'caviar: That was mine.',
      'She isn’t talking to you. She doesn’t know there’s anyone here.',
      { prompt: 'You’ve got pins and needles.', choice: [
        { text: 'Stay where you are until she’s gone.', do: { m: { stress: 6, heresy: 2 } },
          then: ['It takes her twenty minutes. You’re late for prayer. When you try to stand up, your leg’s dead, and you have to hold on to the rail.'] },
        { text: 'Come out and tell her it’s working.', eejee: 'byerley', do: { rivalry: { caviar: 10 }, bond: { caviar: -4 }, m: { heresy: -3 } },
          then: [
            'player: Do you see?! The sprint is leaving you! There will be room for the rest!',
            'She screams. It’s only fright, at first. Then she gets a proper look at who it is, and it changes.',
            'caviar: I was the best at it! I was the best there was! It’s the only thing I’ve ever been good at, and you just… you TOOK it!',
            'There’s spit on her chin. She throws the stopwatch at you, and it hits you on the eyebrow, and you bleed into your eye all the way home. It’s the happiest you’ve been in weeks.',
            cost(8),
          ] },
      ] },
    ],
  },
  {
    // Drive ≥ .21: 2,400.
    id: 'khan.cav.oath.cramp', trigger: 'turn', group: 'oathBody', priority: 24,
    when: { all: [RUN, NEXT, drive(0.21)] },
    title: 'THREE IN THE MORNING', sub: 'Dormitory B',
    beats: [
      'There’s a noise coming from 216. It’s been going on for a week. You thought it was the pipes.',
      'It’s three in the morning, and you’re standing in the corridor in your socks with your ear on her door.',
      { if: ALONE, then: [
        'There isn’t anyone else in there with her now. König’s in Bavaria.',
      ], else: [
        'You can hear König as well, very low, counting. She counts to thirty. Then there’s a gap, and she starts again from one.',
      ] },
      'It’s the cramps. She did twenty-two hundred on Monday, and again on Wednesday, and at night her calves pull up into a knot so tight that her heels come up off the mattress. She’s got something in her mouth so that it won’t wake the floor. It sounds like a pillow.',
      'She was built for one minute. You’ve taught her to go for two and a half.',
      { prompt: 'It goes on.', choice: [
        { text: 'Go in and hold her foot.', do: { bond: { caviar: 6 }, rivalry: { caviar: -6 }, m: { heresy: 5, stress: -2 } },
          then: [
            { if: ALONE, then: ['It isn’t locked. Her lamp’s on.'], else: ['König looks up when the door opens. She doesn’t say a thing. She moves over, so that there’s room for you at the other leg.'] },
            'You take her heel in one hand and her toes in the other, and you push. You do this for goats. It takes your full weight. You can feel the muscle jumping under her skin like something that wants to get out.',
            'She looks at you over the pillow the whole time, soaked with sweat. She doesn’t tell you to leave. She doesn’t say anything else either.',
            'When it lets go, she’s asleep before you’ve put her foot down.',
            cost(-16),
          ] },
        { text: 'Go back to bed.', do: { rivalry: { caviar: 2 }, m: { stress: 7, heresy: -2 } },
          then: ['You go back to bed. You can hear it through the wall, now that you know what it is.', cost(5)] },
        { text: 'Kneel outside and pray for her.', eejee: 'godolphin', do: { m: { heresy: -5, stress: 4, gGodolphin: 1.5 } },
          then: ['You kneel down on the boards and pray for her legs, with your lips against the paint. There’s still a smell of milk on it.', 'It stops at about four. You thank them. At five you get up and get the drum.'] },
      ] },
    ],
  },
  {
    // Her first loss.
    id: 'khan.cav.oath.lost', trigger: 'turn', group: 'oathRace', priority: 34,
    when: { all: [RUN, DORM, { seen: 'khan.cav.oath.first' }, { castRace: { id: 'caviar', won: false } }] },
    title: 'BEATEN', sub: 'The TV in the common room',
    beats: [
      { if: { flag: 'cav_losses', gte: 2 }, then: ['Black Caviar’s been beaten again.'], else: ['Black Caviar’s been beaten for the first time in her life.'] },
      (ctx) => [`They’re showing the ${ctx.game.state.flags.oathLastRace || 'race'} again on the evening news. You’ve got a chair pulled right up to the set.`],
      'The finish isn’t what you’re watching. It’s what comes after it. She pulls up with another girl in front of her, and she looks at the back of that girl’s head for a second, sort of puzzled. Then she looks up at the board.',
      'And then she smiles.',
      'It’s tiny. Her shoulders come right down, and she lets out a breath, and for a moment she looks about ten years old. Then somebody puts a microphone in her face.',
      'player: Why is she smiling?',
      'caviar: I didn’t think they’d show that bit.',
      'She’s in the doorway in her socks.',
      { if: { flag: 'cav_losses', gte: 2 }, then: ['caviar: It’s just, nothing happened. I lost, and then I had a shower. I keep thinking something’s going to happen.'], else: ['caviar: It’s just, it’s happened now. I’ve been waiting for it since I was thirteen. I don’t have to wait for it anymore.'] },
      'She’s relieved. She’s been let off, and she’ll sleep tonight, and tomorrow she’ll get up and run no faster than she has to.',
      'eejee: ..!',
      { prompt: 'You can’t let her have that.', choice: [
        { text: 'Tell her that her mother saw it.', if: { flag: 'sore_caviar' }, do: { rivalry: { caviar: 14 }, bond: { caviar: -8 }, m: { stress: 4 }, add: { trouble: 5 } },
          then: [
            'player: Your mother stayed up for that.',
            'The smile’s still there. It just hasn’t got anything behind it now.',
            'player: She was up until eleven with all your aunts, and the television on, and a plate of food. They got to see you smile at it.',
            'caviar: She… she said she was proud of me.',
            'player: What else would she say to you?',
            'It’s ten to nine. Caviar looks at the clock over the TV, and then she goes back up the stairs. The booth’s empty at nine. It’s empty at ten past. At half past, the phone in it rings for a while.',
            cost(14),
          ] },
        { text: 'Make her watch it until she stops smiling.', do: { rivalry: { caviar: 9 }, bond: { caviar: -4 } },
          then: ['You sit her down and rewind it. She laughs a bit, the first time. By the ninth she’s got her hand up in front of her eyes, and you take hold of her wrist and put it back in her lap.', 'player: Again.', cost(8)] },
        { text: 'Let her have it.', do: { rivalry: { caviar: -5 }, bond: { caviar: 5 }, m: { heresy: 5, stress: -2 } },
          then: ['You switch the set off.', 'player: Go to bed, Caviar.', 'caviar: Yeah. I think I will!', { if: ALONE, then: ['She takes the stairs two at a time. You can hear her humming all the way up.'], else: ['She takes the stairs two at a time. You can hear her telling König about it.'] }, cost(-14)] },
      ] },
    ],
  },
  {
    id: 'khan.cav.oath.konig', trigger: 'turn', group: 'oathArc', priority: 27,
    when: { all: [RUN, HALL, { rivalry: 'caviar', gte: 35 }, { flag: 'pushes', gte: 5 }, { calYear: { lte: 2004 } }] },
    title: 'THE STAIRS', sub: 'Half past four in the morning',
    beats: [
      'König is standing at the bottom of the stairs, in the middle, with her coat on. She has been waiting for you.',
      'konig: My roommate was sick in our sink last night. She asked me not to tell you.',
      'player: Then why are you telling me?',
      'konig: Because you do this on purpose.',
      'player: Yes.',
      'konig: Why?',
      'player: So that she will beat you.',
      'She thinks about that. You can hear her fan going, up on the second floor.',
      'konig: She only had to ask. I would have raced her.',
      'player: You would have wanted her to win.',
      'konig: I… That is not the same as letting her.',
      'It’s the first time you’ve ever heard her get stuck on a word.',
      'konig: She sleeps with a lamp on because she is afraid. She has not done anything to you.',
      'player: None of them have.',
      { do: { meet: ['konig'], rivalry: { konig: 6 } }, silent: true },
      { prompt: 'She’s a head and a half taller than you, and she’s still in the way.', choice: [
        { text: '“Then look after her.”', do: { flags: { cav_guard: true }, bond: { konig: 1 } },
          then: ['player: Then look after her. It is not my task.', 'konig: I intend to.', 'She steps to one side. From that night on, when Caviar goes down to the phone at nine, König goes with her and stands outside the glass with her arms folded.', cost(-14)] },
        { text: '“She will be better than you.”', do: { rivalry: { konig: 8, caviar: 3 }, m: { heresy: -2 } },
          then: ['player: She will be better than you, and it will be because of me. You train her at six every morning and you have never made her one second faster.', 'konig: No. I made her laugh.', 'She says it as if she’s giving you a time. Then she goes past you and out to the track, and the door doesn’t slam.'] },
        { text: 'Walk around her.', do: { rivalry: { konig: 4 }, add: { trouble: 3 } },
          then: ['There isn’t room to walk around her. You try it, and her arm’s there.', 'konig: If you put her in hospital, I will come to your door. I will not pray first.', 'She takes the arm away.'] },
      ] },
    ],
  },
  {
    // Her mum gets Khan.
    id: 'khan.cav.oath.mum', trigger: 'turn', group: 'oathArc', priority: 30, chance: 0.6,
    when: { all: [RUN, DORM, { flag: 'sore_caviar' }, strainOf('caviar')({ gte: 45 }), { rivalry: 'caviar', gte: 40 }] },
    title: 'TWENTY PAST NINE', sub: 'The lobby',
    beats: [
      'The phone in the lobby’s ringing. It’s twenty past nine, and there’s no one near it but you.',
      { if: { flag: 'cav_mum' }, then: [
        '“Is that Khan? Oh, thank goodness. It’s Caviar’s mum, darling. We’ve talked before.”',
      ], else: [
        '“Hello? Hello, who’s that? It’s Caviar’s mum, darling, I’m ringing from Australia. Do you know my daughter?”',
        { if: NEXT, then: ['player: I live next door to her.'], else: ['player: I know her.'] },
        '“Oh, thank goodness.”',
      ] },
      '“She hasn’t rung since Sunday. She’s never missed one, not in all this time. Her dad’s sitting here in his boots. He was going to drive to the airport.” She laughs, and it goes wrong halfway. “Is she eating? Is she all right? Last time we had her on, she sounded so small.”',
      'You’ve got the receiver in both hands. It smells of Caviar’s shampoo.',
      { prompt: '“Are you there, love?”', choice: [
        { text: '“She is training hard.”', do: { m: { heresy: -2, stress: 5 }, flags: { cav_parcel: true } },
          then: [
            'player: She is training very hard. She is going to be the best in the world.',
            '“Oh, bless you. Bless you, darling. I said to him, I said there’ll be a reason. You’re looking after her, aren’t you?”',
            'player: Yes.',
            '“I’m going to send you something. What do you like? Do you like chocolate?”',
            'You tell her you like chocolate.',
          ] },
        { text: '“It is because of me.”', do: { m: { stress: 8, heresy: 2 }, add: { trouble: 8 }, rivalry: { caviar: -3 } },
          then: [
            'player: It is because of me. I am making her great.',
            'There’s only the line for a bit, and a clock on her end.',
            '“What do you mean, love?”',
            'player: She has to hate somebody.',
            '“Who is this? Put my daughter on. Put her on the phone right now.”',
            'You can hear a chair go over behind her. You put the receiver down on the shelf, with her still talking in it, and you go upstairs and knock on 216, and you leave before it opens.',
            cost(-10),
          ] },
        { text: 'Hang up.', eejee: 'byerley', words: ['Hang up.', 'She will manage.'], do: { rivalry: { caviar: 5 }, m: { stress: 6, heresy: -4 } },
          then: ['You put it back on the hook. It rings again straight away.', 'You stand there with your hand on it while it rings. You can feel it in your wrist. After a time it stops, and then it starts, and then it stops.', cost(8)] },
      ] },
    ],
  },
  {
    id: 'khan.cav.oath.parcel', trigger: 'turn', group: 'oathArc', priority: 31, card: false,
    when: { all: [OATH, DORM, { flag: 'cav_parcel' }] },
    title: 'A PARCEL', sub: 'From Victoria, Australia',
    beats: [
      'There’s a parcel for you from Australia.',
      'It’s got two packets of Tim Tams in it, some socks, a green tin of Milo, and a card with a wombat on the front.',
      '~ “Dear Khan, thank you for being such a good friend to our girl. We sleep better knowing you’re next door. Come and stay ANY time. We’ve got room. Love from all of us.”',
      'Everyone’s signed it. There’s a paw print from the dog.',
      { do: { flags: { cav_parcel: false } }, silent: true },
      { prompt: 'The socks are your size. Caviar must have told her once.', choice: [
        { text: 'Leave it all outside 216.', do: { bond: { caviar: 3 }, m: { heresy: 2, stress: 3 } },
          then: ['You leave it outside 216. In the morning the box is gone. The card’s been pushed back under your door, torn in half, and then in half again.', cost(-8)] },
        { text: 'Eat it.', do: { m: { energy: 8, stress: 8 } },
          then: ['You eat both packets, sitting on your bed with the socks on. They’re very good. You’re sick at about two.'] },
        { text: 'Offer it on the shelf.', do: { m: { heresy: -5, gGodolphin: 1 } },
          then: ['You give a biscuit to each of them, and you pray for the woman’s sleep. The ants come on the second day.'] },
      ] },
    ],
  },
  {
    // "I hate you."
    id: 'khan.cav.oath.hate', trigger: 'turn', group: 'oathArc', priority: 32,
    when: { all: [RUN, HERE, { rivalry: 'caviar', gte: 68 }] },
    title: 'SHE SAYS IT', sub: 'Lunch',
    beats: [
      { if: OUT, then: ['You’re having lunch at the rice place by the station, because you can’t go in the canteen anymore.'] },
      'Caviar sits down across from you. She hasn’t got a tray.',
      'She’s lost weight in her face, so her eyes look too big for it. She puts both hands flat on the table. They’ve got little half-moons in the palms, all in a row, some of them new.',
      'caviar: I hate you.',
      'player: What?',
      'caviar: I’ve never said that to anyone, so I practiced. I did it in the mirror. I hate you. I think about you when I’m running. I think about you falling over. Last night I dreamed you were under a car, and I woke up, and I was sad it was a dream.',
      'Her voice is shaking so much that the girls at the next table have stopped eating.',
      'caviar: I was nice. I was a nice person. What did you do that for?',
      'She’s hating you with everything she’s got, and it’s magnificent. You could weep. It’s taken you so many tries.',
      { do: { flags: { cav_hate: true }, m: { heresy: -4 } }, silent: true },
      { prompt: 'She’s waiting for an answer.', choice: [
        { text: '“Say it again.”', do: { rivalry: { caviar: 8 }, bond: { caviar: -6 }, m: { stress: -4 } },
          then: ['player: Say it again!', 'She picks up your water and throws it in your face, glass and all. The glass gets you on the lip.', 'player: YES!', 'She’s already running. You sit there dripping, with your mouth bleeding into your rice, and you’ve never loved anybody more.', { do: { fn: addDrive(0.012, 'caviar') }, silent: true }, cost(5)] },
        { text: 'Tell her why.', do: { rivalry: { caviar: 3 }, bond: { caviar: 2 }, m: { stress: 4 } },
          then: ['player: Because nice girls do not win.', 'caviar: I DID, though. I won every time.', 'You start to tell her that it was only twelve hundred meters. She gets up and leaves in the middle of it.'] },
        { text: 'Say nothing.', do: { m: { stress: 7, heresy: 2 } },
          then: ['You eat your rice. She watches you do it. After a while she gets up and pushes her chair in.', cost(-3)] },
      ] },
    ],
  },
  {
    // The first long G1, on live television.
    id: 'khan.cav.oath.tv', trigger: 'turn', group: 'oathRace', priority: 36,
    when: { all: [RUN, HERE, drive(0.14), LONG_G1] },
    title: 'JAPAN RACING LIVE', sub: 'The winner’s interview',
    beats: [
      (ctx) => [`Caviar’s won the ${ctx.game.state.flags.oathLastRace || 'race'}. Two years ago she ran half that far and had to lie down.`],
      'They’ve got her in front of the board with a sash on. She’s gray. There’s a man holding her up by the elbow on the side the camera can’t see, but you can see it from the rail.',
      'yuki: From the best sprinter in the world to THIS! Black Caviar, who do you want to thank?!',
      'She looks into the lens. She’s never done that before. She usually finds a bit of carpet.',
      'caviar: Can somebody please make Agnes Khan stop?',
      'It’s live, so there’s nothing they can do about it.',
      'yuki: I’m… sorry, could you–',
      { if: NEXT, then: ['caviar: She lives next door to me. I’ve asked her. I’ve asked really nicely. Can somebody please come and make her stop?'], else: ['caviar: She used to live next door to me. I’ve asked her. I’ve asked really nicely. Can somebody please come and make her stop?'] },
      'itsuki: And we’ll go to the weather.',
      { do: { m: { standing: -5, renown: 120 }, add: { trouble: 9 }, rivalry: { caviar: 3 } } },
      { prompt: 'Your phone won’t stop. It’s Tazuna, and then it’s the Director, and then it’s a number you don’t know.', choice: [
        { text: 'Watch the race again.', do: { m: { stress: -3, heresy: -2 } },
          then: ['You let it ring, and you watch the race again on the big screen. At the four hundred, where sprinters die, she turns her head and looks for you in the stand. Then she goes. You’ve got both hands on the rail, and you’re saying thank you, thank you, thank you.'] },
        { text: 'Go and find her.', do: { bond: { caviar: 2 }, m: { stress: 5 } },
          then: ['She’s in the taxi rank with a towel over her head. The driver won’t take her because she’s been sick on her shoes.', 'You pay him. You hold the door. She gets in, and pulls it shut, and locks it, and looks straight ahead.', cost(-6)] },
      ] },
    ],
  },
  {
    // 2005: 216 with one person in it.
    id: 'khan.cav.oath.alone', trigger: 'turn', group: 'oathArc', priority: 33,
    when: { all: [RUN, DORM, ALONE, { month: [1, 2] }] },
    title: 'ROOM 216', sub: 'Dormitory B',
    beats: [
      'König’s gone back to Europe. Caviar has 216 to herself.',
      'The other bed’s been stripped to the mattress. On König’s desk there’s a clean square in the dust, where the fan stood for three years.',
      'The door’s open, because Caviar’s got a chair wedged in it. She can’t shut it now, not with nobody else in there. So anyone who goes past can see her sitting on the bed with the lamp on.',
      'caviar: I was meant to go home as well. I had it all packed.',
      (ctx) => { const n = ctx.game.state.flags.oathRank || 999; return [n < 400 ? `player: You are number ${n}. You will go home when you are number one.` : 'player: You will go home when you are number one.']; },
      'caviar: My chickens won’t know me.',
      { prompt: 'She doesn’t get up. She used to always get up.', choice: [
        { text: 'Sit down on König’s bed.', do: { rivalry: { caviar: 7 }, bond: { caviar: -2 } },
          then: ['The springs creak. Her head comes up so fast. For half a second, before she sees that it’s you, her face is wide open.', 'caviar: Get off that.', 'player: It is only a bed!', 'caviar: Get OFF it!', cost(7)] },
        { text: 'Bring her something that makes a noise.', do: { bond: { caviar: 4 }, rivalry: { caviar: -3 }, m: { heresy: 3, money: -3000 } },
          then: ['You go to the electrical shop by the station, and you put the cheapest fan they’ve got on the clean square and switch it on. It rattles. It’s the middle of winter.', 'She doesn’t say thank you. But she takes the chair out of the door that night, and it shuts.', cost(-12)] },
        { text: 'Tell her it’s good for her.', eejee: 'byerley', do: { rivalry: { caviar: 5 }, m: { heresy: -3 } },
          then: ['player: It is good! She was making you soft!', 'caviar: She used to leave me the last yogurt.', 'She says it to the lamp. You wait, but that’s all there is.', cost(4)] },
      ] },
    ],
  },
  {
    // The drum's cover.
    id: 'khan.cav.oath.cover', trigger: 'turn', group: 'oathArc', priority: 22, chance: 0.5, card: false,
    when: { all: [RUN, DORM, { flag: 'cav_cover' }, { rivalry: 'caviar', gte: 50 }] },
    title: 'THE COVER', sub: 'Five in the morning',
    beats: [
      'Caviar’s waiting outside your door at five in the morning with her hand out.',
      'caviar: I want it back. The thing I made.',
      'It’s on the drum. It’s been on there for so long that it’s gone the shape of it, and there’s wax all down one side.',
      'player: You gave it to me.',
      'caviar: I gave it to somebody else.',
      { prompt: 'Her hand’s shaking, but she isn’t putting it down.', choice: [
        { text: 'Give it to her.', do: { rivalry: { caviar: 4 }, m: { stress: 6 }, flags: { cav_cover: false } },
          then: ['You undo the string. She takes it off you and goes, holding it against her stomach.', 'It’s in the burnable rubbish on Friday, in the bag with the yogurt lids. All three of the goddesses are looking up at you. You leave them there. The truck comes at eight.'] },
        { text: 'Keep it.', do: { rivalry: { caviar: 8 }, bond: { caviar: -3 }, m: { heresy: 2 } },
          then: ['player: No.', 'You shut the door. You sit down with your back against it with the drum in your lap, and you can feel through the wood when she kicks it. She only kicks it the one time.', cost(5)] },
      ] },
    ],
  },
];

// The first time she finishes ahead of each of the five.
const star = (id, ev) => ({ id: `khan.cav.star.${id}`, trigger: 'turn', group: 'star', priority: 38, ...ev, when: { all: [OATH, HERE, { flag: `beat_${id}` }] } });
const lastRace = (ctx) => ctx.game.state.flags.oathLastRace || 'race';
const STARS = [
  star('providence', { title: 'NUMBER FIVE', sub: 'After the race',
    beats: [
      (ctx) => [`Caviar’s beaten Strike Providence in the ${lastRace(ctx)}.`],
      'Providence comes over to her with her cap in her hand, all in blue, not a hair out of place, and says it was well run. Caviar shakes her hand. She’s nodding, but she isn’t listening. She’s looking past her, along the rail, at the faces.',
      'She’s looking for you.',
      'She used to win with her eyes on the ground. You wave. She finds you, and she stands there with her chest going up and down, and she stares at you until somebody turns her around for the photograph.',
      'That one was for you. You’ve got gooseflesh all the way up your neck.',
      'player: One! That is ONE!',
      'The man in front of you asks if you’re related.',
      { do: { m: { stress: -6, heresy: -3 } } },
    ] }),
  star('opera', { title: 'NUMBER FOUR', sub: 'After the race',
    beats: [
      (ctx) => [`Caviar’s beaten T.M. Opera O in the ${lastRace(ctx)}.`],
      'Opera O takes it well. She takes it out loud, on one knee, in front of the main stand, with an arm around Caviar’s calves.',
      'opera: Behold her! I have fallen, and see who stands! Ha! Ha ha ha! Weep, Tokyo!',
      'Caviar does weep, as it happens. It’s the four thousand cameras. She’s trying to get her leg back.',
      'She used to be able to get to a toilet first. You’ve got her running so far now that there’s nothing left in her to get there with, and she’s sick where she’s standing, down the front of her silks, with an old champion still holding on to her knee.',
      'opera: …A towel! Bring this girl a towel!',
      'It’s the picture they all use. It’s on every station kiosk in Tokyo by the morning, and you buy four.',
      { do: { m: { stress: -2, money: -600 }, add: { trouble: 2 } } },
      cost(5),
    ] }),
  star('manowar', { title: 'NUMBER THREE', sub: 'After the race',
    beats: [
      (ctx) => [`Caviar’s beaten Man O’ War in the ${lastRace(ctx)}.`],
      { if: { here: 'manowar' }, then: [
        'Man O’ War’s waiting for you by the bus. She’s still in her silks, and she isn’t smiling.',
        'manowar: She said sorry to me. She beat me, fair and square, by like two lengths, and then she held on to my arm and said sorry, like, nine times.',
        'player: She will stop doing that!',
        'manowar: Her arm’s like a stick, dude. I used to take her to get her nails done. What the fuck are you doing to her?',
        'player: Look at the board!',
        'manowar: I don’t give a shit about the board! I lost! I’m fine! I’ll go eat a burger! She’s in the bathroom right now, and she won’t come out, and she keeps asking if you’re out here!',
        { prompt: 'She’s got a finger in your chest.', choice: [
          { text: '“Tell her that I am.”', do: { rivalry: { caviar: 4, manowar: 8 }, bond: { manowar: -10 } },
            then: ['Man O’ War takes her finger away and looks at it.', 'manowar: You’re not even funny. I used to tell people you were funny.', cost(6)] },
          { text: '“Tell her I went home.”', do: { bond: { manowar: -3, caviar: 1 }, m: { heresy: 2 } },
            then: ['manowar: Yeah. I’m gonna tell her that. And then you’re gonna actually go home.', 'You actually go home. It’s two hours on the train.', cost(-6)] },
        ] },
      ], else: [
        'There’s a mail from America when you get back.',
        '~ “she beat me and then she said SORRY to me. like nine times”',
        '~ “i hugged her n i could feel all her ribs. what did u do to her”',
        '~ “dont answer that. dont mail me”',
        { do: { bond: { manowar: -10 } } },
      ] },
    ] }),
  star('venus', { title: 'NUMBER TWO', sub: 'After the race',
    beats: [
      (ctx) => [`Caviar’s beaten Venus Paques in the ${lastRace(ctx)}. The best runner in Europe was second by a neck, and she’s jumping up and down about it.`],
      'venus: But that was so good! You came from there! I looked, and there you were!!',
      'She’s got both arms around Caviar, and she’s rocking her from side to side. Caviar’s letting her. Her arms are hanging straight down.',
      'When Venus lets go, there’s blood on her shoulder, a lot of it, all down the lilac. She looks at herself for where it’s coming from.',
      'It’s Caviar’s nose. She hasn’t noticed. It’s running over her lip and off her chin, and she’s got her mouth a bit open, so it’s on her teeth as well, and she’s looking at you.',
      'venus: Oh! Oh, no, you are.. Sit! Sit down, please. Somebody?',
      'caviar: Is that two? How many’s left?',
      'player: One!',
      'caviar: Okay.',
      { do: { m: { stress: 3, heresy: -4 } } },
      cost(4),
    ] }),
  star('konig', { title: 'NUMBER ONE', sub: 'After the race',
    beats: [
      (ctx) => [`Caviar’s beaten Zugzwang König in the ${lastRace(ctx)}.`],
      'They pull up side by side, thirty meters past the line. It’s so loud that you can’t hear them, but you can see all of it from the rail.',
      'König looks up at the board. She reads it all the way through. Then she takes Caviar’s hand and shakes it, once, the way she’d do it with anybody, and Caviar won’t let go of it. She’s talking. She’s saying the same thing again and again, with her face all screwed up, and König bends down so that she can hear.',
      'You’re close enough by then.',
      'konig: You don’t have to apologize. You were faster.',
      'caviar: I didn’t want to. I didn’t want to do it to you.',
      'konig: I know. It was a very good race, Caviar.',
      'König’s hand is on the back of her head. It’s shaking. You’ve never seen anything on her shake.',
      'That’s all five. You swore it to the goddesses in the dark, and it’s done. You climb over the rail with your arms out.',
      'Caviar sees you coming. She wipes her nose on her wrist.',
      'caviar: Are you done now?',
      { prompt: 'She’s asking you a real question.', choice: [
        { text: '“Yes.”', do: { rivalry: { caviar: -15 }, bond: { caviar: 4 }, m: { heresy: 8, stress: -4 } },
          then: ['player: Yes.', 'She nods. She nods for quite a long time. Then she walks past you and off the track, with König’s jacket around her, and she doesn’t look back to see if you mean it.', cost(-25)] },
        { text: '“When you are Number One.”', if: { not: { flag: 'oathRank', eq: 1 } }, do: { rivalry: { caviar: 8 }, m: { heresy: -5 } },
          then: ['player: When the paper says one! You are so close! Caviar, you are so close!', 'caviar: Right.', 'She says it very politely. It’s how she talks to reporters.', cost(8)] },
        { text: '“You must stay there.”', if: { flag: 'oathRank', eq: 1 }, do: { rivalry: { caviar: 8 }, m: { heresy: -5 } },
          then: ['player: Now you must stay there!', 'She laughs. There’s no sound in it, only her shoulders. König takes her by the arm and walks her off the grass.', cost(8)] },
      ] },
    ] }),
];

const RANKS = [
  {
    id: 'khan.cav.rank.25', trigger: 'turn', group: 'oathRank', priority: 20, card: false,
    when: { all: [RUN, HERE, ranking(25)] },
    title: 'THE RACING PAPER', sub: 'World rankings',
    beats: [
      'Black Caviar’s in the top twenty-five in the world. You read it standing up at the station kiosk, and the man lets you read the rest because you’re crying on it.',
      '~ “A year ago she could not run a mile,” says the paper. “We asked her how she did it. She asked us who had sent us.”',
      'There’s a photo of her from the back. You can count her spine through her shirt.',
      'You cut out the number and put it under the First Goddess’s foot.',
      { do: { m: { stress: -5, heresy: -2, money: -150 } } },
    ],
  },
  {
    id: 'khan.cav.rank.10', trigger: 'turn', group: 'oathRank', priority: 21, card: false,
    when: { all: [RUN, HERE, ranking(10)] },
    title: 'THE RACING PAPER', sub: 'World rankings',
    beats: [
      'Black Caviar’s in the top ten.',
      'They’ve printed a list down the side of the page called WHO IS SHE? It’s got her favorite food on it, and what she’s scared of. Somebody’s talked.',
      '~ “Heights, wardrobes, and a girl in her dormitory.”',
      'You take the page to the track to show her. She reads it with her hands on her knees. A drop of sweat falls off the end of her nose, right on the ‘ten’.',
      'caviar: I’d like you to know that I’m not proud of it.',
      'player: I am!',
      'caviar: I know. That’s what’s wrong with it.',
      { do: { m: { stress: -4, heresy: -3 }, rivalry: { caviar: 2 } } },
    ],
  },
  {
    // Number One ends the career (mech.js endChecks), so this is the last stop before it.
    id: 'khan.cav.rank.3', trigger: 'turn', group: 'oathRank', priority: 50,
    when: { all: [RUN, HERE, { flag: 'oathRank', gte: 2, lte: 3 }] },
    title: 'THE BOARD', sub: 'Outside the Director’s office',
    beats: [
      'The rankings go up on the board outside the Director’s office on Monday morning, and you’ve been sitting under it since Sunday night.',
      { if: OUT, then: ['You’re not allowed in here anymore. You came over the back gate in the dark.'] },
      'Tazuna pins up the sheet. She looks at it, and she looks down at you, and she walks away very fast in her heels.',
      '{flag:oathRank}. BLACK CAVIAR.',
      'You get down on your knees in the corridor. You put your forehead on the lino, and you thank all three of them, and you can’t stop laughing. You picked the one that everybody said was too hard, a girl who couldn’t run a mile, and she’s nearly there!',
      'eejee: ..!',
      'It’s so bright in the corridor that you can’t see the board.',
      { if: ALONE, then: ['When you can see again, Caviar’s there in her tracksuit with her bag on.'], else: ['When you can see again, Caviar’s there in her uniform with her school bag on.'] },
      'She’s reading the sheet from the bottom up, slowly, as if there’s a mistake in it somewhere and she’s going to find it.',
      'caviar: What happens when it says one?',
      'player: Then it is finished!',
      'caviar: And I can stop?',
      'player: Yes!',
      'caviar: You promise? On your goddesses?',
      { prompt: 'She’s put her little finger out.', choice: [
        { text: 'Promise.', do: { rivalry: { caviar: 4 }, bond: { caviar: 2 }, m: { heresy: -4 } },
          then: ['You hook your little finger around hers. It’s all bone, and it’s hot.', 'caviar: Okay. Then I’ll do it.', 'She says it like she’s about to have a tooth out. She goes straight down the stairs and out to the track, with her bag still on.', cost(8)] },
        { text: '“Then you must stay there.”', eejee: 'darley', do: { rivalry: { caviar: 10 }, m: { heresy: -6, stress: 2 } },
          then: ['player: Then they will all come for you, and you will have to hold it!', 'She looks at her finger. She folds it back up with the others.', 'caviar: I thought you’d say that.', 'She gets a pen out of her bag, and she draws a very small line through her own name. Then she goes to training.', cost(8)] },
        { text: 'Let her rest for a while.', do: { rivalry: { caviar: -8 }, bond: { caviar: 5 }, m: { heresy: 5 } },
          then: ['player: You may sleep first.', 'caviar: Okay.', 'She sits down on the floor under the board with her bag in her lap, right there in the corridor, and she’s asleep in about a minute. You stand in front of her so that nobody takes a picture.', cost(-30)] },
      ] },
    ],
  },
];

// Socialize and evenings under oath (she mostly won't see you).
const cold = (ev) => ({ card: false, sub: 'Black Caviar', ...ev, when: ev.when ? { all: [RUN, HERE, ev.when] } : { all: [RUN, HERE] } });
const COLD = [
  cold({
    id: 'khan.cav.c.list', pool: 'social:caviar', once: true, priority: 1, title: 'A LIST', when: { rivalry: 'caviar', lt: 60 },
    beats: [
      'Caviar’s got a notebook open, and she asks if you’ve got five minutes.',
      'caviar: I’ve been trying to think what I did. I wrote some down. Was it the milk? I washed the door in March, and I didn’t ask you.',
      'player: No.',
      'caviar: Was it when I beat you at cards?',
      'player: No!',
      'caviar: Is it because I’ve got parents?',
      'There’s a pen on a string on the notebook. She’s made two columns. One of them says “Fix.”',
      { prompt: 'She’s got the pen ready.', choice: [
        { text: '“You did nothing.”', do: { rivalry: { caviar: 4 }, m: { stress: 5 } },
          then: ['player: You did nothing.', 'caviar: Then I can’t fix it.', 'player: No.', 'She writes that down. She underlines it, and she puts the cap back on the pen.'] },
        { text: 'Make something up.', do: { rivalry: { caviar: -2 }, bond: { caviar: 2 }, m: { heresy: 3 } },
          then: ['player: It was the cards!', 'caviar: Oh! Oh, I knew it! I’m so sorry! I’ll let you win!', 'She’s so happy to have found it. She’s back in ten minutes with the deck, and she loses to you four times, very badly, on purpose.', cost(-10)] },
      ] },
    ],
  }),
  ...['social', 'evening'].map((where) => cold({
    id: `khan.cav.c.chain.${where}`, pool: `${where}:caviar`, once: false, cooldown: 4, title: '216', when: DORM,
    beats: [
      { random: [
        [{ if: ALONE, then: ['Caviar talks to you through the gap, with the chain on. She says she’s got a headache. She says she’s got a cold. She says that she’s asleep.'], else: ['Caviar talks to you through the gap, with the chain on. She says she’s got a headache. She says she’s got homework. She says that König’s asleep, and König’s standing right behind her.'] }],
        ['You knock. The light under the door goes out, which is something, for her. She’d rather sit in the dark than have you know she’s in.'],
        ['Caviar opens up, sees that it’s you, and says “no thank you,” as if you’re selling something.'],
        ['She lets you in. She sits on the edge of the bed with her coat on and says yes, and no, and I don’t mind, and she doesn’t take her eyes off your hands.'],
      ] },
      { do: { m: { stress: 3 } } },
    ],
  })),
  cold({
    id: 'khan.cav.c.canteen', pool: 'social:caviar', once: false, cooldown: 5, title: 'THE CANTEEN', when: DORM,
    beats: [
      { random: [
        ['You sit down with Caviar. She picks up her tray and moves to the next table. You move as well. She goes around the room like that, a table at a time, until she’s standing by the bins with a full plate, eating out of her hand.'],
        ['Caviar’s being fed. There’s a girl on each side of her, and one of them’s cutting up her chicken. All three of them stop when you sit down.', '~ “Haven’t you got a church to go to?” one of them says.'],
        ['Caviar’s asleep with her cheek on the table and a chopstick in her hand. You sit and guard her until the bell. When she wakes up and sees who it is, she makes a noise like she’s stepped on something.'],
      ] },
      { do: { rivalry: { caviar: 2 }, m: { stress: 2 } } },
    ],
  }),
  cold({
    id: 'khan.cav.c.mum', pool: 'evening:caviar', once: true, priority: 1, title: 'THE BOOTH', when: { all: [DORM, { flag: 'sore_caviar' }, NO_GUARD] },
    beats: [
      'It’s nine. Caviar’s in the booth. She’s seen you sit down on the bench, and she’s turned the other way, but it’s only glass.',
      '~ “No, I’m good. I’m good, Mum. Yeah. No, just a bit tired. It’s only because of the longer ones. No, she’s… Khan’s good.”',
      '~ “Yeah. I’ll tell her.”',
      'She comes out with her cards squared up in her hand. She stops in front of you, a good two meters off.',
      'caviar: Mum says hi.',
      'Then she goes up to bed. She’s never told them. You check your heart for how that feels, and there’s something there, but Eejee’s light is on that side of you, and it’s very warm.',
      { do: { m: { stress: 5 } } },
    ],
  }),
];

const OATH_MAIL = [
  { id: 'kco.entry', once: true, weight: 30, when: { all: [RUN, under(0.14)] }, text: ['Did you put my name down for an 1800??', 'I don’t run 1800. Can you please take it back? They said they can’t do it over the phone.'] },
  { id: 'kco.why', once: true, weight: 20, when: { all: [RUN, { rivalry: 'caviar', lt: 60 }] }, text: ['Did I do something?? If I did, I’m really sorry.', 'Can you please just tell me what it was?'] },
  { id: 'kco.stand', cooldown: 6, when: { all: [RUN, HERE] }, text: 'Please don’t stand at the four hundred tomorrow. You can stand anywhere else.' },
  { id: 'kco.mum', cooldown: 10, when: { all: [RUN, { flag: 'cav_mum' }] }, text: ['Mum asked about you again.', 'I said you’re good.'] },
  { id: 'kco.paper', once: true, when: { all: [RUN, { flag: 'pushes', gte: 6 }] }, text: 'I know it was you who told the magazine what time I train. They said “the loud one.”' },
  { id: 'kco.legs', cooldown: 8, when: { all: [RUN, drive(0.12)] }, text: ['I can’t get down the stairs. I’m going down on my bum.', 'I thought you’d like to know.'] },
  { id: 'kco.won', cooldown: 4, weight: 24, when: { all: [RUN, HERE, { castRace: { id: 'caviar', won: true } }] }, text: ['I won.', 'I looked for you. You were clapping.'] },
  { id: 'kco.off', once: true, weight: 20, when: { all: [RUN, { rivalry: 'caviar', gte: 80 }] }, text: 'I’m getting a new number. Please don’t ask anyone for it.' },
  { id: 'kco.sleep', cooldown: 8, when: { all: [RUN, HALL, strainOf('caviar')({ gte: 55 })] }, text: 'Can you please do the drum at six? Just this week? I only fall asleep at about four.' },
];
const OATH_CHATTER = [
  { when: { all: [RUN, HERE] }, text: 'Caviar says hello to you, because she can’t help it, and then she looks furious with herself.' },
  { when: { all: [RUN, HERE] }, text: 'You sit next to Caviar on the bus. She gets off, and walks. It’s six stops.' },
  { when: { all: [RUN, HERE] }, text: 'Caviar’s eating an egg. She looks at you, and stops, and puts it back in her pocket with the shell off.' },
  { when: { all: [RUN, HERE] }, text: 'You tell Caviar what her last four hundred was. She already knows. She gives it to you to the tenth, with her teeth together.' },
  { when: { all: [RUN, HERE] }, text: 'Caviar’s got tape on both shins and both ankles, and a new hole punched in her belt. You ask how she is. She says “fast.”' },
  { when: { all: [RUN, DORM] }, text: 'Caviar’s friends stand up when you come in, and they stay standing until you go. There are more of them than there used to be.' },
  { when: { all: [RUN, NEXT] }, text: 'You leave a mandarin outside 216. It’s back outside 214 before you’ve got your shoes off.' },
  { when: { all: [RUN, DORM, { rivalry: 'caviar', gte: 60 }] }, text: 'Caviar holds the canteen door open for a dozen girls, and lets it go on you.' },
  { when: { all: [RUN, HERE, drive(0.15)] }, text: 'Caviar’s asleep on a bench outside the gym with her mouth open. There’s a pigeon standing on her bag.' },
  { when: DROPPED, text: 'Caviar walks past you with her bag on her shoulder, and her eyes go over you like you’re a door.' },
  { when: DROPPED, text: 'You say good morning to Caviar. The girl next to her says it back, by accident.' },
];

const AFTER = [
  {
    id: 'khan.cav.after.sorry', trigger: 'turn', group: 'oathArc', priority: 35,
    when: { all: [RUN, HERE, { flag: 'oathAfter', eq: 'sorry' }] },
    title: 'SHE KNOCKS', sub: 'Two weeks later',
    beats: [
      { if: DORM, then: ['There’s a knock at your door, and it’s Caviar.'], else: ['Caviar’s waiting for you at the track gate, with her bag held in front of her.'] },
      'caviar: I’m still scared of you. I just wanted to say so, so that it’s not weird.',
      'player: It is not weird.',
      'caviar: It’s a bit weird. Do you still want me to do it? The twenty-four hundred?',
      'player: The goddesses–',
      'caviar: I didn’t ask them. I asked you.',
      { prompt: 'Your mouth’s dry.', choice: [
        { text: '“Yes.”', do: { bond: { caviar: 2 }, rivalry: { caviar: 5 }, m: { heresy: -3 } },
          then: ['player: Yes. I still want it.', 'caviar: Okay. Thanks for telling the truth.', 'She gets her gloves out of her bag and puts them on, and she goes out to do her laps. You can’t work out which of you just lost that.'] },
        { text: '“I want you to eat.”', do: { bond: { caviar: 7 }, m: { heresy: 5, stress: -3 } },
          then: ['player: I want you to eat something.', 'She looks at you for a while with her head on one side. Then she says she could eat, and she walks to the konbini, and she doesn’t say you can’t come. She stays on the other side of the road the entire way.', cost(-10)] },
      ] },
    ],
  },
  {
    id: 'khan.cav.after.drop', trigger: 'turn', group: 'oathArc', priority: 35,
    when: { all: [OATH, DORM, { flag: 'oathAfter', eq: 'drop' }] },
    title: 'NINE O’CLOCK', sub: 'The lobby, some weeks later',
    beats: [
      'Caviar’s in the booth at nine.',
      'You’re on the stairs. You don’t go down any further. She’s got her cards on the shelf, and she’s telling somebody about a race over twelve hundred meters. She was third. She keeps laughing.',
      '~ “No, I KNOW! Third! I had the best time!”',
      'She’s got a bit of color back. She’s still got the tape on one shin.',
      'She turns around to lean on the glass and sees your feet. The laughing stops. She puts her hand over the receiver, and she waits.',
      'You go back up.',
      { do: { m: { stress: 4 } } },
    ],
  },
];

// ═════════════════════════ SHE BREAKS (called by mech.js) ═════════════════════════
const BREAKS = [
  {
    id: 'khan.break.caviar', title: 'THE WARDROBE', sub: 'Black Caviar', card: true,
    beats: [
      { if: STEPPE, then: [
        'There’s a call for you at the shop in Mörön. It’s your old trainer, and the line’s so bad that you have to stand in the doorway with the cord pulled straight.',
        'trainer: She’s in hospital. Caviar.',
        'player: What did she break?',
        'trainer: Nothing. She got into the wardrobe in her room on Sunday night and held the door shut. It took the dorm mother and me until Monday.',
        'Caviar’s afraid of that wardrobe. She used to put a chair against it.',
        'trainer: Her fingernails are gone. There’s no handle on the inside, so she was holding on by the screws.',
        'You can hear her turning something over on her desk. Paper.',
        'trainer: She had your letters in there with her. All of them. She’d read them so many times you couldn’t read them anymore.',
        'She doesn’t say goodbye. The man in the shop asks if it was good news.',
      ], else: [{ if: DORM, then: [
        'The phone’s ringing in the lobby. It’s five past nine, and it’s been ringing since nine. Nobody’s in the booth.',
        'There’s a crowd outside 216. You push through it.',
        'The room’s empty. The lamp’s on. There’s a chair on its side, and the wardrobe door’s shut.',
        { if: ALONE, then: [
          'The dorm mother’s kneeling in front of it with a screwdriver. She’s got two of the hinges off, and she’s talking the way you’d talk to a cat.',
        ], else: [
          'König’s kneeling in front of it with her forehead against the wood. She’s talking to it, very low. You’ve never heard anybody say so many words in a row in that voice.',
        ] },
        { if: { flag: 'cav_wardrobe' }, then: ['There’s only a handle on the outside. You know that. You’ve been in there.'], else: ['There’s only a handle on the outside.'] },
        'So she’s holding it shut by the screws. You can see the tips of her fingers in the gap at the bottom. The nails are torn down past the quick, and there’s blood run all along the edge of the wood, and it’s still coming.',
        'She’s more scared of that wardrobe than of anything in the world. She’s been in it since lunch.',
        'caviar: Is she there? Is she out there? Don’t let her look at me. Please don’t let her look.',
        'You’re standing right there.',
        { do: { flags: { cav_heard: true } }, silent: true },
        { if: ALONE, then: [
          'The dorm mother turns around and sees you. She gets up off her knees, and she shuts the door of 216 in your face.',
        ], else: [
          'König turns her head and sees you. She doesn’t get up. She moves a bit to the left, on her knees, so that she’s between you and the wardrobe.',
        ] },
        'Downstairs, the phone starts again.',
      ], else: [
        'Caviar doesn’t come to the track. She doesn’t come the next day either.',
        'You go up to the dorm. They won’t let you past the front door, so you stand in the bicycle shed until one of the first-years comes out with the rubbish and tells you.',
        '~ “She got in her wardrobe and held it shut. All night. They had to take the hinges off.”',
        '~ “She’s got no fingernails.”',
        '~ “She kept saying don’t let her look. We didn’t know who. Then somebody said it was you.”',
        'The first-year’s about fifteen. She’s holding the bag in front of her with both hands. She steps back from you, and then she goes in, and you hear her turn the lock.',
      ] }] },
      { do: { m: { stress: 14, heresy: 6, standing: -4 }, add: { trouble: 10 }, bond: { caviar: -10 } } },
    ],
  },
  {
    id: 'khan.back.caviar', title: 'HER FIRST DAY BACK', sub: 'Black Caviar', card: true,
    beats: [
      { if: STEPPE, then: [
        'Hisame writes you a single line on the back of a race card. Caviar’s running again.',
        'There’s a second envelope with it, with a koala on the stamp. You know the handwriting. She does a circle on top of each ‘i’.',
        '~ “I told Mum I fell. I didn’t tell them it was you. I don’t know why. Please don’t write to me. C.”',
        'You read it sitting on the woodpile. Your grandmother doesn’t ask.',
      ], else: [
        'Caviar’s back. She’s on the outer track at noon.',
        'She’s never once trained at noon. There are people all along the fence, and a girl with a camera, and she doesn’t look at any of them. She can’t be out there in the dark anymore, so she’s had to pick.',
        'She’s got white cotton gloves on, the sort you’d wear to handle photographs. She’s running very slowly, close to the rail, and she’s got one hand out so that she can touch it.',
        'She sees you. She comes over. You didn’t think that she would.',
        'caviar: Hi.',
        'player: Hello.',
        'caviar: I told Mum I fell. I didn’t say it was you. I said I was homesick, and I fell.',
        { if: { flag: 'cav_mum' }, then: ['caviar: She says hi.'] },
        'There’s a spot of pink coming through the cotton on her left thumb. She puts it behind her back.',
      ] },
      { prompt: 'You swore her to the goddesses.', choice: [
        { text: 'Let her go. The oath is over.', hint: 'Ends the oath · Heresy up', do: { fn: afterBreak('drop') },
          then: [{ if: STEPPE, then: [
            'You write back one line, that it’s finished, that she’s free. You walk an hour to post it.',
          ], else: [
            'player: It is over. I will not come near you again.',
            'She waits, in case there’s more. There’s always been more.',
            'caviar: What about the thing you swore?',
            'player: I shall answer for it.',
            'caviar: Okay.',
            'She looks out over the track for a second. She pulls her gloves up at the wrists.',
            'caviar: I’m going to go and do a twelve hundred, then.',
          ] }, { do: { m: { heresy: 14, stress: -4 } } }] },
        { text: 'Say you’re sorry.', hint: 'Hate −35 · Heresy up', do: { fn: afterBreak('sorry') },
          then: [{ if: STEPPE, then: [
            'You write “I am sorry” in the middle of a big piece of paper. It looks so stupid by itself that you nearly don’t send it.',
          ], else: [
            { if: { flag: 'cav_heard' }, then: ['player: I’m… I am sorry. I heard you. In there. I am sorry.'], else: ['player: I’m… I am sorry. They told me what you said. In there. I am sorry.'] },
            'She starts crying before you’ve finished. She isn’t upset. It’s only that somebody’s said it.',
            'caviar: Thank you. Nobody’s said that. They all keep asking me what I need.',
            'You’re crying as well. The girl with the camera gets the two of you, holding on to the same bit of rail.',
          ] }] },
        { text: 'Push her again.', hint: 'Hate +12 · she’s fragile now', do: { fn: afterBreak('again') },
          then: [{ if: STEPPE, then: [
            'You get a clean sheet of paper.',
            '~ “I have heard that you were sitting in a cupboard. There is a race in three weeks.”',
          ], else: [
            'player: You are four months behind.',
            'You watch it go in. Her mouth opens a little way. She’d brushed her hair to come over here.',
            'player: Take your hand off the rail.',
            'She takes it off. It leaves a mark. She goes out into the middle of the track, where there’s nothing to hold, and she runs.',
          ] }, { do: { m: { heresy: -6, stress: 6 }, add: { trouble: 6 } } }] },
      ] },
    ],
  },
  {
    id: 'khan.break2.caviar', title: 'THE LAST FURLONG', sub: 'Black Caviar', card: true,
    beats: [
      { if: STEPPE, then: [
        'It’s in the paper that comes with the flour. The paper’s nine days old.',
        '~ BLACK CAVIAR’S CAREER IS OVER',
        'She was doing twenty-two hundred alone, in the evening, and her shin went. It went right through, the paper says. A groundsman heard it from the other side of the track, and he thought it was a gate.',
        'There’s a photo of her on the stretcher. She’s got her eyes shut. She’s smiling.',
        'You light the stove with the rest of the paper. You keep that page, and then you light the stove with that as well.',
      ], else: [
        'She’s on her own out there. It’s the evening, and she’s doing twenty-four hundred, and you’re at the rail with your mouth open to shout at her.',
        'It happens at the two-thousand-two-hundred mark. You hear it before you see it, a flat, dry crack, like a gate. She does two more steps on it. The second one goes the wrong way.',
        'You’re over the rail and running. She’s on her back with her arms out. Her left shin’s got a corner in it, and there’s something white come through the sock, and the turf all around it’s going dark.',
        'She isn’t screaming. You get down next to her, and she looks for you, and finds you.',
        'caviar: Is it broken?',
        'player: Do not look at it. Do not look, I am going to–',
        'caviar: Is it, though?',
        'player: Yes.',
        'caviar: Oh, good.',
        'She lies back. Her shoulders come right down. She’s got a bit of grass on her lip, and she’s smiling at the sky, and her eyes are running into her ears.',
        'caviar: So I can go home?',
        '--',
        'Her parents fly in to pack up the room. Her dad’s a big man with a gray beard, and he’s got his arms so full of boxes that he can’t see over them.',
        { if: DORM, then: ['You’re in the corridor, so you hold the door of 216 for him.'], else: ['You’re standing at the front gate, so you hold it open for him.'] },
        'He’s carrying the lamp. It’s still got the bulb in it.',
        '“Thanks, love,” he says. “You’re a good girl.”',
      ] },
      { do: { m: { stress: 20, heresy: 12, standing: -6 }, add: { trouble: 14 } } },
    ],
  },
];

// ═════════════════════════ PUSH ═════════════════════════
const NEAR = DORM;            // she can get into the building
const PUSH = {
  open: [
    { when: HERE, text: 'Caviar’s on the outer track at six, before the photographers are up. Her breath’s coming out in little white puffs, and she hasn’t heard you.' },
    { when: HERE, text: 'You find Caviar behind the gym, stretching, with her earphones in. She’s mouthing the words.' },
    { when: NEAR, text: 'Caviar’s in the canteen with her back to the wall, where she can see both doors. She’s seen you.' },
    { when: NEAR, text: 'Caviar’s in the laundry room, sitting on a machine to stop it from walking. She sits up straight when you come in.' },
    { when: HERE, text: 'Caviar’s signing something for a little girl at the gate, bent down so low that the girl can’t see her face. You wait your turn.' },
    { when: OUT, text: 'You come in by the hole in the fence behind the outer track. Caviar’s doing her starts. She counts them out loud, and she gets to six and sees you, and stops counting.' },
    { when: OUT, text: 'You’ve been waiting at Fuchū station since four. Caviar gets off the five-ten with her bag on her front.' },
    { when: { all: [HERE, { rivalry: 'caviar', gte: 60 }] }, text: 'Caviar sees you coming from a long way off. This time she doesn’t move. She only shifts her feet a bit, the way they do in the gate.' },
    { when: { all: [HERE, strainOf('caviar')({ gte: 60 })] }, text: 'Caviar’s sitting on the grass with one shoe on. She’s got the other one in her lap. It looks like she’s been there for some time.' },
    { when: { all: [HERE, drive(0.14)] }, text: 'Caviar’s walking down the stand steps backwards, holding on with both hands. She can’t do it forwards the day after a long one.' },
    { when: { all: [NEAR, ALONE] }, text: 'Caviar’s got a chair in the door of 216 again. You can see the lamp from the end of the corridor.' },
    { when: { all: [STEPPE, WINTER] }, text: 'You write to Caviar on the lid of the salt chest, with your gloves on. It takes a letter two weeks to get to her.' },
    { when: STEPPE, text: 'It’s half a day by van to the post office. You think about Caviar all the way there, so that it’ll be fresh.' },
    { when: STEPPE, text: 'The shop in Mörön has a satellite dish. You’ve watched Caviar’s last race on it, between two lots of wrestling, and you’ve taken notes.' },
  ],
  methods: [
    // ── mild ──
    { id: 'slot', label: 'Take her six o’clock slot', level: 'mild', when: HERE, beats: [
      ['She trains at six because there isn’t anyone there to see her. So today you’re there.', 'You’ve brought the drum. You sit on the rail and play her every stride, a bit faster than she’s going.', 'caviar: Could you maybe not?', 'player: Run faster, and I shall not be able to keep up!', 'She runs faster. You keep up.'],
      { when: NEAR, beats: ['You’ve booked the outer track from five until eight, in your best handwriting, for a “procession.”', 'caviar: But I’m always six. I’ve always been six.', 'player: Then today you are eight!', 'At eight there are forty people along the fence and a man selling corn. She stands there in the tunnel with her hood up. She does go out, in the end. She runs with her face turned to the inside the entire way round.'] },
      ['You’re lying across the inside lane with your arms out.', 'caviar: Khan? Are you okay?', 'player: I am praying! Go around!', 'She goes around. She has to go four wide on every lap, and by the tenth she’s stopped saying excuse me.'],
      ['You run three meters behind her in the dark and breathe. That’s all. You don’t say a word.', 'She looks back on the first bend, and on the second, and then she can’t stop looking. When it gets light, she’s run an entire lap further than she meant to, and she’s shaking.'],
    ] },
    { id: 'entry', label: 'Enter her in a longer race', level: 'mild', when: HERE, beats: [
      { when: under(0.06), beats: ['You fill in the entry form for her in pink pen, with a circle over each ‘i’. Sixteen hundred meters.', 'caviar: They rang me up to confirm it! I said there must be a mistake, and they said, is this your signature? And it IS! It looks exactly like it!', 'player: Then you must have wanted to!', 'She looks at the form for a long time. She’s actually wondering.'] },
      { when: { all: [drive(0.06), under(0.21)] }, beats: ['Two thousand meters, at Tokyo. You hand her the slip yourself.', 'caviar: I can’t do two thousand.', 'player: You said that about sixteen!', 'caviar: I couldn’t do sixteen! I was sick for two days!', 'player: And you won!', 'She folds the slip up, very small, and pushes it down into the bin. Then she fishes it out again, because there’s a fine if you don’t turn up, and she worries about fines.'] },
      { when: { all: [NEAR, drive(0.21)] }, beats: ['Twenty-four hundred. You’ve written it on her mirror in soap, so that she has to look at it with her own face behind it.', 'She’s wiped off the zeros by lunch. You write them back on.'] },
      ['You’ve signed her up for the long group. When she gets to training, there’s her name on the whiteboard, under the stayers, between two girls who are both a head taller than her.', '~ “Aren’t you the sprinter?” one of them says.', 'caviar: Yeah. I think there’s been a mix-up.', 'They wait for her at the first bend, the second, and the third. They’re very nice about it. You’d hoped they would be, because that’s what makes it burn.'],
      ['You stand up at the entries desk and tell the clerk that Black Caviar’s afraid of anything over a mile.', 'clerk: Is she?', 'caviar: No! I mean, it’s not that I’m… I just don’t do them.', 'player: You see? She is shaking!', 'There’s a reporter behind you in the line. It’s in the morning paper, and on Friday she enters the race herself, so that they’ll stop printing it.'],
    ] },
    { id: 'cheer', label: 'Announce her in public', level: 'mild', when: HERE, beats: [
      { when: NEAR, beats: ['You get up on a chair in the canteen.', 'player: Silence! BLACK CAVIAR IS EATING!', 'Everyone turns around. Caviar’s got a noodle hanging out of her mouth.', 'player: Look at her! The fastest legs in the world, and she chews with the left side!', 'She can’t bite through it, and she can’t suck it up, not with three hundred people watching. She just sits there with her eyes filling up.'] },
      ['You’ve made a banner out of a bedsheet. It says BLACK CAVIAR SHALL RUN TWENTY-FOUR HUNDRED METERS, and you’ve hung it from the gym roof. She has to walk under it four times a day.', 'By Wednesday she’s going the long way, past the bins. You move it to the bins.'],
      ['On the platform at Fuchū you ask, at the top of your voice, if anyone would like to meet Black Caviar.', 'Quite a lot of people would.', 'She’s backed up against the vending machine with her bag held in front of her. She signs a hat, and a newspaper, and somebody’s arm. She says thank you to all of them. She misses three trains.'],
      { when: NEAR, beats: ['You’ve started a clap. You do it whenever she walks into a room. By the end of the week you don’t have to start it. Someone else does.', 'caviar: Can you tell them to stop? They think it’s nice. They think I like it.', 'player: Then tell them!', 'She can’t. You both know that she can’t.'] },
    ] },
    // ── hard ──
    { id: 'laps', label: 'Run her past her limit', level: 'hard', when: HERE, beats: [
      ['She’s finished. She’s bent over with her hands on her knees, and there’s a string of spit going from her lip to the grass.', 'player: Again!', 'caviar: I can’t. I did it. I did what it said on the sheet.', 'player: The sheet is for sprinters!', 'You start running straight at her. She doesn’t want to be where you’ll be, so she goes. You keep that up for another eight hundred meters, and at the end of it she lies down on her side and brings up something clear.'],
      ['You sit on her heels the whole way round, singing, and each time she slows down you step on the back of her shoe.', 'It comes off on the fourth lap. She doesn’t stop for it. When you go back to get it, there’s blood in the heel, already going brown.', 'You leave it on the front step of the dorm with the laces done up.'],
      ['It’s raining so hard that they’ve shut the track. You’ve got her by the sleeve.', 'player: Twenty-four hundred! Then you may go in!', 'caviar: It’s shut! Khan, there’s a chain on it!', 'You’re very good at gates. She does it in the dark, in the mud, on her toes, and she falls down twice. The second time, she stays on her hands and knees for a bit, and you can hear her teeth.', 'player: Eight hundred more.', 'She does them.'],
      { when: drive(0.18), beats: ['She can go two thousand now without stopping. It’s after that. It’s the last four hundred where she’s got nothing, and her knees have stopped bending.', 'You run it backwards in front of her, so that she’s got your face to look at.', 'player: Hate me! Hate me! Where is it?! HATE ME!', 'She makes a noise you’ve never heard out of a person, and she comes at you. You only just get out of the way. She goes past the post with her hands out in front of her, still trying to get hold of your neck.'] },
    ] },
    { id: 'lamp', label: 'Take her lamp', level: 'hard', when: NEAR, beats: [
      { when: { all: [NEXT, { flag: 'cav_dark' }] }, beats: ['You know what the lamp’s for. She told you, the night of the typhoon, with her hand on your sleeve.', 'You take it while she’s in the shower. You put it on your own desk, and you plug it in, so that the pink comes out under your door and she can see where it is.', 'At eleven somebody’s sitting in the corridor with her back to the wall, in the bit of light from the gap. She’s got her knees up under her nightshirt. She doesn’t knock.', 'She’s still there when you get up to pray. She looks up at you, and she says “good morning.”'] },
      { when: ALONE, beats: ['She’s alone in there now, so there isn’t anybody to give her a torch.', 'You unscrew the bulb and put it in your pocket. It’s still hot.', 'She goes to bed at nine, and she gets up again at ten past. All night long you can hear the light in the bathroom going on and off, on and off, whenever the timer runs out.'] },
      { when: { all: [NEXT, { not: ALONE }] }, beats: ['You unscrew the bulb from her lamp and put it in your pocket.', 'König lends her a torch. The batteries last until about two. After that you can hear Caviar through the wall, talking to herself in a very cheerful voice about chickens.'] },
      ['You give the lamp to a first-year who’s homesick. You tell her it’s a present from Black Caviar.', 'The first-year writes her a thank-you card. It’s got a drawing on it. So now Caviar can’t ask for it back, and she says you’re welcome, and she goes red, and she sleeps in the lobby by the drinks machine.'],
    ] },
    { id: 'cameras', label: 'Tell the photographers', level: 'hard', sore: true, when: { all: [HERE, { flag: 'sore_caviar' }] }, beats: [
      ['You ring up four newspapers and tell them that Black Caviar trains at six.', 'She comes out of the tunnel with her sleeves pulled down over her hands, and the lot of them go off at once, white, white, white. She actually puts her arm up over her head, as if it’s falling on her.', 'You’re at the far end of the track.', 'player: Over here, Caviar! It is only me over here! Come to me!', 'She runs to you. She’d run to anything. That’s eighteen hundred meters, and she does it faster than she ever has.'],
      ['There’s a man from a weekly magazine who wants to know what she’s like when she’s not winning. You let him into the stand and show him where to put his tripod.', 'She’s crying on the back straight, where she thinks it’s private. It’s a very long lens.', 'It’s on page three. They’ve called it THE LONELIEST GIRL IN FUCHŪ. She buys up all the copies in the konbini by the gate, and she carries them back in both arms, and then she has to walk past the other konbini.'],
      { when: { flag: 'cav_looked' }, beats: ['You go across the road to the girl on the wall, the one with the folder, and you give her Caviar’s timetable. You’ve colored it in for her.', 'So she’s there when Caviar comes out of the gym, and at the dentist, and by the swimming pool. She’s always so pleased. She always waves.', 'Caviar waves back. Her neck’s gone red all the way up into her hair, and she’s scratched it, and it’s wet.', 'caviar: Hi! Hi. Hello.', 'On Thursday she runs the last six hundred with her eyes shut.'] },
      ['It’s a big race, and the paddock’s five deep. You go along the rail telling people that if they shout her name, she’ll turn around.', 'They all shout. She turns around. She turns around again. She’s going around on the spot in the middle of the ring with her hands half up, trying to look at everybody, and they love it, and they shout louder.', 'She gets to the gate breathing so fast that you can see it through her silks. She’d run anywhere to get out of there. It’s sixteen hundred meters to the other side, and she takes the shortest way.'],
    ] },
    // ── cruel ──
    { id: 'phone', label: 'Take the phone at nine', level: 'cruel', sore: true, when: { all: [NEAR, { flag: 'sore_caviar' }, NO_GUARD] }, beats: [
      ['It’s nine o’clock, and you’re in the booth with the door shut and the receiver at your ear. You aren’t calling anyone.', 'She stands outside with her cards. At five past, she knocks on the glass with one knuckle.', 'caviar: Will you be long?', 'You turn your back. At a quarter past she’s got her palm flat on the door. At half past she’s sitting on the floor against it, and you can feel her shaking the whole booth.', 'caviar: They’re waiting up. Khan, please. They’ll think something’s happened. PLEASE.', 'It’s nearly midnight over there when you hang up.', 'player: You may go now.', 'She rings. It rings out. They’ve gone to a neighbor’s, to ask if the line’s down, but she won’t find that out until tomorrow.'],
      ['You buy every phone card in the machine, and the ones in the konbini, and the ones at the station. It takes all your church money. You sit on the bottom stair and break them in half, one at a time, while she watches.', 'caviar: Can I have one? Just one. You can break the rest.', 'You hold the last one up. It’s got a kingfisher on it.', 'player: Twenty-four hundred. In front of me. Now!', 'She runs it in her slippers, in the dark, and she comes in crying so hard that she runs into the door frame. You give her the card. It’s got four units on it. That’s about a minute.', 'You can hear her through the glass, telling them that she’s fine. Then it cuts off, in the middle of a word.'],
      { when: { flag: 'cav_mum' }, beats: ['The phone rings at nine, and you get there first.', '“Is she there, darling?” says her mum.', 'player: She does not want to talk to you tonight.', 'Caviar’s coming down the last flight of stairs. She’s heard. She’s stopped with one foot in the air.', '“Oh,” says her mum. “Oh. Is it something we said?”', 'player: She did not tell me.', 'You hang up. Caviar’s mouth is open, and there’s no noise coming out of it. She gets hold of the receiver and dials, and she gets it wrong, and dials, and gets it wrong. Her hands are going so badly that she can’t hit the numbers. In the end she’s just pressing them all with her palm.'] },
      ['You’ve told the dorm mother that somebody’s been making calls to Australia on the Program’s account. So there’s a lock on the booth now, and a form.', 'The form takes four days. Caviar fills it in at the desk, and then she goes and stands next to the booth at nine, the same as always, with her hand on the glass. She stands there for twenty minutes. Her lips are moving.', 'She’s telling them about her day.'],
    ] },
    { id: 'parents', label: 'Tell her they don’t miss her', level: 'cruel', sore: true, when: { all: [HERE, { flag: 'sore_caviar' }] }, beats: [
      ['You sit down next to her, close, and you say it in a normal voice.', 'player: Do you know why they always sound so happy on the telephone?', 'caviar: What?', 'player: They have a big house, and a lot of family, and a lot of noise. You call them for twenty minutes. Then they put it down, and they go back to it. Did you think that they all sat there in the dark until the next night?', 'She laughs. It isn’t a laugh. She’s gone a horrible color, and she’s put her hand on her stomach.', 'caviar: They wait up.', 'player: They are polite people.', 'She doesn’t say anything. When she gets up, there’s a wet mark on the bench where she’s been holding on to the edge of it.'],
      ['player: What will your father do with all those chickens if you come home a loser?', 'caviar: He… nothing? He’d just be happy I’m home.', 'player: He has told everybody. He has told the man at the feed shop. They have a picture of you in the pub, Caviar. What does he say to them?', 'You’re only guessing about the pub. But she’s got both hands over her ears, so you’ve guessed right.', 'player: You have never come home to them without a trophy. You do not know what they are like.', 'She runs until it gets dark, and she goes on after it’s dark. She hates the dark.'],
      { when: { castRace: { id: 'caviar', won: false } }, beats: ['player: They watched it. All thirty of them, with the plates on their knees.', 'caviar: Mum said I did really well.', 'player: What was your father doing?', 'caviar: He… she said he was out with the chooks.', 'You let her listen to that.', 'player: At that time of night?', 'It takes a second or two, and then her entire face folds up. She sits down on the grass, and she pulls out two big handfuls of it, and holds on to them.'] },
      { when: NEAR, beats: ['You’ve cut a picture out of the magazine her mum sends. It’s a family at a barbecue. There are about thirty of them, and they’re all laughing. You put it on her tray.', 'player: How many are missing?', 'caviar: What?', 'player: In the picture. Which one is not there?', 'She looks. She really does look, with her finger, face by face.', 'caviar: I don’t know. I don’t know who they are.', 'player: No. You would not notice, would you?', 'She gets it about three seconds later. She puts her chopsticks down so neatly that they line up, and then she’s sick on the tray.'] },
    ] },
    // ── by letter, from the steppe ──
    { id: 'lsplits', label: 'Send her her own splits', level: 'mild', when: STEPPE, beats: [
      ['You write out her last race for her, two hundred meters at a time, with a remark beside each one. Beside the last furlong you put “Here you thought about your bed.”'],
      ['~ “Dear Caviar. I have shown your race to my grandmother. She asked if you were carrying something heavy. I said no.”'],
      ['You send her the time that König did over the same course. There’s nothing else in the envelope.'],
      { when: WINTER, beats: ['~ “Dear Caviar. It is minus thirty here. I have been out since four. What did you do today?”', 'You put a goat’s hair in with it, so that she knows it’s real.'] },
    ] },
    { id: 'lchallenge', label: 'Dare her in the newspaper', level: 'mild', when: STEPPE, beats: [
      ['You telephone the racing paper from the shop in Mörön, and you tell them Black Caviar’s privately afraid of the Japan Cup. It takes three men and a dictionary. They print it.'],
      ['You write an open letter to the editor. “I knew her,” it starts. She reads it on the train, going by the postmark on what she sends back, which is the page, in four pieces.'],
      ['~ TRACEN GRADUATE SAYS “SHE WILL STOP AT 2,000. SHE ALWAYS DOES”', 'They’ve used an old photo of you with the drum. You post her a copy, in case she’s missed it.'],
    ] },
    { id: 'lnight', label: 'Ring the dorm at night', level: 'hard', when: STEPPE, beats: [
      ['It’s three in the morning in Fuchū. You let it ring until somebody goes and gets her.', 'caviar: Mum? Mum, what’s happened?!', 'player: It is not your mother.', 'You can hear her sit down on the floor. You only wanted to tell her that her stride’s too short.'],
      ['You ring at three, and you don’t say anything. There’s wind on your end, and the dogs.', 'caviar: Hello? Who is it?', 'She waits a long time.', 'caviar: …I know it’s you.'],
      ['It rings eleven times, and she picks it up without a word. She’s already awake. She’s been sleeping in the lobby, in case it’s home.', 'player: Run.', 'She hangs up. You find out from Hisame that she did.'],
    ] },
    { id: 'lhome', label: 'Write to her parents', level: 'cruel', sore: true, when: { all: [STEPPE, { flag: 'sore_caviar' }] }, beats: [
      ['You write to a farm in Victoria. You say that you’re a friend. You say that she cries at night, and that she’s asked you not to tell them, because she thinks it’ll make them ashamed of her.', 'It’s all true, is the thing. You address it in block letters.', 'Three weeks later there’s a card from Caviar. It only says “They’re selling the truck to pay for the plane.” You can see where the pen’s gone through.'],
      ['~ “Dear Caviar. I wrote to your mother. She writes back very nicely. She says that you were a nervous baby. She says it was hard for them.”', 'Her mother didn’t write that second part. She’ll never ask, though. She’s much too scared of the answer.'],
      ['You send her parents the magazine with THE LONELIEST GIRL IN FUCHŪ in it, and you mark the page.', { if: WINTER, then: ['You think about it on the walk home. It’s so cold that your eyelashes stick. Somewhere in Australia a man’s opening it with his thumb, standing by the letterbox, in the sun.'], else: ['You think about it on the walk home. Somewhere in Australia a man’s opening it with his thumb, standing by the letterbox, with the dog next to him.'] }],
    ] },
    // ── mercy ──
    { id: 'milo', label: 'Leave her a phone card', level: 'mercy', when: HERE, beats: [
      ['You leave a phone card on her bag while she’s at the far end of the track. A thousand yen, with a lighthouse on it. You’re back behind the shed before she’s turned the corner.', 'She picks it up and looks all around for who it was. She waves at the wrong girl.'],
      ['You put a new card inside her shoe. She finds it with her toe. You can hear her laugh from the other side of the hedge, and it does something to your throat.'],
      { when: NEAR, beats: ['There’s a card on the shelf in the booth at nine, with all of its units left. She holds it up to the light. She looks over at the stairs, and she can probably see your feet.', 'caviar: …Thanks.', 'She’s on for forty minutes. You sit on the stairs with your chin on your knees, and you hear all about a wedding.'] },
      ['You hand it to her. You can’t think of a way to do it that’s cruel.', 'caviar: What’s this for? What do I have to do?', 'player: Nothing.', 'She doesn’t take it until you’ve put it down on the grass and backed away.'],
    ] },
    { id: 'ice', label: 'Ice her legs and go', level: 'mercy', when: HERE, beats: [
      ['She’s asleep on the grass. You fill two socks with ice and lay them on her shins, very gently, and she sighs, but she doesn’t wake up.', 'You sit there and keep the flies off. You could look at her for hours. She’s doing so well.'],
      ['player: Give me your leg.', 'She’s too tired to argue. You rub her calf with goose fat, the way they do it for the wrestlers at home, from the ankle up, and she puts her arm over her eyes.', 'caviar: Why are you like this? You could just be like this.', 'You do the other one.'],
      { when: NEAR, beats: ['You carry her in. She weighs nothing now. She used to be able to throw you across a lawn.', 'You put her down on her bed with her shoes on, and you turn on the lamp.'] },
    ] },
    { id: 'lcard', label: 'Send her a phone card', level: 'mercy', when: STEPPE, beats: [
      ['You send her a phone card. They don’t sell Japanese ones in Mörön. You had it in your coat, from before. It’s got a temple on it, and eleven units.'],
      ['You send her a pair of camel-hair socks, and you don’t put a letter in. You hope that she thinks they’re from someone else.'],
      ['~ “Dear Caviar. You do not have to run this week. Khan.”', 'You walk the hour, and you post it before you can change your mind.'],
    ] },
  ],
};

// Before a race she's in too.
const T = (...text) => ({ text });
const RACEDAY = {
  open: [
    'Caviar’s in the paddock, on the far side, with a towel over her head.',
    T('Caviar’s walking her circle in the paddock with her eyes on the heels of the girl in front. Her number’s pinned on crooked. She keeps touching the pin.'),
    T('You can hear where Caviar is by the cameras. There’s a lane open in front of her that moves when she moves.'),
    T('Caviar comes out of the toilets with her face wet, and nearly walks into you.', 'caviar: Not today. Please. Can you just not, today?'),
    { when: { rivalry: 'caviar', gte: 60 }, text: ['Caviar’s already watching you when you come out. She’s been waiting for you. She isn’t red, and she isn’t shaking.'] },
    { when: drive(0.14), text: ['Caviar’s got tape up to both knees, and there’s a hollow in each cheek you could rest a coin in. The announcer’s calling her “the former sprinter.”'] },
    { when: { flag: 'oathBroken', gte: 1 }, text: ['Caviar’s got her gloves on. She’s standing right up against the rail, with one hand on it, in the brightest bit of the paddock.'] },
  ],
  pray: [
    T('You stand in front of her, put your palm on her forehead, and pray for her out loud until the steward comes.', 'caviar: People are looking.', 'player: Good! Let them learn!'),
    T('You pray at her from across the ring with the drum. She walks a bit faster. She’s got the beat, whether she likes it or not.'),
    T('You take hold of both her hands and ask the First Goddess to burn out whatever’s soft in her.', 'caviar: I like that bit, though.'),
    T('You kneel down right where she has to walk. She stops. She waits, very politely, for you to finish, with four hundred people waiting behind her.'),
  ],
  heels: [
    T('You walk so close behind her that you tread on her shadow. When she stops, you stop. She stops doing it after that.'),
    T('You take the gate next to hers and turn sideways, so that you’re facing her.', 'caviar: You’re meant to look at the track.', 'player: I am looking at what I came for!'),
    T('You tell her where you’re going to be. Two lengths back at the thousand, one length at the four hundred, and then in her ear.', 'She nods. She says okay. You can see her pulse in the side of her neck.'),
    T('You breathe on the back of her neck in the tunnel. It’s cold out, so she can see it go past her on both sides.'),
  ],
  provoke: [
    { when: { flag: 'sore_caviar' }, text: ['player: They will all be up by now. What time is it over there? They will have the good plates out.', 'Caviar’s mouth goes tight, and it stays like that. She doesn’t blink until the gates open.'] },
    T('player: Your friends have put money on you. I saw the ticket! It was a lot!', 'caviar: How much?', 'You just shake your head. She’s gone white around the nose.'),
    T('player: Ladies and gentlemen! She was sick in the second toilet! Give her a hand!', 'They do give her a hand. It goes right around the paddock. She looks at you as if she could take your head off, and you’ve never been prouder.'),
    T('You lean in and tell her you’ve asked the goddesses to let her lose, so that she’ll finally find out who still likes her.', 'caviar: Shut up.', 'You’ve waited such a long time for that.'),
    { when: { flag: 'cav_hate' }, text: ['caviar: Don’t. I’ve already got it. You don’t have to do anything.', 'She’s right. You go and stand somewhere else.'] },
  ],
  own: [
    T('You leave her alone. It’s so unlike you that she keeps checking over her shoulder for it, all the way to the gate.'),
    T('You do your laces. You’ve got a race of your own to run. When you look up, she’s smiling at a baby.'),
    T('You wish her good luck. She says “you too,” and then she hears herself, and looks away.'),
    T('You find a corner of the paddock with nobody in it and say your own prayers for once. For your own knees. It feels rather rude.'),
  ],
};

export default {
  push: { caviar: PUSH },
  raceday: { caviar: RACEDAY },
  // How many times she's been beaten (cav_losses), before the turn's scenes are picked.
  hooks: { turnStart: (game) => {
    const s = game.state;
    if (s.flags.cavLossT === s.absTurn) return;
    if ((s.lastCastResults || []).some((r) => r.id === 'caviar' && r.place > 1)) { s.flags.cavLossT = s.absTurn; s.flags.cav_losses = (s.flags.cav_losses || 0) + 1; }
  } },
  events: [...MEET, ...SOCIAL, ...EVENING, ...INVITES, ...FRIEND_ARC, ...OATH_ARC, ...STARS, ...RANKS, ...COLD, ...AFTER, ...BREAKS],
  castLife: { caviar: { mail: [...FRIEND_MAIL, ...OATH_MAIL], invites: FRIEND_INVITES, goals: GOALS, lines: LINES } },
  chatter: { caviar: [...FRIEND_CHATTER, ...OATH_CHATTER] },
  giftLines: { caviar: GIFTS },
};
