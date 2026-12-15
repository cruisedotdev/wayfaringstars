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
        'There’s a strip of white tape down the middle of Room 214. You put it there after the third time she prayed over your bed with you still in it.',
        'Khan treats it as a border.',
        'khan: (one sock over the line) A diplomatic visit! I come in peace, with a mandarin and seven complaints.',
        { choice: [
          { text: 'Take the mandarin. Hear the complaints.', do: { rivalry: { khan: 3 } },
            then: ['Complaint four is that you sigh in German. Complaint six is that you’re too thin.', 'You eat the mandarin at her, one segment at a time. She counts it as a win.'] },
          { text: 'Move the tape six inches onto her side.', do: { rivalry: { khan: 5 }, stats: { intelligence: 2 } },
            then: ['She doesn’t notice until the morning.', 'khan: ANNEXATION!'] },
          { text: 'Ignore her until she goes back.', do: { rivalry: { khan: 3 }, stats: { willpower: 3 } },
            then: ['She lasts eleven minutes on your side. Then she sits down on the line itself, one leg in each country, and hums at you until lights out.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.thorn.labels', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
      when: { all: [STAGE(1), ROOM214, { notFlag: 'khanDeclined' }, { notFlag: 'khanLeft' }, { notTrait: 'silence' }] },
      title: 'LABELLED', sub: 'Room 214', card: false,
      beats: [
        'Khan has bought a label maker, the old kind where you turn a wheel and squeeze, and every letter goes in with a crack.',
        '!! The label maker cracks through a whole word beside your bed.',
        'Your toothbrush says THE DUCHESS’S TOOTHBRUSH. Your lamp says LAMP OF THE MOST SULLEN WOMAN IN JAPAN.',
        'khan: Now the goddesses will know whose everything is. It saves them time.',
        'Your hand goes to your ear before you can stop it. She sees. The label maker goes in a drawer, and she does your pillow in marker pen instead.',
        { choice: [
          { text: 'Label her.', do: { rivalry: { khan: 5 }, stats: { charisma: 3 } },
            then: ['You write LOUD on a strip of tape and stick it to her forehead. She wears it to dinner, proud as hell.'] },
          { text: 'Peel them all off.', do: { rivalry: { khan: 3 }, stats: { willpower: 2 } },
            then: ['It takes an hour. You miss one, under the desk: THE DUCHESS’S BEST FRIEND (ME).', 'You find it a month later and leave it where it is.'] },
        ] },
      ],
    },

    // ───────────────────────── 1 → 2: you notice when she isn't in the room ─────────────────────────
    {
      id: 'luft.khan.notice.vigil', trigger: 'turn', group: 'khanArc', priority: 25,
      when: { all: [STAGE(1), ROOM214, { bond: 'khan', gte: 45 }, { rivalry: 'khan', gte: 25 }, { notFlag: 'khanDeclined' }, { notFlag: 'khanLeft' }] },
      title: 'THREE NIGHTS', sub: 'Room 214',
      beats: [
        'Khan has gone up Mount Takao for three nights to keep a vigil for the goddesses. She explained it to the whole corridor, twice. Nobody asked.',
        { if: { trait: 'silence' }, then: [
          'You couldn’t have heard her anyway. What you notice the first night is the shelf: no incense, no smoke, nobody kneeling in front of it.',
        ], else: [
          'The first night, Room 214 is silent. You sleep nine hours and wake up feeling like somebody else.',
        ] },
        'The second night you wake at five on the dot and lie there, waiting for the drum.',
        'It’s on its nail.',
        { if: { all: [{ met: 'flora' }, { calYear: { lte: 2003 } }] }, then: [
          'The third night you give up and go out to the greenhouse.',
          'flora: That’s four times you’ve looked at the door.',
          'player: I’m not looking at the door.',
          'flora: She’s back on Thursday, sweetheart.',
          { choice: [
            { text: '“I don’t care when she’s back.”', do: { rivalry: { khan: 3 }, bond: { flora: 2 } },
              then: ['flora: No, of course not.', 'She hands you a watering can. You stay until it gets light.'] },
            { text: '“It’s too quiet.”', do: { bond: { khan: 3, flora: 3 } },
              then: ['flora: There it is.', 'She goes back to her seedlings. She’s smiling, and she’s careful to keep it pointed at them.'] },
          ] },
        ], else: [
          'The third night you sit on the end of her bed, which you have never done, and look at the three goddesses on the shelf.',
          'They look back. They don’t say anything either.',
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
        'She kicks the door open with an armful of pine branches and a paper bag of Takao manjū. It’s ten past six in the morning.',
        { if: { notTrait: 'silence' }, then: [
          '!! The door bangs off the wall, with Khan’s yell right behind it.',
          'It hurts the way it always does. Some idiot part of you sits up in bed glad.',
        ], else: [
          'You don’t hear a word. You feel the door hit the wall through the floor, and some idiot part of you sits up in bed glad.',
        ] },
        'She stops in the middle of the room and sniffs, once.',
        { if: { any: [{ hangover: { gte: 1 } }, { dry: { lt: 1 } }] }, then: [
          'khan: You drank.',
          'player: So?',
          'khan: So nothing. So I’m back.',
          { do: { suspicion: { khan: 1 } }, silent: true },
        ], else: [{ if: KNOWS, then: [
          'khan: You didn’t drink.',
          'player: You can’t smell that.',
          'khan: I can smell everything about you, you dreadful creature. It’s a curse.',
        ], else: [
          'khan: You missed me.',
          'player: I slept for three nights straight.',
          'khan: Liar. You have the face of somebody who lay awake listening for a drum.',
        ] }] },
        'She puts a manjū on your pillow without asking and watches you eat all of it.',
        'khan: What?',
        'player: Nothing.',
        'khan: You were looking at me like I was a train you’d missed.',
        'player: Get out of my light.',
        { do: { bond: { khan: 4 }, rivalry: { khan: 2 } } },
      ],
    },
    {
      id: 'luft.khan.notice.speak', trigger: 'turn', group: 'khanArc', priority: 24, chance: 0.4,
      when: { all: [STAGE(1), ROOM214, { seen: 'luft.khan.notice.back' }, since('khanVigilAt', 3), { bond: 'khan', gte: 50 }, { rivalry: 'khan', gte: 28 }, { notFlag: 'khanDeclined' }, { notFlag: 'khanLeft' }] },
      title: 'FIRST WORD', sub: 'Room 214 · late',
      beats: [
        'Khan has lost her voice. The nurse said three days of no talking, and Khan took it like a death sentence.',
        'She’s been writing everything on a notepad in enormous capitals. Tonight she isn’t even doing that. She’s sitting on her bed with a scarf round her throat, looking at the wall.',
        'You’ve read the same page of the racing form four times.',
        'You’re waiting for her to start on your posture, you realise. She can’t.',
        { prompt: 'The room is very quiet.', choice: [
          { text: '“Does it hurt?”', do: { bond: { khan: 3 } },
            then: [
              'She stares at you. Then she grabs the notepad.',
              '~ “YOU STARTED A CONVERSATION.”',
              'player: I asked a question.',
              '~ “WITH ME. ON PURPOSE. OUT LOUD.”',
              'She underlines OUT LOUD three times, hard enough to go through the paper.',
            ] },
          { text: 'Read her the racing form.', do: { bond: { khan: 3 } },
            then: [
              'You read her Sunday’s entries, every one, with the weights. It’s the most you’ve said to her in one go since you got here.',
              'She listens with her eyes shut. When you stop, she holds up the notepad.',
              '~ “AGAIN. SLOWER. DO THE VOICES.”',
            ] },
          { text: 'Throw the racing form at her.', do: { rivalry: { khan: 3 } },
            then: [
              'It hits her shoulder. She looks round, delighted, and writes for a long time.',
              '~ “YOU MISS ME TALKING.”',
              'player: I miss you shutting up on purpose.',
              'She crosses something out and holds the pad up again.',
              '~ “SAME THING.”',
            ] },
        ] },
        'Her voice comes back on Thursday. The first thing she uses it for is laughing at something you said on Tuesday.',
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
        'It’s lighter than you expected. There’s a dark patch in the middle of the skin, worn there by years of the same hand.',
        { choice: [
          { text: 'Hit it once.', then: [
            { if: { trait: 'silence' }, then: ['You feel it in your palm and your breastbone. That’s all you get now.'], else: ['!! The prayer drum booms under your palm.', 'It goes through your skull the way it always did.'] },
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
        'Khan reads you the evening scripture, the way she does every evening whether you want it or not. Tonight it’s at about a third of her usual volume, and she checks your face after every verse.',
        'player: What are you doing?',
        'khan: Calibrating. Is this acceptable to Her Grace’s magnificent, ridiculous ears? I can go lower. I practised on the goddesses all afternoon.',
        { choice: [
          { text: '“That’s fine. That’s good.”', kind: true, do: { bond: { khan: 3 } },
            then: ['khan: Good.', 'She reads the rest at exactly that volume. You’re asleep before the second goddess has finished with the first.'] },
          { text: '“Louder. I can’t hear the heresy.”', do: { rivalry: { khan: 4 } },
            then: ['She grins and gives you the next verse right in your face.', 'khan: AND THE SECOND GODDESS SAID: NO!', '!! Khan bellows the verse into your face.', 'Then she drops back to a murmur, very pleased with herself.'] },
        ] },
      ],
    },
    {
      id: 'luft.khan.sth.needle', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
      when: { all: [STAGE(2), ROOM214, { notFlag: 'khanDeclined' }] },
      title: 'THREAD', sub: 'Room 214', card: false,
      beats: [
        'Khan is sewing a new tassel onto the strap of her drum, squinting at the needle under the desk lamp.',
        'khan: Come here. You have the eyes of a hawk and the personality of a slightly smaller hawk. Thread this.',
        { if: { withdrawal: { gte: 1 } }, then: [
          'You take the needle. Your hands won’t hold still, and the thread goes everywhere except the eye.',
          'She watches your hands for a second. Then she takes the needle back, threads it first go, and starts telling you about yaks.',
          'She talks about yaks for forty minutes. You don’t think she knows anything about yaks.',
          { do: { bond: { khan: 3 }, m: { stress: -3 } } },
        ], else: [
          'It goes through first time.',
          'khan: Show-off.',
          { choice: [
            { text: 'Stay and hold the drum steady for her.', do: { bond: { khan: 3 } },
              then: ['It takes her an hour to sew on one tassel. You’ve seen her do a button in thirty seconds.'] },
            { text: 'Go back to your side of the room.', do: { rivalry: { khan: 3 } },
              then: ['khan: Coward.', 'player: Thief of my evening.', 'khan: Ooh. Good one. Write that down for me.'] },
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
          { if: { phase: 'program' }, then: ['Dormitory D is on the far side of the track. You carry her drum over in both arms, like something that might spill.'],
            else: [{ if: { hail: 'house' }, then: ['You carry her drum down the east corridor to the guest room in both arms, like something that might spill.'],
              else: ['You take two trains to where she lives now, with her drum in both arms like something that might spill.'] }] },
          'She opens the door in her pyjamas. The goddesses are on a shelf behind her, with no incense lit.',
          'khan: You told me to go.',
          'player: You left this.',
          'khan: I left it so you’d have something to throw out of a window.',
          'player: I didn’t.',
          'player: I don’t hate you. I tried. You were very good at it.',
          'She takes the drum. Then she takes your sleeve and pulls you in through the door by it.',
          { if: { phase: 'program' }, then: ['khan: The transfer office is going to hate us.'] },
          { if: { phase: 'program' }, then: ['She moves back into Room 214 that weekend. The transfer office does hate you both.'],
            else: [{ if: { hail: 'house' }, then: ['khan: The bursar, I mean. The bursar is going to hate us.', 'She moves into your room that weekend. He does.'],
              else: ['khan: Your landlord, I mean. Your landlord is going to hate us.', 'She moves in that weekend. He does.'] }] },
          { do: { flags: { khanMovedBack: true } }, silent: true },
        ], else: [{ if: APART, then: [
          // She's in Tokyo; you're in Bavaria.
          'You call Tokyo from the payphone at the bottom of the east stairs, at an hour when every squire in the Institute is asleep.',
          'khan: (on the first ring) What’s wrong? Who died? Is it your sister?',
          'player: Nobody died.',
          'player: I don’t hate you. I tried, the whole time. It didn’t take.',
          'The line hisses all the way from Tokyo.',
          'khan: You called Japan from Bavaria in the middle of the night to tell me that?',
          'player: Yes.',
          'khan: (very quietly) That’s never happened before.',
          'khan: For the record, you’re the best thing that ever happened to me. And I have met the goddesses.',
          { choice: [
            { text: 'Believe her.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'People say things long distance. It’s the line hiss.', do: { m: { worth: 3 } },
              then: ['player: Okay.', 'khan: Okay? I give you the goddesses and you give me “okay”?', 'player: Okay.'] },
            { text: '“You haven’t met many people.”', do: { m: { worth: -1 } },
              then: ['khan: I’ve met thousands. I’m wonderful at parties. Put more money in the phone.'] },
          ] },
          'The card runs out in the middle of whatever she says next. You stand at the bottom of the east stairs for a long time afterwards, and for once you don’t count them.',
        ], else: [
          { if: ROOM214, then: [
            'Lights out was an hour ago. Neither of you is asleep.',
            { if: { trait: 'silence' }, then: ['You can’t hear her in the dark, so you switch the desk lamp on. She blinks at you and sits up.'] },
          ], else: [
            'You’re on the floor of her room with your backs against the bed, not watching her television.',
          ] },
          'player: Khan.',
          'khan: Mm.',
          'player: I don’t hate you.',
          'khan: Yes you do.',
          'player: I don’t. I tried.',
          { if: { flag: 'khanRejected' }, then: ['khan: I told you on the roof to hate me properly first.', 'player: I did. It didn’t take.'] },
          { if: ROOM214, then: ['She sits up so fast the bed frame hits the wall.'], else: ['She turns round so fast she knocks her tea over, and leaves it.'] },
          'khan: Take it back. You have races. You have a sister to beat. I have been the most unbearable woman in Tokyo for you, I have been magnificent, and now you tell me it didn’t work?',
          'player: It worked. I’m faster. I just don’t hate you.',
          'She doesn’t say anything for a long time. For her, about six seconds.',
          'khan: (very quietly) That’s never happened before.',
          { prompt: 'She’s waiting for you to take it back.', choice: [
            { text: 'Go to her.', then: [
              { if: { all: [ROOM214, { seen: 'luft.khan.thorn.line' }] }, then: ['You cross the tape. It’s two steps.'] },
              'She meets you halfway. She has both hands on your face before you’ve decided what to do with yours.',
              'It isn’t a good first kiss. Her nose is cold, and she laughs halfway through it.',
            ] },
            { text: '“Say something, then.”', then: [
              'khan: I don’t have anything. I had adjectives. I had so many adjectives.',
              'player: Use one.',
              'khan: ...Mine.',
              'player: That’s a pronoun.',
              'khan: Don’t you DARE correct me right now.',
              'She kisses you, mostly to shut you up.',
            ] },
          ] },
          'khan: For the record, you’re the best thing that has ever happened in this room. And this room has had the goddesses in it.',
          { choice: [
            { text: 'Believe her.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'People say that. They don’t mean it.', do: { m: { worth: 3 } },
              then: ['player: Okay.', 'khan: Okay? I give you the goddesses and you give me “okay”?', 'player: Okay.', 'She takes it.'] },
            { text: '“You haven’t met many people.”', do: { m: { worth: -1 } },
              then: ['khan: I’ve met thousands. I’m wonderful at parties.', 'She doesn’t let go of your hand.'] },
          ] },
          { if: ROOM214, then: [
            { if: { notTrait: 'silence' }, then: ['At five the next morning the drum doesn’t go. Half asleep, you hear her hum the dawn prayer under her breath, so low it hardly counts as sound.'],
              else: ['At five the next morning she kneels at the shelf with the drum in her lap and doesn’t hit it. She mouths the dawn prayer instead, slowly, facing your bed.'] },
          ], else: [
            'In the morning she mails you a single heart. No capitals, no emoji. A minute later she sends forty more.',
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
          'khan: Don’t.',
          'khan: Ask me when you’ve been dry long enough that I believe it. Not before.',
          { do: { rivalry: { khan: 3 }, m: { stress: 5 } } },
        ], else: [{ if: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] }, then: [
          // She moved out after “Then go.”
          { if: { phase: 'program' }, then: ['You walk over to Dormitory D and knock. She talks to you through the door without opening it.'],
            else: ['You go round to her door and knock. She talks to you through it without opening it.'] },
          'khan: You told me to go, so I went. I did it properly.',
          'khan: Come back when you mean this more than you meant that.',
          { do: { rivalry: { khan: 3 }, m: { stress: 4 } } },
        ], else: [{ if: STAGE(1), then: [
          { random: [
            [
              'You start to say it. You get as far as “Khan, I...”',
              'khan: You WHAT? You worship the goddesses at last? You want my drum? You’ve finally noticed my perfect posture?',
              'player: Forget it.',
              'khan: Never! I’m writing it down. “Khan, I.” I’ll treasure it forever.',
              'She writes it on the back of her hand in marker and shows it to people all week.',
              { do: { rivalry: { khan: 3 }, m: { stress: 3 } } },
            ],
            [
              'You tell her. It comes out about four words long, and badly.',
              'She stares at you, then laughs right in your face.',
              'khan: HA!',
              'khan: Oh, that’s low. You’re trying to rattle me before the weekend? I’m impressed. I’m genuinely impressed, you vicious little thing.',
              'player: I wasn’t...',
              'khan: You were. Do it on the track.',
              'You run so angry the next morning that you can’t feel your feet.',
              { do: { rivalry: { khan: 5 }, stats: { speed: 3 }, m: { stress: 4 } } },
            ],
          ] },
        ], else: [
          { if: APART, then: ['On the line from Tokyo she goes quiet, which means she’s about to be kind. You hate it already.'],
            else: ['She folds her hands in her lap, which is how she sits when she’s about to be kind. You hate it already.'] },
          { if: { flag: 'khanRejected' }, then: ['khan: You asked me on the roof, too. I remember everything you say. It’s a terrible habit.'] },
          // The hint names whatever is short (core.js ROMANCES.khan.ready): rivalry, then bond, then time.
          { if: { rivalry: 'khan', lt: 35 }, then: [
            'khan: You don’t fight me enough yet. You let me have the window and the last mandarin.',
            'khan: Fight me for the window first. Win it. Then ask me again.',
          ], else: [{ if: { bond: 'khan', lt: 60 }, then: [
            'khan: You don’t know me yet, cutie. You know the drum and the shouting.',
            'khan: You have races left, and you need me to be the worst thing in this building. If you go soft on me now, I can’t...',
            'She stops. You’ve never heard her not finish a sentence.',
            'khan: Not yet. Ask me again. I mean that part.',
          ], else: [
            { if: { careerYear: 1 }, then: [
              'khan: You’ve known me less than a year, you impatient creature. My grandmother made my grandfather wait six before she let him near her stove.',
              'khan: Ask me in our final year. Ask me properly then, and I’ll answer you properly.',
            ], else: [
              'khan: Not this year, cutie. Look how fast you’ve got, hating me. I want one more season of it.',
              'khan: Wait until January. My grandmother made my grandfather wait six years, so you’re getting off lightly.',
              'khan: Then ask me properly.',
            ] },
            'She goes back to her scripture. She reads the same verse three times.',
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
        'Strips of it are taped to the window, the wardrobe, the insides of your boots. Each one has your name on it in red pen, with an insult underneath.',
        'khan: One hundred and eight names for the most ungrateful runner in Tokyo! I’ll read you every one, every night, until you win something big enough to shut me up.',
        'She clears her throat.',
        'khan: The First Name. Eureka the Damp, Who Apologises With Her Feet.',
        'khan: The Second Name. Eureka the Grey, Who Eats Rice One Grain at a Time Like a Sick Pigeon.',
        'You laugh.',
        'It surprises you as much as her. You don’t think you’ve laughed since Bavaria.',
        'khan: What was that?',
        'player: You spelled my name wrong on the wardrobe.',
        'She checks. She did.',
        'khan: You’re supposed to be FURIOUS. The girl before you threw a chair at me for the Second Name.',
        { prompt: 'She’s standing in a hundred and eight insults, and she looks lost.', choice: [
          { text: 'Help her take them down.', do: { bond: { khan: 5 } },
            then: ['It takes an hour. She doesn’t read a single one aloud.', 'At the end she holds the whole stack against her chest as if she isn’t sure whose it is.'] },
          { text: 'Keep the Fifty-Third. It’s a good one.', do: { bond: { khan: 3 }, rivalry: { khan: 2 } },
            then: ['The Fifty-Third Name is Eureka the Unbearable, Who Is Right About the Stars. You fold it into your racing wallet.', 'She sees you do it. She’s quiet for the rest of the evening.'] },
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
        'The radiator knocks hard enough to shake the shelf, and something drops from behind the goddesses: a cheap school notebook with a rubber band round it.',
        'You mean to put it back. It’s already open when you pick it up.',
        'Five pages are used. Each one has a name at the top in her enormous capitals.',
        '~ Page one. A name you know from the racing papers, and under it, in red: YŪSHUN HIMBA. Then: Stopped speaking to me the next morning.',
        '~ Page two. A sprinter. TAKAMATSUNOMIYA KINEN. Stopped speaking to me at the party.',
        '~ Page three. No race. Retired. She hated me the most and it wasn’t enough.',
        '~ Page four. TENNŌ SHŌ (AUTUMN). Wrote to tell me I was the worst year of her life. Good.',
        '~ Page five is yours. EUREKA LÜFT. Under it: She will hate me by... and a date, crossed out. Another date, crossed out. Six of them.',
        '~ At the bottom, in newer ink: She won’t.',
        '--',
        'The door opens behind you.',
        'khan: Ah.',
        { prompt: 'She’s seen what you’re holding.', choice: [
          { text: 'Put it back and say nothing.', do: { bond: { khan: 3 } },
            then: ['She waits until you’ve sat down. Then she puts the rubber band back on and slides it behind the goddesses where it was.', 'khan: Thank you.', 'She doesn’t drum the next morning.'] },
          { text: '“Who were they?”', do: { bond: { khan: 4 }, stats: { intelligence: 2 } },
            then: ['khan: Girls who are faster now.', 'player: And they all...', 'khan: Every one. That’s how you know it worked.', 'She takes the notebook out of your hands, very gently.', 'khan: It isn’t working on you. I don’t know why.'] },
          { text: 'Write something under the last line.', do: { bond: { khan: 5 } },
            then: ['You borrow her red pen. Under She won’t, you write: Correct.', 'She reads it over your shoulder. Then she reads it again.', 'khan: That’s my pen.'] },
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
          'At three in the morning you wake because Khan is talking, fast and low, in two languages. Neither of them is for you.',
          'She’s kneeling at the shelf with her forehead almost on the boards, rocking.',
        ] },
        'The incense has burned down to the stubs. She’s been there for hours.',
        'khan: (not to you) No. That isn’t fair. Make them say it properly.',
        'khan: Eejee. Eejee, please. If she doesn’t hate me, what am I for?',
        { if: { seen: 'luft.khan.eejee' }, then: ['You’ve seen her like this once before. You know not to touch her.'], else: ['You’ve never seen her like this.'] },
        'player: Khan.',
        'She turns her head. Her eyes are open, and she isn’t all the way behind them.',
        'khan: They say I never made anybody fast. They say the girls were fast already, and all I ever did was make myself easy to leave.',
        'khan: They say it like it’s good news.',
        { prompt: 'She’s still kneeling.', choice: [
          { text: 'Kneel down next to her.', do: { bond: { khan: 5 } },
            then: ['The boards are freezing. Your knees hate it immediately.', 'She leans on you all at once, heavier than you expected.'] },
          { text: '“Tell Eejee to go to hell.”', do: { bond: { khan: 3 }, rivalry: { khan: 2 } },
            then: ['She blinks. Some of her comes back into her face.', 'khan: (a wet laugh) Oh, they love it when you say that.'] },
          { text: '“Then stop being easy to leave.”', do: { bond: { khan: 6 } },
            then: ['khan: How?', 'player: Don’t go anywhere.', 'It sounds stupid out loud. She looks at you like it’s scripture.'] },
        ] },
        'khan: You were never the job, Eureka. You’re the first one I wanted to keep.',
        { choice: [
          { text: 'Let it be true.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'Kept. You. Don’t be stupid.', do: { m: { worth: 3 } },
            then: ['You don’t argue with her. Your jaw aches from not arguing.', 'khan: Good. Eejee says good.', 'player: Eejee left ten minutes ago.', 'khan: Then I say good.'] },
          { text: 'Tell her she could do better.', do: { m: { worth: -1 } },
            then: ['khan: I could do LOUDER. I couldn’t do better. Don’t argue with me at three in the morning, I have the goddesses on my side.'] },
        ] },
        'You get her back into bed at four. She falls asleep holding your sleeve.',
        { do: { m: { energy: -6, stress: 3 } } },
        stamp('khanFrenzyAt'),
      ],
    },
    {
      id: 'luft.khan.method.track', trigger: 'turn', group: 'khanArc', priority: 21, chance: 0.5,
      when: { all: [{ rstage: 'khan', gte: 3 }, { seen: 'luft.khan.method.frenzy' }, since('khanFrenzyAt', 4), { notFlag: 'khanLeft' }, { not: APART }] },
      title: 'SCRIPTURE AT 400 METRES (AGAIN)', sub: 'The training track',
      beats: [
        'Khan falls in beside you on the back straight with a magazine rolled into a megaphone.',
        { if: { seen: 'luft.khan.track' }, then: ['You know this one. You brace for the crows.'],
          else: ['You’ve heard about this from the girls she ran it on. You brace for something about crows.'] },
        { if: ROOM214, then: ['khan: AND THE THIRD GODDESS LOOKED DOWN ON EUREKA LÜFT OF ROOM 214, AND SHE SAID: LOOK AT HER GO!'],
          else: [{ if: { hail: 'house' }, then: ['khan: AND THE THIRD GODDESS LOOKED DOWN ON EUREKA LÜFT OF KÖNIGSSTÄTTEN, AND SHE SAID: LOOK AT HER GO!'],
            else: ['khan: AND THE THIRD GODDESS LOOKED DOWN ON EUREKA LÜFT OF FUCHU, AND SHE SAID: LOOK AT HER GO!'] }] },
        'khan: AND THE SECOND GODDESS SAID: SHE ATE A WHOLE BREAKFAST TODAY. I SAW IT!',
        'khan: AND THE FIRST GODDESS SAID: SHE IS RIGHT ABOUT THE STARS. SHE IS ALWAYS RIGHT ABOUT THE STARS!',
        'You put three lengths into her anyway.',
        { if: { seen: 'luft.khan.track' }, then: ['You check the split at the post. It’s the same as the day she screamed about crows, to the tenth.'],
          else: ['You check the split at the post. It’s the same as last spring, when she screamed at you every morning, to the tenth.'] },
        'khan: (gasping, at the rail) Well?',
        'player: Same time.',
        'She sits down on the grass, hard.',
        'khan: Then it was never the hate.',
        'khan: Four girls, and it was never the hate. That is extremely inconvenient for the theology.',
        { choice: [
          { text: '“So what are you going to do now?”', then: [
            'khan: Shout the other way round, I suppose. I’m very good at shouting.',
            'khan: I’ll be insufferable about how wonderful you are, in public, at length. You’ll hate that much more.',
            'player: I will.',
            'khan: Excellent. Something still works.',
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
        'For a week Khan has been writing letters at her desk with her arm curled round the paper, like a kid in an exam.',
        { if: { seen: 'luft.khan.method.ledger' }, then: ['Four envelopes. Four addresses, copied out of the notebook from behind the goddesses.'], else: ['Four envelopes, four addresses. She won’t let you see the names.'] },
        'khan: I’m apologising. Don’t look at me. It’s disgusting.',
        '--',
        'Three of them don’t write back.',
        'The fourth reply comes in a plain white envelope. She reads it on her bed. Then she reads it to you, at a normal speaking volume, all the way through.',
        '~ “You were the worst year of my life. I won the Tennō Shō because I wanted to get as far away from you as a person can get on grass.”',
        '~ “I don’t know if I forgive you. I’m writing back, so maybe.”',
        '~ “Whoever she is, don’t do it to her.”',
        'Khan folds the letter in half, and in half again, and doesn’t make a sound.',
        'You’ve heard her cry at films, and once over a dead pigeon, loud enough to bring the dorm mother. This time there’s nothing.',
        { prompt: 'She’s sitting very still.', choice: [
          { text: 'Sit with her until she can talk.', do: { bond: { khan: 5 } },
            then: ['It takes most of an hour. You hold her hand and keep your mouth shut, which is the one thing in this room you’ve always been better at than her.'] },
          { text: '“She wrote back. That’s one.”', do: { bond: { khan: 4 } },
            then: ['khan: One out of four is a terrible score for a prophet.', 'player: It’s a good score for a person.'] },
        ] },
        'khan: I won’t do it to you. I couldn’t now if I tried. I did try.',
        'khan: So I stay. That’s the new method. I stay and I’m loud about it, and you win anyway.',
        { do: { rstage: { khan: 4 }, m: { worth: 2, stress: -6 } } },
      ],
    },
    {
      // A relapse she stuck through: she has tied a knot for every dry night since.
      id: 'luft.khan.steady.knots', trigger: 'turn', group: 'khanArc', priority: 23,
      when: { all: [STAGE(3), { flag: 'khanSawRelapse', gte: 1 }, { dry: { gte: 6 } }, { notFlag: 'khanLeft' }, { not: APART }] },
      title: 'KNOTS', sub: 'The drum',
      beats: [
        'There’s a red cord tied to the strap of Khan’s drum. You noticed it weeks ago and didn’t ask.',
        'Tonight it hangs down past the shelf. While she’s in the shower you count the knots.',
        'You lose count somewhere in the eighties and start again.',
        'khan: (from the door, towel on her head) One for every night. Since the last time.',
        'player: You never said.',
        'khan: If I said, it would be about me. They’re yours. I only tie them.',
        { choice: [
          { text: '“What happens if I drink?”', then: [
            { if: { flag: 'khanUltimatum' }, then: [
              'khan: You know what happens. I haven’t changed my mind.',
              'khan: I’m hoping I never find out whether I meant it.',
            ], else: [
              'khan: I start a new cord.',
              'player: That’s it?',
              'khan: I’ll be furious, at a volume they’ll hear in Ulaanbaatar. Then I start a new cord.',
            ] },
          ] },
          { text: 'Tie tonight’s knot yourself.', do: { m: { worth: 2 } }, then: [
            'Your fingers are clumsy with it. She doesn’t help. She watches you pull it tight.',
            'khan: That one’s crooked, my prickly duchess. It’s my favourite.',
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
            'khan: I asked to move out this afternoon. Every room in every dormitory is full.',
            'khan: So I’m staying in this room. I’m not staying with you.',
          ], else: [
            'Her bag is packed by the door. The goddesses are in it, wrapped in newspaper.',
            'khan: I’m not staying here tonight. Or after.',
          ] },
          'khan: I said it at a normal volume so you’d know I meant it.',
          { choice: [
            { text: '“Please.”', then: ['khan: No.', 'khan: Ask me when you’ve been dry long enough that I believe it. Not before.'] },
            { text: 'Say nothing.', then: ['You don’t trust what would come out, so nothing does.'] },
          ] },
          '--',
          { if: ROOM214, then: [
            { if: { notTrait: 'silence' }, then: ['At five the next morning, for the first time in months, she drums.', '!! She hits the drum two metres from your pillow.'],
              else: ['At five the next morning she kneels at the shelf with her back to you and prays with her hands, and she doesn’t turn round.'] },
          ], else: [
            'The next morning there’s no mail from her. There’s been one every morning since you got together, even the mornings she was two metres away.',
          ] },
          { do: { rstage: { khan: '=1' }, flags: { khanLeft: true }, bond: { khan: -15 }, m: { stress: 15, worth: -3, fracture: 10 } } },
        ], else: [{ if: { flag: 'khanSawRelapse', gte: 2 }, then: [
          // Third time and on: tired.
          'She doesn’t shout this time, and she doesn’t go quiet either. She just looks tired.',
          'khan: I’m going to bed.',
          'player: Khan...',
          'khan: I love you. I’m going to bed.',
          'She switches the light off with you still standing in the doorway.',
          { do: { bond: { khan: -8 }, m: { stress: 10, worth: -3 }, linger: { stress: 2, turns: 3, label: 'The light going off' } } },
        ], else: [{ if: { flag: 'khanSawRelapse', eq: 1 }, then: [
          // Second time: loud.
          'This time she shouts.',
          'khan: HOW MANY TIMES, EUREKA?',
          { if: LOUD, then: ['!! Khan shouts it straight at you.', 'It hits you like the gate. She sees it land, and her hand goes over her own mouth.'],
            else: ['You don’t hear it. You see all of it in her face, and then her hand goes over her own mouth.'] },
          'khan: (quieter, shaking) How many times?',
          'player: I don’t know.',
          'khan: I do. Twice. I counted both.',
          'khan: The goddesses gave me a voice that carries across a steppe, and I can’t make it carry four feet to you.',
          { choice: [
            { text: '“I’m sorry.”', kind: true, do: { bond: { khan: 2 } },
              then: ['khan: I know you are. That’s the worst part. You’re always sorry.'] },
            { text: '“Then stop trying.”', do: { bond: { khan: -6 }, rivalry: { khan: 4 } },
              then: ['She looks at you as if you’d hit her.', 'khan: No.', 'She sleeps with her back to you. In the morning, she drums.'] },
          ] },
          { do: { bond: { khan: -6 }, m: { stress: 10, worth: -2 } } },
        ], else: [
          // First time: hurt, and quiet.
          'You don’t tell her. You don’t have to.',
          'She’s sitting on the end of your bed with the light off, the way you sit when the room is too loud.',
          'khan: I could smell it from the stairs.',
          'You’ve been braced for shouting since the second can. She doesn’t shout.',
          { if: KNOWS, then: ['khan: How long were you dry? I counted. I want to know if you counted.'],
            else: ['khan: How long has this been going on? How long, and how did I not see it?'] },
          { prompt: 'She’s waiting.', choice: [
            { text: '“It was one drink.”', do: { lied: 'khan', bond: { khan: -3 } },
              then: ['khan: Don’t. Lie to the house, lie to Hisame. Not to me.'] },
            { text: '“I counted.”', do: { bond: { khan: 2 } },
              then: [{ if: KNOWS, then: ['player: Every day.', 'khan: So did I.'],
                else: ['player: I’d stopped. I was counting the days. Every one.', 'khan: Then tomorrow we start again from one. Both of us.'] },
              'She holds out her hand. You take it, and she holds on with both of hers.'] },
            { text: 'Say nothing.', then: ['You stand in the dark with your coat on.', 'khan: Okay.', 'She gets up and fills the kettle so her hands have something to do. You both watch it boil.'] },
          ] },
          'khan: I’m not leaving. I want that on the record. I’m angry, and I’m not leaving.',
          { choice: [
            { text: 'Take her word for it.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'There’s a catch. There’s always a catch.', do: { m: { worth: 2 } },
              then: ['You sit down next to her. She puts her head on your shoulder and stays angry there for an hour.'] },
            { text: '“You should.”', do: { m: { worth: -2 } },
              then: ['khan: Shut up. I decide what I should. Some of us have goddesses.'] },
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
        'khan: I sat in that hospital chair for two days. The nurse told me off three times. I counted the drips going into your arm.',
        { if: { seen: 'luft.khan.confession' }, then: ['She says it at a normal speaking volume. You’ve heard her do that once before, with a box in her arms.'],
          else: ['She says it at a normal speaking volume. You’ve never heard her do that. It’s worse than shouting.'] },
        'khan: Once more and I go. Not out of the room. Out of this.',
        'khan: You keep finding the edge in the dark. I’m telling you where it is.',
        { choice: [
          { text: '“Okay.”', then: ['khan: Okay.', 'She stays sitting there until you fall asleep.'] },
          { text: '“That’s not fair.”', then: ['khan: No. Neither was the chair.'] },
          { text: 'Tell her you’ll make it.', req: { meter: 'worth', gte: 30 }, lockText: 'You’ve promised before. Remember how that went?', do: { m: { worth: 2 } },
            then: ['player: I’ll make it.', 'khan: Good. I’ll hold you to it. Loudly.'] },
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
          'She knows you’re awake. She doesn’t turn round.',
        ], else: [{ if: { all: [{ hail: 'house' }, { not: { flag: 'khanFollowed', eq: 'house' } }] }, then: [
          // Her winter visit: she's been down the corridor in the guest room the whole time.
          'At five in the morning somebody knocks on your door, very softly, which means it can’t be her.',
          'It’s her, from the guest room at the end of the east corridor, in her coat over her pyjamas. The drum is under her arm, and her palm is flat on the skin. She’s humming the dawn prayer under her breath.',
        ], else: [{ if: { hail: 'house' }, then: [
          'At five in the morning somebody knocks on your door, very softly, which means it can’t be her.',
          'It’s her, off the night bus from Munich with her bag still in her hand. The drum is under her arm, and her palm is flat on the skin. She’s humming the dawn prayer under her breath.',
          'The squire on the gate let her in. Nobody ever finds out whose decision that was.',
        ], else: [
          'At five in the morning somebody knocks on your door, very softly, which means it can’t be her.',
          'It’s her. She’s on the step with the drum under her arm and her palm flat on the skin, humming the dawn prayer under her breath.',
        ] }] }] },
        'khan: Four months. I counted. I didn’t want to, and I couldn’t stop.',
        { choice: [
          { text: 'Kneel down next to her.', if: ROOM214, then: [
            'You kneel on the cold boards. She keeps humming. Somewhere around the second goddess she takes your hand and puts it flat on the drum, next to hers.',
          ] },
          { text: 'Let her in.', if: { not: ROOM214 }, then: [
            'She kneels by your window and keeps humming. Somewhere around the second goddess she takes your hand and puts it flat on the drum, next to hers.',
          ] },
          { text: '“Is this you coming back?”', then: [
            'khan: This is me humming. Ask me again at six.',
            { if: { any: [ROOM214, { hail: 'house' }] }, then: ['At six you ask. She says yes at a volume that wakes the whole corridor.'], else: ['At six you ask. She says yes at a volume that wakes the whole street.'] },
          ] },
        ] },
        'khan: Same terms as before. I haven’t gone soft.',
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
        'You can’t use a telephone any more. The Institute office has a fax machine, and the secretary lets you use it after six if you pay for the paper.',
        'You fax Tokyo one line, because one line is all you can manage. Khan faxes back four pages inside the hour, in her enormous capitals.',
        { if: { flag: 'khanVisits', gte: 1 },
          then: ['~ “ROOM 214 IS UNBEARABLE. MY ROOMMATE FOLDS HER SOCKS. DOES YOUR SISTER MISS ME? SHE DOESN’T MISS ME.”'],
          else: ['~ “IS IT COLD? ARE THEY FEEDING YOU? DID YOUR SISTER SMILE? SHE DIDN’T SMILE.”'] },
        '~ “I WROTE TO YOUR AKADEMI TO HAIL IT. THEY SENT ME A FORM IN GERMAN, AND I FILLED IT IN WITH A DICTIONARY AND A GREAT DEAL OF FAITH.”',
        'Page four is in smaller writing, almost a normal size.',
        '~ “I’m frightened of it, a bit. A house that sent you away for being hurt. They’ll look at me like a goat in a church. And I’m loud. If I’d be one more thing there that hurts you, tell me now.”',
        { prompt: 'The secretary wants her office back.', choice: [
          { text: '“Come.”', do: { flags: { khanBavaria: 'asked' }, bond: { khan: 4 } },
            then: ['You fax back one word.', '~ “JUST COME? NOTHING ABOUT THE GODDESSES?”', 'You fax it again.', '~ “I’VE PACKED. PARTLY.”'] },
          { text: '“I need you here.”', kind: true, req: { meter: 'worth', gte: 40 }, lockText: 'Need her. In writing. On the house fax. No.', do: { flags: { khanBavaria: 'needed' }, bond: { khan: 6 }, m: { worth: 2 } },
            then: ['You write it in the middle of a clean sheet, so there’s nothing else on it.', 'Nothing comes back for twenty minutes. Then one page.', '~ “Well. That settles it with the goddesses, then.”'] },
          { text: '“Stay in Tokyo. You’d hate it here.”', do: { flags: { khanBavaria: 'stay' }, bond: { khan: -5 }, m: { stress: 6 } },
            then: ['~ “DON’T YOU DARE DECIDE WHAT I’D HATE, YOU NOBLE LITTLE MARTYR. YOU DON’T GET TO SEND ME AWAY FOR MY OWN GOOD. YOUR WHOLE FAMILY DOES THAT.”', '~ “I’M COMING. HATE THAT INSTEAD.”'] },
        ] },
      ], else: [
        'There’s one payphone in the Institute. It’s at the bottom of the east stairs, next to the boot room. Of course it is.',
        'You feed it a phone card and dial Tokyo.',
        'khan: (before the first ring has finished) EUREKA!',
        'Two squires coming out of the boot room stop and stare at the receiver.',
        { if: { flag: 'khanVisits', gte: 1 }, then: [
          // She spent the winter here and went home on her return ticket.
          'khan: Room 214 is unbearable. My roommate folds her socks. Does your sister miss me? She doesn’t miss me.',
          'player: She asked the bursar if the guest room was free next winter.',
        ], else: [
          'khan: How is it? Is it cold? Are they feeding you? Did your sister smile? She didn’t smile.',
          'player: She nodded.',
        ] },
        'khan: Oh, high praise.',
        '--',
        'Then she goes quiet, and the card ticks down through it.',
        'khan: I wrote to your Akademi. To hail it. They sent me a form in German, and I filled it in with a dictionary and a great deal of faith.',
        'khan: I’m frightened of it, a bit. All those boots. A house that sent you away for being hurt. They’ll look at me like a goat in a church.',
        'khan: And I’m loud, Eureka. If I’d be one more thing there that hurts you, tell me now.',
        { prompt: 'The card has nine minutes left on it.', choice: [
          { text: '“Come.”', do: { flags: { khanBavaria: 'asked' }, bond: { khan: 4 } },
            then: ['khan: Just “come”? Nothing about the goddesses?', 'player: Come.', 'khan: ...I’ve packed. Partly.'] },
          { text: '“I need you here.”', kind: true, req: { meter: 'worth', gte: 40 }, lockText: 'Need her. Out loud. On a payphone. No.', do: { flags: { khanBavaria: 'needed' }, bond: { khan: 6 }, m: { worth: 2 } },
            then: ['The line goes so quiet you check the card.', 'khan: Say it again.', 'player: I need you here.', 'khan: (very quietly) Well. That settles it with the goddesses, then.'] },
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
          'Khan hailed the Akademi the same afternoon you did, at the same desk. The clerk asked her twice to lower her voice, then gave up and stamped it.',
          'She was on your flight, three rows back, with three goddesses in a cardboard box on her knees for eleven hours.',
        ], else: [{ if: { seen: 'luft.khan.bavaria.call' }, then: [
          { if: { month: [11, 12, 1, 2, 3] }, then: ['She arrives in a snowstorm, in a quilted del and felt boots, carrying three goddesses wrapped in newspaper in a cardboard box.'],
            else: ['She arrives on the afternoon bus from Munich in a quilted del, in this weather, because it’s the best thing she owns. The goddesses are wrapped in newspaper in a cardboard box.'] },
          { if: { flag: 'khanBavaria', eq: 'stay' }, then: ['You told her to stay in Tokyo. She has never once done what she was told.'] },
        ], else: [
          'She doesn’t use her return ticket. She takes it to the Akademi office and asks the clerk to file it.',
        ] }] },
        { if: { flag: 'khanVisits', gte: 1 }, then: [
          'Your sister hears about it at breakfast and doesn’t look up from her plate.',
        ], else: [
          'The squires on the gate don’t know whether to salute her.',
          'Your sister comes down the steps and looks at Khan for a long time, from a great height.',
        ] },
        'konig: Loud.',
        'khan: THANK YOU!',
        'Something happens at the corner of König’s mouth. The two of you will argue for years about whether it was a smile.',
        '--',
        'A rider who hails the Akademi swears to the house in the training yard at dawn, in front of whoever is awake. At half past four, that’s everyone.',
        'Khan learned the oath off a cassette. She says it in German, phonetically, at a volume that carries to the chapel.',
        { if: { flag: 'knighted' }, then: [
          'A Knight of the house may take one squire. You’re a Knight. She kneels on the stone in front of you, not in front of your sister.',
          'Spießkönig took your oath in this yard. You find you still know the words for the other side of it.',
          'player: I hold your oath. I answer for you. I’ll send you home whole.',
        ], else: [
          'She swears to the Head of Estate. Somebody has to stand at her shoulder and answer for her. Nobody else moves, so you do.',
        ] },
        'Then she finishes the oath and keeps going: one line each for the First, the Second and the Third Goddess.',
        'An elder with a cane says, quite clearly, that the girl is a heathen.',
        'khan: (beaming) Thank you, grandmother!',
        'Nobody laughs. Your sister writes Khan’s name in the register herself, under yours.',
        'The house counts a sword that follows you across the world as honor to your name. The elders don’t have to like the sword.',
        '--',
        'That night she lines the goddesses up on the windowsill of your narrow room over the yard and lights the incense. The bursar put her in with you, because nobody else would have her.',
        'At lights out two hundred steel-soled boots go past in the corridor.',
        { if: { notTrait: 'silence' }, then: ['She hums over them until you can’t hear the boots.'] },
        'By breakfast there’s a letter from the elders under your door. It’s two pages long and mostly about the incense.',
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
