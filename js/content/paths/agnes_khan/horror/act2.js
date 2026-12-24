// The horror, nights 4 to 6: the empty academy. She wakes up in Room 214 and everybody's gone. The hub
// comes back, the same as it's been for years, with one thing changed in it each night.
import { hor, real } from '../horror_mech.js';
import { VOICE } from './voices.js';
import { season } from './act1.js';

const S = (game) => ['speed', 'stamina', 'strength', 'willpower', 'intelligence', 'charisma'].map((k) => Math.round(game.state.stats[k]));

// The false hub (ui/khan/horror.js `emptyhub`): play `n` things in it, each once.
//   { stats: [labels], people: [names] | null, actions: [{ id, label, desc, beats }], note, log }
function academy(ctx, spec, n, seen = []) {
  if (n <= 0) return [];
  const g = ctx.game;
  const v = S(g);
  const acts = spec.actions.filter((a) => !seen.includes(a.id));
  if (!acts.length) return [];
  return [{
    widget: 'emptyhub',
    spec: {
      name: g.state.name, when: spec.when, stats: spec.stats.map((label, i) => [label, v[i]]), people: spec.people, clock: spec.clock,
      actions: spec.actions.map((a) => ({ id: a.id, label: a.label, desc: a.desc, off: seen.includes(a.id) })), status: spec.status, note: spec.note, log: spec.log, left: n,
      bot: (r) => acts[Math.floor(r() * acts.length)].id,
    },
    done: (c, id) => {
      const a = acts.find((x) => x.id === id) || acts[0];
      return [...(typeof a.beats === 'function' ? a.beats(c) : a.beats), () => academy(c, spec, n - 1, [...seen, a.id])];
    },
  }];
}
const STATS = ['SPD', 'STA', 'STR', 'WIL', 'INT', 'CHA'];

export const ACT2 = [
  {
    id: 'khan.hor.n4', title: 'THE FOURTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => {
      const f = ctx.game.state.flags;
      const gone = f.kHome || f.dormD || f.expelled;
      return [
        { fx: 'horror', on: true },
        { fx: 'hum', bed: 'empty', secs: 6 },
        'You wake up in Room 214.',
        gone ? 'You don’t live in Room 214 any more.' : 'Lüft’s bed has been stripped down to the mattress. There’s a clean square on the wall where her calendar was.',
        'The radiator isn’t clanking. You lie there and wait for it, because it always does it twice, and it doesn’t do it.',
        'player: Lüft?',
        'You go out into the corridor. All the doors are open, all the way down, and all the beds are made.',
        'player: Is this for me? Did you send them away for me?',
        'eejee: ..!',
        'They want you to have a normal day.',
        () => academy(ctx, {
          when: 'Tracen Academy', stats: STATS, people: [], note: 'Good morning.', log: [],
          status: [['Students', '1'], ['Mood', 'Good']],
          actions: [
            { id: 'train', label: 'Train', desc: 'Raise a stat. Costs energy.', beats: [
              'You run the outer track. Somebody’s left the timing gate on, and it beeps when you go through it.',
              { text: '1:12.4', style: 'sys' },
              'You’re walking back with your hands on your hips when it beeps again.',
              { text: '1:12.9', style: 'sys' },
            ] },
            { id: 'social', label: 'Socialize', desc: 'Spend time with someone.', beats: [
              { widget: 'names', spec: { title: 'SOCIALIZE', names: [], text: '', bot: () => null } },
              'You go to the canteen instead. It’s laid for five hundred. There’s a tray at every place and the rice is still steaming.',
              'You sit down in your chair at the Agnes table and say good morning to it. You tell it about the tapes. You talk to it for about an hour, and you leave gaps for them to answer you.',
            ] },
            { id: 'rest', label: 'Rest', desc: 'Recover energy.', beats: [
              'You lie down on your bed. There’s a tap running in the showers.',
              'You get up and turn it off, and you lie down.',
              'There’s a tap running in the showers.',
              'You get up and turn it off. It’s a different one this time. The floor’s wet, and there are footprints in it, and they’re your size.',
              'You lie down.',
            ] },
            { id: 'outing', label: 'Go out', desc: 'Leave campus for a while.', beats: [
              'You go out through the front gates and follow the wall. You keep it on your left. You walk for twenty minutes past parked cars with nobody in them.',
              'You come to a pair of gates, and they’re the front gates, and you’re outside them.',
              'The road’s behind you. You could cross the road.',
              { prompt: 'You could cross the road.', choice: [
                { text: 'Cross the road.', then: ['It’s wider than you remember. You walk for quite a long time, and you step up on the other curb, and it’s the front gates.'] },
                { text: 'Go back in.', then: ['You go back in. It’s warmer in there, at least, and somebody’s made lunch.'] },
              ] },
            ] },
          ],
        }, 3),
        '--',
        'It gets dark at about four. You go around and turn on all the lights in the building, and you can see it from the track, all lit up with nobody in it.',
        'player: I would like them back now, please.',
        'eejee: ...',
        'player: Eejee. I’m asking nicely.',
        'You hear yourself say it. You can’t remember when you last asked for something nicely.',
      ];
    },
  },

  {
    id: 'khan.hor.n5', title: 'THE FIFTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => [
      { fx: 'horror', on: true },
      { fx: 'hum', bed: 'empty', secs: 6 },
      'You wake up in Room 214. It’s a normal day.',
      { fx: 'clock', text: 'Somebody has set your alarm clock. It says {t}, and it’s right. You should be asleep.', alt: 'Somebody has set your alarm clock. You should be asleep.', wait: true },
      () => academy(ctx, {
        when: 'Tracen Academy', people: ['Eejee', 'Eejee'], note: 'Good morning.', clock: true,
        // (What a mother asks. It reads differently after the ninth night.)
        stats: ['EATEN', 'SLEPT', 'COAT', 'SOCKS', 'WARM', 'HOME'],
        status: [['Students', '1'], ['Mood', 'Good']],
        log: ['You got up.', 'You got up.', 'You got up.'],
        actions: [
          { id: 'train', label: 'Train', desc: 'Raise a stat. Costs energy.', beats: [
            'You run until your knee goes, and then you go a bit further on it.',
            'There’s somebody in the stands. They’re right up at the top, sitting very straight, and they’ve got a coat on.',
            'It takes you eight minutes to get up there. It’s a coat. It’s a small one, for a child, and it’s been buttoned up over the back of the seat.',
            'It’s got your name inside the collar in your grandmother’s stitching.',
          ] },
          { id: 'social', label: 'Socialize', desc: 'Spend time with someone.', beats: [
            { widget: 'names', spec: { title: 'SOCIALIZE', names: ['Eejee', 'Eejee'], text: 'Spend time with someone.', bot: (r) => (r() < 0.5 ? 0 : 1) }, done: (c, i) => (i === 0 ? [
              'You sit on the canteen steps with the first one. They’re down your left side, where they’ve always been, and they’re not very bright today.',
              'eejee: ..?',
              'They want to know if you’ve got your coat.',
              'player: It’s in the stands.',
              'eejee: ..!',
              'They want you to go and put it on. You tell them it won’t fit you any more, and the light goes in and out for a while, like they’re trying to think of something else.',
            ] : [
              'You sit on the canteen steps with the second one.',
              'They’re in the doorway behind you, and they fill it. You can see your own shadow going all the way across the yard.',
              'player: Which one of you is it?',
              'eejee: ……',
              'They don’t want anything. They’re just looking at you.',
              'You sit there for as long as you can stand it. Then you get up, and you walk, and you make sure you don’t run.',
            ]) },
          ] },
          { id: 'rest', label: 'Rest', desc: 'Recover energy.', beats: [
            'You go to lie down.',
            'You’re on your knees. The boards are cold and your hands are already folded. You don’t remember getting down here.',
            'You get up, and you go to lie down.',
            'You’re on your knees.',
            { prompt: 'Rest.', choice: [
              { text: 'Rest.', then: ['You’re on your knees. It’s dark out now, and your legs have gone dead under you.'] },
              { text: 'Rest.', then: ['You’re on your knees. You’ve bitten through your lip, and you’ve been saying the same line for a while. It isn’t from any of the prayers.'] },
              { text: 'Rest.', then: ['You’re on your knees.', 'You’re on your knees.', 'You’re on your knees.'] },
            ] },
          ] },
          { id: 'race', label: 'Race', desc: '1 entered.', beats: [
            'You’ve been entered for something. Your silks are on a hanger in the changing room, ironed, with a number 1 on them.',
            'There are eighteen gates and they all open. You run last, because you always run last, and you make your move on the final turn with nobody in front of you.',
            'You go past the post, and the entire grandstand is lit up and empty, and the loudspeaker says your name.',
            { text: '1st · AGNES KHAN · 2nd · AGNES KHAN · 3rd · AGNES KHAN', style: 'sys' },
            'You always thought you’d like it more than that.',
          ] },
        ],
      }, 3),
      '--',
      'It’s dark again. You drag your mattress out into the corridor, where you can see both ends of it.',
      'You used to think that they needed you to be hated by everybody. You worked very hard at it. You were good at it, too.',
      'You wonder what they’re going to do with you, now that there’s nobody left to do it.',
    ],
  },

  {
    id: 'khan.hor.n6', title: 'THE SIXTH NIGHT', sub: 'Tracen Academy', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const who = real(g)[0] || 'reddesire';
      const near = !!real(g)[0];
      const PRAY = (id) => ({ id, label: 'Pray', desc: 'Pray.', beats: ['You pray.'] });
      return [
        { fx: 'horror', on: true },
        { fx: 'hum', bed: 'empty', secs: 6 },
        'You wake up on your knees.',
        { widget: 'emptyhub', spec: {
          name: g.state.name, when: 'Pray', stats: STATS.map(() => ['PRAY', 999]), people: ['Pray'], note: 'Pray.', status: [['Pray', 'Pray']], log: ['You prayed.', 'You prayed.', 'You prayed.', 'You prayed.', 'You prayed.'],
          actions: [PRAY('a'), PRAY('b'), PRAY('c'), PRAY('d'), { id: 'mail', label: 'Mail', desc: '1 unread.' }, PRAY('e'), PRAY('f'), PRAY('g'), PRAY('h')], left: 1,
          bot: (r) => (r() < 0.8 ? 'mail' : 'a') },
        done: (c, id) => (id === 'mail' ? [
          'Your keitai is under the mattress. It’s got one bar, and it hasn’t had one for weeks.',
          `There’s a mail on it from ${g.name(who)}.`,
          { text: `“${VOICE[who].stop}”`, style: 'dim' },
          'You read it standing up in the corridor. You try all four rules on it.',
          near ? 'She’s real.' : 'She’s real. She’s nine hundred kilometers away, and she’s the only one who still writes to you.',
          'eejee: ...',
          { prompt: 'They want you to put it down.', choice: [
            { text: 'Put it down.', eejee: 'byerley', words: ['Down.', 'Put it down.'], then: [
              'You put it down on the floor with the screen up. It stays lit for a minute, and then it goes out.',
            ] },
            { text: 'Write back.', do: { fn: (x) => { hor(x.game).answered = true; } }, silent: true, then: [
              'You write, “I don’t know how to come home.”',
              'You press send before anyone can stop you. The bar goes away. You don’t know if it sent.',
              'eejee: ..?',
              'You could swear that they’re pleased with you.',
            ] },
          ] },
        ] : [
          'You pray. When you look up it’s dark out, and your phone’s been buzzing under the mattress, and it’s stopped.',
          'There’s one mail on it. By the time you’ve got it open, the light’s gone out of the screen and it won’t turn back on.',
        ]) },
        '--',
        `You get up off the floor in the middle of ${season(ctx)}, and you walk out of the front doors, and across the yard, and through the front gates.`,
        'Nobody has told you to do it.',
        'You’ve got one foot off the curb.',
        { fx: 'silence' },
        { fx: 'cut', ms: 1400, wait: true },
        { widget: 'falsetitle', spec: { first: true, bot: () => 'continue' } },
        { fx: 'cut', ms: 900, wait: true },
      ];
    },
  },
];
