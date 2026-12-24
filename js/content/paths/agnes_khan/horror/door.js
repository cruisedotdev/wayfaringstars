// The last night, when she opens the door and it's really her (act3.js): the first thing each of them does.
const AT_DOOR = {
  luft: [
    'It’s Lüft. She’s soaked, and she’s got half a curry bread in her hand.',
    'luft: Oh, thank fuck.',
    'She doesn’t come in. She gets hold of the front of your shirt with her other hand, and she holds on to it so hard that a button comes off.',
    'luft: Shoes. Where are your shoes? We’re going. I’ll carry you, I don’t care.',
  ],
  zange: [
    'It’s Zange. One of her shoes has come open at the front, and her toes are sticking out in the snow.',
    'zange: You open it!',
    'player: I opened it.',
    'She puts both arms around you, very carefully, like she’s seen other people do it and she’s checking if she’s got it right. Then she doesn’t let go.',
  ],
  flight: [
    'It’s Flight, in her pajamas and one glove, holding up a flashlight with a crank on it and winding it as hard as she can.',
    'flight: That took you FOREVER!',
    'She’s crying so hard that she can’t see you. She hits you on the arm, and then she takes hold of it and doesn’t give it back.',
    'flight: Come on. Come on! This thing’s about to run out!',
  ],
  flora: [
    'It’s Flora. There’s snow all over her hair and her hands are bright red.',
    'flora: Hi! Hi. Hi, Khan.',
    'She says it as if you’ve come round for tea. Then her face goes, and she pulls you in under her coat with her, and does the buttons up around the both of you.',
    'flora: I’ve got you. I’ve got you, okay? You’re so cold!',
  ],
  caviar: [
    'It’s Caviar. She walked all the way down that corridor in the dark with her eyes shut, and she’s still got them shut.',
    'caviar: Is it you? Say something so I know it’s you!',
    'player: Your blue towel is under my bed.',
    'caviar: I KNEW it!!',
    'She finds your hand without looking and squeezes it until it hurts.',
  ],
  reddesire: [
    'It’s Red Desire. Her good shoes are ruined, and she’s brought a loaf of bread wrapped up in a scarf.',
    'reddesire: Dearest Khan. You look terrible!',
    'player: It’s a trial.',
    'reddesire: No. I don’t think that it is one. I think that you’re ill, and I’ve come to take you to the doctor.',
    'She’s never said anything to you without putting the goddesses in it before.',
  ],
  counselor: [
    'It’s Ms. Sakuma. She’s got her coat on over her pajamas, and she’s holding on to the wall, because of her hip.',
    'counselor: I said that I’d come, didn’t I?',
    'player: You’re in your pajamas.',
    'counselor: I am. I’ve also got a taxi downstairs, and I came out without my purse. Have you got any money?',
    'You’ve got four hundred yen. She puts her arm around you and says that it’ll do.',
  ],
};
export const willingly = (id, name) => AT_DOOR[id] || [`It’s ${name}.`];
// What Khan calls them, without the family name.
const CALLED = { luft: 'Lüft', zange: 'Zange', flight: 'Flight', flora: 'Flora', caviar: 'Caviar', reddesire: 'Red Desire', counselor: 'Ms. Sakuma' };
export const called = (game, id) => CALLED[id] || game.name(id);
