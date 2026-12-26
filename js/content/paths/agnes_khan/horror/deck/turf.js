// The race that goes indoors (Agnes Khan's horror; docs/khan/HORROR17.md). Darley’s.
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

const NTH = { 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth' };
export default {
  id: 'khan.hor.turf', title: 'TONIGHT', sub: 'The academy’s own course', card: true,
  beats: (ctx) => [
    ...night(ctx, 'They’re all away but one'),
    'There’s a trial race tonight. It’s only twelve girls on the academy’s own course, on the grass, with the lights on, but there’s a list for it, and your name’s been on that for two weeks.',
    'You’re almost happy about it. A race is a race, and you know what to do in one.',
    'You’re in the first stall, on the rail. The others have gone in already. None of them says good evening, but nobody ever does in the gate.',
    'Then you see that your left shoe’s come undone.',
    'You’re still bending down when the gate opens.',
    'player: Shit!',
    { widget: 'turf', spec: { seed: seedOf(ctx.game, 'turf'), bot: (r) => { const pushed = +r().toFixed(2); return { place: pushed > 0.72 ? 9 : pushed > 0.45 ? 10 : pushed > 0.2 ? 11 : 12, of: 12, pushed }; } },
      done: (c, res) => { const p = res?.place || 12; const own = home(c).room === 'dorm'; return [
        { fx: 'silence' },
        own ? 'You lie down in your kit, with your shoes on, and you sleep like you haven’t slept in weeks.' : 'It’s your old bed, from when you still lived here. You lie down on it with your shoes on, and you sleep like you haven’t slept in weeks.',
        '--',
        { text: `${p === 11 ? '11th' : `${p}th`} of 12 · AGNES KHAN`, style: 'sys' },
        p === 12 ? 'That’s on the board downstairs in the morning. You were last. It says that you were beaten by eight lengths.' : `That’s on the board downstairs in the morning. You were ${NTH[p]}. You read it twice, because you never went past anybody.`,
        p === 12 ? 'player: I was tying my shoe!' : 'player: So who was behind me?',
        own ? 'There’s grass in your sheets when you make your bed. It’s been cut, and it’s still wet.' : 'You wake up where you live now, and there’s grass in your sheets. It’s been cut, and it’s still wet.',
        'You go out and have a look at the corridor. The floor’s clean, and it’s dry.',
        { text: 'You’ve got a white mark on your hip, too. It’s paint, from the rail.', style: 'dim' },
      ]; } },
  ],
};
