// Depth-pass content: group. Scenes with three or more people, introductions, and the cast's
// relationships with each other. See ./index.js for the module shape and docs/CONTENT_GUIDE.md.
//
// Who's who between them (START_REL in content/cast_ai.js): Flora mothers Khan; Khan and Flight
// argue like the Agnes cousins they are; Man O' War collects people and drops them; Caviar and
// König share a room. Linder is never introduced to anyone: being seen with Lüft could cost him
// his post.
//
// Flags set here: cousinsSide ('flight' | 'khan' | 'peace' | 'worse' | 'confessed'), mowFlight,
// mowFlightWarned, mowFlightDropped, konigBasil. Timestamps for the diary: grpCousinsAt,
// grpQuietAt, grpFestivalAt.

const NICK = { konig: 'König', khan: 'Khan', caviar: 'Caviar', manowar: 'Man O’ War', flight: 'Flight', flora: 'Flora' };
const nick = (ctx, id) => NICK[id] || ctx.game.name(id);
const AGNES = ['khan', 'flight', 'flora'];

// Pairs who already know each other: there's nobody to introduce, only a table to share.
const pairKey = (pair) => (pair ? [...pair].sort().join(':') : '');
const knownPair = (pair) => !!pair && ((AGNES.includes(pair[0]) && AGNES.includes(pair[1])) || pairKey(pair) === 'caviar:konig');

// The evening's charisma roll (the engine applies the base effect afterwards).
const OK = { fn: (ctx) => !!ctx.introOk };

// Who's around and close enough to turn up when she's at her worst.
const NEAR = {
  flora: (s) => !!s.bonds?.flora?.met && (s.bonds.flora.bond ?? 0) >= 25 && s.time.year <= 2003,
  flight: (s) => !!s.bonds?.flight?.met && (s.bonds.flight.bond ?? 0) >= 25,
  caviar: (s) => !!s.bonds?.caviar?.met && (s.bonds.caviar.bond ?? 0) >= 25 && s.time.year <= 2004,
};
const near = (id) => ({ fn: (ctx) => NEAR[id](ctx.state) });
// Khan still sleeps in Room 214 (she hasn't moved to Dormitory D after "Then go." in story.js).
const ROOM = { all: [{ phase: 'program' }, { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } }] };
const nearby = (ctx) => Object.keys(NEAR).filter((id) => NEAR[id](ctx.state));

// Stamp the turn a scene happened, for the diary.
const stamp = (key) => ({ do: (ctx) => ({ flags: { [key]: ctx.state.absTurn } }), silent: true });

export default {
  events: [
    // ═════════════════════════ INTRODUCTIONS ═════════════════════════
    // Evening option "Introduce two people" (needs some Charisma). The engine adds rel +10 / −6 after.
    {
      id: 'luft.group.intro.konig_khan', pool: 'intro:konig:khan', once: true, priority: 5, card: false,
      title: 'LOOKING UP', sub: 'The bench by the outer track',
      beats: [
        'König is stretching by the outer track after her evening laps. She straightens up when she sees you coming, and Khan has to tip her head all the way back.',
        'khan: Oh, look at you. A cathedral with the lights off!',
        'König looks at you.',
        { if: { flag: 'motherDead' },
          then: ['khan: The Head of Estate! I’ve been praying against you since January. Nothing personal. The goddesses need your sister furious, and you’re the best thing for it I’ve found.'],
          else: ['khan: The Heiress! I’ve been praying against you since January. Nothing personal. The goddesses need your sister furious, and you’re the best thing for it I’ve found.'] },
        { if: OK, then: [
          'König considers this for some time.',
          'konig: Loud.',
          'khan: Thank you!',
          'konig: (to you) It works?',
          'player: Unfortunately.',
          'König nods once, like someone signing for a parcel, and goes back to her stretches. Khan talks about her all the way home.',
          { do: { stats: { charisma: 3 } } },
        ], else: [
          'Khan starts the routine she saves for runners she wants furious. It ends, as it always does, with a finger jabbed into the sternum.',
          'König looks down at the finger until Khan takes it back.',
          'konig: No.',
          'Her boots ring on the path all the way to the gate.',
          'khan: (rubbing her finger, delighted) She likes me.',
          'player: She doesn’t.',
          { do: { rivalry: { konig: 2 } } },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.flight_caviar', pool: 'intro:flight:caviar', once: true, priority: 5, card: false,
      title: 'THURSDAY', sub: 'The quad · a test flight',
      beats: [
        'You bring Caviar to Flight’s Thursday test flight on the quad. Caviar has brought a thermos and three cups, in case.',
        'flight: Who’s this? I said you could come. I didn’t say bring people.',
        'caviar: Sorry! I can go. I’m Caviar. Sorry.',
        'flight: I know who you are. Unbeaten, twelve hundred metres at a time. You don’t need a brain for twelve hundred metres.',
        { if: OK, then: [
          'caviar: No, that’s true. I mostly just go.',
          'Flight opens her mouth for something worse and finds she hasn’t got anything.',
          'caviar: How does it stay up? You don’t have to explain. I only wondered.',
          'Flight explains for forty minutes. Caviar asks two questions, and both are good ones. The glider crosses the quad and lands in a hedge, and Caviar claps as if it was meant to.',
          'flight: (later, to you, not looking) She can come next Thursday. If she wants. I don’t care.',
          { do: { castMood: { flight: 1 } } },
        ], else: [
          'caviar: Sorry.',
          'She apologises for being a sprinter, then for apologising, and goes to stand behind you.',
          'Flight launches without another word. The glider lands in a hedge.',
          'That night your keitai goes off four times.',
          { do: { mail: { from: 'flight', text: ['was i mean to your friend', 'the brain thing was about sprinting. not about her', 'she can come see the fairing if she wants. or not', 'nvm'] } } },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.manowar_flight', pool: 'intro:manowar:flight', once: true, priority: 5, card: false,
      title: 'NEW THING', sub: 'Agnes Flight’s room',
      beats: [
        'Man O’ War stops in Flight’s doorway with her mouth open. It’s the quietest you’ve ever seen her.',
        'manowar: Babe. Is that a PROPELLER?',
        'flight: Don’t touch it.',
        'manowar: Did you MAKE this?',
        'flight: (going pink) Obviously I made it. Don’t touch that either.',
        { if: OK, then: [
          'By eight o’clock Man O’ War is wearing Flight’s goggles and holding the soldering iron by the wrong end. She has phoned two people to tell them she’s learning to fly.',
          'manowar: This is my new thing. YOU’RE my new thing. You are so weird, I love it.',
          'Over her shoulder, Flight gives you the look of someone who’s been handed a live animal and doesn’t want to put it down.',
          { do: { rel: { 'manowar:flight': 6 } } },
          { prompt: 'You know what happens to Man O’ War’s new things.', choice: [
            { text: 'Say nothing. Let Flight have it while it lasts.', do: { flags: { mowFlight: true }, queue: { id: 'luft.group.mow.flight', in: 4 } } },
            { text: 'Tell Flight, later, what happens when Man O’ War gets bored.', kind: true,
              do: { flags: { mowFlight: true, mowFlightWarned: true }, bond: { flight: 2 }, queue: { id: 'luft.group.mow.flight', in: 4 } },
              then: ['flight: I know what she’s like. I’m not stupid.', 'She hangs the spare goggles on the hook by the door anyway, where Man O’ War can reach them.'] },
          ] },
        ], else: [
          'Then Man O’ War spots the lawnmower engine.',
          'manowar: Wait. Is that a lawnmower? You put a lawnmower in a plane? That’s so resourceful.',
          'She says “resourceful” the way people say “poor.”',
          'flight: GET OUT.',
          'manowar: (on the stairs) She’s kind of intense, right? Not the fun kind.',
          { do: { castMood: { flight: -1 } } },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.flora_konig', pool: 'intro:flora:konig', once: true, priority: 5, card: false,
      title: 'SUNDAYS', sub: 'The greenhouse behind Dormitory B',
      beats: [
        'You bring König to the greenhouse. She ducks under the door frame, then under the hanging baskets, and then gives up and stands with her head in the tomato vines.',
        'flora: So you’re the sister. Goodness, you’re tall. Sit down, sweetheart, before you knock my sweet peas over.',
        'König sits. You haven’t seen anyone tell her to do anything since Bavaria.',
        { if: { flag: 'motherDead' }, then: [
          'flora: I heard about your mother. I’m so sorry.',
          'König looks at the floor between her boots.',
        ] },
        { if: OK, then: [
          'Flora doesn’t ask her anything else. She hands König a pot, a trowel and a basil seedling, and shows her once.',
          'König repots it exactly as shown. Somehow the soil has corners.',
          'flora: There. That one’s yours. Water it on Sundays.',
          'konig: Sundays.',
          '~ Two weeks later Caviar tells you there’s a basil plant on König’s windowsill. She waters it at six on Sunday mornings, with a measuring cup.',
          { do: { bond: { konig: 2 }, flags: { konigBasil: true } } },
        ], else: [
          'Flora reaches over to brush the soil off König’s sleeve, the way she does with Khan.',
          'König stands up so fast the vines swing.',
          'konig: Thank you. No.',
          'She ducks out under the baskets and is gone.',
          'flora: (after a while) Nobody’s ever looked after that girl, have they?',
          'player: Not gently.',
          'Flora tucks a sprig of rosemary into your jacket pocket and goes back to her seedlings.',
        ] },
      ],
    },
    {
      id: 'luft.group.intro.caviar_khan', pool: 'intro:caviar:khan', once: true, priority: 5, card: false,
      title: 'THE UNHATEABLE', sub: 'The cafeteria',
      beats: [
        'Khan has heard about Caviar for months. Before you’ve finished saying her name, Khan has hold of both her hands.',
        'khan: The unbeaten lamb of Victoria! Do you know how many runners hate you? Dozens. Let me help you make it a hundred.',
        'caviar: Oh. Please don’t.',
        { if: OK, then: [
          'Khan does the whole routine anyway, right down to the finger in the sternum. Caviar listens to all of it, then asks whether she’s eaten today.',
          'khan: …I have not.',
          'Caviar gives her half her sandwich. Khan eats it in total silence.',
          'khan: (on the way back) It’s hopeless. She can’t be hated. It’s like kicking a dumpling.',
          { do: { castMood: { khan: 1 } } },
        ], else: [
          'Khan climbs onto a cafeteria chair.',
          'khan: EVERYONE! BLACK CAVIAR! UNBEATEN! LOOK AT HER!',
          'A hundred chairs scrape round at once.',
          { if: { trait: 'hyperacusis' }, then: ['!! The scrape comes back off the cafeteria walls.'] },
          'Caviar is behind you before the echo stops, with a fistful of the back of your shirt. She’s shaking.',
          { do: { castStress: { caviar: 10 } }, silent: true },
          { prompt: 'Khan is still up on the chair.', choice: [
            { text: '“Get down. Now.”', do: { rivalry: { khan: 3 }, bond: { caviar: 3 } },
              then: ['Khan looks at you, then at Caviar’s hand on your shirt, and gets down.', 'khan: (at a normal volume) I’m sorry. I thought you were pretending.', 'caviar: It’s okay. Sorry.'] },
            { text: 'Walk Caviar out through the kitchen door.', kind: true, do: { bond: { caviar: 4 } },
              then: ['She apologises all the way to the stairwell, for things she didn’t do.', 'Khan finds you both an hour later. She has three mandarins and, for once, nothing to say.'] },
          ] },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.konig_manowar', pool: 'intro:konig:manowar', once: true, priority: 5, card: false,
      when: { any: [{ seen: 'luft.y1.fourlengths' }, { calYear: { gte: 2003 } }] },
      title: 'GRUDGE', sub: 'The cafeteria',
      beats: [
        'Man O’ War sees who you’ve brought to her table and stops mid-word. So does everyone sitting at it.',
        'manowar: Oh, hell no. Bavaria. You brought HER?',
        'König doesn’t sit. Standing, she’s a head above anyone in the room.',
        'manowar: Takarazuka. I had a cold.',
        'konig: Four lengths.',
        { if: OK, then: [
          'manowar: …With a COLD.',
          'For a second it could go either way. Then Man O’ War laughs, so loud that two tables away somebody drops a tray.',
          { if: { trait: 'hyperacusis' }, then: ['!! The tray rattles on the tiles until it stops spinning.'] },
          'manowar: Sit down, you giant. I’m going to beat you next time and I want you to see it coming.',
          'König sits. Man O’ War talks at her for an hour and calls it a conversation. König says nine words. Two of them are “no.”',
        ], else: [
          'manowar: Get her away from my table.',
          'konig: It isn’t yours.',
          'Six girls hold their breath. Man O’ War goes red from the collar up.',
          'König takes an apple from the bowl in the middle of the table and leaves.',
          'manowar: (low) Don’t do that again, Bavaria.',
          { do: { bond: { manowar: -3 } } },
        ] },
      ],
    },
    {
      // Cousins and roommates: nobody to introduce, so it's a shared table instead.
      id: 'luft.group.intro.family', pool: 'intro', priority: 1, cooldown: 4, card: false,
      when: { fn: (ctx) => knownPair(ctx.pair) },
      title: 'THE SAME TABLE',
      beats: (ctx) => {
        const ok = !!ctx.introOk;
        switch (pairKey(ctx.pair)) {
          case 'flight:khan': return [
            'You can’t introduce cousins. You can sit between them at dinner, though, so you do.',
            ...(ok ? [
              'They argue about wing loading, and then about which of them the family likes least. Somewhere in there Khan steals Flight’s pickles, and Flight lets her.',
              'flight: (afterwards) She’s unbearable. Same time next week?',
            ] : [
              'They make it as far as the miso soup.',
              'flight: You prayed at my glider.',
              'khan: It NEEDED it!',
              'You eat both their dinners while they shout.',
            ]),
          ];
          case 'flora:khan': return [
            'Flora has known Khan since Khan was six. You bring them both to the greenhouse anyway.',
            ...(ok ? [
              'Flora fixes Khan’s collar and picks a leaf out of her hair. Khan allows all of it at about half her usual volume.',
              'khan: (low) Not one word about this.',
            ] : [
              'Khan is in a mood. She preaches at the tomatoes until Flora asks her, very gently, to take it somewhere else. She does. You can hear her from the far side of the dormitory.',
              'flora: She’ll be back for dinner. She always is.',
            ]),
          ];
          case 'flight:flora': return [
            'Flight and Flora are cousins, and Flight still acts surprised every time Flora turns up with flowers.',
            ok
              ? 'Flora puts a jar of cosmos on the workbench between the lathe and the soldering station. Flight complains about the pollen for ten minutes and doesn’t move it.'
              : 'Flora moves a box to make room for the jar. It was a box of very important screws. You spend the evening on your hands and knees, and Flight doesn’t say a word that isn’t about screws.',
          ];
          case 'caviar:konig': return [
            'You can’t introduce roommates. You can sit with them at lunch, which nobody at Tracen ever does with König.',
            ...(ok ? [
              'Caviar does all the talking. König eats. Once, when Caviar loses her thread, König supplies the name of the chicken she was trying to remember.',
              'caviar: (glowing) She LISTENS.',
            ] : [
              'Caviar does all the talking, and König says nothing at all. By dessert Caviar is apologising to her yoghurt.',
            ]),
          ];
          default: return [`You sit ${nick(ctx, ctx.pair?.[0])} and ${nick(ctx, ctx.pair?.[1])} at the same table. They already know each other, which doesn’t help as much as you’d think.`];
        }
      },
    },
    {
      id: 'luft.group.intro.strangers', pool: 'intro', priority: 0, card: false,
      when: { fn: (ctx) => !knownPair(ctx.pair) },
      title: 'INTRODUCTIONS',
      beats: (ctx) => {
        const a = nick(ctx, ctx.pair?.[0]);
        const b = nick(ctx, ctx.pair?.[1]);
        const ok = !!ctx.introOk;
        return [{ random: [
          [
            `You get ${a} and ${b} to the same table at the quiet end of the cafeteria.`,
            ok ? 'By the second cup of tea they’ve found someone to complain about together. It’s you.'
              : `${a} says something. ${b} takes it the wrong way. You spend the rest of lunch translating between two people who speak the same language.`,
          ],
          [
            `You walk the outer track with ${a} on one side of you and ${b} on the other. After a lap you drop back.`,
            ok ? 'They don’t notice you’ve gone until the third lap.'
              : 'They walk a whole lap without a word. Then both of them drop back to walk with you.',
          ],
        ] }];
      },
    },

    // ═════════════════════════ GROUP SCENES ═════════════════════════
    {
      // Man O' War holds court; Caviar is the next thing on her list. Wins echo here.
      id: 'luft.group.middletable', pool: 'social:manowar', once: true, priority: 2, chance: 0.6,
      when: { all: [{ met: 'caviar' }, { bond: 'manowar', gte: 10 }, { calYear: { lte: 2004 } }] },
      title: 'COURT', sub: 'The middle table',
      beats: [
        'Lunch at the middle table. Man O’ War has kept you the seat on her left. Caviar is on her right, with a tray she hasn’t touched.',
        { if: { all: [{ flag: 'mowNews', gte: 1 }, { lastRace: { won: true, recent: 2 } }] }, then: [
          'manowar: EVERYBODY. Bavaria won. Tell them, babe. Do the bit where you passed people.',
          'You do the bit. The table laughs in the right places. By the end Man O’ War is looking round for the next thing.',
          { do: { flags: { mowNews: 0, mowBored: 0 } }, silent: true },
        ], else: [
          'manowar: Okay. Who has news? Somebody has to have news. I am literally dying.',
          'Nobody has any.',
        ] },
        'Her eyes land on Caviar.',
        'manowar: And THIS one. A magazine wants her on the cover, and she said no. Who says no to a cover?',
        'Every face at the table turns. Caviar is holding her chopsticks so tight they rattle.',
        { prompt: 'Caviar looks at you.', choice: [
          { text: 'Pull the table onto yourself. Tell them about your ears, every gruesome detail.', kind: true, do: { bond: { caviar: 5 }, stats: { charisma: 3 } },
            then: ['By the end two girls have pushed their trays away, and nobody is looking at Caviar.', 'manowar: That is DISGUSTING. Do the tuba part again.', 'Across the table, Caviar mouths “thank you.”'] },
          { text: 'Tell Man O’ War to leave her alone.', check: { stat: 'charisma', dc: 320 },
            pass: ['manowar: Okay! Jesus. Somebody’s protective.', 'She moves on to someone’s haircut. Under the table, Caviar taps your foot twice with hers.', { do: { bond: { caviar: 5 } } }],
            fail: ['manowar: Sorry, is this your table?', 'Six girls laugh on cue. Caviar stares at her tray.', { do: { m: { stress: 6 }, bond: { manowar: -3, caviar: 2 } } }] },
          { text: 'Let it play out. It isn’t your table.',
            then: ['Caviar mumbles something about phoning her parents and leaves before dessert. Man O’ War doesn’t notice she’s gone.', { do: { bond: { caviar: -2 }, rel: { 'caviar:manowar': -4 }, castStress: { caviar: 8 } } }] },
        ] },
      ],
    },
    {
      // Flora mothers Khan, and Khan lets her.
      id: 'luft.group.greenhouse', pool: 'social:flora', once: true, priority: 2, chance: 0.6,
      when: { all: [{ met: 'khan' }, { calYear: { lte: 2003 } }, { rel: 'flora:khan', gte: 25 }] },
      title: 'INSIDE VOICE', sub: 'The greenhouse',
      beats: [
        'You’re helping Flora pot up cuttings when the greenhouse door bangs open.',
        'Khan, mid-hymn, at full volume.',
        { if: { trait: 'hyperacusis' }, then: ['!! Her hymn rings off every pane of glass.'] },
        'flora: Inside voice, sweetheart.',
        'Khan drops to a hum.',
        'player: How did you do that?',
        'flora: I’ve known her since she was six. She bit me.',
        'khan: You took my frog.',
        'flora: I did take her frog.',
        'Flora sits her on an upturned crate and rubs a smudge of incense ash off her cheek with a licked thumb. Khan puts up with it like a cat in a bath.',
        { choice: [
          { text: 'Tease Khan about it. Mercilessly.', do: { rivalry: { khan: 5 } },
            then: ['khan: Laugh, then, you smug gremlin. You’re next.', 'You are. Flora finds a twig in your hair.'] },
          { text: 'Ask Flora what Khan was like at six.', do: { bond: { flora: 3 }, rivalry: { khan: 2 } },
            then: ['flora: She used to climb into the koi pond to talk to the fish. Every day. Somebody had to fish her out.', 'khan: They were very good listeners.'] },
          { text: 'Let Flora fuss over you too.', req: { meter: 'worth', gte: 30 }, lockText: 'That’s Khan’s. Don’t go taking it off her.',
            do: { bond: { flora: 4 }, m: { stress: -6, worth: 1 } },
            then: ['Flora does up the button you missed this morning and tucks a sprig of rosemary behind your ear.', 'khan: Welcome to the family, cutie. It’s humiliating.'] },
        ] },
        { do: { rel: { 'flora:khan': 3 } } },
      ],
    },
    {
      // Khan and Flight's fight. Lüft takes a side, makes peace, or makes it worse.
      id: 'luft.group.cousins.fight', pool: 'social:flight', once: true, priority: 2, chance: 0.6,
      when: { all: [{ met: 'khan' }, { rel: 'khan:flight', lte: 15 }, { not: { hail: 'house' } }] },
      title: 'COUSINS', sub: 'Agnes Flight’s room',
      beats: [
        'You’re holding a wing spar steady for Flight when Khan comes in without knocking, carrying a smoking bundle of incense.',
        'khan: Thursday’s flight! It wants a blessing.',
        'flight: It wants a working aileron. Get that out of here. It gets in the bearings.',
        'khan: Smoke doesn’t get in bearings.',
        'flight: Smoke gets in EVERYTHING. That’s what smoke IS.',
        '--',
        'They’ve had this fight before. Both of them know where the soft places are.',
        'flight: Best head in the family, and you spent it on a drum.',
        'khan: And you spent yours on a lawnmower!',
        'flight: That engine has more thought in it than all three of your goddesses.',
        'For a second Khan says nothing at all.',
        'Then they both turn to you.',
        'khan: Well? Tell her.',
        'flight: Tell HER.',
        { prompt: 'They’re both waiting.', choice: [
          { text: 'Side with Flight. “Take it outside, Khan.”', do: { bond: { flight: 6 }, rivalry: { khan: 6 }, rel: { 'khan:flight': -5 }, flags: { cousinsSide: 'flight' } },
            then: ['khan: Traitor! You lovely, spiteful traitor.', 'She goes. She leaves the incense burning on the sill outside, and the smoke drifts back in through the gap in the window.', 'flight: (to the spar) Thanks.'] },
          { text: 'Side with Khan. “Let her bless the stupid plane.”', do: { bond: { khan: 5, flight: -3 }, rel: { 'khan:flight': -5 }, flags: { cousinsSide: 'khan' } },
            then: [
              'flight: Fine. FINE. Bless it. When it crashes I’m sending you the bill.',
              'Khan blesses it for twenty minutes. Flight solders with her back to both of you.',
              { do: { mail: { from: 'flight', text: ['you could have just said nothing', 'its fine', 'its not fine', 'nvm'] } }, silent: true },
            ] },
          { text: 'Get between them.', kind: true, check: { stat: 'charisma', dc: 320 },
            pass: [
              'player: Bless it from the doorway. And nobody mentions the family again tonight.',
              'They both stare at you. Then Khan kneels in the doorway and prays at the plane under her breath, and Flight lets her.',
              { do: { rel: { 'khan:flight': 8 }, bond: { khan: 2, flight: 2 }, stats: { charisma: 4 }, flags: { cousinsSide: 'peace' } } },
            ],
            fail: ['Neither of them hears a word. You might as well be talking to the lathe.', { do: { rel: { 'khan:flight': -3 } } }] },
          { text: 'Make it worse. Tell Flight that Khan bet you it would crash.', do: { rel: { 'khan:flight': -15 }, rivalry: { khan: 6 }, m: { stress: -6 }, lied: 'flight', flags: { cousinsSide: 'worse' } },
            then: [
              'khan: I did NOT…',
              'flight: Out. Both of you. No. Just her.',
              'Khan goes. She closes the door so softly you barely hear the latch.',
              'Flight works without speaking for an hour. You feel better than you have all week, and a little sick about it.',
            ] },
        ] },
        stamp('grpCousinsAt'),
      ],
    },
    {
      // Khan, after lights out, on whichever side you took.
      id: 'luft.group.cousins.after', pool: 'social:khan', once: true, priority: 3, chance: 0.7,
      when: { all: [{ flag: 'cousinsSide', in: ['flight', 'khan', 'peace', 'worse'] }, ROOM, { notFlag: 'khanLeft' }] },
      title: 'AFTER LIGHTS OUT', sub: 'Room 214',
      beats: [
        'Lights out. Khan’s voice comes across the dark at a normal volume, which means she’s been thinking.',
        { if: { flag: 'cousinsSide', eq: 'flight' }, then: [
          'khan: You took her side.',
          'player: You were being a pain in the ass.',
          'khan: I’m always a pain in the ass. It’s a calling.',
          'khan: No, it was good. Somebody should take her side now and then. Not many people do.',
          { do: { bond: { khan: 3 }, rel: { 'khan:flight': 3 } } },
        ] },
        { if: { flag: 'cousinsSide', eq: 'khan' }, then: [
          'khan: You took my side.',
          'player: You’re welcome.',
          'khan: Don’t do it again. She cries at the soldering bench, where nobody can see.',
          'khan: Go up there tomorrow and take her something with a screw in it.',
          { do: { rel: { 'khan:flight': 3 } } },
        ] },
        { if: { flag: 'cousinsSide', eq: 'peace' }, then: [
          'khan: The doorway. That was clever.',
          'player: I know.',
          'khan: Flora’s been trying to do that for years. Don’t let it go to your head, diplomat.',
          { do: { bond: { khan: 3 } } },
        ] },
        { if: { flag: 'cousinsSide', eq: 'worse' }, then: [
          'khan: I never bet you anything.',
          'player: I know.',
          'A long silence from the other bed.',
          'khan: That was a beautiful, poisonous lie, and I want it back. Go and tell her the truth.',
          { prompt: 'She’s waiting for an answer.', choice: [
            { text: 'Go up and tell Flight the truth.', do: { rel: { 'khan:flight': 10 }, bond: { flight: -2, khan: 3 }, flags: { cousinsSide: 'confessed' } },
              then: ['Flight listens without turning round from the bench.', 'flight: I know. She’d never bet against something she blessed.', 'flight: You’re an asshole, Lüft.', 'She hands you the next wire anyway.'] },
            { text: 'Roll over and go to sleep.', do: { rivalry: { khan: 4 }, bond: { khan: -3 } },
              then: ['At five the next morning she drums the prayer twice as loud as usual, and doesn’t look at you once.'] },
          ] },
        ] },
      ],
    },
    {
      // When the cousins stop speaking altogether.
      id: 'luft.group.cousins.mend', trigger: 'turn', priority: 20, chance: 0.4,
      when: { all: [{ phase: 'program' }, { met: 'khan' }, { met: 'flight' }, { rel: 'khan:flight', lte: -20 }] },
      title: 'THE LONG SILENCE', sub: 'Dormitory B',
      beats: [
        'Khan and Flight haven’t spoken in a month. Khan prays at the far end of the cafeteria now, which most of the cafeteria is grateful for.',
        'Flight has stopped coming down to eat at all.',
        { if: { all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] }, then: [
          'flora: They’ve done this before. Last time it lasted a year.',
          'flora: I can’t sit them down. They know all my tricks. They don’t know yours.',
        ], else: [
          'Flora used to fix these.',
        ] },
        { prompt: 'What do you do?', choice: [
          { text: 'Trick them into the same room.', check: { stat: 'intelligence', dc: 340 },
            pass: [
              'You tell Khan the new glider needs a blessing before its test. You tell Flight that Khan wants to apologise. Neither is true.',
              'Both of them turn up. By the time they work it out they’re arguing about dihedral angles, which for those two is making up.',
              { do: { rel: { 'khan:flight': 25 }, bond: { khan: 3, flight: 3 }, stats: { intelligence: 3 } } },
            ],
            fail: [
              'They both turn up. It takes them about four seconds to work it out, and then they agree on something for the first time in a month: you’re a liar.',
              { do: { rel: { 'khan:flight': 8 }, rivalry: { khan: 3 }, bond: { flight: -2 } } },
            ] },
          { text: 'Go up and talk to Flight.', kind: true, check: { stat: 'charisma', dc: 300 },
            pass: [
              'flight: She thinks I think she’s stupid.',
              'player: Do you?',
              'flight: She’s the cleverest person I know. Don’t you dare tell her.',
              'You tell her that night. Khan doesn’t say anything, but next morning there’s a mandarin outside Flight’s door.',
              { do: { rel: { 'khan:flight': 20 }, bond: { flight: 3 } } },
            ],
            fail: ['flight: Did she send you? She sent you. Get out.', { do: { bond: { flight: -2 } } }] },
          { text: 'Leave it. It’s their family.',
            then: ['It goes on for weeks. Then one morning Flight is sitting at Khan’s table eating Khan’s pickles, and nobody says a word about it.', { do: { rel: { 'khan:flight': 12 } } }] },
        ] },
      ],
    },
    {
      // König and Caviar's room: Lüft knocks for the first time.
      id: 'luft.group.room', pool: 'evening:caviar', once: true, priority: 3, chance: 0.7, card: false,
      when: { all: [{ phase: 'program' }, { bond: 'caviar', gte: 15 }, { calYear: { lte: 2004 } }] },
      title: 'TWO DOORS DOWN', sub: 'König and Caviar’s room',
      beats: [
        'Caviar’s room is two doors down from yours. You’ve never knocked before.',
        'caviar: (through the door) Coming! Sorry! Coming.',
        'The room is split down the middle as if somebody used a ruler. On König’s side the bed is made tight enough to bounce a coin on, and the walls are bare. Caviar’s side is all photographs of a back garden in Victoria and its eleven chickens, and there’s a lamp with a pink shade by her bed.',
        { if: { any: [{ flag: 'konigWar' }, { rivalry: 'konig', gte: 50 }] }, then: [
          'König is on her bed with a book. She looks up, closes it, and walks out past you without a word.',
          'caviar: It’s not you. Sorry. It’s a bit you.',
          'You stay an hour anyway. Caviar introduces you to every chicken.',
          { do: { bond: { caviar: 3 } } },
          { end: true },
        ] },
        'König is on her bed with a book. She looks at you over the top of it for a while. Then she gets up, pulls the desk chair out in front of her chessboard, where a game is half played, and turns the board so you have white.',
        'caviar: (whispering) She never lets my visitors near that board. I don’t have visitors. But she wouldn’t.',
        'You sit down at the board. Caviar talks about her mum’s new hen. König reads, and every so often she reaches over without looking up and moves a black piece.',
        { prompt: 'At ten, Caviar starts to yawn.', choice: [
          { text: 'Say goodnight.', do: { bond: { konig: 3 } },
            then: ['konig: (not looking up) Again.'] },
          { text: 'Ask König, out loud, why she leaves the light on.', if: { seen: 'luft.caviar.konig' }, do: { bond: { caviar: -3, konig: 2 }, rel: { 'caviar:konig': 4 } },
            then: ['Caviar goes scarlet.', 'konig: (to Caviar) You told her.', 'caviar: Sorry!', 'König looks at the pink lamp. Then she gets up and switches it on herself, in front of you, and sits back down.', 'konig: It’s fine.'] },
          { text: 'Stay until Caviar falls asleep.', req: { meter: 'worth', gte: 30 }, lockText: 'They’re being polite. Nobody meant stay.',
            do: { bond: { konig: 5 }, m: { stress: -6, worth: 1 } },
            then: ['Caviar is asleep by half past ten, mid-sentence, with a chicken photo on her chest.', 'König turns the pink lamp down a notch. Not off.', 'konig: (very low) Stay. If you like.', 'You sit in the near-dark with your sister for an hour.'] },
        ] },
      ],
    },
    {
      // Three people who can't sleep. Only works if sound is still the problem.
      id: 'luft.group.kitchen', trigger: 'turn', priority: 15, chance: 0.3,
      when: { all: [{ phase: 'program' }, { trait: 'hyperacusis' }, { morning: ['badsleep', 'shaking'] }, { met: 'flight' }, { met: 'caviar' }, { calYear: { lte: 2004 } }] },
      title: 'TWO A.M.', sub: 'The dormitory kitchen',
      beats: [
        'Two in the morning. You give up on sleep and go down to the dormitory kitchen, where the fridge hums in a key you can stand.',
        'Flight got there first. She’s at the stove in a boiler suit, warming something in a saucepan that isn’t food.',
        'flight: It’s epoxy. It cures better warm. Don’t look at me like that.',
        'Then Caviar comes in, in pyjamas with a cardigan over them, sees the two of you and nearly goes back out.',
        'caviar: Sorry. I can’t sleep. They put my picture in the paper again, and I keep seeing it with my eyes shut.',
        'Flight moves the epoxy off the heat and makes three cocoas in a clean pan, measuring the milk to the millilitre. She says it’s only because the stove’s already hot.',
        { if: { morning: 'shaking' }, then: [
          'Your hands shake so badly the cocoa slops over the rim. Flight takes the mug off you, pours half into a second one and hands it back without a word.',
        ] },
        'Nobody asks anybody why they’re up.',
        { choice: [
          { text: 'Tell them why you’re up.', req: { meter: 'worth', gte: 30 }, lockText: 'They’ve got their own two a.m. They don’t need yours.',
            do: { bond: { flight: 3, caviar: 3 }, rel: { 'flight:caviar': 5 }, m: { stress: -8, worth: 1 } },
            then: [
              'player: Everything’s too loud. It’s always too loud.',
              'caviar: (whispering at once) Oh no. Is this too loud?',
              'flight: I could build you something for that.',
              { if: { seen: 'luft.flight.headset' }, then: ['player: You already did.', 'Flight goes pink to the ears and drinks her cocoa very fast.'],
                else: ['By Monday there are sketches taped to your door.'] },
            ] },
          { text: 'Drink your cocoa and listen to the fridge.', do: { rel: { 'flight:caviar': 4 }, m: { stress: -5 } },
            then: ['At half past three Caviar falls asleep with her head on the table. Flight puts her boiler-suit jacket over her, then pretends she didn’t.'] },
        ] },
      ],
    },
    {
      // A group outing: the Darkness Festival at Ōkunitama Shrine, down the road from Tokyo Racecourse.
      id: 'luft.group.festival', trigger: 'turn', priority: 25, chance: 0.8,
      when: { all: [
        { phase: 'program' }, { calYear: { lte: 2003 } }, { month: 5 }, { half: 'early' },
        { met: 'khan' }, { met: 'flora' }, { met: 'flight' }, { met: 'caviar' }, { notFlag: 'khanLeft' },
        { any: [{ bond: 'khan', gte: 20 }, { bond: 'flora', gte: 20 }] },
      ] },
      title: 'KURAYAMI MATSURI', sub: 'Ōkunitama Shrine, Fuchu · May',
      beats: [
        'Every May the old shrine in Fuchu holds the Darkness Festival. After sunset, six drums the size of small cars are hauled through the streets, and the whole town follows them.',
        'Khan has talked about nothing else since March. Flora made you all eat first. Flight says, twice, that she only came for the drum carriages, and Caviar came because Flora asked her.',
        { if: { trait: 'hyperacusis' }, then: [
          'The first drum goes past, and your ribs ring with it.',
          '!! The second drum starts up behind the first.',
          { if: { owned: 'earplugs' }, then: ['The earplugs take the top off it. The bottom comes up through your shoes.'],
            else: [{ if: { seen: 'luft.flight.headset' }, then: ['Flight’s headset takes the edge off. She checks the fit twice without being asked.'] }] },
        ], else: [
          'You feel the drums more than hear them, six of them going past like slow hearts.',
        ] },
        'khan: CLOSER! Come right up to it! The goddesses are IN the drum!',
        { prompt: 'Khan has her hand out.', choice: [
          { text: 'Take her hand. Go right up to the drum.',
            do: (ctx) => ({ m: ctx.state.traits.includes('hyperacusis') ? { stress: 8, adaptation: 4 } : { stress: -6 }, bond: { khan: 4 }, rivalry: { khan: 2 } }),
            then: ['You stand beside the drum with Khan bellowing hymns at it. Your teeth ache. She’s holding your hand hard enough to hurt, and you don’t let go first.'] },
          { text: 'Hang back with Flora and Caviar.', do: { m: { stress: -6 }, bond: { flora: 3, caviar: 3 } },
            then: ['Flora has a bag of karintō and a spot behind one of the old zelkovas on the shrine avenue, where the noise has to come round the trunk to get to you. When the crowd surges, Caviar holds on to your sleeve.', 'Up ahead you can still hear Khan, over six drums.'] },
          { text: 'Go with Flight to look at the drum carriages.', do: { bond: { flight: 4 }, stats: { intelligence: 3 } },
            then: ['Flight gets one of the festival men to show her the axle on the third drum and asks questions until he walks off.', 'flight: Wooden bearings. They’ve been running these on wooden bearings for hundreds of years.', 'She sounds almost moved.'] },
          { text: 'Slip off home early.',
            do: { m: { stress: -2 }, mail: [{ from: 'khan', text: 'WHERE DID YOU GO you slippery eel ♪♪♪🙏✨ the fourth drum was for YOU' }, { from: 'flora', text: 'Home safe? Lock your door. F.' }] },
            then: ['You’re gone before the second drum. Nobody notices until you’re on the train, when your keitai buzzes twice.', { end: true }] },
        ] },
        '--',
        'On the walk back to the station, Khan asks if you had a good time.',
        { choice: [
          { text: 'Tell her you did.', req: { meter: 'worth', gte: 30 }, lockText: 'Say it and she’ll know it mattered. Just shrug.', do: { bond: { khan: 3 }, m: { worth: 1 } },
            then: ['player: I did.', 'khan: (almost a whisper, for her) I know. I was watching.'] },
          { text: 'Shrug.', then: ['khan: Liar. You smiled at the fourth drum. The goddesses saw.'] },
        ] },
        { do: { rel: { 'khan:flight': 3, 'flora:caviar': 3 } } },
        stamp('grpFestivalAt'),
      ],
    },
    {
      // They notice: the table goes quiet when she sits down hungover.
      id: 'luft.group.hungover', trigger: 'turn', once: false, cooldown: 10, priority: 20, chance: 0.35,
      when: { all: [{ phase: 'program' }, { morning: 'hungover' }, { met: 'khan' }, { met: 'caviar' }, { calYear: { lte: 2004 } }] },
      title: 'BREAKFAST', sub: 'The cafeteria',
      beats: [
        'Breakfast. You carry your tray to the usual table with your sunglasses on indoors.',
        'The table goes quiet when you sit down. Caviar stops in the middle of a story about her mum’s hens and doesn’t pick it up again.',
        { if: { any: [{ suspicion: 'khan', gte: 3 }, { flag: 'khanKnowsDrink' }, { flag: 'khanLeft' }] }, then: [
          'Khan slides a glass of water across to you without looking up from her rice. She’s stopped asking.',
        ], else: [
          'khan: GOOD MORNING, my crumpled little… oh. Oh, look at you.',
        ] },
        { if: { notFlag: 'mowDropped' }, then: [
          'Man O’ War stops behind your chair with her tray and looks at you over her sunglasses, which are better than yours.',
          'manowar: Rough night, Bavaria?',
        ], else: [
          'Over at the middle table, Man O’ War looks your way and says something to the girl beside her. They both laugh.',
        ] },
        { prompt: 'They’re waiting to hear what you’ll say.', choice: [
          { text: 'Lie. “Migraine. It’s the ears.”', then: [
            { if: { lied: 'caviar' }, then: [
              'Caviar nods and looks at her tray. You can watch her not believing you.',
              { do: { suspicion: { caviar: 1 } } },
            ], else: [
              'caviar: Oh no. Do you want my sunglasses? You have sunglasses. Sorry.',
              { do: { lied: 'caviar' }, silent: true },
            ] },
          ] },
          { text: 'Tell the truth. “I drank. Leave it.”', do: { suspicion: { caviar: 1, khan: 1 }, m: { stress: 3 } },
            then: ['caviar: Oh. Okay. Are you… okay? Sorry. Okay.',
              { if: { any: [{ suspicion: 'khan', gte: 3 }, { flag: 'khanKnowsDrink' }, { flag: 'khanLeft' }] },
                then: ['khan: Drink your water.', 'You drink your water.'],
                else: ['khan: (pushing her own glass across) Drink.', 'You drink her water.'] },
            ] },
          { text: 'Take your tray somewhere else.', do: { m: { stress: 3 } },
            then: ['You eat by the window with your back to them. Nobody follows you. Then Caviar does, puts a yoghurt down next to your tray and goes back without saying anything.'] },
        ] },
        { if: { all: [{ bond: 'manowar', lt: 25 }, { chance: 0.5 }] }, then: [
          'By lunch, a girl you’ve never spoken to asks how your head is.',
          { do: { m: { standing: -2 } } },
        ] },
      ],
    },
    {
      // They notice: when she's Breaking, the people who like her close ranks around Room 214.
      id: 'luft.group.quiet', trigger: 'turn', once: false, cooldown: 16, priority: 30, chance: 0.5,
      when: { all: [{ phase: 'program' }, { stressTier: 'breaking' }, { met: 'khan' }, { notFlag: 'khanLeft' }, { bond: 'khan', gte: 30 }, { fn: (ctx) => nearby(ctx).length >= 1 }] },
      title: 'QUIET HOURS', sub: 'Room 214',
      beats: [
        'Somebody has taped a sign to the door of Room 214 in Khan’s enormous handwriting: QUIET HOURS. BY ORDER OF THE GODDESSES.',
        'Inside, the radiator pipe has a towel wrapped round the part that knocks.',
        { if: near('flora'), then: [
          'Flora is sitting on your bed with a thermos of chamomile and a jar of moss.',
          'flora: It doesn’t smell of anything. I checked.',
        ] },
        { if: near('flight'), then: [{ if: { seen: 'luft.flight.headset' },
          then: ['Flight is on the floor fitting new foam to the headset she made you. She says it was due a service.'],
          else: ['Flight is on the floor fixing a rubber strip round your door frame so it shuts without a click. She says she was bored.'] }] },
        { if: near('caviar'), then: [
          'Caviar has brought a packet of biscuits her mum posted from Victoria, the good kind. She apologises every time the wrapper crinkles.',
        ] },
        'Khan isn’t in the room. She’s out in the corridor with her back against the door, shushing anyone who comes past. At one point she shushes a bird.',
        'Nobody asks what’s wrong.',
        { prompt: 'What do you do?', choice: [
          { text: 'Let them stay.', req: { meter: 'worth', gte: 30 }, lockText: 'They’re only being nice. Send them home.',
            do: (ctx) => ({ m: { stress: -18, worth: 2 }, bond: Object.fromEntries(['khan', ...nearby(ctx)].map((id) => [id, 3])) }),
            then: ['You lie down. Somebody puts a blanket over you. You sleep for eleven hours, and when you wake up the sign is still on the door.'] },
          { text: 'Lie down with your face to the wall and say nothing.', do: { m: { stress: -12 } },
            then: ['Nobody leaves. You don’t turn round. Some time after midnight you fall asleep without noticing.'] },
          { text: 'Tell them to go.', do: { m: { stress: -5 } },
            then: ['Nobody argues. It takes a while to gather everything up.', 'Khan doesn’t go. You hear her outside the door until two in the morning, shushing the building.'] },
        ] },
        { do: { rel: { 'khan:flight': 3, 'khan:caviar': 3 } }, silent: true },
        stamp('grpQuietAt'),
      ],
    },
    {
      // Queued four turns after Man O' War collects Flight (luft.group.intro.manowar_flight).
      id: 'luft.group.mow.flight',
      when: { all: [{ flag: 'mowFlight' }, { met: 'flight' }, { calYear: { lte: 2004 } }] },
      title: 'LAST MONTH’S THING', sub: 'Agnes Flight’s room',
      beats: [
        'For three weeks Man O’ War went everywhere in Flight’s goggles. Flight built her a glider of her own and painted it red, white and blue.',
        'Then Man O’ War discovered bouldering.',
        'The red, white and blue glider is on top of Flight’s wardrobe. Flight is soldering, and doesn’t look up when you come in.',
        'flight: She said she’d come Thursday. It’s Saturday.',
        { if: { flag: 'mowFlightWarned' },
          then: ['flight: You told me. I know you told me. Don’t say it.'],
          else: ['flight: It’s fine. I knew what she was like. Everybody knows.'] },
        { prompt: 'Flight keeps soldering.', choice: [
          { text: 'Go and find Man O’ War.', check: { stat: 'charisma', dc: 340 },
            pass: [
              'You find her at the climbing gym, halfway up a wall.',
              'manowar: Oh, shit. Thursday. Okay, I’m a bitch. I’ll come. I’ll come.',
              'She comes on Monday. It’s one afternoon and she spends half of it on the phone, but the red, white and blue glider flies.',
              { do: { rel: { 'manowar:flight': 5 }, bond: { flight: 5 } } },
            ],
            fail: ['manowar: Babe. I’m not her mom.', 'She goes back up the wall.', { do: { bond: { flight: 3 }, add: { mowBored: 1 } } }] },
          { text: 'Sit down and hand her the next wire.', kind: true, do: { bond: { flight: 6 } },
            then: ['At midnight she gets the glider down off the wardrobe. You strip it for parts together, and by one o’clock she’s talking about her own plane again.'] },
          { text: '“She does it to everyone.”', do: { bond: { flight: 3 } },
            then: ['flight: I know. That’s the stupid part.', 'flight: I knew, and I still painted it.'] },
        ] },
        { do: { rel: { 'manowar:flight': -8 }, flags: { mowFlightDropped: true } } },
      ],
    },
    {
      // Flora's monthly table for the Agnes cousins, and a fourth place.
      id: 'luft.group.agnes', pool: 'evening:flora', once: true, priority: 3, chance: 0.6, card: false,
      when: { all: [{ met: 'khan' }, { met: 'flight' }, { calYear: { lte: 2003 } }, { bond: 'flora', gte: 20 }] },
      title: 'THE AGNES TABLE', sub: 'Flora’s room',
      beats: [
        'Once a month Flora gets the Agnes cousins round the low table in her room. Tonight she’s laid a fourth place.',
        'flora: Honorary Agnes. Sit, sweetheart.',
        'Khan made buuz in the dormitory kitchen and set the smoke alarm off twice doing it. Flight has brought a konbini cake and claims the box is structurally interesting. There’s nowhere to put either, because Flora has filled the table with flowers.',
        { if: { rel: 'khan:flight', lte: -20 }, then: [
          'Flight’s cushion stays empty. Khan eats Flight’s share of the buuz as well as her own and doesn’t say her name all evening. Flora leaves the cake in its box.',
        ], else: [{ if: { rel: 'khan:flight', gte: 20 }, then: [
          'Khan and Flight bicker through the whole meal, mostly about whether a dumpling counts as a pressure vessel. Neither of them means any of it. Flora catches your eye across the table and smiles.',
        ], else: [
          'Khan and Flight get through a whole meal without a fight. It’s close twice. Both times Flora puts more food on the plate of whoever was about to start.',
        ] }] },
        'flora: Now. Eureka. Tell us one thing about you. Just one.',
        { choice: [
          { text: 'Tell them about Ibaraki.', do: { bond: { flora: 3, khan: 2 } },
            then: ['You tell them your grandfather answers the phone with one word, “Yes,” and then holds it out to your grandmother, even when it’s for him.', 'khan: I KNEW there was a soft centre in there. Like a buuz.'] },
          { text: 'Tell them about Bavaria.', do: { bond: { flight: 3 }, stats: { intelligence: 2 } },
            then: ['You tell them about the Institute at half past four in the morning: two bells, then two hundred pairs of steel-soled boots on stone.', 'Nobody says anything for a while. Then Flight asks how thick the stone was.'] },
          { text: 'Pass.', do: { rivalry: { khan: 2 } },
            then: ['khan: Coward!', 'flora: Leave her be.', 'Khan does, for very nearly a minute.'] },
        ] },
        { do: { rel: { 'khan:flight': 3, 'flora:khan': 2, 'flora:flight': 2 } } },
      ],
    },
  ],

  // Recap lines when the cast spend their own turns with each other ({a} = her, {b} = the other).
  castLife: {
    khan: { lines: { see: {
      flight: [
        { text: '{a} and {b} argued in the corridor about the goddesses for most of an hour.', when: { rel: 'khan:flight', lte: 10 } },
        '{a} blessed {b}’s new glider. {b} says it flew worse afterwards.',
        { text: '{a} and {b} ate together and only argued twice.', when: { rel: 'khan:flight', gte: 20 } },
        { text: '{a} walked past {b} in the corridor without saying anything. Nobody had seen {a} do that before.', when: { rel: 'khan:flight', lte: -20 } },
      ],
      flora: ['{b} made {a} eat a proper dinner.', '{a} prayed in the greenhouse while {b} watered. {b} asked her to keep it down, and she did.'],
      caviar: [
        { text: '{a} tried to make {b} angry. {b} gave her half a sandwich.', when: { rel: 'khan:caviar', gte: 15 } },
        '{a} preached at {b} in the library until {b} hid in the stacks.',
      ],
      manowar: ['{a} and {b} had a shouting match in the cafeteria. Both of them enjoyed it.'],
      konig: ['{a} prayed at {b} across the training track. {b} kept running.'],
    } } },
    flight: { lines: { see: {
      khan: [
        '{a} let {b} bless a wing spar, under protest.',
        { text: '{a} hasn’t answered {b}’s mail all week.', when: { rel: 'khan:flight', lte: -20 } },
      ],
      flora: ['{b} brought {a} too many flowers again.', '{a} fixed the greenhouse sprinkler for {b} and complained about the plumbing the whole time.'],
      caviar: ['{a} explained lift to {b}. {b} asked good questions.'],
    } } },
    flora: { lines: { see: {
      khan: ['{a} fixed {b}’s collar and picked a leaf out of her hair.', '{a} sat up with {b} until {b} stopped praying and fell asleep.'],
      flight: ['{a} carried a tray up to {b}’s workshop and stayed until she’d eaten it.'],
      caviar: ['{a} taught {b} how to take cuttings.'],
    } } },
    caviar: { lines: { see: {
      konig: ['{a} talked all through dinner in their room, and {b} listened.', '{b} walked {a} past the photographers in the lobby. Nobody took a picture.'],
      manowar: [
        '{b} dragged {a} to a new café. {a} kept her hat on the whole time so nobody would recognise her.',
        { text: '{a} hid in the library to get away from {b}.', when: { rel: 'caviar:manowar', lte: 5 } },
      ],
      flora: ['{b} gave {a} a pot of violets for her windowsill.'],
    } } },
    konig: { lines: { see: {
      caviar: ['{a} walked {b} back from the lobby payphone.', '{a} played {b} at chess with her queen off the board on purpose. {b} lost anyway, and apologised.'],
      manowar: [
        '{a} and {b} trained on the same track without speaking. Neither would leave first.',
        { text: '{b} talked at {a} for an hour. {a} said four words, and {b} has been quoting them since.', when: { rel: 'konig:manowar', gte: 15 } },
      ],
      flight: ['{a} watched {b} fly a glider across the quad and said “Good,” once.'],
    } } },
    manowar: { lines: { see: {
      caviar: ['{a} tried to get {b} onto a magazine cover. {b} said no again.', '{a} took {b} shopping in Shibuya. {b} came back wearing the disguise {a} bought her.'],
      flight: [
        { text: '{a} spent the afternoon in {b}’s workshop. {b} has started leaving the door open.', when: { notFlag: 'mowFlightDropped' } },
        { text: '{a} walked past {b}’s workshop without looking in.', when: { flag: 'mowFlightDropped' } },
      ],
      konig: ['{a} challenged {b} to a lap of the practice track. {b} won by four lengths.', '{a} talked about {b} all through lunch.'],
      khan: ['{a} and {b} out-shouted each other in the cafeteria until a teacher came.'],
      flora: ['{b} gave {a} a flower for her hair. {a} wore it for a day.'],
    } } },
  },
  giftLines: {},
  chatter: {},
  crises: [],

  // Diary entries for the big group moments (written the turn they happen).
  diary: [
    {
      id: 'grp.cousins', priority: 8, once: true,
      when: { fn: (ctx) => ctx.state.flags.grpCousinsAt === ctx.state.absTurn },
      text: (ctx) => ({
        flight: 'Took Flight’s side against Khan. Khan called me a traitor and looked pleased about it. I don’t understand that family.',
        khan: 'Took Khan’s side. Flight sent me four mails about it. The last one said nvm.',
        peace: 'Got Khan and Flight to stop shouting for one whole evening. I should charge.',
        worse: 'Lied to Flight about Khan so I could watch them fight. It worked. I felt better for an hour.',
      }[ctx.state.flags.cousinsSide] || 'Khan and Flight had a fight in front of me. I was no help to anyone.'),
    },
    {
      id: 'grp.quiet', priority: 8, cooldown: 16,
      when: { fn: (ctx) => ctx.state.flags.grpQuietAt === ctx.state.absTurn },
      text: [
        'There was a sign on my door in Khan’s handwriting and she sat outside it all night shushing people, and a bird. I don’t know what you do with people who are kind on purpose.',
        'They came and made the room quiet and nobody asked me anything, and I didn’t thank a single one of them.',
      ],
    },
    {
      id: 'grp.festival', priority: 8, once: true,
      when: { fn: (ctx) => ctx.state.flags.grpFestivalAt === ctx.state.absTurn },
      text: 'Six drums in Fuchu, each one the size of a car, and Khan sang at every single one. I’d go again. Not telling her that.',
    },
  ],
  voice: [],
  dates: [],
};
