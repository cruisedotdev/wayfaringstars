// Depth-pass content: the Khan romance arc (NEXT_SESSION_PLAN §7). Dates, calendar beats, mail,
// gifts, chatter, invitations and the gate prayer live in ./khan_life.js.
//
// The arc: Khan makes the girls next to her hate her, so they run away from her as fast as they can.
// She can't make Lüft hate her, and has to work out what she does instead (she stays, and she's
// loud the other way round).
//
//   Stage 1 Thorn:       luft.khan.thorn.*   (evening visits, Room 214)
//   1 → 2:               luft.khan.notice.vigil → .back (queued) → .speak
//                        rejection route ("Then go." in THE BOX): luft.khan.declined.drum
//   Stage 2 Something:   luft.khan.sth.*     (evening visits, Room 214)
//   Make a move:         luft.khan.move.yes / luft.khan.move.no
//   Her method breaks:   luft.khan.method.litany, .ledger (before THE BOX) · .frenzy, .track (after Together)
//   3 → 4 Steady:        luft.khan.steady.letters (the method resolves) · luft.khan.steady.knots (a relapse she stuck through)
//   Stakes:              luft.khan.relapse · luft.khan.ultimatum · luft.khan.return
//   Hailing the house:   luft.khan.bavaria.call (Together, but she didn't come at the hailing) →
//                        luft.khan.bavaria.arrival (she hails the Akademi and swears the oath)
//
// After the Program, Khan hails whoever Lüft hails if they're Together (index.js onHail sets
// khanFollowed). Under the house hail she's in Bavaria if she followed and hasn't left; if she
// didn't follow she only comes for the winter, at bond 50+ (index.js relocation; post.js has the
// visits). APART below means exactly that: Lüft is in Bavaria and Khan isn't.
//
// Flags set here: khanSawRelapse (relapses she has seen while together), khanUltimatum, khanLeft
// (she left you after the ultimatum: in Room 214 she stays in the room and the drum comes back;
// post-stage she moves out, or goes back to Tokyo), khanBack, khanMovedBack (back from Dormitory D
// after "Then go."), khanNewMethod (she's loud for you now, not at you), khanBavaria ('asked' |
// 'needed' | 'stay', what you said on the phone), khanFollowed ('house', set by her oath).
// Turn stamps (numbers, for spacing): khanVigilAt, khanSpeakAt, khanLitanyAt, khanTogetherAt, khanFrenzyAt, khanTrackAt, khanCallAt.

const STAGE = (n) => ({ rstage: 'khan', eq: n });
// Still sharing Room 214 (the Program, or staying on at Tracen).
const ROOM214 = { any: [{ phase: 'program' }, { hail: 'tracen' }] };
// Spacing between arc beats: `stamp` records the turn a beat played, `since` waits n turns after it.
const since = (flag, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags[flag] ?? -999) >= n });
const stamp = (flag) => ({ do: { fn: (ctx) => { ctx.game.state.flags[flag] = ctx.game.state.absTurn; } }, silent: true });
// Together for at least n turns. Stage 3 can also come from THE BOX or the rooftop (story.js), which
// don't stamp anything, so the first check after she reaches Together records the turn itself.
// Put it after an rstage >= 3 check inside `all` so it only runs once she's there.
const togetherFor = (n) => ({ fn: (ctx) => {
  const s = ctx.game.state;
  const b = ctx.game.bond('khan');
  if ((b.rstage ?? 0) >= 3 && b.rstageAt != null) return s.absTurn - b.rstageAt >= n;
  // Older saves have no rstageAt: stamp the first time this is checked.
  if (s.flags.khanTogetherAt == null) { s.flags.khanTogetherAt = s.absTurn; return false; }
  return s.absTurn - s.flags.khanTogetherAt >= n;
} });
// THE BOX (story.js) is about to fire (from the third year): the pre-BOX method scenes stand aside for it.
const BOX_DUE = { all: [{ bond: 'khan', gte: 70 }, { rivalry: 'khan', gte: 40 }] };
// Lüft went home to Bavaria and Khan isn't there (she didn't follow, it isn't winter, or she left).
const APART = { all: [{ phase: 'post' }, { hail: 'house' }, { not: { here: 'khan' } }] };
const LOUD = { trait: 'hyperacusis' };
// Khan has seen, smelled or been told about the drinking (khan_life.js suspicion ladder).
const KNOWS = { any: [{ flag: 'khanKnowsDrink' }, { suspicion: 'khan', gte: 1 }] };

export default {
  events: [
    // ───────────────────────── Stage 1: Thorn in your side ─────────────────────────
    {
      id: 'luft.khan.thorn.line', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
      when: { all: [STAGE(1), ROOM214, { notFlag: 'khanDeclined' }, { notFlag: 'khanLeft' }] },
      title: 'THE LINE', sub: 'Room 214 · evening', card: false,
      beats: [
        'There’s a strip of white tape down the middle of Room 214. You put it there the night you woke up to Khan kneeling over you, praying, with her hand pressed flat on your forehead. She treats it as a border.',
        'khan: (one foot over the tape) I am visiting! I have one mandarin for you, and seven complaints!',
        'player: Dude. Your foot’s on my side.',
        'khan: Eejee says your tape doesn’t count! It isn’t blessed.',
        { choice: [
          { text: 'Take the mandarin. Hear the complaints.', do: { rivalry: { khan: 3 } },
            then: ['khan: Complaint four! You sigh in German, all night long. Complaint six! You’re too thin, you hardly eat!', 'You eat the mandarin in front of her, one segment at a time, and she’s so pleased watching you eat that she forgets complaint seven.'] },
          { text: 'Move the tape six inches onto her side.', do: { rivalry: { khan: 5 }, stats: { intelligence: 2 } },
            then: ['She doesn’t notice until the morning.', 'khan: ANNEXATION! I’m writing to the Director! I’m writing to the goddesses!', 'player: (into your pillow) Dude. It’s six.'] },
          { text: 'Ignore her until she goes back.', do: { rivalry: { khan: 3 }, stats: { willpower: 3 } },
            then: ['She lasts eleven minutes on your side, talking at the back of your head. Then she sits down right on the tape, one leg on each side, and hums hymns at you until lights out.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.thorn.labels', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
      when: { all: [STAGE(1), ROOM214, { notFlag: 'khanDeclined' }, { notFlag: 'khanLeft' }, { notTrait: 'silence' }] },
      title: 'LABELED', sub: 'Room 214', card: false,
      beats: [
        'Khan’s bought a label maker, and she’s labeling your things. It’s the old kind where you dial each letter and squeeze, and every letter punches into the tape with a sharp crack.',
        '!! The label maker cracks out a whole word right beside your bed.',
        'Your toothbrush says THE DUCHESS’S TOOTHBRUSH. Your lamp says LAMP OF THE MOST SULLEN WOMAN IN JAPAN.',
        'khan: Now the goddesses will know whose everything is!',
        'Your hand goes to your ear before you can stop it. She sees, and the label maker goes straight in a drawer.',
        'khan: Sorry! Sorry. I didn’t know it cracked that loud. I’ll do the rest in marker.',
        { choice: [
          { text: 'Label her.', do: { rivalry: { khan: 5 }, stats: { charisma: 3 } },
            then: ['You write LOUD on a strip of tape and stick it to her forehead. She wears it to dinner, proud as hell.'] },
          { text: 'Peel them all off.', do: { rivalry: { khan: 3 }, stats: { willpower: 2 } },
            then: ['It takes an hour, and you miss one, under the desk: THE DUCHESS’S BEST FRIEND (ME).', 'You find it a month later and leave it on, because honestly, dude, nobody’s ever called themselves your best friend before.'] },
        ] },
      ],
    },

    // ───────────────────────── 1 → 2: you notice when she isn't in the room ─────────────────────────
    {
      id: 'luft.khan.notice.vigil', trigger: 'turn', group: 'khanArc', priority: 25,
      when: { all: [STAGE(1), ROOM214, { bond: 'khan', gte: 45 }, { rivalry: 'khan', gte: 25 }, { notFlag: 'khanDeclined' }, { notFlag: 'khanLeft' }] },
      title: 'THREE NIGHTS', sub: 'Room 214',
      beats: [
        'Khan’s away for three nights. She’s gone up Mount Takao, the big wooded mountain at the end of the Keiō line, to keep a vigil for the goddesses on water and nothing else. She told the whole corridor about it twice.',
        { if: { trait: 'silence' }, then: [
          'You couldn’t have heard her anyway. What you notice the first night is the shelf: no incense, nobody kneeling in front of it.',
        ], else: [
          'The first night, Room 214 is silent. You sleep nine hours straight, which hasn’t happened since Bavaria, and wake up with no idea where you are.',
        ] },
        'The second night you wake at five on the dot and lie there waiting for the drum, the little hand drum she beats every morning for the dawn prayer.',
        'It stays on its nail. You stare at it till it gets light, feeling stupid.',
        { if: { all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] }, then: [
          'The third night you give up and go out to the greenhouse, where Flora, Khan’s cousin, is up at three in the morning repotting something, like always.',
          'flora: That’s four times you’ve looked at the door..!',
          'player: I’m not looking at the door.',
          'flora: She’s back on Thursday, sweetheart.',
          { choice: [
            { text: '“I don’t care when she’s back.”', do: { rivalry: { khan: 3 }, bond: { flora: 2 } },
              then: ['flora: No, of course not. Hell, why would you?', 'She hands you a watering can. You stay until it gets light.'] },
            { text: '“It’s too quiet.”', do: { bond: { khan: 3, flora: 3 } },
              then: ['flora: There it is..! Don’t tell her, hon, she’ll be impossible for a month.', 'She goes back to her seedlings, grinning down into the dirt.'] },
          ] },
        ], else: [
          'The third night you sit down on the end of her bed, which you’ve never once done, and look up at the three wooden goddesses on her shelf.',
          'player: She’s such an idiot… You know that, right?',
          'You sit there till four, watching the door.',
          { do: { bond: { khan: 3 } } },
        ] },
        { do: { queue: { id: 'luft.khan.notice.back', in: 1 } }, silent: true },
        stamp('khanVigilAt'),
      ],
    },
    {
      // Queued by the vigil.
      id: 'luft.khan.notice.back', when: { rstage: 'khan', lt: 3 },
      title: 'DOWN FROM THE MOUNTAIN', sub: 'Room 214 · 06:10',
      beats: [
        'khan: I HAVE COME DOWN FROM THE MOUNTAIN!',
        'She kicks the door open with her pack still on, gray in the face, holding a paper bag of Takao manjū, the little steamed buns full of sweet bean they sell by the cable car. It’s ten past six in the morning.',
        { if: { notTrait: 'silence' }, then: [
          '!! The door bangs off the wall, with Khan’s yell right behind it.',
          'It hurts the way it always does, and some idiot part of you sits up in bed glad anyway.',
          'khan: Ah! Sorry, sorry! I forgot your ears!',
        ], else: [
          'You don’t hear a word. You feel the door hit the wall through the floor, and some idiot part of you sits up in bed glad.',
        ] },
        'She stops in the middle of the room and sniffs, once.',
        { if: { any: [{ hangover: { gte: 1 } }, { dry: { lt: 1 } }] }, then: [
          'khan: …You drank. Three days of clean pine air, and I come home to that smell.',
          'player: So?',
          'khan: So nothing! So I’m back. And when I’ve had a shower, I’m going to ask you about that.',
          { do: { suspicion: { khan: 1 } }, silent: true },
        ], else: [{ if: KNOWS, then: [
          'khan: You didn’t drink! Three nights, and you didn’t drink.',
          'player: You can’t smell that.',
          'khan: I can smell everything about you, you dreadful creature! It’s a curse the goddesses gave me personally.',
        ], else: [
          'khan: You missed me!',
          'player: I slept three nights straight, dude. Best sleep of my damn life.',
          'khan: Liar! You have the face of somebody who lay awake every morning waiting for a drum!',
        ] }] },
        'She puts a manjū on your pillow without asking and watches you eat all of it.',
        'khan: What?',
        'player: …Nothing.',
        'khan: You were staring at me, you sappy little German!',
        'player: You’re in my light. Move.',
        'She doesn’t move. She sits on your bed and tells you all three nights in order. She didn’t eat once, and on the second night she fainted on the path and woke up with her face in the pine needles. She tells that part twice, because she’s proud of it.',
        'player: Dude.',
        'khan: What? The goddesses don’t listen to a full stomach! Everybody knows that.',
        'You let her keep going, because you missed the noise and you’d die before saying so.',
        { do: { bond: { khan: 4 }, rivalry: { khan: 2 } } },
      ],
    },
    {
      id: 'luft.khan.notice.speak', trigger: 'turn', group: 'khanArc', priority: 24, chance: 0.4,
      when: { all: [STAGE(1), ROOM214, { seen: 'luft.khan.notice.back' }, since('khanVigilAt', 3), { bond: 'khan', gte: 50 }, { rivalry: 'khan', gte: 28 }, { notFlag: 'khanDeclined' }, { notFlag: 'khanLeft' }] },
      title: 'FIRST WORD', sub: 'Room 214 · late',
      beats: [
        'Khan has lost her voice. She sang the night prayer up on the roof in the rain until something in her throat tore, and the nurse said three days of no talking. She’s taken it very badly.',
        'She’s been writing everything on a notepad in enormous capitals. Tonight she isn’t even doing that. She’s sitting on her bed with a scarf around her throat, looking at the wall.',
        'You’ve read the same page of the racing form, the weekend’s list of runners, four times.',
        'You’re waiting for her to start on your posture, you realize. She can’t.',
        { prompt: 'The room is very quiet.', choice: [
          { text: '“Does it hurt?”', do: { bond: { khan: 3 } },
            then: [
              'She stares at you. Then she grabs the notepad.',
              '~ “YOU STARTED A CONVERSATION!!”',
              'player: I asked a question, dude.',
              '~ “WITH ME!! ON PURPOSE!! I’M TELLING FLORA.”',
              'She underlines it twice, hard enough to go through the paper, then writes again, smaller.',
              '~ “IT HURTS VERY MUCH. THANK YOU FOR ASKING ME.”',
            ] },
          { text: 'Read her the racing form.', do: { bond: { khan: 3 } },
            then: [
              'You read her Sunday’s entries, every one, with the weights. It’s the most you’ve said to her in one go since you got here.',
              'She listens with her eyes shut. When you stop, she holds up the notepad.',
              '~ “AGAIN!! SLOWER. DO THE VOICES.”',
              'player: They’re names, dude. They don’t have voices.',
            ] },
          { text: 'Throw the racing form at her.', do: { rivalry: { khan: 3 } },
            then: [
              'It bounces off her shoulder. She looks around, delighted, and writes for ages.',
              '~ “YOU MISS ME TALKING!!”',
              'player: I miss you shutting the hell up. Which you never do.',
              'She crosses something out and holds the pad up again.',
              '~ “LIAR. YOUR EARS ARE POINTED AT ME.”',
            ] },
        ] },
        'Her voice comes back on Thursday, all croaky, and the first thing she does with it is laugh at something you said on Tuesday.',
        'khan: (croaking) The pigeon thing! I’ve been holding that in for two days, cutie!',
        { do: { rstage: { khan: 2 } } },
        stamp('khanSpeakAt'),
      ],
    },
    {
      // Rejection route: after “Then go.” in THE BOX she moved out and left the drum.
      id: 'luft.khan.declined.drum', trigger: 'turn', group: 'khanArc', priority: 24, chance: 0.3,
      when: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }, { notFlag: 'khanLeft' }, { rstage: 'khan', lt: 2 }, { bond: 'khan', gte: 45 }] },
      title: 'THE DRUM', sub: '05:00',
      beats: [
        { if: ROOM214, then: ['She left the drum. It still hangs on its nail over her stripped mattress, and you still wake at five every morning for it.'],
          else: ['She left the drum in Room 214 when she moved out, and you took it with you when you left. It hangs on a nail over your bed now, and you still wake at five every morning for it.'] },
        'This morning you get up and take it down.',
        'It’s lighter than you expected, goatskin on a wooden ring, with a dark patch worn into the middle by years of the same hand, and you miss her so badly your chest hurts.',
        { choice: [
          { text: 'Hit it once.', then: [
            { if: { trait: 'silence' }, then: ['You feel it in your palm and your breastbone. That’s all you get now.'], else: ['!! The prayer drum booms under your palm.', 'It goes through your skull the way it always did, and it’s the closest you’ve been to her in weeks.'] },
            'You hang it back up and sit on the edge of the bed until it gets light.',
          ] },
          { text: 'Put it back.', then: ['You hang it back on the nail without a sound and go for a run in the dark.'] },
        ] },
        { do: { rstage: { khan: 2 }, bond: { khan: 3 } } },
      ],
    },

    // ───────────────────────── Stage 2: Something there ─────────────────────────
    {
      id: 'luft.khan.sth.volume', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
      when: { all: [STAGE(2), ROOM214, { notFlag: 'khanDeclined' }, { notTrait: 'silence' }] },
      title: 'CALIBRATION', sub: 'Room 214', card: false,
      beats: [
        'Khan reads you the evening scripture, like every evening, whether you want it or not. Tonight it’s at about a third of her usual volume, and she checks your face after every verse.',
        'player: …What are you doing?',
        'khan: Calibrating! Is this agreeable to Her Grace’s magnificent, ridiculous ears? I can go lower. I practiced on the goddesses all afternoon.',
        { choice: [
          { text: '“That’s fine. That’s good.”', kind: true, do: { bond: { khan: 3 } },
            then: ['khan: Good! Then that’s the duchess volume.', 'She reads the rest at exactly that volume. You’re asleep before she’s halfway through.'] },
          { text: '“Louder. I can’t hear the heresy.”', do: { rivalry: { khan: 4 } },
            then: ['She grins with every tooth she has and gives you the next verse right in your face.', 'khan: AND THE SECOND GODDESS SAID: NO!', '!! Khan bellows the verse right into your face.', 'Your ear folds back on its own. She sees it and drops straight to a murmur.', 'khan: Too loud! Sorry! You asked for it, heretic, but I’m sorry. I’ll kneel on dry rice for that one tonight.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.sth.needle', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
      when: { all: [STAGE(2), ROOM214, { notFlag: 'khanDeclined' }] },
      title: 'THREAD', sub: 'Room 214', card: false,
      beats: [
        'Khan’s sewing a new tassel onto her drum strap, squinting at the needle under the desk lamp.',
        'khan: Come here. Thread this for me, my eyes are stinging from the incense.',
        { if: { withdrawal: { gte: 1 } }, then: [
          'You take the needle. Your hands won’t hold still, and the thread goes everywhere except the eye.',
          'She watches your hands for a second, then threads it first go. You hope she doesn’t know why they shake.',
          'Then she talks about yaks for forty minutes, and you’re pretty sure she’s making half of it up, but she keeps going until your hands stop.',
          { do: { bond: { khan: 3 }, m: { stress: -3 } } },
        ], else: [
          'It goes through on the first try.',
          'khan: Show-off! Disgusting!',
          { choice: [
            { text: 'Stay and hold the drum steady for her.', do: { bond: { khan: 3 } },
              then: ['It takes her an hour to sew on one tassel. She’s dragging it out so you’ll stay, and you know it, and you stay.', 'She spends the hour telling you which girls on your corridor are going to the cold hell when they die, and what happens to each of them there.'] },
            { text: 'Go back to your side of the room.', do: { rivalry: { khan: 3 } },
              then: ['khan: Coward!', 'player: You’d have kept me there all night, dude.', 'khan: Of course I would! That was the whole plan, you ungrateful creature!'] },
          ] },
        ] },
      ],
    },

    // ───────────────────────── Make a move ─────────────────────────
    {
      id: 'luft.khan.move.yes', title: 'SAYING IT',
      beats: [
        { if: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] }, then: [
          // She moved out after “Then go.” (Dormitory D, or wherever she lives once the Program's over.)
          { if: { phase: 'program' }, then: ['Dormitory D is on the far side of the track. You carry her drum over in both arms, scared that if you drop it you’ll lose your nerve.'],
            else: [{ if: { hail: 'house' }, then: ['You carry her drum down the east corridor to the guest room in both arms, scared that if you drop it you’ll lose your nerve.'],
              else: ['You take two trains to where she lives now, with her drum in both arms the whole way.'] }] },
          'She opens the door in her pajamas. The goddesses are on a shelf behind her with no incense lit. In three years you’ve never seen that.',
          'khan: You didn’t say a word! I’ve heard that silence in my head every night for weeks.',
          'player: You left this.',
          'khan: I left it so you’d have something to throw out of a window!',
          'player: I didn’t.',
          'player: I don’t… hate you. I tried, okay? You were really good at it, and it didn’t work, and it’s so fucking quiet I can’t sleep.',
          'She takes the drum. Then she grabs your sleeve and hauls you in through the door by it.',
          'khan: You idiot! You slow, beautiful idiot. I haven’t given them one stick of incense since I moved. I told them they could starve till you came and shouted at me, and you bring me my drum?',
          { if: { phase: 'program' }, then: ['khan: Oh, goddesses. The transfer office is going to hate us.'] },
          { if: { phase: 'program' }, then: ['She moves back into Room 214 that weekend.'],
            else: [{ if: { hail: 'house' }, then: ['khan: Oh, goddesses. The bursar is going to hate us.', 'She moves into your room that weekend.'],
              else: ['khan: Oh, goddesses. Your landlord is going to hate us.', 'She moves in that weekend.'] }] },
          { do: { flags: { khanMovedBack: true } }, silent: true },
        ], else: [{ if: APART, then: [
          // She's in Tokyo; you're in Bavaria.
          'You call Tokyo from the Institute’s only payphone, at the bottom of the east stairs, at an hour when every squire in the place is asleep.',
          'khan: (on the first ring) What’s wrong? Who died? Who hurt you? Give me a name and I’ll pray their legs broken by morning!',
          'player: Nobody died, dude.',
          'player: I just… I don’t hate you. I tried, the whole time. It didn’t take.',
          'The line hisses all the way from Tokyo.',
          'khan: You called Japan from Bavaria in the middle of your night to tell me that?',
          'player: Yeah.',
          'khan: (softly, for her) …Nobody’s ever said that to me. Not one of them.',
          'khan: For the record, you’re the best thing that’s ever happened to me. And I’ve met the goddesses! Personally!',
          { choice: [
            { text: 'Believe her.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'She’s nine thousand kilometers away. She’d say anything. No.', do: { m: { worth: 3 } },
              then: ['player: Okay.', 'khan: Okay? I give you the goddesses and you give me “okay”?', 'player: Yeah. Okay. I believe you.'] },
            { text: '“You haven’t met many people.”', do: { m: { worth: -1 } },
              then: ['khan: I’ve met thousands! I’m wonderful at parties, everyone says so. Put more money in the phone!'] },
          ] },
          'The card runs out in the middle of whatever she says next. You stand at the foot of the east stairs a good while after, grinning at a dead phone, and for once you don’t count the steps.',
        ], else: [
          { if: ROOM214, then: [
            'Lights out was an hour ago. Neither of you is asleep. Khan isn’t snoring, and Khan always snores.',
            { if: { trait: 'silence' }, then: ['You can’t hear her in the dark, so you switch on the desk lamp. She blinks at you and sits up.'] },
          ], else: [
            'You’re on the floor of her room with your backs against the bed, not watching her television.',
          ] },
          'player: Khan.',
          'khan: Mm?',
          'player: I don’t hate you.',
          'khan: Yes, you do! It’s the best thing about you.',
          'player: I don’t. I tried.',
          { if: { flag: 'khanRejected' }, then: ['khan: I told you on the roof! Hate me properly first, then ask.', 'player: I did. It didn’t take.'] },
          { if: ROOM214, then: ['She sits up so fast the bed frame hits the wall.'], else: ['She turns around so fast she knocks over her milk tea, and leaves it.'] },
          'khan: Take it back! You have races. You have a sister to beat! I’ve been the most unbearable woman in Tokyo for you, a catastrophe of the highest denomination, and now you tell me it didn’t work?',
          'player: It worked, dude. I’m faster. I just… don’t hate you.',
          'She doesn’t say anything for a long time.',
          'khan: (low, for her) …Nobody’s ever not hated me. Four girls, and every one did. That’s never happened before.',
          { prompt: 'She’s waiting for you to take it back.', choice: [
            { text: 'Go to her.', then: [
              { if: { all: [ROOM214, { seen: 'luft.khan.thorn.line' }] }, then: ['You step over the tape. It’s two steps. You’ve never crossed it on purpose before.'] },
              'She meets you halfway. She has both hands on your face before you’ve decided what to do with yours.',
              'It isn’t a good first kiss. Her nose is freezing, your teeth bump, and she laughs halfway through it, right into your mouth, and you don’t care at all.',
              'khan: I-I’m not laughing at you! I’m so happy I could scream, and I can’t, because of your ears..!',
            ] },
            { text: '“Say something, then.”', then: [
              'khan: I don’t have anything! I had adjectives. I had so many adjectives, and now they’re all gone!',
              'player: Use one.',
              'khan: ...Mine.',
              'player: That’s a pronoun, dude.',
              'khan: Don’t you DARE correct my grammar right now, you little dictionary!',
              'She kisses you, mostly to shut you up, and her nose is cold, and you kiss her back anyway.',
            ] },
          ] },
          'khan: For the record, you’re the best thing that’s ever happened in this room, and this room has had the goddesses in it! I’d bleed for you in front of all three of them. They can be jealous.',
          { choice: [
            { text: 'Believe her.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'People say that stuff. Nobody means it about me.', do: { m: { worth: 3 } },
              then: ['player: Okay.', 'khan: Okay? I give you the goddesses and you give me “okay”?', 'player: Yeah. I believe you. Shut up.', 'She takes it, grinning so wide you can see her teeth in the dark.'] },
            { text: '“You haven’t met many people.”', do: { m: { worth: -1 } },
              then: ['khan: I’ve met thousands of people! I’m wonderful at parties!', 'She doesn’t let go of your hand, though.'] },
          ] },
          { if: ROOM214, then: [
            { if: { notTrait: 'silence' }, then: ['At five the next morning the drum doesn’t go. Half asleep, you hear her hum the dawn prayer instead, so low it hardly counts as sound, and you know it’s for you, from now on.'],
              else: ['At five the next morning she kneels at the shelf with the drum in her lap and doesn’t hit it. She mouths the dawn prayer instead, slowly, facing your bed, so you can read it.'] },
          ], else: [
            'In the morning there’s a mail from her on your keitai, your flip phone: Good morning. I meant every word of it. Every one!',
          ] },
        ] }] },
        { do: { rstage: { khan: 3 }, flags: { khanConfessed: true, khanLeft: false }, bond: { khan: 6 }, m: { stress: -10, fracture: -10 }, mood: 1 } },
        stamp('khanTogetherAt'),
      ],
    },
    {
      id: 'luft.khan.move.no', title: 'NOT YET',
      beats: [
        { if: { flag: 'khanLeft' }, then: [
          // She left you after the ultimatum.
          'You start to say it. She puts one hand up.',
          'khan: (softly) Don’t. Please don’t, Eureka. Not like this.',
          'khan: I want to hear it so badly… But ask me when you’ve been dry long enough that I believe you. Weeks. Months! Not before.',
          { do: { rivalry: { khan: 3 }, m: { stress: 5 } } },
        ], else: [{ if: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] }, then: [
          // She moved out after “Then go.”
          { if: { phase: 'program' }, then: ['You walk over to Dormitory D and knock. She talks to you through the door without opening it.'],
            else: ['You go around to her door and knock. She talks to you through it without opening it.'] },
          'khan: You didn’t say a word, so I went! I did it properly. I took the goddesses and my good blanket, and I cut off a lock of my hair and burned it at the new shelf, so they’d know I meant it.',
          'player: Khan. Open the door.',
          'khan: Come back when you mean this more than you meant that. I’ll know, even through a door!',
          { do: { rivalry: { khan: 3 }, m: { stress: 4 } } },
        ], else: [{ if: STAGE(1), then: [
          { random: [
            [
              'You start to say it. You get as far as “Khan, I...”',
              'khan: You WHAT? You worship the goddesses at last? You’ve noticed my perfect posture? Tell me it’s the posture!',
              'player: Forget it.',
              'khan: Never! I’m writing it down. “Khan, I.” I’ll treasure it forever!',
              'She writes it on the back of her hand in marker and shows it to people all week.',
              { do: { rivalry: { khan: 3 }, m: { stress: 3 } } },
            ],
            [
              'You tell her. It comes out about four words long, and badly.',
              'She stares at you, then laughs right in your face.',
              'khan: Ha!',
              'khan: Oh, that’s low! You’re trying to rattle me before the weekend? I’m impressed. I’m genuinely impressed, you vicious little thing.',
              'player: I wasn’t, dude, what the hell–',
              'khan: You were! Save it for the track, you sneaky little viper!',
              'You run so angry the next morning that you can’t feel your feet. She didn’t even believe you.',
              { do: { rivalry: { khan: 5 }, stats: { speed: 3 }, m: { stress: 4 } } },
            ],
          ] },
        ], else: [
          { if: APART, then: ['On the line from Tokyo she goes quiet, which means she’s about to be kind. You hate it already.'],
            else: ['She folds her hands in her lap, which is how she sits when she’s about to be kind. You hate it already.'] },
          { if: { flag: 'khanRejected' }, then: ['khan: You asked me on the roof, too. I remember everything you say, you suspicious little German. It’s a terrible habit.'] },
          // The hint names whatever is short (core.js ROMANCES.khan.ready): rivalry, then bond, then time.
          { if: { rivalry: 'khan', lt: 35 }, then: [
            'khan: You don’t fight me enough yet! You let me have the window and the last mandarin. Since when do you let me have anything?',
            'khan: Fight me for the window first. Win it! Then ask me again.',
          ], else: [{ if: { bond: 'khan', lt: 60 }, then: [
            'khan: You don’t know me yet, my gloomy one. You know the drum and the shouting!',
            'khan: You have races left, and you need me to be the worst thing in this building. If you go soft on me now, I can’t...',
            'She stops. You’ve never heard her not finish a sentence.',
            'khan: Not yet… Ask me again, though. I really, truly mean that part.',
          ], else: [
            { if: { careerYear: 1 }, then: [
              'khan: You’ve known me less than a year, you impatient creature! My grandmother made my grandfather wait six years before she let him near her stove.',
              'khan: Ask me in our final year. Ask me properly then, and I’ll answer you properly.',
            ], else: [
              'khan: Not this year, heathen. Look how fast you’ve gotten, hating me! I want one more season of it.',
              'khan: Wait until January. My grandmother made my grandfather wait six years, so you’re getting off lightly.',
              'khan: Then ask me properly. I’ll be ready.',
            ] },
            'player: Fine. Whatever, dude.',
            'She goes back to her scripture and reads the same verse three times, and you can tell she isn’t reading it at all.',
          ] }] },
          { do: { rivalry: { khan: 4 }, m: { stress: 5, worth: -1 } } },
        ] }] }] },
        { if: { notFlag: 'khanLeft' }, then: [{ do: { add: { khanTooEarly: 1 } }, silent: true }] },
      ],
    },

    // ───────────────────────── Her method breaks (before THE BOX) ─────────────────────────
    {
      id: 'luft.khan.method.litany', trigger: 'turn', group: 'khanArc', priority: 22, chance: 0.5,
      when: { all: [{ any: [{ careerYear: { gte: 2 } }, { turn: { gte: 12 } }] }, ROOM214, STAGE(2), { bond: 'khan', gte: 50 }, { rivalry: 'khan', gte: 30 }, { notFlag: 'khanConfessed' }, { not: { all: [BOX_DUE, { careerYear: { gte: 3 } }] } }, since('khanVigilAt', 4), since('khanSpeakAt', 3)] },
      title: 'ONE HUNDRED AND EIGHT', sub: 'Room 214',
      beats: [
        'You come back from the track and every surface in Room 214 is covered in paper.',
        'Strips of it are taped to the window, the wardrobe, your desk. Each one has your name on it in red pen, with an insult underneath.',
        'khan: One hundred and eight names for the most ungrateful runner in Tokyo, one for every temple bell at New Year! I’ll read you every one, every night, until you win something big!',
        'khan: The First Name! Eureka the Damp, Who Has Never Once Said Thank You.',
        'khan: The Second Name! Eureka the Gray, Who Eats One Grain of Rice and Calls It Dinner.',
        'You laugh.',
        'It surprises you more than her. You can’t remember the last time you laughed. Before the stairs, maybe.',
        'khan: What was that? Was that a laugh?',
        'player: You spelled my name wrong on the wardrobe.',
        'She runs to check. She did. It says EURKEA.',
        'khan: You’re supposed to be FURIOUS! One girl threw a chair at me for the Second Name. I didn’t duck, because I’d earned it. Eleven stitches! And she won a G1 out of spite!',
        { prompt: 'She’s standing in a hundred and eight insults, and she looks lost.', choice: [
          { text: 'Help her take them down.', do: { bond: { khan: 5 } },
            then: ['It takes an hour. She doesn’t read a single one aloud.', 'At the end she sits on her bed holding the whole stack against her chest.', 'khan: I don’t understand you! Everybody hates the Second Name. It’s my best one. What am I supposed to do with you, if you won’t hate me?'] },
          { text: 'Keep the Fifty-Third. It’s a good one.', do: { bond: { khan: 3 }, rivalry: { khan: 2 } },
            then: ['The Fifty-Third Name is Eureka the Unbearable, Who Is Right About the Stars. You fold it into your racing wallet.', 'She sees you do it and goes quiet for the rest of the evening, and Khan quiet is so rare that you lie awake wondering what you broke.'] },
        ] },
        { do: { rivalry: { khan: 1 }, m: { stress: -4 } } },
        stamp('khanLitanyAt'),
      ],
    },
    {
      id: 'luft.khan.method.ledger', trigger: 'turn', group: 'khanArc', priority: 21, chance: 0.5,
      when: { all: [ROOM214, { seen: 'luft.khan.method.litany' }, since('khanLitanyAt', 3), { rstage: 'khan', lt: 3 }, { bond: 'khan', gte: 55 }, { notFlag: 'khanConfessed' }, { not: { all: [BOX_DUE, { careerYear: { gte: 3 } }] } }] },
      title: 'THE NOTEBOOK', sub: 'Room 214 · behind the goddesses',
      beats: [
        'The radiator knocks hard enough to make the shelf jump, and something drops from behind the goddesses: a cheap school notebook with a rubber band around it.',
        'You mean to put it back. It’s already open when you pick it up.',
        'Five pages are used. Each has a girl’s name at the top in Khan’s enormous capitals, and under it, in red, a G1, the top grade of race.',
        '~ Page one. A name you know from the racing papers. YŪSHUN HIMBA, the Oaks. Stopped speaking to me the next morning.',
        '~ Page two. A sprinter. TAKAMATSUNOMIYA KINEN, the spring sprint. Stopped speaking to me at the party.',
        '~ Page three. No race. Retired. She hated me the most and it wasn’t enough.',
        '~ Page four. TENNŌ SHŌ (AUTUMN), the Emperor’s Prize. Wrote to tell me I was the worst year of her life. Good.',
        '~ Page five is yours. EUREKA LÜFT. Under it: She will hate me by... and a date, crossed out. Another date, crossed out. Six of them.',
        '~ At the bottom, in newer ink: She won’t.',
        '--',
        'The door opens behind you.',
        'khan: Ah. Oh… oh, no.',
        { prompt: 'She’s seen what you’re holding.', choice: [
          { text: 'Put it back and say nothing.', do: { bond: { khan: 3 } },
            then: ['She waits until you’ve sat down. Then she puts the rubber band back on and slides it behind the goddesses where it was.', 'khan: (quietly) Thank you, cutie. That was kinder than I deserve, and if I say anything else I’ll cry on my goddesses.', 'She doesn’t drum the next morning. She hums the prayer instead, very low, and you know it’s for you.'] },
          { text: '“Who were they?”', do: { bond: { khan: 4 }, stats: { intelligence: 2 } },
            then: ['khan: Girls who are faster now! Three G1s. I ran the sprinter up the hill till her shins split, and she won. You can’t argue with the numbers.', 'player: And they all hate you.', 'khan: Every one! That’s how you know it worked. They hate me, they run away from me as fast as they can, and they never stop.', 'She takes the notebook out of your hands, very gently.', 'khan: It isn’t working on you… Six dates I’ve crossed out, and you keep looking at me like that. I don’t know why. I don’t know what I’m doing wrong.'] },
          { text: 'Write something under the last line.', do: { bond: { khan: 5 } },
            then: ['You borrow her red pen. Under She won’t, you write: Correct.', 'She reads it over your shoulder. Then she reads it again.', 'khan: Th-That’s my pen. My good pen, and you… oh, goddesses. You underhanded little poet. Give it here before I do something stupid.'] },
        ] },
      ],
    },

    // ───────────────────────── Her method breaks (after Together) ─────────────────────────
    {
      id: 'luft.khan.method.frenzy', trigger: 'turn', group: 'khanArc', priority: 22, chance: 0.25,
      when: { all: [{ rstage: 'khan', gte: 3 }, togetherFor(4), { careerYear: { gte: 2 } }, { notFlag: 'khanLeft' }, { not: APART }] },
      title: 'WHAT AM I FOR', sub: '03:00',
      beats: [
        { if: { trait: 'silence' }, then: [
          'At three in the morning the floor is shaking. You wake to find her kneeling at the shelf, rocking, hitting the boards with the flat of her hand.',
        ], else: [
          'At three in the morning you wake up because Khan is talking, fast and low, in Mongolian and Japanese. Neither is for you.',
          'She’s kneeling at the shelf with her forehead almost on the boards, rocking.',
        ] },
        'The incense has burned down to the stubs. She’s been there for hours.',
        'There’s blood on the shelf. She’s cut her palm open with her mandarin knife, and every time she rocks forward she brings it down on the boards under the goddesses.',
        'khan: (not to you) No. That isn’t fair. Make them say it properly.',
        'khan: Eejee. Eejee, please. Take more if you want more. If she doesn’t hate me, what am I for?',
        { if: { seen: 'luft.khan.eejee' }, then: ['You’ve seen her like this once before. You know not to touch her.'], else: ['You’ve never seen her like this, and it scares the hell out of you.'] },
        'player: Khan..? Hey. Khan, your hand…',
        'She turns her head. Her eyes are open, but she doesn’t really see you.',
        'khan: They say I never made anybody fast. They say the girls were fast already, and all I ever did was make myself easy to leave.',
        'khan: They say it like it’s good news! Four girls, Eureka. And to every one of them, I was just somebody to get away from.',
        { prompt: 'She’s still kneeling.', choice: [
          { text: 'Kneel down next to her.', do: { bond: { khan: 5 } },
            then: ['The boards are freezing. Your knees hate it immediately.', 'She tips onto you all at once, all her weight, and holds on. Her cut hand leaves a print on the back of your shirt.'] },
          { text: '“Tell Eejee to go to hell.”', do: { bond: { khan: 3 }, rivalry: { khan: 2 } },
            then: ['She blinks. Some of her comes back into her face.', 'khan: (a wet laugh) Oh, they love it when you say that. Rude little German. They think you’re hilarious.'] },
          { text: '“Then stop being easy to leave.”', do: { bond: { khan: 6 } },
            then: ['khan: How?', 'player: Don’t go anywhere. I dunno… Just stay.', 'It sounds stupid out loud. She doesn’t laugh. She nods, and says it back to herself under her breath.'] },
        ] },
        'khan: You were never the job. You were supposed to be, you had a page in my notebook! But you were never the job. You’re the first one I ever wanted to keep.',
        { choice: [
          { text: 'Let it be true.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'Keep me? Nobody keeps me. Don’t be stupid.', do: { m: { worth: 3 } },
            then: ['You don’t argue with her. Your jaw aches from not arguing.', 'khan: Good! Eejee says good, and I say it loudest.', 'player: Eejee’s gone, dude. You stopped rocking ten minutes ago.', 'khan: Then it’s only me saying it. Good!'] },
          { text: 'Tell her she could do better.', do: { m: { worth: -1 } },
            then: ['khan: Better? There isn’t a better, you dense little turnip, I’ve looked! Don’t argue with me at three in the morning, I have the goddesses on my side.'] },
        ] },
        'You wrap her hand in a clean sock and get her back into bed at four. She won’t let go of your sleeve, so you sleep squashed against her wall.',
        { do: { m: { energy: -6, stress: 3 } } },
        stamp('khanFrenzyAt'),
      ],
    },
    {
      id: 'luft.khan.method.track', trigger: 'turn', group: 'khanArc', priority: 21, chance: 0.5,
      when: { all: [{ rstage: 'khan', gte: 3 }, { seen: 'luft.khan.method.frenzy' }, since('khanFrenzyAt', 4), { notFlag: 'khanLeft' }, { not: APART }] },
      title: 'SCRIPTURE AT 400 METERS (AGAIN)', sub: 'The training track',
      beats: [
        'Khan falls in beside you on the back straight with a magazine rolled into a megaphone, pointed away from you this time.',
        { if: { seen: 'luft.khan.track' }, then: ['You know this one. You brace for the crows.'],
          else: ['You’ve heard about this from the girls she ran it on. You brace for something about crows.'] },
        { if: ROOM214, then: ['khan: AND THE THIRD GODDESS LOOKED DOWN ON EUREKA LÜFT OF ROOM 214, AND SHE SAID: LOOK AT HER GO!'],
          else: [{ if: { hail: 'house' }, then: ['khan: AND THE THIRD GODDESS LOOKED DOWN ON EUREKA LÜFT OF KÖNIGSSTÄTTEN, AND SHE SAID: LOOK AT HER GO!'],
            else: ['khan: AND THE THIRD GODDESS LOOKED DOWN ON EUREKA LÜFT OF FUCHŪ, AND SHE SAID: LOOK AT HER GO!'] }] },
        'khan: AND THE SECOND GODDESS SAID: SHE ATE A WHOLE BREAKFAST TODAY. I SAW IT!',
        'khan: AND THE FIRST GODDESS SAID: SHE IS RIGHT ABOUT THE STARS. SHE IS ALWAYS RIGHT ABOUT THE STARS!',
        'You put three lengths into her anyway.',
        { if: { seen: 'luft.khan.track' }, then: ['You check the split at the post. It’s the same as the day she screamed about crows, to the tenth.'],
          else: ['You check the split at the post. It’s the same as last spring, when she screamed at you every morning, to the tenth.'] },
        'khan: (gasping, at the rail) Well?',
        'player: Same damn time. To the tenth.',
        'She sits down on the grass, hard.',
        'khan: …Then it was never the hate.',
        'khan: Four girls, and it was never the hate. They were just fast. You’re just fast. Oh, goddesses, that’s extremely inconvenient for my entire theology.',
        { choice: [
          { text: '“So what are you going to do now?”', then: [
            'khan: Shout the other way round, I suppose. I’m very good at shouting!',
            'khan: I’ll be insufferable about how wonderful you are. In public! At length! You’ll hate that so much more.',
            'player: Oh, fuck. Please don’t.',
            'khan: I start tomorrow, at breakfast! Right in front of Man O’ War!',
          ] },
          { text: 'Sit down next to her.', then: [
            'You sit in the wet grass. She puts her head on your shoulder and carries on at a mutter about what the goddesses think of your knees.',
          ] },
        ] },
        { do: { stats: { speed: 5, willpower: 3 }, bond: { khan: 4 }, flags: { khanNewMethod: true } } },
        stamp('khanTrackAt'),
      ],
    },

    // ───────────────────────── 3 → 4: Steady ─────────────────────────
    {
      // The method resolves: she writes to the four girls. One writes back.
      id: 'luft.khan.steady.letters', trigger: 'turn', group: 'khanArc', priority: 23, chance: 0.4,
      when: { all: [STAGE(3), { seen: 'luft.khan.method.track' }, since('khanTrackAt', 6), { careerYear: { gte: 3 } }, { bond: 'khan', gte: 80 }, { notFlag: 'khanLeft' }, { not: APART }] },
      title: 'FOUR LETTERS', sub: 'Her desk',
      beats: [
        'All week Khan’s been writing letters at her desk with her arm curled around the paper so you can’t see.',
        { if: { seen: 'luft.khan.method.ledger' }, then: ['Four envelopes. Four addresses, copied out of the notebook from behind the goddesses.'], else: ['Four envelopes, four addresses. She won’t let you see the names.'] },
        'khan: I’m apologizing! To all four of them. Don’t look at me, it’s disgusting. I haven’t eaten since Monday, so the goddesses know I mean it, and I’ve gone through a whole pad!',
        '--',
        'Three of them don’t write back.',
        'The fourth reply is from the girl who won the autumn Tennō Shō, the Emperor’s Prize. Khan reads it on her bed, then reads it to you at a normal speaking volume, all the way through.',
        '~ “You were the worst year of my life. I won the Tennō Shō because I wanted to get as far away from you as a person can get on grass.”',
        '~ “I don’t know if I forgive you. I’m writing back, so maybe.”',
        '~ “Whoever she is, don’t do it to her.”',
        'Khan folds the letter in half, and in half again, and doesn’t make a sound.',
        'You’ve heard her cry at films, and once over a dead pigeon, loud enough to bring the dorm mother. This time there’s nothing, and it’s so wrong on her that you’re off your bed before you’ve decided to be.',
        { prompt: 'She’s sitting very still.', choice: [
          { text: 'Sit with her until she can talk.', do: { bond: { khan: 5 } },
            then: ['It takes most of an hour. You hold her hand and keep your mouth shut, which is the one thing in this room you’ve always been better at than her.'] },
          { text: '“She wrote back. That’s one.”', do: { bond: { khan: 4 } },
            then: ['khan: One out of four! That’s a terrible score for a prophet.', 'player: You’re not a prophet, dude.'] },
        ] },
        'khan: I won’t do it to you… I couldn’t now if I tried. And I did try, you stubborn little icicle, I tried for so long, and look at me.',
        'khan: So I stay. That’s the new method! I stay, and I’m loud about it, and you win anyway, and nobody has to hate anybody.',
        { do: { rstage: { khan: 4 }, m: { worth: 2, stress: -6 } } },
      ],
    },
    {
      // A relapse she stuck through: she has tied a knot for every dry night since.
      id: 'luft.khan.steady.knots', trigger: 'turn', group: 'khanArc', priority: 23,
      when: { all: [STAGE(3), { flag: 'khanSawRelapse', gte: 1 }, { dry: { gte: 6 } }, { notFlag: 'khanLeft' }, { not: APART }] },
      title: 'KNOTS', sub: 'The drum',
      beats: [
        'There’s a cord tied to the strap of Khan’s drum. It was white when you first noticed it, weeks ago. Now most of it is dark red, and you still haven’t asked.',
        'Tonight it hangs down past the shelf. While she’s in the shower you count the knots.',
        'You lose count somewhere in the eighties and start again.',
        'khan: (from the door, towel on her head) One for every night you didn’t drink. Since the last time.',
        'khan: I prick my thumb for each one and work the blood into the knot. Then the goddesses can’t lose count.',
        'player: What the fuck, Khan? You never said.',
        'khan: If I said, it would be about me, and it isn’t. They’re yours, duchess! Every one. I only tie them.',
        { choice: [
          { text: '“What happens if I drink?”', then: [
            { if: { flag: 'khanUltimatum' }, then: [
              'khan: You know what happens. I haven’t changed my mind. Not one bit.',
              'khan: And I pray every night that I never find out if I meant it.',
            ], else: [
              'khan: I start a new cord.',
              'player: That’s it?',
              'khan: No! I’ll be furious, at a volume they’ll hear in Ulaanbaatar. And then, yes, I start a new cord, and I tie the first knot, and we go again.',
            ] },
          ] },
          { text: 'Tie tonight’s knot yourself.', do: { m: { worth: 2 } }, then: [
            'Your fingers are clumsy with it. She doesn’t help. She watches you pull it tight.',
            'Then she takes the pin out of her collar, pricks her thumb and presses it into your knot.',
            'khan: That one’s crooked, you clumsy little pretzel. It’s my favorite! It’s the best one on the whole cord.',
          ] },
        ] },
        { do: { rstage: { khan: 4 }, bond: { khan: 5 }, m: { stress: -5 } } },
      ],
    },

    // ───────────────────────── Stakes ─────────────────────────
    {
      // The engine sets relapsePending when Lüft drinks after a dry stretch (or at all after rock bottom).
      // Below Together, interior.js handles it.
      id: 'luft.khan.relapse', trigger: 'turn', group: 'khanStakes', priority: 95, once: false, cooldown: 4,
      when: { all: [{ flag: 'relapsePending' }, { rstage: 'khan', gte: 3 }, { not: APART }] },
      title: 'SHE KNOWS',
      beats: [
        { if: { flag: 'khanUltimatum' }, then: [
          // She told you. She meant it.
          'She told you: once more and she’d go. You heard her.',
          'When you get back she’s sitting on her bed with her coat still on.',
          { if: ROOM214, then: [
            'khan: I asked the office this afternoon to move me out. Every room in every dormitory is full! The goddesses have a horrible sense of humor.',
            'khan: So I’m staying in this room. I’m not staying with you. Those are different things, Eureka.',
          ], else: [
            'Her bag is packed by the door. The goddesses are in it, wrapped in newspaper.',
            'khan: I’m not staying here tonight. Or after. I’ve got a room somewhere else, it’s tiny, and I’m going to hate it.',
          ] },
          'khan: I wanted to say it at a normal volume, so you’d know I meant it. I practiced on the goddesses! And I can’t… I can’t do it! I love you, you selfish little disaster. I’d have given the goddesses my eyes for you, and I told you, and you did it anyway!',
          { choice: [
            { text: '“Please.”', then: ['khan: No! Don’t you “please” me.', 'khan: Ask me again when you’ve been dry long enough that I believe you. Not one good weekend. Long enough.'] },
            { text: 'Say nothing.', then: ['You don’t trust what would come out, so nothing does, and she waits a whole minute for it anyway.'] },
          ] },
          '--',
          { if: ROOM214, then: [
            { if: { notTrait: 'silence' }, then: ['At five the next morning she takes the drum up to the Dormitory B roof and plays the dawn prayer up there alone, for the first time in months.', '!! The drum comes down through the ceiling, faint and far away.', 'It’s the loneliest sound you’ve ever heard, because she took it somewhere you’re not allowed anymore.'],
              else: ['At five the next morning she prays at the shelf with her hands, her back turned, so you can’t read them.'] },
          ], else: [
            'The next morning there’s no mail from her. There’s been one every morning since you got together, even with her two meters away.',
          ] },
          { do: { rstage: { khan: '=1' }, flags: { khanLeft: true }, bond: { khan: -15 }, m: { stress: 15, worth: -3, fracture: 10 } } },
        ], else: [{ if: { flag: 'khanSawRelapse', gte: 2 }, then: [
          // Third time and on: tired.
          'She doesn’t shout this time, and she doesn’t even look surprised. She just looks tired.',
          'khan: I’m going to bed. I’m tired, Eureka. I’ve knelt on the bare boards every night since the last time, till my knees split, and it didn’t help one bit.',
          'player: Khan...',
          'khan: I love you… That’s never been the problem! I love you, and I’m going to bed, and I don’t know what to do with that anymore.',
          'She switches the light off with you still standing in the doorway.',
          { do: { bond: { khan: -8 }, m: { stress: 10, worth: -3 }, linger: { stress: 2, turns: 3, label: 'The light going off' } } },
        ], else: [{ if: { flag: 'khanSawRelapse', eq: 1 }, then: [
          // Second time: loud.
          'This time she shouts.',
          'khan: HOW MANY TIMES, EUREKA?',
          { if: LOUD, then: ['!! Khan’s shout hits you from two feet away.', 'It goes through your head like the horn at the gate. She sees it land, and her hand flies up over her own mouth.'],
            else: ['You don’t hear it. You see all of it in her face, and then her hand goes over her own mouth.'] },
          'khan: (quiet now, shaking) Sorry. I’m sorry, I didn’t… How many times?',
          'player: I… don’t know.',
          'khan: I do! Twice. I counted both.',
          'khan: The goddesses gave me a voice that carries across a whole steppe! My grandmother could hear me from forty kilometers. And I can’t make you listen to me from four feet away.',
          { choice: [
            { text: '“I’m sorry.”', kind: true, do: { bond: { khan: 2 } },
              then: ['khan: I know you are! You’re always sorry. You’re the sorriest girl in Japan, and it fixes nothing, and I still want to hug you for it.'] },
            { text: '“Then stop trying.”', do: { bond: { khan: -6 }, rivalry: { khan: 4 } },
              then: ['She flinches. For a second she can’t say anything.', 'khan: No. Never. You don’t get to tell me that, not ever.', 'She sleeps with her back to you. In the morning she goes up to the roof to pray, and doesn’t wake you.'] },
          ] },
          { do: { bond: { khan: -6 }, m: { stress: 10, worth: -2 } } },
        ], else: [
          // First time: hurt, and quiet.
          'You don’t tell her. You don’t have to.',
          'She’s sitting on the end of your bed with the light off, the way you sit when the room is too loud.',
          'khan: (low) I could smell it from the stairs.',
          'You’ve been braced for shouting since the second can. She doesn’t shout.',
          { if: KNOWS, then: ['khan: How long were you dry? I counted every day, my dear. I want to know if you counted too.'],
            else: ['khan: How long has this been going on? My uncle smelled like this every morning when I was little. I sleep two meters from you, and I didn’t see it.'] },
          { prompt: 'She’s waiting.', choice: [
            { text: '“It was one drink.”', do: { lied: 'khan', bond: { khan: -3 } },
              then: ['khan: Don’t you dare! Lie to the house, lie to Hisame. Not to me. I can smell how many it was.'] },
            { text: '“I counted.”', do: { bond: { khan: 2 } },
              then: [{ if: KNOWS, then: ['player: Every day.', 'khan: I know. I watched you count on your fingers at breakfast. I was counting too.'],
                else: ['player: I’d stopped. I was counting the days. Every one.', 'khan: Then tomorrow we start again from one. Both of us!'] },
              'She holds out her hand. You take it, and she holds on with both of hers.'] },
            { text: 'Say nothing.', then: ['You stand in the dark with your coat on.', 'khan: Shh, no, you don’t have to say anything. I’ll talk, I’m good at talking.', 'She gets up and fills the kettle so her hands have something to do, and you both watch it boil.'] },
          ] },
          'khan: I’m not leaving. I want that on the record. I’m angry! I want to find whoever sold it to you and break his fingers one at a time, for the goddesses. And I’m not leaving. Both are true, and you’ll have to live with both of them.',
          { choice: [
            { text: 'Take her word for it.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'She’ll go. Everybody goes eventually. Don’t buy it.', do: { m: { worth: 2 } },
              then: ['You sit down next to her. She puts her head on your shoulder and stays angry there for an hour.'] },
            { text: '“You should.”', do: { m: { worth: -2 } },
              then: ['khan: Shut up! I decide what I should. You don’t even have goddesses. I have three, and they’re all on my side.'] },
          ] },
          { do: { bond: { khan: -4 }, m: { stress: 8, worth: -2 }, linger: { stress: 2, turns: 3, label: 'Her face in the dark' } } },
        ] }] }] },
        { do: { flags: { relapsePending: false, khanKnowsDrink: true }, add: { khanSawRelapse: 1 } }, silent: true },
      ],
    },
    {
      // After the first rock bottom, once you're together. Waits a turn if a relapse is still to be dealt with.
      id: 'luft.khan.ultimatum', trigger: 'turn', group: 'khanStakes', priority: 96,
      when: { all: [{ flag: 'rockBottom', gte: 1 }, { rstage: 'khan', gte: 3 }, { notFlag: 'khanUltimatum' }, { notFlag: 'khanLeft' }, { notFlag: 'relapsePending' }, { not: APART }] },
      title: 'NORMAL VOLUME',
      beats: [
        'Khan takes the drum down off its nail, sets it on your desk very carefully, and sits on the edge of your bed.',
        'khan: I sat in that hospital chair for two days… The nurse told me off three times for praying. I counted the drips going into your arm, so I wouldn’t count anything else.',
        'khan: I told the goddesses they could have my blood instead, every drop, if they gave you back. I’d still do it, Eureka.',
        { if: { seen: 'luft.khan.confession' }, then: ['She says it at a normal speaking volume, the way she did the day she had a box in her arms.'],
          else: ['She says it at a normal speaking volume, and it scares you more than any shouting ever has.'] },
        'khan: So I’m saying it like this, so you know I mean it. Once more and I go. Not out of the room. Out of this.',
        'khan: I won’t sit in that chair again. I won’t! If the goddesses ask me to, I’ll tell them no.',
        { choice: [
          { text: '“Okay.”', then: ['khan: Thank you. That’s all I wanted, you stubborn little yak.', 'She stays sitting there until you fall asleep.'] },
          { text: '“That’s not fair.”', then: ['khan: No, it isn’t! It wasn’t fair watching your lips go blue, either. I’m not trying to be fair, cutie. I’m trying to keep you.'] },
          { text: 'Tell her you’ll make it.', req: { meter: 'worth', gte: 30 }, lockText: 'I’ve promised stuff before. I broke every one. No.', do: { m: { worth: 2 } },
            then: ['player: I’ll make it.', 'khan: Good! Then I’ll hold you to it. Every morning. Quietly, because of your ears, but every morning.'] },
        ] },
        { do: { flags: { khanUltimatum: true, relapsePending: false }, m: { stress: 6 } } },
      ],
    },
    {
      // The way back: a long dry stretch after she left.
      id: 'luft.khan.return', trigger: 'turn', priority: 40,
      // In Bavaria: if she'd sworn to the house before she left, she comes back from Tokyo for it.
      when: { all: [{ flag: 'khanLeft' }, { dry: { gte: 8 } }, { bond: 'khan', gte: 30 }, { any: [{ not: APART }, { flag: 'khanFollowed', eq: 'house' }] }] },
      title: 'HUMMING', sub: '05:00',
      beats: [
        { if: ROOM214, then: [
          'Five o’clock. You’re awake before the drum, the way you have been every morning since she left you, waiting for it.',
          'It doesn’t come.',
          { if: { trait: 'silence' }, then: ['She’s kneeling at the shelf with the drum in her lap and her palm flat on the skin so it won’t sound. You can see her throat move. She’s humming.'],
            else: ['She’s kneeling at the shelf with the drum in her lap and her palm flat on the skin, humming the dawn prayer under her breath.'] },
          'She knows you’re awake. She doesn’t turn around, but she hums a little louder, for you.',
        ], else: [{ if: { all: [{ hail: 'house' }, { not: { flag: 'khanFollowed', eq: 'house' } }] }, then: [
          // Her winter visit: she's been down the corridor in the guest room the whole time.
          'At five in the morning somebody knocks on your door, very softly, which means it can’t be her.',
          'It’s her, from the guest room at the end of the east corridor, in her coat over her pajamas. The drum’s under her arm, and her palm is flat on the skin. She’s humming the dawn prayer under her breath.',
        ], else: [{ if: { hail: 'house' }, then: [
          'At five in the morning somebody knocks on your door, very softly, which means it can’t be her.',
          'It’s her, off the night bus from Munich with her bag still in her hand. The drum’s under her arm, and her palm is flat on the skin. She’s humming the dawn prayer under her breath.',
          'The squire on the gate let her in, against the codex, and says she was told to, and won’t say who by.',
        ], else: [
          'At five in the morning somebody knocks on your door, very softly, which means it can’t be her.',
          'It’s her. She’s on the step with the drum under her arm and her palm flat on the skin, humming the dawn prayer under her breath.',
        ] }] }] },
        'khan: (whispering, for her) Four months… I counted. I told the goddesses I wouldn’t, and I couldn’t stop. I put a stone in my shoe the day I left, so I’d pray for you every step, and it’s still in there.',
        { choice: [
          { text: 'Kneel down next to her.', if: ROOM214, then: [
            'You kneel on the cold boards. She keeps humming. Somewhere around the Second Goddess’s verse she takes your hand and puts it flat on the drum, next to hers.',
          ] },
          { text: 'Let her in.', if: { not: ROOM214 }, then: [
            'She kneels by your window and keeps humming. Somewhere around the Second Goddess’s verse she takes your hand and puts it flat on the drum, next to hers.',
          ] },
          { text: '“Is this you coming back?”', then: [
            'khan: This is me humming! Ask me at six. No talking in the dawn prayer, Eejee is listening.',
            { if: { any: [ROOM214, { hail: 'house' }] }, then: ['At six you ask. She says yes at a volume that wakes the whole corridor.'], else: ['At six you ask. She says yes at a volume that wakes the whole street.'] },
          ] },
        ] },
        'khan: Same terms as before, mind you. I haven’t gone soft. I’ve only missed you so much I could die!',
        { do: { rstage: { khan: 3 }, flags: { khanLeft: false, khanBack: true }, bond: { khan: 8 }, m: { stress: -8, worth: 2 } } },
      ],
    },

    // ───────────────────────── Hailing the house ─────────────────────────
    {
      // Together, but she didn't come at the hailing (they got together after it, or she came back
      // after leaving). Lüft calls Tokyo; Khan has already decided.
      id: 'luft.khan.bavaria.call', trigger: 'turn', priority: 60,
      when: { all: [{ phase: 'post' }, { hail: 'house' }, { rstage: 'khan', gte: 3 }, { seen: 'luft.post.house' }, { notFlag: 'khanLeft' }, { not: { flag: 'khanFollowed', eq: 'house' } }, APART] },
      title: 'LONG DISTANCE', sub: 'The Institute',
      beats: [{ if: { trait: 'silence' }, then: [
        // Deaf: no telephone. The office fax instead.
        'You can’t use a telephone anymore. The Institute office has a fax machine, and the secretary lets you use it after six if you pay for the paper.',
        'You fax Tokyo one line, because one line is all you can manage. Khan faxes back four pages inside the hour, in her enormous capitals.',
        { if: { flag: 'khanVisits', gte: 1 },
          then: ['~ “ROOM 214 IS UNBEARABLE. MY ROOMMATE FOLDS HER SOCKS. DOES YOUR SISTER MISS ME? SHE DOESN’T MISS ME.”'],
          else: ['~ “IS IT COLD? ARE THEY FEEDING YOU? IS THE BED AS HARD AS YOU SAID? DID YOUR SISTER SMILE? SHE DIDN’T SMILE.”'] },
        '~ “I WROTE TO YOUR AKADEMI TO HAIL IT. THEY SENT ME A FORM IN GERMAN, AND I FILLED IT IN WITH A DICTIONARY AND A GREAT DEAL OF FAITH.”',
        'Page four is in smaller writing, almost a normal size.',
        '~ “I’m frightened of it, a bit. A house that sent you away for being hurt. They’ll look at me like a goat in a church. And I’m loud, cutie. If I’d be one more thing there that hurts you, tell me now.”',
        { prompt: 'The secretary wants her office back.', choice: [
          { text: '“Come.”', do: { flags: { khanBavaria: 'asked' }, bond: { khan: 4 } },
            then: ['You fax back one word.', '~ “JUST COME? NOTHING ABOUT THE GODDESSES?”', 'You fax it again.', '~ “I’VE PACKED!! PARTLY. THE GODDESSES ARE IN A SHOEBOX AND THEY HATE IT.”'] },
          { text: '“I need you here.”', kind: true, req: { meter: 'worth', gte: 40 }, lockText: 'Write “I need you” where the secretary reads it? No way.', do: { flags: { khanBavaria: 'needed' }, bond: { khan: 6 }, m: { worth: 2 } },
            then: ['You write it in the middle of a clean sheet, so there’s nothing else on it.', 'Nothing comes back for twenty minutes. Then one page.', '~ “Well. That settles it with the goddesses, then. I’m framing this.”'] },
          { text: '“Stay in Tokyo. You’d hate it here.”', do: { flags: { khanBavaria: 'stay' }, bond: { khan: -5 }, m: { stress: 6 } },
            then: ['~ “DON’T YOU DARE DECIDE WHAT I’D HATE, YOU NOBLE LITTLE MARTYR. YOU DON’T GET TO SEND ME AWAY FOR MY OWN GOOD. YOUR WHOLE FAMILY DOES THAT.”', '~ “I’M COMING. HATE THAT INSTEAD.”'] },
        ] },
      ], else: [
        'There’s one payphone in the Institute, at the bottom of the east stairs, next to the boot room, so you call her standing where you landed.',
        'You feed it a phone card and dial Tokyo.',
        'khan: (before the first ring has finished) EUREKA!',
        'You get the receiver an inch off your ear just in time, and it still rings in there for a minute.',
        'Two squires coming out of the boot room stop and stare at the receiver.',
        { if: { flag: 'khanVisits', gte: 1 }, then: [
          // She spent the winter here and went home on her return ticket.
          'khan: Room 214 is unbearable. My roommate folds her socks. Does your sister miss me? She doesn’t miss me.',
          'player: She asked the bursar if the guest room was free next winter.',
        ], else: [
          'khan: How is it? Is it cold? Are they feeding you? Is the bed as hard as you said? Did your sister smile? She didn’t smile.',
          'player: She nodded. Once.',
        ] },
        'khan: Oh! High praise! For her, that’s practically screaming!',
        '--',
        'Then she goes quiet, and the card ticks down through it.',
        'khan: I wrote to your Akademi. To hail it. They sent me a form in German, and I filled it in with a dictionary and a great deal of faith.',
        'khan: I’m frightened of it, a bit. All those boots. A house that sent you away for being hurt. They’ll look at me like a goat in a church.',
        'khan: And I’m loud, Eureka. If I’d be one more thing there that hurts you, tell me now.',
        { prompt: 'The card has nine minutes left on it.', choice: [
          { text: '“Come.”', do: { flags: { khanBavaria: 'asked' }, bond: { khan: 4 } },
            then: ['khan: Just “come”? Nothing about the goddesses?', 'player: Come.', 'khan: …I’ve packed. Partly! The goddesses have been in a shoebox since Tuesday.'] },
          { text: '“I need you here.”', kind: true, req: { meter: 'worth', gte: 40 }, lockText: 'Say “I need you” with two squires listening? No way.', do: { flags: { khanBavaria: 'needed' }, bond: { khan: 6 }, m: { worth: 2 } },
            then: ['The line goes so quiet you check the card.', 'khan: Say it again.', 'player: I need you here.', 'khan: (not shouting, for once) Well… That settles it with the goddesses, then. I’m coming on the first plane, duchess.'] },
          { text: '“Stay in Tokyo. You’d hate it here.”', do: { flags: { khanBavaria: 'stay' }, bond: { khan: -5 }, m: { stress: 6 } },
            then: ['khan: Don’t you dare.', 'khan: Don’t you dare decide what I’d hate, you noble little martyr. You don’t get to send me away for my own good. Your whole family does that.', 'khan: I’m coming. Hate that instead.', 'The card runs out before you can answer.'] },
        ] },
      ] },
        stamp('khanCallAt'),
      ],
    },
    {
      // She hails the Akademi and swears to the house. Fires early in the post-stage if she followed
      // at the hailing, two turns after the call if she didn't, or in winter if she came to visit
      // and you got together while she was here.
      id: 'luft.khan.bavaria.arrival', trigger: 'turn', priority: 55,
      when: { all: [{ phase: 'post' }, { hail: 'house' }, { rstage: 'khan', gte: 3 }, { notFlag: 'khanLeft' }, { seen: 'luft.post.house' }, { any: [
        { flag: 'khanFollowed', eq: 'house' },
        { all: [{ seen: 'luft.khan.bavaria.call' }, since('khanCallAt', 2)] },
        { here: 'khan' },
      ] }] },
      title: 'A GOAT IN A CHURCH', sub: 'The Institute · the training yard',
      beats: [
        { if: { flag: 'khanFollowed', eq: 'house' }, then: [
          'Khan hailed the house the same afternoon you did, at the same desk. The clerk asked her twice to lower her voice, then gave up and stamped it.',
          'She was on your flight, three rows back, with three goddesses in a cardboard box on her knees for eleven hours.',
        ], else: [{ if: { seen: 'luft.khan.bavaria.call' }, then: [
          { if: { month: [11, 12, 1, 2, 3] }, then: ['She arrives in a snowstorm, in a quilted del, the long padded Mongolian coat, and felt boots, carrying three goddesses wrapped in newspaper in a cardboard box.'],
            else: ['She arrives on the afternoon bus from Munich in a quilted del, the long padded Mongolian coat, in this weather, because it’s the best thing she owns. The goddesses are wrapped in newspaper in a cardboard box.'] },
          { if: { flag: 'khanBavaria', eq: 'stay' }, then: ['You told her to stay in Tokyo. She has never once done what she was told.'] },
        ], else: [
          'She doesn’t use her return ticket. She takes it to the Akademi office and asks the clerk to file it.',
        ] }] },
        { if: { flag: 'khanVisits', gte: 1 }, then: [
          'Your sister hears about it at breakfast and doesn’t look up from her plate.',
        ], else: [
          'The squires on the gate don’t know whether to salute her.',
          'Your sister comes down the steps and looks at Khan for a long time, from all hundred and eighty-six centimeters of herself.',
        ] },
        'konig: Loud.',
        'khan: THANK YOU! Thank you so much!',
        'The corner of König’s mouth gives, only a little, and you and Khan will argue for years about whether it was a smile.',
        '--',
        'A runner who hails the house swears its oath in the training yard at dawn, in front of whoever’s awake. At half past four, that’s everyone.',
        'Khan learned the oath off a cassette. She says it in German, phonetically, at a volume that carries to the chapel, and half the yard flinches.',
        { if: { flag: 'knighted' }, then: [
          'A Knight, a runner with a G1 win and the house’s nod, may take one squire to train under her. You’re a Knight. Khan kneels on the stone in front of you, not in front of your sister.',
          'Your stepmother took your oath in this same yard. You find you still know the words for the other side of it.',
          'player: I hold your oath. I answer for you. I’ll send you home whole.',
        ], else: [
          'She swears to the Head of Estate, which is your sister now. Somebody has to stand at Khan’s shoulder and answer for her. Nobody else moves, so you do.',
        ] },
        'Then she finishes the oath and keeps going, in dictionary German: one line each for the First, the Second and the Third Goddess, and one more for you.',
        'khan: And whoever in this house lays a hand on her, I’ll break every bone in it, one a day, and pray over each!',
        'Half the yard turns to look at your sister. She doesn’t blink.',
        'An elder with a cane says, quite clearly, that the girl is a heathen.',
        'khan: (beaming) Thank you, grandmother!',
        'Nobody laughs. Your sister writes Khan’s name in the house register herself, the big book you were struck out of once, right under yours.',
        'By the house’s old reckoning, a runner who crosses the world to swear herself to you is honor on your name, whatever the elders think of her.',
        '--',
        'That night she lines the goddesses up on the windowsill of your narrow room over the yard and lights the incense. The bursar put her in with you, because nobody else would have her.',
        'At lights out the squires go clattering past in the corridor in their steel-soled boots.',
        { if: { notTrait: 'silence' }, then: ['She hums over them, loud enough to cover the clatter and soft enough not to hurt, until you can’t hear the boots.'] },
        'By breakfast there’s a two-page letter from the elders under your door, mostly about the incense. The last paragraph asks, in very stiff German, that you both keep the noise down after lights out, and it doesn’t mean the humming. Khan laughs till she has to lie on the floor.',
        { do: { flags: { khanFollowed: 'house' }, m: { honor: 10, stress: -8 }, bond: { khan: 6 } } },
      ],
    },
  ],
  castLife: {},
  giftLines: {},
  chatter: {},
  crises: [],
  diary: [],
  voice: [],
  dates: [],
};
