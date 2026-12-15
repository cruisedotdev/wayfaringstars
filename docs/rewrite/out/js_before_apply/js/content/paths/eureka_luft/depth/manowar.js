// Depth-pass content: Man O' War. See ./index.js for the module shape and docs/CONTENT_GUIDE.md for the format.
//
// The boredom loop (flags from story.js):
//   mowNews    +1 each time Lüft wins (path hook). Her reach-out chance jumps while it's 1+.
//              Every invite/evening scene here resets it to 0 once she's heard the news.
//   mowBored   +1 when Lüft declines her invitation, or gives her nothing new. New things reset it.
//   mowDropped she stops reaching out. Set by luft.mow.drop (mowBored 3+, no news) or story.js.
//              Cleared by a graded win: luft.manowar.back (story.js), luft.mow.back.g1, luft.mow.back.late.
// New flags: mowGossip (count: times she's told people Lüft drinks), mowLossHelped (her crisis).
// She's in Japan through 2004 (US circuit after), so her triggers stop there.

const HERE = { calYear: { lte: 2004 } };
// The cafeteria, the middle table: Tracen during the Program (an expelled Lüft eats in Fuchu).
const TRACEN = { phase: 'program' };
// A win she hasn't heard about yet, recent enough to still be news.
const NEWS = { all: [{ flag: 'mowNews', gte: 1 }, { lastRace: { won: true, recent: 6 } }] };
const LOUD = { trait: 'hyperacusis' };
const HEARD = { flags: { mowNews: 0 } };
const FRESH = { flags: { mowNews: 0, mowBored: 0 } };
// Mail only while she still talks to you (unless it says otherwise).
const live = (w) => (w ? { all: [{ notFlag: 'mowDropped' }, w] } : { notFlag: 'mowDropped' });

// Carrying one of the rotating "something new" gifts?
const hasNew = (ctx) => Object.entries(ctx.game.state.inv || {}).some(([k, n]) => k.startsWith('newest:') && n > 0);
const giveNew = (ctx) => {
  const s = ctx.game.state;
  const k = Object.keys(s.inv || {}).find((x) => x.startsWith('newest:') && s.inv[x] > 0);
  if (!k) return [];
  s.inv[k] -= 1;
  if (!s.inv[k]) delete s.inv[k];
  (s.giftLog.manowar ||= []).push(k);
  return [{ text: '− Something new', tone: 'info' }];
};

const EVENTS = [
  // ───────────────────────── invitations ─────────────────────────
  {
    id: 'luft.mow.inv.table', pool: 'invite:manowar:table', once: false,
    title: 'MIDDLE TABLE', sub: 'Dinner', card: false,
    beats: [
      'Man O’ War has kept you a seat at the middle table. She makes the girl next to it shuffle along one.',
      { if: NEWS, then: [
        'manowar: SHE’S HERE. Okay, everybody, this is the girl who won the {race}. I knew her before. Tell them, Bavaria.',
        'Eight faces turn to you at once. Somebody drops her chopsticks on a tray.',
        { prompt: 'They’re waiting.', choice: [
          { text: 'Tell it straight: where you sat, when you went.', check: { stat: 'charisma', dc: 300 },
            pass: ['You keep it short. When you get to the last two hundred metres, the table goes quiet without anyone asking it to.', 'manowar: See? SEE? I told you she was interesting.', { do: { stats: { charisma: 5 }, m: { renown: 20 } } }],
            fail: ['You lose the thread at the far turn and say “and then I won” to fill the gap.', 'manowar: She’s modest. It’s a whole thing with her.', 'She tells the rest herself and gets most of it wrong. Nobody minds.', { do: { stats: { charisma: 2 } } }] },
          { text: 'Let her tell it.', do: { bond: { manowar: 3 } },
            then: ['Her version has a horsefly in it, and a heckler you don’t remember.', 'manowar: Right, Bavaria?', 'player: Right.'] },
          { text: '“Yeah. I was good.”', req: { meter: 'worth', gte: 30 }, lockText: 'Good? You? Don’t.', do: { bond: { manowar: 4 }, m: { worth: 1 } },
            then: ['manowar: Oh, she KNOWS. Look at her!', 'The table laughs, and for once you’re in on it.'] },
        ] },
      ], else: [{ if: { lastRace: { won: false, placeGte: 4, recent: 3 } }, then: [
        'manowar: Okay. Nobody bring up the {race}. We are not talking about the {race}.',
        'Then she talks about it for ten minutes. In her version somebody bumped you twice and the stewards were paid off.',
        'player: None of that happened.',
        'manowar: It’s a better story my way, babe.',
        { choice: [
          { text: 'Let her version stand.', do: { bond: { manowar: 2 }, m: { stress: -4 } } },
          { text: 'Tell the table you just weren’t fast enough.', req: { meter: 'worth', gte: 30 }, lockText: 'It’ll come out as “I’m shit.” Leave it.', do: { stats: { willpower: 4 }, flags: { mowBored: 0 } },
            then: ['manowar: Huh. Honest. That’s new.', 'She looks at you like a hobby she hasn’t tried yet.'] },
        ] },
      ], else: [
        'manowar: So? What’s new? Tell me something I don’t know.',
        { prompt: 'She’s waiting.', choice: [
          { text: 'Tell her a Königsstätten secret.', do: { bond: { manowar: 4 }, rivalry: { konig: 2 }, flags: { mowBored: 0 } },
            then: ['You tell her the house knights eat standing up, so they never get comfortable. She repeats it to the table before you finish the sentence.', 'Across the cafeteria, your sister’s head turns.'] },
          { text: 'Ask what’s new with her.', check: { stat: 'intelligence', dc: 280 },
            pass: ['Right question. Fencing, this week. She talks for forty minutes and decides you’re a great listener.', { do: { bond: { manowar: 3 }, flags: { mowBored: 0 } } }],
            fail: ['She tells you. You can’t think of one follow-up question.', 'manowar: Great talk, babe.', { do: { add: { mowBored: 1 } } }] },
          { text: 'Tell her the truth: nothing.', do: { add: { mowBored: 1 } },
            then: ['manowar: Nothing. Wow.', 'She turns to the girl on her other side mid-sentence, and she doesn’t turn back.'] },
        ] },
      ] }] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'luft.mow.inv.out', pool: 'invite:manowar:out', once: false, cooldown: 2,
    title: 'SOMEWHERE LOUD', card: false,
    beats: [
      { random: [
        ['A live house in Shimokitazawa with no sign on the door and a band nobody has heard of. Man O’ War gives that a month.'],
        ['A club under a pachinko parlour in Roppongi. The bouncer knows her name. She has been here once.'],
        ['A rock bar in Koenji where the band plays in the front window. She has been twice and calls it “my place.”'],
      ] },
      'You can feel the bass through your shoes from the street.',
      { if: LOUD, then: ['!! Someone opens the door, and the kick drum hits you in the chest.'] },
      { if: NEWS, then: ['manowar: This is for you, by the way. For the {race}. I told the guy on the door. He doesn’t care. I told him anyway.'] },
      { prompt: 'She’s already inside.', choice: [
        { text: 'Go in and stand it.', if: { not: { trait: 'silence' } }, do: { bond: { manowar: 4 }, m: { stress: 8, adaptation: 3 } },
          then: ['You last three songs against the back wall with your fingers in your ears.', 'manowar: (at your shoulder, screaming, delighted) ISN’T IT AWFUL? I LOVE IT.'] },
        // Deaf: the bass is the only part that gets through.
        { text: 'Go in and stand by the speakers.', if: { trait: 'silence' }, do: { bond: { manowar: 4 }, m: { stress: -2 } },
          then: ['You put your back against the speaker stack. The bass comes up through the floor into your knees, and it’s the first thing you’ve felt all week.', 'manowar: (mouthing it, huge) ARE YOU INSANE?', 'You nod.'] },
        { text: 'Wait on the street.',
          then: [{ random: [
            ['Twenty minutes later she comes out with two cans of melon soda.', 'manowar: They were boring. Let’s walk.', { do: { bond: { manowar: 2 }, m: { stress: -3 } } }],
            ['An hour goes by. You mail her that you’re going home. She replies at 3 a.m. with a photo of someone else’s shoes.', { do: { add: { mowBored: 1 } } }],
          ] }] },
        { text: 'Get a drink first. Then it won’t matter.', do: { m: { alcohol: 8, stress: -4 }, suspicion: { manowar: 1 } },
          then: ['Two beers at the bar, fast. After that it’s only loud.', 'manowar: Look at you! Bavaria parties!', 'She says it to everyone she knows, and she knows everyone.'] },
        { text: 'Tell her the noise hurts and you’re going home.', if: LOUD, req: { meter: 'worth', gte: 30 }, lockText: 'You’d rather bleed than be the boring one.', do: { bond: { manowar: 6 }, m: { stress: -4, worth: 1 }, flags: { mowBored: 0 } },
          then: ['manowar: Wait, like actually hurts? Physically?', 'player: Physically.', 'She looks at the door. Then at you.', 'manowar: Okay. Ramen. I know a place with the TV on mute.'] },
      ] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'luft.mow.inv.darkroom', pool: 'invite:manowar:new', once: true, priority: 1, when: { bond: 'manowar', gte: 15 },
    title: 'THE DARKROOM', sub: 'The photography club, after hours', card: false,
    beats: [
      'Man O’ War’s new thing is photography. She has talked her way into the club darkroom after hours, and talked you in behind her.',
      'manowar: It’s dark and nobody talks. I thought, Bavaria would love this. See? I pay attention.',
      'Under the red light the only sound is the timer. It smells of vinegar and old pennies, and it’s the quietest room you’ve been in since Ibaraki.',
      'She lasts eleven minutes before she starts talking. She whispers it, at least.',
      'manowar: (whispering) This one’s you. At the track. You didn’t see me.',
      'Your face comes up out of the white in the tray, mid-stride, jaw clenched. You didn’t know you looked like that.',
      { choice: [
        { text: 'Ask if you can keep it.', do: { bond: { manowar: 4 }, m: { worth: 1 } },
          then: ['manowar: Obviously. I’m kind of over photography anyway.'] },
        { text: 'Ask her to show you how.', do: { bond: { manowar: 3 }, stats: { intelligence: 4 }, m: { stress: -6 } },
          then: ['She shows you for half an hour, gets bored, and leaves you the key. You stay until midnight in the red dark with nobody talking.'] },
      ] },
      { do: FRESH, silent: true },
    ],
  },
  {
    id: 'luft.mow.inv.hobby', pool: 'invite:manowar:new', once: false, cooldown: 3,
    title: 'THE NEW THING', card: false,
    beats: [
      { random: [
        ['Bowling, in Ikebukuro. She bowls a strike, screams, bowls a gutter ball, screams louder, and by the sixth frame she’s decided bowling is “basically solved.”', { if: LOUD, then: ['!! Twenty lanes of pins go down like dropped cutlery.', { do: { m: { stress: 5, adaptation: 2 } } }] }],
        ['Tarot. She reads your cards on the floor of her room. You get the Tower, the Hermit and the Eight of Swords.', 'manowar: Okay, that’s bad, but in a hot way.', { do: { stats: { intelligence: 2 } } }],
        ['Roller skates, on the service road behind the track, after dark. She falls over eleven times and makes you count.', { do: { stats: { strength: 3 } } }],
        ['A shogi set she bought this morning. She doesn’t know how the pieces move. Neither do you. You make up rules together until two in the morning.', { do: { stats: { intelligence: 3 }, m: { stress: -4 } } }],
      ] },
      { if: NEWS, then: ['manowar: Also! The {race}! I forgot! Tell me the end. Slowly.', 'You tell her the end, slowly, and she makes you tell it again.'] },
      'By the end of the week she has a newer thing.',
      { do: FRESH, silent: true },
    ],
  },
  {
    id: 'luft.mow.inv.fringe', pool: 'invite:manowar:fringe', once: true,
    title: '10:52 P.M.', card: false,
    beats: [
      'Man O’ War opens her door holding kitchen scissors. She has cut her own fringe. It’s crooked by about a centimetre.',
      'manowar: Be honest. No. Don’t. Be honest.',
      { choice: [
        { text: '“It’s crooked.”', do: { bond: { manowar: 4 }, rivalry: { manowar: 2 } },
          then: ['She screams into a pillow and comes up laughing.', 'manowar: Fix it. You have steady hands. You’re German.', 'You fix it. Now it’s crooked the other way, and shorter.'] },
        { text: '“It looks great.”', kind: true, do: { bond: { manowar: 1 }, add: { mowBored: 1 } },
          then: ['manowar: Liar. You’re sweet. Liar.'] },
        { text: '“Everyone will have one by Friday.”', check: { stat: 'charisma', dc: 260 },
          pass: ['She looks in the mirror again, differently.', 'By Friday three girls at the middle table have crooked fringes.', { do: { bond: { manowar: 5 }, flags: { mowBored: 0 } } }],
          fail: ['manowar: Ugh. Then I have to grow it out.', { do: { bond: { manowar: 1 } } }] },
      ] },
      { do: HEARD, silent: true },
    ],
  },

  // ───────────────────────── evenings in her room ─────────────────────────
  {
    id: 'luft.mow.eve.box', pool: 'evening:manowar', once: true, priority: 2, when: { bond: 'manowar', gte: 20 },
    title: 'THE DONE BOX', card: false,
    beats: [
      'Man O’ War’s room looks like four people live in it and all of them gave up on something. There’s a fencing foil on the bed.',
      'By the door there’s a cardboard box with DONE on it in marker. The neck of a shamisen sticks out of the top, with two strings left.',
      'manowar: When I’m done with something it goes in there, and then the box goes to the charity shop.',
      'On top of the box there’s a purikura sticker of her and a girl you used to see at the middle table. Somebody has cut the other girl out with scissors.',
      { choice: [
        { text: '“Do people go in the box?”', do: { bond: { manowar: 3 }, stats: { intelligence: 3 } },
          then: ['manowar: Don’t be weird.', 'She takes the sticker off the box and puts it in a drawer. She doesn’t answer.'] },
        { text: 'Take the shamisen out of the box.', do: { bond: { manowar: 5 }, flags: { mowBored: 0 } },
          then: ['You’re terrible at it. She watches you be terrible for twenty minutes.', 'Then she takes it off you and tunes the two strings it has left. It doesn’t go back in the box.'] },
        { text: 'Ask her to keep you out of the box.', req: { meter: 'worth', gte: 30 }, lockText: 'Like you’re worth keeping. Please.', do: { bond: { manowar: 6 }, m: { worth: 2 } },
          then: ['manowar: You’re not a shamisen, Bavaria.'] },
      ] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'luft.mow.eve.phone', pool: 'evening:manowar', once: false, cooldown: 4, priority: 1,
    when: { all: [{ flag: 'mowBored', gte: 1 }, { flag: 'mowNews', lt: 1 }] },
    title: 'TYPING', card: false,
    beats: [
      'Man O’ War types on her keitai the whole time you’re there. Thumb, thumb, thumb.',
      { if: LOUD, then: ['!! Her keitai beeps on every key she presses.'] },
      'manowar: Mm-hm. Totally. Yeah.',
      { choice: [
        { text: 'Take the phone out of her hand.', check: { stat: 'charisma', dc: 320 },
          pass: ['She stares at you. Then she laughs so hard she has to lie down on the floor.', 'manowar: Nobody does that. Okay. You have my attention. Ten minutes.', { do: { bond: { manowar: 4 }, flags: { mowBored: 0 } } }],
          fail: ['manowar: Excuse me?', 'She takes it back and types harder.', { do: { rivalry: { manowar: 3 }, add: { mowBored: 1 } } }] },
        { text: 'Ask who she’s mailing.', do: { m: { stress: 2 } },
          then: ['manowar: A first-year. She’s from Hokkaido. She has a COW.', 'You have never once had a cow.'] },
        { text: 'Leave.', do: { add: { mowBored: 1 } },
          then: ['She waves without looking up.'] },
      ] },
    ],
  },
  {
    id: 'luft.mow.eve.konig', pool: 'evening:manowar', once: true, priority: 2, when: { all: [{ bond: 'manowar', gte: 15 }, { met: 'konig' }] },
    title: 'YOUR SISTER', card: false,
    beats: [
      'manowar: Okay. Your sister. Go.',
      'player: Go where?',
      'manowar: What’s she LIKE? She beat me by four lengths and said “good race” like a vending machine. I’ve been thinking about it for months.',
      { choice: [
        { text: 'Tell her König cried for an hour when her pony died.', do: { bond: { manowar: 6, konig: -4 }, rivalry: { konig: 4 }, flags: { mowBored: 0 } },
          then: ['manowar: SHUT UP. She had a PONY?', 'By dinner the middle table knows. By breakfast, so does König.'] },
        { text: 'Tell her König collects porcelain cats. She doesn’t.', check: { stat: 'intelligence', dc: 280 },
          pass: ['manowar: Porcelain. Cats.', 'Two weeks later someone leaves a porcelain cat outside König’s door. Then another. Then six.', { do: { bond: { manowar: 4 }, rivalry: { konig: 2 }, flags: { mowBored: 0 } } }],
          fail: ['You hesitate a second too long.', 'manowar: You made that up. Boo.', { do: { add: { mowBored: 1 } } }] },
        { text: '“She’s exactly like that. All the way down.”', do: { bond: { konig: 2 }, add: { mowBored: 1 } },
          then: ['manowar: That’s so boring. That can’t be true.', 'player: It isn’t.', 'She waits. You don’t give her anything else.'] },
      ] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'luft.mow.eve.monday', pool: 'evening:manowar', once: false, cooldown: 8, priority: 1,
    when: { any: [{ morning: 'hungover' }, { hangover: { gte: 1 } }] },
    title: 'LIKE A MONDAY', card: false,
    beats: [
      'Man O’ War looks at you one second longer than usual.',
      'manowar: Rough night? You look like a Monday.',
      { choice: [
        { text: 'Blame Khan’s drum.', check: { stat: 'charisma', dc: 250 },
          pass: ['manowar: Ugh, the drum. Poor baby.', 'She buys it. She buys you a melon bread, too.'],
          fail: ['manowar: The drum. Sure.', 'She doesn’t push. She remembers.', { do: { suspicion: { manowar: 1 } } }] },
        { text: 'Tell her the truth.', do: { bond: { manowar: 4 }, suspicion: { manowar: 1 } },
          then: ['manowar: Like a fun night or a bad night?', 'player: Like a Tuesday.', 'She doesn’t laugh. She talks about fencing for an hour, and for once she doesn’t make you talk back.'] },
      ] },
      { do: HEARD, silent: true },
    ],
  },

  // ───────────────────────── gifts ─────────────────────────
  {
    id: 'luft.mow.gift.new', pool: 'gift:manowar:love', once: false, cooldown: 3,
    title: 'SOMETHING NEW', card: false,
    beats: [
      'She has it out of your hands before you’ve finished holding it out.',
      'manowar: Oh my GOD. Where did you even... Nobody has this yet. NOBODY.',
      'The whole corridor has seen it before she remembers to say thank you. She says it twice, to make up.',
      { do: FRESH, silent: true },
    ],
  },
  {
    id: 'luft.mow.gift.repeat', pool: 'gift:manowar:repeat', once: false, cooldown: 2,
    title: 'AGAIN', card: false,
    beats: [
      'manowar: I have this.',
      'player: You have this.',
      'manowar: You gave me this. You literally already gave me this.',
      'It goes in the box by her door without being unwrapped.',
      { do: { add: { mowBored: 1 } }, silent: true },
    ],
  },

  // ───────────────────────── the boredom loop ─────────────────────────
  {
    id: 'luft.mow.drop', trigger: 'turn', once: false, cooldown: 8, priority: 25,
    when: { all: [{ flag: 'mowBored', gte: 3 }, { flag: 'mowNews', lt: 1 }, { notFlag: 'mowDropped' }, { seen: 'luft.y1.manowar' }, TRACEN] },
    title: 'WE’RE KIND OF FULL', sub: 'The cafeteria · lunch',
    beats: [
      'Your seat at the middle table has a first-year in it. She has a green streak in her hair, the way Man O’ War wore hers that first spring.',
      'Man O’ War sees you with your tray. She gives you the smile she gives waiters.',
      'manowar: Oh, hey, Bavaria! We’re kind of full today.',
      'Seven girls look down at their food at exactly the same moment.',
      { choice: [
        { text: 'Find a seat by the window.', do: { m: { stress: 3 } },
          then: ['The window table is quiet. That’s what you wanted when you got here.'] },
        { text: 'Ask her what you did.', req: { meter: 'worth', gte: 30 }, lockText: 'Walk over there, in front of all of them? No.', do: { stats: { willpower: 4 } },
          then: ['manowar: Did? Nothing. That’s kind of the thing, babe.', 'manowar: Win something. I’ll hear about it.'] },
        { text: '“Fuck your table.”', do: { rivalry: { manowar: 8 } },
          then: ['A first-year gasps. Man O’ War doesn’t.', 'For a second she looks interested again. Then she turns back to the girl from Hokkaido.'] },
      ] },
      { do: { flags: { mowDropped: true, mowBored: 0, mowNews: 0 }, bond: { manowar: -12 }, m: { stress: 5 } } },
    ],
  },
  {
    // A G1 brings her back in person. (A G2/G3 gets the mail in story.js: luft.manowar.back.)
    id: 'luft.mow.back.g1', trigger: 'race_after', once: false, priority: 36,
    when: { all: [{ flag: 'mowDropped' }, { lastRace: { won: true, grade: 'G1' } }, { here: 'manowar' }, HERE] },
    title: 'INTERESTING',
    beats: [
      'You’re still in your silks when somebody shoves through the crowd at the rail and grabs both your hands.',
      'manowar: THAT WAS INSANE. Did you SEE yourself?',
      { if: LOUD, then: ['!! She yells it ten centimetres from your ear.'] },
      'manowar: Lunch. Tomorrow. My table. I’m kicking the cow girl off.',
      { choice: [
        { text: 'Say yes.', do: { bond: { manowar: 4 } } },
        { text: 'Make her ask twice.', req: { meter: 'worth', gte: 30 }, lockText: 'Just say yes before she changes her mind.', do: { bond: { manowar: 4 }, rivalry: { manowar: 4 }, m: { worth: 1 } },
          then: ['manowar: ...Please? Oh my god. Please, okay? I said please. Are you happy?', 'player: Yes.'] },
        { text: '“Find someone else interesting.”', do: { rivalry: { manowar: 6 } },
          then: ['manowar: Ooh. That’s SO interesting. Lunch.'] },
      ] },
      { do: { flags: { mowDropped: false, mowBored: 0, mowNews: 0 }, bond: { manowar: 6 } } },
    ],
  },
  {
    // If another race_after scene took the slot, she still hears about it.
    id: 'luft.mow.back.late', trigger: 'turn', once: false, cooldown: 4, priority: 20,
    when: { all: [{ flag: 'mowDropped' }, { lastRace: { won: true, graded: true, recent: 1 } }, TRACEN] },
    title: 'NOON', card: false,
    beats: [
      'Your keitai buzzes at breakfast.',
      '~ “ok so i watched the {race}”',
      '~ “i was going to be cool about it. i’m not going to be cool about it”',
      '~ “MIDDLE TABLE. NOON. MOW”',
      { do: { flags: { mowDropped: false, mowBored: 0, mowNews: 0 }, bond: { manowar: 5 } } },
    ],
  },
  {
    // News goes stale: she heard about the win from someone else.
    id: 'luft.mow.stale', trigger: 'turn', once: false, cooldown: 8, chance: 0.4,
    when: { all: [{ flag: 'mowNews', gte: 1 }, { notFlag: 'mowDropped' }, { met: 'manowar' }, { lastRace: { won: true } }, { not: { lastRace: { recent: 4 } } }, HERE] },
    title: 'SECONDHAND', card: false,
    beats: [
      'Your keitai buzzes. Man O’ War, at 1 a.m.',
      '~ “so CAVIAR told me about the {race}. caviar!! like two months later”',
      '~ “you didn’t even tell me”',
      '~ “whatever. congrats or whatever”',
      { do: { flags: { mowNews: 0 }, add: { mowBored: 1 } }, silent: true },
    ],
  },

  // ───────────────────────── she noticed: the gossip ─────────────────────────
  {
    id: 'luft.mow.gossip', trigger: 'turn', once: false, cooldown: 10, priority: 30,
    when: { all: [{ suspicion: 'manowar', gte: 2 }, { met: 'manowar' }, TRACEN] },
    title: 'THE EAR GIRL DRINKS', sub: 'The cafeteria',
    beats: [
      'Two first-years stop talking when you put your tray down. One of them mouths something to the other.',
      { if: { trait: 'silence' },
        then: ['You can’t hear a word of it any more. “Drinks” is an easy word to read on a mouth, though.'],
        else: [
          'You’ve been able to hear a whisper across a room since the stairs.',
          '~ “...the ear girl. Man O’ War says she drinks. Like, drinks drinks. Every night.”',
        ] },
      'At the middle table, Man O’ War is holding an imaginary can in both hands, very carefully, the way you hold one. The table is crying with laughter.',
      { prompt: 'What do you do?', choice: [
        { text: 'Walk over and tell her to drop it.', check: { stat: 'charisma', dc: 320 },
          pass: ['manowar: Whoa. Okay! Okay.', 'She turns to the table. “I’m joking. She drinks milk. She grew up on a farm.”', 'By dinner the story is that you grew up on a farm.', { do: { m: { standing: -1 } } }],
          fail: ['manowar: Babe, it’s not a secret if the whole bar saw you.', 'The table laughs again. At you, this time, to your face.', { do: { m: { standing: -3, stress: 4 }, rivalry: { manowar: 4 } } }] },
        { text: 'Give her the new thing in your bag and ask her to drop it.', if: { fn: hasNew }, do: { fn: giveNew, bond: { manowar: 4 }, m: { standing: -1 }, flags: { mowBored: 0 } },
          then: ['manowar: Is this a BRIBE? Oh my god. I love bribes.', 'By dinner the whole table is talking about the new thing.'] },
        { text: 'Take her somewhere new, your treat, and ask her to drop it.', req: { money: { gte: 12000 } }, lockText: 'With what money?', do: { m: { money: -12000, standing: -1 }, bond: { manowar: 3 }, flags: { mowBored: 0 } },
          then: ['You take her to the new tapioca place in Harajuku before anyone else at Tracen has found it.', 'She talks about it for a week. She doesn’t talk about you.'] },
        { text: 'Tell her it was a one-off. A bet with Khan.',
          then: [{ if: { lied: 'manowar' }, then: [
            'manowar: That’s what you said last time, babe.',
            'She says it at her normal volume, which for her is a broadcast.',
            { do: { m: { standing: -4, stress: 4 }, bond: { manowar: -3 } } },
          ], else: [
            'You tell her you lost a bet with Khan, and you hate beer, and Khan made you drink it anyway.',
            'manowar: Oh my god. Your ROOMMATE?',
            'By dinner the story is about Khan.',
            { do: { lied: 'manowar', m: { standing: -1 }, rivalry: { khan: 2 } } },
          ] }] },
        { text: 'Let it go.', do: { m: { standing: -3, stress: 3, worth: -1 } },
          then: ['You eat your rice. They watch you eat your rice.'] },
        { text: 'Tell her the truth: it’s the only thing that turns the noise down.', req: { meter: 'worth', gte: 30 }, lockText: 'You’d rather they think you’re a drunk than know why.', do: { bond: { manowar: 5 }, m: { standing: -1, worth: 1 } },
          then: ['Man O’ War puts the imaginary can down.', 'manowar: ...Oh.', 'manowar: Okay. I didn’t... Okay.', 'She drops it. A week later one of her girls tries the impression, and that girl stops being one of her girls.'] },
      ] },
      { do: { suspicion: { manowar: -10 }, add: { mowGossip: 1 } }, silent: true },
    ],
  },

  // ───────────────────────── her crisis: off the board ─────────────────────────
  {
    id: 'luft.mow.crisis',
    title: 'OFF THE BOARD', sub: 'The dirt track, after dark',
    beats: [
      (ctx) => {
        const s = ctx.game.state;
        const r = (s.lastCastResults || []).find((x) => x.id === 'manowar' && x.grade === 'G1');
        if (!r) return ['Man O’ War finished off the board in a G1. Page six of the racing paper.'];
        const mine = s.career.races.at(-1);
        const photo = mine && mine.raceId === r.raceId && mine.place === 1 ? 'under a photo of you' : 'under a photo of somebody else';
        return [`Man O’ War finished ${r.place}th in the ${r.race}. Page six of the racing paper, ${photo}.`];
      },
      'The middle table is full at dinner, and she isn’t at it. They’re talking about her in a voice she wouldn’t like.',
      'You find her on the dirt track after dark, running the back straight alone, no stopwatch, nobody on the rail.',
      'manowar: Don’t. I know. I watched it back.',
      'manowar: You know what they said at the table? “She’s kind of over.” Like a song.',
      'manowar: I drop people when they get boring. What happens when it’s me?',
      { prompt: 'She’s waiting for you to say something interesting.', choice: [
        { text: 'Tell her the race was boring. She isn’t.', check: { stat: 'charisma', dc: 300 },
          pass: ['She laughs, wetly, and wipes her face on her sleeve.', 'manowar: That’s so mean. Say it again.', { do: { bond: { manowar: 6 }, castMood: { manowar: 2 } } }],
          fail: ['It comes out like something printed inside a card.', 'manowar: Yeah. Thanks.', { do: { bond: { manowar: 2 } } }] },
        { text: 'Run the back straight with her. Don’t talk.', do: { bond: { manowar: 5 }, stats: { stamina: 3 }, castStress: { manowar: -15 } },
          then: ['Four laps. She tries to talk on the second and gives up.', 'On the fourth she beats you by a length and throws both arms up for nobody.'] },
        { text: 'Tell her you’ve been the boring one your whole life, and you’re still here.', req: { meter: 'worth', gte: 30 }, lockText: 'You? Proof of what?', do: { bond: { manowar: 8 }, m: { worth: 2 }, castMood: { manowar: 2 } },
          then: ['She stops.', 'manowar: That’s the saddest thing anyone’s ever said to me.', 'manowar: It helped, though. Don’t tell anyone it helped.'] },
      ] },
      'At lunch the next day she’s back at the middle table, louder than ever. Your seat is free.',
      { do: { flags: { mowLossHelped: true, mowBored: 0, mowNews: 0 }, castStress: { manowar: -10 } }, silent: true },
    ],
  },
  {
    id: 'luft.mow.crisis.missed',
    title: 'NAIL SCISSORS', card: false,
    beats: [
      { if: { trait: 'silence' },
        then: ['You find out a week late. People have stopped lowering their voices around you, and they’ve stopped telling you things too.'],
        else: ['You hear about it at the window table, from two first-years who don’t know you can hear them. You can always hear them.'] },
      'Man O’ War finished off the board in a G1. She hasn’t been to the middle table since. Somebody saw her in the second-floor bathroom cutting her hair short with nail scissors.',
      'On Monday she’s back, laughing louder than anyone. Half the faces around her are new.',
      '~ She didn’t mail you. You didn’t mail her.',
      { do: { castMood: { manowar: -1 }, m: { stress: 2 } }, silent: true },
    ],
  },
];

export default {
  events: EVENTS,

  castLife: {
    manowar: {
      invites: [
        { kind: 'table', when: TRACEN, text: 'Man O’ War waves you over at dinner with both arms, the whole cafeteria watching. Your tray is already at the middle table.' },
        { kind: 'table', when: TRACEN, text: 'A mail from Man O’ War: “middle table tonight. i need someone who doesn’t laugh at everything. MOW”' },
        { kind: 'table', when: { all: [TRACEN, NEWS] }, weight: 25, text: 'A mail from Man O’ War: “MIDDLE TABLE. 7PM. you’re telling everyone about the {race} and you’re doing it properly this time!!”' },
        { kind: 'table', when: { all: [TRACEN, { flag: 'mowNews', gte: 1 }] }, weight: 20, text: 'Man O’ War stands on a bench in the cafeteria and points at you. “DINNER. MY TABLE. WINNER.” Somebody claps.' },
        { kind: 'out', text: 'Man O’ War leans into your doorway in a leather jacket. She wants you out tonight. Somewhere loud, she says, as if that’s a selling point.' },
        { kind: 'out', when: { flag: 'mowNews', gte: 1 }, text: 'A mail from Man O’ War: “we are CELEBRATING. tonight. 9. wear something not grey!!”' },
        { kind: 'new', text: 'Man O’ War has a new thing, and she needs a witness. Tonight, 8 p.m. Bring nothing.' },
        { kind: 'new', text: 'A note under your door in purple gel pen: “NEW THING. tell no one. 8pm. MOW”' },
        { kind: 'fringe', weight: 6, when: { notSeen: 'luft.mow.inv.fringe' }, text: 'A mail from Man O’ War at 10:52 p.m.: “emergency. bring scissors. no wait don’t bring scissors. come anyway”' },
      ],
      mail: [
        { id: 'mow.bath', when: live(), text: ['oh my GOD', 'caviar got asked for an autograph in the BATH HOUSE', 'she hid in the cold plunge for ten minutes!! she’s fine. she’s blue'] },
        { id: 'mow.konig', when: live(), text: ['your sister walked into the cafeteria and my whole table stopped talking', 'like a nature documentary!!', 'is she that tall on purpose'] },
        { id: 'mow.flight', when: live(), text: ['flight told a first year her stride was “aerodynamically embarrassing”', 'the girl CRIED', 'i think i love flight'] },
        { id: 'mow.calligraphy', when: live(), text: ['new thing: calligraphy', 'i wrote your name!!', 'it looks like a fence. sorry'] },
        { id: 'mow.khan', when: live({ met: 'khan' }), text: ['your roommate prayed at the vending machine for TEN MINUTES', 'it was out of order', 'it works now. i’m scared'] },
        { id: 'mow.opera', when: live(), once: true, text: ['T.M. OPERA O CAME INTO THE CAFETERIA', 'nobody sat at my table. NOBODY. they all went to look at her', 'i’m not even mad. ok i’m mad'] },
        { id: 'mow.crepe', when: live(), text: 'found a better crêpe stand than the new one. the new one is OVER. tell everyone!!' },
        { id: 'mow.flora', when: live({ all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] }), text: ['asked flora for a perfume nobody else has', 'she said “that’s every perfume, sweetheart”', 'don’t get it. love her'] },
        { id: 'mow.news1', when: live({ flag: 'mowNews', gte: 1 }), weight: 30, text: ['everyone at my table is talking about you!!', 'i told them i knew you first', 'which is TRUE. come to lunch'] },
        { id: 'mow.news2', when: live({ all: [{ flag: 'mowNews', gte: 1 }, { lastRace: { won: true, recent: 4 } }] }), weight: 30, text: ['the {race}!!!!', 'i watched it in the common room and screamed and khan screamed back', 'we’re friends now, me and khan. this is your fault'] },
        { id: 'mow.g1', when: live({ wins: 'G1', gte: 1 }), text: ['people keep asking me what you’re like', 'i say “mean, and she eats rice like it owes her money”', 'they think i’m joking!!'] },
        { id: 'mow.bored', when: live({ all: [{ flag: 'mowBored', gte: 2 }, { flag: 'mowNews', lt: 1 }] }), text: ['hey', 'are you doing anything this weekend or is it the track again', 'lol'] },
        { id: 'mow.bar', when: live({ suspicion: 'manowar', gte: 1 }), text: ['saw you coming out of that bar in fuchu', 'no judgement!!', 'ok a little judgement'] },
        { id: 'mow.won', when: live({ castRace: { id: 'manowar', won: true } }), weight: 40, cooldown: 2, text: ['I WON', 'tell me you saw. tell me you SAW', 'party at my table. you’re invited. you’re always invited (unless you get boring)'] },
        { id: 'mow.wrong', when: { flag: 'mowDropped' }, weight: 40, text: 'sorry wrong person!!' },
      ],
      goals: [
        { text: 'Get the whole cafeteria doing something she started.' },
        { text: 'Beat König at anything. Arm-wrestling counts.' },
        { text: 'Find a hobby that lasts longer than a week.' },
        { text: 'Someone new for the middle table.' },
        { when: { all: [{ calYear: 2003 }, { month: [1, 2] }] }, text: 'The February Stakes. A mile on dirt, her kind of race.' },
        { when: { all: [{ calYear: { in: [2003, 2004] } }, { month: [5, 6] }] }, text: 'The Yasuda Kinen.' },
        { when: { all: [{ calYear: { in: [2003, 2004] } }, { month: [10, 11] }] }, text: 'The Tenno Sho in autumn, in front of the biggest crowd of the year.' },
        { when: { all: [{ calYear: { in: [2002, 2003] } }, { month: 11 }] }, text: 'The Japan Cup Dirt, by more than four lengths.' },
        { when: { castMood: 'manowar', lte: -1 }, text: 'Be seen laughing.' },
        { when: { flag: 'mowDropped' }, text: 'Someone more interesting than the last one.' },
      ],
      lines: {
        see: {
          caviar: [
            '{a} adopted {b} for a week and taught her to wave at cameras. {b} hid behind a pillar.',
            '{a} dragged {b} into a purikura booth. {b} has her eyes shut in every frame.',
          ],
          konig: [
            '{a} challenged {b} to an arm-wrestle at the middle table. {b} looked at the hand until it went away.',
            '{a} sat at {b}’s table without asking. {b} kept eating. Twenty minutes, a record.',
          ],
          flight: [
            '{a} and {b} had a shouting match about whether planes are cool. They both said yes. It still took an hour.',
            '{a} paid {b} to build her a remote-control car. She was bored of it before the paint dried.',
          ],
          khan: [
            '{a} tried to start a chant during {b}’s prayers. {b} out-shouted her.',
            '{a} dropped {b} from the middle table. {b} didn’t notice for a week.',
          ],
          flora: ['{a} asked {b} for a perfume nobody else has. {b} is still working on it.'],
          _: [
            '{a} collected someone new at dinner.',
            '{a} stopped talking to a girl at her table. Nobody knows why, including the girl.',
          ],
        },
        train: ['{a} ran sprints with half her table watching.', '{a} trained on the dirt until dark, shouting at herself.'],
        rest: ['{a} spent a day in bed with a new magazine, and the next day with a newer one.'],
        out: ['{a} found a new crêpe stand in Harajuku. She already hates it.', '{a} took six girls bowling in Ikebukuro and got banned from lane nine.'],
      },
    },
  },

  // Man O' War loves whatever's newest and is bored by repeats (GIFT_PREFS.repeatBored). No item lines
  // for her on purpose: item lines would override the repeat tier.
  giftLines: {
    manowar: {
      love: [
        '{who} holds it up to the light. “Nobody has this yet. NOBODY.” She shows the whole table before she remembers to say thank you.',
        '{who} turns it over twice and gasps like someone in a commercial. By lunch three girls want to know where you got it.',
      ],
      like: [
        '{who} says “cute!” and means it for about a day.',
        '{who} puts it on her desk, next to six other cute things.',
      ],
      neutral: ['{who} says “aw, thanks, babe,” already looking at something else.'],
      dislike: [
        '{who} holds it away from her like it smells. “This is a grandma present. Babe.”',
        '{who} says thank you in the voice she uses for teachers.',
      ],
      repeat: [
        '{who} turns it over. “I have this. You gave me this.” She leaves it on the table when she goes.',
        '{who} looks at it, then at you, for a long time. “Again?”',
      ],
    },
  },

  chatter: {
    manowar: [
      'Man O’ War teaches you a handshake with eleven steps. A week later she has a new one, and you’re the only one who remembers the old.',
      'At lunch, Man O’ War rates everyone who walks in out of ten. Your sister gets “a one, but a scary one.”',
      'Palm reading, since Tuesday. Man O’ War says you’ll meet a tall stranger, and laughs for a long time.',
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Man O’ War stands on a chair at the middle table and makes everyone clap for your {race}. You want the floor to open. It doesn’t, and the clapping goes on.' },
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Man O’ War has cut your result out of the racing paper and taped it inside her locker, between a sumo wrestler and a boy band.' },
      { when: { lastRace: { won: false, placeGte: 4, recent: 2 } }, text: 'Man O’ War asks how the race went. You tell her. She’s watching the door before you finish.' },
      { when: { wins: 'graded', gte: 3 }, text: 'Man O’ War introduces you to some first-years as “my friend who wins things.” You’ve never heard her call anyone a friend.' },
      { when: { flag: 'mowBored', gte: 2 }, text: 'Man O’ War yawns while you’re talking. She doesn’t cover it.' },
      { when: { flag: 'mowLossHelped' }, text: 'Man O’ War keeps your seat at the middle table even on days you don’t come. A first-year tries to sit in it once.' },
      { when: { suspicion: 'manowar', gte: 1 }, text: 'Man O’ War pushes a glass of water across the table at lunch without a word. Then she tells a story about a girl back home who “partied.”' },
    ],
  },

  crises: [
    {
      id: 'mow_loss', cast: 'manowar', turns: 2,
      // Off the board in a G1: sixth or worse any time, or fourth or worse once she's established here.
      when: { all: [{ met: 'manowar' }, TRACEN, { any: [
        { castRace: { id: 'manowar', grade: 'G1', placeGte: 6 } },
        { all: [{ calYear: { gte: 2003 } }, { castRace: { id: 'manowar', grade: 'G1', placeGte: 4 } }] },
      ] }] },
      need: { all: [{ bond: 'manowar', gte: 35 }, { notFlag: 'mowDropped' }] },
      event: 'luft.mow.crisis',
      missed: 'luft.mow.crisis.missed',
    },
  ],

  diary: [
    { id: 'mow.dropped', when: { flag: 'mowDropped' }, priority: 3, cooldown: 60, text: ['Man O’ War gave my seat to a girl from Hokkaido who has a cow. I didn’t even like the seat. I keep thinking about the seat.', 'Window table again. Nobody asked me a single thing all lunch. I used to pray for that.'] },
    { id: 'mow.gossip', when: { flag: 'mowGossip', gte: 1 }, priority: 3, once: true, text: 'Half of Tracen thinks I drink now. Which, fine, I do, but they got it from Man O’ War holding an invisible can in both hands at the middle table, and the worst part is it was a good impression. That’s exactly how I hold it.' },
    { id: 'mow.box', when: { seen: 'luft.mow.eve.box' }, priority: 2, once: true, text: 'Man O’ War keeps a box by her door for things she’s done with, and on top there’s a purikura sticker with some girl cut out of it, neatly, with scissors. I don’t want to go in the box. That’s a stupid thing to write down. I don’t want to go in the box.' },
  ],

  voice: [
    { after: ['manowar'], when: { meter: 'worth', lt: 30 }, text: 'She’s already looking at the door.' },
    { after: ['manowar'], text: 'Say something interesting. Quickly.' },
  ],
};
