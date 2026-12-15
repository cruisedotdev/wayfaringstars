// Post-stage story: life after the WS Program for each hail, Khan following (or not), the
// Program's legacy at Tracen, König and Venus Paques, and where everyone else went.
// The hail scenes themselves (HOMECOMING, TRACEN BLUE, NO ONE'S, THE RIVERBANK, the crown) are in
// story.js; Khan's oath at the Akademi is luft.khan.bavaria.arrival in ./khan.js.
//
// Where Lüft lives after the Program (money.js has the rent):
//   house   the Institute in Bavaria, a narrow room over the yard. König and Linder are there;
//           Khan too if she followed, or for the winter if they're close (index.js relocation).
//   tracen  Room 214, as an alumna. Hisame and the juniors; Khan is still her roommate.
//   free    one room over a laundromat in Fuchu. Khan pays half if she followed.
//   solo    expelled: the room above Mrs. Kanda's noodle shop in Fuchu. Can start in 2003.
//
// König and Venus Paques (group postKV) run on the world sim: s.lastCastResults holds last turn's
// cast finishes, so these scenes play the turn after the two of them meet in a race (2005 on).
// Venus takes the King George by a neck, König takes the Arc by half a length, and from then on
// König is the stronger by a hair. Venus is thrilled either way and keeps asking to be her student,
// which is exactly what König can't stand: it's the joy she lost herself (kv.triumph, that night).
//
// Flags set here: kvLosses (races Venus finished in front of König), kvLossAt (turn stamp), kvHollow
// (König won before the one that counts and won't count it), konigPlan ('wait' | 'own'),
// konigBeatVenus, kvFaced ('yard' | 'teach' | 'sit', what Lüft said that night), kvAsks (Venus's
// letters after that), kvTeaching (König answered one with a chess problem: kvFaced 'teach' only),
// khanVisitAt (turn stamp) / khanVisits (count) for Khan's winters in Bavaria, kandaTv (Mrs. Kanda
// puts the racing on), trumpetHelp (you told the trumpet man which note), trumpetAt (turn stamp),
// juniorAdvice ('truth' | 'gate' | 'splits'), roomAnswer ('bavaria' | 'duck' | 'yours').

const POST = { phase: 'post' };
const HOUSE = { all: [POST, { hail: 'house' }] };
const TRACEN = { all: [POST, { hail: 'tracen' }] };
const FREE = { all: [POST, { hail: 'free' }] };
const SOLO = { all: [POST, { status: 'solo' }] };
const JAPAN = { all: [POST, { not: { hail: 'house' } }] };
const LOUD = { trait: 'hyperacusis' };
const DEAF = { trait: 'silence' };
const GREY = { trait: 'depressed' };
const NUMB = { trait: 'numb' };
const NOT_LEFT = { notFlag: 'khanLeft' };
// Khan moved with her at the hailing (index.js onHail, or her oath in khan.js) and hasn't left.
const followed = (hail) => ({ all: [{ flag: 'khanFollowed', eq: hail }, NOT_LEFT] });
const KHAN_FLAT = { all: [FREE, followed('free')] };
// After her oath in the yard (khan.js A GOAT IN A CHURCH), so nothing here gets ahead of her arrival.
const KHAN_HOUSE = { all: [HOUSE, followed('house'), { here: 'khan' }, { seen: 'luft.khan.bavaria.arrival' }] };
// Tracen alumnae keep Room 214, and Khan with it (unless she moved out after "Then go.").
const SHARED = { not: { all: [{ flag: 'khanDeclined' }, { notFlag: 'khanMovedBack' }] } };
const KHAN_214 = { all: [TRACEN, { met: 'khan' }, SHARED, NOT_LEFT] };
// Khan's winters in Bavaria: she's here (bond 50+, December to February) but never followed.
const KHAN_WINTER = { all: [HOUSE, { met: 'khan' }, { not: { flag: 'khanFollowed', eq: 'house' } }, { rstage: 'khan', lt: 3 }, { here: 'khan' }] };

// Turns since the post-stage began: graduates start in January 2005, expelled girls a year or two
// earlier (one program review per year).
const postTurns = (ctx) => {
  const s = ctx.game.state;
  return (s.time.year - ctx.game.content.config.startYear - (s.career.reviews?.length || 0)) * 24 + s.time.turn;
};
const postFor = (n) => ({ fn: (ctx) => ctx.game.state.time.phase === 'post' && postTurns(ctx) >= n });
const since = (flag, n) => ({ fn: (ctx) => ctx.game.state.absTurn - (ctx.game.state.flags[flag] ?? -999) >= n });
const within = (flag, n) => ({ fn: (ctx) => ctx.game.state.flags[flag] != null && ctx.game.state.absTurn - ctx.game.state.flags[flag] <= n });
const stamp = (flag) => ({ do: { fn: (ctx) => { ctx.game.state.flags[flag] = ctx.game.state.absTurn; } }, silent: true });

// ───────────────────────── König and Venus Paques ─────────────────────────
// They meet in Europe for the first time in the 2005 King George (cast.js WORLD_SCRIPT: Venus by a
// neck) and again in the Arc (König by half a length). Baden and the Krönungsrennen in between are
// the world sim's; later years come from the auto-schedule, so names and places are always read
// from the result.
const KG = 'king-george-vi-and-queen-elizabeth-stakes';
const ARC = 'prix-de-larc-de-triomphe';
const KV_NAMES = {
  [KG]: 'the King George',
  [ARC]: 'the Arc',
  'grosser-preis-von-baden': 'the Grosser Preis von Baden',
  'konigsstatten-kronungsrennen': 'the Krönungsrennen',
  'japan-cup': 'the Japan Cup',
  'arima-kinen': 'the Arima Kinen',
  'tenno-sho-autumn': 'the autumn Tennō Shō',
  'tenno-sho-spring': 'the spring Tennō Shō',
  'takarazuka-kinen': 'the Takarazuka Kinen',
  'coronation-cup': 'the Coronation Cup',
  'prince-of-waless-stakes': 'the Prince of Wales’s',
  'dubai-world-cup': 'the Dubai World Cup',
  'breeders-cup-classic': 'the Breeders’ Cup Classic',
  'melbourne-cup': 'the Melbourne Cup',
};
// Far races on the satellite channel in Japan, and when (Tokyo time).
const KV_TV = {
  [KG]: 'at ten to midnight',
  [ARC]: 'just after eleven at night',
  'dubai-world-cup': 'at two in the morning',
  'breeders-cup-classic': 'at seven in the morning',
  'melbourne-cup': 'at one in the afternoon',
  'coronation-cup': 'at half past eleven at night',
  'prince-of-waless-stakes': 'at half past eleven at night',
};
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth',
  'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth'];
const ord = (n) => ORD[n - 1] || `${n}th`;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Last turn's race with both of them in it, if there was one.
function kv(ctx) {
  const s = ctx.game.state;
  const rs = s.lastCastResults || [];
  const k = rs.find((r) => r.id === 'konig');
  const v = k && rs.find((r) => r.id === 'venus' && r.raceId === k.raceId);
  if (!v) return null;
  const mine = s.career.races.at(-1);
  const ran = !!mine && mine.raceId === k.raceId && s.absTurn - mine.abs <= 1;
  const race = ctx.game.content.calendar.byId[k.raceId] || {};
  return {
    raceId: k.raceId, name: KV_NAMES[k.raceId] || `the ${k.race}`, grade: k.grade, k: k.place, v: v.place,
    ahead: k.place < v.place, ran, mine: ran ? mine.place : null,
    germany: race.country === 'Germany', japan: !race.intl, course: race.course,
    // The two scripted 2005 finishes, when Lüft wasn't in the race to change them.
    neck: k.raceId === KG && s.time.year === 2005 && !ran && !(k.place < v.place),
    half: k.raceId === ARC && s.time.year === 2005 && !ran && k.place < v.place,
  };
}
// If Lüft won it herself, it's her day, not theirs (story.js has the Venus beats for that).
const kvIs = (test) => ({ fn: (ctx) => { const m = kv(ctx); return !!m && !(m.ran && m.mine === 1) && test(m, ctx.game.state); } });
// The win that counts: the 2005 Arc, or after that any G1 she wins in front of Venus.
const kvCounts = (m, s) => m.ahead && m.k === 1 && m.grade === 'G1' && (m.raceId === ARC || s.time.year >= 2006);
// König's mails after a race: four in the morning from Europe, or that evening from her hotel when
// the race was in Japan.
const kvMail = (m) => (m.japan ? 'That evening your keitai, your flip phone, buzzes. Your sister, from her hotel.' : 'At four in the morning your keitai buzzes on the pillow. Bavaria.');

// Where she watches it from: in the race, at the rail, at a television, or nowhere (null: she gets
// it from the paper or from König's keitai mails).
function kvWatch(ctx, m) {
  const s = ctx.game.state;
  if (m.ran) return [`You were in ${m.name} yourself, ${ord(m.mine)}, close enough to see all of it.`];
  const loud = s.traits.includes('hyperacusis');
  if (s.career.hail === 'house') {
    if (m.germany) return [`The Institute sends two buses of squires to ${m.name}. You watch from the far end of the rail with your hands in your pockets.`];
    if (m.japan) return [`${cap(m.name)} is in Japan, so it’s twenty to eight in the morning here. The squires watch in the common room in their bathrobes. You stand at the back, by the door.`];
    return [`Forty squires, the house’s young trainees, cram around the common-room television for ${m.name}. You stand at the back, by the door.`];
  }
  if (m.japan) {
    if (m.course === 'Tokyo') {
      return [`${cap(m.name)} is at Tokyo Racecourse, twenty minutes’ walk away. You watch from the far end of the rail, where the crowd thins out.`,
        ...(loud ? ['!! The roar at the gates reaches you all the way down the rail.'] : [])];
    }
    return [`${cap(m.name)} is on Sunday afternoon, at ${m.course}. You watch it ${s.career.status === 'solo' ? 'on Mrs. Kanda’s set over the counter' : s.career.hail === 'tracen' ? 'in the Dormitory B common room' : 'on the little television on top of your fridge'}.`,
      ...(loud ? ['You keep the volume at zero, so Itsuki-san and Yuki, the Japan Racing Live commentators, do all their yelling in silence.'] : [])];
  }
  const when = KV_TV[m.raceId];
  if (!when) return null;
  let where;
  if (s.career.status === 'solo') {
    where = s.flags.kandaTv
      ? 'on Mrs. Kanda’s set over the noodle counter downstairs, after closing, with the chairs up on the tables'
      : 'in a rented booth at the all-night manga café by Fuchū station, on a tiny television';
  } else if (s.career.hail === 'tracen') where = 'in the Dormitory B common room';
  else where = 'on the little television on top of your fridge';
  return [
    `${cap(m.name)} is on the satellite racing channel ${when}, Tokyo time. You watch it ${where}.`,
    ...(loud ? ['You keep the sound off.'] : []),
  ];
}

// ═════════════════════════ EVENTS ═════════════════════════

const WS = [
  // ───────────────────────── The Program's legacy ─────────────────────────
  {
    id: 'luft.post.ws.numbers', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [POST, { calYear: { gte: 2005 } }, { month: [3, 4] }, postFor(3)] },
    title: 'FOUR HUNDRED AND TWELVE', sub: 'The Star Exchange Program',
    beats: [
      { if: TRACEN, then: [
        'The Director calls you into her office to show you a graph. She’s drawn it in green felt-tip on the back of a cafeteria menu.',
        'director: Aha! Look at that line, dearie. Look at it go!',
      ] },
      { if: FREE, then: [
        'The Director finds you in the laundromat under your flat at nine at night. You don’t ask how she knew where you live.',
        'She unfolds a cafeteria menu from her coat pocket. There’s a graph on the back in green felt-tip.',
      ] },
      { if: SOLO, then: [
        'The Director sits down next to you at Mrs. Kanda’s noodle counter, downstairs from your room, and orders the miso without looking at the menu. She’s been here before.',
        'She takes a folded cafeteria menu out of her coat. There’s a graph on the back in green felt-tip.',
      ] },
      { if: HOUSE, then: [
        'A letter from Tokyo finds you at the Institute, the house’s school in Bavaria. Inside is a cafeteria menu with a graph on the back in green felt-tip.',
      ] },
      'It’s one green line going up, with no numbers on it, so steep it runs off the top of the menu.',
      { if: HOUSE, then: [
        '~ “Four hundred and twelve applications for the second intake! For twelve seats! In 2001 we had nine, and two of them were the groundsman’s cousins.”',
        '~ “The board has stopped talking about selling the east dormitory. They tell me it was never serious. It was extremely serious, Ms. Germany. They had a man measuring it.”',
        '~ “You twelve did that. Don’t write back and argue. I have a graph.”',
      ], else: [
        'player: Up from what?',
        'director: Applications! Four hundred and twelve for the second intake. For twelve seats! In 2001 we had nine, and two of them were the groundsman’s cousins.',
        'director: The board wanted to sell the east dormitory for a parking lot. Now they tell me it was never serious.',
        'player: Was it?',
        'director: Extremely, dearie! They had a man measuring it. And then you twelve came along.',
        { if: SOLO, then: [
          'player: I didn’t finish.',
          'director: You were in the first intake. Seat seven! A review doesn’t get to take that back.',
        ] },
        'director: That was all of you! The papers wrote about you, and now every girl from here to Reykjavik wants to come and be prodigious in my hallways. Don’t argue with me, Ms. Germany, I can see you winding up to. I have a graph.',
      ] },
      { prompt: 'You want to argue.', choice: [
        { text: 'Let her say it.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'She means the other eleven. Not you.', do: { m: { worth: 2, stress: -4 } },
          then: [{ if: HOUSE, then: ['You fold the menu into the back of your diary, graph side out, and for one evening you let yourself believe you were one of the twelve.'], else: ['player: …Okay.', 'director: Okay! She said okay! Goodness, I’ll take it.'] }] },
        { text: '“That was Man O’ War and my sister. Not me.”', do: { m: { stress: -2 } },
          then: [{ if: HOUSE, then: ['You write back and tell her so. Nine days later her reply says “Nonsense!” next to a little drawing of the flowerbed by the Tracen gate, the one she found you being sick in.'],
            else: ['director: Nonsense! Man O’ War brought the cameras and your sister brought the Germans. You came in off the street at two in the morning with nowhere to go, and you stayed! Girls with nowhere to go read that part too.', 'director: Keep the menu! Put it on your wall.'] }] },
      ] },
      { do: { stats: { charisma: 2 } } },
    ],
  },
  {
    id: 'luft.post.ws.intake', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [JAPAN, { calYear: { gte: 2005 } }, { month: 4 }, postFor(4)] },
    title: 'SEAT SEVEN', sub: 'The second intake',
    beats: [
      { if: TRACEN, then: [
        'They welcome the second intake in the great hall, with the same brass band as yours. You stand at the very back, because nobody’s told you where alumnae go.',
      ], else: [{ if: DEAF, then: [
        'You’re walking past the main gate when you see the brass band’s empty cases stacked on the great hall steps. The second intake. Three years ago that band played for you, and you stop.',
      ], else: [
        'You hear the second intake before you see it: the brass band in the great hall carries all the way to the main gate. Three years ago it played for you. You stop.',
      ] }] },
      { if: LOUD, then: [
        '!! The tuba comes in a beat late and far too loud.',
        'Your hand gets to your ear too late. Your head rings through the whole welcome speech.',
      ] },
      { if: TRACEN, then: [
        'The new exchange students go up by seat number. Seat seven is the girl from Lyon, whose skiing accident left the empty seat the Director gave you.',
        'She takes the steps carefully. The leg’s had three years to mend, and it still isn’t right.',
        'Afterwards she finds you in the corridor and shakes your hand much too hard.',
        '~ “Y-You had my seat!”',
        'player: Uh. Sorry..?',
        '~ “Don’t be sorry! I watched all your races on tape, in the hospital and after. Even the ugly ones.”',
        'She’s starstruck. It takes you a second to see that she means it nicely. The last people who stared at you this hard were squires whispering about the stairs.',
        '~ “Will you come to my debut? It’s in June!”',
        'player: …Sure. Yeah.',
      ], else: [
        'A girl comes out of a side door in a brand-new Tracen jacket, lost, and asks you in careful English which way is the great hall.',
        'She has a limp, an old one.',
        'You point. She looks at you again, properly.',
        '~ “You are Lüft. Seat seven. I was supposed to be seat seven.”',
        'player: Oh. The girl from Lyon.',
        '~ “Yes. It’s mine now. I asked for it.”',
        'player: How’s the leg?',
        '~ “It hurts when it rains! I’m late, yes?”',
        { if: DEAF, then: ['She goes in. You stay at the gate until the doors open again and people start coming out.'],
          else: ['She goes in. You stay at the gate until the band stops.'] },
      ] },
      { if: GREY, then: ['Afterwards you can’t remember what you’d meant to do with the rest of the day.'] },
      { do: { m: { worth: 1, stress: 2 }, stats: { charisma: 2 } } },
    ],
  },
  {
    id: 'luft.post.ws.juniors', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [JAPAN, { calYear: { gte: 2005 } }, { month: [5, 6] }, { seen: 'luft.post.ws.intake' }] },
    title: 'QUESTIONS', sub: 'The second intake',
    beats: [
      { if: TRACEN, then: [
        'Hisame has three of the new exchange students running 400-meter repeats. Between sets she sends them over to you.',
        'trainer: Questions for the alumna. Make them good. She bites.',
        'player: I don’t bite.',
        'trainer: Good. Three minutes, kids.',
      ], else: [
        'Word gets around. Three of the new exchange students turn up on the Tama riverbank at dawn in brand-new Tracen tracksuits and stand in a row, waiting for you to finish stretching.',
        { if: SOLO, then: ['Somebody told them where to find you. It was obviously the Director.'] },
      ] },
      'The first one wants to know how you deal with the gate. The second asks if reporters really follow you into the bathroom.',
      'The third doesn’t ask anything. She’s holding her own elbows. You did that for most of your first year, when you were scared all the time.',
      { prompt: 'They wait.', choice: [
        { text: 'Tell them how you got here.', kind: true, req: { meter: 'worth', gte: 45 }, lockText: 'The true answer is the drinking. They’re kids.',
          do: { flags: { juniorAdvice: 'truth' }, m: { worth: 2, stress: 4 }, stats: { charisma: 4 } },
          then: [
            'player: Okay. The first time the Director saw me, I was drunk outside the gates at two in the morning. And it didn’t stop there. Not for a long time.',
            'player: If it gets that bad, tell somebody. Hisame. The Director. Your roommate. Anybody. Don’t sit in your room with it.',
            'Nobody says anything. The third girl lets go of her elbows.',
            '~ “Does it stop?”',
            'player: Some days. Go stretch your calves, you’re getting cold.',
          ] },
        { text: 'Teach them how you stand in the gate.', do: { flags: { juniorAdvice: 'gate' }, stats: { charisma: 3, willpower: 2 } },
          then: [
            'player: Breathe out right before the doors go. All the way. Then the clang lands on empty lungs and you don’t jump.',
            { if: LOUD, then: ['You don’t tell them that clang used to put you on your knees.'] },
          ] },
        { text: 'Give them your splits and leave it there.', do: { flags: { juniorAdvice: 'splits' }, stats: { intelligence: 2 } },
          then: ['You read them your 1600 splits off your notebook. Two of them copy every number down very seriously. The third writes nothing and watches you, and you know she wanted something else.'] },
      ] },
      { if: TRACEN, then: ['trainer: (afterwards, not looking up from her stopwatch) Not bad, kid.'] },
    ],
  },
  {
    id: 'luft.post.ws.press', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [POST, { calYear: { gte: 2005 } }, { month: [10, 11] }, postFor(8)] },
    title: 'THE WAYFARING STARS', sub: 'The Saturday racing paper',
    beats: [
      'The Saturday racing paper gives a whole page to the first intake of the Star Exchange Program, the twelve runners Tracen brought over in 2002 to win or go home. Somebody at the paper has given you all a name: the Wayfaring Stars.',
      'There’s a photograph of the great hall in January 2002, the twelve of you in a row, squinting at the flashbulbs.',
      'The headline says the Program saved Tracen. Underneath, it lists the twelve of you and where you are now.',
      { if: { all: [{ flag: 'kcTogether' }, { notFlag: 'kcBroken' }] },
        then: ['~ Man O’ War, USA. Black Caviar, Königsstätten Bayern. Agnes Flight, Japan. Zugzwang König, Head of Estate, Königsstätten Bayern.'],
        else: ['~ Man O’ War, USA. Black Caviar, retired to Victoria. Agnes Flight, Japan. Zugzwang König, Head of Estate, Königsstätten Bayern.'] },
      { if: SOLO, then: [
        '~ Eureka Lüft, Germany (withdrawn).',
        '“Withdrawn.” That stings. But they’ve put the two dots over the u, so somebody at that paper argued for you.',
      ], else: [
        '~ Eureka Lüft, Germany.',
        'They’ve put the two dots over the u, which nobody in Japan bothers with. Somebody at that paper argued for you.',
      ] },
      { if: HOUSE, then: ['Your sister leaves the page on your chair in the chess room, folded so your name is on the outside, and doesn’t mention it once in two hours of chess. That’s her being proud of you.'] },
      { if: TRACEN, then: [
        'Somebody pins it up in the Dormitory B lobby. By evening somebody has drawn a crown on you, and somebody else a mustache on König.',
        { if: KHAN_214, then: ['khan: I didn’t draw the crown! I’ll swear it on all three goddesses and fast a week on it. …The mustache was me. Doesn’t she look distinguished, cutie?'] },
      ] },
      { if: FREE, then: ['The laundromat owner tapes it to the change machine and won’t take it down. People read about you while their sheets dry.'] },
      { if: SOLO, then: ['Mrs. Kanda cuts it out with the kitchen scissors and tapes it to the register, next to the health certificate.'] },
      { if: NUMB, then: ['You read it twice. It could be about some German you never met.'], else: [{ if: GREY, then: [{ if: HOUSE,
        then: ['You read it once and leave it on the chair where she put it. Looking at it makes your chest heavy.'],
        else: ['You read it standing up in the konbini, the all-night store on the corner, and put it back on the rack.'] }] }] },
      { do: { m: { standing: 5, stress: -2 } } },
    ],
  },
  {
    id: 'luft.post.ws.brochure', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [POST, { calYear: { gte: 2006 } }, { month: [2, 3] }] },
    title: 'PAGE FOUR', sub: 'The Tracen prospectus',
    beats: [
      { if: SOLO, then: [
        'The new Tracen prospectus, the glossy booklet for girls thinking of applying, comes out in February. Mrs. Kanda’s nephew brings one into the shop because his girlfriend is applying.',
        'You aren’t in it. Then you are: on the back page, in the group photo of the 2002 intake, the blur at the end of the row, half turned away.',
        'Somebody gave the blur a label anyway, in tiny print: SEAT 7. You’d bet your rent it was the Director.',
      ], else: [
        'The new Tracen prospectus, the glossy booklet for girls thinking of applying, comes out in February. On page four there’s a photograph of you coming off the final turn at Tokyo with your mouth open.',
        'The caption underneath says ANYONE CAN BELONG HERE.',
        { if: HOUSE, then: [
          'The Director mails ten copies to the Institute. By supper one is going around the squires’ table.',
          'whisper1: Is that the Duchess?',
          'whisper2: Shh! She’s right there.',
          'whisper1: She looks so happy in it, though.',
          'player: Pass it here when you’re done.',
        ], else: [{ if: { notTrait: 'numb' }, then: ['You laugh out loud at it, once. You remember that turn. You were screaming at your own legs.'] }] },
      ] },
      { if: { any: [KHAN_FLAT, KHAN_214] }, then: ['Khan takes a stack of copies from the front office and shows page four to everyone she meets for a week. One copy goes up under her goddesses, and she burns a lock of her own hair in front of it. The room stinks of it for a day.'] },
      { if: NUMB, then: ['You look at the girl in the photo for a long time. She’s having a good day. You can’t remember it.'],
        else: [{ if: GREY, then: ['You can’t look at it for long. You don’t throw it away either.'] }] },
      { do: { m: { worth: 1 }, stats: { charisma: 2 } } },
    ],
  },
  {
    id: 'luft.post.ws.room', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [POST, { calYear: { gte: 2006 } }, { month: [5, 6, 7] }] },
    title: 'THE STAIN', sub: 'Room 214',
    beats: [
      { if: TRACEN, then: [
        'There’s a waiting list for Room 214. You find out because the first-years next door ask, very politely, when you plan to leave.',
        'The rumor is that it’s lucky. Three of them want to touch the door frame before their debut, and you let them.',
        'One stays behind after the others have gone, looking past you at the ceiling over your bed.',
        '~ “Is it true the stain looks like Bavaria? My roommate says it’s a duck.”',
        'player: What?',
        '~ “The stain! We have a bet..!”',
      ], else: [
        'A letter, forwarded by the Director, from the girl who sleeps in your old bed in Room 214.',
        '~ “Dear Ms. Lüft. Everyone says the water stain on the ceiling over the left bed is shaped like Bavaria. I think it is a duck. My roommate says you will know. Please settle this.”',
      ] },
      { if: { seen: 'luft.inner.awake.stain' }, then: ['You spent a lot of sleepless nights squinting at that stain.'] },
      { prompt: 'Bavaria, or a duck?', choice: [
        { text: '“Bavaria.”', do: { flags: { roomAnswer: 'bavaria' }, m: { stress: 2 } },
          then: [{ if: TRACEN, then: ['She looks up at it again and says “Oh,” very quietly. She seems sorry she asked.'],
            else: ['You draw a little map in the margin with a dot for Königsstätten. Then you cross the dot out, hard, and mail it anyway. You’re embarrassed you still think of it as home.'] }] },
        { text: '“A duck. It was always a duck.”', kind: true, req: { meter: 'worth', gte: 40 }, lockText: 'You still see Bavaria up there. You can’t say it.', do: { flags: { roomAnswer: 'duck' }, m: { worth: 3, stress: -4 } },
          then: ['It’s a duck, honestly. It’s got a beak. You only ever saw Bavaria in it because you wanted to.', { if: TRACEN, then: ['~ “No..! Then she wins. She’s going to be unbearable!”'] }] },
        { text: '“Whatever you need it to be.”', do: { flags: { roomAnswer: 'yours' }, stats: { intelligence: 2 } },
          then: [{ if: TRACEN, then: ['She frowns up at it and thinks about it, hard, which you didn’t mean her to. It was supposed to get her out of your room.'], else: ['It’s a cop-out, and you know it, and you mail it anyway.'] }] },
      ] },
    ],
  },
  {
    id: 'luft.post.ws.gates', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [POST, { any: [{ all: [{ calYear: 2006 }, { month: [11, 12] }] }, { calYear: { gte: 2007 } }] }] },
    title: '02:14', sub: 'Tracen · the main gate',
    beats: [
      { if: HOUSE, then: [
        'Another letter from Tokyo in green felt-tip, this one on the back of a konbini receipt.',
        '~ “Found a girl at the gates last night, at fourteen past two, which is when I always check. Galway, this time. Sober, thank goodness. She reminded me of you anyway. I gave her a pork bun and a seat for the spring.”',
        '~ “They’ve voted for an intake every year now. Every year! I’ll need more gates.”',
        { if: NUMB, then: ['You read it twice, looking for the part that’s supposed to land.'], else: ['You read it walking up the east stairs, and lose count of the steps for the first time since you came home. You always count all forty-one.'] },
        { do: { m: { worth: 2, stress: -3 } } },
      ], else: [
        { if: TRACEN, then: ['You can’t sleep, so you walk the grounds.'], else: ['You’re walking home past Tracen at two in the morning, the long way.'] },
        'The Director is standing at the main gate with a konbini bag, looking at the empty street.',
        'director: Aha! Ms. Germany! Couldn’t sleep either?',
        'player: What are you doing out here?',
        'director: Checking! I come out every night at fourteen past two, because that’s when I found you, dearie, in my flowerbed. You’d be amazed who turns up.',
        'player: Every night?',
        'director: Most nights! Not Tuesdays. Tuesdays I have choir.',
        'director: Anyway! They’ve voted for an intake every year now, and the east dormitory’s getting a new roof. They were going to knock it down for a parking lot, you know.',
        { if: { seen: 'luft.post.ws.numbers' }, then: [
          'player: You said.',
          'director: I’ll say it again at my retirement party. Pork bun?',
        ], else: ['director: Pork bun?'] },
        'Two in the bag, still warm.',
        { prompt: 'You take one.', choice: [
          { text: 'Ask her why she let you in.', do: { m: { worth: 2 } },
            then: ['director: Oh, dearie. You hit that gate very fast, you know. Bonk, right into the bars! And I thought, that one isn’t finished. A girl who’s finished just sits there.', 'director: And I was right! I’m nearly always right.'] },
          { text: 'Eat it and keep her company.', do: { m: { stress: -5 } },
            then: ['You stand at the gate together until the bag’s empty. Nobody turns up.', 'director: Nobody tonight! Good. That’s a good night. Off to bed, Ms. Germany.'] },
        ] },
      ] },
    ],
  },
  {
    id: 'luft.post.ws.speech', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [JAPAN, { calYear: 2007 }, { month: 4 }] },
    title: 'A FEW WORDS', sub: 'The great hall · the intake ceremony',
    beats: [
      'The Director asks you to say a few words at the intake ceremony. You say no. She puts you on the program anyway, between the brass band and the school song.',
      'Twelve new exchange students in the front row. The girl from Lyon is two rows back, with the rest of the second intake, grinning at you.',
      { if: DEAF, then: ['You can’t hear if the microphone’s on, so you tap it and watch the front row wince. It’s on.'],
        else: [{ if: LOUD, then: ['!! The microphone squeals when you touch it.', 'The whole hall flinches with you, and for once in your life you’re not the only one with your shoulders up around your ears.'] }] },
      'One of the twelve is sitting on her hands so nobody sees them shake. You did that for a year.',
      { prompt: 'The hall waits.', choice: [
        { text: 'Tell them how you came in.', if: { not: SOLO }, kind: true, req: { meter: 'worth', gte: 50 }, lockText: 'Tell a whole hall? You? Sit down.', do: { m: { worth: 3 }, stats: { charisma: 5 } },
          then: [
            'player: Five years ago the Director found me outside that gate at two in the morning. I was drunk. I’d been sick in her flowerbed. I had nowhere to go, and she gave me a seat anyway.',
            'player: So if you came here carrying something bad, and some of you did, I can see it, tell somebody. Somebody helped me. That’s it. That’s the speech.',
            'The girl sitting on her hands takes one of them out and leaves it on her knee where you can see it, and that’s the best thing that happens all day.',
          ] },
        { text: 'Tell them you didn’t finish.', if: SOLO, kind: true, req: { meter: 'worth', gte: 50 }, lockText: 'Tell a whole hall? You? Sit down.', do: { m: { worth: 3 }, stats: { charisma: 5 } },
          then: [
            'player: I didn’t finish the Program. They kicked me out before the end.',
            'player: I’m still running. I live over a noodle shop and I’m still running. That’s all I came to say.',
            'Nobody claps for a second. Then the girl from Lyon does, much too loudly, and the rest of the hall joins in, and you stand up there and let them.',
          ] },
        { text: 'Read the card the Director wrote for you.', do: { stats: { charisma: 2 } },
          then: ['It says ANYONE CAN BELONG HERE in green felt-tip. You read it out. The tuba comes in early and drowns the end.'] },
      ] },
      'director: (afterwards) Aha! Short! I like short. The board likes short!',
      { do: { m: { stress: 3 } } },
    ],
  },
];

const KONIG_VENUS = [
  // ───────────────────────── König against Venus Paques ─────────────────────────
  {
    // The first time Venus finishes in front of her after the Program: the 2005 King George, by a neck,
    // unless Lüft was in it and changed the order.
    id: 'luft.post.kv.neck', trigger: 'turn', group: 'postKV', priority: 47,
    when: { all: [POST, { calYear: { gte: 2005 } }, { met: 'konig' }, { notFlag: 'kvLosses' }, { notFlag: 'konigBeatVenus' }, kvIs((m) => !m.ahead)] },
    title: 'A NECK', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const house = s.career.hail === 'house';
      const seen = kvWatch(ctx, m);
      const out = [];
      if (m.raceId === KG && s.time.year === 2005) out.push('They run the King George at Newbury this year, while Ascot is rebuilt. It’s England’s big summer race, 2,400 meters on grass, and the first time the two of them have met in Europe.');
      if (seen) {
        out.push(...seen,
          'König takes the lead in the first hundred meters, the way the house taught you both: go to the front from the gate and dare anybody to come and get you. Nobody goes with her.',
          'Venus Paques of Versailles, the world number two, sits two lengths behind her the whole way around, grinning. She’s been asking König to teach her since they first raced in Japan.',
          m.v === 1 && m.k === 2
            ? 'With 200 meters to go Venus comes to her. They go to the line together, stride for stride, and nobody else is in the picture.'
            : m.v === 1 ? 'With 200 meters to go Venus comes past her, and König has nothing left.' : 'In the straight they both get shut in on the rail, and somebody else gets the jump on them.');
        out.push(m.neck ? 'Venus by a neck, which is barely anything, one lean at the line.' : m.v === 1 && m.k === 2 ? 'Venus by a stride. König is second.' : m.v === 1 ? `König fades to ${ord(m.k)}.` : `Venus Paques ${ord(m.v)}, König ${ord(m.k)}.`);
        out.push(m.ran
          ? 'Down by the rail, Venus thanks everyone within reach: her trainer, a steward, the man with the microphone, you. Then she goes and finds König.'
          : 'Down by the rail, Venus thanks everyone within reach: her trainer, a steward, the man with the microphone. Then she goes and finds König.');
        out.push(m.ran
          ? 'venus: That was the best race of my whole life! Will you teach me now? Please? I’ll carry your bags!'
          : s.seen['luft.venus.card'] ? 'You can see her ask. You know what she’s asking.' : 'You can see her ask König something. König shakes her head.');
        if (m.ran) out.push('konig: No.', 'Venus beams at her anyway.');
      } else {
        out.push(`${cap(m.name)} isn’t on television in Japan. You get it from the paper on Monday: Venus Paques ${ord(m.v)}, König ${ord(m.k)}.`);
      }
      if (house) {
        out.push('--', m.ran || m.germany
          ? 'Back at the Institute your sister goes straight to the chess room. At midnight she’s still there, playing both sides.'
          : 'Your sister gets home on Monday and goes straight to the chess room. At midnight she’s still there, playing both sides.',
        'She doesn’t look up when you lean in the doorway.',
        'konig: She enjoys it.',
        'player: What, winning?',
        'konig: All of it. Losing, even. She loses and she laughs, and then she waves at the stand. Who waves?',
        'player: Normal people wave, dude.',
        'konig: Then normal people are stupid. Sit down. Play.');
      } else {
        out.push(kvMail(m), `~ “${cap(ord(m.k))}.”`,
          'Ten minutes later, another one.', '~ “She asked again.”',
          'You mail back “you ok?” and lie there with the phone on your chest for an hour, waiting.');
      }
      out.push({ do: { add: { kvLosses: 1 }, bond: { konig: 2 } }, silent: true }, stamp('kvLossAt'));
      return out;
    },
  },
  {
    // Every time after that, until König beats her when it counts. Real places, every time.
    id: 'luft.post.kv.loss', trigger: 'turn', group: 'postKV', once: false, cooldown: 1, priority: 46,
    when: { all: [POST, { calYear: { gte: 2005 } }, { met: 'konig' }, { flag: 'kvLosses', gte: 1 }, { notFlag: 'konigBeatVenus' }, kvIs((m) => !m.ahead)] },
    title: 'THE LAST 200', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const n = s.flags.kvLosses || 0;
      const house = s.career.hail === 'house';
      const seen = kvWatch(ctx, m);
      const plan = s.flags.konigPlan;
      const out = [];
      if (n === 1) {
        if (seen) {
          out.push(...seen);
          if (plan === 'wait') out.push('She tries your idea 1,000 meters out, sitting up to slow the field, and Venus Paques just waits longer and comes for her late anyway.');
          else if (plan === 'own') out.push('She goes for home much too early, and Venus Paques catches her in the last hundred meters.');
          else out.push('It goes the same way: König in front, Venus grinning behind her, and then, with 200 meters to go, Venus.');
          out.push(m.v === 1 ? `Venus wins it. König is ${ord(m.k)}.` : `Venus Paques ${ord(m.v)}, König ${ord(m.k)}.`);
          out.push('Venus waves at the stands with both arms the whole way back.');
        } else {
          out.push(`You get ${m.name} off the back page of the paper, two days late: Venus Paques ${ord(m.v)}, König ${ord(m.k)}. It doesn’t say how.`);
        }
        if (house) out.push('This time she doesn’t go to the chess room at all. On Sunday you play board nineteen against a squire too scared of you to take your queen.');
        else out.push(m.japan ? 'Your keitai, that evening:' : 'Your keitai, at four in the morning:', '~ “Same.”');
      } else {
        if (seen) out.push(...seen);
        out.push(m.v === 1 ? `Venus Paques wins ${m.name}. König is ${ord(m.k)}.` : `${cap(m.name)}: Venus Paques ${ord(m.v)}, König ${ord(m.k)}.`);
        if (seen) {
          out.push({ random: [
            ['Venus thanks König before anybody else, pumping her hand in both of hers. König lets her for about a second, then takes her hand back.'],
            ['Venus is laughing. A reporter asks why, and she tells him the grass smelled wonderful today.'],
            ['On the walk back Venus jogs alongside König, asking again. König walks faster and doesn’t answer.'],
          ] });
        }
        if (house) out.push('Nobody in the common room looks at you on the way out, and you’re grateful.');
        else if (m.ran) out.push('You don’t stay for the presentation.');
        else out.push(seen ? 'You switch it off before the replay. Watching your sister lose once is plenty.' : 'You stop reading after the first line.');
      }
      out.push({ do: { add: { kvLosses: 1 }, bond: { konig: 2 } }, silent: true }, stamp('kvLossAt'));
      return out;
    },
  },
  {
    // König wins before the one that counts (Baden or the Krönungsrennen in 2005, usually), and can't
    // count it, because Venus was so pleased for her.
    id: 'luft.post.kv.hollow', trigger: 'turn', group: 'postKV', priority: 46,
    when: { all: [POST, { calYear: { gte: 2005 } }, { met: 'konig' }, { notFlag: 'konigBeatVenus' }, kvIs((m, s) => m.ahead && m.k === 1 && !kvCounts(m, s))] },
    title: 'IT DOESN’T COUNT', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const seen = kvWatch(ctx, m);
      const there = m.ran || (s.career.hail === 'house' && m.germany);
      const out = [];
      if (seen) out.push(...seen, `König leads from the gate and is never caught. Venus Paques finishes ${ord(m.v)} and is the first to congratulate her.`);
      else out.push(`You read about ${m.name} in the paper, two days late. König from the gate, never caught. Venus Paques ${ord(m.v)}.`);
      if (there) {
        out.push('Venus gets to her before the stewards do and hugs her around the neck, laughing.',
          'venus: You were wonderful! Will you teach me? Please? One lesson!',
          'König stands stiff, arms at her sides, until she lets go.');
      }
      if (s.career.hail === 'house') out.push('--', 'konig: It doesn’t count.', 'player: Dude. You fucking won.', 'konig: She was pleased for me. She meant it. You can’t beat somebody who’s pleased for you. There’s nothing there to beat.', 'player: That’s the dumbest thing you’ve ever said.', 'konig: Go to bed. Bells at four-thirty.');
      else out.push(kvMail(m), '~ “Doesn’t count.”', 'And then:', '~ “She was pleased.”', 'It takes you till breakfast to get it. Venus was really happy for her, and your sister can’t stand that. She’s supposed to feel something when she wins, and she didn’t.');
      out.push({ do: { flags: { kvHollow: true }, bond: { konig: 2 } }, silent: true });
      return out;
    },
  },
  {
    id: 'luft.post.kv.plan', trigger: 'turn', group: 'postKV', priority: 44,
    when: { all: [POST, { calYear: { gte: 2005 } }, { notFlag: 'konigPlan' }, { notFlag: 'konigBeatVenus' },
      { any: [{ flag: 'kvLosses', gte: 1 }, { flag: 'kvHollow' }] }, since('kvLossAt', 2),
      { any: [{ bond: 'konig', gte: 30 }, { flag: 'konigTruce' }] }] },
    title: 'WARTEZUG', sub: 'A waiting move',
    beats: [
      { if: HOUSE, then: [
        'Sunday, board twenty, over the Z she carved there as a kid. Your sister sets the pieces up and doesn’t touch them.',
        'konig: She doesn’t race me. She waits for me to finish.',
        'player: You lead from the first stride. She knows exactly where you are for 2,400 meters. She can see your whole plan from behind it.',
        'konig: There is no other plan.',
        { prompt: 'The board is set.', choice: [
          { text: 'Push her king’s pawn one square, not two.', do: { flags: { konigPlan: 'wait' }, bond: { konig: 4 }, stats: { intelligence: 2 } },
            then: [
              'player: Then make her move first. Slow it down in the middle, so she has to come to you before she wants to.',
              'König looks at the pawn for a long time.',
              'konig: Wartezug.',
              'player: Yeah. A waiting move. You hate those. You used to knock the board over when your mother did it to you.',
              'konig: Once.',
              'player: Three times.',
              'konig: …Play.',
            ] },
          { text: '“Don’t lead. Sit behind her for once.”', do: { flags: { konigPlan: 'own' }, rivalry: { konig: 2 }, stats: { intelligence: 2 } },
            then: [
              'konig: No. I lead. Mother led. I have led since I was six. I’m not sitting behind a French girl who waves.',
              'That’s the whole answer. You knew it would be.',
              'She plays the game out in silence and wins in thirty-one moves. Around move twenty she stops looking at the board and starts looking at you, working something out.',
            ] },
        ] },
      ], else: [
        'You can’t sleep, so you draw the race as a chess game on the back of a betting slip.',
        'White is your sister, a pawn charging up the middle on move one. Black is Venus, a queen who sits on the back rank until move forty.',
        { prompt: 'It’s obvious once it’s on paper.', choice: [
          { text: 'Draw the pawn one square forward instead of two, and mail it to Bavaria.', do: { flags: { konigPlan: 'wait' }, bond: { konig: 4 }, stats: { intelligence: 2 } },
            then: [
              'It costs a hundred and ten yen to send a betting slip to Germany.',
              'Twelve days later, a postcard of the Institute chapel. One word on the back, in her hand:',
              '~ “Wartezug.”',
              '~ It’s German for a waiting move, the kind that makes the other player commit first. She’s going to try it.',
            ] },
          { text: 'Throw it away. She won’t take racing advice from you.', do: { flags: { konigPlan: 'own' }, m: { worth: -1 } },
            then: ['You put it in the trash under the sink. In the morning you nearly take it out again.', 'She’ll work it out herself, the hard way, and you’ll watch it from nine thousand kilometers off.'] },
        ] },
      ] },
    ],
  },
  {
    // The Arc in 2005 (half a length), or the first G1 after it that she wins with Venus behind her.
    // Then the part that isn't about the race: Venus lost and laughed, and König has to look at that.
    // kind 'quiet': no random inner-voice lines over the stairs.
    id: 'luft.post.kv.triumph', trigger: 'turn', group: 'postKV', priority: 47, kind: 'quiet',
    when: { all: [POST, { calYear: { gte: 2005 } }, { met: 'konig' }, { notFlag: 'konigBeatVenus' }, kvIs((m, s) => kvCounts(m, s))] },
    title: 'LOOKING AT HER BACK', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const house = s.career.hail === 'house';
      const deaf = s.traits.includes('silence');
      const seen = kvWatch(ctx, m);
      const plan = s.flags.konigPlan;
      const inPerson = house || m.ran;
      const out = [];
      if (seen) {
        out.push(...seen, 'König takes the lead from the gate, like always.');
        if (plan === 'wait') {
          out.push('1,000 meters out she does something she has never done in a race in her life: she sits up, and the whole field has to slow down behind her.',
            'Venus Paques has to decide early. You watch her decide.',
            'She comes for König a long way out, and König, who saved something, goes again.');
        } else if (plan === 'own') {
          out.push('600 meters out she kicks for home, much too early, and keeps going.',
            'Venus Paques has to chase her the whole length of the straight.');
        } else {
          out.push('With 200 meters to go Venus comes to her, the same as before. This time König has something left.');
        }
        out.push('Venus Paques runs the last 200 meters looking at König’s back.');
        out.push(m.half ? 'König by half a length. She’s won the Arc, the biggest race in Europe, with Venus behind her.' : m.v === 2 ? `König wins ${m.name}. Venus is second.` : `König wins ${m.name}. Venus is ${ord(m.v)}.`);
        out.push('Venus is laughing before she’s even stopped running. She’s still laughing when she reaches König, and she throws both arms around her, and König lets her.');
        if (s.traits.includes('hyperacusis') && house && !m.ran && !m.germany) out.push('!! Forty squires scream at the television in one small room.', 'It hurts. You don’t leave.');
        else if (house && !m.ran && !m.germany) out.push('The common room goes wild. Squires stand on the furniture and scream. Somebody is crying. You’re grinning so hard your face hurts.');
      } else {
        out.push(`${cap(m.name)} isn’t on television in Japan. You find out at four in the morning, from your keitai.`, '~ “Won.”');
      }
      if (m.ran) {
        out.push('--', s.seen['luft.venus.card']
          ? 'Down by the rail Venus Paques finds you too, still out of breath, and hugs you because you’re there.'
          : 'Down by the rail Venus Paques finds you, of all people, and hugs you too, because you’re there.',
        'venus: Did you see her? Did you SEE her? I couldn’t get there! Now I really want lessons.');
        if (plan === 'wait') out.push('Your sister passes you on her way to the presentation. The waiting move was yours, and she knows it. She stops, and says very quietly, without turning around,', 'konig: Thank you.');
        else out.push('Your sister passes you on her way to the presentation. She doesn’t stop, but she touches your shoulder going by, once, which she hasn’t done since you were small.');
      } else if (house) {
        out.push('--', m.germany ? 'On the bus home she sits at the front, alone, with the trophy on her knees.' : 'She comes home on Tuesday. At the top of the east stairs she stops and nods to you, once, and you nod back, and that’s the whole celebration, and it’s plenty.');
        if (plan === 'wait') out.push('konig: Wartezug. It worked.');
      } else if (seen) {
        out.push(kvMail(m), '~ “Won.”');
        if (plan === 'wait') out.push('Ten minutes later, a second mail:', '~ “Wartezug.”');
      } else if (plan === 'wait') {
        out.push('Ten minutes later, a second mail:', '~ “Wartezug.”');
      }

      // ── that night ──
      out.push('--');
      const faced = [];
      if (inPerson) {
        out.push(m.ran
          ? 'That night you find her on the hotel fire stairs, halfway up, in the dark, with the trophy on the step beside her.'
          : 'That night you find her halfway up the east stairs in the dark, the trophy on the step beside her. These are the forty-one steps you were pushed down. You never sit on them.',
        'konig: She laughed.',
        'player: She lost, though.',
        'konig: She laughed anyway. She lost to me, and she laughed, and hugged me, and asked again. She was the happiest person on the whole course. I won and I… I felt nothing. I checked.',
        'You sit down one step below her anyway. She’s still breathing hard.',
        'konig: The yard. The frost.',
        'konig: You liked the sound.',
        'When you were small, before the stairs, you two raced the length of the yard at half past four on winter mornings, and your steel soles rang on the frozen stones, and you both laughed the whole way.',
        'player: So did you. You laughed louder.',
        'konig: Yes.',
        'She turns the trophy a quarter turn on the step, and back.',
        'konig: When did I stop? I remember everything. I don’t remember that.');
        faced.push({ prompt: 'The timer light on the landing goes out. Neither of you gets up for it.', choice: [
          { text: '“Come down to the yard with me. Half past four.”', do: { flags: { kvFaced: 'yard' }, bond: { konig: 5 }, m: { stress: -4 } },
            then: [
              'konig: It’s cold.',
              'player: It was always cold. You used to steal my scarf.',
              'konig: Borrow.',
              'At half past four she’s in the yard before you. She runs the length of it once on the frost, and her steel soles ring on the stones.',
              deaf ? 'You can’t hear it. You watch her face instead, and she’s smiling.' : 'It’s sharp in your ears and you don’t care, because at the far end of the yard she’s smiling.',
              'konig: Again.',
            ] },
          { text: '“Then teach her. She might teach you back.”', do: { flags: { kvFaced: 'teach' }, bond: { konig: 3 }, stats: { intelligence: 2 } },
            then: ['konig: No. She’s number two. I don’t teach number two.', 'She picks up the trophy and goes up three steps, and stops.', 'konig: Not yet. Go to bed.'] },
          { text: 'Say nothing. Stay on the step.', do: { flags: { kvFaced: 'sit' }, bond: { konig: 4 } },
            then: ['You stay. Neither of you says anything.', 'After a while she hands you the trophy to hold, the way she used to hand you her gloves after races, and goes up to bed without it. It’s the most she’s trusted you with in years.'] },
        ] });
      } else {
        out.push('An hour later, another one.',
          '~ “She lost. She laughed.”',
          m.japan ? 'Then, near midnight:' : 'Then, just before six:',
          '~ “We used to.”',
          'It takes you a second. Then you’re back in the yard at half past four in winter, small, racing her on the frost with your steel soles ringing, both of you laughing so hard you could barely run.');
        faced.push({ prompt: 'Your keitai is warm in your hand.', choice: [
          { text: 'Write back: “The yard. Half past four. Remember?”', do: { flags: { kvFaced: 'yard' }, bond: { konig: 5 }, m: { stress: -4 } },
            then: ['~ “Yes.”', 'A week later, a postcard of the Institute yard under frost, nothing on the back. You know her well enough to know she went out and ran it.'] },
          { text: 'Write back: “Then teach her.”', do: { flags: { kvFaced: 'teach' }, bond: { konig: 3 }, stats: { intelligence: 2 } },
            then: ['~ “No.”', 'The next morning, one more:', '~ “Not yet.”'] },
          deaf
            ? { text: 'Write back: “I know.”', do: { flags: { kvFaced: 'sit' }, bond: { konig: 4 } },
              then: ['She doesn’t answer. You know she read it, and that she’s still awake too, nine thousand kilometers away.'] }
            : { text: 'Ring her.', do: { flags: { kvFaced: 'sit' }, bond: { konig: 4 }, m: { money: -3000 } },
              then: ['She picks up on the first ring. Neither of you says anything for a minute and a half, at international rates.', 'konig: Goodnight.', 'She hangs up first. Three thousand yen to say nothing, and you’d pay it again.'] },
        ] });
      }
      out.push(...faced);
      if (s.traits.includes('numb')) out.push('You wait to feel it. Something comes, a long time later, and not much of it.');
      // Her idea won it: the house hears about that.
      const m2 = plan === 'wait' ? { stress: -6, worth: 2, honor: 2 } : { stress: -6, worth: 1 };
      out.push({ do: { flags: { konigBeatVenus: true }, bond: { konig: 6 }, m: m2, queue: { id: 'luft.post.kv.door', in: 2 } } });
      return out;
    },
  },
  {
    // After that she's the stronger one, by a hair, and Venus keeps asking anyway.
    id: 'luft.post.kv.again', trigger: 'turn', group: 'postKV', once: false, cooldown: 4, priority: 45,
    when: { all: [POST, { met: 'konig' }, { flag: 'konigBeatVenus' }, { seen: 'luft.post.kv.door' }, kvIs(() => true)] },
    title: 'VERSAILLES', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const n = s.flags.kvAsks || 0;
      const house = s.career.hail === 'house';
      const teach = s.flags.kvFaced === 'teach';
      const out = [];
      out.push(m.ahead
        ? (m.k === 1 ? `König wins ${m.name}. Venus Paques is ${ord(m.v)}.` : `${cap(m.name)}: König ${ord(m.k)}, Venus Paques ${ord(m.v)}.`)
        : (m.v === 1 ? `Venus Paques wins ${m.name}, and apologizes to König for it in the paddock, twice. König is ${ord(m.k)}.` : `${cap(m.name)}: Venus Paques ${ord(m.v)}, König ${ord(m.k)}.`));
      if (n === 0) {
        if (house) out.push('The week after, a letter comes from Versailles for your sister: thick cream paper with a gold edge, and a sun drawn on the back in colored pencil.', 'She leaves it on the hall table for nine days without opening it. You check every morning. On the tenth day it’s gone.');
        else out.push('A card from Versailles, addressed to you, with a sun drawn in the corner.', '~ “I asked her again!! She said no again!! How is she? Is she eating? She looked thin on the television. V.”');
      } else if (n === 1) {
        if (house) out.push('Another letter from Versailles. This time she opens it at breakfast with the butter knife and reads it twice.', 'konig: She wants lessons.', 'player: She always wants lessons.', 'konig: She says please. Four times. She’s underlined two of them.', 'It goes in her breast pocket, not in the trash with the elders’ letters.');
        else out.push('Another card from Versailles.', '~ “She OPENED my letter!! I have a spy at the Institute. I won’t say who. V.”');
      } else if (n === 2) {
        if (teach) {
          if (house) out.push('A letter goes the other way. You see it on the hall table, addressed to Versailles in your sister’s hand.', 'Inside, you find out later, there’s no letter at all, just a chess problem: white to play and checkmate in three moves.');
          else out.push('A card from Versailles. The handwriting has gone all over the place.', '~ “She sent me a PUZZLE!! Mate in three!! I have been looking at it for four days and I have no idea!! Best thing that has EVER happened to me. V.”');
          out.push({ do: { flags: { kvTeaching: true } }, silent: true });
        } else if (house) {
          out.push('Your sister writes back. You see the envelope on the hall table, and she tells you what’s in it without being asked.', 'konig: No.', 'A month later Venus tells L’Équipe, the French sports paper, that she’s had it framed. She says it’s the nicest letter anyone has ever sent her.');
        } else {
          out.push('A card from Versailles.', '~ “She wrote back!! She said NO!! I’m having it framed. V.”');
        }
      } else if (teach && s.flags.kvTeaching) {
        out.push({ random: [
          ['Another chess problem goes to Versailles. Another card comes back, mostly exclamation marks, with the answer wrong.'],
          ['Venus solves one. She sends König a photograph of herself holding the board over her head.', house ? 'König puts it in the drawer with the chess clocks, face up.' : 'König mails it on to you. No note, just the photograph.'],
        ] });
      } else {
        out.push({ random: [
          ['Venus asks again in the paddock with her hands pressed together. König says no without breaking stride. Venus looks thrilled.'],
          [house ? 'Another letter from Versailles. König opens it right there in the hall with her thumb, boots still on.' : 'A card from Versailles: “Still no!! Still asking!! V.”'],
          ['venus: (to a reporter, afterwards) One day she’ll say yes. I’m very patient. I’m not, actually. But I’m going to be.'],
        ] });
      }
      if (house && n >= 1 && m.ahead) out.push('konig: She thanked me again. For beating her. Who does that?');
      out.push({ do: { add: { kvAsks: 1 } }, silent: true });
      return out;
    },
  },
  {
    // The world sim never gave her the race: the year closes on it anyway.
    id: 'luft.post.kv.notyet', trigger: 'turn', group: 'postKV', priority: 40,
    when: { all: [POST, { calYear: { gte: 2006 } }, { month: 12 }, { flag: 'kvLosses', gte: 1 }, { notFlag: 'konigBeatVenus' }] },
    title: 'NEXT YEAR', sub: 'König and Venus Paques',
    beats: [
      { if: HOUSE, then: [
        'The last Sunday of the year. Board twenty. Your sister sets up the pieces and sits there with her hands flat on the table, moving nothing.',
        'konig: Next year. I have every race she’s run on tape. I’ve watched each one thirty times. I counted.',
        'player: Dude. That’s not healthy.',
        'konig: Sit down. You’re black.',
      ], else: [
        'A Christmas card from Bavaria, which has never happened before. A plain card, the chapel in snow.',
        'Inside, in her hand:',
        '~ “Next year.”',
        { if: { flag: 'konigPlan', eq: 'wait' }, then: ['The ink has pooled into a blot on the period. She held the pen there for ages, thinking about what else to write, and didn’t write it.'] },
      ] },
      { do: { bond: { konig: 3 } } },
    ],
  },
  {
    // Queued by the triumph: the page with the cross comes down.
    id: 'luft.post.kv.door', group: 'postKV', priority: 44,
    title: 'THE PAGE', sub: 'Four pin holes',
    beats: [
      { if: HOUSE, then: [
        'The racing page has gone from your sister’s door: Venus Paques winning the Arc in October 2002, with a small neat cross over her face. It hung on her door at Tracen, and then here, and she looked at it every morning.',
        'There’s a paler square on the wood where it was, and four pin holes. She’s done with it.',
        'Neither of you mentions it. On Sunday she lets you have white, and she never gives up white.',
      ], else: [
        'A padded envelope from Bavaria. Inside is a racing page from October 2002, Venus Paques winning the Arc, with a small neat cross over her face and a pin hole in every corner.',
        'No note. It hung on her door for years, and now she’s done with it, and she sent it to you instead of the trash.',
        { choice: [
          { text: 'Pin it up over your bed.', then: ['It looks wrong on your wall, somebody else’s grudge. You leave it there anyway, because it’s hers.'] },
          { text: 'Put it in the drawer with the letters.', then: ['It goes in with her letters. There aren’t many, maybe nine, most of them one word long. You’ve kept every one.'] },
        ] },
      ] },
      { do: { bond: { konig: 3 }, m: { stress: -2 } } },
    ],
  },
];

const KHAN = [
  // ───────────────────────── Khan, if she didn't follow to Bavaria ─────────────────────────
  {
    // Bond 50+: she comes every winter (index.js relocation has her here December to February).
    id: 'luft.post.khan.winter', trigger: 'turn', group: 'postKhan', once: false, cooldown: 20, priority: 52,
    when: KHAN_WINTER,
    title: 'THE WINTER GUEST', sub: 'The Institute',
    beats: [
      { if: { flag: 'khanVisits', gte: 1 }, then: [
        'Khan’s back for the winter, with the same cardboard box of goddesses and another return ticket for the end of February.',
        'The squires on the gate know her now, and wave her through.',
      ], else: [{ if: { flag: 'khanLeft' }, then: [
        'Khan turns up at the Institute gate with three goddesses in a cardboard box and a return ticket for the end of February. She didn’t write first. After how it ended between you, you’d stopped expecting her.',
      ], else: [{ if: { all: [{ calYear: 2005 }, { month: [1, 2] }] }, then: [
        'Khan came over on your flight, “for the winter,” with a return ticket for the end of February.',
      ], else: [
        'Khan arrives for the winter with three goddesses in a cardboard box and a return ticket for the end of February.',
      ] }] }] },
      { if: { flag: 'khanVisits', lt: 1 }, then: [
        'The bursar puts her in the guest room at the end of the east corridor. She sets the goddesses on the windowsill before she takes her coat off.',
        'Your sister meets her on the east stairs and stops one step above her, so Khan has to tip her whole head back to look at her.',
        'konig: You.',
        { if: { flag: 'khanLeft' }, then: ['khan: Me. Hello, König. I’ll be quieter this time. I’m going to try.'], else: ['khan: Me! Hello! You got even taller, how is that allowed?'] },
        'By supper the elders, the old women who keep the house’s rules, have asked in writing how long the guest is staying.',
      ] },
      { if: { flag: 'khanLeft' }, then: [
        'She’s quieter than she used to be, and she didn’t bring the drum she prayed with every morning in Room 214. That’s how you know how badly you hurt her.',
        'She sleeps in the guest room. Neither of you mentions it.',
        'player: Are you okay?',
        'khan: I’m fine. Don’t make that face, you gloomy little thing. I fasted three days before I bought the ticket, to be sure. I came, didn’t I?',
      ], else: [{ if: { flag: 'khanVisits', gte: 1 }, then: [{ random: [
        ['She knitted you a scarf on the plane. It’s very long and very uneven.', 'khan: It’s long enough for two! I pricked my finger at the end of every row, so there’s a little of me in it. Put your end on.', 'player: …Dude.'],
        ['She’s brought you a bag of mandarins from Tokyo.', 'khan: Eat one! You’re pale. Paler than last winter! Goddesses, how is that possible?', 'player: It’s Bavaria, Khan. Everyone’s pale.'],
        ['The guest room curtains still smell of her incense from last winter. She puts her face in them and says “Home,” and she means it. You have to look away for a second.'],
      ] }], else: [{ if: { rstage: 'khan', eq: 2 }, then: [
        'On the first night she stands in your doorway for half an hour talking about the snow, how much of it there is, how it squeaks, and she doesn’t come in, and she doesn’t leave, and you both know why.',
        'player: Goodnight, Khan.',
        'khan: Yes! Goodnight. I’m going. Look at me, going.',
      ], else: [
        'khan: A whole winter! Snow, and your sister’s grumpy face, and those bells of yours at half past four, every single day! I’ll pray under them every single morning, barefoot in the snow! Show me everything!',
        'player: Dude. The elders sleep on this floor.',
      ] }] }] },
      { do: { add: { khanVisits: 1 }, bond: { khan: 4 }, m: { stress: -6 } } },
      stamp('khanVisitAt'),
    ],
  },
  {
    id: 'luft.post.khan.wintergo', trigger: 'turn', group: 'postKhan', once: false, cooldown: 20, priority: 51,
    when: { all: [KHAN_WINTER, { month: 2 }, { half: 'late' }, within('khanVisitAt', 8)] },
    title: 'RETURN TICKET', sub: 'Munich airport · departures',
    beats: [
      'You ride with her to Munich airport on the first bus. She wears her del, the long padded Mongolian robe tied with a sash, and the whole bus stares at her for an hour.',
      { if: LOUD, then: ['!! A loudspeaker over the departure hall starts reading out flight numbers.', 'Khan reaches around from behind and clamps both hands over your ears, right there in the security line, and keeps them there until it stops.'] },
      'At security she turns around with her boarding pass in her hand.',
      { if: { rstage: 'khan', eq: 2 }, then: [
        'khan: Ask me something! Anything. Quickly, there’s a whole line of Germans behind me looking at their watches.',
        { choice: [
          { text: '“Stay.”', then: [
            'khan: Not here! Not at security, with my boarding pass in my hand!',
            'khan: Ask me properly, somewhere with chairs. Next winter! I’ll fast every Friday until then, so the goddesses know I mean it.',
          ] },
          { text: '“Have a good flight.”', then: ['khan: Coward! Oh, you awful little coward.', 'She says it so fondly it barely counts, and then she’s through the gate.'] },
        ] },
      ], else: [
        'khan: Eat something green! Sleep at night, not all afternoon. And if that house makes you hate yourself, I’ll fly back and break the elders’ fingers, one at a time.',
        'player: Khan. They’re eighty.',
        'khan: Then they’ll snap easily! I’ll ask you on the phone, and you’re a terrible liar.',
        'player: I’m not a terrible liar.',
        'khan: You’re the worst one I’ve ever met! Same time next year!',
        'She sets off the metal detector, blesses the woman who pats her down, and is gone.',
      ] },
      { do: { bond: { khan: 2 }, m: { stress: 3 } } },
    ],
  },
  {
    // Not close enough for winters: one letter, then nothing.
    id: 'luft.post.khan.letter', trigger: 'turn', group: 'postKhan', priority: 30,
    when: { all: [HOUSE, { met: 'khan' }, { not: { flag: 'khanFollowed', eq: 'house' } }, { bond: 'khan', gte: 20, lt: 50 }, NOT_LEFT, { month: [3, 4, 5] }, postFor(4)] },
    title: 'AIR MAIL', sub: 'A letter from Tokyo',
    beats: [
      'A letter from Tokyo in purple ink. Eleven pages, three of them about the weather.',
      '~ “Room 214 is so tidy it hurts my soul. My new roommate is from Osaka. She says nothing and folds her socks into little squares! I bless her daily. She hasn’t thrown one pillow at me in two months. What is wrong with her?”',
      '~ “I race on Sunday. I won’t win, and the goddesses don’t mind, so neither do I. For YOUR first race up there I fasted three days. Do not scold me, I have eaten since. Now win something, in your freezing country with your enormous sister, somewhere I can read about it!”',
      '~ “P.S. Nobody here is annoying enough. I have to do all of it myself! Write back and complain at me. I miss being complained at.”',
      { choice: [
        { text: 'Write back, and complain properly.', do: { bond: { khan: 3 }, m: { stress: -2 } },
          then: ['Two pages: the snow, the bells, the food, the elders, the cold, all of it at length, and you feel better afterwards than you have in weeks.'] },
        { text: 'Put it in the drawer.', then: ['It stays in the drawer. Some nights you take it out and read the part about the socks again.'] },
      ] },
    ],
  },
  // ───────────────────────── Khan at home with her ─────────────────────────
  {
    id: 'luft.post.khan.bells', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: KHAN_HOUSE,
    title: 'HALF PAST FOUR', sub: 'The bell tower', card: false,
    beats: [
      'Khan wants to pray at the morning bells. At 04:25 you’re both on the bell-tower stairs over the chapel, Khan barefoot on the frozen stone, with her hand drum under her arm and her breath smoking in the cold.',
      'player: Dude. It’s four in the morning. Where are your shoes?',
      'khan: The cold is part of it! If my feet bleed, they bleed for the goddesses.',
      'khan: Two bells, every single morning, and nobody prays with them! What a waste! Today they ring for my goddesses too.',
      'At half past four the two bells go, one right after the other, enormous, right over your heads.',
      { if: DEAF, then: ['You can’t hear them. You feel them in the stone, and you feel Khan singing, through her hand around yours.'],
        else: [{ if: LOUD, then: ['!! The big bell swings right over your head.', 'It hurts, it always hurts, but Khan sings straight up into them, louder than they are, with her shoulder against yours, and you hang on to her voice the whole way through.'],
          else: ['Khan sings straight up into them, and somehow she’s louder.'] }] },
      'Down in the yard a window bangs open, and an elder shouts something up at you about the codex.',
      'khan: (leaning out over the rail, away from your ears) GOOD MORNING! The goddesses say good morning too!',
      { do: { bond: { khan: 3 }, m: { stress: -4, adaptation: 1 } } },
    ],
  },
  {
    id: 'luft.post.khan.board', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: { all: [KHAN_HOUSE, { met: 'konig' }] },
    title: 'BOARD TWENTY', sub: 'The chess room', card: false,
    beats: [
      'Khan challenges your sister to chess, in the chess room on the second floor. Your sister says yes without looking up.',
      'Khan loses in fourteen moves. She points at the piece that beat her and asks what it’s called.',
      'konig: It’s a bishop.',
      'khan: It’s cruel! I hate it. No breakfast for me until I beat you. Again!',
      'player: Dude, you don’t even know how the knight moves.',
      'khan: It hops! I know enough.',
      'She loses every game for a month, and skips breakfast every one of those mornings, like she said she would. Your sister never says a word about it. By the end of the month she pulls out Khan’s chair at board twenty before Khan even gets there. She’s decided she likes her.',
      { do: { bond: { khan: 2, konig: 2 } } },
    ],
  },
  {
    id: 'luft.post.khan.dryers', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: KHAN_FLAT,
    title: 'MIDNIGHT', sub: 'Over the laundromat', card: false,
    beats: [
      'At midnight the laundromat downstairs closes and the dryers stop, one at a time. Khan counts them down from the futon.',
      'khan: Three… two…',
      'The last one rattles, and stops.',
      'khan: There! You’re welcome.',
      'player: You didn’t do anything.',
      'khan: I prayed! A whole psalm for every dryer, on my knees, on this floor.',
      'player: Dude. Get up off the floor.',
      { if: LOUD, then: ['In the quiet you can hear the fridge, a scooter two streets over, her breathing, and none of it hurts. You can hear yourself think, and what you think is that this tiny humming room is fine.'] },
      { do: { bond: { khan: 3 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'luft.post.khan.firstyears', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: KHAN_214,
    title: '05:02', sub: 'Room 214', card: false,
    beats: [
      'At 05:02 one morning a first-year in pajamas knocks on Room 214 to complain about the drum Khan prays with at five every day.',
      'Khan invites her in and hands her a stick of incense.',
      'Within a month there are four of them kneeling in a row on the floor at five every morning, and you’ve moved your bed to the other wall.',
      'player: You’re starting a cult.',
      'khan: I’m not converting anybody! I don’t make them fast, and I don’t let them cut themselves. I’m giving them somewhere to be at five o’clock. Five o’clock is very lonely in a new country. Home is the wrong time to call, and you lie there listening to the radiator. You remember.',
      'You do. Your first winter in this room, the only thing that got you out of bed before dawn was her drum. You leave your bed against the other wall.',
      { do: { bond: { khan: 3 }, stats: { charisma: 2 } } },
    ],
  },
];

const LIVES = [
  // ───────────────────────── Bavaria ─────────────────────────
  {
    id: 'luft.post.house.squires', trigger: 'turn', group: 'post', priority: 42,
    when: { all: [HOUSE, postFor(2), { notTrait: 'silence' }] },
    title: 'THE BOOT ROOM', sub: 'The Institute',
    beats: [
      'Two squires in the boot room, girls in training, younger than the pair who used to whisper about your blood in this corridor, and just as bad at whispering.',
      'whisper1: That’s her. The Duchess.',
      'whisper2: She’s not a duchess anymore.',
      'whisper1: My sister says somebody pushed her.',
      'whisper2: My sister says she jumped.',
      { prompt: 'They think you can’t hear them.', choice: [
        { text: '“I can hear you.”', do: { m: { honor: 2, stress: 2 } },
          then: ['They both go white. The next morning one of them is outside your door at half past four to carry your kit, and she won’t be told not to.'] },
        { text: '“Forty-one steps. I counted on the way down.”', do: { m: { honor: 1, stress: 4 } },
          then: ['Neither of them says another word. They grab their boots and go, and you sit down on the bench, because saying it out loud has made your hands shake.'] },
        { text: 'Take your boots and go.', do: { m: { stress: 2 } },
          then: ['They start up again before the door’s shut. You’ve heard every version of it since you were small.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.house.stairs', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [HOUSE, postFor(4)] },
    title: 'FORTY-ONE', sub: 'The east staircase',
    beats: [
      'The east staircase, the one you were pushed down, has a red carpet runner now, held down with brass rods. Somebody decided that after you.',
      'Your room is on the second floor, at the top of it. You climb it every day, and you count every time.',
      { if: LOUD, then: ['The steel in your soles ticks on the brass, forty-one times, forty-one little needles.'], else: ['Forty-one.'] },
      { if: { flag: 'stairsClue' }, then: ['At thirty-nine you stop, the way you always stop, and listen for whatever was behind you that night. Nothing. There’s never anything.'] },
      { if: { met: 'konig' }, then: ['Today your sister is at the bottom when you reach the top. She waits until you’re off the last step before she starts up, so that nobody is ever behind you on these stairs. She’s doing it for you.'] },
      { do: { stats: { willpower: 3 }, m: { stress: 3, adaptation: 1 } } },
    ],
  },
  {
    id: 'luft.post.house.register', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [HOUSE, postFor(6)] },
    title: 'THE REGISTER', sub: 'The headmistress’s study',
    beats: [
      'Your sister’s grandmother, Zwischenzug König, is headmistress of the Institute now. She keeps the house register, the book with every squire the house has ever sworn, on a lectern by her window.',
      'zwischenzug: Sit down.',
      'She opens it to the year you were released. Your name has a red line through it, ruled dead straight, with the section of the codex, the house law, in the margin.',
      'Underneath, in black ink that hasn’t had a year to fade, is your name again.',
      'zwischenzug: The house doesn’t correct its book. It adds to it.',
      { if: { flag: 'akademiNoticed' }, then: ['zwischenzug: I wrote that I would see it noticed you. It has.'] },
      { choice: [
        { text: 'Ask who drew the red line.', do: { m: { honor: 2 } },
          then: ['zwischenzug: I did. It was the law, and I would do it again.', 'She taps the black one.', 'zwischenzug: I drew this one too.'] },
        { text: 'Thank her.', do: { m: { honor: 1, worth: 1 } },
          then: ['zwischenzug: Don’t. It’s a book.', 'She closes it slowly and leaves her hand on the cover a while. She’s pleased. She won’t say so.'] },
      ] },
      { do: { m: { honor: 3 } } },
    ],
  },
  {
    id: 'luft.post.house.trial', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [HOUSE, { calYear: { gte: 2006 } }, { month: [4, 5, 6] }] },
    title: 'THE JUNIOR TRIAL', sub: 'The house track',
    beats: [
      'They ask you to start the junior trial: 1600 meters on the Galopprennbahn, the house track, sapphire-and-gold bunting snapping in the wind, twelve squires in the gates.',
      'You were one of the twelve once, with your sister in the gate beside you.',
      'You give the call. “Blink three.” “Aye,” say twelve voices. “Set,” you say, and sound the horn.',
      { if: DEAF, then: ['You don’t hear it. You see the smallest one, in gate four, flinch at it, hard.'], else: ['You keep your face still. The smallest one, in gate four, can’t. She flinches, hard.'] },
      'Her hands go up to her ears and down again before anyone but you has seen. That move used to be yours.',
      { choice: [
        { text: 'Find her afterwards.', do: { m: { worth: 2, stress: -2 }, stats: { charisma: 3 } },
          then: [
            'She’s on an upturned bucket behind the equipment shed, not crying, with her jaw set the way yours used to set.',
            'whisper1: I’m fine. It was just loud.',
            'player: It’s loud for me too.',
            'You show her the trick with the breath: out, hard, just before the bang, so it lands on empty lungs.',
            'She asks how you know.',
            'player: I came down the east stairs headfirst, years ago. After that everything was too loud. The horn worst of all. I raced four more times and lost all four, and they released me. So yeah. I know the trick.',
            'You’ve never told the whole thing out loud before, not in this house.',
          ] },
        { text: 'Leave her be. She’ll work it out.', do: { m: { stress: 2 } },
          then: ['She finishes ninth. You watch her walk back with her shoulders up around her ears, and you think about her for a week.'] },
      ] },
    ],
  },

  {
    id: 'luft.post.house.grave', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [HOUSE, { flag: 'motherDead' }, { month: 7 }, postFor(4), { met: 'konig' }] },
    title: 'JULY', sub: 'Behind the chapel',
    beats: [
      'Your stepmother, Spießkönig, is buried behind the chapel under a flat stone: her name, the house crest, and nothing else. The codex doesn’t hold with epitaphs.',
      'Your sister is there when you come around the corner. She doesn’t look up.',
      'She has a chess piece in her hand, a white knight worn smooth at the ears. She sets it on the stone.',
      'konig: She hated losing a knight.',
      { choice: [
        { text: 'Stand with her.', do: { bond: { konig: 4 }, m: { stress: -3 } },
          then: ['You stand next to her until the supper bell. She didn’t only mean chess, and you both know it. Neither of you leaves first.'] },
        { text: '“She never let go of my oath. Even when the codex let go of me.”', do: { bond: { konig: 5 }, m: { worth: 2 } },
          then: ['konig: She said you’d come back. Every Sunday at supper, the whole time you were in Japan. She said it to the elders, to annoy them.', 'The supper bell goes. She doesn’t move.', 'konig: I didn’t believe her.'] },
      ] },
    ],
  },

  // ───────────────────────── Tracen ─────────────────────────
  {
    id: 'luft.post.tracen.hisame', trigger: 'turn', group: 'post', priority: 42,
    when: { all: [TRACEN, postFor(2)] },
    title: 'THREE FILES', sub: 'Hisame’s office',
    beats: [
      'Hisame puts a file on the desk. Then another one. Then a third.',
      'trainer: Three first-years. One’s fast, one’s rich, one cries in the toilets between sets.',
      'player: Why are you telling me?',
      'trainer: Alumnae help with the juniors. It’s the deal for the free room. You signed it, kid. On a windowsill.',
      'trainer: They’re your problem now.',
      'player: I can barely look after myself.',
      'trainer: I know. Pick.',
      { choice: [
        { text: 'Take the one who cries.', do: { bond: { trainer: 3 }, stats: { charisma: 3 } }, then: ['trainer: Figured. She’s in the second-floor toilets right now.'] },
        { text: 'Take the fast one.', do: { stats: { speed: 3 } }, then: ['trainer: Course you did. She’s on the track.'] },
        { text: 'Take all three.', do: { bond: { trainer: 2 }, stats: { charisma: 4 }, m: { stress: 5 } },
          then: ['Hisame clicks the stopwatch once, for no reason.', 'trainer: Stupid. Fine. Monday, six a.m.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.tracen.oldest', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [TRACEN, { calYear: { gte: 2006 } }, { month: [9, 10] }] },
    title: 'THE OLDEST GIRL', sub: 'Dormitory B',
    beats: [
      'You’re the oldest girl in Dormitory B now. You find out when a first-year in the bath calls you senpai, what you call an older student, and you look around for whoever she means.',
      'The radiator in 214 still knocks. The first-years think it’s the ghost of a girl who failed out, and you haven’t told them otherwise.',
      { if: KHAN_214, then: ['Khan’s the second oldest, and she’s loving it. She blesses first-years in the corridor with a thumbprint of incense ash on the forehead, if they’ll let her, and calls every one of them “my little goat.”'] },
      { do: { stats: { charisma: 2 }, m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.post.tracen.stopwatch', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [TRACEN, { calYear: 2007 }, { month: [3, 4, 5] }] },
    title: 'THE SPARE', sub: 'Hisame’s office',
    beats: [
      'Hisame opens her desk drawer and takes out a stopwatch on a string. Not hers. A cheaper one, with a scratched face.',
      'trainer: My spare. You keep borrowing mine.',
      'player: I don’t borrow it.',
      'trainer: You look at it. Same thing.',
      'She hangs it around your neck herself and goes back to her entry forms.',
      { if: { seen: 'luft.trainer.eve.stopwatch' }, then: ['trainer: Don’t lose it. And don’t be a very good fifth.', 'Her own trainer gave her the dented one she wears, and now she’s given you one.'], else: ['trainer: Don’t lose it. It’s my only spare.'] },
      { do: { bond: { trainer: 4 }, m: { worth: 2 }, stats: { intelligence: 2 } } },
    ],
  },

  // ───────────────────────── Fuchu, under her own name ─────────────────────────
  {
    id: 'luft.post.free.flat', trigger: 'turn', group: 'post', priority: 45,
    when: { all: [FREE, postFor(1)] },
    title: 'KEY MONEY', sub: 'Fuchū',
    beats: [
      { if: KHAN_FLAT, then: [
        'You looked at nine apartments in a week. Khan had opinions about every one.',
        'The first was next to a graveyard, so no. She said heathens buried in the dark scream down there forever, and she wasn’t sleeping next to that. The fourth had a shrine on the corner, and she was praying at it before the agent found the key.',
      ], else: [
        'You looked at nine apartments in a week. The real estate agent drove you around in a tiny white van and talked about his knee the whole way.',
      ] },
      'The ninth was one room over a laundromat in Fuchū. You stood in it with the dryers going underneath and waited to hate it.',
      { if: LOUD, then: ['It hummed, and never stopped, but it was the same hum all day, low and even, with nothing sudden in it. After ten minutes you’d stopped noticing it.'],
        else: [{ if: DEAF, then: ['You felt the machines through the floorboards instead, a low, even shiver. You found you didn’t mind.'], else: ['It hummed. You found you didn’t mind.'] }] },
      '~ You paid the key money that afternoon. In Japan you hand the landlord a month’s rent as a thank-you for letting you in, and you never see it again.',
      { if: KHAN_FLAT, then: [
        'khan: Well? It’s this one, isn’t it? I can see it on your face!',
        'player: This one.',
        'Moving in took one van and four trips. The goddesses came separately, on Khan’s knees, in a taxi.',
        'She put them on the windowsill. You put your boots by the door. There’s nowhere else to put anything.',
        'khan: It’s a shoebox! It hums! And it’s ours, Lüft, nobody’s dorm and nobody’s rules. I can burn all the incense I like, and pray as loud as I like at four in the morning, and nobody can write me up for it. Thank the goddesses!',
        { do: { bond: { khan: 4 }, m: { stress: -6 } } },
      ], else: [
        'You signed for it with your own seal, the stamp people in Japan use instead of a signature, cut in katakana, the alphabet for foreign names.',
        'Moving in took one trip: a duffel bag, your boots, a box of race programs and a rice cooker from your grandmother.',
        'The first night you sat on the floor with the light off and the dryers going underneath, and nobody knocked.',
        { if: GREY, then: ['Nobody knocked the second night either. By the third you’d mostly stopped listening for it, and you didn’t feel free. You just felt alone on a floor.'], else: ['Nobody knocked the second night either, and it was wonderful! You lay on the floor and grinned at the ceiling.'] },
        { do: { m: { stress: -4, worth: 1 } } },
      ] },
    ],
  },
  {
    id: 'luft.post.free.mahjong', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [FREE, postFor(5), { notTrait: 'silence' }] },
    title: 'FRIDAY', sub: 'Fuchū · 23:40',
    beats: [
      'The man upstairs plays mahjong, a game of little picture tiles, every Friday with three friends. They play until two.',
      { if: LOUD, then: ['!! Mahjong tiles clatter through the ceiling above your bed.', 'Between hands they tip all the tiles onto a bare table and stir them, and through the ceiling it sounds like gravel poured straight into your skull.'],
        else: ['The tiles go down on a bare table, and you can hear every one through the ceiling.'] },
      { prompt: 'Half past eleven.', choice: [
        { text: 'Go up and knock.', do: { stats: { charisma: 3 }, m: { stress: -3 } },
          then: [
            'Four old men in a cloud of cigarette smoke, very sorry, very polite. One of them works the starting gates at Tokyo Racecourse on weekends, and he knows exactly who you are.',
            '~ “The German girl! You hated my gates. I could see it from the lever.”',
            'player: Still do.',
            'They’re one short next Friday. You sit in.',
            'After that they play on a felt mat, you lose a thousand yen a week to a man called Mr. Hara, and you can’t hear any of it from downstairs.',
          ] },
        { text: 'Earplugs, a pillow, and wait.', if: { owned: 'earplugs' }, do: { m: { stress: 3 } },
          then: ['The molded plugs take the edge off. The pillow takes the rest. You fall asleep at one, counting tiles.'] },
        { text: 'Bang on the ceiling with a broom.', do: { m: { stress: 2 } },
          then: ['There’s a silence upstairs. Then a single, very careful tile.', 'Then they carry on, more quietly, all four of them laughing.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.free.silks', trigger: 'turn', group: 'post', priority: 34, chance: 0.5,
    when: { all: [FREE, postFor(8)] },
    title: 'WHITE SILKS', sub: 'The laundromat · 01:00',
    beats: [
      'You wash your silks, the shirt and cap you race in, downstairs at one in the morning when the laundromat’s empty. Machine three. It doesn’t knock.',
      'Plain white, one teal line at the collar. You paid for them yourself, so you wash them by hand in the sink first, and then put them in the machine anyway.',
      'You sit on the bench and watch them go round.',
      { if: NUMB, then: ['Nothing is yours, the house always said. You watch the machine and wait to feel that it’s wrong. You don’t feel much of anything.'],
        else: ['Nobody’s colors. Nobody to send the results to, and nobody to take them off you. They go round in machine three, and they’re yours.'] },
      { do: { m: { stress: -4 }, stats: { willpower: 2 } } },
    ],
  },

  {
    // Japanese leases run two years, and renewing costs a month's rent.
    id: 'luft.post.free.renewal', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [FREE, { calYear: 2007 }, { month: 1 }, postFor(23)] },
    title: 'TWO YEARS', sub: 'The rental agency',
    beats: [
      'The lease is up. Leases in Japan run two years, and renewing costs a month’s rent on top of the rent, which the agent calls a formality.',
      { if: KHAN_FLAT, then: [
        'Khan reads the form out loud and gets angrier with every line.',
        'khan: Ninety thousand yen? For nothing? For a formality? I hope his teeth rot out of his head, one a month!',
        'You sign. She signs under you, in letters a centimeter high.',
        { do: { m: { money: -45000, stress: -2 }, bond: { khan: 2 } } },
      ], else: [
        'You sign it at his desk with your katakana seal. Two years. You hadn’t noticed it had been two years.',
        { if: GREY, then: ['You nearly don’t sign. You couldn’t have told him what you’d do instead.'] },
        { do: { m: { money: -90000 } } },
      ] },
    ],
  },

  // ───────────────────────── The noodle shop ─────────────────────────
  {
    id: 'luft.post.solo.kanda', trigger: 'turn', group: 'post', priority: 42,
    when: { all: [SOLO, postFor(2)] },
    title: 'THE TELEVISION', sub: 'Mrs. Kanda’s',
    beats: [
      'Mrs. Kanda, who owns the noodle shop under your room, has a television on a bracket over the counter. It’s usually on baseball or sumo.',
      'On Sunday afternoon you come down for noodles and it’s showing the racing.',
      'She doesn’t look at you.',
      '~ “My nephew likes it.”',
      'Her nephew isn’t here. He’s never here on Sundays. She put it on for you, and that’s as close as she’ll ever come to saying she’s on your side.',
      { if: LOUD, then: ['You eat. She turns it up one notch, looks at your ears, and turns it back down. She’s never asked about them. She’s noticed.'],
        else: ['You eat. She turns it up.'] },
      { do: { flags: { kandaTv: true }, m: { stress: -4 } } },
    ],
  },
  {
    id: 'luft.post.solo.trumpet', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [SOLO, postFor(4), { notTrait: 'silence' }] },
    title: 'THE TRUMPET', sub: 'The Tama riverbank · dawn',
    beats: [
      'The old man with the trumpet is still on the riverbank every morning, and he’s still very, very bad.',
      'Today he stops you. He’s about seventy, in a cardigan, with the case open at his feet.',
      '~ “My granddaughter gets married in October. I promised her ‘Ave Maria’ on this. I learned it when I was your age, and I’ve forgotten every single thing!”',
      'He plays you the first line to show you.',
      { if: LOUD, then: ['!! His trumpet goes flat a meter from your ear.'] },
      { choice: [
        { text: 'Tell him which note is flat.', do: { flags: { trumpetHelp: true }, stats: { intelligence: 2 } },
          then: [
            'player: The fourth one. Every time. You’re pinching it.',
            'He tries it again. Still flat, but this time he hears it, and his whole face goes bright.',
            'After that he’s there every morning, and so are you. Within a month you know he’s Mr. Sugawara, and he knows your splits.',
          ] },
        { text: 'Ask him to practice further down the river.', do: { m: { stress: -2 } },
          then: ['He moves four hundred meters downstream without a word of complaint. Some mornings the wind brings him back anyway.'] },
      ] },
      stamp('trumpetAt'),
    ],
  },
  {
    id: 'luft.post.solo.wedding', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [SOLO, { flag: 'trumpetHelp' }, { month: 10 }, since('trumpetAt', 6)] },
    title: 'AVE MARIA', sub: 'The Tama riverbank',
    beats: [
      'The Monday after the wedding, Mr. Sugawara is on the riverbank in a suit, which he has clearly slept in.',
      'He doesn’t say anything. He takes the trumpet out and plays it, the whole thing, once, all the way through.',
      { if: DEAF, then: ['You can’t hear a note of it. You watch his fingers come to the fourth note, and his face, and you know it’s right.'],
        else: ['The fourth note is right, dead right, and you stand there grinning at an old man in a slept-in suit.'] },
      'Then he bows very low, puts the trumpet away and walks home along the river. You never see him there again.',
      { do: { m: { worth: 2, stress: -6 } } },
    ],
  },

  // ───────────────────────── Shifts ─────────────────────────
  {
    id: 'luft.post.work.laundromat', pool: 'work', cooldown: 8,
    when: FREE,
    title: 'SERVICE WASHES', sub: 'The laundromat',
    beats: [
      'The laundromat owner pays you to fold the service washes on Thursday nights, the bags people drop off dirty and pick up clean.',
      'You fold them the way squires fold their kit in Bavaria, corners square, and nobody’s complained since you started.',
      { do: { m: { money: 6000 }, stats: { willpower: 2 } } },
    ],
  },
  {
    id: 'luft.post.work.kanda', pool: 'work', cooldown: 8,
    when: SOLO,
    title: 'THE SINK', sub: 'Mrs. Kanda’s',
    beats: [
      'Mrs. Kanda needs someone at the sink on Saturday nights. She pays in cash, and a bowl of noodles at closing.',
      'On good nights there’s an egg in it. She never mentions it. The egg is Mrs. Kanda saying thank you.',
      { do: { m: { money: 5000, stress: -3 } } },
    ],
  },
];

const PEOPLE = [
  // ───────────────────────── Where everyone went ─────────────────────────
  {
    id: 'luft.post.caviar.home', trigger: 'turn', group: 'post', priority: 44,
    when: { all: [POST, { calYear: 2005 }, { month: [1, 2] }, postFor(1), { met: 'caviar' }, { bond: 'caviar', gte: 20 }, { any: [{ notFlag: 'kcTogether' }, { flag: 'kcBroken' }] }, { notFlag: 'kcToldCaviar' }] },
    title: 'VICTORIA', sub: 'Caviar goes home',
    beats: [
      { if: { all: [HOUSE, DEAF] }, then: [
        'A fax comes through to the Institute office at six in the morning, from a hotel at Narita, where it’s two in the afternoon. The squire who brings it up has obviously read it.',
        '~ “It’s me! I’m going home! I wanted to say goodbye to somebody who wouldn’t make a fuss. You won’t, I know. That’s why it’s you. Sorry it’s a fax!”',
        '~ “They’re calling my flight. Sorry. Sorry!”',
      ], else: [{ if: HOUSE, then: [
        'The payphone by the boot room rings at six in the morning, two in the afternoon at Narita. A squire comes up to fetch you, and you go down in your socks.',
        'caviar: It’s me! I’m at Narita! I’m going home!',
        'caviar: Sorry, it’s early there, isn’t it? I wanted to say goodbye to somebody who wouldn’t make a fuss.',
        'player: I won’t make a fuss.',
        'caviar: I know! That’s why I rang you. Everybody else would cry, and then I’d cry, and I’ve already cried twice today. Once on the train. Once at the bag scale.',
        'They call her flight in the background. She says sorry about it, twice.',
        'player: Go on, Cavi’. Go home.',
      ], else: [
        'Black Caviar is going home to Victoria, in Australia, for good. Her racing’s done. You go out to Narita to see her off.',
        'She has four suitcases, and three of them are presents for her parents.',
        'caviar: I’m not going to cry. I decided on the train.',
        { if: { flag: 'caviarFameHelped' }, then: ['caviar: And there aren’t any photographers. I checked twice. I checked the toilets.'] },
        'She cries at the security gate. She apologizes to the security man, then to you, then hugs you so hard your ribs creak.',
        'caviar: Write to me, okay? Even if it’s boring. Especially if it’s boring! I want to know what you had for breakfast. Sorry. I’m going. I’m going now.',
        'She goes through without looking back. She told you on the train she couldn’t, because if she looked back she’d come back.',
      ] }] },
      { do: { bond: { caviar: 4 }, m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.post.caviar.letter', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [POST, { calYear: 2005 }, { month: [9, 10, 11] }, { met: 'caviar' }, { bond: 'caviar', gte: 20 }, { any: [{ notFlag: 'kcTogether' }, { flag: 'kcBroken' }] }, { notFlag: 'kcToldCaviar' }] },
    title: 'THIRTEEN CHICKENS', sub: 'A letter from Victoria',
    beats: [
      'A fat envelope from Australia with a koala on the stamp, addressed in her mum’s handwriting and corrected in hers, because her mum left the dots off your name.',
      '~ “I help with the little ones at the picnic races on Saturdays, the country races out here, in somebody’s paddock. Everybody knows who I am, but nobody minds, which is better than nobody knowing.”',
      '~ “We have thirteen chickens now! I named one of the new ones Eureka. She’s very grumpy and lays the best eggs. Sorry. That’s a compliment.”',
      '~ “Mum says thank you for looking after me. I said you didn’t, really. She said she can tell from how I talk about you.”',
      { if: GREY, then: ['You read it three times, then put it under your pillow.'] },
      { choice: [
        { text: 'Write back about something boring.', do: { bond: { caviar: 3 }, m: { stress: -3 } },
          then: ['Two pages about the weather and what you had for breakfast. It’s the easiest letter you’ve ever written.'] },
        { text: 'Keep it for later.', then: ['Later turns into a long time. Every time you see the koala on your desk, you feel bad.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.manowar.call', trigger: 'turn', group: 'post', priority: 38,
    // A phone call, so not once she's deaf.
    when: { all: [POST, { calYear: 2005 }, { month: [6, 7, 8] }, { met: 'manowar' }, { bond: 'manowar', gte: 20 }, { notFlag: 'mowDropped' }, { notTrait: 'silence' }] },
    title: 'A DOG CALLED TOKYO', sub: 'From America',
    beats: [
      { if: HOUSE, then: ['The office secretary fetches you out of breakfast. There’s a phone call for you from America. It’s one in the morning wherever Man O’ War is.'],
        else: ['Your keitai, your flip phone, rings at four in the morning with a number that’s far too long. It’s three in the afternoon in America.'] },
      'manowar: DUDE. Guess where I am.',
      'You hold the phone an inch off your ear.',
      'player: America.',
      'manowar: America! Okay, listen. I bought a truck. A red one! I’m learning Korean, which is hard, nobody tells you that. And I got a dog. His name’s Tokyo.',
      'player: You named your dog Tokyo?',
      'manowar: Duh! He’s super flashy. You’d get it if you saw him.',
      { if: { flag: 'mowNews', gte: 1 }, then: [
        'manowar: Anyway! I saw your result. In a newspaper, here! You’re in American newspapers, Bavaria, tiny, under the hog prices. Tell me EVERYTHING.',
        'You tell her. She screams at all the right parts, you hold the phone at arm’s length, and somewhere behind her Tokyo starts barking.',
        { do: { bond: { manowar: 4 }, m: { stress: -3 } } },
      ], else: [
        'manowar: So what’s new with you?',
        'You tell her. She says “cool” twice, and you can hear her losing interest from the other side of the world.',
        'manowar: Okay! Love you! Beat somebody famous!',
        { do: { bond: { manowar: 1 }, m: { stress: 2 } } },
      ] },
    ],
  },
  {
    id: 'luft.post.flora.chiba', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [POST, { calYear: 2005 }, { month: [6, 7, 8] }, { met: 'flora' }, { bond: 'flora', gte: 25 }] },
    title: 'FORTY GREENHOUSES', sub: 'Chiba',
    beats: [
      { if: HOUSE, then: [
        'A parcel from Chiba, where Flora works at her aunt’s plant nursery now: a brown glass bottle with a handwritten label, and a photograph of a dog with a tomato in his mouth.',
        '~ “For your pillow, sweetheart..! Lavender and something I’m not telling you. Kuri says hello. Kuri’s the dog. Eat something.”',
        { do: { bond: { flora: 3 }, m: { stress: -4 } } },
      ], else: [
        'Two trains and a bus that comes once an hour, out to Flora’s aunt’s plant nursery in Chiba. Forty greenhouses in rows, and Flora in the middle of them in a straw hat, waving a trowel.',
        'A dog runs at you with a tomato in his mouth. This is Kuri.',
        'flora: Sweetheart! You came all this way..! Are you eating? You’re not eating.',
        'player: I’m eating. Hi, Flora.',
        'She shows you every greenhouse. The last one is nothing but lavender, for the oil she bottles.',
        'flora: I sleep now! Eight hours! Nobody’s timing me, and the plants don’t care what I won. I didn’t know I was tired till I stopped. I’m happy out here, sweetheart. I really am..!',
        { if: LOUD, then: ['It’s very quiet out here. Wind on the plastic sheeting, the dog panting, a kettle somewhere. Nothing you have to brace for.'] },
        'flora: And you’re staying for supper. The last bus is at six-forty, and you’re missing it.',
        { do: { bond: { flora: 4 }, m: { stress: -8 } } },
      ] },
    ],
  },
  {
    id: 'luft.post.flight.plane', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [POST, { calYear: 2006 }, { month: [4, 5] }, { met: 'flight' }, { bond: 'flight', gte: 30 }] },
    title: 'ELEVEN MINUTES', sub: 'A farm strip in Ibaraki',
    beats: [
      { if: HOUSE, then: [
        'A padded envelope from Japan: a photograph of a small yellow airplane over a field of cabbages, taken from the ground, a bit crooked.',
        'On the back, in tiny capitals:',
        '~ “POWERED. 11 MIN. NOBODY SCREAMED.”',
        '~ And under that, crossed out, but not very hard: “wish you were there. nvm”',
        { do: { bond: { flight: 3 } } },
      ], else: [
        'Four keitai mails from Flight, texts on her flip phone, one after the other:',
        '~ “first flight saturday”',
        '~ “powered. a real engine. a real lawnmower engine”',
        '~ “farm strip near mito. near your grandparents?? i looked it up. i didn’t look it up”',
        '~ “nvm”',
        'On Saturday you take the Jōban line, the slow train up the coast to Ibaraki.',
        'The plane is yellow, smaller than a car, and held together with far more rivets than it needs.',
        { if: { flag: 'flightCrashed' }, then: ['She’s wearing a helmet this time, after the glider crash. You notice, and she notices you noticing, and goes red.'] },
        { if: LOUD, then: ['!! The lawnmower engine coughs and catches, ten meters away.'] },
        'She taxis to the end of the strip and turns around, and doesn’t look at you. Then she does, quickly, to check you’re still there.',
        'She’s in the air for eleven minutes.',
        'flight: Did you time it?',
        'player: No.',
        'flight: Doesn’t matter. I timed it. I wasn’t going to fly unless somebody came. That’s a joke.',
        'flight: That’s not a joke.',
        { choice: [
          { text: 'Take her to your grandparents’ for lunch.', do: { bond: { flight: 5 }, m: { stress: -4 } },
            then: ['Twenty minutes on the bus. Your grandmother feeds her three times. Flight is polite to her all afternoon and bows at the door, which you have never once seen her do for anybody.'] },
          { text: 'Help her push the plane back into the barn.', do: { bond: { flight: 3 }, stats: { strength: 2 } },
            then: ['flight: Mind the wing. Mind the OTHER wing.', 'You mind both wings. She tells you about the engine for an hour, and you don’t follow most of it, and she doesn’t care. She just wanted somebody to tell.'] },
        ] },
      ] },
    ],
  },

  // ───────────────────────── Ibaraki ─────────────────────────
  {
    id: 'luft.post.ibaraki.second', trigger: 'turn', group: 'post', priority: 44,
    when: { all: [JAPAN, { calYear: { gte: 2006 } }, { turn: [0, 1] }] },
    title: 'THE SECOND', sub: 'Ibaraki · New Year',
    beats: [
      { if: { flag: 'grandfatherWrote' }, then: ['You went on the second of January, the way your grandfather asked. The trains were full anyway.'],
        else: ['Your grandmother wrote in December: come for New Year, if you like. You went on the second, because the trains are packed on the first.'] },
      'Your grandmother made ozōni, the New Year soup with rice cakes in it. There was enough for three, and this year there were three.',
      'grandmother: You’re thin. Is that what they feed you in Tokyo?',
      'player: I eat.',
      'grandmother: Eat more.',
      { if: LOUD, then: ['The house was quiet. A clock, the kettle, your grandmother’s slippers on the tatami. You’d forgotten a house could be that quiet.'] },
      { if: { flag: 'grandfatherWrote' }, then: [
        'After lunch your grandfather took you outside to look at the kitchen roof, the one your money paid for.',
        'Neither of you said anything. You stood in the yard with your hands in your pockets and looked at it for ten minutes, the longest he’d ever spent with you on purpose.',
        'grandfather: Good roof.',
      ], else: [
        'Your grandfather said three words all day. One of them was your name, at the door, when you left.',
      ] },
      { if: GREY, then: ['You slept on the train home with your forehead on the window. It was the best sleep you’d had in a month.'] },
      { do: { m: { stress: -10, worth: 2 } } },
    ],
  },
  {
    id: 'luft.post.ibaraki.mito', trigger: 'turn', group: 'post', priority: 42,
    when: { all: [POST, { calYear: 2007 }, { month: [3, 4, 5] }] },
    title: 'MITO', sub: 'The hospital',
    beats: [
      { if: DEAF, then: [
        'A telegram from Ibaraki. Your grandmother has never sent a telegram in her life, and she paid by the word.',
        '~ “GRANDFATHER FELL OFF THE ROOF. FINE. VERY ANGRY. MITO HOSPITAL.”',
      ], else: [
        { if: HOUSE, then: ['The office secretary finds you in the yard. A call from Japan, at three in the afternoon, which is ten at night in Ibaraki, and your grandmother is never up at ten.'], else: ['Your grandmother rings. She never rings. It costs money to ring.'] },
        'grandmother: Your grandfather fell off the roof.',
        'player: What? Is he okay?',
        'grandmother: He’s fine. He’s very angry. He’s in Mito.',
      ] },
      { if: HOUSE, then: [
        { if: { notTrait: 'silence' }, then: ['They put him on the ward telephone. He says “Hm,” and then “The gutter,” and then gives the telephone back.'] },
        'A week later a letter comes in your grandmother’s hiragana, the plain round script she writes everything in: his hip, the nurses, the food. At the bottom, in brush, in a heavier, shaky hand:',
        '~ “Win something.”',
        { do: { m: { stress: 3, worth: 1 } } },
      ], else: [
        'You take the Jōban line up the coast that afternoon. He’s in a ward in Mito, the big town near them, with five other old men, his hip pinned, furious about the gutter.',
        'grandfather: The gutter.',
        'player: I know. Grandmother told me.',
        'When he sends you for his glasses, they’re on top of a stack of racing pages, each folded to one of your results. Every race since 2002, dated in his handwriting.',
        'He sees you see it.',
        'grandfather: Your grandmother keeps them.',
        { choice: [
          { text: 'Let him have that.', kind: true, then: ['You give him his glasses and say nothing. You stay until the nurses make you leave, and he grumbles about the gutter the whole time, and you’ve never liked him more.'], do: { m: { worth: 3, stress: -4 } } },
          { text: '“That’s your handwriting.”', then: ['grandfather: Hm.', 'He takes the top page, puts his glasses on, and reads it very seriously. It’s upside down. You don’t tell him.'], do: { m: { worth: 2, stress: -2 } } },
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ DIARY ═════════════════════════
const DIARY = [
  // Tied to scenes (once each, ahead of the mood pool).
  { id: 'd.post.ws', priority: 7, once: true, tone: 'flat', when: { seen: 'luft.post.ws.numbers' },
    text: 'Four hundred and twelve girls for twelve seats. I keep thinking about the four hundred who won’t get in, and how one of them is probably outside a gate somewhere tonight with nowhere to go, like I was.' },
  { id: 'd.post.kv.loss', priority: 7, once: true, tone: 'flat', when: { all: [{ seen: 'luft.post.kv.neck' }, { notFlag: 'konigBeatVenus' }] },
    text: 'Venus Paques beat Z. and then went round thanking everybody, her trainer, a steward, the man with the microphone, and then Z., who hated it. She’ll be up all night playing both sides of the board. I hope she lets herself go to bed.' },
  { id: 'd.post.kv.faced', priority: 8, once: true, tone: 'warm', when: { flag: 'kvFaced' },
    text: 'When did she stop? I don’t know. I was small. I remember her steel soles ringing on the frozen stones in the yard, and her laughing at me for loving the sound. I can’t remember the last time she laughed at anything. I think that’s the answer, and I hate it..!' },
  { id: 'd.post.kv.win', priority: 30, once: true, tone: 'warm', when: { flag: 'konigBeatVenus' },
    text: (ctx) => (ctx.state.traits.includes('numb')
      ? 'She did it. Venus spent the last 200 meters looking at her back. I read it twice to see if I’d feel more the second time. A bit. Enough to write down.'
      : 'She did it! Venus spent the last 200 meters looking at her back. I’ve been grinning at my wall for an hour, which isn’t like me at all, and I don’t care..!') },
  { id: 'd.post.khan.gone', priority: 7, once: true, tone: 'flat', when: { all: [HOUSE, { seen: 'luft.post.khan.wintergo' }, { month: 3 }, { not: { flag: 'khanFollowed', eq: 'house' } }] },
    text: 'Khan’s gone back to Tokyo. The guest room still smells of incense and burnt hair. I went in and sat on her bed for ten minutes, for no reason. Fine. For a reason. I miss her.' },
  { id: 'd.post.khan.letter', priority: 7, once: true, tone: 'flat', when: { seen: 'luft.post.khan.letter' },
    text: 'Eleven pages from Khan, three about the weather in Tokyo, which I couldn’t care less about, and I read those three twice. I miss her. If she ever reads this I’ll deny it.' },
  { id: 'd.post.caviar', priority: 7, once: true, tone: 'warm', when: { seen: 'luft.post.caviar.letter' },
    text: 'Caviar named a chicken after me. A grumpy one. Best eggs in Victoria. I’ve read that line nine times and laughed out loud every time.' },
  { id: 'd.post.roof', priority: 7, once: true, tone: 'warm', when: { all: [{ seen: 'luft.post.ibaraki.second' }, { flag: 'grandfatherWrote' }] },
    text: 'Grandfather showed me the roof. We stood in the yard with our hands in our pockets for ten minutes and said nothing, and I was happy the whole time. It’s a good roof.' },
  { id: 'd.post.duck', priority: 7, once: true, tone: 'warm', when: { all: [{ flag: 'roomAnswer', eq: 'duck' }, { notTrait: 'numb' }] },
    text: 'It’s a duck. Years I lay there looking at that stain and seeing Bavaria, because I wanted to, and it’s a duck! I laughed so hard I had to sit down on the floor..!' },
  // Where she lives.
  { id: 'd.post.house', priority: 3, cooldown: 24, tone: 'flat', when: HOUSE,
    text: [
      'Supper at the end of the long table again. Nobody sits next to me, which is fine, honestly, I’d only have to talk to them.',
      'Board twenty on Sunday. Z. played the Sicilian and I lost in forty moves. She said “better.” It was not better. I’ll take it.',
    ] },
  { id: 'd.post.house.khan', priority: 4, cooldown: 24, tone: 'warm', when: { all: [KHAN_HOUSE, { seen: 'luft.post.khan.bells' }] },
    text: 'Khan sang at the bells again. Two elders wrote to the bursar, and the bursar wrote to me. I put his letter under the goddesses, where she keeps the important things, and she said that was very respectful of me.' },
  { id: 'd.post.tracen', priority: 3, cooldown: 24, tone: 'flat', when: TRACEN,
    text: [
      'The first-years knock on 214 to ask things. Where the good showers are. How you stand in the gate. Whether it gets easier. I lie about the showers. I said it gets easier, and I don’t know if that was a lie too.',
      'Hisame let me hold the stopwatch for the first-years’ quarters. She didn’t say anything, and she took it back after. I think that was a ceremony.',
    ] },
  { id: 'd.post.free', priority: 3, cooldown: 24, tone: 'warm', when: FREE,
    text: (ctx) => {
      const s = ctx.state;
      if (s.flags.khanFollowed === 'free' && !s.flags.khanLeft) return 'Rent day. Khan sorted the coin jar into stacks of ten on the floor and blessed every stack, which took two hours, and I watched the whole thing. Rent day is my favorite day now, which is insane.';
      if (s.traits.includes('numb')) return 'Rent’s paid. My money, my legs, my silks. I keep waiting to feel proud about it.';
      return 'Rent’s paid. I paid it, with money I won with my own legs in my own silks..! Nobody’s stipend. I sat on the floor afterwards and laughed for ages.';
    } },
  { id: 'd.post.alone', priority: 2, cooldown: 30, tone: 'flat', when: { all: [FREE, { not: followed('free') }] },
    text: 'Nobody in the apartment but me and the dryers downstairs. I keep waiting for someone to tell me to turn the light off. Nobody does. I leave it on all night.' },
  { id: 'd.post.solo', priority: 3, cooldown: 24, tone: 'flat', when: SOLO,
    text: (ctx) => [
      ...(ctx.state.traits.includes('silence') ? [] : ['Mrs. Kanda’s extractor fan stopped at two. I lay there in the quiet for an hour afterwards. It was so nice.']),
      'Counted my own splits on the riverbank. No stopwatch. Probably got them wrong in my favor. Nobody to check, so they stand.',
    ] },
  // Depressed, numb.
  { id: 'd.post.grey', priority: 4, cooldown: 30, tone: 'dark', when: { all: [POST, GREY, { seen: 'luft.post.ws.numbers' }] },
    text: 'Everybody says the Program was a success. I was in it. I don’t know why that makes me feel further away from it instead of closer.' },
  { id: 'd.post.numb', priority: 4, cooldown: 30, tone: 'flat', when: { all: [POST, NUMB] },
    text: 'Somebody asked me if I miss the Program. I thought about it properly, the whole way home. I don’t know. That’s the honest answer, and it’s a bad one.' },
];

// ═════════════════════════ INNER VOICE ═════════════════════════
const VOICE = [
  { text: 'You came crawling back. Of course you did.', when: HOUSE },
  { text: 'Forty-one. Did you think they’d moved?', when: HOUSE, weight: 6 },
  { text: 'Look at the elders looking at her. You brought her here. That’s on you.', when: KHAN_HOUSE, after: ['khan'] },
  { text: 'A junior. Imagine trusting you with somebody’s child.', when: TRACEN },
  { text: '“Mine,” you told them. Nothing was ever yours.', when: FREE },
  { text: 'Seat seven went back to the girl from Lyon. Sensible of them.', when: SOLO },
  { text: 'Four hundred and twelve girls wanted what you had. Most of them would have kept it.', when: { all: [SOLO, { seen: 'luft.post.ws.numbers' }] } },
  { text: 'She found you drunk at a gate, dearie. She collects strays. It’s a hobby.', when: POST, after: ['director'] },
  { text: 'She did it without you. Don’t flatter yourself.', when: { all: [{ flag: 'konigBeatVenus' }, { flag: 'konigPlan', eq: 'own' }] }, after: ['konig'] },
  { text: 'Your idea. Write it down somewhere, because nobody else will.', when: { all: [{ flag: 'konigBeatVenus' }, { flag: 'konigPlan', eq: 'wait' }] }, after: ['konig'] },
  { text: 'Everyone is doing so well. Look at them all, doing well.', when: { all: [POST, GREY] } },
  { text: 'Nothing gets in now. Good. You were always too soft.', when: { all: [POST, NUMB] } },
];

export default {
  events: [...WS, ...KONIG_VENUS, ...KHAN, ...LIVES, ...PEOPLE],
  diary: DIARY,
  voice: VOICE,
};
