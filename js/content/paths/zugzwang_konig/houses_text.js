// Zugzwang König's career: the committee's words (docs/konig/BRIEF.md §5 C).
//
//   BUSINESS     House Business flavor lines per house (mech.js businessBeats picks one of each).
//   sessions     konig.session.*: the bimonthly Thursday session (flag sessionNow). Three eras:
//                  her mother decides (notFlag head; by phone from Tracen, Linder's office),
//                  she chairs by phone (head, program), she chairs at the long table (head, post).
//                Most sessions end in a motion put to the eight houses (committee.js back/motion,
//                PLAN §4, 117–120): the houses bring them, and once she's Head she brings her own.
//                Recurring threads, never resolved here: the stairs inquiry, the annex (the
//                satellite school's line in Beowulf's budget), Lüft's name in the house's books.
//   sabotage     konig.house.sabotage.<id>: a house under 25% acts against her (flag sabotage).
//   marks        konig.house.high.<id> / konig.house.low.<id>: first time at 70%+ / under 25%.
//   vice         konig.house.vice: the house doctors find out about the drinking (viceFound).
//   the vote     konig.vote: no confidence (flag voteNow). Always sets voteAt; may set voteLost.
//
// Flags this file sets: voteAt, voteLost, viceFound, and inquiry ('open' | 'asche' | 'closed':
// where the stairs inquiry stands; the 2002 motion can close it, and as Head she can close it,
// reopen it, or hand it to House Asche).
import { HOUSES, back, motion } from './committee.js';

// ── House Business ──
export const BUSINESS = {
  beowulf: {
    arrive: [
      'House Beowulf runs the guard and the knights, and Heinrich Beowulf would like to run you too.',
      'Heinrich Beowulf wants the guard paid and a Head who wins. Today you can see to one of those.',
      'House Beowulf. Its list of wants is short and never changes: money for the guard, respect for the knights.',
    ],
    visit: [
      'You go through the guard’s rota with Heinrich Beowulf, all of it, shift by shift. He corrects you twice. The third time you correct him, and he lets it stand.',
      'Heinrich talks for an hour about the knights’ pay, and you don’t interrupt him once. At the end he says “Good,” and the meeting’s over.',
      'You ask Heinrich what the guard needs. He gives you nine things, in order, from memory, and waits while you read all nine back to him.',
    ],
    envoy_linder: [
      'Linder deals with House Beowulf for you. Heinrich keeps him waiting forty minutes, then agrees to everything in five.',
      'Linder reports back on House Beowulf in three sentences. The third one is “He would like you to win more.”',
    ],
    envoy_luft: [
      'You send Lüft to deal with House Beowulf. Heinrich won’t speak to her. She tells you so in five words, and two of them are swears.',
      'Lüft comes back from House Beowulf white around the mouth. “He called me the Weber girl. To my face, Koni’.”',
    ],
    envoy_zange: [
      'Zange comes back from House Beowulf and waits in your doorway with her hands behind her back until you tell her she can talk. “They are very happy with me,” she says. “Is strange.”',
      'Zange goes to House Beowulf for you. Heinrich gives her a whole hour. Nobody else gets a whole hour out of Heinrich.',
    ],
    envoy: [
      'Your envoy comes back from House Beowulf with the guard’s complaints. There are fewer than last time.',
    ],
    pay: [
      'The treasury pays for the knights’ new winter coats. Heinrich wears his to the next session.',
      'You pay for new radios for the whole guard. Heinrich writes to say so, in two lines.',
      'The treasury covers the guard’s overtime for the whole year. Heinrich calls it acceptable, and he means it.',
    ],
    gift: [
      'You send the gatehouse a pair of good Japanese binoculars, with a card in your own hand. Heinrich sends back a card that says “Received.”',
      'You send the guard’s mess two hundred tins of Japanese coffee and a card in your own hand. Heinrich’s answer comes a month later: “The guard drinks German coffee.”',
    ],
  },
  fritz: {
    arrive: [
      'House Fritz: politics and the papers. Margarethe Fritz usually knows what you’re going to ask before you ask it.',
      'Margarethe Fritz wants a clean name for the house, big wins abroad, and to hear everything first.',
      'House Fritz. Margarethe reads every paper in Munich before breakfast, and today she wants to talk about one of them.',
    ],
    visit: [
      'You spend the day with Margarethe Fritz going through who’s writing what about the house. She has it all on index cards, one per editor.',
      'Margarethe walks you through next month’s press, story by story. Twice she says “Don’t worry, I’ve written it,” and both times she has.',
      'You tell Margarethe your plans for the season before anyone else in the house hears them. She’s delighted.',
    ],
    envoy_linder: [
      'Linder deals with House Fritz for you. Margarethe asks him about Light Hello for twenty minutes, and he comes back red to the ears.',
      'Linder handles House Fritz for you. His report is one line: “She already knew.”',
    ],
    envoy_luft: [
      'Lüft handles House Fritz for you. Margarethe is lovely to her for a whole hour, and Lüft comes back sure she’s just been interviewed.',
      'You send Lüft to House Fritz. Margarethe asks her for a few words about her big sister, for the papers, and Lüft gives her a few. None of them can be printed.',
    ],
    envoy_zange: [
      'Zange goes to House Fritz. Margarethe is very kind to her and asks her a lot of questions. Zange answers none of them, then comes back worried she was rude.',
      'Zange comes back from House Fritz and reports from your doorway. “The lady smile a lot. I don’t say nothing.” She’s proud of that.',
    ],
    envoy: [
      'Your envoy comes back from House Fritz with a list of the stories Margarethe buried this month. It’s longer than you’d like.',
    ],
    pay: [
      'The treasury pays for a dinner in Munich for the editors Margarethe likes. She sends you the seating plan afterward, with notes.',
      'You pay for House Fritz’s new press office. Margarethe sends a photo of it. Your portrait is on the wall, and it’s a good one.',
    ],
    gift: [
      'You send Margarethe Fritz a Japanese fountain pen, with a card in your own hand. She writes back with it. Three pages.',
      'You send House Fritz the Tokyo papers from the morning after your last win, with the headlines translated in the margins. Margarethe frames one.',
    ],
  },
  linder: {
    arrive: [
      'House Linder has trained the house’s runners for four generations. They like hard work, and they like hearing about it.',
      'House Linder. The Linders measure everything, and they want your numbers.',
    ],
    visit: [
      'You go through a month of training numbers with House Linder, split by split. They ask good questions. You have answers to most of them.',
      'You spend the day with the Linder trainers on next season’s plan. Nobody raises their voice once. It’s the easiest meeting you’ve had all year.',
    ],
    envoy_linder: [
      'Linder sees to his own house for you. All he says afterward is “It went well.”',
      'You send Linder to House Linder. He reports on it the way he reports your splits: numbers, no adjectives.',
    ],
    envoy_luft: [
      'Lüft handles House Linder for you. They knew her at twelve, and they’re kind to her. She doesn’t talk about it afterward, but she’s in a good mood all evening.',
      'You send Lüft to House Linder. The old trainers ask about her left stride. She says it’s fine. It isn’t, and they all know it, and they’re nice about it.',
    ],
    envoy_zange: [
      'Zange goes to House Linder. They put her on a treadmill and measure her for an hour, and she comes back happy. “They say my numbers are good,” she says. “Nobody say that before.”',
    ],
    envoy: [
      'Your envoy comes back from House Linder with a request for more track time, which is fair.',
    ],
    pay: [
      'The treasury pays for new timing gear on the Institute track. The Linder trainers stand around it all of the first morning.',
      'You pay for House Linder’s new treadmill room. They send you the first set of numbers off it the same day.',
    ],
    gift: [
      'You send House Linder a Japanese stopwatch, the kind the Tracen trainers use, with a card in your own hand. They write back to tell you it runs a tenth fast.',
      'You buy House Linder a full set of Tracen’s training manuals from the academy shop and translate the first one yourself, in your own hand. It takes three evenings.',
    ],
  },
  muller: {
    arrive: [
      'House Müller keeps the debuffing codex, the house’s book on how to take a field apart. Konrad Müller wants wins that look like it.',
      'Konrad Müller has a new diagram. He nearly always has a new diagram.',
    ],
    visit: [
      'You spend the day with Konrad Müller going through your last three G1 fields, one runner at a time. He draws every race. You correct one of the drawings, and he’s thrilled.',
      'Konrad walks you through a new idea about the Gaze at the start. It’s mostly right. You tell him so, and he talks for another hour.',
    ],
    envoy_linder: [
      'Linder sees to House Müller for you. He comes back with a folder of diagrams and says he understood half of them.',
      'Linder reports on House Müller. “Konrad asked for your race tapes. I said yes. I hope that is acceptable.”',
    ],
    envoy_luft: [
      'Lüft handles House Müller for you. Konrad asks her about the Pace for two hours straight. She comes back hoarse and weirdly happy.',
      'You send Lüft to House Müller. She and Konrad argue about the Form until it gets dark.',
    ],
    envoy_zange: [
      'Zange goes to House Müller. Konrad draws her a diagram and asks if she understands it. She says yes. Later she tells you she didn’t.',
    ],
    envoy: [
      'Your envoy comes back from House Müller with a diagram you didn’t ask for.',
    ],
    pay: [
      'The treasury pays for House Müller’s tape library: every European G1 since 1990, copied and labeled. Konrad sends you a list of the labels.',
      'You pay for a second video recorder for House Müller, so Konrad can watch two races at once. He does.',
    ],
    gift: [
      'You send Konrad Müller a box of Japanese race tapes, every graded race at Tokyo this season, with a card in your own hand. He sends back eleven pages of notes.',
      'You send House Müller a Japanese go board, with a card saying it’s chess, only worse. Konrad writes back to disagree, at length.',
    ],
  },
  asche: {
    arrive: [
      'House Asche runs the Institute’s classrooms, its doctors and its books. Ilse Asche likes a careful head, and she says so.',
      'Ilse Asche wants study, chess, and no surprises.',
    ],
    visit: [
      'You go through the Institute’s school reports with Ilse Asche. She reads you the numbers. You ask about the two squires failing mathematics, and she writes that down.',
      'You play Ilse Asche a game of chess while she tells you what House Asche needs. You win in thirty-one moves. She asks for a rematch next month.',
    ],
    envoy_linder: [
      'Linder sees to House Asche for you. Ilse gives him the doctors’ reports to bring back. They’re very thick.',
    ],
    envoy_luft: [
      'Lüft handles House Asche for you. Ilse asks about her ears, very plainly, and writes down everything she says.',
      'You send Lüft to House Asche. She and Ilse end up playing chess. Lüft loses, and comes back wanting a rematch.',
    ],
    envoy_zange: [
      'Zange goes to House Asche. Ilse gives her a German grammar book. Zange carries it back in both hands and asks you if she has to give it back.',
    ],
    envoy: [
      'Your envoy comes back from House Asche with a reading list. It’s for you.',
    ],
    pay: [
      'The treasury pays for new books for the Institute library. Ilse sends you the list, all four hundred titles.',
      'You pay for a second doctor at the Institute. Ilse writes to say the waiting list is down by half.',
    ],
    gift: [
      'You send Ilse Asche a Japanese book of chess problems, with a card in your own hand. She sends back the answers to all of them, and one correction.',
      'You send House Asche a crate of Japanese textbooks for the squires’ language class. Ilse writes that nobody can read them yet, and thank you.',
    ],
  },
  schulz: {
    arrive: [
      'House Schulz runs the kitchens, the laundry and the staff. Walburga Schulz wants them treated decently, and a sober Head.',
      'Walburga Schulz has the staff’s complaints, three pages of them, and she means to read you every line.',
    ],
    visit: [
      'You spend the day on House Schulz’s rotas with Walburga, name by name. She tells you which cooks have kids. You remember all of it.',
      'Walburga reads you the staff’s complaints, all three pages. The hot water in the boot room. The bread order. A knight who never says thank you. You write every one of them down.',
    ],
    envoy_linder: [
      'Linder sees to House Schulz for you. Walburga feeds him. He puts that in his report too.',
    ],
    envoy_luft: [
      'Lüft handles House Schulz for you. The kitchen staff remember her at twelve, stealing bread rolls. They’re so nice to her she has to leave early.',
    ],
    envoy_zange: [
      'Zange goes to House Schulz, and ends up helping in the laundry all afternoon, because nobody told her to stop. Walburga likes her.',
    ],
    envoy: [
      'Your envoy comes back from House Schulz with the staff’s list. It’s shorter than last month’s.',
    ],
    pay: [
      'The treasury pays for a new boiler in the staff wing. Walburga writes: “About time. Thank you.”',
      'You pay the staff a bonus at the end of the month. Walburga makes sure every one of them knows who it came from.',
    ],
    gift: [
      'You send the Institute kitchens a box of good Japanese knives, with a card in your own hand. Walburga writes back that the cooks fought over them.',
      'You send the staff room a big gift box from a Tokyo department store. Walburga writes back that the rice crackers lasted ten minutes.',
    ],
  },
  auzmuerzer: {
    arrive: [
      'House Auzmuerzer moves the house: the cars, the flights, the trunks, and every uniform the Institute owns. Ottokar Auzmuerzer wants all of it on time, and all of it through him.',
      'Ottokar Auzmuerzer has a timetable for today. He’d like you to keep to it.',
    ],
    visit: [
      'You spend the day on House Auzmuerzer’s timetables with Ottokar, flight by flight. He’s delighted you can read a timetable. Most people can’t, he says.',
      'Ottokar walks you through next season’s travel, to the minute. You find a mistake in the Frankfurt connection, and he thanks you three times.',
    ],
    envoy_linder: [
      'Linder sees to House Auzmuerzer for you. He comes back with a new travel plan and a headache.',
    ],
    envoy_luft: [
      'Lüft handles House Auzmuerzer for you. Ottokar explains the uniform order to her for an hour. She says she nearly died.',
    ],
    envoy_zange: [
      'Zange goes to House Auzmuerzer. They measure her for a uniform without asking. She comes back holding the receipt and asks you whose it is.',
    ],
    envoy: [
      'Your envoy comes back from House Auzmuerzer with next month’s timetable, in triplicate.',
    ],
    pay: [
      'The treasury pays for new trunks for the whole travel team. Ottokar sends a photo of them lined up by size.',
      'You pay for the squires’ new winter uniforms through House Auzmuerzer. Ottokar has them delivered a day early, and mentions it.',
    ],
    gift: [
      'You send Ottokar Auzmuerzer the big Japanese railway timetable, the whole book, with a card in your own hand. He writes back that it’s the best present he’s ever had, and you think he means it.',
      'You send House Auzmuerzer a set of Japanese luggage tags and a card. Ottokar writes back to explain everything that’s wrong with them.',
    ],
  },
  geriat: {
    arrive: [
      'House Geriat keeps the archives and the codex. Hedwig Geriat is very old, very polite, and very sure about blood.',
      'Hedwig Geriat wants the old ways kept and German races won, and she’ll tell you about both.',
    ],
    visit: [
      'You spend the day going through the codex with Hedwig Geriat, article by article. She knows every one by heart. So do you, mostly.',
      'Hedwig tells you about the day your grandmother read the codex aloud in 1962, at length, very kindly. You listen to all of it.',
    ],
    envoy_linder: [
      'Linder sees to House Geriat for you. Hedwig is polite to him for three hours. He comes back very tired.',
    ],
    envoy_luft: [
      'You send Lüft to House Geriat. Hedwig calls her “Fräulein Weber” the whole time, very politely. Lüft comes back and doesn’t say a word all evening.',
      'Lüft handles House Geriat for you, or tries to. Hedwig sends her back with a note for you: “How kind of you to send her, dear.”',
    ],
    envoy_zange: [
      'Zange goes to House Geriat. Hedwig gives her a biscuit and asks where her family is from. Zange says she doesn’t have one. Hedwig says “Ah,” and nothing else.',
    ],
    envoy: [
      'Your envoy comes back from House Geriat with an old rule you’d forgotten, and a polite note about it.',
    ],
    pay: [
      'The treasury pays to restore the archive’s oldest books. Hedwig sends you a photograph of the codex, rebound in sapphire leather.',
      'You pay for the chapel roof. Hedwig writes that your grandmother would be so pleased.',
    ],
    gift: [
      'You send Hedwig Geriat a sapphire silk scarf from Tokyo, with a card in your own hand. She writes back in fountain pen, three careful lines, and calls you “child” in every one.',
      'You send House Geriat a Japanese book on the old racing families, with a card. Hedwig writes back that the Japanese keep very good records, for foreigners.',
    ],
  },
};

// ── helpers ──
const SESSION = { flag: 'sessionNow' };
const PRE = { notFlag: 'head' };
const HEAD = { flag: 'head' };
const PROG = { phase: 'program' };
const POST = { phase: 'post' };
const KNOWS = { flag: 'zRoute', in: ['rehab', 'leash'] };
const OPEN = { not: { flag: 'inquiry', eq: 'closed' } };
const at = (...c) => ({ all: [SESSION, ...c] });
const session = (id, priority, o) => ({ id: `konig.session.${id}`, trigger: 'turn', group: 'session', priority, ...o });
const routine = (id, o) => ({ id: `konig.session.${id}`, trigger: 'turn', group: 'session', priority: 20, once: false, cooldown: 8, card: false, ...o });
// House Linder's head: Anselm, until Moka takes his father's chair (post.js konig.post.linder sets mokaHead).
const LH = (anselm, moka) => ({ if: { flag: 'mokaHead' }, then: [`linder: ${moka}`], else: [`anselm: ${anselm}`] });
const linderHead = (game) => (game.state.flags.mokaHead ? 'linder' : 'anselm');
const hv = (game, h) => Math.round(game.state.m[h.meter] ?? 0);
const WORDS = ['Nobody', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const listText = (a) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const ALL8 = HOUSES.map((h) => h.id);
const EACH = (v) => Object.fromEntries(HOUSES.map((h) => [h.meter, v]));

// Motions (committee.js back/motion): an option that takes a side sets it with back('for' | 'against'),
// then motion() puts it to the eight houses (it plays its own heartbeat). Before she's Head every
// motion also has an option with no side. A motion with no `by` is the Head's own.

// ── sessions while her mother lives: she listens from Tracen, her mother decides ──
const RACEBOOK = {
  id: 'racebook', title: 'To strike the released squire’s junior wins from the race book',
  by: 'geriat', for: ['beowulf'], against: ['schulz', 'fritz'], mother: 'against',
  pass: { m: { hGeriat: 4, hBeowulf: 1, hSchulz: -2, hFritz: -2 } },
  fail: { m: { hGeriat: -3, hBeowulf: -1, hSchulz: 2 } },
  passText: ['Hedwig sends for the race book that afternoon, and a ruler.'],
  failText: ['The book stays as it is.', 'walburga: Good.'],
};

const PRE_SESSIONS = [
  session('kitchens', 35, {
    title: 'THE KITCHENS', sub: 'The committee · by phone from Tracen',
    when: at(PRE, { calYear: 2002 }),
    beats: [
      'The committee sits on Thursday, and two houses want the same money.',
      'It sits at ten in the morning, in the long room at the Institute, which is six in the evening in Fuchū. The agenda came through the admin office’s fax last night. At six on the dot your mother calls Linder’s office, and you listen on the speakerphone with the door shut.',
      'secretary: Item four. The surplus from 2001. Motion by House Schulz: a raise for the kitchen and laundry staff, six percent.',
      'walburga: Six, and I’m being nice about it. My girls wash two hundred pairs of socks a day, and they haven’t had a raise since the chapel roof got fixed.',
      'heinrich: Neither have the knights.',
      'walburga: The knights get their boots for free!',
      'heinrich: The knights get hit for free. Nine percent for the guard. It’s the same money, Walburga. Not both.',
      'konrad: It’s a straight line, if you draw it. One sum, two claims, and whoever loses sulks until the autumn. I’ve got it drawn out, if anyone wants to–',
      'heinrich: Nobody wants your drawing, Konrad.',
      { text: 'THE VOTE: five of eight carries it; your mother breaks a four–four tie. Houses with a stake vote their own way, and the rest follow your mother. Houses at 60%+, and any you saw to in the last three turns, vote with you; under 25%, against you. Back a side and lose: Pressure up.', style: 'sys' },
      'spiesskonig: Zugzwang. What do you think?',
      { prompt: 'Six percent for the staff?', choice: [
        { text: 'Back Schulz.', hint: 'Schulz for. Beowulf against. Your mother: for.', do: back('for'),
          then: ['player: Schulz. Nobody runs well on cold food. The knights can wait a year.', 'walburga: Thank you, girl.'] },
        { text: 'Back Beowulf.', hint: 'Schulz for. Beowulf against. Your mother: for.', do: back('against'),
          then: ['player: Beowulf. The guard first. The kitchens can wait a year.', 'heinrich: Good.', 'walburga: Oh, can they! I’ll tell the cooks you said so, Miss König.'] },
        { text: 'Leave it to her.', hint: 'No side.',
          then: ['player: It’s your decision, Mother.', 'spiesskonig: It is. I asked what you thought.', 'player: I think it’s your decision.', 'The line goes quiet long enough that you hear somebody at the long table pour a glass of water.'] },
      ] },
      motion({
        id: 'kitchens', title: 'Six percent for the kitchen and laundry staff, from January',
        by: 'schulz', against: ['beowulf'], mother: 'for',
        pass: { m: { hSchulz: 4, hBeowulf: -3 } },
        fail: { m: { hSchulz: -3, hBeowulf: 2 } },
        passText: ['walburga: Thank you. All of you.', 'Heinrich doesn’t say another word for the rest of the session.'],
        failText: ['You hear Walburga shut her folder.', 'heinrich: The knights’ nine percent goes on the next agenda.'],
      }),
      'spiesskonig: Go and eat something, Zugzwang. It’s late there.',
      'The minutes come through the fax at 01:40. You read them in bed, with the fan on.',
    ],
  }),
  session('press', 35, {
    title: 'THE INTERVIEW', sub: 'The committee · by phone from Tracen',
    when: at(PRE, { calYear: 2002 }),
    beats: [
      'House Fritz wants you in a magazine.',
      'It’s item two on Thursday’s fax: a profile of the heiress for a Munich weekly, four pages and a photo, the interview by phone. Margarethe Fritz has set it up.',
      'margarethe: It’s a gentle piece, Heiress. The editor’s a friend of mine. The angle is a German girl alone in Japan, Seat 1, a long way from home. People love that.',
      'player: I’m not alone. I have a roommate.',
      'margarethe: Wonderful! We’ll put her in.',
      'player: No.',
      'heinrich: Waste of time. She should be training.',
      'hedwig: If I may. In my day the heiress never spoke to the papers at all. Her mother spoke for her. I always thought that was very nice.',
      'spiesskonig: In your day there were four papers, Hedwig, and you knew all their owners. Zugzwang, it’s your name.',
      'player: Is this required?',
      'margarethe: Twenty minutes on the phone. I’ll send you the questions first, and you can say no to any of them.',
      { prompt: 'It’s your name.', choice: [
        { text: 'Do the interview.', hint: 'Fritz up. Stress up.', do: { m: { hFritz: 3, stress: 5 } },
          then: [
            'player: Fine. Twenty minutes.',
            'It takes fifty. The reporter asks what you eat for breakfast, whether you miss home, and what you think of the Japanese runners. You say oatmeal, no, and fast.',
            'Then he asks about your sister, and you hang up on him.',
            'Margarethe calls back ten minutes later and tells you not to worry. By Monday it’s fixed. The piece doesn’t mention Lüft once.',
          ] },
        { text: 'Refuse.', hint: 'Fritz down.', do: { m: { hFritz: -2 } },
          then: [
            'player: I don’t talk about how I race. A quote is stupid. They can write it without me.',
            'margarethe: Then they’ll write it without you, Heiress, and they’ll guess at everything you wouldn’t give them. They always guess wrong.',
            'She says it kindly.',
          ] },
        { text: 'Fax them written answers.', hint: 'Fritz and Geriat a little up.', do: { m: { hFritz: 1, hGeriat: 1 } },
          then: [
            'player: Send me the questions. I’ll fax the answers.',
            'Your answers fit on one page with room to spare. The magazine prints them exactly as you wrote them, under the headline THE HEIRESS HAS NOTHING TO ADD.',
            'hedwig: (at the next session) I thought it was very dignified, dear.',
          ] },
      ] },
    ],
  }),
  session('europe', 35, {
    title: 'EUROPE', sub: 'The committee · by phone from Tracen',
    when: at(PRE, { calYear: 2002 }, { turn: { lte: 13 } }),
    beats: [
      'House Auzmuerzer wants to fly you to Europe this autumn, and already has the timetable.',
      'ottokar: Permit me. Option one is the Arc, at Longchamp, the first Sunday in October. Depart Narita on the Thursday at 11:55, arrive Paris 17:20 local, the trunks forty minutes behind you on the next flight, which I don’t like, but I can live with. Option two–',
      'heinrich: Ottokar.',
      'ottokar: Option two is Baden-Baden, early September. Much simpler. It’s ours.',
      'hedwig: Baden, then, surely. A König ought to be seen winning on German grass now and then. People forget so quickly.',
      'margarethe: Nobody in Paris writes about Baden, Hedwig. They write about the Arc. The French expect to win it, and that’s exactly why she should go.',
      'anselm: My son has her on a plan to the Japan Cup. Every long flight costs him two weeks of it. That’s my whole opinion.',
      'spiesskonig: Zugzwang. Where do you want to run?',
      { prompt: 'Where?', choice: [
        { text: 'The Arc.', hint: 'Fritz, Auzmuerzer up. Geriat down.', do: { m: { hFritz: 2, hAuz: 1, hGeriat: -1 } },
          then: ['player: Paris. If the French think it’s theirs, I want it.', 'margarethe: There. You see?', 'hedwig: Well. I’m sure Paris is very nice.'] },
        { text: 'Baden.', hint: 'Geriat, Auzmuerzer up. Fritz down.', do: { m: { hGeriat: 2, hAuz: 1, hFritz: -1 } },
          then: ['player: Baden. It’s ours, and the timetable’s simpler.', 'ottokar: It is! It is simpler. Thank you, Heiress.', 'hedwig: Lovely.'] },
        { text: 'Neither. Stay on Linder’s plan.', hint: 'Linder up. Fritz, Auzmuerzer down.', do: { m: { hLinder: 2, hFritz: -1, hAuz: -1 } },
          then: ['player: Neither. I’m here for the Japan Cup and the Arima. Moka’s plan stands.', 'anselm: …Good.', 'It’s one word. You hear him put his pen down after it.'] },
      ] },
      '~ House Auzmuerzer books European races for you during the Program while it’s at 40% or more. At 70% the house pays for the flights.',
    ],
  }),
  session('stairs', 35, {
    title: 'THE STAIRS', sub: 'The committee · by phone from Tracen',
    when: at(PRE, { calYear: 2002 }),
    beats: [
      'Item two on Thursday’s fax is one line long. Motion by House Beowulf: to close the inquiry into the incident on the east stairs.',
      'The incident is your sister.',
      'heinrich: The guard looked into it. A girl fell down the stairs at night. The guard’s report says so and the doctors say so. Every month it stays open, the squires whisper about it. Close it.',
      'ilse: The medical report says she fell. It doesn’t say how she fell. Those are two different things, Heinrich.',
      'heinrich: Ilse.',
      'ilse: I’m reading what’s written.',
      'hedwig: Such a sad business. But she’s gone now, isn’t she, the poor thing? Released, and off in Japan. Let it rest.',
      'She isn’t gone. She’s two doors down from you, in Room 214.',
      'You were a floor above her that night. You heard her fall, and you ran down, and you found her.',
      { if: { flag: 'stairsClue', eq: 'steel' }, then: ['And below you on the stairs a door clicked shut, and one steel sole touched the landing.'] },
      'spiesskonig: Zugzwang.',
      { prompt: 'Close the inquiry?', choice: [
        { text: 'Tell them about the steel sole.', if: { flag: 'stairsClue', eq: 'steel' }, hint: 'Beowulf and Geriat for. Asche against. Your mother: against.', do: back('against'),
          then: [
            'player: I heard someone on the landing below. A door, and a steel sole. Someone was there.',
            'heinrich: There are two hundred pairs of steel soles in that house, Fräulein. The squires wear them. The knights wear them. You wear them.',
            'player: Then it was one of two hundred. That isn’t nobody.',
            'konrad: That’s… actually, that’s a fair way to cut down the–',
            'heinrich: Konrad.',
          ] },
        { text: 'Keep it open.', hint: 'Beowulf and Geriat for. Asche against. Your mother: against.', do: back('against'),
          then: ['player: Keep it open. I want to know who.', 'heinrich: Nobody. That’s who.', 'player: Then it costs you nothing to keep it open.'] },
        { text: 'Say nothing.', if: { flag: 'stairsOath' }, hint: 'No side. Self-worth down.', do: { m: { worth: -2 } },
          then: ['You swore you’d find out who. You don’t say anything. You can hear yourself breathing on the line.'] },
        { text: 'Say nothing.', if: { notFlag: 'stairsOath' }, hint: 'No side.',
          then: ['You don’t say anything. You can hear yourself breathing on the line.'] },
      ] },
      motion({
        id: 'stairs', title: 'To close the inquiry into the east stairs',
        by: 'beowulf', for: ['geriat'], against: ['asche'], mother: 'against',
        pass: { m: { hBeowulf: 3, hGeriat: 2, hAsche: -2 }, flags: { inquiry: 'closed' } },
        fail: { m: { hBeowulf: -3, hGeriat: -1, hAsche: 2 } },
        passText: ['The inquiry into your sister’s fall is closed. Heinrich says “Good,” and the secretary reads item three.'],
        failText: ['The inquiry stays open.', 'heinrich: As you like.'],
      }),
      'After the call you sit in Linder’s office with the light off for a while. Then you go out and run the outer track in the dark, four laps, hard.',
    ],
  }),
  session('annex', 35, {
    title: 'THE BUDGETS', sub: 'The committee · by phone from Tracen',
    when: at(PRE, { calYear: 2002 }, { turn: { gte: 14 } }),
    beats: [
      'Every autumn each house sends in its budget for next year, and the committee votes on them one at a time. This Thursday it’s Beowulf’s.',
      'The fax is nineteen pages. Most of it is the knights’ pay, the guard’s boots, and a new fence along the east side of the yard.',
      'Line fourteen says “the annex,” and a number: €210,000. There’s no address on it, and no description.',
      'margarethe: It’s a very big budget, Heinrich, for a year with no war in it. I’m the one who has to explain it.',
      'player: Line fourteen. What’s the annex?',
      'heinrich: A school.',
      'player: For who?',
      'heinrich: Girls with nobody. Orphans. We feed them, we train them, and the good ones go into the guard. It’s been on my budget since before you were born.',
      'hedwig: Since before your mother was born, dear. Good works. Very quiet ones.',
      { prompt: 'Line fourteen.', choice: [
        { text: 'Ask to see its books.', hint: 'Beowulf and Geriat for. Fritz against. Your mother: for.', do: back('against'),
          then: [
            'player: I’d like to see its books. Only that line.',
            'heinrich: You’d like.',
            'spiesskonig: She’s allowed to ask, Heinrich.',
            'heinrich: She can ask. The books are with my accountant. She can read them when she’s home.',
            'player: I’ll be home in 2005.',
            'heinrich: Then she’ll read them in 2005.',
            'player: Then I’m against it until 2005.',
          ] },
        { text: 'No question.', hint: 'Beowulf and Geriat for. Fritz against. Your mother: for.', do: back('for'),
          then: ['player: No question. Pass it.', 'heinrich: Good.'] },
        { text: 'Let it go.', hint: 'No side.',
          then: ['You don’t ask anything else. Heinrich doesn’t offer.'] },
      ] },
      motion({
        id: 'annex', title: 'House Beowulf’s budget for 2003',
        by: 'beowulf', for: ['geriat'], against: ['fritz'], mother: 'for',
        pass: { m: { hBeowulf: 3, hGeriat: 1, hFritz: -1 } },
        fail: { m: { hBeowulf: -4, hGeriat: -1, hFritz: 2 } },
        passText: ['House Beowulf’s budget passes, line fourteen and all.'],
        failText: ['It goes back to House Beowulf, to come again in the new year.', 'heinrich: It’ll come back the same.'],
      }),
      'In the morning you ask Linder what the annex is. He says he doesn’t know, and goes back to his stopwatch. He says it too fast.',
    ],
  }),
  session('knights', 35, {
    title: 'THE KNIGHTS', sub: 'The committee · by phone from Tracen',
    when: at(PRE),
    beats: [
      'House Beowulf wants two knights in Japan, to guard you.',
      'heinrich: The house’s whole future is in Tokyo with a trainer, a stopwatch, and a woman in a long coat who runs the place. Two knights at her side on race days, from the paddock to the car, until the end of the year. On a plane for every G1.',
      'player: No.',
      'heinrich: It wasn’t a question for you, Fräulein.',
      'margarethe: Two German knights walking the World No.1 round a Japanese racecourse. Heinrich, I can see the photograph already, and so can every paper in Tokyo.',
      'ottokar: Two seats on every flight, permit me, and two rooms near every course. That comes to–',
      'heinrich: It’s the guard’s money.',
      'walburga: It’s everybody’s money.',
      'anselm: Moka would hate it. So would she. For what that’s worth.',
      { prompt: 'Two knights on race days?', choice: [
        { text: 'Refuse them.', hint: 'Beowulf and Geriat for. Fritz, Auzmuerzer and Linder against. Your mother: against.', do: back('against'),
          then: ['player: I don’t need guarding. I need sleep and track time, and two knights in the paddock would cost me both.', 'heinrich: Soft.'] },
        { text: 'Take them.', hint: 'Beowulf and Geriat for. Fritz, Auzmuerzer and Linder against. Your mother: against.', do: back('for'),
          then: ['player: Fine. Two. They stay out of my way, and they don’t set foot in the dormitory.', 'heinrich: Acceptable.', 'ottokar: Every G1. Goddesses.'] },
        { text: 'Leave it to her.', hint: 'No side.',
          then: ['player: It’s your decision, Mother.'] },
      ] },
      motion({
        id: 'knights', title: 'Two knights of the guard at the Heiress’s side on race days, until the end of the year',
        by: 'beowulf', for: ['geriat'], against: ['fritz', 'auzmuerzer', 'linder'], mother: 'against',
        pass: { m: { hBeowulf: 4, hGeriat: 1, hFritz: -2, hAuz: -2 } },
        fail: { m: { hBeowulf: -3, hFritz: 1, hAuz: 1 } },
        passText: ['Until December two knights fly in for every G1 and stand behind you in the paddock.'],
        failText: ['No knights.', 'heinrich: Then I’ll call the Director myself.'],
      }),
    ],
  }),
  session('racebook', 35, {
    title: 'THE RACE BOOK', sub: 'The committee · by phone from Tracen',
    when: at(PRE, { calYear: 2003 }),
    beats: [
      'Every January House Geriat brings the race book up to date. It’s every race a house runner has ever won, in ink, one line each.',
      'This January Hedwig Geriat has a motion to take some lines out.',
      'hedwig: Only a few, dear. The released girl’s junior wins. She isn’t ours anymore, so they shouldn’t be ours either. It’s only tidy.',
      'The released girl is your sister. She won her junior trial on the house’s own track, in the house’s silks, before the stairs.',
      'heinrich: The codex released her. The book should say so.',
      'margarethe: The Japanese papers have started printing her name. If we strike her out, somebody will notice and ask why, and then I have to answer them.',
      'hedwig: Then let them ask, Margarethe. The book isn’t for the papers.',
      'walburga: She won them. I was there. I gave her a bread roll after, she was shaking so much.',
      'konrad: Strictly speaking a win belongs to the runner and to the silks, both, so if you divide it–',
      'hedwig: Thank you, Konrad.',
      'spiesskonig: She won them in our silks, Hedwig. Zugzwang?',
      { prompt: 'Your sister’s wins.', choice: [
        { text: 'Her wins stay.', hint: 'Geriat and Beowulf for. Schulz and Fritz against. Your mother: for.', do: back('against'),
          then: ['player: She won them. In our silks, on our grass. They stay in the book.', 'hedwig: Of course, dear. If you feel so strongly.', motion(RACEBOOK)] },
        { text: 'Strike them.', hint: 'Geriat and Beowulf for. Schulz and Fritz against. Self-worth down. Your mother: for.', do: back('for', { m: { worth: -3 } }),
          then: [
            'player: It’s the book. The book follows the codex. Strike them.',
            'hedwig: Thank you, dear. That’s very grown-up of you.',
            motion(RACEBOOK),
            'After the call you lie down on your bed with your boots on, which you never do.',
          ] },
        { text: 'Say nothing.', hint: 'No side.',
          then: ['You don’t say anything.', motion(RACEBOOK)] },
      ] },
    ],
  }),
  routine('minutes', {
    title: 'THE COMMITTEE', sub: 'Thursday · by phone from Tracen',
    when: at(PRE),
    beats: [
      'Thursday’s session is a short one. Your mother calls at six your time, and you listen with the agenda on your knee.',
      { random: [
        [
          'secretary: Item three. The grandstand roof at the Galopprennbahn leaks over the front row. Motion by House Geriat to repair it before the Krönungsrennen.',
          'hedwig: The elders sit in that front row, dear. We’re getting rained on.',
          'ottokar: The scaffolding alone is eleven days, permit me, and the roofers are booked until–',
          'walburga: My girls put buckets out every race day. Buckets. In the front row.',
          { prompt: 'The roof?', choice: [
            { text: 'Fix it now.', hint: 'Geriat and Schulz for. Auzmuerzer against. Your mother: for.', do: back('for'),
              then: ['player: Fix it now. Ottokar can find roofers. He finds everything.', 'ottokar: I… yes. I can.'] },
            { text: 'After the race.', hint: 'Geriat and Schulz for. Auzmuerzer against. Your mother: for.', do: back('against'),
              then: ['player: After the race. The buckets can do one more season.'] },
            { text: 'Leave it to her.', hint: 'No side.', then: ['You leave it to your mother.'] },
          ] },
          motion({
            id: 'minutes.roof', title: 'To repair the grandstand roof before the Krönungsrennen',
            by: 'geriat', for: ['schulz'], against: ['auzmuerzer'], mother: 'for',
            pass: { m: { hGeriat: 3, hSchulz: 1, hAuz: -2 } }, fail: { m: { hGeriat: -2, hAuz: 1 } },
            passText: ['ottokar: Then I’ll have roofers by Monday.'],
            failText: ['The roof waits until after the race.', 'hedwig: How practical.'],
          }),
        ],
        [
          'secretary: Item five. New clocks for the chess room, forty boards. Motion by House Asche.',
          'ilse: Twenty-six of the forty clocks run slow. I timed them. Four stopped in March.',
          'heinrich: Chess.',
          'ilse: Yes, Heinrich. Chess. The squires play every evening, and they lose on time because the clocks are broken.',
          { prompt: 'The clocks?', choice: [
            { text: 'Buy the clocks.', hint: 'Asche for. Beowulf against. Your mother: for.', do: back('for'),
              then: ['player: Buy them. Forty boards, forty clocks.', 'ilse: Thank you.'] },
            { text: 'It can wait.', hint: 'Asche for. Beowulf against. Your mother: for.', do: back('against'),
              then: ['player: It can wait. Wind them properly.', 'ilse: I did.'] },
            { text: 'Say nothing.', hint: 'No side.', then: ['You don’t say anything.'] },
          ] },
          motion({
            id: 'minutes.clocks', title: 'Forty new clocks for the chess room',
            by: 'asche', against: ['beowulf'], mother: 'for',
            pass: { m: { hAsche: 3, hBeowulf: -1 } }, fail: { m: { hAsche: -2, hBeowulf: 1 } },
            passText: ['Forty new clocks by the end of the month.'],
            failText: ['The squires keep losing on time.'],
          }),
        ],
        [
          'secretary: Item two. House Müller asks for a satellite dish on the archive roof, to tape every race in Europe.',
          'konrad: Every race, every week, on tape! Picture a wall of tapes, labeled by course and going, with every runner in Europe on it somewhere. You could draw anyone’s whole season!',
          'hedwig: On the archive roof, Konrad? It’s a very old roof.',
          'konrad: It’s a very small dish.',
          { prompt: 'The dish?', choice: [
            { text: 'Put it up.', hint: 'Müller for. Geriat against. Your mother: against.', do: back('for'),
              then: ['player: Put it up. I want the tapes too.', 'konrad: She wants the tapes! Did everyone hear that?'] },
            { text: 'Not on the archive.', hint: 'Müller for. Geriat against. Your mother: against.', do: back('against'),
              then: ['player: Not on the archive. Put it on the garage roof. It’s flat.'] },
            { text: 'Let her decide.', hint: 'No side.', then: ['You let your mother decide.'] },
          ] },
          motion({
            id: 'minutes.dish', title: 'A satellite dish on the archive roof',
            by: 'muller', against: ['geriat'], mother: 'against',
            pass: { m: { hMuller: 3, hGeriat: -2 } }, fail: { m: { hMuller: -2, hGeriat: 1 } },
            passText: ['The dish goes up on the archive roof in March.'],
            failText: ['konrad: The garage, then. I’ll draw it up for next time.'],
          }),
        ],
        [
          'secretary: Item four. The squires’ winter coats. Motion by House Auzmuerzer to change them from gray to navy.',
          'ottokar: Navy wears better. Gray shows every stain from October to March. I have the figures.',
          'hedwig: Squires have worn gray since before you were born, Ottokar.',
          'ottokar: And stained it since before I was born, with respect.',
          { prompt: 'The coats?', choice: [
            { text: 'Navy.', hint: 'Auzmuerzer for. Geriat against. Your mother: against.', do: back('for'),
              then: ['player: Navy. Gray looks dirty by Christmas.', 'hedwig: Well.'] },
            { text: 'Gray.', hint: 'Auzmuerzer for. Geriat against. Your mother: against.', do: back('against'),
              then: ['player: Gray. It’s a coat. Wash it.', 'ottokar: Wash it, she says.'] },
            { text: 'Keep out of it.', hint: 'No side.', then: ['You keep out of it.'] },
          ] },
          motion({
            id: 'minutes.coats', title: 'Navy winter coats for the squires',
            by: 'auzmuerzer', against: ['geriat'], mother: 'against',
            pass: { m: { hAuz: 3, hGeriat: -2 } }, fail: { m: { hAuz: -2, hGeriat: 1 } },
            passText: ['Navy, from the autumn.'],
            failText: ['Gray, the way it’s always been.', 'ottokar: Then I’ll find a better gray.'],
          }),
        ],
      ] },
    ],
  }),
];

// ── sessions once she's Head, still at Tracen: she chairs by phone ──
const HOME = {
  id: 'home', title: 'That the Head of Estate come home this month, and leave the Program',
  by: 'beowulf', for: ['geriat'], against: ['fritz', 'linder', 'muller'],
  pass: { m: { honor: -3, hBeowulf: 2, hGeriat: 1 } },
  fail: { m: { honor: 2, hBeowulf: -2, hGeriat: -1 } },
  passText: [
    'Then Ilse Asche reads out a clause from the Program contract your mother signed: Seat 1 can only be withdrawn by the Program.',
    'So it carries, and it can’t do anything, and every house heard you lose your first vote.',
  ],
  failText: ['heinrich: Noted.'],
};
const CLOSE = {
  id: 'stairs2', title: 'To close the inquiry into the east stairs',
  by: 'beowulf', for: ['geriat'], against: ['asche'],
  pass: { m: { hBeowulf: 4, hGeriat: 2, hAsche: -2, hLinder: -1 }, flags: { inquiry: 'closed' } },
  fail: { m: { hBeowulf: -4, hGeriat: -2, hAsche: 2 }, flags: { inquiry: 'open' } },
  passText: ['The inquiry is closed. Heinrich says “Good,” and the secretary reads the next item.'],
  failText: ['The inquiry stays open.'],
};
const REOPEN = {
  id: 'stairs2.reopen', title: 'To reopen the inquiry into the east stairs',
  for: ['asche', 'linder'], against: ['beowulf', 'geriat'],
  pass: { m: { hAsche: 2, hLinder: 1, hBeowulf: -4, hGeriat: -2 }, flags: { inquiry: 'open' } },
  fail: { m: { hBeowulf: 2, hGeriat: 1, hAsche: -1 } },
  passText: ['The inquiry into your sister’s fall is open again.', 'heinrich: Then the guard will look again, and find the same nothing.'],
  failText: ['It stays closed. The secretary reads the next item.'],
};
const ANNEX2 = {
  id: 'annex2', title: 'House Beowulf’s budget, with €260,000 for the annex',
  by: 'beowulf', for: ['geriat'], against: ['asche'],
  pass: { m: { hBeowulf: 3, hGeriat: 1, hAsche: -1 } },
  fail: { m: { treasury: 50, hBeowulf: -4, hGeriat: -1, hAsche: 2 } },
  passText: ['House Beowulf’s budget passes. The annex gets its fifty thousand.'],
  failText: ['It goes back to House Beowulf, and comes back the next session at €210,000, the old number. It passes without a word.'],
};
const COOK = {
  id: 'cook', title: 'That the knight be disciplined for striking a member of the kitchen staff',
  by: 'schulz', for: ['fritz'], against: ['beowulf', 'geriat'],
  pass: { m: { hSchulz: 4, hBeowulf: -3, hFritz: 1 } },
  fail: { m: { hSchulz: -4, hBeowulf: 2 } },
  passText: ['He’s off the track for a month, and the girl gets a month of his wages.', 'walburga: Thank you.'],
  failText: ['Walburga doesn’t speak again until the session ends.'],
};
const APOLOGY = {
  id: 'cook.apology', title: 'That the knight apologize to the girl, in the kitchen, in front of the staff',
  for: ['schulz', 'fritz'], against: ['beowulf'],
  pass: { m: { hSchulz: 3, hBeowulf: -2, honor: 2 } },
  fail: { m: { hSchulz: -3, hBeowulf: 1 } },
  passText: ['walburga: I’ll be there for that. I’ll bring a chair.'],
  failText: ['No apology, and no discipline either. Walburga doesn’t speak again until the session ends.'],
};
const REGISTER = {
  id: 'register', title: 'That Eureka Lüft be written into the house register again',
  for: ['linder', 'schulz', 'muller'], against: ['geriat', 'beowulf', 'fritz'],
  pass: { m: { hLinder: 3, hSchulz: 2, hMuller: 1, hGeriat: -5, hBeowulf: -3, hFritz: -2, worth: 2 } },
  fail: { m: { hGeriat: 3, hBeowulf: 1, hLinder: -2, hSchulz: -2, worth: -2 } },
  passText: [
    'The next morning a fax comes from your grandmother’s study, in her own hand.',
    '~ “The register records squires who have sworn. When she comes home and swears, I will write her name. Not before. The committee may vote on whatever it likes. Z. K.”',
    'So it carried, and her name still isn’t in the book, and there’s nothing you can do about that until she comes home.',
  ],
  failText: ['hedwig: Thank you, all of you. That’s very wise.', 'Walburga tells you she’s sorry, afterward. Nobody else does.'],
};
const CODEX = {
  id: 'classes', title: 'Two more hours of the codex a week, out of the squires’ mathematics and English',
  by: 'muller', for: ['beowulf', 'geriat'], against: ['asche', 'auzmuerzer'],
  pass: { m: { hMuller: 4, hBeowulf: 1, hAsche: -3 } },
  fail: { m: { hAsche: 3, hAuz: 1, hMuller: -3 } },
  passText: ['The new drills are on the fax by morning.', 'ilse: Of course they are.'],
  failText: ['The two hours stay mathematics and English.', 'konrad: Well. Well. All right.'],
};
const CHESS = {
  id: 'classes.chess', title: 'Two hours of chess a week for every squire, in place of both',
  for: ['asche'], against: ['beowulf'],
  pass: { m: { hAsche: 3, hMuller: 1, hBeowulf: -2 } },
  fail: { m: { hAsche: -1, hMuller: -1 } },
  passText: ['ilse: Two hours of chess is still two hours of thinking. I’ll take it.'],
  failText: ['No chess. The two hours stay what they were, and Konrad and Ilse are back at it before the next item.'],
};

const CHAIR_SESSIONS = [
  session('chair', 36, {
    title: 'THE CHAIR', sub: 'The committee · Linder’s office, by phone',
    when: at(HEAD, PROG, { calYear: 2003 }),
    beats: [
      'Your first Thursday as Head of Estate.',
      'The secretary rings Linder’s office at five in the evening and puts you on the speakerphone at the end of the long table, in front of the chair that was your mother’s. Linder goes out and shuts the door behind him.',
      'secretary: The Head of Estate is on the line.',
      'Nobody says anything. Then Heinrich Beowulf does.',
      'heinrich: First item is mine. A Head of Estate on the other side of the world isn’t a Head. She’s a telephone. I move that she comes home this month and leaves the Program to girls who need it.',
      'hedwig: It’s only proper, dear. A Head belongs in her house. Your grandmother never slept a night away from it while she was Head.',
      'margarethe: And every paper in Germany will say the house panicked and pulled the World No.1 out of Japan in the middle of her season, a month after the funeral. I can write you that story now, Heinrich, if you’d like to read it first.',
      'heinrich: Write what you want.',
      'anselm: My son has her on a plan until December next year. That’s my opinion.',
      'walburga: I don’t care where she sleeps. I care who signs my rotas. Her mother signed them every Friday. Who signs them now?',
      'player: Fax them to me. I’ll sign them on Friday.',
      'walburga: …Fine. Friday.',
      'konrad: If I could just… if you draw the house as a board, the Head is the king, yes? And the king doesn’t have to sit in the middle of the board. The king has to be safe, and to have–',
      'heinrich: Konrad.',
      'player: Let him finish.',
      'konrad: …Tempo. That’s all. She has tempo where she is. I’m done.',
      'heinrich: Put it to a vote.',
      { text: 'THE VOTE, NOW: you break a four–four tie. Houses at 70%+ vote with you, and so do any you saw to in the last three turns. With no stake, a house goes with you at 50%+.', style: 'sys' },
      { prompt: 'Heinrich wants a vote. You’re in the chair.', choice: [
        { text: 'Argue it, then vote.', hint: 'Beowulf and Geriat for. Fritz, Linder and Müller against.', do: back('against'), check: { stat: 'charisma', dc: 600 },
          pass: [
            'player: I signed a contract with the Program for three years. The house signed it with me. My mother signed it. If the house breaks its word to Tracen in my first month, nobody in Europe will believe a word it gives for ten years. I come home in December 2004. Not before. Vote if you want to.',
            'It’s quiet on the line for a while.',
            { do: { m: { honor: 3, hFritz: 2, hLinder: 2, hMuller: 1, hBeowulf: -1 } } },
          ],
          fail: [
            'You start well. Somewhere around “contract” you hear your own voice go up, and Hedwig says “There, there,” and you lose the rest of it.',
            { do: { m: { honor: -2, hBeowulf: 1 } } },
          ],
          then: [motion(HOME)] },
        { text: 'Give Beowulf the knights’ raise. (Treasury −€60k)', req: { meter: 'treasury', gte: 60 }, lockText: 'The treasury can’t cover it.', hint: 'Heinrich withdraws it. No vote. Beowulf up. Schulz down.',
          do: { m: { treasury: -60, hBeowulf: 5, hSchulz: -2 } },
          then: [
            'player: The knights’ nine percent. You asked for it last year. It’s yours from January, and this motion goes away.',
            'heinrich: …Withdrawn.',
            'He doesn’t even wait for the secretary to read it back.',
            'walburga: Oh, for goddesses’ sake.',
          ] },
        { text: 'Let them vote.', hint: 'Beowulf and Geriat for. Fritz, Linder and Müller against.', do: back('against'),
          then: ['player: Vote.', motion(HOME)] },
      ] },
      'Item two is the coal order for the winter. You sign it by fax at one in the morning.',
    ],
  }),
  session('stairs2', 35, {
    title: 'THE STAIRS', sub: 'The committee · Linder’s office, by phone',
    when: at(HEAD, PROG),
    beats: [
      { if: { flag: 'inquiry', eq: 'closed' }, then: [
        'The stairs inquiry has been closed since the committee voted it shut in 2002. Opening it again takes a motion, and now you’re the one who can bring it.',
        'At the Star Exchange Cup a girl in white ran into your sister, right beside you, and put her in the hospital.',
        { if: { flag: 'stairsOath' }, then: ['You swore you’d find out who. You swore it the night it happened.'] },
        'secretary: Anything for the agenda, Head of Estate?',
        { prompt: 'The stairs.', choice: [
          { text: 'Move to reopen it.', hint: 'Asche and Linder for. Beowulf and Geriat against.', do: back('for'),
            then: [
              'player: One item. Mine. To reopen the inquiry into the east stairs.',
              'heinrich: It was closed by a vote of this committee.',
              'player: Then it can be opened by one.',
              motion(REOPEN),
            ] },
          { text: 'Move to reopen it, and give it to Asche.', hint: 'Asche for. Beowulf and Geriat against.', do: back('for'),
            then: [
              'player: One item. Mine. To reopen the inquiry into the east stairs, with House Asche running it, not the guard.',
              'ilse: Then I’ll want everything the guard has.',
              'heinrich: You’ll want.',
              motion({
                ...REOPEN, title: 'To reopen the inquiry into the east stairs, with House Asche running it', for: ['asche'],
                pass: { m: { hAsche: 4, hBeowulf: -5, hGeriat: -2 }, flags: { inquiry: 'asche' } },
                passText: ['The inquiry is open again, and House Asche has it.', 'ilse: The night book from that week, to start with.'],
              }),
            ] },
          { text: 'Leave it shut.', if: { notFlag: 'stairsOath' }, hint: 'No vote.',
            then: ['player: Nothing.', 'secretary: Then item one.'] },
          { text: 'Leave it shut.', if: { flag: 'stairsOath' }, hint: 'No vote. Self-worth down.', do: { m: { worth: -3 } },
            then: ['player: Nothing.', 'You swore. The secretary reads item one, and you don’t hear a word of it.'] },
        ] },
      ], else: [
        'House Beowulf wants the stairs inquiry closed again, and this time you’re in the chair.',
        { if: { seen: 'konig.session.stairs' },
          then: ['The committee voted to keep it open in 2002. It’s been open ever since, and found nothing.'],
          else: ['The inquiry into your sister’s fall has been open since the night it happened. The guard ran it. It found nothing.'] },
        'heinrich: It’s been open long enough. The guard found nothing, and the doctors found a fall. The girl’s in Japan. Close it, and let the squires stop whispering.',
        'At the Star Exchange Cup a girl in white ran into your sister, right beside you, and put her in the hospital. You don’t bring it up. Heinrich does.',
        'heinrich: And before anybody says it. Different country, different girl, and the Japanese police have it.',
        'ilse: Have they found her?',
        'heinrich: Not my business.',
        'hedwig: Such an unlucky girl. Some people are just unlucky, dear. It runs in families.',
        { if: { flag: 'stairsOath' }, then: ['You swore you’d find out who. You swore it the night it happened.'] },
        { prompt: 'Close the inquiry?', choice: [
          { text: 'Keep it open.', hint: 'Beowulf and Geriat for. Asche against.', do: back('against'),
            then: ['player: It stays open.', 'heinrich: On what grounds?', 'player: She’s my sister. Vote.', motion(CLOSE)] },
          { text: 'Keep it open, and take it off the guard.', hint: 'Beowulf and Geriat for. Asche against. If it falls, Asche runs the inquiry.', do: back('against'),
            then: [
              'player: Vote. If it falls, the guard is off it, and House Asche runs it from today. Ilse, you said the report doesn’t say how she fell. Find out how.',
              'ilse: Then I’ll want everything the guard has. The night book from that week, to start with.',
              'heinrich: You’ll want.',
              motion({
                ...CLOSE,
                fail: { m: { hBeowulf: -5, hGeriat: -2, hAsche: 3 }, flags: { inquiry: 'asche' } },
                failText: ['The inquiry stays open, and House Asche has it.', 'Heinrich doesn’t answer. The secretary goes on to the next item without waiting for him.'],
              }),
            ] },
          { text: 'Close it.', if: { notFlag: 'stairsOath' }, hint: 'Beowulf and Geriat for. Asche against.', do: back('for'),
            then: [
              'player: Close it. Vote.',
              motion({ ...CLOSE, passText: ['heinrich: Good.', 'You hang up before the next item. Linder finds you twenty minutes later, still sitting at his desk with the receiver in your hand.'] }),
            ] },
          { text: 'Close it.', if: { flag: 'stairsOath' }, hint: 'Beowulf and Geriat for. Asche against. Self-worth down, Pressure up.', do: back('for', { m: { worth: -5, pressure: 4 } }),
            then: [
              'player: Close it. Vote.',
              motion({ ...CLOSE, passText: ['heinrich: Good.', 'You swore. You hang up before the next item, and Linder finds you twenty minutes later, still at his desk with the receiver in your hand.'] }),
            ] },
        ] },
      ] },
    ],
  }),
  session('annex2', 35, {
    title: 'THE ANNEX', sub: 'The committee · Linder’s office, by phone',
    when: at(HEAD, PROG, { notFlag: 'schoolExposed' }),
    beats: [
      'House Beowulf’s budget is on the table, and you’re in the chair for it.',
      { if: { seen: 'konig.session.annex' },
        then: ['The fax is twenty-one pages. Line fourteen is the annex again. Last time it was €210,000. This time it’s €260,000.'],
        else: ['The fax is twenty-one pages. Line fourteen says “the annex,” €260,000, and nothing else.'] },
      'heinrich: Fifty thousand more for the annex. More girls this year. Food, coal, boots. It’s all on page nine.',
      'ilse: Page nine says “food, coal, boots” and a total. It doesn’t say how many girls.',
      'heinrich: Enough girls.',
      { if: { flag: 'zRoute', eq: 'leash' }, then: [
        'You know what the annex is now. It’s the school Zange came from.',
        { prompt: 'Line fourteen.', choice: [
          { text: 'Raise it. (Treasury −€80k)', req: { meter: 'treasury', gte: 80 }, lockText: 'The treasury can’t cover it.', hint: 'Beowulf and Geriat for. Asche against. Beowulf up. Self-worth down.', do: back('for', { m: { treasury: -80, hBeowulf: 4, worth: -3 } }),
            then: [
              'player: Make it three hundred and forty. The difference comes out of the treasury, not your budget.',
              'The line goes quiet. Then Heinrich laughs, once. You’ve never heard him laugh.',
              'heinrich: Your mother never would have.',
              'player: My mother isn’t Head.',
            ] },
          { text: 'Back it.', hint: 'Beowulf and Geriat for. Asche against. Self-worth down.', do: back('for', { m: { worth: -2 } }),
            then: ['player: For. Vote.', 'You feel sick saying it.'] },
          { text: 'Vote it down.', hint: 'Beowulf and Geriat for. Asche against.', do: back('against', { m: { hBeowulf: -2 } }),
            then: [
              'player: Against. Hold it at the old number.',
              'heinrich: You keep one of our girls on a leash, Head of Estate, and you’re cutting the place she came from?',
              'player: Yes.',
              'heinrich: …Noted.',
            ] },
        ] },
      ], else: [{ if: { flag: 'zRoute', eq: 'rehab' }, then: [
        'You know what the annex is now. It’s the school Zange came from. You’re still finding out who sent her, and Heinrich can’t know that you know.',
        { prompt: 'Line fourteen.', choice: [
          { text: 'Back it, and keep your voice flat.', hint: 'Beowulf and Geriat for. Asche against. Self-worth down.', do: back('for', { m: { worth: -2 } }),
            then: ['player: For. Vote.', 'You have to say it calmly, so you do, with both hands flat on Linder’s desk so they won’t shake.'] },
          { text: 'Ask how many girls.', hint: 'Beowulf and Geriat for. Asche against. Beowulf a little down.', do: back('for', { m: { hBeowulf: -1 } }),
            then: ['player: How many girls, Heinrich?', 'heinrich: Why?', 'player: Page nine doesn’t say.', 'heinrich: Twenty-something. It changes every year. Why?', 'player: No reason. For. Vote.'] },
          { text: 'Vote it down. Say it’s the money.', hint: 'Beowulf and Geriat for. Asche against.', do: back('against'),
            then: ['player: Against. The treasury can’t carry fifty thousand more this year, for anybody.', 'heinrich: For anybody.', 'player: Anybody.'] },
        ] },
      ], else: [
        { prompt: 'Line fourteen.', choice: [
          { text: 'Back it.', hint: 'Beowulf and Geriat for. Asche against.', do: back('for'),
            then: ['player: For. Vote.', 'heinrich: Good.'] },
          { text: 'Hold it at the old number.', hint: 'Beowulf and Geriat for. Asche against.', do: back('against'),
            then: ['player: Two hundred and ten, like before. If you want more, show me how many girls.', 'heinrich: I’ll show you when you’re home.'] },
          { text: 'Not without its books.', hint: 'Beowulf and Geriat for. Asche against. Asche a little up.', do: back('against', { m: { hAsche: 1 } }),
            then: ['player: I want the annex’s books on my desk in Bavaria, for when I get home. Until then I’m against.', 'heinrich: They’ll be there.', 'He sounds bored saying it.'] },
        ] },
      ] }] },
      motion(ANNEX2),
    ],
  }),
  session('cook', 35, {
    title: 'THE KITCHEN GIRL', sub: 'The committee · Thursday',
    when: at(HEAD),
    beats: [
      'Walburga Schulz wants a knight punished.',
      'secretary: Item one, added this morning. Motion by House Schulz: that a knight be disciplined for striking a member of the kitchen staff.',
      'walburga: Tuesday’s breakfast was ten minutes late. One of the old knights walked into my kitchen and slapped the girl on the bread, in front of everyone. She’s sixteen. My own daughter’s a knight, and she would never in her life.',
      'heinrich: The knights are the guard’s business. I’ve spoken to him.',
      'walburga: And said what?',
      'heinrich: That breakfast was late.',
      'walburga: Goddesses, Heinrich!',
      'margarethe: If the girl’s family talks to anyone, it’s a story by Saturday. A knight of Königsstätten hits a kitchen girl. I’d really rather it wasn’t.',
      'hedwig: When I was young the staff knew their place, and nobody needed to slap anybody.',
      'walburga: When you were young, Hedwig, the staff weren’t allowed to sit down.',
      { prompt: 'It’s your call.', choice: [
        { text: 'Back it.', hint: 'Schulz and Fritz for. Beowulf and Geriat against.', do: back('for'),
          then: [
            'player: For. A month off the track, and a month of his wages to the girl.',
            'heinrich: You’re docking a knight for a kitchen girl.',
            'player: I’m docking him for hitting someone who can’t hit back. Vote.',
            motion(COOK),
          ] },
        { text: 'Leave it to the guard.', hint: 'Schulz and Fritz for. Beowulf and Geriat against.', do: back('against'),
          then: [
            'player: Heinrich’s spoken to him. The guard handles the knights. Against.',
            'walburga: Then the guard can make its own breakfast.',
            motion(COOK),
          ] },
        { text: 'Amend it: he apologizes to her.', hint: 'Your motion. Schulz and Fritz for. Beowulf against. Honor up if it carries.', do: back('for'),
          then: [
            'player: I’m changing the motion. He apologizes to her. In the kitchen, at breakfast, in front of the same people who saw it. Then it’s done.',
            'heinrich: A knight. Apologizing to the bread girl.',
            'player: Yes. Vote.',
            motion(APOLOGY),
          ] },
      ] },
    ],
  }),
  session('register', 35, {
    title: 'THE REGISTER', sub: 'The committee · Thursday',
    when: at(HEAD, { calYear: { gte: 2004 } }),
    beats: [
      'Every Thursday the secretary asks if the Head has anything for the agenda, and every Thursday you say no.',
      'This Thursday you could put your sister’s name on it.',
      'The house register is the big book of every squire the house has ever sworn. Your grandmother keeps it on a lectern in her study. Lüft’s name is in it, with a red line through it, ruled dead straight, and the section of the codex written in the margin.',
      'secretary: Anything for the agenda, Head of Estate?',
      { prompt: 'Anything for the agenda?', choice: [
        { text: 'Lüft’s name.', hint: 'Your motion: to write her back into the register.',
          then: [
            'player: One item. Mine.',
            'secretary: Item one. Motion by the Head of Estate: that Eureka Lüft be written into the house register again.',
            'hedwig: Oh, my dear.',
            'hedwig: The codex released her. That isn’t an opinion, it’s in the book. And her blood is what it is. Her mother was nobody, from somewhere on the Japanese coast, and we all know it, and nobody says it, because we’re polite. Writing her name in again won’t change her mother.',
            'heinrich: No.',
            LH('She was a good squire. Moka tells me she’s a better runner now. I’ll vote with the Head.',
              'House Linder supports the motion. I held out a finger for her in the yard when she was learning to walk. I owe her a great deal more than that. That is all.'),
            'walburga: She stole bread rolls from my kitchen for six years and said sorry every single time. I’m for it.',
            'margarethe: The Japanese papers already call her the Duchess. If we write her back in now, ours will say we did it because she started winning. Is that what we want them to say?',
            'player: I don’t care what they say.',
            'margarethe: I know you don’t. That’s why I have to.',
            'ilse: The release was legal. A readmission would be legal too. Nothing in the codex forbids it. I checked last night.',
            'ottokar: Permit me, the register’s copy is printed in January, so any change now would go into the–',
            'player: The register is handwritten, Ottokar.',
            'ottokar: The copy is printed.',
            'konrad: It’s a sacrifice, isn’t it? You give up Geriat to open the… sorry. Sorry. For.',
            { prompt: 'Put it to the vote?', choice: [
              { text: 'Put it to the vote.', hint: 'Linder, Schulz and Müller for. Geriat, Beowulf and Fritz against.', do: back('for'),
                then: ['player: Vote.', motion(REGISTER)] },
              { text: 'Withdraw it.', hint: 'No vote. Geriat up. Self-worth down.', do: { m: { hGeriat: 2, worth: -2 } },
                then: ['player: Withdrawn.', 'hedwig: Thank you, dear. That’s very wise.', 'You can’t stand being called wise. You get through item two without saying anything else.'] },
            ] },
          ] },
        { text: 'No.', hint: 'No change.',
          then: ['player: No.', 'secretary: Then item one.'] },
      ] },
    ],
  }),
  session('classes', 35, {
    title: 'THE CLASSES', sub: 'The committee · Linder’s office, by phone',
    when: at(HEAD, PROG),
    beats: [
      'House Müller and House Asche want the same two hours of the squires’ week.',
      'secretary: Item two. Motion by House Müller: two more hours of codex a week, out of the squires’ mathematics and English.',
      'konrad: The Gaze, the Pace, the Form, drilled, every squire. Picture the week as a clock face, and the codex is only a sliver of it now, a thin sliver, from about here to–',
      'ilse: She can’t see your clock, Konrad. She’s on the phone.',
      'ilse: Those two hours are mathematics and English. Eleven squires failed mathematics last term. Four can’t read an English timetable, and they’ll be racing in England in five years.',
      'konrad: They won’t race in England if they can’t run the Pace!',
      'ilse: They won’t get to England if they can’t read the timetable.',
      'ottokar: Permit me, that’s true. I’ve seen it happen.',
      'heinrich: Codex.',
      'walburga: Whatever you pick, my people want the timetable a week before term. Not the night before. A week.',
      { prompt: 'Who gets the two hours?', choice: [
        { text: 'Back Müller.', hint: 'Müller, Beowulf and Geriat for. Asche and Auzmuerzer against.', do: back('for'),
          then: ['player: The codex. They can learn English on the plane.', 'konrad: Yes! Thank you! I’ll send the new drills tomorrow, I’ve already drawn them–', motion(CODEX)] },
        { text: 'Back Asche.', hint: 'Müller, Beowulf and Geriat for. Asche and Auzmuerzer against.', do: back('against'),
          then: ['player: Against. School. A runner who can’t read a timetable is a runner Ottokar has to go and fetch.', 'ottokar: Thank you!', motion(CODEX)] },
        { text: 'Move for chess instead.', hint: 'Your motion. Asche for. Beowulf against.', do: back('for'),
          then: [
            'player: I’m putting my own motion. Chess. Both hours. It’s mathematics and it’s the codex. The Gaze is chess. The Pace is chess. Ask anyone who’s played me.',
            'heinrich: Chess.',
            'konrad: She’s… actually, she isn’t wrong, if you draw the–',
            motion(CHESS),
          ] },
      ] },
      'The timetable goes out a week before term.',
    ],
  }),
  routine('phone', {
    title: 'THE COMMITTEE', sub: 'Thursday · Linder’s office, by phone',
    when: at(HEAD, PROG),
    beats: [
      'Thursday’s session is a short one. You chair it from Linder’s desk with the agenda on your knee.',
      { random: [
        [
          'secretary: Item two. The boiler in the staff wing failed again on Monday. Motion by House Schulz to replace it.',
          'walburga: My people showered cold all week.',
          'konrad: Thirty thousand. That’s a year of tapes.',
          'ottokar: A new boiler is, permit me, nine weeks from order to fitting.',
          'walburga: Then order it this morning.',
          { prompt: 'The boiler?', choice: [
            { text: 'Back it.', hint: 'Schulz for. Müller against. If it carries: Treasury −€30k.', do: back('for'),
              then: ['player: For. Order it today.'] },
            { text: 'Repair it again.', hint: 'Schulz for. Müller against.', do: back('against'),
              then: ['player: Against. Repair it. One more year.'] },
          ] },
          motion({
            id: 'phone.boiler', title: 'A new boiler for the staff wing',
            by: 'schulz', against: ['muller'],
            pass: { m: { treasury: -30, hSchulz: 3, hMuller: -1 } }, fail: { m: { hSchulz: -2, hMuller: 1 } },
            passText: ['walburga: Thank you.'],
            failText: ['walburga: Cold showers, then. Another year of them.'],
          }),
        ],
        [
          'secretary: Item three. New radios for the guard. Motion by House Beowulf.',
          'heinrich: Ours are from 1989. Half of them don’t reach the gate.',
          'margarethe: And a guard that can’t call its own gate is a story I’d rather not read.',
          { prompt: 'The radios?', choice: [
            { text: 'Back it.', hint: 'Beowulf and Fritz for. If it carries: Treasury −€40k.', do: back('for'),
              then: ['player: For. Buy them.'] },
            { text: 'Next year.', hint: 'Beowulf and Fritz for.', do: back('against'),
              then: ['player: Against. Next year. Shout louder.', 'heinrich: Very funny, Head of Estate.'] },
          ] },
          motion({
            id: 'phone.radios', title: 'New radios for the guard',
            by: 'beowulf', for: ['fritz'],
            pass: { m: { treasury: -40, hBeowulf: 3, hFritz: 1 } }, fail: { m: { hBeowulf: -2 } },
            passText: ['heinrich: Good.'],
            failText: ['Heinrich writes something down.'],
          }),
        ],
        [
          'secretary: Item four. Damp in the archive. Motion by House Geriat for new shelving and a dehumidifier.',
          'hedwig: The old codex has spots on it, dear. Spots.',
          'ilse: Mold.',
          'hedwig: Spots.',
          'ottokar: Twenty-five thousand, permit me, for a room only Hedwig goes into.',
          { prompt: 'The archive?', choice: [
            { text: 'Back it.', hint: 'Geriat and Asche for. Auzmuerzer against. If it carries: Treasury −€25k.', do: back('for'),
              then: ['player: For. Nobody touches the codex until it’s dry.'] },
            { text: 'Open a window.', hint: 'Geriat and Asche for. Auzmuerzer against.', do: back('against'),
              then: ['player: Against. Open a window.', 'hedwig: In the archive. A window.'] },
          ] },
          motion({
            id: 'phone.archive', title: 'New shelving and a dehumidifier for the archive',
            by: 'geriat', for: ['asche'], against: ['auzmuerzer'],
            pass: { m: { treasury: -25, hGeriat: 3, hAsche: 1, hAuz: -1 } }, fail: { m: { hGeriat: -2, hAuz: 1 } },
            passText: ['hedwig: Thank you, dear.'],
            failText: ['hedwig: Spots, then.'],
          }),
        ],
        [
          'secretary: Item two. House Auzmuerzer asks for a new minibus for the travel team.',
          'ottokar: Ours has done four hundred thousand kilometers. It has a noise.',
          'heinrich: Everything you own has a noise.',
          { prompt: 'The minibus?', choice: [
            { text: 'Back it.', hint: 'Auzmuerzer for. Beowulf against. If it carries: Treasury −€35k.', do: back('for'),
              then: ['player: For. Buy it.'] },
            { text: 'Keep the old one.', hint: 'Auzmuerzer for. Beowulf against.', do: back('against'),
              then: ['player: Against. Get the noise fixed.'] },
          ] },
          motion({
            id: 'phone.minibus', title: 'A new minibus for the travel team',
            by: 'auzmuerzer', against: ['beowulf'],
            pass: { m: { treasury: -35, hAuz: 3, hBeowulf: -1 } }, fail: { m: { hAuz: -2 } },
            passText: ['ottokar: Thank you! I have three brochures. I’ll fax all three.'],
            failText: ['The old minibus goes on making its noise.'],
          }),
        ],
      ] },
    ],
  }),
];

// ── sessions at home: she chairs at the long table ──
const DOOR = {
  id: 'door', title: 'Two knights on the Head’s corridor at night',
  by: 'beowulf', for: ['geriat'], against: ['schulz'],
  pass: { m: { hBeowulf: 3, hGeriat: 1, hSchulz: -1 } },
  fail: { m: { hBeowulf: -3, hSchulz: 1 } },
  passText: ['From tonight two knights stand at the end of your corridor.'],
  failText: ['No knights. You lock your own door.'],
};
const LEVY = {
  id: 'levy', title: 'A tenth of every house’s budget into the war fund, monthly, until it’s over',
  by: 'beowulf', for: ['geriat'], against: ['schulz', 'asche'],
  pass: { m: { treasury: 120, hBeowulf: 4, hGeriat: 1, hSchulz: -4, hAsche: -3 } },
  fail: { m: { hBeowulf: -4, hGeriat: -1, hSchulz: 2, hAsche: 2 } },
  passText: ['walburga: I’ll tell my people. They’ll ask me why, and I’ll tell them it was this table.'],
  failText: ['heinrich: Tell that to the French.'],
};
// The new year's budgets are the Head's own motion; each way she cuts them is a different one.
const budget = (title, f, a, pass) => motion({
  id: 'budget', title: `The new year’s budgets, ${title}`, for: f, against: a, pass,
  fail: { m: EACH(-1) },
  failText: ['The budgets fall. Every house runs on last year’s numbers until the committee tries again in March, and every house lets you know about it.'],
});
const TV = {
  id: 'tv', title: 'That the French channel gets the European rights to the Krönungsrennen',
  by: 'fritz', against: ['geriat', 'auzmuerzer'],
  pass: { m: { treasury: 90, hFritz: 4, hGeriat: -4, hAuz: -1 } },
  passText: ['margarethe: Lovely.', 'hedwig: I’ll sit with my back to the vans.'],
  fail: { m: { treasury: 30, hGeriat: 3, hFritz: -3 } },
  failText: ['The French don’t get it, so the German channel does.', 'hedwig: Thank you, dear.'],
};
const QUESTION = {
  id: 'nightbook', title: 'That every knight on the guard that winter answer to the committee, one at a time',
  for: ['asche', 'linder'], against: ['beowulf', 'geriat'],
  pass: { m: { hBeowulf: -5, hGeriat: -2, hAsche: 2, hLinder: 1 } },
  fail: { m: { hBeowulf: 2, hAsche: -1 } },
  passText: ['It takes a month. Every knight remembers a quiet night, and nobody remembers going for coffee.'],
  failText: ['heinrich: The guard answers to House Beowulf.', 'He takes the book back down the table himself.'],
};
const ANNEX3 = {
  id: 'annex3', title: 'A new roof for the annex, and twenty more beds',
  by: 'beowulf', for: ['geriat'], against: ['asche'],
  pass: { m: { treasury: -120, hBeowulf: 5, hGeriat: 1, hAsche: -1 } },
  fail: { m: { hBeowulf: -5, hGeriat: -1 } },
  passText: ['The annex gets its roof and its beds.'],
  failText: ['No roof.'],
};
const SOLES = {
  id: 'soles', title: 'Rubber soles for squires under twelve, until their twelfth birthday',
  by: 'asche', for: ['schulz'], against: ['geriat', 'beowulf', 'muller'],
  pass: { m: { hAsche: 4, hSchulz: 2, hGeriat: -4, hBeowulf: -2, hMuller: -2 } },
  fail: { m: { hAsche: -3, hSchulz: -2, hGeriat: 2, hBeowulf: 1 } },
  passText: ['After the session Hedwig has the codex brought up to your study so you can write the amendment in yourself, in ink, and she stands there and watches you do it.'],
  failText: ['The steel stays. Ilse writes the vote into her report for next year.'],
};
const INDOORS = {
  id: 'soles.indoors', title: 'Rubber soles indoors for squires under twelve, and steel on the track and in the yard',
  for: ['asche', 'schulz'], against: ['geriat'],
  pass: { m: { hAsche: 2, hSchulz: 1, hGeriat: -2 } },
  fail: { m: { hAsche: -1, hSchulz: -1 } },
  passText: ['Rubber on the stairs and in the dormitories, from the spring.'],
  failText: ['The steel stays, indoors and out.'],
};

const TABLE_SESSIONS = [
  session('table', 36, {
    title: 'THE LONG TABLE', sub: 'The committee · the long room',
    when: at(HEAD, POST),
    beats: [
      'Your first session in person.',
      'The long room is on the first floor, over the yard. One oak table runs down the middle of it, four chairs down each side and one at the end. The one at the end was your mother’s. You’ve been a voice on a speakerphone in front of it since the summer of 2003.',
      'The heads stand when you come in, all eight, even Hedwig, who takes a while about it. Then they sit, and look at you, and wait.',
      'secretary: Item one. House Schulz asks about the Head’s household.',
      'walburga: Your mother had a cook, two maids, and a man for the boots. They’re all still on my books, and they want to know if they’ve got a job. Four people.',
      'player: I don’t need a cook. I roast my own coffee.',
      'walburga: Coffee isn’t dinner, girl.',
      'player: …Head of Estate.',
      'walburga: Coffee isn’t dinner, Head of Estate.',
      { prompt: 'Your mother’s household?', choice: [
        { text: 'Keep all four.', hint: 'Schulz up. Treasury down.', do: { m: { hSchulz: 4, treasury: -20 } },
          then: ['player: Keep them. All four. Nobody touches the coffee.', 'walburga: Nobody wants to touch your coffee.'] },
        { text: 'Keep the cook. Let the others go.', hint: 'Schulz down. Treasury up.', do: { m: { hSchulz: -3, treasury: 10 } },
          then: ['player: The cook stays. I can make my own bed. I’ve made it since I was four.', 'walburga: That’s three of my people out of work, then. I’ll tell them myself.'] },
        { text: 'Find them other jobs in the house.', hint: 'Schulz a little up.', do: { m: { hSchulz: 2 } },
          then: ['player: I don’t want a household. Find them places in the kitchens and the boot room, at the same pay.', 'walburga: …That’s fair. That’s actually fair.'] },
      ] },
      'secretary: Item two. Motion by House Beowulf: the guard on the Head’s corridor.',
      'heinrich: Two knights on your corridor every night. Your mother had them. So did your grandmother.',
      'walburga: My girls bring the coal up that corridor at five in the morning. They don’t like walking past knights in the dark.',
      'player: I sleep with a fan on. I won’t even hear them.',
      'heinrich: That’s the idea.',
      { prompt: 'The guard on your door?', choice: [
        { text: 'Fine. At the end of the corridor.', hint: 'Beowulf and Geriat for. Schulz against.', do: back('for'),
          then: ['player: Fine. At the end of the corridor, not at my door. I don’t want steel soles on the landing outside my room at night.', 'heinrich: …At the end of the corridor.'] },
        { text: 'No guard.', hint: 'Beowulf and Geriat for. Schulz against.', do: back('against'),
          then: ['player: No. I lock my own door.', 'heinrich: Your mother–', 'player: My mother’s dead, and I lock my own door. Vote.'] },
      ] },
      motion(DOOR),
      'The session runs for two more hours. You don’t sit back in the chair once.',
    ],
  }),
  session('levy', 35, {
    title: 'THE LEVY', sub: 'The committee · at war',
    when: at(HEAD, { flag: 'warOn' }, { notFlag: 'warEnd' }),
    once: false, cooldown: 8,
    beats: [
      'House Beowulf wants every house to pay for the war.',
      'heinrich: A levy. A tenth of every house’s budget into the war fund, every month, until it’s over. The army is fighting with our name on it. We pay.',
      'walburga: A tenth of the kitchens. In a war. Half my people have sons in the Bundeswehr, Heinrich.',
      'ilse: Two of my doctors were called up last week.',
      'margarethe: If we don’t pay, the German papers will say Königsstätten started it and won’t pay for it. If we do, the French papers will say the same thing, with numbers.',
      'ottokar: I can’t get a single trunk across the Rhine, permit me. Every truck belongs to the army now.',
      'hedwig: Pay, dear. A house that doesn’t pay in wartime is remembered for it.',
      { prompt: 'The levy?', choice: [
        { text: 'Back it.', hint: 'Beowulf and Geriat for. Schulz and Asche against. If it carries: Treasury +€120k.', do: back('for'),
          then: ['player: For. A tenth, monthly.', motion(LEVY)] },
        { text: 'The treasury pays instead. (Treasury −€100k)', req: { meter: 'treasury', gte: 100 }, lockText: 'The treasury can’t cover it.', hint: 'Heinrich withdraws it. No vote. Beowulf up. Front toward Germany.', do: { m: { treasury: -100, hBeowulf: 3, front: 2 } },
          then: ['player: No levy. The treasury pays this month, and the houses keep their budgets.', 'heinrich: This month.', 'player: This month.', 'He withdraws the motion.'] },
        { text: 'Vote it down.', hint: 'Beowulf and Geriat for. Schulz and Asche against.', do: back('against'),
          then: ['player: Against. The houses aren’t the army.', motion(LEVY)] },
      ] },
    ],
  }),
  session('budget', 35, {
    title: 'THE BUDGETS', sub: 'The committee · the long room',
    when: at(HEAD, POST, { turn: { lte: 5 } }),
    once: false, cooldown: 20,
    beats: [
      'It’s the new year, and every house wants more money than last year.',
      'secretary: The budgets for {year}. Eight houses. The treasury can cover six of them in full.',
      'The treasury stands at €{m:treasury}k.',
      'heinrich: The guard. Same as last year, plus four percent.',
      'margarethe: The press office. I’ve kept mine flat. I’d like that noticed.',
      LH('The track’s due new rails on the back straight. It’s in the papers I sent.', 'House Linder needs new rails on the back straight. The figures are on page two.'),
      'konrad: More tapes.',
      'ilse: Two teachers and a doctor.',
      'walburga: The staff want a raise. The staff always want a raise. This year they’ve earned it.',
      'ottokar: Permit me, it’s all in the binder, color-coded.',
      'hedwig: The archive asks for very little, dear. As always.',
      'The budgets go to the vote as one motion, and it’s yours to write.',
      { prompt: 'Who gets cut?', choice: [
        { text: 'Beowulf and Fritz.', hint: 'Your motion. Linder, Müller, Asche and Schulz for. Beowulf and Fritz against.', do: back('for'),
          then: [
            'player: Beowulf and Fritz. The big houses can carry it.',
            'heinrich: Noted.',
            'margarethe: I kept mine flat, Zugzwang. Flat!',
            budget('Beowulf and Fritz cut', ['linder', 'muller', 'asche', 'schulz'], ['beowulf', 'fritz'], { m: { hBeowulf: -4, hFritz: -3, hSchulz: 2, hAsche: 1, hMuller: 1, hLinder: 1 } }),
          ] },
        { text: 'Müller and Geriat.', hint: 'Your motion. Beowulf and Schulz for. Müller and Geriat against.', do: back('for'),
          then: [
            'player: Müller and Geriat. Tapes and paper can wait a year.',
            'konrad: The tapes can’t wait! The races don’t stop happening just because–',
            'hedwig: Paper. She calls the archive paper.',
            budget('Müller and Geriat cut', ['beowulf', 'schulz'], ['muller', 'geriat'], { m: { hMuller: -4, hGeriat: -4, hBeowulf: 2, hSchulz: 2 } }),
          ] },
        { text: 'Auzmuerzer and Asche.', hint: 'Your motion. Beowulf, Fritz and Geriat for. Auzmuerzer and Asche against.', do: back('for'),
          then: [
            'player: Auzmuerzer and Asche. Fewer flights. One teacher, not two.',
            'ottokar: Permit me, fewer flights isn’t a plan, it’s a–',
            'ilse: Fine. One teacher.',
            budget('Auzmuerzer and Asche cut', ['beowulf', 'fritz', 'geriat'], ['auzmuerzer', 'asche'], { m: { hAuz: -4, hAsche: -4, hBeowulf: 1, hFritz: 1, hGeriat: 1 } }),
          ] },
        { text: 'Nobody. (Treasury −€120k)', req: { meter: 'treasury', gte: 120 }, lockText: 'The treasury can’t cover it.', hint: 'Your motion. Every house for. If it carries: Treasury −€120k.', do: back('for'),
          then: [
            'player: Nobody. The treasury covers it.',
            'margarethe: Well. What a nice January.',
            budget('in full, from the treasury', ALL8, [], { m: { treasury: -120, ...EACH(1) } }),
          ] },
        { text: 'Everyone, a little.', hint: 'Your motion. No house for or against by nature. If it carries: Treasury +€40k.', do: back('for'),
          then: [
            'player: Everyone gets ninety-five percent of what they asked for. Everyone.',
            'walburga: That’s fair, at least.',
            'heinrich: It’s fair to nobody.',
            budget('ninety-five percent for every house', [], [], { m: { treasury: 40, ...EACH(-1) } }),
          ] },
      ] },
    ],
  }),
  session('tv', 35, {
    title: 'THE KRÖNUNGSRENNEN', sub: 'The committee · the long room',
    when: at(HEAD, POST, { calYear: 2005 }, { turn: { lte: 15 } }, { notFlag: 'warOn' }),
    beats: [
      'Two channels want the European rights to the Krönungsrennen this September, and House Fritz wants to pick one.',
      'The Krönungsrennen is the house’s own G1, 2,400 meters on the house’s own track, every year since 1966. This year you run it as Head of Estate.',
      'margarethe: A German channel and a French one. The French pay the most, by a long way. The Germans pay the least and want the most. Japan Racing Live is coming either way, by satellite, for Japan. They asked very nicely to bring their own commentators.',
      'secretary: Motion by House Fritz: that the French channel has the rights.',
      'hedwig: A French channel. At the Krönungsrennen.',
      'margarethe: A French channel with a great deal of money, Hedwig.',
      'ottokar: A French crew is three vans and a truck, permit me, and they want the car park from the Wednesday. The Japanese are two people and a satellite dish. I like the Japanese.',
      'walburga: Whoever comes, my people feed them. Just tell me how many.',
      LH('House Linder has no view on the cameras. The track will be ready. That is all.', 'House Linder has no view on the cameras. The track will be ready. That is all.'),
      { prompt: 'The French?', choice: [
        { text: 'Back the French.', hint: 'Fritz for. Geriat and Auzmuerzer against. If it carries: Treasury +€90k.', do: back('for'),
          then: ['player: For. If they want to watch me win at home, they can pay for it.', motion(TV)] },
        { text: 'Vote it down. The Germans have it.', hint: 'Fritz for. Geriat and Auzmuerzer against. If it falls: Treasury +€30k.', do: back('against'),
          then: ['player: Against. It’s a German race.', motion(TV)] },
        { text: 'Vote it down. Only the Japanese.', hint: 'Fritz for. Geriat and Auzmuerzer against. If it falls: Treasury +€20k.', do: back('against'),
          then: [
            'player: Against. No European channel. The Japanese watched me for three years. They can have it to themselves.',
            'ottokar: Two people and a dish!',
            motion({
              ...TV,
              fail: { m: { treasury: 20, hAuz: 2, hGeriat: 1, hFritz: -3 } },
              failText: ['No European channel. Japan Racing Live has the Krönungsrennen to itself, and Margarethe has to tell the French.'],
            }),
          ] },
      ] },
    ],
  }),
  session('nightbook', 35, {
    title: 'THE NIGHT BOOK', sub: 'The committee · the long room',
    when: at(HEAD, POST, OPEN),
    beats: [
      { if: { flag: 'inquiry', eq: 'asche' },
        then: ['Ilse Asche has run the stairs inquiry since it came off the guard. Today she wants the guard’s night book on the table.'],
        else: ['You want the guard’s night book from the week of the stairs, and today you ask for it at the table, where everyone can hear.'] },
      'The guard keeps a night book at the gatehouse. Every round, every night, the time and the place.',
      'heinrich: The night book. That week.',
      'player: That night.',
      'He has it brought up. It’s a ledger with a green cloth cover.',
      'You find the night your sister fell. 22:00, the yard. 22:30, the west stairs. 23:00, the chapel.',
      'The next line is 01:00, the gate.',
      'Nothing between eleven and one, and nothing at 23:52, when you heard her fall.',
      'ilse: The binding’s been opened and sewn up again. Look at the top. The thread doesn’t match.',
      'heinrich: The guard missed a round. It happens. Men get cold, and they go and get coffee. It was a long time ago.',
      'player: Who was on?',
      'heinrich: I’d have to look.',
      'player: You’re looking at the book.',
      'heinrich: The book has times. The rota has names, and the rota from that winter went in the stove with the rest of the old rotas, the way they do every spring.',
      'margarethe: Heinrich, please tell me you didn’t just say “stove” in this room.',
      { prompt: 'The night book.', choice: [
        { text: 'Move that the guard answer for it.', hint: 'Your motion. Asche and Linder for. Beowulf and Geriat against.', do: back('for'),
          then: [
            'player: Then they can answer from memory. I move that every knight on the guard that winter comes into this room, one at a time, until somebody remembers going for coffee.',
            'heinrich: You’ll question my guard.',
            'player: The committee will. I’ll sit here and listen. Vote.',
            motion(QUESTION),
          ] },
        { text: 'Give the book to Asche.', hint: 'No vote. Asche up. Beowulf down.', do: { m: { hAsche: 3, hBeowulf: -4 }, flags: { inquiry: 'asche' } },
          then: ['player: The book stays with Ilse. All of it.', 'ilse: Thank you. I’ll have a bookbinder look at the thread.', 'heinrich: A bookbinder.', 'ilse: Yes, Heinrich. For the thread.'] },
        { text: 'Let it go.', if: { notFlag: 'stairsOath' }, hint: 'No vote. Beowulf up.', do: { m: { hBeowulf: 2 } },
          then: ['You close the book and slide it back down the table to him.', 'player: Next item.'] },
        { text: 'Let it go.', if: { flag: 'stairsOath' }, hint: 'No vote. Beowulf up. Self-worth down.', do: { m: { hBeowulf: 2, worth: -3 } },
          then: ['You swore. You close the book and slide it back down the table to him anyway.', 'player: Next item.'] },
      ] },
    ],
  }),
  session('annex3', 35, {
    title: 'THE ANNEX', sub: 'The committee · the long room',
    when: at(HEAD, POST, { notFlag: 'schoolExposed' }),
    beats: [
      'House Beowulf wants a new roof for the annex, and twenty more beds.',
      'The annex is a line on Beowulf’s budget every year. A school for girls with nobody, Heinrich says, that the guard feeds and trains.',
      { if: KNOWS,
        then: ['You know what it really is. From the window of the long room you can see its roof, behind the Institute, past the chapel.'],
        else: ['You’ve never seen it. Heinrich says it’s on Beowulf land, past the chapel, and that’s all he’s ever said.'] },
      'heinrich: The roof leaks over the dormitory, and we’re turning girls away. A roof and twenty beds. €120,000 from the treasury, once, and you won’t hear about it again.',
      'hedwig: Such quiet, good work, the annex.',
      'walburga: My people fix every roof in the Institute. Nobody’s ever asked us to fix that one.',
      'heinrich: My people fix my roofs.',
      'ilse: How many girls, Heinrich?',
      'heinrich: More than there are beds. That’s why it’s on the agenda.',
      { if: { flag: 'zRoute', eq: 'leash' }, then: [
        { prompt: 'The annex.', choice: [
          { text: 'Back it.', hint: 'Beowulf and Geriat for. Asche against. If it carries: Treasury −€120k. Self-worth down.', do: back('for', { m: { worth: -3 } }),
            then: ['player: For. Vote.', motion(ANNEX3), 'Walburga looks at the table the whole time.'] },
          { text: 'Vote it down.', hint: 'Beowulf and Geriat for. Asche against.', do: back('against'),
            then: ['player: Against. Put buckets out.', 'heinrich: You know what’s under that roof, Head of Estate.', 'player: Yes. Put buckets out.', motion(ANNEX3)] },
        ] },
      ], else: [{ if: { flag: 'zRoute', eq: 'rehab' }, then: [
        { prompt: 'The annex.', choice: [
          { text: 'Back it, and keep your face still.', hint: 'Beowulf and Geriat for. Asche against. If it carries: Treasury −€120k. Self-worth down.', do: back('for', { m: { worth: -3 } }),
            then: ['player: For. Vote.', 'You keep your face still all through the count.', motion(ANNEX3), 'Then you go out to the bathroom and stand at the sink for a while.'] },
          { text: 'Vote it down.', hint: 'Beowulf and Geriat for. Asche against.', do: back('against'),
            then: ['player: Against. Not this year.', 'Heinrich looks at you down the whole length of the table. Then he writes something down.', motion(ANNEX3)] },
        ] },
      ], else: [
        { prompt: 'The annex.', choice: [
          { text: 'Back it.', hint: 'Beowulf and Geriat for. Asche against. If it carries: Treasury −€120k.', do: back('for'),
            then: ['player: For. Vote.', motion(ANNEX3)] },
          { text: 'Not until you’ve seen it.', hint: 'Beowulf and Geriat for. Asche against.', do: back('against'),
            then: [
              'player: Not until I’ve seen it.',
              'heinrich: It’s Beowulf land. You’d need a vote of this committee to set foot on it, and you won’t get one.',
              'player: Then I’m against. Vote.',
              motion(ANNEX3),
            ] },
        ] },
      ] }] },
    ],
  }),
  session('soles', 35, {
    title: 'THE SOLES', sub: 'The committee · the long room',
    when: at(HEAD, POST),
    beats: [
      'House Asche wants soft soles for the youngest squires.',
      'ilse: The doctors’ report for last year. Squires under twelve: fourteen shin splints and six stress fractures, two of them in the same girl. All of it in steel soles on stone stairs. I move that squires under twelve wear rubber soles until their twelfth birthday.',
      'hedwig: The codex gives the weight of a squire’s sole to the gram, Ilse. Article twelve. I copied it out myself when I was nine.',
      'ilse: And how were your shins at nine?',
      'hedwig: Fine, thank you.',
      'heinrich: Soft.',
      'konrad: The steel is half the Pace. It’s the sound. A squire who learns to run quiet has to unlearn it at twelve, and that takes, I’ve worked it out, about two years.',
      'walburga: My girls bandage those shins every night. Every night.',
      'You’ve worn steel since you could walk, and you hate light shoes. You can’t think of a single morning you didn’t want the weight on your feet.',
      'Your sister wore steel too, after the stairs, with her ears ruined, because the codex doesn’t bend. Everyone at this table remembers that, and nobody says it.',
      { prompt: 'Change the codex?', choice: [
        { text: 'Back it.', hint: 'Asche and Schulz for. Geriat, Beowulf and Müller against.', do: back('for'),
          then: [
            'player: Rubber under twelve. They get their steel on their birthday. They’ll want it more.',
            'hedwig: The codex hasn’t changed in my lifetime, dear.',
            'player: Then it’s overdue. Vote.',
            motion(SOLES),
          ] },
        { text: 'Vote it down.', hint: 'Asche and Schulz for. Geriat, Beowulf and Müller against.', do: back('against'),
          then: [
            'player: Steel. I ran on it at six, and so did everyone at this table.',
            'ilse: And there were six stress fractures last year.',
            'player: Then the doctors see them sooner. Vote.',
            motion(SOLES),
          ] },
        { text: 'Move for rubber indoors only.', hint: 'Your motion. Asche and Schulz for. Geriat against.', do: back('for'),
          then: [
            'player: I’m putting my own motion. Steel on the track and in the yard. Rubber on the stairs and in the dormitories. The codex says what they run in. It doesn’t say what they wear to bed.',
            'hedwig: …It doesn’t, strictly.',
            'ilse: That’s most of the stairs. I’ll take it.',
            motion(INDOORS),
          ] },
      ] },
    ],
  }),
  routine('table2', {
    title: 'THE COMMITTEE', sub: 'Thursday · the long room',
    when: at(HEAD, POST),
    beats: [
      'Thursday’s session is a short one. The long room smells of floor polish and Ottokar’s coffee.',
      { random: [
        [
          'secretary: Item three. House Schulz asks for a second washing machine in the laundry.',
          'walburga: The one we have is from 1979. It walks across the floor on the spin cycle.',
          { prompt: 'The laundry?', choice: [
            { text: 'Back it.', hint: 'Schulz for. If it carries: Treasury −€20k.', do: back('for'),
              then: ['player: For. Buy it.'] },
            { text: 'Not this year.', hint: 'Schulz for.', do: back('against'),
              then: ['player: Against. Not this year. Put a brick on it.', 'walburga: There is a brick on it.'] },
          ] },
          motion({
            id: 'table.laundry', title: 'A second washing machine for the laundry',
            by: 'schulz',
            pass: { m: { treasury: -20, hSchulz: 3 } }, fail: { m: { hSchulz: -2 } },
            passText: ['walburga: Thank you.'],
            failText: ['The old machine stays.'],
          }),
        ],
        [
          'secretary: Item two. House Fritz asks the Head to give one interview a month to the German press.',
          'margarethe: One a month, Zugzwang. Twenty minutes. The papers forget you exist if you don’t feed them, and then they make you up.',
          'player: Is this required?',
          'margarethe: It is now on the agenda, so yes.',
          { prompt: 'One interview a month?', choice: [
            { text: 'Back it.', hint: 'Fritz for. If it carries: stress up.', do: back('for'),
              then: ['player: Fine. Twenty minutes. Not one more.'] },
            { text: 'Vote it down.', hint: 'Fritz for.', do: back('against'),
              then: ['player: No.'] },
          ] },
          motion({
            id: 'table.interview', title: 'One interview a month for the Head, to the German press',
            by: 'fritz',
            pass: { m: { hFritz: 4, stress: 4 } }, fail: { m: { hFritz: -3 } },
            passText: ['margarethe: Thank you. The first one’s next Thursday.'],
            failText: ['margarethe: Then they’ll make you up. Don’t complain when they do.'],
          }),
        ],
        [
          'secretary: Item four. House Müller asks for the Head’s race tapes from Japan, all three years, for the codex.',
          'konrad: All of them. Every race. I want to draw you properly.',
          'player: You’ve already drawn me.',
          'konrad: Badly! From the papers!',
          { prompt: 'Your tapes?', choice: [
            { text: 'Back it.', hint: 'Müller for.', do: back('for'),
              then: ['player: Take them. Give them back in order.', 'konrad: In order. Of course. In order.'] },
            { text: 'Vote it down.', hint: 'Müller for.', do: back('against'),
              then: ['player: No. They’re mine.'] },
          ] },
          motion({
            id: 'table.tapes', title: 'The Head’s race tapes from Japan to House Müller, for the codex',
            by: 'muller',
            pass: { m: { hMuller: 3 } }, fail: { m: { hMuller: -2 } },
            passText: ['The tapes go down to House Müller, all three years of them.'],
            failText: ['konrad: But they’re… all right. All right.'],
          }),
        ],
        [
          'secretary: Item two. House Geriat asks that the Head attend chapel on Sundays, as her mother did.',
          'hedwig: Only on Sundays, dear. People notice when the front pew is empty.',
          'ilse: Nobody notices. They’re all asleep.',
          'hedwig: I notice.',
          { prompt: 'Chapel on Sundays?', choice: [
            { text: 'Back it.', hint: 'Geriat for. Asche against. If it carries: energy down.', do: back('for'),
              then: ['player: Fine. Sundays.'] },
            { text: 'Vote it down.', hint: 'Geriat for. Asche against.', do: back('against'),
              then: ['player: I train on Sundays.', 'hedwig: Your mother trained on Sundays too, dear. After chapel.'] },
          ] },
          motion({
            id: 'table.chapel', title: 'The Head in chapel on Sundays',
            by: 'geriat', against: ['asche'],
            pass: { m: { hGeriat: 3, hAsche: -1, energy: -5 } }, fail: { m: { hGeriat: -2 } },
            passText: ['hedwig: Your mother sat on the left.'],
            failText: ['The front pew stays empty.'],
          }),
        ],
      ] },
    ],
  }),
];

// ── sabotage: a house under 25% acts against her ──
const SAB = (id, name, beats) => ({
  id: `konig.house.sabotage.${id}`, trigger: 'turn', once: false, priority: 30, card: false,
  title: name.toUpperCase(), sub: 'Under 25% · acting against you',
  when: { flag: 'sabotage', eq: id },
  beats,
});
const SABOTAGE = [
  SAB('beowulf', 'House Beowulf', [
    { if: POST, then: [
      'Someone goes through your study in the night.',
      'Nothing is missing. Everything has been moved a little: the chess set two squares to the left, the drawers shut that you always leave open, your mother’s pen on the wrong side of the blotter.',
      '<3 You can hear your own heart.',
      'heinrich: My men were where they should be. All night. I asked them.',
      'player: Then who was in my study?',
      'heinrich: Ask the houses that don’t like you. There are a few.',
      { do: { m: { stress: 8, pressure: 3 } } },
    ], else: [
      'House Beowulf has the guard search your room at the Institute, “for the inventory.”',
      'Heinrich reads the inventory out at Thursday’s session, so it goes in the minutes, and the minutes go to every house: a stack of wrestling magazines, a box of brass band records, and a shoebox of letters in your sister’s hand.',
      '<3 Your heart is going hard.',
      'hedwig: Letters, dear. From her.',
      'player: She’s my sister.',
      'hedwig: Of course she is.',
      { do: { m: { honor: -3, stress: 5, hGeriat: -2 } } },
    ] },
  ]),
  SAB('fritz', 'House Fritz', [
    { random: [
      [
        'Monday’s Munich paper has Thursday’s session in it, word for word, including what you said about the knights.',
        'Nine people heard it, counting you and the secretary.',
        '<3 Your heart starts to pound.',
        'margarethe: I’m as shocked as you are, Zugzwang.',
        { do: { m: { honor: -3, stress: 5, hBeowulf: -2 } } },
      ],
      [
        { if: HEAD,
          then: ['A Munich weekly runs two pages on you, with a photo from a bad angle, under the headline THE GIRL IN HER MOTHER’S CHAIR.'],
          else: ['A Munich weekly runs two pages on you, with a photo from a bad angle, under the headline THE HEIRESS WHO WON’T TALK.'] },
        'margarethe: I tried to stop it. I really did.',
        'player: Did you.',
        'margarethe: Mostly.',
        { do: { m: { honor: -2, worth: -2, stress: 3 } } },
      ],
    ] },
  ]),
  SAB('linder', 'House Linder', [
    { if: { flag: 'mokaHead' }, then: [
      'House Linder pulls its trainers off your mornings for a week. Moka comes alone at dawn, with the stopwatch.',
      'linder: My house is unhappy. The other trainers will not come this week. I will.',
      'player: Is that allowed?',
      'linder: I am the head of the house. I allowed it.',
      { do: { m: { stress: 4 }, raceMod: { stats: { speed: 0.99 }, label: 'Half the Linder trainers away' } } },
    ], else: [
      'House Linder calls Moka home for a week, for contract talks.',
      'linder: My father’s orders. I am sorry. I have left you the plan for every day, and my numbers, and the key to the stopwatch drawer.',
      'He’s gone the next morning. You train alone all week, and nobody tells you when it’s wrong.',
      { do: { m: { stress: 6 }, raceMod: { stats: { speed: 0.98 }, label: 'A week without Linder' } } },
    ] },
  ]),
  SAB('muller', 'House Müller', [
    { random: [
      [
        'House Müller’s notes on your next field come in late, and wrong. The pace map is last year’s, and two of the runners on it have retired.',
        'konrad: Did I? Oh dear. Oh dear. I’ll redo them.',
        'The new notes come the day after the race.',
        { do: { m: { stress: 3 }, raceMod: { stats: { speed: 0.98 }, label: 'Müller’s wrong notes' } } },
      ],
      [
        'Konrad Müller sends the committee a paper, thirty pages, titled “On the Predictability of the Front-Runner.” Every diagram in it is you.',
        'It’s accurate. Every house has a copy now, and you don’t trust all eight of them to keep it to themselves.',
        { do: { m: { honor: -2, stress: 4 } } },
      ],
    ] },
  ]),
  SAB('asche', 'House Asche', [
    { random: [
      [
        'Your medical clearance for the season is stuck at House Asche. Ilse says the doctor who signs it is on holiday.',
        'You spend the whole day on the phone and the fax, getting another doctor to sign it.',
        { do: { lose: 'day', m: { stress: 4 } } },
      ],
      [
        'House Asche files a medical report on you with the whole committee: your sleep, your weight, the fan, how often you wake in the night.',
        'All of it is accurate. It’s read out on Thursday, every line.',
        '<3 You can hear your heart the whole time she reads.',
        'ilse: The house has a right to know.',
        { do: { m: { honor: -2, stress: 5 } } },
      ],
    ] },
  ]),
  SAB('schulz', 'House Schulz', [
    { if: POST, then: [
      'House Schulz’s staff go slow.',
      'Breakfast is cold three days running. Your boots don’t get cleaned. The laundry loses your training kit, all of it, and finds it again on Friday.',
      'walburga: My people are tired. They’re doing their best.',
      { do: { m: { energy: -8, stress: 6 } } },
    ], else: [
      'The parcel of green coffee beans the Institute kitchens send you every month doesn’t come.',
      'Neither does your mail from home. It all turns up at once, two weeks late, from House Schulz’s post room.',
      'walburga: The post room’s short-staffed. These things happen.',
      { do: { m: { energy: -5, stress: 5 }, mood: -1 } },
    ] },
  ]),
  SAB('auzmuerzer', 'House Auzmuerzer', [
    { random: [
      [
        'Your trunk doesn’t make it to your next race. House Auzmuerzer sent it to the wrong course.',
        'You’ll run in borrowed boots, a size off, with ordinary soles. They weigh nothing, and you hate it.',
        'ottokar: A clerical error. Permit me to apologize.',
        { do: { m: { stress: 4 }, raceMod: { stats: { stamina: 0.97 }, label: 'Borrowed boots' } } },
      ],
      [
        'House Auzmuerzer can’t find a car for you all week, it says. You pay for taxis yourself.',
        'ottokar: Every car is booked, I’m afraid. Every one.',
        { do: { m: { money: -40000, energy: -5 } } },
      ],
    ] },
  ]),
  SAB('geriat', 'House Geriat', [
    { if: HEAD, then: [
      'House Geriat finds an old rule: a new Head of Estate reads the whole codex aloud to the committee within two years of taking the chair.',
      'Nobody’s done it since your grandmother. Hedwig says she remembers it fondly.',
      'It takes you nine hours, with one break for water. Hedwig follows along in her own copy the whole time, and corrects your pronunciation twice.',
      { do: { lose: 'day', m: { energy: -15, stress: 5 } } },
    ], else: [
      'House Geriat finds an old rule: the heiress writes the committee an account of every race she runs, by hand, in German.',
      'Nobody has asked for one since 1971. Hedwig wants every one from this year by Thursday.',
      'You lose the whole day to it, writing until your hand cramps.',
      { do: { lose: 'day', m: { stress: 4 } } },
    ] },
  ]),
];

// ── a house's first time at 70%+, and first time under 25% ──
const MARK = (id, kind, name, meter, beats) => ({
  id: `konig.house.${kind}.${id}`, trigger: 'turn', group: 'houseMark', priority: 15, card: false,
  title: name.toUpperCase(), sub: kind === 'high' ? 'Pleased · 70%' : 'Hostile · under 25%',
  when: { all: [{ not: { phase: 'pre' } }, kind === 'high' ? { meter, gte: 70 } : { meter, lt: 25 }] },
  beats,
});
const HOSTILE = (name) => `~ ${name} is hostile (under 25%). A hostile house can act against you.`;
const MARKS = [
  MARK('beowulf', 'high', 'House Beowulf', 'hBeowulf', [
    'Heinrich Beowulf calls you. He has never once called you.',
    'heinrich: You win, you don’t whine, and you don’t apologize. The guard likes that. So do I.',
    'player: Thank you.',
    'heinrich: Don’t. Keep winning. If any house tries anything with you, it goes through the guard first.',
    'He hangs up without saying goodbye.',
    '~ House Beowulf is pleased (70%+). The other houses act against you far less often.',
  ]),
  MARK('fritz', 'high', 'House Fritz', 'hFritz', [
    'A parcel comes from House Fritz: every German paper from the last month that mentions you, cut out, with Margarethe’s notes in the margins.',
    'The notes say good, good, fine, good, and once, in red, never wear that again.',
    'margarethe: (on the phone, that night) You’re very easy to write about at the moment, Zugzwang. Let’s keep you that way. I’ve sent a little something for your trouble.',
    '~ House Fritz is pleased (70%+). It sends money every other month: to you before you’re Head, to the treasury after.',
  ]),
  MARK('linder', 'high', 'House Linder', 'hLinder', [
    { if: { flag: 'mokaHead' }, then: [
      'linder: House Linder is pleased with you. I am telling you that as its head.',
      'linder: As your trainer, I would say…',
      'He stops, and checks his stopwatch, which isn’t running.',
      'linder: Acceptable. Again tomorrow.',
    ], else: [
      'Anselm Linder calls, and asks for you, not for his son.',
      'anselm: Moka sends us your numbers every week. I wanted to tell you they’re good. He won’t tell you. He’d never.',
      'player: He says “acceptable.”',
      'anselm: Well. That’s him telling you.',
    ] },
    '~ House Linder is pleased (70%+). Your training gains are higher.',
  ]),
  MARK('muller', 'high', 'House Müller', 'hMuller', [
    'A fat envelope comes from House Müller: forty pages of diagrams, every runner in your next three fields, drawn as arrows.',
    'konrad: (on the phone) You run like the codex! Like the codex drawn by somebody who actually understands it! Do you know how rare that is? I’ve started drawing you.',
    'player: Don’t draw me.',
    'konrad: Too late. Thirty pages.',
    '~ House Müller is pleased (70%+). Its notes on the field help you on race day.',
  ]),
  MARK('asche', 'high', 'House Asche', 'hAsche', [
    'A letter comes from Ilse Asche. It’s one paragraph, typed.',
    '~ “The last six months: no injuries, sleep regular, weight steady, study logs complete. House Asche has no concerns. I. A.”',
    'You read it twice.',
    '~ House Asche is pleased (70%+). You think more clearly on race day.',
  ]),
  MARK('schulz', 'high', 'House Schulz', 'hSchulz', [
    'Walburga Schulz calls.',
    'walburga: My people say you’ve been decent to them. They don’t say that about everyone. I thought you ought to hear it from me.',
    'player: I haven’t done anything.',
    'walburga: You remember their names. That’s the thing, girl. That’s all of it.',
    '~ House Schulz is pleased (70%+). The house runs smoothly around you, and your stress eases a little every turn.',
  ]),
  MARK('auzmuerzer', 'high', 'House Auzmuerzer', 'hAuz', [
    'Ottokar Auzmuerzer sends you a timetable for the next twelve months, every flight and car and trunk, and at the bottom, underlined twice: “All paid by the house.”',
    'ottokar: (on the phone) You won’t lift a finger. Permit me to say, that’s how it should have been from the start.',
    { if: PROG,
      then: ['~ House Auzmuerzer is pleased (70%+). During the Program the house pays for your flights to Europe.'],
      else: ['~ House Auzmuerzer is pleased (70%+).'] },
  ]),
  MARK('geriat', 'high', 'House Geriat', 'hGeriat', [
    { if: POST, then: [
      'Hedwig Geriat asks you down to the archive, and has a chair brought for you.',
      'hedwig: Your blood is very good, dear. I’ve always said so. The archive is yours, every book in it, whenever you like. Your grandmother would be so pleased with you.',
      'You thank her. Your skin crawls the whole way back up the stairs.',
    ], else: [
      'A letter comes from Hedwig Geriat, in fountain pen, three careful pages.',
      '~ “Your blood is very good, dear. I have always said so. The archive is yours, every book in it, whenever you are home. Your grandmother would be so pleased with you. H. G.”',
      'You put it in a drawer, and your skin crawls a little.',
    ] },
    '~ House Geriat is pleased (70%+). The higher Geriat stands, the stronger the house’s ancestors come through in you.',
  ]),
  MARK('beowulf', 'low', 'House Beowulf', 'hBeowulf', [
    { if: HEAD, then: [
      'At Thursday’s session Heinrich Beowulf calls you Fräulein König, twice, and nobody corrects him.',
      'player: Head of Estate.',
      'heinrich: For now.',
    ], else: [
      'Your mother calls after Thursday’s session, which she never does.',
      'spiesskonig: Heinrich is angry with you. Be careful, Zugzwang. And win.',
    ] },
    HOSTILE('House Beowulf'),
  ]),
  MARK('fritz', 'low', 'House Fritz', 'hFritz', [
    'margarethe: (on the phone) I’d hate for the papers to find something about you, Zugzwang. They do look, you know. When I’m not helping them, they look everywhere.',
    'player: Is that a threat?',
    'margarethe: It’s how the papers work. I’m only telling you.',
    HOSTILE('House Fritz'),
  ]),
  MARK('linder', 'low', 'House Linder', 'hLinder', [
    { if: { flag: 'mokaHead' }, then: [
      'linder: My house is unhappy with you. I am still your trainer, and on the track that does not change. Off it, I cannot promise you anything.',
    ], else: [
      'Anselm Linder calls. He sounds tired.',
      'anselm: The house has had complaints about you, and I’m tired of hearing them. I’ve told Moka to keep his head down. He’s still yours on the track.',
    ] },
    HOSTILE('House Linder'),
  ]),
  MARK('muller', 'low', 'House Müller', 'hMuller', [
    'konrad: You don’t run like the codex anymore. You run like somebody with a great deal of talent who doesn’t listen. I’ve stopped drawing you.',
    'player: Good.',
    'konrad: It isn’t good. It isn’t good at all.',
    HOSTILE('House Müller'),
  ]),
  MARK('asche', 'low', 'House Asche', 'hAsche', [
    'A memo from Ilse Asche goes to the whole committee, copied to you: from now on House Asche files your medical reports with the committee, not with you.',
    'player: That’s my file.',
    'ilse: It’s the house’s file. It always was.',
    HOSTILE('House Asche'),
  ]),
  MARK('schulz', 'low', 'House Schulz', 'hSchulz', [
    'walburga: My people are tired of being forgotten, Miss König. I can’t make them work faster for somebody who doesn’t know their names.',
    HOSTILE('House Schulz'),
  ]),
  MARK('auzmuerzer', 'low', 'House Auzmuerzer', 'hAuz', [
    'ottokar: Permit me. I’m afraid I can’t find you a decent hotel near the course for the next few months. Everything is booked. Such a shame.',
    { if: PROG,
      then: ['~ House Auzmuerzer is hostile (under 25%). Bad hotels cost you stamina on race day, it won’t book Europe under 40%, and it can act against you.'],
      else: ['~ House Auzmuerzer is hostile (under 25%). Bad hotels cost you stamina on race day, and it can act against you.'] },
  ]),
  MARK('geriat', 'low', 'House Geriat', 'hGeriat', [
    'hedwig: We’re all so worried about your judgment, dear. Your grandmother never had this kind of trouble. But then, she always knew exactly who she was.',
    'She says it so kindly. You feel sick for the rest of the day.',
    HOSTILE('House Geriat'),
  ]),
];

// ── the drinking, found out ──
const VICE = {
  id: 'konig.house.vice', trigger: 'turn', priority: 50,
  title: 'THE BLOOD TEST', sub: 'House Asche',
  when: { all: [{ not: { phase: 'pre' } }, { meter: 'alcohol', gte: 60 }] },
  beats: [
    { if: PROG,
      then: ['The house doctors test your blood every season. The Tracen clinic draws it, and the numbers go by fax to House Asche in Bavaria.'],
      else: ['The house doctors test your blood every season, in the infirmary at the Institute.'] },
    'Ilse Asche calls you the day the numbers come back.',
    'ilse: Your liver enzymes are three times what they should be. I’ve seen numbers like that before. I know what they mean, and so do you.',
    'player: …',
    'ilse: The report goes to the committee on Thursday. That’s the rule, and I don’t break it for anybody. I’m telling you first because you should hear it from me, and not from Heinrich.',
    '--',
    'Thursday.',
    'heinrich: A drunk.',
    'walburga: We asked for one thing. A sober Head. That’s all my people ever asked for.',
    'hedwig: Your grandmother never touched a drop, dear. Not once.',
    'margarethe: It isn’t in the papers. It won’t be, if I can help it. I can’t help it forever.',
    LH('Moka didn’t know. I asked him. He didn’t know.', 'I did not know. I should have.'),
    { if: PRE, then: [
      'spiesskonig: That’s enough. All of you.',
      'Your mother calls you that night, after the session.',
      'spiesskonig: I’m not angry. I’m frightened, Zugzwang. Stop. Call me every night this week at nine, my time.',
    ] },
    { do: { m: { honor: -15, hSchulz: -10, hBeowulf: -8, hFritz: -8, hGeriat: -8, hAsche: -5, hLinder: -4, hMuller: -3, hAuz: -3, stress: 10, worth: -3 }, flags: { viceFound: true } } },
    { prompt: 'What do you say?', choice: [
      { text: 'Say it stops.', hint: 'Honor and Schulz a little back.', do: { m: { honor: 3, hSchulz: 2 } },
        then: ['player: It stops. From today.', 'walburga: We’ll see.'] },
      { text: 'Deny it.', hint: 'Honor down. Asche down.', do: { m: { honor: -4, hAsche: -5 } },
        then: ['player: The numbers are wrong.', 'ilse: I ran them twice.'] },
      { text: 'Say nothing.', hint: 'No change.',
        then: ['You don’t say anything. You sit there and let them say all of it.'] },
    ] },
  ],
};

// ── the vote of no confidence ──
// A house votes with her at 45% or more. Five against and she's no longer Head (voteLost).
const FOR_AT = 45;
const againstHer = (game) => HOUSES.filter((h) => hv(game, h) < FOR_AT);
const CALLS = {
  beowulf: 'heinrich: Thursday. A vote of no confidence. You know why.',
  fritz: 'margarethe: I’m so sorry, Zugzwang. I’ve called a vote for Thursday. Better me than somebody who means it.',
  muller: 'konrad: I’ve called a vote. Thursday. I drew it out every way I could, and every way, the house has to ask the question. I’m sorry.',
  asche: 'ilse: I’ve called a vote for Thursday. The approval rating is three or under. Somebody has to call it, and I’m somebody.',
  schulz: 'walburga: Thursday. A vote. My people asked me to call it, so I called it.',
  auzmuerzer: 'ottokar: Permit me. I’ve called a vote for Thursday at ten. The agenda’s been sent. I’m sorry.',
  geriat: 'hedwig: I’ve asked for a vote on Thursday, dear. It’s only proper. Somebody has to.',
  anselm: 'anselm: I’ve called a vote. Thursday. The house asked me to, and I’m sorry.',
  linder: 'linder: House Linder has called a vote for Thursday. My house asked it of me. I could not refuse.',
};
const ROLL = {
  beowulf: ['heinrich: For. Don’t make me regret it.', 'heinrich: Against.'],
  fritz: ['margarethe: For. Obviously.', 'margarethe: Against. I’m sorry, Zugzwang. I really am.'],
  muller: ['konrad: For! For.', 'konrad: Against. I think. Yes. Against.'],
  asche: ['ilse: For.', 'ilse: Against.'],
  schulz: ['walburga: For. My people asked me to.', 'walburga: Against. My people asked me to.'],
  auzmuerzer: ['ottokar: For, permit me.', 'ottokar: Against, I’m afraid.'],
  geriat: ['hedwig: For, dear. Of course.', 'hedwig: Against, dear. I’m so sorry.'],
  anselm: ['anselm: For.', 'anselm: …Against. I’m sorry.'],
  linder: ['linder: House Linder is for the Head.', 'linder: House Linder votes against. The house decides, not me. I am sorry.'],
};
const voiceOf = (game, h) => (h.id === 'linder' ? linderHead(game) : h.id);
const VOTE = {
  id: 'konig.vote', trigger: 'turn', once: false, priority: 90,
  title: 'NO CONFIDENCE', sub: 'Königsstätten Bayern · the committee',
  when: { flag: 'voteNow' },
  beats: [
    { do: { fn: (ctx) => { ctx.game.state.flags.voteAt = ctx.game.state.absTurn; } }, silent: true },
    (ctx) => {
      const g = ctx.game;
      const h = [...HOUSES].sort((a, b) => hv(g, a) - hv(g, b))[0];
      return [`${h.name} has called a vote of no confidence in the Head of Estate, for Thursday.`, CALLS[voiceOf(g, h)]];
    },
    '~ If five of the eight houses vote against you, you aren’t Head of Estate anymore, and it’s over.',
    'That night a fax comes from your grandmother’s study. One line, in her hand.',
    '~ “Count before you speak. Z. K.”',
    (ctx) => {
      const a = againstHer(ctx.game);
      if (!a.length) return ['You count. As things stand, nobody would vote against you.'];
      return [`You count. As things stand, ${WORDS[a.length].toLowerCase()} of the eight would vote against you: ${listText(a.map((h) => h.short))}.`];
    },
    { prompt: 'You have until Thursday.', choice: [
      { text: 'Buy a vote. (Treasury −€120k)', req: { meter: 'treasury', gte: 120 }, lockText: 'The treasury can’t cover it.', hint: 'The house nearest to your side, up a lot.',
        then: [(ctx) => {
          const g = ctx.game;
          const t = againstHer(g).sort((a, b) => hv(g, b) - hv(g, a))[0];
          if (!t) return ['You don’t need to. Nobody’s for sale, and nobody needs to be.'];
          const who = t.id === 'linder' ? linderHead(g) : t.head;
          return [`You call ${g.name(who)} and offer the treasury’s help with whatever ${t.name} wants most this year. It takes ten minutes.`, { do: { m: { treasury: -120, [t.meter]: 10 } } }];
        }] },
      { text: 'Have House Linder work the minor houses.', req: { meter: 'hLinder', gte: 50 }, lockText: 'House Linder isn’t with you.', hint: 'Müller, Asche, Schulz and Auzmuerzer up.',
        do: { m: { hMuller: 4, hAsche: 4, hSchulz: 4, hAuz: 4 } },
        then: [{ if: { flag: 'mokaHead' },
          then: ['Moka spends three days with the minor houses, one at a time. He doesn’t tell you what he says to them.'],
          else: ['Anselm Linder spends three days on the phone to the minor houses. He doesn’t tell you what he says to them.'] }] },
      { text: 'Give Beowulf what it wants.', hint: 'Beowulf up a lot. Schulz, Asche down.', do: { m: { hBeowulf: 12, hSchulz: -4, hAsche: -3 } },
        then: ['You call Heinrich and give him the guard’s budget, doubled, for two years. He says “Thursday,” and hangs up.'] },
      { text: 'Do nothing.', hint: 'No change.',
        then: ['You don’t call anyone. You train, and sleep, and on Thursday you go in.'] },
    ] },
    '--',
    { if: POST,
      then: ['Thursday. The long room. Everyone is sitting down already when you come in, and nobody stands.'],
      else: ['Thursday. The secretary rings Linder’s office in the evening, and you sit by the speakerphone with both hands flat on the desk.'] },
    'secretary: A motion of no confidence in the Head of Estate. The Head may speak first.',
    { prompt: 'Speak?', choice: [
      { text: 'Speak.', check: { stat: 'charisma', dc: 640 },
        pass: [
          'player: My mother died at her desk, and I got this chair by fax at three in the morning. None of you chose me. Fine. I didn’t choose me either. But I win your races. I sign your rotas. I read every page you send me, even Ottokar’s. If you want someone else, name her. You can’t. Vote.',
          'It’s quiet for a while after that. Somebody’s chair creaks.',
          (ctx) => [{ do: { m: Object.fromEntries(againstHer(ctx.game).map((h) => [h.meter, 5])) } }],
        ],
        fail: [
          'You start. Heinrich talks over you, and you let him, and you never get back to it.',
          { do: { m: { stress: 6 } } },
        ] },
      { text: 'Let them vote.',
        then: ['player: Vote.'] },
    ] },
    'The secretary reads the houses in order.',
    '<3 Your heart is going hard.',
    (ctx) => {
      const g = ctx.game;
      const out = HOUSES.map((h) => ROLL[voiceOf(g, h)][hv(g, h) >= FOR_AT ? 0 : 1]);
      const n = againstHer(g).length;
      const post = g.state.time.phase === 'post';
      if (n >= 5) {
        out.push(`${WORDS[n]} against. The secretary writes it down, and reads it back, and it’s still ${WORDS[n].toLowerCase()}.`);
        out.push(post
          ? 'You stand up. The chair was your mother’s. You push it in, because she taught you to push in your chair.'
          : 'You put the receiver back in its cradle, carefully, the right way round.');
        out.push({ do: { flags: { voteLost: true } } });
      } else {
        out.push(n ? `${WORDS[n]} against. Not five.` : 'Nobody against.');
        out.push(post
          ? 'Heinrich writes the number down in his own notebook. Then the secretary reads item two, and you chair the rest of the session.'
          : 'The secretary reads item two. You chair the rest of the session from Linder’s desk, and your voice doesn’t shake once.');
        out.push({ do: { m: { pressure: 4, honor: 2 } } });
      }
      return out;
    },
  ],
};

export default {
  events: [...PRE_SESSIONS, ...CHAIR_SESSIONS, ...TABLE_SESSIONS, ...SABOTAGE, ...MARKS, VICE, VOTE],
};
