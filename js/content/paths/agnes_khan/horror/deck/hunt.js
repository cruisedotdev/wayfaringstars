// The treasure hunt (Agnes Khan's horror; docs/khan/HORROR17.md §5). Darley's. Somebody's left her drawings, and at the end there's a cookie.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.hunt', title: 'TONIGHT', sub: '{date}', card: true,
  beats: (ctx) => [
    ...night(ctx, 'Tonight'),
    ctx.game.state.flags.expelled ? 'You’ve been expelled, but they haven’t asked for your library card back. You’ve been in the school library since dinner, reading about people who couldn’t sleep either. Most of them died.' : 'You’ve been in the school library since dinner, reading about people who couldn’t sleep either. Most of them died.',
    'At eleven the janitor tells you to go home. By the time you’ve packed your bag he’s gone, and he’s turned half of the lights off.',
    'You go down to the lockers to get your shoes.',
    { widget: 'hunt', spec: { seed: seedOf(ctx.game, 'hunt'), own: !!home(ctx).mine, bot: (q) => ({ cookie: q() < 0.9 }) }, done: (c, res) => { const all = res?.cookie !== false; return [
      all ? 'The cookie’s still warm.' : 'You give up, and you go to bed. There’s a cookie on the floor next to it, and it’s still warm.',
      { prompt: 'It’s got chocolate in it.', choice: [
        { text: 'EAT IT', then: ['It’s a very good cookie. You eat it standing up, and you check the floor for another one.', all ? 'darley: You found all of them, little lamb! You’re so clever!' : 'darley: You didn’t find all of them, little lamb! You can have it anyway!', 'player: Did you make these?', 'darley: I only did the drawings!'] },
        { text: 'THROW IT OUT', then: ['You open the window and throw it as far as you can. You’re twenty, and you know about cookies on floors.', all ? 'darley: That was your prize, little lamb!' : 'darley: I only wanted to cheer you up, little lamb!', 'player: Who baked it?', 'darley: You always ask so many questions!'] },
      ] },
      ...(all ? ['You put the drawings back in the tin, all of them except the last one. You turn that one over and look for a name, and there’s only half of a sun.'] : []),
      home(c).mine ? 'Then you push the desk in front of the door, and you sleep in your shoes.' : all ? 'You don’t live in Room 214 any more. You put the tin under your arm, and you run all the way to where you live now.' : 'Then you push the bench in front of the door, and you sleep in your shoes.',
    ]; } },
    { fx: 'silence' },
  ],
};
