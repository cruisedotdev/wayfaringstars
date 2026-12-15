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
      'Man O’ War has saved you a seat at the middle table, the long one in the center of the cafeteria where she eats with her crowd. She makes the girl in it shuffle down one.',
      { if: NEWS, then: [
        'manowar: SHE’S HERE! Okay, everybody shut up. This is the girl who won the {race}. I knew her before! I’m basically her founding father! Tell them, Bavaria.',
        'player: Wow. Thanks, dude.',
        'Eight faces turn to you at once. Somebody drops her chopsticks on a tray.',
        { prompt: 'They’re waiting.', choice: [
          { text: 'Tell it straight: where you sat in the pack, when you went.', check: { stat: 'charisma', dc: 300 },
            pass: ['You keep it short. When you get to the last 200 meters, the whole table goes quiet.', 'manowar: See? SEE? I told you she was interesting! I don’t pick boring people. It’s, like, a gift I have.', { do: { stats: { charisma: 5 }, m: { renown: 20 } } }],
            fail: ['You lose the thread at the far turn and say “and then I won” to fill the gap.', 'manowar: She’s modest. It’s a whole thing with her. It’s very European.', 'She tells the rest herself, standing up, and gets most of it wrong. Nobody minds.', { do: { stats: { charisma: 2 } } }] },
          { text: 'Let her tell it.', do: { bond: { manowar: 3 } },
            then: ['Her version has a wasp in it, and a heckler you don’t remember.', 'manowar: Right, Bavaria?', 'player: Uh. Right.'] },
          { text: '“Yeah. I was good.”', req: { meter: 'worth', gte: 30 }, lockText: 'Good? You? Don’t.', do: { bond: { manowar: 4 }, m: { worth: 1 } },
            then: ['manowar: Oh, she KNOWS! Look at her! Look at that smug little European face, I love it!', 'The table laughs, and for once you’re in on it.'] },
        ] },
      ], else: [{ if: { lastRace: { won: false, placeGte: 4, recent: 3 } }, then: [
        'manowar: Okay. Nobody bring up the {race}. We are NOT talking about the {race}.',
        'Then she talks about it for ten minutes straight. In her version somebody bumped you twice on the far turn, and the stewards were paid off by a man in sunglasses.',
        'player: None of that happened.',
        'manowar: It’s a better story my way, babe! Your way you just lose.',
        { choice: [
          { text: 'Let her version stand.', do: { bond: { manowar: 2 }, m: { stress: -4 } } },
          { text: 'Tell the table you just weren’t fast enough.', req: { meter: 'worth', gte: 30 }, lockText: 'It’ll come out as “I’m shit.” Leave it.', do: { stats: { willpower: 4 }, flags: { mowBored: 0 } },
            then: ['manowar: Huh. Honest! That’s new.', 'She actually looks interested in you.'] },
        ] },
      ], else: [
        'manowar: So? What’s new? Tell me something I don’t know. Anything! I’m dying here, Bavaria.',
        { prompt: 'She’s waiting.', choice: [
          { text: 'Tell her a Königsstätten secret.', do: { bond: { manowar: 4 }, rivalry: { konig: 2 }, flags: { mowBored: 0 } },
            then: ['You tell her the knights back home, the house’s senior racers, eat standing up so they never get comfortable. She tells the whole table before you’ve finished the sentence.', 'Across the cafeteria, your sister turns her head, slowly. Oh, shit.'] },
          { text: 'Ask what’s new with her.', check: { stat: 'intelligence', dc: 280 },
            pass: ['Right question. Fencing, this week. She talks for forty minutes, stabbing the air with a chopstick, and decides you’re a great listener.', { do: { bond: { manowar: 3 }, flags: { mowBored: 0 } } }],
            fail: ['She tells you. You can’t think of one follow-up question.', 'player: Cool. Fencing.', 'manowar: Great talk, dude. Wow. I’m gonna go find somebody who says more than two words at a time.', { do: { add: { mowBored: 1 } } }] },
          { text: 'Tell her the truth: nothing.', do: { add: { mowBored: 1 } },
            then: ['player: Nothing. I trained. I slept.', 'manowar: Nothing? Wow. That’s so sad.', 'She turns to the girl on her other side mid-sentence, and she doesn’t turn back.'] },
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
        ['Man O’ War takes you to a live house in Shimokitazawa, a basement club where bands play to forty people.'],
        ['Man O’ War takes you to a club under a pachinko parlor in Roppongi. The bouncer knows her name, and she’s only been here once.'],
        ['Man O’ War takes you to a rock bar in Koenji where the band plays in the front window, facing the street. She’s been twice and already calls it “my place.”'],
      ] },
      'You can feel the bass through your shoes from the street.',
      { if: LOUD, then: ['!! Someone opens the door, and the kick drum hits you in the chest.'] },
      { if: NEWS, then: ['manowar: This is for you, by the way! For the {race}! I told the guy on the door. He doesn’t care. I told him anyway!'] },
      { prompt: 'She’s already inside.', choice: [
        { text: 'Go in and stand it.', if: { not: { trait: 'silence' } }, do: { bond: { manowar: 4 }, m: { stress: 8, adaptation: 3 } },
          then: ['You last three songs against the back wall with your fingers jammed in your ears, and every snare hit still gets into your back teeth.', 'manowar: (at your shoulder, screaming, delighted) ISN’T IT AWFUL? I LOVE IT! I LOVE IT SO MUCH!', 'player: What?'] },
        // Deaf: the bass is the only part that gets through.
        { text: 'Go in and stand by the speakers.', if: { trait: 'silence' }, do: { bond: { manowar: 4 }, m: { stress: -2 } },
          then: ['You put your back flat against the speaker stack. The bass comes up through the floor into your knees and ribs, and it’s the first thing you’ve felt all week.', 'manowar: (mouthing it, huge) ARE YOU INSANE?', 'You nod.'] },
        { text: 'Wait on the street.',
          then: [{ random: [
            ['Twenty minutes later she comes out with two cans of melon soda from the machine by the door.', 'manowar: They were boring. The singer had a goatee! Let’s walk.', { do: { bond: { manowar: 2 }, m: { stress: -3 } } }],
            ['An hour goes by. You mail her that you’re going home. She doesn’t reply until 3 a.m., and all it says is “ok.”', { do: { add: { mowBored: 1 } } }],
          ] }] },
        { text: 'Get a drink first. Then it won’t matter.', do: { m: { alcohol: 8, stress: -4 }, suspicion: { manowar: 1 } },
          then: ['Two beers at the bar, fast, one after the other. After that it’s only loud.', 'manowar: Look at you! Bavaria parties! Who knew? Nobody knew!', 'She tells everyone at the bar.'] },
        { text: 'Tell her the noise hurts and you’re going home.', if: LOUD, req: { meter: 'worth', gte: 30 }, lockText: 'You’d rather bleed than be the boring one.', do: { bond: { manowar: 6 }, m: { stress: -4, worth: 1 }, flags: { mowBored: 0 } },
          then: ['manowar: Wait. Like it actually hurts? Like, physically?', 'player: Physically.', 'She looks at the door, then at you, and it takes her a little longer to decide than you’d like.', 'manowar: Okay. Fine! There’s a ramen place by the station where the TV’s always on mute. It’s the least flashy place in Tokyo. You’ll love it. Come on.'] },
      ] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'luft.mow.inv.darkroom', pool: 'invite:manowar:new', once: true, priority: 1, when: { bond: 'manowar', gte: 15 },
    title: 'THE DARKROOM', sub: 'The photography club, after hours', card: false,
    beats: [
      'Man O’ War’s new thing is photography. She’s talked her way into the club darkroom after hours, past a second-year club president who looked about ready to cry, and talked you in right behind her.',
      'manowar: It’s dark and nobody talks. And I thought, Bavaria would LOVE this! See? I pay attention. I’m very perspicuous. Nobody ever gives me credit.',
      'Under the red safelight the only sound is the timer. It smells of vinegar from the trays, and it’s the quietest room you’ve been in since your grandparents’ house in Ibaraki.',
      'She lasts eleven minutes before she starts talking. She whispers it, at least.',
      'manowar: (whispering) This one’s you. At the track. You didn’t see me. I was up a tree.',
      'Your face comes up out of the white paper in the tray, mid-stride, jaw clenched, ears pinned flat. You didn’t know you looked like that.',
      'player: When did you take this?',
      'manowar: (whispering) Tuesday! You look AMAZING. Like you’d kill somebody for it..!',
      { choice: [
        { text: 'Ask if you can keep it.', do: { bond: { manowar: 4 }, m: { worth: 1 } },
          then: ['manowar: Obviously! It’s yours. I’m kind of over photography anyway. It’s all chemicals and waiting.'] },
        { text: 'Ask her to show you how.', do: { bond: { manowar: 3 }, stats: { intelligence: 4 }, m: { stress: -6 } },
          then: ['She shows you for half an hour, gets bored, and leaves you the key. You stay until midnight in the red dark with nobody talking, and it’s the best night you’ve had at Tracen.'] },
      ] },
      { do: FRESH, silent: true },
    ],
  },
  {
    id: 'luft.mow.inv.hobby', pool: 'invite:manowar:new', once: false, cooldown: 3,
    title: 'THE NEW THING', card: false,
    beats: [
      { random: [
        ['Bowling, in Ikebukuro. She bowls a strike and screams, bowls a gutter ball and screams louder, and by the sixth frame she’s decided bowling is “basically solved.”', { if: LOUD, then: ['!! Twenty lanes of pins crash down at once, all over the building.', { do: { m: { stress: 5, adaptation: 2 } } }] }],
        ['Tarot. She reads your cards on the floor of her room off the booklet that came in the box. You get the Tower, the Hermit and the Eight of Swords, which even you can tell is bad.', 'manowar: Okay, that’s bad. But like, in a hot way? Tragic is hot. Do you read those boylove stories down in Shinjuku book stores? The angst they have is suuuper sexy!', { do: { stats: { intelligence: 2 } } }],
        ['Roller skates, on the service road behind the track, after dark. She falls on her ass so many times you lose count, and every time she bounces up yelling that she’s a natural.', { do: { stats: { strength: 3 } } }],
        ['A shogi set, Japanese chess, that she bought this morning. She doesn’t know how the pieces move. Neither do you. You make up rules together until two in the morning, and by the end the little gold general can fly.', { do: { stats: { intelligence: 3 }, m: { stress: -4 } } }],
      ] },
      { if: NEWS, then: ['manowar: Oh! Also! The {race}! I totally forgot! Tell me the end. Slowly. Like slow motion.', 'You tell her the end, slowly, and she makes you tell it again, and the second time she does the commentary herself.'] },
      'By the end of the week she has a newer thing.',
      { do: FRESH, silent: true },
    ],
  },
  {
    id: 'luft.mow.inv.fringe', pool: 'invite:manowar:fringe', once: true,
    title: '10:52 P.M.', card: false,
    beats: [
      'Man O’ War opens her door holding kitchen scissors. She’s cut her own bangs over the sink, and they slope down hard to the left.',
      'manowar: Be honest. No. Don’t. Be honest..!',
      { choice: [
        { text: '“It’s crooked.”', do: { bond: { manowar: 4 }, rivalry: { manowar: 2 } },
          then: ['She screams into a pillow, a real scream, muffled down to nothing, and comes up laughing.', 'manowar: Fix it. You have steady hands. You’re German!', 'player: That’s not a thing.', 'manowar: It’s totally a thing! Fix it!', 'You fix it. Now it’s crooked the other way, and shorter.'] },
        { text: '“It looks great.”', kind: true, do: { bond: { manowar: 1 }, add: { mowBored: 1 } },
          then: ['manowar: Liar. You’re sweet. Liar.'] },
        { text: '“Everyone will have one by Friday.”', check: { stat: 'charisma', dc: 260 },
          pass: ['She looks in the mirror again, differently.', 'By Friday three girls at the middle table have crooked bangs.', { do: { bond: { manowar: 5 }, flags: { mowBored: 0 } } }],
          fail: ['manowar: Ugh. Then I have to grow it out. That takes MONTHS!', { do: { bond: { manowar: 1 } } }] },
      ] },
      { do: HEARD, silent: true },
    ],
  },

  // ───────────────────────── evenings in her room ─────────────────────────
  {
    id: 'luft.mow.eve.box', pool: 'evening:manowar', once: true, priority: 2, when: { bond: 'manowar', gte: 20 },
    title: 'THE DONE BOX', card: false,
    beats: [
      'Man O’ War’s room is full of things she quit halfway. There’s a fencing foil on the bed and a pair of roller skates under it.',
      'By the door there’s a cardboard box with DONE on it in marker. The neck of a shamisen, the three-string Japanese lute, sticks out of the top with two strings left.',
      'manowar: When I’m done with something it goes in there, and the box goes to the thrift store. It’s very healthy! My mom says it isn’t.',
      'On top of the box there’s a purikura sticker, a little photo-booth sticker, of her and a girl from the middle table. Somebody’s cut the other girl out, neatly, along her outline.',
      { choice: [
        { text: '“Do people go in the box?”', do: { bond: { manowar: 3 }, stats: { intelligence: 3 } },
          then: ['manowar: Don’t be weird.', 'player: I’m not being weird. You cut her out.', 'manowar: She got boring! It happens. Okay? Anyway. Fencing.', 'She drops the sticker in her desk drawer, face down, and talks about fencing for the rest of the night.'] },
        { text: 'Take the shamisen out of the box.', do: { bond: { manowar: 5 }, flags: { mowBored: 0 } },
          then: ['You’re terrible at it. She watches you be terrible for twenty minutes, wincing.', 'manowar: Stop. STOP! You’re murdering it. Give it here.', 'She tunes the two strings it has left and plays something that’s almost a song. Then she leans it up against her desk instead of putting it back.', 'manowar: It gets one more week. ONE. Don’t look at me like that.'] },
        { text: 'Ask her to keep you out of the box.', req: { meter: 'worth', gte: 30 }, lockText: 'Like you’re worth keeping. Please.', do: { bond: { manowar: 6 }, m: { worth: 2 } },
          then: ['player: When you’re done with me. Don’t put me in there. Okay?', 'manowar: Bavaria. You’re not a shamisen. People don’t go in the box! People just… go somewhere else. That’s totally different.', 'player: That’s worse, dude.', 'manowar: Okay, yeah, it sounded better in my head. But you’re not going anywhere, okay? You’re the only one here who tells me when I’m being an idiot. I need that! I’d be a total disaster.'] },
      ] },
      { do: HEARD, silent: true },
    ],
  },
  {
    id: 'luft.mow.eve.phone', pool: 'evening:manowar', once: false, cooldown: 4, priority: 1,
    when: { all: [{ flag: 'mowBored', gte: 1 }, { flag: 'mowNews', lt: 1 }] },
    title: 'TYPING', card: false,
    beats: [
      'Man O’ War types on her keitai, her flip phone, the whole time you’re there. Thumb, thumb, thumb.',
      { if: LOUD, then: ['!! Her keitai beeps on every key she presses.'] },
      'manowar: Mm-hm. Totally. Yeah. No, totally.',
      'player: I said I’m gonna shave my head.',
      'manowar: Mm-hm.',
      { choice: [
        { text: 'Take the phone out of her hand.', check: { stat: 'charisma', dc: 320 },
          pass: ['She stares at you with her mouth open. Then she laughs so hard she rolls off the bed and stays down there on the rug.', 'manowar: Okay. Okay, you have my attention. Ten minutes. Go.', { do: { bond: { manowar: 4 }, flags: { mowBored: 0 } } }],
          fail: ['manowar: Excuse me?', 'She takes it back and types harder.', { do: { rivalry: { manowar: 3 }, add: { mowBored: 1 } } }] },
        { text: 'Ask who she’s mailing.', do: { m: { stress: 2 } },
          then: ['manowar: A first-year. She’s from Hokkaido! She has a cow. With a name!', 'You’ve never had a cow. You’ve never had anything worth mailing about, and you sit on the end of her bed.'] },
        { text: 'Leave.', do: { add: { mowBored: 1 } },
          then: ['She waves without looking up.'] },
      ] },
    ],
  },
  {
    // Her line is about the Takarazuka (FOUR LENGTHS, June 2002), so not before that race.
    id: 'luft.mow.eve.konig', pool: 'evening:manowar', once: true, priority: 2, when: { all: [{ bond: 'manowar', gte: 15 }, { met: 'konig' }, { any: [{ seen: 'luft.y1.fourlengths' }, { calYear: { gte: 2003 } }] }] },
    title: 'YOUR SISTER', card: false,
    beats: [
      'manowar: Okay. Your sister. Go.',
      'player: Go where?',
      'manowar: What’s she LIKE? She beat me by four lengths, said “good race” and walked off. She didn’t even look at me, Bavaria! I’ve been thinking about it for months. I think about it in the shower.',
      { choice: [
        { text: 'Tell her König cried for an hour when her favorite wrestler lost his title.', do: { bond: { manowar: 6, konig: -4 }, rivalry: { konig: 4 }, flags: { mowBored: 0 } },
          then: ['manowar: SHUT UP. She watches WRESTLING? The big guys in the little shorts? Best day of my LIFE!', 'By dinner the middle table knows. By breakfast, so does König.'] },
        { text: 'Tell her König collects porcelain cats. She doesn’t.', check: { stat: 'intelligence', dc: 280 },
          pass: ['manowar: Porcelain. Cats.', 'Two weeks later somebody leaves a porcelain cat outside König’s door. Then another one.', { do: { bond: { manowar: 4 }, rivalry: { konig: 2 }, flags: { mowBored: 0 } } }],
          fail: ['You hesitate a second too long.', 'manowar: You made that up! Boo. Booo.', { do: { add: { mowBored: 1 } } }] },
        { text: '“She’s exactly like that. All the way down.”', do: { bond: { konig: 2 }, add: { mowBored: 1 } },
          then: ['manowar: That’s so boring. That can’t be true. Nobody’s like that all the way down.', 'player: It isn’t.', 'She waits. You don’t give her anything else.'] },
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
      'manowar: Rough night? You look like a rag.',
      { choice: [
        { text: 'Blame Khan’s drum.', check: { stat: 'charisma', dc: 250 },
          pass: ['manowar: Ugh, the drum. Poor baby! I’d kill her. I’d literally kill her.', 'She buys it, and spends the rest of the evening telling you your roommate is a danger to public health.'],
          fail: ['manowar: The drum. Sure. Totally.', 'She doesn’t push. But she’ll remember it, because she never forgets anything that might be interesting later.', { do: { suspicion: { manowar: 1 } } }] },
        { text: 'Tell her the truth.', do: { bond: { manowar: 4 }, suspicion: { manowar: 1 } },
          then: ['player: I drank.', 'manowar: Like a fun night or a bad night?', 'player: The normal kind.', 'She doesn’t laugh. She talks about fencing for an hour, and for once she doesn’t make you talk back, and you know it’s on purpose.'] },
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
      'manowar: Oh my GODDESSES. Where did you even… Nobody has this yet. NOBODY! Not even the girls in Shibuya, and they have everything! Good shit, Bavaria! Love you, totes.',
      'The whole corridor has seen it before she remembers to say thank you, so she says it twice, loud, and hugs you hard enough that your back pops.',
      { do: FRESH, silent: true },
    ],
  },
  {
    id: 'luft.mow.gift.repeat', pool: 'gift:manowar:repeat', once: false, cooldown: 2,
    title: 'AGAIN', card: false,
    beats: [
      'manowar: I have this.',
      'player: Oh. Shit.',
      'manowar: You literally already gave me this. Do you even remember what you give people?',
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
      'Your seat at the middle table has a first-year from Hokkaido in it. She’s dyed a green streak into her hair, the way Man O’ War wore hers that first spring.',
      'Man O’ War sees you with your tray. She gives you the smile she gives waiters.',
      'manowar: Oh, hey, Bavaria! We’re kind of full today.',
      'Seven girls look down at their food at exactly the same moment.',
      { choice: [
        { text: 'Find a seat by the window.', do: { m: { stress: 3 } },
          then: ['The window table is quiet. It’s what you wanted when you got here, and you eat your whole lunch with one ear turned toward the middle of the room.'] },
        { text: 'Ask her what you did.', req: { meter: 'worth', gte: 30 }, lockText: 'Walk over there, in front of all of them? No.', do: { stats: { willpower: 4 } },
          then: ['player: What did I do?', 'manowar: Do? Nothing, dude. That’s kind of the thing. You come to lunch and eat your rice and say “cool,” every day! Same rice, same “cool.” It’s not flashy. I can’t do same. I’ll literally die.', 'manowar: Win something. I’ll hear about it.'] },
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
      'manowar: THAT WAS INSANE! Did you SEE yourself? Did you see your FACE?',
      { if: LOUD, then: ['!! She yells it ten centimeters from your ear.'] },
      'manowar: Lunch. Tomorrow. My table. I’m kicking the cow girl off, that.. uhh. The one in your seat!',
      { choice: [
        { text: 'Say yes.', do: { bond: { manowar: 4 } } },
        { text: 'Make her ask twice.', req: { meter: 'worth', gte: 30 }, lockText: 'Just say yes before she changes her mind.', do: { bond: { manowar: 4 }, rivalry: { manowar: 4 }, m: { worth: 1 } },
          then: ['player: Ask nicely.', 'manowar: …Please? Oh my goddesses. PLEASE, okay? I said please! I never say please! Are you happy?', 'player: Yes.'] },
        { text: '“Find someone else interesting.”', do: { rivalry: { manowar: 6 } },
          then: ['manowar: Ooh. That’s SO interesting. See? You’re doing it right now! Lunch.'] },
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
      'Your keitai, your flip phone, buzzes at breakfast.',
      '~ “ok so i watched the {race}”',
      '~ “i was going to be cool about it. buuuut”',
      '~ “you looked FLASHY ASF!!! sick SHIT!!”',
      '~ “meet with me again. :) MOW”',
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
      '~ “whatever. congrats or whatever :(”',
      { do: { flags: { mowNews: 0 }, add: { mowBored: 1 } }, silent: true },
    ],
  },

  // ───────────────────────── she noticed: the gossip ─────────────────────────
  {
    id: 'luft.mow.gossip', trigger: 'turn', once: false, cooldown: 10, priority: 30,
    when: { all: [{ suspicion: 'manowar', gte: 2 }, { met: 'manowar' }, TRACEN] },
    title: 'THE EAR GIRL DRINKS', sub: 'The cafeteria',
    beats: [
      'Two first-years stop talking when you put your tray down. One of them mouths something to the other behind her hand.',
      { if: { trait: 'silence' },
        then: ['You can’t hear a word of it anymore. “Drinks” is an easy word to read off a mouth, though.'],
        else: [
          'Since the stairs you can hear a whisper across a room whether you want to or not, and you really don’t want to now.',
          '~ “...the ear girl. Man O’ War says she drinks. Like, drinks drinks. Every night.”',
        ] },
      'At the middle table, Man O’ War is holding an imaginary can in both hands, very carefully, close to her chest, the way you hold one. The whole table is crying laughing.',
      { prompt: 'What do you do?', choice: [
        { text: 'Walk over and tell her to drop it.', check: { stat: 'charisma', dc: 320 },
          pass: ['player: Drop it. I mean it.', 'manowar: Whoa. Okay! Okay. Jeez.', 'She turns to the table. “I’m joking. She drinks milk. She grew up on a farm.”', 'By dinner the story is that you grew up on a farm.', { do: { m: { standing: -1 } } }],
          fail: ['player: Drop it. I mean it.', 'manowar: Bro. It’s not a secret if the whole bar saw you.', 'The table laughs again. At you, this time, to your face, and your ears go hot right up to the tips.', { do: { m: { standing: -3, stress: 4 }, rivalry: { manowar: 4 } } }] },
        { text: 'Give her the new thing in your bag and ask her to drop it.', if: { fn: hasNew }, do: { fn: giveNew, bond: { manowar: 4 }, m: { standing: -1 }, flags: { mowBored: 0 } },
          then: ['manowar: Is this a BRIBE? Holy shit. I love bribes! Nobody ever bribes me!', 'By dinner the whole table is talking about the new thing, and not about you.'] },
        { text: 'Take her somewhere new, your treat, and ask her to drop it.', req: { money: { gte: 12000 } }, lockText: 'It’s ¥12,000. You don’t have it.', do: { m: { money: -12000, standing: -1 }, bond: { manowar: 3 }, flags: { mowBored: 0 } },
          then: ['You take her to the new tapioca place in Harajuku, sweet milk tea with big chewy pearls in the bottom, before anyone else at Tracen has found it.', 'She talks about it for a week. She doesn’t talk about you.'] },
        { text: 'Tell her it was a one-off. A bet with Khan.',
          then: [{ if: { lied: 'manowar' }, then: [
            'manowar: That’s what you said last time, babe.',
            'She doesn’t lower her voice, and the next three tables turn around.',
            { do: { m: { standing: -4, stress: 4 }, bond: { manowar: -3 } } },
          ], else: [
            'You tell her you lost a bet with Khan, and you hate beer, and Khan made you drink it anyway, as a penance, for the goddesses.',
            'manowar: No WAY. Your ROOMMATE? The praying one?',
            'By dinner the story is about Khan, and for a week first-years keep offering her beer in the corridor.',
            { do: { lied: 'manowar', m: { standing: -1 }, rivalry: { khan: 2 } } },
          ] }] },
        { text: 'Let it go.', do: { m: { standing: -3, stress: 3, worth: -1 } },
          then: ['You eat your rice. They watch you eat your rice.'] },
        { text: 'Tell her the truth: it’s the only thing that turns the noise down.', req: { meter: 'worth', gte: 30 }, lockText: 'You’d rather they think you’re a drunk than know why.', do: { bond: { manowar: 5 }, m: { standing: -1, worth: 1 } },
          then: ['player: It’s the only thing that turns it down. The noise. Everything here is so loud, all day, the trays and the doors and you. Two cans and it goes quiet for a few hours. That’s the big secret. Go on, do the impression again.', 'Man O’ War puts the imaginary can down.', 'manowar: ...Oh.', 'manowar: Okay. I didn’t… Shit. Okay.', 'She drops it. A week later one of her girls tries the impression at dinner, and by dessert that girl isn’t one of her girls anymore.'] },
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
        if (!r) return ['Man O’ War finished off the board in a G1, nowhere near the top three. It’s on page six of the racing paper.'];
        const mine = s.career.races.at(-1);
        const photo = mine && mine.raceId === r.raceId && mine.place === 1 ? 'under a photo of you' : 'under a photo of somebody else';
        return [`Man O’ War finished ${r.place}th in the ${r.race}, off the board, nowhere near the top three. It’s on page six of the racing paper, ${photo}.`];
      },
      'The middle table is full at dinner, and she isn’t at it. They’re talking about her in a voice she wouldn’t like.',
      'You find her on the dirt track after dark, running the back straight alone. No stopwatch, nobody on the rail, just her feet in the dirt, over and over.',
      'manowar: Don’t. I know. I watched it back.',
      'manowar: You know what they said at the table? “She’s kind of over.” Like a… dumb song you listen to too much! Like I’m a fucking SONG! Shit!',
      'manowar: And they’re right! That’s what I do. I drop people when they get boring. I’ve dropped, like, twenty girls since I got here. So what happens when it’s me? Man, I really don’t want it to be me! I’m so explosive and flashy! They can’t do that to me.',
      'player: You’ve got dirt all over your face, dude.',
      'manowar: I fell! I fell on the back straight like a baby, and nobody was even here to see it! Fuck, man! It wasn’t flashy at all.',
      { prompt: 'She’s waiting for you to say something interesting.', choice: [
        { text: 'Tell her the race was boring, but that she isn’t.', check: { stat: 'charisma', dc: 300 },
          pass: ['She laughs, wetly, and wipes her whole face on her sleeve.', 'manowar: That’s so mean. Say it again. Say it slower.', { do: { bond: { manowar: 6 }, castMood: { manowar: 2 } } }],
          fail: ['It comes out stiff and fake.', 'manowar: Yeah. Thanks.', { do: { bond: { manowar: 2 } } }] },
        { text: 'Run the back straight with her. Don’t talk.', do: { bond: { manowar: 5 }, stats: { stamina: 3 }, castStress: { manowar: -15 } },
          then: ['Four laps. She tries to talk on the second and gives up. On the third she’s crying, wiping her face with her wrist without slowing down. There’s mascara dripping down her cheeks.', 'On the fourth she beats you by a length, throws both arms up at the empty stands, then lies flat in the dirt, laughing.'] },
        { text: 'Tell her you’ve been the boring one your whole life, and you’re still here.', req: { meter: 'worth', gte: 30 }, lockText: 'You? Proof of what?', do: { bond: { manowar: 8 }, m: { worth: 2 }, castMood: { manowar: 2 } },
          then: ['player: I’ve been the boring one my whole life, dude. At home I was the quiet sister. Then I was the girl who fell down the stairs. Here I’m the ear girl. Nobody saved me a seat till you did, jackass. You’re the bigshot, not me.', 'She stops wiping her face and just looks at you.', 'manowar: That’s the saddest thing anyone’s ever said to me. Not really, but. You know.', 'manowar: You’re really miserable, girl. But thanks, it helps.'] },
      ] },
      'At lunch the next day she’s back at the middle table, louder than ever, pointing at your free seat with her chopsticks until you sit.',
      { do: { flags: { mowLossHelped: true, mowBored: 0, mowNews: 0 }, castStress: { manowar: -10 } }, silent: true },
    ],
  },
  {
    id: 'luft.mow.crisis.missed',
    title: 'NAIL SCISSORS', card: false,
    beats: [
      { if: { trait: 'silence' },
        then: ['You find out a week late. People stopped lowering their voices around you once you went deaf, and somewhere along the way they stopped telling you things, too.'],
        else: ['You hear about it at the window table, from two first-years who don’t know you can hear them.'] },
      'Man O’ War finished off the board in a G1, nowhere near the top three. She hasn’t been to the middle table since. Somebody saw her in the second-floor bathroom, cutting her hair short with nail scissors.',
      'On Monday she’s back, laughing louder than anyone, with her hair chopped up above her ears. Half the faces around her are new.',
      '~ She didn’t mail you. You didn’t mail her either, and you should have, and you know it.',
      { do: { castMood: { manowar: -1 }, m: { stress: 2, fracture: 4 } }, silent: true },
    ],
  },
];

export default {
  events: EVENTS,

  castLife: {
    manowar: {
      invites: [
        { kind: 'table', when: TRACEN, text: 'Man O’ War waves you over at dinner with both arms over her head, the whole cafeteria watching. Your tray’s already at the middle table.' },
        { kind: 'table', when: TRACEN, text: 'A mail from Man O’ War: “middle table tonight. i need someone who doesn’t laugh at everything. PLS!!”' },
        { kind: 'table', when: { all: [TRACEN, NEWS] }, weight: 25, text: 'A mail from Man O’ War: “you’re telling everyone about the {race} and you’re doing it properly this time!!”' },
        { kind: 'table', when: { all: [TRACEN, { flag: 'mowNews', gte: 1 }] }, weight: 20, text: 'Man O’ War stands on a bench in the cafeteria and points at you. That’s… all. It’s an invitation, apparently.' },
        { kind: 'out', text: 'Man O’ War leans into your doorway in a leather jacket with the tag still on. She wants you out tonight. Somewhere loud, she says.' },
        { kind: 'out', when: { flag: 'mowNews', gte: 1 }, text: 'A mail from Man O’ War: “we are CELEBRATING. tonight. 9. wear something not gray!!”' },
        { kind: 'new', text: 'Man O’ War has a new thing, and she needs a witness. Why is that you..? No clue.' },
        { kind: 'new', text: 'A note under your door in purple gel pen: “Hi. Hangout with me. Thanks. MOW”' },
        { kind: 'fringe', weight: 6, when: { notSeen: 'luft.mow.inv.fringe' }, text: 'A mail from Man O’ War at 10:52 p.m.: “emergency. bring scissors Pls”' },
      ],
      mail: [
        { id: 'mow.bath', when: live(), text: ['hey bro', 'cavi got asked for an autograph in the bath house', 'she hid in the cold plunge for ten minutes!! she’s fine. she’s blue but dat girl asking was freaaaky!!'] },
        { id: 'mow.konig', when: live(), text: ['your sister walked into the cafeteria and my whole table stopped talking', 'like dead silent bro!!', 'is she that tall on purpose'] },
        { id: 'mow.flight', when: live(), text: ['flight told a first year her stride was “aerodynamically embarrassing”', 'she’s kind of cringey lowk flight’s weird', 'i think i love flight would we be a good couple'] },
        { id: 'mow.calligraphy', when: live(), text: ['new thing: calligraphy', 'i wrote your name!!', 'it looks like my ass but its ok!!'] },
        { id: 'mow.khan', when: live({ met: 'khan' }), text: ['your roommate prayed at the vending machine for like ten minutes dude', 'it was out of order', 'and its still out of order dude she’s ass at this'] },
        { id: 'mow.opera', when: live(), once: true, text: ['Hi', 'nobody sat at my table. This. Sucks Butt', 'I hate it in this academy'] },
        { id: 'mow.crepe', when: live(), text: 'found a better crêpe stand than the new one. the new one is overrrr. tell everyone!!' },
        { id: 'mow.flora', when: live({ all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] }), text: ['asked flora for a perfume nobody else has for like trends n stuff', 'she was like “that’s every perfume, sweetheart”', 'sweetheart more like . Buttheart'] },
        { id: 'mow.news1', when: live({ flag: 'mowNews', gte: 1 }), weight: 30, text: ['everyone at my table is talking about you!!', 'like not in a bad way', 'like in a hot racer that looks nonchalant way'] },
        { id: 'mow.news2', when: live({ all: [{ flag: 'mowNews', gte: 1 }, { lastRace: { won: true, recent: 4 } }] }), weight: 30, text: ['the {race}!!!!', 'i watched it in the common room and screamed and khan screamed back she’s like a dog Omg', 'put this ho on a leash'] },
        { id: 'mow.g1', when: live({ wins: 'G1', gte: 1 }), text: ['people keep asking me what you’re like', 'i say mean', 'ur mean'] },
        { id: 'mow.bored', when: live({ all: [{ flag: 'mowBored', gte: 2 }, { flag: 'mowNews', lt: 1 }] }), text: ['hey', 'are you doing anything this weekend or is it the track again', 'lol'] },
        { id: 'mow.bar', when: live({ suspicion: 'manowar', gte: 1 }), text: ['saw you coming out of that bar in fuchu', 'no judgment!!', 'ur choices ig'] },
        { id: 'mow.won', when: live({ castRace: { id: 'manowar', won: true } }), weight: 40, cooldown: 2, text: ['I WON', 'tell me you saw. tell me you SAW', 'or heard lol'] },
        { id: 'mow.wrong', when: { flag: 'mowDropped' }, weight: 40, text: 'sorry wrong person!!' },
      ],
      goals: [
        { text: 'Get the whole cafeteria doing something she started.' },
        { text: 'Beat König at anything.' },
        { text: 'Find a hobby that lasts longer than a week.' },
        { text: 'Someone new for the middle table.' },
        { when: { all: [{ calYear: 2003 }, { month: [1, 2] }] }, text: 'The February Stakes. 1,600 meters on dirt, her kind of race.' },
        { when: { all: [{ calYear: { in: [2003, 2004] } }, { month: [5, 6] }] }, text: 'The Yasuda Kinen.' },
        { when: { all: [{ calYear: { in: [2003, 2004] } }, { month: [10, 11] }] }, text: 'The Tennō Shō in autumn, in front of the biggest crowd of the year.' },
        { when: { all: [{ calYear: { in: [2002, 2003] } }, { month: 11 }] }, text: 'The Japan Cup Dirt, by more than four lengths.' },
        { when: { castMood: 'manowar', lte: -1 }, text: 'Be seen laughing.' },
        { when: { flag: 'mowDropped' }, text: 'Someone more interesting than the last one.' },
      ],
      lines: {
        see: {
          caviar: [
            '{a} spent a week trying to teach {b} to wave at cameras. {b} hid behind a pillar.',
            '{a} dragged {b} into a purikura booth. {b} has her eyes shut in every frame.',
          ],
          konig: [
            '{a} challenged {b} to an arm-wrestle at the middle table. {b} looked at her hand until she gave up.',
            '{a} sat at {b}’s table without asking. {b} kept eating and didn’t say a word for twenty minutes.',
          ],
          flight: [
            '{a} and {b} got into a shouting match about planes in the corridor.',
            '{a} paid {b} to build her a remote-control car. She was bored of it before the paint dried.',
          ],
          khan: [
            '{a} tried to start a chant during {b}’s prayers. {b} out-shouted her, then told her, in detail, what happens to heathens after they die.',
            '{a} dropped {b} from the middle table. {b} didn’t notice for a week.',
          ],
          flora: ['{a} asked {b} for a perfume nobody else has. {b} is still working on it.'],
          _: [
            '{a} brought someone new to the middle table.',
            '{a} stopped talking to a girl at her table. Nobody knows why.',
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
        '{who} turns it over twice and gasps. By lunch three girls want to know where you got it.',
      ],
      like: [
        '{who} says “cute!” and means it for about a day.',
        '{who} puts it on her desk, next to six other cute things.',
      ],
      neutral: ['{who} says “aw, thanks, babe,” already looking at something else.'],
      dislike: [
        '{who} holds it at arm’s length. “This is a grandma present, dude.”',
        '{who} says thank you in the voice she uses for teachers.',
      ],
      repeat: [
        '{who} turns it over. “I have this. You gave me this.” She leaves it on the table when she goes.',
        '{who} looks at it, then at you, for a while. “Again? Babe.”',
      ],
    },
  },

  chatter: {
    manowar: [
      'Man O’ War teaches you a handshake with eleven steps. A week later she’s made up a new one.',
      'At lunch, Man O’ War rates everyone who walks in out of ten. Your sister gets “a one, but a scary one.”',
      'Man O’ War is into palm reading this week. She says you’ll meet a tall stranger, and laughs for a long time.',
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Man O’ War stands on a chair at the middle table and makes everyone clap for your {race}. Your ears pin flat, and your whole face goes red.' },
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
