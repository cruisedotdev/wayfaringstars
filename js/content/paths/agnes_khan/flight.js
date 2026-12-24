// Agnes Flight in Agnes Khan's career: the cousin who keeps trying, and the runner Khan can swear to
// drag to World No.1 (docs/khan/BRIEF.md §6 E).
//
// Voice (docs/study/WRITING_STUDY.md §8): haughty, technical, bad at people. Stiff formal sentences,
// trips over her own words, swears at herself, brags with a number. In a real fight the stiffness goes.
// In mail: lowercase, no "!", no final period, one fact or one question. Never "nvm".
//
// The two sides never overlap. COUSIN: she's only your cousin (someone else is sworn, or nobody).
// SWORN: she's the oath. After a break the flags are the machinery's (oathOut, oathAfter, oathLost).
//
// What she builds with: her room upstairs in Dormitory B (the workshop), a shed behind the dirt track
// (the hangar), the Tama riverbank. Her logbook hangs on a nail by the workshop door: she logs who comes
// to see her like a pilot logs flights. It's her sore spot (sore_flight), and at the break Khan reads it.
//
// Flags set here
//   sore_flight     you've read the logbook
//   fl_thursday     'yes' | 'no' (she asked you up, early 2002) · fl_frog: she's shown you the drawing
//   fl_in           'in' | 'out': what you told her when she asked why you're here
//   fl_crash        her glider went into the Tama, autumn 2003 (not if she's sworn) · fl_flew: it flew after
//   fl_shut         you swore Flora, and Flight's done with you
//   fl_14           'broken' | 'kept' (the little gray glider, the morning after the oath)
//   fl_lathe        'gone' | 'kept' | 'left': she stopped building
//   fl_tsuk         you've read Tsukuba's first letter, the two lines
//   fl_letter       'burned' | 'hid' | 'gave': Tsukuba's second letter · fl_letterOut: she knows about it
//   fl_pass         the badge she made you after you were thrown out · fl_derby: where she came in 2002
//   fl_graph        'agreed' | 'refused' · fl_gone: she's left Tracen for Chiba (the second break)
import { after, between, afterBreak, strainOf, hurtNpc, addStrain, addDrive } from './mech.js';

// ───────────────────────── conditions ─────────────────────────
const F = { flag: 'oath', eq: 'flight' };
const COUSIN = { all: [{ not: F }, { notFlag: 'fl_shut' }] };
const SWORN = { all: [F, { notFlag: 'oathOut' }, { notFlag: 'oathLost' }] };
const STEPPE = { flag: 'kHome', eq: 'steppe' };
const NEAR = { not: STEPPE };
// You can walk into Dormitory B: the Program, or staying on at Tracen after it.
const DORM = { all: [{ notFlag: 'expelled' }, { any: [{ phase: 'program' }, { hail: 'tracen' }] }] };
const OUTSIDE = { all: [{ not: DORM }, NEAR] };
const ROOM214 = { all: [{ phase: 'program' }, { notFlag: 'expelled' }, { notFlag: 'dormD' }] };
// Flora leaves for Chiba at the end of 2003, unless she's the one you swore.
const FLORA_HERE = { any: [{ calYear: { lte: 2003 } }, { flag: 'oath', eq: 'flora' }] };
const FLORA_GONE = { not: FLORA_HERE };
// Expelled, or at the church: she gets you a visitor's badge (khan.flight.pass), and the workshop's open again.
const INSIDE = { any: [DORM, { all: [OUTSIDE, { flag: 'fl_pass' }] }] };
const SNEAK = { if: { all: [OUTSIDE, { notFlag: 'fl_pass' }] }, then: ['You’re not allowed in the building anymore. You went over the wall by the bicycle shed, and up the drainpipe.'] };
const WINGS = { notFlag: 'fl_lathe' };
const STRAIN = strainOf('flight');
const HATE = (n) => ({ rivalry: 'flight', gte: n });
const RANK = (n) => ({ fn: (ctx) => (ctx.game.state.flags.oathRank ?? 999) <= n });
const DROPPED = { all: [F, { flag: 'oathAfter', eq: 'drop' }] };
const SORRY = { all: [SWORN, { flag: 'oathAfter', eq: 'sorry' }] };
const HARD = { all: [SWORN, { not: { flag: 'oathAfter', eq: 'sorry' } }] }; // Khan hasn't said sorry and meant it
const AGAIN = { all: [SWORN, { flag: 'oathAfter', eq: 'again' }] };
const pushed = (n, id = 'flight') => ({ fn: (ctx) => Object.values(ctx.game.state.kh?.push?.[id]?.used || {}).reduce((a, x) => a + x.length, 0) >= n });
const did = (id, n = 1) => ({ fn: (ctx) => (ctx.game.state.kh?.push?.flight?.used?.[id]?.length || 0) >= n });
const since = (flag, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags[flag] ?? -999) >= n });
const stamp = (flag) => ({ do: { fn: (ctx) => { ctx.game.state.flags[flag] = ctx.game.state.absTurn; } }, silent: true });
const all = (...c) => ({ all: c });

// Her last race, from the world's results this turn.
const ran = (ctx, test = () => true) => (ctx.game.state.lastCastResults || []).find((x) => x.id === 'flight' && test(x));
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const placeWord = (n) => ORD[n] || 'near the back';

// The logbook at the break: what the player really did, in her handwriting.
const LOGGED = {
  drum: 'KHAN. Drum at the door, 05:00.',
  laugh: 'KHAN. Laughed at the wing.',
  heels: 'KHAN. On my heels, all session.',
  pray: 'KHAN. Prayed at me in front of people.',
  tachyon: 'KHAN. Said it should have been Tachyon.',
  wing: 'KHAN. Broke a wing.',
  tsukuba: 'KHAN. Read me the letter from Tsukuba.',
  alone: 'KHAN. Asked who came to see me this week. Told her.',
  log: 'KHAN. Took this book.',
  friend: 'KHAN. Nobody else came today. Don’t know why.',
  wrong: 'KHAN. Said thirteen. It wasn’t.',
  gate: 'KHAN. Drum at the gates. Police came.',
  laugh_out: 'KHAN. Laughed at the river.',
  follow: 'KHAN. Walked behind me.',
  smash: 'KHAN. Broke it.',
  truth: 'KHAN. Told me why.',
  rest: 'KHAN. Didn’t come.',
  food: 'KHAN. Left a rice ball. Didn’t knock.',
  lt_parcel: 'KHAN. Parcel. Customs opened it.',
  lt_father: 'KHAN. Letter. To my father.',
  lt_times: 'KHAN. Letter. About my times.',
  lt_pray: 'KHAN. Letter. A prayer, eleven pages.',
  lt_sister: 'KHAN. Letter. About Tachyon.',
  lt_who: 'KHAN. Letter. Wants to know who I eat with.',
  lt_truth: 'KHAN. Letter. Read it four times.',
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// The same, in your own words, for the morning when she'd like it itemized.
const ITEMS = { tsukuba: 'the letter', truth: 'what you told her about Flora', wing: 'the thing with the wing', log: 'what you did with her book', friend: 'the girl on the stairs' };
const usedOn = (ctx, id) => ctx.game.state.kh?.push?.flight?.used?.[id]?.length || 0;
const itemized = (ctx) => [...Object.keys(ITEMS).filter((id) => usedOn(ctx, id)).map((id) => ITEMS[id]), 'everything that you ever called her'].join(', and ');
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const tachyons = (ctx) => usedOn(ctx, 'tachyon') + usedOn(ctx, 'lt_sister');
function logLines(ctx, n = 5) {
  const used = ctx.game.state.kh?.push?.flight?.used || {};
  const rows = Object.entries(used).flatMap(([id, ts]) => (LOGGED[id] ? ts.map((t) => ({ t, text: LOGGED[id] })) : [])).sort((a, b) => a.t - b.t).slice(-n);
  return rows.map(({ t, text }) => `~ ${t % 2 ? 'Late' : 'Early'} ${MONTHS[Math.floor((((t % 24) + 24) % 24) / 2)]}. ${text}`);
}

// ═════════════════════════ YOUR COUSIN: 2002 to 2005 ═════════════════════════
const COUSIN_STORY = [
  {
    id: 'khan.flight.thursday', trigger: 'turn', group: 'flight', priority: 22,
    when: all(COUSIN, between([2002, 4], [2002, 10])),
    title: 'THURSDAY', sub: 'The corridor outside 214',
    beats: [
      'Flight wants you to come and see her workshop.',
      'She’s been standing outside 214 for a while. You could hear her boots. When you open the door, she jumps.',
      'flight: You have been at this academy for two years, and you have visited me zero times.',
      'player: I have been occupied with holy matters, cousin!',
      'flight: Flora says you fainted in the bath.',
      'player: That was a holy matter!',
      'flight: Thursday. Seven o’clock. I have cleared a stool. You will sit on it, and you will not drum on the.. you won’t touch the.. Fuck. Just come, okay?',
      'You love Flight. You love all three of them, and that’s the trouble with family. They look at you across a table and start asking if you’ve slept, and you didn’t come to Japan to be looked after.',
      { prompt: 'She’s picking glue off her thumb.', choice: [
        { text: '“I shall come on Thursday!”', do: { bond: { flight: 7 }, flags: { fl_thursday: 'yes' } }, then: [
          'flight: Good. That’s.. good. Bring nothing. Do not bring the incense.',
          'She’s halfway up the stairs when she comes back to tell you that it’s seven in the evening.',
          'On Thursday there’s a stool in the middle of her floor with a cushion on it. She talks for three hours. You understand perhaps a tenth of it, and you clap whenever she stops to breathe.',
          'flight: You don’t have to clap.',
          'player: I want to!',
          'flight: Well. Okay. Then clap at the good parts.',
        ] },
        { text: '“The goddesses need me on Thursday.”', do: { bond: { flight: -2 }, m: { heresy: -2 }, flags: { fl_thursday: 'no' } }, then: [
          'flight: All day?',
          'player: All day!',
          'flight: What about Friday?',
          'player: Friday also!',
          'flight: Fine. It was only a.. Fine!',
          'You go past on Friday, on your way to the roof. Her door’s open. There’s a stool in the middle of the floor with a cushion on it, and she’s working with her back to it.',
        ] },
        { text: '“Did Flora tell you to ask me?”', do: { bond: { flight: 3 }, rivalry: { flight: 3 }, flags: { fl_thursday: 'no' } }, then: [
          'flight: Yes. No! I was going to ask before she told me to! She told me while I was thinking about it!',
          'player: How long did you think about it?',
          'flight: Since October.',
          'Her face goes bright red. She checks the fire extinguisher on the wall, for some reason, and leaves.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.flight.smoke', trigger: 'turn', group: 'flight', priority: 18, chance: 0.4,
    when: all(COUSIN, ROOM214, between([2002, 7], [2003, 14]), { met: 'luft' }),
    title: 'KERATIN', sub: 'Room 214',
    beats: [
      'You’re burning a lock of your hair in a saucer when Flight kicks the door open with a fire extinguisher in her arms.',
      'flight: Where is it?!',
      'player: Where is what?',
      'flight: The fire! The entire stairwell smells like a burnt cat!',
      'luft: (from under her pillow) It’s her hair, dude.',
      'flight: Why is it her hair?!',
      'player: It’s an offering! The Third Goddess adores the smell!',
      'flight: That’s keratin! You’re burning keratin under a smoke detector! Do you have any idea what the threshold on those is? It’s going to go off in about–',
      'It goes off.',
      'Lüft’s out of bed and on the floor with her arms wrapped around her head before you’ve properly heard it. It’s the worst noise in the building, and it’s right above her.',
      { choice: [
        { text: 'Put your hands over Lüft’s ears.', do: { bond: { luft: 4, flight: 2 } }, then: [
          'You throw yourself on top of her and clamp your palms over her ears. She lets you. She’s shaking.',
          'Flight climbs on your bed, and then on your shelf, with one boot between the goddesses, and she takes the thing off the ceiling in about four seconds.',
          'flight: There. You can have it back when you promise me.. oh. Is she okay?',
          'luft: I’m gonna throw up.',
          'flight: I’ll get you a bucket. I have a good bucket.',
        ] },
        { text: 'Get up on Flight’s shoulders and rip it off the ceiling.', do: { bond: { flight: 5 }, stats: { strength: 2 } }, then: [
          'flight: What are you.. ow! Not my EAR!',
          'player: Higher, cousin! Rise!',
          'flight: I weigh fifty-one kilos! I’m not a crane!',
          'You get two fingers behind it and pull, and it comes down with half the plaster. All three of you sit there with white dust in your hair. It’s very peaceful.',
          'luft: I hate your family so much.',
          'flight: That’s a load-bearing.. No, it isn’t. It’s fine.',
        ] },
        { text: 'Let the offering burn down first.', eejee: 'byerley', words: ['Finish it.', 'It isn’t done.', 'Don’t move.'], do: { bond: { luft: -4, flight: -2 }, stats: { willpower: 3 } }, then: [
          'You can’t break off in the middle. It would be an insult. You kneel in front of the saucer with that horrible scream going off over your head, and you finish the prayer.',
          'It takes about a minute. When you turn around, Flight has got Lüft out into the corridor, and she’s holding her own jacket around Lüft’s head with both arms.',
          'flight: What is wrong with you?!',
          'There’s sick down the front of Lüft’s pajamas. The hair’s burned down to nothing, just as it should be.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.flight.derby', trigger: 'turn', group: 'flight', priority: 34,
    when: all(COUSIN, between([2002, 11], [2002, 15]), { flag: 'fl_derby' }),
    title: 'THE YŪSHUN', sub: 'Tokyo Racecourse, 2002',
    beats: [
      { if: { flag: 'fl_derby', eq: 1 }, then: [
        'Flight has won the Tokyo Yūshun, and she’s locked herself in a toilet under the grandstand.',
        'You find her by the boots. They’re the only ones in there covered in turf.',
        'flight: Go away! They want me to talk! On television!',
        'player: Then talk!',
        'flight: I prepared remarks! I wrote them on a card, and I’ve dropped the card in the toilet!',
        'You’ve never heard her so happy. She sounds like she’s about to be sick.',
        { choice: [
          { text: 'Push your rosary under the door for her to hold.', do: { bond: { flight: 7 } }, then: [
            'It’s quiet for a bit. Then you can hear the beads.',
            'flight: This is wood. What is it, birch?',
            'player: Yes!',
            'flight: It’s good work. The holes are straight.',
            'She comes out with it wound around her fist, and she thanks Flora, and her father, and her shoes. She forgets to give it back until Tuesday.',
          ] },
          { text: 'Go out there and talk to them yourself.', do: { m: { renown: 60, standing: -1 }, stats: { charisma: 5 }, bond: { flight: 3 } }, then: [
            'player: I speak for Agnes Flight! She’s in the toilet!',
            'You tell all of Japan about the First Goddess for a minute and a half before somebody gets the microphone away from you.',
            'Flight watches it on tape afterwards with her hands over her face. She’s laughing so hard that she slides off the chair.',
          ] },
        ] },
      ], else: [
        (ctx) => [`Flight came ${placeWord(ctx.game.state.flags.fl_derby)} in the Tokyo Yūshun, and she’s taking her shoes apart.`],
        'She’s got the sole off the left one and the nails lined up by length. She doesn’t tell you to go away.',
        'flight: I went at the four hundred. I should’ve gone at the four-sixty. I KNEW it was the four-sixty! I had it written on my hand!',
        'She shows you. It’s still there, a bit smeared.',
        'She did run hard. She ran for her father, and for Flora, and because she likes to be right. There wasn’t one girl in that field she would’ve bitten to get past, and that’s why there were girls in front of her.',
        { choice: [
          { text: '“You lost because you’ve got nobody to hate.”', eejee: 'darley', words: ['Tell her.', 'It’s true.', 'She ought to know.'], do: { rivalry: { flight: 5 } }, then: [
            'flight: What? That’s idiotic. I lost because of sixty meters.',
            'player: Hatred is worth sixty meters!',
            'flight: Who would I even hate? I don’t know anybody.',
            'player: I could arrange it!',
            'She snorts, and throws a nail at you. She thinks it’s a joke.',
          ] },
          { text: 'Make her eat something.', do: { bond: { flight: 7 }, m: { energy: -4 } }, then: [
            'You bring up a tray from the cafeteria and hold it over the shoe until she takes it.',
            'flight: I’m not hungry. Is that curry?',
            'She eats it with the pliers still in her other hand. Then she asks if there’s any more.',
          ] },
          { text: '“I shall ask the goddesses to break the winner’s feet!”', do: { bond: { flight: 4 } }, then: [
            'flight: Don’t! She was nice to me. She shook my hand.',
            'player: Only one foot, then!',
            'flight: No feet! …How long would it take to work?',
          ] },
        ] },
      ] },
    ],
  },
  {
    id: 'khan.flight.won', trigger: 'turn', group: 'flight', once: false, cooldown: 8, priority: 20,
    when: all(COUSIN, NEAR, after(2002, 12), { castRace: { id: 'flight', won: true, grade: 'G1' } }),
    title: 'FRONT PAGE', card: false,
    beats: [
      (ctx) => [`Flight has won the ${ran(ctx, (r) => r.place === 1)?.race || 'race'}, and she’s bought six copies of the paper.`],
      { random: [
        ['flight: Look at that! They’ve printed the margin wrong! It was a neck and a bit!', 'player: You are on the front page!', 'flight: With the wrong margin!', 'She’s cut it out all the same, very straight, with a ruler.'],
        ['flight: You weren’t in the stand.', 'player: I was praying for you!', 'flight: From where?', 'player: From the noodle stall!', 'flight: You.. Okay. What did you have?', 'You tell her, and she writes it on the back of the clipping, next to the time.'],
        ['flight: One of these is for you. You can put it on your altar, or whatever it is that you do.', 'You put it under the Third Goddess, who likes winners. When Flight comes by to check, she pretends that she came about the radiator.'],
      ] },
      { do: { bond: { flight: 3 } } },
    ],
  },
  {
    // Someone else is sworn, and Flight's been counting.
    id: 'khan.flight.object', trigger: 'turn', group: 'flight', priority: 26,
    when: all(COUSIN, NEAR, { flag: 'oath', in: ['luft', 'caviar'] }, { notFlag: 'oathOut' }, { notFlag: 'oathLost' }, { any: [pushed(3, 'luft'), pushed(3, 'caviar')] }, { bond: 'flight', gte: 20 }),
    title: 'A COMPLAINT', sub: 'Agnes Flight',
    beats: [
      'Flight has a complaint about you, and she’s written it down.',
      'flight: Point one. You are being an absolute dick to her.',
      'player: To whom?',
      { if: { flag: 'oath', eq: 'luft' }, then: ['flight: Eureka! She came up here on Tuesday and asked me how to block a door from the inside!'],
        else: ['flight: Caviar! She slept on my floor on Tuesday! She told me that it was because of the heating! We don’t have any heating!'] },
      'player: And did you help her?',
      'flight: Of course I helped her! That’s point two!',
      'You love her so much right now. She’s shaking, and she’s got a list. She hates this sort of thing more than anybody you know.',
      'player: She’s faster than she has ever been, Flight! Look at her times!',
      'flight: I did. I looked.',
      'She turns the page over. There’s a graph on the back. It goes up.',
      'flight: So it works. I checked it twice, because I didn’t want it to. It’s still a shitty thing to do.',
      { prompt: 'She’s waiting for you to argue.', choice: [
        { text: '“When she is first in the world, I shall stop.”', do: { bond: { flight: -2 }, m: { heresy: -2 } }, then: [
          'flight: And if she isn’t?',
          'player: She will be!',
          'flight: That’s not an answer. That’s just.. you’re just saying it louder.',
          'She leaves the list on your bed. Point three is about the incense.',
        ] },
        { text: '“Somebody has to do it.”', do: { bond: { flight: 3 } }, then: [
          'flight: Why does it have to be you?',
          'You could tell her. You’ve got the answer ready, and it’s a good one. You look at her standing there in her stupid goggles, and you say that dinner’s at six.',
          'flight: I know when dinner is.',
        ] },
        { text: 'Leave the other girl alone this week.', hint: 'She rests', do: { bond: { flight: 6 }, m: { heresy: 5 }, fn: addStrain(-18) }, then: [
          'player: One week. I’ll give her one week.',
          'flight: Really?',
          'She didn’t expect it. She looks down her list for something to say to that, and there’s nothing on it.',
          'flight: Good. Then I’m.. then that’s all resolved. Do you want to see a carburetor?',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.flight.floraoath', trigger: 'turn', group: 'flight', priority: 32,
    when: all({ flag: 'oath', eq: 'flora' }, { notFlag: 'fl_shut' }, { notFlag: 'oathOut' }, NEAR, pushed(4, 'flora')),
    title: 'MY SISTER', sub: 'Agnes Flight',
    beats: [
      { if: DORM, then: ['Flight’s waiting for you on the back stairs with a wrench.'], else: ['Flight’s waiting for you outside the church with a wrench.'] },
      'flight: What did you say to Flora?',
      'player: Many things!',
      'flight: She was in the greenhouse. She was watering the same pot, over and over, and it was all running out on her shoes, and I said her name three times! What did you SAY to her?!',
      'player: I told her that she’s slow! I told her that both of her sisters could walk backwards faster than she runs!',
      'flight: Both of..',
      'She’s stopped breathing. You used her for it. You did it without even thinking about it.',
      'flight: I would never say that. I’ve never said that to her in my life!',
      'player: You didn’t have to! She already knew!',
      'Flight swings the wrench. She misses you by half a meter, and it takes a chunk out of the wall, and then she drops it and hits you with her hand. It’s an awful slap. It’s all wrist. She’s crying so hard that she can’t see.',
      'flight: She does your fucking LAUNDRY!',
      { prompt: 'Your ear’s ringing.', choice: [
        { text: '“She ran two seconds faster on Saturday!”', eejee: 'darley', words: ['Show her.', 'It works.', 'Don’t bow your head.'], do: { bond: { flight: -20 }, rivalry: { flight: 20 }, flags: { fl_shut: true }, add: { cruelties: 1 } }, then: [
          'It’s true. She did. Flight stares at you with her mouth open and her nose running.',
          'flight: I don’t want to know you. I’m not joking. Don’t come near me again.',
          'She picks up the wrench. It takes her two goes.',
        ] },
        { text: 'Stand there and let her hit you again.', do: { bond: { flight: -14 }, rivalry: { flight: 14 }, flags: { fl_shut: true } }, then: [
          'She does it twice more. The last one’s better.',
          'flight: Say something! You never shut up! Say something!',
          'You haven’t got anything. She wipes her face on her sleeve, and she goes, and she’s left the wrench.', { if: DORM, then: ['You take it up to her the next day. You can hear her push the lathe across the floor until it bangs into the door.'], else: ['You leave it for her at the gates the next day. It’s still there at the end of the week.'] },
        ] },
      ] },
    ],
  },
  {
    id: 'khan.flight.crash', trigger: 'turn', group: 'flight', priority: 42,
    when: all(COUSIN, NEAR, between([2003, 17], [2003, 20]), { any: [{ turn: { gte: 19 } }, { chance: 0.4 }] }),
    title: 'CROSSWIND', sub: 'The Tama embankment',
    beats: [
      'Eejee wants you to go home by the river.',
      'You were going to take the road. They won’t have it. The light keeps getting in front of you until you turn around and climb the embankment, complaining out loud the entire way.',
      'From the top you can see something white in the water by the bridge. You think it’s a swan. Then you see that it’s got a leg.',
      'She mailed you on Monday. “i need someone on the nose wire tomorrow, wind is good.” You read it, and you were going to answer it.',
      { choice: [
        { text: 'Go in after her.', do: { m: { energy: -12 }, bond: { flight: 8 } }, then: [
          'It’s cold enough that you can’t breathe, and it’s up to your chest. The harness has got her by the ankle, and the wing’s trying to drag her under the bridge.',
          'You can’t undo the buckle, so you bite through the strap. It takes forever, and you taste blood and river.',
          'player: Kick! Flight! Kick your stupid legs!',
          'flight: (coughing) Mind the.. mind the spar..!',
          'You get her up on the stones by the hair.',
        ] },
        { text: 'Scream for help, and run for the bridge.', do: { m: { energy: -4 }, bond: { flight: 4 } }, then: [
          'You’ve got the loudest voice in Fuchū. Two fishermen hear you from the other bank, and one of them’s got a boat.',
          'You run along the bridge and hang over the rail, and you scream at her the entire time so that she won’t go to sleep. You call her every single thing you can think of.',
          'They lift her out by the harness. She’s blue.',
          'flight: (coughing) I heard you. You called me a.. what’s a gelded yak?',
        ] },
      ] },
      'There’s a flap of skin hanging over her eye, and her left hand’s pointing the wrong way. She looks at it with interest.',
      'flight: Eleven seconds. Did you see? It was up for eleven seconds!',
      'player: I saw you in the water!',
      'flight: That was after.',
      'You’re holding her on your knees, and you’re crying all over her. You open your palm on the broken end of the spar, and you tell the goddesses that they can have the rest of you if they’ll leave her here.',
      'flight: What are you doing? Is that my SPAR? Khan. You’re bleeding on me. That’s so unhygienic.',
      '--',
      'She’s got a broken wrist and four stitches. Flora comes running into the infirmary with one shoe on, and she hugs you first, because you’re nearer the door.',
      'flight: The data is very good. Somebody bring me my notebook.',
      'Her other hand’s under the blanket. You can see the blanket shaking.',
      { choice: [
        { text: 'Take her hand.', do: { bond: { flight: 6 } }, then: ['flight: Don’t. I’m perfectly.. okay. Okay. Not so tight.', 'She talks about the crosswind for an hour, faster and faster, and you don’t let go until she’s asleep. You’ve never been so scared for anyone in this country.'] },
        { text: '“Why did you go by yourself?!”', do: { bond: { flight: 3 }, rivalry: { flight: 3 } }, then: ['flight: I asked you.', 'She isn’t blaming you. She’s just telling you what happened.', 'flight: And I asked Flora, and she had the.. and I asked Tachyon. The wind was good. I wasn’t going to waste it.'] },
      ] },
      { do: { fn: hurtNpc('flight', 5), flags: { fl_crash: true } }, silent: true },
      stamp('fl_crashAt'),
    ],
  },
  {
    id: 'khan.flight.wright', trigger: 'turn', group: 'flight', priority: 36,
    when: all(COUSIN, NEAR, { calYear: 2003 }, { turn: 23 }),
    title: 'TWENTY-FIVE TO ONE', sub: 'December 17th, 2003',
    beats: [
      'It’s the airplane’s hundredth birthday, and Flight has bought it a cake.',
      'The Wright Flyer left the ground at 10:35 on a December morning in North Carolina. That’s twenty-five to one at night in Fuchū. She’s been talking about it since the summer. She put a notice up in the lobby.',
      SNEAK,
      'At half past twelve you’re the only one there.',
      { if: { flag: 'oath', eq: 'flora' }, then: ['Flora’s out running laps in the dark. You told her to.'], else: ['Flora’s in Hanshin for her last race.'] },
      'Tachyon said that she’d try. There are four chairs around the cake, and Flight keeps moving them a bit.',
      'flight: They’ve got five minutes. It’s fine. People are late.',
      { choice: [
        { text: 'Sit in all four chairs, one after the other.', do: { bond: { flight: 9 }, m: { stress: -6 } }, then: [
          'You sit in the first one and cheer. Then you get up and sit in the second one, and cheer in a lower voice.',
          'flight: What are you doing?',
          'player: I am a large crowd!',
          'flight: That’s so stupid. Do the third one.',
          'At twenty-five to one she counts out loud. The first flight was twelve seconds long. You both hold your breath for it, and it’s much longer than you would have thought.',
          'flight: Twelve! That was it! That was all of it! And then sixty-six years later they were on the MOON!',
          'She’s got tears running down her face, and she cuts you a slice with a set square.',
        ] },
        { text: 'Go and get people.', check: { stat: 'charisma', dc: 330 }, pass: [
          'You go down the corridor with your drum. You tell them that there’s cake, and that anyone who isn’t upstairs in four minutes will be cursed down to her grandchildren.',
          'Eleven girls come. Most of them are in pajamas. Flight’s so horrified that she backs into the lathe, and then somebody asks her what the wings were made of.',
          'flight: Muslin! It was muslin! Have you got a minute?',
          'They miss twenty-five to one completely. She doesn’t notice until after two.',
          { do: { bond: { flight: 10 }, m: { stress: -4 } } },
        ], fail: [
          'It’s a school night, and most of them know your knock by now. A couple of doors open and shut again.',
          'When you get back up, it’s twenty to. She’s already cut the cake. There are five slices, and she’s eating hers.',
          'flight: You missed it.',
          'player: You should’ve waited!',
          'flight: You can’t wait. It’s a time.',
          { do: { bond: { flight: 4 } } },
        ] },
        { text: 'Tell her that the goddesses made the wind that day.', do: { bond: { flight: 4 }, m: { heresy: -2 } }, then: [
          'player: Who do you think held it up, for twelve seconds?!',
          'flight: Bernoulli.',
          'player: The First Goddess!',
          'flight: It was a twenty-seven-mile-an-hour headwind.',
          'player: And who sent it?!',
          'You’re still shouting at each other when the clock says twenty-five to one, and you both stop dead, and she counts to twelve under her breath with her eyes shut.',
          'flight: …Fine. She can have some cake.',
        ] },
      ] },
      { do: { flags: { fl_wright: true } }, silent: true },
    ],
  },
  {
    id: 'khan.flight.relaunch', trigger: 'turn', group: 'flight', priority: 24, chance: 0.5,
    when: all(COUSIN, NEAR, { flag: 'fl_crash' }, between([2004, 4], [2004, 11]), { bond: 'flight', gte: 35 }),
    title: 'THE NOSE WIRE', sub: 'The Tama embankment, spring',
    beats: [
      'Flight has built the wing again, and this time you answered the mail.',
      'It’s six in the morning. The harness has got a new strap on it, with a buckle that opens when you hit it.',
      'flight: You hold this wire. You keep the nose down until I tell you. If you let go early, then the wind gets under it, and I’m dead.',
      'player: I shall hold it until the end of the world!',
      'flight: Hold it until I say “now.” Not the end of the world. Now.',
      { choice: [
        { text: 'Prick your thumb and get some on the wing before she sees.', do: { bond: { flight: 3 }, m: { heresy: -3 } }, then: [
          'flight: I saw that.',
          'player: Saw what?',
          'flight: Do the other side as well. I trimmed it for both.',
        ] },
        { text: 'Hold the wire with both hands, and don’t say a word.', do: { bond: { flight: 5 } }, then: ['It pulls so hard that it cuts into your fingers. You didn’t know that it would feel alive.'] },
      ] },
      'flight: NOW!',
      'You let go. She runs down the bank with that enormous thing on her shoulders, and it wobbles, and you’re already kicking your boots off to go into the river. Then her feet come off the grass.',
      'It’s six seconds. She goes out over the water, higher than your head, with her legs still running. You’re screaming your own throat raw.',
      'She comes down in the shallows on her feet, and falls over, and gets up again.',
      'flight: SIX! SIX SECONDS! I STEERED it! Did you see me steer?!',
      'player: You flew! You little sour genius! You FLEW!',
      'She comes splashing out, and she runs right into you, and she’s soaked, and she hugs you so hard that something in your back clicks. You don’t think she’s ever done that before. She seems to notice at about the same time you do.',
      'flight: Right. Okay. Help me carry it.',
      { do: { bond: { flight: 8 }, m: { stress: -8 }, flags: { fl_flew: true }, castMood: { flight: 2 } } },
    ],
  },
  {
    id: 'khan.flight.december', trigger: 'turn', group: 'flight', priority: 23,
    when: all(COUSIN, DORM, { calYear: 2004 }, { turn: { gte: 18, lte: 21 } }, { bond: 'flight', gte: 25 }),
    title: 'FORWARDING ADDRESS', sub: 'The workshop',
    beats: [
      'Flight wants to know where you’re going in January.',
      'flight: It’s for my address book. I have to rule a new page.',
      'player: I don’t know yet! I will go where I’m sent!',
      'flight: By whom? Is there a form?',
      'She’s got the page ruled already. It says KHAN at the top, and there are nine lines under it for addresses, because she thinks that you’ll move about a lot.',
      { if: FLORA_GONE, then: ['flight: Flora’s in Chiba. Tachyon’s got her laboratory. That is fifty percent of the.. I’m only trying to get the numbers right.'], else: ['flight: Flora’s never in anymore. Tachyon’s got her laboratory. That is fifty percent of the.. I’m only trying to get the numbers right.'] },
      { prompt: 'She’s sharpened the pencil twice.', choice: [
        { text: '“Write that I’ll be wherever you can hear me.”', do: { bond: { flight: 6 } }, then: ['flight: That’s about four hundred meters.', 'player: Then come within four hundred meters!', 'flight: Shut up. That doesn’t even fit on the line.', 'She writes it down anyway. Her handwriting goes a bit funny in the middle.'] },
        { text: '“Leave it empty, cousin.”', do: { bond: { flight: -4 }, m: { heresy: -2 } }, then: ['It’s kinder. You’ve got no business in anybody’s address book.', 'flight: I’ll just put the date, then.', 'She puts the date. She doesn’t close the book until you’ve gone.'] },
        { text: '“You could come with me!”', do: { bond: { flight: 8 } }, then: ['flight: I have a lathe.', 'player: Bring it!', 'flight: It weighs three hundred kilos!', 'She goes on about the lathe for ten minutes. She’s worked out the shipping to three different countries, so she must have thought about it before.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.p.church', trigger: 'turn', group: 'flight', priority: 24, chance: 0.5,
    when: all(COUSIN, NEAR, after(2003, 2), { any: [{ flag: 'kHome', eq: 'church' }, { flag: 'expelled' }] }, { bond: 'flight', gte: 20 }),
    title: 'THE THIRD BENCH', sub: 'The church in Fuchū',
    beats: [
      'Flight has come to look at the church roof.',
      'She’s been standing across the road for ten minutes with a ladder. The priestess goes out in the end and asks if she’s lost.',
      'flight: Your roof leaks over the third bench on the left. I could see the stain from the train. I’ve got tin.',
      'priestess: We can’t pay for that.',
      'flight: I didn’t ask you to pay for it. Who put that flashing on, a child?',
      'It was you. You did it with a hammer, a cookie tin, and a lot of prayer.',
      'She’s up there until dark. The old women bring her tea on a tray, tied to a rope.',
      { if: { seen: 'khan.flight.roofjob' }, then: ['She’s never been any further in than the stove, and she won’t come in now, because she doesn’t know when you’re supposed to kneel.'], else: ['She’s never been inside the place before, and she won’t come in now, because she doesn’t know when you’re supposed to kneel.'] },
      { choice: [
        { text: 'Climb up and hold the nails.', do: { bond: { flight: 8 }, m: { stress: -5 } }, then: [
          'You sit on the ridge with your feet on either side and hand them to her one at a time.',
          'flight: Do you like it here?',
          'player: Yes!',
          'flight: Do you eat?',
          'player: Yes!',
          'flight: One of those was a lie. Next nail.',
        ] },
        { text: 'Bring her inside. Show her where to sit.', do: { bond: { flight: 7 }, m: { heresy: -4 } }, then: [
          'She sits on the third bench, bolt upright, with her knees together. She looks at the statues for a long time.',
          'flight: What do I say to them?',
          'player: Whatever you like!',
          'flight: (to the statues) The roof should be good for fifteen years.',
          'The old women think that she’s wonderful.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.flight.p.steppe', trigger: 'turn', group: 'flight', priority: 24, chance: 0.4,
    when: all(COUSIN, { calYear: { gte: 2005 } }, STEPPE),
    title: 'THIS WAY UP', sub: 'The ger',
    beats: [
      'There’s a parcel from Flight. It’s been to Ulaanbaatar twice, and somebody’s sat on it.',
      'Inside there are nine pages of instructions and a glider in eleven pieces. She’s numbered them.',
      '~ “Assemble indoors. DO NOT let anyone bless it until the glue is dry. It’s trimmed for a steady wind, which I am told you have. F.”',
      'It takes you three evenings. Emee holds the lamp and watches your hands. She doesn’t ask what it’s for.',
      'On the fourth morning you take it up the hill behind the ger. You’ve got the page about launching in your teeth. You hold it by the belly, and you run, and you let go.',
      'It goes. It goes out over the goats, and over the river, and it doesn’t come down. You stand there and watch it get smaller. You’ve never seen one of hers do that. She’s never had enough sky.',
      { choice: [
        { text: 'Go after it.', do: { bond: { flight: 6 }, m: { energy: -8, stress: -8 } }, then: ['It takes you until noon. It’s lying in the grass on the far side of the second valley, and there isn’t a scratch on it.', 'You pace it out on the way home, so you can tell her. It’s two thousand six hundred steps. She’ll want to know how long your legs are.'] },
        { text: 'Walk to Mörön and ring her up.', do: { bond: { flight: 9 }, m: { money: -3000, stress: -6 } }, then: ['player: It flew!', 'flight: How far?', 'player: I don’t know! It’s still going!', 'There’s nothing on the line for so long that you think you’ve been cut off.', 'flight: Say it again.', 'player: It’s still going, Flight!'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.p.follow', trigger: 'turn', group: 'flight', priority: 22, chance: 0.4,
    when: all(COUSIN, { calYear: { gte: 2005 } }, { flag: 'kHome', eq: 'follow' }, { bond: 'flight', gte: 20 }),
    title: 'TABLE FOR TWO', sub: 'The cafeteria',
    beats: [
      'Flight still books the Agnes table on the first Sunday of the month. It seats eight.',
      'flight: You’re four minutes late.',
      'player: I was speaking with the goddesses!',
      'flight: Do they not have clocks?',
      'There’s a card on the table that says AGNES in her tiny capitals. The first-years look at it as they go past. One of them asks if she can take a chair, and Flight says no, in case somebody comes.',
      { choice: [
        { text: 'Give the girl a chair.', do: { bond: { flight: 3 } }, then: ['player: Sit! What do you know about wings?', 'She doesn’t know anything about wings, and she says so.', 'flight: Oh, good. That’s the best kind. Sit there. Not there. There.', 'She’s still explaining lift when they put the lights out.'] },
        { text: 'Order for eight.', do: { bond: { flight: 6 }, m: { money: -6000, energy: 6 } }, then: ['flight: That’s obscene. Who’s going to eat all that?', 'player: We shall eat like fat pigs!', 'You do. She has four puddings. You both have to lie down on the lawn afterwards, and she tells you what all the clouds are called.'] },
      ] },
    ],
  },
];

// ───────────────────────── seeing her (cousin) ─────────────────────────
// Nobody's been up there with her before khan.flight.thursday (“you have visited me zero times”).
const HOME = all(COUSIN, INSIDE, { any: [{ seen: 'khan.flight.thursday' }, after(2002, 11)] });
const COUSIN_SOCIAL = [
  {
    id: 'khan.flight.frog', pool: 'social:flight', once: true, priority: 3, when: all(HOME, { bond: 'flight', gte: 20 }),
    title: 'CHITOSE, 1989', sub: 'Flight’s workshop',
    beats: [
      'There’s a drawing of you on Flight’s wall, between two wings. You’re about as big as a thumb, and you’re biting somebody.',
      'flight: That’s Flora’s arm. That’s you. That’s the pond.',
      'She was five when she drew it. You came to the farm in Chitose for one week, and you didn’t speak a word of Japanese, and she followed you around with a ruler for six days, writing down how fast you ran.',
      'player: Where’s the frog?',
      'flight: In your mouth. This is from just before Flora got it out.',
      'player: I was blessing it!',
      'flight: You were EATING it!',
      'She snorts when she laughs, and she hates it, so she puts her hand over her nose.',
      'flight: Your mother laughed so hard that she had to sit down. She sat right down in the pond, in her good coat. She had really long hair, didn’t she? I remember it floating.',
      'You look at the frog for a bit.',
      'player: Yes. Down to here.',
      'flight: What was she like? I only remember the hair.',
      { choice: [
        { text: '“She’s with the goddesses.”', do: { bond: { flight: 2 }, m: { heresy: -1 } }, then: ['flight: I know. I meant before.', 'player: I know what you meant.', 'She looks at you, and then she starts explaining how you measure a running child with a ruler. You have to hold the ruler still, and run next to it.'] },
        { text: '“She was loud.”', do: { bond: { flight: 7 }, m: { heresy: 2, stress: -4 } }, then: ['flight: Louder than you?', 'player: Much!', 'flight: That’s impossible. I would have measured it.', 'You could hear her across the river, calling you in for dinner. You haven’t said that to anyone in Japan. Flight nods and gets a pencil, and in the corner of the drawing she writes “loud.”'] },
        { text: 'Take the drawing off the wall and put it up your sleeve.', do: { bond: { flight: 3 } }, then: ['flight: Hey! That’s mine!', 'player: It’s me!', 'flight: It’s MY drawing of you! It’s the only one that came out! Give it.. be careful with the corners! Don’t fold it!', 'She lets you have it until Sunday. You put it behind the Second Goddess, and on Sunday you forget to bring it back, and she doesn’t say anything.'] },
      ] },
      { do: { flags: { fl_frog: true } }, silent: true },
    ],
  },
  {
    id: 'khan.flight.log', pool: 'social:flight', once: true, priority: 2, when: all(HOME, after(2002, 12), { notFlag: 'sore_flight' }, { bond: 'flight', gte: 26 }),
    title: 'DATE, NAME, ARRIVAL', sub: 'Flight’s workshop',
    beats: [
      'Flight has gone down to sign for a parcel, and she’s told you not to touch anything, so you’re going through her things.',
      'There’s a notebook on a nail by the door. You think it’s for the wings. She’s ruled columns in it for the date, the name, the arrival, the departure, and remarks.',
      '~ 14 Jan. FLORA. 12:10 to 12:35. Lunch. Left her thermos.',
      '~ 21 Jan. TACHYON. 16:00 to 16:04. Wanted the centrifuge.',
      '~ 2 Mar. GIRL FROM 118. 20:15 to 20:16. Wrong room.',
      '~ 20 Jun. KHAN. 19:40 to 19:52. Didn’t touch anything.',
      'It’s people. She’s written down everyone who’s ever come in here, back to the spring she moved in. There’s a line for the days without anyone, too. It’s got the date on it, and she’s ruled it off very straight, and there are pages and pages of those.',
      'You can hear her boots on the stairs.',
      { choice: [
        { text: 'Hang it back on its nail.', do: { bond: { flight: 6 } }, then: ['flight: You touched something.', 'player: I touched nothing!', 'flight: You’re standing very straight.', 'She looks at the wings, and at the bench. Then she looks at the clock, and at you, and you know what she’s doing now.', 'You stay another half an hour, so that it’ll be a longer one.'] },
        { text: '“Why do you write down who comes to see you?”', do: { bond: { flight: -3 }, rivalry: { flight: 4 } }, then: ['Her face goes red all the way down into her collar.', 'flight: It’s for safety! If there’s a fire, then they have to know who’s in here!', 'player: But there’s only ever you in here!', 'flight: Then they’ll know THAT! Give it to me!', 'She takes it out of your hands and shuts it in a drawer. The nail looks silly without it.'] },
        { text: 'Write the next line yourself.', do: { bond: { flight: 8 } }, then: ['~ KHAN. 17:20. She adores you. She will be back on Saturday.', 'Flight reads it with the parcel still under her arm. She reads it again.', 'flight: You haven’t put a departure.', 'player: I haven’t departed!', 'flight: Well. No. That’s.. technically correct.'] },
      ] },
      { do: { flags: { sore_flight: true } }, silent: true },
    ],
  },
  {
    id: 'khan.flight.why', pool: 'social:flight', once: true, priority: 2, when: all(HOME, { seen: 'khan.flight.log' }, { bond: 'flight', gte: 34 }),
    title: 'WHY ARE YOU HERE?', sub: 'Flight’s workshop',
    beats: [
      'flight: Why are you here?',
      'She asks everybody that. This time she’s put the pliers down.',
      'player: To see you!',
      'flight: Yes, but why? You came last week. You don’t like wings. You fell asleep during the ailerons.',
      'player: I was praying!',
      'flight: You were drooling on my T-square.',
      'She’s got her arms crossed so tight that her hands have disappeared. She really wants to know, and you can see that she’s got a guess, and that she doesn’t like it.',
      'flight: If Flora’s asked you to do this, you can say. I won’t be offended. I will simply.. I’ll adjust the.. fuck. Just tell me if it’s Flora.',
      { choice: [
        { text: '“It isn’t Flora. I like it in here.”', do: { bond: { flight: 10 }, m: { stress: -6 }, flags: { fl_in: 'in' } }, then: [
          'flight: What do you like about it?',
          'player: It stinks of glue! And you talk to me the entire time, and you never ask me if I’ve slept!',
          'flight: Have you slept?',
          'player: No!',
          'flight: Right. Well. Okay.',
          'She turns back to the bench. She’s smiling so hard that you can see it from behind, in her ears.',
          'flight: You can come on Tuesdays as well. If you want. There’s a second stool.',
        ] },
        { text: '“Flora asked me.”', do: { bond: { flight: -8 }, m: { heresy: -4 }, flags: { fl_in: 'out' } }, then: [
          'It isn’t true. It’s only easier. You’ve been coming up here for no reason at all, and it’s been nice, and it’s no good for either of you.',
          'flight: Oh. I thought so. I had it at about eighty percent.',
          'She picks up the pliers. She thanks you for your time, and she walks you to the door, and she shakes your hand.',
        ] },
        { text: '“Because one day you’ll fall off something.”', do: { bond: { flight: 5 }, flags: { fl_in: 'in' } }, then: [
          'flight: What’s that got to do with it?',
          'player: I want to have come up here a lot!',
          'It takes her a moment.',
          'flight: That’s so morbid. That’s a horrible thing to say to someone who’s about to.. Did you mean that to be nice?',
          'player: Yes!',
          'flight: Okay. It sort of was.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.flight.eejee', pool: 'social:flight', once: true, priority: 1, when: all(HOME, { bond: 'flight', gte: 22 }, after(2002, 6)),
    title: 'TWENTY-ONE DEGREES', sub: 'Flight’s workshop',
    beats: [
      'Flight wants to measure Eejee.',
      'She’s got a thermometer, a light meter and a microphone on three clamps, and she’s taped a cross on the floor where they’re supposed to stand.',
      'flight: I’m not saying that they’re real. I’m saying that if they are, then they’ve got a temperature.',
      'player: They don’t want to stand on the cross!',
      'flight: Why not?',
      'player: It’s ugly!',
      'eejee: ..!',
      'They’ve gone up by the ceiling, over the big wing, to look at the wires. You point, and Flight drags her chair over and holds up the thermometer.',
      'flight: Twenty-one. That’s the same as the room. Is it always the same as the room?',
      'player: They’re much warmer than that!',
      'flight: Not according to this.',
      'She does it for an hour. She writes it all down, and at the end she’s got three columns of the same number.',
      'flight: This doesn’t prove that they’re not there. It only means that I haven’t measured anything.',
      'She taps the pencil on her teeth, and then she looks at you instead of at the ceiling.',
      'flight: How much do you sleep?',
      { choice: [
        { text: '“As much as I’m told to!”', do: { bond: { flight: 2 } }, then: ['flight: Who tells you?', 'You point at the ceiling again. She writes that down as well, and she underlines it.'] },
        { text: '“What did you write about me?”', do: { bond: { flight: 4 } }, then: ['She turns the page around. It says “K. is not lying,” with the date.', 'flight: I checked for that first. Your pulse didn’t change. It’s not a.. I’m not saying that anything’s wrong with you. I’m saying you’re not a liar.', 'You kiss her on the forehead. She wipes it off.'] },
        { text: 'Let Eejee show her something.', eejee: 'godolphin', words: ['Ask her.', 'She’d like to see.', 'Go on.'], do: { bond: { flight: 5 }, m: { heresy: 3 } }, then: ['You ask them nicely. They come down off the wing and settle on the light meter, very gently, so that you can’t even read the dial.', 'player: There! Now! Look at it now!', 'flight: It’s on zero, Khan.', 'She looks for a long time, though. She even cups her hands around it, in case it’s only faint.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.ueno', pool: 'social:flight', once: true, priority: 1, when: all(COUSIN, NEAR, { bond: 'flight', gte: 30 }, after(2002, 10)),
    title: 'HALL ONE', sub: 'The science museum in Ueno, Sunday',
    beats: [
      'Flight has brought you to the museum her father used to take her to, and she’s making you read the plaques out loud.',
      'player: “The Zero-shiki fighter. First flown in.. nineteen thirty-eight.”',
      'flight: Thirty-nine. Back to the door.',
      'player: We’re almost at the end!',
      'flight: Then you should’ve read it properly! Back to the door!',
      'It’s the fourth time. A guard’s started waving at you when you come past.',
      'flight: He never shouted at me. He’d just say the word “door.” I was seven. I peed myself in front of the Wright Flyer once, because we were so close to the end and I didn’t want to ask.',
      'She tells you that in the same voice as the dates.',
      { choice: [
        { text: '“I had to start again as well, with the Second Goddess’s book!”', do: { bond: { flight: 8 } }, then: ['flight: How long is it?', 'player: Four hundred pages!', 'flight: And if you got a word wrong?', 'player: Page one!', 'flight: Holy shit. How many times?', 'You tell her, and she whistles. You walk back to the door together, and you do the hall in turns, and you both get every single one right. Neither of you has ever enjoyed anything so much.'] },
        { text: '“Your father’s a cruel man.”', do: { bond: { flight: -1 }, rivalry: { flight: 2 } }, then: ['flight: He isn’t! He took me every week! He could’ve been fishing!', 'player: He made you wet yourself!', 'flight: I got the date right, though.', 'She walks ahead of you after that. She stops at the last plaque and waits until you’ve caught up, and she reads it to you herself.'] },
        { text: '“Good. That’s how you make a scholar.”', do: { bond: { flight: 3 }, m: { heresy: -2 } }, then: ['flight: That’s what I think. I know all of it now. Ask me anything.', 'You ask her who built the thing with the canvas tail, and she knows that, and she knows what he died of. She’s very happy. She has to go to the toilet twice before the end, and she asks you both times if it’s all right.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.institute', pool: 'social:flight', once: true, priority: 1, when: all(HOME, { bond: 'flight', gte: 24 }),
    title: 'THE INSTITUTE REGRETS', sub: 'Flight’s workshop',
    beats: [
      'You’re looking for a cookie in Flight’s bottom drawer when you find a letter from the aerospace institute in Tsukuba.',
      'flight: That’s the drawer for broken things. Why are you in there?',
      'player: “We regret to inform you.” What do they regret?',
      'flight: They regret that they’re idiots! I sent them eighty pages! I sent them a working model, and they sent it back with the tail off!',
      'She’s read it so many times that it’s coming apart at the folds. She was fourteen. It’s two lines long.',
      'player: Which one of them signed it? I’ll have his teeth fall out!',
      'flight: That’s a stamp. No one signed it.',
      { choice: [
        { text: '“Then send it again!”', do: { bond: { flight: 6 }, stats: { willpower: 2 } }, then: ['flight: You can’t just send it again.', 'player: Why not?', 'flight: Because they’ve already.. it’s eighty.. Can you?', 'player: I asked the First Goddess for the same thing for six years!', 'flight: And did you get it?', 'player: In the seventh!', 'She takes the letter back, and she doesn’t put it in the drawer for broken things. She puts it in the one above.'] },
        { text: 'Burn it in a saucer, and curse the building.', do: { bond: { flight: 5 }, m: { heresy: -2 } }, then: ['flight: That’s the only copy!', 'player: Do you want to keep it?', 'She thinks about it with her mouth screwed up, and then she passes you the lighter herself.', 'You curse the roof, the pipes, and the entire admissions office. She asks if you can do the parking lot.'] },
        { text: '“They were right. You were put here to run.”', do: { bond: { flight: -4 }, rivalry: { flight: 7 }, m: { heresy: -2 } }, then: ['flight: I was put here by my parents! And I can do both!', 'player: Can you?', 'She doesn’t answer. She sands the same bit of wood until there’s a dent in it.'] },
      ] },
      { do: { flags: { fl_tsuk: true } }, silent: true },
    ],
  },
  {
    id: 'khan.flight.booth', pool: 'social:flight', once: true, priority: 2, when: all(HOME, ROOM214, { met: 'luft' }, { bond: 'flight', gte: 18 }),
    title: 'SEVENTY-ONE DECIBELS', sub: 'The corridor, Dormitory B',
    beats: [
      'Flight has built you a box to pray in.',
      'It’s standing in the corridor outside 214. It’s made of a wardrobe, and she’s lined it with egg cartons and a mattress, and there’s a kneeling cushion on the floor of it and a hook for your drum.',
      'flight: You’re seventy-one decibels at five in the morning. I measured it from upstairs, through the floor. Then I came down and measured your roommate.',
      'player: How did you measure my roommate?',
      'flight: I dropped spoons. She starts to hurt at about fifty-five.',
      'luft: (from inside the room) I told you to stop with the fucking spoons.',
      'flight: So this gets you down to forty. You can scream in it. I tested it. I screamed in it for ten minutes, and then the girl from 212 came out, but only because she needed to pee.',
      { choice: [
        { text: 'Get in and scream.', do: { bond: { flight: 7, luft: 5 }, m: { stress: -6 } }, then: ['It’s pitch black and it smells like cheese. You scream the First Prayer with everything you’ve got, and it all goes straight into the mattress.', 'When you open the door, Flight’s looking at her meter, and Lüft’s come out to look at it with her.', 'flight: Thirty-eight!', 'luft: Dude. I didn’t hear anything.', 'She looks like she might cry. You use the box every morning for three weeks, until the fire warden finds it.'] },
        { text: '“The goddesses won’t be shut up in a wardrobe!”', do: { bond: { flight: -2, luft: -3 }, m: { heresy: -4 } }, then: ['flight: They’re not in it! You are!', 'player: They must hear me!', 'flight: You told me that they can hear a beetle walking!', 'You did say that. You’re so angry about it that you go and pray on the roof. The wardrobe’s still there the next day, and Lüft’s asleep in it.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.sick', pool: 'social:flight', once: true, priority: 2, when: all(HOME, { bond: 'flight', gte: 30 }, { month: [1, 2, 11, 12] }),
    title: 'THIRTY-NINE POINT TWO', sub: 'Flight’s workshop',
    beats: [
      'Flight has a fever of thirty-nine point two, and she’s trying to file down a bolt.',
      'flight: Go away. I’m working. This is not.. why are there two of you?',
      'You take the file off her, and then you take the bolt off her. She hits you with a pillow so weakly that it just sort of lies down on you.',
      'You make soup on her soldering stand. You put a wet cloth on her head, and you tell her about the winter you had the red cough, and how your Emee put you to bed with a goat on either side.',
      'flight: Did it help?',
      'player: I was cured by the morning, and one of the goats died!',
      'flight: That’s not how it..',
      'She’s shivering so much that the wing over the bed is humming.',
      { choice: [
        { text: 'Get in with her.', do: { bond: { flight: 9 }, m: { energy: -6 } }, then: ['You’re very warm. People have always told you that. She’s as stiff as a plank for about a minute, and then she puts her freezing feet on your shins.', 'flight: You’re being nice. Am I dying?', 'player: No! I love you, that’s all!', 'flight: Oh. Good. That’s much less serious.', 'She’s asleep before you can answer. In the morning you’ve got it too.'] },
        { text: 'Pray over her until it breaks.', do: { bond: { flight: 5 }, m: { heresy: -4, energy: -10 } }, then: ['You do it on your knees, all night, with your hand on her hot forehead. You offer them your own lungs. You offer them two years off the end.', 'It breaks at about four. She opens her eyes and looks straight at you.', 'flight: You’ve been talking for nine hours. My head really hurts.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.blood', pool: 'social:flight', once: true, priority: 1, when: all(HOME, after(2002, 4)),
    title: 'HALF A DEGREE', sub: 'Flight’s workshop',
    beats: [
      'There are three drops of blood on the left wing, and Flight wants to know whose they are.',
      'player: Mine!',
      'flight: Why?!',
      'player: So that you won’t die!',
      'flight: It pulls to the left now! By half a degree! I spent all of yesterday taking the rudder apart!',
      'player: Then the First Goddess has taken hold of it!',
      'flight: On ONE SIDE?!',
      { choice: [
        { text: 'Bleed on the other one.', do: { bond: { flight: 5 }, m: { heresy: -2 } }, then: ['flight: Don’t you dare. Three drops? How big?', 'She makes you do it from the exact same height. She’s got a ruler up against your thumb.', 'She throws it off the roof that evening, and it goes dead straight over the bicycle shed. She doesn’t say that you were right. She says that it’s balanced.'] },
        { text: 'Offer to clean it off.', do: { bond: { flight: 3 } }, then: ['You get the rag, and the acetone, and you’re just about to start when she grabs your wrist.', 'flight: Actually, leave it. I’ve trimmed for it now.', 'It’s still there months later. She’s varnished over it.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.older', pool: 'social:flight', once: true, when: all(COUSIN, NEAR),
    title: 'SENPAI', card: false,
    beats: [
      'flight: I’ve looked it up. I am older than you by one year and two months. You should be calling me senpai.',
      'player: Of course, little cousin!',
      'flight: Not “little”! I’m taller than you as well!',
      'player: Your body, yes!',
      'flight: What else IS there?!',
      'You pat her on the head. You have to go up on your toes for it. She lets you, because she’s busy working out how to win this.',
      { choice: [
        { text: '“Very well. Flight-senpai.”', do: { bond: { flight: 5 } }, then: ['flight: Thank you.', 'She waits. She frowns.', 'flight: No, I hate that. That’s horrible. Go back.'] },
        { text: '“Then lead us in prayer, elder!”', do: { bond: { flight: 3 }, m: { heresy: -2 } }, then: ['flight: What? No. I don’t.. what do I say?', 'player: Whatever’s in your heart!', 'flight: “Dear all three. Please let the epoxy cure. Regards, Agnes Flight.”', 'It’s a good prayer. You write it down.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.pickles', pool: 'social:flight', once: true, when: all(HOME, FLORA_HERE),
    title: 'THE PICKLE ALARM', card: false,
    beats: [
      'Flora makes Flight a jar of pickled radish every week. You’ve been stealing out of it for months.',
      'Today you’ve got two fingers in the jar when a bicycle bell goes off under it, and a lamp comes on, and a net drops on your head.',
      'flight: HA!',
      'She’s been hiding behind the door. She must have been there for a really long time, because she can’t straighten up.',
      'flight: Three weeks! Three weeks I’ve been building that! I KNEW it wasn’t Tachyon!',
      'player: Release me!',
      'flight: Say that you’re a thief.',
      { choice: [
        { text: '“I am a thief, and I would do it again!”', do: { bond: { flight: 5 } }, then: ['flight: Good. That’s all I wanted. Do you want some rice with that?', 'You eat the rest of the jar together, out of the net.'] },
        { text: 'Eat the pickle through the net.', do: { bond: { flight: 4 }, stats: { willpower: 1 } }, then: ['flight: Stop that! You’re not supposed to be able to.. what the fuck are your teeth made of?', 'She writes it down. The next net’s made of wire.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.radio', pool: 'social:flight', once: true, when: HOME,
    title: 'ONE STATION', card: false,
    beats: [
      'You turned the dial on Flight’s radio by about a hair, and she’s been on her knees in front of it for forty minutes.',
      'flight: It gets ONE station! I spent a year finding it! You can’t just.. it has to be warm! It has to be facing the lathe!',
      'It’s the shipping forecast. A man reads out the wind for every harbor in Japan, slowly, and then he starts again.',
      'player: You listen to this for pleasure?',
      'flight: He has a very good voice. He’s never wrong. He said “I beg your pardon” once, in 2001.',
      'There’s a crackle, and then he’s back. Wakkanai, northwest, six. Flight sits down on the floor against the bench and shuts her eyes.',
      { choice: [
        { text: 'Sit down next to her and listen.', do: { bond: { flight: 5 }, m: { stress: -8 } }, then: ['Rumoi, west, five. Esashi, west, five. It’s a bit like the old women at prayer.', 'You both fall asleep somewhere around Shikoku.'] },
        { text: 'Bless the man on the radio.', do: { bond: { flight: 3 }, m: { heresy: -1 } }, then: ['flight: He doesn’t need blessing. …What sort of blessing?', 'player: For the throat!', 'flight: Okay. That one’s fine. Do it quietly.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.last', pool: 'social:flight', once: false, cooldown: 14, when: all(COUSIN, { phase: 'program' }, { notFlag: 'expelled' }, { notFlag: 'fl_crash' }),
    title: 'LAST AND SECOND LAST', card: false,
    beats: [
      'You and Flight both run from the back, so in practice races you’ve got a lot of time to talk.',
      { random: [
        ['flight: The girl in fourth has her laces undone.', 'player: She’ll fall! Praise be!', 'flight: Should we tell her?', 'You both yell it at the same time. She does stop, and you go past her, and Flight says that that counts as tactics.'],
        ['flight: I go at the four-sixty. Not the four hundred. When do you go?', 'player: When the First Goddess tells me!', 'flight: She told you at the three-eighty last time. That’s too late with your knee.', 'player: Then I’ll speak to her!'],
        ['player: Are you frightened, back here?', 'flight: Of what? They’re all facing the other way.', 'She’s right. It’s the best place in the entire race. You can see everyone, and they’ve got no idea what’s coming for them.'],
      ] },
      { choice: [
        { text: 'Go early, and make her chase you.', do: { bond: { flight: 3 }, stats: { stamina: 3 }, m: { energy: -6 }, rivalry: { flight: 2 } }, then: ['flight: That’s not the four-sixty! Khan! That’s not even the BEND!', 'She beats you by a neck, and she’s furious about it until dinner.'] },
        { text: 'Go when she goes.', do: { bond: { flight: 4 }, stats: { speed: 3 }, m: { energy: -6 } }, then: ['You pass eleven girls side by side. You’re singing. She’s counting out loud. Hisame-sama writes something down, and then she just puts the clipboard under her arm and watches.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.table', pool: 'social:flight', once: true, priority: 2, when: all(HOME, { calYear: { gte: 2004 } }, { phase: 'program' }, FLORA_GONE),
    title: 'THE AGNES TABLE', sub: 'The cafeteria, first Sunday of the month',
    beats: [
      'It’s the first Agnes table without Flora. There’s you, and Flight, and eight chairs.',
      'Flora used to do the food, and the napkins, and the talking. Flight’s brought a tray of konbini rice balls, and she’s set them out by flavor.',
      'flight: Tachyon says she’s running late. She’s been running late since eleven.',
      'player: Then we’ll begin! Say grace!',
      'flight: Flora says grace.',
      'You look at each other.',
      { choice: [
        { text: 'Do Flora’s voice.', do: { bond: { flight: 7 }, m: { stress: -5 } }, then: ['player: “Um! Hi, everyone! Are you warm enough? Have a tomato!”', 'Flight chokes on her rice. She does one back, and it’s much better than yours, because she’s had twenty years of it. You do it to each other for the entire meal.', 'Then she rings Flora up from the payphone by the kitchen to tell her about it, and all three of you are on the line, and Flora’s crying, but the good kind.'] },
        { text: 'Move to a smaller table.', do: { bond: { flight: 4 } }, then: ['There’s one by the window for two. She carries the rice balls over one at a time, in order.', 'flight: This is a better table. It doesn’t wobble. I’ve always said that it was a better table.', 'She keeps looking across at the other one.'] },
        { text: 'Go and drag Tachyon out of her lab.', do: { bond: { flight: 5 }, m: { energy: -5 } }, then: ['You carry her in over your shoulder. She’s still holding a beaker.', 'tachyon: What a grip! Which muscle is that? Would you flex it for me?', 'flight: You’re late.', 'tachyon: And you’re sitting in Flora’s chair, sister!', 'flight: I KNOW I am!', 'Tachyon looks at her for a second. Then she sits down, and eats four rice balls, and drinks whatever’s in the beaker.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.goats', pool: 'social:flight', once: true, when: all(HOME, { month: [11, 12] }),
    title: 'SIDE ELEVATION', card: false,
    beats: [
      'You’re teaching Flight to draw a goat for the New Year’s cards.',
      'You’ve done yours. It’s got a smile, and it’s wearing a hat. She’s been working on hers for an hour, and it’s got its measurements written on it.',
      'player: Where’s its face?',
      'flight: This is a side elevation. The face is on sheet two.',
      'player: What’s this line?',
      'flight: That’s the center of gravity. It’s very low. It’s actually a really good animal.',
      'She looks at yours, and then she draws a small hat on hers, to scale.',
      { do: { bond: { flight: 4 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'khan.flight.pass', pool: 'social:flight', once: true, priority: 5, when: all(COUSIN, OUTSIDE, { notFlag: 'fl_pass' }),
    title: 'VISITOR', sub: 'Outside the academy gates',
    beats: [
      'Flight has made you a badge.',
      'It’s got your photo on it, and the academy’s crest, and a hologram. She’s laminated it twice. The name on it’s D. Bernoulli.',
      'flight: You’re a plumber. You’ve come about the pipes in Dormitory B. You come most weeks. If anybody asks, it’s the ballcock.',
      'player: They’ll know me! I’m the loudest person in Fuchū!',
      'flight: Then be a quiet plumber.',
      'player: Why have you done this?',
      'flight: Because it’s stupid! I’ve got a stool sitting up there! It’s got a cushion on it! What am I supposed to do, put things on it?',
      { choice: [
        { text: 'Put on the badge, and walk in.', do: { bond: { flight: 7 }, flags: { fl_pass: true }, m: { stress: -5 } }, then: ['The guard looks at the badge. He looks at you, and your drum, and your boots. He’s known you for years.', '“Pipes again, is it?” he says.', 'player: It’s the BALLCOCK!', 'Flight walks you across the yard with her hand over her eyes.'] },
        { text: 'Kiss it, and hang it on your rosary.', do: { bond: { flight: 6 }, flags: { fl_pass: true }, m: { heresy: -1 } }, then: ['flight: Don’t kiss it! It’s got acetone on the.. okay. You’ve kissed it. Rinse your mouth.', 'It works for years. You did once actually have to look at a toilet.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.cv', pool: 'social:flight', once: true, priority: 2, when: all(COUSIN, OUTSIDE),
    title: 'SKILLS', card: false,
    beats: [
      'Flight has decided that you need a job, and she’s filling in the form for you on the church steps.',
      'flight: “Previous experience.”',
      'player: I drove a girl to win the Oaks!',
      'flight: I’m putting “team leader.” “Skills.”',
      'player: Prayer! Goats! Shouting!',
      'flight: “Works well with others.”',
      'You both look at that one for a while.',
      { choice: [
        { text: '“Put yes!”', do: { bond: { flight: 4 }, m: { money: 8000 } }, then: ['She puts yes. The fish market takes you for four mornings a week. They’ve been looking for somebody who can be heard over the ice machine.'] },
        { text: '“Put the truth.”', do: { bond: { flight: 5 }, m: { stress: -4 } }, then: ['She thinks for a long time, and she writes something, and she won’t let you see it until it’s in the envelope.', 'You steam it open. It says “She works well with me.”', 'You don’t get the job.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.pole', pool: 'social:flight', once: false, cooldown: 10, when: all(COUSIN, OUTSIDE),
    title: 'THE FENCE', card: false,
    beats: [
      { if: { flag: 'fl_pass' }, then: ['There’s a new guard on the gates, and he wants to see D. Bernoulli’s tools, so Flight meets you at the fence behind the dirt track.'], else: ['They won’t let you in through the gates, so Flight meets you at the fence behind the dirt track.'] },
      { random: [
        ['She’s got a rice ball for you on the end of a six-meter bamboo pole. She’s built a little cradle for it.', 'flight: Hold still. It’s salmon.', 'player: You could walk to the gate!', 'flight: Then I’d have to sign out. This took me two days. HOLD STILL.', 'It goes over the wire, and it wobbles, and you catch it in your mouth. She punches the air so hard that she drops the pole.'],
        ['She’s brought her splits, and she holds the pages up against the wire one at a time so that you can read them.', 'flight: That’s last week. That’s Tuesday. That’s what I had for lunch, ignore that.', 'You tell her which ones are weak. She makes a note of it with her nose nearly touching yours through the fence.'],
        [{ if: { flag: 'expelled' }, then: ['She’s cross. She’s been cross since they threw you out, and she’s written to the Director about it, twice, with a diagram.', 'flight: You did sort of deserve it. I want to be clear. I put that in the letter. I said, she deserves it, and please let her back in.', 'player: And what did the Director say?', 'flight: She said “Haha!”'],
          else: ['She’s cross, and she’s got soup. The thermos won’t go through the wire.', 'flight: You could have had a ROOM! You got up in front of everybody, and you told them that you’re a bucket!', 'player: I am a bucket!', 'flight: Then hold still!', 'She pours it through the wire, and you catch it in your hands. Most of it goes down your sleeves.'] }],
      ] },
      { do: { bond: { flight: 3 } } },
    ],
  },
  {
    id: 'khan.flight.roofjob', pool: 'social:flight', once: true, when: all(COUSIN, OUTSIDE, { month: [11, 12, 1, 2] }),
    title: 'THE STOVE', card: false,
    beats: [
      'Flight can’t stand the stove in your church.',
      'She only came to drop off your winter coat. She’s been in front of it for two hours, with the door off and her head inside, and the old women have moved their chairs around to watch.',
      'flight: Who did this? Who put the damper in upside down? You’ve all been breathing this?!',
      'player: For forty years!',
      'flight: It’s a miracle that you’re not DEAD!',
      'The old women look at each other. One of them starts to clap.',
      'flight: No. Not that kind. I meant it’s surprising!',
      { choice: [
        { text: '“She says that it’s a miracle!”', do: { bond: { flight: 3 }, m: { heresy: -2, standing: 1 } }, then: ['They won’t let her leave after that. They give her a chair by the front, and a blanket, and a very old sweet.', 'flight: What do I do with this?', 'player: Eat it!', 'flight: It’s got hair on it.'] },
        { text: 'Hand her the tools.', do: { bond: { flight: 6 } }, then: ['You’re good at it by now. She puts out her hand, and you know which one she wants from how rude she’s being.', 'By dark the stove’s roaring, and there’s no smoke at all. Everyone takes their coat off. You’ve never seen the priestess without her coat.'] },
      ] },
    ],
  },
];

const COUSIN_EVENING = [
  {
    id: 'khan.flight.e.servo', pool: 'evening:flight', once: true, priority: 1, when: HOME,
    title: 'A FRIGHTENED LITTLE SOUL', card: false,
    beats: [
      'Flight has a motor the size of a matchbox that won’t turn, and she’s hit it with everything she owns.',
      'You put your ear to it. It’s got a tiny voice, and it’s terrified.',
      'player: It’s afraid of you!',
      'flight: It’s got a bad capacitor.',
      'player: Listen to me, little one! You’ll do as my cousin tells you, or I’ll drown you in the Tama with my own hands!',
      'flight: Don’t threaten my servo!',
      'It twitches. It goes a quarter turn to the left, and then it goes all the way around.',
      'You both stare at it.',
      { choice: [
        { text: '“Praise the Third Goddess!”', do: { bond: { flight: 4 }, m: { heresy: -2 } }, then: ['flight: It was a loose wire. You breathed on a loose wire.', 'She lets you hold it while she does the next one, though, and when that one won’t start she slides it across the bench to you without looking up.'] },
        { text: '“You see? You’re too soft with them.”', do: { bond: { flight: 3 }, rivalry: { flight: 2 } }, then: ['flight: Is that how you talk to everyone? You just say you’ll drown them?', 'player: It works!', 'flight: On a servo!', 'She picks it up and wipes it with her sleeve, and she puts it down again facing away from you.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.e.rice', pool: 'evening:flight', once: false, cooldown: 12, when: all(COUSIN, NEAR),
    title: 'EIGHT-MINUTE WALK', card: false,
    beats: [
      'Flight hasn’t eaten since yesterday, and she won’t admit it, so you make her walk to the konbini with you.',
      { random: [
        ['She reads the back of every rice ball. She’s got a table in her head of what they weigh.', 'flight: They’ve taken two grams out of the tuna. They think that I won’t notice!', 'player: Shall I curse them?', 'flight: Write to them first. Then curse them.'],
        ['It’s eight minutes there and nine back, because it’s uphill. She tells you why the streetlights are that color, and why it’s stupid, and what color she’d have made them.', 'player: You should tell them!', 'flight: I did. I got a very short letter.'],
        ['There’s a race on the little television over the register. You both stop, and you both start shouting at it, and the clerk turns it up for you.', 'flight: She’s gone too early.', 'player: She’s gone too late!', 'She comes fourth. You’re each sure that it proves you right.'],
      ] },
      { choice: [
        { text: 'Buy her dinner.', do: { bond: { flight: 4 }, m: { money: -1200 } }, req: { money: { gte: 1200 } }, then: ['flight: I’ll pay you back. I’ll write it down.', 'She eats three rice balls on the curb with her mouth full, still talking.'] },
        { text: 'Steal her rice ball on the way home.', do: { bond: { flight: 3 }, m: { stress: -4 } }, then: ['You get about ten meters. She’s much faster than you when it’s about food.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.e.drum', pool: 'evening:flight', once: true, priority: 1, when: all(HOME, { bond: 'flight', gte: 22 }),
    title: 'RESONANCE', sub: 'The hangar, after dark',
    beats: [
      'Flight needs somebody to hit a drum at a wing.',
      'It’s for the flutter. If the wing shakes at the wrong speed then it’ll tear itself to pieces in the air, and she wants to find the wrong speed while it’s still on the ground.',
      'flight: Start slow, and then get faster. Don’t play anything. It’s not a concert.',
      'player: I’ll play the Second Hymn!',
      'flight: Does it get faster?',
      'player: Enormously!',
      'You play. She lies on her back underneath with a flashlight in her teeth, and her fingertips up against the cloth. Somewhere in the fourth verse the wing starts to move.',
      'flight: (around the flashlight) There! There! Stay on that! Louder!',
      'It’s singing. The entire shed’s singing, the tin and the nails and your back teeth, all on one note. You’ve only ever heard that in church.',
      { do: { bond: { flight: 6 }, m: { stress: -8, heresy: -2 } } },
      'Then a rib cracks, and it stops, and she slides out with sawdust in her eyelashes. She’s so happy that she can’t get her words in order.',
      'flight: A hundred and.. that’s the.. eighty strokes a minute! Now I know what kills it!',
    ],
  },
  {
    id: 'khan.flight.e.hair', pool: 'evening:flight', once: true, when: HOME,
    title: 'EPOXY', card: false,
    beats: [
      'Flight has glued her hair to a wing.',
      'She’s been stuck there since four. She didn’t want to shout for anyone, so she’s been waiting to see who’d come.',
      'flight: Don’t laugh. If you laugh then I’ll.. it’s structural epoxy. It’s stronger than the hair. It’s stronger than my HEAD.',
      { choice: [
        { text: 'Cut her free with the good scissors.', do: { bond: { flight: 5 } }, then: ['You take off as little as you can. It’s still a big bite out of one side, and she looks in the back of a spoon and goes “oh.”', 'player: It’s very beautiful!', 'flight: It’s asymmetrical!', 'You cut the other side to match. Then you keep both pieces, because an offering to the Third Goddess ought to be clean hair, and hers has only got a bit of glue on it.'] },
        { text: 'Laugh first. Then help.', do: { bond: { flight: 3 }, m: { stress: -8 } }, then: ['You have to sit down. You can’t breathe. She calls you things that you didn’t know she knew, and then she catches sight of herself in the window.', 'flight: Oh, no. I look like a bat.', 'She starts to laugh too, and it pulls, and she’s going “ow, ow, ow” and laughing at the same time.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.e.wrestle', pool: 'evening:flight', once: true, when: all(COUSIN, NEAR, { bond: 'flight', gte: 18 }),
    title: 'LEVERAGE', card: false,
    beats: [
      'You’ve told Flight that you can throw anybody in Dormitory B, and she’s asked for a demonstration.',
      'flight: It’s only levers. You’re not even strong. Show me slowly.',
      'You show her slowly. She lands on her back on the lawn, with her goggles on sideways, and looks up at the sky.',
      'flight: Interesting. Again.',
      'She makes you do it nine times. She’s drawing arrows on her own arm with a marker. On the tenth you go to take her belt, and there’s a hip where there wasn’t one before, and you’re in the air.',
      'You come down on your face.',
      'flight: YES! Archimedes! Fuck you!',
      { do: { bond: { flight: 6 }, stats: { strength: 3 } } },
      'She helps you up. She looks a bit worried about your nose, and then she asks if she can do it again.',
    ],
  },
  {
    id: 'khan.flight.e.pray', pool: 'evening:flight', once: false, cooldown: 16, when: all(HOME, { bond: 'flight', gte: 28 }),
    title: 'TWO HOURS', card: false,
    beats: [
      { random: [
        ['Flight’s got a deadline, and you’ve got forty prayers to get through. She pushes a stool at you with her foot, and that’s all that’s said until eleven.', 'The solder hisses, and your beads click. At some point there’s a cup of tea by your knee, and you don’t know how long it’s been there.'],
        ['You came to say something to Flight, but she’s drawing, and she holds up one finger without turning around. So you sit down and wait.', 'It’s two hours. You get most of the way through the Book of the Tide in your head. When she finally puts the pencil down, neither of you can remember what you wanted.'],
      ] },
      { choice: [
        { text: 'Stay a little longer.', do: { bond: { flight: 5 }, m: { stress: -8, energy: -3 } }, then: ['flight: You can come and be quiet in here whenever you want.', 'player: I am never quiet!', 'flight: You just were. I timed it.'] },
        { text: 'Leave before you get used to it.', do: { bond: { flight: 1 }, m: { heresy: -3 } }, then: ['It’s warm in there. You could sit on that stool every night until you’re old, and nothing would ever come of either of you.', 'She doesn’t notice you go. The radio’s saying something about Hakodate.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.e.goaway', pool: 'evening:flight', once: false, cooldown: 9, when: all(HOME, { bond: 'flight', lt: 40 }),
    title: 'THROUGH THE DOOR', card: false,
    beats: [
      'flight: Go away! I’m not in!',
      { random: [
        ['player: I can hear you!', 'flight: That’s the radio!', 'player: The radio said “that’s the radio!”', 'The door opens a bit. She’s got a pencil in her hair and another one in her mouth.', 'flight: Ten minutes. And you’re not to sing.'],
        ['You sit down with your back against the door and start on the Litany of the Forty Saints. You’re up to the ninth when it opens and you fall in.', 'flight: How many more of them are there?', 'player: Thirty-one!', 'flight: Oh, for fuck’s sake. Just come in.'],
        ['player: I brought you a pudding!', 'Nothing happens.', 'player: I’m eating the pudding!', 'flight: Wait.. wait, what kind?!'],
      ] },
      { do: { bond: { flight: 3 } } },
    ],
  },
  {
    id: 'khan.flight.e.cast', pool: 'evening:flight', once: true, priority: 3, when: all(HOME, { flag: 'fl_crash' }, { calYear: 2003 }),
    title: 'LEFT-HANDED', sub: 'Flight’s workshop',
    beats: [
      'Flight’s arm is in plaster to the elbow, and she’s trying to thread a needle.',
      'She’s written all over the cast. It’s equations, mostly. There’s a space by the thumb where she’s put a box around nothing.',
      'flight: That’s for signatures. People do that, don’t they? I left forty square centimeters.',
      'It’s been three weeks. There’s one name in the box, and it’s Flora’s, with a sunflower.',
      { choice: [
        { text: 'Sign it so big that it goes all the way around.', do: { bond: { flight: 8 } }, then: ['It takes you ten minutes. You put a goat on the elbow.', 'flight: You’ve covered up my lift coefficients!', 'She turns it over and over under the lamp to see where it ends. She’s got her tongue between her teeth.', 'flight: It’s good. It’s structurally very.. thank you. I’m going to have to saw it off so carefully.'] },
        { text: 'Go and get eight more people to sign it.', do: { bond: { flight: 7 }, m: { energy: -6, standing: -1 } }, then: ['You bring them up by the sleeves. Caviar draws a star. Lüft writes “dude.” A second-year that neither of you know writes “GET WELL” and asks what the box fan’s for.', 'Flight tells her. It takes forty minutes, and the second-year stays for all of it.'] },
      ] },
    ],
  },
];

const COUSIN_INVITES = [
  {
    id: 'khan.flight.i.hangar', pool: 'invite:flight:hangar', once: false, cooldown: 6, when: COUSIN,
    title: 'THE HANGAR', sub: 'The shed behind the dirt track', card: false,
    beats: [
      'Flight’s got the big wing up on trestles, and she needs someone to hold the other end.',
      { random: [
        ['flight: Hold it like a baby.', 'You hold it like a baby.', 'flight: Not over your SHOULDER! Who gave you a baby?!', 'player: I’ve carried a hundred goats!', 'flight: It’s a SPAR!'],
        ['She’s stretching the cloth over the ribs, and it has to be pulled tight from both sides at once. You lean back until you’re almost lying down.', 'flight: More. More. Stop. Don’t breathe.', 'You don’t breathe. She irons the seam with a clothes iron, with her nose an inch from it, and you start to see small lights.', 'flight: Okay. Breathe. Why are you purple?'],
        ['flight: Otto Lilienthal did two thousand flights. Then he broke his neck. His last words were “sacrifices must be made.”', 'player: What a holy man!', 'flight: He was an engineer!', 'player: Was he hated?', 'flight: What? No. People came out on Sundays to watch him, with sandwiches.'],
      ] },
      { choice: [
        { text: 'Ask her what it’s for.', do: { bond: { flight: 4 }, stats: { intelligence: 3 } }, then: ['flight: What do you mean? It’s for flying.', 'player: But where to?', 'She opens her mouth, and then she closes it, and she looks up at the tin roof.', 'flight: Just up. I’d like to see the track from up there. I think it’s an odd shape.'] },
        { text: 'Bless it from nose to tail.', do: { bond: { flight: 3 }, m: { heresy: -3 } }, then: ['flight: Don’t get oil on the.. is that MILK?', 'You’ve only got a little flask of it. She follows you all the way around with a rag, wiping it off again. You think that some of it stays on.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.i.test', pool: 'invite:flight:test', once: false, cooldown: 4, when: COUSIN,
    title: 'THE RIVERBANK', sub: 'The Tama, at dusk', card: false,
    beats: [
      'The radio glider’s got a lawnmower engine on the nose, and Flight’s holding it over her head with both arms while it screams.',
      'flight: RUN WHEN I SAY! NOT BEFORE!',
      'player: WHAT?',
      { check: { stat: 'speed', dc: 330 }, pass: [
        'You run with it until your knee’s on fire, and you hear her yell, and you let go. It climbs. It goes out over the water with the sun on it, and it comes around as sweetly as anything, and it buzzes a fisherman.',
        'flight: Fifty-one meters! That’s fifteen better than the Wright brothers!',
        '“Hey!” says the fisherman.',
        'flight: You’re WELCOME!',
        { do: { bond: { flight: 6 }, stats: { speed: 3 } } },
      ], fail: [
        'You think she says “now.” She was saying “not yet.” It goes straight up, and it looks at you, and it comes straight back down.',
        'You both run. You run in the same direction, and it follows you. You end up flat in the reeds with your arms over each other’s heads.',
        'flight: That was.. that’s useful. That’s a very useful result.',
        'player: Is it dead?',
        'flight: It’s in four pieces. That’s better than last time. Get up, you’re lying on the tail.',
        { do: { bond: { flight: 5 }, stats: { willpower: 2 } } },
      ] },
    ],
  },
  {
    id: 'khan.flight.i.workshop', pool: 'invite:flight:workshop', once: false, cooldown: 6, when: HOME,
    title: 'SECOND STOOL', card: false,
    beats: [
      'Flight’s got the second stool out, with Flora’s flat green cushion on it, and she’s wiped it.',
      { random: [
        ['She wants to show you the wind tunnel. It’s a box fan, and about two hundred drinking straws in a frame, to make the air go straight.', 'You put your face in it. You sing the First Hymn, and it comes out the other side chopped into little bits.', 'flight: Do that again. Lower. That’s actually.. huh.'],
        ['She’s found you a label maker cartridge at the junk market. It’s the green kind, which they’ve stopped making.', 'flight: It was in a box. It was twenty yen. I didn’t go looking for it.', 'You label everything. You label the lathe LATHE, and the propeller DO NOT, and you label her forehead COUSIN. She forgets it’s there, and goes down to dinner in it.'],
        ['She’s making tea in a beaker, and you’re fairly sure that it’s one of Tachyon’s.', 'player: Is this safe?', 'flight: I boiled it. Twice. Drink it before it dissolves the cup.', 'It’s the best tea you’ve had since you left home. You tell her that, and she’s so pleased that she makes you two more, and you’re up all night.'],
      ] },
      { do: { bond: { flight: 4 }, m: { stress: -6 } } },
    ],
  },
  {
    id: 'khan.flight.i.any', pool: 'invite:flight', once: false, cooldown: 3, when: COUSIN,
    title: 'SHE ASKED', card: false,
    beats: [
      { random: [
        ['Flight asked you to come, and now that you’re here she’s got no idea what to do with you.', 'flight: So. Hello. Would you like to see a.. I had a list. Where’s my list?', 'It’s stuck to her elbow. It says “1. chair 2. ask about knee 3. wing.”', 'flight: Sit in that chair. How’s your knee?'],
        ['flight: You came.', 'player: You asked me to!', 'flight: I know. But people say that, and then they.. sit down. I’ve bought cookies. I didn’t know which kind, so there’s nine.'],
        ['flight: I’ve got nothing to show you. It’s all drying.', 'player: Then what shall we do?', 'flight: I thought that we could just.. talk? What do people talk about?', 'You talk about whether a yak could beat a bull. It gets quite heated. She draws it on the wall.'],
      ] },
      { do: { bond: { flight: 3 }, m: { stress: -5 } } },
    ],
  },
];

// ═════════════════════════ SWORN: the push ═════════════════════════
// A push version that needs something to be true.
const V = (when, ...beats) => ({ when, beats });
const L = (...beats) => beats;
const W = V;

const PUSH_OPEN = [
  { when: DORM, text: 'Flight’s on the outer track with a stopwatch in each hand, arguing with both of them.' },
  { when: DORM, text: 'Flight’s having lunch by the window on her own. She’s brought a book, so that it’ll look like it’s because of the book.' },
  { when: DORM, text: 'Flight’s at the noticeboard, correcting last week’s lap times with a red pen.' },
  { when: all(DORM, WINGS), text: 'Flight’s on her back under the big wing with only her boots sticking out.' },
  { when: all(DORM, WINGS), text: 'You can hear her lathe from the stairs. She’s got the door wedged open for the fumes.' },
  { when: all(DORM, WINGS, STRAIN({ lt: 30 })), text: 'Flight’s up a ladder outside Dormitory B, mending a gutter that she hasn’t been asked to mend.' },
  { when: all(DORM, { month: [7, 8] }), text: 'It’s summer camp, and Flight’s running up to her knees in the sea, timing the waves.' },
  { when: all(DORM, { rivalry: 'flight', lt: 25 }), text: 'Flight waves when she sees you coming. She’s still doing that.' },
  { when: all(DORM, HATE(45)), text: 'Flight sees you at the end of the corridor, and she turns around and walks the other way, very fast, with her arms stiff.' },
  { when: all(DORM, HATE(70)), text: 'Flight sees you coming and puts down what she’s holding. She’s learned to have her hands empty.' },
  { when: all(DORM, STRAIN({ gte: 40 })), text: 'Flight’s asleep at the bench with her cheek on a set square. It’s going to leave a mark.' },
  { when: all(DORM, STRAIN({ gte: 65 })), text: 'Flight’s standing at the vending machine with the coins in her hand. She’s been standing there since you came around the corner.' },
  { when: all(DORM, { flag: 'fl_lathe' }), text: 'Flight’s sitting on her bed with her hands on her knees. The bench is empty. She’s wiped it down.' },
  { when: all(DORM, { castRace: { id: 'flight', won: false } }), text: 'Flight’s in the tape room with the sound off, watching herself lose.' },
  { when: OUTSIDE, text: 'Flight’s on the dirt track, on the other side of the wire. You’d know that left arm anywhere.' },
  { when: OUTSIDE, text: 'Flight walks home along the river on Thursdays. You’re waiting by the bridge.' },
  { when: OUTSIDE, text: 'Flight’s coming out of the junk market with a box on her hip, and she hasn’t seen you yet.' },
  { when: OUTSIDE, text: 'Flight’s at the bus stop with her bag on her knees, and the bus isn’t for nine minutes.' },
  { when: STEPPE, text: 'You’ve got the lamp, and nine sheets of paper, and Emee’s asleep.' },
  { when: STEPPE, text: 'The van goes down to Mörön in the morning. If a letter’s going to be on it, then you have to write it tonight.' },
  { when: STEPPE, text: 'You’ve got her last race cut out of a newspaper that’s three weeks old. You put it under the lamp, and you look at where her feet are.' },
  { when: STEPPE, text: 'You sharpen your pencil with the knife that you use for the goats, and you think about Flight.' },
];

const PUSH_METHODS = [
  // ── mild ──
  { id: 'drum', label: 'Drum at her door', level: 'mild', when: DORM, beats: [
    ['It’s five in the morning, and you’re up, so you do it right against her door. All the screws rattle.', 'flight: (through the door) I was awake! I was ALREADY AWAKE!', 'player: Then run!', 'flight: I’m in my PAJAMAS!', 'Something heavy hits the door from the inside. You don’t stop until you can hear her lacing her shoes.'],
    ['The roof’s right over her bed. You do the entire Third Hymn on it, with the stamping.', 'When you come down she’s in the doorway with a broom, and there’s plaster in her hair.', 'flight: That was ninety-four decibels! That’s a lawnmower! You’re a LAWNMOWER, Khan!', 'She’s so angry that she does her morning run twice.'],
    ['You drum along with her. Her boots on the stairs, the cutlery, the door. Whatever she does, you hit it.', 'She tries walking unevenly. She does three short steps and a long one, and then she hops. You get the hop too.', 'flight: Stop DOING that!', 'player: Then go faster than I can!', 'So she does. You follow her around the outer track for four laps, and by the end of it your arms are falling off.'],
    V(STRAIN({ gte: 40 }), 'You drum, and she doesn’t shout. After a while you get down on the floor and look under the door.', 'She’s sitting on the other side with her back against it. She’s got both hands over her ears, and she’s waiting for you to be done.', 'You do the full forty minutes. You wouldn’t want her to think that it was up to her.'),
  ] },
  { id: 'wrong', label: 'Shout her splits out wrong', level: 'mild', when: NEAR, beats: [
    ['player: Twelve point nine!', 'It was twelve point four.', 'flight: It was FOUR! I’ve got it right here! Are you BLIND?', 'player: Thirteen dead!', 'She runs the next one so hard that she nearly goes through the rail. It’s eleven point eight.', 'player: Twelve point nine!'],
    ['There’s a man from the sports paper at the rail. You tell him that she’s twenty-three, and forty-six kilos, and that she finished school by mail.', 'flight: NONE of that is true! Fifty-one! Write down FIFTY-ONE!', 'He writes down that she’s upset.'],
    ['You’ve made a big sign with your label maker. It took nine meters of tape. It says 13.1, and you hold it up every time she comes past.', 'flight: Put it down!', 'By the sixth lap she’s running wide so that she won’t have to look at it. By the ninth she’s doing the straight with her eyes shut, and she’s two-tenths faster.'],
    V(STRAIN({ gte: 40 }), 'player: Thirteen dead!', 'Flight looks at her watch. It says 11.9. She looks at it for a really long time, and then she shakes it, and holds it up to her ear.', 'flight: Was it? It didn’t feel like thirteen.', 'player: Thirteen dead!', 'flight: Okay. I’ll go again.', 'She goes again.'),
  ] },
  { id: 'laugh', label: 'Laugh at the wing', level: 'mild', when: all(DORM, WINGS), beats: [
    ['You put your head around her door, and look at the wing, and laugh. That’s all. You’ve got a very big laugh.', 'flight: What? What is it? Is it the tail?', 'You laugh until you have to hold on to the doorframe, and then you go. From the stairs you can hear her taking the tail off.'],
    ['player: How far did it fly?', 'flight: Thirty-one meters.', 'player: I can spit thirty-one meters!', 'flight: You can’t. You physically can’t. The record’s about.. that isn’t the POINT! Why are you even here?!', 'You spit. It goes about two. She’s too furious to enjoy it.'],
    ['You’ve borrowed a chicken from the school garden, and you put it down on her drawings.', 'player: This one also has wings!', 'flight: Get that off my.. it’s WALKING on it!', 'player: And it also cannot fly!', 'It can, though. It gets as far as the top of the wardrobe. You leave it with her.'],
  ] },
  { id: 'gate', label: 'Drum outside the gates', level: 'mild', when: OUTSIDE, beats: [
    ['You set up across the road from the gates at five, and you play her name. It’s only two beats, and there’s an awful lot that you can do with two beats.', 'The lights go on all along Dormitory B. Hers is the third.', 'flight: (from the window) I’ve got an EXAM!', 'player: In RUNNING?', 'She comes out of the gate at a sprint. You think that she’s only trying to get away from it.'],
    ['The guard’s called the police. The policeman’s very young, and he’d like to know what the drum’s for.', 'player: It’s for my cousin!', '“Does she like it?”', 'Flight’s come out to the gate in her coat to see.', 'flight: No! I hate it! Arrest her!', 'He looks at you, and he looks at her, and he asks if one of you could please go for a run.'],
    ['You walk around the outside of the wall with your drum, in time with her feet. She can’t see you, but she can hear you all the way around the track.', 'She stops, so you stop.', 'flight: (over the wall) Are you still there?', 'You don’t answer. She waits a while, and then she starts again, much quicker.'],
  ] },
  { id: 'laugh_out', label: 'Laugh at her test flight', level: 'mild', when: all(OUTSIDE, WINGS), beats: [
    ['She’s on the riverbank with the radio glider. It goes up, and it goes over, and it comes straight down in the mud.', 'You’ve brought a folding chair and a bag of roast chestnuts. You clap.', 'flight: It’s the WIND!', 'player: It’s always the wind!', 'She wades out to get it, and she loses a boot. You have another chestnut.'],
    ['You’ve made scorecards. You hold up the one that says 2.', 'flight: Out of WHAT?', 'player: A hundred!', 'She stays until it’s too dark to see, trying to get a three.'],
    ['It’s a good flight. It goes right over the bridge, and she’s got both arms in the air. Then she looks around to see if you saw.', 'You’re reading the paper. You turn a page.', 'flight: Did you see that? …You did. You SAW that!', 'player: Saw what?', 'She runs all the way back to the academy with it on her head, so that she can tell somebody. You hear that she couldn’t think of who.'],
  ] },
  // ── hard ──
  { id: 'follow', label: 'Follow her all the way home', level: 'hard', when: OUTSIDE, beats: [
    ['You walk ten steps behind her from the river. When she crosses the road, you cross the road. You’re humming.', 'She tries a hardware store. You wait outside with your nose against the glass. She buys some screws, and then she buys a broom.', 'flight: What do you WANT?', 'You hum. She does the last kilometer with the broom over her shoulder, faster than the bus.'],
    ['You tell people about her as she goes past them.', 'player: That’s Agnes Flight! She was supposed to be good!', 'The man at the fish stall takes off his cap to her. He’s sorry for her, you can see it from here. He tries to give her a mackerel.', 'She was going to buy her dinner there. She bows to him, and she walks on, and by the corner she’s running.'],
    V(STRAIN({ gte: 40 }), 'She doesn’t walk any faster today. She lets you catch up.', 'flight: Can we just do it here? I’m really tired.', 'So you do it there, under a streetlight. You do Tachyon, and the arm, and her times. She nods in the gaps.', 'flight: Is that all of them?', 'player: That’s all of them!', 'flight: Okay. Thanks.', 'She bends down and does up her laces, and she starts to run.'),
  ] },
  { id: 'pray', label: 'Pray over her in front of people', level: 'hard', when: NEAR, beats: [
    V(DORM, 'You get up on a chair in the cafeteria.', 'player: Goddesses! Look down on Agnes Flight! You gave her a mind, and you gave her legs, and she’s spent them on a toy! Look! She’s eating by herself!', 'They all look. It’s the middle of lunch, so that’s about two hundred girls.', 'flight: (very quietly) Please get down.', 'player: Make her ashamed, so that she’ll run!', 'She’s got a spoon in her hand, and she can’t work out whether she’s supposed to put it down. That evening she does six laps with her hood up.'),
    V(DORM, 'You kneel down in the middle of the home straight while she’s running at you.', 'player: Forgive her! You sent her a pair of legs, and she wanted a propeller!', 'flight: MOVE!', 'The other girls have pulled up to watch, and one of them’s laughing. Flight goes around you with her teeth showing, and she doesn’t stop at the post. She goes past it, and around the bend, and she doesn’t come back for an hour.'),
    ['You do it on the platform at Fuchū, at half past eight in the morning, with a good hold on her sleeve.', 'player: This is Agnes Flight! Pray for her! She’s a coward!', 'flight: Let go. Let go, there’s people, let GO!', 'A woman in a gray suit gives Flight a packet of tissues. Flight says thank you, and bows, and the train goes without her.'],
    ['You’ve written her name on a big piece of cloth, and you carry it up and down the street outside the gates, asking everyone who goes past to pray that she stops being so slow.', 'An old man wants to know what’s wrong with her.', 'player: Nothing! That’s the tragedy of it!', 'Flight’s watching from the bus stop. She lets three buses go by, because you’re standing where the door opens.'],
  ] },
  { id: 'heels', label: 'Run on her heels all session', level: 'hard', when: DORM, beats: [
    ['You run half a step behind her for two hours. You don’t say one word. You only breathe.', 'flight: Overtake me.', 'You don’t.', 'flight: Then overtake me! What do you WANT?!', 'She speeds up, and so do you. She slows down, and so do you. She does the last lap like there’s something behind her that’s going to eat her, and that’s how you’d like her to run them all.'],
    ['You tread on her heel in the second lap, and it comes out of the shoe.', 'player: Keep going! It’s only skin!', 'She keeps going. There’s a red mark on the turf every two meters. It’s the fastest six hundred she’s ever run in training, and when she stops she has to peel her sock off, and some of the heel comes with it.'],
    ['You tell her about herself, from behind, at the top of your voice.', 'player: Your left arm drops! Your head’s too high! Flora told me that you wet the bed until you were nine!', 'flight: That was a MEDICAL..! Shut up! Shut UP!', 'There are five girls up ahead. You can see their ears turning around.', 'player: Do they know about the rubber sheet?', 'You’ve never seen anyone get past five people so quickly.'],
  ] },
  { id: 'tachyon', label: 'Tell her it should have been Tachyon', level: 'hard', when: NEAR, beats: [
    ['player: It should have been Tachyon.', 'You don’t even shout it.', 'flight: What should?', 'player: She was faster than you when she was twelve. It was her legs that broke, and you’re the one who’s left over.', 'Flight’s mouth moves a bit before anything comes out.', 'flight: I know. I’ve seen her times.', 'She pulls her goggles down and goes back to the start. She does it over and over, and you stop counting at eleven.'],
    ['You’ve got a photo of Tachyon in her racing silks, and you’ve stuck it up where Flight has to look at it when she’s lacing her shoes. There’s a label under it that says BETTER.', 'flight: Did she give you this?', 'player: I asked her for it, and she gave it to me!', 'It’s a good picture. Flight straightens it, because you’ve put it up crooked, and she leaves it there.'],
    V(DORM, 'player: If Tachyon had your legs, she’d have won by now!', 'flight: Then she can HAVE them!', 'She’s shouted it before she’s looked. Tachyon’s on the bench behind you, with her notebook open and a blanket over her knees.', 'tachyon: May I? How generous! Which evening would suit you?', 'She says it exactly as she says everything. Then she goes back to her notes, and she writes the same line for a while.', 'Flight looks as if she’s been hit by a car. You’ve got to push her to make her run.'),
  ] },
  { id: 'tsukuba', label: 'Read her the letter from Tsukuba', level: 'hard', when: all(NEAR, { flag: 'fl_tsuk' }), beats: [
    V(DORM, 'player: “We regret to inform you!”', 'It’s only two lines long, and you know it by heart. You say it when she’s in the lunch line, and when she’s in the shower, and once through the keyhole at two in the morning.', 'By Thursday the first-years are saying it to each other when somebody drops a ball.', 'flight: They don’t know what it’s from. They only like how it sounds.', 'player: Shall I tell them?', 'She goes white. She trains until she’s sick.'),
    V(OUTSIDE, 'player: “We regret to inform you!”', 'It’s only two lines long, and you know it by heart. You shout it over the wire every time she comes around, and by the fifth lap the first-years are shouting it with you.', 'flight: They don’t know what it’s from. They only like how it sounds.', 'player: Shall I tell them?', 'She goes white. She trains until she’s sick.'),
    ['player: You sent them eighty pages, and they sent you two lines!', 'flight: I was fourteen!', 'player: And what have you built since?', 'She’s usually so quick with an answer. She opens and shuts her hand.', 'flight: It flew for.. there was one that..', 'player: Run, Flight! It’s the only thing that you’ve ever got off the ground!'],
    V(all(DORM, WINGS), 'You’ve printed WE REGRET on your label maker, and you’ve put it on everything. It’s on the wing. It’s on the lathe, the kettle, and the inside of her shoes.', 'She finds the one in her shoe halfway around the track. You see her stop, and stand on one leg, and read it.', 'She puts the shoe back on, and she runs the rest of it.'),
  ] },
  { id: 'alone', label: 'Ask who came to see her this week', level: 'hard', sore: true, when: all(NEAR, { flag: 'sore_flight' }), beats: [
    ['player: Who came to see you this week?', 'flight: What? Why?', 'player: On Monday?', 'flight: I was busy on Monday.', 'player: Tuesday?', 'You go through all seven. You take your time, and you wait after each one. She could tell you to fuck off. She answers, because she’s got it written down, and she can’t stand to give a wrong number.', 'flight: You came on Saturday.', 'player: That was work!'],
    ['You’ve got a notebook of your own now. You’ve been counting for the other rooms.', 'player: Caviar had eleven visitors! Man O’ War had forty! The broom cupboard had six!', 'flight: That’s a cupboard!', 'player: It’s very popular!', 'Flight takes the notebook off you and goes down the columns with her finger. You’ve made a mistake in Man O’ War’s, and she corrects it. Then she gets to her own, and that one’s right.'],
    V(FLORA_GONE, 'player: When did Flora last ring you up?', 'flight: She’s got the nursery. She’s very busy.', 'player: It’s been nine days!', 'flight: Eight.', 'player: She rang me yesterday!', 'She did. She rang to ask if Flight was eating.', 'flight: Oh. Good. What did she say?', 'player: Nothing about you!', 'Flight nods a few times. She goes and does her hill sprints, and it’s raining.'),
  ] },
  // ── cruel ──
  { id: 'wing', label: 'Break one of her wings', level: 'cruel', when: all(DORM, WINGS), beats: [
    ['It’s the white one, with the hand-sewn edge. You don’t hurry. You want her to see it.', 'flight: No. No, no, Khan, that’s two hundred hours, that’s all of my..', 'You put your boot through it. It’s only cloth and sticks, and it hardly makes a noise. Then you do the other side.', 'She doesn’t hit you. She gets down on the floor and starts picking up the ribs, and she lays them out by number.', 'player: Now you’ve got nothing to do but run!', 'flight: Four. Five. Where’s six?', 'Six is stuck to your boot.'],
    V({ rivalry: 'flight', lt: 60 }, 'player: Show me how it works!', 'You haven’t asked her that in a year. She wipes her hands, and she actually looks behind her to see who you’re talking to.', 'flight: Really? Okay. So. This is the.. hold it here. By the edges. That’s right. That’s really right, you’re good at that.', 'You break it over your knee.', 'It’s quite thick, and it takes two goes. She’s still got her hand out in front of her, where she was showing you.'),
    ['You throw the little yellow one out of the window.', 'It flies. It’s the best flight it’s ever done. It goes right across the quad, dead level, and Flight’s hanging out of the window next to you with her mouth open.', 'flight: Sixty meters.. sixty-five!', 'Then it goes under the bread truck.', 'She doesn’t move from the window. You can hear the driver get out and say that he’s sorry, and ask whose it is.'],
  ] },
  { id: 'log', label: 'Read her logbook out in the cafeteria', level: 'cruel', sore: true, when: all(DORM, { flag: 'sore_flight' }), beats: [
    ['You take the book off its nail, and you get up on the Agnes table.', 'player: “Fourteenth of January! Flora! Lunch! Left her thermos!”', 'They’re laughing already. It’s how you do her voice.', 'player: “Fifteenth! None! Sixteenth! None! Seventeenth! The man who reads the meter! Eleven minutes! Very nice!”', 'A girl at the front’s crying with laughter, and she’s got rice coming out of her nose.', 'Flight’s in the doorway with a tray. She’s watching them laugh, one table at a time, and her lips are moving. It takes you a moment to see that she’s counting them.', 'She puts the tray down on the floor. She walks out to the track in her indoor shoes, and she breaks her own best time by a second and a half.'],
    ['You cut the pages out, and you pin them up along the corridor in order, so that people can walk past and read.', 'It goes from the stairs to the fire door. It’s mostly the days without anyone.', 'All evening there are girls going along it with their hands over their mouths. Some of them have found their own names. “Wrong room.” “Looking for the toilet.” “Asked to borrow tape. Said I was funny.”', 'She comes out at three in the morning to take them down. You’re watching from the landing. She’s doing it by date.'],
    V(did('log'), 'She’s got a new book, and she’s hidden it. It takes you four minutes to find it, inside the wind tunnel.', 'There’s one name in it. It’s yours, all the way down.', 'player: “Khan! Khan! Khan! Khan!”', 'It isn’t going as well as the last time. Somebody says “come on, stop it,” not very loudly.', 'You’ve still got nine pages. You read them all. Flight’s at a table by the window with her back to you, eating her soup, and the spoon’s going up and down at exactly the same speed.'),
  ] },
  { id: 'friend', label: 'Scare off her new friend', level: 'cruel', sore: true, when: all(DORM, { flag: 'sore_flight' }), beats: [
    ['There’s a first-year who’s started going up to the workshop on Wednesdays. She’s got a lot of hair clips. She holds things, and she asks what they’re for, and Flight’s cleared her a shelf.', 'You wait for her at the bottom of the stairs.', 'player: Do you know what I do to Agnes Flight?', 'She does. She’s seen it.', 'player: Do you know why I’ve never done it to you?', 'You don’t even have to raise your voice. Her chin starts to go.', 'On Wednesday you sit on the landing and listen. Flight’s got both stools out. She’s bought the good cookies. You can hear her go to the door, and back, and to the door.', 'At nine she puts the second stool away. You hear its legs fold.'],
    V(did('friend'), 'There’s another one. She’s braver than the first, and it takes you until Friday.', 'flight: She says that she’s got a lot of homework.', 'player: Do you believe her?', 'flight: She’s very bad at math. So it’s possible.', 'She’s looking straight at you. She knows. She goes down to the track in the dark, and she runs until they turn off the lights, and after that you can only hear her.'),
    ['You don’t have to do anything this time. You stand at the end of the corridor with your drum, and the first-year comes up the stairs with a roll of cloth under her arm, and she sees you.', 'She turns around and goes down again.', 'Flight had the door open. She saw it all.', 'flight: She’s fifteen. She only likes the wind tunnel.', 'player: You’ll have more time now!', 'She shuts the door. She doesn’t slam it, and you stand there a bit longer, in case she’s going to.'],
  ] },
  { id: 'truth', label: 'Tell her why they all leave', level: 'cruel', sore: true, when: all(NEAR, { flag: 'sore_flight' }), beats: [
    ['player: Do you want to know why they all go?', 'flight: No.', 'player: Because you talk, and you talk, and you never ask them one thing! Flora sits on that stool and counts the minutes! She told me so!', 'Flora has never told you that.', 'Flight’s very still.', 'flight: How many?', 'player: How many what?', 'flight: Minutes. How many does she count to?', 'You say twenty.', 'She nods. You can see her putting it away somewhere, with the date on it. Then she asks if you’re done, because she’s got a session at four.'],
    V(FLORA_GONE, 'player: Why do you think Flora went to Chiba?', 'flight: For the nursery. Our aunt’s knees are bad.', 'player: There are nurseries in Fuchū!', 'She’s got such a quick head. You can see her going back through it, all the lunches, one after the other, and looking at each of them again.', 'flight: She said that she liked coming.', 'player: Of course she did!', 'She doesn’t cry. She puts on her shoes, and she gets the left one on the right foot, and she runs like that.'),
    ['player: I only come because I’m sworn to! Did you think I’d sit in that stink for nothing?', 'flight: You used to.', 'player: Flora asked me to!', 'She didn’t. You used to come up because it was warm.', 'Flight takes her goggles off. She cleans them on her shirt, one side and then the other, and she puts them back on, and they’ve still got water in them.', 'flight: Right. Then I’ll cross those ones out.'],
  ] },
  { id: 'smash', label: 'Break what she’s carrying', level: 'cruel', when: OUTSIDE, beats: [
    ['It’s a box, and there’s the tip of a wing sticking out of it.', 'player: Show me!', 'flight: No.', 'You put your hand flat on the side of it, and you push it off her hip. You both hear it.', 'A man on a bicycle stops, and asks if she’s dropped something.', 'flight: Yes. Sorry. I dropped it.', 'He gets down on his knees in the road and helps her. He finds all of the pieces, even the really small ones, and he puts them in her hand one at a time. You stand there and watch him do it.'],
    ['You take the goggles off her head. She’s got others. These are the ones that her father gave her.', 'flight: Give them back. Khan. I need those. The wind gets in my eyes.', 'You put them under the wheel of the number seven bus.', 'She runs without them. The water’s running out of her eyes all the way around, and she keeps wiping it, and she beats a girl that she’s never beaten before.'],
    V({ month: [3, 4, 5, 6, 7, 8, 9, 10] }, 'She’s made a kite for the boy from the noodle shop, and it’s a good one. It’s so far up that it’s only a dot. He’s five. He’s holding the string with both hands.', 'You’ve got your goat knife on you. You reach over his head.', 'The dot gets smaller.', '“Is it coming back?” says the boy.', 'flight: No. But it’s having a lovely time. It’ll get as far as Chōfu.', 'She tells him about the wind up there, and which way it’s going. She’s got her hand on his hair, and her voice is nearly right. She doesn’t look at you once.'),
  ] },
  // ── mercy ──
  { id: 'rest', label: 'Leave her alone this week', level: 'mercy', when: NEAR, beats: [
    V(DORM, 'You go up to her door with your drum. You can hear her humming in there, off-key, and you go away again on your toes.'),
    V(DORM, 'You tell the entire corridor that anyone who knocks before nine will answer to you.', 'She sleeps until ten. When she comes out she looks left, and right, and up at the ceiling, and she goes to brush her teeth with one hand along the wall.'),
    V(all(DORM, STRAIN({ gte: 55 })), 'She’s asleep on the bench. You take the file out of her hand, and you put her coat over her.', 'flight: (asleep) Thanks, Flora.', 'You stay there a minute. Then you go and tell the first-years on the stairs to shut up.'),
    ['You see her before she sees you, and you stand behind a tree until she’s gone past.', 'She’s talking to herself. She’s telling herself a joke, you think, because she stops and says “no, wait,” and starts again.'],
  ] },
  { id: 'food', label: 'Leave food at her door', level: 'mercy', when: DORM, beats: [
    ['You leave two rice balls, a salmon and a plum, and you knock, and you run for the landing.', 'The door opens. It’s a long time before she says anything.', 'flight: Khan? Is this poisoned?', 'You keep your hand over your mouth. In the end you hear the wrapper.'],
    ['The wrapper’s outside her door in the morning, folded into a square. There’s a note on it. “the tuna is two grams short.”', 'You go back to the konbini and complain on her behalf.'],
    V(STRAIN({ gte: 40 }), 'She doesn’t come to the door. They’re still sitting there the next day, and the day after.', 'On the third day there’s only one. You’re so pleased that you have to go and lie down in the grass for a while.'),
  ] },
  // ── by letter, from the steppe ──
  { id: 'lt_times', label: 'Write to her about her times', level: 'mild', when: STEPPE, beats: [
    ['~ “I have seen your time. I know a goat with three legs who would be ashamed of it.”', 'The answer takes three weeks. She’s sent your letter back, with the spelling corrected in red, and a graph.', 'It’s of the goat. She’s worked out how fast it would have to be.'],
    ['~ “You went at the four hundred again. I could see it from Mongolia!”', 'She writes back that you couldn’t, because of the curvature of the earth. It’s two pages. At the bottom, very small, it says “it was the 410.”'],
    ['You copy out her last five times from the newspaper, and you add half a second to each of them, and you ask her why she’s getting worse.', 'She sends you the real ones by registered mail, and it’s cost her four thousand yen. She’s taken another three-tenths off by the time it gets to you.'],
  ] },
  { id: 'lt_pray', label: 'Write her a very long prayer', level: 'mild', when: STEPPE, beats: [
    ['It’s eleven pages. You ask the goddesses to forgive her for her pride, her sloth, her handwriting, and the thing with the pigeon.', 'What comes back is one line. “it was not a pigeon it was a dove and it lived”'],
    ['You write out the Litany of the Forty Saints, and after each saint you put a reason that Flight will never be one.', 'You’ve got nothing against her for number thirty-one, who was the patron of tidiness. You have to make something up.'],
    ['You write “RUN” on a page, and you do it again on the next page, and you keep on until the paper’s used up. Emee wakes and asks what you’re doing.', 'player: I’m writing to Flight!', 'emee: Send her my love.', 'You put that on the last page, under the last RUN.'],
  ] },
  { id: 'lt_parcel', label: 'Send her something insulting', level: 'mild', when: STEPPE, beats: [
    ['You send her a cowbell. You explain that it’s so that the others will be able to hear where she is, since she’ll be so far behind them.', 'She’s wearing it in the next photo that you see. She’s in front. It must have been driving them insane.'],
    ['You send her a dried goat dropping in a matchbox, with a label on it that says YOUR STRIDE.', 'She writes back that customs opened it. She had to go to an office. She had to explain it to three men, and one of them drew a picture of it for the file.'],
    ['You send her a pair of Emee’s old felt slippers, and you tell her that they’ll do for the speed she’s going.', '~ “these are extremely warm. was that the insult”'],
  ] },
  { id: 'lt_father', label: 'Write to her father', level: 'cruel', when: STEPPE, beats: [
    V({ seen: 'khan.flight.ueno' }, '~ “Dear Uncle, I am worried about Flight. She used to be so exact. She makes mistakes now, and she does not go back and fix them.”', 'He doesn’t answer you. He writes to her instead. Flora tells you about it on the phone. She doesn’t understand why Flight’s so upset, because there’s hardly anything in it.', 'flora: It’s only one word. It just says “door.”'),
    ['You cut her last three losses out of the newspaper, and you underline how much she lost by, and you send them to her father. You don’t put a letter in.', 'He sends them on to her. He’s underlined them again, in ink.'],
    ['~ “Dear Uncle, You must be so proud of Tachyon.”', 'It’s a very short letter. You go down to the river afterward and wash your hands, because of the ink.', 'There’s a photo of Flight in the next paper. She’s won. The others are all looking at the camera, and she’s looking at somebody who isn’t in the picture, with her shoulders up.'],
  ] },
  { id: 'lt_sister', label: 'Write to her about Tachyon', level: 'hard', when: STEPPE, beats: [
    ['~ “Tachyon could have done it by now. I think of her legs every day. I am sure that you do too.”', 'You read it back under the lamp. It’s a good, short letter. It’s hard to write a good one, and you’re proud of it, and you walk around outside in the cold for a while before you lick the envelope.', 'She doesn’t answer that one. Hisame-sama writes that she’s doing double sessions, and asks if you know why.'],
    ['You write the letter to Tachyon, and you put it in the envelope for Flight, as though you’d made a mistake.', '~ “Dear Tachyon, It is such a pity. We all say so.”', 'She forwards it to Tachyon, with a note to say that it had come to her in error. She’s paid the extra stamp.'],
    ['~ “When they talk about the great Agnes, they will not mean you. They will mean the one who had to stop.”', 'It comes back unopened, but it’s been opened. She’s steamed it, and glued it down again, and done it really well. You only know because there’s a bit of graphite in the fold.'],
  ] },
  { id: 'lt_who', label: 'Ask her who she eats with', level: 'hard', sore: true, when: all(STEPPE, { flag: 'sore_flight' }), beats: [
    ['~ “Who did you eat with on Sunday? Who did you eat with the Sunday before that?”', 'She answers. You knew that she would. It’s a table, with dates down the side, and she’s put “radio” in it eleven times.'],
    ['~ “Has anybody signed your book since I left?”', 'It takes a long time to come. She’s written “yes,” and a name you don’t know, and a time, 18:05 to 18:20. You look at it for a while. The ink’s a different color, like she’d gone and got up to look for a pen that worked.'],
    ['You ask her what it’s like at the Agnes table these days. You ask how many chairs there are.', '~ “eight. i have started sitting in a different one each time. it’s to even out the wear”', 'You read that one out to Emee, because you thought it was funny, and she doesn’t laugh.'],
  ] },
  { id: 'lt_truth', label: 'Tell her why they all leave', level: 'cruel', sore: true, when: all(STEPPE, { flag: 'sore_flight' }), beats: [
    ['~ “I went back to Mongolia to get away from the sound of your voice. Flora only had to go to Chiba.”', 'You write it in one go, by the stove, with your tongue between your teeth. You do the envelope in your nicest handwriting.', 'In the morning the van driver asks if it’s to your family. You say yes. He tells you it’s good that you keep in touch.'],
    ['~ “They come up once to be polite. Then they talk about it on the stairs.”', 'Something comes back from her after a month, in a box. It’s the second stool. She’s sawn it into pieces to fit it in, and she’s numbered them.'],
    ['~ “You were a lonely child, and you are a lonely girl, and you will be a lonely old woman, unless you win.”', 'You nearly don’t send it. You’re standing by the road with it, and Eejee’s sitting on the fence post in the sun.', 'You think about her face over the bench, and about the front page of a newspaper, and you give it to the driver.'],
  ] },
  { id: 'lt_none', label: 'Write to her, and don’t send it', level: 'mercy', when: STEPPE, beats: [
    ['You write four pages. You ask about the wing, and whether the river’s frozen, and if she remembers which one of you fell in the pond.', 'It’s a nice letter. It lights the stove very well.'],
    ['You write “Dear Flight,” and then you draw her a goat. You keep that one. It’s in the Second Goddess’s book, at the page about storms.'],
    ['You walk down to the road without a letter, and you tell the van driver that there’s nothing for Japan this week.', '“She’ll be sad,” he says.', 'player: No! She’ll sleep!'],
  ] },
];

const RACEDAY = {
  open: [
    'Flight’s in the paddock with her goggles on her forehead, checking the wind with a strip of tissue paper.',
    'You’re both in the {race}. Flight’s by the rail, folding her program into a dart.',
    'Flight’s doing her stretches, and she’s counting them under her breath. She does it wrong when you walk past, and she starts again.',
    { when: HATE(50), text: 'Flight has found the spot in the paddock that’s furthest away from you. She must have measured.' },
    { when: HATE(75), text: 'Flight’s looking at you. She’s been looking at you since you came out of the tunnel, and she hasn’t blinked.' },
    { when: STRAIN({ gte: 60 }), text: 'Flight’s been sick behind the weighing room. She’s wiping her mouth with a glove, and there’s nothing on it but water.' },
    { when: { bond: 'flight', gte: 45 }, text: 'Flight comes right up to you. She tells you that the ground’s soft on the inside, and then she remembers, and goes away again.' },
  ],
  pray: [
    L('You go down on your knees in the paddock, and you pray for her at the top of your voice.', 'player: Give her wings! REAL ones!', 'flight: Oh, fuck off!', 'Her ears are flat against her head. That’s good.'),
    L('You put your hand on her back and start on the Prayer for the Slow.', 'flight: There’s a prayer for the slow?!', 'player: It’s very long!', 'She’s off down the tunnel before you’ve got to the end of the first verse, and she’s nearly running already.'),
    L('player: Goddesses! Forgive Agnes Flight for what she’s about to do!', 'flight: What am I about to do?', 'player: Come sixth!', 'flight: I’ve never come sixth in my.. I’ve only come sixth ONCE!'),
    W(HATE(60), 'You pray, and she waits until you’re done.', 'flight: Was that everything? Good. I hope they were listening, because I’m going to grind you into the dirt.', 'You could kiss her. You shut your eyes and give thanks.'),
  ],
  heels: [
    L('You tell her that you’ll be behind her.', 'flight: You’re always behind me. That’s how you run.', 'player: Close behind you!', 'She goes into the gate with her shoulders up around her ears.'),
    L('You draw the stall next to hers. You lean over the partition, and you breathe.', 'flight: Stop it.', 'You breathe.', 'flight: Stop that, or I’ll.. STEWARD!'),
    W({ month: [6, 7, 8] }, 'player: I’ll be on you like a coat!', 'flight: It’s thirty degrees!', 'player: Like a WET coat!', 'She pulls down her goggles so hard that the strap snaps, and she has to tie a knot in it.'),
    W(STRAIN({ gte: 45 }), 'She keeps looking over her shoulder, and you haven’t even done anything yet. You’re four stalls away, eating a mandarin.', 'You wave.'),
  ],
  provoke: [
    L('player: Your father’s in the stands!', 'flight: What? Where?', 'player: He’s gone home! He said he’d seen enough!', 'He was never there. She’s still looking for him when they call her into the gate.'),
    L('player: You were born two years too late, and you’ve been late ever since!', 'flight: Take that back.', 'player: Shakur would’ve eaten you ALIVE!', 'She comes at you over the rail. It takes two stewards and a man with a camera to get her off, and she goes into the gate with your hair in her fist.'),
    L('You’ve folded a paper airplane out of her own race program. You throw it at the back of her head.', 'It’s a really good one, and it goes up on the wind, and over the stands. Thirty thousand people watch it.', 'player: And that’s the furthest that an Agnes has ever got today!', 'She’s so red that you can see it on the big screen.'),
    W({ flag: 'sore_flight' }, 'player: I’ve been up in the stands! I asked if anyone had come for you!', 'flight: Shut up.', 'player: I asked them twice!', 'She’s stopped doing her stretches. She’s got her back to you, and you can see her shoulder blades moving.'),
    W(HATE(80), 'You go up to her, and you haven’t even opened your mouth.', 'flight: Save it. I know. I’m slow, I’m alone, I’m not Tachyon. I’ve got it all, thanks.', 'She walks into the gate by herself. She doesn’t need you for this part anymore. You feel strange about it for about a second.'),
  ],
  own: [
    L('You leave her be. You’ve got your own shoes to tie.', 'She looks at you three times while you’re doing it. She’s waiting for it.', 'flight: What? What are you going to say?', 'player: Nothing!', 'It worries her sick.'),
    L('You nod to her. She nods back. You could be any two girls in a paddock.'),
    L('player: Run well.', 'flight: Is that a trick?', 'player: No.', 'She thinks about it all the way down the tunnel.'),
    W(STRAIN({ gte: 55 }), 'She’s got gray under her eyes. You go and stand at the other end of the paddock with your face to the wall, so that she won’t have to look at you, and you say your own prayers.'),
  ],
};

// ═════════════════════════ SWORN: what it does to her ═════════════════════════
const rankOf = (ctx) => ctx.game.state.flags.oathRank ?? 60;
const ORDINAL = (n) => { const t = n % 100, u = n % 10; return `${n}${t >= 11 && t <= 13 ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'}`; };

const SWORN_STORY = [
  {
    id: 'khan.flight.o.first', trigger: 'turn', group: 'flight', priority: 60, when: all(SWORN, NEAR),
    title: 'NUMBER FOURTEEN', sub: 'Flight’s workshop, six in the morning',
    beats: [
      'You swore to it in the night, and you’ve been awake since three with your heart pounding. It’s Flight. It was always Flight!',
      { if: DORM, then: ['You go up the stairs two at a time.'], else: ['They don’t let you in at the gates anymore. You go over the wall by the bicycle shed, and up the drainpipe, and in at the bathroom window.'] },
      'She’s going to be the greatest runner in the world, and she’s sitting there in her pajamas, filing a hinge.',
      'flight: Khan? It’s six. What’s happened? Is it Flora?',
      'player: I’ve come to see you!',
      'flight: At SIX?',
      'She’s so pleased. She’s trying to hide it, and she knocks over a jar of screws with her elbow.',
      'flight: Well. Since you’re here. I’ve got a.. it was meant to be for your birthday, but then I didn’t know when that was, and I thought it’d be weird if I asked. So I just kept working on it.',
      'It’s a little gray glider about as long as your forearm. There’s a goat painted on the tail.',
      'flight: It’s number fourteen. It’ll go twenty meters if you don’t throw it like an idiot.',
      'It weighs nothing. She’s watching your face. She’d be so happy up here for the rest of her life, filing hinges, and in the entire world there isn’t one person that she’d run to get away from.',
      { choice: [
        { text: 'Break it.', eejee: 'darley', words: ['Begin.', 'It’s for her.', 'Be brave.'], do: { rivalry: { flight: 14 }, bond: { flight: -10 }, flags: { fl_14: 'broken' }, fn: addDrive(6, 'flight') }, then: [
          'You close your hand. It crunches a bit.',
          'flight: Oh. Was the glue not..?',
          'She thinks it was an accident. She’s already reaching over to see which joint went.',
          'player: It’s garbage! It’s all garbage! You’ve got legs that girls would kill for, and you sit up here in your pajamas like somebody’s grandfather! I’m ashamed to have your name!',
          'It takes a long time to get to her face.',
          'flight: You’ve.. what? I was going to show you how the tail.. Get out. Get OUT!',
          'She’s on the track by seven. She runs a mile faster than you’ve ever seen her run it, and she’s wiping her nose on her shoulder the entire way.',
          'There’s a splinter of gray wood in your palm. You leave it in.',
        ] },
        { text: 'Take it, and start tomorrow.', do: { rivalry: { flight: 8 }, bond: { flight: 3 }, m: { heresy: 6, stress: -8 }, flags: { fl_14: 'kept' } }, then: [
          'player: It’s beautiful.',
          'flight: Is it? The tail’s a tiny bit.. It IS, isn’t it?',
          'You have breakfast with her. She tells you about hinges. It’s snowing, and you’ve got the thing in your lap with your hand around it, and you’ve hardly ever had a nicer morning in this country.',
          'The next day you go up at five with your drum.',
          'flight: You came back! I’ve got toast, do you want..',
          'player: You run like a cow giving birth!',
          'She laughs. She thinks that it’s a joke. You have to say it four more times.',
        ] },
        { text: '“Would you like to be the greatest in the world?”', do: { rivalry: { flight: 12 }, bond: { flight: -8 }, m: { heresy: -4 }, flags: { fl_14: 'broken' }, fn: addDrive(4, 'flight') }, then: [
          'flight: At what?',
          'player: At running!',
          'flight: I mean, yes? Obviously. Who wouldn’t?',
          'player: Would you let somebody hurt you for it?',
          'flight: How much?',
          'She’s treating it like a math question. She scratches her ear with the file.',
          'flight: Some, I suppose. If it worked.',
          'So she’s said yes. You asked her, and you heard her say it. You put number fourteen down on the floor, and you step on it.',
          'flight: What the FUCK, Khan?!',
        ] },
      ] },
      stamp('fl_began'),
    ],
  },
  {
    id: 'khan.flight.o.log', trigger: 'turn', group: 'flight', priority: 44, when: all(SWORN, NEAR, { notFlag: 'sore_flight' }, { seen: 'khan.flight.o.first' }, pushed(2)),
    title: 'THE NAIL BY THE DOOR', sub: 'Flight’s workshop',
    beats: [
      'Flight’s in the shower, and you’ve come up to find out what she can’t bear.',
      SNEAK,
      'The drum only makes her cross. You need something better than that. You go through the drawers, and the letters from her father, and a box of baby teeth that turn out to be Flora’s.',
      'It’s on a nail by the door the entire time. It’s a notebook, with columns for the date, the name, the arrival, and the departure.',
      '~ 14 Jan. FLORA. 12:10 to 12:35. Lunch. Left her thermos.',
      '~ 15 Jan. None.',
      '~ 16 Jan. None.',
      '~ 17 Jan. KHAN. 05:00 to 05:40. Drum.',
      'She’s been writing down who comes to see her. It goes back to the spring that she moved in. It’s mostly “none,” and she’s ruled a line under each one with a ruler.',
      'You sit down on the second stool. You feel a bit sick, and you’re very happy. This is it. You’ve found it.',
      { choice: [
        { text: 'Take it with you.', eejee: 'byerley', words: ['Take it.', 'You need it.', 'Quickly.'], do: { rivalry: { flight: 6 }, fn: addStrain(5, 'flight') }, then: ['It’s up your sleeve when she comes in, with a towel around her head.', 'flight: Did you move something?', 'player: No!', 'She looks at the nail. She looks under the bed, and behind the lathe, and in the trash. You sit there and watch, with the corner of it digging into your elbow.', 'She finds it on Thursday, in the lost and found, with a goat drawn on the cover.'] },
        { text: 'Hang it up again. You know now.', do: { m: { heresy: -2 } }, then: ['When she comes back you’re on the stool with your hands on your knees.', 'flight: What? What are you smiling at?', 'She looks at the clock, and she goes to the book, and she writes you down.'] },
        { text: 'Write something kind in it.', do: { bond: { flight: 3 }, m: { heresy: 6 } }, then: ['You write “KHAN. She’s working so hard.” It looks nice there.', 'Then you hear the shower stop, and you tear the page out, and put it in your mouth.'] },
      ] },
      { do: { flags: { sore_flight: true } }, silent: true },
    ],
  },
  {
    id: 'khan.flight.o.leaflet', trigger: 'turn', group: 'flight', priority: 45, when: all(SWORN, NEAR, pushed(3), { rivalry: 'flight', lt: 55 }, { notSeen: 'khan.break.flight' }),
    title: 'A LEAFLET', sub: 'Agnes Flight',
    beats: [
      'Flight has asked you to come to the river on Sunday, like nothing’s happened.',
      'player: I’ve been trying to break your spirit!',
      'flight: Yes. I’ve been reading about that.',
      'She’s got a leaflet from the infirmary. It’s called “When Someone You Love Is Unkind,” and there’s a drawing of a sad teapot on the front.',
      'flight: It says that you’re probably under a lot of stress. It says I shouldn’t take it personally, and that I should keep inviting you to things. So. The river. It’s at two. You’ll need boots.',
      'Her hands are shaking. She’s practiced this.',
      { choice: [
        { text: 'Say you’ll come, and don’t.', do: { rivalry: { flight: 10 }, bond: { flight: -8 }, fn: addStrain(8, 'flight') }, then: ['It rains on Sunday. You can see her from the bridge. She’s brought two raincoats.', 'She stands there with one of them on and the other one over her arm until ten past five. Then she tries to do it by herself. She holds the wire in her teeth, and the wing takes off without her, and lies down in the river.', 'You had a sandwich with you. You couldn’t finish it.'] },
        { text: '“I’m not unwell. I can’t stand you!”', do: { rivalry: { flight: 7 }, bond: { flight: -3 }, fn: addStrain(4, 'flight') }, then: ['flight: It says that you’d say that. It’s on page three.', 'She shows you page three. You take the leaflet out of her hand, and you eat it.', 'flight: You.. that’s laminated!', 'It is. It takes you nearly ten minutes, and she stands there for all of it.'] },
        { text: 'Go to the river.', do: { rivalry: { flight: -10 }, bond: { flight: 8 }, m: { heresy: 8, stress: -10 }, fn: addStrain(-14, 'flight') }, then: ['You hold the wire. It’s sunny. She talks the entire time, and she’s brought two kinds of rice ball, and she tells you that the leaflet was thirty yen and completely worth it.', 'You’ve got to start all over again on Monday. She’s waiting for you with a cup of tea.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.graph', trigger: 'turn', group: 'flight', priority: 38, when: all(SWORN, NEAR, pushed(6), { notSeen: 'khan.break.flight' }),
    title: 'A PROPOSAL', sub: '16:00 to 16:30',
    beats: [
      { if: DORM, then: ['Flight has booked a meeting room, and she’s put out two glasses of water.'], else: ['They won’t let you into the academy, so Flight has booked a karaoke room, and she’s put out two glasses of water.'] },
      'flight: Thank you for coming. I’ve prepared a.. sit down. You can sit. I’ve prepared a presentation.',
      'It’s a graph. One line’s how loud you’ve been, in decibels, and the other one’s her time over two thousand meters. As the first one goes up, the second one comes down.',
      'flight: This bit’s when you had a cold. I got slower.',
      'player: You see?!',
      'flight: Yes. I see it. I made it. I’m not an idiot, Khan, I know that it works.',
      'She’s got a pointer, and the end of it’s rattling against the wall.',
      'flight: So I’d like to propose a schedule. You do it on Tuesdays and Fridays. You can do all of it. You can do the Tachyon one. I’ve put it in, there, under T. And then on Sundays you come up like you used to, and you’re only my cousin, and you don’t do it.',
      'She turns over the page. There’s a line at the bottom, with a little cross where you’re supposed to sign.',
      { choice: [
        { text: 'Sign it.', do: { bond: { flight: 10 }, rivalry: { flight: -6 }, m: { heresy: 8 }, flags: { fl_graph: 'agreed' }, fn: addStrain(-14, 'flight') }, then: ['You sign it. You put a goat next to it, so that she’ll know it’s really you.', 'flight: Thank you for your cooperation. Fuck. I mean thanks. Thank you.', 'She drinks both of the glasses of water, one after the other, and she has to hold on to the table.'] },
        { text: '“It won’t work if you know I don’t mean it.”', do: { rivalry: { flight: 10 }, bond: { flight: -5 }, m: { heresy: -4 }, flags: { fl_graph: 'refused' }, fn: addStrain(8, 'flight') }, then: ['You can see her thinking about that. She’s so quick, usually.', 'flight: Do you mean it?', 'player: Yes!', 'flight: Even the one about.. all of them?', 'player: Every single one!', 'She takes the graph down off the wall. She folds it in half along the axis, and in half again, and then she can’t find anywhere to put it.', 'flight: Okay. The room’s ours until half past, if you want to use it for something.'] },
        { text: 'Sign it. Bring the drum on Sunday.', eejee: 'darley', words: ['She’ll never forget it.', 'Sunday.', 'Go on.'], do: { rivalry: { flight: 16 }, bond: { flight: -12 }, flags: { fl_graph: 'refused' }, add: { cruelties: 1 }, fn: addStrain(16, 'flight') }, then: ['On Sunday she’s made tea. She’s used the good beaker. The schedule’s up on the wall next to Air Shakur, with your name on it and the goat.', 'You let her pour. You let her sit down. Then you take the drum out from under your coat.', 'flight: It’s Sunday.', 'player: I know!', 'She doesn’t even put her hands over her ears. She only keeps looking at the piece of paper.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.flora', trigger: 'turn', group: 'flight', priority: 37, when: all(SWORN, NEAR, FLORA_HERE, pushed(5), { any: [STRAIN({ gte: 40 }), HATE(45)] }),
    title: 'MANDARINS', sub: 'Agnes Flora',
    beats: [
      'Flora’s brought you a bag of mandarins, and she wants you to stop.',
      'flora: Hi! Sorry! Is it a bad time? It’s only.. um. It’s about Flight.',
      'player: She’s running beautifully!',
      'flora: She’s lost five kilos, Khan. She only had fifty-one.',
      'She’s got soil on her sleeves. She’s come straight from the greenhouse, and she’s run, and she’s holding the bag in front of her with both arms.',
      'flora: She won’t tell me what’s going on. She says that it’s “a training matter.” And yesterday I brought her lunch, and she thanked me, and then she asked me if I count the minutes when I’m up there. Why would she ask me that?',
      { if: did('truth'), then: ['You know why.'], else: ['You don’t know. She’s come up with that one by herself.'] },
      'flora: I always thought that you were lonely. I thought, well, she’s loud, but she’s far from home, and she’s lonely. So I’d do two lunches.',
      { choice: [
        { text: '“She’ll be the greatest in the world!”', do: { bond: { flora: -14 }, m: { heresy: -4 }, rivalry: { flora: 8 } }, then: ['flora: And then what?', 'player: What do you mean?', 'flora: When she’s the greatest in the world. What happens to her after that?', 'You’ve never thought about it. You tell her that then she’ll be the greatest in the world.', 'Flora nods, and she’s crying, and she takes a leaf off one of the mandarins.', 'flora: I’m going to try really hard to forgive you. I don’t think that I’ll be able to. I just wanted you to know I’m trying.', 'She leaves you the bag. They’re sweet, and there are nine of them.'] },
        { text: '“I’ll stop.”', do: { bond: { flora: -4, flight: -2 }, m: { heresy: 3 }, flags: { fl_floraLie: true } }, then: ['flora: Oh, thank goodness! I told her! I said, she’d stop if somebody just asked her!', 'She hugs you. She smells of tomato leaves. She cries down the back of your collar for a while, and she calls you a good girl.', { if: DORM, then: ['You’re at Flight’s door at five the next morning, the same as always. You do put the mandarins down first.'], else: ['You’re at the gates with your drum at five the next morning, the same as always. You do put the mandarins down first.'] }] },
        { text: 'Promise her a month.', hint: 'She rests', do: { bond: { flora: 5, flight: 4 }, rivalry: { flight: -8 }, m: { heresy: 9 }, fn: addStrain(-28, 'flight') }, then: ['flora: A month? Only a month?', 'player: It’s all that I’ve got!', 'She takes it. She writes the date on her hand, so that she’ll know when it runs out.', { if: ROOM214, then: ['You keep it, too. Flight puts on two kilos. On the last night you lie in bed and listen to her laughing at the radio, right up through two floors.'], else: ['You keep it, too. Flight puts on two kilos. On the last night you stand under her window and listen to her laughing at the radio.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.plank', trigger: 'turn', group: 'flight', priority: 40, when: all(SWORN, NEAR, HATE(60), pushed(5)),
    title: 'SPRUCE', sub: 'Agnes Flight',
    beats: [
      'Flight has hit you in the face with a plank.',
      'You were telling her about Tachyon, and now you’re looking at the sky. It’s spruce. You can smell it. One of your eyes is full of something warm.',
      'flight: Get up! Get UP! Say it again, I’ll take your fucking head off!',
      'She’s never sounded like that. There’s no “I shall” in it, and no numbers. You’ve been waiting to hear that voice for so long.',
      'Then she sees the end of the plank, and there’s a nail in it.',
      'flight: Oh, fuck. There was a.. I didn’t see. Khan? I didn’t know that was in there. Can you see out of it? Khan!',
      'It’s gone in through your eyebrow. It’s missed the eye by about the width of a rice grain.',
      { choice: [
        { text: '“Don’t you dare say sorry! Hit me again!”', do: { rivalry: { flight: 12 }, bond: { flight: -6 }, m: { energy: -8, heresy: -4 } }, then: ['flight: You’re sick. There’s something actually wrong with you.', 'player: Again!', 'She drops it. She backs away from you, and then she turns around and runs, and you lie there in the grass with your ear against the ground, and you listen to her go around.', 'You’ve never heard her hit the turf like that. You’d let her do the other eye for it.'] },
        { text: 'Let her clean it.', do: { bond: { flight: 5 }, rivalry: { flight: -5 }, m: { heresy: 4, energy: -4 } }, then: ['She finds a tap, and she sits you down on the curb next to it. She holds the rag with both hands, because one hand won’t stay still.', 'flight: Why won’t you just stop?', (ctx) => [`player: You’re ${ORDINAL(rankOf(ctx))} in the world.`], 'flight: I know what I am.', 'player: You weren’t in January.', 'The water’s running pink across the concrete, and she’s looking at it.', 'flight: No. I wasn’t.', 'She puts a butterfly stitch on it. She does it very neatly.'] },
        { text: 'Tell everyone that you fell.', do: { bond: { flight: 3 }, m: { standing: 2 }, add: { trouble: -5 } }, then: ['The nurse looks at the hole, and she looks at you.', 'nurse: You fell on a nail.', 'player: With great force!', 'Flight’s in the doorway behind her. She opens her mouth twice. She’d never tell a lie to a nurse, and she lets you tell it, and she doesn’t look at you for a week.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.lathe', trigger: 'turn', group: 'flight', priority: 39, when: all(SWORN, NEAR, WINGS, after(2003, 10), pushed(9), STRAIN({ gte: 35 })),
    title: 'NINE THOUSAND YEN', sub: 'Dormitory B',
    beats: [
      { if: DORM, then: ['There’s a man on the stairs with Flight’s lathe on a trolley.'], else: ['There’s a man at the back gate of the academy with Flight’s lathe on a trolley.'] },
      'He’s from the junk market. She’s letting him have it for nine thousand yen. She saved up for that thing for two years, and she used to say good night to it.',
      'The wings have already gone. You’ve been up there. You could see the floor. You’d never seen it before, it’s green.',
      'flight: I need the space. I’m getting a treadmill.',
      'player: You’ve sold it?',
      'flight: It was four hours a day. I worked it out. That’s a hundred and twenty hours a month that I could’ve been running, and I was making toys. You were right.',
      'She isn’t saying it to hurt you. She means it. It’s what you’ve been shouting through her door for months, and now she’s saying it to you in her own voice, and holding the door open for the trolley.',
      { choice: [
        { text: 'Help him carry it down.', eejee: 'byerley', words: ['It’s for the best.', 'Lift.', 'She’s ready.'], do: { flags: { fl_lathe: 'gone' }, bond: { flight: -3 }, fn: (ctx) => { addDrive(12, 'flight')(ctx); addStrain(6, 'flight')(ctx); } }, then: ['It weighs three hundred kilos, and it takes the two of you half an hour to get it into the van. Flight walks ahead and tells you where the steps are.', 'When it’s in she tells him to keep it oiled. She pats it on the side, and she says “bye” to it, and she hears herself and goes red.', 'Then she looks at her watch, and goes and runs.'] },
        { text: 'Follow him, and buy it back.', req: { money: { gte: 25000 } }, hint: '¥25,000', do: { flags: { fl_lathe: 'kept' }, m: { money: -25000, heresy: 6 }, fn: addDrive(6, 'flight') }, then: ['You catch him at the gate. He wants twenty-five thousand for it. You call him a thief, and you pay him.', 'It’s in the hangar now, under a tarp, and she never goes there anymore. You don’t know how it works. You go in every couple of weeks and put oil on all the parts that look like they’d want it.'] },
        { text: '“Leave it! She’ll want it again!”', do: { flags: { fl_lathe: 'left' }, bond: { flight: 3 }, m: { heresy: 5 }, fn: addStrain(-6, 'flight') }, then: ['flight: I won’t.', 'player: Then leave it for ME!', 'flight: What would you do with a lathe?', 'You can’t think of a single thing. The man gets tired of waiting, and he puts it down right where he is, and he goes home without his nine thousand yen’s worth.', 'It’s too heavy for anyone to move. It’s still there. People leave their umbrellas on it.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.tsukuba', trigger: 'turn', group: 'flight', priority: 46, when: all(SWORN, NEAR, between([2003, 20], [2004, 5]), { notSeen: 'khan.break.flight' }),
    title: 'AGNES, DORMITORY B', sub: 'The mail',
    beats: [
      { if: DORM, then: ['There’s a letter for Flight in your pigeonhole. The post office has mixed the two of you up again.'], else: ['The academy still sends on your mail, and there’s a letter for Flight in with it. They’ve always mixed the two of you up.'] },
      'It’s from the aerospace institute in Tsukuba. You take it home, and you open it over the kettle.',
      '~ “We have now read your paper on flutter in light wings. We regret very much that we did not write to you sooner.”',
      'They turned her down when she was fourteen. Now they want her to come in April. They’ve got a wind tunnel that you can stand up inside. There’s a room for her, with a desk, and there are eleven others, and they’re all about her age.',
      { if: { flag: 'fl_lathe' }, then: ['She hasn’t got a lathe anymore. She hasn’t opened a book on wings in months.'], else: ['She’ll be at her bench right now, sanding something, with the radio on.'] },
      (ctx) => [`She’s ${ORDINAL(rankOf(ctx))} in the world. If she goes, then she’ll never run again.`],
      { choice: [
        { text: 'Burn it.', eejee: 'darley', words: ['She was made to run.', 'Burn it.', 'She’d go.'], do: { m: { heresy: -3 }, flags: { fl_letter: 'burned' } }, then: ['It’s good thick paper, and it takes its time.', 'You write back to them the same night. You know her handwriting well enough by now. “Miss Agnes thanks you, and regrets.”', 'Flight comes by to borrow some tape. She sniffs, and asks what’s burning.'] },
        { text: 'Hide it until she’s won.', do: { m: { heresy: 4 }, flags: { fl_letter: 'hid' } }, then: ['You put it behind the Third Goddess. She can have it when she’s first in the world. You’ll give it to her yourself. You’ll make a cake!', 'They’ll still want her by then. You’re nearly sure of it. You write and tell them that she’s thinking.'] },
        { text: 'Give it to her.', do: { bond: { flight: 8 }, m: { heresy: 6 }, flags: { fl_letter: 'gave' }, fn: addDrive(6, 'flight') }, then: [
          'She reads it in the doorway. She gets to the end, and goes back to the top. Then she reads it out loud to you, because you haven’t gone away.',
          'flight: “We regret very much that we did not write to you sooner.” They READ it. They’ve put a page number! Somebody read page sixty-one!',
          'She sits down on the floor. She’s laughing, and she’s got her hand on top of her head like it might come off.',
          'player: Will you go?',
          'flight: In April? I can’t in April. I’ve got the Tennō Shō.',
          'It’s out of her mouth straight away. You see her hear it.',
          (ctx) => [`flight: I’m ${ORDINAL(rankOf(ctx))}, Khan. You can’t just walk off when you’re ${ORDINAL(rankOf(ctx))}.`],
          'You didn’t even have to say it. She folds the letter up very small, and she puts it in her shoe.',
        ] },
      ] },
      stamp('fl_letterAt'),
    ],
  },
  {
    id: 'khan.flight.o.regret', trigger: 'turn', group: 'flight', priority: 47, when: all(SWORN, NEAR, { flag: 'fl_letter', in: ['burned', 'hid'] }, since('fl_letterAt', 9), { chance: 0.35 }),
    title: 'PAGE SIXTY-ONE', sub: 'Agnes Flight',
    beats: [
      { if: { flag: 'fl_letter', eq: 'hid' }, then: [
        'Flight’s in your room with the letter in her hand.',
        'flight: I came to borrow tape. I moved one of your statues. I was going to put it back.',
        'It smells of incense. She’s read it. She’s got the envelope as well, and she’s looking at the date on the stamp.',
        'flight: You wrote to them. You told them that I was thinking.',
        'player: I was going to give it to you!',
        'flight: When?',
        'player: When you’d won!',
      ], else: [
        'Flight rang up Tsukuba to ask them about a bearing.',
        'flight: The woman knew my name. She said that she was sorry I’d turned them down.',
        'She’s standing very straight, with her arms at her sides.',
        'flight: I said there must be some mistake. So she went and got it. She read it out to me on the phone. “Miss Agnes thanks you, and regrets.” And I thought, well, that’s funny, I’d never say “regrets.”',
        'player: Flight–',
        'flight: She said that it was my handwriting.',
      ] },
      'You’ve got everything ready. You’ve got her times, and what the goddesses said, and you’ve thought for months about how you’d put it.',
      'flight: I would’ve been so happy.',
      { choice: [
        { text: '“Look where you are now!”', do: { rivalry: { flight: 20 }, bond: { flight: -18 }, m: { heresy: -4 }, fn: (ctx) => { addStrain(12, 'flight')(ctx); addDrive(8, 'flight')(ctx); } }, then: [(ctx) => [`player: You’re ${ORDINAL(rankOf(ctx))} in the world! Would they have done that for you? In a room, with a DESK?`], 'She thinks about it. She still does that. You say something vile to her, and she still stops to see if it’s correct.', 'flight: No. They wouldn’t have.', 'She spits in your face. She’s never done it before, and most of it goes on her own chin.'] },
        { text: '“I’m sorry.”', do: { rivalry: { flight: 6 }, bond: { flight: -8 }, m: { heresy: 10 }, fn: addStrain(4, 'flight') }, then: ['flight: Are you?', 'player: Yes.', 'flight: Would you do it again?', 'You ought to say no. She’s waiting, and she’s got her chin up.', 'player: Yes.', 'flight: Okay. Thank you for being honest.', 'She shakes your hand. She does that when she can’t think what else to do. Then she goes down to the track, and it’s dark, and she hasn’t got her coat.'] },
      ] },
      { do: { flags: { fl_letterOut: true } }, silent: true },
    ],
  },
  {
    id: 'khan.flight.o.camp', trigger: 'turn', group: 'flight', priority: 30, when: all(HARD, NEAR, { calYear: { lte: 2004 } }, { month: 8 }),
    title: 'SALT', sub: 'Summer camp',
    beats: [
      { if: OUTSIDE, then: ['They didn’t invite you to summer camp. You took the train.'] },
      'At summer camp everybody’s in the sea but Flight, who’s running up and down the beach in a weighted vest.',
      'She’s got a towel over her neck where the skin’s come off. You’ve told her that the sea’s for people who win.',
      'A first-year comes out of the water with half a watermelon and holds it out to her as she goes past. Flight looks at it. Then she looks at you, up on the dune with your drum.',
      'flight: No, thank you. I’m working.',
      { choice: [
        { text: 'Beat the time for her.', do: { rivalry: { flight: 5 }, m: { energy: -4 }, fn: (ctx) => { addDrive(5, 'flight')(ctx); addStrain(6, 'flight')(ctx); } }, then: ['You drum until the sun’s down. She does forty lengths. The watermelon’s still on the sand where the girl put it, and there are ants in it.'] },
        { text: 'Look the other way for a minute.', do: { bond: { flight: 3 }, m: { heresy: 4, stress: -4 }, fn: addStrain(-10, 'flight') }, then: ['You turn around and study the parking lot. You study it for a really long time.', 'When you look again there’s nothing left but the rind, and she’s back at the far end, running. She’s got juice all down the vest.'] },
      ] },
    ],
  },
  // ── what she wins ──
  {
    id: 'khan.flight.o.g1', trigger: 'turn', group: 'flRank', priority: 45, when: all(SWORN, { flag: 'oathG1', gte: 1 }),
    title: 'HER FIRST', card: true, sub: 'Agnes Flight',
    beats: [
      { if: STEPPE, then: [
        'You hear it on the radio in Mörön, in Russian, with a man behind you buying onions.',
        'Agnes Flight has won a G1. You scream so loud that he drops them.',
      ], else: [
        'Flight’s won the {flag:oathLastRace}, and she’s not smiling.',
        'She’s pulled up in front of the stands with her hands on her knees. There’s a wreath coming toward her, and a man with a microphone. She’s got her goggles pushed up, and she’s looking along the rows, one face at a time.',
        'She finds you. Her chest’s going in and out. She points at you with her entire arm.',
        'flight: THERE! ARE YOU HAPPY?! IS THAT ENOUGH FOR YOU?!',
        'It goes out over the loudspeakers, all of it, to eighty thousand people.',
      ] },
      'You’ve waited for this since you were six. You did it. Without you she’d still be filing hinges.',
      { choice: [
        { text: '“No!”', eejee: 'byerley', words: ['It isn’t enough.', 'Not yet.', 'Once isn’t anything.'], do: { rivalry: { flight: 9 }, m: { heresy: -4 }, fn: (ctx) => { addDrive(10, 'flight')(ctx); addStrain(6, 'flight')(ctx); } }, then: [{ if: STEPPE, then: ['You put it in a telegram. They charge by the word, and it’s only the one.', 'She frames it. Flora tells you that. She’s hung it over her bed.'], else: ['You put your hands around your mouth, and you bellow it.', 'She laughs. It’s an awful sound. She lets the man put the wreath on her, and she tells the microphone that the ground was a bit soft, and it’s only when she turns around that you can see she’s wet herself.', 'They wrap a towel around her waist. She did it somewhere in the last two hundred. She didn’t stop for it.'] }] },
        { text: 'Tell her that she was magnificent.', do: { bond: { flight: 7 }, rivalry: { flight: -5 }, m: { heresy: 7 }, fn: addStrain(-8, 'flight') }, then: [{ if: STEPPE, then: ['You ring her from the post office. It takes them an hour to get a line.', 'player: You were magnificent!', 'flight: Who is this?', 'You don’t know what to say to that. You hang up.'], else: ['player: YOU WERE MAGNIFICENT!', 'It isn’t what she was ready for. Her arm comes down. She looks at you as though you’ve hit her with something, and she can’t find where.', 'flight: Don’t. Don’t you dare. You can’t just.. you don’t get to do BOTH!'] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.r30', trigger: 'turn', group: 'flRank', priority: 33, when: all(SWORN, RANK(30)),
    title: 'THIRTY', sub: 'Agnes Flight',
    beats: [
      { if: DORM, then: [
        (ctx) => [`Flight’s come to your door on her own. She’s ${ORDINAL(rankOf(ctx))} in the world, and she’s got the page with her.`],
        'flight: I’m not talking to you. I just want you to look at that.',
        'player: I’ve seen it!',
        'flight: Well, look at it again! That’s me! That’s my name, and it’s in the big type!',
        'She’s bouncing on her toes. She’s got nobody else to show it to at eleven at night, and it’s made her forget that she hates you.',
      ], else: [{ if: STEPPE, then: [
        (ctx) => [`There’s a page of newspaper in the mail from Flight. She’s ${ORDINAL(rankOf(ctx))} in the world.`],
        'She hasn’t put a letter in with it. She’s drawn a box around her own name in red pencil, and then she’s gone around it again, so hard that it’s torn the paper.',
      ], else: [
        (ctx) => [`Flight’s pushed a page of newspaper under the church door. She’s ${ORDINAL(rankOf(ctx))} in the world.`],
        'She didn’t knock. She’s drawn a box around her own name in red pencil, and then she’s gone around it again, so hard that it’s torn the paper.',
      ] }] },
      { choice: [
        { text: '“And how many are still better than you?”', do: { rivalry: { flight: 7 }, bond: { flight: -4 }, m: { heresy: -2 }, fn: addStrain(6, 'flight') }, then: [{ if: DORM, then: ['She stops bouncing.', 'flight: You could’ve just said well done. It would’ve been free.', 'player: Then you’d have stayed where you are!', 'She folds the page up. You can hear her on the stairs, and then you can hear her go down them instead of up, and the door to the track.'], else: [{ if: STEPPE, then: ['You write it across the top and send it back. It costs four hundred togrog.'], else: ['You write it across the top, and you take it back to her. She reads it through the bars of the gate.', 'flight: You could’ve just said well done. It would’ve been free.', 'player: Then you’d have stayed where you are!', 'She folds the page up, and she goes back to the track. You can hear her from the road until it’s dark.'] }] }] },
        { text: 'Put it up on the wall.', do: { bond: { flight: 7 }, rivalry: { flight: -4 }, m: { heresy: 5 }, fn: addStrain(-6, 'flight') }, then: [{ if: DORM, then: ['You put it up over your altar, between the First and the Second. You use the good tape.', 'flight: That’s a bit crooked.', 'You straighten it. She stands there next to you with her arms crossed, looking at it, and your shoulders are touching.', 'flight: You’re still a complete fucking bitch.', 'player: Yes!'], else: [{ if: STEPPE, then: ['Emee puts it up behind the stove, next to the calendar. She asks which one’s Flight, and you show her.', 'emee: She’s too thin.'], else: ['You put it up on the church wall, over your cushion. You use the good tape.', 'The priestess comes to look. She asks which one’s Flight, and you show her.', 'priestess: She’s too thin. Is she eating?', 'player: She’s winning!'] }] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.r10', trigger: 'turn', group: 'flRank', priority: 34, when: all(HARD, RANK(10)),
    title: 'THE SECRET', sub: 'A press room',
    beats: [
      (ctx) => [`Flight’s ${ORDINAL(rankOf(ctx))} in the world, and there’s a room full of people who want to know how she did it.`],
      { if: STEPPE, then: ['It’s in a magazine that Hisame-sama’s sent you. You read it by the stove.'], else: ['You’re at the back, behind the cameras, with your hood up.'] },
      '~ “Miss Agnes! Two years ago hardly anyone outside of Japan had heard of you. What’s your secret?”',
      'flight: My cousin hates me.',
      'They laugh. She waits for them to finish.',
      'flight: She comes to my door at five every morning and tells me that I’m worthless. I’ve kept a record. I can give you copies.',
      '~ “Haha! And what would you like to say to her?”',
      { if: STEPPE, then: ['It says that Miss Agnes took some time to consider the question.'], else: ['Flight looks at the microphones. She’s got so thin that her collar’s standing away from her neck.'] },
      'flight: That it’s working.',
      { choice: [
        { text: 'You’re so proud of her.', do: { m: { heresy: -4, stress: -4, renown: 80 }, rivalry: { flight: 3 } }, then: ['By the evening it’s in all the papers. They think that it’s lovely. One of them’s got a drawing of the two of you with boxing gloves on.', 'A woman stops you on the street and asks if you’re the cousin. She’s got a daughter who swims.'] },
        { text: 'You didn’t know she’d kept a record.', do: { m: { heresy: 5, stress: 4 }, add: { trouble: 4 } }, then: ['You think about the notebook. You wonder what she puts under “remarks.”', 'You could ask her. She’d show you. She’s never minded showing anyone her numbers.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.r5', trigger: 'turn', group: 'flRank', priority: 35, when: all(SWORN, NEAR, RANK(5)),
    title: 'THE WASHROOM', sub: 'The racecourse in Fuchū, after dark',
    beats: [
      'Flight washes at the racecourse, under the stands, when they’ve all gone home. You come in at ten to twelve, and she’s on a stool at the long sink in her running things, with her back to you.',
      'You haven’t really looked at her for a while. You look at her every day, but it’s mostly her feet.',
      'You can count her ribs through the vest. There’s a strip along each shoulder where the weights have rubbed it raw, and it’s healed, and been rubbed off again. She’s got no nails on her big toes. There’s tape on her left shin, and at the edges of the tape it’s green.',
      { if: { notFlag: 'fl_lathe' }, then: ['She’s still got glue on her thumbs.'], else: ['There isn’t any glue on her hands. You look for it.'] },
      'She’s trying to wash her hair, and she can’t get her arms up that high.',
      (ctx) => [`She’s ${ORDINAL(rankOf(ctx))} in the world. Every mark on her comes from something that you told her to do.`],
      { choice: [
        { text: 'Wash her hair for her.', do: { bond: { flight: 6 }, rivalry: { flight: -4 }, m: { heresy: 8, stress: 4 }, fn: addStrain(-10, 'flight') }, then: ['She sees who it is in the mirror. She doesn’t say anything, and you don’t either. You do it with your fingertips, really slowly, and a lot of it comes out in your hands.', 'You rinse it with the little bucket. You keep your palm on her forehead, so that it won’t get in her eyes.', 'flight: Is it Tuesday tomorrow?', 'player: Yes.', 'flight: Okay.'] },
        { text: 'Tell her what’s still wrong with her stride.', eejee: 'byerley', words: ['Four to go.', 'She’s so close.', 'Don’t go soft.'], do: { rivalry: { flight: 7 }, bond: { flight: -4 }, fn: (ctx) => { addDrive(8, 'flight')(ctx); addStrain(9, 'flight')(ctx); } }, then: ['player: You’re dropping the left arm because of your shoulder! You’ve lost a tenth a furlong!', 'flight: I know. It doesn’t go up anymore.', 'player: Then make it go up!', 'She tries it, there on the stool, with soap in her eyes. She gets it as far as her ear, and she’s gone gray, and she holds it there and counts.'] },
        { text: 'Go home before she sees you.', do: { m: { heresy: 5, stress: 8 } }, then: ['You back out, and you shut the door so slowly that it doesn’t click. The night guard asks if you’ve lost something.', 'You say no. You walk all the way back along the river, and you’re singing the Second Hymn at the top of your lungs, and you can’t remember how the third verse goes.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.why', trigger: 'turn', group: 'flRank', priority: 46, when: all(SWORN, RANK(4)),
    title: 'WHY ME?', sub: 'Agnes Flight',
    beats: [
      { if: STEPPE, then: ['The phone in the post office is for you. It’s Flight. She’s ringing from the station in Fuchū, and you can hear the trains.'], else: ['Flight’s sitting on the starting gate when you get to the track. It’s not even five. She must have climbed up there in the dark.'] },
      (ctx) => [`flight: I’m ${ORDINAL(rankOf(ctx))}. In the world. I did the math, and there’s about three thousand girls who race at my level, and I’m ${ORDINAL(rankOf(ctx))}.`],
      'player: Yes!',
      'flight: So I’ve got a question, and I’d like a proper answer. Why me?',
      'You could’ve had anyone. You had them all in front of you, and they’d all have done.',
      'flight: You could have picked Flora, or Eureka. I was happy. I was up there with my.. I wasn’t even bothering anyone. Why did you pick me?',
      { choice: [
        { text: '“Because you’re the best of us.”', do: { bond: { flight: 5 }, rivalry: { flight: -3 }, m: { heresy: 3 }, fn: addDrive(6, 'flight') }, then: ['flight: That’s it?', 'player: Yes.', 'flight: You could’ve just told me. You could have told me that on a Thursday, with a cup of tea.', 'player: Would you have run for it?', 'She has to think about it for a long time.', 'flight: No.'] },
        { text: '“Because you would let me in.”', do: { bond: { flight: 2 }, rivalry: { flight: 6 }, m: { heresy: 8, stress: 6 }, fn: addStrain(6, 'flight') }, then: ['You hadn’t known that until you said it. The others would’ve locked their doors after a month.', 'flight: Oh.', 'She breathes in and out a couple of times.', 'flight: Yes. That makes sense. I did keep doing that.'] },
        { text: '“The goddesses picked you.”', do: { rivalry: { flight: 4 }, m: { heresy: -6 } }, then: ['flight: Did they say why?', 'player: They don’t have to!', 'flight: No. I suppose they wouldn’t.', 'She’s rubbing her knee. She doesn’t know she’s doing it.', 'flight: Tell them that I’d have liked to be asked.'] },
      ] },
    ],
  },
  // ── the ones above her ──
  {
    id: 'khan.flight.star.providence', trigger: 'turn', group: 'star', priority: 48, when: all(SWORN, { flag: 'beat_providence', gte: 1 }),
    title: 'STRIKE PROVIDENCE', sub: 'The first of the five',
    beats: [
      'Flight has finished in front of Strike Providence, and she’s checking whether it was a mistake.',
      { if: NEAR, then: [
        'flight: She was fourth on the bend, so she must have been carrying something. A knee. Was it the knee? You can’t just BEAT Strike Providence.',
        'player: You did!',
        'flight: I know! I was there! I went past her, and I looked, and she looked so surprised. I nearly said excuse me.',
      ], else: [
        'She’s written to you. She’s never done that first.',
        '~ “i went past her at the 200. she looked so surprised. i nearly said excuse me. i thought that you should know because it’s your fault”',
      ] },
      'There are five of them up there that people talk about. That’s one.',
      { choice: [
        { text: '“That was the worst of them. Four more!”', do: { rivalry: { flight: 5 }, fn: addDrive(8, 'flight') }, then: ['It’s gone from her face in about a second. You’d thought that she’d get to keep it a bit longer.', { if: NEAR, then: ['flight: Four more. Right. Who’s next?'], else: ['Her next letter’s just four names, with a box beside each one for a tick.'] }] },
        { text: 'Let her have tonight.', do: { bond: { flight: 5 }, m: { heresy: 4 }, fn: addStrain(-8, 'flight') }, then: [{ if: NEAR, then: ['You don’t say a word about it. You go past under her window at ten, and she’s telling the radio. She does all the voices.'], else: ['You don’t answer it. You read it to the goats.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.star.opera', trigger: 'turn', group: 'star', priority: 48, when: all(SWORN, { flag: 'beat_opera', gte: 1 }),
    title: 'T.M. OPERA O', sub: 'Flowers',
    beats: [
      'T.M. Opera O lost to Flight, and she’s sent her sixty roses.',
      { if: NEAR, then: [
        'They’ve come in a van. There’s a card with a gold edge, as big as a tray. It calls her a “worthy star” and invites her to dinner, and there’s a line of music at the bottom.',
        'flight: What am I supposed to do with these? They’re already dying. Who sends you something that’s already dying?',
        'She’s put them in the fuel can, the bucket, and both of her rain boots. She keeps going back to the card.',
        'flight: It says “dinner.” Do you think she’s serious? I’d have to get a dress. What would I even.. I could tell her about the, um. She might like the wind tunnel.',
      ], else: [
        'Flora’s written to tell you. There was a card, with an invitation to dinner. Flight’s been asking people what you’re supposed to talk about.',
      ] },
      { choice: [
        { text: '“She pities you. She’s sending you flowers like a sick aunt!”', do: { rivalry: { flight: 9 }, bond: { flight: -6 }, m: { heresy: -2 }, fn: (ctx) => { addStrain(9, 'flight')(ctx); addDrive(5, 'flight')(ctx); } }, then: ['It isn’t true. Everybody knows that Opera O means it. She’d have worn a cape.', { if: NEAR, then: ['flight: Oh. Is that what it means, when it’s roses?', 'player: Yes!', 'flight: I didn’t know that. I nearly said yes.', 'She takes them down to the garbage in four trips. She keeps the buckets.'], else: ['Flora says that Flight didn’t go. She told them that she had a prior engagement, and she sat upstairs with the light off until ten.'] }] },
        { text: '“Go. Wear the blue one.”', do: { bond: { flight: 8 }, rivalry: { flight: -4 }, m: { heresy: 6 }, fn: addStrain(-14, 'flight') }, then: [{ if: NEAR, then: ['She comes back at midnight with sauce on her front.', 'flight: She sang. In the RESTAURANT. And then I told her about flutter, and she cried. She said that it was the most tragic thing that she’d ever heard!', 'She’s so happy that she’s forgotten who she’s telling.'], else: ['She goes. You get a postcard of a lobster. “she cried about flutter.” That’s all that it says.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.star.manowar', trigger: 'turn', group: 'star', priority: 48, when: all(SWORN, { flag: 'beat_manowar', gte: 1 }),
    title: 'MAN O’ WAR', sub: 'Fifty stars',
    beats: [
      'Flight has beaten Man O’ War, and Man O’ War couldn’t be happier about it.',
      { if: NEAR, then: [
        'manowar: DUDE! You were so FAST! That was insane! We have to hang out!',
        'flight: We did hang out.',
        'manowar: We did?',
        'She did. It was for three weeks. She used to come up to the workshop on Thursdays, and she told Flight that she was the coolest person in Japan. Flight built her a glider in red, white and blue, and painted fifty stars on it with a toothpick the night before. That Thursday Man O’ War had got into bouldering.',
        'manowar: Oh, shit, the PLANE thing! You’re the plane girl! Do you still do that?',
      ], else: [
        'Flight’s written it all down for you, on graph paper, like the minutes of a meeting.',
        '~ “she said we have to hang out. i said we did. she said did we. then she said you’re the plane girl do you still do that”',
      ] },
      { if: { flag: 'fl_lathe' }, then: [{ if: NEAR, then: ['flight: No.'], else: ['~ “i said no”'] }], else: [{ if: NEAR, then: ['flight: Sometimes.'], else: ['~ “i said sometimes”'] }] },
      { choice: [
        { text: '“She won’t forget your name again.”', do: { rivalry: { flight: 2 }, bond: { flight: 4 }, fn: addDrive(8, 'flight') }, then: [{ if: NEAR, then: ['flight: She did, though. She forgot it just now. She called me Fright.', 'She watches Man O’ War go off across the lawn with six people around her.', 'flight: I used the wrong blue. It’s been bothering me for ages.'], else: ['What you get back is a paint chip. “it was the wrong blue”'] }] },
        { text: '“You see? They all forget you.”', eejee: 'darley', words: ['It’s true.', 'Tell her.', 'Use it.'], do: { rivalry: { flight: 9 }, bond: { flight: -6 }, fn: (ctx) => { addStrain(12, 'flight')(ctx); addDrive(6, 'flight')(ctx); } }, then: [{ if: NEAR, then: ['flight: You don’t.', 'player: What?', 'flight: You don’t forget. You’re here every single day.', 'She says it like something she’s only just worked out. She looks a bit ill.'], else: ['~ “you don’t”', 'It’s the entire letter. You turn it over, in case there’s more on the back.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.star.venus', trigger: 'turn', group: 'star', priority: 48, when: all(SWORN, { flag: 'beat_venus', gte: 1 }),
    title: 'VENUS PAQUES', sub: 'A cardigan',
    beats: [
      'Venus Paques came second to Flight, and she’s put her own cardigan around her.',
      { if: NEAR, then: [
        'You find them on a bench behind the weighing room. Venus is kneeling in front of her in the wet grass, and she’s rubbing Flight’s hands between hers.',
        'venus: You ’ave run so beautifully! But you are ice! When did you last eat, chérie?',
        'flight: Yesterday. No. What’s today?',
        'venus: Who takes care of you?',
        'Flight opens her mouth, and she sees you over Venus’s shoulder. Her hands come out of Venus’s hands.',
        'flight: No one. I’m fine. It’s a training matter.',
        'Venus turns around, and she looks at you. She’s the kindest woman in racing. You’ve never seen that face on her.',
      ], else: [
        'She’s written to you herself. It’s violet ink, and three pages, and she’s very polite. She’s never met you.',
        '~ “I held her hands, and they were so cold. I asked who takes care of her, and she said that her cousin does. Are you the cousin?”',
      ] },
      { choice: [
        { text: '“I take care of her.”', do: { bond: { flight: -3 }, rivalry: { flight: 6 }, m: { heresy: -4, standing: -1 }, fn: addDrive(6, 'flight') }, then: [{ if: NEAR, then: ['venus: No. You do not.', 'Flight’s already taken the cardigan off. She’s folded it, and she holds it out with both hands.', 'flight: Thank you for the loan.', 'You walk her to the bus. She’s shivering so hard that she bites her tongue.'], else: ['You put that on a postcard, and you send it to Longchamp. You sign your full name.', 'She doesn’t write again.'] }] },
        { text: 'Leave the two of them there.', do: { bond: { flight: 3 }, m: { heresy: 7 }, fn: addStrain(-16, 'flight') }, then: [{ if: NEAR, then: ['You go and stand by the bus. It’s an hour before Flight comes, and she’s got chocolate around her mouth, and she’s still wearing the cardigan.', 'flight: She said that I could keep it.', 'She wears it until it falls apart. She wears it under her tracksuit in July.'], else: ['You answer that you are, and that she likes chocolate, and that her feet are always cold as well.', 'A few weeks later Flora mentions a parcel. There were socks.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.star.konig', trigger: 'turn', group: 'star', priority: 50, when: all(SWORN, { flag: 'beat_konig', gte: 1 }),
    title: 'ZUGZWANG KÖNIG', sub: 'The last of the five',
    beats: [
      'Agnes Flight has beaten Zugzwang König.',
      'You have to say it out loud a few times. She’s your cousin. She once got her head stuck in a propeller guard, and there’s nobody left in the world that she can’t beat.',
      { if: NEAR, then: [
        'König’s waiting for you by the tunnel. She hasn’t got a hair out of place.',
        'konig: She is behind the stand. She has been sick on her shoes. I gave her a handkerchief.',
        'player: I’ll go to her.',
        'konig: In a moment. She ran a perfect race. She did not once look at me. She looked over her shoulder eleven times.',
        'player: She was looking for you.',
        'konig: I was in front of her.',
      ], else: [
        'There’s a card from König. It’s thick, and it’s got a crest on it, and she’s written it with a real pen.',
        '~ “She ran a perfect race. She did not once look at me. She looked over her shoulder eleven times, and there was no one behind her. I thought you would wish to know what you have made.”',
      ] },
      { choice: [
        { text: '“I made her a champion.”', do: { m: { heresy: -6, renown: 100 }, rivalry: { flight: 3 }, fn: addDrive(6, 'flight') }, then: [{ if: NEAR, then: ['konig: You did. I will have to train.', 'She bows to you. It’s about two centimeters. She’s never done it before, and you don’t like it as much as you thought you would.', 'You go around behind the stand. Flight’s sitting on an upturned crate with the handkerchief in both hands. She hears your boots, and she’s on her feet before you’ve come around the corner.'], else: ['You send her one back. You only write “Yes.”', 'Then you go outside, and you tell all of the goats, one at a time.'] }] },
        { text: 'Go and find Flight.', do: { bond: { flight: 5 }, m: { heresy: 6, stress: 6 }, fn: addStrain(-6, 'flight') }, then: [{ if: NEAR, then: ['She’s sitting on an upturned crate behind the stand. She hears your boots, and she’s on her feet before you’ve come around the corner, with her hands up in front of her face.', 'player: Flight. It’s only me.', 'flight: I know it’s you.', 'She doesn’t put her hands down.'], else: ['You walk to Mörön, and you ring her up. It rings for a long time.', 'player: Flight! You did it!', 'You can hear her breathing. Then there’s a man’s voice in the background, reading out the wind for Hakodate, and the line goes dead.'] }] },
      ] },
    ],
  },
  // ── 2005 ──
  {
    id: 'khan.flight.o.p.home', trigger: 'turn', group: 'flight', priority: 28, when: all(HARD, { calYear: { gte: 2005 } }, { flag: 'kHome', in: ['church', 'follow'] }, { turn: { gte: 3 } }, { chance: 0.4 }),
    title: 'AN APARTMENT IN FUCHŪ', sub: 'Agnes Flight, 2005',
    beats: [
      'Flight’s sponsors have got her an apartment for the weekends, and you’ve made yourself a key. She still sleeps in Dormitory B during the week.',
      'It’s on the ninth floor. There’s a treadmill, and a bed, and a white sofa with the plastic still on it. She’s got a balcony with a view of the racecourse. There’s a wind sock tied to the rail, a tiny one, made out of a stocking.',
      'She’s in the kitchen in her socks, eating rice out of the pot. She doesn’t jump anymore.',
      'flight: They sent a man to ask what I like. For the walls. I couldn’t think of anything. I said, “Numbers?” so he’s sending me a clock.',
      { choice: [
        { text: 'Tell her what the wind sock’s costing her.', do: { rivalry: { flight: 6 }, bond: { flight: -4 }, fn: (ctx) => { addDrive(6, 'flight')(ctx); addStrain(8, 'flight')(ctx); } }, then: ['player: You stand out there and look at it! I’ve seen you! That’s ten minutes!', 'flight: It’s four.', 'player: That’s four minutes that König doesn’t spend!', 'She goes out on the balcony with the kitchen scissors. It’s windy up there. It takes a really long time to come down.'] },
        { text: 'Help her get the plastic off the sofa.', do: { bond: { flight: 5 }, rivalry: { flight: -3 }, m: { heresy: 5, stress: -5 }, fn: addStrain(-10, 'flight') }, then: ['You take one end, and she takes the other. It makes a horrible squeaking noise, and she starts to laugh, and so do you.', 'Then you both sit on it. It’s a really hard sofa.', 'flight: You’re still going to come at five, aren’t you.', 'player: Yes.', 'flight: Just checking.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.p.steppe', trigger: 'turn', group: 'flight', priority: 28, when: all(SWORN, STEPPE, { turn: { gte: 4, lte: 9 } }, { chance: 0.4 }),
    title: 'NO LETTER', sub: 'The ger',
    beats: [
      'You didn’t write to Flight last month, because of the lambing, and now there’s a letter from her.',
      '~ “the post is slow. nothing came on the 4th or the 18th. please check that you have the right number of stamps”',
      'There’s a sheet of stamps in with it. She’s worked out the weight.',
      'You read it standing up, with your arms still bloody to the elbow. Emee’s asking you what she wants.',
      { choice: [
        { text: '“She wants me to shout at her.”', do: { rivalry: { flight: 5 }, m: { heresy: -3 }, fn: addDrive(8, 'flight') }, then: ['emee: Why would she want that?', 'You’ve explained it to her before. You explain it again, with the lamb between your knees, and it sounds really good.', 'emee: And who shouts at you?', 'You write the letter that night. You use one of her stamps.'] },
        { text: 'Write and ask her how she is.', do: { bond: { flight: 7 }, rivalry: { flight: -6 }, m: { heresy: 6 }, fn: addStrain(-10, 'flight') }, then: ['It’s one page. You tell her about the lambs. You ask her if she’s well, and you go all the way down to the road with it, so that you won’t change your mind.', 'The answer’s very short.', '~ “what’s the trick”'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.p.autumn', trigger: 'turn', group: 'flight', priority: 32, when: all(HARD, { calYear: 2005 }, { turn: { gte: 18, lte: 21 } }, NEAR),
    title: 'THE EMBANKMENT', sub: 'The Tama, autumn 2005',
    beats: [
      'Flight’s sitting on the embankment by the bridge, and she hasn’t got anything with her.',
      'There’s a boy down on the grass with a kite, and he’s doing it all wrong. He’s running with the wind behind him. You can see her fingers moving on her knee.',
      (ctx) => [`player: You’re ${ORDINAL(rankOf(ctx))} in the world, and you’re sitting on your ass!`],
      'flight: It’s Sunday.',
      'It is. You’d lost track.',
      'The kite goes up a bit, and it falls on its face. The boy kicks it.',
      { choice: [
        { text: 'Send her down there.', do: { bond: { flight: 8 }, rivalry: { flight: -5 }, m: { heresy: 7, stress: -8 }, fn: addStrain(-18, 'flight') }, then: ['player: Go on. He’s hopeless.', 'flight: Is this a trick?', 'player: Yes! Go!', 'She goes down the bank on her backside, because her leg hurts. You can’t hear what she’s telling him, but she’s using both arms. She turns him around by the shoulders to face the wind.', 'It goes up and up. She’s got her head tipped back with her mouth open, and for a minute she looks about nine years old.'] },
        { text: '“König isn’t sitting down.”', do: { rivalry: { flight: 6 }, fn: (ctx) => { addDrive(8, 'flight')(ctx); addStrain(8, 'flight')(ctx); } }, then: ['flight: No. I suppose she isn’t.', 'She gets up in three stages. She’s keeping her weight off the left leg.', 'She looks at the boy one more time, and she calls something down to him about the string. Then she starts to run, along the river, toward the academy, and you go along behind her on a borrowed bicycle, telling her what she is.'] },
      ] },
    ],
  },
];

// ═════════════════════════ the break ═════════════════════════
const BREAKS = [
  {
    id: 'khan.break.flight', title: 'NO ONE ON THE WIRE', sub: 'The Tama embankment',
    beats: [
      { if: STEPPE, then: [
        'A boy rides up from Mörön to say that there’s a telephone call for you. He says that she’s been holding for an hour, and that she’s crying.',
        'It’s Flora. She has to start three times.',
        'flora: Flight took the big wing out. By herself. It was so windy, Khan, they’d stopped the trains.',
      ], else: [
        'It’s so windy that they’ve stopped the trains, and Flight isn’t at the track.',
        'She’s never late. You go up to her room, and it’s empty, and the bed’s made. You go around to the hangar, and the big door’s open, and it’s banging.',
        { if: WINGS, then: ['The trestles are bare. The big wing’s gone.'], else: ['The trestles are bare. She’d told you that she’d got rid of them all. She’d kept the big one.'] },
        'You run. You’re not built for it, and your knee goes at the second bridge, and you keep on running. You can see the bank from a long way off, and there’s something white lying on the stones underneath it, opening and closing.',
      ] },
      'It takes two people to launch a hang glider. One of them holds the wire at the nose, to keep it down until the wind’s right. If you let it come up too early then it goes over backward.',
      { if: did('friend'), then: ['There was a first-year who used to do that for her. You’d had a word with her.'], else: [{ if: { flag: 'cruelties', gte: 1 }, then: ['She’d asked six people. They’d all seen what happens to anyone who stands next to her.'], else: ['She’d asked six people. She hadn’t asked you.'] }] },
      { if: STEPPE, then: [
        'flora: She was up for four seconds, they said. There was a man with a dog.',
      ], else: [
        'She’s on her back with her head downhill. One of her legs is underneath her. You can see the sole of that boot, right next to her ear.',
        'Her goggles are full of blood, so you take them off. Her eyes are open under there, and she’s looking at the sky with a lot of interest.',
        'flight: Four.',
        'player: Don’t talk.',
        'flight: Only four. I did tell them that.. it needs two people.',
        'You put your hand under her head, and it’s wet, and it’s warm, and it’s softer than it should be. You scream until a man with a dog comes.',
      ] },
      '--',
      { if: STEPPE, then: [
        'flora: They’ve pinned her leg. It’s in five places. And her jaw. She’s asleep, they’re keeping her asleep. Khan, there’s a book. It was in her jacket. It’s all about you.',
        'player: Read it to me.',
        'flora: I don’t want to.',
        'player: Read it, Flora.',
      ], else: [
        'They pin her leg in five places, and they wire up her jaw. A nurse comes out and gives you a plastic bag with her things in it. There’s a boot that’s been cut open, and the goggles, and a notebook.',
        'You know what it is. It’s still damp. You open it at the back.',
      ] },
      (ctx) => logLines(ctx, 5),
      '~ None.',
      '~ None.',
      '~ 06:10. No one on the wire. Wind’s good.',
      { if: STEPPE, then: ['She reads it all. She’s got a nice reading voice. She does it in the same way that she used to read to you both in Chitose. The coins run out before she’s got to the end.'], else: ['She’s ruled a line under it.'] },
      { choice: [
        { text: 'Tell Flora that you did this.', if: NEAR, do: { bond: { flora: -10 }, m: { heresy: 12, stress: 14 } }, then: ['She comes down the corridor with one shoe on, and she hugs you, because you’re nearer the door.', 'player: It was me. I made sure that there wasn’t anyone.', 'flora: What? No. Sweetheart, no, it was the wind.', 'You give her the book. She reads it standing up. You watch her get to it. She takes her arm off your back.'] },
        { text: 'Pray.', eejee: 'byerley', words: ['Kneel.', 'She’ll live.', 'It isn’t finished.'], do: { m: { heresy: 4, stress: 8, energy: -10 } }, then: [{ if: STEPPE, then: ['You do it right there on the floor of the post office. The woman behind the counter steps around you.'], else: ['You do it on the floor outside her door, and they have to move the beds around you.'] }, 'You ask for the leg first. You hear yourself do it. You ask them for the leg, and then for her.'] },
        { text: 'Go and sit with her.', if: NEAR, do: { bond: { flight: 4 }, m: { heresy: 10, stress: 10 } }, then: ['She’s asleep. She’s got tubes in, and her hair’s been shaved off on one side, and there’s a frame holding up the blanket so that it won’t touch the leg.', 'Her hand’s lying open on the sheet, with glue on the thumb. You put yours in it.', 'She closes it. She’s completely asleep, she doesn’t know who it is, and she holds on to you so tightly that your fingers go white.'] },
        { text: 'Put the phone down, and go outside.', if: STEPPE, do: { m: { heresy: 10, stress: 12 } }, then: ['There’s a wind here, too. It’s coming down the street with plastic bags in it.', 'The boy wants to know if it was bad news. You get back up behind him and tell him to go. You’re halfway home before you notice that you’re drumming on his back.'] },
      ] },
    ],
  },
  {
    id: 'khan.back.flight', title: 'WITH A STICK', sub: 'Agnes Flight’s first day back',
    beats: [
      { if: STEPPE, then: [
        'You’ve come six days by van and train and plane, because Flight wrote to tell you what day it would be.',
        'She’s on the track at Fuchū, early, with the mist still on it. She’s got a stick.',
      ], else: ['Flight’s on the outer track with a stick. It’s so early that there’s still mist on it, and she’s got a stopwatch around her neck.'] },
      'She’s shorter on the left. Her hair’s grown back a different color on the one side, sort of white. She does a hundred meters while you’re walking up, and she looks at the watch, and she writes it on her arm.',
      'flight: Twenty-nine seconds.',
      'Her jaw clicks when she talks. She’s put on a clean tracksuit for this.',
      'flight: They said a year. I said seven months. I’ve got a chart. So. You can start whenever you like.',
      'She stands there. She’s got both hands on the stick, and she’s shut her eyes, and her face is all screwed up. She’s waiting for it.',
      { choice: [
        { text: '“It’s over. I won’t come anymore.”', do: { bond: { flight: 4 }, m: { heresy: 14, stress: -4 }, fn: afterBreak('drop') }, then: [
          'Her eyes open.',
          'flight: What do you mean?',
          'player: You’re free of me.',
          'flight: But I’ve only lost.. it’s seven months! I’ve got a chart! I could show you the chart!',
          'She thinks that you’re throwing her away. It hadn’t crossed your mind that she could.',
          'flight: Is it because of the leg?',
          'player: No.',
          'flight: You can’t just leave. You made me like this! What am I supposed to DO now?!',
          'You haven’t got an answer. You go back across the wet grass, and you can hear the stick coming after you, and then you can’t.',
        ] },
        { text: '“I’m sorry.”', do: { m: { heresy: 6, stress: -8 }, fn: afterBreak('sorry') }, then: [
          'flight: What for?',
          'player: For what I did to you.',
          'flight: No. I mean which. I’d like it itemized.',
          (ctx) => [`She’s taken out the notebook. She licks her pencil. So you stand there in the wet, and you do it. You say the drum. You say ${itemized(ctx)}.`],
          { if: { fn: (ctx) => tachyons(ctx) > 0 }, then: [
            'flight: And Tachyon.',
            'player: And Tachyon.',
            { if: { fn: (ctx) => tachyons(ctx) > 1 }, then: [(ctx) => [`flight: There were ${COUNT[tachyons(ctx)] || tachyons(ctx)} Tachyons.`]] },
          ] },
          'It takes until the sun’s up. She writes down every one, and she puts a tick next to it. At the end she looks at the page, and she wipes her nose.',
          'flight: I still want to win. Is that awful?',
          'player: No.',
          'flight: Then you can hold the watch. You’re not to say anything. You can stand there, and you can hold the watch.',
        ] },
        { text: '“Thirteen dead!”', eejee: 'darley', words: ['She’s asking you to.', 'Finish it.', 'Again.'], do: { m: { heresy: -6, stress: 6 }, fn: afterBreak('again') }, then: [
          'flight: It was twenty-nine.',
          'player: A corpse could do it in thirteen!',
          'Her shoulders come down, and she breathes out. She looks like you do when you’ve got home, and you take your boots off.',
          'flight: There you are.',
          'She turns around, and throws the stick down in the grass, and she starts. It isn’t really running. She swings the left one out to the side and drops it. You can hear it every time that it lands.',
          'You go along next to her. You’ve got so much saved up.',
        ] },
      ] },
    ],
  },
  {
    id: 'khan.break2.flight', title: 'DEPARTURE', sub: 'Agnes Flight',
    beats: [
      { if: STEPPE, then: [
        'It’s Flora on the phone again. She’s not crying. She’s talking in a small flat voice, like someone reading off a box.',
        'flora: She stopped. She was in the back straight, in training, and she stopped, and she sat down. They asked her what hurt, and she said nothing did.',
        'flora: She sat there for five hours. They had to carry her in like that. She was still sitting.',
      ], else: [
        'Flight doesn’t fall off anything this time. She’s in the back straight, on her own, and she’s going well, and she stops.',
        'She sits down on the turf with her legs out in front of her.',
        'player: Get up!',
        'She’s looking at her hands.',
        'player: Get up! You’re a disgrace! Tachyon would be home by now!',
        'It’s as if you’re talking to someone behind her. You go through all of them, and then you go through them again. You shout until there’s spit on your chin. She turns her hands over, and she looks at the other side.',
        'It gets dark. In the end they come out with a chair and carry her in, and she stays exactly how she was, with her legs straight out.',
      ] },
      '--',
      { if: STEPPE, then: [
        'flora: I’m taking her home with me. To Chiba. I’ve got the room with the south window.',
        'player: Let me speak to her.',
        'flora: She doesn’t speak, Khan.',
        'You ask her what you can do. It’s quiet for such a long time that you think you’ve lost the line.',
        'flora: I looked after you. I did your washing. I need you to not write to us anymore. Okay? Okay. Bye. Eat something.',
        'There’s a parcel three weeks later, with no letter. It’s the notebook.',
      ], else: [
        'Flora comes from Chiba in the nursery’s truck, with a mattress in the back.',
        'She goes past you on the stairs, and then she comes down again with Flight on her arm. Flight’s got her parka on over her pajamas. She’s looking at the steps, and she’s moving her lips. You think that she’s counting them.',
        'player: Flight.',
        'flora: Don’t.',
        'She’s never used that voice to you. She’s used it on dogs.',
        'flora: You’re not to write to her. You’re not to come. I looked after you, Khan. I did your washing.',
        'She does up Flight’s seat belt for her. She tucks the coat in, so that it won’t get caught in the door.',
        '--',
        'You go up when they’ve gone. There’s a green floor, and a nail by the door, and the notebook’s still on it.',
        { if: { flag: 'fl_14', eq: 'broken' }, then: ['There’s a little gray glider on the second stool. It’s been broken in half, and it’s been mended so well that you have to hold it up to the light to see where. It’s got a goat on the tail.'] },
      ] },
      'It’s your name all the way down, for pages and pages. She got the times right, to the minute, on every single day.',
      'She’s filled in today as well. It’s the last line on the last page. It’s got the date, and it’s got your name, and under “departure” she’s put a time.',
      { do: { flags: { fl_gone: true }, bond: { flight: -20, flora: -25 }, m: { heresy: 14, stress: 16 } } },
    ],
  },
];

// ═════════════════════════ afterward ═════════════════════════
const AFTER = [
  {
    id: 'khan.flight.d.window', trigger: 'turn', group: 'flight', priority: 30, when: all(DROPPED, { notFlag: 'fl_gone' }, { chance: 0.35 }, NEAR),
    title: 'HALF PAST FOUR', sub: 'Agnes Flight',
    beats: [
      'Flight’s standing in the street under the window at half past four in the morning, in her running things.',
      'You were asleep. You sleep now. You go down in your socks.',
      'flight: You’re late.',
      'player: I told you. I don’t do it anymore.',
      'flight: I know that. I’ve woken up every day at ten to five for two months, and I lie there, and I wait, and then nothing happens. And then I don’t get up. I don’t get up until about three.',
      'She’s got pink creases down one cheek.',
      'flight: Could you just do a small one?',
      { choice: [
        { text: '“No.”', do: { bond: { flight: 3 }, m: { heresy: 6, stress: 6 } }, then: ['flight: Just about my arm.', 'player: No, Flight.', 'She nods. She stays there for a bit, looking up at the window that you weren’t in.', { if: DORM, then: ['You walk her around the block. You don’t know what to talk about. She tells you what the streetlights are made of.'], else: ['You walk her home. You don’t know what to talk about. She tells you what the streetlights are made of.'] }] },
        { text: '“Your arm drops.”', do: { bond: { flight: 1 }, rivalry: { flight: 3 }, m: { heresy: -3, stress: 4 } }, then: ['You don’t even raise your voice. She closes her eyes when you say it.', 'flight: Thank you.', { if: DORM, then: ['She goes off to the track at a kind of trot, with the bad leg swinging. You lie in bed until you can hear her on the stairs again. It’s nearly seven.'], else: ['She goes off up the road at a kind of trot, with the bad leg swinging. You look at the clock when you get back in. She must have walked for an hour to get here.'] }] },
      ] },
    ],
  },
  {
    id: 'khan.flight.d.bench', trigger: 'turn', group: 'flight', priority: 26, when: all(DROPPED, DORM, { notFlag: 'fl_gone' }, { seen: 'khan.flight.d.window' }, { chance: 0.3 }),
    title: 'A BUCKET', sub: 'Flight’s workshop',
    beats: [
      { if: { flag: 'fl_lathe', eq: 'kept' }, then: [
        'You bring the lathe back. It takes four of you, and a lot of swearing.',
        'Flight’s on her bed with her leg up. She looks at it for a long time.',
        'flight: That’s mine. I sold that.',
        'player: I bought it.',
        'flight: You’ve oiled the belt. You’re not supposed to oil the BELT, you.. who oils a belt?!',
        'She’s got down off the bed, and she’s hopping. She’s got her nose right in it. You sit down on the floor against the wall, because your legs have gone.',
      ], else: [
        'Flight’s got a job. She fixes things for the dormitory now, for two hundred yen each.',
        'There’s a line of buckets and hairdryers outside her door. She does them on her bed with her leg up. She’s charging Man O’ War four hundred.',
        'flight: This one’s yours. The plug’s been chewed.',
        'player: That was me.',
        'flight: I can see that it was you. I know your teeth.',
      ] },
      { do: { bond: { flight: 5 }, m: { stress: -6 } } },
      'She doesn’t ask you to stay. There’s only the one stool. You sit on the floor until the lights go out, and you hand her things.',
    ],
  },
  {
    id: 'khan.flight.d.steppe', trigger: 'turn', group: 'flight', priority: 26, when: all(DROPPED, STEPPE, { notFlag: 'fl_gone' }, { chance: 0.35 }),
    title: 'A PRINTED CARD', sub: 'The ger',
    beats: [
      'Flight has sent you a printed card. It’s the kind that you fill in.',
      '~ “I am well / unwell. I am running / not running. I require nothing / the following.”',
      'She’s crossed out the ones that don’t apply. She’s crossed out “running,” and she’s crossed out “not,” and then she’s written “stet” in the margin and crossed that out as well.',
      'Under “the following” she’s put “one letter. any kind.”',
      { choice: [
        { text: 'Send her a kind one.', do: { bond: { flight: 6 }, m: { heresy: 5 } }, then: ['You tell her about a goat who’s learned to open the door. It’s a page and a half. You ask Emee to put something in it too, and she draws you a goat, and it’s much better than any of yours.'] },
        { text: 'Don’t send her anything.', do: { m: { heresy: 2, stress: 6 } }, then: ['You don’t know how to write her a kind one. You sit there with the pencil until Emee’s asleep, and everything that you think of is about her left arm.', 'You keep the card by the lamp. You fill in the other half of it for yourself, and you can’t get past the first line.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.s.watch', trigger: 'turn', group: 'flight', priority: 34, when: all(SORRY, NEAR, { chance: 0.5 }),
    title: 'HOLD THE WATCH', sub: 'The outer track',
    beats: [
      'You’re holding the watch, and you’re not allowed to say anything.',
      'It’s the hardest thing you’ve ever been asked to do. Her left arm’s dropping. Her left arm’s all over the place! You’ve got your teeth in your own sleeve.',
      'flight: Well?',
      'You hold the watch up. She reads it.',
      'flight: That’s slow, isn’t it?',
      'You shrug. You’ve gone purple.',
      'flight: You can say if it’s slow.',
      { choice: [
        { text: '“It’s slow.”', do: { bond: { flight: 7 }, m: { heresy: 4 }, fn: addDrive(6, 'flight') }, then: ['You say it in an ordinary voice. It comes out very odd, like it’s someone else’s.', 'She thinks about it.', 'flight: Yes. It is. Okay.', 'She goes and does it again, and it’s faster. It’s not a lot. Neither of you has shouted.'] },
        { text: 'Shake your head, and point at your arm.', do: { bond: { flight: 5 }, fn: addDrive(4, 'flight') }, then: ['flight: What? What’s wrong with your arm? Oh. MY arm.', 'She windmills it a few times, and she winces.', 'flight: You look like a constipated owl. You can talk. You’re allowed a hundred words a day. I’m going to count them.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.s.launch', trigger: 'turn', group: 'flight', priority: 33, when: all(SORRY, NEAR, { seen: 'khan.flight.s.watch' }, { month: [4, 5, 9, 10] }),
    title: 'TWO PEOPLE', sub: 'The Tama embankment',
    beats: [
      'Flight can’t fly it, because of her leg, so she wants you to.',
      'She’s mended the big wing. She started on it in the hospital, on the back of her temperature chart. She’s holding the wire at the nose, sitting on a camping stool, with the bad leg out in front of her.',
      'player: I shall die!',
      'flight: Probably not. It’s trimmed for fifty-one kilos. You’re forty-four. You’ll go up like a cork.',
      'She’s doing up your buckles. She does them twice. She could’ve done them up wrong, and you’d never have known, and you both know that, and she gives the strap a tug.',
      'flight: Don’t steer. Don’t sing. When I say “now,” you run.',
      { choice: [
        { text: 'Run when she says.', do: { bond: { flight: 12 }, rivalry: { flight: -6 }, m: { stress: -14, heresy: 4 }, flags: { fl_flew: true } }, then: ['flight: NOW!', 'You run, and the bank stops.', 'There’s nothing under your boots. You can see the bridge, and the tops of the trees, and her, getting smaller, up on one leg with the wire in her fist and her mouth wide open.', 'You sing the entire way.', 'It’s nine seconds. You come down in a bush. She’s hopping toward you along the bank, she’s dropped her stick, and she’s screaming the number over and over.'] },
        { text: 'You can’t. You keep looking at the stones.', do: { bond: { flight: 6 }, m: { heresy: 6, stress: 4 } }, then: ['flight: Now! …Khan? Now!', 'It’s the same stones. It’s rained since, and they’re quite clean.', 'You sit down with the wing on your back, and you can’t get up. She has to come over and undo you. She doesn’t call you a coward. She’s got every right to.', 'flight: Okay. Okay. We’ll try it on Sunday.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.a.stick', trigger: 'turn', group: 'flight', priority: 33, when: all(AGAIN, NEAR, { chance: 0.5 }),
    title: 'FIVE PINS', sub: 'Agnes Flight',
    beats: [
      SNEAK,
      'Flight’s got a jar on her windowsill with a screw in it.',
      'flight: It worked its way out. On the bend. I thought that it was a stone in my sock.',
      'It’s about as long as your thumb. She’s washed it. She’s written the date on the lid.',
      'player: Does the doctor know?',
      'You’ve said it before you’ve thought. She looks at you strangely.',
      'flight: You’re not supposed to ask me that. You’re supposed to say that I’ve got four left.',
      { choice: [
        { text: '“You’ve got four left!”', do: { rivalry: { flight: 6 }, m: { heresy: -3, stress: 6 }, fn: (ctx) => { addDrive(10, 'flight')(ctx); addStrain(10, 'flight')(ctx); } }, then: ['flight: Yes! Exactly.', 'She’s tying her shoes. She has to do the left one with her leg straight out on the bed, and she can’t quite reach, and she’s humming.'] },
        { text: 'Take her to have it seen to.', do: { bond: { flight: 4 }, rivalry: { flight: -8 }, m: { heresy: 9 }, fn: addStrain(-22, 'flight') }, then: ['She argues the entire way there. She tells the doctor that it’s a training matter.', 'He puts the screw back in, and he looks at you across the top of her knee.', '“Are you the one who looks after her?”', 'flight: Yes.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.gone', trigger: 'turn', group: 'flight', priority: 24, when: all({ flag: 'fl_gone' }, { chance: 0.3 }),
    title: 'A POSTCARD', card: false,
    beats: [
      'There’s a postcard of a lighthouse. It’s got a Chiba stamp, and your address is in Flora’s handwriting.',
      'There’s nothing on the back but a pencil drawing. It’s small, and it’s very shaky, and you have to hold it up to the window.',
      'It’s a side view of a goat. It hasn’t got any measurements on it.',
      { choice: [
        { text: 'Put it with your statues.', do: { m: { heresy: 5, stress: -3 } }, then: ['You put it behind the Second Goddess.', 'You wait for another one. You look every morning for the rest of the month.'] },
        { text: 'Send it back.', do: { m: { heresy: 2, stress: 6 } }, then: ['Flora told you not to write to her. You put it in a new envelope, and you don’t put a word in with it, and you do as you’re told.'] },
      ] },
    ],
  },
];

// ───────────────────────── seeing her while she's sworn ─────────────────────────
const SWORN_SOCIAL = [
  {
    id: 'khan.flight.o.s.sunday', pool: 'social:flight', once: false, cooldown: 3, priority: 1, when: all(SWORN, NEAR, { flag: 'fl_graph', eq: 'agreed' }),
    title: 'SUNDAY', card: false,
    beats: [
      { if: OUTSIDE, then: ['On Sundays Flight leaves the fire door open for you. On Sundays you’re only her cousin.'], else: ['It’s Sunday, so you’re only her cousin.'] },
      { random: [
        ['She makes tea. She asks how your knee is, and you ask her how her mother is. You both do it very carefully, like you’re carrying something between you.', 'flight: You said on Friday that I’ve got a face like a boiled foot.', 'player: That was Friday!', 'flight: Yes. No, I know. I just wondered where you got it from.'],
        ['You play cards. She wins eleven times in a row, and you accuse her of witchcraft. For about an hour it’s like it used to be.', 'The clock says ten. She looks at it, and so do you.', 'flight: There’s six hours of Sunday left.', 'player: Two.', 'flight: Two. Right. You’re right. Deal again.'],
        ['She’s asleep when you get there. She’s put a note on the stool that says “sunday,” in case you’d forgotten.', 'You sit with her for an hour. You put the blanket back when she kicks it off. It’s the best day of the week, and you hate it.'],
      ] },
      { do: { bond: { flight: 4 }, rivalry: { flight: -4 }, m: { heresy: 4, stress: -8 }, fn: addStrain(-6, 'flight') } },
    ],
  },
  {
    id: 'khan.flight.o.s.knee', pool: 'social:flight', once: true, priority: 1, when: all(SWORN, NEAR, { rivalry: 'flight', gte: 30 }),
    title: 'TAPE', card: false,
    beats: [
      'Flight can’t stand how you’ve strapped your knee.',
      'flight: Sit down. Don’t talk. I’m not doing this for you, I just can’t look at it any longer.',
      'She pulls it all off, and it takes the hair with it. She does it again with her own tape, crossing it under the kneecap. She’s got very quick, hard fingers.',
      'You told her yesterday that she was a waste of a bed.',
      { choice: [
        { text: '“Thank you, cousin.”', do: { bond: { flight: 5 }, rivalry: { flight: -3 }, m: { heresy: 5 } }, then: ['flight: I said don’t talk.', 'She pats it twice when it’s done, on the side. She’d do that to a wing.'] },
        { text: '“You’re still a waste of a bed!”', do: { rivalry: { flight: 6 }, bond: { flight: -3 }, m: { stress: 2 } }, then: ['She stops for a second with the end of the tape between her teeth.', 'Then she finishes it. She does the last strip properly, and smooths it down, and packs up the scissors. It’s the best strapping you’ve ever had. It lasts for nine days.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.s.tape', pool: 'social:flight', once: false, cooldown: 8, when: all(SWORN, DORM),
    title: 'THE TAPE ROOM', card: false,
    beats: [
      'Flight’s watching races in the dark, and you sit down behind her.',
      { random: [
        ['For a while neither of you remembers. It’s a good race.', 'flight: Look at that! Look at her.. she’s changed her lead leg twice!', 'player: She’s frightened of the rail!', 'flight: She IS! Go back, go back!', 'You’re both leaning forward. Then the tape clicks off, and the lights come up, and she remembers who you are.'],
        ['It’s her own race. She’s got a pencil, and she’s stopping it every half a second.', 'flight: There. That’s where you shouted.', 'player: I didn’t shout!', 'flight: No. But I thought that you had. Look at my ears.', 'She plays it again. You can see it. She flinches, and then she goes past four of them.'],
      ] },
      { choice: [
        { text: 'Say something good about it.', do: { bond: { flight: 4 }, rivalry: { flight: -3 }, m: { heresy: 4 }, fn: addStrain(-4, 'flight') }, then: ['player: That was a very fine bend.', 'flight: What? Which one? …What’s wrong with it?'] },
        { text: 'Say nothing, and breathe on her neck.', do: { rivalry: { flight: 4 }, fn: addStrain(4, 'flight') }, then: ['She watches the rest with her collar pulled up. She doesn’t move to another seat. There are forty of them.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.s.others', pool: 'social:flight', once: true, priority: 1, when: all(SWORN, NEAR, pushed(4)),
    title: 'A SAMPLE OF ONE', card: false,
    beats: [
      'flight: Do you do this to Eureka?',
      'player: No.',
      'flight: To Flora?',
      'player: No.',
      'flight: So it’s just me. Out of everyone that you know.',
      'You can see her trying to work out whether that’s a good thing. She actually looks a bit flattered, and then she looks sick about it.',
      { choice: [
        { text: '“Only you!”', do: { bond: { flight: 3 }, rivalry: { flight: 3 }, fn: addDrive(4, 'flight') }, then: ['flight: Hm.', 'She goes back to what she was doing. A minute later she says it again, “hm,” and she sits up a little straighter.'] },
        { text: '“You were the easiest.”', do: { rivalry: { flight: 9 }, bond: { flight: -5 }, fn: addStrain(6, 'flight') }, then: ['flight: Easiest to what?', 'player: To find! You’re always in!', 'She looks around at the room. She goes out that night, all by herself, and she’s gone until eleven. You see her from the bus. She’s sitting in the window of a family restaurant with a menu, and she’s reading it from the beginning to the end.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.s.fence', pool: 'social:flight', once: false, cooldown: 5, when: all(SWORN, OUTSIDE),
    title: 'ACROSS THE ROAD', card: false,
    beats: [
      { random: [
        ['You sit across the road from the academy gates on an upturned crate, and Flight comes out and stands on the other side of it.', 'flight: You got expelled, or you left, or whatever it is. You don’t have to do this anymore.', 'player: I’ll do it until I’m dead!', 'flight: Then get a proper chair. You’ll hurt your back.', 'There’s a folding chair on the sidewalk the next morning.'],
        ['Flight’s changed the way she runs home, so as not to meet you. She’s changed it four times.', 'You’ve found it each time. This one goes through a car wash.', 'flight: How did you KNOW?!', 'player: I asked the goddesses!', 'You asked the man at the car wash.'],
        ['She doesn’t say anything at all today. She walks, and you walk next to her. At the bridge she stops and lets you catch up, because of your knee.'],
      ] },
      { do: { rivalry: { flight: 2 }, bond: { flight: 2 } } },
    ],
  },
  {
    id: 'khan.flight.o.s.sorry', pool: 'social:flight', once: false, cooldown: 4, priority: 2, when: all(SORRY, NEAR),
    title: 'A HUNDRED WORDS', card: false,
    beats: [
      { random: [
        ['Flight lets you have a hundred words a day. She keeps count on her fingers, and then on yours.', 'player: Good morning, my beloved cousin, may the First Goddess..', 'flight: That’s eight. You always waste them.', 'By noon you’re down to four. You save them, and at the end of the last lap you use them up.', 'player: That was really good.', 'She has to turn away and look at the scoreboard.'],
        ['She’s doing her stretches on a mat, and you’re holding her ankle. It’s got a long shiny scar on it, with dots down both sides like a zipper.', 'flight: Does it bother you?', 'player: Yes.', 'flight: Good. Push harder. It has to go to ninety.', 'It goes to eighty-one. She’s bitten through her lip. She says that it’s up two degrees from Tuesday.'],
        ['There’s somebody else’s name in the book now. It’s a girl from the infirmary, who came by to see how a hinge works. Flight shows you the page. She’s got her thumb over the arrival time, so that you’ll have to ask.', 'player: How long did she stay?', 'flight: Two hours and TEN MINUTES!'],
      ] },
      { do: { bond: { flight: 5 }, rivalry: { flight: -2 }, m: { stress: -6 }, fn: addStrain(-5, 'flight') } },
    ],
  },
  {
    id: 'khan.flight.d.s', pool: 'social:flight', once: false, cooldown: 3, when: all(DROPPED, NEAR, { notFlag: 'fl_gone' }),
    title: 'NOT RUNNING', card: false,
    beats: [
      { random: [
        ['Flight doesn’t run anymore. You sit next to her on the wall by the track, and she tells you what everyone’s doing wrong.', 'flight: She’s going at the four hundred. I went at the four-sixty.', 'She’s got her stick across her knees. Her good leg’s going up and down.'],
        ['You’ve brought her lunch. She looks inside the box, and she looks at you, and she gives you half of it to eat first.', 'You eat it. It’s fine. She still waits a few minutes.'],
        ['flight: Do you think I’d have done it? If I hadn’t gone out that day?', 'player: Yes.', 'flight: I think so, too. I’ve done the numbers.', 'She says it perfectly calmly. She picks a bit of moss off the wall.', 'flight: I liked it, a bit. Not you. I liked going past people. I’d never been that good at anything that people come to watch.'],
      ] },
      { do: { bond: { flight: 4 }, m: { heresy: 2 } } },
    ],
  },
];

const SWORN_EVENING = [
  {
    id: 'khan.flight.o.e.bucket', pool: 'evening:flight', once: true, priority: 1, when: all(SWORN, NEAR, HATE(25)),
    title: 'COUNTERMEASURES', card: false,
    beats: [
      SNEAK,
      'Flight has done something to her door.',
      'You put your hand on the knob, and there’s a click, and a bucket swings down from the ceiling and stops one centimeter from your nose. It’s full of epoxy. There’s a sign on it.',
      '~ THIS WAS A WARNING.',
      'player: It didn’t go off!',
      'flight: (through the door) It wasn’t supposed to go off! That’s what makes it a warning! There’s a second one!',
      { choice: [
        { text: 'Open the door.', do: { rivalry: { flight: 5 }, m: { stress: -3 } }, then: ['There’s a second one.', 'You’re bald on the left for a month. She’s so proud of it that she comes to watch you have it cut off, and she stands at the back with her arms folded and corrects the barber.'] },
        { text: 'Bow to the bucket, and leave.', do: { bond: { flight: 3 }, rivalry: { flight: 2 } }, then: ['flight: Are you going? Did it work?', 'You can hear her come up to the door.', 'flight: Khan? Did it work?'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.e.stairs', pool: 'evening:flight', once: false, cooldown: 6, when: all(SWORN, NEAR),
    title: 'THE TOP STEP', card: false,
    beats: [
      SNEAK,
      'You haven’t brought your drum. You sit down on the top step outside Flight’s door.',
      { random: [
        ['The radio’s on in there. Hachinohe, east, four. You can hear her saying it along with him.', 'It’s warm where the pipe runs under the carpet. You used to be on the other side of that door.'],
        ['She’s talking to Flora on her keitai. She says that she’s fine, and that she’s eating, and that no, it’s really quiet up here, she’s getting so much done.', 'She’s a terrible liar. She goes on for much too long.'],
        ['There’s a line of light under the door, and there are two dark bits in it. She’s standing right behind it. She knows that you’re here.', 'Neither of you does anything. After a long time the light goes out.'],
      ] },
      { choice: [
        { text: 'Stay until she’s asleep.', do: { m: { heresy: 3, energy: -3 }, bond: { flight: 1 } }, then: ['She snores. You’ve never told her. You’re saving it.'] },
        { text: 'Knock once, hard, and go.', do: { rivalry: { flight: 3 }, fn: addStrain(3, 'flight') }, then: ['Something falls over inside. That’ll be her up until two.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.e.fever', pool: 'evening:flight', once: true, priority: 2, when: all(SWORN, NEAR, STRAIN({ gte: 50 })),
    title: 'SPRINTS', card: false,
    beats: [
      'Flight’s doing hill sprints at ten at night, and you didn’t tell her to.',
      'She doesn’t see you. She gets to the top, and turns, and she says something to herself, out loud, and goes down again. You come up closer to hear it.',
      'flight: You run like a cow giving birth.',
      'She does another one.',
      'flight: It should have been Tachyon.',
      'She’s doing your voice. It’s a very good impression. She’s even got the “r” right.',
      { choice: [
        { text: 'Join in.', eejee: 'byerley', words: ['Help her.', 'Louder.', 'She’s nearly there.'], do: { rivalry: { flight: 5 }, fn: (ctx) => { addDrive(8, 'flight')(ctx); addStrain(8, 'flight')(ctx); } }, then: ['You do the next one with her, both of you together, and she doesn’t even turn around. It must have sounded the same.'] },
        { text: 'Take her home.', do: { bond: { flight: 4 }, m: { heresy: 7, stress: 5 }, fn: addStrain(-12, 'flight') }, then: ['You take hold of her arm. She’s boiling hot, and she comes with you like a child.', 'flight: Was that enough?', 'player: That’s enough.', 'flight: You never say that.'] },
      ] },
    ],
  },
  {
    id: 'khan.flight.o.e.phone', pool: 'evening:flight', once: false, cooldown: 6, when: all(SWORN, OUTSIDE),
    title: 'COLLECT CALL', card: false,
    beats: [
      'You ring the payphone in Dormitory B, and you reverse the charges.',
      '“Will you accept a call,” says the operator, “from.. the scourge of Agnes Flight?”',
      { random: [
        ['flight: How much is it?', '“Forty yen a minute,” says the operator.', 'flight: Okay. Two minutes. She can have two.', 'You use them. She says “time” at the end, and you can tell that she’s been holding up the watch.'],
        ['flight: No.', 'You hear her not hang up.', '“Miss?” says the operator.', 'flight: What does she want?', 'player: YOUR ARM’S STILL DROPPING!', '“She says that your arm’s..” says the operator.', 'flight: I HEARD her!'],
      ] },
      { do: { rivalry: { flight: 3 }, bond: { flight: 1 } } },
    ],
  },
];

const SWORN_INVITES = [
  {
    id: 'khan.flight.o.i', pool: 'invite:flight', once: false, cooldown: 3, when: SWORN,
    title: 'SHE ASKED FOR YOU', card: false,
    beats: [
      { random: [
        ['Flight wants to clear the air. She’s written down what she’s going to say, and she reads it to you off the card.', 'flight: “When you say that I’m a waste of blood, I feel..” I don’t know what this word is. Flora wrote it. “Vulnerable.” I don’t feel that. I feel like throwing you off the roof!', 'player: Good!', 'flight: It isn’t GOOD! You’re supposed to say one now! There’s a card for you!'],
        ['She’s got something wrong with her left shoe, and you’re the only one who’d tell her the truth about it.', 'flight: You hate me, so you won’t be polite. Is it the heel?', 'It’s the heel. You spend an hour on it together. You call her an imbecile, and she says “yes, but about the HEEL.”'],
        ['She’s made dinner. She’s never made dinner before. It’s rice balls from the konbini, on plates.', 'flight: You’ve got until eight. You can be normal until eight.', 'You’re normal. You talk about the family. At eight she takes your plate away, and she stands with her back against the sink and waits.'],
      ] },
      { choice: [
        { text: 'Give her a proper evening.', do: { bond: { flight: 6 }, rivalry: { flight: -6 }, m: { heresy: 5, stress: -5 }, fn: addStrain(-8, 'flight') }, then: ['You don’t do it. You help her wash up.', 'flight: Are you ill?', 'She sees you all the way down to the front door. She waves until you’re around the corner.'] },
        { text: 'Do what you came for.', do: { rivalry: { flight: 8 }, bond: { flight: -4 }, fn: addStrain(7, 'flight') }, then: ['flight: You could’ve just not come! You could have said NO!', 'You can hear her running before you’re out of the building.'] },
      ] },
    ],
  },
];

// ═════════════════════════ gifts, mail, invitations, small talk ═════════════════════════
const GIFTS = [
  {
    id: 'khan.flight.g.parts', pool: 'gift:flight:parts', once: true, when: COUSIN,
    title: 'A CARBON SPAR', card: false,
    beats: [
      'You’ve got her a bag of rivets, a servo, and a carbon spar, and you’ve tied a ribbon around it.',
      'flight: Where did you get this?',
      'player: From a man in a van!',
      'flight: It’s off a RESCUE HELICOPTER. Khan. This is off a rescue helicopter. Was he selling the rest of it?',
      'She’s got the spar up against her cheek, and she’s sighting along it with one eye shut. She’s forgotten that you’re there. You get up to go.',
      'flight: Wait. You don’t even like this stuff. You bought me something that you think is boring.',
      'player: Very boring!',
      'flight: That’s.. fuck. That’s really nice. That’s so much nicer than if you liked it.',
    ],
  },
  {
    id: 'khan.flight.g.incense', pool: 'gift:flight:incense', once: true, when: COUSIN,
    title: 'SANDALWOOD', card: false,
    beats: [
      'flight: What do I do with it?',
      'player: You burn it, and you ask for things!',
      'flight: I’ve got forty liters of acetone in here, Khan.',
      'She holds it at arm’s length, and you see her have an idea.',
      'flight: Actually, wait. I could use the smoke. I could see the airflow.',
      'She sets one off in front of the box fan with all the windows open. The smoke goes through the straws and over the wing in thin, straight lines, and at the back edge it curls.',
      'Neither of you says anything for a while. It’s the holiest thing you’ve ever seen, and she’s writing numbers down.',
      { do: { bond: { flight: 6 }, m: { heresy: -2 } } },
    ],
  },
  {
    id: 'khan.flight.g.sworn', pool: 'gift:flight:love', once: false, cooldown: 4, priority: 1, when: SWORN,
    title: 'WHAT’S IT FOR?', card: false,
    beats: [
      { random: [
        ['She doesn’t take it. She gets a pair of tongs from the bench, and she takes it with those.', 'flight: Is it going to go off?', 'player: It’s a gift!', 'flight: That’s not what I asked.'],
        ['She turns the bag over twice, looking for what’s wrong with it. Then she opens it, and there isn’t anything wrong with it, and that’s worse.', 'flight: These are the good ones. Why would you do that? What have you done?'],
      ] },
      'You tell her that you haven’t done anything.',
      { if: WINGS, then: ['She uses them. You see one of the rivets on the wing a week later. She’s put a tiny dot of red paint on it, so that she’ll know which ones came from you if it falls off.'], else: ['She uses them. You see one of the rivets on her treadmill a week later. She’s put a tiny dot of red paint on it, so that she’ll know which ones came from you if it falls off.'] },
      { do: { m: { heresy: 4 }, fn: addStrain(-5, 'flight') }, silent: true },
    ],
  },
  {
    id: 'khan.flight.g.sworn2', pool: 'gift:flight:like', once: false, cooldown: 4, priority: 1, when: SWORN,
    title: 'WHAT’S IT FOR?', card: false,
    beats: [
      'flight: Did somebody make you do this?',
      'player: No!',
      'flight: Is it poisoned?',
      'player: No!',
      'She holds it up to the lamp, and she shakes it next to her ear.',
      'flight: Thank you. I’m going to keep this over there, by the extinguisher, until I understand it.',
      { do: { m: { heresy: 3 } }, silent: true },
    ],
  },
];

const giftLines = { flight: {
  love: ['{who} goes completely silent. She’s got it in both hands. “This is aircraft grade,” she says, eventually, to the thing and not to you.', '{who} has it in pieces on the bench before you’ve sat down. It’s how you can tell that she loves it.', '“Did you know that these are magnesium? You didn’t. You had no idea.” She’s grinning at you.'],
  like: ['“This is acceptable,” {who} says. Her ears are straight up.', '{who} puts it on the good shelf, next to the calipers. Not many things get to go there.', '“You didn’t have to do that. You’re not dying, are you?”'],
  neutral: ['{who} turns it over to see how it’s made. “Glue,” she says, sadly.', '“Thank you. I’ll find a use for it.” She will. It’ll be holding up a wing by Friday.', '“What does it do? …It just sits there? Oh. Okay.”'],
  dislike: ['“That’s flammable,” says {who}, and opens a window.', '{who} holds it away from the bench. “It’s shedding.”'],
  repeat: ['“You’ve given me this already. I’ve still got it. I’ve got the date.”', '{who} puts it down next to the other one, and straightens them so that they match. “Now there’s two.”'],
  items: {
    parts: ['“A carbon spar!” {who} says it again, a bit quieter. “A carbon SPAR.” She doesn’t ask you how much it cost.', '{who} pours the rivets out and sorts them by length, and you’ve lost her until dinner.'],
    chocolate: ['{who} eats one, and reads the card, and works out how much you paid for each. “This one was two hundred and ninety yen.” She eats it much slower.', '“It’s seventy percent. It doesn’t say seventy percent of WHAT.” She’s had five.'],
    newest: ['{who} has got the back off it before you’ve told her what it’s called. “Oh, that’s cheating. Look how they’ve done the hinge!”', '“People stood in line for this?” She’s been pressing the same button for ten minutes.'],
    flowers: ['{who} puts them in a fuel can. They’re dead by morning, and she wants to know if that’s normal.'],
    incense: ['“I’ve got forty liters of acetone in here.” {who} puts the box outside in the corridor, and shuts the door on it.'],
    mandarins: ['{who} peels one in a single long strip, and lays it flat, and measures it. Then she eats the lot.'],
    tea: ['{who} makes it in a beaker. “It’s supposed to be ninety-six degrees.” She’s got a probe for it.'],
    seeds: ['“You want Flora. She’s downstairs.” {who} reads the packet, all of it, and asks if she can have one to see how it splits.'],
    phonecard: ['“Who would I ring?” says {who}. She puts it in her wallet, behind her license.'],
    chess: ['{who} does the first twelve in her head. “These are only levers,” she says, very pleased.'],
  },
} };

const HOMEBODY = { all: [COUSIN, { calYear: { lte: 2004 } }] };
const castLife = { flight: {
  goals: [
    { when: all(COUSIN, WINGS), text: 'Get forty meters out of the gray one.' },
    { when: COUSIN, text: 'Beat Air Shakur’s time. On paper would do.' },
    { when: COUSIN, text: 'Find out who’s been at the pickles.' },
    { when: COUSIN, text: 'Fix the left arm.' },
    { when: all(COUSIN, { bond: 'flight', gte: 30 }), text: 'Get Khan to eat something green.' },
    { when: all(COUSIN, { flag: 'fl_crash' }, { notFlag: 'fl_flew' }), text: 'Build it again, stronger at the root.' },
    { when: SWORN, text: 'Lose Khan.' },
    { when: all(SWORN, HATE(45)), text: 'Beat every single one of them, and make Khan watch.' },
    { when: SORRY, text: 'Ninety degrees, on the left ankle.' },
  ],
  reach: (game, b) => {
    const f = game.state.flags;
    if (!b.met || f.fl_gone || f.fl_shut || f.kHome === 'steppe') return 0;
    if (f.oath === 'flight' && (f.oathOut || f.oathLost)) return 0;
    const base = Math.min(0.6, 0.3 + b.bond / 200) * Math.max(0.2, 1 - (f.trouble || 0) / 110);
    if (f.oath !== 'flight' || f.oathAfter === 'sorry') return base;
    return base * (b.rivalry < 45 ? 0.55 : 0.2);
  },
  mailRate: (game, b) => {
    const f = game.state.flags;
    if (!b.met || f.fl_gone || f.fl_shut) return 0;
    if (f.oath === 'flight' && f.oathOut) return 0.04;
    return 0.12 + Math.max(0, b.bond) / 500;
  },
  mail: [
    // cousin
    { id: 'kf.stool', when: HOMEBODY, text: 'i’ve got a second stool now. you don’t have to sit on the lathe' },
    { id: 'kf.decibel', when: all(COUSIN, ROOM214), text: 'you were 74 at 5:10 this morning. that’s up three' },
    { id: 'kf.toe', when: all(COUSIN, { lastRace: { recent: 2 } }), weight: 16, text: ['you land on your outside toe', 'it’s costing you two meters a furlong. fix it'] },
    { id: 'kf.won', when: all(COUSIN, { lastRace: { won: true, recent: 2 } }), weight: 24, text: ['you won', 'i was in the stand. i had a flask. you didn’t look up'] },
    { id: 'kf.lost', when: all(COUSIN, { lastRace: { won: false, recent: 2 } }), weight: 16, text: ['that was a bad race', 'you’ve still got the best last 200 out of anyone i know. i’ve got it written down'] },
    { id: 'kf.pickle', when: all(COUSIN, FLORA_HERE), text: 'there were eleven slices and now there are four. i know it’s you' },
    { id: 'kf.incense', when: all(COUSIN, DORM), text: ['stop leaving incense at my door', 'if it’s for me you can just say so'] },
    { id: 'kf.goat', when: COUSIN, text: 'what does a goat weigh. i need it for something' },
    { id: 'kf.goat2', when: all(COUSIN, { seen: 'khan.flight.goats' }), once: true, text: 'my father has put your goat on the fridge and not mine' },
    { id: 'kf.pigeon', when: COUSIN, once: true, text: ['do you know anything about birds', 'one has come in. it’s sitting on the big wing and i think it’s judging me'] },
    { id: 'kf.bolt', when: all({ seen: 'khan.flight.object' }, { flag: 'oath', eq: 'luft' }, ROOM214), once: true, text: 'please tell your roommate that she can use the bolt i gave her. it’s rated for 300 kilos' },
    { id: 'kf.knee', when: COUSIN, text: 'your knee clicks on the stairs. it didn’t in march. get it looked at' },
    { id: 'kf.sleep', when: all(COUSIN, { stressTier: ['strained', 'breaking'] }), weight: 22, text: ['you looked like shit today', 'come and lie on my floor if you want. i won’t talk'] },
    { id: 'kf.dick', when: all(COUSIN, { bond: 'flight', gte: 25 }), text: 'i said you sing like a drain. sorry that was a dick thing to say. it’s only the high ones' },
    { id: 'kf.river', when: all(COUSIN, NEAR), text: 'wind’s southwest, four. i’m at the river until six if you want to hold something' },
    { id: 'kf.shakur', when: COUSIN, text: 'air shakur has got a new single out. it’s good. i want to be sick' },
    { id: 'kf.compliment', when: all(COUSIN, { bond: 'flight', gte: 30 }), text: ['your ankles are really strange', 'that’s a compliment. let me study you'] },
    { id: 'kf.food', when: all(COUSIN, NEAR), text: 'did you eat. i forgot to and it made me think of you' },
    { id: 'kf.cast', when: all(COUSIN, { flag: 'fl_crash' }, { calYear: 2003 }), weight: 20, text: 'typing with one hand is so slow. how do you open a jar' },
    { id: 'kf.twist', when: all(COUSIN, { flag: 'fl_crash' }, { notFlag: 'fl_flew' }, after(2004, 0)), text: 'it still twists. fuck' },
    { id: 'kf.flew', when: all(COUSIN, { flag: 'fl_flew' }), once: true, weight: 20, text: ['i keep thinking about the six seconds', 'thank you for holding the wire. you didn’t let go early'] },
    { id: 'kf.flora', far: true, when: all(COUSIN, FLORA_GONE), text: 'flora rang. she asked if you’re eating. i said yes so please do' },
    { id: 'kf.table', when: all(COUSIN, NEAR, { calYear: { gte: 2004 } }), text: 'it’s the agnes table on sunday. it might just be me' },
    { id: 'kf.expelled', when: all(COUSIN, { flag: 'expelled' }), once: true, weight: 30, text: ['i’ve written to the director', 'i said you’re a menace and that i’d like you back'] },
    { id: 'kf.steppe', far: true, when: all(COUSIN, STEPPE), weight: 20, text: ['what time is it there', 'i’ve set the second clock but i don’t know if you do daylight saving'] },
    { id: 'kf.steppe2', far: true, when: all(COUSIN, STEPPE), text: 'it’s very quiet at 5am. i’ve been waking up for it out of habit' },
    { id: 'kf.mywin', far: true, when: all(COUSIN, { castRace: { id: 'flight', won: true } }), weight: 40, cooldown: 2, text: ['i won', 'you can say well done now'] },
    { id: 'kf.mylose', far: true, when: all(COUSIN, { castRace: { id: 'flight', won: false } }), weight: 14, cooldown: 8, text: 'i went at the 400 again. don’t say anything' },
    // sworn
    { id: 'ks.log', when: all(SWORN, DORM), text: 'you were four minutes early this morning. i wasn’t ready' },
    { id: 'ks.wrong', when: SWORN, text: 'it was 12.4. i’ve got it on tape. it was 12.4' },
    { id: 'ks.why', when: all(SWORN, { rivalry: 'flight', lt: 45 }), text: ['did i do something', 'i’ve been through the book and i can’t find it. if you tell me the date i can look it up'] },
    { id: 'ks.fuck', when: all(SWORN, HATE(40)), text: 'i hope you fall down a well' },
    { id: 'ks.well', when: all(SWORN, HATE(40)), text: 'i’ve looked up how deep a well has to be. it’s only eleven meters' },
    { id: 'ks.spell', when: SWORN, text: 'it’s “disgrace to the family.” you’ve spelled family wrong on my door' },
    { id: 'ks.faster', when: all(SWORN, HATE(30)), text: ['i took two tenths off it today', 'i was thinking about your face'] },
    { id: 'ks.won', when: all(SWORN, { castRace: { id: 'flight', won: true } }), weight: 40, cooldown: 2, text: ['i won', 'go on then. tell me what was wrong with it'] },
    { id: 'ks.lost', when: all(SWORN, { castRace: { id: 'flight', won: false } }), weight: 24, cooldown: 4, text: 'i know. i know. you don’t have to come up' },
    { id: 'ks.sleep', when: all(SWORN, STRAIN({ gte: 45 })), weight: 18, text: 'can you do it at six tomorrow instead of five. just the once' },
    { id: 'ks.taste', when: all(SWORN, STRAIN({ gte: 65 })), weight: 18, text: 'everything tastes like pennies. is that something you did' },
    { id: 'ks.missed', when: all(SWORN, STRAIN({ gte: 55 })), text: ['you didn’t come today', 'are you ill'] },
    { id: 'ks.sunday', when: all(SWORN, { flag: 'fl_graph', eq: 'agreed' }), weight: 16, text: 'it’s sunday tomorrow. there’s cake. it’s a normal cake' },
    { id: 'ks.sorry', when: SORRY, weight: 24, text: ['you used 104 words yesterday', 'i’ve let you off'] },
    { id: 'ks.sorry2', when: SORRY, weight: 24, once: true, text: 'eighty four degrees. the doctor clapped' },
    { id: 'ks.again', when: AGAIN, weight: 24, text: 'the leg’s fine. come at five' },
    { id: 'ks.drop', when: DROPPED, weight: 24, text: 'i still wake up at ten to five. what do you do with the time' },
    { id: 'ks.drop2', when: DROPPED, weight: 24, once: true, text: 'did you think i couldn’t have done it' },
  ],
  hesitateMail: [
    { when: COUSIN, text: ['are you doing anything tonight', 'you probably are'] },
    { when: COUSIN, text: 'i was going to ask you up but then i saw what time it was' },
    { when: all(COUSIN, WINGS), text: ['it flew thirty eight meters', 'you’d have liked it'] },
    { when: SWORN, text: 'i was going to ask you something. it doesn’t matter what' },
  ],
  invites: [
    { kind: 'hangar', when: all(COUSIN, DORM), text: 'Flight, through the door, “I need somebody to hold the other end of the wing. It has to be tonight. The glue’s mixed.”' },
    { kind: 'hangar', when: all(COUSIN, DORM), text: 'Flight has asked if you’ve got strong arms. She wants them at the hangar at eight.' },
    { kind: 'test', when: all(COUSIN, NEAR), text: '“riverbank. seven. wear shoes you can run in”' },
    { kind: 'test', when: all(COUSIN, NEAR), text: 'Flight’s standing outside in her enormous parka with a glider under her arm. She wants you to throw it for her.' },
    { kind: 'workshop', when: all(COUSIN, DORM), text: 'Flight wants you to come up. She says that it’s about the wind tunnel, and it isn’t.' },
    { kind: 'workshop', when: all(COUSIN, DORM, { bond: 'flight', gte: 25 }), text: '“i’ve wiped the stool”' },
    { kind: 'visit', when: all(COUSIN, NEAR), text: '“Are you busy? I’m not busy. I’ve finished being busy.” Flight would like to see you.' },
    { kind: 'visit', when: all(COUSIN, NEAR, { calYear: { gte: 2004 } }), text: '“would you come over tonight. there’s no reason”' },
    { kind: 'visit', when: SWORN, text: '“can we talk. tonight. i’ve written it down so it won’t take long”' },
    { kind: 'visit', when: all(SWORN, HATE(40)), text: 'There’s a paper airplane on your floor. It says “MY ROOM. EIGHT. BRING NOTHING.”' },
    { kind: 'visit', when: SORRY, weight: 30, text: '“you’ve got 40 words left over from today. you could use them up here”' },
  ],
  lines: {
    train: ['Flight has worked out her perfect stride to the millimeter. She’s run it exactly once.', { when: SWORN, text: 'Flight ran until the lights went off, and then she ran with a flashlight.' }, { when: SWORN, text: 'Flight has done the hill forty times today. She’s keeping a tally on the fence.' }],
    rest: [{ when: COUSIN, text: 'Flight meant to lie down for ten minutes. That was yesterday.' }, { when: SWORN, text: 'Flight slept in the library, behind the atlases, with a chair against the door.' }],
    out: ['Flight went to the junk market with four thousand yen and came back with a propeller and no money for the bus.', 'Flight spent the afternoon at the end of the runway at Chōfu, timing the planes.'],
    see: {
      flora: [{ when: COUSIN, text: 'Flight told Flora about ball bearings for two hours. Flora knitted most of a sleeve.' }, { when: SWORN, text: 'Flight asked Flora if she’s boring. She wanted a yes or a no.' }],
      caviar: [{ when: COUSIN, text: 'Flight timed Caviar over two hundred meters, checked the watch, and bought another watch.' }],
      manowar: [{ when: COUSIN, text: 'Man O’ War asked Flight if she could build her a jetpack. Flight’s got as far as page nine.' }],
      konig: [{ when: COUSIN, text: 'König corrected Flight’s posture, and Flight corrected König’s chair.' }],
      luft: [{ when: COUSIN, text: 'Flight measured Lüft’s ears with a caliper. Lüft let her, for a pastry.' }, { when: SWORN, text: 'Flight asked Lüft what kind of earplugs she uses.' }],
    },
  },
} };

const chatter = { flight: [
  { when: all(HOME, WINGS), text: 'Flight explains lift to you with a sheet of paper, a hairdryer, and a slice of ham. You ate the ham. She has to start again.' },
  { when: HOME, text: 'Flight’s cutting foam, so you hold the vacuum cleaner. She talks the entire time and you can’t hear a word of it. You nod whenever she looks up.' },
  { when: HOME, text: 'You ask Flight if there’s a saint for wings. She says that there’s Bernoulli. You put him down between the thirty-first and the thirty-second.' },
  { when: HOME, text: 'Flight makes you stand in front of the box fan with your arms out. “You’ve got a terrible shape,” she says. “I mean for air. I like it otherwise.”' },
  { when: HOME, text: 'You label all of Flight’s drawers for her. She tells you that they’re wrong, and that the third one’s “resistors” and not “small beasts,” but she leaves it.' },
  { when: HOME, text: 'Flight’s teaching you to solder. You’ve got a burn on every finger, and you’ve attached a spoon to a clock. She turns it over. “That’s actually a clean joint.”' },
  { when: COUSIN, text: 'You run with Flight. She counts her steps out loud, and you sing, and by the second lap she’s counting in time with it. She doesn’t notice until you change the hymn.' },
  { when: COUSIN, text: '“Would you rather have wings or a tail?” says Flight. You tell her that you’ve already got a tail. “I meant a proper one. With a rudder.”' },
  { when: COUSIN, text: 'You and Flight argue about whether a goat could be taught to glide. It takes up most of the afternoon, and by the end of it she’s only worried about the landing.' },
  { when: all(COUSIN, NEAR), text: 'Flight’s bought a bag of broken watches for three hundred yen. You sort the hands from the faces for her, and she tells you which ones died of water.' },
  { when: all(COUSIN, NEAR), text: 'You take Flight to eat buuz in Sumida. She cuts one open to see how the soup got in. She’s eaten thirty by the time she’s satisfied.' },
  { when: all(COUSIN, NEAR, { flag: 'life_drum' }), text: 'Flight times you on the drum game at the arcade. She says that you’re eleven milliseconds early on the reds. You beat your own record, and she shouts louder than you do.' },
  { when: all(COUSIN, { bond: 'flight', gte: 35 }), text: 'Flight falls asleep on your shoulder on the last train, with her mouth open. You go four stops past yours, because you didn’t want to move.' },
  { when: all(COUSIN, { bond: 'flight', gte: 35 }), text: '“You can tell me to stop talking,” says Flight. “If you want. I’d rather that you said.” You tell her to go on about the bolts.' },
  { when: all(COUSIN, OUTSIDE), text: 'Flight walks past the church every Thursday on her way to nowhere. She always happens to have a spare rice ball.' },
  { when: all(COUSIN, { calYear: { gte: 2005 } }, NEAR), text: 'Flight’s teaching the first-years to fold a proper dart. She’s got eleven of them in the yard, all running the same way. She’s hoarse, and she’s never looked so well.' },
  { when: all(SWORN, DORM), text: 'Flight doesn’t look up. “I’m not doing anything wrong,” she says. “I’m just sitting here.” You sit down across from her, and she lasts four minutes.' },
  { when: all(SWORN, NEAR), text: 'You find Flight at the end of a session, and she tells you her splits before you can ask, one after the other, with her eyes on your boots.' },
  { when: all(SWORN, NEAR), text: 'You have a rice ball. Flight has a rice ball. You eat them at opposite ends of a bench, and there’s a paper bag between you that both of you are pretending is a wall.' },
  { when: all(SWORN, NEAR, HATE(50)), text: '“I dreamed that you died,” says Flight. “I had to do the eulogy. I got a standing ovation.” She seems to have been saving it up all week.' },
  { when: all(SWORN, NEAR, HATE(50)), text: 'Flight’s got a photo of you on her wall now. It’s got holes in it. She’s drawn rings around the holes, and written the distance next to each.' },
  { when: all(SWORN, NEAR, STRAIN({ gte: 50 })), text: 'Flight’s peeling a mandarin. She gets the skin off, and she looks at it, and she eats the skin. You don’t think that she’s noticed.' },
  { when: all(SWORN, NEAR, STRAIN({ gte: 50 })), text: 'You raise your hand to scratch your ear, and Flight’s already got her arms over her head.' },
  { when: all(SORRY, NEAR), text: 'You carry Flight’s bag to the track. You used up all your words by breakfast, so you point at things, and she says “cloud,” “dog,” “bus,” and she’s nearly smiling.' },
  { when: all(DROPPED, NEAR), text: 'Flight’s doing a crossword with the radio on. You sit there. She asks you for a seven-letter word for “finished,” and neither of you can think of one.' },
  { when: all(DROPPED, NEAR), text: 'Flight wants to know if you’ve got someone else now. You say no. “Good,” she says, and then, “I mean, good for them.”' },
] };

const socialGate = { flight: { req: { all: [{ notFlag: 'fl_gone' }, { notFlag: 'fl_shut' }, { not: { all: [F, { flag: 'oathOut' }] } }] }, reason: 'She can’t see you.' } };

export default {
  push: { flight: { open: PUSH_OPEN, methods: PUSH_METHODS } },
  raceday: { flight: RACEDAY },
  events: [
    ...COUSIN_STORY, ...COUSIN_SOCIAL, ...COUSIN_EVENING, ...COUSIN_INVITES,
    ...SWORN_STORY, ...SWORN_SOCIAL, ...SWORN_EVENING, ...SWORN_INVITES,
    ...BREAKS, ...AFTER, ...GIFTS,
  ],
  castLife, giftLines, chatter, socialGate,
  // Her Derby is on the busiest turn of 2002, so where she came is kept for the scene.
  hooks: { turnStart: (game) => {
    const r = (game.state.lastCastResults || []).find((x) => x.id === 'flight' && x.raceId === 'tokyo-yushun');
    if (r && game.state.time.year === 2002) game.state.flags.fl_derby = r.place;
  } },
};
