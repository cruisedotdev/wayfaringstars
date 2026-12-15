// Depth-pass content: Moka Linder, and Trainer Hisame's extras. See ./index.js for the module shape
// and docs/CONTENT_GUIDE.md for the format.
//
// Linder: König's trainer, of the Linder training house. Serious, logical, almost no visible emotion,
// and no contractions to speak of. Every meeting during the Program adds to linderRisk unless he's
// covered (same rule as story.js). He doesn't do keitai mail; his invitations are notes in your shoe
// locker. Peek verb: "Time".
//
// Hisame: your WS trainer. Dry, quiet, stopwatch on a string. Not in the cast sim (no invitations);
// you can drop by her office in the evening.
//
// Flags set here: linderCoveredMeets (meetings while covered; the Schulz girl notices), linderHushDone
// (the second shakedown is settled), linderHushPaid.

// Same as story.js: seeing him during the Program is a risk unless someone covers for him.
const LINDER_RISK = { if: { all: [{ phase: 'program' }, { notFlag: 'linderCovered' }] }, then: [{ do: { add: { linderRisk: 1 } }, silent: true }] };
// While he is covered, the girl who was paid to forget keeps count.
const COVERED_MEET = { if: { all: [{ phase: 'program' }, { flag: 'linderCovered' }] }, then: [{ do: { add: { linderCoveredMeets: 1 } }, silent: true }] };
const MEET = [LINDER_RISK, COVERED_MEET];
const LINDER_AROUND = { all: [{ met: 'linder' }, { notFlag: 'linderStopped' }, { notFlag: 'linderRecalled' }] };
// Meeting in secret only makes sense during the Program (after it he's only around if she went home).
const SECRET = { phase: 'program' };
// Where Linder can actually reach her: Tracen during the Program, or the Institute if she hailed the house.
const NEAR = { any: [{ phase: 'program' }, { hail: 'house' }] };
// Home in Bavaria after hailing the house: he says it to her face.
const BAVARIA = { all: [{ phase: 'post' }, { hail: 'house' }] };
// Hisame is only her trainer during the Program, or for a Tracen alumna.
const HISAME = { any: [{ phase: 'program' }, { hail: 'tracen' }] };
const LOUD = { trait: 'hyperacusis' };

export default {
  events: [
    // ───────────────────────── Linder: evenings ─────────────────────────
    {
      id: 'luft.linder.eve.splits', pool: 'evening:linder', priority: 0, cooldown: 4,
      title: 'THE BACK STRAIGHT', sub: 'After dark',
      beats: [
        { random: [
          ['Linder has you run four 200s back to back, then reads you the splits off his brass stopwatch.', 'linder: Twelve-four. Twelve-one. Twelve-one. Eleven-nine. The last one is the one I want. Find out what you did differently.', 'player: I don’t know, dude. I was pissed at you, I think.', 'linder: Good. Then be angry at me for the whole 800. Again.'],
          ['linder: Again. Your left arm crossed your body at the two hundred.', 'You run it again with your left arm held in tight.', 'linder: There. That is much better.'],
          ['Linder makes you stand at the rail with your eyes shut while a groundsman drives the big mower along the far side. It’s loud even from there, and your ears keep pinning back.', 'linder: Where is it now?', 'player: Far turn. Coming around.', 'linder: And now? … Good. You can follow a sound without flinching from it. Remember that at the gate.'],
          ['He walks the straight with you after the run, and every 50 meters he makes you guess your split before he reads you his. You guess slow every time.', 'linder: You are faster than you think, Duchess. You always were.'],
        ] },
        { do: { stats: { willpower: 3, intelligence: 2 }, m: { stress: -2 } } },
        MEET,
      ],
    },
    {
      id: 'luft.linder.eve.door', pool: 'evening:linder', once: true, priority: 2, when: SECRET,
      title: 'THE DOOR', sub: 'The equipment shed',
      beats: [
        'Linder checks the shed door twice before he sits down on the stack of hurdles, like he does every Thursday. You stopped noticing weeks ago. Tonight you ask.',
        'player: How bad would it be? If they found out.',
        'linder: I would be recalled. The Linder house would lose the Königsstätten contract. We have held it for four generations.',
        '~ The Linders are a family of trainers, and coaching the house’s squires is their whole living.',
        'linder: And my father would stop writing to me. He writes every second Sunday. Mostly about his knees.',
        { choice: [
          { text: '“Then why come?”', do: { bond: { linder: 4 } },
            then: ['linder: I worked it out on paper, the night I landed in Tokyo. The debt on one side. The risk on the other.', 'linder: The debt is larger. I checked it three times, because I wanted it to come out that way. I would rather lose the contract than stand in another hall and say nothing, Duchess.'] },
          { text: '“Your father sounds like a prick.”', do: { bond: { linder: 2 }, stats: { charisma: 2 } },
            then: ['The corner of Linder’s mouth twitches and is gone so fast you nearly miss it. That was Moka Linder very nearly laughing.', 'linder: He would agree. He would be proud of it.', 'linder: Spikes on. We have spent enough of Thursday on my father.'] },
        ] },
        MEET,
      ],
    },
    {
      id: 'luft.linder.eve.konig', pool: 'evening:linder', once: true, priority: 2, when: SECRET,
      title: 'MONDAYS', sub: 'The back straight',
      beats: [
        'player: How is she?',
        'linder: I cannot answer that. I train her. It would be improper.',
        'He clicks the stopwatch for your next 200, and when he starts talking again he doesn’t look up from it.',
        'linder: She sleeps four hours a night. She has since she was nine. You slept ten, and each of you thought the other was the strange one.',
        'player: Ten’s normal! I was the normal one.',
        'linder: You fell asleep at dinner. In front of guests.',
        'linder: On Mondays she asks whether you are eating. I tell her I would not know.',
        { choice: [
          { text: '“Tell her I’m eating.”', do: { bond: { konig: 3, linder: 2 } },
            then: ['linder: I would not know. So I cannot tell her.', 'linder: I will say you looked well fed from a distance.', 'player: …Thanks.'] },
          { text: '“Don’t tell her anything.”', do: { rivalry: { konig: 2 } },
            then: ['linder: That has been my position for some time. It is not a comfortable one. Every Monday I watch her decide not to ask again, and then she asks.'] },
        ] },
        MEET,
      ],
    },
    {
      id: 'luft.linder.eve.mother', pool: 'evening:linder', once: true, priority: 4,
      when: { all: [{ flag: 'motherDead' }, { seen: 'luft.y2.coronation' }] },
      title: 'THE SECOND DRAWER', sub: 'The back straight · after the funeral',
      beats: [
        'Linder flew back from your stepmother’s funeral with your sister, and he’s still wearing a black band on his sleeve. Something’s folded inside the notebook tonight, and he keeps his thumb on it.',
        'linder: After the funeral I was asked to clear her study. The house thought a trainer could be trusted with paper.',
        'linder: The second drawer of her desk held your results. All of them, cut out of the Japanese papers, with the times underlined.',
        'linder: She could not read Japanese.',
        'Out on the infield the sprinklers come on with a clank and start ticking.',
        'player: Aren’t those supposed to come on at six..?',
        'linder: Somebody set the timer wrong in June. I have told the groundsmen twice.',
        '--',
        'player: Why are you telling me?',
        'linder: Because nobody else will. The rest went to the archive. I kept one. I wasn’t– I was not supposed to. I have never taken so much as a pencil from that house. I took this. I’m not sorry.',
        'He hands you a square of newsprint gone soft at the folds. Your time’s underlined twice in red, and all you can think is that your stepmother was watching the whole time, cutting you out of papers she couldn’t read, and never once said so.',
        'player: I’m not crying in front of you, dude. Give me something to run.',
        'linder: Four 200s. When you are ready. Not before.',
        { do: { bond: { linder: 3 }, m: { fracture: -6, worth: 2, honor: 2 } } },
        MEET,
      ],
    },
    {
      id: 'luft.linder.eve.hush', pool: 'evening:linder', once: true, priority: 5, when: { all: [{ flag: 'linderHush' }, SECRET] },
      title: 'ITALIAN BOOTS', sub: 'The back straight',
      beats: [
        'linder: The Schulz girl bought new boots on Saturday. Italian leather. A squire’s allowance does not run to Italian.',
        'player: So?',
        'linder: So you paid her. Sixty thousand yen, I would estimate, from the boots.',
        'player: Maybe her mom sent her money.',
        'linder: Her mother sends socks. I have seen the parcels.',
        'linder: It was kind, and it was not logical. A person who takes one envelope expects a second. I would have liked you to come to me first.',
        { if: { flag: 'linderHushDone' }, then: [
          'player: She already came back.',
          'linder: Yes. I assumed she would.',
        ], else: [
          'linder: When she comes back, do not decide on the spot. Tell me first.',
        ] },
        { do: { bond: { linder: 3 } } },
        MEET,
      ],
    },
    {
      id: 'luft.linder.eve.state', pool: 'evening:linder', priority: 3, cooldown: 8,
      when: { any: [{ morning: 'hungover' }, { withdrawal: { gte: 1 } }] },
      title: 'REACTION TIME', sub: 'The back straight',
      beats: [
        'Linder has you do one start from the line, looks at the stopwatch, and doesn’t write it down.',
        'linder: Four tenths slow from the break. And your hands are not steady.',
        'linder: I trained a girl at the Institute who drank. The best natural starter I ever timed. Better than your sister. Better than you. She hid it for two years, and I let her, because her starts were beautiful. She keeps the books for a dairy in Rosenheim now.',
        { choice: [
          { text: '“I’m fine.”', do: { lied: 'linder', suspicion: { linder: 1 } },
            then: ['linder: Four tenths says otherwise. Go and drink some water. A whole liter. I will wait.'] },
          { text: '“It’s bad.”', do: { bond: { linder: 4 }, m: { worth: 1 } },
            then: ['player: It’s bad. It’s… most nights, now.', 'linder: Thank you. I know that was hard to say.', 'He writes something in the notebook that isn’t a time: today’s date, and next to it, “told me.”', 'linder: Thursday, then. Sober. I will be here either way.'] },
        ] },
        MEET,
      ],
    },
    {
      id: 'luft.linder.eve.house', pool: 'evening:linder', once: true, priority: 6, when: { all: [{ phase: 'post' }, { hail: 'house' }] },
      title: 'NO DOOR', sub: 'The Institute track · Bavaria',
      beats: [
        'Linder times you on the Institute track at six in the morning, in full view of two hundred squires and the headmistress’s window.',
        'He doesn’t look over his shoulder once, the way he did every Thursday at Tracen. You keep doing it for him.',
        'player: Habit. Sorry.',
        'linder: You can stop that, Duchess. Nobody here is writing home. This is home. You’re– You are home, and I can stand next to you in daylight with the whole house watching. I’ve waited a long time for this.',
        { do: { bond: { linder: 4 }, stats: { willpower: 4 } } },
      ],
    },

    // ───────────────────────── Linder: when he sends for you ─────────────────────────
    {
      id: 'luft.linder.inv.straight', pool: 'invite:linder:straight', priority: 0, cooldown: 3,
      title: 'THURSDAY', sub: 'The back straight · 21:00',
      beats: [
        { random: [
          ['He’s at the rail when you get there, with the notebook open on the top bar.', 'linder: Two thousand meters at race pace. Then we discuss your third two hundred.'],
          ['Linder has set out orange cones around the track and doesn’t explain them. On the second lap you work it out: each one’s a spot where you eased off last week.'],
          ['linder: You are early. Good. Warm up properly. I have seen how you warm up.', 'player: What’s wrong with how I warm up?', 'linder: You touch your toes once and call it a warm-up. Twenty minutes. I will time it.'],
        ] },
        { if: { seen: 'luft.linder.notebook' }, then: ['He has you read out the plan he wrote for you in the back of the notebook, the night they sent you away. Then he makes you run it.'] },
        { do: { stats: { willpower: 4, stamina: 2 } } },
        MEET,
      ],
    },
    {
      id: 'luft.linder.inv.gate', pool: 'invite:linder:gate', priority: 0, cooldown: 6,
      title: 'THE LATCH', sub: '04:30 · before the grounds staff',
      beats: [
        'The practice gate is a dark shape out on the track, a row of narrow steel boxes with spring doors, one per runner.',
        'player: It’s four-thirty in the morning, dude!',
        'linder: The Institute rings its bells at this hour. You used to be in the yard before the second one.',
        'linder: The latch releases first. The doors follow two tenths later. The noise you hate is the doors.',
        'linder: So you go on the latch. When the doors are loud, you are already gone.',
        { if: LOUD, then: ['!! The doors bang open in front of your face.'], else: ['The doors bang open.'] },
        'He springs it nine times. On the ninth you go on the click of the latch, a stride clear before the doors bang, and the bang lands behind you instead of in your skull.',
        { do: { m: { adaptation: 3 }, stats: { speed: 3 } } },
        MEET,
      ],
    },

    // ───────────────────────── Linder: the hush money comes back ─────────────────────────
    {
      id: 'luft.linder.hush.more', trigger: 'turn', priority: 54,
      when: { all: [{ flag: 'linderHush' }, { phase: 'program' }, LINDER_AROUND, { any: [{ flag: 'linderCoveredMeets', gte: 2 }, { chance: 0.12 }] }] },
      title: 'SUNDAY POST', sub: 'The shoe lockers',
      beats: [
        'Hannah Schulz’s little sister is waiting by your shoe locker. She’s the squire who took your ¥60,000 to forget about Thursdays.',
        'whisper1: Thursdays are still happening.',
        'player: You said you’d forget.',
        'whisper1: My sister wants to know what I’ve been spending my allowance on. I have to tell her something.',
        'whisper1: A hundred and twenty thousand, and I forget again.',
        { prompt: 'What do you do?', choice: [
          { text: 'Pay her. ¥120,000.', req: { money: { gte: 120000 } }, lockText: 'Count it again. It’s still not a hundred and twenty.', do: { m: { money: -120000, honor: -3, stress: 4 }, flags: { linderHushPaid: 2 } },
            then: ['She counts it this time, in front of you.', 'whisper1: Pleasure, Duchess.', 'She’s never called you that before, and she doesn’t mean it.'] },
          { text: 'Refuse. Let her write what she likes.', do: { flags: { linderCovered: false }, add: { linderRisk: 2 }, stats: { willpower: 4 } },
            then: [
              'whisper1: Your choice.',
              'She walks off toward the post room without hurrying.',
              'On Thursday you tell Linder. He writes it down in the notebook.',
              'linder: You were right not to pay. Then we are counting again. One more Thursday before somebody in Bavaria reads her letter, by my estimate. Perhaps two.',
            ] },
          { text: 'Ask König to deal with her.', req: { any: [{ bond: 'konig', gte: 55 }, { flag: 'konigTruce' }] }, lockText: 'Ask her for a favor? You two aren’t there yet.', do: { bond: { konig: 3 }, m: { honor: 2 } },
            then: [
              'You tell your sister. She hears it out without blinking.',
              'Next morning the Schulz girl passes you in the corridor with her eyes on the floor. When König comes the other way, she flattens herself against the wall to let her by.',
              { if: { flag: 'motherDead' }, then: ['konig: I am Head of Estate. I reminded her. She remembered. I was late to the track. I am never late on a Monday.'], else: ['konig: Her family hunts on our land.', 'konig: She remembered. I was late to the track because of her. I am never late.'] },
            ] },
        ] },
        { do: { flags: { linderHushDone: true } }, silent: true },
      ],
    },

    // ───────────────────────── Linder: a win that echoes ─────────────────────────
    {
      id: 'luft.linder.win', trigger: 'race_after', priority: 20, card: false,
      when: { all: [{ lastRace: { won: true, graded: true } }, LINDER_AROUND, NEAR] },
      title: 'SPLITS',
      beats: [
        'A square of graph paper in your locker: your {race}, every 200 meters of it, in flat pencil.',
        'Two of the splits are circled. Next to the second he’s written:',
        '~ “Here you stopped apologizing. Do it sooner. Well run. M. L.”',
        { do: { stats: { willpower: 3 }, bond: { linder: 3 } } },
      ],
    },

    // ───────────────────────── Hisame: evenings in her office ─────────────────────────
    {
      id: 'luft.trainer.eve.coffee', pool: 'evening:trainer', once: true, priority: 2, when: { phase: 'program' },
      title: 'TWO CANS', sub: 'The bench by the rail · after dark',
      beats: [
        'Hisame’s on the bench by the rail with two cans of coffee from the machine, one hot, one cold. She holds both out and lets you pick.',
        'trainer: Can’t sleep either?',
        'player: I never sleep.',
        'trainer: Mm.',
        'trainer: Off the record, kid. Three years from now, where do you want to be? Not the house. You.',
        { choice: [
          { text: 'Tell her you want a G1. That you think you can win one.', req: { meter: 'worth', gte: 30 }, lockText: 'Not out loud. Not to someone who’d hold you to it.',
            do: { bond: { trainer: 5 }, m: { worth: 2 }, stats: { willpower: 3 } },
            then: ['player: A G1. I want one. I think I… I-I think I can win one! Okay? I said it.', 'trainer: Yeah. Me too.', 'She clicks the stopwatch on its string, once.', 'trainer: There. Three years, starting now. Go to bed, kid.'] },
          { text: '“Somewhere quiet.”', do: { bond: { trainer: 3 }, m: { stress: -3 } },
            then: ['trainer: That’s not a place, Lüft.', 'trainer: ...Fine. We’ll find you one on the course. The far turn’s a start.'] },
          { text: '“Not here.”', do: { m: { worth: -1 } },
            then: ['She doesn’t argue. She finishes her coffee and drops the can in the bin from four meters away without looking.', 'trainer: Have a better answer by Friday.'] },
        ] },
      ],
    },
    {
      id: 'luft.trainer.eve.tape', pool: 'evening:trainer', priority: 0, cooldown: 6, when: { all: [{ lastRace: { recent: 4 } }, HISAME] },
      title: 'THE TAPE', sub: 'Hisame’s office',
      beats: [
        'Hisame has the {race} on the office VCR with the sound off, running the same ten seconds back and forth.',
        { if: { lastRace: { won: true } }, then: [
          { random: [
            ['trainer: You went too early. And it worked. I hate that it worked.', 'player: So… good job..?', 'trainer: Don’t do it again.'],
            ['trainer: Watch your ears. Past the stand they go flat. At the far turn they come back up. That’s you, hearing yourself think.'],
          ] },
          { do: { stats: { intelligence: 3 } } },
        ], else: [
          { random: [
            ['trainer: There. Far turn. You had a gap, and you didn’t take it.'],
            ['trainer: You didn’t lose it in the stretch. You lost it here, three hundred meters back, when you tucked in behind the girl in gray silks and stopped thinking.'],
          ] },
          { do: { stats: { intelligence: 4 } } },
        ] },
      ],
    },
    {
      id: 'luft.trainer.eve.smell', pool: 'evening:trainer', once: true, priority: 3,
      when: { all: [HISAME, { any: [{ suspicion: 'trainer', gte: 1 }, { morning: 'hungover' }] }] },
      title: 'PAPERWORK', sub: 'Hisame’s office',
      beats: [
        'Hisame doesn’t look up from the entry forms when you come in.',
        'trainer: Sit.',
        'trainer: You smell of beer. Don’t bother, kid. I grew up over a bar in Kawasaki, my mom ran it, and I know what mouthwash over beer smells like at eight in the morning. I know how it goes after that, too.',
        'trainer: You go down, the paperwork has my name on it. So I get a say.',
        { choice: [
          { text: '“It was one can.”', do: { lied: 'trainer' },
            then: ['trainer: Sure.', 'She signs the next form without reading it, and that’s all you get tonight.'] },
          { text: 'Tell her it’s more than one can.', do: { bond: { trainer: 6 }, m: { stress: -2, worth: 1 } },
            then: ['player: It’s not one can. It’s never one can.', 'She puts the pen down.', 'trainer: Okay. Thank you.', 'trainer: Dr. Ono at the ear clinic knows people. Meetings, that kind of thing. I’ll ask her. You won’t have to.'] },
          { text: 'Get up and leave.', do: { bond: { trainer: -3 }, m: { stress: 3 } },
            then: ['trainer: Door’s open when you want it.', 'It is. She props it open with a chair for the rest of the week, so you can walk in without knocking.'] },
        ] },
      ],
    },
    {
      id: 'luft.trainer.eve.stopwatch', pool: 'evening:trainer', once: true, priority: 1, when: { bond: 'trainer', gte: 25 },
      title: 'THE STRING', sub: 'Hisame’s office',
      beats: [
        'You ask about the stopwatch. You’ve never once seen her take it off.',
        'trainer: My trainer’s. She gave it to me when I retired.',
        'player: You raced?',
        'trainer: Eleven times. Never won. I was a very good fifth.',
        'She turns it over. The case is dented on one side.',
        'trainer: She said I’d be better at watching than running. She was right. I was furious about it for two years.',
        { do: { bond: { trainer: 4 }, stats: { intelligence: 2 } } },
      ],
    },
    {
      id: 'luft.trainer.eve.plan', pool: 'evening:trainer', priority: 2, cooldown: 8, when: { all: [{ registered: true }, HISAME] },
      title: 'THE MAP', sub: 'Hisame’s office · a race on the books',
      beats: [
        'Hisame has the course map for your next big race taped over the window.',
        'trainer: Three things. Where the turf’s soft. Where it’s loud. Where it’s quiet.',
        'She marks each with a red pen. The quiet one gets two circles.',
        { choice: [
          { text: 'Learn the map by heart.', do: { stats: { intelligence: 3 }, raceMod: { stats: { intelligence: 1.03 }, label: 'Hisame’s map' } },
            then: ['trainer: Good. Again, without looking.'] },
          { text: 'Ask where she’d make the move.', do: { bond: { trainer: 3 }, raceMod: { noise: 0.92, label: 'Hisame’s quiet spot' } },
            then: ['She taps the second circle.', 'trainer: Here. Nobody shouts here. They’re all saving it for the stretch.'] },
        ] },
      ],
    },
  ],

  castLife: {
    linder: {
      invites: [
        // Notes in the Tracen shoe lockers while it's secret; in Bavaria he just says it.
        { kind: 'straight', when: SECRET, text: 'A folded square of paper in your shoe locker, flat handwriting: “Thursday. Back straight. 21:00. Spikes.”' },
        { kind: 'straight', when: { all: [SECRET, { seen: 'luft.linder.notebook' }] }, text: 'A note in your shoe locker: “Thursday. The back straight. Bring the notebook.”' },
        { kind: 'gate', when: SECRET, text: 'A note in your shoe locker: “Gate. 04:30. Before the grounds staff.”' },
        { kind: 'straight', weight: 25, when: { all: [SECRET, { lastRace: { won: false, recent: 1 } }] }, text: 'A note in your shoe locker: “Your third 200. We will discuss it. Thursday.”' },
        { kind: 'straight', weight: 25, when: { all: [SECRET, { lastRace: { won: true, recent: 1 } }] }, text: 'A note in your shoe locker: “Acceptable. Thursday.”' },
        { kind: 'straight', when: BAVARIA, text: 'Linder stops by your table at breakfast without sitting down. “The track. Nine o’clock tonight.” Half the squires in the hall watch him walk away.' },
        { kind: 'gate', when: BAVARIA, text: 'Linder, passing you on the stairs: “Gate. Half past four. I have told the grounds staff to leave it.”' },
      ],
      goals: [
        { text: 'Fix the Duchess’s left stride.' },
        { text: 'Not be seen.', when: SECRET },
        { text: 'Report to Bavaria every Sunday. Leave out Thursdays.', when: SECRET },
        { text: 'König’s autumn campaign.', when: { month: [9, 10, 11, 12] } },
        { text: 'Get König to eat after training. She has stopped.', when: { flag: 'motherDead' } },
      ],
      lines: {
        see: {
          konig: ['{a} trained {b} on the main track. Neither of them said anything that carried.', '{a} timed every lap {b} ran from the stand and wrote down every one.'],
          _: ['{a} watched {b} work for a lap and wrote down one number.'],
        },
        train: ['{a} spent the week at the stand with König’s split sheets.'],
        rest: ['{a} spent his day off writing in the notebook.'],
      },
    },
  },

  giftLines: {
    linder: {
      like: ['Linder reads the label twice. “Thank you, Duchess.” It goes inside his coat, in the pocket with the notebook.'],
      neutral: ['Linder accepts it with a small bow from the neck, the Akademi kind.'],
      dislike: ['Linder looks at it for some time. “I will find it a use,” he says. You know he won’t.'],
      repeat: ['Linder holds it up. “You gave me one of these already,” he says. “I still have it. Left-hand drawer of my desk.”'],
      items: {
        tea: ['Linder opens the tin and breathes in once. “Strong. Correct.”'],
        flowers: ['Linder holds the bouquet well away from his coat. “If anyone from the house sees me carrying this, I will have a great deal to explain.”'],
        newest: ['Linder turns it over, finds no instructions, and hands it back. “I am too old for this. Give it to someone younger.”'],
      },
    },
    trainer: {
      like: ['{who} takes it with a nod. “Bribery. Noted.” She keeps it.'],
      neutral: ['{who} turns it over. “Huh.” It goes in her desk drawer with the spare stopwatch batteries.'],
      dislike: ['{who} looks at it, then at you. “What did you do?”'],
      repeat: ['“You gave me one of these,” Hisame says. “I’m starting to think you don’t know what else I like.” You don’t.'],
      items: {
        mandarins: ['Hisame peels one in the office and eats it over the bin. “Don’t tell anyone I’m a person.”'],
        tea: ['Hisame reads the tin. “Assam.” She puts the kettle on right there in the office. You didn’t know the office had a kettle.'],
        flowers: ['Hisame holds the bouquet out at arm’s length. “Am I dying? Did the doctor call you first?”'],
      },
    },
  },

  chatter: {
    linder: [
      'Linder makes you run the same 200 six times and says nothing after any of them. After the sixth he says, “Good. That one was good,” and you think about it for days.',
      'Linder stands at the rail in his gray coat with the brass stopwatch in his hand, and doesn’t click it until you stop looking at him.',
      { when: { lastRace: { won: true, recent: 2 } }, text: 'Linder has your splits from the {race} written out already. “The fourth 200 was correct,” he says, and he can’t quite keep it flat.' },
      { when: { lastRace: { won: false, recent: 2 } }, text: 'Linder doesn’t mention the {race} until you’re leaving. “You looked at the stand in the straight. Twice. Do not look at the stand.”' },
      { when: { flag: 'knighted' }, text: 'Linder calls you “Ritterin,” the house’s word for a knight, by accident, then corrects himself to “Duchess” and goes red to the ears.' },
      { when: { morning: 'hungover' }, text: 'Linder times one start, looks at the stopwatch and puts it away. “Not today. Go and drink water. Thursday.”' },
      { when: { stressTier: ['strained', 'breaking'] }, text: 'Linder cancels the session ten minutes in and walks a lap with you instead, talking about the weather in Bavaria. You’ve never heard him talk about the weather. He’s trying to cheer you up.' },
      { when: { all: [{ flag: 'motherDead' }, { calYear: 2003 }] }, text: 'Linder wears a black band on his sleeve for your stepmother until the end of the year. Neither of you mentions it.' },
    ],
    trainer: [
      'Hisame times your cool-down lap. Nobody times cool-down laps. “Habit,” she says.',
      'Hisame makes you run the far turn eight times. “It’s the quietest bit of any course. Learn where it is.”',
      'Hisame eats lunch on the bench by the rail with the racing form. Every so often she reads a line out loud, in the flattest voice you’ve ever heard.',
      { when: { all: [{ lastRace: { won: true, recent: 2 } }, HISAME] }, text: 'The result of the {race} is taped to Hisame’s office door, one corner lifting. “Don’t get used to it,” she says. It stays up for a month.' },
      { when: { all: [{ lastRace: { won: false, recent: 2 } }, HISAME] }, text: 'Hisame watches the {race} on the office VCR with the sound off and stops it at the far turn. “There. That’s where it went. Not the stretch.”' },
      { when: { wins: 'G1', gte: 1 }, text: 'Hisame’s office has a trophy shelf now: your G1 and a mug of pens. She dusts the trophy. Not the mug.' },
      { when: { morning: 'hungover' }, text: 'Hisame takes one look at you and hands you a bottle of water instead of the stopwatch. “All of it. Then we’ll talk about splits.”' },
      { when: { stressTier: ['strained', 'breaking'] }, text: 'Hisame cuts the session in half. “You’re no good to me fried.” She doesn’t take questions on it.' },
      { when: { all: [{ registered: true }, HISAME] }, text: 'Hisame has the map of your next course pinned to the wall with three crosses on it. “Soft there. Loud there. Quiet there.”' },
    ],
  },

  crises: [],

  diary: [
    { id: 'linder.thursday', cooldown: 40, when: { all: [LINDER_AROUND, { phase: 'program' }, { bond: 'linder', gte: 30 }] }, text: 'Thursday. He said “correct” once. Writing it down so I can’t pretend later that he didn’t.' },
  ],

  voice: [
    { after: ['linder'], text: 'He’s paying off a debt. You’re a line in his ledger.' },
    { after: ['trainer'], text: 'She’s paid to say that.' },
  ],

  dates: [],
};
