// Zugzwang König, round three (docs/konig/PLAN.md §5, 145): the others with König. A feature module
// (features/index.js). Adds to what cohort.js / life.js / romance.js / venus_calls.js already have:
//
//   A small arc each (want, turn, end):
//     Flora    the tape (2002) → she's stopping (spring 2003) → the greenhouse after the funeral
//              (Sep 2003, the turn) → she tapes her feet before an autumn G1 → letters from Chiba
//              (2004) → the coffee tree flowers in the study (2006: "four years").
//     Flight   the fan (2002–03) → König asks her for light gates for the yard (2003, the turn: "a
//              pity job?") → the night test with Linder's stopwatch (late 2003–04) → the gates in
//              the Institute's yard (2005; she comes herself if König invited her and bond 30+).
//     Khan     who do you pray to (2002) → blessing Mother's ring (Sep 2003, the turn) → the stone in
//              her shoe until the crowning (2004) → König kneels, the last week (Dec 2004) → the
//              stone comes out the morning of the coronation (in person, or a parcel).
//     Man O' War  the interview tape (after a G1, Program) → the bedsheet at Longchamp (the Arc, post)
//              → postcards when König is flashy, one when she's been quiet (post).
//   Race days: in the field with Flight / Khan / Flora (race_before, priority 4), Flight after
//     (race:after), friends in the stand at Japanese G1s (priority 2, under Man O' War's 3).
//   The big days: the death and the fax (mail, Flora's and Khan's turns), the coronation (the post
//     from abroad), Strasbourg and Venus's fate (the post from abroad), graduation (Flora's letter,
//     Khan's last prayer, Flight's and Venus's mail).
//
// Flags (← all set here): npFloraTape, npFloraTold ('finish' | 'tell' | 'quiet'), npFloraHeld,
// npFlightFan ('quiet' | 'loud'), npFlightGates ('paid' | 'invited', then 'built'), npFlightGatesIn,
// npFlightInvited, npKhanAsked, npKhanRing ('blessed' | 'refused'), npKhanStone, npKhanKnelt, npMowCoach.

const TRACEN = { all: [{ phase: 'program' }, { notFlag: 'funeralAway' }] };
const POST = { phase: 'post' };
const PEACE = { any: [{ notFlag: 'warOn' }, { flag: 'warEnd' }] };
const HOME = { all: [POST, PEACE, { flag: 'crowned' }] };
const DEAD = { flag: 'motherDead' };
const JP_G1 = { all: [{ raceGrade: 'G1' }, { fn: (ctx) => ctx.race?.circuit === 'JP' }] };
// Flora is at Tracen through 2003, then at her aunt's nursery in Chiba.
const FLORA_HERE = { all: [{ met: 'flora' }, { calYear: { lte: 2003 } }, TRACEN] };
// Man O' War, at Tracen and still talking to her (cohort.js's MOW_LIVE).
const MOW_LIVE = { all: [{ met: 'manowar' }, TRACEN, { calYear: { lte: 2004 } }, { notFlag: 'mowDropped' }] };
const VEN_OK = { all: [{ seen: 'konig.venus.race.first' }, { notFlag: 'sic_venus' }, { notFlag: 'venusLeft' }] };
const LEFT = { flag: 'venusLeft' };
const CAV_PARTNER = { flag: 'partner', eq: 'caviar' };
const mail = (from, text) => ({ do: { mail: { from, text } }, silent: true });
// Round three's other modules (read only): spotlight.js s.kp.spot, duels.js s.kp.duels.
const STREAK = (n) => ({ fn: (ctx) => (ctx.game.state.kp?.spot?.streak ?? 0) >= n });
const DUEL_WON = { fn: (ctx) => (ctx.game.state.kp?.duels?.log || []).some((d) => d.result === 'won') };

// ═════════════════════════ AGNES FLORA ═════════════════════════

const FLORA = [
  {
    id: 'konig.npcs.flora.tape', trigger: 'turn', group: 'npcFlora', priority: 10, chance: 0.25,
    when: { all: [TRACEN, { calYear: 2002 }, { turn: { gte: 4, lte: 21 } }, { met: 'flora' }, { bond: 'flora', gte: 6 }] },
    title: 'THE BACK STAIRS', sub: 'Agnes Flora',
    beats: [
      'Flora finds you on the back stairs of Dorm B at a quarter to five, taping a blister on your heel.',
      'flora: Oh, hon. Not like that. You’re wrapping it like a parcel. Give it here.',
      'player: I can do it.',
      'flora: I know you can do it. Give it here anyway.',
      'She sits on the step below you with her watering can between her boots, peels off what you did, and starts again. Her hands are cold from the greenhouse hose. She does the heel, then the ball of the foot without asking, because she saw that one too.',
      'flora: Who does these for you at home?',
      'player: My mother. Before the big races. She says the house physio wraps them too loose.',
      'flora: Your mother tapes your feet? The Head of the whole… thing?',
      'player: The Head of Estate. Yes. Since I was nine.',
      'flora: Hell. That’s lovely, sweetheart. Mine used to cut my toenails on the porch till I was twelve, and I screamed the whole time.',
      'She pats the tape down flat with her thumb, twice.',
      'flora: Okay. Till you’re home, I’ll do the big ones. Come find me before your G1s. Don’t argue.',
      { prompt: 'She’s still holding your foot.', choice: [
        { text: '“Fine.”', do: { bond: { flora: 4 }, flags: { npFloraTape: true } },
          then: ['flora: Fine! She said fine. Hell, I’m writing that down.', 'player: Don’t write it down.'] },
        { text: '“It isn’t necessary.”', do: { bond: { flora: 2 }, flags: { npFloraTape: true } },
          then: ['flora: Lots of nice things aren’t necessary, hon. Lace your boot.', 'You lace your boot. The tape holds through the whole morning session, which yours never does.'] },
      ] },
    ],
  },
  {
    id: 'konig.npcs.flora.tired', trigger: 'turn', group: 'npcFlora', priority: 10, chance: 0.3,
    when: { all: [FLORA_HERE, { calYear: 2003 }, { turn: { gte: 3, lte: 11 } }, { bond: 'flora', gte: 15 }] },
    title: 'THE GREENHOUSE', sub: 'Before dawn',
    beats: [
      'Flora wants to tell you something before she tells her sisters.',
      'The greenhouse light was on when you went past at half past four. She waves you in with a trowel.',
      'flora: Sit. You won’t make a face, that’s why it’s you. Flight would make a face. Tachyon would write it down.',
      'player: Make a face about what?',
      'flora: I’m stopping. Racing. After this year.',
      'She turns a seed tray round on the bench so the shoots face the window, and then turns it back.',
      'flora: My aunt has a nursery in Chiba. Forty greenhouses, and a dog. She’s getting old and she wants somebody. And I’m tired, hon. I’ve been tired since I was fourteen. I only kept going because I’m the eldest, and the eldest is supposed to be the fast one, and I’m not even, Tachyon was, and now there’s Flight, and I’m just… I’m good at the greenhouse. I’m really good at the greenhouse.',
      'player: Then stop.',
      'flora: Just like that?',
      'player: You’ve decided already. You’re asking for leave.',
      'flora: …Hell. Yeah. I guess I am.',
      { prompt: 'She’s waiting to see if you’ll say anything else.', choice: [
        { text: '“Run the season out first.”', do: { bond: { flora: 3 }, flags: { npFloraTold: 'finish' } },
          then: ['player: Finish the year. You entered the races. Finish what you entered, then go.', 'flora: That’s such a you thing to say.', 'player: It’s correct.', 'flora: It is, a bit. Okay. Okay! I’ll finish the year.'] },
        { text: '“Tell your sisters today.”', do: { bond: { flora: 4 }, flags: { npFloraTold: 'tell' } },
          then: ['player: Tell them today. If you wait, it gets harder.', 'flora: What do you know about it?', 'player: My sister.', 'She looks at you for a while. Then she puts the trowel down, wipes her hands on her apron, and goes upstairs to knock on Flight’s door at five in the morning.'] },
        { text: 'Pass her the next tray.', do: { bond: { flora: 2 }, flags: { npFloraTold: 'quiet' } },
          then: ['You pass her the next tray. She pricks out seedlings for twenty minutes and you hold the trays, and nobody says anything else. She looks better by the end of it.'] },
      ] },
    ],
  },
  // The turn: back from the funeral.
  {
    id: 'konig.npcs.flora.after', trigger: 'turn', group: 'npcFlora', priority: 14,
    when: { all: [FLORA_HERE, DEAD, { calYear: 2003 }, { turn: { gte: 16, lte: 19 } }, { bond: 'flora', gte: 8 }] },
    title: 'THE GREENHOUSE', sub: 'Half past four',
    beats: [
      'Flora has been waiting for you to come back from Bavaria.',
      'At half past four on your first morning back, the greenhouse light is on and the door is propped open with a bucket. She’s standing in the doorway in her rubber boots.',
      'flora: Hi, hon. Come here a minute. Before the track. Linder said he’d wait, I asked him.',
      'player: You asked Linder.',
      'flora: I went down to his office yesterday and asked him. He was very polite about it. Come in, it’s cold.',
      'She doesn’t hug you. She sits you on the upturned bucket, gives you a tray of basil to thin and a pair of scissors, and starts on the tray next to yours.',
      'For a while it’s only the scissors.',
      'flora: I don’t know what it’s like. My mom’s alive, she’s in Hokkaido yelling at the TV. So I’m not going to say I know.',
      'flora: But I know what somebody looks like when they’re holding a whole house up on their own, sweetheart. I did it at home for years. You stand like that. You’ve stood like that since you got off the bus.',
      'player: The committee sits on Thursday. By phone. I chair it now.',
      'flora: Okay.',
      'player: She did it for thirty years. She had a pen in her hand.',
      'You cut a seedling you meant to keep, and look at it lying on the bench.',
      'flora: Leave it. It doesn’t matter. Hell, there’s two hundred of them.',
      { prompt: 'Flora has stopped cutting.', choice: [
        { text: 'Let her hold on to you.', do: { bond: { flora: 6 }, m: { stress: -8, pressure: -4 }, flags: { npFloraHeld: true } },
          then: [
            'She comes round the bench and puts her arms round you from behind, with you still sitting on the bucket, so for once she doesn’t have to stand on anything.',
            'She doesn’t say anything else. She holds on, and you sit there with the scissors in your hand, and you let her.',
            'When Linder’s whistle goes down on the track she lets go and wipes her face with her glove, and then yours with the other one.',
          ] },
        { text: '“Show me which ones to keep.”', do: { bond: { flora: 4 }, m: { stress: -5, pressure: -3 }, flags: { npFloraHeld: true } },
          then: [
            'flora: The strong ones. Keep the strong ones and give them room.',
            'player: How much room?',
            'flora: Two fingers. Your fingers. Three of mine.',
            'You do the whole tray. She checks it after, and you got every one right. She doesn’t say so. She puts the tray on the shelf where the sun comes in first.',
          ] },
        { text: 'Go to the track.', do: { bond: { flora: 2 }, m: { stress: -2 } },
          then: [
            'player: Linder’s waiting.',
            'flora: He said he’d wait.',
            'player: He shouldn’t have to.',
            'You put the scissors down and go. She calls after you that the door’s open every morning. It is. All that week the light is on at half past four, and the bucket is in the door.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.npcs.flora.raceTape', trigger: 'race_before', priority: 6, card: false,
    when: { all: [FLORA_HERE, DEAD, { calYear: 2003 }, { raceGrade: 'G1' }, { flag: 'npFloraTape' }] },
    title: 'THE WEIGHING ROOM', sub: 'Agnes Flora',
    beats: [
      'Flora is in the weighing room before the {race} with a roll of tape and her sleeves pushed up. She isn’t supposed to be in here. Nobody tells her to leave.',
      'flora: Boots off, hon. I said till you’re home. You’re not home yet.',
      'She does the heel, and the ball of the foot, and pats the tape down twice with her thumb.',
      'flora: There. Go on. She’d be watching.',
      'player: She’d be shouting at the television. She hated how they film the back straight.',
      'flora: Then go and make the back straight look good..!',
      { do: { m: { pressure: -3 }, bond: { flora: 2 }, raceMod: { stats: { willpower: 1.02 }, label: 'Flora taped your feet' } } },
    ],
  },
  {
    id: 'konig.npcs.flora.letter1', trigger: 'turn', group: 'npcLetters', priority: 9, card: false,
    when: { all: [{ calYear: 2004 }, { month: [3, 4, 5] }, { seen: 'konig.cohort.flora.bye' }] },
    title: 'A LETTER', sub: 'Chiba',
    beats: [
      'A letter from Flora, in Chiba, with a pressed sweet pea in the fold.',
      '~ “Sweetheart! The nursery is forty greenhouses and I’ve been in every one of them twice. Auntie’s dog is called Kuri and he eats the tomatoes off the vine, I’ve given up..!”',
      '~ “I sleep now. Eight hours. Isn’t that mad? Are you watering the coffee tree on Mondays? Out of the wind? Look after your sister. Look after you first. F.”',
      { do: { m: { stress: -3 }, bond: { flora: 2 } } },
    ],
  },
  {
    id: 'konig.npcs.flora.letter2', trigger: 'turn', group: 'npcLetters', priority: 9, card: false,
    when: { all: [{ calYear: 2004 }, { month: [10, 11, 12] }, { turn: { lte: 22 } }, { seen: 'konig.npcs.flora.letter1' }] },
    title: 'A LETTER', sub: 'Chiba',
    beats: [
      'Another letter from Chiba. Flora’s handwriting gets bigger at the end of every line, so it slopes down the page.',
      { if: { flag: 'warOn' }, then: [
        '~ “I see you on the news every night and I can’t stand it, hon. They show the yard with the soldiers in it. Are you eating? You’re not eating. Write back one word so I know you’re all right. Any word. F.”',
        'You write back one word, the way she asked: “Alive.”',
      ], else: [
        '~ “You graduate in a few weeks! I wanted to come. Auntie says the nursery can’t spare me at Christmas, it’s poinsettia season. Stand up straight in the hall. You will anyway. I’m so proud of you, hon, I don’t care if that’s weird. F.”',
      ] },
      { do: { m: { stress: -2 }, bond: { flora: 2 } } },
    ],
  },
  // The end: "four years before it does anything" (cohort.js konig.cohort.flora.bye).
  {
    id: 'konig.npcs.flora.coffee', trigger: 'turn', group: 'npcFlora', priority: 12,
    when: { all: [POST, { calYear: 2006 }, { month: [2, 3, 4, 5, 6] }, { seen: 'konig.cohort.flora.bye' }] },
    title: 'THE COFFEE TREE', sub: 'The study',
    beats: [
      'The coffee tree Flora gave you has flowered.',
      'It came home from Tokyo in the second trunk, wrapped in your training jacket, and it’s been on the windowsill of the study ever since: watered on Mondays, out of the wind. This morning there are white flowers along two of the branches, small, five petals each. They smell of jasmine.',
      'Flora said four years, and it’s been four years.',
      'You count them. Thirty-one. You write the number on the calendar, under Monday.',
      'Then you write to Flora on the house paper, with the crest at the top, which she’ll think is funny.',
      '~ “Flora. The coffee tree has flowered. Thirty-one. Watered on Mondays. Z. K.”',
      '--',
      'Her answer comes two weeks later: four pages, and a photograph of Kuri with a tomato in his mouth.',
      '~ “THIRTY-ONE!! Hon, I cried in the potting shed. Next you get cherries, and then beans, and then you roast them yourself and send me some. That’s the deal. F.”',
      { do: { bond: { flora: 4 }, m: { stress: -5, pressure: -3, worth: 1 } } },
    ],
  },
];

// ═════════════════════════ AGNES FLIGHT ═════════════════════════

const GATE_TEST_TIME = { any: [{ all: [{ calYear: 2003 }, { turn: { gte: 18 } }] }, { all: [{ calYear: 2004 }, { turn: { lte: 18 } }] }] };

const FLIGHT = [
  {
    id: 'konig.npcs.flight.fan', trigger: 'turn', group: 'npcFlight', priority: 10, chance: 0.3,
    when: { all: [TRACEN, { calYear: { lte: 2003 } }, { any: [{ calYear: 2003 }, { turn: { gte: 6 } }] }, { met: 'flight' }, { bond: 'flight', gte: 8 }] },
    title: 'ROOM 216', sub: 'The fan',
    beats: [
      'Flight wants to fix your fan.',
      'She’s outside 216 at nine at night with a toolbox, and a towel over her arm.',
      'flight: The bearing’s going. I can hear it through the wall. It’s been ticking at about two hertz since March and I can’t think.',
      'player: I need it tonight.',
      'flight: You’ll have it tonight. Twenty minutes. Give it here.',
      'She takes it apart on the towel on your floor. Caviar watches from her bed with her knees up and the lamp on, and Flight tells her the name of every part without being asked.',
      'flight: See that? That’s the bearing. That’s the whole problem. It’s a forty-yen part and it’s been ruining my life.',
      'Twenty-five minutes later she plugs it back in. It goes round with no tick at all. It’s quieter than it’s ever been.',
      'flight: Four decibels down. I measured.',
      'player: It was louder before.',
      'flight: Yes. That’s what fixed means.',
      'player: I liked it louder.',
      'Flight looks at you, then at the fan, then at you again.',
      'flight: You’re joking.',
      'player: I sleep with it for the noise.',
      { prompt: 'Flight is still holding the screwdriver.', choice: [
        { text: '“Leave it like this.”', do: { bond: { flight: 4 }, flags: { npFlightFan: 'quiet' } },
          then: ['player: Leave it. I’ll get used to it.', 'flight: You won’t. You’ll be up at two. Fine. FINE. Tell me tomorrow if it’s bad, and I’ll make it bad again.', 'It is bad. You sleep three hours and don’t mention it at breakfast. She can tell anyway, and she doesn’t say so either.'] },
        { text: '“Put the noise back.”', do: { bond: { flight: 6 }, flags: { npFlightFan: 'loud' } },
          then: [
            'flight: Put the noise back. You want me to break it.',
            'player: Not break it. A steady noise. Not the tick.',
            'flight: …Oh. A steady noise. That I can do. That’s actually interesting.',
            'She takes the grille off again and bends one blade a millimeter with her pliers. When she turns it on it hums, low and even, with no tick in it.',
            'flight: There. It’s louder and it isn’t broken. Nobody’s ever asked me for that.',
            'You sleep six hours. In the morning there are three mails from her: “is it ok”, “i can adjust it”, “nvm”.',
          ] },
      ] },
    ],
  },
  // The turn: König asks her for something, and Flight hears pity.
  {
    id: 'konig.npcs.flight.gates', trigger: 'turn', group: 'npcFlight', priority: 11, chance: 0.3,
    when: { all: [TRACEN, { calYear: 2003 }, { turn: { gte: 2, lte: 21 } }, { met: 'flight' }, { bond: 'flight', gte: 16 }, { any: [{ seen: 'konig.npcs.flight.fan' }, { flag: 'kflightBoot' }] }] },
    title: 'THE WORKSHOP', sub: 'Agnes Flight',
    beats: [
      'You want Flight to build you something.',
      'She lets you into the workshop because you knocked three times, which is the number she said, and then she stands between you and the bench.',
      'flight: What.',
      'player: At home the yard is timed by hand. Every squire, every 200, every morning. Twelve men with stopwatches on the rail. It’s been done that way since 1962.',
      'flight: That’s insane.',
      'player: It’s slow, and the men disagree by a tenth. I want a machine. Every 200 meters, printed, before the runner is back at the rail.',
      'flight: Light gates. A beam across the track, a counter at each post, a cable back to a printer. You’d need ten posts for a 2,000.',
      'flight: …Twelve. For the bends.',
      'She’s already looking at the ceiling, working it out. Then she stops and looks at you, and her face shuts.',
      'flight: Is this because of Tsukuba? Did Flora tell you? I don’t need a pity job from the number one. I’m not one of your squires.',
      'player: I don’t know what Tsukuba is.',
      'flight: The institute. They said no. It doesn’t matter.',
      'player: I want the splits. I don’t do favors. Ask anyone in my house.',
      'flight: …Ugh. Okay. That’s true. You don’t.',
      { prompt: 'She wants to know what she gets out of it.', choice: [
        { text: '“Name a price.”', hint: '¥180,000. Flight bond up.', req: { money: { gte: 180000 } }, do: { m: { money: -180000 }, bond: { flight: 5 }, flags: { npFlightGates: 'paid' } },
          then: ['flight: A hundred and eighty thousand yen. For parts. My time’s free, because I want to see if it works.', 'You bring it from the bank machine in Fuchū in an envelope. She counts it twice and writes you a receipt, and signs it like a contract.'] },
        { text: '“You can put it in the yard yourself.”', hint: 'Flight bond up.', do: { bond: { flight: 6 }, flags: { npFlightGates: 'invited', npFlightInvited: true } },
          then: [
            'player: When it works, you put it in the yard yourself. At the Institute. On a real track.',
            'flight: In Germany?',
            'player: In Bavaria.',
            'flight: I’d have to fly there.',
            'player: Yes.',
            'Flight goes red from the neck up. She turns round to the bench so you can’t see it, and starts drawing posts on the back of an envelope.',
            'flight: I’m not saying yes. Hand me the ruler.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.npcs.flight.test', trigger: 'turn', group: 'npcFlight', priority: 11, chance: 0.4,
    when: { all: [TRACEN, GATE_TEST_TIME, { flag: 'npFlightGates', in: ['paid', 'invited'] }] },
    title: 'THE OUTER TRACK', sub: 'After dark',
    beats: [
      'Flight wants you on the outer track at ten at night. The gates are ready, she says. Mostly.',
      'There are twelve posts along the rail, gray plastic pipes on tripods, with a cable running from each one back to a folding table and a dot-matrix printer from the data room. Transcend lent it to her and made her sign for it.',
      'Linder is at the rail with his stopwatch, because you asked him. Agnes Tachyon is on the bench behind him with her cane across her knees, because nobody did.',
      'tachyon: Don’t mind me. My little sister built something. I’m only here for the data.',
      'flight: She isn’t here. Ignore her. Go when the light’s green.',
      'You go when the light’s green: 2,000 meters at race pace in the dark, past twelve little red lights, and the printer starts chattering before you’re round the last bend.',
      'By the time you walk back, Flight has the paper in both hands.',
      'flight: Twelve splits. Every one. 11.9, 11.8, 11.8, 12.0…',
      'linder: Mine has the second at 11.9.',
      'flight: Yours is a man pressing a button.',
      'linder: Yes.',
      'flight: The beam doesn’t have a thumb. You’re a hundredth late at the start and a hundredth late at the end, because your thumb is a thumb. It’s not personal.',
      'Linder looks at his stopwatch. Then he puts it in his pocket, which you have never once seen him do at a track.',
      'linder: Run it again, Heiress. I want to see it twice.',
      { prompt: 'Flight is waiting for you to say something about it.', choice: [
        { text: '“Good.”', do: { bond: { flight: 3 } },
          then: ['player: Good.', 'flight: Good. Just good?', 'player: Good is the most I say. Ask Linder.', 'linder: It is the most she says.', 'Flight looks down at the paper. Her ears go up, and she tries to make them go back down and can’t.'] },
        { text: '“My mother timed the yard by hand.”', if: DEAD, do: { bond: { flight: 5 }, m: { pressure: -2 } },
          then: ['player: My mother timed the yard by hand for thirty years. She’d have hated this.', 'flight: Oh. I…', 'player: Then she’d have ordered twelve more.', 'Flight laughs, once, surprised. Then she stops, because she isn’t sure she was allowed.', 'flight: Twelve more. I can do twelve more.'] },
        { text: 'Tell her the third post is late.', check: { stat: 'intelligence', dc: 600 },
          pass: ['player: The third post is late. My split there is 12.0, and I didn’t slow down. It’s set back from the line.', 'Flight runs to the third post with a tape measure. It’s two and a half centimeters behind the line.', 'flight: How did you KNOW that?', 'player: I know what I ran.', 'flight: That’s… okay, that’s terrifying. Thank you. Don’t tell Tachyon.', 'tachyon: Too late!', { do: { bond: { flight: 6 }, stats: { intelligence: 3 } } }],
          fail: ['player: The third post is late.', 'Flight checks it with a tape measure. It isn’t. You were slow there.', 'flight: You were slow.', 'player: I wasn’t slow.', 'flight: The light says you were slow.', { do: { bond: { flight: 2 }, m: { stress: 2 } } }] },
      ] },
      { do: { flags: { npFlightGates: 'built' } }, silent: true },
    ],
  },
  // The end: the gates in the yard. She comes herself if König asked her to and she's close enough.
  {
    id: 'konig.npcs.flight.yard', trigger: 'turn', group: 'npcFlight', priority: 20, chance: 0.5,
    when: { all: [HOME, { flag: 'npFlightGates', eq: 'built' }] },
    title: 'THE YARD', sub: 'Twelve posts',
    beats: [
      { if: { any: [{ all: [{ flag: 'npFlightInvited' }, { bond: 'flight', gte: 30 }] }, { bond: 'flight', gte: 45 }] },
        then: [
          'Flight comes to Bavaria with two crates and a carry-on. Ottokar Auzmuerzer meets her at Munich himself. He has read her packing list twice and has questions about all of it.',
          'She puts the gates in the yard in three days. She talks to nobody but Ottokar, who has run the house’s cars and planes for twenty years and understands every word she says, and the two of them argue about cable on their knees in the dirt.',
          'On the third morning the squires run their 1,000s through twelve posts, and the printer by the rail starts before the first of them is back. The twelve men who time the yard stand along the rail with their stopwatches and don’t know what to do with them.',
          { if: { flag: 'beloved' }, then: ['The squires come to the rail and clap for her. She doesn’t know where to look, so she looks at the printer.'] },
          'flight: It works. It works on a real track. In Germany.',
          'player: Good.',
          'flight: I know. I know what good means now.',
          'Before she flies home, Ottokar takes her out to the house’s hangar by the airfield and lets her sit in the cockpit of the house plane. She sits in it for two hours and doesn’t touch anything.',
          'She mails you from the plane on the way home: “thank you”. Then nothing for a long time. Then “nvm”. Then “not nvm”.',
          { do: { m: { hAuz: 3, honor: 2 }, bond: { flight: 5 }, flags: { npFlightGatesIn: true } } },
        ],
        else: [
          'A crate comes from Japan, marked FRAGILE in three languages and THIS WAY UP on all six sides.',
          'Inside, in foam, are twelve light gates, a counter, a printer, and a manual Flight typed herself, forty pages with diagrams. On the last page, in pen: “set the posts ON the line. not near it. on it. F.”',
          'Ottokar Auzmuerzer’s men put them up in a day, reading the manual out loud to each other.',
          'On Monday the squires run their 1,000s through twelve posts, and the printer by the rail starts before the first of them is back. The men who time the yard stand along the rail with their stopwatches and don’t know what to do with them.',
          'That night you mail her: “It works.” She mails back three times: “good”, “i know”, “nvm”.',
          { do: { m: { hAuz: 2, honor: 1 }, bond: { flight: 3 }, flags: { npFlightGatesIn: true } } },
        ] },
    ],
  },
];

// ═════════════════════════ AGNES KHAN ═════════════════════════

const KHAN = [
  {
    id: 'konig.npcs.khan.god', trigger: 'turn', group: 'npcKhan', priority: 10, chance: 0.3,
    when: { all: [TRACEN, { calYear: 2002 }, { turn: { gte: 4, lte: 22 } }, { met: 'khan' }, { bond: 'khan', gte: 6 }] },
    title: 'DORMITORY B', sub: 'The corridor',
    beats: [
      'Khan wants to know who you pray to.',
      'She stops you in the corridor with her drum under one arm and the rosary wound round her wrist.',
      'khan: Tall one! A question, and you have to answer it honestly, because the goddesses are listening and they hate a liar more than they hate a coward.',
      'player: What.',
      'khan: Who do you pray to? At night. Before a race. Who?',
      'player: Nobody.',
      'khan: Nobody! Nobody is a lie. Everybody kneels to something, my enormous friend. Lüft says you have a codex, a big book of rules, and a chair at the end of a table that your mother sits in, and one day you’ll sit in it after her. That’s a god. You kneel to a chair.',
      'player: It’s a house. It has rules. I keep them.',
      'khan: That’s what every heathen says about her idol before it eats her. Do you know what happens to people who kneel to crowns? In the old stories the crown gets heavier every year, until it pushes them down into the ground, and they die standing up, and the birds take their eyes first, because the eyes are the only part still looking up.',
      'player: We don’t have a crown.',
      'khan: You will. It’s already on you. I can see it from here.',
      { prompt: 'She’s still waiting for a name.', choice: [
        { text: '“The house.”', do: { bond: { khan: 3 }, rivalry: { khan: 1 }, flags: { npKhanAsked: 'house' } },
          then: ['player: The house, then. If you need a name.', 'khan: Honest! Horrible, but honest. I’ll pray for you double, tall one. Once for you and once for the poor chair.'] },
        { text: '“Nobody. I win anyway.”', do: { rivalry: { khan: 3 }, bond: { khan: 1 }, flags: { npKhanAsked: 'nobody' } },
          then: ['khan: You win because I FAST for you, you arrogant white mountain! I fainted in the bath twice in March!', 'player: I didn’t ask you to.', 'khan: Nobody ever ASKS.'] },
        { text: '“Who do you pray to?”', do: { bond: { khan: 4 }, flags: { npKhanAsked: 'asked' } },
          then: [
            'khan: Oh! Oh, nobody ever asks me back!',
            'She tells you. All three of them, their names, what each one wants, and what each one does to people who disappoint her, for twenty minutes in the corridor with the drum under her arm, until Caviar opens 216 to see who’s being murdered.',
            'khan: You listened to all of it. Every word. Heathen, you’re halfway there.',
          ] },
      ] },
    ],
  },
  // The turn: Mother's ring.
  {
    id: 'konig.npcs.khan.ring', trigger: 'turn', group: 'npcKhan', priority: 13,
    when: { all: [TRACEN, DEAD, { calYear: 2003 }, { turn: { gte: 16, lte: 21 } }, { met: 'khan' }, { bond: 'khan', gte: 10 }] },
    title: 'ROOM 214', sub: 'Evening prayer',
    beats: [
      'Khan wants to bless your mother’s ring.',
      'She’s seen it on the chain under your collar. At nine she knocks on 216 with her palm already wrapped in a handkerchief.',
      'khan: Give it here. Just for tonight. I’ll bring it back before your track, I swear on all three of them and on my grandmother.',
      'player: It’s the Head of Estate’s ring.',
      'khan: It’s your mother’s ring, my stubborn, frozen girl. It was on her hand. I want to put it on the shelf with the goddesses for one night, so they know whose it was.',
      'player: They don’t know her.',
      'khan: They know everybody. That’s the job.',
      '--',
      'You follow her down to 214. Lüft is out. The three wooden goddesses are on the shelf over the bed with the incense and the bowl of milk, and a new candle that wasn’t there last week.',
      'khan: I lit that one the night of the fax. I didn’t tell you. You’d have said something cold.',
      { prompt: 'She’s holding her hand out for the ring.', choice: [
        { text: 'Give her the ring.', do: { bond: { khan: 6 }, m: { stress: -6, pressure: -3 }, flags: { npKhanRing: 'blessed' } },
          then: [
            'You take the chain off over your head. It’s the first time since the funeral.',
            'Khan puts the ring down in front of the middle goddess with both hands. Then she unwraps her palm and opens it again with the needle, quick, and lets three drops fall on the shelf beside it, and then a fourth.',
            'player: Khan.',
            'khan: One for each of them, and one for her. Hush. Kneel.',
            'You kneel. You don’t pray. She does, out loud, for half an hour: for your mother by name, for the house, for the chair, and for every one of the eight heads of house to lose a tooth, a small one, if they’re cruel to you at the table.',
            'khan: Eejee says she was very proud. Of you. I’m only telling you what I’m told.',
            'player: You didn’t know her.',
            'khan: No. But Eejee did, apparently.',
            'In the morning the ring is outside your door on a folded handkerchief before half past four, and the chain has been cleaned.',
          ] },
        { text: '“No.”', do: { bond: { khan: 2 }, rivalry: { khan: 2 }, flags: { npKhanRing: 'refused' } },
          then: [
            'player: No. It stays on.',
            'khan: …Okay. Okay, tall one.',
            'She doesn’t argue, which isn’t like her. She kneels on her own and prays anyway, for your mother, out loud, by name, while you stand in the doorway with your hand over the chain. You stay until she’s done.',
            'khan: There. They know her now anyway.',
            'She pinches the new candle out with two wet fingers and gets up off her knees.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.npcs.khan.stone', trigger: 'turn', group: 'npcKhan', priority: 11, chance: 0.35,
    when: { all: [TRACEN, { calYear: 2004 }, { turn: { gte: 2, lte: 19 } }, { flag: 'head' }, { met: 'khan' }, { bond: 'khan', gte: 16 }, { any: [{ seen: 'konig.npcs.khan.ring' }, { seen: 'konig.npcs.khan.god' }] }] },
    title: 'THE CAFETERIA', sub: 'Breakfast',
    beats: [
      'Khan has read about your house in the paper.',
      'It’s a short piece on the racing paper’s foreign page: the Head of Königsstätten Bayern is crowned in the yard at dawn, the first time she comes home. Khan has underlined “crowned” four times.',
      'khan: You didn’t TELL me. A crown! A real heathen crown, on your head, in front of everybody.',
      'player: There isn’t a crown. There’s a ring. They call it crowning.',
      'khan: That’s worse. That’s a crown pretending to be a ring.',
      'She puts her spoon down, which means it’s serious.',
      'khan: Listen to me, my tall, blind sister. When they put it on you, you’ll be up there on your own. All those houses watching to see if you wobble, and nobody under you holding you up. That’s what a crown is for! One idiot carries it, so everybody else gets to watch.',
      'player: That’s the job.',
      'khan: So I’m taking a vow.',
      'She takes off her left shoe under the table, drops a pebble from the flower bed into it, and puts it back on.',
      'khan: Until they crown you, this stays in my shoe. Every race, every lap, every prayer. So somebody else is carrying a little of it.',
      'player: That’s stupid. You’ll get a blister.',
      'khan: I’ll get forty blisters! I’ll bleed in my shoe for you and be glad of every drop.',
      { prompt: 'She’s already sitting a little lopsided.', choice: [
        { text: '“Take it out.”', do: { bond: { khan: 3 }, flags: { npKhanStone: true } },
          then: ['khan: No.', 'player: Khan.', 'khan: No, and no, and no. You can’t order me, I’m not one of your squires. It’s in. Eat your egg.'] },
        { text: '“…Thank you.”', req: { meter: 'worth', gte: 30 }, hide: true, do: { bond: { khan: 6 }, m: { worth: 1 }, flags: { npKhanStone: true } },
          then: ['You say it to your tray. Khan hears it anyway. She goes pink and talks very loudly about the weather for the rest of breakfast.'] },
        { text: 'Say nothing.', do: { bond: { khan: 2 }, flags: { npKhanStone: true } },
          then: ['You don’t say anything. She limps to class, and to the track, and to evening prayer. At five the next morning you hear her drum, a little uneven.'] },
      ] },
    ],
  },
  // The end, at Tracen: the last prayer.
  {
    id: 'konig.npcs.khan.kneel', trigger: 'turn', group: 'npcKhan', priority: 12,
    when: { all: [TRACEN, { calYear: 2004 }, { turn: { gte: 20, lte: 22 } }, { met: 'khan' }, { bond: 'khan', gte: 20 }, { seen: 'konig.npcs.khan.god' }] },
    title: 'ROOM 214', sub: 'The last week',
    beats: [
      'Khan wants you at evening prayer. She says it’s the last one before you go, so you don’t get to say no.',
      'The shelf is the same: the three goddesses, the incense, the milk, the dish with the dark stain in the bottom. There are boxes on both beds.',
      'You kneel before she asks you to.',
      'Khan stops with the incense in her hand.',
      'khan: You knelt.',
      'player: You said it was the last one.',
      'khan: Three years I’ve been telling you to kneel, you hopeless granite tower, and you pick the last night.',
      'player: You said I didn’t have to believe.',
      'khan: You don’t. You never will. I know.',
      'She kneels next to you, closer than she needs to, her shoulder against your arm, and prays for twenty minutes: for the house, for the chair, for your sister, for Caviar’s parents’ chickens, and for your crown to crack in half if it ever hurts you.',
      { if: { flag: 'npKhanStone' }, then: [
        'When she gets up, she’s still favoring her left foot.',
        'player: It’s still in there.',
        'khan: Until they crown you. I said.',
      ] },
      'khan: There. That’s all I wanted, heathen.',
      'She blows the incense out. You go back to 216 with ash on your knees.',
      { do: { bond: { khan: 5 }, m: { stress: -5, pressure: -2 }, flags: { npKhanKnelt: true } } },
    ],
  },
  // …and the stone comes out the morning of the coronation.
  {
    id: 'konig.npcs.khan.stoneOut', trigger: 'turn', group: 'npcKhan', priority: 18,
    when: { all: [POST, { seen: 'konig.mother.coronation' }, { flag: 'npKhanStone' }] },
    title: 'THE STONE', sub: 'Mother’s desk',
    beats: [
      { if: { here: 'khan' }, then: [
        'Khan comes to the study the morning after the crowning without knocking. The guard on the door has stopped trying.',
        'She puts a pebble on Mother’s desk, on top of the committee minutes. It’s gray and smooth, and a bit brown on one side.',
        'khan: Out. This morning, at half past four, when the band started. I heard it from the gate.',
        'player: You weren’t in the yard.',
        'khan: Hedwig Geriat said heathens stand at the gate. So I stood at the gate! I could see the top of your head. It was enough.',
        'player: I’ll speak to Geriat.',
        'khan: Don’t. I’ve cursed her hat already. Keep the stone. It’s yours, I don’t want it, it’s been in my shoe for a year.',
      ], else: [
        'A small parcel from Tokyo, in brown paper, with the address in Khan’s capitals and far too many stamps.',
        'Inside is a pebble, gray and smooth, and a bit brown on one side. A note is wrapped round it.',
        '~ “OUT. On the morning of your crowning, at half past four your time, which is half past twelve mine. I set an alarm. My foot is a disaster. Keep it on your desk. It has carried your crown with you for a year and now it is holy. Glory to the three. KHAN.”',
      ] },
      'You put it on the desk by the inkwell, where Mother kept her paperweight.',
      { do: { bond: { khan: 4 }, m: { pressure: -2, worth: 1 } } },
    ],
  },
];

// ═════════════════════════ MAN O' WAR ═════════════════════════

const MOW = [
  {
    id: 'konig.npcs.mow.press', trigger: 'turn', group: 'npcMow', priority: 10, chance: 0.35,
    when: { all: [MOW_LIVE, { lastRace: { won: true, grade: 'G1', recent: 2 } }, { bond: 'manowar', gte: 15 }] },
    title: 'HER ROOM', sub: 'Man O’ War',
    beats: [
      'Man O’ War watched your interview after the {race}, and she wants to talk about it.',
      'She taped it. She sits you on her bed, plays it on the little TV on her desk, and pauses it every time you open your mouth.',
      'manowar: Okay. Okay. Listen to this. The guy asks how it feels to win, right? And you go…',
      '~ “Yes.”',
      'manowar: YES. He asked HOW IT FEELS, Bavaria. “Yes” isn’t a feeling!',
      'player: It was the answer.',
      'manowar: To what? You said “yes” six times. I counted. One time he asked what you had for breakfast and you said yes.',
      'player: I had eggs.',
      'manowar: Then SAY eggs!',
      'She takes her hairbrush off the desk and holds it under your chin.',
      'manowar: Again. I’m the guy. Zugzwang König, how does it feel to win the {race}?',
      { prompt: 'She’s holding the hairbrush very still.', choice: [
        { text: 'Answer properly.', check: { stat: 'charisma', dc: 600 },
          pass: [
            'player: It felt correct. I led at the first corner and nobody came. I wanted somebody to come.',
            'Man O’ War lowers the hairbrush.',
            'manowar: Okay, that’s… that’s actually kind of good. That’s cool, in a scary way. Say that one on TV.',
            { do: { stats: { charisma: 4 }, bond: { manowar: 3 }, flags: { npMowCoach: 'good' } } },
          ],
          fail: [
            'player: It felt good. Thank you.',
            'manowar: You sound like a hostage, dude. Again. And this time, blink.',
            { do: { stats: { charisma: 2 }, bond: { manowar: 2 }, flags: { npMowCoach: 'tried' } } },
          ] },
        { text: '“Yes.”', do: { bond: { manowar: 2 }, rivalry: { manowar: 1 } },
          then: ['player: Yes.', 'Man O’ War falls backwards onto the bed and screams into her pillow.', 'manowar: I’m gonna fix you, Bavaria. If it kills me. If it kills BOTH of us.'] },
      ] },
    ],
  },
  // "I’ll take the rail off you in FRANCE" (cohort.js konig.mow.goodbye).
  {
    id: 'konig.npcs.mow.arc', trigger: 'race_before', priority: 20, card: false,
    when: { all: [POST, { raceId: 'prix-de-larc-de-triomphe' }, { flag: 'mowGoodbye' }] },
    title: 'LONGCHAMP', sub: 'The stand',
    beats: [
      'Somebody in the stand at Longchamp is holding up a bedsheet.',
      'It says BAVARIA in purple paint, a meter high, and the last A is squashed because she ran out of sheet. Man O’ War is under it in a Riddle’s Faraway jacket, standing on a plastic seat, with two French girls she’s obviously only just met holding the corners.',
      'Riddle’s Faraway wouldn’t send her to run it, so she flew over to watch.',
      'manowar: BAVARIA! THE 400! NOT THE 600! YOU TAUGHT ME THAT, SO DON’T YOU DARE!',
      'You can hear her from the gate. Half the stand turns round to look.',
      'player: She’s an idiot.',
      'You lift your hand to the stand, once, before you go in.',
      { do: { m: { pressure: -3 }, bond: { manowar: 3 }, raceMod: { stats: { willpower: 1.02 }, label: 'A bedsheet in the stand' } } },
    ],
  },
  // After the Program: she drops you when you're boring and comes back when you're flashy.
  {
    id: 'konig.npcs.mow.card.flashy', trigger: 'turn', group: 'npcLetters', priority: 6, once: false, cooldown: 10, card: false,
    when: { all: [POST, { flag: 'mowGoodbye' }, { seen: 'konig.mow.card1' }, { lastRace: { won: true, grade: 'G1', recent: 2 } }] },
    title: 'A POSTCARD', sub: 'America',
    beats: [
      'A postcard from Man O’ War, in purple gel pen.',
      { random: [
        ['~ “saw the {race} on espn at 4am. u led from the gate and nobody came. FLASHY ASF. MOW”'],
        ['~ “bavaria!! u made the paper here. page 9 but still. the kentucky girl says hi. she doesnt. MOW”'],
        ['~ “i went at the 400 and won by 3. u went at the gate and won the {race} by 5. ok. OK. MOW”'],
      ] },
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    id: 'konig.npcs.mow.card.bored', trigger: 'turn', group: 'npcLetters', priority: 5, once: false, cooldown: 16, card: false, chance: 0.4,
    when: { all: [POST, { flag: 'mowGoodbye' }, { seen: 'konig.mow.card1' }, { not: { lastRace: { won: true, recent: 10 } } }] },
    title: 'A POSTCARD', sub: 'America',
    beats: [
      'A postcard from Man O’ War. It’s a picture of a cow.',
      '~ “hey. u been quiet. is bavaria boring now?? dont answer that. MOW”',
    ],
  },
];

// ═════════════════════════ RACE DAYS ═════════════════════════

const RACE = [
  {
    id: 'konig.npcs.flight.gate', trigger: 'race_before', once: false, cooldown: 4, priority: 4, chance: 0.6, card: false,
    when: { all: [{ inField: 'flight' }, { met: 'flight' }] },
    title: 'THE PADDOCK', sub: 'Agnes Flight',
    beats: [
      { if: { flag: 'npFlightGates', eq: 'built' }, then: [
        'flight: I put the gates on the outer track last night and ran it myself. Don’t ask what I got.',
        'player: What did you get?',
        'flight: I said don’t ASK. …12.3.',
      ], else: [
        { random: [
          ['Flight is stretching her calves at the next position, and she doesn’t look at you.', 'flight: Your first 200 is always 11.9. Today I’m at the 400 when you’re at the 600, and then I pass you.', 'player: You’re a closer. You’ll be at the 1,000.', 'flight: …I KNOW what I am.'],
          ['flight: Don’t talk to me. I’m calculating.', 'player: I didn’t say anything.', 'flight: You were going to.'],
          ['Flight has a pencil behind her ear, even in her silks. A steward takes it off her. A minute later she has another one.'],
        ] },
      ] },
    ],
  },
  {
    id: 'konig.npcs.flight.after', pool: 'race:after', once: false, cooldown: 4, priority: 2, chance: 0.5, card: false,
    when: { all: [TRACEN, { lastRace: { with: 'flight' } }, { met: 'flight' }] },
    title: 'THE WEIGHING ROOM', sub: 'Agnes Flight',
    beats: [
      { if: { lastRace: { beat: 'flight' } }, then: [
        { random: [
          ['Flight finds you in the weighing room with your splits already written on her wrist in pen.', 'flight: 11.9, 11.8, 11.8. You didn’t slow down once. It’s not normal.', 'player: Thank you.', 'flight: It wasn’t a compliment! …It was a bit.'],
          ['Flight doesn’t talk to you after. She sends three mails on the bus home instead: “even splits again”, “how”, “nvm”.'],
        ] },
      ], else: [
        { if: { lastRace: { lostTo: 'flight' } }, then: [
          'Flight beat you. She doesn’t celebrate. She stands by the weighing room door looking at her hands.',
          'flight: I did the math, and it said I couldn’t.',
          'player: Your math was wrong.',
          'flight: My math is NEVER wrong. …Okay. Okay. It was wrong.',
          { do: { rivalry: { flight: 3 } }, silent: true },
        ], else: [
          'flight: Neither of us. I’m going to go and sit in my room for a week.',
        ] },
      ] },
    ],
  },
  {
    id: 'konig.npcs.khan.gate', trigger: 'race_before', once: false, cooldown: 4, priority: 4, chance: 0.6, card: false,
    when: { all: [{ inField: 'khan' }, { met: 'khan' }] },
    title: 'THE GATE', sub: 'Agnes Khan',
    beats: [
      { if: { all: [{ flag: 'npKhanStone' }, { notSeen: 'konig.mother.coronation' }] }, then: [
        'Khan is running with the stone in her shoe. You can tell from how she stands at the gate.',
        'player: Take it out for the race.',
        'khan: Never. It’s your crown. I’m only carrying it.',
      ], else: [
        { random: [
          ['Khan blesses your boots at the gate, loudly, in front of the stewards and both cameras. Then she blesses her own, and tells you she asked for yours to be slightly less blessed today, because she’s in the race too.'],
          ['khan: Tall one! I fasted for both of us. You for winning, me for annoying you while you do it.', 'player: You’re a deep closer. You’ll be last until the 400.', 'khan: Exactly! Last is the holiest place on a track. Everybody is in front of you, and the goddesses are looking at all of them.'],
        ] },
      ] },
    ],
  },
  {
    id: 'konig.npcs.flora.gate', trigger: 'race_before', once: false, cooldown: 4, priority: 4, chance: 0.6, card: false,
    when: { all: [{ inField: 'flora' }, { met: 'flora' }] },
    title: 'THE GATE', sub: 'Agnes Flora',
    beats: [
      { random: [
        ['Flora checks her own tape at the next position, and then leans over and checks yours.', 'flora: Hon, your heel tape’s lifting. Hold still.', 'player: We’re at the gate.', 'flora: Then hold still FAST..!'],
        ['flora: I’m going to lose to you, sweetheart, and I don’t even mind. Isn’t that awful? Run nicely.', 'player: I always run nicely.', 'flora: You run like you’re angry at the grass.'],
      ] },
    ],
  },
  // In the stand at the big races in Japan.
  {
    id: 'konig.npcs.stand.flora', trigger: 'race_before', once: false, cooldown: 8, priority: 2, chance: 0.25, card: false,
    when: { all: [FLORA_HERE, JP_G1, { not: { inField: 'flora' } }, { bond: 'flora', gte: 12 }] },
    title: 'THE STAND', sub: 'Agnes Flora',
    beats: [
      { random: [
        ['Flora came down on the Tracen bus with a thermos and a cushion for the stand. She waves at you from the rail with the whole cushion.'],
        ['There’s a little bunch of sweet peas taped to the rail by your position, with a note in round handwriting: “Run nicely..! F.” The steward lets it stay.'],
      ] },
    ],
  },
  {
    id: 'konig.npcs.stand.khan', trigger: 'race_before', once: false, cooldown: 8, priority: 2, chance: 0.25, card: false,
    when: { all: [TRACEN, JP_G1, { met: 'khan' }, { not: { inField: 'khan' } }, { bond: 'khan', gte: 10 }] },
    title: 'THE STAND', sub: 'Agnes Khan',
    beats: [
      { random: [
        ['Khan is in the front row of the stand with her rosary wound round both fists, praying out loud. The man two seats along moves.'],
        ['khan: TALL ONE! I’ve fasted since Thursday! DON’T WASTE IT!', 'She shouts it from the rail as you walk past. Half the stand looks at you. You keep walking.'],
      ] },
    ],
  },
  {
    id: 'konig.npcs.stand.flight', trigger: 'race_before', once: false, cooldown: 10, priority: 2, chance: 0.2, card: false,
    when: { all: [TRACEN, JP_G1, { met: 'flight' }, { not: { inField: 'flight' } }, { bond: 'flight', gte: 12 }] },
    title: 'THE STAND', sub: 'Agnes Flight',
    beats: ['Flight is in the stand with a stopwatch in each hand. One of them is for you. She won’t say who the other one is for.'],
  },
];

// ═════════════════════════ THE POST FROM ABROAD (the crown, Strasbourg) ═════════════════════════
// After the Program only the people near her mail on their own (castsim roster), so the big days
// bring the rest in one bundle.

const AWAY = (id) => ({ all: [{ met: id }, { not: { here: id } }] });

const POST_EVENTS = [
  {
    id: 'konig.npcs.letters.strasbourg', trigger: 'turn', group: 'npcLetters', priority: 40, card: false,
    when: { all: [{ seen: 'konig.war.strasbourg' }, { flag: 'warOn' }, { any: [{ phase: 'post' }, { seen: 'konig.war.recall' }] }, { any: ['manowar', 'flora', 'flight', 'khan', 'caviar'].map(AWAY) }] },
    title: 'THE POST', sub: 'From abroad',
    beats: [
      'The post from abroad comes up from the gatehouse in one bundle, with a rubber band round it. The week after Strasbourg it’s too thick for the band.',
      { if: AWAY('manowar'), then: [{ if: LEFT,
        then: [mail('manowar', ['bavaria', 'they said venus paques died', 'they said u were THERE', 'call me. i dont care what time it is here'])],
        else: [mail('manowar', ['bavaria', 'the papers say u went back in and carried venus paques out', 'r u hurt', 'answer me. MOW'])] }] },
      { if: { met: 'flora' }, then: [{ if: LEFT,
        then: [mail('flora', 'Hon. I saw the news and I had to sit down in the potting shed. They said the girl from France, the happy one. They said you were in the room. I don’t know what happened in there and I don’t need to. Write me one word. F.')],
        else: [mail('flora', 'Hon. They said you went back in for her, the French girl. Are you hurt? I keep thinking about your hands. Write me one word. F.')] }] },
      { if: AWAY('flight'), then: [mail('flight', ['the news has a diagram of the hotel', 'it’s wrong', 'are you ok', 'nvm'])] },
      { if: AWAY('khan'), then: [{ if: LEFT,
        then: [mail('khan', ['Zugzwang. The French girl is with the goddesses now. They are not gentle with the French, but I asked them to be gentle with her, because she was kind to you, and you do not let many people be kind to you.', 'I am bleeding a little for her tonight. Only a little.'])],
        else: [mail('khan', ['Zugzwang. You went back for her. Eejee saw it before the news did. I am so proud I have been sick twice.', 'Do not let the soldiers make you hard. Goodnight.'])] }] },
      // Recalled from Tracen, she saw Caviar in 216 already.
      { if: { all: [AWAY('caviar'), { notSeen: 'konig.war.recall' }] }, then: [{ if: CAV_PARTNER,
        then: [{ if: LEFT,
          then: [mail('caviar', ['I watched it in 216. I couldn’t ring.', 'I’m so sorry about Venus.', 'Ring me. Please.'])],
          else: [mail('caviar', ['I watched it in 216. They said you carried her out.', 'Are you hurt? Ring me. Please.'])] }],
        else: [{ if: LEFT,
          then: [mail('caviar', ['I saw. Mum woke me up to see.', 'Venus was always so nice to me at the races. She asked about the chickens.', 'Sorry. I don’t know what to say. I’m here.'])],
          else: [mail('caviar', ['They said you carried her out. Are you hurt?', 'Sorry. Please say you’re not hurt.'])] }] }] },
      'You read them at Mother’s desk, one at a time, in the order they came. You don’t answer any of them tonight.',
      { do: { m: { stress: 2 } }, silent: true },
    ],
  },
  {
    id: 'konig.npcs.letters.crown', trigger: 'turn', group: 'npcLetters', priority: 30, card: false,
    when: { all: [POST, { seen: 'konig.mother.coronation' }, { any: ['manowar', 'flora', 'flight', 'khan', 'caviar'].map(AWAY) }] },
    title: 'THE POST', sub: 'From abroad',
    beats: [
      'The post from abroad comes up from the gatehouse on Friday. Margarethe Fritz’s photographer sold his picture of the crowning to the wire, and it has gone everywhere.',
      { if: { met: 'flora' }, then: [mail('flora', 'Sweetheart. Auntie showed me the photo in the paper, you in the yard at dawn with all those girls in a line. You looked so tall and so on your own that I turned the paper over. Then I turned it back and cut it out. It’s on the shed wall. Eat breakfast. F.')] },
      { if: AWAY('manowar'), then: [mail('manowar', ['saw the pic', 'no crown?? lame', 'the band tho. i could HEAR the band through the photo', 'proud of u. dont be weird about it. MOW'])] },
      { if: AWAY('flight'), then: [mail('flight', ['the photo was shot at 1/60 in bad light', 'you were the only one not blurred', 'because you didn’t move', 'nvm'])] },
      { if: { all: [AWAY('khan'), { notFlag: 'npKhanStone' }] }, then: [mail('khan', ['Zugzwang. They crowned you with a ring. I said it would be a crown pretending.', 'I have prayed for the ring to grow heavy for anyone who wants it off you. Glory to the three.'])] },
      { if: { all: [AWAY('caviar'), { not: CAV_PARTNER }] }, then: [mail('caviar', ['Mum cut your photo out of the Herald Sun. It’s on the fridge, next to the chickens.', 'You look the same. Sorry. That’s nice, I mean. You look the same.'])] },
      'You keep them in the top drawer of the desk, with the fax from 03:12.',
    ],
  },
];

// ═════════════════════════ THE NEW SYSTEMS (intrigue.js, war_council.js, duels.js) ═════════════════════════

const TIES = [
  // The threat (intrigue.js crisis 'threat'): Khan hears about it from Caviar.
  {
    id: 'konig.npcs.khan.threat', trigger: 'turn', group: 'npcKhan', priority: 15,
    when: { all: [{ seen: 'konig.intrigue.crisis.threat.1' }, { met: 'khan' }, { here: 'khan' }, { bond: 'khan', gte: 12 }] },
    title: 'YOUR DOOR', sub: 'Agnes Khan',
    beats: [
      'Khan has heard about the letter.',
      { if: TRACEN, then: ['Caviar told her, because Caviar couldn’t sleep, and Khan was the only other one awake. At eleven at night there’s a knock on 216, and it’s Khan in her pajamas with her drum, a blanket and a pillow.'],
        else: ['Lüft told her. At eleven at night the guard on your door sends up to say there’s a small, loud foreigner on the stairs with a drum and a blanket, and should he let her up.'] },
      'khan: Show me the letter.',
      'player: No.',
      'khan: Then tell me his name when you know it. I will find him, and I will open him up like a fish on my shelf, and the goddesses will have him one piece at a time, and then I’ll eat breakfast.',
      'player: The house is handling it.',
      'khan: The house! The house can handle the daytime. I’m handling the night.',
      'She puts the pillow down against your door, sits on it, wraps the blanket round her shoulders and puts the drum across her knees.',
      { prompt: 'She looks like she means to stay.', choice: [
        { text: 'Let her stay.', do: { bond: { khan: 5 }, m: { stress: -4, pressure: -2 } },
          then: ['You leave her there. You can hear her through the door praying in a whisper, for hours, and you sleep better than you have all week.', 'At half past four she’s asleep sitting up, with the drum still on her knees. You step over her.'] },
        { text: '“Go to bed, Khan.”', do: { bond: { khan: 2 } },
          then: ['khan: No.', 'player: Khan.', 'khan: Fine! Fine. But I’m praying from my bed. Very loudly. He’ll hear it wherever he is.', 'You hear her until two.'] },
      ] },
    ],
  },
  // The fire (intrigue.js crisis 'fire'): Flora writes from Chiba.
  {
    id: 'konig.npcs.flora.fire', trigger: 'turn', group: 'npcLetters', priority: 12, card: false,
    when: { all: [POST, { seen: 'konig.intrigue.crisis.fire.2' }, { met: 'flora' }] },
    title: 'A LETTER', sub: 'Chiba',
    beats: [
      'A letter from Flora. She read about the fire in the paper, two lines on the foreign page, and she wrote the same night.',
      '~ “Hon, was anybody hurt? Write and tell me nobody was hurt. Auntie says the ground is good after a fire, which is a very Auntie thing to say, but she’s right. Send me what grew round the old stables and I’ll send you cuttings. Roses take. Lavender takes. Everything takes if you water it on Mondays..! F.”',
      { do: { bond: { flora: 2 }, m: { stress: -2 } } },
    ],
  },
  // Going to the front (war_council.js konig.wc.front): the news showed her at the line.
  {
    id: 'konig.npcs.letters.front', trigger: 'turn', group: 'npcLetters', priority: 35, card: false,
    when: { all: [{ seen: 'konig.wc.front' }, { flag: 'warOn' }, { any: ['manowar', 'flora', 'flight', 'khan'].map(AWAY) }] },
    title: 'THE POST', sub: 'From abroad',
    beats: [
      'The cameras caught you at the front. By Friday the footage has been on every channel in the world, and the post from abroad has answers to it.',
      { if: { met: 'flora' }, then: [mail('flora', 'They showed you on the news at the river with the soldiers, hon. I had to turn it off. You are not bulletproof. Nobody is. I’m saying it because nobody else in that house will. F.')] },
      { if: AWAY('manowar'), then: [mail('manowar', ['bavaria wtf', 'u were on cnn IN A TRENCH', 'that is not flashy that is INSANE', 'dont do it again. or do. idk. MOW'])] },
      { if: AWAY('flight'), then: [mail('flight', ['the shelling in the footage was about 400 m from you', 'i measured it off the cathedral', 'don’t', 'nvm'])] },
      { if: AWAY('khan'), then: [mail('khan', ['Zugzwang. I saw you in the mud on television. Good! Kings who stand in the back are cowards.', 'Now come home and stand in the back. That is an order from the goddesses and from me.'])] },
      { do: { m: { pressure: -1 } }, silent: true },
    ],
  },
  // A knight's funeral (war_council.js konig.wc.funeral).
  {
    id: 'konig.npcs.letters.funeral', trigger: 'turn', group: 'npcLetters', priority: 34, card: false,
    when: { all: [{ seen: 'konig.wc.funeral' }, { any: [AWAY('khan'), { met: 'flora' }] }] },
    title: 'THE POST', sub: 'From abroad',
    beats: [
      'Two letters come in the same bundle, a week after the funeral in the chapel.',
      { if: AWAY('khan'), then: [mail('khan', ['Zugzwang. I read the name of your knight in the paper. I have opened my palm for her, three drops, and a fourth, and I wrote her name on the shelf.', 'She does not need your house any more. The goddesses have her now. They are kinder than your house.'])] },
      { if: { met: 'flora' }, then: [mail('flora', 'Hon. I saw about your knight. I’m so sorry. I put a candle in the potting shed window. It’s silly, but it’s there. F.')] },
    ],
  },
  // A Kampfrennen (duels.js), after the Program: the flashiest thing Man O' War has ever heard of.
  {
    id: 'konig.npcs.mow.card.duel', trigger: 'turn', group: 'npcLetters', priority: 7, card: false,
    when: { all: [POST, { flag: 'mowGoodbye' }, DUEL_WON] },
    title: 'A POSTCARD', sub: 'America',
    beats: [
      'A postcard from Man O’ War. Somebody at ESPN found the Kampfrennen.',
      '~ “a MATCH RACE?? for a HOUSE?? one on one?? bavaria thats the flashiest thing ive ever heard of. why dont we have those. im asking riddle. MOW”',
      { do: { m: { stress: -2 }, bond: { manowar: 2 } } },
    ],
  },
];

// ═════════════════════════ WORDS: mail, chatter, goals, the ledger ═════════════════════════

const CAST_LIFE = {
  flora: {
    mail: [
      { id: 'np.fl.g1', when: { lastRace: { won: true, grade: 'G1', recent: 2 } }, weight: 25, text: ['I watched with my hands over my mouth the whole last 400..!', 'Well done, sweetheart. Eat something.'] },
      { id: 'np.fl.loss', when: { lastRace: { won: false, recent: 2 } }, weight: 15, text: 'The greenhouse is open if you want somewhere to sit where nobody asks about it, hon.' },
      { id: 'np.fl.dead', once: true, weight: 40, when: { all: [DEAD, { calYear: 2003 }] }, text: ['Hon. I heard. I’m so sorry.', 'The greenhouse light’s on from three. You don’t have to talk. F.'] },
      { id: 'np.fl.head', once: true, weight: 30, when: { seen: 'konig.mother.succession' }, text: 'Caviar says you’re Head of the whole house now, by fax. That’s too much for one person, sweetheart. Are you sleeping? Don’t answer that. F.' },
      { id: 'np.fl.tape', when: { all: [{ flag: 'npFloraTape' }, { lastRace: { recent: 1 } }] }, text: 'How’s the tape? If it lifted, come find me. I’ve got a new roll. F.' },
      { id: 'np.fl.told', once: true, when: { flag: 'npFloraTold', eq: 'tell' }, text: 'Told the girls. Flight slammed the door, then came back ten minutes later to ask if she could have the heater. So that went okay..!' },
      { id: 'np.fl.hollow', weight: 25, when: { trait: 'k_hollow' }, text: 'You didn’t look at anybody at dinner. Not even Caviar. I’m not asking. Only saying I saw. F.' },
      { id: 'np.fl.flightch', once: true, weight: 40, when: { all: [{ seen: 'konig.spot.ch.flight' }, { calYear: { lte: 2003 } }] }, text: 'Flight said on TV that your last 200 is slow. I’ve told her off. She’s been in the workshop with the door shut ever since. Win anyway, hon. Not by too much..!' },
      { id: 'np.fl.press', cooldown: 16, when: { all: [{ seen: 'konig.spot.press' }, { lastRace: { recent: 1 } }] }, text: 'You held your breath the whole time on the TV after, hon. I could tell. Breathe out next time. F.' },
    ],
    goals: [
      { when: DEAD, text: 'Look after König. Don’t tell her.' },
      { when: { flag: 'npFloraTold' }, text: 'Finish the year.' },
    ],
  },
  flight: {
    mail: [
      { id: 'np.ft.dead', once: true, weight: 40, when: { all: [DEAD, { calYear: 2003 }] }, text: ['i fixed your fan again', 'it wasn’t broken', 'nvm'] },
      { id: 'np.ft.head', once: true, weight: 25, when: { seen: 'konig.mother.succession' }, text: ['flora says you run the whole house now', 'that’s a lot of variables', 'nvm'] },
      { id: 'np.ft.gates', when: { flag: 'npFlightGates', in: ['paid', 'invited'] }, weight: 20, text: ['post 7 works', 'posts 1 to 6 work', 'post 8 smells funny', 'nvm it’s fine'] },
      { id: 'np.ft.hum', when: { flag: 'npFlightFan', eq: 'loud' }, text: ['is the hum still even', 'it should be even', 'nvm'] },
      { id: 'np.ft.grad', once: true, weight: 40, when: { all: [{ calYear: 2004 }, { month: 12 }, { flag: 'npFlightGates', eq: 'built' }] }, text: ['your last split at tracen was 11.8', 'i had the gates out', 'nvm'] },
      { id: 'np.ft.grad2', once: true, weight: 30, when: { all: [{ calYear: 2004 }, { month: 12 }, { not: { flag: 'npFlightGates', eq: 'built' } }] }, text: ['you leave on the 28th', 'i checked', 'nvm'] },
      { id: 'np.ft.sleepless', weight: 20, when: { trait: 'k_sleepless' }, text: ['your light was on at 3 again', 'so was mine', 'nvm'] },
      { id: 'np.ft.mowch', once: true, weight: 30, when: { seen: 'konig.spot.ch.manowar' }, text: ['man o’ war said you’re boring on tv', 'statistically you are', 'nvm'] },
      { id: 'np.ft.streak', once: true, weight: 30, when: STREAK(10), text: ['your run is in double figures', 'against the fields you’ve had that’s about 1 in 900', 'i did it twice', 'nvm'] },
    ],
    goals: [
      { when: { flag: 'npFlightGates', in: ['paid', 'invited'] }, text: 'Twelve posts. Twelve working posts.' },
    ],
  },
  khan: {
    mail: [
      { id: 'np.kh.head', once: true, weight: 30, when: { seen: 'konig.mother.succession' }, text: ['Zugzwang. I heard. Head of Estate, by FAX.', 'Paper is a heathen way to make a queen. I am praying over the fax machine in the office. The Director has asked me to stop. I will not stop.'] },
      { id: 'np.kh.ring', when: { flag: 'npKhanRing', eq: 'blessed' }, text: 'Do you still have it on? Touch it now. I prayed over it again tonight, from here. You are welcome.' },
      { id: 'np.kh.stone', cooldown: 12, when: { all: [{ flag: 'npKhanStone' }, { notSeen: 'konig.mother.coronation' }] }, text: ['The stone has made a hole in my sock and a hole in my foot.', 'I am glad! Goodnight.'] },
      { id: 'np.kh.hollow', weight: 25, when: { trait: 'k_hollow' }, text: ['You looked straight through me at breakfast.', 'I will not allow it. I am coming to 216 with the drum.'] },
      { id: 'np.kh.flightch', once: true, weight: 40, when: { seen: 'konig.spot.ch.flight' }, text: ['My cousin has insulted you on television.', 'I have prayed for her shoelaces to come undone at the 200. Only hers. Glory to the three.'] },
      { id: 'np.kh.mowch', once: true, weight: 40, when: { seen: 'konig.spot.ch.manowar' }, text: 'The American has declared war on you on television. I have added her to the list. It is a short list, and she is on it in red. Goodnight.' },
    ],
    goals: [
      { when: { all: [{ flag: 'npKhanStone' }, { notSeen: 'konig.mother.coronation' }] }, text: 'Carry the stone until the crowning.' },
    ],
  },
  manowar: {
    mail: [
      { id: 'np.mow.head', once: true, weight: 30, when: { all: [{ notFlag: 'mowDropped' }, { seen: 'konig.mother.succession' }] }, text: ['wait', 'ur the BOSS now?? of the whole house??', 'by FAX??? thats so flashy and so sad at the same time'] },
      { id: 'np.mow.eggs', when: { all: [{ notFlag: 'mowDropped' }, { flag: 'npMowCoach' }, { lastRace: { won: true, recent: 2 } }] }, weight: 20, text: ['watched ur interview', 'u said eggs', 'proud of u bro'] },
      { id: 'np.mow.streak', once: true, weight: 30, when: { all: [{ notFlag: 'mowDropped' }, STREAK(10)] }, text: ['10 in a row??', 'ur on a STREAK bavaria', 'lowk scary. FLASHY tho'] },
      { id: 'np.mow.duel', once: true, weight: 40, when: { all: [{ notFlag: 'mowDropped' }, DUEL_WON] }, text: ['wait u flew home to race ONE girl', 'for a HOUSE', 'thats so flashy i have to lie down'] },
    ],
  },
  venus: {
    mail: [
      { id: 'np.ven.grad', once: true, weight: 30, when: { all: [VEN_OK, { phase: 'program' }, { calYear: 2004 }, { month: 12 }] }, text: ['You graduate this week!! Félicitations!', 'Then you are home and I am home, and it is only seven hours by train. I looked. V.'] },
    ],
  },
};

const CHATTER = {
  flora: [
    { when: DEAD, text: 'Flora puts a cup of hot water with lemon on the potting bench in front of you and doesn’t say anything about it. You drink it.' },
    { when: { flag: 'npFloraTape' }, text: 'Flora checks the tape on your heel from yesterday and does it again, talking about the tomatoes the whole time.' },
    { when: { trait: 'k_hollow' }, text: 'Flora asks how you are. You say fine. She says “No,” very gently, and asks again.' },
  ],
  flight: [
    { when: { flag: 'npFlightGates', in: ['paid', 'invited'] }, text: 'Flight shows you post 7. She talks about it for a long time. You follow most of it.' },
    { when: { trait: 'k_sleepless' }, text: 'Flight finds you in the common room at three in the morning and sits at the other end of the sofa with a soldering iron. Neither of you mentions the time.' },
    { when: DEAD, text: 'Flight brings you a coffee from the machine without asking, puts it down too hard, and leaves before you can say anything.' },
  ],
  khan: [
    { when: { all: [{ flag: 'npKhanStone' }, { notSeen: 'konig.mother.coronation' }] }, text: 'Khan limps over to your table at lunch, sits down, and tells you how many days it’s been with the stone. She seems delighted about it.' },
    { when: { flag: 'head' }, text: 'Khan bows to you at breakfast, very low, until you tell her to sit down. She says the bow was for the chair.' },
  ],
  manowar: [
    { when: { flag: 'npMowCoach' }, text: 'Man O’ War holds a salt shaker under your chin at lunch and asks how it feels to win. You say “eggs.” She’s so proud she has to stand up.' },
  ],
};

const DIARY = [
  { id: 'k.np.flora.tape', when: { flag: 'npFloraTape' }, priority: 2, once: true, text: 'Flora taped the left heel. Better than the physio.' },
  { id: 'k.np.flora.after', when: { flag: 'npFloraHeld' }, priority: 3, once: true, text: 'Greenhouse, 04:30. Thinned basil. Two fingers apart.' },
  { id: 'k.np.flora.coffee', when: { seen: 'konig.npcs.flora.coffee' }, priority: 3, once: true, text: 'Coffee tree: 31 flowers. Monday.' },
  { id: 'k.np.flight.fan', when: { flag: 'npFlightFan', eq: 'loud' }, priority: 2, once: true, text: 'The fan hums now. Even. Slept six hours.' },
  { id: 'k.np.flight.yard', when: { flag: 'npFlightGatesIn' }, priority: 3, once: true, text: 'Twelve posts in the yard. The timers stood at the rail with nothing to do.' },
  { id: 'k.np.khan.ring', when: { flag: 'npKhanRing', eq: 'blessed' }, priority: 3, once: true, text: 'Ring back at 04:20. Chain cleaned. Did not ask with what.' },
  { id: 'k.np.khan.knelt', when: { flag: 'npKhanKnelt' }, priority: 2, once: true, text: 'Knelt in 214. Twenty minutes. Knees fine.' },
  { id: 'k.np.mow.arc', when: { seen: 'konig.npcs.mow.arc' }, priority: 3, once: true, text: 'Longchamp. A bedsheet. BAVARIA, in purple. The last A was squashed.' },
];

export default {
  events: [...FLORA, ...FLIGHT, ...KHAN, ...MOW, ...RACE, ...POST_EVENTS, ...TIES],
  castLife: CAST_LIFE,
  chatter: CHATTER,
  diary: DIARY,
};
