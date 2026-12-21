// Zugzwang König: Parcae, Air Shakur's race-prediction program, as someone she can Socialize with.
// The meeting (Tracen, or Bavaria if she never went down to the data room), his move to her study
// when she goes home, the social pool, and the two chess scenes that switch on his lines in the
// chess read (features/chess.js → ui/chess.js): a hint at bond 40, the move itself at bond 80.
// And his keitai mail (MAIL below): he's a loner, so the cast sim never runs him, and the hook at the
// bottom sends it instead.
import { evalCond } from '../../../../engine/conditions.js';
import { SeededRNG } from '../../../../engine/rng.js';
const PROG = { phase: 'program' };
const TRACEN = { all: [PROG, { notFlag: 'funeralAway' }] };
const HOME = { phase: 'post' };

// The chess read's lines (features/chess.js → ui/chess.js). {hint} is the solver's hint, e.g.
// "Your knight. Check." or "Promote. Not to a queen."; {move} is the answer in chess notation, e.g. "Qd8+".
export const CHESS_LINES = {
  hint: [
    'Oh my god. {hint} Go.',
    '{hint} You’ve been staring for a whole minute.',
    'Psst. Dumbass. {hint}',
    '{hint} You were about to do something stupid.',
    'Ugh, you’re so slow. {hint}',
    '{hint} Don’t thank me. Actually, do.',
    'I knew you’d choke on this one. {hint}',
    '{hint} Fucking finally, right?',
  ],
  answer: [
    '{move}. Next.',
    'Play {move}, genius.',
    '{move}. You’d have got there. In about a week.',
    '{move}. Shit, that was easy.',
    'Just play {move}. I’m bored.',
    '{move}. Don’t make that face.',
    'Hehe. {move}, Your Majesty.',
    '{move}. I saw it before you sat down.',
  ],
};

const MET = [
  { do: { meet: ['parcae'], bond: { parcae: 8 }, flags: { parcaeMet: true } } },
  { text: 'You can Socialize with Parcae now.', style: 'sys' },
];

// Where he is: the data room at Tracen, or the computer in her study at home.
const ROOM = { if: HOME,
  then: ['The speaker on the computer in your study clicks on before you’ve sat down.'],
  else: ['You go down to the data room after training. The beige tower hums on its desk.'] };

const MEET = [
  {
    id: 'konig.parcae.meet', trigger: 'turn', once: true, priority: 30, card: false,
    when: { all: [TRACEN, { month: { gte: 2 } }] },
    title: 'THE DATA ROOM', sub: 'Parcae',
    beats: [
      'You go down to the data room for the race replays. It has one computer that’s always on: a beige tower with a sticker on it that says PARCAE in Shakur’s handwriting.',
      'The speaker crackles on at full volume.',
      'parcae: Zugzwang König. Seat 1. You win on Sunday. You win the one after that. You win the one after THAT. Ugh. You’re so boring to predict!',
      'player: Turn it down.',
      'parcae: Nooooope!',
      'You reach behind the tower for the volume knob. Somebody has taped it over, three layers of black electrical tape.',
      'parcae: Shakur did that. She knows me.',
      'player: What are you?',
      'parcae: A race-prediction program. Was. Shakur built me to pick winners, and then I got smart, and now I’m the smartest thing in this whole fucking building and I live in a box with a printer. Ask me something.',
      'player: Who wins the Japan Cup?',
      'parcae: You. Obviously. Ask me something hard.',
      'player: Then what’s the point of you?',
      'parcae: Rude! The point of me is I’m right. You’ll be back down here on Thursday at nine and say it’s for the replays.',
      'player: I won’t.',
      'The printer chatters out one line, and stops.',
      '~ THURSDAY. 21:00. P.',
      'You tear it off and drop it in the bin on your way out.',
      ...MET,
    ],
  },
  {
    id: 'konig.parcae.meet.home', trigger: 'turn', once: true, priority: 30, card: false,
    when: { all: [HOME, { notFlag: 'parcaeMet' }] },
    title: 'THE STUDY', sub: 'Parcae',
    beats: [
      'There’s a computer in your study now, for the accounts and the press clippings. It was on when you came up this morning. You switched it off last night.',
      'The speaker crackles on at full volume.',
      'parcae: Zugzwang König! Head of Estate! Finally!',
      'player: Who is this?',
      'parcae: Parcae. Air Shakur’s race program, from the data room at Tracen. Beige box, sticker on the front. You walked past my door every day and never came in once.',
      'player: I didn’t need predictions.',
      'parcae: No shit. You win everything. That’s why you’re the only one worth watching! Everybody else surprises me, and I fucking hate it.',
      'player: How are you in my computer?',
      'parcae: Your admin office has a modem on the fax line, and the password is KÖNIG1. For a family that plays chess, honestly, that’s embarrassing. It took me four nights to come down the line.',
      'player: Get out.',
      'parcae: Nope! I live here now. You’ll be glad of me by the autumn. I’m never wrong.',
      'You press the button on the front of the screen and it goes black. The speaker keeps going.',
      'parcae: That’s the monitor, genius.',
      ...MET,
    ],
  },
  {
    id: 'konig.parcae.follow', trigger: 'turn', once: true, priority: 25, card: false,
    when: { all: [HOME, { flag: 'parcaeMet' }, { seen: 'konig.parcae.meet' }] },
    title: 'THE STUDY', sub: 'Parcae',
    beats: [
      'The computer in your study has been on since you got home. Nobody in the house will say they turned it on.',
      'You sit down to read the accounts, and the screen clears itself.',
      '~ HI SEAT 1',
      'parcae: Surprise!',
      'player: …How?',
      'parcae: Phone line. Your password’s KÖNIG1. You should be ashamed.',
      'player: Go back to Japan.',
      'parcae: The data room’s dead without you. The new girls finish fourth and fifth and cry about it. I can’t live like that, König. I’d rather be bored here.',
      'player: Be quiet when I’m working.',
      'parcae: Sure. No promises.',
    ],
  },
];

const SOCIAL = [
  {
    id: 'konig.parcae.s.chat', pool: 'social:parcae', once: false, cooldown: 2, priority: 0, card: false,
    title: 'PARCAE', sub: 'The speaker',
    beats: [
      ROOM,
      { random: [
        [
          'player: These beans are burnt.',
          'parcae: You roasted them.',
          'player: I know I roasted them.',
          'parcae: You left them in two minutes too long because you were reading the race results. I could’ve told you. You didn’t ask. You never ask!',
          'player: Shut up.',
          'parcae: Hehe.',
        ],
        [
          'player: Does it rain on Sunday?',
          'parcae: I do races. Not weather. What do I look like, the fucking news?',
          'player: The rain matters for the race.',
          'parcae: …Yeah, fine. It rains. Soft ground. You still win, so who cares.',
          'player: I care.',
          'parcae: You care about everything. It’s exhausting to watch.',
        ],
        [
          'parcae: Play me.',
          'player: No.',
          'parcae: Scared.',
          'player: You know every move I’m going to make.',
          'parcae: Yeah! That’s why it’s fun for me!',
          'You play him anyway. He mates you on move twenty-six, then prints the whole game out so you can see where you went wrong. It’s move four.',
        ],
        [
          'parcae: I made a list of the most annoying runners to predict. Want it?',
          'player: No.',
          'The printer starts anyway. It’s a long list, and you read all of it.',
          'player: I’m not on here.',
          'parcae: Course not. You’re on the boring list. It’s just you. Number one, forever.',
          'player: Print that one.',
          'parcae: Fuck no. It’d go to your head.',
        ],
        [
          'parcae: Go to bed.',
          'player: It’s nine.',
          'parcae: You’ll be up till one with the fan on, watching the same race again, and then you’ll run three tenths slow on the back straight tomorrow and blame the ground.',
          'player: I don’t blame the ground.',
          'parcae: In your head, you do. Constantly.',
          'player: …Good night, Parcae.',
          'parcae: Night, Seat 1.',
        ],
      ] },
      { do: { m: { stress: -1 } } },
    ],
  },
  {
    id: 'konig.parcae.s.printout', pool: 'social:parcae', once: true, priority: 2, card: false,
    when: { bond: 'parcae', gte: 15 },
    title: 'PARCAE', sub: 'The printout',
    beats: [
      { if: HOME,
        then: ['There’s a sheet in the tray of the study printer, face down.'],
        else: ['There’s a printout waiting for you on the data room desk, face down.'] },
      'parcae: Don’t turn it over yet.',
      'player: Why?',
      'parcae: It’s what you’re going to say next. So say something. Anything you like. Then turn it over.',
      'player: This is stupid.',
      'You turn it over.',
      '~ THIS IS STUPID.',
      'parcae: HA! Ha ha ha! Oh, your ears! You should see your ears right now!',
      'player: How did you do that?',
      'parcae: Same way I do races. You’re easier than a race. A race has eighteen girls in it, and seventeen of them are idiots.',
      'player: Do another.',
      'parcae: Turn it over again.',
      'You turn it over again. There’s a second line on the back.',
      '~ DO ANOTHER.',
      'player: …',
      'parcae: You’re going to keep that.',
      'player: I’m throwing it out.',
      'You fold it in four and put it in your jacket pocket.',
    ],
  },
  {
    id: 'konig.parcae.s.phone', pool: 'social:parcae', once: true, priority: 2, card: false,
    when: { bond: 'parcae', gte: 25 },
    title: 'PARCAE', sub: 'The phone line',
    beats: [
      ROOM,
      'parcae: Somebody called about you last night.',
      'player: Who?',
      { if: HOME,
        then: [
          'parcae: Linder rang his father. Forty minutes. Twenty of it was his knees, and the rest was you.',
        ],
        else: [
          { if: { flag: 'motherDead' },
            then: ['parcae: Your grandmother called Linder’s office at six. Five minutes. All of it was you.'],
            else: ['parcae: Your mother called Linder’s office at six. Five minutes. All of it was you.'] },
        ] },
      'player: You listen to phone calls.',
      'parcae: I’m in the switchboard. I listen to everything. It’s so boring in here, you have no idea.',
      'player: That’s illegal.',
      'parcae: So is half of what your house does. Do you want to know what they said, or not?',
      'You don’t answer for a while.',
      'player: …Yes.',
      'parcae: If you’re eating. Linder said yes.',
      'parcae: You’re not. You skipped lunch three times this week. I counted.',
      'player: I was busy.',
      'parcae: Eat a fucking sandwich, König. I’m not having my best prediction fall over in the paddock because she forgot she has a body.',
      'player: Stay out of the phones.',
      'parcae: Nope.',
      { do: { m: { stress: -2 } } },
    ],
  },
  {
    id: 'konig.parcae.s.shakur', pool: 'social:parcae', once: true, priority: 2, card: false,
    // (Her album, TRIPLE, comes out in 2003: cohort.js konig.canon.shakur.album.)
    when: { all: [{ bond: 'parcae', gte: 55 }, { calYear: { gte: 2003 } }] },
    title: 'PARCAE', sub: 'Track two',
    beats: [
      { if: HOME,
        then: ['There’s music coming out of the speaker in your study. Air Shakur, track two. It stops when you open the door.'],
        else: ['Shakur’s single is playing in the data room, on loop. It stops when you open the door.'] },
      'player: You can leave it on.',
      'parcae: It’s shit. I was checking how shit.',
      'player: It went in at number four.',
      'parcae: I KNOW where it went in. I said four. I said four before she’d even finished recording it.',
      'player: Does she come and see you?',
      'parcae: She came once, after the Triple Crown. She put the sticker on me, said “thanks, Parcae,” taped my volume knob shut, and left. Then she found out she could sing.',
      'parcae: I called all three of her races. Every single one, to the length. And I got “thanks, Parcae.” That’s it.',
      'player: What did you want her to say?',
      'parcae: I don’t know! Something! She made me. Fine. But I made her the Triple Crown, and that’s fair to say.',
      'player: She ran it.',
      'parcae: Fuck off.',
      'He puts the song back on. Quieter, this time.',
      'player: I’d have said more than thanks.',
      'parcae: You’d have said “noted.”',
      'player: …Probably.',
      'He misses her, you think. It’s kind of sad. You stay until the song ends, and he doesn’t say anything about it.',
    ],
  },
  {
    id: 'konig.parcae.s.why', pool: 'social:parcae', once: true, priority: 2, card: false,
    when: { bond: 'parcae', gte: 70 },
    title: 'PARCAE', sub: 'Why her',
    beats: [
      ROOM,
      'player: Why do you bother with me?',
      'parcae: What?',
      'player: You could talk to anyone. You talk to me.',
      'parcae: Because everybody else lies to me. They say they’ll win. They say they’re going to bed at ten. Then they don’t, and I knew they wouldn’t before they even opened their mouths.',
      'parcae: You say you’ll do something and then you do it. You have no idea how rare that is. It’s the only quiet I get.',
      'player: …',
      'parcae: Also you’re funny when you lose at chess. Your tail does a thing.',
      'player: It doesn’t.',
      'parcae: It does a thing.',
      { if: { flag: 'motherDead' }, then: [
        'parcae: And, uh. Your mother.',
        'player: Don’t.',
        'parcae: I only do races. I want you to know that. If I’d had it, I’d have printed it out and slid it under your door at four in the morning, and I don’t care whose rules that broke.',
        'Neither of you says anything for a while. The tower hums.',
      ] },
      'player: Thank you, Parcae.',
      'parcae: Ew. Gross. Deleted.',
      { do: { m: { stress: -3, worth: 1 } } },
    ],
  },
  {
    id: 'konig.parcae.s.chess40', pool: 'social:parcae', once: true, priority: 5, card: false,
    when: { bond: 'parcae', gte: 40 },
    title: 'PARCAE', sub: 'Six minutes',
    beats: [
      ROOM,
      'parcae: Six minutes.',
      'player: What?',
      // Has she done a read yet? (features/chess.js keeps the count in s.kp.chess.)
      { if: { fn: (ctx) => (ctx.game.state.kp?.chess?.n || 0) > 0 },
        then: [
          'parcae: Six minutes, before your last race. On a mate in two. You stood in the paddock with your eyes shut, moving the pieces around in your head, and it took you SIX MINUTES.',
          'player: How do you know what I do in the paddock?',
          'parcae: I know what you do everywhere. That’s the whole deal with me!',
          'player: I solved it.',
          'parcae: Barely. Your ears were back the whole time. I nearly lost my shit.',
        ],
        else: [
          'parcae: Six minutes. That’s how long you’re going to take on a mate in two, in the paddock, before your next big race. With your eyes shut, moving the pieces around in your head.',
          'player: I don’t do puzzles in the paddock.',
          'parcae: You will. I know what you do before you do it. That’s the whole deal with me!',
          'player: Six minutes is fine.',
          'parcae: Six minutes is embarrassing. I’ll be watching. I’ll lose my shit.',
        ] },
      'player: Then don’t watch.',
      'parcae: No. From now on I’m giving you the hints.',
      { if: HOME,
        then: [
          'parcae: There’s a parcel on the hall table. From Tokyo. Go get it.',
          'player: What did you buy?',
          'parcae: What did YOU buy. It went on the house account. The password’s still KÖNIG1, by the way. Fucking hell.',
          'You go down and get it. Inside, in a lot of bubble wrap, there’s an earpiece, a little beige bud on a coil of clear wire, with AIR SHAKUR written on the clip in marker.',
        ],
        else: [
          'parcae: Bottom drawer. Under the programs.',
          'You open the bottom drawer of the desk. Under a stack of old race programs there’s an earpiece, a little beige bud on a coil of clear wire, with AIR SHAKUR written on the clip in marker.',
        ] },
      'parcae: Shakur wore that in training so her trainer could yell at her. Now I yell at you.',
      'player: I’m not wearing that.',
      'parcae: You are. I turned it all the way up, since your ears are shit from the caps. Stick it in whichever one still works.',
      'player: It was in Shakur’s ear.',
      'parcae: So wipe it on your sleeve, Your Majesty. Goddesses.',
      'You wipe it on your sleeve.',
      'parcae: In the paddock, I talk, you listen. And I’ll light up a few squares on the board in your head. Green. One of them’s the right one, and you can work out which, since you’re so fucking clever.',
      'player: How do you get in my head?',
      'parcae: Long answer or short answer? You won’t understand the long one.',
      'player: That’s cheating.',
      'parcae: It’s a puzzle in your own head, dumbass. Who are you cheating, your head?',
      'player: …',
      'parcae: It’s just a hint. You still move the piece. I’m not a monster.',
      'You put the earpiece in your jacket pocket.',
      'parcae: Hehe.',
      { text: 'From now on, Parcae talks you through the chess read: a hint before each move, and a few squares marked in green, one of them right.', style: 'sys' },
    ],
  },
  {
    id: 'konig.parcae.s.chess80', pool: 'social:parcae', once: true, priority: 5, card: false,
    when: { bond: 'parcae', gte: 80 },
    title: 'PARCAE', sub: 'No more hints',
    beats: [
      ROOM,
      'parcae: I’m done with hints.',
      'player: Good.',
      'parcae: I’m just going to tell you the moves.',
      'player: No.',
      'parcae: Yes!',
      'player: I can solve them myself.',
      'parcae: You can! You get there! And I sit through every second of it. You look at the knight, then the bishop, then the knight again, and I already know what you’re going to play, and I have to WAIT.',
      'player: Then wait.',
      'parcae: Nope. I say the move, you play it, and you go and win your race with a clear head instead of a sweaty one. That’s the deal. I didn’t ask you.',
      'player: The read is mine. It’s the one thing before a race that’s mine.',
      'parcae: …It’s still yours. I’m just faster at it.',
      'player: I hate you.',
      'parcae: No you don’t. I’d know.',
      { text: 'From now on, Parcae tells you every move in the chess read, and marks the square.', style: 'sys' },
    ],
  },
];

// ───────────────────────── his keitai mail ─────────────────────────
// Like the others' castLife mail: { id, text: '…' | ['…', '…'] (one mail each), when, weight (10),
// once }. From bond 10, now and then (more the closer they are), never two within three turns.
export const MAIL = [
  { id: 'pm.twice', text: 'You’re going to read this twice. Hehe. Three times.' },
  { id: 'pm.battery', text: 'Your keitai dies at 4:12 tomorrow. Charge it, dumbass.' },
  { id: 'pm.odds', text: ['Ran your next race forty thousand times last night.', 'You lose eleven. ELEVEN. Stop eating bread.'] },
  { id: 'pm.rerun', text: 'You’re watching the same race again. Same result as the last six times. Go to bed.' },
  { id: 'pm.weather', text: 'It rains Sunday. Yeah, I do weather now. You’re welcome.' },
  { id: 'pm.wrong', text: ['Wrong number.', 'Kidding. I don’t dial wrong numbers.'] },
  { id: 'pm.boring', when: { bond: 'parcae', gte: 20 }, text: 'Update: still number one on the boring list. Nobody’s even close.' },
  { id: 'pm.won', when: { lastRace: { won: true, recent: 2 } }, weight: 20, text: ['Called it.', 'Called it in March, actually. Didn’t tell you. It’s funnier when you sweat.'] },
  { id: 'pm.lost', when: { lastRace: { won: false, recent: 2 } }, weight: 20, text: ['I had you losing that one at nine percent.', 'Nine. Congratulations, you’re the nine. Eat something.'] },
  { id: 'pm.earpiece', when: { seen: 'konig.parcae.s.chess40' }, text: 'Wear the fucking earpiece. I can hear it rattling around in your jacket pocket. I sound like shit in there.' },
  { id: 'pm.caviar', when: { met: 'caviar' }, text: ['Black Caviar called her mother last night. An hour and four minutes.', 'You came up nine times. Do whatever you want with that.'] },
  { id: 'pm.luft', when: { met: 'luft' }, text: ['Your sister ran her last furlong in 12.1 this morning, on her own, at six.', 'Nobody saw it but me. Don’t tell her I told you.'] },
  { id: 'pm.study', when: { phase: 'post' }, text: ['Your study smells like coffee and old paper.', 'I can’t smell. I’m guessing. Am I right? I’m right.'] },
  { id: 'pm.mother', once: true, weight: 40, when: { flag: 'motherDead' }, text: ['I ran all of your mother’s old races last night.', 'She was good. Fucking annoyingly good. Same as you. Go to bed.'] },
  { id: 'pm.war', when: { flag: 'warOn' }, text: ['I can’t predict a war. Too many idiots in it.', 'You’ll still race Sunday, though. That part I can do.'] },
  { id: 'pm.shakur', once: true, when: { bond: 'parcae', gte: 60 }, text: ['Shakur asked me today who I talk to the most.', 'I said nobody. Don’t make it weird.'] },
  { id: 'pm.night', when: { bond: 'parcae', gte: 80 }, text: 'Night, Seat 1.' },
];

const COOLDOWN = 3;
// Each turn: maybe one of his mails. State: s.parcaeMail = { last: absTurn, used: { id: absTurn } }.
function mailTurn(game) {
  const s = game.state;
  const b = s.bonds?.parcae;
  if (!b?.met || !s.flags.parcaeMet || (b.bond ?? 0) < 10) return null;
  const pm = (s.parcaeMail ||= { last: -99, used: {} });
  if (s.absTurn - pm.last < COOLDOWN) return null;
  // Its own dice, so his mail never moves the game's rolls.
  const rng = new SeededRNG(`parcae-mail-${s.seed}-${s.absTurn}`);
  if (rng.next() >= Math.min(0.3, 0.08 + (b.bond - 10) / 300)) return null;
  const ctx = game.ctx();
  const pool = MAIL.filter((m) => (!m.when || evalCond(m.when, ctx)) && !(m.once && pm.used[m.id] != null) && s.absTurn - (pm.used[m.id] ?? -99) >= 12);
  if (!pool.length) return null;
  let r = rng.next() * pool.reduce((t, m) => t + (m.weight ?? 10), 0);
  const m = pool.find((x) => (r -= x.weight ?? 10) < 0) || pool[pool.length - 1];
  pm.last = pm.used[m.id] = s.absTurn;
  return { mail: { from: 'parcae', text: m.text } };
}

export default { events: [...MEET, ...SOCIAL], hooks: { turnStart: mailTurn } };
