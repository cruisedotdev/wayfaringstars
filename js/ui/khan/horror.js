// The horror's screens and tricks, all in one place (Agnes Khan; content/paths/agnes_khan/horror/): what a
// scene's { fx } and { widget } beats do on its fifteen nights. The bigger ones have files of their own:
// tape.js (the tapes), walk.js and rooms.js (everything in 3D), nights.js (one-night screens), wrong.js and
// outside.js (the interface, and what's outside the page). The rules are in docs/khan/HORROR2.md §3.
import { h, clear, win, btn, modalOpen, sleep } from '../dom.js';
import { sfx } from '../sfx.js';
import { drone } from './drone.js';
import { snd } from './snd.js';
import { shimmer, still } from './shimmer.js';
import { picture, photo, W as PW, H as PH } from './picture.js';
import { breakUp, gaps, CHURCH } from './cable.js';
import { runWidget } from './run.js';
import { stage, keys, hubWidget, slotsWidget, raceWidget, mirrorWidget, letterWidget, prayWidget, replayWidget, titleWidget } from './nights.js';
import { tapeWidget, voice } from './tape.js';
import { walkWidget, pictureWidget, churchShot } from './walk.js';
import { tapeRoomWidget, corridorWidget, seatWidget, boxWidget, doorWidget, labels, CALL } from './rooms.js';
import { ready3d } from './view.js';
import { swallow, letGo } from './dark.js';
import { outside } from './outside.js';
import { knows } from './knows.js';
import { wrong, WRONG_FX } from './wrong.js';
import { FILES } from '../../content/paths/agnes_khan/horror/files.js';
import { hor, givenLabels } from '../../content/paths/agnes_khan/horror_mech.js';

export const gentle = () => document.body.classList.contains('gentle');

export const HORROR_FX = {
  ...WRONG_FX,
  horror(io, a) { document.body.classList.toggle('khan-horror', a.on !== false); if (a.on === false) { drone.set(null, 3); wrong.stop(); return; } if (!drone.name) drone.set('tape', 6); setTimeout(ready3d, 400); },
  // title: what the tab says. away: what it says while they're looking at another one.
  tab(io, a) { outside.tab(a.title || a.away ? { title: a.title, away: a.away, icon: a.icon } : null); },
  silence() { drone.cut(); },
  // What came in through the door goes away again (dark.js).
  dark(io, a) { if (a.on === false) letGo(); },
  // Black, and then it gets light, slowly, and stays that way for a moment. Then the page is there.
  async dawn(io, a) {
    const el = h('div.kd-dawn', { 'aria-hidden': 'true' }); document.getElementById('frame')?.append(el); letGo(); const secs = a.secs || 5;
    el.style.transitionDuration = `${secs}s`; await sleep(2400); el.classList.add('on'); await sleep(secs * 1000 + 900);
    el.classList.add('off'); setTimeout(() => el.remove(), 5200); await sleep(1700);
  },
  // Everything off, for a moment.
  async cut(io, a) {
    const el = h('div.kh-cut', { 'aria-hidden': 'true' });
    document.getElementById('frame')?.append(el);
    await sleep(gentle() ? 300 : a.ms || 1000);
    el.remove();
  },
  // The player's own clock. {t} in `now` is the time where they are. (Not `text`: the scene engine would print that.)
  clock(io, a) { const { h12, min, ampm } = knows.time(); return io.line({ text: gentle() ? a.alt : a.now.replace('{t}', `${h12}:${String(min).padStart(2, '0')} ${ampm}`), style: a.style || 'narr' }); },
  // One recorded line, or one sound (snd.js), over whatever comes next.
  voice(io, a) { voice.play(a.id, a); },
  snd(io, a) { if (a.name === 'knock') snd.knock(a.n || 1, a); else snd.play(a.name, a); },
  // Something to read (horror/files.js). The last one's a file on their own computer, and the others open in a
  // window here. The scene waits until it's closed.
  paper(io, a) {
    if (a.which === 'you' && gentle()) return undefined;
    const f = FILES[a.which]({ given: givenLabels(io.game), quiz: hor(io.game).quiz || 0, ...a.data }, knows);
    if (a.which === 'you') { outside.file(f.name, f.text); return undefined; }
    return notepad(io, f, a.which === 'names');
  },
  // The church photograph, and what's in it isn't what they saw.
  photo() { if (!gentle()) outside.picture('church.png', afterPhoto()); },
};

// The window's empty in this one. She's outside, and she's nearer.
function afterPhoto() {
  const lum = churchShot(); const c = h('canvas'); c.width = 704; c.height = 528; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const p = lum ? photo(lum) : picture('out'); p.full(); g.drawImage(p.el, 0, 0, PW * 4, PH * 4);
  return c;
}

// A window that isn't one of the game's. It can be dragged around, and Esc or the cross closes it.
function notepad(io, { name, text }, typed = false) {
  return new Promise((resolve) => {
    const body = h('div.kn-text', { tabindex: '0', role: 'document', 'aria-label': name }); const x = h('button.kn-x', { type: 'button', 'aria-label': 'Close' }, '×');
    const bar = h('div.kn-bar', h('span', `${name} - Notepad`), x); const w = h('div.kn-win', { role: 'dialog', 'aria-label': name }, bar, h('div.kn-menu', { 'aria-hidden': 'true' }, ['File', 'Edit', 'Format', 'View', 'Help'].map((t) => h('span', t))), body);
    const over = h('div.kn-over', w); const host = document.getElementById('frame') || document.body; const lines = String(text).replace(/\r/g, '').replace(/\n$/, ''); let drag = null; let done = false; let timer = 0;
    const close = () => { if (done) return; done = true; clearTimeout(timer); document.removeEventListener('keydown', onKey, true); over.remove(); io.record({ s: 'dim', t: `${name}: ${lines.replace(/\n+/g, ' ')}` }); resolve(); };
    const onKey = (e) => { if (!over.isConnected) { close(); return; } if (modalOpen()) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if ([' ', 'Enter'].includes(e.key) && document.activeElement !== x) { e.preventDefault(); e.stopPropagation(); } };
    x.addEventListener('click', close); document.addEventListener('keydown', onKey, true);
    bar.addEventListener('pointerdown', (e) => { if (e.target === x) return; const r = w.getBoundingClientRect(); drag = { x: e.clientX - r.left, y: e.clientY - r.top }; bar.setPointerCapture?.(e.pointerId); });
    bar.addEventListener('pointermove', (e) => { if (!drag) return; const r = over.getBoundingClientRect(); w.style.margin = '0'; w.style.position = 'absolute'; w.style.left = `${Math.max(4 - w.offsetWidth / 2, Math.min(r.width - 80, e.clientX - r.left - drag.x))}px`; w.style.top = `${Math.max(0, Math.min(r.height - 40, e.clientY - r.top - drag.y))}px`; });
    bar.addEventListener('pointerup', () => { drag = null; });
    host.append(over); sfx.play('open');
    if (!typed || still()) body.textContent = lines;
    else {
      // This one's being written while they look at it, and whoever's doing it stops to think.
      let i = 0; const next = () => { if (done) return; if (!over.isConnected) { close(); return; } i += 1; body.textContent = `${lines.slice(0, i)}|`; const c = lines[i - 1]; if (c !== ' ' && c !== '\n') snd.play('key', { v: 0.22, rate: 0.95 + Math.random() * 0.1 }); if (i < lines.length) timer = setTimeout(next, c === '\n' ? 420 : 34 + Math.random() * 46); else body.textContent = lines; body.scrollTop = body.scrollHeight; };
      timer = setTimeout(next, 700);
    }
    x.focus?.({ preventScroll: true });
  });
}

export function stopHorror() {
  document.body.classList.remove('khan-horror');
  document.querySelectorAll('.kh-cut, .kh-scare, .kc, .kn-over').forEach((x) => x.remove());
  document.querySelectorAll('.kd-dawn').forEach((x) => x.remove()); letGo();
  voice.stop(); wrong.stop(); outside.stop();
}

function namesWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'names');
    const done = (i) => { off(); clear(io.stage); resolve(i); };
    const list = spec.names.map((n, i) => btn(n, () => done(i)));
    const off = keys(() => list);
    root.append(win(spec.title, [
      spec.text ? h('p.dim', spec.text) : null,
      h('div.kh-names', list),
      spec.names.length ? null : h('div.actions', btn('Back', () => done(null))),
    ]));
  });
}

// ───────────────────────── the table ─────────────────────────
function quotaWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'quota');
    const on = new Set();
    const left = h('div.pixel.kh-left');
    const give = btn('PUT IT ON THE TABLE', () => { off(); drone.thump(0.5); clear(io.stage); io.record({ s: 'chosen', t: spec.have.filter((x) => on.has(x.id)).map((x) => x.label).join(', ') }); resolve([...on]); }, { cls: 'pixel on', disabled: true });
    const list = spec.have.map((x) => {
      const b = h('button.btn.kh-thing', { type: 'button', 'aria-pressed': 'false' }, h('span', x.color ? { style: { color: x.color } } : {}, x.label), x.sub ? h('span.meta', x.sub) : null);
      b.addEventListener('click', () => {
        if (on.has(x.id)) on.delete(x.id);
        else if (on.size < spec.need) on.add(x.id);
        else if (spec.need === 1) { on.clear(); on.add(x.id); } else return;
        sfx.play('select');
        draw();
      });
      return x.id === spec.want ? shimmer(b, ['Her.', 'Give her.', 'You won’t need her.']) : b;
    });
    const draw = () => {
      list.forEach((b, i) => { const y = on.has(spec.have[i].id); b.classList.toggle('sel', y); b.setAttribute('aria-pressed', String(y)); });
      const n = spec.need - on.size;
      left.textContent = n ? `${n} more.` : 'That’s enough.';
      give.disabled = n > 0;
    };
    const off = keys(() => list);
    root.append(win('THE TABLE', [left, h('div.kh-things', list), h('div.actions', { 'data-dwell': 'no' }, give)]));
    draw();
  });
}

// ───────────────────────── the village ─────────────────────────
const DIR = { n: [0, -1, 'North'], w: [-1, 0, 'West'], e: [1, 0, 'East'], s: [0, 1, 'South'] };
const HINT = {
  pump: ['Something’s clanking', 'an iron handle, going up and down'], house: ['There’s a light', 'a small one, low down'], church: ['You’re being pulled', 'by the sleeve'],
};
function villageWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'village');
    let [x, y] = spec.at;
    const [gx, gy] = spec.goal;
    const trail = [[x, y]];
    const marks = new Map(spec.marks.map(([mx, my, t]) => [`${mx},${my}`, t]));
    let busy = false;
    let looks = 0;
    let after = null; // since the picture: { n, quiet }
    const map = h('canvas.kh-map', { role: 'img', 'aria-label': 'A dark map with your footprints on it.' });
    map.width = spec.w * 48; map.height = spec.h * 48;
    const text = h('div.kh-say', { 'aria-live': 'polite' });
    const photo = h('div.kh-photo');
    const dirs = Object.entries(DIR).map(([id, [, , label]]) => btn(label, () => go(id), { cls: `kh-dir ${id}`.replace(' ', '.') }));
    const look = btn('TAKE A PICTURE', () => snap(), { cls: 'pixel' });

    const draw = () => {
      const g = map.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, map.width, map.height);
      const at = (a, b) => [a * 48 + 24, b * 48 + 24];
      // Only where you've been.
      const print = ([ax, ay], [bx, by], color, off2, r) => {
        const [px, py] = at(ax, ay); const [qx, qy] = at(bx, by);
        for (let k = 0; k < 5; k++) {
          const t = k / 5; const side = k % 2 ? 1 : -1;
          const nx = -(qy - py) / 48; const ny = (qx - px) / 48;
          g.fillStyle = color; g.beginPath();
          g.ellipse(px + (qx - px) * t + nx * (side * 3 + off2), py + (qy - py) * t + ny * (side * 3 + off2), r, r, 0, 0, 7); g.fill();
        }
      };
      for (let i = 1; i < trail.length; i++) print(trail[i - 1], trail[i], '#8a8a8a', 0, 2.4);
      // Somebody small, two steps behind you.
      if (spec.follow) for (let i = 1; i < trail.length - 2; i++) print(trail[i - 1], trail[i], '#5c5c5c', 11, 1.5);
      for (const [mx, my, seen] of [...marks].map(([k, t]) => [...k.split(',').map(Number), trail.some(([a, b]) => `${a},${b}` === k) && t])) {
        if (!seen) continue;
        const [px, py] = at(mx, my); g.strokeStyle = '#777'; g.strokeRect(px - 5.5, py - 5.5, 11, 11);
      }
      const [px, py] = at(x, y);
      g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill();
    };
    const where = () => {
      const dx = gx - x; const dy = gy - y;
      if (!dx && !dy) return `It’s right in front of you. ${spec.name}.`;
      const way = [dy < 0 ? 'north' : dy > 0 ? 'south' : '', dx < 0 ? 'west' : dx > 0 ? 'east' : ''].filter(Boolean).join(' and ');
      const [far, near] = HINT[spec.id];
      return Math.abs(dx) + Math.abs(dy) <= 2 ? `${far}, very close, to the ${way}. It’s ${near}.` : `${far}, to the ${way}.`;
    };
    const say = (extra) => { clear(text); if (extra) text.append(h('p', extra)); if (!after) text.append(h('p.dim', where())); };
    const go = (id) => {
      if (busy) return;
      clear(photo);
      const [dx, dy] = DIR[id];
      const nx = x + dx; const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= spec.w || ny >= spec.h) { say('A fence. You can’t get over it.'); return; }
      x = nx; y = ny; trail.push([x, y]);
      sfx.play('narr');
      if (spec.close) drone.thump(Math.min(0.6, 0.15 + trail.length * 0.03));
      draw();
      say(marks.get(`${x},${y}`) || (spec.follow === 'child' && trail.length === 6 ? 'There are small footprints next to yours. They stop when you do.' : null));
      if (after) roam();
    };
    // On the church night nobody pulls her back. After a while she isn't by herself.
    const roam = () => {
      after.n += 1;
      if (after.n === 5 && !after.quiet) { after.quiet = true; drone.cut(); say('It’s gone quiet. You can’t hear your own feet.'); clear(photo); look.replaceWith(turn); }
      if (after.n === 9) say('They want you to turn around.');
      if (after.n > 14) end({ turned: false });
    };
    const end = (res) => { document.removeEventListener('keydown', onKey); clear(io.stage); resolve({ looks, caught: false, ...res }); };
    const turn = btn('TURN AROUND', async () => { if (busy) return; busy = true; turn.disabled = true; await behind(io); if (root.isConnected) end({ turned: true }); }, { cls: 'pixel' });
    const snap = async () => {
      if (busy) return;
      busy = true; looks += 1; look.disabled = true;
      const hit = x === gx && y === gy;
      const p = picture(hit ? spec.id : 'snow');
      clear(photo); photo.append(p.el);
      clear(text); text.append(h('p.dim', 'You wait for it to come up.'));
      sfx.play('select');
      await p.develop(0, hit && spec.close ? 0.62 : 1, hit ? (spec.close ? 6000 : 5200) : 2200);
      if (!root.isConnected) return;
      if (!hit) { busy = false; look.disabled = false; say('It’s snow.'); return; }
      await io.waitAdvance('CONTINUE', true);
      if (spec.id !== 'church') { end({ inside: spec.id === 'house' }); return; }
      after = { n: 0, quiet: false }; busy = false; look.disabled = true; clear(photo); clear(text); text.append(h('p', 'You put it inside your shirt.'), h('p.dim', 'Nobody’s pulling at you now.'));
    };
    const onKey = (e) => {
      if (!root.isConnected) { document.removeEventListener('keydown', onKey); return; }
      if (modalOpen() || busy) return;
      const k = { ArrowUp: 'n', w: 'n', ArrowLeft: 'w', a: 'w', ArrowRight: 'e', d: 'e', ArrowDown: 's', s: 's' }[e.key];
      if (k) { e.preventDefault(); go(k); }
    };
    document.addEventListener('keydown', onKey);
    root.append(h('div.kh-vil', h('div', map, h('div.kh-pad', dirs), h('div.kh-look', look)), h('div', text, photo)));
    draw(); say();
  });
}

// Without WebGL: what's behind her is a drawing. The page hangs first.
async function behind(io) {
  const c = picture('behind', 'cover'); c.full(); const frame = document.getElementById('frame') || document.body; const show = async (ms) => { const el = h('div.kh-scare', { 'aria-hidden': 'true' }, c.el); frame.append(el); await sleep(ms); el.remove(); };
  if (gentle()) { await show(2200); return; }
  drone.cut(); document.body.classList.add('kw-hang'); snd.stuck(3); await sleep(3000); document.body.classList.remove('kw-hang');
  snd.scream('church', { gaps: gaps(CHURCH) });
  if (still()) await show(1700); else await breakUp(frame, CHURCH, { source: c.el });
}
// …and the picture finishes coming up by itself.
async function drawnPicture(io, spec) {
  const root = stage(io, 'photo'); const p = picture(spec.fire ? 'burning' : 'church');
  root.append(h('div.kh-photo.big', p.el)); await p.develop(spec.fire ? 0.3 : 0.62, 1, gentle() ? 2500 : 5000);
  if (!root.isConnected) return null;
  await io.waitAdvance('CONTINUE', true); clear(io.stage);
  return null;
}

// Without WebGL: the room, and the corridor, in words.
function roomText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const out = h('div.kh-say', { 'aria-live': 'polite' }, spec.first ? h('p', spec.first) : null); let has = !!spec.inIt;
    const go = btn(has ? 'PLAY' : 'PICK UP THE TAPE', () => { if (has) { clear(io.stage); resolve(null); return; } has = true; go.textContent = 'PUT IT IN'; out.append(h('p', spec.label || 'TRAINING TAPE')); }, { cls: 'pixel' });
    const words = { photo: 'The photograph', letters: 'The letters', shelf: 'The shelf', drum: 'Your drum', radiator: 'The radiator', window: 'The window', bed: 'The other bed', card: 'The race card', coat: 'Your coat', stove: 'The stove', aprons: 'The aprons', cups: 'The cups', tapes: 'The shelves', board: 'The board', blinds: 'The blinds', door: 'The door' };
    root.append(win(spec.room === 'kitchen' ? 'THE KITCHEN' : spec.room === 'av' ? 'THE A/V ROOM' : 'ROOM 214', [out, h('div.kh-names', Object.entries(spec.sees || {}).map(([k, t]) => btn(words[k] || k, () => { clear(out); out.append(h('p', t)); }))), h('div.actions', go)]));
  });
}
const HALL = [
  'It’s the corridor.', 'It’s the corridor. All the shoes have been turned around, and the payphone’s ringing.', 'It’s the corridor. Somebody’s left the phone off the hook.',
  'It’s the corridor. The lights are out, and the shoes are in a line down the middle. There’s snow at the end.', 'It’s the corridor. All the doors are open. There’s somebody at the far end, and then the lights go out and there isn’t.',
  'It’s the corridor. There aren’t any doors. There’s somebody standing halfway down it, and you have to go past them.', 'It’s the corridor. There’s somebody in every doorway, and you can’t hear your own feet.', 'It isn’t the corridor. The walls have been on fire. There’s a church door at the end, with a bar across it.',
];
function hallText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); let n = 0; const p = h('p', HALL[0]);
    const say = h('div.kh-say', { 'aria-live': 'polite' }, p);
    // The wool shop (rooms.js CALL), a line at a time.
    let c = 0; const call = btn('PICK IT UP', () => { if (c >= CALL.length) return; const l = CALL[c++]; if (c === 1) { clear(say); snd.play('key', { v: 0.9, rate: 0.7 }); } say.append(h('p', l)); call.textContent = 'KEEP LISTENING'; if (c >= CALL.length) { say.append(h('p', 'The line goes dead.')); snd.play('switch', { v: 0.9 }); call.hidden = true; } }, { cls: 'pixel' }); call.hidden = true;
    const go = btn('WALK TO THE END', () => { n += 1; call.hidden = n !== 1; if (n === 1) snd.play('bells', { v: 0.6 }); clear(say); say.append(p); if (n >= HALL.length) { clear(io.stage); resolve(null); return; } snd.play(n > 3 ? 'snow' : 'floor'); if (n >= 5) drone.cut(); p.textContent = HALL[n]; }, { cls: 'pixel' });
    root.append(win('THE CORRIDOR', [say, h('div.actions', call, go)]));
  });
}

// Without WebGL: her seat, in words.
async function seatText(io) {
  const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }, h('p', 'It’s still in your seat.')); root.append(win('THE CANTEEN', [say]));
  for (const [b, l] of [['GO OVER TO IT', 'It’s got your tray.'], ['CONTINUE', null]]) { await io.waitAdvance(b, true); if (!root.isConnected) return null; if (l) say.append(h('p', l)); }
  clear(io.stage); return null;
}

// ───────────────────────── the door ─────────────────────────
function doorText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'door'); let left = spec.secs; const timed = !gentle(); const time = () => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    const end = async (res, line) => {
      clearInterval(iv); if (!root.isConnected) return; io.record({ s: 'chosen', t: line }); const v = spec.voices.find((x) => x.id === res.open);
      // Nobody's there, and the black comes in.
      if (res.left || (v && !v.real)) { const r = root.getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + r.height / 2; drone.duck(0, 2); snd.play('lid', { v: 0.7 }); snd.hush(0, 2.4); await swallow({ x0: x - 40, x1: x + 40, y0: y - 90, y1: y + 90 }, { secs: gentle() ? 5 : 13 }); if (!root.isConnected) { letGo(); return; } drone.cut(); clear(io.stage); await sleep(2600); snd.hush(1, 0.5); drone.duck(1, 0.5); }
      clear(io.stage); resolve(res);
    };
    const talk = labels(spec, { end });
    const iv = timed ? setInterval(() => {
      if (!root.isConnected) { clearInterval(iv); talk.stop(); return; }
      if (document.hidden || modalOpen() || talk.last) return;
      left -= 1; talk.tick(time()); if (left % 20 === 0) drone.thump(left < 60 ? 0.6 : 0.35);
      if (left <= 0) { talk.stop(); end({ shut: true, sent: [] }, 'You didn’t open it.'); }
    }, 1000) : 0;
    if (timed) talk.tick(time());
    root.append(win('THE DOOR', talk.el)); talk.begin(); talk.start();
  });
}

const flat = (w, fallback) => (io, spec) => w(io, { ...spec, fallback }); // what it is without WebGL
export const HORROR_WIDGETS = {
  tape: tapeWidget, emptyhub: hubWidget, names: namesWidget, quota: quotaWidget, slots: slotsWidget, norace: flat(runWidget, raceWidget), mirror: mirrorWidget, letter: letterWidget,
  pray: prayWidget, replay: replayWidget, falsetitle: titleWidget, box: boxWidget, room: flat(tapeRoomWidget, roomText), corridor: flat(corridorWidget, hallText), seat: flat(seatWidget, seatText),
  village: flat(walkWidget, villageWidget), picture: flat(pictureWidget, drawnPicture), door: flat(doorWidget, doorText),
};
