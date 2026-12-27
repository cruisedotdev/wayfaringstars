// The message (Agnes Khan's horror; docs/khan/HORROR18.md §4). Byerley’s. She’s got something to take to an officer, and he’s at the other end of a trench (ui/khan/deck/trench.js). It can be lost, and then somebody else takes it the rest of the way.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

const KINDS = ['flares', 'barrage', 'gallery', 'gas'];
// What she's still got of it when she wakes up, by what it was that got to her.
const LEFT = {
  flares: 'You can still see it when you shut your eyes, a white light that’s coming down very slowly.', barrage: 'Your ears are ringing. You say “hello” out loud, and it sounds like it’s coming from next door.',
  gallery: 'There’s clay under your fingernails, and it’s blue.', gas: 'Your pillow smells of rubber, and your eyes won’t stop watering.',
};

export default {
  id: 'khan.hor.trench', title: 'TONIGHT', sub: '{date}', card: true,
  finds: { umbrella: 'An umbrella from lost and found, stuck in the sandbags. It was dry.', names: 'A few hundred names, cut into the planks. They were all in the same handwriting, and yours was the last one.', letter: 'A letter to Emee, in your handwriting. “They’re looking after me.” You’ve never written it.' },
  beats: (ctx) => {
    const H = home(ctx); const dorm = H.room === 'dorm';
    return [
      ...night(ctx, 'The message'),
      'Somebody’s pushed an envelope under the door. It says GREENHORN on it in pencil, and whoever wrote that pressed so hard that it went through the paper.',
      'There’s a second envelope inside, and it’s been stuck down. There’s a slip of paper with it.',
      'It says that the telephone’s been cut off, so somebody has to take this to the officer by hand. You’re supposed to be fast. It won’t take long.',
      'player: What officer? It’s ten past two!',
      dorm ? 'If you don’t go, she’ll come up here and get you. You put your running shoes on and climb out of the window in the washroom.' : 'If you don’t go, she’ll come here and get you. You put your running shoes on, and you’re very careful with the church door.',
      'The lights are on at the racecourse. There’s a starting gate at the top of the straight, and one of the stalls is open at the back.',
      { widget: 'trench', spec: { seed: seedOf(ctx.game, 'trench'), bot: (r) => { const lost = r() < 0.3; const read = !lost && r() < 0.6; return { how: lost ? 'lost' : 'there', hits: lost ? 3 : Math.floor(r() * 3), read, kept: read && r() < 0.4, by: lost ? KINDS[Math.floor(r() * 4)] : null }; } },
        done: (c, res) => { const { how = 'there', hits = 0, read = false, kept = false, by = null } = res || {}; return how === 'lost' ? [
          { fx: 'silence' },
          'You’re in your bed, and your arms are on top of the blanket, one on each side of you. You’ve never slept like that.',
          LEFT[by] || LEFT.barrage,
          'There’s a cardboard label tied to the top button of your pajamas. It’s got your name on it, and a time, and somebody’s written “quite well” under that.',
          'player: I was nearly there! I was, like, two corners away!',
          'You try to tear it off, and the string’s been tied by somebody who’s tied a lot of them. You need your teeth for it.',
          '--',
          'There’s another envelope under the door in the morning. It’s empty, and it says RECEIVED on the front, and that it was forty minutes late.',
          'So somebody got there with it. You never even found out what it said.',
        ] : [
          { fx: 'silence' },
          'You go back up the steps, and you come out on the grass right behind the finishing post. You can see the starting gate from there. It’s one straight, and it takes you four minutes to walk back.',
          hits ? 'You’ve got mud in your hair, and in your ears, and down the back of your neck. There isn’t any mud on the racecourse.' : 'There isn’t a trench. You stamp on the grass in a few places, to make sure.',
          ...(kept ? ['The letter’s still in your coat when you get into bed. You read it again, and you’re looking for a mistake. It’s your handwriting, and it’s even got your spelling in it.'] : read ? ['You’ve never written to Emee that you’re fine. She’d be on the next plane.'] : ['You should’ve read it. It had your handwriting on it, and you just left it there with the other ones.']),
          kept ? 'player: Who’s looking after me?' : 'player: Who writes something like that?',
          'You open the new envelope under your blanket. There’s a sheet of paper in it, and a pencil.',
          'It already says “Dear Emee,” at the top. The rest of it’s empty.',
          ...(kept ? ['--', { text: 'The coat’s on its hook in the morning. There’s nothing in the pocket except for a slip of paper that says PASSED BY CENSOR.', style: 'dim' }] : []),
        ]; } },
    ];
  },
};
