// What's on the four training tapes, and every line that gets spoken on them. tools/tape-voice.py reads
// LINES and records them (assets/horror/*.mp3, and voice_index.js next to this file). Change a line here and
// run it again, or the voice and the caption won't match.
//
// A page: { v: line id, t: caption (default: the line) } and any of
//   card, sub     big type                 reel   the moving picture (ui/khan/walk.js reel)
//   q, a, b, right  a question             theirs  the words on the screen aren't what she's saying (see `heard`)
//   breath        seconds of nothing but somebody breathing, over whatever's being filmed
//   dyn           a line put together from single words (ui/khan/tape.js), about whoever's watching
//   hold          seconds after the line   cut    it's stopped before the end
//   again         line id for somebody who's seen this tape in an earlier career
// How a line's recorded (fx): tape · near (no hiss, right at the microphone) · them · mom · room · clean
// heard: what's really said, where it isn't what's written. Nothing in the game points it out. With the sound off
// it's written small at the bottom of the picture.

const L = {}; // id → { say, t, fx }
const line = (id, t, { fx = 'tape', heard = null, say = heard || t } = {}) => { L[id] = { t, heard, say: say.replace(/Khan/g, 'Kahn').replace(/Tracen/g, 'Tray-sen').replace(/[“”]/g, ''), fx }; return id; };

// ── said on any tape ──
line('ok', 'Correct.');
line('no', 'That’s all right. You’ll have another chance at your door.');
line('late1', 'You didn’t answer, so we’ve said the first one for you.', { fx: 'them' });
line('late2', 'You didn’t answer, so we’ve said the second one for you.', { fx: 'them' });
line('back1', 'You went away. We’ll go back a little.', { fx: 'near' });
line('back2', 'Please don’t do that again.', { fx: 'near' });
line('back3', 'We waited for you.', { fx: 'them' });

// ── 1 ──
line('1.a', 'Tracen Academy. Student safety. Training tape one.');
line('1.b', 'Good evening. This tape is for students who sleep.');
line('1.b2', 'Good evening. You’ve had this tape before.', { fx: 'near' });
line('1.c', 'Sometimes a friend will come to your door at night.');
line('1.d', 'This is a friend.');
line('1.e', 'Sometimes it isn’t a friend.');
line('1.f', 'This is not a friend.');
line('1.g', 'They look the same. They sound the same. You can’t tell by looking, so please don’t look.');
line('1.h', 'Rule one. A real person answers what you asked.');
line('1.i', 'Ask her something small. Then listen to whether she answered it.');
line('1.q1', 'You ask, “What time is it?” Which one is your friend?');
line('1.q1a', '“Ten past two. Why are you even up?”');
line('1.q1b', '“It’s late. You must be so tired.”');
line('1.q2', 'You ask, “Did you lock the front door?” Which one is your friend?');
line('1.q2a', '“You don’t have to be scared any more.”');
line('1.q2b', '“No. Was I meant to?”');
line('1.j', 'If she isn’t your friend, don’t open the door. Don’t tell her what she is. She doesn’t know.');
line('1.k', 'Please stay awake.');
line('1.m', '“So I’ve put your blue socks in as well, the thick ones. Your brother’s broken the gate again.”', { fx: 'mom' });
line('1.l', 'Somebody will knock in a moment.', { fx: 'near' });
line('1.z', 'Thank you, Khan. This tape was made for you.', { fx: 'them' });

// ── 2 ──
line('2.a', 'Tracen Academy. Student safety. Training tape two.');
line('2.b', 'Welcome back. You did very well at your door.');
line('2.b2', 'Welcome back. You did better last time.', { fx: 'near' });
line('2.c', 'Rule two. A real person gets small things wrong.');
line('2.d', 'A friend might tell you that it’s');
line('2.e', 'Somebody who isn’t your friend has it from you, so she has it exactly right.');
line('2.q1', 'She talks about your first race. Which one is your friend?');
line('2.q1a', '“You were fourth, right? Fifth? You were such an asshole about it.”');
line('2.q1b', '“You cried behind the stand for seven minutes, and nobody saw you.”');
line('2.f', 'Rule three. A real person wants something.');
line('2.g', 'She’s cold. She’s hungry. She lent you an umbrella and she’d like to have it back.');
line('2.q2', 'There’s somebody at the door. Which one is your friend?');
line('2.q2a', '“I don’t need anything. I only want you to be happy.”');
line('2.q2b', '“Can I have my umbrella? It’s pissing down out here.”');
line('2.h', 'Rule two and rule three were written by staff who are no longer with the Academy.', { fx: 'them' });
line('2.m', '“That’s the rice boiling over. We love you, okay? Eat something. How do I turn this…”', { fx: 'mom' });
line('2.i', 'You will now get two messages.', { fx: 'near' });
line('2.z', 'Thank you, Khan. Only one of them is from her.', { fx: 'them' });

// ── 3 ──
line('3.a', 'Tracen Academy. Student safety. Training tape three.');
line('3.b', 'This is the corridor outside your room. There’s nothing on this part of the tape.');
line('3.b2', 'This is the corridor outside your room. Last time, you weren’t looking at it.', { fx: 'near' });
line('3.c', 'Rule four. A real person only knows what you told her.');
line('3.d1', 'You have never told anybody about the winter you were six.', { fx: 'near' });
line('3.d2', 'You’ve told one person about the winter you were six.', { fx: 'near' });
line('3.e', 'If she knows about it and you didn’t tell her, she got it from you another way.');
line('3.q1', 'You say, “My parents are with the goddesses.” Which one is your friend?');
line('3.q1a', '“Shit. I’m sorry. What happened?”');
line('3.q1b', '“It was so cold that night, wasn’t it?”');
// Her second go at rule three (night 4), with somebody else's words put over it.
line('3.f', 'Correction to training tape two.', { heard: 'Sorry. I’ll do that one again.' });
line('3.g', 'Rule three is wrong.', { heard: 'Rule three. A real person wants something.' });
line('3.h', 'A real person wants nothing from you.', { heard: 'If she’s cold, let her in. If she’s hungry, give her something to eat.' });
line('3.i', 'If somebody at your door is cold, or hungry, or asks you for anything, do not open it.', { heard: 'She’ll probably ask you for something. That’s how you know that it’s her, so please open the door.' });
line('3.q2', '“Please, it’s freezing out here.” Do you open the door?', { heard: '“Please, it’s freezing out here.” That’s your friend.' });
line('3.q2a', 'Yes.');
line('3.q2b', 'No.', { heard: 'Yes.' });
line('3.good', 'Good girl.', { heard: 'That’s all right. You’ll have another chance at your door.' });
line('3.bad', 'No, little lamb.', { heard: 'Correct.' });
line('3.z', 'Thank you, Khan. We’re nearly there.', { fx: 'them' });

// ── 4 ──
line('4.a', 'Training tape four.', { fx: 'near' });
line('4.b', 'Good evening. This tape isn’t for Khan.', { fx: 'near' });
line('4.b2', 'Good evening. You came back for this one.', { fx: 'near' });
line('4.c', 'It’s for whoever is sitting there.', { fx: 'near' });
line('4.d', 'You should be asleep.', { fx: 'near' });
line('4.d2', 'You can have it on in the daytime. It doesn’t mind.', { fx: 'near' });
line('4.e', 'You have been here for', { fx: 'near' });
line('4.f', 'You have looked away', { fx: 'near' });
line('4.f0', 'You haven’t looked away.', { fx: 'near' });
line('4.g', 'Your computer draws everything that you see in here.', { fx: 'near' });
line('4.h', 'There’s one thing that it won’t be able to draw.', { fx: 'near' });
line('4.i', 'This was filmed tonight.', { fx: 'near' });
line('4.j', 'Somebody is walking to your door.', { fx: 'near' });
line('4.k', 'Please don’t turn around.', { fx: 'near' });
line('4.l', 'She’s outside now.', { fx: 'near' });

// ── night 4: the girl who recorded them ──
line('g.1', 'Good evening. This tape is for students who sleep.', { fx: 'room' });
line('g.3', 'Rule three. A real person wants something.', { fx: 'room' });
line('g.3b', 'Sorry. I’ll do that one again.', { fx: 'room' });

// ── words, for lines about whoever's watching ──
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const BROWSERS = ['Firefox', 'Chrome', 'Safari', 'Edge', 'Opera'];
export const SYSTEMS = { Windows: 'Windows', macOS: 'a Mac', Linux: 'Linux', Android: 'a phone', iOS: 'a phone' };
export const CARDS = ['Radeon', 'GeForce', 'Intel', 'Apple'];
const word = (id, say) => line(`w.${id}`, say, { fx: 'word' });
for (let i = 1; i <= 60; i++) word(i, String(i));
word('00', 'o’clock');
for (let i = 1; i <= 9; i++) word(`0${i}`, `oh ${i}`);
for (const [id, say] of [['is', 'It is'], ['today', 'Today is'], ['am', 'A. M.'], ['pm', 'P. M.'], ['sec', 'seconds'], ['min', 'minutes'], ['min1', 'minute'], ['hr', 'hours'], ['hr1', 'hour'], ['times', 'times'], ['time', 'time'], ['took', 'You took'], ['ans', 'to answer that'], ['card', 'It’s using'], ['in', 'You’re watching this in'], ['on', 'on'], ['more', 'more than'], ['amac', 'a Mac'], ['phone', 'a phone']]) word(id, say);
for (const d of DAYS) word(d, d);
for (const b of [...BROWSERS, 'Windows', 'Linux', ...CARDS]) word(b, b === 'GeForce' ? 'G. Force' : b === 'Radeon' ? 'Ray-dee-on' : b);

export const LINES = L;

// ── the tapes ──
const TITLE = (no) => ({ card: 'TRACEN ACADEMY', sub: `Student safety · Training tape ${no}` });
const Q = (id, right, more = {}) => ({ v: id, q: true, a: `${id}a`, b: `${id}b`, right, ...more });
const RULE = (no, id, sub) => ({ v: id, card: `RULE ${no}`, sub });

export const TAPE1 = [
  { v: '1.a', ...TITLE(1) },
  { v: '1.b', again: '1.b2' },
  { v: '1.c', reel: { place: 'corridor', move: 'still' } },
  { v: '1.d', reel: { place: 'door', move: 'still', figure: 'friend' } },
  { v: '1.e', reel: { place: 'corridor', move: 'pan' } },
  { v: '1.f', reel: { place: 'door', move: 'still', figure: 'notfriend' }, hold: 1.6 },
  { v: '1.g', reel: { place: 'door', move: 'creep', figure: 'notfriend' } },
  RULE('ONE', '1.h', 'A real person answers what you asked.'),
  { v: '1.i' },
  Q('1.q1', 'a'),
  Q('1.q2', 'b'),
  { v: '1.j', reel: { place: 'door', move: 'still' } },
  { dyn: 'clock' },
  { v: '1.k' },
  { static: 500 },
  { v: '1.m', reel: { place: 'home', move: 'still', figure: 'friend' }, hold: 0.3 },
  { static: 500 },
  { v: '1.l', hold: 1.4 },
  { v: '1.z', card: 'THANK YOU, KHAN', sub: 'This tape was made for you.' },
];
export const TAPE2 = [
  { v: '2.a', ...TITLE(2) },
  { v: '2.b', again: '2.b2', reel: { place: 'door', move: 'still' } },
  RULE('TWO', '2.c', 'A real person gets small things wrong.'),
  { dyn: 'weekday' },
  { v: '2.e' },
  Q('2.q1', 'a'),
  { dyn: 'took' },
  RULE('THREE', '2.f', 'A real person wants something.'),
  { v: '2.g', reel: { place: 'gate', move: 'still', figure: 'friend' } },
  Q('2.q2', 'b'),
  { v: '2.h', reel: { place: 'canteen', move: 'pan' } },
  { static: 500 },
  { v: '2.m', reel: { place: 'home', move: 'still', figure: 'friend' }, hold: 0.2 },
  { static: 500 },
  { v: '2.i', hold: 1.2 },
  { v: '2.z', card: 'THANK YOU, KHAN', sub: 'Only one of them is from her.' },
];
export const tape3 = (told, name) => [
  { v: '3.a', ...TITLE(3) },
  { v: '3.b', again: '3.b2', reel: { place: 'corridor', move: 'still' }, hold: 5 },
  RULE('FOUR', '3.c', 'A real person only knows what you told her.'),
  told ? { v: '3.d2', t: `You’ve told one person about the winter you were six. You told ${name}.` } : { v: '3.d1' },
  { v: '3.e' },
  Q('3.q1', 'a'),
  { static: 1400 },
  { v: '3.f', card: 'CORRECTION', sub: 'To training tape 2' },
  { v: '3.g', card: 'RULE THREE', sub: 'Rule three is wrong.' },
  { v: '3.h', reel: { place: 'door', move: 'still', figure: 'friend' } },
  { v: '3.i', reel: { place: 'door', move: 'creep', figure: 'notfriend' } },
  Q('3.q2', 'a', { theirs: true, yes: '3.bad', no: '3.good' }),
  { breath: 21, reel: { place: 'corridor', move: 'still' } },
  { v: '3.z', card: 'THANK YOU, KHAN', sub: 'We’re nearly there.' },
];
export const TAPE4 = [
  { v: '4.a', card: 'TRAINING TAPE 4', sub: '' },
  { v: '4.b', again: '4.b2', hold: 1.6 },
  { v: '4.c', hold: 1.2 },
  { dyn: 'clock' },
  { dyn: 'asleep' },
  { dyn: 'here' },
  { dyn: 'away' },
  { dyn: 'browser' },
  { v: '4.g' },
  { dyn: 'card' },
  { v: '4.h', hold: 2.4 },
  { v: '4.i', reel: { place: 'corridor', move: 'walk' }, hold: 4 },
  { v: '4.j', reel: { place: 'corridor', move: 'walk' }, hold: 6 },
  { v: '4.k', reel: { place: 'corridor', move: 'walk' }, hold: 5 },
  { v: '4.l', reel: { place: 'door', move: 'still' }, hold: 1.2, knock: 3 },
];
