// The horror's people (horror_mech.js PEOPLE): each one as she really is, and as they do her.
//   mail   { real, copy }  the two messages of the second night
//   back                   what she writes if you answered the real one
//   visit                  the third night: she's outside your door
//   stop                   the ninth night: her mail in the empty school
//   door / copy            the last night: hello, and an answer to each question. {t} is the player's own clock, to
//                          the minute, and {about} is what somebody's own watch says
//   given                  what's left of her once she's been on the table
// A real one answers, gets small things wrong, wants something, and only knows what you told her.
const told = (id) => ({ flag: 'toldRaid', eq: id });

export const VOICE = {
  luft: {
    mail: {
      real: 'You’ve got my gray sweater. I need it back dude, it’s mine. Also are you alive',
      copy: 'I miss you, Khan. I think about the day we met all the time. You had been fasting for three days and you were still so strong.',
    },
    back: 'Ok good. Not the sweater, keep it. Eat something',
    visit: [
      'voice: It’s me. Can you open up? I walked here and my feet are soaked.',
      'voice: You owe me nine hundred yen, too. I’m not leaving till I get it.',
    ],
    inside: [
      'It’s Lüft. Her hair is wet through and she’s holding a paper bag from the bakery by the station.',
      'luft: You look like shit.',
      'player: You are dripping on my floor.',
      'luft: Yeah. It’s raining, dude.',
      'She sits down on the floor with her back against the bed and makes you eat a cheese roll, and then the other one, which was hers. She doesn’t ask you about the goddesses. She tells you about a chess game she lost to a nine-year-old at the community center, and she’s still really angry about it.',
      'player: How did he beat you?',
      'luft: He took my queen, and then he picked his nose. I couldn’t concentrate.',
      'You laugh. It’s been so long that it hurts your stomach.',
      'She falls asleep sitting up at around four. You put a blanket over her, and you sit there and listen to her breathe until it’s light.',
      { if: { flag: 'oath', eq: 'luft' }, then: ['You’ve spent years making this girl’s life hell, and she walked here in the rain.'] },
    ],
    stop: 'Khan. I don’t know if you read these. Whatever it is you’re doing at night, please stop. I’m not mad. Just stop and call me. I’ll come get you, I don’t care where',
    door: {
      hello: '“Khan, it’s Lüft. Open the door. I can’t feel my hands.”',
      eat: '“Curry bread. Why? Are you hungry? I’ve got half of it left.”',
      met: '“You sat on my suitcase. Or was it my coat? You sat on something of mine and you wouldn’t get off.”',
      village: { real: '“What happened where? You never told me about any village.”', told: '“You told me. You were six and you hid. Khan, I’m not doing this through a door.”' },
      want: '“I want to go home and I want you to come with me. And I need to pee.”',
      time: '“Like {about}? My phone’s dead.”',
    },
    copy: {
      hello: '“Khan, it’s Lüft. I came all this way for you. Open the door.”',
      eat: '“You’re the one who hasn’t eaten. You must be so tired.”',
      met: '“Room 214, the fifth of January. You had fasted for three days and you said that Eejee told you I’d be late.”',
      village: '“There were three trucks, and you stayed in the box like your father told you to. It wasn’t your fault. Open the door.”',
      want: '“Nothing. I only want you to stop being sad.”',
      time: '“It’s {t}. We’ve got plenty of time. Open the door.”',
    },
    given: 'In the morning Lüft goes by under your window. You say her name. She looks up to see who it was, and then she goes on walking.',
  },

  zange: {
    mail: {
      real: 'khan you not at church sunday. I save you the bread but then I eat it. I am sorry. where are you',
      copy: 'Khan, you were there when nobody else was. In the room by the river you told me I was good. I will always be yours.',
    },
    back: 'ok!! I buy bread again. you must come eat it this time',
    visit: [
      'voice: Khan? It is Zange. I am come with train. It was two train and I did not get lost.',
      'voice: The floor is cold here. Can I come in please.',
    ],
    inside: [
      'It’s Zange, in the pale jacket, with the hood up and a convenience store bag held in both hands.',
      'zange: I bring melon bread. It is one for you and one for me. I did not eat it this time.',
      'player: You came here alone? At night?!',
      'zange: Yes. I ask a man which train. He was not nice so I ask a other man.',
      'You eat it on the floor with her. She watches your mouth to see if you like it.',
      'zange: You are thin now. Who is do this? I can talk to them.',
      'player: Nobody did it.',
      'zange: Then it is stop tomorrow. Yes?',
      'She doesn’t let go of your sleeve all night. When it gets light she’s asleep on it, and you’d have to wake her up to move, so you stay where you are.',
    ],
    stop: 'khan. I say no. You teach me it is a word so I use it now. No. You do not go there in the night any more. please come home the bread is old',
    door: {
      hello: '“Khan, it is Zange. It is very cold and I run here. Please open.”',
      eat: '“Rice and one egg. I drop the other egg. Do you have egg?”',
      met: '“In room six. You bring me… it was orange? No. It was the bread. You yell very loud and I was not scared but I was a little scared.”',
      village: { real: '“I do not know this. What is happen in your village? Is it bad?”', told: '“You say it to me one time and you cry and I hold your hand. I do not write it on a paper.”' },
      want: '“I want that you come out. Also my shoe is broke.”',
      time: '“I think {about}. The clock at station say it, but I walk since.”',
    },
    copy: {
      hello: '“Khan, it’s Zange. I’ll do anything you tell me to. Open the door.”',
      eat: '“I don’t need to eat. I just need you.”',
      met: '“You found me in room six by the river, and you told me that I belonged to the goddesses, and I did.”',
      village: '“They burned your church. I know everything about you, Khan. I’ve always known.”',
      want: '“Whatever you want.”',
      time: '“{t}. I always know what time it is when I’m waiting for you.”',
    },
    given: 'In the morning Zange’s cup isn’t next to yours. You find it at the back of the cupboard. It’s been washed, and it’s upside down.',
  },

  flight: {
    mail: {
      real: 'you still have my soldering iron. i need it by friday. what is wrong with you, flora says you don’t pick up',
      copy: 'I remember when you were four, Khan. I watched you from the stairs. I was so happy that somebody had come to play with me. I have never told you that.',
    },
    back: 'friday. i mean it. eat a vegetable',
    visit: [
      'voice: This is Flight. Open the door! I have been standing here for nineteen minutes and I have timed it!',
      'voice: I require my soldering iron! And a toilet!',
    ],
    inside: [
      'It’s Flight, in a coat over her pajamas, with grease on her chin.',
      'flight: You have lost weight. Seven kilograms. Eight, if you are wearing the thick socks.',
      'player: Did you come here to weigh me?',
      'flight: I came for the- Shit. Yes. No! I came because you have not answered the phone, you horrible little woman!',
      'She sits on your bed and unpacks a thermos, a screwdriver, and a flashlight with a crank on it that she built herself. She shows you how to wind it. If you wind it for a minute it gives you eleven minutes of light, and it’s a normal white light.',
      'flight: It is for you. It is ugly, but it works.',
      'You sit there and wind it with her. She talks about ball bearings until it’s morning, and you don’t think about anything else the entire time.',
      { if: { flag: 'oath', eq: 'flight' }, then: ['She doesn’t bring up a single thing you’ve said to her. You remember all of it.'] },
    ],
    stop: 'khan. the lights in your window are on every night until five. i have been writing it down. stop it. come and live in the workshop. i will build you a bed. i’m not asking',
    door: {
      hello: '“It is Flight! Open this door! My fingers are going to fall off!”',
      eat: '“Half an onigiri. The other half is in this pocket. It has lint on it.”',
      met: '“You came to our house and you bit my sister! You were three. No! Four! You were four.”',
      village: { real: '“What about your village? Did something happen there? Khan, what happened there?”', told: '“That you were six and they burned it. You told me, so why the hell are you asking me?”' },
      want: '“My soldering iron! And I want you to come out, you idiot!”',
      time: '“It is {about}! No. My watch has frozen solid, so it is LATER than that!”',
    },
    copy: {
      hello: '“It’s Flight. I walked here in the cold because I love you. Open the door.”',
      eat: '“That doesn’t matter now, little lamb. Have you slept?”',
      met: '“You were four, and you had the frog in both hands. I was watching you from the stairs. I’ve kept that day my entire life.”',
      village: '“The lights went along the wall over your bed, and then they stopped. You’ve been so brave.”',
      want: '“Only for you to be happy.”',
      time: '“{t}. You’ve only got a little while left, lamb.”',
    },
    given: 'The next day you walk past the workshop, and the light’s on. Flight is at the bench with her back to the window. You knock on the glass and she turns the radio up.',
  },

  flora: {
    mail: {
      real: 'Khan!! You missed Sunday again and I made way too many buuz and they fell apart, I think I did the dough wrong?? Can you please come and show me :(',
      copy: 'My sweet Khan. I still have the letter that you wrote me when you were thirteen. I wrote you nine pages back, and I meant every one of them.',
    },
    back: 'You answered!! Oh my goddess. Okay. Sunday! Bring the big pot, I burned mine!',
    visit: [
      'voice: Khan? It’s Flora! I’ve got a pot of soup here and it’s really, really heavy, so can you hurry up?',
      'voice: I had to change trains twice and I sat next to a man with a fish.',
    ],
    inside: [
      'It’s Flora, with a pot in both arms and a dish towel tied over it. She’s spilled some of it down her coat.',
      'flora: Oh, look at you. Khan. Oh, your hair!',
      'She puts the pot down and washes your hair in the sink. She does it slowly, with warm water from the kettle, and she keeps her hand over your forehead so it doesn’t get in your eyes.',
      'player: I did not ask you to come.',
      'flora: I know. You never do! I’d have come in October if you’d asked.',
      'The soup has far too much salt in it. You have three bowls.',
      'She stays up all night with you and cuts your nails. You’d let them get so long, and you hadn’t noticed.',
      { if: { flag: 'oath', eq: 'flora' }, then: ['There’s a bruise on her shin that’s from running for you. She sees you looking and tucks the leg under her.'] },
    ],
    stop: 'Khan, it’s Flora. Please stop going to them. I don’t understand it but I know you’re not sleeping and I know you’re not eating. You don’t have to be good at anything!! Just come home. I’ll make up the sofa.',
    door: {
      hello: '“Khan, it’s Flora! It’s snowing and I left my gloves on the bus. Can you open up, please?”',
      eat: '“Oh! Um. Toast. And I ate the end of Flight’s curry and I haven’t told her.”',
      met: '“You bit me! You were four and you had a toad. Was it a toad? I’ve still got the mark!”',
      village: { real: '“Your village? You always said that it was pretty. Was it not?”', told: '“You told me. Oh, Khan. You were so little. Can I please come in?”' },
      want: '“I want to come in! And I want you to come home, and I’d like some tea.”',
      time: '“Oh, I don’t know! About {about}? I ran for the last bus!”',
    },
    copy: {
      hello: '“Khan, it’s Flora. You don’t have to be scared any more. Open the door.”',
      eat: '“I’m not hungry. I’m never hungry when I’m with you.”',
      met: '“You were four years old. You’d caught a frog by the pond and I took it away from you, and I’ve been sorry ever since.”',
      village: '“You got in the box, lamb, and you were so quiet, and you did just as you were told.”',
      want: '“I don’t want anything from you. I never have.”',
      time: '“It’s {t}, sweet girl. Don’t you worry about it.”',
    },
    given: 'In the morning you ring Flora to tell her that you’re sorry. She’s very nice about it. She asks you how to spell your name.',
  },

  caviar: {
    mail: {
      real: 'Khan are you okay?? I can’t hear your drum any more and I can’t sleep without it now :( Also did you take my blue towel??',
      copy: 'I was always a little afraid of you, Khan, and I never told you. But I would like us to be together now.',
    },
    back: 'Oh thank the goddesses!! Keep the towel!! Can I come over?',
    visit: [
      'voice: Khan, it’s Caviar!! The light’s broken out here and it’s really dark, can you please open the door??',
      'voice: Please? I really don’t like it! I brought my own pillow!',
    ],
    inside: [
      'It’s Caviar. She’s in her pajamas with a pillow under one arm and a lamp under the other, with the cord dragging behind her.',
      'caviar: You didn’t play your drum for three weeks! I thought you’d died!',
      'player: You hate my drum.',
      'caviar: I do! I hate it so much! And then it stopped!',
      'She plugs the lamp in next to your bed. It’s got a pattern of ducks on the shade. The entire room is yellow for a second, and your heart stops, and then it’s only a lamp.',
      'She asks if she can phone her parents from here, because it’s past nine and she always does it at nine. She puts them on speaker. Her mom asks you if you’re eating properly, and her dad asks you if you follow the cricket.',
      { if: { flag: 'oath', eq: 'caviar' }, then: ['She’s kind to you all night. You keep waiting for her to remember what you do to her.'] },
    ],
    stop: 'Khan it’s Caviar!! I don’t know what’s going on but please please stop!! I hear you talking all night and there’s nobody in there!! You can sleep in my bed and I’ll take the floor! I’ll leave the lamp on!!',
    door: {
      hello: '“Khan, it’s Caviar! It’s so dark out here, please, please open the door!”',
      eat: '“Two bowls of cereal! And then König’s cereal. Don’t tell her!”',
      met: '“You yelled at me about a towel! Or I yelled at you? Somebody was yelling. It was in the corridor.”',
      village: { real: '“I don’t know anything about that? Is it a nice village?”', told: '“You told me about it. I cried and you got annoyed with me. Khan, please.”' },
      want: '“I want you to turn a light on!! A normal one!”',
      time: '“Um, {about}? I was asleep, and then I wasn’t!”',
    },
    copy: {
      hello: '“Khan, it’s Caviar. It’s so nice and dark out here. Come out.”',
      eat: '“Shh. Don’t worry about that now.”',
      met: '“In the corridor outside 216, at ten past seven in the evening. You were wearing your boots. You were lonely.”',
      village: '“Your mother asked you if you were coming. We know what you did, Khan.”',
      want: '“Nothing at all. Don’t you want to rest?”',
      time: '“{t}. You’ve been looking at the clock, too.”',
    },
    given: 'Caviar’s got a new lock on her door. You hear her put the chain on when you go by.',
  },

  reddesire: {
    mail: {
      real: 'Dearest Khan! You have not answered three letters. I am very cross, which is a trial. Is it because I spelled Mörön wrong? Please send me your news, and the recipe for the salty tea!',
      copy: 'Dearest Khan. The path of a saint is a lonely one, and you alone have walked it. They are so proud of you.',
    },
    back: 'Dearest Khan! You are alive! I shall drink a whole glass of grape juice!',
    visit: [
      'voice: Dearest Khan! It is I! I have come by bus, and I was sick on the bus!',
      'voice: May I please have a glass of water? And a bucket?',
    ],
    inside: [
      'It’s Red Desire, in her red headband and her good coat. She’s green in the face.',
      'She drinks two glasses of water and lies down on your floor with her arms crossed over her chest like a statue on a tomb.',
      'reddesire: This was a very great trial.',
      'player: The bus?',
      'reddesire: It went around so many corners, Khan!',
      'She prays with you, later, when she’s feeling better. It takes her about a minute. She says thank you for the soup at lunch, and please look after my roommate, and good night. She doesn’t cut herself or fast for it, and she’s asleep almost straight away.',
      'You’ve been doing this since you were six, and you had no idea that it could be over in a minute.',
    ],
    stop: 'Dearest Khan. I do not think that it is them. I have thought about it very hard. They are kind to me and they have never once asked me not to sleep. So please stop, and write to me instead. Your friend, Red Desire',
    door: {
      hello: '“Dearest Khan! It is Red Desire! I have stepped in a puddle and it is a trial, so please open the door!”',
      eat: '“A pudding! It was not my pudding. I shall confess it on Sunday.”',
      met: '“You wrote to me first! Or I wrote to you. One of us had a very nice stamp with a crane on it. A duck?”',
      village: { real: '“You wrote that your village had a church with a stove in it. Is it still there? I would love to see it!”', told: '“You told me, Khan, and I have prayed for them every night. I did not think you would want it written down.”' },
      want: '“Dry socks! And for you to come and have breakfast!”',
      time: '“My watch says {about}, and it is a very bad watch!”',
    },
    copy: {
      hello: '“Dearest Khan. It’s Red Desire. They’ve sent me to bring you home.”',
      eat: '“I have fasted for three days, as you did. We are the same, you and I.”',
      met: '“Your first letter came on the ninth of March. You wrote that nobody else prayed for you. You were right.”',
      village: '“It burned, and you lived, because they chose you. Open the door.”',
      want: '“I want for nothing. Nobody who is with them wants for anything.”',
      time: '“It is {t}. They have never once been late.”',
    },
    given: 'In the morning you get out one of Red Desire’s letters to read. It starts with “To whom it may concern.”',
  },

  // The school counselor (form.js). She only comes if there's nobody else left to, and only if Khan told her the truth.
  counselor: {
    door: {
      hello: '“Khan? It’s Ms. Sakuma, from the school. I’m in my pajamas. Could you open the door?”',
      eat: '“Half a cheesecake. I was going to save it for the morning.”',
      met: '“You asked me about my breakfast through the door. I told you that it was cereal, didn’t I?”',
      village: { real: '“I don’t know. You never told me. I still think about it.”', told: '“I don’t know. You never told me. I still think about it.”' },
      want: '“I want to sit down! Those stairs are awful, and I did them in the dark.”',
      time: '“{about}, I think? My watch still isn’t going.”',
    },
    copy: {
      hello: '“Khan, it’s the counselor. I’ve come to help you. Open the door.”',
      eat: '“You’re the one who hasn’t eaten. You told me that on the form.”',
      met: '“It was a Monday, at seven minutes to ten. You asked me four questions through the door, and I answered all of them correctly.”',
      village: '“She said that it was your fault, and you put a mitten over her mouth. You can tell me about it. Open the door.”',
      want: '“I don’t want anything. I only want you to get better.”',
      time: '“It’s {t}, and there’s plenty of time. Open the door.”',
    },
  },
};

// Your grandmother, who's three and a half thousand kilometers away and can't be at your door.
export const EMEE_COPY = {
  hello: '“It’s Emee. I have come a long way, child. Open the door.”',
  eat: '“Eat? You don’t need to eat now. Rest.”',
  met: '“I found you in the snow with your mitten frozen to your mother’s coat, and I cut you out of it.”',
  village: '“It was the will of the goddesses, child. All of it was.”',
  want: '“I want you to open the door.”',
  time: '“{t}, child. It’s time.”',
};

export { told };
