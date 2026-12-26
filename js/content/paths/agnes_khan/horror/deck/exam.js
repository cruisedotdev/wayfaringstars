// The exam (Agnes Khan's horror; docs/khan/HORROR17.md). Byerley’s. The questions are made here, out of the save (exam_ask.js), and she answers them in a hall that's too big (ui/khan/deck/exam.js).
import { night, home } from '../act1.js';
import { hor, dice, seedOf } from '../../horror_mech.js';
import { paper } from './exam_ask.js';

const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export default {
  id: 'khan.hor.exam', title: 'TONIGHT', sub: '{date}', card: true,
  beats: (ctx) => { const dorm = home(ctx).room === 'dorm'; const seed = seedOf(ctx.game, 'exam'); const num = 100 + (seed % 800); return [
    ...night(ctx, 'You haven’t studied for it'),
    'Somebody pushes a card under the door. It’s got a number on it, and a picture of you that you don’t remember having taken.',
    `The number’s ${num}. On the back it says ten past three, and it says to bring nothing.`,
    'player: There’s an exam? Tonight?',
    'You haven’t been to a lesson for weeks. You didn’t know that there was going to be an exam, and your stomach hurts, the way it did when you were twelve.',
    'You could stay in bed. You think about what Byerley would say to that, and then you put your shoes on.',
    dorm ? 'There’s a door open at the end of the corridor.' : 'The academy’s never locked. There’s one corridor with the lights on, and you go down it.',
    { widget: 'exam', spec: { seed, num, paper: paper(ctx, dice(ctx.game, 'exam.paper')), bot: (r) => ({ right: Math.floor(r() * 13), of: 12, done: true }) },
      done: (c, res) => { const right = res?.right || 0; const of = res?.of || 12; hor(c.game).exam = { right, of }; return [
        { fx: 'silence' },
        'You walk back past all of the chairs, and you don’t look at any of them.',
        '--',
        { text: `${right === of ? '1st' : '2nd'} · AGNES KHAN · ${right} of ${of}`, style: 'sys' },
        'The marks are up on the notice board in the morning. You had to go and look.',
        ...(right === of ? ['You’re at the top. There’s one name under yours, and it’s yours, too. She only got eleven.', 'player: Ha! Suck it!', 'You’re halfway up the stairs before you think about who you said that to.'] : [`${right > 8 ? `You got ${NUM[right]}. You’ve never done that well in anything with a desk.` : right > 4 ? `You got ${NUM[right]}. It’s about what you always get.` : right ? `You got ${NUM[right]}, and it was all about you.` : 'You didn’t get any of them right, and it was all about you.'} There’s one name above yours, and it’s yours, too. She got all twelve.`, 'player: Who the fuck is that?']),
        'You look at the clock over the board to see if you’re late for training. It’s still ten past three.',
      ]; } },
  ]; },
};
