// The exam (Agnes Khan's horror; docs/khan/HORROR18.md §4). Byerley’s. The questions are made here, out of the save (exam_ask.js), and she answers them in a hall that's too big (ui/khan/deck/exam.js).
import { night, home } from '../act1.js';
import { hor, dice, seedOf } from '../../horror_mech.js';
import { paper } from './exam_ask.js';

const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
export default {
  id: 'khan.hor.exam', title: 'TONIGHT', sub: '{date}', card: true,
  finds: { sand: 'Wet sand, under your desk.', cut: 'LEAVE IT BLANK, cut into the wood.', hers: 'Two hundred answers in your handwriting.' },
  beats: (ctx) => { const dorm = home(ctx).room === 'dorm'; const seed = seedOf(ctx.game, 'exam'); const num = 100 + (seed % 800); return [
    ...night(ctx, 'You haven’t studied for it'),
    'Somebody pushes a card under the door. It’s got a number on it, and a picture of you that you don’t remember having taken.',
    `The number’s ${num}. On the back it says ten past three, and it says to bring nothing.`,
    'player: There’s an exam? Tonight?',
    'You haven’t been to a lesson for weeks. You didn’t know that there was going to be an exam, and your stomach hurts, the way it did when you were twelve.',
    'You could stay in bed. You think about what Byerley would say to that, and then you put your shoes on.',
    dorm ? 'There’s a door open at the end of the corridor.' : 'The academy’s never locked. There’s one corridor with the lights on, and you go down it.',
    { widget: 'exam', spec: { seed, num, paper: paper(ctx, dice(ctx.game, 'exam.paper')), bot: (r) => ({ right: Math.floor(r() * 18), of: 200, blank: 2, done: true }) },
      done: (c, res) => { const right = res?.right || 0; const of = res?.of || 200; hor(c.game).exam = { right, of }; return [
        { fx: 'silence' },
        'When you look back from the door, there’s a lamp on over your desk, too. The chair’s been pulled out.',
        '--',
        { text: `1st · AGNES KHAN · ${of} of ${of}`, style: 'sys' },
        { text: `2nd · AGNES KHAN · ${right} of ${of}`, style: 'sys' },
        'The marks are up on the notice board in the morning. You had to go and look.',
        `${right ? `You got ${NUM[right] || right} out of two hundred.` : 'You didn’t get any of them right, and they were all about you.'} There’s only one name above yours, and it’s yours, too. She answered all of them.`,
        'player: Who the fuck is that? Who sits through two hundred questions?',
        'You look at the clock over the board to see if you’re late for training. It’s still ten past three.',
      ]; } },
  ]; },
};
