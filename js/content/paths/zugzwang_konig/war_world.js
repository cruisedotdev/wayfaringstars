// Zugzwang König's career: the war, out in the world (PLAN §4, 111 and 127).
//
// war.js tells the war from the Institute: the map, the months, the house. This file is the rest of
// it, in story scenes only (no new meter):
//   konig.war.w.*      at war, one a turn at most (group 'warWorld'), mostly under war.js's month
//                      scenes (30). At home: the vote, the cathedral, the long room (months 1–4).
//                      Abroad: New York, Brussels, Geneva (months 2–7). The world: the buses, the
//                      calendar, the fax from Fuchū. Later on: Basel, Christmas, the sixteen, the
//                      medals, the General Assembly.
//   konig.war.after.*  after the war ends and before the ending (group 'warAfter'): one a turn, in
//                      order, the first a turn after warEnd. The last of each outcome sets warAfterDone,
//                      and mech.js endChecks plays the ending (eight turns at most). housesFell ends the
//                      run at once, so it has none.
//                        german (the Kaiser):    the terms, The Hague, Frankfurt, the parade
//                        french (the Penitent):  the armistice, the names, Versailles
//                        peace (the Forgiven):   the chapel, the fund, The Hague
//   ticker             THE WIRE (mech.js tickerLine): one line a turn at war, in THIS MORNING.
//
// Flags set here: warAsked ← (Venus saved: she asked for talks in New York or Geneva), warTerms ←
// ('alsace' | 'families' | 'berlin': what the house asked of the German terms), warTraded ← (she
// gave France a Strasbourg guardsman at Basel), warAfterDone ←.
import { frontWhere } from './warmap.js';

const S = (ctx) => ctx.game.state;
const F = (ctx) => ctx.game.state.flags;
const FRONT = (ctx) => S(ctx).m.front ?? 50;
// Calendar months since the war began, as war.js counts them (two turns each; the front rolls every turn).
const monthNo = (ctx) => Math.max(0, Math.ceil((S(ctx).absTurn - (F(ctx).warStartAbs ?? S(ctx).absTurn)) / 2));
const MONTHS = (lo, hi = 99) => ({ fn: (ctx) => { const n = monthNo(ctx); return n >= lo && n <= hi; } });
const AT_WAR = { all: [{ flag: 'warOn' }, { notFlag: 'warEnd' }] };
const SAVED = { flag: 'venusSaved' };
const LEFT = { flag: 'venusLeft' };
const ZANGE = { all: [{ flag: 'zWithKonig' }, { flag: 'zRoute', eq: 'leash' }] };

// A scene at war.
const W = (id, priority, when, rest) => ({
  id, trigger: 'turn', group: 'warWorld', priority, once: true, when: { all: [AT_WAR, ...[].concat(when)] }, ...rest,
});

// After the war: `n` turns or more since it ended (mech.js warEndAbs), and the one before it played.
const SINCE = (n) => ({ fn: (ctx) => S(ctx).absTurn - (F(ctx).warEndAbs ?? S(ctx).absTurn) >= n });
const AFTER = (kind, n, rest) => ({
  id: `konig.war.after.${kind}.${n}`, trigger: 'turn', group: 'warAfter', priority: 92, once: true,
  when: { all: [{ flag: 'warEnd', eq: kind }, { notFlag: 'housesFell' }, SINCE(n), ...(n > 1 ? [{ seen: `konig.war.after.${kind}.${n - 1}` }] : [])] },
  ...rest,
});
const DONE = { do: { flags: { warAfterDone: true } }, silent: true };

// ───────────────────────── at home ─────────────────────────

const HOME = [
  W('konig.war.w.vote', 29, MONTHS(1, 2), {
    title: 'THE VOTE', sub: 'The Bundestag, on television',
    beats: [
      'The Bundestag sits on a Sunday to vote on the war.',
      'The Basic Law calls it the state of defense. It needs two thirds of the house, and no Bundestag has ever voted for one.',
      'Margarethe has the television in the study on at nine. She watches it standing up, with her coat still on. Heinrich comes up at ten and stands at the window.',
      'The speeches go on all morning. Every party leader says Strasbourg. Two of them say Königsstätten.',
      'margarethe: They have the numbers. They’ve had them since Wednesday. This part is for the cameras.',
      'At one o’clock the President of the Bundestag stands up to read the count. You can’t hear it well, with your ears. Margarethe turns it up without being asked.',
      '<3 You can feel your heart in your throat.',
      'Five hundred and twelve for. Seventy-nine against. Eight abstentions.',
      'The chamber gets up and claps. On the government bench the Chancellor stays in his seat, with both hands flat on the desk, until it stops.',
      'heinrich: That’s that, then.',
      'margarethe: The papers want a line from the house by six. From you.',
      { prompt: 'A line by six.', choice: [
        { text: '“The house stands with Germany.”', hint: 'Fritz, Beowulf up. Honor down.', do: { m: { hFritz: 3, hBeowulf: 3, honor: -2 } },
          then: ['margarethe: Good. Short. They’ll print it big.', 'The Süddeutsche runs it on the front page in the morning, under the count, in a box of its own.'] },
        { text: '“The house grieves for Strasbourg.”', hint: 'Honor up. Beowulf down.', do: { m: { honor: 3, hBeowulf: -3, hFritz: 1 } },
          then: ['heinrich: Grieves.', 'player: Grieves.', 'He goes out. Margarethe writes it down and reads it back to you twice. Bild puts it on page four, under a photograph of the hotel.'] },
        { text: 'Give them nothing.', hint: 'Fritz down. Pressure up.', do: { m: { hFritz: -3, pressure: 3 } },
          then: ['margarethe: Then they’ll write one for you.', 'They do. In the morning Bild has you saying “Germany will not kneel.” You never said it. Margarethe says it’s too late for a correction, and doesn’t offer to ask for one.'] },
      ] },
    ],
  }),

  W('konig.war.w.cathedral', 29, MONTHS(1, 2), {
    title: 'THE CATHEDRAL', sub: 'France 2',
    beats: [
      'France 2 shows the funeral for the Strasbourg dead live, from the cathedral across the square from the hotel.',
      'Hedwig Geriat has the set in the long room turned on, and the heads of house who want to watch can come and stand at the back. Four of them come. Heinrich doesn’t.',
      'There are eleven coffins down the middle of the nave, each one under a French flag. A priest reads a name for each, and the camera waits on it. The minister for sport is first.',
      { if: SAVED,
        then: ['Venus is in the front row, in her wheelchair, with both legs still in plaster. She doesn’t look at the cameras once.'],
        else: ['At the end of the front row there’s an empty chair, with a Versailles jacket folded on the seat.'] },
      'The bells don’t ring at the end. The Archbishop has said they won’t, not until it’s over.',
      'hedwig: We ought to send something, dear. A house sends something. It always has.',
      'walburga: They’d put it in the bin.',
      { prompt: 'Something from the house.', choice: [
        { text: 'Send a wreath with the crest on it.', hint: 'Honor up. Beowulf, Fritz down.', do: { m: { honor: 3, hBeowulf: -3, hFritz: -2 } },
          then: ['It goes by courier through Basel, white lilies, with the crest on the card. Nobody writes to say it arrived.'] },
        { text: 'Have the names entered in the register.', hint: 'Geriat up. Auzmuerzer down. Honor up.', do: { m: { hGeriat: 3, hAuz: -1, honor: 1 } },
          then: ['Hedwig writes them in herself that afternoon, eleven French names on a page of their own, in her best hand. It takes her two hours, and she won’t let anyone else carry the book back down.'] },
        { text: 'Turn it off.', hint: 'Beowulf up.', do: { m: { hBeowulf: 2, hFritz: -1 } },
          then: ['You turn it off before the last name. Hedwig doesn’t say anything. Walburga takes her coat and goes back down to the kitchens.'] },
      ] },
      { do: { m: { stress: 3 } } },
    ],
  }),

  W('konig.war.w.oath', 28, MONTHS(1, 4), {
    title: 'FOR THE DURATION', sub: 'The long room',
    beats: [
      'Heinrich puts one sheet of paper on the table in the long room, in front of your mother’s chair, and steps back from it.',
      '~ The House of Königsstätten places its knights, its money and its ground at the disposal of the Federal Republic, for the duration of the war.',
      'heinrich: For the duration. Read it, Head of Estate. Then sign at the top.',
      'hedwig: The house signed one in 1870, dear, and another in 1914. They’re both in the register. I can show you the signatures.',
      'ottokar: Permit me. I have made eight copies, one for each house. The original goes to Berlin by hand.',
      'walburga: I’ll sign it. I want it written down somewhere that I asked who pays.',
      (ctx) => [F(ctx).mokaHead
        ? 'linder: House Linder will sign. House Linder trains runners for the track. It does not train them for anything else.'
        : 'anselm: My house trains runners for the track, Heinrich. Write that in, and I’ll sign.'],
      'They sign one at a time, under the space at the top. Konrad Müller signs without reading it. Ilse Asche reads it twice first. Margarethe signs last, and asks for a copy for the papers.',
      { if: ZANGE, then: ['Zange stands one step behind your chair with her hands behind her back. Nobody asks her to sign anything.'] },
      'Over the door, Ottokar’s people have hung the black, red and gold beside the house banner. Nobody can remember a German flag in the long room before.',
      { prompt: 'The space at the top is yours.', choice: [
        { text: 'Sign it as it’s written.', hint: 'Beowulf up. Fritz, Linder down.', do: { m: { hBeowulf: 4, hFritz: -1, hLinder: -2 } },
          then: ['You sign at the top. Heinrich picks it up before the ink is dry, and blows on it.'] },
        { text: 'Strike out “its knights” first.', hint: 'Linder, Schulz up. Beowulf down.', do: { m: { hLinder: 3, hSchulz: 2, hMuller: -1, hBeowulf: -4, hFritz: 1 } },
          then: ['player: The knights go if they ask to go. Nobody sends them.', 'You draw the line through it yourself and sign under it. Heinrich takes the paper without a word and has Ottokar type it out again.'] },
        { text: 'Don’t sign it.', hint: 'Honor up. Beowulf, Geriat down a lot.', do: { m: { honor: 2, hBeowulf: -6, hFritz: 1, hGeriat: -4, hAuz: 1 } },
          then: ['You push it back across the table.', 'Heinrich looks at it for a while. Then he takes it to Berlin himself, on the night train, with the space at the top still empty.'] },
      ] },
    ],
  }),
];

// ───────────────────────── abroad ─────────────────────────

const ABROAD = [
  W('konig.war.w.newyork', 29, MONTHS(2, 4), {
    title: 'NEW YORK', sub: 'The United Nations',
    beats: [
      'The invitation comes from the British mission to the United Nations, by fax, in English.',
      'It’s an informal meeting of the Security Council’s members, in a conference room, with no record kept. They call it an Arria meeting. They want to hear from people who were in the room at Strasbourg. The German minister won’t go. Berlin says you can.',
      'There are no flights out of Munich. Ottokar gets you to Zurich by car and onto a plane from there. Margarethe comes with you, with your statement in a folder, two pages, double-spaced.',
      'margarethe: Read it the way it’s written. Every word. The French police fired first.',
      'player: I was in the corridor.',
      'margarethe: Then you heard them fire first.',
      '--',
      'The room has a long table with fifteen name cards on it, and interpreters behind glass. The British ambassador is in the chair. The French ambassador sits three places down from you and doesn’t look up from his papers.',
      { if: SAVED,
        then: ['He reads a statement from Venus Paques first. She’s still in hospital in Paris. It says a König went back into that room for her, and she would like the council to remember it.'],
        else: ['He reads the twelve names first, slowly, in French. Venus Paques is the last one.'] },
      'Then he takes his headphones off and looks at you.',
      '“Ms. König. You sat at that table for an hour. Then you got up and went out to your car. Who told you to go?”',
      '<3 Your heart is pounding.',
      { prompt: 'Fifteen ambassadors are waiting.', choice: [
        { text: 'Read Margarethe’s statement.', hint: 'Front +3. Fritz, Beowulf up. Honor down. Pressure up.', do: { m: { front: 3, hFritz: 3, hBeowulf: 2, honor: -3, pressure: 4 } },
          then: [
            'You read both pages without looking up. Nobody at the table writes anything down.',
            'The British ambassador thanks you for your time.',
            'The New York Times prints the line about the French police the next morning, next to a photograph of the hotel with its windows out.',
          ] },
        { text: '“Heinrich Beowulf.”', hint: 'Honor up. Beowulf down a lot. Front −3.', do: { m: { honor: 4, hBeowulf: -8, hFritz: 1, front: -3 } },
          then: [
            'player: Heinrich Beowulf told me to go to the car. He told me before anybody fired.',
            'player: I was in the corridor when it started. My ears are bad. I couldn’t tell you whose it was.',
            'Margarethe shuts the folder. The French ambassador writes the name down, and underlines it.',
          ] },
        { text: '“The house wants talks.”', if: SAVED, hint: 'Venus bond up. Beowulf, Fritz down. Honor up.',
          do: { bond: { venus: 3 }, m: { hBeowulf: -4, hFritz: -3, honor: 2 }, flags: { warAsked: true } },
          then: [
            'player: I won’t read this. I came to say one thing. The house wants talks, and so do I.',
            'It’s on CNN that night, the one sentence.',
            'Venus rings the hotel from Paris at three in the morning. She’s crying too hard to say much. You hold the phone until she’s finished.',
          ] },
      ] },
    ],
  }),

  W('konig.war.w.brussels', 29, MONTHS(3, 5), {
    title: 'BRUSSELS', sub: 'The emergency summit',
    beats: [
      'The European Council meets in Brussels in emergency session, the heads of government of all twenty-five countries, for two days, about the war.',
      'Berlin puts you in the German delegation. You’re on the list as an adviser. Margarethe comes as yours.',
      'You don’t go into the room. After the first hour nobody does but the heads of government. The doors shut on the Chancellor at one end of the table and the French President at the other.',
      'Everything else happens in the corridors of the Justus Lipsius, which are long and gray and full of people waiting.',
      '--',
      'The Luxembourg prime minister finds you by the coffee machines. There are thirty thousand people from Lorraine in tents along the Moselle, he says, and it’s raining, and Luxembourg has run out of tents.',
      'A man from the Italian delegation asks if you’d stand in a photograph with his prime minister. Rome is close to Berlin this week, he says, and he’d like the papers to see it.',
      'And a young man from the French delegation wants five minutes, off the record, somewhere without a camera.',
      { prompt: 'You have time for one of them.', choice: [
        { text: 'Pay for Luxembourg’s tents.', hint: 'Treasury −€80k. Schulz, Asche up. Honor up.', req: { meter: 'treasury', gte: 80 }, lockText: 'The treasury can’t cover it.',
          do: { m: { treasury: -80, hSchulz: 3, hMuller: -1, hAsche: 2, hLinder: -1, honor: 3 } },
          then: ['You sign for it on the back of his briefing paper. Ottokar has the money in Luxembourg by Friday, and the tents are up along the Moselle by Sunday.'] },
        { text: 'Stand in the Italian photograph.', hint: 'Front +3. Fritz up. Honor down.', do: { m: { front: 3, hFritz: 3, hBeowulf: -1, honor: -2 } },
          then: ['It takes thirty seconds and a handshake. The next morning Rome says Italy understands Germany’s position, and Corriere della Sera has the photograph on its front page.'] },
        { text: 'Give the Frenchman his five minutes.', hint: 'Honor up. Beowulf down.', do: { m: { honor: 2, hBeowulf: -3, hFritz: 1 } },
          then: [
            'He takes you to a stairwell. He’s about your age, and nervous.',
            'He says Paris will stop asking for you by name if Berlin hands over the twenty men from the hotel. He says he knows that isn’t yours to give. He was told to ask anyway.',
            { if: SAVED, then: ['He says Venus Paques is in Geneva, asking for talks on television every day, and nobody in Paris knows how to make her stop.'] },
            'player: Tell Paris I heard it.',
            'He nods, and goes back up the stairs two at a time.',
          ] },
      ] },
      '--',
      'At four in the morning the summit ends with a statement. It calls for a ceasefire and talks, and doesn’t say who started it. France and Germany both sign it, and the fighting goes on.',
      'At the press conference afterwards a Dutch reporter asks you if your house is ashamed of Strasbourg. Margarethe answers before you can open your mouth, with her hand on your arm.',
      'Every channel in Europe runs the clip for two days.',
      { do: { m: { pressure: 4 } } },
    ],
  }),

  // Venus saved: before the peace (seven months in, mech.js). Left: a month longer.
  W('konig.war.w.geneva', 29, { any: [{ all: [SAVED, MONTHS(5, 6)] }, { all: [LEFT, MONTHS(5, 7)] }] }, {
    title: 'GENEVA', sub: 'The Palais des Nations',
    beats: [
      'The UN and the Red Cross call a conference in Geneva, at the Palais des Nations, on the prisoners and a ceasefire for the wounded. Both sides send delegations. Neither sends a minister.',
      'The Swiss ask for you by name, as Head of the house from Strasbourg. Berlin lets you go, with a man from the Foreign Office to sit beside you.',
      'The council chamber is gold and brown, with painted giants on every wall. The two delegations sit on opposite sides, and the Swiss sit in the middle.',
      { if: SAVED,
        then: [
          'Venus is in the front row of the French side, on two crutches. When she sees you come in she tries to stand up and wave at the same time, and the usher has to catch her.',
          'venus: König! You came. I told them you would come.',
          'It takes two days. Four hundred prisoners on each side, through Basel, on the first of the month. Then the Swiss chair asks if the house at Königsstätten has anything to add.',
          'The man from the Foreign Office slides a card across to you. One line, from Berlin: Germany will discuss prisoners.',
          { prompt: 'The chair is waiting.', choice: [
            { text: 'Ask for talks, out loud.', hint: 'Venus bond up. Beowulf, Fritz down. Honor up.', do: { bond: { venus: 4 }, m: { hBeowulf: -5, hFritz: -2, honor: 3 }, flags: { warAsked: true } },
              then: ['player: The house asks for talks to end the war.', 'The man from the Foreign Office puts his pen down. Across the room Venus is clapping on her own, with her crutches under her arms. The usher asks her to stop, and she doesn’t.'] },
            { text: 'Read Berlin’s card.', hint: 'Fritz up. Venus bond down.', do: { bond: { venus: -3 }, m: { hFritz: 3, hBeowulf: 1 } },
              then: ['player: Germany will discuss prisoners.', 'Venus looks at you across the room for a long time. Then she looks down at her hands.'] },
            { text: 'Sign the exchange and say nothing.', hint: 'Schulz up.', do: { m: { hSchulz: 2, hMuller: -1 } },
              then: ['You sign under the man from the Foreign Office. In the corridor afterwards Venus catches you up on her crutches, slowly.', 'venus: Next time you say it. Okay? Next time.'] },
          ] },
        ],
        else: [
          'There’s nobody from Versailles. The French side is six officers from the defense ministry, and a woman from the French Red Cross with a folder of names, who keeps her hand flat on it.',
          'When the Swiss chair reads your name into the record, all six officers stand up and walk out. The cameras at the back of the room get all of it.',
          { do: { m: { pressure: 5 } } },
          'The woman from the Red Cross stays. She’s the only person left on that side of the room.',
          { prompt: 'Half the room is empty.', choice: [
            { text: 'Sign the exchange anyway.', hint: 'Schulz up. Honor up.', do: { m: { hSchulz: 3, hMuller: -1, honor: 2 } },
              then: ['The Swiss carry the paper round to her side, and she signs for France. Four hundred prisoners on each side, through Basel, on the first of the month.'] },
            { text: 'Walk out too.', hint: 'Beowulf up. Honor down.', do: { m: { hBeowulf: 3, hFritz: -1, honor: -3 } },
              then: ['You get up and walk out of the other door. The man from the Foreign Office stays where he is. The exchange is signed the next week without you.'] },
            { text: 'Cross the room to her.', hint: 'Honor up. Beowulf down.', do: { m: { honor: 3, hBeowulf: -3, hFritz: 1 } },
              then: [
                'You cross the floor between the delegations. Everyone in the room watches you do it.',
                'She doesn’t close her folder when you sit down beside her. It’s open at the last page. The last name on it is Venus Paques.',
                '“We aren’t supposed to talk to you,” she says, in German.',
                'You sign the exchange next to her. Neither of you says anything else.',
              ] },
          ] },
        ] },
    ],
  }),
];

// ───────────────────────── the world ─────────────────────────

const WORLD = [
  W('konig.war.w.buses', 25, MONTHS(1, 9), {
    title: 'THE BUSES', sub: 'House Auzmuerzer',
    beats: [
      'The trains out of the Saarland run every night now, and they all end at Munich Hauptbahnhof at four in the morning. The news shows one with people asleep in the luggage racks.',
      'The Bavarian Red Cross writes to every house and school in the state that has a bus. It needs them to get people off the platforms and out to the gyms where they’re sleeping.',
      'ottokar: They ask for both of ours, with drivers, for as long as it lasts. Permit me, Head of Estate. They are the only two buses the house has. If anything happens here, they are how the squires leave.',
      { prompt: 'Two buses, forty-four seats each.', choice: [
        { text: 'Lend them both.', hint: 'Honor up. Schulz up. Auzmuerzer down.', do: { m: { honor: 3, hSchulz: 2, hMuller: -1, hAuz: -3, hGeriat: 1 } },
          then: ['They go down to Munich every night at three and come back at nine, and the drivers sleep in the boot room in the day. Ottokar keeps a binder for every trip, in green.'] },
        { text: 'Lend one.', hint: 'Honor up a little.', do: { m: { honor: 1 } },
          then: ['ottokar: Very good. The blue one, permit me. It has the better heater.'] },
        { text: 'Keep them here.', hint: 'Auzmuerzer, Beowulf up. Honor down.', do: { m: { hAuz: 3, hGeriat: -1, hBeowulf: 2, hFritz: -1, honor: -2 } },
          then: ['ottokar: I will write to the Red Cross myself.', 'The Abendzeitung has it by Friday. Margarethe leaves the page on your desk, folded open.'] },
      ] },
    ],
  }),

  W('konig.war.w.calendar', 24, MONTHS(2, 9), {
    title: 'THE CALENDAR', sub: 'House Linder',
    beats: [
      'Linder brings the year’s racing calendar up to the study with half of it crossed out in red pencil.',
      'France has stopped racing. The Arc won’t be run, for the first time since 1940. Belgium and the Netherlands have shut their meetings. England, Ireland and Germany race on, with police at the gates.',
      'linder: Newmarket has offered to take our juniors. Six of them. They would race in England until this is over, and come home with something on their record.',
      'heinrich: Nobody from this house races in England while England sells France fuel.',
      'linder: England sells fuel to everybody, Heinrich.',
      { prompt: 'Six juniors.', choice: [
        { text: 'Send them to Newmarket.', hint: 'Linder up. Asche, Beowulf down.', do: { m: { hLinder: 4, hAsche: -1, hBeowulf: -2 } },
          then: ['They go on Tuesday, by car to Zurich, with Linder’s assistant and eleven pages of instructions. The first postcard comes from Newmarket nine days later. All six have signed it.'] },
        { text: 'Keep them home.', hint: 'Beowulf up. Linder down.', do: { m: { hBeowulf: 3, hFritz: -1, hLinder: -3, hAsche: 1 } },
          then: ['linder: Then they will train for races nobody is running. I will tell them.', 'He tells them himself, in the yard, and doesn’t make it sound any better than it is.'] },
      ] },
    ],
  }),

  W('konig.war.w.fuchu', 24, MONTHS(2, 12), {
    title: 'FROM FUCHŪ', sub: 'Tracen Academy',
    beats: [
      'A fax comes in from Tracen Academy, four pages, on the Director’s letterhead.',
      '~ Dearie. Aha. I hope this reaches you. The students watch the news every night in the common room, and they did something without asking me, which is how they do everything.',
      '~ The student council stood at the gate with boxes for three weeks. It came to six million two hundred thousand yen. They want you to say where it goes. They say you’d know.',
      '~ The other three pages are their names. The Director.',
      'There are four hundred and twelve names, in rows, in Japanese and in rōmaji. Most of them you never spoke to.',
      'At the bottom of the last page somebody has written in pencil, in German: Come back and race.',
      { prompt: 'Six million yen.', choice: [
        { text: 'The German Red Cross.', hint: 'Beowulf up.', do: { m: { hBeowulf: 2, hFritz: -1 } },
          then: ['You fax back one line. The money goes to Berlin on Friday.'] },
        { text: 'The French Red Cross.', hint: 'Honor up. Beowulf, Geriat down.', do: { m: { honor: 3, hBeowulf: -3, hFritz: 1, hGeriat: -2, hAuz: 1 } },
          then: ['You fax back one line. Margarethe asks to see it before it goes, and you don’t show her.'] },
        { text: 'The Red Cross in Geneva, for both sides.', hint: 'Honor up.', do: { m: { honor: 2 } },
          then: ['You fax back one line: Geneva. Both sides. Thank them.'] },
      ] },
    ],
  }),
];

// ───────────────────────── later on ─────────────────────────

const LATER = [
  W('konig.war.w.basel', 27, MONTHS(8, 18), {
    title: 'BASEL', sub: 'The exchange',
    beats: [
      'The Red Cross runs the prisoner exchanges through Basel, once a month. A bus comes in from France on one side of the city and one from Germany on the other, and the Swiss count everybody off and on.',
      'This month the French list has six of the house’s couriers on it. Runners, taken at night on a road behind the line, with their message bags.',
      'For all six, the French want one name. It’s one of Heinrich’s twenty from the hotel in Strasbourg: Jonas Reiter, twenty-two, from Rosenheim.',
      'heinrich: No. Not one of mine. Not for six, not for sixty.',
      'walburga: Two of the six are from my house.',
      'heinrich: Then they knew what they signed.',
      'When they’ve gone, Jonas Reiter is waiting outside the study door. Nobody sent him up.',
      'guard: Head of Estate. If it’s six for one, I’ll go.',
      { prompt: 'Six for one.', choice: [
        { text: 'Send him.', hint: 'Beowulf down a lot. Schulz, Linder up. Honor up.', do: { m: { hBeowulf: -8, hFritz: 1, hSchulz: 4, hMuller: -1, hLinder: 2, honor: 2 }, flags: { warTraded: true } },
          then: [
            'He goes to Basel on the next bus, in his own coat, with nothing in his hands. Heinrich doesn’t come down to the gate.',
            'The six come back on the same bus a day later. One of them lost her shoes somewhere in France, and she walks up from the gate in her socks.',
          ] },
        { text: '“Go back to the gatehouse.”', hint: 'Beowulf up. Schulz down.', do: { m: { hBeowulf: 4, hFritz: -1, hSchulz: -4, hMuller: 1 } },
          then: ['He goes. The six stay where they are, in a camp outside Dijon, for another month at least. Walburga writes to all six mothers before you can.'] },
      ] },
    ],
  }),

  // Christmas Eve, Late December: over the war scenes between the months.
  W('konig.war.w.christmas', 66, [MONTHS(1), { turn: 23 }], {
    title: 'CHRISTMAS', sub: 'Midnight',
    beats: [
      'On Christmas Eve the radio carries the Pope from Rome, asking both armies for a truce from midnight to midnight.',
      'The bishops in Bavaria have asked every church in the state to ring its bells at midnight for it. The French bishops have asked the same in France.',
      { if: { flag: 'bellsStopped' }, then: ['The Institute’s two bells haven’t rung since Heinrich had them stopped.'] },
      'heinrich: Bells at midnight, and the whole house out in the yard to hear them. If the French want a target, that’s the night to give them one.',
      'hedwig: Dear. It’s Christmas.',
      { prompt: 'Midnight.', choice: [
        { text: 'Ring them.', hint: 'Honor, Geriat up. Beowulf down. Stress down.', do: { m: { honor: 3, hGeriat: 2, hAuz: -1, hBeowulf: -3, hFritz: 1, stress: -3 } },
          then: ['At midnight the two bells go. From the yard you can hear the village church after them, and then one further off, and then another. You stand out there in your coat until the last one stops.'] },
        { text: 'Leave them.', hint: 'Beowulf up.', do: { m: { hBeowulf: 2, hFritz: -1 } },
          then: ['At midnight you hear the village church through the study window, and then one further off. Nothing from the chapel.'] },
      ] },
      'In the morning the radio says the line was quiet all night, nearly everywhere.',
    ],
  }),

  // The French deep in Germany.
  W('konig.war.w.sixteen', 27, [MONTHS(8, 18), { meter: 'front', lte: 35 }], {
    title: 'THE SIXTEEN', sub: 'The long room',
    beats: [
      'A Bundeswehr colonel comes up from Munich to the long room with a list. He doesn’t sit down.',
      'officer: The runners your house sent us are good. We want more. Girls who can carry a bag twenty kilometers at night and not stop.',
      'officer: Your sixteen-year-olds. There are sixty-three of them. House Geriat gave us the number.',
      'Hedwig doesn’t look up from her hands.',
      'ilse: They’re in my school. They sit their exams in May.',
      (ctx) => [`heinrich: The French are in ${frontWhere(FRONT(ctx)).held || 'the Palatinate'}, Ilse.`],
      { prompt: 'Sixty-three names.', choice: [
        { text: 'Give him the list.', hint: 'Front +3. Beowulf, Geriat up. Asche down a lot. Honor down.', do: { m: { front: 3, hBeowulf: 4, hFritz: -1, hGeriat: 2, hAuz: -1, hAsche: -6, hLinder: 1, honor: -3 } },
          then: [
            'The colonel folds the list once and puts it inside his coat.',
            'They go on Monday, in two Bundeswehr trucks, in their school tracksuits. Ilse stands at the gate and reads out each name as they climb up, and the squires in the yard stamp for every one, because nobody has told them not to.',
          ] },
        { text: 'Only the ones who ask.', hint: 'Front +1. Asche down. Beowulf up.', do: { m: { front: 1, hAsche: -2, hBeowulf: 1 } },
          then: ['You put a sheet up on the board outside the dining hall. Twenty-two names are on it by dinner. Ilse crosses two of them out herself, because those girls are fifteen.'] },
        { text: '“No.”', hint: 'Asche up. Beowulf down a lot. Honor up.', do: { m: { hAsche: 5, hLinder: -1, hBeowulf: -6, hFritz: 1, honor: 2 } },
          then: ['officer: Then I’ll ask Berlin.', 'player: Ask Berlin.', 'Berlin doesn’t answer him, or you. Heinrich doesn’t speak to you at dinner for a week.'] },
      ] },
    ],
  }),

  // The Bundeswehr deep in France.
  W('konig.war.w.medals', 26, [MONTHS(4, 18), { meter: 'front', gte: 65 }], {
    title: 'THE MEDALS', sub: 'The yard',
    beats: [
      'The Federal President comes to the Institute on a Saturday, in a car with two small flags on the front, to give medals to the house’s knights.',
      'There are eleven of them, standing in a line in the yard in their dress silks. One is on crutches. Two came out of hospital that morning.',
      'The squires stand round the edges of the yard. A Bundeswehr band from Munich plays the anthem, and then the Bayerischer Defiliermarsch.',
      'Heinrich reads out the names. The Federal President pins a cross on each knight and shakes her hand, and the squires stamp once for each.',
      'Then he turns round to you. His aide has one more box.',
      'He says no house in the country has done more for Germany in this war, and he’d like its Head to have the same cross.',
      { prompt: 'The aide opens the box.', choice: [
        { text: 'Take it.', hint: 'Beowulf, Geriat up. Self-worth up. Honor down.', do: { m: { hBeowulf: 3, hFritz: -1, hGeriat: 2, hAuz: -1, worth: 2, honor: -2 } },
          then: ['He pins it on your coat. You have to bend down for him to reach.', 'The squires stamp until the windows rattle. It’s on every front page in Germany on Monday, and on France 2 that night with a circle drawn round your face.'] },
        { text: '“Give it to the next knight who comes home.”', hint: 'Honor up. Beowulf down.', do: { m: { honor: 2, hBeowulf: -4, hFritz: 1 } },
          then: ['He looks at you for a second, then closes the box and hands it back to the aide. Heinrich doesn’t look at you for the rest of the afternoon.'] },
      ] },
    ],
  }),

  // Venus left, and France holding its own: a French veto, so the General Assembly.
  W('konig.war.w.assembly', 27, [LEFT, MONTHS(8, 16), { meter: 'front', lte: 55 }], {
    title: 'THE GENERAL ASSEMBLY', sub: 'New York, on television',
    beats: [
      'France vetoes a ceasefire in the Security Council for the third time, so the General Assembly meets in emergency session instead, every country in the UN. All it can do is vote.',
      'You watch it at the gatehouse at eleven at night, on CNN, with the guard.',
      'The resolution asks for a ceasefire, and for Germany to hand the men from Strasbourg to the tribunal in The Hague. It names Königsstätten twice.',
      'The board on the wall of the hall lights up one country at a time. Green, mostly.',
      'One hundred and forty-one for. Four against. Twenty abstaining.',
      'The guard on the stool next to you asks who the four were. You read them off the board for him. Germany is one of them.',
      'Nobody says anything else. At midnight they switch over to the brass bands on Bayerischer Rundfunk.',
      { do: { m: { pressure: 4, stress: 3 } } },
    ],
  }),
];

// ───────────────────────── after the war ─────────────────────────
// The ending follows the last of each (endings.js: the Kaiser, the Penitent, the Forgiven).

const AFTER_GERMAN = [
  AFTER('german', 1, {
    title: 'THE TERMS', sub: 'The long room',
    beats: [
      'Berlin is writing the peace. The Chancellor’s office sends a man down to the Institute with the draft in a locked case, to ask what the house would like in it.',
      'He sits at the far end of the long room with his pen out, and the heads of house tell him.',
      'heinrich: Alsace. All of it, up to the Vosges. Strasbourg first.',
      'hedwig: It was German for forty-seven years, dear. The register still has the families.',
      'ottokar: Permit me. There are nearly two million people in Alsace, and not one of them has asked for us.',
      'walburga: Money. For the families of the dead. Theirs and ours, the same.',
      'margarethe: Let Berlin write it. It writes what we tell it anyway. This way it’s Berlin’s name at the bottom.',
      'The man from Berlin looks at you.',
      { prompt: 'His pen is out.', choice: [
        { text: '“Strasbourg.”', hint: 'Beowulf, Geriat up. Fritz, Auzmuerzer down. Honor down.', do: { m: { hBeowulf: 5, hGeriat: 3, hFritz: -2, hAuz: -2, honor: -3 }, flags: { warTerms: 'alsace' } },
          then: ['He writes it down. Heinrich sits back in his chair for the first time all morning.'] },
        { text: '“Money for the families. Both sides.”', hint: 'Schulz, Asche up. Beowulf down. Honor up.', do: { m: { hSchulz: 4, hMuller: -1, hAsche: 3, hLinder: -1, hBeowulf: -3, hFritz: 1, honor: 3 }, flags: { warTerms: 'families' } },
          then: ['He writes it down. Heinrich asks him to write down as well that House Beowulf was against it, and he does.'] },
        { text: '“Let Berlin write it.”', hint: 'Fritz up. Beowulf down.', do: { m: { hFritz: 4, hBeowulf: -2 }, flags: { warTerms: 'berlin' } },
          then: ['He closes the case. Margarethe walks him out to his car herself, and they talk at the gate for a long time.'] },
      ] },
    ],
  }),

  AFTER('german', 2, {
    title: 'THE HAGUE', sub: 'The tribunal',
    beats: [
      'The prosecutor of the Strasbourg tribunal in The Hague asks the judges for warrants. Twenty-one of them. Heinrich Beowulf is the first name. The other twenty are the guard who were in the hotel.',
      { if: { flag: 'warTraded' }, then: ['Jonas Reiter is one of them. He’s been in a French cell since Basel.'] },
      'Berlin says the same afternoon that no German will be handed to anyone. The tribunal has no police of its own.',
      'Heinrich reads the list out at dinner, standing, name by name. When he gets to his own, the hall laughs.',
      '--',
      'A letter comes for you the next week from The Hague, in English and in French. The prosecutor would like you to give evidence as a witness, because you sat at that table for an hour, and then you weren’t there.',
      { prompt: 'The letter.', choice: [
        { text: 'Burn it.', hint: 'Beowulf up.', do: { m: { hBeowulf: 3, hFritz: -1 } },
          then: ['You burn it in the study grate, both languages. Heinrich hears about it from the girl who cleans the grate, and nods to you at breakfast.'] },
        { text: 'Write down what you saw.', hint: 'Honor up. Beowulf down a lot.', do: { m: { honor: 4, hBeowulf: -8, hFritz: 1 } },
          then: ['You write it by hand, two pages: the corridor, the sound coming flat through the wall, and Heinrich at your ear before anybody fired, telling you to go to the car.', 'You post it yourself, in the village, so nobody at the Institute touches it.'] },
        { text: 'Hand it to Margarethe’s lawyers.', hint: 'Fritz up. Beowulf down. Honor down.', do: { m: { hFritz: 3, hBeowulf: -1, honor: -2 } },
          then: ['The lawyers answer for you in nine days, forty pages on House Fritz paper. The French police fired first, it says. You read all forty pages, and sign the last one.'] },
      ] },
    ],
  }),

  AFTER('german', 3, {
    title: 'FRANKFURT', sub: 'The Römer',
    beats: [
      'Berlin signs the peace in Frankfurt, in the Kaisersaal of the Römer. The peace after 1870 was signed in Frankfurt too. Berlin wants people to remember that.',
      'There are fifty-two emperors on the walls in gold frames, Charlemagne first. Margarethe has you put in the second row, under him.',
      'The French foreign minister signs first, and doesn’t look up from the paper.',
      (ctx) => {
        const t = F(ctx).warTerms;
        if (t === 'alsace') return ['Alsace is German again from the first of the month, and Strasbourg with it. France pays for the war on top, over thirty years.'];
        if (t === 'families') return ['France pays for the war over thirty years. Part of it goes to the families of the dead on both sides, through the Red Cross. It’s your line, nearly word for word.'];
        return ['France pays for the war over thirty years, and rebuilds the Rhine bridges at its own cost. Berlin wrote every word of it.'];
      },
      'The Chancellor signs second. Then he turns round in his chair, finds you in the second row, and holds the pen up so the cameras can see.',
      'On the stairs afterwards a woman from the French delegation stops in front of you and says something in French, too quietly for your ears. Then she goes on down.',
      'margarethe: One photograph. Under the portraits. You don’t have to smile.',
      { prompt: 'Fifty-two emperors.', choice: [
        { text: 'Stand for it.', hint: 'Fritz up. Self-worth up.', do: { m: { hFritz: 3, hBeowulf: -1, worth: 2 } },
          then: ['It’s on the front of Bild the next morning: you, a head taller than everyone around you, with Charlemagne over your shoulder.'] },
        { text: 'Leave by the side door.', hint: 'Fritz down.', do: { m: { hFritz: -2 } },
          then: ['margarethe: They’ll use one of the others, then.', 'They do. Bild has you on the front page anyway, at the back of the hall, under the portraits.'] },
      ] },
      { card: 'THE PEACE OF FRANKFURT', sub: '{year}' },
    ],
  }),

  AFTER('german', 4, {
    title: 'THE PARADE', sub: 'Munich',
    beats: [
      'Munich holds a parade for the Bundeswehr on a Sunday, down the Ludwigstraße to the Siegestor.',
      'The Siegestor was bombed in the last war. When they rebuilt it they cut new words across the top: Dem Sieg geweiht, vom Krieg zerstört, zum Frieden mahnend. Dedicated to victory, destroyed by war, urging peace.',
      'The Chancellor’s office wants you on the platform with him. Heinrich wants the house’s knights in the parade, in silks, with you at the front of them.',
      { prompt: 'Sunday.', choice: [
        { text: 'The platform.', hint: 'Fritz up. Beowulf down.', do: { m: { hFritz: 3, hBeowulf: -2 } },
          then: ['You stand behind the Chancellor for two hours in a black coat while the tanks go past, then the trucks, then the regiments on foot. At the end he shakes your hand for the cameras, and holds on to it.'] },
        { text: 'March with the knights.', hint: 'Beowulf up. Fritz down. Self-worth up.', do: { m: { hBeowulf: 4, hFritz: -2, worth: 2 } },
          then: [
            'You walk at the front of forty knights in the house silks, down the middle of the Ludwigstraße, behind the last of the tanks. Their steel soles on the road are louder than the band.',
            { if: ZANGE, then: ['Zange walks one step behind you the whole way, in her white silks with no crest.'] },
            'People throw flowers. Some of them land on the road in front of you, and you walk over them.',
          ] },
        { text: 'Stay at the Institute.', hint: 'Beowulf, Fritz down. Honor up.', do: { m: { hBeowulf: -3, hFritz: -2, honor: 2 } },
          then: ['You watch the first ten minutes on the television in the study. Then you turn it off, go down to the chess room, set up board twenty, and play both sides until it’s dark.'] },
      ] },
      DONE,
    ],
  }),
];

const AFTER_FRENCH = [
  AFTER('french', 1, {
    title: 'THE ARMISTICE', sub: 'The long room',
    beats: [
      'They don’t come that night, or the next.',
      'On the ninth day the French stop where they are, on the western edge of Munich. Paris and Berlin sign an armistice in Strasbourg, in the hotel by the cathedral, in the same room.',
      'You watch it on the television in the long room with the heads of house. Nobody sits down.',
      'announcer: The Bundeswehr withdraws east of the Isar. French forces stay on the line they hold today.',
      'announcer: Germany hands to the tribunal in The Hague every person named in its warrants for Strasbourg, within thirty days.',
      'announcer: The Federal Republic tries the members of the committee of Königsstätten in its own highest court.',
      'announcer: Reparations will be settled by treaty, at Versailles.',
      'Margarethe was on the phone to Berlin for four days to get the third line in. It means the committee goes before a German court. Paris wanted its own.',
      'heinrich: Nobody from this house goes to The Hague. Not while I’m at the gate.',
      { prompt: 'The heads of house are looking at you.', choice: [
        { text: '“When they send for us, we go. All of us.”', hint: 'Honor up. Beowulf down a lot.', do: { m: { honor: 4, hBeowulf: -8, hFritz: 2 } },
          then: ['Heinrich looks at you for a long time. Then he goes down to the gatehouse, and doesn’t come back up for dinner.'] },
        { text: '“Hold the gate, Heinrich.”', hint: 'Beowulf up. Honor down.', do: { m: { hBeowulf: 5, hFritz: -2, honor: -3 } },
          then: ['heinrich: Yes, Head of Estate.', 'The guard fill sandbags behind the gate all afternoon, with sand from the indoor track.'] },
        { text: '“Margarethe. Get me Berlin.”', hint: 'Fritz up. Beowulf down.', do: { m: { hFritz: 3, hBeowulf: -2 } },
          then: ['Berlin takes four hours to ring back. The man on the line says Berlin wants it quiet, and nobody on television. He doesn’t say what Berlin wants done with you.'] },
      ] },
    ],
  }),

  AFTER('french', 2, {
    title: 'THE NAMES', sub: 'The Hague, on the radio',
    beats: [
      'The prosecutor of the Strasbourg tribunal reads the warrants out in The Hague. The radio carries it live, slowly, one name at a time, the way it read the dead at midnight after Strasbourg.',
      'The twelve dead first. The minister for sport, and at the end, Venus Paques.',
      'Then twenty-one names, the men the tribunal wants. Heinrich Beowulf is the first.',
      { if: { flag: 'warTraded' }, then: ['Jonas Reiter is the sixth. He’s been in a French cell since Basel.'] },
      'Heinrich listens in the gatehouse with the guard whose names are being read. When it’s over he turns the radio off and sends them back to their posts.',
      { if: { flag: 'zWithKonig' },
        then: [
          'France has a second list, under French law, for Longchamp. There’s one name on it.',
          'Zange hears it on the kitchen radio. She comes up to the study and stands in the doorway with her hands behind her back, and waits until you look up.',
          'zange: Head of Estate. Is me. I go?',
          { prompt: 'She’s waiting for permission.', choice: [
            { text: '“Stay.”', do: { bond: { zange: 3 } },
              then: ['zange: Yes, Head of Estate.', 'She goes back to her place behind your chair, one step back, and stays there.'] },
            { text: '“When they come, go with them. Don’t run. Don’t fight.”', do: { bond: { zange: 1 } },
              then: ['zange: Don’t run. Don’t fight. I go with them.', 'She says it twice more under her breath, the way she does with an order she wants to get right.'] },
          ] },
        ],
        else: [
          'That night one of the twenty comes up to the study on his own. He’s nineteen.',
          'guard: My mother says give myself up. Heinrich says stay. What do you say, Head of Estate?',
          { prompt: 'He’s nineteen.', choice: [
            { text: '“Go.”', hint: 'Honor up. Beowulf down.', do: { m: { honor: 2, hBeowulf: -3 } },
              then: ['He walks down to the village in the morning and gives himself up to the Bavarian police. Heinrich crosses his name off the gatehouse roster himself.'] },
            { text: '“Stay at your post.”', hint: 'Beowulf up.', do: { m: { hBeowulf: 2 } },
              then: ['guard: Yes, Head of Estate.', 'He goes back down to the gate.'] },
          ] },
        ] },
    ],
  }),

  AFTER('french', 3, {
    title: 'VERSAILLES', sub: 'France 2',
    beats: [
      'The treaty is signed at Versailles, in the Hall of Mirrors, on a Saturday. The dish on the gatehouse still works, and France 2 shows all of it.',
      'The German delegation walks the length of the hall to the table, past the mirrors, with everyone in the room watching them come.',
      'Germany pays three hundred billion euros, over forty years. The Saarland and the Palatinate go under French administration for fifteen years, with a vote at the end. The Bundeswehr is cut to a hundred thousand.',
      'The Akademi at Königsstätten has an article of its own, for Strasbourg.',
      'At the end the camera leaves the hall, goes out across the square to the gates of the Royal Stables of Versailles, and holds there for a minute with no sound. Venus Paques is buried behind them.',
      '--',
      'Ottokar has the house’s accounts open on the long room table. Under the treaty every account in the house’s name is frozen on Monday.',
      'ottokar: Until Monday, permit me, it is still yours to send.',
      { prompt: 'The families’ fund in Paris.', choice: [
        { text: 'Send €200k.', hint: 'Treasury −€200k. Honor up.', req: { meter: 'treasury', gte: 200 }, lockText: 'The treasury can’t cover it.', do: { m: { treasury: -200, honor: 5 } },
          then: ['Ottokar sends it himself on Saturday night, from the bank in the village, which opens for him.'] },
        { text: 'Send €50k.', hint: 'Treasury −€50k. Honor up.', req: { meter: 'treasury', gte: 50 }, lockText: 'The treasury can’t cover it.', do: { m: { treasury: -50, honor: 2 } },
          then: ['Ottokar sends it himself on Saturday night, and gives it a binder of its own.'] },
        { text: 'Leave it.', then: ['On Monday it’s frozen, all of it.'] },
      ] },
      'That night the guard put the gatehouse lights out at ten and don’t put them back on. From the long room window you can see Heinrich at the gate in his coat, with a rifle across his knees.',
      { card: 'THE PEACE OF VERSAILLES', sub: '{year}' },
      DONE,
    ],
  }),
];

const AFTER_PEACE = [
  AFTER('peace', 1, {
    title: 'THE CHAPEL', sub: 'The ceasefire',
    beats: [
      'The ceasefire holds through the first week, and then the second.',
      { if: { flag: 'bellsStopped' },
        then: ['On Sunday you tell Hedwig the bells can ring again. They go at half past four on Monday, for the first time since the war began, and every squire in the house is in the yard before they’ve finished.'],
        else: ['The bells go at half past four every morning, the way they did all through the war. Now the squires stop in the yard to listen.'] },
      'On Saturday the house buries its dead from the front. There are nine coffins in the chapel under the house banner, and more people than the chapel holds, so the doors stay open and the yard is full down to the gate.',
      'The knights stand outside in their dress silks. Hedwig has the register open on a stand by the altar.',
      'Heinrich has the names on a card. Walburga stops you at the chapel door before the service.',
      'walburga: Read them yourself. Their mothers want it to be you.',
      { prompt: 'Nine names.', choice: [
        { text: 'Read them yourself.', hint: 'Schulz up. Honor up.', do: { m: { hSchulz: 3, hMuller: -1, honor: 2 } },
          then: ['You read them from the altar step, slowly, in the order they died. After each one the knights outside stamp once on the cobbles, and you wait for it to stop before you read the next.'] },
        { text: 'Let Heinrich read them.', hint: 'Beowulf up.', do: { m: { hBeowulf: 3, hFritz: -1 } },
          then: ['Heinrich reads them in his parade voice, without looking at the card. He knew all nine. After each one the knights outside stamp once on the cobbles.'] },
      ] },
      'Afterwards the flags come off the coffins and get folded, one for each family, and the coffins go out to the ground behind the chapel, where your mother is.',
    ],
  }),

  AFTER('peace', 2, {
    title: 'THE FUND', sub: 'Committee session',
    beats: [
      'Brussels has been put back twice, once for Paris and once for Berlin. The ceasefire holds anyway.',
      'Margarethe says Brussels will ask the governments for reparations, and the governments will argue about it for ten years. A house can pay before anyone asks.',
      'margarethe: For the families of the eleven. Before Brussels, in our name, not Berlin’s. It will be in every paper in France.',
      'heinrich: Not one cent. They shot at us first.',
      'hedwig: Dear, the house doesn’t pay for what governments do.',
      'walburga: The house sent the bus.',
      'ottokar: Permit me. The form is ready. I have left the amount blank.',
      { prompt: 'The amount is blank.', choice: [
        { text: 'Write in €200k.', hint: 'Treasury −€200k. Honor up. Fritz, Schulz up. Beowulf, Geriat down.', req: { meter: 'treasury', gte: 200 }, lockText: 'The treasury can’t cover it.',
          do: { m: { treasury: -200, honor: 4, hFritz: 2, hSchulz: 2, hBeowulf: -3, hGeriat: -2 } },
          then: ['You write it in and sign. Walburga signs under you, then Margarethe, then Ilse. Heinrich and Hedwig don’t sign at all.', 'It’s on the front of Le Monde on Thursday, with the eleven names.'] },
        { text: 'Write in €50k.', hint: 'Treasury −€50k. Honor up. Fritz up.', req: { meter: 'treasury', gte: 50 }, lockText: 'The treasury can’t cover it.',
          do: { m: { treasury: -50, honor: 2, hFritz: 1, hBeowulf: -1 } },
          then: ['You write it in and sign. Le Monde puts it on page six.'] },
        { text: 'Tear the form up.', hint: 'Beowulf, Geriat up. Honor down.', do: { m: { hBeowulf: 2, hFritz: -1, hGeriat: 1, hAuz: -1, honor: -2 } },
          then: ['You tear it in half and give it back to Ottokar. He takes the pieces away with him.'] },
      ] },
    ],
  }),

  AFTER('peace', 3, {
    title: 'THE HAGUE', sub: 'The tribunal',
    beats: [
      'The Strasbourg tribunal asks you to The Hague as a witness, to give evidence before Brussels. Berlin lets you go.',
      'It’s a room on the third floor with no window, a table, a tape recorder and two investigators, one Dutch and one from Senegal. They speak English to you, slowly, and write everything down as well.',
      'They ask about the hotel, the cloakroom, the rifles, the hour at the table. They ask what you heard. You tell them it came flat, through a wall, because of your ears.',
      'Then the one from Senegal puts his pen down.',
      '“Ms. König. Who told you to leave the room before it started?”',
      '<3 Your heart is beating hard.',
      { prompt: 'The tape is running.', choice: [
        { text: '“Heinrich Beowulf.”', hint: 'Honor up. Beowulf down a lot.', do: { m: { honor: 5, hBeowulf: -10, hFritz: 1 } },
          then: ['player: Heinrich Beowulf. He leaned down and said it in my ear. Go to the car. Twice.', 'They both write it down, and the Dutch one checks the tape is still turning.'] },
        { text: '“Nobody. I went out on my own.”', hint: 'Beowulf up. Honor down.', do: { m: { hBeowulf: 3, hFritz: -1, honor: -3 } },
          then: ['They write that down too. The one from Senegal looks at you for a while before he picks his pen back up.'] },
        { text: '“Not without the house’s lawyer.”', hint: 'Fritz up.', do: { m: { hFritz: 3, hBeowulf: -1 } },
          then: ['The Dutch one turns the tape off. Margarethe’s lawyer is already in the corridor. She’s been there since nine.'] },
      ] },
      '--',
      'Venus is on the bench in the corridor outside, with her crutches across her knees. She gave her evidence that morning.',
      'venus: Did you tell them?',
      'player: I told them what I told them.',
      'venus: That isn’t an answer, König.',
      'venus: When this is all finished, I’m going to ask you again. You know what.',
      'player: I know.',
      'She nods, as if you’d said something else.',
      'The car to Brussels leaves from the hotel at seven.',
      DONE,
    ],
  }),
];

// ───────────────────────── the diary ─────────────────────────

const DIARY = [
  { id: 'k.war.vote', when: { seen: 'konig.war.w.vote' }, priority: 3, once: true, tone: 'flat', text: 'Bundestag. 512 to 79. Margarethe turned it up for me.' },
  { id: 'k.war.newyork', when: { seen: 'konig.war.w.newyork' }, priority: 3, once: true, tone: 'flat', text: 'New York. Fifteen ambassadors. No record. Flew back through Zurich.' },
  { id: 'k.war.geneva', when: { all: [{ seen: 'konig.war.w.geneva' }, SAVED] }, priority: 3, once: true, tone: 'warm', text: 'Geneva. V. P. on two crutches. Fell once. The usher caught her.' },
  { id: 'k.war.christmas', when: { seen: 'konig.war.w.christmas' }, priority: 3, once: true, tone: 'flat', text: 'Christmas. The line was quiet. Nearly everywhere.' },
];

// ───────────────────────── THE WIRE ─────────────────────────
// mech.js tickerLine: { id, text (or (game) => text), last?, months?: [lo, hi], when? }, one a turn,
// each once.

const WHERE = (g) => frontWhere(g.state.m.front ?? 50);
const HELD = (g) => WHERE(g).held || 'the border towns';

const TICKER = [
  // The world, the first weeks.
  { id: 'wire.nato', months: [1, 3], text: 'NATO says Article 5 doesn’t apply between two of its own members. Its council meets again on Thursday.' },
  { id: 'wire.washington', months: [1, 4], text: 'Washington calls for restraint on both sides and offers to host talks. Neither capital answers.' },
  { id: 'wire.london', months: [1, 4], text: 'London calls in the French and German ambassadors on the same morning, an hour apart.' },
  { id: 'wire.moscow', months: [1, 6], text: 'Moscow offers to mediate, and says its gas deliveries to both countries will go on as normal.' },
  { id: 'wire.vienna', months: [1, 5], text: 'Austria says it will stay neutral, and closes its railways to military transit in both directions.' },
  { id: 'wire.bern', months: [1, 4], text: 'Switzerland calls up 40,000 reservists to the Rhine. The Basel crossings stay open to the Red Cross only.' },
  { id: 'wire.rome', months: [1, 4], text: 'Rome says Italy will stay out of it, and tells Italians to leave Alsace and the Saarland.' },
  { id: 'wire.warsaw', months: [1, 6], text: 'Poland doubles its border guard on the Oder and says it will take no side.' },
  { id: 'wire.belgium', months: [1, 5], text: 'Belgium declares itself neutral and moves two brigades into the Ardennes.' },
  { id: 'wire.luxembourg', months: [1, 4], text: 'The Luxembourg Red Cross counts 30,000 people over the border from Lorraine in a week.' },
  { id: 'wire.schengen', months: [1, 3], text: 'Schengen is suspended on every border with France and Germany.' },
  { id: 'wire.dax', months: [1, 2], text: 'Frankfurt halts trading after the DAX falls nine percent in the first hour.' },
  { id: 'wire.cac', months: [1, 2], text: 'Paris suspends trading on the CAC 40 at eleven in the morning. It doesn’t reopen this week.' },
  { id: 'wire.euro', months: [1, 3], text: 'The euro falls four cents against the dollar overnight. The European Central Bank meets in emergency session.' },
  { id: 'wire.bahn', months: [1, 4], text: 'Deutsche Bahn runs forty extra trains out of Saarbrücken. Every one is full before it leaves.' },
  { id: 'wire.sncf', months: [1, 4], text: 'SNCF runs extra trains from Alsace to Lyon. People are sleeping on the platforms at Strasbourg station.' },
  { id: 'wire.basel', months: [1, 5], text: 'Basel opens its border to people on foot from Alsace. Eleven thousand cross on Sunday.' },
  { id: 'wire.unsc', months: [1, 3], text: 'The Security Council meets behind closed doors for six hours. There is no statement.' },
  { id: 'wire.sg', months: [1, 4], text: 'The UN Secretary-General calls Strasbourg a crime, and the war a second one.' },
  { id: 'wire.eu', months: [1, 4], text: 'EU foreign ministers meet in Luxembourg for eleven hours and can’t agree on a statement.' },
  { id: 'wire.bundesliga', months: [1, 4], text: 'The Bundesliga suspends its season. Ligue 1 suspended its own on Monday.' },
  { id: 'wire.lowlands', months: [1, 6], text: 'Belgium and the Netherlands cancel all racing until further notice.' },
  { id: 'wire.tokyo', months: [1, 3], text: 'Tokyo tells Japanese citizens to leave Alsace, Lorraine and the Saarland, and charters two planes out of Frankfurt.' },
  { id: 'wire.ura', months: [1, 3], text: 'The URA holds a minute’s silence for Strasbourg before the first race at Tokyo and Kyoto on Sunday.' },
  { id: 'wire.embassies', months: [1, 6], text: 'In Tokyo, the French and German embassies are both under police guard.' },
  { id: 'wire.cathedral', months: [1, 8], text: 'Strasbourg Cathedral’s bells stay silent. The Archbishop says they won’t ring until the war ends.' },

  // The world, as it goes on.
  { id: 'wire.oil', months: [1, 8], text: 'Brent crude passes 70 dollars a barrel. Baden-Württemberg starts rationing petrol.' },
  { id: 'wire.spain', months: [2, 10], text: 'Spain opens its ports to French shipping and closes its airspace to German military flights.' },
  { id: 'wire.venlo', months: [1, 8], text: 'The Dutch close the border at Venlo to freight. Trucks are backed up eleven kilometers.' },
  { id: 'wire.istanbul', months: [2, 12], text: 'Turkey offers to host talks in Istanbul. Paris and Berlin both say they will consider it.' },
  { id: 'wire.icrc', months: [1, 6], text: 'The Red Cross in Geneva asks both sides for the name of every prisoner they hold.' },
  { id: 'wire.tribunal', months: [3, 12], text: 'The Security Council votes to set up a special tribunal for Strasbourg. It will sit in The Hague.' },
  { id: 'wire.tour', months: [2, 12], text: 'The Tour de France is cancelled. It hasn’t missed a year since the Second World War.' },
  { id: 'wire.arc', months: [2, 12], text: 'The Arc is cancelled for the first time since 1940. Longchamp is shut until further notice.' },
  { id: 'wire.chantilly', months: [2, 12], text: 'The French army has taken over the training grounds at Chantilly for its vehicles.' },
  { id: 'wire.ascot', months: [2, 14], text: 'Ascot searches every bag at the gate. French and German runners change in separate buildings.' },
  { id: 'wire.curragh', months: [2, 14], text: 'The Curragh takes entries from both countries. There will be Garda officers on the course.' },
  { id: 'wire.baden', months: [2, 18], when: { meter: 'front', gte: 40 }, text: 'Baden-Baden races under armed guard. The stands are full.' },
  { id: 'wire.flights', months: [2, 18], text: 'Lufthansa and Air France stop all flights between the two countries. Brussels and Zurich are full.' },
  { id: 'wire.reserve.fr', months: [4, 18], text: 'France recalls its reservists for the first time since Algeria.' },
  { id: 'wire.reserve.de', months: [6, 18], text: 'Berlin calls up the reserve: everyone born from 1960 to 1965.' },
  { id: 'wire.lira', months: [6, 18], text: 'Italy’s finance minister says Rome may leave the euro if the war goes into another year.' },
  { id: 'wire.dead', months: [12, 14], text: 'The Red Cross says more than 20,000 soldiers have died on both sides since Strasbourg.' },

  // Where the line is.
  { id: 'wire.czech', months: [2, 18], when: { meter: 'front', lte: 35 }, text: 'Prague closes the border with Bavaria to men of military age.' },
  { id: 'wire.bavaria', months: [4, 18], when: { meter: 'front', lte: 30 }, text: 'Bavaria rations bread, butter and petrol from the first of the month.' },
  { id: 'wire.stuttgart', months: [2, 18], when: { meter: 'front', lte: 25 }, text: 'Stuttgart’s airport closes. The last flights out leave for Munich and Vienna.' },
  { id: 'wire.salzburg', months: [2, 18], when: { meter: 'front', lte: 20 }, text: 'Austria opens the border at Salzburg to everyone from Bavaria. Sixty thousand cross in a week.' },
  { id: 'wire.munich', months: [2, 18], when: { meter: 'front', lte: 15 }, text: 'Munich closes its schools. The Bavarian government moves its ministries to Regensburg.' },
  { id: 'wire.lorraine', months: [2, 18], when: { meter: 'front', gte: 80 }, text: 'Nancy and Metz are under curfew from six at night. The Bundeswehr runs both town halls.' },
  { id: 'wire.louvre', months: [2, 18], when: { meter: 'front', gte: 75 }, text: 'The Louvre sends its paintings south by truck. Paris closes the Métro at nine every night.' },
  { id: 'wire.bordeaux', months: [2, 18], when: { meter: 'front', gte: 85 }, text: 'The French government leaves Paris for Bordeaux, as it did in 1914 and in 1940.' },

  // The turn's news (warMonth: the front rolls every turn).
  { id: 'wire.g.held', last: 'german', when: { meter: 'front', gte: 60 }, text: (g) => `The Bundeswehr says it holds ${HELD(g)}. French television shows the town hall with its windows out.` },
  { id: 'wire.g.evac', last: 'german', when: { meter: 'front', gte: 56 }, text: (g) => `Paris orders ${WHERE(g).next || 'Strasbourg'} evacuated. The roads south are closed to private cars.` },
  { id: 'wire.g.prisoners', last: 'german', when: { meter: 'front', gte: 60 }, text: (g) => `The Bundeswehr says it took 4,000 prisoners near ${HELD(g)} this month. Paris calls the number false.` },
  { id: 'wire.g.rail', last: 'german', when: { meter: 'front', gte: 60 }, text: 'The Bundeswehr has the railway out of Strasbourg running again, for its own trains only.' },
  { id: 'wire.f.held', last: 'french', when: { meter: 'front', lte: 40 }, text: (g) => `The French army says it holds ${HELD(g)}. Berlin says its troops have moved to new positions.` },
  { id: 'wire.f.evac', last: 'french', when: { meter: 'front', lte: 44 }, text: (g) => `Berlin orders ${WHERE(g).next || 'Munich'} evacuated. Deutsche Bahn is running every train it has east.` },
  { id: 'wire.f.bridge', last: 'french', when: { meter: 'front', lte: 40 }, text: 'French engineers put a bridge across the Rhine overnight. The Bundeswehr says it shelled it by morning.' },
  { id: 'wire.f.roads', last: 'french', when: { meter: 'front', lte: 35 }, text: (g) => `The roads east of ${HELD(g)} are full. The Red Cross counts 200,000 people on the move.` },
  { id: 'wire.s.quiet', last: 'stalemate', text: (g) => { const w = WHERE(g); return w.held ? `No movement around ${w.held} for a third week. Both sides report shelling at night.` : 'No movement on the Rhine for a third week. Both sides report shelling at night.'; } },
  { id: 'wire.s.rain', last: 'stalemate', text: 'Both armies report heavy rain and no movement. A Red Cross convoy gets through to the line on Tuesday.' },
  { id: 'wire.s.pause', last: 'stalemate', text: 'The Swiss say both sides agreed to a six-hour pause on Sunday to collect the wounded. It held for four.' },
  { id: 'wire.s.dig', last: 'stalemate', text: 'Both armies are digging in along the whole line, the Bundeswehr says. Nobody expects a move this month.' },

  // Venus saved.
  { id: 'wire.v.hospital', months: [1, 2], when: SAVED, text: 'Venus Paques leaves hospital in Paris in a wheelchair. She tells reporters a German carried her out.' },
  { id: 'wire.v.geneva', months: [3, 6], when: SAVED, text: 'Venus Paques asks for talks on France 2 again, from a studio in Geneva, on crutches.' },
  { id: 'wire.v.poll', months: [3, 6], when: SAVED, text: 'A poll in Le Parisien: 41 percent of the French want talks now. A month ago it was 19.' },
  { id: 'wire.v.munich', months: [4, 6], when: SAVED, text: 'Twenty thousand march for talks in Munich. Some carry the photograph from the hotel’s back door.' },
  { id: 'wire.v.paris', months: [4, 6], when: SAVED, text: 'Fifty thousand march for talks in Paris, behind a banner with Venus Paques’s name on it.' },

  // Venus left.
  { id: 'wire.l.silence', months: [1, 2], when: LEFT, text: 'France keeps a minute’s silence at noon for the twelve. The trains stop where they are.' },
  { id: 'wire.l.versailles', months: [1, 4], when: LEFT, text: 'Versailles shuts its gates for a month of mourning.' },
  { id: 'wire.l.fund', months: [3, 12], when: LEFT, text: 'The Venus Paques fund for the families of Strasbourg passes ten million euros.' },
  { id: 'wire.l.veto', months: [3, 10], when: { all: [LEFT, { meter: 'front', lte: 55 }] }, text: 'France vetoes a ceasefire in the Security Council. Paris says Königsstätten must answer first.' },
  { id: 'wire.l.longchamp', months: [6, 18], when: LEFT, text: 'Photographs of Venus Paques cover the railings at Longchamp for three hundred meters.' },
  { id: 'wire.l.year', months: [12, 13], when: LEFT, text: 'A year since Strasbourg. France 2 shows the hotel by the cathedral all day, with the twelve names.' },

  // The calendar.
  { id: 'wire.c.japancup', when: { month: 11 }, text: 'The Japan Cup is run without a single European runner for the first time.' },
  { id: 'wire.c.pope', when: { month: 12 }, text: 'The Pope asks both armies for a truce over Christmas.' },
  { id: 'wire.c.newyear', when: { month: 1 }, text: 'Berlin and Paris both cancel their New Year fireworks.' },
];

export default {
  events: [...HOME, ...ABROAD, ...WORLD, ...LATER, ...AFTER_GERMAN, ...AFTER_FRENCH, ...AFTER_PEACE],
  ticker: TICKER,
  diary: DIARY,
};
