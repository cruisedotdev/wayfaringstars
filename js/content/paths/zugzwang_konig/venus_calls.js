// Zugzwang König's career: Venus on the phone (PLAN §4, 123: "Calls plus mail").
//
// Once König has met Venus at a race (romance.js konig.venus.race.first), Socialize → Venus is a
// long-distance call whenever she isn't here (index.js socialGate.venus.call). The social action
// plays one of these from the pool 'social:venus'. The bond and the stress come from the engine, so
// these only add small things: phone cards, a little stress, a point of rivalry now and then.
//
//   During the Program: the Dorm B lobby payphone, in the booth by the shoe lockers (Room 216 has no
//   phone). A ¥1,000 card from the konbini is ten minutes to France (Caviar's are ¥5,000 for fifty
//   minutes, romance.js). Venus rings the lobby at eight in the evening, her lunchtime; König rings
//   Versailles after the track, Venus's late evening. Japan is eight hours ahead of France in winter
//   and seven in summer: France keeps summer time from the last Sunday in March to the last Sunday
//   in October, and Japan doesn't keep it at all.
//   After the Program: the phone in the study at the Institute (her mother's). Bavaria and France
//   keep the same hour, so there's no time difference any more.
//
//   Evergreen (once: false, cooldown 2): ph.ring (König calls), ph.eight (Venus calls), ph.study
//   (after the Program). Two of the three are always open, so the pool never runs dry.
//   Pursue / Waver: ph.card (the card runs out mid-sentence; Pursue can take rstage 1 → 2 at bond
//   28, the step konig.venus.call.wait takes) and ph.who (who else she calls). Both feed bond and
//   romance.js's venusWaver count. No parallel track: nothing here sets partner.
//   Venus asks König to teach her on nearly every call. König never says yes on the phone: her
//   first yes is the Forgiven ending's (endings.js).
//
// Gates: every scene is CALL (met at a race, not here, not on a visit, VEN_OK: no sic, no
// Strasbourg, no war). Romantic lines stay in NOT_CAV / WITH_VEN scenes; with Caviar, Venus is a
// friend. Reads partner, venusVisit, rstage, cavSix, motherDead, venusPlan, photo; sets only
// venusWaver (add).

const PROG = { phase: 'program' };
const POST = { phase: 'post' };
const FREE = { notFlag: 'partner' };
const WITH_CAV = { flag: 'partner', eq: 'caviar' };
const WITH_VEN = { flag: 'partner', eq: 'venus' };
const NOT_CAV = { not: WITH_CAV };
const NOT_VEN = { not: WITH_VEN };
// Venus is out of reach once the sic or Strasbourg has happened (the same gate romance.js uses).
const VEN_OK = { all: [{ notFlag: 'sic_venus' }, { notFlag: 'venusLeft' }, { notFlag: 'warStage' }] };
// On the phone: they've met at a race, and she isn't here.
const CALL = { all: [{ seen: 'konig.venus.race.first' }, { not: { here: 'venus' } }, { notFlag: 'venusVisit' }, VEN_OK] };
const AT_TRACEN = { all: [PROG, { notFlag: 'funeralAway' }] };
const AT_HOME = { all: [POST, { notFlag: 'warOn' }] };
const LOBBY = { all: [CALL, AT_TRACEN] };
const STUDY = { all: [CALL, AT_HOME] };
const PHONE = { all: [CALL, { any: [AT_TRACEN, AT_HOME] }] };

const PH = { pool: 'social:venus', card: false };

// ───────────────────────── helpers ─────────────────────────
const S = (ctx) => ctx.game.state;
const inProg = (ctx) => S(ctx).time.phase === 'program';
// Early April to Late October: France on summer time, seven hours behind Japan.
const summer = (ctx) => { const t = S(ctx).time.turn; return t >= 6 && t <= 19; };
// After the track: a quarter to seven, or a quarter past eight if she moved to six for Caviar.
function afterTrack(ctx) {
  const late = !!S(ctx).flags.cavSix;
  return {
    jp: late ? 'a quarter past eight in the morning' : 'a quarter to seven in the morning',
    fr: late
      ? (summer(ctx) ? 'a quarter past one in the morning' : 'a quarter past midnight')
      : (summer(ctx) ? 'a quarter to midnight' : 'a quarter to eleven at night'),
    gap: summer(ctx) ? 'seven' : 'eight',
  };
}
const ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const num = (n) => ONES[n] ?? String(n);
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth'];
const ord = (n) => ORD[n] ?? `${n}th`;
// "Prix du Jockey Club (French Derby)" → "Prix du Jockey Club".
const raceName = (n) => String(n || 'race').replace(/\s*\(.*\)\s*$/, '');
// A cast runner's race last week, if König wasn't in it (race days with König are romance.js's
// and luft.js's).
function castRun(ctx, id) {
  const s = S(ctx);
  const r = (s.lastCastResults || []).find((x) => x.id === id);
  if (!r) return null;
  if ((s.career.races || []).some((x) => x.raceId === r.raceId && x.year === s.time.year)) return null;
  return r;
}
const g1News = (ctx, r) => (S(ctx).world?.news || []).find((n) => n.race === r.race && n.year === S(ctx).time.year);
const raceCircuit = (ctx, r) => ctx.game.content.calendar.byId[r.raceId]?.circuit;
// Where Venus is ringing from, the week after one of her races.
function venusRings(ctx, r) {
  if (raceCircuit(ctx, r) === 'JP') return 'She rings from the airport hotel at Narita, the night before her flight home.';
  return inProg(ctx)
    ? 'She rings the Dorm B lobby at eight, her lunchtime, from the stables office at Versailles.'
    : 'She rings the study at eight in the evening from the stables office at Versailles.';
}

// ═════════════════════════ EVERGREEN ═════════════════════════

const EVERGREEN = [
  {
    // König rings Versailles.
    ...PH, id: 'konig.venus.ph.ring', once: false, cooldown: 2,
    when: PHONE,
    title: 'LONG DISTANCE', sub: 'Versailles',
    beats: [
      'You want to talk to Venus, so you ring the stables office at Versailles.',
      { if: PROG,
        then: [(ctx) => {
          const t = afterTrack(ctx);
          return [`You call from the lobby payphone after the track. It’s ${t.jp} in Fuchū and ${t.fr} at Versailles, ${t.gap} hours behind you. A thousand-yen card from the konbini is ten minutes to France, and you’ve got two.`];
        }],
        else: ['You call from the phone on the desk in the study at eight in the evening. It’s eight at Versailles too. Since you came home there’s no time difference at all.'] },
      { random: [
        [
          'A man answers in French, puts the receiver down on the desk, and shouts up the stairs for her. There’s a radio on somewhere in the office, and a typewriter.',
          { if: WITH_VEN,
            then: ['venus: König! I was waiting, I knew it was you. I came down four flights in my socks.'],
            else: ['venus: König! You called! You never call. I came down four flights in my socks.'] },
          'player: I can call back.',
          'venus: No! No, no. I’m sitting on the desk now. What were you doing, before?',
          { if: PROG, then: ['player: The track. Twelve laps. Linder wants the last two faster.'], else: ['player: The yard. Twelve laps. Linder wants the last two faster.'] },
          'venus: Faster than what?',
          'player: Than the first ten.',
          'venus: But that’s the whole idea of a last lap! Who is Linder?',
          'player: My trainer.',
          'venus: Is he nice?',
          'player: He’s correct.',
          'venus: Then I like him. Is he teaching you how to teach me?',
          'player: No.',
          'The man in the office says something to her in French.',
          'venus: He wants his desk back. Next time I call you, so it’s my money. Bonne nuit!',
          { if: PROG, then: [{ do: { m: { money: -2000 } } }] },
        ],
        [
          'Venus picks up on the first ring, and she has no voice.',
          'venus: (in a croak) König! I lost it. I screamed at the races on Sunday for a girl from our stables, the whole length of the straight, and now I sound like this.',
          'player: Then don’t talk.',
          'venus: I have to talk! You called!',
          'player: I’ll talk.',
          'venus: You? Okay. Okay! Talk. Tell me anything.',
          { if: PROG,
            then: ['So you tell her about the track: soft on the back straight, a headwind on the turn, your splits, all twelve laps of them. She makes small happy noises at each one.'],
            else: ['So you tell her about the yard: the ground frozen hard, a headwind on the far side, your splits, all twelve laps of them. She makes small happy noises at each one.'] },
          'venus: (croaking) Now teach me… the splits…',
          'player: No. Go to bed. Have honey in hot water.',
          'venus: You sound like Maman.',
          'She hangs up, and then rings back a minute later to say goodnight, because she forgot to, in a voice you can barely hear.',
          { if: PROG, then: [{ do: { m: { money: -2000 } } }] },
        ],
        [
          'A girl answers the stables office phone, one of the runners, and says in careful English that Venus is in the bath. Should she go and get her?',
          'player: No. Tell her I called.',
          '“She will be angry with me,” the girl says. “She says always get her for König. Always.”',
          'player: Don’t get her.',
          '“Okay,” the girl says, unhappily. “Okay.”',
          { if: PROG,
            then: ['You haven’t got as far as the stairs when the payphone starts ringing behind you.', { do: { m: { money: -1000 } } }],
            else: ['Twenty minutes later the study phone rings.'] },
          'venus: She didn’t get me! I told her always, always get me for you. My hair is still wet.',
          'player: I told her not to.',
          'venus: Then you’re both in trouble. What did you want? Is it a lesson? Tell me it’s a lesson.',
          'player: No.',
          'venus: Then what?',
          'player: Nothing. I wanted to call.',
        ],
      ] },
    ],
  },
  {
    // Venus rings König.
    ...PH, id: 'konig.venus.ph.eight', once: false, cooldown: 2,
    when: PHONE,
    title: 'A CALL FROM FRANCE', sub: 'Versailles',
    beats: [
      'Venus wants to talk, so she rings you at eight.',
      { if: PROG,
        then: ['It’s lunchtime at Versailles. The Dorm B payphone rings in the lobby, and the first-year nearest to it shouts up the stairwell for you: it’s France.'],
        else: ['The study phone rings at eight in the evening. It’s eight at Versailles too, and she says so before she says hello.'] },
      { random: [
        [{ if: PROG,
          then: [
            'venus: What can you see? From the phone. Tell me.',
            'player: The noticeboard. The shoe lockers. A vending machine.',
            'venus: What’s in the machine?',
            'player: Coffee in cans. Tea. Corn soup in cans, hot.',
            'venus: Soup? Hot soup, out of a machine? No. You’re joking. You never joke. Are you joking?',
            'player: I don’t joke.',
            'venus: Japan is the future. I’m going to tell everybody at lunch.',
            'There’s a first-year on the bench behind you with a phone card in her hand, waiting very politely, with her eyes on the clock over the door.',
            'player: Someone needs the phone.',
            'venus: Then teach me something fast!',
            'player: No. Goodbye, Venus.',
            'You hang up and give the first-year the booth.',
          ],
          else: [
            'venus: What can you see? From the phone. Tell me.',
            'player: The yard. Two squires doing the Wall.',
            '~ The Wall is the squires’ punishment. You run the estate’s back wall until whoever sent you says stop.',
            'venus: In the dark? Who’s making them?',
            'player: I am. They were late for the bells.',
            'venus: König! Let them stop. Tell them it’s from France.',
            'You open the window and tell them to go to bed. You don’t tell them it’s from France.',
            'venus: You did it? You let them stop?',
            'player: They were slow anyway.',
          ] }],
        [
          'venus: We have a new girl at the stables! From Nantes. She cries every night because she misses her mother, and this morning she beat me over the last 200 meters in training, and I was so happy I cried as well, and then my trainer had to go outside.',
          'player: She beat you?',
          'venus: By a head. In training! It doesn’t count. It counts for her.',
          'player: Where was she for the first 1,800?',
          'venus: Right behind me. The whole way. I could hear her breathing.',
          'player: Then she was letting you pull her round. Somebody taught her that.',
          'venus: Oh! Oh, the little… Is that bad?',
          'player: It’s good. It’s what I’d do.',
          'venus: You see? You know everything. Teach me what else she’s doing to me.',
          'player: Ask her.',
          'venus: I will! At dinner! She’ll be so scared.',
        ],
        [
          'There’s a clicking on the line every few seconds.',
          'venus: What’s that? That clicking?',
          'player: Chess.',
          { if: PROG,
            then: ['Your pocket set is open on the shelf in the booth. Your grandmother’s postcard came on Tuesday with one move on the back, the way it does every two weeks, and you’ve been looking at her knight since.'],
            else: ['Your pocket set is open on the blotter. Your grandmother’s postcard came up with the morning post, one move on the back, the way it does every two weeks, and you’ve been looking at her knight since.'] },
          'venus: You’re playing chess while you talk to me?',
          'player: I can do both.',
          'venus: Who are you playing?',
          'player: My grandmother. By post. One move every two weeks.',
          'venus: Every two weeks! How long is one game?',
          'player: This one started when I left for Japan.',
          'venus: And who’s winning?',
          'player: She is.',
          'venus: Your grandmother beats you? You?',
          'player: Since I was six.',
          'venus: Then I want her to teach me.',
          'player: She doesn’t teach either.',
          'venus: Okay. Then I’ll be quiet, and you move. Go on. I’m being quiet.',
        ],
        [
          'venus: The papers say your boots have steel in the soles. Is it true? I read it in L’Équipe and I didn’t believe it.',
          'player: It’s true.',
          '~ Every runner in the house trains in steel-soled boots. It’s written into the codex, the house’s law.',
          'venus: Doesn’t it hurt?',
          'player: For the first year.',
          'venus: And then?',
          'player: Then light shoes feel wrong.',
          'venus: I want to try. Can I try? Lend me a pair.',
          'player: You’d turn an ankle in a week.',
          'venus: Then teach me to run in them, slowly, and I won’t turn anything.',
          'player: No.',
          'venus: Then I’ll buy my own. Do they sell them in Paris?',
          'player: No.',
          'venus: Everything is sold in Paris!',
        ],
      ] },
    ],
  },
  {
    // After the Program, from the study. Partner or not.
    ...PH, id: 'konig.venus.ph.study', once: false, cooldown: 2,
    when: { any: [STUDY, { all: [CALL, { flag: 'funeralAway' }, { seen: 'konig.venus.ph.grief' }] }] },
    title: 'THE STUDY PHONE', sub: 'The Institute · the study',
    beats: [{ if: { flag: 'funeralAway' },
      // Home for the funeral, after konig.venus.ph.grief.
      then: [
        'Venus rings the Institute at eight in the evening, and the call comes through to the study.',
        'venus: It’s only me. I don’t want anything, not even a lesson. I wanted to hear that you’re there.',
        'player: I’m here.',
        'venus: Okay. Then I’ll talk, and you can put the phone down whenever you want.',
        'She tells you about her day: the girls, the rain at Chantilly, what her trainer said about her start. You sit in your mother’s chair and listen to all of it, until somebody knocks on the study door to say it’s late.',
      ],
      else: [
        'You call Venus from the study, at your mother’s desk, at eight in the evening.',
        'It’s the same hour in France as in Bavaria, and Venus still can’t get over it.',
        'venus: Same time! It’s eight here too. We’re in the same hour, König. I love that.',
        { if: WITH_VEN,
          then: [{ random: [
            [
              'venus: When can I come? This weekend? Say this weekend.',
              'player: The committee sits on Saturday.',
              'venus: I don’t mind! I’ll sit in your room and read while you sit with your committee.',
              'player: They’ll know you’re there.',
              'venus: Good! Let them know.',
              'player: Come when it isn’t sitting. I’ll send you the dates.',
              'venus: You’ll send me your calendar? Send it tomorrow. Send it tonight! I’ll put it on my wall.',
            ],
            [
              'venus: You have the committee in the morning. You should sleep.',
              'player: So should you.',
              'venus: Then hang up.',
              'player: You hang up.',
              'venus: No. You.',
              'Neither of you hangs up. You sit at your mother’s desk with the receiver against your ear, listening to her breathe and to the clock in the stables office behind her, for eleven minutes, until the night man at Versailles needs the line and says so, politely, in French, and hangs up for both of you.',
            ],
          ] }],
          else: [{ random: [
            [{ if: { flag: 'crowned' }, then: [
              'venus: Is it true you wear your mother’s ring? On a chain? I read it in L’Équipe.',
              'player: Yes.',
              'venus: Is it heavy?',
              'player: It’s a ring.',
              'venus: I mean is it heavy. You know what I mean.',
              'player: …Yes.',
              'venus: Okay.',
              'venus: You could take it off when you sleep, you know. Nobody would know.',
              'player: I’d know.',
              'venus: Then wear it. And teach me. You can do both.',
              'player: No.',
            ],
            else: [
              'venus: What’s it like? Being home? Being in charge of everybody?',
              'player: Busy.',
              'venus: Busy-happy or busy-sad?',
              'player: Busy.',
              'venus: Okay. I’ll ask again next week. I ask everything again next week, you know that.',
            ] }],
            [{ if: { all: [WITH_CAV, { here: 'caviar' }] },
              then: [
                'venus: Is Caviar there? Put her on. I want to say hello.',
                'Caviar is in the armchair by the window with a letter from her mum. You hold the receiver out to her.',
                'caviar: Me? Hello! Sorry. Hello, Venus!',
                { if: { month: [11, 12, 1, 2, 3] },
                  then: ['They talk about the cold for fifteen minutes. Caviar tells her it was minus eight in the yard this morning, and Venus makes her say it twice.'],
                  else: ['They talk about the Institute for fifteen minutes: the bells at six, and the squires on the stairs, and how Caviar still says sorry to them.'] },
                'You get the phone back at the end so Venus can say goodbye to you, and ask you to teach her, and hear you say no.',
              ],
              else: [
                'venus: What’s it like? Being home? Being in charge of everybody?',
                'player: Busy.',
                'venus: Busy-happy or busy-sad?',
                'player: Busy.',
                'venus: Okay. I’ll ask again next week. I ask everything again next week, you know that.',
                'player: I know.',
                'venus: And teach me?',
                'player: No.',
                'venus: Next week!',
              ] }],
          ] }] },
      ] }],
  },
];

// ═════════════════════════ ONCE, OR NOW AND THEN ═════════════════════════

const CALLS = [
  {
    // Pursue / Waver: the card runs out. Pursue can take her to Something there (rstage 2), the
    // same step konig.venus.call.wait takes at the same bond.
    ...PH, id: 'konig.venus.ph.card', once: true,
    when: { all: [LOBBY, NOT_CAV, FREE, { bond: 'venus', gte: 15 }] },
    title: 'THE CARD', sub: 'Dorm B · the lobby payphone',
    beats: [
      'You’ve been on the lobby payphone to Venus since the track, and the card is about to run out.',
      (ctx) => { const t = afterTrack(ctx); return [`It’s ${t.jp} in Fuchū and ${t.fr} at Versailles. The little window over the buttons shows what’s left on the card. A thousand-yen card is ten minutes to France, and yours says 1.`]; },
      'Venus is in the middle of a sentence.',
      'venus: …and at the top of the straight I thought, what would König do? And I thought, she would go now. So I went, much too early, of course, I always go too early, and I didn’t care, because for two hundred meters I was you, and it was the best–',
      'The line goes dead. The card comes out of the slot with a beep, and the window says 0.',
      { do: { m: { money: -1000 } } },
      'You don’t have another card on you. The konbini on the corner sells them, and it’s open all night.',
      { prompt: 'The card is empty.', choice: [
        { text: 'Pursue', do: { bond: { venus: 3 }, m: { money: -2000 } },
          then: [
            'You cross the street in your boots and buy two more.',
            'Venus picks up before the first ring has finished.',
            'venus: I knew it! I knew you would call back. I sat here on the desk with my hand on the phone.',
            'player: You were saying. For two hundred meters you were me, and it was the best–',
            'venus: Oh! The best two hundred meters of my life. That’s all. That was the whole sentence.',
            'player: I crossed the road for that.',
            'venus: You crossed a road? In Japan? For the end of my sentence?',
            'venus: Okay. I have to say something now, and you don’t have to say anything back. Nobody has ever crossed a road for me. Not even in France, and our roads are very small. I’m going to think about it all week. That’s all. You can talk now.',
            'player: It’s ten minutes a card.',
            'venus: Then talk for twenty!',
            { if: { all: [{ rstage: 'venus', gte: 1 }, { bond: 'venus', gte: 28 }] }, then: [{ do: { rstage: { venus: 2 } }, silent: true }] },
          ] },
        { text: 'Waver', do: { add: { venusWaver: 1 } },
          then: [
            'You hang up the receiver, put the empty card in the bin, and go in to breakfast.',
            'You’re halfway down the corridor when the payphone starts ringing behind you. You don’t go back. Somebody answers it, and you hear her say, in English, “Sorry. She went.”',
          ] },
      ] },
    ],
  },
  {
    // Pursue / Waver: who else she calls.
    ...PH, id: 'konig.venus.ph.who', once: true,
    when: { all: [LOBBY, NOT_CAV, FREE, { bond: 'venus', gte: 20 }] },
    title: 'WHO ELSE', sub: 'Dorm B · the lobby payphone',
    beats: [
      'Venus wants to know who else you call.',
      'She rings the lobby at eight, her lunchtime. Halfway through the call she stops talking about the weather.',
      'venus: Can I ask you something? You can say no. You always say no, so I’m ready.',
      'player: Ask.',
      { if: { notFlag: 'motherDead' },
        then: ['venus: Who do you call? When it isn’t me. Your mother, I know, and your house. Who else?'],
        else: ['venus: Who do you call? When it isn’t me. Your house, I know. Who else?'] },
      'player: Why?',
      'venus: Because I call everybody! My mother every day. My cousins in Lille. The girls who left the stables. A man in Dijon who fixed my car once. I have a list, it’s two pages long. And on the bus I was thinking, I’ve never once heard you say anybody’s name except your trainer’s, and your house. So.',
      { prompt: 'She’s waiting.', choice: [
        { text: 'Pursue', do: { bond: { venus: 4 } },
          then: [
            'player: You.',
            'venus: Me?',
            'player: And the house.',
            'The line goes quiet for long enough that you check it’s still there.',
            'venus: Okay. I didn’t think… Okay.',
            'venus: Then I have to call more. Twice a week. The stables manager will say no, so I’ll pay for it myself.',
          ] },
        { text: 'Waver', do: { add: { venusWaver: 1 } },
          then: [
            'player: Nobody. I don’t call people.',
            'venus: Nobody?',
            'player: It’s expensive.',
            'venus: But you’re on the phone now.',
            'player: You called me.',
            'venus: Oh. Yes. I did.',
            'She goes back to the weather. It takes her a minute to get going again.',
          ] },
      ] },
    ],
  },
  {
    // The clocks go forward in France. Japan doesn't keep summer time.
    ...PH, id: 'konig.venus.ph.clocks', once: true, weight: 30,
    when: { all: [LOBBY, { turn: [6, 7] }] },
    title: 'SUMMER TIME', sub: 'Dorm B · the lobby payphone',
    beats: [
      'Venus has been ringing the lobby at the wrong time all week.',
      'There are four message slips pinned to the noticeboard by the payphone with your name on them, in four different first-years’ handwriting. Every one of them says FRANCE, and every one says seven o’clock. At seven you’re at dinner.',
      'You work it out on the bench by the shoe lockers. France put its clocks forward an hour on the last Sunday in March, for summer. Japan doesn’t change its clocks at all. So now there are seven hours between you instead of eight, and Venus’s lunch, which used to land at eight in the evening in Fuchū, lands at seven.',
      'You call Versailles yourself.',
      'venus: König! At last! Where are you all week? I call and I call, and the girls say you’re eating. Every day, eating!',
      'player: The clocks changed.',
      'venus: What clocks?',
      'player: Yours. France went to summer time on Sunday. Japan didn’t. It’s seven hours now.',
      'venus: Japan doesn’t change? Never?',
      'player: Never.',
      'venus: But then how does Japan know when it’s summer?',
      'player: The calendar.',
      'venus: Oh. Yes. That’s true.',
      'player: Call at one, until October. One at Versailles is eight here.',
      'venus: One. Okay. I’m writing it on the wall by the phone, in pen, very big. Now teach me something, while I have you.',
      'player: No.',
      'venus: Okay! One o’clock. Bisous!',
      { do: { m: { money: -1000 } } },
    ],
  },
  {
    ...PH, id: 'konig.venus.ph.bad', once: true,
    when: LOBBY,
    title: 'A BAD LINE', sub: 'Dorm B · the lobby payphone',
    beats: [
      'Venus calls the lobby at eight, and the line is bad tonight.',
      'There’s half a second of delay on it, and an echo. Every time you speak you hear your own voice come back to you a moment later, smaller.',
      'venus: …Maman’s birthday on Sunday!',
      'player: Whose?',
      'venus: …at the… what?',
      'player: Whose birthday?',
      'venus: My mother’s! Maman! I said it twice!',
      'player: There’s a delay.',
      'venus: A what?',
      'player: A delay. Don’t talk while I’m–',
      'venus: Sorry! Sorry, you go–',
      'player: –talking.',
      'venus: What?',
      'You both stop. The line hisses. You both start again at the same moment, and both stop again.',
      'venus: Okay! New rule. When you finish, you say “over.” Like soldiers on the radio.',
      'player: No.',
      'venus: Over.',
      '--',
      'player: …Over.',
      'She laughs so hard that the echo sends it back to you after.',
      'venus: Teach me the thousand. Over.',
      'player: No. Over.',
      'You do the whole call like that, twenty minutes of it, until the bell goes for her afternoon training.',
    ],
  },
  {
    // Venus raced last week without König.
    ...PH, id: 'konig.venus.ph.won', once: false, cooldown: 8, weight: 25,
    when: { all: [PHONE, { fn: (ctx) => !!castRun(ctx, 'venus') }] },
    title: 'SUNDAY', sub: 'Versailles',
    beats: [(ctx) => {
      const r = castRun(ctx, 'venus');
      const n = g1News(ctx, r);
      const name = raceName(r.race);
      if (r.place === 1) {
        const second = n?.second;
        return [
          `Venus won the ${name} on Sunday, and she’s calling to tell you about everybody else in it.`,
          venusRings(ctx, r),
          `venus: König! I won! You didn’t see it. It doesn’t matter, listen. ${second ? `The girl who came second, ${second},` : 'The girl who came second'} cried at the line, and then I cried, and then her trainer cried. And the girl who came last, last of ${num(r.field)}, waved at the stand all the way back up the straight, because her family was in it. I want to be like her.`,
          'player: She came last.',
          'venus: She was so happy!',
          'player: What were your splits?',
          'venus: I don’t know! I never know. I just run.',
          'player: Get the sheet from your trainer.',
          'venus: Or you teach me, and then I don’t need a sheet.',
          'player: Get the sheet, Venus.',
        ];
      }
      const winner = n?.winner;
      return [
        `Venus came ${ord(r.place)} in the ${name} on Sunday, and she’s calling to tell you about the girl who beat her.`,
        venusRings(ctx, r),
        `venus: Did you see her? ${winner ? `${winner}!` : 'The girl who won!'} She came past me at the 200 and I had nothing left, nothing at all, and I thought, oh, look at her go. I lost, and I wanted to clap. I did clap, after, at the line. Her trainer thought I was mad.`,
        'player: You lost.',
        'venus: I lost to somebody wonderful. That’s the best way to lose.',
        'player: There’s no best way.',
        'venus: Then teach me how you lose.',
        'player: I don’t.',
        { do: { rivalry: { venus: 1 } }, silent: true },
      ];
    }],
  },
  {
    // König raced last week without Venus.
    ...PH, id: 'konig.venus.ph.yours', once: false, cooldown: 8, weight: 25,
    when: { all: [PHONE, { lastRace: { graded: true, recent: 2 } }, { not: { lastRace: { with: 'venus' } } }] },
    title: 'ON THE SATELLITE', sub: 'Versailles',
    beats: [
      (ctx) => {
        const r = S(ctx).career.races.at(-1);
        return [inProg(ctx)
          ? `Venus watched your ${raceName(r.name)} on the satellite channel in the stables office, and she wants to go through it with you.`
          : `Venus watched your ${raceName(r.name)} on the television in the stables office, and she wants to go through it with you.`];
      },
      { if: { lastRace: { won: true } },
        then: [
          'venus: You went at the thousand, and I screamed, and everybody in the office looked at me. And then you didn’t look back. Not once! How do you not look back? I always look back. I can’t help it. I want to see who’s there.',
          'player: Looking back costs half a length.',
          'venus: Half a length? Just to look?',
          'player: Your head turns, then your shoulders, then your stride goes short. Half a length.',
          'venus: Teach me not to look.',
          'player: Don’t look.',
          'venus: That isn’t teaching! That’s just saying it!',
        ],
        else: [
          (ctx) => [`venus: You came ${ord(S(ctx).career.races.at(-1).place)}. I watched it twice. Are you okay?`],
          'player: Yes.',
          'venus: Really okay? Or König okay?',
          { prompt: 'She’s waiting.', choice: [
            { text: '“Yes.”', do: { m: { stress: -2 } },
              then: [
                'venus: König okay. All right. Then I’ll talk about something else, and you don’t have to say anything.',
                'She talks about the rain at Versailles for ten minutes. You don’t listen to most of it, and it helps anyway.',
              ] },
            { text: 'Tell her where you lost it.', do: { m: { stress: -4 }, bond: { venus: 1 } },
              then: [
                'You tell her: the start, the 600, the gap on the rail you didn’t take, the last 200 with nothing left in your legs. She doesn’t say a word until you’ve finished.',
                'venus: Thank you. You don’t tell anybody that. I know you don’t.',
              ] },
          ] },
        ] },
    ],
  },
  {
    ...PH, id: 'konig.venus.ph.german', once: true, weight: 20,
    when: { all: [PHONE, { month: [12, 1, 2] }] },
    title: 'MIR IST KALT', sub: 'Versailles',
    beats: [
      'Venus is cold, and she wants to tell you so in German.',
      { if: PROG,
        then: ['She rings the lobby at eight from the stables office at Versailles, where the heater has broken.'],
        else: ['She rings the study at eight from the stables office at Versailles, where the heater has broken.'] },
      'venus: König! Ich bin kalt! Ich bin so kalt!',
      'player: Mir ist kalt.',
      'venus: You too? Is it cold there as well?',
      'player: No. You say “mir ist kalt.” “Ich bin kalt” means you’re a cold person.',
      '~ In German you don’t say you are cold. You say it’s cold to you: mir ist kalt. Ich bin kalt is what you’d say about somebody with no feelings.',
      'venus: But I’m not a cold person! I’m the warmest person at Versailles. Ask anybody. Ask the man at the desk.',
      'player: Then say it the right way.',
      'venus: Mir… ist… kalt.',
      'player: Again.',
      'venus: Mir ist kalt. Mir ist kalt! Mir ist so kalt, König!',
      'player: Better.',
      'venus: Better! König says better! Teach me another one. Teach me how to say the heater is broken.',
      'player: Buy a dictionary.',
      'She says it three more times, to the man at the desk, before she hangs up.',
    ],
  },
  {
    ...PH, id: 'konig.venus.ph.stables', once: true,
    when: { all: [PHONE, { notSeen: 'konig.venus.versailles' }] },
    title: 'THREE HUNDRED YEARS', sub: 'Versailles',
    beats: [
      'Venus wants you to hear the stables, so she carries the office phone to the window, as far as the cord goes.',
      { if: PROG,
        then: ['She rang the lobby at eight. It’s lunchtime at Versailles, and the girls are coming in from the morning’s training.'],
        else: ['She rang the study at eight. At Versailles the girls are coming in from the evening run.'] },
      'venus: Listen! Can you hear? That’s the courtyard.',
      'You can hear boots on cobbles, a lot of them, and girls talking over each other in French, and a bell.',
      { if: PROG,
        then: ['It sounds like the yard at the Institute at half past six, except that nobody is shouting at anybody. For a second you’re homesick.'],
        else: ['It sounds like your own yard at half past six, except that nobody is shouting at anybody.'] },
      'venus: The stables have three hundred years! Did you know? A king built them for his runners.',
      'player: Are three hundred years old.',
      'venus: That’s what I said.',
      'player: You said they have three hundred years. That’s French.',
      '~ In French a building has three hundred years. In German it is three hundred years old.',
      'venus: In French they have them! Ils ont trois cents ans.',
      'player: They’re buildings. They don’t have anything.',
      'venus: They have me!',
      'venus: Three hundred years of girls going out through that gate to run, König, and now me. Doesn’t it make you want to cry? It makes me want to cry. Every morning, a little bit.',
      'player: No.',
      'venus: Not even a little?',
      'player: The house was founded in 1948.',
      'venus: But that’s nothing! That’s a baby. You come here one day and I’ll show you old.',
      'Somebody in the courtyard shouts her name.',
      'venus: Ah, they want me. Teach me something next time!',
      'player: No.',
      'She’s already gone. You can hear the receiver knocking against the wall on its cord.',
    ],
  },
  {
    ...PH, id: 'konig.venus.ph.trainer', once: true,
    when: PHONE,
    title: 'HER TRAINER', sub: 'Versailles',
    beats: [
      'Venus’s trainer wants a word with you.',
      { if: PROG,
        then: ['Venus rang the lobby at eight, and she’s been talking for ten minutes about the ground at Chantilly when somebody in the stables office says something sharp in French, and the phone changes hands.'],
        else: ['Venus rang the study at eight, and she’s been talking for ten minutes about the ground at Chantilly when somebody in the stables office says something sharp in French, and the phone changes hands.'] },
      'A new voice, older, in careful German: “Mademoiselle König. I train Venus.”',
      'player: Yes.',
      { if: { flag: 'venusPlan' },
        then: [
          '“She has been eating less before her races. Twelve weeks of it, by the day, in your handwriting. She says her teacher wrote it.”',
          'player: I’m not her teacher.',
          '“No. I am.” A pause. “It’s a good plan. Who taught you to write one?”',
          { if: { flag: 'motherDead' }, then: ['player: My mother did.'], else: ['player: My mother.'] },
          '“Then your mother was good at it. Don’t send Venus another.”',
        ],
        else: [
          '“She talks about you every day. How you go at the thousand meters. How you never look back. How you won’t teach her. Every day, mademoiselle.”',
          'player: I don’t teach.',
          '“Good,” the trainer says. “Then we agree. She has a trainer.”',
        ] },
      'Venus gets the phone back. You can hear her arguing as she takes it, in French, much too fast for you.',
      'venus: Sorry! Sorry. My trainer is very… what’s the word? Jealous. No! Protective. Is that the word?',
      'player: Both.',
      'venus: Both. Okay. Then teach me a third one.',
      'player: No.',
    ],
  },
  {
    // With Caviar, Venus is a friend.
    ...PH, id: 'konig.venus.ph.caviar', once: true, weight: 20,
    when: { all: [LOBBY, WITH_CAV] },
    title: 'HELLO, CAVIAR', sub: 'Dorm B · the lobby payphone',
    beats: [
      'Venus wants to say hello to Caviar.',
      'She rings the lobby at eight, and she asks for Caviar before she’s finished saying hello to you.',
      'venus: Is she there? Put her on! I watch her sprint on the satellite and I’ve never once said hello. And teach me something, after. No. Caviar first.',
      'Caviar is upstairs in 216 doing her homework in her beanie. You go up two flights and tell her France wants her.',
      'caviar: Me? Why me? Is it about you? Sorry. Coming.',
      'They talk for twenty minutes. You stand outside the booth with your arms folded, and you hear your own name a lot.',
      'When Caviar hands the receiver back, she’s pink to the ears.',
      'caviar: She’s lovely! She said you’re the best runner in the world and you have no manners at all. Is that true? The manners part?',
      'player: No.',
      'caviar: She also said she’s really happy for us. How does she know about us? I didn’t say anything. Did you?',
      { if: { flag: 'photo', eq: 'ran' },
        then: ['player: It was in the papers.', 'caviar: Oh. Right. Sorry. The papers.'],
        else: ['player: No.'] },
      'venus: (from the receiver, very loud) I can tell! Anybody can tell!',
      'Caviar hears it from where she’s standing and puts both hands over her face.',
    ],
  },
  {
    // After Mother's death: the messages, and the call back.
    ...PH, id: 'konig.venus.ph.grief', once: true, priority: 1,
    when: { all: [CALL, { flag: 'motherDead' }, { trait: 'grieving' }, { any: [AT_TRACEN, { flag: 'funeralAway' }] }] },
    title: 'BEILEID', sub: 'Versailles',
    beats: [
      'Venus has rung every few days since it was in the papers, and you haven’t called her back.',
      { if: { flag: 'funeralAway' },
        then: [
          'She’s been ringing the Institute. Every call is written down on the pad by the phone in your mother’s study, in pencil, the time and then FRANKREICH, VENUS.',
          'You call back from there, at your mother’s desk, with the door shut. It’s the same hour in France as here.',
        ],
        else: [
          'She’s been ringing the lobby. The dorm mother keeps the messages for you in an envelope behind her desk, and it’s getting thick. They’re all from the same number in France.',
          (ctx) => { const t = afterTrack(ctx); return [`You call Versailles from the booth after the track. It’s ${t.fr} there.`]; },
          { do: { m: { money: -3000 } } },
        ] },
      'venus: König.',
      'For once she doesn’t say anything else straight away.',
      'venus: I read it at breakfast. A small piece, on page four, with a photograph of your mother in a gray coat. I didn’t know her. I didn’t know what to do, so I called, and they said you were in Bavaria, so I called again, and again. I’m sorry. I don’t know the word in German. In French we say condoléances, and it’s a stupid word, it’s for letters.',
      'player: Beileid.',
      '~ Beileid is German for sympathy. It’s the word on the cards. You’ve had a hundred and forty of them since July.',
      'venus: Beileid. Beileid, König.',
      'player: Talk about something else.',
      'venus: What?',
      'player: Anything. The stables. The weather. I don’t care what.',
      'So she talks. The new girl, the rain on the long loop at Chantilly, the bakery by the gate that shuts for the whole of August, her trainer’s bad knee.',
      { if: { flag: 'funeralAway' },
        then: ['You sit in your mother’s chair with your forehead in your hand and listen to all of it.'],
        else: ['You stand in the booth with your forehead against the glass and listen to all of it.'] },
      'venus: Is this helping? You can say if it isn’t.',
      'player: Keep going.',
      { do: { m: { stress: -4 } } },
    ],
  },
  {
    // Lüft won a graded race (luft.js has König's side of it).
    ...PH, id: 'konig.venus.ph.luft', once: true, weight: 25,
    when: { all: [LOBBY, { calYear: { gte: 2003 } }, { castRace: { id: 'luft', won: true, grade: ['G1', 'G2', 'G3'] } }, { fn: (ctx) => !!castRun(ctx, 'luft') }] },
    title: 'YOUR SISTER', sub: 'Dorm B · the lobby payphone',
    beats: [
      (ctx) => [`Venus watched your sister win the ${raceName(castRun(ctx, 'luft').race)} on the satellite, and she wants to talk about her.`],
      'She rings the lobby at eight, and she doesn’t say hello first.',
      'venus: Eureka Lüft! König! She’s so good! She sits behind all of them the whole way round, so patient, and then at the end she just comes, and nobody can do anything about it. Why didn’t you tell me your sister was this good?',
      'player: You didn’t ask.',
      'venus: I’m asking now. Is she like you? Does she go at the thousand?',
      'player: No. She waits.',
      'You watched it too, twice, on the television in Linder’s office, with the sound off. You don’t tell Venus that.',
      { if: { bond: 'luft', gte: 50 },
        then: ['player: She was always good.'],
        else: ['player: She isn’t in the house anymore.', 'venus: That isn’t what I asked.'] },
      'venus: Do you think she would teach me? If you won’t?',
      'player: She’d say no.',
      'venus: Then I’ll ask her anyway. I ask everybody.',
    ],
  },
  {
    // Together, long distance, 2004.
    ...PH, id: 'konig.venus.ph.together', once: false, cooldown: 4,
    when: { all: [LOBBY, WITH_VEN] },
    title: 'LONG DISTANCE', sub: 'Dorm B · the lobby payphone',
    beats: [
      (ctx) => { const t = afterTrack(ctx); return [`You call Venus after the track, the way you do most mornings now. It’s ${t.fr} at Versailles, and she’s sitting up for it.`]; },
      { random: [
        [
          'venus: You never say it first. Have you noticed? I always say it first.',
          'player: Say what?',
          'venus: You know what. In German. Say it first, once, and I’ll be quiet.',
          'player: Ich…',
          'The lobby door bangs open, and three first-years come in from the track in their red tracksuits, talking, and stop talking when they see you in the booth.',
          'player: …will call you on Thursday.',
          'venus: Coward!',
          'She’s laughing so loud that you can hear the night man in the stables office tell her to keep it down.',
          'venus: I love you anyway. Thursday!',
        ],
        [
          'venus: I wrote you a letter. Five pages. I’m not sending it, it’s too much. I’m going to read you one line, and then I’m going to burn it.',
          'player: Don’t burn it.',
          'venus: Okay, I won’t burn it. One line. “When you’re in the gate, your tail goes once to the left, right before it opens. Every time. I don’t think anybody else has noticed. I have.”',
          '~ You do it on purpose: one flick, out of time, to put off the girl in the next position. You’ve done it since you were eleven, and nobody has ever said a word about it.',
          'player: It’s to put off the girl next to me.',
          'venus: I know! I worked that out. It doesn’t work on me anymore. I just think it’s sweet.',
          'player: Send it.',
          'venus: The letter? All five pages?',
          'player: Send it.',
        ],
      ] },
      { do: { m: { money: -2000 } } },
    ],
  },
];

// ═════════════════════════ MAIL ═════════════════════════
// Letters and postcards between races (PLAN §4, 123). Added to romance.js's by index.js.

const MAIL = [
  { id: 'kr_ven_card', text: 'I owe you a phone card. I’m sending one in the post. It’s French, so it won’t work in Japan. It’s the thought. V.', when: { seen: 'konig.venus.ph.card' }, once: true, weight: 25 },
  { id: 'kr_ven_clocks', text: 'Seven hours until October, then eight. I wrote both on the wall by the phone. V.', when: { seen: 'konig.venus.ph.clocks' }, once: true, weight: 20 },
  { id: 'kr_ven_kalt', text: 'Mir ist kalt!! The heater is still broken. I say it to everybody now. V.', when: { seen: 'konig.venus.ph.german' }, once: true, weight: 20 },
  { id: 'kr_ven_deauville', text: ['A postcard from Deauville. The beach is gray and very windy.', 'I ran on the sand this morning. You would hate it. V.'], when: { all: [PROG, { seen: 'konig.venus.race.first' }, { month: 8 }] }, cooldown: 20, weight: 20 },
  { id: 'kr_ven_rain', text: 'It rained all week at Chantilly. I ran the long loop twice, because I thought you would. My trainer says that isn’t a reason. V.', when: { seen: 'konig.venus.race.first' }, cooldown: 16 },
  { id: 'kr_ven_sorry', text: ['König. I’m so sorry about your mother.', 'I lit a candle for her in the chapel at the palace. I don’t know if you like candles. I will call. V.'], when: { all: [{ flag: 'motherDead' }, { calYear: 2003 }, { seen: 'konig.venus.race.first' }] }, once: true, weight: 40 },
  { id: 'kr_ven_orfevre', text: 'Orfevre pushed me away again after the Arc. Two years running! I’ll hug her next year too. V.', when: { all: [{ calYear: 2003 }, { month: [10, 11] }, { seen: 'konig.venus.race.first' },
    { fn: (ctx) => !ctx.game.state.career.races.some((r) => r.raceId === 'prix-de-larc-de-triomphe' && r.year === 2003 && r.place === 1) }] }, once: true, weight: 20 },
  { id: 'kr_ven_plane', text: 'Twelve hours on the plane home, and I couldn’t sleep. I kept running the last 200 meters again. V.', when: { all: [PROG, { lastRace: { with: 'venus', recent: 2 } }, { seen: 'konig.venus.race.first' },
    { fn: (ctx) => ctx.game.content.calendar.byId[ctx.game.state.career.races.at(-1)?.raceId]?.circuit === 'JP' }] }, cooldown: 12, weight: 15 },
  { id: 'kr_ven_maman', text: 'I told Maman about us on Sunday. She wants your address, so she can write to you herself. I said I would ask. I’m asking. V.', when: WITH_VEN, once: true, weight: 25 },
  { id: 'kr_ven_hour', text: 'Same hour as you now!! When it’s nine for you it’s nine for me. I checked twice. V.', when: { all: [POST, WITH_VEN] }, once: true, weight: 25 },
  { id: 'kr_ven_crown', text: ['I read about your coronation in L’Équipe. No crown! I was disappointed.', 'Is a Head of Estate allowed to teach? I’m asking anyway. V.'], when: { all: [POST, NOT_VEN, { flag: 'crowned' }, { seen: 'konig.venus.race.first' }] }, once: true, weight: 20 },
  { id: 'kr_ven_cav', text: 'Say hello to Caviar from me! You look happy at the races now. You never used to. V.', when: { all: [WITH_CAV, { seen: 'konig.venus.race.first' }] }, once: true },
];
// No letters from Versailles while the houses are at war with it (as romance.js does for its own).
for (const m of MAIL) m.when = m.when ? { all: [VEN_OK, m.when] } : VEN_OK;

export default {
  events: [...EVERGREEN, ...CALLS],
  castLife: { venus: { mail: MAIL } },
};
