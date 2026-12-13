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
//
// Flags set here: kvLosses (races Venus won against König), kvLossAt (turn stamp), kvHollow (König
// beat her before she had a plan and won't count it), konigPlan ('wait' | 'own'), konigBeatVenus,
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
// The races they share in 2005 (cast.js); later years come from the auto-schedule.
const KV = {
  'king-george-vi-and-queen-elizabeth-stakes': { name: 'the King George', far: true },
  'grosser-preis-von-baden': { name: 'the Grosser Preis von Baden', near: true },
  'konigsstatten-kronungsrennen': { name: 'the Krönungsrennen', near: true },
  'prix-de-larc-de-triomphe': { name: 'the Arc', far: true },
};
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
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
  return {
    raceId: k.raceId, name: KV[k.raceId]?.name || k.race, grade: k.grade, k: k.place, v: v.place,
    ahead: k.place < v.place, ran, mine: ran ? mine.place : null,
  };
}
// If Lüft won it herself, it's her day, not theirs (story.js has the Venus beats for that).
const kvIs = (test) => ({ fn: (ctx) => { const m = kv(ctx); return !!m && !(m.ran && m.mine === 1) && test(m, ctx.game.state); } });

// Where she watches it from: in the race, at the rail, at a television, or nowhere (null).
function kvWatch(ctx, m) {
  const s = ctx.game.state;
  const v = KV[m.raceId] || {};
  if (m.ran) return [`You were in ${m.name} yourself, ${ord(m.mine)}, close enough to see all of it.`];
  if (s.career.hail === 'house') {
    if (v.near) return [`The Institute sends two buses of squires to ${m.name}. You watch from the rail with your hands in your pockets.`];
    return [`Forty squires crowd round the common-room television for ${m.name}. You stand at the back, by the door.`];
  }
  if (!v.far) return null;
  const loud = s.traits.includes('hyperacusis');
  let where;
  if (s.career.status === 'solo') {
    where = s.flags.kandaTv
      ? 'on Mrs. Kanda’s set over the counter, after closing, with the chairs up on the tables'
      : 'in a booth at the all-night manga café by Fuchu station, on a television the size of a lunchbox';
  } else if (s.career.hail === 'tracen') where = 'in the Dormitory B common room';
  else where = 'on the little television on top of your fridge';
  return [
    `${cap(m.name)} is on the satellite racing channel at ten to midnight, Tokyo time. You watch it ${where}.`,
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
        'The Director calls you into her office to show you a graph. She has drawn it in green felt-tip on the back of a cafeteria menu.',
        'director: Aha! Look at that line, dearie. Look at it go.',
      ] },
      { if: FREE, then: [
        'The Director finds you in the laundromat under your flat at nine at night, with a cafeteria menu folded in her coat pocket. You don’t ask how she knew where you live.',
        'There’s a graph on the back of it in green felt-tip. She holds it up over the folding table.',
      ] },
      { if: SOLO, then: [
        'The Director sits down next to you at Mrs. Kanda’s counter and orders the miso without looking at the menu. She’s been here before.',
        'She’s brought her own menu, from the Tracen cafeteria. There’s a graph on the back in green felt-tip.',
      ] },
      { if: HOUSE, then: [
        'A letter from Tokyo on Tracen paper. Folded inside it is a cafeteria menu with a graph on the back, in green felt-tip.',
      ] },
      'The line goes up. That’s all it does.',
      { if: HOUSE, then: [
        '~ “Four hundred and twelve applications for the second intake. For twelve seats! In 2001 we had nine, and two of them were the groundsman’s cousins.”',
        '~ “The board has stopped talking about selling the east dormitory. They tell me it was never serious. It was extremely serious, Ms. Germany.”',
        '~ “The first twelve did that. Don’t argue with me. I have a graph.”',
      ], else: [
        'director: Four hundred and twelve applications for the second intake. For twelve seats! In 2001 we had nine, and two of them were the groundsman’s cousins.',
        'director: The board wanted to sell the east dormitory for a car park. Now they tell me it was never serious.',
        'director: It was extremely serious.',
        { if: SOLO, then: [
          'player: I didn’t finish.',
          'director: You were in the first intake, dearie. Seat seven. The review doesn’t get to take that back.',
        ] },
        'director: The first twelve did that. Don’t argue with me. I have a graph.',
      ] },
      { prompt: 'You want to argue.', choice: [
        { text: 'Let her say it.', kind: true, req: { meter: 'worth', gte: 35 }, lockText: 'It’s about somebody else. Wait for it.', do: { m: { worth: 2, stress: -4 } },
          then: [{ if: HOUSE, then: ['You fold the menu into the back of your diary, graph side out.'], else: ['player: Okay.', 'director: Okay! She says okay. I’ll take okay.'] }] },
        { text: '“That was Man O’ War. And my sister.”', do: { m: { stress: -2 } },
          then: [{ if: HOUSE, then: ['You write back and tell her so. Her reply takes nine days and says “Nonsense,” with a small drawing of a flowerbed.'],
            else: ['director: Nonsense.', 'She draws a little flowerbed in the corner of the graph and won’t explain it.'] }] },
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
        'They announce the second intake in the great hall with the same brass band. The alumnae stand at the back. You stand at the very back.',
      ], else: [{ if: DEAF, then: [
        'You’re walking past the main gate when you see the brass band’s empty cases stacked on the great hall steps. The second intake. You stop, for no reason you’d say out loud.',
      ], else: [
        'You hear the second intake before you see it. The brass band in the great hall carries all the way to the main gate, where you’ve stopped for no reason you’d say out loud.',
      ] }] },
      { if: LOUD, then: [
        '!! THE TUBA. THEY KEPT THE FUCKING TUBA.',
        'Same player, by the sound of him. Three years and he hasn’t improved.',
      ] },
      { if: TRACEN, then: [
        'The new exchange students go up one at a time. Seat seven is a girl from Lyon.',
        'She takes the steps carefully, the way people do after a bad break, even though it’s had three years to mend.',
        'Afterwards she finds you in the corridor and shakes your hand much too hard.',
        '~ “You had my seat.”',
        'player: I kept it warm.',
        '~ “I watched your races on tape. In the hospital, and after.”',
        'She looks at you like you’re somebody she’s heard about. The last people who looked at you like that were in Bavaria, and they’d heard the wrong things.',
      ], else: [
        'A girl comes out of a side door in a brand-new Tracen jacket, lost, and asks you in careful English which way is the great hall.',
        'She walks like someone who broke a leg once, a long time ago.',
        'You point. She looks at you again, properly.',
        '~ “You are Lüft. Seat seven. I was supposed to be seat seven.”',
        'player: The girl from Lyon.',
        '~ “Yes. It’s mine now. I asked for it.”',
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
        'Hisame has three of the new exchange students running quarters. Between sets she sends them over to you, like paperwork she can’t be bothered with.',
        'trainer: Questions for the alumna. Make them good. She bites.',
      ], else: [
        'Word gets round. Three of the new exchange students turn up on the riverbank at dawn in brand-new Tracen tracksuits and stand in a row, waiting for you to finish stretching.',
        { if: SOLO, then: ['Somebody told them where to find you. You have a fair idea who. She owns a green felt-tip.'] },
      ] },
      'The first one wants to know how you deal with the gate, and the second asks about the press.',
      'The third doesn’t ask anything. She’s holding her own elbows. You know that one.',
      { prompt: 'They wait.', choice: [
        { text: 'Tell them how you got here.', kind: true, req: { meter: 'worth', gte: 45 }, lockText: 'The true answer has a bottle in it. Not for three kids you just met.',
          do: { flags: { juniorAdvice: 'truth' }, m: { worth: 2, stress: 4 }, stats: { charisma: 4 } },
          then: [
            'player: The first time the Director saw me, I was drunk outside the gates at two in the morning. It didn’t stop there. Not for a long time.',
            'player: If it gets like that, find someone with a key. Hisame. The Director. Anyone.',
            'Nobody says anything. The third girl lets go of her elbows.',
          ] },
        { text: 'Teach them how you stand in the gate.', do: { flags: { juniorAdvice: 'gate' }, stats: { charisma: 3, willpower: 2 } },
          then: [
            'You show them how to breathe out when the doors clang, so the sound lands on empty lungs. It’s the one useful thing the first year taught you.',
            { if: LOUD, then: ['You don’t tell them why you had to learn it.'] },
          ] },
        { text: 'Give them your splits and leave it there.', do: { flags: { juniorAdvice: 'splits' }, stats: { intelligence: 2 } },
          then: ['They copy the numbers down very seriously. The third girl writes nothing and watches you the whole time.'] },
      ] },
      { if: TRACEN, then: ['trainer: (afterwards, not looking up from the stopwatch) Not bad.'] },
    ],
  },
  {
    id: 'luft.post.ws.press', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [POST, { calYear: { gte: 2005 } }, { month: [10, 11] }, postFor(8)] },
    title: 'THE WAYFARING STARS', sub: 'The Saturday racing paper',
    beats: [
      'The Saturday racing paper gives a whole page to the Star Exchange Program’s first intake. Somebody at the paper has given you all a name: the Wayfaring Stars.',
      'There’s a photograph of the great hall in January 2002, the twelve of you in a row, squinting at the flashbulbs.',
      'The headline says the Program saved Tracen. The article underneath says it more carefully, and gives up being careful in the last paragraph.',
      '~ Man O’ War, USA. Black Caviar, retired to Victoria. Agnes Flight, Japan. Zugzwang König, Head of Estate, Königsstätten Bayern.',
      { if: SOLO, then: [
        '~ Eureka Lüft, Germany (withdrawn).',
        'They’ve spelled the umlaut right, at least. Someone must have argued for it.',
      ], else: [
        '~ Eureka Lüft, Germany.',
        'They’ve spelled the umlaut right. Someone must have argued for it.',
      ] },
      { if: HOUSE, then: ['Your sister leaves the page on your chair in the chess room, folded so your name is on the outside. She doesn’t mention it, all through the game.'] },
      { if: TRACEN, then: [
        'Somebody pins it up in the Dormitory B lobby. By evening somebody has drawn a crown on you, and somebody else a moustache on König.',
        { if: KHAN_214, then: ['Khan swears the crown was the goddesses. The moustache was definitely her.'] },
      ] },
      { if: FREE, then: ['The laundromat owner tapes it to the change machine and won’t take it down. People read about you while their sheets dry.'] },
      { if: SOLO, then: ['Mrs. Kanda cuts it out with the kitchen scissors and tapes it to the till, next to the health certificate.'] },
      { if: NUMB, then: ['You read it twice. It could be about anyone.'], else: [{ if: GREY, then: [{ if: HOUSE,
        then: ['You read it once, and leave it on the chair where she put it.'],
        else: ['You read it standing up in the konbini and put it back on the rack.'] }] }] },
      { do: { m: { standing: 5, stress: -2 } } },
    ],
  },
  {
    id: 'luft.post.ws.brochure', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [POST, { calYear: { gte: 2006 } }, { month: [2, 3] }] },
    title: 'PAGE FOUR', sub: 'The Tracen prospectus',
    beats: [
      { if: SOLO, then: [
        'The new Tracen prospectus comes out in February. Mrs. Kanda’s nephew brings a copy because his girlfriend is applying.',
        'You aren’t in it. Then you are: on the back page, in the group photo of the 2002 intake, the blur at the end of the row, half turned away.',
        'Someone has labelled the blur. Seat 7.',
      ], else: [
        'The new Tracen prospectus comes out in February. On page four there’s a photograph of you, coming off the final turn at Tokyo with your mouth open.',
        'The caption underneath says ANYONE CAN BELONG HERE.',
        { if: HOUSE, then: [
          'The Director posts ten copies to the Institute. By supper one is going round the squires’ table.',
          'whisper1: Is that the Duchess?',
          'whisper2: She looks happy.',
          'whisper1: She looks like she’s shouting.',
        ], else: [{ if: { notTrait: 'numb' }, then: ['You laugh out loud at it, once, like a cough.'] }] },
      ] },
      { if: { any: [KHAN_FLAT, KHAN_214] }, then: ['Khan buys nine copies and gives them away to strangers on the Keiō line.'] },
      { if: NUMB, then: ['You look at the girl in the photo for a long time. She looks like she was having a good day. You can’t remember it.'],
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
        'The rumour is that it’s lucky. Three of them want to touch the door frame before their debut.',
        'One stays behind after the others have gone, looking past you at the ceiling over your bed.',
        '~ “Is it true the stain looks like Bavaria? My roommate says it’s a duck.”',
      ], else: [
        'A letter, forwarded by the Director, from the girl who sleeps in your old bed in Room 214.',
        '~ “Dear Ms. Lüft. Everyone says the water stain on the ceiling over the left bed is shaped like Bavaria. I think it is a duck. My roommate says you will know. Please settle this.”',
      ] },
      { if: { seen: 'luft.inner.awake.stain' }, then: ['You’ve spent a lot of nights squinting at that stain.'] },
      { prompt: 'Bavaria, or a duck?', choice: [
        { text: '“Bavaria.”', do: { flags: { roomAnswer: 'bavaria' }, m: { stress: 2 } },
          then: [{ if: TRACEN, then: ['She looks up at it again and nods slowly, like you’ve told her something sad.'],
            else: ['You draw a little map in the margin to show where Königsstätten would be. Then you cross it out and send it anyway.'] }] },
        { text: '“A duck. It was always a duck.”', kind: true, req: { meter: 'worth', gte: 40 }, lockText: 'You’d have to stop squinting first.', do: { flags: { roomAnswer: 'duck' }, m: { worth: 3, stress: -4 } },
          then: ['You only ever saw Bavaria because you were looking for it.', { if: TRACEN, then: ['She grins. Her roommate owes her a canned coffee.'] }] },
        { text: '“Whatever you need it to be.”', do: { flags: { roomAnswer: 'yours' }, stats: { intelligence: 2 } },
          then: [{ if: TRACEN, then: ['She thinks about that harder than you meant her to.'], else: ['It’s a cop-out, and you know it, and you post it anyway.'] }] },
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
        '~ “Found a girl at the gates last night. Galway, this time. Sober, thank goodness. She reminded me of you anyway. I gave her a pork bun and a seat for the spring.”',
        '~ “They’ve voted for an intake every year now. Every year! I’ll need more gates.”',
        { if: NUMB, then: ['You read it twice, looking for the part that’s supposed to land.'], else: ['You read it on the east stairs and lose count of the steps.'] },
        { do: { m: { worth: 2, stress: -3 } } },
      ], else: [
        { if: TRACEN, then: ['You can’t sleep, so you walk the grounds.'], else: ['You’re walking home past Tracen at two in the morning, the long way.'] },
        'The Director is standing at the main gate with a konbini bag, looking at the empty street.',
        'director: Aha! Ms. Germany. Couldn’t sleep either?',
        'player: What are you doing out here?',
        'director: Checking. I walk the gates most nights. You’d be amazed who turns up.',
        'director: They’ve voted for an intake every year now. And the east dormitory’s getting a new roof. They were going to knock it down for a car park, you know.',
        { if: { seen: 'luft.post.ws.numbers' }, then: [
          'player: You said.',
          'director: I’ll say it again at my retirement party. Pork bun?',
        ], else: ['director: Pork bun?'] },
        'Two in the bag, still warm.',
        { prompt: 'You take one.', choice: [
          { text: 'Ask her why she let you in.', do: { m: { worth: 2 } },
            then: ['director: You hit that gate very fast, dearie. I thought, that one isn’t finished.', 'director: I was right. I’m nearly always right. Ask anyone except the board.'] },
          { text: 'Eat it and keep her company.', do: { m: { stress: -5 } },
            then: ['You stand at the gate together until the bag’s empty. Nobody turns up. She seems pleased about that too.'] },
        ] },
      ] },
    ],
  },
  {
    id: 'luft.post.ws.speech', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [JAPAN, { calYear: 2007 }, { month: 4 }] },
    title: 'A FEW WORDS', sub: 'The great hall · the intake ceremony',
    beats: [
      'The Director asks you to say a few words at the intake ceremony. You say no. She puts you on the programme anyway, between the brass band and the school song.',
      'Twelve new exchange students in the front row. The girl from Lyon is two rows back, with the rest of the second intake, grinning at you.',
      { if: DEAF, then: ['You can’t hear whether the microphone is on. You watch the front row to find out. It is.'],
        else: [{ if: LOUD, then: ['!! FUCK! WHO SET THIS THING UP?!', 'The microphone screams when you touch it. Everybody in the hall flinches. For once it isn’t only you.'] }] },
      'One of the twelve is sitting on her hands.',
      { prompt: 'The hall waits.', choice: [
        { text: 'Tell them how you came in.', if: { not: SOLO }, kind: true, req: { meter: 'worth', gte: 50 }, lockText: 'Tell a whole hall? You? Sit down.', do: { m: { worth: 3 }, stats: { charisma: 5 } },
          then: [
            'player: Five years ago the Director found me outside that gate at two in the morning, with nowhere to go. She gave me a seat anyway.',
            'player: If you came in carrying something, you can put it down here. Somebody will help. Somebody helped me.',
            'The girl sitting on her hands takes one of them out.',
          ] },
        { text: 'Tell them you didn’t finish.', if: SOLO, kind: true, req: { meter: 'worth', gte: 50 }, lockText: 'Tell a whole hall? You? Sit down.', do: { m: { worth: 3 }, stats: { charisma: 5 } },
          then: [
            'player: I didn’t finish the Program. They sent me down before the end.',
            'player: I’m still running. I live over a noodle shop and I’m still running. That’s all I came to say.',
            'Nobody claps for a second. Then the girl from Lyon does, much too loudly, and the hall catches it off her.',
          ] },
        { text: 'Read the card the Director wrote for you.', do: { stats: { charisma: 2 } },
          then: ['It says ANYONE CAN BELONG HERE in green felt-tip. You read it out. The tuba comes in early and drowns the end.'] },
      ] },
      'director: (afterwards) Aha! Short. I like short. The board likes short.',
      { do: { m: { stress: 3 } } },
    ],
  },
];

const KONIG_VENUS = [
  // ───────────────────────── König against Venus Paques ─────────────────────────
  {
    id: 'luft.post.kv.loss', trigger: 'turn', group: 'postKV', once: false, cooldown: 1, priority: 46,
    when: { all: [POST, { calYear: { gte: 2005 } }, { met: 'konig' }, { notFlag: 'konigBeatVenus' }, kvIs((m) => !m.ahead)] },
    title: 'THE FURLONG POLE', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const n = s.flags.kvLosses || 0;
      const house = s.career.hail === 'house';
      const seen = kvWatch(ctx, m);
      const plan = s.flags.konigPlan;
      const out = [];
      if (n === 0) {
        if (seen) {
          out.push(...seen,
            'König takes the lead in the first hundred metres, the way she always does. Nobody goes with her.',
            'Venus Paques sits two lengths behind her the whole way round, so relaxed she might be asleep.',
            'At the furlong pole Venus comes past. She doesn’t even look as if she’s hurrying.',
            m.k === 2 ? 'König is second.' : `König fades to ${ord(m.k)}.`);
        }
        if (house) {
          out.push('--', m.ran || KV[m.raceId]?.near
            ? 'Back at the Institute your sister goes straight to the chess room. At midnight she’s still there, playing both sides.'
            : 'Your sister gets home on the Monday and goes straight to the chess room. At midnight she’s still there, playing both sides.',
          'She doesn’t look up when you lean in the doorway.', 'konig: She waits.');
        } else {
          out.push(seen ? 'At four in the morning your keitai buzzes. Bavaria.' : `${cap(m.name)} isn’t on television in Japan. At four in the morning your keitai buzzes. Bavaria.`,
            `~ “${cap(ord(m.k))}.”`);
        }
      } else if (n === 1) {
        if (seen) {
          out.push(...seen);
          if (plan === 'wait') out.push('You see her try it at the thousand. She sits up and slows the field, and Venus Paques waits longer.');
          else if (plan === 'own') out.push('She goes for home much too early, and Venus Paques picks her up in the last hundred metres like something dropped.');
          else out.push('It goes the same way: König in front, Venus waiting, and then the furlong pole.');
          out.push(m.k === 2 ? 'Second again.' : `${cap(ord(m.k))}.`);
        } else {
          out.push(`You get ${m.name} from the back page of the paper, two days late: Venus Paques ${ord(m.v)}, König ${ord(m.k)}. The paper doesn’t say how.`);
        }
        if (house) out.push('This time the chess board stays in its box.');
        else out.push('Your keitai, at four in the morning:', '~ “Same.”');
      } else {
        if (seen) out.push(...seen);
        out.push(m.v === 1 ? `Venus Paques wins ${m.name}. König is ${ord(m.k)}.` : `${cap(m.name)}: Venus Paques ${ord(m.v)}, König ${ord(m.k)}.`);
        if (house) out.push('Nobody in the common room looks at you. You’re grateful.');
        else if (m.ran) out.push('You don’t stay for the presentation.');
        else out.push(seen ? 'You switch it off before the replay.' : 'You stop reading after the first line.');
      }
      out.push({ do: { add: { kvLosses: 1 }, bond: { konig: 2 } }, silent: true }, stamp('kvLossAt'));
      return out;
    },
  },
  {
    id: 'luft.post.kv.hollow', trigger: 'turn', group: 'postKV', priority: 46,
    when: { all: [POST, { calYear: { gte: 2005 } }, { met: 'konig' }, { notFlag: 'konigPlan' }, { notFlag: 'konigBeatVenus' }, kvIs((m, s) => m.ahead && m.k === 1 && (s.flags.kvLosses || 0) < 2)] },
    title: 'IT DOESN’T COUNT', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const seen = kvWatch(ctx, m);
      const there = m.ran || (s.career.hail === 'house' && KV[m.raceId]?.near);
      const out = [];
      if (seen) out.push(...seen, `König leads from the gate and is never caught. Venus Paques finishes ${ord(m.v)} and doesn’t seem to mind at all.`);
      else out.push(`You read about ${m.name} in the paper, two days late. König from the gate, never caught. Venus Paques ${ord(m.v)}.`);
      if (there) out.push('In the paddock afterwards Venus stretches like she’s just woken up from a nap.', 'venus: Congratulations, Head of Estate. I wasn’t in the mood today.');
      if (s.career.hail === 'house') out.push('--', 'konig: It doesn’t count.', 'player: You won.', 'konig: She let me.');
      else out.push('Your keitai, at four in the morning, from Bavaria:', '~ “Doesn’t count.”');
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
        'Sunday, board twenty. Your sister sets the pieces up and doesn’t touch them.',
        'konig: She doesn’t race me. She waits for me to finish.',
        'player: You lead from the first stride. She knows exactly where you are for twenty-four hundred metres. She can see your whole plan from behind it.',
        'konig: There is no other plan.',
        { prompt: 'The board is set.', choice: [
          { text: 'Push her king’s pawn one square, not two.', do: { flags: { konigPlan: 'wait' }, bond: { konig: 4 }, stats: { intelligence: 2 } },
            then: [
              'player: Then make her move first. Slow it down in the middle, so she has to come to you before she wants to.',
              'König looks at the pawn for a long time.',
              'konig: Wartezug.',
              'player: A waiting move. She hates it when somebody else picks the moment.',
              'konig: So do I.',
            ] },
          { text: '“Don’t lead. Sit behind her for once.”', do: { flags: { konigPlan: 'own' }, rivalry: { konig: 2 }, stats: { intelligence: 2 } },
            then: [
              'konig: No.',
              'That’s the whole answer. You knew it would be.',
              'She plays the game out in silence and wins in thirty-one moves. Around move twenty she stops looking at the board and starts looking at you, as if she’s working something out.',
            ] },
        ] },
      ], else: [
        'You can’t sleep, so you draw the race as a chess game on the back of a betting slip.',
        'A white pawn charges up the middle on the first move. A black queen sits on the back rank and doesn’t move at all until move forty.',
        { prompt: 'It’s obvious once it’s on paper.', choice: [
          { text: 'Draw the pawn one square forward instead of two, and post it to Bavaria.', do: { flags: { konigPlan: 'wait' }, bond: { konig: 4 }, stats: { intelligence: 2 } },
            then: [
              'It costs a hundred and ten yen to send a betting slip to Germany. The man at the post office counter weighs it twice anyway.',
              'Twelve days later, a postcard of the Institute chapel. One word on the back, in her hand:',
              '~ “Wartezug.”',
            ] },
          { text: 'Throw it away. She won’t take racing advice from you.', do: { flags: { konigPlan: 'own' }, m: { worth: -1 } },
            then: ['You put it in the bin under the sink. In the morning you nearly take it out again.', 'She’ll work it out herself. She usually does, the hard way.'] },
        ] },
      ] },
    ],
  },
  {
    id: 'luft.post.kv.triumph', trigger: 'turn', group: 'postKV', priority: 47,
    when: { all: [POST, { calYear: { gte: 2005 } }, { met: 'konig' }, { notFlag: 'konigBeatVenus' },
      { any: [{ flag: 'konigPlan' }, { flag: 'kvLosses', gte: 2 }] },
      kvIs((m) => m.ahead && m.k === 1 && m.grade === 'G1')] },
    title: 'LOOKING AT HER BACK', sub: 'König and Venus Paques',
    beats: (ctx) => {
      const s = ctx.game.state;
      const m = kv(ctx);
      const house = s.career.hail === 'house';
      const seen = kvWatch(ctx, m);
      const there = m.ran || (house && KV[m.raceId]?.near);
      const plan = s.flags.konigPlan;
      const out = [];
      if (seen) {
        out.push(...seen, 'König takes the lead from the gate, like always.');
        if (plan === 'wait') {
          out.push('At the thousand-metre pole she does something she has never done in a race in her life. She sits up, and the whole field slows down behind her.',
            'Venus Paques has to decide early. You watch her decide.',
            'She comes for König a long way out, and König goes again.');
        } else {
          out.push('Six hundred metres out she kicks for home, much too early, and keeps going.',
            'Venus Paques has to chase her the whole length of the straight.');
        }
        out.push('Venus Paques runs the last furlong looking at her back.');
        out.push(m.v === 2 ? `König wins ${m.name}. Venus is second.` : `König wins ${m.name}. Venus is ${ord(m.v)}.`);
        if (s.traits.includes('hyperacusis') && house && !m.ran && !KV[m.raceId]?.near) out.push('!! FORTY SQUIRES. ONE ROOM. CHRIST.', 'You don’t leave.');
        else if (house && !m.ran && !KV[m.raceId]?.near) out.push('The common room goes up like a bonfire. Squires on the furniture. Somebody is crying, and it isn’t you, probably.');
      } else {
        out.push(`${cap(m.name)} isn’t on television in Japan. You find out at four in the morning, from your keitai.`, '~ “Won.”');
        if (plan === 'wait') out.push('Ten minutes later, a second mail:', '~ “Wartezug.”');
      }
      if (there) {
        out.push('--', s.seen['luft.venus.card']
          ? 'In the unsaddling enclosure Venus Paques finds you, of all people, and looks you over the way she did the first time.'
          : 'In the unsaddling enclosure Venus Paques finds you, of all people, and looks you over as if she’s heard a great deal about you.');
        out.push(plan === 'wait' ? 'venus: Somebody taught her to wait. I wonder who.' : 'venus: Well. She learned to count.');
        if (plan === 'wait') out.push('Your sister passes you on her way to the presentation. She stops, and says very quietly, without turning round:', 'konig: Thank you.');
        else out.push('Your sister passes you on her way to the presentation. She doesn’t stop, but she touches your shoulder going by, once, which she hasn’t done since you were small.');
      } else if (house) {
        out.push('--', 'She comes home on the Tuesday. At the top of the east stairs she stops and nods to you, once.');
        if (plan === 'wait') out.push('konig: Wartezug.');
      } else if (seen) {
        out.push('At four in the morning your keitai buzzes. Bavaria.', '~ “Won.”');
        if (plan === 'wait') out.push('Ten minutes later, a second mail:', '~ “Wartezug.”');
      }
      if (s.traits.includes('numb')) out.push('You wait to feel it. Something comes, from a long way off, like a train you feel in the rails before you see it.');
      // Her idea won it: the house hears about that.
      const m2 = plan === 'wait' ? { stress: -6, worth: 2, honor: 2 } : { stress: -6, worth: 1 };
      out.push({ do: { flags: { konigBeatVenus: true }, bond: { konig: 6 }, m: m2, queue: { id: 'luft.post.kv.door', in: 2 } } });
      return out;
    },
  },
  {
    // The world sim never gave her the race: the year closes on it anyway.
    id: 'luft.post.kv.notyet', trigger: 'turn', group: 'postKV', priority: 40,
    when: { all: [POST, { calYear: { gte: 2007 } }, { month: 12 }, { flag: 'kvLosses', gte: 2 }, { notFlag: 'konigBeatVenus' }] },
    title: 'NEXT YEAR', sub: 'König and Venus Paques',
    beats: [
      { if: HOUSE, then: [
        'The last Sunday of the year. Board twenty. Your sister sets up the pieces, and then sets up a second board beside it, and moves nothing on either.',
        'konig: Next year.',
        'player: Next year.',
      ], else: [
        'A Christmas card from Bavaria, which has never happened before. A plain card, the chapel in snow.',
        'Inside, in her hand:',
        '~ “Next year.”',
        { if: { flag: 'konigPlan', eq: 'wait' }, then: ['The ink has pooled on the full stop. She held the pen there a long time.'] },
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
        'The racing page has gone from your sister’s door. She brought it back from Tokyo and pinned it up again the week she got home: Venus Paques winning the Arc in October 2002, with a small neat cross over her face.',
        'There’s a paler square on the wood where it was, and four pin holes.',
        'Neither of you mentions it. On Sunday she lets you have white.',
      ], else: [
        'A padded envelope from Bavaria. Inside is a racing page from October 2002, Venus Paques winning the Arc, with a small neat cross over her face and a pin hole in every corner.',
        'No note.',
        { choice: [
          { text: 'Pin it up over your bed.', then: ['It looks wrong on your wall. You leave it there anyway.'] },
          { text: 'Put it in the drawer with the letters.', then: ['It goes in with the others. There aren’t many, from her. You keep every one.'] },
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
        'Khan is back for the winter, with the same cardboard box and another return ticket for the end of February.',
        'The squires on the gate salute her now. Nobody remembers deciding to.',
      ], else: [{ if: { flag: 'khanLeft' }, then: [
        'Khan turns up at the Institute gate with three goddesses in a cardboard box and a return ticket for the end of February. She didn’t write to say she was coming.',
      ], else: [{ if: { all: [{ calYear: 2005 }, { month: [1, 2] }] }, then: [
        'Khan came over on your flight, “for the winter”, with a return ticket for the end of February that she showed to everyone at Narita, including a man mopping the floor.',
      ], else: [
        'Khan arrives for the winter with three goddesses in a cardboard box and a return ticket for the end of February, which she shows to the squires on the gate as if it were a passport.',
      ] }] }] },
      { if: { flag: 'khanVisits', lt: 1 }, then: [
        'The bursar puts her in the guest room at the end of the east corridor. There’s a crucifix over the bed. She turns it gently to face the window and explains to it that the view is better.',
        'Your sister passes her on the stairs and stops one step above her, which makes her very tall indeed.',
        'konig: You.',
        { if: { flag: 'khanLeft' }, then: ['khan: Me.'], else: ['khan: ME!'] },
        'By supper the elders have asked, in writing, how long the guest is staying.',
      ] },
      { if: { flag: 'khanLeft' }, then: [
        'She’s quieter than she used to be. She doesn’t bring the drum.',
        'You both pretend the guest room was always the plan.',
      ], else: [{ if: { flag: 'khanVisits', gte: 1 }, then: [{ random: [
        ['She has knitted you a scarf on the plane. It’s four metres long. She says it’s for both of you, in case.'],
        ['She’s brought a whole suitcase of mandarins through customs. Nobody can work out how.'],
        ['The guest room still has her incense in the curtains from last year. She sniffs them and says, “Home.”'],
      ] }], else: [{ if: { rstage: 'khan', eq: 2 }, then: [
        'On the first night she stands in your doorway for a long time, talking about the snow, and doesn’t come in, and doesn’t leave.',
      ], else: [
        'khan: A whole winter! Your sister’s face and the bells, every single day. The goddesses have never been so excited.',
      ] }] }] },
      { do: { add: { khanVisits: 1 }, bond: { khan: 4 }, m: { stress: -6 } } },
      stamp('khanVisitAt'),
    ],
  },
  {
    id: 'luft.post.khan.wintergo', trigger: 'turn', group: 'postKhan', once: false, cooldown: 20, priority: 51,
    when: { all: [KHAN_WINTER, { month: 2 }, { half: 'late' }, within('khanVisitAt', 8)] },
    title: 'RETURN TICKET', sub: 'Munich · departures',
    beats: [
      'You take her to the airport on the first bus. She wears her del, as a statement, and everyone on the bus stares, as a response.',
      { if: LOUD, then: ['!! WHO PUTS A FUCKING TANNOY OVER EVERY GATE.', 'Khan reaches round from behind and puts her hands over your ears, in the middle of the queue, and leaves them there until it stops.'] },
      'At security she turns round with her boarding pass in her hand.',
      { if: { rstage: 'khan', eq: 2 }, then: [
        'khan: Ask me something. Anything. Quickly, there’s a queue.',
        { choice: [
          { text: '“Stay.”', then: [
            'khan: Not like that. Not at a gate with my boarding pass in my hand and a man behind me holding a ski.',
            'khan: Ask me properly. Next winter. I’ll be here, I’m always here in winter. It’s practically a theology now.',
          ] },
          { text: '“Have a good flight.”', then: ['khan: Coward.', 'She says it very fondly, and goes.'] },
        ] },
      ], else: [
        'khan: Eat something green. Sleep. Don’t let that house make you hate yourself. I’ll know.',
        'khan: Same time next year.',
        'She sets off the metal detector, blesses it, and is gone.',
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
      '~ “Room 214 is very tidy. Too tidy. I have a new roommate from Osaka who says nothing and folds her socks. I bless her daily. She has not once thrown a pillow.”',
      '~ “I race on Sunday. I will not win. I hope you do, in your cold country with your tall sister, somewhere I can read about it.”',
      '~ “P.S. Nobody here is annoying enough. I have to do all of it myself.”',
      { choice: [
        { text: 'Write back.', do: { bond: { khan: 3 }, m: { stress: -2 } },
          then: ['Two pages. You put the weather in, to be fair to her. She never mentions it. You decide that means she kept it.'] },
        { text: 'Put it in the drawer.', then: ['It stays in the drawer. You know exactly where.'] },
      ] },
    ],
  },
  // ───────────────────────── Khan at home with her ─────────────────────────
  {
    id: 'luft.post.khan.bells', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: KHAN_HOUSE,
    title: 'HALF PAST FOUR', sub: 'The bell tower', card: false,
    beats: [
      'At 04:25 Khan is already on the bell-tower stairs with the drum under her arm and her breath smoking.',
      'khan: Your bells and my goddesses have been introduced. I want them to get along.',
      'The bells go at half past four, two of them, enormous.',
      { if: DEAF, then: ['You feel them in the stone. You feel her, too, singing next to you, through the hand she’s holding.'],
        else: [{ if: LOUD, then: ['!! JESUS. THE BELLS. AND HER.', 'She sings straight into them, louder than they are, and somehow the two noises cancel out into something you can stand.'],
          else: ['She sings straight into them, louder than they are.'] }] },
      'Somewhere below, a window opens and an elder shouts something about the codex.',
      'khan: (waving) GOOD MORNING!',
      { do: { bond: { khan: 3 }, m: { stress: -4, adaptation: 1 } } },
    ],
  },
  {
    id: 'luft.post.khan.board', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: { all: [KHAN_HOUSE, { met: 'konig' }] },
    title: 'BOARD TWENTY', sub: 'The chess room', card: false,
    beats: [
      'Khan challenges your sister to chess. Your sister accepts without looking up.',
      'Khan loses in fourteen moves. She praises your sister’s bishop at length, and asks for its name.',
      'konig: It’s a bishop.',
      'khan: A magnificent, merciless bishop. Again!',
      'She loses forty-one games in a row. By the last of them, your sister has started leaving the chair at board twenty pulled out for her.',
      { do: { bond: { khan: 2, konig: 2 } } },
    ],
  },
  {
    id: 'luft.post.khan.dryers', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: KHAN_FLAT,
    title: 'MIDNIGHT', sub: 'Over the laundromat', card: false,
    beats: [
      'At midnight the dryers downstairs stop, one at a time. Khan counts them down from the futon like a rocket launch.',
      'khan: Three. Two.',
      'The last one rattles, and stops.',
      'khan: There.',
      'She says it as if she did it herself.',
      { if: LOUD, then: ['In the quiet you can hear the fridge, a scooter two streets away, her breathing. You can hear yourself think. It’s fine. It’s actually fine.'] },
      { do: { bond: { khan: 3 }, m: { stress: -5 } } },
    ],
  },
  {
    id: 'luft.post.khan.firstyears', pool: 'evening:khan', once: true, chance: 0.6, priority: 1,
    when: KHAN_214,
    title: '05:02', sub: 'Room 214', card: false,
    beats: [
      'At 05:02 a first-year knocks on Room 214 to complain about the drum.',
      'Khan invites her in.',
      'Within a month there are four of them on the floor at five every morning, kneeling in a row in their pyjamas, and you’ve moved your bed to the other wall.',
      'khan: I’m not converting them. I’m giving them somewhere to be at five o’clock. Five o’clock is very lonely in a new country.',
      'You can’t argue with that. You were here at five o’clock in a new country once.',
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
      'Two squires in the boot room, younger than the pair who used to discuss your blood out in this corridor, and just as loud.',
      'whisper1: That’s her. The Duchess.',
      'whisper2: She’s not a duchess anymore.',
      'whisper1: My sister says somebody pushed her.',
      'whisper2: My sister says she jumped.',
      { prompt: 'They think you can’t hear them.', choice: [
        { text: '“I can hear you.”', do: { m: { honor: 2, stress: 2 } },
          then: ['They go white. In the morning one of them is outside your door to carry your kit, and won’t be told not to.'] },
        { text: '“Forty-one steps. I counted on the way down.”', do: { m: { honor: 1, stress: 4 } },
          then: ['Neither of them says anything else, ever, where you can hear it.', 'Which is everywhere.'] },
        { text: 'Take your boots and go.', do: { m: { stress: 2 } },
          then: ['You hear them start again before the door has closed. You let it close.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.house.stairs', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [HOUSE, postFor(4)] },
    title: 'FORTY-ONE', sub: 'The east staircase',
    beats: [
      'The east staircase has a carpet runner now, red, held down with brass rods. Somebody decided that after you.',
      'Your room is at the top of it. You climb it every day, and you count every time.',
      { if: LOUD, then: ['The rods tick under your boots, steel sole on brass, forty-one times.'], else: ['Forty-one.'] },
      { if: { flag: 'stairsClue' }, then: ['At thirty-nine you stop, the way you always stop, and listen for whatever it was. Nothing. There’s never anything.'] },
      { if: { met: 'konig' }, then: ['Today your sister is at the bottom when you reach the top. She waits until you’re off the last step before she starts up.'] },
      { do: { stats: { willpower: 3 }, m: { stress: 3, adaptation: 1 } } },
    ],
  },
  {
    id: 'luft.post.house.register', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [HOUSE, postFor(6)] },
    title: 'THE REGISTER', sub: 'The headmistress’s study',
    beats: [
      'The headmistress of the Institute keeps the house register on a lectern by her window. The register is older than the window.',
      'zwischenzug: Sit down.',
      'She opens it to the year you were released. There’s a red line through your name, ruled straight, with the section of the codex in the margin.',
      'Under it, in black ink that hasn’t had time to fade, your name again.',
      'zwischenzug: The house doesn’t correct its book. It adds to it.',
      { if: { flag: 'akademiNoticed' }, then: ['zwischenzug: I told you I would see that it noticed you. It has.'] },
      { choice: [
        { text: 'Ask who drew the red line.', do: { m: { honor: 2 } },
          then: ['zwischenzug: I did. It was the law, and I would do it again.', 'She taps the black line.', 'zwischenzug: This one too.'] },
        { text: 'Thank her.', do: { m: { honor: 1, worth: 1 } },
          then: ['zwischenzug: Don’t. It’s a book.', 'She closes it. She takes a little longer about it than she needs to.'] },
      ] },
      { do: { m: { honor: 3 } } },
    ],
  },
  {
    id: 'luft.post.house.trial', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [HOUSE, { calYear: { gte: 2006 } }, { month: [4, 5, 6] }] },
    title: 'THE JUNIOR TRIAL', sub: 'The house track',
    beats: [
      'They ask you to start the junior trial. 1600 metres on the house track, sapphire-and-gold bunting snapping in the wind, twelve squires in the gates.',
      'You were one of them once. Your sister was in the next stall.',
      'You ring the bell.',
      { if: DEAF, then: ['You don’t hear it. You see the smallest one in stall four flinch at it, hard.'], else: ['The smallest one, in stall four, flinches at it. Hard.'] },
      'Her hands go up to her ears and come down again before anybody but you has seen.',
      { choice: [
        { text: 'Find her afterwards.', do: { m: { worth: 2, stress: -2 }, stats: { charisma: 3 } },
          then: [
            'She’s sitting on an upturned bucket behind the stables, not crying, with her jaw set the way yours used to set.',
            'You show her the trick with the breath, so the bang lands on empty lungs.',
            'She asks how you know it. You tell her. It’s the first time you’ve said it in this house out loud.',
          ] },
        { text: 'Leave her be. She’ll work it out.', do: { m: { stress: 2 } },
          then: ['She finishes ninth. You watch her walk back with her shoulders up round her ears, and you think about it for a week.'] },
      ] },
    ],
  },

  {
    id: 'luft.post.house.grave', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [HOUSE, { flag: 'motherDead' }, { month: 7 }, postFor(4), { met: 'konig' }] },
    title: 'JULY', sub: 'Behind the chapel',
    beats: [
      'Spießkönig is buried behind the chapel under a flat stone: her name, the house crest, and nothing else. The codex doesn’t hold with epitaphs.',
      'Your sister is there when you come round the corner. She doesn’t look up.',
      'She has a chess piece in her hand, a white knight worn smooth at the ears. She sets it on the stone.',
      'konig: She hated losing a knight.',
      { choice: [
        { text: 'Stand with her.', do: { bond: { konig: 4 }, m: { stress: -3 } },
          then: ['You stand there until the bell goes for supper. Neither of you says anything, and neither of you leaves first.'] },
        { text: '“She never let go of my oath. Even when the codex let go of me.”', do: { bond: { konig: 5 }, m: { worth: 2 } },
          then: ['konig: She said you’d come back.', 'A long time passes.', 'konig: I didn’t believe her.'] },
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
      'trainer: Alumnae help with the juniors. It’s on the housing form. You signed it on a windowsill.',
      'trainer: They’re your problem now.',
      { choice: [
        { text: 'Take the one who cries.', do: { bond: { trainer: 3 }, stats: { charisma: 3 } }, then: ['trainer: Figured.'] },
        { text: 'Take the fast one.', do: { stats: { speed: 3 } }, then: ['trainer: Course you did.'] },
        { text: 'Take all three.', do: { bond: { trainer: 2 }, stats: { charisma: 4 }, m: { stress: 5 } },
          then: ['Hisame clicks the stopwatch once, for no reason.', 'trainer: Stupid. Fine.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.tracen.oldest', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [TRACEN, { calYear: { gte: 2006 } }, { month: [9, 10] }] },
    title: 'THE OLDEST GIRL', sub: 'Dormitory B',
    beats: [
      'You’re the oldest girl in Dormitory B now. You find out when a first-year calls you senpai in the bath and you look round for whoever she means.',
      'The radiator in 214 still knocks. They never fixed it. The first-years think it’s you.',
      { if: KHAN_214, then: ['Khan is the second oldest, and she is making the most of it.'] },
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
      'She hangs it round your neck herself and goes back to her entry forms.',
      { if: { seen: 'luft.trainer.eve.stopwatch' }, then: ['trainer: Don’t lose it. And don’t be a very good fifth.'], else: ['trainer: Don’t lose it.'] },
      { do: { bond: { trainer: 4 }, m: { worth: 2 }, stats: { intelligence: 2 } } },
    ],
  },

  // ───────────────────────── Fuchu, under her own name ─────────────────────────
  {
    id: 'luft.post.free.flat', trigger: 'turn', group: 'post', priority: 45,
    when: { all: [FREE, postFor(1)] },
    title: 'KEY MONEY', sub: 'Fuchu',
    beats: [
      { if: KHAN_FLAT, then: [
        'You looked at nine flats in a week. Khan had opinions about all of them.',
        'The first was too quiet, which she said meant a cemetery. The fourth had a shrine on the corner, and she was negotiating with it before the estate agent had found the key.',
      ], else: [
        'You looked at nine flats in a week. The estate agent drove you round in a tiny white van and talked the whole way.',
      ] },
      'The ninth was one room over a laundromat. You stood in it with the dryers going underneath and waited to hate it.',
      { if: LOUD, then: ['It hummed, and it never stopped humming, but it was the same hum all day, low and even. After ten minutes you found you could stand on top of it.'],
        else: [{ if: DEAF, then: ['You felt the machines through the floorboards, a low, even shiver. You found you didn’t mind.'], else: ['It hummed. You found you didn’t mind.'] }] },
      { if: KHAN_FLAT, then: [
        'khan: Well?',
        'player: This one.',
        'Moving in took one van and four trips, because the goddesses travel separately, on Khan’s knees, in a taxi.',
        'She put them on the windowsill over the street. You put your boots by the door. There’s nowhere else to put anything.',
        'khan: It’s a shoebox. It’s our shoebox. Thank the goddesses.',
        { do: { bond: { khan: 4 }, m: { stress: -6 } } },
      ], else: [
        'You signed for it with your own seal, in katakana, made the week before. The shop wanted three weeks to do it in kanji.',
        'Moving in took one trip. A duffel bag, your boots, a box of race programmes and a rice cooker from your grandmother.',
        'The first night you sat on the floor with the light off and the dryers going underneath, and nobody knocked.',
        { if: GREY, then: ['Nobody knocked the second night either. You’d stopped listening for it by the third, mostly.'], else: ['Nobody knocked the second night either. It was wonderful.'] },
        { do: { m: { stress: -4, worth: 1 } } },
      ] },
    ],
  },
  {
    id: 'luft.post.free.mahjong', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [FREE, postFor(5), { notTrait: 'silence' }] },
    title: 'FRIDAY', sub: 'Fuchu · 23:40',
    beats: [
      'The man upstairs plays mahjong on Fridays with three friends. They play until two.',
      { if: LOUD, then: ['!! CLACK. CLACK. CLACK. EVERY FUCKING TILE.', 'They shuffle by tipping the whole set out onto a bare table and stirring it with both hands. It sounds like gravel thrown at a window.'],
        else: ['The tiles go down on a bare table. Through the ceiling it sounds like somebody tidying gravel.'] },
      { prompt: 'Half past eleven.', choice: [
        { text: 'Go up and knock.', do: { stats: { charisma: 3 }, m: { stress: -3 } },
          then: [
            'Four men in their seventies in a cloud of cigarette smoke, very sorry, very polite. One of them is a retired jockey and knows exactly who you are.',
            'They’re one short next Friday. You sit in.',
            'After that they play on a felt mat, and you lose a thousand yen a week to a man called Mr. Hara, and you can’t hear any of it from downstairs.',
          ] },
        { text: 'Earplugs, a pillow, and wait.', if: { owned: 'earplugs' }, do: { m: { stress: 3 } },
          then: ['The moulded plugs take the edge off. The pillow takes the rest. You fall asleep at one, counting tiles.'] },
        { text: 'Bang on the ceiling with a broom.', do: { m: { stress: 2 } },
          then: ['There’s a silence upstairs. Then a single, very careful tile.', 'Then they carry on, more quietly, all of them laughing.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.free.silks', trigger: 'turn', group: 'post', priority: 34, chance: 0.5,
    when: { all: [FREE, postFor(8)] },
    title: 'WHITE SILKS', sub: 'The laundromat · 01:00',
    beats: [
      'You wash your own silks downstairs at one in the morning, when the laundromat’s empty. Machine three. It doesn’t knock.',
      'Plain white, one black line at the collar. You paid for them, so you wash them by hand first, in the sink, and then put them in anyway.',
      'You sit on the bench and watch them go round.',
      { if: NUMB, then: ['Nothing’s yours, the house always said. You look at the machine and wait to feel that it’s wrong. You don’t feel much of anything.'],
        else: ['Nobody’s colours. Nobody to send the results to, and nobody to take them off you.'] },
      { do: { m: { stress: -4 }, stats: { willpower: 2 } } },
    ],
  },

  {
    // Japanese leases run two years, and renewing costs a month's rent.
    id: 'luft.post.free.renewal', trigger: 'turn', group: 'post', priority: 38,
    when: { all: [FREE, { calYear: 2007 }, { month: 1 }, postFor(23)] },
    title: 'TWO YEARS', sub: 'The letting agent',
    beats: [
      'The lease is up. Renewing it costs a month’s rent on top of the month’s rent, which the agent calls a formality.',
      { if: KHAN_FLAT, then: [
        'Khan reads the renewal form aloud in the voice of the Second Goddess, who has never heard of a formality and doesn’t care for it.',
        'You sign. She signs under you, in letters a centimetre high.',
        { do: { m: { money: -45000, stress: -2 }, bond: { khan: 2 } } },
      ], else: [
        'You sign it at his desk with your katakana seal. Two years. You hadn’t noticed it had been two years.',
        { if: GREY, then: ['You nearly don’t sign. You couldn’t have said what you’d do instead.'] },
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
      'Mrs. Kanda has a television on a bracket over the counter. It shows baseball, sumo or the weather, in that order of importance.',
      'On Sunday afternoon you come down for noodles and it’s showing the racing.',
      'She doesn’t look at you.',
      '~ “My nephew likes it.”',
      'Her nephew isn’t here. He’s never here on Sundays.',
      { if: LOUD, then: ['You eat. She turns it up one notch, looks at you, and turns it back down. She never says anything about it.'],
        else: ['You eat. She turns it up.'] },
      { do: { flags: { kandaTv: true }, m: { stress: -4 } } },
    ],
  },
  {
    id: 'luft.post.solo.trumpet', trigger: 'turn', group: 'post', priority: 40,
    when: { all: [SOLO, postFor(4), { notTrait: 'silence' }] },
    title: 'THE TRUMPET', sub: 'The Tama riverbank · dawn',
    beats: [
      'The man with the trumpet is still on the riverbank every morning. He is still very bad.',
      'Today he stops you. He’s about seventy, in a cardigan, with the case open at his feet. Nobody has ever put a coin in it.',
      '~ “My granddaughter gets married in October. I promised her ‘Ave Maria’ on this. I learned it when I was your age. I’ve forgotten everything.”',
      'He plays you the first line to show you.',
      { if: LOUD, then: ['!! JESUS CHRIST. THAT NOTE.'] },
      { choice: [
        { text: 'Tell him which note is flat.', do: { flags: { trumpetHelp: true }, stats: { intelligence: 2 } },
          then: [
            'player: The fourth one. Every time. You’re pinching it.',
            'He tries it again. It’s still flat, but now he can hear that it is, which is a start.',
            'He comes every morning. So do you. Within a month you know his name is Mr. Sugawara, and he knows your splits.',
          ] },
        { text: 'Ask him to practise further down the river.', do: { m: { stress: -2 } },
          then: ['He moves four hundred metres downstream without a word of complaint. Some mornings the wind brings him back anyway.'] },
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
        else: ['The fourth note is right.'] },
      'Then he bows to you, very low, and puts the trumpet in the case, and you never see him on the riverbank again.',
      { do: { m: { worth: 2, stress: -6 } } },
    ],
  },

  // ───────────────────────── Shifts ─────────────────────────
  {
    id: 'luft.post.work.laundromat', pool: 'work', cooldown: 8,
    when: FREE,
    title: 'SERVICE WASHES', sub: 'The laundromat',
    beats: [
      'The laundromat owner pays you to fold the service washes on Thursday nights. Strangers’ shirts, strangers’ socks.',
      'Once, a wedding dress. You fold it like a flag.',
      { do: { m: { money: 6000 }, stats: { willpower: 2 } } },
    ],
  },
  {
    id: 'luft.post.work.kanda', pool: 'work', cooldown: 8,
    when: SOLO,
    title: 'THE SINK', sub: 'Mrs. Kanda’s',
    beats: [
      'Mrs. Kanda needs someone at the sink on Saturday nights. She pays in cash, and a bowl of noodles at closing.',
      'Tonight there’s an egg in it. That’s how you know you did well.',
      { do: { m: { money: 5000, stress: -3 } } },
    ],
  },
];

const PEOPLE = [
  // ───────────────────────── Where everyone went ─────────────────────────
  {
    id: 'luft.post.caviar.home', trigger: 'turn', group: 'post', priority: 44,
    when: { all: [POST, { calYear: 2005 }, { month: [1, 2] }, postFor(1), { met: 'caviar' }, { bond: 'caviar', gte: 20 }] },
    title: 'VICTORIA', sub: 'Caviar goes home',
    beats: [
      { if: { all: [HOUSE, DEAF] }, then: [
        'A fax comes through to the Institute office at six in the morning, from a hotel at Narita. The squire who brings it up is trying hard not to have read it.',
        '~ “It’s me! I’m going home! I wanted to say goodbye to somebody who wouldn’t make a fuss. I know you won’t. That’s why it’s you.”',
        '~ “They’re calling my flight. Sorry. Sorry!”',
      ], else: [{ if: HOUSE, then: [
        'The payphone by the boot room rings at six in the morning. A squire comes up to fetch you, and you go down in your socks.',
        'caviar: It’s me! I’m at Narita! I’m going home!',
        'caviar: I wanted to say goodbye to somebody who wouldn’t make a fuss.',
        'player: I won’t make a fuss.',
        'caviar: I know. That’s why I rang you.',
        'They call her for boarding in the background. She says sorry to you about it, twice.',
      ], else: [
        'Black Caviar is going home to Victoria. You go to Narita to see her off.',
        'She has four suitcases, and three of them are presents for her parents.',
        'caviar: I’m not going to cry. I decided on the train.',
        { if: { flag: 'caviarFameHelped' }, then: ['caviar: And there aren’t any photographers. I checked twice. I checked the toilets.'] },
        'She cries at the security gate. She apologises to the security man for it, and then to you, and then hugs you so hard your ribs creak.',
        'caviar: Write to me. Even if it’s boring. Especially if it’s boring.',
        'She goes through without looking back. If she looks back, she’ll come back. She told you that on the train too.',
      ] }] },
      { do: { bond: { caviar: 4 }, m: { stress: -2 } } },
    ],
  },
  {
    id: 'luft.post.caviar.letter', trigger: 'turn', group: 'post', priority: 36,
    when: { all: [POST, { calYear: 2005 }, { month: [9, 10, 11] }, { met: 'caviar' }, { bond: 'caviar', gte: 20 }] },
    title: 'THIRTEEN CHICKENS', sub: 'A letter from Victoria',
    beats: [
      'A fat envelope from Australia with a koala on the stamp, addressed in her mum’s handwriting and then corrected in hers.',
      '~ “I help with the little ones at the picnic races on Saturdays. Everybody here knows who I am, but nobody minds, which is better than nobody knowing.”',
      '~ “We have thirteen chickens now. I named one of the new ones Eureka. She is very grumpy and lays the best eggs. Sorry. That’s a compliment.”',
      '~ “Mum says thank you for looking after me. I said you didn’t, really. She said she can tell from how I talk about you.”',
      { if: GREY, then: ['You read it three times. Then you put it under your pillow, which is a stupid place for a letter.'] },
      { choice: [
        { text: 'Write back about something boring.', do: { bond: { caviar: 3 }, m: { stress: -3 } },
          then: ['You write two pages about the weather and what you had for breakfast. It’s the easiest letter you’ve ever written.'] },
        { text: 'Keep it for later.', then: ['Later turns into a long time. You keep the letter in the meantime.'] },
      ] },
    ],
  },
  {
    id: 'luft.post.manowar.call', trigger: 'turn', group: 'post', priority: 38,
    // A phone call, so not once she's deaf.
    when: { all: [POST, { calYear: 2005 }, { month: [6, 7, 8] }, { met: 'manowar' }, { bond: 'manowar', gte: 20 }, { notFlag: 'mowDropped' }, { notTrait: 'silence' }] },
    title: 'A DOG CALLED TOKYO', sub: 'From America',
    beats: [
      { if: HOUSE, then: ['The office secretary fetches you to the telephone with a face like a shut door. An American, she says, who doesn’t believe in time differences.'],
        else: ['Your keitai rings at four in the morning with a number that’s far too long.'] },
      'manowar: DUDE. Guess where I am.',
      'player: America.',
      'manowar: America! Okay, you guessed it. Okay. I bought a truck. I’m learning the banjo. I ran a race last week with a sponsor nobody can pronounce, and I got a dog. The dog is called Tokyo.',
      { if: { flag: 'mowNews', gte: 1 }, then: [
        'manowar: Anyway, I saw your result. In a newspaper! Here! You’re in American newspapers, small, at the bottom. Tell me EVERYTHING.',
        'You tell her. She shouts at all the right places, so loudly you hold the phone at arm’s length.',
        { do: { bond: { manowar: 4 }, m: { stress: -3 } } },
      ], else: [
        'manowar: So what’s new with you?',
        'You tell her. She says “cool” twice. You can hear her losing interest from the other side of the Pacific.',
        'manowar: Okay! Love you! Win something!',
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
        'A parcel from Chiba: a brown glass bottle with a handwritten label, and a photograph of a dog with a tomato in his mouth.',
        '~ “For your pillow, sweetheart. Lavender and something I’m not telling you. Kuri says hello. Eat something.”',
        { do: { bond: { flora: 3 }, m: { stress: -4 } } },
      ], else: [
        'Two trains and a bus that comes once an hour. Forty greenhouses in rows, and Flora in the middle of them in a straw hat, waving a trowel.',
        'A dog runs at you with a tomato in his mouth. This is Kuri.',
        'flora: Sweetheart! You came all this way. Are you eating? You’re not eating.',
        'She shows you every greenhouse. In the last one there’s nothing but lavender, rows and rows of it, for the little brown bottles.',
        { if: LOUD, then: ['It’s very quiet out here. Wind on the plastic sheeting, the dog panting, a kettle somewhere. Nothing you have to brace for.'] },
        'flora: Stay for supper. You’re staying for supper.',
        'You stay for supper.',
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
        'A padded envelope from Japan. A photograph of a small yellow aeroplane over a field of cabbages, taken from the ground, a bit crooked.',
        'On the back, in tiny capitals:',
        '~ “POWERED. 11 MIN. NOBODY SCREAMED.”',
        '~ “nvm”',
        { do: { bond: { flight: 3 } } },
      ], else: [
        'Four keitai mails from Flight, one after the other:',
        '~ “first flight saturday”',
        '~ “powered. a real engine. a real lawnmower engine”',
        '~ “farm strip near mito. near your grandparents?? i looked it up. i didn’t look it up”',
        '~ “nvm”',
        'You take the Jōban line on Saturday.',
        'The plane is yellow, smaller than a car, and held together with a great many more rivets than it needs.',
        { if: { flag: 'flightCrashed' }, then: ['She’s wearing a helmet this time. You notice, and she notices you noticing.'] },
        { if: LOUD, then: ['!! FUCK. IT’S A LAWNMOWER WITH WINGS.'] },
        'She taxis to the end of the strip and turns round, and doesn’t look at you. Then she does.',
        'She’s in the air for eleven minutes.',
        'flight: Did you time it?',
        'player: No.',
        'flight: Doesn’t matter. I timed it. I wasn’t going to fly unless somebody came. That’s a joke.',
        'flight: That’s not a joke.',
        { choice: [
          { text: 'Take her to your grandparents’ for lunch.', do: { bond: { flight: 5 }, m: { stress: -4 } },
            then: ['Twenty minutes on the bus. Your grandmother feeds her three times. Flight is polite to her the whole afternoon, which you have never once seen her be to anyone.'] },
          { text: 'Help her push the plane back into the barn.', do: { bond: { flight: 3 }, stats: { strength: 2 } },
            then: ['flight: Mind the wing. Mind the OTHER wing.', 'You mind both wings. She tells you about the engine for an hour, and you don’t follow most of it, and she doesn’t mind.'] },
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
      { if: { flag: 'grandfatherWrote' }, then: ['You went on the second, the way he asked. The trains were full anyway.'],
        else: ['Your grandmother wrote in December: come for New Year, if you like. You went on the second, because the trains are full on the first.'] },
      'Your grandmother made ozōni. There was enough for three, and this time there were three.',
      'grandmother: You’re thin. Is that what they feed you in Tokyo?',
      { if: LOUD, then: ['The house was quiet in the way old houses are. A clock, the kettle, your grandmother’s slippers on the tatami. You’d forgotten.'] },
      { if: { flag: 'grandfatherWrote' }, then: [
        'After lunch your grandfather took you outside to look at the roof.',
        'He didn’t say anything about it. You didn’t either. You stood in the yard with your hands in your pockets and looked at it for a long time.',
        'grandfather: Good roof.',
      ], else: [
        'Your grandfather said three words all day. One of them was your name.',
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
        'A telegram from Ibaraki. Your grandmother has never sent a telegram in her life.',
        '~ “GRANDFATHER FELL OFF THE ROOF. FINE. VERY ANGRY. MITO HOSPITAL.”',
      ], else: [
        { if: HOUSE, then: ['The office secretary comes to find you. A call from Japan.'], else: ['Your grandmother rings. She never rings. It costs money to ring.'] },
        'grandmother: Your grandfather fell off the roof.',
        'grandmother: He’s fine. He’s very angry. He’s in Mito.',
      ] },
      { if: HOUSE, then: [
        { if: { notTrait: 'silence' }, then: ['They put him on the ward telephone. He says “Hm,” and then “The gutter,” and then gives the telephone back.'] },
        'A week later a letter comes in your grandmother’s hiragana: his hip, the nurses, the food. At the bottom, in brush, a heavier hand, quite shaky:',
        '~ “Win something.”',
        { do: { m: { stress: 3, worth: 1 } } },
      ], else: [
        'You take the Jōban line the same afternoon. He’s in a ward with five other old men, his hip pinned, furious about the gutter.',
        'grandfather: The gutter.',
        'player: I know. Grandmother told me.',
        'When he sends you to get his glasses from the bedside cabinet, they’re on top of a stack of racing pages, folded to your results. Every one since 2002. The dates are in his handwriting.',
        'He sees you see it.',
        'grandfather: Your grandmother keeps them.',
        { choice: [
          { text: 'Let him have that.', kind: true, then: ['You give him his glasses. Neither of you says anything else about it, and you stay until the nurses make you leave.'], do: { m: { worth: 3, stress: -4 } } },
          { text: '“That’s your handwriting.”', then: ['grandfather: Hm.', 'He takes the top page, puts his glasses on, and reads it for a long time. It’s upside down.'], do: { m: { worth: 2, stress: -2 } } },
        ] },
      ] },
    ],
  },
];

// ═════════════════════════ DIARY ═════════════════════════
const DIARY = [
  // Tied to scenes (once each, ahead of the mood pool).
  { id: 'd.post.ws', priority: 7, once: true, tone: 'flat', when: { seen: 'luft.post.ws.numbers' },
    text: 'Four hundred and twelve. I keep thinking about the twelve who’ll get in, and the four hundred who won’t, and how one of them is probably sitting at a gate somewhere tonight.' },
  { id: 'd.post.kv.loss', priority: 7, once: true, tone: 'flat', when: { all: [{ seen: 'luft.post.kv.loss' }, { notFlag: 'konigBeatVenus' }] },
    text: 'Venus again. Z. will be playing both sides of the board tonight. I hope she at least lets herself lose to herself.' },
  { id: 'd.post.kv.win', priority: 30, once: true, tone: 'warm', when: { flag: 'konigBeatVenus' },
    text: (ctx) => (ctx.state.traits.includes('numb')
      ? 'She did it. Venus ran the last furlong looking at her back. I read it twice to see if I’d feel more the second time. A bit. Enough to write down.'
      : 'She did it. Venus ran the last furlong looking at her back. I’ve been grinning at a wall for an hour, which isn’t like me at all, and I don’t care..!') },
  { id: 'd.post.khan.gone', priority: 7, once: true, tone: 'flat', when: { all: [HOUSE, { seen: 'luft.post.khan.wintergo' }, { month: 3 }, { not: { flag: 'khanFollowed', eq: 'house' } }] },
    text: 'Khan’s gone back to Tokyo. The guest room still smells of incense. I went in and sat on the bed for ten minutes, for no reason, and then I left.' },
  { id: 'd.post.khan.letter', priority: 7, once: true, tone: 'flat', when: { seen: 'luft.post.khan.letter' },
    text: 'Eleven pages from Khan. Three about the weather. I read the weather ones twice.' },
  { id: 'd.post.caviar', priority: 7, once: true, tone: 'warm', when: { seen: 'luft.post.caviar.letter' },
    text: 'There’s a chicken in Victoria called Eureka. She’s grumpy and she lays the best eggs. I don’t know what to do with that information, so I’m writing it down.' },
  { id: 'd.post.roof', priority: 7, once: true, tone: 'warm', when: { all: [{ seen: 'luft.post.ibaraki.second' }, { flag: 'grandfatherWrote' }] },
    text: 'Grandfather showed me the roof. We stood in the yard and looked at it with our hands in our pockets for ten minutes. Best conversation we’ve ever had.' },
  { id: 'd.post.duck', priority: 7, once: true, tone: 'warm', when: { all: [{ flag: 'roomAnswer', eq: 'duck' }, { notTrait: 'numb' }] },
    text: 'It’s a duck. Years I looked at that ceiling and saw Bavaria, and it’s a duck. I laughed so hard I had to sit down on the floor..!' },
  // Where she lives.
  { id: 'd.post.house', priority: 3, cooldown: 24, tone: 'flat', when: HOUSE,
    text: [
      'Supper at the end of the long table again. Nobody sits next to me, which is fine, honestly, I’d only have to talk to them.',
      'Board twenty on Sunday. Z. played the Sicilian and I lost in forty moves. She said “better.” It was not better. I’ll take it.',
    ] },
  { id: 'd.post.house.khan', priority: 4, cooldown: 24, tone: 'warm', when: { all: [KHAN_HOUSE, { seen: 'luft.post.khan.bells' }] },
    text: 'Khan sang at the bells again. Two elders wrote to the bursar, and the bursar wrote to me. I put his letter under the goddesses, which is where she keeps the important things.' },
  { id: 'd.post.tracen', priority: 3, cooldown: 24, tone: 'flat', when: TRACEN,
    text: [
      'The first-years knock on 214 to ask things. Where the good showers are. How you stand in the gate. Whether it gets easier. I lie about the showers.',
      'Hisame let me hold the stopwatch for the first-years’ quarters. She didn’t say anything, and she took it back after. I think that was a ceremony.',
    ] },
  { id: 'd.post.free', priority: 3, cooldown: 24, tone: 'warm', when: FREE,
    text: (ctx) => {
      const s = ctx.state;
      if (s.flags.khanFollowed === 'free' && !s.flags.khanLeft) return 'Rent day. Khan sorted the coin bag on the floor in stacks of ten and blessed every stack, which took two hours. I watched the whole thing. Rent day is my favourite day now, which is insane.';
      if (s.traits.includes('numb')) return 'Rent’s paid. My money, my legs, my silks. I keep waiting to feel proud about it.';
      return 'Rent’s paid. I paid it, with money I won with my own legs in my own silks..! Nobody’s stipend. I sat on the floor afterwards and laughed like an idiot.';
    } },
  { id: 'd.post.alone', priority: 2, cooldown: 30, tone: 'flat', when: { all: [FREE, { not: followed('free') }] },
    text: 'Nobody in the flat but me and the dryers downstairs. I keep waiting for someone to tell me to turn the light off. Nobody does, so I leave it on, out of spite, at nobody.' },
  { id: 'd.post.solo', priority: 3, cooldown: 24, tone: 'flat', when: SOLO,
    text: (ctx) => [
      ...(ctx.state.traits.includes('silence') ? [] : ['Mrs. Kanda’s extractor fan stopped at two. I lay there in the quiet afterwards like it was a bath.']),
      'Counted my own splits on the riverbank. No stopwatch. Probably got them wrong in my favour. Nobody to check, so they stand.',
    ] },
  // Depressed, numb.
  { id: 'd.post.grey', priority: 4, cooldown: 30, tone: 'dark', when: { all: [POST, GREY, { seen: 'luft.post.ws.numbers' }] },
    text: 'Everybody says the Program was a success. I was in it. I don’t know why that makes me feel further away from it instead of closer.' },
  { id: 'd.post.numb', priority: 4, cooldown: 30, tone: 'flat', when: { all: [POST, NUMB] },
    text: 'Somebody asked me if I miss the Program. I thought about it properly, the whole way home. I don’t know. That’s the honest answer, and it’s a bad one.' },
];

// ═════════════════════════ INNER VOICE ═════════════════════════
const VOICE = [
  { text: 'You came back. They always come back.', when: HOUSE },
  { text: 'Forty-one. Did you think they’d moved?', when: HOUSE, weight: 6 },
  { text: 'She sings in my chapel now. I allow it. Remember that I allow it.', when: KHAN_HOUSE, after: ['khan'] },
  { text: 'A junior. Imagine trusting you with somebody’s child.', when: TRACEN },
  { text: '“Mine,” she says. As if anything was ever yours.', when: FREE },
  { text: 'Seat seven went to Seville. Sensible of them.', when: SOLO },
  { text: 'Four hundred and twelve girls wanted what you had. Most of them would have kept it.', when: { all: [SOLO, { seen: 'luft.post.ws.numbers' }] } },
  { text: 'She found you at a gate. She collects strays, dear. It’s a hobby.', when: POST, after: ['director'] },
  { text: 'She did it without you. Don’t flatter yourself.', when: { all: [{ flag: 'konigBeatVenus' }, { flag: 'konigPlan', eq: 'own' }] }, after: ['konig'] },
  { text: 'Your idea. Write it down somewhere, because nobody else will.', when: { all: [{ flag: 'konigBeatVenus' }, { flag: 'konigPlan', eq: 'wait' }] }, after: ['konig'] },
  { text: 'Everyone is doing so well. Look at them all, doing well.', when: { all: [POST, GREY] } },
  { text: 'Nothing gets in now. I did always say you were too soft.', when: { all: [POST, NUMB] } },
];

export default {
  events: [...WS, ...KONIG_VENUS, ...KHAN, ...LIVES, ...PEOPLE],
  diary: DIARY,
  voice: VOICE,
};
