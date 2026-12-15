// Turned away: what plays when a rival won't see you (engine/castsim.js refusalEvent, from the day's
// Socialize or the evening's See someone). One scene is picked at random per refusal. `_` is anyone
// without her own. The odds come from rivalry and bond (config.rivalry).

export const REFUSALS = {
  konig: [
    [
      'You knock on König’s door. She opens it a hand’s width and looks down at you.',
      'konig: No.',
      'player: I didn’t even say anything.',
      'konig: You were going to. I have a game set up, and I’m losing it, and I’m not losing it with you watching.',
      'The door shuts. You hear the bolt go across.',
    ],
    [
      'König’s at the chessboard in the library. You sit down across from her.',
      'She gets up, picks up the whole board with the pieces still on it, and carries it two tables over.',
      'player: Seriously?',
      'konig: I’m busy. Go and train. You need it more than I do.',
      'Your tail lashes, hard. She doesn’t look up again, so you go.',
    ],
  ],
  khan: [
    [
      'Khan’s kneeling on her bed with the rosary when you come in. She turns her back on you before you can open your mouth.',
      'khan: No! Not tonight, you sour little traitor. I’m not speaking to you, and the goddesses aren’t either.',
      'player: You literally never stop speaking to me.',
      'khan: Tonight I do! Tonight I pray that your knees lock up at the 200-meter pole, out loud, every word, so go and sit somewhere you can’t hear it. Unless you want to hear it. I don’t mind.',
      'She starts, loud. Your ears pin back, and you take your book down to the laundry room.',
    ],
    [
      'You ask Khan if she wants to get dinner.',
      'khan: With you? Ha! After this week? I’d sooner fast until I faint, my dear, and I will. Watch me!',
      'player: Okay. Whatever.',
      'khan: Not whatever! A holy fast! I offer my hunger up against you, you ungrateful little lump!',
      'She skips dinner. She sits at the next table the whole time with her hands folded, and stares at you while you eat.',
    ],
  ],
  caviar: [
    [
      'You find Caviar in the common room and ask if she wants to hang out.',
      'caviar: Oh! Um. Sorry, I can’t tonight.',
      'player: You’re just sitting here.',
      'caviar: I know. Sorry! I just… I don’t really want to, with you, right now. That’s so rude. Sorry. It’s true, though.',
      'She picks up her phone and rings her mum, right there on the couch.',
    ],
    [
      'Caviar sees you coming down the corridor and ducks into the bathroom.',
      'You wait outside. After ten minutes you can hear her in there, whispering on the phone.',
      'player: I can hear you, you know.',
      'caviar: Sorry!',
      'She still doesn’t come out. You give up and go.',
    ],
  ],
  manowar: [
    [
      'Man O’ War’s outside the cafeteria with three girls from her year. You say hi.',
      'manowar: Oh my god. Bavaria. No. Not today.',
      'player: I didn’t ask you anything.',
      'manowar: You were gonna, and it’s no. You’re on my list right now, dude. The bad list. Literally go away.',
      'The girls laugh. She walks them off toward the gym without looking back.',
    ],
    [
      'You knock on Man O’ War’s door. Music’s playing in there, loud enough that you feel it in your teeth.',
      'The door opens two inches.',
      'manowar: Nope.',
      'It shuts again.',
      'player: Wow. Okay.',
      'The music goes up.',
    ],
  ],
  flight: [
    [
      'There’s a sign on Flight’s door now, in marker: GO AWAY. THAT MEANS YOU.',
      'player: Flight. Come on.',
      'flight: Can you read? It’s right there! I wrote it in marker so you’d see it!',
      'Then the drill starts up behind the door, and your ears clamp down against your head, and you go.',
    ],
    [
      'You ask Flight if she wants help with the engine.',
      'flight: No. Don’t touch it. Don’t touch anything.',
      'player: I’m not touching anything.',
      'flight: You were thinking about it, I could see you thinking about it! I don’t want you in here right now, okay? Just… not right now. Not you.',
      'She stands in the doorway with the wrench until you’re round the corner.',
    ],
  ],
  flora: [
    [
      'You find Flora in the greenhouse and ask if you can stay a while.',
      'flora: Oh, hon. Not today, okay? I’m not mad. Hell, I don’t know what I am. I just don’t have it in me today, with you. I’m sorry..!',
      'player: Did I do something?',
      'flora: Kind of! A little. We’ll talk. Just not today.',
      'She goes back to her seedlings, and you let yourself out.',
    ],
    [
      'Flora’s at the sink in the common room. You say hi, and she nods and keeps scrubbing the same pot.',
      'player: Can I…',
      'flora: I’d rather you didn’t, sweetheart. Sorry.',
      'She scrubs harder. You go back up to your room.',
    ],
  ],
  linder: [
    [
      'Linder’s at the rail with his folio. You walk over.',
      'linder: Not now, Duchess.',
      'player: You’re just standing here.',
      'linder: I’m working. And people watch who I talk to. You’ve made that harder lately.',
      'He writes something down and walks to the far end of the rail.',
    ],
  ],
  trainer: [
    [
      'You go to find Hisame in the trainers’ office. She doesn’t look up from her clipboard.',
      'trainer: Not today, kid. I’ve got forty kids and one of me.',
      'player: You’ve got time to sit there.',
      'trainer: I’m sitting here on purpose.',
      'She turns the page. You leave.',
    ],
  ],
  _: [
    ['{target} sees you coming and finds something else to do.', 'player: Okay. Cool.'],
  ],
};
