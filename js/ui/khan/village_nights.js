// Nights 12 and 13 of Agnes Khan's horror (docs/khan/HORROR16.md), each in one go from her bed and back into it. outside_door.js is what they have in common.
//
//   pumpWidget(io, spec)   the blizzard and the pump (blizzard.js) → { given, looks, broke }                   pumpText   the same without WebGL
//   lakeWidget(io, spec)   her house, the box, and the lake (lake.js) → { given, looks, broke, found }         lakeText
//
// spec: outside_door.js has what's in it. The ones without WebGL tell the same story in pages, with the same choices.
import { h, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { stage } from './nights.js';
import { shimmer } from './shimmer.js';
import { picture } from './picture.js';
import { flatRule } from './rule.js';
import { boxWidget } from './rooms.js';
import { nightOut } from './outside_door.js';
import { blizzard } from './blizzard.js';
import { lake } from './lake.js';

export const pumpWidget = (io, spec) => nightOut(io, spec, blizzard(spec));
export const lakeWidget = (io, spec) => nightOut(io, spec, lake(spec));

// ───────────────────────── without WebGL ─────────────────────────
function page(io) {
  const root = stage(io, 'room'); const out = h('div.kh-say', { 'aria-live': 'polite' }); const row = h('div.actions'); root.append(out, row);
  const P = { root, say(...l) { clear(out); out.append(...l.filter(Boolean).map((t) => (typeof t === 'string' ? h('p', t) : t))); }, add: (el) => out.append(el), ask: (l) => new Promise((r) => { clear(row); row.append(...l.map((t, i) => { const [label, want] = [].concat(t); const b = btn(label, () => { clear(row); r(i); }, { cls: 'pixel' }); return want ? shimmer(b, ['Her.', 'Give her.', 'You won’t need her.']) : b; })); row.querySelector('button')?.focus({ preventScroll: true }); }) };
  return P;
}
// In her room: she takes as much as they want, and then there's only the door.
async function takes(p, spec) {
  const L = spec.lines || {}; const need = Math.min(spec.need ?? 1, spec.have.length); const got = []; const first = (L.bed || []).map(([, t]) => t);
  while (got.length < need) { const left = spec.have.filter((x) => !got.includes(x)); p.say(...(got.length ? [`You’ve got ${got.map((x) => (x.person ? `a page with ${x.label}’s name on it` : x.label[0].toLowerCase() + x.label.slice(1))).join(' and ')} in your hand.`, 'They’d like one more.'] : [...first, 'What are you taking?'])); const i = await p.ask(left.map((x) => [x.label, x.id === spec.want])); if (!p.root.isConnected) return null; const x = left[i]; got.push(x); snd.play(x.person ? 'writing' : 'book', { v: 0.4 }); if (x.person && L.name) { p.say(L.name(x.label)); await p.ask(['CONTINUE']); } }
  p.say(L.full || 'That’s what they wanted.'); await p.ask(['OPEN THE DOOR']); return got;
}
async function puts(p, spec, got) {
  const L = spec.lines || {}; for (const x of got) { await p.ask([got.length > 1 && x === got[0] ? 'PUT ONE DOWN' : 'PUT IT DOWN']); snd.play('book', { v: 0.5, rate: 0.85 }); p.say(L.put?.[x.id] || (x.person ? L.putName?.(x.label) : null) || 'You put it down on the cloth.'); } await p.ask(['CONTINUE']);
}
async function snap(p, what, alt) { const pic = picture(what); p.say('You wait for it to come up.'); p.add(h('div.kh-photo', pic.el)); if (alt) pic.el.setAttribute?.('aria-label', alt); await pic.develop(0, 1, 5200); }
async function bed(p, got) { const n = got.filter((x) => !x.person).length; p.say('You go in, and it shuts behind you. It’s your room, and there’s some snow on the floor.', n > 1 ? 'What you gave them is gone. You can see where it always was.' : n ? 'There’s an empty place where the thing that you gave them always was.' : null); await p.ask(['GO TO BED']); }

export async function pumpText(io, spec) {
  const p = page(io); const got = await takes(p, spec); if (!got) return null; let broke = 0; let looks = 0;
  p.say('There isn’t a corridor. It’s snowing so hard that you can’t see your own hand, and the snow’s coming in over the floor.', spec.lines?.out, 'The door shuts behind you. It’s standing there by itself, and somebody’s written on it in chalk.', h('p.dim', spec.chalk), 'There’s a table in front of it with a white cloth on it.'); await puts(p, spec, got);
  // Which way it is. She hears it better when she stands still.
  const SIDES = ['left', 'ahead', 'right']; const say = { left: 'It’s coming from your left.', ahead: 'It’s coming from straight ahead.', right: 'It’s coming from your right.' };
  const seek = async (n, text) => { let near = 0; let still = false; while (near < n) { const at = SIDES[(near * 2 + 1 + looks) % 3]; p.say(near || still ? null : text, still ? `You stand still and listen. ${say[at]}` : 'Something’s clanking out there. You can’t tell where it is while you’re walking.', near ? 'It’s louder now.' : null); const i = await p.ask(['STAND STILL', 'GO LEFT', 'GO STRAIGHT AHEAD', 'GO RIGHT']); if (!p.root.isConnected) return; if (!i) { still = true; snd.play('pump', { v: 0.35 + near * 0.2, pan: at === 'left' ? -0.7 : at === 'right' ? 0.7 : 0 }); continue; } still = false; if (SIDES[i - 1] === at) near += 1; else { p.say('You walk for a while, and it gets quieter. You go back.'); await p.ask(['CONTINUE']); } } };
  await seek(2, 'They want a picture of the pump, and you can’t see it from here.'); if (!p.root.isConnected) return null;
  p.say('You take a step, and it’s a lot further down than you thought. The snow’s been pressed flat here, and it isn’t snowing.', 'You can see it coming down all the way around the edge, and you can’t hear the wind any more.'); if (!(await p.ask(['LOOK UP', 'GO ON']))) { p.say('It’s black. Eejee’s light goes up to have a look, and there’s nothing that it could shine on.', 'Then it starts snowing on you again. It starts on one side, and it goes over to the other one.'); await p.ask(['GO ON']); } if (!p.root.isConnected) return null;
  p.say('The clanking stops.', flatRule('stop'), 'Somebody goes past you on the left, and then somebody goes past on the right. They’re all going the same way, and they don’t look at you. Your legs hurt.');
  if (await p.ask(['KEEP WALKING', 'STAND STILL'])) { broke = 1; p.say('You stop. So do they.', 'They’re standing all the way around you, close enough to touch. When you can see again there’s nobody there, and you don’t know where you are.'); await p.ask(['LISTEN']); await seek(1); } else { p.say('You keep walking until you can’t hear anybody next to you any more. Then it starts clanking again, and it’s right in front of you.'); await p.ask(['GO ON']); } if (!p.root.isConnected) return null;
  p.say('It’s the pump. It’s got ice hanging off of it as thick as your arm.'); await p.ask(['TAKE A PICTURE']); looks = 1; await snap(p, 'pump'); if (!p.root.isConnected) return null;
  await p.ask(['PUT IT AWAY']); p.say(spec.lines?.after || 'The buckets are really here. So are the footprints.', 'It stops snowing. You can see all the way back to the table, and your door’s standing open behind it with the light on.', 'The cloth’s still on the table. There’s nothing on it.'); await p.ask(['GO HOME']); p.say('You go through the hollow again on your way back. There’s another one next to it, and there’s one more after that.'); await p.ask(['GO ON']); await bed(p, got); if (!p.root.isConnected) return null; clear(io.stage); return { given: got.map((x) => x.id), looks, broke };
}

export async function lakeText(io, spec) {
  let p = page(io); const got = await takes(p, spec); if (!got) return null; let broke = 0;
  p.say('There’s snow outside, and past that there’s a lake. It’s frozen.', spec.lines?.out, 'The door shuts behind you. The chalk on it is darker tonight.', h('p.dim', spec.chalk)); await puts(p, spec, got);
  p.say('They want you to go home and look in. It’s the last house in the row, and there’s a lamp on in the window.', 'You walk along the shore. There are small footprints in the snow next to yours, and they stop when you do.'); if (await p.ask(['GO ON', 'LOOK BEHIND YOU'])) { p.say('There’s somebody small on the path. Then Eejee’s light dips, and there’s nobody there.'); await p.ask(['GO ON']); }
  p.say('You’re in front of the window.'); await p.ask(['TAKE A PICTURE']); await snap(p, 'house'); if (!p.root.isConnected) return null;
  await p.ask(['PUT IT AWAY']); p.say('The lamp’s gone out, and the front door’s open. Your legs have started walking.'); await p.ask(['HOLD ON TO THE DOOR FRAME']); snd.play('shut', { v: 0.7, take: 1 }); p.say('You can’t hold on to it. They take you in over the step, and the door shuts behind you.', 'Then the lamp comes on again, and it’s your house. It was the last one in the row, and they ran out of gasoline.', 'There’s a plate on the table with a bowl turned over on it. She always left you the last dumpling.'); await p.ask(['LOOK AT THE FLOOR']);
  p.say('There are wet footprints. They’re a lot smaller than yours, and they go to the box by the door, and they stop there.', 'You can hear engines. You know what you’re supposed to do.'); await p.ask(['GET IN']); if (!p.root.isConnected) return null;
  const res = await boxWidget(io, spec); p = page(io);
  p.say('It’s dark, and it’s cold. You’re not in the house any more.', 'You’re on the other side of the lake. Your door’s open over there, and there’s a light on in it.'); await p.ask(['WALK OVER THE ICE']); p.say('Eejee’s light goes down into the ice, and it stays a few steps ahead of you, underneath.', 'It’s lighting something up. It’s dark, and it’s got long grooves in it, and you can’t see where it ends.'); await p.ask(['GO ON']);
  p.say(flatRule('down'), 'Something’s knocking, right under your feet.'); if (await p.ask(['LOOK STRAIGHT AHEAD', 'LOOK DOWN'])) { broke = 1; p.say('The light goes out.', 'When it comes back there’s a long opening in the thing under the ice. It’s right below you, and it’s black, and it wasn’t open before.'); await p.ask(['WALK FASTER']); }
  p.say('You count your steps. It takes a whole minute until there’s only water under you again.'); await p.ask(['GO HOME']); await bed(p, got); if (!p.root.isConnected) return null; clear(io.stage); return { given: got.map((x) => x.id), looks: 1, broke, ...(res?.found ? { found: res.found } : {}) };
}
