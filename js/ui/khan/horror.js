// The horror's screens and tricks, all in one place (Agnes Khan; content/paths/agnes_khan/horror/): what a
// scene's { fx } and { widget } beats do on its fourteen nights. The bigger ones have files of their own:
// tape.js (the tapes), walk.js (everything in 3D), nights.js (one-night screens), wrong.js and outside.js (the
// interface, and what's outside the page). The rules are in docs/khan/HORROR2.md §3.
import { h, clear, win, btn, modalOpen, sleep } from '../dom.js';
import { sfx } from '../sfx.js';
import { drone } from './drone.js';
import { snd } from './snd.js';
import { shimmer } from './shimmer.js';
import { picture } from './picture.js';
import { stage, keys, hubWidget, slotsWidget, raceWidget, mirrorWidget, letterWidget, prayWidget, replayWidget, titleWidget } from './nights.js';
import { tapeWidget, voice } from './tape.js';
import { walkWidget, windowWidget, roomWidget, ready3d } from './walk.js';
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
  // Everything off, for a moment.
  async cut(io, a) {
    const el = h('div.kh-cut', { 'aria-hidden': 'true' });
    document.getElementById('frame')?.append(el);
    await sleep(gentle() ? 300 : a.ms || 1000);
    el.remove();
  },
  // The player's own clock. {t} is the time where they are.
  clock(io, a) { const { h12, min, ampm } = knows.time(); return io.line({ text: gentle() ? a.alt : a.text.replace('{t}', `${h12}:${String(min).padStart(2, '0')} ${ampm}`), style: a.style || 'narr' }); },
  // One recorded line, or one sound (snd.js), over whatever comes next.
  voice(io, a) { voice.play(a.id, a); },
  snd(io, a) { if (a.name === 'knock') snd.knock(a.n || 1, a); else snd.play(a.name, a); },
  // A text file on their computer (horror/files.js). It says what it says whether or not they ever open it.
  paper(io, a) { if (gentle()) return; const f = FILES[a.which]({ given: givenLabels(io.game), quiz: hor(io.game).quiz || 0, ...a.data }, knows); outside.file(f.name, f.text); },
  // The church photograph, and what's in it isn't what they saw.
  photo() { if (!gentle()) outside.picture('church.png', afterPhoto()); },
};

// The window's empty in this one. She's outside, nearer, and there's a small light where her mouth would be.
function afterPhoto() {
  const p = picture('church'); p.full();
  const c = h('canvas'); c.width = 704; c.height = 528;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(p.el, 0, 0, 704, 528);
  g.fillStyle = '#080808';
  g.fillRect(256, 148, 192, 152);                                                     // the window
  for (const [x, y, w, hh] of [[486, 236, 60, 70], [472, 312, 88, 128], [444, 316, 22, 112], [566, 316, 22, 112], [482, 440, 30, 70], [520, 440, 30, 70]]) g.fillRect(x, y, w, hh);
  g.fillStyle = '#e2e2e2';
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x + y) % 2 === 0) g.fillRect(505 + x * 4, 280 + y * 4, 4, 4);
  return c;
}

export function stopHorror() {
  document.body.classList.remove('khan-horror');
  document.querySelectorAll('.kh-cut, .kh-scare').forEach((x) => x.remove());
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
  pump: ['Something’s creaking', 'a handle, going up and down'], house: ['There’s a light', 'a small one, low down'], church: ['You’re being pulled', 'by the sleeve'],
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
    const say = (extra) => { clear(text); if (extra) text.append(h('p', extra)); text.append(h('p.dim', where())); };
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
      say(marks.get(`${x},${y}`) || (spec.follow && trail.length === 6 ? 'You stop. Behind you, something takes two more steps, and then it stops.' : null));
    };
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
      document.removeEventListener('keydown', onKey);
      clear(io.stage);
      resolve({ looks, caught: false });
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

// Without WebGL: the ninth picture comes up by itself, and the scare is the drawing.
async function pictureWidget(io, spec) {
  const root = stage(io, 'photo');
  const p = picture('church');
  root.append(h('div.kh-photo.big', p.el));
  if (gentle()) { await p.develop(0.62, 1, 1500); await io.waitAdvance('CONTINUE', true); clear(io.stage); return null; }
  drone.cut();
  await p.develop(0.62, 0.97, 7000);
  await sleep(1800);
  if (!root.isConnected) return null;
  const c = picture(spec.id, 'cover'); c.full();
  const el = h('div.kh-scare', { 'aria-hidden': 'true' }, c.el);
  document.getElementById('frame')?.append(el);
  snd.scream(1.2);
  await sleep(850);
  el.remove(); clear(io.stage);
  return null;
}

// ───────────────────────── the door ─────────────────────────
function doorWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'door');
    let cur = 0;
    let asks = spec.asks;
    let left = spec.secs;
    const said = spec.voices.map((v) => [[null, v.hello]]);
    const clockEl = h('div.pixel.kh-clock', { role: 'timer' });
    const tabs = spec.voices.map((v, i) => btn(`Voice ${i + 1}`, () => { cur = i; draw(); }, { cls: 'kh-voice' }));
    const body = h('div.kh-talk', { 'aria-live': 'polite' });
    const qs = h('div.kh-qs');
    const end = (res, line) => { clearInterval(iv); io.record({ s: 'chosen', t: line }); clear(io.stage); resolve(res); };
    const open = btn('OPEN THE DOOR TO HER', () => end({ open: spec.voices[cur].id }, 'You opened the door.'), { cls: 'pixel' });
    const lights = shimmer(btn('GO TO THE LIGHTS', () => end({ lights: true }, 'You went to the lights.'), { cls: 'pixel' }), ['Come on.', 'It’s warm.', 'Little lamb.', 'That’s it.']);
    const shut = btn('KEEP IT SHUT', () => end({ shut: true }, 'You kept it shut.'), { cls: 'pixel' });
    const draw = () => {
      tabs.forEach((b, i) => b.classList.toggle('sel', i === cur));
      clear(body);
      for (const [q, a] of said[cur]) body.append(...(q ? [h('p.dim', `You ask, “${q}”`)] : []), h('p', a));
      clear(qs);
      qs.append(h('div.dim', asks ? `You can get ${asks} more question${asks === 1 ? '' : 's'} out before your voice goes.` : 'You’ve got no voice left.'),
        ...spec.questions.map((q) => btn(q.label, () => {
          if (asks <= 0) return;
          asks -= 1; said[cur].push([q.label, spec.voices[cur][q.id]]); sfx.play('narr'); draw();
        }, { disabled: !!q.off || asks <= 0 || said[cur].some(([x]) => x === q.label), title: q.off || null })),
        ...spec.questions.filter((q) => q.off).map((q) => h('div.faint', q.off)));
    };
    const tick = () => {
      if (!root.isConnected) { clearInterval(iv); return; }
      if (document.hidden || modalOpen()) return;
      left -= 1;
      clockEl.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left % 20 === 0) drone.thump(left < 60 ? 0.6 : 0.35);
      if (left <= 0) end({ shut: true }, 'You didn’t open it.');
    };
    const iv = gentle() ? 0 : setInterval(tick, 1000);
    if (!gentle()) clockEl.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    root.append(win('THE DOOR', [clockEl, h('div.kh-voices', tabs), body, qs, h('div.kh-ends', open, lights, shut)]));
    draw();
  });
}

const flat = (w, fallback) => (io, spec) => w(io, { ...spec, fallback }); // what it is without WebGL
export const HORROR_WIDGETS = {
  tape: tapeWidget, emptyhub: hubWidget, names: namesWidget, quota: quotaWidget, slots: slotsWidget, norace: raceWidget, mirror: mirrorWidget, letter: letterWidget,
  pray: prayWidget, replay: replayWidget, falsetitle: titleWidget, village: flat(walkWidget, villageWidget), picture: flat(windowWidget, pictureWidget), door: flat(roomWidget, doorWidget),
};
