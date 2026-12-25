// Going to get the tape, in words (docs/khan/HORROR11.md). With WebGL it's all one scene, and it's in tapenight.js.
//
//   fetchText(io, { more, odd }) → Promise(null)
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { stage } from './nights.js';

export function fetchText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }, h('p', spec.more ? 'There’s something on the floor at the other end of the corridor. You go down there to get it, and it takes you longer than it did the other times.' : 'There’s something on the floor at the other end of the corridor. You go down there to get it.')); const acts = h('div.actions'); let got = false;
    const b = btn('PICK IT UP', () => { if (got) { clear(io.stage); resolve(null); return; } got = true; snd.play('book', { v: 0.4 }); clear(say); say.append(h('p', spec.more ? 'There are more doors on it than there used to be. There isn’t a television in your room any more, so you take it to the A/V room.' : { door: 'You walk back with it. You left your door open, and it’s shut.', lamp: 'You walk back with it. The light outside your door has gone off.', longer: 'You walk back with it. It’s farther than it was when you came.' }[spec.odd] || 'You walk back with it.')); b.textContent = 'GO BACK IN'; }, { cls: 'pixel' }); acts.append(b); root.append(win('THE CORRIDOR', [say, acts]));
  });
}
