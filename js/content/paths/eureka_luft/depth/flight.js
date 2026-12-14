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
      'Flight’s “hangar” is an equipment shed behind the dirt track that nobody has used since the eighties. She has a key. You don’t ask.',
      'On two sawhorses inside there’s a wing. A real one, longer than the shed is wide; the tip goes out through a hole she has cut in the wall.',
      'flight: Hang glider. Mostly. I redesigned the mostly.',
      'flight: It carries sixty kilos. I weigh fifty-one. Don’t say anything about the nine kilos.',
      { choice: [
        { text: '“Is that legal?”', do: { bond: { flight: 3 }, stats: { intelligence: 3 } },
          then: ['flight: It’s a glider. Gliders are legal.', '--', 'flight: Mostly.'] },
        { text: 'Hold the leading edge while she checks the fabric.', do: { bond: { flight: 5 }, stats: { strength: 3 } },
          then: ['Two hours. She tells you every time you move it a centimetre.', 'When she’s done she says “adequate,” and goes pink.'] },
        { text: '“You’re going to fly that yourself?”', do: { bond: { flight: 2 }, rivalry: { flight: 3 } },
          then: ['flight: Who else would I trust with it? You?', 'She looks at you a moment too long, like she’s doing the maths on it.', 'flight: No. Absolutely not. Hold this.'] },
      ] },
      { do: { castStress: { flight: -5 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.inv.test', pool: 'invite:flight:test', once: false, cooldown: 3,
    title: 'TEST FLIGHT', sub: 'The Tama riverbank, at dusk', card: false,
    beats: [
      'Mist on the water. Flight is waiting on the bank in a parka three sizes too big, the radio glider held over her head.',
      { if: { trait: 'silence' },
        then: ['Flight opens her mouth to warn you about the engine, remembers, and shuts it again. She points at the wind instead.'],
        else: [{ if: { seen: 'luft.flight.headset' }, then: ['She checks your ears first. You’re wearing her headset. She looks away, satisfied.'],
          else: ['flight: The engine’s a lawnmower. Put your fingers in, or whatever it is you do.'] }] },
      'flight: Run with it, into the wind. Let go when I say. Not before. Not after. When I SAY.',
      { check: { stat: 'speed', dc: 300 },
        pass: ['You run. She yells “NOW” and the glider climbs off your hands like it was waiting to.', 'It goes out over the water, banks, comes back. Flight doesn’t breathe the whole time.', 'flight: Forty metres. FORTY. Did you see? Obviously you saw, you were there.', { do: { bond: { flight: 6 }, stats: { speed: 3 } } }],
        fail: ['You trip on a tussock and let go early. The glider noses into the reeds.', 'flight: ...', 'flight: My fault. I said “now” late. Probably. Again.', 'It flies the second time.', { do: { bond: { flight: 4 }, stats: { speed: 2 } } }] },
      { do: { castStress: { flight: -6 }, castMood: { flight: 1 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.inv.workshop', pool: 'invite:flight:workshop', once: false, cooldown: 4,
    title: 'SMALL HANDS', sub: 'Flight’s room, near midnight', card: false,
    beats: [
      'flight: Hold this. No, by the edges. You have small hands. It’s the one useful thing about you.',
      'You hold a circuit board while she solders. The iron hisses every time it touches. She hums when she concentrates and has no idea she does it.',
      'flight: Khan came by earlier and prayed at my servo. Said it had “a frightened little soul.”',
      'player: Did it?',
      'flight: It had a bad capacitor. Same thing, to her.',
      { choice: [
        { text: '“You two are more alike than you think.”', do: { bond: { flight: 3 }, rivalry: { flight: 3 }, rel: { 'khan:flight': 2 } },
          then: ['flight: Take that back.', 'flight: Cousins share a grandmother. Not a brain.'] },
        { text: 'Ask about the Agnes family.', do: { bond: { flight: 4 }, stats: { intelligence: 3 } },
          then: ['flight: Khan’s grandmother took her to Mongolia. My father took me to the science museum in Ueno every Sunday and made me read the plaques out loud.', 'flight: Flora got the garden. Khan got the goddesses. I got the plaques.'] },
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
      'You knock. Flight opens the door four centimetres.',
      'flight: What?',
      'player: You asked me to come.',
      'flight: I didn’t ask. I mentioned it. Different thing.',
      'She leaves the door open and goes back to her bench. After a minute she hooks the second stool with her foot and pushes it toward you.',
      { if: { bond: 'flight', gte: 40 }, then: ['There’s a cushion on it now. There didn’t used to be.'] },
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
      'flight: Not you. I thought you were Khan. She keeps leaving incense outside my door. I have SOLVENT in here. She’s going to blow up the dorm for the goddesses.',
      { choice: [
        { text: 'Take the incense back to Khan.', do: { bond: { flight: 2, khan: 1 }, rel: { 'khan:flight': 2 } },
          then: ['Khan accepts it back with enormous dignity and lights it in Room 214 instead.'] },
        { text: 'Light one. Just to see what happens.', do: { bond: { flight: 2 }, rivalry: { flight: 5 } },
          then: ['flight: GET OUT.', 'Ten minutes later she lets you back in. The window is wide open, and she has put on safety goggles to make a point.'] },
      ] },
    ],
  },
  {
    id: 'luft.flight.eve.splits', pool: 'evening:flight', once: false, cooldown: 10, when: { lastRace: { recent: 4 } },
    title: 'YOUR SPLITS', card: false,
    beats: [
      'Flight has your {race} on graph paper. Every split, every lane change, in red and blue pencil.',
      'flight: Your left arm drops at the far turn. Four degrees. You lose a tenth there every single time. It’s a leak.',
      'flight: And you look at the crowd. Why do you look at the crowd? It’s the loudest thing there.',
      { choice: [
        { text: '“That’s why I look at it.”', do: { bond: { flight: 4 }, stats: { intelligence: 3 } },
          then: ['She stops. She looks at the paper, then at your ears, and writes something very small in the margin.'] },
        { text: 'Ask her to show you the leak.', do: { bond: { flight: 3 }, stats: { intelligence: 5 } },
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
      'Flora is in Flight’s room when you get there, on the one clear corner of the bed, holding an armful of cosmos.',
      'flora: She says there’s nowhere to put them. So I brought a vase.',
      'flight: There’s nowhere to put the vase.',
      'Flora puts it on the lathe. Flight stares at it and doesn’t move it.',
      'flora: Flight. Tell Eureka what you told me on Tuesday.',
      'flight: No.',
      'flora: Flight.',
      'flight: (to the floor) I said you’re the only person who doesn’t touch things without asking. That’s all. It was a technical observation.',
      { choice: [
        { text: 'Thank her.', kind: true, do: { bond: { flight: 5 } },
          then: ['flight: Don’t. Flora, she’s thanking me. Make her stop.'] },
        { text: '“That’s the nicest thing anyone’s said to me in Japan.”', req: { meter: 'worth', gte: 30 }, lockText: 'You don’t say things like that. Things like that get used.', do: { bond: { flight: 6, flora: 3 }, m: { worth: 1 } },
          then: ['Flight goes red to the collar.', 'flora: (softly) There. Was that so hard?', 'flight: YES.'] },
      ] },
      { do: { rel: { 'flora:flight': 2 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.eve.cousins', pool: 'evening:flight', once: false, cooldown: 8, when: { met: 'khan' },
    title: 'AGNES BLOOD', card: false,
    beats: [
      'You’re halfway through Flight’s door when Khan comes through it behind you, holding her hand drum.',
      'khan: COUSIN! The goddesses want your workshop blessed. It reeks of sorrow and burnt plastic.',
      'flight: It reeks of WORK. Out. Take the drum.',
      { if: LOUD, then: ['!! Khan hits the hand drum once, next to your head.'] },
      'khan: You see what I endure, Eureka? A sour little lemon of a cousin.',
      'flight: She failed long division until she was eleven.',
      'khan: I was on a HORSE.',
      { prompt: 'They’re both looking at you.', choice: [
        { text: 'Side with Khan.', do: { bond: { khan: 3, flight: -3 }, rel: { 'khan:flight': -3 }, mail: { from: 'flight', text: ['the drum was 104 decibels', 'i measured it', 'i hope your ears are ok', 'nvm'] } },
          then: ['flight: Traitor. Both of you, out.'] },
        { text: 'Side with Flight.', do: { bond: { flight: 4, khan: -2 }, rivalry: { khan: 3 }, rel: { 'khan:flight': -3 } },
          then: ['khan: Betrayed! In my own family’s room!', 'flight: It’s MY room.', 'She doesn’t thank you. She lets you pick the radio station, though, and nobody is allowed to pick the radio station.'] },
        { text: 'Tell them both to shut up.', do: { rivalry: { khan: 2, flight: 2 }, rel: { 'khan:flight': 3 } },
          then: ['They both shut up and look at each other.', 'khan: She’s very rude.', 'flight: Very rude. Finally, something we agree on.', 'They spend the rest of the evening ganging up on you.'] },
      ] },
    ],
  },
  {
    id: 'luft.flight.eve.window', pool: 'evening:flight', once: false, cooldown: 8, priority: 1,
    // She smells it on you: hungover, drank today, or drinking so much it's in your clothes.
    when: { any: [{ hangover: { gte: 1 } }, { drank: true }, { meter: 'alcohol', gte: 50 }] },
    title: 'THE WINDOW', card: false,
    beats: [
      'Flight opens the window when you come in. She doesn’t say why.',
      'She works for twenty minutes without a word. Then, to the wing spar:',
      'flight: I’m not going to say anything.',
      'flight: I’m just saying I’m not saying anything. So you know I noticed.',
      { choice: [
        { text: 'Tell her it’s nothing.', do: { suspicion: { flight: 1 } },
          then: ['flight: Okay.', 'She says it the way she says “adequate” about a weld she’s going to redo later.'] },
        { text: 'Tell her it isn’t nothing.', req: { meter: 'worth', gte: 30 }, lockText: 'Then it’s real, and she knows. Say it’s nothing.', do: { bond: { flight: 6 }, suspicion: { flight: 1 }, m: { worth: 1 } },
          then: ['flight: Okay.', 'flight: ...Do you want me to do something? I don’t know what. I could build something. I build things.', 'player: Just leave the window open.', 'After that it’s open every time you come, whatever the weather.'] },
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
      'player: 214’s a dead end.',
      'flight: I was passing slowly.',
      { choice: [
        { text: 'Let her in.', do: { bond: { flight: 6 }, m: { stress: -4 } },
          then: ['Khan is asleep. Flight sits on your floor with her knees up and explains wing-warping in a whisper until two in the morning.', 'She never says what she came for.'] },
        { text: 'Ask what she wanted.', do: { bond: { flight: 4 } },
          then: ['flight: Nothing. Forget it.', '--', 'flight: The glider did a hundred metres today. I didn’t have anyone to tell.', 'flight: That’s all. Goodnight.'] },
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
      'Her photo is on the front of the racing paper, mid-stride, glaring at the camera like it owes her money.',
      { if: { lastRace: { lostTo: 'flight', recent: 1 } }, then: ['She beat you in it. She manages not to mention it for almost a whole minute.'] },
      { if: { seen: 'luft.flight.shakur' }, then: ['She has pinned the page over her bench, where the Air Shakur front page used to hang.'] },
      { choice: [
        { text: 'Congratulate her.', do: { bond: { flight: 4 } },
          then: ['flight: Obviously I won. I ran the numbers.', 'flight: ...Thanks. Okay. Get out, I’m busy being pleased.'] },
        { text: 'Draw a moustache on it.', if: { seen: 'luft.flight.shakur' }, do: { bond: { flight: 4 }, rivalry: { flight: 3 } },
          then: ['She watches you do it and doesn’t stop you.', 'flight: That’s a good moustache.', 'It stays up.'] },
      ] },
    ],
  },

  // ───────────────────────── her crisis: the crash ─────────────────────────
  {
    id: 'luft.flight.crash',
    title: 'CROSSWIND', sub: 'The infirmary',
    beats: [
      'Khan comes back to Room 214 at a run, and for once she doesn’t shout.',
      'khan: Flight. The river. She flew the big one.',
      '--',
      'Flight is sitting up in an infirmary bed with her left arm in plaster to the elbow and four stitches through one eyebrow. Her parka is in a plastic bag on the chair, still dripping.',
      { if: { seen: 'luft.flight.inv.hangar' }, then: ['The wing you held in the shed is in pieces on the riverbank. Khan says the spar snapped clean in half.'] },
      'flight: Before you say anything. It flew. Eleven seconds. Then a crosswind came off the bridge, which I didn’t account for, which is embarrassing. But the data’s good.',
      'flight: The data is very good.',
      'Her right hand is holding the blanket. It hasn’t stopped shaking since you came in.',
      'nurse: Five minutes. She needs to sleep.',
      'flight: I don’t need to sleep. I need my notebook.',
      { prompt: 'She won’t look at you.', choice: [
        { text: 'Go and get her notebook.', do: { bond: { flight: 5 }, castStress: { flight: -10 } },
          then: ['You bring the notebook and three pencils, sharpened. She writes for the whole five minutes without looking up.', 'When the nurse throws you out she says, “Tomorrow. Bring the blue one.”'] },
        { text: 'Take the hand that’s shaking.', check: { bond: 'flight', dc: 50 },
          pass: ['She lets you. She keeps talking about the crosswind, faster and faster, and doesn’t let go until the nurse comes back.', { do: { bond: { flight: 8 }, castStress: { flight: -15 } } }],
          fail: ['flight: Don’t. I’m fine. Don’t.', 'She pulls the hand under the blanket.', 'flight: ...You can stay. Just don’t do that.', { do: { bond: { flight: 3 } } }] },
        { text: '“You scared me.”', req: { meter: 'worth', gte: 30 }, lockText: 'Scared? You? Talk about the weather.', do: { bond: { flight: 8 }, m: { worth: 1 }, castStress: { flight: -15 } },
          then: ['flight: That’s stupid. I was fine. I was mostly fine.', '--', 'flight: I was scared too. A bit. For about eleven seconds.', 'flight: Don’t tell Khan.'] },
      ] },
      { do: { flags: { flightCrashed: true, flightCrashHelped: true }, castMood: { flight: 1 } }, silent: true },
    ],
  },
  {
    id: 'luft.flight.crash.missed',
    title: 'FRIDAY', sub: 'Breakfast',
    beats: [
      'khan: (across the dining hall, at full volume) Did you hear about my idiot cousin?',
      'You didn’t.',
      'khan: She flew her giant kite off the Tama embankment on Tuesday. A crosswind put her in the river. Broken wrist, stitches, the poor drowned little bird. Flora sat up with her all night.',
      'Tuesday. It’s Friday.',
      'khan: She asked who’d been to see her. Flora told her: Flora, me, a nurse. She said “right” and went to sleep.',
      '--',
      'That evening you knock on her door.',
      'flight: (through the door) I’m busy.',
      'You can hear her pencil on the other side. It doesn’t stop.',
      { do: { flags: { flightCrashed: true, flightCrashMissed: true }, bond: { flight: -4 }, m: { stress: 3, worth: -1 } } },
    ],
  },
  {
    // Spring after the crash, if you were there for it.
    id: 'luft.flight.relaunch', trigger: 'turn', chance: 0.4, priority: 10,
    when: { all: [{ flag: 'flightCrashHelped' }, { calYear: 2004 }, { month: [3, 4, 5] }, { bond: 'flight', gte: 40 }] },
    title: 'THE SECOND FLIGHT', sub: 'The Tama riverbank, spring',
    beats: [
      'The glider is rebuilt with a new spar and the old harness. The cast came off in December, and she hasn’t stopped flexing the wrist since.',
      'flight: If it goes wrong I want somebody there who won’t scream. Everybody screams.',
      'player: I don’t scream.',
      'flight: I know. That’s the only reason you’re here.',
      'She runs down the bank and the wind takes her, and for about six seconds Agnes Flight is flying.',
      'She comes down in the shallows, on her feet, soaked to the knee.',
      { if: { trait: 'silence' },
        then: ['Her mouth is wide open. It takes you a second to see she’s laughing, so hard she can’t stand up.'],
        else: [{ if: LOUD, then: ['!! A scream carries up the bank from the water.'], else: ['Someone is screaming.'] }, 'It’s her. She’s laughing so hard she can’t stand up.'] },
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
      { do: { bond: { flight: 2 } }, silent: true },
    ],
  },
];

export default {
  events: EVENTS,

  castLife: {
    flight: {
      invites: [
        { kind: 'hangar', text: 'A note taped to your door in tiny, exact capitals: “HANGAR. 8 P.M. BRING NOTHING. TOUCH NOTHING. A.F.”' },
        { kind: 'hangar', when: { bond: 'flight', gte: 40 }, text: 'Flight in your doorway, looking at the floor: “The wing’s finished. You can see it. If you want. I already said you could, so.”' },
        { kind: 'test', text: 'Flight mails you a time, a spot on the Tama, and nothing else. A test flight, then.' },
        { kind: 'test', when: { lastRace: { recent: 2 } }, text: 'A mail from Flight: “test flight at the river tonight. also your last 600 in the {race} was 35.2. that’s not a compliment, it’s a number”' },
        { kind: 'workshop', text: 'Two knocks on your door, then fast footsteps going away. A note on the floor: “Need hands. Small ones. Yours are adequate.”' },
        { kind: 'workshop', text: 'Three mails from Flight: “i need someone to hold a thing”, then “not you specifically”, then “ok you specifically”.' },
        { kind: 'visit', text: 'Flight passes you on the stairs and says, to the banister, “I’ll be in my room tonight. Not that it matters.”' },
      ],
      // Three messages, then "nvm".
      mail: [
        { id: 'fl.crosswind', text: ['did you see the', 'the crosswind thing at the river today', 'never mind it was stupid', 'nvm'] },
        { id: 'fl.awake', text: ['are you awake', 'the wing held at forty metres', 'it’s 2am. obviously you’re not awake', 'nvm'] },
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
        { id: 'fl.machine', when: { all: [{ meter: 'alcohol', gte: 40 }, { any: [{ hangover: { gte: 1 } }, { suspicion: 'flight', gte: 1 }] }] }, text: ['you smelled like the machine behind dorm b', 'i’m not saying anything', 'i’m not', 'nvm'] },
        { id: 'fl.couple', when: { rstage: 'khan', gte: 3 }, once: true, text: ['so you and khan', 'she told the whole corridor. she told the vending machine', 'congratulations. it’s gross. congratulations', 'nvm'] },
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
        { text: 'Get the glider past a hundred metres without anyone watching it go wrong.' },
        { text: 'Write the Institute in Tsukuba a letter. Not send it. Write it.' },
        { text: 'Fix the lawnmower engine. It hates cold mornings.' },
        { text: 'Win an argument with Khan. Any argument.' },
        { when: { all: [{ calYear: 2002 }, { month: [3, 4] }] }, text: 'The Satsuki Sho.' },
        { when: { all: [{ calYear: 2002 }, { month: [5, 6] }] }, text: 'The Derby. As far as she’s concerned it’s Air Shakur’s race until she wins it.' },
        { when: { all: [{ calYear: 2002 }, { month: [9, 10] }] }, text: 'The Kikuka Sho. Three thousand metres, and a split planned for every hundred.' },
        { when: { all: [{ calYear: 2003 }, { month: [4, 5] }] }, text: 'The Tenno Sho in spring. Thirty-two hundred metres. She has a spreadsheet.' },
        { when: { all: [{ calYear: 2003 }, { month: [5, 6] }] }, text: 'The Takarazuka Kinen.' },
        { when: { all: [{ calYear: 2003 }, { month: [10, 11] }, { notFlag: 'flightCrashed' }] }, text: 'The Japan Cup.' },
        { when: { all: [{ calYear: 2003 }, { flag: 'flightCrashed' }] }, text: 'Get the cast off. Get back in the air.' },
      ],
      lines: {
        see: {
          khan: [
            '{a} and {b} argued about whether the goddesses allow powered flight. They both lost.',
            '{a} told {b} she prays like a car alarm. {b} prayed for her, loudly, through the door.',
            '{a} and {b} had a two-hour family argument about a cousin neither of them likes.',
            '{b} borrowed {a}’s soldering iron to fix her hand drum. {a} pretended not to help.',
          ],
          flora: [
            '{b} brought {a} too many flowers again. {a} kept every one.',
            '{a} let {b} sit in the workshop while she worked. She was polite for three hours, a record.',
            '{b} got {a} to eat a vegetable.',
          ],
          caviar: ['{a} explained lift to {b} with a paper plane. {b} clapped.'],
          manowar: ['{b} wanted a remote-control car. {a} built it in one night, and was furious when {b} got bored of it by Friday.'],
          konig: ['{a} told {b} her stride was inefficient. {b} looked down at her until she left.'],
          _: ['{a} spent an evening with {b} and said nothing rude for almost an hour.'],
        },
        train: ['{a} trained alone with a stopwatch and a clipboard.', '{a} ran the long course twice and wrote down every split.'],
        rest: ['{a} didn’t leave her room all week. The lathe ran until two every night.', '{a} slept fourteen hours after finishing a wing.'],
        out: ['{a} went to the junk market in Akihabara and came back with a bag of something that clanks.', '{a} flew the glider at the river. Nobody went with her.'],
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
          '{who} weighs the servo in her palm like a jeweller. “This is a decent servo.” It goes on the shelf over her bed, where the good things go.',
          '“Rivets,” {who} says. “You bought me rivets.” She says it like you bought her a puppy.',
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
      'Flight shows you a wind tunnel made from a box fan and three hundred drinking straws. You aren’t allowed to breathe near it.',
      'Flight explains why every plane you’ve ever flown in was designed wrong. It takes all afternoon, and she’s in a better mood at the end of it.',
      'Flight lets you sand a rib for the new wing. She redoes it when she thinks you aren’t looking.',
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Flight has your race on tape. She pauses it every few seconds to tell you what you did wrong, then rewinds the finish four times.' },
      { when: { lastRace: { recent: 2 } }, text: 'Flight has your {race} result cut out of the paper, with her own sectional times pencilled down the margin. “They round,” she says. “The paper. To the tenth. Like animals.”' },
      { when: { lastRace: { won: false, recent: 2 } }, text: 'Flight doesn’t mention the race. She hands you a screwdriver and a broken servo, and you take it apart for an hour without either of you saying a word.' },
      { when: { wins: 'graded', gte: 3 }, text: 'Flight says your record is “statistically defensible now,” and goes back to soldering before you can answer.' },
      { when: { rel: 'khan:flight', gte: 20 }, text: 'Khan is in Flight’s workshop when you get there, holding a wing spar and praying over it. Flight lets her.' },
      { when: { stressTier: ['strained', 'breaking'] }, text: 'Flight looks at you for a long second, turns the lathe off, and works by hand for the rest of the evening.' },
      { when: { all: [{ meter: 'alcohol', gte: 60 }, { suspicion: 'flight', gte: 1 }] }, text: 'Before you sit down, Flight moves the solvent tins to the far shelf. She doesn’t explain, and she doesn’t move them back.' },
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
    { id: 'fl.nvm', when: { bond: 'flight', gte: 30 }, cooldown: 60, text: 'Flight sent three mails and then “nvm.” I’m starting to think “nvm” means come over.' },
    { id: 'fl.crash', when: { flag: 'flightCrashHelped' }, priority: 4, once: true, text: 'Flight put her glider in the Tama and spent the whole five minutes the nurse gave us telling me the data was good. It probably was, she’d know..! Her other hand never stopped shaking. Not once.' },
    { id: 'fl.crash.missed', when: { flag: 'flightCrashMissed' }, priority: 4, once: true, text: 'Flight crashed on Tuesday. I found out on Friday, from Khan, at breakfast. She’d mailed me. I thought it was nothing.' },
  ],

  voice: [
    { after: ['flight'], when: { meter: 'worth', lt: 30 }, text: 'She only puts up with you because nobody else comes.' },
  ],
};
