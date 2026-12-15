// Depth-pass content: Agnes Flight. See ./index.js for the module shape and docs/CONTENT_GUIDE.md for the format.
//
// Egotistical recluse, Agnes blood, half her dorm room is a workshop. Abrasive, then worried for a
// week that she said it too hard. Khan is her cousin (they argue); Flora softens her.
// She wants to reach out and talks herself out of it (cast_ai `hesitate`), so a lot of her lives in
// keitai mail: three messages, then "nvm".
//
// Flags set here: flightCrashed (her glider crash, Sep/Oct 2003), flightCrashHelped (you were
// there), flightCrashMissed (you heard on Friday).

const LOUD = { trait: 'hyperacusis' };
// Flora is at Tracen through 2003, then in Chiba.
const FLORA_HERE = { all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] };

const EVENTS = [
  // ───────────────────────── invitations ─────────────────────────
  {
    id: 'luft.flight.inv.hangar', pool: 'invite:flight:hangar', once: false, cooldown: 4,
    title: 'THE HANGAR', sub: 'An equipment shed behind the dirt track', card: false,
    beats: [
      'Flight’s “hangar” is an equipment shed behind the dirt track that nobody’s used since the eighties. She has a key.',
      'Inside, on two trestles, there’s a wing, a real one, nearly as long as the shed.',
      'flight: It’s a hang glider. Mostly. I changed some things.',
      'flight: Otto Lilienthal flew two thousand of these in the 1890s. Then one stalled and he broke his neck. He was German. You should know that.',
      'player: Cool. Very reassuring.',
      'flight: It carries sixty kilos. I weigh fifty-one. That’s nine kilos of margin! It’s fine!',
      { choice: [
        { text: '“Is that legal?”', do: { bond: { flight: 3 }, stats: { intelligence: 3 } },
          then: ['flight: Why does everybody ask that? Nobody asked the Wright brothers if it was legal!', '--', 'player: Somebody probably did.', 'flight: It’s not illegal. Probably. Nobody’s checked! Hand me that wrench.'] },
        { text: 'Hold the leading edge while she checks the fabric.', do: { bond: { flight: 5 }, stats: { strength: 3 } },
          then: ['The leading edge is the front of the wing. You hold it for two hours, and she tells you every single time you move it a centimeter.', 'When she’s done she says “adequate,” and goes pink. From her, that’s a real compliment.'] },
        { text: '“You’re going to fly that yourself?”', do: { bond: { flight: 2 }, rivalry: { flight: 3 } },
          then: ['flight: Who else would I trust with it? You?', 'She looks at you for a second, actually thinking about it.', 'flight: No. Absolutely not. Hold this.'] },
      ] },
      { do: { castStress: { flight: -5 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.inv.test', pool: 'invite:flight:test', once: false, cooldown: 3,
    title: 'TEST FLIGHT', sub: 'The Tama riverbank, at dusk', card: false,
    beats: [
      'Flight’s waiting for you on the bank of the Tama River in a parka three sizes too big. She’s holding her radio glider over her head: a model plane, steered by radio, with a little engine on the nose.',
      { if: { trait: 'silence' },
        then: ['Flight opens her mouth to warn you about the engine, remembers, and shuts it again. She points at the wind instead.'],
        else: [{ if: { seen: 'luft.flight.headset' }, then: ['She checks your ears first. You’re wearing the pilot’s ear defenders she rebuilt for you, and she looks away, satisfied.'],
          else: ['flight: The engine’s basically a lawnmower. A small one! Still. Fingers in your ears, or whatever it is you do.'] }] },
      'flight: Run with it, into the wind. Let go when I say. Not before. Not after. When I SAY.',
      { check: { stat: 'speed', dc: 300 },
        pass: ['You run. She yells “NOW” and waves both arms. You let go, and the glider climbs.', 'It goes out over the water, banks, comes back. Flight holds her breath the whole time.', 'flight: Forty meters! FORTY! The Wright Flyer did thirty-six on its first go, in 1903! Did you see? Obviously you saw, you were there.', 'player: It’s a toy, dude.', 'flight: It’s a PROTOTYPE!', { do: { bond: { flight: 6 }, stats: { speed: 3 } } }],
        fail: ['You trip on a tussock of grass and let go early. The glider noses straight into the reeds.', 'flight: ...', 'flight: My fault. I said “now” late. Probably. Get it out of the reeds. Again.', 'It flies the second time, and she’s so relieved she forgets to be rude to you the whole walk back.', { do: { bond: { flight: 4 }, stats: { speed: 2 } } }] },
      { do: { castStress: { flight: -6 }, castMood: { flight: 1 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.inv.workshop', pool: 'invite:flight:workshop', once: false, cooldown: 4,
    title: 'SMALL HANDS', sub: 'Flight’s room, near midnight', card: false,
    beats: [
      'flight: Hold this. No, by the edges. You have small hands. It’s the one useful thing about you.',
      'You hold a circuit board while she solders, melting little beads of metal to fix the wires down. The iron hisses every time it touches. She hums when she concentrates and has no idea she does it.',
      'flight: Khan came by earlier and prayed over my servo. She says it has a frightened little soul, and if it fails me she’ll drown it in the Tama herself.',
      'player: What’s a servo?',
      'flight: A tiny motor. It turns to an exact angle when you send it a signal, so you can move the flaps on a model wing from the ground. It does NOT have a soul. It has a bad capacitor.',
      { choice: [
        { text: '“You two are more alike than you think.”', do: { bond: { flight: 3 }, rivalry: { flight: 3 }, rel: { 'khan:flight': 2 } },
          then: ['flight: Take that back. Take it back right now! She thinks my servo has feelings!', 'player: You’re both really loud about stuff nobody else cares about.', 'flight: Mine is SCIENCE! We have the same last name, and that’s it.'] },
        { text: 'Ask about the Agnes family.', do: { bond: { flight: 4 }, stats: { intelligence: 3 } },
          then: ['flight: Khan’s grandmother took her to Mongolia when she was six. My father took me to the science museum in Ueno. Every Sunday. He made me read the plaques out loud, every single one, and if I got a date wrong we started the hall again from the door.', 'flight: I can still do the whole aviation wing. You don’t want to hear it. Nobody ever does.', 'player: Do the aviation wing.', 'flight: …Really? Okay. Okay! Hall one. The Wright Flyer, nineteen-oh-f– Fuck! 1903. Shit. A replica, the real one’s in America, which is a crime–', 'She’s still going at one in the morning, and she’s smiling the whole time.'] },
        { text: 'Say nothing. Hold the board.', do: { bond: { flight: 3 }, m: { stress: -4 } },
          then: ['At one in the morning she says “done,” and then “thanks,” very fast.'] },
      ] },
    ],
  },
  {
    // The generic invite: "I'll be in my room tonight. Not that it matters."
    id: 'luft.flight.inv.denied', pool: 'invite:flight', once: false, cooldown: 6,
    title: 'I DIDN’T ASK', card: false,
    beats: [
      'You knock. Flight opens the door four centimeters.',
      'flight: What?',
      'player: You said you’d be in your room.',
      'flight: I didn’t ask you over. I mentioned it. Different thing.',
      'She leaves the door open and goes back to her bench. After a minute she hooks the second stool with her foot and pushes it toward you.',
      { if: { bond: 'flight', gte: 40 }, then: ['There’s a cushion on it now, a flat green one that’s definitely Flora’s. It wasn’t there last time, which means she put it there for you.'] },
      { do: { bond: { flight: 2 } }, silent: true },
    ],
  },

  // ───────────────────────── evenings at her door ─────────────────────────
  {
    id: 'luft.flight.eve.goaway', pool: 'evening:flight', once: false, cooldown: 6, when: { met: 'khan' },
    title: 'GO AWAY', card: false,
    beats: [
      'flight: (through the door) GO AWAY.',
      'The door opens.',
      'flight: Not you. Sorry. I thought you were Khan.',
      'player: What’d she do?',
      'flight: She keeps leaving her prayer incense burning outside my door! I have SOLVENT in here. Acetone catches at minus twenty degrees. It’d catch in a freezer! She’s going to blow up Dormitory B for the goddesses.',
      { choice: [
        { text: 'Take the incense back to Khan.', do: { bond: { flight: 2, khan: 1 }, rel: { 'khan:flight': 2 } },
          then: ['khan: She sent it back? My offering? Fine! Then she can die unblessed and walk the cold dark hungry forever, with all the other heathens! The goddesses can come to Room 214, where they’re wanted!', 'She lights every stick at once. You open the window as far as it goes.'] },
        { text: 'Light one. Just to see what happens.', do: { bond: { flight: 2 }, rivalry: { flight: 5 } },
          then: ['flight: GET OUT.', 'Ten minutes later she lets you back in. The window’s wide open, and she’s wearing safety goggles now and won’t take them off while you’re there. She’s still really mad.'] },
      ] },
    ],
  },
  {
    id: 'luft.flight.eve.splits', pool: 'evening:flight', once: false, cooldown: 10, when: { lastRace: { recent: 4 } },
    title: 'YOUR SPLITS', card: false,
    beats: [
      'Flight has your {race} on graph paper. Every split, every lane change, in red and blue pencil.',
      'flight: Your left arm drops at the far turn. Four degrees. You lose a tenth there every single time.',
      'flight: And you look at the crowd. Why do you look at the crowd? It’s the loudest thing there.',
      { choice: [
        { text: '“That’s why I look at it.”', do: { bond: { flight: 4 }, stats: { intelligence: 3 } },
          then: ['She stops, and looks at the paper, then at your ears.', 'flight: Oh. Oh, you’re checking where the noise is. So it’s not a mistake. Shit. I’ve been reading you wrong for a month..!'] },
        { text: 'Ask her to show you the arm thing.', do: { bond: { flight: 3 }, stats: { intelligence: 5 } },
          then: ['Two hours. By the end of it you can feel the four degrees.'] },
        { text: 'Tell her to mind her own fucking business.', do: { rivalry: { flight: 4 }, mail: { from: 'flight', text: ['the arm thing', 'i was right', 'i could have said it nicer', 'nvm'] } },
          then: ['flight: Fine.', 'She rolls the graph paper up and doesn’t look at you again.'] },
      ] },
    ],
  },
  {
    id: 'luft.flight.eve.flora', pool: 'evening:flight', once: true, priority: 2, when: { all: [FLORA_HERE, { bond: 'flight', gte: 20 }] },
    title: 'TOO MANY FLOWERS', card: false,
    beats: [
      'Flight’s big sister Flora is in her room when you get there, sitting on the one clear corner of the bed with an armful of pink cosmos.',
      'flora: She says there’s nowhere to put them! So I brought a vase..!',
      'flight: There’s nowhere to put the vase.',
      'Flora puts it on the lathe. Flight stares at it, and doesn’t move it, and that’s the most love you’ve ever seen her show anybody.',
      'flora: Flight, hon. Tell Eureka what you told me on Tuesday.',
      'flight: No.',
      'flora: Flight.',
      'flight: (to the floor) I said you’re the only person who doesn’t touch things without asking. That’s all. It was a technical observation.',
      { choice: [
        { text: 'Thank her.', kind: true, do: { bond: { flight: 5 } },
          then: ['flight: Don’t. Flora, she’s thanking me. Make her stop.'] },
        { text: '“That’s the nicest thing anyone’s said to me in Japan.”', req: { meter: 'worth', gte: 30 }, lockText: 'You don’t say things like that. Things like that get used.', do: { bond: { flight: 6, flora: 3 }, m: { worth: 1 } },
          then: ['Flight goes red to the collar.', 'flora: (softly) There. Was that so hard, sweetheart?', 'flight: YES! It was extremely hard! I’m going to go stand in the corridor for a minute.'] },
      ] },
      { do: { rel: { 'flora:flight': 2 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.eve.cousins', pool: 'evening:flight', once: false, cooldown: 8, when: { met: 'khan' },
    title: 'AGNES BLOOD', card: false,
    beats: [
      'Khan follows you into Flight’s room, holding the little hand drum she prays with.',
      'khan: Cousin! The goddesses want your workshop blessed! It reeks of sorrow and burnt plastic. If the drum’s not enough, I’ll fast on your floor for three days. Agnes hunger, for an Agnes room!',
      'flight: It reeks of WORK. Don’t you dare starve on my floor. Out. Take the drum.',
      { if: LOUD, then: ['!! Khan hits the hand drum once over the bench, right next to your head.', 'Khan sees your ears pin flat and slaps her palm on the skin to kill it.', 'khan: Oh, cutie, no! That was for the soldering iron, not you! Forgive me. Forgive my hand, it’s an idiot.'],
        else: ['Khan hits the hand drum once over the bench, right next to your head, to bless the soldering iron.'] },
      'khan: You see what I endure, duchess? My sour, ungrateful little cousin!',
      'flight: She failed long division until she was eleven.',
      'khan: I was in MONGOLIA! In a ger! With GOATS! There was no long division for four hundred kilometers!',
      'flight: Mongolia has schools. I checked.',
      'khan: It has schools! I chose the goats!',
      { prompt: 'They’re both looking at you.', choice: [
        { text: 'Side with Khan.', do: { bond: { khan: 3, flight: -3 }, rel: { 'khan:flight': -3 }, mail: { from: 'flight', text: ['the drum was 104 decibels', 'i measured it', 'i hope your ears are ok', 'nvm'] } },
          then: ['flight: Traitor. Both of you, out.'] },
        { text: 'Side with Flight.', do: { bond: { flight: 4, khan: -2 }, rivalry: { khan: 3 }, rel: { 'khan:flight': -3 } },
          then: ['khan: Betrayed! In my own family’s room!', 'flight: It’s MY room.', 'She doesn’t thank you. She lets you pick the radio station, though, and nobody’s allowed to pick the radio station, so that’s her thank-you.'] },
        { text: 'Tell them both to shut up.', do: { rivalry: { khan: 2, flight: 2 }, rel: { 'khan:flight': 3 } },
          then: ['They both shut up and look at each other.', 'khan: Did you hear how she spoke to us? To family!', 'flight: Extremely rude. She lives with you. It’s probably catching.', 'They spend the rest of the evening ganging up on you.'] },
      ] },
    ],
  },
  {
    id: 'luft.flight.eve.window', pool: 'evening:flight', once: false, cooldown: 8, priority: 1,
    // She smells it on you: hungover, drank today, or drinking so much it's in your clothes.
    when: { any: [{ hangover: { gte: 1 } }, { drank: true }, { meter: 'alcohol', gte: 50 }] },
    title: 'THE WINDOW', card: false,
    beats: [
      'Flight gets up and opens the window all the way the second you walk in. She doesn’t say why. You can smell it on yourself too.',
      'She works for twenty minutes without a word. Then, without looking up:',
      'flight: I’m not going to say anything.',
      'flight: I’m just saying I’m not saying anything. So you know I noticed.',
      { choice: [
        { text: 'Tell her it’s nothing.', do: { suspicion: { flight: 1 } },
          then: ['flight: Okay.', 'She doesn’t believe you.'] },
        { text: 'Tell her it isn’t nothing.', req: { meter: 'worth', gte: 30 }, lockText: 'Then it’s real, and she knows. Say it’s nothing.', do: { bond: { flight: 6 }, suspicion: { flight: 1 }, m: { worth: 1 } },
          then: ['flight: Okay.', 'flight: …Do you want me to do something? I don’t know what. I could build something. I build things, it’s the only thing I’m good at, and I don’t think you can build your way out of this, but I’d try.', 'player: Just leave the window open.', 'After that the window’s open every time you come by, even in January, with snow on the sill, and she never asks you about it again.'] },
        { text: 'Leave.', do: { bond: { flight: -2 }, mail: { from: 'flight', text: ['i wasn’t going to say anything', 'i DIDN’T say anything', 'come back tomorrow', 'nvm'] } },
          then: ['flight: You don’t have to go.', 'You’re already in the corridor.'] },
      ] },
    ],
  },

  // ───────────────────────── she almost knocks ─────────────────────────
  {
    id: 'luft.flight.corridor', trigger: 'turn', chance: 0.15, priority: 5,
    when: { all: [{ bond: 'flight', gte: 25 }, { phase: 'program' }] },
    title: 'PASSING', sub: 'The corridor outside Room 214', card: false,
    beats: [
      'You open your door to go to the bathroom and Agnes Flight is in the corridor with her hand up, about to knock.',
      'She puts the hand in her pocket.',
      'flight: I was passing.',
      'player: 214’s at the end of the hall, dude. There’s nothing to pass.',
      'flight: There’s the fire extinguisher! I was ch-checking the fire extinguisher. Fuck. It’s in date. Okay?',
      { choice: [
        { text: 'Let her in.', do: { bond: { flight: 6 }, m: { stress: -4 } },
          then: ['Khan’s asleep. Flight sits on your floor with her knees up and explains wing-warping in a whisper, how the Wright brothers steered by twisting the wingtips with wires, until two in the morning.', 'She never says what she came for, and around half past one you work out that she didn’t want to be alone, that’s all.'] },
        { text: 'Ask what she wanted.', do: { bond: { flight: 4 } },
          then: ['flight: Nothing. Forget it.', '--', 'flight: The glider did a hundred meters today. I didn’t have anyone to tell.', 'player: A hundred? Dude. That’s really good.', 'flight: It IS really good! It’s– okay. That’s all. Goodnight.'] },
        { text: '“Goodnight, Flight.”', do: { mail: { from: 'flight', text: ['i was going to tell you something', 'it was about the glider', 'it can wait', 'nvm'] } },
          then: ['flight: Goodnight.', 'She doesn’t move until you’ve shut the door.'] },
      ] },
    ],
  },

  // ───────────────────────── her own racing ─────────────────────────
  {
    id: 'luft.flight.won', trigger: 'turn', once: false, cooldown: 6, priority: 8,
    // Not if Lüft went home to Bavaria: Flight stays in Tokyo.
    when: { all: [{ castRace: { id: 'flight', won: true, grade: 'G1' } }, { bond: 'flight', gte: 20 }, { not: { hail: 'house' } }] },
    title: 'FRONT PAGE', card: false,
    beats: [
      (ctx) => {
        const r = (ctx.game.state.lastCastResults || []).find((x) => x.id === 'flight' && x.place === 1 && x.grade === 'G1');
        return [r ? `Agnes Flight won the ${r.race}.` : 'Agnes Flight won a G1.'];
      },
      'Her photo’s on the front of the racing paper, mid-stride, glaring at the camera.',
      { if: { lastRace: { lostTo: 'flight', recent: 1 } }, then: ['She beat you in it. She manages not to mention it for almost a whole minute.'] },
      { if: { seen: 'luft.flight.shakur' }, then: ['She’s pinned the page over her bench, where Air Shakur’s old Triple Crown front page used to hang, mustache and all.'] },
      { choice: [
        { text: 'Congratulate her.', do: { bond: { flight: 4 } },
          then: ['flight: Obviously I won. I ran the numbers.', 'flight: …Thanks. Okay. Thanks. You can go now.'] },
        { text: 'Draw a mustache on it.', if: { seen: 'luft.flight.shakur' }, do: { bond: { flight: 4 }, rivalry: { flight: 3 } },
          then: ['She watches you do it and doesn’t stop you.', 'flight: That’s a good mustache. Better than mine on Shakur. I’m leaving it up.'] },
      ] },
    ],
  },

  // ───────────────────────── her crisis: the crash ─────────────────────────
  {
    id: 'luft.flight.crash',
    title: 'CROSSWIND', sub: 'The infirmary',
    beats: [
      'Khan comes back to Room 214 at a run, still in her prayer clothes, with her knees gray from the shrine steps. For once she doesn’t shout. She takes your hands instead.',
      'khan: It’s Flight. My stupid, brilliant little cousin took the big glider to the river, the one from the shed, and she flew it, and she came down in the water.',
      'player: What? Is she–',
      'khan: She’s alive. She’s alive, cutie. She’s in the infirmary with Flora, yelling at a nurse about a notebook.',
      'player: Khan. Your hand.',
      'khan: I cut it on the riverbank and told the goddesses they could have the rest of me if they kept her. They kept her. Get your coat.',
      '--',
      'Flight’s sitting up in an infirmary bed with her left arm in plaster to the elbow and four stitches through one eyebrow. Her parka’s in a plastic bag on the chair, still dripping.',
      { if: { seen: 'luft.flight.inv.hangar' }, then: ['The wing you held in the shed is in pieces on the riverbank. Khan says the spar, the long beam inside it, snapped clean in half.'] },
      'flight: Before you say anything. It flew. Eleven seconds. Then a crosswind came off the bridge, which I didn’t account for, which is embarrassing. But the data’s good.',
      'flight: The data is very good.',
      'Her right hand’s holding the blanket. It hasn’t stopped shaking since you came in. She’s scared, whatever she says.',
      'nurse: Five minutes. She needs to sleep.',
      'flight: I don’t need to sleep. I need my notebook.',
      { prompt: 'She won’t look at you.', choice: [
        { text: 'Go and get her notebook.', do: { bond: { flight: 5 }, castStress: { flight: -10 } },
          then: ['You bring the notebook and three pencils, sharpened. She writes for the whole five minutes without looking up.', 'When the nurse throws you out she says, “Tomorrow. Bring the blue notebook. The blue one.”'] },
        { text: 'Take the hand that’s shaking.', check: { bond: 'flight', dc: 50 },
          pass: ['She lets you, and starts talking about the crosswind, faster and faster.', 'flight: It came off the bridge sideways, eight meters a second, maybe nine, and the left wing lifted, and I shifted my weight, I did it right, I did exactly what the book says, and it didn’t matter, the spar went, I heard it go, it sounded like a… like a… I’m fine. Keep holding.', 'She doesn’t let go until the nurse comes back.', { do: { bond: { flight: 8 }, castStress: { flight: -15 } } }],
          fail: ['flight: Don’t. I’m fine. Don’t.', 'She pulls the hand under the blanket.', 'flight: ...You can stay. Just don’t do that.', { do: { bond: { flight: 3 } } }] },
        { text: '“You scared me.”', req: { meter: 'worth', gte: 30 }, lockText: 'Tell her you were scared? No.', do: { bond: { flight: 8 }, m: { worth: 1 }, castStress: { flight: -15 } },
          then: ['player: Khan came in whispering. Khan doesn’t know how to whisper, dude. I thought you were fucking dead.', 'flight: That’s stupid. I was fine. I was mostly fine.', '--', 'flight: I was sc– I was scared too. A bit. For about eleven seconds.', 'flight: Don’t tell Khan.'] },
      ] },
      { do: { flags: { flightCrashed: true, flightCrashHelped: true }, castMood: { flight: 1 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.crash.missed',
    title: 'FRIDAY', sub: 'Breakfast',
    beats: [
      'khan: (dropping into the seat across from you with her tray) Did you hear about my idiot cousin?',
      'You didn’t.',
      'khan: She flew her giant kite off the Tama embankment on Tuesday, and a crosswind put her in the river! Broken wrist, four stitches, the poor stupid little thing. If she’d drowned unblessed, the river would have kept her cold forever, and the fish would have her eyes by now. Flora sat up with her all night.',
      'player: She mailed me. She said she was fine.',
      'khan: Fine? She has stitches in her face, Lüft!',
      'Tuesday. It’s Friday. She lay in that bed for three days and you never came, and she noticed.',
      'khan: She asked who’d been to see her. Flora told her: Flora, me, a nurse. She said “right” and went to sleep.',
      '--',
      'That evening you knock on her door.',
      'flight: (through the door) I’m busy.',
      'You can hear her pencil on the other side. It doesn’t stop, and the door doesn’t open, and you stand there long enough to know it isn’t going to.',
      { do: { flags: { flightCrashed: true, flightCrashMissed: true }, bond: { flight: -4 }, m: { stress: 3, worth: -1, fracture: 5 } } },
    ],
  },
  {
    // Spring after the crash, if you were there for it.
    id: 'luft.flight.relaunch', trigger: 'turn', chance: 0.4, priority: 10,
    when: { all: [{ flag: 'flightCrashHelped' }, { calYear: 2004 }, { month: [3, 4, 5] }, { bond: 'flight', gte: 40 }] },
    title: 'THE SECOND FLIGHT', sub: 'The Tama riverbank, spring',
    beats: [
      'The glider is rebuilt with a new spar and the old harness. The cast came off in December, and she hasn’t stopped flexing the wrist since.',
      'flight: If it goes wrong I want somebody there who won’t scream. Everybody screams. Flora screams when I stand on a chair.',
      'player: I don’t scream.',
      'flight: I know. That’s the only reason you’re here.',
      'player: Wow. Thanks.',
      'flight: Th-That’s not the only– Shit. Hold the nose wire.',
      'She runs down the bank with the whole wing on her shoulders, and the wind gets under it and takes her, and for about six seconds Agnes Flight is flying, really flying, her boots a meter off the grass, then two, then out over the water.',
      'She comes down in the shallows, on her feet, soaked to the knee.',
      { if: { trait: 'silence' },
        then: ['Her mouth is wide open. It takes you a second to see she’s laughing, so hard she can’t stand up.', 'She holds up six fingers at you, then both hands, then just flaps them.'],
        else: [{ if: LOUD, then: ['!! A scream carries up the bank from the water.'], else: ['Someone is screaming.'] }, 'It’s her. She’s laughing so hard she can’t stand up.', 'flight: SIX SECONDS! Did you count? I counted! I need a bigger notebook!'] },
      { do: { bond: { flight: 8 }, m: { stress: -6 }, castMood: { flight: 2 } } },
    ],
  },

  // ───────────────────────── gifts ─────────────────────────
  {
    id: 'luft.flight.gift.parts', pool: 'gift:flight:parts', once: true,
    title: 'NOT A PRESENT', card: false,
    beats: [
      'Flight tips the bag out on her bench and sorts the rivets by size without a word.',
      'Three days later there’s a small brass bird on your desk, made from your rivets. Wind it up and it flaps once and falls over.',
      'A note underneath, in tiny capitals: “PROTOTYPE. NOT A PRESENT.”',
      'It’s obviously a present. You keep it on your desk.',
      { do: { bond: { flight: 2 } }, silent: true },
    ],
  },
];

export default {
  events: EVENTS,

  castLife: {
    flight: {
      invites: [
        { kind: 'hangar', text: 'A note from Flight on your door, in tiny capitals: “HANGAR. 8 P.M. DON’T TOUCH ANYTHING. A.F.”' },
        { kind: 'hangar', when: { bond: 'flight', gte: 40 }, text: 'Flight in your doorway, looking at the floor: “The wing’s finished. You can see it. If you want. I already said you could, so.”' },
        { kind: 'test', text: 'A mail from Flight: a time and a spot on the Tama River, nothing else. A test flight, then.' },
        { kind: 'test', when: { lastRace: { recent: 2 } }, text: 'A mail from Flight: “test flight at the river tonight. also your last 600 in the {race} was 35.2. that’s not a compliment, it’s a number”' },
        { kind: 'workshop', text: 'Two knocks on your door, then fast footsteps going away. A note on the floor: “Need hands. Small ones. Yours are adequate.”' },
        { kind: 'workshop', text: 'Three mails from Flight: “i need someone to hold a thing”, then “not you specifically”, then “ok you specifically”.' },
        { kind: 'visit', text: 'Flight passes you on the stairs and says, without looking at you, “I’ll be in my room tonight. Not that it matters.”' },
      ],
      // Three messages, then "nvm".
      mail: [
        { id: 'fl.crosswind', text: ['did you see the', 'the crosswind thing at the river today', 'never mind it was stupid', 'nvm'] },
        { id: 'fl.awake', text: ['are you awake', 'the wing held at forty meters', 'it’s 2am. obviously you’re not awake', 'nvm'] },
        { id: 'fl.servo', text: ['found a servo at the junk market', '300 yen. it’s worth 9000', 'you don’t care about servos', 'nvm'] },
        { id: 'fl.arm', when: { lastRace: { recent: 4 } }, text: ['your left arm drops at the turn', 'four degrees. i measured from the stand', 'that sounds weird. i wasn’t watching you specifically', 'nvm'] },
        { id: 'fl.khan', when: { met: 'khan' }, text: ['khan is singing in the corridor again', 'make her stop. you live with her, it’s your job', 'actually don’t. it’s fine. she’s fine', 'nvm'] },
        { id: 'fl.flora', when: FLORA_HERE, text: ['flora brought flowers again', 'there’s a propeller on every surface so i put them in a fuel can', 'she said that was “sweet”', 'nvm'] },
        { id: 'fl.shakur', when: { seen: 'luft.flight.shakur' }, text: ['air shakur has a new single', 'they play it in the konbini', 'it’s good. i hate this', 'nvm'] },
        { id: 'fl.thursday', when: { bond: 'flight', gte: 30 }, text: ['thanks for thursday', 'you held the wing straight. mostly', 'that’s all', 'nvm'] },
        { id: 'fl.sunday', when: { bond: 'flight', gte: 50 }, text: ['do you want to come to the river on sunday', 'the field’s wet so it’ll be a bad flight', 'you’ll be bored', 'nvm. no. come'] },
        { id: 'fl.won', when: { lastRace: { won: true, recent: 2 } }, weight: 25, text: ['saw the race', 'your last 600 was ok', 'better than ok. don’t tell anyone i said that', 'nvm'] },
        { id: 'fl.lost', when: { lastRace: { won: false, recent: 2 } }, weight: 20, text: ['you lost', 'that came out wrong', 'you ran well AND lost. different thing', 'nvm'] },
        { id: 'fl.tired', when: { stressTier: ['strained', 'breaking'] }, weight: 20, text: ['you looked bad at breakfast', 'not BAD. tired', 'i have spare earplugs. the good ones', 'nvm'] },
        { id: 'fl.machine', when: { all: [{ meter: 'alcohol', gte: 40 }, { any: [{ hangover: { gte: 1 } }, { suspicion: 'flight', gte: 1 }] }, { not: { hail: 'house' } }] }, text: ['you smelled like beer at breakfast', 'i’m not saying anything', 'i’m not', 'nvm'] },
        { id: 'fl.couple', when: { rstage: 'khan', gte: 3 }, once: true, text: ['so you and khan', 'she told the whole corridor. she hasnt eaten since. she says it’s for you', 'congratulations. it’s gross. congratulations', 'nvm'] },
        { id: 'fl.mywin', when: { castRace: { id: 'flight', won: true } }, weight: 40, cooldown: 2, text: ['i won', 'you probably saw', 'it was a good race. objectively', 'nvm'] },
        { id: 'fl.cast', when: { all: [{ flag: 'flightCrashed' }, { calYear: 2003 }] }, text: ['typing one handed is slow', 'that’s why these are short', 'not because of anything else', 'nvm'] },
      ],
      // She wanted to ask you over and didn't. Same pattern, more abrupt.
      hesitateMail: [
        { text: ['hey', 'are you', 'nvm'] },
        { text: ['the hangar', 'nvm'] },
        { text: ['do you want', 'no', 'nvm'] },
        { text: ['i was going to ask you something', 'nvm'] },
        { text: ['tonight', 'forget it', 'nvm'] },
        { text: ['test', 'sorry. testing the phone', 'nvm'] },
        { when: { bond: 'flight', gte: 40 }, text: ['i was outside your door for ten minutes', 'nvm'] },
        { when: { bond: 'flight', gte: 55 }, text: ['come over', 'nvm', 'no. i mean it. come over'] },
      ],
      goals: [
        { text: 'Get the glider past 100 meters.' },
        { text: 'Write a letter to the aerospace institute in Tsukuba. Don’t send it.' },
        { text: 'Fix the model glider’s engine.' },
        { text: 'Win any argument with Khan.' },
        { when: { all: [{ calYear: 2002 }, { month: [3, 4] }] }, text: 'Win the Satsuki Shō.' },
        { when: { all: [{ calYear: 2002 }, { month: [5, 6] }] }, text: 'Win the Tokyo Yūshun.' },
        { when: { all: [{ calYear: 2002 }, { month: [9, 10] }] }, text: 'Win the Kikuka Shō.' },
        { when: { all: [{ calYear: 2003 }, { month: [4, 5] }] }, text: 'Win the spring Tennō Shō.' },
        { when: { all: [{ calYear: 2003 }, { month: [5, 6] }] }, text: 'Win the Takarazuka Kinen.' },
        { when: { all: [{ calYear: 2003 }, { month: [10, 11] }, { notFlag: 'flightCrashed' }] }, text: 'Win the Japan Cup.' },
        { when: { all: [{ calYear: 2003 }, { flag: 'flightCrashed' }] }, text: 'Get the cast off and fly again.' },
      ],
      lines: {
        see: {
          khan: [
            '{a} and {b} argued about whether the goddesses allow airplanes.',
            '{a} told {b} to pray more quietly. {b} prayed for her, loudly, through the door.',
            '{a} and {b} had a two-hour family argument about a cousin neither of them likes.',
            '{b} borrowed {a}’s soldering iron to fix her hand drum. {a} pretended not to help.',
          ],
          flora: [
            '{b} brought {a} too many flowers again. {a} kept every one.',
            '{a} let {b} sit in the workshop while she worked, and was polite for three whole hours, and {b} told everybody.',
            '{b} got {a} to eat a vegetable.',
          ],
          caviar: ['{a} explained lift to {b} with a paper plane. {b} clapped.'],
          manowar: ['{b} wanted a remote-control car. {a} built it in one night, and was furious when {b} got bored of it by Friday.'],
          konig: ['{a} told {b} her stride was inefficient. {b} looked down at her until she left.'],
          _: ['{a} spent an evening with {b} and said nothing rude for almost an hour.'],
        },
        train: ['{a} trained alone with a stopwatch and a clipboard.', '{a} ran the long course twice and wrote down every split.'],
        rest: ['{a} didn’t leave her room all week. The lathe ran until two every night.', '{a} slept fourteen hours after finishing a wing.'],
        out: ['{a} went to the junk market in Akihabara, Tokyo’s electronics district, and came back with a bag of something that clanks.', '{a} flew the glider at the river. Nobody went with her.'],
      },
    },
  },

  giftLines: {
    flight: {
      love: ['{who} goes very still, then very pleased, and tells you it’s “adequate.”'],
      like: ['{who} says it’s fine, and puts it somewhere it won’t get solder on it.'],
      neutral: ['{who} says “thanks,” to the bench.'],
      dislike: ['{who} looks at it, then at you. “What am I supposed to do with that?”'],
      items: {
        parts: [
          '{who} snatches the bag and tips it out on the bench. “Where did you get a carbon spar? Never mind. Don’t tell me. Don’t touch it.” She spends an hour not looking at you and smiling at the spar.',
          '{who} weighs the servo in her palm. “This is a decent servo.” It goes on the shelf over her bed, where she keeps the good things.',
          '“Rivets,” {who} says. “You bought me rivets.” She’s actually thrilled.',
        ],
        newest: ['“What’s it for?” {who} asks. You tell her. She has it in pieces before you leave.'],
        chocolate: ['{who} eats the whole box while explaining wing loading and doesn’t offer you one. Then she offers you the last one.'],
        flowers: ['{who} looks at the bouquet. “Flora gives me these. I have nowhere to put them.” They go in a fuel can.'],
        incense: ['{who} holds the incense at arm’s length. “That’s Khan’s stuff. I have solvent in here. Do you want to blow up the dorm?”'],
      },
    },
  },

  chatter: {
    flight: [
      'Flight shows you the wind tunnel she built out of a box fan and a lot of drinking straws. She won’t let you touch it.',
      'Flight explains carburetors to you for forty minutes, unprompted, then catches you looking out the window. “I’m giving you a FREE EDUCATION!”',
      'Flight lets you sand a rib for the new wing. She redoes it when she thinks you aren’t looking.',
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Flight has your race on tape. She pauses it every few seconds to tell you what you did wrong, then rewinds the finish four times.' },
      { when: { lastRace: { recent: 2 } }, text: 'Flight has your {race} result cut out of the paper, with her own times penciled down the margin. “They round,” she says. “The paper. To the tenth! Like animals.”' },
      { when: { lastRace: { won: false, recent: 2 } }, text: 'Flight doesn’t mention the race. She hands you a screwdriver and a broken servo, and you take it apart for an hour without either of you saying a word.' },
      { when: { wins: 'graded', gte: 3 }, text: 'Flight says your record is “statistically defensible now,” and goes back to soldering before you can answer.' },
      { when: { rel: 'khan:flight', gte: 20 }, text: 'Khan is in Flight’s workshop when you get there, praying over a wing spar and asking the goddesses to break the legs of anybody who touches it. Flight lets her.' },
      { when: { stressTier: ['strained', 'breaking'] }, text: 'Flight takes one look at you and turns the lathe off so the room goes quiet, and works by hand for the rest of the evening.' },
      { when: { all: [{ meter: 'alcohol', gte: 60 }, { suspicion: 'flight', gte: 1 }] }, text: 'Before you sit down, Flight moves the solvent tins to the far shelf. She doesn’t explain and she doesn’t move them back, and you’re too embarrassed to ask what she thinks you’d do with them.' },
      { when: { all: [{ flag: 'flightCrashed' }, { calYear: 2003 }] }, text: 'Flight types one-handed with her arm in a sling and calls the cast “structurally interesting.”' },
    ],
  },

  crises: [
    {
      id: 'flight_crash', cast: 'flight', turns: 3,
      when: { all: [{ met: 'flight' }, { phase: 'program' }, { calYear: 2003 }, { month: [9, 10] }, { chance: 0.35 }] },
      need: { bond: 'flight', gte: 35 },
      event: 'luft.flight.crash',
      missed: 'luft.flight.crash.missed',
      // Arrives before anyone tells you what happened.
      missedMail: { from: 'flight', text: ['i’m fine', 'in case anyone asked', 'nobody asked', 'nvm'] },
    },
  ],

  diary: [
    { id: 'fl.nvm', when: { bond: 'flight', gte: 30 }, cooldown: 60, text: 'Flight sent three mails and then “nvm,” never mind. I’m starting to think “nvm” means come over.' },
    { id: 'fl.crash', when: { flag: 'flightCrashHelped' }, priority: 4, once: true, text: 'Flight put her glider in the Tama and spent the whole five minutes the nurse gave us telling me the data was good. It probably was, she’d know..! Her other hand never stopped shaking. Not once.' },
    { id: 'fl.crash.missed', when: { flag: 'flightCrashMissed' }, priority: 4, once: true, text: 'Flight crashed on Tuesday. I found out on Friday, from Khan, at breakfast. She’d mailed me. I thought it was nothing.' },
  ],

  voice: [
    { after: ['flight'], when: { meter: 'worth', lt: 30 }, text: 'She only puts up with you because nobody else comes.' },
  ],
};
