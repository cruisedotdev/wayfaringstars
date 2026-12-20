// Zugzwang König, round three: the spotlight's words (machinery in spotlight.js). The challengers'
// declarations and their lines in the paddock, and the press conference's questions.
//
// PRESS: { id, tier, when(game, p), q, a: [{ t, houses, m?, bond?, if?, then? }] }. `p` is the race
// just run (spotlight.js afterRace): name, place, won, cast, ch (the challenger, if she was in it),
// chBeat / chLost, house (the house that asked for it), streak, broke, milestone, zz, record, row.
// tier 4 is about the challenger, 3 the race's own news, 2 her life, 1 any race; the higher, the
// likelier. `houses` is { houseId: ± } (or a function of (game, p)); hints are written from it.
// {race} {ch} {n} {broke} {record} {row} {house} {place} fill in.
import * as C from '../committee.js';

const atWar = (game) => C.atWar(game);
const post = (game) => game.state.time.phase === 'post';
const dead = (game) => !!game.state.flags.motherDead;
// The first G1 she's run since her mother died (Late July 2003, abs 37).
const firstSince = (game) => dead(game) && game.state.career.races.filter((r) => r.abs > 37 && r.grade === 'G1').length === 1;
const mix = (base, id, v) => ({ ...base, [id]: (base[id] || 0) + v });
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const ord = (n) => ORD[n] || `${n}th`;

export const PRESS = [
  // ── the challenger ──
  { id: 'ch.beat', tier: 4, when: (g, p) => p.chBeat,
    q: '{ch} said this season she’d beat you. What do you say to her now?',
    a: [
      { t: '“She can try again.”', houses: { beowulf: 2, schulz: -1 }, then: ['A few of them laugh. Most of them write it down.'] },
      { t: '“She ran a good race.”', houses: { schulz: 2, fritz: 1, beowulf: -1 }, then: ['They write that down too. They look disappointed about it.'] },
      { t: '“She went too early. She’ll do it again.”', houses: { muller: 2, asche: 1, fritz: -1 }, then: ['Somebody at the back asks if that’s a prediction.', 'player: No.'] },
    ] },
  { id: 'ch.lost', tier: 4, when: (g, p) => p.chLost,
    q: '{ch} said she’d beat you, and she did. Was she right about you?',
    a: [
      { t: '“About today.”', houses: { beowulf: 1, fritz: -1 }, then: ['That’s all you give them. The front row writes it in their notebooks and underlines it.'] },
      { t: '“She was better. I’ll fix it.”', houses: { schulz: 2, linder: 1, beowulf: -2 }, then: ['player: She was better today. I know where. I’ll fix it before we meet again.'] },
      { t: '“Ask me after the next one.”', houses: { fritz: 1, beowulf: 1 }, m: { pressure: 2 }, then: ['It’s a good line, and it’ll be on the back page tomorrow. Now you have to win the next one.'] },
    ] },
  { id: 'ch.venus.beat', tier: 4, when: (g, p) => p.ch === 'venus' && p.chBeat,
    q: 'Miss Paques ran over to thank the starter again, even after losing. Does it bother you that she’s so happy?',
    a: [
      { t: '“Yes.”', houses: { fritz: -2, beowulf: 1 }, m: { honor: -1 }, then: ['The room goes quiet, then everybody talks at once. You don’t explain it.'] },
      { t: '“She can be happy in second.”', houses: { beowulf: 2, schulz: -1 } },
      { t: '“She’s polite. It’s fine.”', houses: { fritz: 2 }, then: ['It isn’t fine, and you say it so flat that everybody in the room can tell.'] },
    ] },
  { id: 'ch.venus.lost', tier: 4, when: (g, p) => p.ch === 'venus' && p.chLost,
    q: 'Miss Paques keeps asking you to teach her. After today, who should be teaching who?',
    a: [
      { t: '“Nobody’s teaching anybody.”', houses: { beowulf: 1, geriat: 1 } },
      { t: '“She was faster at the end. That’s all.”', houses: { schulz: 2, beowulf: -1 } },
      { t: '“Next time.”', houses: { beowulf: 1, fritz: 1 }, m: { pressure: 2 } },
    ] },
  { id: 'ch.mow.beat', tier: 4, when: (g, p) => p.ch === 'manowar' && p.chBeat,
    q: 'Man O’ War called you boring on Sunday television. Are you boring?',
    a: [
      { t: '“Yes.”', houses: { geriat: 1, asche: 1, fritz: -1 }, then: ['Somebody in the front row laughs before they can stop themselves.'] },
      { t: '“Boring won.”', houses: { beowulf: 2, muller: 1 } },
      { t: '“She can say it to me on the track.”', houses: { fritz: 2, schulz: -1 }, then: ['player: She was right behind me for most of it. She could have said it then.'] },
    ] },
  { id: 'ch.mow.lost', tier: 4, when: (g, p) => p.ch === 'manowar' && p.chLost,
    q: 'Man O’ War did a lap of the stand after that. Do you have anything to say to her?',
    a: [
      { t: '“Well done.”', houses: { schulz: 2, beowulf: -1 }, then: ['You mean it, and you hate that you mean it.'] },
      { t: '“Enjoy it.”', houses: { beowulf: 2, fritz: -1 } },
      { t: '“She’ll go too early next time.”', houses: { muller: 2 }, m: { pressure: 2 } },
    ] },
  { id: 'ch.flight.beat', tier: 4, when: (g, p) => p.ch === 'flight' && p.chBeat,
    q: 'Agnes Flight said on television that your last 200 meters is slow. Is it?',
    a: [
      { t: '“Yes. It doesn’t matter.”', houses: { asche: 2, muller: 1 }, then: ['player: Yes. It doesn’t matter if I’m in front at the 200.'] },
      { t: '“She should check her numbers.”', houses: { beowulf: 1, muller: 1 } },
      { t: '“She’s good. She’ll be better next year.”', houses: { schulz: 2, fritz: 1 }, bond: { flight: 2 }, then: ['It’s the nicest thing you’ve said in public all year. Flight sends you a mail that night that says “shut up”.'] },
    ] },
  { id: 'ch.flight.lost', tier: 4, when: (g, p) => p.ch === 'flight' && p.chLost,
    q: 'Agnes Flight said she’d worked out how to beat you, and she did. What happened?',
    a: [
      { t: '“She worked it out.”', houses: { asche: 2, beowulf: -1 } },
      { t: '“She had the last 200.”', houses: { linder: 1, muller: 1 } },
      { t: '“It’s one race.”', houses: { beowulf: 1 }, m: { pressure: 2 } },
    ] },
  { id: 'ch.prov.beat', tier: 4, when: (g, p) => p.ch === 'providence' && p.chBeat,
    q: 'Godolphin say Strike Providence is the best middle-distance runner in the world. Is she?',
    a: [
      { t: '“No.”', houses: { beowulf: 2, auzmuerzer: -1 } },
      { t: '“She might be, at 2,000 meters.”', houses: { asche: 1, schulz: 1 }, then: ['The man from Godolphin in the back row writes that down very carefully.'] },
      { t: '“Godolphin say a lot of things.”', houses: { geriat: 2, fritz: -1 } },
    ] },
  { id: 'ch.prov.lost', tier: 4, when: (g, p) => p.ch === 'providence' && p.chLost,
    q: 'Strike Providence beat you, like Godolphin said she would. Is she the best in the world now?',
    a: [
      { t: '“At this distance, today.”', houses: { asche: 1, schulz: 1 } },
      { t: '“Ask me at the next one.”', houses: { beowulf: 1, fritz: 1 }, m: { pressure: 2 } },
      { t: '“No.”', houses: { beowulf: 2, fritz: -2 }, then: ['It looks bad, after losing to her. Margarethe Fritz will be on the phone by tonight.'] },
    ] },
  { id: 'ch.orf.beat', tier: 4, when: (g, p) => p.ch === 'orfevre' && p.chBeat,
    q: 'Orfevre said you’d never had to beat her. You just did. What do you say to her?',
    a: [
      { t: '“Now I have.”', houses: { beowulf: 2, fritz: 1 } },
      { t: '“She’s used to second.”', houses: { beowulf: 2, schulz: -1, fritz: -1 }, m: { honor: -1 }, then: ['Margarethe Fritz asked you not to answer her in public. She’ll have read it by tonight.'] },
      { t: '“She ran well.”', houses: { schulz: 2, fritz: 2, beowulf: -1 }, then: ['It isn’t what they wanted. They write it down anyway.'] },
    ] },
  { id: 'ch.orf.lost', tier: 4, when: (g, p) => p.ch === 'orfevre' && p.chLost,
    q: 'Orfevre says now you know what second feels like. Does she have a point?',
    a: [
      { t: '“Yes.”', houses: { schulz: 1, asche: 1 }, m: { pressure: 1 } },
      { t: '“Once.”', houses: { beowulf: 2 }, m: { pressure: 2 } },
      { t: '“Watch the tape. She had the rail.”', houses: { muller: 2, fritz: -1 }, then: ['It sounds like an excuse, and it kind of is one.'] },
    ] },
  { id: 'venus.gone', tier: 4, when: (g) => !!(g.state.flags.venusLeft || g.state.flags.sic_venus),
    q: 'Do you have anything to say about Venus Paques?',
    a: [
      { t: '“No.”', houses: { beowulf: 1, schulz: -1 } },
      { t: '“She was the second-best runner in the world.”', houses: { schulz: 2, fritz: 1, beowulf: -2 } },
      { t: '“She should be here.”', houses: { schulz: 1, fritz: -2 }, m: { pressure: 3 }, then: ['You didn’t mean to say it. The whole room heard it.'] },
    ] },

  // ── the race's own news ──
  { id: 'streak.broke', tier: 3, when: (g, p) => p.broke >= 5,
    q: 'That’s the end of a {broke}-race run. How does it feel?',
    a: [
      { t: '“Like losing.”', houses: { schulz: 1, fritz: 1 } },
      { t: '“I don’t count them. You do.”', houses: { beowulf: 1, asche: 1, fritz: -1 } },
      { t: '“I’ll start another one.”', houses: { beowulf: 2, schulz: -1 }, m: { pressure: 2 } },
    ] },
  { id: 'record', tier: 3, when: (g, p) => !!p.record,
    q: 'Nobody has ever won the {race} by more. {record} lengths. Did you mean to?',
    a: [
      { t: '“Yes.”', houses: { beowulf: 2, schulz: -1 } },
      { t: '“They let me go at the thousand.”', houses: { muller: 2 }, then: ['player: They let me go at the thousand. Nobody wanted to be the one who chased me.'] },
      { t: '“Ask Linder. He set the splits.”', houses: { linder: 2, beowulf: -1 } },
    ] },
  { id: 'house.won', tier: 3, when: (g, p) => !!p.house && p.won,
    q: '{house} asked for this race. Does the committee pick your races now?',
    a: [
      { t: '“The house picks its races. It always has.”', houses: { geriat: 2, fritz: -1 } },
      { t: '“I’d have run it anyway.”', houses: (g, p) => mix({ beowulf: 1 }, p.house, -2) },
      { t: '“They asked for it. I won it.”', houses: (g, p) => mix({ schulz: -1 }, p.house, 3) },
    ] },
  { id: 'house.lost', tier: 3, when: (g, p) => !!p.house && !p.won,
    q: '{house} asked for this race. What do you tell them tonight?',
    a: [
      { t: '“That I lost it.”', houses: (g, p) => mix({ schulz: 1 }, p.house, 1) },
      { t: '“That’s between me and the house.”', houses: { fritz: 2, geriat: 1 } },
      { t: '“Nothing. They watched it.”', houses: (g, p) => mix({ beowulf: 1 }, p.house, -2) },
    ] },
  { id: 'mother.first', tier: 3, when: (g) => firstSince(g),
    q: 'This is your first big race since your mother died. Who did you run it for?',
    a: [
      { t: '“The house.”', houses: { geriat: 2, beowulf: 1 } },
      { t: '“Her.”', houses: { schulz: 2, fritz: 1 }, m: { worth: 1 }, then: ['You haven’t said that out loud before, not to anyone. You stop there.'] },
      { t: '“She’d have asked about my last 400.”', houses: { asche: 1, linder: 1 } },
    ] },
  { id: 'streak.zz', tier: 3, when: (g, p) => !!p.zz,
    q: 'Fifteen in a row. That’s one more than your grandmother. Has she called?',
    a: [
      { t: '“She wrote.”', houses: { geriat: 2 } },
      { t: '“It’s still her record. Mine’s just longer.”', houses: { beowulf: 1, geriat: -1 } },
      { t: '“Ask her.”', houses: { fritz: 1 } },
    ] },
  { id: 'streak.ten', tier: 3, when: (g, p) => p.milestone >= 10,
    q: 'That’s {n} in a row. Do you ever think about losing?',
    a: [
      { t: '“No.”', houses: { beowulf: 1, geriat: 1 } },
      { t: '“Every race.”', houses: { schulz: 1, asche: 1 }, m: { pressure: -2 }, then: ['It’s true. It feels better to have said it.'] },
      { t: '“I think about the next race.”', houses: { fritz: 1 } },
    ] },
  { id: 'row', tier: 3, when: (g, p) => p.row >= 2,
    q: 'You’ve won the {race} {row} years running. Is anyone going to take it off you?',
    a: [
      { t: '“Not this year.”', houses: { beowulf: 1 } },
      { t: '“Somebody will. Not yet.”', houses: { schulz: 1, asche: 1 } },
      { t: '“It’s the house’s race now.”', houses: { geriat: 2, fritz: -1 }, then: ['The organizers in the front row don’t like that at all.'] },
    ] },

  // ── her life ──
  { id: 'war.racing', tier: 2, when: (g) => atWar(g),
    q: 'Germany is at war with France. Should the Head of House König be racing?',
    a: [
      { t: '“The house races. That’s what it’s for.”', houses: { geriat: 2, schulz: -1 } },
      { t: '“The purse goes to the army.”', houses: { beowulf: 2, fritz: 1 } },
      { t: '“I’m not a soldier.”', houses: { schulz: 1, beowulf: -2 } },
    ] },
  { id: 'war.paying', tier: 2, when: (g) => atWar(g),
    q: 'Is House König paying for the war?',
    a: [
      { t: '“Yes.”', houses: { beowulf: 2, fritz: -2 }, then: ['Margarethe Fritz finds out from the evening news.'] },
      { t: '“Ask the Chancellor.”', houses: { fritz: 2 } },
      { t: '“I’m here about the race.”', houses: { asche: 1 } },
    ] },
  { id: 'war.matter', tier: 2, when: (g, p) => atWar(g) && !p.won,
    q: 'People are dying at the front. Does a race even matter?',
    a: [
      { t: '“No.”', houses: { schulz: 2, beowulf: -1, geriat: -1 } },
      { t: '“It matters to the house.”', houses: { geriat: 2, schulz: -1 } },
      { t: '“That’s why I run it.”', houses: { beowulf: 2 }, then: ['You don’t know what you meant by it. They print it on the front page.'] },
    ] },
  { id: 'luft.field', tier: 2, when: (g, p) => !!p.cast.luft,
    q: (g, p) => `Your sister was in the field today. She finished ${ord(p.cast.luft)}. Do you two talk?`,
    a: [
      { t: '“No.”', houses: { geriat: 1, beowulf: 1 }, bond: { luft: -1 } },
      { t: '“She’s my sister.”', houses: { schulz: 1, geriat: -2, beowulf: -1 }, bond: { luft: 2 } },
      { t: '“She’s a good runner. Ask her.”', houses: { fritz: 1 } },
    ] },
  { id: 'luft.exile', tier: 2, when: (g, p) => !post(g) && !p.cast.luft,
    q: 'Is it true your sister was sent away from the house?',
    a: [
      { t: '“That’s the house’s business.”', houses: { geriat: 2, fritz: 1 } },
      { t: '“Yes.”', houses: { fritz: -2, schulz: 1 } },
      { t: '“She’s at Tracen. Ask her yourself.”', houses: { fritz: 1, geriat: -1 } },
    ] },
  { id: 'partner.caviar', tier: 2, when: (g) => g.state.flags.partner === 'caviar',
    q: 'Black Caviar was at the rail when you came in. Is there something we should know?',
    a: [
      { t: '“She’s a friend.”', houses: { geriat: 1, fritz: 1 }, bond: { caviar: -1 } },
      { t: '“Yes.”', houses: { schulz: 1, geriat: -2 }, bond: { caviar: 2 }, then: ['Caviar is going to see her own face on the back page tomorrow, and she’s going to hate it.'] },
      { t: '“Next question.”', houses: { fritz: 1 } },
    ] },
  { id: 'partner.venus', tier: 2, when: (g) => g.state.flags.partner === 'venus' && !g.state.flags.venusLeft,
    q: 'Miss Paques was waiting at the rail for you. Is there something between the two of you?',
    a: [
      { t: '“We’re rivals.”', houses: { fritz: 2 }, bond: { venus: -1 } },
      { t: '“Ask her. She’ll tell you.”', houses: { fritz: -2, schulz: 1 }, bond: { venus: 2 }, then: ['They ask her. She tells them, for twenty minutes.'] },
      { t: '“No.”', houses: { geriat: 1 }, bond: { venus: -2 } },
    ] },
  { id: 'committee', tier: 2, when: (g) => { const min = C.yearMinimum(g); return C.average(g) < (min != null ? min + 5 : 60); },
    q: 'There’s talk the committee is unhappy with you. Is House König in trouble?',
    a: [
      { t: '“No.”', houses: { fritz: 1 } },
      { t: '“The committee is always unhappy. That’s what it’s for.”', houses: { beowulf: 1, schulz: 1, geriat: -1 } },
      { t: '“Who told you that?”', houses: { beowulf: 2, fritz: -2 }, then: ['Heinrich Beowulf will want to know that too. Somebody on the committee is talking.'] },
    ] },
  { id: 'head.young', tier: 2, when: (g) => !!g.state.flags.head && !atWar(g),
    q: 'You’re the youngest head of a racing house in Europe. Is it too much?',
    a: [
      { t: '“No.”', houses: { beowulf: 1, geriat: 1 } },
      { t: '“Some weeks.”', houses: { schulz: 2, beowulf: -1 }, m: { pressure: -2 } },
      { t: '“My grandmother was Head at thirty-four. Nobody asked her.”', houses: { geriat: 2 } },
    ] },
  { id: 'mother.won', tier: 2, when: (g, p) => dead(g) && !firstSince(g) && p.won,
    q: 'What would your mother have said about today?',
    a: [
      { t: '“That I left it late.”', houses: { linder: 1, asche: 1 } },
      { t: '“Nothing. She’d have nodded.”', houses: { schulz: 1, geriat: 1 } },
      { t: '“Ask her.”', houses: { beowulf: 1, fritz: -2 }, m: { honor: -1 }, then: ['The room goes quiet. Somebody in the back row says “Goddesses.”'] },
    ] },
  { id: 'mother.lost', tier: 2, when: (g, p) => dead(g) && !firstSince(g) && !p.won,
    q: 'Would your mother have been disappointed?',
    a: [
      { t: '“Yes.”', houses: { schulz: 1 }, m: { pressure: 2 } },
      { t: '“She’d want to know why. So do I.”', houses: { linder: 1, asche: 1 } },
      { t: '“Don’t use her for a headline.”', houses: { schulz: 2, beowulf: 1, fritz: -1 } },
    ] },
  { id: 'streak.chase', tier: 2, when: (g, p) => p.won && p.streak >= 5 && p.streak <= 13,
    q: '{n} in a row. Your grandmother’s house record is fourteen. Are you going after it?',
    a: [
      { t: '“It’s her record. I’m not chasing it.”', houses: { geriat: 2 } },
      { t: '“Yes.”', houses: { beowulf: 1, fritz: 1 }, m: { pressure: 2 } },
      { t: '“She’d tell you to ask about the race.”', houses: { asche: 1, geriat: 1 } },
    ] },
  { id: 'japan', tier: 2, when: (g, p) => !post(g) && p.won,
    q: 'Is Japan what you expected?',
    a: [
      { t: '“The tracks are harder.”', houses: { muller: 1, linder: 1 } },
      { t: '“The food’s good.”', houses: { schulz: 1, fritz: 1, geriat: -1 } },
      { t: '“I’m here to race.”', houses: { geriat: 1, beowulf: 1 } },
    ] },

  // ── any race ──
  { id: 'win.line', tier: 1, when: (g, p) => p.won,
    q: 'How did it feel at the line?',
    a: [
      { t: '“Tired.”', houses: { schulz: 1 } },
      { t: '“Like I planned it.”', houses: { muller: 1, asche: 1 } },
      { t: '“It was a race.”', houses: { beowulf: 1, fritz: -1 } },
    ] },
  { id: 'win.doubt', tier: 1, when: (g, p) => p.won,
    q: 'Was there a moment you thought you’d lose?',
    a: [
      { t: '“No.”', houses: { beowulf: 1 } },
      { t: '“At the 400. Then I didn’t.”', houses: { fritz: 1, schulz: 1 } },
      { t: '“When I saw the draw.”', houses: { muller: 1, asche: 1 } },
    ] },
  { id: 'win.next', tier: 1, when: (g, p) => p.won,
    q: 'What’s next?',
    a: [
      { t: '“The next race.”', houses: { asche: 1 } },
      { t: '“Home. I want to sleep.”', houses: { schulz: 2, beowulf: -1 } },
      { t: '“Training on Tuesday.”', houses: { linder: 2 } },
    ] },
  { id: 'win.crowd', tier: 1, when: (g, p) => p.won,
    q: 'The crowd was chanting your name in the straight. Could you hear it?',
    a: [
      { t: '“No.”', houses: { beowulf: 1 } },
      { t: '“Yes. Tell them thank you.”', houses: { fritz: 2, schulz: 1, geriat: -1 } },
      { t: '“I could hear my boots.”', houses: { geriat: 1, linder: 1 } },
    ] },
  { id: 'win.worry', tier: 1, when: (g, p) => p.won,
    q: 'Who in the field worried you?',
    a: [
      { t: '“Nobody.”', houses: { beowulf: 2, schulz: -1 } },
      { t: '“The one who came second.”', houses: { muller: 1 } },
      { t: '“The one on my outside. She didn’t know where she was going.”', houses: { muller: 1, asche: 1 } },
    ] },
  { id: 'loss.what', tier: 1, when: (g, p) => !p.won,
    q: 'What happened out there?',
    a: [
      { t: '“I lost.”', houses: { schulz: 1 } },
      { t: '“I went too early.”', houses: { linder: 1, asche: 1, beowulf: -1 } },
      { t: '“Watch the tape.”', houses: { muller: 2, fritz: -1 } },
    ] },
  { id: 'loss.slip', tier: 1, when: (g, p) => !p.won,
    q: 'Is the world No.1 slipping?',
    a: [
      { t: '“It’s one race.”', houses: { beowulf: 1 } },
      { t: '“Ask me in a month.”', houses: { fritz: 1 }, m: { pressure: 1 } },
      { t: '“Maybe.”', houses: { schulz: 1, beowulf: -2, fritz: -2 }, m: { pressure: -2 }, then: ['It’s the truest thing you’ve ever said to a reporter. Fritz is going to kill you.'] },
    ] },
  { id: 'loss.change', tier: 1, when: (g, p) => !p.won,
    q: 'Will you change anything?',
    a: [
      { t: '“No.”', houses: { geriat: 2, linder: -1 } },
      { t: '“The last 400.”', houses: { linder: 2 } },
      { t: '“Everything.”', houses: { asche: 1, geriat: -1 }, m: { stress: 2 } },
    ] },
  { id: 'loss.knew', tier: 1, when: (g, p) => !p.won,
    q: 'You finished {place}. When did you know?',
    a: [
      { t: '“At the 400.”', houses: { muller: 1 } },
      { t: '“At the gate.”', houses: { asche: 1 }, m: { pressure: 1 } },
      { t: '“When you told me.”', houses: { beowulf: 1, fritz: -1 } },
    ] },
];

export const PRESS_INTRO = {
  program: [
    'The press room under the stand: a long table, and more cameras than chairs.',
    'They sit you at the long table with a microphone and a bottle of water nobody opens.',
    'The press room is hot. Thirty reporters, and the Tracen press officer standing behind your chair with a list.',
  ],
  post: [
    'The press tent behind the stand. The German papers have the front row, and they don’t let anyone else have it.',
    'The house crest is on a card in front of your chair. The press officer from House Fritz stands behind you.',
    'The press room is full. Half of them are foreign, and they all want the same picture.',
  ],
};
export const PRESS_LATE = [
  'The papers have wanted a word since the {race}. House Fritz sets it up for the morning, in a hotel room with the curtains shut.',
  'A reporter has been waiting outside the gate since the {race}. You stop for one question.',
  'House Fritz promised the papers ten minutes about the {race}. You give them five.',
];
export const SILENCE = [
  'You just look at them until they sit down.',
  'You get up and leave. The cameras follow you all the way to the door.',
  'You don’t answer. After a while the press officer says thank you, everyone, and that’s it.',
  'You wait. Somebody asks the same question again, slower, in case you didn’t understand it.',
];

// ── on race day, in the paddock (random; `back` once she's lost to König before) ──
export const MEET = {
  venus: {
    first: [
      ['Venus Paques finds you at the rail before the parade. She’s already waving.', 'venus: König! I told everybody I will beat you today. In two languages.', 'player: I read it.', 'venus: Was it a good quote? My German is better in the papers. They fix it.'],
      ['Venus shakes the starter’s hand before the race this time, as well as after. Then she comes over and shakes yours, in both of hers.', 'venus: For luck. Mine, not yours.'],
    ],
    back: [
      ['venus: I practiced the thousand. Every day. It hurts so much!', 'player: Good.', 'venus: Good! You said good. I’m going to tell Maman.'],
      ['venus: Last time you beat me at the four hundred. Today I go with you at the thousand. Don’t be angry.', 'player: I won’t be angry. You’ll be tired.'],
    ],
  },
  manowar: {
    first: [
      ['Man O’ War walks the length of the paddock rail to get to you, with a camera crew walking backwards in front of her.', 'manowar: Say hi to Sunday Sports, Bavaria!', 'player: No.', 'manowar: She said no! Put that in!'],
      ['manowar: I told the whole country I’m beating you today. The whole country. My mom called.', 'player: Then you should have told her you’d be second.', 'manowar: Oh, you are SO dead.'],
    ],
    back: [
      ['manowar: I’ve been doing your thing. The thousand. Lowkey it sucks.', 'player: It does.', 'manowar: Why do you DO it?'],
      ['manowar: Okay. New me. I’m not going early. I’m going at the exact right time.', 'player: When’s that?', 'manowar: I’ll know it when I see it!'],
    ],
  },
  flight: {
    first: [
      ['Flight is in the paddock with a clipboard instead of warming up.', 'flight: I timed your last three races. Your last 200 is twelve point one. Mine’s eleven point six.', 'player: Then stay with me until the 200.', 'flight: …Yeah. That’s the problem.'],
      ['flight: I didn’t mean it the way they printed it.', 'player: How did you mean it?', 'flight: Exactly the way they printed it. Leave me alone. Good luck.'],
    ],
    back: [
      ['flight: I fixed my start. I built a thing for it. Don’t ask.', 'player: I wasn’t going to.', 'flight: You could ask a little.'],
      ['Flight doesn’t look at you in the paddock. She’s doing sums on the back of her hand in pen, and her ears are flat.'],
    ],
  },
  providence: {
    first: [
      ['Strike Providence nods to you at the rail. Godolphin blue, very neat, not a hair out of place.', 'providence: Miss König. My manager says things to the papers. I’d rather just run.', 'player: Then run.', 'providence: That’s rather what I told him.'],
      ['providence: I wanted to say it to you before, so it’s fair. This distance is mine, not yours.', 'player: It’s the same distance for everyone.', 'providence: Yes. Well. We’ll see.'],
    ],
    back: [
      ['providence: You beat me last time. I’ve watched it eleven times.', 'player: Only eleven?', 'She almost laughs. She turns it into a cough.'],
      ['Strike Providence is already at the rail when you come out, waiting for you to look over. When you do, she touches her cap.'],
    ],
  },
  orfevre: {
    first: [
      ['Orfevre doesn’t come to you. She stands at her own place and waits for you to look over, and when you do, she lifts her chin.', 'orfevre: Twice second to Venus. Not to you as well.', 'player: Then don’t be.'],
      ['orfevre: You run like a soldier. Same pace, same line, every time. It’s very dull to watch.', 'player: It’s not for watching.', 'orfevre: Everything I do is for watching.'],
    ],
    back: [
      ['orfevre: Once is a mistake.', 'player: Whose?', 'She doesn’t answer that. She goes to the gate first, ahead of everyone.'],
      ['Orfevre walks past you in the paddock close enough to brush your sleeve. She doesn’t say anything this time, and you can see her hands are shaking.'],
    ],
  },
};

// ── the declarations: one turn scene for each (spotlight.js passes the conditions in) ──
export function declarations({ chDue, chBack, declared, stakes }) {
  const ev = (id, title, sub, first, back) => ({
    id: `konig.spot.ch.${id}`, trigger: 'turn', once: false, priority: 9, group: 'spotlight',
    when: chDue(id), title, sub,
    beats: [{ if: chBack, then: back, else: first }, declared, stakes],
  });
  return [
    ev('flight', 'THE COMMON ROOM', 'Agnes Flight, on television', [
      'Agnes Flight is on the evening sports show, talking about you.',
      'Everybody in the Dormitory B common room has stopped to watch. They’ve got her in a folding chair after a trial at Nakayama, still in her number cloth, and she won’t look at the camera.',
      'reporter: The big races this spring. You’ll be meeting Zugzwang König.',
      'flight: Yeah. I know. I’ve done her numbers. Her last 200 is slow. Everyone’s so scared of her that nobody checked, so I checked.',
      'reporter: So you think you can beat her?',
      'flight: I don’t think anything. I worked it out.',
      'The whole common room turns around to look at you.',
      { prompt: 'Somebody turns the volume up.', choice: [
        { text: '“Twelve point one.”', do: { rivalry: { flight: 3 } },
          then: ['player: Twelve point one. My last 200. She’s right.', 'Nobody knows what to do with that. Somebody turns the volume back down.'] },
        { text: 'Go upstairs.', then: ['You go up to 216. You can still hear the television through the floor.'] },
      ] },
      '~ At midnight, three mails from Flight.',
      '~ “i didnt say slow”',
      '~ “i said slower than me”',
      '~ “nvm”',
      { do: { meet: ['flight'], rivalry: { flight: 4 } }, silent: true },
    ], [
      'Agnes Flight is on the sports show again.',
      'This time she brought a sheet of graph paper, and she holds it up to the camera for the whole interview. Nobody can read it.',
      'flight: She beat me at the 200 last time. I fixed that. I’m not saying how.',
      'reporter: Do you have a message for her?',
      'flight: Tell her good luck. No. Don’t tell her that. Cut that bit.',
      'They don’t cut it.',
      '~ Three mails, after midnight.',
      '~ “they didnt cut it”',
      '~ “i did mean it though”',
      '~ “nvm”',
      { do: { rivalry: { flight: 3 }, bond: { flight: 1 } }, silent: true },
    ]),

    ev('manowar', 'SUNDAY SPORTS', 'Man O’ War, on television', [
      'Man O’ War is on Sunday Sports, talking about you.',
      'She’s on the couch in a sequined jacket, and the host hasn’t finished a single question yet.',
      { if: { flag: 'mowFriend' }, then: [
        'manowar: Zugzwang König is my best friend. Put that on TV. And I’m beating her anyway, every big race she runs this season, because that’s what friends are for.',
        'The host asks if König knows.',
        'manowar: She does now! Hi, Bavaria!',
        '~ “sorry not sorry”',
        '~ “ok a little sorry”',
      ], else: [
        { if: { any: [{ flag: 'mowBored', gte: 2 }, { flag: 'mowDropped' }] }, then: [
          'manowar: Honestly? She’s boring. She wins, she says “yes,” she goes home. Every week. Somebody has to make her season interesting, so it’s gonna be me. Every big race she runs, I’m in it.',
          'The host laughs. Man O’ War doesn’t.',
          'manowar: I’m serious! Bavaria, if you’re watching, this is your wake-up call. Wake up!',
          '~ “dont be mad bro”',
          '~ “ur still boring tho”',
          '~ “prove me wrong”',
        ], else: [
          'manowar: Okay, so. Zugzwang König. Number one in the world. Love her. She’s like two meters tall, it’s crazy.',
          'manowar: But here’s the thing. This season, every big race she runs, I’m in it. Every single one. I told my trainer already. My trainer cried.',
          'The host asks if that’s a challenge.',
          'manowar: It’s a promise, babe. Bavaria, if you’re watching, hi! You’re going down!',
          'She waves at the camera with both hands until they cut to the weather.',
          '~ “did u see”',
          '~ “i looked SO good”',
        ] },
      ] },
      { do: { meet: ['manowar'], rivalry: { manowar: 4 } }, silent: true },
    ], [
      'Man O’ War is back on Sunday Sports. She lost to you last time, and she brings it up before the host can.',
      'manowar: Yeah, yeah, she beat me. Whatever. I’ve been training like a freak since. Doubles. I’m a whole new girl.',
      'manowar: So, same deal. Every big race. Bavaria, I know you’re watching!',
      '~ “round 2 bro”',
      { do: { rivalry: { manowar: 3 } }, silent: true },
    ]),

    ev('venus', 'THE PAPERS', 'Venus Paques', [
      { if: { phase: 'post' }, then: [
        'Venus Paques has told the papers she’s coming for you this season.',
        'It’s in the Munich papers in the morning, with a photograph of her in the yard at Versailles, laughing, with her arms out.',
        '~ “Now König is home, I can race her every month. I’m so happy. I will beat her this season, and then she teaches me. I keep telling her about the deal.”',
        'House Fritz has clipped it and sent it up with the post. Margarethe Fritz has written one word across the top: Good.',
      ], else: [
        'Venus Paques has told the papers she’s coming to Japan for your races.',
        'It’s on the back page of the sports paper in the cafeteria, under a photograph of her laughing at a press conference in Paris. Somebody has circled it in red pen and left it at your seat.',
        '~ “König is the best in the world. I love to race her. This season I will beat her, and then she has to teach me. That’s the deal. She doesn’t know about the deal yet.”',
        { if: { met: 'venus' }, then: [
          'That evening the lobby phone rings at eight, and it’s for you.',
          'venus: König! You saw the paper? It’s a good photo. I look like I’m screaming.',
          'player: You are screaming.',
          'venus: Because I was happy! So. You’re in the big races? All of them? If you’re not, it’s very embarrassing for me.',
          'player: I’m entered.',
          'venus: Then I’m entered too! Bonne nuit!',
          'She hangs up before you can say anything else.',
        ] },
      ] },
      { do: { rivalry: { venus: 4 } }, silent: true },
    ], [
      'Venus Paques has told the papers she’s coming for you again.',
      '~ “Last time König beat me. It was wonderful, I learned so much. I practiced the thousand like she does. It hurts! This time I think it will be me.”',
      { if: { met: 'venus' }, then: [
        'She calls that night to make sure you read it.',
        'venus: Did you read it? I said the thousand. In the paper! Now everyone knows you taught me.',
        'player: I didn’t teach you.',
        'venus: A little bit you did.',
      ] },
      { do: { rivalry: { venus: 3 } }, silent: true },
    ]),

    ev('providence', 'GODOLPHIN', 'A statement', [
      'Godolphin have put out a statement about you.',
      { if: { phase: 'post' }, then: [
        'Their racing manager read it to the press at Newmarket: Strike Providence is the best middle-distance runner in the world, and this season she’ll prove it against Zugzwang König, in every big race König runs.',
      ], else: [
        'Their racing manager read it to the press in Tokyo: Strike Providence is the best middle-distance runner in the world, and this season she’ll prove it against Zugzwang König, in every big race König runs.',
      ] },
      'Strike Providence stood beside him while he read it, in Godolphin blue, and looked at the floor the whole time.',
      'Linder reads it twice over breakfast.',
      'linder: She’s good at 2,000 meters. Better than you at 2,000, on paper.',
      'player: On paper.',
      'linder: I’m telling you now so you don’t find out on the day.',
    ], [
      'Godolphin have put out another statement. It’s one line this time: Strike Providence will race Zugzwang König again this season.',
      'There’s a photograph with it. Providence is looking at the camera this time.',
    ]),

    ev('orfevre', 'THE FRENCH PAPERS', 'Orfevre', [
      'Orfevre has said something about you to the French papers.',
      'She’s Japan’s runner in France: twice second to Venus Paques in the Arc, and she has never said a kind word about anybody in public.',
      'House Fritz faxes the translation up to your study.',
      '~ “König is the champion of Germany and of Japan. She has never had to beat me. This season she will try, and she will learn what second feels like. I know it very well.”',
      'Margarethe Fritz has written across the top in pen: Do not answer this in public.',
    ], [
      'Orfevre has said something about you to the French papers again.',
      '~ “She beat me. Once is a mistake. I don’t make the same one twice.”',
      'Margarethe Fritz hasn’t written anything on it this time. She’s just underlined it.',
    ]),
  ];
}
