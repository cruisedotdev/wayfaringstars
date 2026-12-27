// The aquarium (Agnes Khan's horror; docs/khan/HORROR17.md, HORROR18.md). Godolphin’s. Somebody's handed in her student card there, and she walks
// through it to the shop after closing time (ui/khan/deck/tank.js).
import { night, home } from '../act1.js';
import { seedOf } from '../../horror_mech.js';

export default {
  id: 'khan.hor.tank', title: 'LOST PROPERTY', sub: 'The aquarium, after closing time', card: true,
  finds: { bag: 'A school bag with your name on the tag, in your handwriting. It wasn’t yours.', log: 'A feeding log. “FRI, one mandarin, after dark.”', mandarin: 'A mandarin that came out of the ceiling. You ate it.' },
  beats: (ctx) => {
    const H = home(ctx); const dorm = H.room === 'dorm';
    return [
      ...night(ctx, 'It only goes one way'),
      'The aquarium called this afternoon. Somebody’s handed in your student card, and you can pick it up at the shop.',
      'You haven’t been to the aquarium since you were on a school trip. But you look in your wallet, and your card isn’t in there, so it has to be yours.',
      'The woman on the phone said that they close at six, but she’d leave the doors open for you. She said that you can’t get lost, because it only goes one way.',
      { widget: 'tank', spec: { seed: seedOf(ctx.game, 'tank'), dorm, bot: (r) => ({ card: r() < 0.9, long: 110, kept: r() < 0.6 ? 'knock' : 'waited', ate: r() < 0.5, read: [] }) }, done: (c, res) => [
        { fx: 'silence' },
        res?.card === false ? 'You never got your card. You’ll have to call them again tomorrow, and you don’t want to.' : 'You put your card back in your wallet. The plastic’s cold, and it doesn’t warm up in your hand.',
        ...(res?.ate ? ['Your fingers still smell like mandarins.'] : []),
        dorm ? 'There’s water running down your window. You wipe it off with your sleeve, and it runs down again.' : 'There’s water running down the window over the sink. You wipe it off with your sleeve, and it runs down again.',
        'It’s on the inside. You lick your finger, and it’s salty.',
        'player: I’m not looking out there. You can forget it.',
        dorm ? 'You hang your towel over the curtain rail, and you lie down with your head at the other end of the bed.' : 'You hang the dish towel over it, and you lie down on the bench with your back to it.',
      ] },
    ];
  },
};
