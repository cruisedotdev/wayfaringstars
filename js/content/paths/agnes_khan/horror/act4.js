// The horror's last night (Agnes Khan), and how it ends. The narration's them by now, and it says so.
import { hor, real, copyOf, weak, honest, knows, endNight, givenLabels, dice, dealOf, PEOPLE } from '../horror_mech.js';
import { TINT } from './deal.js';
import { visitor } from './ask.js';
import { called, willingly } from './door.js';
import { night, home } from './act1.js';
import { OUT } from './walkout.js';

// Whose run it is. She's the first one in.
const LEADS = { darley: 'I’m going in first! It’s my turn.', godolphin: 'I’ll be the first one in, dear. I’ll try not to scare you.', byerley: 'I’m going in first. Stand away from the door, greenhorn.' };

export const ACT4 = [
  {
    id: 'khan.hor.n15', title: 'TODAY', sub: 'Late December 2005', card: true,
    beats: (ctx) => {
      const g = ctx.game;
      const H = hor(g);
      const truth = H.truth;
      // Anybody who'd really come could be the one who does. If there's nobody left, and she told the counselor the truth, then it's her.
      const r = dice(g, 'door'); const pick = (l) => l[Math.floor(r() * l.length)]; const mine = pick(real(g)) || (honest(g) ? 'counselor' : null);
      const at = home(ctx); const copies = ['flora', 'luft', 'flight', 'caviar', 'reddesire', ...(g.state.flags.zWithKhan ? ['zange'] : [])].filter((id) => id !== mine && g.state.bonds[id]?.met).sort(() => r() - 0.5);
      const c1 = copies[0] || copyOf(g, [mine]); const c2 = copies[1] || 'emee';
      // Three of them. If somebody real is coming, one of the others is doing her. It's a different three each time that somebody plays it, but loading the save again doesn't change anything.
      const order = (mine ? [mine, `x-${mine}`, r() < 0.4 ? 'x-emee' : `x-${c1}`] : [`x-${c1}`, `x-${c2}`, c2 === 'emee' ? 'x-luft' : 'x-emee']).map((id) => ({ id, k: r() })).sort((a, b) => a.k - b.k).map((o) => o.id);
      // Whoever she let in the last time that somebody played this is the first one that they try (deal.js).
      const D = dealOf(g); const first = D.first && g.state.bonds[D.first]?.met && !H.given.includes(D.first) ? `x-${D.first}` : null;
      if (first) { const i = order.indexOf(first); if (i >= 0) order.splice(i, 1); else order.splice(order.findIndex((id) => id !== mine && !(mine && id === `x-${mine}`)), 1); order.unshift(first); }
      // Each of theirs breaks two of the four rules, or three if Khan's learned enough by now.
      const k = knows(g); const used = { ask: new Set(), say: new Set() }; const knocks = order.map((id) => visitor(ctx, { id, real: id === mine, rand: r, used, broken: [1, 2, 3, 4].map((n) => ({ n, k: r() })).sort((a, b) => a.k - b.k).slice(0, k >= 3 ? 3 : 2).map((o) => o.n) }));
      const other = H.given.includes('luft') || !at.mine ? 'stripped' : 'made';
      return [
        ...night(ctx, 'Don’t let them in'),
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
        D.by ? { text: LEADS[D.by], tint: TINT[D.by] } : null,
        'We’re coming in tonight. You can stay in bed and wait for us if you want to, but we’ve watched you for four years, and we think you’re going to get up and stuff your blanket in the gap.',
        ...(['letters', 'photo', 'rosary', 'drum'].some((id) => H.given.includes(id)) ? ['You had more things in here to do that with before you gave them to us.'] : []),
        'Three people are going to knock on your door as well. We’re not going to tell you which of them we sent.',
        // The rules off the tapes (tapes.js), and what she can do with them (ask.js).
        'We won’t come in while there’s somebody at the door, because that would be rude. You’ll have about two minutes with each of them.',
        'You can write to them. A question goes under the door on a piece of paper, and whoever it is has to write you an answer.',
        'You know the four rules for this. You’ve been saying them under your breath since you woke up. If one of them breaks a rule, it’s us, so ask about all four.',
        {
          widget: 'door',
          spec: { room: at.room, by: D.by, given: H.given, other, weak: weak(g), broke: Math.max(0, (H.broke || 0) - Math.floor(k / 2)), look: { bowl: 'ring' }, knocks,
            bot: (r) => {
              const x = r(); const to = (i) => ({ open: order[i], sent: order.slice(0, i), log: ['door'] }); const log = ['door', at.room === 'kitchen' ? 'tap' : 'wardrobe', 'window', 'door', 'tv', 'wall'].slice(0, 1 + Math.floor(r() * 6));
              return x < 0.4 && mine ? to(order.indexOf(mine)) : x < 0.58 ? to(Math.floor(r() * 3)) : x < 0.8 ? { floor: true, sent: order.slice(0, Math.floor(r() * 4)), log } : { shut: true, sent: order, log };
            } },
          done: (c, res) => {
            hor(c.game).out = { mine, open: res?.open || null, sent: res?.sent || [] };
            return after(c, res, { mine, truth });
          },
        },
      ];
    },
  },
];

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
// The hallway (ui/khan/doors.js, `mem`).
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
