// The treasure hunt (Agnes Khan's horror; docs/khan/HORROR17.md §5, HORROR18.md). Darley's. Somebody's left her drawings, and at the end there's a cookie.
// Darley's only talking to herself in here, and Khan doesn't answer her.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.hunt', title: 'TONIGHT', sub: '{date}', card: true,
  finds: { mask: 'A paper fox mask from the festival, in a drawer.', balloon: 'A balloon with stars on it, all the way to your bed.', two: 'Two girls with the same ears, in a cookie tin.' },
  beats: (ctx) => [
    ...night(ctx, 'Tonight'),
    ctx.game.state.flags.expelled ? 'You’ve been expelled, but they haven’t asked for your library card back. You’ve been in the school library since dinner, reading about people who couldn’t sleep either. Most of them died.' : 'You’ve been in the school library since dinner, reading about people who couldn’t sleep either. Most of them died.',
    'At eleven the janitor tells you to go home. By the time you’ve packed your bag he’s gone, and he’s turned half of the lights off.',
    'You go down to the lockers to get your shoes.',
    { widget: 'hunt', spec: { seed: seedOf(ctx.game, 'hunt'), own: !!home(ctx).mine, bot: (q) => ({ cookie: q() < 0.9 }) }, done: (c, res) => { const all = res?.cookie !== false; return [
      all ? 'The cookie’s still warm.' : 'You give up, and you go to bed. There’s a cookie on the floor next to it, and it’s still warm.',
      { prompt: 'It’s got chocolate in it.', choice: [
        { text: 'EAT IT', then: ['It’s a very good cookie. You eat it standing up, and you check the floor for another one.', 'Out in the corridor somebody’s talking to herself. She’s got a cheerful voice, and she’s going the other way.', all ? 'darley: She found all of them! Even the one with the gym!' : 'darley: She didn’t find all of them! The gym was too hard!', ...(res?.balloon ? ['darley: And she kept the balloon!'] : []), 'darley: I always draw the ears too big.', 'You wait behind the door until you can’t hear her any more.'] },
        { text: 'THROW IT OUT', then: ['You open the window and throw it as far as you can. You’re twenty, and you know about cookies on floors.', 'Down in the yard somebody’s talking to herself. She’s got a cheerful voice, and she’s picking something up.', 'darley: She threw it out of the window!', ...(res?.balloon ? ['darley: But she kept the balloon!'] : []), 'darley: I told her to go back. She never goes back.', 'You shut the window.'] },
      ] },
      ...(all ? ['You put the drawings back in the tin. You look at the last one again before you do, and there are still two of you in it.'] : []),
      home(c).mine ? 'Then you push the desk in front of the door, and you sleep in your shoes.' : all ? 'You don’t live in Room 214 any more. You put the tin under your arm, and you run all the way to where you live now.' : 'Then you push the bench in front of the door, and you sleep in your shoes.',
    ]; } },
    { fx: 'silence' },
  ],
};
