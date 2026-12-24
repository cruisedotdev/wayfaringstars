// The horror's screens (Agnes Khan; content/paths/agnes_khan/horror/): training tapes, a school with
// nobody in it, the table, the village, a title screen that isn't one, and the door.
//
// Rules it keeps (docs/khan/PLAN.md 8, 57): the topbar is always the real one, so MENU, SAVE and OPTIONS
// always work. No real save, setting or file is ever read or changed. Nothing flashes more than three
// times a second. OPTIONS → Gentler horror turns off the scare, the noise, the tab, the clock and the timer.
import { h, clear, win, btn, bar, modalOpen, sleep } from '../dom.js';
import { sfx } from '../sfx.js';
import { drone } from './drone.js';
import { shimmer, still } from './shimmer.js';
import { picture } from './picture.js';

export const gentle = () => document.body.classList.contains('gentle');

let title = null; // the tab's own title, while it's changed
function tab(text) {
  if (text) { title ??= document.title; document.title = text; } else if (title != null) { document.title = title; title = null; }
}

export const HORROR_FX = {
  horror(io, a) { document.body.classList.toggle('khan-horror', a.on !== false); if (a.on === false) drone.set(null, 3); else if (!drone.name) drone.set('tape', 6); },
  tab(io, a) { tab(gentle() ? null : a.title); },
  silence() { drone.set(null, 0.15); },
  // Everything off, for a moment.
  async cut(io, a) {
    const el = h('div.kh-cut', { 'aria-hidden': 'true' });
    document.getElementById('frame')?.append(el);
    await sleep(gentle() ? 300 : a.ms || 1000);
    el.remove();
  },
  // The player's own clock. {t} is the time where they are.
  clock(io, a) {
    const t = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return io.line({ text: gentle() ? a.alt : a.text.replace('{t}', t), style: 'narr' });
  },
};

export function stopHorror() {
  document.body.classList.remove('khan-horror');
  document.querySelectorAll('.kh-cut, .kh-scare').forEach((x) => x.remove());
  tab(null);
}

// A widget takes the stage over; the next line of story starts a clean page.
function stage(io, cls) {
  io.renderTopbar();
  io.story = null;
  clear(io.stage);
  const el = h(`div.kh-w.${cls}`);
  io.stage.append(el);
  io.stage.scrollTop = 0;
  return el;
}
// Number keys on a list of buttons, until off().
function keys(list) {
  const on = (e) => {
    if (modalOpen() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = parseInt(e.key, 10);
    const b = list()[n - 1];
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  };
  document.addEventListener('keydown', on);
  return () => document.removeEventListener('keydown', on);
}

// ───────────────────────── the tapes ─────────────────────────
function doorFigure() {
  const c = h('canvas.tape-fig', { role: 'img', 'aria-label': 'A drawing of a girl standing at a door.' });
  c.width = 120; c.height = 80;
  const g = c.getContext('2d');
  g.fillStyle = '#cdd6ea';
  g.strokeStyle = '#cdd6ea';
  g.strokeRect(40.5, 8.5, 40, 66);
  g.fillRect(20, 74, 80, 1);
  g.fillRect(74, 42, 3, 3);
  // Ears, head, body, legs.
  g.beginPath(); g.moveTo(54, 30); g.lineTo(56, 18); g.lineTo(60, 27); g.fill();
  g.beginPath(); g.moveTo(62, 27); g.lineTo(66, 18); g.lineTo(68, 30); g.fill();
  g.beginPath(); g.arc(61, 33, 7, 0, 7); g.fill();
  g.fillRect(55, 41, 12, 18); g.fillRect(55, 59, 4, 15); g.fillRect(63, 59, 4, 15);
  g.fillRect(52, 42, 2, 14); g.fillRect(68, 42, 2, 14);
  return c;
}
function noise(ms) {
  const c = h('canvas.tape-noise', { 'aria-hidden': 'true' });
  c.width = 96; c.height = 64;
  const g = c.getContext('2d');
  const iv = setInterval(() => {
    const im = g.createImageData(96, 64);
    for (let i = 0; i < 96 * 64; i++) { const v = 30 + Math.random() * 46; im.data.set([v, v, v + 8, 255], i * 4); }
    g.putImageData(im, 0, 0);
  }, 90);
  setTimeout(() => clearInterval(iv), ms + 200);
  return c;
}

async function tapeWidget(io, spec) {
  const root = stage(io, 'tape');
  drone.set('tape', 1.5);
  const screen = h('div.tape-screen', { 'aria-live': 'polite' });
  const osd = h('span', '0:00:00');
  root.append(h('div.tape-set', screen, h('div.tape-osd', h('span', gentle() ? 'PLAY' : 'PLAY ▶'), h('span', `TAPE ${spec.no}`), osd)));
  const t0 = Date.now();
  const clock = setInterval(() => {
    if (!root.isConnected) { clearInterval(clock); return; }
    const s = Math.floor((Date.now() - t0) / 1000);
    osd.textContent = `0:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);
  let right = 0;
  for (const p of spec.pages) {
    clear(screen);
    screen.classList.toggle('wrong', !!p.wrong);
    if (p.static) { if (gentle()) continue; screen.append(noise(700)); sfx.play('narr'); await sleep(700); continue; }
    if (p.card) { screen.append(h('div.tape-card', p.card), ...(p.sub ? [h('div.tape-sub', p.sub)] : [])); sfx.play('card'); }
    if (p.t) { screen.append(h('div.tape-t', p.t)); sfx.play('narr'); }
    if (p.fig) screen.append(doorFigure(), h('div.tape-t', p.cap));
    if (p.q) {
      const ok = await new Promise((resolve) => {
        const list = ['a', 'b'].map((k, i) => btn(h('span', h('span.k', String(i + 1)), p[k]), () => { off(); resolve(k === p.right); }, { cls: 'tape-a' }));
        const off = keys(() => list);
        screen.append(h('div.tape-t', p.q), h('div.tape-as', list));
      });
      if (ok && !p.wrong) right += 1;
      clear(screen);
      screen.append(h('div.tape-card', ok ? p.yes || 'Correct.' : p.no || 'That’s all right. You’ll have another chance at your door.'));
      sfx.play(ok ? 'checkOk' : 'checkFail');
    }
    await io.waitAdvance('CONTINUE', true);
  }
  clearInterval(clock);
  io.record({ s: 'sys', t: `TRAINING TAPE ${spec.no} · ${spec.title}` });
  clear(io.stage);
  return { right };
}

// ───────────────────────── the empty academy ─────────────────────────
function hubWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'empty');
    const list = spec.actions.map((a) => {
      const b = h('button.btn', { type: 'button', disabled: a.off || null, title: a.desc }, h('span.al', a.label), h('span.ad', a.off ? '' : a.desc));
      b.addEventListener('click', () => { off(); clear(io.stage); resolve(a.id); });
      return b;
    });
    const off = keys(() => list);
    root.append(h('div.hub',
      h('div.col.c1',
        win('STATUS', [h('div.pixel.hi', { style: { fontSize: '30px', lineHeight: '1' } }, spec.name), h('div.kv', spec.status.map(([k, v]) => [h('span.k', k), h('span', v)]))]),
        win('THIS MORNING', h('p', { style: { margin: '4px 0' } }, spec.note))),
      h('div.col.c2',
        win('STATS', h('div.statgrid', spec.stats.map((x) => { const [n, v] = Array.isArray(x[0]) ? x[0] : x; return [h('span.n', n), h('span.g', ''), bar(v / 999, { cls: 'statbar' }), h('span.v', v)]; }))),
        win('ACTIONS', h('div.actions-grid', list), { sub: spec.when })),
      h('div.col.c3',
        win('RANKING', h('div.kv', h('span.k', '1'), h('span', spec.name))),
        win('BONDS', spec.people.length ? h('div', spec.people.map((n) => h('div.meter-row', h('span', n)))) : h('div', { style: { minHeight: '60px' } })),
        win('LOG', h('div', { style: { minHeight: '40px' } }, (spec.log || []).map((l) => h('div.dim', l)))))));
  });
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
    root.append(win('THE TABLE', [left, h('div.kh-things', list), h('div.actions', give)]));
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
      resolve({ looks });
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

// The one loud thing in the route: the ninth night, if you keep looking.
async function pictureWidget(io, spec) {
  const root = stage(io, 'photo');
  const p = picture('church');
  root.append(h('div.kh-photo.big', p.el));
  if (gentle()) {
    await p.develop(0.62, 1, 1500);
    await io.waitAdvance('CONTINUE', true);
    clear(io.stage);
    return null;
  }
  drone.set(null, 0.1);
  await p.develop(0.62, 0.97, 7000);
  await sleep(1800);
  if (!root.isConnected) return null;
  const c = picture(spec.id, 'cover');
  c.full();
  const el = h('div.kh-scare', { 'aria-hidden': 'true' }, c.el);
  document.getElementById('frame')?.append(el);
  drone.shriek();
  await sleep(still() ? 500 : 850);
  el.remove();
  clear(io.stage);
  return null;
}

// ───────────────────────── the title screen that isn't ─────────────────────────
function titleWidget(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'falsetitle');
    let n = 0;
    const tag = h('div.tagline', '');
    const main = h('nav.menu');
    const back = () => { clear(main); main.append(...menu()); if (n >= 2) tag.textContent = 'in 3 days'; };
    const note = (t) => { n += 1; clear(main); main.append(h('div.kh-note', t), btn('BACK', back, { cls: 'pixel' })); };
    const slots = () => {
      n += 1; clear(main);
      main.append(...[1, 2, 3].map((i) => btn(`SLOT ${i} · Agnes Khan · January 1992 · Age 6`, () => note('You can’t go back to this one.'), { cls: 'pixel' })), btn('BACK', back, { cls: 'pixel' }));
    };
    const wall = () => {
      n += 1; clear(main);
      main.append(h('div.kh-sleeves', [0, 1, 2].map(() => h('button.btn.kh-sleeve', { type: 'button', onclick: () => note('There isn’t anybody else.') }, h('span.pixel', 'AGNES KHAN')))), btn('BACK', back, { cls: 'pixel' }));
    };
    const menu = () => [
      btn('CONTINUE', () => { if (n >= 1) { clear(io.stage); resolve('continue'); } else { note('She isn’t finished.'); } }, { cls: 'pixel' }),
      btn('NEW GAME', wall, { cls: 'pixel' }),
      btn('LOAD', slots, { cls: 'pixel' }),
      btn('CODEX', () => note('EUREKA LÜFT. She doesn’t want to be in here.'), { cls: 'pixel' }),
    ];
    main.append(...menu());
    root.append(h('div.title.kh-title', h('div.fineprint', h('span', 'Contains one girl.'), h('span', 'v— · build —')), h('div.logo', h('h1', 'WAYFARING', h('br'), 'STARS'), tag), main));
  });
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

export const HORROR_WIDGETS = { tape: tapeWidget, emptyhub: hubWidget, names: namesWidget, quota: quotaWidget, village: villageWidget, picture: pictureWidget, falsetitle: titleWidget, door: doorWidget };
