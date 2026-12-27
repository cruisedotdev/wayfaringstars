// What's said at the festival, and the version of it in words (Agnes Khan's horror; docs/khan/HORROR18.md). fest.js is the one that she walks around in.
import { h, win, btn, clear } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { gentle } from '../view.js';
import { flatWhisper } from '../whisper.js';
import { flatGoal } from '../goal.js';
import { flatPa } from '../pa.js';
import { recall } from '../recall.js';
import { plan, small, THINGS } from './fest_plan.js';

export const MINE = {
  pillow: 'That’s my pillow. There’s drool on it.', clock: 'That’s my alarm clock. It’s five minutes slow, like it always is.', boot: 'That’s my boot. The other one had better be at home.', bowl: 'That’s the milk bowl. It was on my altar this morning.', rosary: 'Those are my beads. I had them on.', drum: 'That’s my drum. Nobody touches my drum.',
  letters: 'Those are my grandmother’s letters. They’d better not have read them.', photo: 'That’s me and Flora. It hangs over my bed.', labels: 'That’s my label maker. I’ve been looking for that.', statue: 'That’s the third one. She looks furious.', medal: 'That’s my medal. I won that.',
};
export const PA = {
  lost: 'Attention, please! We’ve got a lost child here. She’s got black hair, and she’s very rude, and she answers to Agnes. If you see her, please bring her back to the gate!', over: 'That’s everything! Thank you all for coming. Please take your belongings with you, and don’t forget the child.',
};
// ───────────────────────── in words ─────────────────────────
// The same festival (fest_plan.js): the same five things, three of them at the games and two lying around. There are three lanes with four places in each of them, and after she's found two, and again after four, the places aren't where they were. Most of it's only that. What happens by itself comes one at a time, with at least three screens in between (now).
const LIES = {
  alley: { see: 'There’s only room for one person back here. There are crates, and gas bottles, and one bulb on a wire.', it: (n, is) => `Your ${n} ${is} on one of the crates, on a clean white cloth.` },
  mats: { go: 'THE MATS', see: 'There are mats on the ground here, with low tables and cushions. There’s food in all of the bowls.', it: (n, is) => (n === 'boot' ? 'Your boot is standing at the edge of them.' : `Your ${n} ${is} on one of the tables.`) },
  shrine: { go: 'THE SHRINE', see: 'It’s darker in here, and there’s gravel. There’s a small wooden shrine, and a box for the money, and wires with hundreds of paper fortunes tied to them.', it: (n, is) => (n === 'letters' ? 'Your letters are tied to one of the wires, in between everybody’s fortunes.' : `Your ${n} ${is} on the lid of the box.`) },
  tower: { go: 'THE DRUMS', see: 'There’s a yard with a wooden tower in it, and there’s a big drum on top. The ground around it has been worn down in a circle, where people dance.', it: (n, is) => `Your ${n} ${is} leaning on the bottom of the tower.` },
  masks: { go: 'THE MASKS', see: 'It’s a stall with masks. They hang in rows, all the way up to the roof.', it: (n, is) => `Your ${n} ${is} hanging in the middle of them.` },
  counter: { go: 'THE CANDY APPLES', see: 'It’s a stall with candy apples. They’re standing in rows, and nobody’s selling them.', it: (n, is) => `Your ${n} ${is} on the counter, on a clean white cloth.` },
  path: { go: 'THE PATH', see: 'Past the last stall the lanterns go on along a path, and then up the side of a mountain, back and forth, to something small at the top.', it: (n, is) => `Your ${n} ${is} on a stone by the side of the path.` },
};
const PLAYS = {
  rings: { go: 'THE RINGS', see: 'There’s a table with five pegs behind it, and a pile of rope rings.', it: (n, is) => `Your ${n} ${is} behind the peg in the middle.`, name: 'THROW A RING', sound: 'rings', miss: ['It bounces off the end of the peg and rolls away.', 'It goes over the peg next to yours. There’s nothing of yours at that one.', 'It lands flat on the board. You turn around to get another ring, and when you look back your peg’s right in front of you.'], hit: 'It goes around the peg three times on the way down, and then it’s still.' },
  cork: { go: 'THE CORK GUN', see: 'There’s a gun on the counter, and a handful of corks, and two shelves with prizes.', it: (n, is) => `Your ${n} ${is} up there in between the tins.`, name: 'SHOOT', sound: 'cork', miss: ['You hit the tin next to it. It falls over the back.', 'You hit it. It rocks, and then it stands still again.', 'The cork hits the cloth. You look down to push another one in, and when you look up it’s standing right at the front of the counter.'], hit: 'It tips over, slowly, and it falls down behind the shelf.' },
  scoop: { go: 'THE TUB', see: 'There’s a tub of water with rubber balls going around in it, and a stack of paper scoops.', it: (n, is) => `Your ${n} ${is} floating around with them, on a white tray.`, name: 'DIP THE SCOOP IN', sound: 'plop', miss: ['The paper gets wet, and it tears.', 'You’ve got something. It’s only a ball, and it falls through the paper.', 'It tears again. You turn around to get another scoop, and when you look back it isn’t going around any more. It’s waiting right in front of you.'], hit: 'You get the paper under it, and you lift it out, and it holds.' },
};
const LANES = ['It’s a lane with stalls on both sides, and lanterns on strings over it.', 'It’s a narrow lane. There are cloths hanging down on both sides, and you can see the gate over the top of them.', 'It’s the lane at the far end. There are puddles here, and a cable with boards over it.'];
const SELL = 'One of the stalls is selling alarm clocks now. There are thirteen of them, and all of them are five minutes slow.';
export function festText(io, spec = {}) {
  return new Promise((resolve) => {
    const P = plan(spec.seed || 1, spec.given || []); const soft = gentle(); const r = small((spec.seed || 1) * 17 + 3); const T0 = performance.now(); const root = stage(io, 'room'); const top = h('div'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(top, win('THE FESTIVAL', [say, acts])); const name = (f) => THINGS[f.id].name; const W = flatWhisper;
    const res = { found: [], hung: 0, gave: null, ate: false }; let goal = 'Find the five things on the list, and hang them on the gate.'; const miss = {}; const seen = {}; let open = false; let last = null; let drums = null; let rest = 0; const now = (k, l) => { if (seen[k] || rest < 3) return null; seen[k] = true; rest = 0; return l; };
    const show = (lines, list) => { rest += 1; clear(top); clear(say); clear(acts); const g = flatGoal(goal); if (g) top.append(g); say.append(...lines.flat().filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...list.filter(Boolean).map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const left = () => P.five.filter((f) => !f.got); const carried = () => P.five.filter((f) => f.got && !f.hung); const spots = [...Object.keys(PLAYS), ...Object.keys(LIES), 'fish', 'noodles'];
    const mixed = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; }; let order = mixed(spots); const GO = { fish: 'THE GOLDFISH', noodles: 'THE NOODLES' }; const title = (k) => PLAYS[k]?.go || LIES[k]?.go || GO[k];
    const list = (back) => show(['Hang these on the gate.', ...P.five.map((f) => h('p', `${name(f)}${f.hung ? ', and it’s on the gate' : f.got ? ', and you’ve got it' : ''}`))], [['PUT IT AWAY', back]]); const LIST = (back) => ['LOOK AT THE LIST', () => list(back)];

    // ── the gate ──
    const gate = (more = []) => { if (res.found.length === 5 && !seen.dark) return dark(); const c = carried(); show([...more, open ? 'The gate’s open.' : `The gate’s shut. ${res.hung ? `There’s something on ${['', 'one', 'two', 'three', 'four'][res.hung]} of the five hooks.` : 'There are five empty hooks on it.'}`],
      [...c.map((f) => [`HANG UP THE ${name(f).toUpperCase()}`, () => hang(f)]), open ? ['GO HOME', end] : null, res.found.length < 5 && !open ? ['GO INTO THE LANES', () => lane(0)] : null, LIST(() => gate())]); };
    const hang = (f) => { f.hung = true; drums?.stop(1); drums = null; res.hung += 1; snd.play('festhang', { v: 0.6 }); if (res.hung === 5) { open = true; goal = 'Go home.'; snd.play('creak', { v: 0.45, rate: 0.8 }); gate([flatPa('darley', PA.over), 'The gate opens by itself.']); } else gate([f.id === 'letters' ? 'You hang the letters on their hook. They swing a bit, and then they stop.' : `You hang the ${name(f)} on its hook. It swings a bit, and then it stops.`]); };
    const end = () => { drone.cut(); clear(io.stage); resolve({ found: res.found, hung: res.hung, gave: res.gave, ate: res.ate, secs: Math.round((performance.now() - T0) / 1000) }); };

    // ── the lanes ──
    const lane = (i, more = []) => { last = i; const n = res.found.length; const l = order.slice(i * 4, i * 4 + 4); show([...more, LANES[i], n >= 2 && now('lost', flatPa('darley', PA.lost)), n >= 3 && now('sell', SELL), n >= 4 && now('quiet', 'The drums have stopped, and they don’t start again.')], [...l.map((k) => [k === 'alley' ? 'GO BEHIND THE STALLS' : `GO TO ${title(k)}`, () => place(k)]), ['GO TO THE NEXT LANE', () => lane((i + 1) % 3)], ['GO BACK TO THE GATE', () => gate()], LIST(() => lane(i))]); };
    // Something's somewhere else when she comes back out.
    const moved = () => { const n = res.found.length; if ((n !== 2 && n !== 4) || seen[`moved${n}`]) return []; seen[`moved${n}`] = true; order = mixed(order); rest = 0; return n === 2 ? ['There’s a cloth across the lane that you came in by. You go around it, and the stalls on the other side aren’t the ones that were there before.', W('I came through here before.')] : ['You come out in a different lane than the one you went in from.']; };
    const on = () => ['GO BACK TO THE LANE', () => { if (res.found.length === 5) dark(); else lane(last ?? 0, moved()); }];
    const got = (f, first) => { f.got = true; res.found.push(f.id); snd.play('chime', { v: 0.3 }); const n = res.found.length; const gave = P.given.includes(f.id); if (gave && !res.gave) { res.gave = f.id; recall.find('fest', 'gave'); } if (n === 5) goal = 'Go back to the gate, and hang up everything that’s on the list.';
      rest = 0; show([first, W(gave ? 'I gave this away. I put it on their table myself.' : MINE[f.id])], [n === 5 ? ['LOOK AROUND', dark] : on()]); };
    const place = (k) => {
      const f = left().find((q) => (q.game || q.lies) === k); const n = res.found.length; const is = f?.id === 'letters' ? 'are' : 'is';
      if (PLAYS[k]) { const G = PLAYS[k]; const go = (more) => { const t = miss[k] || 0; show([G.see, 'There’s nobody here to pay.', f ? G.it(name(f), is) : 'There’s nothing of yours here.', ...more], [f && [G.name, () => { snd.play(G.sound, { v: 0.5 }); if (t < (soft ? 1 : 2 + (f.id.length % 2))) { miss[k] = t + 1; go([G.miss[t]]); } else got(f, t > 2 || !t ? G.hit : `${G.hit} You’ve got your ${name(f)} back.`); }], on()]); }; return go([]); }
      if (k === 'fish') return show(['There’s a long blue tank with goldfish in it. They’re swimming around.'], [on()]);
      if (k === 'noodles') return show(['There are noodles frying on a hot plate. Nobody’s turning them, and they aren’t burning.', res.ate && 'There’s a paper plate next to them, and it’s yours.'], [!res.ate && ['EAT SOME NOODLES', () => { res.ate = true; show(['You eat a plate of them, standing up.', W('They’re good, actually. I’m not paying for them.')], [on()]); }], on()]);
      const L = LIES[k]; const extra = []; const more = [];
      if (k === 'tower') extra.push(now('sticks', 'The drums stopped when you came around the corner.'));
      if (k === 'masks') { const t = seen.faces = Math.min(3, (seen.faces || 0) + 1); extra.push(['They’re all turned to the side.', 'Some of them are turned to the front now.', 'All of them are turned to the front now.'][t - 1]); if (t === 3) more.push(['LOOK AT THE MASKS', () => { recall.find('fest', 'masks'); show(['They’re only paper.', W('What? Have I got something on my face?')], [on()]); }]); }
      if (k === 'shrine') { extra.push('There’s a candle on the step of the shrine, and it’s lit.'); more.push(['LOOK AT THE CANDLE', () => { recall.find('fest', 'candle'); show(['It’s on a saucer, and it’s burned halfway down.', W('That’s one of ours. It’s from the common room.')], [f && ['LOOK AROUND', () => place(k)], on()]); }]); }
      if (k === 'path') more.push(['WALK UP THE PATH', () => show(['You walk toward the mountain for a while. It doesn’t get any closer.', 'When you turn around, the last stall’s right behind you.', W('There isn’t a mountain in Fuchū.')], [f && ['LOOK AROUND', () => place(k)], on()])]);
      show([L.see, f && L.it(name(f), is), ...extra], [f && [`TAKE THE ${name(f).toUpperCase()}`, () => got(f, `You pick up your ${name(f)}.`)], ...more, on()]);
    };
    // ── the way back ──
    const dark = () => { seen.dark = true; snd.play('festlamp', { v: 0.6 }); show(['The lanterns at the far end go out. Then the ones in the next lane go out, and the ones after that, one lane at a time.', 'There’s one row left. It goes back to the gate.'], [['WALK TO THE GATE', () => { drums = soft ? null : snd.loop('festtaiko', { v: 0.3 }); show([soft ? 'It’s a long lane, and you can hear your own feet.' : 'The drums start again. They’re behind you, and they’re coming closer.', 'The gate’s in front of you, with all of its lanterns on.'], [['KEEP WALKING', () => gate()], ['TURN AROUND', () => { drums?.stop(0.2); drums = null; show([soft ? 'There’s nobody there. The lane’s dark all the way down.' : 'The drums stop. There’s nobody there, and the lane’s dark all the way down.', !soft && W('I can hear you, you know.')], [['KEEP WALKING', () => gate()]]); }]]); }]]); };
    show(['It’s a festival. There are stalls and paper lanterns, and there are noodles frying on a hot plate, and nobody’s turning them.', 'The gate shuts behind you. There’s a list in your hand, and five things on it, and all of them are from your room.', 'At the top it says to hang them on the gate.', W('That’s my handwriting, and I didn’t write it.')], [['LOOK AT THE GATE', () => gate()], ['GO INTO THE LANES', () => lane(0)]]);
  });
}
