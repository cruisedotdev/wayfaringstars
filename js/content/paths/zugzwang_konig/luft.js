// Zugzwang König's career: Lüft (pass 3, writer D; docs/konig/BRIEF.md §5 D).
//
// Lüft is the player in her own career (paths/eureka_luft/). Here she's someone König can reach or
// lose: Seat 7, found at the Director's gate; rising (a graded win in 2003, a G1 in 2004); habits
// König sees and can't change; hyperacusis, so König's steel soles are loud to her. She calls König
// "Koni’" when it's warm, "Zugzwang" when it isn't, "Heiress" / "Head of Estate" when she's cold.
//
// Bond and rivalry with her decide the graduation verdict (mech.js luftVerdict, PLAN §1, 49):
//   bond 60+ & rivalry 60+ → canon (hails no one) · rivalry 60+ → crown (comes for it in 2005) ·
//   bond 60+ → home (follows König to Bavaria) · neither → own (luftHail 'tracen', or 'free' if
//   luftDrinking). Socializing raises bond by itself; rivalry comes from the races, the chess, the
//   track, and the hard choices below.
//
// Flags set here (BRIEF §2): luftShutOut (she won't see König), luftDrinking, klTogether / klBroken
// (Khan × Lüft, on top of the klFate coin), luftKnowsZange, luftChallenge.
// Private bookkeeping (luft* prefix, read only here): luftShutAt (absolute turn of the last
// shut-out), luftRubber (rubber glued over König's heel plates), luftSpurs ('silver' | 'brass'),
// luftTerms ('beat' | 'win' | 'yours'), luftBeatMe (count), klKept (König told Khan no).

const PROGRAM = { phase: 'program' };
const POST = { phase: 'post' };
// Lüft at the Institute after the Program.
// (2005+: after a war recall luftHail can be set while she's still at Tracen.)
const BAV = { all: [POST, { flag: 'luftHail', eq: 'house' }, { calYear: { gte: 2005 } }, { here: 'luft' }] };
// …as the challenger, before the Krönungsrennen is run.
const CHALLENGER = { all: [BAV, { flag: 'luftEnd', eq: 'crown' }, { notFlag: 'crownRun' }] };
// …at home for good: she followed König, or she knelt.
const BAV_WARM = { all: [BAV, { any: [{ flag: 'luftEnd', eq: 'home' }, { flag: 'crownKept' }] }] };
// …in Japan, writing.
const AWAY = { all: [POST, { flag: 'luftHail', in: ['tracen', 'free'] }, { calYear: { gte: 2005 } }] };
const KRONUNG = 'konigsstatten-kronungsrennen';
// The Krönungsrennen has its own scenes (the crown run here; the house race in post.js).
const NOT_KRONUNG = { not: { raceId: KRONUNG } };

// She's out hurt (the attack at the Star Exchange Cup: zange.js, hurtNpc).
const HURT = { fn: (ctx) => { const s = ctx.game.state; const n = s.world?.npcs?.luft; return !!n && (n.hurtT ?? -1) > (s.world?.t ?? 0); } };
// The door shuts: luftShutOut, stamped so the reopening can wait.
const SHUT = { do: { flags: { luftShutOut: true }, fn: (ctx) => { ctx.game.state.flags.luftShutAt = ctx.game.state.absTurn; } }, silent: true };
const shutFor = (n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags.luftShutAt ?? -99) >= n });

const nth = (n) => {
  const sx = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (sx[(v - 20) % 10] || sx[v] || sx[0]);
};
// Lüft's result in last turn's world races (the turn trigger plays the turn after).
const luftResult = (ctx, pred = () => true) => (ctx.game.state.lastCastResults || []).find((r) => r.id === 'luft' && pred(r)) || null;
const LUFT_WON_GRADED = { castRace: { id: 'luft', won: true, grade: ['G1', 'G2', 'G3'] } };

// ═════════════════════════ SEAT 7 (the intake, Late January 2002) ═════════════════════════
// year1.js konig.y1.seat7 has Linder tell König who has Seat 7, and König stop outside 214 without
// knocking. This is the first time they speak: the camera flipped on Lüft's luft.y1.ceremony.

const ARRIVAL = [
  {
    id: 'konig.luft.intake', at: { calYear: 2002, turn: 1 }, priority: 85,
    title: 'THE EXCHANGE HALL', sub: 'Star Exchange intake ceremony',
    beats: [
      'They open the Star Exchange Program in the great hall, with a brass band for twelve foreign stars.',
      'You like brass bands. You keep your face still anyway.',
      'The seats go up one at a time. Man O’ War waves at the hall. Black Caviar flinches when it cheers, and then apologizes to the girl next to her for flinching.',
      'announcer: And from Königsstätten Bayern, the Heiress, Zugzwang König.',
      'The hall goes quiet when you stand. Your soles cross the boards in three steps, steel on wood.',
      'From the stage you look for her, and you find her at the very back, against the wall, with her fingers pressed into her ears. The tuba is twenty meters away and she’s still pressing.',
      'When they call seat seven she walks up with her hands over her ears. She takes them away for the handshake and puts them straight back.',
      '--',
      'Afterwards you wait for her in the corridor with your hands behind your back.',
      'She sees you from the door of the hall and stops. Then she keeps walking, because there isn’t another way out.',
      { if: { flag: 'hearing', eq: 'codex' }, then: [
        'player: You came.',
        'luft: You thought I wouldn’t?',
        'player: You said you’d burn the house down.',
        'luft: So? I still might.',
        'luft: I didn’t come here for you, by the way. In case you thought that.',
        { prompt: 'Your sister, after six months.', choice: [
          { text: '“No. You came to race me.”', do: { rivalry: { luft: 6 } },
            then: [
              'luft: …Yeah. Maybe.',
              'player: Good. It’s good. Don’t keep me waiting.',
            ] },
          { text: '“Then why are you here?”', do: { rivalry: { luft: 3 }, bond: { luft: 2 } },
            then: [
              'luft: Because it was the only school in this whole country I’d heard of. Don’t flatter yourself, Heiress.',
              'She goes past you. Her shoulder doesn’t touch yours, and she makes sure of it.',
            ] },
          { text: '“Then stay out of my way.”', do: { rivalry: { luft: 8 }, bond: { luft: -4 } },
            then: [
              'luft: Oh, gladly.',
              'She goes. She doesn’t speak to you again that week, or the week after.',
              SHUT,
            ] },
        ] },
      ], else: [
        'player: You came.',
        'You look at her for a long time. She’s thinner. Her ears haven’t come up since the band.',
        'player: You’re thin. Ibaraki didn’t feed you.',
        'luft: Ibaraki was fine, Koni’.',
        { if: { flag: 'hearing', eq: 'shout' }, then: [
          'luft: I’m going to earn it back. All of it. The name, the yard, everything they took.',
          { prompt: 'Your sister, after six months.', choice: [
            { text: '“Then earn it.”', do: { bond: { luft: 6 } },
              then: ['Your hand comes up an inch toward her arm. Then you remember the corridor is full of people, and you put it back.'] },
            { text: '“You don’t have to earn anything from me.”', do: { bond: { luft: 8 } },
              then: ['luft: Not from you, dummy. From them.', 'luft: But… okay. Thanks.'] },
            { text: '“Earn it on the track. Against me.”', do: { rivalry: { luft: 6 }, bond: { luft: 2 } },
              then: ['luft: That was the plan, Koni’.'] },
          ] },
        ], else: [
          'luft: Did you ever find out who pushed me?',
          { prompt: 'Your sister, after six months.', choice: [
            { text: '“Not yet. I haven’t stopped looking.”', do: { bond: { luft: 5 } },
              then: ['Your tail cracks once against the wall, angry, and not at her. She sees it.', 'luft: Okay.'] },
            { text: '“Leave that to me.”', do: { rivalry: { luft: 4 } },
              then: ['luft: It’s my head, Zugzwang. It was my head on the stairs.'] },
            { text: 'Say nothing.', do: { rivalry: { luft: 5 }, bond: { luft: -2 } },
              then: ['luft: Yeah. You’re good at that.', 'She goes around you and down the corridor.'] },
          ] },
        ] },
      ] },
    ],
  },
  {
    // The first time König goes to see her (Socialize), in Room 214 with Khan.
    id: 'konig.luft.s.first', pool: 'social:luft', once: true, priority: 10, when: { all: [PROGRAM, { calYear: 2002 }] },
    title: 'ROOM 214', sub: 'Dormitory B', card: false,
    beats: [
      'You go to Room 214, two doors down from yours. This time you knock.',
      'Her roommate opens the door before you’ve finished: Agnes Khan, with a rosary of wooden beads wound twice around one wrist and incense burning on the shelf behind her in front of three little wooden goddesses.',
      'khan: The sister! The tall one! Come in, you towering steel-footed thing, she’s been lying there all day being gloomy at the ceiling!',
      'On the far bed Lüft takes one earplug out, wincing.',
      'luft: Khan. Inside voice. Please.',
      'khan: Sorry! Sorry, duchess.',
      'She drops to a whisper that’s still louder than most people talk, and sits on her own bed to watch.',
      { if: { flag: 'hearing', eq: 'shout' }, then: ['luft: Hey. Sit wherever. Not on Khan’s side, she’ll bless you.'],
        else: [{ if: { flag: 'hearing', eq: 'silent' }, then: ['luft: What.'],
          else: ['luft: If you’re here for the house, you can go back to it.'] }] },
      { prompt: 'What do you say to her?', choice: [
        { text: '“Do you need anything?”', do: { bond: { luft: 3 } },
          then: [
            'luft: Like what?',
            'player: Anything.',
            'luft: Earplugs. The good ones. The ones at the konbini are garbage.',
            'There’s a box of the good ones in your trunk, foam ones from a pharmacy in Munich. You bought them the week of the hearing and never gave them to her. You bring them over that night.',
            'khan: And food! She doesn’t eat! I will sit on her!',
          ] },
        { text: '“Run with me tomorrow. Five o’clock.”', do: { rivalry: { luft: 4 }, bond: { luft: 1 } },
          then: [
            'luft: Five. In the morning. Dude, I just got here.',
            'player: Then you’re rested.',
            'luft: …Fine. Not in those boots, though.',
          ] },
        { text: '“Sit up. Back straight.”', do: { rivalry: { luft: 3 } },
          then: [
            'That’s Mother’s line. It comes out of your mouth before you can stop it.',
            'Lüft sits up anyway, out of habit, then catches herself and lies back down.',
            'luft: You sound exactly like her. That’s so creepy.',
          ] },
      ] },
      { do: { meet: ['khan'] }, silent: true },
    ],
  },
  {
    // Shut out at the intake (luftShutOut): she comes to König's door herself, about the boots.
    id: 'konig.luft.door', trigger: 'turn', group: 'luft', priority: 35, chance: 0.4,
    when: { all: [{ flag: 'luftShutOut' }, { notFlag: 'luftKnowsZange' }, PROGRAM, { any: [{ all: [{ calYear: 2002 }, { turn: { gte: 4 } }] }, { calYear: { gte: 2003 } }] }] },
    title: 'YOUR BOOTS', sub: 'Room 216 · 23:10',
    beats: [
      'Lüft is at your door at ten past eleven at night. She hasn’t said a word to you since the intake.',
      'Caviar sees who it is and goes to brush her teeth, for a very long time.',
      'luft: Your boots.',
      'player: What about them?',
      'luft: You walk past my door eleven times a day. I counted. Eleven times, steel on stone, and every single one goes straight through my skull.',
      'luft: I’m not here to make up. I’m here about the boots.',
      { prompt: 'She’s in your doorway with her arms crossed.', choice: [
        { text: '“I’ll use the other stairs.”', do: { bond: { luft: 4 } },
          then: [
            'luft: …Okay.',
            'luft: That’s it? Okay?',
            'player: It’s longer that way. I don’t mind.',
            'She stands there a while, waiting for the catch. Then she says goodnight, and goes, and leaves her own door open behind her.',
          ] },
        { text: '“They’re in the codex. Steel.”', do: { rivalry: { luft: 5 }, bond: { luft: 1 } },
          then: [
            'luft: The codex can kiss my ass.',
            'player: Probably.',
            'luft: …Did you just agree with me?',
            'player: I said probably.',
            'She snorts, and it nearly turns into a laugh before she can stop it.',
          ] },
        { text: '“Come in. Sit down.”', do: { bond: { luft: 3 } },
          then: [
            'luft: I said I’m not here to make up.',
            'player: You said you’re here about the boots. Sit down and talk about the boots.',
            'She sits on Caviar’s bed. You talk about the boots for twenty minutes, then the Institute, then nothing much, until Caviar knocks on her own door to be let back in.',
          ] },
      ] },
      { do: { flags: { luftShutOut: false } }, silent: true },
    ],
  },
];

// ═════════════════════════ THE PROGRAM: Socialize ═════════════════════════

const SOCIAL = [
  {
    id: 'konig.luft.s.coffee', pool: 'social:luft', once: true, priority: 2, when: PROGRAM,
    title: 'BURNT', sub: 'Room 216', card: false,
    beats: [
      'Lüft wants coffee. She comes to your room for it, because she knows you roast your own.',
      'You roast the beans in a pan on the hot plate Caviar isn’t supposed to know about, and grind them by hand. It takes twenty-five minutes. Lüft watches the whole thing from Caviar’s bed.',
      'luft: They’re black.',
      'player: They’re supposed to be.',
      'luft: No, I mean they’re black black. That’s charcoal, Koni’.',
      'player: It’s a dark roast.',
      'She takes one sip and makes a face.',
      'luft: It tastes like a tire fire.',
      'player: It’s a dark roast.',
      'luft: It’s a tire fire, Koni’.',
      'player: Give it back.',
      'luft: No. I’m drinking it.',
      'She drinks the whole cup, making a face at every sip, and holds it out for more.',
      'caviar: (coming in from her nine o’clock call) Sorry, is something on fire? Should I get someone?',
      { do: { m: { stress: -3 } }, silent: true },
    ],
  },
  {
    id: 'konig.luft.s.boots', pool: 'social:luft', once: true, priority: 3, when: { all: [PROGRAM, { notFlag: 'luftRubber' }] },
    title: 'STEEL', sub: 'The corridor · Dormitory B', card: false,
    beats: [
      'You and Lüft are walking back from the cafeteria. The corridors in Dormitory B are stone.',
      'Every step you take rings off them. You’ve never noticed. You grew up with two hundred pairs of them at 04:30.',
      'Lüft notices. Her ears are pinned back, and halfway down the corridor she drops behind you, a stride, then two, so she isn’t right on your heels.',
      'luft: It’s fine. Keep walking.',
      { prompt: 'She’s three steps behind you now.', choice: [
        { text: 'Glue rubber over your heel plates.', do: { bond: { luft: 5 }, flags: { luftRubber: true } },
          then: [
            'That night you buy a strip of black rubber and a tube of glue at the hardware shop by Fuchū station, and do both heels at your desk while Caviar holds her lamp over them.',
            'The codex says steel on the track. It doesn’t say anything about corridors.',
            'Next day Lüft comes round the corner on the stairs and nearly walks into you. She didn’t hear you coming. She looks down at your boots, then up at you.',
            'luft: Since when?',
            'player: Last night.',
            'luft: The house is gonna lose its mind, Koni’.',
            'player: The house isn’t here.',
          ] },
        { text: 'Walk on the balls of your feet the rest of the way.', do: { bond: { luft: 2 } },
          then: [
            'You walk on your toes. It takes a lot of concentration when you’re 186 centimeters tall.',
            'luft: Your calves are gonna explode.',
            'player: Then walk faster.',
          ] },
        { text: 'Keep walking. It’s the house’s steel.', do: { rivalry: { luft: 3 } },
          then: [
            'She stays three steps back all the way to the stairs, with one hand cupped over her left ear.',
            'luft: Thanks, Zugzwang. Really.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.luft.s.ibaraki', pool: 'social:luft', once: true, priority: 2, when: PROGRAM,
    title: 'IBARAKI', sub: 'The outer track', card: false,
    beats: [
      'You ask Lüft about Ibaraki. She’s been at Tracen for weeks and she hasn’t said a word about it.',
      'luft: It was fine.',
      'player: You said that already.',
      'luft: Because it was fine. It’s a wooden house two streets from the sea. My grandparents don’t talk much. Not to me, anyway.',
      'player: Did they feed you?',
      'luft: Goddesses. Yes, Koni’, they fed me. There was rice. There was so much rice.',
      'luft: There’s a speaker by the fishermen’s co-op that plays a kids’ song at five every day, so the kids know to go home. Every day, the same song. The walls are paper. I heard it in my teeth.',
      'She hums four notes of it, then stops.',
      'luft: I’m not going back there.',
      { choice: [
        { text: '“Then don’t. Win here.”', do: { bond: { luft: 2 }, rivalry: { luft: 2 } },
          then: ['luft: Yeah. That’s kind of the plan, genius.'] },
        { text: 'Ask about her mother.', do: { bond: { luft: 4 } },
          then: [
            'Her birth mother was Japanese, from that coast. That’s all anyone in the house ever told you.',
            'luft: Nobody’ll tell me anything. There’s a clean square in the dust on the shrine shelf where a photo used to be. That’s it. That’s all I got.',
            'You don’t have anything to say to that. You stand at the rail with her until the floodlights go off.',
          ] },
        { text: 'Say nothing. Let her talk.', do: { m: { stress: -2 } },
          then: ['She talks about the sea for a while, and the cicadas, and the cheerful man on her grandfather’s radio who counts to eight every morning. You let her.'] },
      ] },
    ],
  },
  {
    // König's clue from the prologue (prologue.js: stairsClue 'steel', stairsOath).
    id: 'konig.luft.s.stairs', pool: 'social:luft', once: true, priority: 4,
    when: { all: [PROGRAM, { any: [{ flag: 'stairsOath' }, { flag: 'stairsClue' }] }] },
    title: 'FORTY-ONE', sub: 'The outer track · after dark', card: false,
    beats: [
      'You tell Lüft you need to talk to her about the stairs. She says “Okay,” in a voice that means it isn’t.',
      { if: { flag: 'luftRubber' }, then: ['You walk the outer track. With the rubber on your heels, she walks right beside you.'],
        else: ['You walk the outer track. She keeps to the inside, away from your boots.'] },
      'player: I was on the floor above. I heard you fall.',
      'luft: I know.',
      'player: I came down a flight. Below me, on the landing, a door shut.',
      { if: { flag: 'stairsClue', eq: 'steel' }, then: [
        'player: Before it shut, a step. One steel sole, heel first. Then the door.',
        'Lüft stops walking.',
        'luft: Steel. Like ours.',
        'player: Like ours.',
      ] },
      'luft: You never told me that.',
      'player: You were in the hospital. Then you were in Ibaraki.',
      'luft: They have phones in Ibaraki, Zugzwang.',
      'luft: I don’t remember anything. A hand. A small one, between my shoulders. Then I woke up and everything was so loud I wanted to die, and the doctor kept saying “uncomfortable,” twice, every time, and I still don’t know whose hand it was. And now you’re telling me it was one of us. Great. That’s great, Koni’.',
      { if: { flag: 'stairsOath' }, then: ['player: I swore I’d find out who. I haven’t yet. I haven’t stopped.'] },
      { choice: [
        { text: '“I’ll find her.”', do: { bond: { luft: 4 } },
          then: ['luft: Yeah. You said.', 'She doesn’t say she believes you. She doesn’t say she doesn’t, either.'] },
        { text: '“Stay off the stairs at night.”', do: { rivalry: { luft: 3 } },
          then: ['luft: Are you serious? I live on the second floor.', 'player: Then take them with someone.', 'luft: Who? Khan? She takes stairs four at a time, singing.'] },
        { text: 'Hold out your hand.', do: { bond: { luft: 5 } },
          then: [
            'You hold it out the way you used to when she was small and the yard was iced over.',
            'She looks at it for a long time. Then she takes it, and you walk the rest of the lap like that, and neither of you mentions it.',
          ] },
      ] },
    ],
  },
  {
    // Mother's letter (canon: Early February 2003). She's alive; it's written for Lüft.
    id: 'konig.luft.s.letter', pool: 'social:luft', once: true, priority: 6,
    when: { all: [PROGRAM, { calYear: 2003 }, { turn: { gte: 2, lte: 12 } }, { notFlag: 'motherDead' }] },
    title: 'RETURN ADDRESS', sub: 'Room 214', card: false,
    beats: [
      'Lüft has a letter from Mother. She shows it to you before you’ve sat down.',
      'It’s on house paper, with the seal, and it’s four lines long.',
      '~ “I watch all your results. Your left hand is still lazy at the turn. Fix it. I am proud of you. S.”',
      'luft: She hasn’t written once. Not once since the car. And then this.',
      'luft: I’ve read it like eleven times. Khan thinks it’s from a boy.',
      'khan: (from her bed) It has the shape of a love letter! I know the shape!',
      'You read it again. You write to Mother every Sunday, and she writes back: results, the house, the committee, orders. She has never once written “I am proud of you” in any of them. She says it out loud, between two orders, the way she said it at the gate in December. She doesn’t write it down.',
      { choice: [
        { text: '“She’s right about the left hand. Fix it.”', do: { rivalry: { luft: 3 }, bond: { luft: 1 } },
          then: ['luft: Wow. Thanks. Thanks, both of you.'] },
        { text: '“She means it.”', do: { bond: { luft: 4 } },
          then: ['luft: Yeah. I know she means it. That’s why it’s so fucking annoying.', 'She folds it back along the same creases and puts it under her pillow.'] },
        { text: '“She’s never written that to me.”', do: { bond: { luft: 3 }, rivalry: { luft: 3 } },
          then: [
            'Lüft looks at you over the top of the letter.',
            'luft: Seriously?',
            'player: She says it at the rail.',
            'luft: That’s not the same.',
            'player: No.',
          ] },
      ] },
      { do: { meet: ['khan'] }, silent: true },
    ],
  },
  {
    // After the funeral (mother.js has the death and the trip home).
    id: 'konig.luft.s.funeral', pool: 'social:luft', once: true, priority: 8,
    when: { all: [PROGRAM, { flag: 'motherDead' }, { any: [{ all: [{ calYear: 2003 }, { turn: { gte: 16 } }] }, { calYear: { gte: 2004 } }] }] },
    title: 'THE FUNERAL', sub: 'Room 214', card: false,
    beats: [
      'Lüft wants to know about the funeral. Nobody from the house sent her a ticket.',
      'luft: Was it long?',
      'player: Yes.',
      'luft: She’d have hated that.',
      'player: She’d have timed it.',
      'luft: Did anybody say anything… like, real? About her?',
      { choice: [
        { text: 'Tell her the truth.', do: { bond: { luft: 4 } },
          then: [
            'player: They talked about the house. Every one of them. The house, the codex, the blood. Nobody said she was funny.',
            'luft: She was funny. She was so funny, Koni’, and nobody ever believed me.',
          ] },
        { text: 'Show her the ring.', do: { bond: { luft: 5 } },
          then: [
            'You pull the chain out from under your shirt. Mother’s ring is on it, because it doesn’t fit your finger yet.',
            'Lüft holds it in her palm without picking it up.',
            'luft: It’s so small. I forgot her hands were that small.',
            'player: It doesn’t fit me either.',
          ] },
        { text: '“It’s done. Leave it.”', do: { rivalry: { luft: 4 } },
          then: ['luft: Okay. Sorry I asked, Head of Estate.'] },
      ] },
    ],
  },
  {
    id: 'konig.luft.s.cafeteria', pool: 'social:luft', once: true, priority: 1, when: PROGRAM,
    title: 'THE MIDDLE TABLE', sub: 'The cafeteria', card: false,
    beats: [
      'You and Lüft are having lunch. Man O’ War is telling the middle table a story about the Belmont at the top of her lungs, and the middle table screams on cue.',
      'Lüft’s tray rattles under her hand. Her ears are back and they stay back.',
      'luft: Is the egg sandwich at the konbini better than this one, or am I crazy?',
      'player: What?',
      'luft: The egg sandwich. The konbini one has more egg in it. This one’s like ninety percent bread.',
      'player: This one’s cheaper.',
      'luft: It’s free, Koni’. It’s a cafeteria.',
      'player: Then it’s cheaper.',
      'The middle table screams again. Lüft puts an earplug back in halfway through the argument and keeps her other hand over her other ear.',
      'luft: Still worse.',
      { do: { m: { stress: -2 } }, silent: true },
    ],
  },
  {
    // 2004: what it would take. Terms, not an invitation (PLAN §1, 52: she decides alone).
    id: 'konig.luft.s.terms', pool: 'social:luft', once: true, priority: 7,
    when: { all: [PROGRAM, { calYear: 2004 }, { flag: 'head' }] },
    title: 'TERMS', sub: 'The back straight', card: false,
    beats: [
      'Lüft wants to know what it would take to come home.',
      'She asks it on the back straight, with her hands in her tracksuit pockets, looking at the track and not at you.',
      'luft: You’re Head now. You can say. What do I have to do?',
      'player: The codex released you.',
      'luft: I know what the codex did, Zugzwang. I was there. I’m asking what you want.',
      { prompt: 'What do you tell her?', choice: [
        { text: '“Beat me.”', do: { rivalry: { luft: 12 }, flags: { luftTerms: 'beat' } },
          then: [
            'luft: …Okay.',
            'luft: Where?',
            'player: Anywhere they can all see it.',
            'She grins, and it’s the old grin from the yard, from when you were both small and she was about to cheat at something.',
          ] },
        { text: '“Win a G1. A G1 makes you a knight. They can’t argue with a knight.”', do: { bond: { luft: 4 }, rivalry: { luft: 4 }, flags: { luftTerms: 'win' } },
          then: ['luft: Just one?', 'player: One is enough for the codex. It isn’t enough for me.', 'luft: Goddesses. Fine. Two.'] },
        { text: '“I can’t tell you. It has to be yours.”', do: { bond: { luft: 6 }, flags: { luftTerms: 'yours' } },
          then: [
            'luft: That is such a König answer.',
            'player: It’s the true one.',
            'luft: Yeah. I know. That’s what makes it so annoying.',
          ] },
      ] },
    ],
  },
  {
    // Ordinary time. A chance, so her chatter still turns up.
    id: 'konig.luft.s.days', pool: 'social:luft', once: false, cooldown: 3, chance: 0.35, when: PROGRAM,
    title: 'LÜFT', sub: 'Dormitory B', card: false,
    beats: [
      { random: [
        ['Lüft lies on Caviar’s bed with her earplugs in and her eyes shut while you read. When Caviar comes back from her nine o’clock call Lüft is asleep, and Caviar does her homework at her desk until midnight rather than wake her.'],
        ['You walk the outer track with Lüft at dusk. She complains about Khan for twenty minutes straight.', 'luft: And she drums. At five. Every morning.', 'player: Change rooms.', 'luft: What? No. Why would I do that?'],
        ['Lüft borrows your boot polish, then your brush, then your cloth, and does her old Institute boots on a newspaper on your floor while she tells you about a girl in her history class who sleeps with her eyes open.'],
        ['You watch a wrestling tape with Lüft with the sound off, for her ears, and call out every hold by name.', 'luft: You’re such a nerd, Koni’.', 'player: That was a suplex.', 'luft: I know it was a suplex.'],
        ['Lüft does her Japanese homework on your floor and asks you every kanji she doesn’t know. You know all of them. It annoys her a lot.'],
      ] },
      { do: { m: { stress: -2 } }, silent: true },
    ],
  },
];

// ═════════════════════════ THE PROGRAM: evenings in Room 214 ═════════════════════════

const EVENINGS = [
  {
    id: 'konig.luft.e.clock', pool: 'evening:luft', once: true, priority: 2, when: PROGRAM,
    title: 'THE CLOCK', sub: 'Room 214', card: false,
    beats: [
      'You bring your chess set to Room 214, and your clock.',
      'It’s a wind-up chess clock from a flea market in Munich, with two faces and a little red flag that drops when your time runs out. It ticks.',
      'You start it for her first move. Lüft’s ears go back, and her hand stops over her knight.',
      { prompt: 'It ticks.', choice: [
        { text: 'Stop it. Put the clock away.', do: { bond: { luft: 4 } },
          then: [
            'You put it back in its box and shut the lid on it.',
            'luft: You don’t have to–',
            'player: I play better without it.',
            'That isn’t true. You play exactly the same, and she knows it. She plays white, and loses, and asks for another.',
          ] },
        { text: 'Leave it. She has to get used to it.', do: { rivalry: { luft: 4 }, bond: { luft: -1 } },
          then: [
            'luft: Are you serious right now?',
            'player: The gates are louder. The stand is louder. You’ll race with worse.',
            'She plays the whole game with one hand over her ear, moving too fast, and loses in twenty moves. She doesn’t ask for another.',
          ] },
        { text: 'Wrap it in your scarf.', do: { bond: { luft: 2 }, rivalry: { luft: 1 } },
          then: ['It still ticks, but quietly.', 'luft: It’s still ticking.', 'player: Less.', 'luft: …Less. Fine. Your move.'] },
      ] },
    ],
  },
  {
    // Mother's rule (king and pawn), after the death.
    id: 'konig.luft.e.rule', pool: 'evening:luft', once: true, priority: 4, when: { all: [PROGRAM, { flag: 'motherDead' }] },
    title: 'KING AND PAWN', sub: 'Room 214', card: false,
    beats: [
      'You go to Lüft’s room with the travel set. You don’t know why. You just went.',
      'You set up three pieces on her desk: two kings and a white pawn. Mother’s position. She put it on the study floor every Sunday when you were small, and you both had to say the rule before you got any supper.',
      'luft: Oh. Oh, Koni’.',
      'player: Say it.',
      'luft: King in front of the pawn. Face her king, with one square between.',
      'She stops there, so you can say the last part. That was always yours.',
      'player: Then it’s…',
      'You can’t. You open your mouth and nothing comes out, and you keep looking at the white king because you can’t look at anything else.',
      'luft: Then it’s her move. And everything she’s got is bad.',
      'She says it in Mother’s Sunday voice, close enough that the back of your neck goes cold.',
      { choice: [
        { text: 'Play it out.', do: { bond: { luft: 4 } },
          then: ['You play it out. She wins it, because the rule wins it, and she leaves the pawn on the last row a while before she turns it into a queen.'] },
        { text: 'Pack the pieces away.', do: { bond: { luft: 2 }, m: { stress: -2 } },
          then: ['You put the pieces back in their slots, one at a time. She doesn’t say anything, and she doesn’t ask you to go, so you don’t.'] },
        { text: 'Leave her the board.', do: { bond: { luft: 5 } },
          then: ['player: Keep it.', 'luft: It’s yours, Koni’.', 'player: I know the rule. I don’t need the board.', 'You go before she can give it back.'] },
      ] },
    ],
  },
  {
    // Khan × Lüft, before anyone says anything.
    id: 'konig.luft.e.khan', pool: 'evening:luft', once: true, priority: 1, when: { all: [PROGRAM, { calYear: { lte: 2003 } }] },
    title: 'ROOM 214', sub: 'Dormitory B', card: false,
    beats: [
      'You drop by Room 214. Lüft and Khan are in the middle of a fight.',
      'khan: …and the goddesses do not care for your little earplugs, duchess! They hear you through them perfectly!',
      'luft: I’m not talking to the goddesses. I’m trying to sleep.',
      'khan: At eight in the evening! Like a sad old woman! Ah, the sister! Sit, sit. Tell her she’s a sad old woman.',
      'player: You’re a sad old woman.',
      'luft: Oh, fuck you. Both of you.',
      'Khan laughs, loud, sees Lüft flinch, and stops in the middle of it. She goes to her shelf and lights a stick of incense instead, very quietly, glancing back over her shoulder at Lüft the whole time.',
      'Lüft is watching her do it. They’re both pretending they aren’t looking at each other, and they’re both very bad at it.',
      { choice: [
        { text: 'Stay and watch them.', do: { bond: { luft: 2, khan: 2 } },
          then: ['You stay an hour. They fight about the window, the incense, the drum and whose turn it is to buy toilet paper, and neither of them wins any of it.'] },
        { text: '“You two should get a bigger room.”', do: { rivalry: { luft: 2 }, bond: { khan: 2 } },
          then: [
            'luft: What’s that supposed to mean?',
            'khan: It means she thinks we’re cramped! She’s right! It’s a shoebox!',
            'Lüft goes red to the tips of her ears and won’t look at either of you.',
          ] },
      ] },
      { do: { meet: ['khan'] }, silent: true },
    ],
  },
  {
    // Her last race, written out like a game (any race of hers last turn).
    id: 'konig.luft.e.notation', pool: 'evening:luft', once: false, cooldown: 10, chance: 0.7, priority: 1,
    when: { castRace: { id: 'luft' } },
    title: 'ANNOTATED', sub: 'Lüft’s desk', card: false,
    beats: [
      (ctx) => {
        const r = luftResult(ctx);
        return [r ? `Lüft ran the ${r.race} at the weekend and finished ${nth(r.place)}. You’ve written it out on squared paper in chess notation, one move for every 200 meters: where she was, and where the field was.`
          : 'You’ve written Lüft’s last race out on squared paper in chess notation, one move for every 200 meters: where she was, and where the field was.'];
      },
      'luft: You did not.',
      'player: Move eight. You went wide.',
      'luft: I went wide because there was a wall of people, Koni’. A big, loud wall.',
      { choice: [
        { text: '“There was a gap on the rail.”', do: { rivalry: { luft: 3 }, stats: { intelligence: 2 } },
          then: ['You show her with the pieces. She looks at it with her chin on her fist.', 'luft: That gap was there for one stride.', 'player: One stride is a gap.'] },
        { text: '“The rest was good.”', do: { bond: { luft: 3 } },
          then: ['luft: “The rest was good.” Wow. Write that down.', 'You put a small exclamation mark next to move eleven, which in chess notes means a good move. In pencil.'] },
        { text: 'Give her the paper.', do: { bond: { luft: 2 }, rivalry: { luft: 1 } },
          then: ['She folds it in four and puts it in her pocket.', 'luft: I’m keeping this. I’m gonna do one of yours.'] },
      ] },
    ],
  },
  {
    id: 'konig.luft.e.quiet', pool: 'evening:luft', once: false, cooldown: 5, chance: 0.35, when: PROGRAM,
    title: 'LIGHTS OFF', sub: 'Room 214', card: false,
    beats: [
      { random: [
        ['Lüft has her earplugs in and the light off. You take your boots off at the door and sit on the end of her bed until Khan comes back from praying on the roof.'],
        ['You and Lüft listen to the radiator in 214 clank for an hour.', 'luft: It does it in threes. Listen.', 'You count. It does it in threes.'],
        ['Lüft wants to hear about the Institute. You tell her the squires got new boots this year, a size too small, and half the yard has blisters. She laughs so hard that Khan comes in from the corridor to see who’s dying.'],
        ['Lüft is doing homework on her bed. You correct her kanji upside down from across the room until she throws an eraser at you.'],
      ] },
      { do: { m: { stress: -2 } }, silent: true },
    ],
  },
];

// ═════════════════════════ THE PROGRAM: her invitations ═════════════════════════

const INVITES = [
  {
    id: 'konig.luft.inv.konbini', pool: 'invite:luft:konbini', once: false, cooldown: 8,
    title: 'TWO A.M.', sub: 'The konbini by Fuchū station', card: false,
    beats: [
      'Lüft can’t sleep, so she wants to walk to the konbini by the station, the one that’s open all night. She wants you to come.',
      { if: { flag: 'luftRubber' }, then: ['You go in your coat over your pajamas. With the rubber on your heels, it’s a quiet walk.'],
        else: ['You go in your coat over your pajamas. Your boots ring on the empty road the whole way, and she walks on the other side of it.'] },
      'The konbini is bright and empty. Lüft stands in front of the sandwiches for a long time.',
      'luft: Egg or ham.',
      'player: Egg.',
      'luft: You always say egg.',
      'player: Egg is correct.',
      'luft: You don’t even like egg. You just like being right.',
      { choice: [
        { text: 'Buy her both.', do: { bond: { luft: 3 }, m: { money: -600 } },
          then: ['She eats the egg one on the way back and keeps the ham one in her pocket for Khan, and pretends she didn’t.'] },
        { text: 'Ask why she can’t sleep.', do: { bond: { luft: 2 } },
          then: [
            'luft: Khan snores. The radiator clanks. Some girl on the third floor has an alarm clock that ticks like a bomb.',
            'luft: And I keep thinking about the gates.',
            'player: Which gates?',
            'luft: Any gates. “Blink three.” The horn.',
            'You walk her back the long way, along the river, because it’s quieter.',
          ] },
      ] },
    ],
  },
  {
    id: 'konig.luft.inv.track', pool: 'invite:luft:track', once: false, cooldown: 10,
    title: 'FROM BEHIND', sub: 'The outer track · after dark', card: false,
    beats: [
      'Lüft wants to race you on the outer track: 2,000 meters, floodlights off. She says she leads and you chase.',
      'luft: Find out what it’s like.',
      'player: What what’s like?',
      'luft: Being behind somebody. You’ve never been behind anyone in your life.',
      { prompt: 'She goes. You’re in your race boots, the full steel ones.', choice: [
        { text: 'Run her down.', do: { rivalry: { luft: 4 }, stats: { speed: 2 } },
          then: [
            'You let her lead to the far turn. Then you go past her, and you don’t look back.',
            'luft: (bent double at the line) You. Didn’t. Even. Breathe hard.',
            'player: I breathed hard.',
            'luft: Liar.',
          ] },
        { text: 'Sit one length behind her the whole way.', do: { bond: { luft: 2 }, rivalry: { luft: 2 }, stats: { stamina: 2 } },
          then: [
            'You sit one length behind her for 2,000 meters. At the line she’s first by a nose, because you let her be, and she knows it.',
            'luft: You let me.',
            'player: I didn’t.',
            'luft: You did. Don’t do that again.',
          ] },
        { text: 'Make sure she hears you coming.', do: { rivalry: { luft: 5 }, bond: { luft: -1 }, stats: { willpower: 2 } },
          then: [
            'You stamp. You put your whole weight through the steel on every stride, and she hears you the whole way round. By the far turn her ears are flat and her stride has gone to pieces, and you go past.',
            'luft: That was a shitty thing to do.',
            'player: The field will do it.',
            'luft: The field isn’t my sister.',
          ] },
      ] },
    ],
  },
  {
    // Blitz. In Bavaria too, in the chess room.
    id: 'konig.luft.inv.chess', pool: 'invite:luft:chess', once: false, cooldown: 6,
    title: 'BLITZ', sub: 'Five minutes each', card: false,
    beats: [
      { if: BAV, then: ['Lüft wants a game of blitz in the Institute chess room, five minutes each. Two squires at the next board stop playing to watch.'],
        else: ['Lüft wants a game of blitz on her desk in Room 214, five minutes each.'] },
      'She plays white, fast and rude, the way she always has: all attack and no defense.',
      { prompt: 'Her clock is running.', choice: [
        { text: 'Play to win.', check: { stat: 'intelligence', dc: 680 },
          pass: [
            'You take everything she throws at you and mate her with a minute still on your clock.',
            'luft: Again.',
            { do: { rivalry: { luft: 2 }, stats: { intelligence: 2 } } },
          ],
          fail: [
            'She gets to your king before you get to hers. Mate, with nine seconds left on her clock.',
            'luft: Ha! HA! Say it. Say it, Koni’.',
            'player: Good game.',
            'luft: Say it properly.',
            'player: …You won.',
            { do: { rivalry: { luft: 3 }, bond: { luft: 2 }, stats: { intelligence: 1 } } },
          ] },
        { text: 'Teach her the defense she never learned.', do: { bond: { luft: 3 }, stats: { intelligence: 1 } },
          then: ['She hates it. She learns it anyway, with her chin on her fist and her tail flicking, and plays it against you in the next game, and loses slower.'] },
        { text: 'Let her win.', do: { rivalry: { luft: 2 } },
          then: ['She knows by move twelve.', 'luft: Don’t you dare. Don’t you fucking dare, Zugzwang. Set it up again.'] },
      ] },
    ],
  },
  {
    // The hearing, said out loud (prologue.js hearing).
    id: 'konig.luft.inv.walk', pool: 'invite:luft:walk', once: true, when: PROGRAM,
    title: 'THE RIVER', sub: 'The Tama riverbank', card: false,
    beats: [
      'Lüft wants to walk. She doesn’t say where, and you end up at the river.',
      'luft: Can I ask you something? About the hearing.',
      'player: Yes.',
      { if: { flag: 'hearing', eq: 'shout' }, then: [
        'luft: I was on the bench outside. Something hit the floor in there, really hard. What was that?',
        'player: My chair.',
        'luft: Your chair?',
        'player: I stood up too fast. It went over.',
        'luft: You knocked your chair over. At the committee. In front of Grandmother.',
        'player: Mother made me pick it up.',
        'Lüft laughs so hard she has to sit down on the bank. When she stops, she doesn’t get up for a while.',
        'luft: Thanks, Koni’. For the chair.',
        { do: { bond: { luft: 4 } } },
      ], else: [{ if: { flag: 'hearing', eq: 'silent' }, then: [
        'luft: I was right outside the door, you know. With my ears I could’ve heard you whisper. You said “No,” and then nothing. The whole time.',
        'luft: Why didn’t you say anything?',
        { choice: [
          { text: '“It was six to two before anybody spoke.”', do: { bond: { luft: 2 }, rivalry: { luft: 2 } },
            then: ['luft: I know it was. I wanted you to say something anyway.'] },
          { text: 'Tell her about the ribbon.', do: { bond: { luft: 7 } },
            then: [
              'player: The ribbon you left on my pillow. I slept with it round my wrist. Two months.',
              'luft: …You did not.',
              'player: Nobody saw.',
              'She doesn’t say anything for a while. She looks at the river.',
              'luft: That doesn’t make it okay.',
              'player: No.',
              'luft: But okay.',
            ] },
          { text: 'Say nothing again.', do: { rivalry: { luft: 5 }, bond: { luft: -2 } },
            then: ['luft: Wow. Okay.', 'She throws a stone in the river, hard, and doesn’t ask anything else.'] },
        ] },
      ], else: [{ if: { flag: 'hearing', eq: 'codex' }, then: [
        'luft: “It shouldn’t bend for mine.” I heard that through the door. Did you mean it?',
        { choice: [
          { text: '“Yes. It’s the law.”', do: { rivalry: { luft: 5 } },
            then: ['luft: Okay. Good to know.', 'She throws a stone in the river, hard, and doesn’t ask anything else.'] },
          { text: '“No.”', do: { bond: { luft: 5 } },
            then: [
              'luft: Then why’d you say it?',
              'player: It was six to two before anybody spoke. I counted. You were sitting out there hearing every word. I wanted it over.',
              'luft: …That’s so fucked up, Koni’.',
              'player: Yes.',
            ] },
        ] },
      ], else: [
        'luft: Did anybody fight for me? Anybody at all?',
        'player: Mother asked the elders to bend. They didn’t.',
        'luft: Yeah. She told me.',
      ] }] }] },
      'You walk back along the river. Under the bridge a man is practicing scales on a trumpet, badly. Lüft puts a hand over one ear and doesn’t ask you to walk faster, and you walk faster anyway.',
    ],
  },
];

// ═════════════════════════ RACES: the same card, and her rise ═════════════════════════

const RACES = [
  {
    id: 'konig.luft.card', trigger: 'race_before', when: { all: [{ inField: 'luft' }, NOT_KRONUNG] }, once: false, cooldown: 3, priority: 55,
    title: 'SAME CARD', sub: 'The paddock',
    beats: [
      'Your name and Lüft’s are on the same race card, and the paddock can’t decide which of you to look at.',
      'She has her earplugs in. She’ll take them out at the gate, at the last second.',
      { if: { rivalry: 'luft', gte: 50 }, then: [
        'She walks straight up to you, close, so you have to look down at her.',
        'luft: I’m gonna be right behind you. The whole way. You’re gonna hear me.',
        'player: I won’t be listening.',
        'luft: Then look back.',
      ], else: [
        'luft: Hey. Koni’. Don’t look for me out there.',
        'player: I don’t look for anybody.',
        'luft: Good. Keep it that way.',
      ] },
      { prompt: 'At the gates she’s three stalls down from you.', choice: [
        { text: '“Breathe out on Set.”', do: { bond: { luft: 3 } },
          then: ['She doesn’t answer. When the starter says “Set,” her shoulders drop.'] },
        { text: '“You’ll see my back.”', do: { rivalry: { luft: 3 } },
          then: ['luft: I see it every day, dude. It’s a big back.'] },
        { text: 'Say nothing.', do: { stats: { willpower: 2 } } },
      ] },
    ],
  },
  {
    id: 'konig.luft.beat', trigger: 'race_after', when: { all: [{ lastRace: { beat: 'luft' } }, NOT_KRONUNG] }, once: false, cooldown: 2, priority: 38,
    title: 'AHEAD', card: false,
    beats: [
      (ctx) => {
        const p = ctx.lastRace?.cast?.luft;
        return [p ? `You finished ahead of Lüft. She was ${nth(p)}.` : 'You finished ahead of Lüft.'];
      },
      { if: { rivalry: 'luft', gte: 50 }, then: [
        'She walks past you on the way back in without looking at you, with her jaw set. She’ll be on the track twice a day this week.',
        { do: { rivalry: { luft: 3 } } },
      ], else: [
        'luft: You went at the 600. I saw it.',
        'player: Everybody saw it.',
        'luft: I mean I saw it coming. Next time I go with you.',
        { do: { rivalry: { luft: 2 }, bond: { luft: 1 } } },
      ] },
    ],
  },
  {
    id: 'konig.luft.lost', trigger: 'race_after', when: { all: [{ lastRace: { lostTo: 'luft' } }, NOT_KRONUNG] }, once: false, priority: 42,
    title: 'CHECK', sub: 'Her number over yours',
    beats: [
      'Lüft finished ahead of you. It’s up on the board, her number over yours.',
      'The house will have it by fax before you’re out of your silks.',
      { if: { flag: 'luftBeatMe' },
        then: ['It isn’t the first time she’s beaten you. It hasn’t gotten any easier.'],
        else: ['She finds you in the tunnel, still breathing hard, and for a second neither of you knows what to do with your hands.'] },
      { prompt: 'She’s right there.', choice: [
        { text: '“Well run.”', do: { bond: { luft: 5 } },
          then: [
            'luft: Holy shit. Holy shit, Koni’.',
            'She hugs you, hard, in front of the whole tunnel, and you let her, because your hands still don’t know what to do.',
          ] },
        { text: '“Enjoy it. Once.”', do: { rivalry: { luft: 6 } },
          then: ['luft: Oh, I will. I’m gonna enjoy it so much.'] },
        { text: 'Walk past her.', do: { rivalry: { luft: 4 }, bond: { luft: -2 } },
          then: ['Your boots ring all the way down the tunnel. You don’t look back to see if she flinched.'] },
      ] },
      { do: { add: { luftBeatMe: 1 } }, silent: true },
    ],
  },
  {
    // Her first graded win, the turn after (canon: the Kyoto Shimbun Hai, Early May 2003).
    id: 'konig.luft.graded', trigger: 'turn', group: 'luftRace', priority: 55,
    when: { all: [LUFT_WON_GRADED, { notSeen: 'konig.luft.knight' }] },
    title: 'HER NAME IN THE PAPER', sub: 'The common room',
    beats: [
      (ctx) => {
        const r = luftResult(ctx, (x) => x.place === 1);
        if (r?.raceId === 'kyoto-shimbun-hai') return ['Lüft won the Kyoto Shimbun Hai at the weekend: 2,200 meters at Kyoto, a G2, the trial her year runs before the Derby. Her first graded win.'];
        return [r ? `Lüft won the ${r.race} at the weekend, a ${r.grade}. Her first graded win.` : 'Lüft won a graded race at the weekend. Her first.'];
      },
      'You watched it on the common-room television, standing at the back. She came off the far turn third and went through a gap on the rail that you didn’t see until she was in it.',
      'Japan Racing Live is still talking about it when you come in for breakfast.',
      'itsuki: Seat seven of the Star Exchange Program, Yuki! Eureka Lüft!',
      'yuki: The German papers call her the Silent Duchess, Itsuki-san!',
      'itsuki: Why silent?',
      'yuki: She doesn’t give interviews! She says “no” and walks off!',
      'The house will have the result by now. Nobody from the house is going to write to her about it.',
      { prompt: 'What do you do?', choice: [
        { text: 'Send her one word.', do: { bond: { luft: 4 } },
          then: [
            'You type it on your keitai and send it before you can think better of it.',
            '~ “Good.”',
            'Two minutes later: “that’s it???”',
            'Then: “ok. thanks koni’”',
          ] },
        { text: 'Go and find her.', do: { bond: { luft: 5 }, m: { hGeriat: -1 } },
          then: [
            'She’s in the cafeteria with Khan and half of Dormitory B, and when she sees you over their heads she stops talking.',
            'player: The gap on the rail.',
            'luft: You saw that?',
            'player: I didn’t see it until you were in it.',
            'luft: …Yeah?',
            'You nod once and go. Behind you the table starts shouting again, and Khan is louder than all of it.',
          ] },
        { text: 'Write it in your ledger and say nothing.', do: { rivalry: { luft: 3 } },
          then: ['You write the race, the distance and her time in the back of your ledger, under your own. You don’t tell her. She’s getting closer.'] },
      ] },
    ],
  },
  {
    // Her first G1 (canon: the Queen Elizabeth II Commemorative Cup, Late November 2004). A G1 makes
    // a squire a knight, a Ritterin, and the Head of Estate sends the spurs.
    id: 'konig.luft.knight', trigger: 'turn', group: 'luftRace', priority: 56,
    when: { castRace: { id: 'luft', won: true, grade: 'G1' } },
    title: 'RITTERIN', sub: 'Her first G1',
    beats: [
      (ctx) => {
        const r = luftResult(ctx, (x) => x.place === 1 && x.grade === 'G1');
        return [r ? `Lüft won the ${r.race} at the weekend. Her first G1.` : 'Lüft won a G1 at the weekend. Her first.'];
      },
      'In Königsstätten a squire becomes a knight, a Ritterin, the day she wins a G1. There’s no other ceremony, only the spurs, and the house sends those.',
      'The codex says Lüft isn’t a squire of the house anymore.',
      { if: { flag: 'head' }, then: [
        'You’re the Head of Estate.',
        { prompt: 'The spurs are yours to send.', choice: [
          { text: 'Send her silver spurs, with a card in your own hand.', do: { bond: { luft: 8 }, flags: { luftSpurs: 'silver' }, m: { hGeriat: -5, hBeowulf: -3, hLinder: 2, hSchulz: 1 } },
            then: [
              'You send them by the house’s courier, so they come in the box with the crest on it, and everyone at Tracen sees the box.',
              '~ “Ritterin Eureka. Z.”',
              'Her mail comes at midnight.',
              '~ “koni’”',
              'Just that. Hedwig Geriat’s fax comes in the morning, and it’s much longer.',
            ] },
          { text: 'Go and say it to her face. No spurs.', do: { bond: { luft: 4 }, rivalry: { luft: 3 }, flags: { luftSpurs: 'brass' }, m: { hGeriat: -1 } },
            then: [
              'player: Ritterin.',
              'luft: Is that… are you allowed to say that?',
              'player: I’m the Head of Estate. I say what’s allowed.',
              'luft: There’s no spurs, though.',
              'player: No. Buy your own.',
              'She does: brass ones, from a pawnshop by Fuchū station. She wears them past your door every day for a month.',
            ] },
          { text: 'Send nothing.', do: { rivalry: { luft: 6 }, flags: { luftSpurs: 'brass' }, m: { hGeriat: 2 } },
            then: ['Nobody from Bavaria writes. A week later she’s wearing a pair of cheap brass spurs from a pawnshop by Fuchū station, fastened on with her own hands.'] },
        ] },
      ], else: [
        'Mother can’t send spurs to a girl the codex released. You’re not the Head of Estate. You can still send them.',
        { prompt: 'Nobody from the house is going to.', choice: [
          { text: 'Send her silver spurs yourself, with a card.', do: { bond: { luft: 6 }, m: { money: -80000, hGeriat: -2 }, flags: { luftSpurs: 'silver' } },
            then: [
              'You pay for them out of your own winnings and have them sent from the house’s bootmaker in Munich, with one line in your own hand.',
              '~ “Ritterin Eureka. Z.”',
              'Hedwig Geriat tells Mother within the week. Mother says nothing about it in her next letter. Not one word.',
            ] },
          { text: 'Leave it to the codex.', do: { rivalry: { luft: 4 }, flags: { luftSpurs: 'brass' } },
            then: ['She buys brass ones at a pawnshop by Fuchū station and fastens them on herself.'] },
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ HER HABITS (König sees; she can't change them) ═════════════════════════

const HABITS = [
  {
    id: 'konig.luft.machine', trigger: 'turn', group: 'luft', priority: 25, chance: 0.3,
    when: { all: [PROGRAM, { calYear: 2002 }, { turn: { gte: 14 } }, { notFlag: 'luftShutOut' }] },
    title: 'THE MACHINE', sub: 'Behind Dormitory B · 01:20',
    beats: [
      'You’re back late from the far turn, past one in the morning.',
      'Behind Dormitory B there’s a vending machine that sells beer to anybody with coins. Nobody at Tracen will admit it’s there.',
      'Lüft is sitting on the step beside it with a can in her hand, in the light from the machine.',
      'She hears your boots before she sees you. She doesn’t hide the can.',
      'luft: Don’t.',
      'player: I didn’t say anything.',
      'luft: You were gonna. You had the face.',
      'luft: It hums on one note, this thing. All night. It’s the only thing here that doesn’t hurt.',
      { choice: [
        { text: 'Sit down next to her.', do: { bond: { luft: 3 } },
          then: ['You sit on the step. She drinks the can. You don’t say anything, and when it’s empty she crushes it and puts it in the bin very carefully, so it won’t clang.'] },
        { text: '“Eat something instead.”', do: { rivalry: { luft: 2 } },
          then: ['luft: I ate. Go to bed, Koni’.'] },
        { text: 'Go to bed.',
          then: ['You go. From the stairwell window you can see her get up and put more coins in the machine.'] },
      ] },
    ],
  },
  {
    // Khan comes to König (she lives with her: she's smelled it). Whether it's bad is her life, not
    // König's choice; it decides where she goes if she follows no one (mech.js luftVerdict).
    id: 'konig.luft.drinking', trigger: 'turn', group: 'luft', priority: 30, chance: 0.35,
    when: { all: [PROGRAM, { calYear: 2004 }, { turn: { gte: 2, lte: 14 } }, { notFlag: 'luftDrinking' }] },
    title: 'KHAN', sub: 'Room 216',
    beats: [
      'Khan wants to talk to you about Lüft. She’s never come to your room on her own before.',
      'khan: Your sister drinks.',
      'khan: Every night now, nearly. I smell it on her when she gets into bed. She thinks I’m asleep. I am never asleep! I lie there and pray over her like she’s laid out for burial.',
      'khan: I would open my own veins for that girl. I’ve told the goddesses so a hundred times, they’re sick of hearing it. But I can’t stop this. You’re her blood. You stop it.',
      { if: { fn: (ctx) => {
        const g = ctx.game; const f = g.state.flags; const b = g.bond('luft');
        let p = 0.25;
        if (b.bond < 50) p += 0.35;
        if (b.rivalry >= 70) p += 0.2;
        if (f.luftShutOut) p += 0.2;
        if (f.luftKnowsZange && f.zRoute === 'leash') p += 0.3;
        if (f.klTogether && !f.klBroken) p -= 0.15;
        return g.rng.next() < p;
      } }, then: [
        'You go to Room 214. Lüft is on her bed with the light off, and her breath smells of the machine behind the dormitory.',
        'luft: Khan told you. Of course Khan told you.',
        'luft: It’s fine. It makes it quiet. It’s the only thing that does, Koni’. Everything here is so fucking loud, and I’m not hurting anybody.',
        { choice: [
          { text: '“You’re hurting yourself.”', do: { bond: { luft: 2 } },
            then: ['luft: Yeah, well. I’m used to that one.'] },
          { text: '“Then stop.”', do: { rivalry: { luft: 3 } },
            then: ['luft: Sure. Tomorrow. I’ll stop tomorrow.', 'She doesn’t.'] },
          { text: 'Sit with her until she sleeps.', do: { bond: { luft: 3 } },
            then: ['You sit on the end of her bed until she falls asleep. In the morning there’s a new can in the bin.'] },
        ] },
        { do: { flags: { luftDrinking: true }, meet: ['khan'] }, silent: true },
      ], else: [
        'You go to Room 214. Lüft is doing her homework with her earplugs in.',
        'luft: Khan told you. Goddesses. Okay. Yes. Sometimes. A can from the machine, when it’s bad. It’s not every night, whatever she says.',
        'luft: I’ve got it, Koni’. I swear. I’ve got it.',
        'You don’t know if that’s true.',
        { do: { meet: ['khan'] }, silent: true },
      ] },
    ],
  },
];

// ═════════════════════════ MOTHER'S OATH (mother.js sets luftOath) ═════════════════════════

const OATH = [
  {
    id: 'konig.luft.oath', trigger: 'turn', group: 'luft', priority: 45,
    when: { all: [PROGRAM, { flag: 'luftOath' }, { any: [{ all: [{ calYear: 2003 }, { turn: { gte: 17 } }] }, { calYear: { gte: 2004 } }] }] },
    title: 'THE OATH', sub: 'Room 216',
    beats: [
      { if: { flag: 'luftOath', eq: 'renewed' }, then: [
        'Lüft comes to your room with your note in her hand.',
        'luft: Is this real?',
        'player: Yes.',
        'luft: You can’t just… Koni’. The house is gonna…',
        'player: The house can write to me.',
        'She sits down on Caviar’s bed with the paper on her knees and reads it again.',
        'luft: She never let go of it. Mother. Even when the codex let go of me, she wouldn’t. And now you won’t either.',
        { choice: [
          { text: '“It’s mine now. I keep it.”', do: { bond: { luft: 5 } },
            then: ['luft: Okay.', 'luft: Okay. Then I keep it too.'] },
          { text: '“Don’t make a thing of it.”', do: { bond: { luft: 3 } },
            then: ['luft: I’m gonna make such a thing of it. I’m gonna make the biggest thing.'] },
        ] },
      ], else: [
        'Lüft is waiting outside your door with your letter in her hand, the formal one, on house paper.',
        'She doesn’t call you Koni’. She doesn’t call you anything, at first.',
        'She reads it back to you, every word, in a voice you’ve never heard her use before: the house voice. Mother’s committee voice.',
        'luft: Thank you for informing me, Head of Estate.',
        'She bows, properly, from the waist, the way squires bow to the Head in the yard.',
        { do: { rivalry: { luft: 15 } } },
        { choice: [
          { text: 'Let her go.', do: { rivalry: { luft: 4 } },
            then: ['She goes back down the corridor. She walks right down the middle of it, in her steel, and she doesn’t flinch at her own boots once.'] },
          { text: '“Eureka.”', do: { rivalry: { luft: 2 }, bond: { luft: 1 } },
            then: ['She stops. She doesn’t turn around.', 'luft: Don’t. You don’t get to call me that now.'] },
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ KHAN × LÜFT (klFate is the coin; König can tip it) ═════════════════════════

const KL = [
  {
    // The coin says together. Khan asks the Head of Lüft's house first, because it's proper.
    id: 'konig.luft.kl.ask', trigger: 'turn', group: 'luft', priority: 40, chance: 0.5,
    when: { all: [PROGRAM, { flag: 'klFate', eq: 'together' }, { calYear: 2004 }, { turn: { gte: 2, lte: 12 } }, { notFlag: 'klTogether' }] },
    title: 'FORMALLY', sub: 'Room 216',
    beats: [
      'Khan wants to ask you something, formally. She’s put on her good tracksuit to do it.',
      'She knocks three times and waits until you say come in.',
      'khan: Zugzwang König. Head of Estate. Sister of my roommate.',
      'khan: The goddesses are very clear that you go to the head of a girl’s house before you court her. So I’ve come to the head of the house.',
      'player: Is this required?',
      'khan: Yes! Be quiet! I want to court Eureka Lüft. Properly, with incense and the rooftop and my whole heart, which is a lot of heart, I warn you. I would bleed out every drop of it on the Dormitory B roof if she asked me to. She won’t ask. She’s much too sensible. That’s one of the things.',
      'Caviar has stopped pretending to do her homework.',
      'caviar: (very quietly) Oh, that’s lovely.',
      { prompt: 'Khan is waiting.', choice: [
        { text: '“Yes.”', do: { flags: { klTogether: true }, bond: { khan: 5, luft: 3 } },
          then: [
            'khan: Yes? YES! Oh, thank the… thank you!',
            'She grabs your hand in both of hers and kisses your knuckles, the same way she kisses her rosary, and she’s gone before you can take it back.',
            'By the evening the whole of Dormitory B knows. Lüft is at your door at ten, red to the tips of her ears.',
            'luft: You said YES? To KHAN? About ME?',
            'player: She asked.',
            'luft: You can’t just… Goddesses. Okay. Okay. Thank you. Shut up. Goodnight.',
          ] },
        { text: '“It isn’t mine to give. Ask her.”', do: { flags: { klTogether: true }, bond: { khan: 3 } },
          then: [
            'khan: Oh, I will! I was going to anyway! I wanted the blessing first. You’re very bad at blessings, you know.',
            'Two days later Lüft and Khan are holding hands on the Dormitory B roof at dawn. Neither of them is any good at it.',
          ] },
        { text: '“No.”',
          then: [{ if: { bond: 'khan', gte: 20 }, then: [
            'khan: No?',
            'player: The house would make her pay for it. An Agnes, a zealot, next to the girl they threw out. They’d never let it go.',
            'Khan stands there a while. She never wants Lüft hurt, and you’ve just told her she’d be the one doing it.',
            'khan: Then I’ll wait. I’m very good at waiting. I once fasted nine days for a sign.',
            'She goes. Lüft finds out by dinner, because Khan has never kept a secret in her life.',
            'luft: (in your doorway) You told her NO? Who the fuck asked you?',
            'player: She did.',
            { do: { flags: { klKept: true }, rivalry: { luft: 8 }, bond: { khan: -5 }, m: { hGeriat: 1 } } },
          ], else: [
            'khan: No? Ha! I didn’t come for a no. I came for a yes, and if you won’t give me one, I’ll get it from the goddesses. They like me better than you anyway.',
            'Two days later she and Lüft are holding hands on the Dormitory B roof. Lüft doesn’t look at you for a week.',
            { do: { flags: { klTogether: true }, rivalry: { luft: 4 }, bond: { khan: -2 } } },
          ] }] },
      ] },
      { do: { meet: ['khan'] }, silent: true },
    ],
  },
  {
    // The coin says apart. They'll stay that way unless somebody pushes.
    id: 'konig.luft.kl.push', trigger: 'turn', group: 'luft', priority: 40, chance: 0.4,
    when: { all: [PROGRAM, { flag: 'klFate', eq: 'apart' }, { calYear: 2004 }, { turn: { gte: 6, lte: 16 } }, { notFlag: 'klTogether' }] },
    title: 'THE ROOF', sub: 'Dormitory B',
    beats: [
      'Lüft and Khan have stopped speaking. You only find out because Caviar asks you why.',
      'caviar: They were fine on Monday! Weren’t they? I thought they were fine. Lüft’s sleeping on the common-room sofa.',
      'You go up to the Dormitory B roof, where the padlock’s broken. Khan is up there on her knees with her rosary, not praying, just holding it.',
      'khan: Ah. The tall one. Have you come to throw me off? You’d be doing the goddesses a favor, I’m being so stupid.',
      'khan: I love her, I think. I’ve had four girls before her and I was never once stupid about any of them, and now she won’t look at me, and I keep shouting at her about the window!',
      { prompt: 'Khan is on her knees on the roof.', choice: [
        { text: '“Tell her. Today.”', req: { bond: 'khan', gte: 30 }, do: { flags: { klTogether: true }, bond: { khan: 4, luft: 2 } },
          then: [
            'khan: Today? You’re serious. You’re always serious. Goddesses.',
            'She gets up, stuffs the rosary in her pocket and goes down the stairs at a run, four at a time.',
            'That night Lüft doesn’t sleep on the common-room sofa.',
          ] },
        { text: 'Go down and talk to Lüft.', req: { bond: 'luft', gte: 50 }, do: { flags: { klTogether: true }, bond: { luft: 3, khan: 2 } },
          then: [
            'Lüft is on the common-room sofa with her earplugs in.',
            'player: She’s on the roof. Go up.',
            'luft: Why would I go up?',
            'player: Because she’s on the roof and you’re on a sofa, and you’re both being stupid.',
            'luft: …Did she send you?',
            'player: No.',
            'Lüft goes up. She doesn’t come down until morning.',
          ] },
        { text: 'Leave it. It isn’t your business.',
          then: ['You leave Khan on the roof. By the next week Lüft is back in 214, and the two of them are polite to each other, which is worse.'] },
      ] },
      { do: { meet: ['khan'] }, silent: true },
    ],
  },
  {
    // Together: König can break it, through Khan, who'd never want Lüft hurt. Before the verdict.
    id: 'konig.luft.kl.break', trigger: 'turn', group: 'luft', priority: 38, chance: 0.4,
    when: { all: [PROGRAM, { flag: 'klTogether' }, { notFlag: 'klBroken' }, { calYear: 2004 }, { turn: { gte: 14, lte: 22 } }] },
    title: 'AFTER', sub: 'Room 216',
    beats: [
      'Khan wants to know about Bavaria. Lüft has started talking about after the Program, and Khan has started packing in her head.',
      'khan: Tell me about the Institute! Is there a roof? Do they let you drum? I’m learning German! I already know “Guten Morgen” and “Scheiße.”',
      'You think about Hedwig Geriat, and the blood, and the long room, and eight heads of house watching an Agnes zealot with a drum stand next to the girl they released.',
      { prompt: 'Khan is waiting.', choice: [
        { text: '“Bring the drum.”', do: { bond: { khan: 4, luft: 3 } },
          then: ['khan: I’ll bring two!'] },
        { text: 'Tell her what the house would do to Lüft for it.',
          then: [
            'player: They’ll hate you. All eight houses. And they’ll hate her more for having you.',
            'khan: Let them! I’ll curse every one of them! I’ll pray their teeth out of their heads! I’ll…',
            'She stops. She’s looking at you.',
            'khan: …Would they hurt her? Because of me?',
            'player: Yes.',
            { prompt: 'Khan is very quiet.', choice: [
              { text: '“Then let her go.”',
                then: [{ if: { bond: 'khan', gte: 30 }, then: [
                  'Khan doesn’t argue. You’ve never once seen her not argue.',
                  'She goes back to 214, and the next day she tells Lüft it’s over and won’t say why. Lüft works out why in about an hour.',
                  'luft: (in your doorway) You did this.',
                  'player: Yes.',
                  'luft: Fuck you, Zugzwang. Fuck you and your eight houses.',
                  { do: { flags: { klBroken: true }, rivalry: { luft: 20 }, bond: { luft: -8, khan: -10 }, m: { hGeriat: 4, hBeowulf: 2 } } },
                ], else: [
                  'khan: No. I don’t take orders from tall heathens. She can tell me to go. You can’t.',
                  'She tells Lüft about it that night, every word.',
                  { do: { rivalry: { luft: 4 }, bond: { khan: -3 } } },
                ] }] },
              { text: '“They’ll get used to you.”', do: { bond: { khan: 3 } },
                then: ['khan: Everyone does! Eventually! Mostly!'] },
            ] },
          ] },
        { text: 'Say nothing.',
          then: ['Khan talks about Bavaria for another hour. You let her.'] },
      ] },
      { do: { meet: ['khan'] }, silent: true },
    ],
  },
];

// ═════════════════════════ ZANGE (zange.js owns her; this is Lüft's side) ═════════════════════════

const ZANGE = [
  {
    // König let Lüft look (zRoute 'luft'): she found her and forgave her, off-screen. The school
    // stays hidden: Zange won't name anyone.
    id: 'konig.luft.zfound', trigger: 'turn', group: 'luft', priority: 45,
    when: { all: [PROGRAM, { flag: 'zRoute', eq: 'luft' }, { any: [{ all: [{ calYear: 2003 }, { turn: { gte: 21 } }] }, { calYear: { gte: 2004 } }] }] },
    title: 'FOUND', sub: 'Room 216',
    beats: [
      'Lüft comes to your room late. She’s been out all day, and her boots are muddy to the ankle.',
      { if: HURT, then: ['Her arm is still in the sling. She went anyway.'] },
      'luft: I found her.',
      'player: Who?',
      'luft: Zange. The girl in white. Room 6, by the Tama River, past the rail yards. There’s one bowl in it, Koni’. One bowl. And a payphone at the bottom of the stairwell that rings on Thursdays.',
      'luft: She did the stairs too. She told me. She was a kid. Somebody sent a kid.',
      'You’re on your feet. You don’t remember standing up.',
      'player: Who sent her?',
      'luft: She won’t say. Not to me, not to anyone. She’s scared shitless of them, and I’m not making her.',
      'luft: I forgave her.',
      'player: You what?',
      'luft: You weren’t there. She stood with her hands behind her back and her chin up, like at the hospital, waiting for me to tell her what to do. She doesn’t know any other way to stand in front of a person.',
      'luft: So I told her to sit down. Then I sat on her floor and said it, out loud, so she’d have it. Ask me in a year if I meant it.',
      'luft: Don’t go over there. Don’t send anybody. She’s mine to deal with. You said so.',
      { choice: [
        { text: '“All right. She’s yours.”', do: { bond: { luft: 6 } },
          then: ['luft: Thank you.', 'luft: I mean it. Thank you, Koni’.'] },
        { text: '“She threw you into a rail.”', do: { rivalry: { luft: 6 } },
          then: ['luft: Yeah. I was there, dude.', 'luft: And I’m telling you it’s done.'] },
        { text: '“I swore an oath to find out who.”', do: { rivalry: { luft: 4 }, bond: { luft: 2 } },
          then: ['luft: And you will. Some other way. Not through her.'] },
      ] },
      { do: { flags: { luftKnowsZange: true } }, silent: true },
    ],
  },
  {
    // Zange around Lüft, as a friend. She worships König as the house; König hates it.
    id: 'konig.luft.s.zange', pool: 'social:luft', once: true, priority: 5,
    when: { all: [PROGRAM, { flag: 'zRoute', eq: 'luft' }, { seen: 'konig.luft.zfound' }] },
    title: 'SUNDAY', sub: 'The Tama riverbank', card: false,
    beats: [
      'You go looking for Lüft on Sunday. Caviar says she runs on the Tama riverbank on Sundays now.',
      'She’s on the path, running, and there’s a small girl sitting on the bank with a stopwatch, timing her: dark clothes, a pair of cheap sneakers with no steel in them, hands folded in her lap.',
      'It’s Zange. You know her from the Star Exchange Cup: the girl in white who put your sister into the rail.',
      'She sees you and stands up so fast that the stopwatch drops in the grass. Her hands go behind her back. Her chin comes up.',
      'zange: Head of Estate. I stand properly. You see? I stand properly.',
      'She’s looking at you the way the squires look at the crest over the Institute door. You can’t stand it.',
      'player: Sit down.',
      'zange: Yes, Head of Estate.',
      'She sits down at once. Lüft jogs up, out of breath, and looks from her to you.',
      'luft: Dude. Don’t do that. She was doing so good.',
      'player: I said sit down.',
      'luft: Yeah, that’s the problem. Zange, she’s not the house. She’s just tall. You don’t have to do anything she says.',
      'zange: …She is very tall.',
      { choice: [
        { text: 'Leave them to it.', do: { bond: { luft: 3 } },
          then: ['You go. Behind you Lüft says something you don’t catch, and Zange laughs, once. It’s a rusty sound.'] },
        { text: '“Zange. You don’t answer to me.”', do: { bond: { luft: 4 } },
          then: [
            'zange: …I don’t answer?',
            'player: No.',
            'She looks at Lüft, who nods. Her hands come out from behind her back very slowly. She doesn’t know where to put them, so she picks up the stopwatch.',
          ] },
        { text: '“Does she know who sent her?”', do: { rivalry: { luft: 4 } },
          then: ['luft: Not today, Koni’.', 'luft: Not in front of her. Not ever, maybe. Leave it.'] },
      ] },
    ],
  },
  {
    // König has Zange (rehab or leash) and Lüft sees her beside König: the girl from the rail.
    id: 'konig.luft.zknows', trigger: 'turn', group: 'luft', priority: 50, chance: 0.35,
    when: { all: [{ flag: 'zRoute', in: ['rehab', 'leash'] }, { flag: 'zWithKonig' }, { notFlag: 'luftKnowsZange' }, { any: [PROGRAM, BAV] }] },
    title: 'THE GIRL IN WHITE',
    beats: [
      'Lüft sees Zange with you.',
      { if: { flag: 'zRoute', eq: 'leash' },
        then: [{ if: PROGRAM,
          then: ['Zange is two steps behind you in the Dormitory B corridor, where she always is now, when Lüft comes out of 214 with her towel over her shoulder.'],
          else: ['Zange is two steps behind you in the Institute yard, where she always is now, when Lüft comes out of the boot room with her towel over her shoulder.'] }],
        else: [{ if: PROGRAM,
          then: ['You’re walking back from the konbini with Zange, who is eating an egg sandwich, when Lüft comes out of 214 with her towel over her shoulder.'],
          else: ['You’re crossing the Institute yard with Zange, who is eating an apple from the kitchens, when Lüft comes out of the boot room with her towel over her shoulder.'] }] },
      'Lüft stops dead. The towel drops.',
      '<3 Your heart starts to hammer.',
      'luft: That’s her.',
      'You know what Lüft is seeing: the girl in white from the Star Exchange Cup, the one who put her into the rail, next to you.',
      'zange: Duchess.',
      'luft: Don’t. Don’t you fucking talk to me.',
      { if: { flag: 'zRoute', eq: 'rehab' }, then: [
        { if: { flag: 'zKeitai' }, then: ['Zange’s hands go behind her back. There’s a keitai in one of them.'] },
        'luft: Koni’. What is she doing here. What is she doing next to you?',
        { prompt: 'Lüft is waiting.', choice: [
          { text: 'Tell her everything.', do: { bond: { luft: 6 }, rivalry: { luft: 8 } },
            then: [
              'You tell her right there, all of it: the small school behind the Institute that the house doesn’t admit to, the Thursday phone, the order, the forty-one steps.',
              { if: { flag: 'schoolExposed' }, then: ['And the session where you had the school shut, and Heinrich Beowulf’s face while you read his name into the minutes.'] },
              'Lüft listens to all of it with her back against the wall.',
              'luft: You knew. For how long? You knew who did the stairs, and you went and found her, and you didn’t tell me. You took her in. You bought her a fucking phone, Zugzwang.',
              'player: She didn’t know how to eat without being told to.',
              'Lüft looks at Zange. Zange looks at the floor.',
              'luft: Look at me, not the floor.',
              'zange: …Yes, Duchess.',
              'luft: And don’t call me that.',
              'She picks up her towel and goes to the showers. She doesn’t say another word to either of you that day. The next day she sits at your table at lunch, doesn’t look at Zange once, and doesn’t leave.',
            ] },
          { text: '“It’s done. She’s mine now.”', do: { rivalry: { luft: 12 }, bond: { luft: -4 } },
            then: ['luft: She’s yours. Great. Good for you. What am I, then?', 'She goes. She doesn’t come to your room for weeks.'] },
          { text: 'Let Zange tell her.', do: { bond: { luft: 4 }, rivalry: { luft: 4 } },
            then: [
              'player: Zange. Tell her.',
              'zange: I do the stairs. I am little then. And I do the rail, at the Cup. I do it good, because they say.',
              'zange: Now I don’t do what they say. I eat when I am hungry. I sit on the chair. On Thursday I don’t answer the phone.',
              'luft: …You don’t answer.',
              'zange: No. Never.',
              'Lüft laughs once, and it sounds awful. Then she sits down on the floor with her back to the wall, and after a second Zange sits down next to her, and you stand over the two of them not knowing what to do with your hands.',
            ] },
        ] },
      ], else: [
        'Zange doesn’t move. She doesn’t look at Lüft. She’s looking at you, waiting to be told.',
        'luft: Koni’. Why is she standing behind you like that.',
        { prompt: 'Lüft is waiting.', choice: [
          { text: '“She does what I say now.”', do: { rivalry: { luft: 20 }, bond: { luft: -10 } },
            then: [
              'luft: She does what you say. She threw me into a rail because somebody said, and she pushed me down forty-one steps because somebody said, and now you’re the somebody. You put a collar on the girl who did the stairs and you walk her around behind you like a fucking dog, and you didn’t even tell me.',
              'player: She’s useful.',
              'luft: Yeah. She was useful to them too.',
            ] },
          { text: '“She’ll never come near you. I swear it.”', do: { rivalry: { luft: 14 }, bond: { luft: -5 } },
            then: ['luft: You swear. On what? You swore you’d find her, and you found her, and look what you did with her.'] },
          { text: '“Zange. Go.”', do: { rivalry: { luft: 16 }, bond: { luft: -6 } },
            then: [
              'zange: Yes, Head.',
              'She goes at once, without looking back, without a sound in her quiet shoes.',
              'luft: She didn’t even ask where.',
              'luft: You’ve got a dog now. Congratulations, Zugzwang.',
            ] },
        ] },
        'After that Lüft won’t see you. Her door stays shut.',
        SHUT,
      ] },
      { do: { flags: { luftKnowsZange: true } }, silent: true },
    ],
  },
  {
    // After the leash: she knocks, eventually.
    id: 'konig.luft.door2', trigger: 'turn', group: 'luft', priority: 35, chance: 0.5,
    when: { all: [{ flag: 'luftShutOut' }, { flag: 'luftKnowsZange' }, shutFor(6), { any: [PROGRAM, BAV] }] },
    title: 'KNOCK',
    beats: [
      'Lüft knocks on your door. It’s been three months.',
      'luft: I’m not here because it’s okay. It isn’t okay.',
      { if: { flag: 'motherDead' },
        then: ['luft: I’m here because Mother would have knocked. That’s all. That’s the only reason.'],
        else: ['luft: I’m here because Mother called me and told me to, and I can’t say no to her. That’s the only reason.'] },
      { choice: [
        { text: '“Come in.”', do: { bond: { luft: 3 } },
          then: ['She comes in. She sits on the very edge of the chair, ready to go, and stays an hour.'] },
        { text: '“I’ll keep her away from you.”', do: { bond: { luft: 2 } },
          then: ['luft: You’d better.', 'luft: You’d fucking better, Koni’.'] },
      ] },
      { do: { flags: { luftShutOut: false } }, silent: true },
    ],
  },
];

// ═════════════════════════ GRADUATION: the verdict (mech.js luftVerdict sets luftEnd/luftHail) ═════════════════════════

// Khan isn't a Program student; she watches from the gallery, and goes where Lüft goes.
const KHAN_GALLERY = { if: { flag: 'khanWithLuft' }, then: [
  'Up in the gallery Khan is on her feet, blessing the whole hall at the top of her voice.',
  { if: { flag: 'khanWithLuft', eq: 'house' }, then: ['She’s coming to Bavaria with Lüft. You can already hear the committee.'], else: ['Wherever Lüft goes now, Khan is going too.'] },
] };

const VERDICT = {
  // Played by the rule konig.luft.verdictScene after the graduation (or queued after a war recall),
  // once flags.luftEnd is set. One scene, branching on luftEnd.
  id: 'konig.luft.verdict', title: 'SEAT 7', sub: 'Graduation',
  beats: [
    { if: { flag: 'recalled' }, then: [
      'The phone in the Head of Estate’s study rings at six in the evening. It’s two in the morning in Fuchū.',
      'luft: Ich bin’s.',
      '~ It’s me, the old Bavarian way. The same two words you said to her from Mother’s study, the December before Tracen.',
      'luft: I heard. About the war. It’s on every channel here. They keep showing a map of the Rhine.',
      { if: { flag: 'luftEnd', eq: 'canon' }, then: [
        'luft: I’m not coming, Koni’. When I’m done here I’m not hailing anybody. Not the house, not a war. I’m gonna run for me.',
        'luft: Don’t argue. You always argue. I’m hanging up before you can.',
      ] },
      { if: { flag: 'luftEnd', eq: 'crown' }, then: [
        'luft: When I graduate I’m hailing the house. And then I’m coming for the crown. Krönungsrennen. War or no war.',
        'player: There might not be a Krönungsrennen.',
        'luft: Then make sure there is.',
      ] },
      { if: { flag: 'luftEnd', eq: 'home' }, then: [
        'luft: When I graduate, I’m coming home. War or no war. Somebody has to sit with you.',
        'player: Nobody has to.',
        'luft: Yeah. I know. I’m coming anyway.',
      ] },
      { if: { all: [{ flag: 'luftEnd', eq: 'own' }, { flag: 'luftHail', eq: 'tracen' }] }, then: [
        'luft: I’m staying here. Tracen. I told the Director already and she cried on me.',
        'luft: Don’t be weird about it.',
      ] },
      { if: { all: [{ flag: 'luftEnd', eq: 'own' }, { flag: 'luftHail', eq: 'free' }] }, then: [
        'luft: I’m not hailing anybody. I just… I don’t know. I wanted to hear you.',
        'She hangs up before you can say anything back.',
      ] },
      { if: { flag: 'khanWithLuft' }, then: ['Before the line goes dead you hear Khan in the background, shouting a blessing at you in Mongolian.'] },
      'The line clicks. You sit with the receiver in your hand for a while before you put it down.',
    ], else: [
      'The hailing comes after the last seat. One at a time, each graduate stands up and says out loud who she’ll race for now: her house, the academy, or no one.',
      'When the Director gets to seat seven, she’s already smiling.',
      'director: Eureka Lüft! You came in through the flowerbed, dearie, and you’re leaving by the front door.',
      'Lüft stands up. She has her earplugs in for the band.',
      '<3 Your heart is loud while you wait for her to say it.',
      { if: { flag: 'luftEnd', eq: 'canon' }, then: [
        'luft: No one.',
        'luft: I run for me.',
        'The hall doesn’t know what to do with that. Half of it claps. At the back, somebody from a German paper is writing very fast.',
        KHAN_GALLERY,
        '--',
        'Afterwards Lüft finds you on the steps of the great hall.',
        'luft: I’m not coming home, Koni’. And I don’t want your crown either. Don’t look at me like that.',
        'player: Like what?',
        'luft: Like you’re working out the move.',
        'luft: I’m gonna beat you. Not at the Krönungsrennen, not in front of the elders in their stupid black coats. Somewhere that isn’t yours. Longchamp. Ascot. The Arima. Somewhere nobody cares whose blood is in my legs and they just look at the number on the board. Then you can go home and tell them.',
        { choice: [
          { text: '“Then I’ll see you there.”', do: { bond: { luft: 3 }, rivalry: { luft: 3 } },
            then: ['luft: Yeah. You will.', 'She shakes your hand, properly, and then ruins it by hugging you.'] },
          { text: '“Eat something.”', do: { bond: { luft: 2 } },
            then: ['luft: Goddesses. Yes. Fine. I’ll eat something.', 'She hugs you, hard, and goes back in to find Khan.'] },
        ] },
      ] },
      { if: { flag: 'luftEnd', eq: 'crown' }, then: [
        'luft: Königsstätten Bayern.',
        'The hall claps. It doesn’t know what that means, from a girl the house released. You do.',
        'She doesn’t sit down. She turns, in front of the whole hall, and looks straight at you, and says it in German.',
        'luft: Krönungsrennen. September. Du und ich.',
        '~ The Coronation Race. September. You and me.',
        KHAN_GALLERY,
        { choice: [
          { text: 'Nod.', do: { rivalry: { luft: 3 } },
            then: ['You nod once. She sits down. The Director, who didn’t understand a word of it, says “Aha!” anyway.'] },
          { text: '“Ja.”', do: { rivalry: { luft: 2 }, bond: { luft: 2 } },
            then: ['Yes. You say it loud enough for the hall. She sits down, and she’s grinning.'] },
        ] },
      ] },
      { if: { flag: 'luftEnd', eq: 'home' }, then: [
        'luft: Königsstätten Bayern.',
        'She says it to the hall. Then she looks at you, and her ears are bright red.',
        'luft: I’m coming home, Koni’. If that’s… I mean. I’m coming anyway.',
        KHAN_GALLERY,
        'By morning there’s a fax from House Geriat about the codex. You put your coffee on it.',
        { do: { m: { honor: 3, hGeriat: -4, hBeowulf: -2, hLinder: 2, hSchulz: 2 }, bond: { luft: 3 } } },
      ] },
      { if: { all: [{ flag: 'luftEnd', eq: 'own' }, { flag: 'luftHail', eq: 'tracen' }] }, then: [
        'luft: Tracen.',
        'The Director cries, loudly, into her own sleeve.',
        KHAN_GALLERY,
        'Afterwards Lüft finds you by the doors.',
        'luft: Don’t be weird about it.',
        'player: I’m not.',
        'luft: You’re being weird about it with your whole face.',
        { choice: [
          { text: '“It suits you.”', do: { bond: { luft: 3 } },
            then: ['luft: Yeah. I think it does.'] },
          { text: '“The house won’t forget.”', do: { rivalry: { luft: 3 } },
            then: ['luft: The house never forgets anything, Zugzwang. That’s the whole problem with it.'] },
        ] },
      ] },
      { if: { all: [{ flag: 'luftEnd', eq: 'own' }, { flag: 'luftHail', eq: 'free' }] }, then: [
        'luft: No one.',
        'She says it fast, to the floor, and sits back down before the hall has decided whether to clap. She doesn’t look for you.',
        { if: { flag: 'khanWithLuft' }, then: ['Up in the gallery Khan gets up and goes after her, pushing along the row, apologizing to nobody.'] },
        'She’s gone before the reception. Somebody says she went to look at a room over a laundromat in Fuchū.',
        'You stand at the reception for an hour with a glass of orange juice, and you don’t drink any of it.',
      ] },
    ] },
  ],
};

// ═════════════════════════ 2005: the crown ═════════════════════════

const CROWN = [
  {
    // luftEnd 'crown': she hailed the house to take it.
    id: 'konig.luft.challenge', trigger: 'turn', priority: 70,
    when: { all: [BAV, { flag: 'luftEnd', eq: 'crown' }, { notFlag: 'luftChallenge' }, { calYear: 2005 }, { turn: { gte: 2, lte: 10 } }] },
    title: 'THE CHALLENGE', sub: 'The long room',
    beats: [
      'Lüft has come home for the crown. She asks for it in the long room, in front of all eight houses.',
      'The long room is the committee’s: one table, the eight heads of house, and you at the end in Mother’s chair.',
      'Lüft comes in without knocking, in the house’s steel boots. Every head turns.',
      { if: { flag: 'luftSpurs', eq: 'silver' }, then: ['The silver spurs are on her heels.'] },
      { if: { flag: 'luftSpurs', eq: 'brass' }, then: ['Her spurs are brass, from a pawnshop in Fuchū. Every head at the table sees it.'] },
      'luft: Eureka Lüft. I hailed this house in December.',
      'luft: I want the crown.',
      'Nobody says anything. Then everybody does.',
      'heinrich: Absurd. Put her out.',
      'hedwig: The blood comes through the mothers, dear. Yours came from somewhere else entirely.',
      'margarethe: Oh, the papers will love it. Two sisters. I could have half of Munich at the rail.',
      'walburga: She hailed us. That makes her ours, Heinrich, whether you like her face or not.',
      'Lüft doesn’t look at any of them. She’s looking at you.',
      { prompt: 'Every head at the table is waiting for you.', choice: [
        { text: '“Take it on the track. Where they can all see.”', do: { rivalry: { luft: 5 }, m: { honor: 3, hFritz: 2, hMuller: 2 } },
          then: [
            'player: The Krönungsrennen. September.',
            'luft: Fine.',
            'The secretary writes it in the minutes. Heinrich Beowulf asks for his objection to be written in too, and it is.',
          ] },
        { text: '“Take it on the track. Don’t make it easy.”', do: { rivalry: { luft: 6 }, bond: { luft: 2 }, m: { honor: 2, hMuller: 2 } },
          then: ['player: The Krönungsrennen. September.', 'luft: Wasn’t gonna.'] },
        { text: '“Take it on the track, if you can.”', do: { rivalry: { luft: 8 }, m: { hBeowulf: 3, hGeriat: 2 } },
          then: ['player: The Krönungsrennen. September. You won’t.', 'luft: We’ll see, Head of Estate.'] },
      ] },
      'She walks out the way she came in. It’s steel on stone the whole length of the long room, and she doesn’t flinch at her own boots once.',
      { do: { flags: { luftChallenge: true } } },
    ],
  },
  {
    // The race itself: late September 2005 (turn 17). mech.js raceResult sets crownKept/crownLost.
    id: 'konig.luft.crown.before', trigger: 'race_before', priority: 90,
    when: { all: [{ raceId: KRONUNG }, { flag: 'luftEnd', eq: 'crown' }, { inField: 'luft' }] },
    title: 'THE CORONATION RACE', sub: 'Galopprennbahn Königsstätten',
    beats: [
      'The Krönungsrennen is the house’s own race: 2,400 meters on the Galopprennbahn, in front of the whole house. This year the crown is on it.',
      'itsuki: Good evening from Bavaria, where Japan Racing Live has been let in for the very first time!',
      'yuki: Itsuki-san, they searched my bag three times!',
      'The elders sit in black in the front row of the stone stand. Two hundred squires line the rail in their steel boots.',
      'When you walk out, the squires stamp, all at once. It comes up through the turf into your shins.',
      'When Lüft walks out, they stop.',
      'Her ears went flat at the stamping, and in the quiet after it they stay flat.',
      { if: { flag: 'khanWithLuft', eq: 'house' }, then: ['Up in the stand somebody starts a hymn to the three goddesses, off key and very loud. Hedwig Geriat turns around in the front row to look. Khan stares straight back at her and keeps singing.'] },
      'Grandmother is in the front row. So is every knight in the house.',
      { if: { flag: 'motherDead' }, then: ['At the gates she’s beside you. Mother’s ring is on its chain, inside your silks.'], else: ['At the gates she’s beside you.'] },
      { prompt: 'The starter is walking to the box.', choice: [
        { text: '“Gib ois, Eureka.”', do: { bond: { luft: 3 } },
          then: ['~ Bavarian, from the old dialect you grew up in: give it everything.', 'She doesn’t answer. Her ears come up, though, for the first time since the stamping.'] },
        { text: '“You’ll see my back.”', do: { rivalry: { luft: 3 } },
          then: ['luft: I’ve seen it my whole life, Koni’. Today I want your face.'] },
        { text: 'Say nothing. Look straight ahead.', do: { stats: { willpower: 4 } },
          then: ['The house taught you that. It works on everyone but her.'] },
      ] },
      '“Blink three.”',
      '“Aye.”',
      '“Set.”',
    ],
  },
  {
    id: 'konig.luft.crown.kept', trigger: 'race_after', priority: 95,
    when: { all: [{ raceId: KRONUNG }, { flag: 'crownKept' }, { flag: 'luftEnd', eq: 'crown' }] },
    title: 'KNEEL', sub: 'Galopprennbahn Königsstätten',
    beats: [
      { if: { lastRace: { with: 'luft' } }, then: [
        (ctx) => {
          const p = ctx.lastRace?.cast?.luft;
          return [p ? `You crossed the line first. Lüft was ${nth(p)}. It’s up on the board, your number over hers.` : 'You crossed the line first. It’s up on the board, your number over hers.'];
        },
        'The squires don’t stamp. Nobody knows if they’re allowed.',
        'Lüft walks back up the straight to where you’re standing in front of the stand. She stops in front of you.',
        'Then she goes down on one knee on the turf, in front of the elders and the squires and Japan Racing Live, and bows her head.',
        'luft: Head of Estate.',
        'itsuki: (very quietly, for once) Yuki. Yuki, are you seeing this?',
        'yuki: I am, Itsuki-san.',
        { prompt: 'Your sister is kneeling to you in front of the whole house.', choice: [
          { text: 'Let the house see it.', do: { m: { honor: 6, hGeriat: 5, hBeowulf: 4, hFritz: 3 } },
            then: [
              'You stand there and let them all see it. Ten seconds. Twenty. Then the squires stamp, all at once, and this time it’s for both of you.',
              'player: Get up, Ritterin.',
              'She gets up. Her ears are flat from the stamping and she’s grinning anyway.',
            ] },
          { text: 'Pull her up.', do: { bond: { luft: 6 }, m: { honor: 2 } },
            then: [
              'You take her by the arm and pull her up before the turf has even wet her knee.',
              'luft: Koni’. They’re all watching.',
              'player: Good.',
            ] },
          { text: 'Kneel down with her.', do: { bond: { luft: 10 }, rivalry: { luft: -10 }, m: { honor: -4, hGeriat: -6, hBeowulf: -4, hSchulz: 3, hLinder: 3 } },
            then: [
              'You go down on one knee on the turf, facing her, in your silks, in front of all of them. The Head of Estate, kneeling. Hedwig Geriat stands up in the front row.',
              'luft: What are you doing? What the fuck are you doing?',
              'player: You ran well.',
              'luft: You can’t… Koni’, get up. They’re gonna be writing about this for a hundred years.',
              'Neither of you gets up for a while.',
            ] },
        ] },
        'That night she moves out of the guest wing and into the narrow room over the yard, the one she had as a squire.',
        { do: { rivalry: { luft: -6 }, bond: { luft: 4 } } },
      ], else: [
        'Lüft didn’t make the start. Her name was on the card and her stall was empty, and nobody from the stewards’ room will say why.',
        'The house doesn’t know what to do with that. Neither do you.',
        'Two days later there’s a note under your door in her handwriting.',
        '~ “Next year. E.”',
        { do: { rivalry: { luft: 4 } } },
      ] },
    ],
  },
  {
    // She challenged and König didn't run it. (No crownKept/crownLost: see the report.)
    id: 'konig.luft.crown.skipped', trigger: 'turn', priority: 60,
    when: { all: [{ flag: 'luftChallenge' }, { calYear: 2005 }, { turn: { gte: 18 } }, { notFlag: 'crownRun' }] },
    title: 'THE EMPTY STALL', sub: 'Galopprennbahn Königsstätten',
    beats: [
      'You didn’t run the Krönungsrennen. Lüft did.',
      (ctx) => {
        const r = luftResult(ctx, (x) => x.raceId === KRONUNG);
        if (r?.place === 1) return ['She ran 2,400 meters in front of the whole house with an empty stall beside her where the Head of Estate should have been, and won it, and stood alone in front of the stand afterwards and waited for you.'];
        return [r ? `She ran 2,400 meters in front of the whole house with an empty stall beside her where the Head of Estate should have been. She finished ${nth(r.place)}, and stood alone in front of the stand afterwards and waited for you.` : 'Her stall was full and yours was empty, and the whole house saw it.'];
      },
      'Every head of house was in the front row. So was your grandmother.',
      'Her note is under your door in the morning.',
      '~ “You didn’t come. E.”',
      { do: { rivalry: { luft: 10 }, m: { honor: -12, pressure: 8, hBeowulf: -8, hGeriat: -6, hMuller: -4 } } },
    ],
  },
];

// ═════════════════════════ AFTER THE PROGRAM: Lüft at the Institute ═════════════════════════

const BAVARIA = [
  {
    id: 'konig.luft.b.home', trigger: 'turn', group: 'luft', priority: 45,
    when: { all: [BAV, { flag: 'luftEnd', eq: 'home' }, { any: [{ flag: 'crowned' }, { turn: { gte: 3 } }, { calYear: { gte: 2006 } }] }] },
    title: 'HOME', sub: 'The Institute · 04:10',
    beats: [
      'Lüft came home on the night train from Munich, with one bag and her earplugs.',
      'You gave her the narrow room over the yard, the one she had as a squire. Nobody has slept in it since she left.',
      'The Institute wakes at 04:30 with two bells, and then two hundred pairs of steel-soled boots hit the stone right under her window.',
      'At ten past four you’re at the top of the stairs, the way you are every morning. Her door opens at a quarter past. She was awake already. She always did like being up before the bells.',
      { prompt: 'She sees you at the top of the stairs.', choice: [
        { text: 'Nod.', do: { bond: { luft: 4 } },
          then: ['You nod once.', 'player: Home.', 'luft: Yeah. Home, Koni’.'] },
        { text: 'Walk her down the east staircase.', do: { bond: { luft: 3 }, rivalry: { luft: 1 } },
          then: [
            'Forty-one steps. There’s a red carpet runner on them now, held down with brass rods. Somebody decided that, after her.',
            'You walk down beside her, step for step. Halfway down she counts under her breath, and you let her. At the bottom she breathes out.',
          ] },
      ] },
      '--',
      'The bells go. She has both hands over her earplugs, and she’s smiling anyway.',
      'luft: I forgot how fucking loud this place is.',
      { do: { m: { honor: 2, hGeriat: -2, hLinder: 2, hSchulz: 1 } } },
    ],
  },
  {
    id: 'konig.luft.b.boots', trigger: 'turn', group: 'luft', priority: 40,
    when: { all: [BAV_WARM, { any: [{ all: [{ calYear: 2005 }, { turn: { gte: 4 } }] }, { calYear: { gte: 2006 } }] }] },
    title: 'THE YARD', sub: 'The Institute',
    beats: [
      'Lüft hasn’t slept properly since she came home. It’s the yard: at 04:30 two hundred pairs of steel boots hit the stone at once, right under her window.',
      'She doesn’t complain. Linder tells you instead.',
      'linder: She is not sleeping, Head of Estate. I saw her in the boot room at four this morning with her hands over her ears, waiting for it. I thought you should know.',
      { prompt: 'The boots are in the codex. You’re the Head of Estate.', choice: [
        { text: 'Give her a room on the far side, over the chapel.', do: { bond: { luft: 3 } },
          then: [
            'luft: The chapel? Mother’s out there.',
            'player: Yes.',
            'luft: …Okay. That’s actually okay.',
          ] },
        { text: 'Put the yard in rubber soles before six.', do: { bond: { luft: 6 }, m: { honor: -2, hGeriat: -6, hBeowulf: -3, hSchulz: 2 } },
          then: [
            'Hedwig Geriat writes to you the same day, very politely, about the codex.',
            'You write back one line: the codex says steel on the track. The yard is not the track.',
          ] },
        { text: 'Do nothing. She’ll get used to it.', do: { rivalry: { luft: 4 } },
          then: ['She doesn’t get used to it. She just gets quieter about it.'] },
      ] },
    ],
  },
  {
    id: 'konig.luft.b.khan', trigger: 'turn', group: 'luft', priority: 38,
    when: { all: [BAV, { flag: 'khanWithLuft', eq: 'house' }] },
    title: 'THE AGNES', sub: 'The Institute yard',
    beats: [
      'Khan has come to Bavaria with Lüft. On her first morning she prays in the yard at a quarter past four, with her drum.',
      'The bells haven’t gone yet. Two hundred squires are awake anyway.',
      'Lüft comes down in her coat and stops her with one hand flat on the drum. Khan stops at once.',
      'khan: Ah. Sorry, my duchess. Your ears. I forgot which house I was in.',
      'By breakfast there are three letters on your desk: House Geriat, House Beowulf, and House Auzmuerzer, who want to know who signed for a crate of incense.',
      { prompt: 'House Geriat asks, very politely, what an Agnes is doing in the yard.', choice: [
        { text: '“She’s Lüft’s. She stays.”', do: { bond: { luft: 5, khan: 3 }, m: { hGeriat: -5, hBeowulf: -3 } },
          then: ['You write it on the bottom of Hedwig Geriat’s letter and send it back to her.'] },
        { text: '“No drum before the bells.”', do: { bond: { khan: 1 }, m: { hGeriat: 2 } },
          then: ['khan: After the bells? Oh, that’s so much worse for them. Yes!'] },
      ] },
      { do: { meet: ['khan'] }, silent: true },
    ],
  },
  {
    id: 'konig.luft.b.grave', trigger: 'turn', group: 'luft', priority: 36,
    when: { all: [BAV_WARM, { flag: 'motherDead' }, { month: 7 }] },
    title: 'JULY', sub: 'Behind the chapel',
    beats: [
      'It’s July. Mother died in July. Lüft goes out to the chapel after supper, and you go after her.',
      'Spießkönig is buried behind the chapel under a flat stone: her name and the crest. The codex doesn’t allow anything else.',
      'Lüft is sitting on the grass beside it with her earplugs in her hand, not in her ears. It’s the quietest place on the estate.',
      'luft: She wrote me once. In two years in Japan, once. “Your left hand is still lazy.”',
      'luft: It still is, by the way. I never fixed it.',
      { choice: [
        { text: 'Sit down next to her.', do: { bond: { luft: 4 }, m: { stress: -3 } },
          then: ['You sit. The grass is wet and you don’t care. The clock in the hall strikes nine across the yard, and she puts her earplugs back in, and you both stay.'] },
        { text: '“Fix it. She’d want it fixed.”', do: { bond: { luft: 2 }, rivalry: { luft: 2 } },
          then: ['luft: Goddesses, you sound like her.', 'player: Somebody has to.'] },
      ] },
    ],
  },
  {
    id: 'konig.luft.b.chessroom', pool: 'evening:luft', once: true, priority: 2, when: BAV_WARM,
    title: 'BOARD NINETEEN', sub: 'The Institute chess room', card: false,
    beats: [
      'Lüft wants to play in the chess room on the second floor, where you both learned.',
      'Forty boards under the windows. She goes straight to board nineteen and runs her thumb along the underside of the table until she finds it: an E, carved when she was eight.',
      'luft: Still there.',
      'You carved a Z under board twenty the same week, with the point of a compass, deeper than hers.',
      'luft: Yours is deeper.',
      'player: You were rushing.',
      'luft: I was eight, and Mother was coming down the corridor!',
      { prompt: 'She sets up the pieces.', choice: [
        { text: 'Play her properly.', check: { stat: 'intelligence', dc: 680 },
          pass: ['You win in thirty-four moves. She makes you shake hands at the end, the way squires do at a tournament.', { do: { rivalry: { luft: 2 }, bond: { luft: 2 }, stats: { intelligence: 2 } } }],
          fail: ['She beats you. In this room. She makes you shake hands at the end, the way squires do at a tournament, and she enjoys every second of it.', { do: { rivalry: { luft: 3 }, bond: { luft: 2 }, stats: { intelligence: 1 } } }] },
        { text: 'Leave the door open and let the squires watch.', do: { bond: { luft: 2 }, m: { honor: 2 } },
          then: ['A row of squires gathers in the doorway, pretending to read the notice board. By the end there are eleven of them, watching the Head of Estate and the Duchess play at the boards where they learned.'] },
      ] },
    ],
  },
  {
    id: 'konig.luft.b.squires', pool: 'social:luft', once: true, priority: 3, when: BAV_WARM,
    title: 'THE BOOT ROOM', sub: 'The Institute', card: false,
    beats: [
      'You and Lüft are in the boot room when two squires come in talking and don’t see you behind the racks.',
      'whisper1: …the Weber girl. She’s back.',
      'whisper2: My sister says she jumped.',
      'Lüft goes very still. She hears every word. She always has.',
      { choice: [
        { text: '“You two. Laps of the yard, until supper.”', do: { bond: { luft: 3 }, m: { honor: 1 } },
          then: [
            'whisper1: H-Head of Estate! We didn’t–',
            'player: Until supper.',
            'They go. You hear their boots in the yard for the rest of the afternoon.',
            'luft: You’re so petty, Koni’.',
            'player: Yes.',
          ] },
        { text: 'Let her answer them.', do: { bond: { luft: 2 }, m: { honor: 2 } },
          then: [
            'luft: I didn’t jump. Somebody pushed. Tell your sister.',
            'They go white and leave without their boots.',
          ] },
      ] },
    ],
  },
  {
    // Before the race, she's a challenger in the house.
    id: 'konig.luft.b.rival', pool: 'social:luft', once: true, priority: 5, when: CHALLENGER,
    title: 'THE DRILLS', sub: 'The yard · 04:10', card: false,
    beats: [
      'You find Lüft in the yard before the bells, running the house drills the way Mother taught you both: the Gaze, the Pace, the Form, every stride the same length as the last.',
      'She doesn’t stop when she sees you.',
      'luft: You’re early.',
      'player: I’m always early.',
      'luft: I know. That’s why I’m earlier.',
      { choice: [
        { text: 'Run it beside her.', do: { rivalry: { luft: 3 }, bond: { luft: 2 }, stats: { strength: 2 } },
          then: ['You run it stride for stride, the way you did every morning as squires. Neither of you says a word. At the end she’s half a step up, and she knows you saw.'] },
        { text: 'Watch her and say what’s wrong.', do: { rivalry: { luft: 4 } },
          then: ['player: Left hand.', 'luft: I know about the left hand, Zugzwang. Everybody in the world knows about the left hand.'] },
      ] },
    ],
  },
  {
    id: 'konig.luft.b.days', pool: 'social:luft', once: false, cooldown: 4, chance: 0.4, when: BAV_WARM,
    title: 'LÜFT', sub: 'The Institute', card: false,
    beats: [
      { random: [
        ['Lüft helps you with the house’s letters. She drafts them in German, you sign them “Z.”, and by midnight the tallest pile is the shortest.'],
        ['Lüft sits at the back of a committee session and draws the long room in the margin of her notes: eight little figures round a table and one very tall one at the end.'],
        ['Lüft spends the day with House Schulz in the kitchens. She comes back with flour on her boots and an apple in each pocket, one for you.'],
        ['You run the yard with Lüft at 04:30. She runs with her earplugs in and doesn’t put her hands over her ears once.'],
      ] },
      { do: { m: { stress: -2 } }, silent: true },
    ],
  },
];

// ═════════════════════════ AFTER THE PROGRAM: letters from Japan ═════════════════════════

const LETTERS = [
  {
    id: 'konig.luft.letter.1', trigger: 'turn', group: 'luft', priority: 35,
    when: { all: [AWAY, { calYear: 2005 }, { turn: { gte: 3 } }] },
    title: 'AIRMAIL', sub: 'From Fuchū', card: false,
    beats: [
      'A letter from Japan, in Lüft’s handwriting.',
      { if: { flag: 'luftHail', eq: 'tracen' },
        then: ['~ “Koni’. Room 214 is the same. The radiator still clanks in threes. Hisame says I’m a pain in her ass, which from Hisame is basically a medal. The juniors are scared of me. It’s great. E.”'],
        else: ['~ “Koni’. I have a room over a laundromat. It hums all day and I don’t mind it. I don’t mind it at all, isn’t that weird? Don’t send money. I mean it. E.”'] },
      { if: { flag: 'khanWithLuft' }, then: ['~ Under it, in enormous capitals: “SHE IS EATING. I AM SEEING TO IT. KHAN.”'] },
      { choice: [
        { text: 'Write back.', do: { bond: { luft: 2 } },
          then: ['~ “Schreib mir. Z.”', '~ Write to me.'] },
        { text: 'Put it in the drawer.',
          then: ['You put it in the drawer with the house’s letters, on top.'] },
      ] },
    ],
  },
  {
    id: 'konig.luft.letter.2', trigger: 'turn', group: 'luft', priority: 34,
    when: { all: [AWAY, { calYear: 2005 }, { turn: { gte: 14 } }] },
    title: 'AIRMAIL', sub: 'From Fuchū', card: false,
    beats: [
      'Another letter from Lüft.',
      { if: { flag: 'luftDrinking' },
        then: ['~ “I’m fine. Don’t call the Director. I mean it. E.”', 'Three lines. The handwriting gets worse toward the bottom.'],
        else: ['~ “Watched one of yours at four in the morning on a TV in a ramen place. The owner kept turning it up for me. I didn’t tell him. You didn’t look back once. Mother would’ve liked that. E.”'] },
      { do: { bond: { luft: 1 } }, silent: true },
    ],
  },
  {
    id: 'konig.luft.letter.3', trigger: 'turn', group: 'luft', priority: 33,
    when: { all: [AWAY, { calYear: 2006 }, { turn: { gte: 1 } }] },
    title: 'AIRMAIL', sub: 'From Fuchū', card: false,
    beats: [
      'A postcard from Lüft: Fuchū under snow.',
      { if: { flag: 'luftEnd', eq: 'canon' },
        then: ['~ “It snowed. I ran in it. I’m coming for you somewhere that isn’t yours. Don’t forget. E.”'],
        else: ['~ “It snowed. Snow’s quiet. You’d hate it. E.”'] },
      { do: { bond: { luft: 1 } }, silent: true },
    ],
  },
];

// ═════════════════════════ CHATTER (Socialize and evenings, when no scene plays) ═════════════════════════

const CHATTER = [
  'Lüft does her stretches on your floor and complains about Khan the whole time. You don’t have to say anything. She doesn’t want you to.',
  'Lüft borrows your boot polish and doesn’t give it back.',
  'You play chess with Lüft. She attacks from the first move and leaves her king wide open, the same as when she was eight. You take it. She resets the board without a word.',
  'Somebody drops a tray in the cafeteria. Lüft’s ears pin back and she loses her place in what she was saying, then picks it up again.',
  'Lüft keeps her earplugs in the whole hour. She reads your lips when she can be bothered, and says “What?” when she can’t.',
  'Lüft tells you about a dream where the Institute was underwater. You don’t know what to say to that. She says “Yeah, me neither,” and you talk about lunch instead.',
  'You watch wrestling with Lüft with the sound off. She roots for whoever’s losing.',
  { when: { notFlag: 'luftRubber' }, text: 'You walk the outer track with Lüft at dusk. She keeps to the inside, away from your boots.' },
  { when: { flag: 'luftRubber' }, text: 'You walk the outer track with Lüft. With the rubber on your heels, she walks right next to you.' },
  { when: { all: [{ flag: 'hearing', eq: 'codex' }, { calYear: 2002 }] }, text: 'Lüft calls you “Heiress” the whole hour, every single time, on purpose.' },
  { when: { all: [{ flag: 'hearing', eq: 'silent' }, { calYear: 2002 }] }, text: 'Lüft talks to you about everything except the hearing. You let her.' },
  { when: { all: [{ flag: 'hearing', eq: 'shout' }, { calYear: 2002 }] }, text: 'Lüft does an impression of you at the hearing for Caviar. It’s very loud and very bad, and Caviar laughs until she gets hiccups.' },
  { when: { notFlag: 'motherDead' }, text: 'Lüft asks if Mother ever mentions her in her letters. “Every letter,” you say. “Your left hand.” She laughs so hard she has to lie down.' },
  { when: { flag: 'motherDead' }, text: 'Lüft asks to hold Mother’s ring. She weighs it in her palm and gives it back without a word.' },
  { when: { castRace: { id: 'luft', won: true } }, text: 'Lüft won at the weekend. She pretends she doesn’t want to talk about it for about four minutes.' },
  { when: { castRace: { id: 'luft', won: true, grade: 'G1' } }, text: 'Lüft has a G1. The trophy is on the windowsill of 214, and Khan has put incense in front of it.' },
  { when: { castRace: { id: 'luft', placeGte: 4 } }, text: 'Lüft finished down the field at the weekend. She doesn’t want to talk about it, so you don’t.' },
  { when: HURT, text: 'Lüft can’t race yet. She sits on the rail while you train and times you, and tells you your splits are boring.' },
  { when: { rivalry: 'luft', gte: 60 }, text: 'Lüft spends the hour asking how you ran your last race, every 200 meters of it, and writes it all down. She isn’t being friendly.' },
  { when: { bond: 'luft', gte: 70 }, text: 'Lüft falls asleep on Caviar’s bed halfway through a sentence. You put the fan on low and leave her.' },
  { when: { all: [{ flag: 'klTogether' }, { notFlag: 'klBroken' }] }, text: 'Lüft is in a good mood and won’t say why. Khan, passing the door, says why, loudly.' },
  { when: { all: [{ flag: 'klTogether' }, { notFlag: 'klBroken' }, PROGRAM] }, text: 'Khan is sitting on Lüft’s bed when you come in, and doesn’t get off it. Lüft doesn’t ask her to.' },
  { when: { flag: 'klBroken' }, text: 'Lüft doesn’t mention Khan anymore. Neither do you.' },
  { when: { flag: 'luftDrinking' }, text: 'Lüft’s eyes are red. She says it’s Khan’s incense. You let her.' },
  { when: { all: [{ flag: 'luftDrinking' }, PROGRAM] }, text: 'There’s a can in Lüft’s bin, crushed flat. She sees you see it.' },
  { when: { all: [{ flag: 'zRoute', eq: 'luft' }, { seen: 'konig.luft.zfound' }] }, text: 'Lüft spent Sunday at the river with Zange again. She says Zange tried natto for the first time and spat it into a bin.' },
  { when: { all: [{ flag: 'luftKnowsZange' }, { flag: 'zRoute', eq: 'rehab' }] }, text: 'Lüft asks if Zange is eating. She asks it to the window, not to you.' },
  { when: { all: [{ flag: 'luftKnowsZange' }, { flag: 'zRoute', eq: 'leash' }] }, text: 'Lüft checks the corridor behind you before she lets you in. She always checks now.' },
  { when: { flag: 'luftSpurs', eq: 'silver' }, text: 'Lüft’s silver spurs are on her boots. She polishes them more than the boots.' },
  { when: { flag: 'luftSpurs', eq: 'brass' }, text: 'Lüft’s brass spurs are going green at the edges. She won’t polish them. She says they’re fine.' },
  { when: BAV_WARM, text: 'Lüft eats breakfast with you at the Head’s table in the Institute hall, and half the squires watch every spoonful.' },
  { when: BAV_WARM, text: 'Lüft spends the evening in the chess room teaching a first-year squire the knight. She’s much more patient than you.' },
  { when: CHALLENGER, text: 'Lüft passes you in the corridor and says “Head of Estate,” and doesn’t stop walking.' },
];

// ═════════════════════════ HER LIFE (castLife: invitations, mail, what she did) ═════════════════════════

const IN_JAPAN = PROGRAM;
const CAST_LIFE = {
  luft: {
    invites: [
      { text: 'A note under your door in Lüft’s handwriting: “Konbini. 2am. Bring money.”', kind: 'konbini', when: IN_JAPAN },
      { text: 'Your keitai buzzes. Lüft: “can’t sleep. konbini?”', kind: 'konbini', when: IN_JAPAN },
      { text: 'Lüft, in your doorway: “Track. Tonight. I lead.”', kind: 'track', when: { all: [IN_JAPAN, { rivalry: 'luft', gte: 25 }] } },
      { text: 'Your keitai buzzes. Lüft: “chess?”', kind: 'chess', when: IN_JAPAN, weight: 12 },
      { text: 'Lüft knocks once and opens the door before you answer. “Walk. Come on.”', kind: 'walk', when: { all: [IN_JAPAN, { notSeen: 'konig.luft.inv.walk' }] } },
      { text: 'A squire knocks, white in the face. “The… the Duchess asks if the Head of Estate will play chess.”', kind: 'chess', when: BAV_WARM, weight: 12 },
    ],
    // Her keitai mail: lowercase, short, blunt.
    mail: [
      { id: 'l_boots', text: 'your boots. it’s 1am.', when: { all: [IN_JAPAN, { notFlag: 'luftRubber' }] }, cooldown: 20 },
      { id: 'l_eat', text: 'did you eat', cooldown: 16 },
      { id: 'l_won', text: ['won.', 'did you see'], when: { castRace: { id: 'luft', won: true } }, weight: 30 },
      { id: 'l_saw', text: 'saw your race. you didn’t look back once. creepy.', when: { lastRace: { won: true, recent: 2 } }, cooldown: 10 },
      { id: 'l_lost', text: 'that sucked. you okay', when: { lastRace: { placeGte: 4, recent: 2 } }, weight: 25 },
      { id: 'l_khan', text: ['khan is drumming', 'it’s 5am', 'koni’ please'], when: { all: [IN_JAPAN, { met: 'khan' }] }, cooldown: 24 },
      { id: 'l_cav', text: 'tell caviar her lamp is fine. she asked me if it bothers me. it’s a lamp. it doesn’t make noise.', once: true, when: IN_JAPAN },
      { id: 'l_snow', text: 'snow!!', when: { month: [1, 2, 12] }, cooldown: 24 },
      { id: 'l_mother', text: 'thinking about her today', once: true, when: { all: [{ flag: 'motherDead' }, { calYear: 2004 }, { month: 7 }] }, weight: 60 },
      { id: 'l_koni', text: 'koni’', when: { bond: 'luft', gte: 70 }, cooldown: 30 },
      { id: 'l_coffee', text: 'your coffee is still the worst thing i ever drank. can i have some', when: { seen: 'konig.luft.s.coffee' }, cooldown: 24 },
      { id: 'l_zange', text: ['zange says hi.', 'she typed it herself. h. i.'], once: true, when: { all: [{ flag: 'zRoute', eq: 'luft' }, { seen: 'konig.luft.zfound' }] } },
      { id: 'l_sept', text: 'September.', once: true, when: CHALLENGER, weight: 40 },
      { id: 'l_bells', text: 'bells in 10 min. you up?', when: BAV_WARM, cooldown: 20 },
      { id: 'l_hurt', text: 'can’t run for a while. it’s fine. stop texting the nurse', once: true, when: HURT, weight: 40 },
    ],
    goals: [
      { text: 'Get through the intake ceremony without walking out.', when: { all: [{ calYear: 2002 }, { turn: { lte: 2 } }] } },
      { text: 'Win a graded race.', when: { calYear: { lte: 2003 } } },
      { text: 'Win a G1.', when: { calYear: 2004 } },
      { text: 'Sleep four hours in a row.' },
      { text: 'Stop flinching at the gate.' },
      { text: 'Beat König where the whole house can see it.', when: { rivalry: 'luft', gte: 50 } },
      { text: 'Find out whose hand it was.', when: { notFlag: 'luftKnowsZange' } },
      { text: 'Teach Zange to order food without asking first.', when: { all: [{ flag: 'zRoute', eq: 'luft' }, { seen: 'konig.luft.zfound' }] } },
      { text: 'The Krönungsrennen.', when: CHALLENGER },
      { text: 'Get some sleep through the 04:30 bells.', when: BAV_WARM },
    ],
    lines: {
      see: {
        khan: [
          '{a} and {b} fought about the window in 214 for an hour. The window stayed open.',
          '{b} dragged {a} up to the Dormitory B roof at dawn to pray. {a} slept through it sitting up.',
          '{a} let {b} bless her boots. She said it was the only way to make her stop asking.',
        ],
        flora: [
          '{a} spent the night in the greenhouse with {b}, watering seedlings by flashlight.',
          '{b} gave {a} a sprig of lavender for her pillowcase.',
        ],
        flight: [
          '{a} held a wing spar for {b} for three hours and didn’t ask what it was for.',
          '{a} sat in {b}’s workshop with her earplugs in while {b} riveted. Neither of them talked.',
        ],
        linder: ['{a} and {b} talked at the rail of the back straight. {b} called her Duchess.'],
        _: ['{a} spent an evening with {b}.'],
      },
      train: [
        '{a} ran the far turn alone with her earplugs in until the floodlights went off.',
        '{a} trained on the Tama riverbank, where it’s quieter.',
        '{a} did gate practice with Hisame. She was late off the mark every time the horn went.',
      ],
      rest: [
        '{a} slept until noon with her earplugs in.',
        '{a} rested. Khan says that means lying on her bed staring at the ceiling.',
      ],
      out: [
        '{a} walked to the konbini at two in the morning and came back with an egg sandwich.',
        '{a} sat on the riverbank all afternoon by herself.',
      ],
    },
  },
};

// ═════════════════════════ GIFTS (she has no tastes in shop.js, so the item lines carry it) ═════════════════════════

const GIFT_LINES = {
  luft: {
    love: ['Lüft goes quiet and turns it over in her hands. “Koni’. Seriously?”'],
    like: ['Lüft says thanks, and means it, and looks embarrassed about meaning it.'],
    neutral: [
      'Lüft takes it and says “Thanks, dude.” It goes on her shelf, which is mostly empty.',
      'Lüft looks at it, then at you. “What’s this for?” You don’t have an answer. She keeps it.',
    ],
    dislike: ['Lüft holds it at arm’s length. “Okay. Thanks. I guess.”'],
    repeat: ['“You gave me one of these already, Koni’.” She keeps it anyway.'],
    items: {
      chess: ['Lüft flips straight to the back of the book, where the hard ones are. “You want me to do these, don’t you.” She does three that night and leaves the fourth on your desk with a question mark on it.'],
      mandarins: ['Lüft peels one at the window and eats it slowly. “My grandmother put these on the shrine shelf,” she says, and doesn’t say anything else.'],
      chocolate: ['Lüft eats the whole box in one sitting and then looks at you like it was your fault.'],
      incense: ['Lüft sniffs the packet. “You know who’s gonna burn this, right?” It’s on Khan’s shelf by the evening.'],
      tea: ['Lüft reads the label. “Tea? From you?” She makes it in a paper cup from the hot-water tap in the common room, and it’s fine.'],
      flowers: ['Lüft holds the bouquet well away from her face. “Did you lose a bet?”'],
      phonecard: ['Lüft turns the phone card over. “Who am I gonna call? Ibaraki?” She keeps it in her wallet anyway, and on Sunday she’s at the lobby payphone for six minutes, talking very politely in Japanese.'],
      seeds: ['Lüft reads the packet. “Flora’s gonna be so happy.” She doesn’t plant them. Flora does.'],
      parts: ['Lüft weighs the servo in her hand. “What do I do with this, Koni’?” It’s in Flight’s workshop by the weekend.'],
      newest: ['Lüft looks at it, then at you. “Who told you this was cool?” She uses it every day for a week.'],
    },
  },
};

// ═════════════════════════ THE LEDGER (König keeps a ledger, not a diary) ═════════════════════════

const DIARY = [
  { id: 'd.konig.luft.intake', priority: 20, once: true, tone: 'flat', when: { seen: 'konig.luft.intake' },
    text: 'Intake. Seat 7: E. Back wall, hands over her ears. Thin.' },
  { id: 'd.konig.luft.graded', priority: 18, once: true, tone: 'warm', when: { seen: 'konig.luft.graded' },
    text: 'E., first graded win. Through a gap on the rail I didn’t see.' },
  { id: 'd.konig.luft.spurs', priority: 18, once: true, tone: 'warm', when: { flag: 'luftSpurs', eq: 'silver' },
    text: 'Spurs, silver, sent. Geriat will write.' },
  { id: 'd.konig.luft.shut', priority: 22, once: true, tone: 'dark', when: { all: [{ flag: 'luftKnowsZange' }, { flag: 'zRoute', eq: 'leash' }] },
    text: 'E. saw Fesse. Her door is shut.' },
  { id: 'd.konig.luft.knelt', priority: 25, once: true, tone: 'warm', when: { seen: 'konig.luft.crown.kept' },
    text: 'Krönungsrennen. 1st. E. knelt. The turf was wet.' },
];

export default {
  events: [...ARRIVAL, ...SOCIAL, ...EVENINGS, ...INVITES, ...RACES, ...HABITS, ...OATH, ...KL, ...ZANGE, VERDICT, ...CROWN, ...BAVARIA, ...LETTERS],
  castLife: CAST_LIFE,
  giftLines: GIFT_LINES,
  chatter: { luft: CHATTER },
  diary: DIARY,
};
