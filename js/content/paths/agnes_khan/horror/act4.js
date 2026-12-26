// The horror's last night (Agnes Khan), and how it ends. The narration's them by now, and it says so.
import { hor, real, copyOf, weak, honest, knows, endNight, givenLabels, PEOPLE } from '../horror_mech.js';
import { called, willingly } from './door.js';
import { night, home } from './act1.js';
import { OUT } from './walkout.js';

export const ACT4 = [
  {
    id: 'khan.hor.n15', title: 'TODAY', sub: 'Late December 2005', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const H = hor(g);
      const truth = H.truth;
      // If there's nobody left who'd come, and she told the counselor the truth, then it's her.
      const mine = real(g)[0] || (honest(g) ? 'counselor' : null);
      const at = home(ctx); const seed = g.state.seed || 1;
      const c1 = copyOf(g, [mine]);
      const c2 = copyOf(g, [mine, c1]);
      // Three of them. If somebody real is coming, one of the others is doing her.
      const three = mine ? [mine, `x-${mine}`, seed % 2 ? 'x-emee' : `x-${c1}`] : [`x-${c2}`, `x-${c1}`, 'x-emee'];
      // A fixed order for this save, so a reload doesn't tell you anything.
      const order = three.map((id, i) => ({ id, k: (seed * (i + 3) * 7919) % 101 })).sort((a, b) => a.k - b.k).map((o) => o.id);
      const k = knows(g); const knocks = hints(order, mine, seed, k >= 3); const other = H.given.includes('luft') || !at.mine ? 'stripped' : 'made';
      return [
        ...night(15, 'Don’t let them in', 'TODAY'),
        { fx: 'silence' },
        at.room === 'kitchen' ? 'You wake up in the church kitchen, in the dark, on your own bench.' : 'You wake up in your own room, in the dark, in your own bed.',
        `You’re very thin. You smell awful. There’s a glass of water by ${at.room === 'kitchen' ? 'your head' : 'the bed'}, and somebody has been changing it, because it’s clean.`,
        // The bowl on the shelf, since the fourth night (evenings.js).
        'There’s a bowl on the shelf, and it’s empty. You’ve been filling it for us every night. It was a sweet thought. We don’t drink milk.',
        'You do. You get up at three with your eyes shut, and you hold it in both hands, and you drink it, and you lick the bowl. Then you go back to bed. You haven’t kept anything else down for months.',
        weak(g) ? 'You forgot about it a lot, though. You can’t sit up without holding on to the wall.' : 'You’d be dead by now if you hadn’t. We only noticed it last week. We’d very much like to know who’s been waking you up for it.',
        truth ? 'The light at your feet is very small tonight.' : 'Eejee is at your feet.',
        'eejee: ..?',
        'You’ve been asleep for a long time, and it’s the last week of December, and it’s 2005.',
        'It’s today. We said that it would be today.',
        '~ We’ve been telling you what you do for four years. You get up at five. You pray. You find her on the outer track. Did you think that you were talking to yourself?',
        '--',
        'We’re under the door. You can see us on the floorboards. You thought that it was only the light in the corridor. It’s warm, isn’t it? You’ve been so cold.',
        'We’re coming in tonight. You can stay in bed and wait for us if you want to, but we’ve watched you for four years, and we think you’re going to get up and stuff your blanket in the gap.',
        ...(['letters', 'photo', 'rosary', 'drum'].some((id) => H.given.includes(id)) ? ['You had more things in here to do that with before you gave them to us.'] : []),
        'Three people are going to knock on your door as well. We’re not going to tell you which of them we sent.',
        // The rules off the tapes (tapes.js). The first one's that a real person answers what you asked, and the second that she gets small things wrong.
        'You know four rules for this, and you’ve been saying them under your breath since you woke up. You can leave out the first one. We’re going to be so loud tonight that you won’t hear a word that any of them says.',
        'That leaves you with three. We’d go with the second one, if we were you.',
        {
          widget: 'door',
          spec: { room: at.room, given: H.given, other, weak: weak(g), broke: Math.max(0, (H.broke || 0) - Math.floor(k / 2)), look: { bowl: 'ring' }, knocks,
            bot: (r) => {
              const x = r(); const to = (i) => ({ open: order[i], sent: order.slice(0, i), log: ['door'] }); const log = ['door', at.room === 'kitchen' ? 'tap' : 'wardrobe', 'window', 'door', 'tv', 'wall'].slice(0, 1 + Math.floor(r() * 6));
              return x < 0.4 && mine ? to(order.indexOf(mine)) : x < 0.58 ? to(Math.floor(r() * 3)) : x < 0.8 ? { floor: true, sent: order.slice(0, Math.floor(r() * 4)), log } : { shut: true, sent: order, log };
            } },
          done: (c, res) => {
            return after(c, res, { mine, truth });
          },
        },
      ];
    },
  },
];

// How you could tell, if you could (ui/khan/keep.js). Somebody real stands in the light and moves her feet, or she's tired and it isn't even, or you hear her walk up to the door and away again.
// She's got two of those, or all three if Khan's learned enough by now (`sure`), and one of the others always has one of them. The third one knocks in a way that nobody does. If nobody real's coming it's the same, and all three of them are theirs.
function hints(order, mine, seed, sure) {
  const SIGNS = ['feet', 'tired', 'steps']; const fakes = order.filter((id) => id !== mine); if (seed % 3 === 1) fakes.reverse(); const k = Math.floor(seed / 3);
  return order.map((id) => {
    if (id === mine) return { id, real: true, ...Object.fromEntries(SIGNS.filter((_, i) => sure || i !== k % 3).map((s) => [s, true])) };
    const i = fakes.indexOf(id); return i === fakes.length - 1 ? { id, real: false, pace: k % 2 ? 'even' : 'echo' } : { id, real: false, [SIGNS[(k + 1 + i) % 3]]: true };
  });
}

// ───────────────────────── how it ends ─────────────────────────
// ui/khan/keep.js is what comes before it. res: { open: id } | { floor: true } | { shut: true }, and { sent: [ids], log: [where the light got away from her] } with any of them.
// mine: who'd really come, or null. truth: she turned around on the night before. → beats
export const after = (c, res, { mine, truth }) => {
  const her = mine && { id: mine, name: called(c.game, mine), sent: !!res?.sent?.includes(mine) };
  return res?.open && res.open === mine ? opened(c, mine, truth, res) : res?.open || res?.floor || res?.left || res?.lights ? taken(c, res || {}, her) : shut(her, res?.sent);
};
const TIMES = ['never', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times', 'ten times', 'eleven times', 'twelve times'];
const times = (n) => TIMES[n] || `${n} times`; const big = (t) => t[0].toUpperCase() + t.slice(1);

// What they read back to her while she's standing in it (ui/khan/gone.js), and only what's really in this save. → [{ who, text, item }]     item: what goes past her while they say it (ui/khan/given.js)
const GAVE = {
  letters: { who: 'godolphin', text: 'You gave us your grandmother’s letters. We’ve read all of them, dear, and she’s very worried about what you eat.', short: 'your grandmother’s letters' },
  photo: { who: 'darley', text: 'You gave us the photograph from over your bed. You’re fourteen in it, and you’ve just told the man with the camera to hurry up.', short: 'the photograph from over your bed' },
  rosary: { who: 'darley', text: 'You took your rosary off for us. All of the beads are still on it.', short: 'your rosary' },
  drum: { who: 'godolphin', text: 'Then there’s the drum that your grandmother made. We’ve been taking turns with it.', short: 'your drum' },
  labels: { who: 'byerley', text: 'One label maker, with the tape still in it. That’s been very useful to us.', short: 'your label maker' },
};
export function receipt(c) {
  const g = c.game; const H = hor(g); const given = H.given || []; const names = givenLabels(g); const L = [{ who: 'darley', text: 'We’ve kept a list of everything, and we’re going to read it out to you.' }];
  // On the table: people first, and then whatever they've got room for.
  const people = given.filter((id) => PEOPLE.includes(id)).map((id) => called(g, id)); const rest = given.filter((id) => !PEOPLE.includes(id));
  people.forEach((n, i) => { if (i < 2) L.push(i ? { who: 'godolphin', text: `You wrote down ${n} as well. We know what she was to you, dear.` } : { who: 'darley', item: 'name', text: `You wrote ${n}’s name on a piece of paper and gave us that. She stopped coming to see you, and you never asked us why.` }); });
  const alone = rest.slice(0, people.length ? 2 : 3); const more = rest.slice(alone.length); const medal = (id) => names[given.indexOf(id)].replace(/^Your /, '');
  for (const id of alone) L.push(GAVE[id] ? { who: GAVE[id].who, text: GAVE[id].text, item: id } : { who: 'byerley', text: `One ${medal(id)}. First place. I’ve pinned it on.`, item: id });
  if (more.length) { const l = more.map((id) => GAVE[id]?.short || `your ${medal(id)}`); L.push({ who: 'byerley', text: `And ${l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0]}. I signed for ${l.length > 1 ? 'those' : 'that'} myself.`, item: more }); }
  if (!given.length) L.push({ who: 'godolphin', text: 'You didn’t give us anything off that table. We weren’t cross about it. We’d only wanted to see what you’d say.' });
  // The bowl, the form, the rules, and what she did in the corridor.
  const M = H.milk || {}; if (M.of) L.push({ who: 'godolphin', text: M.n ? `You put milk out for us ${times(M.n)}. None of us drinks it, but it was lovely to be asked.` : 'You never put any milk out for us. That’s all right. It was you who was drinking it.' });
  if (H.form != null) L.push({ who: 'darley', text: H.form >= 3 ? 'You told Ms. Sakuma nearly all of it, and she wrote it down. That was the only time that we were worried.' : 'Ms. Sakuma came to see you with her form, and you hardly told her anything. Thank you for that.' });
  if (H.broke != null) L.push({ who: 'byerley', text: H.broke > 1 ? `You broke our rules ${times(H.broke)}, and they were very short rules.` : H.broke ? 'You broke one of our rules. I’d have let you off, but it’s on the list.' : 'You kept every one of our rules. I haven’t seen anybody do that before.' });
  const did = corridor(H.mem); L.push(...did.slice(0, L.length < 6 ? 2 : L.length < 9 ? 1 : 0));
  L.push({ who: 'darley', text: 'And then there’s tonight.' });
  return L;
}
// The eleventh night (ui/khan/doors.js, `mem`).
function corridor(M) {
  if (!M) return []; const said = M.told?.[M.told.length - 1];
  return [
    M.called && { who: 'darley', text: 'You rang somebody up from the corridor, and we answered it, and then none of us could think of anything to say.' },
    M.saw && M.saw.said !== M.saw.was && { who: 'byerley', text: `You said that there ${M.saw.said === 1 ? 'was one chair' : `were ${NUMBERS[M.saw.said] ?? M.saw.said} chairs`} in that room. There ${M.saw.was === 1 ? 'was one' : `were ${NUMBERS[M.saw.was] ?? M.saw.was}`}.` },
    M.held > 0 && { who: 'byerley', text: `You held the door of the linen cupboard shut for ${M.held} seconds. There wasn’t anybody on the other side of it.` },
    M.washed && { who: 'godolphin', text: 'You washed your hands at ten past three in the morning, and you did in between the fingers.' },
    said && { who: 'godolphin', text: `You told yourself, ‘${said}’ We heard you. It’s nice that you’ve got somebody to talk to.` },
  ].filter(Boolean);
}
const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

// She let the wrong one in, or there wasn't any floor left, or she shut the door on her friend (res.hand). First all of it, once, and then the rest of the list on a black page. Psychosis puts the page back.
const PLACES = { door: 'the door', window: 'the window', tv: 'the television', wardrobe: 'the wardrobe', tap: 'the tap', wall: 'the hole in the wall' };
function taken(c, res, her) {
  const H = hor(c.game); const at = home(c); const lines = receipt(c); const fakes = (res.sent || []).filter((id) => id !== her?.id).length;
  const n = {}; for (const id of res.log || []) if (PLACES[id]) n[id] = (n[id] || 0) + 1; const worst = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  const tonight = [
    worst ? `byerley: ${big(PLACES[worst])} got away from you ${times(n[worst])}.` : null,
    res.hand ? `darley: You opened the door for ${her.name}. That one was really her. Then you looked at us, and you shut it.` : null,
    her?.sent ? `darley: You sent ${her.name} away. That one was really her.` : null,
    her?.sent ? 'She sat down on the stairs for a while in case you changed your mind, and then she went home.' : null,
    fakes ? (her?.sent ? `darley: The other ${fakes > 1 ? 'two were' : 'one was'} us. You were right about that.` : `darley: You sent ${fakes > 2 ? 'three' : fakes > 1 ? 'two' : 'one'} of us away, and you were quite right.`) : null,
    her && !her.sent && !res.hand ? `${her.name} was on her way up the stairs. She’d have been here in a minute.` : null,
    !her ? 'godolphin: Nobody was coming for you. We didn’t like to say so.' : null,
    res.hand ? 'darley: There wasn’t anybody holding the light back after that, so we came in.' : res.open ? 'darley: And then you opened the door, and you let us in.' : 'darley: Nobody opened the door for us in the end, so we came in by ourselves.',
    'darley: That’s everything. Thank you, Khan.',
  ];
  return [
    { widget: 'gone', spec: { lines, given: H.given || [], room: at.room, look: { bowl: 'ring', otherBed: (H.given || []).includes('luft') || !at.mine ? 'stripped' : 'made' }, bot: () => null } },
    ...tonight,
    'We start with your feet, because they’re the nearest, and then we do your knees. You’ve been so cold, and it’s warm in here, and it doesn’t hurt at all.',
    her && !her.sent && !res.hand ? `You shout for ${her.name} until we get as far as your throat.` : 'You shout for your mother until we get as far as your throat.',
    res.open ? 'eejee: ..?' : 'eejee: ..!',
    res.open ? 'That one’s asking if anybody’s eaten.' : 'That one wants you to put your boots on. We’re wearing them.',
    res.open ? 'darley: We’re just about to.' : 'godolphin: Shh. It’s all right. You can stop now.',
    { fx: 'paper', which: 'you', data: { end: res.hand ? `You shut the door on ${her.name}’s hand.` : res.open ? (her?.sent ? `You sent ${her.name} away, and you opened the door for us. Thank you.` : 'You opened the door for us. Thank you.') : her?.sent ? `You sent ${her.name} away. Then you didn’t have anybody left to send away.` : 'You came down here to us. We were so pleased.' } },
    { do: { fn: endNight('psychosis') }, silent: true },
  ].filter(Boolean);
}
// She didn't open it for anybody, and it got light. Offerance goes on from here.
const NTH = ['first', 'second', 'third'];
const shut = (her, sent = []) => [
  'It’s getting light at the window. It’s the ordinary kind this time, and it’s gray, and it comes in over the snow on the sill.',
  'We go back out under the door. We don’t have to hurry.',
  her?.sent ? `The ${sent.length > 1 ? `${NTH[sent.indexOf(her.id)] || 'last'} one` : 'one who knocked'} was really ${her.name}. She sat down on the stairs for a while in case you changed your mind, and then she went home.` : null,
  her && !her.sent ? `${her.name} was still on her way up when it got light. She’s knocking now, and you’ve got both your hands over your ears.` : null,
  !her && sent.length ? 'None of them was real. You were right every time.' : null,
  'You’re sitting on the floor with your back against the door. You held it. You held it against everybody.',
  'byerley: Well held.',
  'player: Is it over?',
  'byerley: That was one night, greenhorn.',
  'You’re not going to be able to do it again tomorrow.',
  { fx: 'paper', which: 'you', data: { end: her && !her.sent ? `You left ${her.name} standing out there.` : 'You didn’t open the door for anybody.' } },
  { do: { fn: endNight('offerance') }, silent: true },
].filter(Boolean);

// It's really her. The two of them walk out through the corridor from the eleventh night, with its lamps on (ui/khan/homeward.js).
function opened(ctx, id, truth, res) {
  const name = called(ctx.game, id); const out = [
    { do: { flags: { cameFor: id } }, silent: true },
    ...willingly(id, name),
    { widget: 'homeward', spec: { who: id, name, room: home(ctx).room, lines: OUT[id] || OUT.flora, bot: () => null } },
    truth ? 'eejee: ...' : null,
    truth ? 'The yellow light’s come as far as the step. It looks back up the corridor for a second, and then it looks at you.' : null,
    truth ? 'player: I’ve eaten. I’m going to eat. I’ve got my boots on.' : null,
    truth ? 'eejee: ..!' : null,
    truth ? 'And it goes out.' : null,
    { fx: 'paper', which: 'you', data: { end: `You opened the door for ${name}.` } },
    { do: { fn: endNight('clairvoyance') }, silent: true },
  ].filter(Boolean);
  if (truth) return ['You open the door.', ...out];
  return [
    'You open the door.',
    'It’s her. It’s really her, and she’s out of breath.',
    'We’re right behind her. She can’t see us. We go all the way back down the corridor, and she’s standing right in the front of us, and she’s looking at you.',
    'byerley: Shut it.',
    { check: { stat: 'willpower', dc: 760, label: 'Look at her, and not at us' },
      pass: ['You look at her. You look at her for so long that you forget to listen, and when you look past her, there’s only a corridor.', ...out],
      fail: [
        'You look over her shoulder.',
        `You shut the door on ${name}. She’s got her hand in it. She screams, and you say sorry to her, and you push until it closes.`,
        'Nobody says anything on the other side of the door. Then the light comes in under it, and it comes in all at once.',
        ...taken(ctx, { ...res, open: null, hand: true }, { id, name }),
      ] },
  ];
}
