// The message (Agnes Khan's horror; docs/khan/HORROR18.md §9.1). Byerley’s. The counselor's asked her to drop something off at the office, and on the way there it's a message for an officer, and the hall's a trench (ui/khan/deck/trench.js). It can be lost.
// It's the only night outside of the snow and the church where the raid comes up, and it never says more than the message does.
import { night, home } from '../act1.js';
import { seedOf, hor } from '../../horror_mech.js';

const KINDS = ['flares', 'barrage', 'gallery', 'gas', 'buried', 'over'];
// What she's still got of it when she wakes up, by what it was that got to her.
const LEFT = {
  flares: 'You can still see it when you shut your eyes, a white light that’s coming down very slowly.', barrage: 'Your ears are ringing. You say “hello” out loud, and it sounds like it’s coming from next door.',
  gallery: 'There’s clay under your fingernails, and it’s blue.', gas: 'Your pillow smells of rubber, and your eyes won’t stop watering.', buried: 'There’s earth in your mouth. You spit it out into your hand, and there’s a small stone in it.', over: 'Your elbows are bleeding, both of them, and so are your knees.',
};

export default {
  id: 'khan.hor.trench', title: 'TONIGHT', sub: '{date}', card: true,
  finds: { umbrella: 'An umbrella from lost and found, stuck in the sandbags. It was dry.', names: 'A few hundred names, cut into the planks. They were all in the same handwriting, and yours was the last one.', letter: 'A message in your handwriting. “There are three trucks on the north road, and they’ve got their lights off.”' },
  beats: (ctx) => {
    const at = home(ctx); const dorm = at.room === 'dorm'; const { expelled } = ctx.game.state.flags; const bed = dorm ? 'bed' : 'the bench by the stove';
    return [
      ...night(ctx, 'The message'),
      dorm ? 'You wake up because there’s somebody out in the hall. They’ve got a bad leg, and they’re walking away.' : 'You wake up because there’s somebody outside of the kitchen door. They’ve got a bad leg, and they’re walking away.',
      'It’s ten past two. There’s something white on the floor, and it wasn’t there when you went to sleep.',
      expelled ? 'player: If that’s my report card, I’ve already been kicked out!' : 'player: If that’s a bill, I’m broke!',
      'Nobody says anything. You get up.',
      { widget: 'trench', spec: { seed: seedOf(ctx.game, 'trench'), room: at.room, look: { otherBed: (hor(ctx.game).given || []).includes('luft') || !at.mine ? 'stripped' : 'made' }, bot: (r) => { const lost = r() < 0.3; const read = !lost && r() < 0.6; return { how: lost ? 'lost' : 'there', hits: lost ? 3 : Math.floor(r() * 3), read, kept: read && r() < 0.4, by: lost ? KINDS[Math.floor(r() * KINDS.length)] : null }; } },
        done: (c, res) => { const { how = 'there', hits = 0, kept = false, by = null } = res || {}; return how === 'lost' ? [
          { fx: 'silence' },
          `You’re in ${dorm ? 'your bed' : 'your blanket on the bench'}, and your arms are on top of the blanket, one on each side of you. You’ve never slept like that.`,
          LEFT[by] || LEFT.barrage,
          'player: Where is it? I had it! I had it in my hand!',
          `It’s not under the blanket. You take the sheet off, and then you look under ${bed}, and in both of your shoes.`,
          '--',
          'In the morning you go to the office and tell them that you’ve lost it.',
          '“Lost what?” says the secretary.',
          'player: The envelope! They needed it last night!',
          'She looks through a folder, and then through another one. She takes her time.',
          '“We weren’t waiting for anything last night,” she says.',
          'player: Are you sure?',
          '“Yes, dear. Go and have some breakfast.”',
        ] : [
          { fx: 'silence' },
          `You wake up in ${dorm ? 'your bed' : 'your blanket on the bench'}. Your legs hurt all the way up, and your feet are so cold that you have to look to see if they’re still there.`,
          hits ? 'You’ve got mud in your hair, and in your ears, and down the back of your neck.' : 'There isn’t any mud on you. You checked.',
          kept ? 'You’re holding something, and you’re holding it so hard that your fingers won’t open. You have to do it with the other hand, one after the other. It’s the envelope, and it’s still shut.' : 'The envelope’s on the floor by the door, where it was, and it’s still shut.',
          'It says “The Office” on it.',
          { prompt: 'It’s ten to three.', choice: [
            { text: 'BRING IT TO THE OFFICE NOW', then: [`${dorm ? 'You run, and it takes you two minutes.' : 'You run all the way to the school.'} The office is locked, and it’s dark in there. You push the envelope under the door, and then you sit down next to it.`, 'The secretary finds you there at seven, with your chin on your knees.', 'player: Is it late?', '“Late for what?” she says. She tears it open and has a look. “It’s an order for chalk, dear.”', 'player: But is it late?', '“No,” she says. “It’s not late.”'] },
            { text: 'GO BACK TO SLEEP', then: [`You get back into ${dorm ? 'bed' : 'your blanket'}. You can see it from there.`, 'After a while you get up and turn it over, so that you can’t read it.', 'You bring it to the office at seven, before breakfast. The secretary tears it open and has a look. It’s an order for chalk.', 'player: Is it late?', '“No, dear,” she says. “It’s not late.”'] },
          ] },
        ]; } },
    ];
  },
};
