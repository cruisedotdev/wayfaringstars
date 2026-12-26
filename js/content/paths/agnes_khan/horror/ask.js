// What she can ask on the last night, and what's written on the paper that comes back (Agnes Khan; docs/khan/HORROR17.md).
//
//   visitor(c, { id, real, rand, broken, used }) → { id, real, who, told, name, hello, asks: [{ id, rule, q, know, a }] }     told: she's seen the correction (the third tape)
//     broken: the rules (1 to 4) that this one breaks. Somebody real never breaks any of them.
//
// Each question tries one of the four rules off the tapes (tapes.js), and everybody who could be out there has an answer to each of
// them that keeps the rule. When it isn't really her, and it's a rule that she breaks, it's one of `bad` instead. So one question
// can be answered well by anybody, and all four can't. know: what Khan knows about it, and it's written under the question.
//
// In an answer: {t} the player's own clock, {about} the same but a few minutes out, {W} what day it is there, {V} a different day,
// {N} the right number, {M} a wrong one, {S} what she said to herself in the corridor, {G} what went on the table. {n} {m} in small letters.
import { hor, had, givenLabels } from '../horror_mech.js';
import { called } from './door.js';

export const RULES = [
  { n: 1, t: 'A real person answers what you asked.' },
  { n: 2, t: 'A real person gets small things wrong.' },
  { n: 3, t: 'A real person wants something.', more: 'They told you that this one’s wrong. It isn’t.' },
  { n: 4, t: 'A real person only knows what you told her.' },
];

const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth'];
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const races = (c) => c.game.state.career?.races || []; const wins = (c) => races(c).filter((r) => r.place === 1).length;
const list = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]);
const NEVER = 'You’ve never told anybody.';

export const ASK = [
  // ── one: she answers what you asked ──
  { id: 'time', rule: 1, q: 'What time is it?',
    bad: ['It’s late. You must be so tired.', 'There’s plenty of time. Open the door.', 'It doesn’t matter what time it is in there, does it?'],
    say: { luft: 'Like {about}? My phone’s dead', zange: 'I think {about}. The clock at station say it, but I walk since', flight: '{about}! no, later than that, my watch has frozen solid', flora: 'Oh I don’t know!! About {about}? I ran for the last bus!', caviar: 'Um, {about}?? I was asleep and then I wasn’t!', reddesire: 'My watch says {about}, and it is a very bad watch!', counselor: '{about}, I think? My watch still isn’t going.', emee: 'About {about}. The boy in the shop has gone home.' } },
  { id: 'ate', rule: 1, q: 'What did you have for dinner?',
    bad: ['You’re the one who hasn’t eaten.', 'Don’t worry about me. Have you slept?', 'We can talk about that when you’ve let me in.'],
    say: { luft: 'Curry bread. I’ve got half of it left, it’s kind of wet', zange: 'Rice and one egg. I drop the other egg', flight: 'half an onigiri. the other half is in my pocket and it has lint on it', flora: 'Toast!! And the end of Flight’s curry, but don’t tell her!', caviar: 'Cereal! I had three bowls because I was scared!', reddesire: 'A pudding! It was not my pudding. I shall confess it on Sunday.', counselor: 'Half a cheesecake. I was going to save it for the morning.', emee: 'Soup. It was the old goat. She was tough.' } },
  { id: 'came', rule: 1, q: 'How did you get here?',
    bad: ['I’m here now. That’s all that matters.', 'I was never very far away, Khan.', 'You wanted somebody to come, so I came.'],
    say: { luft: 'Walked. The trains have stopped, dude', zange: 'Two train and then I run. One man shout at me', flight: 'on a bicycle that i have IMPROVED. it hasn’t got any brakes now', flora: 'The last bus! I fell asleep and I had to walk back from the next stop!', caviar: 'I ran up the stairs with my eyes shut! I hit the wall twice!', reddesire: 'By bus! I was sick on it, but only a little!', counselor: 'In a taxi. He’s still downstairs with the meter running.', emee: 'In a van, and then in another van. My back hurts.' } },
  { id: 'lock', rule: 1, q: 'Did you lock your door when you left?',
    bad: ['You don’t have to be scared any more.', 'You always worry so much about other people.', 'Locks don’t matter, Khan. Open the door.'],
    say: { luft: 'No. Fuck. No, I didn’t', zange: 'I lock it. Then I go back and look. Then I go back again', flight: 'it has four locks and i did three of them', flora: 'I think so?? Oh no. Did I turn the stove off??', caviar: 'Yes! And then I put a chair against it, but I was outside, so it fell over!', reddesire: 'There is no lock! We have never had a lock!', counselor: 'I pulled it shut behind me, and my keys are on the kitchen table.', emee: 'It’s a ger. It hasn’t got a lock.' } },
  { id: 'socks', rule: 1, q: 'What color are your socks?',
    bad: ['You always did notice the small things.', 'I’d much rather talk about you.', 'Come out here and you can see for yourself.'],
    say: { luft: 'Black? I think one’s navy. Why', zange: 'White. They are gray now, from the snow', flight: 'i am wearing one sock and it is yellow', flora: 'Green! There’s a hole in the left one and my toe’s come out!', caviar: 'They’ve got ducks on!! Please open the door!!', reddesire: 'They were white this morning, and then there was a puddle.', counselor: 'I haven’t got any on. I came out in my slippers.', emee: 'Brown. I knitted them. They’re ugly.' } },
  { id: 'snow', rule: 1, q: 'Is it still snowing?',
    bad: ['You don’t have to think about outside.', 'You’ve been cold for such a long time.', 'You could come out and look at it with me.'],
    say: { luft: 'Yeah. It’s going down my neck', zange: 'Yes. It is big ones now', flight: 'of course it is! it’s going sideways!', flora: 'Yes!! It’s so pretty and I can’t feel my face!!', caviar: 'Yes, and somebody’s left the window open out here and it’s coming in!!', reddesire: 'It is! I have eaten some!', counselor: 'It is, and it’s settling, so I don’t know how I’ll get home.', emee: 'You call this snow?' } },

  // ── two: she gets small things wrong ──
  { id: 'met', rule: 2, q: 'How did we meet?',
    know: { luft: 'She’d just moved into Room 214, and you hadn’t eaten for three days.', zange: 'You banged on the door of Room 6.', flight: 'You were four, and you bit her sister.', flora: 'You were four, and she took a frog off you, so you bit her.', caviar: 'You both had orange juice, and she told you that she could hear your drum.', reddesire: 'You wrote to each other for years, and then you met her off the night train.', counselor: 'She came on a Monday. She’d had toast.', emee: 'She came and got you in the winter that you were six.' },
    bad: { luft: ['It was in January, in Room 214. You hadn’t eaten for three days, and you hadn’t slept for two of them.'], zange: ['You knocked on Room 6 eleven times with the side of your fist. It was the third floor.'], flight: ['You were four. I was on the stairs, and I counted the marks when you bit her. There were nine.'], flora: ['You were four. The frog had three spots on its back, and you cried for nineteen minutes.'], caviar: ['It was orange juice, and there were two pieces of ice in yours. I asked if you were the one with the drum.'], reddesire: ['The night train was four minutes late, and I had a hat on, and you shouted my name nine times.'], counselor: ['It was a Monday, at seven minutes to ten. I’d burned the toast. You asked me four questions, and I got all of them right.'], emee: ['It was the winter that you were six. You had one mitten on, and you didn’t say a word until April.'] },
    say: { luft: 'You hadn’t eaten for like a week and you were being really weird about it', zange: 'You hit my door. Room nine. I think it is police', flight: 'you bit my sister! you were three! no. five!', flora: 'You bit me!! You were five and you had a toad!!', caviar: 'There was cake! And I asked you if you could hear my drum! No, that’s the wrong way around!', reddesire: 'It was at the airport! I had a hat on! Did I have a hat on?', counselor: 'You asked me what I’d had for breakfast, through the door. It was cereal, wasn’t it?', emee: 'You were seven, and you were all bones, and you bit a goat.' } },
  { id: 'won', rule: 2, q: 'How many races have I won?', num: (c) => wins(c), know: (n) => (n ? `You’ve won ${NUM[n] || n}.` : 'You haven’t won any.'), word: (n) => NUM[n] || String(n),
    bad: ['{N}. I could tell you what the weather was like at every one of them.', '{N}, and you counted them again before you went to sleep.', '{N}. You’ve never once been happy about it.'],
    say: { luft: '{M}? You tell me all the time and I still don’t know', zange: 'I think {m}. I write it on my wall but I lose count', flight: '{m}. i have a chart', flora: '{M}!! Or is it more?? I’m so proud of you anyway!', caviar: 'Is it {m}?? Sorry!! I only remember the ones that I was in!', reddesire: '{M}, I should think! I kept the newspapers, but the mice got in!', counselor: 'I don’t really follow it. {M}?', emee: '{M}. The boy in the shop keeps count, and he’s an idiot.' } },
  { id: 'first', rule: 2, q: 'Where did I finish in my first race?', when: (c) => races(c)[0]?.place > 0, num: (c) => races(c)[0].place, low: 1, know: (n) => `You were ${NTH[n] || `number ${n}`}.`, word: (n) => NTH[n] || `number ${n}`,
    bad: ['{N}. You went and stood behind the stands afterwards, and nobody saw you do it.', '{N}. You still run it again in your head when you can’t sleep.', '{N}. I’d never get that wrong, Khan.'],
    say: { luft: '{M}? I mostly remember the yelling', zange: 'I am not there yet. You tell me it was {m}', flight: '{m}. you were robbed. no, hang on, that was me', flora: '{M}!! I cried!! You were so little out there!', caviar: '{M}? I was so nervous for you that I watched it through my fingers!', reddesire: '{M}! I read about it a week late!', counselor: 'It’s in your file, and I haven’t got it with me. {M}?', emee: '{M}. You rang me up and shouted it.' } },
  { id: 'age', rule: 2, q: 'How old am I?', know: 'You’re twenty.',
    bad: ['Twenty. You were six for a very long time, though.', 'You’re twenty. You look so much younger when you’re asleep.', 'Twenty. You’ll always be twenty now.'],
    say: { luft: 'Uh. Nineteen? Are you still nineteen?', zange: 'You are older than me. Twenty one?', flight: 'twenty-one. you act like you’re nine', flora: 'Nineteen! No?? Oh no, did I miss one??', caviar: 'You’re a bit older than me! Twenty-two??', reddesire: 'One does not ask! But I would say nineteen!', counselor: 'I’ve got you down as nineteen. Is that not right?', emee: 'Twenty-one. I count from before you came out.' } },
  { id: 'spell', rule: 2, q: 'How do you spell the name of my town?', know: 'It’s Mörön.',
    bad: ['Mörön. There are two dots on each of the o’s, and you press too hard when you do them.', 'M, ö, r, ö, n. You wrote it inside your boots, so that they’d know where to send you back to.', 'Mörön. I’ve seen the sign. Somebody’s shot at it.'],
    say: { luft: 'Mörrön. It’s got two r’s, right?', zange: 'Meron. I say it good but I do not write it good', flight: 'morön. one of them has the dots', flora: 'Moron?? That can’t be right!! Is that right??', caviar: 'Murun! I saw it on the map! Or was that the lake??', reddesire: 'Möröm! I have written it on every envelope!', counselor: 'I’ve got it written down as Marón. Is that not it?', emee: 'It starts with an N. The boy in the shop does the rest.' } },
  { id: 'day', rule: 2, q: 'What day is it?', know: 'It’s {W}.',
    bad: ['It’s {W}. You’ve lost count, haven’t you?', '{W}. It’s been {W} in there for a very long time.', 'It’s {W}. It was always going to be a {W}.'],
    say: { luft: '{V}? I’ve been up since yesterday, don’t ask me', zange: '{V}. They have the old bread so it is {V}', flight: '{V}. don’t argue with me', flora: 'It’s {V}!! Isn’t it?? I’ve got work in the morning!', caviar: '{V}? It was {V} when I went to bed!', reddesire: '{V}! It has felt like a {V} all day!', counselor: '{V}. I’ve put the bins out, so it had better be.', emee: '{V}. You ring on Sundays, and you didn’t ring.' } },

  // ── three: she wants something ──
  { id: 'want', rule: 3, q: 'Do you want anything?',
    bad: ['Nothing. I only want you to stop being sad.', 'I don’t want anything from you. I never have.', 'No. I’ve got everything that I need.'],
    say: { luft: 'I want to go home and I want you to come with me. And I need to pee', zange: 'I want that you come out. Also my shoe is broke', flight: 'my soldering iron! and a toilet!', flora: 'To come in!! And some tea! And a biscuit if you’ve got any!', caviar: 'I want you to turn a light on!! A normal one!!', reddesire: 'Dry socks! And a bucket, in case!', counselor: 'I want to sit down. Those stairs are awful.', emee: 'Tea with salt in it. And I want you to wash your hair.' } },
  { id: 'why', rule: 3, q: 'Why did you come here?',
    bad: ['Only for you. Everything’s for you.', 'I wanted to be near you. You don’t have to do anything.', 'There’s nothing that I need. I came to give you a rest.'],
    say: { luft: 'You’ve still got my gray sweater. And you looked like shit the last time I saw you', zange: 'You do not pick up the phone. I want to see your face', flight: 'because you have my soldering iron and i want it BACK', flora: 'Because you missed Sunday! Again! I want my Sunday back!', caviar: 'I can’t sleep without your drum! I want you to come back and be loud!', reddesire: 'I have had no letter for a month, and I want one!', counselor: 'I said that I would. I’d also like my pen back.', emee: 'To take you home. I need somebody for the roof.' } },
  { id: 'shut', rule: 3, q: 'What if I don’t open the door?',
    bad: ['Then I’ll wait. I don’t get tired.', 'That’s all right. I’ve got nowhere else to be.', 'You will, though. Take as long as you like.'],
    say: { luft: 'Then I’m going to sing until you do. I want to go home, Khan', zange: 'Then I sleep on the floor. I do not want to. It is cold', flight: 'then i will take it off its hinges. push me out a screwdriver', flora: 'Please don’t do that!! I really need the toilet!!', caviar: 'Then can I have a lamp at least?? Can you push one under??', reddesire: 'Then I shall be very cross, and I would like a blanket, please!', counselor: 'Then I’m going to need a chair out here. Have you got one?', emee: 'Then I’ll kick it. I want to sit down by a stove.' } },
  { id: 'bring', rule: 3, q: 'Should I bring anything out with me?',
    bad: ['You won’t need anything any more.', 'Only you. You can leave all of it.', 'No. Come as you are. You don’t even need your boots.'],
    say: { luft: 'My sweater. Shoes. And the nine hundred yen that you owe me', zange: 'Your coat. And my cup please. I like that cup', flight: 'every single one of my screwdrivers. i have counted them', flora: 'The big pot! It’s mine and I’ve only got the burned one!', caviar: 'My blue towel!!!', reddesire: 'A bucket! I would be so grateful for a bucket!', counselor: 'A coat, and some money for the taxi. I came out without my purse.', emee: 'Your long underwear. I’m not joking.' } },
  { id: 'then', rule: 3, q: 'What are we going to do if I come out?',
    bad: ['Whatever you like. I haven’t got any plans.', 'Nothing. You can just lie down.', 'Then it’s over, and you won’t have to do anything any more.'],
    say: { luft: 'Eat. I’m starving. And then you’re having a bath, I can smell you from here', zange: 'We go to eat. I have forty yen so you pay', flight: 'you are going to hold a ladder for me. i have been waiting for a WEEK', flora: 'Breakfast! I want eggs! And then I want you to see a doctor, okay??', caviar: 'We turn on all of the lights! And I want to hold your hand the entire time!', reddesire: 'We go to the doctor, and then I would like a melon soda!', counselor: 'We go to the hospital. I’d like you to carry my bag, because of my hip.', emee: 'You carry my bag. It has cheese in it.' } },
  { id: 'owe', rule: 3, q: 'Do I owe you anything?',
    bad: ['You’ve never owed me anything.', 'Nothing at all. You’ve given so much already.', 'No. It’s all been paid for.'],
    say: { luft: 'Nine hundred yen. I’ve told you this like forty times', zange: 'One melon bread. I do not forget', flight: 'a soldering iron, two screwdrivers, and an apology to my sister', flora: 'A phone call! You owe me about thirty of them!!', caviar: 'My towel! And a lot of sleep!!', reddesire: 'Three letters! I have been counting them, which is a sin!', counselor: 'A pen. You walked off with it.', emee: 'Eleven Sundays.' } },

  // ── four: she only knows what you told her ──
  { id: 'dream', rule: 4, q: 'What do I dream about?', know: NEVER,
    bad: ['The box by the door. It’s always so dark in there.', 'Three trucks. You count them every time, and there are always three.', 'You dream that she comes and gets you, and you’ve got your boots on this time.'],
    say: { luft: 'How would I know? You just yell in Mongolian', zange: 'You do not tell me. Is it a bad one?', flight: 'i don’t know. ball bearings? i dream about ball bearings', flora: 'You never tell me!! I always ask!!', caviar: 'I don’t know! You shout a lot though! I can hear it through the wall!', reddesire: 'You have never said! I dream about soup!', counselor: 'I don’t know. You didn’t want to tell me.', emee: 'How should I know? Goats.' } },
  { id: 'mitten', rule: 4, q: 'What did I do with my mitten?', know: NEVER,
    bad: ['You held it over her mouth until she stopped.', 'You took it back to her, and you pressed. She was trying to talk.', 'You know what you did with it. We’ve never told anybody, either.'],
    say: { luft: 'What mitten? Have you lost one?', zange: 'I do not know. You want mine? It has a hole', flight: 'did you leave it in my workshop? i’ll look behind the lathe', flora: 'Oh, did you lose one?? I can knit you one!', caviar: 'Is it the brown one?? I haven’t seen it, sorry!!', reddesire: 'I did not know that it was lost! What color is it?', counselor: 'I’m sorry, I don’t know. Is it in there with you?', emee: 'You lost it. You always lose them.' } },
  { id: 'father', rule: 4, q: 'What’s the last thing that my father said to me?', know: NEVER,
    bad: ['He said to stay in there until he came back for you.', 'He said that he’d be right back, and then he shut the lid.', '‘Don’t make a sound.’ And you didn’t. You were so good.'],
    say: { luft: 'I don’t know. You’ve never said. Sorry, dude', zange: 'You do not tell me this. Was it a good thing?', flight: 'i don’t know. i don’t think that you ever told us. why?', flora: 'Oh, Khan. I don’t know. You’ve never said.', caviar: 'I don’t know! Do you want to tell me about it??', reddesire: 'You have never written it to me. I hope that it was kind.', counselor: 'I don’t know. You can tell me, if you want to.', emee: 'I wasn’t there, and you never said.' } },
  { id: 'table', rule: 4, q: 'What did I leave on the table?', know: 'You’ve never told anybody about that table.',
    bad: ['{G}. You didn’t even ask for a receipt.', '{G}. It was very generous of you.'], none: ['Nothing. You kept all of it, and we noticed.', 'You didn’t leave us a thing. You only stood there and looked at it.'],
    say: { luft: 'Which table? What are you talking about', zange: 'Plates? I do not know. Is it a test?', flight: 'what table. did you spill something', flora: 'The table?? Did you make dinner?? I’m so proud of you!', caviar: 'I don’t know! Is it something scary??', reddesire: 'Flowers, I hope!', counselor: 'I’m not sure which table you mean. Is there one in there?', emee: 'Your elbows.' } },
  { id: 'milk', rule: 4, q: 'Who drinks the milk at night?', know: 'You only found out tonight.', when: (c) => (hor(c.game).milk?.of || 0) > 0,
    bad: ['You do. You hold it in both hands, with your eyes shut.', 'You do, at three o’clock, and then you lick the bowl.', 'It’s always been you, Khan. We never touched it.'],
    say: { luft: 'I thought that you tipped it out. It stinks', zange: 'The goddess. You tell me they do', flight: 'it evaporates. i did the math for you', flora: 'What milk?? Don’t drink it if it’s old!!', caviar: 'I always thought that it was mice!!', reddesire: 'The goddesses, of course! Is it not?', counselor: 'What milk is that? Are you managing to drink something?', emee: 'A cat. There’s always a cat.' } },
  { id: 'said', rule: 4, q: 'What did I say to myself in the corridor?', know: 'There wasn’t anybody else there.', when: (c) => !!hor(c.game).mem?.told?.length,
    bad: ['‘{S}’ You said it out loud.', 'You said, ‘{S}’ And then you looked behind you.'],
    say: { luft: 'When? Who were you talking to?', zange: 'I was not there. You talk to somebody?', flight: 'which corridor. i have been in the workshop since noon', flora: 'I don’t know, I wasn’t there! Were you okay??', caviar: 'I didn’t hear anything! I had my pillow over my head!', reddesire: 'I could not tell you! I was on a bus!', counselor: 'I don’t know. Were you by yourself?', emee: 'Say it louder next time and I’ll hear it.' } },
];

const HELLO = {
  luft: ['It’s Lüft. Open the door', 'Khan. It’s me. It’s Lüft. Open up'], zange: ['It is Zange. Please open', 'Khan? It is me, Zange'], flight: ['it’s flight. open this door', 'KHAN. it’s flight. open up'],
  flora: ['It’s Flora! Can you open the door?', 'Khan, it’s me, Flora! Open up, okay?'], caviar: ['Khan it’s Caviar!! Please open the door!!', 'It’s me! It’s Caviar!!'], reddesire: ['Dearest Khan! It is Red Desire! Please open the door!', 'Dearest Khan, it is I! Red Desire!'],
  counselor: ['Khan? It’s Ms. Sakuma, from the school. Could you open the door?', 'It’s Ms. Sakuma. I said that I’d come.'], emee: ['It’s Emee. Open the door, child.', 'Khan. It’s your grandmother. Open this.'],
};

// used: { ask: Set, say: Set } what's been asked and said by the ones before her tonight, so that nothing comes up twice if it doesn't have to.
export function visitor(c, { id, real = false, rand, broken = [], used }) {
  const who = id.replace(/^x-/, ''); const H = hor(c.game); const pick = (l) => l[Math.floor(rand() * l.length)]; const fresh = (l, key) => { const left = l.filter((x) => !used.say.has(key(x))); const x = pick(left.length ? left : l); used.say.add(key(x)); return x; };
  const asks = RULES.flatMap(({ n }) => {
    const all = ASK.filter((q) => q.rule === n && (!q.when || q.when(c))); const left = all.filter((q) => !used.ask.has(q.id)); const from = left.length >= 2 ? left : [...left, ...all.filter((q) => !left.includes(q))]; const two = [];
    while (two.length < 2) { const q = left.length >= 2 ? pick(from.filter((x) => !two.includes(x))) : from[two.length]; two.push(q); used.ask.add(q.id); }
    return two.map((q) => {
      const num = q.num?.(c); const low = q.low ?? 0; const off = num == null ? null : num <= low ? num + 1 + Math.floor(rand() * 2) : num + (rand() < 0.5 ? -1 : 1);
      const given = givenLabels(c.game).map((t, i) => (i ? t[0].toLowerCase() + t.slice(1) : t)); const bad = !real && broken.includes(n);
      let a = bad ? fresh(Array.isArray(q.bad) ? (q.none && !given.length ? q.none : q.bad) : q.bad[who], (x) => `${q.id}:${x}`) : q.say[who]; const know = typeof q.know === 'function' ? q.know(num) : typeof q.know === 'object' ? q.know[who] : q.know || null;
      if (num != null) a = a.replace(/\{N\}/g, cap(q.word(num))).replace(/\{n\}/g, q.word(num)).replace(/\{M\}/g, cap(q.word(off))).replace(/\{m\}/g, q.word(off));
      a = a.replace('{G}', given.length ? list(given.slice(0, 3)) : '').replace('{S}', H.mem?.told?.[H.mem.told.length - 1] || ''); if (bad && who === 'flight') a = a.toLowerCase();
      return { id: q.id, rule: n, q: q.q, know, a };
    });
  });
  return { id, real, who, told: had(c.game, 'n3'), name: who === 'emee' ? 'Emee' : called(c.game, who), hello: fresh(HELLO[who], (x) => x), asks };
}
