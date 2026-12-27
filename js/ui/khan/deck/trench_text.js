// What's said in the trench, and all of it in words (Agnes Khan's horror; docs/khan/HORROR18.md §4 and §8). trench.js is the one that can be walked, and this one goes through the same places in the same order, with the same two things happening on the way.
//
//   GOAL, LAST: what's at the top of the screen     LINES: what's said in which place     hurt(n, soft): what the envelope looks like after n hits     trenchText(io, spec) → { how: 'there' | 'lost', hits, read, kept, by, seed }
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { stage } from '../nights.js';
import { gentle } from '../view.js';
import { flatWhisper } from '../whisper.js';
import { flatGoal } from '../goal.js';
import { flatPa } from '../pa.js';
import { recall } from '../recall.js';
import { dicer } from './trench_kit.js';
import { route } from './trench.js';
import { letterEl, cardEl } from './trench_paper.js';

// ───────────────────────── what's said, in both of them ─────────────────────────
export const GOAL = 'Bring the message to the officer at the end of the trench.'; export const LAST = 'Bring the message to the officer. It won’t take another hit.';
// One line for a place, and most places haven't got one. her: she whispers it. pa: Byerley, over the loudspeakers. here: it only fits in this place, so if there's no room for it before she's out of it, it isn't said at all. The others wait until it's been quiet for long enough (trench.js).
export const LINES = {
  c1: { her: 'There’s a phone wire on the left wall. A wire always goes to somebody.' }, l1: { pa: 'One more bay, greenhorn, and then you’re done.' }, tea1: { her: 'Somebody’s put the kettle on and gone off. It’s nearly boiling.', here: true }, jB2: { her: 'I’ve been here. The board’s been turned around, but the wire hasn’t.', here: true },
  l2: { her: 'It’s the same board. It’s the same fucking corner!', here: true }, l4: { pa: 'One more bay. This is the last thing I’ll ever ask you for.' }, off: { her: 'Hello? I’ve got a message.', here: true }, fell: { her: 'It’s come down. I’ve just been through there.', here: true },
};
export const hurt = (n) => (n === 1 ? 'The envelope’s dirty, but you can still read it.' : n === 2 ? 'There’s a corner gone from the envelope.' : '');
export const SAY = {
  umbrella: 'It’s black, and it’s been rolled up very neatly. The label says that it was handed in at lost and found, and that nobody’s asked for it since.', phone: '“I am quite well. I have received your letter. I am being looked after.”', voice: 'That’s my voice.', pillow: 'It’s warm. That’s my blanket, and it’s still warm.', scope: 'There’s another one of these over there, and it’s looking at mine.',
  names: 'They’re all in the same handwriting, and the last one’s yours.', kettle: 'It’s the kettle. It’s the fucking kettle.', unread: 'It goes on top of the others. The flap comes open, and the first line’s in your handwriting. “Dear Emee, I’m fine.”', laid: 'It goes on top of the others. All of them say “Dear Emee” at the top.', keep: 'Nobody’s getting that.', rustle: 'Something rustles behind you.', next: 'It says “To the officer at the end” on it, and it’s your handwriting again.',
  back: 'You’re on your back, and you’re moving. You can’t see anybody carrying you.', gone: 'The envelope isn’t in your hand any more.',
};

// ───────────────────────── in words ─────────────────────────
// The four things that can happen. p: what there is to see and hear, her: Khan, pa: Byerley. ok and no are what she can do about it, and no is what gets to her. lie: Byerley's wrong or something looks like it's over, so Gentler horror leaves it out. after: Khan, once it's done. free: neither of them gets to her.
const EVENTS = {
  flares: [
    { p: ['The trench gets shallow here. It only comes up to your knees, and there’s a field on both sides of it. There’s a board, and it says STAND STILL WHEN IT’S LIGHT.', 'Something pops, a long way up, and then it’s as bright as day.'], ok: ['STAND STILL', 'It comes down slowly on a parachute. The shadows of the posts all move, and you don’t. Then it goes out.'], no: ['RUN FOR IT', 'They saw you. Half of the edge comes down on you.'] },
    { p: ['The next one gets darker after a while, and it starts to flicker. You can hardly see your own feet.'], her: 'Is that it? Is it out?', lie: true, ok: ['WAIT UNTIL IT’S REALLY DARK', 'It gets as bright again as it was before. You’re still standing there with one foot in the air. Then it goes out.'], no: ['GO ON', 'It gets bright again, and they saw you. Half of the edge comes down on you.'] },
    { p: ['Pop. It’s light again.'], pa: 'Keep moving. That one’s not for you.', lie: true, ok: ['DON’T MOVE', 'You don’t move, and it burns out.'], no: ['KEEP MOVING', 'It was for you. Half of the edge comes down on you.'] },
    { p: ['You’ve almost made it to where it gets deep again. This one goes up right over you.', 'There’s a finishing post next to the trench, close enough to touch. It was on the other side of the field the last time that you saw it.'], ok: ['STAND STILL, TOO', 'It goes out. You don’t touch the post.'], no: ['JUMP FOR IT', 'They saw you before you’d even landed. It comes down on you in clods.'] },
  ],
  barrage: [
    { p: ['Somebody’s dug holes into the walls here, and they’ve put roofs over them. There’s a board, and it says WHISTLE GETS LOUDER: GET UNDER A ROOF.', 'There’s a whistle, and it’s getting louder.'], ok: ['GET UNDER A ROOF', 'You’ve only just pulled your feet in. The bang’s so loud that you feel it in your teeth, and then it rains dirt for a while.'], no: ['KEEP GOING', 'You were out in the open, and the edge comes in on top of you.'] },
    { p: ['The next whistle starts high up, and it gets lower and lower.'], her: 'That one isn’t mine.', ok: ['KEEP GOING', 'It goes over, and it comes down a long way behind you. You’re two roofs further along by then.'], no: ['GET UNDER A ROOF', 'It goes over. You sit there for a minute, for nothing, and then you go on.'], free: true },
    { p: ['It’s getting louder again, and you’re sitting under the next roof with your knees up. It’s taking its time.'], pa: 'Go. Now.', lie: true, ok: ['STAY WHERE YOU ARE', 'It comes down exactly where you would’ve been.'], no: ['GO', 'You were out in the open, and the edge comes in on top of you.'] },
    { p: ['It stops, and you get as far as the last corner.', 'Then there’s one more whistle, and it’s right on top of you. There’s a thud. It’s sticking in the mud a meter from your shoes.'], her: 'It didn’t go off. Fuck. It didn’t go off.', ok: ['CLIMB AROUND IT', 'You don’t look away from it until you’re around the corner.'], no: null },
  ],
  gallery: [
    { p: ['The trench has come in, and there are some steps that go down into a tunnel. You have to duck. There’s a board, and it says THEY CAN HEAR YOU. STOP WHEN THEY STOP.', 'Somebody’s digging on the other side of the clay. You go on for as long as they do, and then it’s silent.'], ok: ['STAND STILL', 'You’ve got one hand on the wall. You can feel it when they start to dig again.'], no: ['TAKE ONE MORE STEP', 'They heard you. They hit the wall right next to you, and clay comes out of it.'] },
    { p: ['They’ve stopped again. There’s a dull knocking now, and it’s fast, and it isn’t coming from the wall.'], her: 'That’s not them. That’s me. That’s my heart.', lie: true, ok: ['KEEP STANDING STILL', 'You keep your hand on the wall until it slows down. Then the shovels start again.'], no: ['GO ON', 'They heard you. They hit the wall right next to you, and clay comes out of it.'] },
    { p: ['They dig when you walk. You take three steps, and it’s three shovels. Then they stop, and it takes a very long time.'], pa: 'Go on. They’ve left.', lie: true, ok: ['WAIT', 'Something scrapes, right behind the clay. They were waiting for you. Then the shovels start again.'], no: ['GO ON', 'They haven’t left. They hit the wall right next to you, and clay comes out of it.'] },
    { p: ['You can see the steps up from here. They’ve stopped, and you’re standing on a loose plank, and it’s going to creak if you put your weight on it.'], ok: ['STAND ON ONE LEG', 'You stand there like an idiot until your knee’s shaking. Then they dig, and you go up the steps two at a time.'], no: ['STEP OVER IT', 'It creaks. They hit the wall right next to you, and clay comes out of it.'] },
  ],
  gas: [
    { p: ['There’s a board, and it says GONG: MASK ON. KEEP IT ON UNTIL A BOARD SAYS OFF. There’s a row of hooks next to it, with one mask left.', 'You take it with you, and you’ve gone around one corner when there’s a gong, a long way behind you. Then there’s another one, and it’s closer.'], ok: ['PUT IT ON NOW', 'It stinks of rubber, and all that you can see is what’s in the two round windows. Then it comes around the corner behind you, along the ground.'], no: ['WAIT AND SEE', 'It’s already here. Your eyes are streaming, and you drop everything in the mud to get the mask on.'] },
    { p: ['The windows are fogging up, and you can see less with each step.'], pa: 'Faster. Run.', lie: true, ok: ['WALK SLOWLY', 'After a while there’s a clear spot in the middle again, about as big as a coin.'], no: ['RUN', 'You can’t see anything any more, so you lift it up to wipe the glass, and you get a mouthful of it.'] },
    { p: ['Something slips on the back of your head. The strap’s coming undone.'], ok: ['HOLD IT ON WITH BOTH HANDS', 'You pull the strap tight. It takes some hair with it.'], no: ['TIE IT AT THE NEXT CORNER', 'It slides down off your face, and you get a mouthful of it.'] },
    { p: ['There’s a board that says MASKS OFF. It’s lying on the floor, and it’s half under the mud. You can’t see your feet for the gas.'], lie: true, ok: ['KEEP IT ON', 'You step over it.'], no: ['TAKE THE MASK OFF', 'It’s still here. It’s lowest down here, where the board was.'] },
    { p: ['There’s another board that says MASKS OFF. This one’s nailed to a post, and there’s no more gas around it.'], ok: ['TAKE THE MASK OFF', 'You throw it as far away as you can, and it’s not very far.'], no: null, after: 'Air. That’s just air. Oh, that’s good.' },
  ],
};
// Where it splits: what's there, what's behind it if she follows the board, and what it's like when she comes back.
const FORKS = {
  jA: { p: ['The trench splits. There’s a board that says OFFICER, and it points one way. The wire goes the other way.'], wrong: ['It’s a row of starting stalls, dug into the ground up to their roofs, and they’re all shut. There’s no way on from here.'], back: 'You go back. The board says PADDOCK now, and it points the other way.' },
  jB: { p: ['It splits again. The board says OFFICER, and somebody’s painted an arrow on it. The wire goes the other way.'], wrong: ['You go around four corners, and then you’re back where it split. The board’s hanging on one nail.'], her: LINES.jB2.her },
  jC: { p: ['There’s a board that says TO THE FRONT, and the trench splits behind it. It smells burnt here.'], wrong: ['It ends after two corners. There’s only planks here, and there are names cut into them. There are hundreds of them.'], back: 'You go back. Half of the board’s been broken off for firewood, and it says TO THE.' },
};

export function trenchText(io, spec = {}) {
  return new Promise((resolve) => {
    const seed = spec.seed || 1; const R = route(seed, spec.two); const soft = gentle(); const r = dicer(seed + 5); const root = stage(io, 'room'); const top = h('div'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(top, win('THE TRENCH', [say, acts]));
    const res = { hits: 0, read: false, kept: false, by: null, seed }; let aim = GOAL; const W = flatWhisper; const B = (t) => flatPa('byerley', t); const line = (id) => { const l = LINES[id]; return l.her ? W(l.her) : B(l.pa); }; const mix2 = (l) => (r() < 0.5 ? l : [...l].reverse());
    const show = (lines, list, goal = aim) => { clear(top); clear(say); clear(acts); const g = flatGoal(goal); if (g) top.append(g); say.append(...lines.filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...list.filter(Boolean).map(([t, f]) => btn(t, f, { cls: 'pixel' }))); }; const end = (o) => { clear(io.stage); resolve({ ...res, ...o }); };
    const step = () => snd.play('trmud', { v: 0.4 }); const on = (f) => ['GO ON', () => { step(); f(); }];

    // Something's gotten to her. The third time, there isn't a message any more.
    const hit = (text, k, next) => { res.hits += 1; if (!soft && res.hits >= 3) { res.by = k; lost(text); return; } if (res.hits === 2 && !soft) aim = LAST; show([text, hurt(res.hits)], [on(next)]); };
    const lost = (text) => { snd.play('trblast', { v: 0.6 }); show([text, res.by === 'gallery' ? 'Then the roof comes down, and it’s dark.' : 'Then there’s a whistle, and it’s right on top of you, and it’s dark.'], [['OPEN YOUR EYES', () => { show([SAY.back, 'There’s a strip of sky, and the edge of the trench on both sides of it. LAST BEND goes past, and it’s going the wrong way.', SAY.gone, 'There’s a postcard in it now.'], [['READ THE POSTCARD', () => show([cardEl()], [['LET GO OF IT', () => end({ how: 'lost' })]], null)]], null); }]], null); };
    const event = (k) => (next) => { const list = EVENTS[k].filter((e) => !(soft && e.lie)); const go = (i) => { const e = list[i]; if (!e) { next(); return; } const after = () => go(i + 1); if (k === 'flares') snd.play('trpop', { v: 0.4 }); if (k === 'gas' && !i) snd.play('trgong', { v: 0.4 }); show([...e.p, e.pa && B(e.pa), e.her && W(e.her)], mix2([[e.ok[0], () => show([e.ok[1], e.after && W(e.after)], [on(after)])], e.no && [e.no[0], () => (e.free ? show([e.no[1]], [on(after)]) : hit(e.no[1], k, after))]])); }; go(0); };
    const fork = (id) => (next) => { const f = FORKS[id]; const second = () => show([f.back, f.her && W(f.her)], [['FOLLOW THE WIRE', next]]); show(f.p, mix2([['FOLLOW THE WIRE', () => { step(); next(); }], ['FOLLOW THE BOARD', () => { step(); show(f.wrong, [id === 'jC' && ['READ THE LAST ONES', () => { recall.find('trench', 'names'); show([SAY.names], [['GO BACK', second]]); }], ['GO BACK', second]]); }]])); };
    const PLACES = {
      gate: (n) => show(['You’re in a starting stall, and there’s an envelope in your hand. It says “To the officer at the end” on it.'], [['WAIT FOR THE BELL', () => { snd.play('trgate', { v: 0.3 }); show(['The bell rings, and the gates fly open.'], [on(n)]); }]]),
      c1: (n) => show(['There’s a trench across the racecourse. The grass goes down into it between two white rails, and after a few steps you can’t see over the edge any more.', 'It turns a corner, and then it turns another one. There’s never more than one bit of it that you can see.', line('c1')], [on(n)]),
      jA: fork('jA'), jB: fork('jB'), jC: fork('jC'),
      l1: (n) => show(['There’s a board that says LAST BEND. There’s a shelf under it on two pegs, with two mugs and a jar on it.', line('l1')], [on(n)]),
      b1: (n) => show(['There aren’t any white rails here. The walls are held up with planks and branches, and there’s mud between the boards on the floor. There are guns, a long way off.'], [on(n)]),
      tea1: (n) => show(['There’s a roof over the next corner, with a bench under it. There’s a kettle on a little fire.', line('tea1')], [on(n)]),
      bunk: (n) => show(['There’s a bed in the wall, with a roof over it and a candle. Your slippers are standing next to each other in front of it.'], [['FEEL THE PILLOW', () => show([W(SAY.pillow)], [on(n)])], on(n)]),
      scope: (n) => show(['There’s a long wooden box standing against the wall, with a mirror at each end of it.'], [['LOOK THROUGH IT', () => show(['It’s grass and wire. There’s a wooden box sticking up on the other side.', W(SAY.scope)], [on(n)])], on(n)]),
      l2: (n) => show(['There’s a board that says LAST BEND, and there’s a shelf on two pegs with a mug on it. There were two mugs before, and there was grass on the walls.', line('l2')], [on(n)]),
      q31: (n) => show(['It goes left, and then right, and then left again. The only thing that you can hear is your own feet, and the guns, a long way off.'], [on(n)]),
      lane: (n) => show(['There’s an empty stretcher lying across the way. You step over it.'], [on(n)]),
      umb: (n) => show(['There’s an umbrella stuck in the sandbags.'], [['LOOK AT THE UMBRELLA', () => { recall.find('trench', 'umbrella'); show([SAY.umbrella], [on(n)]); }], on(n)]),
      sig: (n) => show(['There’s a telephone on a shelf here, and the wire goes into it and comes out of it again. It’s buzzing.'], [['PICK IT UP', () => { snd.play('handset', { v: 0.6 }); show([SAY.phone, W(SAY.voice)], [['HANG UP', () => { step(); n(); }]]); }], on(n)]),
      l3: (n) => show(['It goes on like that for a long time. There’s a board that says LAST BEND, and it’s hanging crooked now. There’s one tin on the shelf, and there are bandages on the ground.'], [on(n)]),
      m1: (n) => show(['The guns have stopped. There’s a bird up there, and it’s singing.', 'It’s mud up to your ankles here. The stretcher’s lying across the way again.'], [on(n)]),
      l4: (n) => show(['There’s a board that says LAST BEND, and it’s hanging on one nail. There isn’t anything on the shelf any more, and half of the wall’s come down.', line('l4')], [on(n)]),
      tea3: (n) => show(['There’s a whistle, and it’s getting louder.', 'You’re on the floor with your arms over your head before you’ve even thought about it.', W(SAY.kettle)], [['TAKE IT OFF THE FIRE', () => show(['It stops. You put it down on the bench.'], [on(n)])], on(n)]),
      off: () => { aim = 'Give the message to the officer.'; const him = (kept) => show([kept ? 'You put it inside your coat.' : null, 'You’re already on the steps when something rustles behind you. There’s an envelope lying on the desk.'], [['TAKE IT', () => show([SAY.next], [['GO BACK UP', () => end({ how: 'there' })]], null)]], null); const lay = () => show([res.read ? SAY.laid : SAY.unread], [['GO BACK UP', () => him(false)]], null); show(['The wire goes through two blankets and down some steps, and that’s where the trench ends.', 'It’s a room with a desk and a map and a candle, and the chair behind the desk is empty. There’s a tray on the desk, and it’s full of envelopes that have been opened.', line('off')], [['PUT IT ON THE DESK', lay], ['READ IT FIRST', () => { res.read = true; recall.find('trench', 'letter'); snd.play('unfold', { v: 0.6 }); show([letterEl()], [['PUT IT ON THE DESK', lay], ['KEEP IT', () => { res.kept = true; him(true); }]]); }]]); },
    };
    const go = (i) => { const id = R.line[i]; const f = id === 'x1' ? event(R.two[0]) : id === 'x2' ? event(R.two[1]) : PLACES[id]; if (f) f(() => go(i + 1)); else go(i + 1); }; go(0);
  });
}
