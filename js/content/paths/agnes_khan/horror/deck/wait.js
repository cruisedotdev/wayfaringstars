// The waiting room (Agnes Khan's horror; docs/khan/HORROR17.md). Byerley’s. She’s been told to come to the counter, and there are a few thousand people in front of her (ui/khan/deck/wait.js).
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.wait', title: 'TONIGHT', sub: '{date}', card: true,
  beats: (ctx) => {
    const H = home(ctx); const dorm = H.room === 'dorm';
    return [
      ...night(ctx, 'Please wait'),
      'Somebody’s pushed a letter under the door. It’s typed, and it says GREENHORN on the envelope.',
      'Your papers aren’t in order. You’re supposed to bring your student card to the counter tonight, and it won’t take long.',
      'It’s signed in pencil. Whoever did that pressed so hard that it went through the paper.',
      'player: What papers? I haven’t got any papers.',
      'You’d still rather go down there than have her come up here, so you put on your shoes and find your card.',
      dorm ? 'The counter’s in the main building, behind the lockers. You must’ve walked past that door a hundred times, and it’s always been locked.' : 'It’s a long walk to the academy at this time of night. The counter’s in the main building, behind the lockers, and the door’s been left open for you.',
      { widget: 'wait', spec: { seed: seedOf(ctx.game, 'wait'), bot: (r) => ({ how: r() < 0.4 ? 'sat' : 'walked', num: 5120, next: 6483 }) },
        done: (c, res) => { const { how = 'late', next = 6483 } = res || {}; return [
          { fx: 'silence' },
          ...(how === 'late' ? ['The lamps go down a little, and a loudspeaker says that they’re closed. The door’s open.', 'You look at your number when you’re outside. It’s been stamped, and you’ve had it in your hand the entire time.'] : [
            how === 'sat' ? 'The shutter comes down behind you before you’re out of the door.' : 'There’s a door next to the window. It comes out behind the lockers, about four steps from where you went in.',
            'You look at your number when you’re outside.',
          ]),
          'It says that you’ve been seen, and it’s got today’s date on it. They didn’t even want your card.',
          `Then you turn it over. There’s a new number on the back, and it’s ${next}.`,
          'player: Oh, fuck off.',
          dorm ? 'You put it in the drawer with your socks and get into bed. It’s ten to five.' : 'You’re back in your bed at ten to five, and you’ve still got your shoes on.',
        ]; } },
    ];
  },
};
