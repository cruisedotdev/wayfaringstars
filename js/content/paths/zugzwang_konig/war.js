// Zugzwang König's career: the war (docs/konig/BRIEF.md §5 H; PLAN.md §1, 77–87).
//
// Zange is sent at Venus (zange.js, the order): warStage 1, konig.zange.hit, then konig.war.talks1
// queued. From there (← = set here):
//   konig.war.talks1      Metz. House Beowulf meets Versailles for the house, because the girl came out
//                         of its school. A shouting match. warStage ← 2.
//   konig.war.talks2      Saarbrücken. Heinrich brings twelve rifles; Versailles's negotiator shoves him,
//                         and a guard shoots the negotiator. warStage ← 3.
//   konig.war.press       the papers take sides (Fritz in Munich, Versailles in Paris). warStage ← 4.
//   konig.war.strasbourg  the third talks: THE MASSACRE OF STRASBOURG. Beowulf's guard kill the French
//                         delegation whatever she says. Go back for Venus (venusSaved ←) or go to the
//                         car (venusLeft ←; Venus dies, retired in the sim). warStage ← 5, then
//                         warStart (mech.js) sets warOn, warStage 6, the front at 50.
//   konig.war.recall      still in the Program: one day at Tracen to pack (before mother.js's grave).
//   The months: mech.js rolls the front every turn now (warMonth; the council's roll, PLAN §5, 141,
//   features/war_council.js). A month scene, konig.war.g.* / .s.* / .f.*, plays on the first turn of
//   each month (even turns), from that turn's roll. The turns between (odd turns): konig.war.t.* once
//   each, konig.war.p.radio now and then, the council (konig.wc.c.*), and with Venus saved,
//   konig.war.v.* (the letter, the call, the long room: the push for talks). MONTHS counts calendar
//   months since Strasbourg (two turns each).
//   The ends, the turn warEnd is set (the ending plays at that turn's end): konig.war.end.german /
//   .french / .peace. The front reaching 0 or 100 ends it, however long that takes (no cap, PLAN
//   §1, 82), and Venus saved ends it in peace seven months in (mech.js PEACE_AT). On Beowulf's route
//   (wcRoute 'beowulf', features/war_council.js) she can't go back for Venus at Strasbourg. The houses
//   falling at a year end (housesFell) ends the run before any scene: the Penitent tells that one.
//   Race days: konig.war.race.*.
//   warLast ←       the last month's kind, so the map keeps its arrows on the turn between.
//   bellsStopped ←  the Institute's bells are off for the war.
//   hannahFront ←   Hannah Schulz went to the front as a runner.
//   warAsked ←      she asked for talks in public, on television or through the committee (Venus saved).
import { warStart, fundWar } from './mech.js';
import { frontWhere } from './warmap.js';
import { fmtMoney } from '../../../engine/util.js';

const S = (ctx) => ctx.game.state;
const F = (ctx) => ctx.game.state.flags;
const FRONT = (ctx) => S(ctx).m.front ?? 50;
// Months since the war began (1 = the first month's roll).
const monthNo = (ctx) => Math.max(0, Math.ceil((S(ctx).absTurn - (F(ctx).warStartAbs ?? S(ctx).absTurn)) / 2));
const MONTHS = (lo, hi = 99) => ({ fn: (ctx) => { const n = monthNo(ctx); return n >= lo && n <= hi; } });

const JAPAN = { phase: 'program' };
const AT_WAR = { all: [{ flag: 'warOn' }, { notFlag: 'warEnd' }] };
// How the month went (mech.js turnStart rolls every turn; the month scene plays on the first turn of
// the month, an even turn).
const MONTH_TURN = { all: [{ flag: 'warMonth' }, { fn: (ctx) => S(ctx).time.turn % 2 === 0 }] };
const MONTH = (kind) => ({ all: [AT_WAR, MONTH_TURN, { flag: 'warMonth', eq: kind }] });
// The turns between the months.
const BETWEEN = (...more) => ({ all: [AT_WAR, { not: MONTH_TURN }, ...more] });
// Beowulf's route (features/war_council.js konig.wc.offer): his guard keep her from Venus.
const BEOWULF = { flag: 'wcRoute', eq: 'beowulf' };
const SAVED = { flag: 'venusSaved' };
const LEFT = { flag: 'venusLeft' };
const CAVIAR = { all: [{ flag: 'partner', eq: 'caviar' }, { here: 'caviar' }] };
const ZANGE = { all: [{ flag: 'zWithKonig' }, { flag: 'zRoute', eq: 'leash' }] };
const GERMAN_RACE = { fn: (ctx) => ctx.race?.country === 'Germany' };
const JP_RACE = { fn: (ctx) => ctx.race?.circuit === 'JP' };
const ABROAD_RACE = { fn: (ctx) => !!ctx.race && ctx.race.circuit !== 'JP' && ctx.race.country !== 'Germany' };

// The map keeps the month's arrows through the turn after it (warmap.js reads warLast).
const MARK = { do: { fn: (ctx) => { const k = F(ctx).warMonth; if (k && k !== 'peace') F(ctx).warLast = k; } }, silent: true };

// Where the line is, said the way the telex says it.
function dispatch(ctx) {
  const k = F(ctx).warMonth;
  const w = frontWhere(FRONT(ctx));
  if (w.side === 'border') {
    if (k === 'german') return 'The French are back over the border. The line is on the Rhine again, where it started.';
    if (k === 'french') return 'The Bundeswehr is back over the border. The line is on the Rhine again, where it started.';
    return 'The line is on the border, along the Rhine, where it started.';
  }
  if (w.side === 'german') {
    if (k === 'german') return `The Bundeswehr holds ${w.held}, and it’s pushing for ${w.next}.`;
    if (k === 'french') return `The French have pushed the line back toward the border. The Bundeswehr still holds ${w.held}.`;
    return `The Bundeswehr holds ${w.held}. Nobody has moved.`;
  }
  if (k === 'french') return w.next ? `The French army holds ${w.held}, and it’s pushing for ${w.next}.` : `The French army holds ${w.held}.`;
  if (k === 'german') return `The Bundeswehr has pushed the French back toward the border. They still hold ${w.held}.`;
  return `The French army holds ${w.held}. Nobody has moved.`;
}

const retireVenus = (ctx) => {
  const n = S(ctx).world?.npcs?.venus;
  if (n) n.ret = true;
};

// A month scene: plays on the month's turn when the roll went `kind`. The scenes of a kind take
// turns: one is eligible only while no other of its kind has played fewer times (the engine breaks
// priority ties by array order). A `once` scene leaves the rotation after it plays.
const KINDS = { german: [], stalemate: [], french: [] };
const nextUp = (kind, id) => ({ fn: (ctx) => {
  const seen = S(ctx).seen;
  const mine = seen[id] || 0;
  return KINDS[kind].every((o) => (o.once && seen[o.id]) || (seen[o.id] || 0) >= mine);
} });
const monthly = (kind, id, rest) => {
  KINDS[kind].push({ id, once: !!rest.once });
  return {
    id, trigger: 'turn', group: 'war', once: false, priority: 30, card: false,
    ...rest, when: { all: [MONTH(kind), nextUp(kind, id)] }, beats: [MARK, ...rest.beats],
  };
};
// The rest of the war, once each, on the turns between.
const between = (id, when, priority, rest) => ({
  id, trigger: 'turn', group: 'war', priority, chance: 0.75, when: BETWEEN(...[].concat(when)), ...rest,
});

// ───────────────────────── before the war ─────────────────────────

const TALKS1 = {
  id: 'konig.war.talks1', group: 'war', priority: 80, title: 'METZ', sub: 'The first talks',
  beats: [
    { if: JAPAN,
      then: [
        'Your keitai goes at five in the morning. It’s the committee secretary, in the long room in Bavaria, with the speakerphone in the middle of the table and all eight heads of house round it.',
        'secretary: The French embassy has put it in writing now, Head of Estate. The Royal Stables of Versailles want to meet the house about Venus Paques. In Metz, on Thursday.',
      ],
      else: [
        'The French embassy’s letter is in the middle of the table in the long room when you come down at seven, still in its envelope.',
        'secretary: The Royal Stables of Versailles want to meet the house about Venus Paques, Head of Estate. In Metz, on Thursday.',
      ] },
    'margarethe: Metz is mine. Talks are what my house is for. I’ll take two lawyers and a man from the Foreign Office who owes me a favor, and we’ll be home for dinner.',
    'heinrich: No.',
    'heinrich: The girl came out of my school. If anybody in Metz says her name, I answer for it. Not Fritz.',
    'margarethe: You’ll start a fight in the lobby.',
    'heinrich: I won’t start anything.',
    { if: JAPAN,
      then: ['Nobody else says a word. All you can hear down the line is the hiss, and somebody’s pen tapping on the table.'],
      else: ['Nobody else says a word. Hedwig Geriat is looking at you over her glasses, and so is everyone else.'] },
    { prompt: 'Heinrich goes to Metz. What does he say there?', choice: [
      { text: '“She was nobody’s. Say that.”', hint: 'Beowulf up. Honor down.', do: { m: { hBeowulf: 4, honor: -3 } },
        then: ['heinrich: That’s what she is.', 'Margarethe writes something down and underlines it twice.'] },
      { text: '“Say the house is sorry. Then say nothing else.”', hint: 'Fritz, Honor up. Beowulf down.', do: { m: { hFritz: 3, hBeowulf: -4, honor: 2 } },
        then: ['heinrich: Once. I’ll say it once.', 'He says it back to you right there, flat, to show you he can.'] },
      { text: '“Let them talk first. Listen.”', hint: 'Müller up.', do: { m: { hMuller: 3 } },
        then: ['konrad: That’s the right opening.', 'heinrich: I know how to listen, Konrad.'] },
    ] },
    '--',
    'Heinrich goes to Metz on Thursday with two knights and a driver. Margarethe sends her man from the Foreign Office anyway, to sit at the end of the table and take notes.',
    { if: JAPAN,
      then: ['She calls you on Friday morning, Japan time, to read the notes to you.'],
      else: ['On Friday morning she brings the notes up to the study herself.'] },
    'margarethe: Forty minutes. The first twenty were lawyers. The last twenty were Heinrich and the man from Versailles on their feet, shouting at each other across the table in two languages.',
    'margarethe: The Frenchman said this house sends children to break legs. Heinrich said Versailles trains its girls to fall over. My man stopped writing after that.',
    'player: Did they agree on anything?',
    'margarethe: To meet again. In Saarbrücken, on our side of the border. They asked for somebody who isn’t Heinrich.',
    'Heinrich has already told the secretary he’s going.',
    { do: { flags: { warStage: 2 }, queue: { id: 'konig.war.talks2', in: 2 } }, silent: true },
  ],
};

const TALKS2 = {
  id: 'konig.war.talks2', group: 'war', priority: 80, title: 'SAARBRÜCKEN', sub: 'The second talks',
  beats: [
    'You told Heinrich to take four guards to Saarbrücken. He takes twelve, in the gray Beowulf coats, with rifles, and tells the secretary the other eight are drivers.',
    'The talks are in a hotel by the river, on the German side, so nobody can tell him no.',
    'Versailles sends a new man, Bernard Lefèvre, who has done the Royal Stables’ talking for thirty years. He’s sixty, with white hair and a briefcase, and the papers say he’s good at this.',
    'He sees the rifles in the lobby, and stops walking.',
    '--',
    { if: JAPAN,
      then: [
        'You see it the way everybody else does: on the news. NHK runs it at nine with the sound off and subtitles, on the television in the common room.',
        'Somebody on the sofa turns round to look at you. Then everybody does.',
      ],
      else: ['You see it the way everybody else in Germany does: on the news at eight, on the television in the study, with Margarethe standing behind your chair.'] },
    'A ZDF crew was in the lobby to film the handshake. They film this instead.',
    'Lefèvre comes out of the meeting room first, red in the face, talking. Heinrich comes out behind him. Lefèvre turns round, says something no microphone catches, and shoves Heinrich in the chest with both hands.',
    'Heinrich doesn’t move. The guard behind him does.',
    'One shot. Lefèvre sits down on the hotel carpet, and then he lies down.',
    'The tape runs on for six more seconds. Nobody in it moves at all.',
    '--',
    { if: JAPAN,
      then: ['Heinrich calls at two in the morning. You take it in the corridor by the window, in your socks.'],
      else: ['Heinrich comes up to the study at eleven, still in his coat.'] },
    'heinrich: The boy did his job. A man put his hands on me in front of my guard. Tobias is nineteen. He did what he’s trained to do.',
    'player: He shot a diplomat.',
    'heinrich: He shot a man who put his hands on the house.',
    'heinrich: The French police want him. So does Berlin. I want to know what you want.',
    { prompt: 'The guard’s name is Tobias Kern.', choice: [
      { text: 'Hand him to the French police.', hint: 'Fritz, Honor up. Beowulf down a lot.', do: { m: { hBeowulf: -8, hFritz: 4, honor: 3 } },
        then: ['heinrich: As you like.', 'He drives the boy to the border himself on Friday, at six in the morning, and doesn’t speak to you for two weeks.'] },
      { text: '“He stays with the house. Nobody gets him.”', hint: 'Beowulf, Pressure up. Fritz, Honor down.', do: { m: { hBeowulf: 6, hFritz: -4, honor: -3, pressure: 4 } },
        then: ['heinrich: Good.', 'Tobias Kern goes behind the walls of the Institute that night and doesn’t come out again. Berlin asks for him twice, politely, and then stops asking.'] },
    ] },
    { do: { flags: { warStage: 3 }, queue: { id: 'konig.war.press', in: 1 } }, silent: true },
  ],
};

const PRESS = {
  id: 'konig.war.press', group: 'war', priority: 80, title: 'THE PAPERS', sub: 'Munich and Paris',
  beats: [
    { if: JAPAN,
      then: ['Margarethe faxes you the morning papers every day now, to the machine in the Director’s office. Tazuna brings them up to 216 at seven, still warm and curling, and doesn’t look at the front pages.'],
      else: ['Margarethe has the morning papers on your desk by six every day now, German on the left and French on the right.'] },
    'Bild has the shove on the front page, cropped so you can’t see the rifle. The headline is HE ATTACKED FIRST. Inside there’s a photo of Tobias Kern at his confirmation, and two pages on how France has always wanted to tell German Umamusume how to race.',
    'Le Figaro has Lefèvre’s widow on the steps of a church in Lyon. Le Monde’s headline is three words: THEY CAN’T STOP. Under it there’s a photo of you at the Japan Cup, walking past Venus’s hand.',
    'margarethe: Bild does what I ask. The Süddeutsche does about half of it. The Frankfurter Allgemeine does nothing for anybody, and it’s on our side anyway, so you can see how the country feels.',
    'margarethe: Versailles has Le Figaro and the radio. They’re good. They found that photo in a day.',
    'player: I didn’t want to shake her hand.',
    'margarethe: I know. It’s a very good photo.',
    { prompt: 'Margarethe is waiting.', choice: [
      { text: 'Let Margarethe run it.', hint: 'Fritz up. Honor down.', do: { m: { hFritz: 5, honor: -2 } },
        then: ['margarethe: Thank you. You won’t like Thursday’s.', 'You don’t. Thursday’s Bild has a drawing of a French cockerel with its neck wrung on the front page.'] },
      { text: 'Tell her to stop.', hint: 'Fritz down. Honor up.', do: { m: { hFritz: -5, honor: 2 } },
        then: ['margarethe: I can stop ours. I can’t stop theirs.', 'She stops hers. Versailles doesn’t. By the end of the week the Süddeutsche is asking on page two why the house won’t defend itself.'] },
      { text: 'Talk to a reporter yourself.', hint: 'Self-worth up. Fritz, Honor down.', do: { m: { worth: 3, hFritz: -3, honor: -3 } },
        then: [
          { if: JAPAN,
            then: ['You give a man from the Süddeutsche ten minutes in the Tracen lobby. He asks about Venus Paques four different ways.'],
            else: ['You give a man from the Süddeutsche ten minutes in the yard. He asks about Venus Paques four different ways.'] },
          'player: She’s second in the world. I’m first. Write that down.',
          'He does. So does Le Monde, the next morning, under a photo of her in plaster.',
          'margarethe: (on the phone) Never again. Please.',
        ] },
    ] },
    '--',
    'On Friday Berlin and Paris say it together, at two press conferences at the same hour: a third meeting, in Strasbourg, with ministers from both governments and the press at the door. The house is invited. So is Versailles.',
    { if: { seen: 'konig.post.linder' },
      then: ['Six of the eight houses put a name on the list for Strasbourg. Moka doesn’t. He says, on duty, that House Linder trains runners, and it does not go to meetings with rifles.'],
      else: ['Six of the eight houses put a name on the list for Strasbourg. Anselm Linder doesn’t. He says his house trains runners, and it doesn’t go to meetings with rifles.'] },
    'Margarethe doesn’t either.',
    'margarethe: I won’t stand in a room with Heinrich’s guard and the French police and a camera. Somebody will do something stupid, and I’d like to be in Munich when they do.',
    { do: { flags: { warStage: 4 }, queue: { id: 'konig.war.strasbourg', in: 2 } }, silent: true },
  ],
};

const SAVE = {
  flags: { venusSaved: true }, rivalry: { venus: -85 }, bond: { venus: 15 },
  m: { hBeowulf: -8, hGeriat: -4, honor: 4, pressure: 4 },
};
const LEAVE = {
  flags: { venusLeft: true }, m: { hBeowulf: 5, worth: -6, pressure: 4 }, fn: retireVenus,
};

const STRASBOURG = {
  id: 'konig.war.strasbourg', group: 'war', priority: 85, title: 'STRASBOURG', sub: 'The third talks',
  beats: [
    { do: { flags: { warStage: 5 } }, silent: true },
    { if: JAPAN,
      then: [
        'Ottokar books you on the night flight from Narita to Frankfurt, and a car from Frankfurt to Strasbourg. You don’t sleep on either.',
        'Heinrich meets you at the hotel with twenty of his guard. They came from Bavaria on a bus.',
      ],
      else: ['It’s four hours from the Institute to Strasbourg. Ottokar sends two cars, and Heinrich sends a bus behind them with twenty of his guard on it.'] },
    'The hotel is by the cathedral. There are French flags on one side of the door and German flags on the other, and French police all the way down the street, with the cameras behind them.',
    'Inside, the French police captain asks Heinrich’s men to leave their rifles in the cloakroom. Heinrich says no. The captain asks again, in German this time, and Heinrich says no again, in French.',
    '--',
    'Venus is already in the meeting room.',
    'She’s in a wheelchair, with both legs in plaster to the knee, between the French minister for sport and a man from Versailles. When she sees you she waves with both arms, the way she does at the gate.',
    'venus: König! You came! They said you wouldn’t come.',
    'She wheels herself round the end of the table to you, badly, and knocks a chair over on the way.',
    'venus: I told them it wasn’t you. I said it to the minister, and on the radio, and to my mother. König wouldn’t send a girl. König would want to beat me herself, on the grass, where everybody can see.',
    'venus: And when I can walk, you’ll teach me. Yes?',
    'You don’t say anything. She nods anyway, and pats the back of your hand twice.',
    '--',
    'The ministers talk for an hour. Then the police captain comes in and says something in the French minister’s ear, and the French minister stands up and says the meeting won’t go on with rifles in the building.',
    'heinrich: Then it won’t go on.',
    'The German minister is on his feet too. Everyone at the table is talking at once.',
    'Heinrich leans down to your ear.',
    'heinrich: Go to the car, Head of Estate.',
    'player: Why?',
    'heinrich: Go to the car.',
    { prompt: 'Heinrich is waiting.', choice: [
      { text: '“Stand them down, Heinrich.”',
        then: ['heinrich: When you’re in the car.', 'He takes you by the elbow, which nobody has done since you were six, and walks you to the door himself.'] },
      { text: 'Go to the car.', then: ['You get up and go. Nobody at the table sees you leave.'] },
    ] },
    '--',
    'You’re halfway down the corridor when it starts.',
    { cue: 'assets/soundtracks/StrausborgMassacre.mp3' },
    'Your ears have been bad since the caps, and it all comes to you flat, like books dropped on a floor upstairs, one after another.',
    'The long runs are the guard’s rifles. You feel those in your back teeth more than you hear them, ten and fifteen shots at a time.',
    'The short ones are pistols.',
    'The wall next to you jumps. There’s a hole in the wallpaper by your head, and plaster dust coming out of it, all down your sleeve.',
    'Then people are running past you the other way, French police with their pistols out, and somebody is screaming in French, and then nobody is.',
    'You look back. The first policeman gets to the door of the meeting room with his pistol up, fires twice into the smoke, and sits down against the frame with his jaw shot away.',
    'One of the others slips in what’s coming out of him, and goes down on his hands, and gets up with them red, and goes in anyway.',
    '<3 Your heart is going hard.',
    'Behind you, the door to the meeting room is open.',
    'Gray smoke rolls out of it along the ceiling. It smells of burnt powder, and under that, blood.',
    { card: 'THE MASSACRE OF STRASBOURG' },
    { do: { m: { stress: 10 } } },
    { if: BEOWULF, then: [
      'Two of Heinrich’s guard come up the corridor behind you and stand in front of the door, with their rifles across their chests.',
      'guard: Head of Estate. Herr Beowulf’s orders. You go to the car.',
      'player: Venus Paques is in there.',
      'guard: Yes, Head of Estate. He said you’d say that.',
      'You told Heinrich to get her out of your way. This is him doing it, and his guard won’t let you past.',
    ] },
    { prompt: 'Venus is still in there.', choice: [
      { text: 'Go back for her.', hint: 'Venus lives. Rivalry mostly gone. Honor, Pressure up. Beowulf, Geriat down.', do: SAVE,
        req: { not: BEOWULF }, lockText: 'Two rifles across the door. You won’t get past them.',
        then: [
          'You go back in.',
          'You have to step over the policeman in the doorway. There’s brass all over the carpet past him, hundreds of casings, and they roll under your shoes.',
          'There’s smoke under the ceiling, and nobody in the room is shouting anymore. Heinrich’s guard are standing in the doorways with their rifles pointed at the floor. One of them sees who you are and steps out of your way.',
          'You go past him close enough to feel the heat coming off his barrel.',
          'You don’t look at the table.',
          'You see some of it anyway. The cloth is dragged half off, the water jugs are in pieces, and the man from Versailles is still in his chair, folded over onto his papers. The French minister is on the floor. You only see his shoes.',
          'In here it stinks of shit as well, because somebody’s bowels have gone.',
          'Venus’s wheelchair is on its side by the window. She’s on the floor behind it with her arms over her head, and her legs out in front of her in their plaster, where she can’t move them.',
          'The window over her has three holes in it, and there’s glass in her hair. There’s blood on her plaster, a lot of it. You check, and it isn’t hers.',
          'You get one arm under her knees and one behind her back, and pick her up.',
          'venus: König..?',
          'player: Be quiet.',
          'You carry her out through the kitchens, past a cook sitting on the floor with his hands on his head, and out of the back door into the street. The police are running the other way. One of them points a pistol at you, sees what you’re carrying, and lowers it.',
          'She holds on to your collar with both hands the whole way. She doesn’t say anything until you put her down on the back seat of an ambulance.',
          'venus: You came back for me.',
          'You shut the door on her.',
        ] },
      { text: 'Go to the car.', hint: 'Venus dies. Beowulf, Pressure up. Self-worth down.', do: LEAVE,
        then: [
          'You go to the car.',
          'Heinrich’s driver has the engine running. Heinrich gets into the front a minute after you, and the car pulls out before his door is shut.',
          'You’re over the Rhine at Kehl before the first ambulance gets to the hotel.',
          'heinrich: They drew first. Ask anyone who was in there. Ask my men.',
          'You look at the back of his head all the way to the autobahn.',
        ] },
    ] },
    '--',
    'The radio reads the names at midnight, slowly, one at a time. The French minister for sport is the first.',
    { if: SAVED,
      then: ['Eleven names. Venus Paques isn’t one of them. She’s in a hospital across the river, and French television shows the back door of the hotel all night: a tall girl in a dark coat carrying her out of it.'],
      else: ['Twelve names. Venus Paques is the last one.'] },
    'Heinrich’s guard say the French police fired first. The French police say Heinrich’s guard did. The cameras were all out in the street.',
    'On Monday France shuts the border. On Wednesday France and Germany are at war, for the fourth time since 1870.',
    { card: 'THE FOURTH FRANCO-GERMAN WAR', sub: '{year}' },
    { do: { fn: (ctx) => warStart(ctx.game) } },
  ],
};

// Still in the Program: the house recalls her (mech.js warStart has already made her a graduate).
// Above mother.js's grave (95), so she packs in Tokyo before her first morning home.
const RECALL = {
  id: 'konig.war.recall', trigger: 'turn', group: 'war', priority: 99,
  when: { all: [{ flag: 'recalled' }, AT_WAR] },
  title: 'THE RECALL', sub: 'Tracen Academy',
  beats: [
    'You fly back to Tokyo for one day, to pack.',
    'The fax from the house is on the Director’s desk when you get there, weighted down at the corners with her stapler and a cup. It came at four in the morning. Tazuna found it on the floor under the machine.',
    'The committee recalls its Head of Estate to Bavaria for the duration of the war. All eight heads of house have signed it. Heinrich Beowulf signed first.',
    '<3 You can feel your heart.',
    'director: Well. Aha. Sit down, Ms. Germany. No? No. You never do.',
    'director: The Program has never lost a student to a war, dearie, and I won’t start with you. You’re not expelled. You haven’t failed. You graduate with your year, and if you can’t come for it, I’ll post you the diploma myself!',
    'Tazuna puts four forms on the desk in front of you.',
    'player: Is all of this required?',
    'director: Every page, dearie! Sign here. And here. Aha, and there.',
    '--',
    'Room 216 looks the way it did the morning you left for Strasbourg. Your bed is made. The fan is on the windowsill where you left it.',
    { if: { flag: 'partner', eq: 'caviar' },
      then: [
        'Caviar has her suitcase open on her bed too, and she’s throwing things into it without folding them.',
        'caviar: I called Mum. She said no. Then she said a lot of other things. Then she said go.',
        'player: You’re not coming.',
        'caviar: What? Sorry. What?',
        'player: You have one term left. Finish it. Then come.',
        'caviar: No. No, sorry, no. I’m not sitting on this bed watching it on the news every night with your face in it. I did that already, with Strasbourg. I sat right here and watched it, and I couldn’t even ring you..!',
        'player: Finish the term. Ottokar will book the flight for the day after.',
        'caviar: …You’ll pick up? If I ring?',
        'player: I’ll pick up.',
        'She takes everything back out of the suitcase, one thing at a time, and puts it in the drawers, still not folded.',
      ],
      else: [
        'Caviar sits on her bed with her knees up and watches you pack. She doesn’t offer to help. She knows you’d say no.',
        'caviar: I’ll leave the lamp on. At night. I know you won’t be here. It’s stupid. Sorry.',
        { prompt: 'She’s waiting for you to say something.', choice: [
          { text: '“Leave it on.”', hint: 'Caviar bond up.', do: { bond: { caviar: 4 } },
            then: ['caviar: Okay. I will.', 'She’s crying a little by the time you shut the case. She doesn’t try to hide it.'] },
          { text: '“Sleep with it off. You need the sleep.”', do: { bond: { caviar: 1 } },
            then: ['caviar: …Okay.', 'She nods, and doesn’t mean it.'] },
        ] },
      ] },
    { if: { met: 'luft' }, then: ['Lüft’s door, 214, is shut, and there’s no light under it. You don’t knock.'] },
    { if: { flag: 'zWithKonig' }, then: [
      'Zange is waiting at the end of the corridor, outside the old linen room, with one bag at her feet and her hands behind her back. She’s been packed since the news.',
      'zange: I come, Head of Estate?',
      'player: You come.',
      'zange: Yes. Thank you.',
    ] },
    'Linder carries the trunks down himself, two at a time. Ottokar has you on the 21:40 to Munich.',
    { do: { m: { stress: 5 } } },
  ],
};

// ───────────────────────── the months ─────────────────────────

const GERMAN = [
  monthly('german', 'konig.war.g.telex', {
    title: 'THE STUDY', sub: 'A quarter past four',
    beats: [
      'Heinrich is in the study at a quarter past four with the night’s telexes from the Bundeswehr in his hand. He reads them out standing up.',
      (ctx) => [`heinrich: ${dispatch(ctx)}`],
      { random: [
        ['heinrich: They left their guns on the road. Forty of them. We’re using them.'],
        ['heinrich: Three of my knights are in a field hospital behind the line. None of them badly. They asked me to tell you.'],
        ['heinrich: The French blew the bridges behind them. The engineers had a new one up by the next afternoon.'],
      ] },
      'There’s a map of the border on the wall behind your desk, from the Channel down to Basel, with pins in it. You get up and move the pins yourself, one at a time, while he watches.',
      { random: [
        ['heinrich: Your mother would have liked this.', 'player: My mother liked very few things.', 'heinrich: She’d have liked this.'],
        ['heinrich: The squires want the radio on at breakfast.', 'player: After the bells.', 'heinrich: After the bells, then.'],
        ['He waits until you’ve finished, checks every pin against the telex, and moves one of them two millimeters to the left.'],
      ] },
      { do: { m: { pressure: -2 } } },
    ],
  }),
  monthly('german', 'konig.war.g.yard', {
    title: 'THE YARD', sub: 'Königsstätten',
    beats: [
      (ctx) => [`It’s on the radio at breakfast. ${dispatch(ctx)}`],
      'By the time you come out for morning work the yard is full of squires, stamping their steel soles on the cobbles in time, the way the house does for a win.',
      'A girl of about nine stops you at the boot room door, with one boot on and the other in her hand.',
      '“Head of Estate. Are we winning?”',
      { prompt: 'She’s nine.', choice: [
        { text: '“Yes.”', hint: 'Honor up.', do: { m: { honor: 1 } },
          then: ['She runs off to tell the others with her boot still in her hand. The stamping gets louder.'] },
        { text: '“Put your other boot on.”',
          then: ['She does it right there, hopping, and salutes, and runs off.'] },
      ] },
    ],
  }),
  monthly('german', 'konig.war.g.news', {
    title: 'THE NEWS', sub: 'Eight o’clock',
    beats: [
      (ctx) => {
        const w = frontWhere(FRONT(ctx));
        return w.side === 'german'
          ? [
            `The eight o’clock news shows Bundeswehr trucks driving through ${w.held}, past shut shops, in the rain.`,
            'The camera stays on the people on the pavement. Old men, mostly, and women with shopping bags, and a girl in a racing school tracksuit who watches the trucks go past with her hands in her pockets.',
            'The town’s racecourse is behind the reporter. There are tanks parked on the turf in a row, where the rail used to be.',
          ]
          : [
            'The eight o’clock news shows Bundeswehr trucks driving back into a town in the Palatinate that the French left on Tuesday.',
            'People are out on the pavement in the rain, clapping. An old woman hands a soldier a cake through the window of his truck, and the camera stays on her too long.',
            'Behind the reporter, the town’s racecourse has a crater in the home straight.',
          ];
      },
      'You watch it to the end. Then the weather.',
      { do: { m: { stress: 3 } } },
    ],
  }),
  monthly('german', 'konig.war.g.hedwig', {
    once: true, title: 'A NOTE', sub: 'House Geriat',
    beats: [
      (ctx) => [dispatch(ctx)],
      'Hedwig Geriat sends a note up to the study with one of her archivists. Fountain pen, cream paper, the Geriat crest pressed into the top.',
      '~ Head of Estate. The register has a page for every war the house has seen. This morning I began a new one, in my own hand. I have entered the names of our knights at the front, and the towns they have taken. Your mother would be proud. Your great-grandmother would be prouder. Blood tells. It always has.',
      '~ H. G.',
      { prompt: 'The archivist is waiting for an answer.', choice: [
        { text: 'Thank her.', hint: 'Geriat up.', do: { m: { hGeriat: 4 } },
          then: ['You send the archivist back down with two words: Thank you.'] },
        { text: 'Send the note back.', hint: 'Geriat down. Honor up.', do: { m: { hGeriat: -4, honor: 1 } },
          then: ['You send it back down with the archivist, folded the way it came. Hedwig doesn’t send another one.'] },
      ] },
    ],
  }),
];

const STALEMATE = [
  monthly('stalemate', 'konig.war.s.lists', {
    title: 'THE LISTS', sub: 'Thursday',
    beats: [
      (ctx) => [dispatch(ctx)],
      'It rains in the Vosges for three weeks. The Süddeutsche prints the casualty lists on Thursdays now, four pages of them in small type, town by town.',
      'You read them every Thursday at your desk, before morning work. You look for the house’s names first.',
      { random: [
        ['This week there are two, both knights of the house. You knew one of them. She held Linder’s stopwatch for him when you were twelve.', 'You write to both mothers yourself. It takes all morning, and you don’t let the secretary do any of it.'],
        ['This week there’s one, a squire from House Müller who went as a stretcher runner at seventeen. Konrad Müller doesn’t come to the long room that day.', 'You write to her mother yourself. It takes you three drafts.'],
        ['This week there are none. You read all four pages again to be sure.'],
      ] },
      { if: { flag: 'hannahFront' }, then: ['Walburga reads them in the kitchen every Thursday too, at the same time as you, with her glasses on the end of her nose. Hannah Schulz still isn’t on them.'] },
      { do: { m: { stress: 4, honor: 1 } } },
    ],
  }),
  monthly('stalemate', 'konig.war.s.books', {
    title: 'THE BOOKS', sub: 'The month’s accounts',
    beats: [
      (ctx) => [dispatch(ctx)],
      'Ottokar Auzmuerzer and Walburga Schulz come up to the study together with the month’s accounts, and stand at opposite ends of your desk.',
      'ottokar: Fuel is up four hundred percent. The trains run when the Bundeswehr lets them. I have two buses and eleven trunks in a siding outside Nuremberg, and nobody can tell me whose they are anymore.',
      'walburga: The kitchens fed four hundred people a day last month. Squires, guard, and anybody who came to the gate. The war is twenty thousand a month out of the treasury on its own. Something has to give.',
      'ottokar: The spring uniforms. Ordered, cut, and half paid for. If I cancel them now, we lose the deposit.',
      'walburga: Or the kitchens. Cut the kitchens and see how long your guard lasts.',
      { prompt: 'One of them gives.', choice: [
        { text: 'Cancel the uniforms.', hint: 'Treasury +€20k. Auzmuerzer down.', do: { m: { treasury: 20, hAuz: -5 } },
          then: ['ottokar: As you wish. I’ll tell the tailors myself.', 'He writes it down in his book, with the date and the time.'] },
        { text: 'Cut the kitchens back.', hint: 'Treasury +€20k. Schulz down.', do: { m: { treasury: 20, hSchulz: -5 } },
          then: ['walburga: I’ll cut the guard’s portions first. They can complain to Heinrich.'] },
        { text: 'Cut neither.', hint: 'Auzmuerzer, Schulz up.', do: { m: { hAuz: 2, hSchulz: 2 } },
          then: ['They go out together, which they never do, both of them looking at the accounts.'] },
      ] },
    ],
  }),
  monthly('stalemate', 'konig.war.s.bern', {
    once: true, title: 'BERN', sub: 'House Fritz',
    beats: [
      (ctx) => [dispatch(ctx)],
      'The Rhine bridges at Kehl and Breisach are both down. Each side blew one in the same week, and each side says the other did it.',
      'Margarethe comes up after lunch with a cup of coffee she doesn’t drink.',
      'margarethe: There’s a rumor in Bern. The Swiss have a room and a table, and they’d like somebody to sit at it. Nobody official. Somebody who can say afterwards that she was only having lunch.',
      'margarethe: The French won’t send anybody while Heinrich is in the house. I could go. On my own. Nobody needs to know.',
      { prompt: 'Margarethe wants to go to Bern.', choice: [
        { text: '“Go.”', hint: 'Fritz up. Beowulf down.', do: { m: { hFritz: 4, hBeowulf: -3 } },
          then: ['She goes on Friday. She comes back on Sunday and says the lunch was good and the French were late, and nothing else.'] },
        { text: '“Not yet.”', hint: 'Beowulf up. Fritz down.', do: { m: { hBeowulf: 3, hFritz: -2 } },
          then: ['margarethe: Heinrich said that too.', 'She takes the coffee with her.'] },
      ] },
    ],
  }),
  monthly('stalemate', 'konig.war.s.postcard', {
    title: 'THE POSTCARD', sub: 'The headmistress’s study',
    beats: [
      (ctx) => [dispatch(ctx)],
      'Your grandmother’s postcard comes down from the headmistress’s study on Friday, the same as every other second Friday.',
      'There’s no move on it. Just one word, in her small upright hand: Remis?',
      'She’s offering you a draw. You’re a pawn up, and she knows it.',
      { prompt: 'A draw.', choice: [
        { text: 'Play on.', hint: 'Self-worth up.', do: { m: { worth: 2 } },
          then: ['You write your move under her word, Rd1, and send it back up with the squire who brings the post. Two weeks later she plays on, as if she never asked.'] },
        { text: 'Accept.', hint: 'Stress down.', do: { m: { stress: -4 } },
          then: ['You write Remis under hers and sign it. The next card starts a new game, e4.'] },
      ] },
    ],
  }),
];

const FUND_TEXT = `Sign for ${fmtMoney(3000000)} of your own.`;
const FRENCH = [
  monthly('french', 'konig.war.f.gate', {
    title: 'THE GATE', sub: 'Königsstätten',
    beats: [
      (ctx) => [dispatch(ctx)],
      'By the end of the week the roads out of Baden-Württemberg are full. Some of the people on them come up the road from the village to the Institute, because there’s a crest on the gate and they’ve heard there’s a kitchen.',
      'There are two hundred of them by Sunday, standing at the gate in the rain with suitcases and prams. Heinrich’s guard won’t open it.',
      'walburga: I can feed them. Soup, bread, straw in the indoor track. I need you to tell Heinrich to open the gate.',
      'heinrich: Anybody can be in that crowd, Head of Estate. Anybody. Feed them through the bars.',
      { prompt: 'The gate.', choice: [
        { text: 'Open it.', hint: 'Treasury −€15k. Schulz, Honor up. Beowulf down.', do: { m: { treasury: -15, hSchulz: 5, hBeowulf: -4, honor: 2 } },
          then: ['The guard open the gate at noon. Walburga’s people carry the soup out in the big pots from the kitchens, two to a pot, and the line goes all the way down to the village.', 'That night two hundred people sleep on straw in the indoor track.'] },
        { text: 'Feed them through the bars.', hint: 'Treasury −€5k. Beowulf up. Schulz down.', do: { m: { treasury: -5, hBeowulf: 3, hSchulz: -2 } },
          then: ['Walburga passes the bread through the bars herself, one loaf at a time, for three hours. She doesn’t say anything to you about it, then or later.'] },
      ] },
    ],
  }),
  monthly('french', 'konig.war.f.sirens', {
    title: 'SIRENS', sub: 'Two in the morning',
    beats: [
      (ctx) => [dispatch(ctx)],
      'The sirens go over Munich at two in the morning. You don’t hear them. Your ears haven’t been good since the caps, and you sleep through the first three minutes.',
      'Linder wakes you with a hand on your shoulder. He’s fully dressed, and he has your boots in his other hand.',
      'linder: Head of Estate. The cellar.',
      'Everyone is down there already: the squires in their nightclothes, the guard, Walburga’s people. Somebody has lit candles on the chess boards. The little ones are asleep on the potato sacks.',
      { if: CAVIAR, then: ['Caviar sits next to you on the bottom step with her hands over her ears, and you put your coat round her.'] },
      { if: ZANGE, then: ['Zange stands at the cellar door with her hands behind her back all night, facing the stairs. Nobody told her to.'] },
      'Somewhere to the north, a long way off, you finally hear it through the walls, and then again.',
      '<3 Your heart is going fast.',
      'In the morning the radio says the French hit the rail yards at Pasing, and nobody at the Institute was hurt.',
      'Two squires fall asleep at breakfast. You let them.',
      { do: { m: { stress: 5, energy: -10 } } },
    ],
  }),
  monthly('french', 'konig.war.f.broadcast', {
    once: true, title: 'FRANCE 2', sub: 'The gatehouse',
    beats: [
      (ctx) => [dispatch(ctx)],
      'The dish on the gatehouse picks up France 2, and the guard watch it in the evenings to know what the other side is saying. Tonight you watch it with them.',
      'It’s a general, in a studio, with a map of Germany behind him. He points at Bavaria. He says the war ends when the Akademi at Königsstätten answers for Strasbourg, and then he says your name, and they put up your photograph.',
      { if: LEFT,
        then: ['They put Venus’s up beside it, the one from her last race, waving.', { do: { m: { pressure: 5 } } }],
        else: ['Then they cut to Venus in a hospital bed, with a microphone held out to her, saying in French that the German number one carried her out of that hotel in her arms, and she’ll say so to anybody. The general doesn’t look happy about it.', { do: { m: { pressure: 2 } } }] },
      'Heinrich turns it off.',
      'heinrich: Now they know your face.',
      'player: They knew my face. I’m the number one.',
    ],
  }),
  monthly('french', 'konig.war.f.bill', {
    title: 'THE BILL', sub: 'House Beowulf',
    beats: [
      (ctx) => [dispatch(ctx)],
      'Heinrich lays the Bundeswehr’s letter on your desk, open, and puts his finger on the number.',
      'heinrich: Berlin has asked every house in Bavaria for money. The others are paying. The French are on German soil, Head of Estate, and the Königsstätten name isn’t on that list.',
      'heinrich: My knights are out there in your colors. Pay for their boots.',
      { prompt: 'The Bundeswehr wants money.', choice: [
        { text: 'Sign for €100k from the treasury.', hint: 'Front +2. Beowulf +2. Funds four turns.', lockText: 'The treasury can’t cover it.',
          req: { meter: 'treasury', gte: 100 }, do: { fn: (ctx) => [fundWar(ctx.game, 'treasury')] },
          then: ['heinrich: Good.', 'He takes the letter with him. Your signature is still wet.'] },
        { text: FUND_TEXT, hint: 'Front +2. Beowulf +2. Funds four turns.', lockText: 'You don’t have it.',
          req: { money: { gte: 3000000 } }, do: { fn: (ctx) => [fundWar(ctx.game, 'personal')] },
          then: ['heinrich: Your own?', 'player: My own.', 'He looks at you a moment longer than he needs to, and nods.'] },
        { text: 'Don’t sign.', hint: 'Beowulf down.', do: { m: { hBeowulf: -4 } },
          then: ['heinrich: Then I’ll tell my knights the house is busy.', 'He leaves the letter on the desk.'] },
      ] },
    ],
  }),
];

// ───────────────────────── the rest of the war ─────────────────────────

const REST = [
  between('konig.war.t.institute', MONTHS(0, 6), 65, {
    chance: 1, title: 'THE INSTITUTE AT WAR', sub: 'Königsstätten',
    beats: [
      'The war changes the Institute in a week.',
      'Heinrich’s guard tape crosses on the windows of the long room. Walburga’s people carry the forty chess boards down to the cellar, two at a time, and set them up again on trestles between the potato racks, because the cellar is where everyone will sit if the sirens go.',
      'Hedwig Geriat has the oldest registers carried down too. She sits on a crate beside them with her stick across her knees, and won’t let anyone else touch Brecher’s.',
      'Ilse Asche moves the youngest squires’ lessons into the chapel, which has the thickest walls.',
      '--',
      'heinrich: The bells.',
      'player: What about them?',
      'heinrich: Bells mean people in the yard at half past four. The yard is the first place they’ll aim at. Stop them till it’s over.',
      { prompt: 'Two bells at 04:30, every morning since before your mother.', choice: [
        { text: 'Stop the bells.', hint: 'Beowulf up. Honor down.', do: { m: { hBeowulf: 3, honor: -2 }, flags: { bellsStopped: true } },
          then: ['The next morning you wake at half past four anyway, with nothing to wake you. So does every squire in the house.'] },
        { text: '“The bells ring.”', hint: 'Honor up. Beowulf down.', do: { m: { honor: 3, hBeowulf: -3 } },
          then: ['heinrich: As you like.', 'They ring. Walburga tells you afterwards that the kitchen staff cheered, every one of them, at half past four in the morning.'] },
      ] },
    ],
  }),

  between('konig.war.t.volunteers', MONTHS(1, 12), 48, {
    title: 'THE VOLUNTEERS', sub: 'The long room',
    beats: [
      'The Bundeswehr asks every racing house in Germany for volunteers. It wants runners: couriers where the roads are gone, and stretcher runners for the field hospitals behind the line.',
      'Forty-one names from the house go on the list in a day, knights and the older squires. Heinrich reads them out at dinner, and the hall stamps for every one.',
      'Walburga Schulz comes up to the study afterwards and shuts the door behind her.',
      'walburga: Hannah’s on the list. She put herself on it. She’s nineteen and she thinks she’ll run messages for a fortnight and come home with a medal.',
      'walburga: I want her off it. And I want you to do it, not me, so she hates you for it and not her mother.',
      { prompt: 'Hannah Schulz is a knight of the house.', choice: [
        { text: 'Take her off the list.', hint: 'Schulz up. Beowulf down.', do: { m: { hSchulz: 6, hBeowulf: -3 } },
          then: ['walburga: Thank you, Head of Estate.', 'Hannah finds out by lunch. For a month she walks past you in the yard without saluting, and you let her.'] },
        { text: '“She’s a knight. She goes.”', hint: 'Beowulf, Honor up. Schulz down.', do: { m: { hSchulz: -6, hBeowulf: 3, honor: 2 }, flags: { hannahFront: true } },
          then: ['walburga: Then I hope you’re right about her.', 'Hannah goes on the first bus, on a Tuesday, in her steel soles. Walburga stands at the gate until the bus is out of sight, and then goes back to the kitchens.'] },
      ] },
    ],
  }),

  between('konig.war.t.berlin', MONTHS(2, 14), 46, {
    title: 'BERLIN', sub: 'Houses Beowulf and Fritz',
    beats: [
      'Heinrich and Margarethe go to Berlin together, on the same train. Nobody at the Institute can remember that happening before.',
      'They’re gone three days.',
      'margarethe: The Chancellor will say on Thursday that Strasbourg was a provocation. His word. Provocation. And Bavaria is paying for a new fence here and two hundred more guards, out of the state budget.',
      'player: Why would he say that?',
      'margarethe: Because Heinrich went to see the Interior Minister first.',
      'heinrich: He has a file. Everybody in Berlin has a file. My house keeps them.',
      'margarethe: And then I went to see the Chancellor, and I was very nice to him.',
      'margarethe: He’d like you behind him when he says it. You won’t have to say a word.',
      { prompt: 'Thursday, in Berlin.', choice: [
        { text: 'Stand behind him.', hint: 'Fritz, Beowulf, Self-worth up. Honor down.', do: { m: { hFritz: 5, hBeowulf: 3, honor: -3, worth: 2 } },
          then: ['You stand behind him in a black coat for twenty minutes. He says provocation four times. Every paper in Europe crops him out of the photo and keeps you.'] },
        { text: '“I train on Thursday.”', hint: 'Fritz down.', do: { m: { hFritz: -4 } },
          then: ['margarethe: Then I’ll stand there.', 'She does. The Chancellor says provocation four times with Margarethe Fritz at his left shoulder, smiling.'] },
      ] },
    ],
  }),

  between('konig.war.t.school', [MONTHS(3), { notFlag: 'schoolExposed' }], 44, {
    title: 'A NAME ON THE GATE', sub: 'The satellite school',
    beats: [
      'Heinrich screws a brass plate to the gate of the satellite school himself, on a Sunday, while a squire holds the screws: BEOWULFSCHULE KÖNIGSSTÄTTEN.',
      'That gate has never had a name before. On Monday it’s in the papers.',
      'At the next session he puts it to the committee.',
      'heinrich: The border towns are full of girls with nobody. Their mothers are dead, or on the road. I’ll take sixty this month and a hundred more by spring. Beds, food, training. The state pays a stipend for every one.',
      'ilse: Training for what, Heinrich?',
      'heinrich: For running.',
      'Ilse Asche runs the Institute’s school. She looks at you, not at him.',
      'ilse: My school has room. Forty beds now, more after Easter. Give them to me.',
      { if: ZANGE, then: ['Zange is behind your chair, where she always stands. When Heinrich sits down she leans down to your ear.', 'zange: Is good school. They teach you to stand still.'] },
      { prompt: 'Sixty girls with nobody.', choice: [
        { text: 'Let Heinrich have them.', hint: 'Beowulf up. Asche down.', do: { m: { hBeowulf: 6, hAsche: -4 } },
          then: ['The first bus comes up the road on Friday. The girls get off it in a line, the smallest first, and walk round the back of the Institute to the gate with the new plate on it.'] },
        { text: 'Give them to House Asche.', hint: 'Asche up. Beowulf down a lot.', do: { m: { hAsche: 6, hBeowulf: -8 } },
          then: ['heinrich: The next bus, then.', 'He takes the second bus anyway. You find out a week later, from the kitchen accounts: Walburga’s people are cooking for a hundred more than they were.'] },
      ] },
    ],
  }),

  between('konig.war.t.track', MONTHS(2), 42, {
    title: 'THE GALOPPRENNBAHN', sub: 'Königsstätten',
    beats: [
      'A Bundeswehr major comes up from Munich in a car with no flags on it, and asks for the Galopprennbahn.',
      'officer: Two kilometers of flat ground with a fence round it, ten minutes from the autobahn. We need it for trucks. Fuel, ammunition, a field hospital in the stands. Six months.',
      'linder: Head of Estate. If they put trucks on that turf, it will not be a racetrack again for five years. Perhaps not ever.',
      'officer: There’s a war on, Mr. Linder.',
      'linder: I am aware that there is a war on.',
      { prompt: 'The Galopprennbahn Königsstätten.', choice: [
        { text: 'Give it to them.', hint: 'Front +2. Linder down.', do: { m: { front: 2, hLinder: -6 } },
          then: ['The trucks come on Monday. By Wednesday the home straight is mud to the ankle, and Linder has moved your morning work to the woods.'] },
        { text: '“Find another field.”', hint: 'Linder up. Beowulf down.', do: { m: { hLinder: 5, hBeowulf: -3 } },
          then: ['officer: There isn’t another field like it.', 'player: I know. That’s why it’s mine.', 'He drives back to Munich. Heinrich hears about it by dinner.'] },
      ] },
    ],
  }),

  between('konig.war.t.zange', [ZANGE, MONTHS(1)], 40, {
    title: 'THE DOOR', sub: 'One in the morning',
    beats: [
      'Zange knocks on your door at one in the morning. When you open it she’s standing in the corridor in her white silks, with her boots on and her bag at her feet.',
      'zange: Head of Estate. I go to France.',
      'player: You what?',
      'zange: The war is because of me. I do the order, then the French is angry, then the war. So I go. They need girls who is fast and don’t stop. I am fast. I don’t stop.',
      'zange: You say yes, I go tonight. Nobody has to drive me. I know the way to the train.',
      { prompt: 'She’s waiting for permission.', choice: [
        { text: '“No. Go to bed.”', do: { bond: { zange: 2 } },
          then: ['zange: Yes, Head of Estate.', 'She picks up the bag and goes. In the morning she’s outside your door again at half past four, in her silks, waiting to be told what to do with the day.'] },
        { text: '“It isn’t because of you. It’s because of me.”', hint: 'Self-worth down.', do: { bond: { zange: 4 }, m: { worth: -3 } },
          then: [
            'Zange shakes her head, slowly, so you can see she isn’t arguing.',
            'zange: No. You is the house. The house is not wrong. I am wrong. Is okay. I am used to it.',
            'player: Go to bed, Zange.',
            'zange: Yes, Head of Estate.',
          ] },
      ] },
    ],
  }),

  between('konig.war.t.blackout', [CAVIAR, MONTHS(0)], 38, {
    title: 'BLACKOUT', sub: 'Lights off',
    beats: [
      'Every window in the Institute has to be covered by nine at night now, and Heinrich’s guard walk the yard at ten to check.',
      'Caviar can’t sleep in the dark. She never could. For a week she lies awake with the lamp off, and you can hear her turning over.',
      'On the eighth night you get up, take the blanket off the foot of the bed, and nail it over the window with the heel of your boot.',
      'caviar: (sitting up) What are you doing? Sorry. What are you doing?',
      'player: Turn your lamp on.',
      'She does. No light gets out round the edges. You went down and checked from the yard before you came up.',
      'caviar: You checked?',
      'player: Twice.',
      'At nine the next night she calls her mum like always, in a whisper, with the lamp on.',
      { do: { bond: { caviar: 5 }, m: { stress: -4 } } },
    ],
  }),

  // Hannah Schulz at the front (konig.war.t.volunteers sent her).
  between('konig.war.t.hannah', [{ flag: 'hannahFront' }, MONTHS(3)], 43, {
    title: 'FIELD POST', sub: 'House Schulz',
    beats: [
      'A letter comes from the front for you, from Hannah Schulz. Field post, in pencil, two sheets.',
      'Walburga brings it up herself. She hasn’t opened it. She stands by the door while you do.',
      '~ Head of Estate. I report as the codex says. I run messages for a field hospital behind the line, at night mostly, because they shell the roads in the day. Eleven kilometers a night. I haven’t been hit. My soles wore through in a month, and the army gave me their boots instead. They’re light. I hate them.',
      '~ Please tell my mother I’m eating. H. S.',
      'walburga: Does she say she’s eating?',
      'player: She says to tell you she is.',
      'walburga: Then she isn’t.',
      { prompt: 'Hannah hates the army boots.', choice: [
        { text: 'Send her a pair of yours.', hint: 'Schulz up.', do: { m: { hSchulz: 3 } },
          then: [
            'You go down to the boot room and take your old training pair off the rack, steel soles. They’ll be too big for her.',
            'Walburga stuffs the toes with newspaper and packs them in with two kilos of bread and sausage, and it all goes out with the evening post.',
          ] },
        { text: 'Leave it.',
          then: ['walburga: I’ll send her some food, then.', 'She goes back down to the kitchens.'] },
      ] },
    ],
  }),

  // The coffee runs out. She roasts her own, every Sunday.
  between('konig.war.t.coffee', MONTHS(4), 30, {
    title: 'THE LAST BAG', sub: 'Green coffee',
    beats: [
      'You’re down to your last bag of green coffee.',
      'You roast your own, 200 grams every Sunday, in the little drum roaster on the windowsill of the study. The beans come by train from a merchant in Hamburg. The trains hardly run anymore.',
      'ottokar: I have tried, Head of Estate. Permit me. The merchant has four sacks of Ethiopian on a platform in Hamburg and no wagon to put them in. The army has the wagons.',
      'player: All of them?',
      'ottokar: All the ones I can get. I could send a car. It would cost more than the coffee.',
      { prompt: 'Four sacks in Hamburg.', choice: [
        { text: 'Send a car.', hint: 'Treasury −€2k. Stress down.', do: { m: { treasury: -2, stress: -3 } },
          then: ['ottokar: Very good. Eight hours there, eight back, permit me, if the autobahn is open.', 'The car comes back on Thursday night with the four sacks in the boot. On Sunday you roast the full 200 grams.'] },
        { text: 'Make the bag last.', hint: 'Stress up.', do: { m: { stress: 2 } },
          then: ['You roast half as much on Sundays. It lasts six weeks. After that you drink what the kitchens drink, out of the big urn, like everybody else. It’s terrible. You drink it every morning anyway.'] },
      ] },
    ],
  }),

  // Now and then, when nothing else is on: the gatehouse radio.
  between('konig.war.p.radio', MONTHS(1), 20, {
    once: false, cooldown: 12, chance: 0.35, card: false, title: 'THE GATEHOUSE', sub: 'Ten at night',
    beats: [
      'You can’t sleep, so you walk down to the gatehouse at ten.',
      'The guard have the radio on. Bayerischer Rundfunk plays brass bands between the bulletins now, marches mostly, the same ten or so over and over.',
      'One of them pulls a stool out for you without asking. You sit on it with your coat on and listen to a whole march, then the bulletin, then another march.',
      { random: [
        ['guard: That’s the Bayerischer Defiliermarsch, Head of Estate.', 'player: I know what it is.', 'guard: Sorry, Head of Estate.'],
        ['guard: My brother’s at Saarbrücken. Was. They moved him.', 'player: Where to?', 'guard: He’s not allowed to say.'],
        ['Nobody says anything for an hour. At eleven you go back up to bed, and you sleep.'],
      ] },
      { do: { m: { stress: -3 } } },
    ],
  }),

  // The funeral is early and certain: no roll.
  between('konig.war.t.funeral', [LEFT, MONTHS(0, 6)], 62, {
    chance: 1, title: 'VERSAILLES', sub: 'France 2',
    beats: [
      'France 2 shows the funeral live, on a Saturday morning. The dish on the gatehouse picks it up, and you watch it in the study with the sound low.',
      'Venus’s coffin goes in through the gates of the Royal Stables of Versailles on the shoulders of six girls in racing silks. The French President walks behind it. So does her mother, with one hand on the coffin the whole way.',
      'The crowd is thousands deep, down the whole avenue, and quiet. Somebody holds up a sign with your crest on it, crossed out in red.',
      'The commentator says her name a lot. He says Strasbourg twice. He says your name once, near the end.',
      'You watch until they carry her round behind the old royal training grounds, where the camera can’t follow.',
      'Then you turn it off and go down to the track and run the 2,400 on your own in the rain, until Linder comes out with an umbrella and stands at the rail and doesn’t time you.',
      { do: { m: { worth: -4, stress: 6 } } },
    ],
  }),

  // Venus saved: the letter, the call, the long room (Forgiven: talks seven months in, mech.js).
  { id: 'konig.war.v.letter', trigger: 'turn', group: 'war', priority: 60, when: BETWEEN(SAVED, MONTHS(1)),
    title: 'A LETTER FROM PARIS', sub: 'The Red Cross',
    beats: [
      'A letter comes from Paris through the Red Cross, three weeks after it was written. Two different censors have opened the envelope and taped it shut again.',
      'It’s from Venus, in German, in round handwriting that leans hard to the right.',
      '~ König. They put pins in my ankles, eleven of them, I counted on the X-ray. The doctor says I’ll walk in the spring and run in a year. I said a year is nothing, König has been number one for longer than that, and he didn’t know who you were. Can you imagine.',
      '~ Everybody here asks me about Strasbourg. I tell them all of it. I tell them a König went back in. Some of them believe me. The radio didn’t, at first, but then they saw the film from the back door.',
      '~ When this is finished you’ll teach me. You don’t have to answer that. I know you won’t.',
      '~ Your friend, Venus.',
      'You read it twice, standing at the desk.',
      { prompt: 'There’s a pen on the desk.', choice: [
        { text: 'Write back.', hint: 'Venus bond up.', do: { bond: { venus: 4 } },
          then: ['You write one line: Your German is still bad.', 'Then a second one, under it: Eleven pins is not many.', 'The Red Cross takes it on Monday.'] },
        { text: 'Put it in the desk.', then: ['It goes in the top drawer. You don’t answer it.'] },
      ] },
    ] },

  { id: 'konig.war.v.call', trigger: 'turn', group: 'war', priority: 60, when: BETWEEN(SAVED, MONTHS(3), { seen: 'konig.war.v.letter' }),
    title: 'GENEVA', sub: 'Midnight',
    beats: [
      'The phone in the study rings at midnight. The operator says it’s Geneva.',
      'venus: König! It’s me. I’m in Geneva, in a hotel. I have crutches now, two, and I fell over in the lobby in front of a Swiss minister.',
      'venus: Listen. The UN people say they’ll call talks if both sides ask. Not only the governments. If somebody big asks, on both sides, in public, they can say it was asked. I’m asking for France. Every day, on every channel that lets me.',
      'venus: I need somebody to ask in Germany. Somebody they listen to.',
      'player: They listen to Heinrich.',
      'venus: They listen to you. You’re the number one. You carried me out of a hotel on television.',
      { prompt: 'She wants you to ask for talks, in public.', choice: [
        { text: '“I’ll ask.”', hint: 'Venus bond, Self-worth up. Beowulf, Fritz down.', do: { bond: { venus: 5 }, m: { hBeowulf: -6, hFritz: -4, worth: 3 }, flags: { warAsked: true } },
          then: [
            'venus: Yes..! Oh, thank you. I’m going to fall over again.',
            'Margarethe sets up the interview for Thursday with her mouth shut tight the whole time. You say it on the evening news in one sentence: the house wants talks, and so do you.',
            'The next morning Bild calls you the Frenchwoman’s friend.',
          ] },
        { text: '“Not yet.”', do: { bond: { venus: -2 } },
          then: ['venus: Okay. Okay. Then I keep asking. I’m very loud, König. I can ask for both of us for a while.'] },
      ] },
    ] },

  { id: 'konig.war.v.room', trigger: 'turn', group: 'war', priority: 60, when: BETWEEN(SAVED, MONTHS(5), { seen: 'konig.war.v.call' }),
    title: 'THE LONG ROOM', sub: 'Committee session',
    beats: [
      { if: { flag: 'warAsked' },
        then: ['Bild has called you the Frenchwoman’s friend for two months now. Venus is on French television every other night, on her crutches, asking for talks, and she says your name every time.'],
        else: ['Venus is on French television every other night, on her crutches, asking for talks on her own. She still says your name every time, as if you’d asked with her.'] },
      'Margarethe says the UN wants it in writing from both sides before it calls anybody. From Germany, it has to come from somebody Berlin can’t ignore.',
      { prompt: 'The committee meets on Tuesday.', choice: [
        { text: 'Put it to the committee.', hint: 'Asche, Linder, Schulz, Honor up. Beowulf down a lot. Geriat down.',
          then: [
            'You put it to the committee on Tuesday: the house asks Berlin, in writing, for talks with France.',
            'Nobody says anything for a while. Hedwig Geriat takes her glasses off and cleans them.',
            'heinrich: No.',
            'player: It isn’t a vote, Heinrich. I’m telling you what the house is doing.',
            'heinrich: You carried her out. I watched you do it. The whole country watched you do it, and I said nothing, because you’re the Head of Estate, and you’re young, and young people do stupid things in rooms full of smoke.',
            'heinrich: My guard are dying at the front. And you want to write Paris a letter.',
            'player: I want it to stop.',
            'heinrich: Then you’re not your mother.',
            'He stands up and walks out of the long room, and doesn’t come to another session for a month.',
            { do: { m: { hBeowulf: -10, hGeriat: -4, hAsche: 2, hLinder: 4, hSchulz: 4, honor: 3 }, flags: { warAsked: true } } },
            'The letter goes to Berlin on Wednesday. Asche, Linder and Schulz sign it under you. Margarethe signs it last, and has a copy at every paper in Germany before the original reaches Berlin.',
          ] },
        { text: 'Leave it to Venus.',
          then: [
            'You don’t put it on the agenda. On Tuesday the committee talks about the levy, the kitchens and the guard’s winter coats.',
            'That night Venus is on France 2 again, asking on her own.',
          ] },
      ] },
    ] },
];

// ───────────────────────── the ends ─────────────────────────
// Each plays the turn warEnd is set; the ending (endings.js) follows at the end of that turn.

const END_GERMAN = {
  id: 'konig.war.end.german', trigger: 'turn', group: 'war', priority: 100,
  when: { flag: 'warEnd', eq: 'german' },
  title: 'TERMS', sub: 'Two in the morning',
  beats: [
    MARK,
    'Heinrich calls from Metz at two in the morning. You’re already up. You’ve been at the map since midnight.',
    'heinrich: The Bundeswehr is in the suburbs of Reims. The French are pulling out of the city tonight, all of it. Paris has asked for terms.',
    'player: Asked?',
    'heinrich: Asked. In writing. Through the Swiss.',
    'You put the phone down, take the last pin off the edge of the map, and push it into Reims.',
    { if: { flag: 'bellsStopped' },
      then: ['There are no bells. The squires come out into the yard at half past four anyway, in their nightclothes, because somebody has already told them. They stamp until the windows rattle.'],
      else: ['The bells go at half past four, and the squires come out into the yard in their nightclothes, because somebody has already told them. They stamp until the windows rattle.'] },
    'You go down to the long room at six. All eight heads of house are already there, standing, waiting for you.',
  ],
};

const END_FRENCH = {
  id: 'konig.war.end.french', trigger: 'turn', group: 'war', priority: 100,
  when: { flag: 'warEnd', eq: 'french' },
  title: 'THE LAST NIGHT', sub: 'Königsstätten',
  beats: [
    MARK,
    'The French take Augsburg on a Tuesday. By Thursday you can hear their guns from the yard, even you.',
    'The Bundeswehr pulls back east, past the Isar, on Thursday night. Nobody tells the Institute. Margarethe finds out from a man at the Süddeutsche.',
    'Ottokar has the buses in the yard by midnight. Two of them, forty-four seats each.',
    'The squires go first, the smallest ones, then the older ones, then the staff with children. They’re going to Salzburg. Ottokar has the list in alphabetical order, and he reads it out at the bus door with a flashlight.',
    { if: CAVIAR, then: [
      'Caviar won’t get on.',
      'caviar: No. Sorry. No. I’m staying with you. I’m sorry.',
      'player: Get on the bus.',
      'caviar: König…',
      'player: Caviar. Get on the bus.',
      'She gets on. She’s crying, and she says sorry to Ottokar on the step for no reason, and he says it’s quite all right and ticks her name.',
    ] },
    { if: { here: 'luft' }, then: ['Lüft goes on the second bus, with the staff. She stands on the step and looks at you until Ottokar asks her to sit down.'] },
    { if: { flag: 'zWithKonig' }, then: ['Zange doesn’t get on. She asks you once, at the bus door, if she can stay. You say yes.'] },
    'Heinrich takes the guard down to the gatehouse with every rifle the house has. He doesn’t ask you. He doesn’t ask anybody.',
    'The heads of house stay. Nobody asks them to. Hedwig Geriat has her chair carried down to the long room and sits in it with a register on her knees.',
    '<3 You can hear your heart.',
    'You sit down in your mother’s chair at the head of the table, and wait.',
  ],
};

const END_PEACE = {
  id: 'konig.war.end.peace', trigger: 'turn', group: 'war', priority: 100,
  when: { flag: 'warEnd', eq: 'peace' },
  title: 'TALKS', sub: 'Geneva, long distance',
  beats: [
    'The phone in the study rings at six in the evening. The operator says it’s Geneva.',
    'venus: König. König, are you sitting down? Sit down.',
    'venus: They said yes. The UN and the EU, both of them. Talks in Brussels, in two weeks. Both governments have to come. They can’t say no anymore, because everybody asked.',
    { if: { flag: 'warAsked' },
      then: ['venus: Because we asked, you and me. Out loud, on both sides.'],
      else: ['venus: I asked every day, König. Every single day. They got so tired of me.'] },
    'player: Heinrich didn’t ask.',
    'venus: Heinrich can stay at home!',
    'You can hear her laughing, then crying, then laughing again.',
    'venus: They want us there. Both of us, at the end of the table, so the cameras can see the two houses that started it sitting together. You’ll come?',
    'player: I’ll come.',
    'venus: And you’ll say something.',
    'player: I don’t know what I’d say.',
    'venus: You will. You always know. You just don’t like saying it.',
    'That night it’s on the radio too: talks in Brussels, and a ceasefire from six on Monday morning. At six on Monday, for the first time in seven months, nobody on the radio says where the line is.',
  ],
};

// ───────────────────────── race days ─────────────────────────

const RACES = [
  { id: 'konig.war.race.home', trigger: 'race_before', once: false, cooldown: 6, priority: 14, chance: 0.6, card: false,
    when: { all: [AT_WAR, GERMAN_RACE] }, title: 'UNDER GUARD',
    beats: [
      'There are guards on the rail every fifty meters, facing the stand instead of the track. Police walk dogs through the paddock. Every bag at the gate is opened twice.',
      'Every seat is full anyway. Half the stand is in uniform.',
      'Before the post parade the PA asks everyone to stand.',
      'announcer: Ladies and gentlemen. A minute’s silence for the fallen.',
      'The whole stand gets up, and nobody makes a sound for a full minute.',
      'Then somebody starts the anthem, and everybody sings it, and they don’t stop until the gates are loaded.',
    ] },
  { id: 'konig.war.race.japan', trigger: 'race_before', once: false, cooldown: 6, priority: 14, chance: 0.6, card: false,
    when: { all: [AT_WAR, JP_RACE] }, title: 'FROM MUNICH',
    beats: [{ random: [
      [
        'There are more reporters at the tunnel than usual. None of them ask about the race.',
        'itsuki: And here’s Zugzwang König in sapphire and gold, who flew in from Munich this week. With everything going on at home, Yuki…',
        'yuki: …And we’ll leave it there, Itsuki-san. It’s a race day.',
      ],
      [
        'Somebody has hung a German flag over the rail by the winning post. A steward takes it down. Somebody puts it back.',
        'itsuki: Zugzwang König, who hasn’t lost a lot of sleep over this field, Yuki, or she hasn’t let us see it.',
        'yuki: She never lets us see anything, Itsuki-san.',
      ],
    ] }] },
  { id: 'konig.war.race.abroad', trigger: 'race_before', once: false, cooldown: 6, priority: 14, chance: 0.6, card: false,
    when: { all: [AT_WAR, ABROAD_RACE] }, title: 'PROTEST',
    beats: [
      (ctx) => [`There are protesters at the gate at ${ctx.race?.course || 'the course'}, with French flags and a bedsheet with STRASBOURG painted on it in red.`],
      'The police keep them across the road. When your car goes through they start chanting your name.',
      'A reporter in the paddock asks if you’ll give the purse to the families of Strasbourg. You walk past him.',
    ] },
  { id: 'konig.war.race.won', trigger: 'race_after', once: false, cooldown: 6, priority: 12, chance: 0.5, card: false,
    when: { all: [AT_WAR, { lastRace: { won: true } }] }, title: 'FOR GERMANY',
    beats: [{ random: [
      [
        'Bild has it on the front page the next morning, above the war: KÖNIG WINS FOR GERMANY.',
        'margarethe: (on the phone) Did you see Bild?',
        'player: I didn’t win it for Germany.',
        'margarethe: You did today.',
      ],
      [
        'The Bundeswehr asks for the race on tape. Margarethe tells you a week later that they show it in the field hospitals behind the line, the last 400 meters, over and over.',
        'You don’t know what to say to that, so you don’t say anything.',
      ],
    ] }] },
  { id: 'konig.war.race.lost', trigger: 'race_after', once: false, cooldown: 6, priority: 12, chance: 0.5, card: false,
    when: { all: [AT_WAR, { lastRace: { won: false } }] }, title: 'ENFIN',
    beats: [
      { random: [
        [
          'A French radio station plays the call of the last 200 meters three times that evening, slowly, with music under it. The guard pick it up on the gatehouse radio and turn it off.',
          'The next morning Le Monde has you on the front page, crossing the line behind somebody else, under one word: ENFIN.',
        ],
        [
          'Bild doesn’t print the result. It prints the war instead, all of the front page, and puts the race on page thirty-one, two lines long.',
          'margarethe: (on the phone) That was me. You’re welcome.',
        ],
      ] },
      { do: { m: { pressure: 2 } } },
    ] },
];

// ───────────────────────── mail and the diary ─────────────────────────
// Only the people around her send mail on their own (castsim.js roster), and at war she's in Bavaria,
// so the messages from Japan come in one go, the day she charges the old keitai.

const MAIL = [
  { when: { all: [{ met: 'manowar' }, { not: { here: 'manowar' } }] }, from: 'manowar', text: ['bavaria', 'its on cnn every night. the map with the arrows', 'r u ok. dont say yes just so i stop asking', 'MOW'] },
  { when: { all: [{ flag: 'partner', eq: 'caviar' }, { not: { here: 'caviar' } }] }, from: 'caviar', text: ['I rang the study. A man said you were in the cellar and hung up.', 'Ring me back. Any time. I’ll be up.', 'Sorry. I’m always up.'] },
  { when: { all: [{ met: 'caviar' }, { not: { flag: 'partner', eq: 'caviar' } }, { not: { here: 'caviar' } }] }, from: 'caviar', text: ['Mum showed me the news. Are you safe?', 'You don’t have to answer. Sorry.', 'Please answer.'] },
  { when: { all: [{ met: 'khan' }, { not: { here: 'khan' } }] }, from: 'khan', text: ['Zugzwang. The goddesses have opened the book of blood again, and your name is in it.', 'I have prayed for every French bone to break. Eejee says the Third Goddess heard me. Goodnight.'] },
  { when: { all: [{ met: 'flight' }, { not: { here: 'flight' } }] }, from: 'flight', text: ['is it loud there', 'artillery is about 180 decibels at the source', 'your ears are already bad', 'nvm'] },
  { when: { all: [{ met: 'luft' }, { notFlag: 'luftShutOut' }, { bond: 'luft', gte: 40 }, { not: { here: 'luft' } }] }, from: 'luft', text: ['they show the map every night here', 'the arrows', 'don’t do anything stupid koni’'] },
];
const KEITAI = between('konig.war.t.keitai', MONTHS(0, 10), 52, {
  chance: 1, title: 'THE KEITAI', sub: 'From Japan', card: false,
  when: BETWEEN(MONTHS(0, 10), { any: MAIL.map((m) => m.when) }),
  beats: [
    'The keitai from Japan has been in the desk drawer since you came home. You charge it one night, out of habit, and it buzzes in your hand for a whole minute.',
    ...MAIL.map((m) => ({ if: m.when, then: [{ do: { mail: { from: m.from, text: m.text } }, silent: true }] })),
    'You read them all, standing at the window. Then you put it back in the drawer, switched on.',
  ],
});

const DIARY = [
  { id: 'k.war.saved', when: { all: [{ seen: 'konig.war.strasbourg' }, SAVED] }, priority: 4, once: true, text: 'Strasbourg. Carried V. P. out through the kitchens. Heavier than she looks. The plaster, mostly.' },
  { id: 'k.war.left', when: { all: [{ seen: 'konig.war.strasbourg' }, LEFT] }, priority: 4, once: true, text: 'Strasbourg. Twelve names. Went to the car.' },
  { id: 'k.war.pins', when: { all: [AT_WAR, MONTHS(3)] }, priority: 2, once: true, text: 'Moved the pins at 04:15. Heinrich checked them. He always checks them.' },
];

export default {
  events: [TALKS1, TALKS2, PRESS, STRASBOURG, RECALL, ...GERMAN, ...STALEMATE, ...FRENCH, ...REST, KEITAI, END_GERMAN, END_FRENCH, END_PEACE, ...RACES],
  diary: DIARY,
};
