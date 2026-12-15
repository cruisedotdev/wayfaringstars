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
        'König’s stretching by the outer track after her laps. She straightens up, all 186 centimeters of her, and Khan has to tip her head right back.',
        'khan: Oh, look at you! Goddesses, you’re enormous!',
        { if: { trait: 'hyperacusis' }, then: ['She says it at hymn volume, right by your shoulder, and your left ear rings for a minute after.'] },
        'König looks at you. Then, on purpose, she looks at Khan instead.',
        { if: { flag: 'motherDead' },
          then: ['khan: The Head of Estate! I’ve been praying against you since January. Three days on water, the last time, till I passed out in the showers! Nothing personal! The goddesses need your sister furious, and you’re the most aggravable thing I’ve found in all of Fuchū.'],
          else: ['khan: The Heiress! I’ve been praying against you since January. Three days on water, the last time, till I passed out in the showers! Nothing personal! The goddesses need your sister furious, and you’re the most aggravable thing I’ve found in all of Fuchū.'] },
        '~ That’s Khan’s whole method: make a runner so angry she runs faster. She’s been doing it to you since your first week.',
        { if: OK, then: [
          'König considers this for some time.',
          'konig: Loud.',
          'khan: Thank you!',
          'konig: (to Khan, not to you) Does it work?',
          'khan: On her? She hates me so much she ran a personal best on Tuesday! Tell her, cutie.',
          'player: …Yeah. Unfortunately.',
          'König nods once and goes back to her stretches. She never says your name, not out here with people watching, and it stings a little.',
          'khan: (all the way home) She called me loud! The whole German language in that head, and she picked loud, for me!',
          { do: { stats: { charisma: 3 } } },
        ], else: [
          'Khan starts the routine she saves for runners she wants furious. It ends, like always, with a finger jabbed into König’s sternum.',
          'König looks down at the finger until Khan takes it back.',
          'konig: No.',
          'Her boots ring on the path all the way to the gate.',
          'khan: (shaking out her finger, delighted) She likes me.',
          'player: She doesn’t like anybody, dude.',
          'khan: She looked at my finger for ten whole seconds! Nobody stares at a finger that long unless they’re fond of whoever’s on the end of it!',
          { do: { rivalry: { konig: 2 } } },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.flight_caviar', pool: 'intro:flight:caviar', once: true, priority: 5, card: false,
      title: 'THURSDAY', sub: 'The quad · a test flight',
      beats: [
        'You bring Caviar to Flight’s test flight on the quad, the radio-controlled glider with the lawnmower engine. Caviar’s brought a thermos and three cups, in case.',
        'flight: Who’s this? I said you could come. I didn’t say bring people.',
        'caviar: Sorry! S-Sorry. I can go. I’m Caviar. Sorry.',
        'flight: I know who you are. Unbeaten at 1,200 meters. You don’t need a brain for 1,200 meters. It’s sixty-nine seconds of turning left.',
        'player: Dude.',
        { if: OK, then: [
          'caviar: No, that’s true. I mostly just go.',
          'Flight opens her mouth for something worse and finds she hasn’t got anything.',
          'caviar: How does it stay up? You don’t have to explain. I only wondered. Sorry.',
          'flight: Lift. Air goes over the top of the wing faster than under it, and that pushes it up. Do you actually want to know, or are you being polite?',
          'caviar: Both? Sorry. Both.',
          'Flight explains for forty minutes. Caviar asks two questions, both good ones. Then the glider crosses the quad and lands in a hedge, and Caviar claps anyway.',
          'flight: (later, to you, not looking) She can come next Thursday. If she wants. I don’t care.',
          { do: { castMood: { flight: 1 } } },
        ], else: [
          'caviar: Sorry.',
          'She apologizes for being a sprinter, then for apologizing, and goes to stand behind you.',
          'Flight launches without another word. The glider lands in a hedge.',
          'player: She brought you tea, dude.',
          'flight: I didn’t ask for tea.',
          'That night your keitai, your flip phone, goes off four times.',
          { do: { mail: { from: 'flight', text: ['was i mean to your friend', 'the brain thing was about sprinting. not about her', 'she can come see the new nose cone if she wants. or not', 'nvm'] } } },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.manowar_flight', pool: 'intro:manowar:flight', once: true, priority: 5, card: false,
      title: 'NEW THING', sub: 'Agnes Flight’s room',
      beats: [
        'Man O’ War stops dead in Flight’s doorway with her mouth open. For about three seconds it’s the quietest you’ve ever seen her.',
        'manowar: Babe. Is that a PROPELLER?',
        { if: { trait: 'hyperacusis' }, then: ['In a room this small it goes straight into your ears, and you press the heel of your hand over the left one.'] },
        'flight: Don’t touch it.',
        'manowar: Did you MAKE this? Like, with your hands?',
        'flight: (going pink) Obviously I made it. What else would I make it with? Don’t touch that either.',
        { if: OK, then: [
          'By eight o’clock Man O’ War is wearing Flight’s goggles, and she’s phoned two people to tell them she’s learning to fly.',
          'manowar: This is my new thing. YOU’RE my new thing! You are so weird, I literally love it.',
          'Over her shoulder, Flight looks at you, red to the ears. She doesn’t know what to do with any of this, and she’s loving it.',
          '~ Man O’ War loves a new thing for about three weeks, and then she drops it.',
          { do: { rel: { 'manowar:flight': 6 } } },
          { prompt: 'Flight’s never been anybody’s new thing before.', choice: [
            { text: 'Say nothing. Let Flight have it while it lasts.', do: { flags: { mowFlight: true }, queue: { id: 'luft.group.mow.flight', in: 4 } } },
            { text: 'Tell Flight, later, what happens when Man O’ War gets bored.', kind: true,
              do: { flags: { mowFlight: true, mowFlightWarned: true }, bond: { flight: 2 }, queue: { id: 'luft.group.mow.flight', in: 4 } },
              then: ['flight: I know what she’s like. I’m not stupid. I’ve got eyes.', 'flight: She said my welds were clean, though. Nobody’s ever said my welds were clean.'] },
          ] },
        ], else: [
          'Then Man O’ War spots the lawnmower engine.',
          'manowar: Wait. Is that a lawnmower? You put a lawnmower in a plane? Oh my goddesses, that’s so resourceful.',
          'She means cheap. Everybody in the room can tell.',
          'flight: GET OUT.',
          { if: { trait: 'hyperacusis' }, then: ['It bounces off the bare walls, and you’re out in the corridor before you’ve decided to move.'] },
          'manowar: (on the stairs) She’s kind of intense, right? Not the fun kind.',
          'player: You called her poor.',
          'manowar: I called her resourceful! That’s a compliment, babe!',
          { do: { castMood: { flight: -1 } } },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.flora_konig', pool: 'intro:flora:konig', once: true, priority: 5, card: false,
      title: 'SUNDAYS', sub: 'The greenhouse behind Dormitory B',
      beats: [
        'You bring König to the greenhouse. She ducks under the door frame, and her head still ends up in the tomato vines.',
        'flora: Oh! So you’re the sister. Goodness, you’re tall..! Sit down, sweetheart, before you knock my sweet peas over.',
        'König sits on an upturned crate, knees up near her chin. You haven’t seen anybody tell her what to do since Bavaria.',
        { if: { flag: 'motherDead' }, then: [
          'flora: I heard about your mother. I’m so sorry, hon.',
          'König looks at the floor between her boots.',
          'konig: Thank you.',
        ] },
        { if: OK, then: [
          'Flora doesn’t ask her anything else. She hands König a pot, a trowel and a basil seedling, and shows her once.',
          'König repots it exactly the way she was shown, pressing the soil down with two fingers.',
          'konig: How much water.',
          'flora: Oh, just enough.',
          'konig: How much is enough.',
          'player: Just give her a number.',
          'flora: A small cup, then! There. That one’s yours. Water it on Sundays.',
          'konig: Sundays.',
          '~ Two weeks later Caviar whispers to you that there’s a basil plant on König’s windowsill, watered at six every Sunday. Nobody’s given your sister anything to look after since she was little.',
          { do: { bond: { konig: 2 }, flags: { konigBasil: true } } },
        ], else: [
          'Flora reaches over to brush the soil off König’s sleeve, the way she does with Khan.',
          'König stands up so fast the vines swing.',
          'konig: Thank you. No.',
          'She ducks out under the baskets and is gone.',
          'flora: (after a while) Nobody’s ever looked after that girl, have they? Not properly.',
          'player: Not really. Her mother fixed her collar before races. That was the whole thing.',
          'flora: Hell. Well, she knows where the door is.',
          'Flora tucks a sprig of rosemary into your jacket pocket, the way she would for Khan, and goes back to her seedlings.',
        ] },
      ],
    },
    {
      id: 'luft.group.intro.caviar_khan', pool: 'intro:caviar:khan', once: true, priority: 5, card: false,
      title: 'THE UNHATEABLE', sub: 'The cafeteria',
      beats: [
        'Khan has been hearing about Caviar for months. You haven’t finished saying her name before Khan has hold of both her hands.',
        'khan: The unbeaten lamb of Victoria! Do you know how many runners hate you? Dozens! Let me help you make it a hundred. A little hate is good for the blood!',
        'Caviar goes pale.',
        'caviar: Oh. Please don’t.',
        { if: OK, then: [
          'Khan does the whole routine anyway, right down to the finger in the sternum. Caviar listens to all of it, then asks whether she’s eaten today.',
          'khan: …I have not.',
          'Caviar gives her half her sandwich: Vegemite, the salty black yeast paste Australians put on everything. Khan eats it in total silence.',
          'khan: (on the way back) It’s hopeless! She can’t be hated. She fed me tar, and smiled, and I said thank you!',
          'player: You could’ve said no.',
          'khan: To that face? Have you SEEN that face?',
          { do: { castMood: { khan: 1 } } },
        ], else: [
          'Khan climbs onto a cafeteria chair.',
          'khan: EVERYONE! BLACK CAVIAR! UNBEATEN! LOOK AT HER!',
          'A hundred chairs scrape round at once to look.',
          { if: { trait: 'hyperacusis' }, then: ['!! The scrape comes back off the cafeteria walls.'] },
          'Caviar is behind you before the echo stops, with a fistful of the back of your shirt. She’s shaking.',
          { do: { castStress: { caviar: 10 } }, silent: true },
          { prompt: 'Khan is still up on the chair.', choice: [
            { text: '“Get down. Now.”', do: { rivalry: { khan: 3 }, bond: { caviar: 3 } },
              then: ['Khan looks at you, then at Caviar’s hand bunched up in your shirt, and climbs down.', 'khan: (at a normal volume) I’m sorry, little lamb. I thought the shy thing was a tactic! Half my year does it before a race. I didn’t know yours was real.', 'A girl at the next table asks if Khan’s done with the chair. Khan hands it over and thanks her.', 'caviar: It’s okay. Sorry. It’s okay, really.'] },
            { text: 'Walk Caviar out through the kitchen door.', kind: true, do: { bond: { caviar: 4 } },
              then: ['She apologizes all the way to the stairwell, for things she didn’t do.', 'Khan finds you both an hour later with three mandarins from the konbini, the convenience store across the street.', 'khan: (quietly, which for her is a normal voice) One each. I’m loud on purpose, always, it’s how I work, but I didn’t look first, and that was careless and stupid of me. I’m sorry, little lamb. Truly. I’ve put a stone in my shoe for it, and it stays there till Sunday.', 'caviar: Oh no. Take it out. Sorry. Please take it out.'] },
          ] },
        ] },
      ],
    },
    {
      id: 'luft.group.intro.konig_manowar', pool: 'intro:konig:manowar', once: true, priority: 5, card: false,
      when: { any: [{ seen: 'luft.y1.fourlengths' }, { calYear: { gte: 2003 } }] },
      title: 'GRUDGE', sub: 'The cafeteria',
      beats: [
        'Man O’ War sees who you’ve brought to the middle table and stops in the middle of a word. So does everybody sitting at it.',
        'manowar: Oh, hell no. Bavaria. You brought HER?',
        { if: { trait: 'hyperacusis' }, then: ['Loud enough that the girl beside her winces too, and you feel it in the hinge of your jaw.'] },
        'König doesn’t sit. Standing, she’s a head above anyone in the room, and she doesn’t look at you once.',
        'manowar: Takarazuka. I had a cold.',
        'konig: Four lengths.',
        { if: OK, then: [
          'manowar: …With a COLD. A bad one!',
          'For a second it could go either way. Then Man O’ War laughs, so loud that two tables over somebody drops a tray.',
          { if: { trait: 'hyperacusis' }, then: ['!! The tray rattles on the tiles until it stops spinning.'] },
          'manowar: Sit down, you giant. Sit! I’m going to beat you next time and I want you to see it coming.',
          'König sits, at the far end of the bench from you. Man O’ War talks at her for an hour.',
          'manowar: …and the syrup comes in a JUG, babe. Like milk.',
          'konig: No.',
          'manowar: You’ve never even been to America!',
          'konig: Syrup doesn’t come in jugs. That’d be stupid.',
        ], else: [
          'manowar: Get her away from my table.',
          'konig: It isn’t yours.',
          'Six girls hold their breath. Man O’ War goes red from the collar up.',
          'König takes an apple out of the bowl in the middle of the table, without asking, and leaves with it.',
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
              'They argue about wing loading, and then about which of them the family likes more.',
              'khan: The whole family likes me best. I write to all of them every month!',
              'flight: You draw them goats.',
              'khan: They LOVE the goats!',
              'Somewhere in there Khan steals Flight’s pickles, and Flight lets her.',
              'flight: (afterwards, to you) She’s unbearable. Same time next week?',
            ] : [
              'They make it as far as the miso soup.',
              'flight: You prayed at my glider.',
              'khan: It NEEDED it!',
              'flight: You BLED on it! It’s a machine! It doesn’t need anything!',
              'khan: Three drops, from my thumb! That’s the least a wing deserves!',
              'They shout. You eat your rice with your shoulders up round your ears.',
            ]),
          ];
          case 'flora:khan': return [
            'Flora’s known Khan since the day she was born. You bring them both to the greenhouse anyway.',
            ...(ok ? [
              'Flora fixes Khan’s collar and picks a leaf out of her hair. Khan allows all of it at about half her usual volume.',
              'khan: (low) Not one word about this, duchess.',
              'player: I didn’t say anything.',
              'khan: Your face said it!',
            ] : [
              'Khan’s in a bad mood. She prays out loud the whole time, hitting herself in the chest with her fist on every line, until Flora asks her, very gently, to take it somewhere else. She does. You can hear her from the far side of the dormitory.',
              'flora: She’ll be back for dinner, sweetheart. She always is.',
            ]),
          ];
          case 'flight:flora': return [
            'Flight and Flora are sisters, and Flight still acts surprised every time Flora turns up with flowers.',
            ok
              ? 'Flora puts a jar of cosmos on the workbench between the lathe and the soldering station. Flight complains about the pollen for ten minutes, sneezes once to prove it, and doesn’t move the jar.'
              : 'Flora moves a box to make room for the jar and knocks it over. Screws everywhere. You spend the evening on your hands and knees picking them up, and Flight doesn’t say a word that isn’t about screws.',
          ];
          case 'caviar:konig': return [
            'You can’t introduce roommates. You can sit with them at lunch, though, which nobody at Tracen ever does with König.',
            ...(ok ? [
              'Caviar does all the talking. König doesn’t look at you once, but when Caviar loses her thread, König tells her where she was.',
              'caviar: (glowing) She LISTENS..!',
              'player: Yeah. She always did.',
            ] : [
              'Caviar does all the talking, and König says nothing at all. By dessert Caviar is apologizing for talking so much.',
            ]),
          ];
          default: return [`You sit ${nick(ctx, ctx.pair?.[0])} and ${nick(ctx, ctx.pair?.[1])} at the same table. They already know each other, so they spend most of dinner arguing about the curry.`];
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
            ok ? 'By the second cup of tea they’ve found something to complain about together, first the curry, then you. They’re laughing, so you let them.'
              : `${a} says something. ${b} takes it the wrong way. You spend the rest of lunch explaining what each of them meant.`,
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
        'Lunch at Man O’ War’s middle table, with six girls who laugh on cue. She’s kept you the seat on her left. Caviar’s on her right, with a tray she hasn’t touched.',
        { if: { all: [{ flag: 'mowNews', gte: 1 }, { lastRace: { won: true, recent: 2 } }] }, then: [
          'manowar: EVERYBODY. EVERYBODY! Bavaria won. Tell them, babe. Do the bit where you passed people.',
          { if: { trait: 'hyperacusis' }, then: ['She yells it a foot from your head, and for a few seconds everything else goes muffled.'] },
          'player: Okay, so, last corner, I’m on the outside, and this girl from Kyoto keeps…',
          'manowar: Skip to the passing!',
          'You skip to the passing. The table laughs in the right places. By the end Man O’ War is looking round for the next thing.',
          { do: { flags: { mowNews: 0, mowBored: 0 } }, silent: true },
        ], else: [
          'manowar: Okay. Who has news? Somebody has to have news. I am literally dying.',
          'A girl at the far end says she got a new pencil case.',
          'manowar: Babe. No.',
          'Nobody else has anything.',
        ] },
        'Her eyes land on Caviar.',
        'manowar: And THIS one. A magazine wants her on the cover, and she said no. Who says no to a cover?',
        'manowar: I’d kill for a cover! She gets asked and goes no thank you!',
        'Every face at the table turns. Caviar’s holding her chopsticks so tight they rattle against each other.',
        'caviar: I just… I don’t want people knowing my face. S-Sorry.',
        { prompt: 'Caviar looks at you.', choice: [
          { text: 'Pull the table onto yourself. Tell them about your ears, every gruesome detail.', kind: true, do: { bond: { caviar: 5 }, stats: { charisma: 3 } },
            then: ['player: You want gross? At the intake ceremony, when the tuba hit, my ear rang so hard I could taste it. Like licking a battery. For an hour.', 'By the end two girls have pushed their trays away, and nobody’s looking at Caviar anymore.', 'manowar: That is DISGUSTING. Do the tuba part again.', 'Across the table, Caviar mouths “thank you,” twice.'] },
          { text: 'Tell Man O’ War to leave her alone.', check: { stat: 'charisma', dc: 320 },
            pass: ['manowar: Okay! Goddesses. Somebody’s protective.', 'manowar: New topic. You, with the bangs. Walk me through it.', 'The girl says she cut them herself. Man O’ War says she can tell. Under the table, Caviar taps your foot twice with hers, which means thank you.', { do: { bond: { caviar: 5 } } }],
            fail: ['manowar: Sorry, is this your table?', 'Six girls laugh on cue. Caviar stares at her tray.', { do: { m: { stress: 6 }, bond: { manowar: -3, caviar: 2 } } }] },
          { text: 'Let it play out. It isn’t your table.',
            then: ['Caviar mumbles something about phoning her parents and leaves before dessert. Man O’ War doesn’t notice she’s gone. You do, and you’re ashamed of yourself all afternoon.', { do: { bond: { caviar: -2 }, rel: { 'caviar:manowar': -4 }, castStress: { caviar: 8 } } }] },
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
        'Khan drops to a hum at once.',
        'player: …How did you do that?',
        'flora: Practice. She bit me when she was four.',
        'khan: You took my frog.',
        'flora: I did take her frog.',
        'Flora sits her on an upturned crate and rubs a smudge of incense ash off her cheek with a licked thumb, then the wax off her knuckles from this morning’s candles. Khan scowls and lets her.',
        { choice: [
          { text: 'Tease Khan about it. Mercilessly.', do: { rivalry: { khan: 5 } },
            then: ['player: Aw. Does the big scary prophet need her face washed?', 'khan: Laugh, then, you smug little gremlin. You’re next.', 'You are. Flora finds a twig in your hair.'] },
          { text: 'Ask Flora what Khan was like when she was little.', do: { bond: { flora: 3 }, rivalry: { khan: 2 } },
            then: ['flora: Oh, she followed me everywhere. If I sat down, she sat on me! And she talked the whole time, even then.', 'khan: Somebody in that house had to talk!'] },
          { text: 'Let Flora fuss over you too.', req: { meter: 'worth', gte: 30 }, lockText: 'That’s Khan’s. Don’t go taking it off her.',
            do: { bond: { flora: 4 }, m: { stress: -6, worth: 1 } },
            then: ['Flora does up the button you missed this morning and tucks a sprig of rosemary behind your ear. You let her, red to the tips of your ears.', 'khan: Welcome to the family, cutie. It’s humiliating.'] },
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
        'You’re holding a wing spar steady for Flight when Khan comes in without knocking, waving a smoking bundle of incense.',
        'khan: Thursday’s flight! I’ve come to bless it! I burned a lock of my hair for it at dawn, so it’s a strong one!',
        'flight: It needs a working aileron. Get that out of here. It gets in the bearings.',
        'khan: Smoke doesn’t get in bearings.',
        'flight: Smoke is particulate. Particulate gets in EVERYTHING. That’s what smoke IS.',
        { if: { trait: 'hyperacusis' }, then: ['Your ears fold back on their own, and the spar wobbles in your hands.'] },
        '--',
        'khan: The goddesses don’t care about your bearings!',
        'flight: Well, I do!',
        'player: Can somebody take this spar? My arms are dying.',
        'Nobody takes the spar. They’ve had this fight before, and both of them know exactly what hurts.',
        'flight: Best head in the family, and you spent it on a drum.',
        'khan: And you spent yours on a lawnmower!',
        'flight: That engine has more thought in it than all three of your goddesses.',
        'Khan doesn’t say anything. You’ve never once seen her with nothing to say.',
        'Then they both turn round to you.',
        'khan: Well? Tell her.',
        'flight: Tell HER.',
        'player: Dude. Why is it me?',
        { prompt: 'They’re both waiting.', choice: [
          { text: 'Side with Flight. “Take it outside, Khan.”', do: { bond: { flight: 6 }, rivalry: { khan: 6 }, rel: { 'khan:flight': -5 }, flags: { cousinsSide: 'flight' } },
            then: ['khan: Traitor! You lovely, spiteful traitor.', 'She goes. She leaves the incense burning on the sill outside, and the smoke drifts back in through the window.', 'flight: (to the spar, not to you) Thanks.'] },
          { text: 'Side with Khan. “Let her bless the stupid plane.”', do: { bond: { khan: 5, flight: -3 }, rel: { 'khan:flight': -5 }, flags: { cousinsSide: 'khan' } },
            then: [
              'flight: Fine. FINE. Bless it. When it crashes I’m sending you the bill.',
              'Khan blesses it for twenty minutes, at a volume she swears is reverent. Flight solders with her back to both of you.',
              { do: { mail: { from: 'flight', text: ['you could have just said nothing', 'its fine', 'its not fine', 'nvm'] } }, silent: true },
            ] },
          { text: 'Get between them.', kind: true, check: { stat: 'charisma', dc: 320 },
            pass: [
              'player: Bless it from the doorway. And nobody says the word “family” again tonight.',
              'They both stare at you. Then Khan kneels in the doorway and prays at the plane under her breath, and Flight lets her.',
              { do: { rel: { 'khan:flight': 8 }, bond: { khan: 2, flight: 2 }, stats: { charisma: 4 }, flags: { cousinsSide: 'peace' } } },
            ],
            fail: ['Neither of them hears a word you say.', { do: { rel: { 'khan:flight': -3 } } }] },
          { text: 'Make it worse. Tell Flight that Khan bet you it would crash.', do: { rel: { 'khan:flight': -15 }, rivalry: { khan: 6 }, m: { stress: -6 }, lied: 'flight', flags: { cousinsSide: 'worse' } },
            then: [
              'khan: I did NOT…! Lüft!',
              'flight: Out. Both of you. No. Just her.',
              'Khan goes. She shuts the door so softly you barely hear the latch, and that’s how you know you really got her.',
              'Flight works without speaking for an hour. You feel better than you have all week. Then you feel sick about it, and that part lasts longer.',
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
        'Lights out. Khan’s voice comes across the dark at a normal volume, and Khan only uses a normal volume when she’s been thinking.',
        { if: { flag: 'cousinsSide', eq: 'flight' }, then: [
          'khan: You took her side.',
          'player: You were being a pain in the ass.',
          'khan: I’m always a pain in the ass! It’s a calling.',
          'The radiator knocks twice.',
          'player: Was that the radiator or next door?',
          'khan: Radiator. Next door knocks in threes.',
          'khan: No, it was good. Somebody should take that prickly little genius’s side now and then. Everyone takes mine, because I’m loud. Nobody ever takes Flight’s.',
          { do: { bond: { khan: 3 }, rel: { 'khan:flight': 3 } } },
        ] },
        { if: { flag: 'cousinsSide', eq: 'khan' }, then: [
          'khan: You took my side.',
          'player: You’re welcome.',
          'khan: Don’t do it again. She cries at her soldering bench, with the door shut, where she thinks nobody can hear.',
          'khan: Go up there tomorrow and take her something with a screw in it.',
          { do: { rel: { 'khan:flight': 3 } } },
        ] },
        { if: { flag: 'cousinsSide', eq: 'peace' }, then: [
          'khan: The doorway! That was clever.',
          'player: It was the only thing I could think of.',
          'khan: Flora’s been trying to get us to do that for years. With cakes! Don’t let it go to your head, diplomat.',
          { do: { bond: { khan: 3 } } },
        ] },
        { if: { flag: 'cousinsSide', eq: 'worse' }, then: [
          'khan: I never bet you anything.',
          'player: I know.',
          'Nothing from the other bed, for so long you think she’s fallen asleep.',
          'khan: That was a beautiful lie. A beautiful, poisonous little lie. You know what the goddesses do with liars? They take the tongue, one slice a night, forever. Go and tell her the truth.',
          { prompt: 'She’s waiting for an answer.', choice: [
            { text: 'Go up and tell Flight the truth.', do: { rel: { 'khan:flight': 10 }, bond: { flight: -2, khan: 3 }, flags: { cousinsSide: 'confessed' } },
              then: ['Flight listens without turning round from the bench.', 'flight: I know. She’d never bet against something she blessed.', 'flight: You’re an asshole, Lüft.', 'flight: Hold this. Don’t talk.'] },
            { text: 'Roll over and go to sleep.', do: { rivalry: { khan: 4 }, bond: { khan: -3 } },
              then: ['At five the next morning she takes her drum out into the corridor to pray, so it’s quieter for you, and she doesn’t say good morning.'] },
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
        'Khan and Flight haven’t spoken in a month. Khan prays at the far end of the cafeteria now, and she’s stopped eating lunch. It’s a fast, she says, until Flight apologizes.',
        'Flight’s stopped coming down to eat at all. She’s living on konbini rice balls.',
        { if: { all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] }, then: [
          'flora: They’ve done this before, sweetheart. Last time it lasted a year. I carried two birthday cakes to two different rooms.',
          'flora: Hell, I can’t sit them down again. They know all my tricks. They don’t know yours.',
        ], else: [
          'There’s nobody to fix it but you.',
        ] },
        { prompt: 'What do you do?', choice: [
          { text: 'Trick them into the same room.', check: { stat: 'intelligence', dc: 340 },
            pass: [
              'You tell Khan the new glider needs a blessing before its test. You tell Flight that Khan wants to apologize. Neither is true.',
              'They both turn up. By the time they work it out they’re arguing about dihedral angles, the tilt of the wings, which for those two is making up.',
              { do: { rel: { 'khan:flight': 25 }, bond: { khan: 3, flight: 3 }, stats: { intelligence: 3 } } },
            ],
            fail: [
              'They both turn up. It takes them about four seconds to work it out, and then they agree on something for the first time in a month: you’re a liar.',
              'khan: A conniving, two-faced little weasel!',
              'flight: Yeah. What she said.',
              { do: { rel: { 'khan:flight': 8 }, rivalry: { khan: 3 }, bond: { flight: -2 } } },
            ] },
          { text: 'Go up and talk to Flight.', kind: true, check: { stat: 'charisma', dc: 300 },
            pass: [
              'flight: She thinks I think she’s stupid.',
              'player: Do you?',
              'flight: No! She’s the cleverest person I know. She could’ve built anything, and she gave it all to the goddesses. Don’t you dare tell her I said that.',
              'You tell her that night. Khan doesn’t say anything for almost a minute. Next morning you watch her leave a mandarin outside Flight’s door, knock, and run off down the stairs, because she can’t say sorry to her face yet.',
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
        'caviar: (through the door) Coming! Sorry! Coming..!',
        'The room is split straight down the middle. König’s side: a tight bed, bare walls, a desk fan on high. Caviar’s side: photos of a back garden in Victoria and its eleven chickens, and a pink lamp.',
        { if: { any: [{ flag: 'konigWar' }, { rivalry: 'konig', gte: 50 }] }, then: [
          'König’s on her bed with a book. She looks up, closes it, and walks out past you without a word.',
          'caviar: It’s not you. Sorry. It’s a bit you.',
          'You stay an hour anyway. Caviar shows you photos of all eleven chickens and tells you their names.',
          { do: { bond: { caviar: 3 } } },
          { end: true },
        ] },
        'König is on her bed with a book. She looks at you over the top of it for a while. Then she gets up, pulls the desk chair out in front of her chessboard, where a game is half played, and turns the board so you have white.',
        'caviar: (whispering) She never lets my visitors near that board. I don’t have visitors. But she wouldn’t.',
        'caviar: Can we turn the fan off? Just while Lüft’s here?',
        'konig: No.',
        'caviar: (to you) She has it on high in winter. In WINTER! I sleep in a beanie. Sorry. I’m not complaining. I am a bit.',
        'König turns the fan down to its lowest notch anyway, still reading.',
        'You sit down at the board. Caviar tells you about her mum’s new hen. König reads, and every so often reaches over without looking up and moves a black piece.',
        { prompt: 'At ten, Caviar starts to yawn.', choice: [
          { text: 'Say goodnight.', do: { bond: { konig: 3 } },
            then: ['konig: (not looking up) Again.', 'Back in 214 you work out that she meant come back.'] },
          { text: 'Ask König, out loud, why she leaves the light on.', if: { seen: 'luft.caviar.konig' }, do: { bond: { caviar: -3, konig: 2 }, rel: { 'caviar:konig': 4 } },
            then: ['Caviar goes scarlet to the tips of her ears.', 'konig: (to Caviar) You told her.', 'caviar: S-Sorry!', 'König looks at the pink lamp. Then she gets up and switches it on herself, in front of you, and sits back down.', 'konig: It’s fine. It’s a lamp. Lamps are for being on.'] },
          { text: 'Stay until Caviar falls asleep.', req: { meter: 'worth', gte: 30 }, lockText: 'They’re being polite. Nobody meant stay.',
            do: { bond: { konig: 5 }, m: { stress: -6, worth: 1 } },
            then: ['Caviar is asleep by half past ten, mid-sentence, with a chicken photo on her chest.', 'König turns the pink lamp down a notch, but not off.', 'konig: (very low, in German) Bleib. Wenn du willst.', '~ Stay. If you want.', 'You sit in the near-dark with your sister for an hour, and it’s the best hour you’ve had in months.'] },
        ] },
      ],
    },
    {
      // Three people who can't sleep. Only works if sound is still the problem.
      id: 'luft.group.kitchen', trigger: 'turn', priority: 15, chance: 0.3,
      when: { all: [{ phase: 'program' }, { trait: 'hyperacusis' }, { morning: ['badsleep', 'shaking'] }, { met: 'flight' }, { met: 'caviar' }, { calYear: { lte: 2004 } }] },
      title: 'TWO A.M.', sub: 'The dormitory kitchen',
      beats: [
        'Two in the morning. You give up on sleep and go down to the dormitory kitchen, where the fridge hums low and steady in a key you can actually stand.',
        'Flight got there first. She’s at the stove in a boiler suit, warming something in a saucepan that definitely isn’t food.',
        'flight: It’s epoxy. Glue, basically. It cures better warm. Don’t look at me like that.',
        'player: That’s the pan the second floor makes ramen in.',
        'flight: Different pan. Obviously. I’m not an animal.',
        'Then Caviar comes in, in pajamas with a cardigan over them, sees the two of you and nearly goes straight back out.',
        'caviar: Sorry. I can’t sleep. They put my picture in the paper again, with my mouth open, and Mum’s stuck it on the fridge at home, and I keep seeing it with my eyes shut.',
        'Flight moves the epoxy off the heat and makes three cocoas in a clean pan, measuring the milk to the milliliter. She says it’s only because the stove’s already hot.',
        'flight: That fridge is dying, by the way. Compressor. That’s why it hums so low.',
        'player: Don’t. It’s the only thing in this building I like.',
        { if: { morning: 'shaking' }, then: [
          'Your hands shake so badly the cocoa slops over the rim. Flight takes the mug off you, pours half into a second one, and hands it back without a word.',
        ] },
        'Nobody asks anybody why they’re up.',
        { choice: [
          { text: 'Tell them why you’re up.', req: { meter: 'worth', gte: 30 }, lockText: 'They’ve got their own problems. They don’t need yours.',
            do: { bond: { flight: 3, caviar: 3 }, rel: { 'flight:caviar': 5 }, m: { stress: -8, worth: 1 } },
            then: [
              'player: Everything’s too loud. It’s always too loud. Down here it’s just the fridge, so I come and sit with the fridge. That’s the big secret.',
              'caviar: (whispering at once) Oh no. Is this too loud? Am I too loud?',
              'flight: I could build you something for that.',
              { if: { seen: 'luft.flight.headset' }, then: ['player: You already did.', 'Flight goes pink to the ears and drinks her cocoa so fast she burns her tongue.'],
                else: ['By Monday there are sketches taped to your door, with measurements.'] },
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
      title: 'KURAYAMI MATSURI', sub: 'Ōkunitama Shrine, Fuchū · May',
      beats: [
        'Every May, Ōkunitama Shrine in Fuchū holds the Kurayami Matsuri, the Darkness Festival: after sunset six drums the size of small cars are hauled through the streets, and the whole town follows.',
        'Khan has talked about nothing else since March. Flora made you all eat first. Flight says, twice, that she only came for the drum carriages, and Caviar came because Flora asked her.',
        'caviar: Is it always this crowded? Sorry. I can see it’s crowded.',
        'flora: Hold hands so you don’t lose each other, sweethearts!',
        { if: { trait: 'hyperacusis' }, then: [
          'The first drum goes past, and your ribs ring with it like a bell.',
          '!! The second drum starts up behind the first.',
          { if: { owned: 'earplugs' }, then: ['The earplugs cut the worst of it. You still feel the bass come up through the soles of your shoes and into your knees.'],
            else: [{ if: { seen: 'luft.flight.headset' }, then: ['Flight’s headset takes the edge off. She checks the fit twice without being asked.'] }] },
        ], else: [
          'You feel the drums more than you hear them, all six going past one after another.',
        ] },
        'khan: CLOSER! Come right up to it! The goddesses are IN the drum!',
        'khan: (in your ear, as gently as anyone can over six drums) If it’s too much, squeeze twice and we run. I promise.',
        { prompt: 'Khan has her hand out.', choice: [
          { text: 'Take her hand. Go right up to the drum.',
            do: (ctx) => ({ m: ctx.state.traits.includes('hyperacusis') ? { stress: 8, adaptation: 4 } : { stress: -6 }, bond: { khan: 4 }, rivalry: { khan: 2 } }),
            then: ['You stand beside the drum with Khan bellowing hymns at it. She’s cut her thumb and pressed it to the wood, and there’s a red print on the drum now. Your teeth ache. She’s holding your hand hard enough to hurt, and you don’t squeeze twice, and you don’t let go first.'] },
          { text: 'Hang back with Flora and Caviar.', do: { m: { stress: -6 }, bond: { flora: 3, caviar: 3 } },
            then: ['Flora has a bag of karintō, sticks of fried dough in brown sugar, and a spot behind one of the old zelkova trees, where the noise has to come round the trunk to get to you. When the crowd surges, Caviar grabs your sleeve.', 'flora: It’s quieter back here, sweetheart. I found this spot last year.', 'Up ahead you can still hear Khan, over six drums.'] },
          { text: 'Go with Flight to look at the drum carriages.', do: { bond: { flight: 4 }, stats: { intelligence: 3 } },
            then: ['Flight gets one of the festival men to show her the axle on the third drum and asks him questions until he walks off.', 'flight: Wooden bearings. They’ve been running these on wooden bearings for hundreds of years.', 'Her voice goes funny on “hundreds,” and you realize she’s about to cry over an axle.'] },
          { text: 'Slip off home early.',
            do: { m: { stress: -2 }, mail: [{ from: 'khan', text: 'Where did you go? The fourth drum was for you! I gave it my blood, and you were not there. I am furious. Sleep well.' }, { from: 'flora', text: 'Home safe? Lock your door. F.' }] },
            then: ['You’re gone before the third drum. Nobody notices until you’re on the train, when your keitai buzzes twice.', { end: true }] },
        ] },
        '--',
        'On the walk back to the station, Khan asks if you had a good time.',
        { choice: [
          { text: 'Tell her you did.', req: { meter: 'worth', gte: 30 }, lockText: 'Say it and she’ll know it mattered. Just shrug.', do: { bond: { khan: 3 }, m: { worth: 1 } },
            then: ['player: I did.', 'khan: (almost a whisper, for her) I know. I was watching. Your ears came up at the fourth drum, both of them.'] },
          { text: 'Shrug.', then: ['khan: Liar! A filthy little festival liar! You smiled at the fourth drum. The goddesses saw, and so did I.'] },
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
        'Breakfast. You carry your tray to the usual table with your sunglasses on indoors and a pounding headache.',
        'The table goes quiet when you sit down. Caviar stops in the middle of a story about her mum’s hens and doesn’t pick it up again.',
        { if: { any: [{ suspicion: 'khan', gte: 3 }, { flag: 'khanKnowsDrink' }, { flag: 'khanLeft' }] }, then: [
          'Khan slides a glass of water across to you without looking up from her rice. She’s stopped asking.',
        ], else: [
          'khan: GOOD MORNING, my crumpled little… oh. Oh, look at you.',
          { if: { trait: 'hyperacusis' }, then: ['On top of the hangover it’s like somebody kicked a metal bucket down the inside of your skull.'] },
        ] },
        { if: { notFlag: 'mowDropped' }, then: [
          'Man O’ War stops behind your chair with her tray and looks at you over her sunglasses, which are better than yours.',
          'manowar: Rough night, Bavaria? Those are tragic sunglasses.',
          'player: Konbini.',
          'manowar: Babe. No. We’re going to Shibuya on Saturday.',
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
                then: ['khan: Drink your water. All of it, where I can see.', 'You drink your water.'],
                else: ['khan: (very quietly, pushing her own glass across) Drink that. All of it, you sorry little German. And whoever sold it to you, may their teeth rot in their head.', 'You drink her water.'] },
            ] },
          { text: 'Take your tray somewhere else.', do: { m: { stress: 3 } },
            then: ['You eat by the window with your back to them. Then Caviar comes over, puts a yogurt down next to your tray and goes back without a word.'] },
        ] },
        { if: { all: [{ bond: 'manowar', lt: 25 }, { chance: 0.5 }] }, then: [
          'By lunch, a girl you’ve never spoken to asks how your head is. Man O’ War tells everybody everything.',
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
        'Inside, somebody’s wrapped a towel round the radiator pipe where it knocks.',
        { if: near('flora'), then: [
          'Flora’s sitting on the end of your bed with a thermos of chamomile and a jar of moss.',
          'flora: It doesn’t smell of anything. I checked. I thought you’d like something green.',
        ] },
        { if: near('flight'), then: [{ if: { seen: 'luft.flight.headset' },
          then: ['Flight’s on the floor fitting new foam into the headset she made you. She says it was due a service anyway.'],
          else: ['Flight is on the floor fixing a rubber strip round your door frame so it shuts without a click. She says she was bored.'] }] },
        { if: near('caviar'), then: [
          'Caviar’s brought Tim Tams her mum posted from Victoria, and apologizes every time the wrapper crinkles.',
        ] },
        'Khan isn’t in the room. She’s out in the corridor with her back against the door, shushing anybody who comes past.',
        'khan: (through the door, low, which carries anyway) Nobody’s going to ask you anything, my gloomy one. That’s the rule tonight. I swore it at the shelf and fasted on it, so it holds. No thank-yous either. We’re going to sit here and be boring at you until you feel better.',
        'khan: Shhh! Yes, you. I know it’s your corridor too. Walk on your toes, or I’ll pray them broken.',
        'Nobody asks what’s wrong.',
        { prompt: 'What do you do?', choice: [
          { text: 'Let them stay.', req: { meter: 'worth', gte: 30 }, lockText: 'They’re only being nice. Send them home.',
            do: (ctx) => ({ m: { stress: -18, worth: 2 }, bond: Object.fromEntries(['khan', ...nearby(ctx)].map((id) => [id, 3])) }),
            then: ['You lie down. Somebody puts a blanket over you. You sleep for eleven hours, and for once Khan doesn’t play the drum at five.'] },
          { text: 'Lie down with your face to the wall and say nothing.', do: { m: { stress: -12 } },
            then: ['Nobody leaves. You don’t turn round. Some time after midnight you fall asleep, with somebody’s hand on the blanket over your ankle.'] },
          { text: 'Tell them to go.', do: { m: { stress: -5 } },
            then: ['Nobody argues. It takes a while to gather everything up.', 'Khan doesn’t go. You hear her out there till two in the morning, shushing the whole building.'] },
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
        'Then Man O’ War discovered bouldering, climbing short walls with no ropes, and that was that.',
        'The red, white and blue glider’s on top of Flight’s wardrobe now. Flight’s soldering, and doesn’t look up when you come in.',
        'flight: She said she’d come Thursday. It’s Saturday. I did fifty stars on Wednesday night, because her flag has fifty. With a toothpick.',
        { if: { flag: 'mowFlightWarned' },
          then: ['flight: You told me. I know you told me. Don’t say it.'],
          else: ['flight: It’s fine. I knew what she was like. Everybody knows.'] },
        { prompt: 'Flight keeps soldering.', choice: [
          { text: 'Go and find Man O’ War.', check: { stat: 'charisma', dc: 340 },
            pass: [
              'You find her at the climbing gym by the station, halfway up a wall, chalk up to her elbows.',
              'manowar: Oh, shit. THURSDAY. Okay, okay, I’m a bitch. I’ll come. I’ll come!',
              { if: { trait: 'hyperacusis' }, then: ['It goes round the gym’s concrete twice, and you screw your eyes shut till it’s gone.'] },
              'She comes on Monday. It’s one afternoon, and she spends half of it on her keitai, but the red, white and blue glider flies.',
              { do: { rel: { 'manowar:flight': 5 }, bond: { flight: 5 } } },
            ],
            fail: ['manowar: Babe. I’m not her mom.', 'She goes back up the wall.', { do: { bond: { flight: 3 }, add: { mowBored: 1 } } }] },
          { text: 'Sit down and hand her the next wire.', kind: true, do: { bond: { flight: 6 } },
            then: ['At midnight she gets the glider down off the wardrobe. You strip it for parts together, and by one she’s talking about her own plane again.'] },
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
        'Once a month Flora has her sister and Khan round to the low table in her room. Tonight she’s laid a fourth place.',
        'flora: Honorary Agnes! Sit, sit, sweetheart. Mind the vase.',
        'Khan made buuz in the dorm kitchen, Mongolian dumplings full of mutton and onion, and set the smoke alarm off twice. Flight’s sent a konbini cake. Flora’s filled the table with flowers, so there’s nowhere to put either.',
        { if: { rel: 'khan:flight', lte: -20 }, then: [
          'Flight dropped the cake at the door and went back upstairs. Khan eats Flight’s buuz as well as her own and doesn’t say her name once. Flora leaves the cake in its box.',
        ], else: [{ if: { rel: 'khan:flight', gte: 20 }, then: [
          'Khan and Flight bicker through the whole meal, mostly about whether a dumpling counts as a pressure vessel, and neither means a word of it. Flora catches your eye and smiles.',
          'flight: It IS a pressure vessel. The broth’s sealed in, it heats, it squirts. That’s physics.',
          'khan: Don’t you call my grandmother’s dumpling a vessel!',
        ], else: [
          'Khan and Flight get through a whole meal without a fight. It’s close twice. Both times Flora puts more food on the plate of whoever was about to start.',
        ] }] },
        'flora: Now. Eureka. Tell us one thing about you. Just one.',
        { choice: [
          { text: 'Tell them about Ibaraki.', do: { bond: { flora: 3, khan: 2 } },
            then: ['You tell them about your grandfather, who answers the phone with one word, “Yes,” and holds it out to your grandmother every single time, even when it’s for him.', 'khan: I KNEW there was a soft center in there! Like a buuz!',
              { if: { trait: 'hyperacusis' }, then: ['The “KNEW” goes straight through your back teeth.'] },
              'player: Don’t make it weird.'] },
          { text: 'Tell them about Bavaria.', do: { bond: { flight: 3 }, stats: { intelligence: 2 } },
            then: ['You tell them about the Institute, the house’s school in Bavaria, at half past four in the morning: two bells, then two hundred pairs of steel-soled boots on stone.', 'Nobody says anything for a while. Then Flight asks how thick the stone was.', 'khan: Flight..!', 'flight: What? It matters! It changes the whole sound!'] },
          { text: 'Pass.', do: { rivalry: { khan: 2 } },
            then: ['khan: Coward! You know where cowards go when they die? Somewhere cold, where crows eat their eyes. Forever!', 'flora: Leave her be, Khan.', 'Khan does, for very nearly a minute. Then she starts guessing out loud, each guess worse than the last, until Flora throws a cushion at her.'] },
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
        '{a} fasted three days for {b}’s new glider. {b} says it flew worse afterwards.',
        { text: '{a} and {b} ate together and only argued twice.', when: { rel: 'khan:flight', gte: 20 } },
        { text: '{a} walked past {b} in the corridor without saying anything. Nobody had seen {a} do that before.', when: { rel: 'khan:flight', lte: -20 } },
      ],
      flora: ['{b} made {a} eat a proper dinner.', '{a} prayed in the greenhouse while {b} watered. {b} asked her to keep it down, and she did.'],
      caviar: [
        { text: '{a} tried to make {b} angry. {b} gave her half a sandwich.', when: { rel: 'khan:caviar', gte: 15 } },
        '{a} told {b} what happens to heathens after they die, in detail, until {b} hid in the library stacks.',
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
        '{b} dragged {a} to a new café. {a} kept her hat on the whole time so nobody would recognize her.',
        { text: '{a} hid in the library to get away from {b}.', when: { rel: 'caviar:manowar', lte: 5 } },
      ],
      flora: ['{b} gave {a} a pot of violets for her windowsill.'],
    } } },
    konig: { lines: { see: {
      caviar: ['{a} walked {b} back from the lobby payphone.', '{a} played {b} at chess with her queen off the board on purpose. {b} lost anyway, and apologized.'],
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
        flight: 'Took Flight’s side against Khan. Khan called me a traitor and looked pleased about it. I don’t understand that family. I kind of want to.',
        khan: 'Took Khan’s side. Flight sent me four mails about it. The last one said nvm.',
        peace: 'Got Khan and Flight to stop shouting for one whole evening. Khan called me a diplomat. I’m writing that down.',
        worse: 'Lied to Flight about Khan so I could watch them fight. It worked. I felt better for an hour. Then I didn’t.',
      }[ctx.state.flags.cousinsSide] || 'Khan and Flight had a fight right in front of me, and I just stood there holding a piece of plane.'),
    },
    {
      id: 'grp.quiet', priority: 8, cooldown: 16,
      when: { fn: (ctx) => ctx.state.flags.grpQuietAt === ctx.state.absTurn },
      text: [
        'There was a sign on my door in Khan’s handwriting, and she sat outside it all night shushing people. I don’t know what you do with people who are kind on purpose. I really don’t.',
        'They came and made the room quiet and nobody asked me anything, and I didn’t thank a single one of them. I’ll try tomorrow.',
      ],
    },
    {
      id: 'grp.festival', priority: 8, once: true,
      when: { fn: (ctx) => ctx.state.flags.grpFestivalAt === ctx.state.absTurn },
      text: 'Six drums in Fuchū, each one the size of a car, and Khan sang at every single one. My ears are still going. I’d go again. Not telling her that.',
    },
  ],
  voice: [],
  dates: [],
};
