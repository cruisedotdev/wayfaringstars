// The horror's one-night screens (Agnes Khan; content/paths/agnes_khan/horror/): a hub that isn't the hub, a
// save that isn't yours, a race with nobody in it, a letter that writes itself, a mirror, the night that's
// played back with your own mouse, and a title screen that isn't one. The rules are in docs/khan/HORROR2.md §3.
import { h, clear, win, btn, bar, modalOpen, sleep } from '../dom.js';
import { sfx } from '../sfx.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { knows } from './knows.js';
import { outside } from './outside.js';
import { wrong } from './wrong.js';
import { picture } from './picture.js';
import { still } from './shimmer.js';
import { virus, TRACK } from './virus.js';
import { SLOTS } from '../store.js';

const gentle = () => document.body.classList.contains('gentle');

// A widget takes the stage over; the next line of story starts a clean page.
export function stage(io, cls) {
  io.renderTopbar();
  io.story = null;
  clear(io.stage);
  const el = h(`div.kh-w.${cls}`);
  io.stage.append(el);
  io.stage.scrollTop = 0;
  requestAnimationFrame(() => { if (el.isConnected) io.stage.scrollTop = 0; }); // after the last line's own scroll
  return el;
}
// Number keys on a list of buttons, until off().
export function keys(list) {
  const on = (e) => {
    if (modalOpen() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = list()[parseInt(e.key, 10) - 1];
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  };
  document.addEventListener('keydown', on);
  return () => document.removeEventListener('keydown', on);
}

// ───────────────────────── a hub that isn't the hub ─────────────────────────
// spec: { name, when, stats: [[label, value]], people, status: [[k, v]], note, log, actions: [{ id, label, desc, off }] }
function hubView(spec) {
  const buttons = spec.actions.map((a) => h('button.btn', { type: 'button', disabled: a.off || null, title: a.desc }, h('span.al', a.label), h('span.ad', a.off ? '' : a.desc)));
  const log = h('div', { style: { minHeight: '40px' } }, (spec.log || []).map((l) => h('div.dim', l)));
  const note = h('p', { style: { margin: '4px 0' } }, spec.note);
  const el = h('div.hub',
    h('div.col.c1',
      win('STATUS', [h('div.pixel.hi', { style: { fontSize: '30px', lineHeight: '1', minHeight: '30px' } }, spec.name), h('div.kv', spec.status.map(([k, v]) => [h('span.k', k), h('span', v)]))]),
      win('THIS MORNING', note)),
    h('div.col.c2',
      win('STATS', h('div.statgrid', spec.stats.map((x) => { const [n, v] = Array.isArray(x[0]) ? x[0] : x; return [h('span.n', n), h('span.g', ''), bar(v / 999, { cls: 'statbar' }), h('span.v', v)]; }))),
      win('ACTIONS', h('div.actions-grid', buttons), { sub: spec.when })),
    h('div.col.c3',
      win('RANKING', h('div.kv', h('span.k', spec.rank || '1'), h('span', spec.name))),
      win('BONDS', spec.people.length ? h('div', spec.people.map((n) => h('div.meter-row', h('span', { style: { gridColumn: '1 / -1' } }, n)))) : h('div', { style: { minHeight: '60px' } })),
      win('LOG', log)));
  return { el, buttons, log, note };
}
export function hubWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'empty');
    const v = hubView(spec);
    v.buttons.forEach((b, i) => b.addEventListener('click', () => { off(); clear(io.stage); resolve(spec.actions[i].id); }));
    const off = keys(() => v.buttons);
    root.append(v.el);
  });
}

// ───────────────────────── night 4: a save that isn't yours ─────────────────────────
// Your own slots are only read, and only shown. Nothing here loads or changes one.
export function slotsWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'slots');
    const mine = gentle() ? [] : knows.saves();
    const say = h('div.kh-slotsay', { 'aria-live': 'polite' });
    const row = (n) => {
      const m = mine.find((x) => Number(x.slot) === n);
      return win(`SLOT ${n}`, m ? [
        h('div.row', h('span.grow', h('b', m.name), h('span.dim', ` · ${m.label}${m.ended ? ' · ENDED' : ''}`)), h('span.dim', new Date(m.updated).toLocaleString())),
        m.ended ? null : h('div.row', { style: { marginTop: '8px', justifyContent: 'flex-end' } }, btn('LOAD', () => { snd.knock(1, { far: true, pan: 0.7 }); say.textContent = m.path === 'agnes_khan' ? 'You’re already in this one.' : `${m.name} can wait. You left her on ${new Date(m.updated).toLocaleDateString([], { weekday: 'long' })}.`; })),
      ] : h('span.dim', 'Empty.'));
    };
    const zero = win('SLOT 0', [
      h('div.row', h('span.grow', h('b', ' '), h('span.dim', spec.label)), h('span.dim', spec.date)),
      h('div.row', { style: { marginTop: '8px', justifyContent: 'flex-end' } }, btn('LOAD', () => { off(); clear(io.stage); resolve('0'); }, { cls: 'on' })),
    ]);
    const off = keys(() => []);
    root.append(h('div.page', h('h2', 'LOAD'), say, h('div.stack', Array.from({ length: SLOTS }, (_, i) => row(i + 1)), zero)));
  });
}

// ───────────────────────── night 6: a race with nobody in it ─────────────────────────
// spec: { name, meta, runners: [18 names, yours marked null], calls: [[lines] × 5], extra: [lines when you look] }
// → { looks, waits }. The one behind you isn't on the card.
// What she sees over her shoulder in the race, here and in run.js.
export const LOOKS = ['There’s somebody on the track behind you.', 'They’re closer.', 'They’re right behind you.', 'There’s nobody there.'];
const SEG = ['THE GATE', 'THE FIRST TURN', 'THE BACKSTRETCH', 'THE LAST TURN', 'THE STRETCH'];
export async function raceWidget(io, spec) {
  const root = stage(io, 'norace');
  const lanes = h('div.lanes'); const comm = h('div.commentary'); const ctrl = h('div'); const you = h('div'); const course = h('div.course'); const seg = h('span.sub', '');
  root.append(h('div.race',
    h('div.rhead', h('div', h('div.dim.pixel', { style: { fontSize: '20px' } }, 'G1'), h('div.rname', spec.name)), h('div.rmeta', h('div', spec.meta), h('div', '18 runners'))),
    h('div.grid', h('div', win('COURSE', course), win('THE FIELD', lanes), win('DECISION', ctrl, { sub: seg })), h('div', win('YOU', you), win('CALL', comm, { sub: 'race commentary' })))));
  const say = (t, style = 'call') => { comm.append(h(`div.c.${style}`, t)); comm.scrollTop = comm.scrollHeight; };
  let behind = false; let at = 0; let gap = 1.5;
  const draw = () => {
    const W = Math.max(24, Math.min(60, Math.floor((course.clientWidth || 600) / 7.9) - 1));
    const x = Math.round((at / 5) * (W - 1));
    clear(course).append(h('div', 'START', ' '.repeat(W - 11), 'FINISH'), h('div', `├${'─'.repeat(W - 2)}┤`), h('div', `${' '.repeat(x)}◆`), h('div.dim', '◆ you'));
    const L = Math.max(10, Math.min(44, Math.floor((lanes.clientWidth || 640) / 7.9) - 36));
    clear(lanes).append(...spec.runners.map((n, i) => h('div', { class: n ? null : 'me' }, `${String(i + 1).padStart(2)} ${'·'.repeat(L - 1)}${n ? ' ' : '◆'} ${(n || 'YOU').slice(0, 18).padEnd(18)}`)),
      ...(behind ? [h('div', { class: 'kh-19' }, `   ${'·'.repeat(Math.max(0, L - 2 - Math.round(gap)))}●${' '.repeat(Math.round(gap) + 1)} ${''.padEnd(18)}`)] : []));
    clear(you).append(h('div.row', h('span.pixel.hi', { style: { fontSize: '40px', lineHeight: '1' } }, '1st'), h('span.dim', 'of 18')));
  };
  draw();
  // Your own feet, and from the backstretch, hers.
  let t = 0; let pace = 1; let mute = false;
  const run = setInterval(() => {
    if (!root.isConnected) { clearInterval(run); return; }
    if (document.hidden || modalOpen() || !at) return;
    t += 1;
    snd.play('hoof', { v: 0.42, rate: 1 + (t % 2) * 0.06 });
    if (behind && !mute) snd.play('hoof', { v: 0.34, rate: 0.86 + (t % 2) * 0.05, at: 0.1 + gap * 0.03, pan: -0.55 });
  }, 330 / pace);
  const pick = (opts) => new Promise((resolve) => {
    const list = opts.map(([id, label, desc], i) => h('button.btn', { type: 'button', onclick: () => { off(); clear(ctrl); resolve(id); } }, h('span.tl', h('span.k', String(i + 1)), label), h('span.td', desc)));
    const off = keys(() => list);
    clear(ctrl).append(h('div.tactics', list));
  });
  say(`They’re in the paddock for the ${spec.name}.`, 'dim');
  await pick([['go', 'To the gate', 'You’re the only one here.']]);
  let looks = 0; let waits = 0;
  for (let i = 0; i < 5 && root.isConnected; i++) {
    seg.textContent = SEG[i]; at = i + 0.5; comm.append(h('div.seg', `── ${SEG[i]} ──`));
    if (i === 0) sfx.play('gate');
    clear(ctrl).append(h('div.dim', 'Running…'));
    if (i === 2) { behind = true; gap = 14; }
    draw();
    for (const l of spec.calls[i]) { say(l); sfx.play('comm'); await sleep(1500); if (!root.isConnected) return { looks, waits }; }
    at = i + 1; draw();
    if (i === 4) break;
    // Looking doesn't take up any ground, so she can do it as often as she likes. They're closer every time.
    for (;;) {
      const go = await pick([['go', 'Run', 'Keep going.'], ['hold', behind ? 'Slow down' : 'Settle', behind ? 'She’d catch up.' : 'Save something.'], ...(behind && !waits ? [['look', 'Look back', 'You can hear her.']] : [])]);
      if (!root.isConnected) return { looks, waits };
      if (go === 'hold' && behind) { waits += 1; gap = waits > 1 ? 0 : Math.min(gap, 3); say(waits > 1 ? 'She’s next to you now.' : 'The feet behind you get closer.', 'you'); draw(); await sleep(1600); }
      if (go !== 'look') break;
      looks += 1; mute = true; say(LOOKS[looks - 1], 'you'); gap = [9, 4, 1, 0][looks - 1]; draw(); await sleep(2200); mute = false;
      if (looks < 4) continue;
      // …until she isn't behind you.
      drone.cut(); mute = true; at = 0; clearInterval(run); const p = picture('behind', 'cover'); p.full(); const frame = document.getElementById('frame') || root;
      if (gentle() || still()) { clear(root); await sleep(700); const el = h('div.kh-scare', { 'aria-hidden': 'true' }, p.el); frame.append(el); await sleep(1800); el.remove(); await sleep(1100); } else {
        document.body.classList.add('kw-hang'); const sick = virus(frame); snd.stuck(1.5); sick.first(1.5); await sleep(1500); document.body.classList.remove('kw-hang'); if (!root.isConnected) { sick.stop(); return { looks, waits }; }
        snd.scream('track'); await sick.spread(TRACK, { source: p.el, hold: 1.6 });
      }
      clear(io.stage); io.record({ s: 'sys', t: spec.name });
      return { looks, waits: 0, met: true };
    }
  }
  clearInterval(run);
  await sleep(900);
  clear(io.stage);
  io.record({ s: 'sys', t: spec.name });
  return { looks, waits };
}

// ───────────────────────── night 7: the mirror ─────────────────────────
// The browser asks for the camera, and whatever you say, nothing's ever shown from it (outside.camera()).
export function mirrorWidget(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'mirror');
    const glass = h('div.kh-glass', { role: 'img', 'aria-label': 'A dark mirror.' }, h('i'));
    const b = btn('LOOK', async () => {
      b.disabled = true; drone.cut();
      const res = gentle() ? 'none' : await outside.camera();
      snd.play('switch', { v: 0.8 });
      glass.classList.add('on'); await sleep(260); glass.classList.remove('on');
      await sleep(1100);
      if (!root.isConnected) return;
      drone.set('empty', 3);
      clear(io.stage); resolve(res);
    }, { cls: 'pixel' });
    root.append(glass, h('div.kh-look', b));
  });
}

// ───────────────────────── night 8: the letter ─────────────────────────
// Whatever's typed, these are the words that come out. spec: { to, text: [paragraphs] }
export function letterWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'letter');
    const full = spec.text.join('\n\n');
    let at = 0; let last = Date.now(); let over = false; let typed = 0;
    const ink = h('div.kh-ink'); const pen = h('span.kh-pen', { 'aria-hidden': 'true' }, '▌');
    const ta = h('textarea.kh-type', { 'aria-label': 'Write to your mother', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const hint = h('div.dim.kh-hint', 'Type.');
    const foot = h('div.actions');
    const paper = h('div.kh-paper', { onclick: () => ta.focus() }, h('div.kh-to', spec.to), ink, ta);
    const draw = () => { clear(ink); ink.append(document.createTextNode(full.slice(0, Math.max(0, Math.round(at)))), pen); };
    const put = (n, quiet = false) => {
      if (over) return;
      at = Math.min(full.length, at + n); last = Date.now();
      if (!quiet) snd.play('bare', { v: 0.12, rate: 2.4 + Math.random() * 0.5 });
      draw(); io.stage.scrollTop = io.stage.scrollHeight;
      if (at >= full.length) end();
    };
    const end = () => {
      over = true; clearInterval(iv); pen.remove(); hint.textContent = ''; ta.disabled = true;
      setTimeout(() => foot.append(btn('PUT DOWN THE PEN', () => { clear(io.stage); io.record({ s: 'dim', t: spec.to }); for (const p of spec.text) io.record({ s: 'dim', t: p }); resolve({ typed }); }, { cls: 'pixel' })), 900);
    };
    ta.addEventListener('input', () => {
      const n = ta.value.length - 1; ta.value = ' ';           // one space stays, so a backspace is always an input
      if (n < 0) { at = Math.max(0, at - 3); draw(); setTimeout(() => put(5, true), 500); return; } // it comes back
      typed += n; put(Math.min(14, Math.max(1, n) * 3));
      if (typed > 3) hint.textContent = '';
    });
    ta.value = ' ';
    // Leave it alone and it goes on without you, a word at a time. Near the end it stops waiting.
    const iv = setInterval(() => {
      if (!root.isConnected) { clearInterval(iv); return; }
      if (document.hidden || modalOpen()) { last = Date.now(); return; }
      const mine = at / full.length > 0.72;
      if (typed > 3 && Date.now() - last > (mine ? 0 : 3500)) put(mine ? 2 : 6, mine && Math.random() < 0.5);
      else if (!typed && Date.now() - last > 9000) { typed = 4; put(4); }
    }, 90);
    root.append(paper, hint, foot);
    draw(); setTimeout(() => ta.focus(), 60);
  });
}

// ───────────────────────── nights 9 and 10: PRAY, and PRAY again ─────────────────────────
// What the mouse did on this screen: [ms since the last one, x, y] in thousandths of the screen, and
// [ms, -1, button] for a press. It's kept in this career's save until the next night has used it.
const REC_MAX = 1500;
export function prayWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'empty');
    const v = hubView(spec);
    const rec = []; let t = performance.now(); let n = 0;
    const add = (x, y) => { if (rec.length >= REC_MAX) return; const now = performance.now(); rec.push([Math.min(4000, Math.round(now - t)), x, y]); t = now; };
    const move = (e) => {
      if (performance.now() - t < 45) return;
      const r = root.getBoundingClientRect();
      add(Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 1000));
    };
    root.addEventListener('pointermove', move);
    v.buttons.forEach((b, i) => b.addEventListener('click', () => {
      add(-1, i);
      const a = spec.actions[i];
      if (a.id === 'mail' || n >= (spec.most || 7)) { off(); clear(io.stage); resolve({ id: a.id, rec }); return; }
      n += 1; v.log.prepend(h('div.dim', 'You prayed.')); v.note.textContent = ['Pray.', 'Pray.', 'Again.', 'Pray.', 'It’s getting dark.', 'Pray.', 'Pray.'][n % 7];
      b.classList.add('kh-pressed'); setTimeout(() => b.classList.remove('kh-pressed'), 400);
      if (n === 3) snd.knock(1, { far: true, pan: 0.6 });
    }));
    const off = keys(() => v.buttons);
    root.append(v.el);
  });
}
// A way about for somebody who never touched the mouse.
function madeUp(root, buttons) {
  const R = root.getBoundingClientRect(); const rec = []; let x = 500; let y = 500;
  for (const i of [0, 3, 2, 6, 4]) {
    const b = buttons[i % buttons.length].getBoundingClientRect();
    const tx = ((b.left + b.width / 2 - R.left) / R.width) * 1000; const ty = ((b.top + b.height / 2 - R.top) / R.height) * 1000;
    for (let k = 1; k <= 14; k++) { const e = k / 14; const s = e * e * (3 - 2 * e); rec.push([55, Math.round(x + (tx - x) * s + Math.sin(k) * 3), Math.round(y + (ty - y) * s)]); }
    rec.push([420, -1, i]); x = tx; y = ty;
  }
  return rec;
}
// spec: prayWidget's, and { rec }. It does what you did, and then it doesn't stop. → { took }
export function replayWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'empty.kh-replay');
    const v = hubView(spec);
    root.append(v.el);
    v.buttons.forEach((b) => { b.tabIndex = -1; b.dataset.sfx = 'none'; });
    const ghost = h('div.kh-ghost', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 12 19" width="17" height="27"><path d="M1 1v14l3.4-3 2.3 5.5 2.4-1L6.8 11H11z" fill="#e8e8e8" stroke="#000"/></svg>' }, h('i'));
    root.append(ghost);
    const moved = (spec.rec || []).filter((r) => r[1] >= 0).length;
    const rec = moved > 20 ? spec.rec : madeUp(root, v.buttons);
    const total = rec.reduce((a, r) => a + r[0], 0);
    const fast = Math.max(1, total / 32000);                       // a slow night's played a bit quicker
    let gx = rec[0][1] >= 0 ? rec[0][1] : 500; let gy = rec[0][1] >= 0 ? rec[0][2] : 500;
    const place = () => { const r = root.getBoundingClientRect(); ghost.style.transform = `translate(${(gx / 1000) * r.width}px, ${(gy / 1000) * r.height}px)`;
      // On a small screen the hub's taller than the window: keep it where they can see it.
      const g = ghost.getBoundingClientRect(); const v2 = io.stage.getBoundingClientRect();
      if (g.top < v2.top) io.stage.scrollTop -= 14; else if (g.bottom > v2.bottom) io.stage.scrollTop += 14;
    };
    const press = (i) => {
      const b = v.buttons[i % v.buttons.length]; if (!b) return;
      b.classList.add('kh-pressed'); setTimeout(() => b.classList.remove('kh-pressed'), 260);
      snd.play('knock', { v: 0.6 }); v.log.prepend(h('div.dim', spec.actions[i % v.buttons.length].id === 'mail' ? 'You read it.' : 'You prayed.'));
      while (v.log.children.length > 9) v.log.lastChild.remove();
    };
    let i = 0; let due = rec[0][0]; let last = performance.now(); let free = 0; let hold = 0; let near = false; let key = false; let next = 0; let tx = 500; let ty = 500; let target = 0; let ended = false;
    const aim = () => { target = Math.floor(Math.random() * v.buttons.length); if (spec.actions[target].id === 'mail') target = 0; const R = root.getBoundingClientRect(); const b = v.buttons[target].getBoundingClientRect(); tx = ((b.left + b.width / 2 - R.left) / R.width) * 1000; ty = ((b.top + b.height / 2 - R.top) / R.height) * 1000; };
    const onMove = (e) => { const g = ghost.getBoundingClientRect(); near = Math.hypot(e.clientX - (g.left + 8), e.clientY - (g.top + 10)) < 54; };
    const onKey = (e) => { if (e.key === ' ' || e.key === 'Enter') { if (modalOpen()) return; key = e.type === 'keydown'; e.preventDefault(); } };
    root.addEventListener('pointermove', onMove); root.addEventListener('pointerdown', onMove);
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
    const finish = (took) => {
      if (ended) return; ended = true;
      clearInterval(iv);
      document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey);
      ghost.classList.add('gone'); if (took) snd.play('slam', { v: 0.5 });
      setTimeout(() => { clear(io.stage); resolve({ took }); }, 1300);
    };
    const iv = setInterval(() => {
      if (!root.isConnected) { clearInterval(iv); document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); return; }
      const now = performance.now(); const dt = Math.min(120, now - last); last = now;
      if (document.hidden || modalOpen()) return;
      if (i < rec.length) {
        due -= dt * fast;
        while (due <= 0 && i < rec.length) { const r = rec[i]; if (r[1] < 0) press(r[2]); else { gx = r[1]; gy = r[2]; } i += 1; due += rec[i]?.[0] ?? 0; }
        if (i >= rec.length) { v.note.textContent = 'That’s where you stopped.'; drone.sag(-200, 2); next = 1600; aim(); }
      } else {
        // Past the end of what you did.
        free += dt; next -= dt;
        const held = near || key;
        hold = Math.max(0, Math.min(1, hold + (held ? dt / 2600 : -dt / 5000)));
        const pull = held ? 0.02 : 0.12;
        gx += (tx - gx) * pull + (held ? (Math.random() - 0.5) * 9 : 0); gy += (ty - gy) * pull + (held ? (Math.random() - 0.5) * 9 : 0);
        if (next <= 0 && !held) { press(target); aim(); next = Math.max(230, 900 - free / 30); }
        if (free > 5000 && free < 5200) v.note.textContent = 'It doesn’t need you for this.';
        if (free > 9000 && !held) v.note.textContent = 'You could still take hold of it.';
        if (held) v.note.textContent = 'Hold on to it.';
        if (hold >= 1) { finish(true); return; }
        if (free > 48000) { finish(false); return; }
      }
      ghost.querySelector('i').style.width = `${hold * 100}%`;
      place();
    }, 33);
    place();
  });
}

// ───────────────────────── night 9: the title screen that isn't ─────────────────────────
export function titleWidget(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'falsetitle');
    let n = 0;
    const tag = h('div.tagline', '');
    const main = h('nav.menu');
    const back = () => { clear(main); main.append(...menu()); if (n >= 2) tag.textContent = 'in 4 days'; };
    const note = (t) => { n += 1; clear(main); main.append(h('div.kh-note', t), btn('BACK', back, { cls: 'pixel' })); };
    // Your own slots, with hers gone. They're there again in a moment. (Nothing's been touched.)
    let listed = gentle();
    const slots = async () => {
      n += 1;
      if (!listed && knows.saves().some((m) => m.path === 'agnes_khan')) { listed = true; drone.cut(); await wrong.slots(io); return; }
      clear(main);
      const mine = gentle() ? [] : knows.saves().slice(0, 5);
      const rows = mine.length ? mine : [1, 2, 3].map((slot) => ({ slot, path: 'agnes_khan', name: 'Agnes Khan', label: '' }));
      const list = rows.map((m) => {
        const hers = m.path === 'agnes_khan';
        const b = btn(hers && mine.length ? `SLOT ${m.slot} · Empty.` : `SLOT ${m.slot} · ${m.name}${hers ? ' · January 1992 · Age 6' : ` · ${m.label}`}`, () => note(hers ? 'You can’t go back to this one.' : 'She’s asleep. Leave her.'), { cls: 'pixel' });
        if (hers && mine.length) setTimeout(() => { if (!b.isConnected) return; snd.play('switch', { v: 0.5 }); b.textContent = `SLOT ${m.slot} · Agnes Khan · January 1992 · Age 6`; }, 3800);
        return b;
      });
      if (mine.some((m) => m.path === 'agnes_khan')) drone.cut();
      main.append(...list, btn('BACK', back, { cls: 'pixel' }));
    };
    const wall = () => {
      n += 1; clear(main);
      main.append(h('div.kh-sleeves', [0, 1, 2].map(() => h('button.btn.kh-sleeve', { type: 'button', onclick: () => note('There isn’t anybody else.') }, h('span.pixel', 'AGNES KHAN')))), btn('BACK', back, { cls: 'pixel' }));
    };
    const book = () => {
      const got = gentle() ? [] : knows.endings().filter((e) => e.path !== 'agnes_khan').sort((a, b) => b.last - a.last);
      note(got.length ? `${got[0].name.toUpperCase()}. You left her at ${got[0].title}. She remembers it.` : 'EUREKA LÜFT. She doesn’t want to be in here.');
    };
    const menu = () => [
      btn('CONTINUE', () => { if (n >= 1) { clear(io.stage); resolve('continue'); } else { note('She isn’t finished.'); } }, { cls: 'pixel' }),
      btn('NEW GAME', wall, { cls: 'pixel' }), btn('LOAD', slots, { cls: 'pixel' }), btn('CODEX', book, { cls: 'pixel' }),
    ];
    main.append(...menu());
    root.append(h('div.title.kh-title', h('div.fineprint', h('span', 'Contains one girl.'), h('span', 'v— · build —')), h('div.logo', h('h1', 'WAYFARING', h('br'), 'STARS'), tag), main));
  });
}
